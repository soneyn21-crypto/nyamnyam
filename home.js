// 냠냠 디펜스 홈·창
const ov=document.getElementById('ov'),HOME=document.getElementById('home');
let CLOSE=null,instEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;if(state==='home')home()});
addEventListener('appinstalled',()=>{instEv=null;if(state==='home')home()});
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installApp(){if(instEv){instEv.prompt();instEv.userChoice.finally(()=>{instEv=null;home()});return}
 if(/KAKAOTALK/i.test(navigator.userAgent)){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);return}
 if(/Android/i.test(navigator.userAgent)&&/NAVER|Instagram|FBAN|FBAV|Line|wv\)/i.test(navigator.userAgent)){location.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;end';return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),inapp=/KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line/i.test(navigator.userAgent);
 show(`<h2>앱으로 설치하기</h2>${inapp?'<p>지금은 메신저 안의 브라우저예요.<br>오른쪽 아래(또는 위) <b>⋮ 메뉴 → 다른 브라우저로 열기</b>를 누른 다음 설치해 주세요.</p>':''}
 ${ios?'<p><b>Safari</b>에서 아래쪽 <b>공유 버튼(□↑)</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 깔려요.</p>':'<p><b>Chrome</b> 오른쪽 위 <b>⋮ 메뉴 → 앱 설치</b>(또는 홈 화면에 추가 → 설치)를 눌러 주세요.</p><p class="sm">메뉴에 <b>앱 설치</b> 대신 <b>앱 열기</b>가 보이면 이미 예전 앱(물고기 아이콘)이 깔려 있는 거예요. 그 앱을 길게 눌러 삭제한 뒤 다시 설치하면 새 아이콘으로 깔려요.</p>'}
 <p class="sm">설치하면 주소창 없이 꽉 찬 화면으로, 인터넷이 약해도 빨리 열려요</p><button class="b mint" id="x">알겠어요</button>`);bind({x:hide})}
