// ---------- HERO-01 후속: 남녀 공통 아바타 데이터·소유권·선택 (그리는 쪽은 look.js) ----------
// 원칙(HERO-01.md): 외형은 별도 선택 데이터이며 능력치 계산에 전달하지 않음 / 잠금·미보유 외형 적용 금지 / 미리보기·확정·취소
// 기존 저장값(M.heroJob·M.heroSex·M.wpn·M.inv·M.eq·M.gear)은 읽기만 하고 바꾸지 않음. 외형 저장은 M.look 한 곳
// 유료 결제 없음. 추가 코스튬 획득은 기존 무기 성장(M.wpn)과 기존 권리 기록(M.ent, grantEnt)을 그대로 씀

// 1) 직업 표시명(HERO-01 제작 기준). 내부 ID·수치·기술은 그대로, 화면 이름만. 원래 이름은 j.n0에 보존(끄려면 false)
const JOB_NAME_ON=true;
const JOB_NAME={pat:'반죽 수호자',dragon:'화로 창기사',boba:'펄 사수',cotton:'설탕술사',jelly:'젤리 조련사'};
if(JOB_NAME_ON)JOBS.forEach(j=>{if(!j.n0)j.n0=j.n;if(JOB_NAME[j.id])j.n=JOB_NAME[j.id]});

// 2) 외형 단계: 무기 9단계를 4단계 외형 그룹으로 표시만 함(무기 등급·수치 변경 아님)
const AVA_TIER_FROM=[0,3,5,7],AVA_TIER_N=['초보','중급','고급','최상급'];
const avaTier=g=>g>=7?3:g>=5?2:g>=3?1:0;

// 3) 칸(HERO-ART-HANDOFF 커스터마이징 모듈). 지금 실제 그림은 통째 옷(outfit=기존 4×2 시트)뿐 → 나머지 칸은 규격 동결 후 연결
const AVA_SLOTS=['outfit','hair','face','skin','top','bottom','shoes','hat','gloves','cape','weapon','shield','acc'];
// 부품을 몸 시트 위에 겹칠 순서(같은 4×2 격자·같은 기준점 규격일 때). 무기·방패는 기존 무기 그리기가 담당
const AVA_LAYER=['skin','bottom','top','shoes','gloves','face','hair','hat','cape','acc'];
const AVA_SLOT_N={hair:'헤어',face:'얼굴',skin:'피부',top:'상의',bottom:'하의',shoes:'신발',hat:'모자',gloves:'장갑',cape:'망토',acc:'장신구'};

// 4) 목록. sheet: 몸별 그림 키(a/<키>.webp, 기존 4×2 시트 규격). get: 얻는 방법
//   free = 무료 기본 / play = 해당 직업 무기 단계 달성(기존 성장) / ach·event = 기록 보상(M.ent 'look:<id>')
//   그림 파일이 실제로 있을 때만 화면에 나옴(자산 버전표 AV 기준) → 원화가 들어오면 코드 수정 없이 자동 노출
const AVA_CAT=[];
JOBS.forEach(j=>AVA_CAT.push({id:'job_'+j.id,slot:'outfit',job:j.id,sheet:{m:'hero_m_'+j.id,f:'hero_f_'+j.id},get:{t:'free'},kind:'기존 직업 옷'}));
AVA_CAT.push({id:'base',slot:'outfit',job:null,sheet:{m:'hero_m_base',f:'hero_f_base'},get:{t:'free'},kind:'공통 견습 모험가'});
JOBS.forEach(j=>AVA_TIER_FROM.forEach((w,t)=>AVA_CAT.push({id:j.id+'_t'+t,slot:'outfit',job:j.id,tier:t,sheet:{m:'hero_m_'+j.id+'_t'+t,f:'hero_f_'+j.id+'_t'+t},get:{t:'play',wpn:w},kind:AVA_TIER_N[t]+' 직업 외형'})));
const AVA=Object.fromEntries(AVA_CAT.map(x=>[x.id,x]));

