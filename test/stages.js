// World 1-1 and AI deliberately use the original orchard combat loop.
const STAGE_NAMES=['','풍요의 왕국','덩굴의 기록관','태초의 뿌리','황금 왕국의 변경','폭풍의 항로','신들의 대장간','금단의 봉인지','망자의 교역로','영원한 겨울','신들의 왕좌'];
const worldDecks=[
 null,
 ['nnf','nnff','nfna','nfasp','nfasp'],
 ['nnf','nfns','fsnf','nsfsa','sfasn'],
 ['nfn','nafn','anfan','anfas','afnas'],
 ['fnf','ffnf','ffsn','ffsna','fsffa'],
 ['nnf','nffs','snfs','sfnaf','ssnff'],
 ['fnn','afnn','afan','afafn','affas'],
 ['nfn','nsnn','sfan','anssn','snasn'],
 ['fnf','fnan','afnf','afanf','aafns'],
 ['nnf','annf','nafs','asnan','ansaf'],
 ['nff','fan','sanfn','asfnf','safas']
];
const stageTypes={n:'normal',p:'normal',f:'fast',s:'split',a:'armor'};
const stagePatterns=[[],['rush','rush','rush'],['swarm','swarm','swarm'],['shell','shell','shell'],
 ['dash','rush','dash'],['swarm','rush','swarm'],['armor','shell','armor'],['mend','swarm','mend'],
 ['dash','armor','dash'],['shell','mend','shell'],['armor','swarm','shell']];
