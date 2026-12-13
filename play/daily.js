/* 출석 보상 7일 + 일일 미션 + 빨간 점 알림 (2026-12-13 게임 필수요소 체크리스트 반영)
   메이저 게임 관례: 로비 첫 진입 시 출석 창 자동 표시, 미션은 진행도 막대와 [받기] 버튼, 받을 게 있으면 빨간 점.
   저장: localStorage 'nyamnyam.play.daily.v1' (이 기기). 보상은 토큰·마일리지(요리몬 뽑기 재화)와 영웅 경험치. */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.daily.v1';
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const ATT=[
  {t:20,label:'토큰 20'},{m:10,label:'마일리지 10'},{t:30,label:'토큰 30'},{t:50,label:'토큰 50'},
  {t:40,label:'토큰 40'},{m:20,label:'마일리지 20'},{t:100,m:40,label:'토큰 100 + 마일리지 40',big:true}
 ];
 const MISSIONS=[
  {id:'play',name:'전투 1판 하기',need:1,t:10},
  {id:'win',name:'전투 1판 승리하기',need:1,t:20},
  {id:'hand',name:'풀하우스 이상 족보 3번 만들기',need:3,t:15},
  {id:'guardian',name:'신수 1번 소환하기',need:1,m:10},
  {id:'draw',name:'요리몬 뽑기 1번 하기',need:1,t:10},
  {id:'feast',name:'폭식 대작전 1판 하기',need:1,m:10}
 ];
 const ALL_CLEAR={t:50,m:20,label:'모든 미션 완료 보너스'};
 let S;
 function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch{}if(!S||S.v!==1)S={v:1,att:{n:0,last:''},day:'',prog:{},got:[],allGot:false};roll()}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}paintDots()}
 function roll(){const d=today();if(S.day!==d){S.day=d;S.prog={};S.got=[];S.allGot=false}}
 const attReady=()=>{roll();return S.att.last!==today()};
 const done=m=>(S.prog[m.id]||0)>=m.need;
 const missionReady=()=>{roll();return MISSIONS.some(m=>done(m)&&!S.got.includes(m.id))||(!S.allGot&&MISSIONS.every(m=>S.got.includes(m.id)))};
 function grant(r){
  try{
   const st=collectionLab.state;
   if(r.t)st.tokens=(st.tokens|0)+r.t;
   if(r.m)st.mileage=(st.mileage|0)+r.m;
   if(r.t||r.m){st.rev++;collectionLab.setTrialGrowth?.(st.trialGrowth)}
  }catch{}
  if(r.xp)try{const g=heroGrowth;g.st.xp=Math.min(540,g.st.xp+r.xp);if(typeof saveHeroProgress==='function')saveHeroProgress()}catch{}
 }
 const rewardText=r=>r.label||[r.t&&'토큰 '+r.t,r.m&&'마일리지 '+r.m,r.xp&&'영웅 경험치 '+r.xp].filter(Boolean).join(' + ');
 function bump(id,n=1){roll();const m=MISSIONS.find(x=>x.id===id);if(!m)return;const before=done(m);S.prog[id]=Math.min(m.need,(S.prog[id]||0)+n);save();if(!before&&done(m))toast('미션 완료! '+m.name)}
 function toast(text){const t=document.createElement('div');t.className='stdToast';t.setAttribute('role','status');t.textContent=text;document.body.append(t);setTimeout(()=>t.remove(),2200)}

 function sheet(title,build){
  const d=document.createElement('dialog');d.className='stdGradeSheet stdDaily';
  const h=document.createElement('header');const t=document.createElement('h3');t.textContent=title;
  const x=document.createElement('button');x.type='button';x.className='stdX';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();h.append(t,x);d.append(h);
  build(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();paintDots()});
  document.body.append(d);d.showModal();return d;
 }
 function openAttendance(){
  load();
  sheet('출석 보상',d=>{
   const grid=document.createElement('div');grid.className='attGrid';
   const n=S.att.n%7,ready=attReady();
   ATT.forEach((r,i)=>{
    const c=document.createElement('div');c.className='attDay'+(r.big?' big':'');
    c.dataset.state=i<n?'got':i===n&&ready?'now':'later';
    c.innerHTML='<small>'+(i+1)+'일차</small><b></b><i aria-hidden="true">✓</i>';c.querySelector('b').textContent=r.label;
    grid.append(c);
   });
   const p=document.createElement('p');p.className='attNote';p.textContent=ready?'오늘 보상을 받아 가세요! 7일을 채우면 큰 보상이 기다려요.':'오늘 출석 완료! 내일 또 와 주세요.';
   const go=document.createElement('button');go.type='button';go.className='stdGradeGo';go.textContent=ready?'오늘 보상 받기':'받기 완료';go.disabled=!ready;
   go.onclick=()=>{if(!attReady())return;const r=ATT[S.att.n%7];grant(r);S.att.n++;S.att.last=today();save();try{navigator.vibrate?.(30)}catch{}toast(rewardText(r)+' 받았어요!');d.close()};
   d.append(grid,p,go);
  });
 }
 function openMissions(){
  load();
  sheet('일일 미션',d=>{
   const list=document.createElement('div');list.className='msList';
   for(const m of MISSIONS){
    const row=document.createElement('div');row.className='msRow';const v=S.prog[m.id]||0,got=S.got.includes(m.id);
    row.dataset.state=got?'got':done(m)?'ready':'doing';
    row.innerHTML='<div class="msInfo"><b></b><small></small><span class="msBar"><i style="width:'+Math.round(v/m.need*100)+'%"></i></span></div><button type="button"></button>';
    row.querySelector('b').textContent=m.name;row.querySelector('small').textContent=rewardText(m)+' · '+v+'/'+m.need;
    const b=row.querySelector('button');b.textContent=got?'완료':done(m)?'받기':'진행 중';b.disabled=got||!done(m);
    b.onclick=()=>{if(!done(m)||S.got.includes(m.id))return;grant(m);S.got.push(m.id);save();toast(rewardText(m)+' 받았어요!');d.close();openMissions()};
    list.append(row);
   }
   const allDone=MISSIONS.every(m=>S.got.includes(m.id));
   const bonus=document.createElement('div');bonus.className='msRow msBonus';bonus.dataset.state=S.allGot?'got':allDone?'ready':'doing';
   bonus.innerHTML='<div class="msInfo"><b>모든 미션 완료 보너스</b><small>토큰 50 + 마일리지 20 · '+S.got.length+'/'+MISSIONS.length+'</small></div><button type="button"></button>';
   const bb=bonus.querySelector('button');bb.textContent=S.allGot?'완료':allDone?'받기':'진행 중';bb.disabled=S.allGot||!allDone;
   bb.onclick=()=>{if(S.allGot||!MISSIONS.every(m=>S.got.includes(m.id)))return;grant(ALL_CLEAR);S.allGot=true;save();toast('보너스 받았어요!');d.close()};
   const claimable=MISSIONS.filter(m=>done(m)&&!S.got.includes(m.id));
   if(claimable.length>1){const all=document.createElement('button');all.type='button';all.className='stdGradeGo msAll';all.textContent='모두 받기 ('+claimable.length+')';all.onclick=()=>{for(const m of MISSIONS)if(done(m)&&!S.got.includes(m.id)){grant(m);S.got.push(m.id)}save();toast(claimable.length+'개 보상을 받았어요!');d.close();openMissions()};list.before(all)}
   const note=document.createElement('small');note.className='msNote';note.textContent='미션은 매일 자정에 새로 시작돼요.';
   d.append(list,bonus,note);
  });
 }
 window.stdDaily={openAttendance,openMissions,bump};

 // 로비 왼쪽 빠른 메뉴에 출석·미션 버튼 + 빨간 점
 function mount(){
  const side=document.querySelector('.lobSide');if(!side||side.querySelector('#dailyAtt'))return;
  const mk=(id,text,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='lobDaily';b.innerHTML='<span></span><i class="stdDot" aria-hidden="true"></i>';b.querySelector('span').textContent=text;b.onclick=fn;side.prepend(b);return b};
  mk('dailyMission','일일 미션',openMissions);mk('dailyAtt','출석 보상',openAttendance);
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
 addEventListener('stdmatchend',e=>{bump('play');if(e.detail?.status==='won')bump('win')});
 addEventListener('stdcook',e=>{if((e.detail?.level||0)>=4)bump('hand')});
 addEventListener('stdguardian',()=>bump('guardian'));
 const hookDraw=()=>{try{if(typeof collectionLab==='undefined'||collectionLab.drawMany.stdDaily)return;const base=collectionLab.drawMany;collectionLab.drawMany=function(...a){const r=base.apply(this,a);if(r&&r.length)bump('draw');return r};collectionLab.drawMany.stdDaily=true}catch{}};
 const feastEnd=document.getElementById('fsEnd');
 if(feastEnd)new MutationObserver(()=>{if(!feastEnd.hidden)bump('feast')}).observe(feastEnd,{attributes:true,attributeFilter:['hidden']});

 load();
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
