// 12-16 대표 결정: 게임 전체 가로 전용(전투·로비·상점 모두). 세로로 들면 돌려 달라는 화면.
// 전투 중 세로로 들면 '가로로 돌려 주세요' 화면을 덮고 전투를 잠깐 멈춤 → 가로로 돌리면 이어서 진행.
(()=>{
 'use strict';
 const box=document.createElement('div');box.id='p16Rotate';box.hidden=true;box.setAttribute('role','alert');
 box.innerHTML='<div class="p16RotPhone"><i></i></div><b>가로로 돌려 주세요</b><small>냠냠디펜스는 가로 화면 전용이에요</small>';
 const st=document.createElement('style');st.textContent=`
#p16Rotate{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
 background:radial-gradient(ellipse at 50% 40%,#3a2416,#160c07 75%);color:#ffe9b8;font-family:Kitchen,sans-serif;text-align:center;touch-action:none}
#p16Rotate[hidden]{display:none!important}
#p16Rotate b{font-size:26px;font-weight:normal;text-shadow:0 2px 0 #000}
#p16Rotate small{font-size:15px;opacity:.85}
.p16RotPhone{width:64px;height:108px;border:5px solid #ffd36a;border-radius:14px;position:relative;animation:p16Rot 1.8s ease-in-out infinite;box-shadow:0 0 18px #ffb34055}
.p16RotPhone i{position:absolute;left:50%;bottom:7px;width:14px;height:4px;margin-left:-7px;border-radius:2px;background:#ffd36a}
@keyframes p16Rot{0%,25%{transform:rotate(0)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0)}}
html.lowPower .p16RotPhone{animation:none;transform:rotate(-90deg)}`;
 document.head.append(st);
 const mount=()=>{if(!box.isConnected)document.body.append(box)};
 let pausedByUs=false;
 const battle=()=>{const d=document.body.dataset;return (d.turn==='prep'||d.turn==='fight')&&!d.lobby&&document.getElementById('homeScreen')?.hidden!==false&&!document.getElementById('guest')?.offsetParent};
 const portrait=()=>innerHeight>innerWidth*1.05;
 function sync(){
  mount();
  const need=portrait()&&!document.getElementById('boot')&&!(navigator.webdriver&&!/[?&]rot=1/.test(location.search));
  if(need&&box.hidden){
   box.hidden=false;
   try{screen.orientation?.lock?.('landscape').catch(()=>{})}catch{}
   try{if(battle()&&typeof paused!=='undefined'&&!paused){paused=true;pausedByUs=true;syncBattleSleep()}}catch{}
  }else if(!need&&!box.hidden){
   box.hidden=true;
   try{if(pausedByUs){pausedByUs=false;paused=false;syncBattleSleep()}}catch{}
  }
 }
 addEventListener('resize',sync);addEventListener('orientationchange',()=>setTimeout(sync,120));
 new MutationObserver(sync).observe(document.body||document.documentElement,{attributes:true,attributeFilter:['data-turn','data-lobby']});
 setInterval(sync,700);
 window.p16OrientSync=sync;
})();
