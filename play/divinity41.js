// Constellations accompany an equipped deck. Never alter targets, damage or simulation time.
window.divinity41=(()=>{
 const defs={
  t8bitter:['비취천륜','#b280ff',.736,.269,-1],
  t8salty:['해궁 개벽','#4fe3ff',.144,.33,1],
  t8spicy:['일식의 포효','#ff5012',.535,.846,-1],
  t8sweet:['천광의 심판','#ffbb26',.50,.43,1]
 };
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let active=null,unit,layer,fx,ready=0,start=0,frame=0,observer,atlas,charge,mist;
 const schools={t8bitter:'magic',t8salty:'lightning',t8spicy:'fire',t8sweet:'holy'};
 const rest=.43;
 // Use the actual contain rectangle. Re-layout only at resize, never at impact.
 function size(width,height){
  if(!fx||!width||!height)return;
  const cap=globalThis.stdPower?.low?720:1280;
  fx.width=Math.min(cap,Math.round(width*Math.min(devicePixelRatio||1,2)));
  fx.height=Math.max(1,Math.round(fx.width*height/width));
 }
 function stamp(c,X,Y,R,t,sheet=atlas,rows=4){
  if(!sheet?.naturalWidth||t<0||t>=1)return;
  const i=Math.floor(4*rows*t),w=sheet.naturalWidth/4,h=sheet.naturalHeight/rows;
  c.drawImage(sheet,i%4*w,(i>>2)*h,w,h,X-R,Y-R,R*2,R*2);
 }
 const el=(type,style)=>{const a=document.createElement(type);a.style.cssText=style;return a};
 const icon=id=>nyamSys.eventPortrait(id);
 // Generate a small, fixed mist texture once per layer. Only the compositor
 // moves it. No game randomness and no idle canvas redraw or blur filters.
 const colors={t8bitter:'#30ffaf',t8salty:'#a2faff',t8spicy:'#ffb32a',t8sweet:'#fffbd7'};
 function veil(host,id,center,large){
  const tone=defs[id][1],light=colors[id],quiet=reduce.matches||globalThis.stdPower?.low;
  const wrap=el('div','pointer-events:none;position:absolute;inset:0;overflow:hidden');
  wrap.setAttribute('aria-hidden','true');wrap.className='guardianMist';
  host.append(wrap);
  const halo=el('div','position:absolute;width:'+(large?58:52)+'%;height:99%;top:1%;left:'+center+'%;transform:translateX(-50%);background:radial-gradient(ellipse,'+tone+'88 0%, '+tone+'38 41%,transparent 69%)');
  wrap.append(halo);
  if(large){
   // A celestial dial behind the portrait, below its face and the text.
   const dial=el('canvas','position:absolute;height:99%;width:auto;aspect-ratio:1;top:.5%;left:'+center+'%;translate:-50% 0;opacity:.78');
   dial.width=dial.height=quiet?384:800;
   const c=dial.getContext('2d');
   if(c){
    wrap.append(dial);c.scale(dial.width/800,dial.height/800);c.translate(400,400);
    for(const r of [310,322,361,367,385]){
     c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=r===361?light:tone;c.lineWidth=r===361?3:1.5;c.stroke();
    }
    for(let i=0;i<96;i++){
     c.rotate(Math.PI/48);c.strokeStyle=i%4?tone:light;c.lineWidth=i%4?1.6:3;
     c.beginPath();c.moveTo(0,367);c.lineTo(0,i%4?373:383);c.stroke();
     if(i%8===0){
      c.beginPath();c.moveTo(0,316);c.lineTo(10,341);c.lineTo(0,376);c.lineTo(-10,341);c.closePath();c.stroke();
      c.fillStyle=light;c.fillRect(-3,339,6,6)
     }
    }
    if(!quiet)dial.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:60000,iterations:Infinity});
   }
  }
  for(let pass=0;pass<(quiet?1:2);pass++){
   const fog=el('canvas','position:absolute;width:'+(large?62:53)+'%;height:55%;left:'+center+'%;bottom:0;translate:-50% 0;opacity:.68');
   fog.width=320;fog.height=128;
   const g=fog.getContext('2d');if(!g)continue;
   wrap.append(fog);
   let seed=33+pass*131;
   const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   g.globalCompositeOperation='lighter';
   for(let j=0;j<54;j++){
    const v=roll(),x=40+240*roll(),y=104-v*v*(32+42*Math.abs(x-160)/120);
    const color=j%3?tone:light,r=(16+roll()*25)*(1-.43*v);
    const haze=g.createRadialGradient(x,y,0,x,y,r);
    haze.addColorStop(0,color+'48');haze.addColorStop(.5,color+'18');haze.addColorStop(1,color+'00');
    g.fillStyle=haze;g.fillRect(x-r,y-r,r*2,r*2);
   }
   g.fillStyle=light;
   for(let j=0;j<27;j++)g.fillRect(30+260*roll(),10+100*roll(),1,1+roll()*(id==='t8spicy'?3:1));
   if(!quiet)fog.animate([{transform:'translateY(12%)',opacity:0},{opacity:.73,offset:.26},{opacity:.45,offset:.63},{transform:'translate('+(pass?4:-4)+'%,-30%) scale(1.05)',opacity:0}],{duration:4100,delay:-1950-pass*2050,iterations:Infinity});
  }
  return wrap
 }
 function welcome(id){
  if(!defs[id])return;
  const [name,tone]=defs[id],u=nyamSys.byId[id];
  const d=el('dialog','width:100vw;height:100dvh;max-width:none;max-height:none;background:radial-gradient(ellipse at 34% 44%,'+tone+'50,transparent 62%),#070f21;overflow:hidden;padding:0;border:none;color:#fff9df;text-align:center');
  d.className='divine41';d.style.setProperty("background",d.style.background,"important");d.style.setProperty("color","#fff9df","important");d.setAttribute('aria-label','8성 신수 획득');
  const img=el('img','width:56%;height:94%;object-fit:contain;position:absolute;left:1%;top:3%');img.src=icon(id);img.alt=u.name;
  const s=el('div','position:absolute;inset:0 3% 0 57%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4dvh;font:clamp(15px,4.7dvh,34px) Kitchen');
  s.style.setProperty('color','#fff6da','important');
  s.innerHTML='<span style="color:#ffe089">★★★★★★★★</span><b>'+u.name+'</b><span style="color:'+tone+'">'+u.hero+'의 신수 · '+name+'</span><small>최상위 칸에 편성하면 전장에 강림해요</small><button type="button" class="sysBtn primary" style="width:80%!important;max-width:52dvh!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-direction:row!important;gap:1.4dvh!important;border-radius:99px!important;min-height:46px!important;height:14dvh!important;background:transparent url(art/ui2/btn_gold.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;text-shadow:0 1px #ffec99!important;color:#432108!important;font:4.6dvh Kitchen!important;padding:0!important">획득 카드 보기</button>';
  const stage=el('div','position:absolute;inset:0;background:radial-gradient(ellipse at 31% 45%,'+tone+'68,transparent 53%),linear-gradient(125deg,#0b202a,#17102d 60%,#091524)');veil(stage,id,29,true);stage.append(img,s);d.append(stage);document.body.append(d);d.showModal();
  d.addEventListener('close',()=>d.remove(),{once:true});s.lastChild.onclick=()=>d.close();
  if(!reduce.matches){
   img.animate([{transform:'translateY(20%) scale(.53)',opacity:0},{transform:'translateY(-3%) scale(1.05)',offset:.67},{transform:'none',opacity:1}],{duration:1050,easing:'ease-out'});
   s.animate([{opacity:0,transform:'translateX(10%)'},{opacity:1,transform:'none'}],{delay:380,duration:430,fill:'both'});
   globalThis.combatAudio?.play('legend',8);
  }
 }
 function mount(id){
  cancelAnimationFrame(frame);observer?.disconnect();layer?.remove();fx?.remove();
  active=null;layer=unit=fx=atlas=mist=charge=null;
  if(!defs[id])return;
  const host=document.getElementById('field'),[name,tone,,,side]=defs[id];
  active=id;ready=0;start=performance.now()+665;
  layer=el('div','position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden');
  layer.setAttribute('aria-hidden','true');
  unit=el('img','position:absolute;object-fit:contain;top:2%;height:96%;width:50%;opacity:'+rest+';'+(side>0?'right':'left')+':0');
  unit.src=icon(id);unit.alt='';unit.decoding='async';
  mist=veil(layer,id,side>0?75:25,false);mist.style.opacity=".64";layer.append(unit);host.insertBefore(layer,document.getElementById('grid'));
  fx=el('canvas','position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4');
  host.append(fx);
  size(host.clientWidth,host.clientHeight);
  observer=new ResizeObserver(entries=>{for(const e of entries)if(e.target===layer)size(e.contentRect.width,e.contentRect.height)});
  observer.observe(layer);
  if(reduce.matches)return;
  atlas=new Image();atlas.decoding='async';
  atlas.src='art/fx/skill/'+(globalThis.stdPower?.low?'lite/':'')+schools[id]+'_impact.webp';
  if(!globalThis.stdPower?.low){
   charge=new Image();charge.decoding='async';charge.src='art/fx/skill/'+schools[id]+'_cast.webp';
  }
  const from={t8salty:'translate(15%,63%) rotate(18deg)',t8bitter:'translateX(-70%) rotate(-33deg)',t8sweet:'translateY(-84%)',t8spicy:'translate(-43%,-40%) scale(1.3)'}[id];
  unit.animate([{transform:from,opacity:0},{transform:'none',opacity:1,offset:.42},{opacity:.96,offset:.67},{opacity:rest}],{duration:1580,easing:'ease-out'});
  if(!globalThis.stdPower?.low)unit.animate([{translate:'0 0'},{translate:'0 -2%'},{translate:'0 0'}],{duration:3800,delay:1600,iterations:Infinity});
 }
 function contact(x,y,skill){
  if(!active||reduce.matches||!Number.isFinite(x+y))return;
  const now=performance.now();
  if(now<start||now<ready||(!skill&&ready&&now<ready+1700))return;
  const id=active,[name,tone,mx,my,side]=defs[id],low=globalThis.stdPower?.low;
  ready=now+(low?6500:4800);start=now;fx.dataset.cast=id;
  const W=fx.width,H=fx.height,X=x*W,Y=y*H,D=Math.min(W*.5,H*.96);
  const src=W*(side>0?.75:.25)+(mx-.5)*D,sy=H*.5+(my-.5)*D;
  unit.style.transformOrigin=(50+200*(mx-.5)*D/W)+'% '+(50+100*(my-.5)*D/(H*.96))+'%';
  if(!low)layer.animate([{backgroundColor:'transparent'},{backgroundColor:'#100b2580',offset:.20},{backgroundColor:'#100b2566',offset:.46},{backgroundColor:'transparent'}],{duration:800});
  const c=fx.getContext('2d'),N=low?10:24;if(!c||!W||!H)return;
  mist.animate([{opacity:.64},{opacity:1,offset:.22},{opacity:.4,offset:.42},{opacity:.64}],{duration:920});
  const jump={t8spicy:'rotate(4deg) scale(1.045)',t8bitter:'rotate(-4deg) scale(1.025)',t8salty:'rotate(-4deg) scale(1.03)',t8sweet:'scale(1.05)'}[id];
  unit.animate([{opacity:rest},{opacity:.98,transform:jump,offset:.27},{opacity:.86,transform:'none',offset:.49},{opacity:rest}],{duration:810,easing:'ease-out'});
  function paint(t){
   if(active!==id||fx!==c.canvas)return;
   const a=Math.max(0,Math.min(1,(t-start)/790));
   c.clearRect(0,0,W,H);
   if(a>=1||document.hidden||W!==fx.width||H!==fx.height||reduce.matches)return;
   c.save();c.lineCap='round';c.lineJoin='round';
   function ink(w){
    for(const [m,k] of [[1.75,'#260c4280'],[1,tone],[.32,'#fffceb']]){c.lineWidth=w*m;c.strokeStyle=k;c.stroke()}
   }
   const p=1-(1-Math.min(1,Math.max(0,a-.145)/.21))**2,q=Math.max(0,(a-.355)/.645),r=H*Math.sqrt(q);
   c.globalAlpha=1-q*q;
   if(a<.35){
    const t=a/.35,f=Math.sin(Math.PI*t),radius=H*(.05+.15*f);
    const glow=c.createRadialGradient(src,sy,0,src,sy,radius);
    glow.addColorStop(0,'#fffffa');glow.addColorStop(.18,colors[id]);glow.addColorStop(1,tone+'00');
    c.save();c.globalAlpha=f;c.fillStyle=glow;c.fillRect(src-radius,sy-radius,2*radius,2*radius);
    if(!low&&charge)stamp(c,src,sy,H*(.27-.13*t),t,charge,2);
    c.restore()
   }
   if(a>.145&&a<.52){
    c.beginPath();c.moveTo(src,sy);
    c.quadraticCurveTo(src+(X-src)*p*.5,sy+(Y-sy)*p*.5-H*.22*p,src+(X-src)*p,sy+(Y-sy)*p-H*.44*p*(1-p));ink(H*.019*(1-q));
   }
   if(q>0){
    c.translate(X,Y);
    if(q<.24){
     c.save();c.scale(1,.32);c.globalAlpha=(1-q/.24)*.85;
     const ripple=c.createRadialGradient(0,0,0,0,0,r*1.1);
     ripple.addColorStop(0,'#fffeed');ripple.addColorStop(.37,tone+'33');
     ripple.addColorStop(.80,colors[id]+'aa');ripple.addColorStop(.86,'#ffffff');ripple.addColorStop(1,tone+'00');
     c.fillStyle=ripple;c.fillRect(-r*1.1,-r*1.1,r*2.2,r*2.2);c.restore()
    }
    const up=Y>H*.5?1:-1, lift=(up>0?Y:H-Y);
    const rays=id==='t8sweet', storm=id==='t8salty';
    c.globalAlpha=(1-q)*(1-q);
    if(rays||storm){
     // Branches use a stable phase within a flash. No gameplay RNG.
     const m=low?1:3;
     for(let k=-m;k<=m;k++){
      c.beginPath();c.moveTo(0,0);
      for(let j=1;j<=12;j++){
       const t=j/12,bend=storm?Math.sin(83*j+k+Math.floor(q*6)*16)*H*.047:0;
       c.lineTo(k*t*H*(low?.18:.09)+bend,-up*t*lift);
      }
      ink(H*(k?.009:rays?.065:.025)*(1-q)+.5)
     }
    }else if(id==='t8spicy'){
     for(let j=-1;j<=1;j++){
      c.beginPath();c.moveTo(-r*.36+j*H*.083,r*.42);
      c.quadraticCurveTo(j*H*.084,0,r*.47+j*H*.09,-r*.53);
      ink((1-q)*H*.033+.6)
     }
    }else{
     for(let k=0;k<2;k++){
      const b=q*6+k*Math.PI;
      c.beginPath();c.ellipse(0,0,r*.64,r*.27,-.36,b,b+2.46);ink((1-q)*H*.019+.4);
     }
    }
    c.globalAlpha=1-q*q;
    stamp(c,0,0,H*(.28+.16*Math.sqrt(q)),q);
    for(let j=0;j<N;j++){
     const angle=j*2.4,d=H*(.15+(j%5)*.068)*Math.sqrt(q);
     const sx=Math.cos(angle)*d,sy=Math.sin(angle)*d*.67+q*q*H*.24;
     c.beginPath();c.moveTo(sx,sy);c.lineTo(sx*(.79+.2*q),sy*(.79+.2*q));
     c.strokeStyle=j%3?tone:'#fff7d2';c.lineWidth=H*(1-q)*.009+.35;c.stroke()
    }
   }
   c.restore();frame=requestAnimationFrame(paint)
  }
  frame=requestAnimationFrame(paint)
 }
 return {welcome,mount,contact,get active(){return active}}
})();
