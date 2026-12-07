'use strict';
// Execute pinned R4 functions in a headless fixture. Not a browser/full-game test.
// No immortal targets, path reset, immediate projectile hits, or replacement battle engine.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2];if(!root)throw Error('Usage: node probe_push_control.cjs /path/to/R4/www [--smoke]');
const src=Object.fromEntries(['data','game','ui'].map(k=>[k,fs.readFileSync(path.join(root,k+'.js'),'utf8')]));
const sha=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
assert.equal(sha(src.data),'d94dad7c6c910cc29f2f7454fcd343a89893bbeced4c46cf2a4493d811fa9d9a');
assert.equal(sha(src.game),'0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693');
assert.equal(sha(src.ui),'54ced93cdb62f6d62f82f84b0bf40e8ce4806f7141d017b268ff590395a5443f');
const slices=[];
function get(a,b,which='game'){const s=src[which],i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);const out=s.slice(i,j);slices.push({begin:a,end:b,source:which,sha256:sha(out)});return out;}
const sourceFunctions=[
 get('function GR(){','// ---------- 공통','ui'),
 get('const ulv=id=>','// ---------- 캐릭터'),
 get('const PATH=','/* ---------- 상태'),
 get('const mapOf=r=>','const DAILY='),
 get('const DM=k=>','function newDaily'),
 get('function newRun(startR)','// 중간 정산'),
 get('function later(fn,ms)','function drawCoinFly'),
 get('function cbHave(c)','function totalPower'),
 get('function calcBuffs(){','const grpOf'),
 get('const upgMul=g=>','const upgCost'),
 get('function unitDmg(i)','const sumCost'),
 get('function putUnit(i,k,quiet)','function mergeAt'),
 get('function targetable(m)','const FXW='),
 get('function hurt(m,dm,u,ci,force)','/* ---------- 스킬'),
 get('const AWKN=','function awkFx'),
 get('function castSkill(i,sc,noAwk)','const BOSS_ORDER='),
 get('function castNext(i)','/* ---------- 히든 미션'),
 get('function worldId()','function recFinal'),
 get('function logicStep(dt)','/* ---------- 그리기')
].join('\n');
// Used only in the narrow repair comparison; original function bodies remain external.
const receiptFunctions=get('function runTag(){','function settleNow()');
const minimalCandidate=String.raw`
const referenceOriginalKill=kill;
kill=function(monster){
 if(!monster||monster.hp>0||monster.probeDeathCommitted)return;
 monster.probeDeathCommitted=true; // Claim before coins, counters, receipt, split or nested callbacks.
 return referenceOriginalKill(monster);
};
monWeight=function(){return G.mons.reduce((sum,monster)=>sum+(monster.hp>0?(monster.boss?20:1):0),0);};
`;
const sodaStart=sourceFunctions.indexOf("case'soda':"),sodaEnd=sourceFunctions.indexOf("case'kirin':",sodaStart);
assert.ok(sodaStart>0&&sodaEnd>sodaStart);
const soda=sourceFunctions.slice(sodaStart,sodaEnd);assert.equal(soda.split('o.p-40').length-1,1);
const modified=sourceFunctions.slice(0,sodaStart)+soda.replace('o.p-40','o.p-PUSH_DISTANCE')+sourceFunctions.slice(sodaEnd);
const dc=vm.createContext({});vm.runInContext(src.data+';globalThis.DATA={UD,U};',dc);const data=JSON.parse(JSON.stringify(dc.DATA));
const HZ=30,HORIZON=90,noop=()=>{};
// Deliberately bounded four condition set; no adaptive search for favorable balance.
const SPECS=[
 {id:'ordinary_54_one',round:54,azure:1,seed:54019},
 {id:'ordinary_74_one',round:74,azure:1,seed:74019},
 {id:'ordinary_74_two',round:74,azure:2,seed:74019},
 {id:'boss_80_two',round:80,azure:2,seed:80019}
];
const owned=['u59','u10','u12','u22','u35','u37'];
const instrumentation=String.raw`
const MET={spawns:[],rounds:[],shots:[],impacts:[],kills:[],signatures:[],wraps:[],snapshots:[],bossActions:[],allies:[],
 weightArea:0,liveWeightArea:0,maxWeight:0,maxLivingWeight:0,secondsAt80:0,secondsAt100:0,secondsLivingAt80:0,secondsLivingAt100:0,liveEnemySeconds:0,rangePairSeconds:0,
 combatRngCalls:0,spawnRngCalls:0,fail:null,killCalls:0,basicHitCalls:0};
let tick=0,shotSeq=0,phaseTag='idle',birthContext='initial',birthN=0,spawnRngContext=false;
const birthCounts={};
const realGR=GR;GR=function(){if(spawnRngContext)MET.spawnRngCalls++;else MET.combatRngCalls++;return realGR();};
function taggedBirth(context,fn){const old=birthContext,n=birthN;birthContext=context;birthN=0;try{return fn()}finally{birthContext=old;birthN=n}}
function fixedSpawnRng(key,fn){let h=SPEC.seed>>>0;for(const ch of key)h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;
 const old=_gs,was=spawnRngContext;spawnRngContext=true;seedGR(h);try{return taggedBirth(key,fn)}finally{_gs=old;spawnRngContext=was;}}
const realMk=mkMon;mkMon=function(...args){const m=realMk(...args);const n=birthCounts[birthContext]=(birthCounts[birthContext]||0)+1;m.probeKey=birthContext+':'+n;m.probeBorn=G.ct||0;
 MET.spawns.push({time:G.ct||0,key:m.probeKey,id:m.id,k:m.k,hp:m.hp,spd:m.spd,size:m.sz,round:G.r,origin:birthContext});return m;};
const realStart=startRound;startRound=function(){const key='round:'+(G.r+1);const v=fixedSpawnRng(key,()=>realStart());
 MET.rounds.push({time:G.ct||0,round:G.r,spawnLeft:G.spawnLeft,spawnT:G.spawnT,wt:G.wt,boss:G.boss?.probeKey||null});return v;};
const waveSeq={};const realSpawn=spawnOne;spawnOne=function(){const n=waveSeq[G.r]=(waveSeq[G.r]||0)+1;return fixedSpawnRng('wave:'+G.r+':'+n,()=>realSpawn());};
const realBoss=bossSkill;bossSkill=function(m){MET.bossActions.push({time:G.ct,key:m.probeKey,skN:(m.skN||0)+1,p:m.p,hp:m.hp});
 return taggedBirth('boss:'+m.probeKey+':'+((m.skN||0)+1),()=>realBoss(m));};
function eligibleAnchors(m){if(!targetable(m))return[];const[x,y]=ppos(m.p),out=[];G.cells.forEach((c,i)=>{if(!c)return;const[a,b]=cellC(i);if((x-a)**2+(y-b)**2<=U[c.k].rng**2)out.push(i)});return out;}
const realSkill=castSkill;castSkill=function(i,sc,noAwk){const c=G.cells[i],azure=c.k==='u59',L=azure?G.mons.filter(targetable).slice().sort((a,b)=>b.p-a.p).slice(0,8):[];
 const before=L.map(m=>({m,key:m.probeKey,boss:!!m.boss,p:m.p,hp:m.hp,xy:ppos(m.p).slice(0,2),range:eligibleAnchors(m)}));
 const old=phaseTag;phaseTag=azure?'azureSignature':'otherActive';realSkill(i,sc,noAwk);phaseTag=old;
 if(azure)MET.signatures.push({time:G.ct,anchor:i,targets:before.map(q=>({key:q.key,boss:q.boss,pBefore:q.p,pAfter:q.m.p,
   hpBefore:q.hp,hpAfter:q.m.hp,xyBefore:q.xy,xyAfter:ppos(q.m.p).slice(0,2),rangeBefore:q.range,rangeAfter:eligibleAnchors(q.m),aliveAfter:q.m.hp>0,
   appliedLiveDistance:q.m.hp>0&&!q.boss?Math.max(0,q.p-q.m.p):0}))});};
const realGen=castGen;castGen=function(...args){const p=phaseTag;phaseTag='active';try{return realGen(...args)}finally{phaseTag=p}};
const realKill=kill;kill=function(m){MET.killCalls++;MET.kills.push({time:G.ct,key:m.probeKey,p:m.p,xy:ppos(m.p).slice(0,2),boss:!!m.boss,kind:phaseTag,byAnchor:m.lu??null});
 return taggedBirth('death:'+m.probeKey,()=>realKill(m));};
let currentImpact=null;const realHurt=hurt;hurt=function(m,...args){const hp=m.hp,shield=m.shield||0;const v=realHurt(m,...args);
 if(currentImpact){currentImpact.appliedHP+=Math.min(Math.max(0,hp),Math.max(0,hp-m.hp));currentImpact.appliedShield+=Math.max(0,shield-(m.shield||0));}return v;};
const realHit=hitShot;hitShot=function(s){MET.basicHitCalls++;const event={time:G.ct,shot:s.probeId,key:s.t.probeKey,k:s.k,anchor:s.i,p:s.t.p,hpBefore:s.t.hp,appliedHP:0,appliedShield:0};MET.impacts.push(event);
 const old=phaseTag,oldImpact=currentImpact;phaseTag='projectile';currentImpact=event;try{return realHit(s)}finally{phaseTag=old;currentImpact=oldImpact}};
const realUnits=unitTick;unitTick=function(dt){const count=G.shots.length;const old=phaseTag;phaseTag='unitTick';realUnits(dt);phaseTag=old;
 for(const s of G.shots.slice(count)){s.probeId=++shotSeq;MET.shots.push({id:s.probeId,time:G.ct,key:s.t.probeKey,unit:s.k,anchor:s.i,p:s.t.p,x:s.x,y:s.y,dm:s.dm});}};
const realMons=monTick;monTick=function(dt){const pre=G.mons.map(m=>({m,p:m.p})),old=phaseTag;phaseTag='monsterTick';realMons(dt);phaseTag=old;
 for(const q of pre){if(q.m.hp<=0)continue;const a=Math.max(0,Math.floor(q.p/PL)),b=Math.max(0,Math.floor(q.m.p/PL));if(b>a)
  MET.wraps.push({time:G.ct,key:q.m.probeKey,boss:!!q.m.boss,lap:b,pBefore:q.p,pAfter:q.m.p,xyBefore:ppos(q.p).slice(0,2),xyAfter:ppos(q.m.p).slice(0,2)});}};
endRun=function(win){MET.fail={time:G.ct,win:!!win,weight:monWeight(),round:G.r};state='over';};
globalThis.API={setup(){seedGR(SPEC.seed);newRun(1);G.mode='free';G.bench=1;G.r=SPEC.round-1;G.phase='wave';G.ct=0;
 const placements=[['u59',7],['u10',1],['u12',0],['u12',5],['u22',13],['u35',18],['u37',22]];if(SPEC.azure===2)placements.push(['u59',15]);
 for(const[k,i]of placements){const result=putUnit(i,k,true);if(result!==i)throw Error('Unexpected placement '+k+' '+i+' -> '+result);}
 calcBuffs();MET.allies=G.cells.flatMap((c,i)=>c?[{anchor:i,k:c.k,w:c.w||1,h:c.h||1,rate:unitRate(i),damage:unitDmg(i),range:U[c.k].rng,cd:c.cd}]:[]);
 startRound();return{cols:GCOL,rows:GROW,path:PATH,pathLength:PL,allies:MET.allies,B:JSON.parse(JSON.stringify(G.B)),initialStats:{round:G.r,startR:G.startR,wt:G.wt,spawnLeft:G.spawnLeft}};},
 boundary(kind){seedGR(20261207);newRun(1);G.mode='free';G.bench=1;G.phase='wave';G.r=kind==='boss'?10:1;G.ct=0;G.wt=999;G.spawnLeft=1;G.spawnT=0;
  putUnit(0,'u12',true);G.cells[0].cd=10;calcBuffs();let target;
  taggedBirth('boundaryInitial',()=>{for(let i=0;i<(kind==='boss'?79:99);i++){const m=mkMon('cat',1000,40,38);if(kind==='living_hidden'){m.inv=10;m.hid=10;}G.mons.push(m);if(!i)target=m;}
   if(kind==='boss'){const b=MAPS[0].pool[0],m=mkMon(b.img,1,30,62);m.boss=b;m.skT=5;m.armor=.1;m.fly=false;G.mons.push(m);G.boss=m;target=m;}else target.hp=target.mh=1;});
  const[x,y]=ppos(target.p);if(kind!=='living_hidden')G.shots.push({x,y,t:target,tx:x,ty:y,k:'u12',i:0,dm:2,spd:560,sz:24,raw:1});
  const before={arrayCount:G.mons.length,livingCount:G.mons.filter(m=>m.hp>0).length,weight:monWeight(),spawnLeft:G.spawnLeft,target:target.probeKey};
  this.step();const after={arrayCount:G.mons.length,livingCount:G.mons.filter(m=>m.hp>0).length,weight:monWeight(),livingWeight:G.mons.filter(m=>m.hp>0).reduce((n,m)=>n+(m.boss?20:1),0),
   hiddenLiving:G.mons.filter(m=>m.hp>0&&m.hid>0).length,invulnerableLiving:G.mons.filter(m=>m.hp>0&&m.inv>0).length,
   dead:G.mons.filter(m=>m.hp<=0).map(m=>({key:m.probeKey,boss:!!m.boss,hp:m.hp})),targetHp:target.hp,state,fail:MET.fail,kills:MET.kills,spawnCount:MET.spawns.length};
  return{kind,before,after};},
 duplicateDeath(){seedGR(20261207);newRun(1);G.mode='free';G.bench=1;G.phase='wave';G.r=1;G.ct=0;G.wt=999;G.spawnLeft=0;
  putUnit(0,'u59',true);const c=G.cells[0];c.cd=0;c.born=0;c.mana=90;c.cn=1;c.an=1;calcBuffs();
  const m=mkMon('cat',1,40,38);m.burn=1;m.bdm=1;G.mons.push(m);
  const before={hp:m.hp,burn:m.burn,kills:G.kills,coins:G.coins,energy:G.en||0,mana:c.mana,cn:c.cn,an:c.an};this.step();
  return{kind:'instantSignatureThenRemainingBurn',before,after:{hp:m.hp,remainingBurn:m.burn,kills:G.kills,uniqueDeaths:new Set(MET.kills.map(k=>k.key)).size,
   killEvents:MET.kills,attemptedKillCalls:MET.killCalls,deathCommittedFlag:!!m.probeDeathCommitted,coinDelta:G.coins-before.coins,energyDelta:(G.en||0)-before.energy,remainingEnemies:G.mons.length,mana:c.mana,cn:c.cn,an:c.an,signatureCalls:MET.signatures.length,state}};},
 normalControls(){seedGR(20261207);newRun(1);G.mode='free';G.bench=1;G.phase='wave';G.r=10;G.ct=0;G.wt=999;G.spawnLeft=0;
  putUnit(0,'u12',true);G.cells[0].cd=10;calcBuffs();const initialCoins=G.coins;
  const parent=mkMon('spider',1,46,38);G.mons.push(parent);hurt(parent,2,U.u12,0,true);
  const children=G.mons.filter(m=>m.child),childFlagsAtBirth=children.map(m=>!!m.probeDeathCommitted),afterParent={kills:G.kills,childCount:children.length};
  hurt(children[0],2,U.u12,0,true);const afterChild={kills:G.kills,totalChildCount:G.mons.filter(m=>m.child).length};
  const b=MAPS[0].pool[0],boss=mkMon(b.img,1,30,62);boss.boss=b;boss.skT=5;boss.armor=.1;G.mons.push(boss);G.boss=boss;hurt(boss,2,U.u12,0,true);
  monTick(1/30);return{afterParent,afterChild,childFlagsAtBirth,kills:G.kills,survivingChildren:G.mons.filter(m=>m.child&&m.hp>0).length,
   coinDelta:G.coins-initialCoins,gem:M.gem,tickets:M.tk.n,bossCount:G.st.bosses,bossCleared:G.boss===null,
   receiptCount:((M.rcv||{})[G.st.runTag]||[]).filter(x=>x==='b:10').length,deathClaimPresent:!!parent.probeDeathCommitted};},
 step(){if(state!=='play')return false;tick++;T=tick/30;logicStep(1/30);const w=monWeight(),living=G.mons.filter(m=>m.hp>0),lw=living.reduce((n,m)=>n+(m.boss?20:1),0);
  MET.weightArea+=w/30;MET.liveWeightArea+=lw/30;MET.maxWeight=Math.max(MET.maxWeight,w);MET.maxLivingWeight=Math.max(MET.maxLivingWeight,lw);
  if(w>=80)MET.secondsAt80+=1/30;if(w>=100)MET.secondsAt100+=1/30;if(lw>=80)MET.secondsLivingAt80+=1/30;if(lw>=100)MET.secondsLivingAt100+=1/30;MET.liveEnemySeconds+=living.length/30;
  for(const m of G.mons)if(m.hp>0)MET.rangePairSeconds+=eligibleAnchors(m).length/30;
  if(tick%30===0||state!=='play')MET.snapshots.push({time:G.ct,round:G.r,weight:w,live:G.mons.length,bosses:G.mons.filter(m=>m.boss).length,
   maxP:G.mons.length?Math.max(...G.mons.map(m=>m.p)):null,minP:G.mons.length?Math.min(...G.mons.map(m=>m.p)):null,
   enemies:G.mons.map(m=>({key:m.probeKey,p:m.p,xy:ppos(m.p).slice(0,2),hp:m.hp,boss:!!m.boss,eligible:eligibleAnchors(m)}))});
  return state==='play';},
 result(){return{trace:MET,end:{time:G.ct,round:G.r,state,kills:G.kills,coins:G.coins,rng:_gs>>>0,mons:G.mons.map(m=>({key:m.probeKey,hp:m.hp,mh:m.mh,p:m.p,boss:!!m.boss})),
  allies:G.cells.flatMap((c,i)=>c?[{anchor:i,k:c.k,attacks:c.ac||0,mana:c.mana,cn:c.cn||0,an:c.an||0,un:c.un||0}]:[])}};}};
`;
function make(spec,distance,original=false,fixes=false,nativeReceipts=false){
 const c=vm.createContext({SPEC:spec,PUSH_DISTANCE:distance,_gs:0,FINM:null,PID:null,aiming:false,drag:null,barDown:null,
   G:null,state:'play',T:0,IM:{},UNOP:new Set(),UART:new Set(),MVFX_CFG:{hitGap:.08},
   M:{un:owned.slice(),lv:Object.fromEntries(owned.map(k=>[k,1])),best:100,lowfx:true,dmgNum:'off',watch:true,deco:[],seenMon:{},seenBoss:{},tk:{n:0,g:0},gem:0,wld:{},
     cbFound:Object.fromEntries(Array.from({length:50},(_,i)=>['c'+i,1]))},
   performance:{now:()=>0},VR:()=>.5,gfxLv:()=>0,fmt:x=>String(x),auraCol:()=>'',fxT:()=>'',uElem:()=>null,
   skinOwnN:()=>0,gearBonus:()=>({}),decoV:()=>0,themeV:()=>0,eqv:()=>0,hval:()=>0,
   SFX:new Proxy({},{get:()=>noop}),saveMeta:noop,saveRun:noop,banner:noop,toast:noop,fx:noop,ring:noop,sparks:noop,txt:noop,monVfx:noop,
   bigFx:noop,bigSk:noop,skAura:noop,skPop:noop,fxAnim:noop,cutin:noop,ultPresent:noop,ultDecoCast:noop,ultSix:noop,ultHitQueue:()=>true,rm:noop,
   setTimeout:noop,coinFly:noop,eqKillDrop:noop,rcvOnce:()=>false,bgm:noop,vib:noop,forgeBoss:noop,LIFE:()=>({}),milestone:noop,
   jarRoundEnd:noop,qadd:noop,notify:noop,boom:noop,landImpact:noop,
   checkMissions:noop,heroTick:noop,autoTick:noop,tickHeroShots:noop,endRun:noop,
 });
 vm.runInContext(src.data+'\n'+(original?sourceFunctions:modified)+'\n'+(nativeReceipts?receiptFunctions:'')+'\n'+(fixes?minimalCandidate:'')+'\n'+instrumentation,c,{timeout:1500});
 return c;
}
function run(spec,distance,original=false,seconds=HORIZON){const c=make(spec,distance,original),initial=c.API.setup();
 for(let i=0;i<seconds*HZ;i++)if(!c.API.step())break;return{spec,distance,initial,...JSON.parse(JSON.stringify(c.API.result()))};}
