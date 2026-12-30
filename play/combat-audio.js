// One voice per attacker and frame. All layers share the voice envelope.
(()=>{
 'use strict';
 const key='nyamnyam.play.sfx.volume.v1';
 let volume=1,bus,uiBus,battleBus,noise,metal;
 try{const v=localStorage.getItem(key);if(v!==null&&isFinite(+v))volume=Math.min(1,Math.max(0,+v))}catch{}
 const active=new Set(),media=new Set(),last=new Map();
 const families={arrowfire:'bow',bolt:'bow',slingrock:'blunt',boulder:'blunt',hammer:'blunt',
  dagger:'sword',axe:'sword',shuriken:'sword',holylance:'spear',iceshard:'spear',
  cannon:'cannon',rocket:'cannon',musket:'cannon',laser:'magic',arcane:'magic',leafspiral:'magic'};
 const signature={steak:'blunt',roastCarrot:'spear',grilledTteok:'twin',curryStew:'sand',
  pantry24:'spear',riceBowl:'blunt',friedEgg:'blunt',pudding:'magic',salmonGrill:'bow',
  sweetFritter:'blunt',braisedTofu:'blunt',porkDumpling:'blunt',cucumberRoll:'spear',duckRice:'blunt',
  lambOnion:'spear',tunaSushi:'spear',clamNoodles:'sword',lobsterButter:'blunt',coffeeLatte:'spear',
  shrimpTempura:'spear',burger:'blunt',truffleBurger:'blunt',brownie:'blunt',cheeseBurger:'spear',ramen:'sword',seaweedRoll:'sword',onionRoast:'sword'};
 function profile(u){
  const el=window.stdBattleFx.element(u),wp=window.stdBattleFx.weapon(u);
  const r=dish(u.id),material=[r.concept,r.material,r.basicAttack].join(' ');
  const accent=signature[u.id]||(/쌍검/.test(material)?'twin':/검|칼날|수리검/.test(material)?'sword':
   /창끝|관통|작살/.test(material)?'spear':/망치|철퇴|내려치|압착/.test(material)?'blunt':undefined);
  const element=({spear:'wind',blade:'wind'})[el]||el;
  const texture=({pantry24:'water',pantry27:'nature',ramen:'fire'})[u.id]||
   (/불꽃|화염|불씨/.test(material)?'fire':/물결|물줄기|해류|국물|거품|과즙|수프|파도/.test(material)?'water':
   /포자|잎맥|꽃잎/.test(material)?'nature':/종을|빛무리/.test(material)?'holy':undefined);
  const fx=globalThis.unitFx?.profile(u.id,u.grade);
  if(fx)return {el:fx.element,wp,weapon:fx.kind,accent:u.id==='curryStew'&&u.grade<6?'sand':fx.kind==='fist'?'blunt':fx.kind,element:fx.element};
  return {el,wp,weapon:families[wp]||'food',accent,element,texture};
 }
 // Pixabay originals remain untouched. Cue points in seconds, then relative gain.
 const cues={
  'sword-slash-1':[0,.31,.9], 'sword-slash-2':[.04,.52,.49], 'sword-slice-heavy':[0,.32,1.2],
  'spear-stab':[0,.35,.23], 'impact-cinematic':[0,.94,.48], 'impact-ground':[.06,.58,.46],
  'boss-footsteps':[0,1.55,.45], 'boss-roar':[0,2.28,.54],
  'arrow-shot':[.015,.2,.72], 'arrow-volley':[.045,.64,.96],
  'cannon-1':[0,.95,.7], 'cannon-2':[0,.46,.58],
  'fire-magic':[.02,.58,.46], 'ice-freeze':[.01,.7,.45],
  'explosion-deep':[.15,1.04,.48], 'magic-impact':[.015,.62,.41],
  'wind-whoosh':[.02,.185,.59], 'wind-long':[.07,.84,.23],
  'water-magic':[.71,1.02,.24], 'holy-cast':[.01,1.48,.3],
  'rock-smash':[0,.45,.47], 'epic-reveal':[1,2.24,.29],
  'coin-collect':[0,.39,.46], 'coin-get':[.02,.65,.155], 'card-flip':[.03,.39,.6],
  'level-up':[0,.88,.55], 'magic-grand':[0,2.3,.5], 'holy-grand':[0,2.5,.6], 'ice-grand':[0,1.7,.55], 'victory-fanfare':[0,3.28,.9]
 };
 const clips=new Map(),loading=new Map();
 // Short accents share the game's SFX slider and limiter. Reserve the
 // foreground for reveals, even on a crowded board.
 const accents=new Set(),pending=new Map(),buffers=new Map(),recent=new Map();
 const quick=new Set(['slice','jab','toss','magic','pop','area','tap']);
 const names=new Set('slice jab toss magic pop area tap wave boss merge win lose joker flip foil-r foil-sr foil-ssr foil-ur reward ad rank-pair rank-two rank-steps rank-trio rank-run rank-rails rank-vortex rank-wings rank-house rank-seal rank-quad rank-slash rank-nova rank-royal'.split(' '));
 let epoch=0;
 function prepare(name){
  if(!pending.has(name)){
   const context=audio;
   pending.set(name,fetch('audio/kitchen/'+name+'.mp3')
    .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
    .then(bytes=>context.decodeAudioData(bytes))
    .then(b=>buffers.set(name,b))
    .catch(()=>pending.delete(name)));
  }
  return pending.get(name);
 }
 function accent(name){
  if(!names.has(name)||!volume||!audioAllowed())return;
  try{
   armReels();if(!audio||audio.state==='closed')return;
   const now=performance.now(),serial=epoch,small=quick.has(name);
   const tag=small&&!['tap','pop','area'].includes(name)?'launch':name;
   if(now-(recent.get(tag)??-Infinity)<(tag==='tap'?75:small?135:180))return;
   recent.set(tag,now);
   function start(){
    if(serial!==epoch||!volume||!audioAllowed()||!buffers.has(name)||
       performance.now()-now>(small?100:300))return;
    const cap=window.stdPower?.low?2:4;
    if(small&&accents.size>=cap-1)return;
    if(accents.size>=cap){
     const first=accents.values().next().value;
     first.stop();accents.delete(first);
    }
    const src=audio.createBufferSource(),gain=audio.createGain();
    src.buffer=buffers.get(name);
    gain.gain.value=(small?.16:.32)/Math.sqrt(1+accents.size);
    src.connect(gain).connect(output());
    src.onended=()=>{accents.delete(src);gain.disconnect()};
    src.start();accents.add(src);
   }
   if(buffers.has(name))start();
   else prepare(name).then(start).catch(()=>{});
  }catch{/* Optional accents never block an action. */}
 }
 function launch(u){
  const p=profile(u),w=p.accent||p.weapon;
  const kind=({sword:'slice',twin:'slice',claw:'slice',spear:'jab',charge:'jab',
   bow:'toss',cannon:'toss',dart:'toss',food:'toss',blunt:'jab',fist:'jab'})[w];
  accent(kind||'magic');
 }
 document.addEventListener('click',e=>{
  if(e.isTrusted&&e.target.closest?.('button:enabled:not(#soundToggle)'))accent('tap');
 },true);
 function loadClip(name){
  if(loading.has(name))return loading.get(name);
  const request=fetch('s/px/sfx/'+name+'.mp3')
   .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
   .then(bytes=>audio.decodeAudioData(bytes))
   .then(full=>{
    const [start,length]=cues[name],hz=full.sampleRate,offset=Math.floor(start*hz);
    const part=audio.createBuffer(full.numberOfChannels,Math.min(full.length-offset,Math.floor(length*hz)),hz);
    for(let i=0;i<part.numberOfChannels;i++)part.copyToChannel(full.getChannelData(i).subarray(offset,offset+part.length),i);
    clips.set(name,part);
   }).catch(()=>loading.delete(name));
  loading.set(name,request);
  return request;
 }
 // Decode only short SFX on first interaction, never background tracks.
 function warm(){
  if(!audioAllowed()||!volume)return;
  armReels();if(!audio)return;
  // Keep the first pointer task short. Live contacts still request their
  // clips immediately through the same in-flight map.
  const queue=[...quick,...Object.keys(cues)];
  let next=0;
  function batch(){
   if(!volume||!audio||audio.state==='closed'||!audioAllowed())return;
   // A cue actually used by a hit still takes the immediate path.
   if(document.body.dataset.turn==='fight'){setTimeout(batch,500);return}
   for(let i=0;i<3&&next<queue.length;i++){
    const name=queue[next++];
    if(quick.has(name))prepare(name);else loadClip(name);
   }
   if(next<queue.length)setTimeout(batch,40);
  }
  setTimeout(batch,0);
  removeEventListener('pointerdown',warm,true);removeEventListener('keydown',warm,true);
 }
 addEventListener('pointerdown',warm,true);addEventListener('keydown',warm,true);
 const elements={water:'water-magic',fire:'fire-magic',ice:'ice-grand',earth:'rock-smash',
  wind:'wind-whoosh',holy:'holy-grand',magic:'magic-grand'};
 const weapons={spear:'spear-stab',blunt:'impact-ground',magic:'magic-grand',sand:'wind-long'};
 const events={boss:'boss-roar',death:'explosion-deep',legend:'epic-reveal',jackpot:'impact-cinematic',
  cutin:'magic-grand',critical:'sword-slice-heavy',rank:'impact-cinematic'};
 let slash=0;
 function samples(kind,grade,p,skill,heavy){
  if(window.nyamWardrobe?.active?.mark===5){
   if(kind==='fall')return ['rock-smash'];
   if(kind==='hit')return skill||heavy?['impact-cinematic','sword-slice-heavy']:['sword-slash-1'];
  }
  if(kind==='critical'&&p.weapon&&!['sword','twin','spear'].includes(p.weapon))return ['impact-ground'];
  if(cues[kind])return [kind];
  if(kind==='boss')return ['boss-footsteps','boss-roar'];
  if(kind==='fall')return p.combo>=5?['rock-smash']:[];
  if(kind!=='hit')return [events[kind]].filter(Boolean);
  const nature={breath:['fire-magic','explosion-deep'],charge:['impact-ground'],claw:['wind-whoosh','rock-smash'],
   gust:['wind-long'],frost:['ice-freeze'],spirit:['magic-impact'],dart:['arrow-shot'],food:['impact-ground']}[p.weapon];
  if(nature)return nature;
  const weapon=p.accent||p.weapon;
  const hit=weapon==='twin'?'sword-slash-1':
   weapon==='sword'?(heavy||p.boss||skill?'sword-slice-heavy':(++slash%2?'sword-slash-1':'sword-slash-2')):
   weapon==='bow'?(grade>=5?'arrow-volley':'arrow-shot'):
   weapon==='cannon'?(grade>=7?'cannon-1':'cannon-2'):weapons[weapon];
  const effect={zone:'ice-grand',burn:'fire-magic',pierce:'wind-whoosh',area:'explosion-deep',
   burst:'impact-cinematic',boss:'impact-cinematic',mark:'magic-grand'}[skill];
  const element=weapon==='spear'?'wind-whoosh':elements[p.texture||p.element];
  const impact=p.boss?'impact-ground':weapon==='food'?'rock-smash':null;
  return [...new Set([hit,impact,weapon==='twin'?'sword-slash-2':null,effect,element].filter(Boolean))].slice(0,3);
 }
 function output(){
  if(uiBus)return uiBus;
  bus=audio.createGain();bus.gain.value=volume;
  const limit=audio.createDynamicsCompressor();
  // 12/14 대표 '쿵! 드드드 할 때 노이즈처럼 깨짐': 압축기 자동 증폭으로 0dB를 넘어 찢어짐 → 앞단 감쇠 + 하드 리미터 + 최종 여유
  limit.threshold.value=-10;limit.knee.value=0;limit.ratio.value=20;limit.attack.value=.001;limit.release.value=.15;
  const pre=audio.createGain();pre.gain.value=.7;const post=audio.createGain();post.gain.value=.72;
  bus.connect(pre).connect(limit).connect(post).connect(audio.destination);
  uiBus=audio.createGain();uiBus.connect(bus);
  const echo=audio.createDelay(),feedback=audio.createGain();
  echo.delayTime.value=.091;feedback.gain.value=.16;
  uiBus.connect(echo).connect(feedback).connect(bus);feedback.connect(echo);
  // Keep reel, UI and music out of the battle room. Both SFX paths share the slider.
  battleBus=audio.createBiquadFilter();
  battleBus.type='lowpass';battleBus.frequency.value=7000;battleBus.Q.value=.5;
  const comp=audio.createDynamicsCompressor();
  comp.threshold.value=-20;comp.ratio.value=2;comp.attack.value=.009;comp.release.value=.12;
  battleBus.connect(comp).connect(bus);
  // Sparse early reflections, no feedback or per-voice delay nodes.
  for(const [seconds,level] of [[.023,.05],[.061,.03]]){
   const delay=audio.createDelay(.1),wet=audio.createGain();
   delay.delayTime.value=seconds;wet.gain.value=level;
   battleBus.connect(delay).connect(wet).connect(comp);
  }
  noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  fetch('s/metal.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>metal=b).catch(()=>{});
  return uiBus;
 }
 function stop(){
  epoch++;recent.clear();
  for(const src of accents)src.stop();
  accents.clear();
  for(const v of active)v.stop();
  for(const a of media)a.pause();
  media.clear();last.clear();
 }
 // 진동은 게임 전체가 이 문 하나를 지난다: 세기는 절반 아래, 한 번에 두 번 떨림까지, 0.2초 안에 다시 울리지 않는다 (2026-12-30 대표 "진동이 과하고")
 if(typeof navigator.vibrate==='function'){
  const raw=navigator.vibrate.bind(navigator);let at=-1e4;
  try{navigator.vibrate=p=>{
   const a=[].concat(p||0);if(!a.some((v,i)=>!(i%2)&&v>0))return raw(0);
   const now=performance.now();if(now-at<200)return false;at=now;
   return raw(a.slice(0,3).map((v,i)=>i%2?Math.min(v,60):Math.max(8,Math.min(35,Math.round(v*.45)))));
  }}catch{}
 }
 // 전투: 평타와 보통 기술은 울리지 않는다. 보스, 치명타, 전설처럼 큰 순간만
 let buzzAt=0;
 function buzz(kind,grade,skill,heavy){
  try{
   if(document.hidden||document.getElementById('arrivalHaptic')?.checked===false)return;
   if(!navigator.vibrate)return;
   const now=performance.now(),major=/^(boss|death|legend|jackpot|critical|cutin)/.test(kind);
   const ms=major?70:heavy&&grade>=5?40:0;
   if(!ms)return;
   const gap=major?600:900;
   if(now-buzzAt<gap)return;buzzAt=now;navigator.vibrate(ms);
  }catch{}
 }
 function play(kind,grade=1,p={},skill='',heavy=false){
  buzz(kind,grade,skill,heavy);
  try{
   if(!audioAllowed()||!volume)return;
   armReels();if(!audio||audio.state==='closed')return;
   const t=audio.currentTime,major=kind!=='hit'&&kind!=='fall',strong=major||heavy||!!skill;
   const tag=major?kind:kind+(skill||p.accent||p.weapon);
   const gap=kind==='card-flip'?.09:major?.19:skill?.24:.076;
   if(t-(last.get(tag)??-1)<gap)return;
   if(active.size>=8&&/^(coin-|card-flip)/.test(kind))return;
   if(active.size>=(window.stdPower?.low?(major?3:2):major?8:strong?6:4)){
    if(!major){
     if(!strong)return;
     const quiet=Array.from(active).find(v=>v.strong===false);
     if(!quiet)return;
     quiet.stop();
    }else active.values().next().value.stop();
   }
   last.set(tag,t);
   if(kind==='hit')accent(['area','zone','burst','splash','chain','world'].includes(skill)?'area':'pop');
   if(kind==='boss')accent('boss');
   const overrideKey={legend:'cutinLegend',jackpot:'impactLegend',boss:'boss',cutin:'cutin'}[kind];
   const override=overrideKey&&window.stdAssets?.sfx?.[overrideKey];
   if(override){window.stdMusic?.duck(950,.29);ui(override,.78+Math.random()*.1,.97+Math.random()*.06);return}
   const battle=!major||kind==='boss'||kind==='death'||kind==='critical';
   const boss=kind==='boss'||kind==='death'||p.boss;
   const group=audio.createGain();
   const base=(.95+Math.random()*.10)*(1.06-grade*.021);
   const pitch=base*(boss?.63:battle?Math.SQRT1_2:1);
   group.gain.value=(.86+Math.random()*.22)*(major?1.12:strong?.79:.57);
   if(boss)group.gain.value*=1.28;
   const uiOutput=output();
   group.connect(battle?battleBus:uiOutput);
   const sources=new Set();
   const voice={strong,stop(){for(const s of sources)s.stop();group.disconnect();active.delete(voice)}};
   active.add(voice);
   function release(src){
    sources.delete(src);
    if(!sources.size){active.delete(voice);group.disconnect()}
   }
   const selected=samples(kind,grade,p,skill,heavy);
   const utility=!!cues[kind];
   function sample(name,i){
    const buffer=clips.get(name);
    if(!buffer){loadClip(name);return}
    const at=t+(i===0?0:kind==='boss'?.32:p.accent==='twin'&&i===1?.081:i*.025);
    const src=audio.createBufferSource(),env=audio.createGain();
    src.buffer=buffer;src.playbackRate.value=pitch;
    // Don't extend contact tails and crowd out the next wave at lower rates.
    const end=at+buffer.duration/(major?pitch:Math.max(1,pitch));
    const gain=cues[name][2]*(battle&&name==='holy-cast'?.22:1)*(i>0&&kind==='hit'?.73:1);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(gain,at+.004);
    env.gain.setValueAtTime(gain,end-Math.min(.24,(end-at)*.28));
    env.gain.linearRampToValueAtTime(0,end);
    src.connect(env).connect(group);sources.add(src);
    src.onended=()=>release(src);src.start(at);src.stop(end);
   }
   selected.forEach(sample);
   if(utility){
    if(!sources.size)voice.stop();
    else if(kind==='victory-fanfare')window.stdMusic?.duck(3100,.18);
    return;
   }
   // Retain the synthesis as an undertone and as the cold-cache fallback.
   const synthTrim=sources.size&&kind!=='fall'?(battle?.52:.36):1;
   function layer(type,f,end,d,v,delay=0,body=false){
    const at=t+delay,g=audio.createGain(),sample=type==='metal'&&metal;
    let src,node;
    if(sample||type==='noise'){
     src=audio.createBufferSource();src.buffer=sample||noise;src.playbackRate.value=pitch;
     node=audio.createBiquadFilter();node.type=sample?'lowpass':'bandpass';src.connect(node);
    }else{src=node=audio.createOscillator();src.type=type==='metal'?'triangle':type}
    const tuning=body?1:pitch;
    node.frequency.setValueAtTime(f*tuning,at);
    node.frequency.exponentialRampToValueAtTime(end*tuning,at+d*(body?.27:.76));
    g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v*synthTrim,at+.006);
    if(body)g.gain.exponentialRampToValueAtTime(v*synthTrim*.34,at+d*.35);
    g.gain.exponentialRampToValueAtTime(.0001,at+d);
    node.connect(g).connect(group);sources.add(src);
    src.onended=()=>release(src);
    src.start(at);src.stop(at+d+.01);
   }
   const boom=(hz,d,v,at)=>layer('sine',hz,42,d,v,at);
   const air=(...a)=>layer('noise',...a),ring=(...a)=>layer('triangle',...a);
   if(battle){
    // Body frequencies are already tuned in Hz, independent of sample transposition.
    if(p.crown){
     layer('sine',121,47,.32,.49,.018,true);
     air(1600,210,.19,.24,.058);
     air(3350,770,.08,.095,.146);
    }
    const combo=kind==='fall'&&p.combo>=5;
    layer('sine',boss?116:combo?142:176,boss?60:74,boss?.31:.18,boss?.62:combo?.54:.47,0,true);
   }else boom(grade<3?238:164,.82,.57,0);
   if(strong)window.stdMusic?.duck(major?950:240,major?.29:.72);
   if(major){
    const root=({boss:55,death:46,legend:110,rank:98,critical:74,cutin:87,jackpot:131})[kind]||82;
    air(2400,90,.78,.47);boom(112,.69,.35,.13);
    const dark=kind==='boss'||kind==='death';
    // 12/14 대표 '챠라라랑 경박': 올라가는 아르페지오 삭제 → 동시에 울리는 낮은 파워코드가 아래로 가라앉는 웅장한 울림
    (dark?[1,1.06,1.5]:[.5,1,1.5]).forEach(ratio=>
     layer('sawtooth',root*ratio,root*ratio*.72,1.2,.1,0));
    if(kind==='critical'){if(p.weapon==='breath')air(540,80,.43,.6);else layer('metal',2200,360,.25,.45,.008);boom(86,.24,.32,.018);return}
    if(battle){layer('metal',1850,560,.14,.24,.03);return}
    if(grade>=6)boom(98,.9,.3,.18);
    if(grade>=8){boom(174,.75,.32,.23);boom(66,1.1,.34,.3)}
    return;
   }
   if(kind==='fall'){
    const tier=p.combo>=20?3:p.combo>=10?2:p.combo>=5?1:0;
    air(920,115,.14+tier*.025,.39);
    boom(114-tier*12,.12+tier*.045,.26+tier*.07,.012);
    if(tier>=2)layer('sawtooth',107,48,.16,.08*tier,.023);
    return;
   }
   function strike(w,at=0){
    switch(w){
     case 'breath':boom(92,.55,.55,at);air(610,78,.49,.65,at);break;
     case 'claw':air(3700,180,.14,.64,at);air(2100,150,.16,.38,at+.043);break;
     case 'gust':air(1500,220,.44,.49,at);break;
     case 'fist':case 'charge':boom(105,.28,.5,at);break;
     case 'sword':case 'twin':
      air(5500,740,.15,.58,at);layer('metal',3200,940,.16,.25,at);
      if(w==='twin')strike('sword',at+.081);break;
     case 'spear':air(1200,5200,.085,.67,at);air(1800,280,.09,.38,at+.035);break;
     case 'blunt':boom(118,.48,.45,at);air(540,130,.31,.55,at);break;
     case 'bow':ring(420,93,.15,.17,at);air(3300,630,.14,.31,at+.028);break;
     case 'cannon':boom(205,.56,.39,at);air(1800,104,.54,.58,at);break;
     case 'magic':boom(150,.42,.3,at);air(900,180,.4,.3,at);break;
     case 'sand':air(700,220,.5,.34,at);boom(130,.4,.22,at);break;
     default:air(1250,420,.108,.32,at);
    }
   }
   strike(p.weapon);
   if(p.accent&&p.accent!==p.weapon)strike(p.accent,.024);
   function texture(e,at){
    switch(e){
     case 'fire':air(2900,190,.62,.38,at);boom(190,.34,.23,at);break;
     case 'water':air(1600,400,.33,.27,at);air(880,270,.14,.18,at+.058);break;
     case 'ice':air(4800,1700,.13,.42,at);layer('metal',2400,870,.115,.16,at+.038);break;
     case 'wind':air(620,4300,.29,.28,at);break;
     case 'earth':air(380,80,.41,.46,at);boom(97,.22,.23,at+.052);break;
     case 'holy':boom(196,.5,.26,at);air(1240,580,.22,.23,at+.04);break;
     case 'nature':air(2700,760,.19,.24,at);ring(360,161,.09,.11,at+.048);break;
     case 'bolt':for(let i=0;i<3;i++)air(5600,320,.083,.4,at+i*.051);break;
     default:ring(480,122,.45,.13,at);
    }
   }
   texture(p.element,.016);
   if(p.texture&&p.texture!==p.element)texture(p.texture,.055);
   const fx={zone:'ice',burn:'fire',chain:'bolt',mark:'magic',boss:'holy',pierce:'wind'}[skill];
   if(fx&&fx!==p.element)texture(fx,.087);
   if(skill==='area'||skill==='burst')strike(skill==='area'?'cannon':'blunt',.089);
   if(heavy)layer('metal',2600,670,.21,.14,.009);
   // Each stage adds a different response after the contact transient.
   if(grade===2)ring(380,190,.10,.064,.028);
   if(grade===4||grade===5)air(2100,710,.13,.13,.042);
   if(grade===5)boom(178,.17,.14,.069);
   if(grade>=6)air(1280,220,.21,.22,.105);
   if(grade>=7)boom(133,.29,.19,.077);
   if(grade>=8)layer('metal',1600,550,.12,.12,.147);
   if(grade>=9)air(900,110,.44,.18,.183);
  }catch{/* Audio device failure must not interrupt combat. */}
 }
 function contacts(hits){
  try{
   if(!audioAllowed()||!hits.length)return;
   const crit=hits.find(q=>q.critical);
   if(crit)play('critical',6,crit.dishId?profile({id:crit.dishId,grade:crit.grade}):{},'',true);
   const byUnit=new Map();
   for(const q of hits){
    if(!q.dishId)continue;
    const u=player.board[q.i],has=tag=>u?.uid===q.attacker&&u.effects?.some(e=>e.tag===tag);
    const skill=q.recipeCue||({chain:'chain',splash:'area',chill:'zone'})[q.cadence]||
     (has('화상')?'burn':dish(q.dishId).role==='방깎'||has('방깎')||has('약화')?'mark':has('강타')&&q.enemy.type==='boss'?'boss':'');
    const prior=byUnit.get(q.attacker);
    if(!prior||q.recipeCue||(!prior.skill&&skill))byUnit.set(q.attacker,{q,skill,boss:prior?.boss});
    if(q.enemy.type==='boss')byUnit.get(q.attacker).boss=true;
   }
   const priority=({q,skill,boss})=>(q.rangeKind?30:skill?18:q.cadence==='heavy'?10:0)+(boss?6:0)+(q.grade||0);
   for(const {q,skill,boss} of Array.from(byUnit.values()).sort((a,b)=>priority(b)-priority(a))){
    const p=profile({id:q.dishId,grade:q.grade});
    if(q.rangeKind&&q.grade>=6&&globalThis.sovereign?.has(+globalThis.art53?.resolve(q.dishId)?.slice(1)))p.crown=true;
    play('hit',q.grade,{...p,boss},skill,q.cadence==='heavy');
   }
  }catch{}
 }
 function ui(file,gain,rate=1){
  if(!audioAllowed()||!volume||media.size>=(window.stdPower?.low?1:4))return;
  const a=new Audio(file);a.baseGain=gain;media.add(a);a.volume=gain*volume;a.playbackRate=rate;
  a.onpause=a.onended=a.onerror=()=>media.delete(a);a.play().catch(()=>media.delete(a));return a;
 }
 window.combatAudio={accent,launch,play,contacts,profile,output,stop,ui,get count(){return active.size}};
 const row=document.querySelector('.stdVolRow')?.cloneNode(true);
 if(row){
  row.querySelector('span').textContent='효과음';
  const input=row.querySelector('input'),label=row.querySelector('b');
  input.setAttribute('aria-label','효과음 음량');input.value=Math.round(volume*100);label.textContent=input.value+'%';
  input.oninput=()=>{
   volume=input.value/100;label.textContent=input.value+'%';
   if(bus)bus.gain.value=volume;
   for(const a of media)a.volume=a.baseGain*volume;
   if(!volume)stop();
   try{localStorage.setItem(key,volume)}catch{}
  };
  document.querySelector('.stdVolRow').after(row);
 }
})();
