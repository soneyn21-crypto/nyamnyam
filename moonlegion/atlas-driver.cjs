// Continues the same simulation after liberation. No imported saves, edited
// stats, warp coordinates, advance quest flags or rewards in this driver.
function atlasJourney(){
 function tick(){
  armed=true;update(1/15);effects=[]
  if(mode==='defeat')throw Error('Fell at '+JSON.stringify(G.raid))
 }
 function waitClear(){
  for(let i=0;i<220&&travelBlock();i++)tick()
  assert.equal(travelBlock(),'')
 }
 const start=G.time
 for(let k=0;k<=24;k++){
  if(k<24&&k%6>2&&k%6!==5)continue
  waitClear()
  if(k<24){
   if(chapter!==floor(k/6))assert.ok(changeProvince(floor(k/6)))
   const a=waypoints[chapter][k%6]
   if(!G.travel.seen[k]){
    marchTo(a);G.march.trip=true
    for(let i=0;i<600&&!G.travel.seen[k];i++)tick()
    assert.ok(G.travel.seen[k])
   }
  }
  waitClear()
  assert.ok(startTrial(k,1),trialLock(k)||travelBlock())
  let checked=false
  for(let f=0;f<15*160&&mode==='play';f++){
   const q=G.raid
   const dest=q.beacon||nearest(H,G.units.filter(u=>u.trial&&!(q.lock&&u.elder)),2000)||q
   const d=dist(H,dest),a=ang(H,dest)
   keys.KeyJ=true;pad.x=d>37?cos(a):0;pad.y=d>37?sin(a):0
   if(q.beacon&&q.rule===4&&!G.cd[1]&&d<205)use(1)
   if(!G.cd[2]&&G.units.some(u=>u.trial&&dist(H,u)<202))use(2)
   if(G.charge>=100&&!q.lock&&q.state==='battle')ultimate()
   if(!G.cd[3]&&H.hp<H.max*.7)use(3)
   if(!checked&&q.lock){
    save();init(true);assert.ok(G.raid.lock);checked=true
   }
   tick()
  }
  assert.equal(mode,'report',JSON.stringify(G.raid))
  assert.equal(cleared(k),1)
  assert.equal(sigilRank(sigilOf(k)),1)
  assert.equal(G.kills+2,friends().length+G.lost)
  console.log(trials[k],G.trialReport.duration,'s',G.stars,'stars',G.lost,'fallen',friends().length,'living',round(H.hp),'HP')
  delete G.trialReport;mode='play';save()
 }
 init(true)
 assert.equal(keysWon(),4);assert.equal(G.stars,17);assert.ok(G.legendEnd)
 console.log('Ending and reload',G.time-start,'sec of act II, total',G.time,'sec')
}
