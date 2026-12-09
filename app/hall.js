// 신화의 전당 (v105d 실험판): 원화 중심 도감. Codex 시험판(신화의 전당)의 구조를 실제 게임 데이터로 통합
// - 데이터: 실제 U·RECIPES·M.un(보유)·M.found(발견한 비밀)·M.goal(조합 목표)·M.fav(즐겨찾기). 시험 프로필·codex.json은 쓰지 않음
// - 미발견 비밀 신수는 목록·계보·검색에서 숨기고 개수만 표시. 보유하거나 발견하면 정상 공개
// - 감상: 원화(uc_ 1024px) / 대기(원화 호흡 — 실제 연속 동작 그림 아님) / 일반 공격(기존 전투 시트 컷) / 필살기(기존 궁극기 장식·스킬 그림)
// - 리소스: 감상용 이미지는 별도 Image(최대 2장)로 들고, 화면을 닫거나 다른 신수로 넘기면 루프 취소·이미지 참조 해제
// - 디자인(색·프레임·배경)은 HALL_SKIN 한 곳에서 바꿈 → 고급 디자인 에셋이 오면 교체만
const HALL_SKIN={bg:'linear-gradient(180deg,#2a2346,#171427)',frameW:3,radius:18,textCol:'#fff6e8'};
const HALL_MODES=[['art','원화'],['idle','대기'],['atk','공격'],['ult','필살기']];
let HV=null; // 감상 엔진(한 번에 하나)
function hallViewer(cv){
 const ctx=cv.getContext('2d'),held=new Map();let raf=0,ep=0,active=false,mode='art',k=null,t0=0,ultIdx=0,layer=null,low=!!M.lowfx;
 const release=im=>{im.onload=im.onerror=null;im.removeAttribute('src')};
 // 원화는 바뀔 때만 그린다. 이미지가 늦게 도착해도 루프를 계속 돌리지 않는다.
 function requestFrame(){if(active&&cv.isConnected&&!raf)raf=requestAnimationFrame(frame)}
 const get=src=>{if(held.has(src))return held.get(src);const im=new Image();held.set(src,im);
  im.onload=im.onerror=()=>{if(held.get(src)===im)requestFrame()};im.src=src;
  if(held.size>2){const first=held.keys().next().value;if(first!==src){release(held.get(first));held.delete(first)}}return im};
 const ok=im=>im&&im.complete&&im.naturalWidth>0;
 function stop(){active=false;ep++;if(raf){cancelAnimationFrame(raf);raf=0}if(layer)layer.clear()}
 function clear(){stop();for(const im of held.values())release(im);held.clear();ctx.clearRect(0,0,cv.width,cv.height)}
 function frame(now){raf=0;if(!active||!cv.isConnected){clear();return}const my=ep;const W=cv.width,H=cv.height,t=(now-t0)/1000,u=U[k];ctx.clearRect(0,0,W,H);
  const art=get(av('a/uc_'+k+'.webp')),S=Math.min(W,H)*.92,cxp=W/2,cyp=H*.5;
  if(mode==='atk'){const sh=get(av('a/us_'+k+'.webp'));if(ok(sh)){const cw=sh.naturalWidth/4,ch=sh.naturalHeight/2,f=Math.floor(t*8)%8;ctx.drawImage(sh,(f%4)*cw,Math.floor(f/4)*ch,cw,ch,cxp-S*.45,cyp-S*.45,S*.9,S*.9)}else if(ok(art))ctx.drawImage(art,cxp-S/2,cyp-S/2,S,S)}
  else if(ok(art)){let sc=1,dy=0;if(mode==='idle'&&!low){sc=1+Math.sin(t*2.2)*.012;dy=Math.sin(t*2.2)*S*.008}
   if(mode==='ult'){const p=(t%2.6)/2.6;sc=1+Math.max(0,Math.sin(Math.min(1,p*3)*Math.PI))*.04}
   if(mode==="ult"&&k==="u45"&&globalThis.Stage16)Stage16.wrap(ctx,0,cxp,cyp,S*.76,t);ctx.drawImage(art,cxp-S*sc/2,cyp-S*sc/2+dy,S*sc,S*sc)}
  if(mode==='ult'){const sks=(u.sks||[]).filter(s=>s.k==='ult'||s.e==='sig'),s=sks[ultIdx%Math.max(1,sks.length)];const p=t%2.6;
   const fire=k==='u23'||k==='u23L',sea=k==='u45';
   if(!fire&&!sea&&s&&p<.05&&!frame.fired){frame.fired=1;if(!layer&&window.createUnitUltimateLayer&&window.UltimateRegistry)layer=createUnitUltimateLayer();
    if(layer){let r=layer.lookup(k,s);if(!r){const rs=UltimateRegistry.units.filter(x=>x.id===k).flatMap(x=>x.routes);r=rs.find(x=>x.event===s.e&&x.kind===s.k)||rs.find(x=>x.kind===s.k)||null}const n=now/1000;if(r)layer.enqueue(r,{x:cxp,y:cyp,visualStart:n,visualDuration:1.2,size:S*.5},n,low)}}
   if(p>=.05)frame.fired=0;
   if(layer)layer.drawBackground(ctx,now/1000,low);
   const pre=(typeof SKPRE!=='undefined'&&SKPRE[k])||[];const sk=(!fire&&!sea&&pre.length)?get(av('a/'+pre[0]+'.webp')):null;
   if(ok(sk)&&p>.35&&p<1.6){const q=(p-.35)/1.25;ctx.save();ctx.globalAlpha=Math.min(1,q*4)*(1-Math.max(0,q-.7)/.3);const z=S*(.55+q*.35);ctx.drawImage(sk,cxp-z/2,cyp-z/2,z,z);ctx.restore()}
   if(fire){
    const atlas=get('motion/eruption14.webp');
    if(ok(atlas)){for(let j=0;j<3;j++){let f=Math.floor((p-.18-j*.24)*23);if(f<0||f>=24)continue;
     let z=S*(j===2?.6:.43),x=cxp+(j===0?-.26:j===1?.26:0)*S;
     ctx.drawImage(atlas,f%6*192,Math.floor(f/6)*192,192,192,x-z/2,cyp+S*.18-z/2,z,z)}}
   }
   if(sea&&globalThis.Stage16)Stage16.wrap(ctx,1,cxp,cyp,S*.76,t)
  }
  if(my===ep&&mode!=='art'&&!(mode==='idle'&&low))requestFrame()}
 function show(key,m,ui){stop();if(key!==k){for(const im of held.values())release(im);held.clear()}k=key;mode=m||'art';ultIdx=ui||0;t0=performance.now();ep++;active=true;requestFrame()}
 return{show,clear,stop,refs:()=>held.size,get mode(){return mode}}}

