// ---------- 저장 안전망 ----------
// 정상 저장: fd2_meta_<프로필> (예전 버전과 같은 형식 그대로 → 되돌려도 읽힘)
// 검증 표시: fd2_meta_<프로필>__h  {h:해시, n:길이, ts, sv}
// 검증된 백업: __bk1(최근·저장마다) · __bk2(5분 전 세대) · __boot(이번 실행 시작 시점) — 정상으로 확인된 데이터만 들어감
// 손상본 보관: __broken (덮어쓰기 전에 원본 그대로 남김)
// 가져오기/되돌리기 직전 상태: __pre
const SAVE_VER=1;
const NSX=window.SAVE_NS||'',KP='fd'+NSX+'_prof'; // 실험판은 저장 이름에 글자 하나를 더 붙여 원래 저장과 완전히 분리 (fd 앞글자는 유지)
const SAVE={locked:false,ro:false,fails:0,lastOk:0,lastBk:0,recovered:null,notes:[],tab:null,suspend:0};
// R02: same keys/schema, one bounded recovery journal and previous raw pair per profile.
// R03: Web Locks are optional; the lease is used only with a held exclusive lock.
// R04: synchronous optimistic guard and durable conflict evidence. No CAS claim.
// R05: fallback import, repair, and journal resolution share the ordinary-write claim.
// Individual localStorage operations are NOT compare-and-swap.
function r05Guard(key,keys,values,journal){
 if(!r02CanWrite()||!r04OwnClaim(key)||r02Get(key+'__r02txn')!==journal||!r02Same(keys,values))
  throw Error('R05 writer/generation conflict');
}
function r05Acquire(key,keys,values,journal,draft){
 if(r04ForeignLease()||r04ForeignClaim(key)||!r02CanWrite()||r02Get(key+'__r02txn')!==journal||!r02Same(keys,values))throw Error('R05 preclaim conflict');
 const token=JSON.stringify({v:1,tab:SAVE.tab,draft:draft.key,ts:Date.now()});
 SAVE.r04Claim=token;SAVE.r04Busy=true;
 try{r04WriteRaw(r04ClaimKey(key),token);r05Guard(key,keys,values,journal);return token}
 catch(e){r04Release(key,token);throw e}
}
function r05Release(key,token){
 // An ambiguous interrupted journal stays associated with its evidence until
 // the existing explicit "other tabs closed" confirmation/restart path.
 try{if(token&&r02Get(key+'__r02txn')!==null&&r02Get(r04ClaimKey(key))===token){SAVE.r04Claim=null;SAVE.r04Busy=false;return}}catch(_){}
 r04Release(key,token);
}
function r05Conflict(key,meta,run,why,draft){
 let d=draft,rec=null;
 try{
  if(!d)d=r04Record(key,meta,r04Pair(key),'conflict',run);
  else r04FinishDraft(d,'conflict');
  rec=d.rec;SAVE.r04ArchiveRecord=rec;SAVE.r04ConflictArchived=true;
 }catch(_){try{rec={v:1,key,phase:'volatile',proposed:typeof meta==='string'?meta:JSON.stringify(meta),run,runVerifiedPair:false};SAVE.r04VolatileConflict=rec;SAVE.r04ArchiveRecord=rec}catch(_){}}
 r04Warn(why,rec);return false;
}
function r05Step(key,keys,values,journal,i,value){
 r05Guard(key,keys,values,journal);
 r04WriteRaw(keys[i],value);values[i]=value;
 r05Guard(key,keys,values,journal);
}
function r05JournalStep(key,keys,values,oldRaw,newRaw){
 r05Guard(key,keys,values,oldRaw);
 r04WriteRaw(key+'__r02txn',newRaw);
 r05Guard(key,keys,values,newRaw);
}
function r05ResolveOwned(key,runKey,raw){
 const keys=r02Keys(key,runKey),j=r02Decode(raw,keys),values=r02Snapshot(keys);
 r05Guard(key,keys,values,raw);
 if(j.phase==='prepared'){
  if(values.some((v,i)=>v!==j.before[i]&&v!==j.after[i]))throw Error('R05 foreign generation');
  for(let i=keys.length-1;i>=0;i--)if(values[i]!==j.before[i])r05Step(key,keys,values,raw,i,j.before[i]);
 }else if(!r02Same(keys,j.after))throw Error('R05 committed generation differs');
 const expected=j.phase==='prepared'?j.before:j.after;
 r05JournalStep(key,keys,expected,raw,null);
 return j.phase;
}
function r05TxnOwned(key,runKey,before,after){
 const keys=r02Keys(key,runKey),jk=key+'__r02txn',values=before.slice();
 const prepared=r02Journal({v:1,phase:'prepared',keys,before,after});
 const committed=r02Journal({v:1,phase:'committed',keys,before,after});
 let attempted=false,commitStarted=false;
 try{
  r05Guard(key,keys,values,null);attempted=true;
  r05JournalStep(key,keys,values,null,prepared);
  for(let i=0;i<keys.length;i++)if(before[i]!==after[i])r05Step(key,keys,values,prepared,i,after[i]);
  commitStarted=true;r05JournalStep(key,keys,after,prepared,committed);
  return r05ResolveOwned(key,runKey,committed)==='committed';
 }catch(_){
  try{
   if(!r02CanWrite()||!r04OwnClaim(key))throw Error('R05 owner lost');
   const live=r02Get(jk);
   if(attempted&&(live===prepared||live===committed))return r05ResolveOwned(key,runKey,live)==='committed';
   if(live===null&&r02Same(keys,before))return false;
   if(commitStarted&&live===null&&r02Same(keys,after))return true;
  }catch(_){}
  return r02Freeze('가져오기 충돌 또는 중단 기록을 확인하지 못했어요');
 }
}
function r05Repair(key,runKey,before,after){
 const keys=r02Keys(key,runKey);
 let d=null,token=null,ok=false;
 try{
  d=r04Record(key,after[0],[before[0],before[1]],'prepared',after[2]);
  token=r05Acquire(key,keys,before,null,d);
  ok=r05TxnOwned(key,runKey,before,after);
  if(!ok)return r05Conflict(key,after[0],after[2],'저장 복구가 충돌했어요',d);
  r05Guard(key,keys,after,null);r04FinishDraft(d,'confirmed',[after[0],after[1]]);r05Guard(key,keys,after,null);
  return true;
 }catch(_){return r05Conflict(key,after[0],after[2],'저장 복구 확인에 실패했어요',d)}
 finally{if(token)r05Release(key,token)}
}
function r05Recover(key,runKey,raw){
 const keys=r02Keys(key,runKey),j=r02Decode(raw,keys),before=r02Snapshot(keys);
 let d=null,token=null;
 try{
  if(r04ForeignClaim(key)||r04ForeignLease()||!r02CanWrite())throw Error('live writer');
  d=r04Record(key,j.after[0],[before[0],before[1]],'prepared',j.after[2]);
  token=r05Acquire(key,keys,before,raw,d);
  const phase=r05ResolveOwned(key,runKey,raw),pair=phase==='prepared'?j.before:j.after;
  r05Guard(key,keys,pair,null);
  // A rolled-back intent stays distinguishable from a committed import.
  r04FinishDraft(d,phase==='prepared'?'conflict':'confirmed',phase==='committed'?[pair[0],pair[1]]:undefined);
  r05Guard(key,keys,pair,null);
  return phase;
 }catch(e){if(d)r05Conflict(key,j.after[0],j.after[2],'중단 기록 복구를 확인하지 못했어요',d);throw e}
 finally{if(token)r05Release(key,token)}
}
function r05Import(key,runKey,o){
 let keys,before,after,d=null,token=null,s,run;
 try{
  keys=r02Keys(key,runKey);s=JSON.stringify(o.m);run=o.run?JSON.stringify(o.run):null;
  if(SAVE.ro||SAVE.suspend||!r02CanWrite()||r04ForeignClaim(key)||r04ObservedChange(key)||r02Get(key+'__r02txn')!==null){
   r05Conflict(key,s,run,'다른 창 또는 중단된 저장과 충돌했어요',null);return '다른 창의 기록과 충돌했어요. 보관 기록을 확인해 주세요';
  }
  before=r02Snapshot(keys);after=before.slice();const h=_parse(before[1]);
  if((h&&h.ts>(SAVE.seen||0))||(SAVE.r04Seen&&!r04Equal(SAVE.r04Seen,[before[0],before[1]]))){
   r05Conflict(key,s,run,'다른 창에 더 새 저장이 있어요',null);return '다른 창에 더 새 저장이 있어요';
  }
  const ts=Math.max(Date.now(),(SAVE.seen||0)+1,(h&&h.ts||0)+1,Number(o.m.sts)||0);
  after[6]=JSON.stringify({ts,meta:before[0],header:before[1],run:before[2]});
  if(before[0]!==null&&before[0]!=='null'){
   if(!validMeta(_parse(before[0])))after[3]=r02Backup(before[0],ts);
   else after[5]=JSON.stringify({ts,why:'가져오기 전 손상 원본',raw:before[0]});
  }
  after[0]=s;after[1]=r02Header(s,ts,o.sv||0);after[2]=run;after[4]=r02Backup(s,ts);
  d=r04Record(key,s,[before[0],before[1]],'prepared',run);
  token=r05Acquire(key,keys,before,null,d);
  if(!r05TxnOwned(key,runKey,before,after)){
   r05Conflict(key,s,run,'가져오기 실패 또는 충돌 기록이 있어요',d);return '가져오기를 확인하지 못했어요. 보관 기록을 비교해 주세요';
  }
  r05Guard(key,keys,after,null);r04FinishDraft(d,'confirmed',[s,after[1]]);r05Guard(key,keys,after,null);
  SAVE.seen=ts;SAVE.r04Key=key;SAVE.r04Seen=[s,after[1]];SAVE.r02BadRun=false;SAVE.r02NoReset=false;return '';
 }catch(_){
  if(s!==undefined)r05Conflict(key,s,run,'가져오기 충돌 또는 쓰기 확인에 실패했어요',d);
  return '가져오기를 확인하지 못했어요. 보관 기록을 비교해 주세요';
 }finally{if(token)r05Release(key,token)}
}

