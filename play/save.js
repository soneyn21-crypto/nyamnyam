// ---------- 저장 안전망 ----------
// 정상 저장: fd2_meta_<프로필> (예전 버전과 같은 형식 그대로 → 되돌려도 읽힘)
// 검증 표시: fd2_meta_<프로필>__h  {h:해시, n:길이, ts, sv}
// 검증된 백업: __bk1(최근·저장마다) · __bk2(5분 전 세대) · __boot(이번 실행 시작 시점) — 정상으로 확인된 데이터만 들어감
// 손상본 보관: __broken (덮어쓰기 전에 원본 그대로 남김)
// 가져오기/되돌리기 직전 상태: __pre
const SAVE_VER=1;
const NSX=window.SAVE_NS||'',KP='fd'+NSX+'_prof'; // 실험판은 저장 이름에 글자 하나를 더 붙여 원래 저장과 완전히 분리 (fd 앞글자는 유지)
const SAVE={locked:false,ro:false,fails:0,lastOk:0,lastBk:0,recovered:null,notes:[],tab:null,suspend:0};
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
function loadMetaSafe(key){const r=loadMetaSafe0(key);SAVE.seen=hTs(key)||(r&&r.sts)||0;return r}
function loadMetaSafe0(key){
 const p=readPrimary(key);
 if(p.m){SAVE.lastOk=Date.now();const bt=readBk(key+'__boot');if(!bt||Date.now()-bt.ts>60000)writeBk(key+'__boot',p.raw);return p.m}
 if(p.none){const bk=bestBk(key);if(!bk)return null; // 처음 하는 사람(또는 다른 탭이 지움): 백업이 있으면 복구
  SAVE.recovered={from:bk.k,ts:bk.ts,why:'저장이 비어 있었어요'};return bk.m}
 // 손상: 원본을 먼저 보관 (예전 손상본은 하나만 유지)
 try{_lsSet(key+'__broken',JSON.stringify({ts:Date.now(),why:p.bad,raw:p.raw}))}catch(e){}
 const bk=bestBk(key);
 if(bk){SAVE.recovered={from:bk.k,ts:bk.ts,why:p.bad};try{_lsSet(key,bk.str);_lsSet(key+'__h',JSON.stringify({h:_fnv(bk.str),n:bk.str.length,ts:Date.now(),sv:bk.sv}))}catch(e){}return bk.m}
 SAVE.locked=true;SAVE.lockWhy=p.bad;return null}
