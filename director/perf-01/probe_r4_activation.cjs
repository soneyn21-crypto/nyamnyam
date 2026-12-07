'use strict';
// This adapter requires a separately supplied R4 www folder. No source is bundled.
// It executes source rate/buff/attack/mana/rotation functions with declared stubs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {WeatherPressure}=require('./weather_pressure_model.cjs');
const root=process.argv[2];if(!root)throw Error('Usage: node probe_r4_activation.cjs /path/to/R4/www');
const data=fs.readFileSync(path.join(root,'data.js'),'utf8'),game=fs.readFileSync(path.join(root,'game.js'),'utf8');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const hashes={data:hash(data),game:hash(game)};
assert.equal(hashes.data,'d94dad7c6c910cc29f2f7454fcd343a89893bbeced4c46cf2a4493d811fa9d9a');
assert.equal(hashes.game,'0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693');
function between(a,b){const i=game.indexOf(a),j=game.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return game.slice(i,j);}
const body=[
 between('function shapeOf(k)','function spanCells'),
 between('function spanCells(i,w,h)','function occMap'),
 between('const adj=i=>','\n\n/*'),
 between('function cbHave(c)','function totalPower'),
 between('function calcBuffs(){','const grpOf'),
 between('function unitRate(i)','const sumCost'),
 between('function unitTick(dt)','function inArea'),
 between('function castNext(i)','const SFX_OF')
].join('\n');
const dc=vm.createContext({});vm.runInContext(data+'\nglobalThis.D={U,UD,BOARD_CFG,COMBOS,TAGS};',dc,{timeout:1000});
const D=JSON.parse(JSON.stringify(dc.D));
const slow=['u37','u35','u39','u48','u50','u52'];
const balanced=['u35','u02','u39','u10','u49','u21','u52','u22','u27','u48','u04','u50'];
const fast=['u12','u25','u27','u02','u10','u21'];
const boards=[{name:'legacy20',cols:5,rows:4,giant:false},{name:'giant24',cols:6,rows:4,giant:true},{name:'giant30',cols:6,rows:5,giant:true}];
function makeContext(board,growth,manaOverride,phase){
  const ctx=vm.createContext({GCOL:board.cols,GROW:board.rows,
    M:{un:D.UD.map(u=>u.id),lv:Object.fromEntries(D.UD.map(u=>[u.id,growth==='regular50_hero60'&&u.g<=4?50:1])),gem:0,cbFound:Object.fromEntries(D.COMBOS.map(c=>[c.id,1]))},
    G:{cells:Array(board.cols*board.rows).fill(null),mons:[{id:1,p:600,hp:1e12,inv:0}],shots:[],buffT:0,buffV:0,msSpd:0},
    castEvents:[],NC:()=>board.cols*board.rows,skinOwnN:()=>0,gearBonus:()=>({}),
    decoV:()=>0,themeV:()=>0,eqv:()=>0,hval:k=>k==='spd'&&growth!=='level1'?0.6:0,
    saveMeta:()=>{},banner:()=>{},toast:()=>{},SFX:{win:()=>{},shot:()=>{}},
    sigTick:()=>{},unitDmg:()=>1,findTarget:()=>({id:1,p:600,hp:1e12,inv:0}),ppos:p=>[100,100,0],
    cellC:i=>[i%board.cols*40,Math.floor(i/board.cols)*40],targetable:m=>m.hp>0,GR:()=>0.999999,
    UNOP:new Set(),AWK:()=>{throw Error('awakening not included in this held-state probe');}
  });
  vm.runInContext(data+'\nBOARD_CFG.giant='+JSON.stringify(board.giant)+';\n'+body+
    '\nfunction ulv(k){return M.lv[k]||1;}\nfunction castGen(i,s){castEvents.push({i,e:s.e,k:s.k,p:s.p});}\n'+
    'globalThis.A={U,adj,shapeOf,spanCells,calcBuffs,unitRate,unitTick,castNext};',ctx,{timeout:1000});
  ctx._phase=phase;ctx._manaOverride=manaOverride;
  return ctx;
}
function layout(ctx,board,composition,density,location){
  const cells=ctx.G.cells,occupied=new Set(),list=[];
  function put(k,anchor){const [w,h]=ctx.A.shapeOf(k),span=ctx.A.spanCells(anchor,w,h);if(!span||span.some(i=>occupied.has(i)))return false;
    span.forEach(i=>occupied.add(i));const id=list.length+1;
    cells[anchor]={k,w,h,cd:((anchor*17+ctx._phase*29)%50)/100,at:0,dis:0,web:0,born:0,mana:0,ac:0,st:1};
    list.push({id,unitId:k,anchor,width:w,height:h});return true;}
  const first=location==='center'?board.cols+2:0;assert.ok(put('u59',first));
  if(composition==='twoAzure')assert.ok(put('u59',first+board.cols));
  const pool=composition==='fast'?fast:composition==='balanced'?balanced:slow;
  const near=[...ctx.A.adj(first)],order=[...near,...Array.from({length:cells.length},(_,i)=>i).filter(i=>!near.includes(i))];
  let helpers=0,pi=0;for(const index of order){if(density==='partial'&&helpers>=2)break;if(put(pool[pi%pool.length],index)){helpers++;pi++;}}
  if(density==='full')assert.equal(occupied.size,cells.length);
  return{actors:list,usedCells:occupied.size};
}
const WINDOW_SEC=2,TICK_HZ=30,DURATION_SEC=120;
function run(board,composition,density,location,growth,manaOverride,lagTicks,phase){
  const ctx=makeContext(board,growth,manaOverride,phase),l=layout(ctx,board,composition,density,location);
  ctx.A.calcBuffs();const sourceMana=ctx.G.B.mana;if(manaOverride!==null)ctx.G.B.mana=manaOverride;
  const m=new WeatherPressure({cols:board.cols,rows:board.rows,tickHz:TICK_HZ,windowTicks:WINDOW_SEC*TICK_HZ,ccWindowTicks:WINDOW_SEC*TICK_HZ});
  for(const a of l.actors)m.addActor(a);m.addTarget({id:1});
  const byAnchor=new Map(l.actors.map(a=>[a.anchor,a])),azure=l.actors.filter(a=>a.unitId==='u59');
  const stats=azure.map(a=>({actorId:a.id,anchor:a.anchor,
    helpers:l.actors.filter(b=>a.id!==b.id&&ctx.A.adj(a.anchor).includes(b.anchor)).map(b=>({unitId:b.unitId,anchor:b.anchor,nominalRate:ctx.A.unitRate(b.anchor)})),
    nominalAzureRate:ctx.A.unitRate(a.anchor),casts:0,enhanced:0,chargesAtCast:[],castTicks:[],launched:0,fullTicks:0}));
  const sById=new Map(stats.map(s=>[s.actorId,s]));const pending=[];let seq=0,castSeq=0;
  for(let t=1;t<=TICK_HZ*DURATION_SEC;t++){
    m.advanceTo(t);const before=ctx.G.cells.map(c=>c?.ac||0);ctx.castEvents.length=0;ctx.G.shots.length=0;ctx.A.unitTick(1/TICK_HZ);
    // Source logicStep resolves unitTick/casts before the projectile loop.
    for(const ev of ctx.castEvents){if(ev.e!=='sig'||byAnchor.get(ev.i).unitId!=='u59')continue;
      const actor=byAnchor.get(ev.i),s=sById.get(actor.id);s.chargesAtCast.push(m.pressure.get(actor.id).length);s.castTicks.push(t);s.casts++;
      const c=m.commitSignature({seq:++castSeq,casterId:actor.id,targets:[1]});if(c.enhanced)s.enhanced++;m.retireCast(castSeq);
    }
    for(const a of l.actors){if(ctx.G.cells[a.anchor].ac===before[a.anchor])continue;
      const attack=++seq,accepted=m.launch({seq:attack,sourceId:a.id});if(sById.has(a.id))sById.get(a.id).launched++;
      if(accepted.accepted)pending.push({due:t+lagTicks,seq:attack});
    }
    while(pending.length&&pending[0].due<=t){const p=pending.shift();m.hit({seq:p.seq,hpDamage:1});m.retireAttack(p.seq);}
    for(const a of azure)if(m.pressure.get(a.id).length===m.cfg.charges)sById.get(a.id).fullTicks++;
  }
  return{phase,lagTicks,actors:l.actors,usedCells:l.usedCells,globalSpeed:ctx.G.B.gs,sourceMana,usedMana:ctx.G.B.mana,
    azure:stats.map(s=>({...s,enhancedFraction:s.casts?s.enhanced/s.casts:null,fullTimeFraction:s.fullTicks/(TICK_HZ*DURATION_SEC)}))};
}
let adjacencyPairs=0;for(const b of boards){const c=makeContext(b,'level1',null,0);for(let i=0;i<b.cols*b.rows;i++)for(let j=0;j<b.cols*b.rows;j++){
  assert.equal(WeatherPressure.legacyAdjacent(i,j,b.cols),c.A.adj(i).includes(j));adjacencyPairs++;
}}
const environments=[
 {name:'level1_mana0_control',growth:'level1',mana:0},
 {name:'level1_sourceMana',growth:'level1',mana:null},
 {name:'heroSpeed60_sourceMana',growth:'hero60',mana:null},
 {name:'regularLevel50_heroSpeed60_sourceMana',growth:'regular50_hero60',mana:null},
 {name:'regularLevel50_heroSpeed60_mana0_control',growth:'regular50_hero60',mana:0}
];
const scenarios=[];
for(const b of boards)for(const composition of ['slowLegendary','balanced','fast','twoAzure'])for(const density of ['partial','full'])for(const env of environments){
  const samples=[];for(const phase of [0,1,2,3])for(const lagTicks of [0,6])samples.push(run(b,composition,density,'center',env.growth,env.mana,lagTicks,phase));
  const castCount=samples.reduce((a,x)=>a+x.azure.reduce((b,s)=>b+s.casts,0),0),enhancedCount=samples.reduce((a,x)=>a+x.azure.reduce((b,s)=>b+s.enhanced,0),0);
  scenarios.push({board:b.name,composition,density,location:'center',environment:env.name,castCount,enhancedCount,enhancedFraction:enhancedCount/castCount,samples});
}
// Same full roster shifted to a corner: a placement counterexample, not an exhaustive search.
for(const b of boards)for(const composition of ['slowLegendary','balanced','fast','twoAzure'])for(const env of [environments[0],environments[1],environments[2]]){
  const samples=[];for(const phase of [0,1,2,3])for(const lagTicks of [0,6])samples.push(run(b,composition,'full','corner',env.growth,env.mana,lagTicks,phase));
  const castCount=samples.reduce((a,x)=>a+x.azure.reduce((b,s)=>b+s.casts,0),0),enhancedCount=samples.reduce((a,x)=>a+x.azure.reduce((b,s)=>b+s.enhanced,0),0);
  scenarios.push({board:b.name,composition,density:'full',location:'corner',environment:env.name,castCount,enhancedCount,enhancedFraction:enhancedCount/castCount,samples});
}
// Explicit mana-only sensitivity at 100% bonus. This is an artificial control, not an account forecast.
for(const b of boards)for(const composition of ['slowLegendary','fast','twoAzure']){
  const samples=[];for(const phase of [0,1,2,3])for(const lagTicks of [0,6])samples.push(run(b,composition,'partial','center','level1',1,lagTicks,phase));
  const castCount=samples.reduce((a,x)=>a+x.azure.reduce((b,s)=>b+s.casts,0),0),enhancedCount=samples.reduce((a,x)=>a+x.azure.reduce((b,s)=>b+s.enhanced,0),0);
  scenarios.push({board:b.name,composition,density:'partial',location:'center',environment:'synthetic_mana100_only_control',castCount,enhancedCount,enhancedFraction:enhancedCount/castCount,samples});
}
const out={experiment:'R4 source-function activation probe; not full combat',sourceHashes:hashes,
  constants:{N:6,WCombatSeconds:2,tickHz:TICK_HZ,durationCombatSeconds:DURATION_SEC,impactLagTicks:[0,6],initialCooldownPhaseSeeds:[0,1,2,3]},
  observations:{adjacencyPairsMatched:adjacencyPairs,scenarioCount:scenarios.length,sampleCount:scenarios.reduce((a,s)=>a+s.samples.length,0),sampledSignatureCount:scenarios.reduce((a,s)=>a+s.castCount,0)},
  scope:{executed:['data finalization','shapeOf','spanCells','adj','collection combo helpers','calcBuffs','unitRate','unitTick','castNext'],
    stubs:['always available target','each eligible launched primary attack eventually causes positive damage','0 or 0.2-second fixed impact lag','no source proc/chain/DoT credits','no skill damage, kills, enemy motion, range failure, dodge or invulnerability','sigTick disabled','castGen records only; active spell buffs and awakening not executed','gear, decorations and themes zero','no live auto-arrange, resource acquisition, frame scheduler or latest candidate'],
    levels:'all final R4 units owned at level 1; regular50 gives units of grade <=4 level50 and hero speed+60%; legal input sensitivity, not proof of obtainable progression or economy',
    warning:'Do not call these game DPS, balance, win rate, real-player enhancement rate, fun acceptance or release passing.'},scenarios};
fs.writeFileSync(path.join(__dirname,'r4_activation_results.json'),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify(out.observations));
console.log(JSON.stringify(scenarios.map(s=>({board:s.board,comp:s.composition,density:s.density,loc:s.location,env:s.environment,casts:s.castCount,enhancedPercent:Math.round(s.enhancedFraction*10000)/100})),null,2));
