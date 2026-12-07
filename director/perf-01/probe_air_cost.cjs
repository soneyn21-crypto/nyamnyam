'use strict';
// Narrow source-function fixture: immortal stationary targets, immediate shots,
// deterministic non-proc RNG. This is not the game or a win-rate simulator.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {AirLane}=require('./air_lane_model.cjs');
const sourceRoot=process.argv[2];if(!sourceRoot)throw Error('Usage: node probe_air_cost.cjs /path/to/R4/www [--quick]');
const data=fs.readFileSync(path.join(sourceRoot,'data.js'),'utf8'),game=fs.readFileSync(path.join(sourceRoot,'game.js'),'utf8');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
assert.equal(sha(data),'d94dad7c6c910cc29f2f7454fcd343a89893bbeced4c46cf2a4493d811fa9d9a');
assert.equal(sha(game),'0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693');
function get(a,b,s=game){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return s.slice(i,j);}
const functions=[get('const ulv=id=>','// ---------- 캐릭터'),get('function shapeOf(k)','function occMap'),get('const adj=i=>','\n\n/*'),
  get('function cbHave(c)','function totalPower'),get('function calcBuffs(){','const grpOf'),get('const upgMul=g=>','const upgCost'),
  get('function unitDmg(i)','const sumCost'),get('function targetable(m)','function findTarget'),get('function unitTick(dt)','function inArea'),
  get('function inArea(x,y,r)','function sigTick'),get('function hurt(m,dm,u,ci,force)','function kill'),
  get('const AWKN=','function awkFx'),get('function castSkill(i,sc,noAwk)','function towerClear'),
  get('function castNext(i)','function applyProcs'),get('function applyProcs(u,m,dm,ci,x,y)','\n\n/*')].join('\n');
