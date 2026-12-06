/* ---------- 캐릭터 화면: 능력치 · 장비 · 펫 · 탈것 · 날개 · 직업 (한 화면 안에서 탭으로) ---------- */
let CHT='st';
function eqBetter(){const inv=eqInv(),out={};EQS.forEach(e=>{const w=inv.find(i=>i.u===M.eq[e.id]),b=inv.filter(i=>i.s===e.id).sort((a,c)=>eqScore(c)-eqScore(a))[0];if(b&&(!w||eqScore(b)>eqScore(w)+1e-9))out[e.id]=1});return out}
function eqSpare(){const worn=new Set(Object.values(M.eq||{}));return eqInv().filter(i=>!worn.has(i.u))}
function charDots(){M.seen=M.seen||{};const d={};
 d.st=HERO_ST.some(s=>hlv(s.id)<s.max&&M.pearl>=hcost(s.id))||(()=>{const j=myJob().id,gr=wgr(j),c=WCOST[gr];return gr<8&&c&&M.pearl>=c[0]&&M.gem>=c[1]})();
 d.eq=Object.keys(eqBetter()).length>0||EQS.some(e=>{const w=eqInv().find(i=>i.u===M.eq[e.id]);return w&&w.lv<eqMaxLv(w)&&M.pearl>=eqCost(w)});
 d.pet=PETS.some(p=>petLv(p.id)&&!M.seen['p_'+p.id]);
 d.mt=MOUNTS.some(x=>(M.gear||{})[x.id]&&!M.seen['g_'+x.id]);d.wg=WINGS.some(x=>(M.gear||{})[x.id]&&!M.seen['g_'+x.id]);
 d.any=d.st||d.eq||d.pet||d.mt||d.wg;return d}
function eqAutoAll(){const inv=eqInv();let gain=0,n=0;EQS.forEach(e=>{const b=inv.filter(i=>i.s===e.id).sort((a,c)=>eqScore(c)-eqScore(a))[0];if(b)M.eq[e.id]=b.u});
 const worn=new Set(Object.values(M.eq));M.inv=inv.filter(i=>{if(worn.has(i.u))return true;gain+=eqSalv(i);n++;return false});M.pearl+=gain;eqDirty();saveMeta();return{gain,n}}
function charPreview(box,big){const W=big?200:150,H=big?190:150;const c=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2.5);c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';box.appendChild(c);const q=c.getContext('2d');const t0=performance.now();
 const fr=()=>{if(!c.isConnected)return;const t=(performance.now()-t0)/1000;q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,W,H);
  const gr=q.createRadialGradient(W/2,H*.7,5,W/2,H*.7,W*.6);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,W,H);
  const hs=heroSheet(),w=(eqMt()?.62:.78)*H;if(hs){const cw=hs.width/4,ch=hs.height/2,h2=w*HERO_FAR;gearRig(q,W*.55,H-8,w,t,lf=>q.drawImage(hs,0,0,cw,ch,W*.55-w/2,H-8-h2-lf+Math.sin(t*3)*2,w,h2),-.5)}requestAnimationFrame(fr)};fr()}