// 그림이 실제 있는지: 자산 버전표(AV)가 있으면 그것으로, 없으면 기존 확인 목록
const AVA_ART0=['hero_m_pat','hero_m_boba','hero_m_cotton','hero_m_dragon','hero_m_jelly','hero_f_pat','hero_f_boba','hero_f_cotton'];
const AVA_OV0=new Set(Object.keys(window.AOVR||{})); // 바꿔 끼우기 전 실험판 승인 파일 목록(look.js가 바꾼 경로를 '그림 있음'으로 착각하지 않게)
function avaArt(key){if(!key)return false;const p='a/'+key+'.webp';if(window.AV&&Object.keys(AV).length)return !!(AV[p]||AVA_OV0.has(p));return AVA_ART0.includes(key)}
const avaBody=()=>M.heroSex==='f'?'f':'m';
const avaName=x=>{if(!x)return'';if(x.id&&x.id.startsWith('job_'))return(JOBS.find(j=>j.id===x.job)||{n:x.job}).n+' 옷';if(x.id==='base')return'견습 모험가';return(JOBS.find(j=>j.id===x.job)||{n:''}).n+' '+AVA_TIER_N[x.tier||0]};

// 5) 소유: 계산형(기존 데이터에서 판단) + 기록형(M.ent). 결제·클라이언트 권한 플래그 없음
function avaOwned(id){const x=AVA[id];if(!x)return false;const g=x.get||{};
 if(g.t==='free')return true;
 if(g.t==='play')return wgr(x.job)>=g.wpn;
 return !!((M.ent||{})['look:'+id])}
function avaHow(id){const x=AVA[id];if(!x)return'';const g=x.get||{};if(g.t==='free')return'기본 제공';if(g.t==='play')return(JOBS.find(j=>j.id===x.job)||{n:''}).n+' 무기 '+(g.wpn+1)+'단계';return'기록 보상'}
function avaGrant(id,why){if(!AVA[id])return[];return grantEnt(['look:'+id],why||'')} // 이후 업적·이벤트 보상 연결 자리(지금 호출하는 곳 없음)
const avaUsable=(id,body)=>!!AVA[id]&&avaOwned(id)&&avaArt(AVA[id].sheet[body]);

// 6) 저장 정리(불러올 때). 외형 기본값만 보완, 다른 값은 건드리지 않음
//    v1(1단계 후보): outfit 'job' | 직업id → v2: 'job' | 목록 id
function avaInit(){try{if(typeof M!=='object'||!M)return;const L=M.look;
 if(!L||typeof L!=='object'){
  // 처음 보는 저장: 예전 규칙(여자+화로 창기사/젤리 조련사 → 반죽 수호자 능력치) 적용받던 사람에게 한 번 안내
  M.look={v:2,outfit:'job',slots:{}};if(M.heroSex==='f'&&['dragon','jelly'].includes(M.heroJob))M.look.note='jobfix';return}
 if(!L.v||L.v<2){if(L.outfit&&L.outfit!=='job'&&!AVA[L.outfit])L.outfit=AVA['job_'+L.outfit]?'job_'+L.outfit:'job';L.v=2}
 if(!L.outfit)L.outfit='job';if(!L.slots||typeof L.slots!=='object')L.slots={};
 if(L.outfit!=='job'&&!AVA[L.outfit]){L.lost=L.outfit;L.outfit='job'} // 모르는 값은 보관만 하고 기본으로
 for(const k of Object.keys(L.slots)){const v=L.slots[k];if(!AVA_LAYER.includes(k)||!AVA[v]||AVA[v].slot!==k){L.lostS=L.lostS||{};L.lostS[k]=v;delete L.slots[k]}}
}catch(e){}}

