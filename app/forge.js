// ---------- 연성(목표 신수) · 자동 조합 · 재료 잠금 ----------
// 원칙: 소환 등급 확률·피해 계산·과일 코인은 그대로. 바뀌는 것은 "어떤 유닛이 나오느냐(같은 등급 안)"와
//       남는 코인·유닛의 쓰임새(물들이기·연성 게이지)뿐.
// 저장: M.goal(목표 조합 결과 유닛), M.autoCraft('ask'|'auto'|'off'), 판 저장 fg(게이지)·dye(물들이기 횟수)·칸별 잠금

// 연성 조절값 (한곳에 모아 비교 실험 가능하게)
const FGC={unit:{3:15,4:35,5:60,6:80,7:100}, // 바치면 오르는 연성 게이지(%)
 dye:[0,0,60,160,450,1500,4000,9000],         // 물들이기 기본 비용(등급별)
 dyeUp:.5,                                    // 물들이기 할 때마다 비용 증가율
 pick:.4,                                     // 소환 때 같은 등급이면 목표 재료가 나올 확률
 coin:240,coinStep:10,                        // 코인 넣기 기본 비용(10%당) v105: 120→240
 boss1:30,boss:10};                           // 첫 보스·보스 처치 게이지 v105: 50/20→30/10
const FG_UNIT=FGC.unit,DYE_BASE=FGC.dye;

// 자동 조합 모드에서 목표를 안 정했으면, 가진 신수 카드 중 재료가 가장 많이 모인 조합을 이번 판 목표로 잠깐 잡음 (저장 안 함)
function autoGoal(){if(!G||M.goal||M.autoCraft!=='auto')return null;if(G.agoalT>T&&G.agoal!==undefined)return G.agoal;G.agoalT=T+5;let best=null,bv=-1;
 for(const r of RECIPES){if(r.hid||!recipeOK(r)||U[r.k].g>7||G.cells.some(c=>c&&c.k===r.k))continue;const have=r.need.filter(n=>G.cells.some(c=>c&&c.k===n)).length,v=have*10-U[r.k].g;if(v>bv){bv=v;best=r.k}}
 G.agoal=best;return best}
function goalRecipe(){const k=M&&(M.goal||autoGoal());if(!k)return null;const r=RECIPES.find(x=>x.k===k);return r&&recipeOK(r)?r:null}
// 지금 판에서 조합에 쓸 수 있는 잠기지 않은 재료의 칸 번호. 잠근 최애는 부족 재료를 채운 것으로 세지 않는다.
function _have(k,used){return G.cells.findIndex((c,j)=>c&&c.k===k&&!c.lock&&!used.includes(j))}
// 목표까지 남은 "맨 아래" 재료 목록: 신수 재료가 없으면 그 신수의 조합식으로 내려가 필요한 것을 찾음
function goalScan(){const r=goalRecipe();if(!r)return {leaves:[],used:[]};const out=[],used=[];
 const walk=(rec,depth)=>{for(const n of rec.need){const i=_have(n,used);if(i>=0){used.push(i);continue}
   const sub=U[n].g>=5&&depth<3?RECIPES.find(x=>x.k===n):null;if(sub)walk(sub,depth+1);else out.push(n)}};
 walk(r,0);return {leaves:out,used}}
function goalLeaves(){return goalScan().leaves}
function goalUsed(i){return goalScan().used.includes(i)}  // 이 칸의 유닛이 목표 재료로 이미 쓰일 예정인지
// 지금 바로 만들 수 있는 목표 경로의 조합 (가장 아래 단계부터)
function goalCraftable(){const r=goalRecipe();if(!r)return null;const st=[r];const seen=new Set();
 while(st.length){const rec=st.pop();if(seen.has(rec.k))continue;seen.add(rec.k);if(canCraftFree(rec))return rec;const used=[];for(const n of rec.need){const i=_have(n,used);if(i>=0){used.push(i);continue}if(U[n].g>=5){const sub=RECIPES.find(x=>x.k===n);if(sub&&recipeOK(sub))st.push(sub)}}}
 return null}
// 잠긴 유닛은 자동으로 재료에 쓰지 않음 (사람이 직접 누르는 조합은 그대로 가능)
function canCraftFree(r,avoid){if(!recipeOK(r)||G.coins<r.c)return null;const used=[];for(const n of r.need){const i=G.cells.findIndex((c,j)=>c&&c.k===n&&!c.lock&&!used.includes(j)&&!(avoid&&avoid.includes(j)));if(i<0)return null;used.push(i)}return used}
function craftAvoid(r){return goalRecipe()?goalScan().used:[]}
function craftFree(r,avoid){const u=canCraftFree(r,avoid);if(!u)return false;G.coins-=r.c;if(!M.un.includes(r.k)){M.un.push(r.k);saveMeta()}u.forEach(i=>G.cells[i]=null);putUnit(u[0],r.k);SFX.win();const[x,y]=cellC(u[0]);fx(x,y,'fx_firework',120,.9);G.st.crafts=(G.st.crafts||0)+1;return true}

// 소환: 등급은 원래 확률 그대로, 같은 등급 안에서만 목표 재료 쪽으로 기울임
function forgePick(g){const L=goalLeaves().filter(k=>U[k].g===g&&deckOf(g).includes(k));if(!L.length||GR()>=FGC.pick)return null;return L[Math.floor(GR()*L.length)]}

