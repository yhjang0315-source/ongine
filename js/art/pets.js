// Cats, a rabbit, a bird, a lizard and a snake. The first three reuse the dog sculptor with their own ears, nose and tail; the others have their own bodies.
// small faces need eyes on a grid twice as fine, or the glint covers the pupil
const eyeball = (w, h, per, iris, slit) =>
  vox(
    (x, y, z) => ell(x, y, z, 0, 0, 0, w * 2, h * 2, 3.2),
    (x, y, z) =>
      x < 0 && x > -1.1 && y > 0.9 && y < 2.1 && z > 0
        ? '!#ffffff'
        : (slit && Math.abs(x) > 0.9) || (!slit && y < -h)
          ? iris
          : '#17100f',
    [-5, -7, -5],
    [5, 7, 5],
    per * 2,
    37,
  );
const PETS = {
  gyul: {
    s: 0.74,
    L: 8.6,
    R: 4.9,
    leg: 9.4,
    hr: 6.6,
    hh: 0.9,
    cheek: 0.9,
    my: -1.9,
    mz: [2.4, 1.7, 1.4],
    ear: 'cat',
    tip: 1,
    tail: 'cat',
    fl: 0.25,
    slit: 1,
    nose: '#d98a84',
    eye: '#d9952f',
    base: '#e0913f',
    light: '#fbf3e4',
    dark: '#bd6a24',
    scarf: '#8a2f3c',
    coat(p, x, y, z, n, d) {
      const a = Math.abs(x),
        band = S3(z * 1.15 + y * 0.25) > 0.45;
      if (p == 'head')
        return (y < -1.6 && z > 1.5) || (a < 1.2 && z > 5 && y < 1)
          ? d.light
          : y > 2.6 && S3(x * 2.1) > 0.2 && z > -2
            ? d.dark
            : a > 4.6 && S3(y * 2) > 0.5
              ? d.dark
              : d.base;
      if (p == 'body') return (z > 7.5 && y < 2) || y < -3.4 ? d.light : band && y > -2 ? d.dark : d.base;
      if (p == 'leg') return y < -5.5 ? d.light : S3(y * 1.4) > 0.6 ? d.dark : d.base;
      if (p == 'tail') return S3(y * 1.3) > 0.3 || y > 10 ? d.dark : d.base;
      return n[2] > 0.5 ? '#f0b9a4' : d.base;
    },
  },
  bam: {
    s: 0.5,
    L: 5.2,
    R: 4.6,
    leg: 5.6,
    hr: 7.2,
    hh: 0.92,
    cheek: 0.9,
    my: -1.9,
    mz: [2.2, 1.6, 1.1],
    ear: 'cat',
    tail: 'cat',
    fl: 0.7,
    slit: 1,
    nose: '#5a4a50',
    eye: '#d8cf4a',
    base: '#35323d',
    light: '#f6f1e8',
    dark: '#2a2732',
    scarf: '#e0b23a',
    coat(p, x, y, z, n, d) {
      return p == 'ear' ? (n[2] > 0.5 ? '#8a6266' : d.dark) : d.base;
    },
  },
  mochi: {
    s: 0.66,
    L: 5.4,
    R: 6.6,
    leg: 4.4,
    hr: 6.4,
    hh: 0.94,
    cheek: 0.95,
    my: -1.5,
    mz: [2.7, 2, 1.8],
    ear: 'bunny',
    tail: 'nub',
    fl: 0.9,
    nose: '#d99a9c',
    eye: '#4a2a2a',
    base: '#fbf8f2',
    light: '#fffefb',
    dark: '#efe8de',
    scarf: '#d9738a',
    coat(p, x, y, z, n, d) {
      if (p == 'ear') return n[2] > 0.5 ? '#f0c3bd' : d.dark;
      return p == 'body' && y < -4.5 ? '#ece6dc' : d.base;
    },
  },
};
Object.assign(DOGS, PETS);
// Cockatiel, 32 cm from crest to tail. Same calls as dog().
// p: colours of another parrot, without the crest
function bird(p = {}) {
  const per = 60,
    V = (f, c, lo, hi, sd) => vox(f, c, lo, hi, per, sd),
    root = new T.Group(),
    body = new T.Group(),
    head = new T.Group(),
    {
      g = '#9aa0a6',
      dk = '#7b8188',
      ye = '#f6dd6a',
      li = '#b4b9bd',
      bar = '#fbf9f3',
      cheek = '#ee8236',
      tip = '#c9c6a0',
      beak: bk = '#8d8a86',
    } = p;
  root.add(body);
  body.add(head);
  body.add(
    V(
      (x, y, z) => smin(ell(x, y, z, 0, 0, 0, 3.4, 5.4, 3.5), ell(x, y, z, 0, 3.6, 1.2, 2.8, 3.2, 2.9), 2),
      (x, y, z) => (z > 1.6 && y < 0 ? li : g),
      [-6, -7, -6],
      [6, 9, 7],
      31,
    ),
  );
  const tail = V(
    // a parrot's tail is about as long as its body and runs to a point
    (x, y, z) => Math.max(cap(x, y, z, [0, 0, 0], [0, -11.5, -9.5], 1.9, 0.6), Math.abs(x) - 1.7),
    (x, y) => (y < -8.5 ? tip : dk),
    [-4, -14, -13],
    [4, 3, 3],
    32,
  );
  tail.position.set(0, -3.2 / per, -2.2 / per);
  body.add(tail);
  const wings = [-1, 1].map((s) => {
    const w = V(
      // folded wings reach down past the rump, their tips over the root of the tail
      (x, y, z) => ell(x, y, z, 0, -4.2, -0.6 - Math.max(0, -y - 4) * 0.25, 1, 6.6, 3),
      (x, y, z) => (z > 0.5 && y < -0.5 && y > -7 ? bar : dk),
      [-3, -13, -7],
      [3, 3, 4],
      33,
    );
    w.position.set((s * 3.4) / per, 3.2 / per, -0.4 / per);
    w.rotation.x = 0.28;
    body.add(w);
    return w;
  });
  head.add(
    V(
      (x, y, z) => ell(x, y, z, 0, 0, 0, 3.2, 3.1, 3.2),
      (x, y, z) => (Math.hypot(z - 0.1, y + 0.9) < 1.35 && Math.abs(x) > 1.8 ? cheek : z > -1.2 || y > 1 ? ye : g),
      [-5, -5, -5],
      [5, 5, 5],
      34,
    ),
  );
  const crest = V(
    (x, y, z) =>
      Math.min(cap(x, y, z, [0, 0, 0], [0, 5.4, -2.6], 0.95, 0.4), cap(x, y, z, [0, 0, -1.2], [0, 3.4, -4], 0.9, 0.4)),
    (x, y) => (y > 3.5 ? '#e3c24a' : ye),
    [-3, -2, -7],
    [3, 8, 3],
    35,
  );
  crest.position.set(0, 2.4 / per, 0);
  if (p.crest !== 0) head.add(crest);
  const beak = V(
    (x, y, z) => Math.max(ell(x, y, z, 0, 0, 0, 1.1, 1.6, 1.5), -z - 0.8),
    () => bk,
    [-3, -3, -3],
    [3, 3, 3],
    36,
  );
  beak.position.set(0, -0.7 / per, 3 / per);
  head.add(beak);
  const eyes = [-1, 1].map((s) => {
    const e = eyeball(0.85, 0.95, per, '#17100f');
    e.position.set((s * 2.5) / per, 0.7 / per, 1.6 / per);
    head.add(e);
    return e;
  });
  for (const s of [-1, 1]) {
    const f = V(
      (x, y, z) => Math.min(cap(x, y, z, [0, 0, 0], [0, 3, 0], 0.6), cap(x, y, z, [0, 0.2, -1.4], [0, 0.2, 1.8], 0.6)),
      () => '#c9a59a',
      [-2, -1, -3],
      [2, 5, 4],
      38,
    );
    f.position.set((s * 1.5) / per, 0, 0);
    root.add(f);
  }
  const at = { n: null, t: 0 },
    M = { puff: 0, hx: 0.1, hy: 0, hz: 0, crest: -0.35 };
  return {
    root,
    gait: 0,
    pose() {
      return this;
    },
    act(n, t) {
      at.n = n;
      at.t = t;
    },
    headY: () => new T.Vector3().setFromMatrixPosition(head.matrixWorld),
    tick(t) {
      const dt = Math.min(0.1, Math.max(0, t - (this.last ?? t))),
        to = (k, v, r) => (M[k] += (v - M[k]) * Math.min(1, dt * r));
      this.last = t;
      const on = at.n && t - at.t < 2.4,
        // a finger at the neck: it holds still, fluffs up and half closes its eyes. Food: it pecks. Anything else: wings out
        pet = on && at.n == 'pet',
        eat = on && (at.n == 'eat' || at.n == 'nibble'),
        a = on && !pet && !eat,
        sing = a || (!on && S3(t * 0.5) > 0.55),
        hop = a ? Math.abs(S3(t * 7)) * 2 : 0,
        peck = eat ? Math.max(0, S3(t * 11)) : 0;
      to('puff', pet ? 1 : 0, 4);
      body.scale.setScalar(1 + M.puff * 0.1 + 0.012 * S3(t * 3.1));
      body.position.y = (7.4 + hop + (!on && S3(t * 2) > 0.4 ? 0.35 : 0) - M.puff * 0.5) / per;
      body.rotation.x = -0.12 + peck * 0.45;
      head.position.set(0, 7.2 / per, 1.8 / per);
      // a bird turns its head in jerks, but not from one picture to the next
      head.rotation.set(
        to('hx', pet ? 0.32 : 0.1 + peck * 0.5 + (sing ? 0.16 * S3(t * 9) : 0), eat ? 30 : 14),
        to('hy', pet || eat ? 0 : S3(t * 0.7) > 0.5 ? 0.5 : S3(t * 0.7) < -0.6 ? -0.5 : 0, 16),
        to('hz', pet ? 0.42 : S3(t * 0.43) > 0.8 ? 0.3 : 0, 9),
      );
      crest.rotation.x = to('crest', pet ? -0.6 : sing ? 0.25 : -0.35, 8);
      wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (a ? 0.5 + 0.4 * S3(t * 22) : 0.04 + M.puff * 0.1)));
      const b = S3(t * 0.9) > 0.985;
      eyes.forEach((e) => (e.scale.y = b ? 0.2 : 1 - M.puff * 0.7));
    },
  };
}
// Bearded dragon, 50 cm with its tail. It nods, and lifts one front foot to wave: that is how the real ones say they mean no harm.
// p: colours of another lizard; spike 0 has smooth sides, tail is its number of links, shell the colour of a turtle's shell or a beetle's wing cases, hop how high a step lifts it
function lizard(p = {}) {
  const per = 60,
    V = (f, c, lo, hi, sd) => vox(f, c, lo, hi, per, sd),
    root = new T.Group(),
    rig = new T.Group(),
    head = new T.Group(),
    {
      g = '#d9a05a',
      dk = '#a8693a',
      li = '#f3dcb0',
      top = '#e9bd7c',
      beard = '#8a5a38',
      spike: thorn = 1,
      tail: links = 3,
      shell,
      hop = 0.4,
      s: size = 1,
    } = p;
  rig.scale.setScalar(size);
  root.add(rig);
  rig.add(head);
  const spike = (x, y, z, s) =>
    Math.max(Math.abs(y) - 0.7, Math.abs((((z % 2.4) + 2.4) % 2.4) - 1.2) - 0.6, x * s - 5.3, 3.4 - x * s);
  rig.add(
    V(
      (x, y, z) =>
        Math.min(
          smin(ell(x, y, z, 0, 0, 0, 4.1, 2.1, 6.4), ell(x, y, z, 0, 0.3, 5.6, 2.3, 1.6, 2.6), 1.6),
          thorn && Math.abs(z) < 5 ? spike(x, y + 0.1, z, x < 0 ? -1 : 1) : 9,
        ),
      (x, y, z) => (y < -0.7 ? li : Math.abs(x) > 3.7 ? li : S3(z * 1.35) > 0.45 ? dk : Math.abs(x) < 0.8 ? top : g),
      [-7, -4, -8],
      [7, 4, 10],
      41,
    ),
  );
  if (shell)
    rig.add(
      V(
        (x, y, z) => Math.max(ell(x, y, z, 0, 0.4, -0.4, 4.9, 3.7, 6.3), 0.3 - y),
        (x, y, z) => (y < 1 || S3(x * 1.5) * S3(z * 1.5) > 0.55 ? dk : shell),
        [-6, 0, -8],
        [6, 5, 7],
        47,
      ),
    );
  head.add(
    V(
      (x, y, z) =>
        Math.min(
          // a wide, flat, three-cornered head: broad at the jaw hinges, narrow at the nose
          smin(ell(x, y, z, 0, 0.4, 1.2, 3.2, 1.8, 2.6), ell(x, y, z, 0, 0, 4, 1.6, 1.2, 2), 1.4),
          Math.max(ell(x, y, z, 0, -1.1, 0.8, 3.9, 1.5, 2.4), S3(x * 3.1) * S3(z * 3.1) - 0.2),
        ),
      (x, y, z) => (y < -1.2 && z < 3.4 ? beard : y < -0.1 ? li : y > 1.5 && S3(z * 2) > 0.5 ? dk : top),
      [-5, -4, -3],
      [5, 4, 7],
      42,
    ),
  );
  const eyes = [-1, 1].map((s) => {
    const e = eyeball(0.62, 0.62, per, '#c98a2f', 1);
    e.position.set((s * 2.5) / per, 1 / per, 2.4 / per);
    e.rotation.y = s * 0.9;
    head.add(e);
    return e;
  });
  const legs = [
    [-1, 4],
    [1, 4],
    [-1, -4],
    [1, -4],
  ].map(([s, z], i) => {
    const l = new T.Group();
    l.add(
      V(
        (x, y, w) =>
          Math.min(
            cap(x, y, w, [0, 0, 0], [s * 3.2, -0.2, i < 2 ? 0.6 : -0.8], 1.1, 0.9),
            cap(x, y, w, [s * 3.2, -0.2, i < 2 ? 0.6 : -0.8], [s * 3.6, -2.2, i < 2 ? 2 : 0.8], 0.9, 0.7),
            ell(x, y, w, s * 3.7, -2.3, i < 2 ? 2.8 : 1.6, 1.1, 0.6, 1.5),
          ),
        (x, y) => (y < -1.9 ? dk : S3(x * 2) > 0.4 ? dk : g),
        [-6, -4, -4],
        [6, 3, 6],
        43 + i,
      ),
    );
    l.position.set((s * 2.6) / per, 0, z / per);
    rig.add(l);
    return l;
  });
  // the tail is three links, so it can trail behind a turn
  const tail = [];
  let at = rig;
  for (let i = 0; i < links; i++) {
    const t = new T.Group(),
      r = 2 - i * 0.6;
    t.add(
      V(
        (x, y, z) => cap(x, y, z, [0, 0, 0], [0, -0.45, -6.2], r, r - 0.6),
        (x, y, z) => (S3(z * 1.35 + i) > 0.4 ? dk : g),
        [-4, -4, -9],
        [4, 4, 3],
        48 + i,
      ),
    );
    t.position.set(0, (i ? -0.45 : -0.1) / per, (i ? -6 : -5) / per);
    at.add(t);
    tail.push(t);
    at = t;
  }
  const A = { n: null, t: 0 },
    M = { calm: 0, y: 3, in: 0, hx: -0.22, hy: 0 };
  return {
    root,
    gait: 0,
    pose(p) {
      this.p = p;
      return this;
    },
    act(n, t) {
      A.n = n;
      A.t = t;
    },
    headY: () => new T.Vector3().setFromMatrixPosition(head.matrixWorld),
    tick(t) {
      const dt = Math.min(0.1, Math.max(0, t - (this.last ?? t))),
        to = (k, v, r) => (M[k] += (v - M[k]) * Math.min(1, dt * r));
      this.last = t;
      const go = this.gait,
        on = A.n && t - A.t < 2.6,
        // under a hand it lies flat with its eyes shut, and one with a shell pulls its head in first; food is snapped up
        pet = on && A.n == 'pet',
        eat = on && (A.n == 'eat' || A.n == 'nibble'),
        a = on && !pet && !eat,
        low = (this.p == 'lie' || pet) && !go,
        snap = eat ? Math.max(0, S3((t - A.t) * 9)) : 0,
        shy = pet && shell ? Math.max(0, 1 - (t - A.t) / 1.3) : 0;
      to('calm', pet ? 1 : 0, 4);
      rig.position.y =
        (to('y', low ? 2.3 : 3, 6) + (go ? Math.abs(S3(t * 9)) * hop : 0.15 + 0.15 * S3(t * 1.6) * (1 - M.calm))) / per;
      rig.rotation.y = go ? S3(t * 9) * 0.1 : 0;
      const nod = !go && (a || (!on && S3(t * 0.6) > 0.86)) ? Math.abs(S3(t * 8)) : 0;
      head.position.set(0, (1 + nod * 1.4 - snap * 0.6) / per, (7 + snap * 1.8 - to('in', shy, 7) * 2.6) / per);
      head.rotation.set(
        to('hx', low ? 0.05 : -0.22, 6) - nod * 0.12 + snap * 0.25,
        to('hy', on ? 0 : S3(t * 0.5) > 0.75 ? 0.45 : S3(t * 0.5) < -0.8 ? -0.4 : 0, 5),
        0,
      );
      legs.forEach((l, i) => {
        l.rotation.set(0, go ? S3(t * 9 + (i == 0 || i == 3 ? 0 : Math.PI)) * 0.5 : 0, 0);
      });
      if (a || (!go && !on && S3(t * 0.37) > 0.95)) legs[0].rotation.z = -0.75 - 0.25 * S3(t * 4);
      tail.forEach((l, i) => (l.rotation.y = go ? S3(t * 9 - i * 0.8) * 0.2 : 0.22 + 0.05 * S3(t * 0.8 + i)));
      const b = S3(t * 0.8) > 0.985;
      eyes.forEach((e) => (e.scale.y = b ? 0.2 : 1 - M.calm * 0.8));
    },
  };
}
// Corn snake, about 90 cm. The body is a chain laid on a curve: a coil at rest, a wave on the move.
// c: colours of another snake
function snake(c = {}) {
  const per = 60,
    N = 34,
    GAP = 2.1,
    root = new T.Group(),
    head = new T.Group(),
    { base: or = '#e0813a', mark: rd = '#b23a24', edge: bk = '#3a211c', li = '#f6e6cf' } = c;
  let k = 0,
    sway = 0.9,
    ph = 0,
    last = 0;
  const link = [or, rd].map((c, j) =>
      vox(
        (x, y, z) => ell(x, y, z, 0, 0, 0, 1.7, 1.6, 2.3),
        (x, y, z) =>
          y < -0.6 ? (Math.abs(x) < 1 && (z | 0) % 2 ? bk : li) : j && y > -0.2 ? (Math.abs(z) > 1 ? bk : rd) : or,
        [-3, -3, -3],
        [3, 3, 3],
        per,
        51 + j,
      ),
    ),
    body = [...Array(N)].map((_, i) => {
      const m = link[i % 3 == 1 ? 1 : 0].clone(),
        s = i < 3 ? 0.8 + i * 0.07 : Math.min(1, 0.3 + (N - i) * 0.07);
      m.scale.set(s, s, 1.05);
      root.add(m);
      return m;
    });
  root.add(head);
  head.add(
    vox(
      (x, y, z) => Math.min(ell(x, y, z, 0, 0, 0, 1.75, 1.2, 2.3), ell(x, y, z, 0, -0.1, 1.9, 1.2, 0.9, 1.6)),
      (x, y, z) => (y < -0.5 ? li : y > 0.7 && Math.abs(Math.abs(x) - 0.9) < 0.5 && z < 0.6 ? rd : or),
      [-3, -3, -4],
      [3, 3, 5],
      per,
      53,
    ),
  );
  // snakes have no eyelids, so these eyes never blink
  for (const s of [-1, 1]) {
    const e = eyeball(0.45, 0.5, per, '#c9542a');
    e.position.set((s * 1.4) / per, 0.5 / per, 1.3 / per);
    e.rotation.y = s * 0.8;
    head.add(e);
  }
  const tongue = vox(
    (x, y, z) =>
      Math.max(Math.abs(y) - 0.5, z < 1.5 ? Math.abs(x) - 0.5 : Math.abs(Math.abs(x) - 0.8) - 0.5, -z, z - 3) - 0.01,
    () => '#c43c35',
    [-2, -1, 0],
    [2, 1, 3],
    per * 2,
    54,
  );
  tongue.position.set(0, -0.4 / per, 3.3 / per);
  head.add(tongue);
  const p = new T.Vector3(),
    q = new T.Vector3(),
    A = { n: null, t: 0 };
  // the coil, link by link from the neck outwards: the turns lie on each other, the head on top in the middle
  // and the tail on the ground outside, the way a resting snake piles itself up
  const coil = [];
  for (let i = 0, a = 1.15, r = 2.2; i <= N + 1; i++) {
    coil.push([Math.cos(a) * r, S3(a) * r, Math.max(0, 7.6 - r) * 1.05]);
    a -= GAP / r;
    r += (GAP / r) * 0.36;
  }
  // where the body is at `s` links behind the head: k blends the coil into the crawl
  const on = (s, t, o) => {
    const i = Math.max(0, Math.min(N, s | 0)),
      f = s - i,
      up = Math.max(0, 1 - s / 6),
      cx = coil[i][0] + (coil[i + 1][0] - coil[i][0]) * f - up * 2,
      cz = coil[i][1] + (coil[i + 1][1] - coil[i][1]) * f + up * 1.5,
      cy = coil[i][2] + (coil[i + 1][2] - coil[i][2]) * f,
      wx = S3(s * 0.5 - t * 6) * 3 * Math.min(1, s / 4),
      wz = 16 - s * GAP * 0.9;
    return o.set(
      (cx + (wx - cx) * k) / per,
      (1.6 + (1 - k) * (cy + up * up * (3 - 2 * up) * 4.5) + k * up * 1.2) / per,
      (cz + (wz - cz) * k) / per,
    );
  };
  return {
    root,
    gait: 0,
    pose() {
      return this;
    },
    act(n, t) {
      A.n = n;
      A.t = t;
    },
    headY: () => new T.Vector3().setFromMatrixPosition(head.matrixWorld),
    tick(t) {
      const dt = Math.min(0.2, Math.max(0, t - last)),
        act = A.n && t - A.t < 2.6,
        // a hand on its back slows it down to a slow sway; at food it strikes once and holds on
        pet = act && A.n == 'pet',
        eat = act && (A.n == 'eat' || A.n == 'nibble'),
        a = act && !pet && !eat,
        hit = eat ? Math.min(1, (t - A.t) * 7) * Math.max(0, 1 - (t - A.t - 1.6) * 2) : 0;
      last = t;
      sway += ((pet ? 0.35 : a ? 3 : 0.9) - sway) * Math.min(1, dt * 3);
      ph += dt * sway;
      k += ((this.gait ? 1 : 0) - k) * Math.min(1, dt * 5);
      body.forEach((m, i) => {
        on(i + 0.6, t, p);
        on(i - 0.2, t, q);
        m.position.copy(p);
        if (q.distanceToSquared(p) > 1e-8) m.lookAt(m.parent.localToWorld(q));
      });
      on(0, t, p);
      head.position.copy(p);
      head.position.x += ((1 - k) * S3(ph) * (pet ? 0.3 : 0.7)) / per;
      head.position.y -= ((1 - k) * (pet ? 1.2 : 0) + hit * 1.5) / per;
      head.position.z += (hit * 4) / per;
      head.rotation.set(k ? 0 : 0.06 + hit * 0.2, (1 - k) * S3(ph * 0.66) * (pet ? 0.12 : 0.35), 0);
      tongue.visible = !hit && ((S3(t * 2.1) > 0.55 && S3(t * 23) > -0.3) || ((a || pet) && S3(t * 20) > 0));
    },
  };
}
// A fish in its round bowl. It circles, and comes to the middle fast when it is fed or looked at.
// p: g the body, li fins and belly, dk the back
function fish(p = {}) {
  const per = 60,
    root = new T.Group(),
    swim = new T.Group(),
    { g = '#f08a3c', li = '#fbe3c0', dk = '#c9632a' } = p,
    bowl = new T.Mesh(
      new T.SphereGeometry(9 / per, 12, 8),
      new T.MeshToonMaterial({
        color: '#bfe3ee',
        transparent: true,
        opacity: 0.38,
        gradientMap: ramp,
        depthWrite: false,
      }),
    ),
    body = vox(
      (x, y, z) =>
        Math.min(
          ell(x, y, z, 0, 0, 0.6, 1.3, 2, 3),
          Math.max(ell(x, y, z, 0, 0, -3.4, 0.5, 2.6, 2), z + 2.2),
          ell(x, y, z, 0, 2.1, 0, 0.4, 1.1, 1.6),
        ),
      (x, y, z) => (z < -2.4 || y > 1.9 || y < -0.8 ? li : y > 1 ? dk : g),
      [-2, -3, -6],
      [2, 4, 4],
      per,
      53,
    ),
    at = { n: null, t: 0 };
  bowl.position.y = 8 / per;
  bowl.scale.y = 0.85;
  for (const s of [-1, 1]) {
    const e = eyeball(0.3, 0.3, per, '#17100f');
    e.position.set((s * 1.15) / per, 0.5 / per, 2.3 / per);
    e.rotation.y = s * 1.2;
    body.add(e);
  }
  swim.add(body);
  root.add(swim, bowl);
  return {
    root,
    gait: 0,
    pose() {
      return this;
    },
    act(n, t) {
      at.n = n;
      at.t = t;
    },
    headY: () => new T.Vector3().setFromMatrixPosition(swim.matrixWorld),
    tick(t) {
      const a = at.n && t - at.t < 2.6,
        w = t * (a ? 2.6 : 0.8),
        r = a ? 2 : 4.4;
      swim.position.set((S3(w) * r) / per, (7.6 + S3(t * 0.7) * 1.4) / per, (Math.cos(w) * r) / per);
      swim.rotation.y = w + Math.PI / 2;
      body.rotation.y = S3(t * (a ? 14 : 7)) * 0.3;
    },
  };
}
const BODY = { chorong: bird, draco: lizard, corn: snake },
  animal = (id, pose) => BODY[id]?.() ?? dog(id, pose);
