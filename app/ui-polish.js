/* T008 · user-feedback UI candidate · 2026-12-08
 * Additive presentation only. No save/state/balance writes and no canvas hooks.
 * Existing controls are moved, never cloned or rebound to new game actions.
 */
(function () {
  'use strict';
  var cfg = window.NYAM_UI_POLISH || {};
  if (cfg.enabled === false || window.NyamUiPolish) return;
  var home = document.getElementById('home'), overlay = document.getElementById('ov');
  if (!home || !overlay) return;
  var enabled = true, pending = false, homeRecord = null;
  var observers = [], textRecords = [], keyboardRecords = [], panelRecords = [];
  var api = window.NyamUiPolish = {
    version: 'user-feedback-r1', refresh: refresh, restore: restore,
    homeMounts: 0, pauseMounts: 0, status: 'installed'
  };
  document.documentElement.classList.add('nyam-ui-polish');

  function element(tag, className, text) {
    var node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function label(node, value) {
    if (!node) return;
    // Keep icons, badge elements and their handlers. Replace only text nodes.
    var texts = Array.prototype.filter.call(node.childNodes, function (n) { return n.nodeType === 3; });
    var current = texts.map(function (n) { return n.textContent; }).join('').trim();
    if (current === value) return;
    if (!texts.length) return;
    texts.forEach(function (n, i) {
      textRecords.push({ node: n, text: n.textContent });
      n.textContent = i === 0 ? value : '';
    });
  }
  function accessible(node, name, guardNested) {
    if (!node || node.tagName === 'BUTTON' || node.dataset.nyPolishKey === '1') return;
    var record = { node: node, role: node.getAttribute('role'), tab: node.getAttribute('tabindex'), label: node.getAttribute('aria-label') };
    node.setAttribute('role', 'button'); node.setAttribute('tabindex', '0');
    node.setAttribute('aria-label', name); node.dataset.nyPolishKey = '1';
    record.listener = function (event) {
      if (guardNested && event.target !== node) return;
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault(); event.stopPropagation();
      node.click(); // The original owner keeps the existing click action.
    };
    node.addEventListener('keydown', record.listener); keyboardRecords.push(record);
  }
  function move(record, node, parent) {
    if (!node || node.parentNode === parent) return;
    record.moves.push({ node: node, parent: node.parentNode, next: node.nextSibling });
    parent.appendChild(node);
  }
  function homeMount() {
    var hero = home.querySelector('#h_hero'), settings = home.querySelector('#h_snd');
    if (!hero || !settings) return;
    if (!homeRecord || homeRecord.hero !== hero) {
      homeRecord = { hero: hero, moves: [], nodes: [] };
      var toolbar = element('header', 'nyup-toolbar'); toolbar.id = 'nyup-toolbar';
      toolbar.appendChild(element('span', 'nyup-home-name', '냠냠디펜스'));
      home.appendChild(toolbar); homeRecord.nodes.push(toolbar);
      move(homeRecord, settings, toolbar);
      var hint = element('small', 'nyup-hero-hint', '캐릭터 성장 · 꾸미기');
      var title = hero.querySelector('.cbt');
      if (title) { title.appendChild(hint); homeRecord.nodes.push(hint); }
      // An approved portrait can be supplied by exact legacy source key. No
      // implicit substitution of all jobs/genders, no ownership mutation.
      var art = hero.querySelector('.cbic > span');
      if (art && cfg.portraitsBySource) {
        var source = (art.style.backgroundImage || '').replace(/^url\(["']?|["']?\)$/g, '');
        var replacement = cfg.portraitsBySource[source];
        if (replacement && replacement.approved === true && replacement.path) {
          var portrait = element('img', 'nyup-approved-portrait');
          portrait.alt = '현재 캐릭터'; portrait.decoding = 'async';
          portrait.hidden = true;
          portrait.onload = function () {
            if (!enabled || !portrait.isConnected) return;
            portrait.hidden = false; art.hidden = true;
          };
          portrait.onerror = function () { portrait.remove(); art.hidden = false; };
          portrait.src = window.__PK && window.__PK[replacement.path] || replacement.path;
          art.parentNode.appendChild(portrait); homeRecord.nodes.push(portrait);
          homeRecord.portraitOriginal = art;
        }
      }
      api.homeMounts++;
    }
    label(settings, '설정'); settings.setAttribute('aria-label', '설정');
    // Keep the four feature buttons outside the main character control's
    // accessible button subtree. Clicking its title bubbles to h_hero as before.
    accessible(hero.querySelector('.cbt'), '캐릭터 성장과 꾸미기', false);
    [['hc_eq','장비'], ['hc_pet','펫'], ['hc_mt','탈것'], ['hc_wg','날개']].forEach(function (item) {
      accessible(home.querySelector('#' + item[0]), item[1], false);
    });
    // This class targets the existing source row; it does not expose hidden
    // onboarding menus or promote unowned features.
    var tail = home.querySelector('#h_goal, #h_inst');
    if (tail && tail.parentNode && tail.parentNode !== home) tail.parentNode.classList.add('nyup-home-utilities');
  }
  function pauseMount(panel) {
    if (!panel || panel.classList.contains('nyup-pause')) return;
    var go = panel.querySelector('#go'), sound = panel.querySelector('#snd');
    var back = panel.querySelector('#gohome'), quit = panel.querySelector('#quit');
    if (!go || !sound || !back || !quit) return;
    var record = { panel: panel, moves: [], nodes: [] };
    var assist = element('div', 'nyup-pause-assist');
    var leave = element('div', 'nyup-pause-leave');
    go.insertAdjacentElement('afterend', assist);
    back.insertAdjacentElement('beforebegin', leave);
    record.nodes.push(assist, leave);
    move(record, panel.querySelector('#how'), assist); move(record, sound, assist);
    move(record, back, leave); move(record, quit, leave);
    panel.classList.add('nyup-pause'); panelRecords.push(record); api.pauseMounts++;
  }
  function overlayMount() {
    var panel = overlay.querySelector('.pn');
    if (!panel) return;
    label(panel.querySelector('#snd'), '설정');
    // A settings panel is identified by its real volume slider, not by text.
    if (panel.querySelector('#vb') && panel.querySelector('#vs')) {
      panel.classList.add('nyup-settings');
      var heading = panel.querySelector('h2 .jl') || panel.querySelector('h2');
      label(heading, '설정');
    }
    pauseMount(panel);
  }
  function refresh() {
    if (!enabled) return;
    // home()/show() replace their DOM. Do not retain every previous panel.
    textRecords = textRecords.filter(function (r) { return r.node.isConnected; });
    keyboardRecords = keyboardRecords.filter(function (r) { return r.node.isConnected; });
    panelRecords = panelRecords.filter(function (r) { return r.panel.isConnected; });
    homeMount(); overlayMount();
  }
  function schedule() {
    if (!enabled || pending) return;
    pending = true;
    Promise.resolve().then(function () { pending = false; refresh(); });
  }
  function undo(record) {
    if (!record) return;
    for (var i = record.moves.length - 1; i >= 0; i--) {
      var m = record.moves[i];
      if (!m.node.isConnected || !m.parent.isConnected) continue;
      m.parent.insertBefore(m.node, m.next && m.next.parentNode === m.parent ? m.next : null);
    }
    record.nodes.forEach(function (n) { if (n.isConnected) n.remove(); });
    if (record.portraitOriginal) record.portraitOriginal.hidden = false;
  }
  function restore() {
    enabled = false; observers.forEach(function (o) { o.disconnect(); });
    undo(homeRecord);
    panelRecords.forEach(function (r) { undo(r); r.panel.classList.remove('nyup-pause'); });
    for (var i = textRecords.length - 1; i >= 0; i--) {
      if (textRecords[i].node.isConnected) textRecords[i].node.textContent = textRecords[i].text;
    }
    keyboardRecords.forEach(function (r) {
      r.node.removeEventListener('keydown', r.listener); delete r.node.dataset.nyPolishKey;
      [['role',r.role],['tabindex',r.tab],['aria-label',r.label]].forEach(function (p) {
        if (p[1] == null) r.node.removeAttribute(p[0]); else r.node.setAttribute(p[0], p[1]);
      });
    });
    document.documentElement.classList.remove('nyam-ui-polish');
    api.status = 'restored';
  }
  [home, overlay].forEach(function (target) {
    var observer = new MutationObserver(schedule);
    observer.observe(target, { childList: true, subtree: true }); observers.push(observer);
  });
  refresh();
}());
