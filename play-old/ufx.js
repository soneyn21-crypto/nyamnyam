/* 궁극기 타격 연출 레이어 (Codex 크라켄 시험판 ultimate-fx.js 원본, v105c에 연결). 판정과 무관한 그리기 전용 */
/* Canvas 2D visual layer. Elapsed time is measured from the existing impact. */
(function (root) {
  "use strict";
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => { x = clamp(x); return x*x*(3-2*x); };
  const TAU = Math.PI*2;
  const profiles = {
    kraken: {light:"#bbfff7", bright:"#35e7dc", deep:"#276cce", rim:"#a678ff"},
    azure: {light:"#e6ffff", bright:"#60edff", deep:"#3468e0", rim:"#ffd484"},
    chili: {light:"#fff1c5", bright:"#ff9736", deep:"#ac3029", rim:"#ffc458"},
    whiteTiger: {light:"#ffffff", bright:"#c7edff", deep:"#526ce2", rim:"#e1cafa"},
    yellowDragon: {light:"#fff7ce", bright:"#ffd854", deep:"#ca702d", rim:"#faab64"}
  };
  const timing = Object.freeze({lead:.18, impactInterval:.18, core:.5, tail:.22, coreSize:160});

  function sprite(ctx, image, x, y, box) {
    const w = image.naturalWidth || image.width;
    const h = image.naturalHeight || image.height;
    if (!w || !h) return;
    const k = box/Math.max(w,h);
    ctx.drawImage(image,x-w*k/2,y-h*k/2,w*k,h*k);
  }
  function basePose(t, size=timing.coreSize) {
    const p=Math.min(1,t/.22), k=t/timing.core;
    return {
      p, size:size*(p<1 ? .35+.8*(1-(1-p)**3)+.12*Math.sin(p*Math.PI) : 1+.03*Math.sin(t*9)),
      alpha:k>.7 ? clamp(1-(k-.7)/.3) : 1
    };
  }
  function core(ctx,image,x,y,t,size,low,clip) {
    const pose=basePose(t,size);
    ctx.save();
    if (clip) clip(ctx,pose);
    ctx.globalAlpha=pose.alpha;
    sprite(ctx,image,x,y,pose.size);
    if (!low && pose.p<1) {
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=(1-pose.p)*.6;
      sprite(ctx,image,x,y,pose.size*1.08);
    }
    ctx.restore();
  }
  function drawImpactRings(ctx,x,y,t) {
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    for (const [color,radius,duration,width] of [["#2fe0d0",85,.4,6],["#7a4bff",55,.35,4]]) {
      if (t<0 || t>=duration) continue;
      const k=t/duration;
      ctx.globalAlpha=1-k;
      ctx.strokeStyle=color;
      ctx.lineWidth=width*(1-k)+1;
      ctx.beginPath();
      ctx.arc(x,y,radius*(.15+.85*Math.sqrt(k)),0,TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function ellipse(ctx,x,y,rx,ry,turn,start,end) {
    ctx.beginPath();
    ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),turn,start,end);
  }
  function activity(t) {
    return t<0 ? smooth((t+timing.lead)/.13) :
      t<.16 ? 1 : (t<.34 ? 1-.65*smooth((t-.16)/.18) : .35+.35*Math.sin(Math.PI*smooth((t-.34)/.38)));
  }
  function surf(ctx,x,y,t,scale,palette,low,front) {
    const a=activity(t)*(1-smooth((t-.51)/timing.tail));
    if (a<=0) return;
    const release=smooth((t+.14)/.17);
    const drain=smooth((t-.38)/.29);
    const radius=(37+26*release-25*drain)*scale;
    ctx.save();
    if (!front) {
      ctx.fillStyle=palette.deep;
      ctx.globalAlpha=.22*a;
      ellipse(ctx,x,y,radius,15*scale,0,0,TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation="lighter";
    for (let i=0;i<(low?1:3);i++) {
      const r=radius*(1+i*.18);
      ctx.strokeStyle=i===0?palette.light:i===1?palette.bright:palette.deep;
      ctx.globalAlpha=a*(i===0?.75:.44);
      ctx.lineWidth=(i===0?2:1.4)*scale;
      const drift=low?0:Math.sin(t*11+i)*.19;
      ellipse(ctx,x,y,r,15*scale*(1+i*.19),0,(front?0:Math.PI)+drift,(front?Math.PI:TAU)+drift);
      ctx.stroke();
    }
    if (front && !low) {
      for (let i=0;i<12;i++) {
        const dt=t-(i%4)*.014;
        if (dt<0 || dt>.31) continue;
        const side=i%2?-1:1;
        const vx=61+(i*23)%118, vy=65+(i*19)%118;
        const px=x+side*(radius*.23+vx*dt*scale);
        const py=y+(6-vy*dt+290*dt*dt)*scale;
        ctx.globalAlpha=.85*(1-dt/.32);
        ctx.fillStyle=i%3?palette.light:palette.bright;
        ellipse(ctx,px,py,(1.5+i%3*.43)*scale,(2.6+i%4*.4)*scale,side*.3,0,TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function rift(ctx,x,y,t,scale,palette,low) {
    const a=activity(t)*(1-smooth((t-.45)/.25));
    const opening=smooth((t+.175)/.17)*(1-smooth((t-.35)/.34));
    if (a<=0 || opening<=0) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.16);
    ctx.globalAlpha=.58*a;
    ctx.fillStyle="#121429";
    ellipse(ctx,0,0,64*opening*scale,66*scale,0,0,TAU);
    ctx.fill();
    ctx.globalCompositeOperation="lighter";
    for (let i=0;i<(low?1:3);i++) {
      ctx.globalAlpha=a*(i===0?.86:.29);
      ctx.strokeStyle=i===0?palette.light:i===1?palette.rim:palette.deep;
      ctx.lineWidth=(i===0?1.8:2.8+i)*scale;
      ctx.beginPath();
      const n=low?12:30;
      for (let j=0;j<=n;j++) {
        const q=j/n*TAU;
        const serration=1+.065*Math.sin(q*11+t*16)+.04*Math.sin(q*19);
        const xx=64*scale*opening*Math.cos(q)*serration;
        const yy=(64+i*2)*scale*Math.sin(q)*serration;
        if (j===0) ctx.moveTo(xx,yy); else ctx.lineTo(xx,yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function waterClip(ctx,x,line,scale) {
    ctx.beginPath();
    ctx.moveTo(x-210*scale,line-250*scale);
    ctx.lineTo(x+210*scale,line-250*scale);
    ctx.lineTo(x+210*scale,line);
    ctx.quadraticCurveTo(x+60*scale,line+9*scale,x,line+2*scale);
    ctx.quadraticCurveTo(x-110*scale,line-8*scale,x-210*scale,line);
    ctx.closePath();
    ctx.clip();
  }
  function draw(ctx,{image,x,y,elapsed:t,mode="water",size=timing.coreSize,
                     low=false,palette=profiles.kraken,decorations=true}) {
    if (t<-timing.lead || t>=timing.core+timing.tail || !image) return;
    if (mode==="legacy") {
      if (t>=0 && t<timing.core) core(ctx,image,x,y,t,size,low);
      return;
    }
    const scale=size/timing.coreSize;
    const surface=y+47*scale;
    const intro=smooth((t+timing.lead)/timing.lead);
    if (decorations && mode==="water") surf(ctx,x,surface,t,scale,palette,low,false);
    if (decorations && mode==="rift") rift(ctx,x,y,t,scale,palette,low);
    if (t<0) {
      ctx.save();
      ctx.globalAlpha=intro;
      if (mode==="water") waterClip(ctx,x,surface,scale);
      if (mode==="rift") {
        ellipse(ctx,x,y,36*intro*scale,50*intro*scale,-.14,0,TAU);
        ctx.clip();
      }
      sprite(ctx,image,x,y+(mode==="water"?(1-intro)*67*scale:0),size*(.30+.05*intro));
      ctx.restore();
    } else if (t<timing.core) {
      if (mode==="water" && t>.36) {
        const sub=smooth((t-.36)/.14);
        core(ctx,image,x,y+sub*37*scale,t,size,low,c=>waterClip(c,x,surface+30*scale*(1-sub),scale));
      } else if (mode==="rift" && t>.36) {
        const close=1-smooth((t-.36)/.14);
        core(ctx,image,x,y,t,size,low,c=>{
          ellipse(c,x,y,(91*close+1)*scale,(94*close+1)*scale,-.14,0,TAU);
          c.clip();
        });
      } else {
        core(ctx,image,x,y,t,size,low);
      }
    }
    if (decorations && mode==="water") surf(ctx,x,surface,t,scale,palette,low,true);
  }
  root.UltimateFX=Object.freeze({draw,drawImpactRings,basePose,profiles,timing});
})(globalThis);
