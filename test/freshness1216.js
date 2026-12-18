// 12-16: 브라우저가 예전 판(최대 10분 캐시)을 보여 주는 문제 — 열 때·다시 볼 때 최신 표시와 비교해 다르면 한 번 새로 고침
(()=>{
 const mine=()=>document.getElementById('liveBuildMarker')?.textContent.trim();
 let busy=false;
 async function check(){
  if(busy||document.hidden)return;const d=document.body?.dataset||{};if((d.turn==='prep'||d.turn==='fight')&&!d.lobby)return;busy=true;
  try{
   const t=await (await fetch(new URL('index.html',document.baseURI).href+'?fresh='+Date.now(),{cache:'no-store'})).text();
   const m=t.match(/id="liveBuildMarker"[^>]*>([^<]*)</);
   const k='nyamnyam.play.freshReload';
   if(m&&mine()&&m[1].trim()!==mine()){
    if(sessionStorage.getItem(k)!==m[1].trim()){sessionStorage.setItem(k,m[1].trim());location.reload()}
   }
  }catch{}finally{busy=false}
 }
 setTimeout(check,1500);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
})();
