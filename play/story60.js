// 글 없는 그림 이야기: 한 월드 = 한 장(세 칸). 들어갈 때 1·2칸, 월드를 끝내면 3칸이 채워진다.
window.pageStory=(()=>{
 const key='nyamnyam.play.pages.v1';
 const drawn=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40]); // 그림이 있는 월드
 const src=w=>'art/story/w'+w+'.webp?v=1';
 const seen=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
 const mark=k=>{try{const a=seen();if(!a.includes(k)){a.push(k);localStorage.setItem(key,JSON.stringify(a))}}catch{}};
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 // 첫 이야기 그림은 로비에 머무는 동안 미리 받아 둔다
 if(!seen().includes('s0'))setTimeout(()=>{const pic=new Image();pic.src=src(0);pic.decode?.().catch(()=>{})},2500);
 // 앞 칸들은 그대로 두고 새 칸만 튀어나오게 겹쳐 그린다
 function paint(root,w,upto){
  root.innerHTML='<div class="page60"><span class="wait60"></span><span class="wait60"></span><span class="wait60"></span></div>';
  const page=root.firstChild;
  // 아직 안 나온 칸은 빈 칸이 아니라 흐릿한 다음 장면으로 보인다(빈 칸은 로딩이 덜 된 것처럼 보였다)
  for(let i=upto+1;i<3;i++){const next=new Image();next.alt='';next.src=src(w);next.className='cut60 next60';next.dataset.cut=i;page.append(next)}
  for(let i=0;i<=upto;i++){
   const pic=new Image();pic.alt='';pic.src=src(w);pic.className='cut60';pic.dataset.cut=i;page.append(pic);
   if(i===upto&&!reduced())pic.animate([{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'scale(.985)',offset:.7},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
  }
 }
 function play(w,cuts,done,anchor){
  showCinema({frames:cuts.map(()=>['이야기','']),anchor,done,delay:()=>w===0?2000:2100,draw(art,i){art.closest('dialog').classList.add('story60');paint(art,w,cuts[i])}});
 }
 // 전투 앞뒤: 게임 공통 창을 잡아 두어 그동안 전투가 멈춘다
 function battle(s,w,part,done){
  const k=(part==='end'?'e':'s')+w;
  if(!drawn.has(w)||s.floor||(typeof tutorialActive!=='undefined'&&tutorialActive)||window.nyamSysBattle?.active?.race||seen().includes(k))return false;
  const finish=()=>{mark(k);if(player===s)done?.()};
  dialog('이야기','<div class="storyAnchor"></div>',[['건너뛰기',finish,'filmSkip']]);
  play(w,part==='end'?[2]:w?[0,1]:[0,1,2],finish,document.querySelector('#dialog .storyAnchor'));
  return true;
 }
 // 로비 스토리: 그림책
 const reached=()=>Math.min(40,Math.max(1,1+Math.floor((window.nyamSys?.state.camp.prog[0]||0)/10),1+Math.floor((typeof worldJourney==='undefined'?0:worldJourney.clearedCount())/30)));
 const cleared=w=>(window.nyamSys?.state.camp.prog[0]||0)>=w*10||(typeof worldJourney==='undefined'?0:worldJourney.clearedCount())>=w*30;
 window.openChapters=()=>{
  const list=document.getElementById('cinemaList'),n=reached();list.replaceChildren();
  let here;
  for(const w of [...drawn].sort((a,b)=>a-b)){
   const open=w<=n,done=!w||cleared(w),b=document.createElement('button');b.type='button';b.className='pageCard60';b.disabled=!open;
   const name=w?window.nyamWorldNames?.[w-1]||'월드 '+w:'시작';
   b.setAttribute('aria-label',name+(open?'':' 잠김'));
   const thumb=document.createElement('div');thumb.className='thumb60';thumb.dataset.cuts=!open?0:done?3:2;
   if(open){const pic=new Image();pic.alt='';pic.loading='lazy';pic.src=src(w);thumb.append(pic)}
   else{const lock=new Image();lock.alt='';lock.src='art/kitchen/lock.webp';lock.className='lock60';thumb.append(lock)}
   const cap=document.createElement('b');cap.textContent=w?w+' · '+name:name;b.append(thumb,cap);
   b.onclick=()=>play(w,done?[0,1,2]:[0,1]);list.append(b);if(open)here=b;
  }
  here?.scrollIntoView({block:'nearest'});
 };
 return {battle,play,has:w=>drawn.has(w)};
})();
