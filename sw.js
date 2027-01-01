/* 随手账本 Service Worker：离线缓存静态文件，账单 xlsx 解析库走运行时缓存 */
const CACHE = 'pocket-ledger-v33';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  'https://fastly.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(CORE.map(function (url) {
        return cache.add(url).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // 同源静态资源：网络优先（3 秒超时退回缓存），保证联网时拿到最新版本、离线也能用
  if (url.origin === self.location.origin) {
    e.respondWith(networkFirst(e.request));
    return;
  }
  // 外部库（SheetJS）：缓存优先，网络兜底
  if (url.hostname === 'fastly.jsdelivr.net') {
    e.respondWith(
      caches.match(e.request).then(function (cached) {
        return cached || fetch(e.request).then(function (resp) {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
          }
          return resp;
        });
      })
    );
  }
});

function networkFirst(req) {
  const cachedP = caches.match(req);
  const netP = fetch(req).then(function (resp) {
    if (resp && resp.ok) {
      const copy = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return resp;
  });
  return new Promise(function (resolve) {
    let done = false;
    function finish(r) { if (done || !r) return; done = true; resolve(r); }
    const timer = setTimeout(function () {
      cachedP.then(function (c) { if (c) finish(c); });
    }, 3000);
    netP.then(function (r) { clearTimeout(timer); finish(r); }, function () {
      clearTimeout(timer);
      cachedP.then(function (c) { finish(c || Response.error()); });
    });
  });
}

// 页面可主动要求新版本立即接管（配合 index.html 的「检查更新」）
self.addEventListener('message', function (e) {
  if (e && e.data === 'SKIP_WAITING') self.skipWaiting();
});
