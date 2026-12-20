// Life in the yard. The family wanders, pairs up by itself or when asked, and gets used to each other; a villager who has become a friend drops by.
const SORT = { gyul: 'cat', bam: 'cat', chorong: 'bird', mochi: 'rabbit', draco: 'lizard', corn: 'snake' },
  kindOf = (globalThis.kindOf = (id) => SORT[id] || 'dog'),
  // what it really is, where it only follows the ways of another kind: a turtle moves like a lizard
  REAL = {},
  sortOf = (globalThis.sortOf = (id) => REAL[id] || kindOf(id)),
  pairKey = (globalThis.pairKey = (a, b) => 'p:' + [a, b].sort().join('+'));
// hunters and small prey never share a spot, however well they get on: they keep each other company from a distance
const apart = (globalThis.apart = (a, b) => {
  const k = [kindOf(a), kindOf(b)],
    has = (l) => k.some((x) => l.includes(x));
  return has(['snake']) || (has(['bird', 'lizard']) && has(['dog', 'cat']));
});
// which set of lines suits a pair, and which of the two is named first
const mingleKind = (a, b) => {
  const k = [kindOf(a), kindOf(b)];
  return apart(a, b)
    ? 'far'
    : k[0] == 'dog' && k[1] == 'dog'
      ? 'dog'
      : k.includes('rabbit')
        ? 'rabbit'
        : k.includes('cat')
          ? 'cat'
          : 'any';
};
const mingleSay = (globalThis.mingleSay = (M, act, a, b, n, name) => {
  const k = mingleKind(a.id, b.id),
    l = M[act][k];
  if ((k == 'cat' || k == 'rabbit') && kindOf(a.id) != k) [a, b] = [b, a];
  return tell(l[n % l.length], name(a.id), name(b.id));
});
// what an animal does next by itself, from ways.json: p against how lively its kind is now decides between rest and one of its habits
const habitOf = (globalThis.habitOf = (Y, id, up, p, q, sky, mood) => {
  const k = Y[sortOf(id)];
  if (p >= up) return ['', 'lie', '', (p * 10) % 1 < 0.5 ? k.rest : Y.rest[id]];
  const l = [...Y[id], ...(k.do || [])].filter((h) => !h[4] || h[4] == sky || h[4] == mood);
  return l[(q * l.length) | 0];
});
// what two animals do together by themselves: strangers only greet, then lively ones play and calm ones rest
const pastime = (globalThis.pastime = (i, vim, p, q, w = 1) =>
  !i || p < 0.25 ? 'greet' : q < (vim - 1) / 4 ? (w < 0.45 ? 'tussle' : 'play') : i > 1 ? 'rest' : 'greet');
