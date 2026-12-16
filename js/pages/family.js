// The page of the player's own animals with everyone's affection, and outings: a walk or a run with one of the dogs.
// metres to go and the 온기 at the end; stopping early costs nothing
globalThis.TRIPS = { walk: ['산책', 150, 15], run: ['달리기', 120, 20] };
// how far an animal without a family trusts the player, up to TRUST
globalThis.STRAY = [
  ['처음 보는 사이', 0],
  ['눈은 마주치는 사이', 6],
  ['슬금슬금 오는 사이', 13],
  ['따라올 것 같은 사이', 20],
];
// metres a second on foot, and how much faster a run is: less so indoors or beside a tired dog
globalThis.PACE_ME = 3.6;
globalThis.paceOf = (rush, room, worn) => (!rush ? 1 : room ? 1.35 : worn ? 1.3 : 1.9);
// a dog this tired or ill wants to walk, not run
globalThis.weary = (s) => s.energy < 15 || s.health < 35;
globalThis.tripStep = (t, m, run) => {
  if (t.k == 'walk' || run) t.m = Math.min(TRIPS[t.k][1], t.m + m);
  return t.m >= TRIPS[t.k][1];
};
function kinRoom(W, X, { $, wk, tale, care, family }) {
  const all = [...W.dogs, ...X.pets],
    who = (id) => all.find((a) => a.id == id),
    bond = (id) => (G.st[id] || G.tieOf('a:' + id)).bond,
    left = (b, u) => (b.next ? `다음 단계까지 ${b.next - b.p}` : u);
  const row = (q, k, n, small, p, T) => {
    const b = bondOf(p, T);
    return `<button type="button" data-q="${q}" data-k="${k}"><span><b>${n}</b> <small>${small}</small><br>${hearts(p, T)} ${b.name} <small>${left(b, '제일 친한 사이')}</small></span></button>`;
  };
  const paint = () => {
    if (G.at != 'kin') return;
    const L = family();
    $('kcards').innerHTML =
      L.map((id) => {
        const a = who(id),
          s = G.st[id],
          b = bondOf(bond(id));
        return `<article>${tale.face(id)}<div><h3>${a.name} <button type="button" class="pen" data-name="${id}" aria-label="${a.name} 이름 바꾸기">이름 바꾸기</button></h3><small>${a.kind}</small><p>${X.nature[id].is}</p><p><small>${G.ways.home[id][1]} 지금은 ${G.lively(id) < 0.5 ? '쉬는' : '활발한'} 시간이에요.</small></p><ul class="mind">${G.mind(
          id,
        )
          .map(
            (v, i) =>
              `<li>${MIND[i]} <span role="img" aria-label="5점 가운데 ${v}점">${'●'.repeat(v)}${'○'.repeat(5 - v)}</span></li>`,
          )
          .join('')}</ul><p>${hearts(b.p)} ${b.name}<br><small>${left(b, '식구가 됐어요')}</small></p>${
          s
            ? `<dl>${[
                ['energy', '기력'],
                ['health', '건강'],
                ['clean', '청결'],
                ['mood', '기분'],
              ]
                .map(
                  ([k, n]) =>
                    `<dt>${n}</dt><dd><meter min="0" max="100" low="30" high="60" optimum="100" value="${Math.round(s[k])}" aria-label="${n}"></meter> ${Math.round(s[k])}</dd>`,
                )
                .join('')}</dl>`
            : ''
        }<div class="seg">${s ? `<button type="button" data-q="walk" data-k="${id}">같이 산책</button><button type="button" data-q="run" data-k="${id}">같이 달리기</button>` : '<button type="button" data-go="yard">마당에서 놀기</button>'}<button type="button" data-q="care" data-k="${id}">돌보기</button></div></div></article>`;
      }).join('') || '<p>아직 식구가 없어요. 지도에서 ♥를 누르면 가족 찾는 동물한테 가요.</p>';
    $('kfolk').innerHTML = X.folk
      .map((f) => row('folk', f[0], f[1], W.regions[f[2]].name, G.ties['n:' + f[0]]?.bond, FOLK))
      .join('');
    const M = tale.live().filter((t) => !metOf(t.id).e);
    $('kmeet').innerHTML =
      M.map((t) => row('meet', t.id, who(t.id).name, W.regions[t.den || t.region].name, metOf(t.id).b, STRAY)).join(
        '',
      ) || '<p>다들 가족을 찾았어요!</p>';
  };
  onShow.kin = paint;
  G.fn.push(paint);
  $('kin').onclick = (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    const { q, k } = b.dataset;
    if (TRIPS[q]) return go(k, q);
    if (q == 'care') return care(k);
    veil('가는 중', () =>
      q == 'folk' ? tale.visit(X.folk.find((f) => f[0] == k)[2], k) : tale.seek(X.tales.find((t) => t.id == k)),
    );
  };
  // outings
  let t = null,
    shown = '';
  const say = (s) => ($('wsay').textContent = s),
    name = () => who(t.id).name,
    draw = () => {
      const h = t
        ? `<b>${jo(name(), '과', '와')} ${TRIPS[t.k][0]} ${Math.floor(t.m)} / ${TRIPS[t.k][1]} m</b><button type="button" data-a="quit">그만</button>`
        : '';
      if (h != shown) $('wtrip').innerHTML = shown = h;
    },
    pace = (v) => {
      wk.run = v;
      $('wrun').setAttribute('aria-pressed', v);
    };
  const go = (id, k) => {
    if (k == 'run' && weary(G.st[id])) {
      care(id);
      return;
    }
    veil('나가는 중', () => {
      wk.open(G.at == 'play' || wk.nav() ? wk.rid() : G.who.region);
      wk.with(id);
      t = { id, k, m: 0 };
      pace(k == 'run');
      G.page('play');
      wk.menu(false);
      draw();
      say(tell(k == 'run' ? '{이} 먼저 튀어 나갈 기세예요. 출발!' : '{이} 줄을 물고 왔어요. 나가요!', name()));
    });
  };
  wk.trip = (m, run) => {
    if (!t) return;
    if (t.id != wk.mate()) {
      t = null;
      return draw();
    }
    if (!tripStep(t, m, run)) return draw();
    const [n, far, pay] = TRIPS[t.k],
      me = name();
    t = null;
    pace(false);
    draw();
    G.coin += pay;
    say(`${jo(me, '과', '와')} ${far} m ${jo(n, '을', '를')} 끝! 온기 ${pay} 벌었어요.` + wk.tie('trip'));
    G.change();
  };
  wk.tired = (id) => {
    say(tell('{은} 지쳐서 걷고 싶대요. 집에서 쉬면 다시 뛸 수 있어요.', who(id).name));
  };
  $('wtrip').onclick = (e) => {
    if (!e.target.closest('button')) return;
    t = null;
    pace(false);
    draw();
    say('오늘은 여기까지. 집에 가요.');
  };
  $('wtag').onclick = () => {
    const m = wk.touch.list()[0];
    tale.hush(null);
    m?.go();
    wk.v.need = true;
  };
  $('wrun').onclick = () => pace(!wk.run);
  $('wouts').onclick = (e) => {
    const k = e.target.closest('button')?.dataset.k;
    if (k) go(wk.mate() || G.kin[0], k);
  };
  return { go, trip: () => t };
}
