// Runtime projection of the bundled, validated catalog. No asset-directory requests.
(()=>{
 const {units,events,ingredients}=globalThis.nyamCatalog;
 const byId=Object.fromEntries(units.map(u=>[u.id,u]));
 const packs=Object.fromEntries(events.map(p=>[p.packId,p]));
 const live=(p,t=Date.now())=>Date.parse(p.start)<=t&&t<Date.parse(p.end);
 const permanent=(u,t=Date.now())=>{
  const p=packs[u?.packId];
  return !p||p.permanent&&Date.parse(p.end)<=t;
 };
 const available=(id,t=Date.now())=>{
  const u=byId[id];
  return !u||u.active&&(permanent(u,t)||live(packs[u.packId],t));
 };
 const pool=id=>byId[id]?.pool||'me';
 const art=k=>Object.fromEntries(units.filter(u=>u.art[k]!=null).map(u=>[u.id,u.art[k]]));
 function apply(r){
  const u=byId[r.id];
  if(!u)return r;
  for(const k of ['name','role','skill','need','hand','key','sources','power','skillName']){
   if(u[k]!=null&&JSON.stringify(r[k])!==JSON.stringify(u[k]))r[k]=u[k];
  }
  if(!u.legacy&&u.signature)r.signature=u.signature;
  if(u.labNeed&&u.need.some(i=>i>=M.length))r.need=u.labNeed;
  return r;
 }
 globalThis.nyamUnits={byId,units,packs,hasEvents:events.length>0,live,permanent,available,pool,art,apply,ingredients,
  grade:r=>byId[r.id]?.grade||r.highGrade||1,
  additions:()=>units.filter(u=>!u.legacy).map(u=>apply({id:u.id,icon:u.icon||'🍽️'}))};
})();
