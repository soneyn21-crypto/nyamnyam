// ---------- 첫 사용자 경험 · 알림 중요도 (W-04) ----------
// 다른 담당자(Codex P-01: game.js drawBar·drawUnit·mergeFruit·castPS·drawVoids, hall.js, home.js stageAnim)와 같은 함수를 고치지 않도록
// 알림 판단은 이 파일에 모으고, home.js에서는 각 칸의 점 표시를 hdot()/hcnt() 호출로만 바꾼다.
//
// 알림 단계
//  1 = 지금 받을 수 있는 보상(선물함·완료 퀘스트·상점 무료 선물): 빨간 점, 항상 표시
//  2 = 해 볼 만한 것(덱 강화·보스 탑·오늘의 도전·미니게임): 작은 주황 점, 첫 판을 끝낸 뒤부터, 그날 한 번 열어 보면 숨김
//  뽑기 = 점 대신 가진 뽑기권 수(보상 정보는 숨기지 않고 숫자로 강조)
const HDOT_TIER={mail:1,quest:1,shop:1,deck:2,tower:2,daily:2,mini:2};
function hdotSeen(){M.hseen=M.hseen||{};return M.hseen}
function hdot(id,on){if(!on)return '';const t=HDOT_TIER[id]||2;
 if(t>1){if((M.runs||0)<1)return '';if(hdotSeen()[id]===dayKey())return ''}
 return t===1?'<span class="dot"></span>':'<span class="dot soft"></span>'}
function hcnt(n){return n>0?'<span class="hcnt">'+(n>99?'99+':n)+'</span>':''}
// 홈 칸을 누르면 그날은 2단계 점을 숨김(보상 1단계는 받을 때까지 유지). 기존 bind 처리 앞에서 기록만 함
document.addEventListener('click',e=>{try{const b=e.target&&e.target.closest&&e.target.closest('[id^="h_"]');if(!b||typeof M!=='object'||!M)return;
 const id=b.id.slice(2);if(HDOT_TIER[id]>1){hdotSeen()[id]=dayKey()}}catch(_){}},true);

// ---------- 앱(Capacitor) 연결 · 뒤로 가기 (W-04) ----------
// 웹에서는 아무 일도 하지 않음. 앱 안에서 @capacitor/app 플러그인이 있을 때만 연결.
// 뒤로 가기: 열린 창의 ✕ → (일시정지 창이면) 계속하기 → 전투 중이면 일시정지(저장 포함) → 홈이면 앱을 백그라운드로(진행 유지)
function appBack(){try{
 const on=typeof ov!=='undefined'&&ov.classList.contains('on');
 if(on){const xb=document.getElementById('xb');if(xb&&xb.style.display!=='none'){xb.click();return 'close'}const go=document.getElementById('go');if(go){go.click();return 'resume'}return 'hold'}
 if(typeof state!=='undefined'&&state==='play'){if(!paused&&typeof pausePanel==='function')pausePanel();return 'pause'}
 const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A){if(A.minimizeApp)A.minimizeApp();else if(A.exitApp)A.exitApp()}return 'leave'}catch(e){return 'err'}}
(function(){const A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(!A||!A.addListener)return;
 A.addListener('backButton',()=>{appBack()});
 A.addListener('pause',()=>{try{if(typeof autoPause==='function')autoPause()}catch(e){}})})();

// ---------- 첫 실행 (W-04) ----------
// 처음 하는 사람: 규칙 3쪽을 먼저 읽히지 않고 한 장 환영 → 바로 시작(전투 속 단계 안내가 가르침). 규칙은 '방법'에서 언제든
function ftueFresh(){return (M.runs||0)<1&&!store.get(KR())}
function ftueWelcome(){const k=(M.deck&&M.deck[0]&&M.deck[0][0])||'u01';
 show(`<h2>냠냠디펜스</h2><span id="big" style="display:block;margin:4px auto 0;width:150px"></span><p style="font-size:17px;margin:6px 0 2px">서리꾼이 간식 밭을 노려요!</p><p class="sm" style="margin:0 0 10px">친구를 불러 모아 간식을 지켜 주세요<br>하는 방법은 싸우면서 하나씩 알려 드려요</p><button class="b" id="fw_go" style="font-size:20px;padding:12px 34px">바로 시작</button><br><button class="b gray" id="fw_how">규칙 먼저 보기</button>`);
 try{slot('big',bigcv(k,60))}catch(e){}
 bind({fw_go:()=>{hide();startPanel()},fw_how:()=>howPanel(),x:()=>{hide();home()}})}

// ---------- 홈 터치 보정 (W-04) ----------
// 보이는 크기·배치는 그대로 두고, 버튼이 아닌 곳을 눌렀을 때 그 점이 '44px로 넓힌 버튼 영역' 안이면 가장 가까운 버튼을 누른 것으로 처리
// (CSS로 영역을 넓히면 이웃 요소에 가려 일부가 안 눌려서, 겹침과 무관한 거리 기준으로 고름)
const HOME_TAP=['h_who','h_pow','h_stats','bank','h_inst','h_snd','h_goal'];
document.addEventListener('click',e=>{try{if(typeof state==='undefined'||state!=='home'||!e.isTrusted)return;if(typeof ov!=='undefined'&&ov.classList.contains('on'))return;
 const t=e.target;if(t&&t.closest&&t.closest('button,a,input,select,textarea,[id^="h_"],.mb,.cchip,#bank'))return;
 let best=null,bd=1e9;for(const id of HOME_TAP){const el=document.getElementById(id)||document.querySelector('.'+id);if(!el||!el.offsetParent)continue;const r=el.getBoundingClientRect();
  const hw=Math.max(r.width,44)/2,hh=Math.max(r.height,44)/2,cx=r.left+r.width/2,cy=r.top+r.height/2,dx=Math.abs(e.clientX-cx),dy=Math.abs(e.clientY-cy);
  if(dx<=hw&&dy<=hh){const d=dx/hw+dy/hh;if(d<bd){bd=d;best=el}}}
 if(best){e.stopPropagation();e.preventDefault();best.click()}}catch(_){}},true);

