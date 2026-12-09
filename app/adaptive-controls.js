/* Adaptive normal-defense controls. Load after game/home/fruitless/first-journey.
 * The combat adapter calls refresh(layout) once per draw pass.
 * No timer, simulation tick, account write or additional canvas input handler.
 */
(function (root) {
  'use strict';
  if (root.NyamAdaptiveControls) return;
  const api = root.NyamAdaptiveControls = { version: 'adaptive-controls-r1', refresh, coinAnchor };
  const controls = {}, parts = {};
  let layer = null, lastLayout = null, lastLayoutKey = '', lastPaint = -Infinity;
  let cachedCoinAnchor = null, coinAnchorDirty = true, lastBig = null;

  function active() {
    const fruitless = root.NyamFruitlessBeta;
    return !!(root.NyamAdaptiveCombat && root.NyamAdaptiveCombat.active() &&
      typeof G !== 'undefined' && G && !G.bench && !G.daily && (!G.mode || G.mode === 'normal') &&
      fruitless && typeof fruitless.active === 'function' && fruitless.active() &&
      typeof state !== 'undefined' && state === 'play');
  }
  function overlayOpen() { return !!(typeof ov !== 'undefined' && ov && ov.classList.contains('on')); }
  function gestureOpen() {
    return !!((typeof drag !== 'undefined' && drag) ||
      (typeof aiming !== 'undefined' && aiming) || (typeof PID !== 'undefined' && PID != null));
  }
  function actionable() { return !!(active() && layer && !layer.hidden && lastLayout && lastLayout.supported && !paused && !overlayOpen() && !gestureOpen()); }
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }
  function text(el, value) { value = String(value == null ? '' : value); if (el.textContent !== value) el.textContent = value; }
  function attr(el, name, value) { value = String(value); if (el.getAttribute(name) !== value) el.setAttribute(name, value); }
  function pos(el, rect) {
    el.hidden = !rect;
    if (!rect) return;
    el.style.left = rect.x + 'px'; el.style.top = rect.y + 'px';
    el.style.width = rect.width + 'px'; el.style.height = rect.height + 'px';
  }
  function mount() {
    if (layer) return;
    layer = element('section', 'nyac-layer'); layer.id = 'nyam_adaptive_controls';
    layer.hidden = true; layer.setAttribute('aria-label', '전투 조작');
    parts.hud = element('div', 'nyac-panel nyac-hud'); layer.appendChild(parts.hud);
    parts.operations = element('div', 'nyac-panel nyac-operations'); layer.appendChild(parts.operations);
    parts.status = element('div', 'nyac-status');
    const upper = element('div', 'nyac-status-upper'), lower = element('div', 'nyac-status-lower');
    parts.round = element('strong', 'nyac-round'); parts.weight = element('span', 'nyac-weight');
    parts.coins = element('strong', 'nyac-coins'); upper.append(parts.round, parts.weight, parts.coins);
    parts.map = element('span', 'nyac-map'); parts.time = element('span', 'nyac-time');
    lower.append(parts.map, parts.time); parts.status.append(upper, lower);
    parts.bossBar = element('span', 'nyac-boss-bar'); parts.bossFill = element('i');
    parts.bossBar.appendChild(parts.bossFill); parts.status.appendChild(parts.bossBar); layer.appendChild(parts.status);
    parts.info = element('div', 'nyac-info'); parts.title = element('strong', 'nyac-info-title');
    parts.hint = element('span', 'nyac-info-hint'); parts.detail = element('span', 'nyac-info-detail');
    parts.info.append(parts.title, parts.hint, parts.detail); layer.appendChild(parts.info);
    const defs = [
      ['speed', '배속', '', 'spd'], ['pause', 'Ⅱ', '', 'pau'],
      ['summon', '소환', '', 'sum'], ['recipe', '조합', '', 'myth'],
      ['skill', '기술', '', 'skill'], ['more', '더 보기', '', 'more'],
      ['history', '전투력', '', 'syn'], ['help', '방법', '첫 안내', 'help']
    ];
    defs.forEach(([key, title, sub, action]) => {
      const button = element('button', 'nyac-button nyac-' + key); button.type = 'button';
      button.id = 'nyac_' + key; button.setAttribute('data-action', action);
      const titleEl = element('strong', 'nyac-button-title', title), subEl = element('small', 'nyac-button-sub', sub);
      button.append(titleEl, subEl);
      // Native button click is also keyboard activation. Do not also dispatch on pointerdown.
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        if (!actionable()) return;
        if (typeof au === 'function') au();
        dispatch(action);
        refresh(lastLayout, true);
      });
      // The legacy window shortcut prevents Space's default action. Keep native
      // button keyboard activation here, and board shortcuts outside the controls.
      button.addEventListener('keydown', event => { if (event.key !== 'Escape') event.stopPropagation(); });
      layer.appendChild(button); controls[key] = { button, title: titleEl, sub: subEl };
    });
    document.body.appendChild(layer);
    if (document.fonts && document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', () => { coinAnchorDirty = true; });
    }
  }
  function dispatch(action) {
    if (action === 'skill') return castPS(myPS(), 'manual');
    if (action === 'help') return howPanel();
    if (action === 'more') return morePanel();
    return barTap(action);
  }
  function ownedMenu(owner) {
    return active() && G === owner.run && M === owner.meta && PROF === owner.profile &&
      paused && overlayOpen() && ov.querySelector('.pn') === owner.panel && !gestureOpen();
  }
  function morePanel() {
    // Preserve the original save-status, continue, settings and leave confirmations.
    pausePanel();
    const panel = ov.querySelector('.pn');
    if (!panel || !paused || !overlayOpen()) return;
    const owner = { run: G, meta: M, profile: PROF, panel };
    const box = element('section', 'nyac-more'); box.id = 'nyac_more_tools';
    box.appendChild(element('h3', '', '전투 조작'));
    const grid = element('div', 'nyac-more-grid'); box.appendChild(grid);
    function option(id, title, action, resumeFirst) {
      const b = element('button', 'b nyac-menu-button', title); b.id = 'nyac_menu_' + id; b.type = 'button';
      b.addEventListener('click', event => {
        event.stopPropagation();
        if (!ownedMenu(owner)) return;
        if (resumeFirst !== false) resume();
        action(); refresh(lastLayout, true);
      });
      grid.appendChild(b); return b;
    }
    option('auto', '자동 뽑기 ' + (G.auto ? '끄기' : '켜기'), () => barTap('auto'));
    if(globalThis.NyamAdaptiveCombat?.active?.())option('hero_move',pilotState().manual?'영웅 수동 → 자동':'영웅 자동 → 수동',()=>{
      pilotStop();const s=pilotState();s.manual=!s.manual;s.scan=0;
      toast(s.manual?'아래 이동선을 누르거나 좌우로 끌어 보세요':'영웅이 자동으로 이동합니다');
    });
    option('merge', '모두 합성 · ' + mergeCount() + '쌍', () => barTap('all'));
    option('power', '전투력·시너지', () => barTap('syn'));
    option('upgrade', '이번 판 강화', () => upgPanel());
    const gr = goalRecipe(), target = gr && U[gr.k] ? U[gr.k].n : '조합에서 선택할 수 있어요';
    box.appendChild(element('p', 'nyac-more-note', '목표 신수 · ' + target));
    box.appendChild(element('p', 'nyac-more-note', '처치 ' + fmt(G.kills || 0) + ' · 소환 ' + (G.st.summons || 0) +
      ' · 합성 ' + (G.st.merges || 0) + ' · 기력 ' + Math.floor(G.en || 0)));
    box.appendChild(element('p', 'nyac-more-note', '자동 기력 기술 ' + (M.autoPS ? '켜짐' : '꺼짐') +
      ' · 자동 중 조합 ' + ({ auto: '자동', off: '하지 않음', ask: '확인' }[M.autoCraft] || '확인') +
      ' · 아래 설정에서 바꿀 수 있어요.'));
    const energySkill = myPS();
    box.appendChild(element('p', 'nyac-more-note', skillHudCopy(energySkill, psReady(energySkill), Math.ceil((G.pcd || {})[energySkill.id] || 0), G.en, M.autoPS, 100, false).detail));
    const job = myJob();
    if (job && Array.isArray(job.sk)) {
      const skills = element('div', 'nyac-more-grid'); box.appendChild(element('h3', '', '캐릭터의 자동 기술')); box.appendChild(skills);
      const description = element('p', 'nyac-more-note', '기술을 누르면 설명과 남은 시간을 볼 수 있어요.');
      description.id = 'nyac_job_description'; description.setAttribute('role', 'status');
      description.setAttribute('aria-live', 'polite'); box.appendChild(description);
      job.sk.slice(0, 3).forEach((skill, index) => {
        const b = element('button', 'b gray nyac-menu-button', skill.n); b.type = 'button';
        b.id = 'nyac_menu_job_' + index;
        b.addEventListener('click', event => {
          event.stopPropagation(); if (!ownedMenu(owner)) return;
          const cd = Math.max(0, (G.hs3 || [])[index] || 0);
          text(description, skill.n + ' · ' + skill.d + (cd > 0 ? ' · ' + Math.ceil(cd) + '초 남음' : ' · 곧 사용!'));
        });
        skills.appendChild(b);
      });
    }
    const journey = root.NyamFirstJourney, view = journey && journey.inspect();
    if (view && view.ownsRun && view.current && !view.current.skipped && !view.current.ended) {
      option('skip', '첫 안내 건너뛰기', () => {
        if (journey.skip()) toast('첫 안내를 껐어요 · 방법에서 다시 켤 수 있어요.', 1.8);
      });
    }
    if (journey) option('replay', '첫 안내 다시보기', () => journey.replay());
    const heading = panel.querySelector('h2'); panel.insertBefore(box, heading ? heading.nextSibling : panel.firstChild);
  }
  function journeyView(skill, ready, cd) {
    const j = root.NyamFirstJourney && root.NyamFirstJourney.inspect();
    if (!j || !j.ownsRun || !j.current || j.current.skipped || j.current.ended) return null;
    const tip=root.NyamFirstJourney.lessonHint?.();if(tip&&j.current.step!=='summon')return tip;if (j.current.step === 'summon') return { target: 'summon', title: '1/3 · 첫 친구 부르기',
      hint: G.coins >= sumCost() ? '소환을 누르고, 같은 친구를 끌어다 겹쳐요.' : '전투 중 보급으로 코인을 모아요.' };
    if (j.current.step === 'goal') return { target: 'recipe', title: '2/3 · 신수 살펴보기', hint: '조합을 열어 필요한 친구를 봐요.' };
    const hasTargets = j.current.step === 'skill' && G.mons.some(targetable);
    if (j.current.step === 'skill') return { target: ready && !M.autoPS && hasTargets ? 'skill' : null,
      title: '3/3 · 캐릭터의 큰 기술', hint: cd > 0 ? skill.n + ' · ' + cd + '초 뒤 준비돼요.' :
        M.autoPS ? (ready ? '적이 있으면 자동으로 사용해요.' : '기력을 모으면 자동으로 사용해요.') :
          ready ? (hasTargets ? '적이 모였어요. 기술 버튼을 눌러요.' : '적이 오면 기술을 눌러요.') : '기력 ' + Math.floor(G.en || 0) + '/' + skill.cost + ' · 전투하며 모아요.' };
    return null;
  }
