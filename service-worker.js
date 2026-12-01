// LeapLine service worker — offline shell cache
const CACHE = 'leapline-v36';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './app.js',
  './images/sun-cruiser-ad.webp',
  './images/hot-dog-hop.webp',
  './images/pass-illustration.webp',
  './images/offer-doordash.webp',
  './images/offer-lyft.webp',
  './images/offer-sofi-student.webp',
  './images/offer-sofi-crypto.webp',
  './images/offer-uber-eats.webp',
  './images/deer-park.webp',
  './images/grotto.webp',
  './images/klondike.webp',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache-first for app shell, network fallback for the rest.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.destination === 'video' || e.request.headers.has('range')) return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
