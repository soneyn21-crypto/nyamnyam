import {
  WILD, ingredients, rawIngredients, ingredientGrades, grades, gradePower, recipes, evaluateHand, drawIngredient,
  STAGE_ATTEMPTS, STAGE_COIN_GRANT, HOLD_COST, supplyPrice, supplyAvailable,
  battleSpeed, mergedUnit, enemyTypes, waveEnemy, waveSize, loopPosition, fieldHeight,
} from './rules.mjs';

const $ = id => document.getElementById(id);
const ui = Object.fromEntries([
  'auto-place', 'speed', 'ai-speed-label', 'battle-mode', 'player-speed', 'ai-speed', 'ai-speed-setting', 'pause', 'kitchen',
  'ai-board', 'ai-grid', 'ai-enemies', 'ai-effects', 'ai-enemy-count', 'ai-coins', 'defeat-title',
  'economy', 'supply-note', 'best', 'wave', 'boss-label', 'enemy-count', 'coins', 'grid', 'enemies', 'effects',
  'battle-note', 'hold-note', 'preview', 'hand', 'slots', 'roll', 'reroll', 'rerolls', 'cook',
  'joker-offer', 'joker-choices', 'joker-slots', 'joker-ingredient', 'joker-ingredient-select',
  'joker-ingredient-note', 'joker-ingredient-back', 'joker-ingredient-confirm', 'joker-wild', 'joker-gold', 'joker-coins',
  'defeat', 'result-text', 'restart', 'merge-dialog', 'merge-preview', 'merge-skip', 'merge-cancel', 'merge-confirm',
].map(id => [id, $(id)]));
const MAX_ENEMIES = 40;
const MAX_HELD = 4;
const REPEAT_TAP_MS = 250;
const JOKER_COINS = 6;
const placementOrder = [7, 12, 6, 8, 11, 13, 2, 17, 1, 3, 16, 18, 5, 9, 10, 14, 0, 4, 15, 19];
const WAVE_SECONDS = 15;
const FINAL_WAVE = 5;
const FINAL_WAVE_SECONDS = 45;
const STEP = 1 / 60;
const WAITING = '재료를 돌려 첫 요리를 준비하세요.';

function sprite(id) {
  const img = new Image();
  img.src = `assets/${id}.webp`;
  img.alt = '';
  img.draggable = false;
  return img;
}

function button(className, parent) {
  const node = document.createElement('button');
  node.className = className;
  node.type = 'button';
  parent.append(node);
  return node;
}

const cells = Array.from({ length: 20 }, (_, index) => {
  const node = button('cell', ui.grid);
  node.dataset.cell = index;
  node.addEventListener('click', () => chooseCell(index));
  node.addEventListener('pointerdown', event => startDrag(event, index));
  return node;
});
const slots = Array.from({ length: 5 }, (_, index) => {
  const node = button('slot', ui.slots);
  const symbol = document.createElement('span');
  symbol.className = 'symbol';
  symbol.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  const rarity = document.createElement('small');
  node.append(symbol, label, rarity);
  node.addEventListener('click', () => toggleHold(index));
  return { node, symbol, label, rarity };
});

let best = 0;
let state;
let opponent;
let paused = false;
let accumulated = 0;
let drag;
let mergeRequest;
let skipMergePreview = false;
let ignorePointerClickUntil = 0;
const shineTimers = new WeakMap();

function createRun(enemyLayer, effectLayer) {
  const economy = ui.economy.value;
  return {
    phase: 'empty', wave: 1, active: false, over: false, economy,
    coins: economy === 'stage' ? STAGE_COIN_GRANT : 0,
    attempts: STAGE_ATTEMPTS, firstSupply: true,
    elapsed: 0, spawned: 0, kills: 0, killCoins: 0, enemies: [], units: Array(cells.length).fill(null),
    joker: null, jokerSlot: null, gold: false, bossJokers: 0, lastJokerWave: 0,
    items: Array(slots.length).fill(null), held: Array(slots.length).fill(false),
    holdTapTimes: Array(slots.length).fill(-Infinity), spinning: new Set(),
    selected: null, pending: null, hand: null, enemyLayer, effectLayer,
  };
}

