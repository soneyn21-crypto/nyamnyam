/* 홈 로비 스킨 R1 (web-claude, 주형님 09:33 "메인 화면이 심심, 키비주얼에 걸맞게")
 * 04 키비주얼(art/home_l.webp)을 홈 전체 배경으로, 가운데 케이크 무대에 캐릭터·마스코트를 세우고
 * 기존 버튼·재화·카드(id·동작 그대로)를 유리 패널로 재배치. 그림 로드 실패 시 기존 홈 그대로.
 */
(function (root) {
  'use strict';
  if (root.NyamHomeSkin) return;
  const api = root.NyamHomeSkin = { version: 'home-skin-r1' };
  const bg = new Image();
  bg.onload = () => { document.documentElement.classList.add('hs-ok'); sync(); };
  const LOB = 'art/lobby_' + 'abc'[Math.floor(Math.random() * 3)] + '.webp';
  bg.src = LOB;

  const css = document.createElement('style');
  css.textContent = `
html.hs-ok #home.on{background:#1d3557 url(${LOB}) center 60%/cover no-repeat!important}
html.hs-ok #home.on::before{content:'';position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(10,24,48,0) 45%,rgba(10,24,48,.42) 100%),linear-gradient(180deg,rgba(14,40,80,.30),rgba(14,40,80,0) 26%,rgba(14,40,80,0) 60%,rgba(8,18,36,.55));z-index:0}
html.hs-ok #home.on>*{z-index:1}
.hs-glass{background:rgba(255,250,242,.80)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:2px solid #e9c46a!important;box-shadow:0 0 0 2px rgba(20,40,70,.55),0 8px 20px rgba(10,20,40,.35)!important;border-radius:18px!important}
#hs-stage{position:fixed;pointer-events:none;z-index:45;display:flex;align-items:flex-end;justify-content:center;gap:2vh}
#hs-stage .hs-hero{display:flex;align-items:flex-end;justify-content:center;width:40vh;height:40vh;filter:drop-shadow(0 8px 6px rgba(20,30,50,.45));animation:hsBob 3.2s ease-in-out infinite}
#hs-stage canvas{width:18vh;height:18vh;filter:drop-shadow(0 6px 6px rgba(90,40,30,.35));animation:hsBob 2.6s ease-in-out infinite .4s}
@keyframes hsBob{50%{transform:translateY(-1.2vh)}}
@media (orientation:landscape) and (min-width:560px){
 html.hs-ok #home.on{display:block!important;overflow:hidden!important}
 html.hs-ok #home.on #nyup-toolbar{position:fixed!important;left:12px;top:8px;width:auto!important;gap:8px;background:none!important;border:0!important;box-shadow:none!important}
 html.hs-ok #home.on .nyup-home-name{font-size:26px!important;color:#fff!important;-webkit-text-stroke:0;text-shadow:2px 0 0 #1d3557,-2px 0 0 #1d3557,0 2px 0 #1d3557,0 -2px 0 #1d3557,2px 2px 0 #1d3557,-2px 2px 0 #1d3557,2px -2px 0 #1d3557,-2px -2px 0 #1d3557,0 5px 0 #e9a23b,0 8px 12px rgba(0,0,0,.35);letter-spacing:1px}
 html.hs-ok #home.on #h_snd{position:static!important;min-height:36px!important;height:36px!important;padding:0 12px!important}
 html.hs-ok #home.on .top{position:fixed!important;right:12px;top:8px;width:auto!important;gap:6px}
 html.hs-ok #home.on .top .cur{background:rgba(255,250,242,.88)!important;border:2px solid #fff!important;border-radius:999px!important;box-shadow:0 0 0 2px rgba(20,40,70,.5),0 3px 8px rgba(10,20,40,.3)!important;height:32px;min-width:84px}
 html.hs-ok #home.on #h_hero{position:fixed!important;left:12px;top:56px;width:min(270px,32vw)!important;height:auto!important;min-height:0!important;padding:8px 10px!important;display:block!important}
 html.hs-ok #home.on #h_hero .cbic{display:none!important}
 html.hs-ok #home.on #h_hero .cbt,html.hs-ok #home.on #h_hero .cchips{margin-left:0!important;width:auto!important}
 html.hs-ok #home.on #h_hero .cbt b{font-size:18px!important}
 html.hs-ok #home.on #h_hero .cchips{margin-top:2px}
 html.hs-ok #home.on #h_hero .cchip{height:46px!important}
 html.hs-ok #home.on #mascotCard{position:fixed!important;left:12px;top:calc(56px + 136px);width:min(300px,34vw)!important;margin:0!important}
 html.hs-ok #home.on .nyam-home-guide,html.hs-ok #home.on #h_stats{display:none!important}
 html.hs-ok #home.on #stage{position:fixed!important;left:12px;bottom:10px;width:min(300px,34vw)!important;height:min(64px,16vh)!important;border-radius:16px;overflow:hidden}
 html.hs-ok #home.on #h_pow{position:fixed!important;right:12px;bottom:calc(26px + 74px + 8px + 76px + 8px);width:auto!important;padding:4px 12px!important}
 html.hs-ok #home.on #nyam-brand-actions{position:fixed!important;right:12px;bottom:calc(26px + 74px + 8px);width:min(340px,40vw)!important;height:auto!important}
 html.hs-ok #home.on #nyam-brand-actions #h_go.go,html.hs-ok #home.on #h_go{height:76px!important;min-height:76px!important;border-radius:22px!important;background:linear-gradient(180deg,#ffd76a,#ff9a3c 55%,#f0702a)!important;border:3px solid #fff!important;box-shadow:0 6px 0 #c4501c,0 10px 22px rgba(200,80,30,.45)!important;color:#fff!important;text-shadow:0 2px 0 #b9481a;font-size:30px!important;animation:hsGlow 2.4s ease-in-out infinite}
 html.hs-ok #home.on #h_go small{color:#fff6e0!important;text-shadow:0 1px 0 #b9481a}

 /* UI R02 (07 UI부 네이비·골드 부품) */
 html.hs-ok #home.on #nyam-brand-actions #h_go.go,html.hs-ok #home.on #h_go{background:url(art/ui2/go.webp) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;filter:drop-shadow(0 6px 8px rgba(10,20,40,.45));animation:hsGlow2 2.4s ease-in-out infinite;text-shadow:0 2px 0 #b9481a,0 0 8px rgba(120,40,0,.4)}
 @keyframes hsGlow2{50%{filter:drop-shadow(0 6px 8px rgba(10,20,40,.45)) drop-shadow(0 0 14px rgba(255,190,80,.85))}}
 html.hs-ok #home.on .top .cur{background:url(art/ui2/capsule.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;filter:drop-shadow(0 3px 4px rgba(10,20,40,.4))}
 html.hs-ok #home.on .top .cur,html.hs-ok #home.on .top .cur *{color:#f8fafc!important;text-shadow:0 1px 2px rgba(0,0,0,.6)}
 html.hs-ok body #home.on .menu .mb{background:url(art/ui2/medal.webp) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;filter:drop-shadow(0 4px 5px rgba(10,20,40,.45))}
 html.hs-ok body #home.on .menu .mb,html.hs-ok body #home.on .menu .mb *{color:#f8fafc!important;text-shadow:0 1px 2px #0b1a30,0 0 4px #0b1a30}
 @keyframes hsGlow{50%{box-shadow:0 6px 0 #c4501c,0 10px 30px rgba(255,170,60,.85)}}
 html.hs-ok #home.on .menu{position:fixed!important;right:12px;bottom:26px;width:min(420px,48vw)!important;height:74px!important;display:flex!important;gap:6px;justify-content:flex-end;background:none!important;box-shadow:none!important;border:0!important}
 html.hs-ok #home.on .menu .mb{width:66px!important;height:70px!important;border-radius:50% 50% 18px 18px!important;background:radial-gradient(circle at 50% 30%,#fff,#e8f1fb 72%)!important;border:3px solid #e9c46a!important;box-shadow:0 4px 0 #1d3557,0 6px 14px rgba(10,20,40,.4)!important}
 html.hs-ok #home.on .nyup-home-utilities{position:fixed!important;right:12px;left:auto!important;top:46px;width:min(354px,44vw)!important;height:34px!important;z-index:2}
 html.hs-ok #home.on #mascotCard{max-height:104px;overflow:hidden;font-size:12.5px!important;line-height:1.3!important;padding:6px 8px!important}
 html.hs-ok #home.on #mascotCard button{min-height:38px!important;padding:4px 10px!important;font-size:14px!important}
 html.hs-ok #home.on #stage{height:62px!important;bottom:8px!important}
 html.hs-ok #home.on .menu{width:min(540px,62vw)!important;gap:5px!important}
 html.hs-ok #home.on .menu .mb{width:58px!important;flex:0 0 58px}
 html.hs-ok #home.on .menu .mb *{white-space:nowrap!important;font-size:12.5px!important}
 #hs-stage{left:46%;transform:translateX(-50%);bottom:24vh}
}
@media (orientation:portrait),(max-width:559px){
 html.hs-ok #home.on{background-position:center top!important;background-size:auto 46vh!important;background-color:#1d3557!important}
 #hs-stage{display:none!important}
}
`;
  document.head.appendChild(css);

  function sync() {
    const h = document.getElementById('home');
    let st = document.getElementById('hs-stage');
    const on = h && h.classList.contains('on') && document.documentElement.classList.contains('hs-ok');
    if (!on) { if (st) st.style.display = 'none'; return; }
    ['#h_hero', '#mascotCard', '#stage', '#h_pow'].forEach(s => { const e = h.querySelector(s); if (e && !e.classList.contains('hs-glass')) e.classList.add('hs-glass'); });
    if (!st) { st = document.createElement('div'); st.id = 'hs-stage'; st.innerHTML = '<div class="hs-hero"></div>'; document.body.appendChild(st); }
    st.style.display = 'flex';
    // 확정 그림체(2026-12-08 15종)만 무대에: 고른 마스코트, 없으면 몽젤. 옛 캐릭터 그림은 무대에 올리지 않음
    const he = st.querySelector('.hs-hero');
    let pick = 'mongjel';
    try { const ms = (typeof M !== 'undefined' && M.mascot && M.mascot.id) || ''; pick = { mong: 'mongjel', lion: 'lion', soda: 'soda', dark: 'dark' }[ms] || 'mongjel'; } catch (e) {}
    const url = 'assets/art-r1/' + pick + '-evo/' + pick + '_s1.webp';
    if (he.dataset.k !== url) { he.dataset.k = url; he.innerHTML = '<img src="' + url + '" alt="" style="width:100%;height:100%;object-fit:contain;object-position:50% 100%">'; }
    const old = st.querySelector('canvas'); if (old) old.remove();
  }
  setInterval(sync, 700);
  api.sync = sync;
})(window);

