// Five exact cards. Keep these IDs independent of the eventual portrait and localized title.
(()=>{
 const rows=[
  ['thermidor',5,'4,1',[54,54,54,54,8],'방깎','껍질 가르기',3,e=>e.type==='armor'],
  ['pekingDuck',5,'4,1',[47,47,47,47,4],'속사','비취 활공',4,(e,t)=>e.d>t.d],
  ['blackRisotto',5,'3,2',[17,17,17,0,0],'감속','향의 여운',5,(e,t)=>e.d<t.d],
  ['wagyu',5,'3,2',[2,2,2,27,27],'보스','마블링 절단',3,e=>e.hp>e.max*.75],
  ['blini',5,'3,2',[16,16,16,6,6],'화력','흑진주 회수',4,e=>e.hp<=e.max*.25],
  ['bouillabaisse',5,'straightFlush',[53,56,9,10,16],'광역','사프란 조류',5,e=>e.d<.2],
  ['bisqueRamen',6,'4,1',[54,54,54,54,18],'속사','면발 낚시',6,e=>e.type==='fast'],
  ['imperialSoup',6,'4,1',[25,25,25,25,21],'화력','봉인 해제',5,e=>e.type==='boss'],
  ['lambCrown',6,'5',[48,48,48,48,48],'보스','왕관 추격',4,e=>e.d>.8],
  ['porcini',6,'straightFlush',[22,4,27,13,17],'감속','숲의 맥박',3,e=>e.d>=.4&&e.d<=.6],
  ['tunaRose',6,'5',[49,49,49,49,49],'방깎','홍옥 교차',5,(e,t)=>e.uid%2!==t.uid%2],
  ['goldCrab',7,'5',[52,52,52,52,52],'화력','황금 탈피',4,(e,t)=>e.hp>t.hp],
  ['abaloneMoon',7,'5',[25,25,25,25,25],'감속','달빛 공명',4,(e,t)=>e.hp<t.hp],
  ['foieOpera',7,'straightFlush',[68,31,2,47,8],'속사','오페라 변주',6,(e,t)=>e.type!==t.type],
  ['azureDragon',8,'straightFlush',[50,49,24,10,54],'광역','청해 역류',5,(e,t)=>e!==t&&e.type===t.type],
  ['scarletPearl',8,'5',[16,16,16,16,16],'보스','일식 개화',7,e=>e.hp>=e.max*.25&&e.hp<=e.max*.75]
 ];
 const power={속사:17.8,화력:32.2,방깎:29.7,보스:33,감속:28,광역:31.4};
 const recipes=rows.map(([id,highGrade,key,hand,role,skillName,period,select],i)=>({
  id,highGrade,key,hand,role,skillName,period,select,skill:'haute_'+id,
  name:(highGrade===8?'전설 ':'')+'★'+highGrade+' · ??? 미공개 '+String(i+1).padStart(2,'0'),
  need:[...new Set(hand)],power:power[role],icon:'？'
 }));
 const ids=new Map(recipes.map((r,i)=>[r.id,i]));
 function portrait(id){
  if(!ids.has(id))return '';
  // Silhouette of approved existing artwork only.
  return '<span class="piece dishArt highSecret" aria-hidden="true" style="display:inline-block;vertical-align:middle;background:url(guardian-actions.webp) 0 '+(ids.get(id)%4*100/3)+'% / 200% 400% no-repeat;filter:brightness(0)!important"></span>';
 }
 function matches(r,hand){
  return rankKey(hand)===r.key&&r.hand.length===hand.length&&!recipeDeficit(r,hand).length;
 }
 // A single echo per cycle. The first qualifying living enemy intercepts the
 // echo, otherwise the current target receives it. Never multiply by crowd size.
 function strike(s,u,r,target,damage,hit){
  u.hauteBeat=(u.hauteBeat||0)+1;
  if(u.hauteBeat<r.period)return;
  u.hauteBeat=0;
  const recipient=s.enemies.find(e=>e.hp>0&&r.select(e,target))||target;
  hit(recipient,damage*.056*r.period);
 }
 globalThis.highKitchen={recipes,portrait,matches,strike};
})();
