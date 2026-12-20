// Being with an animal right where it stands. Walk up, pick what to do, and the person does it with their own hands: kneels, strokes, throws, pours. Stroking also follows the finger or the mouse.
const TOUCH = (globalThis.TOUCH = {
    dog: ['pet', 'belly', 'zoom', 'ball', 'snack', 'meal', 'brush', 'water', 'bath', 'nap', 'sit'],
    cat: ['pet', 'belly', 'zoom', 'wand', 'snack', 'meal', 'brush', 'nap', 'sit'],
    rabbit: ['pet', 'belly', 'zoom', 'snack', 'meal', 'brush', 'sit'],
    bird: ['pet', 'perch', 'zoom', 'snack', 'meal', 'sit'],
    lizard: ['pet', 'snack', 'meal', 'perch', 'sit'],
    snake: ['pet', 'meal', 'perch', 'sit'],
    small: ['pet', 'belly', 'zoom', 'snack', 'meal', 'sit'],
    turtle: ['pet', 'snack', 'meal', 'sit'],
    amphibian: ['mist', 'meal', 'sit'],
    fish: ['meal', 'sit'],
    bug: ['meal', 'perch', 'sit'],
  }),
  TOUCHNAME = (globalThis.TOUCHNAME = {
    pet: '쓰다듬기',
    belly: '배 만지기',
    zoom: '우다다',
    snack: '간식 주기',
    ball: '공 던지기',
    brush: '빗질하기',
    meal: '밥 주기',
    water: '물 주기',
    bath: '목욕시키기',
    nap: '재우기',
    sit: '옆에 앉기',
    wand: '낚싯대 흔들기',
    perch: '손 내밀기',
    mist: '물 뿌려 주기',
  }),
  // which act of the bond each one counts as
  TOUCHTIE = (globalThis.TOUCHTIE = { wand: 'play', sit: 'rest', perch: 'play', mist: 'bath' }),
  TOUCHTIME = (globalThis.TOUCHTIME = {
    pet: 3.6,
    belly: 7,
    zoom: 8,
    snack: 3,
    ball: 14,
    brush: 5,
    meal: 5.4,
    water: 4.6,
    bath: 6.4,
    nap: 5.5,
    sit: 5,
    wand: 6,
    perch: 5.4,
    mist: 4.2,
    paw: 2.8,
  }),
  TOUCHSAY = (globalThis.TOUCHSAY = {
    pet: '{이} 손바닥에 머리를 꾹 밀어요.',
    belly: '{이} 발라당 누워서 뒷발을 휘적거려요. 거기래요, 거기.',
    zoom: '{이} 주위를 정신없이 돌다가 급정거했어요. 왜 뛰었는지는 본인도 몰라요.',
    snack: '{이} 다 먹고 손가락까지 확인해요.',
    ball: '{이} 공을 물고 와서 발 앞에 툭 놔요.',
    brush: '{이} 빗 지나가는 쪽으로 몸을 기울여요.',
    meal: '{이} 그릇 바닥까지 핥았어요.',
    water: '{이} 찹찹찹 물을 마셨어요.',
    bath: '{이} 몸을 부르르 털었어요. 이쪽이 더 젖었네요.',
    nap: '{이} 손 밑에서 잠들었어요.',
    sit: '{이} 무릎에 엉덩이를 붙이고 앉아요.',
    wand: '{이} 깃털을 덮쳤어요. 잡은 줄 알았는데 없네요.',
    perch: '{이} 손 냄새부터 맡아 봐요.',
    paw: '{이} 앞발을 손에 척 올려요.',
    mist: '{이} 물방울을 맞고 눈을 끔뻑여요. 등이 반짝반짝해졌어요.',
  }),
  PERCH = {
    bird: '{이} 손가락에 폴짝 올라왔어요. 발톱이 간질간질해요.',
    lizard: '{이} 손등 위로 기어 올라와요. 따뜻한가 봐요.',
    snake: '{이} 손목을 스르르 감고 가만히 있어요.',
    bug: '{이} 손가락 위로 천천히 올라와요. 발끝이 간질간질해요.',
  },
  // some kinds do the same thing in their own way
  KINDSAY = {
    perch: PERCH,
    pet: {
      bird: '{이} 눈을 반쯤 감고 목을 쭉 빼요. 깃털이 동그랗게 부풀었어요.',
      lizard: '{이} 눈을 감고 납작 엎드려요. 등이 따뜻해요.',
      snake: '{이} 혀를 몇 번 날름거리더니 손 밑에서 느긋해졌어요.',
      turtle: '{이} 목을 쏙 넣었다가 천천히 다시 내밀어요.',
      small: '{이} 손안에서 눈을 가늘게 떠요. 심장이 콩콩 뛰어요.',
    },
    meal: {
      turtle: '{이} 입을 크게 벌리고 덥석 물어요. 먹는 건 빨라요.',
      amphibian: '{이} 혀를 쏙 내밀어서 한입에 삼켰어요.',
      fish: '{이} 수면까지 올라와서 알갱이를 하나씩 받아먹어요.',
      bug: '{이} 젤리에 얼굴을 대고 꼼짝도 안 해요.',
    },
    sit: {
      turtle: '{이} 발등에 턱을 올려놓고 쉬어요.',
      amphibian: '{이} 옆에서 눈만 끔뻑여요. 같이 있는 거 맞아요.',
      fish: '{이} 유리 앞까지 와서 이쪽을 봐요.',
      bug: '{이} 무릎 옆 바닥에서 더듬이만 움직여요.',
    },
    belly: {
      cat: '{이} 배를 보여 주고는 손을 덥석 잡아요. 보라고 했지 만지라곤 안 했대요.',
      rabbit: '{이} 옆으로 풀썩 쓰러졌어요. 토끼는 마음이 놓이면 이래요.',
    },
    zoom: {
      rabbit: '{이} 뛰다가 공중에서 몸을 휙 틀었어요. 기분이 아주 좋다는 거예요.',
      bird: '{이} 머리 위를 빙빙 돌다가 제자리에 내려앉았어요.',
    },
  },
  // how a hand strokes each kind: strokes a second (in radians), how far along the body in head lengths, and the least reach in metres. A bird gets one finger at the neck, a snake a long slow hand down its back
  PETWAY = {
    bird: [10, 0.1, 0.02],
    small: [6.5, 0.4, 0.05],
    lizard: [2.6, 1.1, 0.2],
    turtle: [3, 0.9, 0.15],
    snake: [2, 1.7, 0.3],
  },
  TREATS = { cat: '#c98a5a', rabbit: '#a9b86a', bird: '#4a4038', lizard: '#7fae5a', dog: '#a8693a' };
