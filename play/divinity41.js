// Constellations accompany an equipped deck. Never alter targets, damage or simulation time.
window.divinity41=(()=>{
 const defs={
  t8bitter:['비취천륜','#36f99c',.73,.27,-1],
  t8salty:['해궁 개벽','#4fe3ff',.24,.36,1],
  t8spicy:['일식의 포효','#ff5012',.56,.23,-1],
  t8sweet:['천광의 심판','#ffbb26',.50,.28,1]
 };
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let active=null,unit,layer,fx,ready=0,start=0,frame=0;
 const el=(type,style)=>{const a=document.createElement(type);a.style.cssText=style;return a};
 const icon=id=>nyamSys.eventPortrait(id);
 function welcome(id){
  if(!defs[id])return;
  const [name,tone]=defs[id],u=nyamSys.byId[id];
  const d=el('dialog','width:100vw;height:100dvh;max-width:none;max-height:none;background:radial-gradient(ellipse at 34% 44%,'+tone+'50,transparent 62%),#070f21;overflow:hidden;padding:0;border:none;color:#fff9df;text-align:center');
  d.className='divine41';d.style.setProperty("background",d.style.background,"important");d.style.setProperty("color","#fff9df","important");d.setAttribute('aria-label','8성 신수 획득');
  const img=el('img','width:56%;height:94%;object-fit:contain;position:absolute;left:1%;top:3%');img.src=icon(id);img.alt=u.name;
  const s=el('div','position:absolute;inset:0 3% 0 57%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4dvh;font:clamp(15px,4.7dvh,34px) Kitchen');
  s.style.setProperty('color','#fff6da','important');
  s.innerHTML='<span style="color:#ffe089">★★★★★★★★</span><b>'+u.name+'</b><span style="color:'+tone+'">'+u.hero+'의 신수 · '+name+'</span><small>최상위 칸에 편성하면 전장에 강림해요</small><button type="button" class="sysBtn primary">획득 카드 보기</button>';
  const stage=el('div','position:absolute;inset:0;background:radial-gradient(ellipse at 31% 45%,'+tone+'68,transparent 53%),linear-gradient(125deg,#0b202a,#17102d 60%,#091524)');stage.append(img,s);d.append(stage);document.body.append(d);d.showModal();
  d.addEventListener('close',()=>d.remove(),{once:true});s.lastChild.onclick=()=>d.close();
  if(!reduce.matches){
   img.animate([{transform:'translateY(20%) scale(.53)',opacity:0},{transform:'translateY(-3%) scale(1.05)',offset:.67},{transform:'none',opacity:1}],{duration:1050,easing:'ease-out'});
   s.animate([{opacity:0,transform:'translateX(10%)'},{opacity:1,transform:'none'}],{delay:380,duration:430,fill:'both'});
   combatAudio?.play('legend',8);
  }
 }
 function mount(id){
  cancelAnimationFrame(frame);layer?.remove();fx?.remove();active=null;
  if(!defs[id])return;
  const host=document.getElementById('field'),[name,tone,,,side]=defs[id];
  active=id;ready=0;
  layer=el('div','position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden');
  layer.setAttribute('aria-hidden','true');
  unit=el('img','position:absolute;object-fit:contain;top:0;height:100%;width:50%;opacity:.52;'+(side>0?'right':'left')+':0');
  unit.src=icon(id);unit.alt='';
  layer.append(unit);host.insertBefore(layer,document.getElementById('grid'));
  fx=el('canvas','position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4');
  fx.width=globalThis.stdPower?.low?640:1120;fx.height=fx.width*.45;host.append(fx);
  if(reduce.matches)return;
  const from={t8salty:'translate(15%,63%) rotate(18deg)',t8bitter:'translateX(-70%) rotate(-33deg)',t8sweet:'translateY(-84%)',t8spicy:'translate(-43%,-40%) scale(1.3)'}[id];
  unit.animate([{transform:from,opacity:0},{transform:'none',opacity:1,offset:.42},{opacity:.96,offset:.67},{opacity:.52}],{duration:1580,easing:'ease-out'});
  if(!globalThis.stdPower?.low)unit.animate([{translate:'0 0'},{translate:'0 -2%'},{translate:'0 0'}],{duration:3800,delay:1600,iterations:Infinity});
 }
 function contact(x,y,skill){
  if(!active||reduce.matches||!Number.isFinite(x+y))return;
  const now=performance.now();
  if(now<ready||(!skill&&ready&&now<ready+1700))return;
  const id=active,[name,tone,mx,my,side]=defs[id],low=globalThis.stdPower?.low;
  ready=now+(low?6500:4800);start=now;fx.dataset.cast=id;
  const W=fx.width,H=fx.height,X=x*W,Y=y*H,src=W*((side>0?.5:0)+mx*.5),sy=my*H;
  const c=fx.getContext('2d'),N=low?10:24;
  const jump={t8spicy:'translate(10%,-8%) rotate(5deg)',t8bitter:'rotate(-10deg) translateX(6%)',t8salty:'translate(-8%,-10%) rotate(-9deg)',t8sweet:'translateY(-8%) scale(1.08)'}[id];
  unit.animate([{opacity:.52},{opacity:.95,transform:jump,offset:.27},{opacity:.93,transform:'none',offset:.49},{opacity:.52}],{duration:810,easing:'ease-out'});
  function paint(t){
   const a=Math.min(1,(t-start)/790);
   c.clearRect(0,0,W,H);
   if(a>=1||active!==id||document.hidden)return;
   c.save();c.lineCap='round';c.lineJoin='round';
   function ink(w){
    for(const [m,k] of [[1.75,'#260c4280'],[1,tone],[.32,'#fffceb']]){c.lineWidth=w*m;c.strokeStyle=k;c.stroke()}
   }
   const p=1-(1-Math.min(1,a*3))**2,q=Math.max(0,(a-.29)/.71),r=H*Math.sqrt(q);
   c.globalAlpha=1-q*q;
   if(a<.52){
    c.beginPath();c.moveTo(src,sy);
    c.quadraticCurveTo(src+(X-src)*p*.5,sy+(Y-sy)*p*.5-H*.22*p,src+(X-src)*p,sy+(Y-sy)*p-H*.44*p*(1-p));ink(H*.019*(1-q));
   }
   if(q>0){
    c.translate(X,Y);
    for(let k=-1;k<=1;k++){
     c.beginPath();
     if(id==='t8spicy'){c.moveTo(-r*.8+k*H*.13,r*.78);c.quadraticCurveTo(-H*.07+k*H*.13,0,r*.7+k*H*.13,-r*1.12)}
     if(id==='t8salty'){c.moveTo(0,0);c.bezierCurveTo(r*k*.45,-r*.84,r*k*1.17,-r*.69,r*k*1.46,-r*.25)}
     if(id==='t8sweet'){c.moveTo(k*H*.36,-H);c.lineTo(0,0);c.lineTo(-k*H*.13,H*.36)}
     if(id==='t8bitter'){const b=q*6+k*2.095;c.ellipse(0,0,r*.91,r*.38,b,b,b+4.7)}
     ink((1-q)*H*(k?.022:.046)+.4)
    }
    c.beginPath();c.ellipse(0,0,r*1.12,r*.31,0,0,Math.PI*2);ink(1+(1-q)*H*.016);
    for(let j=0;j<N;j++){
     const b=j*2.4,len=.45+(j%5)*.15;
     c.save();c.rotate(b);c.fillStyle=j%3?tone:'#fffee9';
     c.beginPath();c.moveTo(r*len,0);c.lineTo(r*len-H*.115*(1-q),H*.012);c.lineTo(r*len-H*.09*(1-q),-H*.013);c.fill();c.restore()
    }
   }
   c.restore();frame=requestAnimationFrame(paint)
  }
  frame=requestAnimationFrame(paint)
 }
 return {welcome,mount,contact,get active(){return active}}
})();
