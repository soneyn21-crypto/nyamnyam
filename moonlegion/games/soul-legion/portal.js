// Portal atlas, field HUD and the streamed world use the same district records.
let portalPick=0
function portalReset(){
 chartPick=null
 portalPick=G.realm?.site??G.gates?.last??0
}
function portalGlyph(x,y,s,color){
 withAt(x,y,s,0,()=>{
  if(Realm.open(8)){
   p('M-20 11 L-24 -12 -9 -5 0 -20 9 -5 24 -12 20 11Z',gold,ink,3)
   jewel(0,1,.9,aqua);return
  }
  el(0,1,17,20,ink,'#f1c376',2.7)
  el(0,1,12,16,'#23476c',color,3)
  p('M7 -7 Q-5 -13 -7 1 T5 8 Q9 5 5 1',null,color,3)
  p('M-4 -18 L0 -25 4 -18 0 -13Z',cream,ink,2)
 },s)
}
function portalPanel(){
 if(G.realm&&chartPick!=null)return worldChart()
 const wide=splitPanel(),s=Realm.sites[portalPick],w=s.w,a=Realm.worlds[w],cleared=Realm.cleared(w)
 const g=Realm.progress(s.n),boss=types[s.k],open=Realm.open(w),wait=Realm.wait(s.n),stats=Realm.stats(s.n)
 const block=Realm.block(),color=a.tone
 // Two halves form one column on a phone and sit side by side on rotation.
 uiBlock(wide?-286:0,wide?151:0,()=>{
  txt('월드 포탈',-268,-406,35,trim,null,0,'left')
  txt('보스 도감  '+Realm.found()+' / 32',-87,-404,22,pearl,null,0,'left')
  if(!wide)hallClose(247,-405,()=>command(-1))
  for(const t of Realm.worlds){
   const id=t.w,x=(id%4-1.5)*139,y=-314+floor(id/4)*97,sel=id===w,free=Realm.open(id)
   box(x-65,y-44,130,87,15,sel?'#3b425b':'#171f3b',sel?trim:edgeBlue,sel?3.5:1.6)
   box(x-56,y-36,112,5,3,t.ground)
   txt(t.name,x,y-7,21,sel?trim:free?cream:mist,null)
   txt(free?'Lv.'+t.lv+'   '+Realm.cleared(id)+'/4':'잠김   Lv.'+t.lv,x,y+21,17,free?aqua:'#a7b3cf',null)
   add(x-66,y-45,132,90,()=>{portalPick=id*4},'world'+id)
  }
  const goal=Realm.quotas[w]
  const next=w===7?'별빛 왕관':Realm.worlds[w+1].name
  const hint=!open?Realm.worlds[w-1].name+' 보스 '+Realm.quotas[w-1]+'종 처치 시 개방':
   cleared>=goal?next+' 개방 완료  ·  '+cleared+'/4종':'보스 '+(goal-cleared)+'종 더 처치하면 '+next+' 개방'
  txt(hint,0,-147,21,open?aqua:trim,null)
  if(wide){
   withAt(0,22,.63,0,()=>gateArt({x:0,y:0},a,false,true))
   txt('첫 처치마다 월드 피해 +1%  ·  16종까지 동행 +1',0,67,21,pearl,null)
   txt('몬스터 26초  ·  보스 90초 후 재등장',0,104,19,mist,null)
  }
 })
 uiBlock(wide?288:0,wide?-145:0,()=>{
  if(wide){txt(a.name+' 사냥터',-265,-102,30,trim,null,0,'left');hallClose(242,-103,()=>command(-1))}
  for(let j=0;j<4;j++){
   const n=w*4+j,b=Realm.sites[n],x=j%2?140:-140,y=wide?-14+112*floor(j/2):-62+109*floor(j/2),chosen=n===s.n
   const record=Realm.progress(n),cool=Realm.wait(n)
   box(x-134,y-50,268,100,17,chosen?'#414660':'#121c35',chosen?color:edgeBlue,chosen?3.2:1.6)
   el(x-83,y+30,37,8,'#00031a77')
   withAt(x-83,y+30,.89,0,()=>beastPortrait(b.k,false,0,0))
   txt(b.name,x-31,y-25,21,chosen?cream:pearl,null,0,'left')
   txt(types[b.k],x-31,y,18,mist,null,0,'left')
   txt(cool?'재등장 '+cool+'초':'Lv.'+(b.lv+3)+(record.wins?'   ✓':Realm.ready(n)?'   출현':'   보스'),x-31,y+27,17,cool?trim:record.wins?aqua:color,null,0,'left')
   add(x-134,y-50,268,100,()=>{portalPick=n},'zone'+j)
  }
  const shift=wide?44:0
  uiBlock(0,shift,()=>{
   box(-274,113,548,151,18,'#10172d',edgeBlue,2)
   withAt(-190,227,1.45,0,()=>beastPortrait(s.k,false,0,0))
   txt(boss,-102,143,25,cream,null,0,'left')
   txt(riteNames[s.rite],248,144,19,color,null,0,'right')
   txt('야생    체력 '+stats.max+'   공격 '+stats.dmg,-102,187,20,pearl,null,0,'left')
   txt('영입    체력 '+stats.pactHp+'   공격 '+stats.pactDmg,-102,226,20,aqua,null,0,'left')
   const local=G.realm?.site===s.n
   const info=!open?'먼저 이전 월드의 봉인을 푸세요':block||(
    wait?'보스 재등장까지 '+wait+'초   ·   일반 몬스터 26초':Realm.ready(s.n)?'보스 출현  ·  붉은 예고 중 돌진하면 기술 차단':
    '현지 몬스터 '+g.kills+' / '+s.need+' 처치 시 보스 등장')
   txt(info,0,296,20,block?trim:pearl,null)
   if(G.realm)hallButton('backHome',-184,362,181,74,'원정 복귀',()=>Realm.gate(-1),block?'off':'plain',22)
   hallButton('warp',G.realm?97:0,362,G.realm?345:535,74,local?'포탈로 귀환':s.name+' 입장',()=>Realm.gate(s.n),!open||block?'off':'gold',25)
   if(!wide)txt('월드 피해 +'+Realm.found()+'%   ·   동행 +'+min(16,Realm.found())+'명   ·   일반 26초 / 보스 90초',0,426,17,mist,null)
  })
 })
}
function portalButton(z){
 const y=portrait?207:144*z,x=portrait?109:313*z,s=portrait?1:z
 withAt(x,y,s,0,()=>{
  box(-93,-27,186,54,18,'#131a34ef',ink,4)
  box(-91,-25,182,50,17,null,'#76dfd7',2)
  portalGlyph(-66,1,.82,aqua)
  txt(G.realm?Realm.worlds[G.realm.w].name:'월드 포탈',15,1,21,cream,null)
  txt('›',75,1,24,aqua,null)
 })
 add(x-92*s,y-27*s,184*s,54*s,()=>command(14),'portal')
 if(G.realm){
  const a=Realm.relic(),dest=G.march?.relic!=null,xx=portrait?342:517*z
  const caption=dest?'유적 '+round(dist(a||H,H)/10)+'m':a?'유적 탐색 '+(3-Realm.current().relics.filter(t=>!G.gates.relics?.[t.id]).length)+'/3':'유적 완료'
  box(xx-114*s,y-25*s,228*s,50*s,15,'#141d36ec',dest?aqua:trim,2)
  star(xx-88*s,y,11*s,trim)
  txt(caption,xx+9*s,y+1,19*s,dest?aqua:cream,null)
  add(xx-114*s,y-25*s,228*s,50*s,()=>Realm.travel(),'findRelic')
 }
}
function portalTrack(x,y,s){
 const a=Realm.current(),n=a.n,b=Realm.progress(n),wait=Realm.wait(n),active=G.march?.huntZone!=null
 const target=Realm.ready(n)?types[a.k]:a.name
 const progress=wait?wait+'초':Realm.ready(n)?round(dist(H,Realm.goal(n))/10)+'m':b.kills+'/'+a.need
 withAt(x,y,s,0,()=>{
  box(-141,0,282,57,18,'#171c36ee',ink,4)
  box(-139,2,278,53,17,null,active?aqua:trim,2)
  txt(active?'Ⅱ':'▶',-116,29,20,active?aqua:trim,null)
  txt(target,-96,29,21,cream,null,0,'left')
  txt(progress,124,29,21,Realm.ready(n)?'#ffcb83':aqua,null,0,'right')
 })
 add(x-140*s,y,280*s,57*s,()=>Realm.follow(),'huntZone')
}
function portalSignal(){
 const r=G.realm,s=Realm.current(),b=Realm.boss(s.n)
 if(!armed&&G.time>0&&!G.march)return 'resume'
 if(r.reward&&G.time-r.reward.at<5.2)return 'loot'
 if(r.found&&G.time-r.found.at<3)return 'treasure'
 if(b&&dist(b,H)<600)return 'lord'
 if(G.time-r.entered<3.5&&!G.march||!armed)return 'intro'
 if(Realm.ready(s.n)&&!G.march&&!sortieNews())return 'boss'
}
function portalBanner(kind){
 const r=G.realm,s=Realm.current(),u=Realm.boss(s.n),data=r.reward
 const sc=portrait?.97:.82,x=portrait?W/2:W/2+76,y=portrait?304:104
 let heading,desc,btn,action,co=trim
 if(kind==='resume'){
  heading=s.name+'   ·   휴식 중';desc='검격을 누르거나 움직이면 전투 재개';btn='재개';action=()=>{armed=true}
 }else if(kind==='loot'){
  const v=livingMember(data.id),a=Realm.sites[data.n],waiting=G.pending.some(p=>p.u.id===data.id)
  heading=types[a.k]+(waiting?'  ·  영혼 귀속 중':v?'  ·  영입!':'  ·  전사')
  desc=(data.unlock?(a.w===7?'별빛 왕관':Realm.worlds[a.w+1].name)+' 개방':data.item!=null?gear[data.item][0]+' 획득':data.first?'월드 피해 +1%':'보스 재등장 90초')+(data.item!=null&&data.unlock?'  ·  '+gear[data.item][0]:'  ·  제련석 +'+data.stone)
  btn=v?'동료':'포탈';action=v?()=>{openSquad();inspectAlly=v.id;inspectGrade=summonGrade(v)}:()=>command(14);co=aqua
 }else if(kind==='treasure'){
  heading=r.found.name+' 발견';desc='제련석 +4   ·   회복   ·   천검 충전';btn='포탈';action=()=>command(14)
 }else if(kind==='lord'){
  heading='Lv.'+u.lv+'   '+types[s.k]+(u.enraged?'  ·  분노':'')
  desc=channel(u)?riteNames[s.rite]+'   ·   돌진으로 차단!':'체력 '+Math.ceil(u.hp)+' / '+u.max
  co=channel(u)?'#ff9a82':trim;btn=channel(u)?'돌진':'검격'
  action=()=>channel(u)?use(1,u):use(0)
 }else{
  const active=Realm.ready(s.n)
  heading=active?types[s.k]+' 출현':s.name+'    Lv.'+s.lv
  desc=active?'표식을 따라 보스를 사냥하세요':'현지 몬스터 '+s.need+'마리 처치 시 보스 등장'
  btn=active?'추적':'사냥';action=()=>{if(!G.march)Realm.follow();else armed=true}
 }
 withAt(x,y,sc,0,()=>{
  frame(-254,-47,508,94,20,grad(-47,47,'#35415e','#15192e'),co)
  const k=kind==='loot'?Realm.sites[data.n].k:s.k
  withAt(-207,29,.88,0,()=>beastPortrait(k,kind==='loot',0,0))
  txt(heading,-154,-17,23,co,null,0,'left')
  if(kind==='lord')meter(-152,-2,269,9,u.hp/u.max,'#e94967','#ff936a')
  txt(desc,-154,21,18,pearl,null,0,'left')
  box(138,-32,103,64,14,grad(-32,32,'#fff2bb','#ffb548'),cream,1.6)
  txt(btn,189,1,22,ink,null)
 })
 add(x+134*sc,y-36*sc,110*sc,72*sc,action,'realmAction')
}
function portalMap(x,y,s){
 const a=Realm.current(),w=Realm.worlds[a.w]
 withAt(x,y,s,0,()=>{
  dot(0,0,79,'#d9ba7f',ink,4);dot(0,0,74,w.deep,ink,4)
  const mark=(p,r,fill)=>{
   const k=min(.032,57/max(1,dist(H,p)))
   dot((p.x-H.x)*k,(p.y-H.y)*k,r,fill,ink,2)
  }
  for(const v of G.units)if(!v.good&&v.hp>0&&dist(H,v)<1900)mark(v,v.regent?7:3.8,v.elite?'#ffae48':'#ff626a')
  for(const t of a.relics)if(!G.gates.relics?.[t.id])mark(t,5,trim)
  mark(a.gate,7,aqua)
  if(Realm.ready(a.n))mark(Realm.goal(a.n),8,'#ff525b')
  withAt(0,0,1,H.face*.6,()=>p('M0 -12 L9 9 0 5 -9 9Z','white',ink,3))
  txt('N',0,-73,18,light,ink,4)
 })
 add(x-77*s,y-77*s,154*s,154*s,openChart,'map')
}
// The live world is generated by tile coordinate. Limit terrain memory even
// after visiting all worlds. Dynamic features never get baked into the tile.
const fieldTiles=new Map()
function realmFloor(x,y,w,h){
 const a=Realm.worlds[G.realm.w],size=512
 for(let i=floor(x/size);i<=floor((x+w)/size);i++)
  for(let j=floor(y/size);j<=floor((y+h)/size);j++){
   const key=a.w+'_'+i+'_'+j
   let tile=fieldTiles.get(key)
   if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=size
    const ctx=c;c=tile.getContext('2d',{alpha:false});c.lineJoin=c.lineCap='round'
    const r=rng(i*3193+j*58519+a.w*13897)
    c.fillStyle=a.ground;c.fillRect(0,0,size,size)
    for(let l=0;l<34;l++){
     const p=r()*size,q=r()*size,rad=16+r()*60
     el(p,q,rad,rad*.47,l%3?a.deep+'1f':'#ffffee25')
    }
    for(let k=0;k<86;k++){
     const x=round(r()*size),y=round(r()*size)
     if(k%4)withAt(x,y,.46+r()*.82,0,()=>{
      el(0,0,7,2.6,a.deep+'8e')
      if(k%3===1){el(0,-2,5,2.4,a.road);return}
      if([1,3,4,5,7].includes(a.w))p('M-6 -4 Q0 0 8 -4 M-1 2 L4 1',null,a.tone+'93',2.3)
      else p('M-7 -2 L-10 -10 -3 -6 1 -14 3 -5 10 -9 6 -1Z',a.deep+'99')
     })
     if(k%8===0)dot(x,y,2.6,a.tone)
    }
    if(a.w===5||a.w===7)for(let q=0;q<4;q++)withAt(r()*410+53,r()*400+50,1,r()*PI,()=>{
     p('M-62 -11 L-21 4 -12 -6 2 3 44 -9 63 4',null,a.deep,10)
     p('M-60 -10 L-21 4 -12 -6 2 3 44 -9 61 3',null,a.tone,3)
    })
    if(a.w===1)for(let q=0;q<6;q++)el(r()*370+70,r()*410+40,44,16,'#2f8fb952','#b1f5ec5a',4)
    c=ctx
    if(fieldTiles.size>=32)fieldTiles.delete(fieldTiles.keys().next().value)
   }
   c.drawImage(tile,i*size,j*size,size+.5,size+.5)
  }
 const s=Realm.current()
 const road=new Path2D()
 const [start,middle,end]=s.nests
 road.moveTo(s.gate.x,s.gate.y)
 road.bezierCurveTo(middle.x,middle.y,end.x,end.y,s.den.x,s.den.y)
 for(const [rad,col] of [[134,a.deep+'80'],[121,a.road+'ce'],[100,a.road]])paint(road,null,col,rad)
 c.save();c.setLineDash([5,41]);paint(road,null,a.deep+'51',6);c.restore()
 // Scenery uses a larger, independent lattice. Keep the trail and the
 // area in front of each gate readable at all zooms.
 for(let j=floor(y/300);j<=floor((y+h+155)/300);j++)
  for(let i=floor((x-125)/300);i<=floor((x+w+125)/300);i++){
   const r=rng(i*133149+j*3573+a.w*9791)
   const px=i*300+45+r()*210,py=j*300+40+r()*225
   if(dist({x:px,y:py},s.gate)<250||dist({x:px,y:py},s.den)<280)continue
   const size=.68+.54*r()
   const big=r()<.48
   if(big&&abs((px-start.x)*sin(s.n*.79)-(py-start.y)*cos(s.n*.79))<65)continue
   withAt(px,py,size,0,()=>sprite('terrain_'+a.w+'_'+big,0,0,222,215,178,()=>habitatProp(a,big),1.16))
  }
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  if(dx)box(dx*Realm.width-(dx<0?2200:0),y-50,2200,h+100,0,'#192840a1')
  else box(x-50,dy*Realm.height-(dy<0?2200:0),w+100,2200,0,'#192840a1')
 }
}
function habitatProp(a,big){
 const n=a.w
 el(1,-1,big?74:44,big?24:14,'#17273738')
 if(!big){
  if(n===1){
   for(let i=-2;i<=2;i++)withAt(i*10,-4,1,i*.36,()=>{el(0,-14,8,15,'#ffbc83',ink,2);el(-2,-16,4,9,'#fff0b0')})
   return
  }
  for(let i=-1;i<=1;i++){
   const len=i?24:42,co=n===3?'#deeffb':n===4?'#ffcd87':n===0?'#60a54e':a.deep
   withAt(i*23,-4,.72,0,()=>{
    if([0,6].includes(n)){el(0,-len/2,27,len/2,co,shade,3);el(-5,-len*.64,20,len*.32,n===0?'#a0d655':'#a388c7');dot(-7,-len+3,6,a.tone)}
    else{p('M-21 0 L-15 -22 8 -32 24 -11 18 1Z',co,ink,2);p('M-15 -22 L8 -32 24 -11 -5 -9Z',a.tone+'ad')}
   })
  }
  return
 }
 if(n===0){
  p('M-43 8 Q-17 0 -16 -100 L17 -98 Q12 -12 37 5 L17 2 9 8 0 0 -21 10 -17 0Z','#91563f','#593944',4)
  p('M-15 -8 Q-8 -25 -8 -72 M7 -18 L6 -55',null,'#d28550',5)
  for(const [x,y,r] of [[-39,-66,42],[37,-73,42],[0,-74,52],[0,-114,47]]){
   dot(x,y,r,'#28694f','#265647',4)
   el(x-3,y-10,r*.93,r*.76,'#5bae4e')
   el(x-7,y-19,r*.73,r*.55,'#a1d84e')
   for(let k=0;k<4;k++)el(x-17+12*k,y-20-sin(k*2)*9,6,4,'#c7e969')
  }
  for(let i=-1;i<=1;i++){dot(i*41,-77+sin(i*4)*18,7,'#ff8359','#763949',2);dot(i*41-2,-80+sin(i*4)*18,2,cream)}
 }else if(n===1){
  p('M-13 4 Q25 -47 4 -106 H28 Q46 -42 15 5Z','#b27550',ink,3)
  for(let i=0;i<7;i++)withAt(17,-100,1,i*.90,()=>{
   p('M0 0 Q24 -54 80 -18 L59 -16 47 -24 51 -14 Q23 -16 0 0Z','#159574','#19534e',3)
   p('M6 -5 Q31 -34 71 -20 Q37 -43 6 -5','#70dc92')
  })
  for(let d of [-1,1])dot(17+d*11,-92,11,'#f2964c',ink,2.8)
 }else if(n===3||n===6){
  box(-10,-48,20,50,4,'#694752',ink,3)
  for(let j=0;j<3;j++)withAt(0,-22-36*j,1-.16*j,0,()=>{
   p('M-67 0 L-49 -12 -58 -14 0 -98 56 -12 43 -13 65 1 Q0 31 -67 0Z',n===3?'#508ba7':'#473865',ink,3.6)
   p('M-50 -10 L0 -95 50 -10 Q35 -5 17 -15 Q9 4 -14 -10 Q-20 0 -50 -10Z',n===3?'#eafcff':'#ad75a4')
  })
  if(n===6){box(-14,-54,28,38,8,'#503042',ink,3);el(0,-37,8,12,'#fff3b7')}
 }else if(n===4){
  for(let d of [0,1,2])withAt(-d*9,-d*36,1-d*.16,.04*(d-1),()=>{
   p('M-54 0 L-52 -36 25 -49 47 -26 50 -2 0 9Z','#bf7046','#884747',3)
   p('M-52 -36 L25 -49 47 -26 -10 -16Z','#ffd78f')
   p('M-10 -16 L47 -26 50 -2 0 9Z','#e79750')
  })
 }else{
  for(let i=-1;i<=1;i++)withAt(i*30,0,i?.72:1,.38*i,()=>{
   p('M-24 -6 L-27 -84 0 -146 28 -94 22 -8 1 1Z',a.deep,ink,3)
   p('M-27 -84 L0 -146 6 -89 -6 -14Z',a.tone)
   p('M0 -146 L28 -94 6 -89Z',n===5?'#ff6c34':'#ffe4b7')
   p('M6 -89 L28 -94 22 -8 -6 -14Z',n===5?'#6b3340':n===2?'#af7954':'#8c9be7')
  })
 }
}
function gateArt(pos,a,home=false,small=false){
 const X=pos.x+(home||small?0:-151),Y=pos.y+(home||small?0:-51)
 withAt(X,Y,home?.83:1,0,()=>{
  const t=quiet?0:clock,color=home?'#81fff0':a.tone
  el(0,2,112,33,'#17233950')
  glow(0,-64,139,color+'9a')
  el(0,-64,64,83,grad(-141,11,'#15204c','#384b8f','#3fc4c0'),ink,5)
  c.save();c.clip(new Path2D('M-60 -48 Q-60 -142 0 -142 Q60 -142 60 -48 L55 -2 H-55Z'))
  for(let j=0;j<6;j++)el(0,-64,12+j*8+sin(t*2+j)*4,18+10*j,null,j%2?'#97faf461':'#9381ff88',2.7)
  for(let j=0;j<16;j++)star(42*sin(j*4.34),-6-(t*30+37*j)%121,3+j%5,color)
  c.restore()
  for(let d of [-1,1])withAt(0,0,d,0,()=>{
   for(let j=0;j<5;j++)withAt(0,-64,1,-j*.365,()=>{
    p('M56 9 L54 -16 79 -29 84 15Z','#475177',ink,3.4)
    p('M60 -13 L76 -22 78 2 62 6Z','#8f9cba')
   })
   box(54,-72,30,71,5,'#6d7395',ink,3.7)
   box(56,-72,8,69,3,'#bbbcd4')
   box(42,-21,54,27,5,'#70769d',ink,4);box(46,-21,45,8,3,'#c6ceda')
   box(44,-89,47,15,4,'#e5b557',ink,3.5)
   jewel(69,-47,1.05,color)
  },1)
  p('M0 -179 L22 -149 0 -122 -22 -149Z','#ffca62',ink,4);jewel(0,-150,2.07,aqua)
  el(0,0,65,14,'#0c2443',color,4)
  el(0,-1,49,8,null,'#80e4dd',2)
  if(!small)txt(home?'월드 포탈':'포탈',0,-192,24,cream,ink,6)
 })
}
function realmObjects(visible){
 const s=Realm.current(),w=Realm.worlds[s.w]
 if(visible(s.gate))gateArt(s.gate,w)
 if(visible(s.den)){
  const d=s.den
  el(d.x,d.y,216,135,'#48313d32',w.deep,6);el(d.x,d.y,202,122,null,w.tone,2)
  for(let j=0;j<12;j++)withAt(d.x+cos(j*PI/6)*209,d.y+sin(j*PI/6)*130,.8,0,()=>jewel(0,0,1.4,Realm.ready(s.n)?'#ff7162':w.tone))
  if(!Realm.ready(s.n))txt(Realm.wait(s.n)?'보스 재등장 '+Realm.wait(s.n)+'초':'잠든 보스',d.x,d.y,24,cream)
 }
 for(const a of s.relics)if(visible(a)){
  const used=G.gates.relics?.[a.id]
  withAt(a.x,a.y,1,0,()=>{
   el(0,0,104,34,'#28234460',ink,4);el(0,-8,98,32,'#6f6380',cream,3)
   if(!used)glow(0,-58,132,'#fff698c2')
   box(-41,-61,82,54,7,'#9c5835',ink,4)
   box(-44,used?-100:-77,88,32,9,'#db8541',ink,4)
   for(let d of [-1,1])box(25*d-6,used?-55:-74,12,62,2,trim,ink,3)
   if(!used)jewel(0,-43,2.3,aqua)
   txt(used?'발견 완료':a.name,0,-124,23,cream)
  })
 }
 const to=G.march||Realm.ready(s.n)&&Realm.goal(s.n)
 if(to&&dist(H,to)>133){
  const a=ang(H,to)
  for(let j=0;j<4;j++)withAt(H.x+cos(a)*(92+42*j),H.y+sin(a)*(92+42*j),1,a,()=>{
   p('M-9 -12 L9 0 -9 12 -5 0Z',G.march?.relic!=null?trim:cream,ink,2)
  })
 }
}
function realmLabel(u,dense){
 if(u.regent){
  const co=u.enraged?'#ff8563':trim
  el(u.x,u.y,83,23,null,co,3)
  if(!dense)txt(types[u.k],u.x,u.y-179,22,co,ink,5)
  meter(u.x-59,u.y-163,118,10,u.hp/u.max,'#e94068',co)
  return
 }
 const y=u.y-(u.elite?107:76)
 if(u.elite&&!dense&&dist(H,u)<470||!dense&&u.hp<u.max&&dist(H,u)<190){
  txt((u.elite?'정예  ':'')+'Lv.'+u.lv+'  '+types[u.k],u.x,y,17,u.elite?trim:light,ink,4)
 }
 if(u.hp<u.max)meter(u.x-20,y+12,40,6,u.hp/u.max,'#e7465d','#ff9376')
}
function beastPortrait(k,g,walk,atk){minion(k,g,false,0,walk,atk)}

