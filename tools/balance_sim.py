#!/usr/bin/env python3
"""냠냠디펜스 시스템 밸런스 설계 + 시뮬레이션 (2026-12-15).

python3 tools/balance_sim.py            → play/data/sys-balance.js, play/docs/balance_1215.md 갱신
python3 tools/balance_sim.py --check    → 목표(같은 별 DPS ±10%, 노말 40월드 무과금 21~28일) 확인만

기획 근거: play/docs/plan/냠냠_시스템기획안_v1.txt, 냠냠_레시피100_v3.txt(토마토→마늘), 냠냠_스킬형태_설계_v1.txt
결과물의 수치는 모두 이 파일에서만 정한다(손으로 sys-balance.js 를 고치지 말 것).
"""
import json
import math
import random
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLAY = ROOT / 'play'
SEED = 1215

# ── 기획안 고정값 ─────────────────────────────────────────────
STAR_COEF = {1: 1.0, 2: 1.3, 3: 1.7, 4: 2.3, 5: 3.0, 6: 4.0, 7: 5.5, 8: 8.0}
RARITIES = ['N', 'R', 'SR', 'SSR', 'UR']
PASSIVE = {'N': .01, 'R': .02, 'SR': .03, 'SSR': .04, 'UR': .05}
SET_UNIT, SET_ACCOUNT = .10, .005
DUPE_MAX, DUPE_BASE = .10, .85           # 10% × (1 − 0.85^n), UR 1장 = 5장
CODEX_PER, CODEX_MAX = .001, .10
SLOTS = [('low', 3, (1, 3)), ('mid', 3, (4, 5)), ('high', 3, (6, 7)), ('top', 1, (8, 8))]
SLOT_COST = {1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5}
COST_CAP = 22                            # 3×2 + 3×3 + 3×4 + 5 = 32 이 최대, 상한 22로 고르는 재미
DIFF = [  # 기획안 "월드·난이도"
    {'id': 0, 'name': '노말', 'hp': 1, 'speed': 1.00, 'bossPhases': 1, 'eliteMul': 1.0, 'debuffs': 1, 'tint': 'normal'},
    {'id': 1, 'name': '하드', 'hp': 4, 'speed': 1.10, 'bossPhases': 2, 'eliteMul': 1.5, 'debuffs': 1, 'tint': 'dusk'},
    {'id': 2, 'name': '헬', 'hp': 15, 'speed': 1.20, 'bossPhases': 3, 'eliteMul': 2.0, 'debuffs': 2, 'tint': 'hell'},
]
WORLDS, LEVELS = 40, 10

# ── 사거리 5종 · 스킬 형태 9종 · 속성 9종 ───────────────────────
RANGE_SHAPES = ['circle', 'line', 'fan', 'cross', 'global']
RANGE_KO = {'circle': '원형', 'line': '직선 관통', 'fan': '부채꼴', 'cross': '십자', 'global': '전역'}
SKILL_SHAPES = ['single', 'pierce', 'fan', 'smallAoe', 'midAoe', 'bigAoe', 'allAoe', 'chain', 'field']
SKILL_KO = {'single': '단발', 'pierce': '관통', 'fan': '부채꼴', 'smallAoe': '소형 광역', 'midAoe': '중형 광역',
            'bigAoe': '대형 광역', 'allAoe': '전체 광역', 'chain': '연쇄', 'field': '장판·디버프'}
ELEMENTS = ['fire', 'ice', 'bolt', 'nature', 'water', 'light', 'dark', 'earth', 'sweet']
ELEMENT_KO = {'fire': '불', 'ice': '얼음', 'bolt': '번개', 'nature': '자연', 'water': '물', 'light': '빛', 'dark': '어둠',
              'earth': '대지', 'sweet': '달콤'}
# 등급별 스킬 형태(스킬형태 설계 "등급별 연출 크기")
SKILL_BY_STAR = {1: ['single', 'pierce', 'fan'], 2: ['single', 'pierce', 'fan'], 3: ['single', 'pierce', 'fan'],
                 4: ['smallAoe', 'midAoe', 'field'], 5: ['smallAoe', 'midAoe', 'field'],
                 6: ['bigAoe', 'chain', 'field'], 7: ['bigAoe', 'chain', 'midAoe'], 8: ['allAoe']}

