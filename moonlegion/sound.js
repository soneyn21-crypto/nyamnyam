// A single Web Audio graph for music, weapon transients and quieter unit cues.
// Encoded files are also embedded by pack.py. Decode each only once.
const scoreFiles=['forest.mp3','battle-theme.mp3','strikes.wav']
let audioCtx,muted=false,mixer,noise,soundError=false
try{muted=localStorage.getItem('ml-mute')==='on'}catch{}
function mixGain(root,level){
 const g=audioCtx.createGain();g.gain.value=level;g.connect(root);return g
}
function fadeTo(bus,value,seconds){
 const g=bus.gain,t=audioCtx.currentTime
 g.cancelScheduledValues(t);g.setTargetAtTime(value,t,seconds)
}
function bootAudio(){
 const a=audioCtx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
 const master=a.createDynamicsCompressor()
 master.threshold.value=-10;master.knee.value=9;master.ratio.value=9
 master.attack.value=.003;master.release.value=.16;master.connect(a.destination)
 const output=mixGain(master,.91)
 const music=mixGain(output,1)
 mixer={master,output,music,fx:mixGain(output,.92),units:mixGain(output,.52),
  tracks:[mixGain(music,.78),mixGain(music,0)],playing:[],last:{},voices:[],next:0,intense:false,errors:[]}
 noise=a.createBuffer(1,Math.ceil(a.sampleRate*.5),a.sampleRate)
 const data=noise.getChannelData(0),random=rng(52381)
 for(let i=0;i<data.length;i++)data[i]=random()*2-1
 mixer.ready=Promise.all(scoreFiles.map(async(file,i)=>{
  try{
   const res=await fetch(file)
   if(!res.ok)throw Error('audio '+i)
   const buffer=await a.decodeAudioData(await res.arrayBuffer())
   if(i===2){mixer.bank=buffer;return}
   const source=a.createBufferSource()
   source.buffer=buffer;source.loop=true;source.connect(mixer.tracks[i])
   source.start();mixer.playing[i]=source
   balanceMusic(true)
  }catch{
   mixer.errors.push(i);soundError=true
   if(G&&!recovery)msg('일부 소리를 불러오지 못했어요  ·  새로고침으로 재시도',trim,4)
  }
 }))
}
function audioStart(){
 if(muted||document.hidden)return
 try{
  if(!mixer)bootAudio()
  if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{soundError=true})
  if(mixer.off){mixer.off=false;fadeTo(mixer.output,.91,.018)}
 }catch{
  if(!soundError&&G&&!recovery)msg('음향을 시작할 수 없어요  ·  브라우저 권한 확인',trim,4)
  soundError=true
 }
}
function silence(){
 if(!mixer)return
 mixer.off=true;fadeTo(mixer.output,0,.008)
 if(document.hidden)audioCtx.suspend().catch(()=>{})
}
function toggleSound(){
 muted=!muted
 try{localStorage.setItem('ml-mute',muted?'on':'off')}catch{}
 if(muted)silence()
 else{audioStart();sound('up')}
}
function balanceMusic(force=false){
 if(!mixer||muted||!G||!H||recovery)return
 const t=audioCtx.currentTime
 if(!force&&t<mixer.next)return
 mixer.next=t+.2
 if(combat>0||G.camps.some((f,i)=>f.awake&&!f.won&&dist(H,camps[i])<600)||rareEnemy())mixer.hotUntil=t+3.5
 const intense=!!mixer.playing[1]&&(mixer.hotUntil>t||!mixer.playing[0])
 const paused=mode!=='play'&&mode!=='victory'&&mode!=='pass'
 if(!force&&intense===mixer.intense&&paused===mixer.paused)return
 mixer.intense=intense;mixer.paused=paused
 fadeTo(mixer.tracks[0],intense?0:paused?.36:.78,.30)
 fadeTo(mixer.tracks[1],intense?(paused?.25:.50):0,.26)
}
// Never let a hundred simultaneous contacts start a hundred sample players.
function clip(index,volume,pitch=1,delay=0,background=false){
 if(!mixer?.bank||muted||mixer.off)return
 const a=audioCtx,t=a.currentTime+delay
 mixer.voices=mixer.voices.filter(v=>v.until>a.currentTime)
 if(mixer.voices.length>=10||mixer.voices.filter(v=>v.index===index).length>=3)return
 const src=a.createBufferSource(),duration=index===6?2:.45
 src.buffer=mixer.bank;src.playbackRate.value=pitch
 const g=mixGain(background?mixer.units:mixer.fx,volume)
 src.connect(g);src.start(t,index*.45,duration)
 src.onended=()=>{src.disconnect();g.disconnect()}
 mixer.voices.push({until:t+duration/pitch,index})
}
function contour(f,to,d,v,w='sine',delay=0,bus=mixer.fx){
 const a=audioCtx,t=a.currentTime+delay,g=mixGain(bus,0)
 const src=w==='noise'?a.createBufferSource():a.createOscillator()
 let freq
 if(w==='noise'){
  const b=a.createBiquadFilter();b.type='bandpass';b.Q.value=.82
  src.buffer=noise;src.connect(b);b.connect(g);freq=b.frequency
 }else{src.type=w;freq=src.frequency;src.connect(g)}
 freq.setValueAtTime(f,t);freq.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 src.start(t);src.stop(t+d+.005);src.onended=()=>g.disconnect()
}
const tones={up:[770,1540,.16,.094],pain:[250,62,.22,.18,'triangle'],loss:[730,121,.36,.095,'triangle'],
 level:[420,1520,.28,.14],win:[320,1490,.52,.16,'triangle'],war:[170,52,.56,.21,'triangle'],
 heal:[488,980,.45,.12],magic:[320,1450,.35,.16,'triangle'],warn:[216,440,.26,.13,'triangle']}
