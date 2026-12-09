const Stage16=(()=>{
 const pair=['back','front'].map(k=>{return BattleArt.slot(k)});
 const trails=new WeakMap(),storms=[],counts={wrap:0,storm:0,trail:0};
 function wrap(c,front,x,y,z,time){
  if(state!=="play"||!pair[front].naturalWidth)BattleArt.touch("u45");const im=pair[front];if(!im.naturalWidth)return;
  const f=Math.floor(time*26)%24,d=z*1.24;
  c.drawImage(im,f%6*192,(f/6|0)*192,192,192,x-d/2,y-d*.46,d,d);counts.wrap++
 }
 function storm(x,y,all){
  BattleArt.touch("cookie");if(storms.length>=3)storms.shift();
  storms.push({x:Math.max(80,Math.min(320,x+(x<200?57:-57))),y:Math.max(192,Math.min(390,y+17)),origin:[x,y+17],start:performance.now(),frozen:all.map(o=>ppos(o.p))});counts.storm++
 }
 function paint(c){
  for(let i=storms.length-1;i>=0;i--){let f=storms[i];f.t=(performance.now()-f.start)/1000;if(f.t>=1.12)storms.splice(i,1);else FoodFX.glacier(c,f)}
 }
 function trail(c,s){
  if(M.lowfx||!s.img||!IM[s.img]?.naturalWidth)return;
  const im=IM[s.img],now=performance.now();let a=trails.get(s);
  if(!a){a=[];trails.set(s,a)}
  if(!a.length||now-a[a.length-1][2]>=19){a.push([s.x,s.y,now]);if(a.length>4)a.shift()}
  if(a.length<2)return;
  c.save();
  for(let i=0;i<a.length-1;i++){
   let [x,y,at]=a[i],u=(now-at)/92;if(u>=1||Math.hypot(x-s.x,y-s.y)<5)continue;
   const d=s.sz*(.53-.33*u),k=d/Math.max(im.width,im.height);
   c.globalAlpha=.32*(1-u);c.drawImage(im,x-im.width*k/2,y-im.height*k/2,im.width*k,im.height*k);counts.trail++
  }c.restore()
 }
 return {wrap,storm,paint,trail,counts}
})();globalThis.Stage16=Stage16;

const HomeFX=(()=>{
 const images={},active=[],count={breath:0,surf:0,fault:0};
 for(const k of Object.keys(count)){images[k]=BattleArt.slot(k)}
 function sprite(c,k,f,x,y,w,h){
  const i=images[k];if(!i.naturalWidth)return false;
  let a=i.naturalWidth/6,b=i.naturalHeight/4;
  c.drawImage(i,f%6*a,Math.floor(f/6)*b,a,b,x,y,w,h);return true
 }
 function breath(c,L,h,t){let ok=sprite(c,'breath',Math.floor(t*38)%24,-1,-h,L+4,2*h);if(ok)count.breath++;return ok}
 function hit(k,x,y){if(active.length>=8)active.shift();active.push({k,x,y,start:performance.now()});count[k]++}
 function draw(c){
  const now=performance.now();
  for(let j=active.length-1;j>=0;j--){let e=active[j],f=Math.floor((now-e.start)/32);
   if(f>=24){active.splice(j,1);continue}
   if(M.lowfx)f&=~1;
   const d=e.k==='surf'?121:151;
   const [ax,ay]=auditFit(e.x,e.y,d,0,1,1,.5,166/256);
   const ab=globalThis.NyamAdaptiveCombat?.beginBillboard?.(ax,ay);
   try{sprite(c,e.k,f,ax-d/2,ay-d*166/256,d,d)}finally{globalThis.NyamAdaptiveCombat?.endBillboard?.(ab)}
  }
 }
 return {breath,hit,draw,count}
})();
globalThis.HomeFX=HomeFX;

