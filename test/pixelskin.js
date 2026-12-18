// 2026-12-13 대표: "그림체가 여러 가지 나왔는데 괜찮다, 스킨 후보로 등록" — 요리몬 픽셀 스킨(48×48, Gemini 시트 → 격자·32색 정리)
// 상점에서 장착하면(body[data-unit-skin="skin-pixel"]) 픽셀 그림이 있는 요리몬만 픽셀로 바뀐다. 능력치 불변.
(() => {
 // Keep the 14 candidate sprites dormant until explicitly enabled.
 if(window.stdPixelSkinOn!==true){window.stdPixelSkinOn=false;return}
 fetch('art/px/index.json?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():[]).then(list=>{
  if(!Array.isArray(list)||!list.length)return;
  const st=document.createElement('style');
  st.textContent=list.map(([sp,f])=>'body[data-unit-skin="skin-pixel"] :is(#grid,#rivalGrid) [data-evo-species="'+sp+'"][data-evo-form="'+f+'"]{background-image:url(art/px/'+sp+'_'+f+'.png)!important;background-size:contain!important;background-position:center bottom!important;image-rendering:pixelated!important}').join('\n');
  document.head.append(st);window.stdPixelSkin={count:list.length};
 }).catch(()=>{});
})();
