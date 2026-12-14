// Fit only static UI portraits. Battle sprites retain their pose and animation transforms.
(() => {
 const portraits='.gfxArt > .piece,.collectionPortrait > .piece,.tarotMedallion > .actionArt,.tarotMedallion > .piece,.stdArt > .stdGuideArt,.srUnit > .piece,#slots .food > .piece,.packHero > .piece';
 const labels='.cardFace strong,.gfxFace strong,[data-joker-id] b,[data-joker-id] .jokerKeyword,.ingredientName,.stdName';
 const pen=document.createElement('canvas').getContext('2d');
 function fit(n){
  if(!n.isConnected||!n.clientWidth)return;
  const effect=n.matches('.jokerKeyword'),compact=n.matches('.ingredientName,.stdName');
  const width=n.clientWidth-2, height=compact?24:n.clientHeight;
  const card=n.closest('[data-joker-id],.cardFace,.gfxFace'),joker=card?.matches('[data-joker-id]');
  // 2026-12-13 대표: 카드마다 글씨 크기가 들쭉날쭉하고 큰 건 너무 큼 → 카드 폭 기준 적당한 상한(짧은 글도 커지지 않음).
  const cap=card?.clientWidth?Math.max(effect?13:joker?16:15,Math.round(card.clientWidth*(effect?.07:joker?.085:.1))):99;
  const min=effect?10:compact?10:joker?16:11;
  const max=Math.max(min,Math.min(compact?16:effect?28:30,Math.floor(height*.88),cap));
  const value=n.textContent.trim();
  // Each effect is one line. Measure real rows instead of concatenating them.
  const rows=effect?Array.from(n.children,line=>line.textContent):[];
  let size=max;
  for(;size>min;size--){
   pen.font=size+'px Kitchen, sans-serif';
   if(effect&&rows.length){
    if(size*rows.length*1.05<=height&&rows.every(row=>pen.measureText(row).width<=width))break;
   }else if(pen.measureText(value).width<=width)break;
  }
  n.style.setProperty('--label-size',size+'px');
  // Browser line balancing can differ from the canvas estimate around punctuation.
  while(!compact&&size>min&&(n.scrollHeight>height+1||n.scrollWidth>n.clientWidth+1)){
   n.style.setProperty('--label-size',--size+'px');
  }
  if(card){n.dataset.fitSize=size;queueGroup(n)}
 }
 // 같은 창(조커 선택·뽑기 결과·도감)에 나란히 놓인 카드는 같은 종류 글씨를 가장 작은 크기 하나로 맞춘다.
 const groupQueue=new Set();let groupTimer=0;
 function queueGroup(n){groupQueue.add(n);if(!groupTimer)groupTimer=requestAnimationFrame(applyGroups)}
 function applyGroups(){
  groupTimer=0;const done=new Map();
  for(const n of groupQueue){
   if(!n.isConnected)continue;
   const card=n.closest('[data-joker-id],.cardFace,.gfxFace'),root=card?.parentElement?.closest('.options,.gfxGrid,.collectionResults,.labGrid,dialog,#dialog,.stdCard')||card?.parentElement?.parentElement;
   if(!root)continue;
   const sel=card.matches('[data-joker-id]')?'[data-joker-id] '+(n.matches('.jokerKeyword')?'.jokerKeyword':'b'):card.matches('.gfxFace')?'.gfxFace strong':'.cardFace strong';
   if(!done.has(root))done.set(root,new Set());
   if(done.get(root).has(sel))continue;done.get(root).add(sel);
   const group=[...root.querySelectorAll(sel)].filter(e=>e.dataset.fitSize);
   const size=Math.min(...group.map(e=>+e.dataset.fitSize))+'px';
   group.forEach(e=>{if(e.style.getPropertyValue('--label-size')!==size)e.style.setProperty('--label-size',size)});
  }
  groupQueue.clear();
 }
 const watch=new ResizeObserver(entries=>entries.forEach(e=>fit(e.target)));
 function scan(node){
  if(node.nodeType!==1)return;
  if(node.matches(labels))watch.observe(node);
  node.querySelectorAll(labels).forEach(n=>watch.observe(n));
  if(node.matches(portraits))window.stdSpriteFit?.center(node);
  node.querySelectorAll(portraits).forEach(n=>window.stdSpriteFit?.center(n));
 }
 window.fitKitchenCards=scan;
 const roots=['slots','store','dialog'];
 const observer=new MutationObserver(changes=>{
  for(const change of changes){
   if(change.type==='characterData'){
    const n=change.target.parentElement?.closest(labels);if(n)fit(n);
   }else change.addedNodes.forEach(scan);
  }
 });
 for(const id of roots){
  const root=document.getElementById(id);
  if(root){scan(root);observer.observe(root,{childList:true,subtree:true,characterData:true})}
 }
 new MutationObserver(changes=>{
  for(const change of changes)for(const node of change.addedNodes)if(node.matches?.('dialog.gfx'))scan(node);
 }).observe(document.body,{childList:true});
 document.fonts.ready.then(()=>document.querySelectorAll(labels).forEach(fit));
})();