function reset() {
  state = createRun(ui.enemies, ui.effects);
  const versus = ui['battle-mode'].value === 'ai';
  opponent = versus ? createRun(ui['ai-enemies'], ui['ai-effects']) : null;
  ui['ai-board'].hidden = !versus;
  ui['ai-speed-setting'].hidden = !versus;
  ui['ai-enemies'].replaceChildren();
  ui['ai-effects'].replaceChildren();
  renderOpponent();
  setPaused(false);
  showSpeed();
  accumulated = 0;
  ui['battle-mode'].disabled = false;
  cancelMerge();
  drag = null;
  ignorePointerClickUntil = 0;
  ui.enemies.replaceChildren();
  ui.effects.replaceChildren();
  ui.defeat.hidden = true;
  ui.economy.disabled = false;
  ui['battle-note'].textContent = WAITING;
  renderBoard();
  renderKitchen();
  renderCounters();
}

function renderCounters() {
  ui.best.textContent = best || '—';
  ui.wave.textContent = state.wave;
  ui.coins.textContent = state.coins;
  renderSupply();
  ui['enemy-count'].textContent = state.enemies.length;
  ui['enemy-count'].parentElement.classList.toggle('danger', state.enemies.length >= 30);
  if (opponent) {
    setText(ui['ai-enemy-count'], opponent.enemies.length);
    setText(ui['ai-coins'], opponent.coins);
  }
  ui['boss-label'].hidden = state.wave % 5 !== 0 && !state.enemies.some(enemy => enemy.id === 'boss');
}

function setText(node, value) {
  if (node.textContent !== String(value)) node.textContent = value;
}

const heldCount = () => state.held.filter(Boolean).length;
const rollPrice = reroll => supplyPrice(state.economy, state.firstSupply, reroll ? heldCount() : 0);

function toggleHold(index) {
  if (state.over || state.wave < 2 || state.phase !== 'ready' || !!state.joker) return;
  const now = performance.now();
  if (now - state.holdTapTimes[index] < REPEAT_TAP_MS) return;
  state.holdTapTimes[index] = now;
  if (!state.held[index] && heldCount() >= MAX_HELD) {
    ui['hold-note'].textContent = '한 번에 최대 4개까지 고정할 수 있어요.';
    return;
  }
  if (!state.held[index] && state.coins < rollPrice(true) + HOLD_COST) {
    ui['hold-note'].textContent = '재료를 더 고정할 코인이 부족해요.';
    return;
  }
  state.held[index] = !state.held[index];
  renderKitchen();
}

function canSupply(reroll) {
  return !state.over && !state.joker && state.phase === (reroll ? 'ready' : 'empty') &&
    supplyAvailable(state.economy, state.attempts, state.coins, rollPrice(reroll));
}

function renderSupply() {
  const price = reroll => `${rollPrice(reroll)}코인`;
  ui.roll.disabled = !canSupply(false);
  ui.reroll.disabled = !canSupply(true);
  setText(ui.roll, `돌리기 · ${price(false)}`);
  setText(ui.rerolls, price(true));
  setText(ui['supply-note'], state.economy === 'kills'
    ? `처치 코인 ${state.killCoins}개 자동 수령 · 잔액 내 반복 공급`
    : `이번 웨이브 공급 ${state.attempts}/${STAGE_ATTEMPTS}회 남음`);
}

