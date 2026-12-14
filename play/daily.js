/* 출석 보상 7일 + 일일 미션 + 빨간 점 알림 (2026-12-13 게임 필수요소 체크리스트 반영)
   메이저 게임 관례: 로비 첫 진입 시 출석 창 자동 표시, 미션은 진행도 막대와 [받기] 버튼, 받을 게 있으면 빨간 점.
   저장: localStorage 'nyamnyam.play.daily.v1' (이 기기). 보상은 토큰·마일리지(요리몬 뽑기 재화)와 영웅 경험치. */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.daily.v1';
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const ATT=[
  {t:20,label:'토큰 20'},{m:10,label:'마일리지 10'},{t:30,label:'토큰 30'},{t:50,label:'토큰 50'},
  {t:40,label:'토큰 40'},{m:20,label:'마일리지 20'},{t:100,m:40,legend:true,big:true}
 ];
 const MISSIONS=[
  {id:'play',name:'전투 1판 하기',need:1,t:10},
  {id:'win',name:'전투 1판 승리하기',need:1,t:20},
  {id:'hand',name:'풀하우스 이상 족보 3번 만들기',need:3,t:15},
  {id:'guardian',name:'★5 이상 요리몬 1마리 만들기',need:1,m:10},
  {id:'draw',name:'요리몬 뽑기 1번 하기',need:1,t:10},
  {id:'feast',name:'폭식 대작전 1판 하기',need:1,m:10}
 ].filter(x=>x.id!=='feast'||/archivedModes=1/.test(location.search)); // 12/14 대표: 폭식대작전 보관 → 미션에서 제외
 const ALL_CLEAR={t:50,m:20,label:'모든 미션 완료 보너스'};
 const WEEKLY=[
  {id:'w_win',name:'이번 주 전투 10판 승리',need:10,t:80},
  {id:'w_hand',name:'이번 주 풀하우스 이상 20번',need:20,t:60},
  {id:'w_guardian',name:'이번 주 ★6 이상 요리몬 3마리',need:3,m:40},
  {id:'w_daily',name:'일일 미션 보너스 5일 받기',need:5,t:100,m:40}
 ];
 const ACH=[
  {id:'a_recipe',name:'레시피 탐험가',stat:'recipes',tiers:[5,25,80,150],r:[{t:10},{t:20},{t:40},{t:80}]},
  {id:'a_win',name:'승리의 맛',stat:'win',tiers:[1,10,50,200],r:[{t:20},{t:60},{t:150},{t:400}]},
  {id:'a_guardian',name:'상위 요리몬 조련사',stat:'guardian',tiers:[1,10,50],r:[{m:20},{m:60},{m:150}]},
  {id:'a_star',name:'완벽한 방어',stat:'star3',tiers:[1,5,10],r:[{t:30},{t:80},{t:200}]},
  {id:'a_draw',name:'요리몬 수집가',stat:'draw',tiers:[10,100,500],r:[{m:20},{m:80},{m:200}]},
  {id:'a_feast',name:'폭식 대장',stat:'feast',tiers:[1,10,30],r:[{t:20},{t:60},{t:150}]}
 ].filter(x=>x.id!=='a_feast'||/archivedModes=1/.test(location.search));
 const weekKey=()=>{const d=new Date();const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 let S;
 function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch{}if(!S||S.v!==1)S={v:1,att:{n:0,last:''},day:'',prog:{},got:[],allGot:false};S.week=S.week||'';S.wprog=S.wprog||{};S.wgot=S.wgot||[];S.stat=S.stat||{};S.ach=S.ach||{};roll()}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}paintDots()}
 function roll(){const d=today();if(S.day!==d){S.day=d;S.prog={};S.got=[];S.allGot=false}const w=weekKey();if(S.week!==w){S.week=w;S.wprog={};S.wgot=[]}}
 const attReady=()=>{roll();return S.att.last!==today()};
 const done=m=>(S.prog[m.id]||0)>=m.need;
 const wdone=m=>(S.wprog[m.id]||0)>=m.need;
 const achNext=a=>{const k=S.ach[a.id]||0;return k<a.tiers.length?k:-1};
 const achReady=a=>{const k=achNext(a);return k>=0&&(S.stat[a.stat]||0)>=a.tiers[k]};
 const missionReady=()=>{roll();return MISSIONS.some(m=>done(m)&&!S.got.includes(m.id))||(!S.allGot&&MISSIONS.every(m=>S.got.includes(m.id)))||WEEKLY.some(m=>wdone(m)&&!S.wgot.includes(m.id))||ACH.some(achReady)};
 function stat(k,n=1){S.stat[k]=(S.stat[k]||0)+n;const a=ACH.find(x=>x.stat===k);save();if(a&&achReady(a))toast('업적 달성! '+a.name)}
 function wbump(id,n=1){roll();const m=WEEKLY.find(x=>x.id===id);if(!m)return;const before=wdone(m);S.wprog[id]=Math.min(m.need,(S.wprog[id]||0)+n);save();if(!before&&wdone(m))toast('주간 미션 완료! '+m.name)}
 function grant(r){
  try{
   const st=collectionLab.state;
   if(r.legend){
    const pool=collectionLab.list.filter(x=>x.highGrade===8);
    if(pool.length){
     const id=pool[Math.floor(Math.random()*pool.length)].id;
     st.cards[id]=(st.cards[id]||0)+1;
    }
   }
   if(r.t)st.tokens=(st.tokens|0)+r.t;
   if(r.m)st.mileage=(st.mileage|0)+r.m;
   if(r.t||r.m){st.rev++;collectionLab.setTrialGrowth?.(st.trialGrowth)}
  }catch{}
  if(r.xp)try{const g=heroGrowth;g.st.xp=Math.min(540,g.st.xp+r.xp);if(typeof saveHeroProgress==='function')saveHeroProgress()}catch{}
 }
 const rewardText=r=>r.label||[r.t&&'토큰 '+r.t,r.m&&'마일리지 '+r.m,r.xp&&'영웅 경험치 '+r.xp,r.legend&&globalThis.highKitchen?.recipes.some(x=>x.highGrade===8)&&'전설 ★8 카드 1장'].filter(Boolean).join(' + ');
 function bump(id,n=1){roll();const m=MISSIONS.find(x=>x.id===id);if(!m)return;const before=done(m);S.prog[id]=Math.min(m.need,(S.prog[id]||0)+n);save();if(!before&&done(m))toast('미션 완료! '+m.name)}
 function toast(text){const t=document.createElement('div');t.className='stdToast';t.setAttribute('role','status');t.textContent=text;document.body.append(t);setTimeout(()=>t.remove(),2200)}

 function sheet(title,build){
  const d=document.createElement('dialog');d.className='stdGradeSheet stdDaily';
  const h=document.createElement('header');const t=document.createElement('h3');t.textContent=title;
  const x=document.createElement('button');x.type='button';x.className='stdX';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();h.append(t,x);d.append(h);
  build(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();paintDots()});
  document.body.append(d);d.showModal();return d;
 }
 function rewardIcons(reward){
  const group=document.createElement('span');
  group.className='rewardIcons';
  const icons=reward?[reward.t&&'ticket',reward.m&&'medal-purple']:['trophy-laurel'];
  for(const icon of icons.filter(Boolean)){
   const img=new Image();img.alt='';img.src='art/ui/icon-'+icon+'.webp';group.append(img);
  }
  return group;
 }
 function openAttendance(){
  load();
  sheet('출석 보상',d=>{
   const grid=document.createElement('div');grid.className='attGrid';
   const n=S.att.n%7,ready=attReady();
   ATT.forEach((r,i)=>{
    const c=document.createElement('div');c.className='attDay'+(r.big?' big':'');
    c.dataset.state=i<n?'got':i===n&&ready?'now':'later';
    c.innerHTML='<small>'+(i+1)+'일</small><b></b><i aria-hidden="true">✓</i>';c.querySelector('b').textContent=rewardText(r);c.querySelector('b').before(rewardIcons(r));
    grid.append(c);
   });
   const p=document.createElement('p');p.className='attNote';p.textContent=ready?'오늘 보상을 받아 가세요! 7일을 채우면 큰 보상이 기다려요.':'오늘 출석 완료! 내일 또 와 주세요.';
   const go=document.createElement('button');go.type='button';go.className='stdGradeGo';go.textContent=ready?'보상 받기':'오늘 출석 완료';go.classList.add('primary');go.disabled=!ready;
   go.onclick=()=>{if(!attReady())return;const r=ATT[S.att.n%7];grant(r);S.att.n++;S.att.last=today();save();try{navigator.vibrate?.(30)}catch{}toast(rewardText(r)+' 받았어요!');d.close()};
   d.append(grid,p,go);
  });
 }
 let msTab='daily';
 function tabs(d){const t=document.createElement('div');t.className='msTabs';for(const [k,n] of [['daily','일일'],['weekly','주간'],['ach','업적']]){const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',String(msTab===k));const dot=(k==='daily'&&(MISSIONS.some(m=>done(m)&&!S.got.includes(m.id))||(!S.allGot&&MISSIONS.every(m=>S.got.includes(m.id)))))||(k==='weekly'&&WEEKLY.some(m=>wdone(m)&&!S.wgot.includes(m.id)))||(k==='ach'&&ACH.some(achReady));if(dot)b.classList.add('hasDot');b.onclick=()=>{msTab=k;d.close();openMissions()};t.append(b)}d.append(t)}
 function row(reward,name,sub,pct,state,label,fn){const r=document.createElement('div');r.className='msRow';r.dataset.state=state;const parts=String(sub).split(' · ');const count=parts.length>1?parts.pop():'';r.innerHTML='<div class="msInfo"><b></b><small></small><span class="msBarWrap"><span class="msBar"><i style="width:'+Math.round(pct*100)+'%"></i></span><em class="msCount"></em></span></div><button type="button"></button>';r.prepend(rewardIcons(reward));r.querySelector('b').textContent=name;r.querySelector('small').textContent=parts.join(' · ');r.querySelector('.msCount').textContent=count;const b=r.querySelector('button');b.textContent=label;b.disabled=state!=='ready';b.onclick=fn;return r}
 function openMissions(){
  load();
  if(msTab==='weekly')return sheet('주간 미션',d=>{tabs(d);const list=document.createElement('div');list.className='msList';for(const m of WEEKLY){const v=S.wprog[m.id]||0,got=S.wgot.includes(m.id);list.append(row(m,m.name,rewardText(m)+' · '+v+'/'+m.need,v/m.need,got?'got':wdone(m)?'ready':'doing',got?'완료':wdone(m)?'받기':'진행 중',()=>{if(!wdone(m)||S.wgot.includes(m.id))return;grant(m);S.wgot.push(m.id);save();toast(rewardText(m)+' 받았어요!');d.close();openMissions()}))}const note=document.createElement('small');note.className='msNote';note.textContent='주간 미션은 매주 월요일에 새로 시작돼요.';d.append(list,note)});
  if(msTab==='ach')return sheet('업적',d=>{tabs(d);const list=document.createElement('div');list.className='msList';for(const a of ACH){const k=achNext(a),v=S.stat[a.stat]||0;if(k<0){list.append(row(null,a.name+' · 완료',a.tiers.at(-1)+' 달성',1,'got','완료',()=>{}));continue}const goal=a.tiers[k],r=a.r[k];list.append(row(r,a.name+' · '+(k+1)+'단계',rewardText(r)+' · '+Math.min(v,goal)+'/'+goal,Math.min(1,v/goal),achReady(a)?'ready':'doing',achReady(a)?'받기':'진행 중',()=>{if(!achReady(a))return;grant(r);S.ach[a.id]=k+1;save();toast(a.name+' 보상을 받았어요!');d.close();openMissions()}))}d.append(list)});
  sheet('일일 미션',d=>{tabs(d);
   const list=document.createElement('div');list.className='msList';
   for(const m of MISSIONS){
    const row=document.createElement('div');row.className='msRow';const v=S.prog[m.id]||0,got=S.got.includes(m.id);
    row.dataset.state=got?'got':done(m)?'ready':'doing';
    row.innerHTML='<div class="msInfo"><b></b><small></small><span class="msBarWrap"><span class="msBar"><i style="width:'+Math.round(v/m.need*100)+'%"></i></span><em class="msCount"></em></span></div><button type="button"></button>';
    row.querySelector('b').textContent=m.name;row.querySelector('small').textContent=rewardText(m);row.querySelector('.msCount').textContent=v+'/'+m.need;
    const b=row.querySelector('button');b.textContent=got?'완료':done(m)?'받기':'진행 중';b.disabled=got||!done(m);
    b.onclick=()=>{if(!done(m)||S.got.includes(m.id))return;grant(m);S.got.push(m.id);save();toast(rewardText(m)+' 받았어요!');d.close();openMissions()};
    row.prepend(rewardIcons(m));list.append(row);
   }
   const allDone=MISSIONS.every(m=>S.got.includes(m.id));
   const bonus=document.createElement('div');bonus.className='msRow msBonus';bonus.dataset.state=S.allGot?'got':allDone?'ready':'doing';
   bonus.innerHTML='<div class="msInfo"><b>모든 미션 완료 보너스</b><small>토큰 50 + 마일리지 20</small><span class="msBarWrap"><span class="msBar"><i style="width:'+Math.round(S.got.length/MISSIONS.length*100)+'%"></i></span><em class="msCount">'+S.got.length+'/'+MISSIONS.length+'</em></span></div><button type="button"></button>';
   bonus.prepend(rewardIcons(ALL_CLEAR));const bb=bonus.querySelector('button');bb.textContent=S.allGot?'완료':allDone?'받기':'진행 중';bb.disabled=S.allGot||!allDone;
   bb.onclick=()=>{if(S.allGot||!MISSIONS.every(m=>S.got.includes(m.id)))return;grant(ALL_CLEAR);S.allGot=true;save();wbump('w_daily');toast('보너스 받았어요!');d.close()};
   const claimable=MISSIONS.filter(m=>done(m)&&!S.got.includes(m.id));
   if(claimable.length>1){const all=document.createElement('button');all.type='button';all.className='stdGradeGo msAll';all.textContent='모두 받기 ('+claimable.length+')';all.onclick=()=>{for(const m of MISSIONS)if(done(m)&&!S.got.includes(m.id)){grant(m);S.got.push(m.id)}save();toast(claimable.length+'개 보상을 받았어요!');d.close();openMissions()};list.before(all)}
   const note=document.createElement('small');note.className='msNote';note.textContent='미션은 매일 자정에 새로 시작돼요.';
   d.append(list,bonus,note);
  });
 }
 function recipes(count){
  if(!Number.isInteger(count)||count<=(S.stat.recipes||0))return;
  stat('recipes',count-(S.stat.recipes||0));
 }
 window.stdDaily={openAttendance,openMissions,bump,recipes};

 // 로비 왼쪽 빠른 메뉴에 출석·미션 버튼 + 빨간 점
 function mount(){
  const side=document.querySelector('.lobSide');if(!side||side.querySelector('#dailyAtt'))return;
  const mk=(id,text,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='lobDaily';b.innerHTML='<span></span><i class="stdDot" aria-hidden="true"></i>';b.querySelector('span').textContent=text;b.onclick=fn;side.prepend(b);return b};
  mk('dailyMission','미션',()=>{load();/* 받을 보상이 있는 탭부터 연다 */msTab=(MISSIONS.some(m=>done(m)&&!S.got.includes(m.id))||(!S.allGot&&MISSIONS.every(m=>S.got.includes(m.id))))?'daily':WEEKLY.some(m=>wdone(m)&&!S.wgot.includes(m.id))?'weekly':ACH.some(achReady)?'ach':'daily';openMissions()});mk('dailyAtt','출석 보상',openAttendance);
  paintDots();
 }
 function paintDots(){
  if(!S)return;
  const set=(id,on,label)=>{const b=document.getElementById(id);if(b){b.classList.toggle('hasDot',!!on);b.setAttribute('aria-label',label+(on?' · 받을 보상 있음':''))}};
  set('dailyAtt',attReady(),'출석 보상');set('dailyMission',missionReady(),'일일 미션');
  // 영웅 승급 가능하면 하단 영웅 탭에도 점
  try{const hero=document.getElementById('heroOpen');if(hero){const id=($('heroJob')?.value)||'loki';const g=window.heroGrade?.(id)||1;const NEED=[0,2,4,6,8,10],COST=[0,30,60,100,150,220];const ok=g<6&&heroRoster?.has(id)&&heroGrowth.level()>=NEED[g]&&(collectionLab.state.tokens|0)>=COST[g];hero.classList.toggle('hasDot',!!ok)}}catch{}
 }
 const $=id=>document.getElementById(id);

 // 진행도 연결
 addEventListener('stdmatchend',e=>{bump('play');if(e.detail?.status==='won'){bump('win');wbump('w_win');stat('win')}});
 addEventListener('stdstars',e=>{if(e.detail?.n===3)stat('star3')});
 addEventListener('stdcook',e=>{if((e.detail?.level||0)>=4){bump('hand');wbump('w_hand')}});
 // 12/14 대표 '몇 등급 이상 유닛 생성하기로': 보드에 새로 생긴 ★5+/★6+ 요리몬을 셈(합성·소환 모두)
 {const seen=new WeakSet();let primed=null;
  const scan=()=>{try{if(typeof player==='undefined'||!player||!Array.isArray(player.board))return;if(typeof tutorialActive!=='undefined'&&tutorialActive)return;
   const fresh=primed!==player;primed=player;
   for(const u of player.board){if(!u||typeof u!=='object'||seen.has(u))continue;seen.add(u);if(fresh)continue;const g=+u.grade||0;
    if(g>=5){bump('guardian');stat('guardian')}if(g>=6)wbump('w_guardian')}}catch{}};
  setInterval(scan,700)}
 const hookDraw=()=>{try{if(typeof collectionLab==='undefined'||collectionLab.__stdDaily||collectionLab.drawMany.stdDaily)return;collectionLab.__stdDaily=true;const base=collectionLab.drawMany;collectionLab.drawMany=function(...a){const r=base.apply(this,a);if(r&&r.length){bump('draw');stat('draw',r.length)}return r};collectionLab.drawMany.stdDaily=true}catch{}};
 const feastEnd=document.getElementById('fsEnd');
 if(feastEnd)new MutationObserver(()=>{if(!feastEnd.hidden){bump('feast');stat('feast')}}).observe(feastEnd,{attributes:true,attributeFilter:['hidden']});

 load();
 if(!RECIPE_LAB)recipes(discoveryCount());
 let autoShown=false;
 const tick=()=>{
  mount();hookDraw();
  const lobby=document.body.dataset.lobby==='1';
  if(lobby&&!autoShown&&!navigator.webdriver&&attReady()&&!document.querySelector('dialog[open]')&&!(typeof tutorialActive!=='undefined'&&tutorialActive)){
   let tutDone=true;try{tutDone=localStorage.getItem('nyamnyam.play.tutorial.v1')==='done'}catch{}
   if(tutDone){autoShown=true;setTimeout(()=>{if(!document.querySelector('dialog[open]'))openAttendance()},500)}
  }
  if(lobby)paintDots();
 };
 setInterval(tick,1000);tick();
})();
