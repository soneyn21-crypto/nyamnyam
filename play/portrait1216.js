// 12-16 세로 화면 보정 + 새 그림 연결(로고·설정 아이콘·대형 웨이브 띠). 동작은 그대로, 표시만 덧입힘.
(function(){
 'use strict';
 if(window.portrait1216)return;window.portrait1216=1;
 const css=document.createElement('link');css.rel='stylesheet';css.href='portrait1216.css?v=1218f';document.head.append(css);
 // 새 로고(포커 글자 없음)
 const logo=document.querySelector('#homeScreen h1 img');if(logo)logo.src='art/ui3/logo2.webp';
 // 전투 설정 타일 아이콘
 const IC={'배속':'speed','일시정지':'pause','전투 계속':'play','저사양':'lowpower','자동 합성':'automerge','전략 안내':'help','전체 소리':'sound','배경 음악':'music','진동':'vibrate','로비':'home','다시 하기':'retry','요리 족보':'book','레시피':'book','오라 효과':'aura','타격 연출':'hit','목표 요리몬':'goal','행운권':'ticket','왼손 조작':'hand','전체화면':'full'};
 const MAP={play:'art/ui3/gl_play.webp',retry:'art/ui3/gl_next.webp',book:'art/ui2/ic_book.webp',aura:'art/ui2/ic_star.webp',hit:'art/ui/icon-swords.webp',goal:'art/ui2/eq_flag.webp',ticket:'art/ui/icon-ticket.webp',hand:'art/ui3/gl_play.webp',full:'art/ui3/gl_plus.webp'};const SRC=n=>MAP[n]||'art/ui3/ic_'+n+'.webp';
 function decorate(root){
  root.querySelectorAll('.battleSettingsMenu .options>button:not([data-p16])').forEach(b=>{
   b.dataset.p16=1;const t=(b.firstChild&&b.firstChild.textContent||b.textContent).trim();
   const k=Object.keys(IC).find(k=>t.startsWith(k));if(!k)return;
   const i=document.createElement('img');i.src=SRC(IC[k]);i.alt='';i.className='p16Ico';i.draggable=false;b.prepend(i);b.classList.add('p16Has');
  });
 }
 new MutationObserver(()=>decorate(document)).observe(document.body,{childList:true,subtree:true});
 setTimeout(()=>{for(const n of ['logo2','ribbon_win','ribbon_lose','ic_pause','ic_home','wave_banner']){const i=new Image();i.src='art/ui3/'+n+'.webp'}},2000);
 // 안내 조명이 대상 없이 남아 화면 전체가 어두워지는 것 방지: 대상 칸이 없거나 말풍선이 안 보이면 어둡게 하지 않음
 setInterval(()=>{const L=document.querySelector('.coachLayer');if(!L)return;const h=L.querySelector('.coachHole'),b=L.querySelector('.coachBubble');if(!h)return;
  const r=h.getBoundingClientRect(),br=b&&b.getBoundingClientRect();const lost=L.hidden||r.width<6||r.height<6||!br||br.width<4||(typeof tutorialActive!=='undefined'&&!tutorialActive&&!L.classList.contains('tour'));
  L.classList.toggle('p16NoDim',!!lost)},400);
 // 세로 로비 왼쪽 메뉴 줄이 아래 '이어하기'·스테이지 칸을 덮지 않게: 남는 높이에 맞춰 1줄 → 2줄 → 축소
 let railKey='';
 function fitRail(){
  const side=document.querySelector('#playMenu .lobSide'),main=document.querySelector('#playMenu .lobMain');
  if(!side||!main||!document.body.dataset.lobby)return;
  let key='';
  if(innerHeight>innerWidth){
   const n=[...side.children].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').length;
   const sr=side.getBoundingClientRect();let limit=innerHeight;
   for(const c of main.children){if(c.hidden)continue;const r=c.getBoundingClientRect();if(r.height<4||r.width<4)continue;if(r.left<sr.left+150)limit=Math.min(limit,r.top)}
   const avail=limit-12-sr.top,H=70,G=10,need=k=>k*H+(k-1)*G;
   let cols=1,z=1;
   if(need(n)>avail){const z1=avail/need(n);if(z1>=.86)z=z1;else{cols=2;z=Math.min(1,avail/need(Math.ceil(n/2)))}}
   z=Math.max(.6,Math.floor(z*100)/100);key=cols+'|'+z;
  }
  if(key===railKey)return;railKey=key;
  if(!key){side.style.removeProperty('zoom');side.classList.remove('p16Two');return}
  const [c,z]=key.split('|');side.classList.toggle('p16Two',c==='2');
  if(+z<1)side.style.setProperty('zoom',z);else side.style.removeProperty('zoom');
 }
 setInterval(fitRail,400);addEventListener('resize',()=>{railKey='?';fitRail()});
 // 모험 수첩 탭 줄: 고른 탭이 화면 밖이면 보이게 굴려 줌
 let lastTab=null;
 setInterval(()=>{const n=document.querySelector('.sysTabs');if(!n||!n.offsetParent)return;const on=n.querySelector('.sysTab.on');if(!on||on===lastTab)return;lastTab=on;
  const l=on.offsetLeft-n.offsetLeft,r=l+on.offsetWidth;if(l<n.scrollLeft+8||r>n.scrollLeft+n.clientWidth-8)n.scrollTo({left:Math.max(0,l-(n.clientWidth-on.offsetWidth)/2),behavior:'smooth'})},300);
 // 12-16 결정: 카드 시스템 입구 하나로 — 아래 '요리몬'은 새 카드 도감(모험 수첩 도감)으로,
 // 예전 요리몬 보관함(강화·기록)은 도감 위 버튼으로 이어 줌(기존 카드·토큰 그대로 보존)
 let passOld=false;
 const navHook=()=>{const b=document.getElementById('collectionOpen');if(!b||b.dataset.p16)return;b.dataset.p16=1;
  b.addEventListener('click',e=>{if(passOld||b.hasAttribute('data-sys-lock')||!window.nyamSysUI?.open)return;e.preventDefault();e.stopImmediatePropagation();window.nyamSysUI.open('codex')},true)};
 const openOld=tab=>{try{window.nyamSysUI?.close?.()}catch{}passOld=true;document.getElementById('collectionOpen')?.click();passOld=false;
  setTimeout(()=>{const t=[...document.querySelectorAll('#collectionLab .labNav>button')].find(x=>x.textContent.trim()===tab);t?.click()},250)};
 window.p16OpenOld=openOld;
 setInterval(()=>{navHook();const top=document.querySelector('.sysCodexTop');if(!top||top.querySelector('.p16Old'))return;
  const btn=document.createElement('button');btn.type='button';btn.className='p16Old';btn.textContent='보관함·강화';btn.onclick=()=>openOld('강화');top.append(btn)},400);
})();
