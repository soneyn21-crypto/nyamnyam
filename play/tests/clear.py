"""Seeded turn combat. python tests/clear.py URL 40 1 300 --checkpoints --csv"""
import csv
from swarm import *

RUN="""([first,n,difficulty=0,span=1,tower=false])=>{
 economy='kill';playing=false;autoMergeEnabled=true;
 window.stdBeforeLose=()=>false;
 if(defeatLimit()!==300||!stdTurn.on())throw Error('wrong turn rules');
 let level,manual,jokers,auto;
 worldJourney.clearedCount=()=>difficulty||tower?300:level-1;
 const use=applyJoker,join=merge;
 applyJoker=function(...args){const ok=use(...args);if(ok)jokers++;return ok};
 merge=function(...args){const ok=join(...args);if(ok&&args[4]==='autoMerge')auto++;return ok};
 // Act as a player confirming a special drag when there is no safe auto pair.
 mergeAIAvailable=s=>{
  const q=bestAutoPair(s);
  if(q)return merge(s,q.a,q.b,q.p,'autoMerge');
  const drag=pairOptions(s).find(p=>p.p.hidden);
  if(!drag||!boardReady())return false;
  const ok=merge(s,drag.a,drag.b,drag.p,'drag');
  if(ok)manual++;
  return ok;
 };
 // Suppress presentation only. Keep combat, economy, offers, preparation and overtime.
 queueHit=()=>({loss:0});queuePose=()=>{};battleMoment=()=>{};
 const wins=[];
 for(let j=0;j<n;j++){
  manual=jokers=auto=0;
  const floor=tower?first+j%span:0;
  level=tower?271+(floor-1)%30:first+j%span;
  const s=player=state((20261212+Math.imul(j,2654435761))>>>0);
  s.stageNo=Math.ceil(level/30);s.levelNo=(level-1)%30+1;
  s.difficulty=tower?0:difficulty;s.floor=floor;stdTurn.prepare(s);
  for(let k=0;k<3400&&s.status==='live';k++){
   if(stdTurn.phase==='prep'){
    for(let a=0;a<35;a++){
     const before=[s.coins,s.hand,s.cooks,s.merges,s.offer,s.joker,s.rerolled,s.exchanged];
     actAI(s);
     if(!manual&&span>1&&boardReady()){
      const pair=bestAutoPair(s);
      if(pair&&merge(s,pair.a,pair.b,pair.p,'drag'))manual++;
     }
     combineReady(s);
     if(before.every((v,i)=>v===[s.coins,s.hand,s.cooks,s.merges,s.offer,s.joker,s.rerolled,s.exchanged][i]))break;
    }
    if(!s.cooks)break;
    stdTurn.start();
   }
   step(s,.1,false);
  }
  if(s.status==='live')throw Error('stalled clock at '+level);
  wins.push([s.status,s.cooks,s.kills,s.peakEnemies,Math.round(s.time),s.board.filter(Boolean).map(u=>u.grade).join(''),s.enemies.length,level,jokers,auto,manual]);
 }
 applyJoker=use;merge=join;
 return wins
}"""
def summary(i, data):
    wins = sum(row[0] == 'won' for row in data)
    return [f'{(i-1)//30+1}-{(i-1)%30+1}', wins, len(data),
            round(100*wins/len(data), 2), round(sum(row[2] for row in data)/len(data), 1),
            max(row[3] for row in data)]


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = open_game(browser, sys.argv[1])
        page.emulate_media(reduced_motion='reduce')
        writer = csv.writer(sys.stdout, lineterminator='\n') if '--csv' in sys.argv else None
        if writer:
            writer.writerow(['스테이지','승리','시도','클리어율(%)','평균 처치','최대 동시 적'])
        for i in range(max(1, int(sys.argv[3])), min(300, int(sys.argv[4]))+1):
            if '--checkpoints' in sys.argv and (i-1)%30+1 not in (1,10,20,30):
                continue
            data = page.evaluate(RUN, [i, int(sys.argv[2])])
            if writer:
                writer.writerow(summary(i, data))
                sys.stdout.flush()
            else:
                print(i, sum(x[0]=='won' for x in data)/len(data), json.dumps(data), flush=True)
