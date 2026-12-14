// 서비스 워커: 앱 파일을 폰에 저장해 두었다가 오프라인에서도 열리게 해요.
// 앱 파일(index.html 등)을 바꿨다면 아래 CACHE 숫자를 올려요 → 설치한 앱도 새 버전으로 바뀌어요.
const CACHE = "eduhub-c214db45";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;           // 다른 사이트(결제·지도 등)는 건드리지 않아요
  if (req.mode === "navigate") {                                                // 화면(HTML): 인터넷이 되면 최신, 안 되면 저장본
    e.respondWith(fetch(req).then(r => {caches.open(CACHE).then(c => c.put("./index.html", r.clone())); return r;}).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {                                 // 이미지·아이콘: 저장본을 먼저 보여주고 뒤에서 갱신
    const net = fetch(req).then(r => {if (r.ok) caches.open(CACHE).then(c => c.put(req, r.clone())); return r;}).catch(() => hit);
    return hit || net;
  }));
});
