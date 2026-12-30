// Shared ink, glints and joints. Static faces live in the sprite cache.
// All poses pivot at the feet so a portrait can also walk and charge.
function royalBody(w,ally=false,step=0,hit=0,brace=0,rage=false){
 const {coat,fur,gem}=Lodge.lords[w],dark='#383050',glint=rage?'#ff7355':gem
 const edge=(path,color,width=2.6)=>p(path,color,ink,width)
 const oval=(x,y,a,b,col)=>el(x,y,a,b,col,ink,2.6)
 const both=fn=>{for(const d of [-1,1])withAt(0,0,d,0,()=>fn(d),1)}
 const eye=(x,y,size=1)=>{
  el(x,y,3.9*size,5.2*size,ink)
  dot(x-1.1*size,y-2.2*size,1.35*size,'#fffef4')
 }
 const time=quietMotion()?0:clock,fly=w===3||w===5||w===6
 const pulse=sin(time*3+w),flap=sin(time*6+w)
 const walk=sin(step)
 withAt(6*hit,-(fly?4+pulse*3:abs(walk)*3),1,.06*walk+.12*hit,()=>{
  if(w===7)for(let i=-3;i<=3;i++)withAt(-4,-12,.93,i*.44+.08*sin(i+time*3),()=>{
   edge('M0 0 Q-21 -40 1 -72 Q22 -36 0 0',i%2?'#ae8fd9':coat,2.5)
   p('M-8 -46 Q-6 -61 1 -69 Q7 -57 8 -41 L1 -48 -3 -39Z',i%2?'#ffcedd':gem)
  })
  if(fly)both(d=>withAt(16,-22,1,.2*flap-.46*brace+.17*hit,()=>{
   if(w===5){
    edge('M-3 2 Q7 -24 24 -36 L22 -27 Q35 -28 41 -22 Q31 -13 32 4 Q24 -3 19 6 Q9 -3 6 11Z',coat)
    p('M6 0 L23 -23 18 -3 14 -4Z M21 -4 L26 -23 35 -21 28 -4Z',fur)
   }else{
    edge('M-4 1 Q19 -10 36 -32 Q41 -22 31 -10 L39 -16 Q38 -6 30 -3 L34 0 Q22 11 1 8Z',w===3?fur:coat)
    p('M7 4 Q26 -8 32 -18 Q24 -4 18 -2 L29 -4 Q23 5 7 4',w===3?coat:gem)
   }
  }))
  if(w===1)withAt(-19,-22,1,.2*pulse-.35*hit,()=>{
   edge('M6 9 Q-18 5 -25 -17 Q-38 -16 -42 -32 Q-28 -34 -23 -26 Q-17 -42 -4 -38 Q-6 -22 -16 -19 Q-14 -10 4 -8Z',coat)
   p('M-36 -29 L-25 -21 -26 -26Z M-18 -22 L-10 -35 -16 -31Z',gem)
  })
  if(w===2)both(d=>withAt(28,-16+4*d*walk,1,.21*d*pulse-.48*brace,()=>{
   edge('M-8 -10 L6 -18 17 -12 19 4 7 12 -9 7Z',coat)
   edge('M-9 -10 L9 -18 17 -12 0 -4Z',fur,2)
   p('M2 -1 L14 -7 15 -3 3 3Z',gem)
  }))
  if(!fly&&w!==1&&w!==4)for(const d of [-1,1])oval(12*d,-4+walk*d*2.6,7,5,w===2?dark:fur)
  withAt(0,brace*4,1+.09*brace,0,()=>{
   sprite('royal:'+w,0,0,132,110,99,()=>{
    if(w===0){
     oval(0,-20,18,15,coat)
     both(()=>{
      edge('M9 -45 L18 -58 16 -77 23 -75 26 -63 39 -74 42 -68 31 -55 45 -58 45 -51 25 -46 17 -36Z','#985557')
      for(const [x,y] of [[19,-75],[42,-72],[45,-54]]){
       el(x,y,6,5,'#ff8b94',ink,2)
       el(x-4,y-4,5,5,'#ffb3b9',ink,1.6);dot(x,y,2,fur)
      }
      edge('M8 -38 Q19 -51 34 -46 Q32 -29 17 -29Z',gem)
     })
     oval(0,-33,23,21,coat)
     p('M-19 -28 Q-13 -44 -4 -35 Q1 -25 9 -36 Q17 -42 21 -26 Q13 -11 1 -13 Q-16 -13 -19 -28',fur)
     eye(-8,-29);eye(12,-29)
     el(2,-21,4,2.7,ink)
     p('M1 -48 L-3 -43 1 -36 6 -43Z',light)
    }else if(w===1){
     edge('M-31 -28 Q-30 -50 0 -52 Q32 -54 37 -22 Q32 -3 7 -4 Q-21 -3 -31 -28Z',coat)
     p('M-23 -18 Q-6 -10 34 -23 Q31 -6 7 -6 Q-13 -5 -23 -18',fur)
     p('M-7 -14 L-6 -8 M3 -15 L4 -7 M14 -16 L15 -9',null,coat,1.3)
     edge('M12 -45 L35 -74 24 -39Z',fur)
     p('M18 -51 L26 -47 M23 -57 L29 -54',null,coat,1.7)
     edge('M-14 -22 Q-44 -18 -40 -5 Q-25 0 -14 -13',gem)
     for(const [x,y] of [[-18,-37],[-10,-43],[-4,-39]])dot(x,y,3,gem)
     eye(10,-29,1.3);p('M21 -25 Q26 -22 30 -27',null,ink,1.8)
    }else if(w===2){
     edge('M-20 -4 L-25 -34 -17 -52 18 -53 29 -27 18 -4Z',coat)
     for(const i of [-1,0,1])withAt(i*13,-44,1,i*.41,()=>{
      edge('M-9 0 L-9 -20 0 -32 9 -20 9 1Z',gem)
      p('M-2 -5 L0 -27 6 -19 5 -6Z',light)
     })
     edge('M-26 -26 L-27 -46 3 -53 28 -45 27 -28 4 -18Z',fur)
     edge('M-17 -39 L4 -33 23 -39 22 -28 4 -23 -16 -29Z',dark,2)
     p('M-11 -34 L-2 -30 -10 -29Z M10 -30 L19 -34 18 -29Z',gem)
     p('M-12 -15 L4 -10 16 -16',null,ink,2)
    }else if(w===3||w===6){
     oval(0,-22,18,21,coat)
     edge(w===3?'M-26 -61 L-7 -53 9 -55 27 -65 23 -43 Q31 -18 1 -14 Q-29 -14 -23 -41Z':'M-23 -52 L-29 -62 -10 -57 -9 -71 4 -59 Q29 -56 24 -32 Q27 -15 -2 -15 Q-30 -19 -23 -52Z',coat)
     both(()=>{
      if(w===3){
       el(10,-35,12,14,fur)
       edge('M-1 -40 Q9 -56 25 -52 L15 -43Z',gem,1.9)
       eye(9,-34,1.35)
      }else{
       edge('M0 -34 Q18 -33 27 -51 L19 -26 5 -23Z',fur,2.1)
       eye(11,-31,.78)
      }
     })
     edge('M-5 -26 L0 -30 6 -26 1 -20Z','#ffb747',1.7)
     if(w===6){
      p('M0 -20 L10 -9 25 -13',null,ink,2.5)
      edge('M20 -13 H33 L36 -4 31 4 21 4 17 -5Z',gem,2.2)
      p('M18 -12 H35 M19 3 H35',null,ink,3.4)
      dot(27,-4,4,light)
     }
    }else if(w===4){
     oval(0,-11,33,10,coat);oval(-2,-18,23,10,fur)
     edge('M-9 -15 Q-47 -35 -26 -64 Q-7 -79 19 -65 Q48 -40 11 -14Z',fur)
     both(()=>{edge('M13 -54 L28 -54 33 -41 19 -28Z',gem,2.1);p('M18 -42 L31 -44',null,ink,2)})
     edge('M-11 -13 Q-7 -27 -18 -34 Q-23 -53 0 -55 Q23 -57 19 -38 Q12 -31 11 -12Z',coat)
     eye(-7,-39);eye(10,-39)
     p('M-10 -30 Q0 -26 12 -32 L9 -14 -8 -15Z',fur)
     dot(0,-62,8,'#ff9842',ink,2.3);star(0,-62,6,light)
    }else if(w===5){
     oval(0,-21,18,17,coat)
     both(()=>edge('M6 -41 L17 -68 20 -54 30 -61 24 -37Z',fur))
     edge('M-25 -25 L-30 -42 -20 -39 Q-18 -54 4 -50 Q21 -50 21 -33 L28 -29 Q36 -11 4 -11 Q-10 -12 -25 -25Z',coat)
     edge('M3 -28 Q19 -26 28 -29 Q37 -10 6 -11 L-3 -16Z',fur,2)
     edge('M-14 -41 L6 -34 Q-12 -19 -14 -41Z',gem)
     el(-6,-34,1.8,4,ink);dot(19,-23,2,ink)
     p('M-19 -29 L-10 -23 -22 -24 M10 -44 L18 -42 12 -39Z',fur)
    }else{
     oval(0,-19,16,15,coat)
     edge('M-22 -40 L-23 -63 -6 -51 9 -51 26 -63 23 -37 29 -23 18 -23 19 -18 Q0 -8 -20 -19 L-17 -23 -28 -24Z',fur)
     both(()=>{p('M8 -42 L21 -55 18 -43Z M3 -31 L20 -38 15 -27 8 -26Z',coat);eye(11,-32,.83)})
     star(0,-42,6,coat);el(1,-23,3,2,ink)
    }
   },2.2)
  },1-.1*brace)
  if(ally||rage){
   edge('M-14 -15 Q-31 -24 -40 -12 L-30 -13 -34 -5 Q-18 -4 -14 -15Z',ally?'#32b9c9':'#dd505a',2)
   jewel(-14,-14,.67,ally?cyan:gold)
  }
  if(brace>.08)star(0,-68-5*brace,3+7*brace,glint)
 })
}
