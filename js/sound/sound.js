// Everything that is heard: music (songs.js), effects, voices and the sounds of the place. Nothing is loaded or played before the first touch, as browsers ask.
// Each sound file starts with a tiny click at 0.03 s. Decoders add a little silence of their own in front, and the click tells how much.
const SND = (globalThis.SND = {
  set: (() => {
    let q = null;
    try {
      q = JSON.parse(localStorage['ongine-sound']);
      if (!q && localStorage['ongine-voice'] == 'off') q = { voice: 0 };
    } catch {
      try {
        if (localStorage['ongine-voice'] == 'off') q = { voice: 0 };
      } catch {}
    }
    return cleanSound(q);
  })(),
  files: {},
  fn: [],
  save() {
    try {
      localStorage['ongine-sound'] = JSON.stringify(this.set);
    } catch {}
    this.level();
    this.fn.forEach((f) => f());
  },
  // the first touch or key makes the sound system; later ones wake it again after a call or a locked screen
  wake() {
    if (!this.set.on || !globalThis.AudioContext) return;
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.bus = {};
      const top = c.createDynamicsCompressor();
      top.threshold.value = -10;
      top.connect(c.destination);
      for (const k of ['music', 'fx', 'voice', 'nature']) (this.bus[k] = c.createGain()).connect(top);
      // a small warm room for the instruments
      const n = (c.sampleRate * 1.5) | 0,
        b = c.createBuffer(2, n, c.sampleRate);
      for (const k of [0, 1]) {
        const d = b.getChannelData(k);
        let l = 0;
        for (let i = 0; i < n; i++) {
          l += (Math.random() * 2 - 1 - l) * 0.35;
          d[i] = l * (1 - i / n) ** 3;
        }
      }
      this.room = c.createConvolver();
      this.room.buffer = b;
      const w = c.createGain();
      w.gain.value = 0.35;
      this.room.connect(w).connect(this.bus.music);
      this.level();
      this.index = fetch('snd/index.json').then((r) => r.json());
      this.load('fx');
      setInterval(() => this.beat(), 250);
    }
    if (this.ctx.state != 'running' && !document.hidden) this.ctx.resume().catch(() => {});
  },
  level() {
    if (!this.ctx) return;
    const s = this.set,
      t = this.ctx.currentTime;
    for (const k in this.bus)
      this.bus[k].gain.setTargetAtTime(
        s.on ? s[k] ** 1.6 * { music: 1.6, fx: 1.6, voice: 1.4, nature: 1.8 }[k] : 0,
        t,
        0.05,
      );
  },
  load(f) {
    return (this.files[f] ||= (async () => {
      const I = await this.index,
        b = await this.ctx.decodeAudioData(await (await fetch(`snd/${f}.mp3`)).arrayBuffer()),
        d = b.getChannelData(0);
      let at = 0;
      for (let i = 0; i < b.sampleRate * 0.14; i++) if (Math.abs(d[i]) > Math.abs(d[at])) at = i;
      return (this.files[f].now = { b, off: at / b.sampleRate - 0.03, I });
    })().catch((e) => {
      console.error(e);
      setTimeout(() => delete this.files[f], 2e4);
      return null;
    }));
  },
  // one effect; several recordings of the same thing take turns
  fx(n, { v = 1, rate = 1, at = 0, bus = 'fx' } = {}) {
    const c = this.ctx,
      f = this.files.fx?.now;
    if (!f || !this.set.on || c.state != 'running') return;
    const l = f.I.fx[n];
    if (!l) return;
    const [s, d] = l[(this.n = (this.n || 0) + 1) % l.length],
      o = c.createBufferSource(),
      g = c.createGain();
    o.buffer = f.b;
    o.playbackRate.value = rate * (0.96 + Math.random() * 0.08);
    g.gain.value = v;
    o.connect(g).connect(this.bus[bus]);
    o.start(c.currentTime + at, s + f.off, d);
  },
  step(ground) {
    this.fx(
      AIR.kind == 'rain' && Math.random() < 0.4
        ? 'puddle'
        : AIR.season == 'autumn' && ground == 'lawn' && Math.random() < 0.25
          ? 'leaves'
          : ground,
      { v: 0.2 + Math.random() * 0.08 },
    );
  },
  // an animal's own voice; the quiet ones only rustle
  cry(id, v = 0.5) {
    const k = kindOf(id),
      o = { bus: 'voice', v };
    if (k == 'dog') {
      const kg = G.KG[id] || 15,
        old = G.st[id]?.age > 9;
      this.fx(kg < 12 ? 'yap' : 'bark', {
        ...o,
        rate: kg < 5 ? 1.25 : kg < 12 ? 1.1 : kg > 25 ? 0.82 : 1.04 - (old ? 0.08 : 0),
      });
      if (Math.random() < 0.5)
        this.fx(kg < 12 ? 'yap' : 'bark', { ...o, v: v * 0.8, rate: kg < 5 ? 1.3 : kg > 25 ? 0.86 : 1.08, at: 0.42 });
    } else if (k == 'cat') this.fx('meow', { ...o, rate: id == 'bam' ? 0.92 : 1.1 });
    else if (k == 'bird') this.fx('bird', o);
    else this.fx('brush', { v: v * 0.3, rate: 1.2 });
  },
  // what is heard while one of the close-up moments plays
  act(n, id) {
    const k = kindOf(id),
      r = (f, c, gap, o) => {
        for (let i = 0; i < c; i++) this.fx(f, { at: 0.5 + i * gap, ...o });
      };
    if (n == 'eat') r('kibble', 8, 0.36, { v: 0.28, rate: 1.3 });
    else if (n == 'water') this.fx('drink', { at: 0.5, v: 0.35 });
    else if (n == 'bath') {
      this.fx('pour', { at: 0.4, v: 0.45 });
      r('splash', 3, 0.9, { v: 0.3 });
    } else if (n == 'brush') r('brush', 4, 0.7, { v: 0.4 });
    else if (n == 'med') this.fx('spoon', { v: 0.3 });
    else if (n == 'ball') r('ball', 5, 0.63, { v: 0.45 });
    else if (n == 'purr' || (n == 'nap' && k == 'cat')) this.fx('purr', { v: 0.6, at: 0.3, bus: 'voice' });
    else if (n == 'sing') r('bird', 2, 1.6, { v: 0.5, bus: 'voice' });
    else if (n == 'shake') this.fx(k == 'bird' ? 'flap' : 'brush', { v: 0.5, rate: 1.2 });
    else if (n == 'play' || (n == 'pet' && Math.random() < 0.4)) this.cry(id, 0.35);
  },
  // music: notes are handed over a little ahead of time, so a busy picture never breaks the tune
  async play(id) {
    const s = SONGS.find((s) => s.id == id),
      me = (this.run = (this.run || 0) + 1);
    this.now = id;
    this.fn.forEach((f) => f());
    const was = this.tune;
    if (was) {
      was.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
      this.tune = null;
    }
    const lead = this.set.lead || s.lead;
    await Promise.all(
      [...new Set([lead, s.comp, s.low || 'bass', ...(s.drum ? ['drums'] : [])])].map((f) => this.load(f)),
    );
    if (this.run != me) return;
    const out = this.ctx.createGain();
    out.gain.value = s.vol || 1;
    out.connect(this.bus.music);
    out.connect(this.room);
    this.tune = { s, lead, out, score: scoreOf(s), i: 0, pos: 0, t: this.ctx.currentTime + 0.25 };
  },
  hit(n, out, t, v) {
    const F = this.files.drums?.now,
      l = F?.I.drum[n];
    if (!l) return;
    const c = this.ctx,
      o = c.createBufferSource(),
      g = c.createGain();
    o.buffer = F.b;
    g.gain.value = v;
    o.connect(g).connect(out);
    o.start(t, l[0] + F.off, l[1]);
  },
  note(f, out, m, t, d, v) {
    const F = this.files[f]?.now;
    if (!F) return;
    const L = F.I.inst[f],
      [k, s, l] = L.reduce((a, b) => (Math.abs(b[0] - m) < Math.abs(a[0] - m) ? b : a)),
      c = this.ctx,
      o = c.createBufferSource(),
      g = c.createGain(),
      r = 2 ** ((m - k) / 12),
      e = Math.min(l / r, d + 0.5);
    o.buffer = F.b;
    o.playbackRate.value = r;
    g.gain.setValueAtTime(v, t);
    g.gain.setValueAtTime(v, t + Math.max(0.05, e - 0.35));
    g.gain.linearRampToValueAtTime(0, t + e);
    o.connect(g).connect(out);
    o.start(t, s + F.off, l);
    o.stop(t + e);
  },
  beat() {
    const c = this.ctx,
      s = this.set;
    if (c.state != 'running') return;
    if (!s.on || !s.music) {
      if (this.tune) {
        this.tune.out.gain.setTargetAtTime(0, c.currentTime, 0.3);
        this.tune = null;
        this.now = '';
      }
    } else {
      const L = this.scene ? [this.scene] : s.song == 'auto' ? songsFor(this.where(), AIR) : [s.song];
      if (!L.includes(this.now) || (this.tune && (s.lead || this.tune.s.lead) != this.tune.lead))
        this.play(L.includes(this.now) ? this.now : L[(Math.random() * L.length) | 0]);
      const q = this.tune;
      if (q) {
        const e = 30 / q.s.bpm / s.pace;
        if (q.t < c.currentTime - 0.5) q.t = c.currentTime + 0.1;
        for (;;) {
          const n = q.score.notes[q.i];
          if (!n) {
            q.t += (q.score.len - q.pos) * e;
            q.i = q.pos = 0;
            if (L.length > 1) {
              q.out.gain.setTargetAtTime(0, q.t, 0.6);
              this.tune = null;
              this.play(L[(L.indexOf(this.now) + 1) % L.length]);
              return;
            }
            continue;
          }
          const t = q.t + (n[0] - q.pos) * e;
          if (t > c.currentTime + 0.9) break;
          q.t = t;
          q.pos = n[0];
          q.i++;
          const [b, p, m, d, v] = n,
            off = q.s.swing && Math.abs((b % 2) - 1) < 0.2 ? e * 0.28 : 0;
          if (!s.tune && (p == 'lead' || p == 'echo')) continue;
          if (p == 'drum') this.hit(m, q.out, t + off, v * (0.85 + Math.random() * 0.3));
          else
            this.note(
              p == 'bass'
                ? q.s.low || 'bass'
                : p == 'comp'
                  ? q.s.comp
                  : p == 'echo'
                    ? q.s.comp == 'pizz'
                      ? 'pizz'
                      : q.s.comp
                    : q.lead,
              q.out,
              m,
              t + off + Math.random() * 0.012,
              d * e,
              v * (0.9 + Math.random() * 0.2) * (p == 'bass' ? 0.75 : p == 'comp' ? 0.8 : 1),
            );
        }
      }
    }
    this.place();
  },
  where() {
    const w = globalThis.book?.wk;
    return w?.nav() ? w.like() : G.who?.region || 'hill';
  },
  // the place: rain, sea, birds, crickets or a street, softer when a page is open and from under the roof at home
  place() {
    const r = this.where(),
      wet = AIR.kind == 'rain',
      home = G.at == 'home',
      n = wet
        ? home
          ? 'rainroof'
          : 'rain'
        : AIR.kind == 'snow'
          ? 'wind'
          : r == 'sea'
            ? 'sea'
            : r == 'city'
              ? 'street'
              : AIR.mood == 'night'
                ? 'cricket'
                : 'birds',
      v = ['play', 'yard', 'title'].includes(G.at) || (wet && home) ? 1 : 0.35,
      c = this.ctx,
      on = this.set.nature > 0 && this.set.on;
    if (this.bed && (this.bed.n != n || !on)) {
      const b = this.bed;
      this.bed = null;
      b.g.gain.setTargetAtTime(0, c.currentTime, 0.7);
      b.o.stop(c.currentTime + 5);
    }
    if (on && !this.bed) {
      const F = this.load('amb-' + n) && this.files['amb-' + n]?.now;
      if (!F) return;
      const o = c.createBufferSource(),
        g = c.createGain();
      o.buffer = F.b;
      o.loop = true;
      o.loopStart = 0.3 + F.off;
      o.loopEnd = 0.3 + F.off + F.I.amb[n];
      g.gain.value = 0;
      o.connect(g).connect(this.bus.nature);
      o.start(0, 0.3 + F.off);
      this.bed = { n, o, g };
    }
    this.bed?.g.gain.setTargetAtTime(v, c.currentTime, 0.9);
  },
});
// Villagers babble while their words appear. A letter is taken apart: the opening consonant gives a breath, a click or a hum, the vowel is shaped by three filters. Each speaker keeps one pitch.
const VOWEL = {
  a: [800, 1300, 2600],
  e: [550, 1900, 2600],
  v: [600, 1000, 2500],
  o: [450, 800, 2500],
  u: [350, 750, 2400],
  x: [380, 1400, 2400],
  i: [300, 2300, 3000],
};
const KANA =
  'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもや-ゆ-よらりるれろわ---をがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ';