function bestBk(key){let best=null;for(const s of ['__bk1','__bk2','__boot','__pre']){const b=readBk(key+s);if(b&&(!best||b.ts>best.ts))best=Object.assign(b,{k:s})}return best}
// 저장 (실패 감지 · 다시 읽어 확인 · 확인된 것만 백업)
function writeMetaSafe(key,m){
 if(SAVE.locked||SAVE.ro||SAVE.suspend)return false;
 {const t=hTs(key);if(SAVE.seen&&t>SAVE.seen){SAVE.ro=true;saveNote('다른 창에서 더 새로 저장했어요. 이 창의 진행은 저장하지 않아요',0,[['새로 불러오기',()=>location.reload()]]);return false}}
 m.sv=SAVE_VER;m.sts=Math.max(Date.now(),(SAVE.seen||0)+1);let s;try{s=JSON.stringify(m)}catch(e){saveFail('저장할 내용을 만들지 못했어요');return false}
 const h=JSON.stringify({h:_fnv(s),n:s.length,ts:m.sts,sv:SAVE_VER});
 const tryW=()=>{_lsSet(key,s);_lsSet(key+'__h',h);return _lsGet(key)===s};
 let ok=false;try{ok=tryW()}catch(e){ /* 공간 부족: 게임이 만든 손상본만 정리하고 한 번 더 */ _lsDel(key+'__broken');try{ok=tryW()}catch(e2){ok=false}}
 if(!ok){SAVE.metaFail=1;saveFail('저장 공간이 부족하거나 저장이 막혔어요. 다른 사이트 데이터를 정리하거나 저장 코드를 복사해 두세요.');return false}
 SAVE.metaFail=0;
 SAVE.seen=m.sts;if(SAVE.fails){SAVE.fails=0;saveNote('저장이 다시 정상으로 돌아왔어요',1)}saveWarnSync();
 SAVE.lastOk=Date.now();
 // 다시 읽어 확인된 데이터만 백업: 최근 백업(bk1)은 매번, 이전 백업(bk2)은 5분마다 한 세대씩 밀어 둠
 const b1=readBk(key+'__bk1');if(b1&&b1.str!==s&&SAVE.lastOk-SAVE.lastBk>300000){writeBk(key+'__bk2',b1.str,b1.ts);SAVE.lastBk=SAVE.lastOk}
 if(!b1||b1.str!==s)writeBk(key+'__bk1',s,SAVE.lastOk);if(!SAVE.lastBk)SAVE.lastBk=SAVE.lastOk;
 return true}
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
function tabLock(prof){const LK='fd'+NSX+'2_lock_'+prof;const id=Date.now().toString(36)+Math.random().toString(36).slice(2);SAVE.tab=id; // W-02: 로드마다 새 ID(메모리만)
 const cur=()=>_parse(_lsGet(LK))||{};const mine=()=>cur().id===id;
 const take=()=>{try{_lsSet(LK,JSON.stringify({id,t:Date.now()}))}catch(e){}SAVE.ro=false};
 // 다른 창의 잠금이 살아 있으면 일단 저장을 멈추고, 앱을 강제 종료한 직후처럼 소식이 끊긴 잠금이면 7초 안에 조용히 넘겨받음
 const c=cur();let wait=0;if(c.id&&c.id!==id&&Date.now()-c.t<6000){SAVE.ro=true;wait=1}else take();
 if(wait){const chk=()=>{const q=cur();if(!q.id||q.id===id||Date.now()-q.t>6000){take();return}if(++wait>3){roNote();return}setTimeout(chk,2500)};setTimeout(chk,2500)}
 setInterval(()=>{if(!SAVE.ro){if(mine()||Date.now()-(cur().t||0)>6000)take();else becomeRO()}},2000);
 addEventListener('storage',e=>{if(e.key===LK&&!SAVE.ro&&!mine())becomeRO()});
 function becomeRO(){if(SAVE.ro)return;try{if(typeof autoPause==='function')autoPause()}catch(e){}SAVE.ro=true;roNote()}
 function roNote(){saveNote('다른 창에서 냠냠디펜스가 실행 중이라 이 창은 저장하지 않아요',0,[['여기서 하기',()=>{take();location.reload()}]])}
 addEventListener('pagehide',()=>{if(mine())_lsDel(LK)})}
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
 const v=validMeta(o.m);if(v)return {err:'저장 내용 검사 실패: '+v};if(o.run&&!validRun(o.run))o.run=null;return {ok:o}}
// 가져오기 적용: 지금 저장을 __pre 에 먼저 보관 → 새 저장 기록 → 다시 읽어 확인
function applyImport(key,runKey,o){const cur=_lsGet(key);if(cur&&_parse(cur))writeBk(key+'__pre',cur);
 const s=JSON.stringify(o.m);try{_lsSet(key,s);_lsSet(key+'__h',JSON.stringify({h:_fnv(s),n:s.length,ts:Date.now(),sv:o.sv||0}));if(o.run)_lsSet(runKey,JSON.stringify(o.run));else _lsDel(runKey)}catch(e){return '저장 공간이 부족해서 가져오지 못했어요'}
 if(_lsGet(key)!==s)return '기록 확인에 실패했어요';writeBk(key+'__bk1',s);SAVE.seen=hTs(key);return ''}
