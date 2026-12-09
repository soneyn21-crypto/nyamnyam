/* T008 / TA08 — enemy motion R2. Visual only; no writes to monsters, G, RNG or saves.
   All ages use the battle clock (G.ct), never performance.now(). */
(function(root){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const lerp=(a,b,t)=>a+(b-a)*t;
const mm=typeof root.matchMedia==='function'?root.matchMedia('(prefers-reduced-motion: reduce)'):null;
const active=low=>!low&&!(mm&&mm.matches);
const runs=new WeakMap();
const state=run=>{let s=runs.get(run);if(!s){s={boss:new WeakMap(),dead:[],seen:new WeakSet()};runs.set(run,s)}return s};
const clock=run=>Number.isFinite(run&&run.ct)?run.ct:0;
const LAND=[[0,.90,1.04,.32,.40,0],[.16,.96,1.02,.13,.65,0],[.25,1,1,0,1,0],[.31,1.085,.90,0,1.12,1],[.40,.985,1.025,.024,.96,-.42],[.50,1.012,.988,0,1.02,.16],[.66,1,1,0,1,0]];
function keys(t,rows){for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];if(t<=b[0]){const k=smooth((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>lerp(v,b[j+1],k))}}return rows.at(-1).slice(1)}
// hit timer .15 is the existing successful damage event. Pull back along path only in drawing.
function knockback(m){return m.boss?0:5*smooth(clamp(m.hit/.15))}
function sample(m,age=Infinity){
 const size=clamp(m.sz,1,150),phase=(Number.isFinite(m.p)?m.p:0)/(m.boss?20:12)+(m.id||0)*.71;
 const q=Math.sin(phase),step=Math.abs(q),hit=clamp(m.hit/.15);
 const amp=m.boss?.016:m.fly?.010:.027,walk=m.stun>0?0:1;
 let sx=1-amp*q*walk*.6,sy=1+amp*q*walk,dy=-(m.fly?0:Math.min(2.5,size*.055)*step*walk),dx=0,shadow=0,shadowScale=1;
 if(m.boss&&age>=0&&age<.66){
  const [a,b,lift,sh,shake]=keys(age,LAND);
  sx=a;sy=b;dy=-Math.min(27,size*.36)*lift/.32;dx=shake*Math.min(3,size*.045);shadow=.24*sh;shadowScale=.72+.28*clamp(sh);
 }else if(hit>0){const k=smooth(hit);sx+=.045*k;sy-=.055*k;}
 return {sx,sy,dx,dy,shadow,shadowScale,flash:.44*hit*hit,back:knockback(m)};
}
function markBoss(run,m,low=false){if(run&&m&&active(low))state(run).boss.set(m,clock(run))}
function live(run,m,low=false){if(!run||!m||!active(low))return null;const s=state(run),start=s.boss.get(m);return sample(m,start==null?Infinity:Math.max(0,clock(run)-start))}
// descriptor uses the existing atlas row/frame, flight and funnel geometry.
function descriptor(m,x,y,sg,atlas,hitKey){
 const fsk=m.fs>0?m.fs*m.fs:0,sz=m.sz*1.45*(1-.75*fsk),hj=m.hj>0?Math.sin(m.hj/.4*Math.PI)*16:0;
 const hit=(m.hit>0&&!m.boss)||m.stun>0;
 return {x,y,sg,atlas:!!atlas,key:atlas?'ms_'+m.img:(hit&&hitKey?'m_'+m.img+'_h':'m_'+m.img),col:hit?2:Math.floor(m.t*4)%2,row:sg===1?1:sg===3?2:0,size:atlas?sz:m.sz*1.15,hj};
}
function rect(d,im){
 if(!im||!(im.width>0)||!(im.height>0))return null;
 const w=d.atlas?d.size:im.width*d.size/Math.max(im.width,im.height),h=d.atlas?d.size:im.height*d.size/Math.max(im.width,im.height);
 return {w,h,ground:d.y-d.hj+(d.atlas?d.size*.42:h/2)};
}
function paint(ctx,d,im,r){if(d.atlas){const w=im.width/3,h=im.height/3;ctx.drawImage(im,d.col*w,d.row*h,w,h,-r.w/2,-r.h,r.w,r.h)}else ctx.drawImage(im,-r.w/2,-r.h,r.w,r.h)}
function drawBody(ctx,d,pose,image){
 if(!pose)return false;const im=image(d.key),r=rect(d,im);if(!r)return false;
 ctx.save();try{
  if(pose.shadow>0){ctx.save();ctx.globalAlpha*=pose.shadow;ctx.fillStyle='#423026';ctx.beginPath();ctx.ellipse(d.x,r.ground,r.w*.35*pose.shadowScale,r.w*.10*pose.shadowScale,0,0,Math.PI*2);ctx.fill();ctx.restore()}
  ctx.translate(d.x+pose.dx,r.ground+pose.dy);ctx.scale((d.sg===2?-1:1)*pose.sx,pose.sy);
  paint(ctx,d,im,r);
  if(pose.flash>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=pose.flash;paint(ctx,d,im,r)}
 }finally{ctx.restore()}return true;
}
// Capture a visual-only corpse immediately in kill(), including DOT kills. HP/rewards/removal stay original.
function recordDeath(run,m,d,alpha=1,low=false){
 if(!run||!m||!d||!active(low))return false;
 const s=state(run);if(s.seen.has(m))return false;s.seen.add(m);
 s.dead.push({d:{...d},at:clock(run),alpha:clamp(alpha),duration:m.boss?.42:.26,boss:!!m.boss});if(s.dead.length>48)s.dead.shift();return true;
}
function death(age,duration=.26){
 const t=clamp(age/duration);const crush=smooth(t/.56),fade=smooth((t-.36)/.64);
 return {sx:1+.19*crush-.17*fade,sy:1-.82*crush,dx:0,dy:0,shadow:0,shadowScale:1,flash:0,alpha:1-fade,done:t>=1};
}
function drawDeaths(ctx,run,image,begin,end,low=false){
 if(!run)return;const s=runs.get(run);if(!s)return;if(!active(low)){s.dead.length=0;return}
 const now=clock(run);s.dead=s.dead.filter(o=>now>=o.at&&now-o.at<o.duration);
 for(const o of s.dead){const p=death(now-o.at,o.duration),d=o.d;const token=begin?begin(d.x,d.y):false;ctx.save();try{ctx.globalAlpha*=o.alpha*p.alpha;drawBody(ctx,d,p,image)}finally{ctx.restore();if(end)end(token)}}
}
const api=Object.freeze({active,sample,knockback,markBoss,live,descriptor,drawBody,recordDeath,death,drawDeaths,LAND});
if(typeof module==='object'&&module.exports)module.exports=api;else root.NyamEnemyMotionR2=api;
})(typeof globalThis!=='undefined'?globalThis:this);
