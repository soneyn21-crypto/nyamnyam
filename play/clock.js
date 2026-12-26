// 게임 시각. 폰 날짜를 바꿔 보상을 되풀이하지 못하게 서버 시각을 쓰고, 날짜는 한국 시간으로 센다.
// 인터넷이 없으면 폰 시계를 쓰되, 한 번 지나간 시각보다 뒤로는 가지 않는다.
window.nyamClock=(()=>{
 const KEY='nyamnyam.play.clock.v1',BUILT=Date.UTC(2026,11,25),HOUR9=324e5
 let seen=0,base=0,mark=0,synced=false,settled=false
 try{seen=+localStorage.getItem(KEY)||0}catch{}
 const now=()=>{const t=synced?base+performance.now()-mark:Math.max(Date.now(),seen);return Math.floor(t)}
 const keep=()=>{try{localStorage.setItem(KEY,String(now()))}catch{}}
 let busy=false
 async function sync(){
  if(busy||!/^https?:$/.test(location.protocol)){settled=true;return}
  busy=true
  try{
   const from=performance.now(),stop=new AbortController(),timer=setTimeout(()=>stop.abort(),4000)
   const r=await fetch('manifest.webmanifest?clock='+Math.random().toString(36).slice(2),{method:'HEAD',cache:'no-store',signal:stop.signal})
   clearTimeout(timer)
   const t=Date.parse(r.headers.get('date')||'')
   if(t>BUILT){base=t+(performance.now()-from)/2;mark=performance.now();synced=true;keep()}
  }catch{}finally{busy=false;settled=true}
 }
 sync();setTimeout(()=>settled=true,4500)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)keep();else sync()})
 setInterval(()=>{keep();if(!synced&&navigator.onLine)sync()},60000)
 const day=(t=now())=>new Date(t+HOUR9).toISOString().slice(0,10)
 const week=(t=now())=>Math.floor(((t+HOUR9)/864e5+3)/7)
 return {now,day,week,sync,get settled(){return settled},get synced(){return synced},
  dayNumber:(t=now())=>+day(t).replaceAll('-',''),
  monday(t=now()){const d=new Date((week(t)*7-3)*864e5);return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()},
  nextWeek:(t=now())=>(week(t)*7+4)*864e5-HOUR9}
})()
