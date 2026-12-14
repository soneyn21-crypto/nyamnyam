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
 // Priority, number of recipients, and proportion reserved for the primary target.
 const patterns={
  thermidor:['장갑 균열',1,0],pekingDuck:['앞선 적 둘',2,0],blackRisotto:['후열 셋',3,.4],
  wagyu:['체력 75% 초과',1,.5],blini:['체력 25% 이하',2,0],bouillabaisse:['입구의 적 넷',4,0],
  bisqueRamen:['빠른 적 셋',3,.25],imperialSoup:['보스 집중',1,0],lambCrown:['출구 쪽 둘',2,.5],
  porcini:['길 중앙 넷',4,.5],tunaRose:['교차 순번 둘',2,.25],goldCrab:['체력이 더 많은 적',1,.25],
  abaloneMoon:['체력이 더 적은 적 셋',3,0],foieOpera:['다른 종류 넷',4,.25],
  azureDragon:['같은 종류 여섯',6,0],scarletPearl:['체력 25~75%인 적 둘',2,.7]
 };
 // 12/14 원화 도착분은 이름·그림 공개(Arena 원화 → evo-hq-r08-<id>.webp)
 const REVEALED={scarletPearl:'홍옥 캐비어 연회',thermidor:'랍스터 테르미도르',pekingDuck:'북경오리',blackRisotto:'흑트러플 리소토',wagyu:'와규 스테이크',blini:'캐비어 블리니',bouillabaisse:'부야베스',bisqueRamen:'랍스터 비스크 라멘',imperialSoup:'불도장',lambCrown:'허브 램 크라운',goldCrab:'황금 게찜',porcini:'포르치니 커리',tunaRose:'참치 장미 사시미',foieOpera:'푸아그라 오페라',abaloneMoon:'달빛 전복',azureDragon:'청룡 해물연회'};
 const recipes=rows.map(([id,highGrade,key,hand,role,skillName,period,select],i)=>({
  id,highGrade,key,hand,role,skillName,period,select,pattern:patterns[id],skill:'haute_'+id,
  name:REVEALED[id]||((highGrade===8?'전설 ':'')+'★'+highGrade+' · ??? 미공개 '+String(i+1).padStart(2,'0')),
  need:[...new Set(hand)],power:power[role],icon:'？'
 }));
 const ids=new Map(recipes.map((r,i)=>[r.id,i]));
 function portrait(id){
  if(!ids.has(id)||REVEALED[id])return '';
  // Silhouette of approved existing artwork only.
  return '<span class="piece dishArt highSecret" aria-hidden="true" style="display:inline-block;vertical-align:middle;background:url(guardian-actions.webp) 0 '+(ids.get(id)%4*100/3)+'% / 200% 400% no-repeat;filter:brightness(0)!important"></span>';
 }
 function matches(r,hand){
  return rankKey(hand)===r.key&&r.hand.length===hand.length&&!recipeDeficit(r,hand).length;
 }
 // Divide a fixed damage budget. A lone opponent takes the entire pulse.
 function strike(s,u,r,target,damage,hit){
  u.hauteBeat=(u.hauteBeat||0)+1;
  if(u.hauteBeat<r.period)return;
  u.hauteBeat=0;
  const [,limit,share]=r.pattern,others=[];
  for(const e of s.enemies){
   if(e===target||e.hp<=0||!r.select(e,target))continue;
   others.push(e);
   if(others.length===limit)break;
  }
  const total=damage*.056*r.period;
  if(!others.length){hit(target,total);return}
  const main=target.hp>0?total*share:0;
  if(main)hit(target,main);
  for(const e of others)hit(e,(total-main)/others.length,target,'splash');
 }
 globalThis.highKitchen={recipes,portrait,matches,strike};
})();
