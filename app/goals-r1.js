/* 짧은 목표·보스 예고 R1 (web-claude, 리서치 R01: 14 적용#5·02 당장#5·#8)
 * ① 첫 판 시작 시 "첫 목표: 10라운드 보스" 안내 ② 10라운드마다 목표 달성 축하 + 다음 목표 한 줄
 * ③ 보스 라운드 4초 전 예고(배너·진동). 판정·보상·저장은 건드리지 않음(표시만). */
(function (root) {
  'use strict';
  if (root.NyamGoalsR1 || typeof startRound !== 'function') return;
  root.NyamGoalsR1 = { version: 'goals-r1' };
  const say = (s, big) => { try { big ? milestone(s) : banner(s, '#ffe08a'); } catch (e) {} };
  const orig = startRound;
  startRound = function () {
    const before = G ? G.r : 0;
    const out = orig.apply(this, arguments);
    try {
      if (!G || G.mode === 'tower' || G.daily || G.bench) return out;
      const r = G.r;
      if (r === G.startR || (before === 0 && r === 1)) setTimeout(() => say('첫 목표: ' + (Math.floor((r - 1) / 10) + 1) * 10 + '라운드 보스를 물리쳐요!'), 1800);
      else if (r > 1 && (r - 1) % 10 === 0 && !G.boss) {
        const done = r - 1, next = done + 10, big = next % 100 === 0;
        say('목표 달성! ' + done + '라운드 돌파', true);
        setTimeout(() => say('다음 목표: ' + next + '라운드 ' + (big ? '맵 보스' : '보스')), 2600);
      }
    } catch (e) {}
    return out;
  };
  let warned = -1;
  setInterval(() => {
    try {
      if (typeof state === 'undefined' || state !== 'play' || !G || G.mode === 'tower' || G.phase !== 'wave') return;
      if (G.boss || warned === G.r || !isBoss(G.r + 1) || G.wt > 4 || G.wt <= 0) return;
      warned = G.r;
      say('4초 뒤 ' + ((G.r + 1) % 100 === 0 ? '맵 보스' : '보스') + ' 등장! 강한 친구를 길목에 모아요');
      try { vib([30, 40, 30]); } catch (e) {}
      try { (SFX.warn || SFX.boss || function () {})(); } catch (e) {}
    } catch (e) {}
  }, 250);
})(typeof window !== 'undefined' ? window : globalThis);
