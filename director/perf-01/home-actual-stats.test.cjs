const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const original = fs.readFileSync(process.argv[2], 'utf8');
const game = fs.readFileSync('game.js','utf8'), eq = fs.readFileSync('eq.js','utf8');
function sliceSource(text,start,end){const a=text.indexOf(start),b=text.indexOf(end,a);assert.ok(a>=0&&b>a);return text.slice(a,b);}
const actualStats=sliceSource(game,'const ulv=','// v104 성장 비용')+'\n'+sliceSource(game,'const PMUL=','function totalPower')+'\n'+game.split('\n').find(s=>s.startsWith('const wgr='))+'\n'+game.split('\n').find(s=>s.startsWith('const MONLY='))+'\n'+game.split('\n').find(s=>s.startsWith('const skinOwnN='))+'\n'+sliceSource(eq,'const EQS=','function eqRollGrade')+'\n'+game.split('\n').find(s=>s.startsWith('const WMUL='))+'\n'+eq.split('\n').filter(s=>s.startsWith('const petLv=')||s.startsWith('const myPet=')).join('\n')+'\n'+original.split('\n').find(s=>s.startsWith('function idleHit'));
const candidate = fs.readFileSync(process.argv[3], 'utf8');
function run(text, changeStats, targetless) {
  const start = text.indexOf('function stageAnim(st)'), end = text.indexOf('\nfunction play()', start);
  assert.ok(start>=0 && end>start);
  let now=0, nextId=1, seed=23, randomCalls=0, bonusCalls=0, saves=0, statBonus=0;
  const queue = new Map(), snapshots=[], keys=['u01','u02','u03','u04','u05'];
  const math = Object.create(Math); math.random=()=>{randomCalls++; seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296;};
  const ctx = new Proxy({}, {get(t,k){return k in t?t[k]:(()=>{});},set(t,k,v){t[k]=v;return true;}});
  const elements=[];
  const makeElement = name => {const e={name,isConnected:true,style:{},classList:{toggle(){}},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:360,height:240})};elements.push(e);return e;};
  const st={appendChild(){},getBoundingClientRect:()=>({width:360,height:240})};
  const M={idle:{st:1,k:0,bank:0,last:1000000,max:1},tk:{n:0},un:keys.slice(),lv:Object.fromEntries(keys.map(k=>[k,2])),skins:[],hero:{hatk:2},wpn:{pat:1},heroJob:'pat',heroSex:'m',pet:'p1',pets:{p1:1},inv:[{u:'helm1',s:'helm',g:2,lv:1}],eq:{helm:'helm1'}};
  const globals={M,Math:math,Date:{now:()=>1000000+now},performance:{now:()=>now},devicePixelRatio:2,state:'home',
    document:{createElement:makeElement},MT:{cat:{}},IMRAW:{ms_cat:{width:1}},IM:{},IDLE_K:10,
    U:Object.fromEntries(keys.map(k=>[k,{g:1,dmg:10,rate:1,sp:'normal'}])),WMUL:[1],HERO_FAR:1,
    SKIN_B:.01,COMBOS:[{need:['u01','u02'],b:{gd:.05},min:2}],JOBS:[{id:'pat',sk:[{n:'a'},{n:'b'},{n:'c'}],c:'#fff'}],PETS:[{id:'p1',b:{atk:.1}}],
    idleTeam:()=>keys,cardPower:()=>10,eqv:()=>0,colBonus:()=>{bonusCalls++;return{gd:statBonus};},
    hval:()=>0,wgr:()=>0,myJob:()=>({sk:[{n:'a'},{n:'b'},{n:'c'}],c:'#fff'}),heroSheet:()=>null,
    idleHP:s=>Math.round(30*1.16**(s-1))*(s%10===0?10:1),idleRW:s=>Math.ceil(1+s*.4),
    fmt:x=>String(Math.floor(x)),src:x=>x,toast2(){},saveMeta(){saves++;snapshots.push(JSON.stringify(M));},
    setTimeout(){},requestAnimationFrame(fn){const id=nextId++;queue.set(id,fn);return id;},
    au(){},tone(){},unitDeco(){},SFX:{coin(){}},popFx(){},
  };
  globals.idleHit=k=>Math.max(1,globals.cardPower(k)*.1*(1+(globals.colBonus().gd||0)+globals.eqv('atk')));
  if(targetless) globals.idleHP=()=>1e12;
  const box=vm.createContext(globals);vm.runInContext(actualStats+'\n'+text.slice(start,end)+'\nglobalThis.runStage=stageAnim',box);const actualBonus=box.colBonus;box.colBonus=()=>{bonusCalls++;return actualBonus();};box.runStage(st);
  for(let i=0;i<900;i++) {now+=1000/60;if(changeStats&&i===300){M.lv.u01=5;M.inv[0].lv=3;M.pets.p1=2;vm.runInContext('eqDirty()',box);}const q=[...queue.values()];queue.clear();q.forEach(fn=>fn(now));}
  return {state:JSON.stringify(M),randomCalls,snapshots,bonusCalls,saves};
}
for(const changeStats of [false,true]) {
  const before=run(original,changeStats), after=run(candidate,changeStats);
  assert.equal(after.state,before.state);assert.equal(after.randomCalls,before.randomCalls);assert.deepEqual(after.snapshots,before.snapshots);
  assert.ok(after.bonusCalls<before.bonusCalls*.2);
  console.log(JSON.stringify({scenario:changeStats?'unit/equipment/pet stats change with actual cache invalidation':'actual stats functions and gear cache',frames:900,beforeBonusCalls:before.bonusCalls,afterBonusCalls:after.bonusCalls,accountStateEqual:true,saveSequenceEqual:true,randomCallsEqual:true}));
}
