// Diagnostic only. Isolate rear-line salvo scaling before movement, misses and armor.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(203)
 init();G.level=33;G.stars=16;G.cycle=2
 const data=[]
 for(const n of [20,88,108,188,284,285,500,1000,1640]){
  G.units=[];G.shots=[];G.barrage=0;G.round=0
  const line=Array.from({length:n},()=>spawn(1,0,0,-1,true))
  const [front,rear]=ranks(line)
  volley(rear,[spawn(2,200,0)])
  const total=G.shots.reduce((sum,s)=>sum+s.d,0)
  data.push({army:n,camp:n-front.length-rear.length,front:front.length,rear:rear.length,shots:G.shots.length,attackMultiples:Math.round(total/line[0].dmg*100)/100})
 }
 console.table(data)
}
