n=>{
 beginGame('solo');if(modal)close();playing=false;paused=false;ended=false;modal=false;economy='kill';
 const s=player=Object.assign(state(20261214),{stageNo:Math.ceil(n/10),levelNo:(n-1)%10+1,recipeDeck:[]});
 stdTurn.prepare(s);
 document.body.dataset.stage=String(s.stageNo);paintStageEdges(s.stageNo,s.levelNo,mode);
 for(let i=0;i<40;i++){actAI(s);combineReady(s)}
 if(n>1){
 s.wave=n===50?5:4;s.time=n===50?144:108;s.nextSpawn=s.time+.4;s.turnExtra=3;
 for(let i=0;i<10;i++){s.board[i]=makeUnit(dish(['friedEgg','steak','sushi','pizza','soup'][i%5]),2,0);spawn(s,['normal','armor','fast'][i%3]);s.enemies.at(-1).d=i/12}
 }
 s.claimed=["first","full","wave4"];s.jokerQueue=[];s.offer=null;modal=false;
 render();stdTurn.start();playing=true;speed=1;render();
 window.checkState=()=>[s.time,s.cooks,s.enemies.length,modal,stdTurn.phase]
}
