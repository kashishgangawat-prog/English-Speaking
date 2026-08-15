/*
 * Offline cache.
 *
 * Once the app has been opened over HTTPS, every file is kept locally, so it
 * keeps working with no signal — on a train, in a hospital waiting room, or
 * on a phone whose data ran out. Service workers are unavailable on file://,
 * so this only ever runs for the hosted build.
 *
 * Bump CACHE whenever the shipped files change, or returning visitors keep
 * the old ones indefinitely.
 */

var CACHE = 'easy-english-v2';

/* Relative paths so the app works from a project subpath such as
   /English-Speaking/ on GitHub Pages, not just a domain root. */
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/styles.css',
  './assets/js/data.js',
  './assets/js/storage.js',
  './assets/js/speech.js',
  './assets/js/quiz.js',
  './assets/js/app.js',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  /* Navigations fall back to the cached shell so a deep link still opens
     the app when offline. */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (response) {
        /* Only same-origin successes are worth storing. */
        if (response && response.ok && response.type === 'basic') {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      });
    })
  );
});