// 물들이기: 같은 등급 유닛을 목표 재료로 바꿈 (코인 소모, 쓸수록 비싸짐)
function dyeCost(g){return Math.round((FGC.dye[g]||0)*(1+FGC.dyeUp*(G.dye||0))*(1+G.r/60))}
function dyeTargets(i){const c=G.cells[i];if(!c||c.lock)return [];const g=U[c.k].g;const S=goalScan(),L=S.leaves;if(S.used.includes(i))return [];const cnt={};L.filter(k=>U[k].g===g).forEach(k=>cnt[k]=(cnt[k]||0)+1);return Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])}
function dyeUnit(i,k){const c=G.cells[i];if(!c)return false;const cost=dyeCost(U[c.k].g);if(G.coins<cost)return false;G.coins-=cost;G.dye=(G.dye||0)+1;const st=c.st;G.cells[i]=null;const ni=putUnit(i,k,1);if(ni<0)return true;G.cells[ni].st=st;i=ni;const[x,y]=cellC(i);fx(x,y,'fx_firework',90,.7);txt(x,y-36,U[k].n+'(으)로!',GC[U[k].g],16,1.2);SFX.merge();return true}

// 연성 게이지: 유닛을 바치거나 코인을 넣으면 차고, 다 차면 목표 재료 하나가 확정으로 나옴
function fgCoinCost(){return Math.round(FGC.coin*(1+G.r/25))} // 10%당
function fgAdd(v,why){G.fg=Math.min(100,(G.fg||0)+v);if(why)txt(200,PT-40,why+' · 연성 '+Math.floor(G.fg)+'%','#c79bff',15,1.4);if(G.fg>=100)fgFire()}
function offerUnit(i){const c=G.cells[i];if(!c||c.lock||goalUsed(i))return false;const g=U[c.k].g,v=FGC.unit[g];if(!v)return false;G.cells[i]=null;const[x,y]=cellC(i);fx(x,y,'fx_spark',80,.6);fgAdd(v,U[c.k].n+' 바침');return true}
function fgFire(){const L=goalLeaves();let k=null;
 if(L.length){const top=Math.max(...L.map(n=>U[n].g));const c=L.filter(n=>U[n].g===top);k=c[Math.floor(GR()*c.length)]}
 else if(!goalRecipe()){const d=deckOf(LEG);if(d.length)k=d[Math.floor(GR()*d.length)]}
 if(!k){G.fg=100;return} // 목표 재료가 다 모였으면 게이지를 꽉 찬 채로 둠
 let i=emptyCell();if(i<0){const US=goalScan().used;let best=-1,bv=1e9;G.cells.forEach((c,j)=>{if(!c||c.lock||US.includes(j))return;const v=U[c.k].g*10+(c.st||1);if(v<bv){bv=v;best=j}});if(best<0){G.fg=100;return}const old=G.cells[best];G.coins+=sellVal(U[old.k].g);i=best}
 G.fg=0;putUnit(i,k);const[x,y]=cellC(i);fx(x,y,'fx_firework',130,.9);txt(x,y-44,'연성 완료! '+U[k].n,GC[U[k].g],18,1.6);SFX.jack()}
function forgeBoss(first){fgAdd(first?FGC.boss1:FGC.boss,first?'첫 보스 처치':'보스 처치')}

// 자동 모드에서 조합을 어떻게 할지: ask(멈추고 묻기·기존) / auto(알아서) / off(조합 안 하고 계속 뽑기)
function forgeAuto(){let mode=M.autoCraft||'ask';if(mode==='auto'&&typeof autoOK==='function'&&!autoOK('autoCraftAuto'))mode='ask';
 if(mode==='auto'){const gc=goalCraftable(),av=gc?null:craftAvoid(),r=gc||RECIPES.find(x=>!x.hid&&canCraftFree(x,av)&&!(G.autoSkip||[]).includes(x.k));if(r&&craftFree(r,av)){toast(U[r.k].n+' 자동 조합!',1.6);return true}
  // 판이 꽉 차고 할 일이 없을 때 남는 코인을 쓰는 곳: 물들이기 → 연성 게이지
  const full=!G.cells.some(c=>!c),idle=full&&!mergeCount();
  if(idle&&goalRecipe()){for(let i=0;i<NC();i++){const t=dyeTargets(i);if(t.length&&G.coins>=dyeCost(U[G.cells[i].k].g)+sumCost()*2){dyeUnit(i,t[0]);return true}}
   if(G.coins>=fgCoinCost()+sumCost()*3&&G.fg<100){G.coins-=fgCoinCost();fgAdd(10);return true}}
  return false}
 if(mode==='off')return false;
 const cr=RECIPES.find(r=>!(G.autoSkip||[]).includes(r.k)&&recipeOK(r)&&canCraft(r));
 if(cr){G.auto=false;banner('조합할 수 있어요! '+(U[cr.k]?U[cr.k].n+' · ':'')+'자동을 멈췄어요','#ffbf2f');SFX.warn();if(!G.acHint){G.acHint=1;toast('설정에서 "자동 중 조합: 자동"으로 바꾸면 알아서 만들어요',2.6)}return 'stop'}
 return false}
