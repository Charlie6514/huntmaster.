'use strict';

const CACHE   = 'huntmaster-v3';
const PRECACHE = [
  './',
  './index.html',
  './css/style.css',
  './js/game.js',
  './js/sound.js',
  './manifest.json',
  './icons/icon.svg',
];

// Install — cache all core assets so the game works offline
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

// Activate — remove stale caches from previous versions
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch — cache-first for pre-cached assets, network-first for everything else
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        // Cache successful same-origin GET responses dynamically
        if (e.request.method === 'GET' && res.ok &&
            e.request.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      });
    }).catch(() => {
      // Offline fallback: serve the cached app shell for navigation requests
      if (e.request.mode === 'navigate') return caches.match('./index.html');
    })
  );
});
