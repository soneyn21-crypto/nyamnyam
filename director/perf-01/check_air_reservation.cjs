'use strict';
// C-air isolated experiment, ART-DIRECTION section 9. No product runtime code.
const result=(function main(){
  // Independent synthetic C-air contract probe. No game source, damage values or release code.
  const boards=[[5,4,1,1],[6,4,2,1],[6,4,1,2],[6,5,2,1],[6,5,1,2]];
  let checks=0;
  const ok=(b,m)=>{checks++;if(!b)throw Error(m)};
  const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m);
  const inside=(B,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<B[0]&&y<B[1];
  function body(B,a){let out=[];for(let y=a.y;y<a.y+a.h;y++)for(let x=a.x;x<a.x+a.w;x++){if(!inside(B,x,y))return null;out.push(y*B[0]+x)}return out}
  function air(B,a){let p=a.w>=a.h?[[a.x-1,a.y],[a.x+a.w,a.y]]:[[a.x,a.y-1],[a.x,a.y+a.h]];return p.every(([x,y])=>inside(B,x,y))?p.map(([x,y])=>y*B[0]+x):null}
  const overlap=(a,b)=>a.some(x=>b.includes(x));
  const clone=x=>JSON.parse(JSON.stringify(x));
  const snapshot=x=>JSON.stringify(x);
  function validate(s){
    let used=[],reserved=[];
    for(const a of s.actors){const cells=body(s.B,a);if(!cells||overlap(cells,used))return false;used.push(...cells)}
    for(const a of s.actors){if(!a.reserve)continue;if(a.type!=='azure')return false;const cells=air(s.B,a);if(!cells||overlap(cells,used)||overlap(cells,reserved))return false;reserved.push(...cells)}
    return true;
  }
  function command(s,id,change){
    const n=clone(s),a=n.actors.find(a=>a.id===id);
    if(change===null){if(!a)return s;n.actors=n.actors.filter(a=>a.id!==id)}
    else if(a){
      const before=[a.x,a.y,a.w,a.h,a.reserve];
      Object.assign(a,change);
      if(JSON.stringify(before)!==JSON.stringify([a.x,a.y,a.w,a.h,a.reserve]))a.stable=false;
    }else n.actors.push({id,...change,stable:false,lastCast:0});
    return validate(n)?n:s;
  }
  function cast(s,id,seq,valid,epoch){
    const n=clone(s),a=n.actors.find(a=>a.id===id);
    if(!a||a.type!=='azure'||epoch!==n.epoch||!Number.isSafeInteger(seq)||seq<=a.lastCast||!valid)return [s,'ignored'];
    a.lastCast=seq;
    if(!a.reserve)return [n,'base'];
    const result=a.stable?'enhanced':'base';a.stable=true;return[n,result];
  }
  const rows=[];
  for(const [cols,rowsN,w,h] of boards){
    const B=[cols,rowsN],places=[];
    for(let y=0;y<rowsN;y++)for(let x=0;x<cols;x++){
      const a={x,y,w,h};
      const b=body(B,a);if(!b)continue;
      const r=air(B,a);
      const expected=w>=h?(x>0&&x+w<cols):(y>0&&y+h<rowsN);
      eq(!!r,expected,'edge eligibility');
      if(r){ok(r.length===2&&new Set(r).size===2&&!overlap(r,b),'distinct outside body');}
      places.push({a,b,r});
    }
    let legalPairs=0,both=0,shared=0,blockedByBody=0;
    for(let i=0;i<places.length;i++)for(let j=i+1;j<places.length;j++){
      const p=places[i],q=places[j];if(overlap(p.b,q.b))continue;legalPairs++;
      const s={B,epoch:1,actors:[{id:1,type:'azure',reserve:true,...p.a},{id:2,type:'azure',reserve:true,...q.a}]};
      const expected=!!(p.r&&q.r&&!overlap(p.r,q.r)&&!overlap(p.r,q.b)&&!overlap(q.r,p.b));
      eq(validate(s),expected,'dual reservation');
      if(expected)both++;
      if(p.r&&q.r){
        if(overlap(p.r,q.r))shared++;
        if(overlap(p.r,q.b)||overlap(q.r,p.b))blockedByBody++;
      }
    }
    rows.push({board:cols+'x'+rowsN,shape:w+'x'+h,legalPositions:places.length,eligible:places.filter(p=>p.r).length,legalPairs,bothEligibleAndExclusive:both,sharedReservationPairs:shared,bodyConflictPairs:blockedByBody});
    // For each eligible pose test placing ordinary units on every cell and failed relocation.
    for(const p of places.filter(p=>p.r)){
      let s={B,epoch:1,actors:[]};s=command(s,1,{type:'azure',...p.a,reserve:true});ok(s.actors.length===1,'reserve');
      for(let i=0;i<cols*rowsN;i++){
        const before=snapshot(s),n=command(s,2,{type:'helper',x:i%cols,y:Math.floor(i/cols),w:1,h:1,reserve:false});
        const blocked=p.b.includes(i)||p.r.includes(i);
        eq(n===s,blocked,'auto-placement exclusion');eq(snapshot(s),before,'input immutable');
      }
      let mode;[s,mode]=cast(s,1,1,true,1);eq(mode,'base','first cast');
      let t;[t,mode]=cast(s,1,1,true,1);eq(mode,'ignored','duplicate');eq(t,s,'duplicate unchanged');
      [t,mode]=cast(s,1,2,false,1);eq(mode,'ignored','invalid target');eq(t,s,'invalid unchanged');
      [t,mode]=cast(s,1,2,true,2);eq(mode,'ignored','stale epoch');
      [t,mode]=cast(clone(s),1,2,true,1);eq(mode,'enhanced','checkpoint stable');
      const fail=command(s,1,{x:-1});eq(fail,s,'invalid move preserves stable');
      let released=command(s,1,{reserve:false});eq(released.actors[0].stable,false,'release resets');
      let re=command(released,1,{reserve:true});[re,mode]=cast(re,1,2,true,1);eq(mode,'base','toggle cannot bypass warmup');
      const removed=command(s,1,null);eq(removed.actors.length,0,'despawn');
      const n=command(removed,2,{type:'helper',x:p.r[0]%cols,y:Math.floor(p.r[0]/cols),w:1,h:1,reserve:false});eq(n.actors.length,1,'released cell reusable');
      for(const q of places){
        const moved=command(s,1,{...q.a});
        if(!q.r){eq(moved,s,'ineligible move atomic');continue}
        if(q.a.x===p.a.x&&q.a.y===p.a.y){eq(moved.actors[0].stable,true,'same geometry');continue}
        ok(moved!==s&&moved.actors[0].stable===false,'move resets');
        const [after,kind]=cast(moved,1,2,true,1);eq(kind,'base','moved first cast base');ok(after.actors[0].stable,'restabilize');
      }
    }
  }
  return {scope:'Synthetic geometry and reservation/warmup only; not source integration, real battle, balance, restore validator or damage.',checks,rows};
})();
console.log(JSON.stringify(result,null,2));
