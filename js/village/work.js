// Small jobs for the villagers: go to four marked spots and lend a hand at each. No clock, no way to fail, and any job can be dropped or taken again at any time.
const DROPAT = (k) => {
    k.box(-0.3, 0.01, -0.3, 0.6, 0.03, 0.6, 'plain:#f2c94c');
    k.box(-0.22, 0.02, -0.22, 0.44, 0.03, 0.44, 'plain:#fff3c4');
  },
  LITTER = {
    parcel: [
      DROPAT,
      (k) => {
        k.box(-0.24, 0, -0.2, 0.48, 0.36, 0.4, 'plain:#c99a62');
        k.box(-0.05, 0.01, -0.21, 0.1, 0.36, 0.42, 'plain:#f2ecdd');
      },
    ],
    plant: [
      (k) => {
        k.box(-0.17, 0, -0.17, 0.34, 0.3, 0.34, 'plain:#b8452d');
        k.box(-0.03, 0.3, -0.03, 0.06, 0.22, 0.06, 'plain:#a8903f');
        k.box(-0.03, 0.44, -0.03, 0.2, 0.05, 0.06, 'plain:#a8903f');
      },
      (k) => {
        k.box(-0.17, 0, -0.17, 0.34, 0.3, 0.34, 'plain:#b8452d');
        k.box(-0.15, 0.3, -0.15, 0.3, 0.18, 0.3, 'plain:#6f9a3f');
        for (const [x, z, c] of [
          [-0.14, -0.08, '#e98590'],
          [0.04, 0.04, '#fffdf6'],
          [-0.06, 0.1, '#f2cd69'],
          [0.06, -0.14, '#e98590'],
        ])
          k.box(x, 0.46, z, 0.11, 0.1, 0.11, 'plain:' + c);
      },
    ],
    leaf: [
      (k) => {
        for (const [x, z, h, c] of [
          [-0.32, -0.1, 0.1, '#c8703a'],
          [-0.1, -0.3, 0.14, '#e0a52e'],
          [-0.16, -0.12, 0.22, '#b8452d'],
          [0.08, 0.02, 0.12, '#d98a2b'],
          [-0.06, 0.14, 0.09, '#e8b53a'],
        ])
          k.box(x, 0, z, 0.3, h, 0.28, 'plain:' + c);
      },
    ],
    trash: [
      (k) => {
        k.box(-0.2, 0, -0.05, 0.13, 0.3, 0.13, 'plain:#5fa9b8');
        k.box(-0.17, 0.3, -0.02, 0.07, 0.08, 0.07, 'plain:#f2ecdd');
        k.box(0.04, 0, 0.02, 0.14, 0.18, 0.14, 'plain:#c43c35');
        k.box(-0.06, 0, 0.2, 0.26, 0.05, 0.16, 'plain:#f2ecdd');
      },
    ],
    flower: [
      (k) => {
        for (const [x, z, h, c] of [
          [-0.2, -0.06, 0.26, '#f2cd69'],
          [0.02, -0.16, 0.34, '#fffdf6'],
          [0.1, 0.1, 0.24, '#e98590'],
        ]) {
          k.box(x, 0, z, 0.05, h, 0.05, 'plain:#6f9a3f');
          k.box(x - 0.05, h, z - 0.05, 0.15, 0.1, 0.15, 'plain:' + c);
        }
      },
    ],
    buoy: [
      (k) => {
        k.box(-0.2, 0, -0.2, 0.4, 0.2, 0.4, 'plain:#ee7a2a');
        k.box(-0.2, 0.2, -0.2, 0.4, 0.08, 0.4, 'plain:#fffdf6');
        k.box(-0.12, 0.28, -0.12, 0.24, 0.14, 0.24, 'plain:#ee7a2a');
      },
    ],
    glass: [
      (k) => {
        k.box(-0.18, 0, -0.08, 0.18, 0.07, 0.12, 'plain:#8fd0d8');
        k.box(0.04, 0, 0.04, 0.14, 0.06, 0.16, 'plain:#8fc0b4');
        k.box(-0.04, 0, -0.22, 0.1, 0.05, 0.1, 'plain:#fffdf6');
      },
    ],
    lost: [
      (k) => {
        k.box(-0.24, 0, -0.14, 0.48, 0.1, 0.36, 'plain:#5f86b5');
        k.box(-0.14, 0.1, -0.1, 0.28, 0.16, 0.26, 'plain:#2d4c6a');
      },
    ],
  };
