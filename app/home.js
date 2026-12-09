// W-03: 결과·상점 화면의 뽑기권 표시를 홈 상단과 같은 그림으로 통일(CSS 임시 도형 대체)
// W-03 큰 캐릭터 칸(#big): 캔버스에 CSS 크기가 없어 화면 배율 2~3에서 픽셀 수만큼만 보이고 늘어나 흐려짐 → 같은 표시 크기 그대로, 픽셀만 배율만큼 늘림
// 카드 상세(.cardbig)는 CSS가 100%로 맞추므로 표시 크기는 건드리지 않고 픽셀만 늘림. 목록용 작은 ucv는 메모리 때문에 그대로
function bigcv(k,n){const PR=Math.max(1,Math.min(3,devicePixelRatio||1)),RS=Math.max(2,Math.min(3,devicePixelRatio||1)),D=Math.round(Math.max(64,n*1.5)*RS);
 const c=ucv(k,Math.round(n*PR));if(!document.querySelector('.cardbig #big')){c.style.width=c.style.height=D+'px'}return c}
function TKI(g){return '<img class="ic'+(g?' tktg':'')+'" src="'+src('ui_ticket')+'" alt="">'}
// v105c 등급 문양·아이콘(실험판 전용 파일이 있을 때만)
const gxSrc=(n,fb)=>(window.AOVR&&AOVR['a/'+n+'.webp'])?av('a/'+n+'.webp'):src(fb);
const RB_N=['common','uncommon','rare','hero','legend','beast','celestial','genesis','taegeuk'];
const gBadge=(g,px)=>(window.AOVR&&AOVR['a/rank_badge_'+RB_N[g]+'.webp'])?`<img class="rbdg" src="${av('a/rank_badge_'+RB_N[g]+'.webp')}" alt="" style="width:${px||20}px;height:${px||20}px">`:'';
// 냠냠 디펜스 홈·창
const ov=document.getElementById('ov'),HOME=document.getElementById('home');
let CLOSE=null,instEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;if(state==='home')home()});
addEventListener('appinstalled',()=>{instEv=null;if(state==='home')home()});
const isApp=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true||document.referrer.startsWith('android-app://')||BUILD_CFG.kind!=='family'; // W-03: 스토어 앱(TWA·전체 화면)·테스트 빌드에서는 '앱 설치' 숨김
function installApp(){if(instEv){instEv.prompt();instEv.userChoice.finally(()=>{instEv=null;home()});return}
 if(/KAKAOTALK/i.test(navigator.userAgent)){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);return}
 if(/Android/i.test(navigator.userAgent)&&/NAVER|Instagram|FBAN|FBAV|Line|wv\)/i.test(navigator.userAgent)){location.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;end';return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),inapp=/KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line/i.test(navigator.userAgent);
 show(`<h2>앱으로 설치하기</h2>${inapp?'<p>지금은 메신저 안의 브라우저예요.<br>오른쪽 아래(또는 위) <b>⋮ 메뉴 → 다른 브라우저로 열기</b>를 누른 다음 설치해 주세요.</p>':''}
 ${ios?'<p><b>Safari</b>에서 아래쪽 <b>공유 버튼(□↑)</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 깔려요.</p>':'<p><b>Chrome</b> 오른쪽 위 <b>⋮ 메뉴 → 앱 설치</b>(또는 홈 화면에 추가 → 설치)를 눌러 주세요.</p><p class="sm">메뉴에 <b>앱 설치</b> 대신 <b>앱 열기</b>가 보이면 이미 예전 앱(물고기 아이콘)이 깔려 있는 거예요. 그 앱을 길게 눌러 삭제한 뒤 다시 설치하면 새 아이콘으로 깔려요.</p>'}
 <p class="sm">설치하면 주소창 없이 꽉 찬 화면으로, 인터넷이 약해도 빨리 열려요</p><button class="b mint" id="x">알겠어요</button>`);bind({x:hide})}
let SHOWKEY=null;function show(html,key){const op=ov.querySelector('.pn'),keep=key&&key===SHOWKEY&&op?op.scrollTop:null;SHOWKEY=key||null;CLOSE=null;SHOWT=performance.now();ov.innerHTML='<div class="pn"><button class="xb" id="xb" aria-label="닫기">✕</button>'+html+'</div>';ov.classList.add('on');document.getElementById('xb').style.display='none';ov.querySelectorAll('h2').forEach(e=>{if(e.children.length)return;const t=e.textContent;e.innerHTML='<span class="jl" data-t="'+t.replace(/"/g,'&quot;')+'">'+t+'</span>'});if(keep!=null){const np=ov.querySelector('.pn');if(np)np.scrollTop=keep}}
function hide(){CLOSE=null;SHOWKEY=null;ov.classList.remove('on');ov.innerHTML=''}
function bind(map){for(const id in map){const el=document.getElementById(id);if(el)el.onclick=e=>{au();SFX.click();if(el.tagName==='BUTTON')miniPop(el,e);map[id]()}}
function miniPop(el,e){const r=el.getBoundingClientRect(),x=e&&e.clientX?e.clientX:r.left+r.width/2,y=e&&e.clientY?e.clientY:r.top+r.height/2;const lay=document.createElement('div');lay.className='popfx';lay.style.left=x+'px';lay.style.top=y+'px';const C=['#fdd2a0','#ffd23f','#9fe0ff','#c9a6ff'];for(let i=0;i<7;i++){const s=document.createElement('i');const a=i/7*Math.PI*2,d=22+Math.random()*16;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=C[i%4];s.style.width=s.style.height='7px';lay.appendChild(s)}document.body.appendChild(lay);setTimeout(()=>lay.remove(),750)}
 const c=map.x||map.ok||map.go||map.n||map.h;if(c){CLOSE=()=>{au();c()};const xb=document.getElementById('xb');if(xb){xb.style.display='';xb.onclick=CLOSE}}}
let SHOWT=0;ov.addEventListener('click',e=>{if(e.target===ov&&CLOSE&&performance.now()-SHOWT>450)CLOSE()});
// PC 단축키 (U-7, v105c): 판 진행 중·창이 닫혀 있을 때만. Space 간식 떨어뜨리기, ←→ 조준, Q 소환, W 모두 합성, E 조합, R 시너지, A 자동, S 배속, P 일시정지
setTimeout(()=>{try{document.body.classList.toggle('big',!!(M&&M.big))}catch(e){}},0);
addEventListener('keydown',e=>{if(state!=='play'||paused||ov.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),G0=typeof __G==='function'?__G():null;if(!G0)return;
 const step=e.shiftKey?40:16;if(k==='arrowleft'){G0.aimX=Math.max(JL+10,(G0.aimX||200)-step);e.preventDefault()}else if(k==='arrowright'){G0.aimX=Math.min(JR-10,(G0.aimX||200)+step);e.preventDefault()}
 else if(k===' '){dropFruit();e.preventDefault()}else if(k==='q')barTap('sum');else if(k==='w')barTap('all');else if(k==='e')barTap('myth');else if(k==='r')barTap('syn');else if(k==='a')barTap('auto');else if(k==='s')barTap('spd');else if(k==='p')barTap('pau')});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(ov.classList.contains('on')){if(CLOSE)CLOSE()}else if(state==='play'&&!paused)pausePanel()}});
const UCBOX={};function ucBox(k,i){const key=k+'|'+i.src;if(UCBOX[key])return UCBOX[key];let r={x:0,y:0,w:i.width,h:i.height};try{const S=128,t=document.createElement('canvas');t.width=t.height=S;const x=t.getContext('2d');x.drawImage(i,0,0,S,S);const d=x.getImageData(0,0,S,S).data;let x0=S,y0=S,x1=0,y1=0;for(let yy=0;yy<S;yy++)for(let xx=0;xx<S;xx++)if(d[(yy*S+xx)*4+3]>24){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}if(x1>x0){const f=i.width/S;r={x:Math.max(0,(x0-1)*f),y:Math.max(0,(y0-1)*f),w:Math.min(i.width,(x1-x0+3)*f),h:Math.min(i.height,(y1-y0+3)*f)}}}catch(e){}return UCBOX[key]=r}
const CBOX={};function cellBox(k,i){if(CBOX[k])return CBOX[k];const cw=Math.floor(i.width/4),ch=Math.floor(i.height/2);let r={x:0,y:0,w:cw,h:ch};try{const t=document.createElement('canvas');t.width=cw;t.height=ch;const x=t.getContext('2d');x.drawImage(i,0,0,cw,ch,0,0,cw,ch);const d=x.getImageData(0,0,cw,ch).data;let x0=cw,y0=ch,x1=0,y1=0;
 for(let y=0;y<ch;y+=2)for(let xx=0;xx<cw;xx+=2){if(d[(y*cw+xx)*4+3]>40){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}if(x1>x0){const p=4;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(cw,x1+p);y1=Math.min(ch,y1+p);r={x:x0,y:y0,w:x1-x0,h:y1-y0}}}catch(e){}return CBOX[k]=r}
function ucv(k,px0){if(!U[k])k='u01';const im0=IM['us_'+k];if(im0&&!im0.width&&!im0.complete){const ph=document.createElement('canvas');const sz=Math.max(64,px0*1.5)*2;ph.width=ph.height=sz;im0.addEventListener('load',()=>{const n=ucv(k,px0);ph.getContext('2d').drawImage(n,0,0,sz,sz)},{once:true});return ph}
 const px=Math.max(64,px0*1.5),RS=Math.max(2,Math.min(3,devicePixelRatio||1));const c=document.createElement('canvas');c.width=c.height=Math.round(px*RS);const g=c.getContext('2d');g.imageSmoothingQuality='high';
 const uc=IM['uc_'+k];if(uc&&uc.width){const b=ucBox(k,uc),s=c.width,sc=s*.96/Math.max(b.w,b.h);g.drawImage(uc,b.x,b.y,b.w,b.h,(s-b.w*sc)/2,s-b.h*sc-s*.01,b.w*sc,b.h*sc)}else if(UART.has(k)){const i=IM['us_'+k];if(i&&i.width){const b=cellBox(k,i),s=c.width,sc=s*.94/Math.max(b.w,b.h);g.drawImage(i,b.x,b.y,b.w,b.h,(s-b.w*sc)/2,s-b.h*sc-s*.01,b.w*sc,b.h*sc)}}
 else{const u=U[k],s=c.width;const gr=g.createRadialGradient(s*.4,s*.35,s*.05,s/2,s/2,s*.5);gr.addColorStop(0,'#fff');gr.addColorStop(1,GC[u.g]);g.beginPath();g.arc(s/2,s/2,s*.44,0,7);g.fillStyle=gr;g.fill();g.lineWidth=s*.05;g.strokeStyle='#fff';g.stroke();
  g.font=Math.round(s*.26)+'px Jua';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='rgba(60,42,30,.5)';g.lineWidth=s*.06;const t=u.n.replace(/\s/g,'').slice(0,2);g.strokeText(t,s/2,s/2);g.fillText(t,s/2,s/2)}
 return c}
function mcv(k,px0){const px=Math.max(64,px0*1.5);const c=document.createElement('canvas');c.width=c.height=px*2;const g=c.getContext('2d');g.imageSmoothingQuality='high';const i=IM['ms_'+k];
 if(i&&i.width){const cw=i.width/3;g.drawImage(i,0,cw,cw,cw,0,0,px*2,px*2)}else{const j=IM['m_'+k];if(j&&j.width)g.drawImage(j,0,0,px*2,px*2)}return c}
function slot(id,el){const s=document.getElementById(id);if(s){s.innerHTML='';s.appendChild(el)}}
const curHTML=()=>`<div class="cur"><img src="${gxSrc('ic_currency_pearl','u_rw_coin')}" alt="">진주 ${fmt(M.pearl)}</div><div class="cur"><img src="${src('ui_gem')}" alt="">보석 ${fmt(M.gem)}</div><div class="cur"><img src="${src('ui_ticket')}" alt="">뽑기 ${M.tk.n}</div><div class="cur"><img class="tktg" src="${src('ui_ticket')}" alt="">고급 ${M.tk.g}</div>${SHELL_CFG.merge?'':`<div class="cur"><img src="${src('d_sd_shell')}" alt="">조개 ${fmt(M.shell)}</div>`}`;

/* ---------- 홈 ---------- */
// 주형·다영 계정: 게임 안의 유닛·스킨·탈것·날개·펫·테마를 모두 보유 상태로 (강화·레벨은 그대로)
function unlockAll(){if(BUILD_CFG.kind!=='family'||!['주형','다영'].includes(PROF))return;/* W-03: 전체 해금은 가족 빌드만 */let ch=0;const add=(arr,v)=>{if(!arr.includes(v)){arr.push(v);ch=1}};
 UD.forEach(u=>add(M.un,u.id));M.skins=M.skins||[];(typeof SKINS!=='undefined'?SKINS:[]).forEach(s=>add(M.skins,s.id));
 M.themes=M.themes||['fruit'];Object.keys(THEMES).forEach(t=>add(M.themes,t));
 M.gear=M.gear||{};[].concat(typeof MOUNTS!=='undefined'?MOUNTS:[],typeof WINGS!=='undefined'?WINGS:[]).forEach(x=>{if(!M.gear[x.id]){M.gear[x.id]=1;ch=1}});
 M.pets=M.pets||{};(typeof PETS!=='undefined'?PETS:[]).forEach(p=>{if(!M.pets[p.id]){M.pets[p.id]=1;ch=1}});
 if(!M.eqMt&&typeof MOUNTS!=='undefined'){M.eqMt=MOUNTS[MOUNTS.length-1].id;ch=1}if(!M.eqWg&&typeof WINGS!=='undefined'){M.eqWg=WINGS[WINGS.length-1].id;ch=1}
 if(ch)saveMeta()}
function home(){state='home';paused=true;try{FINM=null;PID=null;aiming=false;drag=null}catch(e){}hide();HOME.classList.add('on');questDay();if(typeof evictBig==='function')evictBig();unlockAll();if(AC)bgm('home');
 setTimeout(()=>{if(state==='home'&&!ov.classList.contains('on'))gearToast()},900);
 let run=store.get(KR());if(run&&!(run.r>=1)){run=null;store.set(KR(),null)}const qdot=QUESTS.some(q=>(M.q.p[q.k]||0)>=q.goal&&!M.q.c[q.id])||ACH.some(a=>M.best>=a.r&&!M.ach.includes(a.r));
 HOME.innerHTML=`<div class="top">${curHTML()}</div><div class="logo jl" data-t="냠냠 디펜스">냠냠 디펜스</div>${PROFS.length>1?`<button class="who" id="h_who">${icH('user','s')} ${PROF} · 바꾸기</button>`:''}<div class="pow" id="h_pow">${icH("sword","s")} 전투력 <b>${fmt(totalPower())}</b></div><div class="sm" id="h_stats" style="cursor:pointer;display:inline-flex;align-items:center;min-height:36px;padding:0 10px;margin:-6px auto -4px">최고 라운드 ${M.best} · 정복한 맵 ${M.maps}/10 · <u>내 기록</u></div>
 <div class="stage" id="stage"></div>
 ${(()=>{const d=charDots(),ch=(id,ic,t,dot)=>`<span class="cchip" id="${id}">${ic}<b>${t}</b>${dot?'<i class="rd"></i>':''}</span>`;return`<div class="charbar" id="h_hero"><span class="cbic" style="--pc:${myJob().c}"><span style="background-image:url(${src('hero_'+(M.heroSex==='f'?'f':'m')+'_'+myJob().id)})"></span></span><div class="cbt"><b>캐릭터${d.st?'<i class="rd"></i>':''}</b><small>${myJob().n} · Lv${heroLv()}</small></div><div class="cchips">${ch('hc_eq',icH('shield','s'),'장비 '+eqWorn().length,d.eq)}${ch('hc_pet',icH('paw','s'),'펫',d.pet)}${ch('hc_mt',icH('mount','s'),'탈것',d.mt)}${ch('hc_wg',icH('wing','s'),'날개',d.wg)}</div></div>`})()}
 <div class="menu">
  <button class="mb" id="h_deck"><img src="${src('ic_m_deck')}" alt="">덱·카드${hdot('deck',lvAllN())}</button>
  <button class="mb" id="h_gacha"><img src="${src('ui_ticket')}" alt="">뽑기${hcnt(M.tk.n+M.tk.g)}</button>
  <button class="mb" id="h_shop"><img src="${src('ic_m_shop')}" alt="">상점${hdot('shop',M.free!==today())}</button>
  <button class="mb" id="h_codex"><img src="${src('ic_m_codex')}" alt="">도감</button>
  <button class="mb" id="h_quest"><img src="${src('ic_m_quest')}" alt="">퀘스트${hdot('quest',qdot)}</button>
  <button class="mb" id="h_mini"><img src="${src('ic_m_mini')}" alt="">미니게임${hdot('mini',M.mini.n<3)}</button>
  <button class="mb" id="h_deco"><img src="${src('d_sd_coral1')}" alt="">꾸미기</button>
  <button class="mb" id="h_tower"><img src="${src('ic_m_tower')}" alt="">보스 탑${hdot('tower',(towerTickets(),M.tt)>0)}</button>
  <button class="mb" id="h_theme"><img src="${src('ic_m_theme')}" alt="">간식 테마</button>
  <button class="mb" id="h_mail"><img src="${src('ic_m_mail')}" alt="">선물함${hdot('mail',(M.mail||[]).length)}</button>
  <button class="mb" id="h_daily"><img src="${src('ic_m_daily')}" alt="">오늘의 도전${hdot('daily',M.dailyDone!==dayKey())}</button>
  <button class="mb" id="h_how2"><img src="${src('ic_m_how')}" alt="">방법</button>
 </div>
 ${run?`<button class="go" id="h_cont" style="background:#3cc7a8;box-shadow:0 6px 0 #229a80">이어하기<small>라운드 ${run.r} · ${MAPS[mapOf(run.r)].n}</small></button>`:''}
 <button class="go" id="h_go">출발!<small>${run?'새로 시작하면 이어하기 기록은 사라져요':'과일 서리꾼을 막으러 가요'}</small></button>
 <div style="display:flex;gap:8px;margin-top:6px;width:100%;max-width:420px;justify-content:center">${homeGoalHTML()}${isApp()?'':'<button class="b yel" id="h_inst" style="min-height:36px;font-size:14px">앱 설치</button>'}<button class="b gray" id="h_snd" style="min-height:36px;font-size:14px">${icH("sound","s")} 소리·화면</button></div>`;
 const st=document.getElementById('stage');const r=st.getBoundingClientRect();
 if(new Date().getHours()>=19||new Date().getHours()<6)st.classList.add('night');
 stageAnim(st);
 M.deco.forEach((id,i)=>{const d=DECO.find(x=>x.id===id);if(!d)return;const im=document.createElement('img');im.src=src(d.img);im.style.width='44px';im.style.left=((i*37)%88+2)+'%';im.style.top=(4+(i*23)%34)+'%';st.appendChild(im)});
 setTimeout(()=>['eq','pet','mt','wg'].forEach(k=>{const e=document.getElementById('hc_'+k);if(e)e.onclick=ev=>{ev.stopPropagation();au();SFX.click();heroPanel(k)}}),0);
 bind({h_hero:()=>heroPanel('st'),h_daily:()=>startPanel(true),h_psk:pskPanel,h_pow:powPanel,h_stats:statsPanel,h_mail:mailPanel,h_who:profPick,h_theme:themePanel,h_inst:installApp,h_tower:towerPanel,h_deck:deckPanel,h_gacha:gachaPanel,h_shop:shopPanel,h_codex:()=>hallPanel(),h_goal:()=>{if(HOME_GOAL)HOME_GOAL.go()},h_quest:questPanel,h_mini:miniPanel,h_deco:decoPanel,h_go:startPanel,h_cont:()=>{loadRun(store.get(KR()));play()},h_how:howPanel,h_how2:howPanel,h_snd:()=>sndPanel(home)});
 if(typeof onbApply==='function')onbApply();if(typeof avaHome==='function')avaHome()}

/* ---------- 홈 무대 연출: 유닛이 몬스터를 막는 작은 장면 ---------- */
function myTeam(){if(!Array.isArray(M.team)){M.team=[]}M.team=M.team.filter(k=>U[k]&&M.un.includes(k)).slice(0,5);return M.team}
function bestTeam(){/* 추천 덱: 전투력 + 역할 균형(근·중·원거리, 서로 다른 특수 능력) */const pool=M.un.filter(k=>U[k]).sort((a,b)=>cardPower(b)-cardPower(a)).slice(0,30),out=[],rc={},sp={};
 while(out.length<5&&pool.length){let bi=0,bs=-1;pool.forEach((k,i)=>{const u=U[k];let sc=cardPower(k);if(!rc[u.rc])sc*=1.18;if(u.sp&&!sp[u.sp])sc*=1.12;if(sc>bs){bs=sc;bi=i}});const k=pool.splice(bi,1)[0];out.push(k);rc[U[k].rc]=1;if(U[k].sp)sp[U[k].sp]=1}
 return out}
function teamWhy(t){const n={melee:0,mid:0,ranged:0};t.forEach(k=>{const u=U[k];if(u)n[u.rc]=(n[u.rc]||0)+1});return`근거리 ${n.melee} · 중거리 ${n.mid} · 원거리 ${n.ranged}로 앞뒤 균형을 맞췄어요`}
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
 /* 이미 불러온 몬스터만 (IM으로 물으면 지연 로딩이 78종을 전부 불러옴 → 홈 메모리 +70MB) */const MK=Object.keys(MT).filter(k=>IMRAW['ms_'+k]&&IMRAW['ms_'+k].width);const pool=()=>MK.length?MK:['cat'];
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
 const hurt2=(m,d,tap)=>{m.hp-=d;m.hit=.22;m.kb=tap?1.6:1;txts.push({s:fmt(d),x:m.x+(Math.random()*16-8),y:m.y-ms,t:0,c:tap?'#ff9a56':null});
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
   const hd=tg&&(HR.sk<=0||HR.cd<=0)?Math.max(1,team.reduce((a,k)=>a+idleHit(k),0)/Math.max(1,team.length)*1.3*(1+hval('hatk'))*WMUL[wgr()]):0;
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
     g.beginPath();g.ellipse(u.x,u.y+2,us*.3,us*.08,0,0,7);g.fillStyle='rgba(60,90,40,.25)';g.fill();if(U[u.k]&&U[u.k].g>=5)unitAura(g,u.x,u.y-us*.42,U[u.k].g,u.x*.01,us/62,T2);
     cellDraw(im,u.at>.12?1:0,0,4,2,u.x+lun,u.y-hop,us,false,sx,sy);unitDeco(g,u.k,u.x+lun,u.y-hop-us*.4,us/62,u.x*.01,T2)}
   else{const m=e.m,im=IM['ms_'+m.k],sz=m.boss?ms*1.5:ms;const fr=m.hit>0?2:Math.floor(m.t*4)%2,wob=m.hit>0?Math.sin(m.t*60)*2:0,bob=Math.abs(Math.sin(m.t*6))*2;
     g.beginPath();g.ellipse(m.x,m.y+2,sz*.3,sz*.08,0,0,7);g.fillStyle='rgba(60,90,40,.25)';g.fill();
     cellDraw(im,fr,0,3,3,m.x+wob,m.y-bob,sz,true);
     const bw=sz*.7;g.fillStyle='rgba(60,42,30,.45)';g.fillRect(m.x-bw/2,m.y-sz-6,bw,5);g.fillStyle=m.boss?'#ff8838':'#7be07b';g.fillRect(m.x-bw/2,m.y-sz-6,bw*Math.max(0,m.hp/m.mh),5)}}
  {const hs=us*1.55,hx=W2*.04+hs*.32,hy=H2*.99,sh=heroSheet();g.beginPath();g.ellipse(hx,hy-2,hs*.26,hs*.06,0,0,7);g.fillStyle='rgba(60,90,40,.25)';g.fill();
   if(sh){const f=HR.sa>0?(HR.sa>.35?3:2):HR.at>.1?1:0,cw=sh.width/4,ch=sh.height/2,w=hs,hh=hs*HERO_FAR,lun=HR.at>0?Math.sin((1-HR.at/.4)*Math.PI)*6:0,b=f?0:Math.abs(Math.sin(T2*2.2))*2;
    if(HR.sa>0){g.save();g.globalAlpha=Math.min(1,HR.sa*2)*.5;g.fillStyle=myJob().c;g.beginPath();g.arc(hx,hy-hh*.45,hh*.55*(1.2-HR.sa*.4),0,7);g.fill();g.restore()}
    gearRig(g,hx,hy,w,T2,lf=>g.drawImage(sh,(f%4)*cw+cw*.015,Math.floor(f/4)*ch+ch*.015,cw*.97,ch*.97,hx-w/2+lun,hy-hh-b-lf,w,hh),.5)}
   else{const hi=IM['hero_'+(M.heroSex==='f'?'f':'m')];if(hi&&hi.width)g.drawImage(hi,hx-hs/2,hy-hs,hs,hs)}}
  for(const s of shots){if(s.hero){const sh=heroSheet();if(!sh)continue;const cw=sh.width/4,ch=sh.height/2,z=s.big?40:30;g.save();g.translate(s.x,s.y);g.rotate(s.ang);g.drawImage(sh,2*cw,ch,cw,ch,-z/2,-z/2,z,z*HERO_FAR);g.restore();continue}const im=IM['us_'+s.k];if(!im||!im.width)continue;const cw=im.width/4,ch=im.height/2;g.save();g.translate(s.x,s.y);g.rotate(s.ang);g.drawImage(im,2*cw,ch,cw,ch,-14,-14,28,28);g.restore()}
  for(const f of fxs){const k=f.t/.6;g.globalAlpha=1-k;if(f.img){const im=IM[f.img];if(im&&im.width)g.drawImage(im,f.x-20-k*10,f.y-20-k*10,40+k*20,40+k*20)}else if(f.hero){const sh=heroSheet();if(sh){const cw=sh.width/4,ch=sh.height/2,sz=(f.big?56:40)+k*22;g.drawImage(sh,3*cw,ch,cw,ch,f.x-sz/2,f.y-sz/2,sz,sz*HERO_FAR)}}else{const im=IM['us_'+f.k];if(im&&im.width){const cw=im.width/4,ch=im.height/2,sz=34+k*18;g.drawImage(im,3*cw,ch,cw,ch,f.x-sz/2,f.y-sz/2,sz,sz)}}g.globalAlpha=1}
  g.textAlign='center';g.lineJoin='round';for(const t2 of txts){if(t2.t<0)continue;g.font=(t2.big?24:15)+'px Jua';g.globalAlpha=1-t2.t/(t2.big?1.2:.6);g.lineWidth=4;g.strokeStyle='rgba(86,56,44,.8)';g.strokeText(t2.s,t2.x,t2.y);g.fillStyle=t2.c||'#fff';g.fillText(t2.s,t2.x,t2.y);g.globalAlpha=1}
  requestAnimationFrame(loop)};
 requestAnimationFrame(loop)}
