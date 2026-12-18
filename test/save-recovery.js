// Primary and pending save writes require this ledger's Web Lock.
// Exit candidates are never replayed as purchases or match rewards.
function recoverableLedger(storage, key, validate) {
 const backup = key + '.pending.v1';
 // Closing a document cancels queued Web Locks. Keep a distinct, uncommitted
 // candidate. Only a later locked writer may change the authoritative records.
 const closing = key + '.closing.v1';
 let lastClosing, validClosing = false;
 // A mobile browser may discard a background tab without sending pagehide.
 // Session storage survives reloads in that tab. Never publish this draft to
 // other tabs or treat our own uncommitted write as a concurrent revision.
 const tabKey = key + '.background.v1';
 let draft = null, ownedDraft = null;
 try {
  const nav = globalThis.performance?.getEntriesByType?.('navigation')?.[0];
  if(globalThis.document?.wasDiscarded || nav?.type==='reload')
   draft = globalThis.sessionStorage?.getItem(tabKey) ?? null;
 } catch { /* Storage may be disabled. */ }
 function onClose(snapshot) {
  function checkpoint(tabOnly) {
   if(blocked || pending || observed===undefined)return;
   try {
    const next = snapshot();
    if(typeof next!=='string'||next===observed)return;
    validate(next);
    if(storage.getItem(backup)!==null||storage.getItem(closing)!==null||
       storage.getItem(key)!==observed)return;
    const value=JSON.stringify({version:1,key,base:observed,next});
    if(tabOnly){
     globalThis.sessionStorage.setItem(tabKey,value);
     ownedDraft=value;
    }else storage.setItem(closing,value);
   } catch { /* No primary changes on exit, even on quota or storage errors. */ }
  }
  globalThis.addEventListener?.('pagehide',event=>{if(!event.persisted)checkpoint(false)});
  const doc=globalThis.document;
  doc?.addEventListener?.('visibilitychange',()=>{if(doc.hidden)checkpoint(true)});
 }
 let pending = false, observed, lastBackup, blocked = false;

 function read(k) {
  if (k !== key) throw Error('Wrong save key');
  const raw = storage.getItem(key);
  lastBackup = storage.getItem(backup);
  lastClosing = storage.getItem(closing);
  validClosing = false;
  const fromTab = lastBackup===null && lastClosing===null && draft!==null;
  const saved = lastBackup ?? lastClosing ?? draft;
  observed = raw;
  pending = false;
  if (saved === null) return raw;
  try {
   const data = JSON.parse(saved);
   if (data?.version !== 1 || data.key !== key || Object.keys(data).length !== 4 ||
       (data.base !== null && typeof data.base !== 'string') ||
       typeof data.next !== 'string') throw Error('Unknown backup format');
   validClosing = lastBackup===null && lastClosing!==null;
   // Another writer or a completed retry takes precedence. Never replace it
   // with a snapshot from an earlier revision.
   if (raw !== data.base || raw === data.next) return raw;
   if (raw !== null) validate(raw);
   validate(data.next);
   pending = true;
   return data.next;
  } catch {
   // A damaged or future backup must not hide a readable primary record.
   if(fromTab)draft=null;
   else blocked = true;
   return raw;
  }
 }

 function write(k, next) {
  if (k !== key || blocked || typeof next !== 'string') throw Error('Unsafe save');
  validate(next);
  if (storage.getItem(key) !== observed || storage.getItem(backup) !== lastBackup ||
      storage.getItem(closing) !== lastClosing)
   throw Error('Concurrent change');
  try { storage.setItem(key, next) } catch { /* verify even after an exception */ }
  const actual = storage.getItem(key);
  if (actual === next) {
   pending = false;
   const token=ownedDraft??draft;
   if(token!==null){
    try {
     if(globalThis.sessionStorage.getItem(tabKey)===token)
      globalThis.sessionStorage.removeItem(tabKey);
    } catch { /* A stale draft is never preferred to a changed primary. */ }
    draft=ownedDraft=null;
   }
   if (validClosing && storage.getItem(closing)===lastClosing) {
    try { storage.removeItem(closing) } catch { /* already committed */ }
   }
   if (lastBackup !== null && storage.getItem(backup) === lastBackup) {
    try { storage.removeItem(backup) } catch { /* stale backup cannot supersede next */ }
   }
  } else if (actual === observed && storage.getItem(backup) === lastBackup) {
   storage.setItem(backup, JSON.stringify({version:1, key, base:observed, next}));
  }
  // The caller reads back both records and reports failure until the primary
  // is durable. A quota error on both writes remains a session-only failure.
 }
 return {getItem:read, setItem:write, onClose, get pending(){return pending}};
}
