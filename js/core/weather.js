// The sky outside follows the real one: sun height from the clock and the city, season from the date, weather from Open-Meteo.
// Only the chosen city's coordinates are sent. The pure part is shared with check.mjs.
globalThis.CITY = {
  서울: [37.57, 126.98],
  인천: [37.46, 126.71],
  대전: [36.35, 127.38],
  대구: [35.87, 128.6],
  광주: [35.16, 126.85],
  부산: [35.18, 129.08],
  강릉: [37.75, 128.88],
  제주: [33.5, 126.53],
  도쿄: [35.69, 139.69, 'Asia/Tokyo'],
  런던: [51.51, -0.13, 'Europe/London'],
  파리: [48.85, 2.35, 'Europe/Paris'],
  뉴욕: [40.71, -74.01, 'America/New_York'],
  시드니: [-33.87, 151.21, 'Australia/Sydney'],
};
// WMO weather code and cloud cover (%) -> kind and strength
globalThis.skyOf = (c, cloud = 0) =>
  (c >= 71 && c <= 77) || c == 85 || c == 86
    ? ['snow', c == 73 || c == 85 ? 0.8 : c == 75 || c == 86 ? 1 : 0.55]
    : c >= 51
      ? ['rain', c >= 95 || c == 65 || c == 67 || c == 82 ? 1.6 : c == 63 || c == 66 || c == 81 ? 1 : 0.55]
      : c >= 45
        ? ['fog', 1]
        : c == 3 || cloud > 70
          ? ['cloud', 1]
          : ['clear', 1];
// sun height in degrees, good to about a degree
globalThis.sunAt = (t, [lat, lon]) => {
  const d = new Date(t),
    r = Math.PI / 180,
    n = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1,
    e = -23.44 * Math.cos((2 * Math.PI * (n + 9)) / 365.25) * r,
    b = (2 * Math.PI * (n - 81)) / 364,
    eq = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b),
    H = ((d.getUTCHours() * 60 + d.getUTCMinutes() + eq + lon * 4 - 720) / 4) * r;
  return Math.asin(Math.sin(lat * r) * Math.sin(e) + Math.cos(lat * r) * Math.cos(e) * Math.cos(H)) / r;
};
globalThis.timeOf = (h) => (h > 8 ? 'day' : h > -6 ? 'dusk' : 'night');
globalThis.seasonOf = (month, lat) =>
  ['winter', 'spring', 'summer', 'autumn'][((((month % 12) / 3) | 0) + (lat < 0 ? 2 : 0)) % 4];
const SEASON = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' },
  KIND = { clear: '맑음', cloud: '흐림', rain: '비', snow: '눈', fog: '안개' },
  HOUR = { day: '낮', dusk: '노을', night: '밤' };
// what every outdoor view draws with
globalThis.AIR = { kind: 'clear', amt: 1, mood: 'day', season: 'spring', wind: 2, city: '서울' };
const local = (c, o) =>
  new Intl.DateTimeFormat(globalThis.LANG || 'ko', { timeZone: CITY[c][2] || 'Asia/Seoul', ...o }).format();
const cityNow = (c) => {
  const [lat, lon] = CITY[c];
  return {
    mood: timeOf(sunAt(Date.now(), CITY[c])),
    season: seasonOf(new Date(Date.now() + lon * 24e4).getUTCMonth() + 1, lat),
  };
};
try {
  const c = localStorage['ongine-city'];
  // kept by its place in the list, so that it stays the same in every language; older saves hold the Korean name
  if (Object.hasOwn(CITY, c)) AIR.city = c;
  else if (c && Object.keys(CITY)[c]) AIR.city = Object.keys(CITY)[c];
} catch {}
Object.assign(AIR, cityNow(AIR.city));
const SKYC = { day: '#bfe0e2', dusk: '#f0a987', night: '#28375c' },
  OVER = {
    clear: [0, '#fff'],
    cloud: [0.6, '#a9b7bb'],
    rain: [0.72, '#8697a0'],
    snow: [0.7, '#d3dde4'],
    fog: [0.8, '#d5dcd8'],
  };
