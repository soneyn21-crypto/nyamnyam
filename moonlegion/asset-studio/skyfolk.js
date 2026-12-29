// The cliff rookery. Wings rotate around the shoulder, separately from
// the cached plumage. Wings fold in on the downstroke of a dive.
const Skyfolk=(()=>{
 const snow='#fffbee',blue='#448cc9',navy='#364278',plum='#623e91',orange='#fc8246',red='#ef4053',aqua='#39d7dc'
 function pair(fn){for(const side of [-1,1])withAt(0,0,side,0,()=>fn(side),1)}
 function eye(x,y,r=4){
  el(x,y,r,r*1.25,ink)
  dot(x-1,y-r*.46,r*.41,'#fff')
 }
 function beak(x,y,s){
  withAt(x,y,s,0,()=>{
   p('M-8 0 L0 -5 9 0 1 8Z',orange,ink,2.3)
   p('M-6 0 L0 -4 7 0 1 2Z','#ffdf63')
  })
 }
 function line(d,co,w){p(d,null,ink,w+4);p(d,null,co,w)}
 function breast(x,y,w,h,co){
  el(x,y,w,h,grad(y-h,y+h,snow,co),ink,2.7)
 }
 function flanks(k,g,boss,walk,atk){
  const t=typeof quiet!=='undefined'&&quiet?0:clock
  const beat=sin(t*(k===50?12:5.5)+walk*.5)
  const color=g?blue:[navy,'#785090','#bd6946','#434069',snow,aqua,navy,snow][k-48]
  pair(()=>{
   if(k===54||k===53){
    withAt(15,-27,1,.18+beat*.13-atk*.8,()=>{
     p('M-6 0 Q2 -14 15 10 L20 23 Q2 20 -6 0Z',color,ink,3)
    },1)
    return
   }
   const scale=boss?1.38:k===50?.7:k===52?.9:1
   const angle=(k===48?-.14:k===55?.15:k===50?.36:.25)+beat*.23+atk*.66
   withAt(k===50?13:10,k===55?-23:-26,scale,angle,()=>{
    p('M-5 -7 Q11 -4 39 -33 Q39 -18 27 -10 L37 -14 Q34 0 22 1 L29 3 Q18 15 -6 12Z',k===55?ink:color,ink,3)
    p('M-4 -5 Q9 -1 29 -19 Q27 -9 16 -5 L26 -8 Q16 6 -4 6Z',k===51?'#7377ae':k===55?snow:g?'#95eff9':k===52?'#cabafa':gold)
    if(k===48||k===55)p('M-3 -6 Q6 -4 19 -11 L13 -3 22 -5 12 3 2 5Z',snow,ink,1.6)
    if(boss){
     p('M1 0 L27 -5 19 2 26 1 10 11Z',gold,ink,2)
     jewel(11,4,.77,g?cyan:'#ef476d')
    }
   },scale*(1+beat*.12))
  })
 }
 function body(k,g,boss,t){
  const mantle=g?blue:navy,royal=g?cyan:gold
  if(k===55){
   line('M-8 -21 L-14 1 M5 -22 L14 0',orange,3)
   pair(()=>p('M8 -2 L21 1',null,ink,3))
  }else if(k!==52)pair(()=>el(9,-5,7.4,4.1,orange,ink,2.2))
  switch(k){
  case 48:
   el(0,-22,18,18,mantle,ink)
   p('M-15 -26 Q0 -43 16 -26 L10 -10 5 -12 0 -6 -6 -12 -11 -10Z',snow,ink,2.3)
   p('M-24 -39 L-37 -53 -22 -51 -28 -62 -8 -56 Q2 -65 14 -57 L29 -62 24 -52 36 -53 23 -38 Q22 -20 0 -19 Q-24 -20 -24 -39Z',grad(-60,-19,g?cyan:'#8399c5',mantle,navy),ink,3.3)
   pair(()=>{
    p('M-1 -28 Q11 -50 27 -46 L21 -36 24 -37 Q21 -23 4 -20Z',snow)
    p('M4 -38 L18 -44 Q19 -31 8 -32Z',gold,ink,2.2)
    eye(11,-37,3.1)
    p('M1 -38 L20 -48',null,ink,3.2)
   })
   p('M-7 -33 Q6 -40 10 -29 L4 -29 3 -20Z',gold,ink,2.4)
   if(boss){
    pair(()=>{
     p('M9 -50 Q21 -64 40 -72 L32 -60 42 -61 25 -47Z',gold,ink,2.7)
     p('M10 -25 L25 -33 32 -17 20 -20 13 -9Z','#bd423e',ink,2.6)
     p('M15 -24 L24 -28 27 -22 20 -23',null,light,2)
    })
    p('M-21 -51 L-26 -73 -8 -62 0 -92 9 -62 26 -73 21 -51 0 -44Z',grad(-87,-43,snow,gold,'#da732f'),ink,3)
    jewel(0,-59,1.51,g?cyan:red)
    jewel(0,-17,1.02,g?cyan:red)
   }else jewel(0,-50,.85,royal)
   break
  case 49:
   breast(0,-23,20,18,g?'#a1dfeb':'#ba8dc7')
   p('M-25 -41 L-29 -64 -12 -56 Q0 -60 12 -56 L29 -64 25 -41 Q30 -17 0 -18 Q-30 -17 -25 -41Z',g?blue:plum,ink)
   pair(()=>{
    dot(12,-37,13.8,snow,ink,2.4)
    dot(12,-37,10.3,royal,ink,2)
    dot(12,-37,7.2,ink);dot(10,-40,2.9,'white');dot(15,-35,1.5,snow)
    p('M5 -49 L19 -54',null,light,2.7)
    p('M4 -15 l4 3 4 -3',null,plum,2.1)
   })
   beak(0,-28,.72)
   dot(0,-55,5,gold);dot(2,-57,4,g?blue:plum)
   break
  case 50:
   p('M-16 -23 L-38 -36 -32 -19 -36 -14 -16 -15Z',g?blue:'#a75037',ink)
   el(0,-29,23,22,g?blue:'#ac5432',ink)
   p('M-21 -30 Q-18 -42 0 -33 Q20 -43 21 -28 Q19 -8 0 -8 Q-20 -8 -21 -30Z',snow)
   pair(()=>{eye(10,-30,3.8);el(15,-24,4.4,2.5,'#f98d76')})
   beak(0,-25,.68)
   p('M-15 -17 Q0 -10 16 -17 L9 -11 1 -10 -8 -9Z',g?cyan:red,ink,1.7)
   break
  case 51:
   p('M-12 -19 L-32 -3 -30 -14 -39 -12 -20 -30Z',navy,ink)
   el(0,-24,17,17,g?blue:plum,ink)
   p('M-23 -44 L-29 -58 -13 -55 -16 -65 3 -56 Q24 -54 23 -34 Q24 -18 0 -19 Q-25 -16 -23 -44Z',grad(-60,-19,g?blue:'#7178ab','#3c3469','#252646'),ink)
   pair(()=>{
    p('M5 -38 L19 -43 Q19 -30 7 -32Z',g?cyan:'#ff7377',ink,2)
    eye(12,-37,2.8)
   })
   p('M-7 -31 Q1 -38 16 -28 L6 -28 8 -23Z','#969ecb',ink,2)
   p('M-18 -20 Q1 -11 20 -21 L9 -9 -8 -10Z',g?cyan:red,ink,2.2)
   break
  case 52:
   p('M12 -45 C-10 -40 30 -25 20 -13 Q14 -4 -5 -5 Q-29 -7 -34 -25 Q0 -14 5 -22 C4 -32 -11 -51 11 -54Z',snow,ink)
   p('M0 -20 Q-18 -22 -27 -34 L-25 -25 -34 -28 Q-21 -5 -1 -12Z',g?'#95eff9':'#f9e2fc',ink,2)
   breast(9,-47,16,14,g?'#95eff9':'#f9e2fc')
   p('M15 -46 L35 -41 Q23 -34 13 -41Z',orange,ink,2.4)
   eye(8,-48,3.4);el(4,-42,4,2,'#ff98b0')
   p('M-2 -58 L-6 -70 3 -65 7 -76 12 -65 20 -70 17 -58Z',gold,ink,2.3)
   jewel(8,-62,.7,cyan)
   break
  case 53:
   for(let j=-3;j<=3;j++)withAt(0,-13,1,j*.435,()=>{
    el(0,-32,12,30,g?blue:'#21afa2',ink,2.4)
    el(0,-49,8,11,g?cyan:gold,ink,1.7)
    el(0,-48,5,7,plum);dot(-1,-51,2,snow)
    p('M0 -36 L0 -22',null,light,2)
   })
   el(0,-23,15,16,mantle,ink)
   dot(0,-38,16,g?blue:'#3467be',ink,2.4)
   pair(()=>{dot(7,-37,5,snow);eye(7,-38,3.2)})
   beak(0,-32,.68)
   for(let i=-1;i<=1;i++)line('M0 -52 L'+i*7+' -60',gold,1.6)
   break
  case 54:
   p('M-21 -12 Q-20 -61 0 -61 Q20 -61 21 -12 Q19 1 -21 -12Z',g?blue:'#263554',ink,3.2)
   p('M-18 -17 Q-15 -39 0 -37 Q17 -38 18 -13 Q4 -3 -18 -9Z',grad(-37,-8,g?cyan:gold,snow,snow))
   pair(()=>{
    el(8,-41,7,8.5,snow);eye(8,-42,3.7)
    p('M14 -47 Q24 -45 18 -34Z',gold)
   })
   beak(0,-36,.77)
   p('M-17 -31 Q0 -24 19 -32 L16 -24 -14 -24Z M-14 -25 L-30 -17 -23 -16 -24 -9 -8 -22Z',g?cyan:red,ink,2)
   break
  case 55:
   p('M-9 -60 Q12 -63 7 -46 Q-2 -32 9 -29 Q20 -24 14 -16 Q-13 -6 -23 -24 Q0 -17 -7 -34Z',snow,ink)
   el(0,-55,17,14,snow,ink,2.6)
   p('M-17 -54 Q-12 -73 4 -69 L16 -57 Q5 -61 -17 -54Z',red,ink,2.2)
   p('M5 -53 L39 -48 5 -46Z',gold,ink,2.5)
   p('M-17 -55 L5 -58 -5 -47Z',ink)
   dot(-5,-55,2.3,royal)
   jewel(1,-32,.9,royal)
  }
 }
 function moving(k,g,boss,walk,atk){
  const t=typeof quiet!=='undefined'&&quiet?0:clock
  if(k===48&&boss)pair(i=>withAt(29,-25,1,.16*sin(t*4+i)+atk*.77,()=>{
   p('M-2 5 L2 -2 13 -11 9 0 3 8Z M4 6 L14 4 10 11Z',gold,ink,2)
  }))
  if(k===50)withAt(-5,-48,.93,sin(t*5)*.3,()=>{
   p('M0 1 Q-2 -21 19 -17 Q16 0 0 1Z','#91da62',ink,2.2)
   p('M1 -1 L12 -12',null,'#207356',2)
  })
  if(k===51)withAt(14,-28,1,.37*sin(t*4)-atk*.92,()=>{
   line('M0 1 L0 15 6 15 M0 10 L5 10',gold,2.7)
   dot(0,0,4.6,gold,ink,1.8);dot(0,0,1.8,ink)
  })
  if(k===53)jewel(0,-18,1.1,g?cyan:gold)
  if(k===49)star(-15,-39,3+sin(t*3)*2)
 }
 return {body,flanks,moving}
})()
