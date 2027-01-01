/* 청크 D 화면 보조 (2026-12-14): 설정 창을 소리·게임·도움말·계정 묶음으로 나누고 위에 분류 탭을 단다.
   기존 버튼·입력은 그대로 옮기기만 한다(아이디·이벤트·저장 그대로). 탭은 해당 묶음으로 스크롤하는 바로가기라
   모든 설정이 늘 화면에 남아 있다(튜토리얼 안내·회귀 테스트가 찾는 요소가 숨지 않음). */
(()=>{
 'use strict';
 const sheet=document.getElementById('settingsSheet');
 if(!sheet)return;
 let accountNote='게스트 기록은 이 기기에 저장돼요.';
 try{if(localStorage.getItem('fdp-user'))accountNote='동기화 상태는 타이틀의 내 계정에서 확인해 주세요.'}catch{accountNote='기기 저장 권한을 확인해 주세요.'}
 const GROUPS=[
  ['sound','소리','음악과 효과음 크기는 막대로 조절해요. 전체 소리를 끄면 음악도 멈춰요.'],
  ['game','게임','전투 연출·진동·자동 합성과 솔로 전투 보조'],
  ['help','도움말','처음 방법이 헷갈리면 여기서 다시 배워요.'],
  ['account','계정',accountNote]
 ];
 function section(id){return sheet.querySelector('.setGroup[data-set="'+id+'"]')}
 function grid(sec){let g=sec.querySelector(':scope>.settingsGrid');if(!g){g=document.createElement('div');g.className='settingsGrid setGrid';sec.append(g)}return g}
 function put(sec,node,inGrid){if(node&&node.parentNode&&!sec.contains(node))(inGrid?grid(sec):sec).append(node)}
 function build(){
  const head=sheet.querySelector('.sheetHead');if(!head)return;
  let nav=sheet.querySelector('.setNav');
  if(!nav){
   nav=document.createElement('nav');nav.className='setNav';nav.setAttribute('aria-label','설정 분류');
   for(const [id,name] of GROUPS){
    const b=document.createElement('button');b.type='button';b.dataset.set=id;b.textContent=name;
    b.onclick=()=>{const s=section(id);if(!s)return;const y=sheet.scrollTop+s.getBoundingClientRect().top-nav.getBoundingClientRect().bottom-6;
     sheet.scrollTo({top:y,behavior:'instant'});
     requested={id,y:sheet.scrollTop};mark(id)};
    nav.append(b);
   }
   head.after(nav);
   let after=nav;
   for(const [id,name,note] of GROUPS){
    const s=document.createElement('section');s.className='setGroup';s.dataset.set=id;
    const h=document.createElement('h3');h.textContent=name;const p=document.createElement('small');p.className='setNote';p.textContent=note;
    s.append(h,p);after.after(s);after=s;
   }
   sheet.addEventListener('scroll',track,{passive:true});
   for(const n of sheet.querySelectorAll(':scope>small:not([id])'))n.classList.add('setOld');
  }
  const by=id=>document.getElementById(id);
  const sound=section('sound'),game=section('game'),help=section('help'),account=section('account');
  for(const r of sheet.querySelectorAll('.stdVolRow'))put(sound,r);
  put(sound,by('masterSwitch'),true);put(sound,by('musicSwitch'),true);
  for(const id of ['shortSummon','arrivalHaptic','strongFeedback']){const l=by(id)?.closest('label');put(game,l)}
  put(game,by('autoMergeSwitch'),true);put(game,sheet.querySelector('.auraSwitch'),true);put(game,by('powerMode'),true);put(game,by('fpsMode'),true);put(game,by('autoStrategySettings'));
  put(help,by('tutorialStart'),true);put(help,sheet.querySelector('.coachAgain'),true);put(help,sheet.querySelector('.settingsHelp'));
  for(const id of ['screenSwitch','guideInstall','checkBuild','restoreBuy','tallyMode'])put(account,by(id),true);
  put(account,by('settingsStatus'));
  const old=sheet.querySelector(':scope>.settingsGrid:not(.setGrid)');if(old&&!old.querySelector('button:not([hidden])'))old.classList.add('setEmpty');
  mark('sound');
 }
 function mark(id){for(const b of sheet.querySelectorAll('.setNav button'))b.setAttribute('aria-pressed',String(b.dataset.set===id))}
 let requested=null;
 function track(){
  if(requested&&Math.abs(sheet.scrollTop-requested.y)<1){mark(requested.id);return}
  requested=null;
  const nav=sheet.querySelector('.setNav');if(!nav)return;
  const top=nav.getBoundingClientRect().bottom+10;let cur='sound';
  for(const s of sheet.querySelectorAll('.setGroup'))if(s.getBoundingClientRect().top<=top)cur=s.dataset.set;
  if(sheet.scrollTop+sheet.clientHeight>=sheet.scrollHeight-2)cur=GROUPS.at(-1)[0];
  mark(cur);
 }
 // 소리 막대(music.js·combat-audio.js)와 '게임 방법 다시 보기'(coach.js)가 늦게 붙으므로 열 때마다 다시 정리한다.
 new MutationObserver(()=>{if(sheet.open){requested=null;build();sheet.scrollTop=0}}).observe(sheet,{attributes:true,attributeFilter:['open']});
 if(document.readyState!=='loading')build();else addEventListener('DOMContentLoaded',build);
})();

