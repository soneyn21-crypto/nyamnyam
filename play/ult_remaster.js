(function (root) {
  "use strict";
  const PI=Math.PI, TAU=PI*2;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
  const themes={
    water:["해양","#68ebf5","#287cde"],
    fire:["화염","#ffcb67","#ff5429"],
    lightning:["번개","#edeeff","#8b83ff"],
    ice:["빙결","#daffff","#65a9f7"],
    holy:["신성","#fff2aa","#ffbf4c"],
    space:["공간","#e1afff","#764ce6"],
    earth:["대지","#edc087","#9d6848"],
    nature:["자연","#c9f591","#65c976"],
  };
  const rounds=(c,x,y,w,h,start=0,end=TAU)=>{
    c.beginPath();c.ellipse(x,y,Math.max(.1,w),Math.max(.1,h),0,start,end);c.stroke();
  };
  const trace=(c,pts)=>{
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke();
  };
  const motifs={
    water(c,k,end,low,time){
      const r=end?61-31*k:22+39*k;
      for(let i=0;i<(low?1:3);i++)rounds(c,0,39,r+10*i,9+4*i,time*(1.8+i),time*(1.8+i)+PI*1.6);
      if(!low)for(let i=0;i<8;i++){
        const d=(i%2?1:-1)*(22+k*(32+i*2)), y=39-85*k+75*k*k;
        rounds(c,d,y+(i%4)*4,1.7,3.5);
      }
    },
    fire(c,k,end,low,time){
      const n=low?3:8;
      for(let i=0;i<n;i++){
        const x=(i/(n-1)-.5)*(95+20*k), y=47-(end?81*k:46*k);
        c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(x+Math.sin(time*16+i)*16,y-14,x+(i%2?8:-8),y-17-(i%3)*9);c.stroke();
      }
      if(!end)rounds(c,0,44,22+37*k,9+3*k,PI,TAU);
    },
    lightning(c,k,end,low,time){
      for(let i=0;i<(low?1:3);i++){
        const side=i%2?-1:1, x=side*(23+i*17), y=end?-40*k:43-116*k;
        trace(c,[x*.45,y-45,x+12,y-24,x-8,y-14,x+15,y-7,x*.6,42]);
      }
      if(!low)trace(c,[-43,42,-11,30,0,42,17,34,42,43]);
    },
    ice(c,k,end,low){
      const n=low?4:7;
      for(let i=0;i<n;i++){
        const x=(i/(n-1)-.5)*105, y=43+(end?28*k:0);
        const h=(24+(i%3)*10)*(end?1-k:k);
        trace(c,[x-6,y,x-3,y-h*.73,x+1,y-h,x+7,y-h*.49,x+5,y,x-6,y]);
      }
      if(end&&!low)rounds(c,0,44,17+50*k,7+4*k);
    },
    holy(c,k,end,low){
      const lift=end?-68*k:42-75*k;
      rounds(c,0,lift,22+30*k,7+3*k);
      if(!low)rounds(c,0,lift-6,13+24*k,4+2*k);
      const n=low?3:7;
      for(let i=0;i<n;i++){
        const x=(i/(n-1)-.5)*84;
        trace(c,[x,lift+11,x*(.7+.25*k),lift+31+13*k]);
      }
    },
    space(c,k,end,low,time){
      const grow=end?1-k:k;
      c.save();c.rotate(-.32+time*.32);
      rounds(c,0,0,6+52*grow,52*grow,0,PI*1.65);
      if(!low){
        rounds(c,0,0,12+58*grow,56*grow,PI*.12,PI*1.9);
        trace(c,[-50*grow,-20,0,-5,-16,14,44*grow,27]);
      }
      c.restore();
    },
    earth(c,k,end,low){
      const n=low?3:6;
      for(let i=0;i<n;i++){
        const x=(i/(n-1)-.5)*115, h=(12+(i%3)*7)*k;
        const y=45+(end?21*k:0);
        trace(c,[0,45,x*.48,32+i%3*6,x,y]);
        if(!low)trace(c,[x-7,y,x-6,y-h,x+3,y-h-4,x+8,y]);
      }
    },
    nature(c,k,end,low,time){
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(side*6,44);c.bezierCurveTo(side*52,52,
          side*(60+8*k),15,side*(30+34*k),41-95*(end?1-k:k));c.stroke();
        if(!low)for(let i=0;i<4;i++){
          const x=side*(30+i*7),y=39-i*13+(end?k*20:-k*6);
          rounds(c,x+Math.sin(time*10+i)*4,y,5.5,2.4);
        }
      }
    },
  };
  const lead=.18, tail=.22;
  function draw(ctx,{family,x,y,elapsed,duration=.55,size=160,low=false}) {
    const theme=themes[family];
    if(!theme || !Number.isFinite(elapsed) || elapsed < -lead || elapsed>=duration+tail) return false;
    const end=elapsed>=duration;
    // No additions from the existing visual's first frame until its last.
    if(elapsed>=0&&!end)return false;
    const k=clamp(end?(elapsed-duration)/tail:(elapsed+lead)/lead);
    const opacity=end?(1-smooth(k))*.64:Math.sin(k*PI)*.86;
    if(opacity<=0)return false;
    ctx.save();
    try{
      ctx.translate(x,y);
      const scale=Math.min(1.55,Math.max(.35,size/160));
      ctx.scale(scale,scale);
      ctx.globalAlpha*=opacity;
      ctx.globalCompositeOperation="source-over";
      ctx.lineWidth=low?1.8:1.75;
      ctx.lineCap="round";ctx.lineJoin="round";
      ctx.strokeStyle=end?theme[2]:theme[1];
      motifs[family](ctx,k,end,low,elapsed);
    }finally{ctx.restore()}
    return true;
  }
  function createQueue(){
    const active=[];
    const normalMax=12, lowMax=4;
    return {
      limits:{normalMax,lowMax},
      add(event,now,low=false){
        if(!event || !themes[event.family] || ![event.x,event.y,event.startAt,now].every(Number.isFinite))return false;
        const duration=Number.isFinite(event.duration)?Math.max(.08,event.duration):.55;
        if(now>=event.startAt+duration+tail||active.length>=(low?lowMax:normalMax))return false;
        active.push({...event,duration});
        return true;
      },
      render(ctx,now,low=false){
        let drawn=0;
        for(let i=0;i<active.length;){
          const ev=active[i],elapsed=now-ev.startAt;
          if(elapsed>=ev.duration+tail){active.splice(i,1);continue}
          if(drawn<(low?lowMax:normalMax)&&draw(ctx,{...ev,elapsed,low}))drawn++;
          i++;
        }
        return drawn;
      },
      size:()=>active.length,
      clear:()=>{active.length=0}
    };
  }
  root.UltimateRemaster=Object.freeze({themes,draw,createQueue,lead,tail});
})(globalThis);
