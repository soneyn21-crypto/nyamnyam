(function(root){
"use strict";
const data=[
 {unit:"u41",key:"u41:7",event:"judg",name:"벚꽃 심판의 일격",family:"nature",motif:"sakura"},
 {unit:"u43",key:"u43:bless:obsidian",event:"bless",name:"흑요석 축복의 빛",family:"fire",motif:"obsidian"},
 {unit:"u45",key:"u45:bless:abyss",event:"bless",name:"심해 축복의 빛",family:"water",motif:"abyss"},
 {unit:"u53",key:"u53:judg:snow",event:"judg",name:"슈거스노우 심판의 일격",family:"ice",motif:"snow"},
 {unit:"u57",key:"u57:bless:jelly",event:"bless",name:"포도젤리 축복의 빛",family:"space",motif:"jelly"},
 {unit:"u58",key:"u58:judg:rainbow",event:"judg",name:"오색양갱 심판의 일격",family:"holy",motif:"rainbow"}
].map(x=>({...x,kind:"ult",integration:"decorations-only",lead:.18,duration:.5,tail:.22,
 atlas:"assets/vfx_v105d_"+x.motif+".webp"}));
const same=(a,b)=>(a.event===b.event&&a.kind===b.kind&&a.name===b.name);
function apply(registry){
  const units=registry.units.map(unit=>{
    const replacement=data.find(x=>x.unit===unit.id);if(!replacement)return unit;
    const matches=unit.routes.filter(r=>same(r,replacement));if(matches.length>1)throw Error("ambiguous blessing/judgment "+unit.id);
    if(!matches.length&&unit.routes.some(r=>r.key===replacement.key))throw Error("route key collision "+replacement.key);
    const routes=matches.length?unit.routes.map(r=>same(r,replacement)?{...r,...replacement,key:r.key}:r):[...unit.routes,replacement];
    return {...unit,routes};
  });
  return {...registry,units};
}
const api={data,apply,same};
if(typeof module==="object"&&module.exports)module.exports=api;else root.UltimateSixRegistry=api;
})(globalThis);
