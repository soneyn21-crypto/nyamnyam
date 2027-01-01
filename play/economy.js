// 2026-12-13 대표 지시: "게임 재화도 소비를 이끌어내야 한다" — 저장되는 지갑 · 판마다 골드 획득 · 소모품
//  - 골드: 전투·미션으로 버는 게임 재화(소모품·뽑기권 교환·조리 도구·테두리 승급에 씀)
//  - 다이아: 유료 재화(베타는 체험 잔액). 실제 결제는 대표 승인 전까지 연결하지 않음
//  - 베타(BETA_UNLIMITED)에서는 불러올 때 잔액을 넉넉히 채워 둔다. 출시 때 beta.js만 끄면 실제 경제로 동작
(() => {
 const prefix=window.NYAM_RELEASE===true?'nyamnyam.play.release.':'nyamnyam.play.';
 const WK=prefix+'wallet.v1',IK=prefix+'inv.v1',SK=prefix+'shopown.v1',AK=prefix+'autouse.v1';
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const w=Object.assign({gold:1500,cash:300},read(WK,{}));// 처음 시작 선물: 골드 1,500 · 다이아 300
 for(const k of ['gold','cash'])if(!Number.isSafeInteger(w[k])||w[k]<0)w[k]=0;
 if(window.BETA_UNLIMITED){w.gold=Math.max(w.gold,999999);w.cash=Math.max(w.cash,999999)}
 // Retire the old device unlock in the same write as its one-time refund.
 if(w.formation===true){
  w.gold+=1500;
  delete w.formation;
 }
 write(WK,w);
 const listeners=new Set(),notify=()=>{for(const f of listeners)try{f()}catch{}};
 const changed=()=>{write(WK,w);notify()};
 const wallet={
  receiveAdventure(id,gold){
   if(!id||!Number.isSafeInteger(gold)||gold<=0)return false;
   try{
    const disk=JSON.parse(localStorage.getItem(WK)||'null');
    if(!disk||disk.gold!==w.gold||disk.cash!==w.cash)return false;
    if(disk.adventureReceipt===id)return true;
    const next={...disk,gold:disk.gold+gold,adventureReceipt:id};
    localStorage.setItem(WK,JSON.stringify(next));
    Object.assign(w,next);notify();return true;
   }catch{return false}
  },
  // Store discovery and its one-time bonus in the same wallet snapshot.
  discovered:id=>Array.isArray(w.variants)&&w.variants.includes(id),
  collectVariant(id,bounty){
   const first=!wallet.discovered(id);
   if(first)w.variants=[...(Array.isArray(w.variants)?w.variants:[]),id];
   if(first||bounty)wallet.gold+=bounty+(first?10:0);
   return first;
  },
  get gold(){return w.gold},set gold(v){w.gold=Math.max(0,Math.floor(+v||0));changed()},
  get cash(){return w.cash},set cash(v){w.cash=Math.max(0,Math.floor(+v||0));changed()},
  on(f){listeners.add(f)}
 };
 window.stdWallet=wallet;
 // 창을 두 개 열어 같은 돈을 두 번 쓰지 못하게, 다른 창이 저장하면 바로 맞춘다.
 addEventListener('storage',e=>{
  const next=[WK,IK].includes(e.key)&&e.newValue?read(e.key,null):null;if(!next)return;
  if(e.key===IK)Object.assign(inv,next);else{for(const k of Object.keys(w))delete w[k];Object.assign(w,next)}
  notify();
 });
 // Direction means beneficial or detrimental. Shorter intervals are better.
 window.statDelta=(label,before,after,unit='%',lower=false)=>{
  const n=document.createElement('span');
  const a=+before.toFixed(3),b=+after.toFixed(3),sign=Math.sign(b-a)*(lower?-1:1);
  n.className='statDelta';n.dataset.change=sign>0?'up':sign<0?'down':'same';
  n.textContent=label+' '+a+(a===b?unit+' 유지':' → '+b+unit+(sign>0?' ▲':' ▼'));
  return n;
 };

 // 소모품 가방
 const inv=Object.assign({startcoin:0,revive:0,charm:0,goldx2:0},read(IK,{}));
 const auto=Object.assign({startcoin:true,revive:true,charm:true,goldx2:true},read(AK,{}));
 window.stdInv={
  get:k=>inv[k]|0,add(k,n=1){inv[k]=Math.max(0,(inv[k]|0)+n);write(IK,inv);changed()},
  use(k){if((inv[k]|0)<1)return false;inv[k]--;write(IK,inv);changed();return true},
  auto:k=>auto[k]!==false,setAuto(k,v){auto[k]=!!v;write(AK,auto)}
 };
 // 상점 보유·장착 저장(예전엔 새로고침하면 사라졌음)
 window.stdShopSave={
  load:()=>read(SK,{owned:[],equipped:{}}),
  save:(owned,equipped)=>write(SK,{owned:[...owned],equipped:{...equipped}})
 };

 const toast=(t,cls='')=>{const d=document.createElement('div');d.className='stdToast '+cls;d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2600)};
 const solo=()=>{try{return mode==='solo'&&!tutorialActive&&!!player}catch{return false}};

 // 뽑기권이 모자랄 때: 모자란 만큼만 다이아로 바로 사서 이어서 뽑는다(1장 = 다이아 10, 상점 10장 값과 같다).
 const TICKET_DIA=10;
 window.ticketTopUp=(need,go)=>{
  let c;try{c=collectionLab}catch{return false}
  const have=Math.max(0,window.nyamSys?.state?.tickets??c.state.tokens),short=need-have;
  if(short<=0){go();return true}
  const cost=short*TICKET_DIA,w=window.stdWallet,n=v=>v.toLocaleString('ko-KR');
  if(!w||!window.nyamConfirm){toast('뽑기권이 부족해요');return false}
  if(w.cash<cost){window.nyamTopUp('cash',cost-w.cash,'뽑기권 '+n(short)+'장을 사려면 ');return false}
  window.nyamConfirm('뽑기권이 '+n(short)+'장 모자라요. 다이아 '+n(cost)+'개로 바로 사서 뽑을까요? · 남는 다이아 '+n(w.cash-cost)+'개',{title:'뽑기권 즉시 구매',ok:'사서 뽑기',cancel:'취소'}).then(yes=>{
   if(!yes||w.cash<cost)return;
   try{w.cash-=cost;c.state.tokens+=short;c.state.rev++;c.setTrialGrowth(c.state.trialGrowth)}catch{return}
   go();
  });
  return true;
 };
 // 전투 시작: 가진 소모품을 보여 주고 이번 판에 쓸 것을 고르게 한다. 고른 것은 다음 판의 기본값이 된다.
 const ITEM={startcoin:['든든한 장바구니','시작 골드 +1,000','art/kitchen/basket.webp'],revive:['비상 냄비','지기 직전 한 번 더','pot.webp'],
  charm:['행운 부적','끝나면 뽑기권 +1장','art/kitchen/pendant.webp'],goldx2:['골드 2배권','받는 골드 2배','art/ui/icon-coin.webp']};
 function useBanner(list){
  if(!list.length)return;
  const el=document.createElement('div');el.className='stdUse';el.setAttribute('role','status');
  el.innerHTML='<small>이번 판 아이템</small>'+list.map(k=>'<span><img alt="" src="'+ITEM[k][2]+'"><b>'+ITEM[k][0]+'</b><em>'+ITEM[k][1]+'</em></span>').join('');
  document.body.append(el);setTimeout(()=>el.remove(),3200);
 }
 function applyItems(on){
  const used=[];if(!player.stdEco)player.stdEco={goldx2:false,charm:false};
  for(const k of Object.keys(on))window.stdInv.setAuto(k,!!on[k]);
  if(on.startcoin&&window.stdInv.use('startcoin')){player.coins+=10;used.push('startcoin')}
  if(on.charm&&window.stdInv.use('charm')){player.stdEco.charm=true;used.push('charm')}
  if(on.goldx2&&window.stdInv.use('goldx2')){player.stdEco.goldx2=true;used.push('goldx2')}
  useBanner(used);
 }
 // 창이 떠 있는 동안만 전투를 멈춘다. 단추, 뒤로가기, 다른 코드 등 어떤 길로 닫혀도 멈춤이 남지 않는다(대표 2026-12-29 '전투시작하면 아예 멈춰')
 function holdWhile(d,who,closed){
  let held=true;
  const timer=setInterval(()=>{if(held&&player===who&&d.open&&d.isConnected){paused=true;return}free();closed?.()},120);
  const free=()=>{if(!held)return false;held=false;clearInterval(timer);if(player===who){paused=false;globalThis.syncBattleSleep?.()}return true};
  d.addEventListener('close',()=>{if(held){free();closed?.()}});
  paused=true;return free;
 }
 function askItems(){
  const have=Object.keys(ITEM).filter(k=>k!=='revive'&&window.stdInv.get(k)>0);   // 비상 냄비는 지기 직전에 묻는다
  if(!have.length)return;
  const on={};for(const k of have)on[k]=window.stdInv.auto(k);
  const d=document.createElement('dialog');d.className='stdItemAsk';d.setAttribute('aria-label','이번 판에 쓸 아이템');
  const head=document.createElement('h2');head.textContent='이번 판에 쓸 아이템';
  const row=document.createElement('div');row.className='stdItemRow';
  for(const k of have){
   const b=document.createElement('button');b.type='button';b.className='stdItemPick';
   const paint=()=>{b.setAttribute('aria-pressed',String(!!on[k]));b.innerHTML='<img alt="" src="'+ITEM[k][2]+'"><b>'+ITEM[k][0]+'</b><em>'+ITEM[k][1]+'</em><small>'+(on[k]?'사용':'아껴 두기')+' · 보유 '+window.stdInv.get(k)+'</small>'};
   b.onclick=()=>{on[k]=!on[k];paint()};paint();row.append(b);
  }
  const go=document.createElement('button');go.type='button';go.className='stdItemGo';go.textContent='전투 시작';
  const who=player;let done=false,free;
  const finish=()=>{if(done)return;done=true;free?.();if(d.open)d.close();d.remove();try{if(player===who){applyItems(on);if(typeof render==="function")render()}}catch{}};
  go.onclick=finish;d.addEventListener('cancel',e=>{e.preventDefault();finish()});
  d.append(head,row,go);document.body.append(d);
  try{d.showModal();free=holdWhile(d,who,finish);go.focus()}catch{finish()}
 }
 // 전투 시작: 소모품
 const wrapBegin=()=>{
  if(typeof window.beginGame!=='function'||window.beginGame.stdEco)return;
  const base=window.beginGame;
  window.beginGame=function(...a){
   const out=base.apply(this,a);
   try{
    if(solo()){
     player.stdEco={goldx2:false,charm:false};
     const who=player,ask=()=>{try{
      if(player!==who||!solo()||who.status!=='live'||who.stdAsked||who.time>0||window.stdTurn?.phase==='fight')return;
      if(modal||document.querySelector('dialog[open]')||document.hidden||!document.getElementById('homeScreen')?.hidden){setTimeout(ask,350);return}
      who.stdAsked=1;askItems();
     }catch{}};
     setTimeout(ask,900);
    }
   }catch{}
   return out;
  };
  window.beginGame.stdEco=true;
 };
 // 한 번 더(부활)를 이미 썼으면 비상 냄비로 한 번 더
 const wrapRevive=()=>{
  if(typeof window.stdBeforeLose!=='function'||window.stdBeforeLose.stdEco)return;
  const base=window.stdBeforeLose;
  window.stdBeforeLose=function(s){
   if(base(s))return true;
   try{
    if(!solo()||s!==player||!(typeof overflow==='function'&&overflow(s.enemies.length)))return false;
    if((s.stdPotUsed|0)>=1||window.stdInv.get('revive')<1)return false;
    // 지기 직전에 멈추고 묻는다. 쓰면 살아나고, 아끼면 그대로 진다(광고 부활이 있으면 그쪽으로 넘어간다).
    s.stdPotUsed=1;s.status='live';
    const d=document.createElement('dialog');d.className='adRevive stdPotAsk';
    d.innerHTML='<img alt="" src="pot.webp"><b>적이 넘쳤어요!</b><p>비상 냄비를 쓸까요? · 보유 '+window.stdInv.get('revive')+'개</p><div></div>';
    const row=d.querySelector('div'),yes=document.createElement('button'),no=document.createElement('button');
    yes.type=no.type='button';yes.className='stdItemGo';yes.textContent='비상 냄비 쓰기';no.className='adNo';no.textContent='아껴 두기';
    let held=true,free;
    const end=()=>{if(!held)return;held=false;free?.();if(d.open)d.close();d.remove()};
    yes.onclick=()=>{
     if(!held)return;end();
     if(player!==s||!window.stdInv.use('revive'))return;
     const live=s.enemies.filter(e=>e.hp>0&&e.type!=='boss').sort((a,b)=>(b.d||0)-(a.d||0));
     const cut=Math.ceil(live.length*.5);for(const e of live.slice(0,cut))e.hp=0;
     s.enemies=s.enemies.filter(e=>e.hp>0);s.freezeTime=Math.max(s.freezeTime||0,4);
     const host=document.getElementById('field')?.parentElement||document.body;
     const el=document.createElement('div');el.className='stdRevive';el.setAttribute('role','status');
     el.innerHTML='<small>비상 냄비 사용</small><b>한 번 더!</b><em>앞선 적 '+cut+'마리를 치우고 4초 동안 얼렸어요</em>';
     host.append(el);setTimeout(()=>el.remove(),2200);
     try{navigator.vibrate?.([40,40,80])}catch{}
    };
    no.onclick=()=>{if(held)end()};
    d.addEventListener('cancel',e=>e.preventDefault());
    row.append(yes,no);document.body.append(d);
    try{d.showModal();free=holdWhile(d,s,end)}catch{end()}
    return true;
   }catch{return false}
  };
  window.stdBeforeLose.stdEco=true;
 };
 const hook=()=>{wrapBegin();wrapRevive()};
 hook();addEventListener('load',hook);setTimeout(hook,1500);

 // 판이 끝나면 골드(이기면 더 많이, 져도 남게)
 const goldFor=d=>{
  const won=d?.status==='won',wave=Math.max(1,(()=>{try{return player.wave}catch{return d?.wave||1}})()),kills=Math.min(120,d?.kills|0);
  return (won?100:30)+wave*12+Math.floor(kills/2);
 };
 const settledMatches=new WeakSet();
 addEventListener('stdmatchend',e=>{
  let g=0,tok=0;
  try{if(!(mode==='solo'||mode==='ai'))return;if(tutorialActive)return}catch{return}
  if(!player||settledMatches.has(player))return;
  settledMatches.add(player);
  g=Math.round(goldFor(e.detail)*(e.detail.status==='won'?stageReward(player):1));
  try{if(player?.stdEco?.goldx2)g*=2}catch{}
  if(mode==='solo'&&player.titleGold)g+=Math.round(g*player.titleGold/100);
  wallet.gold=w.gold+g;
  try{player.stdGoldEarned=g}catch{}// 12/15 ads.js '보상 2배'가 같은 금액을 한 번 더 준다
  try{if(player?.stdEco?.charm){tok=1;collectionLab.state.tokens+=1;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth)}}catch{}
  let tries=0;
  const put=()=>{
   const box=document.querySelector('#dialog .stdGains .stdGainRow');
   if(!box){if(++tries<40)setTimeout(put,150);return}
   if(box.querySelector('.ecoGold'))return;
   const add=(a,b,c)=>{const s=document.createElement('span');s.className=c;s.innerHTML='<small></small><strong></strong>';s.querySelector('small').textContent=a;s.querySelector('strong').textContent=b;box.prepend(s)};
   if(tok)add('행운 부적 뽑기권','+'+tok+'장','ecoTok');
   add('골드'+(player?.stdEco?.goldx2?' (2배)':''),'+'+g.toLocaleString('ko-KR'),'ecoGold');
  };
  setTimeout(put,320);
 });
})();

