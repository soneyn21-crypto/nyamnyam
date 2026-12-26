// Suspend lobby and preparation-only polls during a live wave. Dialogs
// and the return to preparation reactivate the original refresh intervals.
(()=>{
 const polls=[];
 let suspended=false;
 function sync(){
  const busy=document.body.dataset.turn==='fight'&&document.getElementById('overlay')?.hidden!==false&&
   document.getElementById('homeScreen')?.hidden;
  if(suspended===!!busy)return;
  suspended=!!busy;
  for(const job of polls){
   if(busy){clearInterval(job.id);if(job.start)job.fn()}
   else job.id=setInterval(job.fn,job.ms);
  }
 }
 const observer=new MutationObserver(sync);
 observer.observe(document.body,{attributes:true,attributeFilter:['data-turn']});
 for(const id of ['overlay','homeScreen']){
  const el=document.getElementById(id);
  if(el)observer.observe(el,{attributes:true,attributeFilter:['hidden']});
 }
 function panelPoll(fn,ms,start=false){polls.push({fn,ms,start,id:setInterval(fn,ms)})}
// 12-16 세로 화면 보정 + 새 그림 연결(로고·설정 아이콘·대형 웨이브 띠). 동작은 그대로, 표시만 덧입힘.
(function(){
 'use strict';
 if(window.portrait1216)return;window.portrait1216=1;
 const css=document.createElement('link');css.rel='stylesheet';css.href='portrait1216.css?v=codex104';document.head.append(css);
 // 새 로고(포커 글자 없음)
 const logo=document.querySelector('#homeScreen h1 img');if(logo)logo.src='art/ui3/logo2.webp';
 // 전투 설정 타일 아이콘
 const IC={'배속':'speed','일시정지':'pause','전투 계속':'play','저사양':'lowpower','자동 합성':'automerge','전략 안내':'help','전체 소리':'sound','배경 음악':'music','진동':'vibrate','로비':'home','다시 하기':'retry','요리 족보':'cards','레시피':'book','오라 효과':'aura','타격 연출':'hit','목표 요리몬':'goal','행운권':'ticket','왼손 조작':'hand','전체화면':'full'};
 const MAP={cards:'art/kitchen/cards.webp',play:'art/ui3/gl_play.webp',retry:'art/kitchen/new.webp',book:'art/ui2/ic_book.webp',aura:'art/ui2/ic_star.webp',hit:'art/ui/icon-swords.webp',goal:'art/ui2/eq_flag.webp',ticket:'art/ui/icon-ticket.webp',hand:'art/kitchen/swap.webp',full:'art/kitchen/screen.webp'};const SRC=n=>MAP[n]||'art/ui3/ic_'+n+'.webp';
 function decorate(root){
  root.querySelectorAll('.battleSettingsMenu .options>button:not([data-p16])').forEach(b=>{
   b.dataset.p16=1;const t=(b.firstChild&&b.firstChild.textContent||b.textContent).trim();
   const k=Object.keys(IC).find(k=>t.startsWith(k));if(!k)return;
   const i=document.createElement('img');i.src=SRC(IC[k]);i.alt='';i.className='p16Ico';i.draggable=false;b.prepend(i);b.classList.add('p16Has');
  });
 }
 const settingsHost=document.getElementById('dialog');
 if(settingsHost)new MutationObserver(()=>{if(settingsHost.classList.contains('battleSettingsMenu'))decorate(document)}).observe(settingsHost,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 setTimeout(()=>{for(const n of ['logo2','ribbon_win','ribbon_lose','ic_pause','ic_home','wave_banner']){const i=new Image();i.src='art/ui3/'+n+'.webp'}},2000);
 // 안내 조명이 대상 없이 남아 화면 전체가 어두워지는 것 방지: 대상 칸이 없거나 말풍선이 안 보이면 어둡게 하지 않음
 window.p16Busy=()=>document.body.dataset.turn==='fight'&&document.getElementById('overlay')?.hidden!==false;
 setInterval(()=>{const L=document.querySelector('.coachLayer');if(!L)return;if(L.hidden){L.classList.toggle('p16NoDim',true);return}const h=L.querySelector('.coachHole'),b=L.querySelector('.coachBubble');if(!h)return;
  const r=h.getBoundingClientRect(),br=b&&b.getBoundingClientRect();const lost=L.hidden||r.width<6||r.height<6||!br||br.width<4||(typeof tutorialActive!=='undefined'&&!tutorialActive&&!L.classList.contains('tour'));
  L.classList.toggle('p16NoDim',!!lost)},400);
 // 세로 로비 왼쪽 메뉴 줄이 아래 '이어하기'·스테이지 칸을 덮지 않게: 남는 높이에 맞춰 1줄 → 2줄 → 축소
 let railKey='',previewCount=1;
 // 월드 맵의 첫 줄에 들어갈 풍경만 로비에서 낮은 우선순위로 불러온다.
 function warmMapRow(){
  if(navigator.connection?.saveData)return;
  const visible=Math.min(8,Math.ceil(innerWidth/154));
  while(previewCount<visible){
   const image=new Image();image.fetchPriority='low';
   image.src='map2-'+(++previewCount)+'.webp';
  }
 }
 function fitRail(){
  const side=document.querySelector('#playMenu .lobSide'),main=document.querySelector('#playMenu .lobMain');
  if(!side||!main||!document.body.dataset.lobby)return;
  warmMapRow();
  let key='';
  { // 12-16 대표: 가로·세로 모두 왼쪽 한 줄(세로 1열), 프로필 아래부터 바닥까지 맞춰 줄임
   const vis=[...side.children].filter(e=>!e.matches(".passLinks")&&!e.hidden&&getComputedStyle(e).display!=='none'),n=vis.length;
   const pf=document.querySelector('#playMenu .lobProfile'),T=Math.round((pf&&pf.offsetParent?pf.getBoundingClientRect().bottom:8)+10);
   let limit=innerHeight-8;
   const nav=document.querySelector('#playMenu .lobNav')?.getBoundingClientRect();
   if(nav?.height&&nav.left<100)limit=Math.min(limit,nav.top-8);
   for(const c of main.children){if(c.hidden)continue;const r=c.getBoundingClientRect();if(r.height<4||r.width<4)continue;if(r.left<100&&r.top>T)limit=Math.min(limit,r.top-6)}
   const H=70,G=10,need=k=>k*H+(k-1)*G;let z=Math.min(1,(limit-T)/need(n));
   z=Math.max(.5,Math.floor(z*100)/100);key='1|'+z+'|'+T;
  }
   const awards=document.querySelector("#playMenu .passAwards");
   if(awards){const [,scale,top]=key.split("|");main.style.setProperty("--rail-size",70*scale+"px");awards.style.setProperty("--rail-size",70*scale+"px");awards.style.setProperty("--rail-gap",10*scale+"px");awards.style.setProperty("--rail-top",top+"px")}
  if(key===railKey)return;railKey=key;
  if(!key){side.style.removeProperty('zoom');side.classList.remove('p16Two','p16One');return}
  const [c,z,T]=key.split('|');side.classList.toggle('p16Two',c==='2');side.classList.toggle('p16One',c==='1');side.style.setProperty('--p16T',(T/z)+'px');side.style.setProperty('--p16L',(10/z)+'px');
  if(+z<1)side.style.setProperty('zoom',z);else side.style.removeProperty('zoom');
 }
 panelPoll(fitRail,400);addEventListener('resize',()=>{railKey='?';fitRail()});
 // 모험 수첩 탭 줄: 고른 탭이 화면 밖이면 보이게 굴려 줌
 let lastTab=null;
 panelPoll(()=>{if(p16Busy())return;const n=document.querySelector('.sysTabs');if(!n||n.closest('dialog')?.open===false||!n.offsetParent)return;const on=n.querySelector('.sysTab.on');if(!on||on===lastTab)return;lastTab=on;
  const l=on.offsetLeft-n.offsetLeft,r=l+on.offsetWidth;if(l<n.scrollLeft+8||r>n.scrollLeft+n.clientWidth-8)n.scrollTo({left:Math.max(0,l-(n.clientWidth-on.offsetWidth)/2),behavior:'smooth'})},300);
 // 12-16 결정: 카드 시스템 입구 하나로 — 아래 '요리몬'은 새 카드 도감(모험 수첩 도감)으로,
 // 예전 요리몬 보관함(강화·기록)은 도감 위 버튼으로 이어 줌(기존 카드·토큰 그대로 보존)
 let passOld=false;
 const navHook=()=>{const b=document.getElementById('collectionOpen');if(!b||b.dataset.p16)return;b.dataset.p16=1;
  b.addEventListener('click',e=>{if(passOld||b.hasAttribute('data-sys-lock')||!window.nyamSysUI?.open)return;e.preventDefault();e.stopImmediatePropagation();window.nyamSysUI.open('codex')},true)};
 const openOld=tab=>{try{window.nyamSysUI?.close?.()}catch{}passOld=true;document.getElementById('collectionOpen')?.click();passOld=false;
  setTimeout(()=>{const t=[...document.querySelectorAll('#collectionLab .labNav>button')].find(x=>x.textContent.trim()===tab);t?.click()},250)};
 window.p16OpenOld=openOld;
 panelPoll(()=>{navHook();const top=document.querySelector('.sysCodexTop');if(!top||top.querySelector('.p16Old'))return;
  const btn=document.createElement('button');btn.type='button';btn.className='p16Old';btn.textContent='보관함·강화';btn.onclick=()=>openOld('강화');top.append(btn)},400);
 // 12-16 대표 요청: 튜토리얼 건너뛰기 — 안내(연습판·손가락·말풍선·처음 안내)가 떠 있을 때만 위에 작은 버튼
 const KEYS=['nyamnyam.play.tutorial.v1','nyamnyam.play.intro.v1','nyamnyam.play.tour.v1'].concat(['shop','collection','hero','settings','missions','ranks','upgrade','paid','history','attendance','cinema','recipe'].map(k=>'nyamnyam.play.firstopen.'+k));
 function skipTutorial(){
  for(const k of KEYS)try{localStorage.setItem(k,'done')}catch{}
  try{finishTutorial()}catch{}
  try{window.stdFirstPrep?.(null)}catch{}
  try{const S=window.nyamSys;if(S){S.state.tut.step='done';for(const k of ['h11a','h11b','h12a','h12b','h13a','h15a'])S.state.tut.hints[k]=1;S.save()}window.nyamSysTut?.hide?.()}catch{}
  document.querySelectorAll('.sysFinger').forEach(e=>e.remove());
  const L=document.querySelector('.coachLayer');if(L){L.hidden=true;L.classList.remove('tour')}
  document.querySelectorAll('dialog.coachIntro[open]').forEach(d=>{try{d.close()}catch{}});
  try{const fv=document.getElementById('firstVisit');if(fv&&!fv.hidden)fv.querySelectorAll('button').forEach(b=>{if(/둘러보기|나중/.test(b.textContent))b.click()})}catch{}
  try{if(typeof tutorialActive!=='undefined'&&tutorialActive){tutorialActive=false;try{close()}catch{}showHome()}}catch{}
 }
 window.nyamSkipTutorial=skipTutorial;
 const sk=document.createElement('button');sk.type='button';sk.id='p16SkipTut';sk.hidden=true;const canPop=typeof sk.showPopover==='function';if(canPop)sk.popover='manual';let sig='';sk.innerHTML='<span>튜토리얼 건너뛰기</span><b>»</b>';
 sk.addEventListener('click',async e=>{e.stopPropagation();e.preventDefault();
  let ok=true;try{ok=await kitConfirm('안내를 모두 끄고 바로 플레이할까요?\n설정에서 언제든 다시 볼 수 있어요.',{title:'튜토리얼 건너뛰기',ok:'건너뛰기'})}catch{}
  if(ok){skipTutorial();sk.hidden=true}},true);
 document.body.append(sk);
 setInterval(()=>{let on=false;
  try{on=(typeof tutorialActive!=='undefined'&&tutorialActive)}catch{}
  if(!on)on=!!document.querySelector('.sysFinger')?.getClientRects().length;
  if(!on){const L=document.querySelector('.coachLayer');on=!!(L&&!L.hidden&&getComputedStyle(L).display!=='none'&&!L.classList.contains('p16NoDim'))}
  if(!on)on=!!document.querySelector('dialog.coachIntro[open]');
  if(on&&document.querySelector('dialog.ui-confirm[open],#overlay:not([hidden]) .tutDone'))on=false;
  const lobby=!document.getElementById('homeScreen')?.hidden;
  sk.classList.toggle('skipLobby',lobby&&!document.querySelector('dialog[open]'));
  const field=on&&!lobby&&!document.querySelector('dialog[open],#overlay:not([hidden])')&&document.getElementById('field');
  sk.classList.toggle('skipField',!!field);
  if(field){
   const box=field.getBoundingClientRect();
   // The kitchen's last row can appear after layout and while a tip is open.
   const x=box.left+box.width*.31;
   const y=box.top+22;
   sk.style.setProperty('white-space','nowrap','important');
   sk.style.setProperty('width','max-content','important');
   sk.style.setProperty('max-width','none','important');
   sk.style.setProperty('--skip-x',x+'px');
   sk.style.setProperty('--skip-y',y+'px');
  }
  if(sk.hidden!==!on)sk.hidden=!on;
  if(!on&&(!canPop||!sk.matches(':popover-open')))return;
  if(canPop){try{const ns=[...document.querySelectorAll('dialog[open]')].filter(d=>d.matches(':modal')).map(d=>d.id||d.className).join('|');
   if(!on){if(sk.matches(':popover-open'))sk.hidePopover()}
   else if(!sk.matches(':popover-open')||ns!==sig){if(sk.matches(':popover-open'))sk.hidePopover();sk.showPopover()}
   sig=ns}catch{}}
  },300);
 // 12-16 대표: 왼쪽 메뉴 '스토리'는 숨기고 모험 수첩 머리줄의 '스토리' 버튼으로 옮김
 function storyLink(){const head=document.querySelector('#sysHub .sysHead');if(!head||head.querySelector('.p16Story'))return;
  const b=document.createElement('button');b.type='button';b.className='p16Story';b.textContent='스토리';
  b.onclick=()=>{try{window.nyamSysUI?.close?.()}catch{}setTimeout(()=>document.getElementById('cinemaOpen')?.click(),60)};
  const t=head.querySelector('.sysTutAgain');t?t.before(b):head.append(b)}
 storyLink();
 new MutationObserver(storyLink).observe(document.getElementById('sysHub')||document.body,{childList:true,subtree:true});
 // 12-16 대표: 교환 창 추천이 맨 위라 누르기 불편 → 창 아래 손가락 닿는 곳에 '추천 교환' 큰 버튼
 function exchangeLink(){const d=document.getElementById('dialog');if(!d||document.getElementById('overlay')?.hidden)return;
  const rec=d.querySelector('button.exchangeChoice.exchangeGuideChoice:not(:disabled)')||d.querySelector('button.exchangeChoice:not(:disabled)');
  let q=d.querySelector('.p16ExRec');
  if(!rec){q?.remove();return}
  const name=(rec.querySelector('.exHead')?.textContent||'').trim(),rank=(rec.querySelector('.exRank')?.textContent||'').trim();
  const label='추천 · '+name+(rank?' → '+rank.replace(/^▲\s*/,'').split(/[★·\n]/)[0].trim():'');
  if(q&&q.dataset.label===label&&q._t===rec)return;
  if(!q){q=document.createElement('button');q.type='button';q.className='p16ExRec';d.append(q)}
  q.dataset.label=label;q._t=rec;q.innerHTML='<span></span>';q.firstChild.textContent=label;
  q.onclick=e=>{e.stopPropagation();const live=d.querySelector('button.exchangeChoice.exchangeGuideChoice:not(:disabled)')||d.querySelector('button.exchangeChoice:not(:disabled)');if(live&&q.isConnected&&live===q._t)live.click()};
  const sp=q.firstChild;sp.style.removeProperty('font-size');let f=parseFloat(getComputedStyle(sp).fontSize),n=0;while(sp.scrollWidth>sp.clientWidth+1&&f>13&&n++<8){f-=1;sp.style.setProperty('font-size',f+'px','important')}
 }
 const exchangeDialog=document.getElementById('dialog');
 if(exchangeDialog)new MutationObserver(exchangeLink).observe(exchangeDialog,{childList:true,subtree:true});
 // 리본 제목이 길면 글자를 조금씩 줄여 리본 안에 맞춤
 panelPoll(()=>{if(document.getElementById('overlay')?.hidden!==false)return;const t=document.getElementById('battleDialogTitle');if(!t||!t.offsetParent)return;
  if(t.dataset.p16fit!==t.textContent){t.style.removeProperty('font-size');t.dataset.p16fit=t.textContent}
  let f=parseFloat(getComputedStyle(t).fontSize),n=0;
  while(t.scrollWidth>t.clientWidth+1&&f>13&&n++<12){f-=1;t.style.setProperty('font-size',f+'px','important')}
 },200);
 // 12-16 대표: '바로 전투'가 작은 띠로 숨어 있어 안 보임 → 전장 오른쪽 아래에 큼직한 버튼으로 띄움(준비 단계에만)
 const landscapeStart=matchMedia('(orientation:landscape)');
 panelPoll(()=>{const b=document.getElementById('turnStart'),f=document.getElementById('field');if(!b||!f)return;
  if(document.body.dataset.turn==='fight'&&!document.body.classList.contains('p16HasStart')&&!b.classList.contains('p16Float')&&!b.classList.contains('p16Flow'))return;
  const vis=!b.hidden&&!b.disabled&&!b.closest('.handLocked')&&document.getElementById('overlay')?.hidden!==false&&b.closest('.turnBar')&&!b.closest('.turnBar').hidden&&document.body.dataset.turn==='prep';
  if(landscapeStart.matches){ // 12-16 대표: 가로는 상시 고정, 가능할 때만 활성(아니면 회색)
   b.classList.remove('p16Off');
   b.classList.remove('p16Float','p16Gap');if(b.style.top||b.style.width){for(const k of ['top','left','width','height','min-height'])b.style.removeProperty(k)}
   b.classList.toggle('p16Flow',!!vis);document.body.classList.toggle('p16HasStart',!!vis);return}
  b.classList.remove('p16Flow');
  b.classList.toggle('p16Float',!!vis);document.body.classList.toggle('p16HasStart',!!vis);if(!vis){b.classList.remove('p16Gap');if(b.style.top){for(const k of ['top','left','width','height','min-height'])b.style.removeProperty(k)}return}
  // 12-16 대표: '추천 교환'과 '소환' 사이 빈 칸에 자연스럽게 넣음(빈 칸이 모자라면 전장 오른쪽 아래)
  const act=document.getElementById('pokerChaseActions'),cook=document.getElementById('cook');
  const a=act&&act.offsetParent?act.getBoundingClientRect():null,c=cook&&cook.offsetParent?cook.getBoundingClientRect():null;
  if(a&&c&&c.top-a.bottom>=38){const h=Math.min(46,c.top-a.bottom-10);b.classList.add('p16Gap');
   b.style.setProperty('top',Math.round(a.bottom+(c.top-a.bottom-h)/2)+'px','important');b.style.setProperty('left',Math.round(c.left)+'px','important');
   b.style.setProperty('width',Math.round(c.width)+'px','important');b.style.setProperty('height',Math.round(h)+'px','important');b.style.setProperty('min-height',Math.round(h)+'px','important');return}
  b.classList.remove('p16Gap');b.style.removeProperty('width');b.style.removeProperty('height');b.style.removeProperty('min-height');
  const r=f.getBoundingClientRect();let bottom=r.bottom-10;
  b.style.setProperty('top',Math.round(bottom-52)+'px','important');b.style.setProperty('left',Math.round(r.right-12-b.offsetWidth)+'px','important')},150,true);

 // 12-16 대표: 교환 창 재료 아이콘이 늦게 뜸 → 아이콘 그림판을 미리 풀어 두고 화면 구석 1px에 계속 그려 두어 바로 뜨게 함
 (()=>{const urls=['pieces.webp?v=r7','ingredients-r02.webp?v=3','art/joker-frame-0.webp','art/joker-frame-1.webp','art/joker-frame-2.webp','art/joker-frame-3.webp','art/joker-frame-4.webp'];try{if(globalThis.PANTRY_ICONS)urls.push('pantry-icons.webp?v='+PANTRY_ICONS.sha256)}catch{}
  const keep=document.createElement('div');keep.id='p16Warm';keep.setAttribute('aria-hidden','true');
  keep.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;overflow:hidden;opacity:.011;pointer-events:none;z-index:-1;contain:strict';
  for(const u of new Set(urls)){const i=new Image();i.decoding='sync';i.src=u;i.decode?.().catch(()=>{});const d=document.createElement('i');d.style.cssText='position:absolute;inset:0;background:url('+u+') 0 0/100% 100% no-repeat';keep.append(d)}
  (document.body?Promise.resolve():new Promise(r=>addEventListener('DOMContentLoaded',r))).then(()=>document.body.append(keep))})();

 // 12-16 검수: 상점 무료 탭 광고·특가 버튼 — '이름 · 값'이 어중간하게 끊기지 않게 이름/값 두 줄로
 panelPoll(()=>{for(const b of document.querySelectorAll('#store .adDeal,#store .adBtn')){const t=b.textContent.trim();if(b.dataset.p16s===t)continue;const i=t.lastIndexOf(' · ');if(i<0){b.dataset.p16s=t;continue}
  const image=b.querySelector('img');b.replaceChildren();if(image)b.append(image);const n=document.createElement('b'),v=document.createElement('small');n.textContent=t.slice(0,i);v.textContent=t.slice(i+3);b.append(n,v);b.dataset.p16s=b.textContent.trim()}},300);

 // 12-16 대표: 손패 원재료는 요리몬이 아니라 슬롯 아이콘 같은 실제 재료 그림으로(기본 18종은 pieces.webp 교체, 고구마·옥수수는 art/raw)
 (()=>{const RAW={'고구마':'sweetpotato','옥수수':'corn'};let tries=0;const t=setInterval(()=>{if(typeof ingredientArt!=='function'||typeof M==='undefined'){if(++tries>40)clearInterval(t);return}clearInterval(t);
  const orig=ingredientArt;window.ingredientArt=ingredientArt=function(i){const n=M?.[i]?.[0];const f=n&&RAW[n];if(f)return '<span class="piece rawArt" aria-hidden="true" style="display:inline-block;background:url(art/raw/'+f+'.webp) center/contain no-repeat!important"></span>';return orig(i)};
  try{render()}catch{}},250)})();
})();
// 12-16 대표: 전투 선택의 스테이지 아이콘(투명 재료) → 실제 스테이지 맵 썸네일(로비 카드와 같은 그림)
panelPoll(()=>{if(document.getElementById('homeScreen')?.hidden)return;const w=document.getElementById('worldOpen');if(!w||!w.offsetParent)return;const p=w.querySelector('.piece');if(!p)return;let s='';try{s=(typeof worldJourney!=='undefined'?worldJourney:window.worldJourney)?.lobbyInfo?.()?.scene||''}catch(e){}
 const v=s?'url("'+s+'")':'';if(p.dataset.p16Scene!==v){p.dataset.p16Scene=v;p.classList.toggle('p16Scene',!!s);if(s)p.style.setProperty('--p16-scene',v)}},300);
// 12-16 대표: 전투력은 오른쪽 위 버튼에 가려지지 않게 프로필 카드 안(이름 아래)에 표시
panelPoll(()=>{if(document.getElementById('homeScreen')?.hidden)return;const pill=document.querySelector('#playMenu .sysPowPill'),who=document.querySelector('#playMenu .lobProfile .lobWho');if(!pill||!who)return;const wide=innerWidth>=700,main=document.querySelector('#playMenu .lobMain');if(wide&&pill.parentElement!==who){who.append(pill);who.classList.add('p16Pow')}else if(!wide&&main&&pill.parentElement!==main){main.prepend(pill);who.classList.remove('p16Pow')}},500);
// 12-16 대표: 로비 프로필 카드 왼쪽 끝을 왼쪽 메뉴 줄(출석~모험)과 같은 선에 맞춤(노치 여백 차이 보정)
panelPoll(()=>{if(document.getElementById('homeScreen')?.hidden)return;const p=document.querySelector('#playMenu .lobProfile'),s=document.querySelector('#playMenu .lobSide');if(!p||!s||!p.getClientRects().length||!s.getClientRects().length)return;const cur=parseFloat(p.style.marginLeft)||0,d=s.getBoundingClientRect().left-p.getBoundingClientRect().left;if(Math.abs(d)>1)p.style.setProperty('margin-left',(cur+d)+'px','important')},500);

 sync();
})();