function sound(id){
 if(!mixer||muted||mixer.off)return
 const t=audioCtx.currentTime,wait=id==='loss'?.56:id==='unit'?.19:id==='up'?.22:id==='warn'?.25:.07
 if(t-(mixer.last[id]??-5)<wait)return
 mixer.last[id]=t
 switch(id){
  case 'swing':contour(5100,H.combo===2?190:430,.17,H.combo===2?.55:.33,'noise');break
  case 'dash':contour(470,5100,.19,.41,'noise');contour(200,60,.23,.19);break
  case 'hit':clip(1,.35,1.18);contour(220,52,.16,.16);break
  case 'guard':clip(0,.8,1.05);contour(1570,1400,.24,.12);break
  case 'unit':mixer.hotUntil=t+3.5;clip(5,.27,.92+fxRoll()*.18,0,true);break
  case 'rise':clip(4,.44,1.5);contour(370,1120,.30,.16);break
  default:if(tones[id]){const [f,to,d,v,w]=tones[id];contour(f,to,d,v,w,0,mixer.units)}
 }
}
function thump(s){
 if(!mixer||muted||mixer.off)return
 const t=audioCtx.currentTime,crush=s>=1.08,heavy=s>=.9
 mixer.hotUntil=t+4
 const key=crush?'break':'thud'
 if(t-(mixer.last[key]??-1)<.075)return
 mixer.last[key]=t
 clip(heavy?3:H.combo===1?5:1,.88,heavy?.78:1.04+fxRoll()*.1)
 clip(heavy?2:4,heavy?.54:.28,heavy?.74:1.22,.009)
 contour(235,heavy?46:78,heavy?.32:.19,.41,'triangle')
 contour(1480,138,.13,.57,'noise')
 if(heavy){
  clip(6,crush?.84:.36,crush?.86:1.24,.01)
  contour(126,43,.42,.35,'sine',.036)
  const g=mixer.music.gain
  g.cancelScheduledValues(t);g.setValueAtTime(.48,t);g.setTargetAtTime(1,t+.045,.11)
 }
}
// Touch release, rather than touch start, is the user activation on some mobile browsers.
for(const type of ['pointerup','touchend','click'])addEventListener(type,audioStart,{passive:true})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mixer)audioStart()})
