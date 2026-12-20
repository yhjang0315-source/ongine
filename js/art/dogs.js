// Dogs are sculpted from distance fields, then cut into voxels: 48 per metre in play, finer for close-ups.
// Body length and leg height follow breed-standard ratios: Jindo 10:10.5, Dachshund about 1:1.9 with low clearance, Maltese about 1:1.2.
const DOGS = {
  bori: {
    s: 1.04,
    L: 10.8,
    R: 5.7,
    leg: 13.4,
    hr: 7.3,
    hh: 0.92,
    cheek: 0.72,
    my: -2.3,
    mz: [2.9, 2.7, 7],
    ear: 'prick',
    tail: 'sickle',
    fl: 0.4,
    eye: '#4a2a18',
    base: '#d9a05c',
    light: '#f5e3c0',
    dark: '#c07f3c',
    scarf: '#c43c35',
    coat(p, x, y, z, n, d) {
      if (p == 'head') return y < -2.6 && z > 2 ? d.light : y > 5.2 ? d.dark : d.base;
      if (p == 'body') return y < -3 || (z > 9 && y < 1.5) ? d.light : y > 3.8 ? d.dark : d.base;
      if (p == 'leg') return y < -8 ? d.light : d.base;
      if (p == 'tail') return n[2] < -0.35 ? d.light : d.base;
      return d.dark;
    },
  },
  dubu: {
    s: 0.82,
    L: 6.2,
    R: 6.8,
    leg: 6.4,
    hr: 8.4,
    hh: 0.94,
    mz: [3.7, 3, 4.4],
    ear: 'long',
    tail: 'plume',
    fl: 1.2,
    eye: '#33201a',
    base: '#fbf7ef',
    light: '#fffefa',
    dark: '#ebe2d2',
    scarf: '#d9738a',
    bow: 1,
    skirt: 1,
    coat(p, x, y, z, n, d) {
      if (p == 'ear' || p == 'body') return y < -6 ? d.dark : d.base;
      return d.light;
    },
  },
  meok: {
    s: 1.1,
    L: 11.2,
    R: 5.8,
    leg: 13.8,
    hr: 7.3,
    hh: 0.92,
    cheek: 0.72,
    my: -2.3,
    mz: [2.9, 2.7, 6.9],
    ear: 'prick',
    tail: 'sickle',
    fl: 0.5,
    eye: '#8a4d20',
    base: '#3a3745',
    light: '#c07a3c',
    dark: '#2a2833',
    scarf: '#e0a52e',
    coat(p, x, y, z, n, d) {
      const a = Math.abs(x);
      if (p == 'head') {
        if (Math.hypot(a - 3, (y - 4.9) * 1.1) < 1.15 && z > 2) return d.light;
        if (z > 5.5 && y < -2 && a > 0.7) return d.light;
        if (a > 5.6 && y < -1.4 && z > 1) return d.light;
        return d.base;
      }
      if (p == 'body') return z > 9.5 && y < 1.5 && a > 1.8 ? d.light : z > 9.5 && y < -0.5 ? '#e9dfd0' : d.base;
      if (p == 'leg') return y < -7.5 || (z < -2 && y < -3) ? d.light : d.base;
      if (p == 'ear') return n[2] > 0.5 ? '#8a6266' : d.dark;
      return n[2] < -0.5 ? d.light : d.base;
    },
  },
  haru: {
    s: 1.2,
    L: 10.6,
    R: 7.5,
    leg: 12.2,
    hr: 8.3,
    hh: 0.82,
    my: -3.1,
    mz: [4.7, 4.3, 6.8],
    ear: 'drop',
    tail: 'flag',
    fl: 0.8,
    eye: '#3a2114',
    base: '#d9a257',
    light: '#f0d3a0',
    dark: '#bd8040',
    scarf: '#3f8a86',
    feather: 1,
    coat(p, x, y, z, n, d) {
      const a = Math.abs(x);
      if (p == 'head')
        return z > 6.5 && y < -2.2 ? '#f1dab0' : z > 9 && a < 2.6 && y < 1.4 ? '#e8c48a' : y > 5 ? '#cf9549' : d.base;
      if (p == 'body') return y < -4.4 || (z > 9 && y < 1) ? d.light : y > 5 ? '#c98f46' : d.base;
      if (p == 'leg') return z < -2.2 ? d.light : y < -10 ? '#ecc98f' : d.base;
      if (p == 'tail') return y < -0.8 ? d.light : d.base;
      return d.dark;
    },
  },
  kong: {
    s: 0.9,
    L: 20,
    R: 5.2,
    leg: 7,
    hr: 6.9,
    hh: 0.86,
    mz: [2.9, 2.7, 7.8],
    ear: 'hound',
    tail: 'whip',
    fl: 0.15,
    eye: '#3a1f14',
    base: '#84462a',
    light: '#d08a4c',
    dark: '#63321e',
    scarf: '#4f8f4a',
    coat(p, x, y, z, n, d) {
      const a = Math.abs(x);
      if (p == 'head')
        return Math.hypot(a - 2.8, (y - 4.3) * 1.2) < 1 && z > 2 ? d.light : z > 6.5 && y < -2.4 ? d.light : d.base;
      if (p == 'body') return z > 15 && y < -0.5 ? d.light : y < -3.6 ? '#9d5a35' : y > 3.6 ? d.dark : d.base;
      if (p == 'leg') return y < -4 ? d.light : d.base;
      return p == 'tail' ? d.base : d.dark;
    },
  },
};
// State -> body: weight widens the trunk, puppies are small with big heads, mud and grey hair go into the coat, clothes wrap the trunk.
const CLOTH = /sweater|raincoat|hanbok|puffer|denim|hoodie|stripe|life|pajama|santa|plaid|cool|safety|harness|mine/;
function grow(o, st, r) {
  const d = { ...o },
    w = r.look == 'fat' ? 1.34 : r.look == 'thin' ? 0.78 : 1 + Math.max(-0.2, Math.min(0.25, r.wide)) * 0.6,
    pup = r.look == 'puppy',
    hexOf = G.hex[st.wear],
    on = r.fits && hexOf,
    R0 = d.R * w;
  d.R *= w;
  if (pup) {
    d.s *= 0.66;
    d.L *= 0.74;
    d.leg *= 0.66;
    d.hr *= 1.06;
    d.mz = [d.mz[0], d.mz[1], d.mz[2] * 0.6];
    if (d.ear == 'prick') d.ear = 'fold';
  }
  if (on && !CLOTH.test(st.wear)) d.scarf = hexOf;
  // the player's own cloth: one voxel per drawn dot, its top edge along the spine, upright and unmirrored on both sides
  if (on && st.wear == 'mine')
    d.own = (x, y, z) => {
      if (z <= -o.L * 0.5 || z >= o.L * 0.75) return 0;
      const i = Math.floor(z - o.L * 0.125 + 8),
        v = Math.floor(Math.atan2(Math.abs(x), y) * R0);
      return dotOf(G.craft.cloth || BLANK, x > 0 ? 15 - i : i, v);
    };
  const grey = r.look == 'old' ? 0.8 : r.grey * 0.6,
    mud = r.look == 'dirty';
  d.coat = (p, x, y, z, n) => {
    if (
      on &&
      p == 'body' &&
      CLOTH.test(st.wear) &&
      z > -o.L * 0.5 &&
      z < o.L * 0.75 &&
      (st.wear != 'harness' || (z > o.L * 0.1 && y > -d.R * 0.6))
    )
      return st.wear == 'stripe' && z % 4 < 2
        ? '#f2ecdd'
        : st.wear == 'santa' && (z < -o.L * 0.36 || z > o.L * 0.62)
          ? '#f7f3ea'
          : z < -o.L * 0.4
            ? css2(shade(hexOf, 0.8))
            : hexOf;
    const c = o.coat(p, x, y, z, n, o);
    if (mud && (p == 'leg' || (p == 'body' && y < -d.R * 0.35)) && noise(x * 1.3, y, z * 1.3) > -0.25) return '#6b4a31';
    if (p == 'head' && grey && z > d.hr * 0.35 && y < 2.2 && noise(x * 2, y * 2, z * 2) > 0.5 - grey * 1.1)
      return css2(hex(c).map((v, i) => Math.round(v * 0.3 + [236, 231, 222][i] * 0.7)));
    return c;
  };
  return d;
}
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x)),
  hold = (p, a = 0.18) => ease(p / a) * ease((1 - p) / a);