function show(html){CLOSE=null;SHOWT=performance.now();ov.innerHTML='<div class="pn"><button class="xb" id="xb" aria-label="닫기">✕</button>'+html+'</div>';ov.classList.add('on');document.getElementById('xb').style.display='none';ov.querySelectorAll('h2').forEach(e=>{if(e.children.length)return;const t=e.textContent;e.innerHTML='<span class="jl" data-t="'+t.replace(/"/g,'&quot;')+'">'+t+'</span>'})}
function hide(){CLOSE=null;ov.classList.remove('on');ov.innerHTML=''}
function bind(map){for(const id in map){const el=document.getElementById(id);if(el)el.onclick=e=>{au();SFX.click();if(el.tagName==='BUTTON')miniPop(el,e);map[id]()}}
function miniPop(el,e){const r=el.getBoundingClientRect(),x=e&&e.clientX?e.clientX:r.left+r.width/2,y=e&&e.clientY?e.clientY:r.top+r.height/2;const lay=document.createElement('div');lay.className='popfx';lay.style.left=x+'px';lay.style.top=y+'px';const C=['#ff9ec0','#ffd23f','#9fe0ff','#c9a6ff'];for(let i=0;i<7;i++){const s=document.createElement('i');const a=i/7*Math.PI*2,d=22+Math.random()*16;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=C[i%4];s.style.width=s.style.height='7px';lay.appendChild(s)}document.body.appendChild(lay);setTimeout(()=>lay.remove(),750)}
 const c=map.x||map.ok||map.go||map.n||map.h;if(c){CLOSE=()=>{au();c()};const xb=document.getElementById('xb');if(xb){xb.style.display='';xb.onclick=CLOSE}}}
let SHOWT=0;ov.addEventListener('click',e=>{if(e.target===ov&&CLOSE&&performance.now()-SHOWT>450)CLOSE()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(ov.classList.contains('on')){if(CLOSE)CLOSE()}else if(state==='play'&&!paused)pausePanel()}});
const CBOX={};function cellBox(k,i){if(CBOX[k])return CBOX[k];const cw=Math.floor(i.width/4),ch=Math.floor(i.height/2);let r={x:0,y:0,w:cw,h:ch};try{const t=document.createElement('canvas');t.width=cw;t.height=ch;const x=t.getContext('2d');x.drawImage(i,0,0,cw,ch,0,0,cw,ch);const d=x.getImageData(0,0,cw,ch).data;let x0=cw,y0=ch,x1=0,y1=0;
 for(let y=0;y<ch;y+=2)for(let xx=0;xx<cw;xx+=2){if(d[(y*cw+xx)*4+3]>40){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}if(x1>x0){const p=4;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(cw,x1+p);y1=Math.min(ch,y1+p);r={x:x0,y:y0,w:x1-x0,h:y1-y0}}}catch(e){}return CBOX[k]=r}
function ucv(k,px0){if(!U[k])k='u01';const im0=IM['us_'+k];if(im0&&!im0.width&&!im0.complete){const ph=document.createElement('canvas');const sz=Math.max(64,px0*1.5)*2;ph.width=ph.height=sz;im0.addEventListener('load',()=>{const n=ucv(k,px0);ph.getContext('2d').drawImage(n,0,0,sz,sz)},{once:true});return ph}
 const px=Math.max(64,px0*1.5),RS=Math.max(2,Math.min(3,devicePixelRatio||1));const c=document.createElement('canvas');c.width=c.height=Math.round(px*RS);const g=c.getContext('2d');g.imageSmoothingQuality='high';
 if(UART.has(k)){const i=IM['us_'+k];if(i&&i.width){const b=cellBox(k,i),s=c.width,sc=s*.94/Math.max(b.w,b.h);g.drawImage(i,b.x,b.y,b.w,b.h,(s-b.w*sc)/2,(s-b.h*sc)/2+s*.02,b.w*sc,b.h*sc)}}
 else{const u=U[k],s=c.width;const gr=g.createRadialGradient(s*.4,s*.35,s*.05,s/2,s/2,s*.5);gr.addColorStop(0,'#fff');gr.addColorStop(1,GC[u.g]);g.beginPath();g.arc(s/2,s/2,s*.44,0,7);g.fillStyle=gr;g.fill();g.lineWidth=s*.05;g.strokeStyle='#fff';g.stroke();
  g.font=Math.round(s*.26)+'px Jua';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='rgba(60,30,50,.5)';g.lineWidth=s*.06;const t=u.n.replace(/\s/g,'').slice(0,2);g.strokeText(t,s/2,s/2);g.fillText(t,s/2,s/2)}
 return c}
function mcv(k,px0){const px=Math.max(64,px0*1.5);const c=document.createElement('canvas');c.width=c.height=px*2;const g=c.getContext('2d');g.imageSmoothingQuality='high';const i=IM['ms_'+k];
 if(i&&i.width){const cw=i.width/3;g.drawImage(i,0,cw,cw,cw,0,0,px*2,px*2)}else{const j=IM['m_'+k];if(j&&j.width)g.drawImage(j,0,0,px*2,px*2)}return c}
function slot(id,el){const s=document.getElementById(id);if(s){s.innerHTML='';s.appendChild(el)}}
const curHTML=()=>`<div class="cur"><img src="${src('u_rw_coin')}" alt="">진주 ${fmt(M.pearl)}</div><div class="cur"><img src="${src('u_ic2_drop')}" alt="">보석 ${fmt(M.gem)}</div><div class="cur"><i class="tkt"></i>뽑기 ${M.tk.n}</div><div class="cur"><i class="tkt g"></i>고급 ${M.tk.g}</div><div class="cur"><img src="${src('d_sd_shell')}" alt="">조개 ${fmt(M.shell)}</div>`;

/* ---------- 홈 ---------- */
function home(){state='home';paused=true;hide();HOME.classList.add('on');questDay();if(AC)bgm('home');
 setTimeout(()=>{if(state==='home'&&!ov.classList.contains('on'))gearToast()},900);
 let run=store.get(KR());if(run&&!(run.r>=1)){run=null;store.set(KR(),null)}const qdot=QUESTS.some(q=>(M.q.p[q.k]||0)>=q.goal&&!M.q.c[q.id])||ACH.some(a=>M.best>=a.r&&!M.ach.includes(a.r));
 HOME.innerHTML=`<div class="top">${curHTML()}</div><div class="logo jl" data-t="냠냠 디펜스">냠냠 디펜스</div><button class="who" id="h_who">${PROF==='주형'?'🐻':'🐰'} ${PROF} · 바꾸기</button><div class="pow" id="h_pow">⚔️ 전투력 <b>${fmt(totalPower())}</b></div><div class="sm">최고 라운드 ${M.best} · 정복한 맵 ${M.maps}/10</div>
 <div class="stage" id="stage"></div>
 <div class="menu">
  <button class="mb" id="h_deck"><img src="${src('ic_m_deck')}" alt="">덱·카드</button>
  <button class="mb" id="h_gacha"><span class="mcap"></span>뽑기${M.tk.n+M.tk.g?'<span class="dot"></span>':''}</button>
  <button class="mb" id="h_shop"><img src="${src('ic_m_shop')}" alt="">상점${M.free!==today()?'<span class="dot"></span>':''}</button>
  <button class="mb" id="h_codex"><img src="${src('ic_m_codex')}" alt="">도감</button>
  <button class="mb" id="h_quest"><img src="${src('u_ustar3')}" alt="">퀘스트${qdot?'<span class="dot"></span>':''}</button>
  <button class="mb" id="h_mini"><img src="${src('ic_m_mini')}" alt="">미니게임${M.mini.n<3?'<span class="dot"></span>':''}</button>
  <button class="mb" id="h_deco"><img src="${src('d_sd_coral1')}" alt="">꾸미기</button>
  <button class="mb" id="h_tower"><img src="${src('ic_m_tower')}" alt="">보스 탑${(towerTickets(),M.tt)>0?'<span class="dot"></span>':''}</button>
  <button class="mb" id="h_theme"><img src="${src('ic_m_theme')}" alt="">간식 테마</button>
  <button class="mb" id="h_mail"><img src="${src('ic_m_mail')}" alt="">선물함${(M.mail||[]).length?'<span class="dot"></span>':''}</button>
  <button class="mb" id="h_hero"><span class="mpsk" style="background:${myJob().c};overflow:hidden"><span style="display:block;width:46px;height:52px;margin:2px auto 0;background:url(${src('hero_'+(M.heroSex==='f'?'f':'m')+'_'+myJob().id)}) 0 0/400% 200% no-repeat"></span></span>주인공</button>
  <button class="mb" id="h_how2"><img src="${src('ic_m_how')}" alt="">방법</button>
 </div>
 ${run?`<button class="go" id="h_cont" style="background:#3cc7a8;box-shadow:0 6px 0 #229a80">이어하기<small>라운드 ${run.r} · ${MAPS[mapOf(run.r)].n}</small></button>`:''}
 <button class="go" id="h_go">출발!<small>${run?'새로 시작하면 이어하기 기록은 사라져요':'과일 서리꾼을 막으러 가요'}</small></button>
 <div style="display:flex;gap:8px;margin-top:6px">${isApp()?'':'<button class="b yel" id="h_inst" style="min-height:36px;font-size:14px">앱 설치</button>'}<button class="b gray" id="h_snd" style="min-height:36px;font-size:14px">🔊 소리·화면</button></div>`;
 const st=document.getElementById('stage');const r=st.getBoundingClientRect();
 if(new Date().getHours()>=19||new Date().getHours()<6)st.classList.add('night');
 stageAnim(st);
 M.deco.forEach((id,i)=>{const d=DECO.find(x=>x.id===id);if(!d)return;const im=document.createElement('img');im.src=src(d.img);im.style.width='44px';im.style.left=((i*37)%88+2)+'%';im.style.top=(4+(i*23)%34)+'%';st.appendChild(im)});
 bind({h_hero:heroPanel,h_psk:pskPanel,h_pow:powPanel,h_mail:mailPanel,h_who:profPick,h_theme:themePanel,h_inst:installApp,h_tower:towerPanel,h_deck:deckPanel,h_gacha:gachaPanel,h_shop:shopPanel,h_codex:()=>codexPanel('u'),h_quest:questPanel,h_mini:miniPanel,h_deco:decoPanel,h_go:startPanel,h_cont:()=>{loadRun(store.get(KR()));play()},h_how:howPanel,h_how2:howPanel,h_snd:()=>sndPanel(home)});
}

/* ---------- 홈 무대 연출: 유닛이 몬스터를 막는 작은 장면 ---------- */
function myTeam(){if(!Array.isArray(M.team)){M.team=[]}M.team=M.team.filter(k=>U[k]&&M.un.includes(k)).slice(0,5);return M.team}
function bestTeam(){return M.un.filter(k=>U[k]).sort((a,b)=>cardPower(b)-cardPower(a)).slice(0,5)}
function teamFull(){const t=myTeam().slice();if(t.length<5)bestTeam().forEach(k=>{if(t.length<5&&!t.includes(k))t.push(k)});return t}
function idleTeam(){return teamFull()}
function idleTeamOld(){const own=k=>M.un.includes(k)&&U[k];let t=[...new Set([4,3,2,1,0].flatMap(g=>(M.deck[g]||[]).filter(own)))];
 if(t.length<5){const rest=M.un.filter(k=>U[k]&&!t.includes(k)).sort((a,b)=>cardPower(b)-cardPower(a));t=t.concat(rest).slice(0,5)}
 t=t.slice(0,5);const def=['u52','u51','u01','u03','u06'];while(t.length<5)t.push(def.find(k=>!t.includes(k)));return t}
const IDLE_K=10;
function idleHP(st){return Math.round(30*Math.pow(1.16,st-1))*(st%10===0?10:1)}
function idleRW(st){return Math.ceil(1+st*.4)}
function idleHit(k){return Math.max(1,cardPower(k)*.1*(1+(colBonus().gd||0)+eqv('atk')))}
/* ---------- 홈 사냥터: 덱 5마리가 몬스터를 잡아 진주를 모아요 (자동 방치) ---------- */
function stageAnim(st){const cvs=document.createElement('canvas');cvs.className='scene';st.appendChild(cvs);
 M.idle=M.idle||{st:1,k:0,bank:0,last:Date.now(),max:1};const I=M.idle;
 const R=st.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,3),W2=R.width,H2=R.height;cvs.width=W2*dpr;cvs.height=H2*dpr;cvs.style.width=W2+'px';cvs.style.height=H2+'px';
 const g=cvs.getContext('2d');g.scale(dpr,dpr);g.imageSmoothingQuality='high';
 const us=Math.min(80,H2*.3,W2*.19),ms=Math.min(72,H2*.27,W2*.17),gy=H2*.9;
 const team=idleTeam();const HR={cd:.6,at:0,sk:3+Math.random()*3,sa:0};const UN=team.map((k,i)=>({k,x:W2*[.27,.42,.33,.5,.57][i],y:H2*[.95,.9,.76,.74,.84][i],cd:.4+i*.3,at:0,jump:0,cheer:0}));
 const dps=team.reduce((a,k)=>a+idleHit(k)/1.15,0);
 // 자리 비운 동안 모은 진주 (최대 8시간, 절반 효율)
 {const el=Math.min(8*3600,(Date.now()-(I.last||Date.now()))/1000);if(el>60){const kps=Math.min(.7,dps/idleHP(I.st%10===0?I.st-1:I.st));const got=Math.floor(el*kps*idleRW(I.st)*.3);if(got>0){I.bank+=got;setTimeout(()=>toast2('자리 비운 동안 사냥터에서 진주 '+fmt(got)+' 모았어요!'),600)}}I.last=Date.now();saveMeta()}
 const MK=Object.keys(MT).filter(k=>IM['ms_'+k]&&IM['ms_'+k].width);const pool=()=>MK.length?MK:['cat'];
 const mons=[],shots=[],fxs=[],txts=[];let spawnT=.3,last=performance.now(),T2=0,bossT=0,saveT=0;
 const isBoss=()=>I.st%10===0;
 const spawn=()=>{const P=pool();const k=P[(I.st*7+mons.length+Math.floor(T2))%P.length];const hp=idleHP(I.st);mons.push({k,x:W2+30,y:gy-Math.random()*H2*.2,hp,mh:hp,hit:0,t:Math.random()*9,kb:0,boss:isBoss()})};
 // 받기 버튼 · 단계 표시
 const bank=document.createElement('button');bank.className='bank';st.appendChild(bank);
 const hud=document.createElement('div');hud.className='ihud';st.appendChild(hud);
 const upd=()=>{bank.innerHTML=`<img src="${src('u_rw_coin')}" alt="">${fmt(I.bank)}<small>받기</small>`;bank.classList.toggle('full',I.bank>0);
  hud.innerHTML=`<b>사냥터 ${Math.floor((I.st-1)/10)+1}-${(I.st-1)%10+1}</b>${isBoss()?`<span class="bt">보스! ${Math.max(0,Math.ceil(30-bossT))}초</span>`:`<span class="kb"><i style="width:${I.k/IDLE_K*100}%"></i></span>`}`};upd();
 bank.onclick=e=>{e.stopPropagation();au();if(I.bank<=0){toast2('몬스터를 잡으면 진주가 쌓여요');return}const v=I.bank;M.pearl+=v;I.bank=0;saveMeta();popFx(bank,'진주 +'+fmt(v));SFX.coin();const top=document.querySelector('#home .top');if(top)top.innerHTML=curHTML();upd()};
 // 몬스터 톡톡 (직접 때리기)
 cvs.onpointerdown=e=>{const r=cvs.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const m=mons.filter(m=>m.hp>0).sort((a,b)=>Math.hypot(a.x-x,a.y-ms*.5-y)-Math.hypot(b.x-x,b.y-ms*.5-y))[0];
  if(m&&Math.hypot(m.x-x,m.y-ms*.5-y)<ms*.9){au();const d=Math.round(dps*.35+1);hurt2(m,d,true);fxs.push({img:'fx_spark',x:m.x,y:m.y-ms*.45,t:0});tone(700+Math.random()*300,.05,'square',.04)}};
 const hurt2=(m,d,tap)=>{m.hp-=d;m.hit=.22;m.kb=tap?1.6:1;txts.push({s:fmt(d),x:m.x+(Math.random()*16-8),y:m.y-ms,t:0,c:tap?'#ff7aa2':null});
  if(m.hp<=0){const rw=idleRW(I.st)*(m.boss?20:1);I.bank+=rw;fxs.push({img:'fx_puff',x:m.x,y:m.y-ms*.4,t:0});txts.push({s:'+'+rw,x:m.x,y:m.y-ms*1.25,t:0,c:'#ffd23f'});UN.forEach(u=>{if(Math.random()<.5)u.cheer=.6});
   if(m.boss){I.st++;I.k=0;bossT=0;if(I.st>(I.max||1)){I.max=I.st;if((I.st-1)%10===0){M.tk.n++;toast2('사냥터 보스 처치! 뽑기권 +1')}}mons.length=0}else{I.k++;if(I.k>=IDLE_K){I.k=0;I.st++;if(I.st>(I.max||1))I.max=I.st;txts.push({s:'다음 단계!',x:W2*.5,y:H2*.3,t:-.4,c:'#fff',big:1})}}saveMeta();upd()}};
 const cellDraw=(im,col,row,cols,rows,x,y,sz,flip,sx,sy)=>{if(!im||!im.width)return;const cw=im.width/cols,ch=im.height/rows;g.save();g.translate(x,y);g.scale((flip?-1:1)*(sx||1),sy||1);g.drawImage(im,col*cw,row*ch,cw,ch,-sz/2,-sz,sz,sz);g.restore()};
 const loop=t=>{if(!cvs.isConnected||state!=='home'){I.last=Date.now();saveMeta();return}const dt=Math.min(.05,(t-last)/1000);last=t;T2+=dt;saveT+=dt;if(saveT>5){saveT=0;I.last=Date.now();saveMeta()}
  if(isBoss()){bossT+=dt;if(bossT>30){bossT=0;mons.length=0;I.st=Math.max(1,I.st-1);I.k=0;toast2('보스가 너무 세요! 카드를 강화하고 다시 도전해요');saveMeta()}if(Math.floor(bossT*2)!==Math.floor((bossT-dt)*2))upd()}
  spawnT-=dt;if(spawnT<=0&&mons.length<(isBoss()?1:4)){spawn();spawnT=isBoss()?99:1.1+Math.random()*.8}if(isBoss()&&!mons.length)spawnT=Math.min(spawnT,.8);
  const stopX=W2*.64;for(const m of mons){m.t+=dt;m.hit=Math.max(0,m.hit-dt);if(m.kb>0){m.x+=m.kb*dt*60;m.kb=Math.max(0,m.kb-dt*8)}else if(m.hit<=0&&m.x>stopX)m.x-=dt*(28+H2*.02)}
  for(const u of UN){u.cd-=dt;u.at=Math.max(0,u.at-dt);u.jump=Math.max(0,u.jump-dt);u.cheer=Math.max(0,u.cheer-dt);
   const tg=mons.filter(m=>m.hp>0&&m.x<W2*.8).sort((a,b)=>a.x-b.x)[0];
   if(tg&&u.cd<=0){u.cd=1.05+Math.random()*.2;u.at=.42;shots.push({k:u.k,x:u.x+us*.3,y:u.y-us*.45,t:tg,d:idleHit(u.k)})}
   if(!tg&&u.cd<=0&&Math.random()<.01){u.jump=.5}}
  {const hs=us*1.55,hx=W2*.04+hs*.32,hy=H2*.99;HR.cd-=dt;HR.sk-=dt;HR.at=Math.max(0,HR.at-dt);HR.sa=Math.max(0,HR.sa-dt);
   const tg=mons.filter(m=>m.hp>0&&m.x<W2*.85).sort((a,b)=>a.x-b.x)[0];
   const hd=Math.max(1,team.reduce((a,k)=>a+idleHit(k),0)/Math.max(1,team.length)*1.3*(1+hval('hatk'))*WMUL[wgr()]);
   if(tg&&HR.sk<=0){HR.sk=5+Math.random()*3;HR.sa=.7;mons.filter(m=>m.hp>0).forEach((m,j)=>{shots.push({hero:1,big:1,x:hx+hs*.25,y:hy-hs*.55-j*6,t:m,d:hd*2.5})});txts.push({s:(myJob().sk?myJob().sk[Math.floor(Math.random()*3)].n:'필살기')+'!',x:hx+hs*.4,y:hy-hs*1.05,t:0,c:myJob().c})}
   else if(tg&&HR.cd<=0){HR.cd=.85+Math.random()*.15;HR.at=.4;shots.push({hero:1,x:hx+hs*.3,y:hy-hs*.55,t:tg,d:hd})}}
  for(const s of shots){const dx=s.t.x-s.x,dy=(s.t.y-ms*.45)-s.y,d=Math.hypot(dx,dy),v=360*dt;s.ang=Math.atan2(dy,dx);if(d<v+6||s.t.hp<=0){s.done=1;if(s.t.hp>0){fxs.push({k:s.k,hero:s.hero,big:s.big,x:s.t.x,y:s.t.y-ms*.45,t:0});hurt2(s.t,Math.round(s.d*(.85+Math.random()*.3)))}}else{s.x+=dx/d*v;s.y+=dy/d*v}}
  for(let i=shots.length-1;i>=0;i--)if(shots[i].done)shots.splice(i,1);
  for(let i=mons.length-1;i>=0;i--)if(mons[i].hp<=0)mons.splice(i,1);
  fxs.forEach(f=>f.t+=dt);txts.forEach(f=>{f.t+=dt;f.y-=24*dt});for(const A of [fxs,txts])for(let i=A.length-1;i>=0;i--)if(A[i].t>(A[i].big?1.2:.6))A.splice(i,1);
  g.clearRect(0,0,W2,H2);
  const ents=[...UN.map(u=>({u,y:u.y})),...mons.map(m=>({m,y:m.y}))].sort((a,b)=>a.y-b.y);
  for(const e of ents){if(e.u){const u=e.u,im=IM['us_'+u.k];const p=u.at/.42,lun=u.at>0?Math.sin((1-p)*Math.PI)*8:0,hop=u.jump>0?Math.sin(u.jump/.5*Math.PI)*12:u.cheer>0?Math.abs(Math.sin(u.cheer*16))*5:0;
     const br=Math.sin(T2*3+u.x),sy=u.at>.3?.92:1+br*.03,sx=u.at>.3?1.08:1-br*.025;
     g.beginPath();g.ellipse(u.x,u.y+2,us*.3,us*.08,0,0,7);g.fillStyle='rgba(60,90,40,.25)';g.fill();
     cellDraw(im,u.at>.12?1:0,0,4,2,u.x+lun,u.y-hop,us,false,sx,sy)}
   else{const m=e.m,im=IM['ms_'+m.k],sz=m.boss?ms*1.5:ms;const fr=m.hit>0?2:Math.floor(m.t*4)%2,wob=m.hit>0?Math.sin(m.t*60)*2:0,bob=Math.abs(Math.sin(m.t*6))*2;
     g.beginPath();g.ellipse(m.x,m.y+2,sz*.3,sz*.08,0,0,7);g.fillStyle='rgba(60,90,40,.25)';g.fill();
     cellDraw(im,fr,0,3,3,m.x+wob,m.y-bob,sz,true);
     const bw=sz*.7;g.fillStyle='rgba(60,30,50,.45)';g.fillRect(m.x-bw/2,m.y-sz-6,bw,5);g.fillStyle=m.boss?'#ff5c8a':'#7be07b';g.fillRect(m.x-bw/2,m.y-sz-6,bw*Math.max(0,m.hp/m.mh),5)}}
  {const hs=us*1.55,hx=W2*.04+hs*.32,hy=H2*.99,sh=heroSheet();g.beginPath();g.ellipse(hx,hy-2,hs*.26,hs*.06,0,0,7);g.fillStyle='rgba(60,90,40,.25)';g.fill();
   if(sh){const f=HR.sa>0?(HR.sa>.35?3:2):HR.at>.1?1:0,cw=sh.width/4,ch=sh.height/2,w=hs,hh=hs*ch/cw,lun=HR.at>0?Math.sin((1-HR.at/.4)*Math.PI)*6:0,b=f?0:Math.abs(Math.sin(T2*2.2))*2;
    if(HR.sa>0){g.save();g.globalAlpha=Math.min(1,HR.sa*2)*.5;g.fillStyle=myJob().c;g.beginPath();g.arc(hx,hy-hh*.45,hh*.55*(1.2-HR.sa*.4),0,7);g.fill();g.restore()}
    gearRig(g,hx,hy,w,T2,lf=>g.drawImage(sh,(f%4)*cw+cw*.015,Math.floor(f/4)*ch+ch*.015,cw*.97,ch*.97,hx-w/2+lun,hy-hh-b-lf,w,hh),.5)}
   else{const hi=IM['hero_'+(M.heroSex==='f'?'f':'m')];if(hi&&hi.width)g.drawImage(hi,hx-hs/2,hy-hs,hs,hs)}}
  for(const s of shots){if(s.hero){const sh=heroSheet();if(!sh)continue;const cw=sh.width/4,ch=sh.height/2,z=s.big?40:30;g.save();g.translate(s.x,s.y);g.rotate(s.ang);g.drawImage(sh,2*cw,ch,cw,ch,-z/2,-z/2,z,z*ch/cw);g.restore();continue}const im=IM['us_'+s.k];if(!im||!im.width)continue;const cw=im.width/4,ch=im.height/2;g.save();g.translate(s.x,s.y);g.rotate(s.ang);g.drawImage(im,2*cw,ch,cw,ch,-14,-14,28,28);g.restore()}
  for(const f of fxs){const k=f.t/.6;g.globalAlpha=1-k;if(f.img){const im=IM[f.img];if(im&&im.width)g.drawImage(im,f.x-20-k*10,f.y-20-k*10,40+k*20,40+k*20)}else if(f.hero){const sh=heroSheet();if(sh){const cw=sh.width/4,ch=sh.height/2,sz=(f.big?56:40)+k*22;g.drawImage(sh,3*cw,ch,cw,ch,f.x-sz/2,f.y-sz/2,sz,sz*ch/cw)}}else{const im=IM['us_'+f.k];if(im&&im.width){const cw=im.width/4,ch=im.height/2,sz=34+k*18;g.drawImage(im,3*cw,ch,cw,ch,f.x-sz/2,f.y-sz/2,sz,sz)}}g.globalAlpha=1}
  g.textAlign='center';g.lineJoin='round';for(const t2 of txts){if(t2.t<0)continue;g.font=(t2.big?24:15)+'px Jua';g.globalAlpha=1-t2.t/(t2.big?1.2:.6);g.lineWidth=4;g.strokeStyle='rgba(90,40,60,.8)';g.strokeText(t2.s,t2.x,t2.y);g.fillStyle=t2.c||'#fff';g.fillText(t2.s,t2.x,t2.y);g.globalAlpha=1}
  requestAnimationFrame(loop)};
 requestAnimationFrame(loop)}
function play(){HOME.classList.remove('on');hide();state='play';paused=false;speed=1;calcBuffs();if(G&&!M.tut&&G.r<=1)G.tutS=0;if(AC)bgm('play')}
function startPanel(){const opts=[1];for(let m=1;m<=Math.min(M.maps,9);m++)opts.push(m*100+1);const dly=todayDaily(),ddone=M.dailyDone===dayKey();
 if(opts.length===1&&ddone){store.del(KR());newRun(1);play();if(!M.seen1){M.seen1=1;saveMeta()}return}
 show(`<h2>어디서 시작할까요?</h2><p class="sm">정복한 맵은 다음 맵부터 시작할 수 있어요 (지원 코인·유닛 포함)</p><p class="sm">일반 게임은 가진 카드 중에서 무작위로 소환돼요 (덱은 보스 탑 전용)</p><div class="row" style="background:linear-gradient(90deg,#fff0f6,#fff8e6);box-shadow:0 0 0 3px #ffb3cf inset"><div class="t">🌟 오늘의 도전 · ${dly.n}<small>${dly.d}<br>30라운드까지 버티면 ${ddone?'성공 (오늘 보상 받음)':'진주 300 · 보석 5 · 뽑기권 2 · 펫'}</small></div><button class="b yel" id="dly">도전</button></div>${opts.map(o=>`<div class="row"><div class="t">${MAPS[mapOf(o)].n}<small>라운드 ${o}부터</small></div><button class="b" id="s${o}">출발</button></div>`).join('')}<button class="b gray" id="x">닫기</button>`);
 const m={x:hide,dly:()=>{store.del(KR());newDaily();play()}};opts.forEach(o=>m['s'+o]=()=>{store.del(KR());newRun(o);play();if(!M.seen1){M.seen1=1;saveMeta()}});bind(m)}
function howPanel(pg){paused=true;pg=pg||0;const C=g=>`<span class="gch" style="background:${GC[g]}">${GN[g]}</span>`;
 const P=[`<h2>이렇게 해요 <small style="font-size:14px">1/3</small></h2><p class="sm">딱 세 가지만 기억해요!</p>
 <div class="hstep"><b>1</b><div><b>뽑기·합성</b> 버튼만 계속 눌러요<small>코인으로 친구를 부르고, 같은 친구가 있으면 알아서 합쳐요. 칸이 꽉 차면 가장 약한 친구를 팔고 새로 뽑아요</small></div></div>
 <div class="hstep"><b>2</b><div><b>주인공</b>도 같이 싸워요<small>왼쪽 아래 주인공이 자동으로 공격하고 기술을 써요. 기력이 차면 주인공을 눌러 궁극기!</small></div></div>
 <div class="hstep"><b>3</b><div>아래 <b>간식 통</b>을 톡 눌러 간식을 떨어뜨려요<small>같은 간식이 닿으면 커지면서 코인이 나와요. 연달아 합치면 콤보 보너스!</small></div></div>
 <p class="sm" style="color:#e2557f">몬스터가 100마리 쌓이면 끝나요. 10라운드마다 보스가 나와요</p>`,
 `<h2>더 센 친구 만들기 <small style="font-size:14px">2/3</small></h2>
 <div class="gpath">${C(0)}<i>+</i>${C(0)}<i>→</i>${C(1)}<i>+</i>${C(1)}<i>→</i>${C(2)}</div>
 <p class="sm">일반·희귀는 <b>같은 친구 둘</b>이면 한 단계 위로</p>
 <div class="gpath">${C(2)}★1<i>+</i>★1<i>→</i>★2<i>+</i>★2<i>→</i>${C(3)}</div>
 <p class="sm">유니크부터는 같은 친구끼리 <b>별(★)을 먼저 올려요</b></p>
 <div class="gpath">${C(3)}★2<i>+</i>아무 ${C(3)}★2<i>→</i>${C(4)}</div>
 <p class="sm"><b>전설 만들기:</b> 영웅 ★2 두 마리면 <b>서로 달라도</b> 전설이 돼요!<br>단, 뽑기나 선물함으로 <b>전설 카드를 하나 이상 가지고</b> 있어야 그 중에서 나와요</p>
  <div class="gpath">${C(5)} ${C(6)} ${C(7)} ${C(8)}</div><p class="sm">신화부터는 아래 <b>조합</b> 버튼에서 재료를 모아 만들어요. 최고 등급 <b>태초</b>는 비밀 조합이라 재료를 직접 찾아내야 해요!</p>`,
 `<h2>알아 두면 좋아요 <small style="font-size:14px">3/3</small></h2>
 <div class="row"><span class="mpsk" style="background:${myPS().c};margin:0">${myPS().ic}</span><div class="t">내 스킬 (${myPS().n})<small>기력이 차면 통 왼쪽 위 동그라미를 눌러요. 홈의 "내 스킬"에서 바꾸고 강화해요</small></div></div>
 <div class="row"><img class="ic" src="${src('fx_star')}" alt=""><div class="t">시너지 · 히든 조합<small>서로 다른 계열을 모으면 보너스. 특정 친구들이 함께 있으면 히든 조합 발견!</small></div></div>
 <div class="row"><img class="ic" src="${src('f10')}" alt=""><div class="t">간식 통이 꽉 차면<small>알아서 정리되거나 믹서기가 와서 털어 줘요. 가장 큰 간식을 만들면 잭팟!</small></div></div>
 <div class="row"><i class="tkt big"></i><div class="t">뽑기권 모으기<small>보스 처치·간식 완성·퀘스트·메인화면 사냥터에서 받아요</small></div></div>
 <div class="row"><img class="ic" src="${src('u_utrophy')}" alt=""><div class="t">게임 밖에서 키우기<small>홈의 <b>주인공</b>에서 직업을 고르고 진주로 능력을 올려요. 어느 맵에서 시작해도 그대로 적용돼요. 카드 강화·내 스킬 강화도 있어요</small></div></div>`];
 show(P[pg]+`<div style="display:flex;gap:8px">${pg>0?'<button class="b gray" id="pv">이전</button>':''}${pg<P.length-1?'<button class="b yel" id="nx">다음</button>':'<button class="b mint" id="ok">알겠어요</button>'}</div>`);
 bind({pv:()=>howPanel(pg-1),nx:()=>howPanel(pg+1),ok:()=>{hide();paused=state!=='play';if(state==='home')home()}})}

/* ---------- 카드 ---------- */
const FR=g=>'fr_'+String(g).padStart(2,'0');
function cardHTML(k,extra,pre){pre=pre||'c';const u=U[k],own=M.un.includes(k);return`<div class="ucard g${u.g} ${own?'':'lock'} ${own&&(M.sh[k]||0)>=shardNeed(k)?'canup':''} ${extra||''}" id="${pre}_${k}" style="--gc:${GC[u.g]};--hc:hsl(${u.hue},80%,55%)"><span class="uv" id="${pre}v_${k}"></span>${own?`<span class="lv">Lv${ulv(k)}</span>`:''}${own&&(M.sh[k]||0)>=shardNeed(k)?'<span class="up">강화!</span>':''}${own&&M.sh[k]?`<span class="shc">${M.sh[k]}/${shardNeed(k)}</span>`:''}<span class="dotc"></span><b>${u.n}</b></div>`}
function fillCards(list,onTap,pre){pre=pre||'c';list.forEach(k=>{slot(pre+'v_'+k,ucv(k,34));const e=document.getElementById(pre+'_'+k);if(e)e.onclick=()=>{au();onTap(k)}})}
const SKTAG=s=>s.t||{proc:'공격 시',aura:'패시브',act:'스킬',ult:'광역기'}[s.k];
function skLine(s){const d=s.e==='sig'?'고유 스킬':(SKD[s.e]?SKD[s.e](s.p):'');return`<div class="sk ${s.k}"><span>${SKTAG(s)}</span><b>${s.n}</b><small>${d}</small></div>`}
function shardNeed(k){return 2+ulv(k)*2}
function lvCost(k){return 0}
function lvCostOld(k){const g=U[k].g,l=ulv(k);return Math.round([40,70,110,180,350,700,1400,1200][g]*Math.pow(l,1.3))}
function cardPanel(k,back){const u=U[k],own=M.un.includes(k),sh=M.sh[k]||0,rec=RECIPES.find(r=>r.k===k);const secret=u.g===HID&&!M.found.includes(k);
 const dps=Math.round(u.dmg*u.rate*lvMul(k));
 show(`<div class="cardbig g${u.g}" style="--gc:${GC[u.g]};--hc:hsl(${u.hue},80%,55%)"><span id="big"></span></div>
 <h2 style="color:${GC[u.g]};margin:4px 0">${secret?'???':u.n}</h2>
 <div class="chips"><span style="background:${GC[u.g]}">${GN[u.g]}</span><span>${RC_N[u.rc]}</span><span>${ROLE_N[u.role]}</span><span>${TAGS[u.t].n}</span>${u.aa?'<span>비행 OK</span>':''}${own?`<span>Lv${ulv(k)}</span>`:'<span>미보유</span>'}</div>
 <div class="stats"><div>공격력<b>${fmt(u.dmg*lvMul(k))}</b></div><div>공격속도<b>초당 ${u.rate}회</b></div><div>사거리<b>${u.rng}</b></div><div>초당 피해<b>${fmt(dps)}</b></div><div>전투력<b>${fmt(cardPower(k))}</b></div></div>
 <div class="sks">${secret?'<p class="sm">비밀 조합으로 불러내면 공개돼요</p>':u.sks.map(skLine).join('')}</div>
 ${rec&&!secret?`<p class="sm">만드는 법: ${rec.need.map(n=>U[n].n).join(' + ')} (판 위에서 조합)</p>`:''}
 ${own?`<p class="sm">조각 ${sh}/${shardNeed(k)} · 강화하면 공격력 +12%</p><button class="b" id="lvup" ${(sh<shardNeed(k)||M.pearl<lvCost(k))?'disabled':''}>강화 (조각 ${shardNeed(k)})</button>`:`<p class="sm">${u.g>=LEG&&u.g<HID?'고급 뽑기에서 얻을 수 있어요 (얻은 뒤 판에서 조합 가능)':u.g===HID?'비밀 조합으로 발견해요':'뽑기에서 얻을 수 있어요'}</p>`}
 ${back==='deck'&&own?`<button class="b sky" id="dk">${myTeam().includes(k)?'덱에서 빼기':'덱에 넣기'}</button>`:''}
 <button class="b mint" id="x">닫기</button>`);slot('big',ucv(k,62));
 bind({x:()=>back==='deck'?deckPanel():back==='codex'?codexPanel('u'):hide(),
  lvup:()=>{if(sh<shardNeed(k)||M.pearl<lvCost(k))return;M.sh[k]=sh-shardNeed(k);M.pearl-=lvCost(k);M.lv[k]=ulv(k)+1;SFX.win();saveMeta();cardPanel(k,back)},
  dk:()=>{const d=myTeam();if(d.includes(k))d.splice(d.indexOf(k),1);else{if(d.length>=5)d.pop();d.push(k)}saveMeta();SFX.coin();deckPanel()}})}


/* ---------- 추천 덱: 이번 맵에 맞는 가장 강한 조합 ---------- */
function mapThreat(mi){const lo=mi*100+1,hi=mi*100+100;const ks=Object.keys(MT).filter(k=>MT[k].u<=hi&&MT[k].u>=Math.max(1,lo-150));const n=ks.length||1;
 return{fly:ks.filter(k=>MT[k].fly).length/n,armor:ks.filter(k=>MT[k].armor).length/n,many:ks.filter(k=>MT[k].cnt||MT[k].split).length/n,hide:ks.filter(k=>MT[k].dig||MT[k].stealth).length/n}}
function unitScore(k,th,tagB){const u=U[k];let s=u.dmg*u.rate*lvMul(k);if(u.sp==='multi')s*=u.n2||3;if(['aoe','chain','pierce','burnAoe','poison'].includes(u.sp))s*=1.45+th.many;
 s*=({boss:1,mob:1.1,ctrl:.95,sup:.9})[u.role];if(u.aa||u.t==='sky')s*=1+th.fly*1.5;if(u.sp==='pen'||u.sks.some(x=>x.e==='armor'))s*=1+th.armor;if(u.sp==='under'||u.pas==='reveal')s*=1+th.hide*2;
 s*=1+u.sks.length*.06;if(tagB&&u.t===tagB)s*=1.18;return s}
function recommendDeck(mi){const th=mapThreat(mi),own=k=>M.un.includes(k);
 const first=[0,1,2,3,4].map(g=>UD.filter(u=>u.g===g&&own(u.id)).map(u=>u.id).sort((a,b)=>unitScore(b,th)-unitScore(a,th)).slice(0,DECK_SLOTS[g]));
 const tc={};first.flat().forEach(k=>tc[U[k].t]=(tc[U[k].t]||0)+1);const tag=Object.keys(tc).sort((a,b)=>tc[b]-tc[a])[0];
 const deck=[0,1,2,3,4].map(g=>{const list=UD.filter(u=>u.g===g&&own(u.id)).map(u=>u.id).sort((a,b)=>unitScore(b,th,tag)-unitScore(a,th,tag));const pick=list.slice(0,DECK_SLOTS[g]);
  if(pick.length>=2&&new Set(pick.map(k=>U[k].role)).size===1){const alt=list.find(k=>!pick.includes(k)&&U[k].role!==U[pick[0]].role);if(alt)pick[pick.length-1]=alt}
  return pick.length?pick:M.deck[g]});
 return{deck,tag,th}}
function applyRecommend(mi){const r=recommendDeck(mi);M.deck=r.deck.map(d=>d.slice());saveMeta();SFX.win();
 const tips=[];if(r.th.fly>.15)tips.push('비행 몹 대비 하늘 유닛');if(r.th.armor>.15)tips.push('단단한 몹 대비 관통');if(r.th.many>.15)tips.push('떼몹 대비 광역');if(r.th.hide>.1)tips.push('숨는 몹 대비');
 return `${MAPS[mi].n} 맞춤 · ${TAGS[r.tag]?TAGS[r.tag].n+' 시너지 중심':''}${tips.length?' · '+tips.join(', '):''}`}

/* ---------- 보스 탑 ---------- */
const TT_MAX=6,TT_MIN=20;
function towerTickets(){const now=Date.now();if(M.tt==null){M.tt=3;M.ttT=now}if(M.tt>=TT_MAX){M.ttT=now;return}const n=Math.floor((now-(M.ttT||now))/(TT_MIN*60000));if(n>0){M.tt=Math.min(TT_MAX,M.tt+n);M.ttT=M.tt>=TT_MAX?now:M.ttT+n*TT_MIN*60000;saveMeta()}}
function towerPanel(){towerTickets();const left=M.tt>=TT_MAX?0:Math.max(0,TT_MIN*60000-(Date.now()-M.ttT)),mm=Math.ceil(left/60000);
 const mi=Math.min(9,Math.floor((M.towerBest||0)/4));
 show(`<div class="gbg gacha" style="background:linear-gradient(135deg,#6a5cff,#c48cff 55%,#ff9ec0)"><i></i><i></i><i></i></div><h2>보스 탑</h2>
 <p class="sm">덱의 친구 5명 + 주인공이 보스 한 마리를 다 함께 때리는 턴제 전투! 입장권 1장으로 한 층씩 올라가요 · 궁극기 버튼은 게이지가 차면 눌러요</p>
 <div class="row"><img class="ic" src="${src('u_utrophy')}" alt=""><div class="t">입장권 ${M.tt}/${TT_MAX}<small>${M.tt>=TT_MAX?'가득 찼어요':mm+'분 뒤 1장 충전 (20분마다)'} · 최고 ${M.towerBest||0}층 / 100층</small></div></div>
 <div class="row"><i class="tkt big"></i><div class="t">층 돌파 보상<small>층마다 뽑기권 1장+ (3층마다 +1장 더) · 3층마다 보석 2 · 5층마다 고급 뽑기권</small></div></div>
 <p class="sm" id="recm">출전: ${teamFull().map(k=>U[k].n).join(' · ')}</p>
 <button class="b sky" id="dk">덱 고치기</button><button class="b" id="go" ${M.tt<1||(M.towerBest||0)>=100?'disabled':''}>${(M.towerBest||0)>=100?'100층 정복 완료!':(M.towerBest||0)+1+'층 도전! (입장권 1)'}</button><br><button class="b mint" id="x">닫기</button>`);
 bind({x:()=>{hide();home()},dk:()=>deckPanel(),
  go:()=>{towerTickets();if(M.tt<1||(M.towerBest||0)>=100)return;if(M.tt>=TT_MAX)M.ttT=Date.now();M.tt--;saveMeta();TB.climbed=0;tbStart((M.towerBest||0)+1)}})}
/* ---------- 덱 ---------- */
function deckPanel(g0,msg){let g=-1;const draw=()=>{const t=myTeam(),tf=teamFull();
 const list=UD.filter(u=>(g<0||u.g===g)&&(M.un.includes(u.id)||g>=0)).sort((a,b)=>(M.un.includes(b.id)-M.un.includes(a.id))||(cardPower(b.id)-cardPower(a.id))).map(u=>u.id);
 const tp=tf.reduce((a,k)=>a+cardPower(k),0);
 show(`<h2>내 덱 <small style="font-size:14px">${t.length}/5</small></h2><p class="sm">메인화면 사냥터와 보스 탑에서 함께 싸우는 5명이에요<br>신화·초월·고대·태초 누구든 넣을 수 있어요 · 빈 자리는 가장 센 친구가 채워요</p>
 <div class="deckrow" style="justify-content:center">${[0,1,2,3,4].map(i=>t[i]?cardHTML(t[i],'sel','d'):`<div class="ucard lock" style="opacity:.45;display:flex;align-items:center;justify-content:center;font-size:12px">${tf[i]?'자동<br>'+U[tf[i]].n.slice(0,5):'빈 자리'}</div>`).join('')}</div>
 <p class="sm">덱 전투력 <b style="color:#ff5c8a">${fmt(tp)}</b></p>
 <button class="b yel" id="rec" style="width:100%;margin:2px 0 4px">✨ 가장 센 5명 넣기</button>${msg?`<p class="sm" style="color:#e2557f">${msg}</p>`:''}
 <div class="tabs" style="flex-wrap:wrap">${[-1,...GN.map((_,i)=>i)].map(i=>`<button id="t${i+1}" class="${i===g?'on':''}" style="${i===g&&i>=0?'background:'+GC[i]:''}">${i<0?'가진 카드':GN[i]}</button>`).join('')}</div>
 <div class="cgrid">${list.map(k=>cardHTML(k,t.includes(k)?'sel':'')).join('')}</div>
 ${lvAllN()?'<button class="b yel" id="lvall">⬆ 모두 강화 ('+lvAllN()+'번)</button>':''}<p class="sm">카드를 누르면 덱에 넣고 빼거나 강화할 수 있어요</p><button class="b mint" id="x">완료</button>`);
 fillCards(list,k=>cardPanel(k,'deck'));fillCards(t,k=>cardPanel(k,'deck'),'d');
 const m={lvall:()=>lvAll(()=>deckPanel()),x:()=>{hide();home()},rec:()=>{M.team=bestTeam();saveMeta();SFX.win();msg='가장 센 5명을 넣었어요!';draw()}};[-1,...GN.map((_,i)=>i)].forEach(i=>m['t'+(i+1)]=()=>{g=i;draw()});bind(m)};draw()}

/* ---------- 뽑기 ---------- */
function rollGacha(type){const p=GACHA[type].p;let r=Math.random()*p.reduce((a,b)=>a+b,0),g=0;for(;g<p.length;g++){if((r-=p[g])<0)break}g=Math.min(g,p.length-1);
 const pool=UD.filter(u=>u.g===g&&u.g<HID);const u=(pool.length?pool:UD.filter(x=>x.g===g))[Math.floor(Math.random()*(pool.length||1))];
 const isNew=!M.un.includes(u.id);if(isNew)M.un.push(u.id);else M.sh[u.id]=(M.sh[u.id]||0)+SHARD_DUP[u.g];return{k:u.id,isNew}}
function gachaPanel(){if(AC)bgm('gacha');const draw=()=>show(`<div class="gbg gacha"><i></i><i></i><i></i></div><h2>캡슐 뽑기</h2>
 <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 <div class="row"><i class="tkt big"></i><div class="t">뽑기권<small>일반 48% · 희귀 28% · 유니크 13% · 영웅 7% · 전설 4%</small></div></div><div class="gbtns">${[1,10].map(n=>`<button class="b" id="gn${n}" ${(n===10?M.tk.n<1:M.tk.n<n)?'disabled':''}>${n===10?Math.max(1,Math.min(10,M.tk.n)):n}회</button>`).join('')}<button class="b yel" id="gnA" ${M.tk.n<2?'disabled':''}>모두 ${M.tk.n}회</button></div>
 <div class="row"><i class="tkt big g"></i><div class="t">고급 뽑기권<small>희귀 22% · 유니크 30% · 영웅 30% · 전설 15% · 신화 2.5% · 초월 0.5%</small></div></div><div class="gbtns">${[1,10].map(n=>`<button class="b sky" id="gg${n}" ${(n===10?M.tk.g<1:M.tk.g<n)?'disabled':''}>${n===10?Math.max(1,Math.min(10,M.tk.g)):n}회</button>`).join('')}<button class="b yel" id="ggA" ${M.tk.g<2?'disabled':''}>모두 ${M.tk.g}회</button></div>
 <label class="skipt"><input type="checkbox" id="gsk" ${M.gskip?'checked':''}> 캡슐 연출 건너뛰기</label>
 <p class="sm">뽑기권은 3라운드마다·보스를 잡을 때·히든 미션·간식 완성·상점에서 받아요. 이미 있는 유닛은 조각이 되어 강화에 써요. 전설 이상은 뽑기로 얻은 카드만 쓸 수 있어요. 신화·초월은 뽑은 뒤 판 위 조합으로도 불러낼 수 있어요!</p>
 <button class="b mint" id="x">닫기</button>`)||bind({x:()=>{hide();home()},gn1:()=>go('n',1),gn10:()=>go('n',10),gnA:()=>go('n',M.tk.n),gg1:()=>go('g',1),gg10:()=>go('g',10),ggA:()=>go('g',M.tk.g)});{const c=document.getElementById('gsk');if(c)c.onchange=()=>{M.gskip=c.checked;saveMeta()}}
 const go=(t,n)=>{const have=t==='n'?M.tk.n:M.tk.g;if(have<1)return;n=Math.min(n,have);if(t==='n')M.tk.n-=n;else M.tk.g-=n;const res=[];for(let i=0;i<n;i++)res.push(rollGacha(t));saveMeta();if(M.gskip){SFX.win();reveal(res)}else anim(res)};
 const anim=res=>{const best=Math.max(...res.map(r=>U[r.k].g)),bc=best>LEG?'#ff7ab0':GC[best];
  show(`<div class="capstage" style="--bc:${bc}"><div class="rays"></div><div class="cap roll" id="cap"><div class="ct" style="background:radial-gradient(circle at 35% 30%,#fff 0 8%,${bc} 45%,${bc} 100%)"></div><div class="cb"></div><div class="cr"></div></div><div class="spark" id="spk"></div></div><p class="sm" id="capt">두근두근…</p><button class="b gray" id="gskb" style="min-height:38px">건너뛰기 ▶▶</button>`);
  const cap=document.getElementById('cap'),stg=cap.parentNode,txt=document.getElementById('capt');SFX.drop();const TO=[];const st=(f,ms)=>TO.push(setTimeout(f,ms));const skip=()=>{TO.forEach(clearTimeout);reveal(res)};document.getElementById('gskb').onclick=skip;stg.onclick=skip;CLOSE=skip;
  st(()=>{cap.className='cap shake';txt.textContent='흔들흔들…';SFX.pop(2)},650);
  st(()=>{cap.className='cap glow';stg.classList.add('lit');txt.textContent=best>=LEG?'앗, 빛이 심상치 않아요!':best>=3?'반짝반짝!':'열린다!';best>=3?SFX.win():SFX.pop(5)},1450);
  st(()=>{cap.className='cap open';stg.classList.add('burst');const sp=document.getElementById('spk');for(let i=0;i<18;i++){const s=document.createElement('i');const a=i/18*Math.PI*2,d=90+Math.random()*60;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=i%3?bc:'#fff';sp.appendChild(s)}},2050);
  st(()=>reveal(res),2700)};
 const reveal=res=>{if(res.length>20){const grp={};res.forEach(r=>{const o=grp[r.k]||(grp[r.k]={k:r.k,n:0,isNew:false});o.n++;o.isNew=o.isNew||r.isNew});const L=Object.values(grp).sort((a,b)=>U[b.k].g-U[a.k].g);
   show(`<h2>${res.length}연 결과</h2><p class="sm">새 유닛 ${L.filter(o=>o.isNew).length}종 · 전설 이상 ${res.filter(r=>U[r.k].g>=LEG).length}장</p><div class="cgrid res">${L.map((o,i)=>`<div class="rv g${U[o.k].g}" style="animation-delay:${Math.min(i,20)*.04}s;--gc:${GC[U[o.k].g]}">${cardHTML(o.k,'resc')}${o.isNew?'<span class="new">NEW</span>':''}<span class="new sh" style="top:auto;bottom:-4px">×${o.n}</span></div>`).join('')}</div><button class="b" id="again">또 뽑기</button><button class="b mint" id="x">닫기</button>`);
   fillCards(L.map(o=>o.k),k=>cardPanel(k));bind({x:()=>{hide();home()},again:gachaPanel});return}
  show(`<h2>${res.length>1?res.length+'연 결과':'결과'}</h2><div class="cgrid res ${res.length===1?'one':''}">${res.map((r,i)=>`<div class="rv g${U[r.k].g}" style="animation-delay:${i*.08}s;--gc:${GC[U[r.k].g]}">${cardHTML(r.k,'resc')}${r.isNew?'<span class="new">NEW</span>':`<span class="new sh">조각+${SHARD_DUP[U[r.k].g]}</span>`}</div>`).join('')}</div><button class="b" id="again">또 뽑기</button><button class="b mint" id="x">닫기</button>`);
  fillCards(res.map(r=>r.k),k=>cardPanel(k));bind({x:()=>{hide();home()},again:gachaPanel})};
 draw()}

/* ---------- 상점 ---------- */
const SHOP=[{id:'free',n:'매일 무료 뽑기권 3장',d:'하루 한 번 · 보석 2개 덤',ic:'pd_04',cost:null,get:()=>{M.tk.n+=3;M.gem+=2;M.free=today()}},
 {id:'t1',n:'뽑기권 1장',d:'진주 80',ic:'pd_04',pearl:80,get:()=>M.tk.n++},{id:'t5',n:'뽑기권 12장',d:'진주 800 (2장 덤)',ic:'pd_04',pearl:800,get:()=>M.tk.n+=12},
 {id:'g1',n:'고급 뽑기권',d:'보석 12',ic:'pd_05',gem:12,get:()=>M.tk.g++},{id:'g5',n:'고급 뽑기권 5장',d:'보석 55',ic:'pd_05',gem:55,get:()=>M.tk.g+=5},{id:'pg',n:'보석 5개',d:'진주 400',ic:'u_ic2_drop',pearl:400,get:()=>M.gem+=5}];
function shopPanel(){if(AC)bgm('shop');const draw=()=>{show(`<div class="gbg shop"><i></i><i></i><i></i></div><h2>과일 가게</h2><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 ${SHOP.map(s=>{const free=s.id==='free',can=free?M.free!==today():(s.pearl?M.pearl>=s.pearl:M.gem>=s.gem);return`<div class="row">${s.ic==='pd_04'?'<i class="tkt big"></i>':s.ic==='pd_05'?'<i class="tkt big g"></i>':'<img class="ic" src="'+src(s.ic)+'" alt="">'}<div class="t">${s.n}<small>${s.d}</small></div><button class="b ${free?'yel':''}" id="s_${s.id}" ${can?'':'disabled'}>${free?(can?'받기':'내일 또'):'사기'}</button></div>`}).join('')}
 <p class="sm">진주는 판을 끝내면, 보석은 보스·맵 정복·히든 미션으로 받아요. 유닛 강화는 덱·카드에서!</p><button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()}};SHOP.forEach(s=>m['s_'+s.id]=()=>{if(s.id==='free'){if(M.free===today())return}else if(s.pearl){if(M.pearl<s.pearl)return;M.pearl-=s.pearl}else{if(M.gem<s.gem)return;M.gem-=s.gem}s.get();saveMeta();SFX.coin();draw()});bind(m)};draw()}


/* ---------- 간식 테마 ---------- */
function themePanel(){const draw=()=>{show(`<h2>간식 테마</h2><p class="sm">통에 떨어지는 간식 그림이 바뀌어요. 개방한 테마는 쓰지 않아도 보너스가 늘 켜져요</p><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 ${Object.keys(THEMES).map(id=>{const T=THEMES[id],own=(M.themes||[]).includes(id),use=M.theme===id;return`<div class="row" style="flex-direction:column;align-items:stretch;${use?'outline:3px solid #ff7aa2':''}"><div class="t">${T.n} ${use?'<small style="display:inline;color:#ff5c8a">사용 중</small>':''}<small>보너스: ${T.buff}</small></div>
  <div class="thstrip">${T.names.map((n,t)=>`<img src="${av(`a/th_${id}_${t}.webp`)}" alt="${n}" title="${n}">`).join('')}</div>
  <div style="text-align:right">${own?(use?'':`<button class="b sky" id="u_${id}">이걸로 바꾸기</button>`):`<button class="b yel" id="b_${id}" ${M.pearl<T.cost?'disabled':''}>개방 · 진주 ${fmt(T.cost)}</button>`}</div></div>`}).join('')}
 <button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()}};Object.keys(THEMES).forEach(id=>{m['u_'+id]=()=>{applyTheme(id);saveMeta();SFX.pop(4);draw()};m['b_'+id]=()=>{const T=THEMES[id];if(M.pearl<T.cost)return;M.pearl-=T.cost;M.themes.push(id);applyTheme(id);saveMeta();SFX.win();draw()}});bind(m)};draw()}
/* ---------- 간식 성장도 ---------- */
function fruitPanel(){paused=true;show(`<h2>간식 성장도</h2><p class="sm">같은 간식 둘이 닿으면 다음 간식! 위 세 단계는 만들 때마다 보상</p>
 <div class="fchart">${FD.map((f,t)=>`<div class="fc ${t>=8?'top':''} ${G&&G.made&&G.made[t]?'done':''}"><img src="${src('f'+t)}" alt=""><b>${f.n}</b><small>+${FCOIN[t]}코인</small></div>`).join('<i>›</i>')}</div>
 ${[8,9,10].map(t=>{const r=FRUIT_RW[t];return`<div class="row"><img class="ic" src="${src('f'+t)}" alt=""><div class="t">${FD[t].n} ${'★'.repeat(t-7)}<small>코인 +${r.coin} · ${GN[r.unit]} 소환 · 게이지 +${r.mana}${r.tk?' · 첫 완성 뽑기권 +'+r.tk:''}${r.gtk?' · 고급 +'+r.gtk:''}</small></div></div>`}).join('')}
 <p class="sm">마지막 간식 둘을 합치면 잭팟! 보스가 있으면 합친 간식이 보스에게 날아가요</p><button class="b mint" id="ok">계속</button>`);ov.firstChild.classList.add('cmp');bind({ok:resume})}
/* ---------- 도감 ---------- */
function codexPanel(tab){const draw=()=>{let body='';
 if(tab==='u')body=`<p class="sm">모은 카드 ${M.un.length}/${UD.length} · 전투력 ${fmt(totalPower())}</p>${lvAllN()?`<button class="b yel bounce" id="lvall">⬆ 모두 강화 (${lvAllN()}번 가능)</button>`:''}<div class="cgrid">${UD.filter(u=>!(u.g===HID&&!M.found.includes(u.id))).sort((a,b)=>a.g-b.g).map(u=>cardHTML(u.id)).join('')}${UD.filter(u=>u.g===HID&&!M.found.includes(u.id)).map(()=>`<div class="ucard lock"><b>???</b></div>`).join('')}</div>`;
 if(tab==='q')body=MISSIONS.map(ms=>{const f=(M.msFound||{})[ms.id];return`<div class="row"><img class="ic" src="${src(f?'u_ustar3':'u_ustar0')}" alt=""><div class="t">${f?ms.n:'???'}<small>${f?ms.h+' (달성!)':'힌트: '+ms.h}</small></div></div>`}).join('');
 if(tab==='r')body=RECIPES.map(r=>`<div class="row" style="flex-direction:column;align-items:stretch"><div class="recipe">${r.hid&&!M.found.includes(r.k)?'<span>???</span><b>+</b><span>???</span><b>+</b><span>???</span>':r.need.map(n=>`<span><i id="r_${r.k}_${n}"></i>${U[n].n}</span>`).join('<b>+</b>')}<b>=</b><span><i id="r_${r.k}"></i>${r.hid&&!M.found.includes(r.k)?'히든':U[r.k].n}</span></div><p class="sm" style="margin:2px 0">${r.hid&&!M.found.includes(r.k)?'재료는 비밀! 판 위에 모이면 조합창에 나타나요':U[r.k].d+' · 코인 '+r.c}</p></div>`).join('');
 if(tab==='m')body=`<div class="grid">${Object.keys(MT).map(k=>`<div class="card ${M.seenMon[k]?'':'lock'}"><span id="m_${k}"></span>${MT[k].n}<br><small style="color:#9a7480">${M.seenMon[k]?MT[k].d:'라운드 '+MT[k].u+'부터'}</small></div>`).join('')}</div>`;
 if(tab==='b')body=MAPS.map((mp,mi)=>`<p style="margin:8px 0 2px;font-weight:700">${mp.n}</p><div class="grid">${BOSS_MAP[mi].map((k,j)=>{const b=BOSS[k],seen=(M.seenBoss||{})[b.img],lord=j===BOSS_MAP[mi].length-1;return`<div class="card ${seen?'':'lock'}"><span id="m_${k}"></span>${lord?'👑 ':''}${b.n}<br><small style="color:#9a7480">${seen?{dash:'돌진',dive:'땅속 잠수',shell:'무적 방어',stun:'유닛 기절',web:'유닛 묶기'}[b.sk]:lord?'라운드 '+(mi*100+100):'라운드 '+(mi*100+10)+'~'}</small></div>`}).join('')}</div>`).join('');
 if(tab==='h'){const f=M.cbFound||{},col=colCombos(),ob=ownLvBonus();body=`<p class="sm"><b>보유 조합</b> · 조합 친구들을 가지고만 있으면 늘 효과가 켜져요<br>조합 친구들의 <b>평균 레벨</b>이 오를수록 효과도 커져요 (Lv1 20% → Lv2 30% → …)<br>판 위에 함께 올리면 효과 100%! · 처음 판에서 발견하면 보석 +5</p><div class="row qrow ready"><div class="t">📚 보유 강화 보너스 · 공격력 +${(ob*100).toFixed(1)}%<small>가진 카드 수와 레벨 합만큼 늘 올라요 (레벨 1 오를 때마다 +0.4%)</small></div></div>`+COMBOS.map(c=>{const have=cbHave(c),need=c.min||c.need.length,on=have.length>=need,r=cbRate(c),eff=Object.entries(c.b).map(([k,v])=>({gd:'공격력',gs:'공격속도',crit:'치명타',boss:'보스 피해',mana:'스킬 게이지',air:'비행 피해',slow:'적 느리게',coin:'처치 코인'}[k]||k)+' +'+(k==='coin'?(v*r).toFixed(1):(v*r*100).toFixed(1)+'%')).join(' · ');return`<div class="row ${on?'qrow ready':''}" style="flex-direction:column;align-items:stretch"><div class="t">${on?'✅':'⬜'} ${c.n}${f[c.id]?' 🔓':''} <small style="display:inline">${have.length}/${need}${c.min?' (아무나)':''}</small><small>${c.d}${on?` → 지금 <b style="color:#22a06b">${eff}</b> (평균 Lv${cbAvgLv(c).toFixed(1)})`:''}</small></div><div class="recipe">${c.need.map(k=>`<span style="${M.un.includes(k)?'':'opacity:.4'}"><i id="hc_${c.id}_${k}"></i>${U[k].n}</span>`).join('<b>+</b>')}</div></div>`}).join('')}
 if(tab==='s')body=Object.keys(TAGS).map(t=>`<div class="row"><img class="ic" src="${src(TAGS[t].ic)}" alt=""><div class="t">${TAGS[t].n}<small>${TAGS[t].th.map((n,i)=>n+'종: '+TAGS[t].d[i]).join(' / ')}</small></div></div>`).join('');
 show(`<h2>도감</h2><div class="tabs">${[['u','카드'],['h','보유 조합'],['r','조합법'],['q','미션'],['m','몬스터'],['b','보스'],['s','시너지']].map(([k,n])=>`<button id="t${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${body}<button class="b mint" id="x">닫기</button>`);
 if(tab==='u')fillCards(UD.filter(u=>!(u.g===HID&&!M.found.includes(u.id))).sort((a,b)=>a.g-b.g).map(u=>u.id),k=>cardPanel(k,'codex'));
 if(tab==='r')RECIPES.forEach(r=>{if(!(r.hid&&!M.found.includes(r.k))){r.need.forEach(n=>slot('r_'+r.k+'_'+n,ucv(n,23)));slot('r_'+r.k,ucv(r.k,23))}});
 if(tab==='m')Object.keys(MT).forEach(k=>slot('m_'+k,mcv(k,40)));
 if(tab==='b')Object.keys(BOSS).forEach(k=>slot('m_'+k,mcv(BOSS[k].img,40)));
 if(tab==='h')COMBOS.forEach(c=>c.need.forEach(k=>slot('hc_'+c.id+'_'+k,ucv(k,26))));bind({lvall:()=>lvAll(),x:()=>{hide();home()},tu:()=>{tab='u';draw()},tr:()=>{tab='r';draw()},tm:()=>{tab='m';draw()},tq:()=>{tab='q';draw()},th:()=>{tab='h';draw()},tb:()=>{tab='b';draw()},ts:()=>{tab='s';draw()}})};draw()}
function alertUnit(k){const u=U[k];show(`<span id="big"></span><h2 style="color:${GC[u.g]}">${u.n}</h2><p>${GN[u.g]} · ${TAGS[u.t].n} 계열</p><p class="sm">${u.d}</p><p class="sm">공격력 ${u.dmg} · 초당 ${u.rate}회 · 사거리 ${u.rng}${u.aa?' · 비행 정상 피해':''}</p><button class="b mint" id="x">닫기</button>`);slot('big',ucv(k,70));bind({x:()=>codexPanel('u')})}

/* ---------- 퀘스트 ---------- */
function questPanel(){questDay();const RW=r=>Object.entries(r).map(([k,v])=>({pearl:'진주',gem:'보석',shell:'조개'}[k]+' '+v)).join(' ');
 const items=()=>{const L=[];QUESTS.forEach(q=>{const p=Math.min(q.goal,M.q.p[q.k]||0);L.push({id:'q_'+q.id,n:q.n,sub:p+'/'+q.goal+' · 보상 '+RW(q.r),pct:p/q.goal,ok:p>=q.goal,got:!!M.q.c[q.id],grp:'오늘의 퀘스트',give:()=>{for(const k in q.r)M[k]+=q.r[k];M.q.c[q.id]=1;return RW(q.r)}})});
  ACH.forEach(a=>L.push({id:'a_'+a.r,n:'라운드 '+a.r+' 도달',sub:'보상 보석 '+a.gem,pct:Math.min(1,M.best/a.r),ok:M.best>=a.r,got:M.ach.includes(a.r),grp:'업적',give:()=>{M.gem+=a.gem;M.ach.push(a.r);return '보석 '+a.gem}}));
  const rank=o=>o.got?2:o.ok?0:1;return L.sort((a,b)=>rank(a)-rank(b)||b.pct-a.pct)};
 const draw=()=>{const L=items(),can=L.filter(o=>o.ok&&!o.got).length;
 show(`<h2>퀘스트</h2><p class="sm">매일 새로 바뀌어요 · 받을 수 있는 보상 <b style="color:#ff5c8a">${can}</b>개</p>${can>1?'<button class="b yel bounce" id="qall">모두 받기 ('+can+')</button>':''}
  <div class="qlist">${L.map(o=>`<div class="row qrow ${o.got?'done':o.ok?'ready':''}" id="r_${o.id}"><div class="t">${o.n} <small class="qg">${o.grp}</small><small>${o.sub}</small><span class="qbar"><i style="width:${Math.round(o.pct*100)}%"></i></span></div><button class="b ${o.got?'gray':'yel'}" id="${o.id}" ${!o.ok||o.got?'disabled':''}>${o.got?'완료':o.ok?'받기':Math.round(o.pct*100)+'%'}</button></div>`).join('')}</div>
  <button class="b mint" id="x">닫기</button>`);
  const m={x:()=>{hide();home()},qall:()=>{const g=items().filter(o=>o.ok&&!o.got);let i=0;g.forEach(o=>{const el=document.getElementById(o.id);const s=o.give();setTimeout(()=>popFx(el,'+'+s),i++*90)});saveMeta();SFX.win();setTimeout(draw,g.length*90+450)}};
  L.forEach(o=>{if(o.ok&&!o.got)m[o.id]=()=>{const el=document.getElementById(o.id);const s=o.give();saveMeta();SFX.coin();popFx(el,'+'+s);el.closest('.qrow').classList.add('claimed');setTimeout(draw,420)}});bind(m)};draw()}
function popFx(el,text){if(!el)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;const lay=document.createElement('div');lay.className='popfx';lay.style.left=x+'px';lay.style.top=y+'px';
 const C=['#ff7aa2','#ffd23f','#7ad7ff','#a35cff','#5fe3a1'];for(let i=0;i<14;i++){const s=document.createElement('i');const a=i/14*Math.PI*2+Math.random()*.4,d=40+Math.random()*40;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=C[i%5];if(i%3===0)s.className='st';lay.appendChild(s)}
 if(text){const b=document.createElement('b');b.textContent=text;lay.appendChild(b)}document.body.appendChild(lay);el.classList.add('boing');setTimeout(()=>lay.remove(),900);tone(880,.06,'sine',.06);setTimeout(()=>tone(1320,.08,'sine',.05),70)}

/* ---------- 미니게임: 짝맞추기 ---------- */
function miniPanel(){questDay();
 show(`<h2>미니게임</h2><p class="sm">보상은 하루 3번까지 · 오늘 ${M.mini.n}/3 (다 써도 연습은 가능)</p>
 <div class="row"><img class="ic" src="${src('d_sd_shell')}" alt=""><div class="t">조개 짝맞추기<small>같은 친구 둘을 찾아요</small></div><button class="b" id="m1">하기</button></div>
 <div class="row"><img class="ic" src="${src('f6')}" alt=""><div class="t">간식 테트리스<small>줄을 지울수록 조개·진주! 최고 ${M.tetBest||0}줄</small></div><button class="b yel" id="m2">하기</button></div>
 <button class="b mint" id="x">닫기</button>`);bind({x:()=>{hide();home()},m1:memoryGame,m2:tetrisGame})}
function memoryGame(){
 const pool=UD.filter(u=>UART.has(u.id)&&u.id[0]==='u').sort(()=>Math.random()-.5).slice(0,8).map(u=>u.id);const deck=[...pool,...pool].sort(()=>Math.random()-.5);
 let open=[],done=new Set(),moves=0,t0=performance.now(),lock=false;
 show(`<h2>조개 짝맞추기</h2><p class="sm">같은 친구 둘을 찾아요 · 오늘 ${M.mini.n}/3번</p><div class="mini">${deck.map((k,i)=>`<button id="g${i}"><span id="gv${i}"></span></button>`).join('')}</div><p class="sm" id="mm">뒤집은 횟수 0</p><button class="b gray" id="x">그만하기</button>`);
 deck.forEach((k,i)=>{slot('gv'+i,ucv(k,30));const b=document.getElementById('g'+i);b.onclick=()=>{au();if(lock||done.has(i)||open.includes(i))return;b.classList.add('up');open.push(i);SFX.drop();
  if(open.length===2){moves++;document.getElementById('mm').textContent='뒤집은 횟수 '+moves;const[a,c]=open;if(deck[a]===deck[c]){done.add(a);done.add(c);open=[];SFX.pop(3);
   if(done.size===16){const sec=(performance.now()-t0)/1000,rw=M.mini.n<3?Math.max(15,Math.round(60-moves*1.5-sec*.3)):0;M.shell+=rw;M.pearl+=rw;M.mini.n++;qadd('minis',1);saveMeta();SFX.win();
    setTimeout(()=>{show(`<h2>성공!</h2><p>${moves}번 만에 다 찾았어요</p><p>조개 +${rw} · 진주 +${rw}</p><button class="b mint" id="x">좋아요</button>`);bind({x:()=>{hide();home()}})},500)}}
   else{lock=true;setTimeout(()=>{document.getElementById('g'+a).classList.remove('up');document.getElementById('g'+c).classList.remove('up');open=[];lock=false},700)}}}});
 bind({x:()=>{hide();home()}})}


/* ---------- 간식 테트리스 (표준 조작: ←→ 이동, ↓ 소프트, ↑/X 시계, Z 반시계, Space 하드, C/Shift 홀드) ---------- */
function tetrisGame(){const CW2=10,RH=20,SZ=19,DP=Math.min(3,devicePixelRatio||1);const bd=Array.from({length:RH},()=>Array(CW2).fill(-1));
 const SH=[[[0,1],[1,1],[2,1],[3,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]]];
 const COL=['#5ec8ff','#ffd23f','#c48cff','#4a7dff','#ffa94d','#5fe39a','#ff6b8a'],FR=[2,3,5,1,3,1,0];
 let bag=[],q=[],cur,hold=-1,held=false,lines=0,score=0,lvl=1,over=false,dropT=0,lockT=0,last=performance.now();
 const nextT=()=>{if(!bag.length)bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);return bag.pop()};for(let i=0;i<3;i++)q.push(nextT());
 const spd=()=>Math.max(.06,.85*Math.pow(.86,lvl-1));
 show(`<h2>간식 테트리스</h2><div class="tet"><div class="tside"><b>홀드</b><canvas id="th"></canvas><b style="margin-top:8px">레벨</b><span id="tlv">1</span><b>줄</b><span id="tln">0</span></div>
 <canvas id="tc"></canvas><div class="tside"><b>다음</b><canvas id="tn"></canvas><b style="margin-top:8px">점수</b><span id="tsc">0</span></div></div>
 <div class="tpad"><button class="b gray" id="tz">⟲</button><button class="b gray" id="tl">◀</button><button class="b" id="td">▼</button><button class="b gray" id="tR">▶</button><button class="b sky" id="tr2">⟳</button></div>
 <div class="tpad"><button class="b gray" id="th2">홀드</button><button class="b yel" id="tD" style="flex:1">하드 드롭 ⤓</button><button class="b mint" id="x">그만</button></div>
 <p class="sm">톡 회전 · 끌어서 이동 · 아래로 휙 바로 내리기 · 위로 휙 홀드</p>`);
 const mk=(id,w,h)=>{const c=document.getElementById(id);c.width=w*DP;c.height=h*DP;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(DP,DP);g.imageSmoothingQuality='high';return g};
 const g=mk('tc',CW2*SZ,RH*SZ),gh=mk('th',58,46),gn=mk('tn',58,130);
 const blk=(G2,x,y,t,s,a)=>{G2.globalAlpha=a||1;G2.fillStyle=COL[t];G2.beginPath();G2.roundRect(x+1,y+1,s-2,s-2,s*.28);G2.fill();
  G2.fillStyle='rgba(255,255,255,.5)';G2.beginPath();G2.roundRect(x+s*.18,y+s*.12,s*.64,s*.26,s*.13);G2.fill();G2.fillStyle='rgba(0,0,0,.12)';G2.fillRect(x+2,y+s-4,s-4,2);
  const im=IM['f'+FR[t]];if(im&&im.width&&a!==.22)G2.drawImage(im,x+s*.2,y+s*.22,s*.6,s*.6);G2.globalAlpha=1};
 const mini=(G2,t,ox,oy)=>{if(t<0)return;const s=12;SH[t].forEach(([a,b])=>blk(G2,ox+a*s,oy+b*s,t,s))};
 const side=()=>{gh.clearRect(0,0,58,46);mini(gh,hold,5,8);gn.clearRect(0,0,58,130);q.forEach((t,i)=>mini(gn,t,5,6+i*42));
  document.getElementById('tlv').textContent=lvl;document.getElementById('tln').textContent=lines;document.getElementById('tsc').textContent=score};
 const hit=(c,x,y)=>c.some(([a,b])=>{const X=a+x,Y=b+y;return X<0||X>=CW2||Y>=RH||(Y>=0&&bd[Y][X]>=0)});
 const spawn=t=>{cur={t,c:SH[t].map(p=>p.slice()),x:3,y:-1};held=false;if(hit(cur.c,cur.x,cur.y+1)){end();return}side()};
 const next=()=>{q.push(nextT());spawn(q.shift())};
 const rot=dir=>{if(cur.t===1)return;const n=cur.t===0?3:2;const c=cur.c.map(([a,b])=>dir>0?[n-b,a]:[b,n-a]);for(const k of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0]])if(!hit(c,cur.x+k[0],cur.y+k[1])){cur.c=c;cur.x+=k[0];cur.y+=k[1];lockT=0;SFX.drop();return}};
 const mv=d=>{if(!hit(cur.c,cur.x+d,cur.y)){cur.x+=d;lockT=0}};
 const lock=()=>{cur.c.forEach(([a,b])=>{if(b+cur.y>=0)bd[b+cur.y][a+cur.x]=cur.t});let n=0;for(let y=RH-1;y>=0;y--){if(bd[y].every(v=>v>=0)){bd.splice(y,1);bd.unshift(Array(CW2).fill(-1));n++;y++}}
  if(n){lines+=n;score+=[0,100,300,500,800][n]*lvl;lvl=1+Math.floor(lines/10);SFX.pop(3+n*2)}else SFX.drop();next()};
 const soft=()=>{if(!hit(cur.c,cur.x,cur.y+1)){cur.y++;score++;return true}return false};
 const hard=()=>{let d=0;while(!hit(cur.c,cur.x,cur.y+1)){cur.y++;d++}score+=d*2;lock()};
 const doHold=()=>{if(held)return;const t=cur.t;if(hold<0){hold=t;next()}else{const h2=hold;hold=t;spawn(h2)}held=true;side()};
 const draw=()=>{g.clearRect(0,0,CW2*SZ,RH*SZ);g.fillStyle='rgba(255,180,200,.12)';for(let x=1;x<CW2;x++)g.fillRect(x*SZ,0,1,RH*SZ);
  for(let y=0;y<RH;y++)for(let x=0;x<CW2;x++)if(bd[y][x]>=0)blk(g,x*SZ,y*SZ,bd[y][x],SZ);
  if(cur){let gy=cur.y;while(!hit(cur.c,cur.x,gy+1))gy++;cur.c.forEach(([a,b])=>{if(b+gy>=0)blk(g,(a+cur.x)*SZ,(b+gy)*SZ,cur.t,SZ,.22)});cur.c.forEach(([a,b])=>{if(b+cur.y>=0)blk(g,(a+cur.x)*SZ,(b+cur.y)*SZ,cur.t,SZ)})}};
 const loop=t=>{if(over||!document.getElementById('tc'))return;const dt=Math.min(.1,(t-last)/1000);last=t;
  if(hit(cur.c,cur.x,cur.y+1)){lockT+=dt;if(lockT>.5){lockT=0;lock()}}else{dropT+=dt;if(dropT>spd()){dropT=0;cur.y++}}
  draw();side();requestAnimationFrame(loop)};
 const key=e=>{if(over||!document.getElementById('tc'))return;const k=e.key;
  if(k==='ArrowLeft')mv(-1);else if(k==='ArrowRight')mv(1);else if(k==='ArrowDown')soft();else if(k==='ArrowUp'||k==='x'||k==='X')rot(1);else if(k==='z'||k==='Z'||k==='Control')rot(-1);
  else if(k===' ')hard();else if(k==='c'||k==='C'||k==='Shift')doHold();else return;e.preventDefault();draw()};
 addEventListener('keydown',key);
 const rep=(id,fn)=>{const b=document.getElementById(id);let t1,t2;const stop=()=>{clearTimeout(t1);clearInterval(t2)};
  b.onpointerdown=e=>{e.preventDefault();au();fn();draw();t1=setTimeout(()=>{t2=setInterval(()=>{if(over)return stop();fn();draw()},55)},170)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop};
 rep('tl',()=>mv(-1));rep('tR',()=>mv(1));rep('td',()=>soft());
 // 터치 제스처: 아무 데나 톡=회전, 좌우로 끌기=칸 이동, 아래로 끌기=빨리 내리기, 아래로 휙=바로 내리기, 위로 휙=홀드
 {const pn=ov.firstChild;let sx=0,sy=0,lx=0,ly=0,t0=0,on=false,mvd=false,drop=false;
  pn.addEventListener('pointerdown',e=>{if(over||e.target.closest('button'))return;on=true;mvd=false;drop=false;sx=lx=e.clientX;sy=ly=e.clientY;t0=performance.now();e.preventDefault()});
  pn.addEventListener('pointermove',e=>{if(!on||over)return;const dx=e.clientX-lx,dy=e.clientY-ly,cell=22;
   if(Math.abs(e.clientX-sx)>Math.abs(e.clientY-sy)){while(e.clientX-lx>cell){mv(1);lx+=cell;mvd=true}while(lx-e.clientX>cell){mv(-1);lx-=cell;mvd=true}}
   else{while(e.clientY-ly>cell){soft();ly+=cell;mvd=true}}draw()});
  const up=e=>{if(!on||over)return;on=false;const dt=performance.now()-t0,dy=e.clientY-sy,dx=e.clientX-sx,v=dy/Math.max(1,dt);
   if(dy>60&&v>.9&&Math.abs(dy)>Math.abs(dx)){hard()}else if(dy<-60&&Math.abs(dy)>Math.abs(dx)*1.3){doHold()}else if(!mvd&&Math.hypot(dx,dy)<14){rot(1)}draw()};
  pn.addEventListener('pointerup',up);pn.addEventListener('pointercancel',()=>{on=false})}
 const end=()=>{over=true;removeEventListener('keydown',key);const rw=M.mini.n<3?Math.min(80,lines*3+Math.floor(score/300)):0;M.shell+=rw;M.pearl+=rw;if(lines>(M.tetBest||0))M.tetBest=lines;M.mini.n++;qadd('minis',1);saveMeta();SFX.win();
  setTimeout(()=>{show(`<h2>끝!</h2><p>${lines}줄 · ${score}점 · 레벨 ${lvl}</p><p>${rw?'조개 +'+rw+' · 진주 +'+rw:'오늘 보상은 다 받았어요 (연습 모드)'}</p><button class="b yel" id="again">한 판 더</button><button class="b mint" id="x">닫기</button>`);bind({again:tetrisGame,x:()=>{hide();home()}})},400)};
 bind({x:()=>{over=true;removeEventListener('keydown',key);hide();home()},tz:()=>{rot(-1);draw()},tr2:()=>{rot(1);draw()},tD:()=>{hard();draw()},th2:()=>{doHold();draw()}});
 next();requestAnimationFrame(loop)}
/* ---------- 꾸미기 ---------- */
function decoPanel(){const draw=()=>{show(`<h2>기지 꾸미기</h2><p class="sm">꾸미기 소품은 홈에 놓이고, 하나하나 작은 영구 효과가 있어요</p><div style="display:flex;justify-content:center">${curHTML().split('</div>')[2]}</div></div>
 ${DECO.map(d=>{const own=M.deco.includes(d.id);return`<div class="row"><img class="ic" src="${src(d.img)}" alt=""><div class="t">${d.n}<small>${d.d}</small></div><button class="b ${own?'gray':'yel'}" id="d_${d.id}" ${own||M.shell<d.c?'disabled':''}>${own?'보유':'조개 '+d.c}</button></div>`}).join('')}<button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()}};DECO.forEach(d=>m['d_'+d.id]=()=>{if(M.shell<d.c)return;M.shell-=d.c;M.deco.push(d.id);saveMeta();SFX.win();draw()});bind(m)};draw()}

/* ---------- 전투 중 창 ---------- */
function unitInfo(i){const c=G.cells[i];if(!c)return;const u=U[c.k];paused=true;const same=G.cells.filter(o=>o&&o.k===c.k).length;
 show(`<span id="big"></span><h2 style="color:${GC[u.g]}">${u.n}</h2><div class="chips"><span style="background:${GC[u.g]}">${GN[u.g]}</span><span>${RC_N[u.rc]}</span><span>${ROLE_N[u.role]}</span><span>${TAGS[u.t].n}</span><span>Lv${ulv(c.k)}</span></div>
 <p class="sm">공격력 ${fmt(unitDmg(i))} · 초당 ${unitRate(i).toFixed(2)}회 · 같은 유닛 ${same}마리${u.hasMana?' · 게이지 '+Math.round(c.mana)+'%':''}</p>
 <div class="sks">${u.sks.map(skLine).join('')}</div>
 <p class="sm">${u.g<LEG?'같은 유닛끼리 끌어서 겹치면 합성 ('+(u.g===LEG-1?'성공 50%':'성공 100%')+')':'조합 재료로 쓰여요'}</p>
 <button class="b gray" id="sell">팔기 +${sellVal(u.g)}</button><button class="b mint" id="ok">닫기</button>`);slot('big',ucv(c.k,60));
 bind({sell:()=>{const sb=document.getElementById('sell');if(u.g>=3&&sb&&!sb.dataset.ok){sb.dataset.ok=1;sb.textContent='정말 팔까요? 한 번 더';sb.className='b';return}G.cells[i]=null;G.coins+=sellVal(u.g);SFX.coin();hide();paused=false},ok:()=>{hide();paused=false}})}
function upgPanel(){paused=true;const names=['일반·희귀','유니크·영웅','전설 이상'];const draw=()=>{
 show(`<h2>강화</h2><p class="sm">이번 판 동안 등급 묶음 공격력 ×1.1씩 (곱연산) · 코인 ${fmt(G.coins)}</p>${names.map((n,i)=>`<div class="row"><div class="t">${n} <b>Lv.${G.upg[i]}</b><small>공격력 ×${fmt(Math.pow(1.1,G.upg[i])*100)/100>=100?fmt(Math.pow(1.1,G.upg[i])):Math.pow(1.1,G.upg[i]).toFixed(2)}</small></div><button class="b" id="u${i}" ${G.coins<upgCost(i)?'disabled':''}>${fmt(upgCost(i))}</button></div>`).join('')}<button class="b mint" id="ok">닫기</button>`);
 bind({u0:()=>buy(0),u1:()=>buy(1),u2:()=>buy(2),ok:()=>{hide();paused=false}})};const buy=i=>{if(G.coins<upgCost(i))return;G.coins-=upgCost(i);G.upg[i]++;SFX.coin();draw()};draw()}
function recipePanel(){paused=true;const draw=()=>{const vis=RECIPES.filter(r=>!r.hid||M.found.includes(r.k)||canCraft(Object.assign({},r,{c:0})));
 show(`<h2>조합</h2><p class="sm">재료가 판 위에 모두 있으면 만들 수 있어요 · 코인 ${fmt(G.coins)}</p>${vis.map((r,ri)=>{const ok=!!canCraft(r)&&recipeOK(r),secret=r.hid&&!M.found.includes(r.k);
  return`<div class="row" style="flex-direction:column;align-items:stretch"><div class="recipe">${r.need.map(n=>`<span class="${G.cells.some(c=>c&&c.k===n)?'ok':''}"><i id="r${ri}_${n}"></i>${U[n].n}</span>`).join('<b>+</b>')}<b>=</b><span class="${ok?'ok':''}"><i id="r${ri}"></i>${secret?'???':U[r.k].n}</span></div>
  <p class="sm" style="margin:2px 0 4px">${secret?'무언가 일어날 것 같아요…':U[r.k].d}${!recipeOK(r)?' (뽑기로 이 카드를 얻어야 만들 수 있어요)':''}</p><button class="b yel" id="c${ri}" ${ok?'':'disabled'}>${secret?'비밀 조합 시도':'만들기'} · 코인 ${r.c}</button></div>`}).join('')}<button class="b mint" id="ok">닫기</button>`);
 vis.forEach((r,ri)=>{r.need.forEach(n=>slot('r'+ri+'_'+n,ucv(n,23)));if(!(r.hid&&!M.found.includes(r.k)))slot('r'+ri,ucv(r.k,23))});
 const m={ok:()=>{hide();paused=false}};vis.forEach((r,ri)=>m['c'+ri]=()=>{craft(r);hide();paused=false});bind(m)};draw()}
function synPanel(){paused=true;calcBuffs();const ids=new Set(G.cells.filter(c=>c).map(c=>c.k));const B=G.B,pc=v=>'+'+Math.round(v*100)+'%';const buffs=[['주인공 강화',`공격력 ${pc(hval('atk'))} · 공속 ${pc(hval('spd'))} · 치명 ${pc(hval('crit'))}`],['전체 공격력',pc(B.gd||0)],['전체 공격속도',pc(B.gs||0)],['치명타 확률',pc(B.crit||0)],['보스 추가 피해',pc(B.boss||0)],['둔화',pc(B.slow||0)],['진행 중 버프',[G.buffT>0?'응원 '+Math.ceil(G.buffT)+'초':'',G.hbuffT>0?'주인공 기술 '+Math.ceil(G.hbuffT)+'초':'',G.goldT>0?'황금 비 '+Math.ceil(G.goldT)+'초':''].filter(x=>x).join(' · ')||'없음']];show(`<h2>⚔ 전투력 ${fmt(battlePower())}</h2><div class="bfl">${buffs.map(b=>`<div><span>${b[0]}</span><b>${b[1]}</b></div>`).join('')}</div><h2 style="font-size:20px;margin-top:10px">시너지</h2><p class="sm" style="margin-top:0"><b>유닛 조합표</b> · 판 위에 모이면 발동</p>${COMBOS.map(c=>{const n=c.need.filter(k=>ids.has(k)).length,on=n>=(c.min||c.need.length);return`<div class="row" style="${on?'outline:3px solid #ffd23f':''}"><div class="t">${on?'✅ ':''}${c.n} <small>${c.need.map(k=>`<span style="${ids.has(k)?'color:#22a06b':''}">${U[k].n}</span>`).join(' + ')} · ${c.d}</small></div></div>`}).join('')}<p class="sm"><b>계열 시너지</b></p><p class="sm">판 위의 서로 다른 유닛 수로 발동해요</p>${Object.keys(TAGS).map(t=>{const s=G.B.syn[t],T2=TAGS[t];return`<div class="row" style="${s.l?'outline:3px solid '+T2.c:''}"><img class="ic" src="${src(T2.ic)}" alt=""><div class="t">${T2.n} ${s.n}종 ${s.l?'· 단계 '+s.l:''}<small>${T2.th.map((n,i)=>`<span style="${s.l>i?'color:'+T2.c:''}">${n}종 ${T2.d[i]}</span>`).join(' / ')}</small></div></div>`}).join('')}<button class="b mint" id="ok">닫기</button>`);bind({ok:()=>{hide();paused=false}})}
function pausePanel(){paused=true;saveRun();saveMeta();
 show(`<h2>잠깐 멈췄어요</h2><p>라운드 ${G.r} · 처치 ${fmt(G.kills)}<br><span class="sm">화면을 벗어나도 여기서 그대로 기다려요</span></p><button class="b mint" id="go" style="font-size:22px;padding:14px 40px">▶ 계속하기</button><br><button class="b gray" id="how">방법</button><button class="b gray" id="snd">🔊 소리·화면</button><br><button class="b" id="gohome">홈으로 (저장됨)</button><button class="b gray" id="quit">포기하고 정산</button>`);
 bind({go:resume,how:()=>{howPanel()},snd:()=>sndPanel(pausePanel),gohome:()=>{saveRun();saveMeta();home()},quit:()=>endRun(false)})}
function endRun(win){if(state!=='play')return;
 if(G.mode==='tower'){state='over';paused=true;const f=G.st.floors||0,pearl=f*20;M.pearl+=pearl;saveMeta();SFX.boom();
  show(`<h2>보스 탑 ${f}층까지!</h2><p>최고 기록 ${M.towerBest||0}층</p><div class="row"><i class="tkt big"></i><div class="t">뽑기권 +${G.st.tk}${G.st.gtk?' · 고급 +'+G.st.gtk:''}${G.st.gems?' · 보석 +'+G.st.gems:''}<small>진주 +${pearl}</small></div></div><p class="sm">덱을 바꾸거나 카드를 강화해서 더 높이!</p><button class="b" id="h">홈으로</button>`);bind({h:home});return}
 state='over';paused=true;store.del(KR());
 const cl=Math.max(0,G.r-(G.boss?1:0)-G.startR+1),pearl=Math.round((cl*6+Math.pow(cl,1.25))*(1+decoV('pearl')));
 const newMaps=Math.floor((G.r-(G.boss?1:0))/100);if(newMaps>M.maps)M.maps=Math.min(10,newMaps);
 M.pearl+=pearl;M.gem+=G.st.gems;M.best=Math.max(M.best,G.r);M.runs++;{const L=LIFE();L.kills+=G.kills||0;L.merges+=G.st.merges||0}qadd('runs',1);qadd('merges',G.st.merges);qadd('summons',G.st.summons);qadd('bosses',G.st.bosses);saveMeta();
 win?SFX.vic():SFX.boom();
 show(`<span id="big"></span><h2>${win?'1000라운드 정복!':G&&G.dailyWin?'오늘의 도전 성공!':'서리꾼에게 간식을 뺏겼어요'}</h2><p>라운드 <b>${G.r}</b> · 처치 <b>${fmt(G.kills)}</b></p>${G.st.eq?`<p class="sm">🛡️ 장비 ${G.st.eq}개 획득 · 최고 <b style="color:${GC[G.st.eqBest]}">${GN[G.st.eqBest]}</b> (주인공 › 장비)</p>`:''}${G.daily?(G.dailyWin?`<div class="row" style="background:#fff3f8"><div class="t">🌟 오늘의 도전 성공!<small>${G.dailyFirst?'진주 +300 · 보석 +5 · 뽑기권 +2'+(G.dailyPet?' · '+G.dailyPet:''):'오늘 보상은 이미 받았어요 (내일 새 도전!)'}</small></div></div>`:`<p class="sm">오늘의 도전: 30라운드까지 버티면 성공이에요</p>`):''}
 <div class="row"><img class="ic" src="${src('u_rw_coin')}" alt=""><div class="t">진주 +${fmt(pearl)}<small>깬 라운드 ${cl}</small></div></div>${G.st.gems?`<div class="row"><img class="ic" src="${src('u_ic2_drop')}" alt=""><div class="t">보석 +${G.st.gems}</div></div>`:''}
 ${G.st.tk||G.st.gtk?`<div class="row"><i class="tkt big"></i><div class="t">뽑기권 +${G.st.tk}${G.st.gtk?' · 고급 +'+G.st.gtk:''}<small>홈의 뽑기에서 새 유닛을!</small></div></div>`:''}<p class="sm">뽑기로 유닛을 모으고, 카드에서 강화·덱을 바꿔 다시 도전해요</p><button class="b" id="h">홈으로</button>`);slot('big',ucv(U[M.deck[4][0]]?M.deck[4][0]:'u32',50));bind({h:home})}

function eventGift(fromMail,quiet){const pick=g=>UD.filter(u=>u.g===g&&!M.un.includes(u.id)).sort(()=>Math.random()-.5).slice(0,2).map(u=>u.id);const got=[...pick(LEG),...pick(3)];
 if(quiet){got.forEach(k=>{M.un.push(k);const gg=U[k].g;M.deck[gg]=M.deck[gg].filter(x=>M.un.includes(x));if(M.deck[gg].length>=DECK_SLOTS[gg])M.deck[gg].shift();M.deck[gg].push(k)});return}
 got.forEach(k=>{M.un.push(k);const gg=U[k].g;M.deck[gg]=M.deck[gg].filter(x=>M.un.includes(x));if(M.deck[gg].length>=DECK_SLOTS[gg])M.deck[gg].shift();M.deck[gg].push(k)});M.evt1=1;saveMeta();SFX.win();
 show(`<div class="gbg gacha"><i></i><i></i><i></i></div><h2>오픈 기념 이벤트!</h2><p>전설 2마리 + 영웅 2마리를 선물로 드려요<br><span class="sm">덱에 바로 넣어 두었어요 · 영웅 이상은 뽑기로 얻은 카드만 쓸 수 있어요</span></p><div class="cgrid" style="grid-template-columns:repeat(2,110px);justify-content:center">${got.map(k=>cardHTML(k,'','e')).join('')}</div><button class="b yel" id="x">고마워요!</button>`);
 fillCards(got,k=>cardPanel(k),'e');bind({x:()=>{fromMail?mailPanel():(hide(),home())}})}
function afterLogin(){const rr0=store.get(KR());M.mail=M.mail||[];if(!M.evt1){M.evt1=1;M.mail.push({id:'evt1',t:'오픈 기념 이벤트 선물',d:'전설 2마리 + 영웅 2마리',k:'evt'});saveMeta();home();toast2('선물함에 선물이 도착했어요!')}
 if(M.lastDay!==today()){M.lastDay=today();M.mail.push({id:'d'+today(),t:'오늘의 출석 선물',d:'뽑기권 2장 · 진주 50',k:'daily'});saveMeta();home()}
 if(rr0&&rr0.r)contPrompt(rr0);else if(!M.seenHow){M.seenHow=1;saveMeta();setTimeout(()=>{if(state==='home'&&!ov.classList.contains('on'))howPanel()},700)}}
function toast2(s){const e=document.createElement('div');e.className='htoast';e.textContent=s;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function mailPanel(){M.mail=M.mail||[];const draw=()=>{show(`<h2>선물함</h2>${M.mail.length?M.mail.map((m,i)=>`<div class="row"><img class="ic" src="${src('ic_m_mail')}" alt=""><div class="t">${m.t}<small>${m.d}</small></div><button class="b yel" id="m${i}">받기</button></div>`).join(''):'<p class="sm">받을 선물이 없어요</p>'}${M.mail.length>1?'<button class="b" id="all">모두 받기</button>':''}<button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()},all:()=>{M.mail.forEach((_,i)=>setTimeout(()=>popFx(document.getElementById('m'+i),'+'),i*80));setTimeout(()=>{while(M.mail.length)take(0,true);saveMeta();SFX.win();draw()},M.mail.length*80+300)}};M.mail.forEach((_,i)=>m['m'+i]=()=>{popFx(document.getElementById('m'+i),'받았어요!');setTimeout(()=>take(i),250)});bind(m)};
 const take=(i,quiet)=>{const ml=M.mail.splice(i,1)[0];if(!ml)return;if(ml.k==='evt'){saveMeta();if(!quiet){eventGift(true);return}else eventGift(true,true)}else if(ml.k==='daily'){M.tk.n+=2;M.pearl+=50;saveMeta();if(!quiet){SFX.coin();draw()}}};draw()}
