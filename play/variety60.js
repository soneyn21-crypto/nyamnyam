// 요리몬을 골고루: 덱에 없는 보유 요리몬이 "손님"으로 매판 다르게 등장하고,
// 덱에 가장 많은 속성이 그 판의 색깔이 되어 같은 속성 전원을 강하게 한다.
// 능력치·재료·합성 규칙은 레시피 것 그대로 쓰고, 어떤 요리몬이 나올지만 정한다.
window.variety60=(()=>{
 const S=()=>window.nyamSys,key='nyamnyam.play.guests.v1';
 const MAIN=.10,TODAY=.20,TIERS=[[7,.15],[5,.10],[3,.06]];
 const get=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
 const put=a=>{try{localStorage.setItem(key,JSON.stringify(a.slice(0,120)))}catch{}};
 const usable=()=>NYAM_SYS_DATA.units.filter(u=>u.kind==='recipe'&&S().owned(u.id)&&art53.available(u.id));
 // 덱의 색깔: 3·5·7마리부터 같은 속성 전원 +6·10·15%
 function color(slots=S().state.form.slots){
  const n={};for(const id of slots){const e=id&&S().owned(id)&&S().byId[id]?.element;if(e)n[e]=(n[e]||0)+1}
  const [el,count]=Object.entries(n).sort((a,b)=>b[1]-a[1])[0]||[null,0];
  const pct=TIERS.find(t=>count>=t[0])?.[1]||0,next=[3,5,7].find(x=>x>count)||0;
  return {el,count,pct,next,name:NYAM_SYS_DATA.elementKo[el]||''};
 }
 // 오늘의 요리몬: 가진 것 중 날짜로 정한 3마리(자정에 바뀜)
 function today(){
  const day=nyamClock.dayNumber();
  const mix=n=>{let x=Math.imul(n^day,0x9E3779B1)>>>0;x=Math.imul(x^x>>>15,0x85EBCA6B)>>>0;return (x^x>>>13)>>>0};
  return usable().sort((a,b)=>mix(a.no)-mix(b.no)).slice(0,3).map(u=>u.id);
 }
 const star=r=>series53.cards.get(r.id)?.u.star||r.highGrade||nyamUnits.byId[r.id]?.grade||1;
 const pool=s=>[...new Map([...cookingPool(s),...pantryResults.filter((r,i)=>r&&marketAllows(s,i))].map(r=>[r.id,r])).values()];
 // 편성 화면 안내용: 고른 스테이지에서 만들 수 있는 레시피
 const openAt=info=>{try{if(mode!=='solo'||tutorialActive)return;return new Set(pool({stageNo:info.map.world,levelNo:info.map.level}).map(r=>r.id))}catch{}};
 function mount(s){
  const recipes=pool(s),open=new Set(recipes.map(r=>r.id)),slots=S().state.form.slots;
  // 주력: 지금 스테이지에서 실제로 만들 수 있는 레시피에만 연결한다
  const deck=series53.linkDeck(slots,open),links=Object.fromEntries(deck),taken=new Set(deck.values());
  const c=color(slots),daily=today(),recent=new Set(get()),out=[];
  const free=usable().filter(u=>!taken.has(u.id));
  const order=recipes.filter(r=>!links[r.id]&&!deck.has(r.id)).sort(()=>Math.random()-.5);
  // 오늘의 요리몬이 먼저 자리를 고른다
  const pick=(r,must)=>{
   let best=null,top=-1;
   for(const u of free){
    if(taken.has(u.id)||must&&!daily.includes(u.id))continue;
    // 손님은 자기 음식 레시피에만 선다. 집이 이번 스테이지에 없으면 쉬어 간다.
    if(art53.home(u.id)!==r.id)continue;
    const gap=Math.abs(u.star-star(r));if(gap>(must?7:2))continue;
    const w=(recent.has(u.id)?.35:1)*(u.element===c.el&&c.pct?1.5:1)*(gap?.6:1)*Math.random()/(must?1+gap*4:1);
    if(w>top){top=w;best=u}
   }
   return best;
  };
  const seat=(r,u)=>{links[r.id]=u.id;taken.add(u.id);out.push(u.id)};
  for(const id of daily)if(!taken.has(id)){
   const r=order.find(r=>!links[r.id]&&art53.home(id)===r.id);
   if(r)seat(r,S().byId[id]);
  }
  for(const r of order)if(!links[r.id]){const u=pick(r);if(u)seat(r,u)}
  // 남은 자리: 원래 모습이 이미 나온 요리몬이면 아직 안 나온 요리몬으로 바꿔 한 판에 같은 얼굴이 겹치지 않게
  const rest=order.filter(r=>!links[r.id]),again=[];
  for(const r of rest){const id=art53.resolve(r.id,false);if(id&&!taken.has(id)){links[r.id]=id;taken.add(id)}else again.push(r)}
  const spare=NYAM_SYS_DATA.units.filter(u=>u.kind==='recipe'&&art53.available(u.id)&&!taken.has(u.id)).sort(()=>Math.random()-.5);
  // 얼굴이 겹치는 레시피: 이번 스테이지에 자기 집이 없고 재료가 통하는 요리몬만 대신 선다. 없으면 같은 계열 얼굴 그대로.
  const alias={빵:'밀가루',면:'라면 면',소시지:'돼지고기',고추:'고추장'};
  for(const r of again){
   const names=r.need.map(i=>M[i]?.[0]);let best=null,top=0;
   for(const u of spare){
    if(taken.has(u.id)||open.has(art53.home(u.id)))continue;
    const common=u.need.filter(n=>names.includes(alias[n]||n)).length;if(!common)continue;
    const w=common*10/(names.length+u.need.length)-Math.abs(u.star-star(r))*.05;
    if(w>top){top=w;best=u}
   }
   if(best){links[r.id]=best.id;taken.add(best.id)}
  }
  s.deckArt=[...deck.keys()];
  const focus=S().state.form.focus;if(focus)s.focusRecipe=[...deck].find(([,id])=>id===focus)?.[0];
  s.linkedCards=Object.fromEntries(Object.entries(links).filter(([rid,id])=>S().byId[id]?.art!==rid));
  for(const [rid,id] of deck)if(s.linkedCards[rid])collectionSnapshot[rid]=Math.max(collectionSnapshot[id]||0,collectionSnapshot[rid]||0);
  // 레시피별 공격 배수(저장·이어하기에도 그대로 남음)
  s.boost60={};
  for(const r of recipes){
   const id=links[r.id]||art53.resolve(r.id,false),u=S().byId[id];if(!u)continue;
   const m=1+(deck.has(r.id)?MAIN:0)+(daily.includes(id)?TODAY:0)+(u.element===c.el?c.pct:0);
   if(m>1)s.boost60[r.id]=+m.toFixed(3);
  }
  put([...out,...recent]);
  if(c.pct)setTimeout(()=>{try{if(player===s&&!modal)battleMoment(c.name+' 덱',c.name+' 요리몬 공격 +'+Math.round(c.pct*100)+'%')}catch{}},900);
 }
 return {color,today,mount,pool,openAt,recent:()=>new Set(get()),MAIN,TODAY};
})();
