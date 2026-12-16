// Offline support: pre-cache every app file and serve from the cache first.
// Bump VERSION on every release so phones drop the old copy.
// The main app and the dev copy (/dev/) share one origin, so each cache is
// named after its scope and a worker only ever deletes its own old caches.
var VERSION = 'wht-calc-v4';
var SCOPE = self.registration.scope;
var CACHE = VERSION + '@' + SCOPE;
var FILES = [
  './',
  'index.html',
  'styles.css',
  'wht.js',
  'main.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    // cache: 'reload' skips the browser's HTTP cache, so a new version never
    // stores stale copies of the previous release's files.
    return cache.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      var at = k.indexOf('@');
      var own = at === -1 || k.slice(at + 1) === SCOPE; // no '@': cache from before scoping
      return own && k !== CACHE;
    }).map(function (k) {
      return caches.delete(k);
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(e.request, { ignoreSearch: true });
  }).then(function (hit) {
    return hit || fetch(e.request);
  }));
});
