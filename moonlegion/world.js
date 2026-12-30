const camps=[
 {x:685,y:-385,name:'붉은갓 부락',flag:'#f34e47',boss:0,army:[0,0,1,0,2,5],size:10},
 {x:630,y:862,name:'달여우 숲',flag:'#f18632',boss:3,army:[3,3,5,2,0,3],size:15},
 {x:-1100,y:474,name:'돌뿔 요새',flag:'#8864e8',boss:4,army:[4,1,4,3,5,4],size:19},
 {x:-1160,y:-790,name:'그믐 성채',flag:'#cb277a',boss:6,army:[6,5,2,4,3,6],size:22}
]
const lakes=[[-617,-178,284,121],[75,683,230,133],[1140,264,180,255],[-1320,-129,198,156],[392,-1012,317,146]]
const roads=[[[ -1970,1020],[-1110,475],[-730,422],[-415,225],[-192,165],[38,22],[278,-32],[529,-248],[685,-385],[1300,-502],[2000,-971]],
 [[-1160,-790],[-978,-406],[-946,22],[-1100,474],[-734,900],[-300,1031],[267,928],[630,862],[826,446],[786,74],[685,-385]],
 [[279,-32],[362,252],[560,475],[630,862],[1002,1100],[1260,1510]],
 [[-1170,-774],[-768,-841],[-472,-676],[-85,-634],[213,-500],[680,-385]],
 [[-1160,-790],[-1524,-986],[-1960,-1203]]]
