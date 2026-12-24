const CACHE = 'aflift-v112';

const PRECACHE = ['./', './index.html', './app.js', './boot.js', './manifest.json', './icon.png', './fonts/afdisplay-latin.woff2', './fonts/afdisplay-latin-ext.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.all(PRECACHE.map((u) => cache.add(u).catch(() => {}))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has('key') || url.searchParams.has('token')) return;

  const neverCache =
    url.pathname.endsWith('/version.json') ||
    url.pathname.endsWith('/rev.json') ||
    url.pathname.endsWith('/sw.js') ||
    url.pathname.endsWith('/check.js');

  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        if (res.ok && !neverCache) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true }));
        if (hit) return hit;
        // The page itself is the only thing the home page can stand in for.
        const page = req.mode === 'navigate' && ((await caches.match('./')) || (await caches.match('./index.html')));
        return page || Response.error();
      }),
  );
});
