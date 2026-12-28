/* 3차 UI 다듬기 (2026-12-14, backlog #10·#13·#14·#17·#20).
   화면 보조만 한다: 저장 키·판정·연출 타이밍은 건드리지 않는다.
   - nyamConfirm / nyamAlert: 브라우저 기본 confirm()/alert() 대신 키트 확인창(<dialog class="ui-confirm">)
   - 네트워크 끊김/복구 토스트
   - 빨간 알림 점 한 규칙(.hasDot + 접근성 이름 " · 받을 보상 있음"): 출석·미션·영웅 승급(daily.js) + 뽑기 무료·상점 무료
   - 결과 창 보상 칸 하나씩 튀어나오기 + 숫자 올라가기(동작 줄이기면 바로 최종 값)
   - 설정 음량 막대 채움, 아이콘만 있는 버튼 접근성 이름 */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* ── 확인창 ── */
 let box=null,pending=null;
 function build(){
  if(box)return box;
  box=document.createElement('dialog');box.className='ui-confirm';box.setAttribute('aria-labelledby','uiConfirmTitle');box.setAttribute('aria-describedby','uiConfirmText');
  box.innerHTML='<div class="ui-titlebar"><h2 id="uiConfirmTitle"></h2></div><p id="uiConfirmText"></p><div class="ui-confirm__row"><button type="button" class="ui-btn ui-btn--ghost" data-act="no"></button><button type="button" class="ui-btn ui-btn--primary" data-act="yes"></button></div>';
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b)done(b.dataset.act==='yes');else if(box.dataset.alert==='true')done(true)});
  box.addEventListener('cancel',e=>{e.preventDefault();done(false)});
  document.body.append(box);return box;
 }
 function done(v){const p=pending;pending=null;if(box?.open)box.close();if(p)p(v)}
 function ask(text,o={}){
  const d=build();if(pending)done(false);
  d.dataset.alert=String(!!o.alert);
  d.querySelector('h2').textContent=o.title||(o.alert?'안내':'확인');
  d.querySelector('p').textContent=String(text);
  const yes=d.querySelector('[data-act=yes]'),no=d.querySelector('[data-act=no]');
  yes.textContent=o.ok||(o.alert?'확인':'확인');no.textContent=o.cancel||'취소';no.hidden=!!o.alert;
  yes.classList.toggle('ui-btn--danger',!!o.danger);yes.classList.toggle('ui-btn--primary',!o.danger);
  return new Promise(res=>{pending=res;try{d.showModal()}catch{d.setAttribute('open','')}(o.alert?yes:no).focus()});
 }
 window.nyamConfirm=(text,o)=>ask(text,o);
 window.nyamAlert=(text,o)=>ask(text,Object.assign({alert:true},o)).then(()=>undefined);

 /* ── 오프라인 토스트 ── */
 function toast(text){const t=document.createElement('div');t.className='stdToast';t.setAttribute('role','status');t.textContent=text;document.body.append(t);setTimeout(()=>t.remove(),2600)}
 addEventListener('offline',()=>toast('인터넷 연결이 끊겼어요 · 기록은 이 기기에 저장돼요'));
 addEventListener('online',()=>toast('인터넷에 다시 연결됐어요'));
 window.nyamToast=toast;

 /* ── 빨간 알림 점 ── */
 const READY=' · 받을 보상 있음';
 function dot(el,on){
  if(!el)return;
  el.classList.toggle('hasDot',!!on);
  const base=(el.getAttribute('aria-label')||el.textContent.trim().replace(/\s+/g,' ')).replace(READY,'');
  const want=base+(on?READY:'');if(el.getAttribute('aria-label')!==want)el.setAttribute('aria-label',want);
 }
 function paintDots(){
  if(document.body.dataset.lobby!=='1')return;
  let free=false;try{free=typeof collectionLab!=='undefined'&&!collectionLab.state.usedFree}catch{}
  const ad=window.nyamAds,extra=!!ad?.available()&&ad.left('freeDraw')>0;
  dot($('homePaid'),free);
  dot($('shopOpen'),free||extra);
  const mark=(b,on)=>b?.classList.toggle('claim41',!!on);
  // 자리 순서가 아니라 이름으로 찾는다(앞에 성장, 친구 초대가 끼면서 점이 엉뚱한 단추에 붙었다)
  document.querySelectorAll('.passAward[data-pass]').forEach(b=>{const n=window.passWaiting?.(b.dataset.pass==='month')||0,on=n>0||!!window.passReady41?.(b.dataset.pass==='month');mark(b,on);let w=b.querySelector('.passWait');if(on&&!w){w=document.createElement('i');w.className='passWait';w.setAttribute('aria-hidden','true');b.append(w)}if(w){w.hidden=!on;const t=n>9?'9+':n?String(n):'';if(w.textContent!==t)w.textContent=t}});
  if($('store')?.open){
   mark(document.querySelector('#store [data-section=free]'),free||extra);
   mark($('adFreeDraw'),extra);
   for(const b of document.querySelectorAll('#shelf .stdPrice'))if(b.id!=='adFreeDraw')mark(b,!b.disabled&&b.textContent.trim()==='무료 받기');
  }
  const hero=$('heroOpen');if(hero)dot(hero,hero.classList.contains('hasDot'));
 }
 setInterval(paintDots,950);
 document.addEventListener('click',()=>{if(document.body.dataset.lobby==='1')setTimeout(paintDots,100)},true);

 /* ── 결과 보상 하나씩 ── */
 function countUp(el){
  const final=el.textContent,m=final.match(/^([+−-]?)([\d,]+)(.*)$/);
  if(!m||reduced())return;
  const target=Number(m[2].replace(/,/g,''));if(!(target>1))return;
  const comma=m[2].includes(',')||target>=1000,t0=performance.now(),dur=Math.min(900,300+target*4);
  const fmt=n=>m[1]+(comma?n.toLocaleString('ko-KR'):String(n))+m[3];
  el.setAttribute('aria-label',final);
  const step=now=>{if(!el.isConnected)return;const k=Math.min(1,(now-t0)/dur),v=Math.round(target*(1-Math.pow(1-k,3)));el.textContent=k>=1?final:fmt(v);if(k<1)requestAnimationFrame(step)};
  el.textContent=fmt(0);requestAnimationFrame(step);
 }
 function popRow(row){
  [...row.children].forEach((c,i)=>{
   if(c.dataset.uiPop)return;c.dataset.uiPop='1';
   c.style.setProperty('--ui-pop-i',String(i));c.classList.add('ui-pop');
   const n=c.querySelector('strong');if(n)setTimeout(()=>countUp(n),reduced()?0:i*140+120);
  });
 }
 new MutationObserver(()=>{for(const r of document.querySelectorAll('#dialog .stdGainRow'))popRow(r)}).observe(document.documentElement,{childList:true,subtree:true});

 /* ── 설정: 음량 막대 채움 ── */
 function fill(r){r.style.setProperty('--ui-range-fill',((r.value-r.min)/((r.max-r.min)||1)*100)+'%')}
 document.addEventListener('input',e=>{if(e.target.matches?.('input[type=range]'))fill(e.target)},true);
 const sheet=$('settingsSheet');
 if(sheet)new MutationObserver(()=>{if(sheet.open)setTimeout(()=>{for(const r of sheet.querySelectorAll('input[type=range]'))fill(r)},0)}).observe(sheet,{attributes:true,attributeFilter:['open']});

 /* ── 접근성 이름: 글자 없는 아이콘 버튼 ── */
 const NAMES={matchMenu:'전투 메뉴',lobbyInstall:'앱 설치',shopWishes:'찜한 상품만 보기'};
 function names(root=document){
  for(const b of root.querySelectorAll('button,[role=button]')){
   if(b.hasAttribute('aria-label')||b.hasAttribute('aria-labelledby'))continue;
   const text=(b.textContent||'').replace(/[\s×✕✖+✦↻◀▶←→]/g,'');
   if(text)continue;
   const n=NAMES[b.id]||b.title||(b.querySelector('img[alt]')?.alt)||(/close|dismiss|닫기/i.test(b.className)?'닫기':'');
   if(n)b.setAttribute('aria-label',n);
  }
 }
 setInterval(()=>{
  if(document.hidden)return;
  if(document.body.dataset.turn==='fight'&&document.getElementById('overlay')?.hidden&&!document.querySelector('dialog[open]'))return;
  names();
 },2000);
 if(document.readyState!=='loading')names();else addEventListener('DOMContentLoaded',()=>names());
})();
