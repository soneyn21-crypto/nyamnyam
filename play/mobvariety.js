// 12/14 대표 '몬스터가 백날 너구리만 보인다 — 우리 몬스터 에셋 많으니 가져다 써': 스테이지·단계마다 적 외형을 바꾸고, 같은 무리 안에서도 섞어 보이게 함.
// 외형만 바꾸며 적 종류(일반·돌격·방패·분열)의 능력·판정은 그대로 둔다. 보스는 기존 보스 그림 유지.
(()=>{
 'use strict';
 const POOL={
  normal:['raccoon','mouse','cat','pcat','mfox','pfox','monkey','tmonkey','rabbit','hedge','mole','wmole','cpanda','sheep','csheep','llama','lduck','kiwibird','toucan','rbird','imp','corn','broc','bean','grape','cheese','choco','cupcake','icecream','tmush','ginkgo','hop'],
  fast:['bee','mbee','mosq','moth','bat','crow','ladybug','rbfly','ant','earwig','spider','kowl','bfairy','cfairy','snake','cham','mlizard'],
  armor:['boar','pboar','turtle','fturtle','beetle','hbear','mbear','pbear','goat','ccrab','cbeaver','cryhedge','mossbot','chest','hpony','unicorn'],
  split:['jelly','cloud','flame','moon','moct','meloct','axolotl','aworm','snail','rsnail','stink','swhale','wshark','sdragon','sdrg2','bdrag','ipeng']
 };
 // These original characters now belong to a single recipe each.
 const assigned=new Set(["rabbit", "boar", "bean", "cupcake", "icecream", "wmole", "tmush", "hbear", "moct", "pcat", "mbear", "pboar"]);
 for(const key of Object.keys(POOL))POOL[key]=POOL[key].filter(id=>!assigned.has(id));
 const stageKey=()=>{try{return (player?.stageNo||1)*31+(player?.levelNo||1)*7}catch{return 7}};
 // 한 판에 종류별 3가지 외형을 골라 섞어 씀(판마다 바뀜)
 function pick(type,uid){
  const t=type==='child'?'split':type,list=POOL[t];if(!list)return null;
  const k=stageKey(),n=list.length;
  const slot=(uid>>>0)%3;
  return 'art/mob/'+list[(slot===0?k:slot===1?k*3+5:k*7+11)%n]+'.webp';
 }
 window.mobVariant=e=>{try{if(!e||e.type==='boss')return null;if(typeof mode!=='undefined'&&mode!=='solo')return null;return pick(e.type,e.uid??0)}catch{return null}};
 // DOM으로 그려지는 적(소수일 때): 그림 교체
 const seen=new WeakSet();let uidCounter=0;
 function paint(el){
  const type=el.dataset.enemyType;if(!type||type==='boss')return;
  if(typeof mode!=='undefined'&&mode!=='solo')return;
  const piece=el.querySelector('.piece.raider')||el.querySelector('.piece');if(!piece||seen.has(piece))return;seen.add(piece);
  const original=pick(type,++uidCounter);if(!original)return;const src=window.stdPower?.asset(original)||original;
  piece.style.setProperty('background-image','url('+src+')','important');
  piece.style.setProperty('background-size','contain','important');
  piece.style.setProperty('background-position','center bottom','important');
  piece.style.setProperty('background-repeat','no-repeat','important');
 }
 const start=()=>{
  const host=document.getElementById('enemies');if(!host){setTimeout(start,500);return}
  host.querySelectorAll('.enemy').forEach(paint);
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.classList?.contains('enemy'))paint(n);else n.querySelectorAll?.('.enemy').forEach(paint)}}).observe(host,{childList:true,subtree:true});
  // 미리 받아 두기(첫 등장 깜빡임 방지)
  setTimeout(()=>{for(const t of ['normal','fast','armor','split'])for(let u=0;u<3;u++){const s=pick(t,u);if(s)new Image().src=window.stdPower?.asset(s)||s}},1500);
 };
 document.readyState==='loading'?addEventListener('DOMContentLoaded',start):start();
})();
