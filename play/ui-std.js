// 2026-12-13 대표 지시: 화면 디테일 정리 (가독성·닫기 방식·개발 문구 정리·버튼 통일).
// 게임 규칙과 저장 데이터는 건드리지 않고, 화면 표시와 닫기 동작만 다룬다.
(() => {
  const $ = id => document.getElementById(id);
  const on = (n, e, f, o) => n && n.addEventListener(e, f, o);

  // 테스트 빌드 표시: 오른쪽 위 버튼과 겹치지 않게 왼쪽 아래로
  for (const s of document.querySelectorAll('body > span'))
    if (/^LAB \d/.test(s.textContent.trim())) s.classList.add('buildTag');

  // ── 창 바깥을 누르면 닫기 (선택이 꼭 필요한 창은 제외)
  const KEEP = new Set(['buySheet']);
  for (const d of document.querySelectorAll('dialog')) {
    on(d, 'click', e => {
      if (e.target !== d || KEEP.has(d.id)) return;
      const r = d.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) d.close();
    });
  }
  // 동적으로 만들어지는 dialog도 같은 규칙
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.tagName === 'DIALOG' && !n.dataset.stdBackdrop) {
    n.dataset.stdBackdrop = '1';
    on(n, 'click', e => { if (e.target !== n || KEEP.has(n.id)) return; const r = n.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) n.close(); });
  } }).observe(document.body, { childList: true });

  // 전투 중 공용 창(#overlay #dialog): 정보 창만 바깥 터치로 닫기 + 제목 띠에 ✕
  const overlay = $('overlay'), box = $('dialog');
  const infoDialog = () => {
    if (!box || box.classList.contains('jokerchoice')) return false;
    if (box.dataset.safeDismiss === 'yes' || box.querySelector('.inspectActor')) return true;
    const t = ($('battleDialogTitle')?.textContent || '');
    return /레시피|족보|도감|안내|설명|정보|기록/.test(t);
  };
  const closeBtn = () => {
    const bs = [...box.querySelectorAll('.options button, button.dialogDismiss')];
    return bs.find(b => /^(닫기|계속하기|돌아가기|확인)$/.test(b.textContent.trim())) || box.querySelector('button.dialogDismiss');
  };
  on(overlay, 'click', e => {
    if (e.target !== overlay || !infoDialog()) return;
    const b = closeBtn(); if (b) b.click();
  });
  // A tap on passive help text should never accept an offer or skip a choice.
  on(document, 'click', e => {
    if (e.target.closest('button,input,select,a,summary,label,[role=button],textarea') ||
        !window.getSelection()?.isCollapsed) return;
    const sheet = e.target.closest('dialog[open],#dialog');
    if (!sheet || e.target===sheet) return;
    if (sheet.matches('dialog.stdGradeSheet.info')) { sheet.close(); return; }
    if (sheet!==box || box.classList.contains('jokerchoice') ||
        box.querySelector('input,select,details,.unitLock,.resultSheet')) return;
    const b=closeBtn();
    if (b && (infoDialog() || b.textContent.trim()==='닫기') && [...box.querySelectorAll('button')].every(x=>x===b||x.matches('.stdX,.dialogDismiss'))) b.click();
  });
  const decorate = () => {
    if (!box || overlay.hidden) return;
    const h = $('battleDialogTitle');
    if (!h || h.querySelector('.stdX') || box.querySelector('.dialogDismiss') || !infoDialog()) return;
    const b = closeBtn(); if (!b) return;
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'stdX'; x.setAttribute('aria-label', '닫기');
    x.onclick = () => b.click();
    h.append(x);
    if (b.textContent.trim() === '닫기' && !box.querySelector('.unitLock')) b.classList.add('stdDupClose');
  };
  if (box) new MutationObserver(decorate).observe(box, { childList: true });
  if (overlay) new MutationObserver(decorate).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });

  // 전투 선택: 보상 방식 드롭다운 → 두 칸 버튼, '돌아가기' 중복 제거
  const income = $('income');
  if (income && !income.dataset.std) {
    income.dataset.std = '1';
    const seg = document.createElement('div');
    seg.className = 'stdSeg'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', '보상 방식');
    const paint = () => { for (const b of seg.children) b.setAttribute('aria-checked', String(b.dataset.v === income.value)); };
    for (const o of income.options) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.v = o.value; b.textContent = o.textContent; b.setAttribute('role', 'radio');
      b.onclick = () => { income.value = o.value; income.dispatchEvent(new Event('change', { bubbles: true })); paint(); };
      seg.append(b);
    }
    income.after(seg); income.classList.add('stdHidden'); paint();
    const info = document.createElement('button');
    info.type = 'button'; info.className = 'stdInfo'; info.textContent = 'i'; info.setAttribute('aria-label', '보상 방식 설명'); info.setAttribute('aria-expanded', 'false');
    const tip = document.createElement('div');
    tip.className = 'stdTip'; tip.hidden = true;
    tip.innerHTML = '<span><b>처치 보상</b> 적을 잡을 때마다 골드 획득</span>' +
      '<span><b>단계 보상</b> 웨이브마다 3,500 골드 획득</span>';
    tip.onclick = () => { tip.hidden = true; info.setAttribute('aria-expanded','false'); };
    info.onclick = e => { e.preventDefault(); tip.hidden = !tip.hidden; info.setAttribute('aria-expanded', String(!tip.hidden)); };
    on($('startSheet'), 'close', () => { tip.hidden = true; info.setAttribute('aria-expanded', 'false'); });
    const label = document.querySelector('label[for="income"]');
    if (label) label.append(info); else seg.before(info);
    seg.after(tip);
    info.addEventListener('click', e => e.preventDefault(), true);
    on(income, 'change', paint);
    on($('startSheet'), 'close', paint);
  }
  for (const b of document.querySelectorAll('#startSheet .startBack')) if (b.type === 'submit') b.classList.add('stdHidden');

  // 개발용 문구 숨김
  const devText = /새 카드 수집 기록 저장 준비|웹 테스트 · 실제 결제 없음|계정 기능은 준비 중|출시 예정 상품 · 무료 체험 소장권은 별도 표시합니다|실제 결제·계정 연동 없음|뽑기권 지급 없음/;
  const scrub = root => { for (const n of root.querySelectorAll('p,small,span,[data-collection-save-status]')) if (!n.children.length && devText.test(n.textContent)) n.classList.add('stdHidden'); };
  scrub(document);
  new MutationObserver(records => {
    for (const {target,addedNodes} of records) {
      if (!target.children.length && target.matches('p,small,span,[data-collection-save-status]') && devText.test(target.textContent)) target.classList.add('stdHidden');
      for (const n of addedNodes) if (n.nodeType === 1) {
        if (!n.children.length && n.matches('p,small,span,[data-collection-save-status]') && devText.test(n.textContent)) n.classList.add('stdHidden');
        if (n.children.length) scrub(n);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });

  // 다시 돌리기·재료 교환 비용: 코인 그림 + 숫자
  const coinCost = b => {
    if (!b) return;
    const fix = () => {
      if (b.querySelector('.stdCost')) { const t = [...b.childNodes].filter(n => n.nodeType === 3 && /·\s*\d+\s*$/.test(n.nodeValue)); if (!t.length) return; b.querySelector('.stdCost').remove(); }
      const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      let last = null, n; while ((n = walker.nextNode())) if (/·\s*\d+\s*$/.test(n.nodeValue)) last = n;
      if (!last) return;
      const m = last.nodeValue.match(/^(.*?)\s*·\s*(\d+)\s*$/);
      last.nodeValue = m[1];
      const c = document.createElement('span'); c.className = 'stdCost'; c.textContent = m[2];
      last.after(c);
    };
    fix(); new MutationObserver(fix).observe(b, { childList: true, characterData: true, subtree: true });
  };
  for (const id of ['reroll', 'exchange']) coinCost($(id));

  // 영웅 창 옆 메뉴 버튼 표시용 클래스
  const hero = $('heroPanel');
  const tagHero = () => { if (!hero?.open) return; for (const b of hero.querySelectorAll('button')) if (getComputedStyle(b).backgroundColor === 'rgb(245, 221, 176)') b.classList.add('stdHeroTab'); };
  if (hero) new MutationObserver(tagHero).observe(hero, { attributes: true, attributeFilter: ['open'] });
  for (const b of document.querySelectorAll('#heroPanel > header button')) if (b.textContent.trim() === '닫기') { b.classList.add('stdXText'); b.setAttribute('aria-label', '닫기'); }
  const cine = $('cinemaClose'); if (cine) { cine.classList.add('stdXText'); cine.setAttribute('aria-label', '닫기'); }

  // 설치한 앱(홈 화면)으로 실행했을 때 위쪽 상태 표시줄 여백 없이 전체 화면으로: 첫 터치 때 한 번 요청
  const installed = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
  // 12/14 대표: 따로 안 켜도 전체화면. 안드로이드 크롬은 터치 '뗄 때'만 사용자 동작으로 인정 → pointerup·click 에서 요청.
  // 풀리면 다음 터치에 다시 켬. 설정에서 '전체화면 해제'를 직접 누른 경우(nyamnyam.play.full=0)만 존중.
  if (document.documentElement.requestFullscreen) {
    const off = () => { if (navigator.webdriver) return true; try { return localStorage.getItem('nyamnyam.play.full') === '0'; } catch (_) { return false; } };
    // 카드 선택과 동시에 화면 회전·전체화면 전환이 겹치지 않게 다음 일반 터치까지 미룬다.
    let pending = false;
    const goFull = (e) => {
      if (pending || off() || document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches || document.querySelector('.dealStage') ||
          e.target?.closest?.('#expandGame,#screenSwitch,.jokerchoice,[data-joker-id]')) return;
      pending = true;
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}).finally(() => { pending = false; });
    };
    addEventListener('pointerup', goFull, { capture: true });
    addEventListener('click', goFull, { capture: true });
  }

  // ── 유닛 정보: 숫자 대신 한눈에 보는 특성 칩 + 앞으로 만들 수 있는 상위 요리몬 (12/10 대표 지시)
  const ROLE_CHIP = { 속사: '빠른 공격', 광역: '광역 공격', 감속: '적 둔화', 방깎: '방어 깎기', 화력: '강한 한방', 보스: '보스 특화', 지원: '아군 강화', 경제: '코인 수급', 기본: '기본 공격' };
  window.stdUnitChips = (r, u) => {
    try {
      const chips = [ROLE_CHIP[r.role] || r.role];
      try { chips.push(unitIdentity.badge(unitRange(u),player.board.indexOf(u),u.largeAt)+' '+rangeClass(u)); } catch {}
      try { const t = unitInterval(r, player, u); chips.push(t <= .55 ? '공격 매우 빠름' : t <= .75 ? '공격 빠름' : t >= 1.05 ? '공격 느림' : '공격 보통'); } catch {}
      const path = [];
      if(u.grade<9)path.push('같은 ★' + u.grade + ' 두 마리 → <b>★' + (u.grade + 1) + '</b>');
      try {
        const gs = (typeof guardians !== 'undefined' ? guardians : []).filter(g => (g.sources || []).includes(u.id) && !secretRecipe(g));
        if (gs.length && !window.stdTurn?.locked(player,7)) path.push('합성 대상 · ' + gs.map(g => '<b>' + g.name + '</b>').join(', '));
      } catch {}
      const values = [attackPower(u).toFixed(1), unitIdentity.size(unitRange(u),player.board.indexOf(u),u.largeAt), unitInterval(r,player,u).toFixed(2)+'초'];
      const names = ['공격력','사거리','공격 간격'];
      return '<div class="unitStats">'+chips.map((chip,i)=>
        '<div><span>'+chip+'</span><small>'+names[i]+'</small><b>'+values[i]+'</b></div>').join('')+'</div>'+
        (path.length?'<div class="stdPath"><small>앞으로 만들 수 있어요</small>' + path.map(x => '<p>' + x + '</p>').join('') + '</div>':'<div class="stdPath">최고 등급이에요</div>');
    } catch { return ''; }
  };

  // ── 조커 선택: 열리자마자 잘못 눌리는 것 방지(0.45초 입력 무시, 추가 확인창 없음) + 새로고침은 오른쪽 위 작은 아이콘
  let guardedCard, guardTimer;
  if (box) new MutationObserver(() => {
    const first = box.querySelector('.options button');
    if (!box.classList.contains('jokerchoice') || !first || first === guardedCard) return;
    guardedCard = first;
    clearTimeout(guardTimer);
    box.classList.add('stdGuard');
    guardTimer = setTimeout(() => box.classList.remove('stdGuard'), 450);
    // Keep both controls in their flex row when Loki and refresh are available.
  }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

  // ── 보상형 광고 모의 화면 (실제 광고 SDK 연결 전, 브라우저 확인창 대신 게임 안 화면)
  window.stdMockAd = done => {
    const wrap = document.createElement('div');
    wrap.className = 'stdAd'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-label', '광고');
    wrap.innerHTML = '<div class="stdAdBox"><small>광고 · 테스트 화면</small><b>광고를 끝까지 보면<br>조커 카드를 새로 받아요</b><div class="stdAdBar"><i></i></div><span class="stdAdLeft">3</span><div class="stdAdBtns"><button type="button" class="stdAdSkip">그만 보기</button><button type="button" class="stdAdGet" disabled>보상 받기</button></div></div>';
    document.body.append(wrap);
    let left = 3, finished = false;
    const end = ok => { if (finished) return; finished = true; clearInterval(t); wrap.remove(); done(ok); };
    const get = wrap.querySelector('.stdAdGet'), label = wrap.querySelector('.stdAdLeft');
    const t = setInterval(() => { left--; label.textContent = left > 0 ? String(left) : '완료'; if (left <= 0) { clearInterval(t); get.disabled = false; get.focus(); } }, 1000);
    wrap.querySelector('.stdAdSkip').onclick = () => end(false);
    get.onclick = () => end(true);
  };

  // ── 족보 임팩트 연출 (12/11 대표 지시: 높은 패가 나오면 확실히 체감) — 전투 판정과 무관한 화면 연출만
  const handLevel = rn => {
    const n = String(rn || '');
    if (/한상차림/.test(n)) return 6;
    if (/풀코스|사대진미|수라상/.test(n)) return 5;
    if (/정찬/.test(n)) return 4;
    if (/삼합|삼합|일미|페어링 코스/.test(n)) return 3;
    return 0;
  };
  const LV = { 3: ['', 'lv3'], 4: ['대박 패!', 'lv4'], 5: ['특급 족보!', 'lv5'], 6: ['전설의 한 상!', 'lv6'] };
  let lastBurst = 0;
  function handBurst(rn) {
    const lv = handLevel(rn); if (!lv) return;
    if (typeof window.stdRankFx === 'function') return; // Impact and haptics share one clock.
    const now = performance.now(); if (now - lastBurst < 600) return; lastBurst = now;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const field = $('field'); if (!field) return;
    document.querySelector('.stdHand')?.remove();
    const el = document.createElement('div');
    el.className = 'stdHand ' + LV[lv][1]; el.setAttribute('role', 'status');
    el.innerHTML = '<small>' + LV[lv][0] + '</small><b>' + String(rn).split(' · ')[0] + '</b>';
    field.append(el);
    setTimeout(() => el.remove(), lv >= 5 ? 1700 : 1300);
    if (!reduced && lv >= 5) { const f = document.createElement('i'); f.className = 'stdFlashLayer'; field.append(f); setTimeout(() => f.remove(), 520); }
    if (!reduced && lv >= 6) field.animate?.([{ translate: '0 0' }, { translate: '-6px 3px' }, { translate: '5px -4px' }, { translate: '-3px 2px' }, { translate: '0 0' }], { duration: 380 });
    if (!reduced && lv >= 4 && $('arrivalHaptic')?.checked) try { navigator.vibrate?.(lv >= 6 ? [40, 40, 80] : 35); } catch {}
  }
  // ── 역전·결정타 컷인 (12/13 대표 지시: 유희왕 GX 역전 소환처럼 좋은 상황일수록 극적이고 웅장하게)
  // 판정은 건드리지 않고, 연출 동안만 양쪽 전투 시간을 멈춘다(공정). 탭하면 바로 결정타로 넘어간다.
  let cutCur = null, lastCine = -1e9;
  // Independent ownership so skipping a rank never releases a guardian/dish cut-in.
  let rankPause = null;
  window.stdRankPaused = () => rankPause === player && !!rankPause;
  // Stop the render/auto-action loop as well as both simulation steps.
  if (typeof window.battleClockActive === 'function') {
    const active = window.battleClockActive;
    window.battleClockActive = () => !window.stdRankPaused() && active();
  }
  window.stdHoldRank = owner => {
    rankPause = owner;
    return () => {
      if (rankPause !== owner) return;
      rankPause = null;
      if (owner === player && typeof prev !== 'undefined') prev = performance.now();
    };
  };
  if (typeof window.step === 'function' && !window.step.stdCine) {
    const baseStep = window.step;
    window.step = function (...a) {
      if (cutCur || window.stdRankPaused()) return;
      const s = a[0], was = s && s.status;
      const out = baseStep.apply(this, a);
      try { if (s && was === 'live' && s.status === 'lost' && typeof window.stdBeforeLose === 'function' && window.stdBeforeLose(s)) return out; } catch {}
      try { if (s && was === 'live' && s.status !== 'live' && typeof player !== 'undefined' && s === player && !tutorialActive) dispatchEvent(new CustomEvent('stdmatchend', { detail: { status: s.status, kills: s.kills, wave: s.wave } })); } catch {}
      return out;
    };
    window.step.stdCine = true;
  }
  const sound = name => window.combatAudio?.play(({summon_rare:'cutin',summon_mythic:'legend'})[name]||name, name==='summon_mythic'||name==='jackpot'?7:4);
  function dangerOf(s) {
    try { const alive = s.enemies.filter(e => e.hp > 0); const lim = typeof defeatLimit === 'function' ? defeatLimit() : 100;
      return alive.length >= lim * .6 || alive.some(e => e.type === 'boss'); } catch { return false; }
  }
  // Measure a single sprite, not the entire atlas. Keep the rank badge on load failure.
  function cinePortrait(box, art, rank, fallback) {
    const badge = ['medal-purple', 'medal-gold', 'trophy', 'trophy-laurel'][rank];
    const image = new Image();
    image.alt = '';
    image.src = 'art/ui/icon-' + badge + '.webp';
    box.append(image);
    if (!art) art = fallback?.() || '';
    if (!art) return;
    const template = document.createElement('template');
    template.innerHTML = art;
    const piece = template.content.firstElementChild;
    if (!piece) return;
    // Test the detached cut-in once. Global :has([style]) selectors otherwise
    // invalidate unrelated battle panels on every projectile movement.
    box.classList.toggle('smallSource', !!template.content.querySelector('[style*="evo-r05"],[style*="evo-r03"],[style*="evo-food-r02"],[style*="evo-r06"],[style*="actor-"]'));
    const direct = piece.tagName === 'IMG';
    const src = direct ? piece.getAttribute('src') : piece.style.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
    if (!src) {
      // Composite ingredient previews have individual child backgrounds.
      if (piece.matches('.recipeIngredientPreview') && piece.childElementCount) box.replaceChildren(piece);
      else {
        const alt = fallback?.();
        if (alt && alt !== art) { box.replaceChildren(); cinePortrait(box, alt, rank); }
      }
      return;
    }
    const sizes = direct ? [100, 100] : piece.style.backgroundSize.split(' ').map(parseFloat);
    const probe = new Image();
    probe.onload = () => {
      const side = !direct&&piece.style.backgroundSize==='contain'?Math.min(probe.naturalWidth,probe.naturalHeight):Math.floor(Math.min(probe.naturalWidth * 100 / sizes[0], probe.naturalHeight * 100 / sizes[1]));
      if (!box.isConnected) return;
      if (side > 160) box.style.setProperty('--native', side / Math.max(1, window.devicePixelRatio || 1) + 'px');
      box.replaceChildren(direct ? probe : piece);
      if (!direct) window.art53?.focusArt(piece);
    };
    probe.onerror = () => {
      const alt = fallback?.();
      if (alt && alt !== art && box.isConnected) { box.replaceChildren(); cinePortrait(box, alt, rank); }
    };
    probe.alt = '';
    probe.src = src;
  }
  function cutIn(res, lv, comeback, opt = {}) {
    window.stdRankFx?.cancel?.();
    const host = document.getElementById('field')?.parentElement || document.body;
    const r = res.r, u = res.u;
    let art = ''; try { const large = u && window.art53?.preview(u.id,u.grade,true); const own = u && window.stdAssets?.cutin?.[u.id]; if (large) art=large; else if (own) art = '<img src="' + own + '" alt="">'; else art = typeof resultArt === 'function' && r && u ? resultArt(r, u.grade) : ''; } catch {}
    let who = ''; try { who = typeof foodMonsterName === 'function' && u ? foodMonsterName(u.id, u.grade) : (r?.name || ''); } catch {}
    const hand = opt.title || String(res.rn || '').split(' · ')[0];
    const rank = lv >= 6 ? 3 : /수라상/.test(hand) ? 2 : /풀코스/.test(hand) ? 1 : 0;
    const el = document.createElement('div');
    el.className = 'stdCine' + (lv >= 6 ? ' lv6' : '') + (comeback ? ' comeback' : '') + (opt.cls ? ' ' + opt.cls : '');
    el.setAttribute('role', 'status');
    el.innerHTML = '<i class="cineBar cineBarT"></i><i class="cineBar cineBarB"></i><i class="cineRays"></i>' +
      '<div class="cineBand"><div class="cineArt"></div></div>' +
      '<div class="cineText"><b></b><em></em></div><i class="cineFlash"></i><i class="cineRing"></i>';
    el.dataset.rank = rank;
    // main s63: 그림이 아직 안 받아졌으면 기다렸다가 띄우고(배지 유지), 못 받으면 dishArt 대체 그림.
    cinePortrait(el.querySelector('.cineArt'), art, rank, () => { try { return u && r && typeof dishArt === 'function' ? dishArt(r) : ''; } catch { return ''; } });
    const band = el.querySelector('.cineBand');
    for (let i = 0; i < 9 + rank * 4; i++) {
      const spark = document.createElement('i');
      spark.className = 'cineSpark';
      spark.style.cssText = 'left:' + (16 + i * 37 % 68) + '%;top:' + (i * 53 % 100) + '%;animation-delay:-' + i * .17 + 's';
      band.append(spark);
    }
    const logo = !opt.title && window.stdRankFx?.logo?.(hand);
    const headline = el.querySelector('.cineText b');
    headline.textContent = logo || hand;
    if (logo) headline.classList.add('rankLogo');
    el.querySelector('em').textContent = opt.sub ?? who;
    host.append(el);
    const title = el.querySelector('.cineText b');
    const ratio = host.clientWidth * .54 / title.scrollWidth;
    if (ratio < 1) title.style.fontSize = Math.floor(parseFloat(getComputedStyle(title).fontSize) * ratio) + 'px';
    cutCur = el; lastCine = performance.now();
    // Only animate the loaded illustration. A badge or fallback has no weapon socket.
    const portraitSwing = setTimeout(() => {
      const sprite = el.querySelector('.cineArt > .evoActor');
      if (u && sprite && cutCur === el && !done)
        window.summonCine?.reveal(sprite, u.id, u.grade, 640);
    }, 550);
    sound(lv >= 6 ? 'summon_mythic' : 'summon_rare');
    try { window.stdMusic?.duck(lv >= 6 ? 2700 : 2300); } catch {}
    if ($('arrivalHaptic')?.checked) try { navigator.vibrate?.([30, 60, 30]); } catch {}
    let done = false;
    const impact = () => {
      if (done) return; done = true;
      clearTimeout(portraitSwing);
      el.classList.add('impact'); sound(lv >= 6 ? 'jackpot' : 'critical');
      if ($('arrivalHaptic')?.checked) try { navigator.vibrate?.([80, 40, 120]); } catch {}
      const f = document.getElementById('field');
      f?.animate?.([{ translate: '0 0' }, { translate: '-9px 5px' }, { translate: '8px -6px' }, { translate: '-5px 3px' }, { translate: '3px -2px' }, { translate: '0 0' }], { duration: 460 });
      setTimeout(() => { if (cutCur === el) cutCur = null; try { if (typeof prev !== 'undefined') prev = performance.now(); } catch {} }, 380);
      setTimeout(() => el.remove(), 900);
    };
    const t = setTimeout(impact, lv >= 6 ? 2100 : 1700);
    el.addEventListener('pointerdown', () => { clearTimeout(t); impact(); }, { once: true });
    setTimeout(() => { if (!done) impact(); }, 4000);
  }
  function maybeCutIn(res) {
    if (!res || window.summonCine?.eligible(res.u) || matchMedia('(prefers-reduced-motion: reduce)').matches || cutCur) return false;
    // The old slanted ribbon used to jump in here and cancel the drawn scene of the hand (대표 2026-12-25).
    if (typeof window.stdRankFx === 'function') return false;
    const lv = handLevel(res.rn);
    const comeback = lv >= 4 && dangerOf(player);
    if (!(lv >= 5 || comeback)) return false;
    if (performance.now() - lastCine < 15000 && lv < 6) return false;
    cutIn(res, lv, comeback); return true;
  }
  // 상위 합성 최초 성공 시 무조건 컷인 (15초 제한 무시, 판마다 요리몬 종류별 1회)
  const seenGuardian = new WeakMap();
  if (typeof window.merge === 'function' && !window.merge.stdCine) {
    const baseMerge = window.merge;
    window.merge = function (s, a, b, p) {
      const ok = baseMerge.apply(this, arguments);
      try {
        if (ok && typeof player !== 'undefined' && s === player && !tutorialActive && !matchMedia('(prefers-reduced-motion: reduce)').matches && !cutCur) {
          const u = s.board[b], r = u && dish(u.id);
          if (r && r.sources) {
            const seen = seenGuardian.get(s) || new Set(); seenGuardian.set(s, seen);
            dispatchEvent(new CustomEvent('stdguardian', { detail: { id: r.id } }));
            if (!window.summonCine?.eligible(u) && !seen.has(r.id)) { seen.add(r.id); cutIn({ rn: '', r, u }, 6, false, { title: foodMonsterName(u.id,u.grade), sub: '★'+u.grade+' 상위 요리몬 탄생', cls: 'guardian' }); }
          }
        }
      } catch {}
      return ok;
    };
    window.merge.stdCine = true;
  }
  // 빈 화면 공통: 큰 안내 + 바로 가기 버튼 (메이저 게임 관례 — 빈 화면에서 다음 행동을 바로 제시)
  window.stdEmpty = (title, sub, label, fn) => {
    const box = document.createElement('section'); box.className = 'stdEmpty';
    const t = document.createElement('strong'); t.textContent = title;
    const p = document.createElement('p'); p.textContent = sub;
    box.append(t, p);
    if (label) { const b = document.createElement('button'); b.type = 'button'; b.className = 'stdEmptyGo'; b.textContent = label; b.onclick = fn; box.append(b); }
    return box;
  };
  const TERM_G = /(^|[^A-Za-z0-9_])G([1-9])(?![0-9A-Za-z_])/g;
  const fixText = n => { const t = n.nodeValue; if (!t || !t.includes('G')) return; const v = t.replace(TERM_G, '$1★$2'); if (v !== t) n.nodeValue = v; };
  const walk = root => { if (!root) return; if (root.nodeType === 3) { fixText(root); return; } if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(root.nodeName)) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue; fixText(n); } };
  walk(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fixText(m.target); else for (const n of m.addedNodes) walk(n); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.stdCutInTest = (rn, comeback, u) => cutIn({ rn, r: u && typeof dish === 'function' ? dish(u.id) : null, u: u || null }, handLevel(rn), !!comeback);

  if (typeof window.cook === 'function' && !window.cook.stdWrapped) {
    const base = window.cook;
    window.cook = function (s, ...rest) {
      const res = base.call(this, s, ...rest);
      try { if (res && typeof player !== 'undefined' && s === player && typeof tutorialActive !== 'undefined' && !tutorialActive) { dispatchEvent(new CustomEvent('stdcook', { detail: { level: handLevel(res.rn), rn: res.rn } })); if (!maybeCutIn(res)) handBurst(res.rn); } } catch {}
      return res;
    };
    window.cook.stdWrapped = true;
  }
})();
// 2026-12-13 대표(반복 지시): 어떤 창이든 창 바깥 아무 곳이나 누르면 닫힘. 반드시 골라야 하는 창(조커 선택 등)은 닫기 버튼이 없으므로 그대로 둠.
(()=>{
 const CLOSE=/^(취소|닫기|돌아가기|나중에|×|✕|X)$/;
 const closer=root=>root&&([...root.querySelectorAll('button')].find(b=>!b.disabled&&b.offsetParent&&(b.matches('.x,.close,[aria-label*="닫기"],.gfxOk')||CLOSE.test(b.textContent.trim()))));
 document.addEventListener('click',e=>{
  const ov=document.getElementById('overlay');
  if(ov&&!ov.hidden&&e.target===ov){const b=closer(document.getElementById('dialog'));if(b){e.stopPropagation();b.click()}return}
  const d=e.target;
  if(d instanceof HTMLDialogElement&&d.open){const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){const b=d.querySelector('#cancelBuy,#shopDemo > button:last-child,#shopDetail > button:last-child,.ui-confirm__row [data-act=no]:not([hidden]),.authClose,.batchConfirm footer button:first-child,.collectionClose')||closer(d);
    if(b||d.matches('.ui-confirm,#buySheet,.batchConfirm,.sysOdds,#shopDetail,#shopDemo,#chefAuth')){
     e.preventDefault();e.stopImmediatePropagation();
     if(b&&!b.disabled)b.click();
     else if(d.matches('.ui-confirm[data-alert=true]'))d.querySelector('[data-act=yes]').click();
    }}}
 },true);
})();

