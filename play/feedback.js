let audio;
let audible=true;
let timers=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portraitAudio=matchMedia('(orientation:portrait)');
function audioAllowed(){return audible&&!document.hidden&&!portraitAudio.matches}
function cancelSceneAudio(){
  globalThis.combatAudio?.stop();
  confirmationSerial++;
  silenceReels();stopConfirmations();vibrateSafe(0);
}
const reelVoices=new Set();
let reelBus, reelNoise, pulseUntil=0;
let previousHand, previousValues;
const reelMotion=new Set(), confirmations=new Set();
function animateReel(node,frames,options){
  const animation=node.animate?.(frames,options);
  if(!animation)return;
  reelMotion.add(animation);
  animation.onfinish=animation.oncancel=()=>reelMotion.delete(animation);
  return animation;
}
function stopConfirmations(){
  for(const sound of confirmations){try{sound.stop()}catch{/* Already ended. */}}
  confirmations.clear();
}
function vibrateSafe(pattern){
  try{globalThis.navigator?.vibrate?.(pattern)}catch{/* Optional on embedded browsers. */}
}
let rankStamp=null,rankLifetime=null;
function clearRankStamp(){
  rankLifetime?.dispose();rankLifetime=null;
  rankStamp?.remove();
  rankStamp=null;
}
// 도는 카드를 바로 결과로 세운다. 누른 것을 기다리게 하지 않는다
globalThis.stopReels=()=>{for(const slot of [...strips.keys()])settleStrip(slot)};
function silenceReels(){
  clearRankCelebration();
  clearRankStamp();
  for(const slot of strips.keys())settleStrip(slot);
  if(pulseUntil>Date.now())vibrateSafe(0);
  pulseUntil=0;
  muteReelBus();
  timers.forEach(clearTimeout);
  timers=[];
  for(const animation of reelMotion)animation.cancel();
  reelMotion.clear();
}
function muteReelBus(){
  if(reelBus){
    const now=audio.currentTime;
    reelBus.gain.cancelScheduledValues(now);
    reelBus.gain.setTargetAtTime(0,now,.004);
    for(const source of reelVoices)source.stop(now+.018);
    reelVoices.clear();
    reelBus=null;
  }

}
// Schedule against the audio clock so a slow frame cannot bunch the reel clicks.
function armReels(){
  if(!audioAllowed()||!window.AudioContext)return;
  try{
    audio??=new window.AudioContext({latencyHint:'interactive'});
    if(audio.state!=='running')audio.resume().catch(()=>{});
  }catch{/* A blocked audio device must never prevent play. */}
}
function pulse(pattern){
  if(document.getElementById('arrivalHaptic')?.checked===false)return;
  if(!audioAllowed()||reduced.matches||typeof navigator==='undefined'||!navigator.vibrate)return;
  vibrateSafe(pattern);
  pulseUntil=Date.now()+160;
}
function scoreReels(stops,level,hit){
  if(!audioAllowed()||!audio)return;
  reelBus=audio.createGain();
  reelBus.connect(globalThis.combatAudio?.output()||audio.destination);
  if(!reelNoise){
    reelNoise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.045),audio.sampleRate);
    const data=reelNoise.getChannelData(0);
    // A short dry card brush. Keep cosmetic randomness independent of the hand.
    let seed=731;
    for(let i=0;i<data.length;i++){
      seed=(seed*16807)%2147483647;
      data[i]=seed/1073741824-1;
    }
  }
  const origin=audio.currentTime+.009;
  function voice(ms,hz,duration,volume,shape='sine',finish=hz){
    const time=origin+ms/1000;
    const gain=audio.createGain();
    let source;
    if(shape==='brush'){
      source=audio.createBufferSource();source.buffer=reelNoise;
      const filter=audio.createBiquadFilter();
      filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.72;
      source.connect(filter).connect(gain);
    }else{
      source=audio.createOscillator();source.type=shape;
      source.frequency.setValueAtTime(hz,time);
      source.frequency.exponentialRampToValueAtTime(finish,time+duration);
      source.connect(gain);
    }
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(volume,time+.002);
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
    gain.connect(reelBus);
    reelVoices.add(source);
    source.onended=()=>{reelVoices.delete(source);source.disconnect();gain.disconnect()};
    source.start(time);source.stop(time+duration+.003);
  }
  const end=stops[stops.length-1]||0;
  for(let t=0;t<end-26;t+=Math.round(29+29*t/end)){
    voice(t,1800+t*2,.029,.11,'brush');
    voice(t,660+t,.023,.027,'triangle',370);
  }
  stops.forEach((ms,i)=>{
    voice(ms,395,.083,.16,'triangle',112);
    voice(ms,3100,.036,.18,'brush');
    voice(ms+6,156,.112,.19,'triangle',54);
  });
  if(level<=0)return;
  if(level>=5&&globalThis.combatAudio){
    const owner=reelBus;
    setTimeout(()=>{if(owner===reelBus&&!document.querySelector('.rfx'))globalThis.combatAudio.play('rank',level)},hit+20);
    return;
  }
  if(level>=3){
    const finish=hit+[0,0,0,178,225,290,365][level];
    voice(finish,245,.29,.12,'triangle',82);
    voice(finish,4300,.04,.09,'brush');
    if(level>=4){
      voice(finish+62,1568,.32,.036);
      voice(finish+137,2093,.46,.025);
    }
  }
  // Mark each second group with a separate low strike, then resolve rare hands
  // to an open chord. All attacks use the same clock as the ingredient reveal.
  if(level===2||level===4)voice(hit+145,294,.18,.12,'triangle',98);
  if(level===3)voice(hit+178,196,.22,.10,'sine',65);
  if(level>=4){
    const finale=hit+[0,0,0,0,225,290,365][level];
    const root=[0,0,0,0,294,330,392][level];
    [1,1.25,1.5].forEach((ratio,i)=>voice(finale+i*18,root*ratio,.68,.053));
    if(level>=5)voice(finale+155,root*4,.38,.046);
    if(level===6)voice(finale+280,root*6,.55,.042);
  }
  // Two-pair and full-house accents coincide with the two highlighted groups.
  const motifs=[[],[[0,659],[62,988]],[[0,523],[48,784],[145,659],[193,988]],
    [[0,392],[52,523],[104,659],[178,1047]],
    [[0,392],[40,494],[80,587],[145,784],[225,1175]],
    [[0,330],[48,494],[96,659],[144,831],[214,988],[290,1319]],
    [[0,262],[45,392],[90,523],[135,659],[180,784],[225,1047],[286,1319],[365,1568]]];
  const motif=motifs[level];
  voice(hit,245,.16,.16,'triangle',75);
  if(level>=3)voice(hit,150,.31,.14,'sine',57);
  motif.forEach(([offset,n],i)=>{
    const last=i===motif.length-1;
    voice(hit+offset,n,last ? .58 : .2,.095,'triangle');
    voice(hit+offset,n*2.003,.105,.032);
    if(last&&level>=3){
      voice(hit+offset,n/2,.6,.08);
      voice(hit+offset+24,n*.75,.46,.052);
    }
  });
}
// Session-only, opt-in original eight-bar kitchen march in D Dorian.
// A short look-ahead keeps the beat on the audio clock, without a frame loop.
let musicWanted=true, musicTimer=null, musicMix=null, musicStep=0, nextBeat=0;
const musicSources=new Set();
const kitchenBars=[
  [38,45,53,[62,0,65,67,69,0,72,69]],
  [36,43,52,[67,64,0,62,64,0,67,0]],
  [43,50,59,[71,0,69,67,0,62,65,67]],
  [38,45,53,[69,0,65,0,62,0,0,0]],
  [41,48,57,[0,65,69,72,0,69,67,65]],
  [36,43,52,[64,0,67,0,72,0,74,72]],
  [43,50,59,[71,0,67,69,0,65,64,62]],
  [38,45,53,[65,0,64,0,62,0,0,0]]
];
function battleMusicLabel(){
  return '전투 음악 '+(musicWanted?(audible?'켬':'켬 · 전체 음소거'):'끔');
}
function toggleBattleMusic(){
  musicWanted=!musicWanted;
  if(musicWanted)armReels();
  syncBattleMusic();
}
function stopBattleMusic(){
  clearTimeout(musicTimer);musicTimer=null;
  if(!musicMix)return;
  const bus=musicMix,t=audio.currentTime;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setTargetAtTime(0,t,.016);
  for(const source of musicSources)source.stop(t+.08);
  musicSources.clear();
  musicMix=null;
  setTimeout(()=>bus.disconnect(),200);
}
function playBarStep(step,t){
  const [root,fifth,third,melody]=kitchenBars[Math.floor(step/8)%8];
  const beat=step%8;
  function note(midi,duration,volume,type='sine',fall=1){
    if(!midi)return;
    const hz=440*2**((midi-69)/12);
    const o=audio.createOscillator(),env=audio.createGain();
    o.type=type;
    o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(hz*fall,t+duration);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(volume,t+.009);
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(env).connect(musicMix);
    musicSources.add(o);
    o.onended=()=>{musicSources.delete(o);o.disconnect();env.disconnect()};
    o.start(t);o.stop(t+duration+.01);
  }
  if(beat===0||beat===4){
    note(beat?fifth:root,.46,.047,'triangle');
    note(50,.10,.052,'sine',.43);
  }
  if(beat===2||beat===6){
    note(third,.15,.022,'triangle');note(fifth+12,.14,.017);
  }
  if(melody[beat]){
    note(melody[beat],.36,.034,'triangle');
    note(melody[beat]+12,.12,.013);
  }
}
function syncBattleMusic(){
  clearTimeout(musicTimer);musicTimer=null;
  if(globalThis.stdMusic||!musicWanted||!audible||document.hidden){stopBattleMusic();return}
  const inBattle=document.getElementById('homeScreen')?.hidden &&
    !paused&&!ended&&!modal&&!portraitAudio.matches;
  if(!inBattle||!audio||audio.state!=='running')stopBattleMusic();
  else try{
    const now=audio.currentTime;
    if(!musicMix){
      musicMix=audio.createGain();musicMix.connect(audio.destination);
      nextBeat=now+.035;
    }
    if(nextBeat<now)nextBeat=now+.018;
    while(nextBeat<now+.26){
      playBarStep(musicStep,nextBeat);
      musicStep=(musicStep+1)%64;
      nextBeat+=30/104;
    }
  }catch{stopBattleMusic();musicWanted=false;return}
  musicTimer=setTimeout(syncBattleMusic,inBattle?110:320);
}
globalThis.addEventListener?.('pageshow',syncBattleMusic);

