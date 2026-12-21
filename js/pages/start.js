// What shows when: a title screen, four setup pages (looks, name, town, house), then the game. Only one page shows at a time and nothing has to be scrolled past.
const PAGES = [
    ['kin', '가족과 호감도'],
    ['closeup', '돌보기'],
    ['yard', '마당'],
    ['home', '우리 집'],
    ['shop', '용품점'],
    ['train', '훈련'],
    ['craft', '용품 그리기'],
    ['pick', '보호소와 도감'],
    ['notes', '수첩'],
    ['photos', '사진첩'],
    ['mine', '내 캐릭터'],
    ['set', '설정'],
    ['sound', '소리'],
    ['info', '안내'],
  ],
  DOCS = [
    ['bdogs', '등장 동물'],
    ['bmap', '세 지역 배치도'],
    ['bplan', '내부도면'],
    ['bpix', '그림 방식'],
    ['bres', '화면 기준'],
  ],
  onShow = {};
G.page = (id) => {
  if (G.at == id) return;
  const was = G.at;
  G.at = id;
  for (const s of document.querySelectorAll('body>section')) s.classList.toggle('on', s.id == id);
  document.body.dataset.at = id;
  scrollTo(0, 0);
  for (const b of document.querySelectorAll('#dock button,#docs button'))
    b.setAttribute('aria-current', b.dataset.go == id ? 'page' : 'false');
  onShow[id]?.(was);
};
// a short cover for work that blocks the page, such as reading the ground of a whole town
const veil = (text, fn) => {
  const e = document.getElementById('veil');
  e.textContent = text;
  e.hidden = false;
  setTimeout(() => {
    try {
      fn();
    } finally {
      e.hidden = true;
    }
  }, 60);
};
const fullOn = () => {
  if (matchMedia('(pointer:coarse)').matches) document.documentElement.requestFullscreen?.().catch(() => {});
};
function setup(W, { $, view, seg, scene, street, roomOf, enter }) {
  const STEPS = ['모습', '이름', '마을', '집', '동물'],
    d = { region: 'hill', home: 'cottage', plate: '', ...G.who },
    V = () => W.regions[d.region];
  let s = -1,
    inside = false;
  d.home = G.home[d.region];
  // how the two drawn parts of the character page move between setup and their own page later
  const lend = (on) => {
    (on ? $('sv0') : $('mebox')).prepend($('meprev'));
    (on ? $('sp0') : $('mebox')).append($('merows'));
    (on ? $('sp1') : $('mewho')).append($('wform'));
    (on ? $('sp4') : $('metaste')).append($('taste'));
  };
  const sv = view(
    $('sreg'),
    new T.Scene(),
    {
      air: 1,
      px: 1.5,
      rad: 56,
      sm: 4096,
      fit: (c) => Math.max(c.width / ((V().w + V().d) * 0.52), c.height / ((V().w + V().d) * 0.3536)) / 1.5,
    },
    (t) => {
      street.tick(d.region);
      sv.t = [V().w * (0.5 + 0.13 * S3(t * 0.13)), 3, V().d * (0.5 + 0.13 * Math.cos(t * 0.13))];
    },
  );
  const ho = houseView(view, $('shouse')),
    hi = roomView(view, $('sroom'));
  const town = () => {
    $('stowns').innerHTML = Plan.towns(W)
      .map(
        ([k, r]) =>
          `<button type="button" class="card" data-k="${k}" aria-pressed="${k == d.region}"><b>${r.name}</b><span>${r.intro}</span></button>`,
      )
      .join('');
    $('sreg').parentNode.classList.add('busy');
    setTimeout(() => {
      const S = scene(d.region);
      sv.scene = S;
      sv.lamps = S.userData.lamps || [];
      sv.need = true;
      $('sreg').parentNode.classList.remove('busy');
    }, 50);
  };
  const house = () => {
    const h = W.homes.find((h) => h.id == d.home),
      f = h.steps[0][2][0];
    $('shomes').innerHTML = W.homes
      .map(
        (h) =>
          `<button type="button" class="card" data-k="${h.id}" aria-pressed="${h.id == d.home}"><b>${h.name}</b><span>${h.steps[0][4]} ${h.steps.length}단계까지 넓힐 수 있어요.</span></button>`,
      )
      .join('');
    $('stint').innerHTML =
      dabs('wall', '벽 색', G.tint[d.region].wall) + (h.roof ? dabs('roof', '지붕 색', G.tint[d.region].roof) : '');
    $('shouse').parentNode.style.display = inside ? 'none' : '';
    $('sroom').parentNode.style.display = inside ? '' : 'none';
    if (inside) hi.show(roomOf(f.join('-')));
    else ho.show(houseScene(W, d.region, d.home, 0));
  };
  $('stowns').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.dataset.k == d.region) return;
    d.region = b.dataset.k;
    d.home = G.home[d.region];
    town();
    $('stowns').querySelector(`[data-k=${d.region}]`).focus({ preventScroll: true });
  };
  $('shomes').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    d.home = b.dataset.k;
    house();
    $('shomes').querySelector(`[data-k=${d.home}]`).focus({ preventScroll: true });
  };
  tintBy($('stint'), () => d.region, house);
  seg(
    'sside',
    [
      ['', '바깥'],
      ['1', '안'],
    ],
    '',
    (k) => {
      inside = !!k;
      house();
    },
  );
  // the name form, also used later on the character's own page
  const opt = (n, u) =>
      `<option value="">${u}</option>` + Array.from({ length: n }, (_, i) => `<option>${i + 1}</option>`).join(''),
    days = () => {
      const v = $('wday').value,
        n = DAYS[($('wmon').value || 1) - 1];
      $('wday').innerHTML = opt(n, '일');
      if (+v <= n) $('wday').value = v;
    };
  $('wmon').innerHTML = opt(12, '월');
  $('wmon').onchange = days;
  days();
  const fill = () => {
    $('wname').value = d.name || '';
    $('wage').value = d.age || '';
    $('wmon').value = d.m || '';
    days();
    $('wday').value = d.d || '';
    $('wplate').value = d.plate || '';
  };
  fill();
  const read = () => {
    const w = {
        ...d,
        name: $('wname').value,
        age: $('wage').value,
        m: $('wmon').value,
        d: $('wday').value,
        plate: $('wplate').value,
      },
      c = cleanWho(w);
    $('werr').textContent = c ? '' : cleanName(w.name) ? '나이는 5~99 사이 숫자로 적어 주세요.' : '이름을 적어 주세요.';
    if (c) {
      Object.assign(d, c);
      bodies.forEach((b) => b.make());
    }
    return c;
  };
  $('wform').onsubmit = (e) => {
    e.preventDefault();
    if (s == 1) next();
    else keep();
  };
  $('wform').onchange = () => s < 0 && keep();
  const keep = () => {
    const c = read();
    if (c) {
      G.setWho(c);
      bodies.forEach((b) => b.make());
      G.change();
    }
  };
  const show = (i) => {
    s = i;
    $('setup').dataset.s = i;
    $('sdots').innerHTML = STEPS.map(
      (n, j) => `<li${j == i ? ' aria-current="step"' : ''} class="${j < i ? 'did' : ''}">${n}</li>`,
    ).join('');
    $('sback').textContent = i ? '이전' : '처음 화면';
    $('snext').textContent = i < 4 ? '다음' : '여기서 살기';
    for (const p of document.querySelectorAll('.sp')) p.scrollTop = 0;
    if (i == 2) town();
    if (i == 3) house();
    if (i == 4) onShow.taste();
    $('setup').querySelector(`#sp${i} h2`).focus({ preventScroll: true });
    if (i == 1 && !matchMedia('(pointer:coarse)').matches) $('wname').focus();
  };
  const next = () => {
    if (s == 1) {
      if (!read()) return $(cleanName($('wname').value) ? 'wage' : 'wname').focus();
      G.setWho(d);
    }
    if (s < 4) return show(s + 1);
    fullOn();
    finish();
  };
  const finish = () => {
    d.plate = cleanName($('wplate').value);
    const r = d.region;
    G.setWho({ ...d, done: true });
    G.home[r] = d.home;
    G.built[d.home] ??= 0;
    s = -1;
    lend(false);
    bodies.forEach((b) => b.make());
    G.change();
    veil('집에 가는 중', () => {
      enter(r);
      G.page('play');
      $('wsay').textContent =
        `${d.plate || '우리 집'} 앞이에요. 이웃한테 말을 걸어 보세요. 동물은 마을이나 보호소에서 만나요.`;
    });
  };
  $('snext').onclick = next;
  $('sback').onclick = () => (s ? show(s - 1) : (lend(false), (s = -1), G.page('title')));
  onShow.mine = () => lend(false);
  onShow.setup = () => {
    lend(true);
    fill();
    show(0);
  };
  return { show, d, step: () => s };
}
// kinds of animals the player wants to meet first, or not at all. Used as the last setup page and later on the character's own page
function tastes(W, X, { $, view }) {
  const all = [...W.dogs, ...X.pets],
    pic = (id) => {
      const i = W.dogs.findIndex((d) => d.id == id);
      return i >= 0
        ? cellCss('img/dog/px.webp', 3, 2, i)
        : cellCss(
            'img/pets.webp',
            2,
            3,
            X.pets.findIndex((p) => p.id == id),
          );
    },
    ASK = [
      [1, '좋아해요'],
      [0, '괜찮아요'],
      [-1, '무서워요'],
    ];
  $('taste').innerHTML = TASTE.map(
    ([k, n, ids]) =>
      `<div role="group" aria-label="${n}"><i style="${pic(ids[0])}"></i><b>${n}</b><small>${ids
        .map((id) => all.find((a) => a.id == id).kind)
        .filter((v, i, a) => a.indexOf(v) == i)
        .join(
          ', ',
        )}</small><div class="seg">${ASK.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`,
  ).join('');
  const paint = () => {
    for (const b of $('taste').querySelectorAll('button'))
      b.setAttribute('aria-pressed', (G.taste[b.dataset.k] || 0) == b.dataset.v);
  };
  paint();
  $('taste').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    G.setTaste({ ...G.taste, [b.dataset.k]: +b.dataset.v });
    paint();
    set();
    G.change();
  };
  // all of them on a lawn: the liked ones step forward, the others leave
  const AT = {
      haru: [-1.15, -0.75],
      meok: [-0.1, -0.95],
      bori: [0.95, -0.75],
      kong: [1.75, -0.1],
      dubu: [-1.8, 0.05],
      gyul: [0.45, -0.1],
      mochi: [-0.7, 0.05],
      bam: [-0.2, 0.45],
      chorong: [1.05, 0.4],
      draco: [-1.2, 0.75],
      corn: [0.5, 0.95],
    },
    A = {};
  let v = null;
  const set = () => {
    for (const id in A) {
      const a = A[id],
        l = G.likes(id);
      a.root.visible = l >= 0;
      a.root.position.z = AT[id][1] + (l > 0 ? 0.35 : 0);
      a.pose(l > 0 ? 'stand' : 'sit');
    }
    if (v) v.need = true;
  };
  onShow.taste = () => {
    paint();
    if (!v) {
      const S = new T.Scene(),
        k = new Kit();
      k.box(-2.6, -0.3, -1.7, 5.2, 0.3, 3.6, 'plain:#6e5140', 'plain:#9cbd6e');
      S.add(k.done());
      for (const id in AT) {
        const a = (A[id] = animal(id, 'sit'));
        a.root.position.set(AT[id][0], 0, AT[id][1]);
        a.root.rotation.y = 0.35 - AT[id][0] * 0.12;
        S.add(a.root);
      }
      v = view(
        $('stc'),
        S,
        {
          px: 1.5,
          rad: 4,
          sm: 2048,
          minTh: 0.05,
          pitch: 26,
          yaw: 20,
          t: [0, 0.3, 0.1],
          fit: (c) => Math.min(c.width / 5.8, c.height / 4.1) / 1.5,
        },
        (t) => {
          for (const id in A) if (A[id].root.visible) A[id].tick(t);
        },
      );
    }
    set();
  };
}
// The web app: kept on the device by sw.js, with an install button where the browser offers one. A page inside another page, like the design book, leaves it out.
function webapp($) {
  if (self != top || !('serviceWorker' in navigator)) return;
  const all = () => navigator.serviceWorker.ready.then((r) => r.active.postMessage('all'));
  navigator.serviceWorker.register('sw.js').catch(() => {});
  if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) all();
  let ask = null;
  const b = $('appin');
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e;
    b.hidden = false;
  });
  addEventListener('appinstalled', () => {
    b.hidden = true;
    all();
  });
  b.onclick = () => {
    ask?.prompt();
    ask = null;
    b.hidden = true;
  };
}
// title screen and the ways between pages
function doors({ $, seg, wk, enter }) {
  const W2 = () => G.who?.done,
    paint = () => {
      $('go1').textContent = W2() ? '이어하기' : '시작하기';
      $('go2').hidden = !W2();
      $('tsub').textContent = W2() ? `${G.who.name}, 어서 와요.` : '';
    };
  onShow.title = paint;
  G.fn.push(paint);
  $('go1').onclick = () => {
    if (!W2()) return G.page('setup');
    fullOn();
    if (wk.nav()) return G.page('play');
    veil('집에 가는 중', () => {
      enter(G.who.region);
      G.page('play');
    });
  };
  // the look was changed in the middle of a walk: the page had to load again, so walk straight back in
  if (sessionStorage.getItem('ongine-back')) {
    sessionStorage.removeItem('ongine-back');
    if (W2())
      veil('집에 가는 중', () => {
        enter(G.who.region);
        G.page('play');
      });
  }
  let all = false;
  const ask = (a) => {
    all = a;
    $('anew').showModal();
  };
  $('go2').onclick = () => ask(false);
  $('wipe').onclick = () => ask(true);
  $('anewno').onclick = () => $('anew').close();
  $('anewok').onclick = () => {
    for (const k of Object.keys(localStorage))
      if (k.startsWith('ongine') && (all || SAVE.includes(k))) localStorage.removeItem(k);
    if (all) indexedDB.deleteDatabase('ongine.photos');
    location.reload();
  };
  // the look of the world is read while loading, so a change starts the page again
  for (const e of document.querySelectorAll('[data-art]'))
    seg(
      e,
      [
        ['dot', '픽셀'],
        ['paper', '종이접기'],
      ],
      PAPER ? 'paper' : 'dot',
      (k) => {
        if ((k == 'paper') == PAPER) return;
        localStorage.setItem('ongine-art', k);
        // changed in the middle of a walk: come back to the walk, not to the first screen
        if (G.at == 'play') sessionStorage.setItem('ongine-back', '1');
        location.reload();
      },
    );
  // the phone may ask for less motion (Android: remove animations); the game can ignore that for itself
  for (const e of document.querySelectorAll('[data-move]'))
    seg(
      e,
      [
        ['phone', '폰 설정 따르기'],
        ['all', '다 움직이기'],
      ],
      stored('ongine-move') == 'all' ? 'all' : 'phone',
      (k) => {
        localStorage.setItem('ongine-move', k);
        if (G.at == 'play') sessionStorage.setItem('ongine-back', '1');
        location.reload();
      },
    );
  for (const e of document.querySelectorAll('[data-lang]'))
    seg(
      e,
      [
        ['ko', '한국어'],
        ['en', 'English'],
        ['ja', '日本語'],
      ],
      globalThis.LANG,
      (k) => {
        if (k == LANG) return;
        localStorage.setItem('ongine-lang', k);
        if (G.at == 'play') sessionStorage.setItem('ongine-back', '1');
        location.reload();
      },
    );
  $('pages').innerHTML =
    PAGES.map(([k, n]) => `<button type="button" data-go="${k}">${n}</button>`).join('') +
    '<button type="button" data-go="title">처음 화면</button>';
  $('docs').innerHTML = DOCS.map(([k, n]) => `<button type="button" data-go="${k}">${n}</button>`).join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const k = b.dataset.go;
    if (k == 'more') {
      G.page('play');
      wk.menu(true);
      return;
    }
    if (k == 'play' && !W2()) return G.page('title');
    if (k == 'play' && !wk.nav()) return $('go1').click();
    G.page(k);
    if (k == 'play') wk.menu(false);
  });
  for (const [k] of PAGES) onShow[k] ||= () => {};
  onShow.play = () => {
    wk.menu(false);
    $('walkc').focus({ preventScroll: true });
  };
  paint();
  document.body.dataset.at = G.at = 'title';
}
