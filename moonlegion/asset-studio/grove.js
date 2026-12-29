// Redcap grove. Fixed parts are baked by minion(). Anticipation, recoil and spores are live.
const Grove=(()=>{
 const bark='#97523c',leafGreen='#65c656',lime='#c6f661',peach='#ffae70',berry='#e34258',mist='#69dfdc'
 const mirror=draw=>{for(let i of [-1,1])withAt(0,0,i,0,draw,1)}
 function leaf(x,y,size,angle,color=lime){
  withAt(x,y,size,angle,()=>{
   p('M0 0 Q-16 -9 3 -26 Q16 -8 0 0Z',color,ink,2.6)
   p('M0 0 L1 -16',null,'#33876b',2)
  })
 }
 function cap(x,y,size,g,angle=0){
  withAt(x,y,size,angle,()=>{
   const base=g?'#2679bb':'#bd2f51',top=g?'#63f6ee':'#ff904f'
   el(0,0,33,9,g?'#9fe9f6':'#ffd593',ink,3)
   for(let i=-2;i<=2;i++)withAt(i*11,0,1,-i*.18,()=>el(0,2,2,5,g?'#54afed':'#e79463'))
   p('M-35 0 C-39 -12 -20 -35 -5 -33 Q17 -37 32 -13 Q42 5 30 3 Q1 -3 -27 4 Q-34 6 -35 0',grad(-32,1,top,g?'#21ccd5':'#fd5144',base),ink,3)
   p('M-27 -12 Q-17 -29 -2 -29',null,g?'#befffe':'#ffc681',3)
   el(-15,-11,6,7,light);withAt(7,-23,1,.25,()=>el(0,0,8,5,light));dot(24,-10,4,light)
   p('M-30 1 Q-4 -5 31 0',null,g?'#63fffc':'#ff855e',2)
  })
 }
 function king(g){
  for(let i of [-1,1])withAt(0,0,i,0,()=>{
   p('M11 -41 Q35 -39 40 -7 L31 -12 28 -4 Q12 -7 6 -19Z',grad(-42,-7,g?cyan:gold,g?'#5146b6':'#a42052'),ink,3)
   p('M20 -31 L35 -13 30 -16 27 -10',null,gold,2)
   el(30,-28,12,11,g?mist:peach,ink,3)
   cap(35,-37,.49,g,i*.08+.22)
   leaf(26,-50,.91,.63,g?cyan:lime)
  },1)
  el(0,-27,24,20,g?'#dbffff':'#fff1c0',ink,3)
  cap(0,-44,1.14,g)
  p('M-34 -49 Q0 -40 34 -49',null,gold,3)
  jewel(0,-47,1.04,g?cyan:'#f5646f')
  eyes(-27,10,g,!g)
  p('M-12 -16 Q-7 -22 2 -19 Q13 -24 17 -15 Q10 -11 2 -16 Q-6 -10 -12 -16',light,ink,2)
  p('M-18 -14 L-9 -5 1 -9 10 -5 20 -15',null,gold,3)
 }
 function acorn(g){
  leaf(-3,-49,1.09,-1.05,g?mist:leafGreen)
  leaf(-1,-51,.87,.57,g?cyan:lime)
  p('M-20 -33 Q-19 -5 0 -7 Q21 -9 21 -33Z',grad(-32,-9,'#ffeab2','#e89752'),ink,3)
  p('M-23 -31 Q-22 -51 -6 -52 L-5 -60 4 -62 5 -53 Q22 -50 23 -32 Q2 -27 -23 -31Z',grad(-53,-28,'#e59951',bark),ink,3)
  for(let i=-1;i<=1;i++)withAt(i*11,-42,1,0,()=>p('M-5 0 L0 4 5 0',null,'#743a38',2))
  p('M-21 -31 Q-1 -26 22 -32',null,g?cyan:gold,2.7)
  eyes(-21,7,g)
 }
 function blossom(g){
  mirror(()=>{
   p('M-9 -6 Q-4 -21 -32 -23 Q-29 -8 -9 -6Z',g?mist:leafGreen,ink,2.6)
   p('M-13 -10 Q-38 -13 -33 -36 Q-14 -37 -13 -10Z','#cdf8ff',ink,2.6)
  })
  for(let j=0;j<9;j++)withAt(0,-34,1,j*TAU/9,()=>{
   p('M-6 -9 Q-17 -33 0 -27 Q16 -33 6 -9Z',grad(-29,-10,'#fff8ef',g?'#92afff':'#ff86bf','#df4d89'),ink,2.3)
  })
  el(0,-34,17,16,'#ffdf5e',ink,2.6);eyes(-33,7,g)
  p('M-3 -26 Q1 -21 5 -26',null,ink,1.7)
 }
 function root(g){
  mirror(()=>{
   p('M10 -28 Q26 -27 28 -35 Q33 -21 14 -15',g?mist:'#e9ad60',ink,3)
   leaf(0,-39,.94,.88,g?cyan:leafGreen)
  })
  leaf(0,-42,1.19,-.28,g?'#5ee6b0':lime)
  p('M-16 -29 Q-18 -46 0 -45 Q20 -45 17 -23 L22 -5 12 -13 3 -2 -5 -12 -22 -4Z',grad(-45,-3,'#ffedbb','#efa659',bark),ink,3)
  p('M-9 -37 L-4 -31 M9 -41 L8 -35 M-10 -18 L-13 -13',null,bark,2.4)
  eyes(-25,8,g);el(3,-18,3,4,ink)
 }
 function oak(g){
  mirror(()=>{
   p('M8 -16 L15 -35 28 -30 34 -43 41 -40 33 -23 25 -18 17 -7Z',bark,ink,3)
   el(31,-18,9,12,'#d79355',ink,2.6)
   leaf(35,-33,.65,.64,g?cyan:lime)
  })
  box(-21,-44,42,39,9,grad(-37,-5,'#d18849',bark),ink,3)
  for(let i of [-12,11])p('M'+i+' -36 l3 10 -5 12',null,'#85463b',2.4)
  for(let i of [-1,1,0]){
   el(i*15,-47+(i?6:-4),17,16,g?mist:leafGreen,ink,2.7)
   el(i*15-3,-51+(i?6:-4),12,8,g?'#92f5ff':lime)
  }
  dot(-18,-43,4,'#ee4564',ink,1.6);dot(-10,-40,3,peach,ink,1.6)
  box(-16,-31,33,16,7,'#4e2b36',ink,2)
  for(let i of [-1,1])el(2+8*i,-23,3,5,g?cyan:'#ffdb53')
 }
 function cactus(g){
  const col=g?'#3bbdba':'#58c783'
  mirror(()=>{
   p('M12 -23 Q22 -23 21 -34 Q22 -45 29 -39 Q36 -35 30 -18 L12 -12Z',col,ink,2.7)
   for(let j=0;j<3;j++)withAt(29,-26,1,j*.9-1,()=>p('M0 -3 L10 -2 1 2Z',light,ink,1.7))
  })
  box(-17,-55,34,50,16,grad(-55,-6,g?cyan:lime,col,'#268777'),ink,3)
  for(let x of [-11,10])el(x,-34,2,12,'#ffffff66')
  p('M-14 -42 L-26 -46 -17 -34 M15 -44 L24 -49 17 -36',light,ink,1.7)
  flower(-4,-53,9,berry);eyes(-26,8,g,!g)
  p('M-13 -12 L-9 -5 2 -10 11 -4 17 -13',gold,ink,2)
 }
 function lotus(g){
  for(let i of [-2,2,-1,1,0])withAt(0,-21,1,i*.59,()=>{
   p('M0 1 Q-23 -18 0 -43 Q23 -18 0 1Z',grad(-43,-2,light,g?'#7cdfff':'#ffaae2',g?'#9578ec':'#dd4277'),ink,2.6)
   p('M0 -33 V-16',null,'#fff7d8',2.1)
  })
  mirror(()=>leaf(3,-10,1.15,1.43,g?mist:leafGreen))
  el(0,-21,18,12,'#ffdfeb',ink,2.5);eyes(-22,7,g)
  jewel(0,-34,.67,g?cyan:'#fb7baa')
 }
 const bodies=[mushroom,slime,acorn,blossom,root,oak,cactus,lotus]
 function body(k,g,boss){
  if(k===0&&boss){king(g);return}
  if(k===1){
   dot(-19,-38,5,g?cyan:'#bcf957',ink,1.8)
   dot(-11,-46,2.7,light,ink,1.5)
  }
  if(k===0)leaf(-15,-54,.67,-.68,g?cyan:lime)
  bodies[k](g)
 }
 // The pose is applied outside the cached body, keeping the cache independent of time.
 function pose(k,wind,swing,draw){
  const soft=k===0||k===1||k===7,load=wind*(soft?.18:.075)
  const tilt=(k===5?.08:.17)*(swing-wind)
  withAt(-wind*4+swing*7,-swing*(soft?7:2),1+load-.06*swing,tilt,draw,1-load+swing*.07)
  if(wind>.15){
   const py=k===1?-26:-40
   dot(28,py,3+wind*3,'#ff8738',ink,1.5)
   star(28,py,5+wind*8,light)
  }
 }
 return {body,cap,pose}
})()
