// Our house: five types on any of the three lots, each extended step by step, in the player's colours, with the furniture where the player puts it.
// Looking is free; moving in and extending cost coins. The first house, chosen on the setup pages, is free.
const FLAT = { levels: [[-9, 99, 0]] };
// how tall a house is
const hiOf = (h) =>
  h.t.tower
    ? h.t.tower.fl * 2.9 + 2.6
    : Math.max(...h.vols.map((v) => ((v[6] || 0) + (v[7] || 1)) * 2.9 + (v[5] || 1.2)));
// one house alone on a bit of its region's ground
function houseScene(W, r, id, n) {
  const h = Plan.home(W, r, id, n),
    k = new Kit(),
    S = new T.Scene(),
    b = W.regions[r].buildings.find((b) => b.id == 'home');
  k.box(
    -1.5,
    -0.4,
    -1.5,
    16,
    0.4,
    14.5,
    'dirt:#8a6a4a',
    { city: 'tile:#c9c2b2', sea: 'dirt:#dcc9a0', hill: 'grass:#86ad57' }[r],
  );
  homeOn(k, W, { ...b, x: 0, z: 0 }, FLAT, h);
  S.add(k.done());
  S.userData.hi = hiOf(h);
  return S;
}
function houseView(view, cv, o = {}) {
  const v = view(cv, new T.Scene(), {
    air: 1,
    px: 1.5,
    rad: 17,
    sm: 2048,
    fit: (c) => Math.min(c.width / 22.5, c.height / ((v.scene.userData.hi || 6) * 0.87 + 11.4)) / 1.5,
    ...o,
  });
  v.show = (S) => {
    v.scene.traverse((m) => m.geometry?.dispose());
    v.scene = S;
    v.t = [6.5, S.userData.hi * 0.42 - 0.35, 5.75];
    v.need = true;
  };
  return v;
}
// a room seen from above at an angle; show(scene) puts another one in the same picture
function roomView(view, cv, tick) {
  const v = view(
    cv,
    new T.Scene(),
    {
      px: 1.5,
      rad: 13,
      sm: 2048,
      minTh: 0.1,
      fit: (c) => {
        const u = v.scene.userData;
        return Math.min(c.width / ((u.w + u.d) * 0.7071 + 0.9), c.height / ((u.w + u.d) * 0.3536 + 3.5)) / 1.5;
      },
    },
    (t) => {
      v.scene.userData.dog?.tick(t);
      tick?.(t);
    },
  );
  v.show = (S) => {
    const u = S.userData;
    v.scene = S;
    v.t = [u.w / 2, 0.85, u.d / 2];
    v.need = true;
  };
  return v;
}
const dabs = (k, name, cur) =>
  `<div role="group" aria-label="${name}"><h3>${name}</h3><div class="seg"><button type="button" data-k="${k}" data-c="" aria-pressed="${!cur}">기본</button>${HUES[k].map((c, i) => `<button type="button" class="dab" data-k="${k}" data-c="${c}" aria-pressed="${c == cur}" aria-label="${name} ${i + 1}" style="--c:${c}"></button>`).join('')}</div></div>`;
const tintBy = (el, r, fn) =>
  (el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { k, c } = b.dataset;
    if (c) G.tint[r()][k] = c;
    else delete G.tint[r()][k];
    fn();
    el.querySelector(`[data-k=${k}][data-c="${c}"]`).focus({ preventScroll: true });
  });
