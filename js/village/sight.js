// Where the player looks from: above, behind the character, or out of its eyes. Each of the three remembers how near it is.
const SIGHT = {
  MODES: [
    ['top', '위에서'],
    ['back', '3인칭'],
    ['eye', '1인칭'],
  ],
  // near: 0 far away, 1 as near as it goes
  clean(o) {
    const n = (v, d) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d);
    return {
      m: SIGHT.MODES.some(([k]) => k == o?.m) ? o.m : 'top',
      top: n(o?.top, 0.4),
      back: n(o?.back, 0.5),
      eye: n(o?.eye, 1),
    };
  },
  // how big the village is drawn from above
  scale: (k) => 0.65 * (1.9 / 0.65) ** k,
  // metres behind the head; 0 is the character's own eyes
  back: (m, k) => (m == 'back' ? 1.6 * (8 / 1.6) ** (1 - k) : k > 0.9 ? 0 : 0.75 + (0.9 - k) * 0.8),
  // how much of the way from a to b is free, so that no wall comes between the camera and the character; in a room the camera stays within its walls and under the ceiling
  free(nav, a, b, int) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      n = Math.ceil(d / 0.1);
    for (let i = 1; i <= n; i++) {
      const [x, y, z] = a.map((v, j) => v + ((b[j] - v) * i) / n),
        c = nav.I(x, z);
      if ((c >= 0 && nav.H[c] > y - 0.08) || (int && (y > 2.55 || !Plan.at(int, x, z))))
        return Math.max(0, (i * d) / n - 0.25) / d;
    }
    return 1;
  },
  // the shorter way round, in degrees
  gap: (a, b) => ((((b - a + 180) % 360) + 360) % 360) - 180,
  // a finger on the right half turns the view; a room seen from above is open on two sides only, so there it stays
  turns: (deep, room) => !!(deep || !room),
};
globalThis.SIGHT = SIGHT;
function sight(W, { $, seg, wk }) {
  const v = wk.v,
    P = wk.P,
    KEY = 'ongine-view',
    deg = 180 / Math.PI,
    S = SIGHT.clean(
      (() => {
        try {
          return JSON.parse(localStorage[KEY]);
        } catch {}
      })(),
    ),
    save = () => {
      try {
        localStorage[KEY] = JSON.stringify(S);
      } catch {}
    };
  // Seen along the ground a town would end at a sheer edge: what lies there, grass, road or sea, goes on until the distance swallows it. Made when it is first needed.
  const beyond = (R) => {
    const FAR = 90,
      ray = new T.Raycaster(),
      down = new T.Vector3(0, -1, 0),
      b = new Map(),
      w = R.w,
      d = R.d,
      top = (x, z) => {
        ray.set(new T.Vector3(x, 60, z), down);
        const y = lvl(R, z) + 0.12;
        return ray
          .intersectObjects(v.scene.children, true)
          .find((h) => h.point.y < y && !h.object.userData.walker && h.object.material.map);
      },
      quad = (m, p, n) => {
        if (!b.has(m)) b.set(m, { p: [], n: [], u: [] });
        const q = b.get(m);
        for (const i of [0, 1, 2, 0, 2, 3]) {
          q.p.push(...p[i]);
          q.n.push(...n);
          q.u.push(p[i][0] + (n[1] ? 0 : p[i][2]), n[1] ? -p[i][2] : p[i][1]);
        }
      },
      // a level piece, and the step down to the piece beside it
      flat = (m, y, x0, x1, z0, z1) =>
        quad(
          m,
          [
            [x0, y, z1],
            [x1, y, z1],
            [x1, y, z0],
            [x0, y, z0],
          ],
          [0, 1, 0],
        ),
      side = (n, put, step) => {
        let a = 0,
          was = null;
        for (let i = 0; i <= n; i++) {
          const h = i < n ? top(...step(Math.min(i + 0.5, n - 0.3))) : null,
            k = h && [h.object.material, Math.round(h.point.y * 50) / 50];
          if (i && was && (!k || k[0] != was[0] || k[1] != was[1])) {
            put(was[0], was[1], a, i);
            if (k && k[1] != was[1]) put(was[1] > k[1] ? was[0] : k[0], [was[1], k[1]], i, i);
            a = i;
          }
          if (k) was = k;
        }
      },
      wall = (m, y, p, q) => {
        const [lo, hi] = [Math.min(...y), Math.max(...y)],
          c = [
            [p[0], lo, p[1]],
            [q[0], lo, q[1]],
            [q[0], hi, q[1]],
            [p[0], hi, p[1]],
          ];
        quad(m, c, [0, 0, 1]);
        quad(m, c.toReversed(), [0, 0, 1]);
      };
    for (const [x, x0, x1] of [
      [0.3, -FAR, 0],
      [w - 0.3, w, w + FAR],
    ])
      side(
        d,
        (m, y, a, e) =>
          a == e ? wall(m, y, [x0, a], [x1, a]) : flat(m, y, x0, x1, a ? a : -FAR, e == d ? d + FAR : e),
        (i) => [x, i],
      );
    for (const [z, z0, z1] of [
      [0.3, -FAR, 0],
      [d - 0.3, d, d + FAR],
    ])
      side(
        w,
        (m, y, a, e) => (a == e ? wall(m, y, [a, z0], [a, z1]) : flat(m, y, a, e, z0, z1)),
        (i) => [i, z],
      );
    const g = new T.Group();
    for (const [m, q] of b) {
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(q.p, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3));
      G.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2));
      const o = new T.Mesh(G, m);
      o.receiveShadow = true;
      o.userData.walker = 1;
      g.add(o);
    }
    v.scene.add(g);
    return g;
  };
  let lean = 0, // how far the eyes draw back while the hands are busy or someone talks
    tilt = 0, // degrees the player has tilted the head, down is positive
    off = 0, // metres behind the head at this moment
    watch = 0, // 0 to 1: how far the camera has stepped aside to show the hands at work on an animal
    side = 0, // which side it stepped to: 1 or -1, 0 while nothing is going on
    turned = -9;
  const near = $('wnear'),
    paint = () => {
      for (const b of $('wview').children) b.setAttribute('aria-pressed', b.dataset.k == S.m);
      near.value = Math.round(S[S.m] * 100);
      wk.look = SIGHT.scale(S.top);
      document.documentElement.classList.toggle('deep', S.m != 'top');
      v.need = true;
    },
    closer = (k) => {
      S[S.m] = Math.min(1, Math.max(0, k));
      paint();
      save();
    },
    set = (m) => {
      if (m == S.m) return;
      const above = S.m == 'top';
      S.m = m;
      tilt = 0;
      if (m == 'top') {
        // back to the corner the towns and rooms are built to be seen from: from another one a roof can hide the player
        wk.yaw = v.yaw = 45;
        v.lens = null;
        wk.me.p.head.visible = true;
      } else if (above) {
        wk.yaw = v.yaw = P.a * deg + 180;
        off = m == 'back' ? 3 : 0;
      }
      paint();
      save();
    };
  seg('wview', SIGHT.MODES, S.m, set);
  near.oninput = () => closer(near.value / 100);
  addEventListener('keydown', (e) => {
    if (e.code != 'KeyV' || G.at != 'play' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    const i = SIGHT.MODES.findIndex(([k]) => k == S.m);
    set(SIGHT.MODES[(i + 1) % 3][0]);
  });
  // what the hands or the talk are about, so that the eyes rest on it
  const about = () => {
    const o = wk.play?.o;
    if (o?.body) return o.body().headY();
    const q = wk.hold && !wk.play && wk.facing;
    return q && Math.hypot(q[0] - P.x, q[2] - P.z) < 4 ? { x: q[0], y: q[1] + (wk.small ? 0.4 : 0.9), z: q[2] } : null;
  };
  const tip = () => Math.max(S.m == 'eye' ? -50 : -8, Math.min(70, tilt + (S.m == 'eye' ? 6 : 17)));
  wk.sight = {
    S,
    set,
    closer,
    deep: () => S.m != 'top',
    // what is there only for someone who looks around from within
    around(inside) {
      const u = v.scene.userData;
      if (inside) {
        if (u.shell) u.shell.visible = !!v.lens;
      } else {
        if (v.lens && !u.beyond) u.beyond = beyond(W.regions[wk.rid()]);
        if (u.beyond) u.beyond.visible = !!v.lens;
      }
    },
    // a finger or the mouse turns the head, dx and dy in screen dots
    drag(dx, dy) {
      const k = Math.min(0.32, 120 / Math.min(innerWidth, 900));
      wk.yaw -= dx * k;
      // from above only the side turns, and at once: nothing else redraws the picture while the finger rests
      if (S.m == 'top') return void ((v.yaw = wk.yaw), (v.need = true));
      const was = tip();
      tilt += dy * k * 0.7;
      // no winding up beyond the end
      if (tip() == was) tilt -= dy * k * 0.7;
      turned = performance.now() / 1000;
      v.need = true;
    },
    // side: -1 to 1, how far the stick points aside. on: 'stick' or 'path' while walking
    tick(now, dt, side, on) {
      if (S.m == 'top') return false;
      const me = wk.me,
        q = about(),
        idle = now - turned > 1.8;
      me.root.updateMatrixWorld(true);
      const h = me.p.head.getWorldPosition(new T.Vector3());
      let down = tip();
      // from behind, the character's own back hides the animal, and from its eyes an arm fills the picture: step aside and look at the two of them
      const busy = q && wk.play?.o?.body && wk.touch?.playing()?.phase ? 1 : 0;
      if (!busy) side = 0;
      else if (!side) {
        // the side with more room: a wall right behind the camera would push it back into the character's head
        const room = (s) => {
          const w = (P.a * deg + 180 + 100 * s) / deg,
            m = [(h.x + q.x) / 2, (h.y + q.y) / 2, (h.z + q.z) / 2];
          return SIGHT.free(
            wk.nav(),
            m,
            [m[0] + S3(w) * 2.5, m[1] + 0.9, m[2] + Math.cos(w) * 2.5],
            wk.room()?.S.userData.int,
          );
        };
        side = room(1) >= room(-1) ? 1 : -1;
      }
      watch += (busy - watch) * Math.min(1, dt * 4);
      if (Math.abs(busy - watch) < 0.005) watch = busy;
      if (q && idle) {
        const l = Math.hypot(q.x - h.x, q.z - h.z),
          // from behind a little aside, or the character would cover what it looks at
          // at work the character faces the animal's flank, not its head: seen across that line both show
          a = busy ? P.a * deg + 180 + 100 * side : Math.atan2(h.x - q.x, h.z - q.z) * deg + (S.m == 'back' ? 38 : 0);
        wk.yaw += SIGHT.gap(wk.yaw, a) * Math.min(1, dt * 3.5);
        if (S.m == 'eye' && !busy)
          tilt +=
            (Math.atan2(h.y + lean * 0.5 - q.y, Math.max(0.3, l + lean)) * deg - 6 - tilt) * Math.min(1, dt * 3.5);
        down = tip();
      } else if (on == 'path' && idle) wk.yaw += SIGHT.gap(wk.yaw, P.a * deg + 180) * Math.min(1, dt * 2.4);
      else if (on == 'stick') wk.yaw -= side * dt * 70;
      v.yaw += (wk.yaw - v.yaw) * Math.min(1, dt * 18);
      // seen from its own eyes the character stands the way it looks
      if (S.m == 'eye' && !on && !wk.hold && !wk.play && !wk.shoot) P.a = (v.yaw + 180) / deg;
      down += (20 - down) * watch;
      const y = v.yaw / deg,
        p = down / deg,
        far0 = SIGHT.back(S.m, S[S.m]),
        far = Math.min(far0 + (2.7 - far0) * watch, wk.room() ? 3.4 : 99),
        // near enough for the head to fill the picture: look past the shoulder
        aside = far ? 0.5 * Math.max(0, 1 - far / 5) : 0,
        mid = q && watch ? [(q.x - h.x) / 2, (q.y - h.y) / 2 - 0.1, (q.z - h.z) / 2].map((d) => d * watch) : [0, 0, 0],
        a = [h.x + mid[0], h.y + mid[1] + (S.m == 'back' ? 0.12 + far * 0.05 : far ? 0.12 : 0.04), h.z + mid[2]],
        b = [
          a[0] + S3(y) * Math.cos(p) * far + Math.cos(y) * aside,
          a[1] + S3(p) * far,
          a[2] + Math.cos(y) * Math.cos(p) * far - S3(y) * aside,
        ],
        t = far ? far * SIGHT.free(wk.nav(), a, b, wk.room()?.S.userData.int) : 0;
      off = t < off ? Math.max(t, S.m == 'eye' && !far ? off - dt * 12 : t) : Math.min(t, off + dt * 5);
      // a hand at work wants half a step of room, and a face a metre and a half
      const step = !q || far || S.m != 'eye' ? 0 : wk.play ? 0.5 : Math.max(0, 1.5 - Math.hypot(q.x - h.x, q.z - h.z)),
        rear = [a[0] + S3(y) * step, a[1], a[2] + Math.cos(y) * step];
      lean += (step * (step && SIGHT.free(wk.nav(), a, rear, wk.room()?.S.userData.int)) - lean) * Math.min(1, dt * 4);
      // pressed against a wall the back of the head would fill the picture: look out of the eyes instead
      const own = off < Math.max(0.2, Math.min(0.9, far / 2)),
        k = own || !far ? 0 : off / far;
      me.p.head.visible = !own;
      const at = own
        ? [a[0] + S3(y) * (lean - 0.1), a[1] + lean * 0.5, a[2] + Math.cos(y) * (lean - 0.1)]
        : far
          ? a.map((v, i) => v + (b[i] - v) * k)
          : [a[0] + S3(y) * Math.cos(p) * off, a[1] + S3(p) * off, a[2] + Math.cos(y) * Math.cos(p) * off];
      const r = v.w && v.h ? v.w / v.h : 1.6;
      v.lens = {
        at,
        yaw: v.yaw,
        pitch: down,
        // a tall phone screen sees higher instead of too narrow
        fov: Math.min(82, Math.max(S.m == 'eye' ? 62 : 52, 2 * Math.atan(Math.tan(27 / deg) / r) * deg)),
      };
      // shadows and lamps belong to what lies ahead
      v.t = [P.x - S3(y) * 11, h.y, P.z - Math.cos(y) * 11];
      return Math.abs(wk.yaw - v.yaw) > 0.1 || Math.abs(t - off) > 0.02 || (q && idle) || watch % 1 != 0;
    },
    // dots on the screen for a metre at the place of the dog
    ppm: (c) =>
      c.height / (2 * Math.tan(v.lens.fov / 2 / deg)) / Math.max(1, Math.hypot(wk.D.x - P.x, wk.D.z - P.z) + off),
  };
  paint();
  return wk.sight;
}
