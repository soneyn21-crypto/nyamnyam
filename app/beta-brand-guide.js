/* T008 beta branding R2: reuse secretary's two derived images, move the REAL home
 * actions, keep their nodes/handlers and existing progressive menu rules.
 * Install after fruitless-beta.js; set NYAM_BRAND_GUIDE.enabled=true explicitly.
 * No save, reward, unit, combat, ownership, route or balance mutations.
 */
(function () {
  'use strict';
  var cfg = window.NYAM_BRAND_GUIDE || {};
  if (cfg.enabled !== true || window.__NYAM_BRAND_GUIDE) return;
  var root = document.getElementById('home');
  if (!root) return;
  var coverPath = cfg.cover || 'gfx/nyam-beta-cover.webp';
  var portraitPath = cfg.portrait || 'gfx/nyam-beta-mongjel.webp';
  var observer = null, mounting = false, current = null, wrappedWelcome = null, active = true, welcomeRecord = null;
  var originalWelcome = typeof window.ftueWelcome === 'function' ? window.ftueWelcome : null;
  var api = window.__NYAM_BRAND_GUIDE = {
    version: 2, mount: mount, restore: restore, mounts: 0, welcomeMounts: 0,
    status: 'installed', lastError: null
  };
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function resolve(path) {
    // Art can be loose for immediate loading, or inside a later regenerated pack.
    return window.__PK && window.__PK[path] || path;
  }
  function art(className, path, alt, width, height) {
    var img = el('img', className);
    img.alt = alt; img.width = width; img.height = height;
    img.decoding = 'async'; img.src = resolve(path);
    img.addEventListener('error', function () { img.hidden = true; });
    return img;
  }
  function rememberMove(record, node, destination) {
    record.moves.push({ node: node, parent: node.parentNode, next: node.nextSibling });
    destination.appendChild(node);
  }
  function changeText(record, node, text) {
    if (!node) return;
    record.texts.push({ node: node, text: node.textContent });
    node.textContent = text;
  }
  function buttonTitle(record, button, title) {
    // Keep the existing <small> node and all click/event handlers.
    for (var i = 0; i < button.childNodes.length; i++) {
      if (button.childNodes[i].nodeType === 3) {
        changeText(record, button.childNodes[i], title); return;
      }
    }
  }
  function mount() {
    if (!active || mounting || !root.classList.contains('on') || root.querySelector('#nyam-brand-home-card')) return;
    var logo = root.querySelector('.logo'), start = root.querySelector('#h_go');
    if (!logo || !start) return;
    mounting = true;
    try {
      var record = { moves: [], texts: [], nodes: [], menu: null };
      var continuing = root.querySelector('#h_cont');
      var panel = el('section', 'nyam-brand');
      panel.id = 'nyam-brand-home-card'; panel.setAttribute('aria-label', '냠냠디펜스');
      var cover = art('nyam-cover', coverPath, '간식 친구들과 황금 신수가 함께한 냠냠디펜스', 1000, 563);
      var fallback = el('div', 'nyam-brand-fallback', '냠냠디펜스'); fallback.hidden = true;
      cover.addEventListener('error', function () { fallback.hidden = false; });
      panel.appendChild(cover); panel.appendChild(fallback);
      panel.appendChild(el('p', 'nyam-brand-caption', '작은 간식 친구들, 커다란 신수의 힘.'));
      logo.insertAdjacentElement('afterend', panel); record.nodes.push(panel);
      var actions = el('div', 'nyam-brand-actions'); actions.id = 'nyam-brand-actions';
      panel.insertAdjacentElement('afterend', actions); record.nodes.push(actions);
      if (continuing) rememberMove(record, continuing, actions);
      rememberMove(record, start, actions);
      buttonTitle(record, start, continuing ? '새 모험' : '모험 시작');
      if (!continuing) changeText(record, start.querySelector('small'), '친구를 소환하며 하나씩 배워요');
      var guide = el('aside', 'nyam-home-guide'); guide.setAttribute('aria-label', '모험 안내');
      guide.appendChild(art('nyam-portrait', portraitPath, '분홍 간식 수호수', 256, 256));
      var words = el('div');
      words.appendChild(el('strong', '', continuing ? '하던 모험이 기다려요' : '함께 시작해요!'));
      words.appendChild(el('small', '', continuing ? '이어하기로 저장한 라운드부터 계속해요.' : '친구를 소환하고 합쳐요. 전투 중에 하나씩 알려줄게요.'));
      guide.appendChild(words);
      var help = el('button', '', '게임 방법'); help.type = 'button'; help.id = 'nyam-brand-help';
      help.onclick = function () {
        var original = root.querySelector('#h_how2');
        if (original && !original.disabled) original.click();
      };
      guide.appendChild(help); actions.insertAdjacentElement('afterend', guide); record.nodes.push(guide);
      // Move the original menu as one node: onbApply's hidden items and handlers survive.
      var menu = root.querySelector('.menu');
      if (menu) {
        record.menu = menu;
        var count = Array.prototype.filter.call(menu.children, function (n) { return n.style.display !== 'none'; }).length;
        menu.classList.toggle('nyam-five-menu', count === 5);
        rememberMove(record, menu, root);
        guide.insertAdjacentElement('afterend', menu);
      }
      current = record; api.mounts++;
    } catch (error) {
      api.lastError = String(error && error.message || error);
    } finally { mounting = false; }
  }
  function decorateWelcome() {
    var start = document.getElementById('fw_go'), help = document.getElementById('fw_how');
    var panel = start && start.closest('.pn'), big = panel && panel.querySelector('#big');
    if (!start || !help || !panel || !big || panel.classList.contains('nyam-brand-welcome')) return;
    var paragraphs = panel.querySelectorAll(':scope > p');
    welcomeRecord = { panel: panel, big: big, children: Array.prototype.slice.call(big.childNodes), texts: [] };
    [paragraphs[0], paragraphs[1], start, help].forEach(function (node) { if (node) welcomeRecord.texts.push({ node: node, text: node.textContent }); });
    panel.classList.add('nyam-brand-welcome');
    // This is an illustration in an introduction dialog, never a battle unit replacement.
    while (big.firstChild) big.removeChild(big.firstChild);
    big.appendChild(art('', portraitPath, '함께 모험을 안내하는 분홍 간식 수호수', 256, 256));
    if (paragraphs[0]) paragraphs[0].textContent = '간식 친구들과 첫 모험을 떠나요!';
    if (paragraphs[1]) paragraphs[1].textContent = '소환부터 시작해요. 전투 중에 필요한 조작을 하나씩 알려줄게요.';
    start.textContent = '모험 시작'; help.textContent = '방법 먼저 보기';
    api.welcomeMounts++;
  }
  function restore() {
    active = false;
    if (observer) observer.disconnect();
    if (current) {
      for (var i = current.moves.length - 1; i >= 0; i--) {
        var move = current.moves[i];
        if (!root.contains(move.node) || !root.contains(move.parent)) continue;
        move.parent.insertBefore(move.node, move.next && move.next.parentNode === move.parent ? move.next : null);
      }
      current.texts.forEach(function (text) { if (root.contains(text.node)) text.node.textContent = text.text; });
      current.nodes.forEach(function (node) { if (node.parentNode) node.remove(); });
      if (current.menu) current.menu.classList.remove('nyam-five-menu');
    }
    root.classList.remove('nyam-brand-home');
    if (welcomeRecord && document.contains(welcomeRecord.panel)) {
      welcomeRecord.panel.classList.remove('nyam-brand-welcome');
      while (welcomeRecord.big.firstChild) welcomeRecord.big.removeChild(welcomeRecord.big.firstChild);
      welcomeRecord.children.forEach(function (node) { welcomeRecord.big.appendChild(node); });
      welcomeRecord.texts.forEach(function (record) { record.node.textContent = record.text; });
    }
    if (wrappedWelcome && window.ftueWelcome === wrappedWelcome) window.ftueWelcome = originalWelcome;
    api.status = 'restored';
  }
  root.classList.add('nyam-brand-home');
  if (originalWelcome) {
    wrappedWelcome = function () {
      var result = originalWelcome.apply(this, arguments);
      try { decorateWelcome(); } catch (error) { api.lastError = String(error && error.message || error); }
      return result;
    };
    window.ftueWelcome = wrappedWelcome;
  }
  observer = new MutationObserver(mount);
  observer.observe(root, { childList: true, attributes: true, attributeFilter: ['class'] });
  mount();
}());
