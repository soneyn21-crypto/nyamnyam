/* 냠냠 시스템 ↔ 기존 전투 연결 (2026-12-15)
   - 모험 수첩에서 고른 단계(월드 40 × 10단계 × 노말/하드/헬, 끝없는 심연)를 기존 전투(월드 1~10 맵·적 구성)로 연다.
   - 기존 전역 함수는 바깥에서 감싸기만 한다(원본 스킬·모션·연출 수정 없음). 시스템 단계가 아닐 때는 아무것도 바꾸지 않는다.
   - 적 체력 × H, 적 속도 × 난이도, 아군 피해 × (전투력/기준)^k (tools/balance_sim.py). 하드·헬은 CSS 색 보정. */
(()=>{
 'use strict';
 const S=window.nyamSys;if(!S||window.nyamSysBattle)return;
 let active=null,mods={hp:1,speed:1,dmg:1},stat=null,starting=false;
 const wrap=(name,make)=>{const base=window[name];if(typeof base!=='function'||base.sys)return false;const f=make(base);Object.assign(f,base);f.sys=true;window[name]=f;return true};
 const live=()=>!!active&&typeof mode!=='undefined'&&mode==='solo'&&!(typeof tutorialActive!=='undefined'&&tutorialActive);
 function hook(){
  // 다른 메뉴(포커 모드·연습)에서 새 판을 열면 시스템 단계 해제
  wrap('beginGame',base=>function(){if(!starting){active=null;tint(false)}return base.apply(this,arguments)});
  wrap('chosenWorld',base=>function(){return active?active.map.world:base.apply(this,arguments)});
  wrap('chosenLevel',base=>function(){return active?active.map.level:base.apply(this,arguments)});
  if(typeof worldJourney!=='undefined'&&!worldJourney.run.sys){
   const run=worldJourney.run;worldJourney.run=function(){return active?{difficulty:0,floor:0}:run.apply(this,arguments)};worldJourney.run.sys=true;
   const res=worldJourney.result;worldJourney.result=function(s,body,lead){if(active&&s===player)return sysResult(s);if(s===player&&S.state.legacy&&typeof mode!=='undefined'&&mode==='solo'&&!s.growDone&&(s.status==='won'||s.status==='lost')){s.growDone=1;try{S.growJourney(s.status==='won')}catch{}}return res.apply(this,arguments)};worldJourney.result.sys=true;
   const replay=worldJourney.replay;worldJourney.replay=function(s){if(active)return start(active,true);return replay.apply(this,arguments)};worldJourney.replay.sys=true;
  }
  // 족보 숙련: 모험 전투에서 만든 족보를 센다
  // 예전 계정의 옛 여정 판(모험이 아닌 혼자 하기)에서도 성장이 쌓이고 먹히게 한다.
  const old=()=>!active&&typeof mode!=='undefined'&&mode==='solo'&&!(typeof tutorialActive!=='undefined'&&tutorialActive)&&!!S.state.legacy;
  wrap('cook',base=>function(s){const r=base.apply(this,arguments);try{if(r&&(live()||old())&&s===player)S.growCook(r.cookedKey)}catch{}return r});
  wrap('spawn',base=>function(s,type){
   const n=s?.enemies?.length||0;const out=base.apply(this,arguments);
   if(live()&&s===player&&(mods.hp!==1||mods.speed!==1))for(let i=n;i<s.enemies.length;i++){const e=s.enemies[i];if(e.sysScaled)continue;e.sysScaled=1;e.hp*=mods.hp;e.max*=mods.hp;e.pace=(e.pace||1)*mods.speed}
   return out;
  });
  // 편성 보너스(주력·오늘의 요리몬·판의 색깔) · 하드/헬 보스 페이즈(체력 2/3·1/3 지점에서 빨라지고 알림)
  wrap('unitStrikeDamage',base=>function(s,u,r,target){
   const d=base.apply(this,arguments);
   if(s!==player||tutorialActive||typeof d!=='number')return d;
   const bonus=u&&s.boost60?(s.boost60[u.id]||1):u&&s.deckArt?.includes(u.id)?1.05:1;
   if(!live())return old()?d*bonus*S.growMul()*(target?.type==='boss'?1+S.growKnife()/100:1):d*bonus;
   const out=d*mods.dmg*(target?.type==='boss'?1+((mods.feast?8:0)+mods.counter+(mods.knife||0))/100:1)*bonus;
   if(target&&target.type==='boss'&&active.phases>1&&target.hp>0){
    const left=(target.hp-out)/target.max,step=1/active.phases,next=(target.sysPhase||1);
    if(next<active.phases&&left<=1-step*next){target.sysPhase=next+1;target.pace=(target.pace||1)*1.15;try{battleMoment?.('보스 '+(next+1)+'페이즈!','더 빨라졌어요',true)}catch{}}
   }
   return out;
  });
 }
 function tint(on){
  if(!on)delete document.body.dataset.sysMap;
  const b=document.body;if(!b)return;
  const t=on&&active?(active.d===2?'hell':active.d===1?'dusk':''):'';
  if(t)b.dataset.sysTint=t;else delete b.dataset.sysTint;
 }
 // 단계 시작: 기존 beginGame('solo') 흐름 그대로(이어하기·코치·연출 유지)
 function start(info,replay=false){
  hook();
  active=info;mods=S.battleMods(info);mods.feast=S.synergy().secret;mods.counter=S.counterPlan(info).bonus;stat={start:0};
  try{const mf=info.map&&info.map.mapFile||'';if(info.w>10&&mf&&!/^map2-([1-9]|10)\.webp$/.test(mf))document.body.dataset.sysMap=mf.replace('.webp','');else delete document.body.dataset.sysMap}catch{}

  tint(true);
  try{if(replay&&typeof close==='function')close()}catch{}
  try{
   if($e('welcome')&&!$e('welcome').hidden&&typeof enterLobby==='function')enterLobby();
   starting=true;beginGame('solo',false,false,1);
  }catch(e){active=null;tint(false);console.warn('sys start',e);return false}finally{starting=false}
  try{player.sysKey=info.key;if(mods.coins)player.coins+=mods.coins}catch{}
  document.dispatchEvent(new CustomEvent('nyamsysstart',{detail:info}));
  return true;
 }
 const $e=id=>document.getElementById(id);
 addEventListener('stdmatchend',e=>{
  if(!active)return;
  try{if(player.sysKey!==active.key)return}catch{return}
  const lim=typeof defeatLimit==='function'?defeatLimit():100;
  stat={won:e.detail?.status==='won',time:Math.round(player.time||0),leaked:(player.peakCore??player.peakEnemies??0)<lim*.3?0:1};
 });
 // 결과: 시스템 단계 기록 + 짧은 결과 창(기존 단계 기록은 건드리지 않음)
 // A replay starts with a fresh state. Re-opening a settled battle must
 // never advance missions, pass progress or the abyss record a second time.
 const settled=new WeakMap();
 function sysResult(s){
  const info=active,won=s.status==='won';
  // 본게임 대결: 기록과 보상을 건드리지 않고 승패만 알린다
  if(info.race){
   const v=window.nyamRace?.settle(won)||{win:won,text:''};
   dialog(v.win?'대결 성공!':v.win===false?'대결 패배':'대결 종료','<div class="sysResult"><b>'+info.name+' 본게임 대결</b><p class="sysHint">'+v.text+'</p><p class="sysHint">친구 대결은 기록과 보상에 들어가지 않아요</p></div>',
    [['로비',()=>{active=null;tint(false);window.nyamRace?.done();if(typeof selectMode==='function')selectMode();else{close();showHome()}},'primary']]);
   return;
  }
  // 월드 마지막 단계를 이기면 세 번째 칸이 채워진 뒤 결과를 보여 준다
  if(won&&!info.floor&&info.l===10&&!s.page60){s.page60=true;if(window.pageStory?.battle(s,info.w,'end',()=>sysResult(s)))return}
  const st=stat&&stat.won===won?stat:{won,time:Math.round(s.time||0),leaked:1};
  let out=settled.get(s);
  if(!out){
   if(info.floor){S.track('battle',1);if(won)S.track('win',1);const rec=S.abyssRecord(info.floor,won);if(rec!==null)out={won,first:rec,stars:0,unlocked:[]}}
   else out=S.result(info,won,st);
   if(out)settled.set(s,out);
  }
  if(!out){
   dialog('저장 확인',S.issue||'도전 가능한 단계를 확인해 주세요.',[['다시 저장',()=>{close();sysResult(s)},'primary'],['로비',()=>{active=null;tint(false);close();showHome()}]]);
   return;
  }
  const goals=info.floor?[]:S.starGoals(info);
  const stars=info.floor?'':'<div class="sysResStars">'+goals.map((g,i)=>'<span class="'+((out.goals?.[i]??i<out.stars)?'on':'')+'">★<small>'+g.text+'</small></span>').join('')+'</div>';
  const rw=out.first&&out.reward?'<p class="sysReward">첫 클리어 · 골드 '+out.reward.gold+(out.reward.tickets?' · 뽑기권 '+out.reward.tickets:'')+(out.reward.frags?' · 신수 조각 '+out.reward.frags:'')+(out.reward.srUp?' · 다음 1장 SR 확률 2배':'')+'</p>':'';
  const chest=out.chests?.length?'<p class="sysReward">별 상자 '+out.chests.join('·')+'개 달성!</p>':'';
  // 이번 판에 오른 손맛과 족보 숙련
  const ups=out.grow||[],names=typeof RANK!=='undefined'?RANK:{},upText=ups.slice(0,3).map(u=>u.kind==='rank'?(names[u.key]?.[0]||'족보').split(' · ')[0]+' 숙련 '+u.lv:(window.foodMonsterName?.(S.byId[u.id]?.art||u.id)||S.byId[u.id]?.name||'요리몬')+' 손맛 '+u.lv).join(' · ')+(ups.length>3?' 외 '+(ups.length-3):''),grew=ups.length?'<p class="sysUnlock">성장 · '+upText+'</p>':'';
  const unl=out.unlocked?.length?'<p class="sysUnlock">새로 열림 · '+out.unlocked.map(f=>S.FEAT_KO[f]).join(' · ')+'</p>':'';
  const name=info.floor?info.name:['보통','어려움','지옥'][info.d]+' '+info.name;
  const actions=[];
  let next=null;
  if(won&&!info.floor&&info.l<10&&S.canPlay(info.w,info.l+1,info.d))next=S.stageInfo(info.w,info.l+1,info.d);
  else if(won&&!info.floor&&info.l===10&&info.w<40&&S.canPlay(info.w+1,1,info.d))next=S.stageInfo(info.w+1,1,info.d);
  else if(won&&info.floor)next=S.abyssInfo(info.floor+1);
  const starter=!info.floor&&info.w===1&&!info.d&&S.cleared(1,3,0);
  const pack=!S.state.tut.packOpened&&(S.tutStep()==='pack'||(starter&&!won));
  if(pack)actions.push(['무료 입문 팩 받기',()=>{active=null;tint(false);close();showHome();window.nyamSysTut?.packFlow()},'primary']);
  else if(next)actions.push(['다음 '+(next.floor?next.name:next.name),()=>{S.select(next.w,next.l,next.d);start(next,true)},'primary']);
  actions.push(['다시 하기',()=>start(info,true),next||pack?'':'primary'],['로비',()=>{active=null;tint(false);if(typeof selectMode==='function')selectMode();else{close();showHome()}window.nyamSysTut?.afterBattle?.(out,info)}]);
  const combo=S.synergy();
  const plan=S.counterPlan(next);
  // Power scaling and the formation menu are inactive in the first three fights.
  const guided=next&&!next.floor&&!next.d&&next.w===1&&next.l<=3;
  const hint=guided?(next.l===2?'첫 조커를 골라 보세요':'같은 별 두 마리를 합쳐 보세요'):
   starter&&next?.w===1&&next.l<=5&&!S.state.tut.packOpened?'무료 입문 팩을 열어 보세요':
   starter&&next?.w===1&&next.l<=5&&S.power()<next.rec?'추천 편성으로 준비해요':
   plan.hits<plan.total?S.strategyTip(next)+' 편성':next?.rec>S.power()?'전투력 +'+S.formatPower(next.rec-S.power()):S.unlocked('hero')&&!combo.secret?combo.hint:'별 3개 도전';
  const goal=won&&next?'<p class="sysHint">다음 목표 · '+next.name+' · '+hint+'</p>':'';
  dialog(won?'냠냠 방어 완료!':'다시 도전해요',
   '<div class="sysResult"><b>'+name+'</b>'+stars+rw+chest+unl+grew+goal+(won?'':'<p class="sysHint">'+(out.stuck?'추천 편성으로 다시 준비해요':S.strategyTip(info)+' 요리몬을 넣어 봐요')+'</p>')+'</div>',actions);
  try{if(typeof resultReaction==='function')resultReaction()}catch{}
  window.nyamSysTut?.onResult?.(out,info);
  window.nyamSysUI?.paintTile?.();
 }
 // 로비로 나가면 색 보정 끔
 const obs=new MutationObserver(()=>{const home=$e('homeScreen');if(home&&!home.hidden&&active&&(typeof ended==='undefined'||ended)){tint(false)}});
 if($e('homeScreen'))obs.observe($e('homeScreen'),{attributes:true,attributeFilter:['hidden']});
 hook();
 window.nyamSysBattle={start,raceEnd(){try{if(active?.race&&player.sysKey===active.key)sysResult(player)}catch(e){console.warn('race end',e)}},get active(){return active},get mods(){return mods},stop(){active=null;tint(false);delete document.body.dataset.sysMap}};
})();
