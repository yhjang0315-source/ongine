// Keeps the game on the device, so that it opens without a connection once it has been visited or installed.
// Code and texts are asked for again every time and come from the store only when there is no connection.
// Pictures, sounds and libraries come from the store first: raise the number when one of them changes.
const STORE = 'ongine-13';
const files = (folder, names) => names.split(' ').map((n) => folder + n);
// needed to start
const CORE = [
  './',
  ...files('css/', 'style.css'),
  ...files('data/', 'breeds.json new.json scenes.json tales.json ways.json world.json'),
  ...files('img/dog/', 'marks.json px.webp'),
  ...files('img/', 'goods.webp pets.webp tools.webp'),
  ...files('js/', 'app.js'),
  ...files('js/art/', 'decor.js dogs.js lands.js models.js newcomers.js pets.js px.js regions.js town.js trips.js'),
  ...files('js/core/', 'plan.js state.js weather.js'),
  ...files('js/pages/', 'close.js family.js home.js make.js pick.js save.js start.js train.js'),
  ...files('js/sound/', 'songs.js sound.js'),
  ...files('js/village/', 'fun.js inside.js map.js photo.js scene.js sight.js story.js touch.js walk.js work.js yard.js'),
  ...files('lib/', 'galmuri11-bold.woff2 galmuri11.woff2 ongine-sans-semibold.woff2 ongine-sans.woff2 three.min.js'),
  ...files('', 'manifest.json'),
  ...files('snd/', 'fx.mp3 index.json'),
];
// fetched later, when the game is installed
const REST = [
  ...Array.from({ length: 82 }, (_, i) => `img/breeds/${i}.webp`),
  ...['bori', 'dubu', 'haru', 'kong', 'meok'].flatMap((d) =>
    files(`img/dog/${d}-`, 'adult.webp dirty.webp fat.webp ill.webp old.webp puppy.webp thin.webp wear.webp'),
  ),
  ...files('img/', 'new.webp trip-isle.webp trip-snow.webp trip-lake.webp icon-180.png icon-192.png icon-512.png'),
  // a chosen language is kept as soon as it is loaded
  ...files('lang/', 'en-page.js en.js ja-page.js ja.js'),
  ...files('lib/', 'galmuri-OFL.txt plex-OFL.txt three-LICENSE.txt'),
  ...files(
    'snd/',
    'amb-birds.mp3 amb-cricket.mp3 amb-rain.mp3 amb-rainroof.mp3 amb-sea.mp3 amb-street.mp3 amb-wind.mp3 banjo.mp3 bass.mp3 box.mp3 chip.mp3 drums.mp3 epiano.mp3 guitar.mp3 harp.mp3 kalimba.mp3 koto.mp3 marimba.mp3 mute.mp3 pan.mp3 piano.mp3 pizz.mp3 round.mp3 steel.mp3 vibes.mp3 xylo.mp3',
  ),
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches
      .open(STORE) /* one by one, so the game that is starting up keeps its connections */
      .then(async (c) => {
        for (const f of CORE) await c.add(new Request(f, { cache: 'no-cache' }));
      }),
  );
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('ongine-') && k != STORE) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
const get = async (u) => {
  const r = await fetch(u, { cache: 'no-cache' });
  if (r.status == 200) (await caches.open(STORE)).put(u, r.clone()).catch(() => {});
  return r;
};
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  u.search = u.hash = '';
  const kept = () => caches.match(u.href),
    still = /\/(img|snd|lib)\//.test(u.pathname);
  e.respondWith(
    still
      ? kept().then((r) => r || get(u.href))
      : get(u.href).catch(async (x) => {
          const r = await kept();
          if (r) return r;
          throw x;
        }),
  );
});
// the installed app asks for all the rest, a few at a time
self.addEventListener('message', (e) => {
  if (e.data == 'all')
    e.waitUntil(
      (async () => {
        const c = await caches.open(STORE);
        for (const f of REST) if (!(await c.match(f))) await c.add(f).catch(() => {});
      })(),
    );
});
