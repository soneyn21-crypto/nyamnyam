// A skill selects its own target. Normal attacks, recipe passives and reach stay intact.
(()=>{
 const types={
  strike:['단일',4,3.2],ring:['1칸',3,4],blast:['2칸',4,5.4],
  line:['일직선',5,5],cross:['십자',4,6],fan:['부채꼴',4,4.8],
  zone:['장판',5,6.4],world:['전체',Infinity,16]
 };
 const specials={
  gDragon:'fan',gTiger:'cross',gCloud:'blast',gJelly:'zone',
  thermidor:'strike',pekingDuck:'fan',blackRisotto:'zone',wagyu:'line',blini:'strike',
  bouillabaisse:'fan',bisqueRamen:'line',imperialSoup:'blast',lambCrown:'strike',
  porcini:'zone',tunaRose:'cross',goldCrab:'ring',abaloneMoon:'blast',
  foieOpera:'cross',azureDragon:'fan',scarletPearl:'blast'
 };
 // Base ingredients have no evolved weapon. Match their silhouette and use.
 const ingredients={
  strike:[2,20,21,25,48,54,62,66,67],
  line:[3,9,15,18,24,28,41,49,50],
  fan:[6,10,13,32,33,39,40,45,47,73],
  cross:[4,16,36,51,52,59],
  blast:[5,22,37,46,60,71],
  zone:[7,12,14,17,19,27,31,34,42,63,68,69,70]
 };
 for(const [kind,ids] of Object.entries(ingredients))for(const id of ids)specials['raw'+id]=kind;
 const storms={gDragon:'fire',gJelly:'magic',gCloud:'holy',gTiger:'ice',
  ex45:'holy',ex46:'fire',ex47:'holy',ex48:'fire',
  goldCrab:'holy',abaloneMoon:'water',foieOpera:'magic',azureDragon:'water',scarletPearl:'fire'};
 const cache=new WeakMap();
 function describe(r,grade){
  const world=grade>=6&&storms[r.id];
  const variants=cache.get(r)||[];
  const slot=world?2:grade>=6?1:0;
  if(variants[slot])return variants[slot];
  const weapon=unitIdentity.form(r.id,grade>=6?7:4);
  const palette=unitIdentity.rows[r.id]?.split(' ')[1];
  const theme=r.name||'';
  const specialElement=r.skill==='burn'||/매운|매콤|김치|고추|카레/.test(theme)?'fire':
   /스무디|화채|빙수|아이스/.test(theme)?'ice':
   /트러플|버섯|뿌리/.test(theme)&&weapon!=='breath'?'nature':null;
  const element=world||specialElement||({D:'fire',R:'fire',O:'fire',S:'water',G:'nature',I:'ice',V:'magic',P:'magic',W:'holy'})[palette]||'earth';
  const kind=world?'world':specials[r.id]||(
   r.skill==='pierce'||r.profile?.kind==='noodle'?'line':
   r.skill==='zone'||r.skill==='burn'||r.profile?.kind==='soup'?'zone':
   weapon==='breath'||weapon==='gust'?'fan':
   r.skill==='chain'||weapon==='twin'?'cross':
   r.role==='보스'||r.skill==='burst'?'strike':
   r.role==='광역'||weapon==='cannon'||weapon==='charge'?'blast':
   weapon==='spear'||weapon==='bow'?'line':
   weapon==='frost'||r.role==='감속'?'zone':
   weapon==='claw'||weapon==='sword'?'fan':
   weapon==='dart'||weapon==='magic'?'strike':'ring');
  const cast=globalThis.nyamUnits?.byId[r.id]?.casts[+(grade>=6)]||{kind,element};
  const [label,reach,cooldown]=types[cast.kind];
  variants[slot]=Object.freeze({...cast,label,reach,cooldown});
  cache.set(r,variants);
  return variants[slot];
 }
 // Geometry is in board tiles. The road is an 84% by 84% rectangle.
 const cell=()=>[rangeX[2]-rangeX[1],rangeY[2]-rangeY[1]];
 function locate(i,spec,enemies){
  const [x,y]=unitCenter(i),[w,h]=cell();
  let target;
  for(const e of enemies){
   if(e.hp<=0||target&&e.d<=target.d)continue;
   const [a,b]=pos(e.d);
   if(Math.hypot((a-x)/w,(b-y)/h)<=spec.reach)target=e;
  }
  if(!target)return;
  const [cx,cy]=pos(target.d);
  return {...spec,x,y,w,h,cx,cy,d:target.d,uid:target.uid,angle:Math.atan2((cy-y)/h,(cx-x)/w)};
 }
 function roadDistance(d){
  const [w,h]=cell(),a=84/w,b=84/h,t=((d%1)+1)%1*4;
  return t<1?t*a:t<2?a+(t-1)*b:t<3?a+b+(t-2)*a:2*a+b+(t-3)*b;
 }
 function roadPoint(start,offset){
  const [w,h]=cell(),a=84/w,b=84/h,total=2*(a+b);
  const l=(roadDistance(start)+offset+total)%total;
  return pos((l<a?l/a:l<a+b?1+(l-a)/b:l<2*a+b?2+(l-a-b)/a:3+(l-2*a-b)/b)/4);
 }
 function covers(c,e){
  if(e.hp<=0)return false;
  if(c.kind==='world')return true;
  if(c.kind==='strike')return e.uid===c.uid;
  const [x,y]=pos(e.d),dx=(x-c.cx)/c.w,dy=(y-c.cy)/c.h;
  switch(c.kind){
   case 'line':return Math.abs(dy)<=.5;
   case 'cross':return Math.abs(dx)<=.5||Math.abs(dy)<=.5;
   case 'zone':{
    const l=Math.abs(roadDistance(e.d)-roadDistance(c.d));
    return Math.min(l,168/c.w+168/c.h-l)<=2;
   }
   case 'fan':{
    const a=(x-c.x)/c.w,b=(y-c.y)/c.h,d=Math.hypot(a,b);
    return d<=c.reach&&a*Math.cos(c.angle)+b*Math.sin(c.angle)>=d*Math.cos(Math.PI/6);
   }
   default:return dx*dx+dy*dy<=(c.kind==='ring'?1:4);
  }
 }
 function pulse(s,i,c,amount,isAI){
  const victims=s.enemies.filter(e=>covers(c,e));
  if(!victims.length)return victims;
  const each=amount/victims.length;
  let shown=0;
  for(const e of victims){
   const loss=dealDamage(e,each);
   // Individual damage always resolves. Limit only secondary number labels.
   if(!isAI&&loss>0&&shown< (s.enemies.length>=80?12:80)){
    const old=s.shots.find(q=>q.enemy===e);
    if(old){
     old.loss+=loss;
     if(old.lines?.length)old.lines.push({loss});
    }
    const q=old||queueHit(s,i,e,null,null,loss,'range');
    if(q&&q.rangeKind!=='world'){q.rangeKind=c.kind;q.rangeElement=c.element}
    shown++;
   }
  }
  return victims;
 }
 function tick(s,dt,isAI){
  if(tutorialActive)return;
  for(let i=0;i<s.board.length;i++){
   const u=s.board[i];if(!u)continue;
   if(u.rangePatch){
    const patch=u.rangePatch;
    patch.wait-=dt;
    if(patch.wait<1e-8){
     pulse(s,i,patch.area,patch.share,isAI);
     patch.wait+=.4;
     if(!--patch.pulses)delete u.rangePatch;
    }
   }
   if(u.rangeWait>0)u.rangeWait-=dt;
   if(!u.rangeEnergy||u.rangeWait>1e-8||strategyFrozen(s,u))continue;
   const spec=describe(dish(u.id),u.grade),area=locate(i,spec,s.enemies);
   if(!area)continue;
   // Share the next authored strike when a normal target is still in reach.
   // A charged skill can also fire independently beyond normal reach.
   if(u.rangeAttackAt!=null&&u.rangeAttackAt!==s.time&&s.enemies.some(e=>e.hp>0&&inUnitRange(i,u,e)))continue;
   const share=u.rangeEnergy/(area.kind==='zone'?5:1);
   u.rangeEnergy=0;u.rangeWait=spec.cooldown;
   if(area.kind==='zone')u.rangePatch={area,share,wait:.4,pulses:4};
   const victims=pulse(s,i,area,share,isAI);
   if(!isAI&&s===player){
    try{globalThis.stdBattleFx?.rangeCast?.(i,u,area,victims)}
    catch(error){console.warn('range effect',error)}
   }
  }
 }
 globalThis.skillRange={describe,locate,covers,roadPoint,tick};
})();
