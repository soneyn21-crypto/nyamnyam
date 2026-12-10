let EQ_BUSY=0; // W-02 P1-7: 정리 중 표시는 저장(M) 밖 전역에만
// 통합 성장 작업실 연결(v105e 실험판): Codex 성장 작업실의 계획 규칙(목적별 추천·보호 정리·프리셋·안내 카드)을
// 실제 게임 장비 계산(eqMain·eqSubV·eqSalv·totalPower·powDelta)에 붙임. 별도 재화·강화 메뉴 없음
// - 추천 장착: 목적(공격·보스·범위·지원)별 가중치로 칸마다 고름. 장착만 하고 분해하지 않음
// - 정리: 장착 안 한 장비 중 잠금·보호 등급 이상·칸별 예비 1개를 빼고 분해. 보호 등급 미만만 원클릭, 전설 이상이 섞이면 미리 보기
// - 프리셋 3칸: 장착 ID 저장, 불러올 때 지금 가진 장비인지 다시 확인
// - 안내 카드(stratCard): 추천 이유·손해 보는 점·비용·예상 결과·획득처·목표 진행률 공통 표시
const GROW_UI={purpose:{atk:{n:'공격형',why:'친구 공격력·치명타·공격속도를 먼저 올려요',w:{atk:1,crit:.8,spd:.8,hatk:.5,boss:.4,en:.2,kc:.1}},
 boss:{n:'보스형',why:'보스 피해와 공격력을 먼저 올려요',w:{boss:1.2,atk:.7,crit:.5,hatk:.4,spd:.4,en:.2,kc:0}},
 aoe:{n:'광역형',why:'공격속도와 처치 코인을 먼저 올려요(몬스터가 많은 판)',w:{spd:1,kc:.7,atk:.7,crit:.4,hatk:.3,boss:.2,en:.2}},
 sup:{n:'지원형',why:'기력 충전·캐릭터 공격력을 먼저 올려요(궁극기 자주)',w:{en:1,hatk:.8,spd:.5,atk:.4,crit:.3,boss:.3,kc:.1}}},
 protectG:4, keepSpare:1};
function eqStats(it){if(!it)return{};const d=eqDef(it.s),o={[d.st]:eqMain(it)};if(it.sub)o[it.sub]=(o[it.sub]||0)+eqSubV(it);return o}
const EQ_BASE={};EQS.forEach(e=>{EQ_BASE[e.st]=EQ_BASE[e.st]||e.v}); // 능력치마다 크기가 달라 기본값으로 나눠 비교
function eqPScore(it,P){const w=GROW_UI.purpose[P].w;return Object.entries(eqStats(it)).reduce((a,[k,v])=>a+(w[k]||0)*v/(EQ_BASE[k]||.01),0)}
function eqRecPlan(P){const inv=eqInv(),next={...M.eq},ch=[];EQS.forEach(e=>{const cur=inv.find(i=>i.u===M.eq[e.id]),best=inv.filter(i=>i.s===e.id).sort((a,b)=>eqPScore(b,P)-eqPScore(a,P)||eqScore(b)-eqScore(a))[0];
 if(best&&best!==cur&&eqPScore(best,P)>eqPScore(cur,P)+1e-9){next[e.id]=best.u;const s0=eqStats(cur),s1=eqStats(best),gain=[],loss=[];new Set([...Object.keys(s0),...Object.keys(s1)]).forEach(k=>{const d=(s1[k]||0)-(s0[k]||0);if(d>1e-9)gain.push([k,d]);else if(d<-1e-9)loss.push([k,-d])});ch.push({slot:e.id,from:cur&&cur.u,to:best.u,gain,loss})}});
 const pd=powDelta(()=>{M.eq={...next}});return{P,next,ch,pd}}
