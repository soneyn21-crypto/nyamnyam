/* NyamNyam adaptive display geometry r2. CSS pixels in, JSON out.
 * Existing game coordinates remain x:0..400, y:58..432. No combat, DOM or save access.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NyamDefenseLayout = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 'adaptive-layout-r2-thumb-r1';
  const WORLD = Object.freeze({ x: 0, y: 58, width: 400, height: 374 });
  const MARGIN = 8, GAP = 8, HUD_HEIGHT = 48, MIN_TARGET = 44;
  const MIN_LANDSCAPE_ARENA = 240, RAIL_MIN = 180, RAIL_MAX = 248;
  const LAYOUT_EPSILON = 1e-9;
  // Two columns need their real minimum widths plus the gap and outer margins.
  // An arbitrary600px cutoff previously shrank the field on568x320 phones.
  const LANDSCAPE_MIN_WIDTH = MIN_LANDSCAPE_ARENA + RAIL_MIN + GAP + MARGIN * 2;
  const names = ['speed', 'pause', 'summon', 'recipe', 'skill', 'more', 'history', 'help'];
  const rect = (x, y, width, height) => ({ x, y, width, height });
  const right = r => r.x + r.width;
  const bottom = r => r.y + r.height;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  function number(n, name, positive) {
    if (typeof n !== 'number' || !Number.isFinite(n) || (positive ? n <= 0 : n < 0)) {
      throw new RangeError(name + ' must be a finite ' + (positive ? 'positive' : 'non-negative') + ' number.');
    }
    return n;
  }
  function point(p) { return !!(p && Number.isFinite(p.x) && Number.isFinite(p.y)); }
  function inside(r, p) {
    return !!(r && point(p) && p.x >= r.x && p.x <= right(r) && p.y >= r.y && p.y <= bottom(r));
  }
  function compute(options) {
    const o = options || {};
    const width = number(o.width, 'width', true), height = number(o.height, 'height', true);
    const givenInsets = o.insets || {};
    const insets = {};
    ['top', 'right', 'bottom', 'left'].forEach(k => {
      insets[k] = number(givenInsets[k] == null ? 0 : givenInsets[k], 'insets.' + k, false);
    });
    const hand = o.hand == null ? 'right' : o.hand;
    if (!['right','left'].includes(hand)) throw new RangeError('hand must be right or left.');
    const requestedNav = o.navigation == null ? 'auto' : o.navigation;
    if (!['auto', 'expanded', 'collapsed'].includes(requestedNav)) {
      throw new RangeError('navigation must be auto, expanded or collapsed.');
    }
    const safe = rect(insets.left, insets.top,
      Math.max(0, width - insets.left - insets.right),
      Math.max(0, height - insets.top - insets.bottom));
    const landscape = width >= height && safe.width >= safe.height && safe.width + LAYOUT_EPSILON >= LANDSCAPE_MIN_WIDTH;
    const controls = Object.fromEntries(names.map(n => [n, null]));
    const result = {
      version: VERSION, units: 'css-px', supported: true, reason: null,
      orientation: landscape ? 'landscape' : 'portrait',
      viewportOrientation: width >= height ? 'landscape' : 'portrait',
      hand, handedControls: {hand, mode:'thumb-rail'},
      viewport: rect(0, 0, width, height), insets, safeBounds: safe,
      regions: { hud: null, hudStatus: null, arena: null, operations: null, operationsInfo: null, tabbar: null },
      controls, anchors: {},
      navigation: { requested: requestedNav, mode: 'collapsed', foldedActions: ['history', 'help'], forcedCollapse: false },
      constraints: { minTouchTarget: MIN_TARGET, landscapeMinUsableWidth: LANDSCAPE_MIN_WIDTH,
        minLandscapeArenaWidth: MIN_LANDSCAPE_ARENA, railMinWidth: RAIL_MIN, railMaxWidth: RAIL_MAX },
      worldFit: null,
      geometry: { world: { ...WORLD }, expanded: false, changesEnemyPath: false, changesSlots: false, changesBalance: false }
    };
    function unsupported(reason) {
      result.supported = false; result.reason = reason;
      result.regions = { hud: null, hudStatus: null, arena: null, operations: null, operationsInfo: null, tabbar: null };
      names.forEach(n => { controls[n] = null; });
      result.anchors = {}; result.worldFit = null;
      return result;
    }
    if (safe.width < 240 || safe.height <= MARGIN * 2 + HUD_HEIGHT + GAP) {
      return unsupported('insufficient-safe-viewport');
    }
    const content = rect(safe.x + MARGIN, safe.y + MARGIN, safe.width - MARGIN * 2, safe.height - MARGIN * 2);
    const hud = rect(content.x, content.y, content.width, HUD_HEIGHT);
    const body = rect(content.x, bottom(hud) + GAP, content.width, bottom(content) - bottom(hud) - GAP);
    result.regions.hud = hud;
    controls.pause = rect(right(hud) - MIN_TARGET, hud.y + (HUD_HEIGHT - MIN_TARGET) / 2, MIN_TARGET, MIN_TARGET);
    controls.speed = rect(controls.pause.x - GAP - MIN_TARGET, controls.pause.y, MIN_TARGET, MIN_TARGET);
    result.regions.hudStatus = rect(hud.x, hud.y, controls.speed.x - hud.x - GAP, HUD_HEIGHT);
    let expanded = requestedNav === 'expanded';
    if (landscape) {
      const railWidth = clamp(safe.width * .26, RAIL_MIN, RAIL_MAX);
      const ops = rect(right(body) - railWidth, body.y, railWidth, body.height);
      const arena = rect(body.x, body.y, ops.x - GAP - body.x, body.height);
      const inner = rect(ops.x + GAP, ops.y + GAP, ops.width - GAP * 2, ops.height - GAP * 2);
      const actionHeight = 48, gridHeight = actionHeight * 2 + GAP;
      // A 32px information row is display text, not a touch target.
      if (arena.width + LAYOUT_EPSILON < MIN_LANDSCAPE_ARENA || arena.height < 96 || inner.height < 32 + GAP + gridHeight) {
        return unsupported('insufficient-landscape-height');
      }
      const canExpand = inner.height >= 64 + GAP + gridHeight + GAP + MIN_TARGET;
      expanded = requestedNav === 'auto' ? canExpand : expanded && canExpand;
      const tabHeight = expanded ? MIN_TARGET : 0;
      const tab = expanded ? rect(inner.x, inner.y, inner.width, tabHeight) : null;
      const actionBottom = bottom(inner);
      const gridY = actionBottom - gridHeight, cellWidth = (inner.width - GAP) / 2;
      controls.skill = rect(inner.x, gridY, cellWidth, actionHeight);
      controls.more = rect(inner.x + cellWidth + GAP, gridY, cellWidth, actionHeight);
      controls.recipe = rect(inner.x, gridY + actionHeight + GAP, cellWidth, actionHeight);
      controls.summon = rect(inner.x + cellWidth + GAP, gridY + actionHeight + GAP, cellWidth, actionHeight);
      const infoY=tab?bottom(tab)+GAP:inner.y;
      result.regions.operationsInfo = rect(inner.x, infoY, inner.width, Math.min(160, gridY - GAP - infoY));
      result.regions.operations = ops;
      result.regions.arena = arena;
      result.regions.tabbar = tab;
    } else {
      const infoHeight = 36, actionHeight = 64;
      const twoRows = body.width-2*GAP < 5*48+4*GAP;
      const actionBlock = actionHeight+(twoRows?48+GAP:0);
      const compactHeight = GAP * 2 + infoHeight + GAP + actionBlock;
      const expandedHeight = compactHeight + GAP + MIN_TARGET;
      const canExpand = body.height - expandedHeight - GAP >= 160;
      expanded = requestedNav === 'auto' ? safe.height >= 740 && canExpand : expanded && canExpand;
      const opHeight = expanded ? expandedHeight : compactHeight;
      const ops = rect(body.x, bottom(body) - opHeight, body.width, opHeight);
      const arena = rect(body.x, body.y, body.width, ops.y - GAP - body.y);
      const inner = rect(ops.x + GAP, ops.y + GAP, ops.width - GAP * 2, ops.height - GAP * 2);
      if (arena.height < 96 || inner.width < MIN_TARGET * 4 + GAP * 3) {
        return unsupported('insufficient-portrait-viewport');
      }
      const extra = inner.width - MIN_TARGET * 4 - GAP * 3;
      const actionWidths = [MIN_TARGET + extra / 2,
        MIN_TARGET + extra / 6, MIN_TARGET + extra / 6, MIN_TARGET + extra / 6];
      const actionY=bottom(inner)-actionHeight;
      let x = inner.x;
      ['summon', 'recipe', 'skill', 'more'].forEach((key, i) => {
        controls[key] = rect(x, actionY, actionWidths[i], actionHeight);
        x += actionWidths[i] + GAP;
      });
      const tab=expanded?rect(inner.x,inner.y,inner.width,MIN_TARGET):null;
      const infoY=tab?bottom(tab)+GAP:inner.y;
      result.regions.operationsInfo = rect(inner.x, infoY, inner.width, infoHeight);
      result.regions.operations = ops;
      result.regions.arena = arena;
      result.regions.tabbar = tab;
      result.thumbTwoRows=twoRows;
    }
    if (expanded) {
      const tab = result.regions.tabbar, tabWidth = (tab.width - GAP) / 2;
      controls.history = rect(tab.x, tab.y, tabWidth, MIN_TARGET);
      controls.help = rect(tab.x + tabWidth + GAP, tab.y, tabWidth, MIN_TARGET);
    }
    result.navigation = {
      requested: requestedNav, mode: expanded ? 'expanded' : 'collapsed',
      foldedActions: expanded ? [] : ['history', 'help'],
      forcedCollapse: requestedNav === 'expanded' && !expanded
    };
    // Mirror only operation/arena geometry, never HUD or world coordinates.
    if (hand==='left') {
      const flip=r=>r&&rect(safe.x+safe.width-(r.x-safe.x)-r.width,r.y,r.width,r.height);
      for(const k of ['summon','recipe','skill','more','history','help'])controls[k]=flip(controls[k]);
      for(const k of ['operations','operationsInfo','tabbar','arena'])result.regions[k]=flip(result.regions[k]);
    }
    const arena = result.regions.arena;
    const scale = Math.min(arena.width / WORLD.width, arena.height / WORLD.height);
    const display = rect(arena.x + (arena.width - WORLD.width * scale) / 2,
      arena.y + (arena.height - WORLD.height * scale) / 2, WORLD.width * scale, WORLD.height * scale);
    result.worldFit = {
      world: { ...WORLD }, fit: 'contain-uniform', scale, displayRect: display,
      letterbox: {
        left: Math.max(0, display.x - arena.x), right: Math.max(0, right(arena) - right(display)),
        top: Math.max(0, display.y - arena.y), bottom: Math.max(0, bottom(arena) - bottom(display))
      },
      unusedAreaRatio: clamp(1 - display.width * display.height / (arena.width * arena.height), 0, 1)
    };
    names.forEach(key => {
      const r = controls[key];
      result.anchors[key] = r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
    });
    return result;
  }
  function toWorld(layout, p) {
    if (!layout || !layout.supported || !layout.worldFit || !inside(layout.worldFit.displayRect, p)) return null;
    const f = layout.worldFit, w = f.world, d = f.displayRect;
    return { x: w.x + clamp((p.x - d.x) / f.scale, 0, w.width),
      y: w.y + clamp((p.y - d.y) / f.scale, 0, w.height) };
  }
  function fromWorld(layout, p) {
    if (!layout || !layout.supported || !layout.worldFit || !inside(layout.worldFit.world, p)) return null;
    const f = layout.worldFit, w = f.world, d = f.displayRect;
    return { x: d.x + (p.x - w.x) * f.scale, y: d.y + (p.y - w.y) * f.scale };
  }
  return Object.freeze({ version: VERSION, compute, toWorld, fromWorld });
});