function skillHudCopy(skill,ready,cd,energy,auto,width,big){
 const en=Math.max(0,Math.floor(energy||0)),cost=skill.cost,wait=Math.max(0,Math.ceil(cd||0));
 const status=wait>0?'대기':ready?'준비':'충전';
 const compact=!Number.isFinite(width)||width<65||(big&&width<76);
 return {title:compact?'기술':'기술 '+status,sub:compact?status:wait?wait+'초':en+'·소모'+cost,detail:skill.n+' · '+(wait?wait+'초 뒤 준비':ready?'사용 가능':'기력 부족')+' · 현재 기력 '+en+' · 소모 '+cost+(auto?' · 자동 사용 켜짐':' · 자동 사용 꺼짐'),compact,status};
}
  function paint() {
    const skill = myPS(), ready = psReady(skill), cd = Math.ceil((G.pcd || {})[skill.id] || 0);
    const pairs = mergeCount(), cost = sumCost(), weight = monWeight();
    const next = root.NyamFruitlessBeta.inspect().nextSeconds;
    const gr = goalRecipe(), can = RECIPES.filter(r => !r.hid && recipeOK(r) && canCraft(r)).length;
    const guide = journeyView(skill, ready, cd);
    if (lastBig !== !!M.big) { lastBig = !!M.big; coinAnchorDirty = true; layer.classList.toggle('nyac-big', lastBig); }
    text(parts.round, G.phase === 'pre' ? '준비' : G.r + 'R'); attr(parts.round, 'aria-label', '라운드 ' + G.r);
    text(parts.weight, '적 ' + weight + '/100'); attr(parts.weight, 'aria-label', '위험도 ' + weight + '/100');
    const coinText = fmt(G.coins);
    if (parts.coins.textContent !== coinText) coinAnchorDirty = true;
    text(parts.coins, coinText); attr(parts.coins, 'aria-label', '코인 ' + coinText);
    layer.classList.toggle('nyac-danger', weight >= 80);
    const boss = G.boss && G.boss.hp > 0 ? G.boss : null;
    const bossRatio = boss && boss.mh > 0 ? Math.max(0, Math.min(1, boss.hp / boss.mh)) : 0;
    const map = MAPS[mapOf(Math.max(1, G.r))];
    text(parts.map, boss ? boss.boss.n + ' · ' + Math.ceil(bossRatio * 100) + '%' : map.n);
    text(parts.time, (paused ? '멈춤 · ' : G.phase === 'pre' ? '출발 ' : '') + Math.ceil(Math.max(0, G.wt || 0)) + '초');
    if (parts.bossBar.hidden !== !boss) parts.bossBar.hidden = !boss;
    const bossWidth = bossRatio * 100 + '%';
    if (parts.bossFill.style.width !== bossWidth) parts.bossFill.style.width = bossWidth;
    text(controls.speed.title, speed + '×'); text(controls.speed.sub, '배속');
    attr(controls.speed.button, 'aria-label', '현재 ' + speed + '배속, 누르면 배속 변경');
    attr(controls.pause.button, 'aria-label', '일시정지와 저장 상태 확인');
    text(controls.summon.sub, pairs ? '합칠 짝 ' + pairs + ' · ' + cost : '코인 ' + cost);
    attr(controls.summon.button, 'aria-label', '소환, 코인 ' + cost + ', 합칠 짝 ' + pairs);
    text(controls.recipe.sub, can ? can + '개 가능' : gr ? '연성 ' + Math.floor(G.fg || 0) + '%' : '신수 보기');
    const skillCopy = skillHudCopy(skill, ready, cd, G.en, M.autoPS, lastLayout.controls.skill && lastLayout.controls.skill.width, M.big);
    text(controls.skill.title, skillCopy.title);
    text(controls.skill.sub, skillCopy.sub);
    attr(controls.skill.button, 'aria-label', skillCopy.detail);
    attr(controls.skill.button, 'title', skillCopy.detail);
    attr(controls.skill.button, 'data-skill-copy', skillCopy.compact ? 'compact' : 'full');
    controls.skill.button.classList.toggle('nyac-ready', ready);
    text(controls.more.sub, G.auto ? '자동 켜짐' : '자동·강화');
    text(controls.history.sub, fmt(battlePower()));
    text(parts.title, guide ? guide.title : gr && U[gr.k] ? '목표 · ' + U[gr.k].n : '친구를 모아 신수를 조합해요');
    text(parts.hint, guide ? guide.hint : '다음 보급 ' + Math.ceil(next) + '초 · 기력 ' + Math.floor(G.en || 0));
    text(parts.detail, '다음 보급 ' + Math.ceil(next) + '초 · ' + (G.auto ? '자동 뽑기 켜짐' : '친구를 끌어서 배치해요'));
    attr(parts.info, 'title', parts.title.textContent + ' / ' + parts.hint.textContent);
    Object.keys(controls).forEach(key => controls[key].button.classList.toggle('nyac-guide', !!guide && guide.target === key));
  }
  function refresh(layout, force) {
    lastLayout = layout || null;
    if (!active() || !layout || !layout.supported) { if (layer && !layer.hidden) layer.hidden = true; return; }
    mount(); if (layer.hidden) layer.hidden = false;
    const key = JSON.stringify([layout.orientation, layout.regions, layout.controls]);
    if (key !== lastLayoutKey) {
      lastLayoutKey = key;
      coinAnchorDirty = true;
      layer.setAttribute('data-orientation', layout.orientation);
      pos(parts.hud, layout.regions.hud); pos(parts.status, layout.regions.hudStatus);
      pos(parts.operations, layout.regions.operations); pos(parts.info, layout.regions.operationsInfo);
      parts.info.classList.toggle('nyac-info-compact', layout.regions.operationsInfo.height < 72);
      Object.keys(controls).forEach(name => pos(controls[name].button, layout.controls[name]));
      force = true;
    }
    const blocked = !actionable();
    Object.keys(controls).forEach(name => {
      if (controls[name].button.disabled !== blocked) controls[name].button.disabled = blocked;
    });
    layer.classList.toggle('nyac-paused', !!paused || overlayOpen());
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (force || now - lastPaint >= 100 || now < lastPaint) { lastPaint = now; paint(); }
  }
  function coinAnchor() {
    if (!layer || layer.hidden || !active()) return null;
    if (coinAnchorDirty || !cachedCoinAnchor) {
      const r = parts.coins.getBoundingClientRect();
      if (!r || !(r.width > 0) || !(r.height > 0)) return null;
      cachedCoinAnchor = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      coinAnchorDirty = false;
    }
    return { x: cachedCoinAnchor.x, y: cachedCoinAnchor.y };
  }
  api.inspect = () => ({ mounted: !!layer, visible: !!layer && !layer.hidden,
    actionable: actionable(), orientation: lastLayout && lastLayout.orientation,
    controls: Object.keys(controls) });
})(typeof window !== 'undefined' ? window : globalThis);