// Serialize transient rewards across the page and modal hosts. The creator
// may remove its node on a timer, so keep a snapshot only for delayed items.
(()=>{
 const queue=[];
 let active,timer;
 // 족보 연출 위에는 아무 알림도 얹지 않는다. 끝나면 줄 선 차례대로 나온다
 const cine=()=>document.querySelector('.rfx,.stdCine');
 function next(){
  clearTimeout(timer);
  active=null;
  if(queue.length&&cine()){timer=setTimeout(next,300);return}
  while(queue.length){
   // Don't remount queued page rewards during a locked wave. The body
   // mutation forces a full arena style pass. Modal feedback stays immediate.
   const index=document.body.dataset.turn==='fight'?queue.findIndex(q=>q.host!==document.body):0;
   if(index<0)return;
   const {node,host}=queue.splice(index,1)[0];
   if(!host.isConnected||host.closest('dialog:not([open])'))continue;
   active=node;host.append(node);
   timer=setTimeout(()=>{node.remove();next()},2100);
   return;
  }
 }
 function receive(node){
  if(node===active)return;
  // A tapped lock needs an immediate explanation, even during a reward toast.
  if(node.dataset.immediate==='yes'&&active?.isConnected){
   if(!active.dataset.immediate)queue.unshift({node:active.cloneNode(true),host:active.parentElement});
   active.remove();
   clearTimeout(timer);
   active=node;
   timer=setTimeout(()=>{node.remove();next()},2400);
   return;
  }
  if(!active?.isConnected&&!cine()&&(!queue.length||node.dataset.immediate==='yes'||node.closest('dialog[open]'))){
   active=node;
   clearTimeout(timer);
   timer=setTimeout(()=>{node.remove();next()},3000);
   return;
  }
  const host=node.parentElement;
  if(!host)return;
  node.remove();
  if(node.textContent===active?.textContent||queue.some(q=>q.node.textContent===node.textContent))return;
  queue.push({node:node.cloneNode(true),host});
  if(!active?.isConnected&&cine()){clearTimeout(timer);timer=setTimeout(next,300)}
 }
 new MutationObserver(()=>{
  if(queue.length&&!active?.isConnected&&document.body.dataset.turn!=='fight')next();
 }).observe(document.body,{attributes:true,attributeFilter:['data-turn']});
 new MutationObserver(records=>{
  for(const record of records)for(const n of record.addedNodes){
   if(n.nodeType===1&&n.classList.contains('stdToast'))receive(n);
  }
  if(active&&!active.isConnected)next();
 }).observe(document.body,{childList:true,subtree:true});
})();
