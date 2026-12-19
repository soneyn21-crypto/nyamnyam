/* 영웅 등급제 (2026-12-13) — 등급이 오를수록 판 안에서 바로 체감되는 혜택.
   저장: localStorage 'nyamnyam.play.herograde.v1' (영웅 성장 기록과 분리, 기존 기록은 건드리지 않음) */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.herograde.v1';
 const NAMES=['견습','숙련','일류','명장','대가','전설'];
 const COST=[0,30,60,100,150,220];
 const NEED=[0,2,4,6,8,10];
 const PERKS=['기본 상태','시작 골드 400 추가','영웅 공격 피해 +10%','첫 기술 준비 20% 빠르게','시작 골드 400 추가 · 총 800','영웅 공격·기술 피해 +20%'];
 let data={version:1,grades:{}};
 try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.version===1&&d.grades&&typeof d.grades==='object')data=d}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}};
 const grade=id=>{const g=data.grades[id];return Number.isInteger(g)&&g>=1&&g<=6?g:1};
 const tokens=()=>{try{return collectionLab.state.tokens|0}catch{return 0}};
 function spend(n){
  try{const st=collectionLab.state;if((st.tokens|0)<n)return false;st.tokens-=n;st.rev++;collectionLab.setTrialGrowth?.(st.trialGrowth);return true}catch{return false}
 }
 const stars=g=>'★'.repeat(g)+'☆'.repeat(6-g);

 /* 판 시작 시 적용 (솔로·튜토리얼 제외·레시피 실험 제외에서만 호출됨) */
 window.heroGradeApply=(p,id)=>{
  const c=p?.chef;if(!c||!id||id==='none')return;
  const g=grade(id);if(g<2)return;
  const base={power:1,skill:1,cooldown:45,interval:1.5,duration:8};
  c.growth={...base,...(c.growth||{})};
  if(g>=2)p.coins+=4;
  if(g>=3)c.growth.power*=1.10;
  if(g>=4)c.ready=Math.max(1,c.ready*.8);
  if(g>=5)p.coins+=4;
  if(g>=6){c.growth.power*=1.20;c.growth.skill*=1.20}
  c.grade=g;
 };
 window.heroGrade=grade;

 function sheet(cls,build){
  const d=document.createElement('dialog');d.className='stdGradeSheet '+(cls||'');
  build(d);document.body.append(d);d.addEventListener('close',()=>d.remove());
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.showModal();return d;
 }
 function head(d,title){
  const h=document.createElement('header');const t=document.createElement('h3');t.textContent=title;
  const x=document.createElement('button');x.type='button';x.className='stdX';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();
  h.append(t,x);d.append(h);
 }
 function perkList(g){
  const ol=document.createElement('ol');ol.className='stdGradeList';
  for(let i=0;i<6;i++){
   const li=document.createElement('li');li.dataset.state=i+1<=g?'on':i+1===g+1?'next':'off';
   const s=document.createElement('b');s.textContent='★'+(i+1)+' '+NAMES[i];
   const p=document.createElement('span');p.textContent=PERKS[i];
   const r=document.createElement('small');r.textContent=i?('Lv.'+NEED[i]+' · 뽑기권 '+COST[i]+'장'):'';
   li.append(s,p,r);ol.append(li);
  }
  return ol;
 }
 window.heroGradeInfo=g=>sheet('info',d=>{
  head(d,'영웅 등급 혜택');
  const p=document.createElement('p');p.textContent='등급 혜택은 모두 누적돼요. 솔로 전투에서 출전한 영웅에게 적용됩니다.';
  d.append(p,perkList(g||1));
 });

 /* 영웅 정보 화면의 등급 줄 */
 window.heroGradeBlock=(id,owned,level,redraw)=>{
  const g=grade(id),box=document.createElement('div');box.className='stdGrade';box.dataset.grade=g;
  const label=document.createElement('button');label.type='button';label.className='stdGradeStars';
  label.innerHTML='<b></b><span></span><i aria-hidden="true">i</i>';
  label.querySelector('b').textContent='★'+g;label.title=stars(g);label.querySelector('span').textContent=NAMES[g-1];
  label.setAttribute('aria-label','영웅 등급 '+g+'성 '+NAMES[g-1]+' · 혜택 보기');
  label.onclick=()=>window.heroGradeInfo(g);
  box.append(label);
  const up=document.createElement('button');up.type='button';up.className='stdGradeUp';
  if(g>=6){up.textContent='최고 등급';up.disabled=true}
  else{
   const ok=owned&&level>=NEED[g]&&tokens()>=COST[g];
   up.innerHTML='<b>승급</b><small></small>';
   up.querySelector('small').textContent=!owned?'영입 후 가능':level<NEED[g]?'Lv.'+NEED[g]+' 필요':'뽑기권 '+COST[g]+'장';
   up.dataset.ready=ok?'1':'0';up.disabled=!owned;
   up.onclick=()=>confirmUp(id,g,level,redraw);
  }
  box.append(up);
  return box;
 };

 function confirmUp(id,g,level,redraw){
  sheet('confirm',d=>{
   head(d,'영웅 승급');
   const big=document.createElement('div');big.className='stdGradeBig';
   big.innerHTML='<span></span><em>→</em><span></span>';
   const [a,b]=big.querySelectorAll('span');a.textContent='★'+g+' '+NAMES[g-1];b.textContent='★'+(g+1)+' '+NAMES[g];
   const perk=document.createElement('p');perk.className='stdGradePerk';perk.textContent='새 혜택 · '+PERKS[g];
   const need=document.createElement('ul');need.className='stdGradeNeed';
   const lv=document.createElement('li'),tk=document.createElement('li');
   lv.textContent='영웅 Lv.'+NEED[g]+' (현재 Lv.'+level+')';lv.dataset.ok=level>=NEED[g]?'1':'0';
   tk.textContent='뽑기권 '+COST[g]+'장'+' (보유 '+tokens()+'장)';tk.dataset.ok=tokens()>=COST[g]?'1':'0';
   need.append(lv,tk);
   const go=document.createElement('button');go.type='button';go.className='stdGradeGo';
   const can=level>=NEED[g]&&tokens()>=COST[g];
   go.textContent=can?'승급하기':level<NEED[g]?'레벨이 부족해요':'뽑기권이 부족해요';go.disabled=!can;
   go.onclick=()=>{
    if(!(level>=NEED[g]&&spend(COST[g])))return;
    data.grades[id]=g+1;save();
    d.replaceChildren();head(d,'승급 완료!');
    const fx=document.createElement('div');fx.className='stdGradeFx';fx.textContent='★'.repeat(g+1);
    const t=document.createElement('p');t.className='stdGradePerk';t.textContent=NAMES[g]+' 등급 달성 · '+PERKS[g];
    const okb=document.createElement('button');okb.type='button';okb.className='stdGradeGo';okb.textContent='확인';okb.onclick=()=>d.close();
    d.append(fx,t,okb);window.rewardShow?.({parts:[NAMES[g]],target:'영웅 ★',count:g+1,tier:3});try{navigator.vibrate?.(40)}catch{}
    d.addEventListener('close',()=>{try{redraw()}catch{}},{once:true});
   };
   const hint=document.createElement('small');hint.textContent='뽑기권은 솔로 전투 승리 12장 · 패배 5장을 받아요.';
   const badge=document.createElement('strong');badge.className='gradePermanent';badge.innerHTML='<img alt="" src="art/kitchen/star.webp">영구';big.prepend(badge);d.append(big,perk,need,go,hint);
  });
 }
})();
