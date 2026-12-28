// Presentation policy only. Never change ticks, combat RNG or input timing.
(()=>{
 const key='nyamnyam.play.power.v1',root=document.documentElement;
 // 12-15 저사양 최적화(적 DOM 재사용 150개·이펙트 크기 캐시·화면 밖 불꽃 생략). 측정용 끄기: localStorage nyamnyam.play.perf1215=off
 try{window.NYAM_PERF1215=localStorage.getItem('nyamnyam.play.perf1215')!=='off'}catch{window.NYAM_PERF1215=true}
 const modes=['auto','low','normal'];
 let mode='auto',slow=false,last=0,total=0,samples=0,bad=0;
 const small=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2;
 try{const stored=localStorage.getItem(key);if(modes.includes(stored))mode=stored}catch{}
 const label=()=>mode==='auto'?'자동 · '+(low()?'절전':'일반'):mode==='low'?'절전':'일반';
 const low=()=>mode==='low'||mode==='auto'&&(small||slow);
 function apply(){
  root.classList.toggle('lowPower',low());
  const b=document.getElementById('powerMode');
  if(b)b.textContent='저사양 모드 · '+label();
  last=total=samples=bad=0;
  window.dispatchEvent(new Event('nyampower'));
 }
 let pendingPower=null;
 function cycle(){
  mode=modes[(modes.indexOf(mode)+1)%3];slow=false;
  try{localStorage.setItem(key,mode)}catch{}
  // Keep the paused battlefield on its current artwork until settings close.
  const overlay=document.getElementById('overlay');
  if(overlay&&!overlay.hidden&&overlay.querySelector('.battleSettingsMenu')){
   if(!pendingPower){
    pendingPower=new MutationObserver(()=>{
     if(!overlay.hidden)return;
     pendingPower.disconnect();pendingPower=null;
     apply();
    });
    pendingPower.observe(overlay,{attributes:true,attributeFilter:['hidden']});
   }
   return;
  }
  apply();
 }
 // Three sustained slow windows or sustained stalls in a dense wave, measured only while the battle clock runs.
 function sample(now,active,dense=false){
  if(!active||mode!=='auto'||low()){last=total=samples=bad=0;return}
  const dt=now-last;
  if(last&&dt>0&&dt<1500){
   samples++;total+=dt;
   if(samples>=5&&total>=650&&total/samples>(dense?78:88)){slow=true;apply();return}
   if(total>=900&&samples>=4){
    bad=total/samples>=40?bad+1:0;
    total=samples=0;
    if(bad>=3){slow=true;apply()}
   }
  }
  last=now;
 }
 function asset(path){
  if(!low()||!/^art\/(mob\/|enemy-(normal|armor|fast|split)\.)/.test(path))return path;
  return 'compact/'+(devicePixelRatio<=1.5?48:96)+'-'+path.slice(4).replace('/','-');
 }
 function every(fn,ms){
  let timer=0;
  function sync(){
   clearInterval(timer);
   if(!document.hidden&&!root.classList.contains('battleSleeping'))timer=setInterval(fn,ms);
  }
  addEventListener('nyambattlesleep',sync);
  sync();
 }
 // 2026-12-28 대표: 기본은 폰이 되는 만큼(120), 배터리를 아끼고 싶으면 60으로 내린다
 const fpsKey='nyamnyam.play.fps.v1';let cap=0;
 try{if(localStorage.getItem(fpsKey)==='60')cap=60}catch{}
 const fpsLabel=()=>cap?'화면 60 · 배터리 절약':'화면 120 · 부드럽게';
 function cycleFps(e){cap=cap?0:60;try{localStorage.setItem(fpsKey,cap?'60':'120')}catch{}e.currentTarget.textContent=fpsLabel()}
 window.stdPower={get cap(){return cap},asset,every,get low(){return low()},get mode(){return mode},cycle,label,sample};
 apply();
 function mount(){
  const menu=document.querySelector('#settingsSheet .settingsGrid');
  if(!menu)return;
  const button=document.createElement('button');
  button.id='powerMode';button.type='button';button.onclick=cycle;
  button.textContent='저사양 모드 · '+label();
  const fps=document.createElement('button');
  fps.id='fpsMode';fps.type='button';fps.onclick=cycleFps;fps.textContent=fpsLabel();
  menu.append(button,fps);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
 else mount();
})();