function summarize(r){const t=r.trace,p=t.signatures.flatMap(s=>s.targets),live=p.filter(x=>x.aliveAfter&&!x.boss),paired=p.filter(x=>x.aliveAfter),died=p.filter(x=>!x.aliveAfter),uniqueKilled=new Set(t.kills.map(k=>k.key));
 const waveSpawns=t.spawns.filter(s=>s.origin.startsWith('wave:')||s.origin.startsWith('round:')).map(({id,...stable})=>stable);
 return{id:r.spec.id,push:r.distance,seconds:r.end.time,round:r.end.round,failed:!!t.fail,fail:t.fail,
  spawns:t.spawns.length,scheduledSpawnHash:sha(waveSpawns),kills:r.end.kills,uniqueKills:uniqueKilled.size,killCalls:t.killCalls,duplicateKillCalls:t.killCalls-uniqueKilled.size,
  survivors:r.end.mons.filter(x=>x.hp>0).length,bossSurvivors:r.end.mons.filter(x=>x.hp>0&&x.boss).length,maxWeight:t.maxWeight,meanWeight:t.weightArea/r.end.time,
  maxLivingWeight:t.maxLivingWeight,meanLivingWeight:t.liveWeightArea/r.end.time,secondsLivingAt80:t.secondsLivingAt80,secondsLivingAt100:t.secondsLivingAt100,
  secondsAtWeight80:t.secondsAt80,secondsAtWeight100:t.secondsAt100,rangePairSeconds:t.rangePairSeconds,
  basicLaunches:t.shots.length,basicImpacts:t.impacts.length,positiveDamageImpacts:t.impacts.filter(s=>s.appliedHP>0||s.appliedShield>0).length,
  azureLaunches:t.shots.filter(s=>s.unit==='u59').length,azureImpacts:t.impacts.filter(s=>s.k==='u59').length,
  signatureCasts:t.signatures.length,signatureTargetSlots:p.length,livePushedTargets:live.filter(q=>q.appliedLiveDistance>0).length,
  liveAppliedDistance:live.reduce((s,q)=>s+q.appliedLiveDistance,0),deadTargetCoordinateMoves:died.filter(q=>q.pAfter<q.pBefore).length,
  bossPushDistance:p.filter(q=>q.boss).reduce((s,q)=>s+Math.max(0,q.pBefore-q.pAfter),0),
  instantRangePairsEntered:paired.reduce((s,q)=>s+q.rangeAfter.filter(i=>!q.rangeBefore.includes(i)).length,0),
  instantRangePairsLeft:paired.reduce((s,q)=>s+q.rangeBefore.filter(i=>!q.rangeAfter.includes(i)).length,0),
  wrapCrossings:t.wraps.length,normalWrapCrossings:t.wraps.filter(w=>!w.boss).length,bossWrapCrossings:t.wraps.filter(w=>w.boss).length,
  leakedEnemies:null,leakExplanation:'R4 has a closed loop and no endpoint leak rule. Wraps do not remove enemies or damage a base.',
  combatRngCalls:t.combatRngCalls,spawnRngCalls:t.spawnRngCalls};}
