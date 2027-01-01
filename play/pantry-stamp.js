// 2026-12-14 출시 준비(R13): 지역 재료(raw30+)가 일반 모드에서도 이모지 대신 기존 승인 아이콘 시트(pantry-icons.webp)를 쓰게 한다.
// pantry-bridge.js(?ingredientDeck=1)와 같은 계산. 시트에 없는 재료는 지금처럼 이모지로 남는다. 화면 표시만, 게임 규칙·저장 무관.
(()=>{
 'use strict';
 if(globalThis.pantryStamp)return;
 // 재료 18~73번 한 벌(art/raw/market.webp, 8칸 7줄). 얼굴과 팔다리가 달린 옛 재료 그림과 섞이지 않게 모두 같은 그림체로 그렸다.
 const URL='art/raw/market.webp?v=1',cols=8,rows=7,image=new Image();
 let ready=false;
 image.onload=()=>{ready=image.naturalWidth===cols*160;if(ready)try{globalThis.render?.()}catch{}};
 image.src=URL;
 const cell=key=>{const m=/^food\/raw(\d+)$/.exec(key),i=m?+m[1]-18:-1;return i>=0&&i<56?i:-1};
 globalThis.pantryBackground=key=>{
  const i=ready?cell(key):-1;
  return i<0?'':'background:url('+URL+') '+(i%cols)*100/(cols-1)+'% '+Math.floor(i/cols)*100/(rows-1)+'% / '+cols*100+'% '+rows*100+'% no-repeat!important;';
 };
 globalThis.pantryStamp=key=>{
  const bg=globalThis.pantryBackground(key);
  return bg?'<span aria-hidden="true" class="piece pantryStamp" data-art="'+key+'" style="display:inline-block;vertical-align:middle;'+bg+'image-rendering:auto!important"></span>':'';
 };
})();