# ── 네모 순환 길 기하(커버율) ─────────────────────────────────
# 9×9 칸 판, 바깥 테두리(0·8)가 적이 도는 길, 안쪽 7×7 이 배치 칸. 길은 0.1칸 간격 표본.
N = 9
PATH = []
for i in range(80):
    t = i / 10
    PATH += [(t, 0), (8, t), (8 - t, 8), (0, 8 - t)]
RANGE_GEOM = {  # 각 사거리 모양의 크기(칸). JS(sys-core.js coverage)와 같은 식
    'circle': {'r': 2.6},
    'line': {'w': .55},                 # 유닛이 선 행/열 전체(가까운 변 방향) 관통
    'fan': {'r': 3.6, 'deg': 100},
    'cross': {'arm': 3.2, 'w': .55},
    'global': {},
}


def in_range(shape, ux, uy, px, py):
    dx, dy = px - ux, py - uy
    g = RANGE_GEOM[shape]
    if shape == 'circle':
        return dx * dx + dy * dy <= g['r'] ** 2
    if shape == 'line':
        # 가장 가까운 변을 향한 축 한 줄(양쪽 끝까지)
        horiz = min(ux, N - 1 - ux) < min(uy, N - 1 - uy)
        return abs(dy) <= g['w'] if horiz else abs(dx) <= g['w']
    if shape == 'fan':
        d = math.hypot(dx, dy)
        if d > g['r'] or d == 0:
            return d == 0
        cx, cy = ux - (N - 1) / 2, uy - (N - 1) / 2        # 판 바깥쪽을 향함
        if cx == 0 and cy == 0:
            cy = -1
        ang = math.degrees(math.acos(max(-1, min(1, (dx * cx + dy * cy) / (d * math.hypot(cx, cy))))))
        return ang <= g['deg'] / 2
    if shape == 'cross':
        return (abs(dx) <= g['w'] and abs(dy) <= g['arm']) or (abs(dy) <= g['w'] and abs(dx) <= g['arm'])
    return True


def coverage(shape, ux, uy):
    return sum(in_range(shape, ux, uy, px, py) for px, py in PATH) / len(PATH)


def coverage_table():
    out = {}
    for s in RANGE_SHAPES:
        cells = {(x, y): coverage(s, x, y) for x in range(1, 8) for y in range(1, 8)}
        best = max(cells.values())
        corner = cells[(1, 1)]
        mid = sum(cells.values()) / len(cells)
        out[s] = {'best': round(best, 3), 'corner': round(corner, 3), 'avg': round(mid, 3)}
    return out


# 사거리 모양별 기대 명중 수(경로 위 적 밀도 0.35마리/칸 가정) → DPS 환산 계수
TARGETS = {'circle': 1.0, 'line': 1.6, 'fan': 1.35, 'cross': 1.3, 'global': 4.0}
DMG_FACTOR = {'circle': 1.0, 'line': .8, 'fan': .85, 'cross': .85, 'global': .28}


def eff_dps(atk, aspd, shape, cov):
    return atk * aspd * DMG_FACTOR[shape] * TARGETS[shape] * (cov / COV_REF[shape])


# ── 레시피 100 (v3, 토마토 → 마늘) ────────────────────────────
TIER_STAR = [(30, None), (25, 4), (20, 5), (15, 6), (10, 7)]   # 하급 30 은 10장씩 ★1·★2·★3
ART_MATCH = {  # 레시피 번호 → 기존 그림 유닛 id (이름·주재료가 같은 것만)
    1: 'roastCarrot', 2: 'onionRoast', 3: 'seaweedRoll', 4: 'salmonSteak', 5: 'swirlPotato', 6: 'frenchFries',
    7: 'butterCornGrill', 8: 'popcorn', 9: 'chiliFry', 10: 'mushSkewer', 11: 'caprese', 12: 'friedEgg',  # 1~11 = 12-16 신규 요리몬(art/yorimon)
    18: 'pantry24', 24: 'salmonSushi', 31: 'kimbap', 33: 'omelet', 35: 'cheeseBurger', 47: 'gratin',
    52: 'tteok', 56: 'pizza', 57: 'ramen', 87: 'bibimbap', 100: 'seaRamen',
}
GUARDIAN_STAR7 = {'gDragon', 'gTiger', 'gCloud', 'azureDragon'}   # 기존 용·백호·흑룡·해태 → ★7
ELEM_BY_ING = {'고추': 'fire', '소고기': 'fire', '닭고기': 'fire', '소시지': 'earth', '쌀': 'earth', '빵': 'earth',
               '면': 'bolt', '감자': 'earth', '옥수수': 'light', '당근': 'nature', '양파': 'nature', '버섯': 'dark',
               '마늘': 'nature', '달걀': 'light', '치즈': 'light', '연어': 'water', '새우': 'water', '오징어': 'dark',
               '꽃게': 'water', '김': 'ice'}