const boundX=3870,boundY=2830
for(let [i,a] of camps.entries()){a.x*=2.25;a.y*=2.25;a.size+=10+3*i}
for(let path of roads)for(let a of path){a[0]*=2.25;a[1]*=2.25}
for(let lake of lakes.slice(1)){lake[0]*=2.25;lake[1]*=2.25;lake[2]*=1.65;lake[3]*=1.65}
let objects=[],tiles=new Map(),pathLines=[]
function terrainSetup(){
 for(let road of roads){
  let last=road[0]
  for(let i=0;i<road.length-1;i++){
   let [x,y]=road[i],[a,b]=road[i+1],dx=a-x,dy=b-y,n=Math.ceil(hypot(dx,dy)/28)
   for(let j=1;j<=n;j++){
    let u=j/n,xx=x+u*dx+sin(u*TAU)*dy*.04,yy=y+u*dy-sin(u*TAU)*dx*.06
    pathLines.push([xx,yy,69+sin(xx*.021+yy*.006)*9]);last=[xx,yy]
   }
  }
 }
 const r=rng(817)
 for(let i=0;i<7150;i++){
  let x=r()*8520-4260,y=r()*6580-3290
  if(r()<.33||abs(x)<860&&abs(y)<505||lakeAt(x,y,20)||camps.some(o=>hypot(x-o.x,y-o.y)<435)||pathLines.some(([a,b])=>hypot(x-a,y-b)<138))continue
  prop(x,y,r()<.45?'tree':r()<.57?'shrub':'rock',.55+r()*.75)
 }
 for(let i=0;i<2600;i++){
  let x=r()*8260-4130,y=r()*6300-3150
  if(abs(x)<boundX+75&&abs(y)<boundY+62)continue
  prop(x,y,'tree',.88+r()*.6)
 }
 for(let [x,y,w,h] of lakes)for(let i=0;i<26;i++){
  let a=r()*TAU;prop(x+cos(a)*w*.95,y+sin(a)*h*.94,'reeds',.6+r()*.6)
 }
 for(let [x,y,s=1] of [[-740,66,1.28],[-630,83,1.04],[-776,246,1.35],[-685,344,1.3],[-563,381,1.15],[-463,493,1.2],[-350,506],[-181,551],[-351,-290,1.08],[-215,-328,1.19],[-100,-392,1.26],[29,-343,1.04],[112,-409],[276,-310,1.12],[371,-390],[724,91,1.1],[808,178,1.22],[669,272,1.16],[570,368,1.26],[710,498,1.2],[395,522],[232,530]])prop(x,y,'tree',s)
 for(let [x,y,s=1] of [[-500,-278],[-350,-234],[-273,-274],[-94,-293],[118,-304],[211,-317],[321,-272],[-601,113],[-512,67],[-576,285],[-480,362],[-335,420],[-156,409],[11,413],[356,403],[535,289],[624,202],[708,112],[688,50],[607,-39],[336,-226],[-270,-93],[-283,285],[180,331]])prop(x,y,'shrub',s)
 for(let [x,y,s=1] of [[-456,25,1.25],[-291,-67,.69],[190,-262,1.25],[532,214,1.06],[458,232,.63],[-392,377,1.2],[214,314,.75],[640,-11,.73],[304,-205,.67],[-486,215,.59],[-127,-260,.84]])prop(x,y,'rock',s)
 for(let [x,y] of [[-309,26],[85,-257],[413,290],[-341,324],[-549,104],[279,-217],[630,124]])prop(x,y,'mush',1)
 prop(-369,97,'sign',1);prop(-521,161,'fence',1);prop(-622,184,'fence',.96)
 for(let [id,a] of camps.entries()){
  const add=(x,y,k,s=1)=>prop(x+a.x,y+a.y,k,s,id)
  // A clear gate into the courtyard. Merge neighboring panels for collision.
  for(const d of [-1,1])for(const t of [154,258])add(t*d,-190,'wall')
  for(let i of [-1,1]){
   add(i*200,-96,'tent',1.03);add(i*304,-16,'tower',1)
   add(i*247,93,'tent',.9);add(i*268,194,'wall',.94)
   add(i*164,194,'wall',.94);add(i*126,194,'torch')
  }
  add(0,-101,'tent',1.44);add(-120,-17,'flag',1.16);add(109,120,'flag',1)
  add(-92,79,'fire',1)
 }
 prop(410,-117,'flag',1.13,0);prop(509,-94,'wall',.9,0)
 objects.sort((a,b)=>a.y-b.y)
}
function lakeAt(x,y,d=0){return lakes.find(([a,b,w,h])=>((x-a)/(w+d))**2+((y-b)/(h+d))**2<1)}
function prop(x,y,k,s,id=0){objects.push({x,y,k,s,id,v:abs(floor(x*y))%6})}
function grass(x,y,s,color){
 withAt(x,y,s,0,()=>p('M-9 0 Q-9 -5 -14 -9 Q-6 -8 -3 -3 Q-5 -8 -2 -14 L1 -3 Q4 -10 11 -11 Q6 -8 6 -2 L13 -5 9 0Z',color))
}
const permanent=new Set(['tree','shrub','mush','rock','reeds','sign','fence','wall'])
function drawTile(tx,ty){
 let X=tx*512,Y=ty*512
 const tileRoad=pathLines.filter(([x,y])=>abs(x-X-256)<405&&abs(y-Y-256)<405)
 let tile=document.createElement('canvas');tile.width=tile.height=514
 let old=c;c=tile.getContext('2d');c.translate(1-X,1-Y)
 let colors=colorSets[chapter];c.fillStyle=colors[0];c.fillRect(X-1,Y-1,514,514)
 for(let i=tx-1;i<=tx+1;i++)for(let j=ty-1;j<=ty+1;j++){
  let r=rng(i*81932+j*1024+66)
  for(let k=0;k<23;k++){
   let x=i*512+r()*512,y=j*512+r()*512
   glow(x,y,r()*174+95,r()<.5?colors[1]:colors[2])
  }
 }
 for(let [i,a] of camps.entries())if(i){
  glow(a.x,a.y,836,['','#f5cc65df','#95afe6ee','#9174caff'][i])
 }
 for(let j=0;j<3;j++){
  for(let [x,y,w] of pathLines){
   if(abs(x-X-256)>358||abs(y-Y-256)>358)continue
   el(x,y,w-j*7,(w-j*7)*.87,[['#aacc64','#d8cf73','#efd58b'],['#b0ce8a','#e7cd8d','#ffe5a8'],['#cd9249','#e3a55d','#f0ca8c'],['#9c7fae','#ac8da9','#d7adc4']][chapter][j])
  }
  camps.forEach((a,i)=>el(a.x,a.y,348-j*10,237-j*10,['#b5bf6e','#dabe7c',['#eac585','#eeb970','#cab6a7','#b394a0'][i]][j]))
 }
 for(let i=tx-1;i<=tx+1;i++)for(let j=ty-1;j<=ty+1;j++){
  let r=rng(i*99+j*79458+564)
  for(let k=0;k<417;k++){
   let x=i*512+r()*512,y=j*512+r()*512
   let seed=rng(1711*i+j*17+k*322);if(abs(x-X-256)>310||abs(y-Y-256)>310)continue
   let road=tileRoad.some(([a,b,w])=>(x-a)**2+((y-b)*1.13)**2<(w-3)**2)||camps.some(a=>((a.x-x)/346)**2+((a.y-y)/231)**2<1)
   let v=seed(),s=seed()*.7+.47
   if(road){
    if(v<.16){el(x,y,7*s,4*s,'#c4a564');el(x,y-2,6*s,3*s,'#fff0bc')}
    else el(x,y,4+s*9,2+s*3,v>.55?'#ffecac60':'#ce984b30')
   }else if(v<.058){
    grass(x,y,s,'#55b355')
    for(let l=0;l<3;l++){let u=seed()*21-10;flower(x+u,y-seed()*12,1.7+seed()*1.4,l===1?'#ffdf4a':v<.013?'#ff9fb0':'#ffffdf')}
   }else if(v<.39)grass(x,y,s*.87,v<.23?['#49ab5b9c','#21917d93','#a6634b9c','#50327786'][chapter]:['#eaff8b9c','#d6fff19c','#fff5979c','#ffd6ff9c'][chapter])
   else {el(x,y,10*s,4*s,v>.72?'#e4fa8f53':'#479f5b32');el(x+11*s,y+5,5*s,2*s,'#39955830')}
  }
 }
 for(let [x,y,w,h] of lakes){
  if(abs(x-X-256)>w+300||abs(y-Y-256)>h+300)continue
  for(let [pad,dy,co] of [[19,1,'#60bc60'],[14,2,'#e6dc8d'],[8,1,'#af884f'],[3,5,'#449790'],[0,7,'#90f5de'],[-5,8,'#4fdbd3'],[-19,10,colors[3]],[-40,10,colors[4]]])el(x,y+dy,w+pad,h+pad,co)
  const r=rng(42)
  for(let i=0;i<55;i++){
   let a=r()*TAU,b=sqrt(r())*.87,u=x+cos(a)*b*w,v=y+sin(a)*b*h
   el(u,v,6+r()*16,1.9,'#c3ffff93')
   if(i%6===0){
    el(u,v+3,17,9,'#228a85');el(u,v,17,9,'#8bda4e');el(u-3,v-3,11,4,'#bbf36a')
    if(i%3===0)flower(u-2,v-7,4.5,'#ffb7da')
   }
  }
 }
 trailGround(tx,ty)
 if(chapter===1){drawCanal(X,Y);pearlCourt(X,Y);skyNest(X,Y)}
 c=old;return tile
}
function ground(x,y,w,h){
 for(let i=floor(x/512);i<=floor((x+w)/512);i++)for(let j=floor(y/512);j<=floor((y+h)/512);j++){
  let key=i+','+j
  if(!tiles.has(key)){
   if(tiles.size>=40){let first=tiles.keys().next().value;tiles.get(first).close?.();tiles.delete(first)}
   let tile=drawTile(i,j);tiles.set(key,tile);let reg=chapter
   if(typeof createImageBitmap==='function')createImageBitmap(tile).then(bitmap=>{if(chapter===reg&&tiles.get(key)===tile)tiles.set(key,bitmap);else bitmap.close()}).catch(()=>{})
  }
  c.drawImage(tiles.get(key),1,1,512,512,512*i,512*j,512,512)
 }
 for(let [a,b,u,v] of lakes)for(let i=0;i<14;i++)star(a+u*sin(i*13)*.78,b+v*cos(i*8)*.5,3+3*sin(clock*3+i),'#ffffffbe')
}
function foliage(x,y,s,v,r){
 const colors=chapter?[[],['#105268','#207781','#1b9b91','#2ac9a8','#71edaf'],['#893646','#b45337','#e86d36','#ffa843','#ffe477'],['#382d62','#493682','#6a4da9','#ac73dc','#e0a2ff']][chapter]:[['#196350','#238459','#3dad55','#76ce4b','#ace857'],['#175958','#207c68','#30a96a','#5fcf63','#96e96c'],['#266745','#3f9146','#74bd3b','#a7d945','#d8f05f']][v%3]
 withAt(x,y,s,0,()=>{
  let bulbs=[[-35,-7,24],[-44,11,16],[-27,18,23],[0,20,25],[26,17,23],[40,0,22],[30,-18,19],[5,-24,26],[-19,-22,21],[0,3,41]]
  for(let [dx,dy,rad] of bulbs)dot(dx,dy,rad+3,shade)
  for(let j=0;j<4;j++)for(let [dx,dy,rad] of bulbs)dot(dx-j*1.5,dy-j*5,rad-j*3,colors[j])
  for(let i=0;i<29;i++){
   let a=r()*TAU,d=sqrt(r()),dx=d*48*cos(a)-3,dy=d*34*sin(a)-4,u=dy<0?3:2
   withAt(dx,dy,.6+r()*.63,r()-.5,()=>{
    p('M-9 -3 Q-8 6 1 7 Q10 5 9 -3 Q4 -5 0 1 Q-3 -4 -9 -3',colors[u+1])
   })
  }
 })
}
function sceneArt(k,v,col,id){
 const r=rng(v*699+32),wood='#965437',dark='#5b3730'
 if(k==='tree'&&chapter===1){
  palmTree(v)
 }else if(k==='tree'&&chapter===3){
  crystalTree(v)
 }else if(k==='tree'){
  p('M-37 -4 Q-13 -14 -22 -87 L19 -86 Q14 -27 37 -4 Q21 -1 12 -6 L6 1 -11 1 -11 -7Z',wood,dark,4)
  p('M-10 -16 Q-6 -32 -10 -62 M6 -45 Q6 -20 13 -13',null,'#623b30',4)
  grass(20,2,1,'#418f4c');grass(-22,2,.9,'#73c643')
  foliage(-25,-84,.95,v,r);foliage(31,-83,.84,v,r);foliage(2,-125,1.18,v,r)
 }else if(k==='shrub'){
  foliage(0,-24,.75,v,r);foliage(-33,-13,.42,v,r);foliage(32,-13,.5,v,r)
  for(let i=0;i<6;i++)flower(r()*80-40,-10-r()*30,2.7,v%2?'#ff9a8c':'#ffef95')
 }else if(k==='rock'){
  p('M-32 -9 L-18 -33 6 -37 25 -24 32 -4 18 2 -24 1Z','#758d9c','#476365',3)
  p('M-29 -10 L-16 -31 5 -35 22 -23 9 -15 -8 -12Z','#c6d2cc')
  p('M-28 -8 L-9 -12 8 -15 5 -3 -21 -1Z','#a2b3b6')
  p('M-17 -29 L4 -33 16 -25 1 -26Z','#f3f4d5')
  grass(25,4,.83,'#53ac4f');grass(-28,2,.64,'#4ca44b')
 }else if(k==='reeds'){
  grass(0,0,1.65,'#358759');grass(8,0,1,'#96d34b')
  if(v%2){box(-2,-29,3,26,1,'#5f933c');box(-4,-36,7,15,4,'#a46237',dark,1.5)}
 }else if(k==='mush'){
  for(let i of [-1,1])withAt(i*10,0,i>0?.67:1,i*.19,()=>{box(-4,-18,9,18,4,light,dark,2);el(0,-18,13,9,'#ff5946',dark,2);dot(-4,-22,3,light);dot(6,-17,2.3,light)})
 }else if(k==='tent'&&chapter===1){
  shellHouse(col)
 }else if(k==='tent'&&(chapter===3||id>=2)){
  box(-54,-78,108,75,9,'#817790',ink,4)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(-52+35*j,-67+22*i,34,20,3,i%2?'#93899d':'#a19aaa','#5e5276',2)
  box(-19,-51,38,49,[18,18,2,2],'#332944',ink,4)
  for(let j of [-1,1]){
    box(j*46-15,-88,30,87,6,'#6a617d',ink,3)
    box(j*46-8,-54,16,30,8,col,ink,3)
    withAt(j*46,-85,1,0,()=>p('M-22 0 L0 -38 22 0Z',col,ink,3))
    jewel(46*j,-38,.77)
  }
  p('M-39 -68 L0 -110 39 -68Z',col,ink,4)
  skull(0,-80,.75,light)
 }else if(k==='tent'&&id===1){
  el(0,-34,56,38,'#efb978',dark,3);box(-16,-35,32,36,13,dark,ink,2)
  p('M-68 -44 Q-25 -79 0 -105 Q40 -68 68 -44 Q53 -25 32 -35 Q10 -22 -4 -34 Q-26 -23 -41 -37 Q-54 -28 -68 -44',col,dark,4)
  p('M-52 -43 Q-20 -79 0 -96 Q-16 -67 -15 -41',gold)
  jewel(0,-45,1.35);grass(-2,-95,1.4,'#57c351')
 }else if(k==='tent'){
  p('M-62 -8 L-9 -91 -17 -108 3 -92 15 -110 9 -86 65 -10 Q39 11 -62 -8Z','#ffe1a6',dark,4)
  p('M-50 -13 L1 -86 56 -11 Q24 6 -50 -13',col)
  p('M-23 -3 L0 -61 24 -2Z','#442940',dark,4)
  p('M-4 -61 L-30 -6 -16 -1Z M3 -61 L16 1 33 -4Z','#ffd489',dark,2)
  p('M-25 -60 L-7 -90 7 -90 25 -60 10 -66 1 -55 -10 -67Z',col,dark,3)
  p('M-45 -24 l10 -5 -3 -6 M45 -24 l-10 -5 3 -6',null,'#ffeaa3',4)
  dot(0,-71,8,light,dark,2);dot(3,-70,2,dark);dot(-3,-70,2,dark)
 }else if(k==='wall'||k==='tower'){
  for(let j=-2;j<=2;j++)withAt(j*21,0,1,0,()=>{
   let h=k==='wall'?44+r()*18:108
   box(-11,-h,22,h,4,wood,dark,3)
   p('M-11 -'+h+' l11 -14 11 14 -6 5 -9 0Z','#ffd289',dark,2.6)
   box(-6,-h+6,4,h-12,2,'#cb8152')
  })
  for(let i of [-12,-36]){box(-55,i,110,9,2,'#b06e43',dark,2.5);for(let j of [-41,41])dot(j,i+4,2,dark)}
  if(k==='tower'){box(-57,-121,114,32,3,'#624440',dark);p('M-68 -120 L0 -184 68 -120Z',col,dark,4);box(-64,-124,128,10,4,gold,dark)}
 }else if(k==='sign'||k==='fence'){
  for(let j of k==='sign'?[0]:[-37,37])box(j-6,-54,13,55,3,'#ae6945',dark,3)
  if(k==='sign'){
   p('M-39 -60 L22 -66 41 -51 25 -32 -37 -28Z','#da904c',dark,3)
   p('M-21 -44 L16 -49 M6 -56 L16 -49 7 -40',null,'#fff3bf',5);dot(-29,-51,2,dark)
  }else for(let j of [-41,-19])box(-51,j,102,11,2,'#cb884c',dark,3)
 }else if(k==='fire'){for(let i of [-1,1])withAt(0,-6,1,i*.38,()=>box(-28,-6,56,12,5,wood,dark,3))}
 else if(k==='torch'||k==='flag'){
  box(-4,k==='flag'?-111:-54,9,k==='flag'?111:54,4,wood,dark,3)
  if(k==='flag'){jewel(0,-111,1.1,gold);p('M4 -104 Q27 -113 60 -99 L46 -79 57 -56 Q30 -67 4 -60Z',col,dark,3);p('M10 -98 Q26 -105 49 -97',null,'#ffdb8d',2);el(26,-83,12,10,light);box(19,-82,14,12,2,light);dot(22,-82,3,ink);dot(31,-82,3,ink);box(25,-75,2,6,1,ink)}
  else box(-9,-63,18,18,5,dark,ink,2)
 }
}
function scenery(o){
 let {k,x,y,s,v,id}=o,won=G.camps[id].won,col=won?'#1eb5c6':camps[id].flag
 withAt(x,y,s,0,()=>{
  let rad=k==='tree'?85:k==='tent'?75:k==='shrub'||k==='wall'?53:k==='rock'?33:22
  el(5,0,rad,rad*.31,'#26493738')
  sprite('scene'+chapter+k+v+(permanent.has(k)?'':col+id),0,0,206,225,209,()=>sceneArt(k,v,col,id),permanent.has(k)?1.12:1.35)
  if(k==='tower')cannon(o)
  if(k==='torch'||k==='fire'){
   let h=k==='torch'?-58:-8,sz=k==='torch'?1:1.63
   glow(0,h-8,48,'#ffcf4966');flame(0,h,sz+.13*sin(clock*9+x),won?cyan:'#ff742d',light)
  }
 })
}
terrainSetup()
function palmTree(v){
 p('M-24 -3 Q5 -62 -11 -124 L9 -128 Q18 -56 13 0Z','#ba7644',ink,3)
 for(let i=1;i<=5;i++)el(0,-19*i,12,4,'#884935')
 withAt(-2,-109,1,v*.08,()=>{
  for(let i=0;i<8;i++)withAt(0,0,1,TAU*i/8,()=>{
   p('M0 0 Q-13 -40 7 -68 Q28 -39 17 -21 L11 -29 13 -13 1 0',i%2?'#2dbf88':'#7bd655','#195b55',3)
   p('M3 -6 Q13 -30 7 -61',null,'#ccf566',3)
  })
  for(let i=0;i<3;i++)dot(i*14-14,-4+11*(i%2),11,'#ab632e',ink,2)
 })
 grass(-14,4,1.3,'#277f58')
}
function crystalTree(v){
 for(let i=-1;i<=1;i++)withAt(i*17,-6,i===0?1.1:.74,.44*i,()=>{
   p('M-16 0 L-27 -96 0 -149 26 -88 16 -1Z',grad(-149,0,'#f4edff',v%2?'#bf85ff':'#7cdffc','#5f3287'),ink,4)
   p('M0 -143 L-9 -73 3 -6 19 -85Z','#ffffff77')
   p('M-23 -93 L-8 -76 21 -87 M-7 -77 L0 -7',null,'#f4ceff',3)
   star(-7,-96,12)
 })
 foliage(-3,-12,.6,v,rng(v+4))
}
function shellHouse(col){
 for(let j=-2;j<=2;j++)withAt(0,-12,1,j*.32,()=>{
  el(0,-36,24,50,j%2?col:'#fff3be',ink,3);el(0,-56,6,21,'#fff8ce98')
 })
 box(-20,-42,40,44,12,'#6b4651',ink,3);dot(0,-50,11,'#f4d8ff',ink,3);star(-3,-54,7)
}

