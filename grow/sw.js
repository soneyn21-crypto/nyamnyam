// 냠냠 키우기 서비스 워커. 범위 /nyamnyam/grow/ 만. 다른 앱의 저장분과 캐시는 건드리지 않는다.
// 한 번 받은 그림, 글꼴, js, css 는 기기에 두고 바로 쓴다. 전에는 10분만 지나도 파일 수백 개를 서버에 다시 물어봐서,
// 인터넷이 막히면 켜지지 않거나 전투에서 적과 요리몬이 보이지 않았다(2026-12-29 대표 신고).
// 새로움: 첫 화면(html)은 늘 인터넷이 먼저다. 나머지는 주소의 ?v= 가 바뀌면 새로 받고, 하루가 지난 것은 쓰면서 뒤에서 새로 확인한다.
const STORE='nyamgrow-files-1',PAGE='nyamgrow-page-1',DAY=864e5,SEEN='x-nyam-at';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('nyamgrow-')&&k!==STORE&&k!==PAGE)await caches.delete(k);
{const c=await caches.open(STORE);for(const f of ["sk/114.webp", "sk/115.webp", "sk/132.webp", "sk/016.webp", "sk/120.webp", "sk/131.webp", "sk/099.webp", "sk/109.webp", "sk/019.webp", "sk/052.webp", "sk/093.webp", "sk/108.webp", "sk/069.webp", "sk/126.webp", "sk/086.webp", "sk/128.webp", "sk/043.webp", "sk/127.webp", "sk/136.webp", "sk/064.webp", "sk/012.webp", "sk/092.webp", "sk/082.webp", "sk/087.webp", "sk/040.webp", "sk/072.webp", "sk/038.webp", "sk/055.webp", "sk/102.webp", "sk/144.webp", "sk/094.webp", "sk/122.webp", "sk/074.webp", "sk/104.webp", "sk/028.webp", "sk/056.webp", "sk/022.webp", "sk/018.webp", "sk/065.webp", "sk/059.webp", "sk/067.webp", "sk/026.webp", "sk/119.webp", "sk/083.webp", "sk/035.webp", "sk/032.webp", "sk/117.webp", "sk/044.webp", "sk/089.webp", "sk/057.webp", "sk/075.webp", "sk/025.webp", "sk/118.webp", "sk/029.webp", "sk/137.webp", "sk/050.webp", "sk/138.webp", "sk/066.webp", "sk/105.webp", "sk/106.webp", "sk/081.webp", "sk/133.webp", "sk/097.webp", "sk/110.webp", "sk/027.webp", "sk/116.webp", "sk/100.webp", "sk/046.webp", "sk/091.webp", "sk/073.webp", "sk/134.webp", "sk/130.webp", "sk/054.webp", "sk/139.webp", "sk/095.webp", "sk/033.webp", "sk/014.webp", "sk/113.webp", "sk/078.webp", "sk/121.webp", "sk/045.webp", "sk/090.webp", "sk/140.webp", "sk/123.webp", "sk/079.webp", "sk/036.webp", "sk/124.webp", "sk/047.webp", "sk/141.webp", "sk/068.webp", "sk/107.webp", "sk/034.webp", "sk/017.webp", "sk/096.webp", "sk/042.webp", "sk/101.webp", "sk/041.webp", "sk/103.webp", "sk/062.webp", "sk/142.webp", "sk/070.webp", "sk/039.webp", "sk/053.webp", "sk/143.webp", "sk/125.webp", "sk/013.webp", "sk/021.webp", "sk/049.webp", "sk/060.webp", "sk/098.webp", "sk/076.webp", "sk/031.webp", "sk/135.webp", "sk/084.webp", "sk/015.webp", "sk/111.webp", "sk/020.webp", "sk/023.webp", "sk/112.webp", "sk/030.webp", "sk/037.webp", "sk/058.webp", "sk/129.webp", "sk/063.webp", "sk/145.webp", "sk/048.webp"])await c.delete(new URL(f,self.registration.scope).href,{ignoreSearch:true}).catch(()=>{})}
 await self.clients.claim();
})()));
const keep=async(cache,request,response)=>{
 const headers=new Headers(response.headers);headers.set(SEEN,String(Date.now()));headers.delete('content-encoding');headers.delete('content-length');
 await cache.put(request,new Response(await response.blob(),{status:200,headers}));
};
// 같은 파일의 옛 ?v= 는 지운다
const tidy=async(cache,url)=>{for(const k of await cache.keys(url.origin+url.pathname,{ignoreSearch:true}))if(k.url!==url.href&&!/[?&](catalog|clock)=/.test(k.url))await cache.delete(k)};
const busy=new Map();
function fetchKeep(request,url,mode){
 if(busy.has(url.href))return busy.get(url.href).then(r=>r.clone());
 const job=(async()=>{
  const response=await fetch(mode?new Request(url.href,{cache:mode,credentials:'same-origin'}):request);
  if(response.status===200&&response.type==='basic'){
   const copy=response.clone();
   caches.open(STORE).then(async cache=>{await keep(cache,url.href,copy);await tidy(cache,url)}).catch(()=>{});   // 자리가 모자라면 그냥 두지 않을 뿐이다
  }
  return response;
 })();
 busy.set(url.href,job);const done=()=>busy.delete(url.href);job.then(done,done);
 return job.then(r=>r.clone());
}
async function file(event,url){
 const cache=await caches.open(STORE),hit=await cache.match(url.href);
 if(!hit)return fetchKeep(event.request,url);
 if(Date.now()-Number(hit.headers.get(SEEN)||0)>DAY)event.waitUntil(new Promise(r=>setTimeout(r,8000)).then(()=>fetchKeep(event.request,url,'no-cache')).catch(()=>{}));
 return hit;
}
// 첫 화면: 6초 안에 안 오면 지난번 것을 먼저 연다
async function page(event){
 const cache=await caches.open(PAGE),key=self.registration.scope;
 const net=fetch(event.request).then(async r=>{if(r.status===200){const c=r.clone();event.waitUntil(keep(cache,key,c).catch(()=>{}))}return r});
 net.catch(()=>{});
 const old=await cache.match(key);
 if(!old)return net;
 return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),6000))]);
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url),scope=new URL(self.registration.scope);
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(request.mode==='navigate'){
  const name=url.pathname.slice(scope.pathname.length);
  if(name===''||name==='index.html')event.respondWith(page(event));
  return;
 }
 if(request.cache==='no-store'||request.cache==='reload'||request.headers.has('range'))return;   // 새 판 확인과 음악 재생은 그대로 둔다
 if(/\.(webp|png|jpg|woff2|ttf|js|css)$/.test(url.pathname)&&!/\/(qa|docs)\//.test(url.pathname))event.respondWith(file(event,url));
});
