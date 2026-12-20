// Reads a dog's age, weight and care levels (0-100, weight in % of its ideal) and decides how it looks. Shared by the page and check.mjs.
globalThis.readDog = (s, kg) => {
  const old = kg > 25 ? 7 : kg > 10 ? 9 : 10.5,
    A = s.age,
    stage = A < 0.8 ? '아기 강아지' : A < 2 ? '청소년견' : A < old * 0.7 ? '성견' : A < old ? '중년견' : '노령견',
    n = [],
    add = (t, d) => n.push([t, d]);
  if (s.health < 35) add('아파요', '누워서 안 일어나요. 약 먹이고 푹 재워 주세요.');
  else if (s.health < 60) add('털이 푸석해요', '건강이 떨어지면 털부터 티가 나요. 진찰받고 약을 먹여요.');
  if (s.clean < 30) add('흙투성이예요', '다리랑 배가 온통 진흙이에요. 목욕 시간.');
  else if (s.clean < 55) add('털이 엉켰어요', '빗질만 해 줘도 풀려요.');
  if (s.weight > 125) add('너무 쪘어요', '목이랑 배가 두툼해졌어요. 간식 줄이고 산책 늘리기.');
  else if (s.weight > 110) add('살이 조금 붙었어요', '허리선이 사라지는 중이에요.');
  else if (s.weight < 80) add('갈비뼈가 보여요', '사료를 하루 두 번으로 늘려 주세요.');
  else if (s.weight < 92) add('조금 말랐어요', '화식이나 캔을 섞어 주면 잘 먹어요.');
  if (s.energy < 35) add('졸려요', '낮잠 재우기.');
  if (stage == '노령견') add('주둥이가 하얘졌어요', '부드러운 죽이 잘 맞아요. 산책은 짧게 여러 번.');
  else if (stage == '중년견') add('흰 털이 나기 시작했어요', '건강 검진 받을 나이예요.');
  else if (A < 0.8) add('머리는 크고 다리는 짧아요', '아직 크는 중이에요. 옷은 다 큰 다음에 맞춰요.');
  if (!n.length) add('건강해요', '털도 반지르르하고 잘 서 있어요.');
  const look =
      s.health < 35
        ? 'ill'
        : A < 0.8
          ? 'puppy'
          : s.clean < 30
            ? 'dirty'
            : s.weight > 125
              ? 'fat'
              : s.weight < 80
                ? 'thin'
                : A >= old
                  ? 'old'
                  : 'adult',
    c = (v) => Math.max(0, Math.min(1, v));
  return {
    look,
    stage,
    old,
    notes: n,
    fits: look == 'adult' || look == 'old',
    grey: look == 'old' || look == 'puppy' ? 0 : c((A - old * 0.7) / (old * 0.45)),
    wide: look == 'fat' || look == 'thin' || look == 'ill' ? 0 : (s.weight - 100) / 100,
    dull: c((70 - s.health) / 70),
    tired: c((35 - s.energy) / 35),
  };
};
// What feeding and exercise do to a dog. One walk is 60 m, one run 40 m.
globalThis.CARE = {
  bath: { clean: 100, mood: -4 },
  brush: { clean: 18, mood: 6 },
  mist: { clean: 12, mood: 6 },
  med: { health: 25 },
  water: { health: 3, energy: 4 },
  ball: { weight: -3, energy: -14, clean: -6, mood: 12 },
  nap: { energy: 100, health: 4 },
  belly: { mood: 8 },
  zoom: { weight: -0.5, energy: -6, mood: 10 },
  drill: { energy: -3, mood: 4 },
  run: { weight: -1.2, energy: -5, clean: -2, health: 1.5, mood: 9 },
  walk: { weight: -0.6, energy: -3, clean: -2, health: 1, mood: 7 },
  pet: { mood: 6 },
  dry: { weight: 2.5, energy: 12, health: 1 },
  fish: { weight: 2, energy: 10, health: 4 },
  senior: { weight: 1, energy: 10, health: 5 },
  can: { weight: 3, energy: 14, mood: 5 },
  fresh: { weight: 2, energy: 15, health: 4 },
  gum: { weight: 0.5, health: 1, mood: 6 },
  jerky: { weight: 1.5, mood: 8 },
  sweet: { weight: 1.5, energy: 4, mood: 6 },
  cheese: { weight: 2.5, mood: 9 },
  pollack: { weight: 0.5, health: 4, energy: 4, mood: 5 },
  melon: { weight: 0.5, energy: 3, mood: 7 },
  bday: { weight: 4, mood: 14 },
  // eaten by the other animals, whose condition is not tracked
  kibble: {},
  tuna: {},
  hay: {},
  seed: {},
  greens: {},
  link: {},
  pellet: {},
  jelly: {},
  carrot: {},
  millet: {},
};
// What time alone does, in hours. Two meals a day keep the weight. It is gentle on purpose: however long the player is away, nobody comes back ill, starved or filthy.
const drift = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
globalThis.elapse = (s, h) => {
  if (!(h > 0)) return s;
  const heavy = Math.max(0, Math.abs(s.weight - 100) - 12),
    grime = Math.max(0, 45 - s.clean);
  if (s.weight > 86) s.weight = drift(s.weight, 86, h * 0.18);
  if (s.clean > 38) s.clean = drift(s.clean, 38, h * 0.4);
  s.energy = Math.min(100, s.energy + h * 9);
  s.mood = drift(s.mood, 50, h * 0.5);
  s.health = drift(s.health, Math.max(38, 94 - heavy * 1.4 - grime * 0.5), h * 0.5);
  return s;
};
// The animal's own basic character, 1 to 5 each (tales.json "mind"). It changes how it moves, tires, eats, learns and makes friends.
globalThis.MIND = ['활발함', '사교성', '용기', '먹성', '고집'];
// a lively dog tires less, a greedy one is happier with a snack
const SNACKS = ['gum', 'jerky', 'sweet', 'cheese', 'pollack', 'melon', 'bday'];
globalThis.care = (s, id, [vim, , , food] = [3, 3, 3, 3, 3]) => {
  for (let [k, v] of Object.entries(CARE[id])) {
    if (k == 'energy' && v < 0) v = Math.round(v * (1.45 - 0.15 * vim));
    if (k == 'mood' && SNACKS.includes(id)) v = Math.round(v * (0.4 + 0.2 * food));
    s[k] = Math.max(k == 'weight' ? 60 : 0, Math.min(k == 'weight' ? 160 : 100, s[k] + v));
  }
  return s;
};
// Affection: how close a dog feels. It only grows. Doing one thing over and over stops helping for the day, so each day asks for a bit of everything.
globalThis.BOND = [
  ['낯선 사이', 0],
  ['얼굴은 아는 사이', 40],
  ['옆에 와서 앉는 사이', 110],
  ['믿는 사이', 220],
  ['단짝', 370],
  ['식구', 560],
];
const GAIN = (globalThis.GAINS = {
    pet: 3,
    meal: 4,
    snack: 4,
    fav: 10,
    bath: 3,
    brush: 5,
    med: 5,
    water: 2,
    ball: 6,
    nap: 2,
    walk: 8,
    run: 8,
    trip: 10,
    sniff: 2,
    meet: 3,
    gift: 12,
    train: 5,
    greet: 2,
    play: 5,
    belly: 5,
    zoom: 6,
    tussle: 6,
    rest: 3,
    chat: 3,
    show: 4,
    help: 8,
    present: 6,
    loved: 12,
    gag: 6,
    heart: 14,
  }),
  FULL = BOND.at(-1)[1];
