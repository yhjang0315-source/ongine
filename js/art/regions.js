// Structures shared by the three regions, then the seaside and city maps. Props are in metres inside [w,d], front = +z.
const CC = 'plain:#b9b4a6',
  AS = 'plain:#565c63',
  PV = 'tile:#cdc6b4',
  SN = 'dirt:#ead7a4',
  RED = 'plain:#d9532c',
  YEL = 'plain:#e8b53a',
  TEAL = 'plain:#3f8a86',
  BLU = 'plain:#5f86b5';
const VX = {},
  once = (id, f) => (VX[id] ||= f()).clone();
// round solids are voxel models: list of [y0,y1,r0,r1,colour]
const turned = (id, list, per = 10) =>
  once(id, () => {
    const top = Math.max(...list.map((l) => l[1])),
      R = Math.max(...list.map((l) => Math.max(l[2], l[3]))) + 1;
    return vox(
      (x, y, z) => {
        let m = 9;
        for (const [a, b, p, q] of list) {
          const t = Math.max(0, Math.min(1, (y - a) / (b - a)));
          m = Math.min(m, Math.max(Math.hypot(x, z) - (p + (q - p) * t), a - y, y - b));
        }
        return m;
      },
      (x, y) => (list.findLast((l) => y >= l[0] && y <= l[1]) || list[0])[4],
      [-Math.ceil(R), 0, -Math.ceil(R)],
      [Math.ceil(R), Math.ceil(top) + 1, Math.ceil(R)],
      per,
      3,
    );
  });