SWEET = {'팝콘', '토마토 탕후루', '마늘 탕후루', '당근 케이크', '웨딩 케이크'}
FOUR = [  # ★8 4총사 (이벤트팩 전용, 그림 준비 전 → 카드 그림 자리만)
    ('t8sweet', '천공의 꿀날개 멜리아르', '단맛', 'sweet'),
    ('t8bitter', '세계를 감은 뱀 아마르가', '쓴맛', 'dark'),
    ('t8spicy', '작열하는 늑대왕 하바니르', '매운맛', 'fire'),
    ('t8salty', '심연의 소금고래 할로스', '짠맛', 'water'),
]
ROLE_BY_SKILL = {'single': '저격', 'pierce': '관통', 'fan': '휩쓸기', 'smallAoe': '광역', 'midAoe': '광역',
                 'bigAoe': '광역', 'allAoe': '전체', 'chain': '연쇄', 'field': '감속'}


def parse_recipes():
    text = (PLAY / 'docs/plan/냠냠_레시피100_v3.txt').read_text('utf-8')
    rows = []
    for m in re.finditer(r'^(\d+)\. (.+?)(?: ★)? \[(.+?)\] = (.+)$', text, re.M):
        no, name, hero, ings = int(m[1]), m[2].strip(), m[3], m[4]
        ings = re.sub(r'\(.*?\)', '', ings).strip()
        fix = lambda s: s.replace('토마토', '마늘')
        rows.append({'no': no, 'name': fix(name), 'hero': fix(hero), 'need': [fix(x.strip()) for x in ings.split('+')]})
    assert len(rows) == 100, len(rows)
    return rows


def recipe_star(no):
    if no <= 30:
        return 1 + (no - 1) // 10
    acc = 30
    for size, star in TIER_STAR[1:]:
        if no <= acc + size:
            return star
        acc += size
    raise ValueError(no)


def load_units():
    data = json.loads((PLAY / 'data/units.json').read_text('utf-8'))
    return [u for u in data['units'] if u.get('active')]


CAST_RANGE = {'ring': 'circle', 'blast': 'circle', 'zone': 'circle', 'strike': 'circle', 'line': 'line',
              'fan': 'fan', 'cross': 'cross', 'world': 'global'}
CAST_ELEM = {'fire': 'fire', 'earth': 'earth', 'nature': 'nature', 'holy': 'light', 'ice': 'ice', 'water': 'water',
             'magic': 'bolt'}


def build_roster(rng):
    recipes = parse_recipes()
    units = {u['id']: u for u in load_units()}
    used = set(ART_MATCH.values())
    roster = []
    for r in recipes:
        star = recipe_star(r['no'])
        art = ART_MATCH.get(r['no'])
        elem = 'sweet' if r['name'] in SWEET else ELEM_BY_ING.get(r['hero'], 'earth')
        roster.append({'id': 'r%03d' % r['no'], 'no': r['no'], 'name': r['name'], 'star': star, 'hero': r['hero'],
                       'need': r['need'], 'art': art if art in units else None, 'element': elem, 'kind': 'recipe'})
    # 레시피 목록에 없는 기존 그림 유닛: 등급(grade)·위력 순으로 ★를 나눔
    extras = [u for u in units.values() if u['id'] not in used]
    by_grade = {}
    for u in extras:
        by_grade.setdefault(u['grade'], []).append(u)
    split = {1: (1, 1), 2: (1, 2), 3: (2, 3), 4: (3, 4), 5: (4, 5), 6: (5, 6), 7: (6, 7), 8: (7, 7)}
    for g, lst in sorted(by_grade.items()):
        lst.sort(key=lambda u: (u.get('power', 0), u['id']))
        for i, u in enumerate(lst):
            lo, hi = split[g]
            star = 7 if u['id'] in GUARDIAN_STAR7 else (lo if i < len(lst) / 2 else hi)
            cast = (u.get('casts') or [{}])[0]
            roster.append({'id': u['id'], 'no': 0, 'name': u['name'], 'star': star, 'hero': '', 'need': [],
                           'art': u['id'], 'element': CAST_ELEM.get(cast.get('element'), 'earth'), 'kind': 'unit',
                           'cast': cast.get('kind')})
    for i, (uid, name, taste, elem) in enumerate(FOUR):
        roster.append({'id': uid, 'no': 0, 'name': name, 'star': 8, 'hero': taste, 'need': [], 'art': None,
                       'element': elem, 'kind': 'four'})
    # 사거리·스킬·공속·공격력
    for u in roster:
        h = (sum(map(ord, u['id'])) * 7919 + u['no']) % 997
        if u['kind'] == 'four':
            shape = 'global'
        elif u.get('cast') in CAST_RANGE and u.get('cast') != 'world':
            shape = CAST_RANGE[u['cast']]
        else:
            shape = ['circle', 'line', 'fan', 'cross', 'circle', 'line', 'fan', 'global'][h % 8]
        if shape == 'global' and u['star'] < 4:
            shape = 'circle'                     # 하급은 전역 금지(연출 크기 규칙)
        skills = SKILL_BY_STAR[u['star']]
        u['range'] = shape
        u['skill'] = skills[h % len(skills)]
        u['role'] = ROLE_BY_SKILL[u['skill']]
        u['aspd'] = round([0.8, 1.0, 1.25, 0.9, 1.1][h % 5] * (1.15 if shape == 'global' else 1.0), 2)
        u['support'] = u['star'] in (4, 5, 6) and h % 9 == 0   # 일부 지원형: 주변 아군 사거리 +15%
    return roster