function play(){HOME.classList.remove('on');hide();state='play';paused=false;speed=1;calcBuffs();if(G&&!M.tut&&G.r<=1)G.tutS=0;if(AC)bgm('play')}
function startPanel(force){const opts=[1];for(let m=1;m<=Math.min(M.maps,9);m++)opts.push(m*100+1);const dly=todayDaily(),ddone=M.dailyDone===dayKey();
 if(opts.length===1&&(ddone||ftueFresh())&&force!==true){store.del(KR());newRun(1);play();if(!M.seen1){M.seen1=1;saveMeta()}return}
 show(`<h2>어디서 시작할까요?</h2><p class="sm">정복한 맵은 다음 맵부터 시작할 수 있어요 (지원 코인·유닛 포함)</p><p class="sm">게임 안 뽑기는 가진 카드 중에서 무작위로 나와요 · 덱 5명은 사냥터와 보스 탑에서 싸워요</p><div class="row" style="background:linear-gradient(90deg,#fefaf1,#fff8e6);box-shadow:0 0 0 3px #fddbb5 inset"><div class="t">${icH("star","s")} 오늘의 도전 · ${dly.n}<small>${dly.d}<br>30라운드까지 버티면 ${ddone?'성공 (오늘 보상 받음)':'진주 300 · 보석 5 · 뽑기권 2 · 펫'}</small></div><button class="b yel" id="dly">도전</button></div>${opts.map(o=>`<div class="row"><div class="t">${MAPS[mapOf(o)].n}<small>라운드 ${o}부터</small></div><button class="b" id="s${o}">출발</button></div>`).join('')}<button class="b gray" id="x">닫기</button>`);
 const m={x:hide,dly:()=>{newDaily();play()}};opts.forEach(o=>m['s'+o]=()=>{store.del(KR());newRun(o);play();if(!M.seen1){M.seen1=1;saveMeta()}});bind(m)}
function howPanel(pg){paused=true;pg=pg||0;const C=g=>`<span class="gch" style="background:${GC[g]}">${GN[g]}</span>`;
 const P=[`<h2>이렇게 해요 <small style="font-size:14px">1/3</small></h2><p class="sm">딱 세 가지만 기억해요!</p>
 <div class="hstep"><b>1</b><div><b>뽑기·합성</b> 버튼만 계속 눌러요<small>코인으로 친구를 부르고, 같은 친구가 있으면 알아서 합쳐요. 칸이 꽉 차면 가장 약한 친구를 팔고 새로 뽑아요</small></div></div>
 <div class="hstep"><b>2</b><div><b>캐릭터</b>도 같이 싸워요<small>왼쪽 아래 캐릭터가 자동으로 공격하고 기술을 써요. 기력이 차면 캐릭터을 눌러 궁극기!</small></div></div>
 <div class="hstep"><b>3</b><div>아래 <b>간식 통</b>을 톡 눌러 간식을 떨어뜨려요<small>같은 간식이 닿으면 커지면서 코인이 나와요. 연달아 합치면 콤보 보너스!</small></div></div>
 <p class="sm" style="color:#ff7214">몬스터가 100마리 쌓이면 끝나요. 10라운드마다 보스가 나와요</p>`,
 `<h2>더 센 친구 만들기 <small style="font-size:14px">2/3</small></h2>
 <div class="gpath">${C(0)}<i>+</i>${C(0)}<i>→</i>${C(1)}<i>+</i>${C(1)}<i>→</i>${C(2)}</div>
 <p class="sm">평범·비범는 <b>같은 친구 둘</b>이면 한 단계 위로</p>
 <div class="gpath">${C(2)}★1<i>+</i>★1<i>→</i>★2<i>+</i>★2<i>→</i>${C(3)}</div>
 <p class="sm">진귀부터는 같은 친구끼리 <b>별(★)을 먼저 올려요</b></p>
 <div class="gpath">${C(3)}★2<i>+</i>아무 ${C(3)}★2<i>→</i>${C(4)}</div>
 <p class="sm"><b>전설 만들기:</b> 영웅 ★2 두 마리면 <b>서로 달라도</b> 전설이 돼요!<br>단, 뽑기나 선물함으로 <b>전설 카드를 하나 이상 가지고</b> 있어야 그 중에서 나와요</p>
  <div class="gpath">${C(5)} ${C(6)} ${C(7)} ${C(8)}</div><p class="sm">신수부터는 아래 <b>조합</b> 버튼에서 재료를 모아 만들어요. 최고 등급 <b>태극</b>는 비밀 조합이라 재료를 직접 찾아내야 해요!</p>`,
 `<h2>알아 두면 좋아요 <small style="font-size:14px">3/3</small></h2>
 <div class="row"><span class="mpsk" style="background:${myPS().c};margin:0">${icH(myPS().ic)}</span><div class="t">내 스킬 (${myPS().n})<small>기력이 차면 통 왼쪽 위 동그라미를 눌러요. 홈의 "내 스킬"에서 바꾸고 강화해요</small></div></div>
 <div class="row"><img class="ic" src="${src('fx_star')}" alt=""><div class="t">시너지 · 히든 조합<small>서로 다른 계열을 모으면 보너스. 특정 친구들이 함께 있으면 히든 조합 발견!</small></div></div>
 <div class="row"><img class="ic" src="${src('f10')}" alt=""><div class="t">간식 통이 꽉 차면<small>알아서 정리되거나 믹서기가 와서 털어 줘요. 가장 큰 간식을 만들면 잭팟!</small></div></div>
 <div class="row">${TKI()}<div class="t">뽑기권 모으기<small>보스 처치·간식 완성·퀘스트·메인화면 사냥터에서 받아요</small></div></div>
 <div class="row"><img class="ic" src="${src('u_utrophy')}" alt=""><div class="t">게임 밖에서 키우기<small>홈의 <b>캐릭터</b>에서 직업을 고르고 진주로 능력을 올려요. 어느 맵에서 시작해도 그대로 적용돼요. 카드 강화·내 스킬 강화도 있어요</small></div></div>`];
 show(P[pg]+`<div style="display:flex;gap:8px">${pg>0?'<button class="b gray" id="pv">이전</button>':''}${pg<P.length-1?'<button class="b yel" id="nx">다음</button>':'<button class="b mint" id="ok">알겠어요</button>'}</div>`);
 bind({pv:()=>howPanel(pg-1),nx:()=>howPanel(pg+1),ok:()=>{hide();paused=state!=='play';if(state==='home')home()}})}

/* ---------- 카드 ---------- */
const FR=g=>'fr_'+String(g).padStart(2,'0');
function cardHTML(k,extra,pre){pre=pre||'c';const u=U[k],own=M.un.includes(k);return`<div class="ucard g${u.g} ${own?'':'lock'} ${own&&(M.sh[k]||0)>=shardNeed(k)?'canup':''} ${extra||''}" id="${pre}_${k}" style="--gc:${GC[u.g]};--hc:hsl(${u.hue},80%,55%)"><span class="uv" id="${pre}v_${k}"></span>${own?`<span class="lv">Lv${ulv(k)}</span>`:''}${own&&(M.sh[k]||0)>=shardNeed(k)?'<span class="up">강화!</span>':''}${own&&M.sh[k]?`<span class="shc">${M.sh[k]}/${shardNeed(k)}</span>`:''}<span class="dotc"></span><span class="grb">${GN[u.g]}</span><b>${u.n}</b></div>`}
function fillCards(list,onTap,pre){pre=pre||'c';list.forEach(k=>{slot(pre+'v_'+k,ucv(k,34));const e=document.getElementById(pre+'_'+k);if(e)e.onclick=()=>{au();onTap(k)}})}
const SKTAG=s=>s.t||{proc:'공격 시',aura:'패시브',act:'스킬',ult:'광역기'}[s.k];
function skLine(s){const d=s.e==='sig'?'고유 스킬':(SKD[s.e]?SKD[s.e](s.p):'');return`<div class="sk ${s.k}"><span>${SKTAG(s)}</span><b>${s.n}</b><small>${d}</small></div>`}
function shardNeed(k){return 2+ulv(k)*2}
function lvCost(k){return 0}
function lvCostOld(k){const g=U[k].g,l=ulv(k);return Math.round([40,70,110,180,350,700,1400,1200][g]*Math.pow(l,1.3))}
// 카드 상세: 얻는 길과 필요한 재료 (모든 카드 공통, v105)
function gOdds(type,g){const p=GACHA[type].p,s=p.reduce((a,b)=>a+b,0);return p[g]?Math.round(p[g]/s*1000)/10:0}
function essOK(k){if(k==='u65')return false;const E=UNLOCK_CFG.essence;return E&&E.grades.includes(U[k].g)&&!M.un.includes(k)}
function essClaim(k){const E=UNLOCK_CFG.essence;if(!essOK(k)||(M.kess||0)<E.cost)return false;M.kess-=E.cost;M.un.push(k);M.essLog=(M.essLog||[]).concat([{k,t:Date.now()}]);saveMeta();return true}
// W-05 성장 가능성: 레벨당 공격력 +12%(기존 규칙) 기준으로 지금 → Lv10 전투력
function cardGrow(k){const L=ulv(k),b=cardPower(k)/lvMul(k),P=l=>b*(1+.12*(l-1)),to=Math.max(10,L+5);return`<div class="cdx"><b>키우면</b><small>전투력 ${fmt(P(L))} (Lv${L}) → ${fmt(P(to))} (Lv${to}) · 레벨마다 공격력 +12% · 겹친 카드 조각으로 강화</small></div>`}
function cardRoute(k){const u=U[k],own=M.un.includes(k),rec=RECIPES.find(r=>r.k===k),L=[];
 if(u.id==='u65')L.push('신규 획득 중단 · 뽑기 0%');else if(u.g===HID)L.push('비밀 조합: 재료가 판 위에 모이면 조합 화면에 나타나요');
 else L.push(cardChance('n',u),cardChance('g',u));
 let mat='';if(rec){const rows=rec.need.map(n=>{const h=M.un.includes(n);return`<span class="${h?'ok':'no'}">${h?'✓':'✗'} ${U[n].n}</span> <span class="no">(${GN[U[n].g]})</span>`}).join(' + ');
  const miss=rec.need.filter(n=>!M.un.includes(n)).length;
  mat=`<small>판에서 조합: ${rows} · 코인 ${rec.c}</small><small>${!own&&u.g<HID&&!(UNLOCK_CFG.craftUnlock||[]).includes(u.g)?'먼저 이 카드가 있어야 판에서 만들 수 있어요 · ':''}${miss?'✗ 표시 재료 카드를 먼저 모아요 (재료는 판에서 같은 등급 소환으로 나와요)':'재료 카드는 모두 있어요'}</small><small>판에서 조합 화면 → "목표로"를 누르면 재료가 더 잘 나오고 연성 게이지로도 만들 수 있어요</small>`}
 const E=UNLOCK_CFG.essence,es=E&&E.grades.includes(u.g)?(own?'':`<small><b>확정 교환:</b> 개천 정수 ${M.kess||0}/${E.cost} (고급 뽑기 1회 +${E.perG} · 맵 정복 +${E.perMap})</small>${(M.kess||0)>=E.cost?`<button class="b yel sm" id="ess_${k}" style="min-height:40px;margin-top:4px">정수 ${E.cost}로 이 카드 받기</button>`:''}`):'';
 return`<div class="cdx"><b>${own?'얻는 길':'얻는 방법'}</b>${L.map(x=>`<small>${x}</small>`).join('')}${mat}${es}</div>`}
