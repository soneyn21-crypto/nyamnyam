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
 html.hs-ok #home.on #nyam-brand-actions #h_go.go,html.hs-ok body #home.on #nyam-brand-actions #h_go.go,html.hs-ok body #home.on #h_go.go{background:url(art/ui2/go.webp) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;filter:drop-shadow(0 6px 8px rgba(10,20,40,.45));animation:hsGlow2 2.4s ease-in-out infinite;text-shadow:0 2px 0 #b9481a,0 0 8px rgba(120,40,0,.4)}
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
html.hs-ok #home.on .hs-glass{background:linear-gradient(160deg,rgba(255,255,255,.95),rgba(228,246,255,.95))!important}
html.hs-ok #home.on #h_hero,html.hs-ok #home.on #h_hero *{color:#1d3557!important}
html.hs-ok #home.on #h_hero .cbt b,html.hs-ok #home.on #h_hero>b{color:#ff7a1a!important}
html.hs-ok #home.on #h_hero .cchip{background:linear-gradient(#7fdcff,#35a4f5)!important;border:1.5px solid #3fb6ff!important;box-shadow:0 3px 0 rgba(0,0,0,.35)!important}
html.hs-ok #home.on #stage .bank{background:linear-gradient(#7fdcff,#35a4f5)!important;border:1.5px solid #3fb6ff!important;color:#fff!important}
html.hs-ok #home.on #h_snd{background:linear-gradient(#7fdcff,#35a4f5)!important;color:#fff!important;border:1.5px solid #3fb6ff!important;box-shadow:0 3px 0 rgba(0,0,0,.35)!important}
html.hs-ok #home.on #h_pow,html.hs-ok #home.on #h_pow *{color:#fff!important}html.hs-ok #home.on #h_pow b,html.hs-ok #home.on #h_pow strong{color:#ff7a1a!important}
#home .dot,#home .rd{background:#ff2e3b!important;border:2px solid #fff!important;box-shadow:0 0 0 2px rgba(255,46,59,.35);animation:hsDot 1.4s ease-in-out infinite}
#home .moreN{background:#ff2e3b!important;color:#fff!important;border:2px solid #fff!important;font-weight:800}
@keyframes hsDot{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}
@media (prefers-reduced-motion:reduce){#home .dot,#home .rd{animation:none}}
`;document.head.appendChild(s)})();

/* web-claude R4 (2026-12-09): 세로 화면 정리 — 배경 전체 채움, 캐릭터 그림 비율 유지, 버튼·타일 네이비·금 통일 (표시만) */
(function(){if(document.getElementById('hs-r4'))return;const s=document.createElement('style');s.id='hs-r4';s.textContent=`
#home #h_hero .cbic>span{aspect-ratio:1/1!important;height:auto!important;max-height:100%;background-size:400% 200%!important}
@media (orientation:portrait){
html.hs-ok #home.on{background-size:auto 100vh!important;background-position:center top!important;background-attachment:fixed!important;background-repeat:no-repeat!important}
html.hs-ok #home.on::after{content:"";position:fixed;inset:0;background:linear-gradient(to bottom,rgba(255,255,255,0) 30%,rgba(255,255,255,.18) 70%,rgba(255,255,255,.35));pointer-events:none;z-index:0}
html.hs-ok #home.on>*{position:relative;z-index:1}
html.hs-ok #home.on #h_hero .cbic{background:radial-gradient(#fff6d6,#ffd96b)!important;box-shadow:0 0 0 2px #3fb6ff!important}
html.hs-ok #home.on .nyup-home-name{color:#fff!important;-webkit-text-stroke:0;text-shadow:2px 0 0 #1d3557,-2px 0 0 #1d3557,0 2px 0 #1d3557,0 -2px 0 #1d3557,0 5px 0 #e9a23b}
html.hs-ok body #home.on #nyam-brand-actions #h_go.go{background:url(art/ui2/go.webp) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#fff!important;filter:drop-shadow(0 6px 8px rgba(10,20,40,.45));text-shadow:0 2px 0 #b9481a}
html.hs-ok #home.on #h_go *{color:#fff!important}
html.hs-ok body #home.on .menu .mb{background:url(art/ui2/medal.webp) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#fff!important;text-shadow:0 1px 2px #0b1a30;filter:drop-shadow(0 4px 5px rgba(10,20,40,.45))}
html.hs-ok #home.on .top .cur{background:url(art/ui2/capsule.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;color:#fff!important}
html.hs-ok #home.on .top .cur *{color:#fff!important}
html.hs-ok #home.on .nyam-home-guide,html.hs-ok #home.on #mascotCard{background:linear-gradient(160deg,rgba(255,255,255,.95),rgba(228,246,255,.95))!important;border:2px solid #3fb6ff!important;color:#1d3557!important}
html.hs-ok #home.on .nyam-home-guide *,html.hs-ok #home.on #mascotCard *:not(button){color:#1d3557!important}
html.hs-ok #home.on #h_stats,html.hs-ok #home.on #h_stats *{color:#3a5478!important}
html.hs-ok body #home.on .nyam-home-guide button,html.hs-ok body #home.on #mascotCard button{background:linear-gradient(#7fdcff,#35a4f5)!important;border:1.5px solid #3fb6ff!important;color:#ff7a1a!important}
}`;document.head.appendChild(s)})();

/* web-claude R5 (2026-12-09): 밝고 알록달록 톤 보강 + 덱 저장 버튼 줄바꿈 방지 + 마스코트 카드 글자 대비 */
(function(){if(document.getElementById('hs-r5'))return;const s=document.createElement('style');s.id='hs-r5';s.textContent=`
#home #mascotCard,#home #mascotCard *:not(button){color:#1d3557!important;-webkit-text-fill-color:#1d3557!important}
#home #mascotCard b{color:#ff6a00!important;-webkit-text-fill-color:#ff6a00!important;font-size:1.05em}
#home #mascotCard button{background:linear-gradient(#ffb340,#ff7a1a)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;box-shadow:0 3px 0 #d45a00!important}
.eqpre{display:flex!important;flex-wrap:wrap;gap:6px;justify-content:center}
.eqpre span{display:inline-flex;gap:3px}
.eqpre .b{white-space:nowrap!important;writing-mode:horizontal-tb!important;min-width:46px;padding:8px 10px!important}
html.hs-ok #home.on .hs-glass{box-shadow:0 0 0 3px #fff,0 6px 16px rgba(30,120,200,.25)!important;border:3px solid #3fb6ff!important}
html.hs-ok #home.on #h_hero .cbt b,html.hs-ok #home.on #h_hero>b{color:#ff6a00!important}
html.hs-ok body #home.on .nyam-home-guide button,html.hs-ok body #home.on .nyam-home-guide button *{color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 1px #1f78c8}
html.hs-ok body #home.on #h_pow,html.hs-ok body #home.on #h_pow *{color:#1d3557!important;-webkit-text-fill-color:#1d3557!important}
html.hs-ok body #home.on #h_pow b,html.hs-ok body #home.on #h_pow strong{color:#ff6a00!important;-webkit-text-fill-color:#ff6a00!important}
`;document.head.appendChild(s)})();

/* web-claude R6 (2026-12-09): 카드 등급을 한눈에 — 등급 이름 리본 + 등급색 테두리 + 등급 순서 안내 */
(function(){if(document.getElementById('hs-r6'))return;const s=document.createElement('style');s.id='hs-r6';s.textContent=`
.ucard{position:relative;border:3px solid var(--gc)!important;box-shadow:0 0 0 2px #fff,0 0 10px var(--gc)!important}
.ucard .grb{position:absolute;left:50%;top:-9px;transform:translateX(-50%);z-index:3;padding:1px 9px;border-radius:10px;background:var(--gc);color:#fff;font-size:11.5px;font-weight:900;white-space:nowrap;text-shadow:0 1px 1px rgba(0,0,0,.45);box-shadow:0 2px 0 rgba(0,0,0,.2),0 0 0 2px #fff;pointer-events:none}
.ucard .dotc{display:none!important}
.grlegend{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin:4px 0;font-size:11.5px;font-weight:800}
.grlegend i{font-style:normal;color:#fff;padding:1px 6px;border-radius:8px;text-shadow:0 1px 1px rgba(0,0,0,.4)}
.grlegend em{font-style:normal;color:#9aa;align-self:center}
`;document.head.appendChild(s)})();
window.gradeLegendHTML=function(){try{return '<div class="grlegend">'+GN.map((n,i)=>'<i style="background:'+GC[i]+'">'+n+'</i>').join('<em>›</em>')+'</div>'}catch(e){return''}};

/* web-claude R7 (2026-12-09): 버튼 글자가 단어 중간에서 꺾이지 않게(한글 단어 단위 줄바꿈) */
(function(){if(document.getElementById('hs-r7'))return;const s=document.createElement('style');s.id='hs-r7';s.textContent=`button,.b,.segs>*,.mb,.cchip,.tabs button{word-break:keep-all!important;overflow-wrap:normal!important}`;document.head.appendChild(s)})();

/* web-claude R8 (2026-12-09): 캐릭터 창·사냥터 창 배경 그림 복원(흰 판 대신 실제 장면). 디자인2팀 전용 프레임 오면 교체 */
(function(){if(document.getElementById('hs-r8'))return;const s=document.createElement('style');s.id='hs-r8';s.textContent=`
html.hs-ok body #home.on #stage.hs-glass{background:linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,0)),url(art/field_1.webp) center 60%/cover no-repeat!important}
html.hs-ok body #home.on #h_hero.hs-glass{background:linear-gradient(rgba(255,255,255,.72),rgba(235,248,255,.82)),url(art/lobby_b.webp) center/cover no-repeat!important}
`;document.head.appendChild(s)})();

/* web-claude R9 (2026-12-09 교차검토 치명 1): 창이 열리면 홈 마스코트가 창 위를 가리지 않게 숨김 + 베타 표식은 작고 반투명하게 */
(function(){if(document.getElementById('hs-r9'))return;const s=document.createElement('style');s.id='hs-r9';s.textContent=`
body:has(#ov.on) #hs-stage,body:has(#ov.on) .hs-hero{visibility:hidden!important}
#betabadge{opacity:.55!important;transform:scale(.8)!important;transform-origin:100% 100%!important;pointer-events:none!important}
body:has(#ov.on) #betabadge{display:none!important}
`;document.head.appendChild(s)})();

/* web-claude R10 (2026-12-09 교차검토 P0): 가로 화면 창 폭 넓히기(세로 폭 그대로라 좌우 비고 아래 잘리던 문제) */
(function(){if(document.getElementById('hs-r10'))return;const s=document.createElement('style');s.id='hs-r10';s.textContent=`
@media (orientation:landscape){#ov.on>.pn{width:min(760px,94vw)!important;max-width:94vw!important}#ov.on>.pn .gearg,#ov.on>.pn .petg,#ov.on>.pn .jobs{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important}}
`;document.head.appendChild(s)})();

/* web-claude R11 (2026-12-09 교차검토 P0-1·P1-20): 가로 창 머리말 압축(주행동이 첫 화면에 보이게), 홈 +N 배지 제거 */
(function(){if(document.getElementById('hs-r11'))return;const s=document.createElement('style');s.id='hs-r11';s.textContent=`
@media (orientation:landscape){#ov.on>.pn{padding:10px 16px 10px!important}#ov.on>.pn>h2{margin:0 0 4px!important;transform:scale(.82);transform-origin:50% 0}#ov.on>.pn>p.sm{font-size:12px!important;line-height:1.35!important;margin:0 0 4px!important}#ov.on>.pn>p.sm br{display:none}}
#home .moreN{display:none!important}
`;document.head.appendChild(s)})();
