/* 전장 스킨 R1 (web-claude, 2026-12-09 대표 "너무 여성향 → 중성향")
 * 연한 크림 판 대신 '잔디 들판 + 돌길 + 석판 칸'으로 다시 그림. 판정·좌표·칸 수는 그대로(drawBg만 교체).
 * art/field_<맵번호>.webp 가 있으면 판 안쪽 바닥 그림으로 사용(06 맵부 납품 대기), 없으면 절차 텍스처.
 */
(function (root) {
  'use strict';
  if (root.NyamFieldSkin || typeof drawBg !== 'function') return;
  const orig = drawBg;
  const api = root.NyamFieldSkin = { version: 'field-skin-r1', on: true };
  // 맵별 중성 팔레트: [하늘 위, 하늘 아래, 잔디 밝음, 잔디 어둠, 길, 길 테두리]
  const PAL = [
    ['#7fc3ea', '#3f8f5a', '#8cc86a', '#5f9f48', '#d9c39a', '#9c7f55'],
    ['#86cdee', '#4a9a52', '#96cf6c', '#679f45', '#d8c08e', '#987a4e'],
    ['#6b8fd6', '#3f6f7a', '#7fb98a', '#4f8a66', '#cdbb99', '#8a7656'],
    ['#7fd0c8', '#3d8f4a', '#89c75c', '#5a9238', '#d4bb82', '#927245'],
    ['#6fc6ef', '#2f86b8', '#e7d6a2', '#cdb57a', '#f1e3bd', '#b39a63'],
    ['#f0a36b', '#7a3f3a', '#8f9a6a', '#5d6a45', '#a8927a', '#5e4a3a'],
    ['#6f86c8', '#2f4f6a', '#6f9f86', '#4a7563', '#b9ab8e', '#6e6250'],
    ['#f3cf7a', '#c08a3e', '#e2c98a', '#c4a565', '#f0dfb3', '#a88a55'],
    ['#cfe6f7', '#86a9c9', '#e9f1f7', '#c9d8e6', '#ffffff', '#9fb2c4'],
    ['#2c3e7a', '#151f45', '#5f7aa8', '#3f5684', '#c9c3e0', '#7a74a8']
  ];
  const tex = {};
  function grassPattern(i) {
    if (tex[i]) return tex[i];
    const p = PAL[i % PAL.length], c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d'); g.fillStyle = p[2]; g.fillRect(0, 0, 96, 96);
    let s = 1234 + i * 77; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 140; k++) { g.globalAlpha = .18 + rnd() * .22; g.fillStyle = rnd() > .5 ? p[3] : '#ffffff'; const x = rnd() * 96, y = rnd() * 96; g.fillRect(x, y, 1.4, 3 + rnd() * 3); }
    g.globalAlpha = 1; tex[i] = cx.createPattern(c, 'repeat'); return tex[i];
  }
  const fim = {}, HAS = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 };
  function fieldImg(i) {
    if (!HAS[i]) return null;
    if (i in fim) return fim[i];
    fim[i] = null; const im = new Image(); im.onload = () => { fim[i] = im; }; im.onerror = () => {}; im.src = 'art/field_' + (i + 1) + '.webp';
    return null;
  }
  drawBg = function () {
    if (!api.on || !G) return orig.apply(this, arguments);
    const mi = mapOf(Math.max(1, G.r)), p = PAL[mi % PAL.length];
    const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, p[0]); sky.addColorStop(1, p[1]);
    cx.fillStyle = sky; cx.fillRect(-200, -200, W + 400, H + 400);
    if (G.r % 100 >= 50) { const k = Math.min(1, (G.r % 100 - 50) / 8), sg = cx.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, 'rgba(255,140,60,' + (.25 * k) + ')'); sg.addColorStop(1, 'rgba(80,40,120,' + (.2 * k) + ')'); cx.fillStyle = sg; cx.fillRect(-200, -200, W + 400, H + 400); }
    // 판: 돌 테두리 + 잔디(또는 납품 바닥 그림)
    cx.save(); rr(4, 58, 392, 372, 28); cx.fillStyle = p[5]; cx.fill();
    rr(8, 62, 384, 364, 24); const im = fieldImg(mi);
    if (im) { cx.save(); cx.clip(); cx.drawImage(im, 8, 62, 384, 364); cx.restore(); }
    else { cx.fillStyle = grassPattern(mi); cx.fill(); }
    cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,255,255,.35)'; rr(8, 62, 384, 364, 24); cx.stroke(); cx.restore();
    // 길: 돌길(테두리 → 바탕 → 돌 이음매). 바닥 그림이 있으면 반투명으로 얹어 그림의 길과 겹치게
    cx.save(); cx.lineJoin = 'round'; if (im) cx.globalAlpha = .55;
    cx.lineWidth = 40; cx.strokeStyle = p[5]; rr(24, 74, 352, 346, 18); cx.stroke();
    cx.lineWidth = 34; cx.strokeStyle = p[4]; rr(24, 74, 352, 346, 18); cx.stroke();
    cx.lineWidth = 34; cx.setLineDash([2, 16]); cx.strokeStyle = 'rgba(0,0,0,.10)'; rr(24, 74, 352, 346, 18); cx.stroke();
    cx.lineWidth = 2; cx.setLineDash([6, 10]); cx.strokeStyle = 'rgba(255,255,255,.45)'; rr(24, 74, 352, 346, 18); cx.stroke();
    cx.setLineDash([]); cx.restore();
    for (const q of G.pools) { const [a, b] = ppos(q.p); cx.globalAlpha = Math.min(1, q.t) * .6; cx.beginPath(); cx.ellipse(a, b + 6, 26, 10, 0, 0, 7); cx.fillStyle = '#ffc23d'; cx.fill(); cx.globalAlpha = 1; }
    // 칸: 석판 타일
    for (let i = 0; i < NC(); i++) {
      const [x, y] = cellR(i), odd = (i + Math.floor(i / GCOL)) % 2;
      rr(x - CW / 2 + 3, y - CH / 2 + 5, CW - 6, CH - 6, 12); cx.fillStyle = 'rgba(30,45,30,.22)'; cx.fill();
      rr(x - CW / 2 + 3, y - CH / 2 + 3, CW - 6, CH - 6, 12); cx.fillStyle = odd ? 'rgba(236,230,210,.55)' : 'rgba(246,242,226,.7)'; cx.fill();
      cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(120,100,70,.35)'; cx.stroke();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
/* 전투 버튼 스킨 R1 (07 UI부 네이비·골드 HUD 부품) */
(function () {
  if (typeof document === 'undefined' || document.getElementById('fs-hud-css')) return;
  const st = document.createElement('style'); st.id = 'fs-hud-css';
  st.textContent = `
#nyam_adaptive_controls .nyac-button{background:url(art/ui2/btn.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;border-radius:0!important;color:#f8fafc!important;text-shadow:0 1px 2px #0b1a30;filter:drop-shadow(0 3px 3px rgba(10,20,40,.35));padding:6px 8px!important;line-height:1.15!important}
#nyam_adaptive_controls .nyac-button *{color:#f8fafc!important}
#nyam_adaptive_controls .nyac-button.nyac-skill60,#nyam_adaptive_controls .nyac-button.nyac-skill{background-image:url(art/ui2/btnmint.webp)!important}
#nyam_adaptive_controls .nyac-button.nyac-summon{background-image:url(art/ui2/summon.webp)!important;text-shadow:0 2px 0 #9a3d0c,0 0 6px rgba(120,40,0,.5)}
#nyam_adaptive_controls .nyac-button.nyac-speed{background-image:url(art/ui2/btnmint.webp)!important}
#nyam_adaptive_controls .nyac-button.nyac-pause{background-image:url(art/ui2/pause.webp)!important;font-size:0!important;color:transparent!important}
#nyam_adaptive_controls .nyac-button.nyac-pause *{display:none!important}
#nyam_adaptive_controls .nyac-button:not(.nyac-summon):not(.nyac-pause){padding:10px 6px 4px!important;font-size:12.5px!important;line-height:1.08!important;letter-spacing:-.2px}
#nyam_adaptive_controls .nyac-button:not(.nyac-summon) small,#nyam_adaptive_controls .nyac-button:not(.nyac-summon) span+span{font-size:11px!important}
#nyam_adaptive_controls .nyac-panel:not(.nyac-hud){background:linear-gradient(160deg,rgba(255,255,255,.95),rgba(228,246,255,.95))!important;border:2px solid #3fb6ff!important;box-shadow:0 0 0 2px rgba(63,182,255,.35),0 6px 16px rgba(0,0,0,.3)!important}
#nyam_adaptive_controls .nyac-panel:not(.nyac-hud),#nyam_adaptive_controls .nyac-panel:not(.nyac-hud) *:not(.nyac-button):not(.nyac-button *){color:#1d3557!important}
#nyam_adaptive_controls .nyac-hud {
  background: linear-gradient(160deg,#ffffff,#e4f6ff) !important;
  border-color: #3fb6ff !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.8),0 3px 0 #9fd8ff !important;
}
#nyam_adaptive_controls .nyac-status,
#nyam_adaptive_controls .nyac-status-lower,
#nyam_adaptive_controls .nyac-map,
#nyam_adaptive_controls .nyac-time { color: #1d3557 !important; }
#nyam_adaptive_controls .nyac-round,
#nyam_adaptive_controls .nyac-weight,
#nyam_adaptive_controls .nyac-coins { color: #ff7a1a !important; }
#nyam_adaptive_controls.nyac-danger .nyac-weight { color: #ff3b3b !important; }
#nyam_adaptive_controls.nyac-danger .nyac-hud { border-color: #ffad68 !important; }
#nyam_adaptive_controls .nyac-button{margin:0!important}
#nyam_adaptive_controls .nyac-button[disabled],#nyam_adaptive_controls .nyac-button.is-disabled{filter:grayscale(.6) brightness(.85)}
`;
  (document.head || document.documentElement).appendChild(st);
})();
/* 맵 표시명 모험 지명화 (15 브랜드부 R01 §4, 표시명만 — 내부 키·저장 영향 없음) */
(function () {
  try {
    const N = ['딸기 여명언덕', '사과 황금과수원', '포도 덩굴관문', '바나나 야생밀림', '수박 파도해안', '파인애플 화염섬', '블루베리 안개늪', '레몬 태양사막', '눈꽃체리 서리봉', '별빛과일 왕성'];
    if (typeof MAPS !== 'undefined' && MAPS.length === 10) MAPS.forEach((m, i) => { if (N[i]) m.n = N[i]; });
  } catch (e) {}
})();

/* web-claude 줄맞춤 R1 (2026-12-09): 같은 줄 버튼의 위·높이를 맞춰 삐뚤빼뚤 방지 (위치 계산 뒤 표시만 보정, 판정 불변) */
(function(){if(typeof window==='undefined')return;
 function align(){try{const L=document.getElementById('nyam_adaptive_controls');if(!L||L.hidden)return;
  const bs=[...L.querySelectorAll('.nyac-button')].filter(b=>!b.hidden&&b.offsetWidth>0&&!b.classList.contains('nyac-pause')&&!b.classList.contains('nyac-speed'));
  const rows=[];bs.forEach(b=>{const t=parseFloat(b.style.top)||b.offsetTop,h=parseFloat(b.style.height)||b.offsetHeight,c=t+h/2;let r=rows.find(r=>Math.abs(r.c-c)<34);if(!r){r={c,items:[]};rows.push(r)}r.items.push({b,t,h})});
  rows.forEach(r=>{if(r.items.length<2)return;const hasSum=r.items.some(i=>i.b.classList.contains('nyac-summon'));const bottom=Math.max(...r.items.map(i=>i.t+i.h));
   const small=r.items.filter(i=>!i.b.classList.contains('nyac-summon')&&!i.b.classList.contains('nyac-skill60'));
   const H=small.length?Math.max(...small.map(i=>i.h)):0;
   r.items.forEach(i=>{let h=i.h;if(small.includes(i))h=H;const t=hasSum?bottom-h:Math.min(...r.items.map(x=>x.t));const tt=Math.round(t)+'px',hh=Math.round(h)+'px';if(i.b.style.top!==tt)i.b.style.top=tt;if(i.b.style.height!==hh)i.b.style.height=hh})})}catch(e){}}
 setInterval(align,300)})();


/* 04 아트부 R1 적용(2026-12-09, web-claude 심사 합격): 글씨까지 그린 "소환" 버튼. 코인 비용은 아래 작은 배지로 */
(function(){if(typeof document==='undefined'||document.getElementById('fs-a04r1'))return;const s=document.createElement('style');s.id='fs-a04r1';s.textContent=`
#nyam_adaptive_controls .nyac-button.nyac-summon{background:url(art/ui3/btn_summon.webp) center 40%/contain no-repeat!important;filter:drop-shadow(0 4px 4px rgba(120,60,0,.3))!important;padding:0!important}
#nyam_adaptive_controls .nyac-button.nyac-summon .nyac-button-title{visibility:hidden!important;height:0!important;overflow:hidden!important;display:block}
#nyam_adaptive_controls .nyac-button.nyac-summon .nyac-button-sub{position:absolute;left:50%;bottom:-2px;line-height:14px;transform:translateX(-50%);padding:1px 8px;border-radius:9px;background:#fff;color:#ff6a00!important;-webkit-text-fill-color:#ff6a00!important;font-size:11px!important;font-weight:900;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25);text-shadow:none!important}
`;document.head.appendChild(s)})();

/* 04 아트부 R2 적용(2026-12-09, web-claude 심사 합격): 글씨 그린 버튼 — 모험 시작·이어하기·새 모험·조합·기술·더 보기·추천 덱·되돌리기·마스코트 고르기 */
(function(){if(typeof document==='undefined'||document.getElementById('fs-a04r2'))return;const s=document.createElement('style');s.id='fs-a04r2';
const art=(sel,img,extra)=>`${sel}{background:url(art/ui3/${img}.webp) center/contain no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 4px 4px rgba(120,60,0,.28))!important;${extra||''}}`;
const bat=(id,img)=>art(`#nyam_adaptive_controls #${id}.nyac-button`,img,'padding:0!important')+`#nyam_adaptive_controls #${id} .nyac-button-title{visibility:hidden!important;height:0!important;overflow:hidden!important;display:block}#nyam_adaptive_controls #${id} .nyac-button-sub{position:absolute;left:50%;bottom:-2px;line-height:14px;transform:translateX(-50%);padding:0 7px;border-radius:9px;background:#fff;color:#5a3a8a!important;-webkit-text-fill-color:#5a3a8a!important;font-size:10.5px!important;font-weight:900;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25);text-shadow:none!important}`;
s.textContent=[
 art('html.hs-ok body #home.on #nyam-brand-actions #h_go.go,html.hs-ok body #home.on #h_go.go','btn_go','min-height:84px!important;height:84px!important;font-size:0!important;animation:none!important'),
 art('html.hs-ok body #home.on:has(#h_cont) #h_go.go','btn_new','min-height:70px!important;height:70px!important;font-size:0!important'),
 art('html.hs-ok body #home.on #h_cont.go','btn_continue','min-height:84px!important;height:84px!important;font-size:0!important;position:relative'),
 'html.hs-ok body #home.on #h_go.go *{display:none!important}',
 'html.hs-ok body #home.on #h_cont.go small{display:block!important;position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);font-size:12px!important;padding:1px 10px;border-radius:10px;background:#fff;color:#1f78c8!important;-webkit-text-fill-color:#1f78c8!important;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25)}',
 bat('nyac_recipe','btn_recipe'),bat('nyac_skill','btn_skill'),bat('nyac_more','btn_more'),
 art('#ov #rec.b','btn_rec','height:64px!important;width:100%!important;font-size:0!important'),'#ov #rec.b *{display:none!important}',
 art('#ov #dundo.b','btn_undo','min-height:50px!important;min-width:120px!important;font-size:0!important'),
 art('#home #mascotCard button','btn_mascot','min-width:120px!important;min-height:48px!important;font-size:0!important;background-color:transparent!important')
].join('\n');document.head.appendChild(s)})();

/* 디자인1팀 R2 적용(2026-12-09, 심사 합격분만): 전투 상단 HUD 바 크림 액자(가로·세로 비율 전용) */
(function(){if(typeof document==='undefined'||document.getElementById('fs-d1r2'))return;const s=document.createElement('style');s.id='fs-d1r2';s.textContent=`
#nyam_adaptive_controls .nyac-panel.nyac-hud{background:url(art/ui3/hud_land.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;filter:drop-shadow(0 3px 4px rgba(150,90,20,.25))}
#nyam_adaptive_controls[data-orientation="portrait"] .nyac-panel.nyac-hud{background-image:url(art/ui3/hud_port.webp)!important}
`;document.head.appendChild(s)})();

/* 04 아트부 R3 적용(2026-12-09, 심사 합격): 홈 메뉴 메달 9종(글씨 포함)·덱 불러오기/저장 버튼 */
(function(){if(typeof document==='undefined'||document.getElementById('fs-a04r3'))return;const s=document.createElement('style');s.id='fs-a04r3';
const M={h_deck:'m_deck_hd',h_gacha:'m_gacha_hd',h_shop:'m_shop',h_codex:'m_codex',h_quest:'m_quest',h_mini:'m_mini',h_deco:'m_deco',h_tower:'m_tower',h_mail:'m_mail'};
let css=Object.entries(M).map(([id,img])=>`html.hs-ok body #home.on .menu #${id}.mb{background:url(art/ui3/${img}.webp) center/contain no-repeat!important;font-size:0!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0!important}html.hs-ok body #home.on .menu #${id}.mb>img,html.hs-ok body #home.on .menu #${id}.mb>canvas{visibility:hidden!important}`).join('\n');
css+='\nhtml.hs-ok body #home.on .menu .mb .dot,html.hs-ok body #home.on .menu .mb .moreN,html.hs-ok body #home.on .menu .mb [class*=badge],html.hs-ok body #home.on .menu .mb .hcnt{font-size:14px!important;-webkit-text-fill-color:#fff!important;color:#fff!important}';
[1,2,3].forEach(k=>{css+=`\n#ov #dl_${k-1}.b{background:url(art/ui3/d_load${k}.webp) center/contain no-repeat!important;font-size:0!important;border:0!important;box-shadow:none!important;min-width:110px!important;min-height:44px!important}#ov #ds_${k-1}.b{background:url(art/ui3/d_save${k}.webp) center/contain no-repeat!important;font-size:0!important;border:0!important;box-shadow:none!important;min-width:130px!important;min-height:44px!important}`});
s.textContent=css;document.head.appendChild(s)})();
