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
function nextGoals(){const L=[],tn=M.tk.n||0,tg=M.tk.g||0,unOwn=UD?UD.filter(u=>u.g<5&&!M.un.includes(u.id)).length:0;
 if(tn>0)L.push({id:'gacha',ts:`뽑기권 ${tn}장`,t:`뽑기권 ${tn}장으로 친구 모으기`,s:unOwn?`아직 못 만난 친구 ${unOwn}명 · 겹치면 강화 조각`:'겹친 친구는 강화 조각이 돼요',b:'뽑기',go:()=>{hide();gachaPanel()}});
 {const g=goalPowGain();if(g.n)L.push({id:'lv',ts:`강화 ${g.n}번 가능`,t:`카드 ${g.n}번 강화 가능 · 전투력 +${fmt(g.gain)}`,s:'모은 조각으로 한 번에 강화해요',b:'한 번에 강화',go:()=>{hide();lvAll(()=>home())}})}
 if(tg>0)L.push({id:'gachag',ts:`고급 뽑기 ${tg}장`,t:`고급 뽑기권 ${tg}장 · 영웅 이상만 나와요`,s:`신수 등급 이상 1장 확정까지 ${Math.max(0,GPITY-(M.gpity||0))}회(어떤 신수인지는 무작위)`,b:'고급 뽑기',go:()=>{hide();gachaPanel()}});
 {const gem=M.gem||0,k=Math.floor(gem/12);if(k>0&&!M.un.some(x=>U[x]&&U[x].g>=5&&U[x].g<HID))L.push({id:'gem',ts:`보석으로 고급 뽑기 ${k}장`,t:`보석 ${gem}개로 고급 뽑기권 ${k}장`,s:`상점에서 교환 · 신수 등급 이상 1장 확정까지 ${Math.max(0,GPITY-(M.gpity||0))}회`,b:'상점',go:()=>{hide();shopPanel()}})}
 const mp=mythPlan();
 if(mp.ready)L.push({id:'myth',ts:'신수 조합 준비 완료',t:`신수 ${U[mp.ready.r.k].n} 조합 준비 완료`,s:'판에서 재료 친구가 모이면 아래 조합 버튼으로 불러요',b:'자세히',go:()=>{hide();cardPanel(mp.ready.r.k,home)}});
 try{const d=charDots();if(d.st)L.push({id:'hero',ts:'캐릭터 강화',t:`진주 ${fmt(M.pearl)}로 캐릭터 강화`,s:'캐릭터 능력치는 모든 판에 계속 적용돼요',b:'캐릭터',go:()=>{hide();heroPanel('st')}});
  if(d.eq)L.push({id:'eq',ts:'장비 바꾸기',t:'더 좋은 장비로 바꿀 수 있어요',s:'추천 장착: 바뀌는 능력치를 보고 고를 수 있어요',b:'추천 보기',go:()=>{hide();typeof eqRecPanel==='function'?eqRecPanel():heroPanel('eq')}});
  {const n=eqInv().length;if(n>=60&&typeof eqCleanPanel==='function'){const C=eqCleanPlan();if(C.safe.length>=10)L.push({id:'eqclean',ts:'장비 정리',t:`장비 가방 ${n}/80 · 정리하면 진주 +${fmt(C.gainSafe)}`,s:'장착·잠금·희귀 장비는 남기고, 미리 보기 뒤 정리',b:'정리 보기',go:()=>{hide();eqCleanPanel()}})}}}catch(e){}
 if(!mp.ready&&mp.near){const r=mp.near.r,u=U[r.k];
  if(!mp.near.mine)L.push({id:'mythcard',ts:`신수 등급 1장 보장까지 ${Math.max(0,GPITY-(M.gpity||0))}회`,t:`신수 ${u.n} 카드 · 고급 뽑기에서 무작위`,s:`고급 뽑기 신수 등급 ${gOdds('g',u.g)}% 중 무작위(이 신수 확정 아님) · 등급 확정까지 ${Math.max(0,GPITY-(M.gpity||0))}회 · 재료 ${mp.near.have}/${r.need.length}`,b:'얻는 법',go:()=>{hide();cardPanel(r.k,home)}});
  else L.push({id:'mythmat',ts:`신수 재료 ${mp.near.have}/${r.need.length}`,t:`신수 ${u.n}까지 재료 ${mp.near.have}/${r.need.length}`,s:'필요: '+mp.near.miss.map(n=>U[n].n+'('+GN[U[n].g]+')').join(', '),b:'얻는 법',go:()=>{hide();cardPanel(r.k,home)}})}
 {const best=M.best||0;if(best<1000){const nb=(Math.floor(best/10)+1)*10,mapEnd=(Math.floor(best/100)+1)*100;
  L.push({id:'next',ts:`${nb}라운드 보스`,t:nb%100===0?`${MAPS[mapOf(nb)].n} 정복 도전 · ${nb}라운드 대왕`:`다음 도전 · ${nb}라운드 보스`,s:`최고 기록 ${best}라운드${nb%100?` · 맵 정복(${mapEnd}라운드)까지 ${mapEnd-best}`:''}`,b:'출발',go:()=>{hide();home();startPanel()}})}}
 return L}
// 결과 화면: 지금 할 일 하나 + 다음 도전 하나. 홈: 가장 앞 한 줄
function goalCardHTML(n){const L=nextGoals();if(!L.length)return'';const pick=[L[0]];const nx=L.find(g=>g.id==='next');if(n>1&&nx&&nx!==L[0])pick.push(nx);else if(n>1&&L[1])pick.push(L[1]);
 GOALS_SHOWN=pick;return`<div class="goalbox"><b>다음 목표</b>${pick.map((g,i)=>`<div class="goal"><div class="gt">${g.t}<small>${g.s}</small></div><button class="b ${i?'gray':'yel'} sm" id="goal_${i}">${g.b}</button></div>`).join('')}</div>`}
let GOALS_SHOWN=[];
function goalBind(m){GOALS_SHOWN.forEach((g,i)=>m['goal_'+i]=g.go);return m}
function homeGoalHTML(){if((M.runs||0)<1)return'';const L=nextGoals();if(!L.length)return'';const g=L[0];HOME_GOAL=g;return`<button class="homegoal" id="h_goal"><span>다음</span><b>${(typeof isApp==='function'&&!isApp())?(g.ts||g.t):g.t}</b><i>›</i></button>`} // 앱 설치 버튼이 함께 있으면 짧은 문구
let HOME_GOAL=null;

// ---------- 판 안 한 번 안내 (W-06) ----------
// game.js(전투·성능 작업 중)를 고치지 않고 1초마다 상태만 읽어 알림만 띄움. 판정·보상·저장 값은 바꾸지 않음(2배속 해금 기록만 기존 grantEnt로)
// - 첫 보스(10라운드) 처치: 2배속 무료 해금(이미 열렸으면 아무것도 안 함)
// - 25라운드 중간 정산 가능: 프로필당 한 번
// - 신수 조합 가능: 판마다 신수별 한 번(자동 뽑기 중에는 기존 자동 멈춤 안내가 있으므로 생략)
setInterval(()=>{try{if(typeof state==='undefined'||state!=='play'||!G||paused||G.mode==='tower'||G.bench)return;
 if(G.st&&G.st.bosses>=1&&SPEED_CFG.enforce&&!spdOK(2)&&!G.daily){grantEnt(['x2'],'boss:'+G.r);milestone('2배속 열림! 오른쪽 위 배속 버튼')}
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