function eqCleanPlan(){const inv=eqInv(),worn=new Set(Object.values(M.eq||{})),keep=new Set();
 EQS.forEach(e=>{inv.filter(i=>i.s===e.id&&!worn.has(i.u)).sort((a,b)=>eqScore(b)-eqScore(a)).slice(0,GROW_UI.keepSpare).forEach(i=>keep.add(i.u))});
 const out=inv.filter(i=>!worn.has(i.u)&&!i.lock&&!keep.has(i.u)),safe=out.filter(i=>i.g<GROW_UI.protectG),rare=out.filter(i=>i.g>=GROW_UI.protectG);
 return{safe,rare,gainSafe:safe.reduce((a,i)=>a+eqSalv(i),0),gainRare:rare.reduce((a,i)=>a+eqSalv(i),0),kept:keep.size,locked:inv.filter(i=>i.lock&&!worn.has(i.u)).length}}
function eqCleanRun(list){if(EQ_BUSY)return{n:0,gain:0};EQ_BUSY=1;try{const worn=new Set(Object.values(M.eq||{})),ids=new Set(list.filter(i=>!worn.has(i.u)&&!i.lock).map(i=>i.u));let gain=0,n=0;
 M.inv=eqInv().filter(i=>{if(!ids.has(i.u))return true;gain+=eqSalv(i);n++;return false});M.pearl+=gain;eqDirty();saveMeta();return{n,gain}}finally{EQ_BUSY=0}}
function eqPreSave(k){M.eqPre=M.eqPre||[];M.eqPre[k]={eq:{...M.eq},t:Date.now()};saveMeta()}
function eqPreLoad(k){const p=(M.eqPre||[])[k];if(!p)return{ok:0,miss:0};const inv=eqInv();let ok=0,miss=0;const pw0=totalPower();Object.entries(p.eq).forEach(([s,u])=>{if(inv.some(i=>i.u===u&&i.s===s)){M.eq[s]=u;ok++}else miss++});eqDirty();saveMeta();powToast(pw0);return{ok,miss}}
// 공통 안내 카드
function stratCard(o){const li=(a,c)=>a&&a.length?`<ul class="scl ${c}">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`:'';
 return `<div class="strat"><b>${o.title}</b>${o.why?`<p class="scw">추천 이유: ${o.why}</p>`:''}${li(o.pros,'pro')}${o.cons&&o.cons.length?`<p class="scc">손해 보는 점</p>${li(o.cons,'con')}`:''}
 ${o.cost?`<p class="scm">비용: ${o.cost}</p>`:''}${o.delta?`<p class="scm">예상 결과: ${o.delta}</p>`:''}${o.src?`<p class="scm">얻는 곳: ${o.src}</p>`:''}${o.note?`<p class="scm">${o.note}</p>`:''}${o.prog!=null?`<div class="scp"><i style="width:${Math.round(Math.min(1,o.prog)*100)}%"></i></div>`:''}</div>`}
function eqRecPanel(P){P=P||M.eqPurpose||'atk';M.eqPurpose=P;const R=eqRecPlan(P),inv=eqInv(),nm=u=>{const it=inv.find(i=>i.u===u);return it?`<b style="color:${GC[it.g]}">${eqName(it)}</b>`:'없음'},pc=([k,v])=>ST_NM[k]+' '+(v*100).toFixed(1)+'%';
 const pros=R.ch.map(c=>`${eqDef(c.slot).n}: ${nm(c.from)} → ${nm(c.to)}${c.gain.length?' · '+c.gain.map(pc).map(s=>'+'+s).join(', '):''}`),cons=R.ch.filter(c=>c.loss.length).map(c=>`${eqDef(c.slot).n}: ${c.loss.map(pc).map(s=>'-'+s).join(', ')}`);
 show(`<h2>추천 장착</h2><div class="segs" style="grid-template-columns:repeat(4,1fr)">${Object.entries(GROW_UI.purpose).map(([k,p])=>`<button class="b ${k===P?'yel':'gray'}" id="gp_${k}">${p.n}</button>`).join('')}</div>
 ${R.ch.length?stratCard({title:GROW_UI.purpose[P].n+' 장착 '+R.ch.length+'칸',why:GROW_UI.purpose[P].why,pros,cons,cost:'없음(장착만, 분해하지 않아요)',delta:pdH(R.pd)||'전투력 변화 없음(목적 능력만 바뀜)'}):'<p class="sm gd">이 목적으로는 지금 장비가 가장 좋아요</p>'}
 <div class="segs two"><button class="b yel" id="gapply" ${R.ch.length?'':'disabled'}>이대로 장착</button><button class="b mint" id="gx">돌아가기</button></div>`);
 const m={gx:()=>heroPanel('eq'),gapply:()=>{const pw0=totalPower();M.eq={...R.next};eqDirty();saveMeta();SFX.coin();powToast(pw0);heroPanel('eq')}};Object.keys(GROW_UI.purpose).forEach(k=>m['gp_'+k]=()=>eqRecPanel(k));bind(m)}
