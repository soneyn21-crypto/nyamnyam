// Independent synthetic reference only; no private game source.
// Basis: ART-DIRECTION.md §12, dfa8dd100f9df76e6ca57c28642be0b1773d13e3.
// Run: node director/perf-01/check_azure_explicit_targets.cjs
function verifyAzureTargetContract() {
  // Independent reference fixture only. No game runtime, actual damage or save implementation.
  const copy=x=>JSON.parse(JSON.stringify(x));
  const ok=(b,m)=>{if(!b)throw Error(m)};
  const valid=e=>e.hp>0&&!e.inv&&!e.hid;
  const front=(a,b)=>b.p-a.p||(a.id<b.id?-1:a.id>b.id?1:0);
  const snapshot=(units,n)=>units.filter(valid).sort(front).slice(0,n).map(e=>e.id);
  const lookup=(units,id)=>units.find(e=>e.id===id);
  function direct(slot,units,hit,mutation="") {
    const cap=slot===5?20:8, pool=snapshot(units,cap);
    const result=[];
    if(slot===3) {
      let cursor=0;
      for(let i=0;i<21;i++){
        let found=-1;
        const ids=mutation==="spill"?snapshot(units,8):pool;
        for(let j=0;j<ids.length;j++){
          const k=(cursor+j)%ids.length,e=lookup(units,ids[k]);
          if(e&&valid(e)){found=k;break;}
        }
        if(found<0)break;
        const id=ids[found];result.push(id);hit(id,i,units);
        cursor=(found+1)%ids.length;
      }
    }else {
      for(const id of pool){
        const e=lookup(units,id);
        if(!e||!valid(e))continue;
        result.push(id);hit(id,result.length-1,units);
        if(slot===2&&valid(e)&&!e.boss)e.p=Math.max(0,e.p-40);
      }
    }
    return result;
  }
  function proc(state,batch,mutation=""){
    if(batch.run!==state.run||batch.epoch!==state.epoch||batch.version!==state.version)return [];
    const key=JSON.stringify([batch.run,batch.epoch,batch.source,batch.attack,...(mutation==="sceneKey"?[batch.scene]:[])]);
    if(state.done.includes(key))return [];
    if(!state.sources.includes(batch.source)){state.done.push(key);return [];}
    if(!batch.direct.some(h=>h.hpLoss>0||h.shieldLoss>0))return [];
    state.done.push(key);
    const draws=[state.rng[state.cursor++],state.rng[state.cursor++]];
    const out=[];
    if(draws[0]<.46){
      const e=state.enemies.filter(e=>valid(e)&&!e.boss&&batch.direct.some(h=>h.id===e.id&&(h.hpLoss>0||h.shieldLoss>0))).sort(front)[0];
      if(e){e.ar=Math.max(e.ar||0,3);out.push([0,e.id]);}
    }
    if(draws[1]<.41){
      const selected=state.enemies.filter(e=>valid(e)&&e.id!==batch.impact.id&&e.p>=batch.impact.p&&(mutation==="radiusInclusive"?Math.hypot(e.x-batch.impact.x,e.y-batch.impact.y)<=90:Math.hypot(e.x-batch.impact.x,e.y-batch.impact.y)<90)).sort(front).slice(0,2);
      for(const e of selected)out.push([1,e.id]);
    }
    return out;
  }
  const enemy=(id,p,x=0,props={})=>({id,p,x,y:0,hp:100,ar:0,...props});
  const make=(n)=>Array.from({length:n},(_,i)=>enemy(String(i).padStart(2,"0"),100-i));
  let count=0;const groups={};
  const check=(group,b,m)=>{ok(b,group+": "+m);count++;groups[group]=(groups[group]||0)+1};
  // Deterministic front sorting independent of original collection order, fixed pool and exact budgets.
  for(let n=0;n<=32;n++) {
    for(const slot of [2,3,5,6]){
      const a=make(n),b=copy(a).reverse();
      const x=direct(slot,a,()=>{}),y=direct(slot,b,()=>{});
      check("target_order",JSON.stringify(x)===JSON.stringify(y),`${slot}/${n}`);
      const cap=slot===5?20:8;
      check("target_budget",x.length===(slot===3?(n?21:0):Math.min(n,cap)),`${slot}/${n}`);
      check("target_membership",x.every(id=>Number(id)<cap),`${slot}/${n}`);
      if(slot===3&&n>0){
        const k=Math.min(n,8);
        check("rain_distribution",Array.from({length:k},(_,i)=>x.filter(id=>Number(id)===i).length).every((v,i)=>v===Math.floor(21/k)+(i<21%k?1:0)),String(n));
      }
    }
  }
  // Simulate lethal primary/secondary callbacks; a newly arriving enemy must never enter the cast snapshot.
  for(let n=1;n<=24;n++){
    for(const slot of [2,3,5,6]){
      const a=make(n);
      const hits=direct(slot,a,(id,i,units)=>{
        lookup(units,id).hp=0;
        if(i===0){
          if(units[1])units[1].hp=0;
          units.push(enemy("NEW",999));
        }
      });
      check("snapshot_death",!hits.includes("NEW")&&!hits.slice(1).includes("01")&&new Set(hits).size===hits.length,`${slot}/${n}`);
      check("snapshot_no_refill",hits.length<=Math.min(n,slot===5?20:8),`${slot}/${n}`);
    }
  }
  // Push clamp and boss exclusion; no HP loss fixture represents an evaded but still eligible hit.
  for(let p of [0,1,39,40,41,100])for(let boss of [false,true]){
    const a=[enemy("a",p,0,{boss})];direct(2,a,()=>{});
    check("push",a[0].p===(boss?p:Math.max(0,p-40)),`${p}/${boss}`);
  }
  const base=()=>({run:"r",epoch:1,version:"azure-explicit-v1-prototype",sources:["u"],done:[],rng:[.1,.1,.99,.99],cursor:0,enemies:[enemy("impact",50,0,{ar:5}),enemy("boss",110,1,{boss:true}),enemy("ahead",100,89),enemy("edge",120,90),enemy("behind",49,1)]});
  const batch=(props={})=>({run:"r",epoch:1,version:"azure-explicit-v1-prototype",source:"u",attack:"a",scene:1,impact:{id:"impact",p:50,x:0,y:0},direct:[{id:"impact",hpLoss:0,shieldLoss:1},{id:"boss",hpLoss:1,shieldLoss:0}],...props});
  function boundary(mutation=""){
    let s=base();
    const zero=proc(s,batch({direct:[{id:"impact",hpLoss:0,shieldLoss:0}]}),mutation);
    ok(zero.length===0&&s.cursor===0&&s.done.length===0,"invalid first batch consumed proc");
    const hits=proc(s,batch(),mutation);
    ok(JSON.stringify(hits)===JSON.stringify([[0,"impact"],[1,"boss"],[1,"ahead"]]),"shield/boss/radius/forward selection");
    ok(s.enemies[0].ar===5&&s.cursor===2,"duration max and two draws");
    s=copy(s);
    ok(proc(s,batch({scene:2}),mutation).length===0&&s.cursor===2,"replay across scene/checkpoint");
  }
  boundary();check("proc_boundary",true,"strict radius, shield, boss, max status, scene replay");
  for(let i=0;i<64;i++){
    const s=base();
    const p=batch({attack:"a"+i,direct:i%2?[{id:"impact",hpLoss:1,shieldLoss:0}]:[{id:"impact",hpLoss:0,shieldLoss:1}]});
    proc(s,p);
    const restored=copy(s);proc(restored,{...p,scene:i+2});
    check("proc_replay",restored.cursor===2&&restored.done.length===1,"same source attack");
    for(const stale of [{run:"old"},{epoch:2},{version:"A"}]){
      proc(restored,{...p,...stale,attack:"new"});
      check("proc_stale",restored.cursor===2,"stale identity");
    }
    let dead=base();dead.sources=[];
    proc(dead,p);dead=copy(dead);dead.sources=["replacement"];
    proc(dead,p);
    check("proc_removed_source",dead.cursor===0&&dead.done.length===1,"source gone");
    const two=base();two.sources.push("v");
    proc(two,p);proc(two,{...p,source:"v"});
    check("proc_source_scope",two.cursor===4&&two.done.length===2,"distinct source IDs");
    const empty=base();empty.enemies=[];
    check("proc_empty_candidates",proc(empty,p).length===0&&empty.cursor===2,"eligible no surviving targets");
  }
  const killed=[];
  for(const m of ["sceneKey","radiusInclusive"]){try{boundary(m)}catch(e){killed.push(m)}}
  const a=make(1),spill=direct(3,a,(id,i,units)=>{lookup(units,id).hp=0;if(i===0)units.push(enemy("NEW",999))},"spill");
  if(spill.includes("NEW"))killed.push("spill");
  ok(killed.length===3,"mutation controls");
  return {scope:"Independent synthetic reference for ART §12.3–12.7 target/proc boundaries; no actual game, innate chain damage, real RNG, persistence, timing, aura, or balance test.",assertions:count,groups,mutationControlsRejected:killed};
}
console.log(JSON.stringify(verifyAzureTargetContract(),null,2));
