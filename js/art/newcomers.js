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
const tasteOf = ([, k, , kg]) =>
  k == 'dog' ? (kg < 10 ? 'small' : kg < 25 ? 'mid' : 'big') : k == 'small' ? 'pocket' : k;
// Every breed of the guide can move in as well. Its number is 1000 + 100 × its sheet + its place on the sheet, so breeds.json may grow at the end of a sheet or by a sheet, but nothing in it may move.
// Such an animal wears the body of its kind in the three colours read from its picture (tools/looks.py).
const BOOKAT = 1000,
  // the kinds without ways of their own follow those of a kind that moves alike
  LIKE = { small: 'rabbit', turtle: 'lizard', amphibian: 'lizard', bug: 'lizard', fish: 'snake' },
  // which dog is the model for a sheet of dogs, by weight, and the weight each model was drawn at
  FIT = [
    [5, 'pom', 12, 'beagle', 99, 'haru'],
    [13, 'shiba', 99, 'bori'],
    [9, 'shihtzu', 20, 'shiba', 99, 'husky'],
    [14, 'corgi', 99, 'border'],
    [35, 'border', 99, 'sapsal'],
    [99, 'dober'],
    [10, 'poodle', 99, 'sapsal'],
    [99, 'jack'],
    [99, 'jack'],
    [99, 'beagle'],
    [12, 'shiba', 99, 'grey'],
    [20, 'beagle', 99, 'haru'],
    [5, 'pom', 14, 'shihtzu', 99, 'dober'],
    [16, 'corgi', 35, 'border', 99, 'samoyed'],
    [99, 'beagle'],
    [25, 'beagle', 99, 'dober'],
    [7, 'pom', 14, 'shiba', 99, 'husky'],
  ],
  DREW = {
    pom: 2.5,
    shihtzu: 6,
    poodle: 3,
    jack: 6,
    beagle: 11,
    corgi: 12,
    shiba: 10,
    bori: 18,
    border: 18,
    sapsal: 24,
    husky: 23,
    samoyed: 23,
    haru: 31,
    dober: 35,
    grey: 30,
  },
  // how much larger than an animal of `at` kg, never outside lo to hi
  grown = (kg, at, lo, hi) => Math.max(lo, Math.min(hi, +Math.cbrt(kg / at).toFixed(2)));
