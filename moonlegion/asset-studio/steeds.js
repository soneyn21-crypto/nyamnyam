// Shared saddle anchor is below the shoulder. Near paws and muzzle move
// separately from the back and wing joints as the rider shifts their weight.
const Steed=(()=>{
 const palettes=[
  ['#ffeab5','#edaa62','#af5c47','#ad4937','#ff8b4e'],
  ['#adfff6','#4abbb8','#337ba4','#30436e','#90f2f2'],
  ['#c4c2ee','#666094','#3d365e','#ee5339','#ffcc51'],
  ['#f6d6ff','#a07bea','#56459a','#60cbed','#a5fff6']
 ]
 function body(id,walk,front=false){
  const [hi,mid,dark,mane,edge]=palettes[id],bounce=abs(sin(walk)),fly=id===3,swim=id===1
  const y=-28-6*bounce-(fly?8+3*sin(clock*4):0)
  const fur=grad(-32,17,hi,mid,dark)
  if(!front){
   el(0,1,55,13,'#19123754')
   withAt(-37,y-5,1,.15*sin(clock*4+walk),()=>{
    if(swim||fly){
     p('M4 -9 Q-40 12 -60 -11 Q-47 25 -3 11Z',mid,ink,3)
     if(fly)p('M-52 -5 L-72 -9 -61 -16 -66 -28 -44 -4Z',edge,ink,3)
    }else{
     p(id===0?'M6 0 Q-18 -36 -40 -4 Q-50 11 -61 12 Q-40 26 -21 10 L-26 19 Q-5 15 6 0Z':'M9 -3 Q-25 0 -45 -33 L-43 -19 -55 -28 Q-47 14 2 12Z',mane,ink,3.4)
     p('M-13 -4 Q-31 -7 -45 9 Q-29 6 -13 -4',edge)
    }
   })
   for(const side of [-1,1])for(const step of [-1,1]){
    const phase=side*step*sin(walk)
    withAt(side*26+step*6,y+7,1,(fly?.71:0)+phase*.57,()=>{
     const l=21-8*max(phase,0)+(fly?0:6*bounce)
     box(-7,-3,14,l,6,step===1?mid:dark,ink,3)
     box(-7,l-9,19,11,5,swim?hi:ink,ink,2)
    })
   }
   withAt(0,y,1,0,()=>{
    el(-2,0,48,21,fur,ink,3.5);el(2,6,30,11,hi)
    p('M-32 -18 Q-8 -31 24 -17 L20 3 0 14 -26 4Z','#644191',ink,3)
    p('M-28 -5 L-1 8 20 -6',null,gold,3)
    jewel(0,4,.95)
    if(fly)withAt(-20,-9,1,.35*sin(clock*7),()=>{
     p('M0 4 Q-14 -29 -69 -41 L-53 -17 -68 -21 -44 0 -51 2 Q-27 19 0 4',mid,ink,3)
     p('M-11 0 Q-24 -18 -57 -33 L-27 -4 -48 -10 Q-31 6 -11 0',edge)
    })
   })
  }else{
   withAt(43,y-14,1,.05*sin(walk),()=>{
    if(id!==1)p('M-8 15 Q-32 -3 -32 -26 L-22 -21 -27 -36 -5 -25 L4 6Z',mane,ink,3)
    for(const side of [-1,1])withAt(side*12,-16,side,0,()=>{
     if(swim)dot(1,-1,8,mid,ink,3)
     else if(fly)p('M-8 0 Q11 -3 11 -25 Q-10 -14 -8 0',gold,ink,3)
     else p('M-9 3 L3 -19 Q14 -10 8 4Z',mid,ink,3)
    },1)
    el(1,0,26,22,fur,ink,3.6)
    if(id===2)p('M-21 -13 L-33 2 -23 0 -28 9 -13 12Z',hi,ink,2)
    el(swim?9:15,9,swim?12:17,11,hi,ink,2)
    dot(swim?12:25,5,3,ink)
    el(0,-3,4.4,6.1,ink);dot(-1,-5,1.9,light)
    p('M-20 -12 Q2 -28 23 -12',null,ink,5)
    p('M-20 -12 Q2 -28 23 -12',null,gold,2)
    jewel(12,-16,.98,edge)
    if(fly)flame(-13,-22,.6,edge)
   })
  }
  return y-10
 }
 function draw(id,walk,facing,rider){
  let y
  withAt(0,0,facing,0,()=>{y=body(id,walk)},1)
  if(rider)withAt(-5*facing,y,1,0,rider)
  withAt(0,0,facing,0,()=>body(id,walk,true),1)
 }
 return {draw}
})()
