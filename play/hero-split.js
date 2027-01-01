// 영웅 정보와 성장 화면은 같은 영웅을 유지한다. 기존 장비 바로가기도 지원한다.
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
html body #heroPanel>small.featureGuideHint{text-align:center!important}
/* 아래 안내 띠가 창 모서리 장식을 반쯤 가려 지저분했다 */
#heroPanel{--ui-svg-corner-bl:none;--ui-svg-corner-br:none}
#heroPanel[data-view="hero"] .heroLayout>nav,#heroPanel[data-view="hero"] .heroEquipGrid{display:none!important}
#heroPanel[data-view="hero"] .heroLayout{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)!important}
#heroPanel[data-view="chara"] .heroLayout>nav>button:first-child,#heroPanel[data-view="chara"] .heroPaging,#heroPanel[data-view="chara"] .heroTurn,#heroPanel[data-view="chara"] .stdGrade,#heroPanel[data-view="chara"] .heroRoleCard,#heroPanel[data-view="chara"] .heroPortrait>strong,#heroPanel[data-view="chara"] .heroPortrait>small,#heroPanel[data-view="chara"] .heroPortrait>progress,#heroPanel[data-view="chara"] .featureGuideHint{display:none!important}
/* 2026-12-26 장비를 없앤 뒤: 탭이 하나뿐이라 숨기고, 영웅 그림을 칸 가득 키운다. */
html body #heroPanel[data-view="chara"] .heroLayout>nav{display:none!important}
html body #heroPanel[data-view="chara"] .heroLayout{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)!important}
html body #heroPanel[data-view="chara"] .heroPortrait{grid-template-columns:minmax(0,1fr)!important;place-items:center!important}
html body #heroPanel[data-view="chara"] .heroStage{grid-column:1!important;width:100%!important;height:100%!important;min-height:0!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr)!important;justify-items:center!important;align-content:center!important;gap:clamp(4px,1.6dvh,10px)!important}
html body #heroPanel[data-view="chara"] .heroStage::before,html body #heroPanel[data-view="chara"] .heroStage::after{content:none!important}
html body #heroPanel[data-view="chara"] .gearOwner{display:flex!important;align-items:baseline!important;justify-content:center!important;gap:10px!important;white-space:nowrap!important;width:auto!important}
html body #heroPanel[data-view="chara"] .gearOwner b{font-size:clamp(18px,5.4dvh,26px)!important}html body #heroPanel[data-view="chara"] .gearOwner :is(span,small){font-size:clamp(13px,3.8dvh,17px)!important}
html body #heroPanel[data-view="chara"] .heroRoleCard{min-height:0!important;height:100%!important;width:auto!important;max-width:100%!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important}
html body #heroPanel[data-view="chara"] .heroRoleCard img.chefPortrait{height:auto!important;width:auto!important;max-height:calc(100% - 26px)!important;max-width:100%!important;min-height:0!important;aspect-ratio:1!important;flex:0 1 auto!important}
`;
 document.head.append(css);
})();