function hallList(){const hid=u=>u.g===HID&&!M.found.includes(u.id)&&!M.un.includes(u.id);return{open:UD.filter(u=>!hid(u)),secret:UD.filter(hid).length}}
function hallFilt(){const F=M.hallF=M.hallF||{q:'',g:-1,own:'all',fav:0};const L=hallList().open.filter(u=>{if(F.g>=0&&u.g!==F.g)return false;const own=M.un.includes(u.id);if(F.own==='own'&&!own)return false;if(F.own==='no'&&own)return false;if(F.fav&&!(M.fav||[]).includes(u.id))return false;
 if(F.q){const q=F.q.trim().toLowerCase();if(q&&!(u.n.toLowerCase().includes(q)||u.id.includes(q)))return false}return true}).sort((a,b)=>b.g-a.g||a.id.localeCompare(b.id,undefined,{numeric:true}));return L}
function hallLineage(k){const pub=r=>!(r.hid&&!M.found.includes(r.k));const rec=RECIPES.find(r=>r.k===k&&pub(r)),uses=RECIPES.filter(r=>pub(r)&&r.need.includes(k));
 const chip=n=>`<span class="hl ${M.un.includes(n)?'own':''}" data-hk="${n}" style="border-color:${GC[U[n].g]}">${U[n].n}</span>`;
 return `<div class="cdx"><b>조합 계보</b>${rec?`<small>만드는 법: ${rec.need.map(chip).join(' + ')} · 코인 ${rec.c}</small>`:'<small>조합으로 만들지 않아요(뽑기·보상으로 얻음)</small>'}${uses.length?`<small>이 신수로 만드는 것: ${uses.map(r=>chip(r.k)).join(' ')}</small>`:''}</div>`}
