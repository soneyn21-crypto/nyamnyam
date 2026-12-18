// Solve a rectangular minimum-cost assignment, one unit per slot.
// The solver runs once per request. It never changes combat RNG or the unit objects.
(()=>{
 function assign(cost){
  const n=cost.length,m=cost[0]?.length||0;
  const u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),via=Array(m+1).fill(0);
  for(let i=1;i<=n;i++){
   p[0]=i;
   let j=0;
   const seen=Array(m+1).fill(false),min=Array(m+1).fill(Infinity);
   do{
    seen[j]=true;
    const row=p[j];
    let delta=Infinity,next=0;
    for(let k=1;k<=m;k++)if(!seen[k]){
     const score=cost[row-1][k-1]-u[row]-v[k];
     if(score<min[k]){min[k]=score;via[k]=j}
     if(min[k]<delta){delta=min[k];next=k}
    }
    for(let k=0;k<=m;k++){
     if(seen[k]){u[p[k]]+=delta;v[k]-=delta}
     else min[k]-=delta;
    }
    j=next;
   }while(p[j]);
   do{const next=via[j];p[j]=p[next];j=next}while(j);
  }
  return p.slice(1).map(row=>row-1);
 }
 const geometry=new Map();
 function coverage(slot,reach){
  const key=slot+':'+reach;
  if(geometry.has(key))return geometry.get(key);
  const box=rangeBox(slot,reach);
  if(!box.tiles)return 0;
  // Sample time on the track. The first quarter is the top lane, where every pack arrives.
  let hits=0;
  for(let k=0;k<96;k++){
   if(box.onPath(k/96))hits+=k<24?1.6:1;
  }
  geometry.set(key,hits);
  return hits;
 }
 function plan(board){
  const units=board.filter(Boolean);
  const costs=units.map(unit=>{
   const r=dish(unit.id),range=unitRange(unit);
   const area=r.role==='광역'||r.profile?.targets;
   const support=r.role==='지원'||r.skill==='support';
   return board.map((_,slot)=>{
    const dx=Math.abs(slot%BOARD_COLUMNS-(BOARD_COLUMNS-1)/2),dy=Math.abs(Math.floor(slot/BOARD_COLUMNS)-(BOARD_ROWS-1)/2);
    const center=dx+dy,corner=(BOARD_COLUMNS+BOARD_ROWS-2)/2-center;
    const hits=coverage(slot,range);
    // A cell that can never touch the track is always the last resort.
    let cost=hits?-hits*(1+.25*unit.grade):1000;
    if(range<2)cost-=center*4;
    if(range>=3)cost+=center*10;
    if(area)cost+=corner*13;
    if(support)cost+=center*21;
    if(board[slot]===unit)cost-=.01;
    return cost;
   });
  });
  return units.length?assign(costs).map(i=>units[i]??null):board.slice();
 }
 let undo=null;
 const same=(a,b)=>a.length===b.length&&a.every((unit,i)=>b[i]===unit);
 function valid(s){
  return undo?.owner===s&&undo.wave===s.wave&&same(undo.after,s.board);
 }
 function move(s){
  if(!globalThis.stdWallet?.formation||s!==player||s.status!=='live'||!stdTurn.on()||stdTurn.phase!=='prep'||stdTurn.handLocked()||modal||paused||ended||dragRange||globalThis.summonCine?.active)return;
  const before=s.board.slice(),back=valid(s),after=back?undo.before:plan(before);
  if(!back&&same(before,after)){battleMoment('배치 완료','현재 배치를 유지해요');return}
  const animate=!globalThis.stdPower?.low&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rects=animate?grids.map(cell=>cell.getBoundingClientRect()):null;
  undo=back?null:{owner:s,wave:s.wave,before,after};
  s.board.splice(0,s.board.length,...after);
  selected=-1;lastPanel='';clearPoses();render();
  if(animate)after.forEach((unit,i)=>{
   if(!unit||unit===before[i])return;
   const from=rects[before.indexOf(unit)],to=rects[i];
   grids[i].querySelector('.food')?.animate([{translate:(from.left-to.left)+'px '+(from.top-to.top)+'px'},{translate:'0 0'}],
     {duration:220,easing:'ease-out'});
  });
 }
 let dock,button;
 function clear(){
  undo=null;
  if(!dock)return;
  const guide=document.getElementById('contextGuide');
  if(dock.contains(guide))document.querySelector('#field .track').before(guide);
  document.getElementById('versusFields').before(document.getElementById('unitInspectBar'));
  dock.remove();dock=button=null;
 }
 function update(s){
  if(!globalThis.stdWallet?.formation||stdTurn.phase!=='prep'||stdTurn.handLocked()){
   clear();return;
  }
  if(!valid(s))undo=null;
  if(!dock){
   dock=document.createElement('div');dock.id='formationDock';
   button=document.createElement('button');button.id='autoArrange';button.type='button';
   button.innerHTML='<img src="art/kitchen/formation.webp" alt=""><span aria-hidden="true">↶</span><b></b>';
   button.onclick=e=>{e.stopPropagation();move(player);update(player)};
   dock.append(button,document.getElementById('contextGuide'),document.getElementById('unitInspectBar'));
   document.getElementById('versusFields').after(dock);
  }
  const label=undo?'되돌리기':'자동 배치';
  if(button.title!==label){
   button.querySelector('b').textContent=label;button.title=label;button.setAttribute('aria-label',label);
   button.dataset.undo=String(!!undo);
  }
  const disabled=!s.board.some(Boolean);
  if(button.disabled!==disabled)button.disabled=disabled;
 }
 globalThis.boardFormation={plan,update,clear};
})();
