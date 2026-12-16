// Places one travels to: a warm island, a lodge where it always snows and a lake in the woods. Built with the same tools as the eastern halves of the villages (lands.js).
const SNOW = 'plain:#f3f7fb';
// small houses for the look of a place; nobody opens
const hut = (L, x, z, w, d, wall, roof, h = 2.5) => {
  const y = L.y(z);
  L.box(x, y, z, w, 0.3, d, 'stone:#a8a293');
  L.box(x, y + 0.3, z, w, h, d, wall);
  L.k.gable(x, y + 0.3 + h, z, w, d, w > d ? 'x' : 'z', 1.5, 'mine:roof:' + roof, wall, 0.5);
  L.box(x + w / 2 - 0.5, y + 0.3, z + d, 1, 1.9, 0.08, WD);
  for (const a of [0.7, w - 1.6]) {
    L.box(x + a, y + 1.2, z + d, 0.9, 0.9, 0.08, WH);
    L.box(x + a + 0.1, y + 1.3, z + d, 0.7, 0.7, 0.11, 'glow:#ffd27a');
  }
};
const bed = (L, x, z) => {
  L.box(x - 1.4, L.y(z), z, 2.8, 0.3, 2.2, 'plank:#b98552');
  L.fun({
    k: 'rest',
    id: 'stars',
    at: [x, z + 3],
    sit: [x - 0.4, L.y(z) + 0.3, z + 1],
    a: 0.3,
    dog: [x + 0.5, z + 1.1],
    dy: L.y(z) + 0.3,
  });
};
const inZone = (V, x, z, m, but) => V.zones.some((q) => q.id != but && inR(x, z, [q.x, q.z, q.w, q.d], m));
Object.assign(REGION, {
  isle(W) {
    const V = W.regions.isle,
      S = new T.Scene(),
      L = landKit(W, V, S),
      { k, r, box, zone, P, fun, lying } = L;
    box(-6, -1.6, -6, V.w + 12, 1.3, V.d + 12, 'plain:#2f93a8', 'water:#5cc3cf');
    box(4, -1.2, 2, 88, 2.2, 24, 'stone:#b5ab90', 'dirt:#8fb86a');
    box(4, -1.2, 26, 88, 1.2, 18, 'stone:#d9c48c', SN);
    for (let i = 4; i < 92; i++) {
      const e = Math.max(0.2, 1 + S3(i * 0.35) * 0.5 + S3(i * 0.155) * 0.6);
      box(i, -1.2, 44, 1, 1.08, e, 'dirt:#e0cf9c');
      box(i, -0.3, 44.4 + e, 1, 0.06, 0.28, 'plain:#f4fbf8');
    }
    L.roads('dirt:#e3cf9c');
    L.wall(
      4,
      92,
      25.6,
      V.stairs.map((q) => [q[0], q[0] + 3]),
      'stone:#c9bd9c',
    );
    const f = zone('fruits');
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++)
        for (let q = 0; q < 5; q++)
          box(
            f.x + 2.4 + i * 5 + Math.cos(q * 1.26) * 0.3,
            1,
            f.z + 1.5 + j * 2.8 + S3(q * 1.26) * 0.3,
            0.14,
            0.55,
            0.14,
            'plain:#4f8f5a',
          );
    lying('fruits', 'pine', 6, 'melon', 0.5);
    const h = zone('huts');
    for (const [x, c, q] of [
      [1, 'plank:#e8dcc0', 'roof:#3f8a86'],
      [8.4, 'plank:#f0c9b0', 'roof:#d9772e'],
      [15.8, 'plank:#cfe0d2', 'roof:#5f86b5'],
    ])
      hut(L, h.x + x, h.z + 1, 5, 4.4, c, q);
    fun({ k: 'host', id: 'isle', at: [h.x + 10.9, h.z + 7.6], look: 3 });
    const v = zone('view');
    box(v.x + 14, 1, v.z + 1, 9, 0.12, 6, 'floor:#c9a878');
    L.swing(v.x + 6, v.z + 4.6, '#d9738a');
    P('bench', v.x + 17, v.z + 3, 0, 0, 1.12);
    lying('shells', 'pink', 8, 'cheese');
    const c = zone('castle');
    fun({ k: 'make', id: 'castle', at: [c.x + 9, c.z + 6], on: [c.x + 9, 0, c.z + 5] });
    P('parasol', c.x + 2, c.z + 2);
    P('parasol', c.x + 13, c.z + 2);
    const m = zone('hammock');
    for (const [x, z] of [
      [3.4, 3.4],
      [9.6, 3.4],
      [6.4, 8],
    ])
      L.hammock(m.x + x, m.z + z);
    L.campfire(m.x + 12, m.z + 8);
    const p = zone('port');
    box(p.x + 1.8, 0, 43, 4.4, 0.16, 14, 'floor:#b98552');
    for (let i = 0; i < 6; i++) for (const x of [1.9, 5.9]) box(p.x + x, -1.4, 44.6 + i * 2.2, 0.18, 1.5, 0.18, WK);
    prop(k, 'boat', p.x + 6.8, -0.35, 50, 1, 0);
    fun({ k: 'back', id: 'isle', at: [p.x + 5.2, 51] });
    fun({ k: 'fish', id: 'isle', at: [p.x + 4, 56.2], to: [p.x + 4, -0.28, 58.4] });
    L.boat('row', [p.x + 0.9, 48], [p.x - 13, 53], 14.2, 6, -0.3, rowboat('#d9772e'));
    L.u.fun.at(-1).at = [p.x + 2.4, 48];
    for (let i = 0; i < 46; i++) {
      const x = 6 + r() * 84,
        z = 3.5 + r() * 39;
      if (inZone(V, x, z, 1) || onRoad(V, x, z, 1.2) || Math.abs(z - 26) < 1.6) continue;
      prop(k, 'palm', x - 1, L.y(z), z - 1, 0, i);
    }
    for (const [x, z] of [
      [35.4, 4],
      [61, 5],
      [72, 33],
      [73, 40],
      [51.6, 32],
      [36.4, 36],
      [90, 32],
    ])
      prop(k, 'palm', x - 1, L.y(z), z - 1, 0, x);
    L.lamps([
      [45, 19],
      [50, 24],
      [19, 19],
      [80, 19],
      [43, 33],
      [51, 41],
      [44, 42.6],
      [34, 30.2],
      [70, 30.2],
    ]);
    for (let i = 0; i < 140; i++)
      box(5 + r() * 86, 0, 27 + r() * 16, 0.14, 0.07, 0.14, ['plain:#fffaf0', 'plain:#f0a9b4', 'plain:#d9c48c'][i % 3]);
    L.done();
    return S;
  },
  snow(W) {
    const V = W.regions.snow,
      S = new T.Scene(),
      L = landKit(W, V, S),
      { r, u, box, zone, P, O, fun, lying, part } = L,
      road = 'dirt:#d5cdbd';
    box(0, -1.6, 0, V.w, 5.6, 22, 'stone:#8f9aa5', SNOW);
    box(0, -1.6, 22, V.w, 1.6, V.d - 22, 'stone:#8f9aa5', SNOW);
    // two slopes down: one to walk, one to slide
    for (const [x, w, d, t] of [
      [15, 5, 12, road],
      [55, 12, 16, SNOW],
    ])
      for (let i = 0; i < d * 4; i++)
        box(x, 0, 22 + i * 0.25, w, 4 * (1 - (i + 1) / (d * 4)) + 0.02, 0.25, 'plain:#dfe9f0', t);
    for (const [x, z, w, d] of V.roads) if (z != 22) box(x, L.y(z), z, w, 0.04, d, road);
    box(15, 0, 34, 5, 0.04, 10, road);
    const l = zone('lodge');
    hut(L, l.x + 3, l.z + 1, 9, 6, 'plank:#a8784a', 'roof:#b8452d', 3);
    box(l.x + 4, 8, l.z + 2, 0.9, 2.4, 0.9, 'brick:#b5654a');
    P('crates', l.x + 13, l.z + 5);
    L.campfire(l.x + 18, l.z + 8);
    fun({ k: 'host', id: 'snow', at: [l.x + 10.6, l.z + 9], look: 4 });
    const o = zone('onsen'),
      [ox, oz] = [o.x + 9, o.z + 6];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      box(ox + Math.cos(a) * 3.4 - 0.5, 4, oz + S3(a) * 2.5 - 0.45, 1, 0.45 + (i % 3) * 0.12, 0.9, 'stone:#8f887a');
    }
    for (let i = 0; i < 5; i++) {
      const e = Math.sqrt(1 - ((i - 2) / 2.8) ** 2) * 3;
      box(ox - e, 4, oz - 2.2 + i * 0.9, 2 * e, 0.34, 0.9, 'plain:#7fb9c4', 'water:#8fd0d8');
    }
    P('laundry', o.x + 1.4, o.z + 3);
    fun({
      k: 'rest',
      id: 'onsen',
      at: [ox, oz + 3.8],
      sit: [ox - 0.4, 4, oz + 0.8],
      a: 0,
      dog: [ox + 0.6, oz + 0.9],
      dy: 4.02,
    });
    const puffs = [...Array(6)].map(() => part((q) => q.box(-0.16, 0, -0.16, 0.32, 0.32, 0.32, 'plain:#ffffff')));
    u.move.push((t) =>
      puffs.forEach((g, i) => {
        const s = (t * 0.25 + i / 6) % 1;
        g.position.set(ox - 2 + ((i * 1.7) % 4), 4.4 + s * 1.8, oz - 1 + ((i * 0.9) % 2));
        g.scale.setScalar(Math.max(0.01, S3(s * Math.PI)));
      }),
    );
    const pines = zone('pines');
    for (let i = 0; i < 14; i++)
      O('pine', pines.x + 2 + (i % 7) * 4.4 + r(), pines.z + 2 + ((i / 7) | 0) * 7 + r(), 1.3 + r() * 0.6);
    lying('pines', 'cone', 7, 'jerky');
    const n = zone('snowman');
    for (const [x, z] of [
      [8, 8],
      [17, 11],
    ])
      fun({ k: 'make', id: 'snowman', at: [n.x + x, n.z + z], on: [n.x + x, 0, n.z + z - 1] });
    const s = zone('sled'),
      sled = part((q) => {
        for (const x of [-0.36, 0.28]) q.box(x, 0, -0.7, 0.08, 0.12, 1.5, 'plain:#c43c35');
        q.box(-0.4, 0.12, -0.6, 0.8, 0.08, 1.2, 'plank:#d9b27a');
      }),
      at = [s.x + 7, 20];
    const home = () => {
      sled.position.set(at[0], 4, at[1] + 1);
      sled.rotation.set(0, 0, 0);
    };
    home();
    fun({
      k: 'ride',
      id: 'sled',
      at,
      T: 5.2,
      seat: 0.1,
      dog: [0, 0.2, 0.42],
      out: [at[0], 42.6],
      end: home,
      put(q) {
        // slow off the top, quick on the slope, then it runs out
        const e = q < 0.7 ? (q / 0.7) ** 1.8 * 0.8 : 0.8 + 0.2 * (1 - (1 - (q - 0.7) / 0.3) ** 2),
          z = 21 + e * 21.6,
          y = z < 22 ? 4 : z < 38 ? 4 * (1 - (z - 22) / 16) : 0,
          x = at[0] + S3(e * 9) * 0.7,
          a = Math.cos(e * 9) * 0.25;
        sled.position.set(x, y + 0.05, z);
        sled.rotation.set(z > 22 && z < 38 ? 0.24 : 0, a, 0);
        return [x, y + 0.05, z, a];
      },
    });
    for (const x of [54.2, 67.6])
      for (let i = 0; i < 6; i++) box(x, 0, 23 + i * 3, 0.14, 5.2 - i * 0.6, 0.14, i % 2 ? RED : YEL);
    const g = zone('igloo');
    for (const [x, z] of [
      [4, 5],
      [11.4, 4],
    ])
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * Math.PI * 2,
            q = 2 * Math.sqrt(1 - (i / 5) ** 2);
          if (i < 3 && Math.abs(a - Math.PI / 2) < 0.4) continue;
          box(
            g.x + x + Math.cos(a) * q - 0.42,
            i * 0.44,
            g.z + z + S3(a) * q - 0.42,
            0.84,
            0.46,
            0.84,
            (i + j) % 2 ? 'plain:#e8f1f8' : 'plain:#f7fbfe',
          );
        }
    L.campfire(g.x + 8, g.z + 11);
    const c = zone('ice');
    for (let i = 0; i < 16; i++) {
      const e = Math.sqrt(1 - ((i - 7.5) / 8.4) ** 2) * 14;
      box(c.x + 17 - e, 0, c.z + 2 + i, 2 * e, 0.06, 1, 'water:#a9d3e2::ice');
    }
    for (const [x, z] of [
      [11, 7],
      [18, 12],
      [24, 8],
    ]) {
      box(c.x + x - 0.4, 0.06, c.z + z - 0.4, 0.8, 0.03, 0.8, 'plain:#2f6f86');
      box(c.x + x + 0.8, 0.06, c.z + z + 0.6, 0.6, 0.4, 0.5, 'plain:#d9532c');
      fun({ k: 'fish', id: 'ice', at: [c.x + x, c.z + z + 1.2], to: [c.x + x, 0.1, c.z + z] });
    }
    P('tent', c.x + 30, c.z + 14);
    const b = zone('stop');
    P('busstop', b.x + 1, b.z + 1);
    box(b.x + 0.4, 0, b.z + 3.4, 9, 0.24, 1.8, 'stone:#b5ae9c');
    fun({ k: 'back', id: 'snow', at: [b.x + 7, b.z + 2] });
    const e = zone('stars');
    bed(L, e.x + 8, e.z + 8);
    bed(L, e.x + 20, e.z + 8);
    hut(L, e.x + 11.5, e.z + 2, 5, 4, 'plank:#b98552', 'roof:#4c6470');
    for (let i = 0; i < 130; i++) {
      const x = 1 + r() * 90,
        z = 1 + r() * 72,
        way = z > 20 && z < 45 && ((x > 52 && x < 70) || (x > 12 && x < 22));
      if (inZone(V, x, z, 0.6) || onRoad(V, x, z, 1.4) || way || Math.abs(z - 22) < 1.2) continue;
      O('pine', x, z, 1.2 + r() * 0.7);
    }
    L.lamps([
      [14, 17.6],
      [21, 35],
      [30, 17.6],
      [51, 17.6],
      [42, 43.6],
      [53, 43.6],
      [70, 43.6],
      [86, 17.4],
      [56, 48.4],
    ]);
    L.done();
    return S;
  },
  lake(W) {
    const V = W.regions.lake,
      S = new T.Scene(),
      L = landKit(W, V, S),
      { r, box, zone, P, O, fun, lying } = L,
      G = 'grass:#7fa653',
      [cx, cz, ax, az] = [49, 40, 19, 14.5],
      wet = (x, z, m = 0) => ((x - cx) / (ax + m)) ** 2 + ((z - cz) / (az + m)) ** 2 < 1;
    box(0, -1.6, 0, V.w, 2.6, 20, 'stone:#948c7c', G);
    box(0, -1.6, 20, V.w, 1.6, cz - az - 20, 'stone:#948c7c', G);
    box(0, -1.6, cz + az, V.w, 1.6, V.d - cz - az, 'stone:#948c7c', G);
    for (let z = cz - az; z < cz + az; z++) {
      const e = ax * Math.sqrt(Math.max(0, 1 - ((z + 0.5 - cz) / az) ** 2)) * (1 + 0.03 * S3(z * 1.7));
      box(0, -1.6, z, cx - e, 1.6, 1, 'dirt:#a58a5c', G);
      box(cx + e, -1.6, z, V.w - cx - e, 1.6, 1, 'dirt:#a58a5c', G);
    }
    box(cx - ax - 1, -1.6, cz - az, 2 * ax + 2, 1.25, 2 * az, 'plain:#3f7f92', 'water:#5fa9b8');
    L.roads('dirt:#d9bf8f');
    L.wall(
      0,
      V.w,
      19.6,
      V.stairs.map((q) => [q[0], q[0] + 3]),
    );
    const t = zone('tents');
    for (const [x, z, v] of [
      [2, 2, 0],
      [8, 1.4, 1],
      [14, 2.2, 0],
      [21, 1.6, 1],
    ])
      P('tent', t.x + x, t.z + z, 0, v);
    L.campfire(t.x + 7, t.z + 8);
    L.campfire(t.x + 18.4, t.z + 8);
    fun({ k: 'host', id: 'lake', at: [t.x + 25.6, t.z + 8], look: 1 });
    const b = zone('berry');
    for (let i = 0; i < 12; i++) {
      const x = b.x + 2 + (i % 6) * 4.3,
        z = b.z + 2.6 + ((i / 6) | 0) * 5.6;
      O('bush', x, z, 1.1);
      for (let j = 0; j < 6; j++)
        box(x - 0.4 + r() * 1, 1.3 + r() * 0.5, z + 0.5 + r() * 0.2, 0.1, 0.1, 0.1, 'plain:#d8304a');
    }
    lying('berry', 'berry', 7, 'cheese', 0.6);
    const m = zone('mush');
    for (let i = 0; i < 8; i++) O('zelkova', m.x + 2 + (i % 4) * 7.6, m.z + 2 + ((i / 4) | 0) * 7, 0.7 + r() * 0.25);
    lying('mush', 'acorn', 7, 'gum', 0.6);
    // jetties
    box(cx + 9, -0.1, cz + 9, 2.4, 0.2, 7, 'floor:#b98552');
    box(cx - 12, -0.1, cz + 8, 2.4, 0.2, 6.6, 'floor:#b98552');
    L.boat('row', [cx + 12.4, cz + 9], [cx, cz], 14.6, 10.4, -0.32, rowboat('#3f8a86'), 56);
    L.u.fun.at(-1).at = [cx + 10.2, cz + 10.4];
    fun({ k: 'fish', id: 'lake', at: [cx - 10.8, cz + 9], to: [cx - 10.4, -0.33, cz + 6.8] });
    const h = zone('rest');
    L.hammock(h.x + 5, h.z + 5);
    L.hammock(h.x + 12, h.z + 8);
    L.swing(h.x + 6, h.z + 14);
    P('bench', h.x + 10, h.z + 20);
    O('zelkova', h.x + 3, h.z + 23, 0.8);
    O('zelkova', h.x + 14, h.z + 2, 0.7);
    const o = zone('bloom');
    lying('bloom', 'daisy', 7, 'greens');
    L.picnic(o.x + 5, o.z + 5);
    L.picnic(o.x + 12, o.z + 18, 'mat', '#5f86b5');
    for (let i = 0; i < 260; i++) {
      const x = o.x + r() * 17.6,
        z = o.z + r() * 29.6;
      box(x, 0, z, 0.07, 0.3, 0.07, 'plain:#5f8f45');
      box(
        x - 0.07,
        0.28,
        z - 0.07,
        0.21,
        0.15,
        0.21,
        'plain:' + ['#fff6e0', '#f2cd69', '#e98590', '#b79ad6', '#7fa6e0'][i % 5],
      );
    }
    const s = zone('stop');
    P('busstop', s.x + 1, s.z + 1);
    P('sign', s.x + 9, s.z + 3.6);
    fun({ k: 'back', id: 'lake', at: [s.x + 7, s.z + 2] });
    const e = zone('stars');
    for (const x of [6, 15, 24]) bed(L, e.x + x, e.z + 2);
    for (let i = 0; i < 110; i++) {
      const x = 1 + r() * 96,
        z = 1 + r() * 72;
      if (inZone(V, x, z, 0.6, 'lakeside') || wet(x, z, 2.4) || onRoad(V, x, z, 1.4) || Math.abs(z - 20) < 1.2)
        continue;
      O(i % 3 ? 'pine' : 'zelkova', x, z, i % 3 ? 1.3 + r() * 0.6 : 0.6);
    }
    L.lamps([
      [21, 15.6],
      [40, 15.6],
      [60, 15.6],
      [84, 15.6],
      [21.4, 36],
      [77, 36],
      [30, 58.6],
      [60, 58.6],
      [84, 58.6],
    ]);
    L.grass(520, 0, V.w, (x, z) => wet(x, z, 0.6) || onRoad(V, x, z) || (z > 19 && z < 21));
    L.done();
    return S;
  },
});
