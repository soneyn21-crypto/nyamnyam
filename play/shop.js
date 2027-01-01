// Shop currency and permanent items use the play wallet, separate from battle coins.
(() => {
  const el=id=>document.getElementById(id);
  const items=[
    {id:'pan',group:'tool',currency:'gold',price:15000,name:'불꽃 팬',art:'<img src="pan.webp" alt="">',get detail(){return (window.nyamToolWhy?.('pan')||'')+'\n도구 칸에 끼워요 · 영구 보유'},get tag(){return (window.nyamToolFx?.('pan')||'').split(' · ')[0]}},
    {id:'pot',group:'tool',currency:'gold',price:12000,name:'청옥 냄비',art:'<img src="pot.webp" alt="">',get detail(){return (window.nyamToolWhy?.('pot')||'')+'\n도구 칸에 끼워요 · 영구 보유'},get tag(){return (window.nyamToolFx?.('pot')||'').split(' · ')[0]}},
    {id:'honey',group:'cards',currency:'cash',price:200,name:'황금 재료 카드',art:'<span class="honeySample" aria-hidden="true" style="display:grid;place-items:center;box-sizing:border-box;height:100%;width:clamp(36px,10dvh,78px);padding:0"><img class="rice23" src="art/raw/rice.webp" alt=""></span>',detail:'재료 다섯 칸에 황금 테두리를 입힙니다.'},
    {id:'garden',group:'field',currency:'cash',price:450,name:'정원 전장',art:'<img class="gardenSample" src="field-edge.webp" alt="">',detail:'과수원 정원의 풍경을 적용합니다. 적 이동 경로는 그대로입니다.'}
  ];
  // 조리 도구 18종(Gemini 주방 도구 아이콘) — 골드로 사서 조리 버튼에 표시(골드 소비처)
  // 값의 기준: 같은 효과를 성장(화덕, 칼, 바구니)으로 얻는 데 드는 골드의 절반 안팎. 도구는 한 칸이라 겹치지 않는다. 하루 수입은 5,000골드쯤 (2026-12-30 대표 "이런 개사기템들이 저 가격에 영구야?")
  const TOOLS=[['wok','무쇠 웍',300],['knife','셰프 칼과 도마',350],['whisk','거품기 볼',250],['burner','휴대용 버너',16000],['mortar','돌절구',3000],['grill','그릴 프레스',12000],['roller','밀대와 반죽',8000],['skillet','무쇠 프라이팬',22000],['steamer','대나무 찜기',14000],['cleaver','중식도',20000],['piping','생크림 짤주머니',10000],['kettle','법랑 주전자',18000],['copper','구리 소스팬',20000],['grinder','원두 그라인더',8000],['timer','주방 타이머',5000],['waffle','와플 기계',18000],['roaster','구리 로스팅 팬',26000],['spice','향신료 선반',30000]];
  for(const [id,name,price] of TOOLS)if(!['knife','whisk','wok'].includes(id))items.push({id:'t-'+id,group:'tool',kind:'tool',currency:'gold',price,name,art:'<img src="art/tools/'+id+'.webp?v=2" alt="">',get detail(){return (window.nyamToolWhy?.(id)||'')+'\n도구 칸에 끼워요 · 영구 보유'},get tag(){return (window.nyamToolFx?.(id)||'').split(' · ')[0]}});
  {const st=document.createElement('style');st.textContent=TOOLS.map(([id])=>'body[data-tool-skin="t-'+id+'"] #cook::before{content:"";display:inline-block;width:1.7em;height:1.7em;vertical-align:middle;margin-right:3px;background:url(art/tools/'+id+'.webp?v=2) center/contain no-repeat}').join('\n');document.head.append(st)}
  // 요리몬 그림체 스킨(후보): 픽셀 스킨 — pixelskin.js가 실제 그림을 바꾼다
  if(window.stdPixelSkinOn)items.push({id:'skin-pixel',group:'unit',kind:'unit',category:'hero',currency:'cash',price:500,name:'픽셀 요리몬 스킨',
    art:'<span aria-hidden="true" style="display:flex;gap:2px;align-items:flex-end;justify-content:center;height:100%"><img src="art/px/ramen_0.png" style="width:34%;image-rendering:pixelated" alt=""><img src="art/px/pudding_0.png" style="width:34%;image-rendering:pixelated" alt=""><img src="art/px/steak_0.png" style="width:34%;image-rendering:pixelated" alt=""></span>',
    detail:'요리몬을 또렷한 48×48 픽셀 그림체로 바꿔요. 픽셀 그림이 준비된 요리몬부터 적용되고 계속 늘어나요. 능력치는 그대로예요.'});
  const wardrobe=window.nyamWardrobe;
  if(wardrobe)items.unshift(...wardrobe.items);
  if(window.yoriSkin)items.unshift(...yoriSkin.items);
  const frames=[['jade','청옥 재료 카드','#83e4cb',250],['ruby','루비 재료 카드','#ff8d9e',300],['moon','월광 재료 카드','#c3baff',350]];
  for(const [id,name,color,price] of frames)items.push({id,name,group:'cards',currency:'cash',price,detail:'재료 카드의 테두리와 광택을 변경합니다.',art:'<span style="display:grid;place-items:center;width:65%;height:85%;border:3px solid '+color+';border-radius:9px;background:#263b40;box-shadow:inset 0 0 12px '+color+'"><img class="rice23" src="art/raw/rice.webp" alt=""></span>'});
  const cosmeticCSS=document.createElement('style');
  cosmeticCSS.textContent=frames.map(([id,name,color])=>'body[data-cards-skin="'+id+'"] #slots .slot{outline:2px solid '+color+';outline-offset:-3px;box-shadow:inset 0 0 8px '+color+'88!important}').join('\n');
  document.head.append(cosmeticCSS);
  // 지갑은 economy.js의 저장 지갑(stdWallet)을 쓴다 — 산 물건·장착도 이 기기에 저장
  const credits=window.stdWallet||(window.BETA_UNLIMITED?{gold:999999,cash:999999}:{gold:500,cash:300}),currencyName={gold:'골드',cash:'다이아'},owned=new Set(),equipped={};
  {const sv=window.stdShopSave?.load();if(sv){for(const id of sv.owned||[])owned.add(id);Object.assign(equipped,sv.equipped||{});for(const [g,id] of Object.entries(equipped))if(id)document.body.dataset[g+'Skin']=id}window.yoriSkin?.sync()}
  addEventListener('storage',e=>{if(!/\.shopown\.v1$/.test(e.key||''))return;const sv=window.stdShopSave?.load();for(const id of sv?.owned||[])owned.add(id);if(el('store').open)renderShop()});
  function syncTool(shopId){
   const tool=shopId?shopId.replace(/^t-/,''):'';
   equipped.tool=shopId;document.body.dataset.toolSkin=shopId;
   persist();
   window.nyamFun2?.setTool(tool);
  }
  window.addEventListener('nyam-tool-picked',e=>{
   const id=e.detail;
   const shopId=['pot','pan'].includes(id)?id:'t-'+id;
   equipped.tool=owned.has(shopId)?shopId:'';
   document.body.dataset.toolSkin=equipped.tool;persist();
  });
  const persist=()=>window.stdShopSave?.save(owned,equipped);
  // ── 아이템(소모품)·재화 교환·다이아 상품 (art: 기존 승인 아이콘 actions.webp 4×4)
  const ico=(c,r)=>'<span class="stdGuideArt" aria-hidden="true" style="background-image:url(actions.webp);background-size:400% 400%;background-position:'+(c*100/3)+'% '+(r*100/3)+'%"></span>';
  const kitIcon=name=>'<img class="shopIcon" alt="" src="art/ui/icon-'+name+'.webp">';
  const inv=window.stdInv;
  const addTokens=n=>{try{collectionLab.state.tokens+=n;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth);return true}catch{return false}};
  // 골드로 사는 뽑기권은 하루 10장까지
  const goldTickets=n=>{if(collectionLab.dailyTickets('gold',n,true)<n){status('골드 뽑기권은 하루 10장까지예요. 내일 다시 살 수 있어요.');return false}collectionLab.dailyTickets('gold',n);return addTokens(n)};
  const addMileage=n=>{try{collectionLab.state.mileage+=n;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth);return true}catch{return false}};
  // Stack the same artwork on the shelf, in the preview and in details.
  const pile=(art,count)=>'<span class="packPile" style="--total:'+count+'">'+
    Array.from({length:count},(_,i)=>'<span style="--i:'+i+'">'+art+'</span>').join('')+'</span>';
  const basket='<img alt="" src="art/kitchen/basket.webp">';
  const doubleGold='<span class="doubleGold">'+kitIcon('coin')+'<b>×2</b></span>';
  const STACK=[
   {id:'i-startcoin',section:'item',stack:'startcoin',currency:'gold',price:150,name:'든든한 장바구니',art:basket,detail:'다음 솔로 전투를 시작 골드 +1,000으로 시작해요. 전투에 들어갈 때 쓸지 골라요.'},
   {id:'i-revive',section:'item',stack:'revive',currency:'gold',price:500,name:'비상 냄비',art:'<img alt="" src="pot.webp">',detail:'적이 넘쳐서 지기 직전, 기본 \'한 번 더!\'를 쓴 뒤에도 한 번 더 살아나요. 앞선 적 절반을 치우고 4초 얼려요.'},
   {id:'i-charm',section:'item',stack:'charm',currency:'gold',price:250,name:'행운 부적',art:'<img alt="" src="art/kitchen/pendant.webp">',detail:'다음 솔로 전투가 끝나면 이기든 지든 뽑기권 1장을 더 받아요.'},
   {id:'i-goldx2',section:'item',stack:'goldx2',currency:'cash',price:30,name:'골드 2배권',art:doubleGold,detail:'다음 솔로 전투에서 받는 골드가 2배가 돼요.'},
   {id:'i-goldx2-3',section:'item',stack:'goldx2',qty:3,currency:'cash',price:75,name:'골드 2배권 3장',art:pile(doubleGold,3),detail:'골드 2배권 3장 묶음 · 다음 솔로 전투부터 한 판에 한 장씩 써요.'},
   {id:'i-heroxp',section:'item',grant:()=>{try{const job=document.getElementById('heroJob')?.value||'none';if(job==='none'){status('먼저 영웅 창에서 출전할 영웅을 골라 주세요.');return false}const g=heroGrowth;if(g.level()>=10){status('이미 최고 레벨이에요.');return false}g.st.xp=Math.min(540,g.st.xp+60);saveHeroProgress();status('영웅 경험치 +60! 지금 Lv.'+g.level());return true}catch{return false}},currency:'gold',price:500,name:'영웅 수련서',art:kitIcon('scroll'),detail:'지금 출전 중인 영웅의 경험치 +60(1레벨만큼). 레벨이 오르면 기술 포인트를 받아요.'},
   {id:'x-tokens10',section:'money',grant:()=>goldTickets(1),currency:'gold',price:600,name:'골드 뽑기권',art:pile(kitIcon('ticket'),2),detail:'1장에 600골드 · 하루 10장까지. 수량을 골라 한 번에 사요.'},
   {id:'x-mileage30',section:'money',grant:()=>addMileage(30),currency:'gold',price:900,name:'마일리지 30',art:pile(kitIcon('medal-purple'),3),detail:'원하는 요리몬과 바꿀 수 있는 마일리지를 골드로 사요.'},
   {id:'c-gold3k',section:'money',grant:()=>{credits.gold+=3000;return true},currency:'cash',price:60,name:'골드 꾸러미 3,000',art:kitIcon('coin'),detail:'골드 3,000을 바로 받아요.'},
   {id:'c-gold20k',section:'money',grant:()=>{credits.gold+=20000;return true},currency:'cash',price:300,name:'골드 상자 20,000',art:kitIcon('chest'),detail:'골드 20,000을 바로 받아요.',hot:true},
   {id:'c-tokens10',section:'money',grant:()=>addTokens(10),currency:'cash',price:100,name:'뽑기권 10장',art:kitIcon('ticket'),detail:'요리몬 뽑기권 10장.'},
   {id:'c-tokens30',section:'money',grant:()=>addTokens(30),currency:'cash',price:290,name:'뽑기권 30장',art:pile(kitIcon('ticket'),2),detail:'요리몬 뽑기권 30장 · 10장씩 살 때보다 10다이아 싸요. 30장 뽑기는 3장을 더 줘요.'},
   {id:'c-tokens100',section:'money',grant:()=>addTokens(100),currency:'cash',price:900,name:'뽑기권 100장',art:pile(kitIcon('ticket'),3),detail:'요리몬 뽑기권 100장 · 10장씩 살 때보다 100다이아 싸요. 100장 뽑기는 15장을 더 줘요.',hot:true},
   {id:'c-ssr',section:'money',grant:()=>{const r=window.stdFoil?.grantSSR();if(!r){status('SSR로 바꿀 요리몬이 없어요. 요리몬을 먼저 모아 주세요.');return false}status(cardUnitName(r.id)+' 카드가 SSR 등급이 됐어요!');return true},currency:'cash',price:300,name:'SSR 카드 확정권',art:kitIcon('ur-ticket'),detail:'가진 요리몬 중 1장을 SSR 등급(공격 +35%)으로 올려 줘요.'},
   {id:'b-items',section:'bundle',grant:()=>{inv.add('startcoin',5);inv.add('revive',3);inv.add('charm',3);return true},currency:'cash',price:60,name:'전투 아이템 꾸러미',art:kitIcon('chest-open'),detail:'든든한 장바구니 5 + 비상 냄비 3 + 행운 부적 3.',hot:true},
   {id:'b-starter',section:'bundle',once:true,grant:()=>{credits.gold+=5000;addTokens(2);inv.add('revive',2);return true},currency:'cash',price:99,name:'시작 꾸러미',art:kitIcon('gift'),detail:'계정당 1회 · 골드 5,000 + 뽑기권 2장 + 비상 냄비 2개'}
  ];
  if(inv)items.push(...STACK);
  // 다이아 판매소(충전): 출시 때 실제 결제에 연결할 자리. 베타에서는 결제 없이 바로 지급(대표 승인 전 실결제 금지)
  const CHARGE=[[60,0,1200],[330,30,5900],[700,80,12000],[1500,250,25000],[4000,900,59000]];
  const charges=CHARGE.map(([n,bonus,won],i)=>({id:'d-'+n,section:'charge',charge:true,bonus,base:n,dia:n+bonus,won,name:'다이아 '+n.toLocaleString('ko-KR')+(bonus?' +'+bonus:''),art:pile(kitIcon('diamond'),i+1),category:'money',hot:i===3,
    detail:'다이아 '+(n+bonus).toLocaleString('ko-KR')+'개'+(bonus?' ('+n+'+'+bonus+')':'')+' · ₩'+won.toLocaleString('ko-KR')}));
  // 실결제(원화) 상품은 결제가 연결되기 전까지 '판매 안 함'으로 막는다(출시 요건 R03). 연결되면 window.NYAM_BILLING_READY=true.
  const billingReady=()=>window.NYAM_BILLING_READY===true;
  const charge=item=>{credits.cash+=item.dia;renderShop();status('다이아 '+item.dia.toLocaleString('ko-KR')+'개 충전 완료!')};
  const chargeBuy=async item=>{if(!billingReady()||!window.nyamTill)return;const bill=await nyamTill.pay(item.id,'다이아 '+item.dia.toLocaleString('ko-KR')+'개',item.won);if(!bill)return;charge(item);nyamTill.finish(bill.token)};
  window.nyamCharge=id=>{const item=charges.find(c=>c.id===id);if(!item)return true;charge(item);return true};
  // ── 2026-12-13 대표 지시: 실제 판매 상품 — 맵 스킨 10종 · 데미지 스킨 6종 · 신화 세트(원화 제작 중)
  const RT=window.restTheme;
  const MAP_PRICE={champagne:400,paris:450,gastro:450,tuscany:400,ivory:550,monte:800,market:400,stall:550,dessert:450,street:600};
  const MAP_NAME={champagne:'샴페인 파티 홀',paris:'파리의 밤 비스트로',gastro:'미슐랭 스타 키친',tuscany:'토스카나 노을 정원',ivory:'아이보리 로열 살롱',monte:'몬테카를로 골드 살롱',market:'새벽 활어 시장',stall:'불야성 포장마차 거리',dessert:'달콤 마카롱 궁전',street:'네온 야시장'};
  if(RT)for(const t of RT.list()){
    if(t.id==='house')continue;
    const art='<img class="arenaPrint" alt="" src="art/mapskin/'+t.id+'.webp">';
    items.push({id:'map-'+t.id,themeId:t.id,group:'restMap',category:'theme',kind:'map',currency:'cash',price:MAP_PRICE[t.id]||700,name:MAP_NAME[t.id]||t.name+' 전장',art,
      detail:t.description+' · 장착 중에는 모든 장에 이 전장이 나와요. 해제하면 지역 지도로 돌아가요. 적 이동 경로와 능력치는 그대로예요.'});
    if(owned.has('map-'+t.id))RT.own(t.id);
    if(RT.owns(t.id)){owned.add('map-'+t.id);if(RT.current()===t.id)equipped.restMap='map-'+t.id}
  }
  // Shop and theme panel share the same purchased map, including after reload.
  function syncArena(){
   if(!RT)return;
   const id=RT.current();
   equipped.restMap=id==='house'?'':'map-'+id;
   if(equipped.restMap)owned.add(equipped.restMap);
   document.body.dataset.restMapSkin=equipped.restMap;
   persist();
  }
  if(RT){
   const saved=items.find(x=>x.themeId&&x.id===equipped.restMap&&owned.has(x.id));
   if(RT.current()==='house'&&saved)RT.apply(saved.themeId);
   syncArena();
   window.addEventListener('nyam-theme-worn',()=>{syncArena();if(el('store').open)renderShop()});
  }
  const DMG=[['market','대박 세일 가격표',300,'노란 가격표에 찍히는 피해 숫자'],['stall','화르륵 불맛',400,'주황 불꽃이 피어오르는 숫자'],['gold','미슐랭 골드',600,'금박 테두리의 고급 숫자'],
    ['choco','사르르 초콜릿',400,'달콤한 초콜릿 글씨'],['frost','꽁꽁 얼음 결정',500,'얼음 결정처럼 반짝이는 숫자'],['ink','명필 붓글씨',500,'붓으로 찍은 먹물 숫자']];
  for(const [id,name,price,desc] of DMG)items.push({id:'dmg-'+id,group:'dmg',category:'skill',kind:'dmg',currency:'cash',price,name,
    art:'<span class="stdDmgArt" data-skin="'+id+'" aria-hidden="true"><img class="impactPrint" src="gem23/'+id+'.webp" alt=""><i class="emph">3,950</i></span>',
    detail:desc+' · 내가 주는 피해 숫자의 모양만 바뀌고 피해량은 그대로예요.'});
  const afterOwn=item=>{if(item.themeId)RT?.own(item.themeId)};
  new MutationObserver(()=>{
    const v=document.body.dataset.restMapSkin||'',item=items.find(i=>i.id===v);
    if(!RT)return;
    if((v||'map-house')==='map-'+RT.current()&&document.body.dataset.restMap===RT.current())return;
    if(!v){if(!equipped.restMap)RT.apply('house');else RT.restore();return}
    if(item&&equipped.restMap===v&&RT.owns(item.themeId))RT.apply(item.themeId);else if(item)RT.preview(item.themeId);
  }).observe(document.body,{attributes:true,attributeFilter:['data-rest-map-skin']});
  let tab='gold',pending=null,preview=null;
  function endPreview(){if(!preview)return;document.body.dataset[preview.group+'Skin']=equipped[preview.group]||'';preview=null;}
  function tryPreview(item){endPreview();preview=item;document.body.dataset[item.group+'Skin']=item.id;status(item.name+' 무료 미리 착용 · 구매하지 않아도 확인할 수 있어요.');renderShop();}
  const money=(value,key)=>value.toLocaleString('ko-KR')+' '+currencyName[key];
  function status(message){el('shopStatus').textContent=message}
  // A wish is only a preference. No currency, inventory, or receipt is restored from it.
  const wishKey='nyamnyam.play.shop.wishes.v1';
  const categoryNames={all:'전체 검색',featured:'추천',owned:'보유 외형',theme:'테마·맵·카드',tool:'조리 도구',
    hero:'캐릭터·영웅',skill:'스킬·연출',accessory:'날개·탈것·펫',utility:'소모품·편의',bundle:'패키지',
    money:'재화',free:'무료 보상',gift:'선물'};
  const guideGroups={diamonds:'money',starter:'bundle',growth:'free',honey:'utility',pass:'utility',
    unitSkin:'hero',mapSkin:'theme',damageSkin:'skill',basketSkin:'theme',rankSkin:'skill',mythic:'hero',
    adfree:'utility',speed:'utility',preset:'utility',vip:'utility',gift:'gift',event:'bundle'};
  for(const i of items)i.category=i.category||(i.group==='tool'?'tool':'theme');
  function guideItems(){
    const guide=collectionLab.catalog.map(p=>({
      id:'guide-'+p.id,name:p.name,category:guideGroups[p.id]||'bundle',
      detail:p.id==='speed'?((typeof speedOwned==='function'&&speedOwned())?'3배속 영구 · 보유 중':'1·2배속 무료 · 3배속 영구 7,900원'):
        p.desc,
      action:p.id==='speed'?'homePaid':null
    }));
    return [
      {id:'freeTokens',art:pile(kitIcon('ticket'),2),name:'뽑기권 10장',detail:collectionLab.state.usedFree?'이미 받은 보상이에요.':'무료 1회 · 우편함에서 받아요.',
        category:'free',action:collectionLab.state.usedFree?null:'homePaid'},
      {id:'mythic-curry',name:'신화 세트 · 카레드래곤',category:'hero',soon:true,
        detail:'카레드래곤·카레와이번·카레드레이크 신화 스킨 3종 + 전용 레시피 지급 + 용염 데미지 스킨.'},
      ...guide.filter(g=>!['guide-mapSkin','guide-damageSkin','guide-mythic','guide-starter'].includes(g.id)),
      {id:'accessories',name:'날개·탈것·펫',category:'accessory',detail:'현재 판매하지 않아요.'}
    ];
  }
  const filters=document.createElement('div');
  filters.id='shopFilters';
  filters.innerHTML='<input id="shopSearch" type="search" maxlength="48" placeholder="상품 검색" aria-label="상품 검색">'+
    '<select id="shopCategory" aria-label="상품 분류"></select><button type="button" id="shopWishes" aria-label="찜한 상품만 보기"></button>';
  el('wearing').before(filters);
  const search=el('shopSearch'),category=el('shopCategory'),wishesButton=el('shopWishes');
  for(const [key,name] of Object.entries(categoryNames))category.add(new Option(name,key));
  const wishes=new Set();
  let wishesOnly=false;
  const known=new Set([...items,...guideItems()].map(i=>i.id));
  try{
    const saved=JSON.parse(localStorage.getItem(wishKey));
    if(Array.isArray(saved))for(const id of saved)if(known.has(id))wishes.add(id);
  }catch{}
  const browsing=()=>category.value!=='all'||!!search.value.trim()||wishesOnly;
  function filter(){if(pending)return;endPreview();renderShop();status('골드 또는 다이아 탭을 누르면 검색 조건이 초기화돼요.')}
  search.oninput=category.onchange=filter;
  wishesButton.onclick=()=>{if(pending)return;wishesOnly=!wishesOnly;filter()};
  const detail=document.createElement('dialog');
  detail.id='shopDetail';detail.setAttribute('aria-labelledby','shopDetailName');
  document.body.append(detail);
  // 왜 사면 좋은지 한 줄(카드·쇼룸·상세 공통)
  const WHY={'i-startcoin':'시작 골드 +1,000 → 첫 요리가 빨라져요','i-revive':'지기 직전 한 번 더 살아나요','i-charm':'이기든 지든 뽑기권 +1장','i-goldx2':'이번 판 골드 2배','i-goldx2-3':'3판 동안 골드 2배','i-heroxp':'영웅 경험치 +60','x-tokens10':'하루 10장까지 · 1장 600골드','c-tokens10':'요리몬 10마리 뽑기','c-tokens100':'요리몬 100마리 뽑기 · 가장 저렴','x-mileage30':'원하는 요리몬으로 교환','c-gold3k':'골드 3,000 즉시 지급','c-gold20k':'골드 20,000','c-tokens30':'요리몬 30마리 뽑기','c-ssr':'UR 카드 1장 확정','b-items':'아이템 11개','b-starter':'1회 한정 · 골드 5,000 + 뽑기권 2장 + 부활 2','skin-pixel':'요리몬이 픽셀 그림체로 변신','freeTokens':'우편함에서 1회 수령'};
  function whyOf(item){if(item.group==="finish")return item.tag+" · 전투 연출 전용";if(item.unit)return yoriSkin.missing(item.unit)?'아직 없는 요리몬이에요 · 얻으면 바로 입혀져요':(yoriSkin.gods[item.unit]||yoriSkin.list[item.unit]).story;if(WHY[item.id])return WHY[item.id];if(item.charge)return '다이아 '+item.dia.toLocaleString('ko-KR')+'개';if(item.kind==='map'||item.group==='field')return '전장 분위기가 통째로 바뀌어요';if(item.kind==='dmg')return '타격 숫자가 화려해져요';if(item.group==='tool')return '조리 버튼에 내 도구가 떠요';if(item.group==='cards')return '재료 카드가 빛나요';return ''}
  const poolButton=()=>{const b=document.createElement('button'),left=nyamSysUI.poolLeft();b.type='button';b.className='sysPoolGo srPool';b.innerHTML='<img src="art/kitchen/cards.webp" alt=""><span><b>나오는 요리몬</b><small>'+(left?'못 가진 '+left+'종':'모두 모음')+'</small></span>';b.onclick=()=>nyamSysUI.pool();return b};
  function openDetails(item){
    detail.replaceChildren();
    const title=document.createElement('h2'),description=document.createElement('p'),policy=document.createElement('p');
    title.id='shopDetailName';title.textContent=item.name;
    description.textContent=item.detail;
    policy.textContent=item.group&&!item.unit?'같은 종류는 하나만 장착해요.':'';
    const payment=document.createElement('small');
    payment.textContent=unavailable(item)?priceLabel(item):item.currency?'게임 재화만 써요. 결제·환불은 없어요.':'';
    detail.classList.add('stdNice');
    const big=document.createElement('div');big.className='sdArt';big.innerHTML=item.art||(typeof guideArt==='function'?guideArt(item.id):'');if(item.unit)yoriSkin.stages(big,item.unit);
    const why=document.createElement('div');why.className='sdWhy';why.textContent=whyOf(item);
    detail.append(big,title);if(why.textContent)detail.append(why);detail.append(description);if(/tokens/i.test(item.id)&&window.nyamSysUI?.pool)detail.append(poolButton());if(policy.textContent)detail.append(policy);detail.append(payment);
    if(item.id==='guide-damageSkin'){
      const panel=document.createElement('div');
      panel.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:8px 0';
      const styles=[['','기본','',''],['mint','청옥','#b6ffe3','#12372f'],['ruby','루비','#ffe5eb','#67112b'],['gold','샴페인','#ffef9e','#513212']];
      const demoStyle=document.getElementById('nyamDamagePreview')||document.createElement('style');
      demoStyle.id='nyamDamagePreview';
      demoStyle.textContent=styles.slice(1).map(([id,name,color,edge])=>'body[data-damage-style="'+id+'"] #field .hitLoss{color:'+color+'!important;-webkit-text-stroke:2px '+edge+'!important;paint-order:stroke fill;text-shadow:0 2px 1px '+edge+'!important}').join('');
      if(!demoStyle.isConnected)document.head.append(demoStyle);
      const refresh=()=>{for(const b of panel.children)b.setAttribute('aria-pressed',String(b.value===(document.body.dataset.damageStyle||'')));
        const current=styles.find(x=>x[0]===(document.body.dataset.damageStyle||''))||styles[0];
        policy.textContent=current[1]+' 장착 중 · 이번 실행만 무료 체험 · 피해량은 그대로예요.'};
      for(const [id,name,color,edge] of styles){
        const b=document.createElement('button');b.type='button';b.value=id;b.style.minHeight='44px';b.textContent=name;
        if(id){const sample=document.createElement('b');sample.textContent=' 128';sample.style.cssText='color:'+color+';background:'+edge+';padding:2px 5px;border-radius:4px;margin-left:4px';b.append(sample)}
        b.onclick=()=>{if(!detail.open||!el('store').open||pending)return;document.body.dataset.damageStyle=id;refresh()};panel.append(b)
      }
      refresh();detail.append(panel);
    }
    if(item.action){
      const go=document.createElement('button');
      go.textContent=item.id==='guide-speed'?((typeof speedOwned==='function'&&speedOwned())?'보유 중':'3배속 구매'):item.action==='homePaid'?'우편함 열기':'뽑기로 이동';
      if(item.id==='guide-speed'&&typeof speedOwned==='function'&&speedOwned())go.disabled=true;
      else if(item.id==='guide-speed'&&!billingReady()){go.textContent='3배속 영구 구매 · 판매 안 함';go.disabled=true}
      go.onclick=()=>{
        if(!go.isConnected||!detail.open||!el('store').open)return;
        if(item.id==='guide-speed'&&!billingReady())return;
        if(item.id==='guide-speed'&&typeof buySpeed3==='function'){detail.close();endPreview();nyamOffers.sheet('speed');return}
        if(el('homeScreen').hidden||el('playMenu').hidden){description.textContent='로비 입장 후 이용해 주세요.';return}
        detail.close();endPreview();el('store').close();el(item.action).click();
      };
      detail.append(go);
    }
    if(unavailable(item)){const stop=document.createElement('button');stop.disabled=true;stop.textContent=priceLabel(item);detail.append(stop)}
    const back=document.createElement('button');back.textContent='닫기';back.onclick=()=>detail.close();
    detail.append(back);detail.showModal();
  }
  function toolsFor(item){
    const row=document.createElement('div'),wish=document.createElement('button'),info=document.createElement('button');
    row.className='shopItemTools';wish.className='shopWish';info.className='shopDetails';
    function paintWish(){
      const liked=wishes.has(item.id);
      wish.textContent=liked?'찜 해제':'찜';
      wish.setAttribute('aria-pressed',String(liked));
      wish.setAttribute('aria-label',item.name+' '+wish.textContent);
    }
    paintWish();
    wish.onclick=()=>{
      if(!wish.isConnected||pending||!el('store').open)return;
      if(wishes.has(item.id))wishes.delete(item.id);else wishes.add(item.id);
      try{localStorage.setItem(wishKey,JSON.stringify([...wishes]));status('찜 목록을 이 기기에 저장했어요.')}
      catch{status('기기 저장 제한으로 이번 실행에만 찜 목록이 유지돼요.')}
      if(wishesOnly){endPreview();renderShop();wishesButton.focus()}
      else{paintWish();wishesButton.textContent='찜 '+wishes.size}
    };
    info.textContent='상세';info.setAttribute('aria-label',item.name+' 상세');
    info.onclick=()=>{if(info.isConnected&&el('store').open&&!pending)openDetails(item)};
    row.append(info,wish);return row;
  }
  function renderShop(){
    for(const key of ['gold','cash']){
      el(key+'Tab').setAttribute('aria-pressed',String(key===tab && !browsing()));
      el(key+'Balance').textContent=money(credits[key],key);
    }
    el('topUp').textContent='체험 '+money(500,tab)+' 받기';
    const worn=items.filter(x=>equipped[x.group]===x.id).map(x=>x.name);
    el('wearing').textContent='현재 장착 · '+(worn.join(' / ')||'기본 외형');
    const shelf=el('shelf');shelf.replaceChildren();
    const query=search.value.trim().toLocaleLowerCase();
    const matches=[...items,...guideItems()].filter(listed).filter(item=>{
      if(!browsing())return item.currency===tab;
      if(wishesOnly&&!wishes.has(item.id))return false;
      if(category.value==='owned'&&!owned.has(item.id))return false;
      if(category.value==='featured'&&!['pan','honey','garden','freeTokens','guide-speed'].includes(item.id))return false;
      if(!['all','owned','featured'].includes(category.value)&&category.value!==item.category)return false;
      return [item.name,item.detail,categoryNames[item.category]].join(' ').toLocaleLowerCase().includes(query);
    });
    wishesButton.setAttribute('aria-pressed',String(wishesOnly));
    wishesButton.textContent='찜 '+wishes.size;
    if(!matches.length){
      const empty=document.createElement('p');
      empty.className='shopEmpty';
      empty.textContent=wishesOnly&&!wishes.size?'상품의 찜 버튼으로 관심 목록을 만들어요.':'조건에 맞는 상품이 없어요.';
      shelf.append(empty);
    }
    for(const item of matches){
      const currency=item.currency;
      if(!currency){
        const card=document.createElement('article');
        card.className='shopGuide';
        const name=document.createElement('b'),text=document.createElement('small');
        name.textContent=item.name;
        text.textContent=item.detail;
        card.append(name,text,toolsFor(item));
        shelf.append(card);
        continue;
      }
      const active=equipped[item.group]===item.id,have=owned.has(item.id),trying=preview?.id===item.id;
      const card=document.createElement('article');
      card.innerHTML='<div class="productArt">'+item.art+'</div><b>'+item.name+'</b><small>'+item.detail+'</small><span>'+(active?'장착 중':have?'보유 · 미장착':'미리보기 · '+money(item.price,currency))+'</span>';
      const b=document.createElement('button');
      b.textContent=active?'장착 해제':have?'장착':credits[currency]<item.price?money(item.price-credits[currency],currency)+' 부족':'체험 구매';
      b.setAttribute('aria-label',item.name+' '+b.textContent);
      b.onclick=()=>{
        if(!b.isConnected||!el('store').open||pending||!items.includes(item))return;
        endPreview();
        if(owned.has(item.id)){
          if(item.group==='finish')wardrobe.cancel();
      const remove=equipped[item.group]===item.id;
          equipped[item.group]=remove?'':item.id;if(item.group==='tool')syncTool(equipped.tool);
          document.body.dataset[item.group+'Skin']=equipped[item.group];
          status(item.name+(remove?' 장착을 해제했어요.':' 장착 완료. 전투에 바로 반영됩니다.'));
          renderShop();return;
        }
        if(credits[currency]<item.price){
          tab=currency;renderShop();
          status(money(item.price-credits[currency],currency)+' 부족합니다. 무료 체험 잔액을 받아 주세요.');
          el('topUp').focus();return;
        }
        pending={item};
        const request=pending;
        el('confirmName').textContent=item.name;
        el('confirmCost').textContent=money(item.price,currency)+' 사용 · 구매 후 '+money(credits[currency]-item.price,currency);
        const purchase=wear=>{
          if(!el('store').open||!el('buySheet').open||pending!==request||owned.has(item.id)||!items.includes(item)||credits[currency]<item.price)return;
          credits[currency]-=item.price;owned.add(item.id);afterOwn(item);pending=null;
      if(item.group==='finish'&&(wear||wardrobe.queued(item.id)))wardrobe.cancel();
          if(wear&&item.group==='tool')syncTool(item.id);
      else if(wear){equipped[item.group]=item.id;document.body.dataset[item.group+'Skin']=item.id}
          el('buySheet').close();renderShop();celebrate(item,wear);status(item.name+(wear?' 구매와 장착을 완료했어요.':' 구매 완료. 장착을 눌러 적용하세요.'));
        };
        el('confirmBuy').onclick=()=>purchase(false);
        el('confirmEquip').onclick=()=>purchase(true);
        confirmUsage(item);el('buySheet').showModal();
      };
      const trial=document.createElement('button');trial.type='button';trial.textContent=trying?'미리 착용 종료':'무료 미리 착용';trial.setAttribute('aria-pressed',String(trying));trial.onclick=()=>{if(pending||!trial.isConnected||!el('store').open)return;if(trying){endPreview();renderShop();status('기존 외형으로 복원했어요.')}else tryPreview(item)};const demoButton=document.createElement('button');demoButton.type='button';demoButton.textContent='전투 외형 보기';demoButton.onclick=()=>{if(!pending&&demoButton.isConnected&&el('store').open)showDemo(item)};card.append(toolsFor(item),trial,demoButton,b);shelf.append(card);
    }
  }
  // Isolated animated preview: no live match, reward, currency or save mutation.
  const demo=document.createElement('dialog');demo.id='shopDemo';demo.setAttribute('aria-label','외형 전투 미리보기');
  Object.assign(demo.style,{width:'min(92vw,680px)',maxHeight:'90dvh',padding:'12px',borderRadius:'14px'});
  document.body.append(demo);
  function showDemo(item){
    demo.replaceChildren();
    const title=document.createElement('h2');title.textContent=item.name+' · 전투 미리보기';
    const scene=document.createElement('div');
    Object.assign(scene.style,{position:'relative',height:'clamp(120px,43dvh,260px)',overflow:'hidden',borderRadius:'12px',background:'url('+(item.id==='garden'?'field-edge.webp':'field-orchard.webp')+') center/cover'});
    const art=document.createElement('div');art.innerHTML=item.art;
    Object.assign(art.style,{position:'absolute',left:'38%',top:'22%',width:'24%',height:'55%',display:'grid',placeItems:'center'});
    for(const img of art.querySelectorAll('img'))Object.assign(img.style,{width:'100%',height:'100%',objectFit:'contain'});
    scene.append(art);
    let unitPlay=null;if(item.unit){for(const [k,v] of Object.entries({left:'0',top:'0',width:'100%',height:'100%',display:'block'}))art.style.setProperty(k,v,'important');unitPlay=yoriSkin.demo(art,item.unit)}
    const note=document.createElement('p');note.textContent=item.unit?item.detail:item.detail+' · 외형만 변경되며 능력치는 그대로입니다.';
    const play=document.createElement('button');play.textContent='연출 재생';
    play.onclick=()=>{if(unitPlay){unitPlay();return}if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;art.animate?.([{transform:'scale(1)'},{transform:'scale(1.18)',filter:'drop-shadow(0 0 14px gold)'},{transform:'scale(1)'}],{duration:650});};
    if(unavailable(item)){const stop=document.createElement('button');stop.disabled=true;stop.textContent=priceLabel(item);detail.append(stop)}
    const back=document.createElement('button');back.textContent='상점으로 돌아가기';back.onclick=()=>demo.close();
    demo.append(title,scene,note,play,back);demo.showModal();
  }
  const cancelPurchase=()=>{pending=null;if(el('buySheet').open)el('buySheet').close()};
  el('buySheet').onclose=()=>{if(!el('buySheet').open)pending=null};
  el('buySheet').addEventListener('cancel',()=>{pending=null});
  el('cancelBuy').onclick=cancelPurchase;
  el('store').addEventListener('close',()=>{if(!el('store').open){endPreview();cancelPurchase();if(detail.open)detail.close();if(demo.open)demo.close()}});
  el('shopOpen').onclick=()=>{if(el('store').open)return;cancelPurchase();section='featured';renderShop();status('골드는 전투·미션으로 모아요 · 소모품은 전투에 들어갈 때 골라 써요.');el('store').showModal()};
  for(const key of ['gold','cash'])el(key+'Tab').onclick=()=>{if(pending)return;endPreview();search.value='';category.value='all';wishesOnly=false;tab=key;renderShop();status('같은 종류의 외형은 하나만 장착됩니다.')};
  el('topUp').onclick=()=>{if(!el('store').open||pending)return;credits[tab]+=500;renderShop();status(money(500,tab)+' 무료 지급 완료.')};

  // ── 2026-12-13 대표 지시: 메이저 게임 교과서형 상점 (좌측 탭 + 상품 카드 + 가격 버튼 + 상세 팝업)
  // 기존 데이터·체험 구매 흐름은 그대로 쓰고 화면 구성만 바꾼다. 검색창·드롭다운·찜은 상세 팝업 안으로.
  const SECTIONS=[['featured','추천'],['draw','뽑기'],['bundle','패키지'],['utility','소비·편의'],['skin','스킨'],['money','재화'],['free','무료']];
  const HOT=['ys-t8sweet','ys-t8spicy','ys-t8bitter','ys-t8salty','ys-104','ys-103','ys-106','i-startcoin','i-revive','i-charm','x-tokens10','i-heroxp','t-roaster','t-spice','freeTokens','b-starter','skin-pixel','d-1500','c-gold20k','c-ssr','map-monte','dmg-gold','b-items','c-tokens30','map-stall','mythic-curry'];
  let section='featured',skinKind='all',pendingChips=null,side='gold';// side: 골드 상점(무료 재화) / 다이아 상점(유료 재화)
  const sideOf=item=>item.currency?item.currency:(['free','gift'].includes(item.category)?'gold':'cash');
  const store=el('store');store.classList.add('stdShop');
  const head=store.querySelector('.sheetHead');head.querySelector('h2').textContent='상점';
  const closeBtn=head.querySelector('form button');if(closeBtn){closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','상점 닫기')}
  const wallet=document.createElement('div');wallet.className='stdWallet';
  for(const key of ['gold','cash']){const w=document.createElement('button');w.type='button';w.className='stdCoin';w.dataset.currency=key;w.setAttribute('aria-label','보유 '+currencyName[key]+' · 충전');w.onclick=()=>{if(pending)return;if(key==='cash'||!window.BETA_UNLIMITED){section='money';renderShop();el('shelf').scrollTop=0;return}credits[key]+=500;renderShop();status(money(500,key)+' 무료 지급 완료.')};wallet.append(w)}
  head.querySelector('h2').after(wallet);
  const findBtn=document.createElement('button');findBtn.type='button';findBtn.className='stdFind';findBtn.innerHTML=(window.nyamIcon?nyamIcon('info'):'')+'<span>검색</span>';findBtn.setAttribute('aria-label','상품 검색 열기');
  findBtn.onclick=()=>{if(pending)return;filters.hidden=!filters.hidden;if(!filters.hidden)search.focus();else{search.value='';category.value='all';wishesOnly=false;renderShop()}};
  wallet.after(findBtn);
  const bagBtn=document.createElement('button');
  bagBtn.id='shopBag';bagBtn.type='button';bagBtn.textContent='가방';bagBtn.className='openBag';wallet.after(bagBtn);
  const passBtn=document.createElement('button');
  passBtn.type='button';passBtn.dataset.section='pass';passBtn.textContent='패스';
  passBtn.onclick=()=>{if(!pending){endPreview();window.openPass()}};
  bagBtn.after(passBtn);
  bagBtn.onclick=()=>{
   if(pending)return;
   const d=document.createElement('dialog');d.className='inventory';d.setAttribute('aria-label','가방');
   d.innerHTML='<header></header><section></section>';
   const header=d.firstChild,grid=d.lastChild;
   function draw(key){
    for(const b of header.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===key));
    grid.replaceChildren();
    function entry(type,label,art,action,qty){
     if(key?type!==key:!action)return;
     const cell=document.createElement(action?'button':'div');cell.className='bagCell';
     if(action){cell.type='button';cell.onclick=action}
     const [name,status]=label.split(' · ');
     const preview=document.createElement('span');preview.className='bagPreview';preview.innerHTML=art||'';
     const title=document.createElement('strong');title.textContent=name;
     const note=document.createElement('small');note.textContent=status||(type==='equip'?'스킨':'영구 보유');
     cell.dataset.active=String(status==='장착 중'||status==='자동 켜짐');
     cell.append(preview,title,note);
     if(cell.dataset.active==='true')cell.style.order=-1;
     if(action)cell.setAttribute('aria-label',label);
     if(type==='card')preview.classList.add('mini');
     if(qty){const cnt=document.createElement('b');cnt.textContent='×'+qty;cell.append(cnt)}
     grid.append(cell);
    }
    for(const i of items){
     if(i.stack&&!i.qty&&inv.get(i.stack))entry('once',i.name+' · 자동 '+(inv.auto(i.stack)?'켜짐':'꺼짐'),i.art,()=>{inv.setAuto(i.stack,!inv.auto(i.stack));draw(key)},inv.get(i.stack));
     if(i.group&&owned.has(i.id))entry('equip',i.name+(equipped[i.group]===i.id?' · 장착 중':' · 장착'),i.art,()=>{buyOrEquip(i);draw(key)});
    }
    if(typeof heroGrowth!=='undefined'&&el('heroJob')?.value!=='none'){
     for(const [k,v] of Object.entries(heroGrowth.st.invest))if(v)entry('permanent',({power:'공격',skill:'기술',cooldown:'재사용'})[k]+' +'+v,kitIcon('chefhat'));
    }
    const st=collectionLab.state;
    if(document.querySelector('.lobProfile[data-patron]'))entry('permanent','첫 단골 칭호',kitIcon('medal-purple'));
    if(st.owned.growth)entry('permanent','성장 기념 배지',kitIcon('medal-purple'));
    if(typeof speedOwned==='function'&&speedOwned())entry('permanent','전투 3배속',guideArt('guide-speed'));
    for(const r of collectionLab.list)if(st.cards[r.id])entry('card',cardUnitName(r.id,st.attendance?.cards?.[r.id]?.grade)+' · Lv.'+(st.levels[r.id]||0),key==='card'&&(window.art53?.preview(r.id,6)||kitIcon('cards')),null,st.cards[r.id]);
    if(!grid.children.length)grid.innerHTML='<p class="bagEmpty">이 분류에 보유한 아이템이 없어요.</p>';
    grid.scrollTop=0;
   }
   for(const [key,label] of [['','사용'],['equip','스킨'],['once','소모품'],['hero','영웅'],['card','카드'],['permanent','영구'],['close','닫기']]){
    const b=document.createElement('button');b.textContent=label;b.type='button';const mark={equip:'art/ui2/eq_helmet.webp',card:'art/kitchen/cards.webp',permanent:'art/ui2/ic_star.webp'}[key];if(mark){const m=new Image();m.src=mark;m.alt='';m.className='bagTabIcon';b.prepend(m)}
    if(key!=='close'){b.dataset.filter=key;b.style.setProperty('color','#462d21','important')}
    b.onclick=()=>key==='close'?d.close():draw(key);header.append(b);
   }
   draw('');if(grid.querySelector('.bagEmpty'))draw('permanent');d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  };
  for(const n of [store.querySelector(':scope>small'),store.querySelector('.balances'),store.querySelector('.shopTabs'),el('wearing'),filters,el('topUp')])if(n)n.hidden=true;
  const body=document.createElement('div');body.className='stdBody';
  const nav=document.createElement('nav');nav.className='stdTabs';nav.setAttribute('aria-label','상점 분류');
  function switchSection(key){
    if(pending)return;
    endPreview();
    if(key!==section||!filters.hidden){
      skinKind='all';
      filters.hidden=true;search.value='';category.value='all';wishesOnly=false;
    }
    section=key;renderShop();el('shelf').scrollTop=0;
  }
  const tabArt={featured:'ui2/ic_star',draw:'ui/icon-ticket',bundle:'ui/icon-chest',utility:'ui2/ic_bag',skin:'ui2/eq_helmet',money:'ui/icon-diamond',free:'ui/icon-gift'};
  for(const [key,name] of SECTIONS){
    const b=document.createElement('button');b.type='button';b.dataset.section=key;
    const icon=new Image();icon.alt='';icon.src='art/'+tabArt[key]+'.webp';
    b.append(icon,name);
    b.onclick=()=>switchSection(key);nav.append(b);
  }
  window.openPackShop=()=>{
    if(pending)return;
    if(!store.open)el('shopOpen').click();
    switchSection('draw');
  };
  el('shelf').before(body);body.append(nav,el('shelf'));
  const sides=document.createElement('div');sides.className='stdSides';sides.setAttribute('role','group');sides.setAttribute('aria-label','상점 종류');
  for(const [k,n,sub] of [['gold','골드 상점',''],['cash','다이아 상점','']]){const b=document.createElement('button');b.type='button';b.dataset.side=k;b.innerHTML='<b>'+n+'</b>';b.onclick=()=>{if(pending)return;endPreview();side=k;section='featured';renderShop();el('shelf').scrollTop=0};sides.append(b)}
  body.before(sides);sides.hidden=true;
  head.after(filters);
  store.addEventListener('close',()=>{if(!store.open){window.packShelfView?.detach();filters.hidden=true;search.value='';category.value='all';wishesOnly=false}});
  el('shopStatus').classList.add('stdNote');
  function sectionOf(item){
    if(item.section)return {charge:'money',item:'utility'}[item.section]||item.section;
    if(item.currency)return 'skin';
    if(['guide-honey','guide-pass'].includes(item.id))return 'pass';
    const c=item.category;
    if(c==='free'||c==='gift')return 'free';
    if(c==='money')return 'money';
    if(c==='bundle')return 'bundle';
    if(c==='utility')return 'utility';
    return 'skin';
  }
  const unavailable=i=>i.pair?!i.missing().length:i.id==='guide-speed'?speedOwned():i.charge?!billingReady():!i.currency&&!i.action;
  const usage=i=>i.pair||i.group||/Skin$|accessories|mythic/.test(i.id)?'equip':
    /^(i-heroxp|c-ssr|guide-(growth|speed|preset|vip|adfree))$/.test(i.id)?'permanent':'once';
  const bundles={
   'b-items':[['i-startcoin',5],['i-revive',3],['i-charm',3]],
   'b-starter':[['gold',5000],['x-tokens10',2],['i-revive',2]]
  };
  const find=id=>items.find(x=>x.id===id);
  // Only the missing cosmetics are sold. The pair discount never applies to a duplicate.
  for(const [map,impact,name] of [
   ['market','market','시장 한 바퀴'],['stall','stall','불꽃 포장마차'],
   ['dessert','choco','초콜릿 공방'],['monte','gold','황금 만찬']
  ]){
   const pair=[find('map-'+map),find('dmg-'+impact)];
   if(!pair.every(Boolean))continue;
   const missing=()=>pair.filter(p=>!owned.has(p.id));
   items.push({id:'b-scene-'+map,section:'bundle',name,currency:'cash',pair,missing,
    get price(){const left=missing();return left.length===2?(pair[0].price+pair[1].price)*.85:left[0]?.price||0},
    get detail(){return missing().length===2?'맵과 피해 효과를 함께 사면 15% 할인':missing().length?'미보유 1종만 낱개 가격으로 구매':'두 가지 모두 보유 중'},
    art:'<span class="sceneKit">'+pair[0].art+'<img alt="" src="gem23/'+impact+'.webp"></span>',
    grant(){const left=missing();if(!left.length)return false;for(const part of left){owned.add(part.id);afterOwn(part)}return true}
   });
  }
  // Repeatable packages use only existing inventory and draw currencies.
  if(inv)for(const [id,name,price,contents] of [
   ['picnic','소풍 도시락',350,[['i-startcoin',1],['i-charm',1]]],
   ['rescue','원정 준비',1000,[['i-revive',2],['i-startcoin',1]]],
   ['album','수집가의 봉투',1350,[['x-tokens10',1],['x-mileage30',1]]],
   ['festival','축제 초대장',2100,[['x-tokens10',3],['i-charm',2]]]
  ]){
   const parts=contents.map(([key,n])=>[find(key),n]);
   const item={id:'b-'+id,section:'bundle',currency:'gold',price,name,
    art:'<span class="marketKit">'+parts.map(([part])=>part.art).join('')+'</span>',
    detail:parts.map(([part,n])=>part.id==='x-tokens10'?'뽑기권 '+n+'장':part.name+(n>1?' ×'+n:'')).join(' · '),
    grant(){
     for(const [part,n] of parts){
      if(part.stack)inv.add(part.stack,n);
      else if(!(part.id==='x-tokens10'?goldTickets(n):addMileage(30*n)))return false;
     }
     return true;
    }};
   bundles[item.id]=contents;items.push(item);
  }
  // Keep the same illustration on the shelf, confirmation and detail views.
  ['items','starter','picnic','rescue','album','festival'].forEach((id,i)=>{
   const item=find('b-'+id);
   if(item)item.art='<img class="bundleArt" src="art/bundles/'+i+'.webp" alt="">';
  });
  function parts(i){
   if(i.pair)return i.pair.map(p=>[p.name+(owned.has(p.id)?' · 보유':''),p.kind==='map'?p.art:'<img src="gem23/'+p.id.slice(4)+'.webp" alt="">']);
   if(bundles[i.id])return bundles[i.id].map(([id,n])=>id==='gold'?['골드 '+n,kitIcon('coin')]:
    [id==='x-tokens10'?'뽑기권 '+n+'장':find(id).name+(n>1?' ×'+n:''),pile(find(id).art,n)]);
   if(i.charge)return [['다이아 '+i.base+(i.bonus?'+'+i.bonus:''),i.art]];
   if(i.id==='guide-growth')return [['성장 기념 배지',kitIcon('medal-purple')]];
   if(i.id==='mythic-curry')return [['스킨 3종',kitIcon('cards')],['레시피',kitIcon('ticket')],['용염 스킨',kitIcon('chest')]];
   return [[i.name,i.art||guideArt(i.id)]];
  }
  function deal(i){
   // Same-currency reference: three singles, or the 3,000 gold unit price scaled to 20,000.
   const old=i.id==='i-goldx2-3'?3*find('i-goldx2').price:i.id==='c-gold20k'?find('c-gold3k').price*20000/3000:0;
   if(old>i.price)return {old,tag:[Math.floor((old-i.price)*100/old)+'%↓','sale']};
  }
  function compare(i,node){
   const del=document.createElement('del');del.textContent=deal(i).old;
   node.replaceChildren(i.id==='c-gold20k'?'단가 환산 ':'낱개 합계 ',del,' → '+i.price+' 다이아');
  }
  function components(i,node){
   const list=document.createElement('span');list.className='goodsList';
   if(deal(i)){
    compare(i,list);
    const badge=document.createElement('span');badge.className='saleLabel';badge.textContent=deal(i).tag[0];list.append(badge);
   }
   if(bundles[i.id]){
    // Each component has a gold price. Never convert this sum to diamonds.
    const sum=bundles[i.id].reduce((v,[id,n])=>v+n*(id==='gold'?1:find(id).price),0);
    const line=document.createElement('span');line.className='sumPrice';line.textContent='낱개 합계 '+sum.toLocaleString('ko-KR')+' 골드\u00a0· 패키지 '+money(i.price,i.currency);list.append(line);
   }
   for(const [label,art] of parts(i)){
    const part=document.createElement('span');part.className='goodsPart';part.innerHTML='<span>'+art+'</span>';
    part.append(label);if(!i.pair&&!bundles[i.id])itemMark(part,i.id==='mythic-curry'&&label==='레시피'?'permanent':usage(i));list.append(part);
   }
   node.append(list);
  }
  function confirmUsage(i){
   el('buySheet').dataset.id=i.id;
   const info=el('buySheet').querySelector('small');
   const current=find(equipped[i.group])?.name||'기본 외형';
   info.textContent=i.group?'장착 슬롯에 끼워 계속 사용 · '+current+' → '+i.name+' (능력치 동일)':
    usage(i)==='permanent'?'구매 즉시 영구 적용':i.stack?!inv.auto(i.stack)?'가방에 보관 · 자동 사용 꺼짐':i.stack==='revive'?'패배 직전 1회 사용':i.qty?'다음 판부터 매판 1장 사용':'다음 판 1회 사용':i.id==='b-items'?'가방에 11개 보관 · 한 판에 종류별 1회':bundles[i.id]?'재화 즉시 지급 · 소모품은 가방에 보관':'구매 즉시 잔액에 추가';
   if(i.unit&&yoriSkin.missing(i.unit))info.textContent='아직 없는 요리몬이에요 · 요리몬을 얻으면 바로 입혀져요';
   if(i.group==='tool')info.textContent=i.detail;
   else if(i.pair)info.textContent=i.detail;
   else if(i.id==='b-picnic'||i.id==='b-rescue')info.textContent='가방에 보관 · 다음 전투부터 사용';
   if(i.pair||bundles[i.id]||deal(i))components(i,info);
  }
  function celebrate(i,wear,times=1){
   const balance={'c-gold3k':['골드 +',3000],'c-gold20k':['골드 +',20000],'x-tokens10':['뽑기권 +',1],'c-tokens10':['뽑기권 +',10],'c-tokens30':['뽑기권 +',30],'c-tokens100':['뽑기권 +',100],'x-mileage30':['마일리지 +',30],'i-heroxp':['경험치 +',60]};
   const [target,count]=balance[i.id]||[i.group&&!wear?'보유 외형 +':undefined,i.qty||({'b-items':11,'b-starter':2}[i.id])||1];
   window.rewardShow?.({parts:parts(i).map(x=>x[0]),icons:parts(i).map(x=>x[1]),type:usage(i),tier:i.hot||i.once||i.id==='c-ssr'?3:i.currency==='cash'?2:1,purchase:true,count:count*times,target});
  }
  // 모자라면 알리고 끝내지 않는다. 채울 수 있는 곳(상점의 재화 칸)까지 데려간다 (2026-12-30 대표 "바로 구매로 이어지게")
  window.nyamTopUp=(currency,short,why='')=>{
    if(currency==='cash'&&!billingReady()){window.nyamAlert(why+'다이아 '+short.toLocaleString('ko-KR')+'개가 더 필요해요 · 다이아 충전은 준비 중이에요',{title:'다이아 부족'});return}
    window.nyamConfirm(why+currencyName[currency]+' '+short.toLocaleString('ko-KR')+(currency==='cash'?'개':'')+'가 더 필요해요',{title:currencyName[currency]+' 부족',ok:currencyName[currency]+' 채우기',cancel:'닫기'}).then(yes=>{
      if(!yes)return;
      if(detail.open)detail.close();
      if(!store.open)el('shopOpen').click();
      setTimeout(()=>{if(!store.open)return;pending=null;section='money';renderShop();
        // 모자란 만큼을 한 번에 채우는 가장 작은 상품을 골라 보여 준다
        const pool=currency==='cash'?charges.filter(listed).map(i=>[i.id,i.dia]):[['c-gold3k',3000],['c-gold20k',20000]];
        const pick=(pool.find(i=>i[1]>=short)||pool.at(-1))?.[0],card=pick&&[...el('shelf').querySelectorAll('.stdCard')].find(c=>c.dataset.id===pick);
        if(card){card.scrollIntoView({block:'center'});card.querySelector('.stdArt')?.click()}else el('shelf').scrollTop=0;
      },0);
    });
  };
  function buyOrEquip(item){
    if(!store.open||pending||!items.includes(item))return;
    if(item.pair&&!item.missing().length)return;
    const currency=item.currency;endPreview();
    if(item.stack||item.grant){
     if(item.once&&owned.has(item.id)){status('이미 받은 1회 한정 상품이에요.');return}
     if(credits[currency]<item.price){nyamTopUp(currency,item.price-credits[currency]);return}
     pending={item};const request=pending;
     // 여러 개 사기: 한 번만 살 수 있는 것과 조건이 붙는 것(영웅 수련서·SSR 확정권)은 1개씩.
     const multi=!item.once&&!['i-heroxp','c-ssr'].includes(item.id);
     let cap=multi?Math.min(99,Math.floor(credits[currency]/item.price)):1;
     if(item.id==='x-tokens10')try{cap=Math.min(cap,collectionLab.dailyTickets('gold',10,true))}catch{}
     cap=Math.max(1,cap);
     let n=item.id==='x-tokens10'?cap:1;
     let qty=el('confirmQty');
     if(!qty){qty=document.createElement('div');qty.id='confirmQty';el('confirmCost').after(qty)}
     qty.hidden=!multi||cap<2;qty.replaceChildren();
     const paintCost=()=>{
      el('confirmName').textContent=item.name+(n>1?' × '+n:'');
      el('confirmCost').textContent=money(item.price*n,currency)+' 사용 · 구매 후 '+money(credits[currency]-item.price*n,currency);
      const out=qty.querySelector('output');if(out)out.textContent=n+'개';
      qty.querySelectorAll('button').forEach(b=>{const v=+b.dataset.to||Math.min(cap,Math.max(1,n+(+b.dataset.step)));b.disabled=v===n});
     };
     if(!qty.hidden){
      const step=(label,d,to)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(to)b.dataset.to=to;else b.dataset.step=d;b.setAttribute('aria-label','수량 '+label);
       b.onclick=()=>{if(pending!==request)return;n=to||Math.min(cap,Math.max(1,n+d));paintCost()};return b};
      const out=document.createElement('output');
      qty.append(step('−1',-1),out,step('＋1',1),step('＋10',10),step('최대',0,cap));
     }
     paintCost();
     el('confirmEquip').hidden=true;el('confirmBuy').textContent='구매';
     const done=()=>{if(pending&&pending!==request)return;el('confirmEquip').hidden=false;el('confirmBuy').textContent='구매만 하기';qty.hidden=true;};
     el('confirmBuy').onclick=()=>{
      if(!store.open||!el('buySheet').open||pending!==request||credits[currency]<item.price*n)return;
      pending=null;
      let got=0;
      for(let i=0;i<n;i++){
       credits[currency]-=item.price;
       if(item.stack)inv.add(item.stack,item.qty||1);else if(item.grant()===false){credits[currency]+=item.price;break}
       got++;
      }
      if(!got){el('buySheet').close();done();return}
      if(item.once)owned.add(item.id);
      el('buySheet').close();done();if(detail.open)detail.close();renderShop();
      celebrate(item,false,got);if(!['c-ssr','i-heroxp'].includes(item.id))status(item.name+(got>1?' '+got+'개':'')+' 구매 완료!'+(item.stack?' 보유 '+inv.get(item.stack)+'개 · 전투에 들어갈 때 쓸지 골라요.':''));
     };
     el('buySheet').addEventListener('close',done,{once:true});
     confirmUsage(item);el('buySheet').showModal();return;
    }
    if(owned.has(item.id)){
      if(item.group==='finish')wardrobe.cancel();
      const remove=equipped[item.group]===item.id;
      equipped[item.group]=remove?'':item.id;if(item.group==='tool')syncTool(equipped.tool);document.body.dataset[item.group+'Skin']=equipped[item.group];
      status(item.name+(remove?' 장착을 해제했어요.':' 장착 완료. 전투에 바로 반영돼요.'));renderShop();return;
    }
    if(credits[currency]<item.price){nyamTopUp(currency,item.price-credits[currency]);return}
    pending={item};const request=pending;
    el('confirmName').textContent=item.name;
    el('confirmCost').textContent=money(item.price,currency)+' 사용 · 구매 후 '+money(credits[currency]-item.price,currency);
    el('confirmEquip').hidden=false;el('confirmBuy').textContent='구매만 하기';
    const purchase=wear=>{
      if(!store.open||!el('buySheet').open||pending!==request||owned.has(item.id)||credits[currency]<item.price)return;
      credits[currency]-=item.price;owned.add(item.id);afterOwn(item);pending=null;
      if(item.group==='finish'&&(wear||wardrobe.queued(item.id)))wardrobe.cancel();
      if(wear&&item.group==='tool')syncTool(item.id);
      else if(wear){equipped[item.group]=item.id;document.body.dataset[item.group+'Skin']=item.id}
      el('buySheet').close();if(detail.open)detail.close();renderShop();celebrate(item,wear);status(item.name+(wear?' 구매하고 장착했어요.':' 구매했어요. 장착을 누르면 적용돼요.'));
    };
    el('confirmBuy').onclick=()=>purchase(false);el('confirmEquip').onclick=()=>purchase(true);
    confirmUsage(item);el('buySheet').showModal();
  }
  function priceLabel(item){
    if(item.pair&&!item.missing().length)return '보유 중';
    if(item.charge)return billingReady()?'₩'+item.won.toLocaleString('ko-KR'):'판매 안 함';
    if(item.stack||item.grant)return item.once&&owned.has(item.id)?'구매 완료':item.price.toLocaleString('ko-KR');
    if(item.currency){const active=equipped[item.group]===item.id,have=owned.has(item.id);return active?'장착 해제':have?'장착':item.price.toLocaleString('ko-KR')}
    if(item.id==='freeTokens')return item.action?'무료 받기':'받음';
    if(item.id==='guide-speed')return speedOwned()?'보유 중':'무료 체험';
    if(item.id==='guide-growth'&&!item.action)return '보유 중';
    return item.action?'보기':'판매 안 함';
  }
  const aisles=[
    ['bundle','추천 패키지','gift'],['cards','카드·뽑기','cards'],['gear','조리 도구','chefhat'],
    ['use','소모품','chest'],['growth','영웅 성장','medal-purple'],
    ['decor','맵·꾸미기','diamond'],['wallet','재화','coin']
  ];
  function aisle(item){
    if(item.section==='bundle')return 'bundle';
    if(['freeTokens','x-tokens10','c-tokens10','c-tokens30','c-tokens100'].includes(item.id))return 'cards';
    if(item.group==='tool')return 'gear';
    if(item.stack)return 'use';
    if(usage(item)==='permanent')return 'growth';
    return item.charge||item.section==='money'?'wallet':'decor';
  }
  function markShelf(card,item){
    const type=item.kind==='map'||item.group==='field'?'map':usage(item);
    const label={map:'맵',equip:'장착',permanent:'영구',once:'1회'}[type];
    itemMark(card,type);
    const icon=card.querySelector('.useBadge');
    icon.replaceChildren(icon.firstElementChild);
    icon.setAttribute('role','img');icon.setAttribute('aria-label',label);icon.title=label;
    const tag=(item.pair&&item.missing().length===2?'15%↓':'')||deal(item)?.tag[0]||item.tag||(item.bonus?'+'+item.bonus:'');
    if(tag){
      const badge=document.createElement('span');badge.className='stdBadge sale';badge.textContent=tag;card.append(badge);
    }
  }
  const baseDetails=openDetails;
  openDetails=function(item){
    baseDetails(item);itemMark(detail.querySelector('.sdArt'),usage(item));if(item.unit)detail.querySelector('.sdArt .itemEdge')?.remove();else components(item,detail.querySelector('p'));
    const scroll=document.createElement('div');
    scroll.className='goodsBody53';
    scroll.append(...Array.from(detail.children).slice(0,-1));
    detail.prepend(scroll);
    const wishRow=toolsFor(item);wishRow.querySelector('.shopDetails')?.remove();detail.insertBefore(wishRow,detail.lastElementChild);
    if(!item.currency)return;
    if(item.stack||item.grant){const row=document.createElement('div');row.className='stdDetailActions';const buy=document.createElement('button');buy.type='button';buy.className='stdPrimary';buy.textContent=/^[\d,]+$/.test(priceLabel(item))?money(item.price,item.currency)+' 구매':priceLabel(item);buy.disabled=unavailable(item)||!!item.once&&owned.has(item.id);buy.onclick=()=>buyOrEquip(item);row.append(buy);detail.insertBefore(row,detail.lastElementChild);return}
    const row=document.createElement('div');row.className='stdDetailActions';
    const trying=preview?.id===item.id;
    const trial=document.createElement('button');trial.type='button';trial.textContent=trying?'미리 착용 끝내기':'무료로 미리 착용';
    trial.onclick=()=>{if(pending)return;if(preview?.id===item.id){endPreview();status('원래 외형으로 돌려놨어요.')}else tryPreview(item);detail.close()};
    const demoBtn=document.createElement('button');demoBtn.type='button';demoBtn.textContent='전투 화면 보기';demoBtn.onclick=()=>{if(!pending){detail.close();showDemo(item)}};
    const buy=document.createElement('button');buy.type='button';buy.className='stdPrimary';buy.textContent=/^[\d,]+$/.test(priceLabel(item))?money(item.price,item.currency)+' 구매':priceLabel(item);buy.onclick=()=>buyOrEquip(item);
    if(item.group==='finish'){
     demoBtn.textContent='전투 영상';
     demoBtn.onclick=()=>{if(!pending&&detail.open)wardrobe.preview(item)};
     const paint=()=>{
      trial.dataset.try=item.id;
      trial.disabled=wardrobe.used(item.id)||owned.has(item.id);
      trial.textContent=owned.has(item.id)?'보유 중':wardrobe.used(item.id)?'체험 완료':wardrobe.queued(item.id)?'체험 취소':'한 판 체험';
      trial.setAttribute('aria-pressed',String(wardrobe.queued(item.id)));
      detail.querySelector('.sdWhy').textContent=wardrobe.queued(item.id)?'다음 솔로 한 판에 적용돼요. 이후 원래 외형으로 돌아와요.':item.tag+' · 전투 연출 전용';
     };
     paint();
     trial.onclick=()=>{if(!pending&&!trial.disabled){wardrobe.reserve(item.id);paint()}};
    }
    row.append(trial,demoBtn,buy);
    detail.insertBefore(row,detail.lastElementChild);
  };
  const GUIDE_ART={
    diamonds:'gem',starter:'chest',growth:'rank',honey:'potion',pass:'season',
    unitSkin:'pet',mapSkin:'map',damageSkin:'target',basketSkin:'basket',rankSkin:'badge',
    mythic:'aura','mythic-curry':'wok',adfree:'playad',speed:'speed',preset:'formation',
    vip:'season',gift:'gift',event:'calendar',accessories:'ring',freeTokens:'ticket'
  };
  function guideArt(id){
    const key=GUIDE_ART[String(id).replace(/^guide-/,'')]||'chest';
    return '<img class="shopIcon" alt="" src="art/kitchen/'+key+'.webp">';
  }
  // ── 쇼룸(대표 12/13: 메이플처럼 옆에 예시 창을 띄워 장착한 모습을 보여 줘 사고 싶게) — 고른 상품을 작은 전투 장면에 바로 입혀 보여 준다
  const room=document.createElement('aside');room.className='stdRoom';body.append(room);
  let picked=null;
  const FXCAP={'i-startcoin':'시작 골드 1,600 → 2,600','i-revive':'지기 직전 한 번 더 부활!','i-charm':'전투가 끝나면 뽑기권 +1장','i-goldx2':'받는 골드 ×2','i-goldx2-3':'받는 골드 ×2 (3판)','i-heroxp':'영웅 레벨 +1','x-tokens10':'요리몬 뽑기권','c-tokens10':'요리몬 10마리','c-tokens100':'요리몬 100마리','x-mileage30':'원하는 요리몬과 교환','c-gold3k':'골드 +3,000','c-gold20k':'골드 +20,000','c-tokens30':'요리몬 30마리','c-ssr':'UR 카드 1장 확정','b-items':'아이템 11개 한 번에','b-starter':'골드·뽑기권·부활 세트'};
  const pc=n=>'<i class="srPiece" style="background-position:'+((n%5)*25)+'% '+(Math.floor(n/5)*25)+'%"></i>';
  // The shelf price and preview buy button must refer to the same product.
  function selectProduct(item){
    picked=item.id;
    for(const card of el('shelf').querySelectorAll('.stdCard'))card.classList.toggle('picked',card.dataset.id===picked);
    paintRoom(item);
  }
  function paintRoom(item){
    room.dataset.id=item?.id||'';
    room.scrollTop=0;
    if(!item){room.replaceChildren();return}
    const wearable=item.currency&&!item.stack&&!item.grant;
    let bg='url(field-orchard.webp) center/cover',frame='',cook='',dmg='<span class="srDmgPlain"><i>1,280</i><i>3,950</i></span>',px=false,cap='';
    if(item.themeId)bg='url(art/mapskin/'+item.themeId+'.webp) center/cover';
    if(item.id==='garden')bg='url(field-edge.webp) center/cover';
    if(item.kind==='dmg')dmg='<span class="stdDmgArt srDmg" data-skin="'+item.id.slice(4)+'"><i>1,280</i><i class="emph">3,950</i></span>';
    if(item.group==='cards'){const f=frames.find(x=>x[0]===item.id);frame=f?f[2]:'#ffd257'}
    if(item.group==='tool'){const m=/src="([^"]+)"/.exec(item.art||'');if(m)cook=m[1]}
    if(item.id==='skin-pixel')px=true;
    if(!wearable)cap=FXCAP[item.id]||(item.charge?'다이아 +'+item.dia.toLocaleString('ko-KR'):'');
    const unit=(sp,g,f)=>px?'<img class="srPx" src="art/px/'+sp+'_'+f+'.png" alt="">':(typeof foodEvolutionArt==='function'?foodEvolutionArt(sp,g):'');
    room.innerHTML='<small class="srTitle">'+(wearable?'장착 미리보기':'상품 미리보기')+'</small>'+
      '<div class="srStage" style="background:'+bg+'">'+
       (wearable?'<span class="srUnit a">'+unit('ramen',3,1)+'</span><span class="srUnit b">'+unit('pudding',1,0)+'</span><i class="srEnemy"></i>'+dmg+
        '<div class="srHand"'+(frame?' style="--fr:'+frame+'"':'')+'>'+pc(1)+pc(5)+pc(5)+pc(8)+pc(11)+'</div><div class="srCook">'+(cook?'<img src="'+cook+'" alt="">':'')+'요리</div>'
        :'<div class="srBig">'+(item.art||guideArt(item.id))+'</div>'+(cap?'<b class="srCap"></b>':''))+
      '</div><b class="srName"></b><p class="srDetail"></p><div class="srActions"><button type="button" class="srBuy"></button><button type="button" class="stdShowMore">상세 보기</button></div>';
    if(item.kind==='map'||item.kind==='dmg'||item.unit||item.group==='tool'||item.pair||item.group==='finish'){
      const stage=room.querySelector('.srStage');
      stage.classList.add('skinDisplay');stage.innerHTML=item.art;
      if(item.group==='finish'){
       const poster=document.createElement('img');poster.className='arenaPrint';poster.alt=item.name+' 전투 영상';poster.src='art/finish/'+item.id+'.jpg';
       stage.replaceChildren(poster);
      }
      stage.style.background=item.group==='tool'?'radial-gradient(#fff8de,#ecc795)':item.unit?'radial-gradient(#7a6bd0,#2a2760)':'none';
    }
    if(cap)room.querySelector('.srCap').textContent=cap;
    room.querySelector('.srName').textContent=item.name;room.querySelector('.srDetail').textContent=item.detail||'';itemMark(room.querySelector('.srStage'),usage(item));components(item,room.querySelector('.srDetail'));
    const info=room.querySelector('.srDetail');
    if(!bundles[item.id]&&!deal(item)&&parts(item).length===1&&parts(item)[0][0]===item.name)info.querySelector('.goodsList')?.remove();
    // 뽑기권 상품: 무엇이 나오는지 바로 볼 수 있게 (2026-12-30 대표)
    if(/tokens/i.test(item.id)&&window.nyamSysUI?.pool)room.querySelector('.srActions').after(poolButton());
    const buy=room.querySelector('.srBuy');buy.textContent=(item.currency&&/^[\d,]+$/.test(priceLabel(item))?money(item.price,item.currency).replace(' 골드','G'):priceLabel(item));buy.className='srBuy'+(item.currency?' '+item.currency:'');buy.disabled=unavailable(item)||!!item.once&&owned.has(item.id);
    buy.onclick=()=>{if(!buy.isConnected||picked!==item.id)return;[...el('shelf').querySelectorAll('.stdCard')].find(c=>c.dataset.id===item.id)?.querySelector('.stdPrice')?.click()};
    room.querySelector('.stdShowMore').textContent=item.group==='finish'?'영상·체험':'상세 보기';room.querySelector('.stdShowMore').onclick=()=>{if(!pending&&store.open)openDetails(item)};
  }
  function listed(item){
    if(item.soon||item.id==='guide-diamonds'||item.id==='accessories'||item.id==='c-ssr')return false; // 12-16 대표: 레어 카드는 뽑기로만
    if((item.id==='garden'||item.id==='skin-pixel')&&!owned.has(item.id))return false; // 12-16 대표: 가치 없는 상품 판매 중지(보유자는 유지)
    if(item.id==='guide-speed'&&!billingReady()&&!speedOwned())return false;
    return priceLabel(item)!=='판매 안 함';
  }
  let keepView='';
  const allNow=()=>[...charges,...items,...guideItems()].filter(listed).map(item=>{
    const section=sectionOf(item);
    if(['bundle','utility','money','free'].includes(section))item.category=section;
    return item;
  });
  renderShop=function(){
    persist();
    for(const w of wallet.children)w.innerHTML='<i class="stdCoinIco" aria-hidden="true"></i><span>'+credits[w.dataset.currency].toLocaleString('ko-KR')+'</span><b aria-hidden="true">+</b>';
    for(const b of sides.children)b.setAttribute('aria-pressed',String(b.dataset.side===side));store.dataset.side=side;
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.section===section));
    // 12-16 대표: 구매 뒤 다시 그릴 때 화면이 맨 위로 튀지 않게 — 같은 탭이면 보던 위치 그대로
    {const view=section+'|'+side+'|'+(typeof skinKind!=='undefined'?skinKind:'');const sc=[];for(let n=el('shelf');n&&n!==document.body;n=n.parentElement)if(n.scrollTop)sc.push([n,n.scrollTop]);
     if(view===keepView&&sc.length){const back=()=>{for(const [n,t] of sc)n.scrollTop=t};requestAnimationFrame(back);setTimeout(back,60)}keepView=view}
    const shelf=el('shelf');shelf.replaceChildren();
    store.dataset.shopView=section;
    if(section==='draw'){
      window.packShelfView.mount(body);
      return;
    }
    window.packShelfView?.detach();
    const all=allNow();
    const q=search.value.trim().toLocaleLowerCase();
    let list=section==='featured'?HOT.map(id=>all.find(x=>x.id===id)).filter(Boolean):all.filter(x=>sectionOf(x)===section);
    if(section==='skin'){
      const kindOf=x=>x.kind||(x.group==='cards'?'cards':x.group==='tool'?'tool':x.group==='field'?'map':x.soon?'soon':'etc');
      const chips=document.createElement('div');chips.className='stdChips';chips.setAttribute('role','group');chips.setAttribute('aria-label','스킨 종류');
      for(const [k,n] of [['all','전체'],['finish','전투'],['unit','요리몬'],['map','맵'],['dmg','데미지'],['cards','재료 카드'],['tool','조리 도구']]){
        if(k!=='all'&&!list.some(x=>kindOf(x)===k))continue;
        const c=document.createElement('button');c.type='button';c.textContent=n;c.setAttribute('aria-pressed',String(skinKind===k));
        c.onclick=()=>{if(pending)return;endPreview();skinKind=k;renderShop();el('shelf').scrollTop=0};chips.append(c);
      }
      pendingChips=chips;
      if(skinKind!=='all'&&!list.some(x=>kindOf(x)===skinKind))skinKind='all';
      if(skinKind!=='all')list=list.filter(x=>kindOf(x)===skinKind);
    }
    if(!filters.hidden&&browsing())list=all.filter(item=>{
      if(wishesOnly&&!wishes.has(item.id))return false;
      if(category.value==='owned'&&!owned.has(item.id))return false;
      if(category.value==='featured'&&!HOT.includes(item.id))return false;
      if(!['all','owned','featured'].includes(category.value)&&category.value!==item.category)return false;
      return [item.name,item.detail,categoryNames[item.category]].join(' ').toLocaleLowerCase().includes(q);
    });
    wishesButton.textContent='찜 '+wishes.size;wishesButton.setAttribute('aria-pressed',String(wishesOnly));
    if(pendingChips&&section==='skin')shelf.append(pendingChips);pendingChips=null;
    if(!list.length){const e=document.createElement('p');e.className='shopEmpty';e.textContent='곧 새 상품이 들어와요.';shelf.append(e)}
    const front=section==='featured'&&(filters.hidden||!browsing());
    const groups=new Map();
    if(front&&!picked)picked='b-starter';
    if(front){
      for(const [key,title,icon] of aisles){
        const group=list.filter(i=>aisle(i)===key);
        if(!group.length)continue;
        const heading=document.createElement('h3');heading.className='aisleHead';
        heading.innerHTML=kitIcon(icon);heading.append(title);
        const row=document.createElement('div');row.className='aisleItems';row.dataset.aisle=key;
        row.setAttribute('role','group');row.setAttribute('aria-label',title);
        groups.set(key,row);shelf.append(heading,row);
      }
      list=[...groups.keys()].flatMap(key=>list.filter(i=>aisle(i)===key));
    }
    if(!list.some(x=>x.id===picked))picked=list[0]?.id||null;paintRoom(list.find(x=>x.id===picked));
    for(const item of list){
      const card=document.createElement('article');card.className='stdCard';card.dataset.id=item.id;card.dataset.product=item.group||item.section||'';card.dataset.description=item.detail;if(picked===item.id)card.classList.add('picked');
      const art=document.createElement('button');art.type='button';art.className='stdArt';art.setAttribute('aria-label',item.name+' 상세');
      art.innerHTML=item.art||guideArt(item.id);
      art.onclick=()=>{
        if(!card.isConnected||pending||!store.open)return;
        selectProduct(item);
        if(getComputedStyle(room).display==='none')openDetails(item);
      };
      const name=document.createElement('b');name.className='stdName';name.textContent=item.name;
      const price=document.createElement('button');price.type='button';const have=item.currency&&owned.has(item.id)&&!item.stack&&!item.grant;
      price.className='stdPrice'+(item.currency&&!have&&!(item.once&&owned.has(item.id))?' cost '+item.currency:'')+(item.charge?' won':'')+(have?' equip':'');
      price.disabled=unavailable(item)||!!item.once&&owned.has(item.id);
      price.textContent=priceLabel(item);if(item.currency==='gold'&&/^[0-9,]+$/.test(price.textContent))price.append('G');price.setAttribute('aria-label',item.name+' '+(item.currency&&/^[\d,]+$/.test(price.textContent)?money(item.price,item.currency):price.textContent));
      price.onclick=()=>{if(!card.isConnected||pending||!store.open)return;selectProduct(item);if(item.charge)chargeBuy(item);else if(item.currency)buyOrEquip(item);else if(item.action){const go=item.action;if(el('homeScreen').hidden||el('playMenu').hidden){status('로비에서 이용할 수 있어요.');return}endPreview();store.close();el(go).click()}else openDetails(item)};
      if(item.bonus)name.textContent='다이아 '+item.base.toLocaleString('ko-KR');
      if(item.stack&&inv.get(item.stack))name.append(' ×'+inv.get(item.stack));
      if(deal(item)){
        const old=document.createElement('del');old.textContent=deal(item).old;
        old.title=item.id==='c-gold20k'?'꾸러미 단가 환산':'낱개 합계';
        price.prepend(old);
      }
      card.append(art,name,price);markShelf(card,item);
      (groups.get(aisle(item))||shelf).append(card);
    }
  };
  const stdCSS=document.createElement('style');
  stdCSS.textContent=`
.stdBody{grid-template-columns:96px minmax(0,1fr) clamp(200px,27vw,290px)!important}
.stdRoom{display:flex;flex-direction:column;gap:5px;padding:8px;background:#2a1e17;color:#F3E8D5;border-left:1.5px solid #BCA57E;overflow:auto;min-height:0}
.stdRoom:empty{display:none}
.srTitle{font:13px Kitchen,sans-serif;color:#e8c98a;text-align:center;letter-spacing:.1em}
.srStage{position:relative;flex:none;height:clamp(110px,38dvh,190px);border-radius:12px;overflow:hidden;border:2px solid #BCA57E;box-shadow:inset 0 0 18px rgba(0,0,0,.35)}
.srUnit{position:absolute;bottom:34%;width:30%;aspect-ratio:1;animation:srBob 1.4s ease-in-out infinite}.srUnit.a{left:8%}.srUnit.b{left:34%;animation-delay:.3s;width:24%}
.srUnit>*{width:100%!important;height:100%!important;display:block!important}.srPx{image-rendering:pixelated;object-fit:contain}
.srEnemy{position:absolute;right:8%;bottom:36%;width:22%;aspect-ratio:1;background:url(../b/ms_bean.webp) 0 0/300% 300% no-repeat;transform:scaleX(-1);animation:srHit 1.6s ease-in-out infinite}
.srDmg,.srDmgPlain{position:absolute;right:4%;top:6%;display:grid;justify-items:end;animation:srFloat 1.6s ease-out infinite;background:none!important;width:auto!important;height:auto!important}
.srDmgPlain i{font:900 15px Kitchen,sans-serif;font-style:normal;color:#fff;text-shadow:0 1px 0 #000,0 0 4px #000}.srDmgPlain i+i{font-size:20px;color:#ffe08a}
.srHand{position:absolute;left:4%;bottom:5%;display:flex;gap:3px}
.srPiece{width:clamp(18px,5.6dvh,26px);aspect-ratio:1;border-radius:5px;background:#fff8e6 url(pieces.webp?v=r8) no-repeat;background-size:500% 500%;outline:2px solid var(--fr,#c9b48a);box-shadow:0 0 6px var(--fr,transparent)}
.srCook{position:absolute;right:4%;bottom:5%;display:flex;align-items:center;gap:3px;padding:2px 9px;border-radius:9px;background:linear-gradient(#4f7a5f,#314B40);border:1.5px solid #BCA57E;color:#fff;font:14px Kitchen,sans-serif}
.srCook img{width:clamp(22px,7dvh,32px);aspect-ratio:1;object-fit:contain}
.srBig{position:absolute;inset:8% 20% 26%;display:grid;place-items:center;animation:srBob 1.4s ease-in-out infinite}.srBig>*{width:100%!important;height:100%!important;object-fit:contain}
.srBig .stdGuideArt{background-repeat:no-repeat}
.srCap{position:absolute;left:0;right:0;bottom:6%;text-align:center;font:normal clamp(14px,4.2dvh,19px) Kitchen,sans-serif;color:#fff;text-shadow:0 2px 0 #3a2a1c,0 0 8px #000}
.srName{font:normal clamp(16px,4.6dvh,21px)/1.15 Kitchen,sans-serif;text-align:center;color:#fff3d6}
.srDetail{margin:0;font:12.5px/1.35 Kitchen,sans-serif;color:#e8dcc4;word-break:keep-all;flex:1;min-height:0;overflow:auto}
html body #store.stdShop .stdRoom button.srBuy{min-height:46px;border-radius:12px;border:2px solid #ffe08a;background:linear-gradient(#ffd866,#e0a52a);color:#3e2a05;font:normal 19px Kitchen,sans-serif;animation:srPulse 1.6s ease-in-out infinite}
html body #store.stdShop .stdRoom button.srBuy.cash{background:linear-gradient(#8fe1ff,#3a9bd8);border-color:#d4f3ff;color:#06283d}
html body #store.stdShop .stdRoom button.stdShowMore{min-height:28px;background:none;border:0;color:#e8c98a;font:12.5px Kitchen,sans-serif;text-decoration:underline}
.stdCard.picked{outline:3px solid #ffd54a;outline-offset:-2px;box-shadow:0 0 12px rgba(255,213,74,.7)}
@keyframes srBob{50%{translate:0 -4px}}@keyframes srHit{0%,60%{filter:none}70%{filter:brightness(2.2)}80%{translate:4px 0}}
@keyframes srFloat{0%{opacity:0;translate:0 14px}20%{opacity:1}80%{opacity:1;translate:0 -6px}100%{opacity:0;translate:0 -12px}}
@keyframes srPulse{50%{box-shadow:0 0 14px rgba(255,216,102,.9)}}
@media(max-width:640px){.stdBody{grid-template-columns:84px minmax(0,1fr)!important}.stdRoom{display:none}}
@media(max-height:430px){.stdBody{grid-template-columns:84px minmax(0,1fr) clamp(190px,27vw,260px)!important}.srDetail{font-size:11.5px}.stdRoom{padding:5px;gap:3px}html body #store.stdShop .stdRoom button.srBuy{min-height:38px;font-size:17px}}
@media (prefers-reduced-motion:reduce){.stdRoom *{animation:none!important}}
.stdSides{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px 8px;background:#49372D}
.stdSides button{display:flex;align-items:baseline;justify-content:center;gap:8px;min-height:40px;border-radius:10px;border:1.5px solid #BCA57E;background:#F3E8D5;color:#49372D;font:normal 18px Kitchen,sans-serif}
.stdSides button small{font-size:12px;opacity:.75}
.stdSides button[data-side=gold][aria-pressed=true]{background:linear-gradient(#ffd866,#e0a52a)!important;color:#3e2a05!important}
.stdSides button[data-side=cash][aria-pressed=true]{background:linear-gradient(#8fe1ff,#3a9bd8)!important;color:#06283d!important}
.stdSides button b,.stdSides button small{color:inherit!important}
@media(max-height:430px){.stdSides{padding:4px 8px}.stdSides button{min-height:34px;font-size:16px}.stdSides button small{display:none}}
.stdTabs button[hidden]{display:none}
#store.stdShop{width:min(96vw,920px);height:min(92dvh,560px);max-height:none;padding:0;flex-direction:column;background:#F3E8D5;color:#49372D;border:1.5px solid #BCA57E;border-radius:16px;overflow:hidden}
#store.stdShop[open]{display:flex}
.stdBody{flex:1}
#store.stdShop .sheetHead{display:flex;align-items:center;gap:8px;padding:6px 10px;background:#314B40;color:#F3E8D5;border-bottom:1.5px solid #BCA57E}
#store.stdShop .sheetHead h2{margin:0;font:normal 22px/1 Kitchen,sans-serif;color:#F3E8D5;flex:none}
#store.stdShop .sheetHead form{margin-left:auto}
#store.stdShop .sheetHead form button{width:40px;min-height:40px;padding:0;border-radius:50%;background:#F3E8D5;color:#49372D;border:1px solid #BCA57E;font-size:18px}
.stdWallet{display:flex;gap:8px;margin-left:12px}
.stdCoin{display:flex;align-items:center;gap:6px;min-height:34px;padding:2px 4px 2px 12px;border-radius:17px;background:#243a31;color:#F3E8D5;border:1px solid #BCA57E;font:normal 15px Kitchen,sans-serif}
.stdCoin b{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#BCA57E;color:#314B40;font-size:17px;line-height:1}
.stdBody{display:grid;grid-template-columns:96px 1fr;min-height:0}
.stdTabs{display:flex;flex-direction:column;gap:4px;padding:8px 6px;background:#E9DCC3;border-right:1px solid #D2BF9C;overflow:auto}
.stdTabs button{min-height:44px;border-radius:10px;border:0;background:transparent;color:#49372D;font:normal 17px Kitchen,sans-serif}
.stdTabs button[aria-pressed=true]{background:#793D46;color:#F3E8D5}
#store.stdShop #shelf{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;align-content:start;padding:10px;overflow:auto;min-height:0}
.stdCard{position:relative;display:grid;grid-template-rows:auto auto auto;justify-items:center;gap:6px;margin:0!important;padding:10px 8px 8px!important;background:#FFFBF2;border:1px solid #D2BF9C;border-radius:14px}
.stdArt{width:100%;height:clamp(58px,15dvh,96px);display:grid;place-items:center;padding:0;border:0;border-radius:10px;background:#F6EEDD}
.stdArt img{max-width:86%;max-height:86%;object-fit:contain}
.stdArt .menuArt{width:48px;height:48px}
.stdGuideArt{display:block;width:clamp(44px,12dvh,72px);aspect-ratio:1;background-repeat:no-repeat}
.stdName{font:normal 16px/1.2 Kitchen,sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.stdPrice{width:100%;min-height:40px;border-radius:10px;border:1px solid #BCA57E;background:#FFFBF2;color:#314B40;font:normal 16px Kitchen,sans-serif}
.stdPrice.cost{background:#314B40;color:#F3E8D5;border-color:#314B40}
.stdBadge{position:absolute;top:6px;left:6px;z-index:1;padding:2px 8px;border-radius:8px;font:normal 13px Kitchen,sans-serif;background:#793D46;color:#F3E8D5}
.stdBadge.free{background:#314B40}.stdBadge.own,.stdBadge.on{background:#BCA57E;color:#2b2018}.stdBadge.soon{background:#8b8172}
#store.stdShop #shopFilters{display:flex;gap:6px;padding:6px 10px;background:#EFE3CB;border-bottom:1px solid #D2BF9C}
#store.stdShop #shopFilters[hidden]{display:none}
#store.stdShop #shopFilters input{flex:1}
.stdFind{min-height:34px;padding:0 12px;border-radius:17px;background:#F3E8D5;color:#314B40;border:1px solid #BCA57E;font:normal 15px Kitchen,sans-serif}
#store.stdShop .stdNote{margin:0;padding:4px 10px;font:14px/1.3 system-ui,sans-serif;color:#6b5847;background:#EFE3CB;border-top:1px solid #D2BF9C;text-align:center;min-height:0}
#shopDetail .stdDetailActions{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}
#shopDetail .stdDetailActions button{min-height:44px}
#shopDetail .stdPrimary{background:#314B40;color:#F3E8D5}
#store.stdShop article.stdCard{grid-template-columns:1fr!important;grid-template-rows:auto auto auto!important}
#store.stdShop article.stdCard .stdArt{grid-row:auto!important;background:#F6EEDD!important;color:#49372D!important;border:0!important;overflow:hidden;min-height:0!important}
#store.stdShop article.stdCard .stdArt img{width:auto!important;height:auto!important;max-width:82%!important;max-height:82%!important;object-fit:contain}
#store.stdShop article.stdCard .stdName{grid-column:auto!important;width:100%}
#store.stdShop article.stdCard .stdPrice{grid-column:auto!important;background:#FFFBF2!important;color:#314B40!important;border:1px solid #BCA57E!important;min-height:40px!important}
#store.stdShop article.stdCard .stdPrice.cost{background:#314B40!important;color:#F3E8D5!important;border-color:#314B40!important}
.stdCoin span{white-space:nowrap}
#store.stdShop .sheetHead>*:not(h2):not(.stdWallet):not(form){order:5;margin-left:auto;width:auto!important;min-height:36px;padding:0 12px;font-size:15px}
#store.stdShop .sheetHead form{order:6;margin-left:8px}
html body #store.stdShop #shelf article.stdCard button.stdPrice:enabled{--rest-face:#FFFBF2;--rest-text:#314B40;background:#FFFBF2!important;background-image:none!important;color:#314B40!important;box-shadow:none!important;border:1px solid #BCA57E!important}
html body #store.stdShop #shelf article.stdCard button.stdPrice.cost:enabled{--rest-face:#314B40;--rest-text:#F3E8D5;background:#314B40!important;color:#F3E8D5!important;border-color:#314B40!important}
html body #store.stdShop #shelf article.stdCard button.stdArt:enabled{--rest-face:#F6EEDD;background:#F6EEDD!important;background-image:none!important;box-shadow:none!important;border:0!important}
@media(max-width:600px) and (orientation:portrait){#store.stdShop{width:96vw;height:90dvh}#store.stdShop .sheetHead{flex-wrap:wrap;row-gap:6px}.stdWallet{order:7;width:100%;margin:0}.stdCoin{flex:1;justify-content:space-between}.stdBody{grid-template-columns:1fr;grid-template-rows:auto 1fr}.stdTabs{flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid #D2BF9C;padding:6px}.stdTabs button{flex:none;padding:0 14px}#store.stdShop #shelf{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-height:430px){#store.stdShop{height:94dvh}.stdBody{grid-template-columns:84px 1fr}.stdTabs button{min-height:38px;font-size:15px}#store.stdShop #shelf{grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;padding:8px}.stdArt{height:clamp(48px,14dvh,80px)}}

#store.stdShop .sheetHead button,#store.stdShop .stdTabs button,#store.stdShop #shelf article.stdCard button.stdPrice{min-height:44px!important;min-width:44px}
#store.stdShop .stdTabs button{white-space:nowrap}
#store.stdShop .stdNote{flex:none}
html body #store.stdShop[open]{display:flex!important;flex-direction:column!important;overflow:hidden!important}
html body #store.stdShop .stdBody{overflow:hidden;min-height:0;flex:1 1 0}
html body #store.stdShop #shelf article.stdCard{grid-column:auto!important}
html body #store.stdShop #shelf article.stdCard .stdName{white-space:normal;word-break:keep-all;overflow-wrap:anywhere;align-self:center}
html body #store.stdShop #shelf article.stdCard{grid-template-rows:auto 1fr auto!important}
#store.stdShop .stdBadge{pointer-events:none}
html body #store.stdShop #shelf .stdCard button.stdArt{grid-template: minmax(0,1fr) / minmax(0,1fr);padding:0!important}
html body #store.stdShop #shelf .stdCard button.stdArt img{min-height:0;min-width:0;object-fit:contain}
@media(orientation:portrait) and (max-width:600px){
 #store.stdShop .stdBody{grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
 #store.stdShop .stdTabs{gap:2px;padding:4px 2px}
 #store.stdShop .stdTabs button{flex:1;padding:0 1px;font-size:15px}
 #store.stdShop .stdTabs button[data-section=bundle]{flex:1.25}
 #store.stdShop .stdBody #shelf{grid-template-columns:repeat(2,minmax(0,1fr))!important;padding:6px;gap:6px}
}
@media(orientation:landscape) and (max-height:430px){
 #store.stdShop .stdTabs{padding:2px 4px;gap:2px}
 #store.stdShop .sheetHead{gap:4px;padding:4px 6px}
 #store.stdShop .stdWallet{gap:4px;margin-left:0}
}
@media(orientation:landscape) and (max-height:389px){
 #store.stdShop .stdBody{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
 #store.stdShop .stdTabs{flex-direction:row;border:0}
 #store.stdShop .stdTabs button{flex:1;padding:0 2px}
}
`;
  document.head.append(stdCSS);
})();
