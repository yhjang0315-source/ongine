// Meetings. Villagers stand in the regions; talking to them leads to eleven animals, each found and taken in its own way.
// With nothing to report they chat, take presents and slowly become friends.
// Data is tales.json; progress is kept in this browser only.
globalThis.MET = (() => {
  let m = {};
  try {
    m = JSON.parse(localStorage['ongine-met']) || {};
  } catch {}
  return m;
})();
// step number, trust gathered from the choices, and how it ended ('home' | 'away')
globalThis.metOf = (id) => {
  const m = MET[id];
  return m && m.s >= 0 ? m : (MET[id] = { s: 0, b: 0 });
};
// Winning trust without any errand: what each kind of animal answers to. A hand held out too early is refused, and the same thing twice in a row counts half.
globalThis.TRUST = 20;
globalThis.SOFT = {
  dog: { sit: 6, talk: 5, snack: 8, hand: 9 },
  cat: { sit: 9, talk: 4, snack: 6, hand: 8 },
  rabbit: { sit: 8, talk: 4, snack: 8, hand: 6 },
  bird: { sit: 5, talk: 9, snack: 7, hand: 5 },
  lizard: { sit: 7, talk: 3, snack: 8, hand: 7 },
  snake: { sit: 9, talk: 2, snack: 3, hand: 8 },
};
// a timid animal (brave 1) takes a hand later than a bold one (5)
globalThis.warm = (kind, act, b, last, mul = 1, brave = 3) =>
  act == 'hand' && b < 14 - 2 * brave ? 0 : Math.ceil((SOFT[kind][act] * mul) / (act == last ? 2 : 1));