// ---------- 다음 목표 (W-05) ----------
// 실제 보유 재화·카드·기록으로 '지금 할 수 있는 다음 한 걸음'을 고른다. 보상·퀘스트·새 재화 없음(강제 안내 아님).
// 행동은 기존 화면(뽑기·일괄 강화·캐릭터·카드 정보·출발)으로 바로 이어 줌. 단계 순서는 첫 판 → 보상 → 뽑기 → 강화(진화) → 다음 도전 흐름을 따름.
function goalPowGain(){const lv0=M.lv,sh0=M.sh;try{const P=lvAllPlan();if(!P.n)return{n:0,gain:0};const p0=totalPower();M.lv=P.lv;M.sh=P.sh;const p1=totalPower();return{n:P.n,gain:Math.max(0,p1-p0)}}catch(e){return{n:0,gain:0}}finally{M.lv=lv0;M.sh=sh0}} // W-06: 계산 중 예외가 나도 원래 레벨·조각 참조로 복원
// 신수 진행: 카드 보유 + 재료 3장 보유면 판에서 조합 가능. 가장 가까운 것 하나
function mythPlan(){const own=new Set(M.un);let ready=null,near=null;
 for(const r of RECIPES){const u=U[r.k];if(!u||u.g<5||u.g===HID||r.hide)continue;const have=r.need.filter(n=>own.has(n)).length,mine=own.has(r.k)||(UNLOCK_CFG.craftUnlock||[]).includes(u.g);
  if(mine&&have===r.need.length){if(!ready)ready={r,have};continue}
  const sc=have*10+(mine?5:0)-u.g;if(!near||sc>near.sc)near={r,have,mine,sc,miss:r.need.filter(n=>!own.has(n))}} // 재료 진행이 먼저, 같으면 카드 보유·낮은 등급
 return{ready,near}}
// 다음 목표 소비처만 보호한다. Q04의 전체 checkpoint reader/명령 fence를 대체하지 않는다.
// 현재 KR JSON(v2/기존 형식)의 읽기 헬퍼는 저장·정규화를 하지 않는다. 검증 후 홈 복귀는 기존 home 처리를 따른다.
function goalRunView(expected){
 const fail=why=>({kind:'blocked',why});let profile,key,metaKey,profileRaw,raw,r;
 try{
  profile=PROF;key=KR();metaKey=KM();
  if(expected&&(profile!==expected.profile||key!==expected.key||metaKey!==expected.metaKey||M!==expected.meta))return fail('changed');
  if(typeof SAVE!=='object'||!SAVE||SAVE.locked||SAVE.ro||SAVE.suspend||SAVE.metaFail||SAVE.fails>0)return fail('storage');
  if(typeof state!=='undefined'&&state==='over'&&G&&G.mode!=='tower'&&!G.daily){const tag=G.st&&G.st.runTag;if(!tag||!((M.settle||{})[tag]||{}).end)return fail('ending')}
  // store.get은 읽기 실패와 미존재를 모두 null로 합치므로 이 소비처는 원문 읽기 실패를 구분한다.
  profileRaw=localStorage.getItem(KP);raw=localStorage.getItem(key);
  if((profileRaw===null?PROFS[0]:JSON.parse(profileRaw))!==profile)return fail('changed');
  if(expected&&(profileRaw!==expected.profileRaw||raw!==expected.raw))return fail('changed');
  const base={profile,key,metaKey,profileRaw,raw,meta:M};
  if(raw===null)return Object.assign(base,{kind:'absent'});
  r=JSON.parse(raw);
  if(r===null)return Object.assign(base,{kind:'absent'}); // 기존 store.set(KR(),null)의 빈 기록 표기
  if(!r||typeof r!=='object'||Array.isArray(r)||(r.v!==undefined&&r.v!==1&&r.v!==2))return fail('format');
  if(typeof validRun!=='function'||!validRun(r)||!Number.isSafeInteger(r.r)||!Number.isSafeInteger(r.startR)||r.startR<1||r.startR>r.r)return fail('format');
  if(!r.st||typeof r.st!=='object'||Array.isArray(r.st)||(r.st.runTag!=null&&typeof r.st.runTag!=='string'))return fail('format');
  if(r.daily||r.mode&&r.mode!=='normal')return fail('format');
  if(typeof NyamSaveReview!=='object'||!NyamSaveReview||typeof NyamSaveReview.assessLocalSave!=='function'||!NyamSaveReview.assessLocalSave(raw,'run').ok)return fail('format');
  // 기존 loadRun의 직접 역참조에 필요한 최소 구조만 확인. 전체 전투 캡처의 완전성을 보증하지 않는다.
  if(!r.cells.every(c=>c==null||typeof c==='string'||Array.isArray(c)&&typeof c[0]==='string'&&Number.isSafeInteger(c[1])&&c[1]>=1))return fail('format');
  if(!r.fruits.every(f=>Array.isArray(f)&&f.length>=3&&Number.isInteger(f[0])&&FD[f[0]]&&Number.isFinite(f[1])&&Number.isFinite(f[2])))return fail('format');
  if(r.wait!=null&&!Array.isArray(r.wait)||r.mons!=null&&(!Array.isArray(r.mons)||!r.mons.every(m=>Array.isArray(m)&&m.length>=4)))return fail('format');
  if(r.boss!=null&&(!Array.isArray(r.boss)||r.boss.length<4||!r.boss[3]||typeof r.boss[3]!=='object'||!MT[r.boss[3].img]))return fail('format');
  const tag=r.st.runTag||('L'+hashStr(JSON.stringify([r.startR,r.r,r.kills,r.st])).toString(36));
  if(((M.settle||{})[tag]||{}).end)return fail('ended');
  return Object.assign(base,{kind:'resume',run:r,tag});
 }catch(e){return fail('unreadable')}
}
function goalRunNotice(v){
 const msg=v.why==='changed'?'저장된 판이나 프로필이 달라졌어요. 다시 확인해 주세요.':v.why==='ended'?'이미 끝난 판의 기록이 남아 있어요. 저장 관리에서 확인해 주세요.':v.why==='ending'?'판을 마무리하는 중이에요. 저장 확인 뒤 다시 시도해 주세요.':'저장된 판을 확인할 수 없어요. 저장 관리에서 확인해 주세요.';
 toast2(msg);
}
function goalRunGo(shown){
 // '확인하기'는 실패 당시의 결과를 반복하지 않고 현재 상태를 다시 읽는다. 시작은 여전히 별도 선택이다.
 const current=goalRunView(shown&&shown.kind!=='blocked'?shown:undefined);if(current.kind==='blocked'){goalRunNotice(current);return}
 const back=()=>{if(state==='home'){hide();return}const latest=goalRunView(current);if(latest.kind==='blocked'){goalRunNotice(latest);return}home()};
 if(current.kind==='resume'){
  contPrompt(current.run);
  // 기존 contPrompt.y의 store.get 재조회→loadRun(null) 경로를 이 버튼에서만 대체한다.
  bind({y:()=>{const latest=goalRunView(current);if(latest.kind!=='resume'){goalRunNotice(latest);return}loadRun(latest.run);play();paused=false},n:back,x:back});
  return;
 }
 // 빈 기록을 확인한 사용자의 명시적 새 판 선택만 받는다. startPanel의 자동 시작 shortcut은 사용하지 않는다.
 startPanel(true);
 bind({x:back});
 document.querySelectorAll('#ov button[id]').forEach(el=>{if(!/^s\d+$/.test(el.id)&&el.id!=='dly')return;const original=el.onclick;if(typeof original!=='function')return;
  el.onclick=function(e){const latest=goalRunView(current);if(latest.kind!=='absent'){goalRunNotice(latest);return}return original.call(this,e)};
 });
}