function r04Fallback(){return window.__nyamR03Mode==='fallback'}
function r04Pair(key){return [r02Get(key),r02Get(key+'__h')]}
function r04Equal(a,b){return !!a&&!!b&&a[0]===b[0]&&a[1]===b[1]}
function r04Remember(key){SAVE.r04Key=key;SAVE.r04Seen=r04Pair(key)}
function r04ForeignLease(){
 if(!r04Fallback()||!SAVE.r02LeaseKey)return false;
 const l=_parse(r02Get(SAVE.r02LeaseKey));
 return !!(l&&l.id&&l.id!==SAVE.tab&&Number.isFinite(l.t)&&Date.now()-l.t<6000);
}
function r04ClaimKey(key){return key+'__r04claim'}
function r04ForeignClaim(key){
 const raw=r02Get(r04ClaimKey(key));
 return raw!==null&&raw!==SAVE.r04Claim;
}
function r04OwnClaim(key){return !!SAVE.r04Claim&&r02Get(r04ClaimKey(key))===SAVE.r04Claim}
function r04WriteRaw(k,v){
 if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
 if(r02Get(k)!==v)throw Error('R04 storage verify');
}
function r04CopyRecord(rec){
 // This is conflict evidence, not a ready-to-import NYAM1 pair: the observed
 // run may belong to a different branch. Never combine currencies/receipts.
 try{
  const raw=JSON.stringify(rec);
  if(typeof _copy==='function'){_copy(raw,()=>{try{saveNote('충돌 원본을 복사했어요. 현재 기록과 비교할 때 사용하세요.',1)}catch(_){}});return}
  if(typeof prompt==='function')prompt('충돌 원본 기록 (직접 가져오기 금지)',raw);
 }catch(_){}
}
function r04Warn(why,rec,claim){
 SAVE.ro=true;SAVE.r04Conflict=true;
 const buttons=[];
 if(rec)buttons.push(['보관 기록 복사',()=>r04CopyRecord(rec)]);
 if(claim&&claim.key&&claim.raw)buttons.push(['다른 창 닫고 다시 열기',()=>{
  try{
   if(typeof confirm!=='function'||!confirm('다른 게임 창을 모두 닫았나요? 중단 기록은 보관하고 잠금만 해제합니다.'))return;
   if(r02Get(r04ClaimKey(claim.key))!==claim.raw)return;
   const held=_parse(claim.raw);
   if(!held||typeof held.draft!=='string'||!held.draft.startsWith(claim.key+'__r04draft_')||!r02Get(held.draft))return;
   // Archive remains; no primary/backup restore here. Old writer rechecks ownership.
   r04WriteRaw(r04ClaimKey(claim.key),null);location.reload();
  }catch(_){}
 }]);else buttons.push(['다시 열기',()=>location.reload()]);
 try{saveNote(why+(rec?(rec.phase==='volatile'?' · 이 창에서 충돌 원본을 복사해 두세요.':' · 기록 비교/복구용 보관본을 남겼어요.'):'')+' · 이 창의 진행은 저장하지 않아요.',0,buttons,1)}catch(_){}
 return false;
}
function r04Record(key,m,base,phase,runOverride){
 const proposed=typeof m==='string'?m:JSON.stringify(m);
 const old=SAVE.r04Draft&&_parse(r02Get(SAVE.r04Draft));
 // Retain unresolved evidence. Only replace this tab's confirmed draft when its
 // acknowledged pair is still the base. Never replace another tab's evidence.
 let k=SAVE.r04Draft;
 if(!k||!old||old.phase!=='confirmed'||!r04Equal(old.committed,base)){
  let n=(SAVE.r04Seq||0)+1;SAVE.r04Seq=n;
  k=key+'__r04draft_'+String(SAVE.tab||Date.now().toString(36))+'_'+n.toString(36);
  if(r02Get(k)!==null)throw Error('draft collision');
 }
 const rec={v:1,key,phase,base,seen:SAVE.r04Seen||null,proposed,run:runOverride===undefined?r02Get(r02RunKey(key)):runOverride,runVerifiedPair:false,ts:Date.now()};
 r04WriteRaw(k,JSON.stringify(rec));SAVE.r04Draft=k;return {key:k,rec};
}
function r04ArchiveConflict(key,m,why){
 let rec=SAVE.r04ArchiveRecord||null;
 try{
  if(!SAVE.r04ConflictArchived&&m&&typeof m==='object'&&!validMeta(m)){
   const base=r04Pair(key),d=r04Record(key,m,base,'conflict');
   rec=d.rec;SAVE.r04ConflictArchived=true;SAVE.r04ArchiveRecord=rec;
  }
 }catch(_){try{rec={key,proposed:JSON.stringify(m),run:r02Get(r02RunKey(key)),phase:'volatile'};SAVE.r04VolatileConflict=rec;SAVE.r04ArchiveRecord=rec}catch(_){}
  why+=' · 보관 공간도 부족해 이 창에서만 복사할 수 있어요';
 }
 return r04Warn(why,rec);
}
function r04ObservedChange(key){
 if(!SAVE.r04Seen)return false;
 return !r04Equal(SAVE.r04Seen,r04Pair(key));
}
function r04StorageWatch(key){
 if(!r04Fallback())return;
 try{addEventListener('storage',e=>{
  if(SAVE.r04Busy||SAVE.ro||!e||![key,key+'__h',SAVE.r02LeaseKey].includes(e.key))return;
  try{if(r04ObservedChange(key)||r04ForeignLease()){
   let m=null;try{if(typeof M==='object')m=M}catch(_){}
   r04ArchiveConflict(key,m,'다른 창의 저장 변경을 감지했어요');
  }}catch(_){}
 })}catch(_){}
}
function r04PendingNotice(key){
 if(!r04Fallback())return;
 try{
  const raw=r02Get(r04ClaimKey(key));
  if(raw!==null){
   const held=_parse(raw),draft=held&&typeof held.draft==='string'&&held.draft.startsWith(key+'__r04draft_')?_parse(r02Get(held.draft)):null;
   r04Warn('다른 창의 저장 작업 또는 중단된 기록이 남아 있어요',draft,{key,raw});
   // The game may replace the initial banner during boot; show this notice once again after boot.
   addEventListener('DOMContentLoaded',()=>setTimeout(()=>r04Warn('다른 창의 저장 작업 또는 중단된 기록이 남아 있어요',draft,{key,raw}),0),{once:true});
   return;
  }
  // A committed historical draft is not an unresolved conflict. Archive keys
  // are not auto-deleted; show the first unresolved record after a reload.
  if(typeof localStorage.key!=='function')return;
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);if(!k||!k.startsWith(key+'__r04draft_'))continue;
   const d=_parse(r02Get(k));if(!d||d.key!==key||!['prepared','conflict'].includes(d.phase))continue;
   try{saveNote('비교가 필요한 저장 보관본이 있어요. 자동 합치지 않아요.',0,[['보관 기록 복사',()=>r04CopyRecord(d)]],1)}catch(_){}
   break;
  }
 }catch(_){}
}
function r04FinishDraft(d,phase,committed){
 if(!d)return;
 const next={...d.rec,phase};if(committed)next.committed=committed;
 r04WriteRaw(d.key,JSON.stringify(next));d.rec=next;
}
function r04Release(key,token){
 try{if(token&&r02Get(r04ClaimKey(key))===token)r04WriteRaw(r04ClaimKey(key),null)}catch(_){}
 SAVE.r04Claim=null;SAVE.r04Busy=false;
}
function r04HasBackup(key){
 return ['__bk1','__bk2','__boot','__pre'].some(s=>r02Get(key+s)!==null);
}

