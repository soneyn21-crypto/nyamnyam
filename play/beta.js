/* 베타 기간 재화 무제한 (2026-12-13 대표 지시: 베타는 재화 제한 없이, 출시 때 변경)
   출시 셸은 로드 전에 window.NYAM_RELEASE=true 를 설정한다. 시험 자동화는 localStorage 'nyamnyam.play.beta.limits'='on'으로 원래 규칙 확인. */
(()=>{
 'use strict';
 let limits=false;try{limits=localStorage.getItem('nyamnyam.play.beta.limits')==='on'}catch{}
 const BETA_UNLIMITED=window.NYAM_RELEASE!==true&&!limits;
 window.BETA_UNLIMITED=BETA_UNLIMITED;
 if(!BETA_UNLIMITED)return;
 const FULL=99999;
 function fill(){
  try{
   if(typeof collectionLab==='undefined'||!collectionLab?.state)return;
   const st=collectionLab.state;let changed=false;
   if((st.tokens|0)<FULL/2){st.tokens=FULL;changed=true}
   if((st.mileage|0)<FULL/2){st.mileage=FULL;changed=true}
   if(changed){st.rev++;collectionLab.setTrialGrowth?.(st.trialGrowth)}
  }catch{}
 }
 fill();setInterval(fill,800);
 addEventListener('pointerup',()=>setTimeout(fill,50),true);
})();