COV_REF = {}


def balance_stats(roster, rng):
    """같은 ★ 안에서 실효 DPS 가 기준값 ±8% 안에 들도록 공격력을 정한다."""
    cov = coverage_table()
    for s in RANGE_SHAPES:
        COV_REF[s] = cov[s]['best']
    base_dps = 100.0                             # ★1 기준 실효 DPS(별 계수는 전투력 쪽에서 곱함)
    for u in roster:
        target = base_dps * (1 + rng.uniform(-.06, .06))
        per_atk = eff_dps(1, u['aspd'], u['range'], COV_REF[u['range']])
        u['atk'] = round(target / per_atk, 1)
        u['dps'] = round(eff_dps(u['atk'], u['aspd'], u['range'], COV_REF[u['range']]), 1)
        u['base'] = round(u['dps'])            # 전투력 공식의 "기본 공격력"(실효 DPS 기준)
        u['cost'] = SLOT_COST[u['star']]
    return cov


def dps_spread(roster):
    out = {}
    for star in range(1, 9):
        vals = [u['dps'] for u in roster if u['star'] == star]
        if not vals:
            continue
        mean = sum(vals) / len(vals)
        out[star] = {'n': len(vals), 'mean': round(mean, 1), 'min': round(min(vals) / mean - 1, 3),
                     'max': round(max(vals) / mean - 1, 3)}
    return out


# ── 권장 전투력 곡선 ──────────────────────────────────────────
# 전투: 적 체력 × H, 아군 피해 × (P/P_REF)^K  →  권장 전투력 R = P_REF × H^(1/K)
# H = 난이도 체력 배수(1/4/15) × 월드 성장 g(w,l). 아래 세 값은 --fit 결과를 고정한 것.
P_REF = 1100
K = 5.0
G_END = 243.0   # 노말 40-10 의 월드 성장 배수


def g(w, l):
    x = ((w - 1) * LEVELS + (l - 1)) / (WORLDS * LEVELS - 1)
    boss = 1.06 if l == 10 else 1.03 if l == 5 else 1.0
    return math.exp(math.log(G_END) * x) * boss


def hp_mult(w, l, d):
    return DIFF[d]['hp'] * g(w, l)


def rec_power(w, l, d):
    return P_REF * hp_mult(w, l, d) ** (1 / K)


# ── 가챠 ─────────────────────────────────────────────────────
GACHA = {
    'star': {1: 30.0, 2: 25.0, 3: 20.0, 4: 14.5, 5: 9.3, 6: 1.0, 7: 0.2},
    'rarity': {'N': 62.0, 'R': 25.0, 'SR': 9.0, 'SSR': 3.5, 'UR': 0.5},
    'pity7': 300, 'soft7': 200, 'pity6': 50,
    'levelEvery': 100,            # 100회마다 뽑기 레벨 +1 (최대 10)
    'levelMax': 10, 'levelStar6': 0.05, 'levelStar7': 0.01, 'levelUR': 0.05,   # 레벨당 %p
    'cost': {'1': 1, '10': 10, '100': 100},
}