function r02Freeze(why){
 SAVE.locked=true; SAVE.r02Frozen=true; SAVE.lockWhy=why; SAVE.suspend=Math.max(1,SAVE.suspend||0);
 try{saveNote(why+' · 기록을 덮어쓰지 않아요. 다른 창을 닫고 다시 열어 주세요.',0,[['다시 열기',()=>location.reload()]],1)}catch(_){}
 return false;
}
function r02CanWrite(){
 if(SAVE.ro)return false;
 // Lockless/in-app and memory fallback: no tab lock, no boot restriction.
 if(window.__nyamR03Mode==='memory')return true;
 if(r04Fallback()){try{if(r04ForeignLease()||(SAVE.r04Key&&r04ForeignClaim(SAVE.r04Key))){if(!SAVE.ro)r04Warn('다른 창의 저장 권한을 확인했어요',SAVE.r04ArchiveRecord||null);return false}return true}catch(_){return false}}
 try{
  if(window.__nyamR02Held!==true||!SAVE.r02LeaseKey||!SAVE.tab)throw Error('lease');
  const lease=_parse(localStorage.getItem(SAVE.r02LeaseKey));
  if(!lease||lease.id!==SAVE.tab)throw Error('owner');
  return true;
 }catch(_){SAVE.ro=true;try{saveNote('저장 권한을 잃었어요. 다른 창을 닫고 다시 열어 주세요.',0,[['다시 열기',()=>location.reload()]],1)}catch(_){}return false}
}
function r02RunKey(key){
 const p='fd'+NSX+'2_meta_';
 if(typeof key!=='string'||!key.startsWith(p)||key.length<=p.length)throw Error('profile key');
 return 'fd'+NSX+'2_run_'+key.slice(p.length);
}
function r02Keys(key,runKey){
 if(runKey!==r02RunKey(key))throw Error('run key');
 return [key,key+'__h',runKey,key+'__pre',key+'__bk1',key+'__broken',key+'__r02previous'];
}
function r02Get(k){return localStorage.getItem(k)}
function r02Put(k,v){
 if(!r02CanWrite())throw Error('owner lost');
 if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
 if(r02Get(k)!==v)throw Error('write verification');
}
function r02Snapshot(keys){return keys.map(r02Get)}
function r02Same(keys,values){return keys.every((k,i)=>r02Get(k)===values[i])}
function r02Journal(j){
 const body=JSON.stringify(j);return JSON.stringify({h:_fnv(body),d:body});
}
function r02Decode(raw,keys){
 const e=_parse(raw),j=e&&typeof e.d==='string'&&e.h===_fnv(e.d)?_parse(e.d):null;
 if(!j||j.v!==1||!['prepared','committed'].includes(j.phase)||!Array.isArray(j.keys)||j.keys.length!==keys.length||!keys.every((k,i)=>j.keys[i]===k)||![j.before,j.after].every(a=>Array.isArray(a)&&a.length===keys.length&&a.every(v=>v===null||typeof v==='string')))throw Error('invalid journal');
 return j;
}
function r02Resolve(key,runKey){
 const jk=key+'__r02txn',keys=r02Keys(key,runKey),raw=r02Get(jk);
 if(raw===null)return 'none';
 if(r04Fallback())return r05Recover(key,runKey,raw);
 const j=r02Decode(raw,keys);
 if(!r02CanWrite())throw Error('owner lost');
 if(j.phase==='prepared'){
  // Every affected value must still be one of this transaction's two values.
  // Do not roll back a newer writer's unrelated changes.
  if(keys.some((k,i)=>{const v=r02Get(k);return v!==j.before[i]&&v!==j.after[i]}))throw Error('journal conflict');
  for(let i=keys.length-1;i>=0;i--)if(r02Get(keys[i])!==j.before[i])r02Put(keys[i],j.before[i]);
  if(!r02Same(keys,j.before))throw Error('rollback verification');
 }else if(!r02Same(keys,j.after))throw Error('committed journal conflict');
 r02Put(jk,null);
 return j.phase;
}
function r02Pending(key){
 try{if(r02Get(key+'__r02txn')===null)return false}catch(_){}
 r02Freeze('미완료 저장 복구가 필요해요');return true;
}
function r02Transaction(key,runKey,before,after){
 if(r04Fallback())return r05Repair(key,runKey,before,after);
 const keys=r02Keys(key,runKey),jk=key+'__r02txn';
 const j={v:1,phase:'prepared',keys,before,after};let committed=false;
 try{
  if(!r02CanWrite()||SAVE.suspend||r02Get(jk)!==null||!r02Same(keys,before))return false;
  r02Put(jk,r02Journal(j));
  for(let i=0;i<keys.length;i++)if(before[i]!==after[i])r02Put(keys[i],after[i]);
  if(!r02Same(keys,after))throw Error('final verification');
  j.phase='committed';r02Put(jk,r02Journal(j));committed=true;
  r02Resolve(key,runKey);return true;
 }catch(_){
  try{
   if(!r02CanWrite())throw Error('owner lost');
   const raw=r02Get(jk);
   if(raw!==null){
    const actual=r02Decode(raw,keys);
    if(JSON.stringify(actual.before)!==JSON.stringify(before)||JSON.stringify(actual.after)!==JSON.stringify(after))throw Error('foreign journal');
    return r02Resolve(key,runKey)==='committed';
   }
   if(committed&&r02Same(keys,after))return true; // deletion succeeded before an exception
   if(r02Same(keys,before))return false;
  }catch(_){}
  return r02Freeze('저장 중단 기록의 복구를 확인하지 못했어요');
 }
}
function r02Backup(raw,ts){
 return JSON.stringify({ts,sv:SAVE_VER,h:_fnv(raw),d:raw});
}
function r02Header(raw,ts,sv=SAVE_VER){
 return JSON.stringify({h:_fnv(raw),n:raw.length,ts,sv});
}
function r02BestBk(key){
 const valid=[];
 for(const s of ['__bk1','__bk2','__boot','__pre']){
  const e=_parse(r02Get(key+s));if(!e||typeof e.d!=='string'||_fnv(e.d)!==e.h)continue;
  const m=_parse(e.d);if(validMeta(m))continue;
  valid.push({k:s,ts:e.ts||0,sv:e.sv||0,m,str:e.d});
 }
 const h=_parse(r02Get(key+'__h'));
 if(h&&h.h){
  const exact=valid.find(b=>_fnv(b.str)===h.h&&(!Number.isFinite(h.n)||b.str.length===h.n));
  if(exact)return exact;
  if(valid.length)SAVE.r04Ambiguous=true;
  return null;
 }
 // Old backups without a verified header: one unique body is recoverable;
 // multiple different records have no reliable ordering. Do not guess by clock.
 if(valid.length&&valid.every(b=>b.str===valid[0].str))return valid[0];
 if(valid.length)SAVE.r04Ambiguous=true;
 return null;
}
function r02MayCopy(key){
 try{return r02CanWrite()&&!SAVE.locked&&!SAVE.suspend&&r02Get(key+'__r02txn')===null&&r02Get(key)===null&&!r04HasBackup(key)}
 catch(_){return r02Freeze('저장 원본을 읽을 수 없어요')}
}
function r02ReadPrimary(key){
 const raw=r02Get(key);
 if(raw===null||raw==='null')return {none:true};
 const m=_parse(raw),h=_parse(r02Get(key+'__h'));
 if(m===undefined)return {bad:'저장 내용이 잘렸어요',raw};
 if(validMeta(m))return {bad:validMeta(m),raw};
 // Only accept a mismatched header when a strictly newer, structurally valid
 // ordinary meta write may have reached disk before its header.
 if(h&&h.h&&_fnv(raw)!==h.h&&!(Number.isFinite(m.sts)&&m.sts>h.ts))return {bad:'저장 내용이 바뀌었어요',raw};
 return {m,raw};
}
function r02CheckRun(runKey){
 const raw=r02Get(runKey);if(raw!==null&&raw!=='null'&&!validRun(_parse(raw))){
  SAVE.locked=true;SAVE.r02BadRun=true;SAVE.lockWhy='진행 중인 판 저장이 손상됐어요';
 }
}

