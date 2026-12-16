// Going into buildings. The floor plans of world.json become small walkable scenes: shops with someone to talk to, the shelters with animals waiting, the player's home with the family and its stairs.
// per floor plan: look (a row of DRESS), who is there, what they say, and a page that fits the place
globalThis.INSIDE = {
  shelter: [1, '보호소 당번', '2번 방 애가 신발 끈 좋아하니까 조심하세요. 벌써 네 켤레째예요.', ['도감 보기', 'pick']],
  clinic: [3, '간호사', '어디 아파요? 아니면 체중만 재고 가요. 공짜예요.', ['건강 살피기', 'closeup']],
  bath: [0, '목욕탕 주인', '물은 손목에 대 보고 미지근하면 돼요. 손바닥은 못 믿어요.', ['씻기러 가기', 'closeup']],
  wood: [4, '목수', '이 의자 다리 하나가 짧아. 세 번 깎았는데 계속 하나가 짧아.', ['집 꾸미기', 'home']],
  store: [
    2,
    '가게 아들',
    '어머니 밖에 계세요. 콩은 됫박으로 퍼 가시면 돼요. 제가 계산을 잘 못해서요.',
    ['물건 보기', 'shop'],
  ],
  photo: [1, '사진관 조수', '여기 앉으면 빛이 제일 예뻐요. 턱 조금만 내리시고요.'],
  conv: [2, '편의점 직원', '강아지 간식은 아래 칸이요. 애들이 직접 골라요.', ['물건 보기', 'shop']],
  cafe: [0, '카페 주인', '모래 묻은 발은 안쪽에서 씻으세요. 물값 안 받아요.'],
  hall: [3, '마을 어르신', '신발 벗고 들어와. 방금 고구마 쪘어.'],
  mill: [4, '방앗간 견습생', '쿵, 쿵 하죠? 저는 이제 이거 없으면 잠이 안 와요.'],
  inn: [1, '민박 주인', '강아지 마루까지 돼요. 방석은 안쪽 방에 놔뒀어요.'],
  net: [4, '어부', '그물코 하나 꿰는 데 한나절이야. 밟지 마.'],
  school: [0, '분교 학생', '복도에서 뛰면 안 돼요. 강아지도요!'],
  market: [2, '경매사', '경매 끝났어. 새벽 네 시에 왔어야지. 바닥 미끄러우니까 조심해.'],
  apt: [3, '경비원', '엘리베이터에선 강아지 안아 주게. 지난달에 줄이 문에 낀 적이 있어.'],
  shops: [0, '꽃집 주인', '옆은 빵집, 그 옆은 수선집이에요. 빵은 네 시에 나와요.'],
  villa: [3, '계단 쓸던 이웃', '1층 앞은 살살 걸어 줘. 할머니 낮잠 시간이야.'],
  dogcafe: [1, '카페 점원', '문은 꼭 하나씩 닫아 주세요. 어제 푸들이 탈출했어요.'],
  daycare: [0, '유치원 선생님', '오늘 배운 건 집에서 세 번만 해 보세요. 더 하면 질려 해요.', ['훈련하기', 'train']],
  petshop: [4, '용품점 점원', '목줄은 손가락 두 개 들어가면 맞는 거예요.', ['물건 보기', 'shop']],
};
// free spots near a point, apart from each other and from what is listed in `off`: [[x, z]…]. Closer together where the room is too small
globalThis.freeSpots = (N, [x, z], n, off = [], gap = 1.5) => {
  const c = [],
    out = [];
  for (let i = 0; i < N.main.length; i++) if (N.main[i] >= 0) c.push(N.at(i));
  c.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z));
  for (; gap > 0.4; gap *= 0.7)
    for (const p of c) {
      if (out.length == n) return out;
      if ([...off, ...out].every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= gap)) out.push(p);
    }
  return out;
};
function indoors(W, X, { $, wk, tale, family, still }) {
  const all = G.all,
    who = (id) => all.find((a) => a.id == id);
  let memo = null;
  // every door of a town, on the nearest ground one can stand on; b.id + door number
  const doorsOf = (k) => {
    const N = wk.navFor(k);
    if (memo?.N != N) {
      const l = W.regions[k].buildings.flatMap((b) =>
        Plan.out(Plan.bint(W, b)).map((q, i, a) => {
          const [x, z] = N.at(N.snap(b.x + q[1] + q[3] / 2, b.z + q[2] + 1.1, N.main));
          return {
            id: `>${b.id}${i}`,
            b,
            i,
            n: b.name || W.interiors[b.id].name,
            way: 1,
            verb: '들어가기',
            p: [x, N.y(x, z), z],
            h: 2.1,
            go: () => goIn(k, b, i),
          };
        }),
      );
      memo = { N, l };
    }
    return memo.l;
  };
  const goIn = (k, b, door = 0, floor = 0, from = 0, at) => {
    if (wk.rid() != k || !wk.nav()) wk.open(k);
    const F = b.id == 'home' ? Plan.home(W, k).floors : [[b.id, 1]],
      f = Math.min(floor, F.length - 1),
      [id, s] = F[f],
      S = interior(W, id, s),
      int = S.userData.int,
      out = f ? [] : Plan.out(int),
      mid = (t) => {
        const i = int.items.find((i) => i[0] == t);
        if (!i) return null;
        const r = Plan.foot(W.catalog, i);
        return [r[0] + r[2] / 2, r[1] + r[3] / 2];
      },
      dp = (q) => [q[1] + q[3] / 2, q[2] - 0.5],
      start =
        at ||
        (from && mid(from > 0 ? 'well' : 'wstair')) ||
        (out[door] ? dp(out[door]) : W.interiors[id].start?.map((v) => v + 0.5) || [1, 1]);
    const L = [],
      moving = [],
      pack = [];
    let life = null,
      lt = 0;
    wk.into({
      S,
      w: S.userData.w,
      d: S.userData.d,
      at: start,
      b,
      f,
      k,
      things: () => L.filter((o) => !o.on || o.on()),
      tick: (t) => {
        const dt = Math.min(0.15, t - lt);
        lt = t;
        if (life && !still && dt > 0) life.step(t, dt);
        for (const m of moving) {
          if (m.on) m.root.visible = m.on();
          m.tick(t);
        }
      },
      done() {
        S.traverse((m) => m.geometry?.dispose());
      },
    });
    const N = wk.nav(),
      put = ([x, z]) => [x, N.y(x, z), z],
      snap = (p) => put(N.at(N.snap(...p, N.main))),
      here = [wk.P.x, wk.P.z],
      add = (o, p, face) => {
        o.root.position.set(...p);
        o.root.rotation.y = face;
        S.add(o.root);
        moving.push(o);
      },
      look = (p) => Math.atan2(here[0] - p[0], here[1] - p[2]);
    out.forEach((q, i) =>
      L.push({
        id: '>out' + i,
        n: '밖으로',
        way: 1,
        verb: '밖으로 나가기',
        p: snap(dp(q)),
        lp: [q[1] + q[3] / 2, 0, q[2] + 0.5],
        h: 0.3,
        go() {
          SND.fx('door', { v: 0.4 });
          const d = doorsOf(k).find((d) => d.b == b && d.i == i);
          wk.enter(k, [d.p[0], d.p[2]]);
          tale.hush(d.id);
        },
      }),
    );
    for (const [t, n, v, g] of [
      ['wstair', '위층', '위층으로 가기', 1],
      ['well', '아래층', '아래층으로 가기', -1],
    ])
      if (F[f + g] && mid(t))
        L.push({ id: '>' + t, n, way: 1, verb: v, p: snap(mid(t)), h: 0.9, go: () => goIn(k, b, 0, f + g, g) });
    const off = [here, ...L.map((o) => [o.p[0], o.p[2]])],
      room = (n) => int.rooms.find((r) => r[4] == n),
      heart = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2],
      big = heart(int.rooms.toSorted((a, b) => b[2] * b[3] - a[2] * a[3])[0]);
    const I = INSIDE[b.id];
    if (I) {
      const [sp] = freeSpots(N, mid('counter') || mid('desk') || big, 1, off),
        p = put(sp),
        me = person({ ...DRESS[I[0]], s: b.id == 'school' ? 0.76 : 1 });
      me.indoor = true;
      add(me, p, look(p));
      off.push(sp);
      L.push({
        id: 'in-' + b.id,
        n: I[1],
        p,
        h: b.id == 'school' ? 1.3 : 1.62,
        verb: '이야기하기',
        go() {
          me.root.rotation.y = Math.atan2(wk.P.x - p[0], wk.P.z - p[2]);
          tale.speak(
            'in-' + b.id,
            [I[2]],
            [
              ...(I[3]
                ? [
                    [
                      I[3][0],
                      () => {
                        tale.close();
                        G.page(I[3][1]);
                      },
                    ],
                  ]
                : []),
              ['가 볼게요', tale.close],
            ],
            null,
            { n: I[1], me, look: { s: b.id == 'school' ? 0.76 : 1 } },
          );
        },
      });
    }
    // animals: those waiting in this shelter, or at home the family members who are not out walking
    const folk =
      b.id == 'shelter'
        ? X.tales
            .filter((t) => tale.denOf(t) == k)
            .sort((a, b) => G.likes(b.id) - G.likes(a.id))
            .map((t) => [t.id, { stray: 1, verb: '다가가기', on: () => tale.denOf(t) == k, go: () => tale.soft(t) }])
            .concat(
              G.waiting
                .filter((id) => G.known(id) && !family().includes(id))
                .map((id) => [
                  id,
                  {
                    stray: 1,
                    verb: '만나 보기',
                    on: () => !family().includes(id),
                    go: () =>
                      G.meet(
                        id,
                        () =>
                          ($('wsay').textContent = tell(
                            '{이} 우리 식구가 됐어요. 먼저 집에 가서 기다린대요.',
                            who(id).name,
                          )),
                      ),
                  },
                ]),
            )
        : b.id == 'home'
          ? family()
              .filter((a, i) => i % F.length == f)
              .slice(0, 6)
              .map((a) => [a, { home: 1, on: () => a != wk.mate() && family().includes(a) }])
          : [];
    freeSpots(N, b.id == 'shelter' ? heart(room('교감방')) : big, folk.length, off).forEach((sp, i) => {
      const [a, o] = folk[i],
        p = put(sp),
        m = G.st[a] ? dog(a, 'sit', G.st[a]) : animal(a, 'sit');
      m.on = o.on;
      add(m, p, look(p));
      if (o.home) {
        const q = wk.touch.wrap(a, m);
        q.act = { id: a, o: m, body: () => m, path: [], wait: 2 + Math.random() * 8 };
        pack.push(q.act);
        L.push(wk.touch.thing(q, { on: o.on }));
      } else
        L.push({
          id: '@' + a,
          get n() {
            return who(a).name;
          },
          p,
          h: 0.95,
          ...o,
        });
    });
    // the family at home lives on by itself: it wanders this floor, rests, plays and tussles
    if (pack.length) {
      const s = N.I(...N.at(N.snap(...big, N.main))),
        area = new Set(
          N.flood(s).q.filter((i) => {
            const [x, z] = N.at(i);
            return L.every((o) => !o.way || Math.hypot(o.p[0] - x, o.p[2] - z) > 1.1);
          }),
        );
      life = herd(X, (a) => who(a).name, {
        here: () => pack.filter((a) => a.o.on()),
        N,
        area,
        T0: [big[0], 0, big[1]],
        S,
        still,
        say: (l) => {
          if (!wk.play) $('wsay').textContent = l;
        },
        paid(l, r, m) {
          $('wsay').textContent = l;
          pop($('walkc').parentNode, r, ...wk.v.project(m.at[0], 0.7, m.at[1]));
        },
        noise: () => SND.fx('brush', { v: 0.2 }),
      });
    }
    tale.hush(from ? (from > 0 ? '>well' : '>wstair') : '>out' + door);
    if (!at) {
      SND.fx('door', { v: 0.4 });
      $('wsay').textContent =
        b.id == 'home'
          ? f
            ? F.length > 2
              ? `${f + 1}층`
              : '위층'
            : '집에 왔어요.'
          : `${b.name || W.interiors[b.id].name}`;
    }
    $('walkc').focus({ preventScroll: true });
  };
  wk.things = () => (wk.room() ? wk.room().things() : wk.nav() ? doorsOf(wk.rid()) : []);
  tale.den = (t) => {
    if (tale.talking()) tale.close();
    goIn(
      t.den,
      W.regions[t.den].buildings.find((b) => b.id == 'shelter'),
    );
    const o = wk.things().find((o) => o.id == '@' + t.id);
    tale.want(o.id);
    tale.hush(null);
    wk.go(o.p[0] + 0.6, o.p[2] + 0.6);
    G.page('play');
    wk.menu(false);
  };
  // furniture, clothes or the family may have changed on another page
  const play = onShow.play;
  onShow.play = (was) => {
    const r = wk.room();
    if (r?.b.id == 'home' && was != 'title') goIn(r.k, r.b, 0, r.f, 0, [wk.P.x, wk.P.z]);
    play(was);
  };
  return { doorsOf, goIn };
}
