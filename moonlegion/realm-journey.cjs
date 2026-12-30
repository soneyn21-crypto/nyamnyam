// Continuous 32-district playthrough. The driver only moves through portals,
// chooses training, follows targets and presses combat or recovery controls.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/realms'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(+process.argv[2]||17);init();G.auto=true;armed=true
 const build=process.argv[3]||'mixed',fast=process.argv.includes('--fast'),hz=fast?14:30
 // For quick paired balance probes only, skip intermediate writes. The
 // default journey uses the live save path. Both end on a cold load.
 const commit=save
 if(fast)save=()=>{}
 let first757
 for(let w=0;w<8;w++)for(let j=0;j<4;j++){
  let n=w*4+j
  assert(Realm.gate(n),Realm.sites[n].name+' '+Realm.block())
  let from=G.time,first=G.lost,deaths=0
  for(let t=0;t<hz*300;t++){
   if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf([0,5,6,4][G.level%4])))}
   if(mode==='defeat'&&++deaths<3){returnToCamp();armed=true}
   if(mode!=='play'){console.log(mode);break}
   if(sparePoints()&&build!=='none')invest((build==='hero'?0:build==='army'?2:G.level%4>1?2:0)+G.level%2)
   let b=Realm.danger()
   if(Realm.progress(n).wins){
    if(!Realm.block()&&G.time-G.realm.reward.at>2)break
   }else if(!G.march)Realm.follow()
   if(G.units.some(u=>!u.good&&u.hp>0&&dist(u,H)<190)){
     keys.KeyJ=true
     if(b&&dist(H,b)<200&&channel(b))use(1)
     if(!b||dist(b,H)<240)use(2)
     if(H.hp<.7*H.max)use(3)
     if(G.charge>99)ultimate()
     if(G.sortieReady<=G.time)launchSortie()
   }else keys.KeyJ=false
   update(1/hz)
   if(first757==null&&G.kills>=757){first757=G.lost;console.log('milestone',G.kills,'losses',first757)}
  }
  console.log(n,G.kills,G.lost,Realm.line(),Realm.sites[n].name,types[Realm.sites[n].k],Math.round(G.time-from),'s, lost',G.lost-first,'falls',deaths)
  assert.equal(Realm.progress(n).wins,1,Realm.sites[n].name)
 assert(!G.camps.some(c=>c.won))
 assert(G.history[Realm.sites[n].k]>0)
 }
 assert.equal(Realm.found(),32)
 save=commit
 assert(Realm.gate(-1))
 assert(!saveFailed)
 init(true)
 assert.equal(mode,'play')
 assert(!G.realm&&!G.camps.some(c=>c.won))
 assert.equal(Realm.found(),32)
 console.log('PASS 32 field bosses, return and reload. Level',G.level,'kills',G.kills,'lost',G.lost,'seconds',G.time)
}
