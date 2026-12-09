/* NyamNyam first journey, 2026-12-08. Add after fruitless-beta.js in packed SC.
 * Test fruitless NEW normal runs only. No account/run/save/economy writes.
 * Existing TUT is suppressed only for this session's explicitly owned new run.
 * Timers never complete a step. All original calls retain this/args/return/error.
 */
(function (root) {
  'use strict';
  if (root.NyamFirstJourney) return;
  const api = root.NyamFirstJourney = {
    version: 'first-journey-beta-r1', installed: false, reason: 'disabled', observerErrors: 0
  };
  if (root.NYAM_FIRST_JOURNEY === false) return;
  if (typeof BUILD_CFG === 'undefined' || BUILD_CFG.kind !== 'test' ||
      !root.NyamFruitlessBeta || !root.NyamFruitlessBeta.installed ||
      !root.NYAM_FRUITLESS_BETA || typeof NSX !== 'string' ||
      root.NYAM_FRUITLESS_BETA.expectedSaveNamespace !== NSX) {
    api.reason = 'fruitless-test-build-required'; return;
  }
  if (typeof newRun !== 'function' || typeof loadRun !== 'function' ||
      typeof play !== 'function' || typeof summon !== 'function' ||
      typeof recipePanel !== 'function' || typeof castPS !== 'function' ||
      typeof tutTick !== 'function' || typeof drawTut !== 'function' ||
      typeof endRun !== 'function' || typeof howPanel !== 'function' ||
      typeof deckPanel !== 'function' || typeof cardPanel !== 'function') {
    api.reason = 'modules-missing'; return;
  }
  const original = { newRun, loadRun, play, summon, recipePanel, castPS,
    tutTick, drawTut, endRun, howPanel, deckPanel, cardPanel };
  const optedOut = new WeakSet(), finished = new WeakSet();
  let journey = null, quietRun = null, last = null, restoring = 0, armedFor = null, pendingNew = null;
  function safe(fn) { try { return fn(); } catch (_) { api.observerErrors++; } }
  function owner(j) { return !!(j && j.meta === M && j.profile === PROF); }
  function eligible() {
    return !!(G && !G.resumed && !G.daily && !G.bench &&
      (!G.mode || G.mode === 'normal') && root.NyamFruitlessBeta.active());
  }
  function owns() { return !!(owner(journey) && journey.run === G && eligible()); }
  function suppressesLegacy() {
    return owns() || !!(owner(quietRun) && quietRun.run === G && eligible());
  }
  function guiding() { return owns() && !journey.skipped; }
  function describe(j) {
    return j ? { step: j.step, skipped: j.skipped, ended: j.ended,
      events: j.events.slice(), nextRunStarted: !!j.nextRunStarted } : null;
  }
  function event(id) {
    if (!journey.events.includes(id)) journey.events.push(id);
  }
  function begin() {
    quietRun = null;
    journey = { run: G, meta: M, profile: PROF, step: 'summon',
      skipped: false, ended: false, events: [], nextRunStarted: false };
  }
  function skip() {
    if (!guiding()) return false;
    journey.skipped = true;
    optedOut.add(M);
    return true;
  }
  function replay() {
    if (state === 'play' && eligible()) {
      begin(); hide(); paused = false;
      return 'current-new-run';
    }
    // Restored runs and legacy fruit runs keep their existing tutorial/rules.
    armedFor = { meta: M, profile: PROF };
    return 'next-new-run';
  }
  function skipRect() { return { x: 296, y: JT + 7, w: 78, h: 44 }; }
  function goalRect() { return { x: 32, y: JT + 122, w: 336, h: 42 }; }
  function model() {
    if (!guiding() || state !== 'play' || paused) return null;
    const s = journey.step;const tip=api.lessonHint?.();if(tip&&s!=='summon')return {title:tip.title,lines:[tip.hint],rect:goalRect()};
    if (s === 'summon') {
      const ready = G.coins >= sumCost();
      return { title: '1/3 · 첫 친구 부르기',
        lines: ready ? ['아래 소환을 눌러요.', '같은 친구를 끌어다 겹치면 합쳐져요.'] :
          ['코인이 모이면 소환을 눌러요.', '전투 중 보급과 처치로 코인을 모아요.'],
        rect: BAR.find(b => b.id === 'sum') };
    }
    if (s === 'goal') return { title: '2/3 · 신수 살펴보기',
      lines: ['신수 조합 보기를 눌러요.', '필요한 친구를 보고 닫으면 돼요.'], rect: goalRect() };
    if (s === 'skill') {
      const skill = myPS(), en = Math.floor(G.en || 0), cd = Math.ceil((G.pcd || {})[skill.id] || 0);
      const ready = psReady(skill);
      return { title: '3/3 · 캐릭터의 큰 기술',
        lines: cd > 0 ? [skill.n + ' · ' + cd + '초 뒤 준비돼요.', '준비되면 왼쪽 캐릭터를 눌러요.'] :
          ready ? [M.autoPS ? skill.n + ' 준비! 자동 발동이 켜져 있어요.' : skill.n + ' 준비! 왼쪽 캐릭터를 눌러요.', '기력 ' + skill.cost + '을 써서 전투를 도와요.'] :
            ['기력 ' + en + '/' + skill.cost + ' · 전투하며 모아요.', '친구를 더 부르며 기력을 모아요.'],
        circle: ready ? { x: PSX[0] + 24, y: PSY, r: 32 } : null };
    }
    return null;
  }
  function drawGuide() {
    const m = model();
    if (!m) return;
    const b = skipRect();
    cx.save();
    try {
      // Reuses the fruitless support card; never covers the board or action text.
      rr(20, JT + 4, 360, 101, 18); cx.fillStyle = '#fff8e9'; cx.fill();
      cx.strokeStyle = '#f4ae51'; cx.lineWidth = 2; cx.stroke();
      label(m.title, 34, JT + 25, 16, '#754c32', 'left', 0);
      m.lines.forEach((line, i) => label(line, 34, JT + 59 + i * 24, 14, '#664c40', 'left', 0));
      rr(b.x, b.y, b.w, b.h, 12); cx.fillStyle = '#f1e5d1'; cx.fill();
      label('건너뛰기', b.x + b.w / 2, b.y + b.h / 2, 13, '#6d6254', 'center', 0);
      if (m.rect) {
        const r = m.rect;
        rr(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 17);
        cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.stroke();
        cx.strokeStyle = '#ec8b26'; cx.lineWidth = 3; cx.stroke();
      } else if (m.circle) {
        const c = m.circle;
        cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.stroke();
        cx.strokeStyle = '#ec8b26'; cx.lineWidth = 3; cx.stroke();
      }
    } finally { cx.restore(); }
  }
  function panelCard(id, title, text, button, action) {
    const panel = ov && ov.querySelector('.pn');
    if (!panel || document.getElementById(id)) return;
    const section = document.createElement('section');
    section.id = id;
    section.style.cssText = 'margin:10px 0;padding:12px 14px;border:2px solid #efbc70;border-radius:16px;background:#fff8e9;text-align:left;color:#664c40';
    const heading = document.createElement('strong'); heading.textContent = title;
    const description = document.createElement('p'); description.className = 'sm'; description.textContent = text;
    section.appendChild(heading); section.appendChild(description);
    if (button) {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'b yel';
      btn.id = id + '_button'; btn.textContent = button;
      btn.style.cssText = 'min-height:44px;white-space:normal';
      btn.onclick = action; section.appendChild(btn);
    }
    const titleNode = panel.querySelector('h2');
    panel.insertBefore(section, titleNode ? titleNode.nextSibling : panel.firstChild);
  }
  function resultGuide() {
    if (!guiding() || state !== 'over' || !journey.ended) return;
    panelCard('nyam_journey_result', '다음 한 걸음 · 카드 성장 살펴보기',
      '전투 결과를 확인하고, 보유 카드의 강화 조건을 살펴봐요. 재료가 부족해도 다시 도전할 수 있어요.',
      '카드 성장 보기', () => { if (guiding() && state === 'over') deckPanel(); });
  }
  function deckGuide() {
    if (!guiding() || !journey.ended) return;
    event('deck-opened'); journey.step = 'growth';
    panelCard('nyam_journey_deck', '카드를 하나 눌러 보세요',
      '카드 상세에서 조각과 진주, 강화 조건을 볼 수 있어요. 지금은 카드를 확인하기만 해도 괜찮아요.');
  }
  function cardGuide(k) {
    if (!guiding() || !journey.ended || !Array.isArray(M.un) || !M.un.includes(k)) return;
    event('growth-viewed'); journey.step = 'next';
    panelCard('nyam_journey_card', '확인했으면 한 판 더!',
      '강화는 필요한 조각과 진주가 있을 때 할 수 있어요. 홈의 출발에서 다시 도전하며 친구와 재료를 모아요.',
      '확인했어요 · 홈으로', () => { if (guiding()) home(); });
  }
  function helpGuide() {
    if (!root.NyamFruitlessBeta.newRunsEnabled) return;
    if (G && !root.NyamFruitlessBeta.active()) return;
    panelCard('nyam_journey_help', '첫 안내 다시보기',
      (state === 'play' && eligible() ? '현재 판에서 첫 친구 부르기부터 다시 알려 드려요. ' :
        '다음 새 일반전에서 조작을 하나씩 알려 드려요. 이어하기 기록은 그대로예요. ') +
        '왼쪽 캐릭터의 기력 기술과 신수 카드의 고유 기술은 서로 달라요.',
      state === 'play' && eligible() ? '이 판에서 다시보기' : '다음 새 판에서 안내', () => {
        const mode = replay();
        if (mode === 'next-new-run') {
          const button = document.getElementById('nyam_journey_help_button');
          if (button) { button.textContent = '다음 새 판 안내 켜짐'; button.disabled = true; }
        }
      });
  }
  newRun = function () {
    const previous = journey;
    const result = original.newRun.apply(this, arguments);
    safe(() => {
      if (restoring) return;
      // newDaily/newTower also call newRun before setting their mode. Decide in play.
      pendingNew = { run: G, previous };
      journey = null; quietRun = null;
    });
    return result;
  };
  loadRun = function () {
    restoring++;
    try { return original.loadRun.apply(this, arguments); }
    finally { restoring--; }
  };
  play = function () {
    const result = original.play.apply(this, arguments);
    safe(() => {
      if (pendingNew) {
        const pending = pendingNew;
        pendingNew = null;
        if (pending.run === G && eligible()) {
          const previous = pending.previous;
          if (owner(previous) && previous.ended) {
            previous.nextRunStarted = true;
            if (!previous.events.includes('next-run-started')) previous.events.push('next-run-started');
            last = describe(previous); finished.add(M);
          }
          if (G.startR === 1) {
            const armed = owner(armedFor);
            if (armed || ((M.runs || 0) < 1 && !M.tut && !optedOut.has(M) && !finished.has(M))) begin();
            if (armed) armedFor = null;
          }
          // Read existing run count after reload; do not revive the timer lesson
          // on a returning player's NEW fruitless normal run. No save flag write.
          if (!journey && ((M.runs || 0) > 0 || optedOut.has(M) || finished.has(M))) {
            quietRun = { run: G, meta: M, profile: PROF };
          }
        }
      }
      if (journey && (!owner(journey) || journey.run !== G || !eligible())) journey = null;
      if (quietRun && (!owner(quietRun) || quietRun.run !== G || !eligible())) quietRun = null;
    });
    return result;
  };
  summon = function () {
    const before = safe(() => guiding() ? { run: G, n: G.st.summons || 0 } : null);
    const result = original.summon.apply(this, arguments);
    safe(() => {
      if (before && guiding() && before.run === G && G.st.summons > before.n && journey.step === 'summon') {
        event('summoned'); journey.step = 'goal';stepA(lesson());
      }
    });
    return result;
  };
  recipePanel = function () {
    const result = original.recipePanel.apply(this, arguments);
    safe(() => {
      if (guiding() && (journey.step === 'goal'||lesson()) && ov.classList.contains('on') &&
          document.getElementById('ronly') && document.getElementById('call')) {
        event('recipe-opened'); if(!lesson())journey.step = 'skill';
      }
    });
    return result;
  };
  castPS = function (skill, source) {
    const before = safe(() => guiding() ? { run: G, en: G.en || 0,
      cd: (G.pcd || {})[skill.id] || 0, ult: G.ult } : null);
    const result = original.castPS.apply(this, arguments);
    safe(() => {
      if (before && guiding() && before.run === G && (journey.step === 'skill'||lesson()) &&
          before.en >= skill.cost && before.cd <= 0 && G.en === before.en - skill.cost &&
          G.pcd && G.pcd[skill.id] > 0 && G.ult && G.ult !== before.ult && G.ult.s === skill) {
        event('skill-used');
        event(source === 'auto' ? 'skill-auto-used' : source === 'manual' ? 'skill-manual-used' : 'skill-source-unknown'); journey.step = 'battle';const l=lesson();if(l){l.skill=true;stepA(l)}
        toast('기술 사용! 친구를 더 모으며 기록에 도전해요.', 2);
      }
    });
    return result;
  };
  tutTick = function () {
    if (safe(suppressesLegacy)) return;
    return original.tutTick.apply(this, arguments);
  };
  drawTut = function () {
    if (safe(suppressesLegacy)) { safe(drawGuide); return; }
    return original.drawTut.apply(this, arguments);
  };
  endRun = function () {
    const before = safe(() => guiding() && state === 'play' ? G : null);
    const result = original.endRun.apply(this, arguments);
    safe(() => {
      if (before && guiding() && G === before && state === 'over' && document.getElementById('h')) {
        journey.ended = true; journey.step = 'result'; event('result-shown'); finished.add(M); resultGuide();
      }
    });
    return result;
  };
  howPanel = function () {
    const result = original.howPanel.apply(this, arguments);
    safe(helpGuide); return result;
  };
  deckPanel = function () {
    const result = original.deckPanel.apply(this, arguments);
    safe(() => { if (document.getElementById('rec') && document.getElementById('x')) deckGuide(); });
    return result;
  };
  cardPanel = function (k) {
    const result = original.cardPanel.apply(this, arguments);
    safe(() => { if (document.getElementById('lvup') && document.getElementById('x')) cardGuide(k); });
    return result;
  };
  // Document capture runs before the fruitless canvas capture listener, which owns this region.
  document.addEventListener('pointerdown', function (e) {
    if (e.target !== cv || !guiding() || state !== 'play' || paused || drag ||
        (typeof PID !== 'undefined' && PID != null) || !model()) return;
    const p = toL(e), b = skipRect();
    if (p[0] < b.x || p[0] > b.x + b.w || p[1] < b.y || p[1] > b.y + b.h) return;
    e.preventDefault(); e.stopImmediatePropagation(); skip();
    toast('첫 안내를 껐어요 · 방법에서 다시 켤 수 있어요.', 1.8);
  }, { capture: true, passive: false });
  // No inventory, currency, save, combat RNG or crafting calls in this rehearsal.
  const lessons=new WeakMap();
  function lesson(){
    if(!guiding()||state!=='play'||G.startR!==1||(M.runs||0)>0||G.resumed||G.bench||G.daily||G.mode==='tower')return null;
    if(!lessons.has(G))lessons.set(G,{picked:0,done:false,skip:false,result:null,source:null,skill:false});
    return lessons.get(G);
  }
  function pair(){
    const l=lesson();if(!l||l.result||l.skip)return null;
    for(let i=0;i<G.cells.length;i++){
      const a=G.cells[i];if(!a||a.lock||U[a.k]?.g!==0)continue;
      for(let j=i+1;j<G.cells.length;j++){const b=G.cells[j];if(b&&!b.lock&&b.k===a.k)return [i,j]}
    }
    return null;
  }
  function stepA(l){
    if(!l)return;
    if(l.done||l.skip)journey.step=l.skill?'battle':'skill';
    else if(l.result)journey.step='goal';
    else if(G.st.summons)journey.step='merge';
  }
  api.lessonHint=()=>{
    const l=lesson();if(!l||l.done||l.skip)return null;
    if(l.result)return {target:'recipe',title:'합성 성공 · '+U[l.result].n,hint:'신수 조합을 열고 연습 재료 3개를 눌러 보세요.'};
    const p=pair();
    return p?{target:null,title:U[G.cells[p[0]].k].n+' 두 친구를 합쳐요',hint:'금빛 칸에서 다른 금빛 칸으로 끌어요. 추가 코인 0'}:
      {target:'summon',title:'같은 평범 친구 두 명을 찾아요',hint:'짝이 없으면 조합에서 신수 연습을 먼저 해도 돼요.'};
  };
  api.paintPair=()=>{
    const p=pair();if(!p)return;
    cx.save();try{
      const [a,b]=p.map(i=>cellC(i));
      cx.lineWidth=3;cx.strokeStyle='#8d4907';cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.stroke();
      for(const [x,y] of [a,b]){
        cx.beginPath();cx.arc(x,y,21,0,Math.PI*2);cx.strokeStyle='#623b16';cx.lineWidth=5;cx.stroke();cx.strokeStyle='#ffdd47';cx.lineWidth=3;cx.stroke();
      }
    }finally{cx.restore()}
  };
  const oldMerge=mergeAt;
  mergeAt=function(from,to,source){
    const run=G,a=G.cells[from],b=G.cells[to],watch=a&&b&&a.k===b.k&&!a.lock&&!b.lock&&U[a.k]?.g===0;
    const ret=oldMerge.apply(this,arguments);
    safe(()=>{
      const l=lesson(),k=G.cells[to]?.k;
      if(!watch||!l||run!==G||G.cells[from]||G.cells[to]===b||U[k]?.g!==1)return;
      event('merge-success');event(source==='drag'?'merge-manual':'merge-assisted');
      if(!l.result){l.result=k;l.source=source==='drag'?'직접':'일괄';toast(l.source+' 합성 성공 · '+U[k].n,1.6)}
      stepA(l);
    });return ret;
  };
  api.practice=()=>safe(()=>{
    const box=document.getElementById('firstPractice'),l=lesson(),run=G;
    const r=RECIPES.find(x=>x.k==='u40'&&!x.hid);
    if(!box||!l||!r||l.skip||r.need.length!==3)return;
    function paint(){
      if(run!==G||lesson()!==l||document.getElementById('firstPractice')!==box)return;
      const cards=r.need.map(k=>M.un.includes(k)),on=r.need.map(k=>G.cells.find(c=>c?.k===k));
      const locked=on.filter(c=>c?.lock).length,missing=on.filter(c=>!c).length,short=Math.max(0,r.c-G.coins);
      const why=[!recipeOK(r)&&'결과 카드 필요',missing&&('전장 재료 '+missing+'명 부족'),short&&(short+'코인 부족')].filter(Boolean);
      const count=[0,1,2].filter(i=>l.picked&(1<<i)).length;
      box.style.cssText='background:#fff4d4;color:#432e20;padding:10px;border-radius:14px;margin:6px 0;text-align:center;font-size:14px;line-height:1.4';
      box.innerHTML=`<strong>신수 연습 · ${U[r.k].n}</strong><div>가상 재료만 사용해요. 실제 획득·비용·보상 없음</div>
      <div style="display:flex;gap:4px;margin:7px 0">${r.need.map((k,i)=>`<button type="button" id="fp${i}" style="flex:1;min-width:0;padding:5px 1px;border:1px solid #bc9041;border-radius:10px;background:${l.picked&(1<<i)?'#ccf3cd':'white'};color:#312219;font-size:13px;word-break:keep-all" ${l.picked&(1<<i)?'disabled':''}><span id="fpArt${i}" style="display:block"></span>${U[k].n}<br><b>${l.picked&(1<<i)?'✓ 배치':'＋ 놓기'}</b><br>카드 ${cards[i]?'있음':'없음'}<br>전장 ${on[i]?(on[i].lock?'잠금':'있음'):'없음'}</button>`).join('')}</div>
      <div aria-live="polite">${l.done?'<span id="fpResult"></span><b>연습 완료 · '+U[r.k].n+' 미리보기</b>':'재료를 하나씩 눌러요 · '+count+'/3'}</div>
      <div>첫 실제 신수 조합 목표 R6 · R5~7 권장, 늦으면 R8~9에도 도전해요. 연습은 제외돼요.</div><div>강화 전 조합비 ${r.c}코인을 남겨 두세요.</div><div>실제 조합 · 결과 카드 ${M.un.includes(r.k)?'있음':'없음'} · ${G.coins}/${r.c}코인</div>
      <div>${why.join(' · ')||'아래 실제 조합 목록에서 확인하세요'} · 재료 자리 사용${locked?' · 잠긴 재료 소비 주의':''}</div>
      <button class="b mint" id="fpExit" style="margin-top:6px;min-height:42px">${l.done?'전투로 돌아가기':'연습 건너뛰기'}</button>`;
      r.need.forEach((k,i)=>{
        slot('fpArt'+i,ucv(k,38));
        document.getElementById('fp'+i).onclick=()=>{
          if(!paused||run!==G||lesson()!==l||document.getElementById('firstPractice')!==box||l.done||l.skip||(l.picked&(1<<i)))return;
          l.picked|=1<<i;
          if(l.picked===7){l.done=true;event('preview-completed');stepA(l)}
          paint();
          const art=document.getElementById('fpResult');
          if(art&&!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)art.firstChild?.animate?.([{transform:'translateY(8px) scale(.74)',filter:'brightness(1.7)'},{transform:'translateY(-3px) scale(1.07)'},{transform:'none'}],{duration:430});
        };
      });
      if(l.done)slot('fpResult',ucv(r.k,68));
      document.getElementById('fpExit').onclick=()=>{
        if(run!==G||lesson()!==l||document.getElementById('firstPractice')!==box)return;
        if(!l.done){l.skip=true;event('preview-skipped')}
        stepA(l);document.getElementById('ok')?.click();
      };
    }
    paint();
  });
  api.skip = skip;
  api.replay = replay;
  api.inspect = () => ({ installed: api.installed, ownsRun: owns(), suppressesLegacy: suppressesLegacy(),
    current: describe(journey), last, armed: owner(armedFor), view: model() });
  api.installed = true; api.reason = 'ready';
})(typeof window !== 'undefined' ? window : globalThis);
