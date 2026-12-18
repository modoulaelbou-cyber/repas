/* Service worker de l'appli muscu : cache pour marcher sans connexion. */
var CACHE = 'muscu-v22';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'img/chest-1.jpg', 'img/incline-1.jpg', 'img/incline-2.jpg', 'img/pulldown-1.jpg', 'img/pulldown-2.jpg', 'img/row-1.jpg', 'img/row-2.jpg', 'img/lateral-1.jpg', 'img/lateral-2.jpg', 'img/triceps-1.jpg', 'img/triceps-2.jpg', 'img/hammer-1.jpg', 'img/hammer-2.jpg', 'img/wrist-1.jpg', 'img/crunch-1.jpg', 'img/reardelt-1.jpg', 'img/goblet-1.jpg', 'img/squatb-1.jpg', 'img/squatb-2.jpg', 'img/legcurl-1.jpg', 'img/legcurl-2.jpg', 'img/curl-1.jpg', 'img/curl-2.jpg', 'img/revcrunch-1.jpg', 'img/revcrunch-2.jpg', 'img/curldb-1.jpg', 'img/curldb-2.jpg', 'img/hammerdb-1.jpg', 'img/hammerdb-2.jpg', 'img/pullup-1.jpg', 'img/pullup-2.jpg', 'img/pushup-1.jpg', 'img/pushup-2.jpg', 'img/reardeltc-1.jpg', 'img/reardeltc-2.jpg', 'img/tricepsdb-1.jpg', 'img/tricepsdb-2.jpg', 'img/lateralc-1.jpg', 'img/lateralc-2.jpg', 'img/inclinec-1.jpg', 'img/inclinec-2.jpg', 'img/wristc-1.jpg', 'img/wristc-2.jpg', 'img/tricepsr-1.jpg', 'img/tricepsr-2.jpg'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('muscu-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var fresh = e.request.mode === 'navigate' || /\/$|index\.html$|\.js$/.test(url.pathname);
      /* no-cache : redemande toujours au serveur, pour ne jamais garder une ancienne version (cache du navigateur 10 min sinon) */
      var net = fetch(fresh ? new Request(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : e.request).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
        return res;
      }).catch(function () { return hit; });
      /* la page elle-même : réseau d'abord (mise à jour immédiate), cache si hors ligne */
      if (fresh) return net.then(function (r) { return r || hit; }, function () { return hit; });
      return hit || net;
    })
  );
});
