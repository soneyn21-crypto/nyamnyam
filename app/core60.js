/* NyamNyam core60 R1 — 첫 판 60초를 '구경'이 아니라 '조작'으로 (web-claude, 2026-12-09)
 * 주형님 지적: "뽑기만 누르고 구경, 적이 바로 녹음". 02 첫60초 명세 R01 수치 1차 적용.
 * 새 일반 판(normal, 일일/벤치/탑 제외)에서만 동작. 저장 형식·영구 보상 변경 없음(G.c60은 판 안에서만).
 * 로드 순서: 기존 모든 모듈 뒤(ui-polish.js 다음).
 */
(function (root) {
  'use strict';
  if (root.NyamCore60) return;
  const CFG = root.NYAM_CORE60 || {};
  const api = root.NyamCore60 = { version: 'core60-r2', enabled: CFG.enabled !== false };
  if (!api.enabled) return;
  const need = ['smartSum', 'summon', 'hpBase', 'newRun', 'logicStep', 'unitDmg', 'mkMon', 'emptyCell', 'sumCost', 'mergeCount'];
  for (const n of need) if (typeof root[n] !== 'function' && typeof eval(n) !== 'function') { api.reason = 'missing ' + n; return; }

  const HP = CFG.hp || [2.5, 3.2, 3.5, 4, 4];       // 02 R01: R1~5 적 체력 배율
  const FIXED = CFG.fixed || 3;                       // 첫 소환 N회는 같은 친구(직접 합성 배우기)
  const CARD_AT = CFG.cardAt || 38;                   // 카드 3택 시점(초)
  const EVO_AT = CFG.evoAt || 52;                     // 첫 변신 시점(초)
  const o = { smartSum, summon, hpBase, newRun, logicStep, unitDmg, mkMon, mergeAt };
  // 10 사운드부 sfx-r1 (판 한정 효과음)
  const SN = ['danger', 'cards_reveal', 'card_confirm', 'first_evolve', 'merge_g0', 'merge_g1', 'merge_g2'];
  const loading = {};
  function snd(n, v) {
    try {
      if (typeof AC === 'undefined' || !AC || (typeof M !== 'undefined' && M.mute)) return;
      const key = 'c60_' + n;
      if (SND[key]) { sp(key, v || .6, 1, .05); return; }
      preload();
    } catch (e) {}
  }
  function preload() {
    try {
      if (typeof AC === 'undefined' || !AC) return;
      for (const n of SN) { const key = 'c60_' + n; if (SND[key] || loading[key]) continue; loading[key] = 1;
        fetch('sfx/c60/core60_' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(buf => { SND[key] = buf; }).catch(() => {}); }
    } catch (e) {}
  }
  api.snd = snd;

  function st() { return (typeof G !== 'undefined' && G && G.c60) || null; }
  function active() {
    const s = st();
    return !!(s && !G.bench && !G.daily && (!G.mode || G.mode === 'normal'));
  }

  newRun = function () {
    const r = o.newRun.apply(this, arguments);
    try { if (G && !G.daily && !G.bench && (!G.mode || G.mode === 'normal')) { G.c60 = { t: 0, first: null, n: 0, card: 0, evo: 0, buff: null, drags: 0 }; preload(); } } catch (e) {}
    return r;
  };

  // 소환 버튼 = 소환만. 자동 합성·자동 판매 없음.
  smartSum = function () {
    if (!active()) return o.smartSum.apply(this, arguments);
    if (emptyCell() < 0) {
      toast(mergeCount() ? '자리가 꽉 찼어요 · 같은 친구를 끌어다 겹치면 합쳐져요' : '자리가 꽉 찼어요 · 친구를 눌러 팔 수 있어요', 1.8);
      if (typeof SFX !== 'undefined' && SFX.warn) SFX.warn();
      hintPair();
      return;
    }
    if (G.coins < sumCost()) {
      try { const b = document.getElementById('nyac_summon'); if (b) { b.classList.remove('c60-nope'); void b.offsetWidth; b.classList.add('c60-nope'); } if (typeof SFX !== 'undefined' && SFX.warn) SFX.warn(); } catch (e) {}
      return;
    }
    return summon();
  };

  summon = function () {
    const s = st();
    if (!active() || s.n >= FIXED) { const r = o.summon.apply(this, arguments); if (s) s.n++; return r; }
    const before = G.cells.map(c => c && c.k);
    const r = o.summon.apply(this, arguments);
    const i = G.cells.findIndex((c, j) => c && before[j] !== c.k);
    if (i >= 0) {
      const c = G.cells[i];
      if (!s.first) s.first = c.k;
      else c.k = s.first;
      s.n++;
      if (s.n === 2) later(() => { if (active()) { notify('같은 친구가 둘! 하나를 끌어다 다른 하나에 겹쳐 보세요', { p: 1, d: 3 }); hintPair(); } }, 500);
    }
    return r;
  };

  function hintPair() {
    try {
      const p = mergePairs(); if (!p.length) return;
      const [a, b] = p[0]; const [x1, y1] = cellC(a), [x2, y2] = cellC(b);
      ring(x1, y1, 'rgba(255,214,110,.6)', 40, .5, 2); ring(x2, y2, 'rgba(255,214,110,.6)', 40, .5, 2);
    } catch (e) {}
  }

  mergeAt = function (from, to, source) {
    const a = G.cells[from], g = a && U[a.k] ? U[a.k].g : 0;
    const r = o.mergeAt.apply(this, arguments);
    if (active() && source === 'drag') snd('merge_g' + Math.min(2, g), .7);
    return r;
  };

  hpBase = function (r) {
    const v = o.hpBase.apply(this, arguments);
    if (!active()) return v;
    const sr = G.startR > 1 ? G.startR : 1, lr = r - sr + 1;
    return lr >= 1 && lr <= HP.length ? v * HP[lr - 1] : v;
  };

  unitDmg = function () {
    const v = o.unitDmg.apply(this, arguments);
    const s = st();
    return active() && s.buff === 'dmg' ? v * 1.25 : v;
  };
  mkMon = function (k, mh, spd, sz) {
    const s = st();
    if (active() && s.buff === 'slow') spd *= .85;
    return o.mkMon.call(this, k, mh, spd, sz);
  };

  logicStep = function (dt) {
    const r = o.logicStep.apply(this, arguments);
    const s = st();
    if (active() && state === 'play' && !paused && !(G.over)) {
      s.t += Math.max(0, Math.min(.25, dt || 0));
      if (!s.card && s.t >= CARD_AT) { s.card = 1; later(showCards, 50); }
      if (!s.evo && s.t >= EVO_AT) { s.evo = 1; later(firstEvo, 50); }
      if (!s.warned && s.t >= 18 && G.r >= 2) { s.warned = 1; banner('적이 단단해졌어요! 합치고 기술을 써요', '#ff7a4a'); snd('danger', .7); }
    }
    return r;
  };

  // 40초 카드 3택 (판 한정)
  const CARDS = [
    { id: 'dmg', n: '모두 힘내!', d: '이번 판 친구들 공격력 +25%', c: '#ff7a4a', ic: '<img src="gfx/ic_equip_blade.webp" alt="">' },
    { id: 'slow', n: '끈적 시럽', d: '새로 나오는 적 이동속도 -15%', c: '#4aa3ff', ic: '<img src="gfx/ic_status_slow.webp" alt="">' },
    { id: 'coin', n: '간식 보급', d: '코인 +60 바로 받기', c: '#f2a20c', ic: '<i class="c60-coin"></i>' }
  ];
  function showCards() {
    if (!active() || document.getElementById('c60cards')) return;
    const was = paused; paused = true;
    const w = document.createElement('div'); w.id = 'c60cards';
    w.innerHTML = '<div class="c60-in"><div class="c60-t">보상을 하나 골라요</div><div class="c60-row">' +
      CARDS.map((c, i) => '<button type="button" class="c60-card" data-i="' + i + '" style="--cc:' + c.c + '"><span class="c60-ic">' + c.ic + '</span><b>' + c.n + '</b><small>' + c.d + '</small></button>').join('') +
      '</div></div>';
    document.body.appendChild(w);
    requestAnimationFrame(() => w.classList.add('on'));
    snd('cards_reveal', .7);
    w.addEventListener('click', e => {
      const b = e.target.closest('.c60-card'); if (!b) return;
      const c = CARDS[+b.dataset.i], s = st();
      if (c.id === 'coin') G.coins += 60; else if (s) s.buff = c.id;
      b.classList.add('pick'); snd('card_confirm', .8);
      setTimeout(() => { w.remove(); paused = was; banner(c.n + '!', c.c); }, 380);
    });
  }

  // 첫 변신: 직접 합성을 해 본 판이면 가장 강한 친구가 한 단계 위로 변신
  function firstEvo() {
    if (!active()) return;
    let best = -1, bg = -1;
    G.cells.forEach((c, i) => { if (c && !c.lock && U[c.k] && U[c.k].g > bg && U[c.k].g < 4) { bg = U[c.k].g; best = i; } });
    if (best < 0) return;
    const merged = (G.st && G.st.merges) || 0;
    if (!merged) { notify('친구를 직접 합치면 변신 보너스가 열려요!', { p: 1, d: 2.6 }); st().evo = 0; st().t = EVO_AT - 12; return; }
    const c = G.cells[best], k = pickDeck(bg + 1);
    if (!k) return;
    const [x, y] = cellC(best);
    G.flash = .5; G.shake = Math.max(G.shake || 0, .4);
    ring(x, y, '#fff3a8', 140, .8, 9); try { if (!M.lowfx) sparks(x, y, '#ffd35a', 28, 320, 4); } catch (e) {}
    const prev = c.k; c.k = k; c.st = 1;
    let played = false; try { if (root.NyamEvo && root.NyamEvo.play) { root.NyamEvo.play(best, prev, k); played = true; } } catch (e) {}
    if (!played) try { cutin(k, '첫 변신!'); } catch (e) {}
    txt(x, y - 56, '첫 변신! ' + GN[bg + 1] + ' ' + U[k].n, GC[bg + 1], 20, 1.8);
    snd('first_evolve', .85);
  }

  const css = document.createElement('style');
  css.textContent = '#c60cards{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(60,32,10,.55),rgba(30,16,4,.75));opacity:0;transition:opacity .2s}#c60cards.on{opacity:1}' +
    '.c60-in{text-align:center;padding:12px}.c60-t{display:inline-block;font-weight:800;font-size:20px;color:#fff;background:linear-gradient(#ff9a4a,#e8642a);padding:6px 22px;border-radius:999px;box-shadow:0 4px 0 #a8461a;margin-bottom:14px}' +
    '.c60-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}' +
    '.c60-card{width:min(30vw,170px);min-height:150px;border-radius:18px;border:3px solid var(--cc);background:linear-gradient(#fffaf0,#ffefd6);box-shadow:0 6px 0 rgba(0,0,0,.18),0 0 0 4px #fff inset;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px;font-family:inherit;color:#4a2c14;cursor:pointer;transform:translateY(20px) scale(.9);animation:c60in .35s cubic-bezier(.2,1.4,.4,1) forwards}' +
    '.c60-card:nth-child(2){animation-delay:.07s}.c60-card:nth-child(3){animation-delay:.14s}' +
    '.c60-card b{font-size:17px}.c60-card small{font-size:13px;line-height:1.35;color:#6b4a2a}.c60-ic{width:58px;height:58px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle,#fff 40%,color-mix(in srgb,var(--cc) 25%,#fff));box-shadow:0 0 0 3px color-mix(in srgb,var(--cc) 45%,#fff)}.c60-ic img{width:44px;height:44px;object-fit:contain}.c60-coin{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c2,#ffd23a 40%,#e89a00);box-shadow:inset 0 -3px 0 #c27800,0 2px 0 #a86400}' +
    '.c60-card.pick{transform:scale(1.12)!important;box-shadow:0 0 0 4px #fff inset,0 0 30px var(--cc)}' +
    '@keyframes c60in{to{transform:none}}' +
    '#nyac_summon.c60-nope{animation:c60nope .35s}@keyframes c60nope{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}' +
    '@media (orientation:portrait){.c60-row{flex-direction:column;align-items:center}.c60-card{width:70vw;min-height:84px}}';
  document.head.appendChild(css);
  api.installed = true;
})(window);
