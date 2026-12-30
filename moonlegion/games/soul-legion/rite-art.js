// Reuse a locked footprint through the wind-up and release, including hollow safe zones.
const ritePaths=new WeakMap()
function ritePath(z){
 let path=ritePaths.get(z)
 if(path)return path
 path=new Path2D()
 if(z.len){
  const a=z.dir,dx=cos(a)*z.len,dy=sin(a)*z.len
  path.arc(z.x,z.y,z.r,a+PI/2,a+PI*1.5)
  path.arc(z.x+dx,z.y+dy,z.r,a-PI/2,a+PI/2)
  path.closePath()
 }else{
  path.arc(z.x,z.y,z.r,0,TAU)
  if(z.hole){
   path.moveTo(z.x+z.hole,z.y)
   path.arc(z.x,z.y,z.hole,0,-TAU,true)
  }
 }
 ritePaths.set(z,path)
 return path
}
function riteGround(m){
 const color=m.good?cyan:'#ff3f64',t=1-m.t/m.s
 c.save()
 for(const z of m.zones){
  const path=ritePath(z)
  c.globalAlpha=m.good?.13:.21+.22*t
  c.fillStyle=color;c.fill(path)
  c.globalAlpha=.92
  paint(path,null,ink,6);paint(path,null,color,4)
  if(!m.good){
   c.save();c.clip(path)
   c.globalAlpha=.23
   const d=z.r+(z.len||0)
   c.beginPath()
   for(let x=-2*d+clock*20%33;x<2*d;x+=33){
    c.moveTo(z.x+x-d,z.y+d);c.lineTo(z.x+x+d,z.y-d)
   }
   c.lineWidth=4;c.strokeStyle=light;c.stroke()
   c.restore()
  }
 }
 c.restore()
}
function riteOverlay(m){
 if(m.good)return
 const warning=m.t<.5
 c.save()
 c.globalAlpha=.71
 c.setLineDash([9,11]);c.lineDashOffset=-clock*16
 for(const z of m.zones)paint(ritePath(z),null,warning?'#fff3b4':'#ffe2ed',warning?3.6:2.2)
 c.restore()
 if(m.drill!=null){
  const warn=warning?'#ffcd84':'#fff2e9'
  const y=m.y-(abs(m.x-H.x)<139&&abs(m.y-H.y)<110?128:83)
  box(m.x-85,y-18,170,34,11,'#46152cee',warn,2)
  txt(FieldTactics.names[m.drill]+'  '+(Math.ceil(m.t*10)/10).toFixed(1),m.x,y,18,warn,null)
 }
 if(m.zones.some(z=>riteContains(z,H))){
  el(H.x,H.y+4,38,17,null,'#581936',8)
  el(H.x,H.y+4,38,17,null,'#ff486c',5)
 }
}
function riteImpact(f,t){
 c.save();c.translate(-f.x,-f.y)
 const co=f.good?cyan:f.co,fade=1-t
 for(const z of f.zones){
  const path=ritePath(z)
  c.save()
  c.globalAlpha=fade*.45
  paint(path,co)
  c.globalAlpha=fade
  paint(path,null,co,11*fade);paint(path,null,light,4*fade)
  if(z.len){
   withAt(z.x,z.y,1,z.dir,()=>{
    const reach=z.len*min(1,t*4+.2)
    p('M-18 0 L0 -12 L'+reach+' 0 0 12Z',light)
    star(reach,0,31*fade,co)
   })
  }
  for(let j=0;j<6;j++){
   const a=j*2.4,dist=z.len?z.len*(j+.5)/6:0
   const x=z.x+dist*cos(z.dir||0)+cos(a)*z.r*.8
   const y=z.y+dist*sin(z.dir||0)+sin(a)*z.r*.8
   withAt(x,y,fade,0,()=>{
    if(f.rite===3||f.rite===13)flame(0,0,2.5,co,light)
    else if(f.rite===8||f.rite===9||f.rite===0||f.rite===14){
     p('M-11 0 L-9 -27 0 -73 11 -28 9 0Z',co,ink,2)
     p('M0 -73 L-2 -15 -9 -27Z',light)
    }else{
     p('M-11 3 L0 -79 11 3Z',co+'bc');star(0,-55,17)
    }
   })
  }
  c.restore()
 }
 c.restore()
}
function riteShatter(t,co){
 const a=1-t
 el(0,0,135*(1-a**3),75*(1-a**3),null,cyan,10*a)
 withAt(0,0,1,-.54,()=>{
  let reach=245*min(1,.35+t*6)
  p('M-'+reach+' 0 L0 -14 '+reach+' 0 0 14Z',light,cyan,3)
 })
 for(let i=0;i<12;i++){
  const angle=i*TAU/12,r=53+116*(1-a*a)
  withAt(r*cos(angle),r*.74*sin(angle)-60*t*a,a,angle+4*t,()=>{
   p('M-10 -6 L0 -16 7 2 -5 15Z',i%2?co:cyan,ink,2);star(4,-6,8)
  })
 }
}
// Draw above dense formations. The no-stick dash locks on within 263 world units.
function missedDash(u){
 const x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+pad.x
 const y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+pad.y
 if(!x&&!y)return false
 const d=hypot(x,y),dx=u.x-H.x,dy=u.y-H.y
 const t=clamp((x*dx+y*dy)/d,0,1120*.19)
 return hypot(dx-x*t/d,dy-y*t/d)>=63
}
function huntAim(u){
 const cast=channel(u)
 if(!cast&&(!u.seals||u.open>G.time))return
 const d=dist(H,u),can=d<263&&!G.cd[1],tone=can?cyan:cast?gold:'#ffe096'
 if(d>445)return
 const a=ang(H,u),miss=can&&missedDash(u)
 const co=miss?'#ffa26c':tone
 if(d>102)withAt(H.x,H.y,1,a,()=>{
  c.save();c.setLineDash([8,8]);c.lineDashOffset=-clock*44
  const line='M42 0 H'+(d-45)
  p(line,null,ink,6);p(line,null,co,3);c.restore()
  for(let j=64+clock*64%46;j<d-48;j+=46)
   withAt(j,0,1,0,()=>p('M-9 -10 L7 0 -9 10 -5 0Z',co,ink,2))
 })
 withAt(u.x,u.y,1,0,()=>{
  for(let i=0;i<4;i++)withAt(0,0,1,i*PI/2,()=>{
   const arc=new Path2D()
   arc.arc(0,0,52,.18,.68)
   paint(arc,null,ink,7);paint(arc,null,co,4)
   withAt(56+3*sin(clock*7),0,1,0,()=>p('M-9 0 L5 -7 5 7Z',co,ink,2))
  })
 })
}
function castLabel(u,x,y,s){
 const m=channel(u),done=G.time-u.interrupted<1.2
 if(!m&&!done)return
 withAt(x,y+72*s,s,0,()=>{
  const co=m?'#ffac94':cyan
  box(-208,-21,416,44,14,m?'#4a2038f5':'#142f49f5',ink,4)
  box(-206,-19,412,40,12,null,co,2)
  if(m){
   box(-195,12,390*(1-m.t/m.s),4,2,co)
   txt(riteNames[m.rite]+'  '+(Math.ceil(m.t*10)/10).toFixed(1)+'초',-191,-2,19,co,null,0,'left')
   const free=dist(H,u)<263&&!G.cd[1]&&missedDash(u)
   const tip=free?(mobile?'스틱 놓고 돌진!':'이동 키 놓고 돌진!'):u.secret?'돌진으로 차단':'돌진으로 비전 훔치기'
   txt(tip,191,-2,19,free?gold:light,null,0,'right')
  }else txt('비전 간파  ·  '+riteNames[riteFamily(u)]+'  ·  영입 시 획득',0,1,19,cyan,null)
 })
}