def soft_rate7(since):
    """★7 확률(%) — 200회부터 300회까지 선형 상승, 300회째 100%."""
    base = GACHA['star'][7]
    if since + 1 >= GACHA['pity7']:
        return 100.0
    if since + 1 <= GACHA['soft7']:
        return base
    span = GACHA['pity7'] - GACHA['soft7']
    return base + (since + 1 - GACHA['soft7']) / span * 30.0


class Account:
    def __init__(self, rng):
        self.rng = rng
        self.cards = {}        # id → {rarity: count}
        self.pulls = 0
        self.since7 = 0
        self.since6 = 0

    def pull(self, pool):
        lvl = min(GACHA['levelMax'], self.pulls // GACHA['levelEvery'])
        self.pulls += 1
        p7 = soft_rate7(self.since7) + lvl * GACHA['levelStar7']
        p6 = GACHA['star'][6] + lvl * GACHA['levelStar6']
        x = self.rng.random() * 100
        if x < p7:
            star = 7
        elif self.since6 + 1 >= GACHA['pity6'] or x < p7 + p6:
            star = 6
        else:
            y = self.rng.random() * sum(GACHA['star'][s] for s in range(1, 6))
            for star in range(1, 6):
                y -= GACHA['star'][star]
                if y < 0:
                    break
        self.since7 = 0 if star == 7 else self.since7 + 1
        self.since6 = 0 if star >= 6 else self.since6 + 1
        rr = dict(GACHA['rarity'])
        rr['UR'] += lvl * GACHA['levelUR']
        y = self.rng.random() * sum(rr.values())
        for rar in RARITIES:
            y -= rr[rar]
            if y < 0:
                break
        u = self.rng.choice(pool[star])
        self.cards.setdefault(u['id'], {}).setdefault(rar, 0)
        self.cards[u['id']][rar] += 1
        return u, rar


def unit_bonus(owned):
    """보유 패시브 + 완성 보너스 + 중복 강화."""
    if not owned:
        return 0.0, False
    passive = sum(PASSIVE[r] for r in owned)
    full = all(r in owned for r in RARITIES)
    copies = sum(owned.values()) - 1 + 4 * owned.get('UR', 0)
    dupe = DUPE_MAX * (1 - DUPE_BASE ** max(0, copies))
    return passive + dupe + (SET_UNIT if full else 0), full


def account_power(acct, by_id, hero=1.05, top=None):
    distinct = sum(len(v) for v in acct.cards.values())
    fulls = 0
    scored = []
    for uid, owned in acct.cards.items():
        u = by_id[uid]
        b, full = unit_bonus(owned)
        fulls += full
        scored.append((u['base'] * STAR_COEF[u['star']] * (1 + b), u))
    codex = min(CODEX_MAX, distinct * CODEX_PER) + fulls * SET_ACCOUNT
    total = 0.0
    for name, size, (lo, hi) in SLOTS:
        cand = sorted((s for s, u in scored if lo <= u['star'] <= hi), reverse=True)[:size]
        total += sum(cand)
    if top:
        total += top
    return total * (1 + codex) * hero


# ── 진행 시뮬레이션 ──────────────────────────────────────────
INCOME = {  # 무과금 뽑기권 수입 (sys-core.js REWARDS 와 같은 값)
    'daily': 5,             # 일일 미션 전부
    'weekly': 20,           # 주간 미션 전부(7일마다)
    'attend7': 3,           # 출석 7일 동안 하루 평균
    'clearNormal': 0, 'clearBoss5': 1, 'clearBoss10': 3,
    'clearHardMul': 2, 'clearHellMul': 3,
    'passFreePerDay': 1,    # 무료 패스 줄 하루 평균
    'starChestPerWorld': 2,
}
HABIT = {'attemptsPerDay': 16, 'loseCostAttempt': 1}   # 하루 약 50~60분(1판 3~4분)
WHALE = {'buyPerDay': 60, 'attemptsPerDay': 22}        # 과금: 하루 60회 + 유료 패스 2배속(같은 시간에 판 수 ↑)


def simulate(roster, days=60, whale=False, seed=SEED):
    rng = random.Random(seed)
    by_id = {u['id']: u for u in roster}
    pool = {s: [u for u in roster if u['star'] == s and u['art']] for s in range(1, 8)}
    acct = Account(rng)
    # 시작 덱: 하급 3장(N) + 1-3 클리어 후 입문 팩(★6 1장 + ★4~5 2장)
    for s in (1, 2, 3):
        acct.cards[pool[s][0]['id']] = {'N': 1}
    acct.cards[pool[6][0]['id']] = {'R': 1}
    acct.cards[pool[4][0]['id']] = {'N': 1}
    acct.cards[pool[5][0]['id']] = {'N': 1}
    tickets = 10
    stage = [0, 0, 0]      # 난이도별 클리어한 단계 수(0~400)
    log = []
    done_normal = None
    for day in range(1, days + 1):
        tickets += INCOME['daily'] + INCOME['passFreePerDay'] + (INCOME['attend7'] if day <= 7 else 0)
        if day % 7 == 0:
            tickets += INCOME['weekly']
        if whale:
            tickets += WHALE['buyPerDay']
        while tickets >= 10:
            for _ in range(10):
                acct.pull(pool)
            tickets -= 10
        attempts = WHALE['attemptsPerDay'] if whale else HABIT['attemptsPerDay']
        while attempts > 0:
            d = 0 if stage[0] < 400 else 1 if stage[1] < 400 else 2
            if stage[d] >= 400:
                break
            n = stage[d]
            w, l = n // LEVELS + 1, n % LEVELS + 1
            P = account_power(acct, by_id)
            R = rec_power(w, l, d)
            attempts -= 1
            # 전투 결과: 전투력 비율에 따른 승률(같으면 75%, 10% 모자라면 35%)
            win = rng.random() < 1 / (1 + math.exp(-(P / R - 1) * 25 - 1.1))
            if not win:
                continue
            stage[d] += 1
            mul = [1, INCOME['clearHardMul'], INCOME['clearHellMul']][d]
            tickets += mul * (INCOME['clearBoss10'] if l == 10 else INCOME['clearBoss5'] if l == 5 else INCOME['clearNormal'])
            if l == 10:
                tickets += INCOME['starChestPerWorld']
            while tickets >= 10:
                for _ in range(10):
                    acct.pull(pool)
                tickets -= 10
        if stage[0] >= 400 and done_normal is None:
            done_normal = day
        log.append({'day': day, 'power': round(account_power(acct, by_id)), 'normal': stage[0], 'hard': stage[1],
                    'hell': stage[2], 'pulls': acct.pulls})
    return {'doneNormal': done_normal, 'log': log}


def main(argv):
    rng = random.Random(SEED)
    roster = build_roster(rng)
    cov = balance_stats(roster, rng)
    spread = dps_spread(roster)
    f2p = [simulate(roster, seed=SEED + i) for i in range(12)]
    whale = [simulate(roster, whale=True, seed=SEED + i) for i in range(12)]
    days_f2p = sorted(r['doneNormal'] or 999 for r in f2p)
    days_whale = sorted(r['doneNormal'] or 999 for r in whale)
    med = lambda xs: xs[len(xs) // 2]
    ok_spread = all(abs(v['min']) <= .10 and abs(v['max']) <= .10 for v in spread.values())
    ok_days = 21 <= med(days_f2p) <= 28
    print('DPS 편차(같은 별):', {k: (v['min'], v['max']) for k, v in spread.items()}, 'OK' if ok_spread else 'FAIL')
    print('노말 40월드 완료일 무과금:', days_f2p, '중앙', med(days_f2p), 'OK' if ok_days else 'FAIL')
    print('과금(하루 60회+2배속):', days_whale, '중앙', med(days_whale))
    if '--check' in argv:
        return 0 if ok_spread and ok_days else 1

    curve = [[[round(rec_power(w, l, d)) for l in range(1, LEVELS + 1)] for w in range(1, WORLDS + 1)] for d in range(3)]
    hp = [[[round(hp_mult(w, l, d), 3) for l in range(1, LEVELS + 1)] for w in range(1, WORLDS + 1)] for d in range(3)]
    maps = ['map2-%d' % w for w in range(1, WORLDS + 1)]
    data = {
        'version': '1215a', 'starCoef': STAR_COEF, 'rarities': RARITIES, 'passive': PASSIVE,
        'setUnit': SET_UNIT, 'setAccount': SET_ACCOUNT, 'dupeMax': DUPE_MAX, 'dupeBase': DUPE_BASE,
        'codexPer': CODEX_PER, 'codexMax': CODEX_MAX,
        'slots': [{'id': a, 'size': b, 'lo': c[0], 'hi': c[1]} for a, b, c in SLOTS],
        'slotCost': SLOT_COST, 'costCap': COST_CAP, 'difficulty': DIFF, 'worlds': WORLDS, 'levels': LEVELS,
        'pRef': P_REF, 'k': K, 'recPower': curve, 'hpMult': hp,
        'maps': maps, 'mapReady': 10,       # map2-1~10 만 그림 있음 → 11~40 은 (w-1)%10+1 로 임시 순환
        'rangeShapes': RANGE_SHAPES, 'rangeKo': RANGE_KO, 'rangeGeom': RANGE_GEOM, 'coverage': cov,
        'skillKo': SKILL_KO, 'elementKo': ELEMENT_KO, 'gacha': GACHA, 'income': INCOME,
        'units': [{k: u[k] for k in ('id', 'no', 'name', 'star', 'hero', 'need', 'art', 'element', 'kind', 'range',
                                     'skill', 'role', 'aspd', 'atk', 'dps', 'base', 'cost', 'support')} for u in roster],
    }
    js = ('/* 자동 생성: python3 tools/balance_sim.py — 손으로 고치지 말 것 (2026-12-15) */\n'
          'window.NYAM_SYS_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (PLAY / 'data/sys-balance.js').write_text(js, 'utf-8')
    write_doc(roster, cov, spread, f2p, whale, days_f2p, days_whale)
    print('wrote play/data/sys-balance.js, play/docs/balance_1215.md')
    return 0


def write_doc(roster, cov, spread, f2p, whale, days_f2p, days_whale):
    med = lambda xs: xs[len(xs) // 2]
    L = ['# 밸런스 설계 · 시뮬레이션 (2026-12-15, 브랜치 claude/systems-1215)', '',
         '모든 수치는 `tools/balance_sim.py` 한 곳에서 정하고 `play/data/sys-balance.js`(window.NYAM_SYS_DATA)로 내보낸다.',
         '다시 만들기: `python3 tools/balance_sim.py` · 목표만 확인: `python3 tools/balance_sim.py --check`', '',
         '## 1. 목표와 결과', '',
         '| 목표 | 결과 |', '|---|---|',
         '| 같은 별끼리 실효 DPS 편차 ±10% 이내 | ' + ', '.join(
             '★%d %+.0f%%~%+.0f%%' % (k, v['min'] * 100, v['max'] * 100) for k, v in spread.items()) + ' |',
         '| 별 단계 계수(기획안) | ' + ' / '.join('★%d %.1f' % (k, v) for k, v in STAR_COEF.items()) + ' |',
         '| 무과금 노말 40월드 약 3~4주 | 12회 시뮬 완료일 %s → 중앙값 **%d일** |' % (days_f2p, med(days_f2p)),
         '| 과금 이점 = 시간 단축 | 하루 60회 추가 뽑기 + 유료 패스 2배속(하루 22판) 시 %s → 중앙값 **%d일** (권장 전투력·보상 구조는 같음) |' % (
             days_whale, med(days_whale)), '',
         '## 2. 전투력 공식', '',
         '- 전투력 = Σ(편성 유닛 기본 공격력 × 성급 계수 × (1 + 카드 패시브 + 중복 강화 + 완성 보너스)) × (1 + 도감 보너스) × 영웅 보정',
         '- 기본 공격력 = 유닛의 실효 DPS(★1 기준 100 ± 6%). 카드 패시브 N1/R2/SR3/SSR4/UR5%, 중복 10%×(1−0.85ⁿ) (UR 1장=5장), 완성 +10%·계정 +0.5%, 도감 장당 +0.1%(최대 10%)',
         '- 전투 적용: 적 체력 × H(월드·단계·난이도), 아군 피해 × (전투력/%d)^%.1f → 권장 전투력 = %d × H^(1/%.1f)' % (P_REF, K, P_REF, K),
         '- H = 난이도 체력 배수(노말 1 · 하드 4 · 헬 15) × 월드 성장 g (노말 1-1 = 1 → 40-10 = %.0f, 5단계 +3%%, 10단계 +6%%)' % G_END,
         '- 하드 속도 +10%·보스 2페이즈·엘리트 1.5배, 헬 속도 +20%·보스 3페이즈·엘리트 2배·지역 디버프 2개', '',
         '## 3. 권장 전투력 곡선 (단계 1·5·10)', '',
         '| 월드 | 노말 1 / 5 / 10 | 하드 1 / 5 / 10 | 헬 1 / 5 / 10 |', '|---|---|---|---|']
    for w in (1, 2, 5, 10, 15, 20, 25, 30, 35, 40):
        L.append('| %d | %s | %s | %s |' % (w, *[' / '.join(str(round(rec_power(w, l, d))) for l in (1, 5, 10)) for d in range(3)]))
    L += ['', '## 4. 사거리 5종 커버율 (9×9 판 바깥 네모 길, 안쪽 7×7 배치)', '',
          '| 모양 | 크기 | 최고 칸 | 모서리 칸 | 평균 | 기대 명중 수 | 피해 계수 |', '|---|---|---|---|---|---|---|']
    for s in RANGE_SHAPES:
        L.append('| %s | %s | %.0f%% | %.0f%% | %.0f%% | %.2f | %.2f |' % (
            RANGE_KO[s], json.dumps(RANGE_GEOM[s], ensure_ascii=False), cov[s]['best'] * 100, cov[s]['corner'] * 100,
            cov[s]['avg'] * 100, TARGETS[s], DMG_FACTOR[s]))
    L += ['', '네모 길 모서리 근처 칸이 원형·부채꼴의 명당(두 변을 함께 덮음). 지원형(★4~6 일부)은 주변 아군 사거리 +15%.', '',
          '## 5. 가챠', '',
          '- ★ 확률: ' + ' / '.join('★%d %.1f%%' % (k, v) for k, v in GACHA['star'].items()),
          '- 희귀도: ' + ' / '.join('%s %.1f%%' % (k, v) for k, v in GACHA['rarity'].items()) + ' (UR 처음부터 극저확률)',
          '- 천장: ★6 %d회 보장, ★7 %d회 보장(%d회부터 매회 +0.3%%p 상승)' % (GACHA['pity6'], GACHA['pity7'], GACHA['soft7']),
          '- 뽑기 레벨: %d회마다 +1(최대 %d) · 레벨당 ★6 +%.2f%%p, ★7 +%.2f%%p, UR +%.2f%%p' % (
              GACHA['levelEvery'], GACHA['levelMax'], GACHA['levelStar6'], GACHA['levelStar7'], GACHA['levelUR']), '',
          '## 6. 무과금 수입(뽑기권)', '',
          '- ' + ', '.join('%s %s' % (k, v) for k, v in INCOME.items()),
          '- 하루 플레이 %d판 가정(1판 3~4분), 승률 = 1/(1+e^(−25(P/R−1)−1.1)) (전투력=권장이면 75%%)' % HABIT['attemptsPerDay'], '',
          '## 7. 진행 시뮬 (무과금 시드 0, 7일 간격)', '',
          '| 일 | 전투력 | 노말 | 하드 | 헬 | 누적 뽑기 |', '|---|---|---|---|---|---|']
    for r in f2p[0]['log'][6::7]:
        L.append('| %d | %d | %d | %d | %d | %d |' % (r['day'], r['power'], r['normal'], r['hard'], r['hell'], r['pulls']))
    L += ['', '## 8. 유닛 표 (★1~8, %d종)' % len(roster), '',
          '그림 = 기존 그림 유닛 id (없으면 `-` : 카드·뽑기·도감에 표시하지 않고 자리만 둠)', '',
          '| id | 이름 | ★ | 공격력 | 공속 | 사거리 | 속성 | 스킬 형태 | 실효 DPS | 코스트 | 그림 |', '|---|---|---|---|---|---|---|---|---|---|---|']
    for u in sorted(roster, key=lambda u: (u['star'], u['no'] or 999, u['id'])):
        L.append('| %s | %s | %d | %.1f | %.2f | %s | %s | %s | %.1f | %d | %s |' % (
            u['id'], u['name'], u['star'], u['atk'], u['aspd'], RANGE_KO[u['range']], ELEMENT_KO[u['element']],
            SKILL_KO[u['skill']], u['dps'], u['cost'], u['art'] or '-'))
    horde = PLAY / 'docs/balance_horde_1216.md'   # 12-16 물량 전투 절(play/qa/horde_sim.py 결과) — 다시 만들어도 유지
    if horde.exists():
        L += ['', horde.read_text('utf-8').rstrip()]
    (PLAY / 'docs/balance_1215.md').write_text('\n'.join(L) + '\n', 'utf-8')


if __name__ == '__main__':
    sys.exit(main(sys.argv))
