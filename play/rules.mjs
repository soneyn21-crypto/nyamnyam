export const ingredients = [
  ['토마토', '🍅'], ['고기', '🥩'], ['치즈', '🧀'], ['상추', '🥬'],
  ['달걀', '🥚'], ['밀가루', '🌾'], ['설탕', '🧂'], ['우유', '🥛'], ['딸기', '🍓'],
  ['만능 재료', '✨'], ['황금 조커', '🃏'],
];

export const WILD = 9;
export const GOLD = 10;
export const grades = ['평범', '비범', '진귀', '영웅', '전설'];
export const gradePower = [1, 1.8, 3.24, 5.83, 10.5];

export const recipes = [
  { id: 'salad', name: '샐러드 궁수', needs: [0, 3], damage: 22, range: .64, interval: .66 },
  { id: 'burger', name: '버거 전사', needs: [1, 2], damage: 37, range: .48, interval: .82 },
  { id: 'cookie', name: '쿠키 마법사', needs: [5, 6], damage: 25, range: .56, interval: .82, splash: .16 },
  { id: 'shake', name: '셰이크 냉기술사', needs: [7, 8], damage: 19, range: .58, interval: .78, slow: 1.5 },
  { id: 'omelet', name: '오믈렛 방패병', needs: [4, 1], damage: 32, range: .50, interval: .77, pierce: true },
  { id: 'rice', name: '주먹밥 병사', needs: [], damage: 24, range: .55, interval: .72 },
];

const hands = {
  '5': ['풀코스', 200],
  '4,1': ['풀코스', 200],
  '3,2': ['정식 세트', 120],
  '1,1,1,1,1': ['한상차림', 100],
  '3,1,1': ['트리플', 70],
  '2,2,1': ['투 더블', 40],
  '2,1,1,1': ['더블', 20],
};

export function evaluateHand(slots) {
  const counts = Array(GOLD + 1).fill(0);
  let wilds = 0;
  for (const item of slots) {
    if (item === WILD) wilds++;
    else counts[item]++;
  }
  const golden = counts[GOLD] > 0;
  let best;

  // Visit each unordered assignment of wild ingredients once.
  function resolve(remaining, start) {
    if (remaining) {
      for (let item = start; item < WILD; item++) {
        counts[item]++;
        resolve(remaining - 1, item);
        counts[item]--;
      }
      return;
    }

    const pattern = counts.filter(Boolean).sort((a, b) => b - a).join(',');
    const [hand, bonus] = hands[pattern];
    const recipeIndex = recipes.findIndex(recipe => recipe.needs.every(item => counts[item]));
    if (!best || bonus > best.bonus || (bonus === best.bonus && recipeIndex < best.recipeIndex)) {
      best = { hand, bonus, recipeIndex };
    }
  }

  resolve(wilds, 0);
  return {
    hand: best.hand,
    recipe: recipes[best.recipeIndex],
    golden,
    bonus: best.bonus * (golden ? 2 : 1),
  };
}

export function drawIngredient(allowGold, random = Math.random) {
  const chance = random();
  if (allowGold && chance < .025) return GOLD;
  if (chance < .075) return WILD;
  return Math.floor(random() * WILD);
}

export function mergedUnit(source, target) {
  if (!target || source.recipe !== target.recipe || source.grade !== target.grade ||
      source.grade === grades.length - 1) return null;
  return { ...target, grade: target.grade + 1, bonus: Math.max(source.bonus, target.bonus), cooldown: 0 };
}

export const enemyTypes = {
  normal: { name: '일반', health: 1, speed: .26, armor: 1, regen: 0 },
  fast: { name: '빠름', health: .72, speed: .42, armor: 1, regen: 0 },
  armored: { name: '단단함', health: 1.35, speed: .20, armor: .68, regen: 0 },
  healer: { name: '회복', health: 1.1, speed: .23, armor: 1, regen: .12 },
  boss: { name: '보스', health: 8, speed: .18, armor: .9, regen: 0 },
};

const enemyOrder = ['normal', 'fast', 'armored', 'healer'];
export const waveSize = wave => 5 + wave;
export function waveEnemy(wave, index) {
  if (wave % 5 === 0 && index === 0) return 'boss';
  return enemyOrder[index % Math.min(wave, enemyOrder.length)];
}

// Distance starts at the top left and runs clockwise around a rectangular loop.
// Coordinates share one scale with the unit grid, including on narrow screens.
export const fieldHeight = .82;
const left = .07;
const right = .93;
const top = .083;
const bottom = fieldHeight - top;
const horizontal = right - left;
const vertical = bottom - top;
export const lapLength = 2 * (horizontal + vertical);

export function loopPosition(distance) {
  let step = distance % lapLength;
  if (step < horizontal) return [left + step, top];
  step -= horizontal;
  if (step < vertical) return [right, top + step];
  step -= vertical;
  if (step < horizontal) return [right - step, bottom];
  return [left, bottom - (step - horizontal)];
}
