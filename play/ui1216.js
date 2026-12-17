// 12-16 전 화면 디자인 검수 반영(그림 패널·그림 버튼·보상 아이콘). 문서: play/docs/design_audit_1216.md, ui_yorimon_1216.md
// 화면 내용·버튼 동작은 기존 그대로 두고, 표시만 덧입힌다(버튼 요소는 옮기지 않고 class·그림만 추가).
(function(){
 'use strict';
 if(window.ui1216)return;
 const css=document.createElement('link');css.rel='stylesheet';css.href='ui1216.css?v=1216c';document.head.append(css);
 const $=id=>document.getElementById(id);
 const img=(src,cls)=>{const i=document.createElement('img');i.src=src;i.alt='';i.className=cls||'r16Ico';i.decoding='async';i.draggable=false;return i};
 const ICON={
  play:'art/ui/icon-swords.webp',next:'art/ui/icon-swords.webp',retry:'art/kitchen/new.webp',home:'art/ui3/ic_home.webp',
  settings:'art/kitchen/gear.webp',coin:'art/ui/icon-coin.webp',kill:'art/ui/icon-swords.webp',time:'art/ui2/ic_time.webp',
  ticket:'art/ui/icon-ticket.webp',chest:'art/ui/icon-chest-open.webp',trophy:'art/ui/icon-trophy.webp',gift:'art/ui2/ic_gift.webp',
  pause:'art/ui3/ic_pause.webp',star:'art/ui2/ic_star.webp'
 };
 // 미리 받기(결과·일시정지 창에서 그림이 늦게 뜨지 않게)
 setTimeout(()=>{for(const s of new Set(Object.values(ICON).concat(['art/ui/kit-frame.webp','art/ui/kit-banner.webp','art/ui/kit-close.webp','art/ui2/btn_gold.webp','art/ui2/btn_cream.webp','art/ui2/btn_green.webp','art/ui2/btn_small_cream.webp','art/ui2/btn_round_cream.webp']))){const i=new Image();i.src=s}},1500);

 function skinButton(b,kind,icon){
  if(!b||b.dataset.r16)return;
  b.classList.add('r16Btn');b.dataset.r16=kind||'cream';
  if(icon&&!b.querySelector('img.r16Ico'))b.prepend(img(icon));
 }
 function btnIcon(text){
  if(/다음/.test(text))return ICON.next;
  if(/다시/.test(text))return ICON.retry;
  if(/로비/.test(text))return ICON.home;
  if(/선물/.test(text))return ICON.gift;
  if(/계속/.test(text))return ICON.play;
  if(/설정/.test(text))return ICON.settings;
  return null;
 }
 function fmtTime(sec){sec=Math.max(0,Math.round(sec||0));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}

 function decorateResult(d,title){
  const won=/성공|완료/.test(title);
  d.classList.add('r16Panel','r16Result',won?'r16Win':'r16Lose');
  d.classList.remove(won?'r16Lose':'r16Win');
  if(!d.querySelector('.r16Ribbon')){
   const rb=document.createElement('div');rb.className='r16Ribbon';
   const b=document.createElement('b');b.textContent=won?'승리':'패배';
   const sm=document.createElement('small');sm.textContent=title.replace(/^(방어 성공!?|방어 실패|냠냠 방어 완료!?|다시 도전해요)\s*·?\s*/,'')||title;
   rb.append(b,sm);
   const sub=document.createElement('div');sub.className='r16Sub';sub.textContent=sm.textContent;
   const h=d.querySelector('#battleDialogTitle');if(h)h.after(rb,sub);else d.prepend(rb,sub);
  }
  if(!d.querySelector('.r16Gains')){
   let s=null;try{s=player}catch{}
   const g=document.createElement('div');g.className='r16Gains';
   const add=(icon,val,label)=>{const sp=document.createElement('span');sp.append(img(icon));const b=document.createElement('b');b.textContent=val;const sm=document.createElement('small');sm.textContent=label;sp.append(b,sm);g.append(sp)};
   if(s){
    add(ICON.kill,(s.kills||0).toLocaleString('ko-KR'),'처치');
    add(ICON.time,fmtTime(Math.min(s.time||0,240)),'시간');
    const peak=s.peakEnemies||0;if(peak)add(ICON.trophy,String(peak),'최대 적');
   }
   const rw=d.querySelector('.sysReward');
   if(rw){const m=rw.textContent.match(/골드\s*([\d,]+)/),t=rw.textContent.match(/뽑기권\s*(\d+)/);if(m)add(ICON.coin,'+'+m[1],'골드');if(t)add(ICON.ticket,'+'+t[1],'뽑기권')}
   const anchor=d.querySelector('.stdStars')||d.querySelector('.r16Ribbon');
   anchor.after(g);
  }
  const opts=d.querySelectorAll('.options>button');
  opts.forEach((b,i)=>{const t=b.textContent;skinButton(b,b.classList.contains('primary')?'gold':/로비/.test(t)?'green':'cream',btnIcon(t))});
 }
 function decoratePause(d){
  d.classList.add('r16Panel','r16Pause');
  const heading=d.querySelector('#battleDialogTitle');
  if(heading&&!heading.querySelector('.r16PauseArt'))heading.prepend(img(ICON.pause,'r16PauseArt'));
  d.querySelectorAll('.options>button').forEach(b=>{const t=b.textContent;skinButton(b,b.classList.contains('primary')?'gold':/로비/.test(t)?'green':'cream',b.classList.contains('primary')?'art/kitchen/resume.webp':btnIcon(t))});
 }
 function decorateGeneric(d){
  d.classList.add('r16Panel');
  d.querySelectorAll('.options>button').forEach(b=>{
   if(b.closest('.battleSettingsMenu')&&!b.classList.contains('settingDone'))return;
   if(b.classList.contains('settingDone')){if(!b.querySelector('img.r16Ico'))b.prepend(img(ICON.play));return}
   skinButton(b,b.classList.contains('primary')?'gold':'cream',null);
  });
 }
 function scanDialog(){
  const d=$('dialog');if(!d||$('overlay')?.hidden)return;
  if(d.classList.contains('jokerchoice'))return;           // 조커 카드 창은 기존 그림 연출 유지
  const h=d.querySelector('#battleDialogTitle');const title=(h?.textContent||'').trim();
  // Settings buttons keep their own artwork and never get a data-r16 marker.
  // A badge update must not strip and reapply the whole dialog skin.
  if(d.dataset.r16Title===title&&(d.matches('.battleSettingsMenu.r16Panel')||d.querySelector('[data-r16]')))return;
  d.classList.remove('r16Panel','r16Pause','r16Result','r16Win','r16Lose');
  d.querySelectorAll('.r16Ribbon,.r16Sub,.r16Gains').forEach(n=>n.remove());
  d.dataset.r16Title=title;
  if(d.querySelector('.resultSheet,.sysResult')||/^(방어 성공|방어 실패|냠냠 방어 완료|다시 도전해요)/.test(title))decorateResult(d,title);
  else if(d.querySelector('.pauseNote'))decoratePause(d);
  else decorateGeneric(d);
 }
 let queued=false;
 const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{scanDialog()}catch{}try{scanHub()}catch{}})};
 const dlg=$('dialog');
 if(dlg)new MutationObserver(schedule).observe(dlg,{childList:true});
 const ov=$('overlay');
 if(ov)new MutationObserver(schedule).observe(ov,{attributes:true,attributeFilter:['hidden']});
 // stars.js 가 결과 창에 별을 늦게 넣으므로 한 번 더
 addEventListener('stdstars',()=>setTimeout(()=>{const d=$('dialog');const g=d?.querySelector('.r16Gains'),st=d?.querySelector('.stdStars');if(g&&st&&st.nextElementSibling!==g)st.after(g)},260));

 // 모험 수첩: 탭 아이콘·뽑기 버튼 그림판
 const TAB={camp:'art/ui/icon-swords.webp',form:'art/kitchen/formation.webp',gacha:'art/ui/icon-cards.webp',codex:'art/ui2/ic_book.webp',shop:'art/ui2/ic_bag.webp',
  missions:'art/ui2/ic_quest.webp',pass:'art/kitchen/season.webp',event:'art/ui2/ic_gift.webp',rank:'art/ui/icon-trophy.webp',mail:'art/kitchen/mail.webp',notice:'art/kitchen/info.webp'};
 function scanHub(){
  const hub=$('sysHub');if(!hub||!hub.open)return;
  hub.querySelectorAll('.sysTab[data-tab]').forEach(t=>{const src=TAB[t.dataset.tab];if(src&&!t.querySelector('.r16TabIco'))t.prepend(img(src,'r16TabIco'))});
  hub.querySelectorAll('[data-pull]').forEach(b=>{const sm=b.querySelector('small');if(sm&&!sm.querySelector('.r16Tk'))sm.prepend(img(ICON.ticket,'r16Tk'))});
 }
 const hubObs=new MutationObserver(schedule);
 const watchHub=()=>{const hub=$('sysHub');if(hub&&!hub._r16){hub._r16=1;hubObs.observe(hub,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})}};
 watchHub();setTimeout(watchHub,2000);document.addEventListener('click',()=>setTimeout(()=>{watchHub();schedule()},50),{capture:true,passive:true});

 window.ui1216={scan:schedule,ICON};
})();
