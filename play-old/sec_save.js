// Codex 보안 검수 local-save.js (v105e 실험판 연결본): 거대 판 저장 칸 형식 [k,별,잠금,가로,세로] 허용으로 1곳 수정. 읽기 전용 점검(차단·자동 수정 안 함)
(() => {
"use strict";
const own=(o,k)=>Object.hasOwn(o,k);
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const uint=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const token=x=>typeof x==="string"&&/^[A-Za-z0-9_.:-]{1,128}$/.test(x);
const reject=(code)=>({ok:false,code});

function assessLocalSave(raw,kind="meta",knownUnits=null){
  if(raw===null)return {ok:true,state:"absent"};
  if(typeof raw!=="string"||new TextEncoder().encode(raw).length>4*1024*1024)return reject("backup_required");
  let save;
  try{save=JSON.parse(raw)}catch{return reject("backup_required")}
  if(!object(save)||!["meta","run"].includes(kind))return reject("backup_required");
  const issues=[];
  const fields=kind==="meta"?["pearl","gem","shell","best","maps","runs"]:["r","startR","coins","kills","nsum"];
  for(const field of fields)if(own(save,field)&&!uint(save[field]))issues.push("number:"+field);
  if(kind==="meta"){
    for(const field of ["un","deck","inv"])if(own(save,field)&&!Array.isArray(save[field]))issues.push("shape:"+field);
    for(const field of ["lv","eq"])if(own(save,field)&&!object(save[field]))issues.push("shape:"+field);
    if(Array.isArray(save.deck)&&!save.deck.every(g=>Array.isArray(g)&&g.every(x=>typeof x==="string")))issues.push("shape:deck_members");
    if(Array.isArray(save.un)&&save.un.some(x=>typeof x!=="string"))issues.push("shape:owned_units");
    if(Array.isArray(save.un)&&knownUnits&&save.un.some(x=>typeof x==="string"&&!knownUnits.has(x)))issues.push("review:unknown_unit");
    if(object(save.tk)&&Object.keys(save.tk).some(x=>["n","g"].includes(x)&&!uint(save.tk[x])))issues.push("number:ticket");
    if(Array.isArray(save.inv)){
      const items=new Set();
      for(const x of save.inv){
        if(!object(x)||!token(x.u)||!token(x.s)||!uint(x.lv)||items.has(x.u)){issues.push("review:equipment");break}
        items.add(x.u);
      }
      if(object(save.eq)&&Object.values(save.eq).some(id=>!items.has(id)))issues.push("review:equipped_reference");
    }
  }else if(own(save,"cells")&&(!Array.isArray(save.cells)||!save.cells.every(x=>x===null||typeof x==="string"||(Array.isArray(x)&&x.length>=2&&x.length<=5&&typeof x[0]==="string"&&uint(x[1])))))issues.push("shape:cells");
  return {ok:!issues.length,state:issues.length?"review":"compatible",issues};
}

function stageLocalMigration(storage,sourceKey,stagingKey,kind,convert){
  if(typeof sourceKey!=="string"||!sourceKey.length||typeof stagingKey!=="string"||
     !stagingKey.startsWith(sourceKey+".stage.")||typeof convert!=="function")return reject("invalid_migration");
  try{
    const source=storage.getItem(sourceKey), review=assessLocalSave(source,kind);
    if(!review.ok||review.state==="absent")return review;
    if(storage.getItem(stagingKey)!==null)return reject("staging_exists");
    const candidate=JSON.stringify(convert(JSON.parse(source)));
    if(!assessLocalSave(candidate,kind).ok)return reject("migration_review");
    if(storage.getItem(sourceKey)!==source)return reject("source_changed");
    storage.setItem(stagingKey,candidate);
    if(storage.getItem(stagingKey)!==candidate)return reject("storage_unverified");
    if(storage.getItem(sourceKey)!==source)return reject("source_changed");
    return {ok:true,state:"staged",stagingKey};
  }catch{return reject("storage_unavailable")}
}
if(typeof module==="object"&&module.exports)module.exports={assessLocalSave,stageLocalMigration,own,object,uint,token,reject};else globalThis.NyamSaveReview=Object.freeze({assessLocalSave,stageLocalMigration});
})();
