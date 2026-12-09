/* Display/input adapter for the existing fruitless normal battle.
 * No new run rules, slots, paths, rewards, saves, timers or animation loops.
 * Load after the existing wrappers and adaptive-layout.js / adaptive-controls.js.
 * game.js has explicit draw/input hooks; all legacy modes keep their own path.
 */
(function (root) {
  'use strict';
  if (root.NyamAdaptiveCombat) return;
  const config = root.NYAM_ADAPTIVE_COMBAT || {};
  const api = root.NyamAdaptiveCombat = {
    version: 'adaptive-combat-r1', installed: false, reason: 'disabled',
    active: () => false, render: () => false, inFrame: () => false,
    beginBillboard: () => false, endBillboard: () => {},
    localPoint: () => null, projectAngle: a => a, coinTarget: () => null,
    getLayout: () => null
  };
  if (config.enabled !== true) return;
  if (typeof BUILD_CFG === 'undefined' || BUILD_CFG.kind !== 'test' ||
      typeof NSX !== 'string' || NSX !== config.expectedSaveNamespace ||
      !root.NyamFruitlessBeta || !root.NyamFruitlessBeta.installed ||
      !root.NyamDefenseLayout || !root.NyamAdaptiveControls) {
    api.reason = 'verified-test-dependencies-required'; return;
  }
  const WORLD = Object.freeze({ x: 0, y: 32, width: 400, height: 452 });
  const INPUT = Object.freeze({ x: 0, y: 58, width: 400, height: 374 });
  const OUTSIDE = -1000000000;
  const COORD_EPSILON = 1e-9;
  const original = { drawUnit, drawHero, fitImg, cell, label,
    drawLegend: typeof drawLegend === 'function' ? drawLegend : null };
  let layout = null, signature = '', frame = null, phase = null, bodyDepth = 0;
  let currentRun = null, lastActive = false, cancelCount = 0;
  let renderLayout = null;

  function finite(n) { return typeof n === 'number' && Number.isFinite(n); }
  function inside(r, x, y) {
    return finite(x) && finite(y) && x >= r.x - COORD_EPSILON &&
      x <= r.x + r.width + COORD_EPSILON && y >= r.y - COORD_EPSILON &&
      y <= r.y + r.height + COORD_EPSILON;
  }
  function eligible() {
    return !!(api.installed && G && (state === 'play' || state === 'over') &&
      !G.bench && !G.daily && (!G.mode || G.mode === 'normal') &&
      root.NyamFruitlessBeta.active());
  }
  function cancelGesture() {
    const old = typeof PID !== 'undefined' ? PID : null;
    const had = !!(drag || aiming || barDown || old != null);
    drag = null; aiming = false; barDown = null; PID = null;
    if (old != null && cv.releasePointerCapture) {
      try { cv.releasePointerCapture(old); } catch (_) { /* Capture may already be released. */ }
    }
    if (had) cancelCount++;
  }
  function readInsets() {
    const node = document.getElementById('sa');
    const style = node ? getComputedStyle(node) : null;
    const get = name => Math.max(0, style ? parseFloat(style[name]) || 0 : 0);
    return { top: get('paddingTop'), right: get('paddingRight'),
      bottom: get('paddingBottom'), left: get('paddingLeft') };
  }
  function getLayout() {
    // Share this draw pass only. Pointer events and the next frame read fresh insets.
    if (renderLayout) return renderLayout;
    const insets = readInsets();
    const sig = [innerWidth, innerHeight, insets.top, insets.right,
      insets.bottom, insets.left].join('|');
    if (sig !== signature) {
      cancelGesture();
      signature = sig;
      layout = root.NyamDefenseLayout.compute({ width: innerWidth,
        height: innerHeight, insets, navigation: 'auto' });
    }
    const now = eligible() && layout.supported;
    if ((currentRun && currentRun !== G) || lastActive !== now) cancelGesture();
    currentRun = G; lastActive = now;
    // The original rotation notice still protects unsupported/legacy battles.
    const showHome = state === 'home' || !G;
    if (document.body && document.body.classList) {
      document.body.classList.toggle('nyam-adaptive-supported',
        !!(layout.supported && (now || showHome)));
    }
    return layout;
  }
  function active() { return eligible() && getLayout().supported; }
  function geometry(l, shakeX, shakeY) {
    const r = l.regions.arena;
    const sx = r.width / WORLD.width, sy = r.height / WORLD.height;
    return { sx, sy, uniform: Math.min(Math.sqrt(sx * sy), Math.min(sx, sy) * 1.15),
      tx: r.x - WORLD.x * sx + (shakeX || 0),
      ty: r.y - WORLD.y * sy + (shakeY || 0),
      dpr: DPR, layout: l };
  }
  function toWorld(e) {
    const l = getLayout();
    if (!eligible() || !l.supported || !e || !finite(e.clientX) || !finite(e.clientY)) {
      return [OUTSIDE, OUTSIDE];
    }
    const g = geometry(l, 0, 0);
    const x = (e.clientX - g.tx) / g.sx, y = (e.clientY - g.ty) / g.sy;
    // Captured drags must be able to end outside the board without moving a unit.
    if (drag && PID != null) return [x, y];
    return inside(l.regions.arena, e.clientX, e.clientY) && inside(INPUT, x, y) ?
      [Math.max(INPUT.x, Math.min(INPUT.x + INPUT.width, x)),
        Math.max(INPUT.y, Math.min(INPUT.y + INPUT.height, y))] : [OUTSIDE, OUTSIDE];
  }
  function fromWorld(x, y) {
    const l = getLayout();
    if (!l.supported || !finite(x) || !finite(y)) return null;
    const g = frame || geometry(l, 0, 0);
    return { x: g.tx + x * g.sx, y: g.ty + y * g.sy };
  }
  function setWorld() {
    cx.setTransform(frame.dpr * frame.sx, 0, 0, frame.dpr * frame.sy,
      frame.dpr * frame.tx, frame.dpr * frame.ty);
  }
  function inFrame() { return !!(frame && phase === 'world'); }
  function beginBillboard(x, y) {
    if (!inFrame() || bodyDepth || !finite(x) || !finite(y)) return false;
    const m = cx.getTransform(), px = m.a * x + m.c * y + m.e,
      py = m.b * x + m.d * y + m.f;
    // Remove only the world projection's unequal axes. Keep the local pose,
    // giant scale, authored squash, mirror and rotation intact around its pivot.
    const rx = frame.uniform / frame.sx, ry = frame.uniform / frame.sy;
    const a = m.a * rx, b = m.b * ry, c = m.c * rx, d = m.d * ry;
    cx.save();
    cx.setTransform(a, b, c, d, px - a * x - c * y, py - b * x - d * y);
    bodyDepth++;
    return true;
  }
  function endBillboard(token) {
    if (!token) return;
    cx.restore(); bodyDepth--;
  }
  function localPoint(wx, wy) {
    if (!inFrame() || !finite(wx) || !finite(wy)) return null;
    const m = cx.getTransform(), det = m.a * m.d - m.b * m.c;
    if (!finite(det) || Math.abs(det) < 1e-12) return null;
    const px = (frame.tx + wx * frame.sx) * frame.dpr - m.e;
    const py = (frame.ty + wy * frame.sy) * frame.dpr - m.f;
    return [(m.d * px - m.c * py) / det, (-m.b * px + m.a * py) / det];
  }
  function projectAngle(a) {
    return inFrame() && finite(a) ? Math.atan2(frame.sy * Math.sin(a), frame.sx * Math.cos(a)) : a;
  }
  function coinTarget() {
    if (!inFrame()) return null;
    const anchor = root.NyamAdaptiveControls.coinAnchor && root.NyamAdaptiveControls.coinAnchor();
    const h = frame.layout.regions.hudStatus;
    const p = anchor && finite(anchor.x) && finite(anchor.y) ? anchor :
      { x: h.x + h.width * .75, y: h.y + h.height / 2 };
    return [(p.x - frame.tx) / frame.sx, (p.y - frame.ty) / frame.sy];
  }
  function withBody(fn, receiver, args, x, y) {
    const token = beginBillboard(x, y);
    try { return fn.apply(receiver, args); } finally { endBillboard(token); }
  }
  drawUnit = function (c, x, y) { return withBody(original.drawUnit, this, arguments, x, y); };
  drawHero = function () {
    return withBody(original.drawHero, this, arguments, pilotX() + (eqMt() ? 12 : 0), PSY + 20);
  };
  fitImg = function (n, x, y) { return withBody(original.fitImg, this, arguments, x, y); };
  cell = function (n, col, row, cols, rows, x, y, size, flip, rot) {
    const args = Array.prototype.slice.call(arguments);
    if (inFrame() && !bodyDepth && rot) args[9] = projectAngle(rot);
    return withBody(original.cell, this, args, x, y);
  };
  label = function (s, x, y) { return withBody(original.label, this, arguments, x, y); };
  if (original.drawLegend) drawLegend = function () {
    if (!inFrame()) return original.drawLegend.apply(this, arguments);
    const receiver = this, args = arguments;
    // Keep measured spacing, text and grade symbols in one uniform coordinate frame.
    // Anchor at the world's right edge; label must not billboard again inside it.
    return overlay(() => original.drawLegend.apply(receiver, args), 400, 419,
      frame.tx + 400 * frame.sx, frame.ty + 419 * frame.sy,
      Math.min(frame.uniform, frame.sx));
  };

  function overlay(fn, sourceX, sourceY, targetX, targetY, scale) {
    const before = phase; phase = 'overlay';
    cx.save();
    try {
      cx.setTransform(DPR * scale, 0, 0, DPR * scale,
        DPR * (targetX - sourceX * scale), DPR * (targetY - sourceY * scale));
      return fn();
    } finally { cx.restore(); phase = before; }
  }
  function warnings(r) {
    // Existing warning timers and labels, fitted to the new arena only.
    if (G.bwarn > 0) {
      const k = G.bwarn, a = Math.min(1, k / .4, (2.2 - k) / .2);
      const pulse = .5 + .5 * Math.sin(T * 14);
      overlay(() => {
        cx.globalAlpha = Math.max(0, a);
        cx.fillStyle = 'rgba(160,20,20,.18)'; cx.fillRect(0, 0, r.width, r.height);
        const y = Math.min(100, r.height * .3);
        rr(8, y, Math.max(1, r.width - 16), 58, 12);
        cx.fillStyle = 'rgba(40,12,12,.9)'; cx.fill();
        label('보스 등장', r.width / 2, y + 20, 21, pulse > .5 ? '#ffd23f' : '#fff', 'center', 0);
        label(G.bwarnN || '보스', r.width / 2, y + 43, 14, '#fff', 'center', 0);
      }, 0, 0, r.x, r.y, 1);
    }
  }
  function render() {
    const l = getLayout(), previous = renderLayout;
    renderLayout = l;
    try { return renderFrame(l); } finally { renderLayout = previous; }
  }
  function renderFrame(l) {
    const enabled = eligible() && l.supported;
    root.NyamAdaptiveControls.refresh(l);
    if (!enabled) return false;
    const r = l.regions.arena;
    const shake = G.shake > 0 && !M.lowfx && !M.noShake;
    const base = geometry(l, 0, 0);
    const dx = shake ? (VR() - .5) * G.shake * 14 * base.uniform : 0;
    const dy = shake ? (VR() - .5) * G.shake * 14 * base.uniform : 0;
    frame = geometry(l, dx, dy);
    phase = 'world'; bodyDepth = 0;
    try {
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.globalAlpha = 1; cx.fillStyle = '#fdf1d8'; cx.fillRect(0, 0, cv.width, cv.height);
      idlePainted = false;
      cx.save();
      try {
        cx.setTransform(DPR, 0, 0, DPR, 0, 0);
        cx.beginPath(); cx.rect(r.x, r.y, r.width, r.height); cx.clip();
        setWorld();
        drawBg(); drawUltDeco(); drawUnits(); drawReadyTop();globalThis.NyamFirstJourney?.paintPair?.();
        drawMons(); drawMonVfx(); drawShots(); drawPSFx();
        // The commander stays at the original world anchor, including its weapon origin.
        pilotBar();drawHero();
        // Includes real hero projectile movement/damage. Exactly ONE call per draw.
        drawFx();
        cx.save();
        try {
          cx.beginPath(); cx.rect(0, 58, W, PT - 58); cx.clip();
          FoodFX.explosions(cx); HomeFX.draw(cx); Stage16.paint(cx); Ocean18.draw(cx);
        } finally { cx.restore(); }
      } finally { cx.restore(); }
      const bannerScale = Math.min(1.25, r.width / 400);
      const centeredScale = Math.min(r.width / 400, r.height / 374);
      overlay(() => drawCutin(), 200, 250, r.x + r.width / 2, r.y + r.height / 2, centeredScale);
      overlay(() => drawMinis(Math.min(.05, Math.max(0, T - (G.mnT == null ? T : G.mnT)))),
        0, 66, r.x, r.y + 8, bannerScale);
      G.mnT = T;
      overlay(() => drawUlt(), 200, 88, r.x + r.width / 2, r.y + 24, bannerScale);
      // Original animation state advances once; its target follows the DOM HUD.
      phase = 'world'; setWorld();
      drawCoinFly(Math.min(.05, Math.max(0, T - (G.cfT == null ? T : G.cfT))));
      G.cfT = T;
      if (G.flash > 0 && !M.lowfx && !M.noFlash) {
        overlay(() => {
          cx.fillStyle = 'rgba(255,255,255,' + G.flash * .8 + ')';
          cx.fillRect(0, 0, r.width, r.height);
        }, 0, 0, r.x, r.y, 1);
      }
      warnings(r);
      phase = 'world';
      cx.save();
      try {
        cx.setTransform(DPR, 0, 0, DPR, 0, 0);
        cx.beginPath(); cx.rect(r.x, r.y, r.width, r.height); cx.clip();
        setWorld(); drawUltPres();
      } finally { cx.restore(); }
      overlay(() => drawNotify(), 200, 88,
        r.x + r.width / 2, r.y + 24, bannerScale);
      overlay(() => {
        if (G.phase === 'pre') label(Math.ceil(G.wt) || '', 0, 0, 54, '#ff8838', 'center', '#fff');
        if (G.cnt > 0) label(Math.ceil(G.cnt / .5) + '', 0, 0,
          90 - ((G.cnt % .5) / .5) * 20, '#fff', 'center', '#ff8838');
      }, 0, 0, r.x + r.width / 2, r.y + r.height / 2, Math.min(1, bannerScale));
      return true;
    } finally { frame = null; phase = null; bodyDepth = 0; cx.setTransform(1, 0, 0, 1, 0, 0); }
  }
  api.active = active;
  api.getLayout = getLayout;
  api.toWorld = toWorld;
  api.fromWorld = fromWorld;
  api.render = render;
  api.inFrame = inFrame;
  api.beginBillboard = beginBillboard;
  api.endBillboard = endBillboard;
  api.localPoint = localPoint;
  api.projectAngle = projectAngle;
  api.coinTarget = coinTarget;
  api.inspect = () => ({ version: api.version, active: active(), world: { ...WORLD },
    logicalBattleUnchanged: true, orientation: layout && layout.orientation,
    cancelledGestures: cancelCount });
  api.installed = true; api.reason = 'ready';
  getLayout();
})(typeof window !== 'undefined' ? window : globalThis);