function renderSlots() {
  const canHold = state.wave >= 2 && state.phase === 'ready' && !state.over && !state.joker;
  slots.forEach(({ node, symbol, label, rarity }, index) => {
    const item = state.items[index];
    const spinning = state.spinning.has(index);
    const [name, icon, , grade] = ingredients[item] ?? ['빈 칸', '·'];
    const detail = grade === undefined ? '' : ` · 원재료 ${ingredientGrades[grade]}`;
    node.title = name + detail;
    rarity.textContent = spinning || grade === undefined ? '' : ingredientGrades[grade];
    symbol.textContent = spinning ? '↻' : icon;
    label.textContent = spinning ? '돌리는 중' : state.held[index] ? `🔒 ${name}` : name;
    node.setAttribute('aria-label', `${index + 1}번 칸, ${label.textContent}${detail}`);
    if (canHold) node.setAttribute('aria-pressed', state.held[index]);
    else node.removeAttribute('aria-pressed');
    node.disabled = !canHold;
    node.classList.toggle('held', state.held[index]);
    node.classList.toggle('gold', !spinning && item === WILD);
    node.classList.toggle('rolling', spinning);
  });
}

function renderKitchen() {
  renderSlots();
  const advanced = state.wave >= 2;
  const hand = state.hand;
  const recipe = hand?.recipe ?? recipes.at(-1);
  ui.preview.textContent = hand && state.phase === 'ready'
    ? `${recipe.name} · ${recipe.stage ?? '완성 요리'} · ${grades[0]} · 공격력 +${hand.bonus}%`
    : state.pending ? `${state.pending.recipe.name} 배치 대기` : '재료를 돌려 요리를 확인하세요.';
  ui.hand.hidden = !hand || state.phase !== 'ready';
  ui.hand.textContent = hand ? `${hand.hand} · 공격력 +${hand.bonus}%${hand.golden ? ' · 황금 조커' : ''}${hand.substitutions.length ? ` · 만능 → ${hand.substitutions.map(item => ingredients[item][0]).join(', ')}` : ''}` : '족보 · 재료를 돌려 확인';
  ui.reroll.hidden = !advanced;
  ui.cook.disabled = state.over || state.phase !== 'ready' || !!state.joker;
  ui['joker-offer'].hidden = !state.joker || state.over;
  ui['hold-note'].hidden = !advanced || state.phase !== 'ready';
  ui['hold-note'].textContent = `고정 ${heldCount()}/${MAX_HELD} · 다시 돌릴 때 ${heldCount() * HOLD_COST}코인 (칸당 ${HOLD_COST})`;
  renderSupply();
}

