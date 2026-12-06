const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'game.js','utf8');
function part(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a,start);return source.slice(a,b);}
const functions=part('function update(dt){','\nfunction logicStep(dt)')+'\n'+part('function drawBolts(pdt){','\nfunction drawPillars(')+'\n'+part('function drawPSFx(){','\n\nconst GLOW=');
function scenario(speed,hitStop){
 let strokes=0,visualRandomCalls=0,gameRandomCalls=0,logicCalls=0,emitted=false,initialLogicSteps=0;
 const gradient={addColorStop(){}};
 const ctx=new Proxy({}, {get(t,k){if(k in t)return t[k];if(k==='createRadialGradient')return()=>gradient;if(k==='stroke')return()=>{strokes++};return()=>{};},set(t,k,v){t[k]=v;return true;}});
 const G={hs:0,flash:0,shake:0,pwT:1e9,fx:[],txt:[],bolts:[],lpT:0,coins:777,mons:[{hp:100}],st:{kills:4}};
 const box=vm.createContext({G,M:{},T:0,speed,state:'play',cx:ctx,notifyTick(){},tutTick(){},suikaTick(){},VR(){visualRandomCalls++;return .5},GR(){gameRandomCalls++;return .5},
   logicStep(){logicCalls++; if(emitted)return; initialLogicSteps++;G.bolts.push({x:200,y:288,t:0,seed:12.5+initialLogicSteps});if(initialLogicSteps===speed){emitted=true;G.hs=hitStop;}}
 });
 vm.runInContext(functions,box);
 const beforeState=JSON.stringify({coins:G.coins,mons:G.mons,st:G.st});let after2Seconds;
 for(let f=0;f<600;f++){
  box.update(1/60);box.drawPSFx();
  const pdt=vm.runInContext('Math.min(.05,Math.max(0,T-(G.lpT==null?T:G.lpT)))',box);G.lpT=box.T;box.drawBolts(pdt);
  if(f===119)after2Seconds={remaining:G.bolts.length,ages:G.bolts.map(b=>b.t)};
 }
 assert.equal(JSON.stringify({coins:G.coins,mons:G.mons,st:G.st}),beforeState);
 return {speed,hitStop,realSeconds:10,emitted:initialLogicSteps,after2Seconds,after10Seconds:{remaining:G.bolts.length,ages:G.bolts.map(b=>b.t)},strokes,visualRandomCalls,gameRandomCalls,gameStateUnchanged:true};
}
const rows=[];for(const speed of [1,3])for(const hs of [0,.1])rows.push(scenario(speed,hs));
console.log(JSON.stringify(rows,null,2));