function airborne(u){return u===H?G.riding===3:airKinds[u.k]===1}
function travelMode(k){return airKinds[k]?'비행':'지상'}

// Scenery has a single foot point for both rendering and navigation. Only
// the small footprint is solid. The crown can project far over a walking lane.
const Terrain={
 key:null,size:240,cover:new Map(),solids:new Map(),
 // half-length of horizontal segment, radius, top height, half width
 shapes:{tree:[0,21,186,95],rock:[9,18,42,35],shrub:[0,0,66,64],mush:[0,0,30,25],
  reeds:[0,0,42,30],sign:[0,9,76,45],fence:[44,7,60,54],tent:[26,30,128,78],
  wall:[43,11,78,58],tower:[34,21,190,75],fire:[11,12,55,35],flag:[0,6,122,60],torch:[0,6,84,20]},
 cell(x,y){return floor(x/240)+256*floor(y/240)},
 add(map,key,o){
  let a=map.get(key)
  if(a)a.push(o);else map.set(key,[o])
 },
 place(o,shape,space=false){
  const [half,radius,h,w]=shape
  const s=o.s,x=o.x,y=o.y
  o.h=h*s;o.w=w*s;o.half=half*s;o.r=radius*s
  // Avoid piles of trunks or inaccessible cracks between boulders.
  if(space&&radius){
   const near=this.solids.get(this.cell(x,y))
   if(near&&near.some(p=>abs(x-p.x)<o.r+p.r+o.half+p.half+47&&abs(y-p.y)<.7*(o.r+p.r+47)))return
  }
  this.add(this.cover,this.cell(x,y),o)
  if(!radius)return
  const dx=o.r+o.half+94,dy=.7*(o.r+94)
  for(let j=floor((y-dy)/240);j<=floor((y+dy)/240);j++)
   for(let i=floor((x-dx)/240);i<=floor((x+dx)/240);i++)this.add(this.solids,i+256*j,o)
 },
 ensure(){
  const key=G.realm?.nest?G.realm.w+12:G.realm?G.realm.w+4:chapter
  // Victory can switch to peaceful travel in the very same province.
  // The watch posts disappear, along with their footprints.
  const posts=G.realm?null:G.posts
  if(this.key===key&&this.posts===posts)return
  Navigation.reset()
  this.key=key;this.posts=posts;this.cover.clear();this.solids.clear()
  if(G.realm?.nest)return
  if(G.realm){this.field(key-4);return}
  const wallY=chapter>=2?190:-190
  for(const a of G.posts||[])this.place({k:'watch',x:a.x,y:a.y-65,s:1,id:a.i},[32,20,227,98])
  if(typeof Realm!=='undefined')this.place({k:'portal',...Realm.home,home:true,s:1},[0,0,195,113])
  for(const o of objects){
   if(nearLandmark(o))continue
   const campWall=(o.k==='wall'||o.k==='torch')&&abs(o.y-camps[o.id].y)>=190&&abs(o.y-camps[o.id].y)<=194
   this.place({...o},campWall?[0,0,84,58]:this.shapes[o.k],o.k==='tree'||o.k==='rock')
  }
  for(const a of camps)for(const dir of [-1,1]){
   const o={k:'barricade',x:a.x+206*dir,y:a.y+wallY,s:1}
   this.place(o,[95,11,72,110])
   this.place({...o,x:a.x+216*dir,y:a.y+(chapter>=2?-194:194)},[92,11,72,110])
  }
  for(const a of waypoints[chapter]){
   const r=[23,18,22,25,17,21][a.kind]
   this.place({k:'landmark',site:a,x:a.x,y:a.y-30,s:1},[a.kind===3?51:32,r,272,207])
  }
 },
 field(w){
  const regions=Realm.sites.slice(w*4,w*4+4)
  for(const site of regions){
   this.place({k:'portal',x:site.gate.x-151,y:site.gate.y-51,s:1},[0,0,214,113])
   for(const a of site.relics)this.place({k:'relic',x:a.x,y:a.y,s:1,relic:a},[23,17,145,115])
  }
  const shape=[[0,21],[0,15],[6,23],[0,18],[23,33],[14,31],[0,17],[14,31]][w]
  for(let j=-33;j<=32;j++)for(let i=-43;i<=42;i++){
   const r=rng(i*133149+j*3573+w*9791)
   const x=i*300+45+r()*210,y=j*300+40+r()*225,s=.68+.54*r(),big=r()<.48
   const site=regions[(x>=0?1:0)+(y>=0?2:0)]
   if(abs(x-site.gate.x)<4820&&abs(y-site.gate.y)<4820){
    if(hypot(x-site.gate.x,y-site.gate.y)<255||site.chiefs.some(a=>hypot(x-a.x,y-a.y)<266))continue
    if(big&&(site.relics.some(a=>hypot(x-a.x,y-a.y)<168)||site.hides.some(a=>hypot(x-a.x,y-a.y)<171)||site.flocks.some(a=>hypot(x-a.x,y-a.y)<127)||this.onRoad(site,x,y)))continue
   }
   const stone=w===2||w===4||w===5||w===7
   this.place({k:'field',x,y,s,big,world:w},big?[...shape,180,108]:stone?[4,12,47,44]:[0,0,53,42],true)
  }
 },
 onRoad(site,x,y){
  const path=site.route
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y
   const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1)
   const px=x-a.x-dx*t,py=y-a.y-dy*t
   if(px*px+py*py<113*113)return true
  }
  return false
 },
 present(o){if(o.home&&touring())return false;return o.k!=='landmark'||o.site.i!==5||stampCount()>=3},
 collect(x,y,w,h){
  this.ensure()
  const visible=[]
  for(let j=floor((y-94)/240);j<=floor((y+h+330)/240);j++)
   for(let i=floor((x-221)/240);i<=floor((x+w+221)/240);i++){
    const list=this.cover.get(i+256*j)
    if(list)for(const o of list){
     if(o.k==='barricade'||o.x+o.w<x-25||o.x-o.w>x+w+25||o.y<y-(o.site?108:55)||o.y-o.h>y+h+23||!this.present(o))continue
     visible.push(o)
    }
   }
  return visible
 },
 foot(u){return u===H||u.boss||u.regent?17:10},
 // Continuous segment versus a stadium-shaped footprint. Both diagonals
 // and narrow posts must survive shortcuts taken by the path smoother.
 crosses(x,y,dx,dy,foot){
  dy/=.7
  const len=dx*dx+dy*dy,n=max(1,Math.ceil(max(abs(dx),abs(dy))/140))
  let prior
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,key=this.cell(x+dx*t,y+dy*.7*t)
   if(key===prior)continue
   prior=key
   const list=this.solids.get(key)
   if(!list)continue
   for(const o of list){
    const h=o.half,r=o.r+foot,a=x-o.x,b=(y-o.y)/.7
    if(min(a,a+dx)>=h+r||max(a,a+dx)<=-h-r||min(b,b+dy)>=r||max(b,b+dy)<=-r||!this.present(o))continue
    // A straight segment's closest approach is at an end, a crossing
    // of the flat part, or the projection of one of the two round caps.
    if(h&&abs(a+dx)<=h&&abs(b+dy)<r)return true
    if(h&&dy&&b*(b+dy)<=0&&abs(a-dx*b/dy)<=h)return true
    for(let m=-h;m<=h;m+=h*2||1){
     const s=len?clamp(((m-a)*dx-b*dy)/len,0,1):0
     const rx=a+s*dx-m,ry=b+s*dy
     if(rx*rx+ry*ry<r*r)return true
    }
   }
  }
  return false
 },
 // Probe infantry escape lanes only on threat. Use a small extra margin
 // for the crowd pushing past either end of the palisade.
 blocked(from,to){
  if(airborne(from))return false
  const n=max(1,Math.ceil(max(abs(to.x-from.x),abs(to.y-from.y)*1.43)/15))
  for(let i=1;i<=n;i++){
   const x=from.x+(to.x-from.x)*i/n,y=from.y+(to.y-from.y)*i/n
   const list=this.solids.get(this.cell(x,y))
   if(!list)continue
   for(const o of list){
    const r=o.r+14,dy=(y-o.y)/.7,dx=max(0,abs(x-o.x)-o.half)
    if(dx*dx+dy*dy<r*r&&this.present(o))return true
   }
  }
  return false
 },
 // Resolve in the same foreshortened ground plane as the foot shadows.
 // Resolve along the tangent when marching directly into a trunk.
 resolve(u,dx=0,dy=0){
  if(airborne(u))return
  const list=this.solids.get(this.cell(u.x,u.y))
  if(!list)return
  const foot=this.foot(u)
  const step=abs(dx)+abs(dy)
  for(let pass=0;pass<3;pass++){
   let hit=false
   for(const o of list){
    const radius=o.r+foot
    if(abs(u.x-o.x)>radius+o.half||abs(u.y-o.y)>radius*.7||!this.present(o))continue
    const xx=clamp(u.x-o.x,-o.half,o.half)
    let nx=u.x-o.x-xx,ny=(u.y-o.y)/.7
    const d2=nx*nx+ny*ny
    if(d2>=radius*radius)continue
    const d=sqrt(d2)
    if(d>.0001){nx/=d;ny/=d}else{nx=0;ny=dy>0?-1:1}
    const push=radius-d+.02
    u.x+=nx*push;u.y+=ny*push*.7
    if(!pass&&step>0){
     const inward=-(nx*dx+ny*dy/.7),cross=ny*dx-nx*dy/.7
     if(inward>0){
      const followEdge=o.half&&abs(nx)<.94&&abs(dx)<abs(dy)*.65
      const direction=followEdge?(xx<0?-1:1)*Math.sign(ny):abs(cross)>.01?Math.sign(cross):1
      const along=direction*min(inward,12)*(followEdge?1.25:.84)
      u.x+=ny*along;u.y-=nx*along*.7
     }
    }
    hit=true
   }
   if(!hit)return
  }
 },
 move(u,x,y){
  if(airborne(u)){u.x+=x;u.y+=y;return}
  // Bound the travel per step so a low frame rate or a dash cannot skip a post.
  const count=max(1,Math.ceil(max(abs(x),abs(y)*1.43)/12))
  x/=count;y/=count
  for(let i=0;i<count;i++){u.x+=x;u.y+=y;this.resolve(u,x,y)}
 }
}
function nearLandmark(o){
 return waypoints[chapter].some(a=>abs(a.x-o.x)<154&&a.y-o.y<169&&o.y-a.y<242)
}

