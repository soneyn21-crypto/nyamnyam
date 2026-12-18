// Test-only art adapter. The existing recipe table and loot pool stay authoritative.
(()=>{
 const catalog=window.yori53,sys=window.nyamSys
 const tag=id=>sys.artOk(id)?id.slice(1):''
 const available=id=>!!(catalog[tag(id)]?.static||window.YORIMON_ART?.[tag(id)])
 function pending(id){
  const k=tag(id)
  return '<span class="piece dishArt cookedActor pending53" style="display:grid;place-items:center;font:bold 12px sans-serif;color:#ffeaac;text-shadow:0 1px 3px black;background:#25192de6;border-radius:10px">'+(k?'#'+k:'보관')+'</span>'
 }
 const phase=g=>g>=6?3:g>=3?2:1
 function draw(id,grade,large=false){
  const k=tag(id),s=phase(grade),meta=catalog[k]
  const original=window.YORIMON_ART?.[k]
  if(original)return '<span class="piece dishArt cookedActor evoActor" style="display:inline-block;aspect-ratio:1;background:url('+original.pt+') center '+(s-1)*50+'%/100% 300% no-repeat"></span>'
  if(!meta?.static)return k?pending(id):''
  const size=large?meta.static[s-1]:160
  return '<span aria-hidden="true" class="piece dishArt cookedActor evoActor y53" data-y53="'+k+'" data-stage="'+s+'" style="display:inline-block;aspect-ratio:1;background:url(art/v53/'+k+'-'+s+'-'+size+'.webp) center/contain no-repeat"></span>'
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const cache=new Map()
 function warm(sprite){
  const k=sprite.dataset.y53,s=sprite.dataset.stage,info=catalog[k]?.motion[s]
  if(!info)return
  const src='art/v53/'+k+'-m'+s+'.webp'
  if(!cache.has(src)){const img=new Image();img.src=src;cache.set(src,img)}
  return {img:cache.get(src),info,src}
 }
 function attack(sprite,windup=300,speed=1,aim){
  if(!sprite||reduce.matches)return
  const m=warm(sprite)
  if(!m?.img.naturalWidth)return
  const [count,hit]=m.info
  const duration=windup*count/hit
  const frames=strikeFrames53(sprite.dataset.y53,sprite.dataset.stage,m.src,count,hit,aim)
  sprite._strike53?.cancel()
  const a=sprite.animate(frames,{duration})
  a.playbackRate=speed;sprite._strike53=a
  return a
 }
 const byRecipe=new Map(sys.units.filter(u=>u.art&&sys.artOk(u.id)&&!window.YORIMON_ART?.[tag(u.id)]).map(u=>[u.art,u.id]))
 const oldIds=new Map(sys.units.filter(u=>u.art&&!sys.artOk(u.id)&&u.kind!=='four').map(u=>[u.art,u]))
 const linked=id=>typeof player!=='undefined'&&player?.linkedCards?.[id]
 function fromRecipe(id,grade,large){
  const card=linked(id)
  if(card)return draw(card,grade,large)
  if(series53.cards.has(id)&&!sys.byId[series53.cards.get(id).u.id].art)return draw(series53.cards.get(id).u.id,grade,large)
  if(byRecipe.has(id))return draw(byRecipe.get(id),grade,large)
  const old=oldIds.get(id)
  if(!old)return ''
  // A save may still call for a recipe without an equivalent in the new roster.
  // Preserve its stats and show its actual recipe name, never an unrelated creature.
  const label=document.createElement('span')
  label.className='piece dishArt cookedActor evoActor legacyRecipe53'
  label.textContent=old.name
  return label.outerHTML
 }
 // Contact-only overlays, no target lookup or damage calls.
 function contact(field,id,grade,point){
  const k=tag(id),stage=phase(grade)
  if(reduce.matches||!catalog[k]?.static)return
  let emitted=false
  function flash(asset,x,y,angle,duration,frames){
   if(point?.compact&&emitted)return
   emitted=true
   const img=new Image()
   img.src='art/fx/'+asset+'.webp';img.alt=''
   img.style.cssText='position:absolute;left:'+x+'%;top:'+y+'%;width:min(22cqw,42cqh);height:auto;translate:-50% -50%;rotate:'+angle+'deg;pointer-events:none'
   if(point){
    img.className="v53Impact"
    img.style.left=(point.x+(x-73)*.36)+"%"
    img.style.top=(point.y+(y-50)*.55)+"%"
    img.style.width=(7+stage*1.45)+"%"
    img.style.rotate=(angle+point.angle)+"deg"
    duration=Math.max(85,duration/point.speed)
   }
   field.append(img)
   img.animate(frames,{duration,easing:'ease-out'}).onfinish=()=>img.remove()
  }
  const burst=[{scale:'.28',opacity:1},{scale:'1',opacity:1,offset:.34},{scale:'1.12',opacity:0}]
  const arc=[{transform:'rotate(-65deg) scale(.35)',opacity:.7},{transform:'rotate(12deg) scale(1.05)',offset:.6},{transform:'rotate(80deg) scale(1.1)',opacity:0}]
  const jab=[{transform:'translateX(-55%) scaleX(.25)'},{transform:'translateX(0) scaleX(1.2)',offset:.45},{transform:'translateX(24%) scaleX(.85)',opacity:0}]
  if(k==='053'){
   flash(['sl-holy-cross','sl-thrust-orange','sl-cross-gold'][stage-1],72,50,0,220,[burst,jab,arc][stage-1])
  }else if(k==='054'){
   flash('sl-sweep-cyan',70,50,25,235,arc)
   if(stage===3)flash('sl-crescent-pink',77,47,180,175,arc)
  }else if(k==='055'){
   flash('sl-smash-gold',71,56,15,215,[{transform:'translate(-25%,-36%) scale(.4)'},{transform:'translateY(10%) scale(1.1)',offset:.32},{transform:'scale(1.2,.55)',opacity:0}])
  }else if(k==='056')flash('sl-whirl-green',72,50,0,240,arc)
  else if(k==='057')flash('sl-claw-red',73,52,25,220,burst)
  else if(k==='060')flash('sl-crescent-pink',72,50,-15,260,arc)
  else if(k==='061')flash('sl-thrust-orange',74,50,0,145,jab)
  else if(k==='076')flash('sl-rise-fire',73,50,0,230,[{transform:'translateY(36%) scaleY(.2)'},{transform:'translateY(-20%)',opacity:0}])
  else if(k==='091')flash('sl-smash-gold',74,57,0,200,burst)
  else {
   // Contact choreography in local raid coordinates. All effects are decorative.
   const fan=(asset,n,spread,angle=0)=>{for(let i=0;i<n;i++){
    const t=i-(n-1)/2
    flash(asset,73+Math.abs(t)*1.3,51+t*spread,angle+t*22,135+35*i,jab)
   }}
   const cross=(l,r)=>{flash(l,71,49,32,185,arc);flash(r,75,52,-65,235,jab)}
   const hammer=(asset,x=73)=>flash(asset,x,58,0,245,[{transform:'translateY(-60%) scale(.4)'},{transform:'scale(1.25,.75)',offset:.4},{transform:'scale(1.5,.4)',opacity:0}])
   const spin=(asset,turn=240)=>flash(asset,73,50,0,275,[{transform:'rotate(0) scale(.32)'},{transform:'rotate('+turn+'deg) scale(1.15)',offset:.74},{opacity:0,transform:'rotate('+turn*1.3+'deg) scale(.85)'}])
   const wave=(a,b)=>{flash(a,70,58,-28,230,jab);flash(b,75,46,25,285,arc)}
   const puff=(a)=>{for(const i of [-1,0,1])flash(a,72+i*3,50+i*i*4,i*28,220+i*45,[{transform:'scale(.13)'},{transform:'translateY(-24%) scale(.45)',offset:.66},{transform:'translateY(-50%) scale(.62)',opacity:0}])}
   const cut='sl-cross-gold',push='sl-thrust-orange',ice='sl-crescent-ice',rose='sl-crescent-pink',fire='sl-rise-fire',paw='sl-claw-red',vine='sl-whirl-green',light='sl-holy-cross',ink='sl-shadow-purple',sweep='sl-sweep-cyan',smash='sl-smash-gold',bolt='sl-arc-bolt'
   switch(+k){
    case 58:hammer(smash,70);hammer(paw,76);break
    case 59:cross(push,paw);break
    case 62:wave(sweep,push);break
    case 63:cross(ice,rose);break
    case 64:puff(smash);break
    case 65:fan('shot-red',3,4);break
    case 66:fan(push,2,2);break
    case 67:cross(vine,cut);break
    case 68:spin(rose);break
    case 69:fan(smash,3,2,36);break
    case 70:spin(smash,360);break
    case 71:hammer(ink);break
    case 72:wave(push,cut);break
    case 73:flash(push,73,50,-15,230,arc);break
    case 74:hammer(cut);break
    case 75:cross(fire,paw);break
    case 77:cross(cut,sweep);break
    case 78:hammer(smash);flash(light,74,49,0,200,burst);break
    case 79:hammer(smash);hammer(fire,76);break
    case 80:puff(ink);flash(sweep,75,51,0,230,arc);break
    case 81:cross(paw,smash);break
    case 82:wave(paw,fire);break
    case 83:fan(push,2,5);hammer(smash);break
    case 84:fan(ice,3,3);break
    case 85:fan(cut,4,4);break
    case 86:flash(fire,72,50,90,235,jab);break
    case 87:hammer(fire);puff('shot-red');break
    case 88:cross(smash,cut);break
    case 89:spin(vine,-300);flash(ink,74,52,0,195,burst);break
    case 90:fan('shot-leaf',3,4,-45);spin(vine,110);break
    case 92:spin(fire,310);break
    case 93:cross(sweep,paw);puff('shot-water');break
    case 94:spin(light,90);flash(rose,73,52,0,180,burst);break
    case 95:fan(push,4,5,-30);break
    case 96:fan(bolt,3,6);fan(cut,3,4);fan(vine,3,2);break
    case 97:spin(cut,520);break
    case 98:fan(fire,3,5,90);break
    case 99:spin(smash,150);flash(light,73,50,0,165,burst);break
    case 100:wave(ice,fire);flash(sweep,75,54,-15,210,burst);break
   }
  }
 }
 const hasMotion=id=>!reduce.matches&&!!catalog[tag(byRecipe.get(id)||linked(id)||'')]?.motion[3]
 // The enemy painter spreads a pack off the centre line. Keep combat coordinates intact.
 function paintPoint(target,x,y){
  const pt=target&&globalThis.enemyPaintPoint?.(target)
  return pt&&(pt[0]||pt[1])&&laneWidth>0&&laneHeight>0?[100*pt[0]/laneWidth,100*pt[1]/laneHeight]:[x,y]
 }
 function boardHit(surface,sprite,p,dx,dy,speed,x=p.x,y=p.y,compact=false){
  if(!sprite||!p||p.swept)return
  contact(surface,'r'+sprite.dataset.y53,p.grade,{x,y,compact,angle:Math.atan2(dy,dx)*180/Math.PI,speed})
  p.swept=true
 }
 window.art53={paintPoint,boardHit,linked,hasMotion,available,tag,pending,draw,warm,attack,fromRecipe,contact}
})()