function hallPanel(sel,mode){if(HV){HV.clear();HV=null}M.fav=M.fav||[];const F=M.hallF=M.hallF||{q:'',g:-1,own:'all',fav:0};let L=hallFilt();const pub=hallList();
 if(!sel||!L.some(u=>u.id===sel))sel=(L[0]||{}).id;const u=sel&&U[sel];mode=mode||'art';const idx=L.findIndex(x=>x.id===sel),own=u&&M.un.includes(sel),fav=u&&M.fav.includes(sel),goal=u&&M.goal===sel;
 const rec=u&&RECIPES.find(r=>r.k===sel&&!(r.hid&&!M.found.includes(r.k)));const prog=rec?rec.need.filter(n=>M.un.includes(n)).length+'/'+rec.need.length:'';
 const sks=u?(u.sks||[]).filter(s=>s.k==='ult'||s.e==='sig'):[];const motion=u&&window.AV&&(AV['a/ua_'+sel+'.webp']||AV['b/ua_'+sel+'.webp']);
 show(`<div class="hall"><div class="hhead"><h2 style="margin:0">신화의 전당</h2></div>
 <details class="hfilt" ${F.open?'open':''}><summary>검색·필터 ${F.q||F.g>=0||F.own!=='all'||F.fav?'(적용 중)':''}</summary>
  <input id="hq" placeholder="이름 또는 ID" value="${(F.q||'').replace(/"/g,'')}"><div class="hrow"><select id="hg"><option value="-1">전체 등급</option>${GN.map((n,g)=>`<option value="${g}" ${F.g===g?'selected':''}>${n}</option>`).join('')}</select>
  <select id="ho"><option value="all">전체</option><option value="own" ${F.own==='own'?'selected':''}>보유</option><option value="no" ${F.own==='no'?'selected':''}>미보유</option></select><button class="b sm ${F.fav?'yel':''}" id="hf">★만</button></div><button class="b sky sm" id="hold" style="margin-top:6px;width:100%">기존 도감(조합법·미션·몬스터·보스·시너지)</button></details>
 ${u?`<div class="hshow g${u.g}" style="--gc:${GC[u.g]}"><canvas id="hcv" width="640" height="560"></canvas>
  <div class="htag">${gBadge(u.g,22)}<span>${GN[u.g]}</span>${own?'':'<i>미보유</i>'}</div><button class="hstar ${fav?'on':''}" id="hfav" aria-label="즐겨찾기">★</button>
  <div class="hname" style="color:${HALL_SKIN.textCol}">${u.n}</div></div>
 <div class="hmodes"><button class="b sm" id="hprev" ${idx<=0?'disabled':''}>‹</button>${HALL_MODES.map(([m,n])=>`<button class="b sm ${m===mode?'yel':''}" id="hm_${m}" ${m==='ult'&&!sks.length?'disabled':''}>${n}</button>`).join('')}<button class="b sm" id="hnext" ${idx>=L.length-1?'disabled':''}>›</button></div>
 <p class="sm gd" style="margin:2px 0">${mode==='idle'&&!motion?'대기: 원화 호흡 연출(연속 동작 그림 아직 없음)':mode==='atk'?'일반 공격: 전투 그림 컷 재생':mode==='ult'&&sks.length?'필살기: '+sks.map(s=>s.n).join(' · '):''} · <button class="lnk" id="hfull">전체 화면으로 감상</button></p>`:'<p class="sm">조건에 맞는 신수가 없어요</p>'}
 <div class="hstrip">${L.map(x=>`<button class="hth ${x.id===sel?'on':''} ${M.un.includes(x.id)?'':'no'}" data-hk="${x.id}" style="border-color:${GC[x.g]}"><i id="ht_${x.id}"></i><span>${x.n}</span></button>`).join('')}</div>
 <p class="sm">공개 ${pub.open.length}종${pub.secret?' · 미발견 비밀 '+pub.secret+'종':''} · 보유 ${M.un.filter(k=>U[k]).length}종</p>
 ${u?`<div class="chips"><span>${RC_N[u.rc]}</span><span>${ROLE_N[u.role]}</span><span>${TAGS[u.t].n}</span>${own?`<span>Lv${ulv(sel)}</span>`:''}</div>
 ${u.d?`<div class="cdx"><b>${u.g>=5?'고유 능력':'특징'}</b><small>${u.d}</small></div>`:''}<div class="sks">${(u.sks||[]).map(skLine).join('')}</div>
 ${hallLineage(sel)}${rec&&typeof stratCard==='function'?stratCard({title:goal?'조합 목표로 정해 둔 신수':'조합 목표로 정하면',why:'모두 만들기·자동 조합이 이 재료를 다른 조합에 쓰지 않고 지켜요',cons:['재료가 묶여서 다른 조합이 늦어질 수 있어요'],cost:'조합 코인 '+rec.c+' (전투 중 조합)',delta:'재료 '+prog+' 보유',prog:rec.need.filter(n=>M.un.includes(n)).length/rec.need.length}):''}${cardRoute(sel)}
 <div class="segs two"><button class="b ${goal?'yel':'sky'}" id="hgoal" ${rec?'':'disabled'}>${goal?'조합 목표 해제':'조합 목표로'}${rec?' ('+prog+')':''}</button><button class="b sky" id="hdeck">덱 편성·추천</button></div>
 <div class="segs two"><button class="b" id="hcard">${own?'강화·상세':'상세 보기'}</button><button class="b" id="hrw">받을 보상</button></div>`:''}
 <button class="b mint" id="x">닫기</button></div>`);
 if(u){const cv=document.getElementById('hcv');HV=hallViewer(cv);HV.show(sel,mode);}
 L.forEach(x=>slot('ht_'+x.id,ucv(x.id,22)));
 const close=()=>{if(HV){HV.clear();HV=null}};
 document.querySelectorAll('[data-hk]').forEach(e=>e.onclick=()=>{const k=e.getAttribute('data-hk');if(!hallList().open.some(x=>x.id===k))return;if(!hallFilt().some(x=>x.id===k)){M.hallF={q:'',g:-1,own:'all',fav:0}}hallPanel(k,'art')});
 const dt=document.querySelector('.hfilt');if(dt)dt.ontoggle=()=>{F.open=dt.open};
 const re=()=>{setTimeout(()=>hallPanel(sel,mode),0)};const q=document.getElementById('hq');if(q){q.onchange=()=>{F.q=q.value;re()}}
 const gs=document.getElementById('hg');if(gs)gs.onchange=()=>{F.g=+gs.value;re()};const os=document.getElementById('ho');if(os)os.onchange=()=>{F.own=os.value;re()};
 const m={x:()=>{close();hide();home()},hold:()=>{close();codexPanel('u')},hf:()=>{F.fav=F.fav?0:1;re()},
  hfav:()=>{const i=M.fav.indexOf(sel);if(i>=0)M.fav.splice(i,1);else M.fav.push(sel);saveMeta();re()},
  hprev:()=>{if(idx>0)hallPanel(L[idx-1].id,mode)},hnext:()=>{if(idx<L.length-1)hallPanel(L[idx+1].id,mode)},
  hfull:()=>hallFull(sel,mode),
  hgoal:()=>{M.goal=goal?null:sel;saveMeta();SFX.coin&&SFX.coin();re()},hdeck:()=>{close();deckPanel()},hcard:()=>{close();cardPanel(sel,'hall')},hrw:()=>{close();questPanel()}};
 HALL_MODES.forEach(([md])=>{m['hm_'+md]=()=>hallPanel(sel,md)});bind(m)}
