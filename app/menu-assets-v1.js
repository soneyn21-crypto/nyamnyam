/* Existing ArtPack A01 bytes, scoped beta menu integration.
 * Include after __pkApply(). It changes only icon DOM nodes in existing buttons.
 * No global asset alias, game state, ownership, save, route or hero sheet changes.
 */
(function () {
  'use strict';
  if (window.__NYAM_BETA_MENU && window.__NYAM_BETA_MENU.version === 1) return;
  var root = 'a/candidates/artpack_a01/';
  var rows = [
    ['menu_deck', ['h_deck']], ['menu_summon', ['h_gacha']],
    ['menu_shop', ['h_shop']], ['menu_codex', ['h_codex']],
    ['menu_quest', ['h_quest']], ['menu_mini', ['h_mini']],
    ['menu_deco', ['h_deco']], ['menu_tower', ['h_tower']],
    ['menu_mail', ['h_mail']], ['menu_daily', ['h_daily']],
    ['menu_help', ['h_how2']], ['menu_theme', ['h_theme', 'dh_theme']],
    ['menu_mount', ['hc_mt', 'ct_mt']],
    ['menu_equipment', ['hc_eq', 'ct_eq']], ['menu_job', ['ct_job']]
  ].map(function (x) { return { id: x[0], targets: x[1], path: root + x[0] + '_192.webp', status: 'pending' }; });
  var active = false, running = null, observer = null, queued = false;
  var edits = new Map(), blocked = new WeakSet();
  var api = window.__NYAM_BETA_MENU = {
    version: 1, status: 'created', rows: rows, appliedNodes: 0,
    install: install, refresh: refresh, restore: restore
  };
  function resolve(path) {
    if (window.__PK) {
      var value = window.__PK[path];
      return typeof value === 'string' && value ? value : null;
    }
    if (window.AOVR && typeof window.AOVR[path] === 'string') return window.AOVR[path];
    // Flat development builds use the same relative paths.
    return path;
  }
  function preload(row) {
    row.url = resolve(row.path);
    if (!row.url) { row.status = 'missing_pack_entry'; return Promise.resolve(); }
    return new Promise(function (done) {
      var im = new Image(), settled = false;
      var timer = setTimeout(function () { finish('load_timeout'); }, 8000);
      function finish(status) {
        if (settled) return;
        settled = true; clearTimeout(timer); im.onload = im.onerror = null;
        row.status = status; done();
      }
      im.onload = function () {
        if (im.naturalWidth !== 192 || im.naturalHeight !== 192) return finish('unexpected_dimensions');
        if (typeof im.decode === 'function') im.decode().then(function () { finish('ready'); }, function () { finish('decode_failed'); });
        else finish('ready');
      };
      im.onerror = function () { finish('load_failed'); };
      im.src = row.url;
    });
  }
  function putIcon(button, row) {
    var node = button.querySelector(':scope > img, :scope > svg'), inserted = false;
    // Only the text-only theme hub button needs a new decorative icon.
    if (!node && row.id === 'menu_theme' && button.id === 'dh_theme' &&
        button.tagName.toLowerCase() === 'button' && !blocked.has(button)) {
      node = document.createElement('img');
      node.alt = ''; node.setAttribute('aria-hidden', 'true'); node.draggable = false;
      node.width = node.height = 22;
      node.style.cssText = 'flex-shrink:0;object-fit:contain;pointer-events:none';
      button.insertBefore(node, button.firstChild); inserted = true;
    }
    if (!node || blocked.has(node)) return;
    if (node.tagName.toLowerCase() === 'img' && node.getAttribute('src') === row.url) return;
    var record = edits.get(node), next = node;
    if (!record) {
      record = { node: node, originalSrc: node.getAttribute('src'), originalNode: null, url: row.url, error: null };
      if (inserted) record.inserted = true;
      if (node.tagName.toLowerCase() === 'svg') {
        next = document.createElement('img');
        next.className = node.getAttribute('class') || '';
        if (node.hasAttribute('style')) next.setAttribute('style', node.getAttribute('style'));
        next.alt = ''; next.setAttribute('aria-hidden', 'true');
        record.originalNode = node;
        button.replaceChild(next, node);
        record.node = next;
      }
      record.error = function () {
        next.removeEventListener('error', record.error);
        if (next.getAttribute('src') !== record.url) return;
        blocked.add(next);
        if (record.inserted) {
          blocked.add(button);
          if (next.parentNode === button) button.removeChild(next);
        } else if (record.originalNode && next.parentNode) {
          blocked.add(record.originalNode); next.parentNode.replaceChild(record.originalNode, next);
        } else if (record.originalSrc !== null) next.setAttribute('src', record.originalSrc);
        else next.removeAttribute('src');
        edits.delete(next); row.domFailure = true;
      };
      next.addEventListener('error', record.error);
      edits.set(next, record);
    }
    record.url = row.url;
    next.setAttribute('src', row.url);
  }
  function refresh() {
    if (!active) return;
    edits.forEach(function (record, node) {
      if (!node.isConnected) { node.removeEventListener('error', record.error); edits.delete(node); }
    });
    rows.forEach(function (row) {
      if (row.status !== 'ready') return;
      row.targets.forEach(function (id) { var el = document.getElementById(id); if (el) putIcon(el, row); });
    });
    api.appliedNodes = edits.size;
  }
  function schedule() {
    if (queued || !active) return;
    queued = true;
    Promise.resolve().then(function () { queued = false; refresh(); });
  }
  function install() {
    if (running) return running;
    active = true; api.status = 'loading';
    running = Promise.all(rows.map(preload)).then(function () {
      running = null;
      if (!active) return api;
      if (!observer) {
        observer = new MutationObserver(schedule);
        observer.observe(document.documentElement, { childList: true, subtree: true });
      }
      api.status = rows.some(function (r) { return r.status === 'ready'; }) ? 'installed' : 'no_assets_loaded';
      refresh(); return api;
    });
    return running;
  }
  function restore() {
    active = false;
    if (observer) { observer.disconnect(); observer = null; }
    edits.forEach(function (record, node) {
      node.removeEventListener('error', record.error);
      if (!node.isConnected || node.getAttribute('src') !== record.url) return;
      if (record.inserted && node.parentNode) node.parentNode.removeChild(node);
      else if (record.originalNode && node.parentNode) node.parentNode.replaceChild(record.originalNode, node);
      else if (record.originalSrc !== null) node.setAttribute('src', record.originalSrc);
      else node.removeAttribute('src');
    });
    edits.clear(); api.appliedNodes = 0; api.status = 'restored';
  }
  // If this file was included before pack registration, call install() again after __pkApply().
  install();
}());
