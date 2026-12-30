let pulse=0,recoil=0,pulseColor=cyan,rumble=0,lastVibe=-99,slowMo=0
let quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
function punch(strength,u,v,color){
 if(!quiet){
  shake=max(shake,6.7*strength);pulse=max(pulse,strength);pulseColor=color
  recoil=ang(u,v);rumble=1
  if(mobile&&navigator.vibrate&&(G.time<lastVibe||G.time-lastVibe>.23)&&strength>.43){
    try{navigator.vibrate(strength>=1.1?[19,32,14]:strength>=1?25:11)}catch{}
    lastVibe=G.time
  }
 }
 if(strength>=1.1&&!quiet){hitstop=max(hitstop,.078);slowMo=.21}
 if(strength>.4)thump(strength)
}
// The accent lives outside the particle budget. One event per input strike,
// even if that swing hits forty enemies. No actor references enter the save.
let accent=null
function bladeContact(target,kind,hits=1){
 if(!target||!hits)return
 const finish=kind==='finisher',shock=kind==='storm',dash=kind==='dash'
 const power=finish?1.03:shock?.91:dash?.8:H.combo===1?.69:.57
 const color=finish?gold:shock?'#deb2ff':dash?'#6cf8ff':H.combo===1?'#c3aeff':cyan
 const a=ang(H,target)
 accent={game:G,kind,dir:a,co:color,at:G.time,x:target.x,y:target.y-30,power,hits}
 if(hitstop<.078)punch(power,H,target,color)
 if(!quiet)hitstop=max(hitstop,finish?.067:shock?.042:dash?.026:.03)
}
function paintContact(){
 const f=accent
 if(!f||f.game!==G)return
 const dt=G.time-f.at,t=clamp(dt/(f.power>.8?.28:.19),0,1)
 if(t>=1||dt<0){accent=null;return}
 const left=1-t,d=1-left**3,co=f.co
 withAt(f.x,f.y,f.power*(quiet?.62:1),f.dir,()=>{
  c.globalAlpha=left
  const k=1+.16*min(4,f.hits-1)
  if(!quiet){
   el(0,0,(19+53*d)*k,25+22*d,null,co,4*left)
   for(let i=0;i<11;i++){
    const b=(i-5)*.36+(i%2?.1:-.1)
    const x=(12+((i*23)%47+63)*d)*k
    withAt(cos(b)*x,sin(b)*x+dt*dt*210,1,b,()=>{
     const len=(17+i%4*10)*left+4
     p('M-'+len+' 0 L0 -3 L9 0 0 3Z',i%2?co:light,ink,1.6)
    })
   }
  }
  c.globalAlpha=left**2
  glow(0,0,68,co+'d8')
  withAt(0,0,1,f.kind==='finisher'?-.62:.46,()=>{
   p('M-98 0L-16 -9 0 -49 9 -10 104 0 11 9 0 48 -12 7Z','#fffdf0',co,5)
  })
 })
}
function impactStrike(v,d){
 let heavy=H.combo===2&&H.atk>0
 if(!d)return
 if(v.hp<=0&&v.boss)punch(1.28,H,v,gold)
 if(effects.length>168)return
 const id=legacy.equip[0],tinted=H.atk>0&&(id>0||legacy.ranks[id]>1)
 fx('impact',v.x,v.y-29,tinted?Regalia.tones[id][0]:heavy?gold:cyan,.21,heavy?86:56,{dir:ang(H,v),heavy,mob:!v.good&&!v.boss&&!v.alpha})
}
function specialArt(f,t,a){
 let {r,co}=f
 if(f.kind==='wave'){
  withAt(cos(f.dir)*r*t,sin(f.dir)*r*t,1,f.dir,()=>{
   const color=f.rank>=2?gold:cyan
   if(f.rank>=3)for(let j of [-1,1])withAt(0,0,1,0,()=>{
    p('M-7 14 L-44 75 -27 66 -39 85 Q-2 66 1 12Z',color,light,2)
    if(f.rank===5)star(-40,83,15)
   },j)
   p('M-26 -68 Q50 0 -26 68 Q9 0 -26 -68',color,'#ffffff',4);star(8,0,15)
  })
 }else if(f.kind==='nova'){
  let d=r*(1-a**3)
  glow(0,0,d+1,co+'85')
  el(0,0,d,d*.83,null,f.other,8*a)
  for(let i=0;i<9;i++)withAt(0,0,1,i*TAU/9+.72*t,()=>{
   let x=d*(.9+.1*cos(i*31))
   p('M'+x+' 0 l'+(-30*a)+' -5 l'+(-19*a)+' 10Z',i%2?co:f.other)
   star(x,0,10*a)
  })
 }else if(f.kind==='judgement'){
  let q=clamp((t-.34)*1.55,0,1),z=1-(1-q)**3
  glow(0,0,r,'#ffd75aa3')
  for(let i=0;i<12;i++)withAt(0,0,1,i*PI/6+t,()=>{
   star(180+170*z,0,18,gold);jewel(93+120*z,0,1.25,light)
  })
  for(let j of [-1,1])el(0,0,179+12*j,131+9*j,null,gold,6)
  if(t<.62){
   let y=-640*(1-min(1,t/.34)**3)
   // Keep the sword point at the strike location even when the forged tip is longer.
   const len=(f.weapon?69+f.rank:68)+(f.rank===5?10:0)
   const scale=250/len/(1+.057*(f.rank-1))
   withAt(0,y-250,scale,PI,()=>knightBlade(3,f.weapon,f.rank))
   if(q>0){glow(0,-88,239,'#fff9ced6');star(0,-90,196,light)}
  }
  if(q>0){
   el(0,0,r*z,r*z*.8,null,light,28*a);el(0,0,r*z*.85,r*z*.68,null,gold,9)
   for(let i=0;i<13;i++){
    let b=i*TAU/13
    withAt(cos(b)*r*z*.8,sin(b)*r*z*.66-79,1.56,PI+.52*cos(b),()=>blade(2))
   }
  }
 }
}
function warArt(visible){
 for(let a of G.posts)if(visible(a)){
  let col=a.ours?cyan:'#ff7351'
  el(a.x,a.y,176,128,col+'24',col,4)
  if(a.meter>0){let ring=new Path2D();ring.ellipse(a.x,a.y,170,122,0,-PI/2,-PI/2+a.meter*TAU);paint(ring,null,light,6)}
 }
 for(let b of G.siege){
  if(b.returning)continue
  let pct=1-b.t/b.s,co=b.side?cyan:b.response==='guard'?'#8bb5ff':'#ff5544'
  dot(b.x,b.y,b.r,co+'62',light,4);dot(b.x,b.y,b.r*pct,co+'64',co,3)
  let x=b.ox+(b.x-b.ox)*pct,y=b.oy+(b.y-b.oy)*pct-290*sin(pct*PI)
  glow(x,y,40,co+'df');dot(x,y,11,co,ink,3);star(x,y,10)
 }
 if(walkingTrail())trailArt()
 else if(G.march){
  let d=dist(G.march,H),dir=ang(H,G.march)
  for(let j=clock*48%60+42;j<min(d,540);j+=60)withAt(H.x+j*cos(dir),H.y+j*sin(dir),.62,dir,()=>icon(1,0,0,1))
 }
}
function feedback(){
 if(mode==='pass')return
 if(pulse>.1&&!quiet){
  let g=c.createRadialGradient(W/2,B/2,min(W,B)*.19,W/2,B/2,hypot(W,B)*.54)
  g.addColorStop(0,pulseColor+'00');g.addColorStop(1,pulseColor+'8b');c.globalAlpha=pulse*.49;c.fillStyle=g;c.fillRect(0,0,W,B);c.globalAlpha=1
 }
 if(G.loot&&G.time-G.loot.at<3.4){
  const {item,text,at}=G.loot,y=B*(dispatchNow()?.59:.636),x=portrait&&B<1220?W/2-46:W/2
  if(item==null)txt(text,x,y,24,trim,ink,6)
  else withAt(x,y,1,0,()=>{
   frame(-190,-30,380,60,18,grad(-30,30,'#543b70','#241c3b'))
   const a=quiet?0:sin(PI*min(1,(G.time-at)*2))
   glow(-151,0,36+12*a,trim+'99')
   withAt(-151,0,1+.5*a,0,()=>gearBadge(item,0,0))
   txt(text,24,1,22,trim,null)
  })
 }
 if(G.sky||G.skyResult?.until>G.time||G.reef||G.reefResult?.until>G.time||G.tide||G.tideResult?.until>G.time||G.eclipse||G.duskResult?.until>G.time||G.ore||G.oreResult?.until>G.time||G.mirage||G.moonResult?.until>G.time||G.hunt.lead||rareEnemy()||trailPrompt()||G.prize&&G.time-G.prize.at<3.1)return
 if(G.pact&&G.time-G.pact.at<2.6){
  const a=G.time-G.pact.at,y=portrait?B*.302:B*.297
  c.globalAlpha=clamp(min(a*4,(2.6-a)*2),0,1)
  withAt(W/2,y,.91,0,()=>{
   frame(-218,-40,436,80,23,grad(-40,40,'#67379e','#251d40'))
   withAt(-162,30,G.pact.k===8||G.pact.k===16||G.pact.k===32||G.pact.k===40||G.pact.k===48?.68:1.18,0,()=>minion(G.pact.k,true,true,2,0,0))
   txt(types[G.pact.k]+' 족장 합류',35,-13,25,cream,null)
   txt(G.pact.skyGift?'천둥 강하  ·  원거리 명중 후 근접 공격':G.pact.reefGift?'파도 전이  ·  피격 시 기사와 전열 보호':G.pact.lotusGift?'연잎 길  ·  돌진으로 속박 해제와 가속':G.pact.stoneGift?'수정 성벽  ·  폭풍으로 포격 3초 방어':G.pact.moonGift?'달빛 추격  ·  3타 적중 시 여우 둘 소환':G.pact.canopy?'포자 우산  ·  집결 시 보호막':'생존 중 천검 위력 +5%',35,16,19,cyan,null)
  })
  c.globalAlpha=1
 }else if(lastChain&&G.time-lastChain.t<1.2){
  let rec=recipes[lastChain.i],y=portrait?B*.32:B*.315
  c.globalAlpha=min(1,(1.2+lastChain.t-G.time)*3)
  txt(rec[0]+' + '+rec[1]+'   '+rec[2],W/2,y,24,trim,ink,6);c.globalAlpha=1
 }
}

function paintWatch(a){
 const col=a.ours?cyan:'#ff7351'
  withAt(a.x,a.y-65,1,0,()=>{
   sprite('outpost'+a.ours,0,0,186,218,206,()=>sceneArt('tower',0,col,0))
   flagIcon(0,-163,col,1.76)
   txt(sites[a.i],0,-203,20,light)
  })
}