// The same rules for two animals ('p:id+id') and for a villager ('n:id').
globalThis.PALS = [
  ['서먹한 사이', 0],
  ['얼굴 익힌 사이', 8],
  ['같이 노는 사이', 30],
  ['단짝', 70],
];
globalThis.FOLK = [
  ['이름만 아는 이웃', 0],
  ['인사하는 이웃', 8],
  ['수다 떠는 이웃', 28],
  ['친구', 60],
  ['오랜 친구', 110],
];
globalThis.bondOf = (p, T = BOND) => {
  p = Math.max(0, Math.min(T.at(-1)[1], +p || 0));
  const i = T.findLastIndex((b) => p >= b[1]),
    n = T[i + 1];
  return { p, i, name: T[i][0], next: n ? n[1] : null, part: n ? (p - T[i][1]) / (n[1] - T[i][1]) : 1 };
};
// first three times a day count in full, the next three half, then nothing
// mul: how much this one cares for the act, see feelOf
globalThis.befriend = (s, act, day, T = BOND, mul = 1) => {
  if (s.day != day) {
    s.day = day;
    s.did = {};
  }
  const top = T.at(-1)[1],
    n = s.did[act] || 0,
    a = bondOf(s.bond, T);
  s.did[act] = n + 1;
  const p = Math.min(top, a.p + Math.ceil((n < 3 ? GAIN[act] : n < 6 ? GAIN[act] / 2 : 0) * mul)),
    b = bondOf(p, T);
  s.bond = p;
  return { add: p - a.p, full: a.p == top, up: b.i > a.i ? b.i : 0, name: b.name };
};
// What one animal makes of an act, by its nature (data/tales.json): some things it loves, others it is wary of until it is close enough. Nothing ever lowers the bond.
globalThis.feelOf = (N, act, close) => {
  const k = !N ? '' : N.like.includes(act) ? 'like' : !close && N.wary.includes(act) ? 'wary' : '';
  return { k, mul: k == 'like' ? 1.5 : k == 'wary' ? 0.5 : 1, line: N?.say[act + (k == 'wary' ? '-' : '')] };
};
// What its kind is really like (data/ways.json): when it is lively and how it tends to behave. A kind is a leaning; the nature above is the animal's own.
globalThis.wayOf = (Y, n, sheet) => {
  const [h, t] = Y.types[Y.kinds[n] || Y.sheets[sheet]];
  return [Y.hours[n] ?? h, Y.own[n] || t];
};
globalThis.HOURS = { day: '낮', dusk: '새벽과 해 질 녘', night: '밤' };
globalThis.AWAKE = {
  '': { day: 1, dusk: 1, night: 0.3 },
  day: { day: 1, dusk: 0.6, night: 0.1 },
  dusk: { day: 0.4, dusk: 1, night: 0.7 },
  night: { day: 0.2, dusk: 0.8, night: 1 },
};
globalThis.hearts = (p, T = BOND) => {
  const b = bondOf(p, T);
  return `<span class="hearts" role="img" aria-label="호감도 ${b.i}단계, ${b.name}">${T.slice(1)
    .map((_, i) => `<i style="--f:${Math.max(0, Math.min(1, b.i + (b.next ? b.part : 0) - i)) * 100}%">♥</i>`)
    .join('')}</span>`;
};
// true when the game runs in another language than Korean
globalThis.OTHER = !!globalThis.LANG && LANG != 'ko';
// picks the Korean particle by the last letter; the text of a level-up
globalThis.jo = (w, a, b) => {
  if (OTHER) return w; // no particles: the translations write the name alone
  const c = w.charCodeAt(w.length - 1) - 44032;
  return w + (c >= 0 && c < 11172 && c % 28 ? a : b);
};
// Names come from the player, so anything that could act as markup is removed, both when typed and when loaded.
globalThis.cleanName = (s) =>
  [
    ...String(s ?? '')
      .replace(/[<>&"'`{}\\\p{C}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim(),
  ]
    .slice(0, 12)
    .join('')
    .trim();
globalThis.NAMES = (() => {
  try {
    return Object.fromEntries(
      Object.entries(JSON.parse(localStorage['ongine-names'])).map(([k, v]) => [k, cleanName(v)]),
    );
  } catch {
    return {};
  }
})();
// {은} {이} {을} {과} {} in a text become the name with the right particle; {1이} and {2이} tell two names apart
globalThis.tell = (t, a, b) =>
  t.replace(/\{([12]?)(은|이|을|과|도|)\}/g, (_, k, p) => {
    const n = k == '2' ? b : a;
    return p ? jo(n, p, { 은: '는', 이: '가', 을: '를', 과: '와', 도: '도' }[p]) : n;
  });
globalThis.tieText = (r) => `이제 ‘${r.name}’${jo(r.name, '이에요', '예요').slice(r.name.length)}!`;
// One bag of food holds this many servings.
globalThis.BAG = 3;
globalThis.cleanFood = (q) =>
  Object.fromEntries(
    Object.entries(q || {})
      .filter(([k, n]) => CARE[k] && Number.isInteger(n) && n > 0)
      .map(([k, n]) => [k, Math.min(n, 999)]),
  );
globalThis.cleanMore = (l) =>
  [...new Set(Array.isArray(l) ? l : [])].filter((id) => /^[dp]\d{1,4}x\d{1,5}(c\d)?$/.test(id)).slice(0, 500);
// a newcomer's age and the shape it arrives in, both settled by the number in its id
const numOf = (id) => parseInt(id.split('x')[1]);
globalThis.yearsOf = (id) => 1 + (numOf(id) % (id[0] == 'd' ? 13 : 8));
globalThis.newState = (id, n = numOf(id)) => ({
  age: yearsOf(id),
  weight: 84 + (n % 33),
  clean: 35 + (n % 41),
  energy: 60 + (n % 31),
  health: 72 + (n % 23),
  mood: 35 + (n % 27),
  bond: 0,
});
// What the player owns. Kept in this browser only.
globalThis.G = {
  // earned only by helping neighbours (work.js); affection is counted apart and never pays
  coin: 120,
  own: [],
  // servings left; everybody starts with one plain bag for each kind of animal
  food: { dry: 3, jerky: 3, kibble: 3, hay: 3, seed: 3, greens: 3, link: 3, pellet: 3, jelly: 3 },
  st: {
    bori: { age: 3, weight: 97, clean: 72, energy: 80, health: 90, mood: 50, bond: 0 },
    dubu: { age: 6, weight: 95, clean: 80, energy: 70, health: 84, mood: 40, bond: 0 },
    meok: { age: 5, weight: 102, clean: 75, energy: 78, health: 88, mood: 45, bond: 0 },
    haru: { age: 12, weight: 104, clean: 78, energy: 60, health: 78, mood: 60, bond: 0 },
    kong: { age: 2, weight: 96, clean: 74, energy: 88, health: 92, mood: 45, bond: 0 },
  },
  KG: { bori: 16, dubu: 3, meok: 18, haru: 30, kong: 8 },
  fn: [],
  hex: {},
  // the dogs living with the player. Nobody at first: the first one is whoever the player takes in
  kin: [],
  // everyone taken in from the shelter's daily newcomers, by id (newcomers.js)
  more: [],
  take(id) {
    if (!this.kin.includes(id)) this.kin.push(id);
  },
  part(id) {
    this.kin = this.kin.filter((k) => k != id);
  },
  who: null,
  tint: { hill: {}, sea: {}, city: {} },
  // which house stands in each region, and how far each owned house has been extended
  home: { hill: 'cottage', sea: 'beach', city: 'loft' },
  built: { cottage: 0, beach: 0, loft: 0 },
  read(id) {
    return readDog(this.st[id], this.KG[id]);
  },
  // affection from one act
  ways: {},
  lively(id) {
    return AWAKE[this.ways.home[id][0]][AIR.mood];
  },
  nature: {},
  mind(id) {
    return this.nature[id].mind;
  },
  feel(id, act) {
    return feelOf(this.nature[id], act, bondOf((this.st[id] || this.tieOf('a:' + id)).bond).i > 1);
  },
  tie(id, act) {
    return befriend(this.st[id], act, new Date().toDateString(), BOND, this.feel(id, act).mul);
  },
  // ties other than the player's own with a dog: kept apart, so older saves stay as they are
  ties: (() => {
    try {
      return Object.fromEntries(Object.entries(JSON.parse(localStorage['ongine-ties'])).filter(([, s]) => s.bond >= 0));
    } catch {
      return {};
    }
  })(),
  tieOf(k) {
    return (this.ties[k] ||= { bond: 0 });
  },
  link(k, act, T) {
    const r = befriend(
      this.tieOf(k),
      act,
      new Date().toDateString(),
      T,
      k.startsWith('a:') ? this.feel(k.slice(2), act).mul : 1,
    );
    try {
      localStorage['ongine-ties'] = JSON.stringify(this.ties);
    } catch {}
    return r;
  },
  change() {
    try {
      localStorage.ongine = JSON.stringify([
        this.coin,
        this.own,
        this.st,
        this.home,
        this.built,
        this.kin,
        this.tint,
        this.food,
        this.more,
      ]);
    } catch {}
    this.fn.forEach((f) => f());
  },
};
// Which animals the player would like to meet first (1) or not at all (-1): every kind that can be taken in, with who belongs to it.
globalThis.TASTE = [
  ['small', '소형견', ['dubu', 'kong']],
  ['mid', '중형견', ['bori', 'meok']],
  ['big', '대형견', ['haru']],
  ['cat', '고양이', ['gyul', 'bam']],
  ['rabbit', '토끼', ['mochi']],
  ['bird', '새', ['chorong']],
  ['lizard', '도마뱀', ['draco']],
  ['snake', '뱀', ['corn']],
];
globalThis.cleanTaste = (q) =>
  Object.fromEntries(TASTE.filter(([k]) => q?.[k] === 1 || q?.[k] === -1).map(([k]) => [k, q[k]]));
G.taste = (() => {
  try {
    return cleanTaste(JSON.parse(localStorage['ongine-taste']));
  } catch {
    return {};
  }
})();
G.setTaste = (q) => {
  G.taste = cleanTaste(q);
  try {
    localStorage['ongine-taste'] = JSON.stringify(G.taste);
  } catch {}
};
// 1 liked, 0 neither, -1 not wanted
G.likes = (id) => G.taste[TASTE.find((t) => t[2].includes(id))?.[0]] || 0;
// House colours the player can pick, and the answers of the four setup pages. Both are checked when loaded.
globalThis.HUES = {
  wall: ['#ecdfc2', '#f5efe0', '#f0c9b0', '#cfe0d2', '#c9d9e6', '#b5705a'],
  roof: ['#4c6470', '#7a4a3c', '#3f7fa6', '#b8452d', '#4f7a4a', '#4a5257'],
};
globalThis.cleanTint = (q) =>
  Object.fromEntries(
    ['hill', 'sea', 'city'].map((r) => [
      r,
      Object.fromEntries(['wall', 'roof'].filter((k) => HUES[k].includes(q?.[r]?.[k])).map((k) => [k, q[r][k]])),
    ]),
  );
const whole = (v, a, b) => (Number.isInteger(+v) && v !== '' && v != null && +v >= a && +v <= b ? +v : null);
globalThis.DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
globalThis.cleanWho = (w) => {
  const name = cleanName(w?.name),
    age = whole(w?.age, 5, 99),
    m = whole(w?.m, 1, 12),
    d = m && whole(w?.d, 1, DAYS[m - 1]);
  return name && age
    ? {
        name,
        age,
        m: d ? m : null,
        d: d || null,
        plate: cleanName(w.plate),
        cake: whole(w.cake, 2000, 9999),
        region: ['hill', 'sea', 'city'].includes(w.region) ? w.region : 'hill',
        done: w.done === true,
      }
    : null;
};
try {
  G.who = cleanWho(JSON.parse(localStorage['ongine-who']));
} catch {}
G.setWho = (w) => {
  G.who = cleanWho(w);
  try {
    localStorage['ongine-who'] = JSON.stringify(G.who);
  } catch {}
};
// how villagers call the player: a child by name with the fitting ending, an adult with 씨
globalThis.birthday = (w, t = new Date()) => w?.m == t.getMonth() + 1 && w.d == t.getDate();
globalThis.callOf = (w) => (w.age < 20 ? jo(w.name, '아', '야') : w.name + ' 씨');
try {
  const [a, b, c, h, u, k, q, f, m] = JSON.parse(localStorage.ongine);
  G.more = cleanMore(m);
  for (const id of G.more) if (id[0] == 'd') G.st[id] = newState(id);
  if (Array.isArray(k)) G.kin = Object.keys(G.st).filter((d) => k.includes(d));
  G.tint = cleanTint(q);
  if (f) G.food = cleanFood(f);
  if (h?.hill && u?.cottage >= 0) Object.assign(G, { home: h, built: u });
  /* age was once a slider, so the saved one is not kept */ if (b.map && c.bori && c.kong && a >= 0)
    Object.assign(G, {
      coin: a,
      own: b,
      st: Object.fromEntries(Object.entries(G.st).map(([k, s]) => [k, { ...s, ...c[k], age: s.age }])),
    });
} catch {}
// time goes on for the dogs while the game is closed, and once a minute while it is open
G.pass = () => {
  const n = Date.now();
  for (const s of Object.values(G.st)) {
    elapse(s, (n - (s.t || n)) / 36e5);
    s.t = n;
  }
};
G.pass();

// The player's own character. Anything loaded from the browser is checked against these lists.
globalThis.ME_SET = {
  skin: ['#fbe3cf', '#f2c79d', '#e0a97c', '#c98d5f', '#a06a44', '#744a30'],
  hs: [
    ['bun', '묶은 머리'],
    ['short', '짧은 머리'],
    ['bob', '단발'],
    ['long', '긴 머리'],
    ['twin', '양갈래'],
    ['pony', '포니테일'],
    ['curl', '곱슬머리'],
  ],
  hair: ['#2a2326', '#4a2d25', '#7a4a2c', '#b5763c', '#e3c07a', '#c8553a', '#d9879b', '#6f7fb8', '#5f9a84', '#d9d4cb'],
  eye: ['#2a1a18', '#5a3a1f', '#2f5f8a', '#2f6f4e', '#6b4a8a'],
  top: [
    '#e9b63e',
    '#d9532c',
    '#c43c35',
    '#e98590',
    '#f2ecdd',
    '#8fc0b4',
    '#5f86b5',
    '#2d4c6a',
    '#6f9a3f',
    '#8a6bb0',
    '#7a4a2c',
    '#3a3745',
  ],
  bot: [
    ['bib', '멜빵바지'],
    ['long', '긴바지'],
    ['short', '반바지'],
    ['skirt', '치마'],
  ],
  ov: [
    '#3f6f8c',
    '#2d3856',
    '#39505c',
    '#6b5a44',
    '#7a4a2c',
    '#c9a26a',
    '#f2ecdd',
    '#4f8f4a',
    '#b3303c',
    '#d9738a',
    '#8a6bb0',
    '#2a2833',
  ],
  boot: ['#b8452d', '#4a3a30', '#f2ecdd', '#e0a52e', '#3f5a3c', '#5f86b5'],
  hat: [
    ['', '없음'],
    ['straw', '밀짚모자'],
    ['beanie', '털모자'],
    ['cap', '챙모자'],
    ['beret', '베레모'],
    ['flower', '꽃핀'],
  ],
  hatc: ['#e3b04b', '#c43c35', '#e98590', '#f2ecdd', '#5f86b5', '#3f8a86', '#4a3a30'],
  glass: [
    ['', '없음'],
    ['round', '동그란 안경'],
    ['sun', '선글라스'],
  ],
};
const ME0 = {
  skin: '#f2c79d',
  hs: 'bun',
  hair: '#4a2d25',
  eye: '#2a1a18',
  top: '#e9b63e',
  bot: 'bib',
  ov: '#3f6f8c',
  boot: '#b8452d',
  hat: '',
  hatc: '#e3b04b',
  glass: '',
};
globalThis.cleanMe = (m) =>
  Object.fromEntries(
    Object.entries(ME0).map(([k, v]) => [
      k,
      ME_SET[k].some((o) => (Array.isArray(o) ? o[0] : o) === m?.[k]) ? m[k] : v,
    ]),
  );
G.me = (() => {
  try {
    return cleanMe(JSON.parse(localStorage['ongine-me']));
  } catch {
    return cleanMe();
  }
})();
// Goods the player draws: 16x16 dots, one hex digit per dot naming a colour of the paint box.
globalThis.PAINT = [
  '#f7f1e1',
  '#3a2c2a',
  '#c43c35',
  '#ee7a2a',
  '#f2c94c',
  '#86ad57',
  '#3c6b40',
  '#8fd0d8',
  '#5f86b5',
  '#2d3856',
  '#8a6bb0',
  '#f0a9b4',
  '#d9738a',
  '#a8703f',
  '#b9b4a8',
  '#8fc0b4',
];
globalThis.BLANK = '0'.repeat(256);
globalThis.cleanCraft = (s) => (/^[0-9a-f]{256}$/.test(s) ? s : null);
globalThis.dotOf = (s, x, y) => PAINT[parseInt(s[(((y % 16) + 16) % 16) * 16 + (((x % 16) + 16) % 16)], 16)];
// what can be drawn on at the workshop; each is shown by a 'mine:<key>:…' texture, the cloth by the dog itself
globalThis.CRAFTS = ['cloth', 'bed', 'roof', 'tent', 'mat', 'tray', 'tunnel'];
G.craft = (() => {
  let c = {};
  try {
    c = JSON.parse(localStorage['ongine-craft']) || {};
  } catch {}
  return { ...Object.fromEntries(CRAFTS.map((k) => [k, cleanCraft(c[k])])), v: 0 };
})();
G.hex.mine = PAINT[0];
G.draw = (k, s) => {
  G.craft[k] = cleanCraft(s);
  G.craft.v++;
  try {
    localStorage['ongine-craft'] = JSON.stringify(Object.fromEntries(CRAFTS.map((k) => [k, G.craft[k]])));
  } catch {}
};
// the dots a fill reaches from one dot: neighbours of the same colour
globalThis.fillDots = (s, x, y, c) => {
  const a = [...s],
    from = a[y * 16 + x],
    q = from == c ? [] : [[x, y]];
  while (q.length) {
    const [i, j] = q.pop();
    if (i < 0 || j < 0 || i > 15 || j > 15 || a[j * 16 + i] != from) continue;
    a[j * 16 + i] = c;
    q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return a.join('');
};
const ART = {
  heart: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'],
  paw: ['0100010', '0101010', '0001000', '0111110', '0111110', '0011100'],
  star: ['0001000', '0011100', '1111111', '0111110', '0110110', '0100010'],
  fish: ['0011001', '0111111', '1111110', '0111111', '0011001'],
};
// ready-made beginnings, drawn with the picked colour on the paper colour
globalThis.STARTS = {
  plain: ['민무늬', () => 0],
  stripe: ['줄무늬', (x, y) => y % 4 < 2],
  check: ['체크', (x, y) => x % 8 < 4 != y % 8 < 4],
  dots: ['물방울', (x, y) => (((x + (y % 8 < 4 ? 0 : 4)) % 8) - 1.5) ** 2 + ((y % 4) - 1.5) ** 2 < 1.6],
  ...Object.fromEntries(
    [
      ['heart', '하트'],
      ['paw', '발바닥'],
      ['star', '별'],
      ['fish', '물고기'],
    ].map(([k, n]) => [k, [n, (x, y) => ART[k][(y % 8) - 1]?.[(x + (y > 7 ? 4 : 0)) % 8] == '1']]),
  ),
};
globalThis.startDots = (k, c, bg = '0') =>
  Array.from({ length: 256 }, (_, i) => (STARTS[k][1](i % 16, (i / 16) | 0) ? c : bg)).join('');
