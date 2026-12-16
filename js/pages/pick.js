// Dog picking screen with the breed book (breeds.json) and the dog goods shop (world.json "shop").
const cellCss = (u, c, r, i) =>
  `background:url(${u}) ${c > 1 ? ((i % c) * 100) / (c - 1) : 0}% ${r > 1 ? (((i / c) | 0) * 100) / (r - 1) : 0}%/${c * 100}% ${r * 100}%`;
// where each size starts, in kg, by kind of animal; a sheet in breeds.json without a kind holds dogs
const KINDS = {
    dog: ['강아지', '견종', [10, 25, 45]],
    cat: ['고양이', '묘종', [4, 5.5, 7]],
    bird: ['새', '새', [0.1, 0.5, 2]],
    rabbit: ['토끼', '토끼 품종', [2, 4, 6]],
    small: ['소동물', '소동물', [0.05, 0.2, 0.8]],
    lizard: ['도마뱀', '도마뱀', [0.05, 0.5, 3]],
    snake: ['뱀', '뱀', [0.3, 1, 5]],
    turtle: ['거북', '거북', [0.6, 2, 10]],
    amphibian: ['개구리·도롱뇽', '개구리나 도롱뇽', [0.01, 0.05, 0.2]],
    fish: ['물고기', '물고기', [0.002, 0.02, 0.5]],
    bug: ['곤충·거미', '곤충이나 거미', [0.005, 0.015, 0.03]],
  },
  sizeOf = (kg, k = 'dog') => ['소형', '중형', '대형', '초대형'][KINDS[k][2].filter((m) => kg >= m).length];
