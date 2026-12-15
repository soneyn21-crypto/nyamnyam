// horde1216 시뮬: balance1214.js 와 같은 자동 플레이(턴제·자동 합성·actAI), 살아있는 적 분포까지 기록.
([n,count,offset,horde,params])=>{
 const out=[];
 mode='solo';economy='kill';playing=false;ended=false;paused=false;modal=false;
 if(globalThis.horde1216){horde1216.enabled=!!horde;if(params)Object.assign(horde1216,params)}
 if(!stdTurn.on()||!autoMergeEnabled)throw Error('Turn mode and auto merge required');
 const decision=s=>[s.cooks,s.coins,s.merges,s.totalRolls,s.rerollCount,s.exchanged,s.claimed.length,s.jokerQueue.length,!!s.offer].join();
 for(let i=offset;i<offset+count;i++){
  const seed=(20261214+Math.imul(i,2654435761))>>>0;
  const s=player=Object.assign(state(seed),{stageNo:Math.ceil(n/10),levelNo:(n-1)%10+1,recipeDeck:[]});
  stdTurn.prepare(s);
  let fight=0,ge60=0,ge100=0,peak=0,sum=0,steps=0,spawned=0;
  const seen=new Set();let hpSum=0;
  while(s.status==='live'){
   if(stdTurn.phase==='prep'){
    for(let j=0;j<48;j++){const key=decision(s);actAI(s);combineReady(s);if(key===decision(s))break}
    stdTurn.start();
   }
   step(s,.1,false);
   if(s.adHold){s.adHold=false;s.status='lost';document.querySelectorAll('dialog.adRevive').forEach(d=>{d.close();d.remove()})}
   if(s.offer||s.jokerQueue.length)actAI(s);
   const a=s.enemies.length;
   for(const e of s.enemies)if(!seen.has(e.uid)){seen.add(e.uid);hpSum+=e.max}
   if(stdTurn.phase==='fight'){fight++;sum+=a;if(a>=60)ge60++;if(a>=100)ge100++}
   peak=Math.max(peak,a);
   if(++steps>8000)throw Error('Stalled '+n+' t='+s.time.toFixed(1)+' alive='+s.enemies.length+' phase='+stdTurn.phase+' wave='+s.wave);
  }
  out.push([+(s.status==='won'),peak,+(sum/Math.max(1,fight)).toFixed(1),+(ge60/Math.max(1,fight)).toFixed(3),+(ge100/Math.max(1,fight)).toFixed(3),seen.size,defeatLimit(),Math.round(hpSum)]);
 }
 return out;
}