document.addEventListener('visibilitychange',()=>{
  syncBattleMusic();
  if(document.hidden){cancelSceneAudio();releaseAllControls()}
});
portraitAudio.addEventListener?.('change',()=>{
  if(portraitAudio.matches){cancelSceneAudio();releaseAllControls()}
  syncBattleMusic();
});
// Visual press begins on contact. Sound is reserved for a successful click.
const touchTarget='button,#summary,.recipesall>div,[role="button"]';
const pressedControls=new Map(), releaseTimers=new Map();
function hasContact(el){
  for(const press of pressedControls.values())if(press.el===el)return true;
  return false;
}
function cancelRelease(el){
  const pending=releaseTimers.get(el);
  if(!pending)return;
  clearTimeout(pending.timer);
  releaseTimers.delete(el);
}
function clearPendingReleases(){
  for(const el of releaseTimers.keys()){
    cancelRelease(el);
    if(!hasContact(el))el.classList.remove('touchDown');
  }
}
function liftControl(id,immediate){
  const press=pressedControls.get(id);
  if(!press)return;
  pressedControls.delete(id);
  const {el,down}=press;
  if(hasContact(el))return;
  cancelRelease(el);
  const delay=immediate?0:Math.max(0,58-(Date.now()-down));
  if(!delay){el.classList.remove('touchDown');return}
  const pending={};
  releaseTimers.set(el,pending);
  pending.timer=setTimeout(()=>{
    // A late callback must never release a newer press on the same control.
    if(releaseTimers.get(el)!==pending)return;
    releaseTimers.delete(el);
    if(!hasContact(el))el.classList.remove('touchDown');
  },delay);
}
function releaseAllControls(){
  for(const id of pressedControls.keys())liftControl(id,true);
  clearPendingReleases();
}
document.addEventListener('pointerdown',e=>{
  liftControl(e.pointerId,true);
  const el=e.target?.closest?.(touchTarget);
  if(!el||e.button!==0||el.disabled||el.getAttribute('aria-disabled')==='true')return;
  cancelRelease(el);
  el.classList.add('touchDown');
  pressedControls.set(e.pointerId,{el,x:e.clientX,y:e.clientY,down:Date.now()});
},{capture:true,passive:true});
document.addEventListener('pointermove',e=>{
  const p=pressedControls.get(e.pointerId);
  if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)liftControl(e.pointerId,true);
},{capture:true,passive:true});
document.addEventListener('pointerup',e=>liftControl(e.pointerId,false),true);
document.addEventListener('pointercancel',e=>{
  liftControl(e.pointerId,true);
  clearPendingReleases();
},true);
document.addEventListener('scroll',releaseAllControls,{capture:true,passive:true});
globalThis.addEventListener?.('blur',releaseAllControls);
globalThis.addEventListener?.('pagehide',()=>{
  stopBattleMusic();
  releaseAllControls();cancelSceneAudio();
});