// Local A* on a foreshortened ground plane. Only a blocked approach needs a
// search. Scratch arrays are shared, while routes belong to live objects only.
const Navigation=(()=>{
 const side=35,mid=side>>1,center=mid*side+mid,N=side*side
 const prev=new Int16Array(N),cost=new Float32Array(N),state=new Int8Array(N)
 const heap=[],offsets=[-1,1,-side,side,-side-1,-side+1,side-1,side+1]
 let routes=new WeakMap(),budget=0
 function push(id,f,g){
  let i=heap.length
  while(i){
   const parent=(i-1)>>1
   if(heap[parent].f<=f)break
   heap[i]=heap[parent];i=parent
  }
  heap[i]={id,f,g}
 }
 function pop(){
  const top=heap[0],end=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let j=i*2+1
    if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++
    if(heap[j].f>=end.f)break
    heap[i]=heap[j];i=j
   }
   heap[i]=end
  }
  return top
 }
 function plan(u,x,y,r){
  // Finer steps let a fighter get around the last few pixels of a
  // rounded corner, without subdividing the entire map.
  const step=hypot(x-u.x,(y-u.y)/.7)<54?6:20
  const baseX=u.x-step*mid,baseY=u.y-step*.7*mid
  const maxX=G.realm?Realm.width:boundX,maxY=G.realm?Realm.height:boundY
  const X=id=>baseX+(id%side)*step,Y=id=>baseY+floor(id/side)*step*.7
  const h=id=>hypot(x-X(id),(y-Y(id))/.7)
  heap.length=0;state.fill(0)
  cost[center]=0;prev[center]=-1;state[center]=1
  let best=center,gap=h(center)
  push(center,gap,0)
  for(let count=0;heap.length&&count<240;){
   const {id,g}=pop()
   if(state[id]===2||cost[id]<g-.01)continue
   state[id]=2;count++
   const px=X(id),py=Y(id),d=h(id)
   if(d<gap){best=id;gap=d}
   if(d<step*.65)break
   if(!(id%side)||id%side===side-1||id<side||id>=N-side)continue
   for(let j=0;j<8;j++){
    const next=id+offsets[j],ng=g+step*(j<4?1:Math.SQRT2)
    if(state[next]===2||state[next]&&cost[next]<=ng+.001)continue
    const nx=X(next),ny=Y(next)
    if(abs(nx)>maxX||abs(ny)>maxY||Terrain.crosses(px,py,nx-px,ny-py,r))continue
    prev[next]=id;state[next]=1;cost[next]=ng
    push(next,ng+h(next)*1.08,ng)
   }
  }
  // Store in reverse order so the follower can skip to the farthest visible node.
  const line=[]
  for(let i=best;i!==center;i=prev[i])line.push({x:X(i),y:Y(i)})
  return line
 }
 function walk(u,dest,speed,stop=0){
  let dx=dest.x-u.x,dy=dest.y-u.y,d=hypot(dx,dy)
  if(d<=stop||speed<=0)return
  if(!airborne(u)){
   const r=Terrain.foot(u)
   let route=routes.get(u)
   if(route&&(abs(route.x-dest.x)>76||abs(route.y-dest.y)>62||route.until<G.time)){
    routes.delete(u);route=null
   }
   if(!route){
    const probe=min(83/d,(d-stop)/d)
    if((budget>0||u===H)&&Terrain.crosses(u.x,u.y,dx*probe,dy*probe,r)){
     budget--
     const ahead=min((d-stop)/d,228/hypot(dx,dy/.7))
     const nodes=plan(u,u.x+dx*ahead,u.y+dy*ahead,r)
     route={nodes,x:dest.x,y:dest.y,until:G.time+(nodes.length?2.4:.23)}
     routes.set(u,route)
    }
   }
   if(route){
    const line=route.nodes
    if(!line.length){
     // A formation slot can be inside a trunk. Hold its accessible edge.
     if(Terrain.crosses(u.x,u.y,dx,dy,r))return
     routes.delete(u)
    }else{
     // Prefer resuming direct pursuit as soon as the obstacle is behind us.
     const check=min(220/d,(d-stop)/d)
     if(!Terrain.crosses(u.x,u.y,dx*check,dy*check,r))routes.delete(u)
     else{
      let i=0
      while(i<line.length&&Terrain.crosses(u.x,u.y,line[i].x-u.x,line[i].y-u.y,r))i++
      if(i===line.length)routes.delete(u)
      else{
       line.length=i+1
       dx=line[i].x-u.x;dy=line[i].y-u.y;d=hypot(dx,dy);stop=0
       if(d<speed+2){line.pop();if(!line.length)routes.delete(u)}
      }
     }
    }
   }
  }
  if(d>.001){
   const f=min(speed,d-stop)/d
   Terrain.move(u,dx*f,dy*f)
  }
 }
 return {walk,reset(){routes=new WeakMap();budget=10},tick(){budget=10}}
})()