globalThis.onward = (t, gain = 0) => {
  const m = metOf(t.id);
  if (m.s < t.steps.length - 1) {
    m.s++;
    m.b += gain;
  }
  return m;
};
const TAGC = ['#b3303c', '#2f6f5e', '#8a4a1f', '#3b5f94', '#7a4a86'];
function story(W, X, { $, scene, wk, still }) {
  const all = [...W.dogs, ...X.pets],
    who = (id) => all.find((a) => a.id == id),
    F = Object.fromEntries(
      X.folk.map((f) => [f[0], { id: f[0], n: f[1], k: f[2], at: f[3], look: f[4], idle: f[5], i: 0, ...f[6] }]),
    ),
    L = X.tales,
    live = () => L.filter((t) => metOf(t.id).e || G.likes(t.id) >= 0),
    // where an animal without a family is today: on its spot in town, or null while it waits in a shelter
    spotOf = (t) =>
      metOf(t.id).e || G.likes(t.id) < 0 || (t.den && !metOf(t.id).s)
        ? null
        : t.steps.slice(metOf(t.id).s).find((s) => s.at).at,
    denOf = (t) => (t.den && !metOf(t.id).s && !metOf(t.id).e && G.likes(t.id) >= 0 ? t.den : ''),
    now = (t) => t.steps[metOf(t.id).s],
    fresh = (t) => {
      const m = metOf(t.id);
      return !m.s && !m.e;
    },
    save = () => {
      try {
        localStorage['ongine-met'] = JSON.stringify(MET);
      } catch {}
    };
  for (const t of L) {
    const m = metOf(t.id);
    m.s = Math.min(m.s, t.steps.length - 1);
  }
  const reg = {},
    box = $('chat'),
    host = box.parentNode,
    dogId = (id) => W.dogs.some((d) => d.id == id);
  let talk = null,
    want = null,
    cool = null;
  const build = (k) => {
    if (reg[k]) return;
    const R = (reg[k] = { k, folk: [], pets: {} }),
      N = wk.navFor(k),
      S = scene(k),
      spot = ([x, z]) => {
        const [a, b] = N.at(N.snap(x, z, N.main));
        return [a, N.y(a, b), b];
      },
      add = (o) => {
        o.root.traverse((m) => (m.userData.walker = 1));
        S.add(o.root);
      };
    for (const f of Object.values(F))
      if (f.k == k) {
        const me = person(f.look);
        me.root.position.set(...(f.p = spot(f.at)));
        me.root.rotation.y = 0.78;
        add(me);
        f.me = me;
        R.folk.push(f);
      }
    R.put = (t) => {
      const at = spotOf(t);
      let o = R.pets[t.id];
      if (!at) return void (o && (o.root.visible = false));
      if (!o) {
        o = R.pets[t.id] = animal(t.id, 'sit');
        add(o);
      }
      o.root.visible = true;
      if (o.at != at + '') o.p = spot(at);
      o.at = at + '';
      o.root.position.set(...o.p);
      o.root.rotation.y = 0.9;
    };
    paint();
  };
  // the tale a villager has something to say about: one already under way comes first
  const due = (f) =>
    live()
      .filter((t) => !metOf(t.id).e && now(t).who == f)
      .sort((a, b) => fresh(a) - fresh(b))[0];
  const near = (k) => {
    const R = reg[k];
    let best = null,
      bd = 2.1;
    const see = (id, p, t, o) => {
      const r = Math.hypot(p[0] - wk.P.x, p[2] - wk.P.z),
        e =
          id == want
            ? r - 1.5
            : /* the one on the leash is always near, so anyone else comes first, unless it was the one tapped */ o?.rank
              ? o.rank(r)
              : r;
      /* whoever the player set out for comes before a door beside them */ if (r < 2.1 && e < bd) {
        bd = e;
        best = { id, t, p, o };
      }
    };
    for (const o of wk.things()) see(o.id, o.p, null, o);
    if (!R || wk.room()) return best;
    for (const f of R.folk) see(f.id, f.p, due(f.id));
    for (const t of L) if (t.region == k && R.pets[t.id]?.root.visible) see('@' + t.id, R.pets[t.id].p, t);
    for (const s of wk.job?.stops(k) || []) see(s.id, s.p);
    return best;
  };
  // one page of talk at a time; the last page shows the answers
  const page = () => {
    const { lines, i, end } = talk,
      l = lines[i],
      last = i == lines.length - 1,
      own = l[0] == '>',
      B = last && end.length ? end : [['다음', null]];
    box.className = 'chat talk';
    talk.on?.(i);
    box.innerHTML = `${own ? '' : `<b style="background:${talk.c}">${talk.name}</b>`}${talk.pic}<p></p><div class="seg">${B.map(([n], j) => `<button type="button" data-j="${j}">${n}</button>`).join('')}</div>`;
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const f = B[b.dataset.j][1];
      if (f) f();
      else if (last) close();
      else {
        talk.i++;
        page();
      }
    };
    type(box.querySelector('p'), own ? l.slice(1) : l, own ? 0 : talk.hz);
    box.querySelector('button').focus({ preventScroll: true });
    if (talk.pic) out.alive?.(box.querySelector('i'), talk.id);
  };
  // the words appear one by one; the rest is there but unseen, so the balloon never changes size. A click on the words shows them all
  const type = (p, t, hz) => {
    const ask = /\?[”"]?$/.test(t);
    const a = document.createElement('span'),
      b = document.createElement('span');
    b.style.visibility = 'hidden';
    p.append(a, b);
    let n = still ? t.length : 0;
    const me = talk.me,
      put = () => {
        a.textContent = t.slice(0, n);
        b.textContent = t.slice(n);
      },
      end = () => {
        clearInterval(tm);
        n = t.length;
        put();
        box.removeAttribute('aria-busy');
        if (me) me.say = 0;
      },
      tm = setInterval(() => {
        if (!p.isConnected || n >= t.length) return end();
        if (hz && n % 2 == 0) VOICE.say(t[n], hz * (ask && n > t.length - 6 ? 1.2 : 1.04 - (0.1 * n) / t.length));
        n++;
        put();
      }, 36);
    VOICE.wake();
    put();
    if (n < t.length) {
      box.setAttribute('aria-busy', 'true');
      if (me && hz) me.say = 1;
    }
    p.onclick = end;
  };
  // id is a villager or an animal; only animals bring a picture
  // as: {n, me} for someone who is neither a villager nor an animal of the tales
  const speak = (id, lines, end = [], done, as, on) => {
    const name = as?.n ?? F[id]?.n ?? who(id).name,
      man = as || F[id];
    talk = {
      id,
      name,
      lines: lines.map((l) => tell(l, name)),
      end,
      i: 0,
      done,
      on,
      pic: man ? '' : face(id),
      me: man?.me,
      c: TAGC[VOICE.pitch(id) % 5],
      hz: man ? VOICE.pitch(id) * (man.look?.s < 0.9 ? 1.5 : 1) : 0,
    };
    if (!man) SND.cry(id);
    wk.hold = true;
    page();
  };
  const close = () => {
    const d = talk?.done;
    talk = null;
    wk.hold = false;
    cool = near(wk.rid())?.id;
    box.className = 'chat';
    box.innerHTML = '';
    if (d) d();
    $('walkc').focus({ preventScroll: true });
  };
  // q: 2 when it was won over by itself, without its tale
  const finish = (t, e, q) => {
    const m = metOf(t.id),
      a = who(t.id),
      first = !m.paid;
    m.e = e;
    m.q = q;
    SND.fx('family', { v: 0.5, at: 0.2 });
    if (dogId(t.id)) e == 'home' ? G.take(t.id) : G.part(t.id);
    if (first) {
      m.paid = 1;
      G.coin += 30;
      if (e == 'home' && dogId(t.id)) G.st[t.id].bond = Math.min(BOND.at(-1)[1], bondOf(G.st[t.id].bond).p + m.b);
    }
    save();
    paint();
    if (wk.mate() && !G.kin.includes(wk.mate())) wk.with('');
    const told = () =>
      speak(
        a.id,
        [
          ...(q ? [] : [t[e][1]]),
          ...(t[e][2] ? [`>며칠 뒤 편지가 왔어요. “${t[e][2]}”`] : []),
          `>${e == 'home' ? `${jo(a.name, '과', '와')} 식구가 됐어요.` : `${a.name} 소식은 만남 수첩에 붙여 뒀어요.`}${first ? ' 온기 30 받았어요.' : ''}`,
        ],
        [],
        () => {
          G.change();
          if (e == 'home' && dogId(t.id)) wk.with(t.id);
        },
      );
    if (e == 'home') G.ask(a.id, told);
    else told();
  };
  const tie = (f) => G.tieOf('n:' + f.id),
    near2 = (f) => bondOf(tie(f).bond, FOLK),
    grow = (f, act) => {
      const r = G.link('n:' + f.id, act, FOLK);
      if (r.up) f.i = 0;
      return {
        r,
        end: r.up
          ? [
              `>${jo(f.n, '과', '와')} ‘${r.name}’ 사이가 됐어요. 온기 ${r.up * 10} 받았어요.${r.name == '친구' ? ' 마당에 놀러 온대요.' : ''}`,
            ]
          : [],
        done: () => {
          pop(host, r);
          cool = null;
          G.change();
          people();
        },
      };
    };
  const told = (f, lines, act) => {
    const g = grow(f, act);
    speak(f.id, [...lines, ...g.end], [], g.done);
  };
  const chat = (f) => {
    const pal = wk.mate(),
      give = () => {
        const can = X.gifts.filter((g) => g[2] <= G.coin);
        speak(
          f.id,
          [can.length ? `>뭘 줄까요? 온기 ${G.coin} 있어요.` : '>온기가 모자라요. 산책하면 모여요.'],
          [
            ...can.map(([k, n, c]) => [
              `${n}, ${c} 온기`,
              () => {
                G.coin -= c;
                const hit = k == f.fav;
                wk.touch.pass(f.me, hit ? '#e8788a' : '#c98a5a');
                if (hit) tie(f).fav = 1;
                told(
                  f,
                  hit ? [f.love] : [`>${jo(n, '을', '를')} 줬어요. ${jo(f.n, '이', '가')} 좋아하네요.`],
                  hit ? 'loved' : 'present',
                );
              },
            ]),
            ['아니요', close],
          ],
        );
      };
    const w = G.who,
      kid = f.look.s < 0.9,
      cake = birthday(w) && w.cake != new Date().getFullYear();
    if (cake) {
      G.setWho({ ...w, cake: new Date().getFullYear() });
      G.coin += 50;
      G.change();
    }
    speak(
      f.id,
      [
        ...(cake
          ? [`>오늘 ${w.name} 생일이죠! ${jo(f.n, '이', '가')} 먼저 알고 축하해 줬어요. 온기 50 받았어요.`]
          : []),
        (w && (!kid || w.age < 20) && f.i % 2 == 0 ? callOf(w) + ', ' : '') + f.idle[f.i % f.idle.length],
      ],
      [
        [
          '이야기 나누기',
          () => {
            const l = [...f.idle, ...f.more.slice(0, near2(f).i)].reverse();
            told(f, [l[f.i++ % l.length]], 'chat');
          },
        ],
        ['선물하기', give],
        [
          '일 돕기',
          () => {
            close();
            wk.job.start(f.id);
          },
        ],
        ...(pal
          ? [
              [
                who(pal).name + ' 소개하기',
                () => {
                  const l = tell(f.pet, who(pal).name);
                  G.tie(pal, 'meet');
                  told(f, [l], 'show');
                },
              ],
            ]
          : []),
        [
          '가 볼게요',
          () => {
            f.i++;
            close();
          },
        ],
      ],
    );
  };
  // what each villager has told so far
  const people = () => {
    $('folks').innerHTML = Object.values(F)
      .map((f) => {
        const b = near2(f);
        return `<article><h3>${f.n}</h3><small>${W.regions[f.k].name}</small><p>${hearts(b.p, FOLK)} ${b.name}</p><p>${b.i ? `“${f.more[b.i - 1]}”` : '아직 얘기해 본 적이 없어요.'}</p><small>좋아하는 선물: ${tie(f).fav ? X.gifts.find((g) => g[0] == f.fav)[1] : '?'}</small><div class="seg"><button type="button" data-k="${f.id}">찾아가기</button></div></article>`;
      })
      .join('');
    const n = Object.values(F).filter((f) => near2(f).i > 2).length;
    $('folkn').textContent = `친구 ${n} / ${X.folk.length}`;
  };
  // getting to know an animal in any order: four small acts, and once it trusts the player it can come home
  const soft = (t, said, last) => {
    const m = metOf(t.id),
      k = kindOf(t.id),
      a = who(t.id),
      S = X.soft[k],
      full = m.b >= TRUST,
      trust = `믿음 ${Math.min(m.b, TRUST)} / ${TRUST}`;
    if (wk.mate() == t.id) wk.with('');
    speak(
      t.id,
      said
        ? [`${said} ${trust}${full ? '. 이제 데려갈 수 있어요.' : ''}`]
        : ['>' + a.past, `>성격은 ${X.nature[t.id].is}. 아직 가족이 없어요. ${trust}`],
      [
        ...(full
          ? [
              [
                '데려오기',
                () =>
                  speak(
                    t.id,
                    ['>' + t.free],
                    [
                      ['같이 살기', () => finish(t, 'home', 2)],
                      ['더 생각해 볼래요', close],
                    ],
                  ),
              ],
            ]
          : []),
        ...['sit', 'talk', 'snack', 'hand'].map((n) => [
          S.btn?.[n] || X.soft.btn[n],
          () => {
            const f = feelOf(X.nature[t.id], n, m.b > 12),
              g = warm(k, n, m.b, last, f.mul, X.nature[t.id].mind[2]);
            if (!full) m.b += g;
            save();
            if (g) SND.fx('note', { v: 0.3 });
            soft(t, g ? f.line || S[n] : S.no, n);
          },
        ]),
        [
          '가 볼게요',
          () => {
            close();
            paint();
          },
        ],
      ],
    );
  };
  const meet = (x) => {
    if (talk) return;
    if (x.o) return x.o.go();
    if (x.id[0] == '#') return wk.job.act(x.id);
    const t = x.t,
      f = F[x.id];
    if (f) {
      f.me.root.rotation.y = Math.atan2(wk.P.x - f.p[0], wk.P.z - f.p[2]);
      const n = performance.now() / 1000;
      f.me.wave = n + 1.3;
      wk.me.p.wave = n + 1.1;
    }
    if (!t) return chat(f);
    if (!f && !now(t).at) return soft(t);
    const s = now(t),
      me = f ? f.id : t.id,
      lines = (AIR.kind == 'rain' && s.rain) || s.say,
      go = (g) => {
        onward(t, g);
        save();
        SND.fx('note', { v: 0.4 });
        if (f) G.link('n:' + f.id, 'help', FOLK);
        paint();
        $('wsay').textContent = '만남 수첩에 적어 뒀어요. ' + now(t).hint;
      };
    if (wk.mate() == t.id) wk.with('');
    if (metOf(t.id).s == t.steps.length - 1)
      return speak(
        me,
        lines,
        ['home', 'away'].map((e) => [t[e][0], () => finish(t, e)]),
      );
    if (!s.pick) return speak(me, [...lines, ...(s.then || [])], [], () => go(0));
    speak(
      me,
      lines,
      s.pick.map(([n, r, g]) => [n, () => speak(me, [...r, ...(s.then || [])], [], () => go(g))]),
    );
  };
  // name above each villager, with a mark when there is something to hear
  const tags = [];
  const label = (v, k) => {
    const R = !wk.room() && reg[k],
      used = [],
      l = [
        ...(R
          ? [
              ...R.folk.map((f) => ({ id: f.id, n: f.n, p: f.p, h: 1.62 * (f.look.s || 1), t: due(f.id) })),
              ...L.filter((t) => t.region == k && R.pets[t.id]?.root.visible).map((t) => ({
                id: '@' + t.id,
                n: who(t.id).name,
                p: R.pets[t.id].p,
                h: 0.95,
                stray: 1,
              })),
              ...(wk.job?.stops(k) || []).map((s) => ({ id: s.id, n: s.n, p: s.p, h: 0.75, t: 1 })),
            ]
          : []),
        ...wk
          .things()
          .filter(
            (o) => !o.last && (!o.on || o.on()) && (wk.room() || Math.hypot(o.p[0] - wk.P.x, o.p[2] - wk.P.z) < 8),
          ),
      ];
    for (let i = tags.length; i < l.length; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'folk';
      b.tabIndex = -1;
      b.onclick = () => {
        want = b.o.id;
        cool = null;
        const d = b.o.way ? 0 : 0.9;
        wk.go(b.o.p[0] + d, b.o.p[2] + d);
        const n = near(k);
        if (n?.id == want) {
          want = null;
          meet(n);
        }
      };
      host.append(b);
      tags.push(b);
    }
    tags.forEach((b, i) => {
      const o = (b.o = l[i]),
        x = o && (o.stray ? '가족 찾는 중 · ' + o.n : o.n + (o.t ? ' !' : ''));
      if (!o || talk) return void (b.style.display = 'none');
      b.style.display = '';
      if (b.x != x) {
        b.textContent = b.x = x;
        b.classList.toggle('on', !!o.t);
        b.classList.toggle('stray', !!o.stray);
        b.classList.toggle('way', !!o.way);
        b.setAttribute(
          'aria-label',
          o.n + (o.id[0] == '#' || o.way ? ' 쪽으로 가기' : '에게 가기') + (o.stray ? ', 데려올 수 있는 동물' : ''),
        );
      }
      const q = o.lp || o.p,
        [a, c] = v.project(q[0], q[1] + o.h, q[2]);
      /* a door's name gives way to the name of whoever stands there */ if (
        o.way &&
        used.some((u) => Math.abs(u[0] - a) < u[2] + b.offsetWidth / 2 && Math.abs(u[1] - c + 14) < u[3] + 14)
      )
        return void (b.style.visibility = 'hidden');
      b.style.visibility = '';
      b.style.transform = `translate(${a | 0}px,${c | 0}px) translate(-50%,-100%)`;
      if (v.cv.clientWidth > 0 && a > 0 && a < v.cv.clientWidth) used.push([a, c - 14, b.offsetWidth / 2, 14]);
    });
    const own = wk.play && wk.things().find((o) => o.touch == wk.play.o),
      n = own ? { id: own.id, o: own, p: own.p } : near(k);
    if (!n) cool = null;
    if (!talk) {
      if (n && n.id == want) {
        want = null;
        meet(n);
      } else {
        const M = n && n.id != cool && n.o?.menu,
          h = n && n.id != cool ? n.id + (M ? n.o.key() : '') : '';
        if (box.h != h && M) {
          box.h = h;
          const l = M();
          box.className = 'chat' + (l.length > 1 ? ' near' : '');
          box.innerHTML =
            l.length > 1
              ? `<b>${n.o.n}</b><div class="seg">${l.map(([t], i) => `<button type="button" data-j="${i}">${t}</button>`).join('')}</div>`
              : `<button type="button" data-j="0">${l[0][0]}</button>`;
          box.onclick = (e) => {
            const b = e.target.closest('button');
            if (b) {
              l[b.dataset.j][1]();
              wk.v.need = true;
            }
          };
        } else if (box.h != h) {
          box.h = h;
          box.className = 'chat';
          box.innerHTML = h
            ? `<button type="button">${n.o ? n.o.verb : n.id[0] == '@' ? '다가가기' : n.id[0] == '#' ? wk.job.verb() : tell('{과} 이야기하기', F[n.id].n)}</button>`
            : '';
          box.onclick = () => {
            const q = near(wk.rid());
            if (q) meet(q);
          };
        }
      }
    } else box.h = null;
    return used;
  };
  const tick = (k, t) => {
    const R = reg[k];
    if (!R) {
      reg[k] = 0;
      return void setTimeout(build, 900, k);
    }
    if (still && R.drawn) return;
    R.drawn = 1;
    for (const f of R.folk) f.me.tick(t);
    for (const id in R.pets) if (R.pets[id].root.visible) R.pets[id].tick(t);
  };
  // go to where the tale continues: cut to the neighbourhood, then walk the last steps
  const follow = (t) => {
      const s = now(t);
      if (wk.mate() == t.id) wk.with('');
      visit(t.region, s.at ? '@' + t.id : s.who);
    }, // straight to the animal itself, in town or in the shelter
    seek = (t) => (spotOf(t) ? visit(t.region, '@' + t.id) : out.den(t)),
    visit = (k, id) => {
      if (talk) close();
      wk.open(k);
      build(k);
      const p = id[0] == '@' ? reg[k].pets[id.slice(1)].p : F[id].p;
      want = id;
      cool = null;
      wk.jump(p[0] + 0.9, p[2] + 0.9);
      G.page('play');
      wk.menu?.(false);
      $('walkc').focus({ preventScroll: true });
    };
  const face = (id, dark) => {
    if (dark) return '<i class="dim" role="img" aria-label="아직 만나지 못한 동물">?</i>';
    const i = W.dogs.findIndex((d) => d.id == id);
    return `<i style="${
      i >= 0
        ? cellCss('img/dog/px.webp', 3, 2, i)
        : cellCss(
            'img/pets-px.webp',
            2,
            3,
            X.pets.findIndex((p) => p.id == id),
          )
    }" role="img" aria-label="${who(id).name}"></i>`;
  };
  const paint = () => {
    for (const k in reg) if (reg[k]?.put) for (const t of L) if (t.region == k) reg[k].put(t);
    for (const id of ['five', 'four'])
      [...$(id).children]
        .sort((a, b) => G.likes(b.dataset.k) - G.likes(a.dataset.k))
        .forEach((b, i) => {
          b.style.order = i;
          b.hidden = G.likes(b.dataset.k) < 0 && metOf(b.dataset.k).e != 'home';
        });
    $('tales').innerHTML = live()
      .map((t) => {
        const m = metOf(t.id),
          a = who(t.id),
          seen = m.e || m.b || t.steps.slice(0, m.s).some((s) => s.at);
        return `<article class="${m.e ? 'done' : ''}">${face(t.id, !seen)}<div><small>${W.regions[t.region].name}, ${t.way}</small><h3>${t.title}</h3>${m.e ? `<p>${a.name}. ${m.q ? (m.q == 2 ? '마을에서' : '보호소에서') + ' 만나 식구가 됐어요.' : tell(t[m.e][1].slice(1), a.name)}</p>${t[m.e][2] ? `<p class="mail">${t[m.e][2]}</p>` : ''}` : `<p>${now(t).hint}</p>`}<small>${m.e ? (m.e == 'home' ? '우리 식구' : '새 가족에게') : `${m.s} / ${t.steps.length}`}${m.b ? `, 믿음 ${m.b}` : ''}</small><div class="seg"><button type="button" data-k="${t.id}" data-a="${m.e ? 'again' : 'go'}">${m.e ? '다시 만나기' : m.s ? '이어서 가기' : '찾아가기'}</button></div></div></article>`;
      })
      .join('');
    const n = L.filter((t) => metOf(t.id).e).length;
    $('metn').textContent = `${n} / ${live().length}`;
    out.fn.forEach((f) => f());
  };
  $('tales').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const t = L.find((t) => t.id == b.dataset.k);
    if (b.dataset.a == 'again') {
      const m = metOf(t.id);
      Object.assign(m, { s: 0, b: 0 });
      delete m.e;
      save();
      paint();
    }
    follow(t);
  };
  $('folks').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) visit(F[b.dataset.k].k, b.dataset.k);
  };
  people();
  const out = {
    save,
    live,
    due,
    now,
    denOf,
    spotOf,
    seek,
    soft,
    speak,
    close,
    hush: (id) => (cool = id),
    want: (id) => (want = id),
    told: (id, l, act) => told(F[id], l, act),
    to(id, p) {
      want = id;
      cool = null;
      wk.jump(p[0] + 0.5, p[2] + 0.5);
    },
    paint,
    visit,
    tick,
    label,
    follow,
    meet,
    near: () => near(wk.rid()),
    talking: () => talk,
    reg,
    fn: [],
    face,
    key() {
      const n = !talk && near(wk.rid());
      if (n) meet(n);
      return !!n;
    },
  };
  wk.folk = out;
  paint();
  return out;
}
