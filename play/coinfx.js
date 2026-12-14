// 2026-12-13 대표: "돈 벌릴 때 짤랑 하든 뭐든 해서 돈 벌리는 기분이 들게" — 전투 코인이 늘면 금화가 코인 칸으로 날아들고 짤랑 소리 + 숫자 튐 + "+300G".
// 표시만 담당(계산·저장 안 건드림). 단위 표시는 coinunit.js 와 같은 ×100.
(()=>{
 const K=100,css=document.createElement('style');css.textContent=`
 .cfxCoin{position:fixed;z-index:60;width:22px;height:22px;pointer-events:none;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff7c2 0 18%,#ffd84a 38%,#e9a514 70%,#a86a00 100%);box-shadow:0 0 6px #ffd76aaa,inset 0 -2px 0 #9a5f00}
 .cfxGain{position:fixed;z-index:61;pointer-events:none;font:900 clamp(13px,3.4dvh,19px) Kitchen,sans-serif;color:#fff3b0;
  -webkit-text-stroke:3px #6b3a00;paint-order:stroke fill;white-space:nowrap;letter-spacing:.02em}
 #coins.cfxBump{animation:cfxBump .32s cubic-bezier(.3,1.8,.5,1)}
 @keyframes cfxBump{0%{scale:1}35%{scale:1.32;color:#fff6a8;text-shadow:0 0 10px #ffd76a}100%{scale:1}}
 @media (prefers-reduced-motion:reduce){.cfxCoin{display:none}}`;document.head.append(css);
 let last=null,owner=null,sndAt=0,acc=0,accT=0;
 const allowed=()=>{try{return typeof audioAllowed!=='function'||audioAllowed()}catch{return true}};
 // 12/14 09:23 대표 '챠라랑 경박한 소리 쓰지 마': 전투 중엔 동전 소리를 1.5초에 한 번·큰 획득만, 처치 콤보 상승음 제거
 function fighting(){try{return document.body.dataset.turn==='fight'||(typeof playing!=='undefined'&&playing&&player?.status==='live'&&document.body.dataset.turn!=='prep')}catch{return false}}
 function clink(n){const now=performance.now();if(fighting()&&(n<30||now-sndAt<1500))return;if(now-sndAt<110||!allowed())return;sndAt=now;
  window.combatAudio?.play(n>=5?'coin-get':'coin-collect')}
 function burst(delta){
  const hud=document.getElementById('coins');if(!hud)return;const r=hud.getBoundingClientRect();if(!r.width)return;
  const tx=r.left+r.width/2,ty=r.top+r.height/2,field=document.getElementById('field')?.getBoundingClientRect();
  const n=Math.max(2,Math.min(10,Math.round(Math.log2(delta+1)*2)));
  for(let i=0;i<n;i++){const c=document.createElement('i');c.className='cfxCoin';document.body.append(c);
   const sx=field?field.left+field.width*(.35+Math.random()*.3):tx,sy=field?field.top+field.height*(.4+Math.random()*.25):ty+60;
   const mx=(sx+tx)/2+(Math.random()-.5)*120,my=Math.min(sy,ty)-40-Math.random()*60;
   const a=c.animate([{translate:sx+'px '+sy+'px',scale:'.4',opacity:0},{offset:.15,scale:'1.1',opacity:1},{offset:.55,translate:mx+'px '+my+'px',scale:'1'},{translate:(tx-11)+'px '+(ty-11)+'px',scale:'.55',opacity:.9}],
    {duration:520+i*45,delay:i*40,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'});
   a.onfinish=()=>{c.remove();if(i%2===0)clink(n);hud.classList.remove('cfxBump');void hud.offsetWidth;hud.classList.add('cfxBump')};
  }
  const g=document.createElement('b');g.className='cfxGain';g.textContent='+'+(delta*K).toLocaleString('ko-KR')+'G';document.body.append(g);
  g.animate([{translate:(r.left)+'px '+(r.bottom+2)+'px',opacity:0,scale:'.7'},{offset:.2,opacity:1,scale:'1.1'},{offset:.75,opacity:1,scale:'1'},{translate:(r.left)+'px '+(r.bottom+16)+'px',opacity:0}],{duration:1100,fill:'both'}).onfinish=()=>g.remove();
 }
 function tick(){
  let s=null;try{s=player}catch{}
  if(s&&s!==owner){owner=s;last=s.coins}
  else if(s&&typeof s.coins==='number'&&last!=null&&s.status==='live'){
   const d=s.coins-last;last=s.coins;
   if(d>0){acc+=d;if(!accT)accT=performance.now()}
   if(acc&&performance.now()-accT>140){if(!(navigator.webdriver&&!window.stdCoinFxInTest))burst(acc);acc=0;accT=0}
  }
 }
 let total=0,until=0,lastSound=0,badge,timer,comboOwner;
 function combo(s,n){
  if(!playing||ended||document.hidden)return;
  const now=performance.now();
  if(comboOwner!==s||now>until)total=0;
  comboOwner=s;until=now+1100;total+=n;
  
  if(total<2)return;
  if(!badge){
   badge=document.createElement('b');
   badge.style.cssText='position:absolute;top:12%;left:50%;translate:-50% 0;z-index:8;pointer-events:none;font:22px Kitchen,sans-serif;color:#ffeb79;text-shadow:0 2px 3px #531d09';
   document.getElementById('field').append(badge);
  }
  badge.hidden=false;badge.textContent=total+' 콤보!';
  clearTimeout(timer);timer=setTimeout(()=>badge.hidden=true,1100);
 }
 window.stdCoinFx={burst,tick,combo};
})();
