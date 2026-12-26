window.celestial45=(()=>{
const plates={
t8bitter:{coil:[2,2,676,607,70,253],tip:[683,2,208,269,609,583],spine:[896,2,364,332,153,94],hood:[2,614,386,352,77,3],snout:[393,614,406,277,300,8],jaw:[804,614,99,105,522,188],tongue:[908,614,156,107,599,231],},
t8salty:{hull:[2,2,693,529,115,139],far:[700,2,221,368,10,376],tail:[926,2,288,271,522,142],fluke:[2,536,333,288,517,9],head:[340,536,342,321,27,14],jaw:[687,536,283,253,27,180],fin:[975,536,393,487,348,296],blade:[2,1028,349,395,457,462],},
t8spicy:{body:[2,2,346,367,181,234],tails:[353,2,293,426,6,23],hind:[651,2,239,325,23,369],far:[895,2,226,233,615,399],mane:[2,433,591,545,201,17],head:[598,433,284,293,544,98],jaw:[887,433,120,146,646,245],arm:[1012,433,279,385,253,317],paw:[2,983,348,274,290,582],},
t8sweet:{sun:[2,2,222,255,317,88],tail:[229,2,505,343,166,513],leftHigh:[739,2,369,333,34,6],rightHigh:[1113,2,365,333,460,6],leftLow:[2,350,353,426,31,372],rightLow:[360,350,340,430,483,369],left:[705,350,349,288,4,274],right:[1059,350,365,292,493,274],feetL:[2,785,167,176,238,442],feetR:[174,785,165,203,460,447],chest:[344,785,270,313,294,270],crown:[619,785,193,217,320,119],},
// 신수 스킨 부품판 (nyam-ops/tools/nyam-skins/four.py)
t8sweets:{sun:[356,781,228,262,317,81],tail:[706,2,511,345,161,513],leftHigh:[2,444,377,334,34,5],rightHigh:[382,444,377,334,451,5],leftLow:[349,2,354,435,30,372],rightLow:[2,2,344,439,483,369],left:[2,781,351,296,2,272],right:[1035,444,368,304,493,271],feetL:[937,781,169,178,236,442],feetR:[786,781,148,208,460,447],chest:[762,444,270,313,294,270],crown:[587,781,196,217,321,119]},
t8bitters:{coil:[2,2,678,605,69,253],tip:[412,610,208,270,610,580],spine:[1073,2,362,332,155,94],hood:[683,2,387,352,76,3],snout:[2,610,407,276,301,8],jaw:[788,610,99,106,522,188],tongue:[623,610,162,110,599,231]},
t8spicys:{body:[1192,2,244,367,181,234],tails:[610,2,294,435,5,16],hind:[2,557,243,329,19,369],far:[893,557,229,235,615,399],mane:[2,2,605,552,187,15],head:[248,557,286,293,544,98],jaw:[1125,557,125,147,646,245],arm:[907,2,282,385,250,317],paw:[537,557,353,277,287,582]},
t8saltys:{hull:[2,2,693,531,115,136],far:[2,536,221,366,10,376],tail:[912,536,288,275,524,142],fluke:[574,536,335,290,516,7],head:[226,536,345,326,28,9],jaw:[1203,536,282,253,28,180],fin:[698,2,399,490,348,296],blade:[1100,2,349,399,457,462]},
};

// Local coordinates are in a 576 square. Parent rotations move every socket:
// shoulder -> wrist -> claw, throat -> skull -> jaw, peduncle -> flukes.
const rad=Math.PI/180,lim=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=lim(t);return t*t*(3-2*t)};
const gate=(t,l,h)=>ease((t-l)/(h-l)),tau=Math.PI*2;
const skin=id=>{const a=new Image();a.decoding='async';a.src='art/four/'+id+'-parts45.webp';return a};
function skeleton(id){
 const look=window.yoriSkin?yoriSkin.four(id):id,chart=plates[look],tex=skin(look),bones={},out={x:288,y:288,eyeX:288,eyeY:288};
 let factor,ox,oy,mip;
 // Prepare one minified sheet outside the frame loop. Use a two-pixel
 // source gutter between body parts so downsampling cannot bleed.
 function prepare(){
  if(mip||!tex.naturalWidth)return;
  const fast=globalThis.OffscreenCanvas&&OffscreenCanvas.prototype.transferToImageBitmap;
  const m=fast?new OffscreenCanvas(1,1):document.createElement('canvas');
  m.width=tex.width/2;m.height=Math.ceil(tex.height/2);
  const g=m.getContext('2d');if(!g)return;
  g.drawImage(tex,0,0,tex.width*.5,tex.height*.5);mip=fast?m.transferToImageBitmap():m
 }
 for(const name in chart)bones[name]={};
 function bone(name,parent,x,y,angle,dx=0,dy=0,sx=1,sy=1){
  const b=bones[name],p=parent?bones[parent]:null;
  const t=angle*rad,c=Math.cos(t),s=Math.sin(t);
  b.px=x;b.py=y;
  if(p){
   const u=x-p.px+dx,v=y-p.py+dy;
   b.x=p.x+p.a*u+p.c*v;b.y=p.y+p.b*u+p.d*v;
   b.a=(p.a*c+p.c*s)*sx;b.b=(p.b*c+p.d*s)*sx;
   b.c=(p.c*c-p.a*s)*sy;b.d=(p.d*c-p.b*s)*sy;
  }else{b.x=x+dx;b.y=y+dy;b.a=c*sx;b.b=s*sx;b.c=-s*sy;b.d=c*sy}
  return b
 }
 function place(b,x,y,isEye){
  const X=b.x+b.a*(x-b.px)+b.c*(y-b.py),Y=b.y+b.b*(x-b.px)+b.d*(y-b.py);
  if(isEye){out.eyeX=X;out.eyeY=Y}else{out.x=X;out.y=Y}
 }
 function draw(c,X,Y,span,time,wind,hit,back,call,phase,fall,variant){
  const r=Math.sin(time*1.93),d=Math.sin(time*1.93-.96),p=Math.sin(time*1.93-1.68);
  const load=wind+.64*call,force=hit+.78*fall;
  const lift=Math.sin(phase*Math.PI);
  const pull=force-load,lag=back+.35*wind-.55*hit;
  // Each link is rigid. Delayed rotations keep the secondary mass moving
  // after the leading bone brakes. Never reshape the original silhouette by tint.
  if(id==='t8bitter'){
   bone('coil',null,275,478,0,0,2*r);
   bone('tip','coil',431,526,9*p-12*load+15*back);
   bone('spine','coil',230,263,2*r+10*pull,-4*d+10*force,5*d-14*load+10*force);
   bone('hood','spine',182,136,-3*d-4*load+3*lag);
   const head=bone('snout','spine',289,98,-1.7*d+5*force-5*load-7*back,8*pull,0);
   bone('jaw','snout',373,139,-7+2.4*d+13*load-6*force+8*back);
   bone('tongue','snout',402,154,7*Math.sin(time*7.4)+12*lag,0,0,.76+.23*Math.sin(time*5)+.45*force,1);
   place(head,432,163);place(head,401,111,true);
  }else if(id==='t8salty'){
   bone('hull',null,296,272,2*r+7*load-8*force+4*back,23*load-28*force+6*d,10*d-15*load+8*back);
   bone('far','hull',113,294,-7*p+11*pull);
   bone('tail','hull',479,263,4*d-5*pull+4*back);
   bone('fluke','tail',491,169,6*p+7*lag-3*force);
   const face=bone('head','hull',176,193,1.7*r+4*load-4*force);
   bone('jaw','head',165,172,1.7*d-5*load+2*force);
   bone('fin','hull',269,230,-7*d+10*load-8*force);
   bone('blade','fin',356,335,-5*p+9*lag);
   place(face,47,136);place(face,166,135,true);
  }else if(id==='t8spicy'){
   bone('body',null,220,323,-2*r-3*load+4*force,18*pull,4*r+14*load-5*force);
   bone('tails','body',171,218,6*p-10*lag+4*force);
   bone('hind','body',148,286,3*r-5*pull,-5*pull,-6*load);
   bone('far','body',435,318,-3*d+9*pull,-9*pull,0);
   bone('mane','body',361,236,1.9*d-5*load+5*force,-5*wind,3*d-12*load);
   const face=bone('head','mane',426,153,-2*r+6*force-6*load-6*back,6*pull,0);
   bone('jaw','head',465,171,-6+2*p+12*load-5*force+8*back);
   // Loaded elbow, leading shoulder, late wrist snap, then a planted paw.
   bone('arm','body',264,279,2*d-22*force+13*load+5*back,6*pull,-12*load+4*force);
   const paw=bone('paw','arm',279,422,2*d-16*load+12*force-13*back+3*variant*force,0,0,1+.09*force,1+.09*force);
   place(paw,360,507);place(face,475,136,true);
  }else{
   bone('sun',null,288,220,0,0,7*d-14*load+14*force);
   bone('tail','sun',286,357,6*p-6*pull);
   // Three wing pairs have separate downstroke phases and staggered recovery.
   const beat=Math.sin(time*2.41),open=lift*(1-gate(phase,.52,.96));
   for(let k=-1;k<=1;k+=2){
    const wing=k<0?'left':'right';
    bone(wing+'High','sun',288+66*k,205,k*(5*beat-10*load+19*force-5*back+13*open));
    bone(wing+'Low','sun',288+60*k,277,k*(6*Math.sin(time*2.41-1.55)-11*load+12*force+8*lag-11*open));
    bone(wing,'sun',288+62*k,245,k*(5*Math.sin(time*2.41-.75)-15*load+17*force+3*back));
    bone(k<0?'feetL':'feetR','sun',288+k*49,320,k*(4*d-13*load+10*force),0,10*force);
   }
   const heart=bone('chest','sun',288,267,0,0,-3*wind+2*d);
   const face=bone('crown','chest',281,197,3*r+10*load-12*force+5*back);
   place(heart,288,248);place(face,245,162,true);
  }
  factor=span/576;ox=X-span*.5;oy=Y-span*.5;
  if(tex.naturalWidth){
   c.save()
   const small=mip&&span<383,src=small?mip:tex,s=small?.5:1;
   for(const k in chart){
    const b=bones[k],v=chart[k];
    c.setTransform(b.a*factor,b.b*factor,b.c*factor,b.d*factor,ox+factor*b.x,oy+factor*b.y);
    c.drawImage(src,v[0]*s,v[1]*s,v[2]*s,v[3]*s,v[4]/1.5-b.px,v[5]/1.5-b.py,v[2]/1.5,v[3]/1.5);
   }
   c.restore()
  }
  return out
 }
 return {tex,draw,out,prepare}
}

function create(id,low,tone,light,arrival){
 const rig=skeleton(id),fire=id==='t8spicy',ice=id==='t8salty',sun=id==='t8sweet',viper=id==='t8bitter';
 const load=src=>{const im=new Image();im.decoding='async';im.src='art/'+src+'.webp';return im};
 const worn=!!window.yoriSkin?.fourOn(id);
 const marks=load('v53/sigil'+(worn?'-'+id:'')),stone=load('fx/wp-slingrock');
 let sky=arrival?load('v53/'+(worn&&(fire||sun)?'sea100':fire?'realm0':ice?'sea100':'realm1')):null;
 // Reuse the same glint at all scales, even on the low preset.
 const spark=document.createElement('canvas');spark.width=spark.height=128;
 const pen=spark.getContext('2d'),wash=pen.createRadialGradient(64,64,0,64,64,64);
 for(const [p,col] of [[0,'#ffffff'],[.1,'#ffffed'],[.22,light],[.42,tone+'93'],[1,tone+'00']])wash.addColorStop(p,col);
 pen.fillStyle=wash;pen.fillRect(0,0,128,128);
 function glint(c,x,y,r,h=r){
  if(r>0&&h>0)c.drawImage(spark,x-r,y-h,r*2,h*2)
 }
 function art(c,k,x,y,w,h,rot=0,flip=1){
  if(!marks.naturalWidth||w<1||h<1)return;
  c.save();c.translate(x,y);c.rotate(rot);c.scale(flip,1);
  c.drawImage(marks,(k%4)*256+1,(k>>2)*256+1,254,254,-w*.5,-h*.5,w,h);c.restore()
 }
 function bits(c,x,y,h,p,num,hot){
  for(let j=0;j<num;j++){
   const a=j*2.39996,d=h*(.28+(j*13%17)/20)*Math.sqrt(p);
   const edge=hot&&h>150&&j%3===0;
   const X=x+d*Math.cos(a)+(edge?Math.sign(Math.cos(a))*h*.31:0),Y=y-Math.abs(Math.sin(a))*d+h*.74*p*p;
   const z=h*(.03+.09*((j*7)%23)/23)*(1-.56*p);
   if(j%3===0&&hot&&stone.naturalWidth){
    c.save();c.translate(X,Y);c.rotate(a+7*p);c.drawImage(stone,55,75,26,25,-z*.43,-z*.46,z*.86,z*.92);c.restore()
   }else{
    c.save();c.translate(X,Y);c.rotate(Math.atan2(Y-y,X-x));glint(c,0,0,z*1.2,z*.18);c.restore()
   }
  }
 }
 function attack(c,h,x0,y0,x,y,pre,t,side){
  const q=pre?gate(t,.38,1):1,f=pre?1:1-gate(t,.12,.95);
  const a=Math.atan2(y-y0,x-x0),len=Math.hypot(y-y0,x-x0);
  const r=h*(pre?.04+.083*t:.124*f);
  c.save();c.translate(x0,y0);c.rotate(a);
  glint(c,0,0,r);
  if(q>0){
   const end=q*len,tail=pre?0:len*gate(t,.06,.6),w=end-tail;
   c.globalAlpha=f;
   if(fire){
    for(let i=-1;i<=1;i++){
     const bend=(i*.071+.094*side)*h*q;
     const front=i*h*.024*q;
     c.beginPath();c.moveTo(tail,i*.023*h);
     c.quadraticCurveTo((end+tail)*.5,bend,end,front);
     c.strokeStyle=worn?tone+'6b':'#b81c046b';c.lineWidth=h*.034*f;c.stroke();
     c.strokeStyle=worn?(i?tone:light):i?'#ff721c':'#ffae26';c.lineWidth=h*.016*f;c.stroke();
     c.strokeStyle='#fffaaf';c.lineWidth=h*.006*f;c.stroke()
    }
    art(c,10,end-h*.073,0,h*.28,h*.175,0,-1)
   }else if(ice){
    const z=h*.21*q*f;
    art(c,11,tail+w*.52,0,w*1.11,z);
    glint(c,tail+w*.5,0,w*.6,z*.23)
   }else{
    for(let i=-1;i<=1;i+=2){
     const high=i*Math.min(len*.22,h*.16)*side;
     const b=high*q*(1-q)*2,m=high*(1-(pre?0:t));
     c.beginPath();c.moveTo(tail,0);c.quadraticCurveTo((tail+end)*.5,m*q,end,b);
     c.lineWidth=h*.025*f;c.strokeStyle=tone+'8d';c.stroke();
     c.lineWidth=h*.009*f;c.strokeStyle=light;c.stroke();
     c.lineWidth=h*.003*f;c.strokeStyle='#fff';c.stroke();
     art(c,sun?5:6,end-h*.048,b,h*.22,h*.095,-.51-Math.atan2(m-b,Math.max(w*.5,1)))
    }
   }
   glint(c,end,0,h*.105*q*f)
  }
  c.restore();
  if(pre)return;
  c.save();c.globalAlpha=1-gate(t,.36,1);
  const z=h*(.25+.22*gate(t,0,.52));
  if(fire)art(c,9,x,y,z,z,.22*side,side);
  if(ice)art(c,2,x,y,z,z*.86,.4*t,side);
  if(sun)art(c,4,x,y,z*.8,z*1.24,.15*side);
  if(viper)art(c,6,x,y,z,z,t*2.4,side);
  glint(c,x,y,h*.16*f);glint(c,x,y,h*.36*f,h*.023*f);
  bits(c,x,y,h*.32,t,low?7:15,fire||viper);
  c.restore()
 }
 function storm(c,H,X,Y,t,bright){
  const step=Math.floor(t*18);
  for(let side=-1;side<=1;side+=2){
   c.save();c.translate(X+side*H*.38,Y);c.scale(side*H,H);
   c.globalAlpha*=bright*(.71+.28*Math.sin(43*t+side));
   c.beginPath();
   let x=0,y=-.19;
   c.moveTo(x,y);
   for(let j=1;j<=24;j++){
    const n=j/24;x=.73*n+.066*Math.cos(j*12.37+side+step*2)+.034*Math.cos(5.4*j+step);
    y=-.19+n*.66+.052*Math.sin(1.71*j+step);
    c.lineTo(x,y)
   }
   c.strokeStyle=tone+'69';c.lineWidth=.022;c.stroke();
   c.strokeStyle=light;c.lineWidth=.007;c.stroke();
   c.strokeStyle='#fff';c.lineWidth=.0026;c.stroke();
   c.restore()
  }
 }
 function enter(c,W,H,t,endX,endD){
  const out=gate(t,.715,1),rise=gate(t,.076,.53),slam=gate(t,.39,.53);
  const recoil=gate(t,.53,.64)*(1-gate(t,.64,.8)),pulse=1-gate(t,.54,.74);
  const k=1-out,quake=H*.028*Math.sin(126*t)*slam*pulse;
  const X=W*.5+(endX-W*.5)*out+k*H*(ice?.29:fire?-.18:viper?-.12:0)*(1-rise);
  const Y=H*.5+quake+k*H*(ice?.93*(1-rise)-.12*rise+.14*slam:fire?-.87*(1-rise)+.08*slam: sun?-.21*(1-rise):.62*(1-rise)+.065*slam);
  const D=H*(.61+.52*rise+(ice?.15:0)+.08*slam-.095*recoil-.204*gate(t,.544,.716))*k+endD*out;
  const open=gate(t,0,.11),glow=gate(t,.08,.39),burst=lim((t-.492)/.425);
  c.save();c.globalAlpha=open*(1-gate(t,.73,.97));
  c.fillStyle='#060716';c.fillRect(0,0,W,H);
  if(sky?.naturalWidth){
   const w=Math.max(W,H*sky.width/sky.height)*(1.23-.22*rise),h=w*sky.height/sky.width;
   c.drawImage(sky,(W-w)*.5,(H-h)*.54+quake,w,h)
  }
  c.fillStyle=worn&&fire?'#02261f90':worn&&ice?'#3a062ca0':worn&&viper?'#3a120480':fire?'#29031960':ice?'#001c47a1':sun?'#260c3188':'#18002cb5';c.fillRect(0,0,W,H);
  const cy=H*(sun?.39:viper?.62:.61);
  c.save();c.translate(X,cy);
  c.globalCompositeOperation='lighter';
  c.globalAlpha*=glow;
  glint(c,0,0,H*1.17,H*.84);
  const R=H*(.32+.23*rise+.13*slam);
  for(let j=0;j<(low?14:28);j++){
   c.rotate(2.39996+.002*t);glint(c,R*1.07,0,R*(.74+j%5*.17),R*(j%4===0?.039:.008))
  }
  c.restore();
  if(ice||viper)storm(c,H,X,H*.32,t,gate(t,.18,.34)*(1-gate(t,.56,.73)));
  // Eclipse, gate, breaking wave or volcanic upthrust at different depths.
  if(sun||viper){
   c.save();c.translate(X,cy);if(viper)c.scale(1.24,.46+.21*(1-rise));
   c.rotate(.9*t);const radius=H*(.11+.31*glow+.13*slam);
   const disc=c.createRadialGradient(0,0,radius*.33,0,0,radius*.9);
   disc.addColorStop(0,'#0b021c');disc.addColorStop(.72,worn?(sun?'#2a2068':'#6b1d18'):sun?'#642227':'#281456');disc.addColorStop(1,tone);
   c.fillStyle=disc;c.beginPath();c.arc(0,0,radius*.87,0,tau);c.fill();
   c.lineWidth=H*.005;c.strokeStyle='#fff5bd';c.stroke();
   for(let j=0;j<3;j++){
    c.rotate(-1.17*t);c.strokeStyle=j===1?light:tone;c.lineWidth=H*(j===1?.006:.002);
    const r=radius*(1+j*.17);
    c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    c.beginPath();
    for(let n=0;n<48;n++){
     c.rotate(tau/48);
     if(n%4===0)glint(c,0,r,r*(n%12?.023:.071),r*.095);
     c.moveTo(0,r);c.lineTo(0,r*(n%4?.975:.9));
     if(j===2&&n%4===0){c.moveTo(-.069*r,r);c.lineTo(0,r*1.13);c.lineTo(.069*r,r)}
    }
    c.lineWidth=.003*H;c.stroke()
   }
   c.restore();
   if(viper){glint(c,X,cy,H*1.05,H*.082);glint(c,X,cy,H*.092,H*.83)}
  }else for(const side of [-1,1]){
   art(c,ice?2:0,X+side*H*(.3+.46*rise),H*(.94-.31*rise)+quake,H*1.18,H*1.05,-side*.17,side)
  }
  c.restore();
  // Shoulder and neck lead. The flukes, feather fans and mane settle later.
  const tension=gate(t,.1,.34)*(1-gate(t,.355,.54));
  c.save();c.globalAlpha=gate(t,.092,.22);
  const o=rig.draw(c,X,Y,D,3.8*t,tension,.89*slam*pulse,recoil,.36*tension,t,0,1);
  c.restore();
  const eyeX=X+D*(o.eyeX/576-.5),eyeY=Y+D*(o.eyeY/576-.5);
  c.save();c.globalAlpha=k*open;
  if(t<.48){
   const b=gate(t,.17,.31)*(1-gate(t,.34,.48));
   c.fillStyle='rgba(3,1,18,'+(.53*(1-rise))+')';c.fillRect(0,0,W,H);
   glint(c,eyeX,eyeY,H*.13*b);glint(c,eyeX,eyeY,H*.54*b,H*.016*b)
  }
  const floor=H*.87+quake;
  if(fire&&burst)art(c,0,X+.125*D,floor-.065*H,H*(.53+burst),H*.53*pulse);
  if(ice||viper)for(const side of [-1,1]){
   art(c,ice?2:6,X+side*H*(.37+.53*slam),H*(.91+.26*burst),H*.93,H*((ice?.6:.36)-.28*burst),side*.13,-side)
  }
  if(sun&&burst)for(const side of [-1,1])art(c,5,X+side*H*(.61+burst),H*.6,H*.63,H*.61,-side*.36,side);
  if(burst){
   c.save();c.globalAlpha*=1-gate(burst,.19,.96);
   const size=H*(.18+1.46*Math.sqrt(burst));
   c.strokeStyle=light;c.lineWidth=H*.022*(1-burst);c.beginPath();c.ellipse(X,floor,size,size*.17,0,0,tau);c.stroke();
   glint(c,X,floor,size*1.6,H*.083*(1-burst));
   bits(c,X,floor,H*1.18,burst,low?20:48,fire||viper);c.restore()
  }
  for(let j=0;j<(low?14:37);j++){
   const l=(.36*t*(1+j%4)+j*.618)%1;
   const x=X+W*.49*Math.sin(j*29.753)*(1.21-l*.32),y=H*(1-l);
   const z=H*(.007+.005*(j%4));
   glint(c,x,y,z*.52,z*2.8)
  }
  const flash=gate(t,.474,.505)*(1-gate(t,.505,.581));
  if(flash&&impactPrefs.flash){c.globalAlpha*=.56*flash;c.fillStyle='#fff8de';c.fillRect(0,0,W,H)}
  c.restore()
 }
 return { ...rig,attack,enter,release(){sky=null} }
}

return {create,gate}
})();
