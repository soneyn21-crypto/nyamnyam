// 2026-12-13 대표 지시: 메이저 게임 교과서형 로비.
// 상단 바(프로필·재화·설정) / 왼쪽 빠른 메뉴 / 오른쪽 아래 큰 전투 버튼 / 하단 탭.
// 기존 버튼을 그대로 옮겨 쓰므로 버튼 기능과 저장 데이터는 바뀌지 않는다.
(() => {
  const $ = id => document.getElementById(id);
  const menu = $('playMenu'), home = $('homeScreen');
  if (!menu || !home) return;
  const make = (tag, cls, attrs = {}) => { const n = document.createElement(tag); n.className = cls; Object.assign(n, attrs); return n; };

  const top = make('div', 'lobTop');
  // 프로필: 아바타 + 닉네임(이 기기 저장). 누르면 닉네임 변경·외형 꾸미기 (메이저 게임 관례)
  const NICK = 'nyamnyam.play.nick.v1';
  const nick = () => { try { return (localStorage.getItem(NICK) || '').trim() || '게스트 셰프'; } catch { return '게스트 셰프'; } };
  const profile = make('button', 'lobProfile', { type: 'button' });
  const paintProfile = () => { profile.innerHTML = '<span class="lobAvatar" aria-hidden="true"></span><span class="lobWho"><span class="lobName"></span><small>내 프로필</small></span>'; if(profile.dataset.patron)profile.querySelector('small').textContent='★ 첫 단골';profile.querySelector('.lobName').textContent = nick(); profile.setAttribute('aria-label', '내 프로필 · ' + nick()); };
  try{if(localStorage.getItem('nyamnyam.play.firstPurchase.v1'))profile.dataset.patron='첫 단골'}catch{}
  paintProfile();
  profile.onclick = () => {
    const d = document.createElement('dialog'); d.className = 'stdGradeSheet lobProfileSheet';
    d.innerHTML = '<header><h3>내 프로필</h3><button type="button" class="stdX" aria-label="닫기"></button></header><label class="lobNickRow">닉네임<input maxlength="10" autocomplete="off"></label><div class="lobProfileBtns"><button type="button" class="stdGradeGo lobSave">저장</button><button type="button" class="lobLook">스킨 상점</button></div><small>닉네임은 이 기기에 저장돼요.</small>';
    const input = d.querySelector('input'); input.value = nick() === '게스트 셰프' ? '' : nick(); input.placeholder = '게스트 셰프';
    const active=window.stdTitles.current();
    const book=make('button','titleOpen',{type:'button',textContent:'칭호 보관함　'+(active?active.name+' · '+active.effect:'장착하기')+'  ›'});
    book.onclick=()=>{d.close();window.stdTitles.open()};
    d.querySelector('.lobNickRow').after(book);
    d.querySelector('.stdX').onclick = () => d.close();
    d.querySelector('.lobSave').onclick = () => { try { localStorage.setItem(NICK, input.value.trim().slice(0, 10)); } catch {} paintProfile(); window.stdTitles?.sync(); d.close(); };
    d.querySelector('.lobLook').onclick = () => { d.close(); document.getElementById('shopOpen')?.click(); setTimeout(()=>document.querySelector('#store [data-section="skin"]')?.click(),60); };
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  };
  const wallet = make('div', 'lobWallet');
  const coin = (key, label) => {
    const b = make('button', 'lobCoin', { type: 'button' });
    b.dataset.key = key;
    b.setAttribute('aria-label', label + ' 충전하러 가기');
    b.onclick = () => {
      $('shopOpen')?.click();
      document.querySelector('#store .stdTabs [data-section=money]')?.click();
    };
    wallet.append(b);
    return b;
  };
  const gold = coin('gold', '골드'), cash = coin('cash', '다이아');
  const tools = make('div', 'lobTools');
  top.append(profile, wallet, tools);

  const side = make('div', 'lobSide');
  const awards=make('div','passAwards');
  for(const [monthly,title] of [[false,'시즌 패스'],[true,'월간 패스']]){
    const link=make('button','passAward');link.type='button';link.dataset.pass=monthly?'month':'season';
    const emblem=make('img','passEmblem',{alt:'',src:monthly?'art/kitchen/month.webp':'art/kitchen/season.webp'});
    link.append(emblem,make('span','passRibbon',{textContent:title}));
    link.onclick=()=>window.openPass(monthly);awards.append(link);
  }
  const main = make('div', 'lobMain');
  const nav = make('nav', 'lobNav', { ariaLabel: '로비 메뉴' });
  nav.setAttribute('aria-label', '로비 메뉴');

  const move = (id, to) => { const n = $(id); if (n) to.append(n); return n; };
  // 하단 탭: 자주 쓰는 순서
  for (const id of ['shopOpen', 'collectionOpen', 'heroOpen', 'homeBook', 'homeRanks']) move(id, nav);
  // 온라인(셰프 리그): 공개 대전, 친구 방, 시즌, 월드 보스. 2026-12-21 에 입구만 빠져 있던 것을 2027-01-02 대표 지시로 되살렸다.
  {
    const league = make('button', ''); league.type = 'button'; league.id = 'leagueOpen'; league.setAttribute('aria-label', '온라인'); league.title = '온라인';
    league.append(make('span', 'menuArt'), make('strong', '', { textContent: '온라인' }));
    let opening = false;
    league.onclick = () => { if (opening) return; opening = true;
      import('./league/ui.js?v=race1').then(m => m.openLeague(nick())).catch(() => window.nyamSysUI?.toast?.('온라인에 연결하지 못했어요. 잠시 후 다시 눌러 주세요.', true)).finally(() => { opening = false; }); };
    nav.append(league);
  }

  const portraitShop = $('portraitStore');
  if (portraitShop) { portraitShop.innerHTML = nav.querySelector('#shopOpen').innerHTML; portraitShop.setAttribute('aria-label', '상점'); nav.prepend(portraitShop); }
  // 왼쪽 빠른 메뉴
  for (const id of ['homePaid', 'cinemaOpen']) move(id, side);
  // 오른쪽 위 도구
  move('lobbyInstall', tools);
  move('homeSettings', tools);
  move('backWelcome', tools);
  // 가운데·오른쪽 아래 전투
  for (const id of ['record', 'firstPlayHint', 'resumeGame', 'deploy']) move(id, main);

  menu.prepend(top);
  menu.append(side, main, nav);

  // ── UI 청크 B (2026-12-13): 표준 용어·아이콘 노드·스테이지 배너. 버튼 기능과 저장은 그대로다. ──
  const LABEL = { dailyAtt: '출석', dailyMission: '미션', homePaid: '우편함', cinemaOpen: '스토리', portraitStore: '테마' };
  const relabel = () => {
    for (const [id, text] of Object.entries(LABEL)) {
      const b = $(id); if (!b) continue;
      b.classList.add('lobTile');
      let t = b.querySelector('.lobTileName');
      if (!t) { // 기존 글자(텍스트 노드·span)를 이름 칸 하나로 모은다
        b.querySelector(':scope>span:not([class])')?.remove();
        for (const n of [...b.childNodes]) if (n.nodeType === 3 && n.textContent.trim()) n.remove();
        t = make('span', 'lobTileName'); b.append(t);
      }
      if (t.textContent !== text) t.textContent = text;
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', text);
    }
    const back = $('backWelcome');
    if (back && !back.querySelector('.lobToolName')) { back.textContent = ''; back.append(make('span', 'lobToolName', { textContent: '타이틀' })); back.setAttribute('aria-label', '타이틀 화면으로'); }
  };
  // 스토리(옛 '시네마틱 극장') 창 제목과 프로필 창 버튼 위계
  { const t = $('cinemaTitle'); if (t) t.textContent = '스토리'; }
  // 세로 화면 테마 상점 바로가기(themes.js의 #portraitStore)를 로비 빠른 메뉴로 옮긴다(가로 회전 안내는 세로 지원 뒤 숨겨짐).
  const adopt = () => { const ps = $('portraitStore'); if (ps && ps.parentNode !== side) { side.append(ps); relabel(); } };
  new MutationObserver(relabel).observe(side, { childList: true });
  // 큰 시작 버튼: index.html enterLobby()가 '시작하기'/'처음부터'를 넣으면 표준 용어로 바꾼다.
  const deploy = $('deploy');
  const DEPLOY = { '시작하기': '게임 시작', '처음부터': '새 게임' };
  const fixDeploy = () => { const t = deploy?.textContent.trim(); if (t && DEPLOY[t]) deploy.textContent = DEPLOY[t]; };
  if (deploy) new MutationObserver(fixDeploy).observe(deploy, { childList: true, characterData: true, subtree: true });
  // 현재 스테이지 배너: 누르면 월드 맵(스테이지 선택)이 열린다.
  const stageCard = make('button', 'lobStage', { type: 'button' });
  stageCard.innerHTML = '<span class="lobStageArt" aria-hidden="true"></span><span class="lobStageText"><small class="lobStageNo"></small><b class="lobStageName"></b></span><span class="lobStars" aria-hidden="true"><i></i><i></i><i></i></span><span class="lobStageGo" aria-hidden="true"></span>';
  stageCard.onclick = () => $('worldOpen')?.click();
  main.insertBefore(stageCard, deploy || null);
  menu.append(awards);
  const paintStage = () => {
    if (window.nyamSysUI?.paintBanner?.()) return;
    let info; try { info = worldJourney.lobbyInfo(); } catch { stageCard.hidden = true; return; }
    stageCard.hidden = false;
    const stars = window.stdStars?.get?.(info.star) || 0;
    stageCard.querySelector('.lobStageArt').style.setProperty('--lob-scene', info.scene ? 'url("' + info.scene + '")' : 'none');
    stageCard.querySelector('.lobStageNo').textContent = '스테이지 선택  ›  ' + info.caption;
    stageCard.querySelector('.lobStageName').textContent = info.name + (info.mission ? ' · ' + info.mission : '');
    stageCard.querySelectorAll('.lobStars i').forEach((n, i) => n.classList.toggle('on', i < stars));
    stageCard.setAttribute('aria-label', '스테이지 선택  ›  ' + info.caption + ' ' + info.name + ' · 별 ' + stars + '개 · 스테이지 선택');
  };

  function paint() {
    adopt(); relabel(); fixDeploy(); paintStage();
    gold.innerHTML = '<span class="lobCoinName">골드</span><b>' + Number(window.stdWallet?.gold || 0).toLocaleString('ko-KR') + '</b><i aria-hidden="true">+</i>';
    cash.innerHTML = '<span class="lobCoinName">다이아</span><b>' + Number(window.stdWallet?.cash || 0).toLocaleString('ko-KR') + '</b><i aria-hidden="true">+</i>';
  }
  window.stdWallet?.on?.(() => { if (document.body.dataset.lobby) paint(); });
  const sync = () => {
    const on = !menu.hidden && !home.hidden;
    if (on) { document.body.dataset.lobby = '1'; paint(); } else delete document.body.dataset.lobby;
  };
  new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(sync).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', sync);
  addEventListener('focus', sync);
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('close', sync);
  sync();
})();