// 12/14 대표 '조커 끝나고 맵이 밀림': 모바일 크롬이 전체화면 전환·패널 변화 뒤 컨테이너 단위(cqw/cqh)를 늦게 갱신해 맵이 작게 남고 위로 밀림
// → 맵 영역 크기가 바뀌면 필드 크기를 픽셀로 다시 박고, 지형 그림도 강제로 다시 그림
(() => {
  if (!window.ResizeObserver) return;
  const seen = new WeakSet();
  const sync = (v) => {
    const w = v.clientWidth;
    const rows = getComputedStyle(v).gridTemplateRows.split(' ');
    const h = rows.length > 1 ? parseFloat(rows[0]) : v.clientHeight;
    if (!w || !h) return;
    for (const f of v.querySelectorAll(':scope > #field, :scope > #rivalField')) {
      // Keep the terrain refresh for a real resize. Turn changes often
      // report exactly the same box and must not hide/reflow the map.
      if (f.style.width === w + 'px' && f.style.height === h + 'px') continue;
      if (f.style.width !== w + 'px') f.style.setProperty('width', w + 'px', 'important');
      if (f.style.height !== h + 'px') f.style.setProperty('height', h + 'px', 'important');
      // A size change invalidates the terrain without a synchronous hide/show.
    }
  };
  // Reuse the observed content box instead of querying the whole arena on every hit.
  const ro = new ResizeObserver(es => es.forEach(({target:v, contentRect:r}) => {
    sync(v);
    if (v.parentElement?.id === 'myArena' && r.width && r.height) {
      v.style.setProperty('--arena-w', r.width / 100 + 'px');
      v.style.setProperty('--arena-h', r.height / 100 + 'px');
      v.classList.add('arenaMeasured');
    }
  }));
  const watch = () => document.querySelectorAll('.mapViewport').forEach((v) => { if (!seen.has(v)) { seen.add(v); ro.observe(v); } });
  watch(); setInterval(watch, 2000);
  let pending=0;
  const all = () => {
    if(pending)return;
    pending=requestAnimationFrame(()=>{pending=0;document.querySelectorAll('.mapViewport').forEach(sync)});
  };
  addEventListener('resize', all);
  document.addEventListener('fullscreenchange', () => { requestAnimationFrame(all); setTimeout(all, 400); });
  document.addEventListener('close', () => setTimeout(all, 50), true);
  // ResizeObserver already tracks viewport changes between turns.
  document.addEventListener('visibilitychange', () => setTimeout(all, 200));
})();

// 2026-12-27 누르는 곳마다 짧은 진동: 단추·탭·카드처럼 눌리는 것은 모두 한 번 톡 울린다. 큰 연출의 진동은 뒤에 울려서 이것을 덮는다.
(()=>{
  const SEL='button,[role=button],[role=tab],[role=switch],[role=option],a[href],summary,select,label,input[type=checkbox],input[type=radio],input[type=range],[data-sys],[onclick]';
  let last=0;
  document.addEventListener('click',e=>{
    try{
      if(!e.isTrusted||!navigator.vibrate||document.getElementById('arrivalHaptic')?.checked===false)return;
      const t=e.target instanceof Element?e.target:null;if(!t)return;
      const hit=t.closest(SEL);
      if(hit?hit.disabled||hit.getAttribute('aria-disabled')==='true':getComputedStyle(t).cursor!=='pointer')return;
      const now=performance.now();if(now-last<40)return;last=now;
      navigator.vibrate(12);
    }catch{}
  },true);
})();
