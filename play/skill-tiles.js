// 기술이 실제로 닿는 길을 바닥에 잠깐 비춘다. 판정은 skill-range.js 의 covers() 를 그대로 묻기만 하고 바꾸지 않는다.
(()=>{
 const NS='http://www.w3.org/2000/svg',STEP=1/240,LIFE=460,MAX=4;
 const COLOR={fire:'#ff8a3c',ice:'#8fe4ff',water:'#5cc4ff',nature:'#9be36a',magic:'#d08bff',holy:'#ffe27a',earth:'#f0b062',lightning:'#ffe65c'};
 let svg,pool=[],next=0,host;
 function layer(){
  const f=document.getElementById('field');if(!f)return null;
  if(svg?.isConnected&&host===f)return svg;
  host=f;svg=document.createElementNS(NS,'svg');svg.id='skillTiles';svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  // 적 그림 아래, 길 위. 자리는 적이 걷는 층과 같다
  const road=document.getElementById('unitRangeLayer'),at=road?.parentNode||f;
  svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4';
  pool=Array.from({length:MAX},()=>{const g=document.createElementNS(NS,'g');g.style.opacity=0;for(const w of ['wide','core']){const p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('vector-effect','non-scaling-stroke');p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');p.dataset.k=w;g.append(p)}svg.append(g);return g});
  at.insertBefore(svg,road||null);return svg;
 }
 // 길을 잘게 훑어 맞는 구간만 이어 그린다
 function path(area){
  let d='',on=false;const probe={hp:1,d:0,uid:area.uid};
  for(let k=0;k<=240;k++){
   probe.d=Math.min(k*STEP,1-1e-6);
   const hit=skillRange.covers(area,probe);
   if(hit){const [x,y]=pos(probe.d);d+=(on?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}
   on=hit;
  }
  return d;
 }
 function show(area){
  if(area.kind==='strike'||typeof ended!=='undefined'&&ended||document.hidden)return;
  if(!layer())return;
  const d=path(area);if(!d)return;
  const g=pool[next=(next+1)%MAX],tile=Math.min(area.w*svg.clientWidth,area.h*svg.clientHeight)/100||36,c=COLOR[area.element]||'#ffe27a',low=!!globalThis.stdPower?.low;
  const [wide,core]=g.children;
  // 가장자리는 옅고 가운데가 밝은 띠. 폭을 달리한 두 겹이면 번진 빛처럼 보인다
  wide.setAttribute('d',d);wide.setAttribute('stroke',c);wide.setAttribute('stroke-width',tile*.94);wide.setAttribute('stroke-opacity','.16');
  core.setAttribute('d',d);core.setAttribute('stroke',c);core.setAttribute('stroke-width',tile*.66);core.setAttribute('stroke-opacity','.24');
  g.getAnimations?.().forEach(a=>a.cancel());
  g.animate(low?[{opacity:1},{opacity:1,offset:.7},{opacity:0}]:[{opacity:0},{opacity:1,offset:.16},{opacity:.9,offset:.62},{opacity:0}],{duration:LIFE,easing:'ease-out'});
 }
 globalThis.skillTiles={show,path};
})();
