// Furniture, buildings and plants. Furniture boxes are in 1/16 m inside the item's own footprint, front = +z.
const WD = 'plank:#a8703f',
  WL = 'plank:#c99a62',
  WK = 'plain:#7a4a2c',
  WH = 'plain:#f2ecdd',
  MT = 'plain:#9fb0b5',
  DK = 'plain:#4a4f58',
  SK = 'cloth:#e8e0c8:#d5c9a8';
const shadeHex = (k, f) => css2(shade(k, f));
const pot = (b, x, z, c = 'plain:#c4623c') => {
  b(x + 1, 0, z + 1, 6, 6, 6, c);
  b(x + 0.5, 5, z + 0.5, 7, 2, 7, c);
  b(x + 2, 6.6, z + 2, 4, 0.6, 4, 'plain:#5a3b28');
};
const LEAF = {},
  leafBall = (k, r = 6) =>
    (LEAF[k + r] ||= vox(
      (x, y, z) => ell(x, y, z, 0, 0, 0, r, r * 1.1, r) + 1.6 * noise(x * 1.4, y * 1.4, z * 1.4),
      (x, y, z, n, q) => shadeHex(k, n[1] > 0.3 ? 1.12 : q() < 0.2 ? 0.8 : 1),
      [-r - 3, -r - 3, -r - 3],
      [r + 3, r + 4, r + 3],
      16,
      r,
    )).clone();
const CB = 'cloth:#b5654a:#c97c5e',
  TL = 'cloth:#4f8780:#5f978f';