const stageSkills={rush:'돌격병 증원',swarm:'분열병 증원',armor:'방패병 증원',shell:'4초 갑옷',dash:'전원 4초 가속',mend:'4초 갑옷',purge:'상태이상 해제',jam:'주력 1기 공속 저하',guard:'방패병 방어 강화'};
const bossProfiles=Object.freeze([
 null,
 {name:'수확 약탈자',pattern:['rush','dash','rush']},
 {name:'덩굴 군주',pattern:['swarm','purge','swarm']},
 {name:'석갑 파수꾼',pattern:['shell','guard','armor']},
 {name:'진홍 질주자',pattern:['dash','rush','purge']},
 {name:'해류 포식자',pattern:['swarm','dash','jam']},
 {name:'화산 철갑왕',pattern:['guard','shell','jam']},
 {name:'늪지 솥지기',pattern:['mend','purge','mend']},
 {name:'모래폭풍 지휘관',pattern:['jam','armor','dash']},
 {name:'빙결 수문장',pattern:['shell','mend','purge']},
 {name:'밀랍 대계약자',pattern:['guard','jam','shell']}
]);
function expandedBoss(s){return typeof mode!=='undefined'&&mode==='solo'&&!(typeof tutorialActive!=='undefined'&&tutorialActive)&&!!bossProfiles[s.stageNo]}
// Formation randomness never consumes the hand, joker or reward streams.
function packRandom(s){
 let n=s.formationSeed??(s.seed^0x52a7c1);
 n=(Math.imul(n,1664525)+1013904223)>>>0;
 s.formationSeed=n;
 return n/4294967296;
}
const rushRhythm=[.60,.78,1.74,.53,.82,1.53];
function packInterval(s,i,w,gap){
 // Preserve the first wave's breaks and the six-pack mean thereafter.
 const jitter=(packRandom(s)-.5)*.36;
 return gap*(w===1?1:rushRhythm[i%6])*(1+jitter);
}
// Animate the spread from the gate without changing combat distances.
const gateEntry=new WeakMap();
function scatterPack(s,start,stagger=false){
 const group=s.enemies.splice(start),count=group.length;
 const flip=packRandom(s)<.5?-1:1,center=.036+.015*packRandom(s);
 // Stagger three lanes around a shared center. The lead armor joins from behind.
 for(let j=0;j<count;j++){
  const e=group[j],row=Math.floor(j/3),lane=(j+row)%3-1;
  e.lane=flip*(lane*.048+(packRandom(s)-.5)*.014);
  e.pace=1+.40*(packRandom(s)-.5);
  e.d=Math.max(0,center+(row-Math.floor((count-1)/3)/2)*.022+
    (packRandom(s)-.5)*.009+(lane===0?.008:0)-(e.type==='armor'?.012:0));
  eliteMobs.roll(s,e);
  const delay=stagger?Math.floor(packRandom(s)*3):0;
  if(delay&&j!==count-1)(s.incoming??=[]).push({e,delay});
  else {gateEntry.set(e,s.time);s.enemies.push(e)}
 }
}
function releasePack(s,dt){
 if(!s.incoming?.length)return;
 for(let i=s.incoming.length-1;i>=0;i--){
  const pending=s.incoming[i];
  pending.delay-=10*dt;
  if(pending.delay<=0){gateEntry.set(pending.e,s.time);s.enemies.push(pending.e);s.incoming.splice(i,1)}
 }
}
// Season 1 deck offset, reinforcement slots and regional skill windows.
const regionalEvents=['','수레 돌진','덩굴 매복','샘의 갑옷','오븐 과열','밀물','용광로','재생 안개','향신료 폭풍','서리 갑옷','밀랍 봉인'];
const stageWindows=['','','2','3','4','5','23','34','45','245','2345'];
function formation(s){
 const l=s.levelNo||1,lap=Math.floor((l-1)/10),slot=(l-1)%10+1;
 return slot===10?10:1+(slot-1+lap*4)%9;
}
// Use the season table's @wave mask once per round. Milestones use
// specialWave and the boss profile instead of stacking a third event.
function regionalWave(s,round){
 if(!stageActive(s)||s.levelNo%10===0||round===s.eventRound||
    !stageWindows[formation(s)].includes(String(s.wave)))return;
 s.eventRound=round;
 const plan=stagePatterns[s.stageNo],kind=plan[(round+s.levelNo)%plan.length];
 if(kind==='dash')s.dashUntil=s.time+4;
 else if(kind==='mend'){
  for(const e of s.enemies)if(e.hp>0)e.guardUntil=s.time+4;
 }else if(kind==='shell'){
  for(const e of s.enemies)if(e.type==='armor')e.guardUntil=s.time+4;
 }else{
  const count=Math.round((kind==='rush'?4:2)*(s.floor?1:stageStrength(s)));
  const start=s.enemies.length;
  for(let j=0;j<count;j++){
   spawn(s,kind==='rush'?'fast':kind==='swarm'?'split':'armor');
   const e=s.enemies.at(-1);e.escort=true;
  }
  scatterPack(s,start);
 }
 s.stageNotice=regionalEvents[s.stageNo]+' · '+stageSkills[kind];s.stageNoticeUntil=s.time+3;
}
function bossPlan(s){
 if(!expandedBoss(s))return stagePatterns[s.stageNo];
 const plan=bossProfiles[s.stageNo].pattern;
 const offset=s.levelNo===10?1:s.levelNo===20?2:0;
 return plan.slice(offset).concat(plan.slice(0,offset));
}
function stageReward(s){return [1,1.5,2.2][s.difficulty]||1}
// Multiplying both HP and headcount compounds pressure against the fixed 300 cap.
// Keep per-realm tuning independent from clear rewards.
const tierPressure=[
 null,[1.79,2.09],[1.40,1.55],[1.36,1.54],[1.17,1.29],[1.16,1.28],
 [1.13,1.22],[1.15,1.25],[1.11,1.19],[1.12,1.20],[1.10,1.18]
];
function stageStrength(s){
 if(s.floor)return 1+s.floor*.025;
 return tierPressure[s.stageNo]?.[s.difficulty-1]??1;
}
// The introductory orchard encounter still teaches the original boss sequence.
function bossStage(s){
 if(s.floor)return s.floor%10===0;
 const stage=typeof player!=='undefined'&&s===player?globalThis.nyamSysBattle?.active:null;
 if(stage)return stage.floor?stage.floor%10===0:!!stage.boss;
 return !turnBattle(s)||s.levelNo%10===0||s.stageNo===1&&s.levelNo===1;
}
function finalPack(s){
 if(bossStage(s))spawn(s,'boss');
 else{
  spawn(s,'armor');
  const captain=s.enemies.at(-1);
  captain.hp*=4+2*(s.stageNo-1)/9;captain.max=captain.hp;
 }
 s.bossSpawn=true;
}
function specialWave(s,round){
 if(!s.levelNo||s.levelNo%5||s.specialRound===round||round!==3+(s.levelNo/5)%4)return;
 s.specialRound=round;
 const rush=s.levelNo%10===5,start=s.enemies.length;
 for(let j=0;j<Math.round((rush?12:3)*(s.floor?1:stageStrength(s)));j++){
  spawn(s,rush?'fast':'armor');
  const e=s.enemies.at(-1);e.escort=true;
  e.hp*=rush?.23:1.6;e.max=e.hp;
 }
 scatterPack(s,start);
 s.stageNotice=rush?'돌격병 물량 공세':'정예 방패병 증원';s.stageNoticeUntil=s.time+3;
}
function bossName(s){return expandedBoss(s)?((s.levelNo===30&&!s.floor&&!globalThis.nyamSysBattle?.active?.floor&&globalThis.chronicle?.record(s)?.[0])||bossProfiles[s.stageNo].name):'보스'}
function bossCounter(kind){return ({rush:'속사·광역',swarm:'광역·연쇄',armor:'방어 무시',shell:'방어 무시',dash:'감속',mend:'방어 무시',purge:'빠른 재적용',jam:'화력 분산',guard:'방어 무시'})[kind]||''}
function bossJamFactor(s,u){if(s.time<s.hushUntil)return 1.25;return expandedBoss(s)&&u&&s.time<(u.jamUntil||0)?1.25:1}
const stageAdvice=['','속사로 돌격병 저지','분열 무리 · 광역 추천','방패 무리 · 방어 무시 추천','돌격 무리 · 감속 추천','분열과 속도 · 광역 추천','방패 증원 · 방어 무시 추천','회복 전 보스 집중','가속 대비 감속 추천','갑옷 대비 방어 무시 추천','증원과 갑옷 · 복합 편성'];
// Each level rotates the formation and adds a distinct reinforcement cadence.
const stageCadence=['','n','f','n','s','f','f','s','f','a','s'];
function stageActive(s){return !!worldDecks[s.stageNo]&&(s.stageNo!==1||s.levelNo>1)}
function stageEnemy(s,w,i,original){
 if(!stageActive(s))return original;
 const deck=worldDecks[s.stageNo][w-1],l=s.levelNo||1;
 const rule=formation(s),slot=(i+l-1)%11;
 if(l>10&&stageWindows[rule].includes(String(w))&&slot===8)
  return stageTypes[stageCadence[1+(s.stageNo+l+w)%9]];
 if(w>=2&&slot===0)return stageTypes[stageCadence[rule]];
 if(w>=3&&rule>=6&&slot===5)return rule===10?'armor':'fast';
 return stageTypes[deck[(i+l-1)%deck.length]];
}
const orchardLateHP=Object.freeze({1:.65,2:.90,3:.90});
function stageHealth(s,type){
 const wave=Math.max(1,Math.min(5,Number(s.wave)||1));
 const opening=(s.stageNo===1&&(s.levelNo||1)===1&&type!=='boss')?[.64,.73,.82,.91,1][wave-1]:1;
 const challenge=expandedBoss(s)?(type==='boss'?1.65:1.25+Math.max(0,wave-1)*.12):1;
 // Standard solo orchard, kill economy. Keep bosses and the first two waves intact.
 const relief=expandedBoss(s)&&s.stageNo===1&&s.economy==='kill'&&wave>=3&&type!=='boss'&&
   typeof RECIPE_LAB!=='undefined'&&!RECIPE_LAB&&!s.ingredientDeck;
 // Normal solo only. Ease the late escort backlog without reducing boss health.
 const story=expandedBoss(s)&&!s.floor&&!s.difficulty&&s.economy==='kill'&&turnBattle(s)&&!RECIPE_LAB&&!s.ingredientDeck&&!globalThis.nyamSysBattle?.active;
 const escorts=story&&type!=='boss'&&wave>=4;
 const ease=escorts&&s.stageNo===5?1-.065*Math.min(1,(s.levelNo||1)/12):1;
 const scale=(relief?(orchardLateHP[s.levelNo]??1):1)*ease;
 if(!stageActive(s))return opening*challenge*scale;
 const w=s.stageNo,l=s.levelNo||1;
 // Keep early pressure close to orchard; compensate for armor density later.
 const base=(s.economy==='fixed'
  ?[0,1,.97,.89,1.12,1.03,.88,.88,.96,.85,.88]
  :[0,.91,1,.84,1.09,1.035,.78,.96,.82,.87,.89])[w];
 // Keep introductory stage, tutorial and AI rules intact. Progression is mode-specific.
 // Preserve the original first four orchard fights and normalize tower HP across cycles.
 const depth=s.floor?9:w===1&&l<=4?l-1:(l-1)*9/29;
 const progress=Math.max(0,Math.min(1,((w-1)+depth)/18));
 const lab=typeof RECIPE_LAB!=='undefined'&&RECIPE_LAB;
 const solo=typeof mode!=='undefined'&&mode==='solo'&&!(typeof tutorialActive!=='undefined'&&tutorialActive);
 const factor=solo?progress*(s.economy==='fixed'?(lab?.70:.10):(lab?.25:-.10)):0;
 const pressure=type==='boss'?1+factor*(.5+.5*progress):1+factor*(.10+.50*progress)*Math.max(0,(wave-2)/3);
 return challenge*opening*(type==='boss'?1:base)*(1+.003*(w-1)+.005*depth)*pressure*scale;
}
function stageTick(s){
 if(!stageActive(s)&&!expandedBoss(s))return;
 const boss=s.enemies.find(e=>e.type==='boss'&&e.hp>0);
 if(!boss)return;
 if(globalThis.chronicle&&expandedBoss(s)&&s===player&&!s.floor&&!globalThis.nyamSysBattle?.active?.floor&&s.levelNo===30){
  const r=globalThis.chronicle.record(s);
  if(boss.wardEnd&&s.time>=boss.wardEnd){delete boss.storyWard;delete boss.wardEnd}
  // One signature on entry, one response at the chapter's health threshold.
  const phase=boss.storyPhase||0;
  if(r&&(!phase||(phase===1&&boss.hp*100<=boss.max*r[7]&&s.time>=boss.storyNext))){
   boss.storyPhase=phase+1;boss.storyNext=s.time+4;
   const kind=r[5+phase];
   if(kind===0)s.hushUntil=s.time+4;
   if(kind===1)s.sealUntil=s.time+4;
   if(kind===2)boss.shellUntil=s.time+4;
   if(kind===3){boss.storyWard=true;boss.wardEnd=s.time+1.2}
   s.stageNotice=['공속 감소','공격 감소','갑옷 강화','잠시 무적'][kind];s.stageNoticeUntil=s.time+1.5;
  }
 }
 const now=Math.round(s.time*10),n=s.stagePulses||0;
 if(n>=3||now<1500+n*120)return;
 s.stagePulses=n+1;
 const kind=bossPlan(s)[n],l=s.levelNo||1;
 s.stageNotice=stageSkills[kind];s.stageNoticeUntil=s.time+2;
 if(kind==='shell')boss.shellUntil=s.time+4;
 else if(kind==='dash')s.dashUntil=s.time+4;
 else if(kind==='mend'){
  boss.shellUntil=s.time+4;
 }else if(kind==='purge'){
  boss.slow=0;boss.iced=0;boss.flames=[];boss.burnUntil=0;boss.burnDps=0;boss.markUntil=0;boss.shredUntil=0;boss.armorShred=0;
  if(s.chef?.slowUid===boss.uid)s.chef.slowUntil=0;
  if(s.chef?.lokiMarkUid===boss.uid)s.chef.lokiMarkUntil=0;
  s.stageNotice='상태이상 해제 · 빠르게 다시 적용';
 }else if(kind==='jam'){
  const u=s.board.filter(Boolean).filter(v=>!strategyFrozen(s,v)).sort((a,b)=>attackPower(b)/unitInterval(dish(b.id),s,b)-attackPower(a)/unitInterval(dish(a.id),s,a)||a.uid-b.uid)[0];
  if(u){u.jamUntil=s.time+5;s.stageNotice=foodMonsterName(u.id,u.grade)+' · 5초 공격 간격 +25%'}
  else s.stageNotice='교란 대상 없음';
 }else if(kind==='guard'){
  const targets=s.enemies.filter(e=>e.type==='armor'&&e.hp>0).sort((a,b)=>b.d-a.d||a.uid-b.uid).slice(0,3);
  for(const e of targets)e.guardUntil=s.time+4;
  s.stageNotice=targets.length?'방패병 '+targets.length+'기 · 4초 방어 강화':'방패병 없음 · 강화 무효';
 }else{
  const count=kind==='rush'?2+(l>=5)+(l%10===0):1;
  for(let k=0;k<count;k++){spawn(s,kind==='rush'?'fast':kind==='swarm'?'split':'armor');s.enemies.at(-1).d=boss.d+.015*k}
 }
}
function stageArmor(s,e){
 const guarded=e.type==='boss'&&s.time<e.shellUntil||e.type==='armor'&&s.time<(e.guardUntil||0);
 const base=e.elite==='iron' ? .55 : guarded ? .45 : E[e.type].armor;
 const shred=s.time<(e.shredUntil||0)?Math.min(.25,Math.max(0,e.armorShred||0)):0;
 return base+(1-base)*shred;
}
function applyArmorShred(s,e,strength){if(e.hp<=0)return;const live=s.time<(e.shredUntil||0);if(!live||strength>=(e.armorShred||0)){e.armorShred=Math.min(.25,strength);e.shredUntil=s.time+2}}
function stageCue(s){
 if(!stageActive(s)&&!expandedBoss(s))return '';
 const boss=s.enemies.find(e=>e.type==='boss'&&e.hp>0);
 if(!boss&&s.time<s.stageNoticeUntil)return s.stageNotice;
 if(!bossStage(s))return s.bossSpawn?'정예와 남은 적 정리':s.time>=134?'정예 방패병 접근':stageAdvice[s.stageNo];
 if(!boss)return s.bossSpawn?'보스 처치 · 남은 적 정리':expandedBoss(s)&&s.time>=134?'⚠ '+bossName(s)+' 등장 '+Math.max(0,Math.ceil(144-s.time))+'초':stageAdvice[s.stageNo];
 if(s.time<boss.shellUntil)return '갑옷 '+Math.ceil(boss.shellUntil-s.time)+'초 · 방어 무시 유효';
 if(s.time<s.dashUntil)return '전원 가속 '+Math.ceil(s.dashUntil-s.time)+'초';
 if(s.time<s.stageNoticeUntil)return s.stageNotice;
 const n=s.stagePulses||0;
 if(n>=3)return '보스 기술 종료';
 const kind=bossPlan(s)[n],left=Math.max(0,Math.ceil(150+n*12-s.time-1e-7));
 return (expandedBoss(s)&&left<=4?'예고 · ':'')+stageSkills[kind]+' '+left+'초'+(expandedBoss(s)?' · '+bossCounter(kind):'');
}
function assignStage(a,b,playMode){
 const w=playMode==='solo'&&typeof chosenWorld==='function'?Number(chosenWorld()):1;
 const l=playMode==='solo'&&typeof chosenLevel==='function'?Number(chosenLevel()):1;
 a.stageNo=b.stageNo=Number.isInteger(w)&&w>=1&&w<=10?w:1;
 a.levelNo=b.levelNo=Number.isInteger(l)&&l>=1&&l<=30?l:1;
 const run=playMode==='solo'&&typeof worldJourney!=='undefined'?worldJourney.run?.():null;
 a.difficulty=run?.difficulty||0;a.floor=run?.floor||0;
 if(document.body?.dataset)document.body.dataset.stage=String(a.stageNo);
 paintStageEdges(a.stageNo,a.levelNo,playMode);
}
function renderStage(s){
 const label=document.getElementById('stageWaveLabel'),cue=document.getElementById('stageCue');
 const inBoss=expandedBoss(s)&&s.enemies.some(e=>e.type==='boss'&&e.hp>0);
 const sysA=s===player&&globalThis.nyamSysBattle?.active;const title=(s.floor?'탑 '+s.floor+'층':sysA&&!sysA.floor?sysA.name:(s.stageNo||1)+'-'+(s.levelNo||1))+' '+(inBoss?'보스':'웨이브');
 if(label&&label.title!==(inBoss?bossName(s):''))label.title=inBoss?bossName(s):'';
 const training=s===player&&mode==='solo'&&s.stageNo===1&&s.levelNo===1&&s.wave<=2&&s.status==='live'&&!ended;
 const phase=training?(s.hand?'cook':canRoll(s)&&free(s)>=0&&s.coins>=rollCost(s)?'draw':'wait'):'';
 if(document.body.dataset.onboarding!==phase)document.body.dataset.onboarding=phase;
 const guide=phase==='cook'?'요리몬을 소환하세요':phase==='wait'&&globalThis.stdTurn?.phase==='fight'?'같은 요리몬은 자동 합성':'';
 const message=(s.time>=134&&expandedBoss(s)?stageCue(s):guide||stageCue(s));
 if(expandedBoss(s)&&s===player&&bossStage(s)&&!ended&&!document.hidden&&!modal&&document.getElementById("homeScreen")?.hidden){if(s.time>=134&&!s.bossSpawn&&!s.bossWarned){s.bossWarned=true;if(typeof battleMoment==='function')battleMoment(s.floor?'탑 보스 접근! ':s.levelNo===30?'지역 보스 접근! ':s.levelNo%10===0?'중간 보스 접근! ':'보스 접근! ',bossName(s)+' · 10초 후 등장',true)}if(s.bossSpawn&&!s.bossAnnounced){s.bossAnnounced=true;if(typeof battleMoment==='function')battleMoment(bossName(s)+' 등장!','보스 기술 · '+stageSkills[bossPlan(s)[0]],true)}if((s.stagePulses||0)>(s.bossShownPulse||0)){s.bossShownPulse=s.stagePulses;if(typeof battleMoment==='function')battleMoment('보스 기술 발동!',s.stageNotice||'',true) }}
 if(label&&label.textContent!==title)label.textContent=title;
 if(cue&&cue.textContent!==message)cue.textContent=message;
}

