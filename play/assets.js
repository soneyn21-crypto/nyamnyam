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
 /* 출처 미확인 소리 → CC0·CC-BY 소리 바꿔 틀기 (2026-12-14, OpenGameArt·Kenney 무료 에셋)
    저장소 루트 ../s/<이름>.mp3 를 부르면 assets.json audio.<이름> 의 파일로 바꿔 튼다(play/s/ 자체 곡은 그대로).
    기기별 선택: sound-pick.html → localStorage fdp.soundPick.v1 {이름: 후보id | 'orig'}. 출처: CREDITS-audio.md */
 const AU=A.audio={};const PICK='fdp.soundPick.v1';
 const picks=()=>{try{return JSON.parse(localStorage.getItem(PICK)||'{}')||{}}catch{return {}}};
 const remap=u=>{
  try{
   if(typeof u!=='string'||!u)return u;
   const path=new URL(u,location.href).pathname;
   if(/\/play\/s\//.test(path))return u;
   const m=path.match(/\/s\/([A-Za-z0-9_]+)\.mp3$/);if(!m)return u;
   const p=picks()[m[1]];
   if(p==='orig')return u;
   if(p&&/^[a-z0-9]+$/i.test(p))return 'audio/cc0/'+p+'.mp3';
   return AU[m[1]]||u;
  }catch{return u}
 };
 A.remapAudio=remap;
 try{
  const NA=window.Audio;
  if(NA&&!NA.stdRemap){const W=function(src){return src===undefined?new NA():new NA(remap(src))};W.prototype=NA.prototype;W.stdRemap=true;window.Audio=W}
  const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
  if(d&&d.set&&!d.set.stdRemap){const set=function(v){d.set.call(this,remap(v))};set.stdRemap=true;Object.defineProperty(HTMLMediaElement.prototype,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set})}
 }catch{}
 fetch('assets.json?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(!j||typeof j!=='object')return;
  for(const k of ['map','music','sfx','cutin','mythic','pixel','intro','boss','rankPlate'])if(j[k]&&typeof j[k]==='object')A[k]=j[k];
  if(j.audio&&typeof j.audio==='object')Object.assign(AU,j.audio);
  A.ready=true;
  const css=[];
  for(const [id,m] of Object.entries(A.map)){
   if(m.edge)css.push('html body[data-rest-map="'+id+'"] #field>.stdSkinFrame{display:block;border-image:url('+m.edge+') '+(m.slice||'22%')+' / '+(m.width||'13%')+' / 0 stretch}');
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