function _fnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)}
function _lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function _lsSet(k,v){localStorage.setItem(k,v)} // 실패는 호출한 쪽에서 처리
function _lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function _parse(s){try{return JSON.parse(s)}catch(e){return undefined}}
// 메타 저장 구조 검사 (값 범위와 자료형만 — 게임 규칙은 건드리지 않음)
function validMeta(m){
 if(!m||typeof m!=='object'||Array.isArray(m))return '저장 형식이 아니에요';
 const num=k=>m[k]==null||(typeof m[k]==='number'&&isFinite(m[k])&&m[k]>=0);
 for(const k of ['pearl','gem','shell','best','maps','runs'])if(!num(k))return k+' 값이 이상해요';
 if(!Array.isArray(m.un)||m.un.some(x=>typeof x!=='string'))return '카드 목록이 이상해요';
 if(m.deck!=null&&!Array.isArray(m.deck))return '덱이 이상해요';
 if(m.lv!=null&&(typeof m.lv!=='object'||Array.isArray(m.lv)))return '카드 레벨이 이상해요';
 if(m.tk!=null&&typeof m.tk!=='object')return '뽑기권이 이상해요';
 return '';
}
function validRun(r){return r&&typeof r==='object'&&r.r>=1&&Array.isArray(r.cells)&&[20,24,30].includes(r.cells.length)&&(r.bc?r.cells.length===r.bc*r.br:r.cells.length===20)&&Array.isArray(r.fruits)}
function metaSum(m){return {pearl:m.pearl||0,gem:m.gem||0,best:m.best||0,cards:(m.un||[]).length,runs:m.runs||0}}
// 백업 칸 읽기: {ts,sv,h,d}
function readBk(k){const e=_parse(_lsGet(k));if(!e||typeof e.d!=='string'||_fnv(e.d)!==e.h)return null;const m=_parse(e.d);if(validMeta(m))return null;return {ts:e.ts||0,sv:e.sv||0,m,str:e.d}}
function writeBk(k,str,ts){try{_lsSet(k,JSON.stringify({ts:ts||Date.now(),sv:SAVE_VER,h:_fnv(str),d:str}));return true}catch(e){return false}}
// 정상 저장 읽기: 문제 없으면 {m}, 손상이면 {bad:이유, raw}
function readPrimary(key){const raw=_lsGet(key);if(raw==null)return {none:true};
 const m=_parse(raw);if(m===undefined)return {bad:'저장 내용이 잘렸어요',raw};if(m===null)return {none:true};
 // 확인값과 다르더라도, 데이터가 확인값보다 나중에 쓰였다면(기록 도중 종료) 정상으로 봄
 const h=_parse(_lsGet(key+'__h'));if(h&&h.h&&_fnv(raw)!==h.h&&m&&m.sts&&m.sts===h.ts)return {bad:'저장 내용이 바뀌었어요',raw};
 const v=validMeta(m);if(v)return {bad:v,raw};return {m,raw}}
