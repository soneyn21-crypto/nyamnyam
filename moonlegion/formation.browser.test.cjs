// Compare front/rear order and position with and without the formation cache.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8758/')
  const stats=await p.evaluate(benchmark)
  assert.ok(stats.every(x=>x.checks>30))
  console.log('Uncached / cached formation parity, milliseconds for 240 stationary roster updates',stats)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
function benchmark(){
 function original(list){
  rankCache.delete(G)
  return ranks(list)
 }
 muted=true;Math.random=rng(572);init();G.units=[];G.level=33;G.stars=16;G.cycle=2
 const army=Array.from({length:1500},(_,i)=>spawn(i%256,0,0,-1,true))
 for(let i=0;i<army.length;i++){
  if(i%28===1)army[i].boss=true
  if(i%36===2)army[i].alpha=true
 }
 const results=[]
 for(const n of [88,89,320,1500]){
  let checks=0
  const clone=army.slice(0,n)
  const compare=()=>{
   H.x+=.125;H.y-=.25
   const deployed=ranks(clone.slice()),members=deployed.flat()
   if(members.length!==Math.min(commandLimit(),clone.length)||deployed[0].length>FRONT||deployed[1].length>REAR||
    new Set(members).size!==members.length||members.some(u=>u.reserve)||clone.filter(u=>!u.reserve).length!==members.length||
    deployed[0].some(u=>u.rear)||deployed[1].some(u=>!u.rear))throw Error('Invalid deployment')
   const got=deployed.map(list=>list.map(u=>[u.id,u.rear,u.x,u.y]))
   const want=original(clone).map(list=>list.map(u=>[u.id,u.rear,u.x,u.y]))
   if(JSON.stringify(want)!==JSON.stringify(got))throw Error('Rotation '+n+' '+G.time)
   checks++
  }
  for(const t of [0,.1,7.99,8,8.01,21,24,67.1,120,156,563]){
   G.time=t;compare();compare()
   clone.push(clone.shift());compare()
   clone[42].alpha=!clone[42].alpha;compare()
   clone[20].boss=!clone[20].boss;compare()
   const temp=clone.pop();compare();clone.push(temp);compare()
   clone[18]={...clone[18]};compare()
  }
  const samples=[[],[]]
  let score
  for(let t=0;t<11;t++)for(const index of t%2?[1,0]:[0,1]){
   const select=index?ranks:original
   let total=0,start=performance.now()
   for(let j=0;j<240;j++){
    H.x+=.25;H.y-=.25
    const [active,rear]=select(clone)
    total+=active[j%active.length].id+(rear[j%rear.length]?.id||0)
   }
   const dt=performance.now()-start
   if(score!==undefined&&total!==score)throw Error('Bench parity')
   score=total
   if(t>1)samples[index].push(dt)
  }
  const [before,after]=samples.map(list=>+list.sort((a,b)=>a-b)[4].toFixed(2))
  results.push({n,checks,before,after})
 }
 return results
}