let confirmationSerial=0;
function selectionStamp(){
  // Compare state, not button labels. A rejected action makes no sound.
  return [
    typeof selected==='undefined'?null:selected,
    typeof pinned==='undefined'?null:pinned,
    typeof activeRecipe==='undefined'?null:activeRecipe,
    typeof speed==='undefined'?null:speed,
    typeof paused==='undefined'?null:paused
  ].join('|');
}
document.addEventListener('click',event=>{
  const slot=event?.target?.closest?.('#slots .slot');
  const target=slot||event?.target?.closest?.(touchTarget);
  // A cook, lock, detail tap or speed change can happen before the last stop.
  // Do not cancel a committed hand's payoff. A new reveal replaces it.
  if(slot)settleStrip(slot);
  if(['homeButton','reset','guest','soloStart','aiStart','aiSpeedStart'].includes(target?.id)){
    cancelSceneAudio();armReels();return;
  }
  armReels();
  if(!target||target.disabled||target.id==='soundToggle')return;
  const owner=player,hand=owner?.hand,cooks=owner?.cooks;
  const before=slot?.getAttribute('aria-pressed');
  const stamp=selectionStamp(),serial=confirmationSerial;
  function committed(){
    if(player!==owner||serial!==confirmationSerial||!audioAllowed())return;
    if(slot){
      const after=slot.getAttribute('aria-pressed');
      if(player?.hand!==hand||after===before||!['true','false'].includes(after))return;
      chime(after==='true'?784:392,.065,after==='true'?7:5);
    }else if(owner?.cooks>cooks){
      chime(659,.15,11,988);
    }else if(selectionStamp()!==stamp&&player?.hand===hand){
      chime(520,.052,5);
    }
  }
  // The target's existing click handler executes first, even when it replaces
  // the button. A nested programmatic click can confirm the same action once.
  // Recipe-book pinning is delegated above the button and commits on bubble.
  if(target.closest?.('.recipesall'))setTimeout(committed,0);
  else if(target.addEventListener)target.addEventListener('click',committed,{once:true});
  else setTimeout(committed,0);
},true);
document.getElementById('soundToggle').onclick=e=>{
  audible=!audible;
  e.currentTarget.textContent=audible?'소리 켬':'소리 끔';
  if(audible)armReels();
  else {globalThis.combatAudio?.stop();confirmationSerial++;muteReelBus();stopConfirmations();vibrateSafe(0);pulseUntil=0;audio?.suspend().catch(()=>{})}
  syncBattleMusic();
};
// A continuous, outcome-independent strip. No decoy stops or extra RNG calls.
// Keep the assigned ingredient label and hit target available throughout.
const strips=new Map();
function settleStrip(slot){
  const strip=strips.get(slot);
  if(!strip)return;
  strip.remove();
  strips.delete(slot);
}
function spinStrip(slot,food,index,result,ms){
  if(!food?.animate||typeof piece!=='function')return;
  const count=3+index,viewport=document.createElement('span');
  viewport.className='rollWindow';
  viewport.setAttribute('aria-hidden','true');
  const belt=document.createElement('span');
  belt.className='rollBelt';
  const frames=Array.from({length:count},(_,j)=>(index*5+j*7)%M.length);
  frames.push(result);
  // Translate downward, ending on the real result at the top of the strip.
  belt.innerHTML=frames.reverse().map(m=>'<span>'+(typeof ingredientArt==='function'?ingredientArt(m):piece(m))+'</span>').join('');
  viewport.append(belt);
  food.append(viewport);
  strips.set(slot,viewport);
  animateReel(belt,[
    {transform:'translateY(-'+(count*100)+'%)',opacity:.54},
    {transform:'translateY(-105%)',opacity:.66,offset:.72,easing:'cubic-bezier(.12,.63,.38,1)'},
    {transform:'translateY(0)',opacity:1}
  ],{duration:ms,fill:'forwards'});
}
// Keep the callout outside the summary, whose HTML is replaced by render().
function rankVisualGroups(h){
  const key=rankKey(h),indices=h.map((_,i)=>i);
  if(['straightFlush','royal','flush','straight','fourStep','pairStraight','pairFlush','fullFlush'].includes(key)){
    if(['straightFlush','straight','fourStep','pairStraight'].includes(key))indices.sort((a,b)=>INGREDIENT_STEP[h[a]]-INGREDIENT_STEP[h[b]]||a-b);
    if(key==='fourStep')return [indices.filter((i,k)=>!k||INGREDIENT_STEP[h[i]]!==INGREDIENT_STEP[h[indices[k-1]]])];
    return [indices];
  }
  return [...new Set(h)].map(n=>indices.filter(i=>h[i]===n)).filter(g=>g.length>1).sort((a,b)=>b.length-a.length);
}
// The existing receipt keeps its priority. Count only unoccluded rank time.
function keepRankVisibleLifetime(stamp,duration){
  const chip=document.getElementById('jokerstatus');
  const fade=animateReel(stamp,[{opacity:1},{opacity:0}],{delay:duration-160,duration:160,fill:'forwards'});
  if(!chip||typeof MutationObserver!=='function'){
    timers.push(setTimeout(()=>{if(rankStamp===stamp)clearRankStamp()},duration));
    return;
  }
  let remaining=duration,started=null,timer=null,disposed=false;
  const active=()=>chip.classList.contains('jokerReceiptActive');
  function freeze(){
    if(started!==null){remaining=Math.max(0,remaining-(performance.now()-started));started=null}
    if(timer!==null){clearTimeout(timer);timer=null}
    if(fade){fade.pause();fade.currentTime=duration-remaining}
  }
  function sync(){
    if(disposed||rankStamp!==stamp)return;
    if(active()){freeze();return}
    if(started!==null)return;
    if(remaining<=0){clearRankStamp();return}
    started=performance.now();
    if(fade){fade.currentTime=duration-remaining;fade.play()}
    timer=setTimeout(()=>{timer=null;if(disposed||rankStamp!==stamp)return;freeze();sync()},Math.ceil(remaining));
  }
  const observer=new MutationObserver(sync);
  rankLifetime={dispose(){
    disposed=true;observer.disconnect();
    if(timer!==null)clearTimeout(timer);
    fade?.cancel();
  }};
  observer.observe(chip,{attributes:true,attributeFilter:['class']});
  sync();
}