// 시작할 때 한 번: 정상 → 그대로 / 손상 → 백업에서 자동 복구 / 복구 실패 → 저장 잠금
// W-02: 저장 리비전 확인 — 이 탭이 읽거나 쓴 뒤 다른 탭이 더 새 저장을 썼으면 덮어쓰지 않음(되돌리기 악용·진행 손실 방지)
function hTs(key){const h=_parse(_lsGet(key+'__h'));return h&&h.ts||0}
function loadMetaSafe(key){
 try{
  const runKey=r02RunKey(key);
  if(r04Fallback()&&r04ForeignClaim(key)&&r02Get(key+'__r02txn')!==null){
   // A fresh tab must never resolve another live/prepared writer's journal.
   SAVE.ro=true;SAVE.r02Frozen=true;SAVE.locked=true;SAVE.lockWhy='다른 창의 저장 작업이 남아 있어요';
   let m=null;try{const j=r02Decode(r02Get(key+'__r02txn'),r02Keys(key,runKey));const old=_parse(j.before[0]);if(!validMeta(old))m=old}catch(_){}
   r04PendingNotice(key);return m;
  }
  if(r02Get(key+'__r02txn')!==null){
   if(!r02CanWrite())throw Error('journal owner');
   r02Resolve(key,runKey);
  }
  const r=loadMetaSafe0(key);
  SAVE.seen=Math.max(hTs(key)||0,(r&&Number.isFinite(r.sts)?r.sts:0));
  r02CheckRun(runKey);r04Remember(key);r04PendingNotice(key);return r;
 }catch(_){r02Freeze('저장 원본 또는 중단 기록을 읽거나 복구하지 못했어요');r04PendingNotice(key);return null}
}
function loadMetaSafe0(key){
 const p=r02ReadPrimary(key),runKey=r02RunKey(key);
 if(p.m){
  SAVE.lastOk=Date.now();
  if(r02CanWrite()&&!SAVE.suspend){const bt=readBk(key+'__boot');if(!bt||Date.now()-bt.ts>60000)writeBk(key+'__boot',p.raw)}
  return p.m;
 }
 const bk=r02BestBk(key);
 if(p.none&&!bk&&!r04HasBackup(key))return null;
 if(!bk&&SAVE.r04Ambiguous){SAVE.locked=true;SAVE.r02NoReset=true;SAVE.lockWhy='백업의 최신 순서를 확인하지 못했어요';return null}
 if(!r02CanWrite()||SAVE.suspend){SAVE.locked=true;return bk?bk.m:null}
 if(!bk){
  // Keep the exact damaged primary in place. Existing recovery UI may import
  // a valid backup; reset is only offered after the damaged bytes are verified.
  SAVE.locked=true;SAVE.lockWhy=p.bad;
  try{r02Put(key+'__broken',JSON.stringify({ts:Date.now(),why:p.bad,raw:p.raw}))}
  catch(_){r02Freeze('손상 원본을 따로 보관하지 못했어요')}
  return null;
 }
 const keys=r02Keys(key,runKey),before=r02Snapshot(keys),after=before.slice(),ts=Math.max(Date.now(),hTs(key)+1);
 after[0]=bk.str;after[1]=r02Header(bk.str,ts,bk.sv);
 if(!p.none)after[5]=JSON.stringify({ts,why:p.bad,raw:p.raw});
 // The previous active run is not deleted or rewritten during auto repair.
 if(!r02Transaction(key,runKey,before,after)){
  SAVE.locked=true;SAVE.r02NoReset=true;SAVE.lockWhy='백업 복구를 기록하지 못했어요';return bk.m;
 }
 SAVE.recovered={from:bk.k,ts:bk.ts,why:p.none?'저장이 비어 있었어요':p.bad};
 return bk.m;
}
function bestBk(key){let best=null;for(const s of ['__bk1','__bk2','__boot','__pre']){const b=readBk(key+s);if(b&&(!best||b.ts>best.ts))best=Object.assign(b,{k:s})}return best}
// 저장 (실패 감지 · 다시 읽어 확인 · 확인된 것만 백업)
function writeMetaSafe(key,m){
 if(SAVE.locked||SAVE.suspend)return false;
 let base,s,h,ts,d=null,claim=null,stage='preflight';
 try{
  base=r04Pair(key);
  if(SAVE.ro||!r02CanWrite()){
   if(r04Fallback())return r04ArchiveConflict(key,m,'다른 창에 저장 권한이 있어요');
   return false;
  }
  if(r02Pending(key))return false;
  if((SAVE.r04Seen&&!r04Equal(SAVE.r04Seen,base))||(!SAVE.r04Seen&&base[0]!==null)||(hTs(key)>(SAVE.seen||0))){
   if(r04Fallback())return r04ArchiveConflict(key,m,'다른 창에 더 새 저장이 있어요');
   SAVE.ro=true;saveNote('다른 창에서 더 새로 저장했어요. 이 창의 진행은 저장하지 않아요',0,[['새로 불러오기',()=>location.reload()]]);return false;
  }
  ts=Math.max(Date.now(),(SAVE.seen||0)+1,hTs(key)+1);
  s=JSON.stringify({...m,sv:SAVE_VER,sts:ts});h=r02Header(s,ts);
  if(r04Fallback()){
   // Persist attempted and previous bytes BEFORE any shared primary write.
   d=r04Record(key,s,base,'prepared');
   if(r04ForeignClaim(key)||r04ForeignLease()||!r04Equal(r04Pair(key),base)){
    r04FinishDraft(d,'conflict');return r04Warn('다른 창의 저장과 충돌했어요',d.rec);
   }
   claim=JSON.stringify({v:1,tab:SAVE.tab,draft:d.key,ts:Date.now()});
   r04WriteRaw(r04ClaimKey(key),claim);SAVE.r04Claim=claim;SAVE.r04Busy=true;
  }
  function owner(){return r02CanWrite()&&(!r04Fallback()||r04OwnClaim(key))&&r02Get(key+'__r02txn')===null}
  function guardPair(pair){if(!owner()||!r04Equal(r04Pair(key),pair))throw Error('R04 generation conflict')}
  guardPair(base);
  stage='primary';r04WriteRaw(key,s);guardPair([s,base[1]]);
  stage='header';r04WriteRaw(key+'__h',h);guardPair([s,h]);
  // Keep existing backup schema. Use monotonic revision, not wall clock, for ordering.
  stage='backup';const b1=readBk(key+'__bk1');
  if(b1&&b1.str!==s&&ts-(SAVE.lastBk||0)>300000){guardPair([s,h]);r04WriteRaw(key+'__bk2',r02Backup(b1.str,b1.ts));SAVE.lastBk=ts}
  if(!b1||b1.str!==s){guardPair([s,h]);r04WriteRaw(key+'__bk1',r02Backup(s,ts))}
  guardPair([s,h]);
  if(d){r04FinishDraft(d,'confirmed',[s,h]);guardPair([s,h])}
  SAVE.r04Seen=[s,h];SAVE.r04Key=key;SAVE.seen=ts;m.sv=SAVE_VER;m.sts=ts;
  SAVE.metaFail=0;
  if(SAVE.fails){SAVE.fails=0;saveNote('저장이 다시 정상으로 돌아왔어요',1)}saveWarnSync();
  SAVE.lastOk=Date.now();if(!SAVE.lastBk)SAVE.lastBk=ts;
  return true;
 }catch(e){
  // Never blindly retry a write after an ambiguous failure.
  if(d){
   try{r04FinishDraft(d,'conflict')}catch(_){}
   return r04Warn('저장 충돌 또는 쓰기 확인에 실패했어요',d.rec);
  }
  SAVE.metaFail=1;try{saveFail('저장 공간이 부족하거나 기록 확인에 실패했어요. 저장 코드를 복사해 두세요.')}catch(_){}
  if(stage!=='preflight'){try{const q=r04Pair(key);if(!r04Equal(q,base)&&!r04Equal(q,[s,base[1]])&&!r04Equal(q,[s,h]))return r04Warn('저장 세대가 달라져 기록을 보호했어요',{key,phase:'volatile',proposed:s,run:r02Get(r02RunKey(key))});SAVE.r04Seen=q}catch(_){return r04Freeze('저장 확인에 실패했어요')}}
  return false;
 }finally{if(claim)r04Release(key,claim)}
}
// W-03 저장 실패 안내: 첫 실패 때 상단 알림(저장 코드 복사·닫기), 실패가 이어지는 동안 화면 구석 '저장 안 됨' 표시가 남고 누르면 다시 안내
// 진행 보상 기록(메타) 저장이 막히면 판 진행 저장도 멈춘다는 점을 함께 알림. 다시 저장되면 표시가 사라지고 '정상으로 돌아왔어요'
function saveFail(msg){SAVE.fails++;SAVE.failMsg=msg;if(SAVE.fails===1)saveFailNote();saveWarnSync()}
function saveFailNote(){const extra=SAVE.metaFail?' 보상 기록을 저장하지 못하는 동안에는 판 진행 저장도 멈춰요(보상 손실 방지).':'';
 saveNote((SAVE.failMsg||'저장에 실패했어요.')+extra,0,[['저장 코드 복사',()=>{try{const el=document.getElementById('savebar');if(el)el.remove();if(typeof savePanel==='function')savePanel(()=>{if(typeof hide==='function')hide();if(state==='home')home();else if(typeof pausePanel==='function')pausePanel()})}catch(e){}}],['닫기',()=>{const el=document.getElementById('savebar');if(el)el.remove()}]],1)}
