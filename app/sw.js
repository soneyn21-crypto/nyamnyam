// Scope is /nyamnyam/app/ only. Never register against /play/ or the public root.
const SHELL = 'nyamapp-recipe-1';
const APP = new URL(self.registration.scope);
const PLAY = new URL('../play/', APP);
self.addEventListener('install',event=>{
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>{
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==APP.origin||req.headers.has('range'))return;
  const inApp=url.pathname.startsWith(APP.pathname);
  // Only subresources of an app-controlled tab. A navigation to play/ stays independent.
  const inGame=url.pathname.startsWith(PLAY.pathname)&&req.mode!=='navigate'&&event.clientId;
  if(!inApp&&!inGame)return;
  if(inGame&&!/\.(html|js|css|txt|webmanifest|woff2?|png|svg|webp)$/i.test(url.pathname))return;
  const shell=inApp&&[APP.pathname,APP.pathname+'index.html'].includes(url.pathname);
  const key=shell?APP.href:req;
  const code=/\.(html|js|css|txt|webmanifest)$/i.test(url.pathname);
  const network=fetch(req,shell?{cache:'no-store'}:code?{cache:'no-cache'}:undefined);
  // Serve the network response immediately and only fall back to our own exact URL.
  event.respondWith(network.catch(async error=>{
    const saved=await (await caches.open(SHELL)).match(key);
    if(saved)return saved;
    throw error;
  }));
  event.waitUntil(network.then(res=>{
    if(res.status!==200||res.type!=='basic'||res.redirected)return;
    const copy=res.clone();
    return caches.open(SHELL).then(cache=>cache.put(key,copy));
  }).catch(()=>{}));
});