const skyHex = () => {
  const a = hex(SKYC[AIR.mood]),
    [k, c] = OVER[AIR.kind],
    d = AIR.mood == 'night' ? 0.42 : AIR.mood == 'dusk' ? 0.8 : 1;
  return css2(a.map((v, i) => Math.round(v + (hex(c + (c.length < 7 ? 'fff' : ''))[i] * d - v) * k)));
};
// falling things, drawn on their own low-res canvas so the scene itself need not be redrawn
function rainOver(v) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.className = 'fall';
  c.setAttribute('aria-hidden', 'true');
  v.cv.after(c);
  const H = (i) => {
    const x = Math.sin(i * 127.1 + 3.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    v,
    c,
    draw(t) {
      const b = v.cv.getBoundingClientRect(),
        w = Math.max(2, (b.width / 2) | 0),
        h = Math.max(2, (b.height / 2) | 0),
        k = AIR.kind,
        s = AIR.season;
      if (c.width != w || c.height != h) {
        c.width = w;
        c.height = h;
      }
      g.clearRect(0, 0, w, h);
      c.style.height = b.height + 'px';
      const petal = k != 'rain' && k != 'snow' && k != 'fog' && (s == 'spring' || s == 'autumn');
      if (k != 'rain' && k != 'snow' && !petal) return;
      // tied to the ground, so the drops stay behind when the camera moves
      const o = v.project(0, 0, 0, 1),
        m = (a, n) => ((a % n) + n) % n,
        wd = Math.min(1.6, AIR.wind / 22),
        n = (((w * h) / (k == 'rain' ? 900 : k == 'snow' ? 700 : 9000)) * (petal ? 1 : AIR.amt)) | 0;
      for (let i = 0; i < n; i++) {
        const a = H(i),
          e = H(i + 0.5),
          f = H(i + 0.25);
        if (k == 'rain') {
          const l = (5 + f * 5) | 0,
            y = m(e * h + t * (300 + f * 120) + o[1] / 2, h + 20) - 10,
            x = m(a * w - t * wd * 130 + o[0] / 2, w);
          g.fillStyle = f < 0.5 ? '#e9f3f88c' : '#c3d6e2a8';
          for (let j = 0; j < l; j++) g.fillRect((x - j * wd * -0.42) | 0, (y - j) | 0, 1, 1);
          if (i % 3 == 0) {
            const z = (t * 3 + f * 9) % 1,
              X = m(H(i + Math.floor(t * 3 + f * 9)) * w, w) | 0,
              Y = m(H(i * 2 + Math.floor(t * 3 + f * 9)) * h, h) | 0;
            g.fillStyle = '#f2f8fb8c';
            z < 0.5 ? g.fillRect(X, Y, 2, 1) : (g.fillRect(X - 1, Y - 1, 1, 1), g.fillRect(X + 2, Y - 1, 1, 1));
          }
        } else if (k == 'snow') {
          const y = m(e * h + t * (20 + f * 22) + o[1] / 2, h),
            x = m(a * w + Math.sin(t * 0.8 + i) * 6 - t * wd * 18 + o[0] / 2, w),
            z = f > 0.7 ? 2 : 1;
          g.fillStyle = f > 0.4 ? '#ffffff' : '#e6eef8cc';
          g.fillRect(x | 0, y | 0, z, z);
        } else {
          const y = m(e * h + t * (11 + f * 9) + o[1] / 2, h),
            x = m(a * w + Math.sin(t * 1.1 + i * 2) * 9 - t * (6 + wd * 22) + o[0] / 2, w),
            q = Math.sin(t * 3 + i) > 0;
          g.fillStyle = (s == 'spring' ? ['#f7c9cf', '#f0a9b4', '#fff0f0'] : ['#d9772e', '#e8b53a', '#a9502a'])[i % 3];
          g.fillRect(x | 0, y | 0, q ? 2 : 1, q ? 1 : 2);
        }
      }
    },
  };
}
// controls: city, weather, time of day, season. 'now' follows the real one
function sky({ $, apply }) {
  const pick = { wx: 'now', mood: 'now', season: 'now' };
  let live = null,
    said = '',
    run = 0,
    key = '';
  const set = () => {
    const n = cityNow(AIR.city),
      [k, a] = AIR.over
        ? [AIR.over, 1]
        : pick.wx == 'now'
          ? live
            ? skyOf(live.code, live.cloud)
            : ['clear', 1]
          : [pick.wx, 1],
      o = {
        kind: k,
        amt: a,
        wind: pick.wx == 'now' && live ? live.wind : k == 'snow' ? 4 : 8,
        mood: pick.mood == 'now' ? n.mood : pick.mood,
        season: pick.season == 'now' ? n.season : pick.season,
      };
    $('now').textContent =
      `${AIR.city} ${local(AIR.city, { hour: 'numeric', minute: '2-digit' })}, ${SEASON[n.season]}${live ? `, ${KIND[skyOf(live.code, live.cloud)[0]]} ${Math.round(live.temp)}°C` : ''}`;
    $('from').textContent = said;
    const q = JSON.stringify(o);
    if (q == key) return;
    key = q;
    Object.assign(AIR, o);
    apply();
  };
  let net = (() => {
    try {
      return localStorage['ongine-live'] != 'off';
    } catch {
      return true;
    }
  })();
  const load = async () => {
    $('live').setAttribute('aria-pressed', net);
    if (!net) {
      run++;
      live = null;
      said = '실제 날씨는 꺼 뒀어요. 시간과 계절만 진짜예요.';
      return set();
    }
    const me = ++run,
      c = AIR.city;
    said = '날씨 받아 오는 중';
    set();
    let r = null;
    try {
      const [a, b] = CITY[c],
        q = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${a}&longitude=${b}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m`,
          { signal: AbortSignal.timeout(8000) },
        ),
        { current: u } = await q.json();
      if ([u.weather_code, u.temperature_2m, u.cloud_cover, u.wind_speed_10m].every(Number.isFinite))
        r = { code: u.weather_code, temp: u.temperature_2m, cloud: u.cloud_cover, wind: u.wind_speed_10m };
    } catch {}
    if (me != run) return;
    live = r || (live?.city == c ? live : null);
    if (live) live.city = c;
    said = r
      ? '지금 진짜 날씨예요. 15분마다 새로 받아요.'
      : '날씨 서버에 연결이 안 돼요. 시간과 계절만 맞춰 뒀어요. 날씨는 위에서 직접 고를 수 있어요.';
    set();
  };
  $('city').innerHTML = Object.keys(CITY)
    .map((c) => `<option${c == AIR.city ? ' selected' : ''}>${c}</option>`)
    .join('');
  $('city').onchange = (e) => {
    AIR.city = e.target.value;
    live = null;
    try {
      localStorage['ongine-city'] = Object.keys(CITY).indexOf(AIR.city);
    } catch {}
    load();
  };
  const row = (id, now, o) => {
    $(id).innerHTML = [['now', now], ...Object.entries(o)]
      .map(([k, n]) => `<option value="${k}">${n}</option>`)
      .join('');
    $(id).value = 'now';
    $(id).onchange = (e) => {
      pick[id] = e.target.value;
      set();
    };
  };
  row('wx', '실제 날씨', KIND);
  row('mood', '지금 시각', HOUR);
  row('season', '지금 계절', SEASON);
  $('live').onclick = () => {
    net = !net;
    try {
      localStorage['ongine-live'] = net ? 'on' : 'off';
    } catch {}
    load();
  };
  setInterval(set, 60e3);
  setInterval(load, 9e5);
  load();
  return { set, load, pick };
}
