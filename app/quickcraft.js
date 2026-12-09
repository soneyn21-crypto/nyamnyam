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
 function list(){try{return RECIPES.filter(r=>recipeOK(r)&&canCraft(r))}catch(e){return[]}}
 function pick(L){let g=null;try{g=goalRecipe()}catch(e){}const gi=g&&L.find(r=>r.k===g.k);if(gi)return gi;return L.slice().sort((a,b)=>U[b.k].g-U[a.k].g)[0]}
 function place(){const ops=document.querySelector('#nyam_adaptive_controls .nyac-operations');const land=innerWidth>innerHeight;
  if(!land&&ops&&!ops.hidden){const r=ops.getBoundingClientRect();el.style.top=Math.max(8,r.top-60)+'px';el.style.left='50%'}
  else{el.style.top='64px';const cv=document.getElementById('cv');const r=cv?cv.getBoundingClientRect():null;el.style.left=r?(r.left+r.width*.36)+'px':'40%'}}
 function tick(){try{if(!el){el=document.createElement('button');el.id='qcraft';el.type='button';el.onclick=()=>{if(cur&&canCraft(cur)){craft(cur);el.classList.remove('on');setTimeout(tick,200)}};document.body.appendChild(el)}
  const play=typeof state!=='undefined'&&state==='play'&&typeof G!=='undefined'&&G&&!paused&&!document.querySelector('#ov.on');
  const L=play?list():[];if(!L.length){el.classList.remove('on');cur=null;return}
  const r=pick(L);if(r!==cur){cur=r;const u=U[r.k];let src='';try{const im=IM['uc_'+r.k];if(im&&im.src&&Math.abs(im.width/im.height-1)<.25)src=im.src}catch(e){}
   el.style.setProperty('--gc',GC[u.g]);el.innerHTML=`<i style="${src?`background-image:url(${src})`:`background:var(--gc);color:#fff;display:grid;place-items:center;font-style:normal;font-size:18px`}">${src?'':u.n[0]}</i><span>${u.n} 합성!<small>${GN[u.g]} · 탭 한 번${L.length>1?` <b class="qn">+${L.length-1}</b>`:''}</small></span>`}
  place();el.classList.add('on')}catch(e){}}
 setInterval(tick,500)})();
