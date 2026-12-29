// 12/15 fun2 — 족보별 역할 · 보스 주문서 · 조리 도구 칸 · 비밀 레시피 · 상한 재료 · 조커 연계 · 인접 맛 시너지
// 모든 수치는 아래 NYAM_FUN2 한 곳에서 조절한다. 솔로 실전(튜토리얼·시험 전투 제외)에서만 동작한다.
(()=>{
 const P='nyamnyam.play.fun2.';
 const CFG=window.NYAM_FUN2={
  // 1) 족보 → 역할 성향
  roles:{'2,1,1,1':'딜',pairFlush:'딜',pairStraight:'감속','2,2,1':'지원','3,1,1':'광역',straight:'감속',fourStep:'감속',
   flush:'딜','3,2':'지원',fullFlush:'지원','4,1':'보스',straightFlush:'광역',royal:'만능','5':'만능'},
  roleFx:{딜:{all:.06},광역:{mob:.10},감속:{slow:.35},지원:{aura:.04},보스:{boss:.15},만능:{all:.08,aura:.03}},
  roleText:{딜:'딜 · 피해 +6%',광역:'광역 · 일반 적 +10%',감속:'감속 · 맞히면 느려짐',지원:'지원 · 이웃 +4%',보스:'보스 딜 · 보스 +15%',만능:'만능 · 피해 +8% · 이웃 +3%'},
  // 2) 보스 주문서: 보스 피해 중 주문 요리몬 몫이 share 이상이고 이기면 보상
  order:{share:.3,gold:200,tokens:1},
  // 3) 조리 도구 칸(판당 1칸). 기본 지급 3종 + 상점에서 산 조리 도구
  freeTools:['knife','whisk','wok'],
  tools:{wok:['무쇠 웍',{all:.03}],knife:['셰프 칼과 도마',{mob:.06}],whisk:['거품기 볼',{aura:.02}],burner:['휴대용 버너',{boss:.15}],
   mortar:['돌절구',{spoil:3}],grill:['그릴 프레스',{boss:.12}],roller:['밀대와 반죽',{coin:15}],skillet:['무쇠 프라이팬',{all:.08}],
   steamer:['대나무 찜기',{slow:.25}],cleaver:['중식도',{mob:.18}],piping:['생크림 짤주머니',{secret:2.5}],kettle:['법랑 주전자',{coin:25}],
   copper:['구리 소스팬',{order:2}],grinder:['원두 그라인더',{chain:2}],timer:['주방 타이머',{spoil:5}],waffle:['와플 기계',{aura:.07}],
   roaster:['구리 로스팅 팬',{boss:.20}],spice:['향신료 선반',{all:.10}],pan:['불꽃 팬',{all:.06}],pot:['청옥 냄비',{slow:.2,boss:.05}]},
  // 4) 비밀 레시피: 손패 재료 개수 조건(재료 번호: 개수)
  secrets:[
   ['gimbap','김밥 한 줄',{0:2,10:2}],['eggTower','달걀말이 탑',{1:3,7:1}],['fireTteok','불꽃 떡볶이',{11:2,12:2}],
   ['seaCourse','바다 코스',{9:1,15:1,16:1}],['cheeseFall','치즈 폭포',{8:3,6:1}],['curryParade','카레 대행진',{13:2,0:1,3:1,4:1}]],
  secretGold:150,secretPower:.05,
  // 5) 상한 재료: 고정한 채 rolls번 넘게 돌리면 상함 → 요리몬 피해 -per(최대 max). on:false로 끔
  spoil:{on:true,rolls:3,per:.04,max:.12},
  // 6) 조커 순서 연계(앞 조커 계열 → 다음 조커 계열)
  jokerKind:{coins:'coin',riskCoin:'coin',bounty:'coin',prepKit:'coin',marketNote:'coin',basketAid:'coin',quickOrder:'coin',hunterNote:'coin',coldMarket:'coin',spiceRack:'coin',
   freeze:'frost',coldMist:'frost',slowFront:'frost',deepFrost:'frost',panic:'frost',ambush:'frost',coldSnap:'frost',iceSpice:'frost',
   double:'power',cheer:'power',burst:'power',steadyFire:'power',forgeOverture:'power',royalFeast:'power',goldenTable:'power',knifeReady:'power',warmUp:'power',emberFan:'power',chorus:'power',whetstone:'power',feastBell:'power',chefsTable:'power',
   reroll:'trade',exchange:'trade',exchangeHigh:'trade',exchangePremium:'trade',roll:'trade',extraDraw:'trade',extraReroll:'trade',doublePermit:'trade',reserve:'trade',
   wild:'wild',gold:'wild',merge:'wild',cookingRelay:'wild',luckyLadle:'wild',pantryKey:'trade',send:'wild'},
  chains:[['frost','power','얼리고 굽기',{dmg:.08}],['coin','trade','장보고 손질',{coins:6}],['trade','wild','손질 후 비법',{freeRoll:true}],['power','power','연속 불맛',{dmg:.05}]],
  // 7) 인접 맛 시너지: 상하좌우 이웃 중 같은 맛 계열(문양) 하나당 +per, 최대 max
  synergy:{per:.03,max:.06,cols:7},
  flavorName:['고소한','채소','진한','바다']
 };
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(P+k));return v??d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}};
 const live=s=>{try{return !!s&&s===player&&mode==='solo'&&!tutorialActive&&!RECIPE_LAB}catch{return false}};
 const toast=t=>{const d=document.createElement('div');d.className='stdToast f2Toast';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2600)};
 const sum=(a,k)=>a.reduce((n,x)=>n+(x?.[k]||0),0);

 // ── 조리 도구 칸
 const owned=()=>{const sv=window.stdShopSave?.load?.()||{};const o=new Set(CFG.freeTools);for(const id of sv.owned||[]){if(String(id).startsWith('t-'))o.add(id.slice(2));else if(id==='pan'||id==='pot')o.add(id)}return Object.keys(CFG.tools).filter(id=>o.has(id))};
 const toolId=()=>{const id=read('tool',CFG.freeTools[0]);return owned().includes(id)?id:null};
 const tool=()=>CFG.tools[toolId()]?.[1]||{};
 // Equipment cannot change during one synchronous combat step. Avoid parsing
 // the shop save separately for each enemy of the same area strike.
 let strikeOwner, strikeTick, strikeTool, strikeFrame
 function equippedForHit(s){
  const scene=globalThis.battleScene
  if(!scene?.open||!playing)return tool()
  const frame=scene.stats.frames
  if(strikeOwner!==s||strikeTick!==s.time||strikeFrame!==frame){
   strikeTool=tool();strikeOwner=s;strikeTick=s.time;strikeFrame=frame
  }
  return strikeTool
 }
 const fxText=f=>Object.entries(f).map(([k,v])=>({all:'피해 +'+Math.round(v*100)+'%',mob:'일반 적 +'+Math.round(v*100)+'%',boss:'보스 +'+Math.round(v*100)+'%',aura:'이웃 지원 +'+Math.round(v*100)+'%',
  slow:'감속 +'+Math.round(v*100)+'%',coin:'시작 코인 +'+v,spoil:'상하는 시간 +'+v+'회',secret:'비밀 레시피 골드 ×'+v,order:'주문 보상 ×'+v,chain:'조커 이어쓰기 ×'+v})[k]).join(' · ');
 // 상점 설명: 전투 용어를 모르는 사람도 알게 풀어 쓴다(대표 12-29 "조커연계가 무슨뜻이야")
 const whyText=f=>Object.entries(f).map(([k,v])=>{const p=Math.round(v*100)+'%';return ({all:'모든 적에게 주는 피해 +'+p,mob:'보스가 아닌 적에게 주는 피해 +'+p,boss:'보스에게 주는 피해 +'+p,aura:'지원 요리몬이 옆 칸을 돕는 힘 +'+p,
  slow:'느려지게 하는 요리몬의 감속 +'+p,coin:'전투를 시작할 때 코인 +'+v,spoil:'묶어 둔 재료가 상하기까지 +'+v+'회',secret:'비밀 레시피를 찾은 골드 ×'+v,order:'보스 주문 성공 보상 ×'+v,chain:'조커를 순서대로 이어 쓴 보너스 ×'+v+'\n얼림 → 공격 조커면 피해 +'+8*v+'%'})[k]}).join('\n');
 window.nyamToolWhy=id=>CFG.tools[id]?whyText(CFG.tools[id][1]):'';window.nyamToolFx=id=>CFG.tools[id]?fxText(CFG.tools[id][1]):'';window.nyamFreeTools=CFG.freeTools;

 // ── 족보·역할
 let byName=null;
 const keyOf=u=>{if(u.f2Key)return u.f2Key;if(!byName){byName={};for(const [k,v] of Object.entries(RANK))byName[v[0]]=k}
  const n=String(u.rankName||'').replace(/^위조 /,'');return byName[n]||null};
 const roleOf=u=>u?(u.f2Role||CFG.roles[keyOf(u)]||null):null;
 const fxOf=u=>CFG.roleFx[roleOf(u)]||{};
 const suitOf=u=>{try{const need=dish(u.id)?.need;if(!need?.length)return -1;const c=[0,0,0,0];for(const i of need)c[INGREDIENT_SUIT[i]]++;return c.indexOf(Math.max(...c))}catch{return -1}};
 const neighbors=(s,u)=>{const i=s.board.indexOf(u),C=CFG.synergy.cols;if(i<0)return [];const out=[];
  if(i%C)out.push(s.board[i-1]);if(i%C<C-1)out.push(s.board[i+1]);out.push(s.board[i-C],s.board[i+C]);return out.filter(Boolean)};

 // ── 보스 주문서
 const ORDERS=[
  ['페어 요리몬으로',u=>['2,1,1,1','2,2,1','pairFlush','pairStraight'].includes(keyOf(u))],
  ['삼합 이상으로',u=>['3,1,1','3,2','4,1','5','fullFlush'].includes(keyOf(u))],
  ['코스 계열로',u=>['straight','fourStep','pairStraight','straightFlush'].includes(keyOf(u))],
  ['일미 계열로',u=>['flush','pairFlush','fullFlush','straightFlush','royal'].includes(keyOf(u))],
  ...[[0,'쌀'],[1,'달걀'],[9,'생선'],[8,'치즈'],[12,'고추장'],[3,'당근']].map(([i,n])=>[n+' 요리몬으로',u=>{try{return dish(u.id).need?.includes(i)}catch{return false}}])
 ];
 const orderFor=(stage,level)=>ORDERS[((stage||1)*7+(level||1)*3)%ORDERS.length];

 // ── 전투 상태 초기화(reset 이후)
 function setup(s){
  if(!live(s))return;
  const o=orderFor(s.stageNo,s.levelNo);
  s.f2={order:o[0],bossAll:0,bossHit:0,tool:toolId(),age:[0,0,0,0,0],jokers:[],dmg:0,paid:false};
  const t=tool();if(t.coin)s.coins+=t.coin;
 }
 const wrap=(name,make)=>{const base=window[name];if(typeof base!=='function'||base.f2)return;const f=make(base);Object.assign(f,base);f.f2=true;window[name]=f};
 function hook(){
  wrap('reset',base=>function(...a){const out=base.apply(this,a);try{setup(player)}catch{}return out});
  // 피해 배율: 역할·도구·상한 재료·비밀 레시피·조커 연계·이웃 시너지
  wrap('unitStrikeDamage',base=>function(s,u,r,target,...rest){
   const d=base.call(this,s,u,r,target,...rest);
   if(typeof d!=='number'||!live(s)||!s.f2||!u||!target)return d;
   const f=fxOf(u),t=equippedForHit(s),boss=target.type==='boss';
   let m=1+(f.all||0)+(t.all||0)+(boss?(f.boss||0)+(t.boss||0):(f.mob||0)+(t.mob||0))+(s.f2.dmg||0)+(u.f2Secret?CFG.secretPower:0);
   let aura=0,same=0;const su=suitOf(u);
   for(const n of neighbors(s,u)){aura=Math.max(aura,fxOf(n).aura||0);if(su>=0&&suitOf(n)===su)same++}
   if(aura)m+=aura+(t.aura||0);
   m+=Math.min(CFG.synergy.max,same*CFG.synergy.per);
   m*=1-(u.f2Spoil||0);
   if(f.slow&&target.hp>0)target.slow=Math.max(target.slow||0,f.slow+(t.slow||0));
   const out=d*m;
   if(boss){s.f2.bossAll+=out;try{if(orderFor(s.stageNo,s.levelNo)[1](u))s.f2.bossHit+=out}catch{}}
   return out;
  });
  // 조리: 역할 부여 · 상한 재료 · 비밀 레시피
  wrap('cook',base=>function(s,...a){
   const hand=s?.hand?.slice(),age=s?.f2?.age?.slice();
   const res=base.call(this,s,...a);
   try{if(res?.u&&live(s)&&s.f2){
    res.u.f2Key=res.cookedKey;res.u.f2Role=CFG.roles[res.cookedKey]||null;
    if(CFG.spoil.on&&read('spoil','on')!=='off'){const lim=CFG.spoil.rolls+(tool().spoil||0);const bad=(age||[]).filter(n=>n>=lim).length;
     if(bad){res.u.f2Spoil=Math.min(CFG.spoil.max,bad*CFG.spoil.per);toast('상한 재료 '+bad+'장 · 피해 -'+Math.round(res.u.f2Spoil*100)+'%')}}
    s.f2.age=[0,0,0,0,0];
    if(hand)discover(s,res.u,hand);
   }}catch{}
   return res;
  });
  wrap('reroll',base=>function(s,...a){
   const hold=s?.hold?.slice()||[];const ok=base.call(this,s,...a);
   try{if(ok&&live(s)&&s.f2)s.f2.age=s.f2.age.map((n,i)=>hold.includes(i)?n+1:0)}catch{}
   return ok;
  });
  wrap('exchange',base=>function(s,i,...a){const ok=base.call(this,s,i,...a);try{if(ok&&live(s)&&s.f2&&Number.isInteger(i))s.f2.age[i]=0}catch{}return ok});
  wrap('applyJoker',base=>function(s,id,...a){
   const ok=base.call(this,s,id,...a);
   try{if(ok&&live(s)&&s.f2){
    const kind=CFG.jokerKind[id],prev=s.f2.jokers.at(-1);s.f2.jokers.push(kind||'etc');
    const c=CFG.chains.find(([a,b])=>a===prev&&b===kind);
    if(c){const k=tool().chain||1,e=c[3];
     if(e.dmg)s.f2.dmg+=e.dmg*k;if(e.coins)s.coins=Math.min(999,s.coins+Math.round(e.coins*k));if(e.freeRoll)s.freeRoll=true;
     s.f2.lastChain=c[2];toast('조커 이어쓰기! '+c[2]+(e.dmg?' · 피해 +'+Math.round(e.dmg*k*100)+'%':e.coins?' · 코인 +'+Math.round(e.coins*k):' · 다음 패 무료'))}
   }}catch{}
   return ok;
  });
  wrap('render',base=>function(...a){const out=base.apply(this,a);try{paint()}catch{}return out});
 }
 // 상한 재료 표시(그림은 그대로, 색만 바래게)
 function paint(){
  const s=player,slots=document.querySelectorAll('#slots .slot');
  const on=live(s)&&s.f2&&s.hand&&CFG.spoil.on&&read('spoil','on')!=='off';
  const lim=CFG.spoil.rolls+(tool().spoil||0);
  slots.forEach((b,i)=>{const a=on?s.f2.age[i]||0:0,bad=on&&a>=lim;b.classList.toggle('f2Spoiled',bad);b.classList.toggle('f2Aging',on&&a===lim-1);
   let tag=b.querySelector(':scope>.f2SpoilTag');if(bad&&!tag){tag=document.createElement('span');tag.className='f2SpoilTag';tag.textContent='상함';b.append(tag)}else if(!bad&&tag)tag.remove()});
 }

 // ── 비밀 레시피
 function discover(s,u,hand){
  const c={};for(const i of hand)c[i]=(c[i]||0)+1;
  const found=read('secrets',[]);
  for(const [id,name,need] of CFG.secrets){
   if(!Object.entries(need).every(([i,n])=>(c[i]||0)>=n))continue;
   u.f2Secret=id;
   if(found.includes(id))continue;
   found.push(id);write('secrets',found);
   const g=CFG.secretGold*(tool().secret||1);
   try{if(window.stdWallet)window.stdWallet.gold+=g}catch{}
   reveal(name,g);break;
  }
 }
 function reveal(name,g){
  const el=document.createElement('div');el.className='f2Secret';el.setAttribute('role','status');
  el.innerHTML='<small>비밀 레시피 발견!</small><b></b><em></em>';
  el.querySelector('b').textContent=name;el.querySelector('em').textContent='도감 기록 · 골드 +'+g;
  (document.getElementById('field')?.parentElement||document.body).append(el);
  try{window.combatAudio?.play('legend',6)}catch{}
  el.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-50%) scale(1.08)',opacity:1,offset:.3},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.85},{opacity:0}],{duration:2400,fill:'forwards'});
  setTimeout(()=>el.remove(),2450);
 }

 // ── 판 끝: 보스 주문서 보상
 addEventListener('stdmatchend',e=>{
  const s=(()=>{try{return player}catch{return null}})();
  if(!live(s)||!s.f2||s.f2.paid)return;s.f2.paid=true;
  const share=s.f2.bossAll?s.f2.bossHit/s.f2.bossAll:0,ok=e.detail?.status==='won'&&share>=CFG.order.share;
  let gold=0,tok=0;
  if(ok){gold=Math.round(CFG.order.gold*(tool().order||1));tok=CFG.order.tokens;
   try{window.stdWallet.gold+=gold}catch{}
   try{collectionLab.state.tokens+=tok;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth)}catch{}}
  s.f2.result={ok,share,gold,tok};
  let tries=0;const put=()=>{
   const box=document.querySelector('#dialog .stdGains .stdGainRow');
   if(!box){if(++tries<40)setTimeout(put,150);return}
   if(box.querySelector('.f2OrderGain'))return;
   const n=document.createElement('span');n.className='f2OrderGain';n.innerHTML='<small></small><strong></strong>';
   n.dataset.order=s.f2.order;
   n.querySelector('small').textContent='보스 주문';
   n.dataset.detail=ok?'골드 +'+gold+' · 뽑기권 +'+tok+'장':'보스 피해 '+Math.round(share*100)+'%';
   n.querySelector('strong').textContent=ok?'달성':Math.round(share*100)+'%';
   n.dataset.ok=String(ok);box.append(n);
  };setTimeout(put,360);
 });

 // ── 전투 선택 창: 조리 도구 칸 · 보스 주문 · 비밀 레시피 기록
 function sheetUI(){
  const host=document.getElementById('battleSetup');if(!host||document.getElementById('f2Kit'))return;
  const row=document.createElement('div');row.id='f2Kit';
  row.innerHTML='<button type="button" id="f2ToolSlot" aria-haspopup="dialog"><img alt=""><span><small>조리 도구</small><b></b></span></button><button type="button" id="f2SecretBook"><span><small>비밀 레시피</small><b></b></span></button><p id="f2BossOrder"></p>';
  host.querySelector('.choices')?.before(row)??host.append(row);
  row.querySelector('#f2ToolSlot').onclick=openTools;
  row.querySelector('#f2SecretBook').onclick=openBook;
  refreshSheet();
  document.getElementById('startSheet')?.addEventListener('toggle',refreshSheet);
  new MutationObserver(refreshSheet).observe(document.getElementById('worldOpen')||host,{childList:true,subtree:true,characterData:true});
 }
 function refreshSheet(){
  const id=toolId(),btn=document.getElementById('f2ToolSlot');if(!btn)return;
  const img=btn.querySelector('img');img.hidden=!id;if(id)img.src=toolImage(id);
  btn.querySelector('b').textContent=id?CFG.tools[id][0]:'비어 있음';btn.title=id?fxText(CFG.tools[id][1]):'';
  document.querySelector('#f2SecretBook b').textContent=read('secrets',[]).length+' / '+CFG.secrets.length;
  let st=1,lv=1;try{st=chosenWorld();lv=chosenLevel()}catch{}
  document.getElementById('f2BossOrder').textContent='보스 주문 · '+orderFor(st,lv)[0]+' 보스 피해 '+Math.round(CFG.order.share*100)+'% · 골드 +'+Math.round(CFG.order.gold*(tool().order||1));
 }
 function sheet(title,fill){
  const d=document.createElement('dialog');d.className='f2Sheet';
  d.innerHTML='<header><h3></h3><button type="button" class="f2Close" aria-label="닫기">×</button></header><div class="f2Body"></div>';
  d.querySelector('h3').textContent=title;d.querySelector('.f2Close').onclick=()=>d.close();
  d.onclose=()=>d.remove();fill(d.querySelector('.f2Body'),d);document.body.append(d);d.showModal();return d;
 }
 function toolImage(id){
  if(id==='knife')return 'art/kitchen/knife.webp';return (id==='pan'||id==='pot'?'':'art/tools/')+id+'.webp';
 }
 function openTools(){
  sheet('조리 도구 칸',(body,d)=>{
   const have=owned(),cur=toolId();
   for(const [id,[name,fx]] of Object.entries(CFG.tools)){
    const b=document.createElement('button');b.type='button';b.className='f2Tool';b.dataset.tool=id;
    b.disabled=!have.includes(id);b.setAttribute('aria-pressed',String(id===cur));
    b.innerHTML='<img alt="" src="'+toolImage(id)+'"><b></b><small></small>';
    b.querySelector('b').textContent=name;b.querySelector('small').textContent=have.includes(id)?fxText(fx):'상점에서 구매';
    b.onclick=()=>{write('tool',id);window.dispatchEvent(new CustomEvent('nyam-tool-picked',{detail:id}));refreshSheet();d.close()};body.append(b);
   }
  });
 }
 function openBook(){
  sheet('비밀 레시피 도감',body=>{
   const found=read('secrets',[]);
   for(const [id,name,need] of CFG.secrets){
    const foundIt=found.includes(id),n=document.createElement('button');
    n.type='button';n.className='f2Entry';n.dataset.found=String(foundIt);
    const label=foundIt?name:'해금 방법';
    const hint=Object.entries(need).map(([i,count])=>M[i][0]+' ×'+count).join(' + ');
    n.textContent=label;n.setAttribute('aria-expanded','false');
    n.onclick=()=>{
     const show=n.getAttribute('aria-expanded')!=='true';
     n.classList.toggle('recipeLock',!foundIt&&!show);
     n.textContent=show?hint+' · 한 손패로 조리':label;
     n.setAttribute('aria-expanded',String(show));
    };
    if(!foundIt)n.classList.add('recipeLock');
    body.append(n);
   }
   const p=document.createElement('p');p.className='f2Hint';p.textContent='특별한 재료 조합으로 처음 조리하면 기록돼요.';body.append(p);
  });
 }
 hook();sheetUI();addEventListener('load',()=>{hook();sheetUI()});setTimeout(()=>{hook();sheetUI()},1600);
 window.nyamFun2={cfg:CFG,roleOf,keyOf,orderFor,toolId,owned,setTool:id=>{write('tool',id);refreshSheet()},secrets:()=>read('secrets',[]),setup,paint,neighbors,suitOf};
})();
