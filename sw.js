/* 圏外でもアプリを開けるように、画面と部品を端末に保存する */
const CACHE = "kakeibo-1";
const V = "https://www.gstatic.com/firebasejs/12.12.0/";
const FILES = ["./", "icon.png", V+"firebase-app.js", V+"firebase-auth.js", V+"firebase-firestore.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("kakeibo-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  if (r.mode === "navigate") {
    /* 新しい版を優先し、4秒待っても来なければ保存済みを開く */
    e.respondWith((async () => {
      const c = await caches.open(CACHE), old = await c.match("./");
      const net = fetch(r.url, {cache: "no-cache"}).then(async x => { if (x.ok) await c.put("./", x.clone()); return x; });
      if (!old) return net;
      net.catch(() => {});
      return Promise.race([net.then(x => x.ok ? x : old).catch(() => old), new Promise(s => setTimeout(() => s(old), 4000))]);
    })());
  } else if (r.url.startsWith(V) || r.url.endsWith("/icon.png")) {
    e.respondWith(caches.match(r.url).then(x => x || fetch(r)));
  }
});
