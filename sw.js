// 更新行程後，把版本號改掉，手機才會抓新內容
const CACHE = "yilan-v4";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("yilan-") && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// 字型：存過就直接用，離線也有
const FONTS = ["fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("fetch", e => {
  if (!FONTS.includes(new URL(e.request.url).hostname)) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok || r.type === "opaque") { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  })));
});
// 有網路就用最新版，沒網路用存下來的版本
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })
    .then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
