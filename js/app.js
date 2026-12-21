(async () => {
  const $ = (id) => document.getElementById(id),
    [W, X, ways, SC, N, B] = await Promise.all(
      [
        'data/world.json',
        'data/tales.json',
        'data/ways.json',
        'data/scenes.json',
        'data/new.json',
        'data/breeds.json',
      ].map(async (f) => globalThis.TEXTS?.[f] ?? (await fetch(f)).json()),
    ),
    // asks for less motion: lines appear at once and the rain stands. The people and animals always move: they are the game.
    // 'all' in the settings ignores the phone's setting (Android's "remove animations") for this game only
    still = matchMedia('(prefers-reduced-motion:reduce)').matches && stored('ongine-move') != 'all';
  document.documentElement.classList.toggle('moves', !still);
  G.nature = X.nature;
  G.ways = ways;
  // until the player names an animal it goes by what it looks like (the name in the data)
  G.all = [...W.dogs, ...X.pets];
  for (const a of G.all) {
    const call = a.name;
    Object.defineProperty(a, 'name', { get: () => NAMES[a.id] || call });
  }
  // from here on G.all has every animal the game knows, also those that come to the shelter later
  N.B = B;
  newcomers(W, X, N);
  G.ask = (id, done) => {
    const d = $('namer'),
      i = $('namein'),
      a = G.all.find((a) => a.id == id),
      set = () => {
        const n = cleanName(i.value);
        if (!n) return i.focus();
        NAMES[id] = n;
        try {
          localStorage['ongine-names'] = JSON.stringify(NAMES);
        } catch {}
        d.close();
        G.change();
      };
    $('nameq').textContent = NAMES[id] ? `${a.name}의 새 이름은?` : `${a.name}, 이름을 뭐라고 지을까?`;
    i.value = NAMES[id] || '';
    $('nameok').onclick = set;
    $('nameno').onclick = () => d.close();
    i.onkeydown = (e) => {
      if (e.key == 'Enter' && !e.isComposing) set();
    };
    d.onclose = () => done?.();
    d.showModal();
    i.focus();
  };
  G.fn.push(() => {
    for (const e of document.querySelectorAll('[data-who]'))
      e.textContent = G.all.find((a) => a.id == e.dataset.who).name;
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-name]');
    if (b) G.ask(b.dataset.name || cl.dog());
  });
  const views = [],
    seen = new Set(),
    eye = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          e.isIntersecting
            ? seen.add(e.target)
            : (seen.delete(e.target), views.find((v) => v.cv == e.target)?.free?.());
          dirty = true;
        }),
      { rootMargin: '120px' },
    );
  let dirty = true;
  const view = (cv, scene, o, tick, v = new View(cv, scene, o)) => {
    v.tick = tick;
    v.need = true;
    views.push(v);
    eye.observe(cv);
    return v;
  };
  // radio-style button row
  const seg = (id, opts, cur, fn) => {
    const el = typeof id == 'string' ? $(id) : id;
    el.innerHTML = opts
      .map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k == cur}">${n}</button>`)
      .join('');
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      for (const x of el.children) x.setAttribute('aria-pressed', x == b);
      fn(b.dataset.k);
    };
  };
  soundRoom({ $, seg });
  // pages build their models when they are first opened
  const later = (id, fn) => {
    const next = onShow[id];
    let done = 0;
    const run = () => {
      if (!done++) fn();
    };
    onShow[id] = (was) => {
      run();
      next?.(was);
    };
    return run;
  };

  await document.fonts.load('bold 12px Galmuri11', '온기역').catch(() => {});
  // the dogs living here, in the order they came
  G.dogs = () => G.kin.map((k) => G.all.find((d) => d.id == k));
  for (const t of X.tales) if (G.st[t.id] && metOf(t.id).e == 'home') G.take(t.id);
  let rid = G.who?.region || 'hill';
  const regs = {},
    scene = (k) => (regs[k] ||= placeHome(W, k, REGION[k](W))),
    vs = scene(rid);
  for (const s of W.shop) if (s[7]) G.hex[s[0]] = s[7];
  // voxel dogs follow the state: rebuilt only when something visible changed
  const alive = [],
    live = (id, p, parent, place, on = true) => {
      const o = {
        id,
        p,
        root: new T.Group(),
        tick(t) {
          this.d.tick(t);
        },
        pose(p) {
          this.p = p;
          this.d.pose(G.read(id).look == 'ill' ? 'lie' : p);
        },
        make() {
          if (!this.d && !this.root.visible) return;
          const r = G.read(id),
            s = G.st[id],
            k =
              [
                r.look,
                r.fits && s.wear,
                r.fits && s.wear == 'mine' && G.craft.v,
                Math.round(s.weight / 8),
                Math.round(r.grey * 3),
              ] + '';
          if (k == this.k) return;
          this.k = k;
          if (this.d) this.root.remove(this.d.root);
          this.d = dog(id, 'stand', s);
          this.pose(this.p);
          this.root.add(this.d.root);
        },
      };
      o.root.visible = on;
      o.make();
      place(o.root);
      parent.add(o.root);
      alive.push(o);
      return o;
    };
  G.fn.push(() => {
    alive.forEach((o) => o.make());
    views.forEach((v) => (v.need = true));
  });
  // hero: the yard
  const cast = [
    ['bori', 'stand'],
    ['dubu', 'sit'],
    ['meok', 'sit'],
    ['haru', 'lie'],
    ['kong', 'stand'],
  ].map(([id, p]) => live(id, p, vs, () => {}, G.kin.includes(id)));
  const me = player();
  me.root.rotation.y = 0.7;
  const street = town(W, { scene, nav: (k) => wk.navFor(k) }),
    wk = walk(W, { $, view, seg, scene, live, first: G.kin[0] || '', street });
  wk.herd = (r) => (r == yd.rid() ? yd.here() : []);
  wk.yard = (r, t) => {
    if (r == yd.rid()) yd.tick(t);
  };
  wk.twins = (ids) => [me.root, ...cast.filter((a) => ids.includes(a.id)).map((a) => a.root)];
  const tale = story(W, X, { $, scene, wk, still });
  work(W, X, { $, scene, wk, tale });
  sight(W, { $, seg, wk });
  bigPlay({ $, wk, tale });
  // animals taken in through a story join the yard
  const guests = {},
    family = () => [
      ...G.kin,
      ...X.pets.filter((p) => metOf(p.id).e == 'home').map((p) => p.id),
      ...G.more.filter((id) => id[0] == 'p'),
    ],
    // shortcut: at most 14 are outside at once, another set each day; raise it once the animals are drawn as one mesh
    YARD = 14,
    yd = yard(W, X, { $, view, scene, wk, cast, guests });
  const settle = () => {
    const L = family().filter((id) => !G.indoor.has(id)),
      k = L + '';
    if (settle.k == k) return;
    // whoever came last is always there
    const from = L.length > YARD ? (Math.floor(Date.now() / 864e5) * 5) % L.length : 0,
      fresh = settle.l ? L.filter((id) => !settle.l.includes(id)) : [],
      out = [...new Set([...fresh, ...L.slice(from), ...L])].slice(0, YARD);
    settle.k = k;
    settle.l = L;
    for (const id of new Set([...Object.keys(guests), ...out])) {
      const home = out.includes(id);
      if (home && G.st[id] && !cast.some((c) => c.id == id)) {
        const c = live(id, 'sit', vs, () => {}, false);
        yd.join(c);
        cast.push(c);
      }
      if (G.st[id]) continue;
      if (home && !guests[id]) {
        const g = (guests[id] = animal(id, 'sit'));
        g.id = id;
        yd.join(g);
      }
      if (guests[id]) guests[id].root.visible = home;
    }
    for (const c of cast) {
      const on = out.includes(c.id);
      if (on && !c.root.visible) {
        c.root.visible = true;
        c.make();
        yd.seat(c);
      }
      c.root.visible = on;
    }
    document.body.classList.toggle('alone', !L.length);
    document.body.classList.toggle('nodog', !G.kin.length);
    // the dog seen at home is one of the family, so the rooms are made again
    for (const key in rooms)
      if (W.homes.some((h) => h.steps.some((s) => s[2].some((f) => f[0] == key.split('-')[0])))) fresh(key);
    hm?.floor();
    yd.paint();
    views.forEach((v) => (v.need = true));
  };
  const rooms = {},
    fresh = (key) => {
      rooms[key]?.traverse((m) => m.geometry?.dispose());
      delete rooms[key];
    };
  let hm = null;
  tale.fn.push(settle);
  G.fn.push(() => {
    settle();
    tale.paint();
  });
  settle();
  makeMe({ $, view, seg });
  const hv = view($('hero'), vs, { air: 1, roll: 0.86, px: 1.5, lamps: vs.userData.lamps, rad: 26, sm: 4096 }, (t) => {
    street.tick(yd.rid());
    yd.tick(t);
    me.tick(t);
  });
  const heroFit = () => {
      const [x, y, z] = yd.spot(),
        small = innerWidth < 700;
      hv.t = [x - 0.7, y + 0.7, z - (small ? 0.6 : 1.6)];
      hv.ppm = small ? 32 : 54;
      hv.need = true;
    },
    heroAt = (r, again) => {
      yd.at(r, again);
      const S = scene(r),
        [x, y, z] = yd.spot();
      hv.scene = S;
      hv.lamps = S.userData.lamps;
      S.add(me.root);
      me.root.position.set(x + 0.6, y - 0.5, z - 0.4);
      heroFit();
    };
  heroAt(rid);
  // every outdoor view takes the light, season and weather from AIR
  const air = () => {
    reseason();
    for (const v of views)
      if (v.air) {
        v.mood = AIR.mood;
        v.cv.parentNode.style.background = skyHex();
        v.fall ??= rainOver(v);
        v.need = true;
      }
  };

  // map
  let zoom = 1,
    top = 0,
    V = W.regions[rid],
    spots = [],
    labs = [];
  const TOP = { hill: 9, sea: 9, city: 17 },
    mid = () => [V.w / 2, top ? 0 : TOP[rid] * 0.4, V.d / 2];
  const mv = view($('mapc'), vs, { air: 1, px: 1, lamps: vs.userData.lamps, rad: 56, sm: 4096, t: [42, 3.6, 28] }, () =>
      street.tick(rid),
    ),
    tags = street.tags($('map'));
  const region = (k) => {
    rid = k;
    V = W.regions[k];
    const S = scene(k);
    mv.scene = S;
    mv.rad = Math.hypot(V.w, V.d) / 2 + 4;
    mv.lamps = S.userData.lamps;
    spots = [
      ...V.buildings.map((b) => {
        const [w, d] = Plan.bsize(W, b);
        return {
          n: b.name || W.interiors[b.id].name,
          x: b.x + w / 2,
          z: b.z + d / 2,
          h: lvl(V, b.z) + (b.id == 'home' ? hiOf(Plan.home(W, k)) : b.fl ? b.fl * 2.8 + 2.6 : 6.6),
          w,
          d,
          open: b.open,
          use: b.use,
          y: lvl(V, b.z),
        };
      }),
      ...V.zones.map((z) => ({
        n: z.name,
        x: z.id == 'yard' ? 25 : z.x + z.w / 2,
        z: z.id == 'yard' ? 10 : z.z + z.d / 2,
        h: lvl(V, z.z) + (z.id == 'tree' ? 8.5 : 3),
        w: z.w,
        d: z.d,
        open: z.open,
        use: z.use,
        zone: 1,
      })),
    ];
    labs.forEach((e) => e.remove());
    labs = spots.map((s) => {
      const e = document.createElement('span');
      e.className = 'lab' + (s.zone ? ' z' : '');
      e.textContent = s.n;
      $('map').append(e);
      e.w = e.offsetWidth / 2;
      e.h = e.offsetHeight / 2;
      return e;
    });
    $('intro').textContent = V.intro;
    mv.t = mid();
  };
  const mapFit = () => {
    const b = $('mapc').getBoundingClientRect(),
      fit = top
        ? Math.min(b.width / (V.w + 2), b.height / (V.d + 2))
        : Math.min(b.width / ((V.w + V.d) * 0.7071 + 3), b.height / ((V.w + V.d) * 0.3536 + TOP[rid] * 0.87 + 3));
    mv.ppm = Math.max(fit, 0.1) * zoom;
    mv.px = 1;
    mv.pitch = top ? 90 : 30;
    mv.yaw = top ? 0 : 45;
    mv.need = true;
  };
  const place = () => {
    const used = [];
    spots.forEach((s, i) => {
      const [x, y] = mv.project(s.x, top ? 0 : s.h, s.z),
        e = labs[i];
      e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)`;
      e.style.display = '';
      // drop a label that would cover an earlier one
      const w = e.w,
        h = e.h,
        hit = used.some((u) => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - y) < u[3] + h);
      if (hit) e.style.display = 'none';
      else used.push([x, y, w, h]);
    });
    tags(mv, rid, used);
  };
  seg(
    'zoom',
    [
      [1, '전체'],
      [2, '2배'],
      [3.5, '가까이'],
    ],
    1,
    (k) => {
      zoom = +k;
      if (zoom == 1) mv.t = mid();
      mapFit();
    },
  );
  seg(
    'mview',
    [
      ['iso', '게임 시점'],
      ['top', '위에서'],
    ],
    'iso',
    (k) => {
      top = k == 'top';
      mv.t[1] = mid()[1];
      mapFit();
    },
  );
  {
    let p = null;
    const c = $('mapc');
    c.onpointerdown = (e) => {
      p = [e.clientX, e.clientY];
      c.setPointerCapture(e.pointerId);
    };
    c.onpointerup = c.onpointercancel = () => (p = null);
    c.onpointermove = (e) => {
      if (!p) return;
      const dx = (e.clientX - p[0]) / mv.ppm,
        dy = (e.clientY - p[1]) / mv.ppm;
      p = [e.clientX, e.clientY];
      const q = Math.SQRT1_2,
        t = mv.t;
      if (top) {
        t[0] -= dx;
        t[2] -= dy;
      } else {
        t[0] -= dx * q + dy * 2 * q;
        t[2] -= -dx * q + dy * 2 * q;
      }
      t[0] = Math.max(0, Math.min(V.w, t[0]));
      t[2] = Math.max(0, Math.min(V.d, t[2]));
      mv.need = true;
    };
  }
  const OPEN = (o) => (o == 9 ? '새 동물 자리' : '처음부터');
  const table = () =>
    ($('fac').innerHTML = [...spots]
      .sort((a, b) => a.open - b.open)
      .map((s) => `<tr><td><b>${s.n}</b></td><td>${s.w}×${s.d} m</td><td>${s.use}</td><td>${OPEN(s.open)}</td></tr>`)
      .join(''));
  const go = (k) => {
    region(k);
    table();
    mapFit();
  };
  seg(
    'regs',
    Plan.towns(W).map(([k, r]) => [k, r.name]),
    rid,
    (k) => {
      $('map').classList.add('busy');
      setTimeout(() => {
        go(k);
        $('map').classList.remove('busy');
      }, 40);
    },
  );

  // build-up of one frame
  later('bpix', () => {
    const corner = () => {
      const k = new Kit(),
        S = new T.Scene();
      k.box(-1.7, -0.25, -1.7, 3.4, 0.25, 3.1, 'plain:#6e5140', 'floor:#c08a56');
      furnish(k, W.catalog, ['sofa', -1.6, -1.6, 0]);
      furnish(k, W.catalog, ['lamp', 0.5, -1.6, 0]);
      furnish(k, W.catalog, ['plant', 1.1, -1.6, 0]);
      furnish(k, W.catalog, ['rug', -1.1, -0.4, 0]);
      S.add(k.done());
      const d = dog('bori', 'sit');
      d.root.position.set(0, 0.06, 0.35);
      d.root.rotation.y = 0.7;
      S.add(d.root);
      return [S, d];
    };
    const [cs, cd] = corner(),
      STEP = [
        ['모형', '도트로 바꾸기 전 3D 모델이에요', { px: 1, outline: 0 }],
        ['저해상도', '절반 크기로 그려서 도트를 만들어요', { px: 2, outline: 0 }],
        ['윤곽선', '경계는 어둡게, 윗모서리는 밝게', { px: 2, outline: 1 }],
        ['시간대 조명', '같은 장면에 노을빛을 얹어요', { px: 2, outline: 1, mood: 'dusk' }],
      ];
    $('steps').innerHTML = STEP.map(
      ([n, d], i) => `<div><canvas id="st${i}" role="img" aria-label="${n}"></canvas><h3>${n}</h3><p>${d}</p></div>`,
    ).join('');
    STEP.forEach(([, , o], i) =>
      view(
        $('st' + i),
        cs,
        {
          rad: 4,
          sm: 1024,
          minTh: 0.07,
          t: [0, 0.45, 0],
          ...o,
          fit: (c) => Math.min(c.width / 5.2, c.height / 3.7) / o.px,
        },
        (t) => cd.tick(t),
      ),
    );
    $('pal').innerHTML = [
      '#17302c',
      '#2d4c55',
      '#4c6470',
      '#5f86b5',
      '#5fa9b8',
      '#8fd0d8',
      '#3f8a86',
      '#8fc0b4',
      '#3c6b40',
      '#6f9a3f',
      '#86ad57',
      '#b4cf7a',
      '#7a4a2c',
      '#a8703f',
      '#c99a62',
      '#ecdfc2',
      '#b8452d',
      '#d9532c',
      '#ee7a2a',
      '#e8b53a',
      '#f2cd69',
      '#e98590',
      '#f0a9b4',
      '#fffdf6',
    ]
      .map((c) => `<i style="background:${c}" title="${c}"></i>`)
      .join('');
  });

  // dogs
  later('bdogs', () => {
    const POSE = [
        ['stand', '서기'],
        ['sit', '앉기'],
        ['lie', '엎드리기'],
      ],
      start = {
        bori: 'stand',
        dubu: 'sit',
        meok: 'sit',
        haru: 'lie',
        kong: 'stand',
        gyul: 'sit',
        bam: 'sit',
        chorong: 'stand',
        mochi: 'sit',
      },
      all = [...W.dogs, ...X.pets];
    $('dogs').innerHTML = all
      .map(
        (d) =>
          `<article class="dog"><canvas id="d-${d.id}" role="img" aria-label="${d.kind}"></canvas><div><h3 data-who="${d.id}">${d.name}</h3><small>${d.kind}, ${d.age}, ${d.size}</small><p>${d.past}</p><dl><dt>처음 온 날</dt><dd>${d.first}</dd><dt>필요한 공간</dt><dd class="k">${d.need}</dd><dt>달라진 날</dt><dd>${d.change}</dd></dl>${BODY[d.id] ? '' : `<div class="seg" id="p-${d.id}" role="group" aria-label="${d.kind} 자세"></div>`}<div class="seg" style="margin-top:8px"><button type="button" data-name="${d.id}">이름 지어 주기</button></div></div></article>`,
      )
      .join('');
    for (const d of all) {
      const S = new T.Scene(),
        a = G.st[d.id]
          ? live(d.id, start[d.id], S, (g) => (g.rotation.y = d.id == 'kong' ? 1.95 : 1.5))
          : animal(d.id, 'sit');
      S.add(lawn());
      if (!G.st[d.id]) {
        a.root.rotation.y = d.id == 'draco' ? 1.9 : 1.1;
        S.add(a.root);
      }
      const v = view(
        $('d-' + d.id),
        S,
        {
          px: 1.5,
          rad: 1.6,
          sm: 1024,
          minTh: 0.04,
          pitch: 22,
          t: [0, G.st[d.id] ? 0.4 : d.id == 'draco' || d.id == 'corn' ? 0.08 : 0.24, 0],
          fit: (c) =>
            Math.min(c.width / 1.6, c.height / 1.18) /
            (G.st[d.id] ? 1.5 : d.id == 'draco' || d.id == 'corn' ? 0.62 : 0.95),
        },
        (t) => a.tick(t),
      );
      if ($('p-' + d.id))
        seg('p-' + d.id, POSE, start[d.id], (p) => {
          a.pose(p);
          a.tick(0);
          v.need = true;
        });
      let p = null;
      const c = v.cv;
      c.style.cursor = 'grab';
      c.onpointerdown = (e) => {
        p = e.clientX;
        c.setPointerCapture(e.pointerId);
      };
      c.onpointerup = c.onpointercancel = () => (p = null);
      c.onpointermove = (e) => {
        if (p == null) return;
        a.root.rotation.y += (e.clientX - p) * 0.012;
        p = e.clientX;
        v.need = true;
      };
    }
  });

  // interiors
  const tabsOf = (r) =>
    W.regions[r].buildings.flatMap((b) =>
      b.id == 'home'
        ? W.homes
            .filter((h) => h.region == r)
            .flatMap((h) => h.steps.at(-1)[2].map((f, i, a) => [f.join('-'), h.name + (a[1] ? ` ${i + 1}층` : '')]))
        : [[b.id + '-1', b.name || W.interiors[b.id].name]],
    );
  const rv = roomView(view, $('room'));
  const plan = (key, to = 'plan') => {
    const [id, s] = key.split('-'),
      int = Plan.stage(W.interiors[id], +s),
      [w, d] = Plan.size(int),
      u = 40,
      m = 34,
      X = (x) => m + x * u,
      Z = (z) => m + z * u,
      o = [];
    int.rooms.forEach((r) => {
      const c = r[5].split(':')[1];
      o.push(
        `<rect x="${X(r[0])}" y="${Z(r[1])}" width="${r[2] * u}" height="${r[3] * u}" fill="${c}" opacity=".55"/>`,
      );
    });
    let g = '';
    for (let x = 0; x <= w; x++) g += `M${X(x)} ${Z(0)}V${Z(d)}`;
    for (let z = 0; z <= d; z++) g += `M${X(0)} ${Z(z)}H${X(w)}`;
    o.push(`<path d="${g}" stroke="var(--ink)" stroke-width="1" opacity=".13"/>`);
    int.items.forEach((i, n) => {
      const [x, z, a, b] = Plan.foot(W.catalog, i),
        k = Plan.kind(W.catalog, i),
        soft = k === 0,
        cx = X(x + a / 2),
        cy = Z(z + b / 2),
        f = [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ][i[3]],
        e = 2.5;
      // on the wall a strip, on a table a dot
      if (k) {
        o.push(
          k === 2
            ? `<circle cx="${cx}" cy="${cy}" r="4" fill="#c9440f"/>`
            : `<rect x="${X(x) + 3}" y="${Z(z) + 3}" width="${i[3] ? 4 : a * u - 6}" height="${i[3] ? b * u - 6 : 4}" fill="#c9440f"/>`,
        );
        return;
      }
      o.push(
        `<rect x="${X(x) + e}" y="${Z(z) + e}" width="${a * u - 2 * e}" height="${b * u - 2 * e}" fill="${soft ? 'none' : '#fffdf6'}" stroke="#17302c" stroke-width="1.5" ${soft ? 'stroke-dasharray="5 4"' : ''}/>`,
      );
      if (!soft)
        o.push(
          `<path d="M${cx + f[0] * ((a * u) / 2 - e - 2) - Math.abs(f[1]) * 6} ${cy + f[1] * ((b * u) / 2 - e - 2) - Math.abs(f[0]) * 6}L${cx + f[0] * ((a * u) / 2 - e - 2) + Math.abs(f[1]) * 6} ${cy + f[1] * ((b * u) / 2 - e - 2) + Math.abs(f[0]) * 6}" stroke="#c9440f" stroke-width="3"/>`,
        );
      const ty = soft ? Z(z) + 16 : cy + 4.5,
        tx = soft ? X(x) + 13 : cx;
      o.push(`<text x="${tx}" y="${ty}" font-size="12" text-anchor="middle" style="fill:#17302c">${n + 1}</text>`);
    });
    for (const e of Plan.runs(int)) {
      const h = e.o == 'h',
        x = X(e.x),
        z = Z(e.z),
        l = e.len * u,
        ex = e.kind != 'in';
      if (!e.door)
        o.push(
          `<path d="M${x - (h && ex ? 3 : 0)} ${z - (!h && ex ? 3 : 0)}${h ? 'h' : 'v'}${l + (ex ? 6 : 0)}" stroke="var(--ink)" stroke-width="${ex ? 7 : e.glass ? 2 : 4}"${e.glass ? ' stroke-dasharray="10 3"' : ''}/>`,
        );
      else {
        const s = e.kind == 's' || e.kind == 'e' ? 1 : -1,
          W2 = e.len > 1 ? l / 2 : l,
          leaf = (a, dir) =>
            h
              ? `M${a} ${z}v${s * W2}A${W2} ${W2} 0 0 ${s > 0 == dir > 0 ? 0 : 1} ${a + dir * W2} ${z}`
              : `M${x} ${a}h${s * W2}A${W2} ${W2} 0 0 ${s > 0 == dir > 0 ? 1 : 0} ${x} ${a + dir * W2}`;
        const a = h ? x : z;
        o.push(
          `<path d="${leaf(a, 1)}${e.len > 1 ? leaf(a + l, -1) : ''}" fill="none" stroke="var(--pop)" stroke-width="2"/>`,
        );
      }
    }
    int.rooms.forEach((r) => {
      let best = null;
      const g = Math.min(0.9, r[2] / 2);
      for (let z = r[1] + 0.5; z < r[1] + r[3]; z += 0.25)
        for (let x = r[0] + g; x <= r[0] + r[2] - g; x += 0.25) {
          const box = [x - 0.85, z - 0.22, 1.7, 0.44];
          if (z + 0.25 > r[1] + r[3]) continue;
          const hit = int.items.some((i) => {
              const f = Plan.foot(W.catalog, i);
              return box[0] < f[0] + f[2] && f[0] < box[0] + box[2] && box[1] < f[1] + f[3] && f[1] < box[1] + box[3];
            }),
            q = Math.hypot(x - r[0] - r[2] / 2, z - r[1] - r[3] / 2) + (hit ? 50 : 0);
          if (!best || q < best[0]) best = [q, x, z];
        }
      o.push(
        `<text x="${X(best[1])}" y="${Z(best[2]) + 5}" font-size="15" font-weight="700" text-anchor="middle" style="fill:#17302c">${r[4]}</text>`,
      );
    });
    const tick = (a, b, t, v) =>
      v
        ? `<path d="M${X(w) + 22} ${a}V${b}M${X(w) + 17} ${a}h10M${X(w) + 17} ${b}h10" stroke="var(--ink)"/><text x="${X(w) + 28}" y="${(a + b) / 2 + 5}" font-size="13">${t}</text>`
        : `<path d="M${a} ${Z(0) - 18}H${b}M${a} ${Z(0) - 23}v10M${b} ${Z(0) - 23}v10" stroke="var(--ink)"/><text x="${(a + b) / 2}" y="${Z(0) - 22}" font-size="13" text-anchor="middle">${t}</text>`;
    const cuts = (k, j) => [...new Set(int.rooms.flatMap((r) => [r[k], r[k] + r[j]]))].sort((a, b) => a - b),
      cx = cuts(0, 2),
      cz = cuts(1, 3);
    cx.slice(1).forEach((c, i) => o.push(tick(X(cx[i]), X(c), c - cx[i] + ' m')));
    cz.slice(1).forEach((c, i) => o.push(tick(Z(cz[i]), Z(c), c - cz[i] + ' m', 1)));
    $(to).innerHTML =
      `<svg viewBox="0 -8 ${m * 2 + w * u + 38} ${m + d * u + 54}" role="img" aria-label="${W.interiors[id].name} 평면도, 가로 ${w} m 세로 ${d} m">${o.join('')}</svg>`;
    if (to != 'plan') return;
    $('keys').innerHTML = int.items
      .map(
        (i, n) =>
          `<li><b>${n + 1}</b>${W.catalog[i[0]][2]} <span style="color:var(--soft)">${W.catalog[i[0]].slice(0, 2).join('×')}</span></li>`,
      )
      .join('');
    $('note').textContent =
      `${w}×${d} m. ${W.interiors[id].note || W.homes.flatMap((h) => h.steps).find((p) => p[2].some((f) => f[0] == id && f[1] == s))[4]}`;
  };
  // at home one of the family is in the room, on its usual spot or, if furniture stands there now, on the next free one
  const roomOf = (key) => {
      const [id, s] = key.split('-');
      if (!rooms[key]) {
        const S = (rooms[key] = interior(W, id, +s)),
          { spot } = W.interiors[id],
          own = W.homes.flatMap((h) => h.steps.flatMap((s) => s[2].map((f) => f[0]))),
          i = [...new Set(own)].indexOf(id),
          int = Plan.stage(W.interiors[id], +s);
        let [n, p, x, z] = spot;
        if (i >= 0) {
          n = G.kin[i % (G.kin.length || 1)];
          if (
            int.items.some(
              (i) =>
                ![0, 1].includes(Plan.kind(W.catalog, i)) &&
                Plan.lap([x - 0.35, z - 0.35, 0.7, 0.7], Plan.foot(W.catalog, i)),
            )
          ) {
            const q = Plan.spot(W.catalog, int, 'dogbed');
            if (q) {
              x = q[1] + 0.5;
              z = q[2] + 0.5;
            } else n = null;
          }
        }
        if (n) {
          const a = dog(n, p, G.st[n]);
          a.root.position.set(x, 0.06, z);
          a.root.rotation.y = 0.7;
          S.add(a.root);
          S.userData.dog = a;
        }
      }
      return rooms[key];
    },
    open = (key) => {
      rv.show(roomOf(key));
      plan(key);
    };
  const inner = (r) => {
    const l = tabsOf(r);
    seg('tabs', l, l[0][0], open);
    open(l[0][0]);
  };
  seg(
    'itabs',
    Plan.towns(W).map(([k, r]) => [k, r.name]),
    rid,
    inner,
  );
  onShow.bplan = () => inner($('itabs').querySelector('[aria-pressed=true]').dataset.k);
  onShow.bmap = () => go(rid);
  $('res').innerHTML = [
    ['스팀덱', '640×400, 2배', 1280],
    ['1080p', '960×540, 2배', 1920],
    ['1440p', '853×480, 3배', 2560],
    ['4K', '960×540, 4배', 3840],
  ]
    .map(([n, t, w]) => `<div><span class="px">${n}</span><i style="width:${w / 38.4}%">${t}</i></div>`)
    .join('');

  const cl = await closeup(W, X, N, { $, view, seg, family }),
    sh = shop(W, { $, seg }, cl.dog);
  $('cdog').addEventListener('click', () => sh.all());
  let tr;
  const drills = later('train', () => {
    tr = training(W, { $, view, live, seg, wk });
  });
  later('craft', () => craftRoom(W, { $, view, seg, again: () => sh.all() }));
  const moved = (r) => {
    if (regs[r]) placeHome(W, r, regs[r]);
    wk.moved(r);
    if (r == yd.rid()) heroAt(r, true);
    views.forEach((v) => (v.need = true));
  };
  hm = homes(W, { $, view, seg, plan, roomOf, fresh, moved });
  onShow.closeup = cl.open;
  tale.alive = cl.portrait;
  onShow.home = () => {
    $('hname').textContent = G.who?.plate || '우리 집';
    hm.open();
  };
  onShow.shop = sh.all;
  // the shelter: read who it is first, then take it home and name it
  const care2 = (k) => {
    cl.set(k);
    sh.all();
    G.page('closeup');
  };
  const meet = (k, then = care2) => {
    if (family().includes(k)) return care2(k);
    const a = G.known(k);
    $('adname').textContent = a.name;
    $('adkind').textContent = `${a.kind}${a.hue ? ' ' + a.hue : ''}, ${a.age}, ${a.size}`;
    // a breed that comes in several colours: the one who takes it home says which
    const plain = k.replace(/c\d$/, ''),
      hs = a.more >= 0 ? huesOf(a.kind) : [];
    $('adhue').hidden = !hs.length;
    $('adhue').innerHTML = [['', '그림 그대로'], ...hs.map((h, i) => ['c' + i, h[0], h[1]])]
      .map(
        ([s, n, c]) =>
          `<button type="button" data-k="${s}" aria-pressed="${plain + s == k}">${c ? `<i style="background:#${c}"></i>` : ''}${n}</button>`,
      )
      .join('');
    $('adhue').onclick = (e) => {
      const b = e.target.closest('button');
      if (b && G.known(plain + b.dataset.k)) meet(plain + b.dataset.k, then);
    };
    $('adpast').textContent = a.past;
    $('adfirst').textContent = a.first;
    $('adneed').textContent = a.need;
    $('adpic').style = '';
    cl.portrait($('adpic'), k);
    if (!$('adopt').open) $('adopt').showModal();
    $('adok').onclick = () => {
      $('adopt').close();
      SND.fx('family', { v: 0.5, at: 0.2 });
      if (a.more >= 0) G.join(k);
      else G.take(k);
      const m = a.more >= 0 ? { e: 'home' } : metOf(k);
      if (m.e != 'home') {
        const t = X.tales.find((t) => t.id == k);
        Object.assign(m, { s: t.steps.length - 1, e: 'home', q: 1 });
        try {
          localStorage['ongine-met'] = JSON.stringify(MET);
        } catch {}
        tale.reg[t.region]?.put?.(t);
      }
      G.ask(k, () => {
        G.change();
        if (G.st[k] && then == care2) wk.with(k);
        then(k);
      });
    };
  };
  await picker(W, { $, seg }, meet);
  shelter(N, { $, seg, meet, family });
  $('adno').onclick = () => $('adopt').close();
  const enter = (r) => {
    scene(r);
    placeHome(W, r, regs[r]);
    wk.moved(r);
    heroAt(r, true);
    wk.enter(r);
    wk.open(r);
    hm.at(r);
  };
  setup(W, { $, view, seg, scene, street, roomOf, enter });
  webapp($);
  doors({ $, seg, wk, enter });
  carry({ $ });
  tastes(W, X, { $, view });
  const kr = kinRoom(W, X, { $, wk, tale, care: care2, family }),
    ins = indoors(W, X, { $, wk, tale, family }),
    touch = hands(W, X, { $, wk, tale }),
    outing = fun(W, { $, scene, wk, tale }),
    acts = scenes(W, X, SC, { $, wk, tale }),
    map = atlas(W, X, { $, view, seg, scene, wk, tale, doorsOf: ins.doorsOf }),
    snaps = album(W, { $, seg, wk, cl, family });
  let rz;
  const ro = new ResizeObserver(() => {
    heroFit();
    mapFit();
    clearTimeout(rz);
    rz = setTimeout(cl.resize, 150);
    views.forEach((v) => (v.need = true));
  });
  ro.observe(document.body);
  addEventListener('resize', heroFit);
  const wx = sky({ $, apply: air });
  wk.sky = wx.set;
  $('wait').remove();
  setInterval(() => {
    G.pass();
    if (G.at != 'kin') G.change();
  }, 6e4);
  let last = 0;
  let frames = 0;
  // a phone short of memory takes the graphics away for a while: everything is drawn again when they are back
  gl.domElement.addEventListener('webglcontextrestored', () => {
    $('lost').hidden = true;
    for (const v of views) v.need = true;
  });
  gl.domElement.addEventListener('webglcontextlost', () =>
    setTimeout(() => ($('lost').hidden = !gl.getContext().isContextLost()), 5000),
  );
  $('lost').onclick = () => location.reload();
  const frame = (now) => {
    requestAnimationFrame(frame);
    frames++;
    const beat = now - last > 1000 / 12;
    if (beat) last = now;
    for (const v of views) {
      if (!seen.has(v.cv)) continue;
      const turn = beat || v.need;
      if (!(v.need || ((beat || v.fast) && v.tick))) {
        if (turn && v.fall && v.w) v.fall.draw(still ? 0 : now / 1000);
        continue;
      }
      // a fault in one picture must not keep the others from being drawn
      const asked = v.need;
      try {
        if (v.tick) v.tick(now / 1000);
        if (v.fit) v.ppm = v.fit(v.box);
        v.draw();
      } catch (e) {
        if (v.said != e.message) console.error(e);
        v.said = e.message;
      }
      v.need = false;
      if (asked && v.at == frames - 1 && PACE.took(now - v.when)) views.forEach((v) => (v.need = true));
      v.at = frames;
      v.when = now;
      if (v == mv) place();
      if (turn && v.fall) v.fall.draw(still ? 0 : now / 1000);
    }
  };
  requestAnimationFrame(frame);
  $('four').innerHTML = X.pets
    .map(
      (p) =>
        `<button type="button" data-k="${p.id}">${tale.face(p.id)}<b data-who="${p.id}">${p.name}</b><span>${p.kind}, ${p.age}</span><span>${X.tales.find((t) => t.id == p.id).way}</span></button>`,
    )
    .join('');
  $('four').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) tale.follow(X.tales.find((t) => t.id == b.dataset.k));
  };
  $('go1').disabled = false;
  /* cues the dog has learned are used on walks, so a saved skill needs the training page soon */ if (
    stored('ongine-skill')
  )
    setTimeout(drills, 4000);
  window.book = {
    meet,
    kr,
    ins,
    map,
    snaps,
    outing,
    hm,
    family,
    rooms,
    roomOf,
    get tr() {
      return tr;
    },
    yd,
    tale,
    X,
    doors: (k) =>
      W.regions[k].buildings.flatMap((b) => {
        return Plan.out(Plan.bint(W, b)).map((q) => [b.id, b.x + q[1] + q[3] / 2, b.z + q[2] + 1.2]);
      }),
    views,
    wk,
    hv,
    mv,
    rv,
    open,
    wx,
    street,
    cl,
    go,
    mapFit,
    zoom: (k) => {
      zoom = k;
      mapFit();
    },
  };
  // every window closes from its corner button and from a press outside it
  for (const d of document.querySelectorAll('dialog')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'x';
    b.textContent = '×';
    b.setAttribute('aria-label', '닫기');
    b.onclick = () => d.close();
    d.prepend(b);
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      if (e.target == d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))
        d.close();
    });
  }
})().catch((e) => {
  const w = document.getElementById('wait');
  if (w) w.textContent = '장면을 못 불러왔어요. 새로고침해 주세요.';
  console.error(e);
});