function nextGoals(){const focus=focusGoalEntry(),L=focus?[focus]:[],tn=M.tk.n||0,tg=M.tk.g||0,unOwn=UD?UD.filter(u=>u.g<5&&!M.un.includes(u.id)).length:0;
 if(tn>0)L.push({id:'gacha',ts:`뽑기권 ${tn}장`,t:`뽑기권 ${tn}장으로 친구 모으기`,s:unOwn?`아직 못 만난 친구 ${unOwn}명 · 겹치면 강화 조각`:'겹친 친구는 강화 조각이 돼요',b:'뽑기',go:()=>{hide();gachaPanel()}});
 {const g=goalPowGain();if(g.n)L.push({id:'lv',ts:`강화 ${g.n}번 가능`,t:`카드 ${g.n}번 강화 가능 · 전투력 +${fmt(g.gain)}`,s:'모은 조각으로 한 번에 강화해요',b:'한 번에 강화',go:()=>{hide();lvAll(()=>home())}})}
 if(tg>0)L.push({id:'gachag',ts:`고급 뽑기 ${tg}장`,t:`고급 뽑기권 ${tg}장 · 비범 이상이 나와요`,s:`신수 등급 이상 1장 확정까지 ${Math.max(0,GPITY-(M.gpity||0))}회(어떤 신수인지는 무작위)`,b:'고급 뽑기',go:()=>{hide();gachaPanel()}});
 {const gem=M.gem||0,k=Math.floor(gem/12);if(k>0&&!M.un.some(x=>U[x]&&U[x].g>=5&&U[x].g<HID))L.push({id:'gem',ts:`보석으로 고급 뽑기 ${k}장`,t:`보석 ${gem}개로 고급 뽑기권 ${k}장`,s:`상점에서 교환 · 신수 등급 이상 1장 확정까지 ${Math.max(0,GPITY-(M.gpity||0))}회`,b:'상점',go:()=>{hide();shopPanel()}})}
 const mp=mythPlan();
 if(mp.ready)L.push({id:'myth',ts:'신수 조합 준비 완료',t:`신수 ${U[mp.ready.r.k].n} 조합 준비 완료`,s:'판에서 재료 친구가 모이면 아래 조합 버튼으로 불러요',b:'자세히',go:()=>{hide();cardPanel(mp.ready.r.k,home)}});
 try{const d=charDots();if(d.st)L.push({id:'hero',ts:'캐릭터 강화',t:`진주 ${fmt(M.pearl)}로 캐릭터 강화`,s:'캐릭터 능력치는 모든 판에 계속 적용돼요',b:'캐릭터',go:()=>{hide();heroPanel('st')}});
  if(d.eq)L.push({id:'eq',ts:'장비 바꾸기',t:'더 좋은 장비로 바꿀 수 있어요',s:'추천 장착: 바뀌는 능력치를 보고 고를 수 있어요',b:'추천 보기',go:()=>{hide();typeof eqRecPanel==='function'?eqRecPanel():heroPanel('eq')}});
  {const n=eqInv().length;if(n>=60&&typeof eqCleanPanel==='function'){const C=eqCleanPlan();if(C.safe.length>=10)L.push({id:'eqclean',ts:'장비 정리',t:`장비 가방 ${n}/80 · 정리하면 진주 +${fmt(C.gainSafe)}`,s:'장착·잠금·희귀 장비는 남기고, 미리 보기 뒤 정리',b:'정리 보기',go:()=>{hide();eqCleanPanel()}})}}}catch(e){}
 if(!mp.ready&&mp.near){const r=mp.near.r,u=U[r.k];
  if(!mp.near.mine)L.push({id:'mythcard',ts:`신수 등급 1장 보장까지 ${Math.max(0,GPITY-(M.gpity||0))}회`,t:`신수 ${u.n} 카드 · 고급 뽑기에서 무작위`,s:`고급 뽑기 신수 등급 ${gOdds('g',u.g)}% 중 무작위(이 신수 확정 아님) · 등급 확정까지 ${Math.max(0,GPITY-(M.gpity||0))}회 · 재료 ${mp.near.have}/${r.need.length}`,b:'얻는 법',go:()=>{hide();cardPanel(r.k,home)}});
  else L.push({id:'mythmat',ts:`신수 재료 ${mp.near.have}/${r.need.length}`,t:`신수 ${u.n}까지 재료 ${mp.near.have}/${r.need.length}`,s:'필요: '+mp.near.miss.map(n=>U[n].n+'('+GN[U[n].g]+')').join(', '),b:'얻는 법',go:()=>{hide();cardPanel(r.k,home)}})}
 {const saved=goalRunView(),best=M.best||0;
  if(saved.kind==='resume')L.push({id:'next',ts:`저장된 ${saved.run.r}라운드 이어하기`,t:`저장된 판 이어하기 · ${saved.run.r}라운드`,s:'하던 판을 그대로 이어서 도전해요',b:'이어하기',go:()=>goalRunGo(saved)});
  else if(saved.kind==='blocked')L.push({id:'next',ts:'저장된 판 확인',t:'저장된 판을 먼저 확인해 주세요',s:'확인하기 전에는 새 판으로 바꾸지 않아요',b:'확인하기',go:()=>goalRunGo(saved)});
  else if(best<1000){const nb=(Math.floor(best/10)+1)*10,mapEnd=(Math.floor(best/100)+1)*100;
   L.push({id:'next',ts:`${nb}라운드 보스`,t:nb%100===0?`${MAPS[mapOf(nb)].n} 정복 도전 · ${nb}라운드 대왕`:`다음 도전 · ${nb}라운드 보스`,s:`최고 기록 ${best}라운드${nb%100?` · 맵 정복(${mapEnd}라운드)까지 ${mapEnd-best}`:''}`,b:'출발',go:()=>goalRunGo(saved)})}}
 return L}
// 결과 화면: 지금 할 일 하나 + 다음 도전 하나. 홈: 가장 앞 한 줄
function goalCardHTML(n){const L=nextGoals();if(!L.length)return'';const pick=[L[0]];const nx=L.find(g=>g.id==='next');if(n>1&&nx&&nx!==L[0])pick.push(nx);else if(n>1&&L[1])pick.push(L[1]);
 GOALS_SHOWN=pick;return`<div class="goalbox"><b>${pick[0].id==='focus'?'내 목표':'다음 목표'}</b>${pick.map((g,i)=>`<div class="goal"><div class="gt">${g.t}<small>${g.s}</small></div><button class="b ${i?'gray':'yel'} sm" id="goal_${i}">${g.b}</button></div>`).join('')}</div>`}
let GOALS_SHOWN=[];
function goalBind(m,back){GOALS_SHOWN.forEach((g,i)=>m['goal_'+i]=g.id==='focus'?()=>focusGoalPanel(back||home):g.go);return m}
function homeGoalHTML(){if((M.runs||0)<1&&!M.focusGoal)return'';const L=nextGoals();if(!L.length)return'';const g=L[0];HOME_GOAL=g;return`<button class="homegoal" id="h_goal"><span>다음</span><b>${(typeof isApp==='function'&&!isApp())?(g.ts||g.t):g.t}</b><i>›</i></button>`} // 앱 설치 버튼이 함께 있으면 짧은 문구
let HOME_GOAL=null;