// 7) 지금 보일 옷 결정(선택·렌더 분리: 결과는 '그림 키'만 넘김)
//    'job' = 직업 옷 자동: 그 직업에서 가진 가장 높은 단계 외형(그림 있을 때) → 없으면 기존 직업 옷 → 그것도 없으면 임시 대체(최종 아님)
const AVA_FB={dragon:['pat','boba','cotton'],jelly:['cotton','pat','boba'],pat:['boba','cotton'],boba:['pat','cotton'],cotton:['pat','boba']};
let AVA_DRAFT=null,AVA_DRAFT_S=null; // 미리보기 중인 옷 / 부품({칸:id|null}), 저장 안 됨
const avaDrafting=()=>AVA_DRAFT!=null||AVA_DRAFT_S!=null;
function avaSlotsNow(pv){const s=Object.assign({},M.look.slots||{},pv&&AVA_DRAFT_S||{});return s}
function avaParts(body,pv){const s=avaSlotsNow(pv);return AVA_LAYER.filter(k=>s[k]).map(k=>AVA[s[k]]).filter(x=>x&&x.slot!=='outfit'&&avaArt(x.sheet[body])&&(pv||avaOwned(x.id))).map(x=>x.sheet[body])}
function avaJobAuto(body,job){for(let t=3;t>=0;t--){const id=job+'_t'+t;if(avaUsable(id,body))return id}return'job_'+job}
function avaResolve(body,job,sel,preview){
 let id=sel&&sel!=='job'?sel:avaJobAuto(body,job),blocked=false;
 const okDraw=x=>!!AVA[x]&&avaArt(AVA[x].sheet[body])&&(preview||avaOwned(x)); // 미리보기는 보여 주기만(잠김도 그 모습), 확정·저장값은 소유해야 적용
 if(sel&&sel!=='job'&&!okDraw(sel)){blocked=true;id=avaJobAuto(body,job)}
 const x=AVA[id];if(avaArt(x.sheet[body]))return{id,key:x.sheet[body],fb:false,blocked};
 const alt=(AVA_FB[x.job]||[]).find(o=>avaArt('hero_'+body+'_'+o))||'pat';
 return{id,key:'hero_'+body+'_'+alt,fb:true,blocked,want:id}}
const avaInBattle=()=>typeof state!=='undefined'&&(state==='play'||state==='pause');
function avaNow(){avaInit();const pv=avaDrafting()&&!avaInBattle(),b=avaBody();const r=avaResolve(b,myJob().id,pv&&AVA_DRAFT!=null?AVA_DRAFT:M.look.outfit,pv);r.parts=avaParts(b,pv);return r} // 전투 중에는 미리보기 무시

// 8) 미리보기·확정·취소
let AVA_WATCH=0;
function avaWatch(){if(avaDrafting()&&!AVA_WATCH)AVA_WATCH=setInterval(()=>{if(!avaDrafting()){clearInterval(AVA_WATCH);AVA_WATCH=0;return}if(!document.querySelector('.lookrow'))avaCancel()},300)} // 창을 닫거나 다른 화면으로 가면 자동 취소
function avaPreview(sel){avaInit();avaWrapHide();if(avaInBattle())return;AVA_DRAFT=sel===M.look.outfit?null:sel;lookAfterChange();avaWatch()}
function avaPreviewSlot(slot,id){avaInit();avaWrapHide();if(avaInBattle()||!AVA_LAYER.includes(slot))return;const cur=(M.look.slots||{})[slot]||null;AVA_DRAFT_S=Object.assign({},AVA_DRAFT_S||{});if((id||null)===cur)delete AVA_DRAFT_S[slot];else AVA_DRAFT_S[slot]=id||null;if(!Object.keys(AVA_DRAFT_S).length)AVA_DRAFT_S=null;lookAfterChange();avaWatch()} // 창을 닫거나 다른 화면으로 가면 자동 취소
function avaConfirm(){if(!avaDrafting())return true;const b=avaBody(),s=AVA_DRAFT,S=AVA_DRAFT_S||{};
 if(s!=null&&s!=='job'&&!avaUsable(s,b))return false; // 잠긴 외형은 확정 불가
 for(const k in S)if(S[k]&&!avaUsable(S[k],b))return false;
 // C11-W03-NEXT §3·PRODUCT-DIRECTION §8.1: false/예외를 '미저장'으로 단정하지 않음(primary 기록 뒤 false 가능).
 // 쓰기 전 차단=unavailable(메모리 무변경) / true=committed / false·예외=같은 거래를 실제 저장값으로 재확인(committed·notWritten·indeterminate)
 if(AVA_TX.pending)return avaCheck()==='committed'; // 확인 중인 거래가 있으면 새 거래를 만들지 않음
 if(SAVE.locked||SAVE.ro||SAVE.suspend){try{toast2('지금은 저장할 수 없는 상태예요 · 미리보기는 그대로 둘게요')}catch(e){}return false}
 const prev=avaLookKey(M.look),prevLook=JSON.stringify(M.look);if(s!=null)M.look.outfit=s;for(const k in S){if(S[k])M.look.slots[k]=S[k];else delete M.look.slots[k]}
 AVA_TX.pending={id:'lk'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),want:avaLookKey(M.look),prev,prevLook};
 let r;try{r=saveMeta()}catch(e){r=undefined}
 if(r===true)return avaFinish();
 return avaCheck()==='committed'}
