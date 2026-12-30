// Eight local rule sets. Every board is a deterministic function of its site,
// chamber and sky cycle. Nothing here reads the combat RNG or wall clock.
const Trails={
 across:[1,6,-1,-6],
 step(p,d){
  if(d===4)return p
  const q=p+this.across[d]
  return q<0||q>35||abs(p%6-q%6)>1?-1:q
 },
 // Forest tracks, tide, mine rails, ice floes, caravan, forge, watchers, constellations.
 build(w,j,room,cycle=0){
  const level=min(8,j+room+min(4,cycle))
  const seed=(w+1)*93491+431*j+room*23407+Math.imul(cycle,984169)
  const r=rng(seed^0x5b3778bd),rnd=n=>floor(n*r())
  const shuffle=a=>{
   for(let i=a.length-1;i>0;i--){const k=rnd(i+1);[a[i],a[k]]=[a[k],a[i]]}
   return a
  }
  const size=36,all=Array.from({length:size},(_,i)=>i)
  for(let trial=0;trial<120;trial++){
   const cells=shuffle(all.slice()),a=cells.pop()
   const b={w,j,level,cycle,room,a,z:cells.pop(),wall:[],goals:[],river:{},watch:[],well:[],rails:{},path:[],stars:[],fire:0}
   if(w===2||w===7){
    // Carve a self-avoiding railway or a web of star bridges. Optional
    // chords in the web force the player to spot the dead ends first.
    let line=[a],n=(w===2?7:6)+level+(cycle?2:0)
    while(line.length<n){
     const v=line.at(-1),dir=shuffle([0,1,2,3]).find(d=>this.step(v,d)>=0&&!line.includes(this.step(v,d)))
     if(dir==null)break
     line.push(this.step(v,dir))
    }
    if(line.length<n)continue
    b.z=line.at(-1)
    if(w===7){
     b.stars=line.slice().sort((a,b)=>a-b)
     b.path=line
    }else{
     for(let i=1;i<n-1;i++){
      const p=line[i],left=this.across.indexOf(line[i-1]-p),right=this.across.indexOf(line[i+1]-p)
      const good=(1<<left)|(1<<right)
      const turns=good===5||good===10?2:4
      b.rails[p]={good,init:this.rotate(good,rnd(turns)),fixed:i%4===1&&level>=4}
      if(b.rails[p].fixed)b.rails[p].init=good
     }
     if(Object.values(b.rails).every(v=>v.init===v.good))continue
     b.path=line
    }
    return b
   }
   if(w===5){
    // Start from a cold anvil. A palindrome of hammer strikes is its own inverse.
    b.anvils=all.filter(p=>p%6>0&&p%6<5&&p>=6&&p<30)
    b.diagonal=level>=2&&!!((room+cycle)%2)
    b.combo=level>=5
    b.pattern={}
    for(const p of b.anvils){
     let mask=0
     for(const [i,q] of b.anvils.entries()){
      const dx=abs(p%6-q%6),dy=abs(floor(p/6)-floor(q/6))
      if((b.diagonal?dx===dy&&dx<=1:dx+dy<=1)||(b.combo&&p%6===q%6&&dy===2))mask|=1<<i
     }
     b.pattern[p]=mask
    }
    for(const p of shuffle(b.anvils.slice()).slice(0,2+level))b.fire^=b.pattern[p]
    if(b.fire)return b
    continue
   }
   const count=w===0?2+floor(level/3):w===1||w===4?2+floor(level/4):1+floor(level/4)
   b.goals=cells.splice(0,count)
   if(w===1)for(const p of cells.splice(0,6+level))b.river[p]=rnd(4)
   if(w===4){b.well=cells.splice(0,6);b.water=10-floor(level/3)}
   if(w===6)for(const p of cells.splice(0,2+floor(level/2)))b.watch.push([p,rnd(4)])
   b.wall=cells.slice(0,(w===3?8:5)+floor(level/2))
   const route=this.solve(b,this.initial(b))
   if(route&&(route.length>=min(15,5+level)||trial>55))return b
  }
  // Fixed emergency layout even if a future change produces a bad seed.
  const b={w,j,level:0,cycle,room,a:0,z:35,wall:[],goals:[5],river:{},watch:[],well:[],water:12,stars:[0,1,2,3,4,5],path:[0,1,2,3,4,5],rails:{}}
  if(w===7)b.z=5
  if(w===2){b.z=5;for(let i=1;i<5;i++)b.rails[i]={good:5,init:10}}
  if(w===5){b.anvils=[14,15,20,21];b.pattern={14:7,15:11,20:13,21:14};b.fire=7}
  return b
 },
 rotate(n,t=1){return ((n<<t)|(n>>(4-t)))&15},
 initial(b){
  const s={p:b.a,bag:0,water:b.water||0,turn:0,used:[b.a],fire:b.fire||0,rails:{}}
  for(const p in b.rails)s.rails[p]=b.rails[p].init
  return s
 },
 danger(b,t){
  const list=[]
  for(const [p,face] of b.watch){
   const d=(face+t)%4
   let x=p
   for(let i=0;i<3;i++){
    x=this.step(x,d)
    if(x<0||b.wall.includes(x))break
    list.push(x)
   }
  }
  return list
 },
 rail(b,s){
  const path=[b.a]
  let entry=this.across.indexOf(b.a-b.path[1])
  for(let i=1;i<b.path.length-1;i++){
   const p=b.path[i]
   if(!(s.rails[p]&(1<<entry)))break
   path.push(p)
   const out=this.across.indexOf(b.path[i+1]-p)
   if(!(s.rails[p]&(1<<out)))break
   if(i===b.path.length-2)path.push(b.z)
   entry=(out+2)%4
  }
  return path
 },
 won(b,s){
  if(b.w===2)return this.rail(b,s).at(-1)===b.z
  if(b.w===5)return s.fire===0
  if(b.w===7)return s.p===b.z&&s.used.length===b.stars.length
  return s.p===b.z&&s.bag===(1<<b.goals.length)-1
 },
 // Input is a board index, including a second tap on the hero to wait.
 move(b,s,i){
  const w=b.w
  if(!Number.isInteger(i)||i<0||i>35)return
  if(w===2){
   if(!b.rails[i]||b.rails[i].fixed)return
   return {...s,rails:{...s.rails,[i]:this.rotate(s.rails[i])}}
  }
  if(w===5)return b.pattern[i]?{...s,fire:s.fire^b.pattern[i]}:null
  const dir=i===s.p?4:this.across.indexOf(i-s.p)
  if(dir<0||this.step(s.p,dir)!==i||dir===4&&w!==6)return
  if(w===7){
   if(!b.stars.includes(i)||s.used.includes(i)||i===b.z&&s.used.length+1!==b.stars.length)return
   return {...s,p:i,used:[...s.used,i]}
  }
  let p=i,bag=s.bag,water=s.water,turn=w===6?(s.turn+1)%4:0
  const valid=q=>q>=0&&!b.wall.includes(q)&&!b.watch.some(v=>v[0]===q)
  if(!valid(p))return
  if(w===6&&this.danger(b,turn).includes(p))return
  if(w===4){
   if(!water)return
   water=b.well.includes(p)?b.water:water-1
  }
  for(let k=0;k<36;k++){
   const idx=b.goals.indexOf(p)
   if(idx>=0&&(w!==0||bag===(1<<idx)-1))bag|=1<<idx
   if(w===1&&b.river[p]!=null){
    p=this.step(p,b.river[p])
    if(!valid(p)||k===35)return
   }else if(w===3&&valid(this.step(p,dir)))p=this.step(p,dir)
   else break
  }
  return {...s,p,bag,turn,water}
 },
 options(b,s){
  if(b.w===2)return Object.keys(b.rails).map(Number)
  if(b.w===5)return b.anvils
  return [0,1,2,3,4].map(d=>this.step(s.p,d)).filter(i=>i>=0)
 },
 solve(b,s){
  if(this.won(b,s))return []
  if(b.w===2){
   const path=[]
   for(const p of b.path.slice(1,-1)){
    let n=s.rails[p]
    for(let k=0;k<4&&n!==b.rails[p].good;k++){n=this.rotate(n);path.push(p)}
    if(n!==b.rails[p].good)return null
   }
   return path
  }
  if(b.w===5){
   // GF(2) row elimination on the 4x4 forge, at most 16 columns.
   const pivot=[]
   for(let i=0;i<b.anvils.length;i++){
    let a=b.pattern[b.anvils[i]],moves=1<<i
    while(a){
     const n=31-Math.clz32(a)
     if(!pivot[n]){pivot[n]=[a,moves];break}
     moves^=pivot[n][1];a^=pivot[n][0]
    }
   }
   let v=s.fire,x=0
   while(v){const row=pivot[31-Math.clz32(v)];if(!row)return null;v^=row[0];x^=row[1]}
   return b.anvils.filter((p,i)=>x&(1<<i))
  }
  if(b.w===7){
   function trace(st){
    if(Trails.won(b,st))return []
    for(const i of Trails.options(b,st)){
     const next=Trails.move(b,st,i)
     if(next){const path=trace(next);if(path)return [i,...path]}
    }
    return null
   }
   return trace(s)
  }
  const todo=[[s,[]]],seen=new Map()
  for(let n=0;n<todo.length;n++){
   const [state,path]=todo[n]
   for(const i of this.options(b,state)){
    const q=this.move(b,state,i)
    if(!q)continue
    const key=q.p+36*(q.bag*4+q.turn)
    if(seen.has(key)&&seen.get(key)>=q.water)continue
    seen.set(key,q.water)
    if(this.won(b,q))return [...path,i]
    todo.push([q,[...path,i]])
   }
  }
  return null
 }
};