// Distinct, non-blocking celebration of the actual completed hand.
const rankCelebrations={
 '2,1,1,1':['좋은 시작!','#a8e3a2','◆',2], '2,2,1':['완벽한 두 쌍!','#76e4d2','◆ ◆',3],
 '3,1,1':['멋진 삼합!','#8acbff','✦ ✦ ✦',4], '3,2':['완벽한 정찬!','#ffd180','✦ ◆ ✦',6],
 '4,1':['압도적인 사대진미!','#ffb566','✧ ✧ ✧ ✧',7], '5':['경이로운 한상차림!','#ffe49b','✦ ★ ✦',10],
 fourStep:['멋진 연결!','#b9d7ff','➜',3], straight:['완벽한 순서!','#73e6ff','➜ ➜ ➜',5],
 flush:['빛나는 조화!','#c1a5ff','◇ ◇ ◇',5], pairStraight:['절묘한 연결!','#85e7cc','◆ ➜',5],
 pairFlush:['환상적인 조화!','#d3a7ff','◆ ◇',6], fullFlush:['환상적인 정찬!','#ffbd85','✦ ◇ ✦',8],
 straightFlush:['눈부신 완벽함!','#e5baff','✧ ★ ✧',10], royal:['왕실의 걸작!','#ffe49b','♛',10]
};
let rankCelebrationNode=null,rankCelebrationTimer=null;
function clearRankCelebration(){clearTimeout(rankCelebrationTimer);rankCelebrationNode?.remove();rankCelebrationNode=null}
function celebrateActualRank(h,still,bonus){
 const key=rankKey(h),spec=rankCelebrations[key];if(!spec)return;
 clearRankCelebration();
 const [praise,color,symbol,power]=spec,[name]=rank(h);
 const field=document.getElementById('field');if(!field)return;
 const node=document.createElement('div');rankCelebrationNode=node;
 node.setAttribute('aria-hidden','true');
 Object.assign(node.style,{position:'absolute',inset:'0',zIndex:'45',pointerEvents:'none',display:'grid',placeItems:'center',overflow:'hidden'});
 const plaque=document.createElement('div');
 Object.assign(plaque.style,{position:'relative',maxWidth:'94%',textAlign:'center',padding:'8px 18px',border:'2px solid '+color,borderRadius:'12px',background:'linear-gradient(145deg,#172c32ee,#352735ee)',color,boxShadow:'0 0 20px '+color+'88',font:'bold clamp(14px,3.4dvh,24px)/1.25 Kitchen,sans-serif'});
 for(const [value,size] of [[symbol,'1.1em'],[name.split(' · ')[0],'1.45em'],[praise,'.8em'],['족보 공격 +'+Math.round(bonus*100)+'%','1em']]){
 const line=document.createElement('div');line.textContent=value;line.style.fontSize=size;plaque.append(line)}
 node.append(plaque);field.append(node);
 if(!still){
 animateReel(plaque,[{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'scale(1.07)',offset:.16},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0,transform:'translateY(-8px)'}],{duration:900+power*75,fill:'forwards'});
 for(let i=0;i<power;i++){const star=document.createElement('span');star.textContent=i%2?'✦':'◆';Object.assign(star.style,{position:'absolute',left:'50%',top:'50%',color,fontSize:'20px'});node.append(star);const a=i*2*Math.PI/power;animateReel(star,[{opacity:0,transform:'translate(-50%,-50%) scale(.2)'},{opacity:1,offset:.2},{opacity:0,transform:'translate('+Math.round(Math.cos(a)*110)+'px,'+Math.round(Math.sin(a)*65)+'px) scale(.7)'}],{duration:650+power*35,fill:'forwards'})}
 }
 rankCelebrationTimer=setTimeout(()=>{if(rankCelebrationNode===node)clearRankCelebration()},900+power*75);
}

