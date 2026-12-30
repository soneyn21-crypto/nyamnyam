let destination,province
function selectProvince(n){
 province=n
 let list=waypoints[n],unlocked=list.slice(0,stampCount(n)>=3?6:5)
 destination=n===chapter&&G.march?.trip?G.march:unlocked.filter(a=>!G.travel.seen[a.key]).sort((a,b)=>dist(H,a)-dist(H,b))[0]||list[0]
}
function openJourney(){selectProvince(chapter)}
function tripTo(a){
 marchTo(a);G.march.trip=true;G.march.name=a.name;G.march.key=a.key
 save()
}
function journeyScreen(){
 if(G.raid){
  txt('토벌을 마치고 여행할 수 있어요',0,-33,28,cream,null)
  smallBox(0,88,352,80,'토벌로 돌아가기',()=>command(-1),true,24)
  smallBox(0,195,352,80,'철수 안내',()=>command(11,2),false,24)
  return
 }
 const t=G.travel,n=province,here=chapter===n,list=waypoints[n],count=stampCount(n),sites=list.slice(0,count>=3?6:5)
 const m=.068,top=-94
 regions.forEach((s,i)=>{
  smallBox(-210+140*i,-332,134,56,i>t.far?(i+1)+'장  잠김':s,()=>selectProvince(i),n===i,21)
 })
 box(-276,-298,552,408,18,'#1a2135',trim,2)
 if(here)withAt(0,top,m,0,mapArt)
 else{
  box(-262,top-191,524,382,12,colorSets[n][0])
  withAt(0,top,m,0,()=>{
   c.scale((chapter^n)&1?-1:1,(chapter^n)&2?-1:1)
   for(let o of objects)if(o.k==='tree')dot(o.x,o.y,82,'#21205238')
   for(let [x,y,w,h] of lakes)el(x,y,w,h,'#4bd3e1','#c1ed9c',22)
   for(let [x,y,w] of pathLines)dot(x,y,w*.83,'#e6d390')
  })
 }
 if(here&&!touring())for(let [i,a] of camps.entries())flagIcon(a.x*m,top+a.y*m,G.camps[i].won?cyan:a.flag,1.03)
 let a=destination
 if(here){
  let x=H.x*m,y=top+H.y*m
  c.setLineDash([5,7]);p('M'+x+' '+y+' L'+a.x*m+' '+(top+a.y*m),null,'#fffaca',3);c.setLineDash([])
  dot(x,y,10,cyan,ink,3);dot(x,y,4,'#fff')
  if(a.key==null)flagIcon(a.x*m,top+a.y*m,light,1.52)
 }
 for(let v of sites){
  let x=v.x*m,y=top+v.y*m,found=t.seen[v.key],on=v.key===a.key
  let co=found?cyan:v.i===5?'#ffabff':trim
  if(on)dot(x,y,26,'#fffcc878',light,3)
  dot(x,y,18,ink,co,2.8)
  if(found)txt('✓',x,y+1,22,cyan,null)
  else star(x,y,16,co)
  let ly=y+(v.key===1||y>47||here&&abs(H.x-v.x)<960&&H.y>v.y&&H.y-v.y<940?-32:32),lx=clamp(x,-205,205)
  txt(v.name,lx,ly,18,on?light:co,ink,4)
  add(x-31,y-30,62,60,()=>destination=v)
  add(lx-58,ly-13,116,26,()=>destination=v)
 }
 if(here)add(-264,top-192,528,384,(x,y)=>{
  let s=min(1.1,(W-18)/618,(B-23)/924)
  destination={x:round((x-W/2)/s/m),y:round(((y-B/2)/s-top)/m),name:'내가 찍은 길'}
  bound(destination)
 },'route')
 if(n>t.far){
  box(-264,-286,528,384,14,'#17162de6')
  txt(regions[n],0,-121,34,trim)
  txt(regions[n-1]+' 해방 후 길이 열립니다',0,-62,23)
 }
 txt('여행 도장  '+count+' / 6',-265,143,23,trim,null,0,'left')
 txt(count<3?'세 곳을 찾으면 비경이 열려요':count<6?'비경 발견  ·  평시 여행 속도 증가':'이 지역 탐방 완료  ·  쾌속 이동',265,144,19,cyan,null,0,'right')
 box(-274,169,548,148,18,'#1a1932','#756286',2)
 let v=a.key!=null?list[a.key%6]:a,found=t.seen[a.key],block=travelBlock()
 if(here){
  txt(v.name||'내가 찍은 길',-246,205,29,light,null,0,'left')
  txt(round(dist(H,a)/10)+' m',244,205,23,cyan,null,0,'right')
  let detail=found?v.note:v.key==null?'지도에서 빈 곳을 눌러 목적지를 바꿀 수 있어요.':legacy.stamps?.[v.key]?'이번 원정에서 방문하면 바로 이동할 수 있어요.':'첫 발견 보상  ·  제련석 '+(v.i===5?6:2)+'개와 이동 거점'
  if(v.i===5){detail=waySpirits[n].join('  ·  ');wayFairy(n,-210,245,.9)}
  txt(detail,v.i===5?21:0,249,20,cream,null)
  txt(found&&block?block:'명소나 빈 곳을 누르세요  ·  이동 조작으로 여행 취소',0,289,18,found&&block?'#ffa590':'#c9badf',null)
  let going=G.march?.trip&&dist(G.march,a)<1
  smallBox(-137,376,257,77,going?'여행 멈추기':'걸어서 출발',()=>{if(going){G.march=null;command(-1)}else tripTo(a)},!found||!!block,25)
  if(found&&!block)smallBox(137,376,257,77,'바로 이동',()=>waygate(v),true,25)
  else smallBox(137,376,257,77,'다음 명소  ›',()=>destination=sites[((v.i??-1)+1)%sites.length],false,23)
 }else{
  let front=n===t.far&&!t.complete
  txt(regions[n],0,206,30,trim,null)
  txt(n>t.far?'먼 곳에서 들려오는 이야기':front?'떠났던 전장으로 복귀합니다':'해방된 땅을 군단과 함께 여행합니다',0,250,22)
  txt(n>t.far?'다음 장의 성채를 향해 진군하세요':block||'살아 있는 동료만 함께 건너갑니다',0,289,19,cyan,null)
  if(n<=t.far&&!block)smallBox(0,376,528,77,front?'전장으로 복귀':'이 지역으로 건너가기',()=>changeProvince(n),true,25)
  else smallBox(0,376,528,77,'현재 위치 보기',openJourney,false,24)
 }
}
function journeyObjective(x,y,s){
 let a=G.march
 withAt(x,y,s,0,()=>{
  frame(-157,0,314,57,20,grad(0,57,'#28626a','#1c2c48'))
  star(-126,29,19,trim)
  txt(a?.trip?a.name+'  ·  '+round(dist(H,a)/10)+' m':regions[chapter]+'  ·  토벌 의뢰 ›',13,30,22,cream,null)
 })
 add(x-157*s,y,314*s,57*s,()=>touring()&&!a?.trip?command(11,2):command(6))
}
function travelNotice(){
 let d=G.travel.notice
 if(!d||G.hunt.lead||trailPrompt()||G.time-d.at>3.6||rareEnemy()||G.prize&&G.time-G.prize.at<3.1)return
 let a=waypoints[chapter][d.key%6]
 withAt(W/2,portrait?min(B*.305,373):232,1,0,()=>{
  c.globalAlpha=min(1,(3.6-G.time+d.at)*3)
  box(-200,-40,400,80,22,'#1e1a37ec',trim,2)
  txt(a.name+' 발견   '+d.n+' / 6',0,-15,25,trim,null)
  txt(a.i===5?waySpirits[chapter][0]+'의 영구 축복':d.n===3?'숨겨진 비경의 위치가 드러났어요!':(d.ore?'제련석 +'+d.ore+'   ·   ':'')+'여행 지도에서 바로 이동 가능',0,17,19,cyan,null)
 })
}