// Presentation only. Call after settlement, never grant anything from a timer.
(()=>{
 const marks={map:'map',equip:'formation',permanent:'star',once:'potion'};
 window.itemMark=(host,type,label)=>{
  host.dataset.usage=type;
  host.querySelector(':scope>.itemEdge')?.remove();
  const edge=document.createElement('div');edge.className='itemEdge';
  edge.innerHTML='<span class="useBadge"><img alt="" src="art/kitchen/'+(marks[type]||'info')+'.webp"></span>';
  edge.firstChild.append(label||({map:'맵',equip:'장착',permanent:'영구',once:'1회'})[type]);
  host.append(edge);
 };
 const titleKey='nyamnyam.play.firstPurchase.v1';
 function title(){
  const profile=document.querySelector('.lobProfile');
  if(profile){profile.dataset.patron='첫 단골';profile.title='기념 칭호 · 첫 단골';const label=profile.querySelector('small');if(label)label.textContent='★ 첫 단골';window.stdTitles?.sync()}
 }
 try{if(localStorage.getItem(titleKey))title()}catch{}
 const thanks=['셰프님, 고맙습니다!','오늘도 찾아주셨네요!','셰프님을 위해 준비했어요!','정성을 담았어요!','함께해 주셔서 감사해요!','다음 요리도 기대할게요!'];
 window.rewardShow=({parts,icons,type='permanent',tier=1,purchase=false,count=1,target,card,summary})=>{
  if(!parts.length)return;
  window.combatAudio?.accent?.('reward');
  let first=false;
  if(purchase)try{
   first=!localStorage.getItem(titleKey);
   if(first){localStorage.setItem(titleKey,'첫 단골');title();tier=3}
  }catch{}
  const dlg=document.createElement('dialog');dlg.className='rewardShow';dlg.dataset.tier=tier;
  dlg.innerHTML='<header></header><div class="rewardLine"></div><strong>획득!</strong><div class="thanks"></div><button>탭해서 닫기</button>';
  const dest=dlg.firstChild,line=dlg.children[1],skip=dlg.lastChild;
  dlg.children[2].textContent='보상 획득!';dlg.children[2].title=summary||parts.join(' · ');
  dlg.children[3].textContent=(first?'★ 첫 단골 칭호 획득 · ':'')+thanks[Math.floor(Math.random()*thanks.length)];
  const labels={equip:'스킨 +',permanent:'성장 ▲ ',once:'가방 +'};
  const counter=n=>dest.textContent=(target||labels[type])+n.toLocaleString('ko-KR');
  counter(0);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(reduce){
   const note=document.createElement('div');note.className='quietReward';note.setAttribute('role','status');
   note.textContent=dlg.children[2].textContent+(first?' · ★ 첫 단골':'');
   (document.querySelector('dialog[open]:modal')||document.body).append(note);
   setTimeout(()=>note.remove(),1800);return;
  }
  const wait=80,delay=180,end=wait+(parts.length-1)*delay+520;
  for(const [i,name] of parts.entries()){
   const tile=i===0&&card?card:document.createElement('div');
   if(!tile.classList.contains('recipeCard')){tile.className='rewardTicket';
    // 12-16 보상 칸: 그림 아이콘 + 이름 + 수량(가운데 정렬)
    const mt=String(name).match(/^(.*?)\s*([+×x]?\s*[\d,]+\s*(?:장|개|회)?)$/);
    const lab=document.createElement('span');lab.className='rwName';lab.textContent=mt?mt[1]:name;
    const amt=document.createElement('b');amt.className='rwAmt';amt.textContent=mt?'+'+mt[2].replace(/^[+×x]\s*/,''):'';
    if(icons?.[i]){const icon=document.createElement('div');icon.className='rewardArt';icon.innerHTML=icons[i];const pics=icon.querySelectorAll('img');if(pics.length>1)icon.replaceChildren(pics[0]);/* 수량은 +5 로 적는다. 그림을 겹쳐 쌓으면 이름을 덮는다 */tile.append(icon)}
    else{const ic=/소환권/.test(name)?'art/ui/icon-summon.webp':/뽑기권|티켓/.test(name)?'art/ui/icon-ticket.webp':/마일리지/.test(name)?'art/ui/icon-medal-purple.webp':/골드|코인/.test(name)?'art/ui/icon-coin.webp':/경험치/.test(name)?'art/ui2/ic_star.webp':/카드|조각/.test(name)?'art/ui3/card_back2.webp':'art/ui2/ic_gift.webp';
     const icon=document.createElement('div');icon.className='rewardArt rwIco';icon.innerHTML='<img src="'+ic+'" alt="">';tile.append(icon)}
    tile.append(lab);if(amt.textContent)tile.append(amt);
    if(type==='equip')itemMark(tile,type)}
   line.append(tile);
  }
  document.body.append(dlg);dlg.showModal();skip.focus();
  const start=performance.now();
  let frame;
  function tick(now){
   if(!dlg.open)return;
   const t=Math.min(1,Math.max(0,(now-start-wait)/620));
   counter(Math.round(count*(1-(1-t)**3)));
   if(t<1)frame=requestAnimationFrame(tick);
  }
  const sound=setTimeout(()=>globalThis.combatAudio?.play(tier===3?'legend':'rank'),wait);
  {
   frame=requestAnimationFrame(tick);
   dlg.animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{delay:wait,duration:410});
   const rect=dest.getBoundingClientRect();
   for(let i=0;i<tier*8;i++){
    const coin=document.createElement('i');coin.className='rewardCoin';dlg.append(coin);
    coin.animate([{transform:'translate(0,0)'},{transform:'translate('+(Math.random()-.5)*65+'vw,'+(Math.random()-.5)*48+'vh)',offset:.4},{transform:'translate('+(rect.x+rect.width/2-innerWidth/2)+'px,'+(rect.y+rect.height/2-innerHeight/2)+'px)',opacity:0}],{duration:610,delay:wait+i*9,fill:'both'});
   }
   for(const [i,tile] of [...line.children].entries()){
    tile.animate([{transform:'perspective(500px) rotateY(100deg) scale(.7)',opacity:0},{transform:'scale('+(1+tier*.05)+')',offset:.78},{transform:'none',opacity:1}],{duration:460,delay:wait+i*delay,fill:'both'});
    const r=tile.getBoundingClientRect();
    tile.animate([{opacity:1},{opacity:0,transform:'translate('+(rect.x+rect.width/2-r.x-r.width/2)+'px,'+(rect.y-r.y-r.height/2)+'px) scale(.08)'}],{delay:end+700,duration:400,fill:'forwards'});
   }
   dlg.children[2].animate([{transform:'scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:end,fill:'both'});
  }
  const timeout=setTimeout(()=>dlg.close(),end+1500);
  dlg.onclick=()=>dlg.close();
  dlg.onclose=()=>{clearTimeout(timeout);clearTimeout(sound);cancelAnimationFrame(frame);dlg.remove()};
 };
})();