// seconds, then the pose it starts from
const ACTS = {
  pet: [3.2],
  paw: [2.6, 'sit'],
  roll: [4, 'lie'],
  belly: [6.6, 'lie'],
  spin: [1.8, 'stand'],
  bow: [2.6, 'stand'],
  tilt: [2.2],
  hop: [1.6, 'stand'],
  eat: [4, 'stand'],
  nibble: [2, 'sit'],
  shake: [1.4, 'stand'],
  swat: [1.1, 'stand'],
};
function dog(id, pose = 'stand', st) {
  const sr = st && readDog(st, G.KG[id]),
    d = sr ? grow(DOGS[id], st, sr) : DOGS[id],
    per = 48,
    { R, L, hr } = d,
    H = d.leg,
    [ma, mb, mc] = d.mz,
    hh = hr * d.hh,
    blk = '#17100f';
  const root = new T.Group(),
    rig = new T.Group(),
    body = new T.Group(),
    head = new T.Group(),
    tail = new T.Group();
  root.add(rig);
  rig.add(body);
  const fz = (x, y, z) => d.fl * noise(x, y, z),
    tints = {},
    tint = (c, f) => (tints[c + f] ||= css2(shade(c, f))),
    // the bare inside of an ear that stands up
    pink = css2(hex(DOGS[id].light).map((v, i) => Math.round(v * 0.45 + [233, 150, 150][i] * 0.55)));
  const V = (f, c, lo, hi, sd) => vox(f, c, lo.map(Math.floor), hi.map(Math.ceil), per, sd);
  const q = (p, e) => (x, y, z, n, r) => {
    const o = e && e(x, y, z, n);
    if (o) return o;
    const j = p == 'head' ? 0.35 : 1,
      c = d.coat(p, x + (r() - 0.5) * j, y + (r() - 0.5) * 1.6 * j, z + (r() - 0.5) * j, n, d);
    // lighter under the belly, a darker line along the back
    return p != 'body' || c[0] != '#'
      ? c
      : y < -R * 0.45
        ? tint(c, 1.14)
        : y > R * 0.8 && Math.abs(x) < R * 0.4
          ? tint(c, 0.88)
          : c;
  };
  const BF = (x, y, z) => {
    let s = smin(
      ell(x, y, z, 0, 0, L * 0.45, R * 0.98, R * 1.06, R * 1.15),
      ell(x, y, z, 0, 0.1, -L * 0.55, R * 0.92, R * 0.95, R),
      5,
    );
    s = smin(s, cap(x, y, z, [0, 0.2, -L * 0.5], [0, 0.1, L * 0.5], R * 0.88), 3);
    s = smin(s, cap(x, y, z, [0, 2, L * 0.5], [0, R + 2, L + 1.5], R * 0.74, R * 0.62), 4);
    if (d.skirt) s = smin(s, ell(x, y, z, 0, -2.6, 0, R * 1.06, R * 0.86, L + R * 0.55), 3);
    if (d.feather) {
      s = smin(s, ell(x, y, z, 0, -1.5, L * 0.6 + R * 0.65, R * 0.66, R * 0.85, R * 0.55), 3);
      s = smin(s, ell(x, y, z, 0, -R * 0.75, 0, R * 0.5, R * 0.5, L * 0.75), 3);
    }
    return s + fz(x, y, z);
  };
  body.add(
    V(
      BF,
      q('body', (x, y, z) => {
        const t = (y - 2) * 0.62 + (z - L * 0.6) * 0.78;
        return t > 4.4 && t < 6.9 && y > -4
          ? Math.abs(t - 5.6) < 0.5
            ? css2(shade(d.scarf, 1.35))
            : d.scarf
          : d.own
            ? d.own(x, y, z)
            : 0;
      }),
      [-11, -12, -L - 10],
      [11, R + 12, L + 13],
      3,
    ),
  );
  const tag = V(
    (x, y, z) => ell(x, y, z, 0, 0, 0, 1.6, 1.8, 0.9),
    () => '#f2c94c',
    [-3, -3, -2],
    [3, 3, 2],
    1,
  );
  let tz = L + 14;
  const ty = () => 2 + (5.2 - (tz - L * 0.6) * 0.78) / 0.62;
  while (tz > 0 && (ty() < -3.5 || BF(0, ty(), tz) > 0)) tz -= 0.25;
  tag.position.set(0, (ty() - 1) / per, (tz + 0.5) / per);
  body.add(tag);
  const nz = hr * 0.7 + mc,
    ex = hr * 0.46,
    my = d.my || -2.2,
    nw = d.nose ? 1.1 : d.s > 1 ? 2 : 1.7,
    ny = my + mb * 0.5,
    lip = css2(hex(DOGS[id].light).map((v, i) => Math.round(v * [0.56, 0.44, 0.4][i])));
  const HF = (x, y, z) => {
    let s = ell(x, y, z, 0, 1, 0, hr, hh, hr * 0.9);
    s = smin(s, ell(x, y, z, 0, -2, 1.6, hr * (d.cheek || 0.86), hr * 0.58, hr * 0.72), 3);
    s = smin(s, cap((x * mb) / ma, y, z, [0, my, hr * 0.45], [0, my - 0.15, nz - mb * 0.86], mb, mb * 0.86), 1.8);
    return Math.min(
      s + fz(x, y, z) * (z > hr * 0.6 ? 0.25 : 0.7),
      ell(x, y, z, 0, ny, nz - 0.4, nw, d.nose ? 0.9 : 1.4, d.nose ? 0.9 : 1.3),
    );
  };
  head.add(
    V(
      HF,
      q('head', (x, y, z) => {
        const a = Math.abs(x);
        if (z > nz - 1.5 && a < nw + 0.1 && Math.abs(y - ny) < 1.5)
          return d.nose || (y > ny + 0.35 && a < 1 ? '#5f5058' : '#1b1518');
        if (!d.nose && z > hr * 0.95 && a < ma * 0.7 && Math.abs(y - (my - mb * 0.55)) < 0.55) return lip;
        return id == 'dubu' && z > hr * 0.35 && Math.hypot(a - hr * 0.7, y + 1.8) < 1.4 ? '#f6c3b8' : 0;
      }),
      [-11, -11, -10],
      [11, 12, nz + 3],
      5,
    ),
  );
  const ez = hr * 0.9 * Math.sqrt(Math.max(0.1, 1 - (ex / hr) ** 2 - 0.02)),
    open = [],
    shut = [];
  for (const e of [-1, 1]) {
    const er = (0.84 * hr) / 8.2,
      b = d.nose
        ? eyeball(1.95 * er * 1.12, 2.35 * er * 1.12, per, d.eye, d.slit)
        : V(
            (x, y, z) => ell(x, y, z, 0, 0, 0, 1.95 * er, 2.35 * er, 1.7),
            (x, y, z) =>
              x < 0 && x > -1.1 && z > 0 && (er < 0.75 ? y > 0 && y < 1 : y > 1 && y < 2)
                ? '!#ffffff'
                : y < -1
                  ? d.eye
                  : blk,
            [-3, -4, -3],
            [3, 4, 3],
            3,
          );
    b.position.set((e * Math.round(ex)) / per, 1 / per, Math.round(ez + 0.4) / per);
    head.add(b);
    open.push(b);
    const c = V(
      (x, y, z) => Math.max(Math.abs(Math.hypot(x, y + 1.1) - 1.9) - 0.42, -y - 0.3, Math.abs(z) - 0.7),
      () => blk,
      [-3, -2, -1],
      [3, 3, 1],
      4,
    );
    c.position.set((e * Math.round(ex)) / per, 1 / per, Math.round(ez + 1.4) / per);
    c.visible = false;
    head.add(c);
    shut.push(c);
  }
  // hangs from the lip line, on the head's own voxel grid
  const ly = Math.floor(my - mb * 0.55),
    tongue = V(
      (x, y, z) => Math.max(Math.abs(x) - 1, Math.abs(y + 1) - 1, Math.abs(z - 0.5) - 0.5) - 0.01,
      (x, y) => (y < -1 ? '#e98590' : '#d06a78'),
      [-2, -3, -1],
      [2, 1, 2],
      1,
    );
  let lz = nz + 3;
  while (lz > 0 && HF(0.5, ly - 0.5, lz - 0.5) > 0) lz--;
  tongue.position.set(0, ly / per, lz / per);
  head.add(tongue);
  const up = /prick|fold|cat|bunny/.test(d.ear),
    ET = {
      cat: [0.56, 0.66, -0.5],
      bunny: [0.3, 0.74, -2],
      prick: [0.56, 0.7, -1],
      fold: [0.56, 0.7, -1],
      drop: [0.9, 0.36, -1],
      long: [0.84, 0.5, -1],
      hound: [0.82, 0.52, -1.8],
    }[d.ear],
    ears = [-1, 1].map((s) => {
      const g = new T.Group(),
        f = {
          prick: (x, y, z) => {
            const w = 3.5 * (1 - (y + 1) / 7.8);
            return Math.max(
              (Math.abs(x - s * (y + 1) * 0.12) - w) * 0.9,
              Math.abs(z - y * 0.16) - 1.2 - 0.12 * w,
              -y - 2,
              y - 6.2,
            );
          },
          cat: (x, y, z) => {
            if (d.tip && s > 0 && y > 3) return 9;
            const w = 3.2 * (1 - (y + 1) / 6.4);
            return Math.max((Math.abs(x - s * (y + 1) * 0.16) - w) * 0.9, Math.abs(z) - 0.9 - 0.1 * w, -y - 2, y - 5);
          },
          bunny: (x, y, z) => Math.max(ell(x, y, z, s * 0.8, 6, -1.2, 1.9, 8, 1.5), -y - 1.5),
          fold: (x, y, z) =>
            Math.min(
              cap(x, y, z, [0, -1, 0], [s * 1.3, 3.4, 0], 2.8, 1.8),
              cap(x, y, z, [s * 1.3, 3.2, 0.6], [s * 2.2, 0.4, 3], 1.9, 0.8),
            ),
          drop: (x, y, z) =>
            Math.max(
              ell(x, y, z, s * 0.9, -3, 0, 1.5, 5.2, 3.7),
              Math.abs(z - 0.4) - 3.3 * (1 - Math.max(0, -y - 1) / 9),
            ) +
            fz(x, y, z) * 0.35,
          long: (x, y, z) => ell(x, y, z, s * 1.5, -5, 0, 2, 7.4, 3.5) + fz(x, y, z) * 0.6,
          hound: (x, y, z) => ell(x, y, z, s * 1.2, -4.4, 0.6, 1.4, 5.8, 3.5),
        }[d.ear];
      g.add(
        V(
          f,
          q('ear', (x, y, z) => {
            if (d.ear == 'bunny') return z > -0.6 && y > 0 && y < 12 && Math.abs(x - s * 0.8) < 0.9 ? pink : 0;
            if (d.ear != 'prick' && d.ear != 'cat') return 0;
            const k = d.ear == 'prick' ? [3.5, 7.8, 0.12, 0.16] : [3.2, 6.4, 0.16, 0];
            return z > y * k[3] + 0.5 && y > -1 && Math.abs(x - s * (y + 1) * k[2]) < k[0] * (1 - (y + 1) / k[1]) - 1.3
              ? pink
              : 0;
          }),
          [-7, -14, -6],
          [7, 15, 6],
          7,
        ),
      );
      g.position.set((s * Math.round(hr * ET[0])) / per, Math.round(hr * ET[1]) / per, Math.round(ET[2]) / per);
      g.rotation.z = up ? -s * 0.08 : s * 0.1;
      head.add(g);
      return g;
    });
  if (d.bow) {
    const b = V(
      (x, y, z) =>
        Math.min(
          ell(x, y, z, -2.4, 0, 0, 2.2, 1.7, 1.2),
          ell(x, y, z, 2.4, 0, 0, 2.2, 1.7, 1.2),
          ell(x, y, z, 0, 0, 0.4, 1.1, 1.1, 1.2),
        ),
      () => d.scarf,
      [-6, -3, -3],
      [6, 3, 3],
      1,
    );
    b.position.set(0, (hh + 1.6) / per, 3 / per);
    head.add(b);
  }
  const hy = R + 5,
    hz = L + 4;
  body.add(head);
  tail.add(
    V(
      {
        cat: (x, y, z) =>
          Math.min(
            cap(x, y, z, [0, 0, 0], [0, 2, -5], 1.4, 1.3),
            cap(x, y, z, [0, 2, -5], [0, 9, -7], 1.3, 1.2),
            cap(x, y, z, [0, 9, -7], [0, 12, -5], 1.2, 1.1),
          ),
        curl: (x, y, z) => {
          const a = Math.atan2(y - 4, z + 1),
            r = Math.hypot(y - 4, z + 1);
          return a > -2 && a < -0.9 ? 9 : Math.hypot(r - 4.2, x) - 2;
        },
        sickle: (x, y, z) =>
          Math.min(
            cap(x, y, z, [0, 0, 0], [0, 6.5, -3.4], 1.7, 2.3),
            cap(x, y, z, [0, 6.5, -3.4], [0, 11.5, -1.2], 2.3, 2),
            cap(x, y, z, [0, 11.5, -1.2], [0, 13.2, 2.6], 2, 0.9),
          ),
        plume: (x, y, z) => cap(x, y, z, [0, 0, 0], [0, 7, 3], 2.2, 3.4) + fz(x, y, z),
        flag: (x, y, z) =>
          Math.min(
            cap(x, y, z, [0, 0, 0], [0, 2.4, -14], 1.8, 1.2),
            Math.max(ell(x, y, z, 0, -0.6, -8, 1.3, 3.8, 6.6), y - 2.6),
          ) +
          fz(x, y, z) * 0.7,
        whip: (x, y, z) => cap(x, y, z, [0, 0, 0], [0, 3.4, -12], 1.6, 0.6),
        nub: (x, y, z) => ell(x, y, z, 0, 0.8, -0.8, 1.7, 1.7, 2.2),
        pom: (x, y, z) =>
          Math.min(
            cap(x, y, z, [0, 0, 0], [0, 6, -1.6], 1, 0.9),
            ell(x, y, z, 0, 8.4, -2, 3, 3, 3) + fz(x, y, z) * 0.5,
          ),
      }[d.tail],
      q('tail'),
      [-6, -7, -20],
      [6, 16, 9],
      9,
    ),
  );
  tail.position.set(0, (R * 0.55) / per, (-L * 0.55 - R * 0.8) / per);
  body.add(tail);
  const r2 = R * 0.34 + 0.4,
    legs = [0, 1, 2, 3].map((i) => {
      const g = new T.Group(),
        hind = i > 1;
      g.add(
        V(
          (x, y, z) => {
            // a front leg is a straight column that thins to the wrist; a hind leg has a full thigh that runs
            // forward to the knee, a shank that runs back to the hock, and a thin part from there down
            const thin = Math.max(1.1, r2 - 0.8),
              limb = hind
                ? Math.min(
                    cap(x, y, z, [0, 1, -0.6], [0, -H * 0.42, 0.9], r2 + 1.3, r2 + 0.1),
                    cap(x, y, z, [0, -H * 0.42, 0.9], [0, -H * 0.72, -0.9], r2 + 0.1, thin),
                    cap(x, y, z, [0, -H * 0.72, -0.9], [0, -H + 2, 0], thin, thin),
                  )
                : cap(x, y, z, [0, 1, 0], [0, -H + 2, 0], r2 + 0.5, thin);
            let s = smin(limb, Math.max(ell(x, y, z, 0, -H + 1.7, 1.1, r2 + 0.4, 2.2, r2 + 1.3), -H - y), 1.2);
            if (d.feather)
              s = smin(s, ell(x, y, z, 0, hind ? -H * 0.3 : -H * 0.45, -r2 - 0.3, 1.2, H * 0.36, 1.6), 1.5);
            return s + fz(x, y, z) * 0.35;
          },
          q('leg', (x, y, z) => (z > r2 + 1 && y < -H + 2 && Math.abs(Math.abs(x) - 1) < 0.5 ? d.dark : 0)),
          [-6, -H - 1, -7],
          [6, 6, 8],
          11 + i,
        ),
      );
      rig.add(g);
      return g;
    });
  const P = (g, x, y, z, rx = 0, sy = 1) => {
      g.position.set(x / per, y / per, z / per);
      g.rotation.set(rx, 0, 0);
      g.scale.y = sy;
    },
    w = R * 0.56,
    A = { n: null, t: 0 };
  const base = (p) => {
    head.position.set(0, hy / per, hz / per);
    head.rotation.set(0, 0, 0);
    rig.position.set(0, 0, 0);
    rig.rotation.set(0, 0, 0);
    if (p == 'stand') {
      P(body, 0, H + R * 0.62, 0);
      head.rotation.x = -0.1;
      [
        [-w, L * 0.5],
        [w, L * 0.5],
        [-w, -L * 0.55],
        [w, -L * 0.55],
      ].forEach(([x, z], i) => P(legs[i], x, H, z));
    }
    if (p == 'sit') {
      const t = L > 15 ? -0.42 : -0.62,
        y = R * 0.95 + L * 0.55 * Math.sin(-t);
      P(body, 0, y, 0, t);
      head.rotation.x = -t - 0.16;
      const fy = Math.max(H * 0.9, y + L * 0.5 * Math.sin(-t) - 2),
        z = L * 0.5 * Math.cos(t) + 2 + (d.skirt ? R * 0.5 : 0);
      P(legs[0], -w, fy, z, 0, fy / H);
      P(legs[1], w, fy, z, 0, fy / H);
      P(legs[2], -w - 1.6, r2 + 0.8, -L * 0.35, -1.5, 0.95);
      P(legs[3], w + 1.6, r2 + 0.8, -L * 0.35, -1.5, 0.95);
    }
    if (p == 'lie') {
      P(body, 0, R * 0.9, 0);
      head.rotation.x = -0.06;
      P(legs[0], -w, r2 + 0.2, L * 0.55, -1.52);
      P(legs[1], w, r2 + 0.2, L * 0.55, -1.52);
      P(legs[2], -w - 2, r2 + 0.4, -L * 0.4, -1.5, 0.9);
      P(legs[3], w + 2, r2 + 0.4, -L * 0.4, -1.5, 0.9);
    }
  };
  const a = {
    root,
    headY: () => new T.Vector3().setFromMatrixPosition(head.matrixWorld),
    pose(p) {
      this.p = p;
      base(p);
      return this;
    },
    act(n, t) {
      A.n = n;
      A.t = t;
    },
    tick(t) {
      const k = t * 2 + id.charCodeAt(0) + id.charCodeAt(1),
        c = A.n && ACTS[A.n],
        pr = c ? (t - A.t) / c[0] : 2;
      if (pr >= 1 || pr < 0) A.n = null;
      const n = A.n,
        h = n ? hold(pr) : 0,
        go = this.gait || 0;
      base(go ? 'stand' : (n && c[1]) || this.p);
      if (go) {
        const f = t * (7 + 20 / H) * Math.sqrt(go);
        legs.forEach((l, i) => {
          const s = S3(f + (i == 0 || i == 3 ? 0 : Math.PI));
          l.rotation.x = s * 0.52 * Math.min(1, go);
          l.position.y += (Math.max(0, Math.cos(f + (i == 0 || i == 3 ? 0 : Math.PI))) * 0.7) / per;
        });
        body.position.y += (Math.abs(S3(f)) * 0.7) / per;
        head.rotation.x += S3(f * 2) * 0.03;
      }
      let wag = this.p == 'lie' ? 1.5 : 4.5,
        amp = d.tail == 'sickle' ? 0.3 : d.nose ? 0.12 : 0.5,
        happy = false;
      if (!n) {
        head.rotation.z = S3(k * 0.45) > 0.72 ? 0.2 : S3(k * 0.45) < -0.85 ? -0.16 : 0;
        head.position.y += (S3(k * 1.3) > 0 ? 0.5 : 0) / per;
      } else {
        // the whole back end goes along with a happy tail
        wag = 14;
        amp *= 1.7;
        body.rotation.y = S3(t * wag) * 0.05;
      }
      if (n == 'pet') {
        happy = true;
        head.rotation.z = h * S3(t * 5) * 0.22;
        head.rotation.x -= h * 0.2;
        ears[1].rotation.x = -h * 0.3;
        head.position.y -= (h * (0.6 + 0.5 * S3(t * 10))) / per;
      }
      if (n == 'paw') {
        const l = legs[0];
        l.rotation.x = -h * (1.25 + 0.12 * S3(t * 9));
        l.position.y += (h * 1.5) / per;
        l.position.z += (h * (d.skirt ? 2.5 : 0)) / per;
        head.rotation.z = -h * 0.16;
      }
      if (n == 'roll' || n == 'belly') {
        const edge = 0.88 / c[0],
          g = ease(pr / edge) * ease((1 - pr) / edge),
          // a rabbit only flops over on its side
          side = d.ear == 'bunny' || d.bun;
        rig.rotation.z = g * (side ? 1.4 : Math.PI);
        rig.position.y = (g * R * (side ? 0.9 : 1.9) + S3(g * Math.PI) * R * (side ? 0 : 0.5)) / per;
        head.position.y += (g * (R - hr * 0.85 - hy)) / per;
        head.position.z += (g * 3) / per;
        legs.forEach((l, i) => {
          l.rotation.x += g * (1 + 0.3 * S3(t * 9 + i * 1.7));
        });
        head.rotation.x += g * 0.2;
        body.rotation.y = g * S3(t * 7) * 0.1;
        happy = g > 0.5;
      }
      if (n == 'spin') {
        rig.rotation.y = ease(pr) * Math.PI * 4;
        rig.position.y = (Math.abs(S3(pr * Math.PI * 4)) * 3) / per;
      }
      if (n == 'bow') {
        const f = h * 0.36,
          dy = L * 0.5 * S3(f);
        body.rotation.x = f;
        body.position.y -= (h * R * 0.12) / per;
        head.rotation.x -= f * 1.15;
        for (const i of [0, 1]) {
          legs[i].rotation.x = -h * 1.1;
          legs[i].position.y -= (h * Math.min(H * 0.5, dy + 1.5)) / per;
        }
        rig.position.z = (h * S3(t * 12) * 0.6) / per;
        wag = 18;
      }
      if (n == 'tilt') head.rotation.z = h * 0.42;
      if (n == 'hop') {
        const j = Math.abs(S3(pr * Math.PI * 3));
        rig.position.y = (j * 6) / per;
        rig.rotation.x = -j * 0.1;
        legs.forEach((l, i) => (l.rotation.x = (i < 2 ? -1 : 1) * j * 0.4));
      }
      if (n == 'nibble') {
        head.rotation.x -= h * 0.22;
        head.position.z += (h * (0.8 + 0.5 * S3(t * 15))) / per;
        happy = pr > 0.55;
      }
      if (n == 'shake') {
        rig.rotation.z = h * S3(t * 42) * 0.13;
        head.rotation.z = -h * S3(t * 42) * 0.3;
        ears.forEach((e, i) => (e.rotation.x = h * S3(t * 42 + i) * 0.5));
        happy = true;
      }
      if (n == 'swat') {
        const l = legs[pr < 0.5 ? 0 : 1];
        l.rotation.x = -h * (0.9 + 0.7 * S3(t * 17));
        l.position.y += (h * 2) / per;
        body.rotation.x = -h * 0.14;
        head.rotation.x += h * 0.1;
      }
      if (n == 'eat') {
        const f = h * Math.min(0.5, H / 24);
        body.rotation.x = f;
        body.position.y -= (h * L * 0.12) / per;
        for (const i of [0, 1]) {
          legs[i].scale.y = 1 - h * 0.16;
          legs[i].position.y *= 1 - h * 0.16;
        }
        head.position.y -= (h * R * 0.55) / per;
        head.position.z += (h * R * 0.45) / per;
        head.rotation.x = h * (0.62 + 0.12 * S3(t * 13)) - f * 0.3;
        happy = pr > 0.7;
      }
      if (n == 'eat' || n == 'bow') {
        const f = body.rotation.x,
          u = body.position.y * per + Math.cos(f) * head.position.y * per - S3(f) * head.position.z * per,
          lo = n == 'eat' ? hr * 0.8 + mc * 0.25 : hr * 0.95;
        if (u < lo) head.position.y += (lo - u) / Math.cos(f) / per;
      }
      tail.rotation.y = S3(t * wag + k * 0.1) * amp;
      ears[0].rotation.x = S3(k * 0.8) > 0.93 || (n == 'pet' && S3(t * 10) > 0.3) ? 0.22 : 0;
      tongue.visible = !d.nose && !(this.p == 'lie' && !n) && n != 'eat';
      const blink = happy || S3(k * 0.73) > 0.992;
      open.forEach((e) => (e.visible = !blink));
      shut.forEach((e) => (e.visible = blink));
      return n;
    },
  };
  a.pose(pose);
  root.scale.setScalar(d.s);
  return a;
}
// held up in the right hand when it rains
const umbrella = (col) =>
  vox(
    (x, y, z) =>
      Math.min(
        Math.max(Math.abs(Math.hypot(x, y + 12, z) - 36) - 0.7, 12 - y),
        cap(x, y, z, [0, -18, 0], [0, 25, 0], 0.6),
      ),
    (x, y, z) =>
      y < 11.5 ? '#4a3a34' : Math.floor((Math.atan2(z, x) / Math.PI + 1) * 4) % 2 ? col : css2(shade(col, 1.22)),
    [-28, -20, -28],
    [28, 27, 28],
    32,
    3,
  );
