// Animals waiting at the shelter, as many as the player likes to take in.
// Everything about one follows from its id: d (a dog) or p (another animal), its place in data/new.json, x, and a number that settles age, story and character.
// So a save only needs the ids, and entries of new.json may be added at the end but never moved.
const COATS = {
  plain: (p, x, y, z, n, d) => (p == 'ear' && d.ear == 'cat' && n[2] > 0.5 ? '#d9a49a' : p == 'ear' ? d.dark : d.base),
  beard: (p, x, y, z, n, d) =>
    p == 'head'
      ? z > 3.5 && (y < -0.6 || Math.hypot(Math.abs(x) - 2.8, y - 4.4) < 1.3)
        ? d.light
        : d.base
      : (p == 'leg' && y < -2) || (p == 'body' && (y < -3 || (z > 8 && y < 0)))
        ? d.light
        : p == 'ear'
          ? d.dark
          : d.base,
  york: (p, x, y, z, n, d) =>
    p == 'head' || p == 'leg' ? d.light : p == 'ear' ? '#b57f45' : p == 'body' && (z > 6 || y < -5) ? d.light : d.base,
  patch: (p, x, y, z, n, d) =>
    p == 'ear'
      ? d.dark
      : p == 'head'
        ? Math.abs(x) > 1.6 && y > -1.2 && z < 6
          ? d.dark
          : d.base
        : p == 'tail'
          ? d.dark
          : p == 'body' && y > -2.5 && noise(x * 0.5 + 3, y * 0.4, z * 0.42 + 1) > 0.12
            ? d.dark
            : d.base,
  tux: (p, x, y, z, n, d) =>
    (p == 'head' && z > 1.5 && (y < -1.4 || (Math.abs(x) < 1 && y < 2))) ||
    (p == 'body' && ((z > 6.5 && y < 3) || y < -3.2)) ||
    (p == 'leg' && y < -5)
      ? d.light
      : p == 'ear' && n[2] > 0.5
        ? '#8a6266'
        : d.base,
  calico: (p, x, y, z, n, d) => {
    if (p == 'ear') return x > 0 ? d.light : d.dark;
    if (p == 'head') return y > 0.6 && Math.abs(x) > 1 ? (x > 0 ? d.light : d.dark) : d.base;
    if (p == 'leg' || y < -2.6) return d.base;
    const v = noise(x * 0.5, y * 0.4 + 7, z * 0.45);
    return p == 'tail' ? (y > 5 ? d.dark : d.light) : v > 0.18 ? d.light : v < -0.2 ? d.dark : d.base;
  },
  tortie: (p, x, y, z, n, d) => (noise(x * 0.8, y * 0.8 + 4, z * 0.8) > 0.12 ? d.light : p == 'ear' ? d.dark : d.base),
  van: (p, x, y, z, n, d) =>
    p == 'tail' || p == 'ear' || (p == 'head' && y > 3 && Math.abs(x) > 1) ? d.dark : p == 'leg' ? d.light : d.base,
  bun: (p, x, y, z, n, d) =>
    p == 'ear' ? (n[2] > 0.5 ? '#d9a9a0' : d.dark) : p == 'body' && y < -4 ? d.light : p == 'tail' ? d.light : d.base,
  dutch: (p, x, y, z, n, d) =>
    p == 'ear'
      ? d.dark
      : p == 'head'
        ? Math.abs(x) < 1.6 || z > 5.5
          ? d.light
          : x > 0
            ? d.dark
            : d.base
        : p == 'tail' || (p == 'body' && z < 0)
          ? d.base
          : d.light,
};
// which answer of the setup page an animal of new.json falls under
const tasteOf = ([, k, , kg]) => (k == 'dog' ? (kg < 10 ? 'small' : kg < 25 ? 'mid' : 'big') : k);
globalThis.newOf = (N, id) => {
  const [i, s] = id.slice(1).split('x').map(Number),
    q = N.kinds[i];
  return q && (q[1] == 'dog') == (id[0] == 'd') ? { i, s, q } : null;
};
// n animals nobody has met yet, all of different breeds as long as there are enough
globalThis.rollNew = (N, kind, n, taste = {}, r = Math.random) => {
  const l = N.kinds.map((q, i) => [q, i]).filter(([q]) => (kind ? q[1] == kind : taste[tasteOf(q)] !== -1)),
    out = [];
  while (l.length && out.length < n) {
    const m = l
      .map((e) => [r(), e])
      .sort((a, b) => a[0] - b[0])
      .slice(0, n - out.length);
    for (const [, [q, i]] of m) out.push(`${q[1] == 'dog' ? 'd' : 'p'}${i}x${(r() * 1e5) | 0}`);
  }
  return out;
};
function newcomers(W, X, N) {
  const make = { bird, lizard, snake };
  // makes an animal known to every part of the game, whether it moves in or not
  G.known = (id) => {
    const old = G.all.find((a) => a.id == id);
    if (old) return old;
    const e = newOf(N, id);
    if (!e) return null;
    const { i, s, q } = e,
      [n, kind, sheet, kg, t, c, p] = q,
      // a steady number from 0 to m - 1 for question k
      h = (k, m) => {
        let a = Math.imul(s * 37 + k + 1, 0x9e3779b1);
        a = Math.imul(a ^ (a >>> 15), 0x85ebca6b);
        return ((a ^ (a >>> 13)) >>> 0) % m;
      },
      of = (k, l) => l[h(k, l.length)],
      [past, first, need, change] = of(1, N.past[kind]),
      v = of(2, N.voice[kind]),
      T0 = KIN[t] || DOGS[t],
      a = {
        id,
        more: i,
        kind: n,
        get name() {
          return NAMES[id] || n;
        },
        age: `${yearsOf(id)}살`,
        size: kind == 'dog' ? sizeOf(kg) : W_KIND[kind],
        past,
        first,
        need,
        change,
        fav: of(
          3,
          W.foods.filter((f) => f[6].includes(kind)),
        )[0],
        line: kind == 'dog' ? { ...v, hi: v.hi[0] } : undefined,
      };
    if (make[t]) BODY[id] = () => make[t](p);
    else DOGS[id] = { ...T0, ...p, s: (p.s || T0.s) * (0.94 + h(4, 13) / 100), coat: COATS[c] || T0.coat };
    if (kind != 'dog') SORT[id] = kind;
    G.KG[id] = kg;
    G.nature[id] = { ...v, say: {}, mind: v.mind.map((m, j) => Math.max(1, Math.min(5, m + h(5 + j, 3) - 1))) };
    G.ways.home[id] = sheet < 0 ? G.ways.home.bori : wayOf(G.ways, n, sheet);
    G.ways.walk[id] = [(v.mind[0] - 3) * 0.3 + 0.2, 0.65, 1.8 + v.mind[2] * 0.25];
    G.ways.yard[id] = v.yard || [];
    G.ways.yard.rest[id] = G.ways.yard[kind].rest;
    PETSAY[id] = { hi: v.hi, pet: v.pet };
    G.all.push(a);
    return a;
  };
  G.join = (id) => {
    if (!G.known(id) || G.more.includes(id)) return;
    G.more.push(id);
    if (id[0] == 'd') {
      G.st[id] = newState(id);
      G.take(id);
    }
  };
  // background of an <i> that shows the animal
  G.pic = (id) => {
    const a = G.all.find((a) => a.id == id),
      i = W.dogs.indexOf(a);
    return a.more >= 0
      ? cellCss('img/new.webp', 8, 7, a.more)
      : i >= 0
        ? cellCss('img/dog/px.webp', 3, 2, i)
        : cellCss('img/pets.webp', 2, 3, X.pets.indexOf(a));
  };
  // an id of another version of the game is left out
  G.more = G.more.filter(G.known);
  G.kin = G.kin.filter((k) => G.all.some((a) => a.id == k));
}
const W_KIND = { cat: '고양이', rabbit: '토끼', bird: '새', lizard: '도마뱀', snake: '뱀' };
