// Photos: a quiet screen with only a shutter, and the album that keeps what was taken. The pictures stay in this browser and can be saved as files.
const PHOTOS = {
  MAX: 200,
  // a picture taken at this size at most, so that two hundred of them still fit
  size(w, h, max = 1440) {
    const k = Math.min(1, max / Math.max(w, h));
    return [Math.round(w * k), Math.round(h * k)];
  },
  file: (p) =>
    `ongine-${new Date(p.t - new Date(p.t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10)}-${p.id}.jpg`,
  open: () =>
    new Promise((y, n) => {
      const r = indexedDB.open('ongine.photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id', autoIncrement: true });
      r.onsuccess = () => y(r.result);
      r.onerror = () => n(r.error);
    }),
  // one request in its own transaction; settled when it is really written
  async run(mode, f) {
    const db = await (PHOTOS.db ||= PHOTOS.open().catch((e) => {
      PHOTOS.db = null;
      throw e;
    }));
    return new Promise((y, n) => {
      const t = db.transaction('p', mode),
        r = f(t.objectStore('p'));
      t.oncomplete = () => y(r.result);
      t.onabort = t.onerror = () => n(t.error);
    });
  },
};
globalThis.PHOTOS = PHOTOS;
function album(W, { $, seg, wk, cl, family }) {
  const who = (id) => G.all.find((a) => a.id == id)?.name || '',
    el = $('play'),
    say = (s) => ($('phsay').textContent = s);
  // draws the layers on top of each other and puts the picture in the album
  const keep = async (layers, pixel, note, back = '#f7efe0', night = false) => {
    if ((await PHOTOS.run('readonly', (s) => s.count())) >= PHOTOS.MAX)
      throw Object.assign(new Error('full'), { full: 1 });
    const a = layers[0],
      [w, h] = pixel ? [a.width * 8, a.height * 8] : PHOTOS.size(a.width, a.height),
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = w;
    c.height = h;
    g.imageSmoothingEnabled = !pixel;
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    for (const l of layers) if (l.width && l.height) g.drawImage(l, 0, 0, w, h);
    if (night) {
      // a longer exposure: the picture laid over itself
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = 0.45;
      g.drawImage(c, 0, 0);
    }
    const b = await new Promise((y) => c.toBlob(y, 'image/jpeg', 0.9));
    if (!b) throw new Error('no picture');
    navigator.storage?.persist?.().catch(() => {});
    return PHOTOS.run('readwrite', (s) => s.add({ t: Date.now(), b, w, h, ...note }));
  };
  const fail = (e) => {
    console.error(e);
    return e.full
      ? '사진첩이 꽉 찼어요. 몇 장 지우면 또 찍을 수 있어요.'
      : '사진을 저장하지 못했어요. 기기에 자리가 있는지 봐 주세요.';
  };
  const flash = () => {
    SND.fx('shutter', { v: 0.5 });
    const f = $('flash');
    f.classList.remove('on');
    void f.offsetWidth;
    f.classList.add('on');
  };
  // the camera in the village
  const POSE = ['stand', 'sit', 'lie'];
  let old = 1,
    n = 0,
    busy = false;
  const shoot = (on) => {
    if (on == !!wk.shoot || (on && (((wk.hold || wk.play) && !wk.play?.fun) || !wk.nav()))) return;
    wk.shoot = on ? snap : null;
    wk.still = '';
    n = 0;
    wk.menu(false);
    wk.quiet(on);
    el.classList.toggle('shoot', on);
    el.classList.toggle('dark', on && dark());
    if (on) {
      old = wk.look;
      wk.look = Math.max(old, 1.5);
      say('');
      $('phsnap').focus({ preventScroll: true });
    } else {
      wk.look = old;
      $('walkc').focus({ preventScroll: true });
    }
    wk.v.need = true;
  };
  const snap = async () => {
    if (busy) return;
    busy = true;
    try {
      flash();
      const rid = wk.rid(),
        ids = [
          wk.mate(),
          ...wk
            .things()
            .filter((o) => o.touch && !o.touch.mate && seen(o.p))
            .map((o) => o.touch.id),
        ].filter(Boolean);
      await keep(
        [wk.v.cv, ...(!wk.room() && wk.v.fall ? [wk.v.fall.c] : [])],
        false,
        {
          at: W.regions[rid].name,
          who: ids.map(who).filter(Boolean),
        },
        wk.room() ? '#3a302b' : skyHex(),
        dark(),
      );
      say('찰칵! 사진첩에 넣었어요.');
    } catch (e) {
      say(fail(e));
    }
    busy = false;
  };
  const dark = () => !wk.room() && wk.v.mood == 'night',
    seen = (p) => {
      const [x, y] = wk.v.project(...p),
        c = wk.v.cv;
      return x > 0 && y > 0 && x < c.clientWidth && y < c.clientHeight;
    };
  $('wphoto').onclick = () => shoot(true);
  $('phsnap').onclick = snap;
  $('phout').onclick = () => shoot(false);
  $('phpose').onclick = () => {
    wk.still = POSE[++n % 3];
    wk.v.need = true;
  };
  $('phlook').onclick = () => wk.face();
  $('phturn').onclick = () => $('turn').click();
  addEventListener(
    'keydown',
    (e) => {
      if (e.key == 'Escape' && wk.shoot) {
        e.stopImmediatePropagation();
        shoot(false);
      }
    },
    true,
  );
  // the close-up has its own shutter
  $('clphoto').onclick = async () => {
    const b = $('clphoto');
    b.disabled = true;
    try {
      flash();
      await keep([cl.v.cv], !PAPER, { at: '집', who: [who(cl.id())] });
      b.textContent = '사진첩에 넣었어요';
    } catch (e) {
      b.textContent = fail(e);
    }
    setTimeout(() => {
      b.disabled = false;
      b.textContent = '사진 찍기';
    }, 1600);
  };
  // the album
  let L = [],
    U = [],
    open = null;
  const day = (t) => new Intl.DateTimeFormat(globalThis.LANG || 'ko', { dateStyle: 'long' }).format(t),
    line = (p) => [day(p.t), p.at, p.who.join(', ')].filter(Boolean).join(' · ');
  const paint = async () => {
    try {
      L = (await PHOTOS.run('readonly', (s) => s.getAll())).reverse();
    } catch (e) {
      console.error(e);
      $('phnone').hidden = false;
      $('phnone').textContent = '이 브라우저에서는 사진첩을 쓸 수 없어요. 비공개 창이면 보통 창으로 열어 주세요.';
      return;
    }
    U.forEach(URL.revokeObjectURL);
    U = L.map((p) => URL.createObjectURL(p.b));
    $('phn').textContent = L.length ? `${L.length} / ${PHOTOS.MAX}` : '';
    $('phnone').hidden = !!L.length;
    $('phgrid').replaceChildren(
      ...L.map((p, i) => {
        const b = document.createElement('button'),
          m = new Image();
        b.type = 'button';
        m.loading = 'lazy';
        m.src = U[i];
        m.alt = line(p);
        const s = document.createElement('span');
        s.textContent = p.who.join(', ') || p.at;
        b.append(m, s);
        b.onclick = () => look(i);
        return b;
      }),
    );
  };
  const look = (i) => {
    open = i;
    $('phimg').src = U[i];
    $('phimg').alt = $('phcap').textContent = line(L[i]);
    $('phdel').textContent = '지우기';
    $('phprev').disabled = !i;
    $('phnext').disabled = i == L.length - 1;
    if (!$('photo').open) $('photo').showModal();
  };
  $('phprev').onclick = () => look(open - 1);
  $('phnext').onclick = () => look(open + 1);
  $('phclose').onclick = () => $('photo').close();
  $('phdel').onclick = async () => {
    const b = $('phdel');
    // asked on the button itself: the second press deletes
    if (b.textContent != '진짜 지울래요') return void (b.textContent = '진짜 지울래요');
    await PHOTOS.run('readwrite', (s) => s.delete(L[open].id));
    $('photo').close();
    paint();
  };
  $('phsave').onclick = async () => {
    const p = L[open],
      f = new File([p.b], PHOTOS.file(p), { type: 'image/jpeg' });
    // a phone's own sheet puts it in its gallery
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] }))
      return void navigator.share({ files: [f] }).catch(() => {});
    const a = document.createElement('a');
    a.href = U[open];
    a.download = f.name;
    a.click();
  };
  onShow.photos = paint;
  return { shoot, snap, paint };
}