function renderBoard() {
  const full = state.units.every(Boolean);
  ui.grid.classList.toggle('placing', !!state.pending);
  state.units.forEach((unit, index) => {
    const node = cells[index];
    const chosen = index === state.selected;
    node.classList.toggle('occupied', !!unit);
    node.classList.toggle('chosen', chosen);
    node.classList.toggle('replaceable', full && chosen);
    node.disabled = state.over;
    node.replaceChildren();
    let name = `${Math.floor(index / 5) + 1}행 ${index % 5 + 1}열, 빈 칸`;
    if (unit) {
      const stars = document.createElement('span');
      stars.textContent = '★'.repeat(unit.grade + 1);
      stars.setAttribute('aria-hidden', 'true');
      name = `${unit.recipe.name} · ${grades[unit.grade]} · 족보 공격력 +${unit.bonus}%`;
      node.append(sprite(unit.recipe.art ?? unit.recipe.id), stars);
    }
    node.setAttribute('aria-label', name);
    node.title = name;
  });
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function roll(reroll) {
  if (!canSupply(reroll)) return;
  const run = state;
  run.coins -= rollPrice(reroll);
  if (run.economy === 'stage') run.attempts--;
  run.firstSupply = false;
  ui.economy.disabled = true;
  ui['battle-mode'].disabled = true;
  const indices = run.items.map((_, index) => index).filter(index => !run.held[index]);
  run.phase = 'rolling';
  run.spinning = new Set(indices);
  renderKitchen();
  renderCounters();
  for (const index of indices) {
    await delay(165);
    if (state !== run || run.over) return;
    run.items[index] = drawIngredient();
    run.spinning.delete(index);
    renderSlots();
  }
  run.hand = evaluateHand(run.items, run.gold);
  run.phase = 'ready';
  if (run.lastJokerWave !== run.wave &&
      (run.wave === 1 || run.bossJokers || run.hand.id === 'full-house' || run.hand.id === 'five-kind')) {
    if (run.bossJokers) run.bossJokers--;
    run.lastJokerWave = run.wave;
    run.joker = 'offer';
    renderJokerChoices();
  }
  run.holdTapTimes.fill(-Infinity);
  renderKitchen();
  showHandEffect();
  if (!run.active) ui['battle-note'].textContent = run.joker
    ? '조커를 고른 뒤 첫 요리를 시작하세요.' : '요리를 눌러 첫 요리몬을 만드세요.';
}

function renderJokerChoices() {
  const choosingSlot = state.joker === 'wild';
  const choosingIngredient = state.joker === 'ingredient';
  ui['joker-choices'].hidden = choosingSlot || choosingIngredient;
  ui['joker-ingredient'].hidden = !choosingIngredient;
  ui['joker-slots'].hidden = !choosingSlot;
  ui['joker-slots'].replaceChildren();
  if (!choosingSlot) return;
  state.items.forEach((item, index) => {
    const choice = button('', ui['joker-slots']);
    choice.textContent = ingredients[item][1];
    choice.setAttribute('aria-label', `${index + 1}번 칸 ${ingredients[item][0]}`);
    choice.disabled = state.held[index];
    choice.addEventListener('click', () => {
      if (state.over || state.joker !== 'wild' || state.held[index]) return;
      state.jokerSlot = index;
      state.joker = 'ingredient';
      ui['joker-ingredient-select'].value = String(state.items[index]);
      renderJokerChoices();
      previewJokerIngredient();
      ui['joker-ingredient-select'].focus();
    });
  });
  const back = button('', ui['joker-slots']);
  back.textContent = '취소';
  back.addEventListener('click', () => {
    state.joker = 'offer';
    renderJokerChoices();
    ui['joker-wild'].focus();
  });
  ui['joker-slots'].querySelector('button:not(:disabled)').focus();
}

function previewJokerIngredient() {
  if (state.joker !== 'ingredient') return;
  const item = Number(ui['joker-ingredient-select'].value);
  const { recipe, hand, bonus } = evaluateHand(state.items.map((current, index) => index === state.jokerSlot ? item : current));
  ui['joker-ingredient-note'].textContent = `${recipe.name} · ${hand} · 공격력 +${bonus}%`;
  ui['joker-ingredient-confirm'].disabled = item === state.items[state.jokerSlot];
}

for (const [index, [name, icon]] of rawIngredients.entries()) {
  ui['joker-ingredient-select'].add(new Option(`${icon} ${name}`, index));
}
ui['joker-ingredient-select'].addEventListener('change', previewJokerIngredient);
ui['joker-ingredient-back'].addEventListener('click', () => {
  if (state.over || state.joker !== 'ingredient') return;
  state.jokerSlot = null;
  state.joker = 'wild';
  renderJokerChoices();
});
ui['joker-ingredient-confirm'].addEventListener('click', () => {
  if (state.over || state.joker !== 'ingredient' || ui['joker-ingredient-confirm'].disabled) return;
  state.items[state.jokerSlot] = Number(ui['joker-ingredient-select'].value);
  finishJoker();
});

function finishJoker() {
  state.joker = null;
  state.jokerSlot = null;
  state.hand = evaluateHand(state.items, state.gold);
  renderKitchen();
  renderCounters();
  ui.cook.focus();
}

ui['joker-wild'].addEventListener('click', () => {
  if (state.over || state.joker !== 'offer') return;
  state.joker = 'wild';
  renderJokerChoices();
});
ui['joker-gold'].addEventListener('click', () => {
  if (state.over || state.joker !== 'offer') return;
  state.gold = true;
  finishJoker();
});
ui['joker-coins'].addEventListener('click', () => {
  if (state.over || state.joker !== 'offer') return;
  state.coins += JOKER_COINS;
  finishJoker();
});

function showHandEffect() {
  if (state.wave < 2) return;
  slots.forEach(({ node }, index) => {
    clearTimeout(shineTimers.get(node));
    node.classList.remove('shine');
    void node.offsetWidth;
    node.classList.add('shine');
    shineTimers.set(node, setTimeout(() => node.classList.remove('shine'), 670));
    effect(sprite('coin'), 'flying-coin', .34 + .08 * index, .53, (index - 2) * 12);
  });
}

function cook() {
  if (ui.cook.disabled) return;
  const { recipe, bonus } = state.hand;
  state.pending = { recipe, bonus, grade: 0, cooldown: 0 };
  state.phase = 'placing';
  state.selected = null;
  if (ui['auto-place'].checked) {
    const empty = placementOrder.find(index => !state.units[index]);
    if (empty !== undefined) {
      place(empty);
      if (!ui.roll.disabled) ui.roll.focus({ preventScroll: true });
      return;
    }
  }
  ui['battle-note'].textContent = state.units.every(Boolean)
    ? '배치판이 가득 찼어요. 바꿀 유닛을 두 번 눌러 교체하세요.'
    : `${recipe.name}을 배치할 칸을 누르세요.`;
  renderKitchen();
  renderBoard();
}

function place(index) {
  if (state.units[index]) {
    if (!state.units.every(Boolean)) return;
    if (state.selected !== index) {
      state.selected = index;
      ui['battle-note'].textContent = `${state.units[index].recipe.name} 교체 · 같은 칸을 한 번 더 누르세요.`;
      renderBoard();
      return;
    }
  }
  const { recipe } = state.pending;
  state.units[index] = state.pending;
  state.pending = null;
  state.selected = null;
  state.phase = 'empty';
  state.items.fill(null);
  state.held.fill(false);
  state.hand = null;
  state.gold = false;
  if (!state.active) {
    startWave(state, 1);
    if (opponent) {
      startWave(opponent, 1);
      playAiTurn(opponent);
    }
    ui.pause.disabled = false;
  }
  ui['battle-note'].textContent = `${recipe.name} 배치 완료 · 같은 등급끼리 합성할 수 있어요.`;
  renderKitchen();
  renderBoard();
}

function moveOrMerge(from, to) {
  const source = state.units[from];
  const target = state.units[to];
  if (!source || from === to) return;
  const result = target && mergedUnit(source, target);
  if (target && !result) {
    ui['battle-note'].textContent = '같은 등급끼리만 합성할 수 있어요. 전설은 최고 등급이에요.';
    return;
  }
  if (!target) {
    state.units[to] = source;
    state.units[from] = null;
    ui['battle-note'].textContent = `${source.recipe.name} 이동 완료.`;
    return;
  }
  const request = { from, to, source, target, result };
  if (skipMergePreview) {
    applyMerge(request);
    return;
  }
  mergeRequest = request;
  ui['merge-skip'].checked = false;
  ui['merge-preview'].replaceChildren(
    sprite(result.recipe.art ?? result.recipe.id),
    `${result.recipe.name} · ${grades[result.grade]} · 족보 공격력 +${result.bonus}%`,
  );
  ui['merge-dialog'].showModal();
}

function applyMerge({ from, to, source, target, result }) {
  if (state.over || state.pending || state.units[from] !== source || state.units[to] !== target) return;
  state.units[to] = result;
  state.units[from] = null;
  ui['battle-note'].textContent = `${result.recipe.name} · ${grades[result.grade]} 등급으로 합성!`;
  const [x, y] = unitPosition(to);
  effect(sprite('coin'), 'flying-coin', x, y);
}

function cancelMerge() {
  mergeRequest = null;
  if (ui['merge-dialog'].open) ui['merge-dialog'].close();
}

ui['merge-cancel'].addEventListener('click', cancelMerge);
ui['merge-dialog'].addEventListener('cancel', event => {
  event.preventDefault();
  cancelMerge();
});
ui['merge-confirm'].addEventListener('click', () => {
  if (!mergeRequest) return;
  skipMergePreview = ui['merge-skip'].checked;
  applyMerge(mergeRequest);
  cancelMerge();
  renderBoard();
});

function chooseCell(index) {
  if (state.over || performance.now() < ignorePointerClickUntil) return;
  if (state.pending) return place(index);
  const from = state.selected;
  if (from === index) state.selected = null;
  else if (from !== null) {
    moveOrMerge(from, index);
    state.selected = null;
  } else if (state.units[index]) {
    state.selected = index;
    const { recipe, grade } = state.units[index];
    ui['battle-note'].textContent = `${recipe.name} · ${grades[grade]} 선택됨. 이동하거나 합성할 칸을 누르세요.`;
  }
  renderBoard();
}

function startDrag(event, index) {
  if (event.button !== 0 || drag || state.over || state.pending || !state.units[index]) return;
  drag = { from: index, id: event.pointerId, x: event.clientX, y: event.clientY };
  event.currentTarget.setPointerCapture(event.pointerId);
}

ui.grid.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId) return;
  const { from, x, y } = drag;
  drag = null;
  if (Math.hypot(event.clientX - x, event.clientY - y) < 8) return;
  ignorePointerClickUntil = performance.now() + 250;
  const destination = document.elementFromPoint(event.clientX, event.clientY)?.closest('.cell');
  if (destination && ui.grid.contains(destination)) moveOrMerge(from, Number(destination.dataset.cell));
  state.selected = null;
  renderBoard();
});
ui.grid.addEventListener('lostpointercapture', event => {
  if (drag?.id === event.pointerId) drag = null;
});

