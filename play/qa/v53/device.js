// Opt-in only. No account identifiers, tokens, snapshots or remote telemetry.
(()=>{
 let last=0,mode='',frames=[],peak=0,slow=0,total=0,run
 const reports=[]
 try{
  const stamp=Number(sessionStorage.getItem('play.qa53.at'))
  if(performance.getEntriesByType('navigation')[0]?.type==='reload'&&Date.now()-stamp<3600000){
   reports.push(...JSON.parse(sessionStorage.getItem('play.qa53.frames')||'[]').slice(-60))
   run=JSON.parse(sessionStorage.getItem('play.qa53.raid')||'null')
  }else for(const k of ['frames','raid'])sessionStorage.removeItem('play.qa53.'+k)
 }catch{}
 function persist(){
  try{
   sessionStorage.setItem('play.qa53.at',Date.now())
   sessionStorage.setItem('play.qa53.frames',JSON.stringify(reports))
   if(run)sessionStorage.setItem('play.qa53.raid',JSON.stringify(run))
  }catch{}
 }
 function flush(){
  if(frames.length&&total>=250){
   frames.sort((a,b)=>a-b)
   reports.push({mode,screen:innerWidth+'×'+innerHeight,dpr:devicePixelRatio,
    seconds:+(total/1000).toFixed(3),fps:+(frames.length*1000/total).toFixed(1),
    p99ms:+frames[Math.ceil(frames.length*.99)-1].toFixed(1),over50ms:slow,peak,
    maxms:Math.round(frames.at(-1)),stalls:frames.filter(dt=>dt>100).length})
   if(reports.length>60)reports.shift()
   persist()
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
 function raid(event,n=0){
  if(event==='start'){
   flush()
   for(let i=reports.length-1;i>=0;i--)if(reports[i].mode==='레이드')reports.splice(i,1)
   run={team:n,guards:0,reconnects:0,hits:0,damage:0,finished:false,pending:false}
  }
  if(!run)return
  if(event==='guard')run.guards++
  if(event==='disconnect')run.reconnects++
  if(event==='pending')run.pending=true
  if(event==='hit'){
   run.pending=false
   if(n>0){run.hits++;run.damage+=n}
  }
  if(event==='finish'){flush();mode='';run.finished=true}
  persist()
 }
 function stats(boss){
  const rows=reports.filter(r=>(r.mode==='레이드')===boss)
  const seconds=rows.reduce((n,r)=>n+r.seconds,0)
  const label=boss?'레이드':'전투'
  if(!seconds)return label+'  ·  측정 기록 없음'
  const fps=rows.reduce((n,r)=>n+r.seconds*r.fps,0)/seconds
  const max=Math.max(...rows.map(r=>r.maxms))
  const count=rows.reduce((n,r)=>n+r.stalls,0)
  return label+' '+seconds.toFixed(1)+'초   '+fps.toFixed(1)+' FPS   최장 '+max+'ms   지연 '+count+'회'
 }
 async function show(){
  flush()
  const dialog=document.createElement('dialog')
  const root=dialog.appendChild(document.createElement('div')).attachShadow({mode:'open'})
  dialog.style.cssText='padding:0;border:1px solid #e6b86b;border-radius:14px;background:#10202d!important;border-image:none!important;color:#ffeecf;width:min(510px,92vw);max-height:94dvh;overflow:auto;margin:auto'
  root.innerHTML='<style>:host{display:block;background:#10202d!important;border-radius:9px;font:600 clamp(12px,2.5vw,16px)/1.6 system-ui,sans-serif;text-align:left;padding:10px 16px;color:#fff0d2;white-space:normal}strong{color:#ffcf76;font-size:1.12em}output{display:block;white-space:pre-line;font-variant-numeric:tabular-nums;margin:6px 0;padding:6px 0;border-block:1px solid #456071}small{display:block;color:#c2d7e6}button{float:right;background:#ffce71;color:#472a0c;border:0;font:inherit;border-radius:9px;padding:5px 16px}b{color:#8feee1}</style><button>닫기</button><strong>전투 측정 결과</strong><small></small><output></output><b>계정 저장 기록 대조 중…</b>'
  const summary=[stats(false),stats(true)]
  if(run)summary.push('서버 반영 '+run.hits+'회 · 피해 '+run.damage.toLocaleString('ko-KR')+(run.pending?' · 응답 대기':''),
   '출전 '+run.team+'명 · 방어 '+run.guards+'회 · 연결 중단 '+run.reconnects+'회')
  root.querySelector('small').textContent=innerWidth+'×'+innerHeight+' · 지연 기준 100ms 초과 · 최대 적 '+Math.max(0,...reports.filter(r=>r.mode!=='레이드').map(r=>r.peak))+'마리'
  root.querySelector('output').textContent=summary.join('\n')
  root.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);dialog.showModal()
  root.querySelector('b').textContent='계정 동기화 · '+await window.chefCloud.verify()
 }
 window.perf53={sample,flush,reports,raid,show}
})()
