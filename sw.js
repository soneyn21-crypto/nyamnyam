// 냠냠 디펜스 서비스 워커 (자기 폴더만, 캐시 앞글자 fruitdef-)
const C='nyamdef-v13';
const CORE=["./", "index.html", "data.js", "game.js", "home.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "a/f.woff2"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('nyamdef-')&&k!==C).map(k=>caches.delete(k))))])));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||!u.pathname.includes('/nyamnyam/'))return;
  if(u.pathname.includes('/nyamnyam/a/')||u.pathname.includes('/nyamnyam/s/')){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{if(n.ok){const k=n.clone();caches.open(C).then(c=>c.put(r,k))}return n})));return}
  e.respondWith(fetch(r,{cache:'no-cache'}).then(n=>{if(n.ok){const k=n.clone();caches.open(C).then(c=>c.put(r,k))}return n}).catch(()=>caches.match(r).then(h=>h||caches.match('./'))))});