// the newcomers: a fresh handful as often as the player likes, and each of them can move in
function shelter(N, { $, seg, meet, family }) {
  const SHOWN = 10;
  let kind = '',
    L = [];
  const paint = () => {
      const home = family();
      $('newc').innerHTML = L.map((id) => {
        const a = G.known(id);
        return `<button type="button" data-k="${id}"${home.includes(id) ? ' class="ours"' : ''}><i style="${G.pic(id)}" role="img" aria-label="${a.kind}"></i><b data-who="${id}">${a.name}</b><span>${home.includes(id) ? '우리 식구' : `${a.kind == a.name ? '' : a.kind + ', '}${a.age}`}</span><span>${G.nature[id].is}</span></button>`;
      }).join('');
      $('newn').textContent = home.length ? `지금 식구 ${home.length}` : '';
    },
    roll = () => {
      L = rollNew(N, kind, SHOWN, G.taste);
      paint();
    };
  seg('newk', [['', '모두'], ...Object.keys(N.past).map((k) => [k, KINDS[k][0]])], '', (k) => {
    kind = k;
    roll();
  });
  $('newr').onclick = roll;
  // after a move-in the list stays, so the next one can be picked right away
  $('newc').onclick = (e) => {
    const b = e.target.closest('button');
    if (b)
      meet(b.dataset.k, () => {
        paint();
        $('newc').querySelector(`[data-k=${b.dataset.k}]`)?.focus({ preventScroll: true });
      });
  };
  G.fn.push(() => {
    if (G.at == 'pick') paint();
  });
  roll();
  // the few that sit in the shelter building today
  G.waiting = rollNew(N, '', 5, G.taste);
  G.meet = meet;
}
async function picker(W, { $, seg }, choose) {
  const L = (globalThis.TEXTS?.['data/breeds.json'] ?? (await (await fetch('data/breeds.json')).json())).flatMap(
    ([g, c, r, l, k = 'dog'], s) =>
      l.map(([n, o, kg], i) => ({ n, o, kg, g, s, k, css: cellCss(`img/breeds/${s}.webp`, c, r, i) })),
  );
  let q = '',
    grp = '',
    size = '',
    kind = 'dog',
    cur = null;
  $('five').innerHTML = W.dogs
    .map(
      (d, i) =>
        `<button type="button" data-k="${d.id}"><i style="${cellCss('img/dog/px.webp', 3, 2, i)}" role="img" aria-label="${d.kind}"></i><b data-who="${d.id}">${d.name}</b><span data-h="${d.id}"></span><span>${d.kind}, ${d.age}</span><span>${d.need}</span></button>`,
    )
    .join('');
  const fond = () => {
    for (const e of $('five').querySelectorAll('[data-h]')) {
      const h = hearts(G.st[e.dataset.h].bond);
      const s = G.kin.includes(e.dataset.h) ? '우리 식구 ' + h : '가족 찾는 중';
      if (e.h != s) e.innerHTML = e.h = s;
    }
  };
  fond();
  G.fn.push(fond);
  $('five').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) choose(b.dataset.k);
  };
  const groups = () => {
    grp = '';
    $('group').innerHTML =
      '<option value="">모든 무리</option>' +
      [...new Set(L.filter((b) => b.k == kind).map((b) => b.g))].map((g) => `<option>${g}</option>`).join('');
  };
  groups();
  const pick = (b) => {
    cur = b;
    const way = wayOf(G.ways, b.n, b.s);
    $('breed').innerHTML =
      `<i style="${b.css}" role="img" aria-label="${b.n}"></i><h3>${b.n}</h3><dl><dt>고향</dt><dd>${b.o}</dd><dt>몸무게</dt><dd>약 ${b.kg < 1 ? +(b.kg * 1000).toFixed(1) + ' g' : b.kg + ' kg'}</dd><dt>크기</dt><dd>${sizeOf(b.kg, b.k)}</dd><dt>무리</dt><dd>${b.g}</dd>${way[0] ? `<dt>활발한 때</dt><dd>${HOURS[way[0]]}</dd>` : ''}${b.k == 'dog' ? `<dt>노령기</dt><dd>${readDog({ age: 3, weight: 100, clean: 99, energy: 99, health: 99 }, b.kg).old}살쯤부터</dd>` : ''}</dl><p>${way[1]}${b.k == 'dog' || b.k == 'cat' ? ' <small>같은 품종이어도 애마다 달라요.</small>' : ''}</p>`;
    for (const x of $('breeds').children) x.setAttribute('aria-pressed', x.dataset.n == b.n);
  };
  const draw = () => {
    const l = L.filter(
      (b) =>
        b.k == kind &&
        (!q || (b.n + b.o).replace(/\s/g, '').includes(q)) &&
        (!grp || b.g == grp) &&
        (!size || sizeOf(b.kg, b.k) == size),
    );
    $('count').textContent = l.length
      ? `${l.length}가지`
      : `찾는 ${jo(KINDS[kind][1], '이', '가')} 없어요. 이름 일부나 나라로 찾아보세요.`;
    $('breeds').innerHTML = l
      .map(
        (b) =>
          `<button type="button" data-n="${b.n}" aria-pressed="${b == cur}"><i style="${b.css}"></i>${b.n}</button>`,
      )
      .join('');
    if (l.length && !l.includes(cur)) pick(l[0]);
  };
  $('find').oninput = (e) => {
    q = e.target.value.replace(/\s/g, '');
    draw();
  };
  $('group').onchange = (e) => {
    grp = e.target.value;
    draw();
  };
  seg(
    'kind',
    Object.entries(KINDS).map(([k, [n]]) => [k, `${n} ${L.filter((b) => b.k == k).length}`]),
    kind,
    (k) => {
      kind = k;
      groups();
      draw();
    },
  );
  seg('size', [['', '모두'], ...['소형', '중형', '대형', '초대형'].map((s) => [s, s])], '', (k) => {
    size = k;
    draw();
  });
  $('breeds').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) pick(L.find((x) => x.n == b.dataset.n));
  };
  new IntersectionObserver(
    (es, o) => {
      if (es.some((e) => e.isIntersecting)) {
        o.disconnect();
        draw();
      }
    },
    { rootMargin: '500px' },
  ).observe($('pick'));
  return { L, draw };
}
const FEEDS = { dog: '강아지', cat: '고양이', rabbit: '토끼', bird: '새', lizard: '도마뱀', snake: '뱀' };
function shop(W, { $, seg }, dog) {
  // food runs out and is bought again and again, goods are bought once
  const S = [...W.foods, ...W.shop],
    by = Object.fromEntries(S.map((s) => [s[0], s])),
    isFood = (s) => W.foods.includes(s),
    cost = (s) => (isFood(s) ? s[5] : s[3]);
  let cat = '사료',
    cur = S.find((s) => s[2] == cat),
    gift = '';
  const icon = (s, more = '') =>
    isFood(s)
      ? `<i class="tool" style="${toolAt(s[7])}"${more}></i>`
      : `<i style="${cellCss('img/goods.webp', 8, 7, s[5])}"${more}></i>`;
  const list = () => {
    $('goods').innerHTML = S.filter((s) => s[2] == cat)
      .map(
        (s) =>
          `<button type="button" data-k="${s[0]}" aria-pressed="${s == cur}">${icon(s)}<b>${s[1]}</b><span>${G.own.includes(s[0]) ? '샀음' : `${cost(s)}코인`}</span>${G.food[s[0]] ? `<span>${G.food[s[0]]}번 남음</span>` : ''}</button>`,
      )
      .join('');
  };
  const show = () => {
    const s = cur,
      food = isFood(s),
      c = cost(s),
      own = G.own.includes(s[0]),
      id = dog(),
      d = G.all.find((d) => d.id == id),
      st = G.st[id],
      r = id && G.read(id),
      can = !food && s.length > 6,
      on = id && st.wear == s[0],
      w = id && by[st.wear];
    $('coin').textContent = G.coin;
    $('item').innerHTML =
      `${icon(s, ` role="img" aria-label="${s[1]}"`)}<h3>${s[1]}</h3><p>${food ? `${s[6].map((k) => FEEDS[k]).join(', ')} 먹이. ${s[3]}` : s[4]}.</p>${food ? `<p>${G.food[s[0]] || 0}번 먹일 만큼 있어요.</p>` : ''}<p aria-live="polite">${gift}</p><div class="seg">${own ? (!id ? '<span>벌써 샀어요.</span>' : can ? `<button type="button" data-a="wear">${on ? '벗기기' : d.name + '에게 입히기'}</button>` : '<span>집이랑 산책에서 쓰고 있어요.</span>') : `<button type="button" data-a="buy"${G.coin < c ? ' disabled' : ''}>${c}코인에 사기</button>${G.coin < c ? `<span>${c - G.coin}코인 모자라요.</span><button type="button" data-a="work">일하러 가기</button>` : ''}`}</div>`;
    $('model').hidden = !id || food;
    if (!id || food) return;
    const i = can ? s[6] : w ? w[6] : -1;
    // the shelter's newcomers have one picture each, without clothes: theirs show in the village
    if (d.more >= 0) {
      $('model').innerHTML =
        `<i style="${G.pic(id)}" role="img" aria-label="${d.name}"></i><p>${can && !r.fits ? `${d.name}, 지금은 안 맞아요. 몸이 나으면 입혀요.` : `${d.name}. 입은 모습은 마을에서 보여요.`}</p>`;
      return;
    }
    $('model').innerHTML =
      `<canvas width="96" height="96" role="img" aria-label="${d.name}"></canvas><p>${can && !r.fits ? `${d.name}, 지금은 안 맞아요. 몸이 나으면 입혀요.` : i < 0 ? `${d.name}, 지금 모습` : `${d.name}${on || !can ? ', 입은 모습' : '에게 대 본 모습'}`}</p>`;
    // the photograph is drawn small and shown enlarged, like the close-up
    const pic = new Image(),
      cv = $('model').firstChild;
    pic.onload = () => {
      const g = cv.getContext('2d'),
        w = i < 0 ? pic.width : pic.width / 5,
        h = i < 0 ? pic.height : pic.height / 4;
      g.imageSmoothingQuality = 'high';
      g.drawImage(pic, i < 0 ? 0 : (i % 5) * w, i < 0 ? 0 : ((i / 5) | 0) * h, w, h, 0, 0, 96, 96);
    };
    pic.src = `img/dog/${id}-${i < 0 ? r.look : 'wear'}.webp`;
  };
  const all = () => {
    list();
    show();
  };
  seg(
    'scat',
    [...new Set(S.map((s) => s[2]))].map((c) => [c, c]),
    cat,
    (k) => {
      cat = k;
      cur = S.find((s) => s[2] == k);
      all();
    },
  );
  $('goods').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      cur = by[b.dataset.k];
      all();
      $('goods').querySelector(`[data-k=${cur[0]}]`).focus({ preventScroll: true });
    }
  };
  $('item').onclick = (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a) return;
    if (a == 'work') return G.work();
    if (a == 'buy') {
      if (G.coin < cost(cur) || G.own.includes(cur[0])) return;
      G.coin -= cost(cur);
      if (isFood(cur)) G.food[cur[0]] = (G.food[cur[0]] || 0) + BAG;
      else G.own.push(cur[0]);
      const r = !isFood(cur) && dog() && G.tie(dog(), 'gift');
      gift = isFood(cur)
        ? '한 봉지 샀어요.'
        : !r
          ? '샀어요. 식구가 생기면 쓸 수 있어요.'
          : `${G.all.find((d) => d.id == dog()).name}에게 줬어요. ${r.add ? `호감도 +${r.add}.` : '오늘은 선물 그만 줘도 되겠어요.'}${r.up ? ' ' + tieText(r) : ''}`;
    } else {
      const st = G.st[dog()];
      st.wear = st.wear == cur[0] ? null : cur[0];
    }
    G.change();
    gift = '';
  };
  // straight to one thing in the shop
  G.shop = (id) => {
    cur = by[id];
    cat = cur[2];
    for (const b of $('scat').children) b.setAttribute('aria-pressed', b.dataset.k == cat);
    G.page('shop');
    all();
  };
  G.fn.push(all);
  all();
  return { all };
}
