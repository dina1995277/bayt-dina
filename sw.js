const CACHE = 'hikayat-bayt-v121';
const V = '?v=121';
const ASSETS = ['./', './index.html', './style.css' + V, './art.js' + V, './games.js' + V, './game.js' + V,
  './privacy.html', './manifest.webmanifest', './icon-192.png' + V, './icon-512.png' + V, './icon-maskable.png' + V,
  './data/rooms.json', './data/dishes.json', './data/mascot.json', './data/quiz.json', './data/adhkar.json', './data/reading.json',
  './prayer.js' + V, './invite.js' + V, './config.js' + V, './withdraw.js' + V];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// الشبكة الأول (عشان التحديث يبان على طول)، والكاش لو مفيش نت.
const NET_FIRST = /(\.html|\.js|\.css|\.json|\.webmanifest|\.png)$/;

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/admin.html')) return;   // صفحة الإدارة دايمًا من الشبكة

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fresh = async () => {
      const res = await fetch(req, { cache: 'no-store' });
      if (res && res.status === 200 && res.type === 'basic') cache.put(req, res.clone());
      return res;
    };
    const isNav = req.mode === 'navigate' || NET_FIRST.test(url.pathname) || url.pathname.endsWith('/');
    if (isNav) {
      try { return await fresh(); } catch (err) {
        const hit = await cache.match(req, { ignoreSearch: true }) || await cache.match('./index.html');
        if (hit) return hit;
        throw err;
      }
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fresh(); } catch (err) { throw err; }
  })());
});
