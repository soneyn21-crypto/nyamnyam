/* 폭식 대작전 (대표 채택안 12/10 · 재작업 12/13)
   한 손 이동만으로 음식을 먹고 커지며, 쫓아오던 적을 거꾸로 쫓아 먹고, 거대 신수가 되어 무리를 쓸어버리는 2분 휴식 모드.
   메인 전투·재화·저장과 분리(최고 점수만 이 기기에 기록). 그림은 기존 승인 에셋만 사용. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const launch=$('feastEntry'),sheet=$('feastSheet');
 if(!launch||!sheet)return;
 const BEST='nyamnyam.play.feast.best.v1';
 const IMG={};
 for(const [k,src] of [['field','field-orchard.webp'],['food','pieces.webp?v=r4'],['mob','enemy-sprites.webp'],['hero','guardian-actions.webp']]){const i=new Image();i.src=src;IMG[k]=i}
 const HEROES=[
  {id:0,name:'몽젤',perk:'먹는 범위 넓음',reach:1.35,speed:1,magnet:0,boss:1},
  {id:1,name:'고글 백호',perk:'가장 빠름',reach:1,speed:1.3,magnet:0,boss:1},
  {id:2,name:'초코 흑룡',perk:'보스에게 강함',reach:1,speed:1,magnet:0,boss:1.6},
  {id:3,name:'크림 해태',perk:'음식을 끌어당김',reach:1,speed:1,magnet:1,boss:1}
 ];
 const DURATION=120,GIANT_AT=4,GIANT_TIME=12;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const best=()=>{try{return +localStorage.getItem(BEST)||0}catch{return 0}};

 sheet.removeAttribute('style');sheet.className='feastStd';
 sheet.innerHTML=`<div class="fsTop"><b>폭식 대작전</b><span id="fsInfo"></span><form method="dialog"><button class="stdXText" aria-label="닫기">닫기</button></form></div>
 <div class="fsStage"><canvas id="fsCanvas"></canvas>
  <div class="fsPick" id="fsPick"><h3>신수를 골라 출발!</h3><p>손가락을 대고 움직이면 신수가 따라가요. 음식을 먹어 커지면, 쫓아오던 적을 거꾸로 잡아먹을 수 있어요.</p><div class="fsHeroes" id="fsHeroes"></div><small id="fsBest"></small></div>
  <div class="fsBanner" id="fsBanner" hidden></div>
  <div class="fsEnd" id="fsEnd" hidden><h3>완식!</h3><p id="fsResult"></p><button type="button" id="fsAgain">다시 도전</button></div>
 </div>`;
 const cv=$('fsCanvas'),ctx=cv.getContext('2d'),info=$('fsInfo'),pick=$('fsPick'),banner=$('fsBanner'),endBox=$('fsEnd');
 for(const h of HEROES){
  const b=document.createElement('button');b.type='button';
  b.innerHTML='<i style="background-position:0% '+(h.id*100/3)+'%"></i><b>'+h.name+'</b><small>'+h.perk+'</small>';
  b.onclick=()=>start(h);$('fsHeroes').append(b);
 }
 $('fsAgain').onclick=()=>{endBox.hidden=true;showPick()};

 let G=null,raf=0,last=0,W=0,H=0;
 function showPick(){pick.hidden=false;$('fsBest').textContent=best()?'이 기기 최고 '+best().toLocaleString('ko-KR')+'점':'첫 도전!';info.textContent='미니 게임 · 최고 기록에 도전해요'}
 function resize(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0)}
 const U=()=>Math.min(W,H)/12;
 function say(text,cls,ms=1400){banner.textContent=text;banner.className='fsBanner '+(cls||'');banner.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>banner.hidden=true,ms)}
 const rand=(a,b)=>a+Math.random()*(b-a);
 function spawnFood(){G.food.push({x:rand(.05,.95)*W,y:rand(.08,.95)*H,n:Math.floor(Math.random()*25),r:.32,bob:Math.random()*6})}
 function spawnMob(type){
  const side=Math.floor(Math.random()*4),x=side===0?14:side===1?W-14:rand(14,W-14),y=side===2?14:side===3?H-14:rand(14,H-14);
  const sizes={normal:rand(.45,.8),fast:rand(.4,.7),armor:rand(1.05,1.45),boss:3.6};
  const lvl=Math.min(1,G.t/DURATION);
  const s=type==='boss'?sizes.boss:sizes[type]*(1+lvl*1.4);
  G.mobs.push({x,y,type,size:s,id:[0,19,3,2,5][{normal:0,fast:1,armor:2,boss:4}[type]],d:0,vx:0,vy:0,hp:type==='boss'?3:1,hit:0});
 }
 function start(h){
  pick.hidden=true;endBox.hidden=true;resize();
  G={h,t:0,score:0,size:1,x:W/2,y:H/2,tx:W/2,ty:H/2,food:[],mobs:[],fx:[],giant:0,giants:0,eatenMobs:0,inv:0,shake:0,combo:0,comboT:0,dash:0,boss1:false,boss2:false};
  for(let i=0;i<18;i++)spawnFood();
  for(let i=0;i<4;i++)spawnMob('normal');
  say('먹어서 커져라!','go');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 }
 function finish(){
  cancelAnimationFrame(raf);raf=0;
  const s=Math.round(G.score),b=best();if(s>b)try{localStorage.setItem(BEST,String(s))}catch{}
  $('fsResult').innerHTML='<b>'+s.toLocaleString('ko-KR')+'점</b>'+(s>b?' · 최고 기록!':'')+'<br>적 '+G.eatenMobs+'마리 · 거대화 '+G.giants+'회 · '+G.h.name;
  banner.hidden=true;endBox.hidden=false;G=null;
 }
 // 한 손 조작: 누른 채 움직이면 그 지점으로 이동
 const point=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{if(!G)return;cv.setPointerCapture?.(e.pointerId);[G.tx,G.ty]=point(e)});
 cv.addEventListener('pointermove',e=>{if(!G||!(e.buttons||e.pointerType==='touch'))return;[G.tx,G.ty]=point(e)});

 function radius(){return G.giant>0?U()*1.7:U()*.55*Math.min(G.size,2.8)}
 function loop(now){
  if(!G)return;
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!sheet.open||document.hidden){raf=requestAnimationFrame(loop);return}
  step(dt);draw();
  if(G&&G.t>=DURATION){finish();return}
  raf=requestAnimationFrame(loop);
 }
 function step(dt){
  G.t+=dt;G.inv=Math.max(0,G.inv-dt);G.shake=Math.max(0,G.shake-dt);G.dash=Math.max(0,G.dash-dt);
  G.comboT-=dt;if(G.comboT<=0)G.combo=0;
  const R=radius(),giant=G.giant>0;
  // 이동
  const sp=U()*(5.2+ (giant?2:0))*G.h.speed/Math.sqrt(Math.max(1,G.size*.6));
  const dx=G.tx-G.x,dy=G.ty-G.y,dl=Math.hypot(dx,dy);
  if(dl>2){const m=Math.min(dl,sp*dt);G.x+=dx/dl*m;G.y+=dy/dl*m;G.face=dx<0?-1:1}
  G.x=Math.max(R*.5,Math.min(W-R*.5,G.x));G.y=Math.max(R*.5,Math.min(H-R*.5,G.y));
  if(giant){G.giant-=dt;if(G.giant<=0){G.size=1.4;say('거대화 종료 · 다시 먹어서 커져요!','')}}
  // 음식
  const reach=R*G.h.reach;
  for(const f of G.food){
   const d=Math.hypot(f.x-G.x,f.y-G.y);
   if(G.h.magnet&&d<reach*3){f.x+=(G.x-f.x)*dt*3;f.y+=(G.y-f.y)*dt*3}
   if(d<reach+U()*.3){f.eaten=true;G.size+=.08/Math.sqrt(Math.max(1,G.size));G.score+=10*(1+G.combo*.1);G.combo++;G.comboT=1.2;G.dash=.18;pop(f.x,f.y,'+'+Math.round(10*(1+(G.combo-1)*.1)),'#fff3c0')}
  }
  G.food=G.food.filter(f=>!f.eaten);
  while(G.food.length<16+Math.floor(G.t/15))spawnFood();
  // 적 출현: 시간이 갈수록 많고 빠르게, 60·100초에 보스
  const want=4+Math.floor(G.t/9);
  if(G.mobs.filter(m=>m.type!=='boss').length<want&&Math.random()<dt*2)spawnMob(Math.random()<.25?'fast':Math.random()<.3?'armor':'normal');
  if(!G.boss1&&G.t>=60){G.boss1=true;spawnMob('boss');say('보스 출현! 크게 자라서 잡아먹자','warn',1800)}
  if(!G.boss2&&G.t>=100){G.boss2=true;spawnMob('boss');spawnMob('boss');say('마지막 보스 둘!','warn',1600)}
  // 거대화
  if(!giant&&G.size>=GIANT_AT){G.giant=GIANT_TIME;G.giants++;G.shake=.5;say(G.h.name+' 거대화!','giant',1800);try{navigator.vibrate?.([60,40,120])}catch{};try{window.stdMusic?.duck(1500,.3)}catch{}}
  // 적 이동·충돌
  for(const m of G.mobs){
   const mr=U()*.45*m.size,d=Math.hypot(G.x-m.x,G.y-m.y)||1;
   const edible=giant||G.size*(m.type==='boss'?G.h.boss:1)>m.size*1.05;
   const base=U()*({fast:3.4,normal:2.4,armor:1.7,boss:1.5}[m.type]);
   const dir=edible?-1:1;// 내가 더 크면 도망, 작으면 추격
   const k=edible?.72:1;m.vx=(G.x-m.x)/d*base*dir*k;m.vy=(G.y-m.y)/d*base*dir*k;
   m.x+=m.vx*dt;m.y+=m.vy*dt;m.x=Math.max(12,Math.min(W-12,m.x));m.y=Math.max(12,Math.min(H-12,m.y));
   m.d=(m.d+dt*5)%1;m.hit=Math.max(0,m.hit-dt);
   if(d<R*.8+mr*.7){
    if(edible){
     if(m.type==='boss'&&!giant&&--m.hp>0){m.hit=.2;G.shake=.2;G.x-=(m.x-G.x)/d*U()*.8;G.y-=(m.y-G.y)/d*U()*.8;pop(m.x,m.y,'쾅!','#ffd27a');continue}
     m.dead=true;G.eatenMobs++;G.size+=giant?.02:.12*m.size;const pts=Math.round((m.type==='boss'?600:40*m.size)*(giant?1.5:1));G.score+=pts;G.dash=.25;
     pop(m.x,m.y,(m.type==='boss'?'보스 꿀꺽! ':'꿀꺽 ')+'+'+pts,m.type==='boss'?'#ffb3c4':'#ffe08a');if(m.type==='boss'){G.shake=.6;say('보스 제압!','giant',1400)}
    }else if(!G.inv){
     G.inv=1.6;G.size=Math.max(.9,G.size*.88);G.score=Math.max(0,G.score-30);G.shake=.3;pop(G.x,G.y,'아야! 작아졌다','#ff9a9a');try{navigator.vibrate?.(40)}catch{}
    }
   }
  }
  G.mobs=G.mobs.filter(m=>!m.dead);
  G.fx=G.fx.filter(f=>(f.t-=dt)>0);
  const left=Math.max(0,Math.ceil(DURATION-G.t));
  info.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · '+Math.round(G.score).toLocaleString('ko-KR')+'점'+(G.combo>2?' · '+G.combo+'연속':'');
 }
 function pop(x,y,text,color){G.fx.push({x,y,text,color,t:.9})}
 function sprite(img,cols,rows,c,r,x,y,w,h,flip){
  if(!img.complete||!img.naturalWidth)return;
  const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,c*sw,r*sh,sw,sh,-w/2,-h/2,w,h);ctx.restore();
 }
 function draw(){
  const s=G.shake>0&&!reduced()?G.shake*10:0;
  ctx.save();ctx.translate(rand(-s,s),rand(-s,s));
  const f=IMG.field;
  if(f.complete&&f.naturalWidth){const k=Math.max(W/f.naturalWidth,H/f.naturalHeight);ctx.drawImage(f,(W-f.naturalWidth*k)/2,(H-f.naturalHeight*k)/2,f.naturalWidth*k,f.naturalHeight*k)}
  else{ctx.fillStyle='#99bc58';ctx.fillRect(0,0,W,H)}
  if(G.giant>0){ctx.fillStyle='rgba(255,210,120,.12)';ctx.fillRect(0,0,W,H)}
  const u=U(),tm=G.t;
  for(const it of G.food){const z=u*.75;sprite(IMG.food,5,5,it.n%5,Math.floor(it.n/5),it.x,it.y+Math.sin(tm*3+it.bob)*3,z,z)}
  const giant=G.giant>0;
  for(const m of G.mobs){
   const z=u*1.05*m.size,edible=giant||G.size*(m.type==='boss'?G.h.boss:1)>m.size*1.05;
   const dir=Math.abs(m.vx)>Math.abs(m.vy)?(m.vx<0?1:2):(m.vy<0?3:0);
   const frame=m.hit>0?2:Math.floor(tm*5)%2;
   ctx.beginPath();ctx.ellipse(m.x,m.y+z*.32,z*.42,z*.16,0,0,7);ctx.fillStyle=edible?'rgba(90,220,120,.55)':'rgba(255,80,80,.55)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=edible?'#bfffc8':'#ffd0d0';ctx.stroke();
   sprite(IMG.mob,15,18,(m.id%5)*3+frame,Math.floor(m.id/5)*3+[0,1,0,2][dir],m.x,m.y,z,z,dir===2);
  }
  // 신수
  const R=radius(),z=R*2.3;
  if(giant){ctx.beginPath();ctx.arc(G.x,G.y,R*1.05,0,7);ctx.fillStyle='rgba(255,220,130,.25)';ctx.fill()}
  if(!(G.inv>0&&Math.floor(tm*12)%2))sprite(IMG.hero,2,4,G.dash>0?1:0,G.h.id,G.x,G.y+Math.sin(tm*6)*2,z,z,(G.face||1)<0);
  ctx.textAlign='center';
  for(const p of G.fx){ctx.globalAlpha=Math.min(1,p.t*2);ctx.fillStyle=p.color;ctx.strokeStyle='#3a2210';ctx.lineWidth=3;ctx.font='bold '+Math.round(u*.45)+'px Kitchen,sans-serif';const yy=p.y-(.9-p.t)*40;ctx.strokeText(p.text,p.x,yy);ctx.fillText(p.text,p.x,yy)}
  ctx.globalAlpha=1;
  // 성장 막대
  const pct=giant?G.giant/GIANT_TIME:Math.min(1,(G.size-1)/(GIANT_AT-1));
  ctx.fillStyle='rgba(20,12,8,.55)';ctx.fillRect(12,H-22,W*.4,10);ctx.fillStyle=giant?'#ffcf5a':'#7fd38b';ctx.fillRect(12,H-22,W*.4*pct,10);
  ctx.fillStyle='#fff';ctx.font='bold 12px Kitchen,sans-serif';ctx.textAlign='left';ctx.fillText(giant?'거대화 남은 시간':'거대화까지',14,H-26);
  ctx.restore();
 }
 window.feastDebug=()=>G;
 // 시험용 자동 조종: 가까운 먹이로, 위험한 적은 피해서 n틱 진행
 window.feastSim=(n,dt=.05)=>{for(let i=0;i<n&&G&&G.t<DURATION;i++){let best=null,bd=1e9;for(const f of [...G.food,...G.mobs.filter(m=>G.giant>0||G.size*(m.type==='boss'?G.h.boss:1)>m.size*1.05)]){const d=Math.hypot(f.x-G.x,f.y-G.y);if(d<bd){bd=d;best=f}}let tx=best?best.x:W/2,ty=best?best.y:H/2;for(const m of G.mobs){if(G.giant>0||G.size*(m.type==='boss'?G.h.boss:1)>m.size*1.05)continue;const d=Math.hypot(m.x-G.x,m.y-G.y);if(d<U()*3){tx+=(G.x-m.x)*2;ty+=(G.y-m.y)*2}}G.tx=tx;G.ty=ty;step(dt)}return G&&{t:G.t,score:Math.round(G.score),size:+G.size.toFixed(2),eaten:G.eatenMobs,giants:G.giants,mobs:G.mobs.length}};
 launch.onclick=()=>{if(sheet.open)return;sheet.showModal();resize();showPick()};
 sheet.addEventListener('close',()=>{cancelAnimationFrame(raf);raf=0;G=null});
 addEventListener('resize',()=>{if(sheet.open)resize()});
 const css=document.createElement('style');
 css.textContent=`
 #feastSheet.feastStd{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;border-radius:0;background:#1c140f;color:#F3E8D5;display:flex;flex-direction:column;overflow:hidden}
 #feastSheet.feastStd:not([open]){display:none}
 #feastSheet .fsTop{display:flex;align-items:center;gap:12px;padding:6px 12px;background:#314B40;border-bottom:2px solid #BCA57E;font-family:Kitchen,sans-serif}
 #feastSheet .fsTop b{font-size:20px}#feastSheet .fsTop span{flex:1;text-align:center;font-size:17px;color:#ffe08a}
 #feastSheet .fsStage{position:relative;flex:1;min-height:0}
 #feastSheet canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
 #feastSheet .fsPick,#feastSheet .fsEnd{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(20,12,8,.72);font-family:Kitchen,sans-serif;text-align:center;padding:12px}
 #feastSheet .fsPick[hidden],#feastSheet .fsEnd[hidden]{display:none}
 #feastSheet h3{margin:0;font-size:clamp(20px,5dvh,30px);color:#ffe08a}
 #feastSheet .fsPick p{margin:0;max-width:560px;line-height:1.45}
 #feastSheet .fsHeroes{display:grid;grid-template-columns:repeat(4,minmax(0,140px));gap:10px}
 #feastSheet .fsHeroes button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px;border-radius:14px;border:2px solid #BCA57E;background:#F3E8D5;color:#49372D;font-family:Kitchen,sans-serif;min-height:44px}
 #feastSheet .fsHeroes i{width:clamp(56px,18dvh,96px);height:clamp(56px,18dvh,96px);background:url(guardian-actions.webp) no-repeat;background-size:200% 400%}
 #feastSheet .fsHeroes small{font-size:12px;color:#793D46}
 #feastSheet .fsEnd p{margin:0;font-size:18px;line-height:1.5}#feastSheet .fsEnd b{font-size:30px;color:#ffe08a}
 #feastSheet #fsAgain{min-width:180px;min-height:48px;border-radius:12px;border:2px solid #BCA57E;background:linear-gradient(#4f7a5f,#314B40);color:#fff;font:800 18px Kitchen,sans-serif}
 #feastSheet .fsBanner{position:absolute;left:50%;top:22%;translate:-50% 0;pointer-events:none;font:900 clamp(26px,8dvh,52px)/1 Kitchen,sans-serif;color:#ffe9a6;-webkit-text-stroke:2px #3a1d08;text-shadow:0 4px 0 #2a1408,0 0 16px rgba(255,200,80,.7);animation:fsBan .4s cubic-bezier(.2,1.4,.35,1)}
 #feastSheet .fsBanner.warn{color:#ffb3a6}#feastSheet .fsBanner.giant{font-size:clamp(34px,11dvh,72px)}
 #feastSheet .fsBanner[hidden]{display:none}
 @keyframes fsBan{from{scale:2.4;opacity:0}}
 @media (orientation:portrait){#feastSheet .fsHeroes{grid-template-columns:repeat(2,minmax(0,140px))}}`;
 document.head.append(css);
})();