const rail = (b, x, y, z, l, o, c = WH, h = 0.95) => {
  for (let i = 0; i <= l; i += 1)
    o ? b(x - 0.05, y, z + i - 0.05, 0.1, h, 0.1, c) : b(x + i - 0.05, y, z - 0.05, 0.1, h, 0.1, c);
  for (const q of [h * 0.5, h - 0.08])
    o ? b(x - 0.03, y + q, z, 0.06, 0.08, l, c) : b(x, y + q, z - 0.03, l, 0.08, 0.06, c);
};
const PROP = {
  bench: [
    2,
    0.7,
    (b) => {
      b(0, 0.42, 0.1, 2, 0.1, 0.5, WL);
      b(0, 0.6, 0, 2, 0.4, 0.08, WL);
      for (const x of [0.15, 1.7]) b(x, 0, 0.1, 0.12, 0.42, 0.45, DK);
    },
  ],
  lamp: [
    0.4,
    0.4,
    (b) => {
      b(0.05, 0, 0.05, 0.3, 0.2, 0.3, DK);
      b(0.15, 0, 0.15, 0.1, 3, 0.1, DK);
      b(0, 2.95, 0, 0.4, 0.4, 0.4, 'glow:#ffe09a');
      b(-0.06, 3.35, -0.06, 0.52, 0.08, 0.52, DK);
    },
  ],
  bin: [
    0.9,
    0.45,
    (b) => {
      b(0, 0, 0, 0.4, 0.8, 0.4, TEAL);
      b(0.48, 0, 0, 0.4, 0.8, 0.4, YEL);
      b(0, 0.8, 0, 0.88, 0.08, 0.42, DK);
    },
  ],
  vend: [
    1,
    0.8,
    (b) => {
      b(0, 0, 0, 1, 1.9, 0.75, RED);
      b(0.1, 0.75, 0.75, 0.8, 1, 0.04, 'goods:#f2ecdd');
      b(0.1, 0.2, 0.75, 0.8, 0.3, 0.04, DK);
    },
  ],
  post: [
    0.5,
    0.5,
    (b) => {
      b(0, 0, 0, 0.5, 0.9, 0.45, RED);
      b(-0.04, 0.9, -0.04, 0.58, 0.14, 0.53, 'plain:#b8452d');
      b(0.1, 0.65, 0.45, 0.3, 0.06, 0.03, DK);
    },
  ],
  hydrant: [
    0.4,
    0.4,
    (b) => {
      b(0.1, 0, 0.1, 0.24, 0.6, 0.24, RED);
      b(0.05, 0.6, 0.05, 0.34, 0.12, 0.34, 'plain:#b8452d');
      b(0, 0.32, 0.15, 0.44, 0.14, 0.14, RED);
    },
  ],
  bikes: [
    2,
    1,
    (b) => {
      b(0, 0, 0.2, 2, 0.06, 0.08, MT);
      for (const [x, c] of [
        [0.2, RED],
        [0.8, TEAL],
        [1.4, YEL],
      ]) {
        for (const z of [0.05, 0.62]) {
          b(x, 0.05, z, 0.06, 0.36, 0.36, DK);
        }
        b(x, 0.4, 0.2, 0.07, 0.07, 0.6, c);
        b(x - 0.12, 0.72, 0.75, 0.3, 0.06, 0.06, DK);
        b(x - 0.05, 0.6, 0.15, 0.16, 0.07, 0.2, DK);
      }
    },
  ],
  sign: [
    1.4,
    0.3,
    (b) => {
      for (const x of [0.1, 1.2]) b(x, 0, 0.1, 0.1, 1.5, 0.1, WD);
      b(0, 0.8, 0.05, 1.4, 0.8, 0.1, 'plank:#e0bd8a');
      b(0.15, 1.25, 0.15, 0.8, 0.1, 0.02, WK);
      b(0.15, 1.02, 0.15, 1.05, 0.1, 0.02, WK);
    },
  ],
  planter: [
    1.6,
    0.7,
    (b) => {
      b(0, 0, 0, 1.6, 0.45, 0.7, CC);
      b(0.08, 0.45, 0.08, 1.44, 0.05, 0.54, 'plain:#5a3b28');
      for (let i = 0; i < 9; i++)
        b(
          0.12 + i * 0.16,
          0.5,
          0.12 + ((i * 7) % 3) * 0.16,
          0.13,
          0.22 + (i % 3) * 0.06,
          0.13,
          'plain:' + ['#e98590', '#f2cd69', '#6a9a48', '#fff6e0'][i % 4],
        );
    },
  ],
  parasol: [
    2.4,
    2.4,
    (b) => {
      b(1.15, 0, 1.15, 0.1, 2.2, 0.1, WH);
      for (let i = 0; i < 4; i++) {
        const e = i * 0.28;
        b(e, 1.75 + i * 0.16, e, 2.4 - 2 * e, 0.16, 2.4 - 2 * e, i % 2 ? WH : RED);
      }
      b(0.1, 0.2, 1.5, 0.6, 0.12, 0.8, TEAL);
      b(1.6, 0.2, 0.2, 0.6, 0.12, 1.2, YEL);
    },
  ],
  tent: [
    3,
    2.6,
    (b, k, x, y, z, v) => {
      const c = v ? TEAL : 'plain:#e8a03c';
      for (let i = 0; i < 7; i++) {
        const e = i * 0.2;
        b(e, i * 0.25, 0, 3 - 2 * e, 0.26, 2.4, c);
      }
      for (let i = 0; i < 4; i++) b(1.1 + i * 0.1, i * 0.3, 2.4, 0.8 - i * 0.2, 0.3, 0.04, 'plain:#4a3a30');
    },
  ],
  fire: [
    1.4,
    1.4,
    (b) => {
      for (const [x, z] of [
        [0.1, 0.5],
        [0.5, 0.1],
        [0.9, 0.5],
        [0.5, 0.9],
        [0.2, 0.2],
        [0.85, 0.2],
        [0.2, 0.85],
        [0.85, 0.85],
      ])
        b(x, 0, z, 0.32, 0.25, 0.32, 'plain:#8f887a');
      b(0.4, 0.1, 0.6, 0.6, 0.14, 0.16, WK);
      b(0.6, 0.16, 0.4, 0.16, 0.14, 0.6, WK);
      b(0.55, 0.28, 0.55, 0.28, 0.36, 0.28, 'lit:#ffb04a');
      b(0.62, 0.6, 0.62, 0.14, 0.22, 0.14, 'lit:#ffe08a');
    },
  ],
  slide: [
    4,
    1.5,
    (b) => {
      for (const x of [0, 1.1]) for (const z of [0, 1.1]) b(x, 0, z, 0.12, 2.6, 0.12, BLU);
      b(0, 1.4, 0, 1.22, 0.12, 1.22, YEL);
      b(-0.1, 2.6, -0.1, 1.42, 0.14, 1.42, RED);
      b(0.1, 2.74, 0.1, 1.02, 0.14, 1.02, RED);
      for (let i = 0; i < 10; i++) b(1.22 + i * 0.27, 1.3 - i * 0.13, 0.2, 0.29, 0.12, 0.8, YEL);
      for (let i = 0; i < 5; i++) b(0.2, i * 0.28, 1.22, 0.8, 0.08, 0.12, WH);
    },
  ],
  swing: [
    3.4,
    1.6,
    (b) => {
      for (const x of [0, 3.3]) for (const z of [0.1, 1.4]) b(x, 0, z, 0.1, 2.3, 0.1, RED);
      b(0, 2.3, 0.7, 3.4, 0.12, 0.12, RED);
      for (const x of [0, 3.3]) b(x, 2.2, 0.1, 0.1, 0.12, 1.4, RED);
      for (const x of [0.6, 2]) {
        b(x, 0.55, 0.75, 0.05, 1.75, 0.05, MT);
        b(x + 0.65, 0.55, 0.75, 0.05, 1.75, 0.05, MT);
        b(x, 0.5, 0.6, 0.7, 0.07, 0.35, WD);
      }
    },
  ],
  sandbox: [
    2.4,
    2.4,
    (b) => {
      b(0, 0, 0, 2.4, 0.25, 2.4, WL, SN);
      b(0.5, 0.25, 0.6, 0.5, 0.3, 0.5, 'plain:#e0c88f');
      b(1.4, 0.25, 1.3, 0.25, 0.25, 0.25, RED);
    },
  ],
  pavilion: [
    4,
    4,
    (b, k, x, y, z) => {
      b(0, 0, 0, 4, 0.45, 4, 'floor:#b98552');
      for (const q of [0.15, 3.65]) for (const p of [0.15, 3.65]) b(q, 0.45, p, 0.2, 2, 0.2, 'plain:#b8452d');
      for (let i = 0; i < 6; i++) {
        const e = -0.6 + i * 0.42;
        b(e, 2.45 + i * 0.24, e, 4 - 2 * e, 0.25, 4 - 2 * e, 'roof:#4c6470');
      }
      b(1.85, 3.9, 1.85, 0.3, 0.35, 0.3, YEL);
      rail(b, 0.2, 0.45, 0.2, 3.5, 0, WL, 0.5);
      rail(b, 0.2, 0.45, 0.2, 3.5, 1, WL, 0.5);
    },
  ],
  stall: [
    2.4,
    1.6,
    (b, k, x, y, z, v) => {
      const c = [RED, TEAL, YEL][v || 0];
      b(0, 0, 0.5, 2.4, 0.85, 1, WL);
      b(0.1, 0.85, 0.6, 2.2, 0.22, 0.8, 'goods:#80604a');
      for (const q of [0, 2.3]) b(q, 0.85, 0.5, 0.1, 1.4, 0.1, WD);
      for (let i = 0; i < 6; i++) b(i * 0.4, 2.2, 0.1, 0.4, 0.1, 1.7, i % 2 ? WH : c);
    },
  ],
  truck: [
    4.4,
    2,
    (b) => {
      b(0, 0.4, 0, 3.1, 2, 2, YEL);
      b(3.1, 0.4, 0.1, 1.2, 1.35, 1.8, WH);
      b(3.6, 1, 1.86, 0.6, 0.55, 0.06, 'glow:#ffd27a');
      b(4.28, 1, 0.3, 0.05, 0.55, 1.4, 'glow:#ffd27a');
      b(0.5, 1.15, 2, 2, 0.9, 0.05, 'plain:#4a3a30');
      b(0.4, 1.05, 2, 2.2, 0.1, 0.5, WL);
      for (let i = 0; i < 5; i++) b(0.3 + i * 0.48, 2.1, 2, 0.48, 0.1, 0.8, i % 2 ? WH : RED);
      for (const q of [0.5, 3.2]) for (const p of [-0.02, 1.82]) b(q, 0, p, 0.75, 0.75, 0.2, 'plain:#2b2e35');
      b(1, 2.4, 0.6, 0.8, 0.3, 0.6, MT);
    },
  ],
  car: [
    3.8,
    1.8,
    (b, k, x, y, z, v) => {
      const c = 'plain:' + ['#d9532c', '#f2ecdd', '#5f86b5', '#e8b53a', '#86a857'][v || 0];
      b(0, 0.3, 0, 3.8, 0.6, 1.8, c);
      b(0.7, 0.9, 0.12, 2.2, 0.6, 1.56, c);
      b(0.85, 0.95, 1.68, 0.9, 0.45, 0.03, 'glow:#ffd27a');
      b(1.85, 0.95, 1.68, 0.9, 0.45, 0.03, 'glow:#ffd27a');
      b(2.9, 0.95, 0.25, 0.03, 0.45, 1.3, 'glow:#ffd27a');
      b(3.8, 0.5, 0.15, 0.04, 0.2, 0.35, 'lit:#fff4d0');
      b(3.8, 0.5, 1.3, 0.04, 0.2, 0.35, 'lit:#fff4d0');
      for (const q of [0.45, 2.6]) for (const p of [-0.03, 1.6]) b(q, 0, p, 0.7, 0.65, 0.23, 'plain:#2b2e35');
    },
  ],
  signal: [
    0.4,
    0.4,
    (b, k, x, y, z, v) => {
      b(0.12, 0, 0.12, 0.14, 3.6, 0.14, DK);
      b(0.05, 2.7, 0.2, 0.35, 0.95, 0.3, DK);
      for (const [i, c] of ['#d9532c', '#e8b53a', '#7fce6a'].entries())
        b(
          0.12,
          3.38 - i * 0.3,
          0.5,
          0.2,
          0.2,
          0.04,
          (v ? i == 2 : i == 0) ? 'lit:' + c : 'plain:' + css2(shade(c, 0.45)),
        );
    },
  ],
  busstop: [
    4,
    1.8,
    (b) => {
      b(0, 0, 0, 4, 0.1, 1.8, CC);
      for (const x of [0.1, 3.8]) for (const z of [0.15, 1.5]) b(x, 0.1, z, 0.1, 2.3, 0.1, DK);
      b(0.1, 0.5, 0.15, 3.8, 1.7, 0.05, 'glow:#bfe3e8');
      b(-0.15, 2.4, -0.1, 4.3, 0.14, 2, TEAL);
      b(0.6, 0.5, 0.4, 2.4, 0.1, 0.5, WL);
      b(3.3, 0.1, 1.3, 0.1, 2, 0.1, DK);
      b(3.05, 1.5, 1.35, 0.6, 0.6, 0.06, YEL);
    },
  ],
  subway: [
    5,
    3.4,
    (b) => {
      b(0, 0, 0, 5, 0.9, 0.25, CC);
      b(0, 0, 3.15, 5, 0.9, 0.25, CC);
      b(0, 0, 0, 0.25, 0.9, 3.4, CC);
      for (let i = 0; i < 8; i++)
        b(0.25 + i * 0.58, 0.02, 0.25, 0.58, 0.1 + i * 0.0, 2.9, i % 2 ? 'plain:#3a3d42' : 'plain:#565c63');
      for (const x of [0.1, 4.7]) for (const z of [0.1, 3.1]) b(x, 0.9, z, 0.16, 1.7, 0.16, DK);
      b(-0.3, 2.6, -0.2, 5.6, 0.16, 3.8, 'plain:#3f8a86');
      b(-0.3, 2.76, -0.2, 5.6, 0.1, 3.8, 'glow:#ffd98a');
      b(4.9, 0.9, 0.2, 0.06, 1.4, 0.06, YEL);
    },
  ],
  fountain: [
    5,
    5,
    (b, k, x, y, z) => {
      k.add(
        turned('fount', [
          [0, 5, 25, 25, '#b9b4a6'],
          [3, 4.2, 22, 22, '#8fd0d8'],
          [4.2, 5.3, 25, 25, '#cdc6b4'],
          [0, 12, 4, 3, '#a8a293'],
          [12, 14, 11, 12, '#b9b4a6'],
          [14, 15, 10, 10, '#8fd0d8'],
          [14, 20, 2, 2, '#b9b4a6'],
          [20, 22, 5, 5, '#b9b4a6'],
          [22, 30, 1.2, 0.6, '#e6f7f8'],
        ]),
        x + 2.5,
        y,
        z + 2.5,
      );
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        b(2.5 + Math.cos(a) * 1.3, 0.5, 2.5 + S3(a) * 1.3, 0.08, 0.75, 0.08, 'lit:#dff4f6');
      }
    },
  ],
  tetra: [
    1.4,
    1.4,
    (b, k, x, y, z, v) =>
      k.add(
        once('tetra', () =>
          vox(
            (x, y, z) =>
              Math.min(
                cap(x, y, z, [0, 5, 0], [0, 13, 0], 3.2, 2.4),
                cap(x, y, z, [0, 5, 0], [7, 1.5, 0], 3.2, 2.4),
                cap(x, y, z, [0, 5, 0], [-4, 1.5, 6], 3.2, 2.4),
                cap(x, y, z, [0, 5, 0], [-4, 1.5, -6], 3.2, 2.4),
              ),
            () => '#a9aaa2',
            [-8, -2, -10],
            [11, 17, 10],
            9,
            5,
          ),
        ),
        x + 0.7,
        y,
        z + 0.7,
        v || 0,
      ),
  ],
  boat: [
    4.6,
    1.8,
    (b, k, x, y, z, v) => {
      const c = ['#3f7fa6', '#d9532c', '#3f8a86'][v || 0];
      k.add(
        once('boat' + c, () =>
          vox(
            (x, y, z) => {
              const t = Math.max(0, x - 8) / 16,
                w = 8.5 * (1 - t * t) * (0.72 + y * 0.03);
              return Math.max(
                Math.abs(z) - w,
                -1 - y,
                y - (7 + t * 3),
                Math.abs(x + 1) - 24,
                -Math.max(Math.abs(z) - w + 1.6, 3 - y, Math.abs(x + 2) - 21),
              );
            },
            (x, y) => (y > 5.8 ? '#f2ecdd' : y > 0 ? c : '#8a4a34'),
            [-27, -1, -10],
            [26, 12, 10],
            10,
            7,
          ),
        ),
        x + 2.5,
        y,
        z + 0.9,
      );
      b(0.7, 0.5, 0.45, 1.2, 1.1, 0.9, WH);
      b(0.6, 1.6, 0.35, 1.4, 0.1, 1.1, 'plain:' + c);
      b(1.9, 0.95, 0.6, 0.04, 0.4, 0.6, 'glow:#ffd27a');
      b(2.6, 0.4, 0.85, 0.08, 2, 0.08, WD);
    },
  ],
  lighthouse: [
    3.4,
    3.4,
    (b, k, x, y, z) => {
      b(0, 0, 0, 3.4, 0.8, 3.4, CC);
      k.add(
        turned('lh', [
          [0, 16, 13, 12, '#f5f1e6'],
          [16, 32, 12, 11, '#d9532c'],
          [32, 48, 11, 10, '#f5f1e6'],
          [48, 62, 10, 9, '#d9532c'],
          [62, 65, 13, 13, '#f5f1e6'],
          [65, 74, 7, 7, '#ffe09a'],
          [74, 84, 10, 1.5, '#b8452d'],
        ]),
        x + 1.7,
        y + 0.8,
        z + 1.7,
      );
      b(1.35, 0.8, 2.85, 0.7, 1.4, 0.3, 'plain:#4a3a30');
      b(1.1, 7.4, 1.1, 1.2, 0.6, 1.2, 'glow:#ffe9a0');
    },
  ],
  fishrack: [
    3.4,
    1,
    (b) => {
      for (const x of [0, 3.3]) for (const z of [0, 0.9]) b(x, 0, z, 0.1, 1.6, 0.1, WD);
      for (const y of [0.9, 1.5])
        for (const z of [0.1, 0.8]) {
          b(0, y, z, 3.4, 0.06, 0.06, WD);
          for (let i = 0; i < 9; i++)
            b(0.25 + i * 0.35, y - 0.4, z, 0.14, 0.4, 0.06, i % 3 ? 'plain:#d8c49a' : 'plain:#c7ad7c');
        }
    },
  ],
  crates: [
    2,
    1.2,
    (b) => {
      for (const [x, y, z, c] of [
        [0, 0, 0, BLU],
        [0.7, 0, 0.1, WH],
        [1.35, 0, 0, BLU],
        [0.3, 0.4, 0.05, YEL],
        [1, 0.4, 0.1, WH],
      ]) {
        b(x, y, z, 0.62, 0.38, 0.9, c);
        b(x + 0.06, y + 0.36, z + 0.06, 0.5, 0.04, 0.78, 'goods:#bfe3e8');
      }
    },
  ],
  net: [
    2.4,
    1.4,
    (b) => {
      b(0, 0, 0, 2.2, 0.3, 1.3, 'lattice:#3f8a86:#8fc0b4');
      b(0.3, 0.3, 0.2, 1.5, 0.25, 0.9, 'lattice:#3f8a86:#8fc0b4');
      for (let i = 0; i < 5; i++) b(0.2 + i * 0.42, 0.35 + (i % 2) * 0.15, 0.3 + (i % 3) * 0.3, 0.18, 0.18, 0.18, RED);
    },
  ],
  palm: [
    2,
    2,
    (b, k, x, y, z, v) =>
      k.add(
        once('palm', () =>
          vox(
            (x, y, z) => {
              let m = cap(x, y, z, [0, 0, 0], [3, 34, 0], 2, 1.3);
              for (let i = 0; i < 7; i++) {
                const a = i * 0.9,
                  c = Math.cos(a),
                  s = S3(a);
                m = Math.min(
                  m,
                  cap(x, y * 1.6, z, [3, 55, 0], [3 + c * 9, 58, s * 9], 1.6, 1.8),
                  cap(x, y * 1.6, z, [3 + c * 9, 58, s * 9], [3 + c * 15, 44, s * 15], 1.8, 0.7),
                );
              }
              return m;
            },
            (x, y, z, n, r) => (y < 31 ? (y % 4 < 1 ? '#7a5238' : '#9a6c48') : n[1] > 0.2 ? '#7fb04e' : '#4b7f44'),
            [-15, 0, -18],
            [21, 40, 18],
            10,
            9,
          ),
        ),
        x + 1,
        y,
        z + 1,
        v || 0,
      ),
  ],
  well: [
    1.6,
    1.6,
    (b, k, x, y, z) => {
      k.add(
        turned('well', [
          [0, 8, 8, 8, '#a39b8b'],
          [8, 9, 6, 6, '#3f6f8c'],
          [7, 9.5, 8.6, 8.6, '#8f887a'],
          [9.4, 9.6, 6.4, 6.4, '#3f6f8c'],
        ]),
        x + 0.8,
        y,
        z + 0.8,
      );
      for (const q of [0, 1.48]) b(q, 0, 0.74, 0.12, 2.2, 0.12, WD);
      b(-0.2, 2.2, 0.3, 2, 0.12, 1, 'plank:#8a5a3a');
      b(0.7, 1.2, 0.7, 0.25, 0.25, 0.25, WL);
    },
  ],
  green: [
    5,
    7,
    (b) => {
      for (let i = 0; i < 10; i++) {
        const e = Math.sqrt(1 - (i / 10) ** 2) * 2.45;
        b(2.5 - e, i * 0.25, 0, 2 * e, 0.26, 7, 'plain:#d6ece3');
        for (const z of [0, 1.7, 3.4, 5.1, 6.8]) b(2.46 - e, i * 0.25, z, 2 * e + 0.08, 0.27, 0.1, 'plain:#8fb5a8');
      }
      b(1.9, 0, 6.98, 1.2, 1.9, 0.06, 'plain:#9fc7ba');
      for (const z of [0, 2.3, 4.6, 6.95]) for (const x of [0, 4.9]) b(x, 0, z, 0.1, 0.6, 0.1, MT);
    },
  ],
  scare: [
    1.4,
    0.5,
    (b) => {
      b(0.65, 0, 0.2, 0.1, 1.7, 0.1, WD);
      b(0, 1.15, 0.2, 1.4, 0.1, 0.1, WD);
      b(0.35, 0.7, 0.1, 0.7, 0.65, 0.3, 'cloth:#d98a5b:#e9ac7a');
      b(0.5, 1.4, 0.1, 0.42, 0.38, 0.32, 'plain:#ead7a4');
      b(0.3, 1.75, 0, 0.8, 0.08, 0.6, YEL);
      b(0.48, 1.83, 0.1, 0.44, 0.2, 0.34, YEL);
    },
  ],
  hive: [
    0.8,
    0.7,
    (b) => {
      b(0.05, 0, 0.05, 0.7, 0.2, 0.6, WD);
      for (let i = 0; i < 3; i++) b(0, 0.2 + i * 0.3, 0, 0.8, 0.28, 0.7, i % 2 ? WH : YEL);
      b(-0.05, 1.1, -0.05, 0.9, 0.1, 0.8, MT);
    },
  ],
  wheel: [
    3.2,
    0.8,
    (b, k, x, y, z) => {
      const m = once('wheel', () =>
        vox(
          (x, y, z) => {
            const r = Math.hypot(x, y),
              a = Math.atan2(y, x),
              sp = Math.abs((((((a / Math.PI) * 4) % 1) + 1) % 1) - 0.5) * r * 0.8;
            return Math.min(
              Math.max(Math.abs(r - 14) - 1, Math.abs(z) - 3.4),
              Math.max(r - 14, Math.abs(z) - 1, 0.0 + (r * 0.39 - sp > 0.9 ? 1 : -1)),
              Math.max(
                Math.abs(r - 15) - 2,
                Math.abs(z) - 3,
                Math.abs((((((a / Math.PI) * 8) % 1) + 1) % 1) - 0.5) * 5 - 0.6,
              ),
              Math.max(r - 2.4, Math.abs(z) - 4),
            );
          },
          (x, y, z, n, r) => (r() < 0.3 ? '#6f4c30' : '#8a6040'),
          [-18, -18, -5],
          [18, 18, 5],
          10,
          6,
        ),
      );
      k.add(m, x + 1.6, y + 1.5, z + 0.4);
    },
  ],
  laundry: [
    3,
    0.4,
    (b) => {
      for (const x of [0, 2.92]) b(x, 0, 0.16, 0.08, 1.9, 0.08, WD);
      b(0, 1.8, 0.18, 3, 0.04, 0.04, WH);
      for (const [x, w, h, c] of [
        [0.3, 0.6, 0.7, WH],
        [1.05, 0.5, 0.55, RED],
        [1.7, 0.75, 0.8, 'stripe:#f2ecdd:#5f86b5'],
      ])
        b(x, 1.8 - h, 0.17, w, h, 0.05, c);
    },
  ],
  gym: [
    5,
    1,
    (b) => {
      for (const [x, c] of [
        [0, RED],
        [1.6, YEL],
        [3.2, BLU],
      ]) {
        b(x, 0, 0, 0.1, 0.8, 0.1, WH);
        b(x, 0, 0.9, 0.1, 0.8, 0.1, WH);
        b(x, 0.45, 0, 0.1, 0.1, 1, c);
      }
      b(4.2, 0, 0, 0.9, 0.9, 1, BLU);
      b(4.22, 0.12, 0.15, 0.92, 0.6, 0.7, 'plain:#2b3550');
    },
  ],
  duck: [
    0.5,
    0.3,
    (b) => {
      b(0, 0, 0, 0.4, 0.16, 0.26, WH);
      b(0.28, 0.16, 0.05, 0.16, 0.18, 0.16, WH);
      b(0.44, 0.2, 0.09, 0.08, 0.06, 0.08, YEL);
    },
  ],
};
const prop = (k, n, x, y, z, r = 0, v) => {
  const [w, d, f] = PROP[n];
  k.at(x, y, z, r, w, d);
  f((...a) => k.box(...a), k, x, y, z, v);
  k.at(0, 0, 0);
};
// Sign with Korean pixel lettering, faces south or east.
function plate(k, x, y, z, h, text, bg, fg, east) {
  const cv = document.createElement('canvas'),
    W = text.length * 12 + 8;
  cv.width = W;
  cv.height = 16;
  const g = cv.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, 16);
  g.fillStyle = css(shade(bg, 0.7));
  g.fillRect(0, 15, W, 1);
  g.fillStyle = fg;
  g.font = 'bold 12px Galmuri11,sans-serif';
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.fillText(text, W / 2, 8.5);
  const t = new T.CanvasTexture(cv);
  t.magFilter = T.NearestFilter;
  t.minFilter = T.LinearFilter;
  t.colorSpace = T.SRGBColorSpace;
  const w = (h * W) / 16,
    m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshToonMaterial({ map: t, gradientMap: ramp }));
  k.add(m, x, y, z, east ? Math.PI / 2 : 0);
  return w;
}
// Flat-roofed town building. Shop glass at street level, windows or balconies above.
function tower(k, W, V, b) {
  const int = b.size ? null : b.h?.int || Plan.bint(W, b),
    [w, d] = Plan.bsize(W, b),
    y = lvl(V, b.z),
    X = b.x,
    Z = b.z,
    h0 = 3.2,
    fh = 2.8,
    H = h0 + (b.fl - 1) * fh,
    tr = 'plain:' + b.trim,
    doors = int ? int.doors.filter((D) => D[0] == 'h' && D[2] == d) : [['h', w / 2 - 0.75, d, 1.5]],
    shop = !b.apt && !b.home,
    r = rng(X * 7 + Z),
    wall2 = 'plain:' + css2(shade(b.wall.split(':')[1], 0.85));
  k.box(X - 0.08, y, Z - 0.08, w + 0.16, 0.3, d + 0.16, CC);
  k.box(X, y + 0.3, Z, w, H - 0.3, d, b.wall, 'tile:#b5b0a2');
  for (const [a, c, e, f] of [
    [0, 0, w, 0.25],
    [0, d - 0.25, w, 0.25],
    [0, 0, 0.25, d],
    [w - 0.25, 0, 0.25, d],
  ])
    k.box(X + a, y + H, Z + c, e, 0.6, f, b.wall);
  k.box(X - 0.06, y + H + 0.6, Z + d - 0.3, w + 0.12, 0.1, 0.36, tr);
  k.box(X + w - 0.3, y + H + 0.6, Z - 0.06, 0.36, 0.1, d + 0.12, tr);
  const S = (a, q, ww, h, t, tx) => k.box(X + a, y + q, Z + d, ww, h, t, tx),
    E = (a, q, ww, h, t, tx) => k.box(X + w, y + q, Z + a, t, h, ww, tx),
    isD = (a, ww) => doors.some((D) => a < D[1] + D[3] + 0.15 && a + ww > D[1] - 0.15);
  const pane = (F, L, chk) => {
    const n = Math.max(1, Math.round((L - 0.8) / 1.7)),
      p = (L - 0.8) / n;
    for (let i = 0; i < n; i++) {
      const a = 0.4 + i * p;
      if (chk && isD(a, p)) continue;
      if (shop) {
        F(a, 0.35, p, 2.15, 0.06, DK);
        F(a + 0.08, 0.5, p - 0.16, 1.9, 0.09, 'glow:#ffe0a0');
      } else {
        F(a + p / 2 - 0.6, 1, 1.2, 1.2, 0.08, tr);
        F(a + p / 2 - 0.5, 1.1, 1, 1, 0.11, 'glow:#ffd27a');
        F(a + p / 2 - 0.04, 1.1, 0.08, 1, 0.14, tr);
      }
    }
  };
  pane(S, w, 1);
  pane(E, d);
  for (const D of doors) {
    S(D[1] - 0.12, 0.1, D[3] + 0.24, 2.5, 0.1, DK);
    for (let i = 0; i < D[3]; i++) {
      const e = Math.min(1, D[3] - i);
      S(D[1] + i + 0.06, 0.2, e - 0.12, 2.25, 0.14, shop ? 'glow:#ffeab8' : 'plank:#b5713f');
      S(D[1] + i + (i % 2 ? 0.14 : e - 0.24), 1.05, 0.08, 0.5, 0.2, MT);
    }
    k.box(X + D[1] - 0.3, y, Z + d, D[3] + 0.6, 0.12, 0.8, CC);
  }
  if (shop) {
    S(-0.06, 2.6, w + 0.12, 0.75, 0.22, tr);
    E(-0.06, 2.6, d + 0.12, 0.75, 0.22, tr);
    if (b.stripe) {
      S(-0.06, 2.6, w + 0.12, 0.16, 0.25, 'plain:' + b.stripe);
      E(-0.06, 2.6, d + 0.12, 0.16, 0.25, 'plain:' + b.stripe);
      S(-0.06, 2.78, w + 0.12, 0.08, 0.25, WH);
      E(-0.06, 2.78, d + 0.12, 0.08, 0.25, WH);
    }
    const name = b.name || W.interiors[b.id].name;
    plate(k, X + w / 2, y + (b.stripe ? 3.12 : 3), Z + d + 0.27, b.stripe ? 0.5 : 0.6, name, b.trim, '#fffdf6');
    for (let a = 0; a < w; a += 0.8) S(a, 2.42, 0.8, 0.14, 0.9, (a / 0.8) % 2 < 1 ? WH : tr);
  } else {
    S(doors[0][1] - 0.4, 2.55, doors[0][3] + 0.8, 0.12, 1, tr);
  }
  for (let f = 1; f < b.fl; f++) {
    const q = h0 + (f - 1) * fh;
    S(0, q - 0.06, w + 0.06, 0.12, 0.06, wall2);
    E(0, q - 0.06, d, 0.12, 0.06, wall2);
    for (const [F, L] of [
      [S, w],
      [E, d],
    ]) {
      const n = Math.floor(L / 2.3),
        p = L / n;
      for (let i = 0; i < n; i++) {
        const a = i * p + p / 2,
          bal = b.apt && F == S;
        if (bal) {
          F(a - 0.95, q + 0.05, 1.9, 0.12, 0.8, CC);
          F(a - 0.8, q + 0.15, 1.6, 2, 0.08, tr);
          F(a - 0.7, q + 0.2, 0.66, 1.85, 0.1, 'glow:#ffd27a');
          F(a + 0.04, q + 0.2, 0.66, 1.85, 0.1, 'glow:#ffd27a');
          F(a - 0.95, q + 0.17, 1.9, 0.75, 0.06 + 0.72, 'bars:' + b.trim);
          const t = r();
          if (t < 0.35) F(a - 0.8, q + 0.2, 0.6, 0.5, 0.55, WH);
          else if (t < 0.6) {
            F(a - 0.7, q + 0.9, 0.4, 0.3, 0.75, RED);
            F(a - 0.1, q + 0.8, 0.5, 0.4, 0.75, YEL);
          } else if (t < 0.8) F(a + 0.2, q + 0.2, 0.4, 0.7, 0.5, 'plain:#6a9a48');
        } else {
          F(a - 0.7, q + 0.65, 1.4, 1.4, 0.07, tr);
          F(a - 0.62, q + 0.73, 1.24, 1.24, 0.1, 'glow:#ffd27a');
          F(a - 0.04, q + 0.73, 0.08, 1.24, 0.13, tr);
          F(a - 0.75, q + 0.55, 1.5, 0.1, 0.2, CC);
          if (r() < 0.3) F(a - 0.5, q + 0.65, 1, 0.26, 0.3, 'plain:' + (r() < 0.5 ? '#e98590' : '#6a9a48'));
        }
      }
    }
  }
  const Y = y + H,
    ac = (x, z) => {
      k.box(X + x, Y, Z + z, 1.1, 0.8, 0.8, WH);
      k.box(X + x + 0.2, Y + 0.15, Z + z + 0.8, 0.7, 0.5, 0.04, DK);
    };
  if (b.roofs == 'terrace') {
    for (const [x, z] of [
      [1, 1],
      [4.5, 3.5],
      [6.8, 0.6],
    ])
      prop(k, 'parasol', X + x, Y, Z + z);
    for (let i = 0; i < 3; i++) prop(k, 'planter', X + 1 + i * 2.6, Y, Z + d - 1.1);
    k.box(X + w - 1.9, Y, Z + d - 2.6, 1.4, 1.1, 1.8, WL);
  } else {
    k.box(X + w * 0.15, Y, Z + 0.8, 2.4, 2.2, 2.2, b.wall, 'tile:#b5b0a2');
    k.box(X + w * 0.15 + 0.7, Y, Z + 3, 0.9, 1.8, 0.06, tr);
    ac(w * 0.55, 0.8);
    if (b.roofs == 'ac') {
      ac(w * 0.55 + 1.5, 0.8);
      ac(w * 0.55, 2.4);
    }
    if (b.roofs == 'tank') {
      k.add(
        turned('tank', [
          [0, 3, 9, 9, '#8f887a'],
          [3, 18, 9, 9, '#e0b23c'],
          [18, 21, 9, 4, '#c99a2c'],
        ]),
        X + w * 0.75,
        Y,
        Z + d * 0.55,
      );
    }
    if (b.roofs == 'garden') {
      for (let i = 0; i < 3; i++) {
        k.box(X + w * 0.5, Y, Z + d * 0.45 + i * 1.1, w * 0.38, 0.3, 0.7, WD, 'dirt:#7d5738');
        for (let j = 0; j < 5; j++)
          k.add(
            leafBall(['#6a9a48', '#86b452', '#5b8f50'][i], 3),
            X + w * 0.5 + 0.4 + j * w * 0.075,
            Y + 0.4,
            Z + d * 0.45 + i * 1.1 + 0.35,
            j,
          );
      }
      prop(k, 'laundry', X + 1, Y, Z + d * 0.65);
    }
  }
}
const lampsFor = (S, k, V, list) => {
  const L = [];
  list.forEach(([x, z], i) => {
    const y = lvl(V, z);
    prop(k, 'lamp', x - 0.2, y, z - 0.2);
    if (i < 8) {
      const l = new T.PointLight('#ffb763', 16, 9, 1.5);
      l.position.set(x + 0.3, y + 2.8, z + 0.6);
      L.push(l);
      S.add(l);
    }
  });
  return L;
};
const scatter = (k, V, r, n, ok) => {
  for (let i = 0; i < n; i++) {
    const x = r() * (V.w - 0.4),
      z = r() * (V.d - 0.4);
    if (!ok(x, z)) continue;
    const y = lvl(V, z),
      t = r();
    if (t < 0.6) {
      k.box(x, y, z, 0.07, 0.3, 0.07, 'plain:#5f8f45');
      k.box(x + 0.12, y, z + 0.07, 0.07, 0.22, 0.07, 'plain:#9cc25e');
    } else {
      k.box(x + 0.06, y, z + 0.06, 0.06, 0.2, 0.06, 'plain:#5f8f45');
      k.box(x, y + 0.2, z, 0.19, 0.13, 0.19, 'plain:' + ['#fff6e0', '#f2cd69', '#e98590', '#b79ad6'][(r() * 4) | 0]);
    }
  }
};
const inR = (x, z, q, m = 0) => x > q[0] - m && x < q[0] + q[2] + m && z > q[1] - m && z < q[1] + q[3] + m;
function seaside(W) {
  const V = W.regions.sea,
    k = new Kit(),
    S = new T.Scene(),
    r = rng(21),
    z = Object.fromEntries(V.zones.map((q) => [q.id, q])),
    O = (t, x, q, s = 1, y = lvl(V, q)) => k.add(tree(t, s), x, y, q, r() * 6),
    G = 'grass:#8fb35b',
    RD = 'dirt:#dcc9a0';
  k.box(0, -1.6, 0, V.w, 3.6, 16, 'stone:#a39b8b', G);
  k.box(0, -1.6, 16, V.w, 2.6, 16, 'stone:#a39b8b', PV);
  k.box(0, -1.6, 32, V.w, 1.6, 11, 'stone:#c9b98f', SN);
  for (let i = 0; i < 32; i++) {
    const a = 43 + S3(i * 0.7) * 0.5 + S3(i * 0.31) * 0.6;
    k.box(i * 2, -1.6, 43, 2, 1.45, Math.max(0.1, a - 42), 'dirt:#c9b27c');
  }
  k.box(-12, -1.6, 43, V.w + 24, 1.3, 27, 'plain:#3f7f92', 'water:#4fa3b8');
  for (let i = 0; i < 64; i++) {
    const a = 44.2 + S3(i * 0.35) * 0.5 + S3(i * 0.155) * 0.6;
    if (i > 16 && (i < 56 || i > 62)) {
      k.box(i, -0.3, a, 1, 0.06, 0.28, 'plain:#f4fbf8');
      if (i % 3) k.box(i, -0.3, a + 1.1 + S3(i) * 0.2, 0.8, 0.05, 0.16, 'plain:#d5eff0');
    }
  }
  for (const [x, q, w, d] of V.roads)
    for (const [a, b, y] of V.levels) {
      const z0 = Math.max(q, a),
        z1 = Math.min(q + d, b);
      if (z1 > z0) k.box(x, y, z0, w, 0.04, z1 - z0, y == 2 ? RD : 'plank:#c9a878');
    }
  for (const [x, q, y] of V.stairs)
    for (let i = 0; i < 4; i++) k.box(x, y - 1, q + i * 0.35, 3, 1 - i * 0.25, 0.35, CC);
  const rl = (a, b, q, y, g = []) => {
    for (let x = a; x < b; x += 2)
      if (!g.some(([p, e]) => x + 2 > p && x < e)) rail((...A) => k.box(...A), x, y, q, 2, 0, WH, 1);
  };
  rl(0, 31, 15.8, 2);
  rl(34, 64, 15.8, 2);
  rl(0, 30, 31.7, 1);
  rl(34, 64, 31.7, 1);
  for (const b of V.buildings) b.id != 'home' && (b.fl ? tower(k, W, V, b) : building(k, W, b, V));
  // hillside gardens
  prop(k, 'laundry', 19, 2, 11.2);
  prop(k, 'laundry', 44, 2, 1.6);
  prop(k, 'net', 33, 2, 10.5);
  prop(k, 'fishrack', 36.5, 2, 11.2);
  prop(k, 'well', 30.6, 2, 6);
  prop(k, 'post', 18.6, 2, 12.2);
  prop(k, 'planter', 22, 2, 10.9);
  prop(k, 'planter', 25, 2, 10.9);
  prop(k, 'slide', 56.4, 2, 10.8);
  prop(k, 'sign', 34.6, 2, 12.3);
  for (const [x, q, t, s] of [
    [1.2, 2, 'pine', 1.5],
    [2, 9, 'hydra', 1.2],
    [18.6, 2, 'pine', 1.3],
    [31.5, 1.6, 'pine', 1.6],
    [45, 10.4, 'bush', 1.2],
    [62, 3, 'pine', 1.5],
    [62.4, 11, 'bush', 1.2],
    [2, 11.6, 'bush', 1],
    [44.8, 5, 'persimmon', 1.2],
    [19.4, 8.6, 'hydra', 1.1],
    [34.4, 2.6, 'bush', 1.1],
  ])
    O(t, x, q, s);
  // street
  for (let i = 0; i < 3; i++) prop(k, 'stall', [2.6, 8.2, 10.7][i], 1, 25.1, 0, i);
  prop(k, 'crates', 13.2, 1, 25.5);
  prop(k, 'fishrack', 14.4, 1, 18.6, 1);
  prop(k, 'net', 14.2, 1, 22.6);
  for (const x of [18.2, 24.6]) prop(k, 'parasol', x, 1, 24.6);
  prop(k, 'bikes', 28, 1, 18.2);
  prop(k, 'vend', 28, 1, 16.6);
  prop(k, 'bin', 28.4, 1, 20.6);
  prop(k, 'bench', 35, 1, 30.4);
  prop(k, 'bench', 23, 1, 30.4);
  prop(k, 'bench', 8, 1, 30.4);
  prop(k, 'post', 34.5, 1, 25.8);
  const sp = z.seapark;
  k.box(sp.x, 1, sp.z, sp.w, 0.12, sp.d, G);
  k.box(sp.x + 1, 1.12, sp.z + 4.8, 12, 0.1, 1.6, 'floor:#c9a878');
  prop(k, 'swing', sp.x + 1, 1.12, sp.z + 1);
  prop(k, 'pavilion', sp.x + 5.5, 1.12, sp.z + 0.4);
  prop(k, 'bench', sp.x + 1, 1.12, sp.z + 7.4);
  prop(k, 'bench', sp.x + 5, 1.12, sp.z + 7.4);
  prop(k, 'planter', sp.x + 9.2, 1.12, sp.z + 7.5);
  for (const [x, q] of [
    [10.6, 0],
    [12, 3],
    [11.6, 6.6],
  ])
    prop(k, 'palm', sp.x + x, 1.12, sp.z + q, 0, x);
  for (const x of [16, 27.6, 47]) prop(k, 'palm', x, 1, x == 47 ? 22 : 16.6, 0, x);
  // harbour
  const q = z.dock;
  k.box(0, -1.6, 33, 16.5, 2.1, 9.5, 'stone:#9c978b', CC);
  for (const [x, d] of [
    [2, 0],
    [9.5, 0],
  ]) {
    k.box(x, 0.3, 42.5, 1.8, 0.16, 10, 'floor:#b98552');
    for (let i = 0; i < 5; i++) for (const e of [x + 0.05, x + 1.6]) k.box(e, -1.4, 43 + i * 2.2, 0.16, 2.5, 0.16, WK);
  }
  prop(k, 'boat', 4.6, -0.35, 44, 1, 0);
  prop(k, 'boat', 12.2, -0.35, 45, 1, 1);
  prop(k, 'boat', 6.6, -0.35, 50, 1, 2);
  prop(k, 'boat', 24, -0.35, 52, 0, 1);
  prop(k, 'boat', 43, -0.35, 54, 2, 0);
  prop(k, 'busstop', 1.5, 0.5, 34);
  prop(k, 'crates', 7, 0.5, 34.6);
  prop(k, 'crates', 7.4, 0.5, 36.3);
  prop(k, 'net', 10.6, 0.5, 34.6);
  prop(k, 'fishrack', 11.5, 0.5, 37.5);
  prop(k, 'sign', 13.9, 0.5, 40.6);
  prop(k, 'bench', 5.2, 0.5, 39.6);
  for (let i = 0; i < 6; i++) k.box(0.6 + i * 3, 0.5, 42, 0.35, 0.4, 0.35, YEL);
  // beach
  const sa = z.sand;
  for (const [x, e] of [
    [0, 1],
    [4.4, 4.2],
    [9.6, 1.4],
    [14.4, 4],
  ])
    prop(k, 'parasol', sa.x + x, 0, sa.z + e);
  prop(k, 'sandbox', sa.x + 16.8, 0, sa.z + 0.6);
  k.box(sa.x + 7.2, 0, sa.z + 1.2, 0.8, 0.3, 0.8, 'plain:#d9c48c');
  k.box(sa.x + 7.9, 0, sa.z + 1.8, 1.2, 0.45, 1.2, 'plain:#d9c48c');
  k.box(sa.x + 8.2, 0.45, sa.z + 2.1, 0.6, 0.35, 0.6, 'plain:#e0cd98');
  k.box(sa.x + 8.45, 0.8, sa.z + 2.35, 0.06, 0.5, 0.06, WD);
  k.box(sa.x + 8.5, 1.1, sa.z + 2.35, 0.35, 0.2, 0.04, RED);
  for (const [x, e, c] of [
    [3.4, 6.4, RED],
    [12.6, 2.4, YEL],
  ])
    k.box(sa.x + x, 0, sa.z + e, 0.35, 0.35, 0.35, c);
  const ca = z.camp;
  prop(k, 'tent', ca.x + 0.4, 0, ca.z + 0.6);
  prop(k, 'tent', ca.x + 8.8, 0, ca.z + 0.8, 0, 1);
  prop(k, 'fire', ca.x + 5.2, 0, ca.z + 3.4);
  k.box(ca.x + 4, 0, ca.z + 5.4, 3.4, 0.35, 0.4, WK);
  k.box(ca.x + 3.8, 0, ca.z + 2.6, 0.4, 0.35, 2.2, WK);
  prop(k, 'crates', ca.x + 9.4, 0, ca.z + 5);
  for (const [x, e] of [
    [18, 32.8],
    [39.6, 33],
    [55.6, 33.2],
    [55.4, 40],
  ])
    prop(k, 'palm', x - 1, 0, e, 0, x);
  // breakwater
  const li = z.light;
  k.box(li.x + 0.6, -1.6, li.z, 3.8, 2.2, li.d - 0.4, 'stone:#8f8a7e', CC);
  prop(k, 'lighthouse', li.x + 0.8, 0.6, li.z + li.d - 4.4);
  prop(k, 'bench', li.x + 1.4, 0.6, li.z + 4);
  for (let i = 0; i < 10; i++) {
    prop(k, 'tetra', li.x + 4.4 + (i % 2) * 0.7, -0.5, li.z + 9 + i * 1.3, 0, i);
    if (i > 1) prop(k, 'tetra', li.x - 1 - (i % 2) * 0.5, -0.5, li.z + 9 + i * 1.3, 0, i * 2);
  }
  for (const [x, e] of [
    [24, 48.5],
    [31, 49.5],
    [38, 48.5],
    [46, 49],
  ]) {
    k.box(x, -0.35, e, 0.45, 0.45, 0.45, RED);
    k.box(x + 0.1, 0.1, e + 0.1, 0.25, 0.2, 0.25, WH);
  }
  const busy = [
    ...V.roads,
    ...V.buildings.map((b) => [b.x - 0.5, b.z - 0.5, Plan.bsize(W, b)[0] + 1, Plan.bsize(W, b)[1] + 2]),
  ];
  scatter(k, V, r, 420, (x, e) => e < 15.4 && !busy.some((b) => inR(x, e, b, 0.2)));
  for (let i = 0; i < 60; i++) {
    const x = 18 + r() * 38,
      e = 33 + r() * 9;
    k.box(x, 0, e, 0.14, 0.07, 0.14, ['plain:#f4efe2', 'plain:#e7a79a', 'plain:#c9b27c'][i % 3]);
  }
  const lamps = lampsFor(S, k, V, [
    [17, 26.2],
    [30, 26.4],
    [35, 26.2],
    [48, 26.4],
    [7, 38.6],
    [46.3, 41],
    [18, 12.4],
    [58, 39],
    [34.6, 12.4],
    [3, 30.6],
    [62, 30.6],
  ]);
  S.add(k.done());
  S.userData = { lamps };
  WIDE.sea(W, V, S);
  return S;
}
function cityMap(W) {
  const V = W.regions.city,
    k = new Kit(),
    S = new T.Scene(),
    r = rng(33),
    z = Object.fromEntries(V.zones.map((q) => [q.id, q])),
    O = (t, x, q, s = 1, y = 0.14) => k.add(tree(t, s), x, y, q, r() * 6),
    G = 'grass:#86ad57';
  k.box(0, -1.6, 0, 68, 1.6, V.d, 'stone:#8f8a7e', PV);
  for (const q of [17, 58]) k.box(0, 0, q, 68, 0.03, 6, AS);
  k.box(29, 0, 0, 6, 0.035, V.d, AS);
  const cb = (x, q, w, d) => k.box(x, 0, q, w, 0.14, d, CC);
  cb(0, 16.8, 29, 0.2);
  cb(35, 16.8, 33, 0.2);
  cb(0, 23, 29, 0.2);
  cb(35, 23, 33, 0.2);
  cb(28.8, 0, 0.2, 17);
  cb(28.8, 23, 0.2, 35);
  cb(35, 0, 0.2, 17);
  cb(35, 23, 0.2, 35);
  for (const q of [57.8, 64]) {
    cb(0, q, 29, 0.2);
    cb(35, q, 33, 0.2);
  }
  cb(28.8, 64, 0.2, 13);
  cb(35, 64, 0.2, 13);
  const mk = 'plain:#f2ecdd';
  for (let x = 0.5; x < 68; x += 2.6)
    if (x < 25 || x > 37.5) for (const q of [19.95, 60.95]) k.box(x, 0.03, q, 1.4, 0.02, 0.12, 'plain:#e8c35a');
  for (let q = 0.5; q < V.d - 1; q += 2.6)
    if (q < 13.5 || (q > 25.5 && q < 54.5) || q > 66.5) k.box(31.95, 0.035, q, 0.12, 0.02, 1.4, 'plain:#e8c35a');
  for (let i = 0; i < 6; i++) {
    for (const q of [14.6, 23.4, 55.6, 64.4]) k.box(29.25 + i * 0.96, 0.035, q, 0.55, 0.02, 2, mk);
    for (const x of [26.6, 35.4]) for (const q of [17.25, 58.25]) k.box(x, 0.03, q + i * 0.96, 2, 0.02, 0.55, mk);
  }
  for (const b of V.buildings) b.id != 'home' && tower(k, W, V, b);
  // home front garden, apartment yard, west and north edges
  k.box(1.5, 0, 13, 13, 0.14, 1.6, CC, G);
  prop(k, 'bikes', 15, 0, 12.4);
  for (const [x, t, s] of [
    [2.4, 'bush', 1],
    [9, 'bush', 1],
    [10.2, 'hydra', 0.9],
  ])
    O(t, x, 13.8, s);
  prop(k, 'post', 16.8, 0, 14);
  k.box(17, 0, 11.8, 9, 0.14, 2.4, CC, G);
  O('cherry', 19, 12.9, 1.1);
  O('bush', 22, 13, 1);
  prop(k, 'planter', 39, 0, 14.2);
  prop(k, 'planter', 49, 0, 14.2);
  prop(k, 'bench', 44.8, 0, 14.1);
  prop(k, 'vend', 53.2, 0, 11.8);
  prop(k, 'bin', 53.2, 0, 13.4);
  // street life
  for (const [x, q] of [
    [6, 15.9],
    [20, 15.9],
    [42, 15.9],
    [50, 15.9],
    [58, 15.9],
    [64, 15.9],
    [6, 24.3],
    [13, 24.3],
    [21, 24.3],
    [42, 24.3],
    [50, 24.3],
    [58, 24.3],
    [27.9, 5],
    [27.9, 11],
    [27.9, 31],
    [27.9, 38],
    [27.9, 46],
    [27.9, 52],
    [27.9, 72],
    [6, 65.2],
    [20, 65.2],
    [42, 65.2],
    [49, 65.2],
    [64, 65.2],
    [36.2, 5],
    [36.2, 11],
    [36.2, 31],
    [36.2, 38],
    [36.2, 46],
    [36.2, 53],
  ]) {
    k.box(x - 0.5, 0, q - 0.5, 1, 0.16, 1, CC, 'plain:#5a3b28');
    O(q < 24 && q > 15 ? 'zelkova' : 'cherry', x, q, q < 24 && q > 15 ? 0.42 : 0.8);
  }
  for (const [x, q, v] of [
    [27.9, 16, 0],
    [36, 16, 1],
    [27.9, 24, 1],
    [36, 24, 0],
    [27.9, 57, 0],
    [36, 57, 1],
    [27.9, 65, 1],
    [36, 65, 0],
  ])
    prop(k, 'signal', x, 0, q - 0.2, 0, v);
  for (const [x, q, d, v] of [
    [8, 17.6, 2, 0],
    [22, 17.7, 2, 1],
    [46, 17.6, 2, 3],
    [14, 20.8, 0, 2],
    [40, 20.8, 0, 4],
    [57, 20.8, 0, 0],
    [10, 58.6, 2, 4],
    [44, 58.7, 2, 2],
    [20, 61.8, 0, 1],
    [56, 61.8, 0, 3],
  ])
    prop(k, 'car', x, 0.03, q, d, v);
  for (const [x, q, d, v] of [
    [29.6, 7, 3, 1],
    [33, 30, 1, 3],
    [29.6, 42, 3, 2],
  ])
    prop(k, 'car', x, 0.035, q, d, v);
  prop(k, 'busstop', 44, 0, 23.4);
  prop(k, 'hydrant', 26.8, 0, 24.4);
  prop(k, 'post', 12.6, 0, 24.1);
  // alley between the corner shop and the arcade
  k.box(2, 0, 34.2, 24, 0.04, 3, 'brick:#b98a70');
  for (let i = 0; i < 3; i++) prop(k, 'stall', 13 + i * 4, 0, 34.6, 0, i);
  prop(k, 'vend', 0.6, 0, 34);
  prop(k, 'bin', 0.6, 0, 36.4);
  for (let i = 0; i < 12; i++) {
    k.box(2.5 + i * 2, 3.1 + S3(i * 2) * 0.12, 35.7, 0.18, 0.22, 0.18, 'lit:#ffd98a');
    k.box(2 + i * 2, 3.36, 35.75, 2, 0.04, 0.04, DK);
  }
  for (const x of [2, 25.9]) k.box(x, 0, 35.7, 0.12, 3.4, 0.12, DK);
  for (const x of [2.6, 5.2]) prop(k, 'planter', x, 0, 33.4);
  const su = z.subway;
  prop(k, 'subway', su.x + 1.5, 0, su.z + 1.4);
  plate(k, su.x + 4, 3.05, su.z + 5.05, 0.6, '온기역', '#3f8a86', '#fffdf6');
  prop(k, 'bikes', su.x + 6.8, 0, su.z + 0.4);
  prop(k, 'sign', su.x + 7.2, 0, su.z + 4.6);
  const pa = z.parking;
  k.box(pa.x, 0, pa.z, pa.w, 0.03, pa.d, AS);
  for (let i = 0; i <= 4; i++) k.box(pa.x + 0.4 + i * 2.5, 0.03, pa.z + 0.3, 0.1, 0.02, 3.6, mk);
  prop(k, 'car', pa.x + 0.8, 0.03, pa.z + 0.2, 1, 2);
  prop(k, 'car', pa.x + 5.9, 0.03, pa.z + 0.2, 1, 1);
  prop(k, 'truck', pa.x + 3.4, 0.03, pa.z + 4.4);
  prop(k, 'parasol', pa.x + 8.3, 0.03, pa.z + 4.6);
  prop(k, 'bench', pa.x + 0.5, 0.03, pa.z + 6.2);
  const gr = z.ground;
  k.box(gr.x, 0, gr.z, gr.w, 0.08, gr.d, 'plain:#e0a878');
  prop(k, 'slide', gr.x + 0.8, 0.08, gr.z + 0.8);
  prop(k, 'swing', gr.x + 6.6, 0.08, gr.z + 0.8);
  prop(k, 'sandbox', gr.x + 1, 0.08, gr.z + 4.4);
  prop(k, 'bench', gr.x + 5, 0.08, gr.z + 6.2);
  prop(k, 'bench', gr.x + 8.4, 0.08, gr.z + 6.2);
  // dog street: cafe terrace, shop front, nursery yard with agility course
  prop(k, 'planter', 3, 0, 75.05);
  prop(k, 'planter', 11, 0, 75.05);
  prop(k, 'bench', 7, 0, 64.5);
  prop(k, 'bench', 22.4, 0, 64.5);
  prop(k, 'hydrant', 14.6, 0, 65);
  prop(k, 'bin', 26.4, 0, 65);
  prop(k, 'bikes', 26.4, 0, 68.4);
  prop(k, 'stall', 14.2, 0, 75.3, 0, 2);
  prop(k, 'vend', 26.6, 0, 71);
  prop(k, 'sign', 36.3, 0, 74);
  prop(k, 'planter', 44, 0, 64.4);
  prop(k, 'planter', 55, 0, 64.4);
  const ag = z.agility;
  k.box(ag.x, 0, ag.z, ag.w, 0.06, ag.d, CC, G);
  rail((...a) => k.box(...a), ag.x + 0.2, 0.06, ag.z + 0.2, 5, 0, WL);
  rail((...a) => k.box(...a), ag.x + 7.2, 0.06, ag.z + 0.2, 5, 0, WL);
  rail((...a) => k.box(...a), ag.x + 0.2, 0.06, ag.z + 8.8, 12, 0, WL);
  rail((...a) => k.box(...a), ag.x + 12.4, 0.06, ag.z + 0.2, 8, 1, WL);
  prop(k, 'gym', ag.x + 1.4, 0.06, ag.z + 2);
  for (let i = 0; i < 6; i++) k.box(ag.x + 2 + i * 0.9, 0.06, ag.z + 5, 0.08, 1, 0.08, i % 2 ? RED : WH);
  k.box(ag.x + 9.3, 0.06, ag.z + 4.4, 0.3, 0.5, 0.9, DK);
  for (let i = 0; i < 6; i++) k.box(ag.x + 8 + i * 0.5, 0.25 + i * 0.1, ag.z + 4.4, 0.52, 0.08, 0.9, i % 2 ? YEL : BLU);
  prop(k, 'bench', ag.x + 1.4, 0.06, ag.z + 7.6);
  O('zelkova', ag.x + 11, ag.z + 7, 0.5, 0.06);
  // park
  k.box(37.2, 0, 25.4, 30.8, 0.1, 30.6, CC, G);
  const path = 'tile:#e0d3b4',
    pt = (x, q, w, d) => k.box(x, 0.1, q, w, 0.03, d, path);
  pt(38, 39, 28, 2);
  pt(44, 26, 2, 13);
  pt(52, 26, 2, 28.5);
  pt(38, 32, 14, 2);
  pt(38, 53.4, 28, 1.6);
  const pl = z.plaza;
  k.box(pl.x + 2.5, 0.1, pl.z + 2.5, 9, 0.06, 9, PV);
  prop(k, 'fountain', pl.x + 4.5, 0.16, pl.z + 4.5);
  for (const [x, q, d] of [
    [2.8, 1.2, 0],
    [8.8, 1.2, 0],
    [0.8, 4.4, 1],
    [0.8, 8.4, 1],
  ])
    prop(k, 'bench', pl.x + x, 0.1, pl.z + q, d);
  prop(k, 'planter', pl.x + 6.2, 0.1, pl.z + 12);
  prop(k, 'stall', pl.x + 10.8, 0.1, pl.z + 10.2, 0, 1);
  const dr = z.dogrun;
  rail((...a) => k.box(...a), dr.x + 0.3, 0.1, dr.z + 0.4, 11, 0, WL);
  rail((...a) => k.box(...a), dr.x + 0.3, 0.1, dr.z + 0.4, 12, 1, WL);
  rail((...a) => k.box(...a), dr.x + 11.3, 0.1, dr.z + 0.4, 12, 1, WL);
  rail((...a) => k.box(...a), dr.x + 0.3, 0.1, dr.z + 12.4, 4, 0, WL);
  rail((...a) => k.box(...a), dr.x + 6.3, 0.1, dr.z + 12.4, 5, 0, WL);
  prop(k, 'gym', dr.x + 1.6, 0.1, dr.z + 2);
  prop(k, 'sandbox', dr.x + 7.8, 0.1, dr.z + 4.6);
  prop(k, 'bench', dr.x + 1.4, 0.1, dr.z + 9.8);
  prop(k, 'hydrant', dr.x + 5.4, 0.1, dr.z + 6.6);
  O('zelkova', dr.x + 9.4, dr.z + 9.4, 0.6, 0.1);
  const po = z.pond;
  for (let i = 0; i < 9; i++) {
    const e = Math.sqrt(1 - ((i - 4) / 4.6) ** 2) * 7;
    k.box(po.x + 19.5 - e, 0.1, po.z + 2.2 + i, 2 * e, 0.1, 1, 'stone:#a8a293');
    k.box(po.x + 19.9 - e, 0.14, po.z + 2.2 + i, 2 * e - 0.8, 0.08, 1, 'water:#5fa9b8');
  }
  prop(k, 'duck', po.x + 17, 0.22, po.z + 5);
  prop(k, 'duck', po.x + 18.2, 0.22, po.z + 6);
  prop(k, 'duck', po.x + 22, 0.22, po.z + 8, 2);
  prop(k, 'pavilion', po.x + 4.4, 0.1, po.z + 3);
  prop(k, 'bench', po.x + 10, 0.1, po.z + 10.6);
  prop(k, 'bench', po.x + 1, 0.1, po.z + 9.4, 1);
  for (const [x, q, t, s] of [
    [39.5, 42.5, 'zelkova', 0.7],
    [40, 50.6, 'cherry', 1.3],
    [48.6, 50.4, 'bush', 1.3],
    [49.6, 43, 'cherry', 1.2],
    [65.6, 42.6, 'pine', 1.3],
    [65.8, 51.6, 'zelkova', 0.65],
    [38.6, 30, 'bush', 1.1],
    [48.6, 30, 'hydra', 1.1],
    [51, 37.6, 'bush', 1.1],
    [66.8, 26.6, 'pine', 1.1],
    [55.6, 51.8, 'hydra', 1.2],
    [46.6, 52.4, 'bush', 1],
  ])
    O(t, x, q, s, 0.1);
  const solid = [
    [38, 39, 28, 2],
    [44, 26, 2, 13],
    [52, 26, 2, 28.5],
    [38, 32, 14, 2],
    [38, 53.4, 28, 1.6],
    [40, 28, 10, 10],
    [50, 43, 15, 9.5],
    [42, 43.5, 5, 5],
  ];
  for (let i = 0; i < 330; i++) {
    const x = 37.6 + r() * 30,
      q = 25.8 + r() * 29.6;
    if (solid.some((b) => inR(x, q, b, 0.2))) continue;
    if (i % 3) {
      k.box(x, 0.1, q, 0.07, 0.26, 0.07, 'plain:#5f8f45');
      k.box(x + 0.12, 0.1, q + 0.07, 0.07, 0.2, 0.07, 'plain:#9cc25e');
    } else {
      k.box(x, 0.28, q, 0.19, 0.13, 0.19, 'plain:' + ['#fff6e0', '#f2cd69', '#e98590', '#b79ad6'][i % 4]);
      k.box(x + 0.06, 0.1, q + 0.06, 0.06, 0.2, 0.06, 'plain:#5f8f45');
    }
  }
  const lamps = lampsFor(S, k, V, [
    [26.6, 15.6],
    [37.2, 24.8],
    [16, 24.4],
    [47, 33.6],
    [51.4, 40],
    [14.6, 37.4],
    [26.4, 48],
    [60, 15.8],
    [9, 15.6],
    [38.4, 52.8],
    [63.6, 41.4],
    [4, 24.4],
    [12, 64.6],
    [40, 64.6],
    [61, 64.6],
  ]);
  S.add(k.done());
  S.userData = { lamps };
  WIDE.city(W, V, S);
  return S;
}
const REGION = { hill: village, sea: seaside, city: cityMap };
