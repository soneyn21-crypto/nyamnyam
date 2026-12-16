// 12-16 세로 화면 보정 + 새 그림 연결(로고·설정 아이콘·대형 웨이브 띠). 동작은 그대로, 표시만 덧입힘.
(function(){
 'use strict';
 if(window.portrait1216)return;window.portrait1216=1;
 const css=document.createElement('link');css.rel='stylesheet';css.href='portrait1216.css?v=1217p';document.head.append(css);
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
})();