function unitPosition(index) {
  return [.16 + (index % 5 + .5) * .68 / 5, (.20 + (Math.floor(index / 5) + .5) * .60 / 4) * fieldHeight];
}

function position(node, x, y) {
  node.style.left = `${x * 100}%`;
  node.style.top = `${y / fieldHeight * 100}%`;
}

function effect(node, className, x, y, drift = 0, layer = ui.effects) {
  node.className = className;
  node.style.setProperty('--drift', `${drift}px`);
  position(node, x, y);
  layer.append(node);
  setTimeout(() => node.remove(), 660);
}

function startWave(run, number) {
  run.active = true;
  run.wave = number;
  run.elapsed = 0;
  run.spawned = 0;
  if (number > 1 && run.economy === 'stage') {
    run.attempts = STAGE_ATTEMPTS;
    run.coins += STAGE_COIN_GRANT;
  }
  if (run !== state) return;
  if (number > 1) {
    ui['battle-note'].textContent = number === 2
      ? '재료를 고정하고 다시 돌릴 수 있어요.'
      : number === FINAL_WAVE ? '보스 등장! 45초 안에 남은 적을 모두 처치하세요.' : '새 웨이브가 시작됐어요.';
  }
  best = Math.max(best, number);
  renderKitchen();
  renderCounters();
}

