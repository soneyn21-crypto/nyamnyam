/* NyamNyam fruit-free beta support. Exact integration base: game.js SHA256
 * b1dad8c09f51eb8f2abc69e838a261ca7894f7906a08c15f0c03e60a937b7ab2.
 * Load as the LAST packed SC entry, after game/home/ftue/art modules and before
 * pkboot dispatches DOMContentLoaded. Original game.js stays byte-for-byte intact.
 * New test runs only; historical fruit runs retain their original rules.
 * Candidate economy for short beta play, NOT measured parity with fruit play.
 */
(function (root) {
  'use strict';
  if (root.NyamFruitlessBeta) return;
  const VERSION = 'fruitless-beta-r1';
  const KEY = 'defenseSupport';
  const RULES = Object.freeze({ period: 5, coinBase: 18, coinPerRound: 1.5,
    heroEnergy: 2, unitMana: 4, mergeManaBonus: 8, bossFraction: 0.02 });
  const config = root.NYAM_FRUITLESS_BETA || {};
  const api = root.NyamFruitlessBeta = {
    version: VERSION, rules: RULES, installed: false, reason: 'disabled',
    newRunsEnabled: config.newRunsEnabled !== false
  };
  if (config.enabled !== true) return;
  if (typeof BUILD_CFG === 'undefined' || BUILD_CFG.kind !== 'test') {
    api.reason = 'test-build-required'; return;
  }
  if (!config.expectedSaveNamespace || typeof NSX !== 'string' ||
      NSX !== config.expectedSaveNamespace || !/^[a-z0-9_-]+$/i.test(NSX)) {
    api.reason = 'save-namespace-mismatch'; return;
  }
  if (typeof newRun !== 'function' || typeof loadRun !== 'function' ||
      typeof logicStep !== 'function' || typeof suikaTick !== 'function' ||
      typeof drawPuzzle !== 'function' || typeof tutTick !== 'function' ||
      typeof myPS !== 'function' || typeof smartSum !== 'function') {
    throw new Error('Fruit-free beta must load after the original game modules.');
  }
  const original = { newRun, loadRun, logicStep, suikaTick, drawPuzzle,
    dropFruit, tutTick, myPS, smartSum,
    howPanel: typeof howPanel === 'function' ? howPanel : null,
    fruitPanel: typeof fruitPanel === 'function' ? fruitPanel : null };
  let restoring = false;
  const stats = () => typeof G !== 'undefined' && G && G.st && G.st[KEY];
  function active() {
    const s = stats();
    return !!(s && s.version === VERSION && !G.bench && !G.daily &&
      (!G.mode || G.mode === 'normal'));
  }
  function valid(s) {
    return !!(s && s.version === VERSION && Number.isFinite(s.elapsed) && s.elapsed >= 0 &&
      Number.isSafeInteger(s.pulses) && s.pulses >= 0 &&
      Math.floor((s.elapsed + 1e-7) / RULES.period) === s.pulses &&
      Number.isFinite(s.coinTotal) && s.coinTotal >= 0 &&
      Number.isFinite(s.lastCoin) && s.lastCoin >= 0);
  }
  function markNewRun() {
    G.st[KEY] = { version: VERSION, elapsed: 0, pulses: 0, coinTotal: 0, lastCoin: 0 };
  }
  function currentCoins() {
    const r = Math.max(1, Number(G.r) || 1);
    const oldFruitBonus = (typeof decoV === 'function' ? decoV('fruit') : 0) +
      (typeof themeV === 'function' ? themeV('fruit') : 0);
    return Math.max(1, Math.round((RULES.coinBase + r * RULES.coinPerRound) *
      (1 + Math.max(0, oldFruitBonus || 0))));
  }
  function supply(s) {
    const amount = currentCoins();
    G.coins += amount;
    s.coinTotal += amount; s.lastCoin = amount;
    G.en = Math.min(100, (G.en || 0) + RULES.heroEnergy);
    const mana = RULES.unitMana + (G.B && G.B.mm ? RULES.mergeManaBonus : 0);
    for (const c of G.cells) if (c) c.mana = Math.min(100, (c.mana || 0) + mana);
    // Same projectile/cannon resolution as the existing fruit-to-boss support.
    // No direct hp rewrite, new skill, free card unlock, or account reward.
    const boss = G.boss;
    if (boss && boss.hp > 0 && boss.mh > 0) {
      const target = ppos(boss.p);
      G.shots.push({ x: 200, y: JT + 52, t: boss, tx: target[0], ty: target[1],
        cannon: boss.mh * RULES.bossFraction, spd: 560, sz: 28, img: 'fxw_orb' });
    }
    if (typeof coinFly === 'function') coinFly(200, JT + 44, 1);
  }
  function tick(dt) {
    if (!active() || state !== 'play' || paused || G.phase !== 'wave' || G.r < 1 ||
        !Number.isFinite(dt) || dt <= 0 || dt > 1) return;
    const s = stats();
    // Saved in the existing G.st transaction together with the run's coins.
    // Combat time gives the same supplies per wave at 1x/2x/3x.
    s.elapsed += dt;
    const due = Math.floor((s.elapsed + 1e-7) / RULES.period);
    while (s.pulses < due) { s.pulses++; supply(s); }
  }
  function nextSeconds() {
    const s = stats();
    if (!s) return RULES.period;
    return Math.max(0, RULES.period - (s.elapsed - s.pulses * RULES.period));
  }
  function goalText() {
    const r = typeof goalRecipe === 'function' ? goalRecipe() : null;
    if (r && typeof U !== 'undefined' && U[r.k]) return '목표: ' + U[r.k].n;
    if (!(G.st.summons >= 2)) return '뽑기 버튼으로 친구를 2명 불러요';
    if (!(G.st.merges > 0)) return '같은 친구를 모아 한 단계 강하게!';
    return '친구를 모으고 나만의 신수를 조합해요';
  }
  function goalRect() { return { x: 32, y: JT + 122, w: 336, h: 42 }; }
  function drawSupport() {
    const s = stats(), next = nextSeconds();
    rr(6, PT, 388, 276 + EX, 24); cx.fillStyle = '#fff4df'; cx.fill();
    cx.lineWidth = 3; cx.strokeStyle = '#ffffff'; cx.stroke();
    drawPSkills();
    if (!G.boss) {
      label('기력 ' + Math.floor(G.en || 0), 176, 449, 13, '#765b99', 'left', 0);
      label('전투 지원', 365, 449, 13, '#9a6849', 'right', 0);
    }
    rr(20, JT + 5, 360, 100, 18); cx.fillStyle = '#ffffff'; cx.fill();
    fitImg('u_rw_coin', 49, JT + 31, 26);
    label('다음 보급 +' + currentCoins(), 71, JT + 29, 18, '#8b570c', 'left', 0);
    label(Math.ceil(next) + '초', 352, JT + 29, 17, '#ad7a35', 'right', 0);
    rr(36, JT + 51, 328, 9, 4); cx.fillStyle = '#f2e7d6'; cx.fill();
    const fill = Math.max(0, Math.min(1, 1 - next / RULES.period));
    if (fill > 0) { rr(36, JT + 51, 328 * fill, 9, 4); cx.fillStyle = '#ffb544'; cx.fill(); }
    label(s.pulses ? '이번 판 보급 코인 +' + s.coinTotal : '전투 중 코인과 기력이 자동으로 쌓여요',
      200, JT + 82, 13, '#8a7765', 'center', 0);
    const b = goalRect();
    rr(b.x, b.y, b.w, b.h, 14); cx.fillStyle = '#f9ddbc'; cx.fill();
    fitImg('u_rw_crown', b.x + 24, b.y + 21, 23);
    label('신수 조합 보기', 211, b.y + 21, 17, '#784c32', 'center', 0);
    label(goalText(), 200, JT + 185, 13, '#735b4c', 'center', 0);
    // This area grows on tall phones; the combat board and touch coordinates stay unchanged.
    if (JB - JT > 225) {
      label('친구는 끌어서 배치하고, 남길 재료는 잠글 수 있어요',
        200, JB - 26, 12, '#917b69', 'center', 0);
    }
    if (M.psk === 'jar') label('이번 전투 스킬: 얼음 땡', 200, JB - 9, 11, '#765b99', 'center', 0);
  }
  function skipFruitLesson() {
    if (active() && G.tutS === 2) { G.tutS = 3; G.tutT = 0; }
  }
  newRun = function () {
    const result = original.newRun.apply(this, arguments);
    if (!restoring && api.newRunsEnabled) markNewRun();
    return result;
  };
  loadRun = function (saved) {
    if (saved && saved.st && saved.st[KEY] && !valid(saved.st[KEY])) {
      throw new Error('이 진행 기록은 다른 베타 규칙이에요. 기록을 보존하고 최신 버전으로 열어 주세요.');
    }
    restoring = true;
    try { return original.loadRun.apply(this, arguments); }
    finally { restoring = false; }
  };
  suikaTick = function () { if (!active()) return original.suikaTick.apply(this, arguments); };
  dropFruit = function () { if (!active()) return original.dropFruit.apply(this, arguments); return false; };
  logicStep = function (dt) { tick(dt); return original.logicStep.apply(this, arguments); };
  drawPuzzle = function () { return active() ? drawSupport() : original.drawPuzzle.apply(this, arguments); };
  tutTick = function () {
    skipFruitLesson();
    const result = original.tutTick.apply(this, arguments);
    skipFruitLesson();
    return result;
  };
  myPS = function () {
    const selected = original.myPS.apply(this, arguments);
    // A jar-only ability has no target here. Use the existing free default skill
    // for THIS run without changing the player's permanent selected skill or level.
    return active() && selected && selected.id === 'jar' ? PSK.find(s => s.id === 'frz') : selected;
  };
  smartSum = function () {
    if (active() && !mergeCount() && G.coins < sumCost()) {
      toast('코인 모으는 중 · ' + Math.ceil(nextSeconds()) + '초 뒤 보급이 와요', 1.4);
      return;
    }
    return original.smartSum.apply(this, arguments);
  };
  if (original.howPanel) howPanel = function () {
    if (!active() && !(!G && api.newRunsEnabled)) return original.howPanel.apply(this, arguments);
    const wasPaused = paused;
    paused = true;
    show('<h2>냠냠디펜스 이렇게 해요</h2>' +
      '<p>보급과 몬스터 처치로 코인을 모아 <b>소환</b>을 눌러요. 같은 친구를 <b>끌어다 겹치면</b> 합쳐져요.</p>' +
      '<p>같은 친구를 합치고, 친구를 끌어서 자리를 바꿔요. 원하는 신수는 <b>조합</b>에서 확인해요.</p>' +
      '<p>기력이 차면 왼쪽 캐릭터의 큰 스킬을 쓸 수 있어요. 보스에게는 보급 지원탄도 날아가요.</p>' +
      '<p>적이 100마리 몫 쌓이면 전투가 끝나요. 보스는 20마리 몫이에요.</p>' +
      '<button class="b" id="fruitless_help_close">계속하기</button>');
    bind({ fruitless_help_close: () => { hide(); paused = state === 'play' ? false : wasPaused; } });
  };
  if (original.fruitPanel) fruitPanel = function () {
    if (active()) return howPanel();
    return original.fruitPanel.apply(this, arguments);
  };
  cv.addEventListener('pointerdown', function (event) {
    if (!active() || state !== 'play' || paused || drag ||
        (typeof PID !== 'undefined' && PID != null)) return;
    const point = toL(event), x = point[0], y = point[1];
    const bottom = Math.min.apply(null, BAR.map(b => b.y - 14));
    // Keep hero/skill controls above JT and all original bottom/top buttons.
    if (y < JT - 3 || y >= bottom) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const b = goalRect();
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (typeof au === 'function') au();
      recipePanel();
    }
  }, { capture: true, passive: false });
  api.active = active;
  api.inspect = () => ({ active: active(), version: VERSION,
    support: stats() ? JSON.parse(JSON.stringify(stats())) : null,
    nextSeconds: nextSeconds(), namespace: NSX });
  api.installed = true; api.reason = 'ready';
})(typeof window !== 'undefined' ? window : globalThis);
