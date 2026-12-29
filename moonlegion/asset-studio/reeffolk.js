// Pearl Court. Outlines and bellies are cached. Flexible limbs use their own
// pivots so the tendrils, beacon, blade and claws can lead the attack.
const ReefFolk=(()=>{
 const foam='#fffce8',pink='#ff7892',ice='#9cf7ff',royal='#5645be',coral='#ff6157'
 function pair(fn){for(const i of [-1,1])withAt(0,0,i,0,()=>fn(i),1)}
 function stroke(d,col,w){p(d,null,ink,w+4);p(d,null,col,w)}
 function eye(x,y,r=4){el(x,y,r,r*1.24,ink);dot(x-1,y-r*.45,r*.39,foam)}
 function smiles(dx,y){
  pair(()=>{eye(dx,y);el(dx+4,y+6,3.8,2,pink)})
  p('M-4 '+(y+4)+' q4 5 8 0',null,ink,2)
 }
 function body(k,g,boss,t){
  const sea=g?'#23c9db':'#417cd6',fin=g?'#267aba':'#3a50a9',jelly=g?'#9d8df9':'#f171b2',red=g?'#53c4ec':coral
  switch(k){
  case 40:
   p('M-25 -32 Q-34 -33 -47 -54 Q-51 -35 -44 -29 L-51 -15 Q-31 -16 -21 -23Z',fin,ink)
   p('M-24 -45 Q-22 -53 -35 -72 Q-9 -70 1 -47Z',sea,ink)
   p('M-31 -29 Q-30 -57 -4 -57 Q24 -57 36 -34 Q40 -15 14 -9 Q-20 -1 -31 -29Z',grad(-57,-9,g?ice:'#92deff',sea,fin),ink,3.4)
   p('M-22 -23 Q-7 -33 10 -31 Q27 -29 34 -35 Q37 -13 10 -10 Q-9 -7 -22 -23Z',foam)
   p('M-9 -27 Q13 -21 31 -29 Q17 -3 -9 -27Z','#992848',ink,2)
   p('M-7 -26 L-1 -20 2 -24 9 -17 13 -24 19 -19 23 -25 28 -26 Q11 -21 -7 -26Z',foam)
   for(const j of [-1,1])withAt(10+j*16,-38,j,0,()=>{
    p('M-6 4 L7 -5 Q9 7 -6 4Z',foam,ink,2.3)
    dot(1,1,3,ink);dot(2,0,1,g?cyan:gold)
   },1)
   p('M-19 -38 l-2 7 M-15 -36 l-2 7',null,ink,2.3)
   if(boss){
    pair(()=>p('M11 -53 L29 -59 20 -49 31 -51 25 -44 13 -45Z',gold,ink,2.2))
    p('M-14 -52 L-20 -75 -6 -65 2 -87 12 -65 25 -78 20 -52 Q4 -58 -14 -52Z',grad(-83,-51,foam,gold,'#e27926'),ink,3)
    p('M-12 -57 Q3 -63 18 -57',null,foam,3)
    jewel(3,-63,1.45,g?cyan:'#f95169')
    dot(2,-86,4,foam,ink,2)
   }
   break
  case 41:
   stroke('M-1 -22 Q-12 -5 -32 -9 L-44 -2',fin,3)
   p('M-24 -25 Q-14 -55 0 -51 Q16 -53 24 -25 Q7 -7 0 -9 Q-11 -10 -24 -25Z',grad(-49,-10,ice,sea,royal),ink)
   pair(()=>p('M7 -44 Q10 -57 22 -58 L17 -39Z',sea,ink,2.6))
   p('M-18 -25 Q0 -38 18 -25 Q0 -2 -18 -25',foam)
   smiles(10,-31);jewel(0,-43,.85)
   break
  case 42:
   pair(()=>{stroke('M9 -26 Q36 -5 19 -5 Q12 -6 12 -12',jelly,9);stroke('M4 -22 Q9 -7 3 -4',jelly,6)})
   el(0,-38,26,24,grad(-62,-16,g?ice:'#ffc1ae',jelly,g?royal:'#be387f'),ink,3)
   pair(()=>{eye(11,-36,5);el(18,-29,4,2,pink);dot(16,-48,3,foam)})
   el(0,-27,8,7,'#ffb974',ink,2.6);el(0,-27,4,3,ink)
   p('M-13 -51 L-18 -64 -6 -59 0 -70 7 -59 18 -64 13 -51 Q0 -56 -13 -51Z',gold,ink,2.5)
   jewel(0,-57,.79,g&&t>=3?pink:cyan)
   if(g&&t>=3)pair(()=>{dot(17,-64,3.2,foam,ink,1.6);star(17,-64,6,light)})
   break
  case 43:
   for(let i=-2;i<=2;i++)withAt(0,-17,1,.48*i,()=>{
    el(0,-23,12,25,grad(-46,0,foam,jelly,royal),ink,2.4)
    el(0,-33,3.5,9,foam)
   })
   el(0,-18,32,12,royal,ink)
   dot(0,-29,18,grad(-47,-11,'white',g?ice:'#fff1d8','#d594fd'),ink,2.6)
   smiles(8,-29)
   p('M-32 -19 Q-11 -14 0 -18 Q11 -14 32 -19 Q28 -3 0 -4 Q-28 -3 -32 -19Z',jelly,ink)
   jewel(0,-13,.99,g?cyan:gold)
   break
  case 44:
   p('M-29 -29 Q-24 -62 0 -61 Q26 -60 29 -29 Q26 -15 16 -24 Q9 -17 0 -24 Q-9 -17 -16 -24 Q-28 -16 -29 -29Z',grad(-61,-20,g?ice:'#ffc4ff',jelly,royal),ink)
   p('M-20 -44 Q-10 -58 5 -55',null,foam,3)
   smiles(10,-36)
   pair(()=>dot(20,-34,2,ice))
   break
  case 45:
   pair(()=>{
    for(let j=0;j<3;j++)stroke('M17 -21 L'+(34-j*5)+' '+(-19+j*5)+' l3 6',red,4)
    stroke('M13 -27 L15 -42',red,6)
    dot(15,-42,8,foam,ink,2.4);eye(15,-42)
   })
   p('M-23 -14 L-31 -34 -21 -30 Q0 -42 21 -30 L31 -34 23 -14 Q0 2 -23 -14Z',grad(-35,-6,g?ice:'#ffb556',red,g?fin:'#d73c44'),ink)
   p('M-7 -24 Q0 -16 7 -24',null,ink,2.5)
   pair(()=>el(14,-24,4,2,'#ffd8aa'))
   break
  case 46:
   p('M-19 -19 Q-50 -15 -47 -42 L-55 -49 Q-42 -54 -39 -43 Q-37 -51 -25 -49 Q-29 -37 -39 -38 Q-37 -31 -12 -36Z',sea,ink)
   el(3,-33,30,24,grad(-57,-10,ice,sea,fin),ink)
   p('M-22 -28 Q6 -15 31 -30 Q29 -12 5 -11 Q-14 -11 -22 -28',foam)
   p('M3 -52 L39 -80 18 -47Z',gold,ink,2.8)
   p('M13 -58 l8 4 M20 -64 l5 3 M28 -70 l2 2',null,foam,2.5)
   withAt(6,0,1,0,()=>smiles(13,-33))
   break
  case 47:
   p('M-19 -24 L-46 -46 -43 -32 -50 -23 -26 -17 M-10 -47 L-23 -64 -1 -56 7 -62 13 -46Z',jelly,ink)
   el(0,-30,31,24,grad(-53,-9,sea,royal,'#363064'),ink)
   p('M-16 -27 Q10 -34 28 -29 Q13 3 -16 -27Z','#702449',ink,2.6)
   p('M-13 -26 L-5 -18 -2 -28 5 -16 11 -29 17 -19 24 -28 Q8 -31 -13 -26Z',foam)
   for(let x of [-9,19]){dot(x,-38,7,g?ice:'#ffdf5b',ink,2);eye(x,-38,3)}
   break
  }
 }
 function moving(k,g,boss,walk,atk){
  const t=typeof quiet!=='undefined'&&quiet?0:clock*4,sw=sin(t+walk*.39),fin=g?'#2389ce':'#4853bd',jelly=g?'#9d8df9':'#f171b2'
  if(k===40){
   withAt(-18,-22,1,sw*.25-atk*.82,()=>p('M4 -4 Q-13 -9 -22 10 Q-6 9 4 2',fin,ink,2.4))
   if(boss)withAt(39,-22,.94,.04+atk*.83+.09*sw,()=>{
    box(-3,-37,6,54,3,'#bd683e',ink,2.4)
    p('M0 -28 Q-16 -28 -13 -53 L-6 -44 -9 -41 -4 -37 0 -64 4 -37 9 -41 6 -44 13 -53 Q16 -28 0 -28Z',gold,ink,2.6)
    jewel(0,-29,.94);star(0,-60,6)
   })
  }else if(k===41)pair(i=>withAt(17,-29,1,(.35*sw-.53*atk),()=>{
   p('M0 -8 Q19 -20 35 -16 Q21 -7 18 8 L-4 13Z',fin,ink,2.5)
   p('M1 -4 L25 -13 8 -2 14 0 -1 8Z',ice)
   dot(5,-10,2.5,foam)
  }))
  else if(k===42)pair(i=>withAt(13,-21,1,.29*sw*i-atk*.52,()=>{
   stroke('M0 0 Q21 12 28 -6 Q34 -22 23 -19 Q19 -17 23 -14',jelly,8)
   for(let j=0;j<3;j++)dot(9+j*6,4-j,2,foam)
  }))
  else if(k===43)star(-10,-40,7+sw*3,foam)
  else if(k===44)for(let j=-2;j<=2;j++)withAt(j*9,-22,.94,.35*sin(t+j)-atk*.65,()=>{
   stroke('M0 0 Q-6 6 0 12 T0 20',j%2?jelly:ice,4);dot(0,20,3,foam,ink,1.5)
  })
  else if(k===45)pair(i=>withAt(31,-25,.95,.29*sw*i+.85*atk,()=>{
   p('M-6 0 Q-14 -17 1 -32 L4 -17 15 -27 Q24 -9 6 1Z',g?ice:coral,ink,3)
   p('M-4 -18 L-1 -23',null,foam,3)
  }))
  else if(k===46)withAt(-11,-21,1,sw*.5-atk,()=>p('M6 -4 Q-15 -9 -15 6 Q-6 11 6 2',fin,ink,2.4))
  else if(k===47)withAt(5,-51,1,.18*sw+.47*atk,()=>{
   stroke('M0 0 Q0 -27 22 -23 Q32 -22 30 -11',fin,3)
   glow(30,-11,21,cyan);dot(30,-11,8,g?ice:gold,ink,2)
   star(30,-11,7+sw*2)
  })
 }
 return {body,moving}
})()