const dc=vm.createContext({});vm.runInContext(data+';globalThis.D={U,UD};',dc);const D=JSON.parse(JSON.stringify(dc.D));
const HZ=30,SECONDS=120,noop=()=>{};
function make(spec,variant,armorCoverage='none'){
 const mons=Array.from({length:spec.targets},(_,i)=>({id:i+1,p:1000+i,hp:1e12,mh:1e12,boss:spec.boss,inv:0,hid:0,fly:false,armor:0,ar:0,hit:0,sz:30,stun:0,slow:0,burn:0,psn:0}));
 const ctx=vm.createContext({GCOL:spec.cols,GROW:spec.rows,CW:296/spec.cols,CH:290/spec.rows,NC:()=>spec.cols*spec.rows,
  M:{un:D.UD.map(u=>u.id),lv:Object.fromEntries(D.UD.map(u=>[u.id,spec.growth==='regular50'&&u.g<=4?50:1])),gem:0,lowfx:true,dmgNum:'off',watch:true,cbFound:Object.fromEntries(Array.from({length:30},(_,i)=>['c'+i,1]))},
  G:{cells:Array(spec.cols*spec.rows).fill(null),mons,shots:[],fx:[],pools:[],bolts:[],voids:[],buffT:0,buffV:0,msSpd:0,coins:0,ct:0,st:{}},
  state:'play',T:0,PL:1396,IM:{},UNOP:new Set(),UART:new Set(),MT:{},MVFX_CFG:{hitGap:.08},performance:{now:()=>0},
  skinOwnN:()=>0,gearBonus:()=>({}),decoV:()=>0,themeV:()=>0,eqv:()=>0,hval:k=>k==='spd'&&spec.growth==='regular50'?.6:0,
  growNow:()=>0,DM:()=>1,sigTick:noop,findTarget:()=>mons[0],ppos:p=>[100,100,0],cellC:i=>[i%spec.cols*40,Math.floor(i/spec.cols)*40],
  GR:()=>.999999,VR:()=>.999999,gfxLv:()=>0,fmt:x=>String(x),auraCol:()=>'',fxT:()=>'',uElem:()=>null,
  SFX:new Proxy({},{get:()=>noop}),saveMeta:noop,banner:noop,toast:noop,fx:noop,ring:noop,sparks:noop,txt:noop,monVfx:noop,bigFx:noop,bigSk:noop,
  skAura:noop,skPop:noop,fxAnim:noop,cutin:noop,ultPresent:noop,ultDecoCast:noop,ultSix:noop,ultHitQueue:()=>true,rm:noop,
  setTimeout:noop,kill:()=>{throw Error('fixture target died');},later:noop,
  totals:{all:0,basic:0,active:0,signature:0,enhancementDamage:0,hurtCalls:0,signatureCalls:0,enhancedCalls:0,baseCalls:0,extraDistance:0,extraApplications:0,maxAzureShotDamage:0,byUnit:{},byAnchor:{}},phaseTag:'basic',castLog:[],tick:0,castSeq:0,cc:new Map()});
 vm.runInContext(data+'\nBOARD_CFG.giant='+JSON.stringify(spec.cols!==5)+';\n'+functions+
 '\nglobalThis.A={U,shapeOf,spanCells,calcBuffs,unitDmg,unitRate,unitTick,castGen,castSkill,hitShot,AWK};',ctx,{timeout:1000});
 const actors=[],helpers=[],azure=[],occupied=new Set();let id=0;
 function put(k,anchor,w,h,helper=false){if(!w)[w,h]=ctx.A.shapeOf(k);const span=ctx.A.spanCells(anchor,w,h);assert.ok(span&&!span.some(i=>occupied.has(i)));span.forEach(i=>occupied.add(i));
   const a={id:++id,unitId:k,anchor,w,h};actors.push(a);if(helper)helpers.push(a);if(k==='u59')azure.push(a);
   ctx.G.cells[anchor]={k,w,h,cd:((anchor*17)%50)/100,at:0,dis:0,web:0,born:0,mana:0,ac:0,st:1};return a;}
 const w=spec.cols===5?1:spec.orientation==='vertical'?1:2,h=spec.cols===5?1:spec.orientation==='vertical'?2:1;
 assert.deepEqual([w,h].sort(),Array.from(ctx.A.shapeOf('u59')).sort());
 for(let j=0;j<spec.azureCount;j++)put('u59',spec.cols+2+(j?(spec.orientation==='vertical'?2:spec.cols):0),w,h);
 const temp=new AirLane({cols:spec.cols,rows:spec.rows});
 for(const a of azure)for(const [index,anchor] of temp.airflow(a).entries())put(spec.pair[index],anchor,1,1,true);
 if(spec.density==='full'){const fill=['u35','u37','u39','u52'];let p=0;for(let i=0;i<ctx.G.cells.length;i++)if(!occupied.has(i))put(fill[p++%fill.length],i,1,1);}
 if(variant==='air')for(const a of helpers)ctx.G.cells[a.anchor]=null;
 const air=new AirLane({cols:spec.cols,rows:spec.rows});for(const a of actors)if(variant!=='air'||!helpers.includes(a))air.add(a);
 if(variant==='air')for(const a of azure)air.reserve(a.id);
 const byAnchor=new Map(actors.map(a=>[a.anchor,a]));ctx.air=air;ctx.byAnchor=byAnchor;ctx.isAir=variant==='air';ctx.A.calcBuffs();
 const baselineStats={gd:ctx.G.B.gd,gs:ctx.G.B.gs,mana:ctx.G.B.mana,boss:ctx.G.B.boss,crit:ctx.G.B.crit,
  units:actors.filter(a=>ctx.G.cells[a.anchor]).map(a=>({unitId:a.unitId,anchor:a.anchor,dmg:ctx.A.unitDmg(a.anchor),rate:ctx.A.unitRate(a.anchor),isRemovedSupport:helpers.includes(a)}))};
 ctx.baselineStats=baselineStats;ctx.armorCoverage=armorCoverage;ctx.supportAnchors=helpers.map(a=>a.anchor);
 vm.runInContext(`
 const realHurt=hurt;hurt=function(m,dm,u,ci,force){const before=m.hp;realHurt(m,dm,u,ci,force);const applied=before-m.hp;
   totals.all+=applied;totals[phaseTag]+=applied;totals.hurtCalls++;if(u)totals.byUnit[u.id]=(totals.byUnit[u.id]||0)+applied;if(ci!=null)totals.byAnchor[ci]=(totals.byAnchor[ci]||0)+applied;};
 const realSkill=castSkill;castSkill=function(i,sc,noAwk){const c=G.cells[i],isAzure=c.k==='u59';let enhanced=false;
   if(isAzure){totals.signatureCalls++;if(isAir)enhanced=air.signature({seq:++castSeq,casterId:byAnchor.get(i).id,validTarget:G.mons.some(targetable)}).enhanced;
     if(enhanced)totals.enhancedCalls++;else totals.baseCalls++;}
   const targets=isAzure?G.mons.filter(targetable).slice().sort((a,b)=>b.p-a.p).slice(0,8):[];
   const old=phaseTag,before=totals.all;phaseTag=isAzure?'signature':'active';realSkill(i,(sc||1)*(enhanced?1.25:1),noAwk);phaseTag=old;
   if(enhanced){totals.enhancementDamage+=(totals.all-before)/5;
    for(const t of targets){if(t.boss||t.hp<=0)continue;let q=(cc.get(t.id)||[]).filter(x=>x.tick>tick-60);const remain=Math.max(0,40-q.reduce((s,x)=>s+x.d,0));const d=Math.min(20,remain,Math.max(0,t.p));
     if(d>0){t.p-=d;q.push({tick,d});cc.set(t.id,q);totals.extraDistance+=d;totals.extraApplications++;}}}
   if(isAzure)castLog.push({tick,anchor:i,enhanced,actualDamage:totals.all-before});};
 const realGen=castGen;castGen=function(i,s){const old=phaseTag;phaseTag='active';realGen(i,s);phaseTag=old;};
 globalThis.A.step=function(){tick++;G.ct=tick/30;G.buffT=Math.max(0,G.buffT-1/30);for(let j=0;j<G.mons.length;j++){const m=G.mons[j];m.p=1000+j;m.ar=armorCoverage==='all'?4:armorCoverage==='one'&&j===0?4:0;}
   phaseTag='basic';unitTick(1/30);for(const shot of G.shots){if(shot.k==='u59')totals.maxAzureShotDamage=Math.max(totals.maxAzureShotDamage,shot.dm);hitShot(shot);}G.shots=[];};
 globalThis.A.singleSignature=function(){phaseTag='signature';castSkill([...byAnchor.keys()].find(i=>G.cells[i]?.k==='u59'),1,true);};
 `,ctx,{timeout:1000});
 return ctx;
}
function run(spec,variant,armorCoverage='none'){
 const c=make(spec,variant,armorCoverage);for(let t=0;t<HZ*SECONDS;t++)c.A.step();
 const total={...JSON.parse(JSON.stringify(c.totals)),signatureSeconds:c.castLog.map(e=>e.tick/HZ),stats:c.baselineStats,supportAnchors:Array.from(c.supportAnchors),
  replacedAzureBurnLossUpper:SECONDS*.3*c.totals.maxAzureShotDamage,
  azureAttacks:c.G.cells.filter(x=>x&&x.k==='u59').reduce((s,x)=>s+x.ac,0)};
 return total;
}
const boards=[{name:'legacy20',cols:5,rows:4},{name:'giant24',cols:6,rows:4},{name:'giant30',cols:6,rows:5}];
const pairs=[{pairName:'low_armor',pair:['u12','u12']},{pairName:'utility',pair:['u10','u22']},{pairName:'slow_legend',pair:['u35','u37']},{pairName:'global_speed',pair:['u49','u50']}];
const quick=process.argv.includes('--quick'),specs=[];
for(const p of pairs)for(const target of [{targets:1,boss:true},{targets:1,boss:false},{targets:8,boss:false}])
 specs.push({...boards[1],...p,azureCount:1,density:'partial',growth:'level1',...target,orientation:'horizontal'});