function announceRank(level,h,still){
  const row=document.getElementById('jokerstatus')?.parentElement;
  if(!row)return;
  clearRankStamp();
  const stamp=document.createElement('span');
  rankStamp=stamp;
  stamp.className='rankStamp rankStamp'+level;
  paintHandPower(stamp,rankKey(h));
  stamp.setAttribute('role','status');
  const label=document.createElement('strong');
  label.textContent=rank(h)[0].split(' · ')[0];
  stamp.append(label);
  const faces=document.createElement('span');
  faces.className='rankFaces';
  faces.setAttribute('aria-hidden','true');
  stamp.append(faces);
  row.prepend(stamp);
  const groups=rankVisualGroups(h).map(g=>g.map(i=>h[i]));
  const accents=[[],[0,62],[0,48,145,193],[0,52,104],[0,40,80,145,225],[0,48,96,144],[0,45,90,135,180]][level];
  let i=0;
  for(const group of groups){
    const set=document.createElement('span');
    faces.append(set);
    for(const n of group){
      const face=document.createElement('span');
      face.innerHTML=(typeof ingredientArt==='function'?ingredientArt(n):piece(n));
      set.append(face);
      if(!still)animateReel(face,[
        {opacity:0,transform:'translateY(-5px) scale(.65)'},
        {opacity:1,transform:'translateY(1px) scale(1.16)',offset:.5},
        {opacity:1,transform:'none'}
      ],{duration:185,delay:accents[i++]??accents[accents.length-1]??0,fill:'backwards'});
    }
  }
  if(!still){
    animateReel(label,[{opacity:.35,transform:'scale(.65)'},{opacity:1,transform:'scale(1.12)',offset:.5},{transform:'none'}],{duration:180});
    const beats=[[],[],[145],[178],[225],[214,290],[225,365]][level];
    for(const delay of beats)animateReel(label,[{transform:'none'},{transform:'scale(1.13)',color:'#fff'},{transform:'none'}],{delay,duration:170});
  }
  const duration=950+level*170;
  keepRankVisibleLifetime(stamp,duration);
}
function rankImpact(level,groups,still){
  const summary=document.getElementById('summary');
  const title=summary.querySelector?.('.rankline b');
  const shade=handColors[Number(summary.dataset.power)]||'#bfc6d0';
  const glow='inset 0 0 0 3px '+shade;
  const duration=350+level*58;
  animateReel(summary,[{boxShadow:'none'},{offset:.14,boxShadow:glow,backgroundColor:'#fff4cf'},{boxShadow:'none'}],{duration});
  if(title&&!still)animateReel(title,[
    {transform:'translateY(2px)',color:shade},
    {offset:.22,transform:'translateY(-2px) scale('+(1.02+.014*level)+')',color:'#7d3c0b'},
    {transform:'none'}
  ],{duration,easing:'ease-out'});
  groups.forEach((group,k)=>group.forEach(slot=>{
    const delay=k*145;
    animateReel(slot,[
      {boxShadow:'none'},
      {boxShadow:glow,backgroundColor:'#ffe7a0',offset:.18},
      {boxShadow:glow,offset:.53},
      {boxShadow:'none'}
    ],{duration,delay});
    const food=slot.querySelector('.food');
    if(!still&&food)animateReel(food,[
      {transform:'none'},
      {offset:.31,transform:'translateY(-3px) scale('+(1.05+.017*level)+')'},
      {offset:.68,transform:'translateY(1px) scale(.97)'},
      {transform:'none'}
    ],{duration:230+level*24,delay});
  }));
}

