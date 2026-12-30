// Art shared by the live knight, forge and studio. No simulation, save or input writes.
const Regalia=(()=>{
 const tones=[
  [gold,'#fff6a8','#e67437'],[cyan,'#e5ffff','#397cee'],['#ff516f','#ffcc86','#98285c'],
  ['#73afff','#cbf7ff','#423dab'],['#48efb9','#d0ffbc','#186b91'],['#ff6a2f','#ffeb77','#b6215d'],
  ['#65f9fc','#ffe389','#2e85dd'],['#ff92bb','#fff3a9','#be4e92'],['#d7a3ff','#79ffff','#7744e5']
 ]
 tones.push(['#56f2c3','#fffad1','#147279'],['#ffa447','#fff198','#b34655'],['#e7a4ff','#fff5ff','#7729bf'])
 function relicWeapon(t,id,r){
  const [co,hi,lo]=tones[id]
  const pole=id!==11
  withAt(0,0,1+.04*(r-1)+t*.039,0,()=>{
   glow(0,-48,31+r*3,co+(r>2?'a2':'54'))
   box(-4,pole?-63:-10,8,pole?88:24,3,'#834857',ink,2.7)
   for(let i=0;i<(pole?6:2);i++)box(-5,-13-i*8,10,3,1,i%2?co:gold,ink,1.2)
   if(id===9){
    p('M0 -109 L14 -72 6 -64 0 -53 -6 -64 -14 -72Z',hi,ink,3)
    p('M0 -103 L9 -73 0 -60Z',co);p('M0 -91 L-6 -71 0 -66Z',lo)
    p('M-4 -59 Q-32 -57 -39 -36 L-24 -42 -19 -36 -5 -50Z',co,ink,2)
    p('M-16 -70 L0 -62 16 -70 9 -57 0 -52 -10 -58Z',gold,ink,2)
   }else if(id===10){
    box(-30,-83,60,37,7,'#50405e',ink,4)
    for(let i of [-1,1])withAt(0,0,i,0,()=>{
     p('M15 -83 L24 -91 36 -84 36 -46 22 -39 15 -48Z',gold,ink,3)
     p('M22 -84 L31 -80 31 -52 22 -47Z',lo)
     p('M20 -73 L34 -71 34 -60 20 -59Z',hi)
    },1)
    p('M0 -85 L16 -64 0 -44 -16 -64Z',co,ink,3);star(0,-64,13,hi)
   }else{
    p('M-5 -6 Q-19 -32 19 -61 Q7 -36 16 -17 L5 -5Z',hi,ink,3)
    p('M-5 -14 Q-9 -34 12 -50 L3 -22Z',co)
    p('M-17 -13 L-4 -9 17 -20 11 -7 0 -3 -12 -4Z',gold,ink,2.5)
   }
   jewel(0,id===9?-62:id===10?-64:-9,1.08,co)
   if(r>=3)for(let i of [-1,1])withAt(0,pole?-50:-17,i,0,()=>p('M0 0 L21 -13 15 1 5 6Z',co,ink,2),1)
   if(r===5)for(let i of [-1,1])star(19*i,id===9?-82:-44,9,hi)
  })
 }
 function weapon(t,id,r){
  if(id>=9)return relicWeapon(t,id,r)
  const [main,hi,lo]=tones[id],l=(id?51+6*t+r:47+t*7)
  const length=1+.057*(r-1)
  withAt(0,0,1,0,()=>{
   if(r>1){
    glow(0,-l*.64,l*.78,main+(r>3?'ba':'70'))
    if(r>=4)for(let side of [-1,1])withAt(0,-10,side,0,()=>{
     const a=5+sin(clock*5)*1.8
     p('M11 -10 L'+(12+a)+' -25 L10 -'+(l-8)+' L11 -26Z',hi,lo,1.4)
    },1)
   }
   baseBlade(t,id,r)
   if(r===1)return
   p('M0 -13 L-3 -27 0 -'+(l-5)+' 3 -27Z',main)
   star(0,-l+12,6,light)
   if(r>=3){
    for(let s of [-1,1])withAt(0,-7,s,0,()=>{
     if(id===0){
      p('M3 -1 L8 -14 10 -9 21 -18 18 -8 21 -10 Q18 1 5 1Z',gold,ink,2)
      p('M8 -2 L17 -13 14 -6Z',light)
     }else if(id===1){
      p('M4 0 L9 -22 12 -10 21 -16 15 -3Z',cyan,ink,2)
      p('M10 -5 L10 -16 12 -9 17 -12Z',light)
     }else{
      p('M4 0 Q21 -4 18 -24 Q28 -8 15 -2 L18 3Z',main,ink,2)
      p('M11 -3 Q19 -6 20 -14',null,hi,2)
     }
    },1)
    jewel(0,-9,1.17,main)
   }
   if(r===5){
    withAt(0,-l+2,1,0,()=>{
     p('M0 -12 L6 1 0 13 -6 1Z',main,ink,1.9)
     p('M0 -9 L1 0 0 8 -4 1Z',light)
     star(-4,0,7+2*sin(clock*5),'white')
    })
    for(let side of [-1,1])jewel(19*side,-31+4*sin(clock*6+side),.58,main)
   }
  },length)
 }
 function mantle(id,r){
  const [main,hi,lo]=tones[id]
  const size=.72+.094*r
  withAt(-9,-24,size,0,()=>{
   glow(-29,-5,42,main+(r<4?'55':'99'))
   for(let j=0;j<(r>=4?3:r>=2?2:1);j++){
    withAt(0,0,1,j*.32-.18,()=>{
     const fill=grad(-23,12,hi,main,lo)
     if(id===3){
      p('M0 -6 Q-29 0 -57 -13 L-46 8 -35 14 -38 10 Q-14 19 0 6Z',fill,ink,2.6)
      p('M-51 -8 L-43 5 -34 8 -39 -3Z',lo,hi,1.8)
     }else if(id===4){
      p('M-1 -7 Q-33 0 -58 -21 Q-59 -6 -49 -2 L-55 -3 Q-52 13 -31 10 L-36 15 Q-14 17 1 5Z',fill,ink,2.6)
      p('M-52 -13 Q-42 -1 -20 2 Q-42 3 -52 -13',hi)
      el(-43,4,5,3,lo,hi,1.6)
     }else{
      p('M0 -7 Q-21 4 -37 -15 L-35 -6 Q-48 -10 -53 -26 Q-64 -4 -47 6 L-53 7 Q-28 22 0 7Z',fill,ink,2.6)
      p('M-50 -12 Q-46 3 -28 -2 L-30 2 -12 6 Q-45 11 -50 -12',hi)
     }
     if(r===5){star(-57,-16+3*sin(clock*6+j),7,hi);star(-65,-8,4,light)}
    })
   }
   if(r>=3){
    p('M-7 -9 Q-24 2 -51 -3 Q-27 13 -7 6Z',lo,gold,2.2)
    jewel(-34,2,1.02,main)
   }
  })
 }
 function plate(id,r){
  const [main,hi,lo]=tones[id]
  for(let side of [-1,1])withAt(20*side,-23,side*(.78+.10*r),0,()=>{
   p('M-7 -2 L5 -10 14 -4 10 6 4 9 -7 4Z',grad(-10,8,hi,main,lo),ink,2.6)
   if(r>=2)p('M-5 2 L5 5 12 -1',null,gold,2.4)
   if(r>=4)p('M5 1 L9 -10 16 -14 13 -3Z',hi,ink,1.6)
  },1)
  p('M-14 -21 L-11 -10 2 -5 14 -11 17 -20Z',lo,r>=3?gold:ink,2)
  if(r>=3)jewel(1,-13,.82,main)
 }
 function aura(id,r){
  if(!(id>=6))return
  const [main,hi,lo]=tones[id],d=43+4*r
  withAt(0,-50,1,0,()=>{
   glow(0,0,d+19,main+'ac')
   if(r>=2){
    dot(0,0,d,null,lo+'c0',4)
    dot(0,0,d,null,hi,1.8)
   }
   if(r>=4)dot(0,0,d-6,null,main,2)
   const n=r===5?12:r>=3?8:4
   for(let j=0;j<n;j++)withAt(0,0,1,TAU*j/n-PI*.25+.095*sin(clock*1.7),()=>{
    if(j!==0&&j!==n*3/4){
     if(r>=3)star(d,0,6,hi)
     return
    }
    withAt(d,0,.66+.10*r,0,()=>{
     if(id===6){
      p('M-10 0 L0 -6 17 0 0 6Z',hi,ink,2)
      p('M-6 0 L0 -3 12 0Z',lo)
      dot(0,0,3,main,ink,1.6)
     }else if(id===7){
      p('M-4 -11 C15 -11 15 11 -4 11 Q9 1 -4 -11',hi,ink,2)
      star(-3,0,8,main)
     }else{
      p('M-12 0 Q0 -17 12 0 Q0 17 -12 0Z',main,ink,2)
      dot(0,0,6,lo);star(0,0,6,hi)
     }
    })
   })
   if(r===5)for(let j=0;j<4;j++)withAt(0,0,1,PI*.5*j+clock*.45,()=>{
    p('M61 -15 L69 0 61 15 65 0Z',hi)
    star(68,0,6,light)
   })
  })
 }
 // All afterimages in a dash share the same silhouette. Keep only the current loadout.
 let dashKey=''
 function trail(t,face){
  const key='trail:'+t+':'+legacy.equip.map(id=>id+'='+legacy.ranks[id]).join(',')
  if(key!==dashKey){
   cache.get(dashKey)?.close?.()
   cache.delete(dashKey)
   dashKey=key
  }
  withAt(0,0,face,0,()=>sprite(key,0,0,230,166,144,()=>hero(t,0,0,1),1),1)
 }
 return {weapon,mantle,plate,aura,tones,trail}
})()
