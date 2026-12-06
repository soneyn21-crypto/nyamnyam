const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const oldText = fs.readFileSync(process.argv[2], 'utf8');
const newText = fs.readFileSync(process.argv[3], 'utf8');
function section(text, from, to) {
  const a=text.indexOf(from), b=text.indexOf(to,a+from.length);
  assert.ok(a>=0 && b>a, `missing source boundary ${from}`);
  return text.slice(a,b);
}
const monsFunction = s => section(s,'function drawMons(){','\nfunction drawShots()');
const pathFunction = section(oldText,'const PATH=','\n// ── 판 칸');
function drawMonsters(source, count, quality, status) {
  const calls=[];let positionCalls=0;
  const ctx=new Proxy({}, {get(t,k){if(k in t)return t[k];return (...a)=>calls.push([k,...a]);},set(t,k,v){calls.push(['set',k,v]);t[k]=v;return true;}});
  const mons=Array.from({length:count},(_,i)=>({
    id:i,img:'m'+i,p:i%7===0?100:(i*193.75)%1396-24,t:i*.13,sz:28+(i%4)*3,hp:50,mh:100,
    hit:status&&i%3===0?.12:0,fs:status&&i%13===0?.5:0,hj:status&&i%17===0?.2:0,
    inv:status&&i%6===0?1:0,hid:status&&i%11===0?1:0,frz:status&&i%5===0?1:0,
    slow:status&&i%8===0?1:0,shield:status&&i%9===0?20:0,shMax:30,
    ar:status&&i%10===0?1:0,burn:status&&i%12===0?1:0,psn:status&&i%14===0?1:0,
    stun:status&&i%4===0?1:0,boss:status&&i%19===0?{name:'boss'}:null
  }));
  const initial=JSON.stringify(mons);
  const box=vm.createContext({G:{mons,B:{reveal:true}},M:{},MART:new Set(mons.filter((_,i)=>i%2).map(m=>m.img)),BOSS:{},IM:{},cx:ctx,T:2,JT:470,
    gfxLv:()=>quality,jy:y=>y,cell:(...a)=>calls.push(['cell',...a]),fitImg:(...a)=>calls.push(['image',...a]),label:(...a)=>calls.push(['label',...a])});
  vm.runInContext(pathFunction+'\n'+monsFunction(source),box);
  const ppos=box.ppos;box.ppos=(p)=>{positionCalls++;return ppos(p);};box.drawMons();
  assert.equal(JSON.stringify(mons),initial,'rendering mutated monsters');
  return {calls,positionCalls};
}
let compared=0,summary=[];
for(const n of [0,1,20,40,80,99]) for(const q of [1,3]) for(const status of [false,true]) {
  const a=drawMonsters(oldText,n,q,status),b=drawMonsters(newText,n,q,status);
  assert.deepEqual(b.calls,a.calls,`drawing changed: n=${n},q=${q},status=${status}`);
  if(n>1)assert.ok(b.positionCalls<a.positionCalls,'no reduction in path calculations');
  compared++;
  if(n===80&&q===3)summary.push({monsters:n,status,beforePathCalls:a.positionCalls,afterPathCalls:b.positionCalls,drawingCommandsEqual:true});
}
function canvasRun(source) {
  let fills=0;
  const cx={setTransform(){},fillRect(){fills++;}};
  const events={};const cv={width:824,height:1830,style:{},addEventListener(k,fn){events[k]=fn;}};
  const noop=()=>{};
  const box=vm.createContext({cx,cv,G:null,state:'home',M:{autoq:false,gq:'hi'},W:400,H:760,EX:0,JB:676,BAR:[],DPR:2,S:1,OX:0,OY:0,DPRMAX:3,QCAP:{hi:3},idlePainted:false,T:1,
    innerWidth:412,innerHeight:915,devicePixelRatio:2,document:{getElementById:()=>null}});
  for(const k of ['drawBg','drawHud','drawUltDeco','drawUnits','drawReadyTop','drawMons','drawMonVfx','drawShots','drawPSFx','drawPuzzle','drawBossBar','drawFx','drawCutin','drawMinis','drawUlt','drawBar','drawCoinFly','drawUltPres','drawNotify','drawTut'])box[k]=noop;
  vm.runInContext(section(source,'function fit(){','\n\n/* ---------- 그림')+'\n'+section(source,'function draw(){','\n/* ---------- 입력'),box);
  const restoreLine=source.split('\n').find(l=>l.startsWith("cv.addEventListener('contextrestored'"));
  if(restoreLine)vm.runInContext(restoreLine,box);
  for(let i=0;i<120;i++)box.draw();
  const idleFills=fills;box.fit();box.draw();const resizeFills=fills-idleFills;
  box.state='play';box.G={shake:0,flash:0,bwarn:0,phase:'wave',cnt:0};
  for(let i=0;i<120;i++)box.draw();const playFills=fills-idleFills-resizeFills;
  box.state='home';for(let i=0;i<120;i++)box.draw();const returnFills=fills-idleFills-resizeFills-playFills;
  const sofar=fills;events.contextrestored?.();box.draw();const restoredFills=fills-sofar;
  return {idleFills,resizeFills,playFills,returnFills,restoredFills};
}
const before=canvasRun(oldText),after=canvasRun(newText);
assert.equal(after.idleFills,1);assert.equal(after.resizeFills,1);assert.equal(after.playFills,120);assert.equal(after.returnFills,1);
assert.equal(after.restoredFills,1);
assert.equal(before.idleFills,120);assert.equal(before.playFills,after.playFills);
console.log(JSON.stringify({monsterRenderCases:compared,allDrawingCommandsEqual:true,monsterStateUnchanged:true,summary,idleCanvas:{before,after}},null,2));
