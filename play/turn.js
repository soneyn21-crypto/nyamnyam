// 2026-12-13 대표 제안 + GPT·Gemini 회의 찬성: 턴제(준비→전투) 시험판. 기존 실시간 전투는 그대로 두고 로비에서 켜고 끌 수 있다.
// 준비: 시간이 멈춘 채 패를 맞춘다 → [전투 시작] → 한 웨이브 진행 → 다음 준비(이자 지급). 전투 중엔 재료를 새로 받을 수 없다(영웅 특수기·합성은 가능).
// 성장 폭발: 합성 ★마다 공격 3배(★2=3, ★3=9, ★4=27). 적 체력은 웨이브별 K배(시뮬레이션으로 맞춤: /tmp/sim_turn.py, 봇 승률 약 60%).
(function(){
 if(typeof step!=='function'||window.stdTurn)return;
 const KEY='nyamnyam.play.turn.v1',GRADE=3,K=[1,1.2,1.5,2.0,2.6];
 const enabled=()=>{try{return localStorage.getItem(KEY)==='on'}catch{return false}};
 const on=()=>{try{return enabled()&&mode==='solo'&&!tutorialActive}catch{return false}};
 let phase='prep',owner=null,bar=null;
 const st=document.createElement('style');st.textContent=`
.turnBar{position:absolute;left:50%;bottom:clamp(44px,13dvh,60px);translate:-50% 0;z-index:45;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;border-radius:999px;background:rgba(24,30,26,.9);border:2px solid #ffd54a;box-shadow:0 4px 14px rgba(0,0,0,.45);font-family:Kitchen,sans-serif;color:#fff6dc;white-space:nowrap;max-width:96%}
.turnBar[hidden]{display:none}
.turnBar b{font-size:clamp(13px,3.8dvh,17px);font-weight:400}
.turnBar small{font-size:clamp(11px,3dvh,13px);color:#ffe9a8}
.turnBar button{min-height:44px;padding:0 18px;border-radius:999px;border:0;background:linear-gradient(#ffdf6b,#f2a81d);color:#3a2408;font:400 clamp(15px,4.4dvh,20px) Kitchen,sans-serif;box-shadow:0 3px 0 #a86a08;animation:turnPulse 1.1s ease-in-out infinite}
.turnBar button:disabled{filter:grayscale(1);opacity:.7;animation:none}
@keyframes turnPulse{50%{scale:1.06}}
body[data-turn="fight"] #quickDraw{filter:grayscale(.8) brightness(.8)}
body[data-turn="fight"] #quickDraw::after{content:"전투 중";position:absolute;right:10px;top:6px;font:12px Kitchen,sans-serif;color:#ffe9a8}
.turnChip{position:absolute;z-index:6;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:999px;border:2px solid #ffd54a;background:rgba(24,30,26,.88);color:#fff6dc;font:400 14px Kitchen,sans-serif;white-space:nowrap}
.turnChip[aria-pressed="true"]{background:linear-gradient(#ffdf6b,#f2a81d);color:#3a2408}`;
 document.head.append(st);
 const NEXT=['일반','돌격병+일반','방패병+돌격병','분열병+방패병','보스+전 종류'];
 function ui(){
  const s=typeof player!=='undefined'?player:null,f=document.getElementById('field');
  if(s&&owner!==s){owner=s;phase='prep'}
  const show=on()&&s&&s.status==='live'&&phase==='prep'&&f;
  document.body.dataset.turn=on()&&s&&s.status==='live'?phase:'';
  if(!show){if(bar)bar.hidden=true;return}
  if(!bar||bar.parentNode!==f.parentElement){bar=document.createElement('div');bar.className='turnBar';bar.innerHTML='<div><b></b><br><small></small></div><button type="button">전투 시작 ▶</button>';bar.querySelector('button').onclick=e=>{e.stopPropagation();start()};f.parentElement.append(bar)}
  const w=Math.max(1,Math.min(5,s.wave||1));
  bar.querySelector('b').textContent='웨이브 '+w+' 준비';
  bar.querySelector('small').textContent='다음 적 · '+NEXT[w-1];
  const btn=bar.querySelector('button');btn.disabled=!s.cooks;btn.textContent=s.cooks?'전투 시작 ▶':'요리 먼저!';
  bar.hidden=false;
 }
 function start(){const s=player;if(!on()||!s||s.status!=='live'||phase!=='prep'||!s.cooks)return;phase='fight';try{prev=performance.now()}catch{}ui()}
 const baseStep=window.step;
 window.step=function(s,dt,isAI){
  if(isAI||!on()||s!==player)return baseStep.apply(this,arguments);
  if(owner!==s){owner=s;phase='prep';return}
  if(phase==='prep')return;
  const before=s.wave,out=baseStep.apply(this,arguments);
  if(s.status==='live'&&s.wave!==before){
   phase='prep';
   const gain=Math.min(3,Math.floor((s.coins||0)/5));
   if(gain>0){s.coins=Math.min(999,s.coins+gain);try{battleMoment('이자 +'+gain+'코인','코인 5개당 +1 · 최대 3',false)}catch{}}
  }
  return out;
 };
 const baseGrade=window.unitGradeFactor;
 window.unitGradeFactor=function(g){return on()?Math.pow(GRADE,Math.max(0,Math.min(8,Number(g)-1))):baseGrade.apply(this,arguments)};
 const baseSpawn=window.spawn;
 window.spawn=function(s,type){const r=baseSpawn.apply(this,arguments);try{if(on()&&s===player){const e=s.enemies.at(-1),m=K[Math.max(1,Math.min(5,s.wave))-1];if(e&&m!==1){e.hp*=m;e.max*=m}}}catch{}return r};
 const baseRoll=window.roll;
 window.roll=function(s){if(on()&&s===player&&phase==='fight'){try{battleMoment('전투 중','다음 준비 때 받을 수 있어요',false)}catch{}return false}return baseRoll.apply(this,arguments)};
 // 로비 켜고 끄기
 function chip(){
  const home=document.getElementById('homeScreen');if(!home||home.hidden)return;
  const go=[...home.querySelectorAll('button')].find(b=>/^시작하기$/.test(b.textContent.trim()));if(!go)return;
  let c=home.querySelector('.turnChip');
  if(!c){c=document.createElement('button');c.type='button';c.className='turnChip';c.onclick=()=>{try{localStorage.setItem(KEY,enabled()?'off':'on')}catch{};paint()};go.parentElement.style.position||(go.parentElement.style.position='relative');go.parentElement.append(c)}
  const paint=()=>{c.setAttribute('aria-pressed',enabled()?'true':'false');c.textContent=enabled()?'턴제 시험판 ON':'턴제 시험판 OFF'};paint();
  const r=go.getBoundingClientRect(),p=go.parentElement.getBoundingClientRect();c.style.left=(r.left-p.left)+'px';c.style.top=(r.top-p.top-44)+'px';
 }
 setInterval(()=>{try{ui();chip()}catch{}},300);
 window.stdTurn={enabled,on,K,GRADE,get phase(){return phase},start};
})();