function saveWarnSync(){let w=document.getElementById('savewarn');const on=SAVE.fails>0||SAVE.metaFail;
 if(!on){if(w)w.remove();return}if(!w){w=document.createElement('button');w.id='savewarn';w.textContent='⚠ 저장 안 됨';w.onclick=saveFailNote;document.body.appendChild(w)}}
setInterval(()=>{try{if(SAVE.metaFail&&typeof M==='object'&&M&&typeof saveMeta==='function')saveMeta()}catch(e){}},15000); // 막힌 저장은 15초마다 다시 시도(홈에서도)
// 화면 맨 위 알림 줄 (게임 화면과 상관없이 보임)
function saveNote(msg,ok,btns,stay){let el=document.getElementById('savebar');if(!el){el=document.createElement('div');el.id='savebar';document.body.appendChild(el)}
 el.className=ok?'ok':'';el.innerHTML='<span></span>';el.firstChild.textContent=msg;(btns||[]).forEach(([t,fn])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{fn();};el.appendChild(b)});
 if(!btns||!btns.length){const x=document.createElement('button');x.textContent='닫기';x.onclick=()=>el.remove();el.appendChild(x)}
 if(ok&&!stay){const m0=msg;setTimeout(()=>{if(el.isConnected&&el.className==='ok'&&el.firstChild&&el.firstChild.textContent===m0)el.remove()},4000)}}
