// Solo pantry lab. Keep previews separate from the active deck until Apply.
(() => {
'use strict';
const strategies = {
  korean:'한식 · 지속 피해', chinese:'중식 · 광역', japanese:'일식 · 속사',
  western:'양식 · 집중 화력', dessert:'디저트 · 지원', seafood:'해산물 · 보스',
  veggie:'채식 · 제어', joker:'조커 · 변칙'
};
const key = n => 'fdp.pantry.preset.v1.' + n;
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const style = `
#pantryDeck[open]{display:grid!important;grid-template-rows:auto minmax(0,1fr) auto;
 width:min(1080px,98vw);height:min(710px,97dvh);max-width:none;max-height:none;
 padding:0;background:#fff4d9;color:#432e19;border:3px solid #b99353;
 box-shadow:0 12px 60px #190e08aa,inset 0 0 0 2px #ffecb0;border-radius:15px;
 font:clamp(13px,1.6vw,17px)/1.32 Kitchen,system-ui,sans-serif;overflow:hidden;word-break:keep-all}
#pantryDeck .pdBadge .piece{width:24px!important;height:24px!important;margin-right:4px}
#pantryDeck .pdIcon .pantryStamp{image-rendering:auto!important}
#pantryDeck #pantryGoal{width:100%;margin:4px 0}
@media(max-width:410px){#pantryDeck header .pdBadge{display:none}}
#pantryDeck::backdrop{background:#1e130cba;pointer-events:auto}
#pantryDeck :is(button,select,input){font:inherit;color:#482a13;background:linear-gradient(#fffef6,#f7e6be);
 border:1px solid #b59256;padding:3px 6px;min-width:0;min-height:40px;border-radius:8px;white-space:normal;
 text-align:center;touch-action:manipulation;line-height:1.15;box-shadow:inset 0 -2px 0 #b8813c36}
#pantryDeck button:active{transform:translateY(1px)}
#pantryDeck :focus-visible{outline:3px solid #cc692b;outline-offset:-3px}
#pantryDeck :is(header,footer,.pdRow){display:flex;align-items:center;gap:6px;padding:6px}
#pantryDeck header{background:linear-gradient(110deg,#123f35,#216b54);color:#ffedbc;border-bottom:2px solid #d6b577}
#pantryDeck strong{font:1.24em Kitchen,sans-serif;margin-right:auto;padding-left:5px}
#pantryDeck #pantryClose{font-size:22px;width:42px}
#pantryDeck .pdMain{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);min-height:0}
#pantryDeck .pdLeft{display:grid;grid-template-rows:auto auto minmax(0,1fr);min-height:0;padding:7px}
#pantryDeck .pdRow{padding:5px 0}
#pantryDeck input{flex:1;width:0;background:white}
#pantryDeck #pantrySlots,#pantryDeck #pantryOptions{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
#pantryDeck :is(#pantryOptions,#pantryStats){overflow-y:auto;overscroll-behavior:contain;align-content:start;scrollbar-width:thin}
#pantryDeck #pantryOptions{grid-template-columns:repeat(auto-fill,minmax(74px,1fr));grid-auto-rows:max-content}
#pantryDeck :is([data-slot],[data-swap]){height:auto!important;min-height:max-content!important;display:grid;justify-items:center;align-content:center;padding:5px 1px;overflow-wrap:anywhere;gap:2px}
#pantryDeck [data-slot]{background:#f7ddb1;border-color:#aa7637}
#pantryDeck [aria-pressed=true]{background:#145847;color:#fff5d0;box-shadow:inset 0 0 0 2px #ffcd6c}
#pantryDeck .pdIcon{display:grid;place-items:center;width:clamp(24px,6dvh,44px);aspect-ratio:1;font-size:clamp(19px,4.8dvh,35px)}
#pantryDeck .pdIcon .piece{width:100%!important;height:100%!important;image-rendering:pixelated}
#pantryDeck small{font:inherit;font-size:max(12px,.82em);color:inherit}
#pantryDeck #pantryStats{padding:9px;background:#f4dfbb;border-left:1px solid #c8a873;overflow-wrap:anywhere}
#pantryDeck .pdCount{font-size:1.17em;color:#124a37}
#pantryDeck .pdGain{color:#156146}
#pantryDeck .pdLoss{color:#8a2942}
#pantryDeck .pdRoles{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:5px 0;text-align:center}
#pantryDeck .pdRoles span{background:#fff5df;border-radius:5px;padding:4px 0}
#pantryDeck details{margin-top:5px}
#pantryDeck summary{cursor:pointer;color:#285340;padding:6px 0}
#pantryDeck #pantryStatus{flex:1;text-align:center;color:#643720}
#pantryDeck footer{background:#e9d2a8;border-top:1px solid #bb965a}
#pantryDeck #pantryApply{background:#145c47 content-box;color:#fffbe7;border:2px solid transparent;
 border-image:url(button-jade.webp) 36% 9% 40% 9% fill / 12px stretch;padding:5px 18px}
@media(max-height:430px){
 #pantryDeck :is(header,footer,.pdLeft){padding:3px}
 #pantryDeck :is(button,input,select){min-height:35px}
 #pantryDeck :is([data-slot],[data-swap]){padding:2px 0}
 #pantryDeck .pdRow{padding:3px 0}
 #pantryDeck #pantryStats{padding:5px}
}
@media(max-width:620px) and (min-height:480px){
 body:has(#pantryDeck[open]) #rotateNotice{display:none!important}
 #pantryDeck .pdMain{grid-template-columns:1fr;grid-template-rows:55% 45%}
 #pantryDeck #pantryStats{border-top:1px solid #bb965a}
 #pantryDeck footer{flex-wrap:wrap;justify-content:space-between}
 #pantryDeck #pantryStatus{order:1;flex-basis:100%}
 #pantryDeck #pantryStrategy{max-width:42vw}
 #pantryDeck #pantryApply{padding:5px 10px}
}
`;

window.openPantryDeck = function () {
  if(document.getElementById('pantryDeck')) return;
  const engine = window.PantryEngine, items = window.PANTRY_DATA.ingredients;
  const active = window.currentPantryDeck();
  const world = active.world;
  const build = ({selected=[],strategy='korean',goalId}) => {
    const next={...engine.build({world,selected,strategy}),world,strategy};
    if(pantryGoalRecipe(next,goalId))next.goalId=goalId;
    return next;
  };
  const pool = [...RECIPE_POOL,...visiblePantry].filter(r => r && r.need?.length);
  const available = ids => {
    const bag = new Set(ids);
    return pool.filter(r => r.need.every(i => bag.has(i) || items[i]?.seasoning));
  };
  const before = available(active.ids);
  const options = Object.entries(strategies).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
  const badge=id=>'<span class="pdBadge">'+pantryStamp('ui/'+id)+'</span>';
  const goals=pool.slice().sort((a,b)=>a.name.localeCompare(b.name,'ko')).map(r=>'<option value="'+r.id+'">'+esc(r.name)+'</option>').join('');
  const modal = document.createElement('dialog');
  modal.id = 'pantryDeck';
  modal.setAttribute('aria-labelledby','pantryTitle');
  modal.innerHTML = `<style>${style}</style>
    <header><strong id="pantryTitle">${badge("breadBasket")}식재료 조합 · W${world}</strong>
      <select id="pantryStrategy" aria-label="추천 전략"><option value="">자동 추천</option>${options}</select>
      <button id="pantryClose" aria-label="닫기">×</button></header>
    <div class="pdMain">
      <div class="pdLeft">
        <div id="pantrySlots" aria-label="교체할 재료"></div>
        <div class="pdRow"><span id="pantryTarget"></span>
          <input type="search" placeholder="재료 검색" aria-label="교체할 재료 검색" id="pantrySearch">
          <select id="pantryFilter" aria-label="재료 분류"><option value="">전체</option></select>
        </div>
        <div id="pantryOptions" aria-label="교체 후보"></div>
      </div>
      <div id="pantryStats" tabindex="0"></div>
    </div>
    <footer><select id="pantryPreset" aria-label="프리셋 번호"><option value="1">조합 1</option><option value="2">조합 2</option><option value="3">조합 3</option></select>
      <button id="pantrySave">저장</button><button id="pantryLoad">불러오기</button>
      <button id="pantryRecent">최근 조합</button><span id="pantryStatus" role="status"></span>
      <button id="pantryApply">조합 적용</button></footer>`;
  const el = id => modal.querySelector('#pantry'+id);
  const note = text => {el('Status').textContent = text};
  let deck = active, slot = 0, candidates;
  const config = () => ({selected:deck.selected.slice(),strategy:deck.strategy,goalId:deck.goalId});
  const names = ids => ids.map(i => esc(items[i].name)).join(' · ');
  const dishes = rows => rows.map(r => '<span class="pdBadge">'+pantryStamp('food/'+r.id)+'</span>'+esc(r.name)).join(', ');
  const icon = i => '<span class="pdIcon" aria-hidden="true">'+(ingredientArt(i)||esc(items[i].icon))+'</span>'+esc(items[i].name);
  const eligible = items.map((_,i)=>i).filter(i=>engine.selectable(i));
  for(const family of new Set(eligible.map(i=>items[i].category))) el('Filter').add(new Option(family,family));
  function filter() {
    const q = el('Search').value.trim().toLowerCase(), family = el('Filter').value;
    const rows = candidates.filter(({id})=>{
      const it=items[id];
      return (!family||it.category===family) && [it.name,it.en,it.ja].some(name=>name.toLowerCase().includes(q));
    });
    el('Options').innerHTML = rows.map(({id,added,lost,warning}) =>
      '<button data-swap="'+id+'" aria-label="'+esc(items[id].name)+' · 요리 추가 '+added+'종 · 제외 '+lost+'종 '+warning+'">'+
      icon(id)+'<small>요리 <span class="pdGain">+'+added+'</span> <span class="pdLoss">−'+lost+'</span></small>'+
      (warning?'<small class="pdLoss">'+warning.split(' · ').join('<br>')+'</small>':'')+'</button>'
    ).join('') || '<span style="grid-column:1/-1">다른 분류나 이름을 선택해 주세요.</span>';
    el('Options').scrollTop=0;
  }
  function paint() {
    const after = available(deck.ids);
    const added = after.filter(r => !before.includes(r)), removed = before.filter(r => !after.includes(r));
    const count = role => after.filter(r => role.includes(r.role)).length;
    const roles = new Set(after.map(r=>r.role)).size;
    const current=new Set(after);
    const hasBoss=after.some(r=>r.role==='보스');
    candidates = eligible.filter(i=>!deck.selected.includes(i)).map(id=>{
      const selected=deck.selected.slice();
      selected[slot]=id;
      const next=build({selected,strategy:deck.strategy,goalId:deck.goalId});
      const recipes=available(next.ids);
      const added=recipes.filter(r=>!current.has(r)).length;
      const gain=recipes.length-after.length;
      const warning=[deck.goalId&&!next.goalId?'목표 해제':'',
        hasBoss&&!recipes.some(r=>r.role==='보스')?'보스 특화 제외':''].filter(Boolean).join(' · ');
      return {id,next,gain,added,lost:added-gain,warning,roles:new Set(recipes.map(r=>r.role))};
    }).sort((a,b)=>b.gain-a.gain||a.id-b.id);
    el('Slots').innerHTML = deck.selected.map((i,j)=>
      '<button data-slot="'+j+'" aria-pressed="'+(slot===j)+'">'+icon(i)+'<small>'+(100*deck.probabilities[i]).toFixed(2)+'%</small></button>'
    ).join('');
    el('Target').textContent = items[deck.selected[slot]].name+' 교체 ↓';
    filter();
    const hero = document.getElementById('heroJob')?.value;
    const combo = ({
      midas:'마이다스 · G4 이상 화력 강화',
      chronos:'크로노스 · 빠른 적 우선 공격',
      anansi:'아난시 · 다른 역할 2종을 나란히 배치',
      loki:'로키 · 조커 최대 4택'
    })[hero] || '판도라 추천 · 역할 3종 배치 시 피해 +1%';
    const rare = after.filter(r=>r.need.some(i=>deck.rare.includes(i)));
    // Never label a preview that drops the goal or a whole role as an upgrade.
    const best=candidates.find(c=>c.gain>0&&!c.warning&&
      after.every(r=>c.roles.has(r.role)));
    const changes = (title,rows,cls) => rows.length<=3
      ? '<div class="'+cls+'">'+title+' '+rows.length+' · '+(dishes(rows)||'없음')+'</div>'
      : '<details class="'+cls+'"><summary>'+title+' '+rows.length+' · '+dishes(rows.slice(0,2))+' 외</summary>'+dishes(rows.slice(2))+'</details>';
    const summary = (title,rows) => '<details><summary>'+title+' '+rows.length+'종</summary>'+dishes(rows)+'</details>';
    el('Stats').innerHTML =
      '<div class="pdCount">'+badge('menuStand')+'가능 '+after.length+'종 · 미발견 '+after.filter(r=>!recipeJournal.has(r.id)).length+'종</div>'+
      '<select id="pantryGoal" aria-label="목표 요리로 조합 맞추기"><option value="">'+(deck.goalId?'목표 해제 · 재료 유지':'목표 요리로 조합 맞추기')+'</option>'+goals+'</select>'+
      changes('추가',added,'pdGain')+changes('제외',removed,'pdLoss')+
      '<div class="pdRoles"><span>공격 '+count(['화력','광역','속사'])+'</span><span>방어 무시 '+count(['방깎'])+'</span><span>지원 '+count(['지원','경제'])+'</span>'+
      '<span>제어 '+count(['감속'])+'</span><span>보스 '+count(['보스'])+'</span><span>공중 미적용</span></div>'+
      (best?.gain>0?'<div class="pdGain">'+badge('serviceBell')+'조리 종류 확대 · '+names([deck.selected[slot]])+' → '+names([best.id])+' · 추가 '+best.added+' / 제외 '+best.lost+'</div>':'<div>이 칸은 유지해도 좋아요</div>')+
      '<div>'+combo+' · 가능 역할 '+roles+'종</div>'+
      '<div>만능 재료 · 희귀 재료 필요 요리 '+rare.length+'종</div>'+
      '<div>'+badge('pot')+'특산 '+names(deck.regional)+' / 희귀 '+names(deck.rare)+'</div>'+
      summary(badge('wok')+'전체 요리',after)+
      '<details><summary>'+badge('scale')+'재료 구성 · '+deck.ids.length+'종</summary>'+
      ['common','selected','regional','rare'].map((k,i)=>['기본','선택','특산','희귀'][i]+' '+Math.round(deck[k].reduce((n,id)=>n+deck.probabilities[id],0)*100)+'% · '+names(deck[k])).join('<br>')+
      '<br>'+badge('whisk')+'기본 제공 '+items.filter(a=>a.seasoning).map(a=>'<span class="pdBadge">'+ingredientArt(Number(a.id.slice(3)))+'</span>'+esc(a.name)).join(' ')+'</details>';
    const goal=pantryGoalRecipe(deck);
    if(goal){
      el('Goal').value=goal.id;
      const target=document.createElement('div');
      target.className='pdGain';
      target.textContent='전투 목표 · '+names(goal.need)+(goal.pantry?' ×2':'')+(deck.strategy!==active.strategy?' · '+strategies[deck.strategy]:'');
      const odds=pantryOpeningOdds(deck,goal);
      const pct=p=>(100*p).toFixed(p<.0001?5:p<.01?3:2)+'%';
      const details=document.createElement('details');
      details.id='pantryOpening';
      details.innerHTML='<summary>첫 패 완성 '+pct(odds.natural)+' · 교환 비교</summary>'+
        '일반 교환 포함 '+pct(odds.ordinary)+'<br>고급 교환권 포함 '+pct(odds.advanced)+
        '<br>프리미엄 교환권 포함 '+pct(odds.premium)+
        '<br>처음 받은 5장 기준 · 다시 돌리기 제외. 각 교환 수단이 있을 때 최대 한 번 사용한 누적 확률입니다.';
      el('Goal').after(target,details);
    }
    el('Goal').onchange=e=>{
      const r=pool.find(a=>a.id===e.target.value);
      if(!r)return reset(build({...deck,goalId:undefined}),'목표 해제 · 적용 전 미리보기');
      const next=pantryGoalDeck(deck,r);
      if(!next){
        const other=PANTRY_DATA.worlds.findIndex((_,i)=>pantryGoalDeck({...deck,world:i+1},r));
        const reason=other>=0?'현재 월드에서 불가 · W'+(other+1)+' 추천':'현재 편성 불가';
        note(reason);
        el('Goal').value=deck.goalId||'';
        return;
      }
      reset(next,r.name+' · 적용 전 미리보기');
    };
    el('Stats').scrollTop=0;
  }
  function reset(next,message) {
    deck=next;
    slot=0;
    el('Search').value=el('Filter').value='';
    paint();
    note(message);
  }
  el('Search').oninput=el('Filter').onchange=filter;
  el('Strategy').onchange=e=>{
    const strategy=e.target.value;
    if(!strategy)return;
    reset(build({strategy}),strategies[strategy]);
    e.target.value='';
  };
  el('Slots').onclick=e=>{
    const b=e.target.closest('[data-slot]');
    if(!b)return;
    slot=Number(b.dataset.slot);
    paint();
    note('아래 재료를 골라 교체');
    el('Slots').children[slot].focus({preventScroll:true});
  };
  el('Options').onclick=e=>{
    const b=e.target.closest('[data-swap]');
    if(!b)return;
    const choice=candidates.find(row=>row.id===Number(b.dataset.swap));
    if(!choice)return;
    note(items[deck.selected[slot]].name+' → '+items[choice.id].name+(choice.warning?' · '+choice.warning:''));
    deck=choice.next;
    el('Filter').value=el('Search').value='';
    paint();
    el('Slots').children[slot].focus({preventScroll:true});
  };
  el('Recent').onclick=()=>reset(active,'적용 중인 조합 복구');
  el('Save').onclick=()=>{
    try {
      localStorage.setItem(key(el('Preset').value),JSON.stringify(config()));
      note('조합 '+el('Preset').value+' 기기 저장 완료');
    } catch {note('기기 저장 실패')}
  };
  el('Load').onclick=()=>{
    let data;
    try {data=JSON.parse(localStorage.getItem(key(el('Preset').value)))}
    catch {return note('저장한 조합을 읽지 못했어요')}
    if(!data)return note('빈 저장 칸입니다');
    if(!Object.hasOwn(strategies,data.strategy)||!Array.isArray(data.selected)||data.selected.length!==6||
      new Set(data.selected).size!==6||!data.selected.every(i=>eligible.includes(i)))return note('저장한 조합을 확인해 주세요');
    reset(build(data),'현재 월드에 맞춰 불러옴');
  };
  el('Apply').onclick=()=>{
    if(window.commitPantryDeck(config()))modal.close();
    else note('적용 실패 · 다시 시도해 주세요');
  };
  el('Close').onclick=()=>modal.close();
  modal.onclose=()=>modal.remove();
  document.body.append(modal);
  paint();
  note('바꿀 칸과 새 재료를 선택');
  modal.showModal();
};
})();