function revealHand(original,rerolling=false,automatic=false){
  silenceReels();
  const h=player.hand;if(!h)return;
  const key=rankKey(h);const level=({straight:2,flush:3,royal:5,straightFlush:5,fourStep:1,pairStraight:2,pairFlush:3,fullFlush:4})[key]??['1,1,1,1,1','2,1,1,1','2,2,1','3,1,1','3,2','4,1','5'].indexOf(key);
  // A top hand made by an exchange, a reroll or auto play gets its drawn scene too.
  // It used to be silent here, and the old slanted ribbon answered at the cook instead (대표 2026-12-25).
  function feast(){
    if(level<3)return false;   // 삼합부터. 전에는 첫 패가 아니면 맨 위 세 족보에서만 나와 연출이 안 뜨는 것처럼 보였다(대표 2026-12-29)
    try{
      const on=!!window.stdRankFx?.(key,reduced.matches,h.slice(),rank(h)[1]*(player.joker==='gold'?2:1),window.stdRankFx?.outcome?.(h));
      // 자주 나오는 족보의 연출은 단추를 막지 않는다. 누르면 그 단추가 바로 눌리고 연출은 물러난다
      if(on&&level<5){const r=document.querySelector('.rfx');if(r){r.style.pointerEvents='none';document.addEventListener('pointerdown',()=>{if(r.isConnected)window.stdRankFx?.cancel?.()},{once:true,capture:true})}}
      return on;
    }catch{return false}
  }
  // 교환·다시 돌리기에서는 결과를 즉시 읽게 하고, 상승일 때만 한 번 강조한다.
  function upgrade(){
    const before=handPower[original],after=handPower[key];
    if(after<=before)return;
    if(feast())return;
    window.stdRankFx?.sound?.(key);
    const fill=document.querySelector('#summary .handMeter i');
    if(!reduced.matches&&fill?.animate){
      animateReel(fill,[{transform:'scaleX('+before/after+')'},{transform:'scaleX(1)'}],
        {duration:360,easing:'ease-out'});
    }
    globalThis.combatAudio?.ui?.('../s/boss_stomp.mp3',.55,.85);
    return;
  }
  if(original&&!rerolling)return upgrade();
  const groups=rankVisualGroups(h).map(g=>g.map(i=>slots[i]));
  // Exchange mutates one position in place. A draw/reroll replaces the array.
  const exchanging=previousHand===h && previousValues.some((value,i)=>value!==h[i]);
  const moving=slots.filter((_,j)=>!player.hold.includes(j)&&(!exchanging||previousValues[j]!==h[j]));
  previousHand=h;
  previousValues=h.slice();
  const still=reduced.matches;
  const at=(ms,fn,slot)=>timers.push(setTimeout(()=>{
    if(document.hidden){silenceReels();return}
    // A replaced hand still needs its old strip removed. Otherwise the
    // rollWindow selector keeps the next hand's actions invisible.
    // revealHand cancels all previous timers before starting new strips.
    if(slot)settleStrip(slot);
    if(player.hand!==h)return;
    fn();
  },ms));
  let end=0;const stops=[];
  moving.forEach((s,i)=>{
    // 2027-01-02: 너무 빨리 지나가 긴장감이 없다는 말. 한 장씩 또박또박 멎고, 마지막 장은 뜸을 들인다.
    // 좋은 패일수록 마지막 장이 더 늦게 멎는다. 도는 동안 눌러도 바로 받으므로 기다림이 강제되지는 않는다.
    const last=i===moving.length-1&&moving.length>1,good=handPower[key]||0;
    const tension=last?(good>=5?420:good>=3?260:150):0;
    end=still?0:automatic?230+i*115+tension*.7:320+i*140+tension;
    stops.push(end);
    const f=s.querySelector('.food');
    if(!still)spinStrip(s,f,i,h[slots.indexOf(s)],end);
    at(end,()=>{
      if(!still)pulse(i===moving.length-1?22:8);
      if(!still&&f)animateReel(f,[{transform:'translateY(-5px)'},{transform:'translateY(3px) scaleY(.92)'},{transform:'none'}],180);
    },s);
  });
  const hit=end+40+level*14;
  reelLockUntil=performance.now()+end+40;reelSince=performance.now();
  if(automatic){
    at(end,()=>{if(!feast())window.stdRankFx?.sound?.(key)});
    if(!still)try{scoreReels(stops,0,hit)}catch{}
    return;
  }
  if(rerolling){
    if(still)upgrade();else at(end,upgrade);
    try{scoreReels(still?[0]:stops,0,hit)}catch{}
    return;
  }
  try{scoreReels(still?[0]:stops,level,hit)}catch{/* Visual results still work without a usable audio graph. */}
  if(level<0)return;
  const owner=player,cooks=owner.cooks;
  // Gold is consumed by cooking, which may happen before the last reel stops.
  const hand=h.slice(),bonus=rank(h)[1]*(owner.joker==='gold'?2:1);
  timers.push(setTimeout(()=>{
    if(document.hidden||player!==owner||!(player.hand===h||(!player.hand&&owner.cooks>cooks)))return;
    announceRank(level,hand,still);
    let shown=false;
    try{shown=window.stdRankFx?.(key,still,hand,bonus,window.stdRankFx?.outcome?.(h))}catch{}
    if(!shown)window.stdRankFx?.sound?.(key);
    if(!shown)pulse([0,9,[8,55,9],19,[13,65,18],[15,42,23],[22,48,30]][level]);
    // Use just one extra surface per hand. Keep the compact stamp in all modes.
    if(!shown&&typeof enhancedFeedback==='function'&&enhancedFeedback()){
      if(level>=4)celebrateActualRank(hand,still,bonus);
      else if(level>=2&&typeof rankMoment==='function'&&player.hand===h)rankMoment(level,hand,bonus);
    }
    if(!shown&&player.hand===h)rankImpact(level,groups,still);
    else for(const slot of slots)settleStrip(slot);
  },hit));
}

