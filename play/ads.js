// 12/15 광고·방치 보상 — 실제 광고 SDK·결제는 연결하지 않는다(가짜 3초 광고 · 가짜 구매).
// 출시 때는 window.nyamAdProvider 를 실제 SDK 어댑터로 바꾸면 된다(showRewarded/buyAdFree/restore).
(()=>{
 const release=window.NYAM_RELEASE===true||window.NYAM_LIVE_ECONOMY;
 const P=window.NYAM_RELEASE?'nyamnyam.play.release.ads.':'nyamnyam.play.ads.';
 const CFG=window.NYAM_ADS={
  adMs:3000,
  limits:{freeDraw:3,trade:5,shopRefresh:3,attend:1},   // 하루 횟수
  drawTokens:1,                                          // 무료 뽑기 1회 = 뽑기권 1장
  attendBonus:{tokens:1,gold:300},
  idle:{maxH:8,minMin:10,perH:{gold:120,basket:.25,tokens:.25,pieces:1},rollbackMs:120000},
  deals:[['startcoin','든든한 장바구니',105],['revive','비상 냄비',350],['charm','행운 부적',175],['basket3','든든한 장바구니 3개',300]]
 };
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(P+k));return v??d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}};
 const dayKey=()=>nyamClock.dayNumber();
 const toast=t=>{const d=document.createElement('div');d.className='stdToast adToast';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2600)};
 if(!read('first',0))write('first',Date.now());

 // ── 광고 제공자(테스트용 가짜). 실제 SDK는 넣지 않는다.
 const fake={
  name:'fake',
  show(kind){
   return new Promise(done=>{
    const d=document.createElement('dialog');d.className='adFake';d.dataset.kind=kind;
    d.innerHTML='<p class="adTag">테스트 광고</p><b class="adCount"></b><small></small><button type="button" class="adSkip"></button>';
    const count=d.querySelector('.adCount'),btn=d.querySelector('.adSkip'),note=d.querySelector('small');
    note.textContent=kind==='rewarded'?'끝까지 보면 보상을 받아요':'잠깐 광고가 나와요';
    btn.textContent=kind==='rewarded'?'그만 보기':'닫기';
    const end=performance.now()+CFG.adMs;let finished=false,timer;
    const tick=()=>{if(!d.open)return;const left=Math.max(0,end-performance.now());count.textContent=Math.ceil(left/1000)||'✓';
     if(left<=0){finished=true;btn.textContent='보상 받기';if(kind!=='rewarded')d.close();return}timer=setTimeout(tick,100)};
    btn.onclick=()=>d.close();
    d.addEventListener('cancel',e=>{if(kind!=='rewarded'&&!finished)e.preventDefault()});
    d.onclose=()=>{clearTimeout(timer);d.remove();done(finished)};
    document.body.append(d);d.showModal();tick();
   });
  },
  showRewarded(){return this.show('rewarded')},
  // 가짜 구매: 영수증을 기기에 남기고 복원 때 다시 읽는다.
  async buyAdFree(){write('receipt',{sku:'adfree',at:Date.now()});return true},
  async restore(){return read('receipt',null)?.sku==='adfree'?['adfree']:[]}
 };
 if(!release&&!window.nyamAdProvider)window.nyamAdProvider=fake;
 const provider=()=>window.nyamAdProvider||(release?null:fake);

 const st=()=>{const s=read('state',{});const d=dayKey();if(s.day!==d&&(nyamClock.settled||!s.day))Object.assign(s,{day:d,...(!s.day||d>s.day?{used:{}}:{})});s.used=s.used||{};return s};
 const left=place=>{const lim=CFG.limits[place];return lim==null?Infinity:lim-(st().used[place]||0)};
 const spend=place=>{const s=st();s.used[place]=(s.used[place]||0)+1;write('state',s)};
 const adFree=()=>read('adfree',false)===true;
 const available=()=>adFree()||typeof provider()?.showRewarded==='function';
 const label=text=>(adFree()?'':'광고 보고 · ')+text;
 let busy=false;
 // 보상형 광고: 광고 제거면 광고 없이 바로 준다.
 async function rewarded(place,grant){
  if(!available()||busy||left(place)<=0)return false;
  busy=true;
  try{
   let ok=adFree();
   if(!ok){
    try{ok=await provider().showRewarded(place)}
    catch{toast('광고 연결 실패 · 다시 시도해 주세요');return false}
   }
   if(!ok){toast('끝까지 봐야 보상을 받아요');return false}
   spend(place);await grant();return true;
  }finally{busy=false}
 }
 const addTokens=n=>{try{collectionLab.state.tokens+=n;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth);return true}catch{return false}};
 const addPieces=n=>{try{collectionLab.state.mileage=(collectionLab.state.mileage||0)+n;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth);return true}catch{return false}};
 const addGold=n=>{try{window.stdWallet.gold+=n;return true}catch{return false}};
 const button=(id,text,on)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='adBtn';b.textContent=label(text);b.onclick=on;return b};
 const solo=()=>{try{return mode==='solo'&&!tutorialActive&&!!player}catch{return false}};
 const tutorialDone=()=>{try{return localStorage.getItem('nyamnyam.play.tutorial.v1')==='done'}catch{return false}};

 // 승리 보상은 이미 지급됨. 현재 결과에서만 추가 골드를 선택한다.
 addEventListener('stdmatchend',event=>{
  if(!available()||!solo()||event.detail?.status!=='won')return;
  const owner=player;
  let tries=0;
  function offer(){
   if(player!==owner||owner.adDoubled)return;
   const box=document.querySelector('#dialog .stdGains'),g=owner.stdGoldEarned|0;
   if(!box?.querySelector('.ecoGold')||!g){if(++tries<40)setTimeout(offer,150);return}
   if(document.getElementById('adDouble'))return;
   const b=button('adDouble','골드 2배 (+'+g.toLocaleString('ko-KR')+'G)',async()=>{
    if(owner.adDoubled||b.disabled||player!==owner)return;
    b.disabled=true;
    try{
     await rewarded('stageDouble',()=>{
      if(owner.adDoubled)return;
      owner.adDoubled=true;addGold(g);b.textContent='골드 2배 받음';
     });
    }finally{b.disabled=!!owner.adDoubled}
   });
   const body=box.closest('#dialog').querySelector('.r16Sub');
   if(body)body.after(b);else box.before(b);
  }
  setTimeout(offer,250);
 });

 // 2) 부활: 무료 '한 번 더!'·비상 냄비를 다 쓴 뒤, 멈춘 채로 광고 부활을 물어본다.
 const wrapLose=()=>{
  const base=window.stdBeforeLose;if(typeof base!=='function'||base.adRevive)return;
  const f=function(s){
   if(base(s))return true;
   try{
    if(!available()||!solo()||s!==player||s.adRevived||!(typeof overflow==='function'&&overflow(s.enemies.length)))return false;
    if(window.stdInv?.get('revive')>0&&!s.stdPotUsed)return false;
    s.adRevived=true;s.status='live';s.adHold=true;askRevive(s);return true;
   }catch{return false}
  };
  Object.assign(f,base);f.adRevive=true;window.stdBeforeLose=f;
 };
 const wrapStep=()=>{
  const base=window.step;if(typeof base!=='function'||base.adHold)return;
  const f=function(...a){if(a[0]?.adHold)return;return base.apply(this,a)};
  Object.assign(f,base);f.adHold=true;window.step=f;
 };
 function askRevive(s){
  const d=document.createElement('dialog');d.className='adRevive';
  d.innerHTML='<b>적이 넘쳤어요!</b><p>한 번 더 해 볼까요?</p><div></div>';
  const row=d.querySelector('div'),no=document.createElement('button');no.type='button';no.textContent='포기하기';no.className='adNo';
  const yes=button('adReviveYes','부활',async()=>{
   yes.disabled=no.disabled=true;
   const ok=await rewarded('revive',()=>{
    const liveE=s.enemies.filter(e=>e.hp>0&&e.type!=='boss').sort((a,b)=>(b.d||0)-(a.d||0));
    for(const e of liveE.slice(0,Math.ceil(liveE.length*.5)))e.hp=0;
    s.enemies=s.enemies.filter(e=>e.hp>0);s.freezeTime=Math.max(s.freezeTime||0,4);
   });
   d.close();if(ok){s.adHold=false;toast('부활! 앞선 적을 치우고 4초 얼렸어요')}else lose(s);
  });
  no.onclick=()=>{d.close();lose(s)};
  row.append(yes,no);document.body.append(d);d.showModal();
  d.addEventListener('cancel',e=>e.preventDefault());
 }
 function lose(s){
  s.adHold=false;if(s.status!=='live')return;s.status='lost';
  try{dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'lost',kills:s.kills,wave:s.wave}}))}catch{}
  try{finish()}catch{}
 }

 // 3) 교환·다시 돌리기 추가(전투 중, 판당 1회)
 function tradeUI(){
  if(document.body.dataset.turn==='fight'){
   const b=document.getElementById('adTrade');if(b&&!b.hidden)b.hidden=true;
   return;
  }
  if(!available())return;
  const host=document.querySelector('.kitchen .actions');if(!host)return;
  let b=document.getElementById('adTrade');
  if(!b){b=button('adTrade','교환 +1',async()=>{const s=player;
   if(await rewarded('trade',()=>{s.adTrade=true;s.exchanged=false;s.freeRoll=true;try{render()}catch{}}))toast('교환 1번 더 · 다음 패 무료')});b.textContent=adFree()?'교환 +1':'광고로 교환 +1';host.append(b)}
  let show=false;try{show=solo()&&player.status==='live'&&!ended&&player.exchanged&&(!window.stdTurn?.on()||stdTurn.phase==='prep')&&!player.adTrade&&left('trade')>0&&!!player.hand}catch{}
  if(b.hidden===show)b.hidden=!show;
 }
 setInterval(tradeUI,500);

 // 4) 출석 보상 2배(오늘 출석을 받은 뒤)
 new MutationObserver(()=>{
  const d=document.querySelector('dialog.attendance[open]');if(!available()||!d||d.querySelector('#adAttend'))return;
  if(d.querySelector('.rewardCell[data-state=now]')||!d.querySelector('.rewardCell[data-state=got]')||left('attend')<=0)return;
  const b=button('adAttend','출석 2배 (뽑기권 +'+CFG.attendBonus.tokens+'장)',async()=>{
   if(await rewarded('attend',()=>{addTokens(CFG.attendBonus.tokens);addGold(CFG.attendBonus.gold)})){b.disabled=true;b.textContent='출석 2배 받았어요'}
  });
  (d.querySelector('.attContent')||d).append(b);
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-state','open']});

 // 5) 상점 '무료 보상' 칸: 무료 뽑기 · 주방 특가(새로고침) · 광고 제거 · 구매 복원
 function deals(force){
  const s=read('deals',null);
  if(!force&&s&&(s.day>=dayKey()||!nyamClock.settled))return s;
  const seed=(Date.now()/1000|0)+(s?.n||0);const pool=CFG.deals.map((d,i)=>[d,(seed*31+i*17)%97]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0][0]);
  const n={day:dayKey(),n:(s?.n||0)+1,ids:pool,bought:[]};write('deals',n);return n;
 }
 function tile41(box,shelf){const tile=box.firstElementChild;tile.id='freeShelf41';tile.classList.add('free41');shelf.append(tile)}
 function shelfUI(){
  const shelf=document.getElementById('shelf');
  const section=document.querySelector('#store[open] .stdTabs [aria-pressed=true]')?.dataset.section;
  const on=['free','utility','money'].includes(section)&&document.getElementById('shopSearch')?.parentElement.hidden;
  const old=document.querySelector('#adShelf,#freeShelf41');
  if(!shelf||!on){old?.remove();return}
  if(old&&old.parentElement===shelf&&shelf.lastElementChild===old)return;
  old?.remove();
  const box=document.createElement('div');box.id='adShelf';
  const h=t=>{const e=document.createElement('h3');e.className='adHead';e.textContent=t;box.append(e)};
  if(section==='free'){

  const draw=button('adFreeDraw','무료 뽑기 '+Math.max(0,left('freeDraw'))+'/'+CFG.limits.freeDraw,async()=>{
   if(await rewarded('freeDraw',()=>addTokens(CFG.drawTokens))){toast('뽑기권 +'+CFG.drawTokens+'장 (뽑기 1회분)');redraw()}});
  if(available()){
   box.id='freeShelf41';box.className='free41';
   const tile=document.createElement('article');tile.className='stdCard';
   const count=Math.max(0,left('freeDraw'));
   tile.innerHTML='<div class="stdArt" style="grid-row:1!important;height:100%!important;background:transparent url(art/ui/icon-ticket.webp) center / auto 72% no-repeat!important"></div><b class="stdName" style="grid-row:2!important">뽑기권 '+CFG.drawTokens+'장</b><span style="position:absolute;top:2px;right:3px;padding:1px 5px;background:#166248;color:white!important;border-radius:7px;font:clamp(10px,3dvh,15px) Kitchen">'+count+'회</span>';
   draw.disabled=!count;draw.className='stdPrice';draw.dataset.glyph='gift';draw.textContent=!count?'오늘 완료':adFree()?'바로 받기':'광고 보기';
   draw.style.setProperty('grid-row','3','important');tile.append(draw);box.append(tile);
  }
  if(box.children.length){tile41(box,shelf)}return}
  if(section==='utility'){
  box.className='deals23';h('주방 특가');
  const ds=deals(false),row=document.createElement('div');row.className='adDeals';
  for(const id of ds.ids){const d=CFG.deals.find(x=>x[0]===id);if(!d)continue;
   const card=document.createElement('article');card.className='stdCard special23';
   const b=document.createElement('button');b.type='button';b.dataset.deal=id;
   const sold=ds.bought.includes(id);b.disabled=sold;b.className='stdPrice '+(sold?'equip':'cost gold');
   b.textContent=sold?'구매 완료':d[2]+'G';b.setAttribute('aria-label',d[1]+' '+b.textContent);
   b.onclick=()=>{if(!b.isConnected||b.disabled)return;
    const cur=deals(false);
    if(cur.n!==ds.n||cur.day!==ds.day||cur.bought.includes(id)||!cur.ids.includes(id)){redraw();return}
    const w=window.stdWallet;if(!w||w.gold<d[2]){toast('골드가 부족해요');return}
    w.gold-=d[2];if(id==='basket3')window.stdInv?.add('startcoin',3);else window.stdInv?.add(id,1);
    b.disabled=true;cur.bought.push(id);write('deals',cur);toast(d[1]+' 구매 완료');redraw()};
   const icon=new Image();
   icon.alt='';icon.src=({charm:'art/kitchen/pendant.webp',revive:'pot.webp'})[id]||'art/kitchen/basket.webp';
   const name=document.createElement('b');name.className='stdName';name.textContent=d[1];
   const art=document.createElement('div');art.className='stdArt';art.append(icon);
   card.append(art,name,b);row.append(card)}
  box.append(row);
  const ref=button('adShopRefresh','특가 새로고침 '+Math.max(0,left('shopRefresh'))+'/'+CFG.limits.shopRefresh,async()=>{
   if(await rewarded('shopRefresh',()=>deals(true)))redraw()});
  ref.className='refresh23';ref.textContent=(adFree()?'새로고침 ':'광고 보고 새로고침 ')+Math.max(0,left('shopRefresh'))+'/'+CFG.limits.shopRefresh;
  ref.disabled=left('shopRefresh')<=0;if(available())box.append(ref);
  shelf.append(box);return}
  if(release)return
  h('광고 제거');
  const buy=document.createElement('button');buy.type='button';buy.id='adFreeBuy';buy.className='adBtn';
  buy.textContent=adFree()?'광고 제거 · 보유 중':'광고 제거 · 테스트 구매';buy.disabled=adFree();
  buy.onclick=async()=>{if(adFree())return;if(!confirmBuy())return;if(await provider().buyAdFree()){write('adfree',true);toast('광고 제거 완료 · 보상은 바로 받기');redraw()}};
  const rs=document.createElement('button');rs.type='button';rs.id='adRestore';rs.className='adBtn';rs.textContent='구매 복원';
  rs.onclick=async()=>{const got=await provider().restore();if(got.includes('adfree')){write('adfree',true);toast('광고 제거를 복원했어요')}else toast('복원할 구매가 없어요');redraw()};
  box.append(buy,rs);
  const note=document.createElement('small');note.className='adNote';note.textContent='테스트판 · 실제 결제·광고 없음';box.append(note);
  shelf.append(box);
 }
 const confirmBuy=()=>true;// 가짜 구매 흐름: 결제창 없이 영수증만 남긴다.
 function redraw(){document.querySelector('#adShelf,#freeShelf41')?.remove();shelfUI()}
 new MutationObserver(shelfUI).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','open']});

 // 6) 방치 보상: 최대 8시간 · 기기 시간 되돌리기 방지
 function idleState(){const now=nyamClock.now(),s=read('idle',null)||{last:now,max:now};
  if(now<s.max-CFG.idle.rollbackMs){s.last=now;s.max=now;s.rollback=true}else s.max=Math.max(s.max,now);
  write('idle',s);return s}
 function idleReward(ms){const h=Math.min(CFG.idle.maxH,ms/36e5),r0=CFG.idle.perH,sub=window.nyamSys?.subInfo?.().on?1.5:1,r={gold:r0.gold*sub,basket:r0.basket*sub,tokens:r0.tokens*sub,pieces:r0.pieces*sub};
  return {h,sub:sub>1,gold:Math.floor(r.gold*h),basket:Math.floor(r.basket*h),tokens:Math.floor(r.tokens*h),pieces:Math.floor(r.pieces*h)}}
 function grantIdle(r,k=1){addGold(r.gold*k);if(r.basket)window.stdInv?.add('startcoin',r.basket*k);if(r.tokens)addTokens(r.tokens*k);if(r.pieces)addPieces(r.pieces*k)}
 // A fresh session has no offline time, even if the wall clock jumps forward.
 let idleOpen=false,returned=!!read('idle',null);
 function checkIdle(){
  if(idleOpen||document.hidden||!nyamClock.settled)return;
  const s=idleState();
  if(s.rollback){delete s.rollback;write('idle',s);toast('기기 시간이 바뀌어 방치 보상을 새로 세요');return}
  if(!returned)return;
  const home=document.getElementById('homeScreen');
  if(!home||home.hidden||document.getElementById('guest')?.offsetParent||!tutorialDone()||document.querySelector('dialog[open]'))return;
  const ms=nyamClock.now()-s.last;if(ms<CFG.idle.minMin*6e4)return;
  const r=idleReward(ms);if(!r.gold)return;
  idleOpen=true;
  const d=document.createElement('dialog');d.className='adIdle';
  const hh=Math.floor(r.h),mm=Math.floor((r.h-hh)*60);
  d.innerHTML='<b>방치 보상</b><button type="button" class="adIdleX" aria-label="닫기"><img src="art/kitchen/exit.webp" alt=""></button><p class="adIdleTime"></p><ul></ul><div></div>';d.querySelector('.adIdleX').onclick=()=>claim(1);
  d.querySelector('.adIdleTime').textContent=(hh?hh+'시간 ':'')+mm+'분 적립 · 최대 '+CFG.idle.maxH+'시간'+(r.sub?' · 도시락 +50%':'');
  const ul=d.querySelector('ul');
  for(const [n,v] of [['골드',r.gold],['재료 바구니',r.basket],['뽑기권',r.tokens],['카드 조각',r.pieces]])if(v){const li=document.createElement('li');li.dataset.k=n;const ic={'골드':'art/ui/icon-coin.webp','재료 바구니':'art/kitchen/basket.webp','뽑기권':'art/ui/icon-ticket.webp','카드 조각':'art/ui/icon-cards.webp'}[n];li.innerHTML=(ic?'<img src="'+ic+'" alt="">':'')+'<span></span><b></b>';li.querySelector('span').textContent=n;li.querySelector('b').textContent='+'+v.toLocaleString('ko-KR')+(n==='뽑기권'?'장':'');ul.append(li)}
  const claim=k=>{const cur=idleState();cur.last=nyamClock.now();write('idle',cur);grantIdle(r,k);d.close()};
  const take=document.createElement('button');take.type='button';take.id='adIdleTake';take.textContent='그냥 받기';take.onclick=()=>claim(1);
  const dbl=button('adIdleDouble','2배 받기',async()=>{take.disabled=dbl.disabled=true;
   const ok=await rewarded('idleDouble',()=>{});claim(ok?2:1);if(ok)toast('방치 보상 2배!')});
  if(available())d.querySelector('div').append(dbl);
  /* 광고를 없앤 사람에게도 안 산 사람에게도 '그냥 받기'는 늘 함께 둔다(대표 12-29) */d.querySelector('div').append(take);
  d.onclose=()=>{idleOpen=false;d.remove()};
  d.tabIndex=-1;d.style.outline='none';document.body.append(d);d.showModal();d.focus();
 }
 setInterval(()=>{if(!document.hidden)idleState()},60000);
 addEventListener('pagehide',()=>idleState());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(checkIdle,600);else {returned=true;idleState()}});
 const hook=()=>{wrapLose();wrapStep()};
 hook();addEventListener('load',hook);setTimeout(hook,1600);
 setTimeout(checkIdle,1800);
 document.getElementById("guest")?.addEventListener("click",()=>setTimeout(checkIdle,650));
 new MutationObserver(()=>{if(!document.getElementById('homeScreen')?.hidden)setTimeout(checkIdle,400)}).observe(document.getElementById('homeScreen')||document.body,{attributes:true,attributeFilter:['hidden']});
 window.nyamAds={available,cfg:CFG,rewarded,left,adFree,setAdFree:v=>!release&&write('adfree',!!v),grantAdFree:()=>window.NYAM_BILLING_READY===true&&write('adfree',true),idleReward,checkIdle,idleState,deals,provider};
})();
