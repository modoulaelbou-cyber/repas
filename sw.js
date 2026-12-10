/* Service worker : garde l'app en cache pour qu'elle marche sans connexion. */
var CACHE = 'calculateur-repas-v29';
var FILES = ['./', 'index.html', 'nutrition.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('calculateur-repas-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return; /* polices Google : le navigateur gère, repli sur les polices du téléphone */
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