// small cubes that fly, fall and fade: crumbs, foam, drops, loose fur, dust
function bits(S) {
  const l = [],
    geo = new T.BoxGeometry(1, 1, 1),
    mats = {};
  return {
    at: (x, y, z, c, n = 4, v = 0.6, up = 1, size = 0.035) => {
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(geo, (mats[c] ||= new T.MeshToonMaterial({ color: c, gradientMap: ramp })));
        m.position.set(x, y, z);
        m.scale.setScalar(0.001); // until the next tick: a full cube is a metre wide
        m.userData.walker = 1;
        S().add(m);
        l.push({
          m,
          v: [(Math.random() - 0.5) * v, Math.random() * v * up, (Math.random() - 0.5) * v],
          t: 0,
          s: size * (0.6 + Math.random() * 0.8),
          g: up > 0 ? 2.2 : -0.1,
          y: y - 1,
        });
      }
    },
    tick(dt) {
      for (let i = l.length; i--; ) {
        const p = l[i];
        p.t += dt;
        if (p.t > 0.9) {
          p.m.removeFromParent();
          l.splice(i, 1);
          continue;
        }
        p.v[1] -= p.g * dt;
        p.m.position.x += p.v[0] * dt;
        p.m.position.y += p.v[1] * dt;
        p.m.position.z += p.v[2] * dt;
        p.m.scale.setScalar(p.s * (1 - p.t / 0.9) + 0.001);
      }
      return l.length > 0;
    },
  };
}
const THING = {
  ball: () =>
    vox(
      (x, y, z) => ell(x, y, z, 0, 0, 0, 3, 3, 3),
      (x, y, z) => (Math.abs(Math.abs(x) - 1.6) < 0.6 ? '#fffaf0' : '#d8503c'),
      [-4, -4, -4],
      [4, 4, 4],
      48,
      3,
    ),
  bowl: (c) => {
    const g = new T.Group(),
      f = vox(
        (x, y, z) => Math.max(Math.hypot(x, z) - 3.9, Math.abs(y) - 0.6),
        () => c,
        [-5, -1, -5],
        [5, 1, 5],
        48,
        5,
      );
    g.add(
      vox(
        (x, y, z) =>
          Math.max(
            Math.hypot(x, z) - 5.4 + y * 0.25,
            -y - 1.5,
            y - 1.6,
            3.9 - Math.hypot(x, z) + Math.max(0, -y - 0.5) * 9,
          ),
        () => '#4f86a8',
        [-7, -2, -7],
        [7, 2, 7],
        48,
        4,
      ),
      f,
    );
    f.position.y = 0.6 / 48;
    g.food = f;
    return g;
  },
  brush: () =>
    vox(
      (x, y, z) =>
        Math.min(
          Math.max(Math.abs(x) - 1.6, Math.abs(y + 1) - 0.9, Math.abs(z) - 3.4),
          Math.max(Math.abs(x) - 1.2, Math.abs(y + 2.6) - 0.9, Math.abs(z) - 3),
        ),
      (x, y) => (y < -1.8 ? '#f3e7cf' : '#a8693a'),
      [-3, -4, -5],
      [3, 1, 5],
      48,
      6,
    ),
  treat: (c) =>
    vox(
      (x, y, z) => Math.min(ell(x, y, z, 0, 0, -1, 1.3, 1.3, 1.3), ell(x, y, z, 0, 0, 1, 1.3, 1.3, 1.3)),
      () => c,
      [-2, -2, -3],
      [2, 2, 3],
      48,
      7,
    ),
  foam: () =>
    vox(
      (x, y, z) => ell(x, y, z, 0, 0, 0, 2.6, 2.2, 2.6),
      () => '!#f8fbff',
      [-3, -3, -3],
      [3, 3, 3],
      48,
      8,
    ),
  feather: () =>
    vox(
      (x, y, z) => Math.min(ell(x, y, z, -1, 0, 0, 1, 2.8, 1), ell(x, y, z, 1, -0.6, 0.4, 1, 2.6, 1)),
      (x) => (x < 0 ? '#e8b53a' : '#d8503c'),
      [-3, -4, -2],
      [3, 4, 3],
      48,
      9,
    ),
  tub: (r) => {
    const m = new T.Mesh(
        new T.CylinderGeometry(r, r * 0.9, 0.2, 14, 1, true),
        new T.MeshToonMaterial({ color: '#b98a5c', gradientMap: ramp, side: T.DoubleSide }),
      ),
      g = new T.Group(),
      w = new T.Mesh(
        new T.CircleGeometry(r * 0.96, 14),
        new T.MeshToonMaterial({ color: '#8fc6d8', gradientMap: ramp }),
      );
    w.rotation.x = -Math.PI / 2;
    w.position.y = 0.05;
    m.position.y = 0.1;
    g.add(m, w);
    return g;
  },
  rod: () => new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshToonMaterial({ color: '#7a4c2e', gradientMap: ramp })),
};
function hands(W, X, { $, wk, tale, still }) {
  const all = G.all,
    who = (id) => all.find((a) => a.id == id),
    P = wk.P,
    D = wk.D,
    v = wk.v,
    V3 = (x, y, z) => new T.Vector3(x, y, z),
    ray = new T.Raycaster(),
    things = [],
    dust = bits(() => v.scene);
  let page = '',
    open = '',
    pl = null,
    grab = null,
    zoom = 1;
  const say = (s) => ($('wsay').textContent = s),
    floor = (x, z) => wk.nav().y(x, z);
  // the animal that walks along is moved through the walk itself, the others directly
  const wrap = (id, m, mate) => ({
    id,
    mate,
    root: m.root,
    m,
    body: () => m.d || m,
    get p() {
      return mate ? [D.x, floor(D.x, D.z), D.z] : m.root.position.toArray();
    },
    get a() {
      return mate ? D.a : m.root.rotation.y;
    },
    put(x, z, a, y = 0) {
      if (mate) {
        D.x = x;
        D.z = z;
        if (a != null) D.a = a;
        pl && (pl.lift = y);
      } else {
        m.root.position.set(x, floor(x, z) + y, z);
        if (a != null) m.root.rotation.y = a;
      }
    },
    pose(p) {
      if (mate) pl && (pl.pose = p);
      else m.pose(p);
    },
    gait(g) {
      if (mate) pl && (pl.gait = g);
      else this.body().gait = g;
    },
  });
  // the choices beside an animal, a page at a time
  const choices = (o) => {
    const id = o.id,
      k = sortOf(id),
      L = TOUCH[k],
      to = (a, f) => () => run(o, a, f),
      // a member of the family can be taken along or left behind right here
      go = !G.kin.includes(id)
        ? []
        : [
            wk.going(id)
              ? ['두고 가기', () => (wk.leave(id), say(tell('{은} 여기 두고 가요.', who(id).name)))]
              : ['데리고 가기', () => (wk.take(id), say(tell('{이} 따라나서요.', who(id).name)))],
          ],
      turn = (p) => () => {
        page = p;
      };
    if (pl)
      return [
        [
          '그만하기',
          () => {
            pl.stop = 1;
          },
        ],
      ];
    // it is up to something: that comes before everything else
    const up = wk.scenes?.due(id) ? [[wk.scenes.word(id), () => wk.scenes.start(o)]] : [];
    if (o.mate && open != id)
      return [
        ...up,
        [
          who(id).name + ' 만지기',
          () => {
            open = id;
            page = '';
          },
        ],
        ...go,
      ];
    if (page == 'snack' || page == 'meal') {
      const l = foodsOf(W, k).filter((f) => (f[2] == '사료') == (page == 'meal'));
      return [
        ...l.filter((f) => G.food[f[0]]).map((f) => [`${f[1]} ${G.food[f[0]]}`, to(page, f)]),
        ['사러 가기', () => G.shop(l.find((f) => !G.food[f[0]])?.[0] || l[0][0])],
        ['뒤로', turn('')],
      ];
    }
    const b = (a) => [TOUCHNAME[a], a == 'snack' || a == 'meal' ? turn(a) : to(a)],
      n = 4;
    return page == 'more'
      ? [...L.slice(n).map(b), ['뒤로', turn('')]]
      : [
          ...up,
          ...L.slice(0, n).map(b),
          ...(L.length > n ? [['더 보기', turn('more')]] : []),
          ...go,
          ...(o.mate
            ? [
                [
                  '닫기',
                  () => {
                    open = '';
                  },
                ],
              ]
            : []),
        ];
  };
  const thing = (o, extra) => {
    const t = {
      id: '@' + o.id,
      touch: o,
      get n() {
        return who(o.id).name;
      },
      get p() {
        return o.p;
      },
      h: 0.95,
      menu: () => choices(o),
      get t() {
        return wk.scenes?.due(o.id);
      },
      key: () => [o.id, page, open, !!pl, t.t] + '',
      go() {
        open = o.id;
        page = '';
      },
      rank: (r) => (open == o.id ? r - 1.5 : o.mate ? 2.09 : r),
      ...extra,
    };
    return t;
  };
  // who can be touched here: the one walking along, and the family in the yard. Rooms add their own.
  let mate = null,
    yard = [],
    file = [];
  const list = () => {
    if (!wk.nav()) return [];
    const id = wk.mate(),
      o = [];
    if (id) {
      const m = wk.pet();
      if (mate?.touch.m != m) mate = thing(wrap(id, m, true), { last: 1 });
      o.push(mate);
    } else mate = null;
    // the ones that walk along on their own leashes
    const pack = wk.along();
    for (const k of pack) {
      const m = wk.one(k);
      if (!m?.d) continue;
      let t = file.find((t) => t.touch.m == m);
      if (!t) file.push((t = thing(wrap(k, m))));
      o.push(t);
    }
    if (!wk.room())
      for (const a of wk.herd?.(wk.rid()) || []) {
        if (a.id == id || pack.includes(a.id)) continue;
        let t = yard.find((t) => t.touch.m == a.o);
        if (!t) yard.push((t = thing(Object.assign(wrap(a.id, a.o), { act: a }))));
        o.push(t);
      }
    return o;
  };
  const hit = (x, y) => {
    let best = null,
      bd = 1;
    for (const t of wk.things()) {
      if (!t.touch || (t.on && !t.on())) continue;
      const q = t.p,
        h = t.touch.body().headY(),
        b = v.project(q[0], q[1] + 0.2, q[2]),
        c = v.project(h.x, h.y, h.z),
        r = Math.max(26, v.ppm * 0.34);
      for (const p of [b, c]) {
        const e = Math.hypot(p[0] - x, p[1] - y) / r;
        if (e < bd) {
          bd = e;
          best = t;
        }
      }
    }
    return best;
  };
  const local = (e) => {
      const b = v.cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    },
    near = (o) => Math.hypot(o.p[0] - P.x, o.p[2] - P.z) < 2.1;
  // pressing on an animal belongs to the animal, not to the walk: a tap opens its choices, a stroke pets it
  wk.grab = (e) => {
    if (tale.talking()) return false;
    const [x, y] = local(e);
    if (pl) {
      if (pl.act != 'pet') return false;
      grab = { id: e.pointerId, x, y, t: null };
      v.cv.setPointerCapture(e.pointerId);
      return true;
    }
    const t = hit(x, y);
    if (!t) return false;
    grab = { id: e.pointerId, x, y, t };
    v.cv.setPointerCapture(e.pointerId);
    return true;
  };
  v.cv.addEventListener('pointerdown', (e) => {
    if (e.pointerType == 'mouse' && !e.button) wk.grab(e);
  });
  v.cv.addEventListener('pointermove', (e) => {
    if (grab?.id != e.pointerId) {
      if (e.pointerType == 'mouse' && !wk.hold) {
        const t = hit(...local(e));
        v.cv.style.cursor = t ? 'grab' : '';
      }
      return;
    }
    const [x, y] = local(e);
    if (grab.t && Math.hypot(x - grab.x, y - grab.y) > 9) {
      const o = grab.t.touch;
      grab.t = null;
      grab.moved = 1;
      if (near(o)) run(o, 'pet');
      else wk.go(o.p[0] + 0.6, o.p[2] + 0.6);
    }
    if (pl?.act == 'pet' && !grab.t) pl.rub = [x, y, performance.now() / 1000];
  });
  const drop = (e) => {
    if (grab?.id != e.pointerId) return;
    const t = grab.t;
    grab = null;
    wk.slid = performance.now();
    if (t && e.type == 'pointerup') {
      tale.hush(null);
      open = t.touch.id;
      page = '';
      if (!near(t.touch)) {
        tale.want(t.id);
        wk.go(t.p[0] + 0.6, t.p[2] + 0.6);
      }
      v.need = true;
    }
  };
  v.cv.addEventListener('pointerup', drop);
  v.cv.addEventListener('pointercancel', drop);
  const prop = (m) => {
      m.traverse((q) => (q.userData.walker = 1));
      things.push(m);
      v.scene.add(m);
      return m;
    },
    clear = () => {
      for (const m of things) m.removeFromParent();
      things.length = 0;
    };
  const turnTo = (a, b, k) => a + Math.atan2(S3(b - a), Math.cos(b - a)) * k,
    ease2 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  const run = (o, act, f) => {
    if (pl || !wk.nav()) return;
    const id = o.id,
      s = G.st[id];
    if (s && readDog(s, G.KG[id]).look == 'ill' && act == 'ball')
      return say(tell('{이} 아파요. 오늘은 공놀이 말고 쉬게 해 줘요.', who(id).name));
    if (s && act == 'zoom' && (weary(s) || readDog(s, G.KG[id]).look == 'ill'))
      return say(tell('{은} 오늘 뛸 기운이 없어요. 재우고 나서 놀아요.', who(id).name));
    if (s && act == 'ball' && weary(s)) return say(tell('{이} 지쳤어요. 재우고 나서 던져 줘요.', who(id).name));
    const y = (v.yaw * Math.PI) / 180,
      R = [Math.cos(y), -S3(y)],
      C = [S3(y), Math.cos(y)],
      [ax, ay, az] = o.p,
      h = o.body().headY(),
      hl = Math.min(0.6, Math.max(0.06, Math.hypot(h.x - ax, h.z - az))),
      side = act == 'brush' || act == 'bath' || act == 'belly',
      flank = act == 'sit' || act == 'nap';
    // in front of its nose, or at its far side so that the animal stays in view
    let best = null;
    // behind it first, then behind and to one side, then beside it: never between the animal and the eye
    for (const q of side ? [0, 1, -1, 2, -2] : [1, -1]) {
      const far = Math.abs(q) < 2 ? 0.42 : 0,
        off = q ? Math.sign(q) * (far ? 0.35 : 0.55) : 0,
        x = side
          ? ax - C[0] * far + R[0] * off
          : flank
            ? ax - R[0] * q * 0.5
            : ax + R[0] * q * (hl + (act == 'ball' || act == 'wand' ? 0.85 : 0.4)),
        z = side
          ? az - C[1] * far + R[1] * off
          : flank
            ? az - R[1] * q * 0.5
            : az + R[1] * q * (hl + (act == 'ball' || act == 'wand' ? 0.85 : 0.4));
      if (wk.free(x, z, ay) && (!best || (!side && Math.hypot(x - P.x, z - P.z) < best.d)))
        best = { x, z, q: Math.sign(q) || 1, d: Math.hypot(x - P.x, z - P.z) };
    }
    if (!best) {
      const d = Math.hypot(P.x - ax, P.z - az) || 1;
      best = { x: P.x, z: P.z, q: (P.x - ax) * R[0] + (P.z - az) * R[1] > 0 ? 1 : -1, d: 0, near: d };
    }
    const face = side
        ? Math.atan2(C[0], C[1])
        : flank
          ? Math.atan2(C[0] + R[0] * best.q * 0.5, C[1] + R[1] * best.q * 0.5)
          : Math.atan2(ax - best.x, az - best.z),
      look = flank
        ? Math.atan2(C[0], C[1])
        : side
          ? Math.atan2(R[0] * best.q, R[1] * best.q)
          : Math.atan2(best.x - ax, best.z - az);
    pl = wk.play = {
      o,
      act,
      f,
      id,
      best,
      face,
      look,
      t0: 0,
      from: [ax, ay, az],
      hl,
      phase: 0,
      dur: TOUCHTIME[act],
      pose:
        act == 'nap' || act == 'belly'
          ? 'lie'
          : act == 'sit' || act == 'pet' || act == 'snack' || act == 'perch' || act == 'paw'
            ? 'sit'
            : 'stand',
      gait: 0,
      lift: 0,
      mem: {},
    };
    if (o.act) {
      o.act.hold = true;
      o.act.path = [];
    }
    if (!o.mate) o.m.pose('stand');
    wk.hold = true;
    wk.me.p.busy = true;
    v.cv.parentNode.classList.add('hands');
    v.need = true;
    if (still) {
      award();
      finish();
    }
  };
  // a pleased animal that knows the player sometimes goes on by itself: over on its back, or off at a run
  const joyOf = (id, act, p, q) => {
    const k = kindOf(id),
      s = G.st[id];
    if (!['pet', 'brush', 'snack'].includes(act) || !TOUCH[sortOf(id)].includes('belly') || p > 0.35) return '';
    if (bondOf((s || G.tieOf('a:' + id)).bond).i < 1 || (s && readDog(s, G.KG[id]).look == 'ill')) return '';
    return q < G.mind(id)[0] / 6 && !(s && weary(s)) ? 'zoom' : 'belly';
  };
  const finish = () => {
    const o = pl.o,
      b = o.body(),
      joy = !still && !pl.stop && joyOf(o.id, pl.act, Math.random(), Math.random());
    wk.me.p.at = [null, null];
    wk.me.p.low = wk.me.p.lean = wk.me.p.floor = 0;
    b.gait = 0;
    b.act(null, 0);
    if (kindOf(o.id) == 'bird' || pl.lift) o.put(pl.from[0], pl.from[2]);
    clear();
    if (o.act) {
      o.act.hold = false;
      o.act.wait = 3;
    }
    pl = wk.play = null;
    wk.hold = false;
    wk.me.p.busy = false;
    v.cv.parentNode.classList.remove('hands');
    v.need = true;
    tale.hush(null);
    if (joy) run(o, joy);
  };
  const award = () => {
    if (pl.paid) return;
    pl.paid = 1;
    const { id, act, f, o } = pl,
      n = TOUCHTIE[act] || act,
      s = G.st[id],
      own = G.feel(id, n),
      fav = f && who(id).fav == f[0],
      name = who(id).name;
    if (f) G.food[f[0]]--;
    if (s) {
      if (f) care(s, f[0], G.mind(id));
      else if (CARE[act]) care(s, act, G.mind(id));
    }
    const r = s ? G.tie(id, fav ? 'fav' : n) : G.link('a:' + id, n, BOND),
      h = o.body().headY(),
      q = v.project(h.x, h.y + 0.2, h.z),
      line = fav ? who(id).line?.fav : null;
    pop(v.cv.parentNode, r, q[0], q[1]);
    say(
      (line
        ? `${name}: “${line}”`
        : tell((own.line && own.line.replace(/^>/, '')) || KINDSAY[act]?.[sortOf(id)] || TOUCHSAY[act], name)) +
        (r.up ? ' ' + tieText(r) : ''),
    );
    wk.scenes?.count(id);
    G.change();
  };
  // the top of the fur straight above a spot, so a hand rests on the animal and never inside it
  const skin = (x, z, y) => {
    ray.set(V3(x, y + 0.9, z), DOWN);
    const q = ray.intersectObject(pl.o.root, true)[0];
    return q ? q.point.y : null;
  };
  const kneel = (top) => {
    const p = wk.me.p,
      h = top - floor(P.x, P.z);
    p.low = Math.max(0, Math.min(1, (0.66 - h) / 0.28));
    p.lean = Math.max(0.08, Math.min(0.75, (0.62 - h) * 1.5));
  };
  const DO = {
    pet(e, now) {
      const { o, hl, mem: m } = pl,
        b = o.body(),
        H = b.headY(),
        [ax, , az] = o.p,
        d = Math.hypot(H.x - ax, H.z - az) || 1,
        bx = (ax - H.x) / d,
        bz = (az - H.z) / d;
      if (!m.on || now - m.on > 3) {
        m.on = now;
        b.act('pet', now);
        SND.act('pet', o.id);
      }
      const [w, far, least] = PETWAY[sortOf(o.id)] || [4.6, 0.75, 0.12];
      let s = 0.5 - 0.5 * Math.cos(e * w),
        up = S3(e * w) < 0 ? 0.035 : 0;
      const r = pl.rub;
      if (r && now - r[2] < 1.2) {
        const a = v.project(H.x, H.y, H.z),
          q = v.project(ax - (H.x - ax) * 0.4, H.y - 0.05, az - (H.z - az) * 0.4),
          L = (q[0] - a[0]) ** 2 + (q[1] - a[1]) ** 2 || 1;
        s = Math.max(-0.15, Math.min(1.3, (((r[0] - a[0]) * (q[0] - a[0]) + (r[1] - a[1]) * (q[1] - a[1])) / L) * 1.4));
        up = 0;
        if (Math.abs(s - (m.s ?? s)) > 0.25) {
          m.s = s;
          navigator.vibrate?.(6);
          if (Math.random() < 0.4) dust.at(H.x, H.y + 0.05, H.z, '#e8788a', 1, 0.3, 2, 0.05);
        } else m.s ??= s;
        pl.dur = Math.min(16, Math.max(pl.dur, e + 1.4));
      }
      m.q = (m.q ?? s) + (s - (m.q ?? s)) * 0.35;
      const x = H.x + bx * m.q * Math.max(least, hl * far),
        z = H.z + bz * m.q * Math.max(least, hl * far),
        y = (skin(x, z, H.y) ?? H.y) + 0.015 + up;
      wk.me.p.at = [V3(x, y, z), null];
      kneel(H.y);
    },
    // a fine rain from a hand held over it: what a frog or a newt likes better than being touched
    mist(e, now) {
      const { o, mem: m } = pl,
        H = o.body().headY();
      wk.me.p.at = [V3(H.x, H.y + 0.32 + 0.02 * S3(e * 9), H.z), null];
      kneel(H.y + 0.3);
      if (e > 0.6 && e < 3.6 && now - (m.d || 0) > 0.12) {
        m.d = now;
        dust.at(
          H.x + (Math.random() - 0.5) * 0.16,
          H.y + 0.28,
          H.z + (Math.random() - 0.5) * 0.16,
          '#9fd8ec',
          2,
          0.25,
          2,
          0.03,
        );
        if (!m.on) {
          m.on = 1;
          o.body().act('pet', now);
          SND.fx('brush', { v: 0.18, rate: 1.7 });
        }
      }
    },
    // over on its back, with a hand on the belly
    belly(e, now) {
      const { o, hl, mem: m } = pl,
        b = o.body(),
        H = b.headY(),
        [ax, ay, az] = o.p,
        a = o.a;
      if (!m.on) {
        m.on = 1;
        b.act('belly', now);
        SND.act('pet', o.id);
      }
      const g = ease2((e - 1) / 0.5) * (1 - ease2((e - 5.6) / 0.4)),
        s = hl * (0.3 * S3(e * 5) - 0.1),
        x = ax + S3(a) * s,
        z = az + Math.cos(a) * s,
        y = (skin(x, z, ay + 0.2) ?? ay + 0.2) + 0.015;
      wk.me.p.at = [g > 0.1 ? V3(x, y + (1 - g) * 0.25, z) : null, null];
      kneel(y);
      if (e > 1.6 && e > (m.h || 0)) {
        m.h = e + 0.9;
        navigator.vibrate?.(6);
        dust.at(ax, y + 0.12, az, '#e8788a', 1, 0.3, 2, 0.05);
        if (kindOf(o.id) == 'dog') dust.at(H.x, H.y, H.z, '#f2c94c', 1, 0.3, 2, 0.04);
      }
    },
    // round and round the player as fast as it can; where something is in the way it turns back
    zoom(e, now, dt) {
      const { o, mem: m } = pl,
        b = o.body(),
        k = kindOf(o.id),
        fly = k == 'bird',
        [ax, , az] = o.p,
        n = 20,
        at = (i, r = m.r) => [P.x + S3((i / n) * 6.2832) * r, P.z + Math.cos((i / n) * 6.2832) * r];
      if (!m.ok) {
        // the widest circle with the longest free stretch
        for (const r of fly ? [0.8] : wk.room() ? [1.1, 0.8] : [1.9, 1.5, 1.1]) {
          const ok = Array.from({ length: n }, (_, i) => fly || wk.free(...at(i, r), pl.from[1]));
          if (!m.ok || ok.filter(Boolean).length > m.ok.filter(Boolean).length + 2) {
            m.ok = ok;
            m.r = r;
          }
        }
        const d = (i) => Math.hypot(at(i)[0] - ax, at(i)[1] - az);
        m.i = m.ok
          .map((q, i) => (q ? i : -1))
          .filter((i) => i >= 0)
          .sort((i, j) => d(i) - d(j))[0];
        m.d = 1;
        m.v = 2.9 + 0.45 * G.mind(o.id)[0];
        b.act('bow', now);
        SND.cry(o.id, 0.4);
      }
      wk.me.p.at = [null, null];
      wk.me.p.low += (0.25 - wk.me.p.low) * Math.min(1, dt * 5);
      P.a = turnTo(P.a, Math.atan2(ax - P.x, az - P.z), Math.min(1, dt * 7));
      const back = e > pl.dur - 2.4,
        t = back ? [pl.from[0], pl.from[2]] : m.i == null ? [ax, az] : at(m.i),
        d = Math.hypot(t[0] - ax, t[1] - az);
      if (e < 0.7) return;
      if (!m.go) {
        m.go = 1;
        b.act(null, 0);
      }
      m.up = (m.up || 0) + ((fly && !m.end ? 1 : 0) - (m.up || 0)) * Math.min(1, dt * 3);
      const lift = fly
        ? m.up * (0.95 + 0.08 * S3(e * 5))
        : k == 'rabbit'
          ? Math.abs(S3(e * 6)) * 0.16
          : Math.abs(S3(e * 9)) * 0.04;
      if (m.end || (back && d < 0.08)) {
        if (!m.end) {
          m.end = 1;
          o.gait(0);
          b.act('hop', now);
        }
        o.put(t[0], t[1], turnTo(o.a, pl.look, Math.min(1, dt * 9)), fly ? lift : 0);
        return;
      }
      const s = Math.min(d, m.v * dt);
      if (d < 0.25 && !back && m.i != null) {
        let j = (m.i + m.d + n) % n;
        if (!m.ok[j]) {
          m.d = -m.d;
          j = (m.i + m.d + n) % n;
        }
        if (m.ok[j]) m.i = j;
      }
      o.put(
        ax + ((t[0] - ax) / (d || 1)) * s,
        az + ((t[1] - az) / (d || 1)) * s,
        d > 0.02 ? turnTo(o.a, Math.atan2(t[0] - ax, t[1] - az), Math.min(1, dt * 14)) : null,
        lift,
      );
      o.gait(fly ? 0 : 1.35);
      if (fly && !(e * 2 - (m.f || 0) < 1)) {
        m.f = e * 2;
        b.act('hop', now);
      }
      if (!fly && Math.random() < 0.3) dust.at(ax, o.p[1] + 0.03, az, '#c9b08a', 2, 0.5);
    },
    paw(e, now) {
      const { o, mem: m } = pl,
        b = o.body(),
        H = b.headY(),
        a = o.a;
      if (!m.on) {
        m.on = 1;
        b.act('paw', now);
      }
      wk.me.p.at = [
        V3(
          H.x + S3(a) * 0.12 - Math.cos(a) * 0.06,
          H.y - 0.16 + 0.02 * S3(e * 9),
          H.z + Math.cos(a) * 0.12 + S3(a) * 0.06,
        ),
        null,
      ];
      kneel(H.y - 0.1);
    },
    snack(e, now) {
      const { o, mem: m } = pl,
        b = o.body(),
        H = b.headY(),
        a = o.a,
        k = kindOf(o.id);
      if (!m.t) {
        m.t = THING.treat(
          pl.f?.[2] == '간식'
            ? {
                melon: '#e0604c',
                cheese: '#f0c94a',
                sweet: '#d98a3a',
                pollack: '#e8d9b0',
                bday: '#f4c6d0',
                carrot: '#e8843a',
                millet: '#d9c07a',
              }[pl.f[0]] || TREATS.dog
            : TREATS[k] || TREATS.dog,
        );
        wk.me.p.grip[0].add(m.t);
      }
      const g = ease2(e / 0.7),
        q = e > 1.9 ? 1 : 0;
      if (e > 0.7 && !m.on) {
        m.on = 1;
        b.act('nibble', now);
      }
      m.t.visible = e < 1.5;
      m.t.scale.setScalar(Math.max(0.05, 1 - Math.max(0, e - 0.95) * 1.7));
      if (e > 0.95 && e < 1.6 && Math.random() < 0.3)
        dust.at(H.x + S3(a) * 0.1, H.y - 0.06, H.z + Math.cos(a) * 0.1, '#c99a62', 1, 0.3);
      if (q) {
        const x = H.x,
          z = H.z;
        wk.me.p.at = [
          V3(x - S3(a) * 0.05 * S3(e * 9), (skin(x, z, H.y) ?? H.y) + 0.02, z - Math.cos(a) * 0.05 * S3(e * 9)),
          null,
        ];
      } else
        wk.me.p.at = [
          V3(H.x + S3(a) * (0.28 - 0.15 * g), H.y - 0.05 - 0.12 * (1 - g), H.z + Math.cos(a) * (0.28 - 0.15 * g)),
          null,
        ];
      kneel(H.y);
    },
    dish(e, now, c, act) {
      const { o, mem: m } = pl,
        b = o.body(),
        [ax, ay, az] = pl.from,
        a = o.a;
      if (!m.b) {
        m.b = prop(THING.bowl(c));
        m.p = [ax + S3(a) * (pl.hl + 0.1), az + Math.cos(a) * (pl.hl + 0.1)];
      }
      const [x, z] = m.p,
        y = floor(x, z) + 0.035,
        g = ease2((e - 0.1) / 0.7),
        fx = S3(P.a),
        fz = Math.cos(P.a),
        hx = P.x + fx * 0.26,
        hz = P.z + fz * 0.26;
      m.b.position.set(hx + (x - hx) * g, ay + 0.45 + (y - ay - 0.45) * g, hz + (z - hz) * g);
      const down = e < 1;
      if (down) {
        const s = 0.09,
          q = m.b.position;
        wk.me.p.at = [V3(q.x - fz * s, q.y + 0.02, q.z + fx * s), V3(q.x + fz * s, q.y + 0.02, q.z - fx * s)];
        wk.me.p.low = g;
        wk.me.p.lean = 0.15 + g * 0.5;
      } else {
        wk.me.p.at = [null, null];
        wk.me.p.low = 0.75;
        wk.me.p.lean = 0.1;
      }
      if (e > 1 && !m.on) {
        m.on = 1;
        b.act('eat', now);
        SND.act(act, o.id);
      }
      const left = Math.max(0.02, 1 - Math.max(0, e - 1.3) / (pl.dur - 2));
      m.b.food.scale.set(left ** 0.5, 1, left ** 0.5);
      if (e > 1.4 && Math.random() < 0.12) dust.at(x, y + 0.05, z, c, 1, 0.5);
    },
    meal(e, now) {
      DO.dish(
        e,
        now,
        {
          fish: '#e0937a',
          senior: '#f0e2c0',
          can: '#8a4a38',
          fresh: '#c9b25a',
          tuna: '#e0b8a0',
          hay: '#c9c070',
          seed: '#d8b878',
          greens: '#6f9a4a',
          link: '#8a4038',
          pellet: '#b98a5a',
          jelly: '#e0a03a',
        }[pl.f?.[0]] || '#a8693a',
        'eat',
      );
    },
    water(e, now) {
      DO.dish(e, now, '#9fd4e6', 'water');
    },
    brush(e, now) {
      const { o, hl, mem: m } = pl,
        b = o.body(),
        H = b.headY(),
        [ax, , az] = o.p,
        a = o.a;
      if (!m.t) {
        m.t = THING.brush();
        wk.me.p.grip[0].add(m.t);
        m.n = -1;
        SND.act('brush', o.id);
      }
      const c = e / 1.15,
        n = c | 0,
        s = c - n,
        g = s < 0.72 ? ease2(s / 0.72) : 1 - ease2((s - 0.72) / 0.28),
        x = ax + S3(a) * hl * (0.55 - 1.25 * g),
        z = az + Math.cos(a) * hl * (0.55 - 1.25 * g),
        y = (skin(x, z, H.y) ?? H.y - 0.1) + 0.05 + (s > 0.72 ? 0.07 : 0);
      if (n != m.n) {
        m.n = n;
        if (n) b.act('pet', now);
      }
      if (s < 0.72 && Math.random() < 0.16) dust.at(x, y, z, DOGS[o.id]?.light || '#d8c3a0', 1, 0.5, 1.4);
      wk.me.p.at = [
        V3(x, y, z),
        V3(
          ax + S3(a) * hl * 0.6,
          (skin(ax + S3(a) * hl * 0.6, az + Math.cos(a) * hl * 0.6, H.y) ?? y) + 0.01,
          az + Math.cos(a) * hl * 0.6,
        ),
      ];
      kneel(y + 0.05);
    },
    bath(e, now) {
      const { o, hl, mem: m } = pl,
        b = o.body(),
        H = b.headY(),
        [ax, ay, az] = o.p,
        a = o.a;
      if (!m.tub) {
        m.tub = prop(THING.tub(Math.max(0.3, hl + 0.14)));
        m.tub.position.set(ax, ay, az);
        m.f = [];
        SND.act('bath', o.id);
      }
      m.tub.scale.setScalar(ease2(e / 0.35) * (1 - ease2((e - 5.9) / 0.4)) + 0.001);
      if (e < 3.7) {
        const pt = (i) => {
          const s = 0.45 * S3(e * 5.5 + i * Math.PI) - 0.05,
            x = ax + S3(a) * hl * (s + (i ? 0.35 : -0.2)),
            z = az + Math.cos(a) * hl * (s + (i ? 0.35 : -0.2));
          return V3(x, (skin(x, z, H.y) ?? H.y - 0.1) + 0.02, z);
        };
        const p = [pt(0), pt(1)];
        wk.me.p.at = p;
        if (e > 0.4 && m.f.length < 15 && e > m.f.length * 0.2 + 0.4) {
          const q = p[m.f.length % 2],
            f = prop(THING.foam());
          f.position.set(q.x + (Math.random() - 0.5) * 0.1, q.y + 0.01, q.z + (Math.random() - 0.5) * 0.1);
          f.scale.setScalar(0.6 + Math.random() * 0.7);
          m.f.push(f);
        }
        if (Math.random() < 0.3) dust.at(p[0].x, p[0].y + 0.03, p[0].z, '#eaf6ff', 1, 0.7);
        kneel(H.y - 0.12);
      } else if (e < 4.8) {
        if (!m.pour) {
          m.pour = 1;
          SND.act('bath', o.id);
        }
        const s = (e - 3.7) / 1.1;
        wk.me.p.at = [V3(ax, H.y + 0.32, az), V3(ax + S3(a) * 0.15, H.y + 0.32, az + Math.cos(a) * 0.15)];
        wk.me.p.low = 0;
        wk.me.p.lean = 0.2;
        for (let i = 0; i < 3; i++)
          dust.at(
            ax + S3(a) * hl * (s * 1.6 - 0.8),
            H.y + 0.25,
            az + Math.cos(a) * hl * (s * 1.6 - 0.8),
            '#a9dcec',
            1,
            0.25,
            0.1,
            0.045,
          );
        while (m.f.length > 15 * (1 - s)) m.f.pop().removeFromParent();
      } else {
        while (m.f.length) m.f.pop().removeFromParent();
        if (!m.on) {
          m.on = 1;
          b.act('shake', now);
        }
        if (e < 5.9) dust.at(ax, H.y, az, '#bfe6f2', 3, 1.8, 1.2, 0.04);
        const q = S3(P.a),
          w = Math.cos(P.a);
        wk.me.p.lean = -0.12;
        wk.me.p.at =
          e < 5.9
            ? [
                V3(P.x + q * 0.2 - w * 0.08, ay + 0.72, P.z + w * 0.2 + q * 0.08),
                V3(P.x + q * 0.2 + w * 0.08, ay + 0.72, P.z + w * 0.2 - q * 0.08),
              ]
            : [null, null];
      }
    },
    nap(e, now) {
      const { o, mem: m } = pl,
        H = o.body().headY(),
        [ax, , az] = o.p,
        s = 0.5 - 0.5 * Math.cos(e * 2.2),
        x = H.x + (ax - H.x) * s * 0.9,
        z = H.z + (az - H.z) * s * 0.9;
      wk.me.p.at = [null, null];
      wk.me.p.at[pl.best.q > 0 ? 0 : 1] = V3(x, (skin(x, z, H.y) ?? H.y) + 0.015, z);
      wk.me.p.low = 1;
      wk.me.p.lean = 0.3;
      if (!m.on) {
        m.on = 1;
        if (!o.mate) o.m.pose('lie');
        SND.act('nap', o.id);
      }
      if (e > 1.4 && e > (m.z || 0)) {
        m.z = e + 0.8;
        dust.at(H.x, H.y + 0.15, H.z, '#cfe0f0', 1, 0.25, -1, 0.07);
      }
    },
    sit(e, now) {
      const { o, mem: m } = pl,
        H = o.body().headY(),
        [ax, , az] = o.p;
      if (!m.on) {
        m.on = 1;
        if (!o.mate) o.m.pose('sit');
      }
      if (e > 1.6 && !m.n) {
        m.n = 1;
        o.body().act('tilt', now);
      }
      const x = (H.x + ax) / 2,
        z = (H.z + az) / 2;
      wk.me.p.at = [null, null];
      wk.me.p.at[pl.best.q > 0 ? 0 : 1] = e > 0.8 ? V3(x, (skin(x, z, H.y) ?? H.y) + 0.01 + 0.01 * S3(e * 3), z) : null;
      wk.me.p.low = 1;
      wk.me.p.floor = 1;
      wk.me.p.lean = 0.12;
    },
    perch(e, now) {
      const { o, mem: m } = pl,
        k = kindOf(o.id),
        a = o.a,
        b = o.body(),
        [ax, ay, az] = pl.from,
        g = ease2((e - 0.9) / 0.7) * (1 - ease2((e - 4.5) / 0.6)),
        fly = k == 'bird',
        p = V3(P.x + S3(P.a) * (fly ? 0.3 : 0.4), ay + (fly ? 0.46 : 0.17), P.z + Math.cos(P.a) * (fly ? 0.3 : 0.4));
      wk.me.p.at = [p, fly ? null : V3(p.x + 0.06, p.y, p.z + 0.06)];
      if (fly) {
        wk.me.p.low = 0.2;
        wk.me.p.lean = 0.1;
      } else {
        wk.me.p.low = 1;
        wk.me.p.lean = 0.6;
      }
      o.put(
        ax + (p.x - ax) * g,
        az + (p.z - az) * g,
        null,
        g * (fly ? 0.49 : 0.2) + (fly ? S3(Math.min(1, g) * Math.PI) * 0.12 : 0),
      );
      if (!fly) o.gait(g > 0.02 && g < 0.98 ? 0.6 : 0);
      if (e > 0.9 && !m.on) {
        m.on = 1;
        b.act('hop', now);
        if (fly) SND.fx('flap', { v: 0.4 });
      }
      if (e > 2.2 && !m.s) {
        m.s = 1;
        b.act('sing', now);
        SND.cry(o.id, 0.4);
      }
    },
    wand(e, now) {
      const { o, mem: m } = pl,
        b = o.body(),
        a = o.a,
        [ax, ay, az] = pl.from;
      if (!m.r) {
        m.r = prop(THING.rod());
        m.l = prop(THING.rod());
        m.f = prop(THING.feather());
      }
      const hand = V3(P.x + S3(P.a) * 0.24, ay + 0.6, P.z + Math.cos(P.a) * 0.24),
        w = S3(e * 3.1),
        u = S3(e * 1.7),
        nx = Math.cos(a),
        nz = -S3(a),
        F = V3(
          ax + S3(a) * (pl.hl + 0.22) + nx * w * 0.34,
          ay + 0.16 + 0.2 * Math.abs(u),
          az + Math.cos(a) * (pl.hl + 0.22) + nz * w * 0.34,
        ),
        tip = V3((hand.x + F.x) / 2, ay + 0.95, (hand.z + F.z) / 2);
      const bar = (r, p, q, s) => {
        r.position.copy(p).add(q).multiplyScalar(0.5);
        r.lookAt(q);
        r.scale.set(s, s, p.distanceTo(q));
      };
      bar(m.r, hand, tip, 0.022);
      bar(m.l, tip, F, 0.008);
      m.f.position.copy(F);
      m.f.rotation.z = w * 0.6;
      wk.me.p.at = [hand, null];
      const j = e % 1.5,
        pounce = j > 1 ? S3(((j - 1) / 0.5) * Math.PI) : 0;
      o.put(
        ax + (F.x - ax) * pounce * 0.45,
        az + (F.z - az) * pounce * 0.45,
        turnTo(a, Math.atan2(F.x - ax, F.z - az), 0.2),
        pounce * 0.09,
      );
      if (((e / 1.5) | 0) != m.n) {
        m.n = (e / 1.5) | 0;
        b.act(m.n % 2 ? 'bow' : 'swat', now);
      }
      if (j > 1.02 && m.h != m.n) {
        m.h = m.n;
        b.act('swat', now);
        dust.at(F.x, F.y, F.z, '#e8b53a', 2, 0.5);
      }
    },
    ball(e, now, dt) {
      const { o, mem: m } = pl,
        b = o.body(),
        N = wk.nav(),
        [ax, ay, az] = pl.from,
        a = o.a;
      if (!m.t) {
        m.t = prop(THING.ball());
        const far = wk.room() ? [1.3, 3] : [2.6, 5],
          s = N.I(ax, az),
          fl = N.flood(s),
          y = (v.yaw * Math.PI) / 180,
          dx = -S3(P.a),
          dz = -Math.cos(P.a);
        let best = s,
          bd = -9;
        for (const i of fl.q) {
          const [x, z] = N.at(i),
            d = Math.hypot(x - ax, z - az);
          if (d < far[0] || d > far[1]) continue;
          const k = -((x - ax) * dx + (z - az) * dz) / d + d * 0.08 + Math.random() * 0.3;
          if (k > bd) {
            bd = k;
            best = i;
          }
        }
        m.way = [];
        for (let i = best; i != s && i >= 0; i = fl.from[i]) m.way.unshift(N.at(i));
        m.to = m.way.at(-1) || [ax, az];
        m.i = 0;
        m.at = 'wind';
      }
      const hand = V3(P.x + S3(P.a) * 0.15, ay + 0.85, P.z + Math.cos(P.a) * 0.15),
        H = b.headY(),
        mouth = V3(H.x + S3(a) * 0.1, H.y - 0.05, H.z + Math.cos(a) * 0.1),
        sp = (1.9 + 0.75 * G.mind(o.id)[0]) * dt,
        go = (back) => {
          const t = m.way[m.i] || (back ? [ax, az] : m.to),
            [x, , z] = o.p,
            d = Math.hypot(t[0] - x, t[1] - z);
          if (d <= sp) {
            o.put(t[0], t[1]);
            m.i += back ? -1 : 1;
            return back ? m.i < -1 : m.i >= m.way.length;
          }
          o.put(
            x + ((t[0] - x) / d) * sp,
            z + ((t[1] - z) / d) * sp,
            turnTo(a, Math.atan2(t[0] - x, t[1] - z), Math.min(1, dt * 12)),
          );
          return false;
        };
      if (m.at == 'wind') {
        const g = e < 0.35 ? e / 0.35 : 1;
        wk.me.p.at = [e < 0.4 ? V3(P.x - S3(P.a) * 0.22 * g, ay + 0.9, P.z - Math.cos(P.a) * 0.22 * g) : hand, null];
        wk.me.p.lean = e < 0.4 ? -0.15 : 0.25;
        m.t.position.copy(V3(0, 0, 0).setFromMatrixPosition(wk.me.p.grip[0].matrixWorld));
        if (e < 0.1) b.act('bow', now);
        if (e > 0.52) {
          m.at = 'air';
          m.e = e;
          m.s = m.t.position.clone();
          SND.fx('ball', { v: 0.4, at: 0.75 });
        }
      } else {
        const q = e - m.e;
        if (m.at == 'air' || (m.at == 'run' && !m.got)) {
          const k = Math.min(1, q / 0.8),
            y = floor(...m.to) + 0.06;
          m.t.position.set(
            m.s.x + (m.to[0] - m.s.x) * k,
            k < 1
              ? m.s.y + (y - m.s.y) * k + S3(k * Math.PI) * 0.7
              : y + Math.abs(S3((q - 0.8) * 7)) * 0.28 * Math.max(0, 1 - (q - 0.8) / 1.1),
            m.s.z + (m.to[1] - m.s.z) * k,
          );
          m.t.rotation.x += dt * 9;
          if (q > 0.3) {
            if (m.at == 'air') {
              b.act(null, 0);
              wk.me.p.at = [null, null];
              wk.me.p.lean = 0;
            }
            m.at = 'run';
          }
        }
        if (m.at == 'run') {
          o.gait(1.3);
          if (Math.random() < 0.12) dust.at(o.p[0], o.p[1] + 0.03, o.p[2], '#c9b08a', 1, 0.4);
          if (go() && q > 0.8) {
            m.got = 1;
            m.at = 'back';
            m.i = m.way.length - 2;
            SND.cry(o.id, 0.25);
          }
        } else if (m.at == 'back') {
          o.gait(1.1);
          m.t.position.copy(mouth);
          if (go(1)) {
            o.gait(0);
            m.at = 'give';
            m.g = e;
            pl.pose = 'sit';
            if (!o.mate) o.m.pose('sit');
          }
        } else if (m.at == 'give') {
          const k = e - m.g;
          o.put(ax, az, turnTo(a, pl.look, 0.2));
          if (k < 0.5) m.t.position.copy(mouth);
          else {
            const y = floor(ax, az) + 0.06;
            m.t.position.y += (y - m.t.position.y) * 0.25;
          }
          if (k > 0.4) DO.pet(k, now);
          pl.dur = m.g + 2.6;
        }
      }
    },
  };
  // something handed to a villager: both reach out, and it goes from one hand to the other
  let hand = null;
  const pass = (you, c) => {
    if (still || !you) return;
    const m = THING.treat(c);
    m.scale.setScalar(2.4);
    m.traverse((q) => (q.userData.walker = 1));
    hand = { you, m, t: 0 };
  };
  const handing = (dt) => {
    if (!hand) return false;
    const { you, m } = hand,
      q = you.root.position,
      e = (hand.t += dt),
      g = wk.me.p.grip[0],
      mid = V3((P.x + q.x) / 2, q.y + 0.62, (P.z + q.z) / 2),
      h = e > 0.7 ? you.grip[0] : g;
    if (m.parent != h) h.add(m);
    if (e > 1.7) {
      m.removeFromParent();
      hand = null;
      wk.me.p.at = [null, null];
      you.at = [null, null];
      return true;
    }
    wk.me.p.at = [e < 1 ? mid : null, null];
    you.at = [e > 0.2 && e < 1.4 ? mid : null, null];
    return true;
  };
  // once a picture, from the walk
  wk.touch = {
    DO,
    prop,
    dust,
    floor,
    skin,
    kneel,
    turnTo,
    handing: () => hand,
    pass,
    run,
    list,
    thing,
    wrap,
    hit,
    playing: () => pl,
    tick(now, dt) {
      const some = [handing(dt), dust.tick(dt)].some(Boolean),
        // closer for the small ones
        z = !pl || !pl.phase ? 1 : /ball|wand|zoom/.test(pl.act) ? (pl.hl < 0.3 ? 2.5 : 1.75) : pl.hl < 0.3 ? 3.2 : 2.4;
      // a phone held upright shows little of the scene sideways, so the moment is brought closer still
      const tight = z > 1 && v.cv.clientWidth < 560 ? 1.3 : 1;
      zoom += (z * tight - zoom) * Math.min(1, dt * 4);
      if (Math.abs(zoom - z * tight) < 0.004) zoom = z * tight;
      wk.zoom = zoom;
      if (!pl) {
        if (open && open != wk.mate() && !wk.things().some((t) => t.touch?.id == open && near(t.touch))) open = '';
        return some || zoom != 1;
      }
      const o = pl.o,
        b = pl.best;
      if (pl.phase == 0) {
        const d = Math.hypot(b.x - P.x, b.z - P.z),
          s = Math.min(d, 2.4 * dt);
        pl.walk = d > 0.03;
        pl.t0 += dt;
        if (pl.walk && pl.t0 < 2.5) {
          const a = Math.atan2(b.x - P.x, b.z - P.z);
          P.x += ((b.x - P.x) / d) * s;
          P.z += ((b.z - P.z) / d) * s;
          P.a = turnTo(P.a, a, Math.min(1, dt * 12));
        } else {
          P.x = b.x;
          P.z = b.z;
          P.a = turnTo(P.a, pl.face, Math.min(1, dt * 14));
          if (Math.abs(S3(P.a - pl.face)) < 0.1) {
            P.a = pl.face;
            pl.phase = 1;
            pl.walk = false;
            pl.t0 = now;
            o.pose(pl.pose);
          }
        }
        o.put(pl.from[0], pl.from[2], turnTo(o.a, pl.look, Math.min(1, dt * 8)));
        return true;
      }
      const e = now - pl.t0;
      DO[pl.act](e, now, dt);
      // a small heart off the head now and then: it likes this
      if (/pet|belly|brush|paw/.test(pl.act) && e - (pl.mem.hp || 0) > 0.8) {
        pl.mem.hp = e;
        const h = o.body().headY();
        dust.at(h.x, h.y + 0.14, h.z, '#e8788a', 2, 0.3, 2, 0.05);
      }
      if (!o.mate) {
        if (pl.pose != pl.was) {
          pl.was = pl.pose;
          o.m.pose(pl.pose);
        }
      }
      if (e > pl.dur - 0.5) award();
      if (e > pl.dur || (pl.stop && e > 0.8)) {
        award();
        for (const g of wk.me.p.grip) g.clear();
        finish();
      }
      return true;
    },
  };
  const doors = wk.things;
  wk.things = () => [...doors(), ...list()];
  return wk.touch;
}
