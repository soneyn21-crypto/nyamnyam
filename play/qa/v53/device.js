// Opt-in only. Keep frame intervals in this tab. Never collect profile data.
(()=>{
 let last=0,mode='',frames=[],peak=0,slow=0,total=0
 const reports=[]
 function flush(){
  if(frames.length&&total>=1000){
   frames.sort((a,b)=>a-b)
   const result={mode,screen:innerWidth+'×'+innerHeight,dpr:devicePixelRatio,
    seconds:+(total/1000).toFixed(2),fps:+(frames.length*1000/total).toFixed(1),
    p99ms:+frames[Math.ceil(frames.length*.99)-1].toFixed(1),over50ms:slow,peak}
   reports.push(result)
   if(reports.length>60)reports.shift()
   console.info('[play] 프레임 측정',result)
   try{sessionStorage.setItem('play.qa53.frames',JSON.stringify(reports))}catch{}
  }
  frames=[];total=peak=slow=last=0
 }
 function sample(kind,now,n){
  if(!kind&&mode==='레이드')return
  if(kind!==mode){flush();mode=kind}
  if(!kind||document.hidden)return
  if(last&&now>last){
   const dt=now-last
   frames.push(dt);total+=dt
   if(dt>50)slow++
  }
  last=now;peak=Math.max(peak,n)
  if(total>=10000){flush();last=now}
 }
 for(const event of ['pagehide','resize','visibilitychange'])addEventListener(event,flush)
 window.perf53={sample,flush,reports}
})()