// 외형 거래 확인(새 저장 엔진 아님: 기존 readPrimary로 같은 거래의 실제 저장값만 대조, 자동 재저장 없음)
const AVA_TX={pending:null};
function avaLookKey(L){return JSON.stringify({o:(L&&L.outfit)||'job',s:(L&&L.slots)||{}})}
function avaDisk(){try{const r=readPrimary(KM());return r&&r.m?{ok:true,m:r.m}:{ok:false}}catch(e){return {ok:false}}}
function avaFinish(){AVA_TX.pending=null;AVA_DRAFT=null;AVA_DRAFT_S=null;lookAfterChange();return true}
function avaCheck(){const t=AVA_TX.pending;if(!t)return 'none';const d=avaDisk();const k=d.ok?avaLookKey(d.m.look):null;
 if(k===t.want){avaFinish();return 'committed'}
 if(d.ok&&k===t.prev){M.look=JSON.parse(t.prevLook);AVA_TX.pending=null;lookAfterChange();try{toast2('저장되지 않았어요 · 미리보기는 그대로예요')}catch(e){}return 'notWritten'} // 실제 저장값으로 확인한 경우에만 확정 전 상태로 맞춤
 lookAfterChange();try{toast2('저장 확인 중이에요 · 잠시 뒤 다시 확인해 주세요')}catch(e){}return 'indeterminate'}
function avaCancel(){if(!avaDrafting())return;AVA_DRAFT=null;AVA_DRAFT_S=null;lookAfterChange()}
function avaWrapHide(){if(typeof hide!=='function'||hide.__ava)return;const h0=hide;const h1=function(){const r=h0.apply(this,arguments);if(avaDrafting())avaCancel();return r};h1.__ava=1;window.hide=h1} // home.js가 hide를 뒤에 정의하므로 첫 미리보기 때 감쌈
// 성별·직업을 바꾸면 미리보기는 버리고(확정된 값 기준) 다시 맞춤
function avaOnHeroChange(){AVA_DRAFT=null;AVA_DRAFT_S=null;lookAfterChange()}

// 9) 직업 탭의 '외형' 줄(char.js가 부르는 lookRowHTML/lookBindRow 이름 유지)
function avaOpts(body,job){const out=['job'];
 AVA_CAT.forEach(x=>{if(x.slot!=='outfit'||!avaArt(x.sheet[body]))return;if(x.id==='job_'+job)return; // 직업 옷 자동과 같은 것
  if(x.tier!=null&&x.job!==job&&!avaOwned(x.id))return; // 남의 직업 단계 외형은 가졌을 때만
  out.push(x.id)});return out}
