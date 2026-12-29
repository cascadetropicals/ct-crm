/* CT CRM: keeps the page itself on the phone so the app opens without internet.
   Customer data is NOT stored here (that is in the page's own storage, see "ct_crm_offline" in index.html).
   With internet the newest page is always used; the stored one only when the network fails or needs over 5 seconds. */
var CACHE = 'ct-crm-shell-2', SHELL = 'shell-page';
var LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js'];
var EXTRA = ['https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json', 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'];   // map outline, feedback screenshot
function page(c) { return fetch('./', { cache: 'no-cache' }).then(function (r) { if (r.ok) return c.put(SHELL, r.clone()).then(function () { return r; }); return r; }); }
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all([page(c), c.add('apple-touch-icon.png').catch(function () {})].concat(EXTRA.map(function (u) { return c.add(u).catch(function () {}); })).concat(LIBS.map(function (u) { return c.add(u); })));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('ct-crm-shell') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.searchParams.has('ctprobe')) return;
  if (q.mode === 'navigate') {
    if (!/\/ct-crm\/(index\.html)?$/.test(u.pathname)) return;
    e.respondWith(caches.open(CACHE).then(function (c) {
      var net = page(c);
      e.waitUntil(net.catch(function () {}));
      return c.match(SHELL).then(function (old) {
        if (!old) return net;
        return new Promise(function (res) {
          var t = setTimeout(function () { res(old); }, 5000);
          net.then(function (r) { clearTimeout(t); res(r.ok ? r : old); }, function () { clearTimeout(t); res(old); });
        });
      });
    }));
    return;
  }
  if (LIBS.concat(EXTRA).indexOf(q.url) > -1 || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || (u.origin === location.origin && /\/ct-crm\/apple-touch-icon\.png$/.test(u.pathname))) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(q.url).then(function (hit) {
        return hit || fetch(q).then(function (r) { if (r.ok || r.type === 'opaque') c.put(q.url, r.clone()); return r; });
      });
    }));
  }
});
