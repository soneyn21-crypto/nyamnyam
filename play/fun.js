// Calendar effects are derived, never written into the run or save ledger.
(()=>{
 const FIRST='nyamnyam.play.firstBig';
 const orders=[
  ['매운맛','매운 재료 요리몬',r=>r.need?.some(i=>TAG[i]==='화상')],
  ['쾌속 주방','속사 요리몬',r=>r.role==='속사'],
  ['든든한 한 끼','쌀이 든 요리몬',r=>r.need?.includes(0)],
  ['한꺼번에','광역 요리몬',r=>r.role==='광역'],
  ['차가운 한입','감속 요리몬',r=>r.role==='감속'],
  ['두 배의 맛','페어 계열 요리몬',(_,u)=>u.rankName?.includes('페어')],
  ['집중 화력','화력 요리몬',r=>r.role==='화력'],
  ['금빛 식탁','경제 요리몬',r=>r.role==='경제'],
  ['별 셋 주방','별 3개 요리몬',(_,u)=>u.grade===3],
  ['마지막 승부','보스 상대',(_,u,e)=>e.type==='boss']
 ];
 const localDay=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 const orderAt=d=>orders[localDay(d)%orders.length];
 let today,midnight;
 const badges=[];
 function refresh(){
  const now=new Date();
  today=orderAt(now);
  for(const b of badges){
   b.textContent='오늘의 주문 · '+today[0];
   b.title=today[1]+' 공격력 +8%';
   b.setAttribute('aria-expanded','false');
  }
  clearTimeout(midnight);
  midnight=setTimeout(refresh,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now+50);
 }
 function badge(host,id){
  const b=document.createElement('button');
  b.type='button';b.id=id;b.className='orderBadge';
  b.onclick=e=>{
   e.stopPropagation();
   const open=b.getAttribute('aria-expanded')!=='true';
   b.setAttribute('aria-expanded',String(open));
   b.textContent=open?b.title:'오늘의 주문 · '+today[0];
  };
  host.append(b);badges.push(b);
  return b;
 }
 const tools=document.getElementById('entryTools');
 tools.prepend(badge(tools,'titleOrder'));
 badge(document.querySelector('#startSheet .sheetHead'),'stageOrder');
 const fieldBadge=badge(document.getElementById('field'),'prepOrder');
 fieldBadge.hidden=true;
 refresh();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 const solo=()=>mode==='solo'&&!tutorialActive&&!RECIPE_LAB;
 const factor=(r,u,e)=>solo()&&today[2](r,u,e)?1.08:1;

 // Condition the normal weighted draw on an upper hand. The guided opening
 // must also retain a legal recommendation so the lesson can advance.
 let granted=false;
 function opening(s){
  if(window.nyamLessonDeal?.(s))return false;   // 첫 판 배우기는 정해 둔 쉬운 짝으로 시작한다
  if(granted||!solo()||s!==player||s.floor||s.ingredientDeck||s.stageNo!==1||s.levelNo!==1||
     !s.hand||s.totalRolls!==1||s.time>=180)return false;
  try{if(localStorage.getItem(FIRST))return false}catch{}
  const guided=window.stdPreparing?.(s);
  const usable=()=>handPower[rankKey(s.hand)]>=handPower.straight&&(!guided||bestExchangeRank(s));
  let attempts=0;
  while(!usable()&&attempts++<32)s.hand=drawBasket(s);
  if(!usable()){
   // Sample one ingredient per step with the live market weights.
   s.hand=Array.from({length:5},(_,step)=>{
    const pool=marketOdds(s,1).entries.filter(([id])=>INGREDIENT_STEP[id]===step);
    let ticket=rng(s)*pool.reduce((sum,[,p])=>sum+p,0);
    return (pool.find(([,p])=>(ticket-=p)<0)||pool.at(-1))[0];
   });
   if(!usable())s.hand=[0,3,5,10,7];
  }
  granted=true;
  try{localStorage.setItem(FIRST,'1')}catch{}
  return true;
 }

 const hint=document.createElement('span');
 hint.id='oneMore';hint.role='status';hint.hidden=true;
 document.querySelector('.handLabel.owned').append(hint);
 const seen=new WeakMap();
 let last='',owner=null,expire;
 function paint(s){
  const active=solo()&&s.status==='live'&&!ended&&boardReady();
  const show=active&&!s.cooks&&!s.enemies.length;
  if(fieldBadge.hidden===show)fieldBadge.hidden=!show;
  const h=active&&s.hand;
  if(!h||h.length!==5||free(s)<0||!document.getElementById('homeScreen').hidden||modal){
   if(!hint.hidden)hint.hidden=true;
   last='';return;
  }
  const key=h.join(',');
  if(owner===s&&last===key)return;
  owner=s;last=key;hint.hidden=true;
  if(seen.get(h)===key)return;
  const current=rankKey(h);
  let target=null;
  for(const {hand} of exchangeCandidates(s,exchangeChoices(s))){
   const k=rankKey(hand);
   if(handPower[k]>=handPower.straight&&compareExchangeRank(k,current)>0&&
      (!target||compareExchangeRank(k,target)>0))target=k;
  }
  if(!target)return;
  seen.set(h,key);
  hint.textContent='1장만 더면 '+RANK[target][0].split(' · ')[0]+'!';
  hint.hidden=false;
  hint.animate([{opacity:1},{offset:.75,opacity:1},{opacity:0}],1500);
  clearTimeout(expire);
  expire=setTimeout(()=>{hint.hidden=true},1500);
 }
 window.nyamFun={opening,paint,factor,orderAt,day:()=>localDay(new Date())};
})();