function renderOpponent() {
  if (!opponent) return;
  ui['ai-grid'].replaceChildren(...opponent.units.map(unit => {
    const node = document.createElement('div');
    node.className = unit ? 'cell occupied' : 'cell';
    if (unit) {
      node.title = `${unit.recipe.name} · ${grades[unit.grade]}`;
      node.append(sprite(unit.recipe.art ?? unit.recipe.id));
      const stars = document.createElement('span');
      stars.textContent = '★'.repeat(unit.grade + 1);
      node.append(stars);
    }
    return node;
  }));
}

function playAiTurn(run) {
  const price = supplyPrice(run.economy, run.firstSupply);
  if (!supplyAvailable(run.economy, run.attempts, run.coins, price)) return;
  run.coins -= price;
  if (run.economy === 'stage') run.attempts--;
  run.firstSupply = false;
  const items = slots.map(() => drawIngredient());
  let hand = evaluateHand(items);
  if (run.lastJokerWave !== run.wave &&
      (run.wave === 1 || run.bossJokers || hand.id === 'full-house' || hand.id === 'five-kind')) {
    if (run.bossJokers) run.bossJokers--;
    run.lastJokerWave = run.wave;
    if (hand.bonus >= 70) hand = evaluateHand(items, true);
    else run.coins += JOKER_COINS;
  }
  const unit = { recipe: hand.recipe, bonus: hand.bonus, grade: 0, cooldown: 0 };
  const baseIndex = run.units.findIndex(placed => placed?.grade === 0);
  const emptyIndex = run.units.indexOf(null);
  if (baseIndex >= 0) run.units[baseIndex] = mergedUnit(unit, run.units[baseIndex]);
  else run.units[emptyIndex >= 0 ? emptyIndex : 0] = unit;
  renderOpponent();
}