// Source landmarks on a normalized 240-square view of each existing painting.
// Only the inner shoulders vary. The original route and grid remain authoritative.
const stageLandmarks=[
 null,
 [[55,25],[35,15],[205,24],[22,216],[218,216]],
 [[42,215],[191,24],[59,30],[25,223],[212,211]],
 [[39,22],[78,21],[204,21],[28,220],[202,218]],
 [[22,14],[222,17],[23,220],[225,221],[71,15]],
 [[27,16],[216,18],[23,224],[218,221],[122,230]],
 [[25,17],[211,18],[23,222],[215,220],[114,222]],
 [[25,26],[71,21],[213,23],[185,223],[34,224]],
 [[29,21],[78,18],[194,19],[44,218],[211,221]],
 [[31,23],[62,19],[203,26],[30,219],[211,221]],
 [[26,27],[63,23],[206,23],[29,221],[210,221]]
];
function stageEdgePlan(world,level){
 if(world===1&&level===1)return [];
 // Independent integer stream: rerolling or replaying cannot reshuffle the map.
 let seed=world*257+level;
 const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const out=[];
 for(const side of ['left','right']){
  const slots=[24,41,59,76],pool=stageLandmarks[world].slice();
  const count=2+pick(2);
  for(let i=0;i<count;i++){
   const y=slots.splice(pick(slots.length),1)[0]+pick(5)-2;
   const [sx,sy]=pool.splice(pick(pool.length),1)[0];
   out.push({side,y,sx,sy,size:13+pick(5),flip:pick(2)});
  }
 }
 return out;
}
// Four scenery changes per campaign chapter. Notebook battles keep their own world IDs.
function chapterMap(world,level){
 const routes=[[1,14,18,17],[2,12,13,39],[3,32,33,35],[4,19,21,30],[5,26,11,25],
  [6,23,37,40],[7,24,28,38],[8,22,15,16],[9,20,34,36],[10,29,27,31]];
 return routes[world-1]?.[level<=6?0:level<=15?1:level<=24?2:3]||1;
}
function campaignPainting(w,l){
 const skin=globalThis.restTheme?.current();
 return skin&&skin!=='house'?'art/mapskin/'+skin+'.webp':'map2-'+chapterMap(w,l)+'.webp';
}
function paintStageEdges(world,level,mode){
 const active=globalThis.nyamSysBattle?.active;
 const stage=active?.w||((mode==='solo'&&typeof player!=='undefined'&&player?.sysKey)?Number(player.sysKey.split(':').pop().split('-')[0]):0);
 const n=stage>0&&stage<=40?stage:chapterMap(world,level);
 if(document.body?.dataset){
  if(n>10)document.body.dataset.sysMap='map2-'+n;else delete document.body.dataset.sysMap;
 }
 globalThis.restTheme?.restore();
 const grid=document.getElementById?.('grid');
 if(!grid?.parentElement?.insertBefore)return;
 for(const field of [grid.parentElement,document.getElementById('rivalField')]){
  if(!field?.prepend||field.querySelector('.stageTerrain'))continue;
  const terrain=document.createElement('div');
  terrain.className='stageTerrain';terrain.setAttribute('aria-hidden','true');
  terrain.append(document.createElement('div'),document.createElement('div'));
  field.prepend(terrain);
 }
 document.getElementById('stageScenery')?.remove();
 if(mode!=='solo')return;
 const plan=stageEdgePlan(world,level);
 if(!plan.length)return;
 const layer=document.createElement('div');
 layer.id='stageScenery';layer.setAttribute('aria-hidden','true');
 for(const mark of plan){
  const tile=document.createElement('span');
  const center=v=>(v-24)/192*100+'%';
  tile.style[mark.side]='11.8%';
  tile.style.top=mark.y+'%';
  tile.style.height=mark.size+'%';
  tile.style.backgroundPosition=center(mark.sx)+' '+center(mark.sy);
  tile.style.transform='translateY(-50%) scaleX('+(mark.flip?-1:1)+')';
  layer.append(tile);
 }
 grid.parentElement.insertBefore(layer,grid);
}

