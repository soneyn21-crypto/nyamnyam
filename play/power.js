// Presentation policy only. Never change ticks, combat RNG or input timing.
(()=>{
 const key='nyamnyam.play.power.v1',root=document.documentElement;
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
 function cycle(){
  mode=modes[(modes.indexOf(mode)+1)%3];slow=false;
  try{localStorage.setItem(key,mode)}catch{}
  apply();
 }
 // Two sustained slow windows, measured only while the battle clock runs.
 function sample(now,active){
  if(!active||mode!=='auto'||low()){last=0;return}
  const dt=now-last;
  if(last&&dt>0&&dt<1500){
   samples++;total+=dt;
   if(total>=1200&&samples>=4){
    bad=total/samples>28?bad+1:0;
    total=samples=0;
    if(bad>=2){slow=true;apply()}
   }
  }
  last=now;
 }
 window.stdPower={get low(){return low()},get mode(){return mode},cycle,label,sample};
 apply();
 function mount(){
  const menu=document.querySelector('#settingsSheet .settingsGrid');
  if(!menu)return;
  const button=document.createElement('button');
  button.id='powerMode';button.type='button';button.onclick=cycle;
  button.textContent='저사양 모드 · '+label();
  menu.append(button);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
 else mount();
})();
