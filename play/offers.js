// 상품 안내 한 곳: 상품 목록, 구매 창, 권하는 때를 모두 여기서 정한다.
// 돈을 받는 자리는 till.js 하나다. 그쪽이 NYAM_BILLING_READY 를 켜지 않으면 살 수 없고, 권하는 창도 뜨지 않는다.
// 권하는 규칙: 로비에서만, 하루 한 번, 살 수 있을 때만. 진 뒤에는 그 스테이지의 구조 꾸러미만, 스테이지마다 한 번(2027-01-02 대표 지시. 그 전에는 진 뒤에 띄우지 않았다).
(()=>{
 const S=window.nyamSys;if(!S)return;
 const canSell=()=>window.NYAM_BILLING_READY===true;
 const won=n=>'₩'+n.toLocaleString('ko-KR');
 const I={t:'art/ui/icon-ticket.webp',e:'art/ui/icon-summon.webp',g:'art/ui/icon-coin.webp',s:'art/kitchen/speed.webp',c:'art/ui/icon-cards.webp'};
 const n3=n=>n.toLocaleString('ko-KR');
 const state=()=>S.state.offer;
 const season=()=>window.nyamPass?.info();
 const serial=()=>Math.floor((S.now()+324e5)/864e5);
 const daysLeft=n=>n+'일 남음';
 const ITEMS={
  first:{name:'첫걸음 꾸러미',art:'art/kitchen/chest.webp',won:1900,tag:'한 번만',
   goods:()=>[[I.t,'뽑기권','20장'],[I.e,'소환권','10장'],[I.g,'골드','5,000']],
   note:()=>'계정당 한 번만 살 수 있어요',
   sold:()=>state().first?'구매 완료':'',open:()=>S.unlocked('gacha')},
  sub:{name:'매일 도시락',art:'art/kitchen/calendar.webp',won:6600,tag:'30일',
   goods:()=>[[I.t,'바로','뽑기권 10 · 소환권 5'],['art/kitchen/gift.webp','매일','뽑기권 1 · 소환권 1'],[I.s,'30일 동안','소탕 +3회 · 방치 +50%']],
   note:()=>'30일치를 모두 받아요 · 못 받은 날도 쌓여요 · 자동 결제 없음',
   sold:()=>S.subInfo().on?'이용 중':'',open:()=>S.unlocked('pass')},
  season:{name:'시즌 패스 프리미엄',art:'art/kitchen/season.webp',won:12000,tag:'이번 시즌',
   goods:()=>{const s=season();return s&&s.wait.steps?
    [[I.t,'바로 뽑기권',s.wait.t+'장'],...(s.wait.e?[[I.e,'바로 소환권',s.wait.e+'장']]:[]),['art/kitchen/gift.webp','30단계까지','뽑기권 '+s.all.t+' · 소환권 '+s.all.e]]:
    [[I.t,'뽑기권 모두',s?.all.t+'장'],[I.e,'소환권 모두',s?.all.e+'장']]},
   note:()=>{const s=season();return (s?.wait.steps?'지난 '+s.wait.steps+'단계 보상도 바로 받아요 · ':'')+daysLeft(s?.left||0)+' · 자동 결제 없음'},
   sold:()=>season()?.premium?'이용 중':'',open:()=>S.unlocked('pass')&&!!season()},
  speed:{name:'전투 3배속 영구',art:'art/kitchen/speed.webp',won:7900,goods:()=>[['art/kitchen/speed.webp','3배속','계속 쓰기']],
   note:()=>'1·2배속은 누구나 무료 · 계정당 한 번',
   sold:()=>speedOwned()?'보유 중':''},
  adfree:{name:'광고 제거',art:'art/kitchen/gift.webp',won:7900,goods:()=>[['art/kitchen/gift.webp','광고 보상','바로 받기']],
   note:()=>'광고 없이 바로 보상 · 계정당 한 번',
   sold:()=>window.nyamAds?.adFree()?'보유 중':''},
  sweep10:{name:'소탕권 10장',art:I.s,won:1200,goods:()=>[[I.s,'소탕권','10장']],
   note:()=>'별 3개로 깬 스테이지를 바로 끝내요 · 매일 무료 '+S.sweepInfo().daily+'회',open:()=>S.unlocked('shop')},
  world:{name:'월드 돌파 꾸러미',art:'art/kitchen/chest.webp',won:6600,tag:'월드마다 한 번',
   goods:()=>{const p=S.worldPack();return [[I.g,'골드',n3(p.gold)],[I.t,'뽑기권',p.tickets+'장'],[I.s,'소탕권',p.sweep+'장']]},
   note:()=>S.worldPack().w+'월드를 깬 기념 · 다음 월드를 깨면 새 꾸러미가 열려요',
   sold:()=>S.worldPack().open?'':S.worldPack().w?'다음 월드에서':'1월드를 깨면 열려요'},
  rescue:{name:'다시 도전 꾸러미',art:'art/kitchen/gift.webp',won:3300,tag:'이 스테이지 한 번',
   goods:()=>{const p=S.rescuePack();return [[I.g,'골드',n3(p.gold)],[I.t,'뽑기권',p.tickets+'장'],[I.s,'소탕권',p.sweep+'장']]},
   note:()=>'주방을 올리고 새 요리몬을 뽑아 다시 도전해요',sold:()=>S.rescuePack().open?'':'구매 완료'},
  pieces20:{name:'카드 조각 20개',art:I.c,won:3300,tag:'주 3회',goods:()=>[[I.c,'카드 조각','20개']],
   note:()=>'조각 20개로 원하는 카드 1장을 골라 받아요 · 이번 주 '+S.piecesPack().left+'회 남음',
   sold:()=>S.piecesPack().left>0?'':'다음 주에 다시',open:()=>S.unlocked('gacha')},
  tickets10:{name:'뽑기권 10장',art:I.t,won:1200,goods:()=>[[I.t,'뽑기권','10장']],odds:true},
  tickets100:{name:'뽑기권 100+10장',art:I.t,won:11000,goods:()=>[[I.t,'뽑기권','110장']],odds:true}
 };
 for(const p of S.eventPacks())ITEMS[p.id]={name:'신수 소환권 '+p.n+'장',art:I.e,won:p.won,tag:'주 '+p.max+'회',
  goods:()=>[[I.e,'소환권',p.n+'장']],
  note:()=>{const e=S.eventInfo();return '소환 1회에 조각 1개 · 조각 '+e.need+'개면 확정'},
  sold:()=>S.eventPacks().find(x=>x.id===p.id).left?'':'다음 주에 다시'};
 const sold=id=>ITEMS[id].sold?.()||'';
 const label=id=>sold(id)||(canSell()?won(ITEMS[id].won):window.NYAM_DEMO?'출시 때 열려요':'판매 준비 중');
 const buyable=id=>canSell()&&!sold(id)&&(ITEMS[id].open?.()??true);

 let busy=false;
 // 상품을 손에 쥐여 주는 일만 한다. 돈을 받은 뒤, 또는 끊겼던 구매를 이어 줄 때 부른다.
 async function give(id){
  if(id==='season'&&!await window.nyamPass.unlock())return false;
  if(id==='speed')buySpeed3();
  else if(id==='adfree')window.nyamAds.grantAdFree();
  else if(id==='pieces20'){if(!S.fakeBuy(id))return false;try{const c=collectionLab.state;c.mileage=(c.mileage||0)+20;c.rev++;collectionLab.setTrialGrowth(c.trialGrowth)}catch{return false}}
  else if(!S.fakeBuy(id))return false;
  const parts=id==='season'?['시즌 패스 프리미엄']:id==='sub'?['뽑기권 10장','소환권 5장']:ITEMS[id].goods().map(g=>g[1]+' '+g[2]);
  dispatchEvent(new CustomEvent('nyam-bought',{detail:id}));
  if(id==='season')window.openPass?.();
  window.rewardShow?.({parts,tier:2,count:parts.length,target:'보상 +',type:'once',purchase:true});
  return true;
 }
 async function buy(id){
  if(busy||!buyable(id)||!window.nyamTill)return false;
  busy=true;
  try{
   const bill=await nyamTill.pay(id,ITEMS[id].name,ITEMS[id].won);
   if(!bill||!await give(id))return false;
   nyamTill.finish(bill.token);return true;
  }finally{busy=false}
 }
 // 결제는 됐는데 받기 전에 꺼진 구매: 로비에 서면 이어서 준다.
 async function settle(){
  if(busy||!window.nyamTill||document.querySelector('dialog[open]'))return;
  const wait=nyamTill.pending();if(!wait.length)return;
  // 하나가 막혀도 뒤의 것은 준다. 이미 가진 상품이면 영수증만 닫는다.
  busy=true;try{for(const b of wait)if(b.id.startsWith('d-')?window.nyamCharge?.(b.id):ITEMS[b.id]&&!sold(b.id)?await give(b.id):true)nyamTill.finish(b.token)}finally{busy=false}
 }
 // 설정의 구매 복원: 한 번 사면 계속 쓰는 것만 돌려준다.
 async function restore(){
  let n=0;
  for(const id of window.nyamTill?.owned()||[]){if(sold(id))continue;if(id==='speed'){try{localStorage.setItem(SPEED_OWNED_KEY,'1');n++}catch{}}else if(id==='adfree'){nyamAds.grantAdFree();n++}}
  const text=n?'구매 '+n+'건을 되찾았어요':(window.nyamTill?.owned().length?'이미 모두 가지고 있어요':'되찾을 구매가 없어요');
  document.getElementById('settingsStatus').textContent=text;return n;
 }
 document.getElementById('restoreBuy')?.addEventListener('click',restore);

 const CSS=`
 :host{display:block;height:100%}*{box-sizing:border-box;margin:0}
 .box{position:relative;display:grid;grid-template:"head head" auto "art goods" minmax(0,1fr) "note note" auto "foot foot" auto/minmax(0,3fr) minmax(0,5fr);gap:clamp(6px,2dvh,14px) 14px;height:100%;padding:clamp(10px,3.2dvh,22px) clamp(14px,2.4vw,28px);border-radius:18px;
  background:radial-gradient(circle at 24% 46%,#4b3f94 0,#2a2760 42%,#181a3f 100%);border:3px solid #e2b866;box-shadow:inset 0 0 0 2px #6b4a1e,0 12px 40px #000a;color:#fff6df;font:clamp(14px,4.2dvh,20px)/1.25 Kitchen,sans-serif;word-break:keep-all}
 .head{grid-area:head;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 48px;font-size:1.45em;color:#ffe39b;text-shadow:0 2px 2px #0008;white-space:nowrap}
 .head em{font-style:normal;font-size:.58em;padding:.28em .8em;border-radius:99px;background:linear-gradient(#ff7b5c,#cf3b2b);color:#fff;text-shadow:none}
 .art{grid-area:art;min-height:0;display:grid;place-items:center;background:radial-gradient(closest-side,#ffe9a455,#ffe9a400)}
 .art img{width:100%;height:100%;max-height:200px;min-height:0;object-fit:contain;filter:drop-shadow(0 6px 8px #0008)}
 .goods{grid-area:goods;display:grid;gap:clamp(5px,1.6dvh,10px);align-content:center;min-height:0}
 .good{display:grid;grid-template-columns:clamp(30px,9.5dvh,48px) auto 1fr;align-items:center;gap:10px;padding:clamp(3px,1dvh,8px) 14px;border-radius:12px;background:#0f1130b8;box-shadow:inset 0 0 0 1.5px #7d73c9;white-space:nowrap}
 .good img{width:100%;aspect-ratio:1;object-fit:contain}.good b{font-weight:400;text-align:right;color:#ffe39b;font-size:1.1em}
 .note{grid-area:note;text-align:center;font-size:.82em;color:#cfc8f2;white-space:nowrap}
 .note button{all:unset;cursor:pointer;text-decoration:underline;color:#ffe39b;padding:6px 4px;margin-left:6px}
 .foot{grid-area:foot;display:grid;grid-template-columns:1fr 1.5fr;gap:14px;width:min(100%,470px);justify-self:center}
 .foot button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;height:clamp(46px,14dvh,62px);color:#fff;font-size:1.15em;text-align:center;text-shadow:0 2px 2px #0009;-webkit-tap-highlight-color:transparent;border:solid transparent}
 .foot button.no{border-width:12px!important;border-image:url(art/ui3/btn_teal.webp) 60 fill/12px stretch}
 .foot button.yes{border-width:12px!important;border-image:url(art/ui3/btn_summon.webp) 50 fill/12px stretch}
 .foot button:active{translate:0 2px}.foot button:focus-visible{outline:2px solid #fff4ae;border-radius:10px}.foot button:disabled{filter:grayscale(.8) brightness(.75);cursor:default}
 .x{all:unset;position:absolute;top:8px;right:8px;width:44px;height:44px;cursor:pointer;background:url(art/kitchen/exit.webp) center/38px no-repeat}
 @media(orientation:portrait) and (min-height:600px){.box{font-size:16px;grid-template:"head" auto "art" minmax(0,1fr) "goods" auto "note" auto "foot" auto/minmax(0,1fr)}.note{white-space:normal}}
 @media(max-width:700px) and (orientation:landscape){.box{font-size:14px}.note{font-size:12px}}`;
 function sheet(id){
  const it=ITEMS[id];if(!it||document.querySelector('dialog.nyOffer'))return null;
  const d=document.createElement('dialog');d.className='nyOffer';d.dataset.item=id;d.setAttribute('aria-label',it.name);
  const tall=innerHeight>innerWidth;
  for(const [k,v] of Object.entries({position:'fixed',inset:'0',margin:'auto',padding:'0',border:'0',background:'none',overflow:'visible','max-width':'none','max-height':'none','box-sizing':'border-box',
   width:tall?'min(92vw,430px)':'min(88vw,720px)',height:tall?'min(74dvh,560px)':'min(88dvh,430px)'}))d.style.setProperty(k,v,'important');
  const host=document.createElement('div');host.style.setProperty('height','100%','important');host.style.setProperty('display','block','important');d.append(host);
  const r=host.attachShadow({mode:'open'});
  r.innerHTML='<style>'+CSS+'</style><section class="box"><header class="head"><span></span></header><div class="art"><img alt=""></div><div class="goods"></div><p class="note"></p><footer class="foot"><button type="button" class="no">닫기</button><button type="button" class="yes"></button></footer><button type="button" class="x" aria-label="닫기"></button></section>';
  const q=s=>r.querySelector(s);
  q('.head span').textContent=it.name;if(it.tag){const t=document.createElement('em');t.textContent=it.tag;q('.head').append(t)}
  q('.art img').src=it.art;
  for(const [src,name,n] of it.goods()){const g=document.createElement('div');g.className='good';const p=new Image();p.alt='';p.src=src;const a=document.createElement('span'),b=document.createElement('b');a.textContent=name;b.textContent=n;g.append(p,a,b);q('.goods').append(g)}
  q('.note').textContent=it.note?.()||'';
  const odds=document.createElement('button');odds.type='button';odds.textContent='확률 보기';odds.onclick=()=>window.nyamSysUI?.odds?.();if(!['speed','adfree','sweep10','pieces20'].includes(id))q('.note').append(odds);
  const yes=q('.yes');yes.textContent=label(id);yes.disabled=!buyable(id);
  yes.onclick=async()=>{yes.disabled=true;d.close();await buy(id)};
  q('.no').onclick=q('.x').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d;
 }

 // ── 권하는 때 ────────────────────────────────────────────
 const seen=(id,key)=>state().seen[id]===key;
 function due(){
  if(!canSell()||state().day===S.dayKey())return null;
  const o=state(),day=serial();
  if(buyable('first')&&(o.seen.first||0)<3)return 'first';
  if(buyable('world')&&o.seen.world!==S.worldPack().w)return 'world';
  const s=season();
  if(buyable('season')&&s.level>=10&&s.left>3&&!seen('season',s.key))return 'season';
  if(buyable('sub')&&day-Math.floor((S.state.created+324e5)/864e5)>=3&&day-(o.seen.sub||0)>=14)return 'sub';
  return null;
 }
 function mark(id){
  const o=state();o.day=S.dayKey();
  o.seen[id]=id==='first'?(o.seen.first||0)+1:id==='season'?season().key:id==='world'?S.worldPack().w:id==='rescue'?S.rescuePack().key:serial();
  return S.save();
 }
 let won1=false,lost1=false;
 addEventListener('stdmatchend',e=>{won1=e.detail?.status==='won';lost1=e.detail?.status==='lost'});
 const quiet=()=>document.body.dataset.lobby&&!document.hidden&&!document.querySelector('dialog[open]')&&(typeof tutorialActive==='undefined'||!tutorialActive)&&S.state.tut.step==='done';
 function visit(){
  if(lost1&&quiet()){setTimeout(()=>{if(!lost1||!quiet())return;lost1=false;if(canSell()&&state().day!==S.dayKey()&&buyable('rescue')&&!seen('rescue',S.rescuePack().key)&&mark('rescue'))sheet('rescue')},900);return}
  if(!won1||!quiet())return;
  setTimeout(()=>{if(!won1||!quiet())return;won1=false;const id=due();if(id&&mark(id))sheet(id)},900);
 }
 new MutationObserver(visit).observe(document.body,{attributes:true,attributeFilter:['data-lobby']});

 // 신수 조각이 80개를 넘으면 남은 개수를 알려 준다. 가진 소환권으로 되면 사라고 하지 않는다.
 function near(){
  const e=S.eventInfo(),miss=e.need-e.frags;
  if(miss<=0||e.frags<80||e.owned&&!e.all)return null;
  const box=document.createElement('div');box.className='nyNear';
  const text=document.createElement('span'),b=document.createElement('b');b.textContent=miss+'개';
  text.append('확정까지 ',b,e.tickets>=miss?' · 가진 소환권으로 받을 수 있어요':' 남았어요');box.append(text);
  if(e.tickets<miss){
   const id=['event10','event40'].find(buyable);
if(id){const go=document.createElement('span');go.className='nyNearGo';go.textContent=ITEMS[id].name.replace('신수 ','')+' '+won(ITEMS[id].won)+' ›';box.dataset.sys='near';box.tabIndex=0;box.setAttribute('role','button');box.onclick=()=>sheet(id);box.append(go)}
  }
  return box;
 }
 setInterval(()=>{if(document.body.dataset.lobby&&!document.hidden)settle()},3000);
 window.nyamOffers={settle,restore,ITEMS,canSell,buyable,label,sold,sheet,buy,due,mark,near};
})();
