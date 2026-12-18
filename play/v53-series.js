// Card-only projection. Never add collectible IDs to the cooking or combat tables.
window.series53=(()=>{
 const packs={
  me:{code:'01',cover:'me',lead:1},mom:{code:'02',cover:'mom',lead:100},
  dad:{code:'03',cover:'dad',lead:83},visit:{code:'04',cover:'visit',lead:53}
 }
 const keys=Object.keys(packs)
 const members=NYAM_SYS_DATA.units.filter(u=>u.kind==='recipe')
 const cards=new Map(),byUnit=new Map()
 for(const u of members){
  const key=keys.find(k=>packs[k].lead===u.no)||keys[(u.no-1)%keys.length]
  const id=u.art||u.id
  if(cards.has(id))throw Error('Duplicate card '+id)
  cards.set(id,{key,u});byUnit.set(u.id,id)
 }
 function list(recipes,ingredients){
  const original=new Map(recipes.map(r=>[r.id,r]))
  const projected=[]
  for(const [id,{u,key}] of cards){
   const need=u.need.map(x=>ingredients.findIndex(a=>a[0]===x)).filter(i=>i>=0)
   const r={id,series:key,unit:u.id,name:u.name,role:u.role,power:u.atk,need,
    star:u.star,signature:{title:u.skillName||u.element&&({light:"빛",water:"물",nature:"자연",fire:"불",bolt:"번개",dark:"어둠",sweet:"달콤",earth:"대지"})[u.element]||u.hero}}
   projected.push(r)
  }
  return projected.concat([...original.values()].filter(r=>!cards.has(r.id)))
 }
 const ready=id=>{const k=cards.get(id)?.u.id.slice(1);return !!(YORIMON_ART[k]||yori53[k]?.static)}
 // Each selected card can occupy at most one existing recipe. Exact keys win.
 // Snapshot on battle start so edits to a saved deck never mutate a running battle.
 function linkDeck(slots){
  const links=new Map(), loose=[]
  for(const id of slots){
   if(!id)continue
   const u=NYAM_SYS_DATA.units.find(u=>u.id===id)
   if(u?.art)links.set(u.art,id)
   else if(u&&ready(id))loose.push(u)
  }
  const recipes=collectionLab.list.filter(r=>!r.series&&!r.hidden&&!r.season&&!cards.has(r.id))
  // Some collectible ingredients have no matching combat recipe. Prefer
  // ingredient overlap, then the same combat role, then the closest strength.
  const choices=loose.map(u=>[u,recipes.map(r=>{
   const names=r.need.map(i=>M[i]?.[0])
   const common=u.need.filter(n=>names.includes(n)).length
   const fallback=(u.role===r.role?.trim()?.split(' · ')[0]?0.2:0.1)+.05/(1+Math.abs((r.highGrade||1)-u.star))
   return {r,common,score:common?common*10/(names.length+u.need.length)+Number(names.includes(u.need[0])):fallback}
  }).sort((a,b)=>b.score-a.score)])
  choices.sort((a,b)=>a[1].filter(x=>x.common).length-b[1].filter(x=>x.common).length)
  const assigned=new Set()
  for(const exact of [true,false])for(const [u,options] of choices){
   if(assigned.has(u.id))continue
   const hit=options.find(({r,common})=>!!common===exact&&!links.has(r.id))
   if(hit){links.set(hit.r.id,u.id);assigned.add(u.id)}
  }
  return links
 }
 return {packs,cards,byUnit,list,ready,linkDeck}
})()
