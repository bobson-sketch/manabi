// ネットワーク優先。つながるときは常に最新を取り、つながらないときだけキャッシュから返す
const CACHE = "manabi-bunshodai";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return res; })
    .catch(() => caches.open(CACHE).then(k => k.match(req, { ignoreSearch: true })).then(r => r || Response.error())));
});
