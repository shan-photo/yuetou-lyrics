// 離線快取：打開過一次，現場沒網路也看得到。
// 歌詞有更新時，把 VERSION 改一個數字再推上 GitHub。
const VERSION = "yuetou-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "img/logo.png", "img/icon-192.png",
  "img/icon-512.png", "img/apple-touch-icon.png", "fonts/chiron-regular.woff2", "fonts/chiron-bold.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
// 網頁本身：先拿最新版，沒網路才用快取；字型和圖片：先用快取
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
