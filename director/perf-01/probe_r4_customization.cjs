#!/usr/bin/env node
'use strict';
// Read-only source-function observations. This is not an application patch.
// Usage: node probe_r4_customization.cjs <www-directory>
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
if (!process.argv[2]) throw new Error('Pass the directory containing the supplied game source.');
const sourceRoot = path.resolve(process.argv[2]);
const names = ['data.js', 'game.js', 'ava.js', 'look.js', 'av.js'];
const source = Object.fromEntries(names.map(n => [n, fs.readFileSync(path.join(sourceRoot, n), 'utf8')]));
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
const hashes = Object.fromEntries(names.map(n => [n, sha256(source[n])]));
const expected = {
  'data.js': 'd94dad7c6c910cc29f2f7454fcd343a89893bbeced4c46cf2a4493d811fa9d9a',
  'game.js': '0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693',
  'ava.js': '7c2283f068e0fe371b7a360da0f28a3b9427cb596f85cd57deaa396c1938b2bb',
  'look.js': '2553b1a72d36c119c2cb29515b50f488f8b67829ed457bf4615922e4faf70a6e',
  'av.js': 'b110fff44f4578a7e6585af3160f49d6a1e0ce599656d1066b0435b7567dc051'
};
for (const [n,h] of Object.entries(expected)) assert.equal(hashes[n],h,`This probe is pinned to R4; review adapters before using another ${n}.`);
function section(s, start, end) {
  assert.equal(s.split(start).length,2,`Ambiguous start ${start}`);
  const p=s.indexOf(start),q=s.indexOf(end,p+start.length);
  assert(q>p,`Missing end ${end}`);
  return s.slice(p,q);
}
function line(s, prefix) {
  const hits=s.split('\n').filter(x=>x.startsWith(prefix));
  assert.equal(hits.length,1,`Ambiguous line ${prefix}`);
  return hits[0];
}
function makeContext({saveOK=true}={}) {
  const observed={saves:[],draws:[],saveOK};
  const ctx=vm.createContext({URL, console:{log(){}},observed});
  ctx.window=ctx;
  Object.assign(ctx, {
    M:{heroJob:'dragon',heroSex:'m',wpn:{},look:{v:2,outfit:'job',slots:{}},skins:[],skin:{},un:[],lv:{},gear:{},ent:{},pearl:100,gem:100},
    state:'home',G:null,AOVR:{},IMRAW:{},
    document:{baseURI:'https://assets.invalid/',querySelector(){return {};},querySelectorAll(){return [];}},
    dispatchEvent(){},CustomEvent:class {constructor(type,detail){this.type=type;this.detail=detail;}},
    setInterval(){return 1;},clearInterval(){},setTimeout(){return 1;},
    saveMeta(){observed.saves.push({ok:observed.saveOK,candidate:JSON.parse(JSON.stringify(ctx.M))});return observed.saveOK;},
    grantEnt(){throw new Error('No entitlement grant is permitted in this read-only probe.');},
    ownLvBonus(){return 0;},colCombos(){return [];},cbRate(){return 0;},
    warm(){},
    av(p){return 'https://assets.invalid/'+p;},
    src(k){const p='a/'+k+'.webp';return ctx.AOVR[p]||ctx.av(p);},
    Image:class {constructor(){this.width=1600;this.height=900;this.naturalWidth=1600;this.complete=true;}set src(s){this._src=s;if(this.onload)this.onload();}get src(){return this._src;}},
    cx:{save(){},restore(){},translate(){},rotate(){},drawImage(im,...args){observed.draws.push({src:im.src||null,args});}}
  });
  ctx.IM=ctx.IMRAW;
  const run=s=>vm.runInContext(s,ctx,{timeout:1500});
  run(source['data.js']);
  run(source['av.js']);
  run(section(source['game.js'],'const JOBS=[','// ---------- 탈것 · 날개:'));
  run(section(source['game.js'],'const MONLY=[];','/* ---------- 소리 ---------- */'));
  run('function lookAfterChange(){};');
  run(source['ava.js']);
  run(source['look.js']);
  run(line(source['game.js'],'const heroK='));
  run(line(source['game.js'],'const skinOwnN='));
  run(line(source['game.js'],'function colBonus('));
  run(line(source['game.js'],'function drawHeroShots('));
  return {ctx,run,observed};
}
function plain(v){return JSON.parse(JSON.stringify(v));}
const observations=[];