// The smallest kinds are drawn larger than life, or nobody would find them on a phone.
// the entry of new.json a breed of the guide would have: [name, kind, sheet, kg, body, coat, colours and shape, where its picture is]
globalThis.bookKind = (N, i) => {
  const s = ((i - BOOKAT) / 100) | 0,
    j = (i - BOOKAT) % 100,
    sh = N.B?.[s],
    b = sh?.[3][j],
    c = N.looks[s]?.[j];
  if (!b || !c || i < BOOKAT) return null;
  const [n, , kg] = b,
    k = sh[4] || 'dog',
    [base, light, dark] = [0, 6, 12].map((o) => '#' + c.slice(o, o + 6)),
    q = (t, coat, p) => [n, k, s, kg, t, coat, p, [s, sh[1], sh[2], j]],
    scaly = { g: base, dk: dark, li: light, top: base, beard: light, spike: 0 };
  if (k == 'dog') {
    const f = FIT[s] || FIT[0],
      x = f.findIndex((m, x) => x % 2 == 0 && kg < m),
      t = x < 0 ? f.at(-1) : f[x + 1];
    return q(t, '', { base, light, dark, z: grown(kg, DREW[t], 0.8, 1.3) });
  }
  return {
    cat: () => q('gyul', '', { base, light, dark, z: grown(kg, 4.5, 0.85, 1.25), ...(s == 19 && { fl: 0.9 }) }),
    rabbit: () =>
      q('mochi', s == 41 ? 'patch' : 'bun', {
        base,
        light,
        dark,
        z: grown(kg, 2, 0.8, 1.4),
        ...(s == 38 ? { ear: 'long', bun: 1 } : s == 39 && { fl: 1.8 }),
      }),
    small: () => q('mochi', 'bun', { base, light, dark, ear: 'cat', z: grown(kg, 0.6, 0.75, 1) }),
    bird: () =>
      q('bird', '', {
        g: base,
        dk: dark,
        li: light,
        ye: light,
        bar: light,
        cheek: base,
        crest: 0,
        tip: dark,
        S: grown(kg, 0.09, 0.75, 2),
      }),
    lizard: () => q('lizard', '', { ...scaly, s: grown(kg, 0.3, 0.85, 1.6) }),
    snake: () => q('snake', '', { base, mark: light, edge: dark, li: light }),
    turtle: () => q('lizard', '', { ...scaly, tail: 1, shell: dark, s: grown(kg, 1.2, 1, 1.6) }),
    // sheet 68 holds the newts and salamanders, which keep their tail and walk
    amphibian: () =>
      q('lizard', '', { ...scaly, ...(s != 68 && { tail: 0, hop: 2.2 }), s: grown(kg, 0.05, 0.85, 1.05) }),
    bug: () => q('lizard', '', { ...scaly, g: dark, tail: 0, shell: base, s: 0.9 }),
    fish: () => q('fish', '', { g: base, li: light, dk: dark }),
  }[k]();
};
// every animal that can come to the shelter as [its entry, its number]: those of new.json, then the rest of the guide
const comers = (N) =>
  (N.comers ||= [
    ...N.kinds.map((q, i) => [q, i]),
    ...(N.B || []).flatMap((sh, s) =>
      sh[3]
        .map((b, j) => BOOKAT + s * 100 + j)
        .filter((i) => !N.kinds.some((q) => q[0] == sh[3][i % 100][0] && q[1] == (sh[4] || 'dog')))
        .map((i) => [bookKind(N, i), i]),
    ),
  ]);
