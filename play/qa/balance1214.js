// Runs synchronously inside an isolated page. Presentation timers do not advance.
([n,count,offset,contract,tactical])=>{
 const out=[];
 mode='solo';economy='kill';playing=false;ended=false;paused=false;modal=false;
 if(!stdTurn.on()||!autoMergeEnabled)throw Error('Turn mode and auto merge required');
 const decision=s=>[s.cooks,s.coins,s.merges,s.totalRolls,s.rerollCount,s.exchanged,
                    s.claimed.length,s.jokerQueue.length,!!s.offer].join();
 for(let i=offset;i<offset+count;i++){
  const seed=(20261214+Math.imul(i,2654435761))>>>0;
  const s=player=Object.assign(state(seed),{stageNo:Math.ceil(n/10),levelNo:(n-1)%10+1,recipeDeck:[]});
  stdTurn.prepare(s);
  let income=0,elapsed=0,boss=0,peak=0,round=0,coins=s.coins;
  // Count credits even when a draw spends them in the same simulation step.
  Object.defineProperty(s,'coins',{get:()=>coins,set:v=>{income+=Math.max(0,v-coins);coins=v}});
  if(contract)s.claimed=['first','full','wave4'];
  while(s.status==='live'){
   if(stdTurn.phase==='prep'){
    round++;
    if(contract&&round===4&&contract!=='none'){
     s.offer={choices:[JOKERS.find(j=>j.id===contract)]};
     if(!applyJoker(s,contract))throw Error('Ineligible contract '+contract);
    }
    for(let j=0;j<48;j++){
     const key=decision(s);
     actAI(s);combineReady(s);
     if(key===decision(s))break;
    }
    if(tactical){
     const order=[7,12,6,11,8,13,2,17,1,3,16,18,5,10,9,14,0,4,15,19];
     const units=s.board.filter(Boolean).sort((a,b)=>attackPower(b)-attackPower(a));
     s.board.fill(null);
     units.forEach((unit,k)=>s.board[order[k]]=unit);
    }
    stdTurn.start();
   }
   step(s,.1,false);
   if(s.offer||s.jokerQueue.length)actAI(s);
   if(s.wave===5){
    peak=Math.max(peak,s.enemies.length);
    if(s.enemies.some(e=>e.type==='boss'))boss++;
   }
   if(++elapsed>3400)throw Error('Stalled battle '+n+' seed '+seed);
  }
  const units=s.board.filter(Boolean);
  out.push([+(s.status==='won'),100-s.enemies.length,units.reduce((v,u)=>v+u.grade,0)/units.length,
            income,boss/10,peak,s.peakEnemies,round,s.merges,s.cooks]);
 }
 return out;
}
