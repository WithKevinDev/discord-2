/* Discord² service worker — cache-first for app shell, runtime cache for the rest */
const CACHE = 'discord2-v3';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './css/base.css', './css/auth.css', './css/effects.css', './css/extras.css', './css/polish.css', './css/profile-fx.css',
  './js/data/users.js', './js/data/servers.js', './js/data/messages.js',
  './js/state.js', './js/rail.js', './js/sidebar.js', './js/chat.js', './js/friends.js',
  './js/profile.js', './js/profile-fx.js', './js/voice.js', './js/settings.js', './js/accounts.js', './js/persistence.js',
  './js/uploads.js', './js/servers-create.js', './js/channels-create.js',
  './js/management.js', './js/features.js', './js/search.js', './js/render.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
