// The free colour studies below are separate from shop inventory and paid rights.
// Neither the renderer nor the preview owns a game state, route or combat clock.
(()=>{
 'use strict';
 const key='nyamnyam.play.restaurant.v1',base='house';
 const manifest=[
  ['house','하우스','아이보리와 월넛','#F3E8D5','#49372D','#314B40','#793D46','#BCA57E','#f1c79512','#60412524'],
  ['champagne','샴페인','꿀빛 오후','#FFF2D8','#634326','#3B584A','#8B4942','#C09754','#ffe5a82b','#9954102b'],
  ['paris','파리 비스트로','푸른 저녁','#F8ECE2','#493135','#264858','#8A3444','#BA9674','#b2d6ff22','#14254854'],
  ['gastro','가스트로노미','허브와 세이지','#E8EDDF','#3A4036','#23554C','#6E3D59','#A39D76','#d7fbd52b','#11403440'],
  ['tuscany','토스카나','테라코타 석양','#FBE6CB','#5A3325','#465532','#923E2B','#C08E5A','#ffc98333','#9b402d47'],
  ['ivory','미슐랭 아이보리','진주빛 아침','#FFFAED','#494338','#385151','#744253','#B8AD98','#fffdf02e','#695e4d1c'],
  ['monte','몬테카를로','에메랄드와 버건디','#F2E5CC','#422936','#164E42','#782539','#BF985B','#8cded01c','#42153155'],
  ['market','전통시장','장터의 아침 햇살','#F6EAD3','#4A3524','#2F5A3A','#9A3B2A','#C49A50','#ffd99a33','#6b3a1a40'],
  ['stall','포장마차','주황 등불 밤거리','#F5E4D0','#3E2620','#2B4A45','#A8322E','#D08A3C','#ff8a4a30','#2a0f1460'],
  ['dessert','디저트 카페','딸기 크림 오후','#FFF0F0','#5A3B3F','#4F7A6E','#B0546A','#D4A97A','#ffd6e630','#7a3a5530'],
  ['street','세계 음식 거리','네온 없는 저녁 시장','#F1EAD9','#3D3340','#2E5E66','#8E3B5E','#C7A15E','#9ad8ff26','#2a1f4a4a']
 ].map(([id,name,description,cream,wood,green,wine,brass,light,shade])=>
    Object.freeze({id,name,description,cream,wood,green,wine,brass,light,shade}));
 const find=id=>manifest.find(t=>t.id===id)||manifest[0];
 const read=()=>{
  try{const x=JSON.parse(localStorage.getItem(key));return {map:find(x?.map),ui:find(x?.ui)}}
  catch{return {map:find(),ui:find()}}
 };
 function paint(el,{ui,map}){
  for(const token of ['cream','wood','green','wine','brass'])el.style.setProperty('--rest-'+token,ui[token]);
  for(const token of ['light','shade'])el.style.setProperty('--terrace-'+token,map[token]);
  if(map.id===base)el.style.removeProperty('--skinPainting');
  else el.style.setProperty('--skinPainting','url("art/mapskin/'+map.id+'.webp")');
  el.dataset.restUi=ui.id;el.dataset.restMap=map.id;
 }
 let equipped=read();
 paint(document.body,equipped);
 // 2026-12-13: 맵 스킨은 상점 상품. 기본(하우스)과 이미 적용해 둔 테마는 계속 쓸 수 있고, 나머지는 구매 후 적용.
 const owned=new Set([base,equipped.map.id,equipped.ui.id]);
 let saved=equipped;
 const persist=v=>{try{localStorage.setItem(key,JSON.stringify({ui:v.ui.id,map:v.map.id}));return true}catch{return false}};
 window.restTheme={
  list:()=>manifest.slice(),
  find,
  own:id=>{owned.add(find(id).id)},
  owns:id=>owned.has(id),
  current:()=>saved.map.id,
  preview(id){const t=id?find(id):saved.map;paint(document.body,{ui:t,map:t})},
  apply(id){const t=find(id||base);if(!owned.has(t.id))return false;saved=equipped={ui:t,map:t};persist(equipped);paint(document.body,equipped);return true},
  restore(){paint(document.body,saved)}
 };
 const store=document.getElementById('store');
 const panel=document.createElement('dialog');
 panel.id='terrace';panel.setAttribute('aria-labelledby','terraceTitle');
 panel.innerHTML=`<header><h2 id="terraceTitle">테마</h2><button id="themeCancel" aria-label="테마 창 닫기">닫기</button></header>
 <div class="themeBody">
 <div class="themeExample">
 <div class="themeScene"><span>전장 조명</span></div>
 <div class="themeMenu"><b>오늘의 메뉴</b><span>자동 패 지급</span><span>조커</span></div>
 </div>
 <div class="themeChoices">
 <label>적용할 곳<select id="themeScope"><option value="both">전장 + 화면</option><option value="map">전장 배경만</option><option value="ui">화면 색상만</option></select></label>
 <div id="themeList"></div>
 <p>보유한 맵 스킨만 적용돼요 · 맵 경로와 능력치는 그대로예요.</p>
 </div></div>
 <div id="themeStatus" role="status"></div>
 <footer><button id="themeReset">기본으로</button><button id="themeWear">적용</button></footer>`;
 document.body.append(panel);
 const get=id=>panel.querySelector('#'+id);
 const open=document.createElement('button');
 open.id='themeOpen';open.textContent='테마';open.setAttribute('aria-haspopup','dialog');
 store.querySelector('.sheetHead').append(open);
 // Keep portrait commerce independent of a paused match and its modal dialogs.
 const browse=document.createElement('button');
 browse.id='portraitStore';browse.textContent='상점 열기';
 browse.onclick=()=>{if(!document.getElementById('homeScreen').hidden&&!document.querySelector('dialog[open]'))document.getElementById('shopOpen').click()};
 document.getElementById('rotateNotice').append(browse);
 let draft;
 function render(){
  paint(panel,draft);
  const scope=get('themeScope').value;
  for(const button of get('themeList').children){
   const t=button.dataset.theme;
   button.setAttribute('aria-pressed',String((scope==='map'||draft.ui.id===t)&&(scope==='ui'||draft.map.id===t)));
  }
  const changed=draft.ui!==equipped.ui||draft.map!==equipped.map,locked=!owned.has(draft.ui.id)||!owned.has(draft.map.id);
  for(const button of get('themeList').children)button.dataset.locked=String(!owned.has(button.dataset.theme));
  get('themeWear').disabled=!changed||locked;
  get('themeStatus').textContent=locked?'미리보기 · 상점 > 스킨에서 구매하면 적용할 수 있어요':(changed?'미리보기':'적용 중')+' · 전장 '+draft.map.name+' / 화면 '+draft.ui.name;
 }
 for(const theme of manifest){
  const b=document.createElement('button');
  b.dataset.theme=theme.id;
  b.title=theme.description;
  b.innerHTML='<i aria-hidden="true"></i>'+theme.name;
  b.firstChild.style.background='linear-gradient(120deg,'+theme.green+' 47%,'+theme.cream+' 47% 57%,'+theme.wine+' 57%)';
  b.onclick=()=>{
   const scope=get('themeScope').value;
   if(scope!=='map')draft.ui=theme;
   if(scope!=='ui')draft.map=theme;
   render();
  };
  get('themeList').append(b);
 }
 open.onclick=()=>{
  if(panel.open||!store.open)return;
  draft={...equipped};get('themeScope').value='both';render();panel.showModal();
 };
 get('themeScope').onchange=render;
 get('themeCancel').onclick=()=>panel.close();
 get('themeReset').onclick=()=>{draft={ui:find(base),map:find(base)};render()};
 get('themeWear').onclick=()=>{
  if(!panel.open||!store.open)return;
  if(!owned.has(draft.ui.id)||!owned.has(draft.map.id))return;
  let persisted=true;
  try{localStorage.setItem(key,JSON.stringify({ui:draft.ui.id,map:draft.map.id}))}
  catch{persisted=false}
  saved=equipped={...draft};paint(document.body,equipped);
  window.dispatchEvent(new Event('nyam-theme-worn'));
  panel.close();
  document.getElementById('shopStatus').textContent='전장 '+equipped.map.name+' · 화면 '+equipped.ui.name+
   (persisted?' 적용 완료':' · 저장 제한으로 이번 실행에만 적용');
  open.textContent=persisted?'테마':'임시 적용';
 };
 store.addEventListener('close',()=>{if(!store.open&&panel.open)panel.close()});
})();
