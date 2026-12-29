// Sculpted facets use a consistent light from the upper left. Bodies are cached,
// while fists, horns, magnets and satellites turn on their own pivots.
const Orefolk=(()=>{
 const violet='#8564dd',peach='#ff8e51',ivory='#fff2bf',iron='#49517c',steel='#9ca7c8'
 function pair(draw){for(let i of [-1,1])withAt(0,0,i,0,()=>draw(i),1)}
 function shard(x,y,s,a,co){
  withAt(x,y,s,a,()=>{
   p('M-6 0 L-10 -18 -2 -32 10 -21 7 -3 0 2Z',co,ink,2.6)
   p('M-6 -2 L-9 -18 -2 -30 -3 -17Z','#ffffffb0')
   p('M-2 -30 L9 -21 -3 -17Z','#fff8e694')
   p('M-3 -17 L9 -21 6 -4 -1 1Z','#241c602e')
   p('M-9 -18 L-3 -17 8 -21 M-3 -17 L-1 -2',null,'#ffffff8a',1.4)
  })
 }
 function visor(x,y,s,glow){
  withAt(x,y,s,0,()=>{
   p('M-18 -5 L0 -2 18 -5 15 6 0 9 -15 6Z',ink,ink,2.3)
   pair(()=>p('M4 1 L14 -2 10 4 5 4Z',glow))
  })
 }
 function rock(x,y,s,co){
  withAt(x,y,s,0,()=>{
   p('M-15 -4 L-16 -20 -8 -27 9 -26 16 -16 13 -3 0 1Z',co,ink,2.8)
   p('M-14 -19 L-7 -25 8 -25 4 -19 -9 -15Z','#fff9d376')
   p('M-13 -9 L-2 -5 8 -8 14 -16 12 -4 0 0 -13 -5Z','#21143e48')
  })
 }
 function body(k,g,boss){
  const co=g?cyan:peach,stone=g?'#667ebd':'#977174'
  switch(k){
  case 16: // Stone king with a split basalt crown and an amber furnace
   pair(()=>shard(22,-29,boss?1.23:.8,.52,co))
   if(boss)pair(()=>{
    p('M17 -46 Q39 -56 43 -77 Q56 -45 26 -30Z',gold,ink,3)
    p('M24 -44 Q40 -51 43 -65 Q44 -49 30 -40Z',light)
    p('M27 -45 L35 -37 M33 -52 L42 -45',null,ink,2.2)
   })
   rock(0,-4,1.3,iron)
   p('M-26 -26 L-23 -51 -12 -59 15 -59 26 -48 28 -26 14 -16 -13 -16Z',stone,ink,3)
   p('M-24 -39 L-21 -50 -12 -57 13 -57 21 -50 -6 -48 -9 -39Z','#ffefca70')
   p('M-22 -25 L-19 -19 12 -16 25 -26 22 -46 14 -28Z','#3924505c')
   visor(1,-34,1.24,g?cyan:'#ffe673')
   if(boss){
    p('M-23 -47 L-29 -69 -12 -60 0 -77 12 -60 29 -69 23 -47 0 -40Z',gold,ink,3)
    p('M-21 -53 L0 -47 20 -53',null,light,3)
    shard(0,-47,.87,0,g?cyan:'#fe5b54')
   }else shard(0,-44,.78,0,co)
   jewel(0,-13,1.2,co)
   break
  case 17: // Low four-legged quartz ram
   el(-6,-17,25,14,g?'#7289d4':'#b28ae6',ink,3)
   pair(()=>shard(18,-29,1.04,.52,g?cyan:violet))
   pair(()=>p('M13 -36 Q45 -48 37 -26 L17 -21Z',ivory,ink,2.7))
   el(2,-26,21,17,g?'#c5fbff':'#f9deff',ink,3)
   pair(()=>p('M16 -37 Q31 -49 29 -31 Q29 -23 22 -28 L22 -36Z',gold,ink,2.5))
   el(5,-17,10,6,light,ink,2);el(5,-19,3,2,ink);eyes(-27,8,g)
   break
  case 18: // Riveted walking kiln
   pair(()=>{
    box(11,-62,13,34,3,iron,ink,3);box(9,-63,17,8,2,steel,ink,2.5)
    p('M16 -65 Q12 -69 18 -76 L19 -71 23 -73 21 -65Z',co,ink,2)
   })
   box(-24,-47,48,42,10,steel,ink,3)
   box(-18,-25,36,19,4,iron,ink,2.5)
   for(let x=-10;x<=10;x+=10)box(x-2,-21,5,11,2,co)
   p('M-27 -34 L-20 -53 18 -53 27 -34 0 -29Z',iron,ink,3)
   p('M-18 -49 H12',null,steel,3)
   visor(1,-35,1,co)
   pair(()=>dot(20,-40,2,gold,ink,1.4))
   break
  case 19: // Obsidian eclipse
   for(let j=0;j<7;j++){let a=j*TAU/7;shard(14*sin(a),-24-14*cos(a),.79,a,g?'#4366af':'#553980')}
   dot(0,-24,22,iron,ink,3)
   p('M-20 -25 Q-1 -47 20 -25 Q2 1 -20 -25Z',ivory,ink,2.7)
   dot(2,-24,10,g?cyan:'#fb479b',ink,2);el(3,-24,3.5,8,ink);dot(-1,-29,3,'white')
   break
  case 20: // Shield beetle
   pair(()=>{
    p('M10 -44 Q31 -53 31 -70 Q42 -53 21 -34Z',gold,ink,3)
    p('M11 -27 L28 -36 39 -22 32 -6 16 0 10 -9Z',gold,ink,3)
    p('M16 -24 L27 -30 33 -21 28 -10 18 -6Z',g?'#416ece':'#bf5039',ink,2)
    jewel(25,-18,.8,co)
   })
   box(-21,-47,42,33,9,iron,ink,3)
   p('M-25 -34 Q-22 -61 0 -61 Q22 -61 25 -34 L0 -29Z',gold,ink,3)
   p('M-16 -44 Q-9 -55 2 -54',null,light,3)
   visor(0,-31,1.1,g?cyan:ivory)
   p('M-6 -36 L-3 -58 3 -58 6 -36 0 -14Z',gold,ink,2.6)
   jewel(0,-47,.93,g?cyan:'#f56b3d')
   break
  case 21: // Jade spirit in a carved disc
   dot(0,-37,27,'#219a90',ink,3);dot(0,-37,21,'#99fec3',ink,2)
   pair(()=>p('M19 -17 Q36 -15 34 -32 Q24 -21 15 -28Z',g?cyan:'#4bd59f',ink,2.6))
   p('M-15 -37 Q-12 -57 0 -65 Q13 -54 16 -34 Q25 -18 4 -13 L-7 -4 -6 -14 Q-24 -19 -15 -37Z',g?'#cff9ff':'#f2ffba',ink,2.8)
   eyes(-28,7,g);jewel(0,-45,.85,g?cyan:'#34b594')
   break
  case 22: // Mole prospector
   pair(()=>el(16,-30,9,10,stone,ink,3))
   el(0,-21,22,18,'#995d53',ink,2.8)
   el(4,-14,14,9,'#ffdeb6',ink,2.5)
   eyes(-22,9,g);el(5,-14,6,4,'#f78c99',ink,2)
   p('M-23 -33 Q-20 -54 0 -53 Q20 -54 23 -33Z',g?'#4e9ded':gold,ink,3)
   box(-26,-36,52,7,3,steel,ink,2.6)
   dot(2,-41,8,iron,ink,2.4);dot(2,-41,5,g?cyan:light)
   break
  case 23: // Lodestone with opposing poles
   p('M0 -48 L22 -33 19 -12 0 -2 -20 -13 -23 -31Z',iron,ink,3)
   p('M-19 -30 L0 -44 13 -34 0 -30Z',steel)
   visor(1,-24,1,co);jewel(0,-11,.66,co)
  }
 }
 function moving(k,g,boss,walk,atk){
  const co=g?cyan:peach,beat=sin(walk)
  if(k===17){shard(3,-35,1.25,.15+atk*.65,g?cyan:'#7ad7ff');return}
  if(k===19||k===21){
   let a=clock*1.4+k
   for(let j=0;j<3;j++){
    const b=a+TAU*j/3
    withAt(33*cos(b),(k===19?-23:-36)+16*sin(b),1,b,()=>jewel(0,0,.76,g?cyan:k===19?'#ed80ff':'#7affb0'))
   }
   return
  }
  pair(i=>{
   let hit=i===1?atk:0
   if(k===16||k===18){
    withAt((boss?36:26)+hit*6,-5-i*beat*3-13*hit,boss?1.25:.93,hit*.64,()=>{
     rock(0,0,1,k===16?g?'#6989c8':'#a37d76':iron)
     box(-14,-21,28,6,2,boss?gold:steel,ink,2.4)
     p('M-7 -6 L0 -12 7 -6',null,co,2.7)
     if(boss)shard(3,-25,.63,.15,co)
    })
   }else if(k===22)withAt(23,-10-hit*10+beat*i*3,.9,hit*.6,()=>{
    rock(0,0,.63,'#bc7e61')
    for(let j=-1;j<=1;j++)withAt(6,-9+j*5,1,j*.21,()=>p('M-1 -3 L14 0 0 3Z',ivory,ink,1.7))
   })
   else if(k===23)withAt(22,-16+beat*i*4,1,hit*.74,()=>{
    p('M-6 7 Q19 3 17 -24 L5 -24 Q9 -9 -5 -5Z',g?cyan:i>0?'#ff5c61':'#4a89ee',ink,3)
    box(3,-28,16,9,1,steel,ink,2.4)
    p('M7 -32 L13 -40 10 -35 17 -36 10 -29',gold,ink,1.4)
   })
  })
 }
 return {body,moving,shard}
})()
