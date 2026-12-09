/* ---------- 보스 탑: 덱 친구들 + 캐릭터 vs 보스 한 마리 (턴제 다구리) ---------- */
const TB={on:false};
const tbS=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
const TB_POS=[[190,385],[190,505],[190,625],[100,445],[100,565]],TB_HERO=[100,705],TB_BOSS=[312,545];
const TB_SKI={beam:'sk_beam',wave:'sk_wave',breath:'sk_breath',meteor:'sk_meteor',claw:'sk_claw',vortex:'sk_vortex',tornado:'sk_tornado',tentacle:'sk_tent',wish:'sk_wish',orbs:'sk_orbs',aurora:'sk_aurora',dome:'sk_dome',stop:'sk_stop',roar:'sk_roar',quake:'sk_quake',flood:'sk_flood',cross:'sk_cross',disco:'sk_disco',crystal:'sk_u51',mango:'sk_u52'};
function tbTeam(){return teamFull()}
function tbBossOf(f){const key=BOSS_ORDER[(f-1)%BOSS_ORDER.length],b=BOSS[key];const lap=Math.floor((f-1)/BOSS_ORDER.length);
 const e1=Math.min(f-1,39),e2=Math.max(0,f-40),hp=Math.round(3000*Math.pow(1.2,e1)*Math.pow(1.075,e2)),atk=Math.round(66*Math.pow(1.16,e1)*Math.pow(1.06,e2));return{n:(lap?'강화 ':'')+b.n,img:b.img,sk:b.sk,hp,mh:hp,atk,spd:96+Math.min(40,f*.8),bar:30,t:0,shield:0,stun:0,x:TB_BOSS[0],y:TB_BOSS[1],hit:0,lunge:0,weak:0,weakT:0}}
function tbStart(f){const ks=tbTeam();const J=myJob();
 const team=ks.map((k,i)=>{const u=U[k],cp=cardPower(k);return{k,n:u.n,g:u.g,atk:Math.max(8,cp*.1),mh:Math.round(220+cp*1.1),spd:88+u.rate*18+Math.random()*6,sk:u.sk,sm:Math.min(8,u.sm||2.6),x:TB_POS[i][0],y:TB_POS[i][1],bar:Math.random()*40,turn:0}});
 {const cb=colBonus();team.forEach(m=>{m.atk*=1+(cb.gd||0)+(cb.boss||0)*.5+eqv('atk')+eqv('boss')*.5;m.spd*=1+(cb.gs||0)*.5;m.crit=cb.crit||0})}
 const avA=team.length?team.reduce((a,b)=>a+b.atk,0)/team.length:30,avH=team.length?team.reduce((a,b)=>a+b.mh,0)/team.length:400;
 team.push({hero:1,n:'캐릭터',atk:avA*1.6*(1+hval('hatk')+eqv('hatk'))*WMUL[wgr()],mh:Math.round(avH*1.8),spd:112*(1+hval('spd')*.5),x:TB_HERO[0],y:TB_HERO[1],bar:50,turn:0,c:J.c});
 team.forEach(m=>{m.hp=m.mh;m.dead=0;m.hit=0;m.lunge=0;m.stun=0;m.buff=0;m.buffT=0;m.sh=0;m.flash=0});
 Object.assign(TB,{on:true,f,team,boss:tbBossOf(f),busy:0,q:[],fx:[],txt:[],ult:0,ultMax:8,ultA:null,end:null,spd:M.tbSpd||1,t:0,shots:[],banner:null,climbed:TB.climbed||0});
 tbBanner(f+'층 · '+TB.boss.n,'#c48cff');tbOpen()}
function tbOpen(){state='tb';paused=true;hide();HOME.classList.remove('on');
 let el=document.getElementById('tbw');if(!el){el=document.createElement('div');el.id='tbw';el.innerHTML='<canvas id="tbc"></canvas>';document.body.appendChild(el);
  el.addEventListener('pointerdown',tbTap)}
 el.style.display='block';tbFit();if(AC)bgm('tower');TB.last=performance.now();const gen=TB.gen=(TB.gen||0)+1;requestAnimationFrame(t=>tbLoop(t,gen))} // W-02 P2-1: 루프는 항상 하나(세대 번호)