// ---------- 두 탭 동시 실행 방지 ----------
// 탭마다 번호를 두고, 저장 권한(잠금)을 가진 탭만 저장. 2초마다 갱신, 6초 넘게 소식이 없으면 끝난 탭으로 봄
function tabLock(prof){
 const LK='fd'+NSX+'2_lock_'+prof,id=Date.now().toString(36)+Math.random().toString(36).slice(2);
 SAVE.tab=id;SAVE.r02LeaseKey=LK;
 const cur=()=>_parse(r02Get(LK))||{},mine=()=>cur().id===id;
 function lose(){if(SAVE.ro)return;SAVE.ro=true;try{saveNote('다른 창에서 저장 중이에요. 이 창은 플레이할 수 있지만 기록은 저장되지 않아요.',0,[['다시 열기',()=>location.reload()]],1)}catch(_){}}
 if(r04Fallback()){SAVE.r04Key='fd'+NSX+'2_meta_'+prof;r04StorageWatch(SAVE.r04Key);return}
 if(window.__nyamR03Mode==='memory')return;
 if(window.__nyamR03Mode==='readonly'){lose();return}
 try{
  if(window.__nyamR02Held!==true)throw Error('exclusive lock not held');
  const c=cur();
  if(c.id&&c.id!==id&&Date.now()-c.t<6000){lose();return}
  _lsSet(LK,JSON.stringify({id,t:Date.now()}));
  if(!mine())throw Error('lease verification');
 }catch(_){lose();return}
 setInterval(()=>{if(SAVE.ro)return;try{if(!mine()){lose();return}_lsSet(LK,JSON.stringify({id,t:Date.now()}));if(!mine())lose()}catch(_){lose()}},2000);
 addEventListener('storage',e=>{if(e.key===LK&&!SAVE.ro){try{if(!mine())lose()}catch(_){lose()}}});
 addEventListener('pagehide',e=>{if(e&&e.persisted)return;try{if(mine())_lsDel(LK)}catch(_){}});
}
// ---------- 저장 코드 · 파일 ----------
function _b64e(s){const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(o)}
function _b64d(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder().decode(u)}
function makeCode(prof,m,run){const body=JSON.stringify({sv:SAVE_VER,p:prof,ts:Date.now(),m,run:run||null});return 'NYAM1.'+_fnv(body)+'.'+_b64e(body)}
function readCode(code){code=String(code||'').trim().replace(/\s+/g,'');
 if(code.startsWith('{')){const o=_parse(code);if(o&&o.m)code=null;else return {err:'저장 코드가 아니에요'};if(!code){return checkImport(o)}}
 const m=/^NYAM1\.([0-9a-z]+)\.([A-Za-z0-9+/=]+)$/.exec(code);if(!m)return {err:'저장 코드 모양이 아니에요 (NYAM1. 으로 시작해야 해요)'};
 let body;try{body=_b64d(m[2])}catch(e){return {err:'저장 코드가 잘렸거나 바뀌었어요'}}
 if(_fnv(body)!==m[1])return {err:'저장 코드 확인값이 맞지 않아요 (일부가 잘렸을 수 있어요)'};
 const o=_parse(body);if(!o)return {err:'저장 코드를 읽지 못했어요'};return checkImport(o)}
