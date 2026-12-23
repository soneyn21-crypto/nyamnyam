// These views read settled receipts only. Art stage, recipe stars and foil are independent.
window.showcase23=(()=>{
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const img=path=>'<img src="art/'+path+'.webp" alt="" draggable="false">';
 const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
 const rarity=['N','R','SR','SSR','UR'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const star=n=>'<span class="gold23">'+img('ui2/ic_star')+n+'</span>';
 const mat=(i,caption)=>'<span class="mat23">'+ingredientArt(i)+'<span>'+escape(caption)+'</span></span>';
 const paint=(id,grade,big=false)=>{
  const event=nyamSys.eventPortrait(id);
  if(event)return '<img class="art23" src="'+event+'" alt="">';
  if(!id||!art53.available(id))return '';
  return art53.draw(id,grade,big).replace(/class="[^"]+"/,'class="art23"').replace(/data-y53=/,'data-print=')
 };
 function trade(p,hand,price,rankText,bonus){
  const r=dish(p.id),g=cookGrade(r,p.hand),unit=art53.resolve(p.id);
  const icon=({'족보 강화':'cards','화력 강화':'battle','목표 요리':'book','새 요리':'hat'})[p.label]||'merge';
  const art=paint(unit,g)||resultArt(r,g);
  return '<span class="route23"><span class="flag23">'+img('kitchen/'+icon)+escape(p.label)+'</span>'+
   '<span class="hero23">'+art+'</span><span class="dish23">'+star(g)+escape(p.recipe)+'</span>'+
   '<span class="rank23">'+escape(rankText)+' '+escape(bonus)+handMeter(p.rankId)+'</span>'+
   '<span class="swap23">'+mat(hand[p.slot],(p.slot+1)+'번 '+M[hand[p.slot]][0])+img('ui3/gl_next')+mat(p.material,M[p.material][0])+'</span>'+
   '<span class="buy23">'+img(p.method?'ui/icon-cards':'ui/icon-coin')+escape(price)+'</span></span>';
 }
 function describe(u,r,f,flag,fresh,stars,book){
  const raw=u?.art||r?.id;
  const base=book.get(raw);
  const hidden=!!(r&&seasonKitchen.secret(r)||base&&seasonKitchen.secret(base)||u?.hidden);
  const type=hidden?'히든':u?.kind==='four'?'이벤트':'일반';
  const id=u?.id||r?.unit||art53.resolve(raw,false);
  const need=u?.need||r?.need?.map(i=>M[i]?.[0])||[];
  const rating=stars||u?.star||r?.star||r?.highGrade||nyamUnits.byId[raw]?.grade||1;
  return {id,raw,name:u?.name||r?.name,role:u?.role||r?.role,need,f,flag,fresh,stars:rating,type,hidden,
   bonus:flag?stdFoil.bonus[f]:null,mark:flag?stdFoil.show[f]:f,
   special:hidden||rating>=6||rarity.indexOf(f)>=3};
 }
 const bookMap=()=>new Map(recipeBookRoster().map(r=>[r.id,r]));
 const pack=(receipts,grades)=>{
  const book=bookMap();
  return receipts.map((x,i)=>{
  const r=cardPresentation.recipeById(x.id),u=series53.cards.get(x.id)?.u;
  return describe(u,r,grades?.[i]||stdFoil.receiptGrade(x),true,!x.duplicate,r?.star||r?.highGrade||x.form,book)
  })
 };
 const system=res=>{const book=bookMap();return res.map(x=>describe(nyamSys.byId[x.id],null,x.rar,false,x.fresh,x.star,book))};
 // Never reorder the player's transaction log.
 const sorted=cards=>cards.slice().sort((a,b)=>Number(b.hidden)-Number(a.hidden)||Number(b.special)-Number(a.special)||b.stars-a.stars||rarity.indexOf(b.f)-rarity.indexOf(a.f)||Number(b.fresh)-Number(a.fresh));
 function best(cards){
  const rows=sorted(cards),seen=new Set();
  return rows.filter(c=>{if(!c.special||seen.has(c.id))return false;seen.add(c.id);return true}).slice(0,3)
 }
 const quality=c=>escape(c.mark)+(c.bonus?' +'+c.bonus+'%':'');
 const gold=c=>Array.from({length:c.stars},()=>img('ui2/ic_star')).join('');
 function face(c,big=false){
  const art=paint(c.id,6,big)||(c.raw&&nyamUnits.byId[c.raw]?resultArt(dish(c.raw),6):'');
  return '<span class="face23" data-gem="'+c.mark+'" data-good="'+c.special+'">'+'<img src="gem23/'+c.mark+'.webp" alt="">'+
   '<span class="ink23">'+art+'</span><span class="rar23">'+escape(c.mark)+'</span>'+
   (c.fresh?'<span class="new23">신규</span>':'')+
   '<span class="band23" style="--chars:'+Math.max(5,[...c.name].length)+'">'+escape(c.name)+'</span>'+
   '<span class="base23">'+star(c.stars)+'<span>'+c.type+'</span></span></span>'
 }
 // 연출 건너뛰기: 켜 두면 다음 뽑기부터 바로 결과만 보여 준다
 const quickKey='nyamnyam.play.quickdraw';
 const quick=()=>{try{return localStorage.getItem(quickKey)==='1'}catch{return false}};
 function quickSwitch(){
  const b=el('button','quick60');b.type='button';
  const paint=()=>{b.setAttribute('aria-pressed',String(quick()));b.innerHTML='<i></i><span>연출 건너뛰기</span>'};
  b.onclick=e=>{e.stopPropagation();try{localStorage.setItem(quickKey,quick()?'0':'1')}catch{}paint()};paint();return b;
 }
 const btn=(cls,text,action)=>{const b=el('button',cls,text);b.type='button';b.onclick=action;return b};
 function gallery(host,grid,cards,n){
  const ranked=sorted(cards),top=best(cards);
  const heading=host.querySelector('h3')||el('h3','',cards.length+'장 획득');
  const toolbar=el('div','toolbar23');
  const title=el('div','title23');
  title.append(heading,el('span','note23','카드를 누르면 크게 봐요'));
  toolbar.append(title,btn('recap23',img('ui/icon-trophy')+(top.length?'하이라이트':'최고 카드'),()=>show(top.length?top:[ranked[0]],true)));
  toolbar.insertBefore(quickSwitch(),toolbar.lastChild);host.prepend(toolbar);grid.classList.add('grid23');
  grid.dataset.count=cards.length;
  // Six wide or three by two on phones, two full rows on a large landscape screen.
  if(innerHeight<520||innerWidth<860||innerHeight>innerWidth)n=6;
  grid.dataset.page=n;
  return cardPages21(cards.length,n,from=>{
   grid.replaceChildren();grid.scrollTop=0;
   ranked.slice(from,from+n).forEach((c,i)=>{
    const b=btn('tile23',face(c),()=>show(ranked,false,from+i));
    b.setAttribute('aria-label',c.name+' '+c.stars+'성 '+c.type+' 레시피 '+quality(c)+(c.fresh?' 신규':''));
    grid.append(b)
   })
  })
 }
 function highlight(cards,always=false){
  const top=best(cards);
  if(!quick()&&(top.length||always))show(top.length?top:[sorted(cards)[0]],true)
 }
 function show(cards,auto,index=0){
  const stage=el('dialog','spot23');
  stage.setAttribute('aria-label',auto?'카드 하이라이트':'획득 카드 상세');
  const close=()=>{stage.close();stage.remove()};
  const sky=el('div','sky23'),body=el('div','spotBody23');
  const quit=btn('quit23',auto?'건너뛰기':'닫기',close);
  const nav=el('div','nav23'),num=el('span','');
  const prev=btn('prev23','이전',()=>{if(index>0){index--;render()}});
  const next=btn('next23','다음',()=>{if(index===cards.length-1)close();else{index++;render()}});
  nav.append(prev,num,next);const side=el('div','stack28');stage.append(sky,body);if(cards.length>1)stage.append(quit);
  stage.oncancel=e=>{e.preventDefault();close()};
  stage.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
  stage.addEventListener('close',()=>stage.remove(),{once:true});
  function render(){
   const c=cards[index];stage.dataset.tone=c.hidden?'violet':c.stars>=7?'sun':c.special?'violet':'aqua';
   const title=c.hidden?'히든 레시피':c.stars>=7?'최상급 요리몬':c.stars===6?'상급 요리몬':c.special?'희귀 카드':c.fresh?'신규 획득':'카드 획득';
   const mats=c.need.map(name=>{const own={'빵':'bread','소시지':'sausage'}[name];if(own)return '<span class="mat23">'+img('story/'+own)+'<span>'+name+'</span></span>';const i=name==='면'?18:M.findIndex(x=>x[0]===name);return i<0?'<span>'+escape(name)+'</span>':mat(i,name)}).join('');
   const info=el('div','details23','<span class="laurel23">'+img('ui/icon-trophy-laurel')+title+'</span>'+
     '<span class="bigName23">'+escape(c.name)+'</span><span class="stars23">'+gold(c)+'</span>'+
     '<span class="kind23">'+c.stars+'성 · '+c.type+(c.type==='이벤트'?' 카드':' 레시피')+' · '+quality(c)+'</span>'+
     '<span class="role23">'+escape(c.role)+'</span><span class="needs23">'+mats+'</span>');
   const art=el('div','big23',face(c,true));
   if(side.parentNode){side.firstElementChild.replaceWith(info);body.firstElementChild.replaceWith(art)}else{side.append(info,cards.length===1?quit:nav);body.append(art,side)}
   window.art53?.focusArt(art.querySelector('[data-unit53]'));
   num.textContent=(index+1)+' / '+cards.length;
   prev.disabled=!index;next.textContent=index===cards.length-1?'결과 보기':'다음';
   if(!reduced.matches){
    sky.replaceChildren();
    for(let i=0;i<(window.stdPower?.low?9:21);i++){
     const a=i*2.4,d=18+(i*13)%33;
     const spark=el('span','spark23');spark.style.cssText='--dx:'+Math.cos(a)*d+'vmin;--dy:'+Math.sin(a)*d+'vmin;animation-delay:'+(i%4)*37+'ms';
     sky.append(spark)
    }
   }
   globalThis.combatAudio?.play(c.stars>=7||c.hidden?'legend':c.special?'rare':'level-up',c.stars)
  }
  document.body.append(stage);render();stage.showModal();(cards.length===1?quit:next).focus()
 }
 return {trade,pack,system,gallery,highlight,quick,quickSwitch}
})();
