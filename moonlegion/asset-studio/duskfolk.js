// Dusk citadel. Shared contact point at the bottom of the cloak or boots.
// Cache the faces; the bells, sashes, weapons and wings have independent pivots.
const Duskfolk=(()=>{
 const ivory='#fff3d5',plum='#633b8a',steel='#7b7aac',wine='#ac3156',ice='#8ceafa'
 function both(fn){for(const side of [-1,1])withAt(0,0,side,0,()=>fn(side),1)}
 function fire(g){return g?cyan:'#ff7285'}
 function mask(y,g,s){
  withAt(1,y,s,0,()=>{
   el(0,0,18,13,ink)
   both(()=>{p('M4 -3 L14 -7 10 3 5 4Z',fire(g));dot(9,-2,1.6,ivory)})
  })
 }
 function bone(y,g,s,mark){
  withAt(1,y,s,0,()=>{
   p('M-19 -1 Q-20 -18 0 -18 Q20 -18 19 1 Q18 9 11 9 L9 15 -9 15 -11 9 Q-19 8 -19 -1Z',ivory,ink,3)
   p('M-16 -7 Q-9 -19 5 -15',null,'white',3.7)
   both(()=>{el(8,0,5,6,ink);dot(8,-1,2.5,fire(g));p('M4 10 V14',null,ink,2)})
   p('M-2 7 L0 3 2 7Z',ink)
   if(mark)p('M-7 -16 L-3 -12 -7 -10 -5 -7',null,ink,1.8)
  })
 }
 function lamp(x,y,s,g,bright=false){
  withAt(x,y,s,0,()=>{
   let co=fire(g)
   el(0,-22,6,8,null,gold,3)
   p('M-14 -13 L-9 -19 9 -19 14 -13 12 10 0 19 -12 10Z',g?'#3688bd':'#a43366',ink,3)
   p('M-10 -11 H10 L8 7 0 14 -8 7Z',bright?light:co,ink,2)
   box(-16,-18,32,7,3,gold,ink,2.2)
   box(-14,8,28,6,3,gold,ink,2.2)
   p('M-6 -10 Q-10 0 -4 8 M6 -10 Q10 0 4 8',null,ink,2)
   jewel(0,16,.65,co)
   star(0,0,bright?11:7,bright?gold:light)
  })
 }
 function wing(g){
  p('M19 -45 Q36 -46 52 -71 Q55 -49 42 -36 L53 -40 41 -21 29 -16 32 -26 19 -19Z',g?'#375caa':plum,ink,3)
  p('M27 -40 Q37 -43 48 -58 L37 -39 42 -40 31 -28Z',fire(g))
  p('M28 -26 L38 -32',null,gold,2)
 }
 function robe(g,boss){
  const co=g?'#345fbe':plum
  p('M-14 -36 L-29 -4 -14 -9 -7 -1 3 -5 17 -1 14 -12 30 -6 13 -36Z',co,ink,3)
  p('M-15 -19 L0 -4 15 -19 7 -22 -1 -14 -9 -23Z',boss?gold:fire(g),ink,1.8)
 }
 function body(k,g,boss){
  const co=fire(g),dark=g?'#3865ad':plum,accent=g?'#6ba7fb':wine
  switch(k){
  case 24:
   robe(g,boss)
   if(boss)both(()=>wing(g))
   p('M-26 -28 Q-28 -48 -9 -59 L1 -69 11 -60 Q27 -49 26 -28 L32 -22 15 -21 1 -14 -15 -21 -32 -22Z',dark,ink,3)
   p('M-22 -35 Q-18 -50 -6 -54 L0 -61 6 -54 Q-8 -53 -22 -35Z','#cbadff')
   mask(-32,g,1.14)
   both(()=>{
    p('M13 -49 Q25 -50 27 -61 Q35 -44 19 -38Z',gold,ink,2.7)
    p('M-1 -44 L14 -52 22 -45 9 -43 0 -37Z',gold,ink,1.8)
   })
   if(boss){
    p('M-23 -51 L-28 -77 -11 -66 0 -86 11 -66 28 -77 23 -51 0 -43Z',gold,ink,3)
    p('M-20 -61 L0 -53 20 -61',null,ivory,3)
    jewel(0,-65,1.23,co)
   }
   jewel(0,-44,.93,co);jewel(0,-17,.75,co)
   break
  case 25: // Veiled spirit
   p('M-21 -24 Q-30 -52 -5 -57 L7 -65 6 -57 Q26 -53 20 -24 L31 -6 15 -10 6 -1 -4 -9 -19 -1 -16 -14 -32 -10Z',g?'#a0f5ff':'#e2cdff',ink,3)
   p('M-18 -34 Q0 -44 19 -33 L14 -18 -6 -14 -17 -20Z',dark,ink,2.2)
   mask(-28,g,.88)
   p('M-20 -40 Q0 -34 18 -46 M-12 -46 L8 -51',null,ivory,4)
   jewel(2,-40,.82,co)
   break
  case 26: // Bell lantern
   el(0,-55,9,10,null,ink,6);el(0,-55,9,10,null,gold,3)
   box(-19,-46,38,36,12,g?'#66ccf7':'#ffab53',ink,3)
   p('M-25 -42 L-12 -52 12 -52 25 -42 16 -38 -18 -38Z',dark,ink,3)
   box(-21,-15,42,7,3,gold,ink,2.5)
   eyes(-28,7,g)
   p('M-2 -22 Q3 -17 7 -23',null,ink,1.7)
   jewel(0,-48,.68,co)
   break
  case 27: // Bone infantry
   both(()=>{el(14,-16,8,6,steel,ink,2.6);p('M2 -7 L9 -7',null,ivory,3)})
   bone(-32,g,1.13,true)
   p('M-24 -33 L-23 -44 -14 -53 12 -55 25 -46 22 -39 0 -44Z',steel,ink,3)
   p('M-17 -45 L-11 -49 2 -50',null,light,2.5)
   jewel(10,-47,.65,co)
   break
  case 28: // Lance knight
   robe(g,false)
   both(()=>p('M8 -50 Q27 -53 31 -70 Q38 -46 19 -34Z',g?ice:'#cc95ff',ink,3))
   p('M-23 -27 L-20 -49 0 -61 20 -49 23 -27 11 -16 0 -11 -12 -17Z',steel,ink,3)
   p('M-22 -44 L0 -56 17 -46 0 -48Z','#cccdfa')
   mask(-33,g,1.05)
   p('M-21 -41 L0 -35 21 -41 17 -46 0 -42 -17 -46Z',dark,ink,2.3)
   p('M-4 -44 L0 -56 4 -44 0 -19Z',gold,ink,2.2)
   jewel(0,-49,.73,co)
   break
  case 29: // Bandage mummy
   box(-17,-34,34,31,10,'#dfb281',ink,3)
   el(1,-33,23,21,ivory,ink,3)
   p('M-19 -34 Q2 -34 20 -43 L20 -29 -15 -20Z',ink)
   el(7,-33,4.6,6,g?cyan:'#ffae3c');dot(6,-35,1.8,light)
   p('M-19 -40 L8 -48 M-9 -51 L8 -40 M-13 -16 L18 -25 M-13 -11 L11 -6',null,'#bc916d',2.4)
   p('M-22 -33 L-6 -37 0 -16 -11 -14Z',ivory,ink,2)
   break
  case 30: // Bat count
   p('M-9 -29 L-26 -3 0 -10 26 -3 10 -29Z',accent,ink,3)
   p('M-24 -34 L-29 -45 -13 -42 0 -59 14 -42 31 -48 23 -33 17 -22 2 -16 -15 -20Z','#efe0ff',ink,2.8)
   p('M-19 -30 Q-32 -60 0 -55 Q23 -64 23 -31 L12 -44 4 -36 -7 -46Z',ink,ink,2)
   p('M-15 -49 L-3 -52 -7 -48Z','#b495ed')
   eyes(-31,8,g,true)
   p('M-4 -25 H8 L6 -20 2 -24 -2 -20Z',ivory,ink,1.6)
   jewel(1,-14,.78,co)
   break
  case 31: // Hooded archer
   robe(g,false)
   p('M-23 -23 Q-29 -56 -2 -56 L20 -63 15 -53 Q28 -47 20 -22Z',dark,ink,3)
   bone(-33,g,.93,false)
   p('M-21 -36 L-17 -51 0 -54 18 -49 20 -41 -2 -46Z',accent,ink,2.6)
   jewel(-12,-46,.73,co)
  }
 }
 function moving(k,g,boss,walk,atk){
  const co=fire(g),t=typeof quiet!=='undefined'&&quiet?0:clock
  if(k===24){
   withAt(27,-14,1,.12+atk*.84,()=>{
    box(-3,-50,6,61,2,steel,ink,2.5)
    p('M-6 -44 Q-4 -63 18 -58 Q33 -48 20 -31 Q24 -53 4 -45Z',ivory,ink,2.6)
    jewel(0,-50,.78,co)
   })
   lamp(-30,-15+3*sin(4*t),boss?.83:.58,g)
  }
  if(k===25||k===29)both(i=>withAt(15,-22,1,.2*sin(4*t+i)-atk,()=>{
   p('M-2 -2 Q8 -11 12 -2 T24 -4 L20 4 Q14 10 8 4 L0 8Z',g?ice:ivory,ink,2.4)
  }))
  if(k===26)both(i=>withAt(14,-10,1,.35*sin(t*6+i),()=>p('M-4 -1 L-7 12 0 9 7 12 4 -1Z',co,ink,2)))
  if(k===27)withAt(21,-11,.66,.3+atk,()=>blade(1))
  if(k===28)withAt(30,-14,1,.19+atk,()=>{
   box(-2,-42,5,55,2,steel,ink,2.4)
   p('M-9 -39 L0 -65 9 -39 0 -34Z',co,ink,2.5);jewel(0,-34,.7)
  })
  if(k===31)withAt(22,-19,.86,.23+atk*.55,()=>{
   p('M0 -30 Q30 0 0 18',null,ink,7);p('M0 -30 Q30 0 0 18',null,gold,3)
   p('M0 -30 L-8 -6 0 18 M-12 -6 H23',null,light,1.9)
   p('M17 -12 L28 -6 17 0Z',co,ink,2)
  })
 }
 function wings(t,g){
  both(()=>withAt(13,-21,1,.25*sin(t*8),()=>{
   p('M0 2 Q4 -22 29 -21 Q18 -7 29 6 Q16 1 14 11 Q6 4 2 13Z',g?'#438bce':wine,ink,3)
   p('M3 2 L19 -13 14 0',null,'#ffffff7b',2.2)
  }))
 }
 return {body,moving,lamp,wings}
})()
