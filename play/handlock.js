// 2026-12-13 대표 확정: 족보는 쉬운 것부터, 스테이지를 깨면 하나씩 해금(구매 해금 없음). 1장 안에서 전부 열린다.
// 잠긴 족보가 손에 들어오면 그 패의 열린 족보 중 가장 높은 것으로 인정하고 "○○ · 1-N 클리어 시 해금"을 보여 준다.
(function(){
 if(typeof rankKey!=='function'||window.stdHands)return;
 // need = 이 족보를 여는 데 필요한 클리어 수(1-N을 깨면 N)
 const NEED={'3,2':1,straight:2,fourStep:2,pairStraight:2,flush:3,pairFlush:3,fullFlush:3,'4,1':4,'5':5,straightFlush:6,royal:7};
 const FALL={fullFlush:['3,2','3,1,1'],pairFlush:['2,1,1,1'],pairStraight:['2,1,1,1'],royal:['flush','straight','1,1,1,1,1'],straightFlush:['flush','straight','1,1,1,1,1'],flush:['1,1,1,1,1'],straight:['1,1,1,1,1'],fourStep:['1,1,1,1,1'],'5':['4,1','3,1,1'],'4,1':['3,1,1'],'3,2':['3,1,1']};
 const SEEN='nyamnyam.play.hands.seen.v1';
 const cleared=()=>{try{return Math.max(worldJourney.clearedCount()|0,window.nyamSys?.state?.camp?.prog?.[0]||0)}catch{return 99}};
 const active=()=>{try{if(navigator.webdriver&&!window.stdHandsInTest)return false;return mode==='solo'&&!tutorialActive}catch{return false}};
 const open=k=>!(k in NEED)||cleared()>=NEED[k];
 const lockLabel=k=>active()&&!open(k)?'1-'+NEED[k]+' 클리어 시 해금':'';
 const base=window.rankKey;
 const trueKey=h=>base(h);
 window.rankKey=function(hand){
  const k=base.apply(this,arguments);
  if(!active()||open(k))return k;
  for(const f of FALL[k]||[]){
   if(!open(f))continue;
   // 스트레이트 플러시·로열이 잠겨 있을 때 플러시/스트레이트로 내려가려면 그 패가 실제로 그 족보여야 한다
   if(f==='flush'&&new Set(hand.map(i=>INGREDIENT_SUIT[i])).size!==1)continue;
   if(f==='straight'&&new Set(hand.map(i=>INGREDIENT_STEP[i])).size!==5)continue;
   return f;
  }
  return duplicateRankKey(hand);
 };
 const st=document.createElement('style');st.textContent=`
.hlNote{position:absolute;left:50%;bottom:4px;translate:-50% 0;pointer-events:none;z-index:8;padding:4px 12px;border-radius:999px;background:rgba(24,30,26,.92);border:1.5px solid #ffd54a;color:#fff6dc;font:13px Kitchen,sans-serif;white-space:nowrap;pointer-events:none}
.hlNote b{color:#ffe27a;font-weight:400}
.ranktable tr.hlLocked td{opacity:.55}
.ranktable .hlLock{display:block;font:11px Kitchen,sans-serif;color:#a3541d;opacity:1}
#dialog .hlNew{margin:6px 0;padding:8px 10px;border-radius:12px;background:linear-gradient(90deg,#1f4d3a,#2f7a59,#1f4d3a);color:#fff6dc;text-align:center;font:clamp(15px,4.4dvh,20px) Kitchen,sans-serif;box-shadow:0 0 14px rgba(110,230,160,.5);white-space:nowrap}
#dialog .hlNew small{display:block;font-size:12px;color:#d9f5e4}`;document.head.append(st);
 let note=null;
 function ui(){
  let s=null;try{s=player}catch{}
  const k=active()&&s&&s.status==='live'&&s.hand?trueKey(s.hand):null;
  const host=document.getElementById('field');
  if(!k||open(k)||!host){if(note&&!note.hidden)note.hidden=true;return}
  if(!note||note.parentNode!==host){note=document.createElement('div');note.className='hlNote';host.style.position||(host.style.position='relative');host.append(note)}
  // Turn polling must not recreate the same lock label every 300 ms.
  const title=RANK[k][0].split(' · ')[0],detail=' · '+lockLabel(k);
  if(note.textContent!==title+detail){
   const bold=document.createElement('b');bold.textContent=title;note.replaceChildren(bold,detail);
  }
  if(note.hidden)note.hidden=false;
 }
 addEventListener('nyamturnui',ui);
 // 이겨서 새 족보가 열리면 결과 창에 알림
 const names=n=>Object.keys(NEED).filter(k=>NEED[k]===n&&!['fourStep','pairStraight','pairFlush','fullFlush'].includes(k)).map(k=>RANK[k][0].split(' · ')[0]);
 addEventListener('stdmatchend',e=>{
  if(e.detail?.status!=='won'||!active())return;
  let tries=0;const put=()=>{
   const c=cleared();let seen=0;try{seen=+localStorage.getItem(SEEN)||0}catch{}
   const dlg=document.getElementById('dialog');
   if(!dlg||!/방어 성공/.test(dlg.textContent)){if(++tries<40)setTimeout(put,200);return}
   if(c<=seen)return;
   const fresh=[];for(let n=seen+1;n<=c;n++)fresh.push(...names(n));
   try{localStorage.setItem(SEEN,String(c))}catch{}
   if(!fresh.length||dlg.querySelector('.hlNew'))return;
   const b=document.createElement('div');b.className='hlNew';b.innerHTML='새 족보 · '+fresh.join(' · ')+'<small>이제 이 족보로 요리할 수 있어요</small>';
   (dlg.querySelector('.stdGains')||dlg.firstElementChild).after(b);
  };setTimeout(put,400);
 });
 // 이미 진행한 사람은 알림이 한꺼번에 뜨지 않게 현재 진행도를 본 것으로 맞춘다
 setTimeout(()=>{try{if(localStorage.getItem(SEEN)==null)localStorage.setItem(SEEN,String(Math.min(cleared(),99)))}catch{}},1500);
 window.stdHands={NEED,open,lockLabel,cleared,active,trueKey};
})();
