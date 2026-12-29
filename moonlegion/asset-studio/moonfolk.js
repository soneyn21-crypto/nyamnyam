// Moonwood. All portraits use the same contact point and outline thickness.
const Moonfolk=(()=>{
 const frost='#eaffff',pearl='#fff1ce',ember='#fb8047',rose='#ee779d'
 function mirror(draw){for(const i of [-1,1])withAt(0,0,i,0,draw,1)}
 function crescent(x,y,s,col=gold){
  withAt(x,y,s,-.5,()=>p('M0 -10 A10 10 0 1 0 10 4 Q-3 6 0 -10Z',col,ink,2))
 }
 function tails(n,g,time){
  const fur=g?'#6588fa':'#e95843'
  for(let i=0;i<n;i++){
   const side=n===1?0:n===2?(i?1:-1):i-1
   const wave=sin(time*4+side*.86)
   withAt(0,-17,1,side*.53+wave*.06,()=>{
    sprite('brush'+g,0,0,40,91,86,()=>{
     p('M-1 0 C-15 -13 -23 -36 -11 -60 Q-3 -72 -6 -82 Q20 -63 15 -35 Q13 -19 -1 0Z',grad(-76,-3,pearl,g?'#66eaff':'#ffbc40',fur),ink,3)
     p('M-13 -53 Q-4 -69 -6 -80 Q10 -68 14 -49 L6 -54 2 -46 -3 -57 -9 -50Z',g?frost:pearl)
     p('M-12 -45 Q-18 -36 -8 -21',null,g?cyan:'#ffd464',2.7)
     jewel(0,-40,.68,g?cyan:'#ffb54b')
    })
    star(-5,-75,4,light)
   },1+wave*.026)
  }
 }
 function fox(g,boss){
  const fur=g?'#689def':ember,trim=g?cyan:gold,white=g?frost:pearl
  if(!boss){
   p('M-8 -9 Q-45 0 -43 -35 Q-28 -32 -14 -18Z',fur,ink,2.6)
   p('M-41 -33 L-29 -29 -34 -26 -29 -23 -38 -20Z',white)
  }
  mirror(()=>{
   p('M7 -41 L25 -62 Q30 -55 25 -31Z',fur,ink,3)
   p('M12 -42 L24 -55 22 -37Z','#803959')
   p('M16 -43 L22 -48 22 -42Z',rose)
  })
  p('M-21 -37 Q-14 -51 1 -49 Q20 -50 23 -35 L31 -28 25 -27 29 -21 Q15 -12 0 -13 Q-17 -12 -29 -21 L-24 -27 -31 -28Z',grad(-49,-16,g?'#8af9f1':'#ffc35d',fur),ink,3)
  mirror(()=>{
   p('M0 -25 Q13 -34 27 -29 L21 -26 26 -23 Q13 -15 0 -15Z',white)
   if(boss)p('M14 -32 L23 -37 21 -32 25 -31 15 -27Z',g?'#5845bf':'#aa3156')
  })
  withAt(-3,0,1,0,()=>eyes(-30,10,g,!g))
  p('M-3 -24 Q0 -26 3 -24 L0 -21Z',ink,ink,1)
  p('M-5 -20 Q-2 -18 0 -21 Q2 -18 5 -20',null,ink,1.4)
  if(boss){
   p('M-16 -46 L-18 -57 -7 -52 0 -61 8 -52 18 -57 15 -46 0 -41Z',trim,ink,2.5)
   jewel(0,-49,.86,g?'#6f48bd':'#fa4860')
   mirror(()=>{el(20,-18,3,5,trim,ink,1.6);dot(20,-12,2.3,white,ink,1)})
  }else crescent(0,-42,.61,trim)
 }
 function body(k,g,boss){
  const trim=g?cyan:gold,white=g?frost:pearl
  switch(k){
   case 8:fox(g,boss);return
   case 9:
    mirror(()=>{
     withAt(10,-42,1,.33,()=>{
      el(0,-10,7.5,23,white,ink,3)
      el(0,-10,3.6,16,g?'#8fcdfa':'#ffb0b7')
     })
     dot(18,-14,7,white,ink,2)
    })
    el(0,-30,23,18,white,ink,3)
    eyes(-31,8,g)
    p('M-3 -24 Q0 -21 3 -24',null,ink,1.6)
    box(-2,-23,5,4,1,'white',ink,1)
    p('M-22 -39 Q-14 -47 2 -43 L21 -45 23 -37 Q0 -40 -22 -36Z',g?'#5a7bcc':'#df4d73',ink,2)
    flower(-14,-43,4.7,g?cyan:'#ff9895');return
   case 10:
    mirror(()=>{
     p('M6 -28 Q21 -49 26 -39 L20 -15Z',g?'#6358c4':'#773783',ink,3)
     p('M12 -28 L22 -37 18 -24Z',rose)
    })
    el(0,-18,22,17,g?'#898bf5':'#b467d7',ink,3)
    p('M-10 -14 Q0 -18 10 -14 Q5 -6 0 -8 Q-6 -6 -10 -14',ink)
    mirror(()=>p('M3 -14 L8 -14 6 -8Z',white))
    withAt(-3,0,1,0,()=>eyes(-20,10,g,!g))
    crescent(0,-30,.49,trim);return
   case 11:
    p('M-6 -8 Q-32 -1 -40 -30 L-32 -27 -34 -37 Q-15 -32 -6 -8',g?'#70bfff':'#818ead',ink,3)
    p('M-22 -18 L-32 -20 -24 -37 -23 -58 -9 -47 2 -56 4 -50 12 -53 11 -47 27 -56 25 -35 32 -24 25 -25 28 -17 13 -15 8 -9 -12 -10Z',g?'#558eec':'#717e98',ink,3)
    mirror(()=>{
     p('M12 -23 L25 -30 22 -24 26 -21 7 -13Z',white)
     p('M13 -42 L21 -50 21 -40Z','#4a3862')
    })
    el(3,-21,11,8,white,ink,1.7);el(5,-25,4,3,ink)
    eyes(-32,10,g,true)
    p('M-3 -47 L2 -36 8 -46Z',white);return
   case 12:
    mirror(()=>p('M10 -33 L31 -46 Q30 -26 17 -24Z',rose,ink,3))
    p('M-28 -23 Q-28 -45 -14 -46 L-19 -56 -5 -52 -2 -61 10 -52 19 -55 16 -47 Q29 -42 28 -26 Q29 -9 1 -10 Q-26 -8 -28 -23Z',g?'#6296c9':'#ae6354',ink,3)
    eyes(-33,12,g,true)
    mirror(()=>p('M12 -16 Q26 -16 28 -28 Q34 -8 14 -10Z',white,ink,2.4))
    box(-10,-27,26,16,7,g?'#93ffff':'#ffa69f',ink,2.5)
    for(const x of [-2,8])el(x,-19,2,3,ink)
    box(-8,-48,18,7,3,trim,ink,2);return
   case 13:
    mirror(()=>{
     for(const [edge,w] of [[ink,7],[trim,3.2]]){
      p('M12 -40 L26 -55 21 -70 M24 -62 L32 -69 M23 -52 L37 -54 40 -61',null,edge,w)
     }
     p('M9 -35 Q18 -52 33 -41 Q22 -30 9 -35Z',white,ink,2.5)
    })
    el(0,-30,18,21,g?'#80cff1':'#e59b59',ink,3)
    el(2,-19,11,8,white);eyes(-31,8,g)
    el(3,-24,3,2,ink);jewel(1,-44,.67,trim)
    mirror(()=>dot(13,-38,1.8,white));return
   case 14:
    p('M-7 -11 C-40 5 -47 -22 -33 -30 C-22 -36 -14 -26 -21 -18',null,ink,12)
    p('M-7 -11 C-40 5 -47 -22 -33 -30 C-22 -36 -14 -26 -21 -18',null,g?'#59cdde':'#ffa947',7)
    p('M-21 -29 L-22 -52 -8 -43 Q0 -46 9 -43 L23 -52 22 -28 Q26 -10 0 -12 Q-25 -10 -21 -29',g?'#88e4f2':'#ffc25f',ink,3)
    for(let i=-1;i<=1;i++)p('M'+(i*7-3)+' -43 l3 8 3 -8Z','#87484e')
    el(3,-21,11,6,white)
    eyes(-29,9,g)
    mirror(()=>p('M17 -24 L31 -27 M17 -21 L28 -18',null,ink,1.7))
    p('M-1 -22 Q1 -20 3 -23 Q5 -20 7 -22',null,ink,1.5);return
   case 15:
    p('M-5 -9 Q-45 0 -44 -34 Q-46 -59 -25 -60 C-4 -63 1 -38 -17 -35 C-25 -33 -31 -42 -23 -46 Q-34 -39 -12 -26Z',grad(-58,-12,white,g?'#61b9ff':'#f0984c'),ink,3)
    p('M-35 -38 Q-40 -52 -26 -53',null,white,3)
    mirror(()=>dot(14,-44,8,g?'#71a9ed':'#c86845',ink,2.5))
    el(0,-29,21,19,g?'#81cbef':'#f49955',ink,3)
    mirror(()=>el(13,-21,10,8,white,ink,2))
    box(0,-24,6,7,2,white,ink,1.5);el(2,-25,4,3,ink)
    eyes(-32,9,g);crescent(2,-42,.5,trim);return
  }
 }
 function pose(k,phase,attack,draw){
  const spring=k===9||k===15,tilt=k===12?-.2:.13
  const y=spring?-abs(phase)*3:0
  withAt(attack*4,y,1+.08*attack,tilt*attack,draw,1-.11*attack)
 }
 return {body,tails,pose,crescent}
})()