// where each one stands at first in the village yard; elsewhere they are spread over the open ground in front of the house
const HOMEAT = {
  bori: [19.2, 17.4, 0.95],
  dubu: [17.4, 18.3, 0.7],
  meok: [21.4, 15.6, 0.5],
  haru: [20.6, 18.6, 0.85],
  kong: [16, 17.6, 1.1],
  gyul: [19.4, 14.2, 0.8],
  bam: [18.6, 15.9, 0.8],
  chorong: [22.4, 16.6, 0.5],
  mochi: [16.9, 15.4, 0.8],
  draco: [23.2, 15.4, 0.4],
  corn: [22.6, 18.4, 0.6],
};
// Animals living together in one place: they wander, rest, follow their habits, pair up, play and tussle. Z: {here, N, area, T0, S, ready, say, paid, redraw, still}
// A play fight, as dogs and cats really have them: a bow first, then they take turns to pounce, swat and roll over, and nobody wins.
const BOUT = [
  [0, 'bow', 'bow'],
  [1, 'swat', ''],
  [1.5, '', 'swat'],
  [2.1, 'hop', 'roll'],
  [3.4, 'swat', 'swat'],
  [4, '', 'hop'],
];
function herd(X, name, Z) {
  const pay = () => {
    const { a, b, act, mine } = meet,
      k = pairKey(a.id, b.id),
      r = G.link(k, act, PALS);
    meet.paid = 1;
    heard = now;
    Z.paid(
      mingleSay(X.mingle, act, a, b, count++, name) +
        (r.up
          ? ` ${jo(name(a.id), '과', '와')} ${jo(name(b.id), '은', '는')} 이제 ‘${r.name}’${jo(r.name, '이에요', '예요').slice(r.name.length)}!`
          : ''),
      r,
      meet,
    );
    G.change();
  };
  const PACE = { bird: 0.6, lizard: 0.45, snake: 0.35 },
    dust = bits(() => Z.S);
  let meet = null,
    next = 9,
    count = 0,
    heard = 0,
    now = 0;
  const wrestle = (a, b, at, m, t) => {
    const len = (o) => {
        const h = o.body().headY(),
          p = o.o.root.position;
        return Math.hypot(h.x - p.x, h.z - p.z);
      },
      [x, z, h0] = at,
      s = m.t;
    /* as far apart as the two are long, so that noses meet */ m.h ??= Math.max(
      0.16,
      ((len(a) + len(b) + 0.2) / 2) * Math.SQRT1_2,
    );
    const h = h0 + (m.h - h0) * Math.min(1, s / 0.6),
      lunge = (p, q) => Math.max(0, S3(((s - p) / (q - p)) * Math.PI)) * (s > p && s < q ? 1 : 0),
      A = h * (1 - 0.5 * Math.max(lunge(0.9, 1.6), lunge(2, 3.2), lunge(3.3, 4))),
      B = h * (1 - 0.5 * Math.max(lunge(1.4, 2.1), lunge(3.3, 4.1))),
      w = S3(s * 5) * 0.06 * (s > 0.9 ? 1 : 0);
    put(a, x - A + w, z + A + w);
    put(b, x + B + w, z - B + w);
    face(a, b.o.root.position.x, b.o.root.position.z, 0.5);
    face(b, a.o.root.position.x, a.o.root.position.z, 0.5);
    m.n ??= 0;
    while (m.n < BOUT.length && s >= BOUT[m.n][0]) {
      const [, p, q] = BOUT[m.n++];
      if (p) a.body().act(p, t);
      if (q) b.body().act(q, t);
      if (m.n > 1) {
        dust.at(x, Z.N.y(x, z) + 0.06, z, '#cbb28c', 5, 0.9);
        Z.noise?.();
      }
    }
  };
  const ok = (x, z) => Z.area.has(Z.N.I(x, z)),
    route = (a, x, z) => {
      // a fish stays where its bowl stands
      if (G.indoor.has(a.id)) return;
      const s = Z.N.snap(a.o.root.position.x, a.o.root.position.z, Z.N.main),
        t = Z.N.I(x, z),
        f = Z.N.flood(s, t).from,
        c = [];
      for (let i = t; i != s && i >= 0; i = f[i]) c.unshift(Z.N.at(i));
      a.path = c.length ? [...c.slice(0, -1), [x, z]] : [];
      a.late = 0;
    },
    pose = (a, p) => {
      if (a.p != p) a.o.pose((a.p = p));
    };
  const face = (a, x, z, k = 1) => {
    const r = a.o.root,
      e = Math.atan2(x - r.position.x, z - r.position.z) - r.rotation.y;
    r.rotation.y += Math.atan2(S3(e), Math.cos(e)) * k;
  };
  const put = (a, x, z) => a.o.root.position.set(x, Z.N.y(x, z), z);
  const walkOn = (a, dt) => {
    const r = a.o.root.position;
    let s = (PACE[kindOf(a.id)] || 1.15) * (0.55 + 0.15 * G.mind(a.id)[0]) * (a.rush ? 2.8 : meet ? 1.5 : 1) * dt;
    a.late += dt;
    while (a.path.length && s > 0) {
      const [x, z] = a.path[0],
        e = Math.hypot(x - r.x, z - r.z);
      if (e <= s) {
        s -= e;
        r.x = x;
        r.z = z;
        a.path.shift();
      } else {
        face(a, x, z, Math.min(1, dt * 7));
        r.x += ((x - r.x) / e) * s;
        r.z += ((z - r.z) / e) * s;
        s = 0;
      }
    }
    r.y += (Z.N.y(r.x, r.z) - r.y) * Math.min(1, dt * 8);
  };
  // two spots side by side as the camera sees them, near the middle of the pair, with room to run around
  const place = (a, b, act) => {
    const p = a.o.root.position,
      q = b.o.root.position,
      far = apart(a.id, b.id),
      h = ((far ? 2 : act == 'rest' ? 0.95 : 1.25) / 2) * Math.SQRT1_2,
      m = [(p.x + q.x) / 2, (p.z + q.z) / 2],
      others = Z.here()
        .filter((o) => o != a && o != b)
        .map((o) => o.o.root.position);
    let best = null,
      bd = 1e9;
    for (const i of Z.area) {
      const [x, z] = Z.N.at(i);
      if (!ok(x + h, z - h) || !ok(x - h, z + h)) continue;
      const e =
        Math.hypot(x - m[0], z - m[1]) +
        others.reduce((s, o) => s + Math.max(0, 1.5 - Math.hypot(o.x - x, o.z - z)) * 3, 0) +
        ((act == 'play' || act == 'tussle') &&
        !far &&
        ![0, 1, 2, 3, 4, 5, 6, 7].every((k) => ok(x + S3(k * 0.785) * 0.95, z + Math.cos(k * 0.785) * 0.95))
          ? 9
          : 0);
      if (e < bd) {
        bd = e;
        best = [x, z, h];
      }
    }
    return best;
  };
  // where a habit takes it: beside someone it gets on with, to the edge of the yard, or a good way off
  const spot = (a, L, k) => {
    if (!k) return;
    const p = a.o.root.position,
      far = (o, c) => Math.hypot(o.o.root.position.x - c[0], o.o.root.position.z - c[1]),
      c = [...Z.area].map((i) => Z.N.at(i)).filter((c) => L.every((o) => o == a || far(o, c) > 1.2));
    if (k == 'far') {
      const l = c.filter((c) => Math.hypot(c[0] - p.x, c[1] - p.z) > 2.5);
      return l[(Math.random() * l.length) | 0];
    }
    const F = L.filter((o) => o != a && !apart(a.id, o.id)),
      f = F[(Math.random() * F.length) | 0];
    if (k == 'near' && !f) return;
    const r = c
      .map((c) => [k == 'near' ? far(f, c) : -Math.hypot(c[0] - Z.T0[0], c[1] - Z.T0[2]), c])
      .sort((a, b) => a[0] - b[0]);
    return r[(Math.random() * Math.min(5, r.length)) | 0]?.[1];
  };
  // off at a run to a spot across the yard
  const dash = (a) => {
    const c = spot(a, Z.here(), 'far');
    if (c) route(a, ...c);
  };
  const tattle = (a, line) => {
    if (now - heard < 9) return;
    heard = now;
    Z.say?.(tell(line, name(a.id)));
  };
  const start = (a, b, act, mine) => {
    Z.ready?.();
    const at = place(a, b, act);
    if (!at) return;
    if (mine) SND.cry(a.id, 0.35);
    meet = { a, b, act, mine, at, t: 0 };
    const [x, z, h] = at;
    if (Z.still) {
      put(a, x - h, z + h);
      put(b, x + h, z - h);
      face(a, x, z);
      face(b, x, z);
      pay();
      meet = null;
      Z.redraw?.();
      return;
    }
    route(a, x - h, z + h);
    route(b, x + h, z - h);
  };
  const step = (t, dt) => {
    now = t;
    dust.tick(dt);
    const L = Z.here();
    if (meet && (meet.a.hold || meet.b.hold)) meet = null;
    if (!meet) {
      next -= dt;
      if (next < 0 && L.length > 1) {
        next = 12 + Math.random() * 10;
        const U = L.filter((a) => !a.hold && Math.random() < G.lively(a.id) * (0.1 + 0.18 * G.mind(a.id)[1])),
          a = U[(Math.random() * U.length) | 0],
          b = U.filter((o) => o != a)[(Math.random() * (U.length - 1)) | 0];
        if (b) {
          const i = bondOf(G.tieOf(pairKey(a.id, b.id)).bond, PALS).i;
          start(a, b, pastime(i, (G.mind(a.id)[0] + G.mind(b.id)[0]) / 2, Math.random(), Math.random(), Math.random()));
        }
      }
    } else {
      const { a, b, act, at } = meet,
        far = apart(a.id, b.id);
      if ((!a.path.length && !b.path.length) || a.late > 9) {
        if (!meet.t) {
          a.path = [];
          b.path = [];
          for (const o of [a, b]) {
            pose(o, act == 'rest' ? 'lie' : far ? 'sit' : 'stand');
            if ((act != 'play' && act != 'tussle') || far)
              o.body().act(act == 'greet' && o == b && !far ? 'bow' : 'tilt', t);
          }
        }
        meet.t += dt;
        if (act == 'play' && !far && meet.t < 4.4) {
          const th = meet.t * 2.1 + Math.PI * 0.75;
          for (const [o, s] of [
            [a, 0],
            [b, Math.PI],
          ]) {
            const x = at[0] + S3(th + s) * 0.9,
              z = at[1] + Math.cos(th + s) * 0.9;
            if (ok(x, z)) {
              face(o, x, z, 0.6);
              put(o, x, z);
            }
          }
        } else if (act == 'tussle' && !far && meet.t < 4.6) wrestle(a, b, at, meet, t);
        else if (act == 'rest' && !far)
          for (const o of [a, b]) face(o, o.o.root.position.x + 1, o.o.root.position.z + 1, Math.min(1, dt * 5));
        else {
          const p = a.o.root.position,
            q = b.o.root.position;
          face(a, q.x, q.z, Math.min(1, dt * 6));
          face(b, p.x, p.z, Math.min(1, dt * 6));
        }
        if (meet.t > 2 && !meet.paid) pay();
        if (meet.t > 5.2) {
          a.wait = b.wait = act == 'rest' ? 11 : 5;
          if (act == 'play' || (act == 'tussle' && !far))
            for (const o of [a, b]) o.body().act(act == 'play' ? 'hop' : 'shake', t);
          meet = null;
        }
      }
    }
    for (const a of L) {
      if (a.hold) continue;
      const busy = meet && (meet.a == a || meet.b == a),
        run = busy && meet.t && meet.act == 'play' && !apart(meet.a.id, meet.b.id) && meet.t < 4.4;
      if (a.path.length) walkOn(a, dt);
      if (a.rush && !busy && a.path.length < 3) {
        if (a.rush--) dash(a);
        else a.path = [];
      }
      if (busy) a.rush = 0;
      a.body().gait = a.path.length || run ? (a.rush ? 1.35 : kindOf(a.id) == 'dog' || run ? 1 : 0.75) : 0;
      if (a.path.length) pose(a, 'stand');
      if (busy) a.do = null;
      else if (!a.path.length) {
        if (a.do) {
          const [, ps, act, line] = a.do;
          a.do = null;
          pose(a, ps);
          if (act) a.body().act(act, t);
          if (t - heard > 9 && a.said != line) {
            heard = t;
            a.said = line;
            Z.say?.(tell(line, name(a.id)));
          }
        }
        a.wait -= dt;
        if (a.wait < 0) {
          const up = G.lively(a.id);
          const [vim, soc] = G.mind(a.id);
          a.wait = (6 + Math.random() * 12) / (0.4 + 0.6 * up) / (0.4 + 0.2 * vim);
          if (['dog', 'cat', 'rabbit'].includes(kindOf(a.id))) {
            const p = Math.random();
            if (p < 0.03 * vim * up) {
              a.rush = 4;
              dash(a);
              tattle(a, '{이} 갑자기 우다다 뛰기 시작했어요.');
              continue;
            }
            if (p > 0.93) {
              a.body().act('roll', t);
              tattle(a, '{이} 바닥에 등을 대고 이리저리 비벼요.');
              continue;
            }
          }
          if (Math.random() < 0.6) {
            a.do = habitOf(G.ways.yard, a.id, up, Math.random(), Math.random(), AIR.kind, AIR.mood);
            const to = spot(a, L, a.do[0]);
            if (to) route(a, ...to);
            continue;
          }
          const p = a.o.root.position,
            c = [...Z.area].filter((i) => {
              const [x, z] = Z.N.at(i),
                e = Math.hypot(x - p.x, z - p.z);
              return (
                e > 1.2 &&
                e < 4 &&
                L.every((o) => o == a || Math.hypot(o.o.root.position.x - x, o.o.root.position.z - z) > 1.3)
              );
            });
          if (c.length && Math.random() < 0.6 * up)
            route(
              a,
              ...((Math.random() < Math.abs(soc - 3) * 0.35 && spot(a, L, soc > 3 ? 'near' : 'edge')) ||
                Z.N.at(c[(Math.random() * c.length) | 0])),
            );
          else pose(a, Math.random() < up ? ['sit', 'lie', 'stand'][(Math.random() * 3) | 0] : 'lie');
        }
      }
    }
  };
  return {
    step,
    start,
    meet: () => meet,
    drop() {
      meet = null;
    },
  };
}
const MINGLE = [
  ['greet', '인사시키기'],
  ['play', '같이 놀기'],
  ['tussle', '투닥거리기'],
  ['rest', '같이 쉬기'],
];
function yard(W, X, { $, view, scene, wk, cast, guests, still }) {
  const all = G.all,
    name = (id) => all.find((a) => a.id == id).name,
    acts = {},
    say = $('palsay');
  let N = null,
    area = null,
    last = 0,
    sel = [],
    mate = null,
    S = null,
    rid = '',
    T0 = [0, 0, 0];
  const here = () =>
    [
      ...cast.filter(
        (o) => o.root.visible && !(G.at == 'play' && o.id == wk.mate()) /* out on a walk with the player */,
      ),
      ...Object.entries(guests)
        .filter(([, g]) => g.root.visible)
        .map(([id, g]) => (g.id ? g : Object.assign(g, { id }))),
    ].map((o) => (acts[o.id] ||= { id: o.id, o, body: () => o.d || o, path: [], wait: 2 + Math.random() * 8 }));
  // walkable cells of the yard, joined to the spot where the family stands
  const ready = () => {
    if (area) return;
    N = wk.navFor(rid);
    const hill = rid == 'hill',
      b = W.regions[rid].buildings.find((b) => b.id == 'home'),
      dr = Plan.out(Plan.bint(W, b))[0],
      c = hill ? [19, 16] : N.at(N.snap(b.x + dr[1] + 0.5, b.z + dr[2] + 3, N.main)),
      f = N.flood(N.snap(...c, N.main));
    if (!hill) T0 = [c[0], N.y(...c) + 0.5, c[1]];
    area = new Set(
      f.q.filter((i) => {
        const [x, z] = N.at(i);
        return hill ? x > 14 && x < 25 && z > 13 && z < 20 : Math.abs(x - c[0]) < 6 && Math.abs(z - c[1]) < 4;
      }),
    );
  };
  // everyone to their place: called when the yard moves to another region, and for a newcomer
  const seat = (o) => {
    if (rid == 'hill' && HOMEAT[o.id]) {
      const [x, z, r] = HOMEAT[o.id];
      o.root.position.set(x, 2, z);
      o.root.rotation.y = r;
      return;
    }
    ready();
    const l = [...area],
      far = (p) =>
        here().every((a) => a.o == o || Math.hypot(a.o.root.position.x - p[0], a.o.root.position.z - p[1]) > 1.4),
      c = l.map((i) => N.at(i)).filter(far),
      [x, z] = (c.length ? c : l.map((i) => N.at(i)))[(Math.random() * (c.length || l.length)) | 0];
    o.root.position.set(x, N.y(x, z), z);
    o.root.rotation.y = Math.random() * 1.4;
  };
  const join = (o) => {
    o.root.traverse((m) => (m.userData.walker = 1));
    S.add(o.root);
    seat(o);
  };
  const at = (r, again) => {
    if (r == rid && !again) return;
    rid = r;
    S = scene(r);
    area = null;
    H.drop();
    T0 = [19.4, 2.5, 16.4];
    if (r != 'hill') ready();
    for (const a of Object.values(acts)) a.path = [];
    for (const o of [...cast, ...Object.values(guests)]) join(o);
    if (mate) {
      S.add(mate.me.root);
      stand();
    }
    yv.scene = S;
    yv.lamps = S.userData.lamps || [];
    yv.t = [...T0];
    yv.need = true;
  };
  const stand = () => {
    const r = mate.me.root;
    if (rid == 'hill') return void r.position.set(21, 2, 13.8);
    const p = N.at(N.snap(T0[0] + 2.4, T0[2] - 2, N.main));
    r.position.set(p[0], N.y(...p), p[1]);
  };
  const H = herd(X, name, {
      here,
      get N() {
        return N;
      },
      get area() {
        return area;
      },
      get T0() {
        return T0;
      },
      get S() {
        return S;
      },
      still,
      ready,
      redraw() {
        yv.need = true;
      },
      say(l) {
        say.setAttribute('aria-live', 'off');
        say.textContent = l;
      },
      noise() {
        if (G.at == 'yard') SND.fx('brush', { v: 0.2 });
      },
      paid(line, r, meet) {
        say.setAttribute('aria-live', meet.mine ? 'polite' : 'off');
        say.textContent = line;
        if (yv.w && G.at == 'yard') pop(yv.cv.parentNode, r, ...yv.project(meet.at[0], T0[1] + 0.7, meet.at[1]));
      },
    }),
    { step, start } = H;
  const tick = (t) => {
    const dt = Math.min(0.15, t - last);
    if (dt > 0.012 || still) {
      last = t;
      if (!still && area) step(t, dt);
      for (const a of here()) a.o.tick(t);
      mate?.me.tick(t);
    }
  };
  const yv = view(
      $('yardc'),
      new T.Scene(),
      {
        air: 1,
        roll: 0.85,
        px: 1.5,
        rad: 17,
        sm: 2048,
        minTh: 0.1,
        t: [...T0],
        fit: (c) => Math.max(c.width / 15.5, c.height / 11) / 1.5,
      },
      (t) => {
        if (!area) ready();
        tick(t);
        const m = H.meet(),
          g = m ? [m.at[0], T0[1], m.at[1]] : T0;
        yv.t = yv.t.map((v, i) => v + (T0[i] + (g[i] - T0[i]) * 0.6 - v) * 0.08);
      },
    ),
    tags = [],
    draw = yv.draw.bind(yv);
  yv.draw = () => {
    draw();
    const used = [];
    here().forEach((a, i) => {
      let e = tags[i];
      if (!e) {
        e = tags[i] = document.createElement('button');
        e.type = 'button';
        e.className = 'folk';
        e.tabIndex = -1;
        e.onclick = () => choose(e.id_);
        yv.cv.parentNode.append(e);
      }
      if (e.id_ != a.id || e.n != name(a.id)) {
        e.id_ = a.id;
        e.textContent = e.n = name(a.id);
      }
      e.classList.toggle('on', sel.includes(a.id));
      const p = a.o.root.position,
        [x, y] = yv.project(p.x, p.y + (kindOf(a.id) == 'dog' ? 1.1 : 0.7), p.z),
        w = e.offsetWidth / 2,
        hit = used.some((u) => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - y) < 30);
      e.style.visibility = hit ? 'hidden' : '';
      if (!hit) used.push([x, y, w]);
      e.style.transform = `translate(${x | 0}px,${y | 0}px) translate(-50%,-100%)`;
    });
    tags.slice(here().length).forEach((e) => (e.style.visibility = 'hidden'));
  };
  const choose = (id) => {
    sel = sel.includes(id) ? sel.filter((s) => s != id) : [...sel, id].slice(-2);
    paint();
    yv.need = true;
  };
  const paint = () => {
    const L = here().map((a) => a.id);
    sel = sel.filter((s) => L.includes(s));
    $('palpick').innerHTML = L.map(
      (id) => `<button type="button" data-k="${id}" aria-pressed="${sel.includes(id)}">${name(id)}</button>`,
    ).join('');
    const two = sel.length == 2,
      b = two && bondOf(G.tieOf(pairKey(...sel)).bond, PALS);
    $('palnow').innerHTML = two
      ? `<b>${jo(name(sel[0]), '과', '와')} ${name(sel[1])}</b> ${hearts(b.p, PALS)} <span>${b.name}${b.next ? `, 다음까지 ${b.next - b.p}` : ''}${apart(...sel) ? '. 멀찍이 있는 게 편한 사이예요.' : ''}</span>`
      : L.length < 2
        ? '식구가 둘이 되면 서로 사귀기 시작해요.'
        : '둘을 골라 주세요.';
    for (const e of $('palact').children) e.disabled = !two;
    const K = Object.entries(G.ties)
      .filter(([k, s]) => k.startsWith('p:') && s.bond > 0)
      .map(([k, s]) => [...k.slice(2).split('+'), bondOf(s.bond, PALS)])
      .filter(([a, c]) => L.includes(a) && L.includes(c))
      .sort((a, c) => c[2].p - a[2].p);
    $('pallist').innerHTML =
      K.slice(0, 12)
        .map(
          ([a, c, b]) =>
            `<li><b>${jo(name(a), '과', '와')} ${name(c)}</b>${hearts(b.p, PALS)}<span>${b.name}</span></li>`,
        )
        .join('') || (L.length > 1 ? '<li>아직 서로 몰라요. 인사부터 시켜 볼까요?</li>' : '');
    // one friend a day comes to visit
    const F = X.folk.filter((f) => bondOf(G.ties['n:' + f[0]]?.bond, FOLK).i > 2),
      f = F[Math.floor(Date.now() / 864e5) % F.length];
    if (f?.[0] != mate?.id) {
      if (mate) S.remove(mate.me.root);
      mate = f ? { id: f[0], me: person(f[4]) } : null;
      if (mate) {
        const r = mate.me.root;
        r.rotation.y = 0.4;
        r.traverse((m) => (m.userData.walker = 1));
        S.add(r);
        stand();
      }
      yv.need = true;
    }
    $('yardnote').textContent = f
      ? `오늘은 ${jo(f[1], '이', '가')} 놀러 왔어요.`
      : '마을에서 친구가 되면 마당에 놀러 와요.';
  };
  $('palpick').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) choose(b.dataset.k);
  };
  $('palact').innerHTML = MINGLE.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
  $('palact').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || sel.length < 2) return;
    const meet = H.meet();
    if (meet?.mine && !meet.paid) return;
    const [a, c] = sel.map((s) => here().find((o) => o.id == s));
    if (meet) meet.a.path = meet.b.path = [];
    start(a, c, b.dataset.k, true);
    if (!still) {
      say.setAttribute('aria-live', 'polite');
      say.textContent = `${jo(name(a.id), '과', '와')} ${jo(name(c.id), '이', '가')} 다가가는 중`;
    }
    yv.need = true;
  };
  at(G.who?.region || 'hill');
  G.fn.push(paint);
  paint();
  return {
    at,
    seat,
    join,
    spot: () => T0,
    rid: () => rid,
    scene: () => S,
    tick,
    paint,
    here,
    start,
    meet: H.meet,
    choose,
    v: yv,
  };
}
