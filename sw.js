const CACHE = "tilawah-parent-v13";
const ASSETS = ["./", "./index.html", "./parent.html", "./account.html", "./register.html", "./style.css", "./accounts.css", "./portal.css", "./pay.css", "./parent-ui.css", "./child-file.css", "./child-file.js", "./cert.js", "./rating.js", "./nextlesson.js", "./nextlesson.css", "./assets/next-lesson.jpg", "./config.js", "./dialog.js", "./accounts.js",
  "./tz.js", "./notifications.js", "./portal.js", "./chat.js", "./access.js", "./access.css", "./chat.css", "./assets/chat-head.jpg", "./assets/chat-foot.jpg", "./card.js", "./icons.js", "./manifest.webmanifest", "./assets/logo.png", "./assets/icon-192.png", "./assets/icon-star.png", "./assets/quran.png", "./assets/mosque.png", "./assets/tasmee-bg.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin) || req.url.includes("notifications.json")) return;
  e.respondWith(fetch(req).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {}); } return res; }).catch(() => caches.match(req)));
});