// Painted at the same scale and with the same outlines as the garrisons.
const travelColors=[
 ['#ed6047','#a63b41','#ffdf73','#74c84e','#fff3b1'],
 ['#27c5c3','#22649e','#f99276','#54cda6','#c4fff0'],
 ['#ed9840','#952f45','#ffe570','#de613a','#ffe1ac'],
 ['#ae88ff','#514495','#86fff7','#8056d0','#fdd2ff']
]
function nearLandmark(o){
 return waypoints[chapter].some(a=>abs(a.x-o.x)<154&&a.y-o.y<169&&o.y-a.y<242)
}
function landmarkBase(a){
 let r=rng(a.key+933),[red,dark,accent,leaf,petal]=travelColors[chapter]
 let wood='#965037',rim='#4b2c3b',wall='#ffebbb'
 el(0,-10,157,65,'#174d5334')
 if(a.kind===1){
  el(0,-24,163,72,'#399cb9','#a7f4df',6)
  el(0,-30,142,56,'#3279a7')
  for(let j=0;j<26;j++)el(r()*216-108,r()*78-64,r()*13+3,2,'#b9fffa90')
  for(let j=0;j<6;j++)box(-35-j*2,-36+j*15,70+j*4,15,3,j%2?'#f2b16a':'#ffce7d',rim,3)
  for(let x of [-46,46])for(let y of [-29,39]){
   box(x-9,y-22,18,29,5,wood,rim,3);el(x,y-21,10,5,wall,rim,2)
  }
 }else{
  el(0,-8,126,48,'#ebc389')
  el(0,-5,111,37,'#ffe2a2')
  for(let i=0;i<15;i++)el((r()-.5)*163,r()*27-1,4+r()*7,3,'#d7a774')
 }
 for(let side of [-1,1])for(let j=0;j<7;j++){
  let x=side*(65+r()*91),y=r()*46-19
  dot(x,y,11+r()*10,leaf,shade,2.6);dot(x-3,y-6,7,petal+'8c')
  for(let k=0;k<3;k++)dot(x-7+r()*18,y-8+r()*14,3,k?petal:accent)
 }
 if(a.kind===0||a.kind===2){
  p('M-50 0 L-34 -121 H34 L50 0 Q0 15 -50 0Z',wall,ink,5)
  p('M25 -118 L47 -1 Q32 4 20 3 L10 -118Z','#e2a766')
  for(let y of [-101,-55])p('M-43 '+y+' h86 l1 15 h-88Z',red,rim,3)
  if(a.kind===2){
   box(-32,-172,64,51,3,accent,ink,4)
   p('M-19 -168 V-117 M19 -168 V-117',null,ink,5)
   box(-49,-124,98,14,5,dark,ink,4)
  }
  let y=a.kind===2?-170:-120
  withAt(0,y,1,0,()=>{
   p('M-51 1 Q-37 -39 0 -57 Q39 -36 51 1Z',red,ink,5)
   p('M1 -53 Q23 -24 26 -1 H47 Q34 -28 1 -53',dark)
   box(-52,-4,104,10,5,accent,ink,3);jewel(0,-57,1.14,accent)
  })
  box(-15,-38,30,42,13,wood,rim,4);dot(7,-16,3,gold)
  for(let x of [-26,26])box(x-5,-85,10,19,5,dark,ink,2)
 }else if(a.kind===1){
  box(-93,-133,10,116,4,wood,ink,3)
  p('M-88 -126 Q-132 -152 -161 -117 Q-131 -95 -88 -100Z',red,ink,4)
  dot(-136,-121,4,ink);p('M-109 -126 l-12 12 M-99 -124 l-11 12',null,light,4)
  box(-109,-86,46,36,5,wood,ink,4);star(-85,-69,14,light)
 }else if(a.kind===3){
  box(-84,-108,168,108,6,wall,ink,5)
  box(36,-172,27,64,3,'#c87954',ink,4);box(30,-176,39,14,4,rim,ink,4)
  for(let x of [-75,-29,29,75])box(x-5,-105,10,104,2,wood,rim,3)
  box(-21,-62,42,63,18,wood,ink,4);jewel(0,-39,1.1,accent)
  for(let side of [-1,1]){
   let x=side*53
   box(x-16,-63,32,34,6,accent,ink,4)
   p('M'+x+' -61 v32 m-14 -16 h28',null,rim,3)
   box(x-21,-29,42,12,4,leaf,rim,2)
  }
  p('M-112 -86 L-66 -151 H65 L111 -86Z',dark,ink,6)
  for(let j=0;j<3;j++){
   let w=66+j*14,y=-149+21*j
   p('M-'+w+' '+y+' h'+w*2+' l14 18 q-10 12 -27 4 H-'+(w-12)+' q-21 8 -26 -5Z',red,ink,3.5)
  }
  p('M-42 -78 L0 -127 42 -78Z',wall,ink,4)
  dot(0,-94,11,dark,ink,3);star(0,-94,9,light)
 }else{
  for(let side of [-1,1])withAt(side*65,0,1,side*.12,()=>{
   let h=a.kind===4?112:152
   box(-22,-h,44,h,8,'#abb1c7',ink,4)
   box(-14,-h,13,h-9,6,'#e6edf1')
   for(let y of [-h,-41,-18])box(-30,y,60,19,6,dark,ink,4)
   jewel(0,-h*.58,1.38,accent)
   p('M-29 -112 Q-33 -125 -4 -126 Q19 -137 30 -114 Q21 -95 14 -106 Q-6 -92 -12 -109Z',leaf,shade,3)
  })
  if(a.kind===5){
   p('M-89 -133 Q-68 -208 0 -209 Q71 -209 88 -133 L46 -124 Q0 -202 -46 -124Z',dark,ink,5)
   jewel(0,-189,2.6,accent)
   el(0,-77,51,83,grad(-160,4,'#241351','#7863ea',accent),light,4)
  }else{
   p('M-35 -11 L-27 -146 0 -170 28 -144 34 -11Z','#676385',ink,5)
   p('M-27 -145 L0 -169 -11 -143 -13 -17 -32 -13Z','#b6b9d4')
   jewel(0,-112,2.15,accent)
   p('M0 -81 v40 m-14 -30 l14 13 14 -13',null,petal,4)
  }
  for(let i=0;i<3;i++)box(-53-i*13,-23+i*11,106+i*26,13,4,'#cac3d8',ink,3)
 }
}
function landmark(a){
 let [red,dark,accent,leaf,petal]=travelColors[chapter],t=clock
 sprite('travel'+a.key,0,0,410,340,266,()=>landmarkBase(a),1.18)
 if(a.kind===0)withAt(0,-124,1,t*.66,()=>{
  for(let i=0;i<4;i++)withAt(0,0,1,PI*i/2,()=>{
   p('M0 -27 L-27 -34 -23 -97 0 -99Z',cream,ink,3.5)
   p('M-23 -92 L0 -93 0 -77 -24 -76Z',red)
   p('M-24 -54 h24 M-24 -68 h24',null,'#e2ad6d',3)
   box(-4,-103,8,107,4,'#b46744',ink,3)
  })
  dot(0,0,15,red,ink,4);dot(0,0,7,trim,ink,2)
 })
 if(a.kind===1)withAt(25,-47+sin(t*2)*4,.94,.05*sin(t*2),()=>{
  p('M0 0 V-134',null,ink,7)
  p('M-5 -124 Q-65 -91 -72 -37 L-5 -32Z',light,ink,4)
  p('M4 -107 Q54 -86 64 -42 L4 -36Z',red,ink,4)
  star(-29,-67,19,red)
  p('M1 -132 L44 -118 1 -107Z',accent,ink,3)
  p('M-88 -28 L85 -28 56 1 H-54Z','#b46038',ink,5)
  box(-90,-31,179,10,5,trim,ink,3);el(0,4,61,3,'#c9ffff')
 })
 if(a.kind===2){
  glow(0,-146,88,accent+'bb')
  withAt(0,-146,1,0,()=>{let d=224*cos(t*.8);p('M0 0 L'+d+' -36 V31Z','#fff9be70')})
  star(0,-146,20+5*sin(t*3))
 }
 if(a.kind===3)for(let i=0;i<5;i++){
  let f=(t*.49+i*.2)%1;dot(51+22*f*sin(t+f),-177-f*72,6+f*12,'#fffadc74')
 }
 if(a.kind>3){
  glow(0,-95,104,accent+'88')
  for(let i=0;i<7;i++){let u=i*.8976+t*.49;jewel(52*cos(u),-80+60*sin(u),.73,accent)}
  if(a.kind===5)star(0,-80,40+sin(t*3)*7)
 }
}
function travelArt(X,Y,w,h){
 trailSigns(X,Y,w,h)
 let [red,dark,accent,leaf,petal]=travelColors[chapter]
 for(let a of openSites()){
  if(a.x<X-450||a.x>X+w+450||a.y<Y-350||a.y>Y+h+520)continue
  let known=G.travel.seen[a.key]
  withAt(a.x,a.y,1,0,()=>{
   for(let i=0;i<26;i++){
    let d=i*2.4,r=186+70*sin(i*58)+i*5
    el(cos(d)*r,sin(d)*r*.61,17,6,petal+'51')
   }
   landmark(a)
   for(let i=0;i<29;i++){
    let t=clock*.23+i*17.3,y=102-((clock*25+i*59)%322)
    let x=sin(t)*247+24*cos(i*11.2)
    if(i%4===0)star(x,y,8+3*sin(9*t),light)
    else withAt(x,y,1,t*3,()=>el(0,0,6,2.8,i%2?petal:accent))
   }
   let y=[-256,-225,-264,-213,-207,-253][a.kind]
   box(-93,y-19,186,38,18,'#241e39ed',known?cyan:trim,2)
   star(-71,y,12,known?cyan:gold)
   txt(a.name,10,y+1,21,known?cyan:cream,null)
   if(!known)el(0,7,100+6*sin(clock*3),47,null,'#ffffd8cf',3)
  })
 }
}

