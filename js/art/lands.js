// The eastern halves of the three villages. Each builder also leaves what can be done there in userData.fun, next to where it is built, and what turns by itself in userData.move.
// fun: {k: kind, at: [x, z] where the player stands, ...}; js/village/fun.js plays them.
const landKit = (W, V, S) => {
  const k = new Kit(),
    r = rng(V.w * 7 + V.d),
    u = (S.userData = { lamps: [], posts: [], fun: [], move: [], ...S.userData }),
    y = (z) => lvl(V, z),
    box = (...a) => k.box(...a),
    zone = (id) => V.zones.find((q) => q.id == id),
    P = (n, x, z, d = 0, v, h = y(z)) => prop(k, n, x, h, z, d, v),
    O = (t, x, z, s = 1, h = y(z)) => k.add(tree(t, s), x, h, z, r() * 6),
    fun = (o) => u.fun.push(o);
  // evergreen, with fruit all year
  const fruit = (x, z, leaf, c, h = y(z)) => {
    box(x - 0.13, h, z - 0.13, 0.26, 1.1, 0.26, 'plain:#7a5238');
    for (const [a, b, q, s] of [
      [0, 1.65, 0, 2.3],
      [0.5, 1.35, 0.25, 1.6],
      [-0.45, 1.4, -0.3, 1.6],
    ])
      k.add(leafBall(leaf), x + a, h + b, z + q, r() * 6, s);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        e = 1.15 + (i % 4) * 0.24,
        d = 0.82 - Math.abs(e - 1.5) * 0.5;
      box(x + Math.cos(a) * d - 0.08, h + e, z + S3(a) * d - 0.08, 0.17, 0.17, 0.17, 'plain:' + c);
    }
  };
  // dry stone wall along x with openings
  const wall = (a, b, z, gaps = [], t = 'stone:#9c9484') => {
    for (let x = a; x < b; x++)
      if (!gaps.some(([p, q]) => x + 1 > p && x < q)) {
        box(x, y(z), z, 1, 0.7, 0.35, t);
        box(x, y(z) + 0.7, z - 0.06, 1, 0.14, 0.47, 'plain:#59636b');
      }
  };
  const roads = (t) => {
    for (const [x, z, w, d] of V.roads)
      for (const [a, b, h] of V.levels) {
        const z0 = Math.max(z, a),
          z1 = Math.min(z + d, b);
        if (z1 > z0) box(x, h, z0, w, 0.04, z1 - z0, t);
      }
    for (const [x, z, h] of V.stairs)
      for (let i = 0; i < 4; i++) box(x, h - 1, z + i * 0.35, 3, 1 - i * 0.25, 0.35, 'stone:#b5ae9c');
  };
  const grass = (n, a, b, off) => {
    for (let i = 0; i < n; i++) {
      const x = a + r() * (b - a - 0.4),
        z = r() * (V.d - 0.4),
        h = y(z),
        c = ['#fff6e0', '#f2cd69', '#e98590', '#b79ad6'][(r() * 4) | 0];
      if (off(x, z)) continue;
      box(x, h, z, 0.07, 0.3, 0.07, 'plain:#5f8f45');
      if (i % 3) box(x + 0.12, h, z + 0.07, 0.07, 0.22, 0.07, 'plain:#9cc25e');
      else box(x - 0.06, h + 0.28, z - 0.06, 0.19, 0.13, 0.19, 'plain:' + c);
    }
  };
  // the lights themselves are few and go to the posts nearest to the player
  const lamps = (list) => {
    for (const [x, z] of list) {
      prop(k, 'lamp', x - 0.2, y(z), z - 0.2);
      u.posts.push([x + 0.3, y(z) + 2.8, z + 0.6]);
    }
    while (u.lamps.length < 8) {
      const l = new T.PointLight('#ffb763', 16, 9, 1.5);
      l.position.set(...u.posts[u.lamps.length % u.posts.length]);
      u.lamps.push(l);
      S.add(l);
    }
  };
  // things lying about in a place; a full basket is thanked with a snack
  const lying = (id, f, n, gift, pad = 1) => {
    const q = zone(id);
    fun({ k: 'pick', id, f, n, gift, in: [q.x + pad, q.z + pad, q.w - 2 * pad, q.d - 2 * pad] });
  };
  // moving parts are not in the way of anybody
  const part = (build) => {
    const q = new Kit();
    build(q);
    const g = q.done();
    g.traverse((m) => (m.userData.walker = 1));
    S.add(g);
    return g;
  };
  const swing = (x, z, c = '#a8703f') => {
    const h = y(z);
    for (const a of [-1.1, 1.1]) {
      box(x + a - 0.07, h, z - 0.6, 0.14, 2.5, 0.14, WD);
      box(x + a - 0.07, h, z + 0.5, 0.14, 2.5, 0.14, WD);
    }
    box(x - 1.3, h + 2.45, z - 0.07, 2.6, 0.14, 0.14, WD);
    const g = part((q) => {
      for (const a of [-0.36, 0.33]) q.box(a, -2, -0.02, 0.03, 2, 0.04, DK);
      q.box(-0.42, -2.05, -0.17, 0.84, 0.07, 0.36, 'plain:' + c);
    });
    g.position.set(x, h + 2.45, z);
    fun({ k: 'rest', id: 'swing', at: [x, z + 1.5], sit: [x, h + 0.16, z], a: 0, dog: [x + 1.6, z + 1], swing: g });
  };
  const hammock = (x, z, h = y(z)) => {
    for (const a of [-1.5, 1.4]) box(x + a, h, z - 0.06, 0.14, 1.5, 0.14, WK);
    for (let i = -10; i < 10; i++) {
      const t = (i + 0.5) / 9,
        c = ((i + 10) >> 1) % 2 ? 'plain:#f2ecdd' : 'plain:#d9738a';
      box(x + i * 0.14, h + 0.42 + t * t * 0.7, z - 0.38, 0.14, 0.14, 0.76, c);
    }
    fun({ k: 'rest', id: 'hammock', at: [x, z + 1], sit: [x, h + 0.4, z], a: 0.2, dog: [x + 0.7, z + 0.9] });
  };
  const campfire = (x, z) => {
    const h = y(z);
    prop(k, 'fire', x - 0.7, h, z - 0.7);
    box(x - 1.9, h, z - 0.8, 0.45, 0.34, 1.6, WK);
    box(x - 0.8, h, z + 1.2, 1.6, 0.34, 0.45, WK);
    u.posts.push([x, h + 1.2, z]);
    fun({
      k: 'rest',
      id: 'fire',
      at: [x + 1.5, z + 0.5],
      sit: [x + 1.2, h, z + 0.2],
      a: -1.7,
      dog: [x + 0.9, z + 1.05],
    });
  };
  const picnic = (x, z, id = 'mat', c = '#d9738a') => {
    const h = y(z);
    box(x - 1.1, h, z - 0.85, 2.2, 0.05, 1.7, 'cloth:' + c + ':#f2ecdd');
    box(x + 0.5, h + 0.05, z - 0.65, 0.42, 0.3, 0.34, 'plain:#c99a62');
    fun({
      k: 'rest',
      id,
      at: [x - 0.4, z + 1.2],
      sit: [x - 0.35, h + 0.05, z],
      a: 0.5,
      dog: [x + 0.4, z + 0.2],
    });
  };
  // an oval trip over water that ends where it began; ax and az are half the oval
  const boat = (id, at, [cx, cz], ax, az, h, build, secs = 46) => {
    const g = part(build),
      a0 = Math.atan2((at[1] - cz) / az, (at[0] - cx) / ax),
      on = (a) => [cx + Math.cos(a) * ax, cz + S3(a) * az];
    const put = (s) => {
      const a = a0 + s * Math.PI * 2,
        [x, z] = on(a),
        [x2, z2] = on(a + 0.02),
        q = [x, h + 0.03 * S3(s * 160), z, Math.atan2(x2 - x, z2 - z)];
      g.position.set(...q.slice(0, 3));
      g.rotation.y = q[3];
      return q;
    };
    put(0);
    fun({ k: 'ride', id, at, put, T: secs, seat: 0.16, dog: [0, 0.16, 0.6] });
  };
  return {
    ...{ k, r, u, y, box, zone, P, O, fruit, wall, roads, grass, lamps, fun, lying, part },
    ...{ swing, hammock, campfire, picnic, boat },
    done: () => S.add(k.done()),
  };
};
const onRoad = (V, x, z, m = 0.3) => V.roads.some((q) => inR(x, z, q, m));
const duck = (c) => (q) => {
  q.box(-0.75, -0.1, -1.1, 1.5, 0.35, 2.3, 'plain:' + c);
  for (const s of [-0.75, 0.6]) q.box(s, 0.25, -1.1, 0.15, 0.3, 2.1, 'plain:' + c);
  q.box(-0.75, 0.25, -1.15, 1.5, 0.45, 0.15, 'plain:' + c);
  q.box(-0.2, 0.2, 1.1, 0.4, 1, 0.35, 'plain:' + c);
  q.box(-0.3, 1.1, 1, 0.6, 0.5, 0.6, 'plain:' + c);
  q.box(-0.16, 1.2, 1.6, 0.32, 0.14, 0.28, 'plain:#ee7a2a');
  for (const s of [-0.31, 0.27]) q.box(s, 1.36, 1.36, 0.05, 0.12, 0.12, DK);
};
const rowboat = (c) => (q) => {
  q.box(-0.6, -0.15, -1.2, 1.2, 0.2, 2.4, 'plank:' + c);
  for (const s of [-0.7, 0.56]) q.box(s, -0.1, -1.1, 0.14, 0.42, 2.2, 'plank:' + c);
  for (const s of [-1.28, 1.14]) q.box(-0.55, -0.1, s, 1.1, 0.46, 0.14, 'plank:' + c);
  q.box(-0.56, 0.1, -0.35, 1.12, 0.07, 0.4, WL);
};
const WIDE = {
  hill(W, V, S) {
    const L = landKit(W, V, S),
      { k, r, u, box, zone, P, O, fruit, fun, lying, part } = L;
    u.posts.push(...u.lamps.map((l) => l.position.toArray()));
    const o = zone('orchard');
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) fruit(o.x + 2.2 + i * 4.4, o.z + 2.2 + j * 4.4, '#5b9048', '#d8402f');
    for (const x of [o.x + 3.4, o.x + 12.2]) P('crates', x, o.z + 12.4);
    lying('orchard', 'apple', 6, 'sweet', 0.6);
    // windmill and sunflowers
    const m = zone('mill2'),
      mx = m.x + 4,
      mz = m.z + 4;
    for (let i = 0; i < 6; i++) {
      const e = 3.4 - i * 0.32;
      box(mx - e / 2, 2 + i * 1.05, mz - e / 2, e, 1.05, e, i ? 'plain:#f5efe0' : 'stone:#a8a293');
    }
    k.gable(mx - 1.1, 8.3, mz - 1.1, 2.2, 2.2, 'z', 1, 'mine:roof:roof:#b8452d', 'plain:#f5efe0', 0.25);
    box(mx - 0.5, 2, mz + 1.66, 1, 1.7, 0.12, WD);
    const sail = part((q) => {
      for (const [a, b, w, h] of [
        [-0.06, -4, 0.12, 8],
        [-4, -0.06, 8, 0.12],
      ])
        q.box(a, b, 0, w, h, 0.12, WD);
      for (const [a, b, w, h] of [
        [0.06, 1, 0.8, 2.8],
        [-0.86, -3.8, 0.8, 2.8],
        [1, -0.86, 2.8, 0.8],
        [-3.8, 0.06, 2.8, 0.8],
      ])
        q.box(a, b, 0.03, w, h, 0.06, 'plain:#fffaf0');
    });
    sail.position.set(mx, 7.9, mz + 1.7);
    u.move.push((t) => (sail.rotation.z = t * 0.5));
    for (let i = 0; i < 70; i++) {
      const x = m.x + 0.6 + (i % 10) * 1.35 + r() * 0.5,
        z = m.z + 7.4 + ((i / 10) | 0) * 0.9 + r() * 0.3,
        h = 1 + r() * 0.5;
      if (i % 10 == 5) continue;
      box(x, 2, z, 0.08, h, 0.08, 'plain:#6a9a48');
      box(x - 0.17, 2 + h, z, 0.42, 0.42, 0.1, 'plain:#f2c22e');
      box(x - 0.06, 2.11 + h, z + 0.06, 0.2, 0.2, 0.08, 'plain:#6b4630');
    }
    // sheep
    const s = zone('ranch');
    for (const q of [0, 10]) rail(box, s.x + q, 2, s.z + s.d - 0.4, 7, 0, WL);
    for (const q of [0, 17]) rail(box, s.x + q, 2, s.z, 16, 1, WL);
    rail(box, s.x, 2, s.z, 17, 0, WL);
    box(s.x + 1, 2, s.z + 1, 5.4, 2.4, 4, 'plank:#b8452d');
    k.gable(s.x + 1, 4.4, s.z + 1, 5.4, 4, 'x', 1.5, 'mine:roof:roof:#59636b', 'plank:#b8452d', 0.35);
    box(s.x + 2.8, 2, s.z + 5, 1.8, 2, 0.06, WH);
    for (const [a, b] of [
      [12, 2],
      [13.4, 2.2],
      [12.7, 3.5],
    ])
      box(s.x + a, 2, s.z + b, 1.2, 0.8, 1.1, 'dirt:#e0bd5a');
    const flock = [0, 1, 2, 3, 4].map((i) => ({
      g: part((q) => {
        q.box(-0.34, 0.28, -0.5, 0.68, 0.6, 1, 'plain:#fbf6ea');
        q.box(-0.26, 0.82, -0.4, 0.52, 0.12, 0.8, 'plain:#fffdf6');
        q.box(-0.17, 0.5, 0.48, 0.34, 0.4, 0.34, 'plain:#4a3f3c');
        q.box(-0.2, 0.86, 0.46, 0.4, 0.14, 0.3, 'plain:#fffdf6');
        for (const a of [-0.24, 0.12]) for (const b of [-0.4, 0.26]) q.box(a, 0, b, 0.12, 0.3, 0.12, 'plain:#4a3f3c');
      }),
      x: s.x + 5 + (i % 3) * 3.6,
      z: s.z + 8 + (i % 2) * 3,
      f: i * 1.7,
    }));
    u.move.push((t) => {
      for (const { g, x, z, f } of flock) {
        const a = t * 0.11 + f + 0.5 * S3(t * 0.4 + f);
        g.position.set(x + Math.cos(a) * 1.5, 2 + Math.max(0, S3(t * 5 + f)) * 0.03, z + S3(a) * 1.5);
        g.rotation.y = -a;
      }
    });
    fun({ k: 'look', id: 'sheep', at: [s.x + 8.4, s.z + s.d - 2] });
    const g = zone('garden');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 30; i++) {
        if (i == 14 || i == 15) continue;
        const x = g.x + 0.8 + i * 0.53,
          z = g.z + 1 + j * 2;
        box(x, 1, z, 0.07, 0.4, 0.07, 'plain:#5f8f45');
        box(x - 0.1, 1.38, z - 0.1, 0.27, 0.24, 0.27, 'plain:' + ['#d8402f', '#f2c22e', '#e98590', '#b79ad6'][j]);
      }
    lying('garden', 'daisy', 6, 'millet');
    const c = zone('crop');
    for (let i = 0; i < 5; i++) {
      box(c.x + 1, 1, c.z + 0.8 + i * 1.6, 14, 0.18, 0.9, 'dirt:#7d5738');
      for (let j = 0; j < 20; j++)
        if ((i + j) % 4)
          k.add(leafBall(i % 2 ? '#86b452' : '#5b8f50', 3), c.x + 1.5 + j * 0.68, 1.3, c.z + 1.25 + i * 1.6, j, 0.75);
    }
    P('scare', c.x + 7, c.z + 2);
    lying('crop', 'carrot', 6, 'carrot');
    const w = zone('swings');
    L.swing(w.x + 3, w.z + 3);
    L.swing(w.x + 8, w.z + 3, '#d9532c');
    P('bench', w.x + 12, w.z + 2);
    P('slide', w.x + 11, w.z + 5.5);
    for (const [x, z] of [
      [85, 17.6],
      [110, 18],
      [127, 18.4],
      [128, 3],
    ])
      O('cherry', x, z, 1.3);
    const b = zone('brook');
    for (const x of [5.2, 12.2]) {
      box(b.x + x - 1.2, 0.05, 42.2, 2.4, 0.14, 2.8, 'floor:#b98552');
      fun({ k: 'fish', id: 'brook', at: [b.x + x, 43], to: [b.x + x, -0.45, 41.2] });
    }
    P('bench', b.x + 7.6, b.z + 4.6);
    O('zelkova', b.x + 1.5, b.z + 5.6, 0.6);
    const n = zone('picnic');
    L.picnic(n.x + 3, n.z + 2.6);
    L.picnic(n.x + 8, n.z + 4.6, 'mat', '#5f86b5');
    L.campfire(n.x + 13, n.z + 3.4);
    O('zelkova', n.x + 5.4, n.z + 1.3, 0.55);
    const t = zone('oaks');
    for (const [x, z, q] of [
      [2, 1.6, 0.8],
      [6.4, 4.6, 0.7],
      [10, 1.4, 0.85],
      [14.4, 4.4, 0.8],
      [3, 6.4, 0.6],
    ])
      O('zelkova', t.x + x, t.z + z, q);
    lying('oaks', 'acorn', 7, 'gum', 0.6);
    for (const [x, z, t, q] of [
      [86, 34.4, 'bush', 1],
      [104, 30, 'hydra', 1.2],
      [109.4, 28, 'pine', 1.3],
      [127.6, 28, 'pine', 1.4],
      [104, 46, 'bush', 1.2],
      [109, 50, 'hydra', 1.2],
      [127.4, 46, 'cherry', 1.3],
      [147, 30, 'pine', 1.5],
      [147, 46, 'pine', 1.3],
      [84.8, 8, 'pine', 1.5],
      [84.6, 29, 'bush', 1.3],
    ])
      O(t, x, z, q);
    L.wall(84, 148, 23.6, [[105, 108]]);
    P('sign', 108.6, 33.8);
    P('busstop', 98, 33);
    L.lamps([
      [92.6, 20.6],
      [108.6, 20.4],
      [124.6, 20.6],
      [104.4, 34.5],
      [118, 34.4],
      [140, 34.4],
      [104.4, 51.5],
      [126.6, 51.4],
      [109, 43.6],
    ]);
    const full = [c, m, g].map((q) => [q.x, q.z, q.w, q.d]);
    L.grass(
      520,
      85,
      148,
      (x, z) => onRoad(V, x, z) || (z > 39 && z < 43.5) || z > 55 || full.some((q) => inR(x, z, q)),
    );
    L.done();
  },
  sea(W, V, S) {
    const L = landKit(W, V, S),
      { k, r, u, box, zone, P, O, fruit, fun, lying } = L;
    u.posts.push(...u.lamps.map((l) => l.position.toArray()));
    for (let i = 32; i < 63; i++)
      box(i * 2, -1.6, 43, 2, 1.45, Math.max(0.1, 1 + S3(i * 0.7) * 0.5 + S3(i * 0.31) * 0.6), 'dirt:#c9b27c');
    for (let i = 64; i < 126; i++)
      box(i, -0.3, 44.2 + S3(i * 0.35) * 0.5 + S3(i * 0.155) * 0.6, 1, 0.06, 0.28, 'plain:#f4fbf8');
    for (let x = 64; x < 126; x += 2)
      if (x + 2 <= 92 || x >= 95) {
        rail(box, x, 2, 15.8, 2, 0, WH, 1);
        rail(box, x, 1, 31.7, 2, 0, WH, 1);
      }
    const c = zone('citrus');
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++) fruit(c.x + 2.4 + i * 4.5, c.z + 2.6 + j * 4.8, '#3f7a44', '#f08a2c');
    P('crates', c.x + 9, c.z + 9.4);
    lying('citrus', 'citrus', 6, 'pollack', 0.6);
    const v = zone('windy');
    L.swing(v.x + 5, v.z + 5);
    P('bench', v.x + 10, v.z + 8.4);
    P('pavilion', v.x + 17, v.z + 2);
    for (const [x, z, t, s] of [
      [1.4, 2, 'pine', 1.5],
      [13, 2, 'pine', 1.7],
      [23.6, 8, 'bush', 1.3],
      [1.6, 9.4, 'hydra', 1.2],
      [25, 2, 'pine', 1.4],
    ])
      O(t, v.x + x, v.z + z, s);
    const m = zone('shopst');
    for (let i = 0; i < 6; i++) P('stall', m.x + 1 + (i % 3) * 7, m.z + 1 + ((i / 3) | 0) * 4.4, 0, i % 3);
    for (const x of [4.4, 11.4]) P('parasol', m.x + x, m.z + 2.6);
    P('fishrack', m.x + 18.4, m.z + 5);
    fun({ k: 'look', id: 'market', at: [m.x + 9.6, m.z + 4] });
    const d = zone('deck');
    box(d.x + 1, 1, d.z + 1, 25, 0.1, 7, 'floor:#c9a878');
    L.hammock(d.x + 5, d.z + 3.4, 1.1);
    L.hammock(d.x + 12, d.z + 3.4, 1.1);
    for (const x of [17, 22]) P('parasol', d.x + x, d.z + 2.4, 0, 0, 1.1);
    for (const x of [0.4, 9, 24]) prop(k, 'palm', d.x + x, 1, d.z + 6.4, 0, x);
    const h = zone('shells');
    lying('shells', 'shell', 8, 'fish');
    P('parasol', h.x + 4, h.z + 1);
    for (let i = 0; i < 4; i++)
      box(h.x + 15 + i * 1.5, 0, h.z + 3 + (i % 2), 1.1, 0.35 + (i % 3) * 0.2, 0.9, 'stone:#8f887a');
    const p = zone('pier');
    box(p.x + 2, 0, 41.2, 2.6, 0.16, 1, 'floor:#b98552');
    box(p.x + 2, 0.16, 42, 2.6, 0.16, 12, 'floor:#b98552');
    box(p.x + 0.4, 0.16, 51, 6, 0.16, 3, 'floor:#b98552');
    for (let i = 0; i < 6; i++) for (const x of [2.05, 4.4]) box(p.x + x, -1.4, 43 + i * 2, 0.16, 1.6, 0.16, WK);
    for (const [x, a] of [
      [1.2, -2],
      [5.6, 2],
    ])
      fun({ k: 'fish', id: 'pier', at: [p.x + x, 52.6], to: [p.x + x + a * 1.1, -0.28, 53.4] });
    const q = zone('castle');
    fun({ k: 'make', id: 'castle', at: [q.x + 5, q.z + 4.6], on: [q.x + 5, 0, q.z + 3.6] });
    for (const x of [1.4, 9]) P('parasol', q.x + x, q.z + 1.4);
    L.campfire(q.x + 13, q.z + 3);
    box(q.x + 17, -0.1, 42, 2.2, 0.2, 5.5, 'floor:#b98552');
    L.boat('duck', [q.x + 18, 47.2], [q.x + 6, 51.6], 14, 4.6, -0.3, duck('#fffaf0'));
    u.fun.at(-1).at = [q.x + 18, 46.6];
    for (const x of [66, 90.4, 100.4, 123]) prop(k, 'palm', x - 1, 0, 33, 0, x);
    prop(k, 'boat', 76, -0.35, 51, 0, 1);
    L.lamps([
      [70, 26.2],
      [84, 26.4],
      [91.4, 26.2],
      [96, 26.4],
      [110, 26.2],
      [122, 26.4],
      [72, 12.4],
      [96, 12.4],
      [112, 12.4],
      [91, 40],
      [101.4, 40],
    ]);
    L.grass(700, 65, 126, (x, z) => z > 12.6 || onRoad(V, x, z));
    for (let i = 0; i < 90; i++)
      box(65 + r() * 60, 0, 33 + r() * 9, 0.14, 0.07, 0.14, ['plain:#f4efe2', 'plain:#e7a79a', 'plain:#c9b27c'][i % 3]);
    L.done();
  },
  city(W, V, S) {
    const L = landKit(W, V, S),
      { k, r, u, box, zone, P, O, fun, lying, part } = L,
      G = 'grass:#86ad57',
      rv = zone('river');
    u.posts.push(...u.lamps.map((l) => l.position.toArray()));
    for (const [x, z, w, d] of [
      [68, 0, 62, 26],
      [68, 26, rv.x - 68, 30],
      [68, 56, 62, 21],
    ])
      box(x, -1.6, z, w, 1.6, d, 'stone:#8f8a7e', PV);
    box(rv.x, -1.6, 26, 26, 1.2, 30, 'stone:#6f7a78', 'water:#5fa9b8');
    for (const z of [17, 58]) {
      box(68, 0, z, 62, 0.03, 6, AS);
      for (let x = 69.4; x < 129; x += 2.6) box(x, 0.03, z + 2.95, 1.4, 0.02, 0.12, 'plain:#e8c35a');
      for (const q of [-0.2, 6]) box(68, 0, z + q, 62, 0.14, 0.2, CC);
    }
    for (const [x, z, d, v] of [
      [78, 17.6, 2, 2],
      [98, 20.8, 0, 1],
      [116, 17.6, 2, 0],
      [84, 61.8, 0, 3],
      [108, 58.6, 2, 4],
    ])
      P('car', x, z, d, v, 0.03);
    for (const x of [72, 80, 88, 96, 112, 120, 127])
      for (const z of [15.9, 24.3, 65.2]) {
        box(x - 0.5, 0, z - 0.5, 1, 0.16, 1, CC, 'plain:#5a3b28');
        O(z < 20 ? 'zelkova' : 'cherry', x, z, z < 20 ? 0.42 : 0.8, 0.14);
      }
    // funfair: a big wheel
    const f = zone('funfair'),
      [wx, wy, wz] = [f.x + 9, 6.6, f.z + 5],
      N = 8,
      R = 5.2;
    box(f.x, 0, f.z, f.w, 0.06, f.d, 'tile:#e6cfa8');
    for (const z of [wz - 1.3, wz + 1.2]) {
      for (const s of [-1, 1])
        for (let i = 0; i < 22; i++)
          box(wx + s * (2.4 - i * 0.11) - 0.14, i * 0.3, z, 0.28, 0.32, 0.16, 'plain:#f2ecdd');
      box(wx - 0.3, wy - 0.3, z, 0.6, 0.6, 0.2, YEL);
    }
    const rim = part((q) => {
        for (let i = 0; i < 96; i++) {
          const a = (i / 96) * Math.PI * 2,
            [c, s] = [Math.cos(a), S3(a)];
          for (const z of [-0.95, 0.85])
            q.box(c * R - 0.2, s * R - 0.2, z, 0.4, 0.4, 0.1, i % 12 ? 'plain:#d9532c' : 'glow:#ffe09a');
          if (i % 12 == 0)
            for (let j = 1; j < 18; j++)
              q.box(c * j * 0.29 - 0.07, s * j * 0.29 - 0.07, -0.05, 0.15, 0.15, 0.1, 'plain:#f2ecdd');
        }
      }),
      cabs = [...Array(N)].map((_, i) =>
        part((q) => {
          const c = 'plain:' + ['#d9532c', '#e8b53a', '#3f8a86', '#5f86b5'][i % 4];
          q.box(-0.65, -1.25, -0.6, 1.3, 0.5, 1.2, c);
          for (const x of [-0.65, 0.55]) for (const z of [-0.6, 0.5]) q.box(x, -0.75, z, 0.1, 0.8, 0.1, WH);
          q.box(-0.75, 0.05, -0.7, 1.5, 0.14, 1.4, c);
        }),
      );
    rim.position.set(wx, wy, wz);
    // the clock of the fair and the moments the rides were boarded
    const on = { t: 0, wheel: 0, train: 0 };
    const wheel = () => {
      const a = (on.t - on.wheel) * 0.16;
      rim.rotation.z = a;
      cabs.forEach((g, i) => {
        const b = a - Math.PI / 2 + (i / N) * Math.PI * 2;
        g.position.set(wx + Math.cos(b) * R, wy + S3(b) * R, wz);
      });
    };
    fun({
      k: 'ride',
      id: 'wheel',
      at: [wx, wz + 2.6],
      T: (Math.PI * 2) / 0.16,
      go: () => (on.wheel = on.t),
      put() {
        const p = cabs[0].position;
        return [p.x, p.y - 0.95, p.z, 0];
      },
      seat: 0,
      dog: [0.36, 0, 0.2],
    });
    // a merry-go-round
    const [mx, mz] = [f.x + 24, f.z + 6],
      horses = [...Array(6)].map((_, i) =>
        part((q) => {
          const c = 'plain:' + ['#fffaf0', '#c98d5c', '#f0c9b0'][i % 3];
          q.box(-0.2, 0.55, -0.5, 0.4, 0.45, 1, c);
          q.box(-0.15, 0.85, 0.4, 0.3, 0.6, 0.28, c);
          q.box(-0.16, 1.25, 0.45, 0.32, 0.3, 0.5, c);
          q.box(-0.06, 1, 0.3, 0.12, 0.55, 0.14, 'plain:#8a4a22');
          for (const x of [-0.18, 0.08]) for (const z of [-0.45, 0.35]) q.box(x, 0.1, z, 0.1, 0.5, 0.1, c);
          q.box(-0.23, 0.98, -0.2, 0.46, 0.08, 0.4, 'plain:#d8402f');
          q.box(-0.03, 0, 0.2, 0.06, 2.6, 0.06, 'plain:#e8c35a');
        }),
      );
    k.add(
      turned('carousel', [
        [0, 2, 34, 34, '#c99a62'],
        [2, 28, 5, 5, '#e8b53a'],
      ]),
      mx,
      0,
      mz,
    );
    // the roof is taken off while the player rides below it
    const roof = turned('carroof', [
      [0, 2, 37, 36, '#d9532c'],
      [2, 4, 36, 29, '#fffaf0'],
      [4, 6, 29, 20, '#d9532c'],
      [6, 8, 20, 10, '#fffaf0'],
      [8, 11, 10, 3, '#e8b53a'],
    ]);
    roof.position.set(mx, 2.8, mz);
    S.add(roof);
    const horse = (i) => {
      const a = -on.t * 0.55 + (i / 6) * Math.PI * 2;
      return [
        mx + Math.cos(a) * 2.5,
        0.22 + 0.22 * S3(on.t * 2 + i * 2),
        mz + S3(a) * 2.5,
        Math.atan2(S3(a), -Math.cos(a)),
      ];
    };
    fun({
      k: 'ride',
      id: 'horse',
      at: [mx, mz + 4.6],
      T: 23,
      go: () => (roof.visible = false),
      end: () => (roof.visible = true),
      put: () => horse(0),
      seat: 0.72,
      dog: null,
    });
    // a small train
    const [tx, tz] = [f.x + 41, f.z + 6.5],
      track = (s) => [tx + Math.cos(s) * 9.5, 0.12, tz + S3(s) * 4.6];
    for (let i = 0; i < 64; i++) {
      const [x, , z] = track((i / 64) * Math.PI * 2);
      box(x - 0.45, 0.06, z - 0.45, 0.9, 0.05, 0.9, i % 2 ? WK : 'plain:#a8a293');
    }
    O('cherry', tx - 3, tz, 1.2, 0.06);
    O('cherry', tx + 3.4, tz + 0.4, 1.1, 0.06);
    P('planter', tx - 0.8, tz + 1);
    const cars = [0, 1, 2].map((i) =>
      part((q) => {
        const c = 'plain:' + ['#d8402f', '#3f8a86', '#e8b53a'][i];
        q.box(-0.55, 0.15, -0.75, 1.1, 0.4, 1.5, c);
        if (i) for (const z of [-0.75, 0.65]) q.box(-0.55, 0.55, z, 1.1, 0.35, 0.1, c);
        else {
          q.box(-0.42, 0.55, -0.1, 0.84, 0.5, 0.8, c);
          q.box(-0.14, 1, 0.3, 0.28, 0.45, 0.28, DK);
          q.box(-0.5, 0.55, -0.72, 1, 1, 0.4, 'plain:#39424c');
        }
        for (const x of [-0.6, 0.48]) for (const z of [-0.5, 0.25]) q.box(x, 0, z, 0.12, 0.3, 0.3, DK);
      }),
    );
    const car = (i) => {
      const s = Math.PI / 2 - (on.t - on.train) * 0.34 + i * 0.23,
        [x, y, z] = track(s),
        [a, , b] = track(s - 0.02);
      return [x, y, z, Math.atan2(a - x, b - z)];
    };
    fun({
      k: 'ride',
      id: 'train',
      at: [tx, tz + 5.7],
      T: (Math.PI * 2) / 0.34,
      go: () => (on.train = on.t),
      put: () => car(1),
      seat: 0.2,
      dog: [0, 0.2, 0.5],
    });
    const turn = (t) => {
      on.t = t;
      wheel();
      for (const [l, f] of [
        [horses, horse],
        [cars, car],
      ])
        l.forEach((g, i) => {
          const [x, y, z, a] = f(i);
          g.position.set(x, y, z);
          g.rotation.y = a;
        });
    };
    turn(0);
    u.move.push(turn);
    P('stall', f.x + 14.6, f.z + 9.6, 0, 1);
    P('bench', f.x + 17.6, f.z + 11.4);
    // riverside
    box(68, 0, 25.4, rv.x - 68.6, 0.1, 30.6, CC, G);
    const paths = [
      [69, 40, 34.4, 1.8],
      [84, 26, 2, 29],
      [101.4, 26, 2, 29.4],
    ];
    for (const [x, z, w, d] of paths) box(x, 0.1, z, w, 0.03, d, 'tile:#e0d3b4');
    for (let z = 26; z < 55; z++) if (![30, 31, 46, 47].includes(z)) rail(box, rv.x - 0.3, 0.1, z, 1, 1, WH, 0.8);
    const l = zone('lawn');
    L.swing(l.x + 4, l.z + 4);
    L.picnic(l.x + 9, l.z + 9, 'mat', '#e8b53a');
    L.picnic(l.x + 20, l.z + 4, 'kite', '#3f8a86');
    const s = zone('riverside');
    lying('riverside', 'daisy', 6, 'seed');
    for (const [q, x, z, t, e] of [
      [l, 8, 3, 'cherry', 1.3],
      [l, 25, 10, 'cherry', 1.4],
      [l, 2, 11, 'zelkova', 0.6],
      [l, 27, 2.4, 'pine', 1.3],
      [s, 3, 3, 'cherry', 1.3],
      [s, 9, 9, 'hydra', 1.2],
      [s, 20, 10, 'cherry', 1.2],
      [s, 26, 3, 'bush', 1.3],
    ])
      O(t, q.x + x, q.z + z, e, 0.1);
    P('bench', s.x + 5, s.z + 6, 0, 0, 0.1);
    box(rv.x - 0.6, 0, 46, 3, 0.14, 2, 'floor:#b98552');
    fun({ k: 'fish', id: 'river', at: [rv.x + 1.6, 47], to: [rv.x + 3.8, -0.36, 47.6] });
    box(rv.x - 0.6, 0, 30, 4, 0.14, 2, 'floor:#b98552');
    L.boat('duck', [rv.x + 3.4, 33.2], [rv.x + 13, 41], 10, 10.5, -0.36, duck('#f2c22e'), 52);
    u.fun.at(-1).at = [rv.x + 2.6, 31.2];
    // flea market and water jets
    const m = zone('flea');
    for (let i = 0; i < 6; i++) P('stall', m.x + 1 + i * 4.8, m.z + 1.4 + (i % 2) * 2.6, 0, i % 3);
    fun({ k: 'look', id: 'flea', at: [m.x + 12, m.z + 6.6] });
    const w = zone('skate');
    box(w.x, 0, w.z, w.w, 0.05, w.d, 'tile:#9fc3cf');
    const jets = [...Array(8)].map((_, i) => {
      const g = part((q) => q.box(-0.09, 0, -0.09, 0.18, 1, 0.18, 'plain:#dff2f7'));
      g.position.set(w.x + 4 + (i % 4) * 4, 0.05, w.z + 2 + ((i / 4) | 0) * 3.6);
      return g;
    });
    u.move.push((t) => jets.forEach((g, i) => (g.scale.y = 0.05 + Math.max(0, S3(t * 1.3 + i * 0.9)) * 1.5)));
    fun({ k: 'look', id: 'jets', at: [w.x + 10, w.z + 3.8] });
    L.lamps([
      [75, 14.6],
      [92, 14.8],
      [108, 14.6],
      [124, 14.8],
      [77, 24.8],
      [95, 24.8],
      [84, 39.4],
      [100.4, 38.8],
      [83, 50],
      [78, 64.6],
      [98, 64.6],
      [118, 64.6],
    ]);
    for (let i = 0; i < 260; i++) {
      const x = 69 + r() * 32,
        z = 26 + r() * 29;
      if (paths.some((q) => inR(x, z, q, 0.3))) continue;
      box(x, 0.1, z, 0.07, 0.26, 0.07, 'plain:#5f8f45');
      box(x + 0.12, 0.1, z + 0.07, 0.07, 0.2, 0.07, 'plain:#9cc25e');
    }
    L.done();
  },
};
