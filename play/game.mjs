import {
  WILD, ingredients, ingredientGrades, grades, gradePower, recipes, evaluateHand, drawIngredient,
  STAGE_ATTEMPTS, STAGE_COIN_GRANT, HOLD_COST, supplyPrice, supplyAvailable,
  mergedUnit, enemyTypes, waveEnemy, waveSize, loopPosition, fieldHeight,
} from './rules.mjs';

const $ = id => document.getElementById(id);
const ui = Object.fromEntries([
  'economy', 'supply-note', 'best', 'wave', 'boss-label', 'enemy-count', 'coins', 'grid', 'enemies', 'effects',
  'battle-note', 'hold-note', 'preview', 'hand', 'slots', 'roll', 'reroll', 'rerolls', 'cook',
  'joker-offer', 'joker-choices', 'joker-slots', 'joker-wild', 'joker-gold', 'joker-coins',
  'defeat', 'result-text', 'restart', 'merge-dialog', 'merge-preview', 'merge-skip', 'merge-cancel', 'merge-confirm',
].map(id => [id, $(id)]));
const MAX_ENEMIES = 40;
const MAX_HELD = 4;
const REPEAT_TAP_MS = 250;
const JOKER_COINS = 6;
const WAVE_SECONDS = 15;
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
let drag;
let mergeRequest;
let skipMergePreview = false;
let ignorePointerClickUntil = 0;
const shineTimers = new WeakMap();

function reset() {
  state = {
    phase: 'empty', wave: 1, active: false, over: false,
    economy: ui.economy.value, coins: ui.economy.value === 'stage' ? STAGE_COIN_GRANT : 0,
    attempts: STAGE_ATTEMPTS, firstSupply: true,
    elapsed: 0, spawned: 0, enemies: [], units: Array(cells.length).fill(null),
    joker: null, gold: false, bossJokers: 0, lastJokerWave: 0,
    items: Array(slots.length).fill(null), held: Array(slots.length).fill(false),
    holdTapTimes: Array(slots.length).fill(-Infinity), spinning: new Set(), selected: null, pending: null, hand: null,
  };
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
  ui['boss-label'].hidden = state.wave % 5 !== 0 && !state.enemies.some(enemy => enemy.id === 'boss');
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
  ui.roll.textContent = `돌리기 · ${price(false)}`;
  ui.rerolls.textContent = price(true);
  ui['supply-note'].textContent = state.economy === 'kills'
    ? '처치로 코인 획득 · 잔액 내 반복 공급'
    : `이번 웨이브 공급 ${state.attempts}/${STAGE_ATTEMPTS}회 남음`;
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
  if (!run.active) ui['battle-note'].textContent = '요리를 누른 뒤 빛나는 칸에 유닛을 배치하세요.';
}

function renderJokerChoices() {
  const choosingSlot = state.joker === 'wild';
  ui['joker-choices'].hidden = choosingSlot;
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
      state.items[index] = WILD;
      finishJoker();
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

function finishJoker() {
  state.joker = null;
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
  if (!state.active) startWave(1);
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

function effect(node, className, x, y, drift = 0) {
  node.className = className;
  node.style.setProperty('--drift', `${drift}px`);
  position(node, x, y);
  ui.effects.append(node);
  setTimeout(() => node.remove(), 660);
}

function startWave(number) {
  state.active = true;
  state.wave = number;
  state.elapsed = 0;
  state.spawned = 0;
  if (number > 1) {
    if (state.economy === 'stage') {
      state.attempts = STAGE_ATTEMPTS;
      state.coins += STAGE_COIN_GRANT;
    }
    ui['battle-note'].textContent = number === 2
      ? '남기기와 다시 돌리기가 열렸어요. 재료 칸을 눌러 남기세요.'
      : number % 5 === 0 ? '보스 등장! 남은 적과 함께 테두리를 돌아요.' : '새 웨이브 · 이번 웨이브의 요리를 준비하세요.';
  }
  best = Math.max(best, number);
  renderKitchen();
  renderCounters();
}

function spawn() {
  const id = waveEnemy(state.wave, state.spawned++);
  const type = enemyTypes[id];
  const health = Math.round((35 + 10 * state.wave ** 1.38) * type.health);
  const node = document.createElement('div');
  node.className = `enemy ${id}`;
  node.title = type.name;
  const hpBar = document.createElement('progress');
  hpBar.max = health;
  hpBar.value = health;
  node.append(sprite(id), hpBar);
  const [x, y] = loopPosition(0);
  position(node, x, y);
  ui.enemies.append(node);
  state.enemies.push({ id, type, node, hpBar, health, hp: health, distance: 0, x, y, stun: 0, slow: 0 });
  if (state.enemies.length >= MAX_ENEMIES) defeat();
}

function defeat() {
  state.over = true;
  cancelMerge();
  state.spinning.clear();
  ui['battle-note'].textContent = '필드에 적 40마리가 쌓여 패배했어요.';
  ui['result-text'].textContent = `${state.wave}웨이브 도달 · 코인 ${state.coins}개`;
  ui.defeat.hidden = false;
  renderBoard();
  renderKitchen();
  renderCounters();
  ui.restart.focus();
}

function hit(unit, enemy, scale) {
  const armor = unit.recipe.pierce ? 1 : enemy.type.armor;
  const damage = Math.round(unit.recipe.damage * gradePower[unit.grade] * (1 + unit.bonus / 100) * armor * scale);
  enemy.hp -= damage;
  enemy.hpBar.value = Math.max(0, enemy.hp);
  enemy.stun = .045;
  if (unit.recipe.slow) enemy.slow = unit.recipe.slow;
  const label = document.createElement('span');
  label.textContent = damage;
  effect(label, 'float-text', enemy.x, Math.max(.045, enemy.y - .02));
}

function updateCombat(dt) {
  for (const enemy of state.enemies) {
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

  state.units.forEach((unit, index) => {
    if (!unit) return;
    unit.cooldown = Math.max(0, unit.cooldown - dt);
    if (unit.cooldown > 0) return;
    const [x, y] = unitPosition(index);
    const { range, interval, splash } = unit.recipe;
    let target = null;
    for (const enemy of state.enemies) {
      if (enemy.hp > 0 && (!target || enemy.distance > target.distance) &&
          Math.hypot(enemy.x - x, enemy.y - y) <= range) target = enemy;
    }
    if (!target) return;
    unit.cooldown = interval;
    hit(unit, target, 1);
    if (!splash) return;
    for (const enemy of state.enemies) {
      if (enemy !== target && enemy.hp > 0 && Math.hypot(enemy.x - target.x, enemy.y - target.y) <= splash) {
        hit(unit, enemy, .45);
      }
    }
  });

  state.enemies = state.enemies.filter(enemy => {
    if (enemy.hp > 0) return true;
    enemy.node.remove();
    if (state.economy === 'kills') state.coins += enemy.id === 'boss' ? 12 : 1;
    if (enemy.id === 'boss') state.bossJokers++;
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

let previous = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - previous) / 1000);
  previous = now;
  if (state.active && !state.over && !document.hidden) {
    state.elapsed += dt;
    if (state.elapsed >= WAVE_SECONDS) startWave(state.wave + 1);
    const count = waveSize(state.wave);
    if (state.spawned < count && state.elapsed >= .35 + state.spawned * 11 / (count - 1)) spawn();
    if (!state.over) updateCombat(dt);
    renderCounters();
  }
  requestAnimationFrame(frame);
}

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
