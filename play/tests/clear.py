"""Seeded turn combat. python tests/clear.py URL trials first last"""
from swarm import *

RUN="""([level,n])=>{
 economy='kill';playing=false;autoMergeEnabled=true;
 window.stdBeforeLose=()=>false;
 worldJourney.clearedCount=()=>level-1;
 mergeAIAvailable=s=>{const q=bestAutoPair(s);return q&&merge(s,q.a,q.b,q.p)};
 // Suppress presentation only. Keep combat, economy, offers, preparation and overtime.
 queueHit=()=>({loss:0});queuePose=()=>{};battleMoment=()=>{};
 const wins=[];
 for(let j=0;j<n;j++){
  const s=player=state((20261212+Math.imul(j,2654435761))>>>0);
  s.stageNo=Math.ceil(level/30);s.levelNo=(level-1)%30+1;
  stdTurn.prepare(s);
  for(let k=0;k<3400&&s.status==='live';k++){
   if(stdTurn.phase==='prep'){
    for(let a=0;a<35;a++){
     const before=[s.coins,s.hand,s.cooks,s.merges,s.offer,s.joker,s.rerolled,s.exchanged];
     actAI(s);combineReady(s);
     if(before.every((v,i)=>v===[s.coins,s.hand,s.cooks,s.merges,s.offer,s.joker,s.rerolled,s.exchanged][i]))break;
    }
    if(!s.cooks)break;
    stdTurn.start();
   }
   step(s,.1,false);
  }
  if(s.status==='live')throw Error('stalled clock at '+level);
  wins.push([s.status,s.cooks,s.kills,s.peakEnemies,Math.round(s.time),s.board.filter(Boolean).map(u=>u.grade).join(''),s.enemies.length]);
 }
 return wins
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=open_game(browser,sys.argv[1])
    p.emulate_media(reduced_motion='reduce')
    for i in range(max(1,int(sys.argv[3])),min(300,int(sys.argv[4]))+1):
        if (i-1)%30+1 not in (1,10,20,30):continue
        data=p.evaluate(RUN,[i,int(sys.argv[2])])
        print(i,sum(x[0]=='won' for x in data)/len(data),json.dumps(data),flush=True)