// 강화 뒤 전투력 변화 알림 (모든 성장 화면 공통)
function powToast(p0){eqDirty();const p1=totalPower();if(p1!==p0&&typeof toast2==='function')toast2(`전투력 ${fmt(p0)} → ${fmt(p1)} (${p1>p0?'+':''}${fmt(p1-p0)})`)}
function heroPanel(tab){M.hero=M.hero||{};M.seen=M.seen||{};if(tab)CHT=tab;const T=CHT,dots=charDots(),J=myJob();
 if(T==='pet')PETS.forEach(p=>{if(petLv(p.id))M.seen['p_'+p.id]=1});if(T==='mt'||T==='wg')(T==='mt'?MOUNTS:WINGS).forEach(x=>{if((M.gear||{})[x.id])M.seen['g_'+x.id]=1});
 const tabs=[['st','능력치','sword'],['eq','장비','shield'],['pet','펫','paw'],['mt','탈것','mount'],['wg','날개','wing'],['job','직업','badge']];
 const head=`<div class="chhead"><span id="chcv"></span><div class="chinfo"><b class="chname">캐릭터 <small>Lv${heroLv()}</small>${M.refund1&&M.refund1.pioneer>0?`<small style="color:#a35cff;margin-left:4px" title="성장 비용 인하 전에 먼저 투자한 기록">개척자 ★</small>`:''}</b><span class="chjob" style="--pc:${J.c}">${icH(J.ic,"s")} ${J.n}</span>
  <span class="chpow">${icH("sword","s")} ${fmt(totalPower())}</span><span class="chcur"><img class="icg" src="${src('u_rw_coin')}" alt="">진주 ${fmt(M.pearl)} · <img class="icg" src="${src('ui_gem')}" alt="">${fmt(M.gem)}</span>
  <span class="chwear">${icH('mount','s')} ${eqMt()?eqMt().n:'탈것 없음'}<br>${icH('wing','s')} ${eqWg()?eqWg().n:'날개 없음'}<br>${icH('paw','s')} ${myPet()?myPet().n:'펫 없음'}</span></div></div>
  <div class="chtabs">${tabs.map(([k,n,ic])=>`<button class="cht ${k===T?'on':''}" id="ct_${k}">${icH(ic)}<b>${n}</b>${k!==T&&dots[k]?'<i class="rd"></i>':''}</button>`).join('')}</div>`;
 let body='';const m={x:home};tabs.forEach(([k])=>m['ct_'+k]=()=>heroPanel(k));
 if(T==='st'){const j=J.id,gr=wgr(j),mx=gr>=8,c=WCOST[gr]||[0,0],ok=!mx&&M.pearl>=c[0]&&M.gem>=c[1];
  body=`<div class="wpn g${gr}" style="--gc:${gr===HID?'#ff6a3d':GC[gr]}"><div class="wg">${gnH(gr)}</div><div class="qt"><b>${wname(j)}</b><small>캐릭터 피해 ×${WMUL[gr]}${mx?' · 최고 등급!':` → <span style="color:#22a06b">${GN[gr+1]} ×${WMUL[gr+1]}</span>`}</small>${mx?'':pdH(powDelta(()=>{M.wpn=M.wpn||{};M.wpn[j]=gr+1}))}</div><div class="qb"><button class="b yel" id="wup" ${ok?'':'disabled'}>${mx?'최대':'승급'}${mx?'':`<small>진주 ${fmt(c[0])}${c[1]?' · '+`<img class="icg" src="${src('ui_gem')}" alt="">`+c[1]:''}</small>`}</button></div></div>
  <div class="pskl">${HERO_ST.map(s=>{const L=hlv(s.id),mx2=L>=s.max,cc=hcost(s.id),v=x=>s.unit==='%'?'+'+Math.round(x*s.per*100)+'%':'+'+Math.round(x*s.per);return`<div class="pskc" style="--pc:#fdd2a0"><div class="qi">${icH(s.ic)}</div><div class="qt"><b>${s.n}</b> <span class="plv">Lv${L}/${s.max}</span><small>${s.d} ${v(L)}${mx2?'':` → <span style="color:#22a06b">${v(L+1)}</span>`}</small>${mx2?'':pdH(powDelta(()=>{M.hero[s.id]=L+1}))||(s.id==='coin'||s.id==='en'?'<em class="pdl nc">전투력 변화 없음 · 판 진행 편의</em>':'')}</div><div class="qb"><button class="b yel" id="hu_${s.id}" ${mx2||M.pearl<cc?'disabled':''}>${mx2?'최대':'강화'}${mx2?'':`<small>진주 ${fmt(cc)}</small>`}</button></div></div>`}).join('')}</div>`;
  m.wup=()=>{const gr2=wgr(j),c2=WCOST[gr2];if(gr2>=8||M.pearl<c2[0]||M.gem<c2[1])return;M.pearl-=c2[0];M.gem-=c2[1];M.wpn=M.wpn||{};const pw0=totalPower();M.wpn[j]=gr2+1;saveMeta();SFX.win();popFx(document.getElementById('wup'),GN[gr2+1]+' 무기!');powToast(pw0);setTimeout(()=>heroPanel(),450)};
  HERO_ST.forEach(s=>m['hu_'+s.id]=()=>{const cc=hcost(s.id);if(hlv(s.id)>=s.max||M.pearl<cc)return;M.pearl-=cc;const pw0=totalPower();M.hero[s.id]=hlv(s.id)+1;saveMeta();SFX.win();popFx(document.getElementById('hu_'+s.id),s.n+' UP!');powToast(pw0);setTimeout(()=>heroPanel(),350)})}
 if(T==='eq'){const inv=eqInv(),sel=M.eqSel||EQS[0].id,bt=eqBetter(),spare=eqSpare(),cur=inv.find(i=>i.u===M.eq[sel]),dd=eqDef(sel);eqDirty();
  const tot=['atk','spd','crit','hatk','boss','en','kc'].map(k=>[k,eqv(k)]).filter(x=>x[1]>0).map(([k,v])=>`<span>${ST_NM[k]} <b>+${(v*100).toFixed(1)}%</b></span>`).join('');
  const tile=e=>{const it=inv.find(i=>i.u===M.eq[e.id]),col=it?GC[it.g]:'#d9d0c9';return`<button class="eqt ${e.id===sel?'on':''} ${it?'':'empty'}" id="es_${e.id}" style="--gc:${col}">${bt[e.id]?'<i class="rd"></i>':''}<span class="ei">${icH(e.ic)}</span>${it?`<span class="el">+${it.lv}</span><span class="eg">${gnH(it.g)}</span>`:`<span class="eg">${e.n}</span>`}</button>`};
  const gain=spare.reduce((a,i)=>a+eqSalv(i),0);
  body=`<div class="eqdoll"><div class="eqcol">${EQS.slice(0,4).map(tile).join('')}</div><div class="eqmid"><div class="eqsum">${tot||'<span>장비를 끼면 여기에 효과가 보여요</span>'}</div></div><div class="eqcol">${EQS.slice(4).map(tile).join('')}</div></div>
  <button class="b yel eqall ${Object.keys(bt).length||spare.length?'bounce':''}" id="eall" ${spare.length||Object.keys(bt).length?'':'disabled'}>${icH("bolt","s")} 한 번에 장착 · 나머지 분해${spare.length?`<small>새 장비 ${spare.length}개 → 진주 +${fmt(gain)}</small>`:'<small>정리할 장비가 없어요</small>'}</button>
  <div class="eqcard" style="--gc:${cur?GC[cur.g]:'#e6ddd6'}">${cur?`<div class="eqch"><span class="ei">${icH(dd.ic)}</span><div><b style="color:${GC[cur.g]}">${eqName(cur)}</b><small>${gnH(cur.g)} ${dd.n} · 강화 +${cur.lv}/${eqMaxLv(cur)}</small></div></div><p class="eqst">${eqStatTxt(cur)}</p>${cur.lv>=eqMaxLv(cur)?'':pdH(powDelta(()=>{const it=M.inv.find(i=>i.u===cur.u);if(it)it.lv++}))}
   <button class="b yel" id="eup" ${cur.lv>=eqMaxLv(cur)||M.pearl<eqCost(cur)?'disabled':''}>${cur.lv>=eqMaxLv(cur)?'최대 강화':'강화'}${cur.lv>=eqMaxLv(cur)?'':`<small>진주 ${fmt(eqCost(cur))}</small>`}</button>`:`<div class="eqch"><span class="ei">${icH(dd.ic)}</span><div><b>${dd.n} 칸이 비어 있어요</b><small>${dd.d} 장비 · 게임에서 몬스터를 잡으면 가끔 떨어져요</small></div></div>`}</div>
  ${(()=>{const cand=inv.filter(i=>i.s===sel&&i.u!==M.eq[sel]).sort((a,c)=>eqScore(c)-eqScore(a)).slice(0,3);if(!cand.length)return'';
   return`<div class="eqcmp"><b>${dd.n} 비교 · 갖고 있는 다른 장비</b>${cand.map(it=>`<div class="eqci" style="--gc:${GC[it.g]}"><div><b style="color:${GC[it.g]}">${eqName(it)}</b> <small>${gnH(it.g)} +${it.lv}</small><small>${eqStatTxt(it)}</small>${pdH(powDelta(()=>{M.eq[sel]=it.u}))||'<em class="pdl nc">전투력 같음</em>'}</div><button class="b sky sm" id="ew_${it.u}">끼기</button></div>`).join('')}</div>`})()}
  <p class="sm">라운드가 높을수록 · 보스일수록 좋은 등급이 떨어져요 (평범 ~ 태극)</p>`;
  inv.filter(i=>i.s===sel&&i.u!==M.eq[sel]).forEach(it=>m['ew_'+it.u]=()=>{const pw0=totalPower();M.eq[sel]=it.u;eqDirty();saveMeta();SFX.coin();powToast(pw0);heroPanel()});
  EQS.forEach(e=>m['es_'+e.id]=()=>{M.eqSel=e.id;heroPanel()});
  m.eall=()=>{const pw0=totalPower();const r=eqAutoAll();eqDirty();powToast(pw0);SFX.win();popFx(document.getElementById('eall'),r.n?'진주 +'+fmt(r.gain):'장착 완료!');setTimeout(()=>heroPanel(),450)};
  m.eup=()=>{if(!cur||cur.lv>=eqMaxLv(cur)||M.pearl<eqCost(cur))return;const pw0=totalPower();M.pearl-=eqCost(cur);cur.lv++;eqDirty();powToast(pw0);SFX.win();saveMeta();popFx(document.getElementById('eup'),'+'+cur.lv+'!');setTimeout(()=>heroPanel(),350)}}
 if(T==='pet'){const cur=myPet();
  body=`<p class="sm">한 마리만 데리고 다녀요 · 데리고 있는 펫의 능력만 켜져요<br>얻는 곳: 게임 보스(가끔) · 보스 탑 5층마다 · 오늘의 도전 · 같은 펫은 레벨 업(최대 5)</p>
  <div class="petg">${PETS.map(p=>{const lv=petLv(p.id);return`<button class="petc ${lv?'own':''} ${cur&&cur.id===p.id?'on':''}" id="pp_${p.id}" style="--gc:${GC[p.g]}">${cur&&cur.id===p.id?'<span class="tag">동행 중</span>':''}<span class="pv" id="pv_${p.id}"></span><b>${lv?p.n:'???'}</b><small>${gnH(p.g)}${lv?' · Lv'+lv:''}</small><small class="pd">${lv?p.d:'아직 못 만났어요'}</small>${lv&&!(cur&&cur.id===p.id)?pdH(powDelta(()=>{M.pet=p.id})):''}</button>`}).join('')}</div>`;
  PETS.forEach(p=>m['pp_'+p.id]=()=>{if(!petLv(p.id))return;const pw0=totalPower();M.pet=p.id;powToast(pw0);eqDirty();saveMeta();SFX.coin();heroPanel()})}
 if(T==='mt'||T==='wg'){const L=T==='mt'?MOUNTS:WINGS,eqId=T==='mt'?M.eqMt:M.eqWg,bn=b=>Object.entries(b).map(([k,v])=>({gd:'공격력',gs:'공격속도',crit:'치명타',boss:'보스 피해'}[k]+' +'+Math.round(v*100)+'%')).join(' · ');gearCheck();
  body=`<p class="sm">목표를 이루면 얻어요 · <b>가지고만 있어도</b> 능력치가 올라가요 · 눌러서 ${T==='mt'?'타기':'달기'}</p>
  <div class="gearg">${L.map(x=>{const own=(M.gear||{})[x.id],[v,t]=x.p(),pc=Math.min(1,v/t),col=x.g===HID?'#ff6a3d':GC[x.g];return`<button class="gcard ${own?'own':''} ${eqId===x.id?'on':''}" id="gg_${x.id}" style="--gc:${col}">${eqId===x.id?`<span class="tag">${T==='mt'?'타는 중':'장착 중'}</span>`:''}<span class="gv" id="gv_${x.id}"></span><b>${x.n}</b><small class="gtg">${gnH(x.g)} · ${bn(x.b)}</small>${own?'':pdH(powDelta(()=>{M.gear=M.gear||{};M.gear[x.id]=1}))}${own?'':`<small class="gh">${x.h}</small><span class="qbar"><i style="width:${Math.round(pc*100)}%"></i></span><small class="gh">${fmt(Math.min(v,t))}/${fmt(t)}</small>`}</button>`}).join('')}</div>`;
  L.forEach(x=>m['gg_'+x.id]=()=>{if(!(M.gear||{})[x.id]){toast2&&toast2('조건: '+x.h);return}const k=T==='mt'?'eqMt':'eqWg';M[k]=M[k]===x.id?null:x.id;saveMeta();SFX.win();heroPanel()})}
 if(T==='job'){const sk=HSK();
  body=`<div style="display:flex;gap:6px;justify-content:center;margin:4px 0"><button class="b ${M.heroSex!=='f'?'yel':'gray'}" id="hm">${icH("male","s")} 남자</button><button class="b ${M.heroSex==='f'?'yel':'gray'}" id="hf">${icH("female","s")} 여자</button></div>
  <div class="jobs">${JOBS.map(j=>{const lock=MONLY.includes(j.id)&&M.heroSex==='f';return`<button class="job ${j.id===J.id?'on':''}" id="jb_${j.id}" style="--pc:${j.c};${lock?'opacity:.45':''}" ${lock?'disabled':''}><span>${icH(j.ic)}</span><b>${j.n}</b><small>${lock?'남자만 (준비 중)':j.tag}</small></button>`}).join('')}</div>
  <div class="row" style="flex-direction:column;align-items:stretch;text-align:left"><b style="font-size:14px">${icH(J.ic,"s")} ${J.n} <small style="display:inline;color:#a8968a;font-size:12px">무기: ${J.wpn}</small></b><small>${J.d}</small>${sk.map((s,i)=>`<small>기술 ${i+1} · <b>${s.n}</b> (${s.cd}초) — ${s.d}</small>`).join('')}<small>궁극기 · <b>${myPS().n}</b> Lv${psLv(myPS().id)} — 기력이 차면 캐릭터를 눌러요</small><button class="b sky" id="hps" style="margin-top:6px">${icH(myPS().ic,"s")} 궁극기 고르기·강화</button></div>`;
  m.hps=pskPanel;m.hm=()=>{M.heroSex='m';saveMeta();heroPanel()};m.hf=()=>{M.heroSex='f';if(MONLY.includes(M.heroJob))M.heroJob='pat';saveMeta();heroPanel()};JOBS.forEach(j=>m['jb_'+j.id]=()=>{if(MONLY.includes(j.id)&&M.heroSex==='f')return;M.heroJob=j.id;saveMeta();heroPanel()})}
 saveMeta();show(head+`<div class="chbody">${body}</div><button class="b mint" id="x">닫기</button>`,'char:'+T);
 charPreview(document.getElementById('chcv'),false);
 if(T==='pet')PETS.forEach(p=>{const box=document.getElementById('pv_'+p.id);if(!box)return;const c=document.createElement('canvas');c.width=c.height=120;c.style.width=c.style.height='56px';const im=IM['ms_'+p.img];if(im&&im.width){const q=c.getContext('2d');if(!petLv(p.id))q.filter='brightness(0) opacity(.22)';q.drawImage(im,0,0,im.width/3,im.height/3,0,0,120,120)}box.appendChild(c)});
 if(T==='mt'||T==='wg')(T==='mt'?MOUNTS:WINGS).forEach(x=>{const box=document.getElementById('gv_'+x.id);if(!box)return;const own=(M.gear||{})[x.id],c=document.createElement('canvas'),d=2;c.width=c.height=64*d;c.style.width=c.style.height='64px';const q=c.getContext('2d');q.scale(d,d);
  if(!own)q.globalAlpha=.35;if(T==='mt'){const cv=mtCell(x.id);if(cv){q.drawImage(cv,2,2,60,60*cv.height/cv.width)}else{q.font='40px sans-serif';q.textAlign='center';q.fillText(x.ic,32,48)}}else drawWing(q,x,32,34,50,1.2);
  if(!own){q.globalAlpha=1;const li=icoImg('lock');if(li&&li.complete)q.drawImage(li,40,44,20,20)}box.appendChild(c)});
 bind(m)}
function eqPanel(){heroPanel('eq')}
function petPanel(){heroPanel('pet')}
function gearPanel(tab){heroPanel(tab==='wg'?'wg':'mt')}