const KEEP = 'ongine-room';
function homes(W, { $, view, seg, plan, roomOf, fresh, moved }) {
  const ids = [...new Set(W.homes.flatMap((h) => h.steps.flatMap((s) => s[2].map((f) => f[0]))))];
  try {
    const d = JSON.parse(localStorage[KEEP]);
    for (const id of ids)
      for (const s in d[id] || {})
        if (+s >= 1 && +s <= (W.interiors[id].stages || 1))
          (W.interiors[id].own ||= {})[s] = Plan.tidy(W, id, +s, d[id][s]);
  } catch {}
  const keep = () => {
    try {
      localStorage[KEEP] = JSON.stringify(
        Object.fromEntries(ids.filter((id) => W.interiors[id].own).map((id) => [id, W.interiors[id].own])),
      );
    } catch {}
  };
  let r = G.who?.region || 'hill',
    t = W.homes.find((h) => h.id == G.home[r]) || W.homes[0],
    n = G.built[t.id] ?? 0,
    f = 0,
    edit = false,
    sel = -1,
    drag = null;
  const cv = $('hin'),
    out = houseView(view, $('hout'));
  const ro = roomView(view, cv);
  const floorOf = () => Plan.home(W, r, t.id, n).floors[f],
    int = () => {
      const [id, s] = floorOf();
      return Plan.stage(W.interiors[id], s);
    },
    mine = () => G.built[t.id] === n;
  const act = () => {
    const own = G.built[t.id],
      here = G.home[r] == t.id,
      p = t.steps[n][1],
      buy = own == null ? n == 0 : n == own + 1,
      go = own != null && !here && n <= own;
    $('hact').innerHTML =
      buy || go
        ? `<button type="button" data-a="${go ? 'go' : 'buy'}"${buy && G.coin < p ? ' disabled' : ''}>${go ? '여기에 이 집 세우기' : `${p}코인에 ${n ? '증축하기' : '짓기'}`}</button>${buy && G.coin < p ? `<span>${p - G.coin}코인 모자라요. 이웃 일을 도우면 벌 수 있어요.</span><button type="button" data-a="work">일하러 가기</button>` : ''}`
        : `<span>${own == null || n > own ? '앞 단계부터 지어야 해요.' : n == own ? '지금 사는 집이에요.' : '벌써 지었어요.'}</span>`;
    $('hcoin').textContent = G.coin;
    $('hdeco').hidden = !mine();
    $('hdecono').hidden = mine();
  };
  let due = true;
  const floor = () => {
    if (G.at != 'home') return;
    const key = floorOf().join('-');
    ro.show(roomOf(key));
    plan(key, 'hplan');
    mark();
    tools();
  };
  const show = () => {
    const h = Plan.home(W, r, t.id, n);
    f = 0;
    sel = -1;
    due = G.at != 'home';
    if (due) return;
    out.show(houseScene(W, r, t.id, n));
    $('hnote').textContent = h.note;
    $('htint').innerHTML =
      dabs('wall', '벽 색', G.tint[r].wall) + (t.roof ? dabs('roof', '지붕 색', G.tint[r].roof) : '');
    seg(
      'hfloor',
      h.floors.map((_, i) => [i, i + 1 + '층']),
      0,
      (k) => {
        f = +k;
        sel = -1;
        floor();
      },
    );
    $('hfloor').hidden = !h.floors[1];
    act();
    if (!mine()) edit = false;
    floor();
  };
  const steps = () => {
      seg(
        'hstep',
        t.steps.map((s, i) => [i, `${i + 1}. ${s[0]}`]),
        n,
        (k) => {
          n = +k;
          show();
        },
      );
      show();
    },
    types = () =>
      seg(
        'htype',
        W.homes.map((h) => [h.id, h.name]),
        t.id,
        (k) => {
          t = W.homes.find((h) => h.id == k);
          n = G.built[k] ?? 0;
          steps();
        },
      );
  const at = (k) => {
    r = k;
    t = W.homes.find((h) => h.id == G.home[r]) || W.homes[0];
    n = G.built[t.id] ?? 0;
    seg(
      'hreg',
      Plan.towns(W).map(([k, q]) => [k, q.name]),
      r,
      at,
    );
    types();
    steps();
  };
  tintBy(
    $('htint'),
    () => r,
    () => {
      out.show(houseScene(W, r, t.id, n));
      $('htint').innerHTML =
        dabs('wall', '벽 색', G.tint[r].wall) + (t.roof ? dabs('roof', '지붕 색', G.tint[r].roof) : '');
      G.change();
      moved(r);
    },
  );
  $('hact').onclick = (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a) return;
    if (a == 'work') return G.work();
    if (a == 'buy') {
      const p = t.steps[n][1];
      if (G.coin < p) return;
      G.coin -= p;
      G.built[t.id] = n;
      if (n) {
        const was = Object.fromEntries(t.steps[n - 1][2]);
        for (const [id, s] of t.steps[n][2]) if (was[id]) Plan.carry(W, id, was[id], s);
        for (const [id, s] of t.steps[n][2]) fresh(id + '-' + s);
        keep();
      }
    }
    G.home[r] = t.id;
    G.change();
    moved(r);
    act();
    floor();
  };
  // the frame on the floor: the piece in hand, orange where it may stand and grey-blue where it may not
  const frame = new T.Group(),
    ok = new T.MeshBasicMaterial({ color: '#ee7a2a', depthTest: false }),
    no = new T.MeshBasicMaterial({ color: '#5f86b5', depthTest: false }),
    bars = [0, 1, 2, 3].map(() => {
      const m = new T.Mesh(new T.BoxGeometry(1, 0.06, 1), ok);
      m.renderOrder = 9;
      frame.add(m);
      return m;
    });
  const mark = (it = int().items[sel]) => {
    frame.removeFromParent();
    if (!edit || !it) return void (ro.need = true);
    const L = int().items,
      [x, z, w, d] = Plan.foot(W.catalog, it),
      good = Plan.fits(
        W.catalog,
        int(),
        it,
        L.filter((_, i) => i != sel),
      ),
      b = 0.09;
    [
      [x, z, w, b],
      [x, z + d - b, w, b],
      [x, z, b, d],
      [x + w - b, z, b, d],
    ].forEach(([a, c, e, g], i) => {
      bars[i].position.set(a + e / 2, 0.07, c + g / 2);
      bars[i].scale.set(e, 1, g);
      bars[i].material = good ? ok : no;
    });
    ro.scene.add(frame);
    ro.need = true;
    return good;
  };
  const write = (L) => {
      const [id, s] = floorOf();
      (W.interiors[id].own ||= {})[s] = L;
      keep();
      fresh(id + '-' + s);
      floor();
      SND.fx('place', { v: 0.6 });
    },
    put = (i, it) => {
      const L = [...int().items];
      L[i] = it;
      write(L);
    },
    tell_ = (x) => ($('hsay').textContent = x),
    label = (i) => W.catalog[i[0]][2];
  // indoors everything used in the homes can be had, as many as fit
  const SORTS = [...new Set(ids.flatMap((id) => W.interiors[id].items.map((i) => i[0])))]
    .filter((k) => !Plan.FIXED.includes(k))
    .sort((a, b) => W.catalog[a][2].localeCompare(W.catalog[b][2], 'ko'));
  $('hadd').innerHTML =
    '<option value="">가구 더 놓기</option>' +
    SORTS.map((k) => `<option value="${k}">${W.catalog[k][2]}</option>`).join('');
  const tools = () => {
    const L = int().items;
    $('hedit').textContent = edit ? '다 꾸몄어요' : '가구 옮기기';
    $('hedit').setAttribute('aria-pressed', edit);
    $('htools').hidden = !edit;
    cv.classList.toggle('edit', edit);
    if (!edit) return;
    $('hitem').innerHTML =
      '<option value="-1">가구 고르기</option>' +
      L.map((i, j) =>
        Plan.FIXED.includes(i[0]) ? '' : `<option value="${j}"${j == sel ? ' selected' : ''}>${label(i)}</option>`,
      ).join('');
    $('hturn').disabled = $('hoff').disabled = sel < 0;
  };
  const choose = (i) => {
    sel = i;
    mark();
    tools();
    if (i >= 0) tell_(`${label(int().items[i])} 골랐어요. 끌어서 옮기세요.`);
  };
  // the nearest free place around a wish, up to a metre away
  const nudge = (it, i) => {
    const L = int().items.filter((_, j) => j != i);
    let best = null,
      bd = 9;
    for (let a = -1; a <= 1; a += 0.5)
      for (let b = -1; b <= 1; b += 0.5) {
        const q = [it[0], it[1] + a, it[2] + b, it[3]],
          e = Math.hypot(a, b);
        if (e < bd && q[1] >= 0 && q[2] >= 0 && Plan.fits(W.catalog, int(), q, L)) {
          bd = e;
          best = q;
        }
      }
    return best;
  };
  const shift = (dx, dz) => {
    const it = int().items[sel];
    if (!it) return;
    const q = [it[0], it[1] + dx, it[2] + dz, it[3]];
    if (
      Plan.fits(
        W.catalog,
        int(),
        q,
        int().items.filter((_, j) => j != sel),
      )
    )
      put(sel, q);
    else tell_('거긴 자리가 안 나요.');
  };
  $('hedit').onclick = () => {
    edit = !edit;
    sel = -1;
    tell_(edit ? '가구를 끌어서 옮기세요. 문 앞은 막으면 안 돼요.' : '');
    mark();
    tools();
    if (!edit) moved(r);
  };
  $('hitem').onchange = (e) => choose(+e.target.value);
  $('hturn').onclick = () => {
    const it = int().items[sel],
      q = nudge([it[0], it[1], it[2], (it[3] + 1) % 4], sel);
    if (q) {
      put(sel, q);
      tell_('돌렸어요.');
    } else tell_('돌리기엔 좁아요. 넓은 데로 옮긴 다음 돌려 주세요.');
  };
  $('hoff').onclick = () => {
    const L = [...int().items],
      [it] = L.splice(sel, 1);
    sel = -1;
    write(L);
    tell_(`${jo(label(it), '을', '를')} 넣어 뒀어요. ‘가구 더 놓기’에서 다시 꺼내요.`);
  };
  $('hbase').onclick = () => {
    const [id, s] = floorOf();
    if (W.interiors[id].own) delete W.interiors[id].own[s];
    sel = -1;
    keep();
    fresh(id + '-' + s);
    floor();
    tell_('처음 배치로 돌려놨어요.');
  };
  $('hadd').onchange = (e) => {
    const k = e.target.value;
    e.target.value = '';
    if (!k) return;
    const q = Plan.spot(W.catalog, int(), k);
    if (!q) return tell_(`${jo(W.catalog[k][2], '을', '를')} 놓을 자리가 없어요. 다른 가구부터 옮겨 주세요.`);
    const L = [...int().items, q];
    sel = L.length - 1;
    write(L);
    tell_(`${jo(W.catalog[k][2], '을', '를')} 놓았어요. 끌어서 옮기세요.`);
  };
  const ray = new T.Raycaster(),
    xy = (e) => {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top, b];
    };
  const pick = (e) => {
    const [X, Y, b] = xy(e);
    ray.setFromCamera(new T.Vector2((X / b.width) * 2 - 1, 1 - (Y / b.height) * 2), ro.cam);
    const h = ray.intersectObject(ro.scene, true).find((h) => h.object.parent != frame);
    if (!h) return -1;
    const p = h.point.addScaledVector(ray.ray.direction, 0.06);
    let best = -1;
    int().items.forEach((it, i) => {
      if (Plan.FIXED.includes(it[0])) return;
      const [x, z, w, d] = Plan.foot(W.catalog, it),
        soft = W.catalog[it[0]][3] === 0;
      if (p.x > x - 0.06 && p.x < x + w + 0.06 && p.z > z - 0.06 && p.z < z + d + 0.06 && (!soft || best < 0)) best = i;
    });
    return best;
  };
  const spot = (e) => {
    const [X, Y] = xy(e);
    return ro.ground(X, Y, 0.05);
  };
  cv.onpointerdown = (e) => {
    if (!edit || e.button) return;
    const i = pick(e),
      [x, z] = spot(e);
    if (i < 0) {
      if (sel >= 0) {
        const it = int().items[sel],
          [, , w, d] = Plan.foot(W.catalog, it),
          q = nudge(
            [it[0], Math.max(0, Math.round((x - w / 2) * 2) / 2), Math.max(0, Math.round((z - d / 2) * 2) / 2), it[3]],
            sel,
          );
        if (q) put(sel, q);
        else tell_('거긴 자리가 안 나요.');
      }
      return;
    }
    choose(i);
    const it = int().items[i];
    drag = { i, it, x: x - it[1], z: z - it[2], to: null };
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    if (!drag) return;
    const [x, z] = spot(e),
      q = [
        drag.it[0],
        Math.max(0, Math.round((x - drag.x) * 2) / 2),
        Math.max(0, Math.round((z - drag.z) * 2) / 2),
        drag.it[3],
      ];
    drag.to = q + '' == drag.it + '' ? null : q;
    drag.ok = mark(q);
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    if (!drag) return;
    const g = drag;
    drag = null;
    if (!g.to) return;
    if (g.ok && e.type == 'pointerup') put(g.i, g.to);
    else {
      mark();
      tell_('거긴 자리가 안 나요.');
    }
  };
  cv.onkeydown = (e) => {
    const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key];
    if (!edit || sel < 0 || !d) return;
    e.preventDefault();
    shift(...d);
  };
  G.fn.push(act);
  at(r);
  return {
    at,
    floor,
    open: () => (due ? show() : floor()),
    ro,
    choose,
    state: () => ({ r, t, n, f, edit, sel, items: int().items }),
  };
}
