// Include all enemy factors used by estimate. Four enemies saturate splash.
let pressedThreat=null,displayedThreat=null;
function threatKey(s){
 if(pressedThreat?.state===s)return pressedThreat.key;
 return Math.min(4,s.enemies.length)+4*Number(s.enemies.some(e=>e.type==='boss'))+8*Number(s.enemies.some(e=>e.type==='armor'));
}
// Keep recommendations stable between finger-down and the corresponding click.
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest?.('#recipes,#suggestPairs,#cook')||!player)return;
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
 return ({'광역':'주변 최대 3명 추가타','속사':'0.4초마다 공격','방깎':'방어 무시','보스':'보스 우선 ×1.65','감속':'1.7초 둔화','경제':s.economy==='kill'?'12%로 코인 +1':'단일 공격','화력':'단일 화력'})[r.role]||'단일 공격';
}
function estimate(r,p,s){
 const boss=s.enemies.some(e=>e.type==='boss');
 const armor=s.enemies.some(e=>e.type==='armor');
 const factor=r.role==='보스'&&boss?1.65:r.role==='광역'?1+.21*Math.min(3,Math.max(0,s.enemies.length-1)):r.role==='방깎'&&armor?1.22:r.role==='감속'?1.08:1;
 return p*factor/(r.role==='속사'?.4:.7);
}
function cookingChoices(s,options){
 if(!s.hand)return [];
 const bonus=rank(s.hand)[1]*(s.joker==='gold'?2:1),quality=modifiers(s.hand).quality;
 return options.map(r=>{
  const grade=cookGrade(r,s.hand),power=attackPower({id:r.id,grade,bonus,quality});
  const g=grade===2&&guardians.find(g=>g.sources.includes(r.id));
  const ready=g&&s.board.some(u=>u?.grade===2&&u.id===r.id);
  return {r,grade,power,g,ready,score:estimate(r,power,s)*(ready?1.2:1)};
 }).sort((a,b)=>b.score-a.score);
}
// Sample enemy pressure when the board changes. Never move a potential
// target just because enemies spawned, died or changed the splash estimate.
let pairKey='',pairBoardKey='',rankedPairs=[];
function suggestPairs(s,pairs){
 const box=$('suggestPairs');
 const boardKey=JSON.stringify([s.board.map(u=>u&&[u.uid,u.grade,u.bonus,u.quality]),s.mergeSpice,ended]);
 const key=boardKey+':'+selected;
 if(key===pairKey)return;
 if(!pairKey||pairBoardKey!==boardKey){
  pairBoardKey=boardKey;
  rankedPairs=pairs.map(({a,b,p})=>{
   const x=s.board[a],y=s.board[b],r=dish(p.id);
   const power=attackPower({...p,quality:Math.max(x.quality||0,y.quality||0)});
   const gain=estimate(r,power,s)-estimate(dish(x.id),attackPower(x),s)-estimate(dish(y.id),attackPower(y),s);
   return {a,b,p,x,y,r,power,gain};
  }).sort((a,b)=>Number(!!b.r.sources)-Number(!!a.r.sources)||b.gain-a.gain);
 }
 pairKey=key;box.replaceChildren();
 const relevant=rankedPairs.filter(q=>selected<0||q.a===selected||q.b===selected);
 const fallback=selected>=0&&!relevant.length;
 const list=fallback?rankedPairs:relevant;
 const chosen=s.board[selected];
 const reason=chosen?.grade>=9?'최대 등급':chosen?'G'+chosen.grade+' 짝 없음':'합성할 짝 없음';
 box.combineLabel=fallback?reason+(list.length?' · 다른 '+list.length+'쌍':' · 조합 보기'):pairs.length?'전체 합성 '+pairs.length+'쌍':'합성 · 같은 등급 필요';
 box.hidden=!list.length;
 for(const [i,{a,b,p,x,y,r,power,gain}] of list.slice(0,4).entries()){
  const el=document.createElement('button');
  const best=!i&&(r.sources||gain>0||free(s)<0);
  el.className=[best?'suggestBest':'',p.hidden?'hiddenPairCue':''].filter(Boolean).join(' ');
  el.innerHTML='<b>'+(fallback?'다른 조합 · ':best?'추천 · ':'')+(p.hidden?'✦ 히든 조합':resultArt(r,p.grade)+' '+r.name)+' G'+p.grade+'</b><small>'+dish(x.id).name+' + '+dish(y.id).name+'</small><small>'+(p.hidden?'결과 확인':trait(r,s)+' · 공격 '+Math.round(power))+'</small>';
  el.onclick=()=>{if(s!==player||pairKey!==key||ended||modal||s.board[a]!==x||s.board[b]!==y)return;selected=selected===b?b:a;chooseCell(selected===a?b:a,fallback)};
  box.append(el);
 }
 box.scrollLeft=0;
}