(()=>{
 const get=k=>BattleArt.slot(k);

 const lava=get('basalt'),cream=get('spiral'),jet=get('jet');
 function rock(q,x,y,a,size,t){
 if(!lava.naturalWidth)return false;
 q.save();q.translate(x,y);q.rotate(a);q.scale(size,size);
 if(jet.naturalWidth){q.save();q.scale(-1,1);q.drawImage(jet,-.23,-.43,1.8+.18*Math.sin(33*t),.86);q.restore()}
 q.rotate(t*4);q.drawImage(lava,-.69,-.69,1.38,1.38);q.restore();return true}
 const spin=get('wild'),crumb=get('crumb'),ember=get('ember');
 function vortex(c,x,y,t){
 const v=t/1.12,k=Math.floor(t*42)%24,g=1-Math.pow(1-Math.min(1,t/.19),3);
 c.save();c.translate(x,y);c.globalAlpha*=Math.max(0,Math.min(1,t*36,(1-v)*5));
 for(let side of [-1,1]){
 if(side===1)c.drawImage(spin,k%6*224,Math.floor(k/6)*224,224,224,-82*g,-153*g,164*g,157*g);
 for(let j=0;j<(M.lowfx?7:17);j++){
 let u=(t*.87+j*.618)%1,a=t*12.56+j*2.4,d=Math.sin(a),r=(3+82*u**1.26)*g;
 if(d*side<0)continue;
 c.save();c.globalAlpha*=Math.min(1,(1-u)*7);c.translate(r*Math.cos(a),-132*u*g+d*r*.22);c.rotate(a*1.6);let h=(4+u*12)*(1+.3*d);c.drawImage(crumb,-h/2,-h/2,h,h);c.restore()
 }}c.restore()}
 function glacier(c,f){
 const {x,y,t}=f,o=f.origin,v=Math.min(1,t/.48);
 c.save();c.lineCap='round';c.globalAlpha=(1-v);
 const p=new Path2D();p.moveTo(...o);p.lineTo(x,y);p.moveTo(o[0]+14+40*v,o[1]);p.ellipse(...o,14+40*v,6+16*v,0,0,7);
 for(const [col,w] of [['#543232',5],['#fff1cc',2]]){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
 for(const [X,Y] of f.frozen){
 let a=Math.atan2(Y-y,X-x);
 c.save();c.translate(X,Y);c.rotate(a);
 c.drawImage(crumb,-9-24*v,-7,14,14);
 c.drawImage(crumb,4+15*v,-4,9,9);c.restore()
 }
 c.restore();vortex(c,x,y,t)
 if(t>.62)return;
 c.save();c.globalAlpha=Math.min(1,(.62-t)*4);
 const seen=new Set();
 for(const [X,Y] of f.frozen){
 let a=Math.atan2(Y-y+90,X-x),k=Math.round(a*1.8);if(seen.has(k))continue;seen.add(k);
 for(let j=0;j<(M.lowfx?2:5);j++){
 let u=(t-.09-j*.026)/.36;if(u<0||u>1)continue;
 let r=53*(1-u),b=a-1.2+u*2.1,h=4+10*Math.sin(Math.PI*u);
 c.save();c.translate(x+(X-x)*u+r*Math.cos(b),(y-106)*(1-u)+Y*u+r*Math.sin(b)*.35);c.rotate(b+t*12);c.drawImage(crumb,-h/2,-h/2,h,h);c.restore()
 }}c.restore()}
 function fire(c,L,h,t){
 const A=c.globalAlpha;
 c.save();
 for(let side of [-1,1]){
 if(side===1){
 c.drawImage(ember,-3,-h,L+12,2*h);
 c.drawImage(jet,-2,-h*.46,L+7,h*.92);
 c.save();c.globalCompositeOperation='lighter';c.drawImage(jet,0,-h*.24,L,h*.48);c.restore()}
 for(let j=0;j<(M.lowfx?10:22);j++){
 let u=(t*1.65+j*.61803)%1,a=u*10-t*25+j%3*2.094,d=Math.sin(a),r=h*(.11+.65*u)*(1+.16*Math.sin(j*7));
 if(d*side<0)continue;
 c.save();c.translate(u*L,d*r);c.rotate(Math.atan2(10*r*Math.cos(a),L));let w=6+15*u+j%5;
 c.globalAlpha=A*Math.min(1,u*9,(1-u)*8);
 c.drawImage(ember,-w,-4,w*1.6,8);c.drawImage(jet,-w*.55,-1.3,w,2.6);c.restore()
 }}c.restore()}
 
  const bursts=[],stats={lava:0,quake:0,meteor:0};
 function burst(kind,x,y){
 const now=performance.now(),cap=M.lowfx?5:12;
 if(bursts.some(b=>b.kind===kind&&now-b.at<85&&Math.hypot(x-b.x,y-b.y)<36))return;
 if(bursts.length>=cap)bursts.shift();
 bursts.push({kind,x,y,at:now});stats[kind]=(stats[kind]||0)+1
 }
 const valid=new Set(["u01", "u02", "u03", "u04", "u05", "u06", "u07", "u08", "u09", "u10", "u11", "u12", "u13", "u14", "u15", "u16", "u18", "u19", "u20", "u21", "u22", "u23", "u24", "u25", "u26", "u27", "u28", "u29", "u30", "u32", "u33", "u35", "u37", "u39", "u51", "u54", "u55", "u56", "u57", "u58", "u59", "u60", "u61", "u62", "u63", "u64", "u65", "u53", "u52", "u40", "u41", "u42", "u43", "u44", "u45", "u46", "u47", "u48", "u49", "u50"]),cache=new Map(),hits=[];
 function contact(k,x,y){
 if(!valid.has(k)||k==='u23')return;
 const now=performance.now();
 if(hits.some(h=>now-h.t<100&&Math.hypot(h.x-x,h.y-y)<28))return;
 let im=cache.get(k);
 if(!im){im=get('hits/'+k);if(cache.size>=8)cache.delete(cache.keys().next().value)}
 cache.delete(k);cache.set(k,im);
 if(hits.length>=(M.lowfx?4:10))hits.shift();
 hits.push({im,x,y,t:now})
 }
 function contacts(c,now){
 for(let i=hits.length-1;i>=0;i--){
 let h=hits[i],f=Math.floor((now-h.t)/23);
 if(f>=12){hits.splice(i,1);continue}
 if(h.im.naturalWidth)c.drawImage(h.im,f%4*96,(f>>2)*96,96,96,h.x-24,h.y-24,48,48)
 }}
  const sheets={rift:get("rift14"),eruption:get("eruption14")};
 function explosions(c){contacts(c,performance.now());
 const now=performance.now();
 for(let i=bursts.length-1;i>=0;i--){
 const b=bursts[i],ice=b.kind==='quake',special=['solar','imperial','thunder','void'].includes(b.kind),key=special?b.kind:ice?'rift':'eruption';
 const im=sheets[key]||(sheets[key]=get(key+'14'));
 if(special&&!im.naturalWidth&&now-b.at<1500)continue;if(special&&b.first==null)b.first=now;const age=now-(b.first??b.at)-(b.kind==='meteor'?245:0);
 if(age<0)continue;
 const frame=Math.floor(age/(ice?35:30));
 if(frame>=24){bursts.splice(i,1);continue}
 if(!im.naturalWidth)continue;
 const f=M.lowfx?frame&~1:frame;
 const size=special?(key==="thunder"?125:157):ice?158:b.kind==='meteor'?108:89;
 const flip=false;
 c.save();const [X,Y]=auditFit(b.x,b.y,size,0,1,1,.5,124/192);
 c.translate(X,Y);
 c.drawImage(im,f%6*192,(f/6|0)*192,192,192,-size/2,-size*124/192,size,size);
 c.restore()
 }}
 window.FoodFX={contact,burst,explosions,stats,rock,vortex,jet,fire,glacier}
})();

// C11 display only. Never queue combat or consume simulation random numbers.
globalThis.P01=(()=>{
 const tile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const flare=tile(64,64),q=flare.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);
 for(const [v,c] of [[0,'#ffffde'],[.23,'#ffdf46'],[.51,'#ff5f16ac'],[1,'#ff300000']])g.addColorStop(v,c);
 q.fillStyle=g;q.fillRect(0,0,64,64);
 const flames=Array.from({length:8},(_,f)=>{
  const c=tile(256,80),p=c.getContext('2d'),t=f*Math.PI/4;
  for(let j=0;j<4;j++){
   p.fillStyle=['#ff2c0bbf','#ff6706','#ffce25','#fffde7'][j];p.beginPath();
   for(const side of [1,-1])for(let i=0;i<=64;i++){
    const u=side===1?i/64:1-i/64,w=(6+24*u)*[1,.77,.47,.22][j],r=.83+.18*Math.sin(38*u-3*t+side)+.14*Math.sin(79*u-5*t+j);
    p.lineTo(4+246*u,40+side*w*r+u*4*Math.sin(14*u-2*t))
   }p.closePath();p.fill()
  }
  for(let j=0;j<16;j++){const u=(j*.317+f/8)%1;p.fillStyle=j%2?'#ffef8a':'#ff6c12';p.fillRect(250*u,40+(j%2?1:-1)*(9+u*(16+j%6*2)),3+j%8,2)}
  return c
 });
 const types={u61:['slam','chip'],u23:['rain','breath'],u45:['ocean','arm']},poses=new WeakMap(),images=new Map(),sounds=new Map(),voices=new Set(),last=new Map();
 let time=0,prev=0,run,focus=-1,sweep=0;
 function tick(){
  const now=performance.now();
  const active=state==='play'?G:null;
  if(run!==active){images.clear();run=active;last.clear();focus=-1;for(const s of voices)s.stop()}
  if(active&&time>sweep){sweep=time+2;for(const [k,im] of images)if(time-im.used>4)images.delete(k)}
  if(!paused)time+=Math.min(80,now-prev)/1000;
  prev=now;
  if(paused||M.mute||state!=='play')for(const s of voices)s.stop()
 }
 function image(k){
  if(!images.has(k)){const im=new Image();images.set(k,im);im.src='motion/'+k+'.webp';im.decode().catch(()=>{})}
  const im=images.get(k);im.used=time;return im.naturalWidth?im:null
 }
 function load(n){
  if(!AC||sounds.has(n))return;
  sounds.set(n,null);fetch('motion/audio/'+n+'.wav').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>sounds.set(n,b)).catch(()=>sounds.delete(n))
 }
 function sound(n,big){
  load(n);if(!AC||M.mute||paused||!sounds.get(n)||time-(last.get(n)??-10)<(big?.48:.32))return;
  if(voices.size>=6){if(!big)return;const oldest=voices.values().next().value;oldest.stop();voices.delete(oldest)}
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=sounds.get(n);g.gain.value=(big?.26:.095)*(M.vs??1)*(M.vcat?.[big?'big':'hit']??1);s.connect(g);g.connect(AC.destination);s.onended=()=>{voices.delete(s);g.disconnect()};voices.add(s);last.set(n,time);s.start()
 }
 function pose(c){if(!poses.has(c))poses.set(c,{cast:-10,hit:-10,targets:[]});return poses.get(c)}
 function cast(c){if(!types[c?.k])return;const p=pose(c);p.cast=time;p.targets=[];focus=time+.72;if(!M.mute)types[c.k].forEach(load)}
 function launch(c,x,y){
 if(c?.k!=='u23')return;
 const p=pose(c);if(time-p.cast<.8||time-(p.shot??-10)<.16)return;
 p.shot=time;p.x=x;p.y=y;p.targets=[[x,y,time]];sound('breath',false)
 }
 function meteor(c,x,y){
 if(c?.k!=='u23')return;
 const p=pose(c);p.targets=[];p.cast=time;
 if(!p.rain||time-p.rain[0][2]>.2){p.rain=[];sound('rain',true)}
 if(p.rain.length<(M.lowfx?3:6)&&!p.rain.some(([a,b])=>Math.hypot(a-x,b-y)<40))p.rain.push([x,y,time])
 }
 function hit(c,x,y){
  if(c?.k==='u23')return;
  if(!types[c?.k])return;
  const p=pose(c),big=time-p.cast<.55;
  if(time-p.hit>.21)p.targets=[];
  if(!p.targets.some(a=>Math.hypot(a[0]-x,a[1]-y)<33)&&p.targets.length<(M.lowfx?2:5))p.targets.push([x,y,time]);
  if(time-p.hit>.13||p.hit<p.cast){p.x=x;p.y=y}
  p.hit=time;if(!M.mute)sound(types[c.k][big?0:1],big)
 }
 function line(a,b,col,w,mid){cx.beginPath();cx.moveTo(...a);if(mid)cx.quadraticCurveTo(...mid,...b);else cx.lineTo(...b);cx.strokeStyle=col;cx.lineWidth=w;cx.stroke()}
 function body(c,x,y,aw,size,index){
  if(!types[c.k])return false;
  const id=skinOf(c.k)||(aw&&c.k==='u23'?'u23L':c.k);
  if(!['u61','u61s1','u23','u23L','u45','u45s1'].includes(id))return false;
  const im=image('pose_'+id.slice(1));if(!M.mute)types[c.k].forEach(load);
  const fire=c.k==='u23',stone=c.k==='u61',fist=fire&&image('fist');if(!im)return false;
  const p=pose(c),t=time-p.cast;
  // Only the current drawing matrix is adapted. Pose data and combat targets stay in world coordinates.
  const adaptive=globalThis.NyamAdaptiveCombat;
  const local=adaptive&&typeof adaptive.inFrame==='function'&&adaptive.inFrame()&&typeof adaptive.localPoint==='function'?
    (wx,wy)=>adaptive.localPoint(wx,wy):null;
  const aim=fire&&p.x!=null&&local?local(p.x,p.y):null,ax=aim?aim[0]:p.x,ay=aim?aim[1]:p.y;
  const face=fire&&ax<x?-1:1,angle=fire&&p.x!=null?Math.max(-3,Math.min(3,Math.round(Math.atan2(ay-y,Math.abs(ax-x))/.145))):0;
  const lift=-1;
  const f=stone&&lift>=0&&lift<1?16+Math.floor(lift*24):stone?(t<.37?40+Math.min(7,Math.floor(t*22)):c.mana>=90?16+Math.min(23,Math.floor((c.mana-90)*2.35)):Math.floor(time*6)%16):fire?(3+angle)*8+Math.floor(time*6)%8:Math.floor(time*15)%32;
  const z=size*1.09,Y=y+26-z/2;
  cx.save();cx.lineCap='round';
  // Undo the giant's local scale and seat offset for world-space hit anchors.
  const scale=index==null?1:unitSc(c),offset=index==null?0:((c.h||1)-1)*CH*.22;
  if(fire&&p.rain)for(const [wx,wy,born] of p.rain){
 const v=(time-born)/.32;if(v<0||v>=1)continue;
 const h=116*(1-v*v),target=local?local(wx,wy):null,X=target?target[0]:x+(wx-x)/scale,B=target?target[1]:y+(wy-y-offset)/scale;
 cx.save();cx.globalAlpha*=Math.min(1,(1-v)*6);FoodFX.rock(cx,X-h*.22/scale,B-h/scale,1.35,36/scale,time);cx.restore()
 }
 let nozzle=null;for(const [wx,wy,start] of p.targets){
   const target=local?local(wx,wy):null,X=target?target[0]:x+(wx-x)/scale,B=target?target[1]:y+(wy-y-offset)/scale;
   const v=(time-start)/.31;if(v>=1)continue;
   cx.save();cx.globalAlpha*=1-v;
   const mx=x+face*z*([18,19,19,18,17,15,13][angle+3])/112,my=Y+z*(-6+angle*1.7)/112;
   const d=Math.hypot(X-mx,B-my)||1,r=Math.min(z*.14,d*.23);
   const a=[mx+face*r*.67+(X-mx)/d*r*.6,my+angle*r*.09+(B-my)/d*r*.6],b=[X,B];
   if(fire){
    cx.translate(...a);cx.rotate(Math.atan2(B-a[1],X-a[0]));
    const len=Math.hypot(X-a[0],B-a[1]),power=Math.min(1,.5+v*5)*(1-v*.48);
    cx.globalAlpha=Math.min(1,(1-v)*2);
    if(p.targets.filter(e=>time-e[2]<.31).at(-1)[2]!==start||nozzle){cx.drawImage(flare,len-12,-12,24,24);cx.restore();continue}
    const h=power*(M.lowfx?26:44)/Math.sqrt(scale);
    nozzle=()=>{
    cx.save();cx.globalAlpha*=Math.min(1,(1-v)*2);
    cx.beginPath();cx.moveTo(mx,my);cx.bezierCurveTo(mx+face*r*.65,my+angle*r*.09,a[0]-(X-a[0])*.025,a[1]-(B-a[1])*.025,a[0]+(X-a[0])*.032,a[1]+(B-a[1])*.032);
    for(const [w,col] of [[.047,'#881206'],[.035,'#ff5000'],[.022,'#ffc21b'],[.011,'#fffad4']]){cx.strokeStyle=col;cx.lineWidth=z*w;cx.stroke()}
    cx.drawImage(flare,mx-z*.049,my-z*.049,z*.098,z*.098);cx.restore()
   };if(!HomeFX.breath(cx,len,h,time))FoodFX.fire(cx,len,h,time);    cx.globalCompositeOperation='lighter';
    cx.drawImage(flare,-13,-13,26,26);cx.drawImage(flare,len-h,-h,h*2,h*2)
   }
   else if(stone){cx.beginPath();cx.ellipse(X,B,8+v*35,4+v*15,0,0,7);cx.strokeStyle='#ffe19a';cx.lineWidth=3;cx.stroke();for(let j=0;j<6;j++){const d=j*1.047;line(b,[X+26*Math.cos(d),B+14*Math.sin(d)],'#ffbc61',2,[X+12*Math.cos(d+.55),B+7*Math.sin(d+.55)])}}
   else{const m=[(x+X)/2+18*Math.sin(v*4),Math.min(Y,B)-30];line([x,Y],b,'#2c185f',11,m);line([x,Y],b,'#8c67db',7,m);line([x,Y],b,'#7aeaff',2,m)}
   cx.restore()
  }
  if(c.k==='u45')Stage16.wrap(cx,0,x,Y,z,time);cx.save();cx.translate(x,Y);cx.scale(face,1);cx.drawImage(im,f%8*112,Math.floor(f/8)*112,112,112,-z/2,-z/2,z,z);cx.restore();if(c.k==='u45')Stage16.wrap(cx,1,x,Y,z,time);if(nozzle)nozzle();cx.restore();return true
 }
 function mix(n){
  if(time>focus||!sounds.size)return 1;
  return ['critical','monster_hit','seed_shot','monster_defeat','magic_cast'].includes(n)?.16:1
 }
 return {launch,meteor,tick,cast,hit,body,mix,mb:()=>[...images.values()].reduce((s,i)=>s+i.naturalWidth*i.naturalHeight*4/1e6,0)}
})();