function profPick(){show(`<h2>누가 할까요?</h2><p class="sm">사람마다 따로 저장돼요 (이 폰 기준)</p><div class="profs">${PROFS.map(p=>`<button class="prof ${p===PROF?'on':''}" id="p_${p}"><span>${p==='주형'?'🐻':'🐰'}</span>${p}</button>`).join('')}</div>`);
 const m={};PROFS.forEach(p=>m['p_'+p]=()=>{if(p===PROF){hide();home();afterLogin()}else{store.set('fd_prof',p);location.reload()}});bind(m)}
function contPrompt(run){show(`<h2>하던 판이 있어요</h2><p>라운드 <b>${run.r}</b> · ${MAPS[mapOf(run.r)].n}</p><button class="b mint" id="y" style="font-size:22px;padding:14px 40px">▶ 이어하기</button><br><button class="b gray" id="n">나중에</button>`);bind({y:()=>{loadRun(store.get(KR()));play();paused=false},n:home})}
function resume(){hide();paused=false}
/* ---------- 시작 ---------- */
addEventListener('resize',()=>{fit();if(state==='home')home()});
fit();
applyTheme(M.theme||'fruit');loadAll(p=>{const e=document.getElementById('lp');if(e)e.textContent=Math.round(p*100);const b=document.getElementById('lb');if(b)b.style.width=Math.round(p*100)+'%'}).then(()=>{document.getElementById('load').remove();questDay();home();requestAnimationFrame(loop);profPick()});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
window.__G=()=>G;window.__D={step(n,dt){for(let i=0;i<n&&state==='play';i++)update(dt||1/30)},summon,mergeAt,craft,canCraft,RECIPES,U,dropFruit,upgCost,st:()=>state,newRun,play,M:()=>M};