/* T008 07 display-only settings: original sndPanel called exactly once. */
(function(root){
'use strict';
function fruitlessSettings(stateName,api){
 if(!api||api.installed!==true)return false;
 if(stateName==='home')return api.newRunsEnabled===true;
 if(stateName==='play'&&typeof api.active==='function')return api.active()===true;
 return false;
}
function arrangeSettings(panel,fruitless,doc){
 if(!panel||!panel.querySelector('#vb')||!panel.querySelector('#vs')||!panel.querySelector('#x'))return false;
 const top=id=>{let n=panel.querySelector('#'+id);while(n&&n.parentNode!==panel)n=n.parentNode;return n};
 const groups=[
 ['소리',['vb','vs','vc_ui','vc_hit','vc_big','rm_on','rm_pick','mu']],
 ['화면',['ps_fancy','um_g','g_auto','bg_','shk_','fls_','wm','dn_all','fl_d','pfm']],
 ['조작',['vib_','rdy_','or_5','ac_ask','aps','fd_dn']]];
 const optional=new Set(['rm_on','rm_pick']);
 for(const [,ids] of groups)for(const id of ids)if(!optional.has(id)&&!top(id))return false;
 const close=top('x'),save=top('svm'),preset=top('ps_fancy');
 const headings=Array.from(panel.children).filter(n=>n.tagName==='H2'),title=headings[0];
 if(!close||!save||!title)return false;
 if(panel.querySelector('#ny07_controls_heading'))return true;
 const presetNote=preset.nextElementSibling,isPresetNote=!!(presetNote&&presetNote.tagName==='P'&&presetNote.textContent.includes('내 설정'));
 const label=title.querySelector('.jl')||title;label.textContent='설정';
 if(label.hasAttribute('data-t'))label.setAttribute('data-t','설정');
 panel.classList.add('ny07-settings');
 for(const h of headings.slice(1))h.remove();
 const handled=new Set();
 for(const [name,ids] of groups){
   const heading=doc.createElement('h3');heading.className='ny07-setting-heading';heading.textContent=name;
   if(name==='조작')heading.id='ny07_controls_heading';
   panel.insertBefore(heading,close);
   for(const id of ids){
     const node=top(id);if(!node||handled.has(node))continue;
     handled.add(node);panel.insertBefore(node,close);
     if(id==='ps_fancy'&&isPresetNote)panel.insertBefore(presetNote,close);
     // Only audited fruit-only rows. Retain legacy values, DOM nodes and handlers.
     if(id==='fd_dn'||id==='fl_d'){node.classList.toggle('ny07-legacy-hidden',fruitless);node.hidden=fruitless}
   }
 }
 if(fruitless){
   const a=top('vc_hit').querySelector('.t');
   if(a)for(const n of Array.from(a.childNodes))if(n.nodeType===3&&n.textContent.includes('전투·간식'))n.textContent=n.textContent.replace('전투·간식','전투');
   const v=top('vib_').querySelector('small');
   if(v)v.textContent=v.textContent.replace('보스·큰 간식·궁극기','보스·궁극기');
 }
 const marker=doc.createElement('p');marker.id='ny07_hand_pending';marker.className='ny07-hand-note';
 marker.textContent='조작 손 · 이 버전에는 아직 연결되지 않았어요.';
 const h=panel.querySelector('#ny07_controls_heading');
 panel.insertBefore(marker,h.nextElementSibling);panel.insertBefore(save,close);
 placeHand(panel);return true;
}
function placeHand(panel){
 const marker=panel.querySelector('#ny07_hand_pending'),hand=panel.querySelector('#nyac_hand_settings');
 if(!marker||!marker.parentNode)return false;
 if(!hand||!hand.querySelector('#nyac_hand_right')||!hand.querySelector('#nyac_hand_left')){marker.hidden=false;return false}
 if(marker.nextElementSibling!==hand)marker.parentNode.insertBefore(hand,marker.nextElementSibling);
 marker.hidden=true;return true;
}
function installSettings(root){
 if(typeof sndPanel!=='function'||root.Nyam07Settings)return;
 const original=sndPanel;
 root.Nyam07Settings={version:'skill-settings-r01',arrange:arrangeSettings};
 sndPanel=function(){
   const result=original.apply(this,arguments),panel=ov.querySelector('.pn');
   if(arrangeSettings(panel,fruitlessSettings(state,root.NyamFruitlessBeta),document)){
     // Also handles the existing B2 owner wrapper adding its original hand controls after this call.
     Promise.resolve().then(()=>{if(ov.querySelector('.pn')===panel&&panel.isConnected)placeHand(panel)});
   }
   return result;
 };
}
installSettings(root);
})(typeof window!=='undefined'?window:globalThis);