function lookRowHTML(){avaInit();const body=avaBody(),job=myJob(),cur=AVA_DRAFT!=null?AVA_DRAFT:M.look.outfit,r=avaNow(),opts=avaOpts(body,job.id);
 const jr=avaResolve(body,job.id,'job');
 const lb=o=>o==='job'?'직업 옷'+(jr.fb?'<br>(준비 중)':''):avaName(AVA[o]).replace(/ 옷$/,'');
 const note=r.fb?`<small class="lookfb">${body==='f'?'여자':'남자'} ${job.n} 옷 그림은 준비 중이에요 · 지금은 임시로 비슷한 옷으로 보여요 (능력치·기술은 ${job.n} 그대로)</small>`:'<small>옷은 겉모습만 바꿔요 · 능력치·기술은 직업이 정해요</small>';
 let bar='';if(AVA_TX.pending){bar=`<div class="lookbar"><span>저장 확인 중 · 결과를 확인하기 전엔 다시 저장하지 않아요</span><button class="b yel" id="lk_chk">다시 확인</button></div>`}else if(avaDrafting()){const S=AVA_DRAFT_S||{},bad=[AVA_DRAFT].concat(Object.values(S)).filter(x=>x&&x!=='job'&&!avaUsable(x,body)),ok=!bad.length;
  const nm=[AVA_DRAFT!=null?(AVA_DRAFT==='job'?'직업 옷':avaName(AVA[AVA_DRAFT])):null].concat(Object.keys(S).map(k=>AVA_SLOT_N[k]+' '+(S[k]?(AVA[S[k]].n||S[k]):'없음'))).filter(Boolean).join(' · ');
  bar=`<div class="lookbar"><span>미리보기 · ${nm}${ok?'':' <b>(잠김: '+avaHow(bad[0])+')</b>'}</span><button class="b gray" id="lk_cancel">취소</button><button class="b ${ok?'yel':'gray'}" id="lk_ok" ${ok?'':'disabled'}>확정</button></div>`}
 return`<div class="row lookrow"><b style="font-size:14px">외형</b>${note}<div class="lookopts">${opts.map(o=>{const own=o==='job'||avaOwned(o),pv=o==='job'?jr.key:AVA[o].sheet[body];
  return`<button class="lookopt ${cur===o?'on':''} ${M.look.outfit===o?'saved':''} ${own?'':'lock'}" id="lk_${o}"><span class="lookpv" data-k="${pv}"></span><small>${lb(o)}${own?'':'<br>🔒'}</small></button>`}).join('')}</div>${avaSlotRowsHTML(body)}${bar}${avaLadderHTML(body,job)}<div class="lookgo"><button class="b gray" id="lk_wg">날개 모양</button><button class="b gray" id="lk_mt">탈것 모양</button></div></div>`}
function lookBindRow(m){const body=avaBody();avaOpts(body,myJob().id).forEach(o=>m['lk_'+o]=()=>{avaPreview(o);heroPanel('job')});
 avaSlotBind(m,body);m.lk_wg=()=>heroPanel('wg');m.lk_mt=()=>heroPanel('mt');
 m.lk_chk=()=>{const v=avaCheck();if(v==='committed'){try{SFX.win()}catch(e){}}heroPanel('job')};
 m.lk_ok=()=>{if(avaConfirm()){try{SFX.win()}catch(e){}}heroPanel('job')};m.lk_cancel=()=>{avaCancel();heroPanel('job')};
 setTimeout(()=>{document.querySelectorAll('.lookpv').forEach(s=>{if(!s.firstChild)s.appendChild(lookThumb(s.dataset.k,46))})},0)}