// A paired control distinguishes a save failure from a generally broken confirm call.
for(const saveOK of [true,false]){
  const {ctx,run,observed}=makeContext({saveOK});
  const before=plain(ctx.M);
  const result=run("avaPreview('job_boba'); const result=avaConfirm(); ({result,job:myJob().id,selection:M.look.outfit,draft:AVA_DRAFT})");
  assert.equal(observed.saves.length,1,'Confirm must exercise exactly one persistence attempt in this source fixture.');
  const evidence={...plain(result),saveReturns:observed.saves.map(x=>x.ok),previousSelection:before.look.outfit};
  if(saveOK){assert.equal(result.result,true);assert.equal(result.job,'dragon');observations.push({id:'successful_confirm_control',outcome:'control_passed',evidence});}
  else{
    const reproduced=result.result===true&&result.selection==='job_boba'&&result.draft===null&&observed.saves.every(x=>x.ok===false);
    assert(reproduced);
    observations.push({id:'confirm_reports_success_when_save_fails',outcome:'reproduced',evidence});
  }
}

{
  const {ctx,run,observed}=makeContext();
  ctx.M.look={v:99,outfit:'future_outfit_probe',slots:{hair:'future_hair_probe'},futurePayload:{keep:true}};
  const before=plain(ctx.M.look);run('avaInit()');const after=plain(ctx.M.look);
  assert.equal(after.v,99);assert.equal(after.outfit,'job');assert.equal(after.lost,before.outfit);
  assert.equal(observed.saves.length,0);
  observations.push({id:'future_appearance_schema_is_mutated',outcome:'reproduced',evidence:{before,after,persistenceAttempted:observed.saves.length>0}});
}

{
  const {ctx,run,observed}=makeContext();
  run("avaPreview('job_boba'); avaConfirm();");
  ctx.state='play';ctx.G={hb:[{x:1,y:2,ang:0}]};run('drawHeroShots()');
  const state=plain(run('({job:myJob().id,selection:M.look.outfit,sheet:heroSheet().src})'));
  assert.equal(state.job,'dragon');assert(state.sheet.includes('hero_m_boba'));
  assert.equal(observed.draws.length,1);
  const crop=observed.draws[0].args;
  assert.equal(crop[0],800);assert.equal(crop[1],450); // frame 6 in the 4x2 synthetic image dimensions
  observations.push({id:'cross_job_outfit_routes_projectile_to_other_job_sheet',outcome:'reproduced',evidence:{...state,draw:observed.draws[0],inspection:'Actual resolver and drawHeroShots with image/draw spies; no pixel or browser inspection.'}});
}

{
  const {ctx,run}=makeContext();
  const legacyIds=plain(run('SKINS.map(s=>s.id)'));
  ctx.M.skins=legacyIds.slice();const before=run('colBonus().gd');
  ctx.M.skin={u59:'u59s1'};const selectedOnly=run('colBonus().gd');
  ctx.M.skins.push('probe_new_cosmetic');const newCosmetic=run('colBonus().gd');
  ctx.M.skins.push('probe_new_cosmetic');const duplicate=run('colBonus().gd');
  assert.equal(selectedOnly,before);assert(Math.abs(newCosmetic-before-.01)<1e-9);assert(Math.abs(duplicate-newCosmetic-.01)<1e-9);
  observations.push({id:'skin_count_bonus_accepts_unclassified_and_duplicate_ids',outcome:'reproduced',evidence:{legacyCount:legacyIds.length,before,selectedOnly,newCosmetic,duplicate,deltaPerInsertedId:.01,scope:'Injected metadata scenario demonstrates catalog-extension risk, not a legitimate purchase or exploit reproduction.'}});
}

{
  const {ctx,run}=makeContext();
  const jobs=plain(run('JOBS.map(j=>j.id)'));const rows=[];
  for(const body of ['m','f'])for(const job of jobs)for(let grade=0;grade<9;grade++){
    ctx.M.heroSex=body;ctx.M.heroJob=job;ctx.M.wpn={[job]:grade};ctx.M.look={v:2,outfit:'job',slots:{}};
    const r=plain(run('({job:myJob().id,grade:wgr(),tier:avaTier(wgr()),look:avaNow()})'));
    assert.equal(r.job,job);assert.equal(r.grade,grade);
    rows.push({body,job,actualJob:r.job,weaponGrade:grade,actualWeaponGrade:r.grade,tier:r.tier,key:r.look.key,fallback:r.look.fb});
  }
  observations.push({id:'five_jobs_two_bodies_nine_weapon_grades',outcome:'source_matrix_observed',evidence:{count:rows.length,jobAndGradePreserved:rows.every(r=>r.job===r.actualJob&&r.weaponGrade===r.actualWeaponGrade),fallbackCount:rows.filter(r=>r.fallback).length,rows,scope:'R4 AV plus empty overrides. Registry availability only; no asset decode, approval, or current c14 assertion.'}});
}

console.log(JSON.stringify({schemaVersion:1,basis:{kind:'pinned_R4_actual_functions_with_stubs',packageSha256:'52f73d178375af484168e7021b464365477528b45b772a85f77cdbcac700fea8',sourceHashes:hashes},limitations:['Not a browser, Android, save-storage, pixel, or full-game test.','Synthetic persistence and image transport isolate failure/routing contracts.','Latest c14 must be compared before treating these as current defects.'],observations},null,2));