function spawn(run) {
  const id = waveEnemy(run.wave, run.spawned++);
  const type = enemyTypes[id];
  const early = run.wave <= 5 ? .55 + .09 * run.wave : 1; // 대표 지시 20261210: 초반 라운드는 튜토리얼 연장선, 난이도 완화
  const health = Math.round((35 + 10 * run.wave ** 1.38) * type.health * early);
  const node = document.createElement('div');
  node.className = `enemy ${id}`;
  node.title = type.name;
  const hpBar = document.createElement('progress');
  hpBar.max = health;
  hpBar.value = health;
  node.append(sprite(id), hpBar);
  const [x, y] = loopPosition(0);
  position(node, x, y);
  run.enemyLayer.append(node);
  run.enemies.push({ id, type, node, hpBar, health, hp: health, distance: 0, x, y, stun: 0, slow: 0 });
}

function endBattle(player, rival) {
  state.over = true;
  cancelMerge();
  state.spinning.clear();
  ui.pause.disabled = true;
  const winner = player && rival
    ? Math.sign((player === 'clear') - (rival === 'clear') || state.kills - opponent.kills)
    : player ? (player === 'clear' ? 1 : -1) : rival === 'clear' ? -1 : 1;
  const result = winner > 0 ? '승리' : winner < 0 ? '패배' : '무승부';
  const reason = player === 'overflow' ? '적이 40마리 쌓였어요.'
    : player === 'timeout' ? '제한 시간에 전투가 끝났어요.'
    : player === 'clear' ? '보스 웨이브를 완료했어요.' : 'AI 전투가 먼저 종료됐어요.';
  ui['defeat-title'].textContent = result;
  ui['battle-note'].textContent = reason;
  ui['result-text'].textContent = opponent
    ? `${reason} · 내 처치 ${state.kills} · AI 처치 ${opponent.kills}`
    : `${reason} · ${state.wave}웨이브 · 처치 ${state.kills}`;
  ui.defeat.hidden = false;
  renderBoard();
  renderKitchen();
  renderCounters();
  ui.restart.focus();
}

function hit(run, unit, enemy, scale) {
  const armor = unit.recipe.pierce ? 1 : enemy.type.armor;
  const damage = Math.round(unit.recipe.damage * gradePower[unit.grade] * (1 + unit.bonus / 100) * armor * scale);
  enemy.hp -= damage;
  enemy.hpBar.value = Math.max(0, enemy.hp);
  enemy.stun = .045;
  if (unit.recipe.slow) enemy.slow = unit.recipe.slow;
  const label = document.createElement('span');
  label.textContent = damage;
  effect(label, 'float-text', enemy.x, Math.max(.045, enemy.y - .02), 0, run.effectLayer);
}

