// 12/14 대표 '몬스터가 백날 너구리만 보인다 — 우리 몬스터 에셋 많으니 가져다 써': 스테이지·단계마다 적 외형을 바꾸고, 같은 무리 안에서도 섞어 보이게 함.
// 외형만 바꾸며 적 종류(일반·돌격·방패·분열)의 능력·판정은 그대로 둔다. 보스는 기존 보스 그림 유지.
(()=>{
 'use strict';
 const eliteArt={iron:'cryhedge',mirror:'bdrag',thief:'mole',sprint:'hop',split:'meloct',mist:'cloud',bless:'bfairy'};
 const POOL={
  child:['bean','grape','axolotl'],
  normal:['raccoon','mouse','cat','pcat','mfox','pfox','monkey','tmonkey','rabbit','hedge','wmole','sheep','csheep','llama','lduck','kiwibird','toucan','rbird','imp','corn','broc','cheese','choco','cupcake','icecream','tmush','ginkgo'],
  fast:['bee','mbee','mosq','moth','bat','crow','ladybug','rbfly','ant','earwig','spider','kowl','cfairy','snake','cham','mlizard'],
  armor:['boar','pboar','turtle','fturtle','beetle','hbear','mbear','pbear','goat','ccrab','cbeaver','mossbot','chest','hpony','unicorn'],
  split:['jelly','flame','moon','moct','aworm','snail','rsnail','stink','swhale','wshark','sdragon','sdrg2','ipeng']
 };
 const stageKey=()=>{try{return (player?.stageNo||1)*31+(player?.levelNo||1)*7}catch{return 7}};
 // 한 판에 종류별 3가지 외형을 골라 섞어 씀(판마다 바뀜)
 function pick(type,uid,elite){
  if(elite&&eliteArt[elite])return 'art/mob/'+eliteArt[elite]+'.webp';
  const list=POOL[type];if(!list)return null;
  const offset=(uid>>>0)%3;
  return 'art/mob/'+list[(stageKey()+offset)%list.length]+'.webp';
 }
 window.mobVariant=e=>{
  if(!e||e.type==='boss')return null;
  if(typeof mode!=='undefined'&&mode!=='solo'&&e.type!=='child')return null;
  return pick(e.type,e.uid,e.elite);
 };
 // Both renderers resolve the same spawn ID before the first paint.
 window.applyMobArt=(piece,e)=>{
  const original=window.mobVariant(e);if(!original)return;
  const src=window.stdPower?.asset(original)||original;
  piece.style.setProperty('background-image','url('+src+')','important');
  piece.style.setProperty('background-size','contain','important');
  piece.style.setProperty('background-position','center bottom','important');
  piece.style.setProperty('background-repeat','no-repeat','important');
 };
  // 미리 받아 두기(첫 등장 깜빡임 방지)
  setTimeout(()=>{for(const t of ['normal','fast','armor','split'])for(let u=0;u<3;u++){const s=pick(t,u);if(s)new Image().src=window.stdPower?.asset(s)||s}},1500);
})();
