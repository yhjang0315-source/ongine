// Things the player makes: their own character, and drawn goods (a dog's cloth, the cushions at home, the dog house roof).
// The choices and their checks live in state.js; everything is kept in this browser only.
const bodies = [];
// the player's figure in one scene; rebuilt in place when the look changes
function player(o) {
  const a = {
    root: new T.Group(),
    gait: 0,
    make() {
      if (this.p) {
        this.root.remove(this.p.root);
        this.p.root.traverse((m) => m.geometry?.dispose());
      }
      this.p = person({ ...G.me, s: G.who?.age < 13 ? 0.86 : 1, ...o });
      this.p.root.traverse((m) => (m.userData.walker = 1));
      this.root.add(this.p.root);
    },
    tick(t) {
      this.p.gait = this.gait;
      this.p.tick(t);
    },
  };
  a.make();
  bodies.push(a);
  return a;
}
// a round of grass to stand on
const lawn = () => {
  const k = new Kit();
  for (let i = 0; i < 9; i++)
    k.box(
      -0.72 + 0.05 * Math.abs(i - 4) ** 1.4,
      -0.08,
      -0.68 + i * 0.16,
      1.44 - 0.1 * Math.abs(i - 4) ** 1.4,
      0.08,
      0.16,
      'grass:#86ad57',
    );
  return k.done();
};
const spinBy = (cv, root, v) => {
  let p = null;
  cv.style.cursor = 'grab';
  cv.onpointerdown = (e) => {
    p = e.clientX;
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointerup = cv.onpointercancel = () => (p = null);
  cv.onpointermove = (e) => {
    if (p == null) return;
    root().rotation.y += (e.clientX - p) * 0.012;
    p = e.clientX;
    v.need = true;
  };
};
function makeMe({ $, view, seg }) {
  const S = new T.Scene(),
    a = player({ dry: 1 });
  a.root.rotation.y = 0.8;
  S.add(a.root, lawn());
  const v = view(
    $('mec'),
    S,
    {
      px: 1.5,
      rad: 1.6,
      sm: 1024,
      minTh: 0.04,
      pitch: 14,
      t: [0, 0.62, 0],
      fit: (c) => Math.min(c.width / 1.7, c.height / 1.75) / 1.5,
    },
    (t) => a.tick(t),
  );
  spinBy(v.cv, () => a.root, v);
  const ROW = [
    ['skin', '피부'],
    ['hs', '머리 모양'],
    ['hair', '머리 색'],
    ['eye', '눈 색'],
    ['top', '윗옷 색'],
    ['bot', '아래옷'],
    ['ov', '아래옷 색'],
    ['boot', '신발 색'],
    ['hat', '머리 위'],
    ['hatc', '머리 위 색'],
    ['glass', '안경'],
  ];
  const paint = () => {
    $('merows').innerHTML = ROW.filter(([k]) => k != 'hatc' || G.me.hat)
      .map(
        ([k, n]) =>
          `<div role="group" aria-label="${n}"><h3>${n}</h3><div class="seg" data-r="${k}">${ME_SET[k]
            .map((o, i) => {
              const [id, t] = Array.isArray(o) ? o : [o],
                on = G.me[k] == id;
              return t
                ? `<button type="button" data-i="${i}" aria-pressed="${on}">${t}</button>`
                : `<button type="button" class="dab" data-i="${i}" aria-pressed="${on}" aria-label="${n} ${i + 1}" style="--c:${id}"></button>`;
            })
            .join('')}</div></div>`,
      )
      .join('');
  };
  const set = (m) => {
    G.me = cleanMe(m);
    try {
      localStorage['ongine-me'] = JSON.stringify(G.me);
    } catch {}
    bodies.forEach((b) => b.make());
    paint();
    G.change();
  };
  $('merows').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.parentNode.dataset.r,
      i = +b.dataset.i,
      o = ME_SET[k][i];
    set({ ...G.me, [k]: Array.isArray(o) ? o[0] : o });
    $('merows').querySelector(`[data-r=${k}]`).children[i].focus({ preventScroll: true });
  };
  $('merand').onclick = () =>
    set(
      Object.fromEntries(
        Object.entries(ME_SET).map(([k, l]) => {
          const o = l[(Math.random() * l.length) | 0];
          return [k, Array.isArray(o) ? o[0] : o];
        }),
      ),
    );
  $('mebase').onclick = () => set();
  paint();
}
// The drawing table: 16x16 dots. Every stroke is used at once by whatever it is drawn on.
function craftRoom(W, { $, view, seg, again }) {
  const THING = {
    cloth: ['강아지 옷', '산책, 마당, 돌보기에서 다 입고 나와요. 그림 윗변이 등줄기예요.'],
    bed: ['방석', '우리 집 방석이 전부 이 무늬가 돼요.'],
    roof: ['강아지 집 지붕', '마당과 집 안의 강아지 집 지붕이에요.'],
    tent: ['동물 텐트', '집에 놓은 텐트 천이 이 무늬가 돼요.'],
    mat: ['놀이 매트', '놀이 매트 한 칸 한 칸에 이 그림이 들어가요.'],
    tray: ['밥그릇 받침', '밥그릇 밑에 까는 받침이에요.'],
    tunnel: ['놀이 터널', '터널 겉천이에요. 옆에서 보면 잘 보여요.'],
  };
  // the piece of furniture each drawing goes on, how close the camera stands and how high it looks
  const PIECE = { bed: 'dogbed', tent: 'tent', mat: 'mat', tray: 'bowls', tunnel: 'tunnel' },
    FITS = { cloth: 1.75, bed: 1.5, roof: 3.2, tent: 2.6, mat: 2.9, tray: 1.4, tunnel: 3.4 },
    HIGH = { cloth: 0.27, bed: 0.1, roof: 0.9, tent: 0.7, mat: 0.1, tray: 0.1, tunnel: 0.4 },
    piece = (t) => () => {
      const q = new Kit(),
        [w, d] = W.catalog[t];
      q.own = true;
      furnish(q, W.catalog, [t, -w / 2, -d / 2, 0]);
      return [{ root: q.done() }, lawn()];
    };
  let k = 'cloth',
    c = '2',
    tool = 'pen',
    mirror = false,
    past = [],
    cur = [7, 7],
    down = false,
    tm = 0;
  const cv = $('grid'),
    g = cv.getContext('2d'),
    now = () => G.craft[k] || BLANK,
    U = 24;
  cv.width = cv.height = 16 * U;
  const FIT = { age: 3, weight: 100, clean: 90, energy: 85, health: 95, bond: 0, wear: 'mine' },
    rooms = {
      cloth: () => {
        const d = dog(who(), 'stand', FIT);
        d.root.rotation.y = 1.95;
        return [d, lawn()];
      },
      ...Object.fromEntries(Object.entries(PIECE).map(([t, p]) => [t, piece(p)])),
      roof: () => {
        const q = new Kit();
        q.box(-0.75, 0, -0.7, 1.5, 0.95, 1.4, 'plank:#d98a5b');
        q.gable(-0.75, 0.95, -0.7, 1.5, 1.4, 'z', 0.65, 'mine:roof:roof:#b8452d', 'plank:#d98a5b', 0.2);
        q.box(-0.35, 0, 0.7, 0.7, 0.75, 0.04, 'plain:#3a2a28');
        return [{ root: q.done() }];
      },
    };
  const who = () => $('craftfor').querySelector('[aria-pressed=true]')?.dataset.k || W.dogs[0].id;
  let o = null;
  const S = new T.Scene(),
    v = view(
      $('craftc'),
      S,
      {
        px: 1.5,
        rad: 2.4,
        sm: 1024,
        minTh: 0.04,
        pitch: 30,
        fit: (c) => Math.min(c.width, c.height) / FITS[k] / 1.5,
      },
      (t) => o?.tick?.(t),
    );
  spinBy(v.cv, () => o.root, v);
  const stage = () => {
    const y = o?.k == k ? o.root.rotation.y : null;
    S.clear();
    const [a, ...rest] = rooms[k]();
    o = a;
    o.k = k;
    if (y != null) o.root.rotation.y = y;
    S.add(a.root, ...rest);
    v.t = [0, HIGH[k], 0];
    v.need = true;
  };
  const draw = () => {
    const s = now();
    for (let i = 0; i < 256; i++) {
      g.fillStyle = dotOf(s, i % 16, (i / 16) | 0);
      g.fillRect((i % 16) * U, ((i / 16) | 0) * U, U, U);
    }
    g.fillStyle = 'rgb(58 44 42/.16)';
    for (let i = 1; i < 16; i++) {
      g.fillRect(i * U, 0, 1, 16 * U);
      g.fillRect(0, i * U, 16 * U, 1);
    }
    g.fillStyle = 'rgb(58 44 42/.5)';
    g.fillRect(8 * U, 0, 1, 16 * U);
    g.fillRect(0, 8 * U, 16 * U, 1);
    if (document.activeElement == cv) {
      g.strokeStyle = '#fff';
      g.lineWidth = 5;
      g.strokeRect(cur[0] * U + 2, cur[1] * U + 2, U - 4, U - 4);
      g.strokeStyle = '#17302c';
      g.lineWidth = 2;
      g.strokeRect(cur[0] * U + 2, cur[1] * U + 2, U - 4, U - 4);
    }
    $('undo').disabled = !past.length;
    $('craftoff').disabled = !G.craft[k];
  };
  // the dog is rebuilt after the stroke, not for every dot
  const put = (s) => {
    if (s == now() && G.craft[k]) return;
    G.draw(k, s);
    draw();
    if (k != 'cloth') redraw();
    v.need = true;
    clearTimeout(tm);
    tm = setTimeout(() => {
      if (k == 'cloth') stage();
      G.change();
    }, 180);
  };
  const keep = () => {
      past.push([k, G.craft[k]]);
      if (past.length > 40) past.shift();
    },
    dab = (x, y) => {
      let s = now();
      for (const i of mirror ? [x, 15 - x] : [x])
        s = tool == 'fill' ? fillDots(s, i, y, c) : s.slice(0, y * 16 + i) + c + s.slice(y * 16 + i + 1);
      put(s);
    };
  const at = (e) => {
    const b = cv.getBoundingClientRect();
    return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height].map((q) =>
      Math.max(0, Math.min(15, (q * 16) | 0)),
    );
  };
  cv.onpointerdown = (e) => {
    if (e.button) return;
    cv.setPointerCapture(e.pointerId);
    keep();
    down = true;
    cur = at(e);
    dab(...cur);
  };
  cv.onpointermove = (e) => {
    if (!down || tool == 'fill') return;
    const n = at(e),
      m = Math.max(1, Math.abs(n[0] - cur[0]), Math.abs(n[1] - cur[1])),
      f = cur;
    for (let i = 1; i <= m; i++)
      dab(Math.round(f[0] + ((n[0] - f[0]) * i) / m), Math.round(f[1] + ((n[1] - f[1]) * i) / m));
    cur = n;
  };
  cv.onpointerup = cv.onpointercancel = () => (down = false);
  cv.onfocus = cv.onblur = draw;
  cv.onkeydown = (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) {
      cur = cur.map((q, i) => Math.max(0, Math.min(15, q + d[i])));
      draw();
      $('cursay').textContent = `가로 ${cur[0] + 1}, 세로 ${cur[1] + 1}`;
    } else if (e.key == ' ' || e.key == 'Enter') {
      keep();
      dab(...cur);
    } else if (e.key == 'z' && (e.ctrlKey || e.metaKey)) undo();
    else return;
    e.preventDefault();
  };
  const undo = () => {
    const p = past.pop();
    if (!p) return;
    if (p[0] != k) pickThing(p[0]);
    G.draw(p[0], p[1]);
    redraw();
    stage();
    draw();
    G.change();
  };
  $('undo').onclick = undo;
  const pickThing = (t) => {
    k = t;
    for (const b of $('thing').children) b.setAttribute('aria-pressed', b.dataset.k == t);
    $('thingsay').textContent = THING[t][1];
    $('craftoff').textContent = t == 'cloth' ? '다 지우기' : '원래 모습으로';
    $('wearing').hidden = t != 'cloth';
    stage();
    draw();
  };
  seg(
    'thing',
    Object.entries(THING).map(([t, [n]]) => [t, n]),
    k,
    pickThing,
  );
  seg(
    'tool',
    [
      ['pen', '붓'],
      ['fill', '채우기'],
    ],
    tool,
    (t) => (tool = t),
  );
  $('mirror').onclick = () => {
    mirror = !mirror;
    $('mirror').setAttribute('aria-pressed', mirror);
  };
  $('paints').innerHTML = PAINT.map(
    (p, i) =>
      `<button type="button" class="dab" data-k="${i.toString(16)}" aria-pressed="${i.toString(16) == c}" aria-label="물감 ${i + 1}" style="--c:${p}"></button>`,
  ).join('');
  $('paints').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    c = b.dataset.k;
    for (const x of $('paints').children) x.setAttribute('aria-pressed', x == b);
  };
  $('starts').innerHTML = Object.entries(STARTS)
    .map(([t, [n]]) => `<button type="button" data-k="${t}">${n}</button>`)
    .join('');
  $('starts').onclick = (e) => {
    const t = e.target.closest('button')?.dataset.k;
    if (!t) return;
    keep();
    const bg = c == '0' ? '9' : '0';
    put(t == 'plain' ? c.repeat(256) : startDots(t, c, bg));
  };
  $('craftoff').onclick = () => {
    keep();
    G.draw(k, null);
    redraw();
    stage();
    draw();
    G.change();
  };
  const worn = () => {
    $('wearall').innerHTML = G.dogs()
      .map((d) => {
        const on = G.st[d.id].wear == 'mine',
          fits = G.read(d.id).fits;
        return `<button type="button" data-k="${d.id}" aria-pressed="${on}"${fits || on ? '' : ' disabled'}>${d.name}${on ? ' 벗기기' : '에게 입히기'}</button>`;
      })
      .join('');
  };
  $('wearall').onclick = (e) => {
    const id = e.target.closest('button')?.dataset.k;
    if (!id) return;
    const s = G.st[id];
    s.wear = s.wear == 'mine' ? null : 'mine';
    G.change();
    again();
    $('wearall').querySelector(`[data-k=${id}]`).focus({ preventScroll: true });
  };
  // nobody at home yet: the shelter dogs stand in as models
  const crew = () => {
    if (crew.k == G.kin + '') return;
    crew.k = G.kin + '';
    const L = G.kin.length ? G.dogs() : W.dogs,
      was = who();
    seg(
      'craftfor',
      L.map((d) => [d.id, `<span data-who="${d.id}">${d.name}</span>`]),
      L.some((d) => d.id == was) ? was : L[0].id,
      stage,
    );
    if (o?.k == 'cloth') stage();
  };
  crew();
  G.fn.push(() => {
    crew();
    worn();
  });
  worn();
  pickThing(k);
}
