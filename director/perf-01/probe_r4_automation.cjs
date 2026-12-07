'use strict';
// Direct, narrowly stubbed execution of supplied R4 functions; no source bundled.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2];if(!root)throw Error('Usage: node probe_r4_automation.cjs /path/to/R4/www');
const data=fs.readFileSync(path.join(root,'data.js'),'utf8'),game=fs.readFileSync(path.join(root,'game.js'),'utf8');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
assert.equal(hash(game),'0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693');
function get(a,b){const i=game.indexOf(a),j=game.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return game.slice(i,j);}
const functions=[get('function spanCells(i,w,h)','function ownerAt'),get('function spanFree(i,w,h,ign)','function findSpan'),
get('function freeSlot(){','function emptyCell'),get('function mergePairs(commit=false)','function unlockFirst'),get('function arrange(quiet)','\n\n/*')].join('\n');
function fixture(){const c=vm.createContext({GCOL:6,GROW:4,NC:()=>24,G:{cells:Array(24).fill(null),coins:0,wait:[]},M:{},
  sellVal:()=>20,cellC:()=>[0,0],fx:()=>{},txt:()=>{},notify:()=>{},deckOf:()=>['eligible'],
  canUnlockFirst:()=>false,unlockFirst:()=>false,waitPush:()=>{throw Error('unexpected waiting unit');}});
  vm.runInContext(data+'\n'+functions+'\nglobalThis.A={freeSlot,mergePairs,arrange};',c);return c;}
const checks=[];function check(name,fn){const evidence=fn();checks.push({name,result:'observed-as-asserted',evidence});}
check('unlocked low-grade charging support can be sold by the existing full-board cleanup',()=>{
  const c=fixture();c.G.cells[8]={k:'u59',w:2,h:1};c.G.cells[14]={k:'u12',st:1};
  const sold=c.A.freeSlot();assert.equal(sold,14);return{soldAnchor:sold};});
check('locking only the helper does not protect its relationship to an unlocked Azure',()=>{
  const c=fixture(),azure={k:'u59',w:2,h:1},helper={k:'u12',st:1,lock:true};c.G.cells[8]=azure;c.G.cells[14]=helper;c.A.arrange(true);
  const moved=c.G.cells.findIndex(x=>x===azure);assert.equal(moved,0);assert.equal(c.G.cells[14],helper);
  assert.ok(Math.abs(moved%6-14%6)>1||Math.abs(Math.floor(moved/6)-Math.floor(14/6))>1);
  return{azureBefore:8,azureAfter:moved,helperAnchor:14,adjacencyLost:true};});
check('both protected instances preserve their anchors while unprotected duplicate pairs remain mergeable',()=>{
  const c=fixture(),azure={k:'u59',w:2,h:1,lock:true},helper={k:'u12',st:1,lock:true};
  c.G.cells[8]=azure;c.G.cells[14]=helper;c.G.cells[20]={k:'u12',st:1};c.G.cells[21]={k:'u12',st:1};
  const pairs=JSON.parse(JSON.stringify(c.A.mergePairs()));assert.ok(pairs.some(p=>p[0]===20&&p[1]===21));assert.ok(pairs.every(p=>!p.includes(14)));
  c.A.arrange(true);assert.equal(c.G.cells[8],azure);assert.equal(c.G.cells[14],helper);
  return{protectedAnchors:[8,14],unprotectedDuplicatePair:[20,21]};});
check('locking one support does not immunize every copy from cleanup',()=>{
  const c=fixture();const helper={k:'u12',st:1,lock:true};c.G.cells[14]=helper;c.G.cells[20]={k:'u12',st:1};
  const sold=c.A.freeSlot();assert.equal(sold,20);assert.equal(c.G.cells[14],helper);return{protectedAnchor:14,soldDuplicateAnchor:20};});
const result={scope:'Four direct R4 helper-function observations with isolated state and presentation stubs; not full autoTick, forge, live mode or latest candidate validation.',sourceHashes:{data:hash(data),game:hash(game)},count:checks.length,checks};
fs.writeFileSync(path.join(__dirname,'r4_automation_results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
