()=>{
 const warnings=[],art=[],seen=new Set();
 const visible=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getClientRects().length;
 const root=document.querySelector('dialog[open]:modal:last-of-type')||document.querySelector('#overlay:not([hidden]) #dialog')||document.body;
 const rect=e=>e.getBoundingClientRect();
 const inside=r=>r.right>0&&r.bottom>0&&r.x<innerWidth&&r.y<innerHeight;
 const nodes=[...root.querySelectorAll('button,b,strong,small,label,h2,h3,.jokerKeyword,.coachMain,.exHead')];
 for(const e of nodes){
  if(!visible(e))continue;
  const r=rect(e),text=e.innerText.trim(),cs=getComputedStyle(e);
  if(!inside(r)||!text)continue;
  const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  if(!e.contains(top)&&!top?.contains(e))continue;
  if(e.matches('button') && (r.left< -2||r.right>innerWidth+2) && !e.closest('.options,.cardTiles,.stdTabs,.collectionBody,.settingsGrid'))warnings.push('outside '+text.slice(0,20));
  if(e.clientWidth&&e.scrollWidth>e.clientWidth+3&&cs.whiteSpace==='nowrap')warnings.push('overflow '+text.slice(0,38));
  if(!e.children.length){
   const range=document.createRange();range.selectNodeContents(e);
   if(new Set([...range.getClientRects()].map(a=>Math.round(a.top))).size>2)warnings.push('lines '+text.slice(0,32));
  }
  if(e.matches('button')&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight){
   for(const prev of seen){
    const a=rect(prev);
    if(!prev.contains(e)&&!e.contains(prev)&&Math.min(r.right,a.right)-Math.max(r.x,a.x)>4&&Math.min(r.bottom,a.bottom)-Math.max(r.y,a.y)>4)
     warnings.push('overlap '+text.slice(0,18)+' / '+prev.innerText.slice(0,18));
   }
   seen.add(e);
  }
 }
 for(const e of root.querySelectorAll('img,[data-evo-species],.piece,.packHero')){
  if(!visible(e)||!inside(rect(e)))continue;
  if(e.tagName==='IMG'&&e.complete&&!e.naturalWidth)warnings.push('image '+e.getAttribute('src'));
  const url=e.currentSrc||getComputedStyle(e).backgroundImage;
  const file=url.match(/\/play\/([^"?)]+)/)?.[1];
  if(file)art.push(file);
  if(e.dataset.evoSpecies){
   const id=e.dataset.evoSpecies, grade=[1,3,6][+e.dataset.evoForm];
   if(!foodEvolutionArt(id,grade).includes(file))warnings.push('art '+id+' '+file);
   const cell=e.closest('#grid .cell');
   if(cell&&player.board[[...cell.parentNode.children].indexOf(cell)]?.id!==id)warnings.push('identity '+id);
  }
 }
 for(const m of root.innerText.matchAll(/신수|수호신|폭식|덱|재료\s*받기|전투\s*시작\s*버튼|드래그\s*합성|다른 요리 선택/g))warnings.push('legacy '+m[0]);
 return {warnings:[...new Set(warnings)],art:[...new Set(art)],controls:seen.size};
}