function wayFairy(n,x,y,s){
 let co=['#95ef66','#62faff','#ff9248','#e3adff'][n]
 withAt(x,y,s,0,()=>{
  glow(0,0,32,co+'85')
  for(let k of [-1,1])withAt(0,0,k,0,()=>{
   p('M6 1 Q17 -19 25 -12 Q26 -1 13 5 Q22 6 16 10 Q10 12 6 1Z','#f6fff5',ink,2.4)
  },.77+.19*sin(clock*20))
  dot(0,0,14,co,ink,3)
  el(0,2,11,9,light)
  for(let k of [-1,1])el(k*4,1,1.9,3.3,ink)
  if(n===0)p('M0 -10 Q-17 -11 -13 -22 Q0 -23 0 -10 Q0 -25 14 -24 Q14 -11 0 -10Z',co,ink,2.2)
  if(n===1)dot(5,-14,6,cyan,ink,2)
  if(n===2)flame(0,-9,.63,'#ff5847',gold)
  if(n===3)star(0,-13,12,gold)
 })
}
function fairyTrail(){
 for(let i=0;i<4;i++)if(hasSpirit(i)){
  let t=clock*1.24+i*PI/2
  wayFairy(i,65*cos(t),-61+29*sin(t)+4*sin(3*t),.86)
 }
}

