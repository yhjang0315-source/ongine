// Walk: steer a person with a leashed dog through the region scenes. Sniff spots bring them closer, distance improves the dog's state.
const CELL = 0.25,
  STEP = 0.36,
  // how deep the feet go into water
  DIP = 0.3,
  // a bank may be this much higher than the water beside it and still be stepped down from, or climbed
  BANK = 0.95;
// Height field from the scene itself, so every prop blocks exactly where it stands. Things that start above head height are ignored.
// e: how far a thing must reach into a cell to block it
function navOf(S, V, e = 0.01) {
  const w = Math.ceil(V.w / CELL),
    d = Math.ceil(V.d / CELL),
    H = new Float32Array(w * d).fill(-99),
    wet = new Float32Array(w * d).fill(-99),
    lo = [0, 0, 0],
    hi = [0, 0, 0];
  S.updateMatrixWorld(true);
  S.traverse((m) => {
    if (!m.isMesh || m.userData.walker) return;
    const P = m.geometry.attributes.position.array,
      X = m.geometry.index?.array,
      n = X ? X.length : P.length / 3,
      M = m.matrixWorld.elements,
      water = waters.includes(m.material.map);
    for (let i = 0; i < n; i += 3) {
      lo.fill(1e9);
      hi.fill(-1e9);
      for (let j = 0; j < 3; j++) {
        const q = (X ? X[i + j] : i + j) * 3;
        for (let k = 0; k < 3; k++) {
          const v = M[k] * P[q] + M[k + 4] * P[q + 1] + M[k + 8] * P[q + 2] + M[k + 12];
          if (v < lo[k]) lo[k] = v;
          if (v > hi[k]) hi[k] = v;
        }
      }
      const y = lvl(V, (lo[2] + hi[2]) / 2);
      if (lo[1] > y + 1.7 || hi[1] < -1 || (hi[0] - lo[0] < 0.36 && hi[2] - lo[2] < 0.36 && hi[1] < y + 0.42)) continue;
      const x0 = Math.max(0, Math.floor((lo[0] + e) / CELL)),
        x1 = Math.min(w - 1, Math.floor((hi[0] - e) / CELL)),
        z0 = Math.max(0, Math.floor((lo[2] + e) / CELL)),
        z1 = Math.min(d - 1, Math.floor((hi[2] - e) / CELL)),
        F = water ? wet : H;
      for (let z = z0; z <= Math.max(z0, z1) && z < d; z++)
        for (let x = x0; x <= Math.max(x0, x1) && x < w; x++) if (hi[1] > F[x + z * w]) F[x + z * w] = hi[1];
    }
  });
  // water can be waded: where it stands over the ground the feet are DIP under its surface, or on the bed where that is nearer
  const pool = new Uint8Array(w * d);
  for (let i = 0; i < w * d; i++)
    if (wet[i] > -1 && wet[i] >= H[i]) {
      pool[i] = 1;
      H[i] = Math.max(H[i], wet[i] - DIP);
    }
  const ok = new Uint8Array(w * d),
    near = [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
  for (let z = 1; z < d - 1; z++)
    for (let x = 1; x < w - 1; x++) {
      const h = H[x + z * w];
      ok[x + z * w] = near.every(([p, q]) => {
        const i = x + p + (z + q) * w;
        return H[i] > -1 && Math.abs(H[i] - h) <= (pool[i] != pool[x + z * w] ? BANK : STEP);
      });
    }
  // land right beside water: from the water it is climbed, however high the bank
  const shore = new Uint8Array(w * d);
  for (let z = 1; z < d - 1; z++)
    for (let x = 1; x < w - 1; x++)
      shore[x + z * w] = !pool[x + z * w] && near.some(([p, q]) => pool[x + p + (z + q) * w]) ? 1 : 0;
  const I = (x, z) => (x < 0 || z < 0 || x >= V.w || z >= V.d ? -1 : ((x / CELL) | 0) + ((z / CELL) | 0) * w),
    at = (i) => [((i % w) + 0.5) * CELL, (((i / w) | 0) + 0.5) * CELL];
  // breadth-first from a cell; `stop` ends early. Returns the parent table.
  const flood = (s, stop = -1) => {
    const from = new Int32Array(w * d).fill(-1),
      q = [s];
    from[s] = s;
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      if (c == stop) break;
      for (const n of [c + 1, c - 1, c + w, c - w, c + w + 1, c + w - 1, c - w + 1, c - w - 1])
        if (ok[n] && from[n] < 0 && Math.abs(H[n] - H[c]) <= (pool[n] != pool[c] ? BANK : STEP)) {
          from[n] = c;
          q.push(n);
        }
    }
    return { from, q };
  };
  const snap = (x, z, set) => {
    let best = -1,
      bd = 1e9;
    for (let i = 0; i < ok.length; i++)
      if (ok[i] && (!set || set[i] >= 0)) {
        const [a, b] = at(i),
          e = (a - x) ** 2 + (b - z) ** 2;
        if (e < bd) {
          bd = e;
          best = i;
        }
      }
    return best;
  };
  // the biggest connected area is the outdoors; pockets behind hedges and inside walls are not used
  let main = null,
    top = 0;
  const done = new Uint8Array(w * d);
  for (let i = 0; i < ok.length; i++)
    if (ok[i] && !done[i]) {
      const f = flood(i);
      for (const c of f.q) done[c] = 1;
      if (f.q.length > top) {
        top = f.q.length;
        main = f.from;
      }
    }
  return { main, ok, H, I, at, flood, snap, pool, shore, y: (x, z) => H[I(x, z)] };
}
function walk(W, { $, view, seg, scene, live, first, street }) {
  const cv = $('walkc'),
    team = new T.Group(),
    me = player(),
    dogs = {},
    navs = {},
    mk = new T.Group(),
    keys = new Set(),
    P = { x: 0, z: 0, a: 0 },
    D = { x: 0, z: 0, a: 0 };
  let id = first || W.dogs[0].id,
    solo = !first,
    rid = 'hill',
    V,
    nav,
    reach,
    path = [],
    spots = [],
    dist = 0,
    log = 0,
    own = 0,
    owns = 0,
    raced = 0,
    found = 0,
    stuck = 0,
    swing = false,
    busy = 0,
    last = 0,
    mv = 0,
    rest = 0,
    crowns = [],
    trail = [],
    order = null,
    bent = 0,
    posed = false,
    room = null,
    // the rest of the family walks along too
    all = stored('ongine-pack') == '1',
    // the ones told to stay behind while the rest walk along
    out = new Set();
  // a bike or a car to ride outdoors: how much faster it goes, how high one sits, and its model once it is first used
  let veh = '';
  const FAST = { bike: 2.2, car: 3.2 },
    SEAT = { bike: 0.7, car: 0.6 },
    rides = {},
    riding = () => veh && !room && !self.play && !self.fun?.playing(),
    ride = (k) => {
      if (rides[k]) return rides[k];
      const q = new Kit(),
        b = (...a) => q.box(...a),
        DK = 'plain:#2d2a33';
      if (k == 'bike') {
        for (const z of [-0.85, 0.35]) b(-0.03, 0, z, 0.06, 0.5, 0.5, DK);
        b(-0.03, 0.3, -0.6, 0.06, 0.08, 1.1, 'plain:#d9532c');
        b(-0.03, 0.3, -0.42, 0.06, 0.34, 0.06, 'plain:#d9532c');
        b(-0.1, 0.62, -0.5, 0.2, 0.06, 0.3, 'plain:#4a2d25');
        b(-0.03, 0.3, 0.45, 0.06, 0.6, 0.06, 'plain:#d9532c');
        b(-0.25, 0.86, 0.43, 0.5, 0.05, 0.06, 'plain:#4a2d25');
        b(-0.2, 0.58, 0.55, 0.4, 0.22, 0.3, 'plain:#e0c79a');
      } else {
        b(-0.7, 0.22, -1.25, 1.4, 0.34, 2.5, 'plain:#e8b53a');
        for (const x of [-0.7, 0.62]) b(x, 0.56, -1.25, 0.08, 0.2, 1.7, 'plain:#e8b53a');
        b(-0.7, 0.56, -1.25, 1.4, 0.2, 0.08, 'plain:#e8b53a');
        b(-0.7, 0.56, 0.45, 1.4, 0.12, 0.8, 'plain:#e8b53a');
        b(-0.6, 0.68, 0.42, 1.2, 0.42, 0.05, 'plain:#bfe0e6');
        for (const x of [-0.78, 0.62]) for (const z of [-0.95, 0.5]) b(x, 0, z, 0.16, 0.46, 0.46, DK);
        for (const x of [-0.6, 0.38]) b(x, 0.34, 1.25, 0.22, 0.14, 0.03, 'plain:#fffaf0');
        for (const x of [-0.6, 0.38]) b(x, 0.34, -1.28, 0.22, 0.1, 0.03, 'plain:#d8434f');
      }
      const m = (rides[k] = q.done());
      m.traverse((o) => (o.userData.walker = 1));
      team.add(m);
      return m;
    };
  // where each of those is, and its leash
  const F = {};
  const foot = new T.Mesh(new T.BoxGeometry(0.12, 0.12, 0.12), new T.MeshBasicMaterial({ color: '#e8b53a' }));
  const leash = new T.Mesh(new T.BufferGeometry(), new T.MeshToonMaterial({ color: '#c43c35', gradientMap: ramp }));
  team.add(me.root, leash, mk);
  // who walks along besides the one in front: at most three, so the leashes stay apart
  const along = () =>
    solo || !all
      ? []
      : G.dogs()
          .map((a) => a.id)
          .filter((k) => k != id && !out.has(k))
          .slice(0, 3);
  const shown = () => {
    const l = along();
    for (const n in dogs) dogs[n].root.visible = !solo && (n == id || l.includes(n));
    for (const n in F) F[n].l.visible = l.includes(n);
  };
  // a leash from the hand to a collar
  const rope = (l, H, n) => {
    const C = [n.x, n.y - 0.1, n.z],
      sag = Math.max(0.02, 0.34 - Math.hypot(H[0] - C[0], H[2] - C[2]) * 0.14);
    l.geometry.dispose();
    l.geometry = new T.TubeGeometry(
      new T.QuadraticBezierCurve3(
        new T.Vector3(...H),
        new T.Vector3((H[0] + C[0]) / 2, (H[1] + C[1]) / 2 - sag, (H[2] + C[2]) / 2),
        new T.Vector3(...C),
      ),
      8,
      0.018,
      4,
    );
  };
  team.visible = false;
  const v = view(
      cv,
      new T.Scene(),
      {
        air: 1,
        px: 1.5,
        rad: 21,
        sm: 2048,
        ppm: 40,
        minTh: 0.1,
        roll: 0.8,
        fit: (c) =>
          v.lens ? self.sight.ppm(c) : (Math.min(c.width, c.height) < 500 ? 31 : 40) * (self.zoom || 1) * self.look,
      },
      () => {
        const t = performance.now() / 1000;
        if (room) room.tick(t);
        else {
          street.tick(rid);
          self.folk?.tick(rid, t);
          self.yard?.(rid, t);
        }
        tick();
      },
    ),
    tags = street.tags(cv.parentNode);
  // on a boat, a swing or a wheel the height is not that of the ground
  const yo = (o) => o.y ?? nav.y(o.x, o.z);
  const draw = v.draw.bind(v);
  // the walkers live in the shared region scene but show only in this view
  v.draw = () => {
    if (!nav) return draw();
    self.sight?.around(!!room);
    const y = (v.yaw * Math.PI) / 180,
      cut = crowns.filter((m) => {
        const e = m.getWorldPosition(new T.Vector3()),
          a = e.x - P.x,
          b = e.z - P.z,
          f = a * S3(y) + b * Math.cos(y);
        // out of the character's eyes nothing is in the way; from behind only what is nearer than the camera
        return (
          f > -0.6 &&
          f < (v.lens ? Math.hypot(v.lens.at[0] - P.x, v.lens.at[2] - P.z) + 1 : 9) &&
          Math.abs(a * Math.cos(y) - b * S3(y)) < (v.lens ? 1.8 : 2.4)
        );
      });
    cut.push(...(self.twins?.(solo ? [] : [id, ...along()]) || []).filter((m) => m.visible));
    for (const m of cut) m.visible = false;
    team.visible = true;
    draw();
    team.visible = false;
    for (const m of cut) m.visible = true;
    const p = v.project(D.x, yo(D) + 1.15, D.z);
    $('wtag').style.transform = `translate(${p[0] | 0}px,${p[1] | 0}px) translate(-50%,-100%)`;
    const used = self.folk?.label(v, rid) || [];
    if (!room) tags(v, rid, [...(solo ? [] : [[p[0], p[1] - 11, $('wtag').offsetWidth / 2, 11]]), ...used]);
  };
  // what the last act did for the bond, shown above the dog
  const tie = (act) => {
      const r = G.tie(id, act),
        p = v.project(D.x, yo(D) + 1.6, D.z);
      pop(cv.parentNode, r, p[0], p[1]);
      return r.up ? ' ' + tieText(r) : '';
    },
    nm = () => G.all.find((d) => d.id == id).name;
  const navFor = (k) => {
    if (!navs[k]) {
      const p = team.parent;
      team.removeFromParent();
      navs[k] = navOf(scene(k), W.regions[k]);
      p?.add(team);
    }
    return navs[k];
  };
  const pet = () =>
      (dogs[id] ||= live(id, 'stand', team, (g) => {
        g.visible = !solo;
      })),
    hud = () => {
      $('wd').textContent = Math.round(dist) + ' m';
      $('wf').textContent = found;
      $('wc').textContent = G.coin;
      crew();
      // a mark when it is up to something; the tag itself opens its choices
      const up = self.scenes?.due(id);
      $('wtag').innerHTML = nm() + (up ? ' ! ' : ' ') + hearts(G.st[id].bond);
      $('wtag').classList.toggle('on', !!up);
      $('wtag').style.visibility = solo ? 'hidden' : '';
      self.cues?.();
      self.job?.paint();
    };
  // the dogs to choose from are the ones living here
  const crew = () => {
    if (crew.k == G.kin + '') return;
    crew.k = G.kin + '';
    seg(
      'wdog',
      [...G.dogs().map((d) => [d.id, `<span data-who="${d.id}">${d.name}</span>`]), ['', '혼자']],
      solo ? '' : id,
      mate,
    );
    if (!solo && !G.kin.includes(id)) mate('');
    $('wall').hidden = G.dogs().length < 2;
    $('wall').setAttribute('aria-pressed', all);
  };
  $('wride').innerHTML = [
    ['', '걷기'],
    ['bike', '자전거'],
    ['car', '차'],
  ]
    .map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k == veh}">${n}</button>`)
    .join('');
  $('wride').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    veh = b.dataset.k;
    for (const c of $('wride').children) c.setAttribute('aria-pressed', c == b);
    $('wsay').textContent =
      veh && room
        ? '밖에 나가면 탈 수 있어요.'
        : veh == 'bike'
          ? '자전거에 올랐어요.'
          : veh == 'car'
            ? '차에 탔어요. 천천히 가요.'
            : '내려서 걸어요.';
    self.menu?.(false);
    v.need = true;
  };
  $('wall').onclick = () => {
    all = !all;
    out.clear();
    try {
      localStorage['ongine-pack'] = all ? '1' : '';
    } catch {}
    $('wall').setAttribute('aria-pressed', all);
    shown();
    v.need = true;
  };
  // one animal joins the walk or stays behind, without touching the others
  const going = (k) => !solo && (k == id || along().includes(k)),
    take = (k) => {
      if (solo) return mate(k);
      if (!all) for (const a of G.dogs()) if (a.id != id) out.add(a.id);
      all = true;
      out.delete(k);
      shown();
      $('wall').setAttribute('aria-pressed', along().length == G.dogs().length - 1);
      v.need = true;
    },
    stay = (k) => {
      const next = along()[0];
      out.add(k);
      if (k == id) mate(next || '');
      shown();
      v.need = true;
    };
  // '' walks alone: the dog, its leash and the smells are put away
  const mate = (k) => {
    solo = !k;
    if (k) id = k;
    pet();
    shown();
    leash.visible = mk.visible = !solo;
    for (const b of $('wdog').children) b.setAttribute('aria-pressed', b.dataset.k == k);
    hud();
    v.need = true;
  };
  const drop = () => {
    const q = reach.filter((i) => {
      const [x, z] = nav.at(i),
        e = Math.hypot(x - P.x, z - P.z);
      return e > 5 && e < 26 && !spots.some((s) => Math.hypot(s.x - x, s.z - z) < 5);
    });
    if (!q.length) return;
    const [x, z] = nav.at(q[(Math.random() * q.length) | 0]),
      g = new T.Group();
    for (let i = 0; i < 3; i++) {
      const c = foot.clone();
      c.position.set([-0.16, 0.16, 0][i], 0.2 + i * 0.2, [0.1, 0.1, -0.1][i]);
      g.add(c);
    }
    g.position.set(x, nav.y(x, z), z);
    mk.add(g);
    spots.push({ x, z, g });
  };
  const show = (S, inside) => {
      v.scene = S;
      S.add(team);
      v.lamps = S.userData.lamps || [];
      v.air = inside ? 0 : 1;
      v.roll = inside ? 0 : 0.8;
      v.mood = inside ? 'day' : AIR.mood;
      cv.parentNode.classList.toggle('indoor', !!inside);
      // the evening may have come while one was in a room
      if (!inside) cv.parentNode.style.background = skyHex();
      crowns = [];
    },
    // put the person and the dog on the ground near a point and look there
    stand = (x, z) => {
      const s = nav.snap(x, z, nav.main),
        f = nav.flood(s);
      reach = f.q;
      [P.x, P.z] = nav.at(s);
      const b = nav.at(f.q[Math.min(30, f.q.length - 1)]);
      [D.x, D.z] = b;
      path = [];
      trail = [];
      mk.clear();
      spots = [];
      if (!room) for (let i = 0; i < 6; i++) drop();
      v.t = [P.x, yo(P) + 0.8, P.z];
      shown();
      leash.visible = mk.visible = !solo;
      last = 0;
      v.need = true;
      hud();
    },
    // where one arrives: in front of the door at home, or the spot a place far away names
    gate = () => {
      const h = V.buildings.find((b) => b.id == 'home'),
        dr = h && Plan.out(Plan.bint(W, h))[0];
      return V.start || [h.x + dr[1] + 0.5, h.z + dr[2] + 1.8];
    },
    leave = () => {
      self.halt?.();
      const r = room;
      room = null;
      if (r) {
        team.removeFromParent();
        r.done();
      }
    },
    enter = (k, at) => {
      leave();
      rid = k;
      V = W.regions[k];
      const S = scene(k);
      show(S);
      nav = navFor(k);
      S.traverse((o) => {
        if (o.userData.tree) crowns.push(o.children.at(-1));
      });
      stand(...(at || gate()));
      // a place far away has a sky of its own
      if (AIR.over != V.sky) {
        AIR.over = V.sky;
        self.sky?.();
      }
    },
    // r: {S, w, d, at, tick, things, done}. The town around it stays the current one
    into = (r) => {
      leave();
      room = r;
      V = { w: r.w, d: r.d, levels: [[0, 99, 0]] };
      // inner walls with their caps are 18 cm thick and stand on the lines between rooms: where one meets a doorway it must not take a whole cell of it
      nav = navOf(r.S, V, 0.1);
      self.rest = null;
      show(r.S, 1);
      self.yaw = v.yaw = 45;
      stand(...r.at);
    };
  const free = (x, z, y) => {
    const i = nav.I(x, z);
    return (
      i >= 0 &&
      nav.ok[i] &&
      // nothing on wheels goes into the water
      !(nav.pool[i] && riding()) &&
      Math.abs(nav.H[i] - y) <= (nav.pool[i] || (nav.shore[i] && y < nav.H[i]) ? BANK : STEP)
    );
  };
  const move = (o, dx, dz) => {
    const y = nav.y(o.x, o.z);
    let m = 0;
    if (free(o.x + dx, o.z + dz, y)) {
      o.x += dx;
      o.z += dz;
      m = 1;
    } else if (free(o.x + dx, o.z, y)) {
      o.x += dx;
      m = Math.abs(dx) > 1e-4;
    } else if (free(o.x, o.z + dz, y)) {
      o.z += dz;
      m = Math.abs(dz) > 1e-4;
    }
    // walking into the wall beside an opening slides the walker towards it, so a door catches from 0.75 m to each side
    const s = Math.hypot(dx, dz);
    if (!m && s > 1e-4) {
      const ax = Math.abs(dx) < Math.abs(dz),
        fx = ax ? 0 : Math.sign(dx) * CELL,
        fz = ax ? Math.sign(dz) * CELL : 0;
      for (const k of [1, -1, 2, -2, 3, -3]) {
        const at = (j) => [o.x + (ax ? j * CELL : 0), o.z + (ax ? 0 : j * CELL)];
        let way = free(at(k)[0] + fx, at(k)[1] + fz, y);
        for (let j = Math.sign(k); way && j != k + Math.sign(k); j += Math.sign(k)) way = free(...at(j), y);
        if (!way) continue;
        if (ax) o.x += Math.sign(k) * s;
        else o.z += Math.sign(k) * s;
        return 1;
      }
    }
    return m;
  };
  const turn = (o, a, k) => {
    let e = ((((a - o.a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    o.a += e * k;
  };
  // nowhere to go in any direction
  const boxed = () => {
    const y = nav.y(P.x, P.z);
    for (let i = 0; i < 16; i++)
      if (free(P.x + S3((i * Math.PI) / 8) * CELL * 1.2, P.z + Math.cos((i * Math.PI) / 8) * CELL * 1.2, y))
        return false;
    return true;
  };
  function tick() {
    const now = performance.now() / 1000,
      dt = Math.min(0.1, last ? now - last : 0.016);
    last = now;
    if (!nav) return;
    const pp = pet(),
      d = pp.d;
    let dx = 0,
      dz = 0;
    const pl = self.play;
    if (pl && ([...'udlr'].some((k) => keys.has(k)) || self.stick[0] || self.stick[1])) pl.stop = 1;
    const busyHands = self.touch?.tick(now, dt);
    if (busyHands) v.need = true;
    self.fun?.tick(now, dt);
    if (self.hold) {
      path = [];
      keys.clear();
      self.stick = [0, 0];
    }
    const [jx, jy] = self.stick,
      run = Math.hypot(jx, jy),
      kx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + jx,
      ky = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0) + jy;
    if (kx || ky) {
      path = [];
      const y = (v.yaw * Math.PI) / 180;
      dx = kx * Math.cos(y) + ky * S3(y);
      dz = -kx * S3(y) + ky * Math.cos(y);
    } else if (path.length) {
      let [x, z] = path[0];
      while (path.length > 1 && Math.hypot(x - P.x, z - P.z) < (self.run || keys.has('s') || self.dash ? 0.45 : 0.25)) {
        path.shift();
        [x, z] = path[0];
      }
      dx = x - P.x;
      dz = z - P.z;
      if (Math.hypot(dx, dz) < 0.12) {
        path = [];
        dx = dz = 0;
      }
    }
    const l = Math.hypot(dx, dz);
    // a far tap is run, unless the dog is too tired for it
    const long = path.length > 24 && !room && (solo || !weary(G.st[id])),
      rush = self.run || keys.has('s') || self.dash || long,
      worn = rush && !room && !solo && weary(G.st[id]);
    if (worn && l > 0.01 && worn != was.w) self.tired(id);
    was.w = worn;
    const wade = !room && nav.pool[nav.I(P.x, P.z)],
      sp =
        PACE_ME *
        dt *
        (run ? Math.max(0.4, run) : 1) *
        paceOf(rush, room, worn) *
        (riding() ? FAST[veh] : 1) *
        // water holds the legs back
        (wade ? 0.6 : 1);
    mv = 0;
    if (l > 0.01) {
      const ox = P.x,
        oz = P.z;
      mv = move(
        P,
        (dx / l) * Math.min(sp, path.length ? Math.max(l, 0.05) : 9),
        (dz / l) * Math.min(sp, path.length ? Math.max(l, 0.05) : 9),
      );
      const s = Math.hypot(P.x - ox, P.z - oz);
      const stride = rush ? 1.3 : 0.8;
      if (!riding() && Math.floor(dist / stride) != Math.floor((dist + s) / stride))
        SND.step(room ? 'wood' : wade ? 'puddle' : groundOf(V, rid, P.x, P.z));
      // rings on the water behind someone who wades
      if (wade && Math.floor(dist / 0.45) != Math.floor((dist + s) / 0.45))
        self.touch?.dust.at(P.x, nav.y(P.x, P.z) + DIP + 0.02, P.z, '#d9f0f7', 3, 0.5, 1.2, 0.05);
      dist += s;
      if (!room && !solo) {
        if (rush && !worn) raced += s;
        else log += s;
        self.trip?.(s, rush);
      }
      const q = trail.at(-1);
      if (!q || Math.hypot(q[0] - P.x, q[1] - P.z) > 0.3) trail.push([P.x, P.z]);
      turn(P, Math.atan2(dx, dz), Math.min(1, dt * 12));
      if (!mv) path = [];
    }
    // halfway between two such rounds the dog does something of its own
    if (log >= 30 && !own && !solo && now > busy) {
      own = 1;
      const [n, l] = G.nature[id].on[owns++ % 2];
      busy = now + 1.8;
      d.act(n, now);
      $('wsay').textContent = tell(l, nm());
    }
    if (log >= 60 && !solo) {
      log = 0;
      own = 0;
      const s = G.st[id],
        wet = AIR.kind == 'rain' && s.wear != 'raincoat',
        was = s.clean;
      care(s, 'walk', G.mind(id));
      if (wet) s.clean = Math.max(0, s.clean - 12);
      $('wsay').textContent =
        (wet && was >= 30 && s.clean < 30
          ? `비 맞고 흙투성이가 됐어요. 집에 가면 목욕부터.`
          : tell(G.feel(id, 'walk').line, nm())) + tie('walk');
      G.change();
    }
    if (raced >= 40) {
      raced = 0;
      care(G.st[id], 'run', G.mind(id));
      $('wsay').textContent = tell(G.feel(id, 'run').line, nm()) + tie('run');
      G.change();
    }
    const pal = !room && !solo && !self.hold && street.near(rid, D.x, D.z, now);
    if (pal) {
      busy = now + 2;
      D.a = Math.atan2(pal.D.x - D.x, pal.D.z - D.z);
      d.act('bow', now);
      $('wsay').textContent =
        `${jo(pal.n, '을', '를')} 만났어요. ${pal.way[3]} ${tell(G.nature[id].meet, nm())}` + tie('meet');
      G.change();
    }
    // dog: pulled by the leash, drawn to a near smell
    if (mv || !self.shoot) posed = false;
    if (self.play || posed) busy = now + 0.1;
    const told = order && now < order.until ? order.k : '';
    const [ahead, aside, nose] = G.ways.walk[id] || [0.5, 0.75, 2.4];
    let s = !solo && !self.shoot && told != 'come' && spots.find((s) => Math.hypot(s.x - P.x, s.z - P.z) < nose),
      tx = P.x + S3(P.a) * ahead + Math.cos(P.a) * aside,
      tz = P.z + Math.cos(P.a) * ahead - S3(P.a) * aside;
    if (!free(tx, tz, yo(P))) {
      tx = P.x;
      tz = P.z;
    }
    if (s && now > busy) {
      tx = s.x;
      tz = s.z;
    }
    // left behind a fence or a corner: walk in the person's footsteps
    const far = Math.hypot(P.x - D.x, P.z - D.z);
    if (far < 1.3) trail = trail.slice(-1);
    else if (!s && now > busy && trail.length) {
      while (trail.length > 1 && Math.hypot(trail[0][0] - D.x, trail[0][1] - D.z) < 0.35) trail.shift();
      [tx, tz] = trail[0];
      if (far > 3) {
        D.x = tx;
        D.z = tz;
      }
    }
    const ex = tx - D.x,
      ez = tz - D.z,
      e = Math.hypot(ex, ez),
      stop = s ? 0.35 : tx == P.x ? 0.9 : 0.25;
    let gait = 0;
    if (now < busy);
    else if (e > stop) {
      const q = Math.min(
        e - stop * 0.5,
        (e > 1.6 ? 5.6 : 3.7) * (mv && rush ? 1.8 : 1) * (riding() ? FAST[veh] : 1) * dt,
      );
      if (move(D, (ex / e) * q, (ez / e) * q)) gait = mv && rush ? 1.3 : e > 1.6 ? 1 : 0.75;
      else if (e > 3.5) {
        D.x = P.x;
        D.z = P.z;
      }
      turn(D, Math.atan2(ex, ez), Math.min(1, dt * 10));
    } else if (s) {
      busy = now + 1.6;
      spots = spots.filter((x) => x != s);
      mk.remove(s.g);
      found++;
      d.act('bow', 1);
      $('wsay').textContent = `${nm()} 코가 바빠요.` + tie('sniff');
      drop();
      G.change();
      hud();
    }
    const act = self.play,
      own2 = act?.o.mate && act,
      // in the car the animal sits on the back seat
      carried = riding() && veh == 'car' && !solo && !own2;
    if (carried) {
      D.x = P.x - S3(P.a) * 0.8;
      D.z = P.z - Math.cos(P.a) * 0.8;
      D.a = P.a;
    }
    pp.root.position.set(D.x, carried ? yo(P) + 0.62 : yo(D) + (own2 ? own2.lift : 0), D.z);
    pp.root.rotation.y = D.a;
    d.gait = own2 ? own2.gait : gait;
    me.gait = act ? (act.walk ? 1 : 0) : mv ? (rush ? 1.35 : 1) : 0;
    leash.visible = !solo && !own2 && !carried;
    // on a bed or a seat: the figure rests there until the next step, while the feet stay where they stood
    let u = self.rest;
    if (u && (mv || act || !room || now > (u.until ??= now + u.secs))) u = self.rest = null;
    me.root.rotation.order = 'YXZ';
    me.root.position.set(...(u?.at || [P.x, yo(P), P.z]));
    me.root.rotation.set(u?.lie ? -Math.PI / 2 : 0, u ? u.a : P.a, 0);
    me.p.sit = u?.sit ? 1 : 0;
    // on a bike or in a car: seated on it, and it goes where the feet would
    const rd = riding() && !u ? ride(veh) : null;
    for (const k in rides) rides[k].visible = rides[k] == rd;
    if (rd) {
      rd.position.set(P.x, yo(P), P.z);
      rd.rotation.y = P.a;
      me.root.position.y += SEAT[veh] - me.p.hip;
      me.p.sit = 1;
      me.gait = 0;
    }
    me.p.indoor = !!room;
    if (!act && !self.touch?.handing?.()) {
      const k = now < bent;
      me.p.low = k ? 0.8 : 0;
      me.p.lean = k ? 0.55 : u?.lean || 0;
      me.p.at = k
        ? [1, -1].map(
            (s) =>
              new T.Vector3(
                P.x + S3(P.a) * 0.34 - Math.cos(P.a) * 0.07 * s,
                yo(P) + 0.06,
                P.z + Math.cos(P.a) * 0.34 + S3(P.a) * 0.07 * s,
              ),
          )
        : [null, null];
    }
    if (gait || now < busy) rest = now;
    const ps =
      (carried && 'sit') ||
      own2?.pose ||
      self.still ||
      { sit: 'sit', stay: 'sit', paw: 'sit', down: 'lie' }[told] ||
      (now - rest > 3 ? 'sit' : 'stand');
    if (pp.p != ps) pp.pose(ps);
    me.tick(now);
    pp.tick(now);
    pp.root.updateMatrixWorld(true);
    spots.forEach((s, i) => {
      s.g.rotation.y = now * 1.4 + i;
      s.g.position.y = nav.y(s.x, s.z) + 0.08 * S3(now * 3 + i);
    });
    const hy = yo(P) + 0.62,
      H = [P.x + Math.cos(P.a) * 0.24 + S3(P.a) * 0.12, hy, P.z - S3(P.a) * 0.24 + Math.cos(P.a) * 0.12],
      pack = along();
    rope(leash, H, d.headY());
    // the others come along in a file, each a step behind the one before it and a little to one side
    let lead = D;
    pack.forEach((k, i) => {
      const m = (dogs[k] ||= live(k, 'stand', team, () => {})),
        f = (F[k] ||= { x: D.x, z: D.z, a: D.a, rest: 0, l: new T.Mesh(new T.BufferGeometry(), leash.material) });
      if (!f.l.parent) team.add(f.l);
      m.root.visible = true;
      if (!m.d) return;
      // the one the hands are on stays where it is
      const mine = act?.o.id == k;
      f.l.visible = !mine;
      if (mine) {
        f.x = m.root.position.x;
        f.z = m.root.position.z;
        f.a = m.root.rotation.y;
      } else {
        const q = i % 2 ? 0.3 : -0.3,
          ex = lead.x - S3(lead.a) * 0.55 + Math.cos(lead.a) * q - f.x,
          ez = lead.z - Math.cos(lead.a) * 0.55 - S3(lead.a) * q - f.z,
          e = Math.hypot(ex, ez);
        let g = 0;
        if (Math.hypot(P.x - f.x, P.z - f.z) > 4 || !free(f.x, f.z, yo(P))) {
          f.x = P.x;
          f.z = P.z;
        } else if (e > 0.3 && !act) {
          const s = Math.min(e - 0.15, (e > 1.6 ? 5.6 : 3.7) * (mv && rush ? 1.8 : 1) * dt);
          if (move(f, (ex / e) * s, (ez / e) * s)) g = mv && rush ? 1.3 : e > 1.6 ? 1 : 0.75;
          turn(f, Math.atan2(ex, ez), Math.min(1, dt * 10));
        }
        if (g) f.rest = now;
        m.root.position.set(f.x, yo(f), f.z);
        m.root.rotation.y = f.a;
        m.d.gait = g;
        const p = self.still || (now - f.rest > 3 ? 'sit' : 'stand');
        if (m.p != p) m.pose(p);
      }
      m.tick(now);
      m.root.updateMatrixWorld(true);
      rope(f.l, H, m.d.headY());
      lead = f;
    });
    const c = Math.min(1, dt * 6);
    swing = self.sight?.tick(now, dt, run ? jx : kx, mv ? (kx || ky ? 'stick' : 'path') : kx ? 'stick' : '');
    // pushing on without moving an inch, with nothing free around: help without being asked
    stuck = (kx || ky) && !mv && !self.hold ? stuck + dt : 0;
    if (stuck > 1 && boxed()) self.unstick();
    if (self.sight?.deep()) {
      hud.n = (hud.n || 0) + 1;
      if (mv && hud.n % 10 == 0) hud();
      return;
    }
    v.yaw += (self.yaw - v.yaw) * c;
    const aim = [P.x, yo(P) + 0.8, P.z],
      // brought closer for a moment with an animal, the picture is about the two of them and nothing else
      near = Math.min(1, ((self.zoom || 1) - 1) / 0.8),
      w = near && self.play?.o?.p;
    // indoors the low walls stand between the eye and the two of them: look from higher up for as long as it lasts
    v.pitch += (30 + (room ? 26 * near : 0) - v.pitch) * c;
    if (w) {
      aim[0] += ((w[0] - P.x) / 2) * near;
      aim[2] += ((w[2] - P.z) / 2) * near;
    }
    if (room) {
      const f0 = Math.min(innerWidth, innerHeight) < 500 ? 0.75 : 0.4,
        f = f0 + (1 - f0) * near;
      aim[0] = V.w / 2 + (aim[0] - V.w / 2) * f;
      aim[2] = V.d / 2 + (aim[2] - V.d / 2) * f;
    }
    v.t = v.t.map((q, i) => q + (aim[i] - q) * c);
    hud.n = (hud.n || 0) + 1;
    if (mv && hud.n % 10 == 0) hud();
  }
  const KEY = {
    ArrowUp: 'u',
    KeyW: 'u',
    ArrowDown: 'd',
    KeyS: 'd',
    ArrowLeft: 'l',
    KeyA: 'l',
    ArrowRight: 'r',
    KeyD: 'r',
    ShiftLeft: 's',
    ShiftRight: 's',
  };
  let tap = {};
  // the keys work wherever the focus is, as long as the game is what is on the screen
  addEventListener('keydown', (e) => {
    if (
      G.at != 'play' ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) ||
      document.querySelector('dialog[open]')
    )
      return;
    const k = KEY[e.code];
    if (self.shoot && !k) {
      if ((e.code == 'Space' || e.code == 'Enter') && e.target.tagName != 'BUTTON') self.shoot();
      return;
    }
    if (k) {
      if (self.hold) {
        if (self.play?.fun && k != 's') self.play.stop = 1;
        return;
      }
      if (!e.repeat && k != 's') {
        if (tap.k == k && e.timeStamp - tap.t < 280) self.dash = true;
        tap = { k, t: e.timeStamp };
      }
      keys.add(k);
      e.preventDefault();
      v.need = true;
    } else if (/^Digit[1-9]$/.test(e.code)) $('chat').querySelectorAll('button')[e.code[5] - 1]?.click();
    else if (e.code == 'KeyE' || ((e.code == 'Enter' || e.code == 'Space') && e.target.tagName != 'BUTTON')) {
      const b = $('chat').querySelector('button');
      if (b) {
        b.click();
        e.preventDefault();
      }
    }
  });
  addEventListener('keyup', (e) => {
    keys.delete(KEY[e.code]);
    if (KEY[e.code] && ![...'udlr'].some((k) => keys.has(k))) self.dash = false;
  });
  addEventListener('blur', () => {
    keys.clear();
    self.dash = false;
  });
  cv.onclick = (e) => {
    if (self.play) {
      if (self.play.tap) self.play.tap();
      else self.play.stop = 1;
      return;
    }
    if (self.hold || performance.now() - self.slid < 150) return;
    self.dash = e.timeStamp - tap.c < 350;
    tap.c = e.timeStamp;
    const b = cv.getBoundingClientRect(),
      X = e.clientX - b.left,
      Y = e.clientY - b.top;
    let g = null;
    for (const y of [4, 3, 2, 1, 0.5, 0.1, 0]) {
      const [x, z] = v.ground(X, Y, y),
        i = nav.I(x, z);
      if (i >= 0 && Math.abs(nav.H[i] - y) < 0.3) {
        g = [x, z];
        break;
      }
      if (y == 0 && !g) g = [x, z];
    }
    const s = nav.I(P.x, P.z),
      all = nav.flood(s),
      t = nav.snap(...g, all.from);
    path = [];
    for (let i = t; i != s && i >= 0; i = all.from[i]) path.unshift(nav.at(i));
  };
  seg(
    'wreg',
    Plan.towns(W).map(([k, r]) => [k, r.name]),
    rid,
    (k) => {
      if (self.hold) return void mark();
      cv.parentNode.classList.add('busy');
      setTimeout(() => {
        enter(k);
        cv.parentNode.classList.remove('busy');
      }, 40);
    },
  );
  const mark = () => {
    for (const b of $('wreg').children) b.setAttribute('aria-pressed', b.dataset.k == rid);
  };
  crew();
  $('turn').onclick = () => {
    const deep = self.sight?.deep();
    if (room && !deep) return;
    self.yaw += deep ? 45 : 90;
    spin = performance.now() + 1200;
  };
  let spin = 0;
  G.fn.push(hud);
  let on = false;
  new IntersectionObserver(
    (es) => {
      on = es.at(-1).isIntersecting;
      if (on && !nav) enter(G.who?.region || 'hill');
    },
    { rootMargin: '200px' },
  ).observe(cv);
  const loop = () => {
    requestAnimationFrame(loop);
    if (
      on &&
      (self.play ||
        (keys.size && !(keys.size == 1 && keys.has('s'))) ||
        self.stick[0] ||
        self.stick[1] ||
        performance.now() / 1000 < bent + 0.1 ||
        path.length ||
        swing ||
        performance.now() < spin ||
        performance.now() / 1000 < busy + 0.3 ||
        mv)
    )
      v.need = true;
  };
  loop();
  const route = (x, z) => {
    const s = nav.I(P.x, P.z),
      a = nav.flood(s),
      t = nav.snap(x, z, a.from),
      c = [];
    for (let i = t; i != s && i >= 0; i = a.from[i]) c.unshift(nav.at(i));
    return c;
  };
  const was = {},
    self = {
      stick: [0, 0],
      yaw: 45,
      // out of a place one cannot leave: beside it when there is no way on, else back to where one came in
      unstick() {
        if (!nav) return;
        self.halt?.();
        if (self.play) self.play.stop = 1;
        // a hold that nothing is behind any more would keep the legs still for good
        if (!self.play) self.hold = false;
        const lost = !(nav.main[nav.I(P.x, P.z)] >= 0);
        stuck = 0;
        path = [];
        self.stick = [0, 0];
        stand(...(lost ? [P.x, P.z] : room ? room.at : gate()));
        $('wsay').textContent = lost ? '끼어 있어서 옆으로 빼냈어요.' : '처음 자리로 옮겼어요.';
        v.need = true;
      },
      look: 1, // how near the player has pulled the camera
      dash: false,
      slid: -999,
      // lean over a spot, hands on the work
      bend([x, , z]) {
        P.a = Math.atan2(x - P.x, z - P.z);
        bent = performance.now() / 1000 + 0.7;
      },
      // for a photo: no smells to follow, and both look into the camera
      quiet(on) {
        mk.visible = !on && !solo;
      },
      face() {
        const a = (v.yaw * Math.PI) / 180;
        path = [];
        posed = true;
        // seen through one's own eyes there is only the dog to look back
        if (self.sight?.S.m == 'eye') {
          const x = P.x - S3(a) * 1.5,
            z = P.z - Math.cos(a) * 1.5;
          if (!solo && free(x, z, yo(P))) {
            D.x = x;
            D.z = z;
            D.a = a;
          }
          v.need = true;
          return;
        }
        const x = P.x + Math.cos(a) * 0.75,
          z = P.z - S3(a) * 0.75;
        if (!solo && free(x, z, yo(P))) {
          D.x = x;
          D.z = z;
        }
        P.a = a + 0.12;
        D.a = a - 0.12;
        me.p.wave = performance.now() / 1000 + 1.6;
        v.need = true;
      },
      // a learned cue: the dog leaves what it is doing
      cue(k) {
        if (solo || !nav) return;
        const n = performance.now() / 1000;
        order = { k, until: n + ({ stay: 8, come: 4, spin: 2 }[k] || 3) };
        busy = k == 'come' ? 0 : order.until;
        if (k == 'paw' && !self.play) self.touch.run(self.touch.list()[0].touch, 'paw');
        else {
          if (k == 'spin') pet().d.act(k, n);
          me.p.wave = n + 0.7;
        }
        $('wsay').textContent = tell(
          {
            sit: '{이} 바로 앉았어요.',
            down: '{이} 납작 엎드렸어요.',
            spin: '{이} 빙글 돌았어요.',
            paw: '{이} 앞발을 척 올려요.',
            stay: '{이} 꼼짝 않고 기다려요.',
            come: '{이} 냄새 맡다 말고 달려와요.',
          }[k],
          nm(),
        );
        v.need = true;
      },
      v,
      P,
      D,
      me,
      pet,
      free: (x, z, y) => free(x, z, y),
      enter,
      navFor,
      run: false,
      tie,
      with: mate,
      going,
      take,
      leave: stay,
      mate: () => (solo ? '' : id),
      along,
      one: (k) => dogs[k],
      rid: () => rid,
      like: () => W.regions[rid].like || rid,
      room: () => room,
      into,
      things: () => [],
      hold: false,
      open: (k) => {
        if (k != rid || !nav || room) enter(k);
        mark();
      },
      // far targets: cut to about seven metres before them, then walk
      jump(x, z) {
        self.halt?.();
        path = route(x, z);
        if (path.length > 30) {
          [P.x, P.z] = path[path.length - 28];
          [D.x, D.z] = path[path.length - 30];
          trail = [];
          path = path.slice(-28);
          v.t = [P.x, yo(P) + 0.8, P.z];
        }
        v.need = true;
      },
      moved: (k) => {
        delete navs[k];
        if (k == rid && nav && !room) enter(k);
      },
      nav: () => nav,
      reach: () => reach,
      go(x, z) {
        path = route(x, z);
        v.need = true;
        return path.at(-1);
      },
    };
  return self;
}
