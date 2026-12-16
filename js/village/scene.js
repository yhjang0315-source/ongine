// Small scenes an animal of the family plays out: silly ones after some time together, touching ones when it grows closer.
// Data is data/scenes.json, per animal: {t: title, at: bond level (touching ones only), s: [[moves, text]...], ask: [[choice, moves, reply]...]}.
// Moves, in order: sit lie stand | go come look turn | bow hop spin roll tilt shake nibble paw swat sing | mouth:x lay:x none | me:pet me:hug me:kneel me:give me:wave me:up | p:heart ... | s:sound | cry
const POSES = ['sit', 'lie', 'stand'],
  WAYS = ['go', 'come', 'look', 'turn'],
  SHOWS = ['bow', 'hop', 'spin', 'roll', 'tilt', 'shake', 'nibble', 'paw', 'swat', 'sing'],
  MINE = ['pet', 'hug', 'kneel', 'give', 'wave', 'up'],
  PUFF = {
    heart: ['#e8788a', 5, 0.5, 2, 0.06],
    dust: ['#c9b08a', 8, 0.9, 1, 0.045],
    zzz: ['#cfe0f0', 2, 0.25, -1, 0.07],
    note: ['#f0c94a', 4, 0.6, 2, 0.05],
  };
// a small thing as [half width, half height, half length, colour, second colour]; round ones have r
const STUFF = {
  sock: [1.6, 1.2, 4, '#f4ead8', '#d8503c'],
  gam: [2.6, 2.3, 2.6, '#e8842c', '#4f7a3a', 1],
  treat: [1.3, 1.1, 2.6, '#a8693a', '#c98a5a', 1],
  comb: [1.4, 1.3, 4, '#a8693a', '#f3e7cf'],
  cup: [2.2, 2.8, 2.2, '#4f86a8', '#f4ead8'],
  box: [7, 2.4, 7, '#c9965c', '#b07f48'],
  mouse: [1.7, 1.3, 2.8, '#9a9aa6', '#e8a0a8', 1],
  bag: [4, 6, 2.6, '#d8503c', '#f4ead8'],
  leaf: [2.4, 0.5, 3, '#d98a3a', '#b8642c'],
  net: [3.4, 0.8, 3.4, '#4f8a62', '#8fc6a0'],
  letter: [3.4, 0.5, 2.4, '#fffaf0', '#d8503c'],
  green: [2, 1.2, 3.4, '#7fae5a', '#eef5dc', 1],
  bowl: [4.4, 1.6, 4.4, '#c9744c', '#a85a38'],
};
globalThis.MOVES = { POSES, WAYS, SHOWS, MINE, PUFF, STUFF };
// which scene an animal has ready: a touching one as soon as it is close enough, else a silly one after being together for a while
// seen: the places in the list already played; n: acts since the last one; level: bond level
globalThis.sceneDue = (list, seen, n, level) => {
  const i = list.findIndex((s, i) => s.at && !seen.includes(i) && level >= s.at);
  return i >= 0 ? i : n >= (seen.length ? 5 : 2) ? list.findIndex((s, i) => !s.at && !seen.includes(i)) : -1;
};
function scenes(W, X, SC, { $, wk, tale, still }) {
  const all = [...W.dogs, ...X.pets],
    who = (id) => all.find((a) => a.id == id),
    touch = wk.touch,
    P = wk.P,
    at = (x, y, z) => new T.Vector3(x, y, z),
    level = (id) => bondOf((G.st[id] || G.tieOf('a:' + id)).bond).i,
    due = (id) => {
      const m = metOf(id);
      return SC[id] ? sceneDue(SC[id], (m.sc ||= []), m.n || 0, level(id)) : -1;
    };
  const thing = (k) => {
    const [a, b, c, p, q, r] = STUFF[k];
    return vox(
      (x, y, z) => (r ? ell(x, y, z, 0, 0, 0, a, b, c) : Math.max(Math.abs(x) - a, Math.abs(y) - b, Math.abs(z) - c)),
      (x, y, z) => (y > b * 0.55 || (!r && Math.abs(z) > c * 0.6) ? q : p),
      [-a - 1, -b - 1, -c - 1].map(Math.floor),
      [a + 1, b + 1, c + 1].map(Math.ceil),
      48,
      61,
    );
  };
  // one step: its moves go into a line and are played one after another
  const step = (pl, moves) => {
    pl.mem.q = moves.split(' ');
    pl.mem.until = 0;
  };
  const start = (o) => {
    const id = o.id,
      i = due(id),
      s = SC[id][i],
      name = who(id).name;
    const over = () => {
      const m = metOf(id);
      m.sc.push(i);
      m.n = 0;
      tale.save();
      const act = s.at ? 'heart' : 'gag',
        r = G.st[id] ? G.tie(id, act) : G.link('a:' + id, act, BOND),
        h = o.body().headY(),
        q = wk.v.project(h.x, h.y + 0.2, h.z);
      pop(wk.v.cv.parentNode, r, q[0], q[1]);
      $('wsay').textContent = `‘${s.t}’ 이야기를 가족 앨범에 넣었어요.${r.up ? ' ' + tieText(r) : ''}`;
      SND.scene = '';
      SND.fx(s.at ? 'family' : 'good', { v: 0.45 });
      if (wk.play) wk.play.dur = 0;
      paint();
      G.change();
    };
    const show = () => {
      const pl = wk.play,
        on = (j) => pl && step(pl, s.s[j][0]);
      tale.speak(
        id,
        s.s.map((l) => l[1]),
        (s.ask || []).map(([n, moves, reply]) => [
          n,
          () => tale.speak(id, [reply], [], over, null, () => pl && step(pl, moves)),
        ]),
        over,
        null,
        on,
      );
    };
    if (s.at) SND.scene = 'lamp';
    if (still) return show();
    touch.run(o, 'scene', show);
  };
  // the moves themselves, once a picture
  touch.DO.scene = (e, now, dt) => {
    const pl = wk.play,
      { o, mem: m } = pl,
      b = o.body(),
      H = b.headY(),
      [ax, ay, az] = o.p,
      me = wk.me.p;
    if (!m.home) {
      m.home = [ax, az];
      m.look = pl.look;
      m.me = 'up';
      m.q = [];
      m.until = 0;
      pl.paid = 1; // the scene itself pays at its end
      pl.f();
    }
    while (m.q.length && now >= m.until && !m.way) {
      const [k, v] = m.q.shift().split(':');
      if (POSES.includes(k)) {
        pl.pose = k;
        m.until = now + 0.35;
      } else if (k == 'go' || k == 'come') m.way = route(k == 'go' ? away(o.p) : m.home, o.p);
      else if (k == 'look' || k == 'turn') {
        m.look = pl.look + (k == 'turn' ? 2.3 : 0);
        m.until = now + 0.3;
      } else if (k == 'me') {
        m.me = v;
        if (v == 'wave') me.wave = now + 1.6;
      } else if (k == 'mouth' || k == 'lay') {
        if (m.item?.k != v) {
          m.item?.m.removeFromParent();
          m.item = { k: v, m: touch.prop(thing(v)) };
        }
        m.item.in = k == 'mouth';
        if (k == 'lay') {
          const f = (pl.hl + 0.16) * (v == 'box' ? 0 : 1),
            x = ax + S3(o.a) * f,
            z = az + Math.cos(o.a) * f;
          m.item.m.position.set(x, touch.floor(x, z) + STUFF[v][1] / 48, z);
          m.item.m.rotation.y = o.a + 0.5;
          SND.fx('put', { v: 0.4 });
        }
      } else if (k == 'none') {
        m.item?.m.removeFromParent();
        m.item = null;
      } else if (k == 'p') {
        const [c, n, w, up, size] = PUFF[v];
        touch.dust.at(H.x, H.y + 0.08, H.z, c, n, w, up, size);
      } else if (k == 's') SND.fx(v, { v: 0.5 });
      else if (k == 'cry') SND.cry(o.id, 0.5);
      else {
        b.act(k, now);
        if (k == 'sing') SND.cry(o.id, 0.5);
        m.until = now + (ACTS[k]?.[0] || 2) * 0.85;
      }
    }
    if (m.way) {
      const t = m.way[0],
        s = 1.5 * dt,
        d = t ? Math.hypot(t[0] - ax, t[1] - az) : 0;
      if (!t) {
        m.way = null;
        m.look = pl.look;
        o.gait(0);
      } else if (d <= s) {
        o.put(t[0], t[1]);
        m.way.shift();
      } else {
        o.put(
          ax + ((t[0] - ax) / d) * s,
          az + ((t[1] - az) / d) * s,
          touch.turnTo(o.a, Math.atan2(t[0] - ax, t[1] - az), Math.min(1, dt * 12)),
        );
        o.gait(1);
        pl.pose = 'stand';
      }
    } else o.put(ax, az, touch.turnTo(o.a, m.look, Math.min(1, dt * 8)));
    if (m.item?.in) {
      m.item.m.position.set(H.x + S3(o.a) * 0.1, H.y - 0.05, H.z + Math.cos(o.a) * 0.1);
      m.item.m.rotation.y = o.a + Math.PI / 2;
    }
    // the person: hands only reach an animal that is close
    const close = Math.hypot(ax - P.x, az - P.z) < 1.1,
      k = close || m.me == 'kneel' ? m.me : 'up',
      sway = 0.05 * S3(now * 3.4);
    me.at = [null, null];
    if (k == 'pet' || k == 'hug') {
      const on = (f, w) => {
        const x = H.x + (ax - H.x) * f + Math.cos(o.a) * w,
          z = H.z + (az - H.z) * f - S3(o.a) * w;
        return at(x, (touch.skin(x, z, H.y) ?? H.y) + 0.015, z);
      };
      me.at = k == 'hug' ? [on(0.75, 0.06 + sway * 0.4), on(0.45, -0.06)] : [on(0.3 + sway * 4, 0), null];
      touch.kneel(H.y - (k == 'hug' ? 0.12 : 0));
    } else {
      const low = k == 'kneel' || k == 'give' ? 1 : 0;
      me.low += (low - me.low) * Math.min(1, dt * 6);
      me.lean += ((low ? 0.2 : 0) - me.lean) * Math.min(1, dt * 6);
      if (k == 'give') me.at = [at(P.x + S3(P.a) * 0.34, ay + 0.12, P.z + Math.cos(P.a) * 0.34), null];
    }
    P.a = touch.turnTo(P.a, Math.atan2(ax - P.x, az - P.z), Math.min(1, dt * 6));
  };
  // a spot a few steps off, away from the player, and the way there over free ground
  const away = ([x, , z]) => {
    const N = wk.nav(),
      f = N.flood(N.I(x, z));
    let best = [x, z],
      bd = -9;
    for (const i of f.q) {
      const [a, b] = N.at(i),
        d = Math.hypot(a - x, b - z);
      if (d < 0.8 || d > 1.6) continue;
      const s = Math.hypot(a - P.x, b - P.z);
      if (s > bd) {
        bd = s;
        best = [a, b];
      }
    }
    return best;
  };
  const route = (to, [x, , z]) => {
    const N = wk.nav(),
      s = N.I(x, z),
      f = N.flood(s),
      w = [to];
    for (let i = f.from[N.I(...to)]; i != s && i >= 0; i = f.from[i]) w.unshift(N.at(i));
    return w;
  };
  // the album on the family page
  const paint = () => {
    const l = all.filter((a) => metOf(a.id).sc?.length),
      n = l.reduce((n, a) => n + metOf(a.id).sc.length, 0);
    $('albn').textContent = `${n} / ${Object.values(SC).flat().length}`;
    $('album').innerHTML = l.length
      ? l
          .map(
            (a) =>
              `<article>${tale.face(a.id)}<div><h3>${a.name}</h3>${metOf(a.id)
                .sc.map((i) => SC[a.id][i])
                .filter(Boolean)
                .map(
                  (s) =>
                    `<details><summary>${s.t}</summary>${s.s.map((l) => `<p>${l[1][0] == '>' ? tell(l[1].slice(1), a.name) : `“${tell(l[1], a.name)}”`}</p>`).join('')}</details>`,
                )
                .join('')}</div></article>`,
          )
          .join('')
      : '<p>아직 비었어요. 같이 놀다 보면 한 장씩 생겨요.</p>';
  };
  paint();
  G.fn.push(paint);
  wk.scenes = {
    due: (id) => due(id) >= 0,
    start,
    // one more thing done together
    count(id) {
      const m = metOf(id);
      m.n = (m.n || 0) + 1;
      tale.save();
    },
    word: (id) => (SC[id][due(id)].at ? '옆에 있어 주기' : '뭐 해?'),
  };
  return wk.scenes;
}