// One-shot confirmation must never interrupt a committed merge or joker choice.
// Short low-frequency contact sound, called only for confirmed and throttled heavy hits.
function combatImpactSound(boss){
 if(!audioAllowed()||!audio)return;
 try{
  const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
  o.type='triangle';o.frequency.setValueAtTime(boss?150:195,t);
  o.frequency.exponentialRampToValueAtTime(boss?52:78,t+.10);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(boss?.048:.032,t+.007);
  g.gain.exponentialRampToValueAtTime(.001,t+.115);
  o.connect(g).connect(globalThis.combatAudio?.output()||audio.destination);
  o.onended=()=>{confirmations.delete(o);o.disconnect();g.disconnect()};
  o.start(t);o.stop(t+.12);confirmations.add(o);
 }catch{}
}
function chime(hz,length,tactile=12,endHz=hz){
  confirmationSerial++;
  pulse(tactile);
  // Joker kill gold is already included in coinfx's batched coin sound.
  if(globalThis.stdCoinFx&&hz===1046&&endHz===1568&&length===.09&&tactile===3)return;
  if(!audioAllowed()||!audio)return;
  try{
    const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
    o.frequency.setValueAtTime(hz,t);
    if(endHz!==hz)o.frequency.exponentialRampToValueAtTime(endHz,t+length*.42);
    g.gain.setValueAtTime(.001,t);
    g.gain.exponentialRampToValueAtTime(.065,t+.009);
    g.gain.exponentialRampToValueAtTime(.001,t+length);
    o.connect(g).connect(globalThis.combatAudio?.output()||audio.destination);
    o.onended=()=>{confirmations.delete(o);o.disconnect();g.disconnect()};
    o.start(t);o.stop(t+length);confirmations.add(o);
  }catch{/* Sound is optional. */}
}