// Normal pack members only. Keep the formation, deck, crit and reward RNGs independent.
const eliteMobs=(()=>{
 const variant=(name,glyph,color,trait,counter,mult)=>({name,glyph,color,trait,counter,mult});
 const types={
  iron:variant('철갑','◆','#70bcff','피해 45% 감소','관통 · 방깎으로 갑옷 돌파',2),
  mirror:variant('반사','↶','#da9aff','근접 피해 20% 반사','중거리 · 장거리로 공략',2),
  thief:variant('도둑','G','#ffcb48','첫 바퀴에 100G 훔침','처치하면 골드 전액 회수',3),
  sprint:variant('질주','»','#ff865c','이동 속도 45% 증가','감속 시 기본 속도의 35%',2),
  split:variant('분열','✤','#98df53','처치 시 작은 적 둘 등장','광역으로 한꺼번에 처리',2),
  mist:variant('안개','≋','#9de8ec','체력바가 보이지 않음','집중 공격으로 확실히 마무리',2),
  bless:variant('축복','✚','#ff8db3','주변 적의 체력을 회복','사거리 안에서 우선 공격',3)
 };
 const ids=Object.keys(types);
 function rand(s){
  let x=s.mutationSeed??(s.seed^0x5ad128ba);
  x=(Math.imul(x,1664525)+1013904223)>>>0;
  s.mutationSeed=x;
  return x/4294967296;
 }
 function chance(s){
  const round=jokerRound(s);
  return round>=8&&bossStage(s)?0:Math.min(.06,.01+(round-1)*.05/6);
 }
 function roll(s,e){
  if(e.type!=='normal'||e.elite||!turnBattle(s)||tutorialActive||RECIPE_LAB)return;
  const p=chance(s);
  if(!p||rand(s)>=p)return;
  e.elite=ids[Math.floor(rand(s)*ids.length)];
 }
 function move(s,e,dt,old){
  if(e.elite==='thief'&&!e.stolen&&Math.floor(e.d)>Math.floor(old)&&s.coins>=1){
   e.stolen=1;s.coins--;
   if(playing&&s===player)jokerFloat('도둑 −100G',...pos(e.d),700);
  }
  if(e.elite!=='bless')return;
  e.healIn=(e.healIn??2)-dt;
  if(e.healIn>0)return;
  e.healIn+=2;
  for(const other of s.enemies){
   if(other===e||other.hp<=0||other.hp>=other.max||other.type==='boss'||pathGap(e.d,other.d)>.07)continue;
   other.hp=Math.min(other.max,other.hp+.04*other.max);
  }
 }
 function reward(s,e){
  const amount=types[e.elite].mult;
  // Escorts have no in-round income. Give their bounty in shop gold instead.
  const shop=e.escort||s.economy!=='kill';
  s.coins+=(shop?0:amount-1)+(e.stolen||0);
  if(s!==player||!playing)return;
  const first=globalThis.stdWallet?.collectVariant(e.elite,shop?amount:0);
  eliteFeedback.kill(s,e,amount,shop,first);
 }
 return {types,chance,roll,move,reward};
})();
