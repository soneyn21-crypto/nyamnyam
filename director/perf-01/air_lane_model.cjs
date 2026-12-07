'use strict';
// Small independently authored reservation contract. Not a game engine or patch.
class AirLane {
  constructor({cols,rows,runId='reference',simulationEpoch=1}) {
    this.cols=cols;this.rows=rows;this.runId=runId;this.simulationEpoch=simulationEpoch;
    this.actors=new Map();this.lanes=new Map();this.actorHigh=0;this.castHigh=0;this.paused=false;
  }
  span(a){const c=a.anchor%this.cols,r=Math.floor(a.anchor/this.cols);
    if(![a.anchor,a.w,a.h].every(Number.isInteger)||a.anchor<0||a.w<1||a.h<1||c+a.w>this.cols||r+a.h>this.rows)throw Error('body-outside');
    return Array.from({length:a.w*a.h},(_,j)=>a.anchor+Math.floor(j/a.w)*this.cols+j%a.w);}
  airflow(a){this.span(a);const c=a.anchor%this.cols,r=Math.floor(a.anchor/this.cols);
    const points=a.w>=a.h?[[c-1,r],[c+a.w,r]]:[[c,r-1],[c,r+a.h]];
    if(points.some(([x,y])=>x<0||x>=this.cols||y<0||y>=this.rows))throw Error('air-outside');
    return points.map(([x,y])=>y*this.cols+x);}
  validate(actors=this.actors,lanes=this.lanes){const used=new Map(),reserved=new Map();
    for(const [id,a] of actors)for(const c of this.span(a)){if(used.has(c))throw Error('body-overlap');used.set(c,id);}
    for(const [id,lane] of lanes){const a=actors.get(id);if(!a||a.unitId!=='u59')throw Error('lane-owner');
      const expected=this.airflow(a);if(JSON.stringify(expected)!==JSON.stringify(lane.cells))throw Error('stale-lane');
      for(const c of lane.cells){if(used.has(c)||reserved.has(c))throw Error('lane-conflict');reserved.set(c,id);}}
    return true;}
  add(a){a={w:1,h:1,...a};if(!Number.isSafeInteger(a.id)||a.id<=this.actorHigh)throw Error('entity-reuse');
    const next=new Map(this.actors);next.set(a.id,a);this.validate(next);this.actors=next;this.actorHigh=a.id;}
  reserve(id){const a=this.actors.get(id);if(!a||a.unitId!=='u59')throw Error('not-azure');
    const cells=this.airflow(a),old=this.lanes.get(id);if(old&&JSON.stringify(old.cells)===JSON.stringify(cells))return;
    const lanes=new Map(this.lanes);lanes.set(id,{cells,armed:false});this.validate(this.actors,lanes);this.lanes=lanes;}
  release(id){this.lanes.delete(id);}
  remove(id){this.actors.delete(id);this.lanes.delete(id);}
  move(id,{anchor,w,h}){const old=this.actors.get(id);if(!old)throw Error('missing-actor');
    const a={...old,anchor,w:w??old.w,h:h??old.h},actors=new Map(this.actors),lanes=new Map(this.lanes);
    if(a.anchor===old.anchor&&a.w===old.w&&a.h===old.h)return;
    actors.set(id,a);if(lanes.has(id))lanes.set(id,{cells:this.airflow(a),armed:false});
    this.validate(actors,lanes);this.actors=actors;this.lanes=lanes;}
  autoArrange(plan){const actors=new Map(this.actors);
    for(const p of plan){const a=actors.get(p.id);if(!a)throw Error('missing-actor');
      if(this.lanes.has(p.id)&&(p.anchor!==a.anchor||(p.w??a.w)!==a.w||(p.h??a.h)!==a.h))throw Error('reserved-owner-move');
      actors.set(p.id,{...a,...p});}
    this.validate(actors);this.actors=actors;}
  firstFree(w=1,h=1){for(let anchor=0;anchor<this.cols*this.rows;anchor++){
    const actors=new Map(this.actors);actors.set(-1,{id:-1,anchor,w,h,unitId:'probe'});
    try{this.validate(actors);return anchor;}catch{}}
    return null; // Caller uses the existing waiting-unit path, never steals a lane.
  }
  signature({seq,casterId,validTarget=true,runId=this.runId,simulationEpoch=this.simulationEpoch}){
    if(runId!==this.runId||simulationEpoch!==this.simulationEpoch||this.paused)return{committed:false};
    if(!Number.isSafeInteger(seq)||seq<=this.castHigh)return{committed:false};
    if(this.actors.get(casterId)?.unitId!=='u59')return{committed:false};this.castHigh=seq;
    if(!validTarget)return{committed:false};this.validate();const lane=this.lanes.get(casterId);
    if(!lane)return{committed:true,enhanced:false};const enhanced=lane.armed;lane.armed=true;
    return{committed:true,enhanced};
  }
  capture(){return JSON.parse(JSON.stringify({schema:1,cols:this.cols,rows:this.rows,runId:this.runId,simulationEpoch:this.simulationEpoch,
    actorHigh:this.actorHigh,castHigh:this.castHigh,paused:this.paused,actors:[...this.actors],lanes:[...this.lanes]}));}
  static restore(raw){const s=JSON.parse(JSON.stringify(raw));if(s.schema!==1)throw Error('schema');const m=new AirLane(s);
    m.actors=new Map(s.actors);m.lanes=new Map(s.lanes);m.actorHigh=s.actorHigh;m.castHigh=s.castHigh;m.paused=s.paused;m.validate();return m;}
}
module.exports={AirLane};
