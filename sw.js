/* قانوني — service worker: shell + كل نصوص القوانين أوفلاين */
var V = 'qanon-v54';
var SHELL = ['./','./index.html','./styles.css','./app.js','./app2.js','./app5.js','./app3.js','./calc.js','./content.js','./content2.js','./print.html','./manifest.webmanifest','./data/codes.json','./data/places.json','./data/naqd.json','./vendor/leaflet.js','./vendor/leaflet.css','./vendor/qrcode.min.js','./pdf.js','./app6.js','./content3.js','./content4.js','./content4b.js','./content4c.js','./content5.js','./content6.js','./content7.js','./content8.js','./content8b.js','./content9.js','./content9b.js','./content10.js','./content11.js','./content12.js','./content13.js','./content14.js','./content15.js','./content16.js','./content17.js','./content18.js','./content19.js','./content20.js','./app7.js','./app8.js','./app9.js','./app10.js','./app11.js','./app12.js','./app13.js','./app14.js','./app15.js','./app16.js','./app17.js','./app18.js','./app19.js','./app20.js','./app21.js','./app22.js','./app23.js','./app24.js','./icons/icon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(V).then(function (c) {
      return c.addAll(SHELL).then(function () {
        return fetch('./data/codes.json').then(function (r) { return r.json(); }).then(function (d) {
          var urls = (d.codes || []).map(function (x) { return './data/' + x.id + '.json'; });
          return Promise.all(urls.map(function (u) {
            return c.add(u).catch(function () {});
          }));
        }).catch(function () {});
      });
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
