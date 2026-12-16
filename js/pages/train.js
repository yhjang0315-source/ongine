// Training with methods real trainers use: rewards only, a click at the exact moment, small steps, short sessions.
// Each cue teaches one method. Four steps of three good tries make a cue learned; nothing is ever lost by a miss.
const LURE = ['간식으로 이끌기', '빈손으로 이끌기', '말 붙이기', '어수선한 곳에서'];
globalThis.CUES = [
  {
    id: 'sit',
    n: '앉아',
    how: '유도',
    why: '간식을 코앞에서 머리 위로 천천히 올려요. 고개가 따라 올라가면 엉덩이가 내려가거든요. 엉덩이가 바닥에 닿는 순간 딸깍! 잘되면 손에서 간식을 빼고, 말은 그다음에 붙여요.',
    pre: '코가 간식을 따라가요.',
    yes: '엉덩이가 바닥에 닿았어요.',
    bye: '벌써 일어나는 중이었어요',
    steps: LURE,
  },
  {
    id: 'down',
    n: '엎드려',
    how: '유도',
    why: '앉힌 다음 간식을 코앞에서 바닥으로 쭉 내려요. 팔꿈치가 닿는 순간 딸깍! 손으로 누르면 안 돼요.',
    pre: '코가 바닥으로 내려가요.',
    yes: '팔꿈치가 바닥에 닿았어요.',
    bye: '벌써 일어나는 중이었거든요',
    steps: LURE,
  },
  {
    id: 'spin',
    n: '돌아',
    how: '유도',
    why: '간식으로 큰 원을 그려요. 한 바퀴 다 돌면 딸깍! 손동작을 조금씩 줄이면 나중엔 손가락만 돌려도 돌아요.',
    pre: '손을 따라 돌아요.',
    yes: '한 바퀴 다 돌았어요.',
    bye: '벌써 딴 데 보고 있었어요',
    steps: LURE,
  },
  {
    id: 'paw',
    n: '손',
    how: '포착',
    why: '시키지 말고 기다려요. 혼자 앞발을 드는 순간 딸깍! 칭찬받은 건 또 하거든요. 자주 나오면 그때 말을 붙여요.',
    pre: '앞에 앉아서 빤히 봐요.',
    yes: '앞발을 들었어요.',
    bye: '발을 내려놓은 다음이었어요',
    steps: ['스스로 들 때까지 기다리기', '더 자주 나오게 하기', '말 붙이기', '어수선한 곳에서'],
  },
  {
    id: 'bed',
    n: '방석으로',
    how: '조형',
    why: '한 번에 다 되길 기다리지 말고 조금만 비슷해도 칭찬해요. 쳐다보기, 앞발 올리기, 올라서기, 엎드리기 순서로 올라가요.',
    pre: '두리번두리번',
    yes: ['방석을 봤어요.', '방석에 앞발을 올렸어요.', '방석에 올라갔어요.', '방석에 엎드렸어요.'],
    bye: '벌써 고개를 돌렸어요',
    steps: ['쳐다보면 칭찬', '앞발을 올리면 칭찬', '올라서면 칭찬', '엎드리면 칭찬'],
  },
  {
    id: 'stay',
    n: '기다려',
    how: '시간 늘리기',
    why: '시간, 거리, 방해 중에 한 번에 하나만 어렵게 해요. 짧게 성공시키고, 일어서기 전에 먼저 딸깍!',
    pre: '앉아서 기다려요.',
    yes: '끝까지 기다렸어요.',
    bye: '못 참고 일어났어요',
    steps: ['1초 반', '2초 반', '4초', '6초'],
  },
  {
    id: 'come',
    n: '이리 와',
    how: '거리 늘리기',
    why: '가까이서 시작해서 조금씩 멀어져요. 불러 놓고 혼내면 다음부터 안 와요. 오면 무조건 좋은 일만!',
    pre: '막 달려와요.',
    yes: '발 앞까지 왔어요.',
    bye: '다시 돌아가는 중이었어요',
    steps: ['1미터 반', '2미터', '2미터 반', '마당 끝에서'],
  },
  {
    id: 'leave',
    n: '놔',
    how: '대체 보상',
    why: '간식 쥔 주먹을 내밀고 말없이 버텨요. 핥아도 긁어도 모른 척. 포기하고 물러나면 딸깍! 다른 손에 숨긴 더 맛있는 걸 줘요.',
    pre: '주먹에 코 박고 킁킁대요.',
    yes: '주먹에서 고개를 뗐어요.',
    bye: '다시 코를 댄 다음이었어요',
    steps: ['쥔 주먹', '말 붙이기', '편 손바닥', '바닥에 놓고'],
  },
  {
    id: 'noise',
    n: '큰 소리에 익숙해지기',
    how: '둔감화와 역조건 형성',
    why: '무서워하는 소리를 아주 작게 틀고, 소리 날 때마다 맛있는 걸 줘요. 편해 보이면 조금 키우고, 헐떡이거나 떨면 바로 끄고 더 작게.',
    steps: ['아주 작은 차 소리', '작은 차 소리', '창밖 차 소리', '길가 차 소리'],
  },
];
globalThis.CUE_FULL = 12;
globalThis.REPS = 8;
// a greedy dog keeps its mind on the work for longer; a stubborn one tries something else first
globalThis.repsOf = ([, , , food]) => REPS + (food - 3) * 2;
globalThis.strays = ([, , , , self], last) => Math.min(0.9, (last ? 0.45 : 0) + (self - 2) * 0.15);
globalThis.cleanSkill = (s, ids) =>
  Object.fromEntries(
    ids.map((id) => [
      id,
      Object.fromEntries(CUES.map((c) => [c.id, Math.max(0, Math.min(CUE_FULL, Math.floor(+s?.[id]?.[c.id]) || 0))])),
    ]),
  );
