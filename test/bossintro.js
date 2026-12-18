// Pause the battle while the boss introduction covers the field.
(() => {
 const NAMES=['수확 약탈자','덩굴 군주','석갑 파수꾼','진홍 질주자','해류 포식자','화산 철갑왕','늪지 솥지기','모래폭풍 지휘관','빙결 수문장','밀랍 대계약자'];
 const seen=new WeakSet();
 function show(n){
  window.combatAudio?.play('boss',7);
  const art=window.chronicle?.art(player)||window.stdAssets?.boss?.[String(368+n)];if(!art)return;
  const owner=player,chapter=mode==='solo'&&!owner.floor?window.chronicle:null;
  const final=owner.levelNo===30&&!owner.floor&&!window.nyamSysBattle?.active?.floor;
  const r=final?chapter?.record(owner):null;
  const title=owner.floor?'탑 보스':(chapter?.world(owner)||n)+'월드 '+(final?'보스':'중간 보스');
  const line=r?r[0]+' · '+r[2]:NAMES[n-1];
  if(modal)return;
  dialog(title,'<div class="bossAnchor"></div>',[]);
  const anchor=document.querySelector('#dialog .bossAnchor');

  showCinema({score:"boss",frames:[[title,line]],anchor,delay:()=>2000,done:()=>{if(player===owner)close()},draw(root){
   const img=document.createElement('img');img.alt='';img.src=art;root.append(img);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    img.animate([{opacity:0,transform:'translateX(8%)'},{opacity:1,transform:'none'}],{duration:350});
  }});
  try{navigator.vibrate?.([90,50,90])}catch{}
 }
 // 12/13 대표: 예고 그림과 실제 보스가 다르면 안 됨 → 전장의 보스도 같은 원화로 표시
 const st=document.createElement('style');st.textContent=`
body[data-boss-art] #field #enemies .enemy.boss .piece{background-image:var(--bossArt)!important;background-size:contain!important;background-position:center bottom!important;background-repeat:no-repeat!important;width:clamp(44px,15dvh,84px)!important;height:clamp(44px,15dvh,84px)!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55));image-rendering:auto!important;border:0!important;border-radius:0!important;box-shadow:none!important}
body[data-boss-art] #field #enemies .enemy.boss{z-index:4}`;document.head.append(st);
;(globalThis.stdPower?.every||setInterval)(()=>{
  try{const n=Math.max(1,Math.min(10,player?.stageNo|0||1)),art=player&&player.status==='live'&&mode==='solo'?window.chronicle?.art(player)||window.stdAssets?.boss?.[String(368+n)]:null;
   if(art){if(document.body.dataset.bossArt!==art){document.body.dataset.bossArt=art;document.body.style.setProperty('--bossArt','url("'+new URL(art,location.href).href+'")')}}
   else if(document.body.dataset.bossArt){delete document.body.dataset.bossArt}}catch{}
  try{
   if(typeof player==='undefined'||!player||player.status!=='live'||modal||paused||seen.has(player))return;
   if(!player.enemies?.some(e=>e.type==='boss'))return;
   seen.add(player);show(Math.max(1,Math.min(10,player.stageNo|0||1)));
  }catch{}
 },200);
 window.stdBossIntroTest=n=>show(n);
})();
