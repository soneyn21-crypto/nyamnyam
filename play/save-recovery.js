// One fallback snapshot per existing ledger. Calls to setItem must hold that
// ledger's Web Lock. A fallback never replays a purchase or a match reward.
function recoverableLedger(storage, key, validate) {
 const backup = key + '.pending.v1';
 let pending = false, observed, lastBackup, blocked = false;

 function read(k) {
  if (k !== key) throw Error('Wrong save key');
  const raw = storage.getItem(key), saved = storage.getItem(backup);
  observed = raw;
  lastBackup = saved;
  pending = false;
  if (saved === null) return raw;
  try {
   const data = JSON.parse(saved);
   if (data?.version !== 1 || data.key !== key || Object.keys(data).length !== 4 ||
       (data.base !== null && typeof data.base !== 'string') ||
       typeof data.next !== 'string') throw Error('Unknown backup format');
   // Another writer or a completed retry takes precedence. Never replace it
   // with a snapshot from an earlier revision.
   if (raw !== data.base || raw === data.next) return raw;
   if (raw !== null) validate(raw);
   validate(data.next);
   pending = true;
   return data.next;
  } catch {
   // A damaged or future backup must not hide a readable primary record.
   blocked = true;
   return raw;
  }
 }

 function write(k, next) {
  if (k !== key || blocked || typeof next !== 'string') throw Error('Unsafe save');
  validate(next);
  if (storage.getItem(key) !== observed || storage.getItem(backup) !== lastBackup)
   throw Error('Concurrent change');
  try { storage.setItem(key, next) } catch { /* verify even after an exception */ }
  const actual = storage.getItem(key);
  if (actual === next) {
   pending = false;
   if (lastBackup !== null && storage.getItem(backup) === lastBackup) {
    try { storage.removeItem(backup) } catch { /* stale backup cannot supersede next */ }
   }
  } else if (actual === observed && storage.getItem(backup) === lastBackup) {
   storage.setItem(backup, JSON.stringify({version:1, key, base:observed, next}));
  }
  // The caller reads back both records and reports failure until the primary
  // is durable. A quota error on both writes remains a session-only failure.
 }
 return {getItem:read, setItem:write, get pending(){return pending}};
}
