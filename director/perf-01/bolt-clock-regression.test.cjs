const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'game.js','utf8');
function part(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a,start);return source.slice(a,b);}
const actualFunctions=part('function update(dt){','\nfunction logicStep(dt)')+'\n'+part('function drawBolts(pdt){','\nfunction drawPillars(')+'\n'+part('function drawPSFx(){','\n\nconst GLOW=');
function run({speed=1,hitStop=0,events,frames=120}){
 let frame=0,phase='',visualRandomCalls=0,gameRandomCalls=0,invalidCoordinates=0,emitted=0,maxAlive=0,lastAliveFrame=-1,firstExpiredFrame=null;
 const strokes={seeded:0,legacy:0},perFrame=[],gradient={addColorStop(){}};
 const ctx=new Proxy({}, {get(t,k){if(k in t)return t[k];if(k==='createRadialGradient')return()=>gradient;if(k==='stroke')return()=>{strokes[phase]++};return(...a)=>{invalidCoordinates+=a.filter(x=>typeof x==='number'&&!Number.isFinite(x)).length;};},set(t,k,v){t[k]=v;return true;}});
 const G={hs:0,flash:0,shake:0,pwT:1e9,fx:[],txt:[],bolts:[],lpT:0,coins:777,mons:[{hp:100}],st:{kills:4}};
 const queue=events.map(e=>({frame:e.frame,bolts:e.bolts.map(b=>({...b})),sent:false}));
 const box=vm.createContext({G,M:{},T:0,speed,state:'play',cx:ctx,notifyTick(){},tutTick(){},suikaTick(){},VR(){visualRandomCalls++;return .5},GR(){gameRandomCalls++;return .5},
  logicStep(){for(const e of queue)if(!e.sent&&e.frame<=frame){e.sent=true;G.bolts.push(...e.bolts);emitted+=e.bolts.length;G.hs=hitStop;}}
 });
 vm.runInContext(actualFunctions,box);const initialState=JSON.stringify({coins:G.coins,mons:G.mons,st:G.st});
 for(frame=0;frame<frames;frame++){
  box.update(1/60);phase='legacy';box.drawPSFx();
  const pdt=vm.runInContext('Math.min(.05,Math.max(0,T-(G.lpT==null?T:G.lpT)))',box);G.lpT=box.T;
  phase='seeded';box.drawBolts(pdt);maxAlive=Math.max(maxAlive,G.bolts.length);
  if(G.bolts.length)lastAliveFrame=frame;else if(emitted&&firstExpiredFrame===null)firstExpiredFrame=frame;
  perFrame.push(G.bolts.map(b=>({seeded:Number.isFinite(b.seed),t:b.t})));
 }
 assert.equal(JSON.stringify({coins:G.coins,mons:G.mons,st:G.st}),initialState,'effect lifecycle changed account/damage fixtures');
 assert.equal(gameRandomCalls,0,'effect lifecycle consumed combat RNG');assert.equal(invalidCoordinates,0,'non-finite canvas coordinates');
 return{emitted,maxAlive,lastAliveFrame,firstExpiredFrame,remaining:G.bolts.length,strokes,visualRandomCalls,gameRandomCalls,invalidCoordinates,perFrame};
}
const bolt=(seed=12.5)=>({x:200,y:288,t:0,seed});
const legacy=()=>({x:240,y:288,t:.35});
const rows=[];let passed=0;
function test(name,options,check){const r=run(options);check(r);assert.equal(r.remaining,0,'effects remained after drain');passed++;const{perFrame,...summary}=r;rows.push({name,...summary});}
for(const speed of [1,3])for(const hitStop of [0,.1])test(`seeded speed${speed} stop${hitStop}`,{speed,hitStop,events:[{frame:0,bolts:Array.from({length:speed},(_,i)=>bolt(12.5+i))}]},r=>{
 assert.equal(r.emitted,speed);assert.equal(r.firstExpiredFrame,19);assert.equal(r.visualRandomCalls,0);assert.equal(r.strokes.legacy,0);assert.equal(r.strokes.seeded,speed*19*3);
});
for(const hitStop of [0,.1])test(`zero seed stop${hitStop}`,{hitStop,events:[{frame:0,bolts:[bolt(0)]}]},r=>{
 assert.equal(r.firstExpiredFrame,19);assert.equal(r.strokes.seeded,57);assert.equal(r.strokes.legacy,0);assert.equal(r.visualRandomCalls,0);
});
for(const speed of [1,3])for(const hitStop of [0,.1])test(`legacy speed${speed} stop${hitStop}`,{speed,hitStop,events:[{frame:0,bolts:[legacy()]}]},r=>{
 assert.equal(r.strokes.seeded,0);assert.ok(r.strokes.legacy>0);assert.ok(r.visualRandomCalls>0);
 const seconds=r.firstExpiredFrame/60;assert.ok(seconds>=.35+hitStop-1e-9&&seconds<=.35+hitStop+2/60+1e-9);
 assert.ok(r.perFrame[0][0].t===.35);assert.ok(r.perFrame[18].some(b=>!b.seeded&&b.t>0));
});
for(const speed of [1,3])test(`mixed queue speed${speed}`,{speed,hitStop:.1,events:[{frame:0,bolts:[bolt(0),bolt(19),legacy()]}]},r=>{
 assert.equal(r.strokes.seeded,114);assert.ok(r.strokes.legacy>0);
 assert.equal(r.perFrame[19].filter(b=>b.seeded).length,0);assert.equal(r.perFrame[19].filter(b=>!b.seeded).length,1);
});
for(const speed of [1,3]){
 const burstSize=8*speed,events=Array.from({length:30},(_,e)=>({frame:e*12,bolts:Array.from({length:burstSize},(_,i)=>bolt(e*100+i))}));
 test(`repeated synthetic ultimate bursts speed${speed}`,{speed,hitStop:.1,events,frames:480},r=>{
  assert.equal(r.emitted,30*burstSize);assert.ok(r.maxAlive<=2*burstSize);assert.ok(r.lastAliveFrame<=events.at(-1).frame+20);assert.equal(r.visualRandomCalls,0);assert.equal(r.strokes.legacy,0);
 });
}
console.log(JSON.stringify({tests:rows.length,passed,failed:rows.length-passed,method:'actual update/drawPSFx/drawBolts with synthetic logicStep emissions and mocked canvas; not FPS or full combat verification',rows},null,2));
