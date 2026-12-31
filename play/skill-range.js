// A skill selects its own target. Normal attacks, recipe passives and reach stay intact.
(()=>{
 const types={
  strike:['단일',4,3.2],ring:['1칸',3,4],blast:['2칸',4,5.4],
  line:['일직선',5,5],cross:['십자',4,6],fan:['부채꼴',4,4.8],
  zone:['장판',5,6.4],world:['전체',Infinity,16]
 };
 const specials={};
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
 const cache=new WeakMap();
 function describe(r,grade){
  const authored=globalThis.nyamUnits?.byId[r.id]?.casts[+(grade>=6)];
  const variants=cache.get(r)||[];
  const slot=+(grade>=6);
  if(variants[slot])return variants[slot];
  const weapon=unitIdentity.form(r.id,grade>=6?7:4);
  const palette=unitIdentity.rows[r.id]?.split(' ')[1];
  const theme=r.name||'';
  const specialElement=r.skill==='burn'||/매운|매콤|김치|고추|카레/.test(theme)?'fire':
   /스무디|화채|빙수|아이스/.test(theme)?'ice':
   /트러플|버섯|뿌리/.test(theme)&&weapon!=='breath'?'nature':null;
  const element=specialElement||({D:'fire',R:'fire',O:'fire',S:'water',G:'nature',I:'ice',V:'magic',P:'magic',W:'holy'})[palette]||'earth';
  const kind=specials[r.id]||(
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
  const cast=authored||{kind,element};
  const [label,reach,cooldown]=types[cast.kind];
  variants[slot]=Object.freeze({...cast,label,reach,cooldown});
  cache.set(r,variants);
  return variants[slot];
 }
 // Geometry is in board tiles. The road is an 84% by 84% rectangle.
 const cell=()=>[rangeX[2]-rangeX[1],rangeY[2]-rangeY[1]];
 function locate(i,spec,enemies){
  const [x,y]=unitCenter(i,player.board[i]),[w,h]=cell();
  let target;
  for(const e of enemies){
   if(e.hp<=0||target&&e.d<=target.d)continue;
   const t=((e.d%1)+1)%1*4;
   const a=t<1?8+84*t:t<2?92:t<3?92-84*(t-2):8;
   const b=t<1?8:t<2?8+84*(t-1):t<3?92:92-84*(t-3);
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
  const t=((e.d%1)+1)%1*4;
  const x=t<1?8+84*t:t<2?92:t<3?92-84*(t-2):8;
  const y=t<1?8:t<2?8+84*(t-1):t<3?92:92-84*(t-3);
  const dx=(x-c.cx)/c.w,dy=(y-c.cy)/c.h;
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
 // 스킬은 길 위에서 벌어진다(대표 2026-12-31). 요리몬의 물건이 자리에서 뛰어나와(LEAD) 맞는 적들을 앞에서부터 차례로 지나가고,
 // 지나가는 그 순간에 그 적이 피해를 입는다. 누가 맞고 모두 얼마를 입는지는 전과 같다. l 은 겨눈 적에서 잰 길 위 거리(칸).
 const LEAD=.25,REACH={strike:0,ring:1,blast:2,zone:2};
 function chart(area,victims){
  const whole=2*(84/area.w+84/area.h),aim=roadDistance(area.d);
  const rel=e=>((roadDistance(e.d)-aim)%whole+whole*1.5)%whole-whole/2;
  const list=victims.map(e=>({e,l:rel(e)})).sort((a,b)=>b.l-a.l),runs=[],hits=[];
  const add=(from,to,at,dur,who)=>{runs.push({from,to,at,dur});for(const h of who)hits.push({e:h.e,uid:h.e.uid,at:at+dur*(from===to?0:Math.max(0,Math.min(1,(from-h.l)/(from-to))))})};
  if(area.kind==='world')add(whole/2,-whole/2,LEAD,1.4,list);
  else if(area.kind in REACH){const r=REACH[area.kind];add(r,-r,LEAD,r?.3+.12*r:0,list)}
  else{
   // 길이 꺾여 떨어진 무리는 따로 달린다. 많아야 셋
   const packs=[];for(const h of list){const last=packs.at(-1);if(last&&(last.at(-1).l-h.l<=2||packs.length===3))last.push(h);else packs.push([h])}
   packs.sort((a,b)=>b.some(h=>h.uid===area.uid)-a.some(h=>h.uid===area.uid));
   packs.forEach((q,k)=>{const from=q[0].l+1,to=q.at(-1).l-1;add(from,to,LEAD+k*.1,Math.min(1.05,.34+.075*(from-to)),q)});
  }
  hits.sort((a,b)=>a.at-b.at);
  return {lead:LEAD,runs,hits,end:Math.max(...runs.map(r=>r.at+r.dur))};
 }
 const waves=new WeakMap();
 function settle(s,isAI){
  const list=waves.get(s);if(!list?.length)return;
  for(const w of list)while(w.k<w.hits.length&&w.born+w.hits[w.k].at<=s.time+1e-6){
   const {e}=w.hits[w.k++],left=w.hits.length-w.k;
   // 먼저 쓰러진 적의 몫은 남은 적이 나눠 맞는다
   if(!(e.hp>0)){if(left)w.each+=w.each/left;continue}
   // 숫자는 스킬 하나에 다섯까지. 더 띄우면 때리는 그림을 가린다
   const loss=dealDamage(e,w.each);
   if(!isAI&&loss>0&&w.shown<5){
    const q=queueHit(s,w.i,e,null,null,loss,'range');
    if(q&&q.rangeKind!=='world'){q.rangeKind=w.kind;q.rangeElement=w.tone}
    w.shown++;
   }
  }
  if(list.some(w=>w.k>=w.hits.length))waves.set(s,list.filter(w=>w.k<w.hits.length));
 }
 function tick(s,dt,isAI){
  if(tutorialActive)return;
  settle(s,isAI);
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
   if(u.rangeAttackAt!=null&&u.rangeAttackAt!==s.time){
    const box=rangeBox(i,unitRange(u),u.largeAt)
    if(s.enemies.some(e=>e.hp>0&&box.onPath(e.d)))continue
   }
   const share=u.rangeEnergy/(area.kind==='zone'?5:1);
   u.rangeEnergy=0;u.rangeWait=spec.cooldown;
   const victims=s.enemies.filter(e=>covers(area,e));
   if(!victims.length)continue;
   area.chart=chart(area,victims);
   if(area.kind==='zone')u.rangePatch={area,share,wait:LEAD,pulses:5};
   else{const list=waves.get(s)||[];list.push({i,kind:area.kind,tone:globalThis.stdBattleFx?.element?.(u)||area.element,born:s.time,hits:area.chart.hits,k:0,shown:0,each:share/victims.length});waves.set(s,list)}
   if(!isAI&&s===player){
    try{globalThis.skillTiles?.show(area);globalThis.stdBattleFx?.rangeCast?.(i,u,area,victims)}
    catch(error){console.warn('range effect',error)}
   }
  }
 }
 globalThis.skillRange={describe,locate,covers,roadPoint,chart,tick};
})();
