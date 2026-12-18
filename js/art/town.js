// Breeds from the guide out on the map: owners walk them along the roads of each region. Who is out changes daily; bad weather keeps most at home.
const spots = (x, y, z, f = 1.15) => noise(x * f + 2, y * f, z * f + 5),
  face = (x) => Math.abs(x);
globalThis.KIN = {
  corgi: {
    n: '펨브로크 웰시코기',
    s: 0.9,
    L: 12,
    R: 6,
    leg: 5,
    hr: 7.4,
    hh: 0.9,
    cheek: 0.76,
    mz: [2.9, 2.7, 6.4],
    ear: 'prick',
    tail: 'nub',
    fl: 0.5,
    eye: '#3a2114',
    base: '#d8913f',
    light: '#fdf6e8',
    dark: '#b9732c',
    scarf: '#3f8a86',
    coat(p, x, y, z, n, d) {
      if (p == 'head') return (face(x) < 1.2 && z > 1) || (y < -2.6 && z > 1) ? d.light : d.base;
      if (p == 'body') return (z > 8.5 && y < 5) || y < -3 ? d.light : d.base;
      if (p == 'leg') return d.light;
      return p == 'tail' ? d.base : d.dark;
    },
  },
  shiba: {
    n: '시바견',
    s: 0.8,
    L: 9.5,
    R: 5.8,
    leg: 12.4,
    hr: 7.4,
    hh: 0.92,
    cheek: 0.8,
    my: -2.3,
    mz: [2.9, 2.6, 5.8],
    ear: 'prick',
    tail: 'curl',
    fl: 0.4,
    eye: '#33201a',
    base: '#d27f3c',
    light: '#fbf0dd',
    dark: '#b5652a',
    scarf: '#4f6fa8',
    coat(p, x, y, z, n, d) {
      const a = face(x);
      if (p == 'head')
        return z > 2 && (y < -1.8 || (a > 3.6 && y < 0.6) || Math.hypot(a - 2.8, y - 4.6) < 1) ? d.light : d.base;
      if (p == 'body') return y < -2.6 || (z > 9 && y < 1.5) ? d.light : d.base;
      if (p == 'leg') return y < -6 || z < -1.5 ? d.light : d.base;
      if (p == 'tail') return n[2] > 0.3 ? d.light : d.base;
      return d.dark;
    },
  },
  poodle: {
    n: '토이 푸들',
    s: 0.75,
    L: 6.5,
    R: 6.3,
    leg: 8,
    hr: 7.8,
    hh: 1.04,
    mz: [2.7, 2.5, 6],
    ear: 'long',
    tail: 'pom',
    fl: 1.5,
    eye: '#2a1a14',
    base: '#c98d5c',
    light: '#dba877',
    dark: '#b0764a',
    scarf: '#c43c35',
    coat(p, x, y, z, n, d) {
      return spots(x, y, z, 1.6) > 0.2 ? d.light : p == 'ear' ? d.dark : d.base;
    },
  },
  husky: {
    n: '시베리안 허스키',
    s: 1.12,
    L: 11,
    R: 6.6,
    leg: 13.2,
    hr: 7.6,
    hh: 0.94,
    cheek: 0.76,
    my: -2.3,
    mz: [3, 2.8, 7],
    ear: 'prick',
    tail: 'sickle',
    fl: 0.7,
    eye: '#6fb4dc',
    base: '#59636f',
    light: '#f7f6f2',
    dark: '#434c57',
    scarf: '#d9532c',
    coat(p, x, y, z, n, d) {
      const a = face(x);
      if (p == 'head')
        return z > 1 && (y < -1 || (a > 3 && y < 2) || Math.hypot(a - 2.9, y - 4) < 1.4) ? d.light : d.base;
      if (p == 'body') return y < -1.4 || (z > 9.5 && y < 2) ? d.light : d.base;
      if (p == 'leg') return y > 1 && z < 0 ? d.base : d.light;
      if (p == 'tail') return n[2] < -0.2 ? d.light : d.base;
      return d.dark;
    },
  },
  beagle: {
    n: '비글',
    s: 0.86,
    L: 9.5,
    R: 6,
    leg: 10,
    hr: 7,
    hh: 0.9,
    mz: [3.3, 3, 6.4],
    ear: 'hound',
    tail: 'whip',
    fl: 0.15,
    eye: '#3a2114',
    base: '#3b3230',
    light: '#fbf6ec',
    dark: '#a8622e',
    scarf: '#e0a52e',
    coat(p, x, y, z, n, d) {
      if (p == 'head') return z > 3 && (face(x) < 1.1 || y < -1.8) ? d.light : '#bd7639';
      if (p == 'body') return y < -2.4 || (z > 9 && y < 3) ? d.light : y < 1 || z > 7 || z < -9 ? '#bd7639' : d.base;
      if (p == 'leg') return y < -1 || (z > 0 && y < 3) ? d.light : '#bd7639';
      if (p == 'tail') return z < -8 ? d.light : d.base;
      return d.dark;
    },
  },
  dalma: {
    n: '달마시안',
    s: 1.12,
    L: 11,
    R: 6,
    leg: 15,
    hr: 7,
    hh: 0.9,
    mz: [3.1, 2.9, 7.6],
    ear: 'drop',
    tail: 'whip',
    fl: 0.1,
    eye: '#3a2114',
    base: '#faf8f2',
    light: '#fffefa',
    dark: '#2b2930',
    scarf: '#b8452d',
    coat(p, x, y, z, n, d) {
      if (p == 'ear') return d.dark;
      return spots(x, y, z, p == 'head' ? 1.5 : 1.2) > (p == 'head' ? 0.5 : 0.4) ? d.dark : d.base;
    },
  },
  border: {
    n: '보더 콜리',
    s: 1.02,
    L: 11,
    R: 6.4,
    leg: 13,
    hr: 7.2,
    hh: 0.9,
    mz: [2.8, 2.6, 7.4],
    ear: 'fold',
    tail: 'flag',
    fl: 0.9,
    eye: '#4a2a18',
    base: '#2e2d36',
    light: '#f8f6f0',
    dark: '#25242c',
    scarf: '#4f8f4a',
    feather: 1,
    coat(p, x, y, z, n, d) {
      if (p == 'head') return (face(x) < 1.3 && z > 1) || (z > 6 && y < 0.5) ? d.light : d.base;
      if (p == 'body') return (z > 7.5 && z < 12) || (z > 9 && y < 3) || y < -4 ? d.light : d.base;
      if (p == 'leg') return y < -5 || (z > 0 && y < 0) ? d.light : d.base;
      if (p == 'tail') return z < -10 ? d.light : d.base;
      return d.dark;
    },
  },
  frenchie: {
    n: '프렌치 불도그',
    s: 0.86,
    L: 7.4,
    R: 7,
    leg: 6.2,
    hr: 8.2,
    hh: 0.9,
    cheek: 0.95,
    my: -2.4,
    mz: [4.4, 3.3, 2.6],
    ear: 'prick',
    tail: 'nub',
    fl: 0.1,
    eye: '#2a1a14',
    base: '#cfa87c',
    light: '#ead2b0',
    dark: '#a98058',
    scarf: '#5f86b5',
    coat(p, x, y, z, n, d) {
      if (p == 'head') return z > 5 && y < 0.4 ? '#4a3a34' : d.base;
      if (p == 'body') return z > 7 && y < 1 ? d.light : d.base;
      return p == 'ear' ? d.dark : d.base;
    },
  },
  pom: {
    n: '포메라니안',
    s: 0.66,
    L: 5,
    R: 7.2,
    leg: 5,
    hr: 7.4,
    hh: 0.94,
    mz: [2.3, 2.1, 4.4],
    ear: 'prick',
    tail: 'plume',
    fl: 1.3,
    eye: '#231512',
    base: '#dd9148',
    light: '#f2c489',
    dark: '#c27a35',
    scarf: '#d9738a',
    coat(p, x, y, z, n, d) {
      if (p == 'tail') return d.light;
      if (p == 'body') return y < -2 || (z > 4 && y < 3) ? d.light : d.base;
      if (p == 'head') return z > 3 && y < -1.5 ? d.light : d.base;
      return p == 'ear' ? d.dark : d.base;
    },
  },
  shihtzu: {
    n: '시추',
    s: 0.76,
    L: 7.4,
    R: 6.8,
    leg: 5.2,
    hr: 8.2,
    hh: 0.92,
    mz: [4.2, 3, 2.6],
    ear: 'long',
    tail: 'plume',
    fl: 1.2,
    eye: '#231512',
    base: '#b98a5a',
    light: '#fbf6ec',
    dark: '#96683e',
    scarf: '#8a6bb0',
    bow: 1,
    skirt: 1,
    coat(p, x, y, z, n, d) {
      if (p == 'head') return face(x) < 1.6 || z > 5.5 ? d.light : d.base;
      if (p == 'body') return z > 3 || y < -2.5 ? d.light : d.base;
      if (p == 'ear') return d.dark;
      return d.light;
    },
  },
  grey: {
    n: '그레이하운드',
    s: 1.2,
    L: 12.5,
    R: 5,
    leg: 19.5,
    hr: 6,
    hh: 0.88,
    cheek: 0.78,
    my: -1.8,
    mz: [2.3, 2.1, 8.6],
    ear: 'fold',
    tail: 'whip',
    fl: 0.05,
    eye: '#3a2114',
    base: '#8b8f99',
    light: '#eceae6',
    dark: '#71757f',
    scarf: '#c43c35',
    coat(p, x, y, z, n, d) {
      if (p == 'body') return z > 11 && y < 2 ? d.light : d.base;
      if (p == 'leg') return y < -15 ? d.light : d.base;
      if (p == 'head') return z > 8 ? '#a8abb3' : d.base;
      return d.dark;
    },
  },
  samoyed: {
    n: '사모예드',
    s: 1.12,
    L: 10.5,
    R: 7.8,
    leg: 11.4,
    hr: 8.2,
    hh: 0.92,
    cheek: 0.84,
    my: -2.4,
    mz: [3.1, 2.8, 6],
    ear: 'prick',
    tail: 'curl',
    fl: 1.2,
    eye: '#231512',
    base: '#fbf9f3',
    light: '#fffefb',
    dark: '#ece5d8',
    scarf: '#5f86b5',
    coat(p, x, y, z, n, d) {
      return p == 'ear' || (p == 'body' && y < -5) ? d.dark : p == 'body' ? d.base : d.light;
    },
  },
  dober: {
    n: '도베르만',
    s: 1.2,
    L: 11.5,
    R: 6,
    leg: 17,
    hr: 6.8,
    hh: 0.88,
    cheek: 0.76,
    my: -2,
    mz: [2.7, 2.5, 8],
    ear: 'drop',
    tail: 'nub',
    fl: 0.05,
    eye: '#4a2a18',
    base: '#2a272c',
    light: '#b5713a',
    dark: '#211e23',
    scarf: '#e0a52e',
    coat(p, x, y, z, n, d) {
      const a = face(x);
      if (p == 'head') return (z > 5 && y < -1.6) || (Math.hypot(a - 2.6, y - 4.2) < 0.9 && z > 2) ? d.light : d.base;
      if (p == 'body') return z > 10 && y < 1 && a > 1.2 ? d.light : d.base;
      if (p == 'leg') return y < -8 ? d.light : d.base;
      return d.dark;
    },
  },
  jack: {
    n: '잭 러셀 테리어',
    s: 0.82,
    L: 8,
    R: 5.4,
    leg: 8.6,
    hr: 6.8,
    hh: 0.9,
    mz: [2.7, 2.5, 6.2],
    ear: 'fold',
    tail: 'nub',
    fl: 0.2,
    eye: '#2a1a14',
    base: '#fbf8f0',
    light: '#fffefa',
    dark: '#a8622e',
    scarf: '#3f8a86',
    coat(p, x, y, z, n, d) {
      if (p == 'head') return face(x) > 1.4 && z < 6 ? d.dark : d.light;
      if (p == 'ear') return d.dark;
      if (p == 'body') return z < -5 && y > 0 ? d.dark : d.base;
      return d.light;
    },
  },
  sapsal: {
    n: '삽살개',
    s: 1.08,
    L: 10.5,
    R: 7.4,
    leg: 12,
    hr: 8.4,
    hh: 0.98,
    mz: [4, 3.4, 5],
    ear: 'long',
    tail: 'plume',
    fl: 1.8,
    eye: '#231512',
    base: '#7f8c92',
    light: '#b3bfc3',
    dark: '#69757b',
    scarf: '#b8452d',
    skirt: 1,
    coat(p, x, y, z, n, d) {
      return spots(x, y, z, 0.9) > 0.25 ? d.light : p == 'ear' ? d.dark : d.base;
    },
  },
};
const DRESS = [
  { top: '#d9738a', ov: '#4c5d7a', hair: '#3a2a2a', rain: '#5f86b5', hs: 'pony', bot: 'long' },
  { top: '#f2ecdd', ov: '#6f8f5a', hair: '#8a5a34', rain: '#e98590', hs: 'bob', bot: 'skirt' },
  { top: '#5f86b5', ov: '#4a4440', hair: '#2a2326', rain: '#e8b53a', hs: 'short', bot: 'long' },
  { top: '#8fc0b4', ov: '#7a4a2c', hair: '#c9c2b8', rain: '#3f8a86', hs: 'curl', glass: 'round' },
  { top: '#c43c35', ov: '#39505c', hair: '#5a3a28', rain: '#f2ecdd', hs: 'short', hat: 'beanie', hatc: '#e8b53a' },
];
function town(W, { scene, nav, still }) {
  Object.assign(DOGS, KIN);
  const out = {},
    day = Math.floor(Date.now() / 864e5),
    keys = Object.keys(KIN),
    regs = Object.keys(W.regions);
  const here = (k) => {
    const n = AIR.kind == 'rain' ? 3 : AIR.mood == 'night' || AIR.kind == 'snow' ? 4 : 8;
    return (out[k]?.l || []).filter((w, i) => (w.root.visible = i < n));
  };
  // a smoothed way along free cells from where the owner stands to a random spot on a road
  const plan = (R, w) => {
    const N = (R.nav = nav(R.k)),
      s = N.snap(w.x, w.z, N.main);
    let t = -1;
    for (let i = 0; i < 40; i++) {
      t = R.road[(Math.random() * R.road.length) | 0];
      const [x, z] = N.at(t),
        e = Math.hypot(x - w.x, z - w.z);
      if (e > 9 && e < 34) break;
    }
    const { from } = N.flood(s, t),
      c = [];
    for (let i = t; i >= 0 && i != s && from[i] >= 0; i = from[i]) c.unshift([...N.at(i), N.H[i]]);
    if (c.length < 4) {
      w.wait = 2;
      w.path = null;
      return;
    }
    w.path = c.map((p, i) =>
      [0, 1, 2].map((k) => {
        let a = 0,
          n = 0;
        for (let j = Math.max(0, i - 2); j <= Math.min(c.length - 1, i + 2); j++) {
          a += c[j][k];
          n++;
        }
        return a / n;
      }),
    );
    w.len = [0];
    for (let i = 1; i < c.length; i++)
      w.len.push(w.len[i - 1] + Math.hypot(w.path[i][0] - w.path[i - 1][0], w.path[i][1] - w.path[i - 1][1]));
    w.s = 0;
  };
  const on = (w, s) => {
    const L = w.len;
    s = Math.min(s, L.at(-1));
    let i = 1;
    while (i < L.length - 1 && L[i] < s) i++;
    const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return w.path[i].map((v, k) => w.path[i - 1][k] + (v - w.path[i - 1][k]) * f);
  };
  const turn = (o, a, k) => {
    const e = ((((a - o.a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    o.a += e * Math.min(1, k);
  };
  const put = (w, t) => {
    w.me.root.position.set(w.x, w.y, w.z);
    w.me.root.rotation.y = w.a;
    const d = w.D;
    w.dog.root.position.set(d.x, d.y, d.z);
    w.dog.root.rotation.y = d.a;
    w.me.tick(t);
    w.dog.tick(t);
    w.dog.root.updateMatrixWorld(true);
    const h = new T.Vector3(
        w.x + Math.cos(w.a) * 0.24 + S3(w.a) * 0.12,
        w.y + 0.62,
        w.z - S3(w.a) * 0.24 + Math.cos(w.a) * 0.12,
      ),
      n = w.dog.headY();
    n.y -= 0.1;
    w.rope.position.copy(h).add(n).multiplyScalar(0.5);
    w.rope.scale.z = h.distanceTo(n);
    w.rope.lookAt(n);
  };
  const step = (R, w, dt, t) => {
    let go = 0;
    if (w.wait > 0) {
      w.wait -= dt;
      w.rest += dt;
    } else if (!w.path) plan(R, w);
    else {
      w.rest = 0;
      w.s += dt * w.v;
      const p = on(w, w.s);
      turn(w, Math.atan2(p[0] - w.x, p[1] - w.z), dt * 8);
      [w.x, w.z, w.y] = p;
      go = 1;
      if (w.s >= w.len.at(-1)) {
        w.wait = 3 + Math.random() * 6;
        w.path = null;
      }
    }
    const D = w.D,
      q = w.path ? on(w, w.s + 0.95) : null;
    let g = 0;
    if (q) {
      const ex = q[0] - D.x,
        ez = q[1] - D.z,
        e = Math.hypot(ex, ez),
        m = Math.min(e, dt * (e > 1.5 ? 3.4 : w.v * 1.35));
      if (m > 0.004) {
        D.x += (ex / e) * m;
        D.z += (ez / e) * m;
        g = e > 1.5 ? 1 : 0.75;
        turn(D, Math.atan2(ex, ez), dt * 9);
      }
      D.y += (q[2] - D.y) * Math.min(1, dt * 8);
    }
    w.me.gait = go;
    w.dog.gait = g;
    const ps = w.rest > 1.2 ? w.way[1] : 'stand';
    if (w.ps != ps) {
      w.dog.pose((w.ps = ps));
      if (w.rest > 1.2) w.dog.act(w.way[2], t);
    }
    put(w, t);
  };
  // one pair at a time between frames, so the page stays responsive
  const fill = (k) => {
    const V = W.regions[k],
      p = V.pave || 0,
      R = (out[k] = { k, l: [], t: 0 }),
      N = (R.nav = nav(k)),
      inb = (r, x, z, m) => x > r[0] - m && x < r[0] + r[2] + m && z > r[1] - m && z < r[1] + r[3] + m;
    R.road = [];
    for (let i = 0; i < N.main.length; i++)
      if (N.main[i] >= 0) {
        const [x, z] = N.at(i);
        if (V.roads.some((r) => inb(r, x, z, p - 0.4)) && !(p && V.roads.some((r) => inb(r, x, z, 0.2))))
          R.road.push(i);
      }
    const off = day * 5 + regs.indexOf(k) * 8,
      one = () => {
        const j = R.l.length,
          id = keys[(off + j) % keys.length],
          [x, z] = N.at(R.road[(((j + 0.5) / 8 + 0.04 * S3(day + j)) * R.road.length) | 0]),
          pup = dog(id);
        // the owner is made in a later picture than the dog, so that neither holds up the walk
        setTimeout(() => pair(j, id, x, z, pup), 120);
      },
      pair = (j, id, x, z, pup) => {
        const root = new T.Group(),
          way = G.ways.street[id],
          w = {
            id,
            way,
            n: KIN[id].n,
            x,
            z,
            y: N.y(x, z),
            a: j * 1.7,
            v: (0.85 + 0.1 * (j % 3)) * way[0],
            wait: j * 0.8,
            rest: 0,
            root,
            me: person(DRESS[(day + j) % DRESS.length]),
            dog: pup,
            D: { x: x + 0.5, z: z + 0.5, a: j * 1.7 + 0.4, y: N.y(x, z) },
            rope: new T.Mesh(
              new T.BoxGeometry(0.03, 0.03, 1),
              new T.MeshToonMaterial({ color: KIN[id].scarf, gradientMap: ramp }),
            ),
            met: 0,
          };
        root.add(w.me.root, w.dog.root, w.rope);
        root.traverse((m) => (m.userData.walker = 1));
        R.l.push(w);
        scene(k).add(root);
        here(k);
        put(w, 0);
        if (j < 7) setTimeout(one, 120);
      };
    setTimeout(one, 120);
  };
  return {
    out,
    here,
    tick(k) {
      const R = out[k];
      if (!R) {
        out[k] = { l: [], t: 0 };
        return void setTimeout(fill, 600, k);
      }
      const t = performance.now() / 1000,
        dt = Math.min(0.15, t - R.t);
      if (!R.nav || dt < 0.012) return;
      R.t = t;
      if (!still) for (const w of here(k)) step(R, w, dt, t);
    },
    // the pair your dog has just run into, at most once a minute each
    near(k, x, z, t) {
      const w = here(k).find((w) => t > w.met && Math.hypot(w.D.x - x, w.D.z - z) < 1.5);
      if (w) {
        w.met = t + 60;
        w.wait = 4;
        w.D.a = Math.atan2(x - w.D.x, z - w.D.z);
        w.dog.act(w.way[2], t);
      }
      return w;
    },
    // breed name above each dog, skipping any that would cover a label already in `used`
    tags(host) {
      const E = [];
      return (v, k, used = []) => {
        const l = here(k);
        for (let i = E.length; i < l.length; i++) {
          const e = document.createElement('span');
          e.className = 'lab dogtag';
          host.append(e);
          E.push(e);
        }
        E.forEach((e, i) => {
          const w = l[i];
          if (w && e.n != w.n) {
            e.n = w.n;
            e.textContent = '주인 있음 · ' + w.n;
            e.style.display = '';
            e.w = e.offsetWidth / 2;
            e.h = e.offsetHeight / 2;
          }
          if (!w) return void (e.style.display = 'none');
          const [x, y] = v.project(w.D.x, w.D.y + 0.95, w.D.z),
            Y = y - e.h;
          if (v.lens && Math.hypot(w.D.x - v.lens.at[0], w.D.z - v.lens.at[2]) > 12)
            return void (e.style.display = 'none');
          if (used.some((u) => Math.abs(u[0] - x) < u[2] + e.w && Math.abs(u[1] - Y) < u[3] + e.h))
            return void (e.style.display = 'none');
          e.style.display = '';
          e.style.transform = `translate(${x | 0}px,${y | 0}px) translate(-50%,-100%)`;
          used.push([x, Y, e.w, e.h]);
        });
      };
    },
  };
}
