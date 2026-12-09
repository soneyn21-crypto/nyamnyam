/* 09 VFX 시트 재생기 (web-claude): 처치 코인 튀기, 보스 경고 테두리. 그림 로드 전·저사양은 조용히 생략. */
(function (root) {
  'use strict';
  if (root.NyamFxSheet || typeof drawMons !== 'function' || typeof kill !== 'function') return;
  const low = () => (typeof M !== 'undefined' && M.lowfx) || (typeof gfxLv === 'function' && gfxLv() <= 1);
  const D = {
    coin: { f: 'kill_coin_pop', w: 128, h: 128, c: 4, n: 8, nl: 4, ms: 480, s: 42 },
    boss: { f: 'boss_warning_border', w: 512, h: 256, c: 4, n: 8, nl: 4, ms: 960 }
  };
  const img = {};
  for (const k in D) for (const q of ['full', 'low']) { const im = new Image(); im.src = 'assets/vfx-r2/' + D[k].f + '_' + q + '.webp'; img[k + q] = im; }
  const live = [];
  function play(k, x, y) { if (live.length > 40) live.shift(); live.push({ k, x, y, t0: performance.now() }); }
  function frame(e, now) {
    const d = D[e.k], lo = low(), n = lo ? d.nl : d.n, im = img[e.k + (lo ? 'low' : 'full')];
    const p = (now - e.t0) / d.ms; if (p >= 1) return null;
    if (!im.complete || !im.naturalWidth) return { skip: 1 };
    const i = Math.min(n - 1, Math.floor(p * n));
    return { im, sx: (i % d.c) * d.w, sy: Math.floor(i / d.c) * d.h, d };
  }
  const oKill = kill;
  kill = function (m) {
    const was = m && !m._fxk;
    const r = oKill.apply(this, arguments);
    try { if (was && m && !m.boss) { m._fxk = 1; const [x, y] = ppos(m.p); if (Math.random() < .6) play('coin', x, y - 10); } } catch (e) {}
    return r;
  };
  let lastBossR = -1;
  const oDraw = drawMons;
  drawMons = function () {
    const r = oDraw.apply(this, arguments);
    try {
      const now = performance.now();
      if (G && G.boss && G.boss.hp > 0 && G.r !== lastBossR) { lastBossR = G.r; play('boss', 0, 0); }
      for (let j = live.length - 1; j >= 0; j--) {
        const e = live[j], f = frame(e, now);
        if (!f) { live.splice(j, 1); continue; }
        if (f.skip) continue;
        if (e.k === 'coin') { const s = f.d.s; cx.drawImage(f.im, f.sx, f.sy, f.d.w, f.d.h, e.x - s / 2, e.y - s / 2, s, s); }
        else {
          cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = .9;
          cx.drawImage(f.im, f.sx, f.sy, f.d.w, f.d.h, 0, 0, cx.canvas.width, cx.canvas.height); cx.restore();
        }
      }
    } catch (e) {}
    return r;
  };
  root.NyamFxSheet = { play, version: 'fxsheet-r1' };
})(window);
