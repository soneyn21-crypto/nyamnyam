// Verify order identity, legacy state and safe level transitions.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 clear:()=>disk.clear(),getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(256)
 init()
 assert.equal(G.auto,false)
 G.auto=true;G.order=1;save();init(true)
 assert.equal(G.auto,true);assert.equal(G.order,1)
 // A single ordinary unit, no veteran escort. Side shells do not threaten it.
 const u=spawn(1,0,0,-1,true)
 G.units=[u]
 const enemy=spawn(1,40,0)
 warn(enemy,0,0,90,20,1.5)
 G.siege=[{side:true,x:0,y:0,r:90,t:.01}]
 for(let order=0;order<3;order++){
  G.order=order
  G.blasts[0].t=.851;assert.equal(!!formationDanger(u),order===2)
  G.blasts[0].t=.85;assert.equal(formationDanger(u),G.blasts[0])
  G.blasts[0].t=.1;assert.equal(formationDanger(u),G.blasts[0])
 }
 G.blasts=[];G.siege=[]
 const troop=[],knight=[],guard=[]
 for(let i=0;i<3;i++){
  G.order=i;enemy.max=enemy.hp=1e5;hurt(enemy,1000,u);troop.push(enemy.max-enemy.hp)
  enemy.hp=enemy.max;hurt(enemy,1000,H);knight.push(enemy.max-enemy.hp)
  H.hp=H.max;H.inv=0;hurt(H,100,enemy);guard.push(H.max-H.hp)
 }
 assert.ok(troop[0]>troop[1]&&troop[1]>troop[2])
 assert.ok(knight.every(n=>n===knight[0]))
 assert.ok(guard[0]===guard[2]&&guard[1]<guard[0])
 G.order=1;u.x=600;H.inv=0;H.hp=H.max;hurt(H,100,enemy)
 assert.equal(H.max-H.hp,guard[0])
 init()
 const boss=G.units.find(b=>b.boss&&!b.good)
 boss.hp=boss.max*.5
 status(boss,'재생',10);const before=boss.hp
 for(let i=0;i<60;i++){G.time+=1/60;magicTick(boss,1/60);heal(boss,5);assert.equal(boss.hp,before)}
 const recruited=spawn(1,25,0,-1,true,true)
 recruited.hp=recruited.max*.5
 status(recruited,'재생',3);magicTick(recruited,1)
 assert.ok(recruited.hp>recruited.max*.5)
 // XP is not spent until the warning clears. Old saves already on a card
 // preserve both incoming hits and get a real input window after the card.
 G.xp=need();const xp=G.xp
 warn(boss,0,0,90,20,.01);levelCheck();assert.equal(mode,'play');assert.equal(G.xp,xp)
 const blast=G.blasts.pop()
 const shell={side:false,x:0,y:0,r:90,t:.01,s:1}
 G.siege.push(shell);levelCheck();assert.equal(mode,'play');assert.equal(G.xp,xp)
 G.siege=[];levelCheck();assert.equal(mode,'level')
 G.blasts.push(blast);G.siege.push(shell);save();init(true)
 uiTime=1;choose(0)
 assert.equal(mode,'play');assert.equal(G.level,2)
 assert.ok(G.blasts[0].t>=.85&&G.siege[0].t>=.85)
 console.log('Orders, shared evasion, legacy auto, boss HP, queued XP and legacy warning OK',troop,knight,guard)
}
