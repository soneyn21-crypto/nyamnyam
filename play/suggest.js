// Include all enemy factors used by estimate. Four enemies saturate splash.
let pressedThreat=null,displayedThreat=null;
// The active boss shell changes effective damage, even with no armor-type enemies.
function shellOnly(s){const live=s.enemies.filter(e=>e.hp>0);return live.length===1&&live[0].type==='boss'&&s.time<live[0].shellUntil?live[0]:null}
function threatKey(s){
 if(pressedThreat?.state===s)return pressedThreat.key;
 return Math.min(4,s.enemies.length)+4*Number(s.enemies.some(e=>e.type==='boss'))+8*Number(s.enemies.some(e=>e.type==='armor'))+32*Number(!!shellOnly(s));
}
// Keep recommendations stable between finger-down and the corresponding click.
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest?.('#recipes,#cook')||!player)return;
 if(pressedThreat?.state!==player){
  pressedThreat={state:player,key:displayedThreat?.state===player?displayedThreat.key:threatKey(player),pointers:new Map()};
 }
 // Each press gets its own token even if the browser recycles the pointer id.
 pressedThreat.pointers.set(e.pointerId,{});
},true);
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{
 const held=pressedThreat,id=e.pointerId,token=held?.pointers.get(id);
 if(!token)return;
 const release=()=>{
  if(pressedThreat!==held||held.pointers.get(id)!==token)return;
  held.pointers.delete(id);
  if(!held.pointers.size)pressedThreat=null;
 };
 if(event==='pointercancel')release();else setTimeout(release,0);
},true);
function releaseThreat(){pressedThreat=null}
document.addEventListener('visibilitychange',releaseThreat,true);
globalThis.addEventListener?.('blur',releaseThreat);
globalThis.addEventListener?.('pagehide',releaseThreat);
function trait(r,s){
 if(r.highGrade)return r.skillName+' · '+r.period+'타마다 '+r.pattern[0]+' 우선 추가타';
 const base=({'광역':turnBattle(s)?'주변 최대 11명 추가타':'주변 최대 3명 추가타','속사':baseUnitInterval(r).toFixed(2)+'초마다 기본 공격','방깎':RECIPE_LAB&&!tutorialActive?'갑옷 무시 · 2초간 막히는 피해의 25% 회복(중첩 없음)':'갑옷이 두꺼운 적에게 강해요','보스':turnBattle(s)?'보스·정예 우선 ×2.4':'보스 우선 ×1.65','감속':RECIPE_LAB&&!tutorialActive?'이동속도 55% · 보스 72% · 1.7초':'맞은 적 이동속도 55% · 1.7초','경제':s.economy==='kill'?'12%로 +100G':'단일 공격','지원':RECIPE_LAB&&!tutorialActive?'다른 아군 피해 8% 증가 · 중첩 없음':'단일 공격','화력':'단일 화력'})[r.role]||'단일 공격';const extra=r.skill||r.signature?skillText(r,s):'';return extra?(r.skill==='support'?extra:base+' · '+extra):base;
}
function estimate(r,p,s){
 if(typeof combatRecipeScore==='function'&&RECIPE_LAB&&!tutorialActive)return combatRecipeScore(r,p,s);
 const shell=shellOnly(s);
 if(shell)return p*(r.role==='방깎'?1:stageArmor(s,shell))*(r.role==='보스'?1.65:r.role==='감속'?1.08:1)/(r.role==='속사'?.4:.7);
 const boss=s.enemies.some(e=>e.type==='boss');
 const armor=s.enemies.some(e=>e.type==='armor');
 const factor=r.role==='보스'&&(boss||turnBattle(s)&&armor)?(turnBattle(s)?2.4:1.65):r.role==='광역'?1+.21*Math.min(turnBattle(s)?11:3,Math.max(0,s.enemies.length-1)):r.role==='방깎'&&armor?1.22:r.role==='감속'?1.08:1;
 return p*factor/(r.role==='속사'?.4:.7);
}
function cookingChoices(s,options){
 if(!s.hand)return [];
 const bonus=rank(s.hand)[1]*(s.joker==='gold'?2:1),material=modifiers(s.hand),quality=material.quality,profile=RECIPE_LAB?combatProfile(s):undefined;
 return options.map(r=>{
  const grade=cookGrade(r,s.hand),power=attackPower({id:r.id,grade,bonus,quality});
  const g=grade===2&&guardians.find(g=>g.sources.includes(r.id));
  const ready=g&&s.board.some(u=>u?.grade===2&&!u.mergeLocked&&u.id===r.id);
  return {r,grade,power,g,ready,score:handRecipeScore(s,r,s.hand,profile)*(ready?1.2:1)};
 }).sort((a,b)=>(b.r.highGrade||0)-(a.r.highGrade||0)||b.score-a.score);
}
// Sample enemy pressure when the board changes. Never move a potential
// target just because enemies spawned, died or changed the splash estimate.
let pairKey='',pairBoardKey='',rankedPairs=[],pairOwner=null;
 const hiddenPulseSeen=new WeakMap();
 function hiddenCueClass(s,a,b,consume=true){
  const x=s.board[a],y=s.board[b];
  if(s.status!=='live'||ended||!x||!y)return 'hiddenReady';
  let seen=hiddenPulseSeen.get(s);
  if(!seen){seen=new Set();hiddenPulseSeen.set(s,seen)}
  const key=x.uid<y.uid?x.uid+':'+y.uid:y.uid+':'+x.uid;
  if(seen.has(key))return 'hiddenReady';
  if(!consume)return 'hiddenReady';
  seen.add(key);
  return 'hiddenReady hiddenPulse';
 }