// Narrow stepping-stone trails connect the open landmarks to the nearest highway.
// The secret site has no road. Trails are baked into the terrain tiles once.
let trailRegion=-1,trailTiles=new Map(),forks=[]
function makeTrails(){
 if(trailRegion===chapter)return
 trailRegion=chapter;trailTiles.clear();forks=[]
 for(let v of waypoints[chapter].slice(0,5)){
  let best=Infinity,start
  for(let [x,y] of pathLines){
   let d=hypot(v.x-x,v.y-y)
   if(d<best){best=d;start={x,y}}
  }
  if(best<230)continue
  let angle=ang(start,v),dx=cos(angle),dy=sin(angle)
  let r=rng(637+v.key)
  for(let d=60;d<best-93;d+=32){
   let q=sin(d/best*PI*2)*min(best*.085,94)+r()*17-8
   let x=start.x+dx*d-dy*q,y=start.y+dy*d+dx*q
   if(lakeAt(x,y,10))continue
   if(d===(v.key===0?252:92)&&!camps.some(a=>dist(a,{x,y})<440))forks.push({x:x+dy*56+(v.key===0?134:0),y:y-dx*56,v,angle})
   for(let i=floor((x-32)/512);i<=floor((x+32)/512);i++)for(let j=floor((y-32)/512);j<=floor((y+32)/512);j++){
    let k=i+','+j
    if(!trailTiles.has(k))trailTiles.set(k,[])
    trailTiles.get(k).push({x,y,d})
   }
  }
 }
}
function trailGround(tx,ty){
 makeTrails()
 for(let {x,y,d} of trailTiles.get(tx+','+ty)||[]){
  el(x,y+2,17,10,'#5b3f5654')
  el(x,y,16,9,['#ffedac','#f9ecc3','#ffd6a1','#e8cceb'][chapter],'#9c77668a',1.8)
  el(x+8*sin(d),y-3,5,2,'#fff8d2')
  if(d%3===0)flower(x+21,y+5,4,travelColors[chapter][4])
 }
}
function trailSigns(X,Y,w,h){
 for(let {x,y,v,angle} of forks){
  if(x<X-110||x>X+w+110||y<Y-24||y>Y+h+130||dist(H,v)<234)continue
  withAt(x,y,1,0,()=>{
   el(0,0,28,8,'#16264a50')
   box(-7,-69,14,69,4,'#90432e',ink,3)
   box(-68,-65,136,35,9,'#7e412c',ink,3)
   box(-65,-63,130,5,3,'#ffc27d')
   txt(v.name,0,-45,18,light,ink,2)
   withAt(0,-82,1,angle,()=>p('M-15 -9 L18 0 -15 9 -9 0Z',G.travel.seen[v.key]?cyan:gold,ink,3))
  })
 }
}