const FURN = {
  bed(b) {
    b(0, 0, 0, 24, 18, 2, WD);
    b(0, 3, 2, 24, 4, 30, WD);
    b(1, 7, 2, 22, 4, 29, WH);
    b(0.5, 8, 12, 23, 4.5, 20, 'cloth:#d98a5b:#e9ac7a');
    b(0.5, 11, 11, 23, 2, 4, WH);
    b(3, 11, 3, 8, 3, 6, 'plain:#fffaf0');
    b(13, 11, 3, 8, 3, 6, 'plain:#fffaf0');
    for (const x of [0, 22]) b(x, 0, 30, 2, 3, 2, WK);
  },
  night(b) {
    b(0, 0, 0, 8, 9, 8, WD);
    b(1, 5, 8, 6, 3, 0.4, WL);
    b(3.4, 6, 8.2, 1.2, 1, 0.6, 'plain:#e8c35a');
    b(3, 9, 3, 2, 3, 2, 'plain:#c98d4f');
    b(1.5, 12, 1.5, 5, 4, 5, 'lit:#ffe6a6');
  },
  ward(b) {
    b(0, 0, 0, 24, 32, 8, WD);
    b(1, 2, 8, 10.7, 28, 0.5, WL);
    b(12.3, 2, 8, 10.7, 28, 0.5, WL);
    b(10.2, 14, 8.4, 1, 4, 0.6, DK);
    b(12.8, 14, 8.4, 1, 4, 0.6, DK);
    b(3, 32, 1, 9, 4, 6, SK);
  },
  sofa(b) {
    b(0, 2, 0, 32, 6, 16, TL);
    b(0, 8, 0, 32, 8, 5, TL);
    b(0, 6, 0, 4, 6, 16, 'plain:#43766f');
    b(28, 6, 0, 4, 6, 16, 'plain:#43766f');
    b(4.3, 8, 5, 11.5, 2.5, 11, 'plain:#6ba59c');
    b(16.2, 8, 5, 11.5, 2.5, 11, 'plain:#6ba59c');
    b(5, 10, 4.5, 7, 7, 3, 'cloth:#e8b53a:#f2cd69');
    for (const x of [1, 29]) b(x, 0, 13, 2, 2, 2, WK);
  },
  lowt(b) {
    b(0, 6, 0, 16, 2, 16, WD);
    for (const x of [1, 13]) for (const z of [1, 13]) b(x, 0, z, 2, 6, 2, WK);
    b(3, 8, 4, 4, 2.5, 4, 'plain:#8fb5a5');
    b(9, 8, 8, 5, 0.8, 4, 'plain:#f2ecdd');
    b(10, 8.8, 9, 3, 1, 2, 'plain:#d9532c');
  },
  tv(b) {
    b(0, 0, 0, 24, 7, 8, WD);
    b(1, 1, 8, 10, 5, 0.4, WL);
    b(13, 1, 8, 10, 5, 0.4, WL);
    b(4, 7, 3, 16, 12, 3, DK);
    b(5, 8.5, 6, 14, 9, 0.4, 'plain:#6fa0a8');
    b(8, 19, 4, 0.6, 5, 0.6, DK);
    b(14, 19, 4, 0.6, 5, 0.6, DK);
  },
  rug(b) {
    b(0, 0, 0, 32, 0.6, 24, 'plain:#f0e2c2');
    b(1.5, 0.6, 1.5, 29, 0.3, 21, 'cloth:#c9603c:#e3a15c');
  },
  lamp(b) {
    b(1.5, 0, 1.5, 5, 1, 5, DK);
    b(3.5, 1, 3.5, 1, 18, 1, DK);
    b(1, 17, 1, 6, 6, 6, 'lit:#ffe3a0');
  },
  plant(b, leaf) {
    pot(b, 0, 0);
    leaf('#5d9450', 4, 12, 4, 5);
  },
  book(b) {
    b(0, 0, 0, 24, 28, 1, WK);
    b(0, 0, 0, 1, 28, 8, WD);
    b(23, 0, 0, 1, 28, 8, WD);
    for (const y of [0, 9, 18, 27]) b(0, y, 0, 24, 1, 8, WD);
    b(1, 1, 1, 22, 7, 5, 'books:#8a5a3a');
    b(1, 10, 1, 15, 7, 5, 'books:#7a5a3a');
    b(17, 10, 2, 4, 5, 4, 'plain:#8fb5a5');
    b(1, 19, 1, 9, 6, 5, 'books:#6a5a3a');
    b(12, 19, 2, 8, 6, 4, SK);
  },
  kit(b) {
    b(0, 0, 0, 32, 13, 8, 'plank:#8fae9a');
    b(0, 13, 0, 32, 1.5, 8.5, WH);
    b(6, 14.5, 1.5, 11, 0.3, 5, MT);
    b(11, 14.5, 0.6, 1, 5, 1, MT);
    b(11, 18.6, 0.6, 1, 1, 3, MT);
    for (const x of [5, 15, 25]) b(x, 9, 8, 3, 1, 0.6, 'plain:#e8c35a');
    b(22, 14.5, 2, 3, 4, 3, 'plain:#d9532c');
    b(26, 14.5, 2, 3, 5, 3, 'plain:#f0d68a');
  },
  stove(b) {
    b(0, 0, 0, 16, 13, 8, MT);
    b(0, 13, 0, 16, 1.5, 8.5, DK);
    b(2, 3, 8, 12, 8, 0.5, DK);
    for (const x of [2, 9]) b(x, 14.5, 1.5, 5, 0.6, 5, 'plain:#2b2e35');
    b(9.5, 15, 2, 4, 4, 4, 'plain:#d9532c');
    b(9.5, 19, 2, 4, 0.8, 4, 'plain:#f2ecdd');
  },
  fridge(b) {
    b(1, 0, 0, 14, 28, 13, 'plain:#bfe0d6');
    b(1, 17, 13, 14, 11, 1, 'plain:#d2ece4');
    b(1, 1, 13, 14, 15.5, 1, 'plain:#d2ece4');
    b(3, 19, 14, 1, 6, 1, MT);
    b(3, 10, 14, 1, 5, 1, MT);
    b(8, 20, 14, 3, 3, 0.3, 'plain:#f2cd69');
    b(11, 22, 14, 2, 3, 0.3, 'plain:#e98590');
  },
  table(b) {
    b(0, 10, 0, 24, 2, 16, WL);
    for (const x of [1, 21]) for (const z of [1, 13]) b(x, 0, z, 2, 10, 2, WD);
    b(5, 12, 5, 5, 1, 5, WH);
    b(14, 12, 5, 5, 1, 5, WH);
    b(11, 12, 6, 3, 4, 3, 'plain:#5f86b5');
  },
  chair(b) {
    b(0, 6, 0, 8, 1.5, 8, WL);
    b(0, 7, 0, 8, 9, 1.2, WL);
    for (const x of [0, 6.6]) for (const z of [0, 6.6]) b(x, 0, z, 1.4, 6, 1.4, WD);
  },
  dogbed(b) {
    b(1, 0, 1, 14, 2, 14, 'plain:#8a5c48');
    b(0, 1, 0, 16, 4, 3, CB);
    b(0, 1, 3, 3, 4, 13, CB);
    b(13, 1, 3, 3, 4, 13, CB);
    b(3, 1, 13, 2, 3, 3, CB);
    b(11, 1, 13, 2, 3, 3, CB);
    b(3, 2, 3, 10, 1.5, 12, 'mine:bed:plain:#f4e6cb');
  },
  bowls(b) {
    b(0, 0, 0, 16, 0.6, 8, 'mine:tray:plain:#d9c9a0');
    for (const [x, c] of [
      [1.5, '#8a5430'],
      [9, '#7fc3d4'],
    ]) {
      b(x, 0.6, 1.5, 5.5, 2.4, 5.5, 'plain:#e3663c');
      b(x + 1, 3, 2.5, 3.5, 0.3, 3.5, 'plain:' + c);
    }
  },
  toy(b) {
    b(0, 0, 0, 16, 7, 8, WL);
    b(1, 7, 1, 14, 0.3, 6, 'plain:#6a4630');
    b(2, 7, 2, 4, 4, 4, 'plain:#d9532c');
    b(8, 7, 2, 3, 3, 4, 'plain:#7fc3d4');
    b(11, 7, 3, 3, 5, 3, 'plain:#f2cd69');
  },
  tub(b) {
    b(0, 0, 0, 32, 10, 16, WH);
    b(2, 10, 2, 28, 0.4, 12, 'plain:#8fd0d8');
    for (const [x, z] of [
      [4, 4],
      [8, 9],
      [11, 5],
      [6, 11],
      [14, 10],
    ])
      b(x, 10.4, z, 3, 2, 3, 'plain:#ffffff');
    b(28, 10, 6, 2, 5, 1, MT);
    b(26, 14, 6, 3, 1, 1, MT);
    b(20, 10.4, 6, 3, 2, 3, 'plain:#f2c94c');
  },
  toilet(b) {
    b(1, 0, 0, 6, 12, 2.5, WH);
    b(1.5, 0, 2.5, 5, 6, 5, WH);
    b(1, 6, 2.5, 6, 1, 5.5, 'plain:#e4d9bd');
  },
  sink(b) {
    b(0, 0, 0, 16, 11, 8, WL);
    b(0, 11, 0, 16, 2, 8, WH);
    b(4, 13, 2, 8, 0.3, 4, 'plain:#8fd0d8');
    b(7.5, 13, 0, 1, 4, 1, MT);
    b(2, 19, 0, 12, 10, 0.5, 'plain:#c9e6ea');
  },
  shoe(b) {
    b(0, 0, 0, 16, 9, 8, WD);
    b(1, 1, 8, 14, 3, 0.3, 'plain:#6a4630');
    b(1, 5, 8, 14, 3, 0.3, 'plain:#6a4630');
    b(2, 9, 2, 3, 2, 5, 'plain:#d9532c');
    b(6, 9, 2, 3, 2, 5, 'plain:#d9532c');
  },
  seat(b) {
    b(0, 0, 0, 32, 7, 8, WL);
    b(0, 7, 0, 32, 2, 8, 'stripe:#efe2c4:#86a857');
    b(2, 9, 0, 6, 5, 2.5, 'plain:#e8b53a');
    b(24, 9, 0, 6, 5, 2.5, 'plain:#d98a5b');
  },
  desk(b) {
    b(0, 11, 0, 24, 1.5, 16, WL);
    b(1, 0, 1, 7, 11, 14, WD);
    b(21, 0, 1, 2, 11, 2, WD);
    b(21, 0, 13, 2, 11, 2, WD);
    b(9, 12.5, 2, 9, 7, 1, DK);
    b(9.8, 13.3, 3, 7.4, 5, 0.3, 'plain:#7fc3d4');
    b(3, 12.5, 5, 4, 1, 6, 'plain:#d9532c');
    b(19, 12.5, 3, 3, 4, 3, SK);
  },
  counter(b) {
    b(0, 0, 4, 32, 14, 12, WL);
    b(0, 14, 3, 32, 1.5, 13, WK);
    b(2, 3, 16, 12, 8, 0.4, 'plank:#e0bd8a');
    b(18, 3, 16, 12, 8, 0.4, 'plank:#e0bd8a');
    b(21, 15.5, 6, 7, 5, 2, DK);
    b(4, 15.5, 6, 5, 3, 5, 'plain:#e8b53a');
    b(13, 15.5, 9, 3, 2, 3, 'plain:#c9c9c9');
  },
  bench(b) {
    b(0, 6, 0, 32, 2, 8, 'plain:#d98a5b');
    b(0, 9, 0, 32, 6, 1.5, 'plain:#d98a5b');
    for (const x of [2, 28]) b(x, 0, 1, 2, 6, 6, DK);
  },
  pen(b) {
    const f = 'bars:#7f9196';
    b(0, 0, 0, 32, 0.8, 32, 'plain:#d8d1ba');
    for (const x of [0, 31]) b(x, 0, 0, 1, 18, 31, f);
    b(0, 0, 31, 32, 18, 1, f);
    b(0, 17, 31, 32, 1, 1.2, MT);
    b(0, 17, 0, 1, 1, 31, MT);
    b(31, 17, 0, 1, 1, 31, MT);
    b(4, 0.8, 4, 14, 3, 12, 'cloth:#5f86b5:#7b9ec8');
    b(6, 3, 6, 10, 1, 8, WH);
    b(23, 0.8, 24, 5, 2.5, 5, 'plain:#d9532c');
    b(22, 11, 32.2, 7, 5, 0.4, 'plain:#f2cd69');
  },
  mat(b) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        b(
          i * 8,
          0,
          j * 8,
          8,
          0.7,
          8,
          'mine:mat:plain:' + ['#8fc0b4', '#f0d68a', '#e59f7d', '#f2ecdd'][(i + j * 3) % 4],
        );
  },
  washer(b) {
    b(1, 0, 1, 14, 15, 14, WH);
    b(3.5, 3, 15, 9, 9, 0.6, MT);
    b(5, 4.5, 15.6, 6, 6, 0.4, 'plain:#5f8fa8');
    b(3, 13, 15, 6, 1, 0.4, DK);
    b(2, 15, 3, 10, 3, 8, SK);
  },
  sacks(b) {
    b(0, 0, 1, 15, 6, 14, 'plain:#d9b98a');
    b(1, 6, 2, 14, 5, 12, 'plain:#c98d5a');
    b(4, 11, 3, 9, 5, 10, 'plain:#d9b98a');
    b(4, 1.5, 15, 7, 3, 0.3, 'plain:#b8452d');
    b(5, 7, 14, 6, 3, 0.3, 'plain:#3f8a86');
  },
  med(b) {
    b(0, 0, 0, 24, 28, 8, WH);
    b(1, 14, 8, 10.6, 13, 0.4, 'plain:#a9d3d6');
    b(12.4, 14, 8, 10.6, 13, 0.4, 'plain:#a9d3d6');
    b(1, 1, 8, 10.6, 12, 0.4, 'plain:#e2dac4');
    b(12.4, 1, 8, 10.6, 12, 0.4, 'plain:#e2dac4');
    b(5, 17, 8.4, 2, 6, 0.3, 'plain:#3f8a86');
    b(3, 19, 8.4, 6, 2, 0.3, 'plain:#3f8a86');
  },
  boxes(b) {
    b(0, 0, 1, 15, 9, 14, 'plain:#c79a66');
    b(6.5, 9, 1, 2, 0.2, 14, 'plain:#ecdcae');
    b(2, 9, 3, 10, 7, 9, 'plain:#d4aa76');
    b(6, 16, 3, 2, 0.2, 9, 'plain:#ecdcae');
  },
  exam(b) {
    b(1, 11, 1, 22, 2, 14, MT);
    b(2, 13, 2, 20, 1, 12, 'plain:#8fc0b4');
    b(9, 0, 5, 6, 11, 6, WH);
    b(6, 0, 3, 12, 1.5, 10, DK);
  },
  scale(b) {
    b(1, 0, 1, 14, 1.5, 14, MT);
    b(2, 1.5, 2, 12, 0.3, 12, 'plain:#c9d6d8');
    b(6, 1.8, 0, 4, 10, 1, DK);
    b(5, 10, 0.5, 6, 4, 1.5, 'plain:#86c08a');
  },
  xray(b) {
    b(0, 0, 0, 16, 11, 16, WH);
    b(1, 11, 2, 14, 1.5, 13, 'plain:#8fb5c8');
    b(6, 11, 0, 4, 17, 3, MT);
    b(4, 21, 3, 8, 5, 9, WH);
    b(6, 19, 5, 4, 2, 4, DK);
  },
  cage(b) {
    b(0, 0, 0, 24, 26, 14, WH);
    for (const [x, y] of [
      [1, 1],
      [12.5, 1],
      [1, 13.5],
      [12.5, 13.5],
    ]) {
      b(x, y, 14, 10.5, 11, 0.2, 'plain:#6f8c8f');
      b(x + 1, y, 14.1, 8, 3, 0.2, 'cloth:#e98590:#f0a7ae');
      b(x, y, 14.6, 10.5, 11, 0.3, 'bars:#d5dede');
    }
  },
  groom(b) {
    b(1, 12, 2, 14, 1.5, 12, 'plain:#d9738a');
    b(6.5, 0, 6.5, 3, 12, 3, MT);
    b(3, 0, 3, 10, 1.5, 10, DK);
    b(1, 13, 1, 1, 14, 1, MT);
    b(1, 26, 1, 7, 1, 1, MT);
    b(7, 21, 1, 0.8, 5, 0.8, 'plain:#e8b53a');
  },
  dryer(b) {
    b(1, 0, 1, 6, 1.5, 6, DK);
    b(3.5, 1, 3.5, 1.2, 14, 1.2, MT);
    b(1, 14, 2, 6, 6, 5, 'plain:#d9738a');
    b(2.5, 15.5, 7, 3, 3, 2, DK);
  },
  goods(b) {
    b(0, 0, 0, 32, 28, 1, WK);
    b(0, 0, 0, 1, 28, 8, WD);
    b(31, 0, 0, 1, 28, 8, WD);
    for (const y of [0, 7, 14, 21, 27]) b(0, y, 0, 32, 1, 8, WD);
    for (const y of [1, 8, 15, 22]) b(1, y, 1, 30, 5, 5.5, 'goods:#80604a');
  },
  gond(b) {
    b(0, 0, 0, 32, 2, 16, WK);
    b(0, 2, 7, 32, 17, 2, WD);
    for (const y of [2, 8.5, 15]) b(0, y, 1, 32, 1, 14, WD);
    for (const y of [3, 9.5, 16]) {
      b(1, y, 1.8, 30, 5, 5, 'goods:#80604a');
      b(1, y, 9.2, 30, 5, 5, 'goods:#70604a');
    }
  },
  freezer(b) {
    b(0, 0, 0, 24, 30, 8, 'plain:#4f8780');
    b(1.5, 4, 8, 10, 22, 0.3, 'plain:#bfe3e8');
    b(12.5, 4, 8, 10, 22, 0.3, 'plain:#bfe3e8');
    for (const y of [6, 12, 18]) b(2, y, 8.2, 20, 4, 0.2, 'goods:#bfe3e8');
    b(1, 27, 8, 22, 2.5, 0.4, 'lit:#fff0c0');
  },
  wbench(b) {
    b(0, 11, 0, 32, 2.5, 16, WD);
    for (const x of [1, 28]) for (const z of [1, 12]) b(x, 0, z, 3, 11, 3, WK);
    b(2, 4, 2, 28, 1, 12, WL);
    b(5, 13.5, 5, 14, 1.5, 4, WL);
    b(22, 13.5, 4, 2, 2, 8, DK);
    b(21, 13.5, 10, 4, 2.5, 3, 'plain:#d9532c');
    b(8, 13.5, 11, 8, 0.5, 3, 'plain:#f0d68a');
  },
  saw(b) {
    b(0, 9, 0, 24, 2, 16, MT);
    b(2, 0, 2, 20, 9, 12, 'plain:#3f6f8c');
    b(11, 11, 4, 1, 4, 7, 'plain:#e6ecec');
    b(2, 11, 3, 7, 1.5, 11, WL);
    b(15, 0, 14.5, 6, 3, 1, 'plain:#e0bd8a');
  },
  lumber(b) {
    for (const [x, y, c] of [
      [0, 0, '#d9b27a'],
      [0, 3, '#c99a62'],
      [2, 6, '#e0bd8a'],
    ]) {
      b(x, y, 0, 30 - x, 2.6, 3.6, 'plank:' + c);
      b(x + 1, y, 4, 30 - x, 2.6, 3.6, 'plank:' + c);
    }
  },
  backdrop(b) {
    b(0, 0, 1, 1, 34, 1, DK);
    b(47, 0, 1, 1, 34, 1, DK);
    b(0, 33, 1, 48, 1.5, 1.5, DK);
    b(2, 0, 1.6, 44, 33, 0.6, 'plain:#e59f7d');
    b(2, 0, 2, 44, 0.5, 6, 'plain:#e59f7d');
  },
  softbox(b) {
    b(1, 0, 1, 6, 1, 6, DK);
    b(3.5, 1, 3.5, 1, 16, 1, DK);
    b(0, 15, 2, 8, 9, 4, DK);
    b(0.7, 15.7, 6, 6.6, 7.6, 0.4, 'lit:#fff4d0');
  },
  camera(b) {
    b(3.4, 0, 3.4, 1.2, 14, 1.2, DK);
    b(1, 0, 3.5, 6, 1, 1, WK);
    b(3.5, 0, 1, 1, 1, 6, WK);
    b(1, 14, 1.5, 6, 5, 4, DK);
    b(2.5, 15, 5.5, 3, 3, 2.5, 'plain:#2b2e35');
    b(2, 19, 2, 2, 1.4, 2, 'plain:#d9532c');
  },
  stool(b) {
    b(0, 7, 0, 8, 2, 8, 'plain:#4f8780');
    for (const x of [0.5, 6]) for (const z of [0.5, 6]) b(x, 0, z, 1.5, 7, 1.5, WK);
  },
  drinks(b) {
    b(0, 0, 0, 32, 31, 8, DK);
    b(1, 4, 7.4, 30, 24, 0.7, 'lit:#e8f6f4');
    for (const y of [4.5, 10.5, 16.5, 22.5]) b(1.5, y, 8, 29, 5, 0.3, 'goods:#e8f6f4');
    for (const x of [0, 10.4, 21, 31.2]) b(x, 3, 8.3, 0.8, 26, 0.5, MT);
    b(0, 28, 8, 32, 3, 0.6, 'plain:#2f8f6b');
  },
  chill(b) {
    b(0, 0, 0, 32, 8, 8, WH);
    b(0, 8, 0, 32, 16, 2, WH);
    for (const y of [8, 13.5, 19]) b(1, y, 2, 30, 4, 4.5 - (y - 8) * 0.12, 'goods:#f2ecdd');
    b(0, 24, 0, 32, 2, 7, 'lit:#fff4d0');
    b(0, 6, 8, 32, 2, 0.4, 'plain:#f08a3c');
  },
  icebox(b) {
    b(0, 0, 0, 24, 11, 16, 'plain:#5f9fc5');
    b(1, 11, 1, 22, 1, 14, WH);
    b(2, 12, 2, 9.6, 0.4, 12, 'plain:#cfeaf2');
    b(12.4, 12, 2, 9.6, 0.4, 12, 'plain:#cfeaf2');
    b(3, 3, 16, 18, 5, 0.3, 'plain:#f2ecdd');
  },
  eatbar(b) {
    b(0, 14, 0, 32, 1.5, 8, WL);
    for (const x of [1, 29]) b(x, 0, 2, 2, 14, 4, WK);
    b(5, 15.5, 2, 4, 4, 4, 'plain:#d9532c');
    b(5.5, 19.5, 2.5, 3, 0.4, 3, 'plain:#f2ecdd');
    b(20, 15.5, 3, 6, 1, 3, 'plain:#2f8f6b');
  },
  coffee(b) {
    b(0, 0, 0, 16, 13, 8, WD);
    b(1, 13, 1, 8, 9, 6, DK);
    b(2, 16, 7, 6, 3, 0.4, 'plain:#c9d6d8');
    b(11, 13, 2, 3, 6, 3, WH);
    b(10.5, 19, 1.5, 4, 0.6, 4, WK);
  },
  atm(b) {
    b(0, 0, 0, 8, 24, 8, BLU);
    b(1, 14, 8, 6, 5, 0.3, 'lit:#bfe3e8');
    b(1, 10, 8, 6, 1.5, 1, MT);
  },
  bar(b) {
    b(0, 0, 3, 32, 15, 13, 'plank:#c99a62');
    b(0, 15, 2, 32, 1.5, 14, WK);
    b(2, 16.5, 5, 10, 9, 7, MT);
    b(3, 18, 12, 8, 4, 0.5, DK);
    b(15, 16.5, 6, 3, 7, 3, 'plain:#8fc0b4');
    b(20, 16.5, 9, 3, 2.5, 3, WH);
    b(25, 16.5, 9, 3, 2.5, 3, WH);
  },
  cake(b) {
    b(0, 0, 0, 24, 9, 8, WL);
    b(0, 9, 0, 24, 11, 1, WH);
    b(0, 20, 0, 24, 1, 8, WL);
    b(0, 9, 7.6, 0.6, 11, 0.4, MT);
    b(23.4, 9, 7.6, 0.6, 11, 0.4, MT);
    for (const [x, c] of [
      [2, '#e98590'],
      [8, '#f2cd69'],
      [14, '#a8703f'],
      [19, '#f2ecdd'],
    ]) {
      b(x, 9, 2, 4, 3, 4, 'plain:' + c);
      b(x, 14.5, 2, 4, 2.5, 4, 'plain:' + c);
    }
    b(0, 14, 1, 24, 0.5, 6, MT);
  },
  ctable(b) {
    b(1, 11, 1, 14, 1.2, 14, WH);
    b(7, 1, 7, 2, 10, 2, DK);
    b(4, 0, 4, 8, 1, 8, DK);
    b(4, 12.2, 4, 3, 2.5, 3, TEAL);
    b(9, 12.2, 8, 5, 0.6, 5, 'plain:#e8c39a');
  },
  leash(b) {
    b(0, 14, 0, 16, 3, 1, WD);
    for (const [x, c] of [
      [2, '#d9532c'],
      [6, '#3f8a86'],
      [10, '#e8b53a'],
      [13.5, '#5f86b5'],
    ]) {
      b(x, 13, 1, 0.8, 2, 1.5, MT);
      b(x, 4, 1.4, 0.8, 9, 0.6, 'plain:' + c);
    }
    b(1, 0, 0, 14, 3, 7, WL);
  },
};
// Facility equipment, one model per catalog entry.
const RB = 'plain:#2b2e35',
  GL = 'plain:#8fd0d8',
  CR = 'plain:#f2ecdd',
  BR = 'bars:#8fa3a8';
