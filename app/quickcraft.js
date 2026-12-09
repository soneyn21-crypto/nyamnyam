/* web-claude 빠른 합성 R1 (2026-12-09): 조합 창에 들어가지 않아도, 지금 만들 수 있는 조합을 전투 화면에 바로 띄워 한 번에 합성.
   우선순위: 내 목표(goalRecipe) → 높은 등급. 기존 craft()·canCraft()만 사용(값·확률 불변). */
(function(){if(typeof window==='undefined')return;
 const css=document.createElement('style');css.textContent=`
#qcraft{position:fixed;z-index:60;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:8px;padding:6px 14px 6px 6px;border:0;border-radius:999px;
 background:linear-gradient(#ffe66b,#ffb31a);box-shadow:0 0 0 3px #fff,0 5px 0 #d97a00,0 0 18px rgba(255,190,40,.9);font:inherit;font-weight:900;color:#5a2a00;font-size:15px;animation:qcPulse 1.1s ease-in-out infinite}
#qcraft.on{display:flex}#qcraft i{width:38px;height:38px;border-radius:50%;background:#fff center/contain no-repeat;box-shadow:0 0 0 2px var(--gc,#f0386b);flex:none}
#qcraft small{display:block;font-size:11px;font-weight:800;color:#8a4a00}#qcraft .qn{background:#ff2e3b;color:#fff;border-radius:10px;padding:0 6px;font-size:12px;margin-left:2px}
@keyframes qcPulse{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.06)}}
@media (prefers-reduced-motion:reduce){#qcraft{animation:none}}`;document.head.appendChild(css);
 let el=null,cur=null;
 function list(){try{return RECIPES.filter(r=>recipeOK(r)&&canCraft(r)&&!(typeof craftLockUse==='function'&&craftLockUse(r).length))}catch(e){return[]}}
 function pick(L){let g=null;try{g=goalRecipe()}catch(e){}const gi=g&&L.find(r=>r.k===g.k);if(gi)return gi;return L.slice().sort((a,b)=>U[b.k].g-U[a.k].g)[0]}
 function place(){const ops=document.querySelector('#nyam_adaptive_controls .nyac-operations');const land=innerWidth>innerHeight;
  if(!land&&ops&&!ops.hidden){const r=ops.getBoundingClientRect();el.style.top=Math.max(8,r.top-60)+'px';el.style.left='50%'}
  else{el.style.top='64px';const cv=document.getElementById('cv');const r=cv?cv.getBoundingClientRect():null;el.style.left=r?(r.left+r.width*.36)+'px':'40%'}}
 function tick(){try{if(!el){el=document.createElement('button');el.id='qcraft';el.type='button';el.onclick=()=>{if(cur&&!paused&&!document.querySelector('#ov.on')&&typeof state!=='undefined'&&state==='play'&&canCraft(cur)&&!(typeof craftLockUse==='function'&&craftLockUse(cur).length)){craft(cur);el.classList.remove('on');setTimeout(tick,200)}};document.body.appendChild(el)}
  const play=typeof state!=='undefined'&&state==='play'&&typeof G!=='undefined'&&G&&!paused&&!document.querySelector('#ov.on');
  const L=play?list():[];if(!L.length){el.classList.remove('on');cur=null;return}
  const r=pick(L);if(r!==cur){cur=r;const u=U[r.k];let src='';try{const im=IM['uc_'+r.k];if(im&&im.src&&Math.abs(im.width/im.height-1)<.25)src=im.src}catch(e){}
   el.style.setProperty('--gc',GC[u.g]);el.innerHTML=`<i style="${src?`background-image:url(${src})`:`background:var(--gc);color:#fff;display:grid;place-items:center;font-style:normal;font-size:18px`}">${src?'':u.n[0]}</i><span>${u.n} 합성!<small>${GN[u.g]} · 탭 한 번${L.length>1?` <b class="qn">+${L.length-1}</b>`:''}</small></span>`}
  place();el.classList.add('on')}catch(e){}}
 setInterval(tick,500)})();

/* web-claude 배속 단계 표시 R1: 배속 버튼 아래 1·2·3 작은 칸 — 열린 단계는 색, 잠긴 단계는 자물쇠. 누르면 여는 조건 한 줄 */
(function(){if(typeof window==='undefined')return;
 const css=document.createElement('style');css.textContent=`#spdpips{position:fixed;z-index:61;display:none!important;gap:3px}#spdpips.on{display:flex}
#spdpips b{min-width:22px;height:16px;padding:0 3px;border-radius:8px;font-weight:900;font-size:10.5px;line-height:16px;text-align:center;color:#fff!important;background:#3fb6ff!important;box-shadow:0 0 0 1.5px #fff,0 1px 2px rgba(0,0,0,.25)}
#spdpips b.cur{background:#ff7a1a!important}#spdpips b.lock{background:#aab6c4!important}#spdpips b.lock::after{content:"🔒";font-size:8px;margin-left:1px}`;document.head.appendChild(css);
 let el=null;
 function cond(s){try{return s===2?'2배속: '+SPEED_CFG.x2.label:'3배속: '+SPEED_CFG.x3.label}catch(e){return''}}
 function tick(){try{const b=document.getElementById('nyac_speed');const play=typeof state!=='undefined'&&state==='play'&&b&&!b.hidden&&b.offsetWidth>0;
  if(!el){el=document.createElement('div');el.id='spdpips';document.body.appendChild(el)}
  if(!play){el.classList.remove('on');return}
  const cur=(typeof speed!=="undefined"&&speed)||1,max=3;let h='';for(let s=1;s<=max;s++){const ok=typeof spdOK!=='function'||spdOK(s);h+=`<b data-s="${s}" class="${s===cur?'cur':''} ${ok?'':'lock'}">${s}×</b>`}
  if(el.innerHTML!==h){el.innerHTML=h;el.querySelectorAll('b.lock').forEach(x=>x.onclick=()=>{try{toast(cond(+x.dataset.s))}catch(e){}})}
  const r=b.getBoundingClientRect();el.style.left=Math.round(r.left+r.width/2-el.offsetWidth/2)+'px';el.style.top=Math.round(r.bottom+3)+'px';el.classList.add('on')}catch(e){}}
 setInterval(tick,500)})();

/* web-claude 첫 합치기 안내 R1: 튜토리얼을 건너뛴 사람도, 첫 판에서 합칠 수 있는 짝이 생기는 순간 바로 크게 알려 줌(첫 합성 성공하면 다시 안 나옴) */
(function(){if(typeof window==='undefined')return;
 const css=document.createElement('style');css.textContent=`#mtutor{position:fixed;z-index:62;left:50%;top:78px;transform:translateX(-50%);display:none;align-items:center;gap:8px;padding:8px 16px;border-radius:16px;background:#fff;border:3px solid #ff7a1a;box-shadow:0 6px 16px rgba(255,122,26,.35);font-weight:900;font-size:16px;color:#1d3557;white-space:nowrap;pointer-events:none;animation:mtB 1s ease-in-out infinite}
#mtutor.on{display:flex}#mtutor .h{font-size:24px;animation:mtH 1s ease-in-out infinite}#mtutor em{font-style:normal;color:#ff6a00}
@keyframes mtB{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-4px)}}@keyframes mtH{0%,100%{transform:translateX(-6px)}50%{transform:translateX(8px)}}
@media (orientation:portrait){#mtutor{top:96px;font-size:14.5px}}`;document.head.appendChild(css);
 let el=null;
 function tick(){try{if(typeof M==='undefined'||!M||M.onbMergeDone||(M.runs||0)>=3)return(el&&el.classList.remove('on'));
  if(!el){el=document.createElement('div');el.id='mtutor';el.innerHTML='<span class="h">👆</span><span>같은 친구 2명을 <em>끌어서 겹치면</em> 합쳐져요!</span>';document.body.appendChild(el)}
  const play=typeof state!=='undefined'&&state==='play'&&typeof G!=='undefined'&&G&&!paused&&!document.querySelector('#ov.on');
  if(play&&G.st&&G.st.merges>0){M.onbMergeDone=1;try{saveMeta()}catch(e){}el.classList.remove('on');try{milestone('첫 합치기 성공! 계속 합쳐서 더 강하게')}catch(e){}if(!M.onbPlace){M.onbPlace=1;setTimeout(()=>{try{milestone('배치 팁: 근거리는 길 옆 칸 · 원거리는 안쪽 칸')}catch(e){}},6000)}return}
  const can=play&&typeof mergeCount==='function'&&mergeCount()>0;el.classList.toggle('on',!!can)}catch(e){}}
 setInterval(tick,400)})();

/* web-claude 방해 연출 줄이기 R1: 친구를 끌거나 막 만진 직후(1.5초)에는 큰 컷인·궁극기 장식 연출을 생략하고 작은 알림으로 대체. 피해·판정은 그대로(연출만). */
(function(){if(typeof window==='undefined')return;let last=-9;
 const mark=()=>{last=performance.now()/1000};['pointerdown','touchstart','mousedown'].forEach(ev=>addEventListener(ev,mark,{capture:true,passive:true}));
 const busy=()=>{try{return (typeof drag!=='undefined'&&drag)||(performance.now()/1000-last)<1.5}catch(e){return false}};
 function wrap(){try{
  if(typeof cutin==='function'&&!cutin.__qc){const o=cutin;cutin=function(k,n){if(busy()){try{banner((U[k]?U[k].n+' ':'')+n,'#ff9a56')}catch(e){}return}return o.apply(this,arguments)};cutin.__qc=1}
  if(typeof ultPresent==='function'&&!ultPresent.__qc){const o=ultPresent;ultPresent=function(){if(busy())return;return o.apply(this,arguments)};ultPresent.__qc=1}
  if(typeof ULT_CFG==='object'&&!ULT_CFG.__qc){ULT_CFG.decoSize=Math.min(ULT_CFG.decoSize||160,120);ULT_CFG.decoDur=Math.min(ULT_CFG.decoDur||1,.7);ULT_CFG.__qc=1}
 }catch(e){}}
 wrap();setTimeout(wrap,1500);setTimeout(wrap,5000)})();

/* web-claude 편의 버튼 꺼내기 R1: 메뉴 속에 숨어 있던 "모두 합성"과 "자동"을 전투 화면에 바로 보이게(짝이 있을 때만 합성 칩 표시). 기존 barTap만 사용. */
(function(){if(typeof window==='undefined')return;
 const css=document.createElement('style');css.textContent=`#qbar{position:fixed;z-index:59;display:none;gap:6px}#qbar.on{display:flex}
#qbar button{border:0;border-radius:14px;padding:6px 11px;font:inherit;font-weight:900;font-size:13.5px;color:#fff;box-shadow:0 0 0 2px #fff,0 3px 0 rgba(0,0,0,.18);white-space:nowrap}
#qbar .mg{background:linear-gradient(#ff9a3d,#ff6a00)}#qbar .mg[hidden]{display:none}#qbar .au{background:linear-gradient(#b7c4d3,#8d9bb0)}#qbar .au.on{background:linear-gradient(#5fd38d,#22b573)}`;document.head.appendChild(css);
 let el=null;
 function tick(){try{const play=typeof state!=='undefined'&&state==='play'&&typeof G!=='undefined'&&G&&!document.querySelector('#ov.on');
  if(!el){el=document.createElement('div');el.id='qbar';el.innerHTML='<button class="mg" type="button"></button><button class="au" type="button"></button>';document.body.appendChild(el);
   el.children[0].onclick=()=>{try{barTap('all')}catch(e){}};el.children[1].onclick=()=>{try{barTap('auto')}catch(e){}}}
  if(!play){el.classList.remove('on');return}
  const n=typeof mergeCount==='function'?mergeCount():0,mg=el.children[0],au=el.children[1];
  const qc=document.getElementById('qcraft');mg.hidden=!n||!!(qc&&qc.classList.contains('on'));const t='⚡ 모두 합성 '+n;if(mg.textContent!==t)mg.textContent=t;
  const at=G.auto?'자동 ON':'자동 OFF';if(au.textContent!==at)au.textContent=at;au.classList.toggle('on',!!G.auto);
  el.classList.add('on');const info=document.querySelector('#nyam_adaptive_controls .nyac-info');const ir=info&&info.offsetParent?info.getBoundingClientRect():null;if(ir&&ir.width>0){/* 대표 지적 1950: 몬스터 길 위에 있던 버튼을 전투 맵 밖 안내 상자 오른쪽으로 옮김 */el.style.left=Math.round(ir.right-el.offsetWidth-8)+'px';el.style.top=Math.round(ir.top+(ir.height-el.offsetHeight)/2)+'px'}else{el.classList.remove('on');return}
  el.classList.add('on')}catch(e){}}
 setInterval(tick,400)})();

/* web-claude 자동 뽑기 소리 줄이기 R1: 자동 뽑기 중에는 평범~영웅 소환음 생략(전설 이상만 소리), 대신 자동 버튼이 초록 "자동 ON"으로 켜진 걸 보여 줌 */
(function(){if(typeof window==='undefined')return;function wrap(){try{if(typeof SFX==='object'&&SFX.sum&&!SFX.sum.__qc){const o=SFX.sum;SFX.sum=function(g){try{if(typeof G!=='undefined'&&G&&G.auto&&g<(typeof LEG!=='undefined'?LEG:4))return}catch(e){}return o.apply(this,arguments)};SFX.sum.__qc=1}}catch(e){}}
 wrap();setTimeout(wrap,1500);setTimeout(wrap,5000)})();
