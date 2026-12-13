// 2026-12-13 대표 지시: "게임 재화도 소비를 이끌어내야 한다" — 저장되는 지갑 · 판마다 골드 획득 · 소모품
//  - 골드: 전투·미션으로 버는 게임 재화(소모품·토큰 교환·조리 도구·테두리 승급에 씀)
//  - 다이아: 유료 재화(베타는 체험 잔액). 실제 결제는 대표 승인 전까지 연결하지 않음
//  - 베타(BETA_UNLIMITED)에서는 불러올 때 잔액을 넉넉히 채워 둔다. 출시 때 beta.js만 끄면 실제 경제로 동작
(() => {
 const WK='nyamnyam.play.wallet.v1',IK='nyamnyam.play.inv.v1',SK='nyamnyam.play.shopown.v1',AK='nyamnyam.play.autouse.v1';
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const w=Object.assign({gold:1500,cash:300},read(WK,{}));// 처음 시작 선물: 골드 1,500 · 다이아 300
 for(const k of ['gold','cash'])if(!Number.isSafeInteger(w[k])||w[k]<0)w[k]=0;
 if(window.BETA_UNLIMITED){w.gold=Math.max(w.gold,999999);w.cash=Math.max(w.cash,999999)}
 write(WK,w);
 const listeners=new Set(),changed=()=>{write(WK,w);for(const f of listeners)try{f()}catch{}};
 const wallet={
  get gold(){return w.gold},set gold(v){w.gold=Math.max(0,Math.floor(+v||0));changed()},
  get cash(){return w.cash},set cash(v){w.cash=Math.max(0,Math.floor(+v||0));changed()},
  on(f){listeners.add(f)}
 };
 window.stdWallet=wallet;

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

 // 전투 시작: 자동 사용 소모품
 const wrapBegin=()=>{
  if(typeof window.beginGame!=='function'||window.beginGame.stdEco)return;
  const base=window.beginGame;
  window.beginGame=function(...a){
   const out=base.apply(this,a);
   try{
    if(solo()){
     const used=[];
     player.stdEco={goldx2:false,charm:false};
     if(window.stdInv.auto('startcoin')&&window.stdInv.use('startcoin')){player.coins+=10;used.push('든든한 장바구니 · 시작 코인 +10')}
     if(window.stdInv.auto('charm')&&window.stdInv.use('charm')){player.stdEco.charm=true;used.push('행운 부적 · 끝나면 토큰 +5')}
     if(window.stdInv.auto('goldx2')&&window.stdInv.use('goldx2')){player.stdEco.goldx2=true;used.push('골드 2배')}
     if(used.length)setTimeout(()=>toast('아이템 사용: '+used.join(' / ')),700);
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
    if((s.stdPotUsed|0)>=1||!window.stdInv.auto('revive')||!window.stdInv.use('revive'))return false;
    s.stdPotUsed=1;s.status='live';
    const live=s.enemies.filter(e=>e.hp>0&&e.type!=='boss').sort((a,b)=>(b.d||0)-(a.d||0));
    const cut=Math.ceil(live.length*.5);for(const e of live.slice(0,cut))e.hp=0;
    s.enemies=s.enemies.filter(e=>e.hp>0);s.freezeTime=Math.max(s.freezeTime||0,4);
    const host=document.getElementById('field')?.parentElement||document.body;
    const el=document.createElement('div');el.className='stdRevive';el.setAttribute('role','status');
    el.innerHTML='<small>비상 냄비 사용</small><b>한 번 더!</b><em>앞선 적 '+cut+'마리를 치우고 4초 동안 얼렸어요</em>';
    host.append(el);setTimeout(()=>el.remove(),2200);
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
  wallet.gold=w.gold+g;
  try{if(player?.stdEco?.charm){tok=5;collectionLab.state.tokens+=5;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth)}}catch{}
  let tries=0;
  const put=()=>{
   const box=document.querySelector('#dialog .stdGains .stdGainRow');
   if(!box){if(++tries<40)setTimeout(put,150);return}
   if(box.querySelector('.ecoGold'))return;
   const add=(a,b,c)=>{const s=document.createElement('span');s.className=c;s.innerHTML='<small></small><strong></strong>';s.querySelector('small').textContent=a;s.querySelector('strong').textContent=b;box.prepend(s)};
   if(tok)add('행운 부적 토큰','+'+tok,'ecoTok');
   add('골드'+(player?.stdEco?.goldx2?' (2배)':''),'+'+g.toLocaleString('ko-KR'),'ecoGold');
  };
  setTimeout(put,320);
 });
})();