function sndPanel(back){const v=x=>Math.round((x==null?1:x)*100);
 show(`<h2>소리</h2><div class="row"><div class="t">배경음악 <b id="vbn">${v(M.vb)}</b></div><input type="range" id="vb" min="0" max="100" value="${v(M.vb)}" style="width:55%"></div>
 <div class="row"><div class="t">효과음 <b id="vsn">${v(M.vs)}</b></div><input type="range" id="vs" min="0" max="100" value="${v(M.vs)}" style="width:55%"></div>
 <button class="b ${M.mute?'':'gray'}" id="mu">${M.mute?'소리 켜기':'모두 끄기'}</button><h2 style="margin-top:10px">화면</h2><div class="row"><div class="t">이펙트 줄이기 (가벼운 모드)<small>번쩍임·흔들림·반짝이·컷인을 끄고 화질을 조금 낮춰요 · 폰이 느릴 때 추천</small></div><button class="b ${M.lowfx?'yel':'gray'}" id="lfx" style="min-width:70px">${M.lowfx?'켜짐':'꺼짐'}</button></div><button class="b mint" id="x">닫기</button>`);
 const on=(id,k)=>{const e=document.getElementById(id);e.oninput=()=>{M[k]=e.value/100;document.getElementById(id+'n').textContent=e.value;if(M.mute){M.mute=false}bgmMute();if(k==='vs')SFX.coin()};e.onchange=saveMeta};on('vb','vb');on('vs','vs');
 bind({lfx:()=>{M.lowfx=!M.lowfx;saveMeta();if(typeof fit==='function')fit();sndPanel(back)},mu:()=>{M.mute=!M.mute;saveMeta();bgmMute();sndPanel(back)},x:()=>{saveMeta();back()}})}

