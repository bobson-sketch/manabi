// オンラインで 1 回開けば、電波がなくても使えるようにする。つながるときは常に最新を取る
const CACHE = "manabi-top", MORE = ["stamp/icon-180.png", "../fushigi-zukan/icon-180.png", "dotchi/icon-180.png", "robot/icon-180.png", "kotoba/icon-180.png", "kokki/icon-180.png", "shima/icon-180.png", "../moji-renshu/icon-180.png", "tashihiki/icon-180.png", "okane/icon-180.png", "../tokei-renshu/icon-180.png", "../kanji-renshu/icon-180.png", "../keisan-renshu/icon-180.png", "bunshodai/icon-180.png", "romaji/icon-180.png", "chizukigo/icon-180.png", "jikan/icon-180.png", "todofuken/icon-180.png"];
const at = p => new URL(p, self.location).href;
// 要るファイルをそろえる。all が真なら全部取り直し、偽なら足りない分だけ取る。ページとフォントがそろわなければ失敗にする
async function save(all) {
  const c = await caches.open(CACHE);
  const need = async p => { const u = at(p), old = !all && await c.match(u); if (old) return old; const r = await fetch(u, { cache: "reload" }); if (!r.ok) throw new Error(u); await c.put(u, r.clone()); return r; };
  await need("./");
  if (false) { const css = await (await need("fonts/fonts.css")).text(); await Promise.all([...css.matchAll(/url\(([^)]+)\)/g)].map(m => need("fonts/" + m[1]))); }
  await Promise.allSettled(["manifest.webmanifest", "icon-180.png", "icon-192.png", ...MORE].map(need));
}
self.addEventListener("install", e => e.waitUntil(save(true).then(() => self.skipWaiting())));
// 「まなび」の入り口から、そろっているかを聞かれたとき
self.addEventListener("message", e => { if (e.data === "save" && e.ports[0]) e.waitUntil(save(false).then(() => e.ports[0].postMessage("ok"), () => e.ports[0].postMessage("ng"))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request, key = new URL(req.url);
  if (req.method !== "GET" || key.origin !== self.location.origin) return;
  key.search = ""; key.hash = "";
  e.respondWith(fetch(req).then(res => {
    if (res.ok && !res.redirected) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key.href, copy)).catch(() => {})); }
    return res;
  }).catch(async () => {
    const c = await caches.open(CACHE);
    return (await c.match(key.href, { ignoreSearch: true })) || (req.mode === "navigate" && await c.match(at("./"))) || Response.error();
  }));
});
