// The map over the walking screen with shortcuts to every place, and the list of things to do, which the player can switch off.
// What can be done now. Tales under way come first, then what the player likes, then what is near.
globalThis.todoOf = (L, met, likes, rid, jobs) => {
  const open = L.filter((t) => !met(t.id).e && likes(t.id) >= 0),
    by = (l, f) =>
      l
        .map((t) => [f(t), t])
        .sort((a, b) => b[0] - a[0])
        .map((q) => q[1]);
  return {
    tales: by(open, (t) => (met(t.id).s ? 8 : 0) + likes(t.id) * 4 + (t.region == rid ? 2 : 0)),
    meet: by(
      open.filter((t) => !met(t.id).s),
      (t) => (met(t.id).b ? 8 : 0) + likes(t.id) * 4 + (t.region == rid ? 2 : 0),
    ),
    jobs,
  };
};
// the few that fit on the walking screen: up to two tales, an animal and a job, not the same animal twice
globalThis.todoShort = (q, met) => {
  const s = q.tales.filter((t, i) => !i || (i < 2 && met(t.id).s));
  return { tales: s, meet: q.meet.filter((t) => !s.includes(t)).slice(0, 1), jobs: q.jobs.slice(0, 1) };
};
// all places of a town with the point a shortcut leads to: the door of a building, the middle of an open place
globalThis.placesOf = (W, k, doors) => {
  const V = W.regions[k];
  return [
    ...V.buildings.map((b) => {
      const [w, d] = Plan.bsize(W, b),
        q = doors.find((q) => q.b == b);
      return { n: b.name || W.interiors[b.id].name, x: b.x + w / 2, z: b.z + d / 2, to: [q.p[0], q.p[2]], door: q.id };
    }),
    ...V.zones
      .filter((z) => z.open < 9)
      .map((z) => {
        const c = z.id == 'yard' ? [25, 10] : [z.x + z.w / 2, z.z + z.d / 2];
        return { n: z.name, x: c[0], z: c[1], to: c };
      }),
  ];
};
function atlas(W, X, { $, view, seg, scene, wk, tale, doorsOf }) {
  const box = $('wmap'),
    all = G.all,
    name = (id) => all.find((a) => a.id == id).name,
    who = (id) => X.folk.find((f) => f[0] == id),
    here = () => wk.rid();
  let k = 'hill',
    V = W.regions[k],
    P = [];
  const mp = view($('mmap'), new T.Scene(), {
    px: 1,
    pitch: 90,
    yaw: 0,
    rad: 56,
    sm: 4096,
    outline: 1,
    fit: (c) => Math.min(c.width / (V.w + 2), c.height / (V.d + 2)),
  });
  const quests = (r) => todoOf(X.tales, metOf, G.likes, r, wk.job.now() ? [] : JOBS.filter((j) => who(j[0])[2] == r));
  // every row says what it is, what to do and, when it is elsewhere, in which town; pressing it goes there
  const row = (kind, id, tag, text, r, where = '') =>
    `<button type="button" data-q="${kind}" data-k="${id}"><i class="${kind}">${tag}</i><span>${text}${where || r != here() ? ` <small>${[r != here() ? W.regions[r].name : '', where].filter(Boolean).join(', ')}</small>` : ''}</span></button>`;
  const rows = (q) =>
    [
      ...q.tales.map((t) => row('tale', t.id, '이야기', tale.now(t).hint, t.region)),
      ...q.meet.map((t) =>
        row('meet', t.id, '만남', name(t.id) + ' 만나기', t.den || t.region, t.den ? '보호소 안' : ''),
      ),
      ...q.jobs.map((j) => row('job', j[0], '일 돕기', j[1], who(j[0])[2])),
    ].join('');
  const off = (fn) => {
    if (tale.talking()) tale.close();
    if (box.open) box.close();
    wk.menu(false);
    veil('가는 중', () => {
      fn();
      $('walkc').focus({ preventScroll: true });
    });
  };
  const goQuest = (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return false;
    const id = b.dataset.k,
      t = X.tales.find((t) => t.id == id);
    off(() => (b.dataset.q == 'job' ? wk.job.start(id) : b.dataset.q == 'meet' ? tale.seek(t) : tale.follow(t)));
    return true;
  };
  const goPlace = (p) =>
    off(() => {
      wk.open(k);
      tale.hush(null);
      wk.jump(...p.to);
    });
  // the list on the walking screen
  let on = true,
    fold = false,
    was = '';
  try {
    on = localStorage['ongine-todo'] != '0';
    fold = localStorage['ongine-todo'] == '2';
  } catch {}
  const todo = () => {
      const h = on && wk.nav() ? rows(todoShort(quests(here()), metOf)) : '';
      if (h + fold == was) return;
      was = h + fold;
      $('wtodo').innerHTML =
        h &&
        `<div><b>할 일</b><button type="button" data-a="fold" aria-expanded="${!fold}">${fold ? '펴기' : '접기'}</button><button type="button" data-a="all">모두 보기</button></div>` +
          (fold ? '' : h);
    },
    flip = (v) => {
      on = v;
      fold = false;
      try {
        localStorage['ongine-todo'] = v ? '1' : '0';
      } catch {}
      $('todoon').setAttribute('aria-pressed', v);
      todo();
      if (!v) $('wsay').textContent = '할 일 목록을 껐어요. 메뉴에서 다시 켤 수 있어요.';
    };
  $('todoon').setAttribute('aria-pressed', on);
  $('todoon').onclick = () => flip(!on);
  $('wtodo').onclick = (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a == 'all') open();
    else if (a == 'fold') {
      fold = !fold;
      try {
        localStorage['ongine-todo'] = fold ? '2' : '1';
      } catch {}
      todo();
    } else goQuest(e);
  };
  const old = wk.job.paint;
  wk.job.paint = () => {
    old();
    todo();
  };
  tale.fn.push(todo);
  G.fn.push(todo);
  const pct = (x, z) =>
    `left:${(((x + 1) / (V.w + 2)) * 100).toFixed(2)}%;top:${(((z + 1) / (V.d + 2)) * 100).toFixed(2)}%`;
  const show = (r) => {
    k = r;
    V = W.regions[k];
    const b = $('mbox');
    b.style.aspectRatio = `${V.w + 2}/${V.d + 2}`;
    b.style.setProperty('--r', (V.w + 2) / (V.d + 2));
    b.classList.add('busy');
    setTimeout(() => {
      mp.scene = scene(k);
      mp.t = [V.w / 2, 0, V.d / 2];
      mp.rad = Math.hypot(V.w, V.d) / 2 + 4;
      mp.need = true;
      P = placesOf(W, k, doorsOf(k));
      const pets = tale.live().filter((t) => !metOf(t.id).e),
        out = pets.filter((t) => t.region == k && tale.spotOf(t)),
        den = pets.filter((t) => tale.denOf(t) == k),
        q = quests(k),
        tales = q.tales.filter((t) => t.region == k && tale.now(t).who);
      $('mpins').innerHTML =
        P.map(
          (p, i) =>
            `<button type="button" class="pin${p.door ? '' : ' z'}" style="${pct(p.x, p.z)}" data-p="${i}" aria-label="${p.n}" title="${p.n}">${i + 1}</button>`,
        ).join('') +
        tales
          .map(
            (t) =>
              `<button type="button" class="pin q" style="${pct(...who(tale.now(t).who)[3])}" data-q="tale" data-k="${t.id}" aria-label="${tale.now(t).hint}" title="${tale.now(t).hint}">!</button>`,
          )
          .join('') +
        out
          .map(
            (t) =>
              `<button type="button" class="pin pet" style="${pct(...tale.spotOf(t))}" data-q="meet" data-k="${t.id}" aria-label="${name(t.id)} 만나기" title="${name(t.id)}">♥</button>`,
          )
          .join('') +
        (here() == k && wk.nav() ? `<span class="pin me" style="${pct(...me())}">나</span>` : '');
      $('mplaces').innerHTML = P.map(
        (p, i) => `<button type="button" data-p="${i}"><i>${i + 1}</i><span>${p.n}</span></button>`,
      ).join('');
      $('mpets').innerHTML =
        [...out, ...den]
          .map((t) => row('meet', t.id, '♥', name(t.id), k, t.den && tale.denOf(t) ? '보호소 안' : ''))
          .join('') || '<p>이 마을엔 지금 가족 찾는 동물이 없어요.</p>';
      $('mtodo').innerHTML =
        rows({ tales: q.tales, meet: [], jobs: q.jobs }) || '<p>할 일이 없어요. 산책이나 할까요?</p>';
      b.classList.remove('busy');
    }, 30);
  };
  // inside a building the player is at its door as far as the map goes
  const me = () => {
    const r = wk.room();
    if (!r) return [wk.P.x, wk.P.z];
    const d = doorsOf(here()).find((d) => d.b == r.b);
    return [d.p[0], d.p[2]];
  };
  const open = () => {
    if (tale.talking() || !wk.nav()) return;
    wk.menu(false);
    seg(
      'mreg',
      Object.entries(W.regions)
        .filter(([k, r]) => !r.trip || k == here())
        .map(([k, r]) => [k, r.name]),
      here(),
      show,
    );
    box.showModal();
    box.scrollTop = 0;
    show(here());
  };
  $('wmapb').onclick = open;
  $('mapno').onclick = () => box.close();
  box.onclick = (e) => {
    if (e.target == box) return box.close();
    if (goQuest(e)) return;
    const b = e.target.closest('[data-p]');
    if (b) return goPlace(P[b.dataset.p]);
    if (e.target == $('mmap')) {
      const c = e.target.getBoundingClientRect();
      goPlace({
        to: [((e.clientX - c.left) / c.width) * (V.w + 2) - 1, ((e.clientY - c.top) / c.height) * (V.d + 2) - 1],
      });
    }
  };
  addEventListener('keydown', (e) => {
    if (G.at != 'play' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code == 'KeyM') box.open ? box.close() : document.querySelector('dialog[open]') || open();
    else if (e.code == 'KeyQ' && !document.querySelector('dialog[open]')) flip(!on);
  });
  todo();
  return { open, show, quests, places: () => P };
}