// ---------- 판 안 한 번 안내 (W-06) ----------
// game.js(전투·성능 작업 중)를 고치지 않고 1초마다 상태만 읽어 알림만 띄움. 판정·보상·저장 값은 바꾸지 않음(2배속 해금 기록만 기존 grantEnt로)
// - 첫 보스(10라운드) 처치: 2배속 무료 해금(이미 열렸으면 아무것도 안 함)
// - 25라운드 중간 정산 가능: 프로필당 한 번
// - 신수 조합 가능: 판마다 신수별 한 번(자동 뽑기 중에는 기존 자동 멈춤 안내가 있으므로 생략)
setInterval(()=>{try{if(typeof state==='undefined'||state!=='play'||!G||paused||G.mode==='tower'||G.bench)return;
 if(G.st&&G.st.bosses>=1&&SPEED_CFG.enforce&&!spdOK(2)&&!G.daily){grantEnt(['x2'],'boss:'+G.r);G._x2pend=1}
 // PRODUCT-DIRECTION §8.1·T-008 §6: 해금 축하는 실제 저장값에 기록된 것을 확인한 뒤 한 번만(메모리 지급 순간 성공 표시 금지, 추가 저장·재요청 없음)
 if(G._x2pend){let d=null;try{const r=readPrimary(KM());d=r&&r.m}catch(e){}if(d&&d.ent&&d.ent.x2){G._x2pend=0;milestone('2배속 열림! 오른쪽 위 배속 버튼')}}
 if(!M.onbSettle&&typeof canSettle==='function'&&canSettle()){M.onbSettle=1;saveMeta();toast('25라운드 달성! 일시정지 → 정산하고 쉬기도 돼요 (판은 그대로)',2.2)}
 f5Tick();
 if(!G.auto&&typeof RECIPES!=='undefined'){G._crTold=G._crTold||{};for(const r of RECIPES){if(G._crTold[r.k])continue;let ok=false;try{ok=!!(recipeOK(r)&&canCraft(r))}catch(e){}if(ok){G._crTold[r.k]=1;banner(U[r.k].n+' 조합 가능! 아래 조합 버튼','#c79bff');break}}}
}catch(e){}},1000);

// ---------- 첫 5분 성장 체감 (B2) ----------
// 측정(첫 5분 알림 기록): 등급·조합·보상 알림은 이미 충분하나 '모두 합성! … 근거리는 앞, 원거리는 안쪽으로'가 5분에 약 40번 반복돼
// 뽑기권·히든 조합·첫 전설 같은 좋은 소식을 덮음 → 합성 로직(mergeAll)은 그대로 두고 표시만 정리:
// 요령 문구는 프로필 평생 처음 2번만, 이후엔 '모두 합성! N번'만 짧게(긍정 피드백은 유지). 처음 세 판은 보스 3라운드 전 미리 알림
function f5WrapNotify(){if(typeof notify!=='function'||notify.__f5)return;const n0=notify;const n1=function(s,o){try{if(o&&o.key==='mergeall'){M.mgTip=(M.mgTip||0)+1;if(M.mgTip>2){s=String(s).replace(/ · 근거리는 앞, 원거리는 안쪽으로$/,'');o=Object.assign({},o,{d:Math.min(o.d||1.8,1.1)})}}}catch(e){}return n0.call(this,s,o)};n1.__f5=1;window.notify=n1}
f5WrapNotify();
function f5Tick(){if(G.mode==='tower'||G.daily)return;
 if((M.runs||0)<3&&G.r<60&&G.phase!=='boss'&&!G.boss){const left=10-(G.r%10);if(left===3&&G._f5b!==G.r){G._f5b=G.r;banner('3라운드 뒤 보스! 같은 친구 합쳐서 미리 강해지기','#ff8a5c')}}}

// ---------- 점진적 메뉴 노출 · 통합 꾸미기 (W-06) ----------
// 대상: test·상용 빌드의 새 프로필만(가족 빌드·기존 저장은 지금 그대로 전부 표시).
// 판 수 장벽 없음: 숨긴 메뉴도 [더 보기]에서 언제든 바로 열 수 있고, 한 번 연 메뉴는 계속 보임.
// 사건 기준: 첫 판 전 핵심 → 첫 판 끝 → 첫 보스(10라운드) 처치 뒤 전부
const ONB_STAGE=[['h_deck','h_gacha','h_mail','h_how2'],['h_shop','h_quest','h_deco'],['h_tower','h_daily','h_mini','h_codex']];
const ONB_INFO={h_shop:['상점','진주·보석으로 뽑기권 · 매일 무료 선물'],h_quest:['퀘스트','오늘 해 볼 만한 일과 보상'],h_deco:['꾸미기','기지 소품·간식 테마 · 작은 영구 효과'],h_tower:['보스 탑','보스만 연달아 상대하는 도전'],h_daily:['오늘의 도전','매일 바뀌는 규칙의 특별한 판'],h_mini:['미니게임','짧은 놀이로 보너스'],h_codex:['도감','모은 친구 감상 · 수집 기록 · 미보유 친구 체험'],h_deck:['덱·카드','함께 싸울 친구 편성 · 카드 강화'],h_gacha:['뽑기','뽑기권으로 새 친구'],h_mail:['선물함','받을 선물'],h_how2:['방법','규칙 다시 보기']};
function onbInit(){try{if(BUILD_CFG.kind==='family'||typeof M!=='object'||!M)return;if(M.onb===undefined){M.onb=((M.runs||0)===0&&!M.seenHow)?1:0;saveMeta()}}catch(e){}}
function onbStage(){if(!M.onb)return 9;return (M.best||0)>=10?2:(M.runs||0)>=1?1:0}
function onbVisible(){const st=onbStage();if(st>=2)return null;const v=new Set();for(let i=0;i<=st;i++)ONB_STAGE[i].forEach(x=>v.add(x));(M.onbSeen||[]).forEach(x=>v.add(x));return v}
function decoHub(){show(`<h2>꾸미기</h2><p class="sm">모두 작은 영구 효과가 있어요</p><div class="segs two"><button class="b yel" id="dh_deco">기지 소품</button><button class="b sky" id="dh_theme">간식 테마</button></div><button class="b pink" id="dh_hero" style="width:100%">주인공 외형 · 날개 · 탈것</button><button class="b mint" id="x">닫기</button>`);bind({dh_deco:decoPanel,dh_theme:themePanel,dh_hero:()=>heroPanel('job'),x:()=>{hide();home()}})}
function moreMenu(){const v=onbVisible()||new Set();const ids=Object.keys(ONB_INFO).filter(id=>!v.has(id)&&document.getElementById(id));
 show(`<h2>더 보기</h2><p class="sm">지금 바로 쓸 수 있어요 · 한 번 열면 홈에 계속 보여요</p>${ids.map(id=>`<div class="row"><div class="t">${ONB_INFO[id][0]}<small>${ONB_INFO[id][1]}</small></div><button class="b yel sm" id="mo_${id}" style="min-height:44px">열기</button></div>`).join('')}<button class="b mint" id="x">닫기</button>`);
 const m={x:()=>{hide();home()}};ids.forEach(id=>m['mo_'+id]=()=>{M.onbSeen=(M.onbSeen||[]).concat([id]);saveMeta();hide();home();const el=document.getElementById(id);if(el)el.click()});bind(m)}