/* web-claude R3 (2026-12-09): 남은 크림·분홍 패널을 네이비 유리로, 할 일 표시를 빨간 점으로 (표시만) */
(function(){if(document.getElementById('hs-r3'))return;const s=document.createElement('style');s.id='hs-r3';s.textContent=`
html.hs-ok #home.on .hs-glass{background:linear-gradient(160deg,rgba(22,42,76,.86),rgba(12,24,46,.86))!important}
html.hs-ok #home.on #h_hero,html.hs-ok #home.on #h_hero *{color:#eef3ff!important}
html.hs-ok #home.on #h_hero .cbt b,html.hs-ok #home.on #h_hero>b{color:#ffd76a!important}
html.hs-ok #home.on #h_hero .cchip{background:linear-gradient(#24406e,#162c52)!important;border:1.5px solid rgba(233,196,106,.75)!important;box-shadow:0 3px 0 rgba(0,0,0,.35)!important}
html.hs-ok #home.on #stage .bank{background:linear-gradient(#24406e,#162c52)!important;border:1.5px solid rgba(233,196,106,.75)!important;color:#fff!important}
html.hs-ok #home.on #h_snd{background:linear-gradient(#24406e,#162c52)!important;color:#fff!important;border:1.5px solid rgba(233,196,106,.8)!important;box-shadow:0 3px 0 rgba(0,0,0,.35)!important}
html.hs-ok #home.on #h_pow,html.hs-ok #home.on #h_pow *{color:#fff!important}html.hs-ok #home.on #h_pow b,html.hs-ok #home.on #h_pow strong{color:#ffd76a!important}
#home .dot,#home .rd{background:#ff2e3b!important;border:2px solid #fff!important;box-shadow:0 0 0 2px rgba(255,46,59,.35);animation:hsDot 1.4s ease-in-out infinite}
#home .moreN{background:#ff2e3b!important;color:#fff!important;border:2px solid #fff!important;font-weight:800}
@keyframes hsDot{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}
@media (prefers-reduced-motion:reduce){#home .dot,#home .rd{animation:none}}
`;document.head.appendChild(s)})();
