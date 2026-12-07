// Independent read-only probe. Usage: node check_mount_claim_boundary.cjs /path/to/public-checkout
// Fixed public commit 05c082e749a6320d30a4b40028b61b09e98c0d78; no game runtime changes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=process.argv[2];if(!dir)throw Error('pass checkout root');
function read(p,expected){const b=fs.readFileSync(path.join(dir,p));const sha=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==expected)throw Error('wrong blob '+p+': '+sha);return b.toString('utf8');}
function probe(game,home){
  function check(v,msg){if(!v)throw Error(msg)}
  const from=game.indexOf("const MOUNTS=["),end=game.indexOf("\n// ---------- 탈것·날개 실제 모습",from);
  const eq=game.split("\n").find(l=>l.startsWith("const eqMt=()=>"));
  const toast=home.split("\n").find(l=>l.startsWith("function gearToast(){"));
  check(from>=0&&end>from&&eq&&toast&&toast.endsWith("saveMeta();"),"source anchors");
  const boot=new Function("M","LIFE","U","HID","heroLv","saveMeta","GC",game.slice(from,end)+"\n"+eq+"\n"+toast+"}\nreturn {gearCheck,eqMt,gearToast};");
  function fixture(overrides={},saveResult=true){
    const M={maps:0,best:0,un:[],gear:{},...overrides},life={basketRun:0,merges:0,kills:0,combo:0,...(overrides.life||{})};
    const saves=[];let durable=JSON.stringify(M);
    const api=boot(M,()=>life,{tae:{g:8}},8,()=>0,()=>{saves.push(JSON.parse(JSON.stringify(M)));if(saveResult)durable=JSON.stringify(M);return saveResult;},Array(9).fill("#000"));
    return {M,api,saves,durable:()=>JSON.parse(durable)};
  }
  let checks=0;
  for(let maps=0;maps<=10;maps++)for(let basket=0;basket<=6;basket++){
    let f=fixture({maps,life:{basketRun:basket}});f.api.gearCheck();
    check(Boolean(f.M.gear.mt5)===(maps>=2),"mt5 "+maps);
    check(Boolean(f.M.gear.mt8)===(maps>=4&&basket>=5),"mt8 "+maps+" "+basket);checks+=2;
  }
  for(let maps=0;maps<=10;maps++)for(let tae=0;tae<=1;tae++)for(let all=0;all<=1;all++){
    let gear=Object.fromEntries(Array.from({length:all?8:7},(_,i)=>["mt"+(i+1),1]));
    let f=fixture({maps,un:tae?["tae"]:[],gear});f.api.gearCheck();
    check(Boolean(f.M.gear.mt9)===(maps>=6&&!!tae&&!!all),"mt9 "+maps+" "+tae+" "+all);checks++;
  }
  const legacy=fixture({maps:0,gear:{mt9:1},eqMt:"mt9"});legacy.api.gearCheck();check(legacy.api.eqMt().id==="mt9","legacy equipped right");checks++;
  const direct=fixture({maps:2,gear:{mt9:1},eqMt:"mt9"});direct.api.gearCheck();check(direct.M.eqMt==="mt9","gearCheck should retain higher");checks++;
  const toastCase=fixture({maps:2,gear:{mt9:1},eqMt:"mt9"});toastCase.api.gearToast();
  check(toastCase.M.eqMt==="mt5"&&toastCase.saves.length===2,"expected original downgrade reproduced");
  const fail=fixture({maps:2},false);fail.api.gearToast();const savesBefore=fail.saves.length;const retry=fail.api.gearCheck();
  check(fail.M.gear.mt5===1&&!fail.durable().gear.mt5&&retry.length===0&&fail.saves.length===savesBefore,"expected false-save memory grant/retry gap reproduced");
  return {predicateAndControlAssertions:checks,originalCounterexamples:2,downgrade:{before:"mt9",after:toastCase.M.eqMt,saveSnapshots:toastCase.saves.map(s=>s.eqMt)},falseSave:{memoryOwned:!!fail.M.gear.mt5,mockDurableOwned:!!fail.durable().gear.mt5,attempts:savesBefore,retryGrants:retry.length,retryWrites:fail.saves.length-savesBefore},scope:"Actual fixed public MOUNTS/WINGS/gearCheck/eqMt and gearToast pre-render prefix; synthetic M/LIFE/saveMeta; no browser, real storage or current private build."};
}
console.log(JSON.stringify(probe(read('play/game.js','9043d21edc87fab635e848a5747f0de33fa82f06'),read('play/home.js','c1191ea4e0937c105f337c886d6cf0f37d3d9ca0')),null,2));