function eqCleanPanel(){const C=eqCleanPlan();const go=list=>{const r=eqCleanRun(list);SFX.win();toast2&&toast2(r.n?'장비 '+r.n+'개 정리 · 진주 +'+fmt(r.gain):'정리할 장비가 없어요');heroPanel('eq')};
 if(!C.rare.length){if(!C.safe.length){go([]);return} /* W-06: 희귀 장비가 없어도 바로 분해하지 않고 미리 보기·확인 */
  show(`<h2>장비 정리 · 미리 보기</h2>${stratCard({title:'정리할 장비',why:'장착하지 않은 장비를 진주로 바꿔요',pros:[`${GN[GROW_UI.protectG-1]} 이하 ${C.safe.length}개 → 진주 +${fmt(C.gainSafe)}`],cons:[],note:`항상 남김: 장착 중 · 잠금 ${C.locked}개 · 칸별 예비 ${C.kept}개 · ${GN[GROW_UI.protectG]} 이상 보호`})}
 <button class="b yel" id="gcs">${C.safe.length}개 정리</button><button class="b mint" id="gx">취소</button>`);bind({gcs:()=>go(C.safe),gx:()=>heroPanel('eq')});return}
 show(`<h2>장비 정리 · 미리 보기</h2>${stratCard({title:'정리할 장비',why:'장착하지 않은 장비를 진주로 바꿔요',pros:[`${GN[GROW_UI.protectG-1]} 이하 ${C.safe.length}개 → 진주 +${fmt(C.gainSafe)}`],cons:[`${GN[GROW_UI.protectG]} 이상 ${C.rare.length}개(진주 +${fmt(C.gainRare)})는 다시 얻기 어려워요: ${C.rare.slice(0,6).map(i=>`<b style="color:${GC[i.g]}">${eqName(i)}</b>`).join(', ')}${C.rare.length>6?' 외':''}`],note:`항상 남김: 장착 중 · 잠금 ${C.locked}개 · 칸별 예비 ${C.kept}개`})}
 <div class="segs two"><button class="b yel" id="gcs">${GN[GROW_UI.protectG-1]} 이하만</button><button class="b sky" id="gca">전부 정리</button></div><button class="b mint" id="gx">취소</button>`);
 bind({gcs:()=>go(C.safe),gca:()=>go(C.safe.concat(C.rare)),gx:()=>heroPanel('eq')})}

// 장비 목표 강화(v105f): 지금 진주로 가능한 단계까지 한 번에. 비용·능력 변화 미리 보기, 중간 실패 없음(단계마다 비용 확인 후 진행)
function eqUpPlan(it){if(!it)return{n:0,cost:0};let lv=it.lv,cost=0,n=0;const mx=eqMaxLv(it),cp={...it};while(lv<mx){cp.lv=lv;const c=eqCost(cp);if(M.pearl<cost+c)break;cost+=c;lv++;n++}cp.lv=lv;return{n,cost,to:lv,max:mx,s0:eqStats(it),s1:eqStats(cp)}}
function eqUpRun(it){if(!it||EQ_BUSY)return 0;EQ_BUSY=1;try{const P=eqUpPlan(it);if(!P.n)return 0;const pw0=totalPower();let n=0;while(n<P.n){const c=eqCost(it);if(M.pearl<c||it.lv>=eqMaxLv(it))break;M.pearl-=c;it.lv++;n++}eqDirty();saveMeta();SFX.up&&SFX.up();powToast(pw0);return n}finally{EQ_BUSY=0}}
