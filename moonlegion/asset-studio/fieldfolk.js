// Each pose is grounded at y=0. A shared line weight keeps the smaller
// portraits legible. Body colour stays with the species when it joins.
const Fieldfolk=(()=>{
 const bark='#965338',amber='#f6a13b',leaf='#79bf42',pine='#24835a',bone='#fff3cd',navy='#40446a',iron='#687b98',
  fire='#ed5941',rose='#f5879c',ice='#9ddeff',blue='#428bc9',aqua='#29ada5',coal='#332c49',lilac='#7960ba',sand='#e6b869'
 const shape=(d,f,w=2.7)=>p(d,f,ink,w),line=(d,f=ink,w=2.3)=>p(d,null,f,w)
 const oval=(x,y,w,h,f)=>el(x,y,w,h,f,ink,2.7)
 const pair=fn=>{for(let i of [-1,1])withAt(0,0,i,0,fn,1)}
 const tube=(d,f,w)=>{line(d,ink,w+5);line(d,f,w)}
 const eye=(x,y,col=ink,r=3)=>{dot(x,y,r,col);dot(x-.7,y-1,r*.3,'white')}
 const gaze=(x,y,r=8)=>{eye(x-r,y);eye(x+r,y)}
 const horn=(d)=>shape(d,bone,2.2)
 const legs=(x,y,a,f)=>{for(const n of [-1,1])box(x+n*a-6,y,13,-y,5,f,ink,2.5)}
 const wing=(color,inner)=>{
  shape('M9 -23 Q15 -61 45 -60 L39 -51 52 -50 Q40 -37 48 -22 Q34 -28 31 -15 Q22 -23 13 -13Z',color)
  shape('M14 -22 Q23 -49 41 -47 Q34 -40 40 -30 Q32 -31 29 -23 L22 -28Z',inner,2)
  line('M28 -24 Q26 -39 35 -45')
 }
 const hornHead=(x,y,z,f,hornColor=bone)=>withAt(x,y,z,0,()=>{
  pair(()=>shape('M6 -10 L21 -21 16 -5 24 -5 15 3Z',hornColor))
  oval(0,0,17,13,f)
  shape('M-14 -6 L-3 -2 Q-8 7 -14 -6 M14 -6 L3 -2 Q8 7 14 -6',gold,1.9)
  oval(1,8,13,6,f);dot(-3,7,1.6,ink);dot(6,7,1.6,ink)
 })
 function tree(){
  shape('M-19 -38 Q-14 -18 -32 -3 L-17 -5 -12 0 0 -6 9 -1 19 -5 29 -3 Q15 -17 18 -41Z',bark)
  line('M-13 -18 L-18 -9 M-4 -16 L-7 -8 M10 -15 L15 -9','#5c3433',3)
  pair(()=>{
   shape('M19 -34 L34 -41 43 -32 38 -20 44 -8 40 -4 34 -12 32 -3 26 -6 23 -18 25 -24 17 -23Z','#b36e40')
   shape('M19 -31 Q16 -44 30 -43 Q43 -47 44 -31 L36 -34 32 -29 28 -34Z',pine)
   line('M30 -24 L33 -17','#713c30',3)
  })
  shape('M-23 -40 L-35 -47 -39 -61 -32 -60 -28 -52 -20 -51 -18 -65 -11 -59 -12 -44 15 -45 29 -54 28 -67 36 -65 37 -57 45 -62 44 -54 19 -35Z',bark)
  shape('M-26 -39 Q-6 -49 20 -39 L19 -21 12 -15 8 -19 1 -12 -4 -17 -12 -14 -20 -21Z','#b96f3e')
  shape('M-17 -30 L-3 -27 Q-12 -14 -17 -30 M16 -30 L4 -27 Q12 -14 16 -30',gold,2)
  shape('M-32 -39 Q-33 -54 -22 -53 Q-21 -65 -10 -63 Q0 -76 13 -63 Q29 -62 28 -48 L35 -44 Q26 -34 9 -39 L2 -34 -9 -39 Q-21 -34 -32 -39Z',grad(-65,-37,'#bfe84c',leaf,pine))
  line('M-19 -51 Q-18 -60 -8 -58 L-3 -62','#e7fc8f',3)
  dot(15,-47,4,fire,ink,1.6);dot(20,-53,3,amber)
 }
 function stag(){
  shape('M-19 -17 Q-41 -20 -33 -34 L-15 -26Z',bone)
  legs(-5,-19,15,bark)
  oval(-6,-21,23,13,'#ca7640');dot(-18,-24,3,bone);dot(-11,-21,2,bone)
  shape('M-3 -19 L3 -43 22 -38 22 -17 15 -12 12 -7 7 -14Z',bone)
  withAt(9,-37,1,0,()=>{
   pair(()=>{
    tube('M8 -7 L24 -18 25 -32 M24 -19 L34 -22 38 -28 M18 -14 L14 -23',sand,4)
    shape('M12 -5 Q32 -13 29 -8 Q22 4 12 1Z','#bf7447')
   })
   oval(0,0,16,15,'#de934b');oval(2,8,11,8,bone);gaze(1,-1,9);el(3,6,4,2.5,ink)
   shape('M-3 -10 L0 -14 3 -10 0 -5Z',bone,1.6)
  })
 }
 function beetle(){
  pair(()=>{for(let i=0;i<3;i++)tube('M14 '+(-30+10*i)+' l21 '+(-12+i*5)+' 6 '+(-6+i*8),iron,3)})
  oval(-5,-23,27,20,coal)
  shape('M-32 -18 C-38 -46 -11 -55 7 -41 L1 -18 Q-20 -9 -32 -18Z',grad(-48,-15,aqua,navy))
  line('M-29 -31 Q-23 -42 -12 -41',ice,3)
  oval(10,-19,21,15,navy)
  shape('M3 -24 Q23 -37 16 -64 L24 -57 32 -67 Q36 -32 14 -22Z',iron)
  line('M17 -34 Q24 -41 24 -50',ice)
  gaze(12,-16,10);dot(3,-16,2,gold);dot(23,-16,2,gold)
  pair(()=>shape('M12 -8 Q10 3 0 -2 L6 -11Z',iron))
 }
 function cat(){
  tube('M-19 -16 C-63 -32 -26 -76 -13 -51',fire,6)
  shape('M-20 -54 Q-9 -62 -4 -40 L-19 -44Z',coal)
  pair(()=>wing('#a84945','#fd8c59'))
  legs(0,-18,15,amber)
  shape('M-27 -41 L-24 -52 -12 -46 0 -55 12 -46 26 -53 27 -39 33 -32 26 -28 29 -16 18 -17 15 -7 7 -10 0 -3 -8 -11 -16 -7 -18 -16 -29 -14 -26 -26 -34 -32Z',bark)
  oval(0,-28,21,17,amber);oval(1,-21,13,9,bone)
  gaze(0,-30,10);line('M-15 -36 L-6 -33 M15 -36 L6 -33')
  el(0,-24,5,3,ink);horn('M-11 -21 L-6 -20 -9 -12Z M11 -21 L6 -20 9 -12Z')
 }
 function croc(){
  legs(-8,-14,18,pine)
  shape('M16 -10 Q-34 -4 -48 -32 L-33 -26 -29 -38 -20 -30 -13 -42 -3 -31 8 -35Z',pine)
  shape('M-16 -18 L-6 -33 Q-13 -49 1 -47 L9 -41 Q22 -49 26 -33 L41 -34 Q51 -34 46 -20 L40 -10 Q7 -1 -16 -18Z',leaf)
  shape('M-5 -21 L46 -25 Q45 -4 14 -7 Q1 -8 -5 -21Z','#763a47')
  horn('M0 -21 L6 -14 9 -22 16 -16 21 -23 29 -15 34 -24 39 -17 43 -24Z')
  eye(1,-36);eye(18,-36);dot(39,-30,2,ink)
  line('M-11 -16 Q5 -2 38 -11',bone,4)
 }
 function squid(){
  pair(()=>{
   tube('M12 -19 C46 0 48 -42 36 -34',rose,9)
   tube('M10 -18 Q24 1 34 -8',fire,9)
   tube('M5 -20 Q4 1 14 -5',rose,10)
   dot(34,-22,2,bone);dot(38,-27,2,bone)
  })
  oval(0,-36,24,23,grad(-59,-13,'#ffa487','#ee526f','#b73158'))
  el(-9,-50,6,3,'#ffd6bf');pair(()=>oval(10,-33,7,9,bone))
  gaze(0,-33,9);oval(0,-23,7,6,rose);dot(0,-23,3,ink)
 }
 function captain(){
  shape('M-24 -34 Q-29 -24 -36 -3 L-21 -9 -18 -1 -8 -9 8 -1 20 -7 29 -2 23 -32Z',navy)
  line('M-13 -24 L13 -7',amber,5)
  tube('M-33 -41 L-20 -7',bark,4)
  horn('M-34 -22 Q-54 -35 -37 -61 Q-37 -36 -27 -28Z')
  shape('M-17 -42 H18 V-23 L13 -22 11 -15 -11 -15 -14 -21 -18 -24Z',bone)
  pair(()=>{oval(9,-29,5,5,ink);dot(9,-29,2,cyan);line('M4 -19 V-15')})
  shape('M-27 -37 L-35 -51 -20 -50 Q-5 -72 16 -55 L30 -58 24 -41Z',navy)
  line('M-26 -42 L21 -46',gold,3);dot(-1,-52,4,bone)
  line('M12 -52 Q23 -70 34 -64 L21 -55',aqua,4)
  tube('M26 -25 Q39 -22 34 -12 Q28 -5 26 -14',iron,4)
 }
 function seaSnake(sandWorm){
  const f=sandWorm?'#d77d35':blue,t=sandWorm?gold:ice
  oval(-5,-10,35,10,f)
  if(sandWorm)shape('M-3 -18 Q-41 -62 12 -59 Q42 -58 38 -26 L24 -18Z',sand)
  else shape('M-12 -10 L-38 -18 -48 -35 -30 -30 -26 -43 -21 -25Z',aqua)
  tube('M-18 -9 C34 -2 -25 -49 13 -46',f,21)
  line('M-8 -8 C21 -6 -10 -35 7 -39',t,6)
  if(sandWorm){
   oval(16,-41,20,20,coal)
   for(let i=0;i<10;i++)withAt(16,-41,1,i*TAU/10,()=>horn('M-5 -19 L0 -9 5 -19 0 -25Z'))
   dot(16,-41,6,fire)
  }else{
   shape('M4 -45 L-16 -57 1 -56 7 -67 15 -55 26 -63 23 -51Z',aqua)
   shape('M-1 -44 L14 -55 24 -47 43 -45 41 -35 25 -29 6 -34Z',f)
   line('M21 -34 L40 -39',ice,3);eye(14,-44,bone)
  }
 }
 function rider(){
  shape('M-14 -25 Q-39 -37 -46 -29 L-34 -26 -40 -20 Q-22 -12 -13 -17Z',iron)
  legs(-3,-15,19,navy);oval(-4,-19,25,12,iron)
  shape('M1 -21 L-1 -43 18 -33 28 -42 32 -25 45 -20 36 -12 26 -13 17 -7 14 -12 3 -10Z',iron)
  shape('M8 -18 L24 -23 42 -19 35 -13 23 -14 15 -9Z',bone)
  eye(20,-25);dot(41,-20,3,ink)
  withAt(-11,-42,.9,0,()=>{
   shape('M-16 -5 L-34 -12 Q-32 1 -17 3 L-8 12 11 13 17 3 Q29 2 33 -12 L14 -6Z',leaf)
   shape('M-20 -3 Q-18 -24 0 -22 Q16 -21 19 -6Z',navy);gaze(0,3)
   tube('M-33 16 L-31 -18',bark,4);horn('M-39 -16 L-31 -32 -24 -15Z')
   dot(-32,10,5,leaf,ink,2)
  })
 }
 function dwarf(){
  legs(-5,-18,13,bark)
  oval(-6,-23,24,19,iron);oval(-6,-33,21,20,sand)
  shape('M-28 -30 L-20 -10 -15 -14 -5 -3 3 -13 11 -8 15 -33 2 -26 -5 -30 -14 -26Z',bark)
  shape('M-32 -38 Q-29 -63 -6 -61 Q15 -61 20 -38Z',navy)
  box(-33,-42,52,7,3,amber,ink,2)
  gaze(-5,-32,10);oval(-5,-27,7,5,'#ed9961')
  line('M-18 -19 L-15 -22 -7 -17 M-3 -18 L4 -22 7 -18 M-10 -13 L-5 -9 0 -13',amber,2)
  tube('M14 -6 L35 -56',bark,6)
  withAt(30,-46,1,.42,()=>{
   box(-17,-11,34,22,4,iron,ink,3)
   box(-6,-13,12,26,2,amber,ink,2)
  })
 }
 function golem(troll){
  const f=troll?'#b5d6df':iron,g=troll?'#5486b4':navy
  legs(0,-25,14,g)
  pair(()=>{
   shape('M17 -43 L31 -53 44 -42 40 -30 46 -17 39 -7 25 -10 21 -28Z',f)
   line('M29 -20 L43 -18 M32 -13 L33 -8',g,3)
   if(!troll)shape('M18 -40 L27 -59 34 -47 44 -50 40 -39Z',navy)
  })
  shape('M-26 -39 L0 -54 26 -39 18 -15 0 -10 -19 -15Z',g)
  shape('M-21 -41 L-16 -55 14 -55 23 -43 12 -24 -12 -24Z',f)
  if(troll){
   horn('M-17 -45 Q-33 -44 -27 -63 L-14 -51Z M17 -45 Q33 -45 27 -63 L14 -51Z')
   shape('M-22 -34 L-14 -17 -10 -22 -2 -11 4 -20 10 -16 22 -35Z',bone)
   gaze(0,-40);el(0,-34,7,5,g)
  }else{
   shape('M-16 -42 L15 -42 10 -32 -10 -32Z',coal)
   line('M-10 -38 H8',amber,3);line('M-9 -22 L0 -17 9 -22',fire,4)
  }
 }
 function mimic(){
  pair(()=>tube('M20 -19 Q34 -37 43 -21 L47 -10',sand,6))
  box(-27,-44,55,41,6,amber,ink,3)
  box(-24,-36,49,23,5,coal,ink,2)
  shape('M-24 -14 Q-11 -26 2 -18 Q14 -5 30 -11 Q25 4 7 -4 L-8 -12Z',rose)
  horn('M-22 -33 L-18 -19 -11 -32 -5 -25 2 -31 9 -24 15 -33 21 -20 24 -33Z')
  shape('M-30 -34 Q-34 -60 -6 -59 L14 -57 Q30 -56 31 -34Z',grad(-59,-34,bone,gold,amber))
  line('M-29 -38 H30');oval(0,-46,10,9,bone);dot(1,-46,5,coal)
 }
 function engine(tank){
  box(-33,-21,70,20,10,navy,ink,3)
  for(let i=-2;i<=2;i++)oval(i*13,-11,6,6,i%2?iron:sand)
  box(-32,-39,64,20,4,iron,ink,3);box(-29,-51,27,29,3,navy,ink,3)
  box(-23,-46,14,10,2,gold,ink,2)
  if(tank){
   tube('M4 -35 L41 -54',iron,11);tube('M37 -52 L46 -56',navy,15)
   oval(3,-35,15,14,navy);dot(3,-35,6,fire)
  }else{
   shape('M10 -35 L7 -54 2 -55 2 -62 26 -62 26 -55 21 -53 18 -32Z',coal)
   box(-34,-56,34,7,2,fire,ink,2);oval(21,-30,14,14,bark);oval(21,-30,8,8,gold)
   shape('M26 -18 L37 -18 44 -5 33 -5Z',fire)
  }
 }
 function penguin(){
  pair(()=>{oval(10,-5,12,5,amber);shape('M18 -35 Q34 -30 39 -9 L17 -17Z',navy)})
  oval(0,-32,23,32,navy)
  oval(0,-23,17,18,grad(-41,-5,amber,bone,'#dff6fa'))
  pair(()=>line('M13 -38 Q23 -54 9 -58',gold,4))
  gaze(0,-47);shape('M-9 -41 L0 -45 10 -41 0 -36Z',amber)
 }
 function mammoth(){
  legs(0,-23,17,navy)
  pair(()=>oval(22,-30,17,21,iron))
  oval(0,-35,25,25,'#80748b')
  shape('M-27 -38 Q-27 -61 -14 -60 Q-4 -70 4 -62 Q26 -64 28 -39 L20 -45 13 -39 8 -45 -5 -39 -7 -45 -21 -39Z',ice)
  pair(()=>horn('M11 -23 Q33 -17 44 -39 Q39 -4 10 -12Z'))
  tube('M0 -29 Q-3 0 15 -10',iron,11)
  line('M-5 -24 H5 M-4 -18 H6',navy,2);gaze(0,-32,12)
 }
 function frost(){
  for(let i=0;i<6;i++)withAt(0,-33,1,i*PI/3,()=>{
   shape('M-4 -12 L-9 -24 -4 -21 0 -35 6 -21 11 -25 5 -9Z',ice,2)
   line('M0 -27 V-14',bone,2)
  })
  oval(0,-33,18,18,blue);gaze(0,-33);line('M-12 -40 L-4 -37 M12 -40 L4 -37')
 }
 function dino(){
  shape('M-1 -12 Q-37 -8 -49 -35 L-24 -25 -21 -34 -12 -28 -10 -42 2 -39 23 -25 9 -10Z',pine)
  legs(-5,-22,15,leaf)
  shape('M-20 -25 L-7 -47 Q1 -69 30 -56 L44 -45 44 -34 16 -33 32 -24 27 -19 6 -23 -5 -14Z',leaf)
  shape('M6 -34 L37 -34 31 -23 13 -25Z',fire)
  horn('M11 -34 L15 -27 20 -34 24 -27 28 -34 33 -27 37 -34Z')
  line('M11 -46 L22 -41',pine,4);eye(15,-42);dot(36,-42,2,ink)
  line('M-3 -26 L5 -16 11 -18',ink,4)
 }
 function drake(){
  legs(-2,-21,19,navy)
  shape('M-36 -21 L-48 -37 -29 -28 Q-20 -56 6 -45 L24 -33 19 -15 -22 -12Z',navy)
  for(let i=0;i<3;i++)shape('M'+(-32+i*11)+' '+(-26-i*3)+' l4 -18 9 -5 5 14 -6 16Z',iron)
  hornHead(20,-24,1,iron,sand)
 }
 function blackDragon(){
  shape('M-9 -28 Q-40 -13 -47 -42 Q-53 -7 -14 -8Z',navy)
  legs(-6,-20,17,coal);oval(-8,-23,23,13,navy)
  shape('M-5 -27 L-22 -38 -43 -41 -35 -46 -47 -56 -34 -55 -42 -67 Q-7 -58 0 -37Z',coal)
  shape('M-4 -31 L-26 -43 -20 -45 -34 -51 -22 -50 -28 -58 Q-6 -49 -4 -31Z','#9b475a',1.9)
  tube('M-3 -19 Q17 -17 13 -42',navy,16)
  line('M5 -14 Q20 -17 21 -36','#d67559',4)
  shape('M10 -31 L-4 -36 7 -40 -6 -49 9 -49 19 -56 27 -45 45 -41 42 -32 20 -28Z',navy)
  shape('M14 -48 L2 -65 23 -55 37 -61 29 -46Z',sand)
  shape('M11 -45 L24 -42 Q16 -33 11 -45Z',gold,2)
  horn('M28 -33 L35 -33 32 -26Z');dot(39,-37,2,ink)
 }
 function galaxy(){
  oval(0,-10,26,9,navy)
  for(const i of [-2,2,-1,1,0]){
   const x=i*19,y=i===0?-52:abs(i)===2?-20:-37
   tube('M0 -9 Q'+x+' -7 '+x+' '+y,i?navy:lilac,i?9:14)
   hornHead(x,y,i===0?1.13:abs(i)===2?.62:.79,i?lilac:navy,i?ice:gold)
  }
  shape('M0 -65 L5 -57 0 -51 -5 -57Z',cyan,1.6)
 }
 function dragon(frost){
  pair(()=>wing(frost?blue:coal,frost?ice:'#984161'))
  legs(0,-18,13,frost?blue:coal)
  tube('M-12 -11 Q-39 -4 -44 -19',frost?ice:navy,7)
  oval(0,-23,17,18,frost?blue:coal)
  shape('M-11 -26 L0 -37 11 -26 6 -10 0 -7 -8 -13Z',frost?ice:'#aa5470')
  hornHead(0,-43,1.15,frost?ice:navy,frost?bone:'#bb8e82')
 }
 function hydra(space){
  const f=space?lilac:pine,q=space?gold:leaf
  oval(0,-10,27,10,f)
  for(let i of [-1,1,0]){
   let x=i*30,y=i?-34:-52
   tube('M'+i*10+' -11 Q'+x+' -10 '+x+' '+y,f,13)
   hornHead(x,y,i?.8:1,f,q)
  }
 }
 function mantis(){
  pair(()=>{
   tube('M9 -20 L27 -25 36 -1',pine,5)
   tube('M7 -28 L28 -43',pine,6)
   shape('M24 -43 Q46 -48 43 -62 Q55 -31 28 -14 L31 -24 24 -23 29 -32 22 -30Z',leaf)
  })
  oval(0,-23,10,20,pine)
  line('M-8 -50 L-23 -67 M6 -50 L20 -68')
  shape('M-23 -55 Q0 -65 23 -55 L3 -29 -4 -29Z',leaf)
  pair(()=>{oval(14,-50,7,10,gold);eye(13,-49)})
 }
 function knight(){
  shape('M-14 -25 Q-30 -29 -44 -10 L-38 -11 -45 -3 -7 -6 13 -18Z','#86418c')
  legs(-4,-20,9,coal)
  box(-18,-40,31,29,5,navy,ink,3)
  pair(()=>shape('M12 -39 L27 -50 21 -24 12 -16Z',iron))
  shape('M-23 -41 Q-22 -59 -5 -61 L17 -51 16 -33 2 -18 -19 -26Z',navy)
  shape('M-19 -42 L15 -40 13 -32 -16 -34Z',coal);line('M-10 -39 L-6 -37 M8 -37 L11 -38',rose,2.6)
  shape('M-10 -58 L-29 -68 -21 -48 -6 -43Z',lilac)
  tube('M9 -10 L24 -28',bark,4)
  shape('M16 -26 L31 -56 44 -62 42 -44 26 -20Z',iron);line('M22 -26 L38 -53',ice,2)
  tube('M12 -30 L30 -17',sand,4)
 }
 function count(){
  pair(()=>shape('M12 -16 L9 -35 21 -50 45 -56 34 -33 46 -13 30 -15 25 -4 13 -9Z',coal))
  shape('M-12 -36 H12 L30 -2 -2 -11 -32 -2Z','#a23454')
  legs(0,-19,7,coal)
  shape('M-19 -40 L-31 -47 -22 -30 -5 -19 7 -19 22 -29 33 -47 18 -41Z',bone)
  shape('M-21 -32 Q-30 -65 3 -60 L23 -63 17 -57 25 -55 21 -33 9 -46 2 -39 -9 -46Z',navy)
  gaze(1,-33);horn('M-6 -27 L-2 -27 -4 -21Z M7 -27 L3 -27 5 -21Z')
  shape('M-6 -17 L0 -20 6 -17 0 -11Z',fire,2)
 }
 function demon(king){
  const f=king?coal:fire,t=king?lilac:gold
  legs(0,-17,12,navy)
  if(king)pair(()=>shape('M9 -12 L14 -42 46 -58 37 -43 50 -45 29 -12 44 -2Z',lilac))
  pair(()=>{
   shape('M12 -35 Q48 -33 35 -68 Q32 -51 15 -53Z',t)
   shape('M12 -25 L26 -35 36 -25 30 -18 32 -9 21 -5 18 -13Z',f)
  })
  oval(0,-24,19,17,f)
  shape('M-24 -42 L-15 -53 0 -48 15 -53 24 -42 18 -24 0 -14 -18 -24Z',f)
  shape('M-18 -41 L-3 -34 Q-14 -25 -18 -41 M18 -41 L3 -34 Q14 -25 18 -41',king?cyan:gold,2)
  if(king)shape('M0 -65 L9 -50 0 -38 -9 -50Z',ice)
  else horn('M-12 -28 L-9 -20 -6 -25Z M12 -28 L9 -20 6 -25Z')
 }
 function phoenix(){
  pair(()=>{
   shape('M0 -20 Q27 -9 35 -22 Q29 -6 15 -9 L20 -4 0 -9Z',amber)
   shape('M2 -32 Q32 -39 41 -67 L43 -47 51 -54 Q49 -39 39 -32 L47 -32 Q29 -18 9 -21Z',fire)
   shape('M10 -28 L36 -47 33 -37 40 -41 Q30 -29 10 -28Z',gold,1.6)
  })
  shape('M-10 -35 Q-15 -20 -1 -3 L8 -24 10 -45 19 -53 5 -57 10 -65 -5 -60 -17 -67Z',amber)
  shape('M-12 -36 L0 -29 11 -39 1 -13Z',bone,1.8)
  eye(4,-49);shape('M11 -49 L25 -45 11 -42Z',fire)
 }
 function horse(){
  legs(-4,-23,16,bone)
  shape('M-18 -25 Q-43 -41 -45 -12 L-35 -20 -37 -8 -14 -17Z',lilac)
  shape('M-24 -25 Q-22 -39 2 -33 Q6 -62 26 -55 L39 -34 Q33 -25 23 -34 L14 -15 -15 -12Z',bone)
  shape('M-3 -37 Q-1 -55 16 -57 L20 -65 24 -52 10 -49 12 -40 4 -43Z',lilac)
  horn('M20 -50 L38 -68 27 -46Z')
  eye(22,-44);dot(33,-36,2,ink)
  shape('M-2 -23 Q-25 -19 -43 -58 L-21 -49 -22 -59 Q0 -50 2 -32Z',ice)
  line('M-30 -46 L-10 -32 M-16 -48 L-7 -38',bone,3)
 }
 function planet(){
  withAt(0,-31,1,-.38,()=>{
   oval(0,0,48,12,sand)
   oval(0,0,27,27,grad(-26,26,rose,lilac,navy))
   shape('M-48 0 Q-36 10 6 6 Q47 6 48 0 Q47 19 -28 12 Q-47 11 -48 0Z',sand)
   line('M-18 -15 Q-10 -24 7 -22',bone,3);gaze(3,-5)
   oval(40,-13,6,6,ice)
  })
 }
 function whale(){
  shape('M-31 -23 L-49 -38 -33 -38 -26 -51 -19 -28 Q3 -53 30 -42 Q50 -32 40 -15 Q34 -1 3 -6 Q-18 -7 -31 -23Z',blue)
  shape('M-12 -15 Q10 -18 42 -19 Q41 -2 2 -6Z',bone,2)
  shape('M1 -21 Q-2 -3 -20 -5 L-8 -20Z',navy)
  eye(21,-25);line('M3 -45 Q-3 -66 -12 -62 M5 -47 Q9 -61 15 -58',ice,4)
  dot(2,-35,3,ice);dot(-6,-32,2,bone)
 }
 const poses={5:tree,13:stag,56:beetle,176:cat,33:croc,42:squid,168:captain,160:()=>seaSnake(false),
  151:rider,18:()=>golem(false),208:mimic,80:()=>engine(false),54:penguin,194:mammoth,140:()=>dragon(true),98:frost,
  200:()=>seaSnake(true),66:dwarf,71:()=>golem(true),240:dino,128:drake,216:()=>engine(true),91:()=>hydra(false),191:mantis,153:blackDragon,
  28:knight,224:count,118:()=>demon(false),232:()=>demon(true),78:phoenix,111:horse,127:planet,248:galaxy,249:whale}
 function draw(k,good,t,walk,atk){
  const pose=poses[k]
  if(!pose)return false
  const hover=[98,140,153,78,127,249].includes(k),bounce=abs(sin(walk))*3
  const lift=hover?4+sin(clock*3+k)*3:bounce
  withAt(atk*9,-lift,1-.055*atk,.14*atk+.032*sin(walk),()=>{
   sprite('habitat'+k,0,0,118,92,80,pose,1.85)
   if(good){
    shape('M-19 -13 Q-14 -8 -7 -10 L-12 -3 -21 -5Z',cyan,1.9)
    if(t)dot(-14,-8,2.5,gold)
   }
  },1+.05*atk)
  return true
 }
 return {draw}
})()