Object.assign(FURN, {
  kennel(b) {
    for (const x of [0, 23]) b(x, 0, 0, 1, 22, 32, WH);
    b(0, 0, 0, 24, 22, 1, WH);
    b(1, 0, 1, 22, 1, 30, 'tile:#b7c4c0');
    b(1, 0, 14, 7, 22, 1, WH);
    b(16, 0, 14, 7, 22, 1, WH);
    b(8, 16, 14, 8, 6, 1, WH);
    b(3, 1, 2, 14, 2, 10, 'cloth:#5f86b5:#7b9ec8');
    b(1, 0, 31, 22, 20, 0.6, BR);
    b(0, 20, 31, 24, 1.4, 1, MT);
    b(12, 1, 30.6, 1, 19, 1.2, MT);
    b(17, 1, 24, 4, 2, 4, RED);
    b(3, 13, 32, 5, 4, 0.3, YEL);
  },
  trench(b) {
    b(0, 0, 2, 32, 0.3, 4, DK);
    for (let i = 0; i < 16; i++) b(i * 2, 0.3, 2.4, 1, 0.2, 3.2, MT);
  },
  board(b) {
    b(0, 12, 0, 24, 18, 1, WD);
    b(1, 13, 1, 22, 16, 0.4, 'plain:#d9b27a');
    for (const [x, y, c] of [
      [2, 21, CR],
      [8, 22, YEL],
      [14, 21, CR],
      [3, 14, 'plain:#8fb5a5'],
      [9, 14, CR],
      [16, 14, 'plain:#e98590'],
    ]) {
      b(x, y, 1.4, 5, 6, 0.3, c);
      b(x + 1, y + 2.5, 1.7, 3, 2.5, 0.2, WK);
    }
  },
  carrier(b) {
    b(0, 0, 2, 15, 10, 12, TEAL);
    b(1, 1.5, 14, 13, 7, 0.3, BR);
    b(5, 10, 7, 5, 1.5, 2, DK);
    b(2, 11.5, 3, 12, 8, 10, CR);
    b(3, 12.5, 13, 10, 6, 0.3, BR);
    b(6, 19.5, 7, 4, 1.5, 2, DK);
  },
  surg(b) {
    b(13, 0, 5, 6, 11, 6, WH);
    b(1, 11, 1, 30, 2, 14, MT);
    b(2, 13, 2, 28, 1, 12, TEAL);
    b(4, 14, 4, 7, 1, 8, CR);
    b(15, 14, 13.5, 0.8, 14, 0.8, MT);
    b(15, 27, 5, 1, 1, 9, MT);
    b(11, 24, 3, 9, 3, 8, WH);
    b(12, 23.6, 4, 7, 0.5, 6, 'lit:#fff8dc');
  },
  lab(b) {
    b(0, 0, 0, 32, 13, 8, WH);
    b(0, 13, 0, 32, 1.2, 8.5, 'plain:#8fa3a8');
    b(3, 14.2, 2, 4, 1, 5, DK);
    b(4.2, 15, 2.4, 1.6, 6, 1.6, WH);
    b(4.4, 19, 3, 1.4, 3, 3.4, DK);
    b(11, 14.2, 1.5, 7, 5, 5, CR);
    b(13, 19.2, 3, 3, 0.6, 3, TEAL);
    for (let i = 0; i < 4; i++)
      b(21 + i * 2, 14.2, 3, 1.2, 4, 1.2, ['plain:#d9532c', 'plain:#e8b53a', 'plain:#8fc0b4', 'plain:#5f86b5'][i]);
    b(0, 24, 0, 32, 1, 5, WH);
    b(3, 25, 1, 26, 4, 3, 'goods:#e8f6f4');
  },
  monitor(b) {
    b(1, 0, 1, 6, 1, 6, DK);
    b(3.5, 1, 3.5, 1, 14, 1, MT);
    b(0, 15, 2, 8, 7, 4, DK);
    b(0.8, 16, 6, 6.4, 5, 0.3, 'lit:#12332e');
    b(1.4, 18, 6.3, 5, 0.6, 0.2, 'lit:#7fe0a0');
    b(3, 17, 6.3, 0.6, 3, 0.2, 'lit:#7fe0a0');
  },
  dtub(b) {
    for (const x of [1, 20]) for (const z of [1, 12]) b(x, 0, z, 2, 12, 2, MT);
    b(0, 10, 0, 24, 9, 1, MT);
    b(0, 10, 15, 24, 6, 1, MT);
    b(0, 10, 0, 1, 9, 16, MT);
    b(23, 10, 0, 1, 6, 16, MT);
    b(0, 10, 0, 24, 1.5, 16, MT);
    b(1, 11.5, 1, 22, 0.5, 14, GL);
    b(4, 12, 5, 4, 1.5, 4, 'plain:#ffffff');
    b(9, 12, 7, 5, 1, 4, 'plain:#ffffff');
    b(17, 19, 0.4, 1, 8, 1, DK);
    b(15, 26, 0.4, 3, 1.5, 5, DK);
    b(3, 19, 0, 8, 1, 3, CR);
    b(4, 20, 0.5, 2, 4, 2, YEL);
    b(7, 20, 0.5, 2, 4, 2, TEAL);
  },
  dbox(b) {
    b(0, 0, 0, 16, 4, 16, WH);
    b(0, 4, 0, 16, 18, 1, WH);
    b(0, 4, 0, 1, 18, 16, WH);
    b(15, 4, 0, 1, 18, 16, WH);
    b(0, 22, 0, 16, 4, 16, 'plain:#d9738a');
    b(1, 4, 15.4, 14, 18, 0.3, 'pane:#e6f4f4');
    b(7.4, 4, 15.5, 1.2, 18, 0.5, MT);
    b(3, 23, 16, 6, 2, 0.3, 'lit:#ffe6a6');
  },
  vanity(b) {
    b(0, 9, 0, 24, 1.5, 8, WL);
    b(1, 0, 1, 5, 9, 6, WD);
    b(18, 0, 1, 5, 9, 6, WD);
    b(2, 12, 0, 20, 15, 0.8, WD);
    b(3, 13, 0.8, 18, 13, 0.3, 'plain:#c9e6ea');
    for (let i = 0; i < 5; i++) b(3 + i * 4.2, 27.2, 0.6, 1.4, 1.4, 1.4, 'lit:#ffe6a6');
    b(5, 10.5, 3, 2, 4, 2, RED);
    b(9, 10.5, 4, 5, 1, 2, WK);
    b(17, 10.5, 3, 3, 3, 3, 'plain:#e98590');
  },
  rackc(b) {
    for (const x of [0, 30.5]) b(x, 0, 3, 1.5, 25, 1.5, MT);
    b(0, 0, 1, 2, 1, 6, MT);
    b(30, 0, 1, 2, 1, 6, MT);
    b(0, 24, 3.3, 32, 1, 1, MT);
    for (const [i, c] of [
      RED,
      'stripe:#f2ecdd:#5f86b5',
      TEAL,
      YEL,
      'cloth:#d98a5b:#e9ac7a',
      'plain:#c97b8d',
      CR,
    ].entries())
      b(3 + i * 3.9, 12 + (i % 3), 1, 2.8, 11 - (i % 3), 6, c);
  },
  print(b) {
    b(0, 0, 0, 24, 12, 8, DK);
    b(1, 12, 1, 12, 8, 6.5, 'plain:#c9c9c9');
    b(3, 14, 7.5, 8, 3, 0.4, RB);
    b(3, 12.5, 7.5, 8, 0.4, 3, CR);
    b(16, 12, 2, 5, 9, 1, RB);
    b(16.5, 13, 3, 4, 7, 0.3, 'lit:#bfe3e8');
  },
  frames(b) {
    b(0, 10, 0, 32, 20, 0.6, 'plain:#e6dcc8');
    for (const [x, y, w, h, c] of [
      [1, 20, 8, 8, '#e8b53a'],
      [11, 21, 6, 7, '#8fb5a5'],
      [19, 19, 11, 9, '#d98a5b'],
      [2, 12, 6, 6, '#5f86b5'],
      [10, 11, 8, 8, '#e98590'],
      [20, 11, 6, 6, '#86a857'],
    ]) {
      b(x, y, 0.6, w, h, 0.8, WK);
      b(x + 1, y + 1, 1.4, w - 2, h - 2, 0.2, 'plain:' + c);
      b(x + w / 2 - 1.2, y + 1.4, 1.6, 2.4, h * 0.45, 0.2, CR);
    }
    b(0, 0, 0, 32, 8, 6, WL);
  },
  tools(b) {
    b(0, 10, 0, 32, 20, 1, WL);
    b(0, 0, 0, 32, 10, 8, WD);
    for (const [x, y, w, h, c] of [
      [2, 20, 1, 8, WK],
      [1, 26, 3, 2, MT],
      [7, 18, 1.4, 10, MT],
      [11, 22, 6, 1, RED],
      [11, 18, 1, 5, MT],
      [19, 17, 2, 11, YEL],
      [23, 23, 7, 4, MT],
      [23, 17, 3, 4, RED],
      [28, 16, 1, 6, DK],
    ])
      b(x, y, 1, w, h, 0.8, c);
    for (let i = 0; i < 3; i++) b(1 + i * 10.4, 2, 8, 9.4, 6, 0.4, 'plank:#e0bd8a');
  },
  planer(b) {
    b(1, 0, 2, 22, 10, 12, 'plain:#3f7a5b');
    b(0, 10, 1, 24, 1.5, 14, MT);
    b(8, 11.5, 0, 8, 8, 16, 'plain:#3f7a5b');
    b(1, 11.5, 5, 7, 1.2, 6, WL);
    b(16, 11.5, 5, 7, 0.8, 6, 'plank:#e0bd8a');
    b(10, 17, 16, 4, 2, 0.4, RED);
  },
  dust(b) {
    b(1, 0, 1, 14, 2, 14, DK);
    b(3, 2, 3, 10, 11, 10, CR);
    b(2, 13, 2, 12, 4, 12, 'plain:#3f7a5b');
    b(3, 17, 3, 10, 12, 10, 'cloth:#d9d3c2:#c9c2ae');
    b(5, 14, 14, 3, 3, 2, MT);
  },
  band(b) {
    b(3, 0, 3, 10, 9, 10, 'plain:#3f6f8c');
    b(0, 9, 0, 16, 1.5, 16, MT);
    b(10, 10.5, 5, 3, 14, 5, 'plain:#3f6f8c');
    b(1, 21, 4, 12, 8, 7, 'plain:#3f6f8c');
    b(4, 10.5, 7, 0.6, 11, 1, WH);
    b(1, 10.5, 8, 6, 1.2, 5, WL);
  },
  finish(b) {
    b(0, 9, 0, 24, 1.5, 16, WD);
    for (const x of [1, 21]) for (const z of [1, 13]) b(x, 0, z, 2, 9, 2, WK);
    b(2, 10.5, 2, 20, 0.3, 12, CR);
    b(3, 10.8, 4, 8, 5, 5, WL);
    b(3, 15.8, 4, 8, 1, 5, RED);
    for (const [x, c] of [
      [14, TEAL],
      [18, YEL],
    ]) {
      b(x, 10.8, 4, 3, 3.5, 3, MT);
      b(x + 0.3, 14.3, 4.3, 2.4, 0.3, 2.4, c);
    }
    b(14, 10.8, 10, 6, 0.8, 1, WK);
  },
  rackp(b) {
    for (const x of [0, 23]) b(x, 0, 0, 1, 24, 8, MT);
    for (let i = 0; i < 6; i++) {
      b(1, 3 + i * 4, 0, 22, 0.5, 8, MT);
      b(3 + (i % 2) * 3, 3.5 + i * 4, 1, 14, 1, 6, ['plank:#d9b27a', RED, TEAL][i % 3]);
    }
  },
  vent(b) {
    b(0, 0, 0, 16, 22, 4, MT);
    b(2, 8, 4, 12, 12, 0.6, DK);
    b(3, 9, 4.6, 10, 10, 0.3, BR);
    b(6.5, 12.5, 5, 3, 3, 0.6, YEL);
  },
  bins(b) {
    for (const [x, c] of [
      [0, '#efe3c0'],
      [8, '#8a4a34'],
      [16, '#d9b04a'],
    ]) {
      b(x, 0, 0, 7.6, 8, 8, WD);
      b(x + 0.8, 8, 0.8, 6, 0.4, 6.4, 'dirt:' + c);
      b(x + 4, 8.4, 3, 1.4, 1.4, 3, WL);
    }
  },
  jang(b) {
    b(0, 0, 0, 24, 30, 8, 'plain:#7a3f2c');
    for (const x of [1, 12.3]) {
      b(x, 2, 8, 10.7, 12, 0.4, 'plain:#8f4c34');
      b(x, 15, 8, 10.7, 13, 0.4, 'plain:#8f4c34');
    }
    for (const y of [7, 20]) b(10.5, y, 8.4, 3, 3, 0.4, YEL);
  },
  ondol(b) {
    b(0, 0, 0, 32, 1.2, 24, 'plain:#e98590');
    b(1.5, 1.2, 1.5, 29, 0.6, 21, 'cloth:#f2ecdd:#f0c7cb');
    b(3, 1.8, 3, 9, 2.5, 5, TEAL);
  },
  mass(b) {
    b(1, 0, 2, 14, 7, 13, RB);
    b(3, 7, 4, 10, 2, 10, 'plain:#7a3f2c');
    b(2, 6, 1, 12, 17, 4, 'plain:#7a3f2c');
    b(0, 5, 3, 3, 7, 11, RB);
    b(13, 5, 3, 3, 7, 11, RB);
    b(5, 19, 5, 6, 3, 1, RB);
  },
  boiler(b) {
    b(1, 6, 0, 12, 20, 6, CR);
    b(4, 18, 6, 6, 3, 0.3, RB);
    b(5, 19, 6.3, 2, 1, 0.2, 'lit:#7fe0a0');
    for (const x of [3, 6, 9]) b(x, 0, 2, 1, 6, 1, 'plain:#c97c5e');
    b(5, 26, 2, 3, 14, 3, MT);
  },
  shower(b) {
    b(0, 0, 0, 16, 1.5, 16, WH);
    b(0, 1.5, 0, 16, 27, 0.6, 'tile:#a9cbd6');
    b(0, 1.5, 0, 0.6, 27, 16, 'tile:#a9cbd6');
    b(15.4, 1.5, 0, 0.4, 24, 16, 'pane:#e6f4f4');
    b(7, 24, 0.6, 1, 1, 5, MT);
    b(6, 23, 4, 3, 1, 3, MT);
    b(7.4, 12, 0.6, 1.4, 3, 1, MT);
  },
  netp(b) {
    b(0, 0, 0, 22, 5, 15, 'lattice:#3f8a86:#8fc0b4');
    b(3, 5, 2, 15, 4, 10, 'lattice:#3f8a86:#8fc0b4');
    b(6, 9, 4, 8, 2, 6, 'lattice:#3f8a86:#8fc0b4');
    for (let i = 0; i < 7; i++) b(1 + i * 3, 5 + (i % 3) * 2, 1 + ((i * 5) % 12), 2.4, 2.4, 2.4, RED);
  },
  waders(b) {
    b(0, 25, 0, 16, 2, 1, WD);
    for (const [x, c] of [
      [1, '#3f6f8c'],
      [9, '#e8b53a'],
    ]) {
      b(x, 13, 1, 6, 12, 2, 'plain:' + c);
      b(x, 4, 1, 2.6, 9, 2.4, 'plain:' + c);
      b(x + 3.4, 4, 1, 2.6, 9, 2.4, 'plain:' + c);
    }
    b(1, 0, 2, 3, 4, 5, DK);
    b(5, 0, 2, 3, 4, 5, DK);
    b(10, 0, 2, 3, 4, 5, RED);
  },
  fishbox(b) {
    b(0, 0, 1, 16, 5, 14, WH);
    b(1, 4, 2, 14, 1.4, 12, 'plain:#e6f4f7');
    for (let i = 0; i < 5; i++) {
      b(1.6 + i * 2.7, 5.4, 3, 1.8, 1.2, 8, i % 2 ? 'plain:#8fa9b8' : 'plain:#c9d6d8');
      b(1.6 + i * 2.7, 5.4, 11, 1.8, 1, 1.6, 'plain:#5f7a8c');
    }
  },
  hscale(b) {
    b(0, 0, 0, 8, 9, 8, WL);
    b(1, 9, 2, 6, 2, 4, TEAL);
    b(3.5, 11, 3.5, 1, 3, 1, MT);
    b(0, 14, 0, 8, 1, 8, MT);
    b(1.5, 15, 3, 5, 6, 2, CR);
    b(3.8, 17, 5, 0.5, 3, 0.2, RED);
  },
  sdesk(b) {
    b(1, 9, 8, 14, 1.2, 7, WL);
    for (const x of [1.5, 13]) b(x, 0, 9, 1.2, 9, 5, MT);
    b(3, 10.2, 10, 5, 0.6, 4, TEAL);
    b(9, 10.2, 11, 3, 0.3, 3, CR);
    b(4, 5.5, 1, 8, 1.2, 6, WD);
    b(4, 6.7, 0, 8, 7, 1, WD);
    for (const x of [4, 10.8]) b(x, 0, 1.5, 1.2, 5.5, 5, MT);
  },
  black(b) {
    b(0, 12, 0, 48, 18, 1, WL);
    b(1.5, 13.5, 1, 45, 15, 0.3, 'plain:#2f5a48');
    for (const [x, y, w] of [
      [5, 24, 12],
      [5, 21, 18],
      [5, 18, 9],
      [30, 20, 10],
    ])
      b(x, y, 1.4, w, 0.8, 0.2, CR);
    b(32, 22, 1.4, 6, 4, 0.2, YEL);
    b(0, 11, 0, 48, 1, 3, WD);
    b(0, 0, 0, 48, 8, 6, WL);
    b(3, 8, 1, 7, 4, 4, 'books:#8a5a3a');
  },
  podium(b) {
    b(1, 0, 1, 14, 13, 6, WL);
    b(0, 13, 0, 16, 1.2, 8, WD);
    b(4, 14.2, 2, 7, 0.8, 4, CR);
    b(5, 4, 7, 6, 5, 0.3, YEL);
  },
  organ(b) {
    b(0, 0, 0, 24, 13, 7, WD);
    b(0, 13, 0, 24, 6, 3, WK);
    b(1, 11, 7, 22, 1.4, 2.5, CR);
    for (let i = 0; i < 9; i++) b(2 + i * 2.4, 12.4, 7, 1, 0.5, 1.4, RB);
    b(8, 19.5, 1, 8, 4, 0.4, CR);
    b(8, 0, 7, 3, 1.4, 2, DK);
    b(13, 0, 7, 3, 1.4, 2, DK);
  },
  lockers(b) {
    b(0, 0, 0, 32, 17, 7, WL);
    for (let i = 0; i < 4; i++)
      for (const y of [1, 9]) {
        b(
          1 + i * 7.8,
          y,
          7,
          6.6,
          7,
          0.4,
          ['plain:#8fb5a5', YEL, 'plain:#e59f7d', 'plain:#8fa9c8'][(i + (y > 1 ? 1 : 0)) % 4],
        );
        b(6 + i * 7.8, y + 3, 7.4, 0.8, 1.6, 0.3, DK);
      }
    b(3, 17, 1, 5, 4, 5, SK);
    b(20, 17, 2, 6, 5, 3, 'books:#8a5a3a');
  },
  tank(b) {
    b(0, 0, 0, 32, 8, 15, TEAL);
    b(0, 8, 0, 32, 10, 15, GL);
    b(0, 17.5, 0, 32, 1, 15.4, MT);
    for (const x of [0, 15.5, 31]) b(x, 8, 14.8, 1, 10, 0.8, MT);
    for (const [x, y, c] of [
      [3, 11, '#d9738a'],
      [9, 14, '#5f7a8c'],
      [18, 10, '#e8a03c'],
      [24, 13, '#5f7a8c'],
    ]) {
      b(x, y, 15, 4, 2, 0.4, 'plain:' + c);
      b(x - 1, y + 0.4, 15, 1, 1.2, 0.4, 'plain:' + c);
    }
    b(4, 18.5, 3, 2, 6, 2, MT);
    b(4, 24, 3, 12, 1, 1, MT);
    b(14, 21, 14, 9, 5, 0.4, YEL);
  },
  icest(b) {
    b(0, 0, 0, 32, 9, 15, WH);
    b(0, 9, 0, 32, 2, 16, 'plain:#e6f4f7');
    for (let i = 0; i < 9; i++) {
      const c = ['#8fa9b8', '#e39a86', '#c9d6d8'][i % 3];
      b(1.5 + i * 3.4, 11, 3, 2.2, 1.4, 8, 'plain:' + c);
      b(1.5 + i * 3.4, 11, 11, 2.2, 1, 1.6, 'plain:' + css2(shade(c, 0.75)));
    }
    b(5, 11, 13.6, 4, 4, 0.4, YEL);
    b(21, 11, 13.6, 4, 4, 0.4, YEL);
    b(0, 3, 15, 32, 3, 0.3, 'stripe:#f2ecdd:#5f86b5');
  },
  cold(b) {
    b(0, 0, 0, 32, 32, 15, 'plain:#dfe9ea');
    for (const x of [1, 16.5]) {
      b(x, 1, 15, 14.5, 29, 0.8, MT);
      b(x + (x > 2 ? 1 : 12), 13, 15.8, 1.2, 6, 1, DK);
    }
    b(12, 28, 16, 8, 3, 0.3, 'lit:#bfe3e8');
    b(4, 32, 3, 10, 5, 8, MT);
  },
  icem(b) {
    b(0, 0, 0, 16, 16, 15, MT);
    b(1, 16, 0, 14, 10, 13, CR);
    b(1, 9, 15, 14, 6, 0.5, DK);
    b(2, 8, 14, 12, 3, 1.5, 'plain:#e6f4f7');
    b(4, 20, 13, 8, 2, 0.3, TEAL);
  },
  mail(b) {
    b(0, 9, 0, 24, 20, 5, MT);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        b(0.8 + i * 5.8, 10 + j * 4.8, 5, 5, 4.2, 0.3, 'plain:#c9d6d8');
        b(1.6 + i * 5.8, 12.8 + j * 4.8, 5.3, 3.4, 0.6, 0.2, DK);
      }
    b(7, 15, 5.5, 3, 2, 0.3, CR);
    b(0, 0, 0, 24, 3, 6, CC);
  },
  elev(b) {
    b(0, 0, 0, 24, 38, 6, CC);
    b(4, 0, 6, 16, 31, 0.6, DK);
    b(5, 0, 6.6, 6.8, 30, 0.4, MT);
    b(12.2, 0, 6.6, 6.8, 30, 0.4, MT);
    b(9, 32, 6.6, 6, 3, 0.3, RB);
    b(10, 32.6, 6.9, 1.4, 1.8, 0.2, 'lit:#ffb04a');
    b(21, 14, 6, 2, 5, 0.5, WH);
    b(21.5, 16, 6.5, 1, 1, 0.2, 'lit:#ffb04a');
  },
  stair(b) {
    for (let i = 0; i < 9; i++) b(0, 0, 0, 16, 3 + (8 - i) * 3, 4.4 * (i + 1), CC);
    for (let i = 0; i < 5; i++) b(14.6, 27 - i * 6, 3 + i * 8, 0.8, 11, 0.8, MT);
    b(0, 27, 0, 16, 0.6, 4.4, 'plain:#e8b53a');
  },
  oven(b) {
    b(0, 0, 0, 16, 26, 14, MT);
    for (const y of [4, 14]) {
      b(1.5, y, 14, 13, 8, 0.5, DK);
      b(3, y + 1.5, 14.5, 10, 4.5, 0.3, 'lit:#ffb04a');
      b(3, y + 7, 14.6, 10, 0.8, 1, WH);
    }
    b(3, 23.5, 14, 10, 1.5, 0.3, RED);
    b(3, 26, 2, 9, 3, 8, 'plain:#e0b070');
  },
  flower(b, leaf) {
    for (const [x, z, c, h] of [
      [0, 0, '#e98590', 10],
      [8.5, 0, '#f2cd69', 12],
      [0, 8.5, '#b79ad6', 8],
      [8.5, 8.5, '#fff6e0', 7],
    ]) {
      b(x, 0, z, 7, 6, 7, MT);
      b(x + 1, 6, z + 1, 5, h - 5, 5, 'plain:#5d9450');
      for (let i = 0; i < 5; i++) b(x + ((i * 3) % 5), h + (i % 2), z + ((i * 2) % 5), 2.6, 2.6, 2.6, 'plain:' + c);
    }
  },
  sew(b) {
    b(0, 9, 0, 16, 1.4, 8, WL);
    for (const x of [1, 13.4]) b(x, 0, 1, 1.4, 9, 6, DK);
    b(3, 10.4, 2, 10, 1.4, 4, CR);
    b(10, 11.8, 2.4, 3, 5, 3, CR);
    b(4, 15, 2.6, 9, 2.4, 2.6, CR);
    b(4, 11.8, 3, 1.2, 3.4, 1.4, MT);
    b(13, 14, 3, 1, 2, 2, DK);
    b(1, 10.4, 4, 5, 0.5, 4, 'cloth:#d98a5b:#e9ac7a');
  },
  press(b) {
    b(0, 11, 0, 22, 1.6, 7, 'cloth:#c9d6d8:#b4c6ca');
    b(3, 0, 2, 1.2, 11, 1.2, MT);
    b(17, 0, 4, 1.2, 11, 1.2, MT);
    b(15, 12.6, 2, 5, 2, 3, RED);
    b(16, 14.6, 3, 3, 1.4, 1, DK);
    b(3, 12.6, 1, 8, 1, 5, CR);
    b(22, 0, 1, 2, 22, 2, MT);
  },
  pound(b) {
    for (const z of [2, 19]) {
      b(8, 0, z, 3, 11, 2, WK);
      b(8, 0, z + 8, 3, 11, 2, WK);
      b(8, 9, z, 3, 2, 10, WK);
      const u = z > 9 ? 5 : 0;
      b(1, 8 + u, z + 3.5, 12, 3, 3, WD);
      b(12, 10, z + 3.5, 14, 3, 3, WD);
      b(24, 9 - u * 0.6, z + 3.5, 15, 3, 3, WD);
      b(1, 2 + u, z + 3.5, 3, 8, 3, WK);
      b(0, 0, z + 1, 6, 3, 8, 'stone:#a39b8b');
      b(1, 3, z + 2.5, 4, 0.4, 5, 'plain:#efe3c0');
    }
  },
  shaft(b) {
    b(5, 8, 0, 6, 6, 32, WD);
    b(4, 7, 2, 8, 8, 1.4, MT);
    b(4, 7, 28, 8, 8, 1.4, MT);
    b(0, 10, 5, 16, 2.4, 3, WK);
    b(6.8, 3, 22, 2.4, 16, 3, WK);
    for (const z of [0, 29.5]) {
      b(3, 0, z, 10, 7, 2.5, 'stone:#a39b8b');
    }
  },
  sieve(b) {
    b(0, 0, 0, 8, 3, 8, WL);
    b(0.8, 3, 0.8, 6.4, 0.4, 6.4, 'plain:#efe3c0');
    b(1, 3.6, 1, 6, 2.4, 6, WD);
    b(1.6, 6, 1.6, 4.8, 0.3, 4.8, 'lattice:#e0c88f:#b98552');
  },
  cooler(b) {
    b(0, 0, 0, 48, 34, 6, DK);
    b(1, 3, 5.6, 46, 27, 0.6, 'lit:#e8f6f4');
    for (const y of [3.5, 9, 14.5, 20, 25]) b(1.5, y, 6.2, 45, 4.4, 0.4, 'goods:#e8f6f4');
    for (let i = 0; i <= 4; i++) b(i * 11.75, 2, 6.6, 1, 29, 0.8, MT);
    for (let i = 0; i < 4; i++) b(10 + i * 11.75, 14, 7.4, 0.7, 6, 0.6, WH);
    b(0, 31, 6, 48, 3, 1.2, 'lit:#7fd0c0');
  },
  hot(b) {
    b(0, 0, 0, 16, 13, 8, WL);
    b(1, 13, 1, 8, 5, 6, DK);
    b(1.6, 14, 7, 5, 3, 0.3, RB);
    b(11, 13, 2, 4, 8, 4, MT);
    b(12, 14, 6, 2, 1.4, 1.4, RED);
    b(1, 18, 2, 3, 4, 3, RED);
    b(5, 18, 2, 3, 4, 3, YEL);
  },
  hurdle(b) {
    for (const x of [0, 22]) {
      b(x, 0, 2, 2, 13, 2, WH);
      b(x - 0.0, 0, 0, 2, 1, 7, WH);
    }
    for (const [y, c] of [
      [5, RED],
      [9.5, YEL],
    ])
      for (let i = 0; i < 5; i++) b(2 + i * 4, y, 2.6, 4, 1.4, 1, i % 2 ? WH : c);
  },
  tunnel(b) {
    for (let i = 0; i < 10; i++) {
      const c = 'mine:tunnel:' + (i % 2 ? BLU : YEL);
      b(i * 4, 0, 1, 4, 10, 2.4, c);
      b(i * 4, 0, 12.6, 4, 10, 2.4, c);
      b(i * 4, 9, 2.6, 4, 3.4, 10.8, c);
    }
  },
  pool(b) {
    b(0, 0, 0, 24, 6, 3, BLU);
    b(0, 0, 21, 24, 6, 3, BLU);
    b(0, 0, 3, 3, 6, 18, BLU);
    b(21, 0, 3, 3, 6, 18, BLU);
    for (let i = 0; i < 25; i++)
      b(
        3.2 + (i % 5) * 3.6,
        1 + ((i * 7) % 3),
        3.2 + ((i / 5) | 0) * 3.6,
        3.2,
        3,
        3.2,
        [RED, YEL, TEAL, CR, 'plain:#e98590'][(i * 3) % 5],
      );
  },
  wstair(b) {
    for (let i = 0; i < 10; i++) b(0, 0, 36 - i * 4, 16, 4 + i * 4, 4, WL, 'floor:#d9b483');
    for (let i = 0; i < 10; i += 3) b(0, 4 + i * 4, 37 - i * 4, 1, 14, 1, WK);
  },
  well(b) {
    b(0, 0, 0, 16, 0.6, 40, 'plain:#2a2320');
    for (let i = 0; i < 6; i++) b(1, 0.3 + i * 0.35, 36 - i * 6 - 1, 14, 0.7, 4, WL);
    for (const x of [0, 15]) {
      for (let z = 0; z < 40; z += 8) b(x, 0, z, 1, 13, 1, WH);
      b(x, 13, 0, 1, 1.5, 40, WH);
    }
    b(0, 0, 39, 16, 13, 1, 'bars:#f2ecdd');
  },
  steps(b) {
    b(0, 0, 0, 16, 12, 6, YEL);
    b(0, 0, 6, 8, 8, 4, TEAL);
    b(0, 0, 10, 8, 4, 5, RED);
    b(8, 9, 6, 8, 2, 2.5, WL);
    b(8, 6, 8.5, 8, 2, 2.5, WL);
    b(8, 3, 11, 8, 2, 2.5, WL);
    b(8, 0, 13.5, 8, 2, 2.5, WL);
    b(0, 12, 0, 16, 5, 1, WH);
  },
  cctv(b) {
    b(0, 0, 0, 16, 11, 8, WL);
    b(0, 14, 1, 16, 11, 1, RB);
    for (const [x, y, c] of [
      [0.7, 20, '#8fc0b4'],
      [8.2, 20, '#e0b88a'],
      [0.7, 14.6, '#a9cbd6'],
      [8.2, 14.6, '#d3a46c'],
    ]) {
      b(x, y, 2, 7, 4.8, 0.3, 'lit:' + c);
      b(x + 2.5, y + 0.8, 2.3, 2.4, 1.8, 0.2, RB);
    }
    b(7, 11, 2, 2, 3, 1, DK);
    b(4, 11, 5, 8, 0.6, 2, DK);
  },
});
// under: places [x, z, w, d] on its top that hold something else, so what usually lies there is left out
function furnish(k, cat, [t, x, z, r], y = 0, under = []) {
  const [w, d, , , top] = cat[t];
  k.at(x, y, z, r, w, d);
  FURN[t](
    (X, Y, Z, A, B, C, tx) => {
      const f = [X / 16, Z / 16, A / 16, C / 16];
      if (Y >= top && under.some((u) => Plan.lap(Plan.spin(r, w, d, f), u))) return;
      k.box(f[0], Y / 16, f[1], f[2], B / 16, f[3], k.own ? tx : tx.replace(/^mine:\w+:/, ''));
    },
    (c, X, Y, Z, R) => {
      const [a, b] = Plan.spin(r, w, d, [X / 16, Z / 16, 0, 0]);
      k.add(leafBall(c, R), x + a, y + Y / 16, z + b);
    },
  );
  k.at(0, 0, 0);
}
// one piece among the others of its floor, with what stands on it or what it stands on
function place(k, cat, items, i, X = 0, Y = 0, Z = 0) {
  furnish(
    k,
    cat,
    [i[0], X + i[1], Z + i[2], i[3]],
    Y + Plan.lift(cat, items, i),
    Plan.riders(cat, items, i).map((o) => {
      const f = Plan.foot(cat, o);
      return [f[0] - i[1], f[1] - i[2], f[2], f[3]];
    }),
  );
}
// Dollhouse cutaway: back walls full height, inner walls waist high, near walls as a low kerb.
function interior(W, id, s = 1) {
  const k = new Kit(),
    int = Plan.stage(W.interiors[id], s),
    [iw, ih] = Plan.size(int),
    H = 2.7,
    wl = int.wall,
    tr = 'plank:#8a5a3a';
  k.own = W.homes.some((h) => h.steps.some((p) => p[2].some((f) => f[0] == id)));
  // the near walls and the ceiling are left out so that one can look in; they are there for whoever stands inside and looks around
  const shell = new Kit();
  for (const r of int.rooms) shell.box(r[0], H, r[1], r[2], 0.06, r[3], 'lit:#cdbf9f');
  for (const e of Plan.runs(int)) {
    if (!'se'.includes(e.kind) || (e.glass && !e.door)) continue;
    const at = (a, y, o, l, hh, t, tx) =>
      e.o == 'h' ? shell.box(e.x + a, y, e.z + o, l, hh, t, tx) : shell.box(e.x + o, y, e.z + a, t, hh, l, tx);
    if (e.door) {
      at(0, 2.1, 0, e.len, H - 2.1, 0.16, wl);
      at(0.04, 0, 0.3, e.len - 0.08, 2.1, 0.08, 'plank:#b98552');
      continue;
    }
    at(0, 0.26, 0, e.len, H - 0.26, 0.16, wl);
    for (const [c, wide] of Plan.panes(int, { ...e, kind: 'n' })) {
      at(c - 0.08, 1.05, -0.07, wide + 0.16, 1.2, 0.07, WH);
      at(c, 1.13, -0.09, wide, 1.04, 0.04, 'glow:#ffd98a');
      at(c + wide / 2 - 0.04, 1.13, -0.11, 0.08, 1.04, 0.04, WH);
      at(c, 1.6, -0.11, wide, 0.07, 0.04, WH);
      at(c - 0.12, 0.98, -0.16, wide + 0.24, 0.08, 0.16, tr);
    }
  }
  for (const r of int.rooms) k.box(r[0], -0.3, r[1], r[2], 0.3, r[3], 'plain:#6e5140', r[5]);
  for (const e of Plan.runs(int)) {
    const h = e.o == 'h',
      L = e.len,
      at = (a, y, o, l, hh, t, tx) =>
        h ? k.box(e.x + a, y, e.z + o, l, hh, t, tx) : k.box(e.x + o, y, e.z + a, t, hh, l, tx);
    if (e.glass && !e.door && e.kind != 'in') {
      at(0, 0, -0.05, L, 0.1, 0.1, WH);
      at(0, 0.5, -0.03, L, 0.05, 0.06, WH);
      at(0, 0.95, -0.05, L, 0.08, 0.1, WH);
      for (let a = 0; a <= L; a += 0.5) at(Math.min(a, L - 0.08), 0.1, -0.04, 0.08, 0.9, 0.08, WH);
    } else if (e.kind == 'n' || e.kind == 'w') {
      const o = -0.16,
        c0 = h ? 0.16 : 0;
      if (e.door) {
        at(0, 2.1, o, L, H - 2.1, 0.16, wl);
        at(0, 0, o - 0.02, L, 0.06, 0.2, tr);
        at(0.04, 0, o - 0.5, L - 0.08, 2.1, 0.08, 'plank:#b98552');
      } else {
        at(-c0, -0.3, o, L + c0, H + 0.3, 0.16, wl);
        at(0, 0, 0, L, 0.16, 0.05, tr);
        at(-c0, H, o, L + c0, 0.1, 0.18, tr);
        for (const [c, wide] of Plan.panes(int, e)) {
          at(c - 0.08, 1.05, 0, wide + 0.16, 1.2, 0.07, WH);
          at(c, 1.13, 0.05, wide, 1.04, 0.04, 'glow:#ffd98a');
          at(c + wide / 2 - 0.04, 1.13, 0.07, 0.08, 1.04, 0.04, WH);
          at(c, 1.6, 0.07, wide, 0.07, 0.04, WH);
          at(c - 0.12, 0.98, 0, wide + 0.24, 0.08, 0.16, tr);
        }
      }
    } else if (e.kind == 'in') {
      if (e.door) at(0, 0, -0.07, L, 0.03, 0.14, tr);
      else if (e.glass) {
        at(0, 0, -0.05, L, 0.3, 0.1, wl);
        at(0, 0.85, -0.02, L, 0.04, 0.04, MT);
        at(0, 1.45, -0.04, L, 0.06, 0.08, MT);
        for (let a = 0; a <= L; a += 1) at(Math.min(a, L - 0.06), 0.3, -0.03, 0.06, 1.15, 0.06, MT);
      } else {
        at(0, 0, -0.07, L, 1, 0.14, wl);
        at(0, 1, -0.09, L, 0.08, 0.18, tr);
      }
    } else if (e.door) {
      at(0, -0.3, 0, L, 0.3, 0.16, tr);
      if (h) at(0.1, -0.28, 0.2, L - 0.2, 0.1, 0.6, 'cloth:#86a857:#9cbd6e');
    } else {
      at(0, -0.3, 0, L, 0.5, 0.16, 'stone:#a39b8b');
      at(0, 0.2, 0, L, 0.06, 0.18, tr);
    }
  }
  for (const i of int.items) place(k, W.catalog, int.items, i);
  const S = new T.Scene();
  S.add(k.done());
  const near = shell.done();
  near.visible = false;
  // not in the way of a walker, and no shade from a ceiling nobody sees
  for (const m of near.children) {
    m.userData.walker = 1;
    m.castShadow = false;
  }
  S.add(near);
  S.userData = { w: iw, d: ih, int, shell: near };
  return S;
}
const TREES = {},
  treeMat = airy(new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }));
