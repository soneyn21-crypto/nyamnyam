// 2026-12-13: 보스 등장 연출 — 장(stageNo)마다 GPT 보스 원화(assets.json boss.369~378)가 있으면
// 보스가 처음 나올 때 화면을 어둡게 하고 원화·이름이 미끄러져 들어온다(1.8초, 전투는 멈추지 않음).
(() => {
 const NAMES=['수확 약탈자','덩굴 군주','석갑 파수꾼','진홍 질주자','해류 포식자','화산 철갑왕','늪지 재생왕','모래폭풍 지휘관','빙결 수문장','밀랍 대계약자'];
 const seen=new WeakSet();
 function show(n){
  const art=window.stdAssets?.boss?.[String(368+n)];if(!art)return;
  const host=document.getElementById('field')?.parentElement||document.body;
  const d=document.createElement('div');d.className='stdBossIn';d.setAttribute('role','status');
  d.innerHTML='<i class="bgDim"></i><i class="bgStreak"></i><img alt=""><div class="bgTxt"><small>'+n+'장 보스 출현</small><b></b></div>';
  d.querySelector('img').src=art;d.querySelector('b').textContent=NAMES[n-1]||'보스';
  host.append(d);setTimeout(()=>d.remove(),2000);
  try{navigator.vibrate?.([90,50,90])}catch{}
  try{const a=new Audio(window.stdAssets?.sfx?.boss||'../s/boss_warning.mp3');if(typeof audioAllowed!=='function'||audioAllowed())a.play().catch(()=>{})}catch{}
 }
 // 12/13 대표: 예고 그림과 실제 보스가 다르면 안 됨 → 전장의 보스도 같은 원화로 표시
 const st=document.createElement('style');st.textContent=`
body[data-boss-art] #field #enemies .enemy.boss .piece{background-image:var(--bossArt)!important;background-size:contain!important;background-position:center bottom!important;background-repeat:no-repeat!important;width:clamp(44px,15dvh,84px)!important;height:clamp(44px,15dvh,84px)!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55))!important;image-rendering:auto!important;border:0!important;border-radius:0!important;box-shadow:none!important}
body[data-boss-art] #field #enemies .enemy.boss{z-index:4}`;document.head.append(st);
 setInterval(()=>{
  try{const n=Math.max(1,Math.min(10,player?.stageNo|0||1)),art=player&&player.status==='live'&&mode==='solo'?window.stdAssets?.boss?.[String(368+n)]:null;
   if(art){if(document.body.dataset.bossArt!==art){document.body.dataset.bossArt=art;document.body.style.setProperty('--bossArt','url("'+new URL(art,location.href).href+'")')}}
   else if(document.body.dataset.bossArt){delete document.body.dataset.bossArt}}catch{}
  try{
   if(typeof player==='undefined'||!player||player.status!=='live'||seen.has(player))return;
   if(!player.enemies?.some(e=>e.type==='boss'))return;
   seen.add(player);show(Math.max(1,Math.min(10,player.stageNo|0||1)));
  }catch{}
 },200);
 window.stdBossIntroTest=n=>show(n);
 const css=document.createElement('style');
 css.textContent=`
.stdBossIn{position:absolute;inset:0;z-index:60;pointer-events:none;overflow:hidden;display:grid;place-items:center}
.stdBossIn .bgDim{position:absolute;inset:0;background:radial-gradient(circle at 60% 50%,rgba(90,10,10,.35),rgba(0,0,0,.72));animation:bgFade 2s ease both}
.stdBossIn .bgStreak{position:absolute;left:-20%;right:-20%;top:38%;height:34%;background:linear-gradient(90deg,transparent,rgba(180,20,20,.85) 20%,rgba(120,10,10,.9) 80%,transparent);transform:skewY(-6deg);animation:bgStreak 2s cubic-bezier(.2,.9,.2,1) both}
.stdBossIn img{position:absolute;right:6%;bottom:2%;height:92%;max-width:60%;object-fit:contain;filter:drop-shadow(0 0 18px rgba(255,80,40,.7)) drop-shadow(0 8px 10px rgba(0,0,0,.5));animation:bgIn 2s cubic-bezier(.2,.9,.2,1) both}
.stdBossIn .bgTxt{position:absolute;left:6%;top:40%;color:#fff;animation:bgTxt 2s ease both;text-shadow:0 2px 0 #4a0a0a,0 0 14px rgba(255,90,60,.8)}
.stdBossIn .bgTxt small{display:block;font:900 clamp(13px,3.4dvh,20px) Kitchen,sans-serif;letter-spacing:.2em;color:#ffd0b0}
.stdBossIn .bgTxt b{display:block;font:900 clamp(28px,9dvh,62px)/1.05 Kitchen,sans-serif}
@keyframes bgFade{0%{opacity:0}12%,80%{opacity:1}100%{opacity:0}}
@keyframes bgStreak{0%{transform:skewY(-6deg) scaleX(0)}14%{transform:skewY(-6deg) scaleX(1)}80%{opacity:1}100%{opacity:0;transform:skewY(-6deg) scaleX(1)}}
@keyframes bgIn{0%{opacity:0;transform:translateX(40%) scale(1.15)}18%{opacity:1;transform:translateX(0) scale(1)}80%{opacity:1;transform:translateX(-3%) scale(1.02)}100%{opacity:0;transform:translateX(-8%) scale(1.04)}}
@keyframes bgTxt{0%,12%{opacity:0;transform:translateX(-30px)}26%,80%{opacity:1;transform:none}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.stdBossIn *{animation-duration:.01s!important}}
`;
 document.head.append(css);
})();
