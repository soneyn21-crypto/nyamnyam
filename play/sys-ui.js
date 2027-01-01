/* 냠냠 시스템 화면 (2026-12-15): 로비 "모험" 타일 → 모험 수첩(월드 40·편성·뽑기·도감·상점·미션·패스·이벤트·랭킹·우편·공지).
   카드 틀은 gem23/N~UR.webp 그림을 쓰고 UR 은 홀로 빛 연출을 더한다.
   그림 없는 유닛(4총사 등)은 카드로 그리지 않는다. 문구는 짧게 한 줄. */
(()=>{
 'use strict';
 const S=window.nyamSys;if(!S||window.nyamSysUI)return;
 const $=id=>document.getElementById(id);
 // 맵마다 정해진 추천 공격 방식. 이 방식의 요리몬이 덱에 있으면 보스 피해가 오른다(sys-core counterPlan). 실제로 없는 방해 규칙은 적지 않는다
 const gim=a=>S.counterNames(a).join(' · ');
 const h=(tag,cls,html)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n};
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const fmt=n=>Number(n||0).toLocaleString('ko-KR');
 const D=S.D;
 function guard(b){
  const run=b.onclick;
  b.onclick=async e=>{
   if(b.disabled)return;
   b.disabled=true;
   try{await S.exclusive(()=>{if(b.isConnected)return run.call(b,e)})}
   catch{toast('기록을 확인할 수 없어요. 다시 열어 주세요.',true)}
   finally{if(b.isConnected)b.disabled=false}
  };
 }
 document.addEventListener('nyamSaveIssue',e=>{
  document.getElementById('saveWarning31')?.remove();
  const a=h('div');a.id='saveWarning31';a.setAttribute('role','alert');a.textContent=e.detail;
  a.style.cssText='position:fixed;z-index:2147483647;top:6%;left:50%;transform:translateX(-50%);width:max-content;max-width:85vw;padding:12px 18px;background:#692121;color:white;border:2px solid #ffbd60;border-radius:12px;font:16px/1.4 Kitchen,sans-serif;pointer-events:none';
  topHost().append(a);setTimeout(()=>a.remove(),5500);
 });
 const STAR_TIER=s=>s<=3?'low':s<=5?'mid':s<=7?'high':'top';
 const RANGE_ICON={circle:'◎',line:'┃',fan:'◤',cross:'✚',global:'✺'};
 const topHost=()=>[...document.querySelectorAll('dialog[open]')].pop()||document.body;
 const toast=(t,immediate=false)=>{const d=h('div','stdToast sysToast');if(immediate===true)d.dataset.immediate='yes';d.setAttribute('role','status');d.textContent=t;topHost().append(d);setTimeout(()=>d.remove(),2400)};
 const sfx=k=>{try{window.combatAudio?.play?.(k)}catch{}};

 const WNAME=["풍요의 왕국", "덩굴의 기록관", "태초의 뿌리", "황금 왕국의 변경", "폭풍의 항로", "신들의 대장간", "금단의 봉인지", "망자의 교역로", "영원한 겨울", "신들의 왕좌", "소금 사막 염전", "산호 해저 시장", "심연 소금고래의 둥지", "버섯 안개 숲", "초콜릿 폭포 협곡", "치즈 동굴 광산", "벚꽃 떡집 마을", "대나무 만두 계곡", "꿀벌 벌집 언덕", "사탕 구름 하늘섬", "열대 과일 정글 섬", "증기 기관 주방 공장", "달빛 야시장 골목", "차밭 안개 산맥", "젤리 수정 동굴", "해적선 갑판 부엌", "유령 제과점 저택", "온천 달걀 마을", "태엽 디저트 공방", "거대 수박 밭", "포도원 고성", "피자 화덕 광장", "라면 국물 계곡", "마카롱 무지개 정원", "거목 다락 부엌", "별사탕 운석 분화구", "향신료 신전 유적", "구름 위 하늘 정원", "심해 얼음 수정궁", "균열의 혼돈 주방"];window.nyamWorldNames=WNAME;
 // ── 카드 한 장 ─────────────────────────────────────────
 function eventImage(id){
  return '<img class="fourPortrait" src="'+S.eventPortrait(id)+'" alt="'+esc(S.byId[id].name)+'">';
 }
 function artHTML(id,rar){
  if(S.eventPortrait(id))return eventImage(id);
  const u=S.byId[id];if(!u)return '';
  return art53.draw(id,u.star)||art53.pending(id);

 }
 // rar 이 null 이면 아직 없는 카드: 등급은 뽑을 때 정해지므로 배지를 달지 않는다(미보유가 전부 N 으로 보이던 것)
 function card(id,rar='N',opt={}){
  const unknown=rar===null;if(unknown)rar='N';
  const u=S.byId[id];const art=artHTML(id,rar);
  if(!u||!art)return null;                      // 그림 없으면 그리지 않음
  const c=h('div','sysCard');c.dataset.rar=unknown?'none':rar;c.dataset.tier=STAR_TIER(u.star);c.dataset.id=id;
  const f=h('img','sysFrame');f.alt='';f.loading='lazy';f.decoding='async';f.src='gem23/'+(unknown&&opt.frame||rar)+'.webp';c.dataset.gem=unknown&&opt.frame||rar;
  const a=h('div','sysArt',art);
  const name=h('b','sysName');name.textContent=S.eventPortrait(id)?u.name.split(' ').pop():u.name;name.style.setProperty('--len',Math.max(4,[...name.textContent].length));
  const stars=h('i','sysStars');stars.textContent=S.eventPortrait(id)?'★8':'★'.repeat(u.star);stars.setAttribute('aria-label','별 '+u.star);
  const tag=h('small','sysRar');tag.textContent=rar;if(unknown&&!opt.frame)c.dataset.unknown='1';
  c.append(f,a,name,stars);if(!unknown)c.append(tag);
  if(rar==='UR')c.append(h('span','sysHolo'));
  if(opt.fresh)c.append(h('u','sysNew','NEW'));
  if(opt.dim)c.classList.add('dim');
  return c;
 }

 // ── 수첩(허브) ──────────────────────────────────────────
 const TABS=[['camp','모험',null],['form','편성','form'],['gacha','뽑기','gacha'],['codex','도감','codex'],['shop','상점','shop'],['missions','미션','missions'],['pass','패스','pass'],['event','이벤트','event'],['rank','랭킹','rank'],['mail','우편',null],['notice','소식',null]];
 const hub=h('dialog','sysHub');hub.id='sysHub';hub.setAttribute('aria-label','모험 수첩');
 hub.innerHTML='<header class="sysHead"><button type="button" class="sysX" aria-label="닫기">✕</button><b class="sysTitle">모험 수첩</b><span class="sysChip sysPow"></span><span class="sysChip sysTix"></span><button type="button" class="sysTutAgain">튜토리얼 다시 보기</button></header><nav class="sysTabs" role="tablist"></nav><section class="sysBody"></section>';
 document.body.append(hub);
 const nav=hub.querySelector('.sysTabs'),body=hub.querySelector('.sysBody');
 let tab='camp',campView={d:null,w:null};
 // 로비 아래와 왼쪽 단추가 같은 곳을 이미 연다. 수첩에는 수첩에만 있는 것만 둔다(대표 12-29 "로비 5탭과 중복 덜어내기")
 const HOME={shop:'gacha',mail:'notice',missions:null,pass:null};
 for(const [id,label,feat] of TABS){
  if(id in HOME)continue;
  const b=h('button','sysTab');b.type='button';b.dataset.tab=id;b.setAttribute('role','tab');b.innerHTML='<span>'+label+'</span>';
  b.onclick=()=>{if(feat&&!S.unlocked(feat)){toast(S.lockText(feat),true);return}open(id)};
  nav.append(b);
 }
 hub.querySelector('.sysX').onclick=()=>hub.close();
 hub.addEventListener('click',e=>{if(e.target===hub)hub.close()});
 hub.querySelector('.sysTutAgain').onclick=()=>{hub.close();S.state.tut.hints={};S.save();window.nyamSysTut?.replay()};
 hub.addEventListener('close',()=>{paintTile();window.nyamSysTut?.onHubClose?.()});
 function paintHead(){
  hub.querySelector('.sysPow').innerHTML='전투력 <b>'+S.formatPower(S.power())+'</b>';
  hub.querySelector('.sysTix').innerHTML='<img src="art/ui/icon-ticket.webp" alt="" loading="lazy"> <b>'+fmt(S.state.tickets)+'장</b>';
  hub.querySelector('.sysTutAgain').hidden=S.cleared(1,10,0)||S.state.legacy&&false;
  const bd=S.badges();
  for(const b of nav.children){const id=b.dataset.tab,feat=TABS.find(t=>t[0]===id)[2];const here=(HOME[tab]||tab)===id;b.classList.toggle('on',here);b.setAttribute('aria-selected',String(here));
   b.classList.toggle('locked',!!feat&&!S.unlocked(feat));b.title=feat&&!S.unlocked(feat)?S.lockText(feat):'';
   b.classList.toggle('dot',!!bd[id]||Object.keys(HOME).some(k=>HOME[k]===id&&bd[k]))}
 }
 // 미션과 패스는 로비와 같은 창을 연다
 const shared={missions:()=>window.stdDaily?.openMissions(),pass:()=>window.openPass?.()};
 function open(id=tab){
  // 미션과 패스 창 위에 다른 창을 겹치지 않는다. 앞 화면이 뒤에 비쳐 남는다
  if(!hub.open||id!==tab)for(const d of document.querySelectorAll('dialog.stdDaily[open],dialog.trail60[open]'))d.close();
  if(shared[id]){if(hub.open)hub.close();shared[id]();return}
  tab=id;hub.dataset.section=id;paintHead();body.replaceChildren();body.scrollTop=0;
  ({camp:viewCamp,form:viewForm,gacha:viewGacha,codex:viewCodex,shop:viewShop,event:viewEvent,rank:viewRank,mail:viewMail,notice:viewNotice}[id]||viewCamp)();
  if(!hub.open)hub.showModal();
  window.nyamSysTut?.onTab?.(id);paintTile();
 }

 // ── 모험: 월드 40 × 10단계, 노말·하드·헬 ─────────────────
 function viewCamp(){
  const sel=S.selected();
  const d=campView.d??sel.d,dName=['보통','어려움','지옥'];
  const top=h('div','sysSeg');
  for(let i=0;i<3;i++){const b=h('button','',dName[i]);b.type='button';b.classList.toggle('on',i===d);
   if(!S.diffOpen(i)){b.classList.add('locked');b.title=i===1?'보통 40월드 클리어 시 열림':'어려움 40월드 클리어 시 열림'}
   b.onclick=()=>{if(!S.diffOpen(i)){toast(b.title);return}campView={d:i,w:null};open('camp')};top.append(b)}
  body.append(top);
  if(d===0&&S.unlocked('hardPreview')&&!S.diffOpen(1))body.append(h('p','sysHint','어려움 예고 · 체력 ×4 · 더 좋은 보상'));
  const f=S.frontier(d),w=campView.w??(sel.d===d?sel.w:f.w);
  const worlds=h('div','sysWorlds');
  for(let i=1;i<=D.worlds;i++){
   const b=h('button','sysWorld');b.type='button';
   const thumb=new Image();thumb.alt='';thumb.loading='lazy';thumb.src=S.stageInfo(i,1,d).map.mapFile;
   b.append(thumb,h('b','',String(i).padStart(2,'0')));b.title=WNAME[i-1];
   const open_=S.diffOpen(d)&&S.idx(i,1)<=S.state.camp.prog[d]+1;
   b.disabled=!open_;b.classList.toggle('on',i===w);b.classList.toggle('done',S.cleared(i,10,d));
   b.setAttribute('aria-label',i+'월드');b.onclick=()=>{campView={d,w:i};open('camp')};worlds.append(b);
  }
  body.append(worlds);
  requestAnimationFrame(()=>{
   const selected=worlds.querySelector('.on');
   if(selected&&worlds.isConnected)worlds.scrollLeft=selected.offsetLeft-(worlds.clientWidth-selected.offsetWidth)/2;
  });
  const info1=S.stageInfo(w,1,d);
  const head=h('div','sysWorldHead');
  head.innerHTML='<b>'+dName[d]+' '+w+'월드 · '+esc(WNAME[w-1]||'')+'</b><small>보스에게 강한 공격 · '+esc(gim(info1.gimmicks))+'</small><small>별 '+S.worldStars(w,d)+'/30</small>';
  const preview=h('img','sysMapPreview');preview.src=info1.map.mapFile;preview.alt=WNAME[w-1];
  head.prepend(preview);
  body.append(head);
  const list=h('div','sysStages');const pow=S.power();
  for(let l=1;l<=D.levels;l++){
   const info=S.stageInfo(w,l,d),can=S.canPlay(w,l,d);
   const b=h('button','sysStage');b.type='button';b.disabled=!can;b.dataset.stage=info.key;
   const st=S.state.camp.stars[info.key]||0;
   b.innerHTML='<b>'+w+'-'+l+'</b>'+(info.boss?'<em>'+info.boss+'</em>':'')+'<span class="sysRec'+(pow>=info.rec?' ok':'')+'">권장 '+S.formatPower(info.rec)+'</span><i class="sysStar3">'+'★'.repeat(st)+'☆'.repeat(3-st)+'</i>';
   b.onclick=()=>stageSheet(info);list.append(b);
  }
  body.append(list);
 }
 // Keep one undo only while this exact recommendation is still selected.
 function stageSheet(info,undo=null){
  body.scrollTop=0;
  body.replaceChildren();
  const pow=S.power(),ok=pow>=info.rec;
  const box=h('div','sysStageSheet');
  box.innerHTML='<h3>'+['보통','어려움','지옥'][info.d]+' '+info.name+(info.boss?' · '+info.boss:'')+'</h3>'
   +'<p class="sysBig">권장 전투력 <b>'+S.formatPower(info.rec)+'</b> · 내 전투력 <b class="'+(ok?'ok':'low')+'">'+S.formatPower(pow)+'</b></p>'
   +'<p>보스에게 강한 공격 · '+esc(gim(info.gimmicks))+(info.d?' · 적 속도 +'+Math.round((info.speed-1)*100)+'%':'')+(info.phases>1?' · 보스 '+info.phases+'단계':'')+'</p>'
   +'<ol class="sysGoals">'+S.starGoals(info).map(g=>'<li>'+esc(g.text)+'</li>').join('')+'</ol>'
   +'<p class="sysReward">첫 클리어 · 골드 '+fmt(info.reward.gold)+(info.reward.tickets?' · 뽑기권 '+info.reward.tickets:'')+(info.reward.frags?' · 신수 조각 '+info.reward.frags:'')+(info.reward.srUp?' · 다음 1장 SR 확률 2배':'')+'</p>';
  if(info.l===10){
   const r=window.chronicle?.at(info.w);
   if(r){
    const skills=['공격 속도 감소','공격 감소','갑옷 강화','잠시 무적'];
    const preview=h('div','worldBossPreview');
    const portrait=new Image();portrait.src=window.chronicle.portrait(info.w);portrait.alt='';
    preview.append(portrait,h('b','',esc(r[0])),h('span','',skills[r[5]]+' → '+r[7]+'% '+skills[r[6]]));
    box.querySelector('h3').after(preview);
   }
  }
  const row=h('div','sysRow');
  const back=h('button','sysBtn','뒤로');back.type='button';back.onclick=()=>open('camp');
  const rec=h('button','sysBtn','덱 추천');rec.type='button';rec.dataset.sys='recommend';
  const combo=S.synergy();
  const guide=h('div','sysMatchPlan');
  const preview=h('img','sysMapPreview');preview.src=info.map.mapFile;preview.alt='';
  const plan=S.counterPlan(info);
  const strategy=plan.total&&plan.hits===plan.total?'약점 공략 · 보스 피해 +'+plan.bonus+'%':
   plan.total?S.strategyTip(info)+' 편성 시 보스 피해 +4%':'추천 · '+S.strategyTip(info);
  guide.append(preview,h('strong','',esc(WNAME[info.w-1])),h('span','',esc(strategy)));
  if(S.unlocked('hero'))guide.append(h('small','',combo.secret?'비밀 만찬 · 보스 피해 +8%':'조합 · '+esc(combo.hint)));
  box.prepend(guide);
  if(undo)rec.textContent='추천 취소';
  rec.onclick=()=>{
   if(!S.unlocked('form')){toast(S.lockText('form'),true);return}
   const form=S.state.form;
   if(undo){
    if(undo.after!==JSON.stringify(form)){stageSheet(info);return}
    form.slots=undo.slots;form.hero=undo.hero;form.focus=undo.focus;if(!S.save())return;toast('기존 편성 복원');stageSheet(info);
   }else{
    const last={slots:form.slots.slice(),hero:form.hero,focus:form.focus};
    if(S.recommend(info.w,info.d).failed)return;last.after=JSON.stringify(form);
    toast('추천 편성 · 전투력 '+S.formatPower(S.power()));stageSheet(info,last);
   }
   hub.querySelector('.sysPow').innerHTML='전투력 <b>'+S.formatPower(S.power())+'</b>';
  };
  const go=h('button','sysBtn primary','출전');go.type='button';go.dataset.sys='go';
  go.onclick=()=>{S.select(info.w,info.l,info.d);hub.close();window.nyamSysBattle?.start(info)};
  row.append(back,rec);
  // 소탕: 별 3개로 깬 스테이지만. 무료분을 먼저 쓰고, 다 쓰면 소탕권 상품으로 이어진다.
  if(S.canSweep(info)){
   const i=S.sweepInfo(),sweepBtn=h('button','sysBtn','소탕 · '+(i.free?'무료 '+i.free:i.n?i.n+'장':'충전'));sweepBtn.type='button';sweepBtn.dataset.sys='sweep';
   sweepBtn.onclick=()=>{
    const r=S.sweep(info);
    if(r.empty){if(window.nyamOffers?.sheet('sweep10'))addEventListener('nyam-bought',()=>{if(hub.open)stageSheet(info)},{once:true});else toast('소탕은 내일 다시 할 수 있어요',true);return}
    if(r.why){toast(r.why,true);return}
    window.rewardShow?.({parts:['골드 '+fmt(r.reward.gold),'손맛 +1'],tier:1,count:2,target:'소탕 +',type:'once'})||toast('소탕 완료 · 골드 '+fmt(r.reward.gold));
    stageSheet(info);
   };guard(sweepBtn);row.append(sweepBtn);
  }
  row.append(go);box.append(row);body.append(box);
 }

 // ── 편성: 10칸 3/3/3/1 · 코스트 · 영웅 · 덱 추천 · 사거리 커버율 ───
 let pickSlot=0;
 let previousPower;
 function viewForm(){
  const st=S.state,sel=S.selected(),info=S.stageInfo(sel.w,sel.l,sel.d);
  // 기존 계정의 큰 단추는 월드 맵 전투를 연다. 그때는 모험 수첩의 단계가 아니라 지금 고른 전투를 적는다.
  const route=st.legacy?document.querySelector('#playMenu .lobStageNo')?.textContent.replace(/^.*›\s*/,'').trim():null;
  const top=h('div','sysFormTop');
  top.innerHTML='<div class="sysBigPow">전투력 <b>'+S.formatPower(S.power())+'</b><small>'+(route?'기본 전투 '+route:'모험 '+info.name+' · 권장 '+S.formatPower(info.rec))+'</small></div><div class="sysCost">코스트 <b>'+S.formCost()+'</b>/'+D.costCap+'</div>';
  const rec=h('button','sysBtn primary','덱 추천');rec.type='button';rec.dataset.sys='recommend';
  rec.onclick=()=>{
   const plans=S.deckPlans(sel.w,sel.d)
   if(!plans.length)return toast('먼저 요리몬 카드를 획득하세요')
   const sheet=h('dialog','sysHub deckPicker plans41')
   const head=h('header','', '<b>추천 덱 선택</b><button type="button" aria-label="닫기"></button>')
   head.lastChild.onclick=()=>sheet.close()
   sheet.onclose=()=>sheet.remove()
   sheet.setAttribute('aria-label','추천 덱 선택')
   sheet.append(head,h('p','',esc(info.w+'월드 · '+gim(plans[0].gimmicks)+' 추천')))
   const list=h('div','choices41')
   for(const plan of plans){
    const ids=plan.slots.filter(Boolean).sort((a,b)=>S.unitPower(b)-S.unitPower(a))
    const tone=variety60.color(plan.slots),title={counter:'보스 공략',crowd:'광역·연쇄',pierce:'단발·관통',fresh:'새 얼굴'}[plan.style]||tone.name+' 덱'
    const diff=plan.power-S.power(),lead=ids.find(id=>S.artOk(id)&&plans.every(p=>p===plan||!p.slots.includes(id)))||ids.find(id=>!st.form.slots.includes(id)&&S.artOk(id))||ids.find(id=>S.artOk(id))
    const change=diff?(diff>0?'+':'')+S.formatPower(diff):'동일'
    const focus=st.form.focus&&!ids.includes(st.form.focus)?'대표 요리 해제':ids.length+'명 · 코스트 '+S.formCost(plan.slots)+'/'+D.costCap
    const b=h('button','plan41')
    b.type='button';b.dataset.plan=plan.style
    b.append(h('b','',title),h('div','face41',lead?art53.draw(lead,6,true):'<img src="art/ui/icon-swords.webp" alt="">'),
      h('strong','',S.formatPower(plan.power)+' ('+change+')'),h('span','',plan.style==='counter'?'보스 피해 +'+plan.bonus+'%':plan.style.startsWith('color')?tone.name+' 공격 +'+Math.round(tone.pct*100)+'%':plan.style==='fresh'?'안 쓴 요리몬 '+plan.specialists:title+' '+plan.specialists+'명'),
      h('small',focus==='대표 요리 해제'?'warn41':'',focus),h('span','apply41','이 덱 적용'))
    b.onclick=()=>{
     const r=S.recommend(sel.w,sel.d,plan.style,plan)
     if(r.failed){sheet.close();return toast('편성을 다시 확인해 주세요')}
     sheet.close();open('form');deckStatus(title+' 적용 · 보스 피해 +'+plan.bonus+'%')
    }
    list.append(b)
   }
   sheet.append(list);body.append(sheet);sheet.showModal()
  };
  top.append(rec);body.append(top);
  // The main button on existing accounts launches a separate journey.
  const note=h('div','deckNote30');
  note.append(h('img'),h('b','',route?'덱 추천':'소환 방법'),
    h('span','',route?'모험 수첩 '+info.name+' 기준':'주력 공격 +10% · 나머지는 손님으로 등장'));
  note.firstChild.src='art/ui/icon-swords.webp';note.firstChild.alt='';
  body.append(note);
  // 판의 색깔 + 오늘의 요리몬
  const tint=variety60.color(),band=h('div','tintBand60');band.dataset.el=tint.pct?tint.el:'';
  band.append(h('b','',tint.pct?tint.name+' 덱':'판의 색깔'),
   h('span','',tint.pct?'모든 '+tint.name+' 요리몬 공격 +'+Math.round(tint.pct*100)+'%':'같은 속성 3마리부터 전원 강화'),
   h('i','',tint.el?tint.name+' '+tint.count+(tint.next?' / '+tint.next:''):''));
  const day=variety60.today();
  if(day.length){const t=h('div','today60');t.append(h('b','','오늘 +20%'));for(const id of day){const c=h('span','todayFace60',art53.draw(id,6,true));c.title=S.byId[id].name;c.setAttribute('aria-label',S.byId[id].name);t.append(c)}band.append(t)}
  body.append(band);
  const decks=h('div','deckLibrary');
  const deckStatus=text=>{
   const status=body.querySelector('.deckStatus');
   status.textContent=text;body.querySelector('.deckNote30').after(status);
  };
  for(let i=0;i<3;i++){
   const snap=st.decks[i],group=h('div','deckSlot');
   const load=h('button','deckLoad','덱 '+(i+1)+' · '+(snap?(S.heroes().find(h=>h.id===snap.hero)?.name||'영웅 없음'):'비어 있음'));
   load.disabled=!snap;load.type='button';
   load.onclick=()=>{if(!S.useDeck(i))return toast('덱 구성을 확인해 주세요');open('form');deckStatus('덱 '+(i+1)+' 적용')};
   const save=h('button','deckSave','저장');save.type='button';
   save.onclick=async()=>{
    if(snap&&!await window.batchConfirm('덱 '+(i+1)+' 교체','현재 편성으로 덮어쓸까요?',['영웅과 요리몬 편성을 함께 저장해요'],'','저장'))return;
    if(!S.useDeck(i,true))return toast('편성과 저장 공간을 확인해 주세요');
    open('form');deckStatus('덱 '+(i+1)+' 저장 완료 · 번호를 눌러 불러오기');
   };
   group.append(load,save);decks.append(group);
  }
  body.append(decks,h('p','sysHint deckStatus','저장한 덱을 누르면 영웅과 편성이 함께 바뀌어요'));

  const current=S.power(),gain=current-previousPower;
  previousPower=current;
  if(gain>0){
   const value=top.querySelector('.sysBigPow b');
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)value.animate([{color:'#ffda60',textShadow:'0 0 8px #e87800'},{color:getComputedStyle(value).color}],{duration:850});
   deckStatus('전투력 +'+S.formatPower(gain)+' · 덱 저장으로 편성을 남기세요');
  }
  // 영웅(필수)
  const heroes=h('div','sysHeroes');
  if(window.chefDeck&&st.form.hero!==chefDeck.current){st.form.hero=chefDeck.current;S.save()}
  const heroOk=S.unlocked('hero');
  for(const hr of S.heroes()){const b=h('button','sysHeroChip','<b>'+esc(hr.name)+'</b><small>'+esc(window.chefDeck&&!chefDeck.has(hr.id)?'무료 영입':D.elementKo[hr.element]||'')+'</small>');b.type='button';
   const portrait=new Image();portrait.src='art/portraits/'+hr.id+'.webp';portrait.alt='';b.prepend(portrait);
   b.classList.toggle('on',st.form.hero===hr.id);b.disabled=!heroOk&&st.form.hero!==hr.id;b.onclick=()=>{S.setHero(hr.id);open('form')};heroes.append(b)}
  if(heroOk){
   const c=S.synergy();
   body.append(h('p','sysHint',(c.bonus?c.label+' · 전투력 +'+c.bonus+'%':'조합 보너스')+' · '+(c.secret?'보스 피해 +8%':'다음 조건 · '+c.hint)));
  }
  body.append(h('p','sysHint',heroOk?'영웅과 같은 속성 1명당 편성 전투력 +1%':'영웅은 '+S.lockText('hero').replace(' 시 열림','')+' 뒤 바꿀 수 있어요'),heroes);
  const linked=series53.linkDeck(st.form.slots,variety60.openAt(info))
  const routes=new Map([...linked].map(([key,id])=>[id,dish(key).name]));
  // 10칸
  const grid=h('div','sysSlots');const names={low:'하급 ★1~3',mid:'중급 ★4~5',high:'상급 ★6~7',top:'최상위 ★8'};
  let row=null,last='';
  st.form.slots.forEach((id,i)=>{
   const so=S.slotOf(i);if(so.id!==last){last=so.id;row=h('div','sysSlotRow');row.append(h('span','sysSlotName',names[so.id]));grid.append(row)}
   const b=h('button','sysSlot');b.type='button';b.dataset.slot=i;b.classList.toggle('on',i===pickSlot);
   const u=id&&S.byId[id];
   if(u){const c=card(id,bestRar(id));if(c)b.append(c);else b.append(h('span','sysEmpty',esc(u.name)));b.append(h('small','sysRange',RANGE_ICON[u.range]+' '+Math.round(D.coverage[u.range].best*100)+'%'))}
   else b.append(h('span','sysEmpty sysAdd','+'));
   const food=routes.get(id);
   if(food)b.append(h('small','route30',(st.form.focus===id?'★ ':'')+esc(food)));
   b.setAttribute('aria-label',names[so.id]+' '+(u?.name||'빈칸')+(food?' · '+food+' 조리':'')+' · 카드 선택');
   b.onclick=()=>{
    pickSlot=i;
    grid.querySelector('.on')?.classList.remove('on');b.classList.add('on');
    const sheet=h('dialog','sysHub deckPicker');
    const head=h('header','', '<b>'+names[so.id]+' · '+(i+1)+'번 칸</b><button type="button" aria-label="닫기"></button>');
    head.lastChild.onclick=()=>sheet.close();
    sheet.append(head);sheet.setAttribute('aria-label','편성 카드 선택');
    sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
    sheet.onclose=()=>sheet.remove();
    if(food){
     const focus=h('button','sysBtn primary',st.form.focus===id?'대표 요리 해제':'★ '+esc(food)+' 대표로 지정');
     focus.type='button';focus.dataset.focus=id;
     focus.style.cssText='display:inline-flex!important;align-items:center;justify-content:center;min-height:44px!important;max-width:93%;height:auto!important;min-width:min(260px,85%);margin:9px auto 0;padding:6px 22px!important;line-height:1.25!important;white-space:normal!important';
     focus.onclick=()=>{
      if(S.state.form.focus===id)delete S.state.form.focus;else S.state.form.focus=id;
      if(!S.save())return;
      sheet.close();open('form');
     };
     sheet.append(focus,h('p','sysHint','솔로 1-4부터 · 열린 기본 재료 1개를 족보가 약해지지 않을 때만 우선 배치해요'));
    }
    document.body.append(sheet);pickCards(sheet);
    sheet.showModal();
   };row.append(b);
  });
  band.after(grid);
  grid.before(h('p','sysHint routeHint30',st.form.focus&&routes.has(st.form.focus)?'★ '+esc(routes.get(st.form.focus))+' · 솔로 첫 패 재료 우선':'편성 카드 선택 → 대표 요리 지정 → 솔로 첫 패 재료 우선'));
  // Keep notices visible even when a saved team or a hero changes.
  const status=body.querySelector('.deckStatus');
  if(gain>0)status.setAttribute('role','status');

 }
 function pickCards(sheet){
  const st=S.state;
  const names={low:'하급 ★1~3',mid:'중급 ★4~5',high:'상급 ★6~7',top:'최상위 ★8'};
  // 고른 칸에 넣을 수 있는 카드
  const so=S.slotOf(pickSlot),cands=D.units.map(u=>u.id).filter(id=>S.owned(id)&&S.slotFits(pickSlot,id)&&(art53.available(id)||S.artOk(id)||S.byId[id].kind==='four')).sort((a,b)=>S.unitPower(b)-S.unitPower(a));
  const source=so.id==='top'?'event':'gacha';
  const hint=h('p','sysHint',so.id==='top'&&cands.length?'솔로 시작 시 14칸에 자동 소환 · 한 번 더 눌러 해제':cands.length?'카드를 눌러 편성 · 선택한 카드를 다시 누르면 해제':source==='event'?'★8 요리몬은 주간 이벤트 픽업에서 획득할 수 있어요':'이 등급의 카드를 뽑기에서 획득해 주세요');
  sheet.append(hint);
  const list=h('div','sysPick');
  const summonRoutes=new Map([...series53.linkDeck(st.form.slots,variety60.openAt((q=>S.stageInfo(q.w,q.l,q.d))(S.selected())))].map(([key,unit])=>[unit,dish(key).name]));
  for(const id of cands){
   const u=S.byId[id],c=card(id,bestRar(id));
   const b=h('button','sysPickBtn');b.type='button';if(c)b.append(c);else b.append(h('span','sysEmpty',esc(u.name)));
   const beast=window.divinity41?.skill(id);
   b.append(h('small','',beast?esc(beast[0])+'<br>전투력 '+S.formatPower(S.unitPower(id)):RANGE_ICON[u.range]+' '+D.rangeKo[u.range]+(D.rangeKo[u.range]===D.skillKo[u.skill]?'':'\u00a0· '+D.skillKo[u.skill])+'<br>전투력 '+S.formatPower(S.unitPower(id))));
   b.classList.toggle('on',st.form.slots[pickSlot]===id);
   const at=st.form.slots.indexOf(id);
   b.prepend(h('b','',esc(summonRoutes.get(id)||u.foodName||u.name)));
   b.title=u.name+(u.foodName?' · '+u.foodName:'');
   b.append(h('small','',at<0?'편성하기':at===pickSlot?'편성 해제':(at+1)+'번 칸에서 이동'));
   b.onclick=()=>{
    const r=S.setSlot(pickSlot,at===pickSlot?null:id);
    if(!r.ok){hint.textContent=r.why;return}
    const y=body.scrollTop;sheet.close();open('form');body.scrollTop=y;
    body.querySelector('[data-slot="'+pickSlot+'"]')?.focus({preventScroll:true});
   };
   list.append(b);
  }
  if(!cands.length){
   const draw=h('button','sysBtn',S.unlocked(source)?(source==='event'?'이벤트로 이동':'뽑기로 이동'):S.lockText(source));
   draw.disabled=!S.unlocked(source);draw.onclick=()=>{sheet.close();open(source)};list.append(draw);
  }
  sheet.append(list);
  // 사거리 커버 미리보기(고른 칸 유닛)
  const cur=st.form.slots[pickSlot]&&S.byId[st.form.slots[pickSlot]];
  if(cur&&so.id!=='top')sheet.append(rangePreview(cur));
 }
 // 등급별로 모은 카드: 모은 등급에만 불이 들어온다
 function rarDots(id){const o=S.owned(id)||{},d=h('span','sysDots');d.setAttribute('aria-hidden','true');for(const r of D.rarities){const i=h('i',o[r]?'on':'',r);i.dataset.r=r;d.append(i)}return d}
 function bestRar(id){const o=S.owned(id)||{};for(const r of ['UR','SSR','SR','R','N'])if(o[r])return r;return 'N'}
 // 네모 길 위 커버 구간을 빛나게 + 커버율 %
 function rangePreview(u){
  const box=h('div','sysRangeBox');
  let best=[1,1,0];for(let x=1;x<8;x++)for(let y=1;y<8;y++){const c=S.coverage(u.range,x,y,u.support?1.15:1);if(c>best[2])best=[x,y,c]}
  const cells=S.coverCells(u.range,best[0],best[1],u.support?1.15:1);
  const s=18,pts=S.PATH.map(([x,y])=>(x*s+s/2)+','+(y*s+s/2));
  let svg='<svg viewBox="0 0 '+(9*s)+' '+(9*s)+'" class="sysRangeSvg" role="img" aria-label="경로 덮는 비율 '+Math.round(best[2]*100)+'%"><rect x="'+s/2+'" y="'+s/2+'" width="'+8*s+'" height="'+8*s+'" class="road"/>';
  for(const [x,y] of cells)svg+='<circle cx="'+(x*s+s/2)+'" cy="'+(y*s+s/2)+'" r="3.2" class="lit"/>';
  svg+='<circle cx="'+(best[0]*s+s/2)+'" cy="'+(best[1]*s+s/2)+'" r="6" class="me"/></svg>';
  box.innerHTML=svg+'<p><b>'+RANGE_ICON[u.range]+' '+D.rangeKo[u.range]+'</b> 경로 덮는 비율 <b>'+Math.round(best[2]*100)+'%</b><br><small>명당 '+best[0]+','+best[1]+(u.support?' · 지원형: 주변 사거리 +15%':'')+' · 스킬 '+D.skillKo[u.skill]+'</small></p>';
  return box;
 }

 // ── 뽑기 ───────────────────────────────────────────────
 function viewGacha(){
  const r=S.rates(),near=S.pityNear();
  const top=h('div','sysGachaTop');
  top.innerHTML='<b>요리몬 카드 뽑기</b><span>뽑기 레벨 '+r.level+'</span><span class="sysPity">★6까지 '+r.pity6+'회 · ★7까지 '+r.pity7+'회</span>';
  const info=h('button','sysInfo','ⓘ');info.type='button';info.setAttribute('aria-label','확률 보기');info.dataset.sys='odds';
  info.onclick=()=>oddsSheet();
  {const e=S.eventInfo(),go=h('button','sysTo8',eventImage(e.unit.id)+'<span><b>★8 신수 소환</b><small>조각 '+e.frags+'/'+e.need+'</small></span>');go.type='button';go.onclick=()=>{if(S.unlocked('event'))open('event');else toast(S.lockText('event'),true)};top.append(go)}
  {const go=h('button','sysBtn sysToShop','상점');go.type='button';go.onclick=()=>{if(S.unlocked('shop'))open('shop');else toast(S.lockText('shop'),true)};top.append(go)}
  {const all=poolUnits(),left=all.filter(u=>!S.owned(u.id)).length,go=h('button','sysPoolGo','<img src="art/kitchen/cards.webp" alt=""><span><b>나오는 요리몬</b><small>'+(left?'못 가진 '+left+'종':'모두 모음')+'</small></span>');go.type='button';go.dataset.sys='pool';go.onclick=()=>poolSheet();top.insertBefore(go,top.querySelector('.sysTo8'))}
  top.append(info);body.append(top);
  // 12-16 뽑기 화면 채우기: 나올 수 있는 최고 등급 카드 진열 + 희귀도 확률 띠 + 천장 진행 막대
  {const show=h('div','sysShow');const tops=D.units.filter(u=>art53.available(u.id)).sort((a,b)=>b.star-a.star).slice(0,3);
   const fan=h('div','sysShowFan');[tops[1],tops[0],tops[2]].filter(Boolean).forEach((u,i)=>{const c=card(u.id,S.owned(u.id)?bestRar(u.id):null);/* 미보유는 도감처럼 회색 틀 */if(c){if(!S.owned(u.id))c.append(h('span','sysNone','미보유'));c.style.setProperty('--i',i-1);fan.append(c)}});
   show.append(h('b','sysShowTitle','최고 ★'+(tops[0]?.star||7)+' 요리몬까지'),fan,h('small','sysShowNote','같은 요리몬도 N~UR 다섯 등급으로 모아요'));
   const bar=h('div','sysRarBar');for(const [k,v] of Object.entries(r.rarity)){const x=h('span','');x.dataset.rar=k;x.innerHTML='<b>'+k+'</b><small>'+(+v).toFixed(1)+'%</small>';bar.append(x)}
   show.append(bar);
   const pv=(left,tot,lab)=>{const w=h('div','sysPityBar');const done=Math.max(0,Math.min(1,1-left/tot));w.innerHTML='<small>'+lab+'</small><i><u style="width:'+(done*100).toFixed(1)+'%"></u></i><small>'+left+'회</small>';return w};
   show.append(pv(r.pity6,D.gacha.pity6,'★6 보장'),pv(r.pity7,D.gacha.pity7,'★7 보장'));
   body.append(show)}
  if(S.state.srUp)body.append(h('p','sysWarn','어려움 보상 · 다음 '+S.state.srUp+'장 SR 확률 2배'));
  if(near.six||near.seven)body.append(h('p','sysWarn',near.seven?'★7 천장이 곧이에요!':'★6 천장이 곧이에요!'));
  if(r.soft)body.append(h('p','sysWarn','★7 확률 상승 중 · '+r.rate7.toFixed(1)+'%'));
  const row=h('div','sysPullRow');
  for(const n of Object.keys(S.bundles).map(Number)){
   const b=h('button','sysBtn'+(n===100?' primary':''),n+'장'+(S.bundles[n]?' +'+S.bundles[n]+'장':'')+'<small>뽑기권 '+n+'장</small>');b.type='button';b.dataset.pull=n;
   b.classList.toggle('short',!S.canPull(n));b.onclick=()=>{const go=()=>{const res=S.pull(n);if(!res){if(!S.issue)toast('뽑기권이 부족해요');return}reveal(res,()=>open('gacha'))};if(!S.canPull(n)&&window.ticketTopUp){window.ticketTopUp(n,go);return}go()};guard(b);row.append(b);
  }
  body.append(row);
  const log=S.state.gacha.log.slice(-8).reverse();
  if(log.length){const l=h('div','sysLog');l.append(h('small','','최근 좋은 카드'));for(const x of log){const c=card(x.id,x.rar);if(c)l.append(c)}body.append(l)}
 }
 // 보이는 숫자의 합이 꼭 100.00 이 되게, 버린 나머지가 큰 순서로 0.01 씩 돌려준다
 function pctList(list){const f=list.map(v=>Math.floor(v*100+1e-7));let left=Math.round(list.reduce((a,b)=>a+b,0)*100)-f.reduce((a,b)=>a+b,0);
  list.map((v,i)=>[v*100-f[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left>0&&list[i]>0){f[i]++;left--}});return f.map(v=>(v/100).toFixed(2)+'%')}
 function oddsSheet(){
  const r=S.rates(),sp=pctList(Object.values(r.star).map(Number)),rp=pctList(Object.values(r.rarity).map(Number));const d=h('dialog','sysOdds rates53');d.setAttribute('aria-label','요리몬 뽑기 확률');
  d.innerHTML='<h3 tabindex="-1" autofocus>뽑기 확률</h3><div class="ratesBody53"><table><tr><th>별</th><th>확률</th><th>한 종류당</th></tr>'+Object.entries(r.star).map(([s,p],i)=>'<tr><td>★'+s+'</td><td>'+sp[i]+'</td><td>'+(p/Math.max(1,S.livePool(+s).length)).toFixed(3)+'%</td></tr>').join('')+'</table>'
   +'<table><tr><th>희귀도</th><th>확률</th></tr>'+Object.entries(r.rarity).map(([s,p],i)=>'<tr><td>'+s+'</td><td>'+rp[i]+'</td></tr>').join('')+'</table>'
   +'<table><tr><th>신수 소환</th><th>확률</th></tr><tr><td>★8 이번 주 신수</td><td>'+S.eventInfo().direct.toFixed(2)+'%</td></tr><tr><td>신수 조각 1개</td><td>100%</td></tr></table>'
   +'<p>다음 1회 기준 · ★6 이상 '+D.gacha.pity6+'회 이내 보장 · ★7 '+D.gacha.pity7+'회 보장('+(D.gacha.soft7+1)+'회부터 상승)<br>뽑기 '+D.gacha.levelEvery+'회마다 레벨 +1 · 상위 확률 조금씩 ↑</p></div><button type="button" class="sysBtn" data-glyph="exit" aria-label="닫기">닫기</button>';
  d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();
 }
 // 뽑기에서 나오는 요리몬 전부. 못 가진 것은 도감처럼 회색, 못 가진 것만 골라 볼 수 있다 (2026-12-30 대표 "뽑기팩에서 뭐가나오는지 알수있게", "못가진게 뭐있는지도 표시")
 // 목록과 확률은 실제 뽑기가 쓰는 livePool, rates 그대로 읽는다
 function poolUnits(){return Object.keys(S.rates().star).flatMap(s=>S.livePool(+s))}
 function poolSheet(only=false){
  const r=S.rates(),stars=Object.keys(r.star).map(Number).filter(s=>r.star[s]>0&&S.livePool(s).length),per=pctList(stars.map(s=>+r.star[s])),all=stars.flatMap(s=>S.livePool(s)),mine=all.filter(u=>S.owned(u.id)).length;
  const d=h('dialog','sysOdds rates53 poolSheet');d.setAttribute('aria-label','뽑기에서 나오는 요리몬');
  const bar=h('div','poolBar','<h3>나오는 요리몬</h3><b>'+mine+' / '+all.length+'종 모음</b>'),seg=h('div','sysSeg poolSeg'),list=h('div','ratesBody53 poolList');
  const tabs=[['전체',false],['못 가진 것 '+(all.length-mine),true]].map(([t,v])=>{const b=h('button','',t);b.type='button';b.onclick=()=>paint(v);b.dataset.v=v;seg.append(b);return b});
  for(const s of [...stars].reverse()){
   const units=[...S.livePool(s)].sort((a,b)=>!!S.owned(a.id)-!!S.owned(b.id)||a.no-b.no),got=units.filter(u=>S.owned(u.id)).length,sec=h('section','poolStar');sec.dataset.full=got===units.length;
   sec.append(h('h4','','<b>★'+s+'</b><span>'+per[stars.indexOf(s)]+'</span><small>'+got+' / '+units.length+'종</small>'));
   const g=h('div','poolGrid');
   for(const u of units){const own=!!S.owned(u.id),c=card(u.id,own?bestRar(u.id):null);if(!c)continue;const b=h('button','poolCell');b.type='button';b.dataset.own=own;b.setAttribute('aria-label',u.name+' '+(own?'보유':'미보유'));b.append(c);if(!own)b.append(h('span','sysNone','미보유'));b.onclick=()=>unitSheet(u.id);g.append(b)}
   sec.append(g);list.append(sec);
  }
  const none=h('p','poolNone','모두 모았어요');list.append(none);
  function paint(v){d.dataset.only=v;tabs.forEach(b=>{const on=b.dataset.v===String(v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});none.hidden=!(v&&mine===all.length);list.scrollTop=0}
  bar.append(seg);
  const x=h('button','galleryClose');x.type='button';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();
  d.append(x,bar,list,h('p','poolFoot','★은 다음 1회 확률 · ★8 신수는 이벤트에서 소환해요'));
  paint(only);d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();
 }
 // 전체 화면 격자 → 상위 카드 확대 연출(건너뛰기 가능)
 function reveal(res,done){
  const ov=h('dialog','sysReveal');ov.dataset.n=res.length;ov.setAttribute('aria-label','뽑기 결과');ov.addEventListener('cancel',e=>e.preventDefault());
  const grid=h('div','sysRevealGrid');
  const cards=showcase23.system(res);
  const pager=showcase23.gallery(ov,grid,cards,12);
  const bar=h('div','sysRevealBar');
  const skip=h('button','sysBtn','건너뛰기');skip.type='button';
  const ok=h('button','sysBtn primary','확인');ok.type='button';ok.hidden=true;
  // 12-16 대표: 결과 화면에서 바로 다시 뽑기(1·30·100장)
  const again=h('div','sysAgain');again.hidden=true;
  const tk=h('small','sysAgainTk','');again.append(tk);
  const same=n=>n+S.bundles[n]===res.length;
  for(const n of Object.keys(S.bundles).map(Number)){const b=h('button','sysBtn'+(same(n)?' again62':''),same(n)?'한 번 더 뽑기 · '+n+'장':n+'장'+(S.bundles[n]?' +'+S.bundles[n]:''));b.type='button';b.dataset.again=n;
   b.onclick=()=>{const go=()=>{const r2=S.pull(n);if(!r2){if(!S.issue)toast('뽑기권이 부족해요');return}ov.close();ov.remove();reveal(r2,done)};if(!S.canPull(n)&&window.ticketTopUp){window.ticketTopUp(n,go);return}go()};guard(b);again.append(b)}
  const paintAgain=()=>{tk.textContent='남은 뽑기권 '+(S.state.tickets??0).toLocaleString('ko-KR')+'장';again.querySelectorAll('button').forEach(b=>b.classList.toggle('short',!S.canPull(+b.dataset.again)))};
  pager.hidden=true;bar.append(skip,ok);ov.append(grid,pager,again,bar);document.body.append(ov);ov.showModal();
  sfx('card-flip');
  let timer;
  let doneAt=0;
  ok.onclick=()=>{if(ov.classList.contains('done')&&performance.now()-doneAt>150){ov.close();ov.remove();done?.()}};
  const finish=()=>{if(doneAt)return;doneAt=performance.now();clearTimeout(timer);pager.hidden=res.length<=Number(grid.dataset.page);skip.hidden=true;ok.hidden=false;again.hidden=false;paintAgain();ov.classList.add('done')};
  if(res[0]?.star===8||showcase23.quick()){finish();return ov}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return ov}
  let held=false;
  skip.onpointerdown=()=>{held=true;clearTimeout(timer)};
  skip.onpointercancel=()=>{held=false;finish()};
  skip.onpointerup=()=>{if(held){held=false;setTimeout(finish,0)}};
  skip.onclick=finish;
  ov.addEventListener('cancel',()=>{if(!ov.classList.contains('done'))finish()});
  timer=setTimeout(()=>{if(!ov.open)return;finish();showcase23.highlight(cards)},450);
  return ov;
 }

 // ── 도감 ───────────────────────────────────────────────
 function viewCodex(){
  const cx=S.codex();
  const book=h('button','nyOpen','보스 기록');book.type='button';book.onclick=()=>window.chronicle.book();
  body.append(h('div','sysCodexTop','<b>도감 보너스 +'+(cx.total*100).toFixed(1)+'%</b><small>카드 '+cx.distinct+'장 · 완성 '+cx.fulls+'종 · 장당 +0.1% (최대 10%) · 완성 1종당 +0.5%</small>'));body.lastChild.append(book);
  const gallery=h('div','sysCodex v53Book');
  const units=D.units.filter(x=>S.artOk(x.id)).sort((a,b)=>a.no-b.no);
  for(const u of units){
   const ready=art53.available(u.id),button=h('button','sysCodexCell');
   button.type='button';
   const label=art53.tag(u.id)+' · '+(ready?(S.owned(u.id)?'보유':'미보유'):'준비 중')
   button.setAttribute('aria-label',u.name+' '+label)
   button.append(card(u.id,S.owned(u.id)?bestRar(u.id):null),h('b','bookName',esc(u.name)),h('small','',label),rarDots(u.id));
   button.onclick=()=>unitSheet(u.id);gallery.append(button);
  }
  const search=h('input','find30'),total=h('h4','sysStarHead','요리몬 · '+units.length+'종');
  search.type='search';search.placeholder='요리몬 이름 또는 음식명';search.setAttribute('aria-label',search.placeholder);
  const normalize=s=>s.replace(/\s+/g,'').toLowerCase();
  const terms=units.map(u=>normalize(u.name+' '+(u.foodName||'')));
  search.oninput=()=>{
   const q=normalize(search.value);let n=0;
   terms.forEach((t,i)=>{const match=t.includes(q);gallery.children[i].hidden=!match;if(match)n++});
   total.textContent=n?'요리몬 · '+n+'종':'일치하는 요리몬이 없어요';
  };
  body.append(search,total,gallery,h('h4','sysStarHead','★8 · 신수'));
  const four=h('div','sysCodex fourBook');
  for(const u of D.units.filter(x=>S.eventPortrait(x.id))){
   const cell=h('button','fourCell');cell.type='button';
   const have=S.owned(u.id);
   cell.append(card(u.id,have?bestRar(u.id):null),h('small','',have?'보유':u.hero+' · 미수집'));
   cell.onclick=()=>unitSheet(u.id);
   four.append(cell);
  }
  body.append(four);
 }
 function evolution(art,id,brief){
  const wrap=h('section','evolution');
  const track=h('div','evoTrack');
  for(const [i,g] of [1,3,6].entries()){
   const view=h('div','evoStep');
   const label=id?S.byId[id]?.name:foodMonsterName(art,g);
   view.append(h('b','',(i+1)+'단계 · '+['★1~2','★3~5','★6~9'][i]),
    h('div','evoView',(id&&art53.draw(id,g,true))||art53.preview(art,g,true)||summonedArt({id:art},g)),h('span','',esc(label||'')));
   track.append(view);
  }
  if(brief){wrap.append(track,h('p','','★3에서 2단계, ★6에서 3단계로 진화해요 · ★6부터 2×2칸'));return wrap}
  wrap.append(track,h('p','','소환 등급은 패와 레시피로 정해져요. 같은 별 두 기를 합성하면 ★가 하나 올라요.<br>★3에서 2단계, ★6에서 3단계로 진화해요. ★6부터 2×2칸을 차지해요.'),
   h('small','','일반 요리는 더블 페어링 ★3 · 정찬 ★4 · 사대진미 ★5 · 한상차림 ★6부터 시작해요.<br>합성하면 다른 요리가 될 수 있어요. 자동 합성은 잠금이 없고 초당 피해가 줄지 않을 때 발동해요.'));
  return wrap;
 }
 function showEvolution(art,name,id){
  const d=h('dialog','sysOdds unitGallery');
  const x=h('button','galleryClose');x.type='button';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();
  d.append(x,h('h3','',esc(name)),evolution(art,id));
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }
 const pct1=v=>String(Math.round(v*10)/10);
 function unitSheet(id){
  const u=S.byId[id],b=S.unitBonus(id),o=S.owned(id)||{};
  const d=h('dialog','sysOdds');
  d.innerHTML='<h3>'+esc(u.name)+' '+'★'.repeat(u.star)+'</h3>'+(u.foodName?'<p>'+esc(u.foodName)+' · '+esc(u.role)+'</p>':'')+'<p>공격력 '+u.atk+' · 공격 속도 '+u.aspd+' · '+D.rangeKo[u.range]+' · '+D.elementKo[u.element]+' · '+D.skillKo[u.skill]+'</p>'
   +'<p>'+(S.owned(id)?'보유 '+D.rarities.filter(r=>o[r]).join(' '):'미보유')+' · 패시브 +'+(b.passive*100).toFixed(0)+'%'+(S.owned(id)?' · 중복 +'+pct1(b.dupe*100)+'%':'')+(b.full?' · 완성 +10%':'')+'</p><button type="button" class="sysBtn">닫기</button>';
  d.classList.add('unitGallery');
  const row=h('div','unitGrades');
  for(const rarity of D.rarities){
   if(!o[rarity])continue;
   const c=card(id,rarity);
   if(c)row.append(c);
  }
  if(S.eventPortrait(id)){
   row.replaceChildren(h('div','fourDetail',eventImage(id)));
   const skill=window.divinity41?.skill(id);if(skill)d.append(h('p','sysHint',skill[0]+' · '+skill[1]+' 솔로 전장 14칸을 차지해요.'));
   if(!S.owned(id))d.querySelectorAll('p')[1].textContent='미수집 · 이벤트에서 소환';
  }
  d.querySelector('h3').after(row);
  if(art53.available(id)){
   const forms=evolution(u.art,id,true)
   d.querySelector('h3').after(forms);row.remove() /* 같은 그림이 위에 이미 있어 카드가 능력치를 화면 밖으로 밀어냈다 */
  }
  if(art53.available(id)&&!S.owned(id)){
   row.remove();
   d.querySelector('h3').append(' · 미보유');
  }
  const close=d.querySelector('button');
  close.className='galleryClose';close.textContent='';close.setAttribute('aria-label','닫기');
  d.prepend(close);
  d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();
 }

 // ── 상점(입문 팩 · 뽑기권 묶음, 가짜 결제) ─────────────────
 function viewShop(){
  const st=S.state;
  if(!st.tut.packOpened&&(st.tut.step==='pack'||st.pending==='introPack')){
   const b=h('button','sysPack');b.type='button';b.dataset.sys='introPack';
   b.innerHTML='<img src="art/ui/icon-chest.webp" alt="" loading="lazy"><b>입문 팩 · 무료</b><small>★6 1장 확정 + ★4~5 2장</small>';
   b.onclick=()=>{const res=S.openIntroPack();if(res)reveal(res,()=>{window.nyamSysTut?.afterPack?.();open('form')})};guard(b);
   body.append(b);
  }
  const hero=h('div','sysShopHero');hero.innerHTML='<img src="art/ui3/card_back2.webp" alt="" loading="lazy"><img src="art/ui3/card_back2.webp" alt="" loading="lazy"><img src="art/ui3/card_back2.webp" alt="" loading="lazy"><b>요리몬 카드 뽑기권</b><small>뽑기권으로 새 요리몬 카드를 모아요</small>';if(innerHeight>=430)body.append(hero);
  // 상품과 가격은 offers.js 한 곳에서 가져온다
  const O=window.nyamOffers,grid=h('div','sysShopGrid');body.append(grid);
  for(const id of ['first','world','sub','sweep10','pieces20','event10','event40','tickets10','tickets100']){
   const it=O?.ITEMS[id];if(!it||id==='first'&&O.sold(id)||id==='world'&&!S.worldPack().open)continue;
   const tag=it.tag||(id==='tickets100'?'10장 더':'');
   const b=h('button','sysShopItem sysShopTile',(tag?'<em>'+tag+'</em>':'')+'<img src="'+it.art+'" alt="" loading="lazy"><b>'+it.name+'</b><small>'+O.label(id)+'</small>');b.type='button';b.dataset.offer=id;
   if(id==='tickets100'||id==='event40'){const icon=b.querySelector('img'),stack=h('span','packPile');stack.style.setProperty('--total',4);for(let i=0;i<4;i++){const layer=h('span','');layer.style.setProperty('--i',i);layer.append(icon.cloneNode());stack.append(layer)}icon.replaceWith(stack)}
   b.disabled=!O.buyable(id);b.onclick=()=>O.sheet(id);grid.append(b);
  }
  body.append(h('p','sysHint','무료 뽑기권은 미션·첫 클리어·패스로 넉넉히 받아요'));
 }
 addEventListener('nyam-bought',()=>{if(hub.open&&(tab==='shop'||tab==='event'))open(tab)});

 const rewardHtml=r=>[r.tickets&&['art/ui/icon-ticket.webp','뽑기권 '+r.tickets],r.gold&&['art/ui/icon-coin.webp','골드 '+fmt(r.gold)],r.eventTickets&&['art/ui/icon-summon.webp','소환권 '+r.eventTickets]].filter(Boolean).map(([i,t])=>'<span class="sysPassRw"><img src="'+i+'" alt="">'+t+'</span>').join('');
 const rewardText=r=>[r.tickets&&'뽑기권 '+r.tickets,r.gold&&'골드 '+fmt(r.gold),r.eventTickets&&'소환권 '+r.eventTickets].filter(Boolean).join(' · ');

 // ── 이벤트: 8성 신수 주간 소환 ─────────────────────────────
 const nameShort=u=>u.name.split(' ').pop();
 function viewEvent(){
  const e=S.eventInfo(),u=e.unit,days=Math.max(1,Math.ceil((e.ends-S.now())/864e5));
  const top=h('div','sysEvent');
  top.innerHTML=eventImage(u.id)+'<div><b>이번 주 신수 · '+esc(nameShort(u))+'</b><p>'+esc(u.name)+' ★8</p><small>'+days+'일 남음 · 소환 1회 '+e.direct+'%</small></div><span class="sysHave"><img src="art/ui/icon-summon.webp" alt=""><b>'+e.tickets+'장</b><small>미션에서 주 최대 50장</small></span>';
  body.append(top);
  body.append(h('div','sysFrag','<span>신수 조각</span><i class="sysBar"><i style="width:'+Math.min(100,e.frags/e.need*100)+'%"></i></i><b>'+e.frags+'/'+e.need+'</b>'));
  const near=window.nyamOffers?.near();if(near)body.append(near);
  const show=got=>{reveal(got);window.divinity41?.welcome(u.id)};
  const row=h('div','sysPullRow sysSummonRow');
  for(const n of [1,10]){
   const b=h('button','sysBtn',n+'회 소환<small>소환권 '+n+'장</small>');b.type='button';b.disabled=e.tickets<n;
   b.onclick=()=>{const r=S.eventPull(n);if(!r)return;open('event');if(r.got.length)show(r.got);else toast('조각 +'+n)};guard(b);row.append(b);
  }
  const c=h('button','sysBtn primary','확정 받기<small>'+(e.owned&&!e.all?'이미 보유':'조각 '+e.need+'개')+'</small>');c.type='button';c.dataset.sys='claim8';c.disabled=!e.ready;
  c.onclick=()=>{const g=S.eventClaim();if(!g)return;open('event');show([g])};guard(c);row.append(c);
  body.append(row);
  const turn=h('div','sysTurns');
  for(const t of e.turns)turn.append(h('div','sysTurn'+(t.weeks?'':' now'),eventImage(t.unit.id)+'<span><b>'+esc(nameShort(t.unit))+'</b><small>'+(t.owned?'보유':t.weeks===0?'이번 주':t.weeks===1?'다음 주':t.weeks+'주 뒤')+'</small></span>'));
  body.append(turn);
 }

 // ── 랭킹: 끝없는 심연(로컬 기록) ─────────────────────────
 function viewRank(){
  const r=S.ranking();
  body.append(h('div','sysRankTop','<img src="art/ui/icon-trophy-laurel.webp" alt="" loading="lazy"><b>끝없는 심연 최고 '+r.best+'층</b><small>이 기기 기록</small>'));
  const go=h('button','sysBtn primary','심연 '+(r.best+1)+'층 도전');go.type='button';go.dataset.sys='abyss';
  go.onclick=()=>{if(!S.unlocked('abyss')){toast(S.lockText('abyss'),true);return}hub.close();window.nyamSysBattle?.start(S.abyssInfo(r.best+1))};
  body.querySelector('.sysRankTop').append(go);
  const ol=h('ol','sysRankList');
  r.runs.forEach((x,i)=>{const li=h('li','','<b>'+(i+1)+'</b> '+x.f+'층 <small>'+new Date(x.at).toLocaleDateString('ko-KR')+'</small>');ol.append(li)});
  if(!r.runs.length)ol.append(h('li','','첫 기록을 남겨 봐요'));
  body.append(ol);
 }

 // ── 우편 · 공지 ─────────────────────────────────────────
 function viewMail(){
  const list=S.state.mail.slice().reverse();
  if(!list.length)body.append(h('p','sysHint','우편이 없어요'));
  for(const m of list){
   const row=h('div','sysMission');row.innerHTML='<span>'+esc(m.t)+'</span><small>'+(m.reward.introPack?'입문 팩':rewardText(m.reward))+'</small>';
   const b=h('button','sysBtn'+(m.claimed?'':' primary'),m.claimed?'받음':'받기');b.type='button';b.disabled=!!m.claimed;
   b.onclick=()=>{if(S.mailClaim(m.id)){if(m.reward.introPack){open('shop');return}toast('받았어요');open(tab)}};guard(b);
   row.append(b);body.append(row);
  }
 }
 function viewNotice(){
  {const a=h('a','sysNotice sysIdleGo','<img src="../grow/icon-192.png" alt=""><span><b>냠냠 키우기 놀러 가기</b><small>처음 가면 뽑기권 20장</small></span>');a.href='../grow/?from=nd';a.target='_blank';a.rel='noopener';body.append(a)}
  if(S.state.mail.some(m=>!m.claimed)){body.append(h('h3','sysNewsHead','우편'));viewMail();body.append(h('h3','sysNewsHead','공지'))}
  for(const n of S.notices()){const row=h('details','sysNotice');row.innerHTML='<summary>'+(n.read?'':'<i class="sysNewDot"></i>')+esc(n.t)+'</summary><p>'+esc(n.b)+'</p>';row.addEventListener('toggle',()=>{S.readNotice(n.id);paintHead()});body.append(row)}
  // 약관과 사업자 정보는 새 창으로 연다. 게임 화면을 떠나지 않는다.
  const legal=h('p','sysLegal');for(const [t,href] of [['이용약관','terms.html'],['개인정보 처리방침','privacy.html'],['사업자 정보','terms.html#biz'],['계정 삭제','delete.html']]){const l=h('a','',t);l.href=href;l.target='_blank';l.rel='noopener';legal.append(l)}body.append(legal)}

 // ── 로비 타일 + 전투력 ───────────────────────────────────
 let tile=null,powPill=null;
 function mountTile(){
  const side=document.querySelector('#playMenu .lobSide');
  if(!side||tile?.isConnected)return;
  tile=h('button','lobTile sysTile');tile.type='button';tile.id='sysHubOpen';tile.setAttribute('aria-label','모험 수첩');
  tile.innerHTML='<span class="lobTileName">모험</span>';
  tile.onclick=()=>open('camp');
  side.append(tile);
  const main=document.querySelector('#playMenu .lobMain');
  if(main&&!powPill){powPill=h('div','sysPowPill');powPill.setAttribute('aria-hidden','true');main.prepend(powPill)}
  paintTile();
 }
 // 새 플레이어: 로비 큰 전투 버튼·스테이지 배너가 모험(월드 40) 단계를 연다. 기존 플레이어는 예전 그대로.
 const sysMain=()=>!S.state.legacy;
 document.addEventListener('click',e=>{
  if(!sysMain()||!document.body.dataset.lobby)return;
  const deploy=e.target.closest?.('#deploy'),banner=e.target.closest?.('.lobStage');
  if(!deploy&&!banner)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(banner){open('camp');return}
  const sel=S.selected();window.nyamSysBattle?.start(S.stageInfo(sel.w,sel.l,sel.d));
 },true);
 function paintBanner(){
  const start=document.querySelector('#playMenu #deploy');
  if(start&&!document.getElementById('quickDeck')){
   const quick=h('button','quickDeck','<img src="art/kitchen/formation.webp" alt=""><b>출전 편성</b>');
   quick.id='quickDeck';quick.type='button';
   quick.onclick=()=>{if(!S.unlocked('form'))return toast(S.lockText('form'),true);open('form')};
   start.after(quick);
  }
  if(!sysMain())return false;
  const b=document.querySelector('#playMenu .lobStage');if(!b)return false;
  const sel=S.selected(),info=S.stageInfo(sel.w,sel.l,sel.d),no=b.querySelector('.lobStageNo'),nm=b.querySelector('.lobStageName');
  const cap='스테이지 '+['보통','어려움','지옥'][sel.d]+' '+info.name;
  if(no&&no.textContent!==cap)no.textContent=cap;
  const name=(WNAME[sel.w-1]||'')+' · 권장 '+S.formatPower(info.rec)+(info.boss?' · '+info.boss:'');
  if(nm&&nm.textContent!==name)nm.textContent=name;
  const st=S.state.camp.stars[info.key]||0;b.querySelectorAll('.lobStars i').forEach((n,i)=>n.classList.toggle('on',i<st));
  b.hidden=false;
  b.querySelector('.lobStageArt')?.style.setProperty('--lob-scene','url("'+info.map.mapFile+'")');
  b.setAttribute('aria-label',cap+' · '+name+' · 별 '+st+'개 · 모험 지도');
  return true;
 }
 function paintTile(){
  paintBanner();
  if(!tile)return;
  const bd=S.badges(),any=bd.missions||bd.mail||bd.pass||bd.shop;
  let dot=tile.querySelector('.stdDot');if(any&&!dot){dot=h('i','stdDot');tile.append(dot)}else if(!any&&dot)dot.remove();
  if(powPill)powPill.innerHTML='전투력 <b>'+S.formatPower(S.power())+'</b>';
 }
 const mo=new MutationObserver(()=>{if(document.body.dataset.lobby){mountTile();paintTile()}});
 mo.observe(document.body,{attributes:true,attributeFilter:['data-lobby']});
 mountTile();

 window.nyamSysUI={open,unitSheet,odds:oddsSheet,pool:poolSheet,poolLeft:()=>poolUnits().filter(u=>!S.owned(u.id)).length,showEvolution,close:()=>hub.close(),reveal,card,toast,paintTile,paintBanner,stageSheet,hub,rangePreview};
})();