function cardBack(back,owner){if(owner&&(owner.meta!==M||owner.profile!==PROF)){hide();home();return}if(typeof back==='function'){back();return}if(back==='gacha')gachaPanel();else if(back==='deck')deckPanel();else if(back==='codex')codexPanel('u');else if(back==='hall')hallPanel(owner&&owner.k);else hide()}
function cardPanel(k,back){const u=U[k],own=M.un.includes(k),sh=M.sh[k]||0,rec=RECIPES.find(r=>r.k===k);const secret=u.g===HID&&!M.found.includes(k)&&!M.un.includes(k);
 const backOwner={meta:M,profile:PROF,k},levelQuote=cardLevelCapture(k);const dps=Math.round(u.dmg*u.rate*lvMul(k));
 show(`<div class="cardbig g${u.g}" style="--gc:${GC[u.g]};--hc:hsl(${u.hue},80%,55%)"><span id="big"></span></div>
 <h2 style="color:${GC[u.g]};margin:4px 0">${secret?'???':u.n}</h2>
 <div class="chips"><span style="background:${GC[u.g]}">${gBadge(u.g,18)}${GN[u.g]}</span><span>${RC_N[u.rc]}</span><span>${ROLE_N[u.role]}</span><span>${TAGS[u.t].n}</span>${u.aa?'<span>비행 OK</span>':''}${own?`<span>Lv${ulv(k)}</span>`:'<span>미보유</span>'}</div>
 ${!secret&&!own?cardRoute(k):''}
 <div class="stats"><div>공격력<b>${fmt(u.dmg*lvMul(k))}</b></div><div>공격속도<b>초당 ${u.rate}회</b></div><div>사거리<b>${u.rng||'보통'}</b></div><div>초당 피해<b>${fmt(dps)}</b></div><div>전투력<b>${fmt(cardPower(k))}</b></div></div>
 ${!secret&&u.d?`<div class="cdx"><b>${u.g>=5?'고유 능력':'특징'}</b><small>${u.d}</small></div>`:''}
 <div class="sks">${secret?'<p class="sm">비밀 조합으로 불러내면 공개돼요</p>':u.sks.map(skLine).join('')}</div>
 ${secret?'':cardGrow(k)}${secret||!own?'':cardRoute(k)}
 ${own?`<p class="sm">조각 ${sh}/${shardNeed(k)} · 강화하면 공격력 +12%</p>${pdH(powDelta(()=>{M.lv[k]=ulv(k)+1}))}<button class="b" id="lvup" ${(cardLevelPending()||sh<shardNeed(k)||M.pearl<lvCost(k))?'disabled':''}>강화 (조각 ${shardNeed(k)})</button>`:''}
 ${own?cardLevelExtraHTML():''}
 ${!secret&&typeof focusGoalCardHTML==='function'?focusGoalCardHTML(k):''}
 ${back==='deck'&&own?`<button class="b sky" id="dk">${myTeam().includes(k)?'덱에서 빼기':'덱에 넣기'}</button>`:''}
 <button class="b mint" id="x">닫기</button>`);slot('big',bigcv(k,62));if(secret){const e=document.getElementById('big');if(e)e.style.filter='brightness(0) opacity(.75)'};
 bind({x:()=>cardBack(back,backOwner),card_level_check:()=>cardLevelAfter(cardLevelResolve(),k,back,backOwner),focus_pick:()=>{if(backOwner.meta!==M||backOwner.profile!==PROF){cardBack(back,backOwner);return}focusChoose(k,()=>cardPanel(k,back))},
  ['ess_'+k]:()=>{if(essClaim(k)){SFX.win();toast2&&toast2(U[k].n+' 카드를 받았어요!');cardPanel(k,back)}},
  lvup:()=>cardLevelAfter(cardLevelApply(k,levelQuote),k,back,backOwner),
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
 show(`<div class="gbg gacha" style="background:linear-gradient(135deg,#6a5cff,#c48cff 55%,#fdd2a0)"><i></i><i></i><i></i></div><h2>보스 탑</h2>
 <p class="sm">덱의 친구 5명 + 캐릭터가 보스 한 마리를 다 함께 때리는 턴제 전투! 입장권 1장으로 한 층씩 올라가요 · 궁극기 버튼은 게이지가 차면 눌러요</p>
 <div class="row"><img class="ic" src="${src('u_utrophy')}" alt=""><div class="t">입장권 ${M.tt}/${TT_MAX}<small>${M.tt>=TT_MAX?'가득 찼어요':mm+'분 뒤 1장 충전 (20분마다)'} · 최고 ${M.towerBest||0}층 / 100층</small></div></div>
 <div class="row">${TKI()}<div class="t">층 돌파 보상<small>층마다 뽑기권 1장+ (3층마다 +1장 더) · 3층마다 보석 2 · 5층마다 고급 뽑기권</small></div></div>
 <p class="sm" id="recm">출전: ${teamFull().map(k=>U[k].n).join(' · ')}</p>
 <button class="b sky" id="dk">덱 고치기</button><button class="b" id="go" ${M.tt<1||(M.towerBest||0)>=100?'disabled':''}>${(M.towerBest||0)>=100?'100층 정복 완료!':(M.towerBest||0)+1+'층 도전! (입장권 1)'}</button><br><button class="b mint" id="x">닫기</button>`);
 bind({x:()=>{hide();home()},dk:()=>deckPanel(),
  go:()=>{towerTickets();if(M.tt<1||(M.towerBest||0)>=100)return;if(M.tt>=TT_MAX)M.ttT=Date.now();M.tt--;saveMeta();TB.climbed=0;tbStart((M.towerBest||0)+1)}})}
/* ---------- 덱 ---------- */
function deckPanel(g0,msg){let g=-1;const draw=()=>{const t=myTeam(),tf=teamFull();
 const list=UD.filter(u=>(g<0||u.g===g)&&(M.un.includes(u.id)||g>=0)).sort((a,b)=>(M.un.includes(b.id)-M.un.includes(a.id))||(cardPower(b.id)-cardPower(a.id))).map(u=>u.id);
 const tp=tf.reduce((a,k)=>a+cardPower(k),0);
 show(`<h2>내 덱 <small style="font-size:14px">${t.length}/5</small></h2><p class="sm">메인화면 사냥터와 보스 탑에서 함께 싸우는 5명이에요<br>신수·천상·개천·태극 누구든 넣을 수 있어요 · 빈 자리는 추천 친구가 채워요</p>
 <div class="deckrow" style="justify-content:center">${[0,1,2,3,4].map(i=>t[i]?cardHTML(t[i],'sel','d'):`<div class="ucard lock" style="opacity:.45;display:flex;align-items:center;justify-content:center;font-size:12px">${tf[i]?'자동<br>'+U[tf[i]].n.slice(0,5):'빈 자리'}</div>`).join('')}</div>
 <p class="sm">덱 전투력 <b style="color:#ff8838">${fmt(tp)}</b></p>
 ${(window.gradeLegendHTML?gradeLegendHTML():"")}<p class="sm" style="margin:0">왼쪽 낮은 등급 → 오른쪽 높은 등급 · 카드 위 띠가 등급이에요</p><button class="b yel" id="rec" style="width:100%;margin:2px 0 4px">${icH("spark","s")} 추천 덱 자동 편성</button>
 <div class="eqpre">${[0,1,2].map(k=>{const p=(M.teamSets||[])[k];return `<span><button class="b sm ${p?'':'gray'}" id="dl_${k}" ${p?'':'disabled'}>덱 ${k+1} 불러오기</button><button class="b sm gray" id="ds_${k}">덱 ${k+1}에 저장</button></span>`}).join('')}${M.teamPrev?'<button class="b sm sky" id="dundo">되돌리기</button>':''}</div>${msg?`<p class="sm" style="color:#ff7214">${msg}</p>`:''}
 <div class="tabs" style="flex-wrap:wrap">${[-1,...GN.map((_,i)=>i)].map(i=>`<button id="t${i+1}" class="${i===g?'on':''}" style="${i===g&&i>=0?'background:'+GC[i]:''}">${i<0?'가진 카드':GN[i]}</button>`).join('')}</div>
 <div class="cgrid">${list.map(k=>cardHTML(k,t.includes(k)?'sel':'')).join('')}</div>
 ${lvAllN()?'<button class="b yel" id="lvall">'+icH('up','s')+' 모두 강화 ('+lvAllN()+'번)</button>':''}<p class="sm">카드를 누르면 덱에 넣고 빼거나 강화할 수 있어요</p><button class="b mint" id="x">완료</button>`);
 fillCards(list,k=>cardPanel(k,'deck'));fillCards(t,k=>cardPanel(k,'deck'),'d');
 const m={lvall:()=>lvAll(()=>deckPanel()),x:()=>{hide();home()},rec:()=>{M.teamPrev=(M.team||[]).slice();M.team=bestTeam();saveMeta();SFX.win();msg='추천 덱 완성! '+teamWhy(M.team);draw()}};[-1,...GN.map((_,i)=>i)].forEach(i=>m['t'+(i+1)]=()=>{g=i;draw()});
 [0,1,2].forEach(k=>{m['ds_'+k]=()=>{M.teamSets=M.teamSets||[];M.teamSets[k]=(M.team||[]).slice();saveMeta();SFX.coin();msg='덱 '+(k+1)+'에 저장했어요';draw()};m['dl_'+k]=()=>{const p=(M.teamSets||[])[k];if(!p)return;const ok=p.filter(x=>M.un.includes(x)&&U[x]);M.teamPrev=(M.team||[]).slice();M.team=ok.slice(0,5);saveMeta();SFX.coin();msg='덱 '+(k+1)+' 불러옴'+(ok.length<p.length?' · 없는 카드 '+(p.length-ok.length)+'장은 뺐어요':'');draw()}});
 m.dundo=()=>{if(!M.teamPrev)return;const cur=(M.team||[]).slice();M.team=M.teamPrev.filter(x=>M.un.includes(x));M.teamPrev=cur;saveMeta();msg='이전 덱으로 되돌렸어요';draw()};bind(m)};draw()}

/* ---------- 뽑기 ---------- */
// 확률 표기는 실제 값(GACHA)에서 바로 계산 (v105: 예전 표기가 실제 확률과 달랐음)
function gachaOddsText(type){const p=GACHA[type].p,s=p.reduce((a,b)=>a+b,0);return p.map((v,g)=>v>0?GN[g]+' '+(Math.round(v/s*1000)/10)+'%':'').filter(x=>x).join(' · ')}
const GPITY=20; // 고급 뽑기: 신수 이상이 20번 안에 한 번은 확정 (첫 신수 카드를 향한 목표)
function rollGacha(type){const p=GACHA[type].p;let r=Math.random()*p.reduce((a,b)=>a+b,0),g=0;for(;g<p.length;g++){if((r-=p[g])<0)break}g=Math.min(g,p.length-1);
 if(type==='g'){M.kess=(M.kess||0)+((UNLOCK_CFG.essence||{}).perG||0);M.gpity=(M.gpity||0)+1;if(g<5&&M.gpity>=GPITY)g=5;if(g>=5)M.gpity=0}
 const pool=UD.filter(u=>u.g===g&&u.g<HID);const u=(pool.length?pool:UD.filter(x=>x.g===g&&x.id!=='u65'))[Math.floor(Math.random()*(pool.length||1))];
 const isNew=!M.un.includes(u.id);if(isNew)M.un.push(u.id);else M.sh[u.id]=(M.sh[u.id]||0)+SHARD_DUP[u.g];return{k:u.id,isNew}}
function ticketInfoButton(t,id=''){
 return '<button type="button" id="'+(id||"odds_"+t)+'" data-ticket-info="'+t+'" aria-haspopup="dialog" aria-label="'+GACHA[t].name+' 확률 보기" style="display:inline-block;min-height:48px;padding:6px 12px;margin:3px 0;border-radius:12px;border:1px solid #967343;background:#fff7dd;color:#422f18;font:inherit;font-size:14px">확률 보기</button>';
}
function ticketRates(t){
 const p=GACHA[t].p,total=p.reduce((a,b)=>a+b,0),gold=t==='g',left=gold?Math.max(1,GPITY-(M.gpity||0)):null;
 return {left,rows:GN.flatMap((name,g)=>{const w=p[g]||0;
  
  const pool=UD.filter(u=>u.g===g&&g<HID);
  const units=w?pool:UD.filter(u=>u.g===g);
  const base=100*w/total,forced=!gold||g>5?base:g<5?0:100*p.slice(0,6).reduce((a,b)=>a+b,0)/total;
  return [{g,units,base,forced,next:left===1?forced:base}];
 })};
}
function validTicket(t){
 const p=GACHA[t]?.p;
 return Array.isArray(p)&&p.length<=GN.length&&Array.from(p).every((w,g)=>Number.isFinite(w)&&w>=0&&(!w||UD.some(u=>u.g===g&&g<HID)))&&p.some(Boolean)&&(t!=='g'||(Number.isInteger(M.gpity??0)&&(M.gpity??0)>=0&&(M.gpity??0)<GPITY));
}
function cardChance(t,u){
 if(!validTicket(t))return '확률 데이터 확인 필요';
 const r=ticketRates(t).rows[u.g],f=n=>Number(n.toFixed(6))+'%',pair=n=>'등급 확률 '+f(n)+' / 이 카드 1회 확률 '+f(r.units.includes(u)?n/r.units.length:0);
 return GACHA[t].name+' 기본 '+pair(r.base)+(t==='g'?' · 확정 '+pair(r.forced)+' · 다음 '+pair(r.next):'');
}
function nextChance(t){
 if(!validTicket(t))return '확률 데이터 확인 필요';
 return ticketRates(t).rows.filter(r=>r.next).map(r=>GN[r.g]+' '+Number(r.next.toFixed(6))+'%').join(' · ');
}
function showTicketInfo(t,trigger){
 const prior=document.querySelector('#ticketOdds');
 if(prior){trigger=prior.origin;prior.onclose=null;prior.close();prior.remove()}
 if(!validTicket(t)){alert('확률 데이터를 확인할 수 없습니다. 이용 전 다시 확인해 주세요.');return}
 const {left,rows}=ticketRates(t),fmt=n=>Number(n.toFixed(6))+'%',gold=t==='g';
 const d=document.createElement('dialog');d.origin=trigger;d.id='ticketOdds';d.lang='ko';d.setAttribute('aria-labelledby','ticketTitle');
 d.style.cssText='position:fixed;inset:0;margin:auto;width:min(calc(94vw - env(safe-area-inset-left) - env(safe-area-inset-right)),460px);max-width:94vw;max-height:88vh;max-height:88dvh;box-sizing:border-box;padding:0;border:none;border-radius:18px;color:#322742;background:#fffaf1;font:15px/1.55 system-ui;text-align:left;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;word-break:keep-all';
 const line=(name,values)=>'<tr><th scope="row">'+name+'</th>'+values.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>';
 const head='<thead><tr><th>대상</th><th>기본</th>'+(gold?'<th>확정 회차</th>':'')+'<th>다음 1회</th></tr></thead>';
 const rates=(r,n)=>[r.base,...(gold?[r.forced]:[]),r.next].map(x=>x/n);
 d.innerHTML='<style>#ticketOdds::backdrop{background:#130c22bf}#ticketOdds table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}#ticketOdds :is(td,th){padding:7px 2px;border-bottom:1px solid #e7dcc9;text-align:right;overflow-wrap:anywhere}#ticketOdds th:first-child{text-align:left}#ticketOdds summary{padding:12px 0;cursor:pointer;color:#493084}#ticketOdds *{touch-action:pan-y;text-shadow:none}</style>'+
 '<header style="position:sticky;top:0;background:#35244e;color:white;padding:6px 14px;display:flex;align-items:center;justify-content:space-between"><strong id="ticketTitle">'+(gold?'고급':'일반')+' 뽑기권 확률 보기</strong><button autofocus type="button" style="color:white;background:transparent;border:0;min-width:48px;min-height:48px;font-size:16px">닫기</button></header><div style="padding:14px">'+
 ticketInfoButton('n','tabN').replace('>확률 보기','>일반권')+ticketInfoButton('g','tabG').replace('>확률 보기','>고급권')+'<p><b>다음 1회</b> '+nextChance(t)+'</p>'+
 (gold?'<b>신수 이상 확정까지 최대 '+left+'회</b><p>고급권에서 신수 이상이 나오면 횟수가 초기화돼요. '+(GPITY-1)+'회 연속 신수 미만이면 다음 1회에 신수 미만 결과만 신수로 올라갑니다. 상위 등급 확률은 유지돼요. 특정 카드나 신규 카드를 보장하지 않습니다.</p>':'일반권에는 확정 회차가 없어요. 고급권의 확정 횟수에도 포함되지 않아요.')+
 '<p>한 장당 확률입니다. 등급을 먼저 정하고 그 안에서 카드를 뽑아요. 연속 뽑기는 각 회차 결과에 따라 보장 횟수와 다음 확률이 갱신됩니다.</p><table>'+head+'<tbody>'+GN.map((name,g)=>line(name,rates(rows.find(r=>r.g===g)||{base:0,forced:0,next:0},1))).join('')+'</tbody></table><h3>유닛별 획득 확률</h3>등급을 누르면 전체 명단이 열립니다. 같은 등급 안에서는 모두 같은 확률이며 보유 여부는 영향을 주지 않아요. 중복 카드는 조각으로 바뀝니다.'+
 rows.map(r=>'<details><summary>'+GN[r.g]+' · '+r.units.length+'종 · 중복 시 '+SHARD_DUP[r.g]+'조각</summary><table>'+head+'<tbody>'+r.units.map(u=>line(u.g===HID&&!M.found.includes(u.id)&&!M.un.includes(u.id)?'미발견 비밀 카드':u.n,rates(r,r.units.length))).join('')+'</tbody></table></details>').join('')+
 '<p>목록에 없는 유닛은 이 뽑기권으로 나오지 않습니다. 소수점 여섯 자리까지 반올림해 합계에 차이가 있을 수 있어요. 전장 소환은 별도입니다.</p><button type="button" style="width:100%;min-height:48px">닫기</button></div>';
 d.querySelector(gold?'#tabG':'#tabN').style.background='#ffce72';document.body.appendChild(d);
 d.querySelectorAll('button:not([data-ticket-info])').forEach(b=>b.onclick=()=>d.close());
 d.onclose=()=>{d.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})};
 d.showModal();d.scrollTop=0;
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-ticket-info]');if(!b)return;
 e.preventDefault();e.stopPropagation();showTicketInfo(b.dataset.ticketInfo,b);
},true);