const avaJosa=(w,a,b)=>{const c=(w||'').charCodeAt((w||'').length-1)-0xAC00;return c>=0&&c<11172&&c%28?a:b};
// 10) 예전 저장 한 번 안내(직업·재화 자동 변경 없음). 홈 끝에서 부름, 다른 창이 열려 있으면 다음 기회로
let AVA_NOTE_SKIP=0; // 저장 실패로 못 닫은 안내는 이번 실행 동안 다시 띄우지 않음
function avaHome(){try{avaInit();if(M.look.note!=='jobfix'||M.look.noteSeen||AVA_NOTE_SKIP)return;if(typeof ov!=='undefined'&&ov.classList.contains('on'))return;
 const j=myJob();
 show(`<h2>주인공 직업 안내</h2><p style="margin:6px 0">예전에는 여자 주인공의 <b>${j.n}</b>${avaJosa(j.n,'이','가')}<br><b>${JOB_NAME.pat||'반죽 수호자'}</b> 능력치로 계산됐어요.</p><p style="margin:6px 0">이제 <b>${j.n}</b> 능력치·기술이<br>그대로 적용돼요.</p><p style="margin:6px 0">직업·무기·장비·재화는 바뀌지 않았어요.</p><p class="sm" style="margin:6px 0 10px">${avaResolve(avaBody(),j.id,M.look.outfit).fb?'옷 그림은 준비 중이라 잠시 비슷한 옷으로 보여요':''}</p><button class="b mint" id="x">확인</button>`,'ava:note');
 bind({x:()=>{AVA_NOTE_SKIP=1;if(!(SAVE.locked||SAVE.ro||SAVE.suspend)){const t=Date.now();M.look.noteSeen=t;let r;try{r=saveMeta()}catch(e){}if(r!==true){const d=avaDisk();if(d.ok&&!(d.m.look||{}).noteSeen)delete M.look.noteSeen}} hide();home()}}) /* 실제 저장값에 없다고 확인될 때만 메모리에서 지움, 확인 불가면 유지. 어느 경우든 이번 실행엔 다시 띄우지 않음 */}catch(e){}} // 확인을 눌러야 본 것으로(다른 화면에 가려 닫혀도 다음 홈에서 다시)

avaInit();

// ---------- 외형 성장 사다리·부품 줄·바로가기 (lookRowHTML 안에서 사용) ----------
function avaLadderHTML(body,job){const g=wgr(job.id);return`<div class="lookladder"><b>외형 성장 · ${job.n}</b><div>${AVA_TIER_FROM.map((w,t)=>{const id=job.id+'_t'+t,got=g>=w,art=avaArt(AVA[id].sheet[body]);
  return`<span class="lkt ${got?'got':''}"><span class="lktn">${AVA_TIER_N[t]}</span><span class="lkts">${got?'✓ 달성':'무기 '+(w+1)+'단계'}</span>${art?'':'<span class="lkts dim">그림 준비 중</span>'}</span>`}).join('')}</div><small class="sm">무기를 키우면 직업 옷이 단계별로 바뀌어요(그림이 들어오면 자동 적용) · 능력치와는 따로예요</small></div>`}
function avaSlotRowsHTML(body){const cur=avaSlotsNow(true);let h='';
 for(const s of AVA_LAYER){const its=AVA_CAT.filter(x=>x.slot===s&&avaArt(x.sheet[body]));if(!its.length)continue;
  h+=`<div class="lookslot"><b>${AVA_SLOT_N[s]}</b><div class="lookopts">${[null].concat(its.map(x=>x.id)).map(id=>{const own=!id||avaOwned(id);return`<button class="lookopt ${(cur[s]||null)===id?'on':''} ${own?'':'lock'}" id="ls_${s}_${id||'none'}">${id?`<span class="lookpv" data-k="${AVA[id].sheet[body]}"></span>`:''}<small>${id?(AVA[id].n||id):'없음'}${own?'':'<br>🔒'}</small></button>`}).join('')}</div></div>`}
 return h}
function avaSlotBind(m,body){for(const s of AVA_LAYER){const its=AVA_CAT.filter(x=>x.slot===s&&avaArt(x.sheet[body]));if(!its.length)continue;[null].concat(its.map(x=>x.id)).forEach(id=>m['ls_'+s+'_'+(id||'none')]=()=>{avaPreviewSlot(s,id);heroPanel('job')})}}