function lvAllPlan(){const lv={...M.lv},sh={...M.sh};let pearl=M.pearl,n=0;const L=(k)=>lv[k]||1;
 for(let guard=0;guard<500;guard++){let best=null,bc=1e18;for(const k of M.un){if(!U[k])continue;const need=2+L(k)*2,cost=0;if((sh[k]||0)>=need&&pearl>=cost&&cost<bc){bc=cost;best=[k,need,cost]}}
  if(!best)break;const[k,need,cost]=best;sh[k]-=need;pearl-=cost;lv[k]=L(k)+1;n++}return{lv,sh,pearl,n}}
function lvAllN(){return lvAllPlan().n}
function lvAll(after){const p0=totalPower(),pl=lvAllPlan();if(!pl.n)return;const ups=Object.keys(pl.lv).filter(k=>(pl.lv[k]||1)!==(M.lv[k]||1));M.lv=pl.lv;M.sh=pl.sh;M.pearl=pl.pearl;saveMeta();SFX.win();
 show(`<h2>모두 강화 완료!</h2><p class="pow big">⚔️ ${fmt(p0)} → <b>${fmt(totalPower())}</b></p><div class="cgrid res">${ups.map((k,i)=>`<div class="rv g${U[k].g}" style="animation-delay:${Math.min(i,20)*.05}s;--gc:${GC[U[k].g]}">${cardHTML(k,'resc')}<span class="new">Lv${M.lv[k]}</span></div>`).join('')}</div><button class="b mint" id="x">좋아요</button>`);
 fillCards(ups,k=>cardPanel(k));bind({x:after||(()=>codexPanel('u'))})}