function gachaPanel(){if(AC)bgm('gacha');const draw=()=>show(`<div class="gbg gacha"><i></i><i></i><i></i></div><h2>캡슐 뽑기</h2>
 <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 <div class="row">${TKI()}<div class="t">뽑기권${ticketInfoButton('n')}<small>${gachaOddsText('n')}</small></div></div><div class="gbtns">${[1,10].map(n=>`<button class="b" id="gn${n}" ${(n===10?M.tk.n<1:M.tk.n<n)?'disabled':''}>${n===10?Math.max(1,Math.min(10,M.tk.n)):n}회</button>`).join('')}<button class="b yel" id="gnA" ${M.tk.n<2?'disabled':''}>모두 ${M.tk.n}회</button></div>
 <div class="row">${TKI(1)}<div class="t">고급 뽑기권${ticketInfoButton('g')}<small>기본 ${gachaOddsText('g')}<br>다음 1회 ${nextChance('g')}<br><b style="color:#a35cff">신수 이상 확정까지 ${GPITY-(M.gpity||0)}회</b>${UNLOCK_CFG.essence?`<br><b style="color:#ff7a00">개천 정수 ${M.kess||0}/${UNLOCK_CFG.essence.cost}</b> · 모이면 원하는 개천 카드와 교환(카드 상세)`:''}</small></div></div><div class="gbtns">${[1,10].map(n=>`<button class="b sky" id="gg${n}" ${(n===10?M.tk.g<1:M.tk.g<n)?'disabled':''}>${n===10?Math.max(1,Math.min(10,M.tk.g)):n}회</button>`).join('')}<button class="b yel" id="ggA" ${M.tk.g<2?'disabled':''}>모두 ${M.tk.g}회</button></div>
 <label class="skipt"><input type="checkbox" id="gsk" ${M.gskip?'checked':''}> 캡슐 연출 건너뛰기</label>
 <p class="sm">뽑기권은 3라운드마다·보스를 잡을 때·히든 미션·간식 완성·상점에서 받아요. 이미 있는 유닛은 조각이 되어 강화에 써요. 전설 이상은 뽑기로 얻은 카드만 쓸 수 있어요. 신수·천상은 뽑은 뒤 판 위 조합으로도 불러낼 수 있어요!</p>
 <button class="b mint" id="x">닫기</button>`)||bind({x:()=>{hide();home()},gn1:()=>go('n',1),gn10:()=>go('n',10),gnA:()=>go('n',M.tk.n),gg1:()=>go('g',1),gg10:()=>go('g',10),ggA:()=>go('g',M.tk.g)});{const c=document.getElementById('gsk');if(c)c.onchange=()=>{M.gskip=c.checked;saveMeta()}}
 const go=(t,n)=>{const have=t==='n'?M.tk.n:M.tk.g;if(have<1)return;n=Math.min(n,have);if(t==='n')M.tk.n-=n;else M.tk.g-=n;const res=[];for(let i=0;i<n;i++)res.push(rollGacha(t));saveMeta();if(M.gskip){SFX.win();reveal(res)}else anim(res)};
 const anim=res=>{const best=Math.max(...res.map(r=>U[r.k].g)),bc=best>LEG?'#ff9a56':GC[best];
  show(`<div class="capstage" style="--bc:${bc}"><div class="rays"></div><div class="cap roll" id="cap"><div class="ct" style="background:radial-gradient(circle at 35% 30%,#fff 0 8%,${bc} 45%,${bc} 100%)"></div><div class="cb"></div><div class="cr"></div></div><div class="spark" id="spk"></div></div><p class="sm" id="capt">두근두근…</p><button class="b gray" id="gskb" style="min-height:38px">건너뛰기 ▶▶</button>`);
  const cap=document.getElementById('cap'),stg=cap.parentNode,txt=document.getElementById('capt');SFX.drop();const TO=[];const st=(f,ms)=>TO.push(setTimeout(f,ms));const skip=()=>{TO.forEach(clearTimeout);reveal(res)};document.getElementById('gskb').onclick=skip;stg.onclick=skip;CLOSE=skip;
  st(()=>{cap.className='cap shake';txt.textContent='흔들흔들…';SFX.pop(2)},650);
  st(()=>{cap.className='cap glow';stg.classList.add('lit');txt.textContent=best>=LEG?'앗, 빛이 심상치 않아요!':best>=3?'반짝반짝!':'열린다!';best>=3?SFX.win():SFX.pop(5)},1450);
  st(()=>{cap.className='cap open';stg.classList.add('burst');const sp=document.getElementById('spk');for(let i=0;i<18;i++){const s=document.createElement('i');const a=i/18*Math.PI*2,d=90+Math.random()*60;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=i%3?bc:'#fff';sp.appendChild(s)}},2050);
  st(()=>reveal(res),2700)};
 const reveal=res=>{const hi=res.filter(r=>U[r.k].g>=5).sort((a,b)=>U[b.k].g-U[a.k].g);const uq=[...new Map(hi.map(r=>[r.k,r])).values()].slice(0,3);let gi=0;
  const nx=()=>{if(gi>=uq.length)return reveal1(res);const k=uq[gi++].k,u=U[k],ac=auraCol(u.g);
   show(`<div class="god g${u.g}" id="godv" style="--ac:${ac}"><div class="grays"></div>${u.g===HID?'<div class="gtg"></div>':''}<div class="gart" id="gart"></div><div class="gname">${gnH(u.g)} <b>${u.n}</b></div><div class="gsub">강림!</div><p class="sm" style="color:#fff9">눌러서 계속</p></div>`);
   const box=document.getElementById('gart');if(UC_ART.includes(k)){const im=document.createElement('img');im.src=src(skinNm('uc_'+k));box.appendChild(im)}else slot('gart',ucv(k,150));
   SFX.win();const v=document.getElementById('godv');let ok=false;setTimeout(()=>ok=true,500);v.onclick=()=>{if(ok)nx()};CLOSE=()=>reveal1(res)};nx()};
 const reveal1=res=>{if(res.length>20){const grp={};res.forEach(r=>{const o=grp[r.k]||(grp[r.k]={k:r.k,n:0,isNew:false});o.n++;o.isNew=o.isNew||r.isNew});const L=Object.values(grp).sort((a,b)=>U[b.k].g-U[a.k].g);
   show(`<h2>${res.length}연 결과</h2><p class="sm">새 유닛 ${L.filter(o=>o.isNew).length}종 · 전설 이상 ${res.filter(r=>U[r.k].g>=LEG).length}장</p><div class="cgrid res">${L.map((o,i)=>`<div class="rv g${U[o.k].g}" style="animation-delay:${Math.min(i,20)*.04}s;--gc:${GC[U[o.k].g]}">${cardHTML(o.k,'resc')}${o.isNew?'<span class="new">NEW</span>':''}<span class="new sh" style="top:auto;bottom:-4px">×${o.n}</span></div>`).join('')}</div>${focusResultHTML()}<button class="b" id="again">또 뽑기</button><button class="b mint" id="x">닫기</button>`);
   fillCards(L.map(o=>o.k),k=>cardPanel(k,()=>reveal1(res)));bind({x:gachaPanel,again:gachaPanel});focusResultBind(()=>reveal1(res));return}
  show(`<h2>${res.length>1?res.length+'연 결과':'결과'}</h2><div class="cgrid res ${res.length===1?'one':''}">${res.map((r,i)=>`<div class="rv g${U[r.k].g}" style="animation-delay:${i*.08}s;--gc:${GC[U[r.k].g]}">${cardHTML(r.k,'resc')}${r.isNew?'<span class="new">NEW</span>':`<span class="new sh">조각+${SHARD_DUP[U[r.k].g]}</span>`}</div>`).join('')}</div>${focusResultHTML()}<button class="b" id="again">또 뽑기</button><button class="b mint" id="x">닫기</button>`);
  fillCards(res.map(r=>r.k),k=>cardPanel(k,()=>reveal1(res)));bind({x:gachaPanel,again:gachaPanel});focusResultBind(()=>reveal1(res))};
 draw()}

/* ---------- 상점 ---------- */
const SHOP=[{id:'free',n:'매일 무료 뽑기권 3장',d:'하루 한 번 · 보석 2개 덤',ic:'pd_04',cost:null,get:()=>{M.tk.n+=3;M.gem+=2;M.free=today()}},
 {id:'t1',n:'뽑기권 1장',d:'진주 80',ic:'pd_04',pearl:80,get:()=>M.tk.n++},{id:'t5',n:'뽑기권 12장',d:'진주 800 (2장 덤)',ic:'pd_04',pearl:800,get:()=>M.tk.n+=12},
 {id:'g1',n:'고급 뽑기권',d:'보석 12',ic:'pd_05',gem:12,get:()=>M.tk.g++},{id:'g5',n:'고급 뽑기권 5장',d:'보석 55',ic:'pd_05',gem:55,get:()=>M.tk.g+=5},{id:'pg',n:'보석 5개',d:'진주 400',ic:'u_ic2_drop',pearl:400,get:()=>M.gem+=5}];
function shopPanel(){if(AC)bgm('shop');const draw=()=>{show(`<div class="gbg shop"><i></i><i></i><i></i></div><h2>과일 가게</h2><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 <p class="sm">이 상품으로 이용하는 뽑기 확률을 확인할 수 있어요.</p>${SHOP.map(s=>{const free=s.id==='free',can=free?M.free!==today():(s.pearl?M.pearl>=s.pearl:M.gem>=s.gem);return`<div class="row">${s.ic==='pd_04'?TKI():s.ic==='pd_05'?TKI(1):'<img class="ic" src="'+src(s.ic)+'" alt="">'}<div class="t">${s.n}<small>${s.d}</small>${ticketInfoButton(s.ic==='pd_04'?'n':'g','shopOdds_'+s.id)}</div><button class="b ${free?'yel':''}" id="s_${s.id}" ${can?'':'disabled'}>${free?(can?'받기':'내일 또'):'사기'}</button></div>`}).join('')}
 <div class="row skrow"><img class="ic" src="${src('uc_u61s1')}" alt=""><div class="t">유닛 스킨<small>고등급 유닛 겉모습 바꾸기 · 가진 스킨마다 공격력 +1%</small></div><button class="b yel" id="s_skin">보기</button></div>
 <p class="sm">진주는 판을 끝내면, 보석은 보스·맵 정복·히든 미션으로 받아요. 유닛 강화는 덱·카드에서!</p><button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()},s_skin:()=>skinPanel()};SHOP.forEach(s=>m['s_'+s.id]=()=>{if(s.id==='free'){if(M.free===today())return}else if(s.pearl){if(M.pearl<s.pearl)return;M.pearl-=s.pearl}else{if(M.gem<s.gem)return;M.gem-=s.gem}s.get();saveMeta();SFX.coin();draw()});bind(m)};draw()}


/* ---------- 간식 테마 ---------- */
function themePanel(){const draw=()=>{show(`<h2>간식 테마</h2><p class="sm">통에 떨어지는 간식 그림이 바뀌어요. 개방한 테마는 쓰지 않아도 보너스가 늘 켜져요</p><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 ${Object.keys(THEMES).map(id=>{const T=THEMES[id],own=(M.themes||[]).includes(id),use=M.theme===id;return`<div class="row" style="flex-direction:column;align-items:stretch;${use?'outline:3px solid #ff9a56':''}"><div class="t">${T.n} ${use?'<small style="display:inline;color:#ff8838">사용 중</small>':''}<small>보너스: ${T.buff}</small></div>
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
 if(tab==='u')body=`<p class="sm">모은 카드 ${M.un.length}/${UD.length} · 전투력 ${fmt(totalPower())}</p>${lvAllN()?`<button class="b yel bounce" id="lvall">${icH("up","s")} 모두 강화 (${lvAllN()}번 가능)</button>`:''}<div class="cgrid">${UD.filter(u=>!(u.g===HID&&!M.found.includes(u.id))).sort((a,b)=>a.g-b.g).map(u=>cardHTML(u.id)).join('')}${UD.filter(u=>u.g===HID&&!M.found.includes(u.id)).map(()=>`<div class="ucard lock"><b>???</b></div>`).join('')}</div>`;
 if(tab==='q')body=MISSIONS.map(ms=>{const f=(M.msFound||{})[ms.id];return`<div class="row"><img class="ic" src="${src(f?'u_ustar3':'u_ustar0')}" alt=""><div class="t">${f?ms.n:'???'}<small>${f?ms.h+' (달성!)':'힌트: '+ms.h}</small></div></div>`}).join('');
 if(tab==='r')body=RECIPES.map(r=>`<div class="row" style="flex-direction:column;align-items:stretch"><div class="recipe">${r.hid&&!M.found.includes(r.k)?'<span>???</span><b>+</b><span>???</span><b>+</b><span>???</span>':r.need.map(n=>`<span><i id="r_${r.k}_${n}"></i>${U[n].n}</span>`).join('<b>+</b>')}<b>=</b><span><i id="r_${r.k}"></i>${r.hid&&!M.found.includes(r.k)?'히든':U[r.k].n}</span></div><p class="sm" style="margin:2px 0">${r.hid&&!M.found.includes(r.k)?'재료는 비밀! 판 위에 모이면 조합창에 나타나요':U[r.k].d+' · 코인 '+r.c}</p></div>`).join('');
 if(tab==='m')body=`<div class="grid">${Object.keys(MT).map(k=>`<div class="card ${M.seenMon[k]?'':'lock'}"><span id="m_${k}"></span>${MT[k].n}<br><small style="color:#9a8474">${M.seenMon[k]?MT[k].d:'라운드 '+MT[k].u+'부터'}</small></div>`).join('')}</div>`;
 if(tab==='b')body=MAPS.map((mp,mi)=>`<p style="margin:8px 0 2px;font-weight:700">${mp.n}</p><div class="grid">${BOSS_MAP[mi].map((k,j)=>{const b=BOSS[k],seen=(M.seenBoss||{})[b.img],lord=j===BOSS_MAP[mi].length-1;return`<div class="card ${seen?'':'lock'}"><span id="m_${k}"></span>${lord?icH('crown','s')+' ':''}${b.n}<br><small style="color:#9a8474">${seen?{dash:'돌진',dive:'땅속 잠수',shell:'무적 방어',stun:'유닛 기절',web:'유닛 묶기'}[b.sk]:lord?'라운드 '+(mi*100+100):'라운드 '+(mi*100+10)+'~'}</small></div>`}).join('')}</div>`).join('');
 if(tab==='h'){const f=M.cbFound||{},col=colCombos(),ob=ownLvBonus();body=`<p class="sm"><b>보유 조합</b> · 조합 친구들을 가지고만 있으면 늘 효과가 켜져요<br>조합 친구들의 <b>평균 레벨</b>이 오를수록 효과도 커져요 (Lv1 20% → Lv2 30% → …)<br>판 위에 함께 올리면 효과 100%! · 처음 판에서 발견하면 보석 +5</p><div class="row qrow ready"><div class="t">${icH("book","s")} 보유 강화 보너스 · 공격력 +${(ob*100).toFixed(1)}%<small>가진 카드 수와 레벨 합만큼 늘 올라요 (레벨 1 오를 때마다 +0.4%)</small></div></div>`+COMBOS.map(c=>{const have=cbHave(c),need=c.min||c.need.length,on=have.length>=need,r=cbRate(c),eff=Object.entries(c.b).map(([k,v])=>({gd:'공격력',gs:'공격속도',crit:'치명타',boss:'보스 피해',mana:'스킬 게이지',air:'비행 피해',slow:'적 느리게',coin:'처치 코인'}[k]||k)+' +'+(k==='coin'?(v*r).toFixed(1):(v*r*100).toFixed(1)+'%')).join(' · ');return`<div class="row ${on?'qrow ready':''}" style="flex-direction:column;align-items:stretch"><div class="t">${on?icH('check','s'):''} ${c.n}${f[c.id]?' '+icH('unlock','s'):''} <small style="display:inline">${have.length}/${need}${c.min?' (아무나)':''}</small><small>${c.d}${on?` → 지금 <b style="color:#22a06b">${eff}</b> (평균 Lv${cbAvgLv(c).toFixed(1)})`:''}</small></div><div class="recipe">${c.need.map(k=>`<span style="${M.un.includes(k)?'':'opacity:.4'}"><i id="hc_${c.id}_${k}"></i>${U[k].n}</span>`).join('<b>+</b>')}</div></div>`}).join('')}
 if(tab==='s')body=Object.keys(TAGS).map(t=>`<div class="row"><img class="ic" src="${src(TAGS[t].ic)}" alt=""><div class="t">${TAGS[t].n}<small>${TAGS[t].th.map((n,i)=>n+'종: '+TAGS[t].d[i]).join(' / ')}</small></div></div>`).join('');
 show(`<h2>도감</h2><div class="tabs">${[['u','카드'],['h','보유 조합'],['r','조합법'],['q','미션'],['m','몬스터'],['b','보스'],['s','시너지']].map(([k,n])=>`<button id="t${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${body}<button class="b mint" id="x">닫기</button>`);
 if(tab==='u')fillCards(UD.filter(u=>!(u.g===HID&&!M.found.includes(u.id))).sort((a,b)=>a.g-b.g).map(u=>u.id),k=>cardPanel(k,'codex'));
 if(tab==='r')RECIPES.forEach(r=>{if(!(r.hid&&!M.found.includes(r.k))){r.need.forEach(n=>slot('r_'+r.k+'_'+n,ucv(n,23)));slot('r_'+r.k,ucv(r.k,23))}});
 if(tab==='m')Object.keys(MT).forEach(k=>slot('m_'+k,mcv(k,40)));
 if(tab==='b')Object.keys(BOSS).forEach(k=>slot('m_'+k,mcv(BOSS[k].img,40)));
 if(tab==='h')COMBOS.forEach(c=>c.need.forEach(k=>slot('hc_'+c.id+'_'+k,ucv(k,26))));bind({lvall:()=>lvAll(),x:()=>{hide();home()},tu:()=>{tab='u';draw()},tr:()=>{tab='r';draw()},tm:()=>{tab='m';draw()},tq:()=>{tab='q';draw()},th:()=>{tab='h';draw()},tb:()=>{tab='b';draw()},ts:()=>{tab='s';draw()}})};draw()}
function alertUnit(k){const u=U[k];show(`<span id="big"></span><h2 style="color:${GC[u.g]}">${u.n}</h2><p>${gnH(u.g)} · ${TAGS[u.t].n} 계열</p><p class="sm">${u.d}</p><p class="sm">공격력 ${u.dmg} · 초당 ${u.rate}회 · 사거리 ${u.rng}${u.aa?' · 비행 정상 피해':''}</p><button class="b mint" id="x">닫기</button>`);slot('big',bigcv(k,70));bind({x:()=>codexPanel('u')})}

/* ---------- 퀘스트 ---------- */
function questPanel(){questDay();const qRw=r=>{if(!SHELL_CFG.merge||!r.shell)return r;const o={...r};o.pearl=(o.pearl||0)+o.shell*SHELL_CFG.rate;delete o.shell;return o}; // 조개 보상 → 진주(같은 비율)
const RW=r=>Object.entries(r).map(([k,v])=>({pearl:'진주',gem:'보석',shell:'조개'}[k]+' '+v)).join(' ');
 const items=()=>{const L=[];QUESTS.forEach(q=>{const p=Math.min(q.goal,M.q.p[q.k]||0);L.push({id:'q_'+q.id,n:q.n,sub:p+'/'+q.goal+' · 보상 '+RW(qRw(q.r)),pct:p/q.goal,ok:p>=q.goal,got:!!M.q.c[q.id],grp:'오늘의 퀘스트',give:()=>{const r=qRw(q.r);for(const k in r)M[k]+=r[k];M.q.c[q.id]=1;return RW(r)}})});
  ACH.forEach(a=>L.push({id:'a_'+a.r,n:'라운드 '+a.r+' 도달',sub:'보상 보석 '+a.gem,pct:Math.min(1,M.best/a.r),ok:M.best>=a.r,got:M.ach.includes(a.r),grp:'업적',give:()=>{M.gem+=a.gem;M.ach.push(a.r);return '보석 '+a.gem}}));
  const rank=o=>o.got?2:o.ok?0:1;return L.sort((a,b)=>rank(a)-rank(b)||b.pct-a.pct)};
 const draw=()=>{const L=items(),can=L.filter(o=>o.ok&&!o.got).length;
 show(`<h2>퀘스트</h2><p class="sm">매일 새로 바뀌어요 · 받을 수 있는 보상 <b style="color:#ff8838">${can}</b>개</p>${can>1?'<button class="b yel bounce" id="qall">모두 받기 ('+can+')</button>':''}
  <div class="qlist">${L.map(o=>`<div class="row qrow ${o.got?'done':o.ok?'ready':''}" id="r_${o.id}"><div class="t">${o.n} <small class="qg">${o.grp}</small><small>${o.sub}</small><span class="qbar"><i style="width:${Math.round(o.pct*100)}%"></i></span></div><button class="b ${o.got?'gray':'yel'}" id="${o.id}" ${!o.ok||o.got?'disabled':''}>${o.got?'완료':o.ok?'받기':Math.round(o.pct*100)+'%'}</button></div>`).join('')}</div>
  <button class="b mint" id="x">닫기</button>`);
  const m={x:()=>{hide();home()},qall:()=>{const g=items().filter(o=>o.ok&&!o.got);let i=0;g.forEach(o=>{const el=document.getElementById(o.id);const s=o.give();setTimeout(()=>popFx(el,'+'+s),i++*90)});saveMeta();SFX.win();setTimeout(draw,g.length*90+450)}};
  L.forEach(o=>{if(o.ok&&!o.got)m[o.id]=()=>{const el=document.getElementById(o.id);const s=o.give();saveMeta();SFX.coin();popFx(el,'+'+s);el.closest('.qrow').classList.add('claimed');setTimeout(draw,420)}});bind(m)};draw()}
function popFx(el,text){if(!el)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;const lay=document.createElement('div');lay.className='popfx';lay.style.left=x+'px';lay.style.top=y+'px';
 const C=['#ff9a56','#ffd23f','#7ad7ff','#a35cff','#5fe3a1'];for(let i=0;i<14;i++){const s=document.createElement('i');const a=i/14*Math.PI*2+Math.random()*.4,d=40+Math.random()*40;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=C[i%5];if(i%3===0)s.className='st';lay.appendChild(s)}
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
   if(done.size===16){const sec=(performance.now()-t0)/1000,rw=M.mini.n<3?Math.max(15,Math.round(60-moves*1.5-sec*.3)):0;if(SHELL_CFG.merge)M.pearl+=rw*(1+SHELL_CFG.rate);else{M.shell+=rw;M.pearl+=rw}M.mini.n++;qadd('minis',1);saveMeta();SFX.win();
    setTimeout(()=>{show(`<h2>성공!</h2><p>${moves}번 만에 다 찾았어요</p><p>조개 +${rw} · 진주 +${rw}</p><button class="b mint" id="x">좋아요</button>`);bind({x:()=>{hide();home()}})},500)}}
   else{lock=true;setTimeout(()=>{document.getElementById('g'+a).classList.remove('up');document.getElementById('g'+c).classList.remove('up');open=[];lock=false},700)}}}});
 bind({x:()=>{hide();home()}})}


