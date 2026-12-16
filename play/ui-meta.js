/* 청크 D 화면 보조 (2026-12-14): 설정 창을 소리·게임·도움말·계정 묶음으로 나누고 위에 분류 탭을 단다.
   기존 버튼·입력은 그대로 옮기기만 한다(아이디·이벤트·저장 그대로). 탭은 해당 묶음으로 스크롤하는 바로가기라
   모든 설정이 늘 화면에 남아 있다(튜토리얼 안내·회귀 테스트가 찾는 요소가 숨지 않음). */
(()=>{
 'use strict';
 const sheet=document.getElementById('settingsSheet');
 if(!sheet)return;
 const GROUPS=[
  ['sound','소리','음악과 효과음 크기는 막대로 조절해요. 전체 소리를 끄면 음악도 멈춰요.'],
  ['game','게임','전투 연출·진동·자동 합성과 솔로 전투 보조'],
  ['help','도움말','처음 방법이 헷갈리면 여기서 다시 배워요.'],
  ['account','계정','게스트로 플레이 중 · 기록은 이 기기에 저장돼요.']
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
  for(const id of ['arrivalHaptic','strongFeedback']){const l=by(id)?.closest('label');put(game,l)}
  put(game,by('autoMergeSwitch'),true);put(game,by('autoStrategySettings'));
  put(help,by('tutorialStart'),true);put(help,sheet.querySelector('.coachAgain'),true);put(help,sheet.querySelector('.settingsHelp'));
  for(const id of ['screenSwitch','guideInstall','checkBuild'])put(account,by(id),true);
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

/* 2차 검수 (2026-12-14): 알림 토스트(.stdToast) 줄 세우기.
   daily.js(업적 달성)·economy.js·risk.js 가 각자 같은 자리에 토스트를 붙여서 두 개가 동시에 뜨면 겹쳐 읽히지 않았다.
   만드는 쪽 코드는 그대로 두고, 이미 하나가 떠 있으면 새 토스트를 떼어 두었다가 앞의 것이 사라진 뒤 차례로 보여 준다.
   (만든 쪽의 remove 타이머는 떼어 둔 원본에만 걸리므로, 차례가 오면 복제본을 붙이고 여기서 직접 지운다.) */
(()=>{
 'use strict';
 const SHOW_MS=2200,GAP_MS=160,MAX=4;
 const queue=[];let current=null,timer=0;
 const live=()=>current&&current.isConnected;
 function next(){
  clearTimeout(timer);current=null;
  const n=queue.shift();if(!n)return;
  const t=n.cloneNode(true);t.dataset.toastQueued='1';current=t;
  document.body.append(t);
  timer=setTimeout(()=>{t.remove();setTimeout(next,GAP_MS)},SHOW_MS);
 }
 function seen(t){
  if(t.dataset.toastQueued)return;
  if(!live()){current=t;return}
  if(t===current)return;
  t.remove();
  if(queue.length<MAX&&!queue.some(q=>q.textContent===t.textContent)&&current.textContent!==t.textContent)queue.push(t);
 }
 new MutationObserver(list=>{
  for(const m of list){
   for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('stdToast'))seen(n);
   for(const n of m.removedNodes)if(n===current&&!n.dataset.toastQueued&&queue.length){clearTimeout(timer);timer=setTimeout(next,GAP_MS)}
  }
 }).observe(document.body,{childList:true});
})();
