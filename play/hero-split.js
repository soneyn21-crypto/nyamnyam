// 2026-12-13 대표 지적: 영웅과 내 캐릭터는 다른 요소 — 영웅 창에는 영웅만, 장비·능력치·펫·탈것·날개는 '내 캐릭터' 창으로 분리
// 기존 창(#heroPanel)을 두 가지 보기로 나눠 쓴다: data-view="hero"(영웅 탭만) / "chara"(영웅 탭 제외)
(() => {
 const panel=()=>document.getElementById('heroPanel');
 const tab=n=>panel()?.querySelectorAll('.heroLayout>nav>button')[n];
 function open(view){
  const d=panel();if(!d)return;
  d.dataset.view=view;
  if(!d.open)document.getElementById('heroOpen')?.click();
  setTimeout(()=>{d.dataset.view=view;tab(view==='chara'?1:0)?.click()},60);
 }
 window.stdCharacter={open:()=>open('chara')};
 // 로비의 영웅 버튼은 항상 영웅 보기
 const hook=()=>{const b=document.getElementById('heroOpen');if(!b||b.dataset.split)return;b.dataset.split='1';b.addEventListener('click',e=>{if(e.isTrusted){const d=panel();if(d){d.dataset.view='hero';setTimeout(()=>tab(0)?.click(),60)}}},true)};
 hook();addEventListener('load',hook);setTimeout(hook,1500);
 const p=panel();if(p&&!p.dataset.view)p.dataset.view='hero';
 const css=document.createElement('style');
 css.textContent=`
#heroPanel[data-view="hero"] .heroLayout>nav,#heroPanel[data-view="hero"] .heroEquipGrid,#heroPanel[data-view="hero"]>header>button:not(:last-child){display:none!important}
#heroPanel[data-view="hero"] .heroLayout{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)!important}
#heroPanel[data-view="chara"] .heroLayout>nav>button:first-child,#heroPanel[data-view="chara"] .heroPaging,#heroPanel[data-view="chara"] .stdGrade,#heroPanel[data-view="chara"] .heroRoleCard,#heroPanel[data-view="chara"] .heroPortrait>strong,#heroPanel[data-view="chara"] .heroPortrait>small,#heroPanel[data-view="chara"] .heroPortrait>progress,#heroPanel[data-view="chara"] .featureGuideHint{display:none!important}
#heroPanel[data-view="chara"]>header>h2{font-size:0!important}
#heroPanel[data-view="chara"]>header>h2::after{content:"내 캐릭터";font:normal 24px Kitchen,sans-serif}
#heroPanel[data-view="chara"] .heroStage::before{content:"내 캐릭터 장비";display:block;text-align:center;font:normal clamp(16px,4dvh,22px) Kitchen,sans-serif;color:#fff3d6;padding:6px 0}
#heroPanel[data-view="chara"] .heroStage::after{content:"장비·능력치·펫·탈것·날개는 여기 내 캐릭터에서 관리해요.";display:block;text-align:center;font:13px Kitchen,sans-serif;color:#e8dcc4;opacity:.9;padding:0 8px}
`;
 document.head.append(css);
})();