// Predeclared stop set: representative full boards, growth/two-owner sensitivity,
// and rotation. Stop after this set; do not enumerate every possible composition.
if(!quick){
 for(const b of boards)for(const p of pairs)for(const target of [{targets:1,boss:true},{targets:8,boss:false}])
  specs.push({...b,...p,azureCount:1,density:'full',growth:'level1',...target,orientation:'horizontal'});
 for(const azureCount of [1,2])for(const p of [pairs[0],pairs[3]])for(const target of [{targets:1,boss:true},{targets:8,boss:false}])
  specs.push({...boards[1],...p,azureCount,density:'full',growth:'regular50',...target,orientation:'horizontal'});
 for(const b of boards.filter(b=>b.cols===6))for(const azureCount of [1,2])
  specs.push({...b,...pairs[3],azureCount,density:'full',growth:'level1',targets:8,boss:false,orientation:'vertical'});
}
const observations=[];for(const [index,spec] of specs.entries()){
 const normal=run(spec,'normal'),air=run(spec,'air');
 const armorMax=spec.pairName==='low_armor'?run(spec,'normal','all'):null;
 const damageDifference=air.all-normal.all;
 const supportDirectDamage=normal.supportAnchors.reduce((sum,i)=>sum+(normal.byAnchor[i]||0),0);
 const otherCoreLossWithoutBoost=normal.all-supportDirectDamage-(air.all-air.enhancementDamage);
 observations.push({spec,normal,air,damageDifference,relativeCoreDifference:damageDifference/normal.all,
  supportDirectDamage,otherCoreLossWithoutBoost,opportunityCostWithoutBoost:supportDirectDamage+otherCoreLossWithoutBoost,
  damageDifferenceWithFullArmorCoverage:armorMax?air.all-armorMax.all:null,armorFullCoverageBaseline:armorMax?armorMax.all:null,
  replacedBurnOnlyDifferenceInterval:[damageDifference-normal.replacedAzureBurnLossUpper,damageDifference],
  provisionalBurnBreakEvenShareOfUpper:damageDifference>0?damageDifference/normal.replacedAzureBurnLossUpper:null,
  fixedTraceRequiredSigMultiplier:air.enhancementDamage>0?1.25+(normal.all-air.all)/(air.enhancementDamage/.25):null,
  decisionScope:'Controlled non-proc core damage, including real active buffs and awakening. Armor-all is a coverage envelope, not proc uptime. Burn interval varies only the removed Azure burn and is not a total-game bound. No actual win rate.'});
 if(index%20===0)process.stderr.write('measured '+(index+1)+'/'+specs.length+'\n');
}
const coefficientObservations=[];for(const targets of [1,2,8])for(const boss of [false,true]){
 const spec={...boards[1],...pairs[0],azureCount:1,density:'partial',growth:'level1',targets,boss,orientation:'horizontal'};
 const c=make(spec,'normal');const dm=c.A.unitDmg(8);c.A.singleSignature();coefficientObservations.push({targets,boss,unitDmg:dm,sm:5,totalDamage:c.totals.all,hurtCalls:c.totals.hurtCalls,ratioToUnitDmg:c.totals.all/dm,bossBonus:c.G.B.boss});
}
const out={scope:'R4 controlled source execution, not full gameplay, real DPS, balance passing or win rate.',sourceHashes:{data:sha(data),game:sha(game)},durationCombatSeconds:SECONDS,tickHz:HZ,
 fixture:{alwaysValidTargets:true,immortalTargets:true,clusteredTargets:true,positionsForAreaChecks:'ppos is fixed to [100,100,0] for every target',enemyPathPositionsResetEveryTick:true,projectiles:'immediate hit after unitTick',rng:.999999,
 executed:['calcBuffs','unitDmg','unitRate','unitTick','castNext','castGen','castSkill','AWK/awaken','hitShot','hurt','sigPre/sigPost/sigHit','applyProcs'],
 omitted:['real target travel/range/waves/HP deaths','sigTick timed passives','DoT ticking','actual armor proc uptime','economic progress','live automation and latest engine'],
 enabled:'Real active bless/buff duration and awakening modify subsequent source attacks and casts; source snapshots use final data.',
 bounds:'No strict total-game damage bound. Core difference and all-target armor coverage envelope are conditional. Missing burn/proc/control/economy value remains unpriced.'},coefficientObservations,observations};
const file=quick?'cost_preflight.json':'air_cost_results.json';fs.writeFileSync(path.join(__dirname,file),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({cases:observations.length,positiveCore:observations.filter(o=>o.damageDifference>0).length,negativeCore:observations.filter(o=>o.damageDifference<0).length,coefficientObservations}));
