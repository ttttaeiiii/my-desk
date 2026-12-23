/* 케로왕국 서비스 워커 — 화면은 늘 새로 받고, 인터넷이 없을 때만 저장본을 써요 */
var KK_CACHE = 'kerokingdom-v359';
var KK_CORE = [
  './',
  './index.html',
  './app.css?v=223',
  './app.js?v=280',
  './holding.js?v=160',
  './mbti-core.js?v=4',
  './manifest.webmanifest?v=357',
  './data.json',
  './icon-192.png?v=357',
  './icon-512.png?v=357',
  './icon.png?v=357',
  './icon-maskable-512.png?v=357',
  './assets/pets.webp?v=44'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(KK_CACHE).then(function (c) {
    return Promise.all(KK_CORE.map(function (url) {
      return c.add(new Request(url, { cache: 'reload' })).catch(function () { /* 없는 파일은 넘어가요 */ });
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== KK_CACHE; }).map(function (k) {
      return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  /* 체험단 데이터(campaigns.json / campaigns_extra.json)는 오프라인 캐시에 넣지 않아요 — 탭을 열 때만 가볍게 받아요 */
  if (/\/data\/campaigns(_extra)?\.json$/.test(url.pathname)) {
    e.respondWith(fetch(req).catch(function () {
      return new Response('', { status: 504, statusText: 'offline' });
    }));
    return;
  }

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(KK_CACHE).then(function (c) { c.put(req, copy); }).catch(function () { /* 무시 */ });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
