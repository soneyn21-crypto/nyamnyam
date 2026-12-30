// Coordinates for actors and scenery are relative to the contact point.
let c, clock=0
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,min,max,round,atan2,hypot,floor}=Math
const ink='#292039',shade='#184b43',light='#fff9d7',gold='#ffbf45',cyan='#65f9fc'
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function withAt(x,y,scale,angle,f,sy=scale){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,sy);f();c.restore()}
function paint(path,fill,edge,w=3){if(fill){c.fillStyle=fill;c.fill(path)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path)}}
function p(d,...a){paint(new Path2D(d),...a)}
function el(x,y,rx,ry,...a){let b=new Path2D();b.ellipse(x,y,rx,ry,0,0,TAU);paint(b,...a)}
function dot(x,y,r,...a){el(x,y,r,r,...a)}
function box(x,y,w,h,r,...a){let b=new Path2D();b.roundRect(x,y,w,h,r);paint(b,...a)}
function grad(y,y2,...colors){let g=c.createLinearGradient(0,y,0,y2);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
function star(x,y,s,col=light){withAt(x,y,s,0,()=>p('M0 -1 Q.11 -.15 .78 0 Q.11 .1 0 1 Q-.13 .16 -.78 0 Q-.12 -.11 0 -1',col))}
function txt(s,x,y,size,col=light,stroke=ink,w=4,align='center'){c.textAlign=align;c.textBaseline='middle';c.font=size+'px Jua, sans-serif';if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
const cache=new Map()
function sprite(key,x,y,w,h,base,fn,k=1.5){
 let b=cache.get(key)
 if(sprite.detail){
  // The close-up inspector uses denser sprites in a bounded cache.
  k=max(k,3.5)
  if(b)cache.delete(key)
  else if(cache.size>=56){
   let first=cache.keys().next().value
   cache.get(first).close?.()
   cache.delete(first)
  }
  if(b)cache.set(key,b)
 }
 if(!b){let old=c;b=document.createElement('canvas');b.width=Math.ceil(w*k);b.height=Math.ceil(h*k);c=b.getContext('2d');c.scale(k,k);c.translate(w/2,base);c.lineJoin=c.lineCap='round';fn();c=old;cache.set(key,b);if(typeof createImageBitmap==='function')createImageBitmap(b).then(bitmap=>{if(cache.get(key)===b)cache.set(key,bitmap);else bitmap.close()}).catch(()=>{})}
 c.drawImage(b,x-w/2,y-base,w,h)
}
function flame(x,y,s,color=cyan,core='#fff'){
 withAt(x,y,s,0,()=>{p('M0 0 Q-14 -2 -9 -15 Q-6 -11 -6 -12 Q-6 -20 4 -28 Q1 -18 7 -15 L9 -19 Q16 -2 0 0',color);p('M0 -2 Q-7 -4 1 -14 Q10 -4 0 -2',core)})
}
function jewel(x,y,s,co=cyan){withAt(x,y,s,0,()=>{p('M0 -9 L7 0 0 9 -7 0Z',gold,ink,2);p('M0 -6 L4 0 0 5 -4 0Z',co,ink,1.3);dot(-1,-2,1.4,'white')})}
function knightBlade(t,id=legacy.equip[0],rank=legacy.ranks[id]||1){
 Regalia.weapon(t,id,rank)
}
function baseBlade(t,id,rank){
 if(!id){blade(t);return}
 const frost=id===1,col=frost?'#6aeaff':'#ff4768',edge=frost?'#ecffff':'#ffd599'
 const l=44+6*t+rank
 glow(0,-l*.68,l*.64,col+'55')
 box(-3,-9,6,25,2,'#67335c',ink,2.4)
 dot(0,15,4,gold,ink,2)
 withAt(0,-7,1,0,()=>{
  if(frost){
   p('M-6 0 L-8 -26 -3 -24 1 -48 9 -14 6 -1Z',edge,ink,3)
   p('M0 -1 L1 -42 7 -14 4 -2Z',col)
   p('M-4 0 L-14 -19 -10 -3 M5 0 L14 -19 10 -2',cyan,ink,2)
  }else{
   p('M-10 0 Q-16 -24 -6 -46 Q-4 -35 10 -30 L11 -3Z',edge,ink,3)
   p('M-9 -4 Q-11 -21 -6 -39 L0 -29 8 -27 8 -3Z',col)
   p('M0 -3 L-4 -28 4 -22 4 -2Z','#952450')
  }
 },l/47)
 p('M-16 -15 Q0 -3 16 -15 L14 -6 0 0 -13 -5Z',gold,ink,2.6)
 jewel(0,-7,1.12,col);star(-4,-l*.62,6,'white')
}
function blade(t){
 let len=47+t*7
 box(-3,-6,6,19,2,'#774577',ink,3)
 dot(0,13,4,gold,ink,2)
 p('M-7 -6 L-8 -'+(len-13)+' L0 -'+len+' L8 -'+(len-13)+' L7 -6Z',t>=2?'#9dfff9':'#e8feff',ink,3)
 p('M0 -7 L0 -'+(len-5)+' L6 -'+(len-13)+' L5 -7Z',t>=2?'#339ee3':'#7c99ca')
 p('M-14 -13 Q0 -6 14 -13 L12 -5 0 -1 -12 -5Z',gold,ink,2.7)
 p('M-11 -10 L-4 -8 M5 -8 L11 -10',null,light,1.8)
 if(t){p('M-8 -9 L-13 -24 -4 -16 0 -25 4 -16 13 -24 8 -9',t>1?gold:'#af86fa',ink,2);star(0,-15,6,'white')}
 jewel(0,-7,.9,t>=2?'#9f51ff':cyan)
 if(t>1){star(0,-34,5,'white');star(0,-44,3,'white')}
}
function currentAttire(){return typeof boutique==='undefined'?0:boutique.look()}
function hood(t,i=currentAttire()){
 const colors=i?attire[i].slice(1,4):['#c89bff','#8442ec','#462795']
 p('M-30 7 Q-37 -15 -22 -28 Q-11 -39 4 -38 Q29 -35 31 -8 Q38 18 14 23 Q-17 29 -30 7',grad(-38,14,...colors),ink,4)
 p('M-29 -5 Q-30 -21 -10 -31 Q-21 -23 -22 -8Z',colors[0])
 p('M-18 8 Q-21 -11 6 -23 Q32 -14 29 5 Q28 19 8 19 Q-14 20 -18 8',t?'#ffcd59':'#b390ff',ink,3)
 p('M-14 7 Q-14 -8 6 -17 Q28 -8 25 6 Q23 17 6 16 Q-12 16 -14 7','#211c44',ink,2.2)
 for(let i of [-1,1]){
   let x=6+i*10
   glow(x,3,10,'#42ebff80');el(x,3,3.7,6.2,cyan);dot(x-1,1,1.8,'white')
   withAt(i*24,-22,i===-1?-1:1,0,()=>{
    p('M-9 3 Q5 4 11 -15 Q18 5 5 12 Q-4 12 -9 3',grad(-14,8,light,'#ffe16c','#ee853b'),ink,3)
    p('M1 2 Q8 -2 10 -7',null,'#fffac3',2.4)
   },1)
 }
 if(t>0){p('M-12 -24 L-18 -41 -5 -34 2 -48 10 -34 22 -42 16 -24 Q4 -30 -12 -24',gold,ink,3);jewel(2,-32,.9)}
 else jewel(4,-25,1)
 if(t>=2){for(let i of [-1,1]){withAt(i*29,-24,i,0,()=>{p('M-3 -3 L11 -26 12 -9 20 -15 13 1 3 5Z',light,ink,2.5);p('M3 -4 L9 -14 9 -4',gold)},1)}}
 if(i)attireTrim(i)
}
function cloak(t,armor,rank){
 const i=currentAttire();if(i){attireCape(i);return}
 if(armor>=3){Regalia.mantle(armor,rank);return}
 p('M-4 -38 Q-26 -38 -40 -14 L-52 -22 Q-46 -4 -29 -4 L-34 -1 Q-11 5 4 -17Z',grad(-38,0,'#a769ff','#5823c1','#412284'),ink,3)
 p('M-45 -14 Q-39 -4 -21 -9',null,t?gold:'#a365f7',3)
 if(t){p('M-11 -34 Q-42 -21 -55 -34 Q-47 -15 -30 -19 L-37 -13 Q-17 -14 -4 -24',t>1?'#42ddf0':'#bb8aff',ink,2.6)}
}
function hero(t,walk,attack,facing,kit=legacy,pose=null){
 const [weapon,armor,relic]=kit.equip
 Regalia.aura(relic,kit.ranks[relic])
 let bob=abs(sin(walk))*4+sin(clock*3)
 if(t>=2){for(let i=0;i<3;i++)flame(47*cos(clock*2+i*2.094),-28+16*sin(clock*2+i*2.094),.46,t===3?gold:cyan)}
 withAt(0,-bob,facing,0,()=>{
  withAt(-2,-3,1,.1*sin(clock*5)+(pose?.lean||0)*1.7,()=>cloak(t,armor,kit.ranks[armor]))
  for(let i of [-1,1])box(-7+i*(11+6*(pose?.drive||0)),-12+i*sin(walk)*4-(pose?.bend||0),14,13,5,'#50365e',ink,3)
  p('M-16 -35 L13 -33 21 -8 Q-3 -3 -21 -9Z','#513085',ink,3)
  p('M-18 -15 Q0 -10 18 -16',null,t?gold:'#ab78fa',3)
  if(armor>=3)Regalia.plate(armor,kit.ranks[armor])
  else if(t>0)for(let i of [-1,1])el(i*19,-25,10,8,gold,ink,3)
  let tail=sin(clock*5)*3
  withAt(-8,-75,1.18+t*.23,tail/12,()=>flame(0,0,1,t>2?gold:cyan))
  withAt(0,-44,1,-.63*(pose?.lean||0),()=>sprite('hood'+t+'-'+currentAttire(),0,0,116,112,66,()=>hood(t),2))
  p('M-20 -29 Q0 -18 20 -29 L16 -19 Q0 -11 -21 -22Z',t===3?'#ee5197':'#9850ff',ink,2.7);jewel(4,-20,.83)
  if(!attack)dot(-17,-16,6,'#594682',ink,2.6)
  if(attack<=0&&weapon===11)withAt(-22,-13,.91,-.84,()=>knightBlade(t,weapon,kit.ranks[weapon]))
  if(attack<=0)withAt(28,-13,1.13,.62+sin(clock*3)*.06,()=>{knightBlade(t,weapon,kit.ranks[weapon]);dot(0,1,6,'#533c76',ink,2.5)})
 },1)
}
function eyes(y,spread,good,angry=false){
 for(let i of [-1,1]){
  let x=3+spread*i;el(x,y,3,4.8,ink);dot(x-1,y-2,1.2,'white')
  if(angry)p('M'+(x+i*4)+' '+(y-7)+' l'+(-i*6)+' 3',null,ink,2)
  el(x+i*5,y+5,3,1.6,good?'#59e4ef':'#ff9583')
 }
}
function mushroom(g){
 el(0,-21,19,17,g?'#cffcfa':'#fff1bc',ink,3)
 eyes(-19,8,g,!g)
 p('M-30 -28 C-35 -36 -25 -60 -4 -61 Q20 -65 30 -39 Q36 -27 22 -26 Q-3 -30 -16 -25 Q-27 -22 -30 -28Z',grad(-60,-23,...(g?['#86fff3','#24c7de','#3976c4']:['#ffab60','#ff5548','#b62642'])),ink,3.4)
 p('M-26 -40 Q-18 -60 2 -57',null,g?'#c1ffff':'#ffba82',3)
 el(-14,-41,6,7,light);withAt(8,-51,1,.3,()=>el(0,0,8,5,light));el(23,-38,4,5,light)
 p('M1 -11 q3 3 6 0',null,ink,1.6)
}
// A seedling walks in two halves of a split chestnut shell.
function waterSeed(g,t=0,walk=0,atk=0){
 const step=sin(walk),sway=(typeof quiet!=='undefined'&&quiet)?0:sin(clock*3.8)
 for(let i of [-1,1])withAt(i*10,-4+step*i*3,i,step*.22,()=>{
  el(0,0,7,4,'#a4543e',ink,2.4)
 },1)
 withAt(atk*5,-abs(step)*4,1,step*.08+.14*atk,()=>{
  for(let i of [-1,1])withAt(i*6,-34,i,.15*i*(sway+step+atk),()=>{
   p('M0 0 Q5 -24 32 -21 L27 -14 33 -13 Q19 5 0 0Z',i>0?'#3ac3af':'#219795',ink,3)
   p('M4 -3 Q11 -12 24 -16',null,'#b2f5bb',2.6)
  },i>0?1:.8)
  p('M-18 -14 Q-28 -38 -2 -45 Q16 -46 21 -28 Q24 -14 13 -8Z',grad(-42,-9,'#fff1a7','#ffc268','#f58f57'),ink,3)
  p('M-14 -21 Q-19 -34 -4 -34 Q14 -39 17 -27 Q20 -16 2 -15 Q-9 -13 -14 -21Z','#393152',ink,2)
  for(const i of [-1,1])el(1+i*7,-25,2.6,4.5,g?cyan:'#fff8cb')
  p('M-22 -23 L-10 -13 0 -17 8 -11 23 -22 Q24 -4 7 -4 Q-20 0 -22 -23Z',g?'#377caf':'#c5663c',ink,3)
  p('M-16 -14 L-9 -9 M11 -8 L16 -12',null,g?cyan:'#ffb15e',2.2)
  if(g)jewel(0,-11,t?.72:.5,t>1?gold:cyan)
 })
}
function minion(k,g,boss,t,walk,atk){
 if(k===1)return waterSeed(g,t,walk,atk)
 if(!boss&&typeof Fieldfolk!=="undefined"&&Fieldfolk.draw(k,g,t,walk,atk))return
 if(k>=128){wildBody(k,g,t,walk,atk);return}
 let bob=abs(sin(walk))*3+sin(clock*4+k)*1.6
 if(k===10){bob+=13;for(let i of [-1,1])withAt(13*i,-16-bob,i,.45*i*sin(clock*12),()=>p('M0 0 Q8 -21 26 -20 Q20 -13 27 -5 Q17 -6 16 3 Q8 0 4 7Z',g?'#7173d8':'#9044be',ink,3),1)}
 else if(!floats(k)&&k!==21&&(k<40||k>=56))for(let i of [-1,1])el(i*9,-4+2.5*i*sin(walk),6,4,'#694542',ink,2.5)
 withAt(0,-bob,1,0,()=>{
  if(k>=48&&k<56)Skyfolk.flanks(k,g,boss,walk,atk)
  if(k===30)Duskfolk.wings(typeof quiet!=='undefined'&&quiet?0:clock,g)
  if(k===8&&boss)Moonfolk.tails(3,g,typeof quiet!=='undefined'&&quiet?0:clock)
  sprite([k,g,boss,t].join(),0,0,118,114,102,()=>{
   if(!floats(k)&&k!==21&&(k<40||k>=56))box(-13,-24,27,19,6,g?'#4f5fba':'#9f594a',ink)
   if(g&&t)p('M-6 -21 Q-23 -21 -31 -5 L-22 -8 -21 -2 Q-7 -5 -3 -14','#7054cf',ink,2)
   if(k<8)Grove.body(k,g,boss);else if(k<16)Moonfolk.body(k,g,boss);else if(k<24)Orefolk.body(k,g,boss);else if(k<32)Duskfolk.body(k,g,boss);else if(k<40)Lotusfolk.body(k,g,boss);else if(k<48)ReefFolk.body(k,g,boss,t);else if(k<56)Skyfolk.body(k,g,boss,t);else creature(k,g)
   if(g||k===8||k===9||k===24){
    let y=k>=16&&k<56?-5:floats(k)?-6:-13
    withAt(0,y,1,0,()=>{p('M-15 -3 Q0 2 15 -3 L12 3 -1 5 -15 1Z',g?cyan:'#df4345',ink,1.8);if(t||boss)jewel(0,1,.6,t>1?'#ed70ee':gold)})
   }
   if(!((k===8||k===16||k===24||k===32||k===40||k===48)&&boss)&&k!==52&&k!==42&&boss)withAt(0,k===0&&boss?-79:({0:-59,1:-38,10:-40,8:-54,16:-69,17:-77,18:-74,19:-67,20:-64,21:-68,22:-55,23:-59,9:-49,24:-70,25:-66,26:-67,27:-55,28:-65,29:-56,30:-60,31:-61,32:-69,33:-55,34:-56,35:-51,36:-60,37:-64,38:-54,39:-61,40:-55,41:-51,42:-71,43:-62,44:-60,45:-44,46:-56,47:-53,48:-58,49:-56,50:-46,51:-55,52:-72,53:-69,54:-59,55:-67})[k]||-55,boss?1.1:.65,.1,()=>{
     p('M-12 5 L-16 -12 -5 -5 0 -17 7 -5 16 -12 12 5Z',gold,ink,2.6);jewel(0,-2,.65,g?cyan:'#ff525b')
   })
  })
  if(k===0&&boss){
   withAt(35,-15,1,.23+atk*.95,()=>{
    box(-3,-51,6,64,3,'#82424c',ink,2.6)
    box(-5,-30,10,6,2,gold,ink,1.6)
    Grove.cap(0,-47,.48,g)
    jewel(0,-47,.91,g?cyan:gold)
    el(0,0,7,6,light,ink,2)
   })
   return
  }
  if(k===8&&boss){
   withAt(33,-17,1,.25+atk,()=>{
    box(-3,-33,6,47,3,'#5e4184',ink,2)
    el(0,-29,12,12,g?'#4857af':'#ad324c',ink,2.6)
    Moonfolk.crescent(0,-28,1.04)
    jewel(3,-30,.56,g?cyan:light)
    el(0,0,7,6,light,ink,2)
   })
   return
  }
  if(k>=16&&k<24){Orefolk.moving(k,g,boss,walk,atk);return}
  if(k>=24&&k<32){Duskfolk.moving(k,g,boss,walk,atk);return}
  if(k>=48&&k<56){Skyfolk.moving(k,g,boss,walk,atk);return}
  if(k>=40&&k<48){ReefFolk.moving(k,g,boss,walk,atk);return}
  if(k>=32&&k<40){Lotusfolk.moving(k,g,boss,walk,atk);return}
  if(!boss&&(floats(k)||k<16||k>=56&&k<64||k>=80&&k<104||k>=112))return
  let role=atlas[k].role
  withAt(22,-11,1,.2+atk*1.15,()=>{
   if(role===2){p('M1 -26 Q24 -10 1 6',null,ink,6);p('M1 -26 Q24 -10 1 6',null,gold,3);p('M1 -26 L1 6 M-6 -10 H20',null,light,1.7)}
   else if(role===3||role===5||role===6){box(-2,-32,5,39,2,gold,ink,2);dot(0,-33,8,g?cyan:'#f771ab',ink,2.5);star(0,-33,6)}
   else if(role===4)withAt(0,-5,.6,0,()=>icon(4,0,0,1))
   else if(role===7){box(-2,-46,5,55,1,gold,ink,2);p('M-7 -40 L0 -57 7 -40 0 -34Z',g?cyan:light,ink,2)}
   else withAt(0,0,boss?.85:.63,.18,()=>blade(t))
   if(role!==4)dot(0,0,5,light,ink,2.3)
  })
 })
}
function flower(x,y,s,a){
 for(let j=0;j<5;j++)dot(x+s*cos(1.257*j),y+s*sin(1.257*j),s*.82,a)
 dot(x,y,s*.72,'#ffae36')
}
