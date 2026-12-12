// Session-only preview. This ledger is never connected to combat coins or storage.
(() => {
  const el=id=>document.getElementById(id);
  const items=[
    {id:'pan',group:'tool',currency:'gold',price:300,name:'불꽃 팬',art:'<img src="pan.webp" alt="">',detail:'전투 중 조리 버튼에 불꽃 팬을 표시합니다.'},
    {id:'pot',group:'tool',currency:'gold',price:400,name:'청옥 냄비',art:'<img src="pot.webp" alt="">',detail:'전투 중 조리 버튼에 청옥 냄비를 표시합니다.'},
    {id:'honey',group:'cards',currency:'cash',price:200,name:'황금 재료 카드',art:'<span class="honeySample" aria-hidden="true" style="display:grid;place-items:center;box-sizing:border-box;height:100%;width:clamp(36px,10dvh,78px);padding:0"><span class="piece" style="background-position:0% 0%;width:clamp(20px,6dvh,42px);height:clamp(20px,6dvh,42px)"></span></span>',detail:'재료 다섯 칸에 황금 테두리를 입힙니다.'},
    {id:'garden',group:'field',currency:'cash',price:450,name:'정원 전장',art:'<img class="gardenSample" src="field-edge.webp" alt="">',detail:'과수원 정원의 풍경을 적용합니다. 적 이동 경로는 그대로입니다.'}
  ];
  const credits={gold:500,cash:300},currencyName={gold:'골드',cash:'캐시'},owned=new Set(),equipped={};
  let tab='gold',pending=null,preview=null;
  function endPreview(){if(!preview)return;document.body.dataset[preview.group+'Skin']=equipped[preview.group]||'';preview=null;}
  function tryPreview(item){endPreview();preview=item;document.body.dataset[item.group+'Skin']=item.id;status(item.name+' 무료 미리 착용 · 구매하지 않아도 확인할 수 있어요.');renderShop();}
  const money=(value,key)=>value.toLocaleString('ko-KR')+' '+currencyName[key];
  function status(message){el('shopStatus').textContent=message}
  function renderShop(){
    for(const key of ['gold','cash']){
      el(key+'Tab').setAttribute('aria-pressed',String(key===tab));
      el(key+'Balance').textContent=money(credits[key],key);
    }
    el('topUp').textContent='체험 '+money(500,tab)+' 받기';
    const worn=items.filter(x=>equipped[x.group]===x.id).map(x=>x.name);
    el('wearing').textContent='현재 장착 · '+(worn.join(' / ')||'기본 외형');
    const shelf=el('shelf');shelf.replaceChildren();
    for(const item of items.filter(x=>x.currency===tab)){
      const active=equipped[item.group]===item.id,have=owned.has(item.id),trying=preview?.id===item.id;
      const card=document.createElement('article');
      card.innerHTML='<div class="productArt">'+item.art+'</div><b>'+item.name+'</b><small>'+item.detail+'</small><span>'+(active?'장착 중':have?'보유 · 미장착':'미리보기 · '+money(item.price,tab))+'</span>';
      const b=document.createElement('button');
      b.textContent=active?'장착 해제':have?'장착':credits[tab]<item.price?money(item.price-credits[tab],tab)+' 부족':'체험 구매';
      b.setAttribute('aria-label',item.name+' '+b.textContent);
      b.onclick=()=>{
        if(!b.isConnected||!el('store').open||pending||item.currency!==tab)return;
        endPreview();
        if(owned.has(item.id)){
          const remove=equipped[item.group]===item.id;
          equipped[item.group]=remove?'':item.id;
          document.body.dataset[item.group+'Skin']=equipped[item.group];
          status(item.name+(remove?' 장착을 해제했어요.':' 장착 완료. 전투에 바로 반영됩니다.'));
          renderShop();return;
        }
        if(credits[tab]<item.price){
          status(money(item.price-credits[tab],tab)+' 부족합니다. 무료 체험 잔액을 받아 주세요.');
          el('topUp').focus();return;
        }
        pending={item};
        const request=pending;
        el('confirmName').textContent=item.name;
        el('confirmCost').textContent=money(item.price,tab)+' 사용 · 구매 후 '+money(credits[tab]-item.price,tab);
        const purchase=wear=>{
          if(!el('store').open||!el('buySheet').open||pending!==request||owned.has(item.id)||item.currency!==tab||credits[tab]<item.price)return;
          credits[tab]-=item.price;owned.add(item.id);pending=null;
          if(wear){equipped[item.group]=item.id;document.body.dataset[item.group+'Skin']=item.id}
          el('buySheet').close();renderShop();status(item.name+(wear?' 구매와 장착을 완료했어요.':' 구매 완료. 장착을 눌러 적용하세요.'));
        };
        el('confirmBuy').onclick=()=>purchase(false);
        el('confirmEquip').onclick=()=>purchase(true);
        el('buySheet').showModal();
      };
      const trial=document.createElement('button');trial.type='button';trial.textContent=trying?'미리 착용 종료':'무료 미리 착용';trial.setAttribute('aria-pressed',String(trying));trial.onclick=()=>{if(pending)return;if(trying){endPreview();renderShop();status('기존 외형으로 복원했어요.')}else tryPreview(item)};card.append(trial,b);shelf.append(card);
    }
  }
  const cancelPurchase=()=>{pending=null;if(el('buySheet').open)el('buySheet').close()};
  el('buySheet').onclose=()=>{if(!el('buySheet').open)pending=null};
  el('buySheet').addEventListener('cancel',()=>{pending=null});
  el('cancelBuy').onclick=cancelPurchase;
  el('store').addEventListener('close',()=>{if(!el('store').open){endPreview();cancelPurchase()}});
  el('shopOpen').onclick=()=>{if(el('store').open)return;cancelPurchase();renderShop();status('무료 체험 상점 · 실제 결제 없음 · 현재 잔액은 상단에서 확인하세요.');el('store').showModal()};
  for(const key of ['gold','cash'])el(key+'Tab').onclick=()=>{if(pending)return;endPreview();tab=key;renderShop();status('같은 종류의 외형은 하나만 장착됩니다.')};
  el('topUp').onclick=()=>{if(!el('store').open||pending)return;credits[tab]+=500;renderShop();status(money(500,tab)+' 무료 지급 완료.')};
})();