function tbFit(){const c=document.getElementById('tbc'),d=Math.min(devicePixelRatio||1,2.5);TB.W=400;TB.H=Math.max(700,Math.round(400*innerHeight/innerWidth));TB.sc=innerWidth/400;
 c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';TB.d=d;TB.oy=(TB.H-720)/2}
addEventListener('resize',()=>{if(TB.on)tbFit()});
function tbClose(){TB.on=false;const el=document.getElementById('tbw');if(el)el.style.display='none';saveMeta();home()}
function tbBanner(s,c){TB.banner={s,c,t:0}}
function tbTxt(s,x,y,c,sz){TB.txt.push({s,x,y,c:c||'#fff',sz:sz||16,t:0})}
function tbPop(img,x,y,sz,d,rot){TB.fx.push({img,x,y,sz,d:d||.6,t:0,rot:rot||0})}
function tbRing(x,y,c,r){TB.fx.push({ring:1,x,y,c,r,d:.5,t:0})}
function tbAlive(){return TB.team.filter(m=>!m.dead)}
function tbDmg(m,d,crit){const b=TB.boss;if(b.shield>0){const a=Math.min(b.shield,d);b.shield-=a;d-=a;if(a>0)tbTxt('막힘 '+fmt(a),b.x,b.y-150,'#9fe3ff',13)}
 if(b.weakT>0)d*=1.3;d=Math.round(d);b.hp=Math.max(0,b.hp-d);b.hit=.25;tbTxt((crit?'치명! ':'')+fmt(d),b.x+(Math.random()*60-30),b.y-110-Math.random()*30,crit?'#ffd23f':'#fff',crit?28:21)}
function tbHurt(m,d){if(m.dead)return;if(m.sh>0){const a=Math.min(m.sh,d);m.sh-=a;d-=a}d=Math.round(d);m.hp=Math.max(0,m.hp-d);m.hit=.3;tbTxt('-'+fmt(d),m.x,m.y-55,'#ff9147',15);if(m.hp<=0){m.dead=1;tbTxt('쓰러짐',m.x,m.y-20,'#c9bcb3',13)}}
// 행동 하나 = 애니메이션 시간 동안 다른 게이지 멈춤
function tbAct(m){m.turn++;TB.busy=.75;m.lunge=.5;const b=TB.boss,crit=Math.random()<.1+(m.crit||0)+(m.hero?hval('crit'):0),mul=(1+(m.buffT>0?m.buff:0))*(crit?2:1);
 if(m.hero){const J=myJob(),k=(m.turn-1)%3;if(m.turn%2===0){const s=J.sk[k];TB.busy=1;tbTxt(s.n+'!',m.x+20,m.y-80,J.c,17);tbS('skill');
   setTimeout(()=>{if(!TB.on)return;tbDmg(b,m.atk*2.4*mul,crit);tbPop(TB_SKI.cross&&k===0?'fx_firework':'fx_star',b.x,b.y-60,150,.6);tbRing(b.x,b.y-60,J.c,120);
    if(J.id==='jelly'&&k===0)tbAlive().forEach(o=>{o.buff=Math.max(o.buff,.25);o.buffT=Math.max(o.buffT,3)});
    if(J.id==='cotton'&&k===2)tbAlive().forEach(o=>{o.hp=Math.min(o.mh,o.hp+o.mh*.12);tbTxt('+회복',o.x,o.y-40,'#5fd38a',12)});
    if(J.id==='pat'&&k===2){b.weakT=2;tbTxt('방어 약화!',b.x,b.y-170,'#ffa66b',15)}},280)}
  else{TB.shots.push({hero:1,x:m.x+30,y:m.y-50,tx:b.x-40,ty:b.y-70,t:0,d:.32,on:()=>tbDmg(b,m.atk*mul,crit)});tbS('shot')}}
 else if(m.sk&&m.turn%3===0){const u=U[m.k];TB.busy=1.05;const nm=(TB_SKI[m.sk]&&u)?u.n:u.n;tbTxt('스킬!',m.x,m.y-70,GC[m.g],16);tbS('skill');
  setTimeout(()=>{if(!TB.on)return;tbPop(TB_SKI[m.sk]||'fx_firework',b.x,b.y-70,230,.9,['vortex','tornado'].includes(m.sk)?5:0);tbRing(b.x,b.y-70,GC[m.g],150);tbDmg(b,m.atk*m.sm*mul,crit);
   if(['stop','dome','roar','quake'].includes(m.sk)){b.stun=Math.max(b.stun,1);tbTxt('기절!',b.x,b.y-190,'#ffd23f',16)}
   if(['buff','aurora','orbs','wish'].includes(m.sk))tbAlive().forEach(o=>{o.hp=Math.min(o.mh,o.hp+o.mh*.1)});
   TB.shake=.35},300)}
 else{TB.shots.push({k:m.k,x:m.x+20,y:m.y-40,tx:b.x-40,ty:b.y-70,t:0,d:.3,on:()=>tbDmg(b,m.atk*mul,crit)});tbS('shot')}
 TB.ult=Math.min(TB.ultMax,TB.ult+1)}
function tbBossAct(){const b=TB.boss;b.t++;TB.busy=1;b.lunge=.6;const al=tbAlive();if(!al.length)return;const enr=b.hp<b.mh*.3?1.3:1;if(enr>1&&!b.enr){b.enr=1;tbBanner(b.n+' 화났다! 공격력 상승','#ff8838')}
 const A=b.atk*enr;
 if(b.t%5===0){// 보스 고유 기술
  const nm={dash:'돌진',stun:'기절 파동',web:'끈끈이 거미줄',shell:'단단한 껍질',dive:'급강하'}[b.sk]||'필살기';tbBanner(b.n+'의 '+nm+'!','#ff7a3d');TB.busy=1.3;
  setTimeout(()=>{if(!TB.on)return;const al2=tbAlive();if(!al2.length)return;
   if(b.sk==='shell'){b.shield=Math.round(b.mh*.12);tbTxt('보호막 '+fmt(b.shield),b.x,b.y-170,'#9fe3ff',16);tbRing(b.x,b.y-70,'#9fe3ff',150)}
   else if(b.sk==='stun'){al2.sort(()=>Math.random()-.5).slice(0,2).forEach(o=>{tbHurt(o,A*.8);o.stun=1;tbTxt('기절',o.x,o.y-75,'#ffd23f',13)})}
   else if(b.sk==='web'){al2.forEach(o=>{o.bar=0;tbHurt(o,A*.5)});tbTxt('모두 느려짐',200,250,'#c79bff',16)}
   else if(b.sk==='dive'){const t=al2.slice().sort((a,c)=>a.hp-c.hp)[0];tbHurt(t,A*2.2);tbRing(t.x,t.y-30,'#ff8838',70)}
   else{const t=al2[Math.floor(Math.random()*al2.length)];tbHurt(t,A*2.4);tbRing(t.x,t.y-30,'#ff8838',70)}TB.shake=.6;tbS('boom')},420)}
 else if(b.t%3===0){tbBanner(b.n+'의 광역 공격!','#ff8838');setTimeout(()=>{if(!TB.on)return;tbAlive().forEach(o=>{tbHurt(o,A*.55);tbPop('fx_puff',o.x,o.y-30,70,.5)});TB.shake=.5;tbS('boom')},380)}
 else{const t=al.find(o=>o.hero&&Math.random()<.3)||al[Math.floor(Math.random()*al.length)];setTimeout(()=>{if(!TB.on)return;tbHurt(t,A);tbPop('fx_puff',t.x,t.y-30,60,.4);TB.shake=.25;tbS('fail')},330)}}
function tbUlt(){if(TB.ult<TB.ultMax||TB.end||TB.ultA)return;const s=myPS(),L=psLv(s.id),pm=1+.15*(L-1),b=TB.boss,h=TB.team.find(m=>m.hero),A=(h?h.atk:50)*pm;TB.ult=0;TB.ultA={t:0,s};tbS('win');
 setTimeout(()=>{if(!TB.on)return;
  if(s.id==='frz'){b.stun=2;tbDmg(b,A*3);tbTxt('2턴 꽁꽁!',b.x,b.y-190,'#5ec8ff',18)}
  else if(s.id==='zap'){for(let i=0;i<3;i++)setTimeout(()=>{if(TB.on){tbDmg(b,A*3.2);tbPop('fx_spark',b.x+(i-1)*30,b.y-80,120,.4)}},i*160)}
  else if(s.id==='met')tbDmg(b,A*9);
  else if(s.id==='rage'){tbAlive().forEach(o=>{o.buff=.6+.05*L;o.buffT=3});tbTxt('모두 공격력 UP!',200,240,'#ff8838',18)}
  else if(s.id==='gold'){tbAlive().forEach(o=>{o.hp=Math.min(o.mh,o.hp+o.mh*.4)});tbDmg(b,A*3);tbTxt('모두 회복!',200,240,'#ffb800',18)}
  else if(s.id==='vac'){tbDmg(b,A*6);b.shield=0;b.bar=0}
  else{tbAlive().forEach(o=>{o.sh=o.mh*.35});tbDmg(b,A*4);tbTxt('보호막!',200,240,'#5fd38a',18)}
  tbPop('fx_firework',b.x,b.y-70,260,.9);TB.shake=.8},700)}
function tbTap(e){const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/TB.sc,Y=(e.clientY-r.top)/TB.sc+TB.oy;au&&au();
 if(TB.end){const B=TB.endBtns||[];for(const bt of B)if(x>bt.x&&x<bt.x+bt.w&&Y>bt.y&&Y<bt.y+bt.h){bt.f();return}return}
 if(Y<TB.oy+60){if(x>330){TB.spd=TB.spd>=3?1:TB.spd+1;M.tbSpd=TB.spd;return}if(x<70){if(confirm('보스 탑에서 나갈까요? 지금까지 받은 보상은 그대로예요'))tbClose();return}}
 if(Math.hypot(x-330,Y-(TB.oy+TB.H-80))<46)tbUlt()}
function tbUpdate(dt){const b=TB.boss;TB.t+=dt;TB.shake=Math.max(0,(TB.shake||0)-dt*2);
 [b,...TB.team].forEach(m=>{m.hit=Math.max(0,m.hit-dt);m.lunge=Math.max(0,m.lunge-dt*1.4);if(m.flash)m.flash=Math.max(0,m.flash-dt)});
 TB.fx.forEach(f=>f.t+=dt);TB.fx=TB.fx.filter(f=>f.t<f.d);TB.txt.forEach(t=>{t.t+=dt;t.y-=28*dt});TB.txt=TB.txt.filter(t=>t.t<1);
 if(TB.banner){TB.banner.t+=dt;if(TB.banner.t>1.6)TB.banner=null}
 for(const s of TB.shots){s.t+=dt;if(s.t>=s.d&&!s.done){s.done=1;s.on();tbPop(s.hero?'hero':'us_'+s.k,s.tx,s.ty,64,.35)}}TB.shots=TB.shots.filter(s=>!s.done);
 if(TB.ultA){TB.ultA.t+=dt;if(TB.ultA.t>1.4)TB.ultA=null;return}
 if(TB.end)return;
 if(b.hp<=0){tbWin();return}if(!tbAlive().length){tbLose();return}
 if(TB.busy>0){TB.busy-=dt;return}
 // 게이지 채우기
 const all=[b,...tbAlive()];let who=all.find(m=>m.bar>=100);
 if(!who){const need=Math.min(...all.map(m=>(100-m.bar)/m.spd));all.forEach(m=>m.bar+=m.spd*Math.min(need+.0001,dt*3));who=all.find(m=>m.bar>=100);if(!who)return}
 who.bar=0;
 if(who===b){if(b.stun>0){b.stun--;tbTxt('기절 중…',b.x,b.y-170,'#ffd23f',14);TB.busy=.5;return}if(b.weakT>0)b.weakT--;tbBossAct()}
 else{if(who.stun>0){who.stun=0;tbTxt('기절 중…',who.x,who.y-70,'#ffd23f',12);TB.busy=.35;return}if(who.buffT>0)who.buffT--;tbAct(who)}}
function tbWin(){const f=TB.f,rw=towerReward(f),pe=15+f*5;M.pearl+=pe;M.tk.n+=rw.tk;M.tk.g+=rw.gtk;M.gem+=rw.gem;if(f>(M.towerBest||0))M.towerBest=f;TB.climbed++;let ps='';if(f%5===0)ps=petGain(petRoll(f/25));saveMeta();tbS('win');
 TB.end={win:1,s:f+'층 돌파!',r:'진주 +'+pe+' · 뽑기권 +'+rw.tk+(rw.gtk?' · 고급 +1':'')+(rw.gem?' · 보석 +'+rw.gem:'')+(ps?' · '+ps:'')};
 towerTickets();if(f>=100){TB.end.s='보스 탑 100층 정복!';TB.endBtns=[{x:60,y:(TB.oy+TB.H/2)+40,w:280,h:56,t:'홈으로',f:tbClose}];return}TB.endBtns=M.tt>=1?[{x:60,y:(TB.oy+TB.H/2)+40,w:280,h:56,t:'다음 층 도전 (입장권 1) ▶',f:()=>{if(M.tt<1)return;if(M.tt>=TT_MAX)M.ttT=Date.now();M.tt--;saveMeta();tbStart(f+1)}},{x:60,y:(TB.oy+TB.H/2)+108,w:280,h:50,t:'홈으로',f:tbClose}]:[{x:60,y:(TB.oy+TB.H/2)+40,w:280,h:56,t:'홈으로 (입장권 다 씀)',f:tbClose}]}
function tbLose(){tbS('fail');TB.end={win:0,s:'아쉬워요!',r:TB.f+'층 보스가 너무 세요 · 친구들을 강화하고 다시!'};TB.climbed=0;
 TB.endBtns=[{x:60,y:(TB.oy+TB.H/2)+40,w:280,h:56,t:'홈으로',f:tbClose}]}
function tbLoop(now,gen){if(!TB.on||gen!==TB.gen)return;const dt=Math.min(.05,(now-TB.last)/1000);TB.last=now;for(let i=0;i<TB.spd;i++)tbUpdate(dt);tbDraw();requestAnimationFrame(t=>tbLoop(t,gen))}
/* 그리기 */
function tbDraw(){const c=document.getElementById('tbc'),g=c.getContext('2d'),d=TB.d,sc=TB.sc;g.setTransform(d*sc,0,0,d*sc,0,0);g.translate(0,-TB.oy);
 const W=400,H=TB.H,oy=TB.oy,sx=TB.shake>0?(Math.random()-.5)*TB.shake*14:0,sy=TB.shake>0?(Math.random()-.5)*TB.shake*14:0;
 const bg=g.createLinearGradient(0,oy,0,oy+H);bg.addColorStop(0,'#3b2a6b');bg.addColorStop(.55,'#7a4fa8');bg.addColorStop(1,'#ffab73');g.fillStyle=bg;g.fillRect(0,oy-10,W,H+20);
 const hb=IM.home_bg;if(hb&&hb.width){g.globalAlpha=.28;const s=Math.max(W/hb.width,H/hb.height);g.drawImage(hb,(W-hb.width*s)/2,oy+(H-hb.height*s)/2,hb.width*s,hb.height*s);g.globalAlpha=1}
 g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(200,650,260,70,0,0,7);g.fill();
 g.save();g.translate(sx,sy);
 // 보스
 const b=TB.boss,bi=IM['ms_'+b.img],bs=210,lun=b.lunge>0?-Math.sin(b.lunge/.6*Math.PI)*60:0,bob=Math.sin(TB.t*2)*4;
 g.fillStyle='rgba(40,20,60,.3)';g.beginPath();g.ellipse(b.x,b.y+6,bs*.36,bs*.08,0,0,7);g.fill();
 if(b.shield>0){g.strokeStyle='rgba(159,227,255,.8)';g.lineWidth=5;g.beginPath();g.arc(b.x,b.y-bs*.45,bs*.55,0,7);g.stroke()}
 if(bi&&bi.width){const cw=bi.width/3,ch=bi.height/3,fr=b.hit>0?2:Math.floor(TB.t*3)%2;g.save();g.translate(b.x+lun+(b.hit>0?Math.sin(TB.t*80)*3:0),b.y+bob);g.scale(-1,1);if(b.enr){g.shadowColor='#ff7417';g.shadowBlur=24}g.drawImage(bi,fr*cw,0,cw,ch,-bs/2,-bs,bs,bs);g.restore()}
 if(b.stun>0){const si=icoImg('stun');if(si&&si.complete)g.drawImage(si,b.x-13,b.y-bs-19,26,26)}
 // 아군
 const hs=heroSheet();
 for(const m of TB.team){const l=m.lunge>0?Math.sin((1-m.lunge/.5)*Math.PI)*36:0;g.globalAlpha=m.dead?.35:1;
  g.fillStyle='rgba(40,20,60,.28)';g.beginPath();g.ellipse(m.x,m.y+4,30,8,0,0,7);g.fill();
  if(m.hero){if(hs){const w=96,h2=w*HERO_FAR,f=m.lunge>0?(m.turn%2===0?2:1):m.dead?4:0;gearRig(g,m.x+l,m.y+4,w,TB.t,lf=>{const cw=hs.width/4,ch=hs.height/2;g.drawImage(hs,(f%4)*cw,Math.floor(f/4)*ch,cw,ch,m.x+l-w/2,m.y+4-h2-lf,w,h2)})}}
  else{if(U[m.k]&&U[m.k].g>=5)unitAura(g,m.x,m.y-34,U[m.k].g,m.x*.01,1.15,TB.t);const im=IM['us_'+m.k];if(im&&im.width){const cw=im.width/4,ch=im.height/2,s=74,f=m.lunge>0?1:0;g.drawImage(im,f*cw,0,cw,ch,m.x+l-s/2+(m.hit>0?Math.sin(TB.t*80)*3:0),m.y-s+4,s,s);unitDeco(g,m.k,m.x+l,m.y-30,1.2,m.x*.01,TB.t)}}
  if(m.buffT>0){g.strokeStyle='#ff8838';g.lineWidth=2;g.beginPath();g.ellipse(m.x,m.y+4,32,9,0,0,7);g.stroke()}
  if(m.sh>0){g.strokeStyle='rgba(95,211,138,.8)';g.lineWidth=3;g.beginPath();g.arc(m.x,m.y-34,40,0,7);g.stroke()}
  if(m.stun){const si=icoImg('stun');if(si&&si.complete)g.drawImage(si,m.x-9,m.y-89,18,18)}
  g.globalAlpha=1;tbBar(g,m.x-30,m.y+12,60,6,m.hp/m.mh,m.hero?'#ffd23f':'#7be07b');tbBar(g,m.x-30,m.y+20,60,3,Math.min(1,m.bar/100),'#9fd8ff')}
 // 탄
 for(const s of TB.shots){const k=s.t/s.d,x=s.x+(s.tx-s.x)*k,y=s.y+(s.ty-s.y)*k-Math.sin(k*Math.PI)*30;
  if(s.hero){if(hs){const cw=hs.width/4,ch=hs.height/2;g.drawImage(hs,2*cw,ch,cw,ch,x-20,y-22,40,45)}}else{const im=IM['us_'+s.k];if(im&&im.width){const cw=im.width/4,ch=im.height/2;g.drawImage(im,2*cw,ch,cw,ch,x-16,y-16,32,32)}}}
 for(const f of TB.fx){const k=f.t/f.d;g.globalAlpha=1-k*k;
  if(f.ring){g.strokeStyle=f.c;g.lineWidth=5*(1-k)+1;g.beginPath();g.arc(f.x,f.y,f.r*(.3+k),0,7);g.stroke()}
  else if(f.img==='hero'){if(hs){const cw=hs.width/4,ch=hs.height/2,s=f.sz*(.7+k*.5);g.drawImage(hs,3*cw,ch,cw,ch,f.x-s/2,f.y-s/2,s,s*HERO_FAR)}}
  else if(f.img.startsWith('us_')){const im=IM[f.img];if(im&&im.width){const cw=im.width/4,ch=im.height/2,s=f.sz*(.7+k*.5);g.drawImage(im,3*cw,ch,cw,ch,f.x-s/2,f.y-s/2,s,s)}}
  else{const im=IM[f.img];if(im&&im.width){const s=f.sz*(.6+k*.6),r=s/Math.max(im.width,im.height);g.save();g.translate(f.x,f.y);if(f.rot)g.rotate(f.t*f.rot);g.drawImage(im,-im.width*r/2,-im.height*r/2,im.width*r,im.height*r);g.restore()}}
  g.globalAlpha=1}
 g.restore();
 for(const t of TB.txt){g.globalAlpha=1-t.t*t.t;tbL(g,t.s,t.x,t.y,t.sz,t.c);g.globalAlpha=1}
 // 상단 HUD
 tbRR(g,10,oy+12,58,34,14,'rgba(255,255,255,.9)');tbL(g,'나가기',39,oy+29,13,'#a07150',0);
 tbRR(g,332,oy+12,58,34,14,'rgba(255,255,255,.9)');tbL(g,TB.spd+'배속',361,oy+29,13,'#6a5cff',0);
 tbL(g,'보스 탑 '+TB.f+'층',200,oy+24,18,'#fff');
 tbL(g,b.n+(b.enr?' · 분노':''),200,oy+56,14,'#fef4e2');tbBar(g,50,oy+68,300,14,b.hp/b.mh,'#ff8838');tbL(g,fmt(b.hp)+' / '+fmt(b.mh),200,oy+75,10,'#fff');tbBar(g,50,oy+86,300,4,Math.min(1,b.bar/100),'#ffd23f');
 // 행동 순서
 {const all=[b,...tbAlive()].map(m=>({m,eta:(100-m.bar)/m.spd})).sort((p,q)=>p.eta-q.eta).slice(0,6);tbL(g,'다음 차례',36,oy+110,11,'#fef4e2');
  all.forEach((o,i)=>{const x=78+i*44,y=oy+110;tbRR(g,x-18,y-18,36,36,12,o.m===b?'rgba(255,136,56,.9)':'rgba(255,255,255,.85)');
   if(o.m===b){if(bi&&bi.width){const cw=bi.width/3,ch=bi.height/3;g.drawImage(bi,0,0,cw,ch,x-16,y-16,32,32)}}else if(o.m.hero){if(hs){const cw=hs.width/4,ch=hs.height/2;g.drawImage(hs,0,0,cw,ch,x-15,y-17,30,34)}}else{const im=IM['us_'+o.m.k];if(im&&im.width)g.drawImage(im,0,0,im.width/4,im.height/2,x-16,y-16,32,32)}})}
 // 궁극기 버튼
 {const s=myPS(),x=330,ready=TB.ult>=TB.ultMax,yy=TB.oy+TB.H-80;g.beginPath();g.arc(x,yy,40,0,7);g.fillStyle=ready?s.c:'rgba(255,255,255,.75)';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();
  g.beginPath();g.arc(x,yy,40,-Math.PI/2,-Math.PI/2+Math.PI*2*TB.ult/TB.ultMax);g.strokeStyle=s.c;g.lineWidth=7;g.stroke();
  if(ready){g.beginPath();g.arc(x,yy,46+Math.sin(TB.t*6)*3,0,7);g.strokeStyle=s.c;g.globalAlpha=.6;g.lineWidth=4;g.stroke();g.globalAlpha=1}
  tbL(g,s.ic,x,yy-6,22);tbL(g,ready?'궁극기!':TB.ult+'/'+TB.ultMax,x,yy+20,11,ready?'#fff':'#7a675a',ready?'rgba(86,56,44,.8)':0);tbL(g,s.n,x,yy+54,12,'#fff')}
 if(TB.banner){const k=TB.banner.t,a=k<.15?k/.15:k>1.3?Math.max(0,1-(k-1.3)/.3):1;g.globalAlpha=a;tbRR(g,30,(TB.oy+TB.H*.36),340,46,20,'rgba(40,20,60,.82)');tbL(g,TB.banner.s,200,(TB.oy+TB.H*.36)+23,17,TB.banner.c);g.globalAlpha=1}
 if(TB.ultA)tbDrawUlt(g);
 if(TB.end){g.fillStyle='rgba(30,15,45,.6)';g.fillRect(0,oy,W,H);tbRR(g,40,(TB.oy+TB.H/2)-110,320,290,28,'#fffaf3');tbL(g,TB.end.s,200,(TB.oy+TB.H/2)-60,30,TB.end.win?'#ff9046':'#8a776a');tbL(g,TB.end.r,200,(TB.oy+TB.H/2)-14,14,'#7a675a',0);
  for(const bt of TB.endBtns){tbRR(g,bt.x,bt.y,bt.w,bt.h,22,bt.t.includes('다음')?'#ffa66b':'#e9e3df');tbL(g,bt.t,bt.x+bt.w/2,bt.y+bt.h/2,18,bt.t.includes('다음')?'#fff':'#7a675a',0)}}}
function tbDrawUlt(g){const u=TB.ultA,t=u.t,s=u.s,J=myJob(),inn=Math.min(1,t/.22),out=t>1.05?Math.max(0,1-(t-1.05)/.3):1,a=inn*out,W=400,H=TB.H,cy=TB.oy+TB.H*.45;
 g.save();g.globalAlpha=.55*a;g.fillStyle='#1c0f24';g.fillRect(0,0,W,H+TB.oy*2);g.restore();
 g.save();g.translate(200,cy);g.rotate(t*.8);g.globalCompositeOperation='lighter';for(let i=0;i<16;i++){g.rotate(Math.PI/8);g.beginPath();g.moveTo(0,0);g.lineTo(-18,-560);g.lineTo(18,-560);g.closePath();g.fillStyle=i%2?s.c:J.c;g.globalAlpha=.22*a;g.fill()}g.restore();g.globalAlpha=1;
 const hs=heroSheet();if(hs){const sx=-160+inn*320+(t>1.05?(t-1.05)*900:0),w=240,h2=w*(hs.height/2)/(hs.width/4);g.save();g.globalAlpha=out;gearRig(g,sx,cy+h2*.5,w,TB.t,lf=>{const cw=hs.width/4,ch=hs.height/2;g.drawImage(hs,3*cw,0,cw,ch,sx-w/2,cy+h2*.5-h2-lf,w,h2)});g.restore()}
 g.save();g.globalAlpha=a;tbL(g,'✦ 궁극기 ✦',200,cy+170,17,'#fff',J.c);tbL(g,s.n+'!',200,cy+208,38,'#fff',s.c);g.restore();
 if(t<.12){g.fillStyle='rgba(255,255,255,'+(1-t/.12)*.8+')';g.fillRect(0,0,W,H+TB.oy*2)}}
function tbBar(g,x,y,w,h,p,c){tbRR(g,x,y,w,h,h/2,'rgba(40,20,60,.45)');if(p>0)tbRR(g,x,y,Math.max(h,w*Math.max(0,Math.min(1,p))),h,h/2,c)}
function tbRR(g,x,y,w,h,r,c){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fillStyle=c;g.fill()}
function tbL(g,s,x,y,sz,c,st){g.font=sz+'px Jua,sans-serif';g.textAlign='center';g.textBaseline='middle';if(st!==0){g.lineWidth=Math.max(3,sz/4);g.strokeStyle=st||'rgba(57,37,28,.85)';g.lineJoin='round';g.strokeText(s,x,y)}g.fillStyle=c||'#fff';g.fillText(s,x,y)}