// Colours a breed really comes in, for the one who takes it home to choose from: [name, [[what it is called, base, light, dark, coat], ...]].
// An id that ends in c and a number wears that one; without it the animal wears the colours of its picture in the guide.
const COATHUES = (globalThis.COATHUES = [
  [
    /래브라도/,
    [
      ['옐로', 'e8c98a', 'f6e6c0', 'c9a063'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
      ['초콜릿', '6b4631', '8a6248', '4a2f20'],
    ],
  ],
  [
    /푸들/,
    [
      ['화이트', 'f4efe6', 'ffffff', 'd8cfc0'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
      ['브라운', '7a4f35', '9a6c4e', '553523'],
      ['애프리콧', 'e3a86c', 'f3cfa2', 'c1854a'],
      ['실버', 'a8a8ae', 'c9c9cf', '7f7f86'],
    ],
  ],
  [
    /시바|진돗/,
    [
      ['적색', 'd98b4a', 'f6e8cf', 'b0672e'],
      ['흰색', 'f3ecde', 'ffffff', 'd9cdb8'],
      ['검은색', '2f2a27', 'e9d9b8', '1b1817', 'tux'],
      ['참깨색', 'b98a5c', 'f1e3c8', '5a4433'],
    ],
  ],
  [
    /닥스훈트/,
    [
      ['레드', 'b5652f', 'd08a4e', '8a4720'],
      ['블랙탄', '2b2624', 'b5763c', '191615'],
      ['초콜릿탄', '5e3b28', 'c08a55', '40281b'],
      ['크림', 'e6cfa1', 'f5e8c9', 'c9ab75'],
    ],
  ],
  [
    /포메라니안/,
    [
      ['오렌지', 'e39a4f', 'f6d6a4', 'c0752f'],
      ['화이트', 'f4efe6', 'ffffff', 'd8cfc0'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
      ['크림', 'efdcb4', 'fbf1da', 'd4bb88'],
    ],
  ],
  [
    /치와와/,
    [
      ['폰', 'd9a56a', 'f1d9b0', 'b07f48'],
      ['크림', 'efdcb4', 'fbf1da', 'd4bb88'],
      ['초콜릿', '6b4631', '8a6248', '4a2f20'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
    ],
  ],
  [
    /코커스패니얼/,
    [
      ['버프', 'd9a868', 'f0d3a3', 'b58446'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
      ['초콜릿', '6b4631', '8a6248', '4a2f20'],
    ],
  ],
  [
    /슈나우저$/,
    [
      ['솔트앤페퍼', '8d8d8f', 'd9d9d6', '5a5a5e'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
      ['화이트', 'f4efe6', 'ffffff', 'd8cfc0'],
    ],
  ],
  [
    /퍼그/,
    [
      ['폰', 'dcc09a', 'f0e0c4', '3a302b'],
      ['블랙', '2e2a28', '4a4441', '1b1817'],
    ],
  ],
  [
    /불도그/,
    [
      ['폰', 'd9a56a', 'f1d9b0', 'b07f48'],
      ['화이트', 'f4efe6', 'ffffff', 'd8cfc0'],
      ['브린들', '5a4636', '8a6a4e', '33261c'],
    ],
  ],
  [
    /보더 콜리|허스키/,
    [
      ['블랙', '2e2a28', 'f4f0e8', '1b1817'],
      ['레드', 'a5633a', 'f4f0e8', '7a4525'],
      ['그레이', '8c8c90', 'f4f0e8', '5c5c62'],
    ],
  ],
  [
    /^코리안숏헤어$|코리안 밥테일/,
    [
      ['치즈', 'e5a04c', 'f8e6c4', 'c07a2a'],
      ['고등어', '8a8378', 'd9d2c4', '4a443c'],
      ['턱시도', '2a2725', 'f6f2ea', '171514', 'tux'],
      ['삼색', 'f1ece2', 'f6f2ea', '2e2a28', 'calico'],
      ['올블랙', '2e2a28', '4a4441', '1b1817'],
      ['흰색', 'f4efe6', 'ffffff', 'd8cfc0'],
    ],
  ],
  [
    /햄스터/,
    [
      ['골든', 'd99b55', 'f6ead2', 'a8703a'],
      ['크림', 'efdcb4', 'fbf1da', 'd4bb88'],
      ['세이블', '5c4a40', 'c9b8a8', '3a2e28'],
      ['흰색', 'f4efe6', 'ffffff', 'd8cfc0'],
    ],
  ],
  [
    /사랑앵무/,
    [
      ['초록', '7bbf4a', 'f2e36a', '3a3a34'],
      ['파랑', '5aa6dc', 'f4f4f0', '3a3a44'],
      ['노랑', 'f2d84a', 'fbf0a0', 'd0b030'],
      ['흰색', 'f4f4f0', 'ffffff', 'cfd6dc'],
    ],
  ],
  [
    /왕관앵무/,
    [
      ['노멀 그레이', '8f9296', 'f2dc5a', '5c5f64'],
      ['루티노', 'f6eeb8', 'f6dc50', 'e0d090'],
      ['화이트페이스', '8f9296', 'f4f4f0', '5c5f64'],
      ['펄', 'b9b6a8', 'f2dc5a', '7a776c'],
    ],
  ],
  [
    /^콘스네이크$/,
    [
      ['노멀', 'd9743a', 'f0c9a0', '7a2e1c'],
      ['아멜라니스틱', 'f08a4a', 'fbe9d8', 'e0452e'],
      ['아네리스리스틱', '8a8684', 'd9d5d0', '3e3a38'],
      ['스노우', 'f6dfe0', 'ffffff', 'f0b8c0'],
    ],
  ],
  [
    /^레오파드 게코$/,
    [
      ['노멀', 'd9c15a', 'f4ecd0', '3e342a'],
      ['하이옐로', 'f2d43a', 'fbf2c0', '8a6a2a'],
      ['탠저린', 'f08a2e', 'fbd9a8', 'b5561a'],
      ['블리자드', 'e9e6e0', 'ffffff', 'c9c4bc'],
    ],
  ],
  [
    /금붕어/,
    [
      ['주황', 'f08a3c', 'fbe3c0', 'c9632a'],
      ['홍백', 'f4f0e8', 'ffffff', 'e0452e'],
      ['검정', '33302e', '5a5552', '1b1817'],
      ['캘리코', 'e9d9c8', 'f6f2ea', 'd9743a'],
    ],
  ],
  [
    /베타$/,
    [
      ['빨강', 'c9302e', 'f06a5a', '7a1a1c'],
      ['파랑', '2e5cc9', '6aa0f0', '1a2e7a'],
      ['흰색', 'f0eef0', 'ffffff', 'd0cdd6'],
      ['보라', '7a3ec9', 'b98af0', '45207a'],
    ],
  ],
]);
globalThis.COATS = COATS;
globalThis.huesOf = (name) => COATHUES.find(([r]) => r.test(name))?.[1] || [];
globalThis.newOf = (N, id) => {
  const m = /^(\d+)x(\d+)(?:c(\d))?$/.exec(id.slice(1)) || [],
    [i, s] = [+m[1], +m[2]],
    q = i >= BOOKAT ? bookKind(N, i) : N.kinds[i],
    hue = q && m[3] ? huesOf(q[0])[m[3]] : null;
  return q && (q[1] == 'dog') == (id[0] == 'd') && (!m[3] || hue) ? { i, s, q, hue } : null;
};
// n animals nobody has met yet, all of different breeds as long as there are enough
globalThis.rollNew = (N, kind, n, taste = {}, r = Math.random) => {
  const l = comers(N).filter(([q]) => (kind ? q[1] == kind : taste[tasteOf(q)] !== -1)),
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
  const make = { bird, lizard, snake, fish };
  // those that live in water stay in the house
  G.indoor = new Set();
  // makes an animal known to every part of the game, whether it moves in or not
  G.known = (id) => {
    const old = G.all.find((a) => a.id == id);
    if (old) return old;
    const e = newOf(N, id);
    if (!e) return null;
    const { i, s, q, hue } = e,
      [n, kind, sheet, kg, t, c0, p0, pic] = q,
      // a chosen colour goes to whatever names this body gives its base, its light parts and its dark ones
      tone = hue && {
        base: 1,
        g: 1,
        cheek: 1,
        top: 1,
        light: 2,
        li: 2,
        ye: 2,
        bar: 2,
        beard: 2,
        dark: 3,
        dk: 3,
        tip: 3,
        shell: 3,
      },
      p = hue ? Object.fromEntries(Object.entries(p0).map(([k, v]) => [k, tone[k] && v ? '#' + hue[tone[k]] : v])) : p0,
      c = hue?.[4] || c0,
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
        pic,
        kind: n,
        hue: hue?.[0],
        get name() {
          return NAMES[id] || n;
        },
        age: `${yearsOf(id)}살`,
        size: kind == 'dog' ? sizeOf(kg) : KINDS[kind][0],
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
    if (make[t])
      BODY[id] = () => {
        const o = make[t](p);
        if (p.S) o.root.scale.setScalar(p.S);
        return o;
      };
    else
      DOGS[id] = {
        ...T0,
        ...p,
        s: (p.s || T0.s * (p.z || 1)) * (0.94 + h(4, 13) / 100),
        coat: COATS[c] || T0.coat,
      };
    if (kind != 'dog') SORT[id] = LIKE[kind] || kind;
    if (LIKE[kind]) REAL[id] = kind;
    if (kind == 'fish') G.indoor.add(id);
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
    return a.pic
      ? cellCss(`img/breeds/${a.pic[0]}.webp`, a.pic[1], a.pic[2], a.pic[3])
      : a.more >= 0
        ? cellCss('img/new.webp', 8, 7, a.more)
        : i >= 0
          ? cellCss('img/dog/px.webp', 3, 2, i)
          : cellCss('img/pets.webp', 2, 3, X.pets.indexOf(a));
  };
  // an id of another version of the game is left out
  G.more = G.more.filter(G.known);
  G.kin = G.kin.filter((k) => G.all.some((a) => a.id == k));
}
