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
  const kind = (it) => Plan.kind(W.catalog, it),
    // everything but piece i and the things standing on it, which move along
    rest = (i) => {
      const L = int().items,
        on = L[i] ? Plan.riders(W.catalog, L, L[i]) : [];
      return L.filter((o, j) => j != i && !on.includes(o));
    },
    fits = (it, i) => it[1] >= 0 && it[2] >= 0 && Plan.fits(W.catalog, int(), it, rest(i));
  const mark = (it = int().items[sel]) => {
    frame.removeFromParent();
    if (!edit || !it) return void (ro.need = true);
    const [x, z, w, d] = Plan.foot(W.catalog, it),
      good = fits(it, sel),
      b = 0.09;
    frame.position.y = kind(it) === 1 ? (W.catalog[it[0]][4] ? 2.4 : 1.25) : Plan.lift(W.catalog, rest(sel), it);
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
      const L = [...int().items],
        was = Plan.foot(W.catalog, L[i]),
        now = Plan.foot(W.catalog, it),
        t = (it[3] - L[i][3] + 4) % 4;
      for (const o of Plan.riders(W.catalog, L, L[i])) {
        const f = Plan.foot(W.catalog, o),
          [a, b] = Plan.spin(t, was[2], was[3], [f[0] - was[0], f[1] - was[1], f[2], f[3]]);
        L[L.indexOf(o)] = [o[0], now[0] + a, now[1] + b, (o[3] + t) % 4];
      }
      L[i] = it;
      write(L);
    },
    tell_ = (x) => ($('hsay').textContent = x),
    label = (i) => W.catalog[i[0]][2];
  // everything here can be had, as many as fit
  $('hadd').innerHTML =
    '<option value="">가구 더 놓기</option>' +
    W.decor
      .map(
        ([n, l]) =>
          `<optgroup label="${n}">${l.map((k) => `<option value="${k}">${W.catalog[k][2]}</option>`).join('')}</optgroup>`,
      )
      .join('');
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
  const HOW = {
    1: '벽을 따라 끌면 움직여요. 돌리기를 누르면 옆 벽으로 가요.',
    2: '탁자나 선반 위로 끌면 올라가요.',
  };
  const choose = (i) => {
    sel = i;
    mark();
    tools();
    if (i < 0) return;
    const it = int().items[i];
    tell_(`${label(it)} 골랐어요. ${HOW[kind(it)] || '끌어서 옮기세요.'}`);
  };
  const hang = (q) => (kind(q) === 1 ? Plan.hang(W.catalog, int(), q) : q);
  // the nearest free place around a wish, up to a metre away
  const nudge = (it, i) => {
    let best = null,
      bd = 9;
    for (let a = -1; a <= 1; a += 0.5)
      for (let b = -1; b <= 1; b += 0.5) {
        const q = hang([it[0], it[1] + a, it[2] + b, it[3]]),
          e = Math.hypot(a, b);
        if (e < bd && fits(q, i)) {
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
    if (fits(q, sel)) put(sel, q);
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
      wall = kind(it) === 1,
      q = wall
        ? Plan.spot(W.catalog, { ...int(), items: rest(sel) }, it[0], [1 - it[3]])
        : nudge([it[0], it[1], it[2], (it[3] + 1) % 4], sel);
    if (q) {
      put(sel, q);
      tell_(wall ? '옆 벽에 걸었어요.' : '돌렸어요.');
    } else if (wall) tell_('옆 벽에는 걸 자리가 없어요.');
    else tell_('돌리기엔 좁아요. 넓은 데로 옮긴 다음 돌려 주세요.');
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
    const o = jo(W.catalog[k][2], '을', '를'),
      wall = kind([k]) === 1;
    if (!q)
      return tell_(
        wall
          ? `${o} 걸 자리가 없어요. 벽에 걸린 것부터 옮겨 주세요.`
          : `${o} 놓을 자리가 없어요. 다른 가구부터 옮겨 주세요.`,
      );
    const L = [...int().items, q];
    sel = L.length - 1;
    write(L);
    const how = HOW[kind(q)] || '끌어서 옮기세요.';
    tell_(wall ? `${o} 걸었어요. ${how}` : `${o} 놓았어요. ${how}`);
  };
  const ray = new T.Raycaster(),
    xy = (e) => {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top, b];
    };
  // the point of the room under the pointer, just inside what is seen there
  const touch = (e) => {
    const [X, Y, b] = xy(e);
    ray.setFromCamera(new T.Vector2((X / b.width) * 2 - 1, 1 - (Y / b.height) * 2), ro.cam);
    const h = ray.intersectObject(ro.scene, true).find((h) => h.object.parent != frame);
    return h && h.point.addScaledVector(ray.ray.direction, 0.06);
  };
  const pick = (p) => {
    if (!p) return -1;
    const L = int().items;
    let best = -1,
      top = 0;
    L.forEach((it, i) => {
      if (Plan.FIXED.includes(it[0])) return;
      const [x, z, w, d] = Plan.foot(W.catalog, it),
        k = kind(it),
        // the wall behind a piece is not the piece
        e = k === 1 ? 0.06 : 0;
      if (p.x < x - e || p.x > x + w + 0.06 || p.z < z - e || p.z > z + d + 0.06) return;
      // a picture is only its thin front, a small thing only what is above the table it stands on, a rug only what nothing covers
      if (k === 1 && (p.y < 1.05 || p.y > 2.35 != !!W.catalog[it[0]][4] || (it[3] ? p.x - x : p.z - z) > 0.32)) return;
      if (k === 2 && p.y < Plan.lift(W.catalog, L, it) - 0.08) return;
      const n = k === 0 ? 1 : k ? 3 : 2;
      if (n >= top) {
        top = n;
        best = i;
      }
    });
    return best;
  };
  const spot = (e) => {
    const [X, Y] = xy(e);
    return ro.ground(X, Y, 0.05);
  };
  cv.onpointerdown = (e) => {
    if (!edit || e.button) return;
    const p = touch(e),
      i = pick(p),
      [x, z] = spot(e);
    if (i < 0) {
      if (sel >= 0) {
        const it = int().items[sel],
          [, , w, d] = Plan.foot(W.catalog, it),
          // a picture goes to the spot of the wall that was tapped
          [a, c] = kind(it) === 1 && p ? [p.x, p.z] : [x, z],
          q = nudge(
            [it[0], Math.max(0, Math.round((a - w / 2) * 2) / 2), Math.max(0, Math.round((c - d / 2) * 2) / 2), it[3]],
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
      q = hang([
        drag.it[0],
        Math.max(0, Math.round((x - drag.x) * 2) / 2),
        Math.max(0, Math.round((z - drag.z) * 2) / 2),
        drag.it[3],
      ]);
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
