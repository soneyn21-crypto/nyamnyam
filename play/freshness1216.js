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
 // 1.2MB짜리 첫 페이지를 다시 받는 일이라, 로비가 다 뜬 뒤에 한다(예전에는 켜고 1.5초 뒤라 로딩과 겹쳤다).
 const soon=()=>setTimeout(check,2500);
 if(document.readyState==='complete')soon();else addEventListener('load',soon,{once:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
})();
