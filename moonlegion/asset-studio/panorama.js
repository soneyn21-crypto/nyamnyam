// Four painted districts. All coordinates are in a 960 x 510 camera frame.
// Cache only the current painting. Wind, pennants, winged silhouettes and flowers animate above it.
const Vista=(()=>{
 const colors=[
  ['#478dd8','#99e4ff','#fff1b1','#89b2ce','#5384af','#357a83','#215d65','#9edb5f','#70bd52','#215e4c','#ffef88'],
  ['#316eae','#74dee7','#fff0ac','#8cbac5','#559bb5','#277b9a','#12607a','#89d9a2','#4ab78c','#12495c','#ffe796'],
  ['#895ca8','#fc9881','#ffda89','#cd7276','#92506a','#692e5a','#49294b','#efaf4d','#dd7355','#5b2a52','#ffc84e'],
  ['#19154e','#5b40ad','#ffaae8','#9461b9','#5c409b','#453585','#2d275c','#8a7cde','#7961b2','#271f57','#73f6ff']
 ]
 let page,region=-1
 function fortress(x,y,s,co,lit){
  withAt(x,y,s,0,()=>{
   p('M-138 12 V-62 L-100 -43 -56 -62 -10 -100 46 -73 85 -31 124 -65 V23Z',co)
   for(let [i,h,w] of [[-113,83,11],[93,102,15],[-40,118,24],[6,150,23],[39,115,14],[-76,73,13],[69,72,12]]){
    box(i-w,-h,w*2,h+1,2,co)
    box(i-w-3,-h,w*2+6,9,2,co)
    let cap=h+w*2.5
    p('M'+(i-w-7)+' '+(-h)+' L'+i+' '+(-cap)+' '+(i+w+7)+' '+(-h)+'Z',co)
    box(i-.9,-cap-17,1.8,21,0,co)
    p('M'+i+' '+(-cap-17)+' l24 5 -24 6Z',lit)
    for(let j=-1;j<=1;j+=2)box(i+j*w*.42-2,-h+17,4,12,2,lit)
   }
  })
 }
 function landscape(n){
  const [blue,sky,haze,mist,far,hill,pine,grass,green,near,bloom]=colors[n]
  const r=rng(832+n)
  box(0,0,960,510,0,grad(0,315,blue,sky,haze))
  const sun=n===3?282:590
  glow(sun,116,176,'#fff9c7ae');dot(sun,116,n===3?62:45,'#fffde3')
  if(n===3){
   dot(sun-25,100,57,'#5741a6')
   for(let i=0;i<100;i++)star(r()*960,r()*204,r()*4+1,light)
  }
  for(let i=0;i<17;i++){
   let x=r()*1060-60,y=r()*204-9
   if(abs(x-sun)<90&&y<152)continue
   withAt(x,y,.32+r()*.97,0,()=>{
    p('M-115 3 Q-95 -3 -63 -5 Q-50 -27 -14 -18 Q4 -62 47 -35 Q61 -29 64 -15 Q90 -16 94 -4 L155 3Z','#fff9de82')
    el(45,12,72,2,'#fff9de99')
   })
  }
  for(let j=0;j<3;j++){
   let co=[mist,far,hill][j]
   let path=new Path2D();path.moveTo(-15,375)
   for(let x=-20;x<1000;x+=25){
    let y=152+58*j+sin(x*.021+j*1.2)*24+r()*37-abs(x-465)*.09
    path.lineTo(x,y)
    if(j===2)for(let i=0;i<4;i++)p('M'+(x+i*7-8)+' '+(y+26)+' l9 -'+(r()*38+20)+' 11 40Z',co)
   }
   path.lineTo(990,375);path.closePath();paint(path,co)
   if(j===0)fortress(726,231,.82,far,haze)
   if(j===1)fortress(175,275,.48,hill,haze)
   if(j<2)box(0,165+j*52,960,132,0,grad(165+j*52,284+j*52,haze+'00',haze+'a6'))
  }
  box(0,270,960,96,0,grad(270,366,n===1?'#47d6dd':sky,far))
  for(let i=0;i<88;i++)el(r()*960,271+r()*72,r()*41,1.2,'#fffbdb9e')
  for(let x=-12;x<=960;x+=15){
   if(x>300&&x<776)continue
   let y=316-r()*57,h=46+r()*74
   withAt(x,y,1,0,()=>{
    box(-4,-h+22,8,h,2,pine)
    for(let j=0;j<3;j++)p('M-27 '+(-h+46+j*21)+' l27 -54 26 54Z',j?pine:hill)
   })
  }
  el(486,543,802,243,grad(300,501,grass,green,near))
  p('M466 300 Q566 313 510 330 Q396 362 660 374 Q870 383 950 510 H406 Q758 409 476 372 Q328 348 455 325 Q514 313 422 301Z',n===3?'#c6a7df':'#f8ce85')
  for(let i=0;i<410;i++){
   let x=r()*980,y=310+r()*200
   el(x,y,1+r()*12,1+r()*2,i%3?'#fffec543':'#37274333')
  }
  for(let side of [-1,1])withAt(side===1?0:960,0,side,0,()=>{
   for(let i=0;i<4;i++){
    let x=26+i*39,h=298+sin(45*i)*16
    el(x,h,62,45,pine)
    for(let j=0;j<30;j++)dot(x+r()*74-37,h-r()*25,r()*22+4,j%3?pine:hill)
   }
   for(let i=0;i<2;i++){
    let x=45+i*94,y=342-i*12
    withAt(x,y,i?.72:1,0,()=>{
     p('M-22 0 V-146 L5 -174 22 -149 V0Z',hill,near,5)
     box(-29,-38,58,41,3,near);box(-32,-132,64,18,4,near)
     p('M0 -92 l11 21 -11 21 -11 -21Z',bloom,near,4)
     box(-21,-121,8,82,0,'#ffffff36')
    })
   }
   p('M0 188 C52 133 58 59 237 -5 H-12Z',near)
   for(let i=0;i<70;i++){
    let x=r()*235,y=123-x*.64-r()*62
    dot(x,y,14+r()*36,i%5>1?near:pine)
   }
   for(let i=0;i<38;i++){
    let x=r()*185,y=r()*21+411+x*.15
    dot(x,y,22+r()*67,near)
   }
   for(let i=0;i<128;i++){
    let x=r()*456,y=470+r()*61-66*((456-x)/456)**3
    withAt(x,y,.4+r()*.97,r()-.5,()=>{
     p('M-10 13 Q-28 -23 -9 -41 Q2 -13 0 7 Q9 -16 28 -17 Q16 9 1 19Z',i%3?near:pine)
     if(i%5===0){dot(-7,-34,6,bloom);dot(0,-30,5,light);dot(-5,-27,6,bloom)}
    })
   }
  },1)
 }
 function draw(n,t){
  if(region!==n){
   page=document.createElement('canvas');page.width=1440;page.height=765
   let old=c;c=page.getContext('2d');c.scale(1.5,1.5);c.lineJoin=c.lineCap='round'
   try{landscape(n);region=n}finally{c=old}
  }
  c.drawImage(page,0,0,960,510)
  for(let i=0;i<6;i++){
   let x=1040-(t*26+i*28+473)%1180,y=82+sin(i*8)*18+5*sin(t+i)
   withAt(x,y,.44+i*.08,0,()=>{
    let pth=new Path2D(),f=sin(t*5+i)*6
    pth.moveTo(-13,f-4);pth.quadraticCurveTo(-4,f-4,0,2);pth.quadraticCurveTo(4,f-4,13,f-4)
    paint(pth,null,colors[n][5],3)
   })
  }
  for(let i=0;i<43;i++){
   let x=(i*257+t*(i%3+1)*8)%960,y=230+sin(i*9)*192+29*cos(i+t)
   star(x,y,3+2*sin(i+t*3),light)
  }
 }
 return {draw}
})()
function vistaPanel(n,w,h,end){
 c.save()
 const mask=new Path2D()
 mask.roundRect(-w,-h,2*w,h+end,20)
 c.clip(mask)
 withAt(-w,-h,w/480,0,()=>Vista.draw(n,clock))
 box(-w,-h,w*2,h+end,0,grad(-h,end,'#1a123044','#221b3922','#221b3966','#29203f'))
 c.restore()
}