function powPanel(){const own=M.un.filter(k=>U[k]).sort((a,b)=>cardPower(b)-cardPower(a)),cb=colCombos();
 show(`<h2>전투력</h2><p class="pow big">⚔️ <b>${fmt(totalPower())}</b></p><p class="sm">가진 카드를 강화하기만 해도, 보유 조합을 모아도 늘 올라요. 메인화면 사냥터·보스 탑·게임 모두에 적용돼요</p>
 ${lvAllN()?`<button class="b yel bounce" id="lvall">⬆ 모두 강화 (${lvAllN()}번 가능)</button>`:''}
 <div class="row"><div class="t">보유 카드 ${own.length}장<small>가장 센 카드: ${own.slice(0,3).map(k=>U[k].n+' '+fmt(cardPower(k))).join(' · ')}</small></div></div>
 <div class="row"><div class="t">보유 강화 보너스 · 공격력 +${(ownLvBonus()*100).toFixed(1)}%<small>카드 레벨 합이 오를수록 커져요</small></div></div><div class="row"><div class="t">보유 조합 ${cb.length}/${COMBOS.length}개 켜짐<small>${cb.length?cb.map(c=>c.n+' (Lv'+cbAvgLv(c).toFixed(1)+')').join(' · '):'도감 › 보유 조합에서 확인해요'}</small></div></div>
 <button class="b" id="hc">보유 조합 보기</button><button class="b mint" id="x">닫기</button>`);bind({x:home,hc:()=>codexPanel('h'),lvall:()=>lvAll(powPanel)})}

