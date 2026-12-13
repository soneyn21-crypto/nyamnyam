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
  const paintProfile = () => { profile.innerHTML = '<span class="lobAvatar" aria-hidden="true"></span><span class="lobWho"><span class="lobName"></span><small>내 프로필</small></span>'; profile.querySelector('.lobName').textContent = nick(); profile.setAttribute('aria-label', '내 프로필 · ' + nick()); };
  paintProfile();
  profile.onclick = () => {
    const d = document.createElement('dialog'); d.className = 'stdGradeSheet lobProfileSheet';
    d.innerHTML = '<header><h3>내 프로필</h3><button type="button" class="stdX" aria-label="닫기"></button></header><label class="lobNickRow">닉네임<input maxlength="10" autocomplete="off"></label><div class="lobProfileBtns"><button type="button" class="stdGradeGo lobSave">저장</button><button type="button" class="lobLook">외형 꾸미기</button><button type="button" class="lobLook lobChara">내 캐릭터</button></div><small>닉네임과 외형은 이 기기에 저장돼요.</small>';
    const input = d.querySelector('input'); input.value = nick() === '게스트 셰프' ? '' : nick(); input.placeholder = '게스트 셰프';
    d.querySelector('.stdX').onclick = () => d.close();
    d.querySelector('.lobSave').onclick = () => { try { localStorage.setItem(NICK, input.value.trim().slice(0, 10)); } catch {} paintProfile(); d.close(); };
    d.querySelector('.lobLook').onclick = () => { d.close(); try { chefAvatar.open(); } catch {} }; d.querySelector('.lobChara').onclick = () => { d.close(); window.stdCharacter?.open(); };
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  };
  const wallet = make('div', 'lobWallet');
  const coin = (key, label) => {
    const b = make('button', 'lobCoin', { type: 'button' });
    b.dataset.key = key;
    b.setAttribute('aria-label', label + ' 충전하러 가기');
    b.onclick = () => $('collectionOpen')?.click();
    wallet.append(b);
    return b;
  };
  const gold = coin('gold', '골드'); gold.onclick = () => $('shopOpen')?.click();
  const tokens = coin('tokens', '장보기 토큰'), mileage = coin('mileage', '마일리지');
  const tools = make('div', 'lobTools');
  top.append(profile, wallet, tools);

  const side = make('div', 'lobSide');
  const main = make('div', 'lobMain');
  const nav = make('nav', 'lobNav', { ariaLabel: '로비 메뉴' });
  nav.setAttribute('aria-label', '로비 메뉴');

  const move = (id, to) => { const n = $(id); if (n) to.append(n); return n; };
  // 하단 탭: 자주 쓰는 순서
  for (const id of ['shopOpen', 'collectionOpen', 'heroOpen', 'homeBook', 'homeRanks']) move(id, nav);
  const portraitShop = $('portraitStore');
  if (portraitShop) { portraitShop.innerHTML = nav.querySelector('#shopOpen').innerHTML; portraitShop.setAttribute('aria-label', '상점'); nav.prepend(portraitShop); }
  // 왼쪽 빠른 메뉴
  for (const id of ['homePaid', 'cinemaOpen']) move(id, side);
  // 오른쪽 위 도구
  move('homeSettings', tools);
  move('backWelcome', tools);
  // 가운데·오른쪽 아래 전투
  for (const id of ['record', 'firstPlayHint', 'resumeGame', 'deploy']) move(id, main);

  menu.prepend(top);
  menu.append(side, main, nav);

  function paint() {
    const st = (typeof collectionLab !== 'undefined' && collectionLab?.state) || {};
    gold.innerHTML = '<span class="lobCoinName">골드</span><b>' + Number(window.stdWallet?.gold || 0).toLocaleString('ko-KR') + '</b><i aria-hidden="true">+</i>';
    tokens.innerHTML = '<span class="lobCoinName">토큰</span><b>' + Number(st.tokens || 0).toLocaleString('ko-KR') + '</b><i aria-hidden="true">+</i>';
    mileage.innerHTML = '<span class="lobCoinName">마일리지</span><b>' + Number(st.mileage || 0).toLocaleString('ko-KR') + '</b><i aria-hidden="true">+</i>';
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
