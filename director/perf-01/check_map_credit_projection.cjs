// Read-only public-source regression / independent reference. No game modification.
// Source: 05c082e749a6320d30a4b40028b61b09e98c0d78 (play/home.js and play/game.js).
// Usage: node check_map_credit_projection.cjs <path-to-play-folder>
function run(home,game){
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const writer=home.split("\n").find(l=>l.includes("const newMaps=Math.floor((G.r-(G.boss?1:0))/100)"));
  const reader=home.split("\n").find(l=>l.startsWith("function startPanel(force)"))?.split("const dly=")[0].replace(/^function startPanel\(force\)\{/,"");
  if(!writer||!reader||!game.includes("MOUNTS.slice(0,8).every")||!game.includes("Math.min(M.maps||0,4)")||!game.includes("Math.min(M.maps||0,6)"))throw Error("Public source anchors changed; inspect before adapting.");
  const oldWrite=new Function("M","G",writer+"\nreturn M.maps;");
  const oldRead=new Function("M",reader+"\nreturn opts;");
  // Reference only. legacyCredit is a credited access/count baseline, NOT historical boss receipts.
  function project(legacyCredit,verified){
    if(!Number.isInteger(legacyCredit)||legacyCredit<0||legacyCredit>10)throw Error("invalid legacy credit; do not silently normalize");
    if(!Array.isArray(verified)||verified.some(n=>!Number.isInteger(n)||n<1||n>10))throw Error("invalid verified region");
    const credit=new Set(Array.from({length:legacyCredit},(_,i)=>i+1));
    for(const n of verified)credit.add(n);
    const regions=[...credit].sort((a,b)=>a-b);
    return {maps:regions.length,starts:[1,...regions.filter(n=>n<10).map(n=>n*100+1)],mount:[2,4,6].map(n=>regions.length>=n),verified:[...new Set(verified)].sort((a,b)=>a-b)};
  }
  // Input assumes already committed, authenticated map-boss claims; never infer from round/pointer.
  const cases=[
    {name:"late clear with current live boss",legacy:0,r:101,boss:true,verified:[1],expected:1,starts:[1,101]},
    {name:"round advanced without actual clear",legacy:0,r:101,boss:true,verified:[],expected:0,starts:[1]},
    {name:"90 boss killed at round 100",legacy:0,r:100,boss:false,verified:[],expected:0,starts:[1]},
    {name:"sparse verified 200 clear",legacy:0,r:201,boss:false,verified:[2],expected:1,starts:[1,201]},
    {name:"repeat same region",legacy:0,r:101,boss:false,verified:[1,1],expected:1,starts:[1,101]},
    {name:"legacy credit plus repeated covered region",legacy:4,r:1,boss:false,verified:[2,2],expected:4,starts:[1,101,201,301,401]},
    {name:"legacy plus new out-of-prefix region",legacy:2,r:501,boss:false,verified:[5],expected:3,starts:[1,101,201,501]},
    {name:"last region cannot start 1001",legacy:9,r:1001,boss:false,verified:[10],expected:10,starts:[1,101,201,301,401,501,601,701,801,901]}
  ];
  const observations=cases.map(c=>{
    const old=oldWrite({maps:c.legacy},{r:c.r,boss:c.boss?{}:null});
    const p=project(c.legacy,c.verified);
    if(p.maps!==c.expected||!eq(p.starts,c.starts))throw Error(c.name);
    return {name:c.name,legacy:c.legacy,originalMaps:old,originalStarts:oldRead({maps:old}),referenceMaps:p.maps,referenceStarts:p.starts};
  });
  let exhaustive=0;
  for(let legacy=0;legacy<=10;legacy++)for(let mask=0;mask<1024;mask++){
    const ids=Array.from({length:10},(_,i)=>i+1).filter((_,i)=>mask&(1<<i));
    const p=project(legacy,ids), rev=project(legacy,[...ids].reverse().concat(ids));
    const expected=legacy+ids.filter(n=>n>legacy).length;
    if(p.maps!==expected||!eq(p,rev)||!oldRead({maps:legacy}).every(n=>p.starts.includes(n))||!eq(p.verified,ids)||p.starts.includes(1001)||p.mount.some((v,i)=>v!==(expected>=[2,4,6][i])))throw Error("projection invariant");
    exhaustive++;
  }
  let rejected=0;
  for(const [l,v] of [[-1,[]],[11,[]],[1.1,[]],[0,[0]],[0,[11]],[0,[1.5]],[0,["1"]],[0,null]]){let failed=false;try{project(l,v)}catch(e){failed=true}if(!failed)throw Error("accepted invalid input");rejected++;}
  return {sourceAnchors:"actual public home.js arithmetic and startPanel options executed; mount thresholds statically anchored only",namedCases:observations,originalProjectionDisagrees:observations.filter(o=>o.originalMaps!==o.referenceMaps||!eq(o.originalStarts,o.referenceStarts)).length,exhaustive,invalidRejected:rejected,limitations:"Reference projection only. No claim authentication, receipt persistence, actual mount ownership or online projection implementation; sparse start policy is a candidate for review, not final gameplay decision."};
}
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2];if(!dir)throw Error('Supply fixed public play folder');
console.log(JSON.stringify(run(fs.readFileSync(path.join(dir,'home.js'),'utf8'),fs.readFileSync(path.join(dir,'game.js'),'utf8')),null,2));
