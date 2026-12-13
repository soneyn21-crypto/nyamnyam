/* 외부 제작 에셋 자동 연결 (2026-12-13): GPT·Gemini가 만든 그림·음악을 tools/apply_assets.py가
   play/art·play/audio에 넣고 assets.json에 적으면, 코드 수정 없이 게임에 바로 반영된다.
   - map.<테마>.card  → 상점 맵 스킨 카드 그림
   - map.<테마>.edge  → 그 맵 스킨을 장착했을 때 전장 가장자리 장식 틀 (가운데 투명, 9분할로 늘림 · 경로·격자는 단계 그림 그대로)
   - music.<상황>     → 배경음악 교체 (lobby/shop/battle/danger/summon)
   - sfx.<이름>       → 컷인 효과음 교체 (cutin/cutinLegend/impact/impactLegend)
   - cutin.<유닛id>   → 역전 컷인 전용 원화 */
(()=>{
 'use strict';
 const A=window.stdAssets={map:{},music:{},sfx:{},cutin:{},mythic:{},pixel:{},intro:{},boss:{},ready:false};
 /* 픽셀 스프라이트는 선명 표시(정수배)만 허용: .stdPixel 클래스가 붙은 그림은 image-rendering:pixelated */
 {const st=document.createElement('style');st.textContent='.stdPixel,.stdPixel img{image-rendering:pixelated;image-rendering:crisp-edges}';document.head.append(st)}
 fetch('assets.json?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(!j||typeof j!=='object')return;
  for(const k of ['map','music','sfx','cutin','mythic','pixel','intro','boss'])if(j[k]&&typeof j[k]==='object')A[k]=j[k];
  A.ready=true;
  const css=[];
  for(const [id,m] of Object.entries(A.map)){
   if(m.edge)css.push('html body[data-rest-map="'+id+'"] #field>.stdSkinFrame{display:block;border-image:url('+m.edge+') 22% / 13% / 0 stretch}');
   if(m.card)css.push('.stdMapArt[data-map-skin="'+id+'"]{background:url('+m.card+') center/cover!important}.stdMapArt[data-map-skin="'+id+'"]>b,.stdMapArt[data-map-skin="'+id+'"]::before{display:none}');
  }
  if(Object.values(A.map).some(m=>m.edge)){
   css.push('#field>.stdSkinFrame{display:none;position:absolute;inset:0;z-index:1;pointer-events:none;border:solid transparent}');
   const add=()=>{const f=document.getElementById('field');if(f&&!f.querySelector(':scope>.stdSkinFrame')){const d=document.createElement('i');d.className='stdSkinFrame';d.setAttribute('aria-hidden','true');f.prepend(d)}};
   add();setInterval(add,2000);
  }
  if(css.length){const st=document.createElement('style');st.id='stdAssetCSS';st.textContent=css.join('\n');document.head.append(st)}
  window.dispatchEvent(new Event('stdassets'));
 }).catch(()=>{});
})();