const PSK_MAX=10;const pskCost=L=>Math.round(400*Math.pow(1.75,L-1));
function pskPanel(){M.pskLv=M.pskLv||{};const cur=myPS().id;
 show(`<h2>내 스킬</h2><p class="sm">하나만 골라 들고 가요. 기력이 차면 통 왼쪽 위 버튼으로 써요<br>진주로 강화하면 위력이 세지고 쿨타임이 줄어요 · 진주 <b>${fmt(M.pearl)}</b></p>
 <div class="pskl">${PSK.map(s=>{const L=psLv(s.id),eq=s.id===cur,mx=L>=PSK_MAX,c=pskCost(L);return`<div class="pskc ${eq?'eq':''}" style="--pc:${s.c}">
  <div class="qi">${s.ic}</div><div class="qt"><b>${s.n}</b> <span class="ptag">${s.tag}</span> <span class="plv">Lv${L}</span>
  <small>${s.d(L)}</small>${mx?'':`<small class="qn">다음 Lv${L+1}: ${s.d(L+1)}</small>`}<small class="qw">이럴 때 좋아요 · ${s.why} &nbsp;|&nbsp; 기력 ${s.cost} · 쿨 ${Math.round(s.cd*(1-.02*(L-1)))}초</small></div>
  <div class="qb">${eq?'<span class="peq">장착 중</span>':`<button class="b sky" id="pe_${s.id}">장착</button>`}<button class="b yel" id="pu_${s.id}" ${mx||M.pearl<c?'disabled':''}>${mx?'최대':'강화<br><small>진주 '+fmt(c)+'</small>'}</button></div></div>`}).join('')}</div>
 <button class="b mint" id="x">닫기</button>`);
 const m={x:heroPanel};PSK.forEach(s=>{m['pe_'+s.id]=()=>{M.psk=s.id;saveMeta();SFX.win();pskPanel()};m['pu_'+s.id]=()=>{const L=psLv(s.id),c=pskCost(L);if(L>=PSK_MAX||M.pearl<c)return;M.pearl-=c;M.pskLv[s.id]=L+1;saveMeta();SFX.win();const el=document.getElementById('pu_'+s.id);popFx(el,s.n+' Lv'+(L+1)+'!');setTimeout(pskPanel,450)}});bind(m)}