// The field guide runs the exact same hit test on a frozen example. It cannot
// alter the player's position, cooldown, tracking or the encounter's RNG.
let guideIndex=0,guideGrade=2,guideProbe=null
const riteHints=[
 '뿔의 직선과 끝 폭발을 피해 옆으로 빠지세요.',
 '양쪽으로 갈라지는 두 날개 사이를 노리세요.',
 '세 폭약 사이의 빈틈으로 빠져나가세요.',
 '부채꼴 불길 뒤로 파고드세요. 맞으면 방어가 약해집니다.',
 '고리 중앙의 눈이 안전합니다. 바깥 띠는 병사를 끌어당깁니다.',
 '포격선 세 줄 사이로 이동하세요.',
 '세 갈퀴 바깥으로 피하세요. 피격 시 방어가 약해집니다.',
 '그물 사이에 서세요. 걸리면 이동이 느려집니다.',
 '꽃잎 사이로 움직이세요. 중심도 얼어붙습니다.',
 '중앙 폭발과 바깥 고리 사이의 띠가 안전합니다.',
 '턱이 닫히는 끝을 피하세요. 맞으면 이동이 느려집니다.',
 '쌍열포 옆으로 피하세요. 전설 등급은 중앙 틈이 닫힙니다.',
 '장미 바깥으로 이동하세요. 피해를 줄 때마다 체력을 흡수합니다.',
 '십자의 대각선으로 피하세요. 피격 시 방어가 약해집니다.',
 '갈라진 땅 양옆으로 피하세요. 병사들이 밀려납니다.',
 '세 고리의 빈 곳을 찾아보세요. 한 고리 안도 겹칠 수 있습니다.'
]
function openRites(){
 const u=rareEnemy()||boundSoul()
 guideIndex=u?rangeOrder.indexOf(riteFamily(u)):chapter*4
 guideGrade=u?.grade??2;guideProbe=null
 command(9)
}
function showFamily(f){
 guideIndex=rangeOrder.indexOf(f);guideGrade=2;guideProbe=null
 command(9)
}
function riteAlbum(){
 const scores=legacy.rites||{},ranks=Object.values(scores)
 txt('비전 수집록',-268,-405,35,trim,null,0,'left')
 smallBox(100,-404,171,56,'‹  비전 도감',()=>command(9),false,22)
 dot(247,-404,29,ink,trim,2);txt('×',247,-401,37)
 add(206,-445,82,82,()=>command(-1))
 txt('수집  '+ranks.length+' / 16',-264,-337,24,cyan,null,0,'left')
 txt('전설  '+ranks.filter(n=>n===3).length+' / 16',264,-337,24,gold,null,0,'right')
 for(let i=0;i<16;i++){
  const f=rangeOrder[i],rank=scores[f],k=legacy.riteSpecies?.[f]??(128+8*f)
  const co=rank?gradeColors[rank-1]:'#796390',x=(i%4-1.5)*138,y=-221+(i>>2)*165
  const ready=rank&&!duelBlock(f)
  withAt(x,y,1,0,()=>{
   box(-64,-77,128,154,15,grad(-77,77,rank?co+'65':'#332d4c','#19162e'),co,rank?3:2)
   if(rank){
    glow(0,-14,60,co+'7d')
    for(let n=0;n<rank;n++)star((n-(rank-1)/2)*21,-60,9,co)
   }else{
    txt((1+(i>>2))+'장',0,-58,17,'#b9a9c6',null)
    c.globalAlpha=.55
   }
   el(0,18,42,8,'#19132ba8',co,1.5)
   withAt(0,17,.83,0,()=>minion(k,false,false,0,0,0))
   c.globalAlpha=1
   txt(types[k],0,37,types[k].length>6?15:18,rank?light:'#ccbdda',null)
   txt(ready?'지명 가능  ›':rank?gradeNames[rank-1]:ranges[f][0],0,60,17,ready?gold:rank?co:'#9c92b0',null)
   if(i===guideIndex){
    for(let side of [-1,1])withAt(side*63,-62,side,0,()=>p('M-23 -15 H-12 Q0 -15 0 -2 V10',null,light,4),1)
   }
  })
  add(x-65,y-78,130,156,()=>showFamily(f),'medal'+f)
 }
 txt('카드를 누르면 전설의 공격 범위와 지명 조건이 열려요.',0,387,20,trim,null)
 txt('전사한 동료는 수집록에 기록만 남습니다.',0,420,18,cream,null)
}
function pageRite(n){
 guideIndex=(guideIndex+16+n)%16;guideProbe=null
}
function riteGuide(scale){
 const f=rangeOrder[guideIndex],k=128+8*f,co=gradeColors[guideGrade]
 const target={x:35,y:0},origin={x:-164,y:0},at=guideProbe||target
 const zones=riteShape(f,origin,target,guideGrade),danger=zones.some(z=>riteContains(z,at))
 const y=73,m=.535
 txt('비전 도감',-268,-405,36,trim,null,0,'left')
 smallBox(99,-404,173,57,'‹  사냥 일지',()=>command(4),false,22)
 dot(247,-404,29,ink,trim,2);txt('×',247,-401,37)
 add(206,-445,82,82,()=>command(-1))
 c.save()
 const panel=new Path2D();panel.roundRect(-270,-353,540,173,17);c.clip(panel)
 withAt(-270,-396,.563,0,()=>Vista.draw(guideIndex>>2,clock))
 box(-270,-353,540,173,17,'#21193988')
 box(-56,-353,326,173,0,'#161830bc')
 withAt(-126,-210,1.17,0,()=>{
  glow(0,-42,89,co+'ad')
  el(0,0,46,11,'#2e174486',co,2)
  minion(k,false,false,0,0,0)
 })
 c.restore()
 box(-270,-353,540,173,17,null,co,2.5)
 txt((1+(guideIndex>>2))+'장   ·   '+ranges[f][1],-39,-320,18,cream,null,0,'left')
 txt(types[k],-39,-276,31,light,ink,3,'left')
 txt(riteNames[f],-39,-226,26,co,null,0,'left')
 for(const side of [-1,1])smallBox(235*side,-266,53,103,side<0?'‹':'›',()=>pageRite(side),false,39)
 for(let i=0;i<3;i++)smallBox(182*(i-1),-134,170,55,gradeNames[i],()=>guideGrade=i,i===guideGrade,23)
 // Use a clipped arena with a fixed origin and a movable safety probe.
 box(-270,y-155,540,310,16,'#191c37','#6e5f89',2)
 c.save()
 const area=new Path2D();area.roundRect(-268,y-153,536,306,14);c.clip(area)
 for(let j=-6;j<=6;j++)for(let i=-3;i<=3;i++)dot(j*39,y+i*39,2,'#454365')
 withAt(0,y,m,0,()=>{
  riteGround({zones,s:1,t:.24,good:false})
  withAt(origin.x,origin.y,.91,0,()=>minion(k,false,false,0,0,0))
  txt('시전자',origin.x,30,24,light,ink,4)
  if(guideProbe&&dist(target,at)>41)jewel(target.x,target.y,1.72,cream)
  dot(at.x,at.y,21,ink,danger?'#ff8b82':cyan,5)
  txt(danger?'×':'✓',at.x,at.y+2,31,danger?'#ffa183':cyan,null)
 })
 c.restore()
 add(-268,y-153,536,306,(x,b)=>{
  guideProbe={x:(x-W/2)/scale/m,y:((b-B/2)/scale-y)/m}
 },'route')
 txt((danger?'피격':'안전')+'   ·   지도를 눌러 회피 지점 확인',0,259,23,danger?'#ffb3a3':cyan,null)
 txt(riteHints[f],0,301,18,light,null)
 const rank=legacy.rites?.[f],reason=duelBlock(f)
 if(guideGrade===2&&!reason){
  smallBox(0,358,538,68,'전설 '+types[k]+' 지명  ·  원정당 1회  ›',()=>challengeDen(f),true,21)
  targets.at(-1).id='duel'
 }else{
  box(-269,328,538,63,14,'#433456','#84648e',2)
  txt(guideGrade===2?reason:'비전 시전 중 돌진으로 차단한 강적을 영입하세요.',0,348,18,trim,null)
  txt(guideGrade===2&&!rank?'시전 중 돌진으로 차단하고 처치하세요.':'영혼 각인 첫 발동부터 두 번에 한 번 비전도 발동합니다.',0,374,17,cream,null)
 }
 smallBox(-159,422,222,48,'수집록   '+Object.keys(legacy.rites||{}).length+' / 16   ›',()=>command(10),false,20)
 targets.at(-1).id='album'
 txt(rank?'최고  '+gradeNames[rank-1]:'미습득',264,420,18,rank?gradeColors[rank-1]:cream,null,0,'right')
 txt((guideIndex+1)+' / 16',0,420,21,cream,null)
}
