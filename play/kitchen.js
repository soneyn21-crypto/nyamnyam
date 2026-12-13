// Fit only static UI portraits. Battle sprites retain their pose and animation transforms.
(() => {
 const portraits='.gfxArt > .piece,.collectionPortrait > .piece,.tarotMedallion > .actionArt,.tarotMedallion > .piece,.stdArt > .stdGuideArt,.srUnit > .piece,#slots .food > .piece,.packHero > .piece';
 const labels='.cardFace strong,.gfxFace strong,[data-joker-id] b,[data-joker-id] .jokerKeyword,.ingredientName,.stdName';
 const pen=document.createElement('canvas').getContext('2d');
 function fit(n){
  if(!n.isConnected||!n.clientWidth)return;
  const effect=n.matches('.jokerKeyword'),compact=n.matches('.ingredientName,.stdName');
  const width=n.clientWidth-2, height=compact?24:n.clientHeight;
  const min=compact?10:effect?13:n.closest('[data-joker-id]')?16:11;
  const max=Math.max(min,Math.min(compact?16:effect?28:30,Math.floor(height*.88)));
  const value=n.textContent.trim();
  let size=max;
  for(;size>min;size--){
   pen.font=size+'px Kitchen, sans-serif';
   if(pen.measureText(value).width<=width)break;
   if(effect&&size*2.24<=height){
    let rows=1,line='';
    for(const word of value.split(/\s+/)){
     if(pen.measureText(line+' '+word).width>width){rows++;line=word}
     else line+=(line?' ':'')+word;
    }
    if(rows<=2)break;
   }
  }
  n.style.setProperty('--label-size',size+'px');
  // Browser line balancing can differ from the canvas estimate around punctuation.
  while(!compact&&size>min&&(n.scrollHeight>height+1||n.scrollWidth>n.clientWidth+1)){
   n.style.setProperty('--label-size',--size+'px');
  }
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
