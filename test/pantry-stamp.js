// 2026-12-14 출시 준비(R13): 지역 재료(raw30+)가 일반 모드에서도 이모지 대신 기존 승인 아이콘 시트(pantry-icons.webp)를 쓰게 한다.
// pantry-bridge.js(?ingredientDeck=1)와 같은 계산. 시트에 없는 재료는 지금처럼 이모지로 남는다. 화면 표시만, 게임 규칙·저장 무관.
(()=>{
 'use strict';
 if(!globalThis.PANTRY_ICONS||globalThis.pantryStamp)return;
 const {keys,cols,size,sha256}=PANTRY_ICONS;
 const rows=Math.ceil(keys.length/cols);
 const image=new Image();
 let ready=false;
 image.onload=()=>{ready=image.naturalWidth===cols*size&&image.naturalHeight===rows*size;if(ready)try{globalThis.render?.()}catch{}};
 image.src='pantry-icons.webp?v='+sha256;
 globalThis.pantryBackground=key=>{
  if(!ready)return '';
  // Temporary atlas substitutes until dedicated fruit and herb illustrations arrive.
  const proxy={30:57,71:56,72:61,73:46};
  const i=keys.indexOf(proxy[key.slice(8)]?'food/raw'+proxy[key.slice(8)]:key);
  if(i<0)return '';
  const x=(i%cols)*100/(cols-1),y=Math.floor(i/cols)*100/(rows-1);
  return 'background:url(pantry-icons.webp?v='+sha256+') '+x+'% '+y+'% / '+cols*100+'% '+rows*100+'% no-repeat!important;';
 };
 globalThis.pantryStamp=key=>{
  if(!/^food\/raw(\d+)$/.test(key)||+key.slice(8)<30)return '';
  const bg=globalThis.pantryBackground(key);
  if(!bg)return '';
  return '<span aria-hidden="true" class="piece pantryStamp" data-art="'+key+'" style="display:inline-block;vertical-align:middle;'+bg+'image-rendering:auto!important"></span>';
 };
})();