globalThis.stepOf = (p) => Math.min(3, (p / 3) | 0);
// when the click came, against the moment it should name
globalThis.judge = (e, T, win) => (e < T - 0.05 ? 'early' : e <= T + win ? 'good' : 'late');
function training(W, { $, view, live, seg, still, wk }) {
  const ids = Object.keys(G.st),
    by = Object.fromEntries(CUES.map((c) => [c.id, c]));
  let raw = null;
  try {
    raw = JSON.parse(localStorage['ongine-skill']);
  } catch {}
  const skill = cleanSkill(raw, ids),
    save = () => {
      try {
        localStorage['ongine-skill'] = JSON.stringify(skill);
      } catch {}
    };
  let id = G.kin[0] || ids[0],
    c = CUES[0],
    rep = null,
    tm = 0,
    reps = 0,
    miss = 0,
    slow = false,
    last = 0,
    back = 0;
  const S = new T.Scene(),
    me = player({ dry: 1 }),
    dogs = {},
    bed = new Kit(),
    ground = new Kit(),
    bun = animal('mochi', 'sit');
  for (let i = 0; i < 17; i++)
    ground.box(
      -3 + 0.045 * Math.abs(i - 8) ** 1.5,
      -0.1,
      -1.7 + i * 0.2,
      5 - 0.09 * Math.abs(i - 8) ** 1.5,
      0.1,
      0.2,
      'grass:#86ad57',
    );
  bed.own = true;
  furnish(bed, W.catalog, ['dogbed', -0.5, -0.5, 0]);
  const mat2 = bed.done();
  mat2.position.set(-1.5, 0, 0.75);
  mat2.scale.setScalar(0.9);
  me.root.position.set(0.75, 0, -0.1);
  me.root.rotation.y = -0.85;
  bun.root.position.set(-0.7, 0, -1.15);
  bun.root.rotation.y = 0.5;
  S.add(ground.done(), mat2, me.root, bun.root);
  const pet = () => (dogs[id] ||= live(id, 'stand', S, () => {})),
    name = () => G.all.find((d) => d.id == id).name,
    now = () => performance.now() / 1000,
    pts = () => (skill[id] ||= cleanSkill(null, [id])[id])[c.id],
    step = () => stepOf(pts());
  const v = view(
    $('trainc'),
    S,
    {
      px: 1.5,
      rad: 3.4,
      sm: 1024,
      minTh: 0.05,
      pitch: 20,
      yaw: 14,
      t: [-0.45, 0.42, 0],
      fit: (q) => Math.min(q.width / 5.2, q.height / 2.35) / 1.5,
    },
    (t) => {
      last = t;
      me.tick(t);
      pet().tick(t);
      if (bun.root.visible) bun.tick(t);
    },
  );
  const say = (t) => {
      $('tsay').textContent = tell(t, name());
    },
    put = (x, z, r) => {
      pet().root.position.set(x, 0, z);
      pet().root.rotation.y = r;
    },
    act = (n) => pet().d.act(n, last),
    HOME = -0.1;
  const home = (p = 'stand') => {
    pet().d.gait = 0;
    act(null);
    pet().pose(p);
    put(HOME, 0.1, 1.35);
    v.need = true;
  };
  // where the dog is at second e of a try whose moment is T
  const move = (e) => {
    const { T: t, st } = rep,
      d = pet(),
      k = (a, b) => Math.max(0, Math.min(1, (e - a) / (b - a)));
    if (c.id == 'come') {
      const far = [1.5, 2, 2.5, 2.8][st],
        f = k(t - far / 1.7, t);
      put(HOME - far * (1 - f), 0.1, 1.5);
      d.d.gait = f > 0 && f < 1 ? 1 : 0;
    }
    if (c.id == 'bed') {
      const a = st ? k(t - 1.1, t) : 0,
        f = [0, 0.6, 1, 1][st] * a,
        r = k(t - 1.6, t - 0.9);
      put(HOME + (-1.45 - HOME) * f, 0.1 + 0.65 * f, 1.35 + (st ? r : k(t - 0.2, t)) * -2.5);
      d.d.gait = a > 0 && a < 1 ? 0.75 : 0;
    }
  };
  const hit = () => {
    const d = pet();
    if (c.id == 'sit') d.pose('sit');
    if (c.id == 'down' || (c.id == 'bed' && rep.st == 3)) d.pose('lie');
    if (c.id == 'paw') act('paw');
    if (c.id == 'leave') act(null);
    say([].concat(c.yes)[c.id == 'bed' ? rep.st : 0]);
  };
  const run = () => {
    if (!rep) return;
    const e = now() - rep.t0,
      { T: t } = rep;
    move(e);
    v.need = true;
    if (!rep.lead && c.id == 'spin' && e > t - 1.5) {
      rep.lead = 1;
      act('spin');
    }
    if (!rep.odd && rep.decoy && e > t * 0.35) {
      rep.odd = 1;
      act('tilt');
      say('고개만 갸웃. 아직이에요.');
    }
    if (!rep.on && e >= t) {
      rep.on = 1;
      hit();
    }
    if (e > t + rep.win + (c.id == 'stay' ? 0 : 0.9)) end('missed');
  };
  const full = () => reps >= repsOf(G.mind(id)),
    go = () => {
      if (rep || back) return;
      const st = step(),
        r = G.read(id);
      if (r.look == 'ill') return say('{이} 아파요. 오늘 훈련은 쉬어요.');
      if (G.st[id].energy < 15) return say('{이} 졸려 해요. 낮잠 재우고 다시 해요.');
      if (full()) return say('딴 데만 봐요. 잠깐 쉬었다 해요.');
      const easy = miss > 1,
        T0 =
          {
            stay: [1.5, 2.5, 4, 6][st],
            come: [1.5, 2, 2.5, 2.8][st] / 1.7 + 0.5,
            bed: 2 + Math.random() * 1.2,
            spin: 2 + Math.random() * 0.6,
          }[c.id] ?? 1.1 + Math.random() * (1 + st * 0.7);
      home(c.id == 'stay' || c.id == 'paw' || c.id == 'down' ? 'sit' : 'stand');
      me.p.wave = last + 0.9;
      rep = {
        t0: now(),
        T: T0,
        st,
        win: [1.5, 1.3, 1.15, 1][st] * (slow ? 2 : 1) * (easy ? 1.5 : 1),
        decoy: !still && /sit|down|paw/.test(c.id) && Math.random() < strays(G.mind(id), st == 3),
      };
      if (c.id == 'leave') act('eat');
      say((easy ? '한 단계 쉽게 갈게요. ' : '') + c.pre + (c.id == 'stay' ? ` 목표 ${c.steps[st]}.` : ''));
      VOICE.wake();
      clearInterval(tm);
      tm = setInterval(run, 40);
      paint();
    };
  const treat = () => {
    const p = (skill[id][c.id] = Math.min(CUE_FULL, pts() + 1));
    save();
    care(G.st[id], 'drill', G.mind(id));
    const r = G.tie(id, 'train');
    pop($('trainc').parentNode, r);
    G.change();
    return (
      (p == CUE_FULL
        ? ` ‘${c.n}’ 다 배웠어요!${WALKS.includes(c.id) ? ' 이제 산책하다가도 시킬 수 있어요.' : ''}`
        : p % 3 == 0
          ? ` 다음은 ‘${c.steps[stepOf(p)]}’.`
          : '') + (r.up ? ' ' + tieText(r) : '')
    );
  };
  const settle = (p, ms) => {
    back = setTimeout(
      () => {
        back = 0;
        home(p);
        paint();
      },
      still ? 0 : ms,
    );
  };
  const end = (k) => {
    const st = rep.st;
    clearInterval(tm);
    rep = null;
    reps++;
    const full = pts() >= CUE_FULL;
    pet().d.gait = 0;
    if (k == 'good') {
      miss = 0;
      say('딱 맞았어요! 바로 간식.' + (full ? '' : treat()));
      const h = pet().d.headY();
      me.p.at = [new T.Vector3(h.x - 0.12, h.y, h.z + 0.06), null];
      setTimeout(() => {
        me.p.at = [null, null];
        me.p.low = me.p.lean = 0;
        v.need = true;
      }, 1500);
      me.p.low = h.y < 0.45 ? 0.7 : 0;
      me.p.lean = 0.3;
      if (c.id != 'bed' && c.id != 'down') act('nibble');
      settle('stand', 1700);
    } else {
      miss++;
      say(
        {
          early: '너무 빨랐어요. 뭘 칭찬받았는지 모르겠대요.',
          late: `늦었어요. ${c.bye}. 그걸 칭찬받은 줄 알아요.`,
          missed: c.id == 'stay' ? `${c.bye}. 더 짧게 다시 해 봐요.` : '놓쳤어요. 다시!',
        }[k] + (miss > 1 ? ' 두 번 어긋나서 다음은 쉽게 갈게요.' : ''),
      );
      if (c.id == 'stay' || c.id == 'sit') pet().pose('stand');
      else if (k != 'early') act('tilt');
      settle('stand', 1300);
    }
    paint();
  };
  // sound: no timing, only the right loudness for how the dog feels
  const noise = (n) => {
    if (back) return;
    const st = step(),
      r = G.read(id);
    if (r.look == 'ill') return say('{이} 아파요. 오늘은 쉬어요.');
    if (full()) return say('딴 데만 봐요. 잠깐 쉬었다 해요.');
    reps++;
    VOICE.wake();
    VOICE.car(n);
    home('stand');
    if (n > st) {
      miss++;
      pet().pose('lie');
      say('{이} 헐떡이면서 떨어요. 너무 커요! 끄고 더 작게 해 봐요.');
      settle('stand', 2600);
    } else {
      miss = 0;
      act('eat');
      say(
        n < st
          ? '{은} 멀쩡해요. 한 칸 키워도 되겠어요.'
          : '소리가 나니까 {이} 간식 달라고 이쪽을 봐요. 성공!' + (pts() < CUE_FULL ? treat() : ''),
      );
      settle('stand', 1800);
    }
    paint();
  };
  const paint = () => {
    const p = pts(),
      st = step();
    bun.root.visible = (c.id != 'noise' && st == 3 && c.steps == LURE) || (c.id == 'paw' && st == 3);
    mat2.visible = c.id == 'bed';
    for (const b of $('tcue').children) {
      const q = skill[id]?.[b.dataset.k] || 0;
      b.setAttribute('aria-pressed', b.dataset.k == c.id);
      b.innerHTML = `${by[b.dataset.k].n} <small>${q >= CUE_FULL ? '익힘' : `${q}/${CUE_FULL}`}</small>`;
    }
    for (const b of $('tdog').children) b.setAttribute('aria-pressed', b.dataset.k == id);
    $('thow').innerHTML =
      `<small>실제 훈련법</small><h3>${c.how}</h3><p>${c.why}</p><ol>${c.steps.map((s, i) => `<li class="${p >= (i + 1) * 3 ? 'done' : i == st ? 'on' : ''}">${s} <span>${'●'.repeat(Math.max(0, Math.min(3, p - i * 3)))}${'○'.repeat(3 - Math.max(0, Math.min(3, p - i * 3)))}</span></li>`).join('')}</ol>`;
    const N = c.id == 'noise';
    $('tgo').hidden = N;
    $('tvol').hidden = !N;
    $('tgo').textContent = rep ? '딸깍!' : '시작';
    $('tgo').classList.toggle('hot', !!rep);
    $('trest').disabled = !!rep || !reps;
    $('treps').textContent = `이번 훈련 ${Math.min(reps, repsOf(G.mind(id)))} / ${repsOf(G.mind(id))}`;
    v.need = true;
  };
  $('tgo').onclick = () => {
    if (!rep) return go();
    VOICE.click();
    end(judge(now() - rep.t0, rep.T, rep.win));
  };
  $('tvol').innerHTML = by.noise.steps.map((s, i) => `<button type="button" data-n="${i}">${s}</button>`).join('');
  $('tvol').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) noise(+b.dataset.n);
  };
  $('trest').onclick = () => {
    if (rep || back) return;
    pet().pose('lie');
    v.need = true;
    say('나란히 앉아서 쉬는 중');
    back = setTimeout(
      () => {
        back = 0;
        reps = 0;
        miss = 0;
        home();
        say('{이} 다시 이쪽을 봐요.');
        paint();
      },
      still ? 0 : 3500,
    );
    paint();
  };
  $('tslow').onclick = () => {
    slow = !slow;
    $('tslow').setAttribute('aria-pressed', slow);
  };
  const stop = () => {
    clearInterval(tm);
    clearTimeout(back);
    rep = null;
    back = 0;
    miss = 0;
  };
  const crew = () => {
      if (crew.k == G.kin + '') return;
      crew.k = G.kin + '';
      $('tdog').innerHTML = G.dogs()
        .map((d) => `<button type="button" data-k="${d.id}" data-who="${d.id}">${d.name}</button>`)
        .join('');
      if (G.kin[0] && !G.kin.includes(id)) turnTo(G.kin[0]);
    },
    turnTo = (k) => {
      stop();
      pet().root.visible = false;
      id = k;
      reps = 0;
      pet().root.visible = true;
      home();
      say('시작을 누르고, 해내는 순간 딸깍!');
      paint();
    };
  $('tdog').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) turnTo(b.dataset.k);
  };
  $('tcue').innerHTML = CUES.map((q) => `<button type="button" data-k="${q.id}"></button>`).join('');
  $('tcue').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    stop();
    c = by[b.dataset.k];
    home();
    say(c.id == 'noise' ? '제일 작은 소리부터 틀어 봐요.' : '시작을 누르고, 해내는 순간 딸깍!');
    paint();
  };
  // learned cues work on a walk
  const WALKS = ['sit', 'down', 'spin', 'paw', 'stay', 'come'];
  let key = '';
  wk.cues = () => {
    const m = wk.mate() || '',
      l = WALKS.filter((k) => skill[m]?.[k] >= CUE_FULL),
      k = m + l;
    if (k == key) return;
    key = k;
    $('wcue').innerHTML = l.map((q) => `<button type="button" data-k="${q}">${by[q].n}</button>`).join('');
  };
  $('wcue').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) wk.cue(b.dataset.k);
  };
  G.fn.push(() => wk.cues());
  wk.cues();
  G.fn.push(() => {
    crew();
    paint();
  });
  crew();
  home();
  say('시작을 누르고, 해내는 순간 딸깍!');
  paint();
  return { skill, go, state: () => rep, v };
}
