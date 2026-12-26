// One combat record per guardian. Gameplay advances only in tick(s,dt).
window.divinity41=(()=>{
 const defs={
  t8bitter:['천공 포식','#b280ff',.736,.269,-1],
  t8salty:['심해의 뇌옥','#4fe3ff',.144,.33,1],
  t8spicy:['대지 분쇄','#ff5012',.535,.846,-1],
  t8sweet:['일식 심판','#ffbb26',.50,.43,1]
 };
 // 스킨을 입으면 이름, 필살기 이름, 색, 효과 그림이 함께 바뀐다
 const base={defs:{},actions:{},colors:{}};
 function dress(id,s){
  if(!base.defs[id])Object.assign(base.defs,{[id]:defs[id]}),base.actions[id]=actions[id],base.colors[id]=colors[id];
  const d=base.defs[id];defs[id]=s?[s.blow,s.color,...d.slice(2)]:d;
  actions[id]=s?[s.blow,base.actions[id][1]]:base.actions[id];colors[id]=s?s.light:base.colors[id];
 }
 const nameOf=id=>window.yoriSkin?.fourOn(id)?.name||nyamSys.byId[id].name;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let active=null,unit,layer,fx,observer,atlas,mist;
 const schools={t8bitter:'magic',t8salty:'lightning',t8spicy:'fire',t8sweet:'holy'};

 // Use the actual contain rectangle. Re-layout only at resize, never at impact.
 function size(width,height){
  if(!fx||!width||!height)return;
  const cap=globalThis.stdPower?.low?Math.round(512*(battleScene.fxScale||1)):1280;
  view.fieldW=width;view.fieldH=height;view.fxCap=cap;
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
  const img=el('img','width:56%;height:94%;object-fit:contain;position:absolute;left:1%;top:3%');img.src=icon(id);img.alt=nameOf(id);
  const s=el('div','position:absolute;inset:0 3% 0 57%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4dvh;font:clamp(15px,4.7dvh,34px) Kitchen');
  s.style.setProperty('color','#fff6da','important');
  s.innerHTML='<span style="color:#ffe089">★★★★★★★★</span><b>'+nameOf(id)+'</b><span style="color:'+tone+'">'+u.hero+'의 신수 · '+name+'</span><small>최상위 칸에 편성 · 전장 14칸 점유</small><button type="button" class="sysBtn primary" style="width:80%!important;max-width:52dvh!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-direction:row!important;gap:1.4dvh!important;border-radius:99px!important;min-height:46px!important;height:14dvh!important;background:transparent url(art/ui2/btn_gold.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;text-shadow:0 1px #ffec99!important;color:#432108!important;font:4.6dvh Kitchen!important;padding:0!important">획득 카드 보기</button>';
  const stage=el('div','position:absolute;inset:0;background:radial-gradient(ellipse at 31% 45%,'+tone+'68,transparent 53%),linear-gradient(125deg,#0b202a,#17102d 60%,#091524)');veil(stage,id,29,true);stage.append(img,s);d.append(stage);document.body.append(d);d.showModal();
  d.addEventListener('close',()=>d.remove(),{once:true});s.lastChild.onclick=()=>d.close();
  if(!reduce.matches){
   if(impactPrefs.sprites!==false){
    const actor=celestial45.create(id,!!globalThis.stdPower?.low,tone,colors[id],true);
    const screen=el('canvas','position:absolute;inset:0;width:100%;height:100%;pointer-events:none');
    stage.insertBefore(screen,s);
    const c=screen.getContext('2d');
    const play=()=>{
     if(!d.open||!c||!actor.tex.naturalWidth)return;
     const W=screen.width=Math.min(1400,Math.round(d.clientWidth*(devicePixelRatio||1)));
     const H=screen.height=Math.max(1,Math.round(W*d.clientHeight/d.clientWidth));
     img.style.opacity=0;
     let start;
     function draw(now){
      if(!d.open)return;
      start??=now;
      const t=Math.min(1,(now-start)/2550);
      c.clearRect(0,0,W,H);
      if(t<1&&!reduce.matches&&!document.hidden){
       actor.enter(c,W,H,t,W*.29,Math.min(W*.56,H*.94));
       requestAnimationFrame(draw)
      }else{img.style.opacity=1;screen.remove();actor.release()}
     }
     s.animate([{opacity:0},{opacity:1}],{delay:1680,duration:500,fill:'both'});
     requestAnimationFrame(draw)
    };
    if(actor.tex.complete)play();else actor.tex.onload=play
   }
   globalThis.combatAudio?.play('legend',8);
  }
 }
 const actions={
  t8bitter:['천공 포식','공간을 접어 모든 적에게 피해를 주고 약점을 드러내요.'],
  t8salty:['심해의 뇌옥','전장에 벼락을 내리고 모든 적의 이동 속도를 낮춰요.'],
  t8spicy:['대지 분쇄','세 갈래로 땅을 찢어 적의 방어를 깎아요.'],
  t8sweet:['일식 심판','빛기둥으로 전장을 쓸고 보스에게 추가 피해를 줘요.']
 };
 // The center column has two free ends. Both mirror layouts leave exactly 14 slots.
 function footprint(id){
  const out=[],right=defs[id][4]>0;
  for(let i=0;i<28;i++){
   const x=i%7;
   if((right?x>3:x<3)||i===10||i===17)out.push(i)
  }
  return Object.freeze(out);
 }
 let body,back,rig,label,meter,view,owner,chargeSheet,residue;
 function inspect(s){
  const g=s.guardian;
  if(!g)return;
  const [name,desc]=actions[g.id];
  dialog('★8 '+nameOf(g.id),'<b>'+name+'</b><p>'+desc+'</p><p>전장 전체 · 14칸 점유 · 자동 공격</p><p>누적 피해 '+(g.loss?fmtDmg(g.loss):'0')+' · 처치 '+g.kills+' · 궁극기 '+g.casts+'회</p>',[['확인',close,'primary']])
 }
 function mount(id,s=player,resume=false){
  observer?.disconnect();layer?.remove();fx?.remove();
  if(s?.board)delete s.board.guardianTiles;
  owner=id?s:null;active=null;layer=unit=fx=atlas=rig=body=back=chargeSheet=residue=mist=label=meter=view=null;
  if(!s)return;
  const saved=resume?s.guardian:null;
  delete s.guardian;
  if(!Object.hasOwn(defs,id))return;
  const cells=footprint(id),used=coveredBy(s.board);
  if(cells.some(i=>used[i]!=null))return;
  const fresh={uid:Number.isSafeInteger(saved?.uid)?saved.uid:uid(),id,grade:8,cd:.35,ult:3.6,loss:0,kills:0,shots:0,casts:0,hitCount:0,pending:null};
  const valid=saved?.id===id&&['uid','cd','ult','loss','kills','shots','casts','hitCount'].every(k=>Number.isFinite(saved[k]));
  const g=s.guardian=valid?saved:fresh;
  if(g.pending&&!(Number.isFinite(g.pending.wait)&&Number.isSafeInteger(g.pending.target)))g.pending=null;
  Object.defineProperty(s.board,'guardianTiles',{configurable:true,value:cells});
  active=id;
  const low=!!globalThis.stdPower?.low,right=defs[id][4]>0,tone=defs[id][1],center=right?66.67:33.33;
  view={low,right,center,tone,arrive:!resume&&!reduce.matches&&impactPrefs.sprites!==false,stage:'idle',at:0,last:-1,ratio:-1,marks:[],start:performance.now(),impact:0,drawn:false};
  const host=document.getElementById('field');
  layer=el('div','position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden');
  layer.setAttribute('aria-hidden','true');layer.className='divineUnit43';
  const left=right?50:16;
  back=el('div','position:absolute;left:'+left+'%;width:34%;top:18%;height:64%;background:radial-gradient(ellipse at 50% 81%,#291539ab,transparent 61%)');
  layer.append(back);
  mist=veil(layer,id,center,false);mist.style.cssText+=';top:8%;bottom:13%;opacity:.85';

  unit=el('div','position:absolute;inset:0;pointer-events:none');
  layer.append(unit);
  body=el('canvas','position:absolute;display:block;top:50%;left:'+center+'%;translate:-50% -50%;aspect-ratio:1;width:auto;height:102.7%;max-width:49.4%;object-fit:contain');
  body.width=body.height=low?304:576;unit.append(body);
  const load=url=>{const im=new Image();im.decoding='async';im.src=url;return im};
  const portrait=load(icon(id));
  const actor=celestial45.create(id,low,tone,colors[id],view.arrive);
  rig={portrait,actor,ctx:body.getContext('2d')};
  const loaded=()=>{if(active===id&&s===owner&&body){if(low)actor.prepare();view.last=-1;pose(performance.now())}};
  portrait.onload=actor.tex.onload=loaded;loaded();
  const base=el('div','position:absolute;top:69%;left:'+center+'%;translate:-50% -50%;width:30%;height:20%;background:radial-gradient(ellipse,transparent 34%,'+tone+'88 48%,'+colors[id]+'ac 53%,transparent 57%,'+tone+'68 63%,transparent 70%)');
  layer.insertBefore(base,unit);
  label=el('div','position:absolute;top:79%;left:'+center+'%;transform:translate(-50%,-50%);color:#ffe7a4;font:clamp(10px,2.8dvh,18px) Kitchen,sans-serif;background:linear-gradient(180deg,#372133f5,#111125f5);border:1px solid '+tone+';padding:.28em .75em .38em;border-radius:1em;white-space:nowrap;overflow:hidden;box-shadow:0 1px 4px #22092085;text-shadow:0 1px #000');
  label.innerHTML='<span>★8 '+actions[id][0]+'</span>';
  meter=el('i','position:absolute;left:0;bottom:0;width:100%;height:16%;background:linear-gradient(90deg,'+tone+','+colors[id]+');transform-origin:left center');
  label.append(meter);layer.append(label);gauge(g);
  host.append(layer);
  fx=el('canvas','position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5');
  fx.className='divineSpell43';host.append(fx);
  size(host.clientWidth,host.clientHeight);
  observer=new ResizeObserver(entries=>{for(const e of entries)if(e.target===layer)size(e.contentRect.width,e.contentRect.height)});
  observer.observe(layer);
  if(reduce.matches)return;
  const url='art/fx/skill/'+(low?'lite/':'')+(window.yoriSkin?.fourOn(id)?id:schools[id])+'_';
  atlas=load(url+'impact.webp');chargeSheet=load(url+'cast.webp');residue=load(url+'residue.webp');
 }
 function find(s,preferred){
  let t=null,best=-Infinity;
  for(const e of s.enemies){
   if(!(e.hp>(e.shieldFloor||0))||e.storyWard)continue;
   if(preferred!=null&&preferred===e.uid)return e;
   const value=(e.type==='boss'?4:e.elite?2:0)+e.d;
   if(value>best){best=value;t=e}
  }
  return t;
 }
 const period=12;
 function restTurn(s){
  if(owner!==s||!s.guardian)return;
  const g=s.guardian;
  if(g.pending){if(g.pending.big)g.ult=0;g.pending=null;g.cd=.1}
  view.stage='idle';
 }
 function tick(s,dt){
  const g=s.guardian;if(!g||s!==owner||s.status!=='live')return;
  g.ult=Math.max(0,g.ult-dt);g.cd-=dt;
  const p=g.pending;
  if(p){
   p.wait-=dt;if(p.wait>1e-6)return;
   g.pending=null;
   const e=find(s,p.target);
   if(e)strike(s,g,e,p.big);
   else {g.cd=.08;if(p.big)g.ult=0;view.stage='idle'}
   return;
  }
  if(g.cd>0&&g.ult>0)return;
  const target=find(s);if(!target){g.cd=.1;return}
  const spec=nyamSys.byId[g.id],big=g.ult<=0;
  g.pending={target:target.uid,big,wait:big?.78:.24};
  g.cd=big?1.65:1/spec.aspd;
  if(big)g.ult=period;
  const now=performance.now();
  view.target=target;view.side=g.shots%2?-1:1;view.aim=0;view.at=now;view.stage=big?'charge':'aim';view.dest=pos(target.d);
  view.marks.length=0;
  if(big&&!reduce.matches){
   mist.animate([{opacity:.7},{opacity:1,transform:'translateY(-8%)'},{opacity:.85}],{duration:740});
   globalThis.combatAudio?.play('cutin',8)
  }
 }
 function strike(s,g,t,big){
  const id=g.id,spec=nyamSys.byId[id],mod=globalThis.nyamSysBattle;
  const scale=mod?.active?mod.mods.dmg:1;
  const power=spec.atk*unitGradeFactor(8)*scale*(1+(s.titleAttack||0)/100)*
   (s.time<s.boostUntil?(s.boostFactor||1.25):s.time<s.riskUntil?(s.riskFactor||.85):1);
  const lines=[];view.marks.length=0;
  function hit(e,k){
   if(e.storyWard||!(e.hp>0))return;
   const amount=resolvedDamage(power,stageArmor(s,e),1,targetVulnerability(s,e),k*(s.time<s.sealUntil?.8:1));
   const loss=dealDamage(e,amount);
   if(!(loss>0))return;
   g.loss+=loss;g.hitCount++;
   if(e.hp<=0)g.kills++;
   else if(big){
    if(id==='t8spicy')applyArmorShred(s,e,.25);
    if(id==='t8salty')applyUnitSlow(e,2.2);
    if(id==='t8bitter')e.markUntil=Math.max(e.markUntil||0,s.time+3);
   }
   if(lines.length<(big?(view.low?3:6):1)&&!lines.some(row=>pathGap(row.enemy.d,e.d)<.137)){
    const [x,y]=pos(e.d);lines.push({enemy:e,x,y,loss,critical:false,cadence:big?'heavy':'normal'});
    view.marks.push([x,y])
   }
  }
  if(big){
   g.casts++;
   const mult=e=>id==='t8sweet'&&e.type==='boss'?6.5:id==='t8spicy'?3.5:id==='t8salty'?2.65:3;
   hit(t,mult(t));for(const e of s.enemies)if(e!==t)hit(e,mult(e))
  }else{
   g.shots++;hit(t,1);
   let left=2;
   for(const e of s.enemies)if(e!==t&&e.hp>0&&pathGap(t.d,e.d)<.052){hit(e,.4);if(!--left)break}
  }
  view.stage=big?'ult':'hit';view.at=performance.now();view.dest=pos(t.d);
  const reactions=globalThis.stdBattleFx?.reactions;
  if(reactions&&!reduce.matches&&impactPrefs.sprites!==false){
   const hold=impactPrefs.hold?(big?74:42):0,at=view.at;
   for(const row of lines){
    const e=row.enemy,prev=reactions.get(e);
    if(e.hp<=0||prev?.slam&&prev.until>at)continue;
    reactions.set(e,{x:row.x*laneWidth*.01,y:row.y*laneHeight*.01,start:at,until:at+hold,hold,
     kick:(big?18:11)*(e.type==='boss'?.45:1),heavy:true,slam:big,color:view.tone,count:0})
   }
  }
  if(impactPrefs.numbers!==false&&impactMix.dmgnum&&lines.length&&typeof showDamage==='function')showDamage(document.getElementById('field'),lines);
  if(!big&&lines.length&&!reduce.matches&&globalThis.combatAudio?.play)
   globalThis.combatAudio.play('hit',8,{element:schools[id]});
  if(big&&!reduce.matches){
   globalThis.combatAudio?.play('jackpot',8);
   if(impactPrefs.sprites!==false&&!view.low)layer.animate([{transform:'translateY(1.3%)'},{transform:'translateY(-.8%)'},{transform:'none'}],{duration:180})
  }
 }
 function gauge(g){
  const n=Math.floor(60*(1-g.ult/period));
  if(n===view.ratio)return;
  if(!view.fill&&meter.animate){
   view.fill=meter.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:60,fill:'both'});
   view.fill.pause()
  }
  if(view.fill)view.fill.currentTime=n;
  else meter.style.transform='scaleX('+n/60+')';
  view.ratio=n
 }
 function pose(now){
  const v=view,ms=Math.max(0,now-v.at),g=owner.guardian;
  const {ctx,actor,portrait}=rig;
  if(!ctx)return;
  const sz=body.width,D=sz*.85/1.30;
  if(!actor.tex.naturalWidth){
   if(portrait.naturalWidth&&v.last!==-2){
    ctx.clearRect(0,0,sz,sz);ctx.drawImage(portrait,(sz-D)/2,(sz-D)/2,D,D);v.last=-2
   }
   return
  }
  const big=v.stage==='charge'||v.stage==='ult',rate=Math.min(2,Math.max(1,Number(speed)||1));
  const dt=ms*(big?1:rate),idle=v.stage==='idle'||(!g.pending&&dt>(big?750:510));
  const quiet=reduce.matches;
  const ready=!quiet&&!g.pending&&playing&&speed>1&&g.cd<.36&&g.cd>0&&owner.enemies.length>0;
  if(v.last>=0&&v.prev===v.stage&&v.quiet===quiet&&(quiet||now-v.last<(idle&&!ready?(v.low?79:51):(v.low?34:21))))return;
  v.prev=v.stage;v.quiet=quiet;v.last=now;
  let wind=0,hit=0,back=0,call=0,fall=0;
  if(!quiet&&(!idle||ready)){
   if(g.pending){
    const duration=big?780:240;
    const p=v.aim=Math.min(1,Math.max(1-1000*g.pending.wait/duration,ms*speed/duration));
    wind=(speed>1&&!big?.49+.51*celestial45.gate(p,0,.49):celestial45.gate(p,0,.49))*(1-celestial45.gate(p,.54,1));
    hit=celestial45.gate(p,.53,1);
    if(big)call=wind
   }else{
    const p=v.stage==='idle'?1:dt/(big?750:510);
    hit=1-celestial45.gate(p,.12,.57);
    back=celestial45.gate(p,.12,.47)*(1-celestial45.gate(p,.48,1));
    if(big)fall=hit*.44;
    if(ready)wind=.49*celestial45.gate(.36-g.cd,0,.36)
   }
  }
  ctx.clearRect(0,0,sz,sz);
  actor.draw(ctx,sz/2,sz/2,D,quiet?0:(now-v.start)*.001,wind,hit,back,call,0,fall,v.side||1)
 }
 function paint(s,now){
  if(s!==owner||!view)return;
  const v=view,g=s.guardian;
  gauge(g);
  if(v.low&&v.fieldW&&!v.arrive&&v.mode!==v.stage&&v.stage==='aim'&&v.fxCap!==Math.round(512*(battleScene.fxScale||1))){
   size(v.fieldW,v.fieldH);v.drawn=false
  }
  const W=fx.width,H=fx.height,id=g.id,D=.85*Math.min(W*.38,H*.79);
  if(v.arrive){
   const image=rig.actor.tex;
   if(!playing&&!g.pending&&!reduce.matches&&impactPrefs.sprites!==false&&W>1&&H>1){
    if(!image.complete&&!v.first&&now-v.start<2300)return;
    if(image.naturalWidth){
     v.first??=now;
     const t=Math.min(1,(now-v.first)/2550),c=fx.getContext('2d');
     if(t<1&&c){
      if(v.drawn&&now-v.lastPaint<(v.low?34:18))return;
      if(!v.drawn){document.querySelector('body>div.nySpeech')?.classList.add('arriving45');layer.style.visibility='hidden';globalThis.combatAudio?.play('cutin',8)}
      if(t>=.49&&!v.landed){v.landed=true;globalThis.combatAudio?.play('jackpot',8)}
      v.drawn=true;v.lastPaint=now;c.clearRect(0,0,W,H);
      rig.actor.enter(c,W,H,t,v.center*W/100,D);
      return
     }
    }
   }
   v.arrive=false;document.querySelector('div.nySpeech.arriving45')?.classList.remove('arriving45');layer.style.visibility='';v.start=now-3800;v.last=-1;rig.actor.release()
  }
  pose(now);
  const big=v.stage==='charge'||v.stage==='ult',pre=!!g.pending;
  const t=pre?(v.aim||0):Math.max(0,now-v.at)/(big?850:speed>1?262:385);
  if(v.stage==='idle'||reduce.matches||impactPrefs.sprites===false||(!pre&&t>=1)){
   if(v.drawn){fx.getContext('2d')?.clearRect(0,0,W,H);v.drawn=false}
   return
  }
  if(v.low&&v.drawn&&now-v.lastPaint<(big?40:48)&&v.mode===v.stage)return;
  v.mode=v.stage;v.lastPaint=now;
  const c=fx.getContext('2d');if(!c)return;
  v.drawn=true;c.clearRect(0,0,W,H);
  const tone=defs[id][1],light=colors[id],socket=rig.actor.out;
  const x0=v.center*W/100+(socket.x/576-.5)*D,y0=H*.5+(socket.y/576-.5)*D;
  const dest=pre&&v.target?.hp>0?pos(v.target.d):v.dest;
  if(!dest)return;
  const x=dest[0]*W/100,y=dest[1]*H/100;
  const frac=Math.max(0,Math.min(1,t)),fade=1-frac,pi=Math.PI;
  const flame=id==='t8spicy',wave=id==='t8salty',sun=id==='t8sweet';
  function line(w){
   for(const [scale,ink] of [[2.3,tone+'68'],[1,tone],[.36,'#fffbe5']]){c.strokeStyle=ink;c.lineWidth=Math.max(.45,w*scale);c.stroke()}
  }
  function shine(X,Y,r){
   if(r<=0)return;
   const g=c.createRadialGradient(X,Y,0,X,Y,r);
   g.addColorStop(0,'white');g.addColorStop(.16,light);g.addColorStop(.48,tone+'9d');g.addColorStop(1,tone+'00');
   c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r)
  }
  function bolt(a,b,X,Y,k){
   c.beginPath();c.moveTo(a,b);
   for(let j=1;j<=13;j++){
    const p=j/13,d=j===13?0:H*.032*Math.sin(17.3*j+k*18+Math.floor(frac*9)*33);
    c.lineTo(a+(X-a)*p+d,b+(Y-b)*p-d*.4)
   }
   line(H*(big?.014:.007)*(pre?1:fade))
  }
  function sigil(X,Y,r,squash,spin){
   c.save();c.translate(X,Y);c.scale(1,squash);c.rotate(spin);
   c.strokeStyle=light;c.lineWidth=H*.004;
   for(const d of [1,.94,.72]){c.beginPath();c.arc(0,0,r*d,0,2*pi);c.stroke()}
   c.beginPath();
   for(let j=0;j<7;j++){c.rotate(2*pi*3/7);c.lineTo(0,-r*.94)}
   c.closePath();c.stroke();
   for(let k=0;k<28;k++){c.rotate(pi/14);c.fillStyle=k%4?tone:light;c.fillRect(-.006*r,r*.94,.012*r,k%4?.05*r:.12*r)}
   c.restore()
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  if(big){
   c.fillStyle='rgba(13,5,34,'+(pre?.48*frac:.52*fade)+')';c.fillRect(0,0,W,H);
  }
  if(!big){
   rig.actor.attack(c,H,x0,y0,x,y,pre,frac,v.side||1);
   if(!pre)stamp(c,x,y,H*.102,frac)
  }else if(pre){
   shine(x0,y0,H*(.044+frac*.22));
   sigil(x0,y0,H*(.35-.145*frac),.84,frac*1.8);
   stamp(c,x0,y0,H*.28,frac,chargeSheet,2)
  }else{
   const X=W*.5,Y=H*.49;
   c.globalAlpha=Math.min(1,fade*1.65);
   if(flame){
    // Three molten rifts advance from the forepaw, then burst upward.
    for(let k=-1;k<=1;k++){
     c.beginPath();c.moveTo(x0,y0);
     const end=Math.ceil(Math.min(1,frac*4)*16);
     for(let j=1;j<=end;j++){
      const m=j/16;
      c.lineTo(x0+(W*(.76+.14*k)-x0)*m+H*.045*Math.sin(17.7*j+k),y0-H*(.7-k*.12)*m+H*.037*Math.cos(11*j+k))
     }
     line(H*.029*fade);
     const rootX=W*(.55+k*.18),rootY=H*(.51+.13*k);
     const lift=H*fade*.36;
     shine(rootX,rootY,lift*.52);
     for(let j=-3;j<=3;j++){
      const h=lift*(.36+.6*Math.cos(j*3.73+k)**2);
      c.beginPath();c.moveTo(rootX,rootY);c.quadraticCurveTo(rootX+j*h*.2,rootY-h*.18,rootX+j*h*.48,rootY-h);
      line(H*.012*fade)
     }
     const f=frac*1.3-.12*(k+1);
     if(f>0&&f<1)stamp(c,W*(.53+.19*k),H*(.46+.14*k),H*.205,f)
    }
   }else if(wave){
    const origin=H*.25;
    sigil(X,origin,H*.5,.28,-frac*2);
    shine(X,origin,H*.19*fade);
    for(let j=0;j<(v.low?4:7);j++){
     const a=pos((.07+j*.153)%1);bolt(X,origin,W*a[0]/100,H*a[1]/100,j)
    }
    if(!v.low){
     for(let j=0;j<6;j++){
      const a=pos((.07+j*.153)%1);
      bolt((X+W*a[0]/100)*.5,(origin+H*a[1]/100)*.5,W*a[0]/100+H*.2,H*a[1]/100+H*.08,j)
     }
    }
    bolt(X,origin,x,y,10);stamp(c,X,origin,H*.225,frac)
   }else if(sun){
    shine(X,H*.22,H*.5);
    c.beginPath();c.arc(X,H*.22,H*.135*fade,0,pi*2);c.fillStyle='#241534';c.fill();
    sigil(X,H*.22,H*.24,.88,frac);
    const width=H*(.04+.13*Math.sqrt(fade));
    const beam=c.createLinearGradient(X-width,0,X+width,0);
    for(const [a,k] of [[0,tone+'00'],[.34,tone],[.5,'#fffde6'],[.66,tone],[1,tone+'00']])beam.addColorStop(a,k);
    c.fillStyle=beam;c.fillRect(X-width,H*.22,width*2,H*.7);
    for(const m of v.marks){const b=m[0]*W/100,d=m[1]*H/100;c.beginPath();c.moveTo(X,H*.22);c.lineTo(b,d);line(H*.018*fade)}
    stamp(c,X,H*.79,H*.28,frac)
   }else{
    sigil(X,H*.21,H*.78,.25,frac*1.3);
    sigil(X,H*.77,H*.65,.3,-frac*1.6);
    c.beginPath();c.moveTo(X,H*.2);c.lineTo(X,H*.78);line(H*.09*fade);
    for(let j=0;j<4;j++){
     c.beginPath();const a=j*pi/2+frac*6;
     c.ellipse(X,Y,H*(.64-.24*frac),H*.14,-.32,a,a+1.14);line(H*.023*fade)
    }
    stamp(c,X,Y,H*.225,frac)
   }
   for(let i=0;i<v.marks.length;i++){
    const [a,b]=v.marks[i],l=a*W/100,d=b*H/100;
    stamp(c,l,d,H*(i?.107:.17),frac);
    if(!v.low&&frac>.46)stamp(c,l,d,H*.15,(frac-.46)/.54,residue,2)
   }
   c.save();c.translate(x,y);c.scale(1,.34);c.beginPath();c.arc(0,0,H*.54*Math.sqrt(frac),0,pi*2);line(H*.03*fade);c.restore();
   for(let i=0;i<(v.low?10:26);i++){
    const a=i*2.399,u=H*(.14+i%6*.063)*Math.sqrt(frac);
    const b=x+Math.cos(a)*u,d=y+Math.sin(a)*u*.74+H*frac*frac*.32;
    c.strokeStyle=i%3?tone:light;c.lineWidth=.6+H*.008*fade;
    c.beginPath();c.moveTo(b,d);c.lineTo(b-(b-x)*.15*fade,d-(d-y)*.15*fade);c.stroke()
   }
  }
  c.restore()
 }
 return {dress,welcome,mount,restTurn,tick,paint,inspect,footprint,skill:id=>actions[id],get active(){return active}}
})();
