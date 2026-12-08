// Service worker: щоб застосунок відкривався без інтернету.
// Стратегія: спершу мережа (щоб оновлення приходили одразу), якщо немає — з кешу.
const CACHE = 'sonya-v7';
const SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/store.js',
  './js/cloud.js',
  './js/firebase-config.js',
  './js/recipes.js',
  './js/recipes-data.js',
  './js/plan.js',
  './js/foods.js',
  './js/base-foods.js',
  './js/off.js',
  './js/scanner.js',
  './vendor/zxing.min.js',
  './vendor/zxing-wasm.js',
  './vendor/zxing_reader.wasm',
  './fonts/nunito-cyrillic-wght-normal.woff2',
  './fonts/nunito-latin-wght-normal.woff2',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    // cache: 'no-cache' — завжди питаємо сервер про свіжу версію (а не беремо стару з кешу браузера)
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