function updateCombat(run, dt) {
  for (const enemy of run.enemies) {
    const travelTime = Math.max(0, dt - enemy.stun);
    enemy.stun = Math.max(0, enemy.stun - dt);
    enemy.slow = Math.max(0, enemy.slow - dt);
    enemy.distance += travelTime * enemy.type.speed * (enemy.slow ? .54 : 1);
    [enemy.x, enemy.y] = loopPosition(enemy.distance);
    position(enemy.node, enemy.x, enemy.y);
    enemy.node.classList.toggle('hit', enemy.stun > 0);
    enemy.node.classList.toggle('slow', enemy.slow > 0);
    if (enemy.type.regen) {
      enemy.hp = Math.min(enemy.health, enemy.hp + enemy.type.regen * enemy.health * dt);
      enemy.hpBar.value = enemy.hp;
    }
  }

  run.units.forEach((unit, index) => {
    if (!unit) return;
    unit.cooldown = Math.max(0, unit.cooldown - dt);
    if (unit.cooldown > 0) return;
    const [x, y] = unitPosition(index);
    const { range, interval, splash } = unit.recipe;
    let target = null;
    for (const enemy of run.enemies) {
      if (enemy.hp > 0 && (!target || enemy.distance > target.distance) &&
          Math.hypot(enemy.x - x, enemy.y - y) <= range) target = enemy;
    }
    if (!target) return;
    unit.cooldown = interval;
    hit(run, unit, target, 1);
    if (!splash) return;
    for (const enemy of run.enemies) {
      if (enemy !== target && enemy.hp > 0 && Math.hypot(enemy.x - target.x, enemy.y - target.y) <= splash) {
        hit(run, unit, enemy, .45);
      }
    }
  });

  run.enemies = run.enemies.filter(enemy => {
    if (enemy.hp > 0) return true;
    enemy.node.remove();
    run.kills++;
    if (run.economy === 'kills') {
      const reward = enemy.id === 'boss' ? 12 : 1;
      run.coins += reward;
      run.killCoins += reward;
    }
    if (enemy.id === 'boss') run.bossJokers++;
    return false;
  });
}

for (const recipe of recipes) {
  if (!recipe.needs.length) continue;
  const entry = document.createElement('li');
  const requirements = recipe.needs.map(item => ingredients[item][0]).join(' + ');
  entry.append(sprite(recipe.art ?? recipe.id), `${recipe.name} · ${recipe.stage ?? '완성 요리'} · ${requirements}`);
  $('recipe-list').append(entry);
}

function tick(run, dt) {
  const prior = run.elapsed;
  run.elapsed += dt;
  if (run.wave < FINAL_WAVE && run.elapsed >= WAVE_SECONDS) startWave(run, run.wave + 1);
  if (run === opponent && Math.floor(prior / 4) !== Math.floor(run.elapsed / 4)) playAiTurn(run);
  const count = waveSize(run.wave);
  if (run.spawned < count && run.elapsed >= .35 + run.spawned * 11 / (count - 1)) spawn(run);
  if (run.enemies.length >= MAX_ENEMIES) return 'overflow';
  updateCombat(run, dt);
  if (run.wave !== FINAL_WAVE) return null;
  if (run.spawned === count && !run.enemies.length) return 'clear';
  return run.elapsed >= FINAL_WAVE_SECONDS ? 'timeout' : null;
}

const currentSpeed = () => battleSpeed(ui['player-speed'].checked, !!opponent && ui['ai-speed'].checked);

function showSpeed() {
  ui.speed.hidden = currentSpeed() !== 3;
  ui['ai-speed-label'].hidden = !opponent || currentSpeed() !== 3;
}

function setPaused(value) {
  paused = value;
  ui.pause.disabled = !state.active || state.over;
  ui.pause.textContent = value ? '재개' : '정지';
  ui.pause.setAttribute('aria-pressed', value);
  ui.grid.inert = value;
  ui.kitchen.inert = value;
}

let previous = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - previous) / 1000);
  previous = now;
  if (state.active && !state.over && !paused && !document.hidden) {
    accumulated += dt * currentSpeed();
    while (accumulated >= STEP && !state.over) {
      accumulated -= STEP;
      const playerResult = tick(state, STEP);
      const opponentResult = opponent && tick(opponent, STEP);
      if (playerResult || opponentResult) endBattle(playerResult, opponentResult);
    }
    renderCounters();
  }
  requestAnimationFrame(frame);
}

ui.pause.addEventListener('click', () => {
  if (state.active && !state.over) setPaused(!paused);
});
ui['battle-mode'].addEventListener('change', reset);
ui['player-speed'].addEventListener('change', showSpeed);
ui['ai-speed'].addEventListener('change', showSpeed);
ui.economy.addEventListener('change', reset);
ui.roll.addEventListener('click', () => roll(false));
ui.reroll.addEventListener('click', () => roll(true));
ui.cook.addEventListener('click', cook);
ui.restart.addEventListener('click', () => {
  reset();
  ui.roll.focus();
});
reset();
requestAnimationFrame(frame);
