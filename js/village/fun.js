// Things to do outdoors and trips. The places come from the scenes (userData.fun in lands.js and trips.js); here is what happens there.
// pick: gather what lies about, once a day. fish: wait, then pull in time. make: build something step by step. rest: sit down somewhere. ride: be carried along. look, host: a talk. back: go home.
// Little pictures, ten dots wide. a main colour, b light, c dark, k eye, l leaf
const SHAPE = {
  fish: ['....bb....', 'c.baaaab..', 'ccaaaaaka.', 'ccaaaaaaaa', 'c.aaaaaa..', '....cc....'],
  long: ['c..bbbbbb.', 'ccaaaaaaka', 'c..aaaaaa.'],
  ball: [
    '....ll....',
    '...ll.....',
    '..aabbaa..',
    '.aabbaaaa.',
    '.aabaaaaa.',
    '.aaaaaaac.',
    '.aaaaaacc.',
    '..aaaccc..',
  ],
  flower: [
    '...aa.....',
    '.aaaaaa...',
    '.aabbaa...',
    '.aabbaa...',
    '.aaaaaa...',
    '...aal....',
    '....l.ll..',
    '....lll...',
    '....l.....',
  ],
  root: [
    '..l.l.l...',
    '...lll....',
    '..aaaaa...',
    '..abaaa...',
    '...aaac...',
    '...abac...',
    '....ac....',
    '....a.....',
  ],
  nut: ['....c.....', '..cccccc..', '.cccccccc.', '..abaaaa..', '..abaaaa..', '..aaaaaa..', '...aaaa...', '....aa....'],
  shell: ['...abab...', '.abababab.', 'abababbaba', 'abababbaba', '.abababab.', '..ababab..', '...cccc...'],
  pine: [
    '..l.l.l...',
    '..lllll...',
    '...lll....',
    '..abacab..',
    '..bacaba..',
    '..acabac..',
    '..cabaca..',
    '...baca...',
  ],
  cone: [
    '....a.....',
    '...aba....',
    '..cacac...',
    '..babab...',
    '.cacacac..',
    '.bababab..',
    '..cacac...',
    '...aba....',
  ],
  berry: [
    '...lll....',
    '..l.l.l...',
    '..abaaa...',
    '.aaabaaa..',
    '.abaaaba..',
    '..aabaa...',
    '...aba....',
    '....a.....',
  ],
  boot: ['..aaaa....', '..abaa....', '..abaa....', '..abaa....', '..aaaaaa..', '..aaaaaaa.', '..ccccccc.'],
  bottle: ['....cc....', '....aa....', '...abba...', '..abbbba..', '..abbbba..', '..abbbba..', '..aaaaaa..'],
};
// name, shape, colours [main, light, dark]
globalThis.FINDS = {
  apple: ['사과', 'ball', '#d8402f', '#f08a6a', '#9c2a24'],
  daisy: ['들꽃', 'flower', '#f2ecdd', '#f2c22e', '#c9bfa5'],
  carrot: ['당근', 'root', '#ee7a2a', '#f6a85e', '#b85518'],
  acorn: ['도토리', 'nut', '#b9803f', '#dcab6a', '#6b4630'],
  citrus: ['귤', 'ball', '#f08a2c', '#f9c070', '#c0641a'],
  shell: ['조개', 'shell', '#f4e6d0', '#e0b48e', '#b98a68'],
  pink: ['분홍 조개', 'shell', '#f6c3ca', '#e88fa0', '#b9647a'],
  pine: ['파인애플', 'pine', '#e8b53a', '#f6d878', '#b07d24'],
  cone: ['솔방울', 'cone', '#8a5a3a', '#b98552', '#5a3b28'],
  berry: ['산딸기', 'berry', '#d8304a', '#f2869a', '#96203a'],
  minnow: ['피라미', 'long', '#9fb6c2', '#dfeaf0', '#5f7f92'],
  loach: ['미꾸라지', 'long', '#8a6a48', '#b9946a', '#5a4330'],
  catfish: ['메기', 'fish', '#5a5f58', '#8a8f84', '#3a3e3a'],
  mackerel: ['고등어', 'fish', '#4f7f9c', '#a9cfe0', '#2c5570'],
  rockfish: ['우럭', 'fish', '#6b5a50', '#978474', '#453830'],
  bream: ['감성돔', 'fish', '#8f99a3', '#d3dae0', '#4c5660'],
  crucian: ['붕어', 'fish', '#b59a5a', '#e0cb8a', '#7a6636'],
  carp: ['잉어', 'fish', '#d9772e', '#f6b878', '#96481a'],
  parrot: ['파랑비늘돔', 'fish', '#2fa8b0', '#8fe0d8', '#d9738a'],
  clown: ['흰동가리', 'fish', '#f07a2c', '#fffaf0', '#39424c'],
  flying: ['날치', 'long', '#4f86c6', '#cfe4f6', '#2c5590'],
  smelt: ['빙어', 'long', '#cfdde4', '#ffffff', '#8fa8b5'],
  trout: ['산천어', 'fish', '#a8a078', '#e3dcb4', '#6f6a48'],
  rainbow: ['무지개송어', 'fish', '#8fb0a8', '#f0a0a8', '#4f7068'],
  perch: ['쏘가리', 'fish', '#c9a24a', '#f0d488', '#7a5a24'],
  boot: ['장화 한 짝', 'boot', '#3f8a86', '#7fc0b8', '#285a58'],
  bottle: ['편지 든 병', 'bottle', '#8fc7b0', '#f6efd8', '#8a5a3a'],
};
// where the rest is gathered: region and place
globalThis.GROWS = {
  apple: ['hill', 'orchard'],
  daisy: ['hill', 'garden'],
  carrot: ['hill', 'crop'],
  acorn: ['hill', 'oaks'],
  citrus: ['sea', 'citrus'],
  shell: ['sea', 'shells'],
  pink: ['isle', 'shells'],
  pine: ['isle', 'fruits'],
  cone: ['snow', 'pines'],
  berry: ['lake', 'berry'],
};
// what bites where: [what, share, smallest and biggest in cm]
globalThis.WATER = {
  brook: [
    ['minnow', 6, 7, 14],
    ['loach', 4, 8, 18],
    ['catfish', 1, 25, 60],
    ['boot', 1],
  ],
  river: [
    ['crucian', 6, 12, 28],
    ['carp', 3, 30, 75],
    ['catfish', 1, 30, 80],
    ['boot', 1],
  ],
  pier: [
    ['mackerel', 6, 18, 38],
    ['rockfish', 4, 15, 35],
    ['bream', 1, 25, 52],
    ['bottle', 1],
  ],
  isle: [
    ['clown', 5, 5, 11],
    ['parrot', 4, 20, 55],
    ['flying', 2, 18, 35],
    ['bottle', 1],
  ],
  ice: [
    ['smelt', 7, 6, 14],
    ['trout', 3, 15, 35],
    ['boot', 1],
  ],
  lake: [
    ['crucian', 5, 12, 30],
    ['rainbow', 3, 22, 60],
    ['perch', 2, 18, 48],
    ['bottle', 1],
  ],
};
// r: 0..1 twice, for the kind and the size; small ones are common
globalThis.bite = (where, q, r) => {
  const l = WATER[where];
  let s = q * l.reduce((a, b) => a + b[1], 0);
  const [id, , lo, hi] = l.find((b) => (s -= b[1]) < 0) || l[0];
  return [id, lo ? Math.round((lo + (hi - lo) * r * r) * 10) / 10 : 0];
};
// {n: how many of each, max: the biggest, day, got: gathered today per place, trip: visits}
globalThis.cleanFound = (d) => {
  const o = { n: {}, max: {}, day: typeof d?.day == 'string' ? d.day : '', got: {}, trip: {} },
    num = (v) => Number.isFinite(v) && v > 0;
  for (const k of ['n', 'max']) for (const i in FINDS) if (num(d?.[k]?.[i])) o[k][i] = d[k][i];
  for (const i in d?.got || {}) if (/^[\w/]+$/.test(i) && num(d.got[i])) o.got[i] = d.got[i];
  for (const i of ['isle', 'snow', 'lake']) if (num(d?.trip?.[i])) o.trip[i] = d.trip[i];
  return o;
};
// name, what the button says, lines while it lasts (with an animal they alternate with `pal`)
const REST = {
  swing: [
    '그네',
    '그네 타기',
    ['발로 밀었더니 꽤 높이 올라가요.', '바람이 앞머리를 다 넘겨 놨어요.', '한 번만 더 밀고 내려가요.'],
    ['{이} 왔다 갔다 하는 발끝을 눈으로 따라가요.', '{이} 그네가 올 때마다 한 발 물러나요.'],
  ],
  hammock: [
    '해먹',
    '해먹에 눕기',
    ['눕자마자 일어나기 싫어졌어요.', '해먹이 삐걱, 하고 흔들려요.', '십 분만 누우려고 했는데요.'],
    ['{이} 해먹 밑 그늘에 자리 잡았어요.', '{이} 먼저 코를 골아요.'],
  ],
  fire: [
    '모닥불',
    '불 쬐기',
    ['장작이 탁, 하고 튀었어요.', '고구마를 넣어 둘 걸 그랬어요.', '무릎은 뜨겁고 등은 시려요.'],
    ['{이} 불 쪽으로 배를 돌렸어요.', '{도} 멍하니 불을 봐요.'],
  ],
  mat: [
    '돗자리',
    '돗자리에 앉기',
    [
      '김밥 냄새가 어디서 나요. 우리 건 아니에요.',
      '개미가 돗자리 끝까지 왔다가 돌아갔어요.',
      '신발 벗으니까 살 것 같아요.',
    ],
    ['{이} 돗자리 절반을 차지했어요.', '{이} 바구니 뚜껑에 코를 대고 있어요.'],
  ],
  kite: [
    '연 구경 자리',
    '앉아서 연 보기',
    ['가오리연 하나가 아파트보다 높이 떴어요.', '연줄 두 개가 엉켜서 둘이 싸워요.', '방금 연이 나무에 걸렸어요.'],
    ['{이} 연 꼬리를 보고 고개를 갸웃해요.', '{이} 떨어지는 연 쪽으로 뛸 준비를 해요.'],
  ],
  onsen: [
    '노천 온천',
    '온천에 들어가기',
    ['어깨까지 담갔더니 앓는 소리가 났어요.', '머리 위에 눈이 쌓여요. 그래도 안 추워요.', '손가락이 쪼글쪼글해졌어요.'],
    ['{이} 물가에서 앞발 하나만 담갔어요.', '{이} 김 나는 물을 보고 하품해요.'],
  ],
  stars: [
    '평상',
    '누워서 하늘 보기',
    ['누우니까 나무 꼭대기만 보여요.', '비행기가 하나 지나갔어요.', '등이 배겨요. 그래도 안 일어날래요.'],
    ['{이} 옆구리에 딱 붙었어요.', '{이} 하늘 말고 간식 주머니를 봐요.'],
  ],
};
const RIDE = {
  duck: [
    '오리배',
    '오리배 타기',
    ['페달이 생각보다 무거워요.', '진짜 오리가 이쪽을 쳐다봐요.', '돌아가는 게 더 힘들어요.'],
    ['{이} 뱃머리에 서서 선장 행세를 해요.', '{이} 물 위에 비친 자기 얼굴을 봐요.'],
  ],
  row: [
    '나룻배',
    '노 젓기',
    ['노가 자꾸 헛돌아요.', '물 밑으로 풀이 다 보여요.', '팔이 슬슬 아파 와요.'],
    ['{이} 노에서 튄 물을 맞고 털었어요.', '{이} 물고기를 보고 벌떡 일어났다가 다시 앉았어요.'],
  ],
  wheel: [
    '관람차',
    '관람차 타기',
    ['발밑이 슥 올라가요.', '우리 차례가 꼭대기예요. 큰길이 다 보여요.', '내려갈 때가 더 떨려요.'],
    ['{이} 무릎에 바짝 붙어요.', '{이} 창밖 비둘기랑 눈이 마주쳤어요.'],
  ],
  horse: [
    '회전목마',
    '목마 타기',
    ['하얀 말을 골랐어요. 이름은 두부래요.', '음악이 같은 데서 한 번씩 튀어요.'],
    ['한 바퀴 돌 때마다 {이} 울타리 옆에서 꼬리를 쳐요.', '{은} 왜 자꾸 돌아오는지 모르겠다는 얼굴이에요.'],
  ],
  train: [
    '꼬마 기차',
    '꼬마 기차 타기',
    ['칙칙폭폭은 스피커에서 나와요.', '무릎이 턱에 닿아요. 어린이용이래요.'],
    ['{이} 바람을 맞으며 혀를 내밀어요.', '{이} 역마다 내리려고 해요. 역은 하나예요.'],
  ],
  sled: ['눈썰매', '썰매 타고 내려가기', ['간다!'], ['{이} 귀가 다 뒤로 넘어갔어요!']],
};
const LOOK = {
  sheep: [
    '양 떼',
    '양 보기',
    [
      '>양 다섯 마리가 풀을 뜯어요. 한 마리만 이쪽을 봐요.',
      '>양을 세다가 졸려서 그만뒀어요.',
      '>털이 구름 같아서 만져 봤더니 좀 축축해요.',
    ],
  ],
  market: [
    '바닷가 장터',
    '둘러보기',
    [
      '>오징어가 줄에 나란히 널려 있어요. 빨래 같아요.',
      '>미역 한 줄 사면 한 줄 더 준대요. 집에 미역이 벌써 많아요.',
      '>생선 이름을 세 개 맞혔어요. 열두 개 중에요.',
    ],
  ],
  flea: [
    '벼룩시장',
    '구경하기',
    [
      '>안 들어가는 구두를 신어 봤어요. 역시 안 들어가요.',
      '>누가 자기 낙서를 오백 원에 팔아요. 벌써 두 장 나갔대요.',
      '>고양이 모양 저금통이 있어요. 안에 십 원이 들어 있어요.',
    ],
  ],
  jets: [
    '바닥 분수',
    '물 맞기',
    ['>안 나오겠지 하고 밟았는데 나왔어요.', '>양말까지 젖었어요. 시원하긴 해요.', '>애들은 피하는데 저만 맞았어요.'],
  ],
};
const MAKE = {
  castle: [
    '모래성',
    ['모래 모으기', '탑 올리기', '성벽 두르기', '깃발 꽂기'],
    '모래성 완성! 파도가 오기 전까진 우리 집이에요.',
    '{이} 꼬리로 성벽 한쪽을 쓸었어요. 그쪽은 문으로 하기로 했어요.',
    '새로 쌓기',
  ],
  snowman: [
    '눈사람',
    ['눈 굴리기', '몸통 올리기', '머리 올리기', '당근 코 꽂기'],
    '눈사람 완성! 저보다 키가 조금 작아요.',
    '{이} 당근 코를 노려봐요. 지켜야 해요.',
    '새로 만들기',
  ],
};
// who looks after the place; one of the first three is said each time
const HOST = {
  isle: [
    '오두막 주인',
    [
      '시계는 배에 두고 오셨죠? 여긴 필요 없어요.',
      '파인애플은 여섯 개까지 따도 돼요. 일곱 개째부턴 제가 울어요.',
      '어제 온 손님은 해먹에서 다섯 시간 잤어요. 기록이에요.',
    ],
    '분홍 조개는 왼쪽 모래밭에 많고, 선착장 끝에선 날치가 물려요. 나룻배는 그냥 타셔도 돼요.',
    '바닷물은 마시면 안 돼요. {은} 벌써 한 모금 했지만요.',
  ],
  snow: [
    '산장지기',
    [
      '오느라 추웠죠? 안은 따뜻해요. 문은 제가 고치는 중이고요.',
      '눈은 삼십 년째 치우는데 삼십 년째 와요.',
      '어제 눈사람이 하나 늘었어요. 만든 사람이 없대요.',
    ],
    '썰매는 윗길 오른쪽 끝에서 타요. 얼면 바로 옆 온천으로 가시고, 얼음 낚시터에선 빙어가 잘 물려요.',
    '발에 눈 뭉치면 말해 줘요. {도} 장화가 있으면 좋을 텐데요.',
  ],
  lake: [
    '캠핑장 관리인',
    [
      '텐트는 남는 거 쓰세요. 지퍼 하나는 원래 안 닫혀요.',
      '밤에 부스럭거리면 너구리예요. 과자만 주면 가요. 주면 또 오고요.',
      '저 배 이름이 쾌속정이에요. 노 젓는 배요.',
    ],
    '산딸기는 윗길 가운데, 도토리는 그 옆 숲이에요. 호수엔 쏘가리도 살아요. 저는 아직 못 봤어요.',
    '목줄은 짧게 잡아 주세요. {이} 오리를 보면 눈이 달라지거든요.',
  ],
};
const WAYTO = { hill: 'bus', sea: 'dock', city: 'subway' };
function fun(W, { $, scene, wk, tale, still }) {
  const { v, P, D } = wk,
    who = (id) => G.all.find((a) => a.id == id),
    say = (t) => ($('wsay').textContent = t),
    nm = () => who(wk.mate()).name,
    data = cleanFound(
      (() => {
        try {
          return JSON.parse(localStorage['ongine-found']);
        } catch {}
      })(),
    ),
    save = () => {
      try {
        localStorage['ongine-found'] = JSON.stringify(data);
      } catch {}
      paint();
    },
    today = () => {
      const t = new Date(),
        // the day here, as 2026-01-31; asked in every picture, so without the slow date formatter
        d = [t.getFullYear(), t.getMonth() + 1, t.getDate()].map((n) => `${n}`.padStart(2, '0')).join('-');
      if (data.day != d) {
        data.day = d;
        data.got = {};
      }
      return data.got;
    },
    pick = (l) => l[(Math.random() * l.length) | 0],
    count = (id, cm = 0) => {
      const best = cm && cm > (data.max[id] || 0);
      data.n[id] = (data.n[id] || 0) + 1;
      if (best) data.max[id] = cm;
      save();
      return best && data.n[id] > 1;
    },
    bond = (act) => {
      if (!wk.mate()) return '';
      const s = wk.tie(act);
      G.change();
      return s;
    };
  // the little pictures as things in the world and as icons
  const toonMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }),
    geos = {},
    icons = {},
    tone = (id, c) => {
      const [, , a, b, d] = FINDS[id];
      return { a, b, c: d, k: '#39424c', l: '#5b8f45' }[c];
    },
    dots = (id) => {
      const R = SHAPE[FINDS[id][1]];
      return R.flatMap((l, y) => [...l].map((c, x) => [x, y, c, R.length]).filter((q) => q[2] != '.'));
    },
    thingOf = (id) => {
      geos[id] ||= (() => {
        const p = [],
          n = [],
          c = [];
        for (const [x, y, t, h] of dots(id)) {
          const g = new T.BoxGeometry(0.04, 0.04, 0.09).toNonIndexed(),
            q = new T.Color(tone(id, t));
          g.translate((x - 4.5) * 0.04, (h - y - 0.5) * 0.04, 0);
          p.push(...g.attributes.position.array);
          n.push(...g.attributes.normal.array);
          for (let i = 0; i < 36; i++) c.push(q.r, q.g, q.b);
        }
        const g = new T.BufferGeometry();
        for (const [k, a] of [
          ['position', p],
          ['normal', n],
          ['color', c],
        ])
          g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
        return g;
      })();
      const m = new T.Mesh(geos[id], toonMat);
      m.castShadow = true;
      m.userData.walker = 1;
      return m;
    },
    iconOf = (id) =>
      (icons[id] ||= (() => {
        const c = document.createElement('canvas'),
          x = c.getContext('2d');
        c.width = c.height = 10;
        for (const [a, y, t, h] of dots(id)) {
          x.fillStyle = tone(id, t);
          x.fillRect(a, y + ((10 - h) >> 1), 1, 1);
        }
        return c.toDataURL();
      })());
  // one thing at a time keeps the player: {k, f, o, t, say, n}
  let pl = null;
  const hush = () => {
      wk.me.p.at = [null, null];
      wk.me.p.low = wk.me.p.lean = 0;
    },
    begin = (f, more) => {
      if (wk.play || wk.hold || tale.talking()) return false;
      const mate = wk.mate();
      pl = wk.play = {
        fun: 1,
        f,
        t: 0,
        n: 0,
        next: 1.2,
        lift: 0,
        gait: 0,
        pose: 'sit',
        o: { mate: !!mate },
        back: [P.x, P.z],
        was: [D.x, D.z],
        ...more,
      };
      wk.hold = true;
      wk.me.p.busy = true;
      v.cv.parentNode.classList.add('hands');
      v.need = true;
      return true;
    },
    end = () => {
      if (!pl) return;
      const { f, back, gear, was } = pl;
      gear?.removeFromParent();
      f.end?.();
      if (f.swing) f.swing.rotation.x = 0;
      [P.x, P.z] = back;
      if (f.sit || f.put) [D.x, D.z] = pl.far ? back : was;
      P.y = D.y = undefined;
      hush();
      pl = wk.play = null;
      wk.hold = false;
      wk.me.p.busy = false;
      v.cv.parentNode.classList.remove('hands');
      v.need = true;
      tale.hush(null);
    };
  // lines in turn, the player's and the animal's
  const chatter = (T, gap) => {
    if (pl.t < pl.next) return;
    const l = wk.mate() ? T[2].flatMap((a, i) => [a, T[3][i]]).filter(Boolean) : T[2];
    if (pl.n < l.length) say(wk.mate() ? tell(l[pl.n], nm()) : l[pl.n]);
    pl.n++;
    pl.next += gap;
  };
  const DO = {
    rest(now) {
      const { f } = pl,
        [x, y, z] = f.sit,
        s = f.swing ? 0.42 * Math.min(1, pl.t / 3) * S3(pl.t * 2.1) : 0;
      if (f.swing) f.swing.rotation.x = -s;
      P.x = x;
      P.z = z + 2 * S3(s);
      P.y = y + 2 * (1 - Math.cos(s));
      P.a = f.a;
      const lie = ['hammock', 'stars'].includes(f.id);
      wk.me.p.low = f.swing ? 0.75 : 1;
      wk.me.p.lean = lie ? -0.5 : f.swing ? -s * 0.6 : 0.08;
      wk.me.p.at =
        f.id == 'fire' && pl.t % 6 < 3
          ? [1, -1].map(
              (q) => new T.Vector3(x + S3(f.a) * 0.36 + q * 0.06, y + 0.42, z + Math.cos(f.a) * 0.36 - q * 0.06),
            )
          : [null, null];
      [D.x, D.z] = f.dog;
      D.y = f.dy;
      D.a = f.a + (f.swing ? -1.4 : 0.1);
      pl.pose = lie || f.id == 'fire' ? 'lie' : 'sit';
      chatter(REST[f.id], 7);
      if (pl.t > 6 && !pl.paid) {
        pl.paid = 1;
        if (wk.mate()) $('wsay').textContent += bond('rest');
      }
    },
    ride() {
      const { f } = pl,
        s = Math.min(1, pl.t / f.T),
        [x, y, z, a] = f.put(s);
      P.x = x;
      P.y = y + f.seat;
      P.z = z;
      P.a = a;
      wk.me.p.low = 0.8;
      wk.me.p.lean = f.id == 'sled' ? -0.25 : 0.05;
      if (f.id == 'row') {
        const q = S3(pl.t * 2.4);
        wk.me.p.lean = 0.2 * q;
        if (q > 0.97 && !pl.oar) SND.fx('splash', { v: 0.12 });
        pl.oar = q > 0.97;
      }
      if (f.dog) {
        const [p, h, q] = f.dog;
        D.x = x + Math.cos(a) * p + S3(a) * q;
        D.z = z - S3(a) * p + Math.cos(a) * q;
        D.y = y + h;
        D.a = a;
      }
      chatter(RIDE[f.id], f.T < 9 ? 1.6 : 6);
      if (s == 1) {
        if (f.out) {
          pl.back = f.out;
          pl.far = 1;
        }
        const b = bond('play');
        end();
        if (f.id == 'sled') say('눈밭에 폭 박혀서 멈췄어요. 한 번 더 탈까요?' + b);
        else if (b) say(b.trim());
      }
    },
    fish(now) {
      const { f, gear } = pl,
        [x, y, z] = f.to,
        sunk = pl.step == 'bite' ? 0.12 + 0.05 * S3(now * 22) : 0.02 * S3(now * 2.4);
      P.a = Math.atan2(x - P.x, z - P.z);
      const h = new T.Vector3(P.x + S3(P.a) * 0.32, nyp() + 0.6, P.z + Math.cos(P.a) * 0.32),
        up = pl.step == 'done' ? 0.5 : 0,
        tip = new T.Vector3(P.x + S3(P.a) * 1.15, nyp() + 1.5 + up, P.z + Math.cos(P.a) * 1.15),
        // while reeling the float comes in along the line, and jerks about when the fish runs
        near = pl.step == 'reel' ? 1 - pl.far : 0,
        tug = pl.step == 'reel' && pl.run ? 0.12 * S3(now * 19) : 0,
        end =
          pl.step == 'done'
            ? new T.Vector3(tip.x, tip.y - 0.75, tip.z)
            : new T.Vector3(x + (P.x - x) * near * 0.8 + tug, y - sunk, z + (P.z - z) * near * 0.8 - tug),
        [rod, line, bob, got] = gear.children;
      for (const [m, a, b] of [
        [rod, h, tip],
        [line, tip, end],
      ]) {
        m.position.copy(a).add(b).multiplyScalar(0.5);
        m.scale.z = a.distanceTo(b);
        m.lookAt(b);
      }
      bob.position.copy(end);
      bob.visible = pl.step != 'done';
      if (got) {
        got.position.copy(end);
        got.position.y -= 0.12;
        got.rotation.y = v.yaw * (Math.PI / 180) + 0.3 * S3(now * 3);
      }
      wk.me.p.at = [h, null];
      wk.me.p.low = 0;
      if (pl.step == 'wait' && pl.t > pl.until) {
        pl.step = 'bite';
        pl.until = pl.t + 1.6;
        SND.fx('plop', { v: 0.5 });
        navigator.vibrate?.(40);
        say('찌가 쑥 들어갔어요!');
        if (wk.mate()) wk.pet().d.act('tilt', now);
      } else if (pl.step == 'bite' && pl.t > pl.until) {
        say(pick(['미끼만 먹고 갔어요.', '한발 늦었어요.', '물속에서 누가 웃은 것 같아요.']));
        cast();
      } else if (pl.step == 'reel') {
        // the line slackens by itself and tightens while the fish runs; reeling in against a run is what snaps it
        const dt = Math.min(0.1, pl.t - pl.lt),
          run = S3(pl.t * 1.9 + pl.ph) > 0.45;
        pl.lt = pl.t;
        if (run && !pl.run) {
          SND.fx('splash', { v: 0.2 });
          navigator.vibrate?.(30);
        }
        pl.run = run;
        pl.tens = Math.max(0, pl.tens + dt * (run ? 0.3 : -0.5));
        if (pl.tens >= 1) {
          say(tell('줄이 탁 풀렸어요. {이} 달아났어요.', FINDS[pl.got[0]][0]));
          cast();
        } else {
          const n = Math.min(5, Math.ceil(pl.tens * 5)),
            l = `${run ? '버텨요! 지금 감으면 줄이 끊어져요.' : '지금 감아요!'} 줄 ${'■'.repeat(n)}${'□'.repeat(5 - n)} 남은 거리 ${Math.ceil(pl.far * 8)}m`;
          if (l != pl.said) say((pl.said = l));
        }
      }
    },
  };
  const nyp = () => P.y ?? wk.nav().y(P.x, P.z);
  const cast = () => {
    pl.step = 'wait';
    pl.until = pl.t + 2 + Math.random() * 4;
    pl.gear.children[3]?.removeFromParent();
  };
  const pull = () => {
    if (pl.step == 'done') return;
    if (pl.step == 'wait') {
      say('아직 아무것도 안 물었어요. 찌가 들어갈 때 당겨요.');
      return cast();
    }
    if (pl.step == 'reel') {
      pl.far -= 0.12;
      pl.tens += pl.run ? 0.36 : 0.13;
      SND.fx('brush', { v: 0.15 });
      if (pl.far > 0) return;
    } else {
      // something took the bait: a fish has to be reeled in, a boot just comes up
      pl.got = bite(pl.f.id, Math.random(), Math.random());
      if (/fish|long/.test(FINDS[pl.got[0]][1])) {
        Object.assign(pl, { step: 'reel', far: 1, tens: 0.2, lt: pl.t, ph: Math.random() * 6, run: false, said: '' });
        SND.fx('splash', { v: 0.35 });
        return;
      }
    }
    const [id, cm] = pl.got,
      best = count(id, cm),
      n = FINDS[id][0];
    pl.step = 'done';
    pl.gear.add(thingOf(id));
    SND.fx('splash', { v: 0.35 });
    SND.fx('good', { v: 0.35, at: 0.15 });
    say(
      (id == 'boot'
        ? '장화 한 짝이 올라왔어요. 나머지 한 짝은 다음에요.'
        : id == 'bottle'
          ? '병 안에 편지가 있어요. “이거 주운 사람 바보.”'
          : `${jo(n, '을', '를')} 낚았어요. ${cm}cm${best ? ', 제일 큰 거예요!' : '.'} 얼굴만 보고 놔줬어요.`) +
        (pl.paid ? '' : bond('play')),
    );
    pl.paid = 1;
  };
  const START = {
    rest: (f) => begin(f),
    ride(f) {
      if (!begin(f)) return;
      f.go?.();
      SND.fx('bell', { v: 0.25 });
    },
    fish(f) {
      if (!begin(f, { step: 'wait', until: 2 + Math.random() * 3, tap: pull })) return;
      const g = (pl.gear = new T.Group()),
        bar = (w, c) => {
          const m = new T.Mesh(new T.BoxGeometry(w, w, 1), new T.MeshToonMaterial({ color: c, gradientMap: ramp }));
          m.userData.walker = 1;
          return m;
        };
      g.add(bar(0.04, '#8a5a3a'), bar(0.012, '#f2ecdd'));
      const b = new T.Mesh(
        new T.BoxGeometry(0.11, 0.14, 0.11),
        new T.MeshToonMaterial({ color: '#d8402f', gradientMap: ramp }),
      );
      b.userData.walker = 1;
      g.add(b);
      v.scene.add(g);
      say('찌가 쑥 들어가면 당겨요.');
    },
  };
  // the list of things for a region, made once
  const reg = {};
  const build = (k) => {
    const S = scene(k),
      N = wk.navFor(k),
      R = (reg[k] = { k, l: [], lie: [], folk: [], day: '' }),
      at = ([x, z]) => {
        const [a, b] = N.at(N.snap(x, z, N.main));
        return [a, N.y(a, b), b];
      },
      one = (n, verb) => (R.l.push({ ...n, menu: () => [[verb(), n.go]], key: verb }), n);
    (S.userData.fun || []).forEach((f, i) => {
      const id = '%' + k + i;
      if (f.k == 'pick') return R.lie.push(f);
      const p = at(f.at),
        base = { id, p, h: 1.3, f };
      if (f.k == 'make') {
        const M = MAKE[f.id],
          g = new T.Group();
        let s = 0,
          busy = 0;
        g.userData.walker = 1;
        S.add(g);
        one(
          {
            ...base,
            n: M[0],
            go() {
              if (busy) return;
              if (s == 4) {
                g.clear();
                s = 0;
                SND.fx('sand', { v: 0.4 });
                return;
              }
              busy = 1;
              wk.bend(f.on);
              SND.fx('sand', { v: 0.4 });
              setTimeout(() => {
                const q = new Kit();
                PARTS[f.id](q, s++);
                const m = q.done();
                m.position.set(...f.on);
                m.traverse((o) => (o.userData.walker = 1));
                g.add(m);
                busy = 0;
                v.need = true;
                if (s < 4) return;
                SND.fx('good', { v: 0.4 });
                say(wk.mate() ? `${M[2]} ${tell(M[3], nm())}${bond('play')}` : M[2]);
              }, 420);
            },
          },
          () => M[1][s] || M[4],
        );
      } else if (f.k == 'look') {
        let n = (Math.random() * 3) | 0;
        one(
          {
            ...base,
            n: LOOK[f.id][0],
            go: () => tale.speak('%' + f.id, [LOOK[f.id][2][n++ % 3]], [], null, { n: LOOK[f.id][0] }),
          },
          () => LOOK[f.id][1],
        );
      } else if (f.k == 'host') {
        const H = HOST[f.id],
          me = person(DRESS[f.look]);
        let n = 0;
        me.root.position.set(...p);
        me.root.rotation.y = 0.78;
        me.root.traverse((m) => (m.userData.walker = 1));
        S.add(me.root);
        R.folk.push(me);
        const as = { n: H[0], me, look: DRESS[f.look] },
          talk = (l, e) => tale.speak('host-' + f.id, [l], e, null, as);
        one(
          {
            ...base,
            n: H[0],
            h: 1.62,
            go() {
              me.root.rotation.y = Math.atan2(P.x - p[0], P.z - p[2]);
              me.wave = performance.now() / 1000 + 1.3;
              const l = n++ % 4;
              talk(l == 3 ? (wk.mate() ? tell(H[3], nm()) : H[1][0]) : H[1][l], [
                ['여기서 뭐 해요?', () => talk(H[2], [])],
                ['집에 갈래요', home],
                ['가 볼게요', tale.close],
              ]);
            },
          },
          () => tell('{과} 이야기하기', H[0]),
        );
      } else if (f.k == 'back') one({ ...base, n: W.regions[k].by + ' 타는 곳', go: home }, () => '집에 가기');
      else {
        const T = f.k == 'fish' ? ['낚시터', '낚시하기'] : (f.k == 'rest' ? REST : RIDE)[f.id];
        one({ ...base, n: T[0], go: () => (say(''), START[f.k](f)) }, () => T[1]);
      }
    });
    const z = W.regions[k].zones.find((z) => z.id == WAYTO[k]);
    if (z)
      one(
        { id: '%go' + k, n: '여행 가는 곳', p: at([z.x + z.w * 0.75, z.z + z.d + 0.5]), h: 1.5, go: trips },
        () => '여행 가기',
      );
  };
  const PARTS = {
    castle(q, s) {
      const c = 'dirt:#dcc07e';
      if (!s) q.box(-0.6, 0, -0.5, 1.2, 0.22, 1, c);
      if (s == 1)
        for (const [x, z, h] of [
          [-0.5, -0.4, 0.5],
          [0.2, -0.4, 0.5],
          [-0.17, -0.3, 0.8],
        ])
          q.box(x, 0.2, z, 0.34, h, 0.34, c);
      if (s == 2) for (let i = 0; i < 6; i++) q.box(-0.6 + i * 0.21, 0.2, 0.36, 0.12, 0.2, 0.12, c);
      if (s == 3) {
        q.box(-0.02, 1, -0.15, 0.03, 0.4, 0.03, 'plain:#7a5238');
        q.box(0.01, 1.24, -0.15, 0.24, 0.16, 0.03, 'plain:#d8402f');
      }
    },
    snowman(q, s) {
      const w = 'plain:#f7fbfe',
        ball = (y, r) => {
          for (let i = 0; i < 5; i++) {
            const e = r * Math.sqrt(1 - ((i - 2) / 2.7) ** 2);
            q.box(-e, y + i * r * 0.4, -e, 2 * e, r * 0.4, 2 * e, w);
          }
        };
      if (!s) ball(0, 0.42);
      if (s == 1) ball(0.74, 0.31);
      if (s == 2) {
        ball(1.28, 0.23);
        for (const x of [-0.13, 0.07]) q.box(x, 1.54, 0.22, 0.06, 0.06, 0.03, 'plain:#39424c');
      }
      if (s == 3) {
        q.box(-0.03, 1.45, 0.22, 0.06, 0.06, 0.26, 'plain:#ee7a2a');
        q.box(-0.26, 1.2, -0.26, 0.52, 0.1, 0.52, 'plain:#d8402f');
      }
    },
  };
  // what lies on the ground today: as many as are left
  const lay = (R) => {
    const day = (today(), data.day);
    if (R.day == day) return;
    R.day = day;
    const N = wk.navFor(R.k),
      r = rng([...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0);
    R.up = [];
    for (const f of R.lie) {
      const key = R.k + '/' + f.id,
        [x, z, w, d] = f.in;
      f.left?.forEach((o) => o.m.removeFromParent());
      f.left = [];
      for (let i = data.got[key] || 0, n = 0; i < f.n && n < 200; n++) {
        const a = N.I(x + r() * w, z + r() * d),
          [p, q] = N.at(a);
        if (a < 0 || N.main[a] < 0 || f.left.some((o) => Math.hypot(o.p[0] - p, o.p[2] - q) < 1.6)) continue;
        const m = thingOf(f.f),
          o = {
            id: '%' + key + i,
            n: FINDS[f.f][0],
            p: [p, N.y(p, q), q],
            h: 0.7,
            last: 1,
            verb: tell('{} 줍기', FINDS[f.f][0]),
            m,
          };
        i++;
        m.position.set(...o.p);
        scene(R.k).add(m);
        o.go = () => {
          const got = today();
          got[key] = (got[key] || 0) + 1;
          wk.bend(o.p);
          m.removeFromParent();
          f.left = f.left.filter((q) => q != o);
          count(f.f);
          SND.fx('pick', { v: 0.45 });
          if (f.left.length) return say(`${o.n} ${got[key]} / ${f.n}`);
          G.food[f.gift] = (G.food[f.gift] || 0) + 1;
          const g = W.foods.find((q) => q[0] == f.gift)[1];
          SND.fx('good', { v: 0.4 });
          say(`바구니가 꽉 찼어요. 무인 가판대에서 ${jo(g, '으로', '로')} 바꿨어요. 내일 또 와요.` + bond('play'));
          G.change();
        };
        f.left.push(o);
      }
    }
  };
  const list = () => {
    const k = wk.rid();
    if (wk.room() || !wk.nav()) return [];
    if (pl) {
      const M =
          { wait: [['당기기', pull]], bite: [['당기기!', pull]], reel: [['감기', pull]], done: [['또 던지기', cast]] }[
            pl.step
          ] || [],
        quit = [pl.f.k == 'ride' ? '내리기' : pl.f.k == 'rest' ? '일어나기' : '그만하기', end];
      return [
        {
          id: '%on',
          n: pl.f.k == 'fish' ? '낚시터' : '',
          p: [P.x, nyp(), P.z],
          h: 1.6,
          last: 1,
          touch: pl.o,
          go: quit[1],
          menu: () => [...M, quit],
          key: () => pl?.step || '',
        },
      ];
    }
    const R = reg[k];
    return R?.l ? [...R.l, ...R.lie.flatMap((f) => f.left || [])] : [];
  };
  const doors = wk.things;
  wk.things = () => (pl ? list() : [...doors(), ...list()]);
  wk.halt = end;
  wk.fun = {
    list,
    playing: () => pl,
    tick(now, dt) {
      if (wk.room()) return;
      const k = wk.rid(),
        S = scene(k);
      if (!reg[k]) {
        reg[k] = {};
        return void setTimeout(() => {
          build(k);
          v.need = true;
        }, 300);
      }
      if (reg[k].l) {
        lay(reg[k]);
        if (!still) {
          for (const f of reg[k].folk) f.tick(now);
          for (const f of reg[k].lie)
            f.left.forEach((o, i) => {
              o.m.rotation.y = now * 1.2 + i;
              o.m.position.y = o.p[1] + 0.06 + 0.05 * S3(now * 2.6 + i);
            });
        }
      }
      if (!still || pl) for (const f of S.userData.move || []) f(now);
      if (!pl) return;
      pl.t += dt;
      if (pl.stop) return end();
      DO[pl.f.k](now);
    },
  };
  // trips
  const box = $('trip'),
    ALL = Object.entries(W.regions).filter(([, r]) => r.trip);
  let from = null;
  const trips = () => {
      if (tale.talking() || document.querySelector('dialog[open]:not(#wmap)')) return;
      if ($('wmap').open) $('wmap').close();
      wk.menu(false);
      $('tripc').textContent = `${G.coin}코인 있어요`;
      $('tripl').innerHTML = ALL.map(([k, r]) => {
        const here = wk.rid() == k,
          lack = r.fare - G.coin;
        return `<article><img src="img/trip-${k}.webp" alt="" width="640" height="400"><div><h4>${r.name}</h4><p>${r.intro}</p><small>${r.by}로 가요. ${data.trip[k] ? `${data.trip[k]}번 다녀왔어요.` : '아직 안 가 봤어요.'}</small><div class="seg">${here ? '<span>지금 여기예요</span>' : lack > 0 ? `<button type="button" data-a="work">일하러 가기</button><span>${lack}코인 모자라요</span>` : `<button type="button" data-k="${k}">${r.fare}코인 내고 가기</button>`}</div></div></article>`;
      }).join('');
      $('triphome').hidden = !W.regions[wk.rid()].trip;
      box.showModal();
      box.scrollTop = 0;
    },
    leave = (text, k, at) => {
      if (tale.talking()) tale.close();
      if (box.open) box.close();
      end();
      veil(text, () => {
        wk.enter(k, at);
        wk.open(k);
        $('walkc').focus({ preventScroll: true });
      });
    },
    home = () => {
      const [k, at] = from || [G.who?.region || 'hill'];
      from = null;
      leave('집에 가는 중', k, at);
      SND.fx('door', { v: 0.3 });
    };
  box.onclick = (e) => {
    const b = e.target.closest('button');
    if (e.target == box || b?.id == 'tripno') return box.close();
    if (b?.id == 'triphome') return home();
    if (b?.dataset.a == 'work') {
      box.close();
      return G.work();
    }
    const k = b?.dataset.k,
      r = W.regions[k];
    if (!r || G.coin < r.fare) return;
    G.coin -= r.fare;
    data.trip[k] = (data.trip[k] || 0) + 1;
    save();
    if (!W.regions[wk.rid()].trip && !wk.room()) from = [wk.rid(), [P.x, P.z]];
    SND.fx('coin', { v: 0.4 });
    leave(`${r.by} 타고 가는 중`, k);
    setTimeout(() => {
      say(`${r.name}에 왔어요.` + (wk.mate() ? ' ' + tell('{이} 먼저 내렸어요.', nm()) : ''));
      G.change();
    }, 300);
  };
  $('mtrip').onclick = trips;
  // the page with everything found so far
  const spot = (id) => {
    for (const k in WATER)
      if (WATER[k].some((b) => b[0] == id))
        return {
          brook: '개울',
          river: '강',
          pier: '낚시 잔교',
          isle: '야자수 섬',
          ice: '눈꽃 산장',
          lake: '호숫가 캠핑장',
        }[k];
    const [k, z] = GROWS[id];
    return W.regions[k].zones.find((q) => q.id == z).name;
  };
  const paint = () => {
    const ids = Object.keys(FINDS);
    $('findn').textContent = `${ids.filter((i) => data.n[i]).length} / ${ids.length}`;
    $('finds').innerHTML = ids
      .map((i) => {
        const n = data.n[i],
          m = data.max[i];
        return `<div${n ? '' : ' class="dim"'}><img src="${iconOf(i)}" alt="" width="40" height="40"><b>${n ? FINDS[i][0] : '?'}</b><small>${n ? `${n}번${m ? `, ${m}cm` : ''}` : spot(i)}</small></div>`;
      })
      .join('');
  };
  paint();
  return { trips, data, paint, reg, home };
}
