// 결제와 광고가 꽂히는 자리 하나. 지금은 시험용이 꽂혀 있다: 주문, 지급, 영수증, 끊긴 구매, 복원, 광고 보상까지 출시 때와 같은 길로 돈다. 돈과 광고만 가짜다.
// 진짜를 붙이는 날: NYAM_REHEARSAL 을 false 로 바꾸고, nyamTill.pay/finish/bills 를 스토어 것으로, nyamAdProvider 를 광고 회사 것으로 바꾼 뒤 NYAM_BILLING_READY 를 켠다.
// 시험으로 받은 3배속과 광고 제거는 그때 저절로 걷힌다(아래 cleanUp).
(()=>{
 const REHEARSAL=window.NYAM_REHEARSAL!==false&&window.NYAM_RELEASE!==true;
 const KEY='nyamnyam.play.till.rehearsal.v1',OLD='nyamnyam.play.receipts.v1';
 const read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
 const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(-300)));return true}catch{return false}};
 const LASTING=new Set(['speed','adfree']);
 if(!REHEARSAL){
  // 시험판에서 받은 영구 상품은 진짜 판매가 열리면 걷는다.
  if(read().length){try{for(const k of ['nyamnyam.play.speed3.owned.v1','nyamnyam.play.ads.adfree',KEY,OLD])localStorage.removeItem(k)}catch{}}
  return;
 }
 const FACE='system-ui,"Noto Sans KR",sans-serif';
 const sheet=(cls,css,html)=>{
  const d=document.createElement('dialog');d.className=cls;
  for(const [k,v] of Object.entries({position:'fixed',margin:'0',padding:'0',border:'0',background:'none',color:'inherit','max-width':'none','max-height':'none',overflow:'visible','box-sizing':'border-box',inset:'0',width:'100vw',height:'100dvh'}))d.style.setProperty(k,v,'important');
  const host=document.createElement('div');host.style.cssText='display:block!important;width:100%!important;height:100%!important';d.append(host);
  const r=host.attachShadow({mode:'open'});r.innerHTML='<style>*{box-sizing:border-box;margin:0;font-family:'+FACE+'}button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:'+FACE+'}button:focus-visible{outline:3px solid #7fd6a0;outline-offset:2px}'+css+'</style>'+html;
  return {d,q:s=>r.querySelector(s),r};
 };
 if(window.NYAM_DEMO)return demo();
 window.NYAM_BILLING_READY=true;
 // ── 결제 창 ──────────────────────────────────────────────
 function ask(id,name,won){return new Promise(done=>{
  const {d,q}=sheet('tillPay',`
   :host{display:block}.back{position:absolute;inset:0;background:#0b0d14a8}
   .box{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(100%,430px);max-height:100%;overflow:auto;padding:14px 20px calc(16px + env(safe-area-inset-bottom));border-radius:20px 20px 0 0;background:#fff;color:#1d2230;animation:up .2s ease-out}
   @keyframes up{from{transform:translate(-50%,40%);opacity:.3}}
   .tag{display:block;margin-bottom:10px;padding:6px 10px;border-radius:8px;background:#fff3c9;color:#6a4b00;font-size:13px;text-align:center}
   .top{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.top b{font-size:18px;font-weight:700}.top strong{font-size:24px;white-space:nowrap}
   dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:10px 0 14px;padding-top:10px;border-top:1px solid #e6e8ee;font-size:14px}dt{color:#6d7385}dd{text-align:right}
   .row{display:grid;grid-template-columns:1fr 2fr;gap:10px}.row button{display:grid;place-items:center;min-height:50px;border-radius:12px;font-size:17px;font-weight:700}
   .no{background:#e9ecf3;color:#3b4256}.yes{background:#1f6f43;color:#fff}button:disabled{opacity:.75;cursor:default}
   @media(orientation:landscape) and (max-height:520px){.box{bottom:50%;transform:translate(-50%,50%);border-radius:18px;padding-bottom:14px}@keyframes up{from{transform:translate(-50%,56%);opacity:.3}}}`,
   '<div class="back"></div><section class="box"><small class="tag">시험 결제 · 돈이 나가지 않습니다</small><div class="top"><b></b><strong></strong></div><dl><dt>판매</dt><dd>무영공방</dd><dt>종류</dt><dd class="kind"></dd><dt>결제 수단</dt><dd>시험용 카드</dd></dl><div class="row"><button type="button" class="no">취소</button><button type="button" class="yes">결제하기</button></div></section>');
  d.setAttribute('aria-label','결제');q('.top b').textContent=name;q('.top strong').textContent=won.toLocaleString('ko-KR')+'원';q('.kind').textContent=LASTING.has(id)?'한 번 사면 계속':id==='first'?'계정당 한 번':id==='sub'?'30일 · 자동 결제 없음':id==='season'?'이번 시즌 · 자동 결제 없음':'살 때마다 지급';
  let ok=false;const yes=q('.yes'),no=q('.no');
  no.onclick=()=>d.close();
  yes.onclick=()=>{yes.disabled=no.disabled=true;yes.textContent='결제 확인 중';setTimeout(()=>{ok=true;yes.textContent='결제 완료 ✓';setTimeout(()=>d.close(),450)},900)};
  d.addEventListener('cancel',e=>{if(yes.disabled)e.preventDefault()});
  d.onclose=()=>{d.remove();done(ok)};document.body.append(d);d.tabIndex=-1;d.style.outline='none';d.showModal();d.focus();
 })}
 let busy=false;
 // 주문 → 결제 → 영수증을 먼저 적고(done:false) → 지급이 끝나면 finish 가 done:true 로 바꾼다. 그 사이에 꺼지면 다음에 켤 때 이어서 준다.
 async function pay(id,name,won){
  if(busy)return null;
  if(LASTING.has(id)&&read().some(b=>b.id===id))return read().find(b=>b.id===id);
  busy=true;
  try{
   if(!await ask(id,name,won))return null;
   const bill={token:'test-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),id,name,won,at:Date.now(),done:false,test:true};
   return write([...read(),bill])?bill:null;
  }finally{busy=false}
 }
 const finish=token=>write(read().map(b=>b.token===token?{...b,done:true}:b));
 window.nyamTill={rehearsal:true,pay,finish,bills:read,pending:()=>read().filter(b=>!b.done),owned:()=>[...new Set(read().filter(b=>LASTING.has(b.id)).map(b=>b.id))]};
 // ── 광고 ────────────────────────────────────────────────
 function ad(){return new Promise(done=>{
  const {d,q,r}=sheet('tillAd',`
   :host{display:block}.ad{position:relative;width:100%;height:100%;overflow:hidden;background:#1b1230 url(art/keyart-s1.webp) center/cover;color:#fff}
   .ad:before{content:"";position:absolute;inset:0;background:linear-gradient(#0000 55%,#000b)}
   .logo{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);width:min(52vw,360px);max-height:36%;object-fit:contain;animation:pop .6s cubic-bezier(.2,1.5,.4,1) .3s both}@keyframes pop{from{transform:translateX(-50%) scale(.4);opacity:0}}
   .tag{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));padding:5px 12px;border-radius:14px;background:#000a;font-size:13px;white-space:nowrap}
   .left{position:absolute;left:calc(12px + env(safe-area-inset-left));top:12px;padding:9px 14px;border-radius:20px;background:#000a;font-size:15px;font-weight:600}
   .x{position:absolute;right:calc(10px + env(safe-area-inset-right));top:8px;width:46px;height:46px;border-radius:50%;background:#000a;display:grid;place-items:center;font-size:20px;font-weight:600}
   .ask{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(82vw,310px);padding:20px;border-radius:16px;background:#fff;color:#1d2230;text-align:center}.ask[hidden]{display:none}.ask p{margin-bottom:14px;font-size:17px;font-weight:600}
   .ask div{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ask button{min-height:46px;display:grid;place-items:center;border-radius:12px;font-weight:700;background:#e9ecf3}.ask .stay{background:#1f6f43;color:#fff}`,
   '<section class="ad"><img class="logo" src="art/ui3/logo3.webp" alt="냠냠디펜스"><small class="tag">시험 광고 · 실제 광고는 출시 뒤에 나옵니다</small><span class="left" role="status"></span><button type="button" class="x" aria-label="광고 닫기">✕</button><div class="ask" hidden><p>지금 닫으면 보상이 없어요</p><div><button type="button" class="stay">계속 보기</button><button type="button" class="leave">닫기</button></div></div></section>');
  d.setAttribute('aria-label','광고');let n=5,earned=false;const say=()=>{q('.left').textContent=earned?'보상 받음 ✓':n+'초 뒤 보상'};say();
  const timer=setInterval(()=>{if(document.hidden||!q('.ask').hidden)return;if(--n<1){earned=true;clearInterval(timer)}say()},1000);
  const leave=()=>{if(earned)d.close();else q('.ask').hidden=false};
  q('.x').onclick=leave;q('.stay').onclick=()=>{q('.ask').hidden=true};q('.leave').onclick=()=>d.close();
  d.addEventListener('cancel',e=>{e.preventDefault();leave()});
  d.onclose=()=>{clearInterval(timer);d.remove();done(earned)};document.body.append(d);d.tabIndex=-1;d.style.outline='none';d.showModal();d.focus();
 })}
 window.nyamAdProvider={name:'rehearsal',showRewarded:ad,async buyAdFree(){return true},async restore(){return window.nyamTill.owned()}};

 // ── 홍보용 체험판(?demo=1) ─────────────────────────────────
 // 1-10 까지만 하고 끝 화면을 보여 준다. 저장은 index.html 첫머리에서 'demo.' 을 붙여 따로 둔다. 판매와 광고는 없다.
 function demo(){
  let ended=false;
  addEventListener('stdmatchend',e=>{try{if(e.detail?.status==='won'&&player.stageNo===1&&player.levelNo===10)ended=true}catch{}});
  const end=()=>{
   if(!ended||!document.body.dataset.lobby||document.querySelector('dialog[open]'))return;ended=false;
   const {d,q}=sheet('demoEnd',`
    :host{display:block}.ad{position:relative;width:100%;height:100%;background:#1b1230 url(art/keyart-s1.webp) center/cover;color:#fff;overflow:hidden}.ad:before{content:"";position:absolute;inset:0;background:linear-gradient(#0003 30%,#000c)}
    .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:clamp(4px,1.6dvh,12px);padding:0 16px calc(5dvh + env(safe-area-inset-bottom));text-align:center}
    img{width:min(46vw,330px);max-height:38dvh;object-fit:contain}p{font:clamp(16px,4.6dvh,24px)/1.35 Kitchen,sans-serif}b{font:clamp(20px,6.4dvh,34px)/1.2 Kitchen,sans-serif;color:#ffe39b}
    button{margin-top:4px;min-width:170px;min-height:52px;display:grid;place-items:center;font:clamp(17px,4.6dvh,22px) Kitchen,sans-serif;text-shadow:0 2px 2px #0009;border:12px solid transparent;border-image:url(art/ui3/btn_teal.webp) 60 fill/12px stretch}`,
    '<section class="ad"><div class="in"><img src="art/ui3/logo3.webp" alt="냠냠디펜스"><p>체험판은 여기까지! 아직 39개 마을이 더 남았어요</p><b>2027년 1월 출시 예정</b><button type="button">로비로</button></div></section>');
   d.setAttribute('aria-label','체험판 끝');q('button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.tabIndex=-1;d.style.outline='none';d.showModal();d.focus();
  };
  setInterval(end,700);window.nyamDemoEnd=()=>{ended=true;end()};
 }
})();
