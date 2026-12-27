// Collect confirmed deaths once per simulation tick. The pool, combo window
// and presentation clock belong to the view, never to saves or reward RNG.
(()=>{
 if(window.stdHitFeel)return;
 const bodies=Array.from({length:80},()=>({end:0}));
 const pieces=Array.from({length:96},()=>({end:0}));
 const images=new Map(),white=new WeakMap(),recent=[];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.className='killLayer';canvas.setAttribute('aria-hidden','true');
 const badge=document.createElement('b'),meter=document.createElement('div');
 badge.className='killBurst';meter.className='killMeter';
 function setLabel(el,text){
  if(!el.firstChild)el.append(document.createTextNode(text));
  else if(el.firstChild.data!==text)el.firstChild.data=text;
 }
 meter.innerHTML='<i></i><span></span>';
 let releaseLayer,meterAnim,meterLeft;
 // Build the meter while detached. The first click must not measure a
 // newly inserted subtree just to set a transform.
 if(meter.firstChild.animate){
  meterAnim=meter.firstChild.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:1000,fill:'both'});
  meterAnim.pause();
 }
 let owner,raf=0,tier=0,lastSound=-Infinity,lastStop=-Infinity,lastShake=-Infinity,slowUntil=0,hide,combo=0;
 const random=(lo,hi)=>lo+Math.random()*(hi-lo);
 const src=(type,s)=>type==='boss'?(window.chronicle?.art(s)?.slice(4,-5)||'boss-'+(368+s.stageNo)):'enemy-'+(type==='child'?'split':type);
 function image(key){
  if(!images.has(key)){
   const img=new Image();img.src='art/'+key+'.webp';images.set(key,img);
  }
  return images.get(key);
 }
 function silhouette(img){
  if(!white.has(img)){
   const tile=document.createElement('canvas');tile.width=tile.height=96;
   const c=tile.getContext('2d');c.drawImage(img,0,0,96,96);
   c.globalCompositeOperation='source-in';c.fillStyle='white';c.fillRect(0,0,96,96);
   white.set(img,tile);
  }
  return white.get(img);
 }
 function reset(s){
  owner=s;slowUntil=tier=combo=0;lastSound=lastStop=-Infinity;recent.length=0;
  for(const pool of [bodies,pieces])for(const v of pool)v.end=0;
  clearTimeout(hide);clearTimeout(releaseLayer);badge.sleep?.cancel();badge.sleep=null;badge.remove();canvas.remove();meter.remove();
  if(raf)battleScene.cancel(raf);raf=0;
 }
 function prepare(){
  if(owner!==null)reset(null);
 }
 function counters(s){
  if(globalThis.stdTurn?.on()&&stdTurn.phase==='prep'){prepare();return}
  if(s!==owner){
   reset(s);
   for(const type of ['normal','armor','split','fast','boss'])image(src(type,s));
  }
  // The field is watched by :has() selectors. Mount once on phase change,
  // before a kill can invalidate the HUD in the middle of an attack.
  if(!reduced.matches&&!canvas.isConnected&&globalThis.stdTurn?.phase==='fight')$('field').append(canvas);
  const left=s.enemies.length+(s.incoming?.length||0);
  if(!s.kills&&!left){meter.remove();return}
  const host=globalThis.stdTurn?.on()&&stdTurn.phase==='fight'?document.querySelector('.fightReport'):$('field');
  if(host&&meter.parentElement!==host)host.append(meter);
  const label=host===meter.parentElement&&host?.classList.contains('fightReport')
   ? '누적 처치 '+s.kills
   : '처치 '+s.kills+'   ·   남은 적 '+left;
  if(meter.lastChild.textContent!==label||meterLeft!==left){
   meterLeft=left;
   if(meter.lastChild.textContent!==label)setLabel(meter.lastChild,label);
   const progress=s.kills/Math.max(1,s.kills+left);
   if(meterAnim){
    meterAnim.currentTime=1000*progress;
   }else meter.firstChild.style.transform='scaleX('+progress+')';
  }
 }
 function count(now,n,boss){
  while(recent.length&&now-recent[0].time>500)recent.shift();
  const prior=recent.reduce((v,r)=>v+r.n,0);
  recent.push({time:now,n});combo=prior+n;
  const rank=v=>v>=20?3:v>=10?2:v>=5?1:0;
  tier=rank(combo);
  const up=tier>rank(prior);
  if(boss||up||now-lastSound>=150){
   lastSound=now;window.combatAudio?.play(boss?'death':'fall',boss?8:2,{combo},'',up);
  }
  if(!tier)return;
  const dock=(document.body.dataset.turn==='fight'&&$('drawPanel'))||$('field');
  // Avoid inserting/removing a child of the hand on every combo.
  // A class or hidden-attribute toggle also invalidates ancestor :has rules.
  if(badge.parentNode!==dock)dock.append(badge);
  if(badge.sleep){badge.sleep.cancel();badge.sleep=null}
  if(badge.dataset.tier!==String(tier))badge.dataset.tier=tier;const caption='멀티킬 ×'+combo;setLabel(badge,caption);
  if(up&&!reduced.matches){
   badge.pulse?.cancel();
   badge.pulse=badge.animate([{transform:'scale(.65)'},{offset:.32,transform:'scale(1.18)'},{transform:'scale(1)'}],230);
  }
  clearTimeout(hide);hide=setTimeout(()=>{
   if(dock.id!=='drawPanel'||!badge.animate||!badge.isConnected){badge.remove();return}
   badge.sleep=badge.animate([{visibility:'hidden'},{visibility:'hidden'}],{duration:1,fill:'both'});
   badge.sleep.finish();
  },560);
 }
 // Each burst gets one pass over the pools, including a full board wipe.
 let bodyCursor=0,pieceCursor=0;
 // Unit paths preserve smooth scaled edges without rebuilding geometry
 // for each flying fragment on every frame.
 const shard=new Path2D(),crumb=new Path2D(),coinArt=new Image();coinArt.src='art/ui/icon-coin.webp';
 shard.moveTo(-1,-1);shard.lineTo(1.6,0);shard.lineTo(-.6,1);shard.closePath();
 crumb.moveTo(-1.5,0);crumb.lineTo(.3,-.28);crumb.lineTo(1,.07);crumb.lineTo(.25,.28);crumb.closePath();
 function scatter(b,dense){
  const boss=b.type==='boss',shield=b.type==='armor',slide=b.type==='fast';
  const total=boss?26:dense?2:shield?7:slide?3:5;
  for(let i=0;i<total;i++){
   while(pieceCursor<pieces.length&&pieces[pieceCursor].end>b.start)pieceCursor++;
   if(pieceCursor===pieces.length)break;
   const p=pieces[pieceCursor++];
   const angle=random(-3.1,-.04),distance=random(.48,1.65)*b.size;
   p.start=b.start+i%4*11;p.ms=boss?630:random(250,420);p.end=p.start+p.ms;
   p.x=b.x;p.y=b.y;p.dx=Math.cos(angle)*distance;p.dy=Math.sin(angle)*distance;
   p.spin=random(-9,9);p.size=random(.075,.17)*b.size;p.shield=shield;
   p.color=(shield?['#ddefff','#6798c7','#ffc147']:slide?['#ffebbc','#f9c77c']:['#ffd378','#fff2cf','#ffbc52','#704334'])[i%(shield?3:slide?2:4)];
   p.coin=false;p.g=12*p.size;
  }
  // 코인이 통통 튀어 오른다(보상 계산과는 무관한 그림). 물량이 몰리면 한 닢만.
  const coins=boss?8:dense?(b.accent?1:0):2;
  for(let i=0;i<coins;i++){
   while(pieceCursor<pieces.length&&pieces[pieceCursor].end>b.start)pieceCursor++;
   if(pieceCursor===pieces.length)break;
   const p=pieces[pieceCursor++];
   p.start=b.start+40+i*26;p.ms=boss?random(520,700):random(400,520);p.end=p.start+p.ms;
   p.x=b.x;p.y=b.y;p.dx=random(-.75,.75)*b.size*(boss?1.5:1);p.dy=-random(1.5,2.3)*b.size*(boss?.9:1);
   p.g=b.size*(boss?2.6:3);p.size=b.size*(boss?.2:.34);p.spin=random(-5,5);p.coin=true;
  }
 }
 // One anchored rupture per accented impact. Draw under the victim in the lane plane.
 const cracks=new Path2D();
 for(let j=0;j<7;j++){
  const a=j*2.39996,x=Math.cos(a),y=Math.sin(a),k=.72+.13*(j%4);
  cracks.moveTo(0,0);cracks.lineTo(x*.3,y*.3);cracks.lineTo(x*.43-y*.13,y*.43+x*.13);
  cracks.lineTo(x*k,y*k);
  if(j%2){cracks.moveTo(x*.43-y*.13,y*.43+x*.13);cracks.lineTo(x*.48-y*.38,y*.48+x*.38)}
 }
 function launch(s,e,now,hold,dense,accent=false){
  const boss=e.type==='boss',slide=e.type==='fast';
  while(bodyCursor<bodies.length&&bodies[bodyCursor].end>now)bodyCursor++;
  const b=bodies[bodyCursor++]||(boss?bodies[0]:null);if(!b)return;
  const p=globalThis.enemyPaintPoint?.(e),[x,y]=pos(e.d);
  b.x=p?.[0]||x*canvas.width/100;b.y=p?.[1]||y*canvas.height/100;
  b.size=p?.[2]||canvas.height*(boss?.24:.1);
  // Keep the exact facing and walk frame that was on screen at impact.
  b.type=e.type;b.tile=!boss&&p?.surface;b.img=b.tile||image(src(e.type,s));
  b.accent=accent&&impactPrefs.sprites!==false;
  b.start=now+hold;b.ms=boss?620:400;b.end=b.start+b.ms;b.flash=impactPrefs.flash;b.white=impactPrefs.flash!==false;b.turn=random(1.9,3.1);b.far=random(.45,.75);
  const dir=Math.floor(e.d%1*4);
  b.flip=mobNodes.get(e)?.facing??((dir<2)===(slide||boss));
  if(b.accent||!globalThis.stdCombatPerf?.low||s.enemies.length<80)scatter(b,dense);
 }
 function kills(s,dead){
  bodyCursor=pieceCursor=0;
  if(s!==player||!playing||document.hidden||globalThis.motionBank?.visible===false)return;
  if(owner!==s)reset(s);
  const now=performance.now(),boss=dead.find(e=>e.type==='boss');
  count(now,dead.length,!!boss);
  if(reduced.matches)return;
  const dense=s.enemies.length+dead.length>=80;
  clearTimeout(releaseLayer);
  if(!canvas.isConnected)$('field').append(canvas);
  const w=Math.round(laneWidth||$('field').clientWidth),h=Math.round(laneHeight||$('field').clientHeight);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  // Only the first eligible finisher gets a local hold. Never stall input,
  // damage resolution or the second player's clock.
  let hold=0,finisher=null;
  if(impactPrefs.hold&&now-lastStop>240){
   const victims=dead.length>6&&s.shots.length>5?new Set(dead):null;
   for(const q of s.shots)if((q.rangeKind||q.critical||q.cadence==='heavy')&&q.enemy.hp<=0&&(victims?victims.has(q.enemy):dead.includes(q.enemy))){
    finisher=q.enemy;hold=q.rangeKind==='world'?120:70;lastStop=now;break;
   }
  }
  if(!boss&&dead.length>1)shake(now);
  if(boss){
   slowUntil=now+300;
   launch(s,boss,now,hold,dense,true);
   if(!(globalThis.stdCombatPerf?.low&&((typeof player!=='undefined'&&player?.enemies?.length)||0)>=80)&&impactPrefs.camera)$('field').animate([0,-5,4,-3,2,-1,0].map(x=>({transform:'translate('+x+'px,'+(-x*.55)+'px)'})),290);
  }
  let remaining=dense&&globalThis.stdCombatPerf?.low?8:bodies.length;
  if(!boss&&finisher){launch(s,finisher,now,hold,dense,true);remaining--}
  for(const e of dead)if(e!==boss&&(boss||e!==finisher)){
   launch(s,e,now,0,dense);
   if(!--remaining)break;
  }
  if(!raf)raf=battleScene.request(paint);
 }
 function shake(now){
  if(!(globalThis.stdCombatPerf?.low&&((typeof player!=='undefined'&&player?.enemies?.length)||0)>=80)&&impactPrefs.camera&&!reduced.matches&&now-lastShake>320){
   lastShake=now;
   // Shake the lane alone in dense mode. Moving the whole board forces
   // expensive compositing of every card, control and translucent overlay.
   const layer=globalThis.stdCombatPerf?.low||owner?.enemies.length>=180?$('enemies'):$('field');
   layer.animate([0,-2,1,0].map(x=>({transform:'translateX('+x+'px)'})),120);
  }
 }
 addEventListener('nyambattlesleep',()=>{
  if(document.hidden||paused){battleScene.cancel(raf);raf=0;canvas.remove()}
 });
 function paint(now){
  raf=0;
  if(owner!==player||document.hidden||reduced.matches||!$('homeScreen').hidden){reset(null);return}
  ctx.clearRect(0,0,canvas.width,canvas.height);
  let live=false;
  for(const b of bodies){
   if(b.end<=now)continue;
   live=true;
   const elapsed=Math.max(0,now-b.start),boss=b.type==='boss';
   // A stationary silhouette, then two diminishing blinks. Only debris travels.
   const t=Math.min(1,elapsed/b.ms),size=b.size;
   const fade=boss?Math.max(0,elapsed-300)/320:t;
   if(boss){
    ctx.beginPath();ctx.arc(b.x,b.y,b.size*(.28+1.45*t),0,Math.PI*2);
    ctx.lineWidth=1+8*(1-t);ctx.strokeStyle='#ffba32';ctx.stroke();
    ctx.fillStyle='rgba(255,124,29,'+(.62*(1-t))+')';ctx.fill();
   }
   if(b.accent){
    const radius=size*(.28+Math.min(1,t*4)*.95);
    ctx.save();ctx.translate(b.x,b.y+size*.25);ctx.scale(radius,radius*.51);
    ctx.globalAlpha=.92*(1-t*t);ctx.strokeStyle='#481a11';ctx.lineWidth=3.5/radius;ctx.stroke(cracks);
    ctx.strokeStyle=t<.3?'#fff4bf':'#ffae40';ctx.lineWidth=1.55/radius;ctx.stroke(cracks);ctx.restore();
    ctx.save();
    const kick=Math.sin(Math.min(1,t*1.85)*Math.PI);
    ctx.translate((b.flip?1:-1)*size*kick*.24,-size*kick*.22);
   }
   if(!boss){
    // 맛있게 맞고 간다: 눌렸다가(0~16%) 하얗게 번쩍, 맞은 반대쪽으로 빙글 돌며 튀어 올라 작아지고, 제자리엔 펑 하는 빛.
    const side=b.flip?1:-1,hit=Math.min(1,t/.16),fly=Math.max(0,(t-.16)/.84),punch=Math.sin(hit*Math.PI);
    const shrink=1-.6*fly*fly,sx=(1+.3*punch)*shrink,sy=(1-.32*punch)*shrink;
    const ox=side*size*b.far*fly,oy=-size*(1.5*fly-1.25*fly*fly)+size*.16*punch;
    if(t<.45){
     const u=t/.45,r=size*(.2+.62*Math.sqrt(u));
     ctx.globalAlpha=.7*(1-u);ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(b.x,b.y,r*.8,0,Math.PI*2);ctx.fill();
     ctx.globalAlpha=1-u;ctx.strokeStyle='#ffe9a0';ctx.lineWidth=Math.max(1.5,size*.17*(1-u));ctx.beginPath();ctx.arc(b.x,b.y,r,0,Math.PI*2);ctx.stroke();
     ctx.globalAlpha=1;
    }
    const src=b.tile||(b.img.naturalWidth?b.img:null);
    if(src){
     const lit=b.white&&t<.14,img=lit?(b.tile?(b.tile.flash||silhouette(b.tile)):silhouette(b.img)):src;
     const ratio=b.tile?1:(b.img.naturalWidth/b.img.naturalHeight||1),width=size*Math.min(1,ratio),height=size*Math.min(1,1/ratio);
     ctx.save();ctx.translate(b.x+ox,b.y+oy);ctx.rotate(side*b.turn*fly);ctx.scale((!b.tile&&b.flip?-1:1)*sx,sy);
     ctx.globalAlpha=fly<.72?1:Math.max(0,1-(fly-.72)/.28);
     ctx.drawImage(img,-width/2,-height/2,width,height);ctx.restore();ctx.globalAlpha=1;
    }
   }else if(b.tile){
    const img=b.flash?(b.tile.flash||silhouette(b.tile)):b.tile;
    if(!b.flash)ctx.globalAlpha=(1-fade)*(Math.floor(fade*5)%2?.48:1);
    ctx.drawImage(img,b.x-(size>>1),b.y-(size>>1),size,size);
    ctx.globalAlpha=1;
   }else if(b.img.naturalWidth){
    const img=b.flash?silhouette(b.img):b.img,ratio=img.naturalWidth/img.naturalHeight||b.img.naturalWidth/b.img.naturalHeight;
    const width=size*Math.min(1,ratio),height=size*Math.min(1,1/ratio);
    ctx.save();ctx.translate(b.x,b.y);if(b.flip)ctx.scale(-1,1);
    if(!b.flash)ctx.globalAlpha=Math.max(0,1-fade)*(Math.floor(fade*5)%2?.48:1);
    ctx.drawImage(img,-width/2,-height/2,width,height);ctx.restore();
   }
   if(b.accent)ctx.restore();
   b.flash=false;
  }
  for(const p of pieces){
   if(p.end<=now)continue;
   live=true;if(now<p.start)continue;
   const t=(now-p.start)/p.ms;
   if(p.coin){
    const im=coinArt,k=p.size*(t<.8?1:1-(t-.8)/.2);
    if(!im.naturalWidth)continue;
    ctx.setTransform(Math.cos(t*p.spin*.5)*1,0,0,1,p.x+p.dx*t,p.y+p.dy*t+p.g*t*t);
    ctx.drawImage(im,-k/2,-k/2,k,k);continue;
   }
   const r=p.size*(1-t);
   const cos=r*Math.cos(t*p.spin),sin=r*Math.sin(t*p.spin);
   ctx.setTransform(cos,sin,-sin,cos,p.x+p.dx*t,p.y+p.dy*t+(p.g??12*p.size)*t*t);
   ctx.fillStyle=p.color;ctx.fill(p.shield?shard:crumb);
  }
  ctx.resetTransform();
  if(live)raf=battleScene.request(paint);
  else if(globalThis.stdTurn?.phase!=='fight')releaseLayer=setTimeout(()=>canvas.remove(),550); // Reuse the clear layer for adjacent bursts.
 }
 window.stdHitFeel={on:true,prepare,kills,counters,shake,pace:now=>now<slowUntil?.32:1};
})();