function onbApply(){try{if(!M.onb)return;
 // 통합 꾸미기: 소품·테마를 한 칸으로(기존 화면 그대로 연결)
 const th=document.getElementById('h_theme'),de=document.getElementById('h_deco');if(th)th.style.display='none';if(de)de.onclick=e=>{try{au();SFX.click()}catch(_){}decoHub()};
 const v=onbVisible(),st=onbStage();
 if(v){let hidden=0;document.querySelectorAll('.menu .mb[id^="h_"]').forEach(el=>{if(el.id==='h_theme')return;if(!v.has(el.id)){el.style.display='none';hidden++}});
  if(hidden){const menu=document.querySelector('.menu');const b=document.createElement('button');b.className='mb';b.id='h_more';b.innerHTML='<span class="moreN">+'+hidden+'</span>더 보기';b.onclick=()=>{try{au();SFX.click()}catch(_){}moreMenu()};menu.appendChild(b)}}
 // 새로 보이는 메뉴 한 번 안내(첫 판 끝·첫 보스)
 const last=M.onbN||0;if(st>last&&st<9){M.onbN=st;saveMeta();const names=ONB_STAGE[Math.min(st,2)].map(id=>ONB_INFO[id][0]).join(' · ');setTimeout(()=>{if(state==='home'&&typeof toast2==='function')toast2((st>=2?'첫 보스 처치! ':'첫 판 수고했어요! ')+'새로 생긴 놀거리: '+names)},600)}
}catch(e){}}
onbInit();