/* ---------- 간식 테트리스 (표준 조작: ←→ 이동, ↓ 소프트, ↑/X 시계, Z 반시계, Space 하드, C/Shift 홀드) ---------- */
function tetrisGame(){const CW2=10,RH=20,SZ=19,DP=Math.min(3,devicePixelRatio||1);const bd=Array.from({length:RH},()=>Array(CW2).fill(-1));
 const SH=[[[0,1],[1,1],[2,1],[3,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]]];
 const COL=['#5ec8ff','#ffd23f','#c48cff','#4a7dff','#ffa94d','#5fe39a','#ff9147'],FR=[2,3,5,1,3,1,0];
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
 const draw=()=>{g.clearRect(0,0,CW2*SZ,RH*SZ);g.fillStyle='rgba(253,220,182,.12)';for(let x=1;x<CW2;x++)g.fillRect(x*SZ,0,1,RH*SZ);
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
 const end=()=>{over=true;removeEventListener('keydown',key);const rw=M.mini.n<3?Math.min(80,lines*3+Math.floor(score/300)):0;if(SHELL_CFG.merge)M.pearl+=rw*(1+SHELL_CFG.rate);else{M.shell+=rw;M.pearl+=rw}if(lines>(M.tetBest||0))M.tetBest=lines;M.mini.n++;qadd('minis',1);saveMeta();SFX.win();
  setTimeout(()=>{show(`<h2>끝!</h2><p>${lines}줄 · ${score}점 · 레벨 ${lvl}</p><p>${rw?'조개 +'+rw+' · 진주 +'+rw:'오늘 보상은 다 받았어요 (연습 모드)'}</p><button class="b yel" id="again">한 판 더</button><button class="b mint" id="x">닫기</button>`);bind({again:tetrisGame,x:()=>{hide();home()}})},400)};
 bind({x:()=>{over=true;removeEventListener('keydown',key);hide();home()},tz:()=>{rot(-1);draw()},tr2:()=>{rot(1);draw()},tD:()=>{hard();draw()},th2:()=>{doHold();draw()}});
 next();requestAnimationFrame(loop)}
/* ---------- 꾸미기 ---------- */
function decoPanel(){const draw=()=>{show(`<h2>기지 꾸미기</h2><p class="sm">꾸미기 소품은 홈에 놓이고, 하나하나 작은 영구 효과가 있어요</p><div style="display:flex;justify-content:center">${curHTML().split('</div>')[2]}</div></div>
 ${DECO.map(d=>{const own=M.deco.includes(d.id);return`<div class="row"><img class="ic" src="${src(d.img)}" alt=""><div class="t">${d.n}<small>${d.d}</small></div><button class="b ${own?'gray':'yel'}" id="d_${d.id}" ${own||(SHELL_CFG.merge?M.pearl:M.shell)<decoCost(d)?'disabled':''}>${own?'보유':(SHELL_CFG.merge?'진주 ':'조개 ')+fmt(decoCost(d))}</button></div>`}).join('')}<button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()}};DECO.forEach(d=>m['d_'+d.id]=()=>{if(M.deco.includes(d.id))return;const c=decoCost(d),w=SHELL_CFG.merge?'pearl':'shell';if(M[w]<c)return;M[w]-=c;M.deco.push(d.id);saveMeta();SFX.win();draw()});bind(m)};draw()}

/* ---------- 전투 중 창 ---------- */
function unitInfo(i){const c=G.cells[i];if(!c)return;const u=U[c.k];paused=true;const same=G.cells.filter(o=>o&&o.k===c.k).length;
 show(`<span id="big"></span><h2 style="color:${GC[u.g]}">${u.n}</h2><div class="chips"><span style="background:${GC[u.g]}">${gBadge(u.g,18)}${GN[u.g]}</span><span>${RC_N[u.rc]}</span><span>${ROLE_N[u.role]}</span><span>${TAGS[u.t].n}</span><span>Lv${ulv(c.k)}</span></div>
 <p class="sm">공격력 ${fmt(unitDmg(i))} · 초당 ${unitRate(i).toFixed(2)}회 · 같은 유닛 ${same}마리${u.hasMana?' · 게이지 '+Math.round(c.mana)+'%':''}</p>
 <div class="sks">${u.sks.map(skLine).join('')}</div>
 <p class="sm">${u.g<LEG?'같은 유닛끼리 끌어서 겹치면 합성 ('+(u.g===LEG-1?'성공 50%':'성공 100%')+')':'조합 재료로 쓰여요'}</p>
 ${(()=>{const dt=dyeTargets(i),fv=FG_UNIT[u.g],isMat=goalUsed(i);let s='';
   if(isMat)s+=`<p class="sm" style="color:#a35cff">목표 연성 재료예요</p>`;
   if(dt.length&&!c.lock)s+=`<p class="sm" style="margin:6px 0 0">목표 재료로 물들이기 · 코인 ${fmt(dyeCost(u.g))}</p>`+dt.slice(0,3).map((k,j)=>`<button class="b sky" id="dy${j}" style="font-size:15px;min-height:40px;padding:0 10px">→ ${U[k].n}</button>`).join('');
   if(fv&&!c.lock&&!isMat)s+=`<button class="b" id="offer" style="background:#a35cff;box-shadow:0 5px 0 #7a3fd0">연성 게이지에 바치기 +${fv}%</button>`;return s})()}
 <br><button class="b ${c.lock?'yel':'gray'}" id="lock">${icH(c.lock?'lock':'unlock','s')} ${c.lock?'잠금 해제':'잠금 (자동 합성·조합·정리 안 함)'}</button>
 <br><button class="b gray" id="sell">팔기 +${sellVal(u.g)}</button><button class="b mint" id="ok">닫기</button>`);slot('big',bigcv(c.k,60));
 const ex={lock:()=>{c.lock=c.lock?0:1;unitInfo(i)},offer:()=>{const ob=document.getElementById('offer');if(u.g>=4&&ob&&!ob.dataset.ok){ob.dataset.ok=1;ob.textContent='정말 바칠까요? 한 번 더';return}if(offerUnit(i)){hide();paused=false}}};dyeTargets(i).forEach((k,j)=>ex['dy'+j]=()=>{if(G.coins<dyeCost(u.g)){toast('코인이 모자라요');return}dyeUnit(i,k);hide();paused=false});bind(ex);
 bind({sell:()=>{const sb=document.getElementById('sell');if(c.lock&&sb&&!sb.dataset.lk){sb.dataset.lk=1;sb.textContent='잠긴 유닛이에요 · 그래도 팔기';sb.className='b';return}if(u.g>=3&&sb&&!sb.dataset.ok){sb.dataset.ok=1;sb.textContent='정말 팔까요? 한 번 더';sb.className='b';return}G.cells[i]=null;G.coins+=sellVal(u.g);SFX.coin();hide();paused=false},ok:()=>{hide();paused=false}})}
function upgPanel(){paused=true;const names=['평범·비범','진귀·영웅','전설 이상'];const draw=()=>{
 show(`<h2>강화</h2><p class="sm">이번 판 동안 등급 묶음 공격력 ×1.1씩 (곱연산) · 코인 ${fmt(G.coins)}</p>${names.map((n,i)=>`<div class="row"><div class="t">${n} <b>Lv.${G.upg[i]}</b><small>공격력 ×${fmt(Math.pow(1.1,G.upg[i])*100)/100>=100?fmt(Math.pow(1.1,G.upg[i])):Math.pow(1.1,G.upg[i]).toFixed(2)}</small></div><button class="b" id="u${i}" ${G.coins<upgCost(i)?'disabled':''}>${fmt(upgCost(i))}</button></div>`).join('')}<button class="b mint" id="ok">닫기</button>`);
 bind({u0:()=>buy(0),u1:()=>buy(1),u2:()=>buy(2),ok:()=>{hide();paused=false}})};const buy=i=>{if(G.coins<upgCost(i))return;G.coins-=upgCost(i);G.upg[i]++;SFX.coin();draw()};draw()}
// 간편 조합 (v105c): 만들 수 있는 것 먼저 정렬 · "만들 수 있는 것만" 보기 · 한 번에 모두 만들기(목표 먼저, 높은 등급 먼저, 잠금 재료는 안 씀)
// 모두 만들기(v105d): 공통 검증 계획 → 신수 이상 재료나 코인 절반 넘게 쓰면 결과를 미리 보여 주고 확인
function ocConfirm(title,body,okLabel,fn){show(`<h2>${title}</h2><p class="sm" style="line-height:1.6">${body}</p><div class="segs two"><button class="b yel" id="ocok">${okLabel}</button><button class="b mint" id="ocno">취소</button></div>`);bind({ocok:()=>{fn()},ocno:()=>{hide();paused=false}})}
function ocCraftAll(){const p=ocCraftPlan();if(!p.steps.length){toast('지금 가능한 조합 없음',1.8);return}
 const go=()=>{const r=ocCraftRun(p);if(r.done){SFX.win();toast('조합 '+r.done+'번 완료'+(r.stop?' · 판이 바뀌어 나머지는 멈췄어요':''),1.8)}hide();paused=false};
 if(!p.confirm){go();return}
 const cnt={};p.steps.forEach(s=>cnt[s.k]=(cnt[s.k]||0)+1);const rc={};p.rare.forEach(k=>rc[k]=(rc[k]||0)+1);
 ocConfirm('한 번에 만들기 · 미리 보기',`만들 것: ${Object.entries(cnt).map(([k,n])=>`<b style="color:${GC[U[k].g]}">${U[k].n}</b>${n>1?'×'+n:''}`).join(', ')}<br>코인 -${fmt(p.cost)} (남는 코인 ${fmt(G.coins-p.cost)})${p.rare.length?`<br>재료로 쓰이는 신수 이상: ${Object.entries(rc).map(([k,n])=>U[k].n+(n>1?'×'+n:'')).join(', ')}`:''}<br><small>잠긴 유닛·목표 조합 재료는 쓰지 않아요</small>`,'모두 만들기',go)}
function craftAllNow(){let n=0;for(let guard=0;guard<20;guard++){const list=RECIPES.filter(r=>recipeOK(r)&&canCraft(r)).sort((a,b)=>(b.k===M.goal)-(a.k===M.goal)||U[b.k].g-U[a.k].g);if(!list.length)break;craft(list[0]);n++}return n}
function recipePanel(){paused=true;let ny07Grade=null;
function mountRecipePanel(panel,previous,gradeNames,setGrade){
 if(!panel||panel.classList.contains('ny07-recipe-panel'))return previous;
 const title=panel.querySelector('h2'),close=panel.querySelector('#ok'),xb=panel.querySelector('#xb'),practice=panel.querySelector('#firstPractice'),call=panel.querySelector('#call'),only=panel.querySelector('#ronly');
 if(!title||!close||!xb||!practice||!call||!only||[title,close,xb,practice].some(n=>n.parentNode!==panel))return previous;
 const rows=Array.from(panel.children).filter(n=>n.hasAttribute('data-ny07-grade'));
 const originalRows=Array.from(panel.children).filter(n=>n.querySelector('.recipe'));
 if(rows.length!==originalRows.length||rows.some(n=>!originalRows.includes(n)))return previous;
 const groups=new Map();for(const row of rows){const key=row.getAttribute('data-ny07-grade');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row)}
 const grades=[...groups.keys()].sort((a,b)=>a==='secret'?1:b==='secret'?-1:Number(a)-Number(b));
 const goal=rows.find(n=>n.getAttribute('data-ny07-goal')==='1'),ready=rows.find(n=>n.getAttribute('data-ny07-ready')==='1');
 let selected=groups.has(previous)?previous:(goal||ready)?.getAttribute('data-ny07-grade')||(groups.has('5')?'5':grades[0]||null);
 const doc=panel.ownerDocument,make=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n};
 const head=make('header','ny07-recipe-head'),top=make('div','ny07-recipe-top'),filter=make('div','ny07-recipe-filter'),body=make('div','ny07-recipe-body');
 body.tabIndex=0;body.setAttribute('aria-label','조합 내용');
 const label=make('label');label.htmlFor='ny07_recipe_grade';label.textContent='결과 등급';
 const picker=make('select');picker.id='ny07_recipe_grade';picker.setAttribute('aria-label','결과 등급');
 for(const grade of grades){const option=make('option');option.value=grade;option.textContent=(grade==='secret'?'비밀':(gradeNames[Number(grade)]||'등급 '+grade))+' · '+groups.get(grade).length+'종';picker.appendChild(option)}
 if(!grades.length){const option=make('option');option.textContent='표시할 조합 없음';picker.appendChild(option);picker.disabled=true}
 filter.append(label,picker);
 const hasPractice=practice.children.length>0||practice.textContent.trim().length>0;
 if(hasPractice){const jump=make('button','b gray ny07-practice-jump');jump.type='button';jump.textContent='연습';jump.addEventListener('click',()=>{body.scrollTop=0;practice.scrollIntoView({block:'nearest',inline:'nearest'})});filter.appendChild(jump)}
 const hint=make('p','sm ny07-recipe-count');hint.setAttribute('aria-live','polite');
 const oldNodes=Array.from(panel.childNodes);top.append(title,close);head.append(top,filter,hint);
 for(const n of oldNodes)if(n!==title&&n!==close&&n!==xb)body.appendChild(n);
 panel.append(head,body);panel.classList.add('ny07-recipe-panel');
 function paint(jump){
  for(const [grade,list] of groups)for(const row of list)row.hidden=grade!==selected;
  if(selected!==null)picker.value=selected;
  hint.textContent=selected===null?'표시할 조합이 없어요. 전체 보기를 확인하세요.':groups.get(selected).length+'종';
  if(jump&&selected!==null){const row=groups.get(selected)[0];body.scrollTop+=row.getBoundingClientRect().top-body.getBoundingClientRect().top}
 }
 picker.addEventListener('change',()=>{if(!panel.isConnected||!groups.has(picker.value))return;selected=picker.value;setGrade(selected);paint(true)});
 paint(previous!==null);return selected;
}
const draw=()=>{let vis=RECIPES.filter(r=>!r.hid||M.found.includes(r.k)||canCraft(Object.assign({},r,{c:0})));
 const can=r=>!!canCraft(r)&&recipeOK(r);vis=vis.slice().sort((a,b)=>can(b)-can(a)||(b.k===M.goal)-(a.k===M.goal)||U[b.k].g-U[a.k].g);if(M.rcOnly)vis=vis.filter(can);const nCan=RECIPES.filter(can).length;
 const gr=goalRecipe(),gl=goalLeaves(),fc=fgCoinCost();
 const goalBox=gr?`<div class="row" style="flex-direction:column;align-items:stretch;box-shadow:0 0 0 3px #c79bff inset;background:#faf5ff"><b>목표 신수 · ${U[gr.k].n}</b><small>연성 게이지 ${Math.floor(G.fg||0)}% · 다 차면 부족한 재료 하나가 확정으로 와요</small><span class="qbar"><i style="width:${Math.min(100,G.fg||0)}%;background:#a35cff"></i></span><small>${gl.length?'아직 필요한 재료: '+[...new Set(gl)].map(k=>{const n=gl.filter(x=>x===k).length;return `<b style="color:${GC[U[k].g]}">${U[k].n}${n>1?' ×'+n:''}</b>`}).join(', '):'재료가 모두 모였어요! 아래에서 만들어요'}</small><small style="color:#7a675a">소환할 때 같은 등급이면 필요한 재료가 더 잘 나와요 · 유닛을 눌러 물들이기·바치기</small><div class="segs two"><button class="b yel" id="fgc" ${G.coins<fc||(G.fg||0)>=100?'disabled':''}>코인 넣기 +10% · ${fmt(fc)}</button><button class="b gray" id="gx">목표 풀기</button></div></div>`:RECIPES.some(r=>!r.hid&&recipeOK(r))?`<p class="sm" style="color:#a35cff">만들고 싶은 신수의 "목표로" 버튼을 누르면 재료가 더 잘 나오고 연성 게이지가 생겨요</p>`:(()=>{const r=RECIPES.filter(x=>!x.hid&&U[x.k].g===5).map(x=>[x,x.need.filter(n=>M.un.includes(n)).length]).sort((a,b)=>b[1]-a[1])[0];return r?`<div class="row" style="flex-direction:column;align-items:stretch;box-shadow:0 0 0 3px #c79bff inset;background:#faf5ff"><b>첫 신수 도전 · ${U[r[0].k].n}</b><small>재료: ${r[0].need.map(n=>`<b style="color:${M.un.includes(n)?'#22a06b':'#a8968a'}">${U[n].n}</b>`).join(' + ')}</small><small>신수 카드는 고급 뽑기에서 나와요 · 지금 ${GPITY-(M.gpity||0)}번 안에 확정 · 고급 뽑기권은 맵 보스·보스 탑·상점에서</small></div>`:''})();
 show(`<h2>조합</h2><div id="firstPractice"></div><details><summary>전투 소환·합성 확률 보기</summary>전투 코인 소환 기본 확률 · ${SUMMON_P.map((p,i)=>GN[i]+" "+p+"%").join(" · ")}<br>보유 카드·덱·목표·보정에 따라 실제 결과가 달라집니다. 같은 등급 합성의 다음 등급 성공률 · ${MERGE_OK.slice(0,4).map((p,i)=>GN[i]+" → "+GN[i+1]+" "+p*100+"%").join(" · ")}. 특정 카드 확률과 별개입니다.</details><b>재료 다 모이면 100% 완성!</b><p class="sm">코인 ${fmt(G.coins)}</p>${goalBox}<div class="segs two"><button class="b yel" id="call" ${nCan?'':'disabled'}>⚡ 전부 합성 ${nCan}</button><button class="b ${M.rcOnly?'sky':'gray'}" id="ronly">${M.rcOnly?'전체 보기':'✓ 가능만'}</button></div>${vis.map((r,ri)=>{const ok=!!canCraft(r)&&recipeOK(r),secret=r.hid&&!M.found.includes(r.k);
  return`<div class="row" data-ny07-grade="${r.hid?'secret':U[r.k].g}" data-ny07-ready="${ok?1:0}" data-ny07-goal="${!secret&&M.goal===r.k?1:0}" style="flex-direction:column;align-items:stretch"><div class="recipe">${r.need.map(n=>`<span class="${G.cells.some(c=>c&&c.k===n)?'ok':''}"><i id="r${ri}_${n}"></i>${U[n].n}</span>`).join('<b>+</b>')}<b>=</b><span class="${ok?'ok':''}"><i id="r${ri}"></i>${secret?'???':U[r.k].n}</span></div>
  <p class="sm" style="margin:2px 0 4px">${secret?'무언가 일어날 것 같아요…':U[r.k].d}<br>${secret?"":(!recipeOK(r)?(UNLOCK_CFG.craftUnlock.includes(U[r.k].g)?"결과 카드 또는 모든 재료 카드 필요 · ":"결과 카드 필요 · "):"")}${r.need.some(k=>!G.cells.some(c=>c?.k===k))?"전장 재료 부족 · ":""}${G.coins<r.c?(r.c-G.coins)+"코인 부족 · ":""}${craftLockUse(r).length?"잠금 재료 소비 주의 · ":""}재료 자리에 배치하며 큰 유닛은 공간 부족 시 대기합니다.</p><button class="b yel" id="c${ri}" ${ok?'':'disabled'}>${secret?'비밀 조합 시도':'만들기'} · 코인 ${r.c}</button>${!secret&&recipeOK(r)?`<button class="b ${M.goal===r.k?'':'gray'}" id="g${ri}" style="${M.goal===r.k?'background:#a35cff;box-shadow:0 5px 0 #7a3fd0':''}">${M.goal===r.k?'목표 중':'목표로'}</button>`:''}</div>`}).join('')}<button class="b mint" id="ok">닫기</button>`);
 globalThis.NyamFirstJourney?.practice?.(); vis.forEach((r,ri)=>{r.need.forEach(n=>slot('r'+ri+'_'+n,ucv(n,23)));if(!(r.hid&&!M.found.includes(r.k)))slot('r'+ri,ucv(r.k,23))});
 const m={call:()=>ocCraftAll(),ronly:()=>{M.rcOnly=!M.rcOnly;saveMeta();draw()},ok:()=>{hide();paused=false},gx:()=>{M.goal=null;saveMeta();draw()},fgc:()=>{const c2=fgCoinCost();if(G.coins<c2||(G.fg||0)>=100)return;G.coins-=c2;fgAdd(10);SFX.coin();draw()}};vis.forEach((r,ri)=>{m['c'+ri]=()=>{const lk=craftLockUse(r);if(lk.length){ocConfirm('잠긴 유닛을 재료로 써요','<b>'+lk.map(k=>U[k].n).join(', ')+'</b>이(가) 재료로 사라져요. 만들까요?','만들기',()=>{craft(r);hide();paused=false})}else{craft(r);hide();paused=false}};m['g'+ri]=()=>{M.goal=M.goal===r.k?null:r.k;saveMeta();draw()}});bind(m);ny07Grade=mountRecipePanel(ov.querySelector('.pn'),ny07Grade,GN,value=>{ny07Grade=value})};draw()}
function synPanel(){paused=true;calcBuffs();const ids=new Set(G.cells.filter(c=>c).map(c=>c.k));const B=G.B,pc=v=>'+'+Math.round(v*100)+'%';const buffs=[['캐릭터 강화',`공격력 ${pc(hval('atk'))} · 공속 ${pc(hval('spd'))} · 치명 ${pc(hval('crit'))}`],['전체 공격력',pc(B.gd||0)],['전체 공격속도',pc(B.gs||0)],['치명타 확률',pc(B.crit||0)],['보스 추가 피해',pc(B.boss||0)],['둔화',pc(B.slow||0)],['진행 중 버프',[G.buffT>0?'응원 '+Math.ceil(G.buffT)+'초':'',G.hbuffT>0?'캐릭터 기술 '+Math.ceil(G.hbuffT)+'초':'',G.goldT>0?'황금 비 '+Math.ceil(G.goldT)+'초':''].filter(x=>x).join(' · ')||'없음']];show(`<h2>${icH('sword')} 전투력 ${fmt(battlePower())}</h2><div class="bfl">${buffs.map(b=>`<div><span>${b[0]}</span><b>${b[1]}</b></div>`).join('')}</div><h2 style="font-size:20px;margin-top:10px">시너지</h2><p class="sm" style="margin-top:0"><b>유닛 조합표</b> · 판 위에 모이면 발동</p>${COMBOS.map(c=>{const n=c.need.filter(k=>ids.has(k)).length,on=n>=(c.min||c.need.length);return`<div class="row" style="${on?'outline:3px solid #ffd23f':''}"><div class="t">${on?icH('check','s')+' ':''}${c.n} <small>${c.need.map(k=>`<span style="${ids.has(k)?'color:#22a06b':''}">${U[k].n}</span>`).join(' + ')} · ${c.d}</small></div></div>`}).join('')}<p class="sm"><b>계열 시너지</b></p><p class="sm">판 위의 서로 다른 유닛 수로 발동해요</p>${Object.keys(TAGS).map(t=>{const s=G.B.syn[t],T2=TAGS[t];return`<div class="row" style="${s.l?'outline:3px solid '+T2.c:''}"><img class="ic" src="${src(T2.ic)}" alt=""><div class="t">${T2.n} ${s.n}종 ${s.l?'· 단계 '+s.l:''}<small>${T2.th.map((n,i)=>`<span style="${s.l>i?'color:'+T2.c:''}">${n}종 ${T2.d[i]}</span>`).join(' / ')}</small></div></div>`}).join('')}<button class="b mint" id="ok">닫기</button>`);bind({ok:()=>{hide();paused=false}})}
function pausePanel(){paused=true;
 const owner={run:G,meta:M,profile:PROF},current=()=>state==='play'&&G===owner.run&&M===owner.meta&&PROF===owner.profile;
 const stay=()=>{if(current())resume()};
 const saveStatus=()=>{
  let runOK=false,metaOK=false;try{runOK=saveRun()===true}catch(e){}try{metaOK=saveMeta()===true}catch(e){}
  const pre=!!G&&G.r===0&&G.startR===1&&G.phase==='pre'&&G.mode!=='tower'&&G.mode!=='daily',special=!!G&&(G.mode==='tower'||G.mode==='daily'),memory=!!window.__PK_MEMSTORE;
  const blocked=!!(SAVE.ro||SAVE.locked||SAVE.suspend),saved=runOK&&metaOK&&!pre&&!special&&!memory&&!blocked&&!SAVE.fails&&!SAVE.metaFail;
  let text=pre?'첫 전투 전 준비 상태는 아직 저장되지 않아요. 홈으로 나가면 지금 소환한 유닛과 사용한 코인 상태를 이어갈 수 없어요.':special?'보스 탑과 오늘의 도전은 진행 중인 판의 이어하기를 지원하지 않아요.':saved?'현재 판을 저장했어요. 홈에서 이어하기로 계속할 수 있어요.':'현재 판의 저장을 확인하지 못했어요. 홈으로 나가면 최근 진행을 잃거나 이전 저장으로 돌아갈 수 있어요.';
  const warning=SAVE.ro?'다른 창에서 실행 중이라 이 창은 저장하지 않아요.':SAVE.locked?'저장 기록 확인이 필요해 지금은 저장이 잠겨 있어요.':SAVE.suspend?'지금은 저장이 잠시 중단된 상태예요.':memory?'이 브라우저는 임시 보관만 가능해요. 창을 닫거나 새로고침하면 기록이 사라져요.':!metaOK||SAVE.metaFail?'계정 정보도 저장을 확인하지 못했어요.':(!runOK&&!pre&&!special)||SAVE.fails?'진행 중인 판의 저장을 확인하지 못했어요.':'';
  if(warning)text+='<br><b style="color:#d23">'+warning+'</b>';
  return {saved,pre,special,text,problem:!!warning};
 };
 const goHome=()=>{if(!current())return;paused=true;const s=saveStatus();if(s.saved){home();return}
  show(`<h2>홈으로 나갈까요?</h2><p class="sm" style="line-height:1.6">${s.text}</p><p>취소하면 지금 판을 계속할 수 있어요.</p><div class="segs two"><button class="b mint" id="x">취소 · 계속하기</button><button class="b gray" id="leave">${s.pre?'준비 상태 버리고 홈으로':'이어하기 보장 없이 홈으로'}</button></div>${!s.pre&&!s.special?'<button class="b" id="retry">저장 다시 확인</button>':''}`);
  bind({x:stay,leave:()=>{if(current())home()},retry:()=>{if(current())pausePanel()}})
 };
 const saved=saveStatus();
 show(`<h2>잠깐 멈췄어요</h2><p>라운드 ${G.r} · 처치 ${fmt(G.kills)}<br><span class="sm">${saved.text}</span></p>${saved.problem?'<button class="b" id="svx" style="background:#d23;box-shadow:0 5px 0 #a11">저장 코드 복사</button><br>':''}<button class="b mint" id="go" style="font-size:22px;padding:14px 40px">▶ 계속하기</button><br><button class="b gray" id="how">방법</button><button class="b gray" id="snd">${icH("sound","s")} 소리·화면</button><br>${canSettle()?`<br><button class="b" id="settle" style="background:#a35cff;box-shadow:0 5px 0 #7a3fd0;flex-direction:column;gap:0;padding:6px 16px;width:86%">${settleCl()}라운드까지 정산하고 쉬기<small>진주 +${fmt(Math.max(0,pearlFor(settleCl())-(G.paid||0)))} · 판은 그대로 남아요</small></button>`:`<p class="sm">25라운드를 깰 때마다 중간 정산을 받고 쉬어 갈 수 있어요${G.paidCl?' (지난 정산 '+G.paidCl+'라운드)':''}</p>`}<br><button class="b" id="gohome">${saved.saved?'홈으로 (저장됨)':saved.pre?'홈으로 (준비 상태 미저장)':'홈으로 (이어하기 확인 필요)'}</button><button class="b gray" id="quit">포기하고 정산</button>`);
 bind({svx:()=>savePanel(pausePanel),go:stay,how:()=>{howPanel()},snd:()=>sndPanel(pausePanel),gohome:goHome,quit:()=>endRun(false),settle:()=>{if(!current())return;const r=settleNow();if(!r)return;const s=saveStatus();show(`<h2>${s.saved?'중간 정산 완료':'중간 정산 결과'}</h2><p>${r.cl}라운드까지 · 진주 <b>+${fmt(r.v)}</b>${r.gm?' · 보석 +'+r.gm:''}</p><p class="sm">${s.text}</p><button class="b mint" id="h">홈으로</button><button class="b gray" id="c">계속하기</button>`);bind({h:goHome,c:stay,x:stay})}})}
function mvpHTML(){const d=G.dmgBy||{},ks=Object.keys(d).filter(k=>U[k]).sort((a,b)=>d[b]-d[a]);if(!ks.length)return '';const k=ks[0],u=U[k],tot=Object.values(d).reduce((a,b)=>a+b,0)||1,pc=Math.round(d[k]/tot*100);
 const hasUC=window.AV&&AV['a/uc_'+k+'.webp'],img=hasUC?`<img src="${src('uc_'+k)}" style="width:118px;height:118px;object-fit:contain;filter:drop-shadow(0 4px 10px ${GC[u.g]})" alt="">`:`<div style="width:110px;height:110px;background:url(${src('us_'+k)}) 0 0/400% 200% no-repeat;filter:drop-shadow(0 4px 8px ${GC[u.g]})"></div>`;
 const rest=ks.slice(1,3).map(x=>`${U[x].n} ${Math.round(d[x]/tot*100)}%`).join(' · ');
 return `<div class="row" style="flex-direction:column;align-items:center;gap:2px;background:radial-gradient(circle at 50% 40%,${GC[u.g]}33,#fffaf0 70%);box-shadow:0 0 0 2px ${GC[u.g]}88 inset"><small style="color:#a0602a;font-size:12px">이번 판 최고 활약</small>${img}<b style="font-size:17px;color:${GC[u.g]}">${u.n}</b><small style="font-size:12px">전체 피해의 ${pc}%${rest?' · '+rest:''}</small></div>`}
function endRun(win){if(state!=='play')return;
 if(G.mode==='tower'){state='over';paused=true;const f=G.st.floors||0,pearl=f*20;M.pearl+=pearl;saveMeta();SFX.boom();
  show(`<h2>보스 탑 ${f}층까지!</h2><p>최고 기록 ${M.towerBest||0}층</p><div class="row">${TKI()}<div class="t">뽑기권 +${G.st.tk}${G.st.gtk?' · 고급 +'+G.st.gtk:''}${G.st.gems?' · 보석 +'+G.st.gems:''}<small>진주 +${pearl}</small></div></div><p class="sm">덱을 바꾸거나 카드를 강화해서 더 높이!</p><button class="b" id="h">홈으로</button>`);bind({h:home});return}
 state='over';paused=true;vib(win?[60,40,60,40,120]:120);
 // W-02: 종료 정산 영수증(M.settle[runTag].end)을 지급과 같은 메타 저장에 기록 → 판 삭제 전 강제 종료돼 같은 판을 다시 끝내도 재지급 없음. 판 삭제는 지급 저장이 확인된 뒤(P2-6)
 const S=G.mode==='daily'||G.daily?null:settleRec(),again=!!(S&&S.end);if(S){G.paid=Math.max(G.paid||0,S.paid);G.st.gemsPaid=Math.max(G.st.gemsPaid||0,S.gems)}
 const cl=Math.max(0,G.r-(G.boss?1:0)-G.startR+1),pearl=again?0:Math.max(0,pearlFor(cl)-(G.paid||0));
 const newMaps=Math.floor((G.r-(G.boss?1:0))/100);if(newMaps>M.maps)M.maps=Math.min(10,newMaps);
 if(!again){M.pearl+=pearl;M.gem+=Math.max(0,(G.st.gems||0)-(G.st.gemsPaid||0));M.best=Math.max(M.best,G.r);M.runs++;{const L=LIFE();L.kills+=G.kills||0;L.merges+=G.st.merges||0}qadd('runs',1);qadd('merges',G.st.merges);qadd('summons',G.st.summons);qadd('bosses',G.st.bosses);if(S){S.end=1;S.paid=Math.max(S.paid,pearlFor(cl))}}
 {const ok=saveMeta();if(ok!==false&&!(G.mode==='daily'||G.daily))store.del(KR())}
 win?SFX.vic():SFX.boom();
 const resultOwner={meta:M,profile:PROF};const renderResult=()=>{if(resultOwner.meta!==M||resultOwner.profile!==PROF){home();return}
 show(`<span id="big"></span><h2>${win?'1000라운드 정복!':G&&G.dailyWin?'오늘의 도전 성공!':'서리꾼에게 간식을 뺏겼어요'}</h2><p>라운드 <b>${G.r}</b> · 처치 <b>${fmt(G.kills)}</b></p>${mvpHTML()}${G.st.eq?`<p class="sm">${icH("shield","s")} 장비 ${G.st.eq}개 획득 · 최고 <b style="color:${GC[G.st.eqBest]}">${gnH(G.st.eqBest)}</b> (캐릭터 › 장비)</p>`:''}${G.daily?(G.dailyWin?`<div class="row" style="background:#fefbf4"><div class="t">${icH("star","s")} 오늘의 도전 성공!<small>${G.dailyFirst?'진주 +300 · 보석 +5 · 뽑기권 +2'+(G.dailyPet?' · '+G.dailyPet:''):'오늘 보상은 이미 받았어요 (내일 새 도전!)'}</small></div></div>`:`<p class="sm">오늘의 도전: 30라운드까지 버티면 성공이에요</p>`):''}
 <div class="row"><img class="ic" src="${gxSrc('ic_currency_pearl','u_rw_coin')}" alt=""><div class="t">진주 +${fmt(pearl)}<small>깬 라운드 ${cl}</small></div></div>${G.st.gems?`<div class="row"><img class="ic" src="${src('ui_gem')}" alt=""><div class="t">보석 +${G.st.gems}</div></div>`:''}
 ${G.st.tk||G.st.gtk?`<div class="row">${TKI()}<div class="t">뽑기권 +${G.st.tk}${G.st.gtk?' · 고급 +'+G.st.gtk:''}<small>홈의 뽑기에서 새 유닛을!</small></div></div>`:''}${G.daily?'<p class="sm">뽑기로 유닛을 모으고, 카드에서 강화·덱을 바꿔 다시 도전해요</p>':goalCardHTML(2)}<button class="b" id="h">홈으로</button>`);slot('big',bigcv(U[M.deck[4][0]]?M.deck[4][0]:'u32',50));bind(goalBind({h:home},renderResult))};renderResult()}

function eventGift(fromMail,quiet){const pick=g=>UD.filter(u=>u.id!=='u65'&&u.g===g&&!M.un.includes(u.id)).sort(()=>Math.random()-.5).slice(0,2).map(u=>u.id);const got=[...pick(LEG),...pick(3)];
 if(quiet){got.forEach(k=>{M.un.push(k);const gg=U[k].g;M.deck[gg]=M.deck[gg].filter(x=>M.un.includes(x));if(M.deck[gg].length>=DECK_SLOTS[gg])M.deck[gg].shift();M.deck[gg].push(k)});return}
 got.forEach(k=>{M.un.push(k);const gg=U[k].g;M.deck[gg]=M.deck[gg].filter(x=>M.un.includes(x));if(M.deck[gg].length>=DECK_SLOTS[gg])M.deck[gg].shift();M.deck[gg].push(k)});M.evt1=1;saveMeta();SFX.win();
 show(`<div class="gbg gacha"><i></i><i></i><i></i></div><h2>오픈 기념 이벤트!</h2><p>전설 2마리 + 영웅 2마리를 선물로 드려요<br><span class="sm">덱에 바로 넣어 두었어요 · 영웅 이상은 뽑기로 얻은 카드만 쓸 수 있어요</span></p><div class="cgrid" style="grid-template-columns:repeat(2,110px);justify-content:center">${got.map(k=>cardHTML(k,'','e')).join('')}</div><button class="b yel" id="x">고마워요!</button>`);
 fillCards(got,k=>cardPanel(k),'e');bind({x:()=>{fromMail?mailPanel():(hide(),home())}})}
function afterLogin(){const rr0=store.get(KR());M.mail=M.mail||[];if(!M.evt1){M.evt1=1;M.mail.push({id:'evt1',t:'오픈 기념 이벤트 선물',d:'전설 2마리 + 영웅 2마리',k:'evt'});saveMeta();home();toast2('선물함에 선물이 도착했어요!')}
 if(M.lastDay!==today()){M.lastDay=today();M.mail.push({id:'d'+today(),t:'오늘의 출석 선물',d:'뽑기권 2장 · 진주 50',k:'daily'});saveMeta();home()}
 if(rr0&&rr0.r)contPrompt(rr0);else if(!M.seenHow){M.seenHow=1;saveMeta();setTimeout(()=>{if(state==='home'&&!ov.classList.contains('on')){if(ftueFresh())ftueWelcome();else howPanel()}},700)}}
function toast2(s){const e=document.createElement('div');e.className='htoast';e.textContent=s;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function mailPanel(){M.mail=M.mail||[];const draw=()=>{show(`<h2>선물함</h2>${M.mail.length?M.mail.map((m,i)=>`<div class="row"><img class="ic" src="${src('ic_m_mail')}" alt=""><div class="t">${m.t}<small>${m.d}</small></div><button class="b yel" id="m${i}">받기</button></div>`).join(''):'<p class="sm">받을 선물이 없어요</p>'}${M.mail.length>1?'<button class="b" id="all">모두 받기</button>':''}<button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()},all:()=>{M.mail.forEach((_,i)=>setTimeout(()=>popFx(document.getElementById('m'+i),'+'),i*80));setTimeout(()=>{while(M.mail.length)take(0,true);saveMeta();SFX.win();draw()},M.mail.length*80+300)}};M.mail.forEach((_,i)=>m['m'+i]=()=>{popFx(document.getElementById('m'+i),'받았어요!');setTimeout(()=>take(i),250)});bind(m)};
 const take=(i,quiet)=>{const ml=M.mail.splice(i,1)[0];if(!ml)return;if(ml.k==='evt'){saveMeta();if(!quiet){eventGift(true);return}else eventGift(true,true)}else if(ml.k==='daily'){M.tk.n+=2;M.pearl+=50;saveMeta();if(!quiet){SFX.coin();draw()}}};draw()}