// The chart and the small radar share the actual world coordinates. Choosing
// a destination plots a walking route, so travel works with hostile units nearby.
let chartPick=null
function openChart(){
 if(!G.realm)return
 command(14)
 chartPick=Realm.current().n
}
function worldChart(){
 const a=Realm.sites[chartPick],w=Realm.worlds[a.w],wide=splitPanel()
 const zoom=260/Realm.width,mx=v=>v.x*zoom,my=v=>v.y*zoom
 const move=(v,key)=>{
  command(-1)
  marchTo(v)
  if(key!=null)G.march.relic=key
  else G.march.landmark=true
  save()
 }
 uiBlock(wide?-292:0,wide?150:0,()=>{
  txt(w.name+'   지도',-267,-405,33,cream,null,0,'left')
  if(!wide)hallClose(247,-405,()=>command(-1))
  txt('◆ 내 위치     ● 포탈     ★ 유적',wide?258:178,-404,18,aqua,null,0,'right')
  withAt(0,-143,1,0,()=>{
   box(-272,-208,544,416,19,'#12213a',trim,2.6)
   const r=rng(138+w.w)
   for(const s of Realm.sites.slice(a.w*4,a.w*4+4)){
    const x=mx(s.gate),y=my(s.gate),chosen=s===a
    box(x-129,y-97,258,194,12,w.deep,chosen?trim:'#233755',chosen?4:1.5)
    el(x,y,122,92,w.ground+'ad')
    for(let i=0;i<20;i++){
     const px=x-114+r()*226,py=y-80+r()*160
     el(px,py,9,5,w.ground+'a1')
     if(i%2===1)withAt(px,py,.67,0,()=>p('M-17 4 L-7 -14 0 -5 6 -21 19 4Z',w.deep+'c1'))
    }
    c.beginPath();c.moveTo(x,y)
    for(const v of [...s.nests,s.den])c.lineTo(mx(v),my(v))
    c.lineWidth=4;c.strokeStyle=w.road;c.stroke()
    for(const t of s.relics)if(!G.gates.relics?.[t.id]){
     dot(mx(t),my(t),9,ink);star(mx(t),my(t),10,trim)
    }
    dot(x,y,8,aqua,ink,3)
    withAt(mx(s.den),my(s.den)+8,.62,0,()=>minion(s.k,false,false,0,0,0))
    box(x-78,y+59,156,31,10,'#131e35ed')
    txt(s.name,x,y+75,19,chosen?trim:pearl,null)
    add(x-128,y-240,256,194,()=>{chartPick=s.n},'district'+s.j)
   }
   if(G.march){
    c.save();c.setLineDash([7,5]);c.beginPath();c.moveTo(mx(H),my(H));c.lineTo(mx(G.march),my(G.march))
    c.strokeStyle='#ffffff';c.lineWidth=3;c.stroke();c.restore()
   }
   withAt(mx(H),my(H),1,0,()=>p('M0 -13 L9 0 0 12 -9 0Z',light,ink,3))
  })
 })
 uiBlock(wide?290:0,wide?-230:0,()=>{
  if(wide)hallClose(247,-12,()=>command(-1))
  txt(a.name+'    Lv.'+a.lv,-261,111,30,cream,null,0,'left')
  hallButton('chartPortal',188,109,148,55,'월드 포탈',()=>command(14),'plain',20)
  const b=Realm.progress(a.n)
  const label=Realm.wait(a.n)?'재등장 '+Realm.wait(a.n)+'초':Realm.ready(a.n)?'출현':b.kills+' / '+a.need+' 처치'
  const dest=Realm.boss(a.n)||a.den
  hallButton('walkDen',0,192,526,74,types[a.k]+'  ·  '+label+'     둥지로 '+round(dist(H,dest)/10)+'m',()=>move(dest),'gold',22)
  for(let i=0;i<3;i++){
   const v=a.relics[i],taken=G.gates.relics?.[v.id]
   hallButton('walkRelic'+i,0,274+i*68,526,58,v.name+'    ·    '+(taken?'탐색 완료':round(dist(H,v)/10)+'m  이동'),()=>move(v,v.id),taken?'off':'plain',21)
  }
  if(wide)txt('지도를 눌러 목적지를 고르세요',0,36,22,trim,null)
 })
}
