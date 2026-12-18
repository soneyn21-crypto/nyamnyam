// Distances are % of the sprite box, independent of simulation speed and damage.
window.strikeFrames53=function(key,stage,src,count,hit,aim=[1,0],sampled=false){
 const id=Number(key)
 if(Number(stage)===3||id>=76){
  // Drawn poses supply the whole movement. Mirror once toward the target.
  // Preserve simulation contact at hit/count, with a long load and fast release.
  const out=[],pivot=hit/count
  const edge=i=>i<=hit?pivot*(1-(1-i/hit)**1.35):pivot+(1-pivot)*((i-hit)/(count-hit))**.83
  if(sampled){
   const flip=(id===25||id===27?aim[0]>0:aim[0]<0)?'scaleX(-1)':'none'
   const face=sampled==="tile"?[0,0,0,flip==="none"?1:-1,1]:flip
   const ends=Array.from({length:count},(_,i)=>edge(i+1))
   return t=>{let i=0;while(i<count-1&&t>=ends[i])i++;return [i,face]}
  }
  for(let i=0;i<count;i++){
   const face={backgroundImage:'url('+src+')',backgroundSize:count*100+'% 100%',
    backgroundPosition:(100*i/(count-1))+'% 0%',transform:(id===25||id===27?aim[0]>0:aim[0]<0)?'scaleX(-1)':'none'}
   out.push({...face,offset:edge(i)},{...face,offset:edge(i+1)})
  }
  return out
 }
 // pull, lift, reach, drop, anticipation angle, follow-through angle
 const profile=
  [55,58,71,74,78,79,87,91].includes(id)?[3,-5,4,4,-18,14]:
  [56,68,70,89,92,94,97,99].includes(id)?[3,1,4,-2,-22,21]:
  [64,65,69,80,84,85,90,95,96,98].includes(id)?[2,2,4,-3,-9,7]:
  [62,66,72,76,82,86,93,100].includes(id)?[4,-4,5,1,-14,12]:
  [53,59,61,73,83].includes(id)?[4,2,7,0,-10,10]:
  [3,2,5,-1,-17,16]
 const [pull,lift,reach,drop,back,swing]=profile
 const [dx,dy]=aim,dir=dx<0?-1:1
 const gain=3*(.9+.05*(Number(stage)-1))
 const neutral=[0,0,0,1,1]
 const marks=[
  [0,neutral],
  [hit*.62,[-pull,lift,back,1.08,.88]],
  [hit*.82,[-pull*.8,lift*.8,back*.85,.96,1.05]],
  [hit,[reach,drop,swing,1.12,.96]],
  [hit+.32,[reach*.88,drop*.9,swing*.9,1.07,.98]],
  [hit+(count-hit)*.62,[-1,1,-swing*.22,.98,1.04]],
  [count,neutral]
 ]
 function pose(t){
  const i=Math.max(1,marks.findIndex(([at])=>at>=t))
  const [start,a]=marks[i-1],[end,b]=marks[i]
  const [push,lobe,r,sx,sy]=a.map((v,j)=>v+(b[j]-v)*(t-start)/(end-start))
  const y=Math.max(-18,Math.min(18,gain*(dy*push+lobe)))
  if(sampled==='tile')return [dx*push*gain,y,dir*r,dir*sx,sy]
  return 'translate('+dx*push*gain+'%,'+y+'%) rotate('+dir*r+'deg) scale('+dir*sx+','+sy+')'
 }
 // Duplicate the boundary to step the atlas and interpolate the stance independently.
 if(sampled)return t=>[Math.min(count-1,Math.floor(t*count)),pose(t*count)]
 const frames=[]
 for(let i=0;i<count;i++){
  const face={backgroundImage:'url('+src+')',backgroundSize:count*100+'% 100%',backgroundPosition:(100*i/(count-1))+'% 0%'}
  const times=[i,...marks.map(m=>m[0]).filter(t=>t>i&&t<i+1),i+1]
  for(const t of times)frames.push({...face,offset:t/count,transform:pose(t)})
 }
 return frames
}