/* T008 account goals. Pure views/selection proposals; no storage or gameplay writes. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NyamFocusGoal = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const record = o => !!o && typeof o === 'object' && !Array.isArray(o);
  // Saves and catalog records are data. Accessor properties are not executed.
  function field(o, k) {
    if (!record(o)) return undefined;
    const p = Object.getOwnPropertyDescriptor(o, k);
    return p && own(p, 'value') ? p.value : undefined;
  }
  function safeId(id) {
    return typeof id === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(id)
      && id !== 'constructor' && id !== 'prototype' && id !== '__proto__';
  }
  function account(meta) {
    return record(meta) && Array.isArray(field(meta, 'un'));
  }
  function has(meta, key, id) {
    const list = field(meta, key);
    return Array.isArray(list) && list.includes(id);
  }
  function unit(defs, id) {
    const units = field(defs, 'units');
    if (!safeId(id) || !record(units)) return null;
    const u = field(units, id), g = field(u, 'g');
    if (!record(u) || field(u, 'id') !== id || !Number.isSafeInteger(g) || g < 0
        || typeof field(u, 'n') !== 'string' || !field(u, 'n')) return null;
    return u;
  }
  function visible(meta, defs, id) {
    const u = unit(defs, id), hidden = field(defs, 'hiddenGrade');
    if (!u || !Number.isSafeInteger(hidden) || hidden < 0 || u.g > hidden) return null;
    if (u.g === hidden && !has(meta, 'un', id) && !has(meta, 'found', id)) return null;
    return u;
  }
  function numberAt(meta, key, id, fallback, minimum) {
    const values = field(meta, key);
    if (values === undefined) return fallback;
    if (!record(values)) return null;
    const n = field(values, id);
    if (n === undefined) return own(values, id) ? null : fallback;
    return Number.isSafeInteger(n) && n >= minimum ? n : null;
  }
  function progress(meta, id) {
    const level = numberAt(meta, 'lv', id, 1, 1);
    const shards = numberAt(meta, 'sh', id, 0, 0);
    if (level === null || shards === null || !Number.isSafeInteger(2 + level * 2)) return null;
    return { level, shards, needed: 2 + level * 2 };
  }
  function empty(state, reason) {
    const out = { state, goal: null, id: null, name: null, kind: null,
      level: null, toLevel: null, shards: null, needed: null, missing: null, action: 'review' };
    if (reason) out.reason = reason;
    return out;
  }
  function choose(meta, defs, id) {
    if (!account(meta) || !visible(meta, defs, id)) return null;
    const goal = { v: 1, kind: 'accountUnlock', target: { catalog: 'unit', id } };
    if (has(meta, 'un', id)) {
      const p = progress(meta, id);
      if (!p || !Number.isSafeInteger(p.level + 1)) return null;
      goal.kind = 'accountLevel';
      goal.toLevel = p.level + 1;
    }
    return goal;
  }
  function view(meta, defs) {
    if (!record(meta)) return empty('unsupported', 'account');
    const raw = field(meta, 'focusGoal');
    if (raw == null && !own(meta, 'focusGoal')) return empty('none');
    if (raw === null) return empty('none');
    if (!account(meta)) return empty('unsupported', 'account');
    if (!record(raw) || field(raw, 'v') !== 1) return empty('unsupported', 'version');
    const kind = field(raw, 'kind'), target = field(raw, 'target');
    if (kind !== 'accountUnlock' && kind !== 'accountLevel') return empty('unsupported', 'kind');
    if (!record(target) || field(target, 'catalog') !== 'unit') return empty('unsupported', 'catalog');
    const id = field(target, 'id'), u = visible(meta, defs, id);
    // Do not expose a hidden or unknown target through a fallback display name.
    if (!u) return empty('unsupported', 'target');
    const owned = has(meta, 'un', id), p = progress(meta, id);
    if (!p) return empty('unsupported', 'progress');
    const goal = { v: 1, kind, target: { catalog: 'unit', id } };
    let complete = owned, toLevel = null;
    if (kind === 'accountLevel') {
      toLevel = field(raw, 'toLevel');
      if (!Number.isSafeInteger(toLevel) || toLevel < 2) return empty('unsupported', 'level');
      if (!owned) return empty('unsupported', 'ownership');
      goal.toLevel = toLevel;
      complete = p.level >= toLevel;
    } else if (own(raw, 'toLevel')) return empty('unsupported', 'level');
    const needed = kind === 'accountLevel' && !complete ? p.needed : 0;
    const missing = Math.max(0, needed - p.shards);
    return { state: complete ? 'complete' : 'active', goal, id, name: u.n, kind,
      level: owned ? p.level : 0, toLevel, shards: p.shards, needed, missing,
      action: complete ? 'use' : kind === 'accountLevel' && missing === 0 ? 'upgrade' : 'acquire' };
  }
  function choices(meta, defs) {
    const units = field(defs, 'units');
    if (!account(meta) || !record(units)) return [];
    return Object.keys(units).filter(id => !!visible(meta, defs, id));
  }
  return Object.freeze({ choose, view, choices });
});

// T008: account goal UI. Appended to the existing ftue.js candidate.
// Uses the existing saveMeta/readPrimary boundary; no new storage key or transaction writer.
const FOCUS_TX={pending:null};
const focusDefs=()=>({units:U,recipes:RECIPES,hiddenGrade:HID});
const focusEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function focusKey(m){return Object.prototype.hasOwnProperty.call(m,'focusGoal')?JSON.stringify(m.focusGoal):'absent'}
function focusContext(){try{
 const raw=localStorage.getItem(KP),profile=raw===null?PROFS[0]:JSON.parse(raw);
 if(profile!==PROF)return null;
 return{meta:M,profile:PROF,key:KM(),profileRaw:raw,raw:localStorage.getItem(KM()),goal:focusKey(M)};
}catch(e){return null}}
function focusSame(c){const n=focusContext();return !!(c&&n&&c.meta===n.meta&&c.profile===n.profile&&c.key===n.key&&c.profileRaw===n.profileRaw&&c.raw===n.raw&&c.goal===n.goal)}
function focusOwner(t){try{return !!(t&&t.meta===M&&t.profile===PROF&&t.key===KM()&&localStorage.getItem(KP)===t.profileRaw)}catch(e){return false}}
function focusBlocked(){return typeof SAVE!=='object'||!SAVE||SAVE.locked||SAVE.ro||SAVE.suspend||SAVE.metaFail||SAVE.fails>0}
function focusResolve(){
 const t=FOCUS_TX.pending;if(!t)return 'none';
 if(!focusOwner(t))return 'changed';
 let d,raw;try{raw=localStorage.getItem(t.key);d=readPrimary(t.key)}catch(e){return 'pending'}
 // Compare the existing primary, including the same profile/context. Never infer failure from false alone.
 if(d&&d.m&&focusKey(d.m)===t.want){FOCUS_TX.pending=null;return 'committed'}
 if(raw===t.raw&&((raw===null&&d&&d.none)||(d&&d.m&&focusKey(d.m)===t.prev))){
  if(t.had)t.meta.focusGoal=t.old;else delete t.meta.focusGoal;
  FOCUS_TX.pending=null;return 'notWritten';
 }
 return 'pending';
}
function focusWrite(next,shown){
 if(FOCUS_TX.pending)return 'pending'; // Reconciliation has its own button; it is not a new request's success.
 if(typeof CARD_LEVEL_TX==='object'&&CARD_LEVEL_TX.pending)return 'blocked';
 if(!focusSame(shown))return 'changed';
 if(focusBlocked())return 'blocked';
 if(next!==null){const proposed=NyamFocusGoal.view(Object.assign({},M,{focusGoal:next}),focusDefs());if(proposed.state==='unsupported'||proposed.state==='none')return 'changed'}
 const prev=focusKey(M),old=M.focusGoal,had=Object.prototype.hasOwnProperty.call(M,'focusGoal');
 if(next===null)delete M.focusGoal;else M.focusGoal=JSON.parse(JSON.stringify(next));
 FOCUS_TX.pending={meta:M,profile:PROF,key:KM(),profileRaw:shown.profileRaw,raw:shown.raw,prev,old,had,want:focusKey(M)};
 let ok;try{ok=saveMeta()}catch(e){ok=undefined}
 // Even a true result is reconciled with the existing primary before saying the choice is saved.
 const resolved=focusResolve();
 return resolved==='none'?(ok===true?'committed':'pending'):resolved;
}
function focusNotice(result){
 const messages={committed:'목표를 저장했어요',notWritten:'목표를 저장하지 못했어요. 선택 화면에서 다시 확인해 주세요.',pending:'목표 저장을 확인 중이에요. 확인 전에는 다른 목표로 바꾸지 않아요.',changed:'프로필이나 카드 상태가 달라졌어요. 다시 확인해 주세요.',blocked:'지금은 저장할 수 없어요. 저장 상태를 먼저 확인해 주세요.'};
 toast2(messages[result]||messages.pending);
}
function focusView(){
 if(FOCUS_TX.pending&&FOCUS_TX.pending.meta===M&&FOCUS_TX.pending.profile===PROF)return{state:'saving',action:'review'};
 if(typeof CARD_LEVEL_TX==='object'&&CARD_LEVEL_TX.pending&&CARD_LEVEL_TX.pending.meta===M&&CARD_LEVEL_TX.pending.profile===PROF)return{state:'saving',action:'review',pendingKind:'card',pendingId:CARD_LEVEL_TX.pending.id};
 return NyamFocusGoal.view(M,focusDefs());
}
function focusReturn(back,owner){
 if(owner&&(owner.meta!==M||owner.profile!==PROF)){hide();home();return}
 if(typeof back==='function')back();else hide();
}
function focusSummary(v){
 if(v.state==='saving')return{title:v.pendingKind==='card'?'강화 기록 확인 중':'목표 저장 확인 중',detail:'저장 결과를 먼저 확인해 주세요.',button:'확인하기'};
 if(v.state==='unsupported')return{title:'선택한 목표 확인 필요',detail:'이 버전에서 확인할 수 없는 목표예요. 바꾸거나 해제할 수 있어요.',button:'목표 관리'};
 if(v.state==='none')return{title:'내 목표 고르기',detail:'갖고 싶은 친구나 다음 강화를 골라 보세요.',button:'목표 고르기'};
 const name=focusEsc(v.name);
 if(v.state==='complete')return{title:name+' 목표 완료',detail:v.kind==='accountLevel'?'목표 Lv'+v.toLevel+' 달성 · 다음 목표는 직접 고를 수 있어요.':'카드를 얻었어요 · 판에서 사용하는 방법을 확인해 보세요.',button:'사용 방법'};
 if(v.kind==='accountLevel')return{title:name+' Lv'+v.toLevel+' 목표',detail:'현재 Lv'+v.level+' · 다음 강화 조각 '+v.shards+'/'+v.needed+(v.missing?' · '+v.missing+'개 부족':' · 이 친구를 강화할 수 있어요'),button:v.missing?'조각 얻는 법':'강화 보기'};
 return{title:name+' 카드 얻기',detail:'이 친구를 고른 목표로 유지해요. 얻는 방법을 확인해 보세요.',button:'얻는 방법'};
}
function focusGoalEntry(){
 const v=focusView();if(v.state==='none')return null;const s=focusSummary(v);
 return{id:'focus',ts:s.title,t:s.title,s:s.detail,b:s.button,go:()=>focusGoalPanel(home)};
}
function focusGoalCardHTML(k){
 const q=NyamFocusGoal.choose(M,focusDefs(),k);if(!q)return '';
 return '<button class="b yel" id="focus_pick">'+(q.kind==='accountLevel'?'Lv'+q.toLevel+'을 내 목표로':'이 친구를 내 목표로')+'</button>';
}
function focusChoose(k,back){
 const next=NyamFocusGoal.choose(M,focusDefs(),k),shown=focusContext();
 if(!next||!shown){focusNotice('changed');return}
 if(FOCUS_TX.pending){focusNotice('pending');focusGoalPanel(back);return}
 const owner={meta:M,profile:PROF},v=NyamFocusGoal.view(Object.assign({},M,{focusGoal:next}),focusDefs()),s=focusSummary(v);
 show('<h2>내 목표로 정할까요?</h2><p>'+s.title+'</p><p class="sm">홈과 결과에서 이 목표를 계속 보여 드려요. 목표 선택에는 재화가 들지 않아요.</p><button class="b" id="focus_yes">이 목표로 정하기</button><button class="b mint" id="x">취소</button>');
 bind({x:()=>focusReturn(back,owner),focus_yes:()=>{
  if(!focusSame(shown)||JSON.stringify(NyamFocusGoal.choose(M,focusDefs(),k))!==JSON.stringify(next)){focusNotice('changed');focusReturn(back,owner);return}
  const result=focusWrite(next,shown);focusNotice(result);
  if(result==='committed')focusReturn(back,owner);else if(result==='pending')focusGoalPanel(back);
 }});
}
function focusClear(back){
 const shown=focusContext(),owner={meta:M,profile:PROF};if(!shown){focusNotice('changed');return}
 show('<h2>선택한 목표를 해제할까요?</h2><p class="sm">모은 카드와 조각, 현재 판은 그대로 남아요.</p><button class="b gray" id="focus_clear_yes">목표 해제</button><button class="b mint" id="x">취소</button>');
 bind({x:()=>focusReturn(()=>focusGoalPanel(back),owner),focus_clear_yes:()=>{const r=focusWrite(null,shown);focusNotice(r);if(r==='committed')focusReturn(back,owner);else focusReturn(()=>focusGoalPanel(back),owner)}});
}
function focusPickPanel(back){
 const ids=NyamFocusGoal.choices(M,focusDefs()),owner={meta:M,profile:PROF};
 show('<h2>내 목표 고르기</h2><p class="sm">갖고 싶은 친구 또는 보유 친구의 다음 레벨을 고르세요.</p><div class="cgrid">'+ids.map(k=>cardHTML(k)).join('')+'</div><button class="b mint" id="x">닫기</button>');
 fillCards(ids,k=>{if(owner.meta!==M||owner.profile!==PROF){focusReturn(back,owner);return}focusChoose(k,()=>focusPickPanel(back))});
 bind({x:()=>focusReturn(back,owner)});
}
function focusGoalPanel(back){
 const owner={meta:M,profile:PROF},v=focusView(),s=focusSummary(v);
 const available=v.state==='active'||v.state==='complete';
 show('<h2>내 목표</h2><p><b>'+s.title+'</b></p><p class="sm">'+s.detail+'</p>'+(available?'<button class="b" id="focus_open">'+s.button+'</button>':'')+(v.state==='saving'?'<button class="b" id="focus_check">저장 확인</button>':'<button class="b yel" id="focus_change">'+(v.state==='complete'?'다음 목표 고르기':'목표 고르기')+'</button>'+(v.state!=='none'?'<button class="b gray" id="focus_clear">목표 해제</button>':''))+'<button class="b mint" id="x">닫기</button>');
 const backHere=()=>focusGoalPanel(back);
 bind({x:()=>focusReturn(back,owner),focus_open:()=>{if(owner.meta!==M||owner.profile!==PROF){focusReturn(back,owner);return}const now=focusView();if(now.id!==v.id||JSON.stringify(now.goal)!==JSON.stringify(v.goal)){focusNotice('changed');backHere();return}if(now.state==='complete')focusUsePanel(v.id,backHere);else cardPanel(v.id,backHere)},focus_change:()=>focusReturn(()=>focusPickPanel(backHere),owner),focus_clear:()=>focusReturn(()=>focusClear(back),owner),focus_check:()=>focusReturn(()=>{if(v.pendingKind==='card')cardLevelAfter(cardLevelResolve(),v.pendingId,backHere,owner);else{focusNotice(focusResolve());backHere()}},owner)});
}
function focusUsePanel(k,back){
 const own=Array.isArray(M.un)&&M.un.includes(k),u=U[k],owner={meta:M,profile:PROF};
 if(!own||!u||!NyamFocusGoal.choices(M,focusDefs()).includes(k)){focusNotice('changed');focusReturn(back,owner);return}
 const rec=RECIPES.find(r=>r.k===k),saved=goalRunView();let current='';
 if(saved.kind==='resume'){
  const r=saved.run,waiting=Array.isArray(r.wait)&&r.wait.some(w=>w&&w.k===k),placed=r.cells.some(c=>(typeof c==='string'?c:Array.isArray(c)?c[0]:null)===k);
  if(waiting)current='<p><b>저장된 판에서 대기 중이에요.</b><br>판을 이어서 자리를 확보하면 배치돼요.</p>';
  else if(placed)current='<p><b>저장된 판에 이미 배치돼 있어요.</b><br>이어하기로 이 친구를 계속 사용할 수 있어요.</p>';
 }
 const summon=u.g<HID&&SUMMON_P[u.g]>0?'<p class="sm">일반전 소환은 해당 등급의 보유 친구 중에서 골라져요. 특정 친구가 바로 나온다는 뜻은 아니에요.</p>':'';
 const recipe=rec?'<p class="sm">판에서 조합하려면 실제 재료 친구와 코인이 필요해요. 이어하기 뒤 조합 화면에서 직접 목표를 선택할 수 있어요.</p>':'';
 show('<h2>친구 사용 방법</h2><p><b>'+focusEsc(u.n)+'</b></p>'+current+summon+recipe+'<p class="sm">덱의 5명 편성은 사냥터와 현재 보스 탑에서 사용해요. 일반전의 소환 대상을 고정하지는 않아요.</p><button class="b" id="focus_run">'+(saved.kind==='resume'?'저장된 판 이어하기':saved.kind==='blocked'?'저장된 판 확인':'새 판 선택')+'</button><button class="b gray" id="focus_card">카드 상세</button><button class="b mint" id="x">닫기</button>');
 bind({x:()=>focusReturn(back,owner),focus_card:()=>focusReturn(()=>cardPanel(k,()=>focusUsePanel(k,back)),owner),focus_run:()=>{if(owner.meta!==M||owner.profile!==PROF){focusReturn(back,owner);return}goalRunGo(saved)}});
}
function focusResultHTML(){const v=focusView();if(v.state==='none')return '';const s=focusSummary(v);return '<div class="goalbox"><b>내 목표</b><div class="goal"><div class="gt">'+s.title+'<small>'+s.detail+'</small></div><button class="b yel sm" id="focus_result">'+s.button+'</button></div></div>'}
function focusResultBind(back){const owner={meta:M,profile:PROF};bind({focus_result:()=>{if(owner.meta!==M||owner.profile!==PROF){focusReturn(back,owner);return}focusGoalPanel(back)}})}

// T008: confirm one existing card upgrade through saveMeta/readPrimary.
// This is a UI command guard, not a replacement for the Q04 account writer/receipt design.
const CARD_LEVEL_TX={pending:null};
function cardLevelOwner(q){try{return !!(q&&q.meta===M&&q.profile===PROF&&q.key===KM()&&q.profileRaw===localStorage.getItem(KP))}catch(e){return false}}
function cardLevelAmounts(meta,k){
 try{
  if(!meta||!Array.isArray(meta.un)||!meta.un.includes(k)||!meta.lv||typeof meta.lv!=='object'||Array.isArray(meta.lv)||!meta.sh||typeof meta.sh!=='object'||Array.isArray(meta.sh))return null;
  const proposal=NyamFocusGoal.choose(meta,focusDefs(),k);
  if(!proposal||proposal.kind!=='accountLevel')return null;
  const v=NyamFocusGoal.view(Object.assign({},meta,{focusGoal:proposal}),focusDefs());
  if(v.state!=='active'||!Number.isSafeInteger(meta.pearl)||meta.pearl<0)return null;
  return{level:v.level,shards:v.shards,pearl:meta.pearl,need:v.needed};
 }catch(e){return null}
}
function cardLevelKey(meta,k){const a=cardLevelAmounts(meta,k);return a?JSON.stringify(a):null}
function cardLevelCapture(k){try{
 const a=cardLevelAmounts(M,k),profileRaw=localStorage.getItem(KP);
 if(!a||(profileRaw===null?PROFS[0]:JSON.parse(profileRaw))!==PROF)return null;
 const need=shardNeed(k),cost=lvCost(k);
 if(!Number.isSafeInteger(need)||need<1||need!==a.need||!Number.isSafeInteger(cost)||cost<0)return null;
 return{meta:M,profile:PROF,key:KM(),profileRaw,id:k,levelMap:M.lv,shardMap:M.sh,...a,cost};
}catch(e){return null}}
function cardLevelSame(q,n){return !!(q&&n&&cardLevelOwner(q)&&q.id===n.id&&q.levelMap===n.levelMap&&q.shardMap===n.shardMap&&q.level===n.level&&q.shards===n.shards&&q.pearl===n.pearl&&q.need===n.need&&q.cost===n.cost)}
function cardLevelDisk(key){try{
 const raw=localStorage.getItem(key),d=readPrimary(key);
 if(d&&d.m&&d.raw===raw)return{ok:true,raw,m:d.m};
 return{ok:false};
}catch(e){return{ok:false}}}
function cardLevelResult(status,t){return Object.assign({status},t?{id:t.id,fromLevel:t.level,toLevel:t.level+1,need:t.need,cost:t.cost,powerBefore:t.powerBefore}:{})}
function cardLevelResolve(){
 const t=CARD_LEVEL_TX.pending;if(!t)return cardLevelResult('none');
 if(!cardLevelOwner(t)||M.lv!==t.levelMap||M.sh!==t.shardMap||cardLevelKey(M,t.id)!==t.want)return cardLevelResult('changed',t);
 const d=cardLevelDisk(t.key);if(!d.ok)return cardLevelResult('pending',t);
 const key=cardLevelKey(d.m,t.id);
 if(key===t.want){CARD_LEVEL_TX.pending=null;return cardLevelResult('committed',t)}
 // Only exact unchanged primary proves that this attempt was not written.
 if(d.raw===t.raw&&key===t.prev){
  if(t.hadLevel)M.lv[t.id]=t.oldLevel;else delete M.lv[t.id];
  if(t.hadShard)M.sh[t.id]=t.oldShard;else delete M.sh[t.id];
  M.pearl=t.pearl;
  CARD_LEVEL_TX.pending=null;return cardLevelResult('notWritten',t);
 }
 return cardLevelResult('pending',t);
}
function cardLevelApply(k,shown){
 if(CARD_LEVEL_TX.pending)return cardLevelResult('pending',CARD_LEVEL_TX.pending);
 if(typeof FOCUS_TX==='object'&&FOCUS_TX.pending)return cardLevelResult('blocked');
 const now=cardLevelCapture(k);if(!cardLevelSame(shown,now))return cardLevelResult('changed');
 if(focusBlocked())return cardLevelResult('blocked');
 if(now.shards<now.need||now.pearl<now.cost)return cardLevelResult('insufficient');
 const d=cardLevelDisk(now.key),before=cardLevelKey(M,k);
 if(!d.ok||cardLevelKey(d.m,k)!==before||d.m.sts!==M.sts)return cardLevelResult('unavailable');
 // Normal same-tab saves may change timestamps without changing this quote. A newer external header may not.
 try{if(SAVE.seen&&hTs(now.key)>SAVE.seen)return cardLevelResult('changed')}catch(e){return cardLevelResult('unavailable')}
 const t={...now,raw:d.raw,prev:before,hadLevel:Object.prototype.hasOwnProperty.call(M.lv,k),oldLevel:M.lv[k],hadShard:Object.prototype.hasOwnProperty.call(M.sh,k),oldShard:M.sh[k]};
 try{t.powerBefore=totalPower()}catch(e){t.powerBefore=null}
 M.sh[k]=now.shards-now.need;M.pearl=now.pearl-now.cost;M.lv[k]=now.level+1;
 t.want=cardLevelKey(M,k);CARD_LEVEL_TX.pending=t;
 try{saveMeta()}catch(e){} // A false/throw can follow a successful primary write; always read back.
 return cardLevelResolve();
}
function cardLevelPending(){return !!CARD_LEVEL_TX.pending}
function cardLevelExtraHTML(){
 if(!CARD_LEVEL_TX.pending)return '';
 return '<p class="sm">강화 기록을 확인 중이에요. 확인이 끝나기 전에는 다시 강화하지 않아요.</p><button class="b gray" id="card_level_check">강화 기록 확인</button>';
}
function cardLevelAfter(result,k,back,owner){
 if(owner&&(owner.meta!==M||owner.profile!==PROF)){cardBack(back,owner);return}
 const s=result.status;
 if(s==='committed'){
  SFX.up();
  if(Number.isFinite(result.powerBefore))setTimeout(()=>{if(!owner||owner.meta===M&&owner.profile===PROF)powToast(result.powerBefore)},0);
 }else{
  const notes={changed:'카드나 프로필 상태가 달라졌어요. 새 내용을 확인해 주세요.',blocked:'지금은 저장할 수 없어요. 저장 상태를 먼저 확인해 주세요.',insufficient:'강화에 필요한 조각이 부족해요.',unavailable:'저장된 카드 상태를 확인할 수 없어요. 저장 상태를 먼저 확인해 주세요.',notWritten:'강화가 저장되지 않았어요. 조각과 레벨은 이전 상태로 유지했어요.',pending:'강화 기록을 확인 중이에요. 기록 확인만 다시 할 수 있어요.',none:'확인할 강화 기록이 없어요.'};
  toast2(notes[s]||notes.pending);
 }
 cardPanel(k,back);
}