function profPick(){show(`<h2>누가 할까요?</h2><p class="sm">사람마다 따로 저장돼요 (이 폰 기준)</p><div class="profs">${PROFS.map(p=>`<button class="prof ${p===PROF?'on':''}" id="p_${p}"><span>${icH('user')}</span>${p}</button>`).join('')}</div>`);
 const m={};PROFS.forEach(p=>m['p_'+p]=()=>{if(p===PROF){hide();home();afterLogin()}else{store.set(KP,p);location.reload()}});bind(m)}
function contPrompt(run){show(`<h2>하던 판이 있어요</h2><p>라운드 <b>${run.r}</b> · ${MAPS[mapOf(run.r)].n}</p><button class="b mint" id="y" style="font-size:22px;padding:14px 40px">▶ 이어하기</button><br><button class="b gray" id="n">나중에</button>`);bind({y:()=>{loadRun(store.get(KR()));play();paused=false},n:home})}
function resume(){hide();paused=false}
/* ---------- 시작 ---------- */
addEventListener('resize',()=>{fit();if(state==='home'&&!document.getElementById('load')&&!ov.classList.contains('on'))home()}); // 로딩 중(스크립트 다 읽기 전) resize는 그리지 않음 // W-02 P2-5: 열린 창·입력값 보존
fit();
applyTheme(M.theme||'fruit');loadAll(p=>{const e=document.getElementById('lp');if(e)e.textContent=Math.round(p*100);const b=document.getElementById('lb');if(b)b.style.width=Math.round(p*100)+'%'}).then(()=>{const go=()=>{document.getElementById('load').remove();questDay();home();requestAnimationFrame(loop);if(PROFS.length>1)profPick();else afterLogin()};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go,{once:true});else go()}); // 뒤 스크립트(tb.js·char.js 등)를 다 읽은 뒤 시작
if(!NSX&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
window.__G=()=>G;window.__D={step(n,dt){for(let i=0;i<n&&state==='play';i++)update(dt||1/30)},summon,mergeAt,craft,canCraft,RECIPES,U,dropFruit,upgCost,st:()=>state,newRun,play,M:()=>M};

const GFXD={auto:'폰 상태에 맞춰 알아서 조절 (버벅이면 잠깐 가볍게)',lo:'배터리 절약 · 번쩍임·흔들림·장식 줄임',mid:'선명도 조금 낮춤 · 연출은 그대로',hi:'가장 선명하게 · 최신 폰 추천'};
function sndPanel(back){const v=x=>Math.round((x==null?1:x)*100);
 show(`<h2>소리</h2><div class="row"><div class="t">배경음악 <b id="vbn">${v(M.vb)}</b></div><input type="range" id="vb" min="0" max="100" value="${v(M.vb)}" style="width:55%"></div>
 <div class="row"><div class="t">효과음 <b id="vsn">${v(M.vs)}</b></div><input type="range" id="vs" min="0" max="100" value="${v(M.vs)}" style="width:55%"></div>
 ${[['ui','버튼·코인'],['hit','전투·간식'],['big','필살기·잭팟']].map(([c,n])=>`<div class="row"><div class="t">효과음 · ${n} <b id="vc_${c}n">${v((M.vcat||{})[c])}</b></div><input type="range" id="vc_${c}" min="0" max="100" value="${v((M.vcat||{})[c])}" style="width:55%"></div>`).join('')}
 ${rmOK()?`<div class="row"><div class="t">새 효과음(시험)<small>들어 보고 고른 소리만 기존 소리 대신 나와요</small></div><button class="b ${M.sndNew?'yel':'gray'}" id="rm_on" style="min-width:70px">${M.sndNew?'켜짐':'꺼짐'}</button></div><button class="b sky" id="rm_pick">새 효과음 듣고 고르기 (${(M.sndOk||[]).length}/${RM_IDS.length})</button>`:''}
 <button class="b ${M.mute?'':'gray'}" id="mu">${M.mute?'소리 켜기':'모두 끄기'}</button><h2 style="margin-top:10px">한 번에 맞추기</h2>
 <div class="segs" style="grid-template-columns:repeat(4,1fr)">${[['fancy','고화질'],['comfy','균형'],['lite','절전'],['custom','내 설정']].map(([k,n])=>`<button class="b ${(M.preset||'custom')===k?'yel':'gray'}" id="ps_${k}" ${k==='custom'?'disabled':''}>${n}</button>`).join('')}</div><p class="sm" style="margin:2px 0 0">하나를 바꾸면 '내 설정'이 돼요 · 전투 결과는 어떤 설정이든 똑같아요</p>
 <h2 style="margin-top:10px">화면</h2>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">도움말<small>간결하게: 설명 글을 줄이고 수치·버튼만 · 손해 안내와 보호 확인은 그대로</small></div><div class="segs two"><button class="b ${M.uiMode==='pro'?'gray':'yel'}" id="um_g">상세</button><button class="b ${M.uiMode==='pro'?'yel':'gray'}" id="um_p">간단</button></div></div>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">그래픽<small id="gfxd">${GFXD[M.gfx||'auto']}</small></div><div class="segs">${['auto','lo','mid','hi'].map(q=>`<button class="b ${(M.gfx||'auto')===q?'yel':'gray'}" id="g_${q}">${{auto:'자동',lo:'낮음',mid:'보통',hi:'높음'}[q]}</button>`).join('')}</div></div>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">간식 방향<small>그림만 뒤집혀요 · 간식 크기·속도·합성 규칙은 똑같아요</small></div><div class="segs two"><button class="b ${M.fup?'gray':'yel'}" id="fd_dn">위에서 떨어뜨리기</button><button class="b ${M.fup?'yel':'gray'}" id="fd_up">아래에서 쏘아 올리기</button></div></div>
 <div class="row"><div class="t">큰 글씨<small>전체 글자 +10%</small></div><button class="b ${M.big?'yel':'gray'}" id="bg_" style="min-width:70px">${M.big?'켜짐':'꺼짐'}</button></div>
 <div class="row"><div class="t">기기 진동<small>보스·큰 간식·궁극기 때 짧게 떨려요 (안드로이드 등 지원 기기)</small></div><button class="b ${M.vib!==false?'yel':'gray'}" id="vib_" style="min-width:70px">${M.vib!==false?'켜짐':'꺼짐'}</button></div>
 <div class="row"><div class="t">화면 진동</div><button class="b ${M.noShake?'gray':'yel'}" id="shk_" style="min-width:70px">${M.noShake?'꺼짐':'켜짐'}</button></div>
 <div class="row"><div class="t">섬광 효과<small>필살기·대폭발 순간</small></div><button class="b ${M.noFlash?'gray':'yel'}" id="fls_" style="min-width:70px">${M.noFlash?'꺼짐':'켜짐'}</button></div>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">최종 간식 축하 길이<small>기본: 처음은 길게, 그 뒤는 짧게</small></div><div class="segs" style="grid-template-columns:repeat(4,1fr)">${[['','기본'],['short','짧게'],['full','보통'],['long','길게']].map(([k,n])=>`<button class="b ${(M.finLen||'')===k?'yel':'gray'}" id="fl_${k||'d'}">${n}</button>`).join('')}</div></div>
 <div class="row"><div class="t">조합 알림<small>만들 수 있는 조합의 재료 표시·조합 버튼 반짝임</small></div><button class="b ${M.rdyOff?'gray':'yel'}" id="rdy_" style="min-width:70px">${M.rdyOff?'꺼짐':'켜짐'}</button></div>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">모두 만들기 확인<small>이 등급 이상이 재료로 쓰이면 먼저 보여 주고 물어요(잠긴 유닛·목표 재료는 항상 보호)</small></div><div class="segs" style="grid-template-columns:repeat(3,1fr)">${[[5,'신수 이상'],[6,'천상 이상'],[7,'개천 이상']].map(([k,n])=>`<button class="b ${(M.ocRare||5)===k?'yel':'gray'}" id="or_${k}">${n}</button>`).join('')}</div></div>
 <div class="row"><div class="t">집중 모드<small>피해 숫자·안내 줄을 숨기고 중요한 알림만 · 전투 결과는 똑같아요</small></div><button class="b ${M.watch?'yel':'gray'}" id="wm" style="min-width:70px">${M.watch?'켜짐':'꺼짐'}</button></div>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">데미지 표시<small>신수가 잘 보이게 줄일 수 있어요 · 전투 결과는 똑같아요</small></div><div class="segs" style="grid-template-columns:repeat(3,1fr)">${[['all','전부'],['key','핵심만'],['off','끄기']].map(([k,n])=>`<button class="b ${(M.dmgNum||'all')===k?'yel':'gray'}" id="dn_${k}">${n}</button>`).join('')}</div></div>
 <div class="row" style="flex-wrap:wrap"><div class="t" style="flex:1 1 100%">자동 중 조합<small>자동 뽑기를 켜 두었을 때 조합할 수 있으면 · 잠긴 유닛은 재료로 안 써요</small></div><div class="segs" style="grid-template-columns:repeat(3,1fr)">${[['ask','멈추고 묻기'],['auto','알아서 만들기'],['off','하지 않기']].map(([k,n])=>`<button class="b ${(M.autoCraft||'ask')===k?'yel':'gray'}" id="ac_${k}">${n}</button>`).join('')}</div></div>
 <div class="row"><div class="t">저장 관리<small>저장 코드·파일로 옮기기 · 백업에서 되돌리기</small></div><button class="b sky" id="svm" style="min-width:70px">열기</button></div>
 <div class="row"><div class="t">성능 테스트<small>프레임 측정 · 기록 영향 없음</small></div><button class="b sky" id="pfm" style="min-width:70px">열기</button></div>
 <div class="row"><div class="t">개인정보 처리방침<small>수집 항목·보관·삭제 안내</small></div><a class="b gray" href="https://soneyn21-crypto.github.io/privacy.html" target="_blank" rel="noopener" style="min-width:70px;text-decoration:none">보기</a></div>
 <div class="row"><div class="t">자동 궁극기<small>캐릭터 궁극기를 기력이 차면 알아서 써요</small></div><button class="b ${M.autoPS?'yel':'gray'}" id="aps" style="min-width:70px">${M.autoPS?'켜짐':'꺼짐'}</button></div>
 <button class="b mint" id="x">닫기</button>`);
 const on=(id,k)=>{const e=document.getElementById(id);e.oninput=()=>{M[k]=e.value/100;document.getElementById(id+'n').textContent=e.value;if(M.mute){M.mute=false}bgmMute();if(k==='vs')SFX.coin()};e.onchange=saveMeta};on('vb','vb');on('vs','vs');['ui','hit','big'].forEach(c=>{const e=document.getElementById('vc_'+c);if(!e)return;e.oninput=()=>{M.vcat=M.vcat||{};M.vcat[c]=e.value/100;document.getElementById('vc_'+c+'n').textContent=e.value;M.preset='custom'};e.onchange=()=>{saveMeta();sp(c==='ui'?'coin':c==='big'?'jackpot':'sword_hit',.4,1)}});
 const rq=(keep)=>{if(!keep)M.preset='custom';saveMeta();if(typeof fit==='function')fit();sndPanel(back)};bind({g_auto:()=>{applyGfx('auto');rq()},g_lo:()=>{applyGfx('lo');rq()},g_mid:()=>{applyGfx('mid');rq()},g_hi:()=>{applyGfx('hi');rq()},fd_dn:()=>{M.fup=false;rq()},fd_up:()=>{M.fup=true;rq()},aps:()=>{M.autoPS=!M.autoPS;rq()},svm:()=>savePanel(()=>sndPanel(back)),ac_ask:()=>{M.autoCraft='ask';rq()},dn_all:()=>{M.dmgNum='all';rq()},wm:()=>{M.watch=!M.watch;document.body.classList.toggle('watch',!!M.watch);rq()},bg_:()=>{M.big=!M.big;document.body.classList.toggle('big',!!M.big);rq()},vib_:()=>{M.vib=M.vib===false?true:false;if(M.vib)try{navigator.vibrate&&navigator.vibrate(30)}catch(e){};rq()},dn_key:()=>{M.dmgNum='key';rq()},dn_off:()=>{M.dmgNum='off';rq()},ac_auto:()=>{M.autoCraft='auto';rq()},ac_off:()=>{M.autoCraft='off';rq()},pfm:()=>perfPanel(()=>sndPanel(back)),mu:()=>{M.mute=!M.mute;saveMeta();bgmMute();sndPanel(back)},x:()=>{saveMeta();back()},rm_on:()=>{M.sndNew=!M.sndNew;rq()},um_g:()=>{M.uiMode='guide';document.body.classList.remove('pro');rq(1)},um_p:()=>{M.uiMode='pro';document.body.classList.add('pro');rq(1)},rm_pick:()=>rmPickPanel(()=>sndPanel(back)),shk_:()=>{M.noShake=!M.noShake;rq()},fls_:()=>{M.noFlash=!M.noFlash;rq()},rdy_:()=>{M.rdyOff=!M.rdyOff;rq()},fl_d:()=>{M.finLen=null;rq()},fl_short:()=>{M.finLen='short';rq()},fl_full:()=>{M.finLen='full';rq()},fl_long:()=>{M.finLen='long';rq()},or_5:()=>{M.ocRare=5;rq()},or_6:()=>{M.ocRare=6;rq()},or_7:()=>{M.ocRare=7;rq()},
  ps_fancy:()=>{applyPreset('fancy');rq(1)},ps_comfy:()=>{applyPreset('comfy');rq(1)},ps_lite:()=>{applyPreset('lite');rq(1)}})}
// 설정 프리셋(v105d): 그림·연출만 바꾸고 전투 판정은 그대로. 바꾼 뒤 하나라도 손대면 '내 설정'
// 새 효과음 듣고 고르기: 기존 소리와 새 소리를 번갈아 듣고 쓸 것만 체크(M.sndOk)
const RM_NM={fruit_merge:'간식 합성',chain_merge:'연쇄 합성',summon:'소환(낮은 등급)',summon_rare:'소환(희귀·영웅)',summon_mythic:'소환(전설 이상)',rank_up:'등급 상승',beast_combo:'신수 조합 성공',enhance:'강화 성공',hit_normal:'일반 타격',hit_heavy:'강한 타격',hit_critical:'치명타',monster_defeat:'몬스터 처치',boss_arrival:'보스 등장',victory:'승리'};
const RM_OLD={fruit_merge:'honey_pop',chain_merge:'honey_pop',summon:'summon_open',summon_rare:'summon_rare',summon_mythic:'summon_mythic',rank_up:'merge_success',beast_combo:'level_up',enhance:'level_up',hit_normal:'monster_hit',hit_heavy:'hammer_hit',hit_critical:'critical',monster_defeat:'monster_defeat',boss_arrival:'boss_warning',victory:'victory',ult_water_hit:'water_splash',ult_fire_hit:'fire_hit',ult_lightning_hit:'lightning',ult_ice_hit:'freeze',ult_holy_hit:'magic_cast',ult_space_hit:'magic_cast',ult_earth_hit:'boss_stomp',ult_nature_hit:'wind_slash'};
const RM_FAM={water:'해양',fire:'화염',lightning:'번개',ice:'빙결',holy:'신성',space:'공간',earth:'대지',nature:'자연'};
function rmName(id){if(RM_NM[id])return RM_NM[id];const m=id.match(/^ult_(\w+)_(pre|hit)$/);return m?'궁극기 '+RM_FAM[m[1]]+(m[2]==='pre'?' 전조(새로 추가)':' 타격'):id}
function rmPickPanel(back){M.sndOk=M.sndOk||[];loadSnd&&loadSnd();const used=['fruit_merge','chain_merge','summon','summon_rare','summon_mythic','beast_combo','enhance','hit_critical','boss_arrival'].concat(RM_IDS.filter(x=>/_pre$/.test(x)));
 show(`<h2>새 효과음 고르기</h2><p class="sm">지금 게임에 연결된 소리만 고를 수 있어요(나머지는 다음 작업). ‘기존’과 ‘새’를 들어 보고 마음에 들면 체크</p>
 <div class="rmlist">${used.map(id=>`<div class="row"><div class="t">${rmName(id)}</div><span class="rmb">${RM_OLD[id]?`<button class="b sm gray" id="ro_${id}">기존</button>`:''}<button class="b sm sky" id="rn_${id}">새</button><button class="b sm ${M.sndOk.includes(id)?'yel':'gray'}" id="rc_${id}">${M.sndOk.includes(id)?'쓰기 ✓':'쓰기'}</button></span></div>`).join('')}</div>
 <div class="segs two"><button class="b sky" id="rall">모두 쓰기</button><button class="b gray" id="rnone">모두 빼기</button></div><button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{saveMeta();back()},rall:()=>{M.sndOk=used.slice();saveMeta();rmPickPanel(back)},rnone:()=>{M.sndOk=[];saveMeta();rmPickPanel(back)}};
 used.forEach(id=>{m['ro_'+id]=()=>sp(RM_OLD[id],.5,1);m['rn_'+id]=()=>sp('rm_'+id,.5,1);m['rc_'+id]=()=>{const i=M.sndOk.indexOf(id);if(i>=0)M.sndOk.splice(i,1);else M.sndOk.push(id);saveMeta();rmPickPanel(back)}});bind(m)}
function applyPreset(k){const P=SET_PRESET[k];if(!P)return;applyGfx(P.gfx);Object.assign(M,P.m);M.preset=k}

function lvAllPlan(){const lv={...M.lv},sh={...M.sh};let pearl=M.pearl,n=0;const L=(k)=>lv[k]||1;
 for(let guard=0;guard<500;guard++){let best=null,bc=1e18;for(const k of M.un){if(!U[k])continue;const need=2+L(k)*2,cost=0;if((sh[k]||0)>=need&&pearl>=cost&&cost<bc){bc=cost;best=[k,need,cost]}}
  if(!best)break;const[k,need,cost]=best;sh[k]-=need;pearl-=cost;lv[k]=L(k)+1;n++}return{lv,sh,pearl,n}}
function lvAllN(){return lvAllPlan().n}
function lvAll(after){const p0=totalPower(),pl=lvAllPlan();if(!pl.n)return;const ups=Object.keys(pl.lv).filter(k=>(pl.lv[k]||1)!==(M.lv[k]||1));M.lv=pl.lv;M.sh=pl.sh;M.pearl=pl.pearl;saveMeta();SFX.win();
 show(`<h2>모두 강화 완료!</h2><p class="pow big">${icH("sword")} ${fmt(p0)} → <b>${fmt(totalPower())}</b></p><div class="cgrid res">${ups.map((k,i)=>`<div class="rv g${U[k].g}" style="animation-delay:${Math.min(i,20)*.05}s;--gc:${GC[U[k].g]}">${cardHTML(k,'resc')}<span class="new">Lv${M.lv[k]}</span></div>`).join('')}</div><button class="b mint" id="x">좋아요</button>`);
 fillCards(ups,k=>cardPanel(k));bind({x:after||(()=>codexPanel('u'))})}
function powPanel(){const own=M.un.filter(k=>U[k]).sort((a,b)=>cardPower(b)-cardPower(a)),cb=colCombos();
 show(`<h2>전투력</h2><p class="pow big">${icH("sword")} <b>${fmt(totalPower())}</b></p><p class="sm">가진 카드를 강화하기만 해도, 보유 조합을 모아도 늘 올라요. 메인화면 사냥터·보스 탑·게임 모두에 적용돼요</p>
 ${lvAllN()?`<button class="b yel bounce" id="lvall">${icH("up","s")} 모두 강화 (${lvAllN()}번 가능)</button>`:''}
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

function eqStatTxt(it){const d=eqDef(it.s),f=(k,v)=>ST_NM[k]+' +'+(v*100).toFixed(1)+'%';return f(d.st,eqMain(it))+(it.sub?' · '+f(it.sub,eqSubV(it)):'')}
function eqScore(it){return EQ_GV[it.g]*(1+.12*it.lv)+(it.sub?.3:0)}
function gearToast(){const got=gearCheck();if(!got.length)return;got.sort((a,b)=>b.g-a.g);const x=got[0],mt=MOUNTS.includes(x),col=x.g===HID?'#ff6a3d':GC[x.g];if(mt)M.eqMt=x.id;else M.eqWg=x.id;saveMeta();
 show(`<div id="gcv" style="width:300px;height:330px;margin:-10px auto 0"></div><p class="sm" style="margin:0">새 ${mt?'탈것':'날개'} 획득!</p><h2 style="color:${col};margin:2px 0">${x.n}</h2><p class="sm">${gnH(x.g)} · 바로 ${mt?'타고':'달고'} 있어요 · 보유만 해도 능력치↑${got.length>1?'<br>외 '+(got.length-1)+'개 더 얻었어요!':''}</p><button class="b yel" id="x">멋져요!</button>`);SFX.win();bind({x:home});
 const box=document.getElementById('gcv'),c=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2.5);c.width=300*d;c.height=330*d;c.style.width='300px';c.style.height='330px';box.appendChild(c);const q=c.getContext('2d');const t0=performance.now();
 const fr=()=>{if(!c.isConnected)return;const t=(performance.now()-t0)/1000;q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,300,330);
  q.save();q.translate(150,170);q.rotate(t*.6);for(let i=0;i<14;i++){q.rotate(Math.PI/7);q.beginPath();q.moveTo(0,0);q.lineTo(-16,-230);q.lineTo(16,-230);q.closePath();q.fillStyle=i%2?col:'#fff6c8';q.globalAlpha=.25;q.fill()}q.restore();q.globalAlpha=1;
  const gr=q.createRadialGradient(150,190,10,150,190,150);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.beginPath();q.arc(150,190,150,0,7);q.fill();
  const k=Math.min(1,t/.5),bo=k<1?1-Math.pow(1-k,3)*Math.cos(k*9):1,sc=.3+.7*bo;
  const hs=heroSheet();if(hs){const w=150,h2=w*HERO_FAR,cw=hs.width/4,ch=hs.height/2,f=t>.6?5:0;q.save();q.translate(150,300);q.scale(sc,sc);gearRig(q,0,0,w,t,lf=>q.drawImage(hs,(f%4)*cw,Math.floor(f/4)*ch,cw,ch,-w/2,-h2-lf+(t>.6?-Math.abs(Math.sin(t*4))*6:0),w,h2));q.restore()}
  for(let i=0;i<10;i++){const a=t*1.4+i*.628,r=110+Math.sin(t*2+i)*12;q.globalAlpha=.5+.5*Math.sin(t*6+i);q.fillStyle=i%2?col:'#ffd23f';q.beginPath();q.arc(150+Math.cos(a)*r,190+Math.sin(a)*r*.7,3+(i%3),0,7);q.fill()}q.globalAlpha=1;
  if(t<.15){q.fillStyle='rgba(255,255,255,'+(1-t/.15)+')';q.fillRect(0,0,300,330)}requestAnimationFrame(fr)};fr()}

/* ---------- 스킨 ---------- */
function skinPanel(){M.skins=M.skins||[];M.skin=M.skin||{};const draw=()=>{
 show(`<h2>유닛 스킨</h2><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${curHTML()}</div>
 <p class="sm">스킨을 쓰면 게임판 · 사냥터 · 보스 탑 · 등장 컷인 모두 이 모습으로 나와요<br>가진 스킨 ${M.skins.length}개 · 친구 공격력 <b>+${Math.round(M.skins.length*SKIN_B*100)}%</b></p>
 <div class="skg">${SKINS.map(s=>{const u=U[s.k],own=M.skins.includes(s.id),on=M.skin[s.k]===s.id,can=M.gem>=s.p;
  return`<div class="skc ${on?'on':''}"><div class="skv"><img src="${src('uc_'+s.id)}" alt=""><img class="sko" src="${src('uc_'+s.k)}" alt=""></div><b>${s.n}</b><small>${gnH(u.g)} ${u.n}</small><small class="skd">${s.d}</small>
  ${own?`<button class="b ${on?'gray':'mint'}" id="k_${s.id}">${on?'원래대로':'쓰기'}</button>`:`<button class="b yel" id="k_${s.id}" ${can?'':'disabled'}><img class="icg" src="${src('ui_gem')}" alt="">${s.p}</button>`}</div>`}).join('')}</div>
 <p class="sm">작은 그림은 원래 모습이에요</p><button class="b mint" id="x">닫기</button>`,'skin');
 const m={x:()=>shopPanel()};SKINS.forEach(s=>m['k_'+s.id]=()=>{const own=M.skins.includes(s.id);
  if(!own){if(M.gem<s.p)return;M.gem-=s.p;M.skins.push(s.id);skinSet(s.k,s.id);SFX.win();G&&toast(s.n+' 스킨을 입었어요!')}
  else if(M.skin[s.k]===s.id)skinSet(s.k,null);else skinSet(s.k,s.id);saveMeta();draw()});bind(m)};draw()}

/* ---------- 저장 관리 ---------- */
function _fmtT(ts){if(!ts)return '-';const d=new Date(ts);return (d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}
function _sumTxt(m){const s=metaSum(m);return `진주 ${fmt(s.pearl)} · 보석 ${fmt(s.gem)} · 최고 ${s.best}R · 카드 ${s.cards}장`}
function _dl(name,text){const b=new Blob([text],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
function _copy(t,ok){(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(ok).catch(()=>{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();let r=false;try{r=document.execCommand('copy')}catch(e){}ta.remove();if(r)ok();else toast2('복사가 안 돼요 · 파일로 내보내기를 써 주세요')})}
function savePanel(back,mode){back=back||home;const st=SAVE.locked?'<b style="color:#d23">멈춤 (손상·복구 실패)</b>':SAVE.ro?'<b style="color:#d23">다른 창에서 실행 중</b>':SAVE.fails?'<b style="color:#d23">저장 실패 중</b>':'<b style="color:#22a06b">정상</b>';
 const bks=[['__bk1','최근 백업'],['__bk2','이전 백업'],['__boot','이번 실행 시작'],['__pre','가져오기·되돌리기 직전']].map(([k,n])=>[k,n,readBk(KM()+k)]).filter(x=>x[2]);
 const raw=localStorage.getItem(KM())||'';
 show(`<h2>저장 관리</h2><div class="row" style="flex-direction:column;align-items:stretch;text-align:left"><small>상태 ${st} · 마지막 저장 ${_fmtT(SAVE.lastOk)} · 형식 v${SAVE_VER} · ${(raw.length/1024).toFixed(1)}KB</small><small>${_sumTxt(M)} (${PROF})</small>${(()=>{if(!window.NyamSaveReview)return'';const kn=new Set(UD.map(u=>u.id)),a=NyamSaveReview.assessLocalSave(raw||null,'meta',kn),rr=NyamSaveReview.assessLocalSave(localStorage.getItem(KR()),'run');const t=x=>x.state==='compatible'||x.state==='absent'?'<b style="color:#22a06b">이상 없음</b>':'<b style="color:#c77">확인 필요 '+((x.issues||[x.code]).length)+'건</b>';return `<small>저장 점검(기기 안): 계정 ${t(a)} · 진행 중인 판 ${t(rr)}</small>${(a.issues||[]).length||(rr.issues||[]).length?`<small style="color:#888">${(a.issues||[]).concat(rr.issues||[]).slice(0,4).join(', ')} — 자동으로 고치지 않아요. 저장 코드를 받아 두세요</small>`:''}`})()}</div>
 <p class="sm">폰을 바꾸거나 브라우저 데이터를 지우기 전에 저장 코드나 파일을 꼭 받아 두세요.</p>
 <div class="segs two"><button class="b yel" id="sv_cp">저장 코드 복사</button><button class="b yel" id="sv_ex">파일로 내보내기</button></div>
 <div class="segs two" style="margin-top:6px"><button class="b sky" id="sv_im">코드 붙여넣기</button><button class="b sky" id="sv_fi">파일에서 가져오기</button></div><input type="file" id="sv_file" accept=".json,.txt,application/json,text/plain" style="display:none">
 <div id="sv_box"></div>
 ${bks.length?`<h2 style="margin-top:10px;font-size:18px">백업에서 되돌리기</h2>${bks.map(([k,n,b])=>`<div class="row"><div class="t">${n} · ${_fmtT(b.ts)}<small>${_sumTxt(b.m)}</small></div><button class="b gray" id="rb${k}" style="min-width:64px">되돌리기</button></div>`).join('')}`:''}
 <button class="b mint" id="x">닫기</button>`);
 const box=document.getElementById('sv_box');
 const code=()=>makeCode(PROF,M,store.get(KR()));
 const preview=r=>{if(r.err){box.innerHTML=`<p class="sm" style="color:#d23">${r.err}</p>`;return}const o=r.ok,dd=new Date(o.ts||0);
  box.innerHTML=`<div class="row" style="flex-direction:column;align-items:stretch;text-align:left;box-shadow:0 0 0 2px #ffbf2f inset"><b>가져올 저장 (${o.p||'?'} · ${_fmtT(o.ts)})</b><small>${_sumTxt(o.m)}${o.run?' · 하던 판 '+o.run.r+'R':''}</small><b style="margin-top:4px">지금 저장 (${PROF})</b><small>${_sumTxt(M)}</small><small style="color:#a0602a">지금 저장은 "가져오기·되돌리기 직전" 백업으로 따로 남아요</small><div class="segs two"><button class="b yel" id="sv_ok">이 저장으로 바꾸기</button><button class="b gray" id="sv_no">취소</button></div></div>`;
  document.getElementById('sv_no').onclick=()=>{box.innerHTML=''};
  document.getElementById('sv_ok').onclick=()=>{if(SAVE.ro){toast2('다른 창에서 실행 중이라 바꿀 수 없어요');return}const e=applyImport(KM(),KR(),o);if(e){box.innerHTML=`<p class="sm" style="color:#d23">${e}</p>`;return}SAVE.suspend++;SAVE.locked=false;toast2('저장을 바꿨어요 · 다시 시작해요');setTimeout(()=>location.reload(),700)}};
 const m={x:back,
  sv_cp:()=>_copy(code(),()=>toast2('저장 코드를 복사했어요 · 메모장이나 카톡 나에게 보내기에 붙여 두세요')),
  sv_ex:()=>{const d=new Date(),nm=`냠냠디펜스_저장_${PROF}_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}.json`;_dl(nm,JSON.stringify({sv:SAVE_VER,p:PROF,ts:Date.now(),code:code()}));toast2('파일을 내려받았어요')},
  sv_im:()=>{box.innerHTML=`<textarea id="sv_ta" rows="4" style="width:100%;box-sizing:border-box;border-radius:12px;border:2px solid #f0cf95;padding:8px;font:12px monospace" placeholder="NYAM1. 으로 시작하는 저장 코드를 붙여넣어 주세요"></textarea><button class="b yel" id="sv_go" style="width:100%">확인</button>`;document.getElementById('sv_go').onclick=()=>preview(readCode(document.getElementById('sv_ta').value))},
  sv_fi:()=>document.getElementById('sv_file').click()};
 bks.forEach(([k,n,b])=>m['rb'+k]=()=>preview({ok:{sv:b.sv,p:PROF,ts:b.ts,m:b.m,run:null}}));
 bind(m);
 document.getElementById('sv_file').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>2e6){preview({err:'파일이 너무 커요'});return}const rd=new FileReader();rd.onload=()=>{const t=String(rd.result||'');const o=(()=>{try{return JSON.parse(t)}catch(e){return null}})();preview(o&&o.code?readCode(o.code):readCode(t))};rd.readAsText(f)};
 if(mode==='import')m.sv_im()}
/* ---------- 성능 측정 ---------- */
function perfPanel(back,res){back=back||home;const dv=devInfo(),mb=imgMB();
 const rep=res&&!res.cancel?`[냠냠디펜스 성능 측정 ${new Date().toLocaleString()}]
기기 ${dv.ua}
메모리 ${dv.mem}GB · 코어 ${dv.cpu} · 화면배율 ${dv.dpr} · 화면 ${dv.scr} · 캔버스 ${res.dv.canvas}
그래픽 ${res.dv.gfx} (선명도 ${res.dv.gq})
평균 ${res.st.fps}fps · 최저1% ${res.st.low}fps · 프레임 중앙 ${res.st.f50}ms / 95% ${res.st.f95}ms
계산 ${res.st.u50}/${res.st.u95}ms · 그리기 ${res.st.d50}/${res.st.d95}ms · 그림호출 ${res.st.di}/프레임
이미지 ${res.mb.img}MB (${res.mb.n}장) · 글자캐시 ${res.mb.label}MB · 힙 ${res.dv.heap}`:'';
 show(`<h2>성능 측정</h2><p class="sm">같은 전투 장면을 20초 동안 돌려 부드러움을 재요. 측정이 끝나면 원래대로 돌아오고 저장·보상에는 아무 영향이 없어요.</p>
 <div class="row" style="flex-direction:column;align-items:stretch;text-align:left"><small>${dv.mem}GB · ${dv.cpu}코어 · 배율 ${dv.dpr} · 그래픽 ${dv.gfx}</small><small>지금 이미지 ${mb.img}MB · 글자캐시 ${mb.label}MB · 힙 ${dv.heap}</small></div>
 ${rep?`<textarea readonly rows="8" style="width:100%;box-sizing:border-box;border-radius:12px;border:2px solid #f0cf95;padding:8px;font:11px/1.35 monospace">${rep}</textarea><button class="b yel" id="pf_cp" style="width:100%">결과 복사</button>`:res&&res.cancel?'<p class="sm" style="color:#d23">측정이 중간에 멈췄어요 (일시정지·나가기)</p>':''}
 <div class="segs two"><button class="b yel" id="pf_go">표준 측정 20초</button><button class="b ${PERF.on?'yel':'gray'}" id="pf_hud">실시간 표시 ${PERF.on?'끄기':'켜기'}</button></div>
 <p class="sm">실시간 표시는 화면 왼쪽 아래에 fps를 띄워요. 실제 게임을 하면서 버벅이는 장면을 확인할 때 써요.</p>
 <button class="b mint" id="x">닫기</button>`);
 bind({x:back,pf_go:()=>{toast2('측정 시작 · 20초 동안 화면을 건드리지 마세요');setTimeout(()=>benchRun(r=>{home();perfPanel(back,r)}),300)},pf_hud:()=>{perfOn(!PERF.on);perfPanel(back,res)},pf_cp:()=>_copy(rep,()=>toast2('결과를 복사했어요'))})}

/* ---------- 개인 기록 · 온라인 준비 데이터 (v105, 서버 연결 없음) ----------
   나중에 서버 저장·랭킹·시즌·턴제 아레나로 보낼 묶음을 한 곳에서 만듦. 길드는 친목·협력용 칸만 둠(길드전·순위·전투력 버프 없음) */
const PROFILE_SCHEMA=1;
function onlineId(){M.online=M.online||{};if(!M.online.uid){M.online.uid='nd-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*1e9).toString(36);M.online.created=Date.now();saveMeta()}return M.online.uid}
function repUnit(){if(M.rep&&M.un.includes(M.rep)&&U[M.rep])return M.rep;return M.un.filter(k=>U[k]).sort((a,b)=>U[b].g-U[a].g||cardPower(b)-cardPower(a))[0]||null}
function profileStats(){const L=LIFE(),own=M.un.filter(k=>U[k]),vis=UD.filter(u=>u.g!==HID||M.found.includes(u.id));
 const byG={};own.forEach(k=>{const g=U[k].g;byG[g]=(byG[g]||0)+1});
 return{schema:PROFILE_SCHEMA,uid:onlineId(),name:PROF,rep:repUnit(),best:M.best||0,maps:M.maps||0,power:totalPower(),heroLv:heroLv(),job:myJob().id,
  codex:{own:own.length,total:UD.length,pct:Math.round(own.length/UD.length*1000)/10,byG,hidden:(M.found||[]).length},
  boss:{kills:L.bossKills||0,kinds:Object.keys(M.seenBoss||{}).length,total:Object.keys(BOSS).length,tower:M.towerBest||0},
  play:{runs:M.runs||0,kills:L.kills||0,merges:L.merges||0},
  season:(M.online||{}).season||null,
  arena:{team:repTeam().map(k=>({k,lv:ulv(k),g:U[k].g})),rating:null},   // 턴제 아레나 대비: 지금은 기록만
  guild:(M.online||{}).guild||null,                                          // 친목·협력용 (전투 효과 없음)
  ts:Date.now()}}
function repTeam(){const r=repUnit();const t=M.un.filter(k=>U[k]&&k!==r).sort((a,b)=>U[b].g-U[a].g||cardPower(b)-cardPower(a)).slice(0,4);return r?[r,...t]:t}
function statsPanel(){const s=profileStats(),r=s.rep;
 show(`<h2>내 기록</h2><div class="cardbig g${r?U[r].g:0}" style="--gc:${r?GC[U[r].g]:'#ccc'};width:120px;margin:0 auto"><span id="big"></span></div><p class="sm" style="margin:2px 0 6px">대표 신수 · <b>${r?U[r].n:'없음'}</b> <button class="b sky sm" id="prep" style="min-height:36px;padding:2px 10px;font-size:13px">바꾸기</button></p>
 <div class="stats"><div>최고 라운드<b>${s.best}</b></div><div>정복한 맵<b>${s.maps}/10</b></div><div>전투력<b>${fmt(s.power)}</b></div><div>캐릭터<b>Lv${s.heroLv}</b></div><div>도감<b>${s.codex.own}/${s.codex.total} (${s.codex.pct}%)</b></div><div>히든 발견<b>${s.codex.hidden}</b></div><div>보스 처치<small style="font-size:11px"> (v105부터)</small><b>${fmt(s.boss.kills)}</b></div><div>만난 보스<b>${s.boss.kinds}/${s.boss.total}</b></div><div>보스 탑<b>${s.boss.tower}층</b></div><div>판 수<b>${fmt(s.play.runs)}</b></div><div>처치<b>${fmt(s.play.kills)}</b></div><div>합성<b>${fmt(s.play.merges)}</b></div></div>
 ${recHTML()}<div class="cdx"><b>등급별 보유</b><small>${GN.map((n,g)=>s.codex.byG[g]?n+' '+s.codex.byG[g]:'').filter(x=>x).join(' · ')||'-'}</small></div>
 <p class="sm">온라인 랭킹·시즌은 아직 없어요. 기록은 이 기기에만 저장돼요</p><button class="b mint" id="x">닫기</button>`);if(r)slot('big',bigcv(r,48));
 bind({x:()=>{hide();home()},prep:()=>repPick()})}
// 간식 기록실(v105d): 기존 '내 기록' 화면에 통합. 온라인 순위는 서버 검증 전이라 빈 자리만(가상 순위 표시 안 함)
function recHTML(){const p=recPeriod(),r=recData(),B=r.best||{},TH={fruit:'과일',sea:'바다',cook:'오늘의 요리'},w=wldFin('pve'),gb=growBonus('pve'),nx=GROW_CFG.steps.find(s=>s[0]>w);
 const th=Object.keys(r.th||{}).map(k=>{const t=r.th[k];return `<div>${TH[k]||k}<b>${t.n}회</b><small style="font-size:11px">${t.fast?'최단 '+t.fast+'초 · ':''}한 판 ${t.run||0} · 소탕 ${t.sweep||0}</small></div>`}).join('');
 return `<div class="cdx rec"><b>🏆 간식 기록실 · 최종 간식 완성</b><div class="stats"><div>오늘<b>${p.today}</b></div><div>이번 주<b>${p.week}</b></div><div>이번 달<b>${p.month}</b></div><div>누적<b>${p.total}</b></div>
 <div>최단 완성<b>${B.fast?B.fast+'초':'-'}</b></div><div>한 판 최대<b>${B.run||0}회</b></div><div>최대 소탕<b>${B.sweep||0}마리</b></div><div>최대 연쇄<b>${Math.max(B.combo||0,LIFE().combo||0)}</b></div>${th}</div>
 <small>칭호: ${(recTitle(p.total)||[0,'없음'])[1]}${(()=>{const n=REC_TITLES.find(x=>x[0]>p.total);return n?` · 다음 「${n[1]}」까지 ${n[0]-p.total}번`:''})()}</small><br><small>간식 장인 성장: 공격력 +${(gb*100).toFixed(1)}%${nx?` · 다음 ${nx[0]}회(+${(nx[1]*100).toFixed(1)}%)까지 ${nx[0]-w}회`:' · 최대 달성(기록·칭호는 계속 쌓여요)'} · 일일 도전에는 적용 안 됨</small><br><small>온라인 순위: 서버 준비 후 열려요</small></div>`}
function repPick(){const own=M.un.filter(k=>U[k]).sort((a,b)=>U[b].g-U[a].g);show(`<h2>대표 신수 고르기</h2><div class="cgrid">${own.map(k=>cardHTML(k)).join('')}</div><button class="b mint" id="x">닫기</button>`);
 fillCards(own,k=>{M.rep=k;saveMeta();SFX.coin();statsPanel()});bind({x:statsPanel})}