function getAdvice(s,api){
 const board=s.board.filter(Boolean),n=board.length,live=s.enemies.filter(e=>e.hp>0),role=k=>board.filter(u=>api.dish(u.id).role===k).length,kind=s.economy,hand=s.hand||[],groups=new Map();for(const m of hand)groups.set(m,(groups.get(m)||0)+1);
 const boss=live.some(e=>e.type==='boss'),shell=live.some(e=>e.type==='boss'&&s.time<e.shellUntil),armor=live.some(e=>e.type==='armor'),fast=live.filter(e=>e.type==='fast').length;
 const pairs=api.pairs(s),candidates=[];
 const add=(key,priority,text,why)=>candidates.push({key,priority,text,why});
 if(shell&&!role("방깎"))add("shell",96,"보스가 갑옷을 입었어요. 방어 무시 공격을 찾아보세요.","보스 갑옷");
 if(boss&&!role("보스"))add("boss",90,"보스가 등장했어요. 보스를 우선 공격하는 요리몬도 좋은 선택이에요.","보스 등장");
 if(armor&&!role("방깎"))add("armor",80,"방어형 적이 보여요. 방어를 무시하는 공격이 도움이 돼요.","방어형 적");
 if(live.length>=4&&!role("광역"))add("area",78,"적이 몰리면 여러 대상을 때리는 광역 요리몬을 섞어보세요.","군중 증가");
 if(fast>=2&&!role("속사"))add("rapid",73,"빠른 적이 늘었어요. 연사형은 공격 기회를 자주 얻어요.","속도형 적");
 if(live.length>=5&&!role("감속"))add("slow",62,"감속 요리몬으로 적의 이동을 늦춰보세요. 감속 자체가 처치를 대신하진 않아요.","감속 역할 없음");
 if(kind==="kill"&&s.coins<api.rollCost(s)&&!role("경제")&&n>0)add("income",70,"코인이 부족해요. 처치 보상과 코인 수급형을 활용해보세요.","코인 부족");
 if(kind==="fixed"&&s.draws>=2)add("fixed",70,"이번 웨이브의 장보기를 다 썼어요. 다음 웨이브에 다시 공급돼요.","단계 공급 한도");
 if(hand.length&&[...groups.values()].some(v=>v>=2)&&s.hold.length===0&&api.canReroll(s)&&s.coins>=api.rerollCost(s))add("hold",67,"같은 재료를 남겨두고 다시 받으면 더 높은 족보에 도전할 수 있어요. 비용도 확인하세요.","반복 재료 존재");
 if(s.joker==="gold"&&hand.length)add("gold",65,"황금 조커는 다음 요리의 족보 보너스를 두 배로 만들어요. 좋은 패에 쓰면 효과가 커요.","황금 조커 보유");
 if(s.joker==="wild"&&hand.length)add("wild",69,"만능 재료는 한 칸을 원하는 재료로 바꿀 수 있어요. 목표 요리나 족보를 노려보세요.","만능 재료 보유");
 if(pairs.length&&n<=8&&n>1)add("keep",56,"빈칸이 넉넉해요. 지금 합치지 않고 여러 요리몬을 유지하는 것도 전략이에요.","전장 여유");
 if(n>0&&new Set(board.map(u=>api.dish(u.id).role)).size<=2&&n>=5)add("mix",45,"공격 방식이 비슷한 요리몬이 많아요. 다른 역할을 한 마리 섞어보세요.","역할 집중");
 if(!s.cooks)add("start",60,"먼저 재료를 받아 요리몬을 한 마리 만들어보세요.","첫 조리 전");
 return candidates.sort((a,b)=>b.priority-a.priority||a.key.localeCompare(b.key));
}
function nextHint(s,tracker,api){
 if(tracker.owner!==s){tracker.owner=s;tracker.last=-Infinity;tracker.checked=-Infinity;tracker.seen=new Set();tracker.key="";tracker.value=null}
 if(s.status!=="live"||s.time>180)return null;
 if(s.time-tracker.checked<1)return tracker.value;
 tracker.checked=s.time;
 const available=getAdvice(s,api);
 if(tracker.value&&!available.some(q=>q.key===tracker.key)){tracker.value=null;tracker.key=""}
 if(s.time-tracker.last<14)return tracker.value;
 const a=available.find(q=>!tracker.seen.has(q.key));
 if(!a)return tracker.value;
 tracker.last=s.time;tracker.seen.add(a.key);tracker.key=a.key;tracker.value=a;return a
}
const strategyTracker={};
const strategyAPI={dish:id=>dish(id),pairs:s=>pairOptions(s),rollCost:s=>rollCost(s),rerollCost:s=>rerollCost(s),canReroll:s=>canReroll(s)};
function renderStrategyTip(s){const el=$('strategyTip');if(!el)return;if(ended||s.status!=='live'||!showHints){el.hidden=true;return}const a=nextHint(s,strategyTracker,strategyAPI);if(!a){el.hidden=true;return}if(el.dataset.tip!==a.key||el.hidden){el.dataset.tip=a.key;el.textContent='꿀팁 · '+a.text;el.hidden=false}}
