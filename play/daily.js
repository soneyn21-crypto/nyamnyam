/* 출석 보상 7일 + 일일 미션 + 빨간 점 알림 (2026-12-13 게임 필수요소 체크리스트 반영)
   메이저 게임 관례: 로비 첫 진입 시 출석 창 자동 표시, 미션은 진행도 막대와 [받기] 버튼, 받을 게 있으면 빨간 점.
   저장: localStorage 'nyamnyam.play.daily.v1' (이 기기). 출석 보상은 카드 수집 기록과 함께 저장한다. */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.daily.v1';
 const today=()=>nyamClock.day();
 const EVOLUTIONS=nyamUnits.units.filter(u=>nyamUnits.available(u.id)&&u.packId==='base'&&Number.isInteger(u.attendanceOrder))
  .sort((a,b)=>a.attendanceOrder-b.attendanceOrder).map(u=>u.id);
 const ATT=[
  {key:'me',t:2,label:collectionLab.slots.me.name},
  {key:'mom',m:10,label:collectionLab.slots.mom.name},
  {key:'me',form:4,foil:'SR',t:3,label:'★4 확정팩'},
  {key:'dad',t:5,label:collectionLab.slots.dad.name},
  {key:'visit',t:4,label:collectionLab.slots.visit.name},
  {key:'mom',foil:'SR',m:20,label:'SSR 확정팩'},
  {key:'visit',form:6,foil:'UR',t:10,m:40,label:'★6 요리몬 선택권',choose:true}
 ];
 const MISSIONS=[
  {id:'play',name:'전투 1판 하기',need:1,t:1,e:1},
  {id:'win',name:'전투 1판 승리하기',need:1,t:2,e:1},
  {id:'hand',name:'정찬 이상 3번 만들기',need:3,t:2,e:1},
  {id:'guardian',name:'★5 이상 요리몬 1마리 만들기',need:1,m:10},
  {id:'draw',name:'요리몬 뽑기 1번 하기',need:1,t:1},
  {id:'feast',name:'간식 원정 1판 하기',need:1,m:10}
 ].filter(x=>x.id!=='feast'||/archivedModes=1/.test(location.search)); // 12/14 대표: 간식 원정 보관 → 미션에서 제외
 const ALL_CLEAR={t:5,m:20,label:'모든 미션 완료 보너스'};
 const WEEKLY=[
  {id:'w_win',name:'이번 주 전투 10판 승리',need:10,t:8,e:8},
  {id:'w_hand',name:'이번 주 정찬 이상 20번',need:20,t:6,e:7},
  {id:'w_guardian',name:'이번 주 ★6 이상 요리몬 3마리',need:3,m:40,e:7},
  {id:'w_daily',name:'일일 미션 보너스 5일 받기',need:5,t:10,m:40,e:7}
 ];
 const ACH=[
  {id:'a_recipe',name:'레시피 탐험가',stat:'recipes',tiers:[5,25,80,150],r:[{t:1},{t:2},{t:4},{t:8}]},
  {id:'a_win',name:'승리의 맛',stat:'win',tiers:[1,10,50,200],r:[{t:2},{t:6},{t:15},{t:40}]},
  {id:'a_guardian',name:'상위 요리몬 조련사',stat:'guardian',tiers:[1,10,50],r:[{m:20},{m:60},{m:150}]},
  {id:'a_star',name:'완벽한 방어',stat:'star3',tiers:[1,5,10],r:[{t:3},{t:8},{t:20}]},
  {id:'a_draw',name:'요리몬 수집가',stat:'draw',tiers:[10,100,500],r:[{m:20},{m:80},{m:200}]},
  {id:'a_feast',name:'폭식 대장',stat:'feast',tiers:[1,10,30],r:[{t:2},{t:6},{t:15}]}
 ].filter(x=>x.id!=='a_feast'||/archivedModes=1/.test(location.search));
 const weekKey=()=>nyamClock.monday();
 const weekValue=k=>k.split('-').reduce((n,x)=>n*100+ +x,0);
 let S,readOnly=false;
 function load(){
  let data;
  readOnly=false;
  try{
   const raw=localStorage.getItem(KEY);
   if(raw!==null){
    data=JSON.parse(raw);
    if(data?.v!==1||!Number.isSafeInteger(data.att?.n)||data.att.n<0||typeof data.att.last!=='string')
     throw Error('invalid attendance');
   }
  }catch{readOnly=true;data=null}
  S=data||{v:1,att:{n:0,last:''},day:''};
  S.prog??={};S.got??=[];S.allGot??=false;S.week??='';S.wprog??={};S.wgot??=[];
  S.stat??={};S.ach??={};roll();
 }
 function save(){
  try{
   if(!readOnly){
    const disk=JSON.parse(localStorage.getItem(KEY));
    if(disk?.v===1&&disk.att?.n>S.att.n)S.att=disk.att;
    if(!disk||disk.v===1)localStorage.setItem(KEY,JSON.stringify(S));
   }
  }catch{}
  paintDots();
 }
 function roll(){
  // 서버 시각을 확인하기 전이거나 날짜가 뒤로 간 때는 초기화하지 않는다
  const d=today(),w=weekKey();
  if(S.day!==d&&(nyamClock.settled||!S.day)){if(!S.day||d>S.day){S.prog={};S.got=[];S.allGot=false}S.day=d}
  if(S.week!==w&&(nyamClock.settled||!S.week)){if(!S.week||weekValue(w)>weekValue(S.week)){S.wprog={};S.wgot=[]}S.week=w}
 }
 const attReady=()=>{roll();syncAttendance();return !readOnly&&S.att.last<today()};
 const done=m=>(S.prog[m.id]||0)>=m.need;
 const wdone=m=>(S.wprog[m.id]||0)>=m.need;
 const achNext=a=>{const k=S.ach[a.id]||0;return k<a.tiers.length?k:-1};
 const achReady=a=>{const k=achNext(a);return k>=0&&(S.stat[a.stat]||0)>=a.tiers[k]};
 const missionReady=()=>{roll();return MISSIONS.some(m=>done(m)&&!S.got.includes(m.id))||(!S.allGot&&MISSIONS.every(m=>S.got.includes(m.id)))||WEEKLY.some(m=>wdone(m)&&!S.wgot.includes(m.id))||ACH.some(achReady)};
 // Ownership is derived from existing achievements and chapter receipts. Only
 // the chosen ID is new, so changing devices/tabs cannot duplicate rewards.
 const titleKey='nyamnyam.play.titles.v1';
 const ranks=['일반','고급','희귀','영웅','고대','전설','신화'];
 const names={
  recipes:['맛 탐험가','레시피 수집가','미식 연구가','황금 조리서'],
  win:['첫 승의 맛','승부사','무패의 주방','승리의 거장'],
  guardian:['별 요리사','별빛 조련사','별을 굽는 자'],
  star3:['빈틈없는 방어','철벽 셰프','완벽한 만찬'],
  draw:['팩 수집가','카드 감별사','행운의 손']
 };
 const grades={recipes:[0,2,4,5],win:[0,1,4,6],guardian:[1,3,5],star3:[1,3,6],draw:[0,2,5]};
 function makeTitle(id,name,rank,owned,goal,attack){
  const amount=attack?(rank>=3?2:1):(rank>=3?3:2);
  return {id,name,rank,owned,goal,attack:attack?amount:0,gold:attack?0:amount,
   effect:(attack?'요리몬 공격 +':'전투 골드 +')+amount+'%'};
 }
 function achievementTitle(a,i){
  return makeTitle(a.id+'.'+i,names[a.stat][i],grades[a.stat][i],
   (S.stat[a.stat]||0)>=a.tiers[i]||(S.ach[a.id]||0)>i,
   a.name+' '+(i+1)+'단계 · '+Math.min(S.stat[a.stat]||0,a.tiers[i])+'/'+a.tiers[i],
   ['win','guardian','star3'].includes(a.stat));
 }
 function titles(){
  const list=ACH.filter(a=>names[a.stat]).flatMap(a=>a.tiers.map((_,i)=>achievementTitle(a,i)));
  for(const w of worldJourney.titles())list.push(makeTitle(String(w.id),w.name,Math.min(6,Math.floor(w.id*0.65)),w.owned,'지역 '+w.id+' 클리어',w.id%2===0));
  let patron=false;
  try{patron=!!localStorage.getItem('nyamnyam.play.firstPurchase.v1')}catch{}
  list.push(makeTitle('patron','첫 단골',1,patron,'상점 첫 구매',false));
  return list;
 }
 function selected(){
  try{return localStorage.getItem(titleKey)}catch{return null}
 }
 function current(list=titles()){
  const id=selected()??String(worldJourney.legacyTitle());
  return list.find(t=>t.owned&&t.id===id);
 }
 function sync(){
  const list=titles(),active=current(list),id=active?.id||'0';
  const pick=document.getElementById('worldWear');
  if(pick){
   pick.replaceChildren(new Option('칭호 없음','0'));
   for(const t of list.filter(t=>t.owned)){
    const option=new Option(t.name+' · '+t.effect,t.id);
    option.dataset.titleRank=t.rank;pick.add(option);
   }
   pick.disabled=pick.options.length===1;pick.value=id;
  }
  const label=document.getElementById('worldTitle');
  label.hidden=!active;label.textContent=active?'〈'+active.name+'〉 '+active.effect:'';
  const profile=document.querySelector('.lobProfile'),tag=profile?.querySelector('.lobWho small');
  if(!tag)return;
  profile.classList.toggle('hasTitle',!!active);
  tag.textContent=active?'✦ '+active.name:'내 프로필';
  tag.dataset.titleRank=active?.rank??'';
  profile.title=active?active.name+' · '+active.effect:'내 프로필';
  profile.setAttribute('aria-label','내 프로필 · '+profile.querySelector('.lobName').textContent+(active?' · '+profile.title:''));
 }
 function equip(id){
  load();
  if(id!=='0'&&!titles().some(t=>t.id===id&&t.owned)){sync();return false}
  try{
   localStorage.setItem(titleKey,id);
   if(selected()!==id)throw Error();
  }catch{sync();toast('칭호를 저장할 수 없어요.');return false}
  sync();return true;
 }
 function openTitles(){
  load();
  const d=node('dialog','titleBook'),head=node('header',''),close=node('button','stdX','×');
  const bar=node('div','titleBar'),grid=node('div','titleGrid');
  close.type='button';close.setAttribute('aria-label','닫기');close.onclick=()=>d.close();
  d.setAttribute('aria-label','칭호 보관함');
  head.append(node('h2','','칭호 보관함'),close);
  function draw(){
   const list=titles(),active=current(list),owned=list.filter(t=>t.owned);
   bar.replaceChildren(node('b','',owned.length+' / '+list.length+'개'),node('span','',active?active.name+' · '+active.effect:'한 번에 한 개만 장착해요'));
   grid.replaceChildren();
   for(const t of list.sort((a,b)=>Number(b.owned)-Number(a.owned)||b.rank-a.rank)){
    const on=t.id===active?.id;
    const b=node('button','titleEntry'),tag=node('small','',ranks[t.rank]);
    b.type='button';b.dataset.id=t.id;b.dataset.titleRank=t.rank;b.disabled=!t.owned;
    b.setAttribute('aria-pressed',String(on));
    b.append(tag,node('strong','',t.name),node('span','',t.effect),node('small','',t.owned?on?'장착 중 · 해제':'장착하기':t.goal));
    b.onclick=()=>{if(equip(on?'0':t.id)){draw();grid.querySelector('[data-id="'+t.id+'"]')?.focus({preventScroll:true})}};
    grid.append(b);
   }
  }
  draw();d.append(head,bar,grid,node('small','titleFoot','장착한 동안 다음 솔로 전투부터 적용돼요.'));
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }
 window.stdTitles={sync,equip,current,open:openTitles,hasChoice:()=>selected()!==null};
 addEventListener('storage',e=>{
  if([KEY,titleKey,'nyamnyam.play.firstPurchase.v1'].includes(e.key)){load();sync()}
 });
 function stat(k,n=1){
  const before=S.stat[k]||0;S.stat[k]=before+n;
  const a=ACH.find(x=>x.stat===k);save();
  if(!a)return;
  const newly=a.tiers.flatMap((goal,i)=>before<goal&&S.stat[k]>=goal&&i>=(S.ach[a.id]||0)?[i]:[]);
  if(!newly.length)return;
  if(!names[k])return toast('업적 달성! '+a.name);
  sync();toast('칭호 획득 · '+newly.map(i=>names[k][i]).join(' · '));
 }
 function wbump(id,n=1){roll();const m=WEEKLY.find(x=>x.id===id);if(!m)return;const before=wdone(m);S.wprog[id]=Math.min(m.need,(S.wprog[id]||0)+n);save();if(!before&&wdone(m))toast('주간 미션 완료! '+m.name)}
 // A season is a local calendar month. XP comes from unique mission receipts.
 const month=()=>today().slice(0,7);
 const passKey=()=> 'season-'+month();
 const season=()=>collectionLab.state.passClaims[passKey()]||{xp:0,earned:{},taken:[]};
 function missionXP(m){
  const weekly=WEEKLY.includes(m);
  if(!weekly&&!MISSIONS.includes(m)&&m!==ALL_CLEAR)return;
  const s=season(),id=(weekly?weekKey():today())+'-'+(m.id||'all');
  if(s.earned[id])return;
  s.earned[id]=true;s.xp=Math.min(3000,s.xp+(weekly?100:25));
  collectionLab.state.passClaims[passKey()]=s;
 }
 function prize(n){
  if(n%10===0)return {label:'★6 요리몬',form:6,icon:'cards'};
  if(n%5===0)return {label:collectionLab.slots.visit.name+' 팩',key:'visit',icon:'ticket'};
  if(n%3===0)return {label:collectionLab.slots.mom.name+' 팩',key:'mom',icon:'ticket'};
  // 깬 만큼 커진다: 처음 500, 한 판마다 +40, 최대 10,000 (늘 500이라 중반부터 아무 뜻이 없었다)
  let done=0;try{done=Math.max(window.nyamSys?.state.camp.prog[0]||0,typeof worldJourney==='undefined'?0:worldJourney.clearedCount())}catch{}
  const gold=Math.min(10000,500+done*40);
  return {label:gold.toLocaleString('ko-KR')+'G',gold,icon:'coin'};
 }
 window.batchConfirm=(title,total,lines,hint='',action='모두 받기')=>new Promise(resolve=>{
  const d=node('dialog','batchConfirm'),list=node('ul',''),actions=node('footer','');
  const cancel=node('button','','취소'),ok=node('button','batchOK',action);
  d.setAttribute('aria-label',title);
  for(const line of lines){const li=node('li','');li.append(line);list.append(li)}
  actions.append(cancel,ok);
  d.append(node('h2','',title),node('strong','',total),list);
  if(hint)d.append(node('small','',hint));
  d.append(actions);
  cancel.onclick=()=>d.close();ok.onclick=()=>{ok.disabled=true;d.close('ok')};
  d.onclose=()=>{d.remove();resolve(d.returnValue==='ok')};
  document.body.append(d);d.showModal();
 });
 const calendarKey=()=> 'calendar-'+month();
 // 프리미엄 칸 보상: 5단계마다 소환권이 함께 나온다
 const plusOf=n=>n%5===0?{icon:'summon',t:20,e:3,label:'소환 3 뽑기 20'}:{icon:'ticket',t:3,label:'뽑기권 3'};
 const plusSum=list=>list.reduce((v,n)=>{const p=plusOf(n);v.t+=p.t;v.e+=p.e||0;v.steps++;return v},{t:0,e:0,steps:0});
 window.nyamPass={
  info(){const s=collectionLab.state.passClaims[passKey()]||{xp:0},level=Math.min(30,Math.floor(s.xp/100)),[y,m,d]=today().split('-').map(Number);
   return {key:passKey(),level,premium:!!s.premium,left:new Date(Date.UTC(y,m,0)).getUTCDate()-d+1,wait:plusSum(Array.from({length:level},(_,i)=>i+1)),all:plusSum(Array.from({length:30},(_,i)=>i+1))}},
  unlock:()=>collectionLab.passEvent(passKey(),'unlock')
 };
 addEventListener('stdmatchend',async event=>{
  if(event.detail?.status!=='won'||mode!=='solo'||tutorialActive)return;
  const date=today(),stage=date+'-'+player.stageNo+'-'+player.levelNo;
  await collectionLab.passEvent(passKey(),'win',stage);
  await collectionLab.passEvent(calendarKey(),'win',date);
 });
 window.passReady41=monthly=>{
  if(monthly&&window.nyamSys?.subInfo().ready)return true;
  const s=collectionLab.state.passClaims[monthly?calendarKey():passKey()];
  if(s)for(let n=1;n<=Math.min(30,s.xp/100);n++)if(!s.taken.includes(n)||s.premium&&!s.paid?.includes(n))return true;
  return false;
 };
 window.passWaiting=monthly=>{
  const s=collectionLab.state.passClaims[monthly?calendarKey():passKey()];let k=0;
  if(s)for(let n=1;n<=Math.min(30,s.xp/100);n++){if(!s.taken.includes(n))k++;if(s.premium&&!s.paid?.includes(n))k++}
  return k;
 };
 window.openPass=(monthly=false)=>{
  const dlg=node('dialog','trail60'),key=passKey();
  dlg.setAttribute('aria-label','패스');let busy=false;
  let kept=null;
  function draw(){
   const track=monthly?calendarKey():key;
   const s=collectionLab.state.passClaims[track]||{xp:0,taken:[]};
   const level=Math.floor(s.xp/100),unit=monthly?'일':'단계';
   const head=node('header','trailHead'),tabs=node('nav','trailTabs'),note=node('div','trailNote');
   for(const [i,label] of ['시즌 패스','월간 패스'].entries()){
    const b=node('button','trailTab'),pic=new Image();b.type='button';pic.src='art/ui/pass-'+(i?'month':'season')+'.svg';pic.alt='';
    b.append(pic,label);b.setAttribute('aria-pressed',String(i===Number(monthly)));
    if(passReady41(!!i))b.append(node('i','trailDot'));
    b.onclick=()=>{if(busy||monthly===!!i)return;monthly=!!i;kept=null;draw()};tabs.append(b);
   }
   // 단계 + 다음 단계까지 막대: 지금 어디쯤인지 한눈에
   const gauge=node('div','trailGauge'),fill=node('i','');
   fill.style.width=(level>=30?100:s.xp%100)+'%';
   gauge.append(fill,node('span','',level>=30?'최고 단계':monthly?'하루 한 번 이기면 +1일':s.xp%100+' / 100'));
   note.append(node('b','trailLevel',level+unit),gauge);
   const close=node('button','trailClose');close.type='button';close.setAttribute('aria-label','닫기');close.onclick=()=>{if(!busy)dlg.close()};
   head.append(tabs,note,close);
   const steps=Array.from({length:Math.min(30,level)},(_,i)=>i+1);
   const available=steps.filter(n=>!s.taken.includes(n));
   const premium=s.premium?steps.filter(n=>!s.paid?.includes(n)):[];
   const extra=400,plus=n=>monthly?{icon:'coin',label:extra+'G'}:plusOf(n);
   async function take(numbers,paid=[]){
    if(busy||(!numbers.length&&!paid.length)||!dlg.open||key!==passKey())return;
    busy=true;
    try{
     const rewards=numbers.map(n=>{
      if(monthly)return {n,gold:200};
      const reward=prize(n);
      const id=passCard(n,reward);
      if(!reward.gold&&!id)throw Error();
      return {n,id,foil:reward.form?'UR':reward.key?window.stdFoil.sample():null,grade:reward.form||1,gold:reward.gold||0};
     });
     rewards.push(...paid.map(n=>({n,premium:true,gold:monthly?extra:0})));
     if(!await collectionLab.claimPassBatch(track,rewards))throw Error();
     const gold=rewards.reduce((v,r)=>v+r.gold,0),cards=rewards.filter(r=>r.id);
     if(gold)stdWallet.gold+=gold;
     const sum=k=>monthly?0:paid.reduce((v,n)=>v+(plus(n)[k]||0),0),pt=sum('t'),pe=sum('e');
     if(pt||pe)grant({t:pt,e:pe},true);
     draw();
     const first=cards[0],r=first&&cardPresentation.recipeById(first.id);
     const parts=[gold&&gold.toLocaleString('ko-KR')+'G',pt&&'뽑기권 '+pt+'장',pe&&'소환권 '+pe+'장',cards.length&&(cards.length===1?cardUnitName(first.id,first.grade):'카드 '+cards.length+'장')].filter(Boolean);
     window.rewardShow?.({parts,tier:cards.some(c=>c.grade===6)?3:cards.length?2:1,
      count:rewards.length,target:'패스 +',card:r&&cardPresentation.faceFor(r,first.foil,false,false,first.grade)});
    }catch{note.textContent='저장 기록을 확인한 후 다시 열어 주세요.'}
    finally{busy=false}
   }
   const count=available.length+premium.length;
   const all=node('button','trailAll',count?'모두 받기':'받을 보상 없음');all.type='button';
   if(count)all.append(node('em','',String(count)));
   all.disabled=!count;
   all.onclick=async()=>{
    if(busy||all.disabled)return;
    all.disabled=true;
    const lines=[...available.map(n=>n+unit+' · 무료 · '+(monthly?'200G':prize(n).label)),...premium.map(n=>n+unit+' · 프리미엄 · '+plus(n).label)];
    if(await window.batchConfirm(monthly?'월간 패스':'시즌 패스','보상 '+count+'개',lines))await take(available,premium);
    all.disabled=false;
   };
   // 보상 칸 자체가 버튼: 위 무료, 가운데 단계 줄, 아래 프리미엄
   function gift(n,reward,paid){
    const got=paid?s.paid?.includes(n):s.taken.includes(n),open=level>=n&&(!paid||s.premium);
    const b=node('button','trailGift'),pic=new Image();b.type='button';
    pic.src='art/ui/icon-'+reward.icon+'.webp';pic.alt='';
    b.dataset.state=got?'got':open?'ready':'locked';b.disabled=b.dataset.state!=='ready';
    b.append(pic,node('span','',reward.label));
    b.setAttribute('aria-label',n+unit+' '+(paid?'프리미엄 ':'무료 ')+reward.label+' '+(got?'받음':open?'받기':'잠김'));
    b.onclick=()=>{if(!b.isConnected||b.disabled)return;kept=road.scrollLeft;paid?take([],[n]):take([n])};
    return b;
   }
   const main=node('section','trailMain'),side=node('div','trailSide'),road=node('div','trailRoad');
   const free=node('div','trailFree'),prem=node('div','trailPrem'),crown=new Image(),box=new Image();
   box.src='art/ui/icon-gift.webp';crown.src='art/ui/icon-trophy-laurel.webp';box.alt=crown.alt='';
   free.append(box,node('b','','무료'));prem.append(crown,node('b','','프리미엄'),node('small','',s.premium?'열림':window.nyamOffers?.canSell()?window.nyamOffers.label('season'):'준비 중'));
   if(!s.premium&&window.nyamOffers?.canSell()){prem.setAttribute('role','button');prem.tabIndex=0;prem.dataset.buy='1';prem.onclick=()=>{if(window.nyamOffers.sheet('season'))addEventListener('nyam-bought',e=>{if(e.detail==='season')dlg.close()},{once:true})}}
   // 월간 패스는 무료 줄 하나. 예전에 프리미엄을 연 기록이 있으면 그 줄도 보여 준다.
   const single=monthly&&!s.premium,force=(e,o)=>{for(const k in o)e.style.setProperty(k,o[k],'important')};
   const rows={'grid-template-rows':'minmax(0,1fr) clamp(26px,8dvh,42px)'};
   side.append(free);if(single)force(side,rows);else side.append(prem);
   if(prem.dataset.buy)force(prem.querySelector('small'),{color:'#ffe9b0',background:'#5a2a0b','text-shadow':'none',opacity:'1',filter:'none'});
   for(let n=1;n<=30;n++){
    const step=node('div','trailStep');
    step.dataset.on=level>=n?'1':'0';if(n===level)step.dataset.now='1';if(!monthly&&n%5===0)step.dataset.big='1';
    step.append(gift(n,monthly?{icon:'coin',label:'200G'}:prize(n),false),node('b','trailNode',String(n)));
    if(single)force(step,rows);else step.append(gift(n,plus(n),true));
    road.append(step);
   }
   main.append(side,road);
   dlg.dataset.sub=single?'1':'0';
   let lunch=null;
   if(single&&window.nyamOffers){
    const O=window.nyamOffers,i=nyamSys.subInfo(),pic=new Image(),go=node('button','lunchGo',i.on?i.ready?'받기':'내일 또 받아요':O.label('sub'));
    lunch=node('section','lunchBar');pic.alt='';pic.src='art/kitchen/calendar.webp';go.type='button';
    const text=node('div','');text.append(node('b','','매일 도시락'),node('span','',i.on?i.ready?'뽑기권 '+i.ready+' · 소환권 '+i.ready:i.left+'일 남음':'30일 동안 매일 뽑기권 1 · 소환권 1'));
    force(go,{background:'none','box-shadow':'none','border-radius':'0'});
    go.disabled=i.on?!i.ready:!O.buyable('sub');
    go.onclick=()=>{
     if(!nyamSys.subInfo().on){if(O.sheet('sub'))addEventListener('nyam-bought',()=>{if(dlg.open)draw()},{once:true});return}
     const n=nyamSys.subClaim();if(!n)return;draw();window.rewardShow?.({parts:['뽑기권 '+n+'장','소환권 '+n+'장'],tier:1,type:'once',count:2,target:'보상 +'})};
    lunch.append(pic,text,go);
   }
   dlg.replaceChildren(...[head,main,lunch,all].filter(Boolean));
   const next=road.querySelector('[data-state=ready]')||road.querySelector('[data-state=locked]');
   road.scrollLeft=kept??(next?next.parentElement.offsetLeft-road.offsetLeft-road.clientWidth*.3:0);
  }
  document.body.append(dlg);dlg.showModal();draw();dlg.onclose=()=>dlg.remove();
 };
 let grants=[];
 function queueMission(parts){
  if(!grants.length)queueMicrotask(()=>{
   const list=grants.splice(0);
   window.rewardShow?.({parts:list.length>3?['미션 보상 '+list.length+'종']:list,type:'once',count:list.length,target:'보상 +'});
  });
  grants.push(...parts);
 }
 function grant(r,quiet=false){
  missionXP(r);
  try{
   const st=collectionLab.state;
   if(r.t)st.tokens=(st.tokens|0)+r.t;
   if(r.m)st.mileage=(st.mileage|0)+r.m;
   if(r.t||r.m){st.rev++;collectionLab.setTrialGrowth?.(st.trialGrowth)}
  }catch{}
  if(MISSIONS.includes(r)||WEEKLY.includes(r)||r===ALL_CLEAR||r.t||r.m){
   const parts=[r.t&&'뽑기권 '+r.t+'장',r.e&&'소환권 '+r.e+'장',r.m&&'마일리지 '+r.m,r.xp&&'경험치 '+r.xp].filter(Boolean);
   if(!quiet&&parts.length)queueMission(parts);
  }
  if(r.e)window.nyamSys?.addSummon(r.e);
  if(r.xp)try{const g=heroGrowth;g.st.xp=Math.min(540,g.st.xp+r.xp);if(typeof saveHeroProgress==='function')saveHeroProgress()}catch{}
 }
 const rewardText=r=>r.label||[r.t&&'뽑기권 '+r.t+'장',r.m&&'마일리지 '+r.m,r.e&&'소환권 '+r.e+'장',r.xp&&'영웅 경험치 '+r.xp].filter(Boolean).join(' + ');
 function bump(id,n=1){roll();const m=MISSIONS.find(x=>x.id===id);if(!m)return;const before=done(m);S.prog[id]=Math.min(m.need,(S.prog[id]||0)+n);save();if(!before&&done(m))toast('미션 완료! '+m.name)}
 function toast(text){const t=document.createElement('div');t.className='stdToast';t.setAttribute('role','status');t.textContent=text;
  // Settlement already has a reward panel. Keep mission notifications in its flow.
  requestAnimationFrame(()=>{
   const body=document.querySelector('#overlay:not([hidden]) #dialog .dialogBody:has(.resultSheet)');
   if(body){t.className='resultMissionNote';body.prepend(t)}
   else document.body.append(t);
   setTimeout(()=>t.remove(),2200);
  })}

 function sheet(title,build){
  const d=document.createElement('dialog');d.className='stdGradeSheet stdDaily';
  const h=document.createElement('header');const t=document.createElement('h3');t.textContent=title;
  const x=document.createElement('button');x.type='button';x.className='stdX';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();h.append(t,x);d.append(h);
  if(title==='일일 미션'||title==='주간 미션')h.insertBefore(node('span','missionReset',title==='일일 미션'?'매일 0시 초기화':'월요일 0시 초기화'),x);
  build(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();paintDots()});
  document.body.append(d);d.showModal();return d;
 }
 function rewardIcons(reward){
  const group=document.createElement('span');
  group.className='rewardIcons';
  const icons=reward?[reward.t&&'ticket',reward.m&&'medal-purple',reward.e&&'summon']:['trophy-laurel'];
  for(const icon of icons.filter(Boolean)){
   const img=new Image();img.alt='';img.src='art/ui/icon-'+icon+'.webp';group.append(img);
  }
  if(reward)window.itemMark?.(group,'once');return group;
 }
 // The collection receipt also recovers a claim interrupted before daily.v1 was updated.
 function syncAttendance(){
  const receipt=collectionLab.state.attendance;
  if(receipt&&receipt.n>S.att.n)Object.assign(S.att,{n:receipt.n,last:receipt.last});
 }
 function passCard(n,reward=prize(n)){
  return reward.form?EVOLUTIONS[(n/10+Number(month().slice(-2)))%EVOLUTIONS.length]:reward.key?packPick(reward.key)?.id:null;
 }
 function legendChoices(id){
  return collectionLab.list.filter(r=>r.id!==id&&nyamUnits.available(r.id)&&nyamUnits.grade(r)===8&&nyamUnits.permanent(nyamUnits.byId[r.id]));
 }
 function candidates(n){
  const offset=Math.floor(n/7)*3%EVOLUTIONS.length;
  return Array.from({length:Math.min(3,EVOLUTIONS.length)},(_,j)=>
   window.cardPresentation.recipeById(EVOLUTIONS[(offset+j)%EVOLUTIONS.length])).filter(Boolean);
 }
 function packPick(key){
  let ticket=Math.floor(Math.random()*1000000);
  const pick=collectionLab.odds(key).find(item=>(ticket-=item.ppm)<0);
  return pick&&window.cardPresentation.recipeById(pick.id);
 }
 async function claim(n,chosen){
  load();syncAttendance();
  if(S.att.n!==n||!attReady())throw Error('출석 기록이 변경됐어요. 다시 열어 주세요.');
  const reward=ATT[n%7],form=reward.form||1;
  const choices=candidates(n);
  const recipe=reward.choose?chosen:form===4?choices[Math.floor(Math.random()*choices.length)]:packPick(reward.key);
  if(!recipe||(reward.choose&&!choices.includes(recipe)))throw Error('후보를 다시 확인해 주세요.');
  const id=recipe.id,st=collectionLab.state,foil=window.stdFoil;
  const duplicate=!!st.cards[id],copies=duplicate&&reward.choose?3:1;
  const grade=reward.foil||foil.sample();
  const cards={...st.attendance?.cards},old=cards[id];
  cards[id]={grade:Math.max(form,old?.grade||1),foil:foil.order.indexOf(old?.foil)>foil.order.indexOf(grade)?old.foil:grade};
  const last=today();
  const legends=reward.choose?legendChoices(id):[];
  const bonus=legends.length?legends[Math.floor(Math.random()*legends.length)].id:null;
  if(bonus)cards[bonus]={grade:8,foil:cards[bonus]?.foil||'N'};
  const ok=await collectionLab.claimAttendance({n:n+1,last,cards},id,copies,reward.t||0,reward.m||0,bonus);
  if(!ok)throw Error('저장할 수 없어요. 다른 창을 닫고 새로고침해 주세요.');
  load();syncAttendance();save();
  window.combatAudio?.accent?.('reward');
  return {id,bonus,key:reward.key,form,duplicate,copies,grade,attendance:true};
 }
 function node(tag,cls,text){
  const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;
 }
 function openAttendance(){
  load();syncAttendance();
  const n=S.att.n,ready=attReady(),complete=!ready&&n>0&&n%7===0;
  const day=complete?7:n%7,week=Math.floor((complete?n-1:n)/7)+1;
  const choices=candidates(complete?n-1:n);
  const {faceFor,packFor}=window.cardPresentation;
  sheet('출석 보상',d=>{
   d.classList.add('attendance');
   const body=node('div','attContent'),note=node('div','attMessage');
   note.setAttribute('role','status');
   const go=node('button','attClaim');
   go.type='button';
   const title=d.querySelector('h3');
   title.textContent=week+'주차 출석 보상';
   const grid=node('div','rewardWeek');
   ATT.forEach((reward,i)=>{
    const cell=node('div','rewardCell');
    cell.dataset.state=i<day?'got':i===day&&ready?'now':'later';
    cell.append(node('span','rewardDay',(i+1)+'일차'+(i<day?' ✓':i===day&&ready?' · 오늘':'')));
    if(reward.choose){
     cell.classList.add('weekPrize');
     cell.append(node('b','',reward.label));
     const fan=node('div','prizeFan');
     for(const r of choices)fan.append(faceFor(r,reward.foil,false,false,reward.form));
     cell.append(fan,node('span','',complete?'이번 주 수령 완료':day===6&&ready?'오늘 1종 선택':'3종 중 1종 선택'));
    }else{
     cell.append(packFor(reward.key),node('b','',reward.label));
    }
    cell.append(node('small','',rewardText({t:reward.t,m:reward.m})));
    window.itemMark?.(cell,'once');grid.append(cell);
   });
   const remaining=7-day;
   note.textContent=complete?'7일 출석 완료! 내일부터 새 후보가 찾아와요.':
    day===6&&ready?'★6 직접 선택 · 전설 카드 1장 추가':'★6 선택권까지 출석 '+remaining+'회 남음'+(ready?' · 오늘 포함':'');
   go.textContent=!ready?'오늘 출석 완료':day===6?'★6 선택권 열기':'오늘 보상 모두 받기';
   go.disabled=!ready||!navigator.locks?.request;
   if(readOnly||!navigator.locks?.request){
    note.textContent='기록을 보호하려면 기기 저장을 사용할 수 있는 브라우저에서 열어 주세요.';
    go.textContent='저장 상태 확인 필요';
   }
   body.append(grid);d.append(body,note,go);
   let selected,busy=false;
   function choose(){
    title.textContent='★6 요리몬 선택권';
    const row=node('div','rewardChoices');
    for(const r of choices){
     const b=node('button','rewardChoice');
     b.type='button';b.setAttribute('aria-pressed','false');
     const duplicate=!!collectionLab.state.cards[r.id];
     const face=faceFor(r,'UR',false,false,6);const badge=face.querySelector(':scope>b');if(badge)badge.textContent='★6 · '+face.dataset.gem;
     b.append(face,node('span','',duplicate?'보유 중 · 강화 재료 3장':'신규 · 1마리'));
     b.onclick=()=>{
      if(busy)return;
      selected=r;
      for(const item of row.children)item.setAttribute('aria-pressed',String(item===b));
      go.disabled=false;go.textContent=cardUnitName(r.id,6)+' 받기';
      note.textContent=duplicate?'선택하면 같은 카드 3장이 추가돼요.':'선택한 요리몬은 도감과 강화에서 볼 수 있어요.';
     };
     row.append(b);
    }
    body.replaceChildren(row);window.fitKitchenCards?.(body);
    note.textContent='한 마리를 골라 주세요. 중복은 강화 재료 3장으로 받아요.';
    go.disabled=true;go.textContent='1종 선택';
   }
   go.onclick=async()=>{
    if(!d.open||busy||!ready)return;
    if(day===6&&!selected){choose();return}
    busy=true;go.disabled=true;
    if(selected){
     const ok=await window.batchConfirm('★6 선택 확정',cardUnitName(selected.id,6),
      [collectionLab.state.cards[selected.id]?'강화 재료 3장':'신규 요리몬 1마리','전설 카드 1장',rewardText({t:ATT[day].t,m:ATT[day].m})],
      '받은 뒤에는 다른 요리몬으로 바꿀 수 없어요.');
     if(!ok||!d.open){busy=false;go.disabled=false;return}
    }
    let receipt;
    try{
     const run=()=>claim(n,selected);
     receipt=await navigator.locks.request(KEY,run);
    }catch(error){
     note.textContent=error.message||'저장 실패 · 새로고침 후 다시 시도해 주세요.';
     busy=false;go.disabled=false;return;
    }
    const r=window.cardPresentation.recipeById(receipt.id);
    const result=node('div','attResult');
    result.append(faceFor(r,receipt.grade,!receipt.duplicate,false,receipt.form));
    title.textContent=(day+1)+'일차 보상 수령 완료';
    body.replaceChildren(result);window.fitKitchenCards?.(body);
    note.textContent=(receipt.duplicate?'강화 재료 '+receipt.copies+'장':'신규 요리몬 1마리')+' · '+rewardText({t:ATT[day].t,m:ATT[day].m});
    if(receipt.bonus)note.textContent+=' · 전설 카드 1장';
    go.disabled=false;go.textContent='확인';go.onclick=()=>d.close();
    if(d.open)window.stdGachaFx?.([receipt],[receipt.grade]);
   };
  });
 }
 let msTab='daily';
 function tabs(d){const t=document.createElement('div');t.className='msTabs';for(const [k,n] of [['daily','일일'],['weekly','주간'],['ach','업적']]){const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',String(msTab===k));const dot=(k==='daily'&&(MISSIONS.some(m=>done(m)&&!S.got.includes(m.id))||(!S.allGot&&MISSIONS.every(m=>S.got.includes(m.id)))))||(k==='weekly'&&WEEKLY.some(m=>wdone(m)&&!S.wgot.includes(m.id)))||(k==='ach'&&ACH.some(achReady));if(dot)b.classList.add('hasDot');b.onclick=()=>{msTab=k;d.close();openMissions()};t.append(b)}d.append(t)}
 function row(reward,name,sub,pct,state,label,fn){const r=document.createElement('div');r.className='msRow';r.dataset.state=state;const parts=String(sub).split(' · ');const count=parts.length>1?parts.pop():'';r.innerHTML='<div class="msInfo"><b></b><small></small><span class="msBarWrap"><span class="msBar"><i style="width:'+Math.round(pct*100)+'%"></i></span><em class="msCount"></em></span></div><button type="button"></button>';r.prepend(rewardIcons(reward));r.querySelector('b').textContent=name;r.querySelector('small').textContent=parts.join(' · ');r.querySelector('.msCount').textContent=count;const b=r.querySelector('button');b.textContent=label;b.disabled=state!=='ready';b.onclick=fn;return r}
 // The album and achievements share the same tier counters. Claim each
 // unlocked tier in order, including tiers hidden behind the next reward.
 function pendingRewards(group){
  const jobs=[];
  if(group==='daily'){
   for(const m of MISSIONS)if(done(m)&&!S.got.includes(m.id))jobs.push([m.name,m,()=>S.got.push(m.id)]);
   if(!S.allGot&&MISSIONS.every(m=>done(m)||S.got.includes(m.id)))
    jobs.push([ALL_CLEAR.label,ALL_CLEAR,()=>{S.allGot=true;wbump('w_daily')}]);
  }else if(group==='weekly'){
   for(const m of WEEKLY)if(wdone(m)&&!S.wgot.includes(m.id))jobs.push([m.name,m,()=>S.wgot.push(m.id)]);
  }else for(const a of ACH){
   if(group==='album'&&!['a_recipe','a_draw'].includes(a.id))continue;
   for(let i=S.ach[a.id]||0;i<a.tiers.length&&(S.stat[a.stat]||0)>=a.tiers[i];i++)
    jobs.push([a.name+' '+(i+1)+'단계',a.r[i],()=>S.ach[a.id]=i+1]);
  }
  return jobs;
 }
 function collectButton(group,refresh){
  const jobs=pendingRewards(group);
  const b=node('button','stdGradeGo msAll','모두 받기'+(jobs.length?' ('+jobs.length+')':''));
  b.disabled=!jobs.length||readOnly;
  b.onclick=async()=>{
   if(b.disabled||!b.isConnected)return;
   b.disabled=true;
   const labels=list=>list.map(([name,r])=>name+' · '+rewardText(r));
   const totals=['t','m','e'].map(k=>jobs.reduce((v,j)=>v+(j[1][k]||0),0));
   const parts=[totals[0]&&'뽑기권 '+totals[0]+'장',totals[2]&&'소환권 '+totals[2]+'장',totals[1]&&'마일리지 '+totals[1]].filter(Boolean);
   const stamp=S.day+' '+S.week;
   try{
    if(!await window.batchConfirm(group==='album'?'도감 보상':'보상 '+jobs.length+'개',parts.join(' · '),labels(jobs)))return;
    if(!b.isConnected||!b.closest('dialog')?.open)return;
    load();
    const fresh=pendingRewards(group);
    if(readOnly||stamp!==S.day+' '+S.week||JSON.stringify(labels(jobs))!==JSON.stringify(labels(fresh))){
     refresh();toast('받을 보상이 바뀌었어요. 다시 확인해 주세요.');return;
    }
    for(const [,reward,mark] of fresh){mark();grant(reward,true)}
    save();refresh();window.rewardShow?.({parts,type:'once',count:fresh.length,target:'보상 +'});
   }finally{b.disabled=false}
  };
  return b;
 }
 function missionAll(group,d,list){
  const b=collectButton(group,()=>{d.close();openMissions()});
  if(!b.disabled)list.prepend(b);
 }
 function albumButton(refresh){load();return collectButton('album',refresh)}
 function openMissions(){
  load();
  if(msTab==='weekly')return sheet('주간 미션',d=>{tabs(d);const list=document.createElement('div');list.className='msList';for(const m of WEEKLY){const v=Math.min(m.need,S.wprog[m.id]||0),got=S.wgot.includes(m.id);list.append(row(m,m.name,rewardText(m)+' · '+v+'/'+m.need,v/m.need,got?'got':wdone(m)?'ready':'doing',got?'완료':wdone(m)?'받기':'진행 중',()=>{if(!wdone(m)||S.wgot.includes(m.id))return;grant(m);S.wgot.push(m.id);save();toast(rewardText(m)+' 받았어요!');d.close();openMissions()}))}const note=document.createElement('small');note.className='msNote';note.textContent='주간 미션은 매주 월요일에 새로 시작돼요.';missionAll('weekly',d,list);d.append(list,note)});
  if(msTab==='ach')return sheet('업적',d=>{tabs(d);const list=document.createElement('div');list.className='msList';for(const a of ACH){const k=achNext(a),v=S.stat[a.stat]||0;if(k<0){list.append(row(null,a.name+' · 완료',a.tiers.at(-1)+' 달성',1,'got','완료',()=>{}));continue}const goal=a.tiers[k],r=a.r[k];list.append(row(r,a.name+' · '+(k+1)+'단계'+(names[a.stat]?' · '+names[a.stat][k]:''),rewardText(r)+' · '+Math.min(v,goal)+'/'+goal,Math.min(1,v/goal),achReady(a)?'ready':'doing',achReady(a)?'받기':'진행 중',()=>{if(!achReady(a))return;grant(r);S.ach[a.id]=k+1;save();toast(a.name+' 보상을 받았어요!');d.close();openMissions()}))}missionAll('ach',d,list);d.append(list)});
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
   const claimed=MISSIONS.filter(m=>S.got.includes(m.id)).length;
   bonus.innerHTML='<div class="msInfo"><b>모든 미션 완료 보너스</b><small>뽑기권 5장 + 마일리지 20</small><span class="msBarWrap"><span class="msBar"><i style="width:'+Math.round(claimed/MISSIONS.length*100)+'%"></i></span><em class="msCount">'+claimed+'/'+MISSIONS.length+'</em></span></div><button type="button"></button>';
   bonus.prepend(rewardIcons(ALL_CLEAR));const bb=bonus.querySelector('button');bb.textContent=S.allGot?'완료':allDone?'받기':'진행 중';bb.disabled=S.allGot||!allDone;
   bb.onclick=()=>{if(S.allGot||!MISSIONS.every(m=>S.got.includes(m.id)))return;grant(ALL_CLEAR);S.allGot=true;save();wbump('w_daily');toast('보너스 받았어요!');d.close()};
   missionAll('daily',d,list);
   const note=document.createElement('small');note.className='msNote';note.textContent='미션은 매일 자정에 새로 시작돼요.';
   d.append(list,bonus,note);
  });
 }
 function recipes(count){
  if(!Number.isInteger(count)||count<=(S.stat.recipes||0))return;
  stat('recipes',count-(S.stat.recipes||0));
 }
 window.stdDaily={openAttendance,openMissions,bump,recipes,albumButton,ready:missionReady,drawn(n){bump('draw');stat('draw',n)}};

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
 // 보드에 새로 생긴 ★5+/★6+ 요리몬을 셈(합성·소환 모두)
 {const seen=new WeakSet();let primed=null;
  const scan=()=>{try{if(typeof player==='undefined'||!player||!Array.isArray(player.board))return;if(typeof tutorialActive!=='undefined'&&tutorialActive)return;
   const fresh=primed!==player;primed=player;
   for(const u of player.board){if(!u||typeof u!=='object'||seen.has(u))continue;seen.add(u);if(fresh)continue;const g=+u.grade||0;
    if(g>=5){bump('guardian');stat('guardian')}if(g>=6)wbump('w_guardian')}}catch{}};
  setInterval(scan,700)}
 const hookDraw=()=>{try{if(typeof collectionLab==='undefined'||collectionLab.__stdDaily||collectionLab.drawMany.stdDaily)return;collectionLab.__stdDaily=true;const base=collectionLab.drawMany;collectionLab.drawMany=function(...a){const r=base.apply(this,a);if(r&&r.length){bump('draw');stat('draw',r.length)}return r};collectionLab.drawMany.stdDaily=true}catch{}};
 const feastEnd=document.getElementById('fsEnd');
 if(feastEnd)new MutationObserver(()=>{if(!feastEnd.hidden){bump('feast');stat('feast')}}).observe(feastEnd,{attributes:true,attributeFilter:['hidden']});

 load();sync();
 if(!RECIPE_LAB)recipes(discoveryCount());
 let autoShown=false;
 const tick=()=>{
  mount();hookDraw();
  const lobby=document.body.dataset.lobby==='1';
  // Rewards are signalled by the existing lobby badge. No timed overlay during a tap.
  if(lobby)paintDots();
 };
 setInterval(tick,1000);tick();
})();