// who asks, the job, what stands there, its name on the map, the button, what happens, the thanks
globalThis.JOBS = [
  [
    'store',
    '장바구니 배달',
    'parcel',
    '배달할 곳',
    '내려놓기',
    '문 앞에 상자를 내려놨어요.',
    '벌써 다 돌았어? 아이고, 나는 아직 파도 다 못 깠는데.',
  ],
  [
    'farm',
    '텃밭 화분 물 주기',
    'plant',
    '바싹 마른 화분',
    '물 주기',
    '물을 주니까 잎이 벌떡 일어나요.',
    '허리 아파서 저 끝은 못 갔는데 거기까지 다 줬네. 고마워.',
  ],
  [
    'keeper',
    '산책길 쓰레기 줍기',
    'trash',
    '쓰레기',
    '줍기',
    '강아지가 먼저 먹을 뻔했어요.',
    '고맙습니다! 어제 콩만 한 애가 닭뼈를 물고 왔거든요.',
  ],
  [
    'mill',
    '방앗간 낙엽 쓸기',
    'leaf',
    '낙엽 더미',
    '쓸기',
    '바스락바스락. 한쪽으로 쓸어 놨어요.',
    '물길 막히면 물레가 끼익거려. 이제 조용하네.',
  ],
  ['photo', '꽃 사진 찍어 오기', 'flower', '들꽃', '찍기', '숨 참고 찰칵.', '어, 이거 초점이 맞았네? 나보다 낫다.'],
  [
    'captain',
    '떠밀려 온 부표 줍기',
    'buoy',
    '부표',
    '줍기',
    '모래에 파묻힌 걸 끙 하고 뽑았어요.',
    '이거 새로 사면 삼만 원이야. 잘 주웠어.',
  ],
  [
    'fish',
    '생선 상자 배달',
    'parcel',
    '배달할 곳',
    '내려놓기',
    '얼음 녹기 전에 내려놨어요.',
    '발 빠르네. 황태 머리 챙겨 놨으니까 강아지 줘.',
  ],
  [
    'seavet',
    '모래밭 유리 조각 줍기',
    'glass',
    '유리 조각',
    '줍기',
    '안 다치게 하나하나 담았어요.',
    '지난주에만 발바닥 꿰맨 애가 셋이었어요. 고마워요.',
  ],
  [
    'teacher',
    '교문 앞 낙엽 쓸기',
    'leaf',
    '낙엽 더미',
    '쓸기',
    '뛰어들기 딱 좋은 높이로 쌓았어요.',
    '안 치워도 돼요. 애들이 내일 뛰어들 거라고 난리예요.',
  ],
  [
    'kid',
    '토끼 줄 민들레 따기',
    'flower',
    '민들레',
    '따기',
    '연한 잎만 골라 땄어요.',
    '우아, 이거 사흘 치예요! 아니다, 하루 치.',
  ],
  [
    'truck',
    '간식 봉지 배달',
    'parcel',
    '배달할 곳',
    '내려놓기',
    '문고리에 따끈한 봉지를 걸었어요.',
    '식기 전에 다 갔네. 다음엔 네 것도 하나 구워 줄게.',
  ],
  [
    'villa',
    '골목 화분 물 주기',
    'plant',
    '바싹 마른 화분',
    '물 주기',
    '흙이 물을 꿀꺽꿀꺽 마셔요.',
    '누가 했냐고 물어보면 나라고 해도 돼?',
  ],
  [
    'station',
    '잃어버린 물건 찾기',
    'lost',
    '잃어버린 물건',
    '챙기기',
    '이름표가 붙어 있어요.',
    '이 우산 주인은 이번 달에만 세 번째예요. 전화할게요.',
  ],
  [
    'granny',
    '화단 쓰레기 줍기',
    'trash',
    '쓰레기',
    '줍기',
    '화단에 낀 걸 빼냈어요.',
    '앉을 데가 깨끗하네. 커피 한 잔 줄까? 믹스인데.',
  ],
  [
    'cityvet',
    '입양 소식지 돌리기',
    'parcel',
    '돌릴 곳',
    '놓아두기',
    '잘 보이는 데 뒀어요.',
    '지난번에 이거 보고 한 분이 오셨어요. 고양이 보러 왔다가 개 데려가셨지만요.',
  ],
];
// what is heard, by the button or by the thing
globalThis.WORKFX = {
  찍기: ['shutter', 0.5],
  parcel: ['bag', 0.6],
  plant: ['pour', 0.45],
  leaf: ['sweep', 0.45],
  trash: ['pick', 0.35],
  flower: ['snip', 0.35],
  buoy: ['splash', 0.5],
  glass: ['put', 0.35],
  lost: ['bell', 0.3],
};
globalThis.JOB_N = 4;
globalThis.JOB_PAY = 32;
function work(W, X, { $, scene, wk, tale }) {
  const who = (id) => X.folk.find((f) => f[0] == id),
    of = (id) => JOBS.find((j) => j[0] == id);
  let j = null,
    shown = '';
  const prop = (kind, i, p) => {
    const make = LITTER[kind][i];
    if (!make) return null;
    const k = new Kit();
    make(k);
    const g = k.done();
    g.traverse((m) => (m.userData.walker = 1));
    g.position.set(...p);
    scene(j.r).add(g);
    j.all.push(g);
    return g;
  };
  const clear = () => {
    for (const g of j?.all || []) {
      g.removeFromParent();
      g.traverse((m) => m.geometry?.dispose());
    }
    j = null;
  };
  // four open spots around the one who asked, apart from each other and from the people
  const places = (r, id) => {
    const N = wk.navFor(r),
      at = N.at(N.snap(...who(id)[3], N.main)),
      far = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1]) >= d,
      c = N.flood(N.snap(...at, N.main))
        .q.map((i) => N.at(i))
        .filter((p) => far(p, at, 3) && !far(p, at, 13) && X.folk.every((f) => f[2] != r || far(p, f[3], 2.6))),
      out = [];
    while (out.length < JOB_N && c.length) {
      const [p] = c.splice((Math.random() * c.length) | 0, 1);
      if (out.every((q) => far(p, q, 3))) out.push(p);
    }
    return out.map(([x, z]) => [x, N.y(x, z), z]);
  };
  const start = (id) => {
    clear();
    const r = who(id)[2],
      J = of(id);
    wk.open(r);
    j = { id, r, J, all: [], left: [] };
    j.left = places(r, id).map((p, i) => ({ id: '#' + i, n: J[3], p, g: prop(J[2], 0, p) }));
    j.n = j.left.length;
    if (Math.hypot(who(id)[3][0] - wk.P.x, who(id)[3][1] - wk.P.z) > 14)
      wk.jump(who(id)[3][0] + 0.9, who(id)[3][1] + 0.9);
    $('wsay').textContent = `${J[1]} 시작!`;
    paint();
    wk.v.need = true;
  };
  const act = (id) => {
    const s = j?.left.find((s) => s.id == id);
    if (!s) return;
    j.left = j.left.filter((q) => q != s);
    s.g.visible = false;
    prop(j.J[2], 1, s.p);
    wk.bend(s.p);
    {
      const [n, v] = WORKFX[j.J[4]] || WORKFX[j.J[2]];
      SND.fx(n, { v, at: 0.2 });
    }
    $('wsay').textContent = j.J[5];
    if (!j.left.length) {
      const { id: f, J } = j,
        all = j.all;
      j.all = [];
      clear();
      setTimeout(() => {
        for (const g of all) g.removeFromParent();
        wk.v.need = true;
      }, 9000);
      G.coin += JOB_PAY;
      G.change();
      tale.told(f, [J[6], `>${JOB_PAY}코인 받았어요.`], 'help');
    }
    paint();
    wk.v.need = true;
  };
  const next = () => {
    wk.open(j.r);
    const s = j.left.toSorted(
      (a, b) => Math.hypot(a.p[0] - wk.P.x, a.p[2] - wk.P.z) - Math.hypot(b.p[0] - wk.P.x, b.p[2] - wk.P.z),
    )[0];
    tale.to(s.id, s.p);
  };
  const paint = () => {
    $('wjob').innerHTML = j
      ? `<b>${j.J[1]} ${j.n - j.left.length} / ${j.n}</b><button type="button" data-a="next">다음 곳</button><button type="button" data-a="quit">그만</button>`
      : '';
    const k = wk.rid() + (j?.id || '');
    if (k == shown) return;
    shown = k;
    $('wjobs').innerHTML = JOBS.filter((q) => who(q[0])[2] == wk.rid())
      .map((q) => `<button type="button" data-k="${q[0]}" aria-pressed="${j?.id == q[0]}">${q[1]}</button>`)
      .join('');
  };
  $('wjob').onclick = (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a == 'next') next();
    if (a == 'quit') {
      clear();
      $('wsay').textContent = '오늘은 여기까지.';
      paint();
      wk.v.need = true;
    }
  };
  $('wjobs').onclick = (e) => {
    const b = e.target.closest('button');
    if (b && !tale.talking()) {
      start(b.dataset.k);
      wk.menu?.(false);
    }
  };
  // from a page where the coins fall short to the jobs in the menu
  G.work = () => {
    if (!wk.nav()) wk.open(G.who.region);
    G.page('play');
    wk.menu(true);
    $('wjobs').parentNode.scrollIntoView();
  };
  wk.job = { start, act, paint, stops: (r) => (j?.r == r ? j.left : []), verb: () => j.J[4], now: () => j };
  paint();
  return wk.job;
}
// The game screen. A finger put down anywhere becomes a stick; a tap still walks to the spot.
function bigPlay({ $, wk, tale }) {
  const el = $('play'),
    cv = $('walkc'),
    st = $('stick'),
    say = $('wsay');
  let f = null,
    tm = 0;
  // set: the same window with only the settings rows, one tap from the game
  const menu = (wk.menu = (on, set = false) => {
    el.classList.toggle('menu', on);
    el.classList.toggle('sets', on && set);
    $('wmenu').setAttribute('aria-expanded', on && !set);
    $('wsetb').setAttribute('aria-expanded', on && set);
    if (on) $('wbar').scrollTop = 0;
  });
  const flip = (set) => menu(!(el.classList.contains('menu') && el.classList.contains('sets') == set), set);
  $('wmenu').onclick = () => flip(false);
  $('wsetb').onclick = () => flip(true);
  $('wbarx').onclick = () => menu(false);
  // a press on the town behind the open menu closes it, and is not a step
  $('walkc').parentNode.addEventListener(
    'pointerdown',
    (e) => {
      if (!el.classList.contains('menu') || e.target.closest('#whud')) return;
      e.stopPropagation();
      e.preventDefault();
      menu(false);
    },
    true,
  );
  addEventListener('keydown', (e) => {
    if (e.key == 'Escape' && G.at == 'play' && !document.querySelector('dialog[open]'))
      menu(!el.classList.contains('menu'));
  });
  const fs = () => ($('wfull').textContent = document.fullscreenElement ? '전체 화면 끄기' : '전체 화면');
  fs();
  $('wfull').hidden = !document.fullscreenEnabled;
  $('unstick').onclick = () => {
    menu(false);
    if (tale.talking()) tale.close();
    wk.unstick();
  };
  $('wfull').onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen().catch(() => {});
  document.addEventListener('fullscreenchange', fs);
  const knob = (x, y) => (st.firstElementChild.style.transform = `translate(${x * 34}px,${y * 34}px)`),
    end = (e) => {
      if (f?.id != e.pointerId) return;
      if (f.on) wk.slid = performance.now();
      f = null;
      wk.stick = [0, 0];
      wk.dash = false;
      st.classList.remove('dash');
      knob(0, 0);
      st.style.left = st.style.top = '';
    };
  // two fingers or the wheel bring the camera closer, whichever view is on
  const look = (from, times) => wk.sight.closer(from + Math.log(times) * 0.93),
    now = () => wk.sight.S[wk.sight.S.m],
    fingers = new Map(),
    span = () => {
      const [a, b] = [...fingers.values()];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
  let pinch = null,
    // a drag on the right half of a touch screen turns the view, and so does the mouse in the first and third person
    head = null;
  const turns = (e) => {
    head = { id: e.pointerId, x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId);
  };
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      look(now(), Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0012)));
    },
    { passive: false },
  );
  for (const n of ['pointerup', 'pointercancel'])
    cv.addEventListener(n, (e) => {
      fingers.delete(e.pointerId);
      if (head?.id == e.pointerId) {
        if (head.on) wk.slid = performance.now();
        head = null;
      }
      if (pinch && fingers.size < 2) {
        pinch = null;
        wk.slid = performance.now();
      }
    });
  // the mouse held down leads the way; a click still walks to the spot
  let lead = null;
  const led = (e) => {
    const [x, y] = wk.v.project(wk.P.x, wk.nav().y(wk.P.x, wk.P.z) + 0.5, wk.P.z),
      b = cv.getBoundingClientRect(),
      dx = e.clientX - b.left - x,
      dy = e.clientY - b.top - y,
      d = Math.hypot(dx, dy);
    wk.stick = d < 20 ? [0, 0] : [dx / d, dy / d];
    wk.dash = d > 260;
    wk.v.need = true;
  };
  const unled = () => {
    if (!lead) return;
    clearTimeout(lead.t);
    cancelAnimationFrame(lead.r);
    if (lead.on) {
      wk.slid = performance.now();
      wk.stick = [0, 0];
      wk.dash = false;
    }
    lead = null;
  };
  addEventListener('pointerup', unled);
  addEventListener('blur', unled);
  cv.addEventListener('pointerdown', (e) => {
    menu(false);
    if (e.pointerType == 'mouse') {
      if (e.button || !wk.nav() || wk.hold || wk.play || cv.style.cursor == 'grab') return;
      if (wk.sight.deep()) return turns(e);
      unled();
      const l = (lead = { e });
      l.t = setTimeout(() => {
        l.on = 1;
        const go = () => {
          if (wk.hold) return unled();
          led(l.e);
          l.r = requestAnimationFrame(go);
        };
        go();
      }, 220);
      return;
    }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    // two fingers that have not moved yet mean near and far; one that steers leaves the other free to look around
    const turny = SIGHT.turns(wk.sight.deep(), wk.room());
    if (fingers.size == 2 && !(turny && (f?.on || head?.on))) {
      if (f) end({ pointerId: f.id });
      head = null;
      pinch = { d: span(), k: now() };
      return;
    }
    if (turny && !head && !pinch && (f || e.clientX > innerWidth / 2)) return f || !wk.grab?.(e) ? turns(e) : undefined;
    if (f || pinch || wk.grab?.(e)) return;
    f = { id: e.pointerId, x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (lead) lead.e = e;
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && fingers.size == 2) return look(pinch.k, Math.max(20, span()) / Math.max(20, pinch.d));
    if (head?.id == e.pointerId) {
      const x = e.clientX - head.x,
        y = e.clientY - head.y;
      if (!head.on && Math.hypot(x, y) < 7) return;
      Object.assign(head, { on: 1, x: e.clientX, y: e.clientY });
      return wk.sight.drag(x, y);
    }
    if (f?.id != e.pointerId) return;
    const x = e.clientX - f.x,
      y = e.clientY - f.y,
      d = Math.hypot(x, y);
    if (!f.on && d < 9) return;
    if (!f.on) {
      f.on = 1;
      st.style.left = f.x - 55 + 'px';
      st.style.top = f.y - 55 + 'px';
    }
    const r = Math.max(d, 48);
    /* pushed to the ring: run */ wk.dash = d > (wk.dash ? 46 : 58);
    st.classList.toggle('dash', wk.dash);
    wk.stick = [x / r, y / r];
    knob(x / r, y / r);
    wk.v.need = true;
  });
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  // messages float over the game and fade by themselves
  new MutationObserver(() => {
    say.classList.add('on');
    clearTimeout(tm);
    tm = setTimeout(() => say.classList.remove('on'), Math.max(5200, say.textContent.length * 110));
  }).observe(say, { childList: true });
}
