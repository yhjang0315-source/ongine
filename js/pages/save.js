// Carrying the game to another device: as a file, or through an account once CLOUD is filled in (server/setup.sql makes the other side).
// Everything that belongs to the game itself. City, weather, sound, language and art style stay with the device.
globalThis.SAVE = [
  'ongine',
  ...['who', 'me', 'met', 'names', 'ties', 'taste', 'skill', 'craft', 'room', 'found'].map((k) => 'ongine-' + k),
];
// the address of the Supabase project and its publishable key (never the secret one); without them there is no login
globalThis.CLOUD ??= { url: '', key: '' };
globalThis.packSave = () => Object.fromEntries(SAVE.map((k) => [k, stored(k)]).filter(([, v]) => v != null));
// A file may come from anyone and its texts end up in the page: whatever could act as markup is refused, not repaired.
globalThis.readSave = (d) => {
  const plain = (v) =>
    typeof v == 'string'
      ? !/[<>&"'`]/.test(v)
      : !v || typeof v != 'object' || Object.entries(v).every(([k, q]) => plain(k) && plain(q));
  try {
    const out = {};
    for (const k of SAVE)
      if (d[k] != null) {
        if (typeof d[k] != 'string' || d[k].length > 4e5 || !plain(JSON.parse(d[k]))) return null;
        out[k] = d[k];
      }
    const [coin, own, st, , , kin] = JSON.parse(out.ongine);
    return cleanWho(JSON.parse(out['ongine-who']))?.done &&
      Number.isFinite(coin) &&
      coin >= 0 &&
      Array.isArray(own) &&
      Array.isArray(kin) &&
      st.bori
      ? out
      : null;
  } catch {
    return null;
  }
};
const putSave = (d) => {
  for (const k of SAVE) d[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, d[k]);
};
// Tells whether two games differ by something the player did: hunger, energy and the like change by themselves and do not count.
globalThis.sumSave = (d) => {
  const q = { ...d };
  try {
    const a = JSON.parse(q.ongine);
    a[2] = Object.entries(a[2]).map(([k, s]) => [k, s.bond, s.wear]);
    q.ongine = JSON.stringify(a);
  } catch {}
  let h = 2166136261;
  for (const c of SAVE.map((k) => q[k] ?? '').join('\n')) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
};
// What to do when the account and this device meet: 'push' this game, 'take' the other one, 'ask' or nothing.
// `last` is the state both agreed on before: its number and its sum.
globalThis.meetSave = (row, last, mine, sum) => {
  if (!row) return mine ? 'push' : '';
  if (last?.rev == row.rev) return mine && last.sum != sum ? 'push' : '';
  return !mine || last?.sum == sum ? 'take' : 'ask';
};
const briefSave = (d) => {
  const a = JSON.parse(d.ongine);
  return `${cleanName(JSON.parse(d['ongine-who']).name)}, 식구 ${a[5].length}, ${a[0]}코인`;
};
function carry({ $ }) {
  // a page inside another page, like the design book, cannot go to the login page and back
  if (self != top) CLOUD.url = '';
  const box = $('carry'),
    say = (t) => ($('carrysay').textContent = t),
    mine = () => readSave(packSave());
  // two ways and a way out: true, false, or null when the dialog was only closed
  const which = (q, p, a, b) =>
    new Promise((ok) => {
      const d = $('which');
      $('whichq').textContent = q;
      $('whichp').textContent = p;
      let r = null;
      for (const [id, t, v] of [
        ['whicha', a, true],
        ['whichb', b, false],
      ]) {
        $(id).textContent = t;
        $(id).onclick = () => {
          r = v;
          d.close();
        };
      }
      d.onclose = () => ok(r);
      if (!d.open) d.showModal();
    });
  // the whole game is read while loading, so a new one starts the page again
  const put = (d) => {
    const old = packSave();
    try {
      putSave(d);
    } catch {
      putSave(old);
      say('저장 공간이 모자라서 못 넣었어요. 원래 기록은 그대로예요.');
      return false;
    }
    location.reload();
    return true;
  };
  const open = () => {
    say('');
    $('saveout').disabled = !mine();
    paint();
    box.showModal();
  };
  for (const b of document.querySelectorAll('[data-carry]')) {
    b.onclick = open;
    if (CLOUD.url) b.textContent = $('carryq').textContent = '로그인과 기록';
  }
  $('carryno').onclick = () => box.close();
  $('saveout').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ game: 'ongine', at: new Date().toISOString(), data: mine() })], {
        type: 'application/json',
      }),
    );
    a.download = `ongine-${new Date().toLocaleDateString('sv')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    say('파일로 받았어요. 다른 기기에서 ‘기록 넣기’로 고르세요.');
  };
  $('savein').onclick = () => $('savefile').click();
  $('savefile').onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    let d = null;
    try {
      if (f.size < 2e6) d = readSave(JSON.parse(await f.text()).data);
    } catch {}
    if (!d) return say('온기네 기록 파일이 아니거나 깨졌어요.');
    const m = mine();
    if (
      m &&
      !(await which(
        '이 기록을 넣을까요?',
        `넣을 기록: ${briefSave(d)}\n지금 기록: ${briefSave(m)}\n지금 기록은 지워져요.`,
        '넣기',
        '아니요',
      ))
    )
      return;
    put(d);
  };

  // ---- the account ----
  const load = (k) => {
      try {
        return JSON.parse(stored(k));
      } catch {
        return null;
      }
    },
    keep = (k, v) => {
      try {
        v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k);
      } catch {}
    },
    me = () => load('ongine-login'),
    forget = () => {
      keep('ongine-login');
      keep('ongine-sync');
    };
  const paint = () => {
    const u = me();
    $('acc').hidden = !CLOUD.url;
    $('accp').textContent = u
      ? `${u.mail} 계정이에요. 하던 게임이 저절로 올라가요.`
      : '로그인하면 다른 폰이나 PC에서도 하던 게임을 이어서 해요. 로그인 없이도 전부 할 수 있어요.';
    $('accin').hidden = !!u;
    $('accout').hidden = $('accdel').hidden = !u;
  };
  if (!CLOUD.url) return;
  for (const p of document.querySelectorAll('[data-cloud]')) p.hidden = false;
  const call = (path, o = {}, at) =>
      fetch(CLOUD.url + path, {
        ...o,
        headers: {
          apikey: CLOUD.key,
          'Content-Type': 'application/json',
          ...(at && { Authorization: 'Bearer ' + at }),
          ...o.headers,
        },
      }),
    enter = async (kind, body) => {
      const r = await call('/auth/v1/token?grant_type=' + kind, { method: 'POST', body: JSON.stringify(body) });
      if (!r.ok) {
        // refused for good, unlike a busy or unreachable server
        if (r.status >= 400 && r.status < 500 && r.status != 429) forget();
        throw Error(r.status);
      }
      const q = await r.json();
      const u = {
        id: q.user.id,
        mail: q.user.email,
        at: q.access_token,
        re: q.refresh_token,
        till: Date.now() + q.expires_in * 1000,
      };
      keep('ongine-login', u);
      return u;
    },
    // one tab at a time, because a refresh token works once
    token = () => {
      const f = async () => {
        const u = me();
        if (!u) throw Error('out');
        return u.till - Date.now() > 60000 ? u.at : (await enter('refresh_token', { refresh_token: u.re })).at;
      };
      return navigator.locks ? navigator.locks.request('ongine-login', f) : f();
    },
    api = async (path, o) => {
      const r = await call('/rest/v1/' + path, o, await token());
      if (!r.ok) throw Error(r.status);
      return r.status == 204 ? null : r.json();
    };
  const b64 = (a) =>
    btoa(String.fromCharCode(...new Uint8Array(a)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  $('accin').onclick = async () => {
    const v = b64(crypto.getRandomValues(new Uint8Array(48)));
    keep('ongine-pkce', v);
    location.href =
      `${CLOUD.url}/auth/v1/authorize?` +
      new URLSearchParams({
        provider: 'google',
        redirect_to: location.origin + location.pathname,
        code_challenge: b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))),
        code_challenge_method: 's256',
      });
  };
  let busy = false,
    later = false;
  const agreed = (rev, d) => keep('ongine-sync', { id: me()?.id, rev, sum: sumSave(d) });
  const send = async (rev, o) => {
    const d = packSave(),
      body = JSON.stringify({ data: d, rev: rev + 1, at: new Date().toISOString() }),
      q = { body, headers: { Prefer: 'return=representation' }, keepalive: !!o?.last && body.length < 2e4 };
    // only over the state this device knows, so that another device is never written over unseen
    const r = rev
      ? await api(`saves?rev=eq.${rev}&select=rev`, { ...q, method: 'PATCH' })
      : await api('saves?select=rev', { ...q, method: 'POST' });
    if (r.length) agreed(r[0].rev, d);
  };
  const sync = async (o) => {
    if (busy || later || !me()) return;
    busy = true;
    try {
      const last = load('ongine-sync'),
        known = last?.id == me().id ? last : null,
        sum = sumSave(packSave());
      // nothing new here: only ask the server when the page is looked at again
      if (known && known.sum == sum && !o?.look) return;
      const [row] = o?.last && known ? [known] : await api('saves?select=rev,data'),
        m = mine();
      let what = meetSave(row, known, !!m, sum);
      const other = what == 'take' || what == 'ask' ? readSave(row.data) : null;
      if (!what || (what != 'push' && !other)) return;
      // a page that is being played is not swapped without a word
      if (what == 'take' && m && G.at != 'title') what = 'ask';
      if (what == 'ask') {
        const a = await which(
          '어느 기록으로 할까요?',
          `이 기기: ${briefSave(m)}\n계정: ${briefSave(other)}\n안 고른 기록은 지워져요.`,
          '계정 기록',
          '이 기기 기록',
        );
        if (a == null) return (later = true);
        what = a ? 'take' : 'push';
      }
      if (what == 'push') await send(row?.rev || 0, o);
      else {
        agreed(row.rev, other);
        put(other);
      }
    } catch {
      // no connection or a signed-out account: the game goes on here and the next round tries again
    } finally {
      busy = false;
      paint();
    }
  };
  $('accout').onclick = async () => {
    await sync();
    try {
      await call('/auth/v1/logout?scope=local', { method: 'POST' }, await token());
    } catch {}
    forget();
    paint();
    say('로그아웃했어요. 이 기기 기록은 그대로예요.');
  };
  $('accdel').onclick = async () => {
    if (
      !(await which(
        '계정을 지울까요?',
        '계정과 계정에 올린 기록이 지워져요. 되돌릴 수 없어요. 이 기기 기록은 남아요.',
        '계정 지우기',
        '아니요',
      ))
    )
      return;
    try {
      await api('rpc/delete_me', { method: 'POST', body: '{}' });
      forget();
      say('계정을 지웠어요.');
    } catch {
      say('지금은 못 지웠어요. 인터넷을 확인하고 다시 눌러 주세요.');
    }
    paint();
  };
  setInterval(sync, 20000);
  document.addEventListener('visibilitychange', () => sync(document.hidden ? { last: true } : { look: true }));
  // back from the login page, or an ordinary start
  (async () => {
    const q = new URLSearchParams(location.search),
      v = load('ongine-pkce');
    if (v && (q.has('code') || q.has('error'))) {
      keep('ongine-pkce');
      history.replaceState(null, '', location.pathname);
      try {
        if (!q.has('code')) throw Error('no');
        await enter('pkce', { auth_code: q.get('code'), code_verifier: v });
      } catch {
        open();
        return say('로그인하지 못했어요. 다시 눌러 주세요.');
      }
    }
    sync({ look: true });
  })();
}