// leaf colours by season: [middle, light, dark] and [fruit or blossom, share]. null: bare branches, pines stay green
const CROWN = {
  persimmon: {
    spring: [['#86ad4f', '#b4cf6a', '#5f8f40']],
    autumn: [
      ['#b98a36', '#d9ae4c', '#86602c'],
      ['#ee7a2a', 0.09],
    ],
    winter: null,
  },
  zelkova: { spring: [['#7fb054', '#b0d46c', '#568f44']], autumn: [['#c8702c', '#e59a3e', '#944722']], winter: null },
  cherry: { summer: [['#6a9a48', '#93ba58', '#4b7438']], autumn: [['#c65a36', '#e27f4a', '#8f3c28']], winter: null },
  bush: { autumn: [['#b07d3a', '#cf9f4c', '#7d5730']], winter: [['#8d7a55', '#a8966c', '#695a40']] },
  hydra: {
    spring: [['#7fae55', '#a9cf6c', '#5b8a3f']],
    autumn: [['#a08d8a', '#b9a69c', '#6f7a48']],
    winter: [['#93805f', '#ad9a76', '#6d5c45']],
  },
};
const crowns = [];
function reseason() {
  for (const k in mats) tint(k, mats[k]);
  for (const c of crowns) {
    c.mesh.geometry.copy(c.make());
  }
}
function tree(kind, s = 1) {
  const K = (TREES[kind] ||= (() => {
    const g = new T.Group(),
      put = (m, y) => {
        m.material = treeMat;
        m.position.y = y / 10;
        g.add(m);
      },
      leaves = (list, r0, cols, fr) =>
        vox(
          (x, y, z) => {
            let m = 9;
            for (const b of list) m = Math.min(m, ell(x, y, z, ...b));
            return m + 0.9 * noise(x * 0.5, y * 0.5, z * 0.5) + 0.3 * noise(x * 2.1 + 3, y * 2.1, z * 2.1);
          },
          (x, y, z, n, r) =>
            fr && r() < fr[1] && n[1] < 0.75
              ? fr[0]
              : r() < 0.05
                ? cols[2]
                : n[1] > 0.3
                  ? cols[1]
                  : n[1] < -0.3
                    ? cols[2]
                    : cols[0],
          [-r0, -5, -r0],
          [r0, r0 * 2, r0],
          10,
          31,
        ),
      // winter: limbs reach to where the leaf balls were
      bare = (list, r0) => {
        const L = [],
          r = rng(5);
        for (const [x, y, z, a, b, c] of list) {
          L.push([[0, -3, 0], [x * 0.8, y * 0.75, z * 0.8], 1.5, 0.8]);
          for (let i = 0; i < 5; i++) {
            const e = i * 1.26 + r(),
              q = 0.6 + r() * 0.35;
            L.push([
              [x * 0.6, y * 0.5, z * 0.6],
              [x + Math.cos(e) * a * q, y + b * (r() * 1.1 - 0.1), z + S3(e) * c * q],
              0.9,
              0.35,
            ]);
          }
        }
        return vox(
          (x, y, z) => {
            let m = 9;
            for (const [p, q, u, w] of L) m = Math.min(m, cap(x, y, z, p, q, u, w));
            return m;
          },
          (x, y, z, n, r) =>
            kind == 'persimmon' && r() < 0.012 && y > 6 ? '#ee7a2a' : r() < 0.25 ? '#5d4334' : '#7a5a45',
          [-r0, -5, -r0],
          [r0, r0 * 2, r0],
          10,
          31,
        );
      },
      bl = (list, r0, cols, fr) => {
        const geo = {},
          make = () => {
            const s = AIR.season,
              v = CROWN[kind]?.[s];
            return (geo[s] ||= (
              v === null ? bare(list, r0) : v ? leaves(list, r0, ...v) : leaves(list, r0, cols, fr)
            ).geometry);
          },
          m = new T.Mesh(make().clone(), treeMat);
        m.castShadow = m.receiveShadow = true;
        crowns.push({ make, mesh: m });
        return m;
      },
      tr = (h, r, c = '#7a5238') =>
        vox(
          (x, y, z) =>
            Math.min(
              cap(x, y, z, [0, 0, 0], [0, h, 0], r, r * 0.7),
              cap(x, y, z, [0, h * 0.6, 0], [r * 2.4, h * 1.2, r], r * 0.6, r * 0.4),
              ell(x, y, z, 0, 0, 0, r * 1.7, r * 0.9, r * 1.7),
            ) +
            0.4 * noise(x * 2, y * 0.5, z * 2),
          (x, y, z, n, r) => shadeHex(c, r() < 0.25 ? 0.78 : 1),
          [-14, 0, -14],
          [16, (h * 1.4) | 0, 14],
          10,
          33,
        );
    if (kind == 'persimmon') {
      put(tr(16, 2.2), 0);
      put(
        bl(
          [
            [0, 8, 0, 12, 9, 12],
            [8, 5, 4, 8, 6, 8],
            [-7, 6, -5, 8, 7, 8],
            [-3, 13, 3, 8, 6, 8],
          ],
          20,
          ['#6f9a3f', '#96b84f', '#4b7438'],
        ),
        14,
      );
    }
    if (kind == 'zelkova') {
      put(tr(26, 5, '#6f5240'), 0);
      put(
        bl(
          [
            [0, 16, 0, 24, 15, 24],
            [18, 9, 8, 16, 11, 16],
            [-18, 10, -6, 17, 12, 16],
            [-6, 8, 18, 16, 10, 14],
            [6, 26, -4, 17, 11, 17],
            [8, 10, -18, 15, 10, 13],
          ],
          38,
          ['#5b9048', '#86b452', '#3c6b40'],
        ),
        20,
      );
    }
    if (kind == 'cherry') {
      put(tr(14, 2), 0);
      put(
        bl(
          [
            [0, 8, 0, 12, 8, 12],
            [8, 5, -4, 8, 6, 8],
            [-7, 6, 5, 9, 7, 8],
          ],
          20,
          ['#f0a9b4', '#fbd0d2', '#cf7f94'],
        ),
        12,
      );
    }
    if (kind == 'pine') {
      put(tr(20, 2.2, '#8a5140'), 0);
      put(
        bl(
          [
            [0, 2, 0, 12, 4, 11],
            [5, 9, 2, 10, 4, 9],
            [-3, 16, -2, 8, 4, 8],
            [0, 22, 0, 5, 3.5, 5],
          ],
          18,
          ['#3f7358', '#5b9268', '#2c5548'],
        ),
        16,
      );
    }
    if (kind == 'bush')
      put(
        bl(
          [
            [0, 3, 0, 7, 5, 6],
            [5, 2, 2, 5, 4, 5],
          ],
          13,
          ['#6a9a48', '#8fb955', '#4b7438'],
        ),
        0,
      );
    if (kind == 'hydra')
      put(
        bl(
          [
            [0, 4, 0, 7, 5, 6],
            [-4, 3, 3, 5, 4, 5],
          ],
          13,
          ['#7f9fd6', '#a9c3ee', '#4b7438'],
        ),
        0,
      );
    if (kind == 'jar')
      put(
        vox(
          (x, y, z) =>
            Math.min(ell(x, y, z, 0, 4.6, 0, 4.2, 5, 4.2), Math.max(Math.hypot(x, z) - 3.4, Math.abs(y - 9.3) - 0.9)),
          (x, y, z) => (y > 8.4 ? '#8a4f35' : y > 5 && y < 6 ? '#8f573a' : '#6e3b2a'),
          [-6, 0, -6],
          [6, 12, 6],
          10,
          35,
        ),
        0,
      );
    return g;
  })());
  const c = K.clone();
  c.scale.setScalar(s);
  c.userData.tree = 1;
  return c;
}
const lvl = (V, z) => V.levels.find((l) => z >= l[0] && z < l[1])?.[2] ?? 0;
const ICON = {
  shelter: ['.#...#.', '###.###', '#######', '.#####.', '..###..', '...#...'],
  clinic: ['..###..', '..###..', '#######', '#######', '..###..', '..###..'],
  bath: ['.#..#..', '..#..#.', '.#..#..', '#######', '#######', '.#####.'],
  wood: ['..####.', '..#####', '...#...', '...#...', '...#...', '...#...'],
  store: ['...##..', '..####.', '.#####.', '######.', '..####.', '...#...'],
  photo: ['..###..', '#######', '##...##', '##.#.##', '##...##', '#######'],
};
const SIGN = {
  shelter: ['#e8b53a', '#b8452d'],
  clinic: ['#f2ecdd', '#3f8a86'],
  bath: ['#f2ecdd', '#3f7f9c'],
  wood: ['#e0bd8a', '#6b4630'],
  store: ['#e8b53a', '#8a4a22'],
  photo: ['#f2ecdd', '#39424c'],
};
function building(k, W, b, V) {
  const h = b.id == 'home' ? b.h || Plan.home(W, b.r) : null;
  if (h) b = { ...b, wall: h.t.wall, roof: h.t.roof };
  const int = b.size
      ? { rooms: [[0, 0, ...b.size]], doors: [['h', b.size[0] / 2 - 0.5, b.size[1], 1]] }
      : h
        ? h.int
        : Plan.bint(W, b),
    y0 = lvl(V, b.z),
    y = y0,
    H = 2.9,
    [w, d] = Plan.size(int),
    X = b.x,
    Z = b.z,
    PK = 'plank:#7a4f34',
    FR = 'plank:#8a5a3a';
  const han = h?.t.id == 'hanok',
    vols = h ? h.vols : [[0, 0, w, d, w > d ? 'x' : 'z', b.id == 'store' || b.id == 'photo' ? 2 : 2.5]];
  // is this point inside some part of the house on floor f
  const in_ = (p, q, f) =>
    vols.some(([x, z, w, d, , , fl = 0, st = 1]) => p > x && p < x + w && q > z && q < z + d && f >= fl && f < fl + st);
  // fl = floor this part starts on, st = storeys, ri = roof rise (0 = flat roof terrace)
  for (const [x, z, vw, vd, ax, ri, fl = 0, st = 1] of vols) {
    const y = y0 + fl * H,
      T0 = y + st * H;
    if (!fl) k.box(X + x - 0.1, y, Z + z - 0.1, vw + 0.2, 0.4, vd + 0.2, 'stone:#a8a293');
    k.box(X + x, y + (fl ? 0 : 0.4), Z + z, vw, st * H - (fl ? 0 : 0.4), vd, b.wall);
    if (ri) k.gable(X + x, T0, Z + z, vw, vd, ax, ri, b.roof, b.wall, han ? 0.85 : 0.6);
    else {
      k.box(X + x - 0.2, T0, Z + z - 0.2, vw + 0.4, 0.2, vd + 0.4, PK, 'floor:#c9a878');
      const R = (p, q, o) => {
          const g = (a, yy, l, hh, t) =>
            o
              ? k.box(X + p - 0.04, T0 + yy, Z + q + a, t, hh, l, WH)
              : k.box(X + p + a, T0 + yy, Z + q - 0.04, l, hh, t, WH);
          g(0, 0.2, 0.08, 0.95, 0.08);
          g(0.5, 0.2, 0.08, 0.95, 0.08);
          g(0, 1.1, 1, 0.09, 0.1);
          g(0, 0.6, 1, 0.06, 0.06);
        },
        open = (p, q) => !in_(p, q, fl + st);
      for (let a = 0; a < vw; a++)
        for (const q of [z, z + vd]) if (open(x + a + 0.5, q == z ? z + 0.1 : q - 0.1)) R(x + a, q, 0);
      for (let a = 0; a < vd; a++)
        for (const p of [x, x + vw]) if (open(p == x ? x + 0.1 : p - 0.1, z + a + 0.5)) R(p, z + a, 1);
      const up = h?.floors[fl + st];
      if (up) {
        const its = Plan.stage(W.interiors[up[0]], up[1]).items;
        for (const i of its)
          if (Plan.kind(W.catalog, i) !== 1 && open(i[1] + 0.2, i[2] + 0.2))
            place(k, W.catalog, its, i, X, T0 + 0.2, Z);
      }
    }
    for (const [cx, cz] of [
      [x, z + vd],
      [x + vw, z + vd],
      [x + vw, z],
    ])
      k.box(X + cx - 0.11, y + (fl ? 0 : 0.4), Z + cz - 0.11, 0.22, st * H - (fl ? 0 : 0.4), 0.22, PK);
    for (let s = 1; s <= st; s++) {
      k.box(X + x, y + s * H - 0.25, Z + z + vd, vw, 0.22, 0.1, PK);
      k.box(X + x + vw, y + s * H - 0.25, Z + z, 0.1, 0.22, vd, PK);
    }
    const win = (o, a, ww = 1.3, hh = 1.15, yy = 1.15) => {
      const f = (p, q, u, v, t, tx) =>
        o == 's' ? k.box(X + p, y + q, Z + z + vd, u, v, t, tx) : k.box(X + x + vw, y + q, Z + p, t, v, u, tx);
      f(a - 0.1, yy - 0.1, ww + 0.2, hh + 0.2, 0.08, FR);
      f(a, yy, ww, hh, 0.11, 'glow:#ffd27a');
      f(a + ww / 2 - 0.04, yy, 0.08, hh, 0.15, FR);
      f(a, yy + hh / 2 - 0.04, ww, 0.08, 0.15, FR);
      if (han) {
        for (let i = 1; i < 6; i++) if (i != 3) f(a + (i * ww) / 6 - 0.02, yy, 0.04, hh, 0.13, FR);
        for (const q of [0.25, 0.75]) f(a, yy + hh * q - 0.02, ww, 0.04, 0.13, FR);
        return;
      }
      f(a - 0.1, yy - 0.35, ww + 0.2, 0.22, 0.35, WD);
      for (let i = 0; i < 5; i++)
        f(a + 0.04 + (i * ww) / 5, yy - 0.13, 0.18, 0.2, 0.26, 'plain:' + ['#e98590', '#f2cd69', '#6a9a48'][i % 3]);
    };
    const ds = fl
      ? []
      : int.doors.filter(
          (D) => D[0] == 'h' && D[2] == z + vd && D[1] >= x && D[1] < x + vw && !in_(D[1] + 0.5, D[2] + 0.1, 0),
        );
    for (let s = 0; s < st; s++) {
      const yy = 1.15 + s * H;
      for (let a = x + 0.8; a + 1.3 < x + vw - 0.3; a += 2.1)
        if (
          !in_(a + 0.65, z + vd + 0.1, fl + s) &&
          (s || !ds.some((D) => a < D[1] + D[3] + 0.35 && a + 1.3 > D[1] - 0.35))
        )
          win('s', a, 1.3, 1.15, yy);
      for (let a = z + 1; a + 1.3 < z + vd - 0.4; a += 2.6)
        if (!in_(x + vw + 0.1, a + 0.1, fl + s) && !in_(x + vw + 0.1, a + 1.2, fl + s)) win('e', a, 1.3, 1.15, yy);
    }
    for (const D of ds) {
      const dx = X + D[1],
        dz = Z + z + vd;
      k.box(dx - 0.12, y + 0.2, dz, D[3] + 0.24, 2.3, 0.1, 'plank:#6b4630');
      k.box(dx, y + 0.25, dz + 0.02, D[3], 2.12, 0.12, 'plank:#b5713f');
      for (let i = 0; i < D[3]; i++) k.box(dx + i + 0.2, y + 1.25, dz + 0.1, 0.6, 0.85, 0.08, 'glow:#ffd27a');
      k.box(dx - 0.3, y, dz, D[3] + 0.6, 0.2, 0.8, 'stone:#b5ae9c');
      k.box(dx - 0.35, y + 2.55, dz, D[3] + 0.7, 0.1, 0.95, b.roof);
      const c = D == ds[0] && SIGN[b.id];
      if (c) {
        const sx = dx + D[3] / 2 - 1.1,
          sy = y + 2.75;
        k.box(sx - 0.08, sy - 0.08, dz + 0.55, 2.36, 1.06, 0.12, 'plank:#6b4630');
        k.box(sx, sy, dz + 0.6, 2.2, 0.9, 0.12, 'plain:' + c[0]);
        ICON[b.id].forEach((r, j) =>
          [...r].forEach(
            (v, i) =>
              v == '#' &&
              k.box(sx + 0.65 + i * 0.13, sy + 0.84 - (j + 1) * 0.13, dz + 0.73, 0.13, 0.13, 0.05, 'plain:' + c[1]),
          ),
        );
      }
    }
  }
  if (h)
    for (const [p, q, w, d] of h.decks) {
      k.box(X + p, y, Z + q, w, 0.35, d, 'plank:#b98552');
      for (const i of int.items)
        if (
          Plan.kind(W.catalog, i) !== 1 &&
          i[1] >= p &&
          i[1] < p + w &&
          i[2] >= q &&
          i[2] < q + d &&
          !in_(i[1] + 0.1, i[2] + 0.1, 0)
        )
          place(k, W.catalog, int.items, i, X, y + 0.35, Z);
    }
  if (h?.t.id == 'cottage') {
    k.box(X + 1, y, Z + 7, 3.6, 0.5, 1, 'plank:#b98552');
    k.box(X + 1.5, y + H + 1.2, Z + 1.4, 0.9, 2, 0.9, 'brick:#b5654a');
  }
  if (b.id == 'store' || b.id == 'bath')
    for (let i = 0; i < w; i++)
      k.box(
        X + i,
        y + 2.35,
        Z + d + 0.1,
        1,
        0.12,
        1.3,
        'plain:' + (i % 2 ? '#f2ecdd' : b.id == 'bath' ? '#5f9fb5' : '#c4552f'),
      );
  if (b.id == 'store') {
    k.box(X + 0.6, y, Z + d + 0.2, 2.4, 0.7, 0.7, WL);
    k.box(X + 0.7, y + 0.7, Z + d + 0.25, 2.2, 0.3, 0.6, 'goods:#80604a');
  }
  if (b.id == 'wood') {
    k.box(X + 8.5, y, Z + d + 0.15, 2.4, 0.25, 0.5, 'plank:#d9b27a');
    k.box(X + 8.7, y + 0.25, Z + d + 0.15, 2.4, 0.25, 0.5, 'plank:#c99a62');
  }
  if (b.id == 'bath') k.box(X + w - 1.6, y + H + 0.6, Z + 1.2, 0.8, 3, 0.8, 'brick:#b5654a');
}
// the player's house is its own group, so moving or extending swaps it without rebuilding the map. City homes sit inside a tower that never changes.
// any type can stand on any of the three lots; the villa is drawn as a small tower
function homeOn(k, W, b, V, h = Plan.home(W, b.r)) {
  h.t.tower ? tower(k, W, V, { ...b, ...h.t.tower, wall: h.t.wall, h }) : building(k, W, { ...b, h }, V);
}
function placeHome(W, r, S) {
  const V = W.regions[r],
    b = V.buildings.find((b) => b.id == 'home'),
    k = new Kit();
  if (!b) return S;
  if (S.userData.house) S.remove(S.userData.house);
  homeOn(k, W, b, V);
  S.add((S.userData.house = k.done()));
  return S;
}
function village(W) {
  const V = W.regions.hill,
    k = new Kit(),
    r = rng(8),
    S = new T.Scene(),
    lamps = [],
    O = (m, x, z, y = lvl(V, z), ry = r() * 6) => k.add(m, x, y, z, ry);
  const G = 'grass:#86ad57',
    gb = 'dirt:#8a6a4a',
    RD = 'dirt:#d9bf8f',
    slab = (z, d, y, t) => k.box(0, -1.6, z, V.w, y + 1.6, d, 'stone:#948c7c', t),
    [a, b, c] = V.levels,
    st = V.stream,
    se = st[1] + st[3];
  slab(a[0], a[1] - a[0], a[2], G);
  slab(b[0], b[1] - b[0], b[2], G);
  slab(c[0], st[1] - c[0], 0, G);
  slab(se, V.d - se, 0, 'grass:#8fb35b');
  k.box(0, -1.6, st[1], V.w, 1.1, st[3], gb, 'water:#5fa9b8');
  for (const [x, z, w, d] of V.roads)
    for (const [l0, l1, y] of V.levels) {
      const z0 = Math.max(z, l0),
        z1 = Math.min(z + d, l1);
      if (z1 <= z0) continue;
      if (y == 0 && z < st[1] && z + d > st[1]) {
        k.box(x, y, z0, w, 0.04, st[1] - z0, RD);
        k.box(x, y, se, w, 0.04, z1 - se, RD);
      } else k.box(x, y, z0, w, 0.04, z1 - z0, RD);
    }
  for (const [x, z, y] of V.stairs)
    for (let i = 0; i < 4; i++) k.box(x, y - 1, z + i * 0.35, 3, 1 - i * 0.25, 0.35, 'stone:#b5ae9c');
  const wallZ = (x0, x1, z, y, g = []) => {
      for (let x = x0; x < x1; x++)
        if (!g.some(([p, q]) => x >= p && x < q)) {
          k.box(x, y, z, 1, 0.7, 0.35, 'stone:#9c9484');
          k.box(x, y + 0.7, z - 0.06, 1, 0.14, 0.47, 'roof:#59636b');
        }
    },
    wallX = (z0, z1, x, y) => {
      for (let z = z0; z < z1; z++) {
        k.box(x, y, z, 0.35, 0.7, 1, 'stone:#9c9484');
        k.box(x - 0.06, y + 0.7, z, 0.47, 0.14, 1, 'plain:#4e585f');
      }
    };
  const fence = (x, z, w, d, y, gap) => {
    const p = (a, b, l, o) => {
        for (let i = 0; i <= l; i++)
          o
            ? k.box(a - 0.06, y, b + i - 0.06, 0.12, 0.95, 0.12, WL)
            : k.box(a + i - 0.06, y, b - 0.06, 0.12, 0.95, 0.12, WL);
        for (const h of [0.35, 0.7])
          o ? k.box(a - 0.03, y + h, b, 0.06, 0.1, l, WL) : k.box(a, y + h, b - 0.03, l, 0.1, 0.06, WL);
      },
      g = gap - x;
    p(x, z, w);
    p(x, z, d, 1);
    p(x + w, z, d, 1);
    p(x, z + d, g);
    p(x + g + 2, z + d, w - g - 2);
  };
  for (const B of V.bridges) {
    k.box(B[0], 0.02, B[1], B[2], 0.18, B[3], 'floor:#b98552');
    for (const x of [B[0], B[0] + B[2] - 0.15]) {
      k.box(x, 0.75, B[1], 0.15, 0.12, B[3], WD);
      for (let i = 0; i <= B[3]; i++) k.box(x, 0.1, B[1] + i - 0.15 * (i > 0), 0.15, 0.7, 0.15, WD);
    }
  }
  for (const x of V.buildings) if (x.id != 'home') building(k, W, x, V);
  const z = Object.fromEntries(V.zones.map((q) => [q.id, q])),
    yd = z.yard;
  wallZ(yd.x, yd.x + yd.w, 20, 2, [[13, 15]]);
  wallX(yd.z, 20, yd.x, 2);
  wallX(yd.z, 20, yd.x + yd.w, 2);
  k.box(22, 2.35, 11, 3, 0.2, 2.2, 'plank:#c08a56');
  for (const x of [22.1, 24.7]) for (const q of [11.1, 12.9]) k.box(x, 2, q, 0.2, 0.35, 0.2, WD);
  k.box(22.8, 2.55, 11.6, 0.9, 0.3, 0.7, WD);
  k.box(23, 2.85, 11.75, 0.45, 0.16, 0.4, 'plain:#d9532c');
  k.box(23.5, 2, 3.2, 4, 0.25, 2.4, 'stone:#a8a293');
  for (const [x, q, e] of [
    [24.1, 3.8, 1],
    [25, 3.7, 1.2],
    [26, 3.8, 1.05],
    [24.6, 4.7, 0.8],
    [25.5, 4.8, 0.9],
    [26.7, 4.6, 0.75],
  ])
    k.add(tree('jar'), x, 2.25, q, 0, e);
  for (let i = 0; i < 3; i++) {
    k.box(3, 2, 14.2 + i * 1.5, 4.6, 0.22, 0.9, 'dirt:#7d5738');
    for (let j = 0; j < 8; j++) {
      k.add(leafBall(['#6a9a48', '#86b452', '#5b8f50'][i], 3), 3.4 + j * 0.54, 2.36, 14.65 + i * 1.5, j, 0.9);
      if (i % 2 && j % 2) k.box(3.4 + j * 0.54, 2.4, 14.85 + i * 1.5, 0.14, 0.14, 0.14, 'plain:#d9532c');
    }
  }
  k.box(9, 2, 16.2, 1.5, 0.95, 1.4, 'plank:#d98a5b');
  k.gable(9, 2.95, 16.2, 1.5, 1.4, 'z', 0.65, 'mine:roof:roof:#b8452d', 'plank:#d98a5b', 0.2);
  k.box(9.4, 2, 17.6, 0.7, 0.75, 0.04, 'plain:#3a2a28');
  O(tree('persimmon', 1.5), 25.6, 15.6);
  O(tree('cherry', 1.25), 4.2, 11.6);
  O(tree('hydra'), 11.8, 18.9);
  O(tree('hydra'), 27.4, 19);
  O(tree('bush'), 21.2, 5);
  const ru = z.run;
  fence(ru.x, ru.z, ru.w, ru.d, 2, 56);
  k.box(54.5, 2, 6.5, 2, 0.5, 1, 'plain:#e8b53a');
  k.box(59, 2, 9, 0.1, 0.9, 0.1, WH);
  k.box(60.6, 2, 9, 0.1, 0.9, 0.1, WH);
  k.box(59, 2.55, 9, 1.7, 0.1, 0.1, 'plain:#d9532c');
  O(tree('bush'), 61, 15);
  O(tree('cherry', 1.2), 36.2, 17.6);
  O(tree('pine', 1.4), 52.4, 19);
  const pl = z.play;
  fence(pl.x, pl.z, pl.w, pl.d, 0, 21);
  k.box(17, 0, 46, 2.2, 0.9, 1, 'plain:#5f86b5');
  k.box(17.01, 0.12, 46.15, 2.23, 0.62, 0.7, 'plain:#2b3550');
  for (let i = 0; i < 3; i++) {
    const x = 21 + i * 1.6;
    k.box(x, 0, 46, 0.1, 0.8, 0.1, WH);
    k.box(x, 0, 47.4, 0.1, 0.8, 0.1, WH);
    k.box(x, 0.45, 46, 0.1, 0.1, 1.5, 'plain:#d9532c');
  }
  for (let i = 0; i < 5; i++) k.box(17 + i * 0.5, 0, 49, 0.5, 0.25 + Math.min(i, 4 - i) * 0.25, 1.2, 'plank:#e8b53a');
  k.box(25.5, 0, 49, 2, 0.4, 1.6, 'dirt:#e6cf9a');
  const bs = z.bus;
  k.box(bs.x + 0.6, 1, bs.z + 0.2, 3.6, 0.12, 1.7, 'stone:#b5ae9c');
  for (const x of [0.8, 3.9]) for (const q of [0.3, 1.6]) k.box(bs.x + x, 1, bs.z + q, 0.12, 2.2, 0.12, WD);
  k.box(bs.x + 0.8, 1.3, bs.z + 0.3, 3.2, 1.5, 0.08, 'plank:#c3d3d6');
  k.box(bs.x + 0.4, 3.2, bs.z, 4, 0.15, 2.1, 'roof:#3f8a86');
  k.box(bs.x + 1.3, 1.4, bs.z + 0.5, 2.3, 0.1, 0.55, WL);
  k.box(bs.x + 1.4, 1.1, bs.z + 0.6, 0.1, 0.3, 0.4, WK);
  k.box(bs.x + 3.4, 1.1, bs.z + 0.6, 0.1, 0.3, 0.4, WK);
  k.box(bs.x + 4.5, 1, bs.z + 1.9, 0.08, 2.2, 0.08, DK);
  k.box(bs.x + 4.25, 2.7, bs.z + 1.88, 0.6, 0.6, 0.1, 'plain:#e8b53a');
  const tr = z.tree;
  for (let i = 0; i < 3; i++)
    k.box(tr.x + 1.5 + i, i * 0.3, tr.z + 1 + i * 0.8, tr.w - 3 - i * 2, 0.3, tr.d - 2 - i * 1.6, gb, G);
  O(tree('zelkova', 1.5), 43, 47.4, 0.9, 1);
  k.box(39.5, 0.3, 50, 2, 0.45, 0.5, WL);
  const lo = z.lot;
  k.box(lo.x, 0, lo.z, lo.w, 0.05, lo.d, 'dirt:#c9b07e');
  for (let i = 0; i <= 4; i++)
    for (const q of [0, lo.d]) k.box(lo.x + (i * lo.w) / 4 - 0.05, 0, lo.z + q - 0.05, 0.1, 0.6, 0.1, WK);
  k.box(lo.x + 4.7, 0, lo.z + lo.d - 0.6, 0.12, 1.4, 0.12, WK);
  k.box(lo.x + 4, 0.8, lo.z + lo.d - 0.5, 1.6, 0.8, 0.1, 'plank:#e0bd8a');
  wallZ(0, 31, 23.6, 2);
  wallZ(34, 84, 23.6, 2);
  // east side: farm, pavilion, riverside park, mill wheel, and small village things
  const fa = z.farm;
  prop(k, 'green', fa.x + 0.5, 2, fa.z + 0.5);
  prop(k, 'green', fa.x + 6.3, 2, fa.z + 0.5);
  for (let i = 0; i < 5; i++) {
    k.box(fa.x + 12.4, 2, fa.z + 0.8 + i * 1.4, 5, 0.22, 0.9, 'dirt:#7d5738');
    for (let j = 0; j < 8; j++) {
      k.add(
        leafBall(['#6a9a48', '#86b452', '#5b8f50'][i % 3], 3),
        fa.x + 12.8 + j * 0.6,
        2.36,
        fa.z + 1.25 + i * 1.4,
        j,
        0.9,
      );
      if (i == 3 && j % 2) k.box(fa.x + 12.7 + j * 0.6, 2.2, fa.z + 1.5 + i * 1.4, 0.4, 0.32, 0.32, 'plain:#3f7a44');
    }
  }
  prop(k, 'scare', fa.x + 14.4, 2, fa.z + 8);
  for (let i = 0; i < 3; i++) prop(k, 'hive', fa.x + 12.6 + i * 1.5, 2, fa.z + 14.6);
  prop(k, 'well', fa.x + 9.2, 2, fa.z + 9.2);
  for (const [x, q] of [
    [1.6, 10],
    [5, 9.6],
    [1.8, 14],
    [5.4, 14.2],
    [8.6, 14.6],
  ])
    O(tree('persimmon', 1.1), fa.x + x, fa.z + q);
  prop(k, 'pavilion', z.pavil.x + 1.4, 1, z.pavil.z + 1);
  prop(k, 'bench', z.pavil.x + 0.2, 1, z.pavil.z + 6);
  prop(k, 'planter', z.pavil.x + 5, 1, z.pavil.z + 6);
  const pk = z.park;
  for (let i = 0; i < 5; i++) {
    const e = Math.sqrt(1 - ((i - 2) / 2.7) ** 2) * 2.8;
    k.box(pk.x + 3.4 - e, 0, pk.z + 1 + i, 2 * e, 0.06, 1, 'stone:#a8a293');
    k.box(pk.x + 3.7 - e, 0.03, pk.z + 1 + i, 2 * e - 0.6, 0.06, 1, 'water:#5fa9b8');
  }
  prop(k, 'duck', pk.x + 2.6, 0.1, pk.z + 3);
  prop(k, 'duck', pk.x + 3.8, 0.1, pk.z + 3.8);
  prop(k, 'swing', pk.x + 6.4, 0, pk.z + 0.5);
  prop(k, 'bench', pk.x + 7, 0, pk.z + 3.4);
  prop(k, 'planter', pk.x + 7.2, 0, pk.z + 5);
  O(tree('cherry', 1.2), pk.x + 0.6, pk.z + 6.6);
  O(tree('zelkova', 0.6), pk.x + 9, pk.z + 6.6);
  prop(k, 'wheel', 71.7, -0.5, 42.1);
  prop(k, 'crates', 71.4, 0, 48);
  prop(k, 'laundry', 19.6, 2, 4);
  prop(k, 'sign', 34.6, 1, 33.8);
  prop(k, 'sign', 61.4, 0, 50.6);
  prop(k, 'post', 13.4, 1, 33.9);
  prop(k, 'bikes', 47, 1, 33.6);
  prop(k, 'stall', 61.8, 1, 32.4, 0, 0);
  prop(k, 'stall', 75, 1, 33.2, 0, 1);
  prop(k, 'bench', 27, 0, 50.9);
  prop(k, 'well', 31.4, 2, 19.7);
  for (const [x, q] of [
    [12.3, 20.7],
    [5, 20.7],
    [30.2, 20.6],
    [21, 20.7],
    [35.4, 20.3],
    [52, 20.5],
    [30.3, 34.4],
    [35, 34.4],
    [49.4, 34.5],
    [14, 34.5],
    [30.3, 43.6],
    [35, 51.5],
    [2.6, 51.4],
    [64, 20.6],
    [74, 34.4],
    [66.6, 51.4],
  ]) {
    const y = lvl(V, q);
    k.box(x - 0.15, y, q - 0.15, 0.3, 0.2, 0.3, DK);
    k.box(x - 0.05, y, q - 0.05, 0.1, 2.5, 0.1, DK);
    k.box(x - 0.2, y + 2.4, q - 0.2, 0.4, 0.45, 0.4, 'glow:#ffe09a');
    k.box(x - 0.26, y + 2.85, q - 0.26, 0.52, 0.1, 0.52, DK);
    if (lamps.length < 8) {
      const l = new T.PointLight('#ffb763', 14, 8, 1.5);
      l.position.set(x + 0.3, y + 2.2, q + 0.6);
      lamps.push(l);
      S.add(l);
    }
  }
  for (const [x, q, t, e] of [
    [1, 31, 'pine', 1.4],
    [29, 28.5, 'persimmon', 1.3],
    [26.6, 28, 'cherry', 1.3],
    [24.9, 29.6, 'bush', 1.2],
    [49.5, 28, 'pine', 1.3],
    [62.6, 30, 'pine', 1.5],
    [35, 30, 'bush', 1.3],
    [2, 39.2, 'bush', 1],
    [10, 39.3, 'bush', 1.2],
    [22, 39.2, 'hydra', 1.1],
    [42, 39.2, 'bush', 1],
    [55, 39.2, 'bush', 1.2],
    [2, 44.6, 'pine', 1.5],
    [13.6, 50.6, 'bush', 1],
    [35.6, 45, 'cherry', 1.4],
    [50, 51, 'bush', 1.2],
    [63, 50, 'pine', 1.2],
    [30, 55, 'bush', 1],
    [8, 55, 'bush', 1.1],
    [47, 55, 'hydra', 1.2],
    [1, 1, 'pine', 1.5],
    [33, 2, 'pine', 1.6],
    [83, 33.9, 'bush', 1.2],
    [63.6, 20, 'bush', 1.2],
    [82.8, 42.2, 'bush', 1],
    [70.4, 50.8, 'bush', 1.1],
    [82, 55, 'bush', 1.1],
    [60.5, 55, 'hydra', 1.1],
    [75, 29.8, 'cherry', 1.1],
    [30.2, 10, 'bush', 1.3],
    [34.5, 9, 'cherry', 1.3],
    [62.8, 2, 'pine', 1.5],
    [20, 1.2, 'bush', 1.3],
  ])
    O(tree(t, e), x, q);
  const busy = [
    ...V.roads,
    st,
    ...V.buildings.map((b) => {
      const [w, d] = Plan.bsize(W, b);
      return [b.x - 0.5, b.z - 0.5, w + 1, d + 2];
    }),
    [3, 14, 5, 5],
    [65, 2, 18, 17],
    [76, 26, 7, 7],
    [74, 45, 6, 5],
    [lo.x, lo.z, lo.w, lo.d],
  ];
  for (let i = 0; i < 760; i++) {
    const x = r() * 83.6,
      q = r() * 55.6,
      t = r();
    if (busy.some((b) => x > b[0] - 0.2 && x < b[0] + b[2] + 0.2 && q > b[1] - 0.2 && q < b[1] + b[3] + 0.2)) continue;
    const y = lvl(V, q);
    if (t < 0.5) {
      k.box(x, y, q, 0.07, 0.3, 0.07, 'plain:#5f8f45');
      k.box(x + 0.12, y, q + 0.07, 0.07, 0.22, 0.07, 'plain:#9cc25e');
    } else if (t < 0.9) {
      const c = ['#fff6e0', '#f2cd69', '#e98590', '#b79ad6'][(r() * 4) | 0];
      k.box(x + 0.06, y, q + 0.06, 0.06, 0.2, 0.06, 'plain:#5f8f45');
      k.box(x, y + 0.2, q, 0.19, 0.13, 0.19, 'plain:' + c);
    } else k.box(x, y, q, 0.3, 0.16, 0.25, 'plain:#b5ae9c');
  }
  S.add(k.done());
  S.userData = { lamps };
  WIDE.hill(W, V, S);
  return S;
}
