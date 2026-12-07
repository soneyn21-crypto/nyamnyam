// P-01 bounded audio allocation experiment; does not change game source.
// node check_audio_burst.cjs <exp/v104 source directory>
'use strict';
function audit(game){
 const i=game.indexOf('function tone('),j=game.indexOf('// ----------',game.indexOf('const SFX={'));
 if(i<0||j<0)throw Error('Audio source boundary changed');
 const before=game.slice(i,j);
 const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Audio marker changed: '+a);return s.replace(a,b)};
 let after=once(before,'if(gap&&SND_T[n]&&now-SND_T[n]<gap)','if(gap&&SND_T[n]!=null&&now>=SND_T[n]&&now-SND_T[n]<gap)');
 after=once(after,'const SFX={',"let fallbackShotAC=null,fallbackShotT=-Infinity;function fallbackShot(){if(!AC||M.mute)return;if(AC!==fallbackShotAC){fallbackShotAC=AC;fallbackShotT=-Infinity}const t=AC.currentTime;if(t>=fallbackShotT&&t-fallbackShotT<.07)return;fallbackShotT=t;tone(900,.04,'square',.015,600)}\nconst SFX={");
 after=once(after,"||tone(900,.04,'square',.015,600)","||fallbackShot()");
 const make=src=>new Function('events','start','loaded','mute',[
 "let vr=0;const VR=()=>{vr++;return .3},M={mute,vs:.8,vcat:{hit:.7},sndNew:true,sndOk:['hit_critical','boss_arrival']},window={},performance={now:()=>AC.currentTime*1000};",
 "const out=[];let gains=0,osc=0,buff=0;const AC={currentTime:start,destination:{},createGain(){gains++;return{gain:{setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){}},connect(){return this}}},createOscillator(){osc++;return{frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return this},start(){out.push({kind:'tone',time:AC.currentTime,type:this.type})},stop(){}}},createBufferSource(){buff++;return{playbackRate:{},connect(node){return node},start(){out.push({kind:this.buffer.id,time:AC.currentTime,rate:this.playbackRate.value})}}}};",
 src,
 "for(const n of loaded)SND[n]={id:n};for(const e of events){AC.currentTime=start+e.t;if(e.load)SND[e.load]={id:e.load};else SFX[e.name](e.arg)}return {vr,osc,buff,gains,out};"
 ].join('\n'));
 const a=make(before),b=make(after),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y),cases=[];
 const burst=(t=0)=>Array.from({length:24},()=>({t,name:'shot'}));
 for(const start of [0,1,12.5])for(const loaded of [[],['seed_shot']])for(const mute of [false,true]){
  const events=[...burst(),...burst(.02),...burst(.08),{t:.09,name:'crit'},{t:.09,name:'boss'},{t:.09,name:'win'}];
  const l=loaded.concat(['critical','boss_warning','level_up']),x=a(events,start,l,mute),y=b(events,start,l,mute);
  const important=v=>v.out.filter(e=>['critical','boss_warning','level_up'].includes(e.kind));
  const pass=x.vr===y.vr&&same(important(x),important(y))&&same(x.out[0],y.out[0])&&y.buff+y.osc===(mute?0:5)&&y.gains===y.buff+y.osc;
  cases.push({start,loaded:!!loaded.length,mute,before:x.buff+x.osc,after:y.buff+y.osc,pass});
 }
 const e=[...burst(),{t:.01,load:'seed_shot'},...burst(.02),{t:.1,name:'shot'}],x=a(e,1,[],false),y=b(e,1,[],false);
 const transition={before:x.buff+x.osc,after:y.buff+y.osc,pass:x.vr===y.vr&&same(x.out.filter(v=>v.kind==='seed_shot'),y.out.filter(v=>v.kind==='seed_shot'))&&y.osc===1&&y.buff===2};
 if(cases.some(c=>!c.pass)||!transition.pass)throw Error('Audio experiment regression');
 return {cases,transition,scope:'Mock AudioContext; source allocations only, not real playback or performance. Candidate is an isolated experiment.'};
}
if(typeof module!=='undefined'){module.exports=audit;if(require.main===module){try{const fs=require('node:fs'),p=require('node:path');console.log(JSON.stringify(audit(fs.readFileSync(p.join(process.argv[2]||'.','game.js'),'utf8')),null,2));}catch(e){console.error(e.message);process.exitCode=1}}}