// hair, hats and glasses, in the head's own space: the face looks along +z and the head is a ball of about 8
const bobCut = (x, y, z) => Math.max(ell(x, y, z, 0, -1.4, -1.4, 9.8, 8.8, 8.8), z - 2.2, -7.6 - y);
const HAIR = {
  bun: (x, y, z) => ell(x, y, z, 0, 3, -9, 3.6, 3.6, 3.4),
  short: () => 9,
  bob: bobCut,
  long: (x, y, z) => Math.min(bobCut(x, y, z), ell(x, y, z, 0, -7, -6, 7.8, 11.5, 3.6)),
  twin: (x, y, z) => {
    const a = Math.abs(x);
    return Math.min(ell(a, y, z, 10, 1.6, -2.6, 3, 3, 3), cap(a, y, z, [10.6, 0, -2.6], [11.6, -7, -1.6], 2.5, 1.1));
  },
  pony: (x, y, z) =>
    Math.min(ell(x, y, z, 0, 5.4, -9, 2.6, 2.6, 2.6), cap(x, y, z, [0, 5, -10.6], [0, -6, -12], 2.8, 1.3)),
  curl: (x, y, z) =>
    Math.max(
      ell(x, y, z, 0, 1.7, -0.8, 10.6, 10, 10.2) + noise(x * 0.75, y * 0.75, z * 0.75) * 2.2,
      z - 4.6 + Math.max(0, 3.4 - y) * 1.3,
    ),
};
const HATS = {
  straw: (x, y, z) =>
    Math.min(
      Math.max(Math.hypot(x, z + 0.6) - 14, Math.abs(y - 5 - Math.hypot(x, z) * -0.05) - 0.7),
      Math.max(ell(x, y, z, 0, 5, -0.6, 10, 7, 9.8), 5 - y),
    ),
  beanie: (x, y, z) =>
    Math.min(Math.max(ell(x, y, z, 0, 1.6, -0.6, 10.2, 10, 10), 3.4 - y), ell(x, y, z, 0, 13, -0.6, 2.7, 2.7, 2.7)),
  cap: (x, y, z) =>
    Math.min(
      Math.max(ell(x, y, z, 0, 2, -0.6, 10, 9.4, 9.8), 4 - y),
      Math.max(ell(x, y, z, 0, 4.6, 7.6, 7.4, 1.5, 7.4), 5 - z),
    ),
  beret: (x, y, z) =>
    Math.min(ell(x, y, z, 1.4, 8.2, -1.4, 11, 3.4, 10.6), cap(x, y, z, [1.4, 10, -1.4], [1.4, 13, -1.4], 0.8)),
  flower: (x, y, z) => {
    let s = ell(x, y, z, 8.4, 5.4, 3.6, 1.5, 1.5, 1.7);
    for (let i = 0; i < 5; i++)
      s = Math.min(
        s,
        ell(x, y, z, 8.4 + 2.1 * Math.cos(i * 1.257 + 0.3), 5.4 + 2.1 * S3(i * 1.257 + 0.3), 3.2, 1.5, 1.5, 1.2),
      );
    return s;
  },
};
const GLASS = {
  round: (x, y, z) => {
    const a = Math.abs(x);
    return Math.max(
      Math.min(Math.abs(Math.hypot(a - 4, y - 0.5) - 3.1) - 0.42, Math.max(a - 1, Math.abs(y - 0.5) - 0.5)),
      Math.abs(z - 7.5) - 0.5,
    );
  },
  sun: (x, y, z) => {
    const a = Math.abs(x);
    return Math.max(
      Math.min(Math.hypot(a - 3.4, (y - 0.4) * 1.15) - 2.6, Math.max(a - 1.4, Math.abs(y - 1.2) - 0.6)),
      Math.abs(z - 7.6) - 0.7,
    );
  },
};
// The small things of a face, in the head's voxels: eyes two wide and three tall with a glint, a brow a row above them, cheeks and a smile. The fringe's lower edge stays above the brows.
const LOOKS = {
  fringe: (x) => 4.3 + Math.abs(((x + 10.2) % 3.4) - 1.7) * 0.8,
  face(x, y) {
    const a = Math.abs(x);
    if (Math.abs(a - 3.3) < 0.9 && y > -1 && y < 1.9) return y > 0.9 && (x > 0 ? x < 3 : x < -3) ? 'glint' : 'eye';
    if (Math.abs(a - 3) < 0.9 && y > 3 && y < 4) return 'brow';
    if (Math.hypot(a - 5.2, y + 2.2) < 1.3) return 'blush';
    if (a < 1.9 && Math.abs(y + 3.4 - (a > 1 ? 0.9 : 0)) < 0.5) return 'mouth';
    return '';
  },
  // eyes shut for an eighth of a second, every four seconds or so
  blink: (t, ph) => (t * 0.23 + ph) % 1 < 0.03,
  // where a ponytail or pigtails are tied: above this height, where they leave the head
  tie: { pony: 3.4, twin: 0.3 },
};
// A person: legs, a trunk that bends at the hips, two arms that can reach for a spot in the world. `at` holds the spots for [right, left] hand, `low` how far they kneel, `lean` how far they bend, `grip` what is in each hand.
const DOWN = new T.Vector3(0, -1, 0);
function person(o) {
  let brolly = null;
  const per = 32,
    g = new T.Group(),
    rig = new T.Group(),
    up = new T.Group(),
    c = {
      skin: '#f2c79d',
      hair: '#4a2d25',
      top: '#e9b63e',
      ov: '#3f6f8c',
      boot: '#b8452d',
      rain: '#c43c35',
      eye: '#2a1a18',
      hs: 'bun',
      bot: 'bib',
      hat: '',
      hatc: '#e3b04b',
      glass: '',
      ...o,
    },
    // a lighter edge of a cloth, or a darker one where the cloth is already light
    trim = (k, f = 1.28) => css2(shade(k, hex(k)[1] > 190 ? 2 - f : f)),
    ovD = css2(shade(c.ov, 0.74)),
    ovL = trim(c.ov, 1.22),
    topL = trim(c.top),
    // a leg is a thigh with a shin hung on it at the knee, 5 below the hip: it bends to walk, to kneel and to sit
    shins = [],
    legs = [-1, 1].map((e) => {
      const leg = (x, y, z) =>
          Math.min(cap(x, y, z, [0, -10, 0], [-0.2 * e, 0, 0], 2.3), ell(x, y, z, 0.1 * e, -10.5, 1, 2.6, 1.9, 3.6)),
        paint = (x, y, z) => {
          // boots with a sole, a cuff and laces
          if (y < -8)
            return y < -11.4
              ? css2(shade(c.boot, 0.6))
              : y > -9
                ? trim(c.boot)
                : z > 1.4 && z < 2.6 && Math.abs(x) < 0.6 && y > -10
                  ? '#f2ecdd'
                  : c.boot;
          // socks on bare legs, a rolled cuff on trousers, a hem on shorts
          if (c.bot == 'skirt' || (c.bot == 'short' && y < -3.5)) return y < -6 ? '#f4efe2' : c.skin;
          return y < -7 || (c.bot == 'short' && y < -2.5) ? ovL : c.ov;
        },
        m = vox(leg, paint, [-5, -5, -5], [5, 4, 7], per, 21),
        s = vox(
          (x, y, z) => leg(x, y - 5, z),
          (x, y, z) => paint(x, y - 5, z),
          [-5, -8, -5],
          [5, 1, 7],
          per,
          21,
        );
      s.position.y = -5 / per;
      m.add(s);
      shins.push(s);
      m.position.set((e * 2.6) / per, 12 / per, 0);
      m.receiveShadow = s.receiveShadow = false;
      rig.add(m);
      return m;
    }),
    b = vox(
      (x, y, z) =>
        Math.min(
          cap(x, y, z, [0, 12, 0], [0, 19, 0], 5.2, 4.3),
          c.bot == 'skirt' ? Math.max(Math.hypot(x, z) - 5.4 - (14 - y) * 0.5, y - 14, 6 - y) : 9,
        ),
      (x, y, z) => {
        const a = Math.abs(x),
          bib = c.bot == 'bib';
        if (y < 14.5) {
          // a waistband and a hem on a skirt; a belt with a buckle on trousers; two pockets behind
          if (c.bot == 'skirt') return y > 13.4 || y < 7.3 ? ovL : c.ov;
          if (!bib && y > 13.4) return z > 3 && a < 1 ? '#e3c07a' : ovD;
          return z < -2.6 && Math.abs(a - 2.3) < 1.2 && y > 10.9 && y < 12.6 ? ovD : c.ov;
        }
        if (bib) {
          // the bib with its pocket, a button on each corner, and straps over the shoulders and down the back
          if (z > 2 && Math.abs(a - 2.5) < 0.4 && Math.abs(y - 17.5) < 0.6) return '#f2cd69';
          if (z > 2 && a < 2.6 && y < 18) return a < 1.6 && y > 15.9 && y < 16.9 ? ovD : c.ov;
          if (Math.abs(a - 2.1) < 0.8) return c.ov;
        } else if (z > 3 && x > 0 && x < 1 && y < 19 && Math.floor(y) % 2 == 0) return topL;
        // a collar that opens in front
        return y > (z > 0 ? 18.6 + a * 0.6 : 19.4) ? topL : c.top;
      },
      [-11, 5, -11],
      [11, 26, 11],
      per,
      21,
    );
  b.receiveShadow = false;
  g.add(rig);
  rig.add(up);
  up.add(b);
  up.position.y = 12 / per;
  const arm = vox(
      (x, y, z) => Math.min(cap(x, y, z, [0, 0, 0], [0, -7.4, 0], 1.9, 1.7), ell(x, y, z, 0, -8.8, 0.2, 1.9, 1.8, 2)),
      (x, y) => (y < -7 ? c.skin : y < -5.9 ? topL : c.top),
      [-3, -12, -3],
      [3, 3, 3],
      per,
      24,
    ),
    grip = [],
    // hair lies on the head down to a toothed fringe in front and to a slanting line behind the ears
    hairAt = (x, y, z) =>
      Math.min(
        Math.max(
          ell(x, y, z, 0, 1.2, -0.8, 9.2, 8.6, 8.8),
          Math.min(z - 4.2 + Math.max(0, 4 - y) * 1.3, LOOKS.fringe(x) - y),
        ),
        HAIR[c.hs](x, y, z),
      ),
    hairD = css2(shade(c.hair, 0.8)),
    paint = {
      eye: c.eye,
      glint: '!#fff6e8',
      brow: css2(shade(c.hair, 0.72).map((v, i) => Math.round(v * 0.55 + hex(c.skin)[i] * 0.45))),
      blush: css2(hex(c.skin).map((v, i) => Math.round(v * 0.6 + [236, 112, 110][i] * 0.4))),
      mouth: '#a8503f',
    },
    rest = [-1, 1].map((e) => new T.Quaternion().setFromUnitVectors(DOWN, new T.Vector3(e * 2.4, -8, 2.4).normalize())),
    arms = [-1, 1].map((e, i) => {
      const a = new T.Group(),
        h = new T.Group();
      a.add(i ? arm.clone() : arm);
      h.position.y = -9.4 / per;
      a.add(h);
      grip.push(h);
      a.position.set((e * 4.7) / per, 7 / per, 0);
      a.quaternion.copy(rest[i]);
      up.add(a);
      return a;
    });
  for (const a of arms) a.children[0].receiveShadow = false;
  const h = vox(
    // the head, its hair, two ears and a nose
    (x, y, z) =>
      Math.min(
        ell(x, y, z, 0, 0, 0, 8, 7.6, 7.4),
        hairAt(x, y, z),
        ell(Math.abs(x), y, z, 8.1, -0.6, 0.4, 1.3, 1.9, 1.5),
        ell(x, y, z, 0, -0.8, 7.4, 1, 0.8, 0.8),
      ),
    (x, y, z) => {
      if (hairAt(x, y, z) < 0) {
        // a band in the shirt's colour where the hair is tied; darker strands that run down from the crown
        const sh = ell(x, y, z, 0, 1.2, -0.8, 9.2, 8.6, 8.8);
        if (y > LOOKS.tie[c.hs] && HAIR[c.hs](x, y, z) < 0 && sh > -0.3 && sh < 1.1) return c.top;
        const g = S3(Math.atan2(x, z + 0.8) * 9 + y * 0.4);
        return g > 0.6 ? hairD : c.hair;
      }
      return (z > 1.5 && paint[LOOKS.face(x, y)]) || c.skin;
    },
    [-15, c.hs == 'long' ? -19 : -10, -15],
    [15, 13, 12],
    per,
    22,
  );
  for (const [f, k] of [
    [HATS[c.hat], c.hatc],
    [GLASS[c.glass], c.glass == 'sun' ? '#3a2c2a' : '#a8763a'],
  ])
    if (f)
      h.add(
        vox(
          f,
          (x, y, z) =>
            c.hat == 'flower' && k == c.hatc
              ? Math.hypot(x - 8.4, y - 5.4) < 1.3
                ? '#f2cd69'
                : k
              : k == c.hatc &&
                  ((c.hat == 'straw' && y > 5.6 && y < 7.4 && Math.hypot(x, z) < 10.5) ||
                    (c.hat == 'beanie' && (y < 5.4 || y > 11.6)))
                ? css2(shade(k, c.hat == 'straw' ? 0.55 : 1.25))
                : k,
          [-15, -4, -15],
          [15, 17, 17],
          per,
          23,
        ),
      );
  // eyelids: hidden but for a blink
  const lids =
      !PAPER &&
      vox(
        (x, y, z) => Math.max(Math.abs(Math.abs(x) - 3) - 1.1, Math.abs(y - 0.5) - 1.6, Math.abs(z - 7.5) - 0.55),
        (x, y) => (y < 0 ? c.eye : c.skin),
        [-5, -2, 6],
        [5, 3, 9],
        per,
        25,
      ),
    ph = Math.random();
  if (lids) {
    lids.scale.z = 0.8;
    lids.position.z = 0.9 / per;
    lids.castShadow = lids.visible = false;
    h.add(lids);
  }
  h.receiveShadow = false;
  h.position.y = 16 / per;
  up.add(h);
  g.scale.setScalar(c.s || 1);
  const q = new T.Quaternion(),
    w = new T.Vector3(),
    X = new T.Vector3(1, 0, 0);
  return {
    root: g,
    head: h,
    gait: 0,
    at: [null, null],
    low: 0,
    lean: 0,
    grip,
    arms,
    wave: 0,
    sit: 0,
    // 1 while sitting on the ground with the legs out in front
    floor: 0,
    hip: (12 / per) * (c.s || 1),
    tick(t) {
      const wet = AIR.kind == 'rain' && !this.indoor;
      if (wet && !brolly && !c.dry) {
        brolly = umbrella(c.rain);
        brolly.position.set(7 / per, 20 / per, 3 / per);
        brolly.userData.walker = 1;
        up.add(brolly);
      }
      if (brolly) brolly.visible = wet && !this.busy;
      if (lids) lids.visible = LOOKS.blink(t, ph);
      const k = this.t == null ? 1 : Math.min(1, Math.max(0, t - this.t) * 9);
      this.t = t;
      this.l = (this.l || 0) + (this.low - (this.l || 0)) * k;
      this.n = (this.n || 0) + (this.lean - (this.n || 0)) * k;
      const f = t * 8.5,
        u = this.gait ? Math.abs(S3(f)) * 0.8 : S3(t * (this.say ? 15 : 2)) > 0 ? (this.say ? 0.9 : 0.5) : 0,
        // down on one knee: the rear shin folds back until the knee is on the ground, the front foot stays where it stood
        B = this.l * 1.5,
        fl = (this.fl = (this.fl || 0) + ((this.floor ? 1 : 0) - (this.fl || 0)) * k),
        d = 7 * (1 - Math.cos(B)) * (1 - fl) + 9.6 * fl,
        A = Math.acos(Math.max(-0.2, (5 - 7 * (1 - Math.cos(B))) / 5));
      rig.position.y = -d / per;
      up.rotation.x = this.n;
      legs.forEach((l, i) => {
        const sw = this.gait * S3(f + i * Math.PI),
          // on the way forward the foot is lifted: the knee bends most just after the leg starts its swing
          lift = this.gait * Math.max(0, S3(f + i * Math.PI + 1.9)),
          th = this.sit
            ? -1.45
            : (sw * 0.55 - lift * 0.25 + (i ? -A : 0.12 * this.l)) * (1 - fl) + (-1.38 + 0.1 * i) * fl,
          sh = this.sit ? 1.4 : (lift * 0.95 + (i ? A : B)) * (1 - fl) + (0.22 + 0.2 * i) * fl;
        l.rotation.set(th, 0, (i ? 1 : -1) * 0.14 * fl);
        shins[i].rotation.x = sh;
      });
      b.position.y = (this.gait * u - 12) / per;
      h.position.y = (16 + u) / per;
      h.rotation.x = -this.n * 0.35;
      // an arm points at its spot and stretches a little to touch it; a free one swings with the step
      arms.forEach((a, i) => {
        const s = this.at[i];
        let z = 1;
        if (s) {
          up.updateWorldMatrix(true, false);
          up.worldToLocal(w.copy(s)).sub(a.position);
          z = Math.max(0.6, Math.min(1.5, (w.length() * per) / 9.6));
          q.setFromUnitVectors(DOWN, w.normalize());
        } else if (!i && t < this.wave) {
          w.set(-0.45 + 0.3 * S3(t * 14), 1, 0.25).normalize();
          q.setFromUnitVectors(DOWN, w);
        } else {
          q.copy(rest[i]);
          if (this.gait && !(i && brolly?.visible))
            q.premultiply(new T.Quaternion().setFromAxisAngle(X, this.gait * S3(f + i * Math.PI) * -0.7));
        }
        a.quaternion.slerp(q, s ? Math.min(1, k * 1.6) : k);
        a.scale.y += (z - a.scale.y) * k;
      });
    },
  };
}
