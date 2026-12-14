// Offline only. Sample equal time intervals along the real lane, including corners.
() => {
 dish('raw0');
 const s=player=state(1214);
 s.chef=null;s.time=10;s.stageNo=s.levelNo=1;
 const K=1024, path=Array.from({length:K},(_,j)=>({uid:j,hp:1e8,d:(j+.5)/K}));
 const slots=Array.from({length:N},(_,i)=>i);
 const masks=[1,2,3].map(n=>slots.map(i=>path.map(e=>rangeBox(i,n).onPath(e.d))));
 const average=a=>a.reduce((t,v)=>t+v,0)/a.length;
 const cover=masks.map(mask=>average(mask.map(average)));
 // Place a reference ally on each orthogonal neighbour. Average three attack bands.
 const overlap=masks.map(mask=>average(slots.map(i=>slots.filter(j=>strategyAdjacent(i,j))
  .reduce((a,j)=>a+average(masks.map(other=>average(mask[i].map((hit,k)=>+(hit&&other[j][k]))))),0))));
 const allyCover=average(slots.map(i=>slots.filter(j=>strategyAdjacent(i,j)).length))*average(cover);
 const skills=new Map();
 function coverage(spec){
  if(!skills.has(spec.reach))skills.set(spec.reach,
   average(slots.map(i=>average(path.map(e=>+!!skillRange.locate(i,spec,[e]))))));
  return skills.get(spec.reach);
 }
 const result=[];
 for(const r of dishIndex.values()){
  if(globalThis.foodArtPending?.(r.id))continue;
  const raw=r.id.startsWith('raw'),p=r.profile;
  const rarity=raw?'재료'+VALUE[r.need[0]]:recipeRarity(r)||'일반';
  const u=makeUnit(r,3,0);
  u.collectionBoost=1;
  s.board.fill(null);s.board[0]=u;
  const spec=r.signature||{}, proc=spec.strength/100/spec.every||0;
  const interval=unitInterval(r,s,u);
  let direct=0,secondary=0,shred=0;
  for(const [type,weight] of [['normal',.6],['armor',.25],['boss',.15]]){
   const e={type,uid:1,d:.2,hp:1e8,max:1e8};
   const base=stageArmor(s,e);
   const damage=unitStrikeDamage(s,u,r,e,1);
   const group=Array.from({length:6},(_,i)=>({...e,uid:i+2,d:.21+i*.003}));
   s.enemies=[e,...group];s.zones=[];
   unitIdentity.spread(s,u,r,e,s.enemies,1,(_,v)=>secondary+=weight*v);
   stdTurn.season(s,0,u,r,e,damage,s.enemies);
   const fire=e.flames?.length?.12*Math.min(3,5*interval):0;
   const extra=(r.highGrade?.056:0)+(p.kind==='insect'?.12:0)+fire+
    (r.skill==='burst'?.15:r.skill==='boss'&&type==='boss'?.15:r.skill==='burn'?.12*Math.min(2,interval):0);
   direct+=weight*damage*(1+extra);
   if(RECIPE_LAB&&r.role==='방깎')applyArmorShred(s,e,.25);
   else if(spec.effect==='peel')applyArmorShred(s,e,spec.strength/100);
   shred+=weight*(stageArmor(s,e)-base);
  }
  if(['echo','burst','hunt'].includes(spec.effect))direct+=proc*(spec.effect==='hunt'?.15:1);
  if(spec.effect==='burn')direct+=proc*Math.min(2,interval*spec.every);
  if(['spread','pierce','chain'].includes(spec.effect))secondary+=proc*(spec.effect==='spread'?3:2);
  const aura=extraSupport(s,{id:'ramen'})-1;
  for(const grade of [1,3,6]){
   u.grade=grade;
   const n=unitRange(u),skill=skillRange.describe(r,grade);
   result.push({id:r.id,name:r.name,rarity,role:r.role,grade,n,skill:skill.kind,reach:skill.reach||0,
    c:cover[n-1],cs:coverage(skill),joint:overlap[n-1],allyCover,shred,aura,
    mark:r.skill==='mark'||spec.effect==='mark',slow:r.role==='감속'?1.7:p.kind==='sweet'?.48:
     r.skill==='zone'||p.kind==='soup'?.4:['chill','frost'].includes(spec.effect)?spec.strength/10:0,
    sig:spec.effect,every:spec.every||1,proc,direct,secondary,
    attack:attackPower(u)/unitGradeFactor(grade),interval:unitInterval(r,s,u)});
  }
 }
 return {result,growth:Array.from({length:9},(_,i)=>unitGradeFactor(i+1)),lab:RECIPE_LAB};
}
