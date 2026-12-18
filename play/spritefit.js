// 2026-12-13 대표: "요리몬들 크기 비율이 서로 안 맞는다, 캐롯레인저가 너무 작다"
// 그림마다 칸 안 여백이 달라서 같은 칸 크기여도 보이는 몸집이 제각각이었음.
// 각 그림(아틀라스 칸)의 실제 그려진 영역을 한 번 재서, 보이는 몸집이 비슷해지도록 --fit 배율을 붙인다.
// 등급별 크기(scale 속성)는 그대로 두고 transform으로만 곱한다. 판정·저장 무관.
(function(){
 if(window.stdSpriteFit)return;
 const TARGET=.84,MIN=.85,MAX=1.55,cache=new Map(),imgs=new Map();
 function load(url){
  let p=imgs.get(url);
  if(!p){p=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=url});imgs.set(url,p);if(imgs.size>12)imgs.delete(imgs.keys().next().value)}
  return p;
 }
 function frameOf(cs){
  const m=/url\(["']?([^"')]+)["']?\)/.exec(cs.backgroundImage);if(!m)return null;
  const sz=cs.backgroundSize.split(' '),ps=cs.backgroundPosition.split(' ');
  const pct=v=>v&&v.endsWith('%')?parseFloat(v):null;
  const sw=pct(sz[0]),sh=pct(sz[1]??sz[0]),px=pct(ps[0]),py=pct(ps[1]??'50%');
  if(sw==null||sh==null||px==null||py==null)return {url:m[1],cols:1,rows:1,c:0,r:0};
  const cols=Math.max(1,Math.round(sw/100)),rows=Math.max(1,Math.round(sh/100));
  return {url:m[1],cols,rows,c:cols>1?Math.round(px/100*(cols-1)):0,r:rows>1?Math.round(py/100*(rows-1)):0};
 }
 async function measure(f){
  const key=f.url+'|'+f.cols+'x'+f.rows+'|'+f.c+','+f.r;
  if(cache.has(key))return cache.get(key);
  const p=(async()=>{
   const img=await load(f.url);if(!img)return null;
   const fw=img.naturalWidth/f.cols,fh=img.naturalHeight/f.rows,S=64;
   const cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d',{willReadFrequently:true});
   g.drawImage(img,f.c*fw,f.r*fh,fw,fh,0,0,S,S);
   let d;try{d=g.getImageData(0,0,S,S).data}catch{return null}
   let x0=S,y0=S,x1=-1,y1=-1;
   for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(d[(y*S+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   if(x1<0)return null;
   const big=Math.max((x1-x0+1)/S,(y1-y0+1)/S);
   return {scale:Math.min(MAX,Math.max(MIN,TARGET/big)),
    x:(S-x0-x1-1)/2/S,y:(S-y0-y1-1)/2/S,big};
  })();
  cache.set(key,p);return p;
 }
 async function fit(el){
  if(!el.isConnected)return;
  const cs=getComputedStyle(el),sig=cs.backgroundImage+cs.backgroundPosition+cs.backgroundSize;
  if(el.dataset.fitSig===sig)return;el.dataset.fitSig=sig;
  const f=frameOf(cs);if(!f)return;
  const k=(await measure(f))?.scale||1;
  if(el.isConnected)el.style.setProperty('--fit',k.toFixed(3));
 }
 function scan(root){
  for(const el of root.querySelectorAll('.food>.piece'))fit(el)
 }
 const st=document.createElement('style');st.textContent=`
html body #grid .cell .food>.piece{transform:scale(var(--fit,1))}
@keyframes stdBreathe{0%,100%{transform:scale(var(--fit,1),var(--fit,1))}50%{transform:scale(calc(var(--fit,1)*1.015),calc(var(--fit,1)*.97))}}`;
 document.head.append(st);
 function start(){
  const grid=document.getElementById('grid');if(!grid){setTimeout(start,300);return}
  scan(grid);
  // Transient impact nodes do not change a unit's atlas or pose.
  const dirty=new Set();
  let q=0;
  new MutationObserver(records=>{
   for(const {target,addedNodes} of records){
    if(!Array.from(addedNodes).some(n=>n.matches?.(".food,.piece")))continue;
    const cell=target.closest('.cell');
    if(cell&&(target===cell||target.matches('.food')))dirty.add(cell);
   }
   if(dirty.size&&!q)q=requestAnimationFrame(()=>{
    q=0;
    for(const cell of dirty)scan(cell);
    dirty.clear();
   });
  }).observe(grid,{childList:true,subtree:true});
 }
 start();
 // Read the computed atlas only once layout has produced a box.
 // Construction of a shop during a wave change can dirty the entire field.
 const portraits=new ResizeObserver(entries=>{
  for(const {target:el} of entries){
   portraits.unobserve(el);
   if(el.isConnected)center(el);
  }
 });
 window.stdSpriteFit={cache,scan,center(el){portraits.observe(el)}};
 async function center(el){
  const f=frameOf(getComputedStyle(el));if(!f)return;
  const box=await measure(f);if(!box||!el.isConnected)return;
  const k=.86/box.big;
  el.style.setProperty('--portrait-fit','translate('+box.x*k*100+'%,'+box.y*k*100+'%) scale('+k+')');
 }
})();
