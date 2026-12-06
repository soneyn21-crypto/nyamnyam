// Isolated director prototype, not an integrated game patch.
 // Source baseline: exp/v104 7613fcb08ba458d7ddfcf0fb0f70c59b4d1c8fc0
 // home.js:85-88,260-271 M.team (5); tb.js:6 teamFull(); game.js:444 cardPower.
 // Separate legacy M.deck (data.js:229, game.js:481-482, home.js:235-244) MUST NOT be overwritten.
 // This is a minimal preference preview, not balanced DPS simulation or automatic merge.
 // No RNG, save, currency, unlock, equip, or UI changes. Fixed means user-selected team members,
 // not existing in-battle cell.lock. Adapter must check live mode and ownership again on confirmation.
 // needAir is an optional hard preference, not proof of actual matchup strength.
 // Run: node team-preview-prototype.js (synthetic fixtures, no game runtime required).
"use strict";
function previewTeam({owned,units,fixed=[],style="balanced",limit=5,needAir=false}) {
  // Adapter supplies power (cardPower), hit (dmg * lvMul), rate, air from verified mode rules.
  const styles=new Set(["balanced","speed","burst"]);
  if(!styles.has(style)||!Number.isInteger(limit)||limit<1||limit>5)throw new Error("invalid style or capacity");
  const valid=id=>typeof id==="string"&&Object.prototype.hasOwnProperty.call(units,id)&&units[id]&&["power","hit","rate"].every(k=>Number.isFinite(units[id][k])&&units[id][k]>=0);
  const ids=[...new Set(owned)].filter(valid);
  const keep=[...new Set(fixed)];
  if(keep.length>limit||keep.some(id=>!ids.includes(id)))throw new Error("fixed selection unavailable");
  const metric=id=>style==="speed"?units[id].rate:style==="burst"?units[id].hit:units[id].power;
  const ranked=ids.slice().sort((a,b)=>metric(b)-metric(a)||units[b].power-units[a].power||(a<b?-1:a>b?1:0));
  const team=keep.slice();
  if(needAir&&!team.some(id=>units[id].air===true)&&team.length<limit){
    const air=ranked.find(id=>units[id].air===true&&!team.includes(id));
    if(air)team.push(air);
  }
  for(const id of ranked){if(team.length>=limit)break;if(!team.includes(id))team.push(id)}
  return {team,style,warnings:[...(needAir&&!team.some(id=>units[id].air===true)?["AIR_UNCOVERED"]:[]),...(team.length<limit?["SLOTS_UNFILLED"]:[])]};
}
function selfTest(){
  const units={a:{power:10,hit:2,rate:5,air:false},b:{power:10,hit:5,rate:2,air:false},c:{power:6,hit:3,rate:2,air:true},d:{power:8,hit:4,rate:2,air:false},e:{power:9,hit:9,rate:1,air:false},unowned:{power:999,hit:999,rate:999,air:true}};
  const base={owned:["a","b","c","d","e","a","missing"],units,limit:2};
  const before=JSON.stringify(base);
  let count=0;
  const eq=(actual,expected,label)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw new Error(label);count++};
  const rejects=(f,label)=>{let ok=false;try{f()}catch(e){ok=true}eq(ok,true,label)};
  eq(previewTeam({...base,style:"speed"}).team,["a","b"],"speed");
  eq(previewTeam({...base,style:"burst"}).team,["e","b"],"burst");
  eq(previewTeam({...base,style:"balanced"}).team,["a","b"],"balanced");
  eq(previewTeam({...base,style:"burst",fixed:["a"],needAir:true}).team,["a","c"],"fixed and air");
  eq(previewTeam({...base,fixed:["a","b"],needAir:true}).warnings,["AIR_UNCOVERED"],"full fixed");
  eq(previewTeam({...base,owned:["a"],limit:5,needAir:true}).warnings,["AIR_UNCOVERED","SLOTS_UNFILLED"],"missing roles");
  eq(previewTeam({...base,owned:["a","a"],limit:2}).team,["a"],"duplicate");
  eq(previewTeam({...base,owned:[]}).team,[],"empty owned");
  rejects(()=>previewTeam({...base,fixed:["unowned"]}),"unowned fixed");
  rejects(()=>previewTeam({...base,fixed:["a","b","c"]}),"too many fixed");
  rejects(()=>previewTeam({...base,style:"unknown"}),"invalid style");
  eq(previewTeam({...base,owned:base.owned.slice().reverse()}).team,["a","b"],"stable ties");
  eq(JSON.stringify(base),before,"read only");
  return count;
}
if(typeof module!=="undefined"){module.exports={previewTeam,selfTest};if(require.main===module)console.log("PASS "+selfTest()+" synthetic checks")}