globalThis.VOICE = {
  vowel(c) {
    const i = c.charCodeAt(0) - 44032,
      // kana stand in rows of five vowels; other signs get one of them by their number
      kana = KANA.indexOf(String.fromCharCode(c.charCodeAt(0) - (c >= 'ァ' && c <= 'ヶ' ? 96 : 0)));
    if (/[aeiou]/i.test(c)) return c.toLowerCase();
    if (kana >= 0) return 'aiueo'[kana % 5];
    if (c >= '一' && c <= '鿿') return 'aiueo'[c.charCodeAt(0) % 5];
    return i >= 0 && i < 11172 ? 'aeaeveveoaeeouveiuxxi'[((i / 28) | 0) % 21] : '';
  },
  // s: hissed, p: burst, m: hummed, -: open
  start(c) {
    const i = c.charCodeAt(0) - 44032;
    return i >= 0 && i < 11172 ? 'ppmppmmppss-sssppps'[(i / 588) | 0] : '';
  },
  pitch: (id) => 150 + [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 181, 7),
  get a() {
    const c = SND.ctx;
    return SND.set.on && SND.set.voice && c?.state == 'running' ? c : null;
  },
  wake() {
    SND.wake();
  },
  // the trainer's click, and a car going by at one of four volumes
  click() {
    const a = SND.ctx;
    if (!SND.set.on || a?.state != 'running') return;
    for (const d of [0, 0.045]) {
      const o = a.createOscillator(),
        g = a.createGain(),
        t = a.currentTime + d;
      o.type = 'square';
      o.frequency.value = d ? 1900 : 2700;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
      o.connect(g).connect(SND.bus.fx);
      o.start(t);
      o.stop(t + 0.02);
    }
  },
  car(n) {
    const a = SND.ctx;
    if (!SND.set.on || a?.state != 'running') return;
    const t = a.currentTime,
      o = a.createOscillator(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(78, t);
    o.frequency.linearRampToValueAtTime(58, t + 1.8);
    f.type = 'lowpass';
    f.frequency.value = 260;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime([0.015, 0.03, 0.06, 0.11][n], t + 0.8);
    g.gain.linearRampToValueAtTime(0, t + 1.8);
    o.connect(f).connect(g).connect(SND.bus.fx);
    o.start(t);
    o.stop(t + 1.8);
  },
  hiss() {
    const a = SND.ctx;
    if (!this.n) {
      const n = (this.n = a.createBuffer(1, a.sampleRate * 0.2, a.sampleRate)),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return this.n;
  },
  say(c, hz) {
    const v = this.vowel(c),
      a = this.a;
    if (!v || !a) return;
    const k = this.start(c),
      t = a.currentTime,
      u = t + (k == 's' ? 0.028 : k == 'p' ? 0.012 : 0),
      o = a.createOscillator(),
      g = a.createGain();
    if (k == 's' || k == 'p') {
      const n = a.createBufferSource(),
        f = a.createBiquadFilter(),
        e = a.createGain(),
        l = k == 's' ? 0.045 : 0.014;
      n.buffer = this.hiss();
      f.type = 'bandpass';
      f.frequency.value = k == 's' ? 5200 : 1800;
      f.Q.value = 0.8;
      e.gain.setValueAtTime(k == 's' ? 0.12 : 0.22, t);
      e.gain.linearRampToValueAtTime(0, t + l);
      n.connect(f).connect(e).connect(SND.bus.voice);
      n.start(t, Math.random() * 0.1, l);
    }
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(hz * (0.95 + Math.random() * 0.12), u);
    o.frequency.linearRampToValueAtTime(hz * 0.94, u + 0.09);
    VOWEL[v].forEach((f, i) => {
      const b = a.createBiquadFilter(),
        e = a.createGain();
      b.type = 'bandpass';
      b.Q.value = 5 + i * 2;
      e.gain.value = [1, 0.8, 0.3][i];
      if (k == 'm') b.frequency.setValueAtTime([260, 900, 2200][i], u);
      else b.frequency.setValueAtTime(f * 1.12, u);
      b.frequency.linearRampToValueAtTime(f * 1.12, u + 0.03);
      o.connect(b).connect(e).connect(g);
    });
    g.gain.setValueAtTime(0, u);
    g.gain.linearRampToValueAtTime(0.5, u + 0.014);
    g.gain.linearRampToValueAtTime(0, u + 0.092);
    g.connect(SND.bus.voice);
    o.start(u);
    o.stop(u + 0.1);
  },
};
// the sound page, and the sounds every page shares
function soundRoom({ $, seg }) {
  const s = SND.set,
    BAR = [
      ['music', '음악'],
      ['nature', '자연 소리', '비, 파도, 새, 풀벌레, 거리'],
      ['fx', '효과음', '발소리, 물건, 단추'],
      ['voice', '말소리', '이웃과 동물의 목소리'],
    ];
  // the same sliders on the sound page and in the menu of the walking screen
  const vols = [$('svol'), $('wvol')];
  vols[0].innerHTML = vols[1].innerHTML = BAR.map(
    ([k, n, d]) =>
      `<label><span>${n}${d ? ` <small>${d}</small>` : ''}</span><input type="range" min="0" max="100" step="5" data-k="${k}"><output></output></label>`,
  ).join('');
  const paint = () => {
    for (const i of document.querySelectorAll('#svol input, #wvol input')) {
      i.value = Math.round(s[i.dataset.k] * 100);
      i.nextElementSibling.value = i.value;
    }
    $('mute').textContent = $('sonoff').textContent = s.on ? '소리 끄기' : '소리 켜기';
    $('sound').classList.toggle('off', !s.on);
    $('songs').innerHTML = [
      ['auto', '알아서 고르기', '마을, 날씨, 시간에 맞춰 바뀌어요'],
      ...SONGS.map((q) => [q.id, q.n, q.s]),
    ]
      .map(
        ([k, n, d]) =>
          `<button type="button" class="card" data-k="${k}" aria-pressed="${k == s.song}"><b>${n}</b><span>${d}</span></button>`,
      )
      .join('');
    // in the menu of the walk only the song that plays shows, until the list is unfolded
    const pick = s.song == 'auto' ? '알아서 고르기' : SONGS.find((q) => q.id == s.song).n,
      on = SONGS.find((q) => q.id == SND.now)?.n;
    $('wnow').textContent = !s.on || !s.music ? '음악이 꺼져 있어요.' : on && on != pick ? `${pick}: ${on}` : pick;
    $('wsongs').innerHTML = [['auto', '알아서 고르기'], ...SONGS.map((q) => [q.id, q.n])]
      .map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k == s.song}">${n}</button>`)
      .join('');
    $('snow').textContent =
      !s.on || !s.music
        ? '음악이 꺼져 있어요.'
        : SND.now
          ? `지금 나오는 곡: ${SONGS.find((q) => q.id == SND.now).n}`
          : '';
  };
  vols[0].oninput = vols[1].oninput = (e) => {
    s[e.target.dataset.k] = e.target.value / 100;
    paint();
    SND.level();
  };
  vols[0].onchange = vols[1].onchange = (e) => {
    const k = e.target.dataset.k;
    SND.save();
    if (k == 'fx') SND.fx('coin', { v: 0.5 });
    if (k == 'voice') [...'안녕하세요'].forEach((c, i) => setTimeout(() => VOICE.say(c, 230), i * 90));
  };
  $('songs').onclick = $('wsongs').onclick = (e) => {
    const k = e.target.closest('button')?.dataset.k;
    if (!k) return;
    s.song = k;
    SND.save();
    e.currentTarget.querySelector(`[data-k=${k}]`).focus({ preventScroll: true });
  };
  seg('slead', LEADS, s.lead, (k) => {
    s.lead = k;
    SND.save();
  });
  seg('space', PACES, s.pace, (k) => {
    s.pace = +k;
    SND.save();
  });
  seg(
    'stune',
    [
      [1, '가락까지'],
      ['', '반주만'],
    ],
    s.tune ? 1 : '',
    (k) => {
      s.tune = !!k;
      SND.save();
    },
  );
  const flip = () => {
    s.on = !s.on;
    SND.save();
    SND.wake();
  };
  $('mute').onclick = $('sonoff').onclick = flip;
  SND.fn.push(paint);
  paint();
  for (const t of ['pointerup', 'keydown']) addEventListener(t, () => SND.wake(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? SND.ctx?.suspend() : SND.ctx && SND.wake()));
  const OPEN = { home: ['door', 0.4], shop: ['buy', 0.3], notes: ['open', 0.4], pick: ['open', 0.4] };
  document.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const o = OPEN[b.dataset.go];
      SND.fx(...(o ? [o[0], { v: o[1] }] : ['tap', { v: 0.35 }]));
    },
    true,
  );
  let coin = G.coin;
  G.fn.push(() => {
    if (G.coin > coin) SND.fx('coin', { v: 0.4, at: 0.05 });
    else if (G.coin < coin) SND.fx('good', { v: 0.35 });
    coin = G.coin;
  });
}