function checkImport(o){if(!o||!o.m)return {err:'저장 내용이 없어요'};if((o.sv||0)>SAVE_VER)return {err:'더 새 버전에서 만든 저장이에요. 게임을 업데이트한 뒤 가져와 주세요'};
 const v=validMeta(o.m);if(v)return {err:'저장 내용 검사 실패: '+v};if(o.run&&!validRun(o.run))return {err:'진행 중인 판 저장이 손상됐어요. 원본을 보존하고 확인해 주세요'};return {ok:o}}
// 가져오기 적용: 지금 저장을 __pre 에 먼저 보관 → 새 저장 기록 → 다시 읽어 확인
function applyImport(key,runKey,o){
 if(!o||!o.m||validMeta(o.m)||(o.sv||0)>SAVE_VER||(o.run&&!validRun(o.run)))return '가져올 저장을 확인해 주세요';
 if(r04Fallback())return r05Import(key,runKey,o);
 if(SAVE.ro||SAVE.suspend||!r02CanWrite())return '현재 저장을 바꿀 수 없어요';
 try{
  if(r02Pending(key))return '중단된 저장을 먼저 복구해 주세요';
  const keys=r02Keys(key,runKey),before=r02Snapshot(keys),after=before.slice(),h=_parse(before[1]);
  if(h&&h.ts>(SAVE.seen||0)){SAVE.ro=true;return '다른 창에 더 새 저장이 있어요. 다시 불러와 주세요'}
  const ts=Math.max(Date.now(),(h&&h.ts||0)+1,Number(o.m.sts)||0);
  const s=JSON.stringify(o.m),cur=before[0];
  // A confirmed import intentionally replaces the active pair; preserve the exact
  // prior pair (including corrupt raw bytes) in one bounded auxiliary record.
  after[6]=JSON.stringify({ts,meta:before[0],header:before[1],run:before[2]});
  if(cur!==null&&cur!=='null'){
   if(!validMeta(_parse(cur)))after[3]=r02Backup(cur,ts);
   else after[5]=JSON.stringify({ts,why:'가져오기 전 손상 원본',raw:cur});
  }
  after[0]=s;after[1]=r02Header(s,ts,o.sv||0);
  after[2]=o.run?JSON.stringify(o.run):null;after[4]=r02Backup(s,ts);
  let draft=null;if(r04Fallback()){if(r04ObservedChange(key))return r04ArchiveConflict(key,o.m,'가져오기 전 다른 창의 저장이 변경됐어요')?'':'다른 창에 더 새 저장이 있어요';draft=r04Record(key,s,[before[0],before[1]],'prepared',after[2]);}
  if(!r02Transaction(key,runKey,before,after)){if(draft){try{r04FinishDraft(draft,'conflict')}catch(_){} }return SAVE.r02Frozen?'복구 확인 실패 · 자동 저장을 멈췄어요':'가져오기에 실패했어요. 기존 기록을 유지했어요';}
  if(draft){try{r04FinishDraft(draft,'confirmed',[s,after[1]])}catch(_){r04Warn('가져온 기록의 최종 확인에 실패했어요',draft.rec);return '기록을 비교해 주세요'}}
  SAVE.seen=ts;r04Remember(key);SAVE.r02BadRun=false;SAVE.r02NoReset=false;return '';
 }catch(_){return '저장 내용을 확인하지 못했어요. 기존 기록을 변경하지 않았어요'}
}
// R02 end
