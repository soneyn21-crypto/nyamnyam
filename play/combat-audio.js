// One voice per attacker and frame. All layers share the voice envelope.
(()=>{
 'use strict';
 const key='nyamnyam.play.sfx.volume.v1';
 let volume=1,bus,noise,metal;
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
  return {el,wp,weapon:families[wp]||'food',accent,element,texture};
 }
 function output(){
  if(bus)return bus;
  bus=audio.createGain();bus.gain.value=volume;
  const limit=audio.createDynamicsCompressor();
  limit.threshold.value=-15;limit.ratio.value=6;limit.attack.value=.003;
  bus.connect(limit).connect(audio.destination);
  const echo=audio.createDelay(),wet=audio.createGain();
  echo.delayTime.value=.091;wet.gain.value=.16;
  bus.connect(echo).connect(wet).connect(limit);wet.connect(echo);
  noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  fetch('s/metal.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>metal=b).catch(()=>{});
  return bus;
 }
 function stop(){
  for(const v of active)v.stop();
  for(const a of media)a.pause();
  media.clear();last.clear();
 }
 function play(kind,grade=1,p={},skill='',heavy=false){
  try{
   if(!audioAllowed()||!volume)return;
   armReels();if(!audio||audio.state==='closed')return;
   const t=audio.currentTime,major=kind!=='hit'&&kind!=='fall',strong=major||heavy||!!skill;
   const tag=major?kind:kind+(skill||p.accent||p.weapon);
   if(t-(last.get(tag)??-1)<(major?.19:skill?.24:.076))return;
   if(active.size>=(major?8:strong?6:4)){
    if(!major)return;
    active.values().next().value.stop();
   }
   last.set(tag,t);
   const overrideKey={legend:'cutinLegend',critical:'impact',jackpot:'impactLegend',boss:'boss',cutin:'cutin'}[kind];
   const override=overrideKey&&window.stdAssets?.sfx?.[overrideKey];
   if(override){window.stdMusic?.duck(950,.29);ui(override,.78+Math.random()*.1,.97+Math.random()*.06);return}
   const group=audio.createGain(),pitch=(.95+Math.random()*.10)*(1.06-grade*.021);
   group.gain.value=(.86+Math.random()*.22)*(major?1.12:strong?.79:.57);
   group.connect(output());
   const sources=new Set();
   const voice={stop(){for(const s of sources)s.stop();group.disconnect();active.delete(voice)}};
   active.add(voice);
   function layer(type,f,end,d,v,delay=0){
    const at=t+delay,g=audio.createGain(),sample=type==='metal'&&metal;
    let src,node;
    if(sample||type==='noise'){
     src=audio.createBufferSource();src.buffer=sample||noise;src.playbackRate.value=pitch;
     node=audio.createBiquadFilter();node.type=sample?'lowpass':'bandpass';src.connect(node);
    }else{src=node=audio.createOscillator();src.type=type==='metal'?'triangle':type}
    node.frequency.setValueAtTime(f*pitch,at);
    node.frequency.exponentialRampToValueAtTime(end*pitch,at+d*.76);
    g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.006);
    g.gain.exponentialRampToValueAtTime(.0001,at+d);
    node.connect(g).connect(group);sources.add(src);
    src.onended=()=>{sources.delete(src);if(!sources.size){active.delete(voice);group.disconnect()}};
    src.start(at);src.stop(at+d+.01);
   }
   const boom=(hz,d,v,at)=>layer('sine',hz,42,d,v,at);
   const air=(...a)=>layer('noise',...a),ring=(...a)=>layer('triangle',...a);
   boom(grade<3?238:164,major?.82:strong?.42:.19,major?.57:.33,0);
   if(strong)window.stdMusic?.duck(major?950:240,major?.29:.72);
   if(major){
    const root=({boss:55,death:46,legend:110,rank:98,critical:74,cutin:87,jackpot:131})[kind]||82;
    air(2400,90,.78,.47);boom(112,.69,.35,.13);
    const dark=kind==='boss'||kind==='death';
    (dark?[1,1.06,1.5]:[1,1.5,2,2.5]).forEach((ratio,i)=>
     layer(dark?'sawtooth':'triangle',root*ratio,root*ratio*(dark?.52:1),1.17,.13,i*.056));
    if(grade>=6)ring(880,660,.88,.08,.24);
    if(grade>=8){boom(174,.75,.32,.23);ring(1320,990,.91,.07,.32)}
    return;
   }
   if(kind==='fall'){air(870,140,.23,.46);return}
   function strike(w,at=0){
    switch(w){
     case 'sword':case 'twin':
      air(6100,940,.15,.37,at);layer('metal',4200,1700,.31,.22,at);
      ring(1321,1280,.29,.095,at);
      if(w==='twin')strike('sword',at+.081);break;
     case 'spear':air(900,6800,.16,.52,at);ring(720,140,.11,.14,at+.035);break;
     case 'blunt':boom(118,.48,.45,at);air(540,130,.31,.55,at);break;
     case 'bow':ring(420,93,.15,.17,at);air(3300,630,.18,.18,at+.028);break;
     case 'cannon':boom(205,.56,.39,at);air(1800,104,.54,.58,at);break;
     case 'magic':ring(282,910,.32,.11,at);ring(425,1365,.34,.08,at);break;
     case 'sand':for(let i=0;i<4;i++)air(490+i*390,320,.47,.23,at+i*.061);break;
     default:air(1250,420,.108,.32,at);
    }
   }
   strike(p.weapon);
   if(p.accent&&p.accent!==p.weapon)strike(p.accent,.024);
   function texture(e,at){
    switch(e){
     case 'fire':air(2900,190,.62,.38,at);boom(190,.34,.23,at);break;
     case 'water':air(1600,400,.33,.27,at);ring(240,850,.14,.08,at+.058);break;
     case 'ice':[1820,2677,3700].forEach((f,i)=>ring(f,f*.78,.29,.074,at+i*.038));air(7800,3200,.13,.29,at);break;
     case 'wind':air(620,4300,.29,.28,at);break;
     case 'earth':air(380,80,.41,.46,at);boom(97,.22,.23,at+.052);break;
     case 'holy':ring(658,658,.55,.08,at);ring(987,987,.48,.062,at+.04);break;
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
   if(grade>=6)ring(330+grade*27,220,.41,.072,.105);
   if(grade>=7)boom(133,.29,.19,.077);
   if(grade>=8)ring(742,556,.36,.056,.147);
   if(grade>=9)air(900,110,.44,.18,.183);
  }catch{/* Audio device failure must not interrupt combat. */}
 }
 function contacts(hits){
  try{
   if(!audioAllowed()||!hits.length)return;
   const byUnit=new Map();
   for(const q of hits){
    if(!q.dishId)continue;
    const u=player.board[q.i],has=tag=>u?.uid===q.attacker&&u.effects?.some(e=>e.tag===tag);
    const skill=q.recipeCue||({chain:'chain',splash:'area',chill:'zone'})[q.cadence]||
     (has('화상')?'burn':dish(q.dishId).role==='방깎'||has('방깎')||has('약화')?'mark':has('강타')&&q.enemy.type==='boss'?'boss':'');
    const prior=byUnit.get(q.attacker);
    if(!prior||q.recipeCue||(!prior.skill&&skill))byUnit.set(q.attacker,{q,skill});
   }
   for(const {q,skill} of byUnit.values())play('hit',q.grade,profile({id:q.dishId,grade:q.grade}),skill,q.cadence==='heavy');
  }catch{}
 }
 function ui(file,gain,rate=1){
  if(!audioAllowed()||!volume||media.size>=4)return;
  const a=new Audio(file);a.baseGain=gain;media.add(a);a.volume=gain*volume;a.playbackRate=rate;
  a.onended=a.onerror=()=>media.delete(a);a.play().catch(()=>media.delete(a));
 }
 window.combatAudio={play,contacts,profile,output,stop,ui,get count(){return active.size}};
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
