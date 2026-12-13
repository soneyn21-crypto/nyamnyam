/* 포기 리스크 낮추기 (2026-12-13 대표 공유 논문: 이탈 ≈ 난이도 × 리스크. 어려워도 잃는 게 적으면 계속한다)
   1) 한 번 더!: 솔로에서 적이 넘쳐 질 때 판마다 1번, 앞선 적 일부를 치우고 3초 정비 후 이어하기 (베타 무료, 출시 땐 선택형 광고)
   2) 얻은 것 카드: 승패와 관계없이 이번 판에서 남는 것(토큰·영웅 경험치·미션·최고 웨이브)을 결과 창 맨 위에 크게
   3) 연패 도우미: 같은 단계에서 2연패 이상이면 다음 판 시작 코인 +8 (AI 대전 제외) */
(()=>{
 'use strict';
 const BEST='nyamnyam.play.bestwave.v1',LOSS='nyamnyam.play.losestreak.v1';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const stage=()=>{try{return window.stdStars?.key()||'?'}catch{return '?'}};
 let offered=new WeakSet();

 // 1) 한 번 더!
 window.stdBeforeLose=s=>{
  try{
   if(mode!=='solo'||tutorialActive||s!==player||offered.has(s))return false;
   if(!(typeof overflow==='function'&&overflow(s.enemies.length)))return false;// 시간 초과 패배는 제외
   offered.add(s);
   s.status='live';
   const live=s.enemies.filter(e=>e.hp>0&&e.type!=='boss').sort((a,b)=>(b.d||0)-(a.d||0));
   const cut=Math.ceil(live.length*.4);for(const e of live.slice(0,cut))e.hp=0;
   s.enemies=s.enemies.filter(e=>e.hp>0);
   s.freezeTime=Math.max(s.freezeTime||0,3);
   const host=document.getElementById('field')?.parentElement||document.body;
   const el=document.createElement('div');el.className='stdRevive';el.setAttribute('role','status');
   el.innerHTML='<small>위기 탈출 찬스</small><b>한 번 더!</b><em>앞선 적 '+cut+'마리를 치우고 3초 동안 얼렸어요</em>';
   host.append(el);setTimeout(()=>el.remove(),2200);
   try{navigator.vibrate?.([60,40,60])}catch{}
   try{const a=new Audio(window.stdAssets?.sfx?.cutin||'../s/summon_rare.mp3');if(typeof audioAllowed!=='function'||audioAllowed())a.play().catch(()=>{})}catch{}
   return true;
  }catch{return false}
 };

 // 3) 연패 도우미
 if(typeof window.beginGame==='function'&&!window.beginGame.stdRisk){
  const base=window.beginGame;
  window.beginGame=function(...a){
   const out=base.apply(this,a);
   try{
    if(mode==='solo'&&!tutorialActive&&player){
     const n=read(LOSS)[stage()]||0;
     if(n>=2){player.coins+=8;setTimeout(()=>{const t=document.createElement('div');t.className='stdToast';t.textContent='연패 도우미: 시작 코인 +8 · 이번엔 꼭 이겨요!';document.body.append(t);setTimeout(()=>t.remove(),2600)},900)}
    }
   }catch{}
   return out;
  };
  window.beginGame.stdRisk=true;
 }

 // 2) 얻은 것 카드 + 연패·최고 기록 갱신
 addEventListener('stdmatchend',e=>{
  try{if(mode!=='solo')return}catch{return}
  const won=e.detail?.status==='won',k=stage();
  const ls=read(LOSS);ls[k]=won?0:(ls[k]||0)+1;write(LOSS,ls);
  const bw=read(BEST),wave=player?.wave||e.detail?.wave||1,prev=bw[k]||0,newBest=wave>prev;if(newBest){bw[k]=wave;write(BEST,bw)}
  const tokens0=(()=>{try{return collectionLab.state.tokens}catch{return 0}})();
  let tries=0;
  const put=()=>{
   const dlg=document.getElementById('dialog'),ov=document.getElementById('overlay');
   if(!dlg||ov?.hidden||!/방어 (성공|실패)/.test(dlg.textContent)){if(++tries<30)setTimeout(put,150);return}
   if(dlg.querySelector('.stdGains'))return;
   const gained=[];
   const m=dlg.textContent.match(/장보기 토큰 \+(\d+)/);if(m)gained.push(['토큰','+'+m[1]]);
   try{if(player.chef&&player.time>=30&&player.cooks>=1&&heroGrowth.st.enabled)gained.push(['영웅 EXP',won?'+30':'+10'])}catch{}
   for(const p of dlg.querySelectorAll('p.small'))if(/장보기 토큰/.test(p.textContent))p.classList.add('stdHidden');
   gained.push(['미션','+1']);
   gained.push([newBest?'신기록':'웨이브',String(wave)]);
   const box=document.createElement('div');box.className='stdGains'+(won?' won':'');
   const h=document.createElement('b');h.textContent=won?'획득':'남는 것';box.append(h);
   const row=document.createElement('div');row.className='stdGainRow';
   for(const [a,b] of gained){const c=document.createElement('span');c.innerHTML='<small></small><strong></strong>';c.querySelector('small').textContent=a;c.querySelector('strong').textContent=b;row.append(c)}
   row.style.setProperty('--n',gained.length);box.append(row);
   if(!won&&(ls[k]||0)>=2){const tip=document.createElement('small');tip.className='stdGainTip';tip.textContent='다음 판 시작 코인 +8';box.append(tip)}
   const anchor=dlg.querySelector('.stdStars')||dlg.firstElementChild;anchor.after(box);
  };
  setTimeout(put,260);
 });
})();
