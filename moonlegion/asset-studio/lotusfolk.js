// The Waterway clan. Painted backs and faces share a foot anchor. The
// tongue, tail, gills and flowers pivot independently of the cached body.
const Lotusfolk=(()=>{
 const milk='#fff6d4',deep='#116663',mint='#65e5b3',leaf='#97df51',pink='#ff7b9d',blue='#4178c6'
 function both(fn){for(const s of [-1,1])withAt(0,0,s,0,()=>fn(s),1)}
 function stripe(d,col,width){p(d,null,ink,width+4);p(d,null,col,width)}
 function eye(x,y,r=4){
  el(x,y,r,r*1.24,ink);dot(x-1,y-r*.52,r*.38,'#fff')
 }
 function cheeks(x,y,w=4){both(()=>el(x,y,w,2.4,'#ff927e'))}
 function lotus(x,y,s,ally=false){
  withAt(x,y,s,0,()=>{
   both(()=>p('M0 1 Q-5 -9 19 -12 Q17 1 0 1Z',ally?cyan:pink,ink,2))
   p('M0 0 Q-12 -5 0 -22 Q12 -6 0 0Z',ally?'#bcfcff':'#ffb6d1',ink,2)
   both(()=>p('M0 2 Q1 -7 22 -6 Q16 6 0 2Z',milk,ink,1.8))
   el(0,0,6,3.7,gold,ink,1.6)
  })
 }
 function pad(x,y,s){
  withAt(x,y,s,0,()=>{
   p('M0 1 L-8 12 C-42 9 -37 -14 0 -14 C38 -14 42 9 6 12Z','#35bf80','#145e66',2.8)
   p('M-25 -5 Q-18 -12 4 -11 M-10 2 L-20 5 M8 2 L20 5',null,'#b7f77c',2.7)
  })
 }
 function temple(g){
  box(-20,-73,40,24,4,'#d85246',ink,3)
  for(let i of [-12,0,12])box(i-3,-69,7,17,2,milk,ink,2)
  p('M-32 -79 Q-17 -71 0 -91 Q17 -71 32 -79 Q23 -60 0 -67 Q-23 -60 -32 -79Z',g?blue:deep,ink,3.1)
  p('M-28 -75 Q-22 -68 0 -71 Q22 -68 28 -75',null,gold,3)
  jewel(0,-88,.85,g?cyan:gold)
  both(()=>{el(24,-62,4.5,6,'#ff7057',ink,2);p('M24 -56 V-50',null,gold,2)})
 }
 function turtle(g,boss){
  const turf=g?'#6eb4ec':leaf
  el(-4,-29,boss?41:34,27,g?'#296797':'#0c8678',ink,3)
  both(()=>withAt(0,0,boss?1.16:.98,0,()=>{
   p('M2 -46 L21 -49 31 -36 18 -19 1 -25Z',deep,ink,2)
   p('M10 -31 L26 -40 20 -28Z','#6eebb9')
   el(24,-10,10,8,mint,ink,2.6)
   p('M20 -9 L21 -5 M25 -10 L27 -6',null,ink,2)
  }))
  if(boss)temple(g)
  for(const [x,y,r] of [[-27,-40,11],[-17,-48,11],[0,-49,15],[17,-47,11],[28,-39,10]])dot(x,y,r,turf,ink,2.6)
  el(0,-42,26,12,turf)
  el(-17,-51,6,2.7,'#dcff9c')
  if(!boss)lotus(-11,-56,.69,g)
  el(2,-24,22,20,'#67d691',ink,3)
  el(3,-17,17,10,'#f6eeac')
  both(()=>{eye(11,-24,3.8);p('M4 -34 Q9 -31 17 -36',null,ink,5);p('M4 -34 Q9 -31 17 -36',null,milk,2.8)})
  p('M-3 -15 Q3 -10 9 -16',null,ink,2)
  if(boss){
   both(()=>p('M10 -17 Q23 -21 34 -9 Q24 -11 14 -5 L17 -10 9 -8Z',milk,ink,2))
   p('M-9 -11 Q0 -5 11 -11 L1 4Z',milk,ink,2)
   jewel(1,-40,.86,g?cyan:gold)
  }
 }
 function croc(g){
  const hide=g?'#4ca6bb':'#42b472'
  p('M-3 -10 Q-46 0 -49 -37 L-37 -28 -36 -41 -24 -32 -21 -43 0 -38Z',hide,ink,3)
  el(-6,-19,21,14,hide,ink,3)
  for(let x of [-12,7]){
   el(x,-42,10,13,hide,ink,2.8);el(x+1,-41,6,8,milk);eye(x+3,-40,3)
   p('M'+(x-7)+' -52 l13 7',null,ink,3)
  }
  p('M-22 -34 Q-3 -40 22 -34 Q42 -39 36 -20 Q24 -3 -10 -12 Q-24 -17 -22 -34Z','#ff8c64',ink,3)
  p('M-23 -33 Q-7 -38 6 -34 Q37 -42 39 -30 Q45 -18 15 -19 L-13 -20Z',g?mint:'#a4e45a',ink,3)
  for(let x of [-7,8,23])withAt(x,-20,1,0,()=>p('M-4 0 L0 8 4 0Z',milk,ink,2))
  dot(27,-31,2,ink);dot(34,-31,1.7,ink)
  p('M-23 -24 L-11 -20',null,gold,3)
 }
 function frog(g){
  const hide=g?'#39cfbd':'#6bc64e'
  both(()=>el(17,-9,10,7,hide,ink,2.6))
  el(0,-15,18,16,milk,ink,2.5)
  el(0,-31,26,17,hide,ink,3)
  both(()=>{dot(14,-44,11,hide,ink,2.7);dot(14,-44,8,milk);eye(14,-44,5)})
  cheeks(17,-28)
  p('M-9 -30 Q0 -18 9 -30Z',pink,ink,2.3)
  both(()=>el(9,-12,5,8,hide,ink,2))
 }
 function newt(g){
  const skin=g?'#c8eaff':'#ffd8da'
  el(0,-15,15,13,skin,ink,2.8)
  p('M-23 -32 C-23 -57 23 -57 23 -32 Q23 -16 0 -18 Q-23 -16 -23 -32Z',skin,ink,3)
  both(()=>{eye(12,-33,3.7);el(10,-12,4,6,skin,ink,2)})
  cheeks(16,-27)
  p('M-5 -29 Q0 -24 5 -29',null,ink,2)
  dot(-5,-43,2,pink);dot(1,-45,1.6,pink);dot(6,-42,1.7,pink)
 }
 function chameleon(g){
  const skin=g?'#5cd2ef':'#b1dc46'
  stripe('M-9 -14 Q-42 4 -48 -20 C-50 -46 -15 -39 -24 -21 Q-28 -13 -35 -22',skin,8)
  el(2,-19,19,16,skin,ink,2.7)
  p('M-18 -49 L-19 -63 1 -54 13 -59 18 -47Z','#4ebb96',ink,2.5)
  el(2,-36,23,19,skin,ink,3)
  for(const x of [-9,15]){dot(x,-40,12,'#ffb557',ink,2.7);dot(x,-40,8,milk);eye(x+2,-40,5)}
  p('M-2 -25 Q9 -22 19 -29',null,ink,2)
  p('M-10 -18 L-5 -10 -1 -17 5 -10 10 -18',null,deep,3)
 }
 function gecko(g){
  const skin=g?'#6bcdee':'#68e49a'
  stripe('M0 -8 Q-42 -4 -38 -32',skin,9)
  p('M-22 -36 L-31 -45 -17 -47 -20 -60 -4 -53 8 -68 11 -51 25 -55 18 -37Z','#ffac4b',ink,2.8)
  el(0,-18,14,16,milk,ink,2.5)
  el(1,-34,23,17,skin,ink,3)
  both(()=>{el(14,-35,5,8,ink);dot(13,-38,1.6,milk);el(14,-16,5,4,skin,ink,2)})
  p('M-6 -29 Q1 -25 8 -29',null,ink,2)
  dot(1,-44,3,deep)
 }
 function salamander(g){
  stripe('M-3 -11 Q-37 -4 -35 -26','#413e67',11)
  el(0,-14,18,12,'#fe784e',ink,3)
  el(1,-32,25,20,g?'#484c95':'#393451',ink,3)
  for(let x of [-12,0,12])dot(x,-44+abs(x)*.2,4.5,'#ff9b3f')
  both(()=>{el(13,-31,5,6,g?cyan:'#ffd062');dot(14,-32,2,ink);dot(11,-13,4,'#fbab50')})
  p('M-8 -23 Q0 -18 8 -23',null,pink,2.4)
 }
 function cobra(g){
  both(()=>{
   p('M0 -9 Q-13 -12 -26 -29 Q-43 -53 -14 -61 L1 -56Z',g?blue:'#7847a9',ink,3)
   p('M-11 -22 Q-26 -36 -25 -47 L-16 -42 -13 -51 -4 -44Z',gold,ink,2)
  })
  el(0,-9,25,9,'#744aa3',ink,3)
  stripe('M-12 -8 Q11 -5 0 -37',milk,13)
  p('M-10 -17 L9 -17 M-9 -23 L7 -23',null,'#be934c',2)
  el(0,-43,19,16,g?'#779dea':'#a36ad0',ink,3)
  both(()=>p('M4 -41 L15 -47 Q14 -33 4 -36Z',gold,ink,2))
  jewel(0,-53,.82,g?cyan:pink)
 }
 const bodies=[turtle,croc,frog,newt,chameleon,gecko,salamander,cobra]
 function moving(k,g,boss,walk,atk){
  const t=typeof quiet!=='undefined'&&quiet?0:clock,s=sin(t*3+k)
  if(k===32&&boss)both(()=>withAt(37,-29,1,s*.13+atk,()=>{pad(0,0,.48);lotus(0,-4,.57,g)}))
  if(k===33)withAt(-21,-19,1,.26+atk,()=>{el(0,2,9,7,'#57ad81',ink,2.6);p('M-6 5 L-4 9 0 6 4 9 6 5',null,milk,2)})
  if(k===34)withAt(-23,-9,1,-.26+s*.06+atk*.36,()=>{
   stripe('M0 0 V-53',deep,3)
   pad(0,-54,.84);lotus(0,-61,.46,g)
  })
  if(k===35)both(()=>{for(let i=-1;i<=1;i++)withAt(21,-33,1,i*.78+.16*s,()=>{
   stripe('M0 0 L14 -3',g?'#cb94df':pink,4);dot(14,-3,2,milk)
  })})
  if(k===36&&atk>.02)stripe('M14 -25 Q32 -18 '+(27+atk*28)+' -28',pink,3)
  if(k===37)withAt(18,-15,1,.3+atk,()=>blade(0))
  if(k===38)flame(-35,-24,1.15+s*.12,g?cyan:'#ff663a','#ffdf54')
  if(k===39)p('M1 -29 v'+(7+s*2)+' l-5 5 m5 -5 5 5',null,pink,2)
 }
 function body(k,g,boss){bodies[k-32](g,boss)}
 return {body,moving,lotus,pad}
})()
