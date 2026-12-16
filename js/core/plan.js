// Shared by the page and check.mjs: derives walls and footprints from world.json.
globalThis.Plan = {
  // the villages one can live in; the other regions are for trips
  towns: (W) => Object.entries(W.regions).filter(([, r]) => !r.trip),
  stage(int, s) {
    const on = (a, b) => s >= (a ?? 1) && s <= (b ?? 9);
    return {
      ...int,
      rooms: int.rooms.filter((r) => on(r[6])),
      doors: int.doors.filter((d) => on(d[4])),
      items: int.own?.[s] || int.items.filter((i) => on(i[4], i[5])),
    };
  },
  size(int) {
    return [Math.max(...int.rooms.map((r) => r[0] + r[2])), Math.max(...int.rooms.map((r) => r[1] + r[3]))];
  },
  // the home lot is always 13x11 m; which house stands on it is the player's choice (state.js G.home), default (tools/check.mjs) = first type of the region, fully built
  LOT: [13, 11],
  home(W, r, id = globalThis.G?.home[r], n = globalThis.G?.built[id]) {
    let t = W.homes.find((h) => h.id == id) || W.homes.find((h) => h.region == r);
    t = { ...t };
    for (const k of ['wall', 'roof']) {
      const c = globalThis.G?.tint[r]?.[k];
      if (c && t[k]) t[k] = t[k].split(':')[0] + ':' + c;
    }
    n = t.steps[n] ? n : t.steps.length - 1;
    const [name, price, floors, vols, note, decks = []] = t.steps[n];
    return { t, n, name, price, floors, vols, note, decks, int: this.stage(W.interiors[floors[0][0]], floors[0][1]) };
  },
  bint(W, b) {
    return b.id == 'home' ? this.home(W, b.r).int : this.stage(W.interiors[b.id], 1);
  },
  bsize(W, b) {
    return b.id == 'home' ? this.LOT : this.size(W.interiors[b.id]);
  },
  // doors that lead outside on the south side
  out(int) {
    return int.doors.filter((d) => d[0] == 'h' && !this.at(int, d[1] + 0.25, d[2] + 0.25));
  },
  foot(cat, it) {
    const [w, d] = cat[it[0]];
    return it[3] % 2 ? [it[1], it[2], d, w] : [it[1], it[2], w, d];
  },
  // catalog: [width, depth, name, kind, top]. kind 0 lies flat (rugs), 1 hangs on a wall, 2 is small and may stand on a piece with a top (its height in 1/16 m). A wall thing with a top hangs above the windows
  kind: (cat, it) => cat[it[0]][3],
  // the footprint [x, z, w, d] inside a piece of W x D after r quarter turns, as Kit.box turns it
  spin: (r, W, D, [x, z, w, d]) =>
    r == 1
      ? [z, W - x - w, d, w]
      : r == 2
        ? [W - x - w, D - z - d, w, d]
        : r == 3
          ? [D - z - d, x, d, w]
          : [x, z, w, d],
  // does the small thing a stand wholly on b
  on(cat, a, b) {
    const f = this.foot(cat, a),
      g = this.foot(cat, b);
    return (
      this.kind(cat, a) === 2 &&
      this.kind(cat, b) !== 1 &&
      cat[b[0]][4] > 0 &&
      f[0] >= g[0] &&
      f[1] >= g[1] &&
      f[0] + f[2] <= g[0] + g[2] &&
      f[1] + f[3] <= g[1] + g[3]
    );
  },
  riders(cat, items, it) {
    return items.filter((i) => this.on(cat, i, it));
  },
  lift(cat, items, it) {
    const b = items.find((i) => this.on(cat, it, i));
    return b ? cat[b[0]][4] / 16 : 0;
  },
  // windows in a stretch of outer wall: [from, width] along it
  panes(int, e) {
    if (e.door || e.glass || !'nw'.includes(e.kind)) return [];
    const n = Math.floor(e.len / 2.6),
      w = this.at(int, e.x + 0.3, e.z + 0.3)?.[4] == '햇살방' ? 2 : 1.2;
    return Array.from({ length: n }, (_, i) => [((i + 0.5) * e.len) / n - w / 2, w]);
  },
  // the full-height walls a thing with this turn can hang on: r 0 the north ones, r 1 the west ones
  walls(int, r) {
    // kept per floor object: the search for a free place asks hundreds of times
    if (!this.seen.has(int)) this.seen.set(int, this.runs(int));
    return this.seen.get(int).filter((e) => e.kind == 'nw'[r] && !e.door && !e.glass);
  },
  seen: new WeakMap(),
  // the same thing pushed against the nearest wall
  hang(cat, int, it) {
    const [, , w, d] = this.foot(cat, it),
      r = it[3],
      [k, j, l] = r ? [1, 'x', d] : [2, 'z', w],
      a = it[3 - k],
      e = this.walls(int, r)
        .filter((e) => a >= e[r ? 'z' : 'x'] && a + l <= e[r ? 'z' : 'x'] + e.len)
        .sort((p, q) => Math.abs(p[j] - it[k]) - Math.abs(q[j] - it[k]))[0];
    return e ? it.with(k, e[j]) : it;
  },
  // Furniture the player moved: int.own[step] replaces the list of that step. Stairs and lifts stay, the next floor depends on them.
  FIXED: ['stair', 'wstair', 'well', 'elev'],
  lap: (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3],
  // can this piece stand here among the others: inside one room, clear of other furniture and of both sides of every door. Rugs and mats may lie under things, small things may stand on some, pictures hang clear of windows
  fits(cat, int, it, others) {
    const f = this.foot(cat, it),
      r = this.at(int, f[0] + 0.1, f[1] + 0.1),
      kind = (i) => this.kind(cat, i),
      soft = (i) => kind(i) === 0;
    if (!r) return false;
    if (kind(it) === 1) {
      const [c, k, l] = it[3] ? ['z', 'x', f[3]] : ['x', 'z', f[2]],
        a = it[3] ? f[1] : f[0],
        b = it[3] ? f[0] : f[1],
        high = (i) => !!cat[i[0]][4];
      return (
        it[3] < 2 &&
        this.walls(int, it[3]).some(
          (e) =>
            e[k] == b &&
            a >= e[c] &&
            a + l <= e[c] + e.len &&
            (high(it) || this.panes(int, e).every(([p, w]) => a + l <= e[c] + p || a >= e[c] + p + w)),
        ) &&
        !others.some((o) => kind(o) === 1 && high(o) == high(it) && this.lap(f, this.foot(cat, o)))
      );
    }
    if (soft(it))
      return [
        [f[0] + f[2], f[1]],
        [f[0], f[1] + f[3]],
        [f[0] + f[2], f[1] + f[3]],
      ].every(([x, z]) => this.at(int, x > f[0] ? x - 0.1 : x + 0.1, z > f[1] ? z - 0.1 : z + 0.1));
    return (
      f[0] + f[2] <= r[0] + r[2] &&
      f[1] + f[3] <= r[1] + r[3] &&
      !int.doors.some((d) => this.lap(f, d[0] == 'h' ? [d[1], d[2] - 1, d[3], 2] : [d[1] - 1, d[2], 2, d[3]])) &&
      !others.some(
        (o) =>
          !soft(o) && kind(o) !== 1 && this.lap(f, this.foot(cat, o)) && !this.on(cat, it, o) && !this.on(cat, o, it),
      )
    );
  },
  // first free place for a new piece, the biggest room first; a small thing goes on top of something if it can, a picture where no furniture hides it
  spot(cat, int, t, turns = [0, 1, 2, 3]) {
    const rooms = int.rooms.toSorted((a, b) => b[2] * b[3] - a[2] * a[3]),
      seek = (ok) => {
        for (const [a, b, w, d] of rooms)
          for (const r of turns)
            for (let z = b; z < b + d; z += 0.5)
              for (let x = a; x < a + w; x += 0.5) {
                const i = [t, x, z, r];
                if (ok(i) && this.fits(cat, int, i, int.items)) return i;
              }
        return null;
      };
    return (
      (cat[t][3] === 2 && seek((i) => this.lift(cat, int.items, i))) ||
      (cat[t][3] === 1 &&
        seek((i) => !int.items.some((o) => cat[o[0]][3] == null && this.lap(this.foot(cat, i), this.foot(cat, o))))) ||
      seek(() => true)
    );
  },
  base(int, s) {
    return this.stage({ ...int, own: null }, s);
  },
  // a list from outside (the browser's store): known pieces on the grid that fit; stairs always as designed
  tidy(W, id, s, list) {
    const int = this.base(W.interiors[id], s),
      out = int.items.filter((i) => this.FIXED.includes(i[0]));
    for (const q of Array.isArray(list) ? list.slice(0, 120) : []) {
      if (!Array.isArray(q)) continue;
      const i = q.slice(0, 4);
      if (
        !Object.hasOwn(W.catalog, i[0]) ||
        this.FIXED.includes(i[0]) ||
        !i.slice(1).every((v) => Number.isFinite(v) && v >= 0 && (v * 2) % 1 == 0) ||
        ![0, 1, 2, 3].includes(i[3])
      )
        continue;
      if (this.fits(W.catalog, int, i, out)) out.push(i);
    }
    return out;
  },
  // when a house grows, what the player arranged stays and only the pieces new to this step are added
  carry(W, id, a, b) {
    const int = W.interiors[id],
      own = int.own?.[a];
    if (!own || a == b) return;
    const k = (i) => i.slice(0, 4) + '',
      was = new Set(this.base(int, a).items.map(k));
    int.own[b] = this.tidy(W, id, b, [...own, ...this.base(int, b).items.filter((i) => !was.has(k(i)))]);
  },
  at(int, x, z) {
    return int.rooms.find((r) => x > r[0] && x < r[0] + r[2] && z > r[1] && z < r[1] + r[3]);
  },
  // half-metre wall edges: {o:'h'|'v',x,z,kind:'in'|'n'|'s'|'w'|'e',door}
  edges(int) {
    const [W, D] = this.size(int),
      out = [],
      hit = (l, o, x, z) =>
        (l || []).some(
          (d) =>
            d[0] == o &&
            (o == 'h' ? d[2] == z && x >= d[1] && x < d[1] + d[3] : d[1] == x && z >= d[2] && z < d[2] + d[3]),
        );
    for (let z = 0; z <= D; z += 0.5)
      for (let x = 0; x <= W; x += 0.5) {
        const c = this.at(int, x + 0.25, z + 0.25),
          n = this.at(int, x + 0.25, z - 0.25),
          w = this.at(int, x - 0.25, z + 0.25);
        if (c != n && !hit(int.open, 'h', x, z))
          out.push({
            o: 'h',
            x,
            z,
            kind: c && n ? 'in' : c ? 'n' : 's',
            door: hit(int.doors, 'h', x, z),
            glass: hit(int.glass, 'h', x, z),
          });
        if (c != w && !hit(int.open, 'v', x, z))
          out.push({
            o: 'v',
            x,
            z,
            kind: c && w ? 'in' : c ? 'w' : 'e',
            door: hit(int.doors, 'v', x, z),
            glass: hit(int.glass, 'v', x, z),
          });
      }
    return out;
  },
  runs(int) {
    const out = [],
      e = this.edges(int).sort((a, b) =>
        a.o < b.o ? -1 : a.o > b.o ? 1 : a.o == 'h' ? a.z - b.z || a.x - b.x : a.x - b.x || a.z - b.z,
      );
    for (const s of e) {
      const l = out.at(-1),
        k = s.o == 'h' ? 'x' : 'z',
        j = s.o == 'h' ? 'z' : 'x';
      if (
        l &&
        l.o == s.o &&
        l.kind == s.kind &&
        l.door == s.door &&
        l.glass == s.glass &&
        l[j] == s[j] &&
        l[k] + l.len == s[k]
      )
        l.len += 0.5;
      else out.push({ ...s, len: 0.5 });
    }
    return out;
  },
};