// 전체 화면 감상: UI를 숨기고 원화·필살기만. 화면을 누르면 버튼 보이기/숨기기, 닫으면 리소스 정리
function hallFull(k,mode){if(HV){HV.clear();HV=null}const d=document.createElement('div');d.id='hallfull';d.style.cssText='position:fixed;inset:0;z-index:2000;background:'+HALL_SKIN.bg+';display:flex;align-items:center;justify-content:center';
 const cv=document.createElement('canvas');const w=Math.min(innerWidth,innerHeight*1.1);cv.width=Math.round(w*Math.min(2,devicePixelRatio||1));cv.height=Math.round(innerHeight*Math.min(2,devicePixelRatio||1));cv.style.cssText='width:100%;height:100%;object-fit:contain';d.appendChild(cv);
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;gap:6px;justify-content:center;flex-wrap:wrap;transition:opacity .25s';
 bar.innerHTML=HALL_MODES.map(([m,n])=>`<button class="b sm ${m===mode?'yel':''}" data-m="${m}">${n}</button>`).join('')+'<button class="b sm mint" data-m="x">닫기</button>';d.appendChild(bar);document.body.appendChild(d);
 const V=hallViewer(cv);V.show(k,mode);let vis=true;
 const end=()=>{V.clear();d.remove();hallPanel(k,mode)};
 bar.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=b.getAttribute('data-m');if(m==='x')return end();mode=m;bar.querySelectorAll('button').forEach(x=>x.classList.toggle('yel',x.getAttribute('data-m')===m));V.show(k,m)});
 d.onclick=()=>{vis=!vis;bar.style.opacity=vis?1:0;bar.style.pointerEvents=vis?'auto':'none'};
 window.__hallFull={V,end}}
