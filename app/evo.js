/* Load after core60. Presentation only. Call once at the committed transition.
   play(i,oldKey,newKey); play(i,null,newKey) for a new arrival.
   register(key,{name,grade,image}) binds optional approved transparent portraits. */
(function(w){
'use strict';
if(w.NyamEvo)return;
const forms=new Map(),images=new Map(),active=new Map(),pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-cl(x))**3;
const sheets={"summon_03_beast_full.webp":[4,8,960,0.5,0.82],"summon_03_beast_low.webp":[4,4,960,0.5,0.82],"summon_04_celestial_full.webp":[4,8,1120,0.5,0.82],"summon_04_celestial_low.webp":[4,4,1120,0.5,0.82],"summon_05_taeguk_full.webp":[4,8,1280,0.5,0.5],"summon_05_taeguk_low.webp":[4,4,1280,0.5,0.5],"first_transform_full.webp":[5,10,1200,0.5,0.65],"first_transform_low.webp":[5,5,1200,0.5,0.65]};
let bar=null,raf=0,last=0,owner=null,away=false;
function load(path){
 if(!path)return;
 let im=images.get(path);
 if(!im){im=new Image();im.decoding='async';images.set(path,im);im.src=path;
 if(images.size>16)images.delete(images.keys().next().value)}
 return im.naturalWidth?im:null;
}
function portrait(c,k,x,y,h){
 const f=forms.get(k),custom=f&&load(f.image),uc=custom||IM['uc_'+k],sheet=IM['us_'+k];
 const a=uc&&uc.width?uc:sheet;if(!a||!a.width)return false;
 const sw=a.width/(a===sheet?4:1),sh=a.height/(a===sheet?2:1),scale=h/Math.max(sw,sh);
 c.drawImage(a,0,0,sw,sh,x-sw*scale/2,y-sh*scale/2,sw*scale,sh*scale);return true;
}
function burst(c,q,t){
 const im=load(q.file),[cols,n,ms,px,py]=sheets[q.file.split('/').pop()];
 const progress=(t-(q.arrival?0:320))/ms;
 if(!im||progress<0||progress>=1)return;
 const j=Math.floor(progress*n),a=im.width/cols,b=im.height/(n/cols),h=q.low?94:122,d=h*a/b;
 c.drawImage(im,j%cols*a,Math.floor(j/cols)*b,a,b,-d*px,22-h*py,d,h);
}
function wrap(c,q,t,front){
 const p=cl(t/1200),hit=Math.exp(-((p-.46)**2)/.004),fade=cl(p*8)*cl((1-p)*4);
 c.save();c.globalAlpha*=fade;
 if(!front){
 const r=38+hit*15,g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,'#fffce1');g.addColorStop(.46,q.color);g.addColorStop(1,'#ffcd5700');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
 }else{
 c.globalAlpha*=hit;c.fillStyle='#fffce5';c.beginPath();c.ellipse(0,0,27,34,0,0,7);c.fill();c.globalAlpha=fade;
 burst(c,q,t);
 }
 const count=q.low?2:q.grade>=7?6:4;
 for(let i=0;i<count;i++){
 const a=p*9+i*2*pi/count;
 if((Math.sin(a)>0)!==front)continue;
 c.save();c.rotate(-.38);c.scale(1,.41);c.beginPath();c.arc(0,0,33+hit*12,a-.95,a);c.strokeStyle=i%2?q.color:'#fff3bb';c.lineWidth=2+i%3;c.stroke();c.restore();
 }
 if(front&&p>.44){
 const u=(p-.44)/.56;
 for(let i=0;i<(q.low?5:12+q.grade);i++){
 const a=i*2.4,d=21+(22+i%5*7)*ease(u);
 c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d+17*u*u);c.rotate(a);c.scale(1-u,1-u);c.fillStyle=i%2?'#fff7bf':q.color;c.beginPath();c.moveTo(-7,0);c.lineTo(0,-1.6);c.lineTo(4,0);c.lineTo(0,1.6);c.fill();c.restore();
 }}
 c.restore();
}
// Use the existing world transform, including shake, giant scale and adaptive layout.
const original=drawUnit;
drawUnit=function(c,x,y,sc,i){
 const q=active.get(i);
 if(!q||G!==owner||q.cell!==c)return original.apply(this,arguments);
 const t=q.t,p=t/1200,s=1-.12*Math.sin(pi*cl(p/.46))+.22*Math.sin(pi*cl((p-.46)/.54))*(1-cl((p-.46)/.54));
 cx.save();cx.translate(x,y-7);wrap(cx,q,t,false);cx.restore();
 let shown=false;
 if(!q.arrival&&p<.46){
 cx.save();cx.translate(x,y+23);cx.scale(c.flip?-s:s,s);
 shown=portrait(cx,q.from,0,-30,62);cx.restore();
 }
 if(shown){cx.save();try{cx.globalAlpha=0;original.apply(this,arguments)}finally{cx.restore()}}
 if(!shown){
 const custom=forms.get(q.to)?.image,blend=custom&&load(custom)?cl((1-p)*5):0;
 cx.save();try{cx.globalAlpha*=1-blend;cx.translate(x,y+23);cx.scale(s,s);cx.translate(-x,-y-23);original.apply(this,arguments)}finally{cx.restore()}
 if(blend){cx.save();cx.globalAlpha=blend;portrait(cx,q.to,x,y-7,62*s);cx.restore()}
 }
 cx.save();cx.translate(x,y-7);wrap(cx,q,t,true);cx.restore();
};
function skip(){if(bar){bar.el.remove();bar=null}}
function cut(q){
 if(bar&&bar.q.grade>q.grade)return;
 skip();
 const el=document.createElement('button'),a=document.createElement('canvas');
 el.type='button';el.setAttribute('aria-label',q.name+' 강림 · 건너뛰기');
 el.style.cssText='position:fixed;z-index:80;padding:0;border:0;background:none;box-shadow:none;overflow:hidden;touch-action:manipulation;cursor:pointer';
 a.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
 el.appendChild(a);document.body.appendChild(el);
 for(const ev of ['pointerdown','pointerup','touchstart','touchend'])el.addEventListener(ev,e=>e.stopPropagation());
 el.onclick=e=>{e.stopPropagation();skip()};
 bar={el,a,q,t:0,last:-100};
}
function bannerFrame(b){
 const {q,a,el,t}=b,p=t/1600;
 el.style.transform='translateX('+(-101*(1-ease(p/.21))+101*cl((p-.79)/.21)**3)+'%)';
 if(t-b.last<(q.low?90:32))return;b.last=t;
 const r=cv.getBoundingClientRect(),width=r.width,h=Math.min(q.low?84:112,r.height*.24,width*.29);
 if(!h)return;
 Object.assign(el.style,{left:r.left+'px',top:(r.top+r.height*.18)+'px',width:width+'px',height:h+'px'});
 const d=q.low?1:Math.min(2,devicePixelRatio||1);
 if(a.width!==Math.round(width*d)||a.height!==Math.round(h*d)){a.width=Math.round(width*d);a.height=Math.round(h*d)}
 const c=a.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,width,h);
 const g=c.createLinearGradient(0,0,width,h);g.addColorStop(0,q.color);g.addColorStop(.38,'#211637');g.addColorStop(1,'#10182bea');
 c.fillStyle=g;c.beginPath();c.moveTo(0,h*.14);c.lineTo(width,0);c.lineTo(width,h*.83);c.lineTo(0,h);c.fill();c.strokeStyle='#ffdc7c';c.lineWidth=2;c.stroke();
 const x=width*.32;
 if(!q.low)for(let j=0;j<14;j++){c.fillStyle=j%2?'#fff8':'#ffd66088';c.fillRect(((j*.147+p*.58)%1)*x,h*(.2+j%6*.12),12+j,1)}
 portrait(c,q.to,width*.17+h*(p-.5)*.19,h*.5,h);
 c.fillStyle='#ffdf89';c.font='600 '+Math.max(12,h*.16)+'px system-ui';c.fillText((GN[q.grade]||'')+' 강림',x,h*.34);
 c.fillStyle='white';c.font='700 '+h*.32+'px system-ui';c.fillText(q.name,x,h*.71,width*.52);
 c.font='13px system-ui';c.fillText('건너뛰기',width-65,h*.5);
}
function reset(){active.clear();skip();cancelAnimationFrame(raf);raf=0;owner=null}
function tick(){
 raf=0;if(G!==owner||state!=='play'||G.over)return reset();
 const now=performance.now(),dt=paused||away||document.hidden?0:Math.min(100,now-last);last=now;
 for(const [i,q] of active)if(G.cells[i]!==q.cell||(q.t+=dt)>=1200)active.delete(i);
 if(bar){bar.t+=dt;if(bar.t>=1600)skip();else bannerFrame(bar)}
 if(active.size||bar)raf=requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',()=>{last=performance.now()});
w.addEventListener('pagehide',()=>{away=true});
w.addEventListener('pageshow',()=>{away=false;last=performance.now()});
function play(i,from,to){
 if(!G||state!=='play'||!G.cells[i]||!to)return false;
 if(owner!==G){reset();owner=G}
 const f=forms.get(to),u=U[to],grade=f?.grade??u?.g;
 if(!Number.isInteger(grade))return false;
 const low=!!M.lowfx,arrival=!from||from===to;
 const kind=grade>=8?'summon_05_taeguk':grade>=6?'summon_04_celestial':grade>=5?'summon_03_beast':'first_transform';
 const q={cell:G.cells[i],from,to,grade,arrival,low,t:0,name:f?.name||u?.n||to,color:GC[grade]||'#ffc451',file:'assets/vfx-r1/'+kind+(low?'_low':'_full')+'.webp'};
 load(q.file);if(f)load(f.image);if(forms.has(from))load(forms.get(from).image);
 active.set(i,q);if(grade>=5)cut(q);
 if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
 return true;
}
w.NyamEvo={play,skip,reset,register:(k,f)=>{forms.set(k,f);if(f.image)load(f.image)}};
})(window);