const fixesOnly=process.argv.includes('--fixes-only');
if(fixesOnly){
 const comparisons=[];for(const fixes of [false,true]){
  const fresh=()=>make(SPECS[0],40,true,fixes,true).API;
  comparisons.push({variant:fixes?'candidate':'original',duplicateDeath:fresh().duplicateDeath(),normalThreshold:fresh().boundary('normal'),
   bossThreshold:fresh().boundary('boss'),livingHiddenThreshold:fresh().boundary('living_hidden'),normalSplitAndBossReceipt:fresh().normalControls()});
 }
 const [a,b]=comparisons;
 assert.equal(a.duplicateDeath.after.kills,2);assert.equal(b.duplicateDeath.after.kills,1);
 assert.equal(a.duplicateDeath.after.coinDelta,2);assert.equal(b.duplicateDeath.after.coinDelta,1);
 assert.ok(Math.abs(b.duplicateDeath.after.energyDelta-(.25+1.1/30))<1e-10);
 for(const key of ['normalThreshold','bossThreshold']){assert.equal(a[key].after.state,'over');assert.equal(b[key].after.state,'play');assert.ok(b[key].after.livingWeight<100);}
 for(const r of comparisons){assert.equal(r.livingHiddenThreshold.after.livingWeight,100);assert.equal(r.livingHiddenThreshold.after.state,'over');
  assert.equal(r.livingHiddenThreshold.after.hiddenLiving,99);assert.equal(r.livingHiddenThreshold.after.invulnerableLiving,99);
  assert.equal(r.normalSplitAndBossReceipt.afterParent.childCount,2);assert.deepEqual(Array.from(r.normalSplitAndBossReceipt.childFlagsAtBirth),[false,false]);
  assert.equal(r.normalSplitAndBossReceipt.afterChild.totalChildCount,2);assert.equal(r.normalSplitAndBossReceipt.survivingChildren,1);
  assert.equal(r.normalSplitAndBossReceipt.kills,3);assert.equal(r.normalSplitAndBossReceipt.gem,1);assert.equal(r.normalSplitAndBossReceipt.tickets,2);assert.equal(r.normalSplitAndBossReceipt.receiptCount,1);}
 const {deathClaimPresent:da,...normalA}=a.normalSplitAndBossReceipt,{deathClaimPresent:db,...normalB}=b.normalSplitAndBossReceipt;
 assert.equal(JSON.stringify(normalA),JSON.stringify(normalB));
 const report={scope:'Minimal two-change VM reference, not a source patch, whole-app validation or production fix.',
  sourceHashes:Object.fromEntries(Object.entries(src).map(([k,v])=>[k,sha(v)])),candidate:{deathGuard:'Claim per-monster probeDeathCommitted before original kill side effects',weight:'Sum hp>0 only; do not exclude hidden or invulnerable living monsters',rngChanged:false},
  nativeReceiptFunctions:['runTag','rcvPrune','rcvOnce','settleRec'],comparisons,
  gates:{duplicateDeathSideEffectsOnce:true,normal99AfterProjectileContinues:true,boss82AfterProjectileContinues:true,hiddenInvulnerableLiving100StillFails:true,normalSplitChildDeathAndBossReceiptPreserved:true},
  notValidated:['persistence of death flags in save/restore','all async callbacks and old-scene invalidation','every monster and skill','render/browser behavior','full production integration','post-repair Azure push balance']};
 fs.writeFileSync(path.join(__dirname,'death_fix_comparison_results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));process.exit(0);
}
const boundaryOnly=process.argv.includes('--boundary-only');
const boundaries=['normal','boss'].map(kind=>make(SPECS[0],40,true).API.boundary(kind));
const duplicateDeath=make(SPECS[0],40,true).API.duplicateDeath();
const boundaryOut={scope:'Constructed state boundaries, executing unchanged native R4 logicStep with real spawn/monster motion/projectile/hurt/kill/monWeight. Not a whole-app run.',
 sourceHashes:Object.fromEntries(Object.entries(src).map(([k,v])=>[k,sha(v)])),cases:boundaries,duplicateDeath};
fs.writeFileSync(path.join(__dirname,'defeat_boundary_results.json'),JSON.stringify(boundaryOut,null,2)+'\n');
if(boundaryOnly){console.log(JSON.stringify(boundaryOut));process.exit(0);}
const smoke=process.argv.includes('--smoke'),specs=smoke?SPECS.slice(0,1):SPECS,seconds=smoke?30:HORIZON;
const runs=[];for(const spec of specs)for(const d of [0,20,40]){const r=run(spec,d,false,seconds);runs.push(r);process.stderr.write(JSON.stringify(summarize(r))+'\n');}
// One genuine parity gate: unchanged source soda40 vs parameterized soda40.
const reference=run(specs[0],40,true,seconds),baseline=runs.find(r=>r.spec.id===specs[0].id&&r.distance===40);
assert.equal(sha(reference),sha(baseline),'40 must exactly match unchanged R4 source execution');
const out={scope:'Pinned R4 source-function execution with real movement, spawning, finite HP/deaths and projectile travel; not full app/browser/game balance validation.',
 sourceHashes:Object.fromEntries(Object.entries(src).map(([k,v])=>[k,sha(v)])),sourceSlices:slices,
 intervention:{onlyVariantParameter:'soda nonboss p decrement',distances:[0,20,40],currentA:40,newSevenSlotRulesApplied:false,originalFilesChanged:false},
 fixture:{seconds,tickHz:HZ,owned,levels:1,heroStats:0,gear:0,deco:0,growthCompletion:0,mode:'free',board:'native giant 6x4',
  initialState:'Native newRun(1), legal putUnit placements, advance round counter to requested observed round without claiming progression replay. No initial enemies; native startRound supplies waves.',
  spawnControl:'Native startRound/spawnOne are wrapped in independent deterministic spawn RNG contexts to keep exogenous waveform fixed across push variants. Native combat GR remains seeded but may consume different counts after outcomes diverge. Not full-app shared RNG parity.',
  executed:['logicStep','ppos','boardSetup','shapeOf/spanCells/putUnit','calcBuffs/colBonus','unitDmg/unitRate','unitTick/findTarget','hitShot','hurt/sigPre/sigPost/sigHit','sigTick','castNext/castGen/castSkill','AWK/awaken','monTick','mkMon/pickType/spawnOne/startRound','kill','bossSkill/bossSkillA','monWeight','GR'],
  omitted:['UI/render/audio','heroTick and hero projectiles','auto summons/merges','missions and their rewards','fruit physics/merges/finale','equipment drops and progression spending','reward persistence','browser input/orientation/pause/checkpoint'],
  immutableTargets:false,pathReset:false,instantProjectiles:false,killOrLeakSubstitution:false},
 parity:{unchanged40MatchesParameterized40:true,case:specs[0].id,seconds,canonicalHash:sha(reference)},defeatBoundaries:boundaries,duplicateDeath,
 summaries:runs.map(summarize),runs};
fs.writeFileSync(path.join(__dirname,smoke?'push_control_smoke.json':'push_control_results.json'),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({runs:runs.length,parity:out.parity,summaries:out.summaries}));