function heroPanel(){M.hero=M.hero||{};const sk=HSK();
 show(`<span id="hcv" style="display:block;width:130px;height:146px;margin:-6px auto -4px"></span><h2>주인공 <small style="font-size:15px">Lv${heroLv()}</small></h2><p class="sm">친구들과 함께 싸우는 주인공이에요. 여기서 올린 능력은 <b>어느 맵에서 시작해도</b> 그대로 적용돼요<br>진주 <b>${fmt(M.pearl)}</b></p>
 <div style="display:flex;gap:6px;justify-content:center;margin:4px 0"><button class="b ${M.heroSex!=='f'?'yel':'gray'}" id="hm" style="min-height:36px">👦 남자 주인공</button><button class="b ${M.heroSex==='f'?'yel':'gray'}" id="hf" style="min-height:36px">👧 여자 주인공</button></div>
 <p class="sm" style="margin:6px 0 2px"><b>직업</b> · 언제든 바꿀 수 있어요</p><div class="jobs">${JOBS.map(j=>{const lock=j.id==='jelly'&&M.heroSex==='f';return`<button class="job ${j.id===myJob().id?'on':''}" id="jb_${j.id}" style="--pc:${j.c};${lock?'opacity:.45':''}" ${lock?'disabled':''}><span>${j.ic}</span><b>${j.n}</b><small>${lock?'남자 주인공만 (준비 중)':j.tag}</small></button>`}).join('')}</div>
 <div class="row" style="flex-direction:column;align-items:stretch;text-align:left"><b style="font-size:14px">${myJob().ic} ${myJob().n} <small style="display:inline;color:#a88a9a">무기: ${myJob().wpn}</small></b><small>${myJob().d}</small><small>기본 공격 · 자동 (친구들 피해에 비례 ×${myJob().mul}, ${myJob().rate}초마다${myJob().splash?', 맞은 곳 주변까지':''})</small>${sk.map((s,i)=>`<small>기술 ${i+1} · <b>${s.n}</b> (${s.cd}초) — ${s.d}</small>`).join('')}<small>궁극기 · <b>${myPS().n}</b> Lv${psLv(myPS().id)} — 기력이 차면 주인공을 눌러요</small><button class="b sky" id="hps" style="min-height:36px;margin-top:6px">${myPS().ic} 궁극기 고르기·강화</button></div>
 ${(()=>{const j=myJob().id,gr=wgr(j),mx=gr>=8,c=WCOST[gr]||[0,0],ok=!mx&&M.pearl>=c[0]&&M.gem>=c[1];return`<div class="wpn g${gr}" style="--gc:${gr===HID?'#ff6a3d':GC[gr]}"><div class="wg">${GN[gr]}</div><div class="qt"><b>${wname(j)}</b><small>주인공 피해 ×${WMUL[gr]}${mx?' · 최고 등급!':` → <span style="color:#22a06b">${GN[gr+1]} ${wname(j,gr+1)} ×${WMUL[gr+1]}</span>`}</small></div><div class="qb"><button class="b yel" id="wup" ${ok?'':'disabled'}>${mx?'최대':'승급<br><small>진주 '+fmt(c[0])+(c[1]?' · 보석 '+c[1]:'')+'</small>'}</button></div></div>`})()}
 <div class="slots"><button class="slot on" id="gmt"><span>🐉</span><b>탈것 ${MOUNTS.filter(m=>(M.gear||{})[m.id]).length}/${MOUNTS.length}</b><small>${eqMt()?eqMt().n+' 타는 중':'모으면 능력치 상승'}</small></button><button class="slot on" id="gwg"><span>🪽</span><b>날개 ${WINGS.filter(m=>(M.gear||{})[m.id]).length}/${WINGS.length}</b><small>${eqWg()?eqWg().n+' 장착':'모으면 능력치 상승'}</small></button></div><div class="slots"><button class="slot on" id="geq"><span>🛡️</span><b>장비 ${eqWorn().length}/8</b><small>몬스터를 잡으면 떨어져요</small></button><button class="slot on" id="gpt"><span>🐾</span><b>펫 ${PETS.filter(p=>petLv(p.id)).length}/${PETS.length}</b><small>${myPet()?myPet().n+' 동행':'보스에게서 가끔'}</small></button></div>
 <div class="pskl">${HERO_ST.map(s=>{const L=hlv(s.id),mx=L>=s.max,c=hcost(s.id),v=x=>s.unit==='%'?'+'+Math.round(x*s.per*100)+'%':'+'+Math.round(x*s.per);return`<div class="pskc" style="--pc:#ff9ec0"><div class="qi">${s.ic}</div><div class="qt"><b>${s.n}</b> <span class="plv">Lv${L}/${s.max}</span><small>${s.d} ${v(L)}${mx?'':` → <span style="color:#22a06b">${v(L+1)}</span>`}</small></div><div class="qb"><button class="b yel" id="hu_${s.id}" ${mx||M.pearl<c?'disabled':''}>${mx?'최대':'강화<br><small>진주 '+fmt(c)+'</small>'}</button></div></div>`}).join('')}</div>
 <button class="b mint" id="x">닫기</button>`);
 {const box=document.getElementById('hcv');const c=document.createElement('canvas');c.width=260;c.height=292;c.style.width='130px';c.style.height='146px';const x2=c.getContext('2d');x2.imageSmoothingQuality='high';box.appendChild(c);const t0=performance.now();const fr=()=>{if(!c.isConnected)return;const t=(performance.now()-t0)/1000;x2.clearRect(0,0,260,292);const hs=heroSheet(),on=eqMt(),w=on?150:200;if(hs){const cw=hs.width/4,ch=hs.height/2,h2=w*ch/cw;gearRig(x2,130,286,w,t,lf=>x2.drawImage(hs,0,0,cw,ch,130-w/2,286-h2-lf+Math.sin(t*3)*2,w,h2))}else{const hi=IM[M.heroSex==='f'?'hero_f':'hero_m'];if(hi&&hi.width)x2.drawImage(hi,0,16,260,260)}requestAnimationFrame(fr)};fr()}
 const m={x:home,geq:()=>eqPanel(),gpt:()=>petPanel(),gmt:()=>gearPanel('mt'),gwg:()=>gearPanel('wg'),hps:pskPanel,hm:()=>{M.heroSex='m';saveMeta();heroPanel()},hf:()=>{M.heroSex='f';if(M.heroJob==='jelly')M.heroJob='pat';saveMeta();heroPanel()}};JOBS.forEach(j=>m['jb_'+j.id]=()=>{if(j.id==='jelly'&&M.heroSex==='f')return;M.heroJob=j.id;saveMeta();heroPanel()});m.wup=()=>{const j=myJob().id,gr=wgr(j),c=WCOST[gr];if(gr>=8||M.pearl<c[0]||M.gem<c[1])return;M.pearl-=c[0];M.gem-=c[1];M.wpn=M.wpn||{};M.wpn[j]=gr+1;saveMeta();SFX.win();popFx(document.getElementById('wup'),GN[gr+1]+' 무기!');setTimeout(heroPanel,500)};HERO_ST.forEach(s=>m['hu_'+s.id]=()=>{const c=hcost(s.id);if(hlv(s.id)>=s.max||M.pearl<c)return;M.pearl-=c;M.hero[s.id]=hlv(s.id)+1;saveMeta();SFX.win();popFx(document.getElementById('hu_'+s.id),s.n+' UP!');setTimeout(heroPanel,400)});bind(m)}

function gearPanel(tab){gearCheck();const L=tab==='mt'?MOUNTS:WINGS,bn=b=>Object.entries(b).map(([k,v])=>({gd:'공격력',gs:'공격속도',crit:'치명타',boss:'보스 피해'}[k]+' +'+Math.round(v*100)+'%')).join(' · ');
 const tot=gearBonus();show(`<h2>${tab==='mt'?'🐉 탈것':'🪽 날개'}</h2><p class="sm">목표를 이루면 얻어요. <b>가지고만 있어도</b> 능력치가 올라가고, 하나를 골라 <b>타거나 달면</b> 주인공 모습이 바뀌어요<br>지금 받는 보너스: ${bn(tot)||'아직 없어요'}</p>
 <div class="tabs"><button id="tmt" class="${tab==='mt'?'on':''}">탈것</button><button id="twg" class="${tab==='wg'?'on':''}">날개</button></div>
 <div class="gearl">${L.map(x=>{const own=(M.gear||{})[x.id],[v,t]=x.p(),pc=Math.min(1,v/t),col=x.g===HID?'#ff6a3d':GC[x.g];return`<div class="gearc ${own?'own':''}" style="--gc:${col}"><div class="gi ${x.g===HID?'rb':''}">${own?x.ic:'🔒'}</div><div class="qt"><b>${x.n}</b> <span class="gtag">${GN[x.g]}</span><small>${bn(x.b)}</small><small class="gh">${own?'획득 완료!':'조건: '+x.h+` (${fmt(Math.min(v,t))}/${fmt(t)})`}</small>${own?'':`<span class="qbar"><i style="width:${Math.round(pc*100)}%"></i></span>`}</div>${own?`<button class="b ${(tab==='mt'?M.eqMt:M.eqWg)===x.id?'gray':'yel'}" id="eq_${x.id}" style="min-height:34px;padding:4px 10px;font-size:14px">${(tab==='mt'?M.eqMt:M.eqWg)===x.id?(tab==='mt'?'내리기':'벗기'):(tab==='mt'?'타기':'달기')}</button>`:''}</div>`}).join('')}</div>
 <button class="b mint" id="x">닫기</button>`);const bm={x:heroPanel,tmt:()=>gearPanel('mt'),twg:()=>gearPanel('wg')};L.forEach(x=>bm['eq_'+x.id]=()=>{const k=tab==='mt'?'eqMt':'eqWg';M[k]=M[k]===x.id?null:x.id;saveMeta();SFX.win&&SFX.win();gearPanel(tab)});bind(bm)}
function eqStatTxt(it){const d=eqDef(it.s),f=(k,v)=>ST_NM[k]+' +'+(v*100).toFixed(1)+'%';return f(d.st,eqMain(it))+(it.sub?' · '+f(it.sub,eqSubV(it)):'')}
function eqScore(it){return EQ_GV[it.g]*(1+.12*it.lv)+(it.sub?.3:0)}
function eqPanel(sel){const inv=eqInv();sel=sel||EQS[0].id;const worn=it=>M.eq[it.s]===it.u;eqDirty();
 const cur=inv.find(i=>i.u===M.eq[sel]),list=inv.filter(i=>i.s===sel&&!worn(i)).sort((a,b)=>eqScore(b)-eqScore(a));
 const card=(e)=>{const it=inv.find(i=>i.u===M.eq[e.id]),col=it?GC[it.g]:'#e2d5dc',n=inv.filter(i=>i.s===e.id).length;return`<button class="eqs ${e.id===sel?'on':''}" id="es_${e.id}" style="--gc:${col}"><span>${e.ic}</span><b>${it?GN[it.g]+' +'+it.lv:e.n}</b><small>${it?e.n:'비어 있음'}${n>(it?1:0)?' · '+(n-(it?1:0)):''}</small></button>`};
 const tot=['atk','spd','crit','hatk','boss','en','kc'].map(k=>[k,eqv(k)]).filter(x=>x[1]>0).map(([k,v])=>ST_NM[k]+' +'+(v*100).toFixed(1)+'%').join(' · ');
 const d=eqDef(sel),low=inv.filter(i=>!worn(i)&&i.g<3).length;
 show(`<h2>주인공 장비</h2><p class="sm">게임에서 몬스터를 잡으면 가끔 떨어져요 · 라운드가 높을수록, 보스일수록 좋은 등급<br>장비 효과(펫 포함): ${tot||'아직 없어요'}</p>
 <div class="eqg">${EQS.map(card).join('')}</div>
 <div class="row" style="flex-direction:column;align-items:stretch;box-shadow:0 0 0 3px ${cur?GC[cur.g]:'#eee'} inset">${cur?`<div class="t"><span style="color:${GC[cur.g]}">${d.ic} ${eqName(cur)}</span> <small style="display:inline">${GN[cur.g]} · +${cur.lv}/${eqMaxLv(cur)}</small><small>${eqStatTxt(cur)}</small></div>
  <div style="display:flex;gap:6px;margin-top:6px"><button class="b yel" id="eup" style="flex:2;min-height:38px" ${cur.lv>=eqMaxLv(cur)||M.pearl<eqCost(cur)?'disabled':''}>${cur.lv>=eqMaxLv(cur)?'최대 강화':'강화 · 진주 '+fmt(eqCost(cur))}</button><button class="b gray" id="eoff" style="flex:1;min-height:38px">해제</button></div>`:`<div class="t">${d.ic} ${d.n} 칸이 비어 있어요<small>${d.n} 기본 효과: ${d.d}</small></div>`}</div>
 <p class="sm">가진 ${d.n} ${list.length}개 · 진주 ${fmt(M.pearl)}</p>
 <div class="eql">${list.slice(0,30).map(it=>`<div class="eqi" style="--gc:${GC[it.g]}"><div class="t"><b style="color:${GC[it.g]}">${eqName(it)}</b> <small style="display:inline">${GN[it.g]} +${it.lv}</small><small>${eqStatTxt(it)}</small></div><button class="b sky" id="ew_${it.u}">장착</button><button class="b gray" id="ed_${it.u}">분해 ${eqSalv(it)}</button></div>`).join('')||'<p class="sm">아직 없어요 · 게임에서 몬스터를 잡아 보세요!</p>'}</div>
 <div style="display:flex;gap:6px"><button class="b yel" id="ebest" style="flex:1">가장 좋은 걸로 모두 끼기</button>${low?`<button class="b gray" id="esalv" style="flex:1">영웅 미만 분해 (${low})</button>`:''}</div><button class="b mint" id="x">닫기</button>`);
 const m={x:heroPanel,eup:()=>{if(!cur||cur.lv>=eqMaxLv(cur)||M.pearl<eqCost(cur))return;M.pearl-=eqCost(cur);cur.lv++;SFX.win();saveMeta();eqPanel(sel)},eoff:()=>{delete M.eq[sel];saveMeta();eqPanel(sel)},
  ebest:()=>{EQS.forEach(e=>{const b=inv.filter(i=>i.s===e.id).sort((a,c)=>eqScore(c)-eqScore(a))[0];if(b)M.eq[e.id]=b.u});SFX.coin();saveMeta();eqPanel(sel)},
  esalv:()=>{let p=0;M.inv=inv.filter(i=>{if(!worn(i)&&i.g<3){p+=eqSalv(i);return false}return true});M.pearl+=p;SFX.coin();saveMeta();toast2&&toast2('진주 +'+fmt(p));eqPanel(sel)}};
 EQS.forEach(e=>m['es_'+e.id]=()=>eqPanel(e.id));list.slice(0,30).forEach(it=>{m['ew_'+it.u]=()=>{M.eq[sel]=it.u;SFX.coin();saveMeta();eqPanel(sel)};m['ed_'+it.u]=()=>{M.inv=inv.filter(i=>i!==it);M.pearl+=eqSalv(it);SFX.coin();saveMeta();eqPanel(sel)}});bind(m)}
function petPanel(){M.pets=M.pets||{};const cur=myPet();
 show(`<h2>펫</h2><p class="sm">한 마리만 데리고 다녀요 · 데리고 있는 펫의 능력만 켜져요<br>얻는 곳: 게임 보스(가끔) · 보스 탑 5층마다 · 오늘의 도전 성공 · 같은 펫을 또 얻으면 레벨 업(최대 5, 효과 +25%씩)</p>
 <div class="petg">${PETS.map(p=>{const lv=petLv(p.id);return`<button class="petc ${lv?'own':''} ${cur&&cur.id===p.id?'on':''}" id="pp_${p.id}" style="--gc:${GC[p.g]}"><span class="pv" id="pv_${p.id}"></span><b>${lv?p.n:'???'}</b><small>${GN[p.g]}${lv?' · Lv'+lv:''}</small><small class="pd">${lv?p.d:'아직 못 만났어요'}</small></button>`}).join('')}</div>
 <button class="b mint" id="x">닫기</button>`);
 PETS.forEach(p=>{const box=document.getElementById('pv_'+p.id);if(!box)return;const c=document.createElement('canvas');c.width=c.height=120;c.style.width=c.style.height='60px';const im=IM['ms_'+p.img];if(im&&im.width){const q=c.getContext('2d');if(!petLv(p.id))q.filter='brightness(0) opacity(.25)';q.drawImage(im,0,0,im.width/3,im.height/3,0,0,120,120)}box.appendChild(c)});
 const m={x:heroPanel};PETS.forEach(p=>m['pp_'+p.id]=()=>{if(!petLv(p.id))return;M.pet=p.id;eqDirty();saveMeta();SFX.coin();petPanel()});bind(m)}
function gearToast(){const got=gearCheck();if(!got.length)return;got.sort((a,b)=>b.g-a.g);const x=got[0],mt=MOUNTS.includes(x),col=x.g===HID?'#ff6a3d':GC[x.g];if(mt)M.eqMt=x.id;else M.eqWg=x.id;saveMeta();
 show(`<div id="gcv" style="width:300px;height:330px;margin:-10px auto 0"></div><p class="sm" style="margin:0">새 ${mt?'탈것':'날개'} 획득!</p><h2 style="color:${col};margin:2px 0">${x.n}</h2><p class="sm">${GN[x.g]} · 바로 ${mt?'타고':'달고'} 있어요 · 보유만 해도 능력치↑${got.length>1?'<br>외 '+(got.length-1)+'개 더 얻었어요!':''}</p><button class="b yel" id="x">멋져요!</button>`);SFX.win();bind({x:home});
 const box=document.getElementById('gcv'),c=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2.5);c.width=300*d;c.height=330*d;c.style.width='300px';c.style.height='330px';box.appendChild(c);const q=c.getContext('2d');const t0=performance.now();
 const fr=()=>{if(!c.isConnected)return;const t=(performance.now()-t0)/1000;q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,300,330);
  q.save();q.translate(150,170);q.rotate(t*.6);for(let i=0;i<14;i++){q.rotate(Math.PI/7);q.beginPath();q.moveTo(0,0);q.lineTo(-16,-230);q.lineTo(16,-230);q.closePath();q.fillStyle=i%2?col:'#fff6c8';q.globalAlpha=.25;q.fill()}q.restore();q.globalAlpha=1;
  const gr=q.createRadialGradient(150,190,10,150,190,150);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.beginPath();q.arc(150,190,150,0,7);q.fill();
  const k=Math.min(1,t/.5),bo=k<1?1-Math.pow(1-k,3)*Math.cos(k*9):1,sc=.3+.7*bo;
  const hs=heroSheet();if(hs){const w=150,h2=w*(hs.height/2)/(hs.width/4),cw=hs.width/4,ch=hs.height/2,f=t>.6?5:0;q.save();q.translate(150,300);q.scale(sc,sc);gearRig(q,0,0,w,t,lf=>q.drawImage(hs,(f%4)*cw,Math.floor(f/4)*ch,cw,ch,-w/2,-h2-lf+(t>.6?-Math.abs(Math.sin(t*4))*6:0),w,h2));q.restore()}
  for(let i=0;i<10;i++){const a=t*1.4+i*.628,r=110+Math.sin(t*2+i)*12;q.globalAlpha=.5+.5*Math.sin(t*6+i);q.fillStyle=i%2?col:'#ffd23f';q.beginPath();q.arc(150+Math.cos(a)*r,190+Math.sin(a)*r*.7,3+(i%3),0,7);q.fill()}q.globalAlpha=1;
  if(t<.15){q.fillStyle='rgba(255,255,255,'+(1-t/.15)+')';q.fillRect(0,0,300,330)}requestAnimationFrame(fr)};fr()}
