// Works offline: every file is saved on install and served from there.
// VERSION and FILES are written by tests/app/write-sw.js. Run it after any
// change in app/ (a test fails if this list is out of date).
// There is no skipWaiting: a new version waits until the app is closed,
// so nothing ever changes in the middle of an activity.

/* files:start */
const VERSION = '4afccdf18f8c';
const FILES = [
  'css/base.css',
  'css/parent.css',
  'css/question.css',
  'fonts/OFL-Atkinson-Hyperlegible-Next.txt',
  'fonts/OFL-Cherry-Bomb-One.txt',
  'fonts/OFL-Jersey-10.txt',
  'fonts/atkinson.woff2',
  'fonts/bomb.woff2',
  'fonts/fonts.css',
  'fonts/pix.woff2',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'index.html',
  'js/app.js',
  'js/clock.js',
  'js/content/reading/index.js',
  'js/content/reading/shape.js',
  'js/content/reading/year3.js',
  'js/content/reading/year4.js',
  'js/content/reading/year5.js',
  'js/content/reading/year6.js',
  'js/content/words/build.js',
  'js/content/words/index.js',
  'js/content/words/year3.js',
  'js/content/words/year4.js',
  'js/content/words/year5.js',
  'js/content/words/year6.js',
  'js/day.js',
  'js/dial.js',
  'js/engine/adapt.js',
  'js/engine/engine.js',
  'js/engine/gen/clock.js',
  'js/engine/gen/duration.js',
  'js/engine/gen/fractions.js',
  'js/engine/gen/number.js',
  'js/engine/gen/tables.js',
  'js/engine/gen/unknowns.js',
  'js/engine/rng.js',
  'js/engine/session.js',
  'js/engine/skills.js',
  'js/engine/text.js',
  'js/name.js',
  'js/parent.js',
  'js/progress.js',
  'js/question.js',
  'js/registry.js',
  'js/setup.js',
  'js/store.js',
  'js/stub.js',
  'js/text.js',
  'js/themes/blocks/backdrop.js',
  'js/themes/blocks/base.js',
  'js/themes/blocks/collection.js',
  'js/themes/blocks/ending.js',
  'js/themes/blocks/home.js',
  'js/themes/blocks/index.js',
  'js/themes/blocks/pieces.js',
  'js/themes/blocks/progress.js',
  'js/themes/blocks/stage.js',
  'js/themes/blocks/theme.css',
  'js/themes/blocks/voxel.js',
  'js/themes/blocks/worlds.js',
  'js/themes/cafe/animals.js',
  'js/themes/cafe/art/colour.js',
  'js/themes/cafe/art/food.js',
  'js/themes/cafe/art/plush.js',
  'js/themes/cafe/art/room.js',
  'js/themes/cafe/art/species.js',
  'js/themes/cafe/draw-room.js',
  'js/themes/cafe/index.js',
  'js/themes/cafe/progress.js',
  'js/themes/cafe/room-layout.js',
  'js/themes/cafe/scenes/backdrop.js',
  'js/themes/cafe/scenes/collection.js',
  'js/themes/cafe/scenes/finish.js',
  'js/themes/cafe/scenes/home.js',
  'js/themes/cafe/scenes/reward.js',
  'js/themes/cafe/stage.js',
  'js/themes/cafe/theme.css',
  'js/themes/plain/index.js',
  'js/themes/plain/theme.css',
  'js/tips.js',
  'js/visuals.js',
  'manifest.webmanifest',
];
/* files:end */

const SCOPE = self.registration.scope;
const PREFIX = `quarterhour:${SCOPE}:`;
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => (
    cache.addAll(FILES.map((path) => new Request(new URL(path, SCOPE), { cache: 'reload' }))))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  const isPage = request.mode === 'navigate';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(isPage ? new URL('index.html', SCOPE).href : request, { ignoreSearch: true });
    return hit || fetch(request).catch(() => new Response('', { status: 504 }));
  })());
});
