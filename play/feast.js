/* 폭식 대작전 (대표 채택안 12/10 · 재작업 12/13)
   한 손 이동만으로 음식을 먹고 커지며, 쫓아오던 적을 거꾸로 쫓아 먹고, 거대 요리몬가 되어 무리를 쓸어버리는 2분 휴식 모드.
   메인 전투·재화·저장과 분리(최고 점수만 이 기기에 기록). 그림은 기존 승인 에셋만 사용. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const launch=$('feastEntry'),sheet=$('feastSheet');
 if(!launch||!sheet)return;
 const BEST='nyamnyam.play.feast.best.v1';
 const IMG={};
 function preload(){
 if(IMG.field)return;
 for(const [k,src] of [['field','field-orchard.webp'],['food','ingredients-r02.webp'],['light','impacts.webp'],['market','actions.webp'],['smoke','art/fx/kn/smoke-07.webp'],['mob','enemy-sprites.webp'],['hero','guardian-actions.webp']]){const i=new Image();i.src=src;IMG[k]=i}
 IMG.mob.onload=()=>{
  if(IMG.flee)return;
  IMG.flee=tintAtlas('#29f7a956');IMG.chase=tintAtlas('#ff301658');
 };
 if(IMG.mob.complete&&IMG.mob.naturalWidth)IMG.mob.onload();
 }
 const HEROES=[
  {id:0,name:'몽젤',perk:'먹는 범위 넓음',reach:1.35,speed:1,magnet:0,boss:1},
  {id:1,name:'고글 백호',perk:'가장 빠름',reach:1,speed:1.3,magnet:0,boss:1},
  {id:2,name:'초코 흑룡',perk:'보스에게 강함',reach:1,speed:1,magnet:0,boss:1.6},
  {id:3,name:'크림 해태',perk:'음식을 끌어당김',reach:1,speed:1,magnet:1,boss:1}
 ];
 const DURATION=120,GIANT_AT=4,GIANT_TIME=12;
 const motionQuery=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>motionQuery.matches;
 const best=()=>{try{return +localStorage.getItem(BEST)||0}catch{return 0}};

 sheet.removeAttribute('style');sheet.className='feastStd';
 sheet.innerHTML=`<div class="fsTop"><b id="feastHeading">폭식 대작전</b><span id="fsInfo"></span><form method="dialog"><button class="stdXText" aria-label="닫기">닫기</button></form></div>
 <div class="fsStage"><canvas id="fsCanvas"></canvas>
  <div class="fsPick" id="fsReady"><h3>폭식 대작전</h3><p>아무 데나 눌러 끌기 · 먹고 커지면 쫓아오던 적도 꿀꺽!</p><div class="fsHeroes" id="fsHeroes"></div><small id="fsBest"></small></div>
  <div class="fsBanner" id="fsBanner" hidden></div>
  <div class="fsEnd" id="fsEnd" hidden><h3>완식!</h3><p id="fsResult"></p><button type="button" id="fsAgain">다시 도전</button></div>
 </div><div id="fsStick" hidden aria-hidden="true"><i></i></div>`;
 const cv=$('fsCanvas'),ctx=cv.getContext('2d'),info=$('fsInfo'),pick=$('fsReady'),banner=$('fsBanner'),endBox=$('fsEnd');
 for(const h of HEROES){
  const b=document.createElement('button');b.type='button';
  b.innerHTML='<i style="background-position:0% '+(h.id*100/3)+'%"></i><b>'+h.name+'</b><small>'+h.perk+'</small>';
  b.dataset.hero=h.id;b.onclick=()=>{if(!G)start(h)};$('fsHeroes').append(b);
 }
 $('fsAgain').onclick=()=>{endBox.hidden=true;showPick()};

 let G=null,raf=0,last=0,W=0,H=0;
 function showPick(){pick.hidden=false;$('fsBest').textContent=best()?'이 기기 최고 '+best().toLocaleString('ko-KR')+'점':'첫 도전!';info.textContent='2:00'}
 function resize(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0)}
 const U=()=>Math.min(W,H)/12;
 function say(text,cls,ms=1400){banner.textContent=text;banner.className='fsBanner '+(cls||'');banner.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>banner.hidden=true,ms)}
 const rand=(a,b)=>a+Math.random()*(b-a);
 function spawnFood(){
  let x,y;
  for(let i=0;i<10;i++){
   x=rand(.045,.955)*W;y=rand(.08,.90)*H;
   if(Math.hypot(x-G.x,y-G.y)>radius()*G.h.reach+U()&&
      !G.food.some(f=>Math.hypot(f.x-x,f.y-y)<1.35*U())&&
      !G.baskets.some(b=>Math.hypot(b.x-x,b.y-y)<1.5*U()))break;
  }
  G.food.push({x,y,n:Math.floor(Math.random()*12),bob:Math.random()*6});
 }
 function spawnMob(type){
  const side=Math.floor(Math.random()*4),x=side===0?14:side===1?W-14:rand(14,W-14),y=side===2?14:side===3?H-14:rand(14,H-14);
  const sizes={normal:rand(.85,1.3),fast:rand(1.35,1.95),armor:Math.min(3.35,G.size+.48),boss:3.6};
  const s=sizes[type];
  G.mobs.push({x,y,type,size:s,id:{normal:0,fast:19,armor:3,boss:5}[type],vx:0,vy:0,hp:type==='boss'?3:1,hit:0});
 }
 function start(h){
  pick.hidden=true;endBox.hidden=true;resize();
  G={h,t:0,score:0,size:1,x:W/2,y:H/2,vx:0,vy:0,face:1,lean:0,stride:0,zoom:1,bounce:0,dust:[],baskets:[],spawn:0,count:0,food:[],mobs:[],fx:[],giant:0,giants:0,eatenMobs:0,inv:0,shake:0,combo:0,comboT:0,dash:0,boss1:false,boss2:false};
  for(let i=0;i<25;i++)spawnFood();
  banner.hidden=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 }
 function finish(){
  cancelAnimationFrame(raf);raf=0;
  resetInput();const s=Math.round(G.score),b=best();if(s>b)try{localStorage.setItem(BEST,String(s))}catch{}
  $('fsResult').innerHTML='<b>'+s.toLocaleString('ko-KR')+'점</b>'+(s>b?' · 최고 기록!':'')+'<br>적 '+G.eatenMobs+'마리 · 거대화 '+G.giants+'회 · '+G.h.name;
  banner.hidden=true;endBox.hidden=false;G=null;
 }
 const ring=$('fsStick'),knob=ring.firstElementChild;
 const keys=new Set(), movement=/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/;
 const stickRadius=()=>Math.min(52,U()*1.48);
 function releaseStick(){ring.hidden=true;if(G)G.stick=null}
 function resetInput(){keys.clear();releaseStick()}
 sheet.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('form,.fsEnd')||G?.stick)return;
  if(!G){
   if(pick.hidden)return;
   const card=e.target.closest('[data-hero]');
   start(HEROES[card?.dataset.hero||0]);
  }
  const r=sheet.getBoundingClientRect();
  ring.style.width=ring.style.height=2*stickRadius()+'px';
  ring.style.left=e.clientX-r.left-sheet.clientLeft+'px';
  ring.style.top=e.clientY-r.top-sheet.clientTop+'px';
  knob.style.transform='none';ring.hidden=false;
  sheet.setPointerCapture(e.pointerId);
  G.stick={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,cx:e.clientX,cy:e.clientY,dx:0,dy:0};
 });
 function moveStick(e){
  const j=G?.stick;if(j?.id!==e.pointerId)return;
  const x=e.clientX-j.cx,y=e.clientY-j.cy,k=1/Math.max(stickRadius(),Math.hypot(x,y));
  j.dx=x*k;j.dy=y*k;
  const travel=stickRadius()*.7;
  knob.style.transform='translate('+j.dx*travel+'px,'+j.dy*travel+'px)';
 }
 // Touch events can be coalesced until a later frame during atlas decoding.
 sheet.addEventListener('pointerrawupdate',moveStick,{passive:true});
 sheet.addEventListener('pointermove',moveStick);
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
  sheet.addEventListener(event,e=>{if(G?.stick?.id===e.pointerId)releaseStick()});
 }
 addEventListener('keydown',e=>{
  if(!sheet.open||!movement.test(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;
  e.preventDefault();
  if(!G&&!pick.hidden)start(HEROES[0]);
  if(G)keys.add(e.code);
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',resetInput);
 document.addEventListener('visibilitychange',resetInput);
 function drive(dt,auto){
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  let x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
  let y=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
  const j=auto||G.stick;
  if(j){x=j.dx;y=j.dy}
  const len=Math.hypot(x,y),power=Math.min(1,Math.max(0,(len-.06)/.94));
  const speed=U()*(G.giant>0?7.6:6.3)*G.h.speed*power/(len||1);
  const k=1-Math.exp(-dt*(power?12:9));
  G.vx+=(speed*x-G.vx)*k;G.vy+=(speed*y-G.vy)*k;
  const r=radius();
  G.x=clamp(G.x+G.vx*dt,r,W-r);G.y=clamp(G.y+G.vy*dt,r,H-r);
  if(Math.abs(G.vx)>U()*.65)G.face=Math.sign(G.vx);
  G.lean+=(clamp(G.vx/(U()*7),-1,1)*.19-G.lean)*(1-Math.exp(-dt*10));
  const run=Math.min(1,Math.hypot(G.vx,G.vy)/(U()*6));
  const phase=G.stride;
  G.stride+=dt*run*4;
  if(!reduced()&&Math.floor(G.stride)>Math.floor(phase)){
   G.dust.push({x:G.x-G.vx*.06,y:G.y+r*.85,t:.32});
  }
 }
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const edible=m=>G.giant>0||G.size*(m.type==='boss'?G.h.boss:1)>m.size;
 function radius(){return U()*(G.giant>0?2.58:.69*Math.pow(G.size,.76))}
 function loop(now){
  if(!G)return;
  const dt=clamp((now-last)/1000,0,.05);last=now;
  if(sheet.open&&!document.hidden){
   step(dt);draw();
   if(G.t>=DURATION){finish();return}
  }
  raf=requestAnimationFrame(loop);
 }
 function bite(x,y,points,boss=false){
  G.score+=points;G.dash=.24;G.shake=Math.max(G.shake,boss ? .38 : .105);
  pop(x,y,(boss?'보스 꿀꺽! ':'')+'+'+points,boss?'#ffb3c4':'#fff3a0');
 }
 function grow(amount){
  if(G.giant>0)return;
  const before=Math.floor(G.size);
  G.size=Math.min(GIANT_AT,G.size+amount);
  if(Math.floor(G.size)<=before)return;
  G.bounce=.65;
  if(G.size<GIANT_AT){pop(G.x,G.y-radius(),'성장! Lv.'+Math.floor(G.size),'#adffce');return}
  G.giant=GIANT_TIME;G.giants++;G.shake=.4;
  say(G.h.name+' 거대화!','giant',1250);
  try{navigator.vibrate?.([60,40,120]);window.stdMusic?.duck(1500,.3)}catch{}
 }
 function waves(dt){
  if(G.t<15)return;
  if(!G.wave){
   G.wave=true;
   for(const x of [.22,.78])for(const y of [.25,.75])G.baskets.push({x:x*W,y:y*H});
   spawnMob('armor');say('쫓아오는 적보다 커져요!','warn')}
  G.spawn-=dt;
  if(G.spawn<=0&&G.mobs.length<5+Math.floor(G.t/10)){
   const type=['normal','fast','armor'][G.count++%3];
   const full=type==='armor'&&G.mobs.filter(m=>m.type==='armor').length>=3;
   spawnMob(full?'normal':type);
   G.spawn=.65;
  }
  if(G.t>=90&&!G.boss1){G.boss1=true;spawnMob('boss');say('보스의 역습!','warn')}
  if(G.t>=105&&!G.boss2){G.boss2=true;spawnMob('boss');say('마지막 보스!','warn')}
 }
 function step(dt,auto){
  G.t+=dt;
  for(const key of ['inv','shake','dash','bounce','giant'])G[key]=Math.max(0,G[key]-dt);
  if(!G.giant&&G.size===GIANT_AT){G.size=1.4;say('다시 먹고 커져요!')}
  G.zoom+=((G.giant&&!reduced() ? .84 : 1)-G.zoom)*(1-Math.exp(-dt*5));
  G.comboT-=dt;if(G.comboT<=0)G.combo=0;
  drive(dt,auto);
  const reach=radius()*G.h.reach;
  for(const f of G.food){
   const d=Math.hypot(f.x-G.x,f.y-G.y);
   if(G.h.magnet&&d<reach*3){f.x+=(G.x-f.x)*dt*3;f.y+=(G.y-f.y)*dt*3}
   if(d<reach+U()*.34){
    f.eaten=true;G.swallow=f;
    bite(f.x,f.y,10+G.combo++);G.comboT=1.2;
    grow((G.t<15 ? .059 : .092)/Math.sqrt(G.size));
   }
  }
  G.food=G.food.filter(f=>!f.eaten);
  while(G.food.length<25+Math.floor(G.t/15))spawnFood();
  waves(dt);
  for(const b of G.baskets){
   const dx=G.x-b.x,dy=G.y-b.y,d=Math.hypot(dx,dy),reach=radius()+U()*.56;
   if(d>=reach)continue;
   if(G.giant){b.dead=true;G.score+=100;G.shake=.18;pop(b.x,b.y,'와장창 +100','#ffdf71')}
   else{G.x=b.x+(d?dx/d:1)*reach;G.y=b.y+(d?dy/d:0)*reach}
  }
  G.baskets=G.baskets.filter(b=>!b.dead);
  for(const m of G.mobs){
   const boss=m.type==='boss',mr=U()*.49*m.size;
   const dx=G.x-m.x,dy=G.y-m.y,d=Math.hypot(dx,dy)||1;
   const flee=edible(m);
   const speed=U()*({fast:4.1,normal:2.65,armor:2.05,boss:3.15}[m.type])*(flee?-.62:1);
   m.vx=dx/d*speed;m.vy=dy/d*speed;
   // Scatter along the boundary instead of piling up in the corners.
   if(flee&&d>U()*5){
    if(m.x<=mr+1||m.x>=W-mr-1)m.vy=(m.y<H/2?1:-1)*Math.abs(speed);
    if(m.y<=mr+1||m.y>=H-mr-1)m.vx=(m.x<W/2?1:-1)*Math.abs(speed);
   }
   for(const other of G.mobs){
    if(other===m)continue;
    const x=m.x-other.x,y=m.y-other.y,dist=Math.hypot(x,y)||1;
    const overlap=mr+U()*.49*other.size-dist;
    if(overlap>0){m.vx+=x/dist*overlap*5;m.vy+=y/dist*overlap*5}
   }
   m.x=clamp(m.x+m.vx*dt,mr,W-mr);m.y=clamp(m.y+m.vy*dt,mr,H-mr);
   m.hit=Math.max(0,m.hit-dt);
   if(d>radius()*.84+mr*.77||m.hit)continue;
   if(flee){
    if(boss&&!G.giant&&--m.hp>0){
     m.hit=.28;G.shake=.2;pop(m.x,m.y,'쾅!','#ffd27a');continue
    }
    m.dead=true;G.eatenMobs++;G.swallow=null;
    bite(m.x,m.y,Math.round((boss?600:40*m.size)*(G.giant?1.5:1)),boss);
    if(boss)say('보스 제압!','giant',1100);
    grow(.12*m.size);
   }else if(!G.inv){
    G.inv=1.6;G.size=Math.max(1,G.size*.9);G.score=Math.max(0,G.score-30);G.shake=.25;
    m.x-=dx/d*U()*2;m.y-=dy/d*U()*2;
    pop(G.x,G.y,'아야!','#ff9a9a');try{navigator.vibrate?.(40)}catch{}
   }
  }
  G.mobs=G.mobs.filter(m=>!m.dead);
  G.fx=G.fx.filter(f=>(f.t-=dt)>0);
  G.dust=G.dust.filter(f=>(f.t-=dt)>0);
  const left=Math.max(0,Math.ceil(DURATION-G.t));
  const label=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · '+G.score.toLocaleString('ko-KR')+'점'+(G.combo>2?' · '+G.combo+'연속':'');
  if(info.textContent!==label)info.textContent=label;
 }
 function pop(x,y,text,color){G.fx.push({x,y,text,color,t:.9})}
 function sprite(img,cols,rows,c,r,x,y,w,h,flip){
  if(!img.width||img.complete===false)return;
  const sw=img.width/cols,sh=img.height/rows;
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,c*sw,r*sh,sw,sh,-w/2,-h/2,w,h);ctx.restore();
 }
 // Tint the existing atlas once so fleeing enemies stay readable on mobile.
 function tintAtlas(color){
  const img=IMG.mob,canvas=document.createElement('canvas');
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  const c=canvas.getContext('2d');
  c.drawImage(img,0,0);c.globalCompositeOperation='source-atop';
  c.fillStyle=color;c.fillRect(0,0,canvas.width,canvas.height);
  return canvas;
 }

 function food(it,x,y,z){sprite(IMG.food,4,3,it.n%4,Math.floor(it.n/4),x,y,z,z)}
 function drawHero(u,giant){
  const motion=!reduced(),z=radius()*2.42;
  const run=motion?Math.min(1,Math.hypot(G.vx,G.vy)/(6*u)):0;
  const hop=Math.sin(Math.PI*(G.stride%1))*run;
  const squash=(.075-.15*hop)*run;
  const bounce=motion?G.bounce/.65:0;
  const scale=1+.28*bounce*Math.sin((1-bounce)*Math.PI*3);
  const bite=Math.sin(G.dash/.24*Math.PI);
  for(const p of G.dust){
   ctx.globalAlpha=p.t*1.55;
   const size=u*(1-p.t*2);
   sprite(IMG.smoke,1,1,0,0,p.x,p.y-p.t*u,size,size);
  }
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(G.x,G.y-hop*u*.24);
  if(giant||bounce){
   ctx.globalAlpha=giant ? .60 : bounce;
   ctx.globalCompositeOperation='lighter';
   sprite(IMG.light,3,3,1,0,0,0,z*1.65,z*1.65);
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  if(motion)ctx.rotate(G.lean);
  ctx.scale(G.face*scale*(1+squash),scale*(1-squash));
  if(G.inv>0&&Math.floor(G.t*10)%2)ctx.globalAlpha=.72;
  const h=G.h.id;
  sprite(IMG.hero,2,4,0,h,0,0,z,z);
  // Enlarge the open mouth directly from each guardian's own 256px cell.
  if(bite>0&&IMG.hero.naturalWidth){
   const [x,y]=mouths[h],k=z/256;
   const mx=(x-128)*k,my=(y-128)*k;
   const w=32*k*(1+.28*bite),height=32*k*(1+.55*bite);
   ctx.drawImage(IMG.hero,x-16,h*256+y-16,32,32,mx-w/2,my-16*k,w,height);
   if(G.swallow&&G.dash>.10){
    const f=G.swallow,t=(G.dash-.10)/.14;
    food(f,mx+((f.x-G.x)*G.face-mx)*t,my+(f.y-G.y-my)*t,u*1.13*t);
   }
  }
  ctx.restore();
 }
 const mouths=[[162,133],[176,122],[190,128],[182,110]];
 function draw(){
  const s=reduced()?0:G.shake*9,giant=G.giant>0;
  ctx.save();ctx.translate(W/2+rand(-s,s),H/2+rand(-s,s));
  ctx.scale(G.zoom,G.zoom);ctx.translate(-W/2,-H/2);
  const f=IMG.field;
  if(f.naturalWidth){
   const k=Math.max((W+12)/f.naturalWidth,(H+12)/f.naturalHeight)/.84;
   ctx.drawImage(f,(W-f.naturalWidth*k)/2,(H-f.naturalHeight*k)/2,f.naturalWidth*k,f.naturalHeight*k);
  }
  const u=U(),tm=G.t;
  for(const it of G.food)food(it,it.x,it.y+Math.sin(tm*3+it.bob)*2,u*1.13);
  for(const b of G.baskets)sprite(IMG.market,4,4,1,1,b.x,b.y,u*1.85,u*1.85);
  for(const m of G.mobs){
   const z=u*1.15*m.size,flee=edible(m);
   const dir=Math.abs(m.vx)>Math.abs(m.vy)?(m.vx<0?1:2):(m.vy<0?3:0);
   const frame=m.hit>0?2:Math.floor(tm*6)%2;
   ctx.beginPath();ctx.ellipse(m.x,m.y+z*.32,z*.42,z*.16,0,0,7);
   ctx.fillStyle=flee?'#0c9951cc':'#d51e19cc';ctx.fill();ctx.lineWidth=2;
   ctx.strokeStyle=flee?'#bfffc8':'#ffd0d0';ctx.stroke();
   sprite((flee?IMG.flee:IMG.chase)||IMG.mob,15,18,(m.id%5)*3+frame,Math.floor(m.id/5)*3+[0,1,0,2][dir],m.x,m.y,z,z,dir===2);
  }
  drawHero(u,giant);
  ctx.textAlign='center';
  for(const p of G.fx){
   ctx.globalAlpha=Math.min(1,p.t*2);ctx.fillStyle=p.color;ctx.strokeStyle='#3a2210';ctx.lineWidth=3;
   ctx.font='bold '+Math.round(u*.61)+'px Kitchen,sans-serif';
   const yy=Math.max(22,p.y-12-(.9-p.t)*52),xx=clamp(p.x,46,W-46);
   ctx.strokeText(p.text,xx,yy);ctx.fillText(p.text,xx,yy);
  }
  ctx.restore();
  const pct=giant?G.giant/GIANT_TIME:(G.size-1)/(GIANT_AT-1);
  ctx.fillStyle='#24190dc9';ctx.fillRect(12,H-19,W*.32,9);
  ctx.fillStyle=giant?'#ffcf5a':'#53f5a7';ctx.fillRect(12,H-19,W*.32*pct,9);
  ctx.fillStyle='#fff';ctx.font='bold 14px Kitchen,sans-serif';ctx.textAlign='left';
  ctx.strokeStyle='#392313';ctx.lineWidth=3;
  const label=giant?'거대 요리몬  '+Math.ceil(G.giant)+'초':'Lv.'+Math.floor(G.size)+'  거대화까지';
  ctx.strokeText(label,14,H-25);ctx.fillText(label,14,H-25);
 }
 window.feastDebug=()=>G;
 // 시험용 자동 조종: 가까운 먹이로, 위험한 적은 피해서 n틱 진행
 window.feastSim=(n,dt=.05)=>{
  for(let i=0;i<n&&G&&G.t<DURATION;i++){
   let target=null,nearest=Infinity;
   for(const f of [...G.food,...G.mobs.filter(edible)]){
    const d=Math.hypot(f.x-G.x,f.y-G.y);
    if(d<nearest){nearest=d;target=f}
   }
   let dx=target.x-G.x,dy=target.y-G.y;
   for(const m of G.mobs){
    if(edible(m)||Math.hypot(m.x-G.x,m.y-G.y)>=U()*3)continue;
    dx+=(G.x-m.x)*2;dy+=(G.y-m.y)*2;
   }
   step(dt,{dx:dx/U(),dy:dy/U()});
  }
  return G&&{t:G.t,score:Math.round(G.score),size:+G.size.toFixed(2),eaten:G.eatenMobs,giants:G.giants,mobs:G.mobs.length}};
 launch.addEventListener("pointerdown",preload,{once:true});
 launch.onclick=()=>{preload();if(sheet.open)return;sheet.showModal();resize();showPick()};
 sheet.addEventListener('close',()=>{banner.hidden=true;cancelAnimationFrame(raf);raf=0;resetInput();G=null});
 addEventListener('resize',()=>{if(sheet.open){
   const w=W,h=H;resize();resetInput();
   if(G)for(const obj of [G,...G.food,...G.mobs,...G.baskets]){obj.x*=W/w;obj.y*=H/h}
  }});
 const css=document.createElement('style');
 css.textContent=`
 #feastSheet.feastStd{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;border-radius:0;background:#1c140f;color:#F3E8D5;display:flex;flex-direction:column;overflow:hidden;touch-action:none;user-select:none}
 #feastSheet.feastStd:not([open]){display:none}
 #feastSheet .fsTop{display:flex;align-items:center;gap:12px;padding:6px 12px;background:#314B40;border-bottom:2px solid #BCA57E;font-family:Kitchen,sans-serif}
 #feastSheet .fsTop b{font-size:20px}#feastSheet .fsTop span{flex:1;text-align:center;font-size:17px;color:#ffe08a}
 #feastSheet #fsStick{position:absolute;z-index:5;translate:-50% -50%;border:2px solid #fff9dfcf;border-radius:50%;background:#13272470;pointer-events:none}
 #feastSheet #fsStick i{position:absolute;inset:29%;border-radius:50%;background:#fff4c2ce;border:2px solid #56371799}
 #feastSheet .fsStage{position:relative;flex:1;min-height:0}
 #feastSheet canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
 #feastSheet .fsPick,#feastSheet .fsEnd{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#261707d9;font-family:Kitchen,sans-serif;text-align:center;padding:12px}
 #feastSheet .fsPick[hidden],#feastSheet .fsEnd[hidden]{display:none}
 #feastSheet h3{margin:0;text-shadow:0 3px 0 #472a14,0 0 6px #301804;font-size:clamp(24px,8dvh,40px);color:#ffe08a}
 #feastSheet .fsPick p{margin:0;font-size:clamp(13px,2vw,19px);line-height:1.45}
 #feastSheet .fsHeroes{display:grid;width:min(96%,600px);grid-template-columns:repeat(4,1fr);gap:10px}
 #feastSheet .fsHeroes button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px;box-shadow:0 4px 0 #503c27;border-radius:14px;border:2px solid #BCA57E;background:#F3E8D5;color:#49372D;font-family:Kitchen,sans-serif;min-height:44px}
 #feastSheet .fsHeroes i{width:clamp(56px,18dvh,96px);height:clamp(56px,18dvh,96px);background:url(guardian-actions.webp) no-repeat;background-size:200% 400%}
 #feastSheet .fsHeroes small{font-size:12px;color:#793D46}
 #feastSheet .fsEnd p{margin:0;font-size:18px;line-height:1.5}#feastSheet .fsEnd b{font-size:30px;color:#ffe08a}
 #feastSheet #fsAgain{min-width:180px;min-height:48px;border-radius:12px;border:2px solid #BCA57E;background:linear-gradient(#4f7a5f,#314B40);color:#fff;font:800 18px Kitchen,sans-serif}
 #feastSheet .fsBanner{position:absolute;left:50%;white-space:nowrap;top:5%;paint-order:stroke fill;translate:-50% 0;pointer-events:none;font:900 clamp(26px,8dvh,52px)/1 Kitchen,sans-serif;color:#ffe9a6;-webkit-text-stroke:3px #3a1d08;-webkit-text-fill-color:#fff0ad;text-shadow:0 4px 0 #2a1408,0 0 16px rgba(255,200,80,.7);animation:fsBan .4s cubic-bezier(.2,1.4,.35,1)}
 @layer nyamScreen {
  #feastSheet #fsReady{background:linear-gradient(#16261a55,#291a0a96),url(field-orchard.webp) center/cover !important}
  #feastSheet #fsReady h3{color:#fff2ad !important;font-size:clamp(24px,8dvh,40px) !important;text-shadow:0 3px 0 #472a14,0 0 6px #301804 !important}
  #feastSheet #fsReady p,#feastSheet #fsBest{color:#fff !important;font-size:clamp(14px,4.5dvh,19px) !important;text-shadow:0 2px 3px #261503 !important}
  #feastSheet #fsInfo{font-size:clamp(14px,2vw,19px) !important;text-align:center !important}
 }
 #feastSheet .fsBanner.warn{-webkit-text-fill-color:#ffb3a6}#feastSheet .fsBanner.giant{font-size:clamp(26px,8dvh,48px)}
 #feastSheet .fsBanner[hidden]{display:none}
 @keyframes fsBan{from{scale:2.4;opacity:0}}
 @media(prefers-reduced-motion:reduce){#feastSheet .fsBanner{animation:none}}
 @media (orientation:portrait){#feastSheet .fsHeroes{justify-content:center;grid-template-columns:repeat(2,minmax(0,140px))}}`;
 document.head.append(css);
})();
