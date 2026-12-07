'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {AirLane}=require('./air_lane_model.cjs');
const result=[];function check(name,fn){fn();result.push({name,passed:true});}
function base(){const m=new AirLane({cols:6,rows:4});m.add({id:1,unitId:'u59',anchor:8,w:2,h:1});m.reserve(1);return m;}
check('first valid signature arms; next uninterrupted signature enhances',()=>{const m=base();assert.equal(m.signature({seq:1,casterId:1}).enhanced,false);assert.equal(m.signature({seq:2,casterId:1}).enhanced,true);});
check('empty target and duplicate delivery cannot arm',()=>{const m=base();m.signature({seq:1,casterId:1,validTarget:false});assert.equal(m.lanes.get(1).armed,false);assert.equal(m.signature({seq:1,casterId:1}).committed,false);});
check('release and reacquire invalidates armed; instant pre-cast emptying does not enhance',()=>{const m=base();m.signature({seq:1,casterId:1});m.release(1);m.reserve(1);assert.equal(m.signature({seq:2,casterId:1}).enhanced,false);});
check('successful body rotation recomputes lane and resets armed',()=>{const m=base();m.signature({seq:1,casterId:1});m.move(1,{anchor:8,w:1,h:2});assert.deepEqual(m.lanes.get(1),{cells:[2,20],armed:false});});
check('an unchanged placement request preserves armed',()=>{const m=base();m.signature({seq:1,casterId:1});m.move(1,{anchor:8,w:2,h:1});assert.equal(m.lanes.get(1).armed,true);});
check('failed rotation preserves body, lane and armed atomically',()=>{const m=base();m.signature({seq:1,casterId:1});m.add({id:2,unitId:'other',anchor:2});const s=m.capture();assert.throws(()=>m.move(1,{anchor:8,w:1,h:2}),/conflict/);assert.deepEqual(m.capture(),s);});
check('edge outside is not an empty airflow cell',()=>{const m=new AirLane({cols:6,rows:4});m.add({id:1,unitId:'u59',anchor:0,w:2,h:1});assert.throws(()=>m.reserve(1),/outside/);});
check('two Azure cannot share airflow or cover another airflow with a body',()=>{const m=base();assert.throws(()=>m.add({id:2,unitId:'u59',anchor:10,w:2,h:1}),/conflict/);m.add({id:2,unitId:'u59',anchor:14,w:2,h:1});m.reserve(2);assert.equal(new Set([...m.lanes.values()].flatMap(l=>l.cells)).size,4);});
check('automatic placement treats reserved empty cells as unavailable',()=>{const m=base();assert.throws(()=>m.add({id:2,unitId:'support',anchor:7}),/conflict/);let id=2;while(m.firstFree()!==null)m.add({id:id++,unitId:'support',anchor:m.firstFree()});assert.equal(m.actors.size,21);assert.equal(m.firstFree(),null);});
check('automatic arrange cannot move the owner or fill a lane; failed plan is atomic',()=>{const m=base();m.add({id:2,unitId:'support',anchor:0});let s=m.capture();assert.throws(()=>m.autoArrange([{id:1,anchor:6}]),/reserved-owner/);assert.deepEqual(m.capture(),s);assert.throws(()=>m.autoArrange([{id:2,anchor:7}]),/conflict/);assert.deepEqual(m.capture(),s);m.autoArrange([{id:2,anchor:1}]);});
check('unrelated duplicates remain free to move or merge/remove',()=>{const m=base();m.add({id:2,unitId:'support',anchor:0});m.add({id:3,unitId:'support',anchor:1});m.remove(2);m.autoArrange([{id:3,anchor:0}]);assert.equal(m.actors.get(3).anchor,0);assert.deepEqual(m.lanes.get(1).cells,[7,10]);});
check('same-run deep restore retains armed; stale scope and pause cannot consume a cast id',()=>{const m=base();m.signature({seq:1,casterId:1});const s=m.capture(),r=AirLane.restore(s);r.paused=true;r.signature({seq:2,casterId:1});r.paused=false;r.signature({seq:2,casterId:1,simulationEpoch:2});assert.equal(r.castHigh,1);assert.equal(r.signature({seq:2,casterId:1}).enhanced,true);r.release(1);assert.equal(s.lanes.length,1);});
check('removed owner frees reservation and new entity never inherits armed',()=>{const m=base();m.signature({seq:1,casterId:1});m.remove(1);m.add({id:2,unitId:'u59',anchor:8,w:2,h:1});m.reserve(2);assert.equal(m.signature({seq:2,casterId:2}).enhanced,false);});
const geometry=[];for(const [cols,rows,shapes] of [[5,4,[[1,1]]],[6,4,[[2,1],[1,2]]],[6,5,[[2,1],[1,2]]]]){
 const candidates=[];for(const [w,h] of shapes)for(let anchor=0;anchor<cols*rows;anchor++){
  const m=new AirLane({cols,rows});try{m.add({id:1,unitId:'u59',anchor,w,h});m.reserve(1);candidates.push({anchor,w,h});}catch{}}
 let pairs=0;for(let a=0;a<candidates.length;a++)for(let b=a+1;b<candidates.length;b++){
  const m=new AirLane({cols,rows});try{m.add({id:1,unitId:'u59',...candidates[a]});m.reserve(1);m.add({id:2,unitId:'u59',...candidates[b]});m.reserve(2);assert.equal(new Set([...m.lanes.values()].flatMap(l=>l.cells)).size,4);pairs++;}catch(e){if(e.name==='AssertionError')throw e;}}
 geometry.push({cells:cols*rows,cols,rows,shapes,legalSinglePlacements:candidates.length,legalUnorderedPairs:pairs});}
const out={scope:'Independent C-air reservation/arming reference only; no game integration, economy, balance or UX passing claim.',checks:result,geometry};
fs.writeFileSync(path.join(__dirname,'air_lane_boundary_results.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({checks:result.length,geometry}));
