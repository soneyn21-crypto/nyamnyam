(function(root){
"use strict";
const phases=["celebrate","charge","suction","burst","result"];
const cap=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function buildTimeline(config,prefs,speed){
  const scale=config.presentationScale[prefs.length]??1, boost=1+(cap(speed,1,3)-1)*.3;
  let from=0;
  return phases.map(key=>{
    const duration=Math.max(.06,config[key]*(key==="celebrate"||key==="result"?scale:1)/boost);
    const part={key,from,to:from+duration,duration};from=part.to;return part;
  });
}
function createFinale(adapter,config){
  let active=null;
  const seen=new Set();
  function start(event,now,prefs,speed){
    if(!event?.id||active||seen.has(event.id))return false;
    const reservation=adapter.reserve(event.id);
    if(!reservation)return false;
    seen.add(event.id);
    active={id:event.id,event,reservation,start:now,timeline:buildTimeline(config,prefs,speed),phase:null,report:null};
    return true;
  }
  function tick(now){
    if(!active)return null;
    const run=active, time=Math.max(0,now-run.start), p=run.timeline.find(x=>time<x.to);
    const burst=run.timeline.find(x=>x.key==="burst");
    if(time>=burst.from&&run.report===null){
      run.report=adapter.resolve(run.reservation,cap(config.bossFraction,0,1));
    }
    const complete=!p, changed=run.phase!==(p?.key??"done");
    run.phase=p?.key??"done";
    const frame={id:run.id,event:run.event,phase:run.phase,
      progress:p?cap((time-p.from)/p.duration,0,1):1,changed,report:run.report,snapshot:run.reservation.snapshot};
    if(complete){adapter.release(run.reservation);active=null}
    return frame;
  }
  return {start,tick,isActive:()=>active!==null};
}
// In-memory reference battle. Production supplies the authoritative adapter.
function createFixture({enemies,coins=200,combo=0,tick=0}){
  const state={enemies:enemies.map(u=>({...u})),coins,combo,tick,kills:0,leaks:0,bossAttacks:0};
  const summaries=new Map(), defeated=new Set();
  let lock=null;
  function reserve(id){
    if(lock||summaries.has(id))return null;
    lock={id,snapshot:state.enemies.filter(x=>x.hp>0).map(x=>({...x}))};
    return lock;
  }
  function resolve(reservation,bossFraction){
    if(summaries.has(reservation?.id))return summaries.get(reservation.id);
    if(!lock||reservation!==lock)throw Error("inactive finale transaction");
    const targets=new Set(reservation.snapshot.map(x=>x.id));
    let gold=0,damage=0,kills=0,bossHits=0,comboGold=0;
    for(const e of state.enemies){
      if(e.hp<=0||!targets.has(e.id))continue;
      if(e.boss){
        const d=Math.max(0,Math.min(e.hp-1,Math.floor(e.maxHp*bossFraction)));
        e.hp-=d;damage+=d;bossHits+=Number(d>0);continue;
      }
      if(defeated.has(e.id))continue;
      defeated.add(e.id);e.hp=0;kills++;
      gold+=e.reward??0;
      state.combo++;
      if(state.combo%15===0)comboGold+=state.combo;
    }
    state.kills+=kills;state.coins+=gold+comboGold;
    const result={kills,gold,comboGold,bossDamage:damage,bossHits,combo:state.combo};
    summaries.set(reservation.id,result);return result;
  }
  function release(reservation){
    if(lock!==reservation)return false;lock=null;return true;
  }
  function advance(dt,speed){
    if(lock)return false;
    const prior=Math.floor(state.tick);
    state.tick+=dt*speed;
    if(state.enemies.some(e=>e.boss&&e.hp>0))state.bossAttacks+=Math.floor(state.tick)-prior;
    for(const e of state.enemies)if(e.hp>0){
      e.x+=e.speed*dt*speed;
      if(e.x>940&&!e.boss){e.hp=0;state.leaks++}
    }
    return true;
  }
  function spawn(enemy){
    if(lock||state.enemies.some(e=>e.id===enemy.id))return false;
    state.enemies.push({...enemy});return true;
  }
  return {state,reserve,resolve,release,advance,spawn,isLocked:()=>Boolean(lock)};
}
function power(before,after){
  if(![before,after].every(Number.isFinite))throw Error("invalid power");
  const delta=after-before;return {before,after,delta,percent:before===0?null:delta/before*100};
}
function danger(held,config){return config.overflowStages.filter(limit=>held>=limit).length}
function createNotices(config){
  const items=[],seen=new Map();
  function sweep(t){
    for(let i=items.length-1;i>=0;i--)if(items[i].expires<=t)items.splice(i,1);
    for(const [id,until] of seen)if(until<=t)seen.delete(id);
  }
  function push(event,t){
    sweep(t);
    if(seen.has(event.id))return false;
    if(seen.size>=512){const oldest=seen.keys().next().value;seen.delete(oldest)}
    seen.set(event.id,t+30);
    const match=items.find(x=>x.key===event.key&&t-x.last<=config.mergeWindow);
    if(match){match.count++;match.amount+=event.amount??0;match.text=event.text;match.last=t;match.expires=t+config.noticeDuration;return true}
    if(items.length>=config.maxNotices){
      let lowest=0;
      for(let i=1;i<items.length;i++)if(items[i].priority<items[lowest].priority)lowest=i;
      if(items[lowest].priority>event.priority)return false;
      items.splice(lowest,1);
    }
    items.push({...event,count:1,amount:event.amount??0,last:t,expires:t+config.noticeDuration});return true;
  }
  return {push,list(t){sweep(t);return [...items].sort((a,b)=>b.priority-a.priority)},clear(){items.length=0;seen.clear()}};
}
const api={buildTimeline,createFinale,createFixture,createNotices,power,danger};
if(typeof module==="object"&&module.exports)module.exports=api;else root.FeedbackLab=api;
})(globalThis);
