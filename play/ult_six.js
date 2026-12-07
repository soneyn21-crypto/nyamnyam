(function(root){
"use strict";
const clamp=x=>Math.max(0,Math.min(1,x));
const finite=x=>Number.isFinite(x);
const pos=a=>a&&finite(a.x)&&finite(a.y)?{x:a.x,y:a.y}:null;
const colors={sakura:"#ff9ecf",obsidian:"#ff8056",abyss:"#8aeaff",snow:"#c8fbff",jelly:"#d2a8ff",rainbow:"#ffe2a2"};
function limit(event){
  return event?.kind==="bless"?(event.center&&finite(event.radius)&&event.radius>0||event.allies.length):event?.kind==="judg"&&event.hits.length>0;
}
function makeEvent(route,impact){
  if(!route?.motif||!impact||typeof impact.id!=="string"||!impact.id||!finite(impact.at))return null;
  if(route.event==="judg"){
    const raw=Array.isArray(impact.targets)?impact.targets:[];
    if(raw.length<1||raw.length>3||raw.some(x=>!pos(x)||typeof x.id!=="string"||!x.id)
       ||new Set(raw.map(x=>x.id)).size!==raw.length)return null;
    return {kind:"judg",route,id:impact.id,at:impact.at,hits:raw.map(x=>({...pos(x),boss:x.boss===true,id:x.id}))};
  }
  if(route.event==="bless"){
    const allies=Array.isArray(impact.allies)?impact.allies:[];
    if(allies.some(x=>!pos(x)||typeof x.id!=="string"||!x.id)||new Set(allies.map(x=>x.id)).size!==allies.length)return null;
    return {kind:"bless",route,id:impact.id,at:impact.at,center:pos(impact.center),radius:impact.radius,
      allies:allies.map(x=>({...pos(x),id:x.id})),buffUntil:finite(impact.buffUntil)?impact.buffUntil:impact.at+8};
  }
  return null;
}
function stamp(c,img,cell,x,y,w,h=w,alpha=1){
  if(!img?.naturalWidth||alpha<=0)return;
  const sw=img.naturalWidth/3,sh=img.naturalHeight;
  c.save();c.globalAlpha*=clamp(alpha);
  c.drawImage(img,cell*sw,0,sw,sh,x-w/2,y-h/2,w,h);c.restore();
}
function ring(c,x,y,r,color,alpha,wide){
  c.save();c.globalAlpha*=clamp(alpha);c.strokeStyle=color;c.lineWidth=wide;
  c.beginPath();c.ellipse(x,y,r,r*.55,0,0,Math.PI*2);c.stroke();c.restore();
}
function dust(c,x,y,t,r,color,low,angle=0){
  c.save();c.fillStyle=color;c.globalAlpha*=clamp((1-t)*.75);
  for(let i=0;i<(low?6:18);i++){
    const a=i*2.39996+angle,g=(.2+.8*(i%5)/4)*t*r;
    c.beginPath();c.arc(x+Math.cos(a)*g,y+Math.sin(a)*g*.65,1.2+(i%3)*.35,0,Math.PI*2);c.fill();
  }
  c.restore();
}
function draw(c,e,now,img,low=false){
  const dt=now-e.at, r=e.route, color=colors[r.motif];
  if(dt<-.18||dt>=.72)return false;
  const pre=dt<0, tail=dt>=.5, p=clamp(dt/.5), q=clamp((dt-.5)/.22);
  if(e.kind==="judg"){
    for(const h of e.hits){
      const s=h.boss?1.38:1, dim=90*s;
      if(pre){
        const lead=1+dt/.18;
        ring(c,h.x,h.y,11+12*lead,color,.22*lead,1.4);
        stamp(c,img,0,h.x,h.y-49,dim*.66,dim*.66,lead*.48);
      }else if(!tail){
        // The first post-cast draw has every exact contact ring at full strength.
        stamp(c,img,0,h.x,h.y-(1-p)*54,dim,dim,Math.max(0,1-p*1.35));
        stamp(c,img,1,h.x,h.y,dim*(.78+p*.55),dim*(.65+p*.23),1-p*.86);
        ring(c,h.x,h.y,12*s+p*23,color,1-p,2.1);
      }else{
        if(!low)stamp(c,img,2,h.x,h.y-10,dim*1.12,dim*1.12,(1-q)*.74);
        dust(c,h.x,h.y,q,dim*.54,color,low);
      }
    }
  }else{
    if(pre){
      for(const h of e.allies.slice(0,low?4:12))stamp(c,img,0,h.x,h.y-19,47,47,(1+dt/.18)*.62);
    }else if(!tail){
      if(p<.64)for(const h of e.allies.slice(0,low?4:12))stamp(c,img,0,h.x,h.y-23-p*14,47,47,.64*(1-p));
      if(!e.center||!finite(e.radius)||e.radius<=0)return true;
      const rad=e.radius*(.38+p*.62);
      stamp(c,img,1,e.center.x,e.center.y,Math.min(2*e.radius+26,272)*(.74+p*.26),Math.min(2*e.radius+26,272)*(.74+p*.26),1-p*.5);
      ring(c,e.center.x,e.center.y,rad,color,1-p*.79,2.8);
    }else{
      if(!e.center||!finite(e.radius)||e.radius<=0)return true;
      if(!low)stamp(c,img,2,e.center.x,e.center.y,Math.min(e.radius*1.8,215),Math.min(e.radius*1.8,215),(1-q)*.62);
      dust(c,e.center.x,e.center.y,q,e.radius,color,low,.4);
    }
  }
  return true;
}
function createLayer(registry,legacyFx,asset){
  const index=new Map(registry.units.map(u=>[u.id,u.routes])), old=[];
  const active=[], buffs=new Map(), seen=new Map();
  let usage=0,peak=0;
  function sweep(now){
    for(let i=active.length-1;i>=0;i--)if(now>=active[i].at+.72)active.splice(i,1);
    for(let i=old.length-1;i>=0;i--)if(now>=old[i].startAt+old[i].duration+legacyFx.tail)old.splice(i,1);
    for(const [k,v] of buffs)if(now>=v.until)buffs.delete(k);
    for(const [k,v] of seen)if(now>=v)seen.delete(k);
  }
  function room(now,low){sweep(now);return active.length+old.length<(low?4:12)}
  function lookup(unit,skill){
    return index.get(unit)?.find(r=>r.event===skill?.e&&r.kind===skill?.k&&r.name===skill?.n)??null;
  }
  function enqueue(route,p,now,low){
    if(!route||route.integration!=="decorations-only"||route.motif||
      ![p.visualStart,p.visualDuration,p.retireAt??p.visualStart+p.visualDuration].every(finite)||
      p.visualDuration<=0||(p.retireAt??p.visualStart+p.visualDuration)<p.visualStart+p.visualDuration||!room(now,low))return false;
    const duration=Math.max(.08,(p.retireAt??p.visualStart+p.visualDuration)-p.visualStart);
    if(!legacyFx.themes[route.family]||![p.x,p.y,now].every(finite)||now>=p.visualStart+duration+legacyFx.tail)return false;
    old.push({family:route.family,x:p.x,y:p.y,startAt:p.visualStart,duration,size:p.size});
    peak=Math.max(peak,active.length+old.length);return true;
  }
  function cast(route,p,now,low){
    if(!route?.motif||!finite(now))return false;
    const event=makeEvent(route,p);
    if(!event||!limit(event)||now<event.at-.18||now>=event.at+.72||seen.has(event.id)||!room(now,low))return false;
    active.push(event);seen.set(event.id,Math.max(now,event.at)+9);
    if(event.kind==="bless")for(const point of event.allies.slice(0,low?4:12)){
      buffs.set(point.id,{...point,motif:route.motif,at:event.at,until:event.buffUntil,atlas:route.atlas});
      if(buffs.size>12)buffs.delete(buffs.keys().next().value);
    }
    peak=Math.max(peak,active.length+old.length);return true;
  }
  function render(c,now,low=false,resolveAlly){
    sweep(now);let n=0;
    const cap=low?4:12;
    for(const b of [...buffs.values()].slice(-cap)){
      if(now<b.at+.5)continue;
      const q=resolveAlly?pos(resolveAlly(b.id)):b;
      if(!q)continue;
      stamp(c,asset(b.atlas),0,q.x,q.y-14,26,26,.22+Math.sin(now*3)*.06);
    }
    for(const e of active){
      if(n>=cap)break;
      n+=Number(draw(c,e,now,asset(e.route.atlas),low));
    }
    for(const e of old){
      if(n>=cap)break;
      n+=Number(legacyFx.draw(c,{...e,elapsed:now-e.startAt,low}));
    }
    usage=n;
    return usage;
  }
  return {lookup,enqueue,cast,drawBackground:render,stats:()=>({active:active.length,old:old.length,buffs:buffs.size,peak,drawn:usage}),
    clear(){old.length=0;active.length=0;seen.clear();buffs.clear()}};
}
const api={makeEvent,draw,createLayer};
if(typeof module==="object"&&module.exports)module.exports=api;else root.UltimateSix=api;
})(globalThis);
