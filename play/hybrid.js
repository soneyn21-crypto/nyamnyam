// Articulated stage-three actors. Distances are in a 1000-unit design space.
// World joints are composed from their parents. Draw order is independent of hierarchy.
globalThis.crownRig=(()=>{
 const D=Math.PI/180,{sin,cos,atan2,hypot}=Math,cl=x=>Math.min(1,Math.max(0,x))
 const ease=x=>cl(x)**2*(3-2*cl(x)),ramp=(t,a,b)=>ease((t-a)/(b-a))
 const bell=(t,a,b,c,d=b)=>ramp(t,a,b)*(1-ramp(t,d,c))
 const mix=(a,b,t)=>a+(b-a)*t
 function pt(x,y,a=0){return {x,y,a}}
 function bone(p,x,y,a=0){
  const s=sin(p.a*D),c=cos(p.a*D)
  return pt(p.x+c*x-s*y,p.y+s*x+c*y,p.a+a)
 }
 // Solve a two-link chain against an authored grip; keep elbow on its anatomical side.
 function joint(a,b,l,m,side){
  const x=b.x-a.x,y=b.y-a.y,d=Math.max(1,hypot(x,y))
  const u=cl((d*d+l*l-m*m)/(2*d*d)),v=side*Math.sqrt(Math.max(0,l*l-(u*d)**2))/d
  return pt(a.x+x*u-y*v,a.y+y*u+x*v)
 }
 const cuts={
  92:[[16,22,386,376],[418,22,375,375],[887,51,333,333],[13,428,393,394],[424,471,412,293],[848,459,379,357],[15,857,390,379],[473,854,306,371],[857,847,327,399]],
  100:[[11,16,406,348],[417,16,403,346],[828,10,415,359],[80,378,258,413],[418,373,337,419],[792,471,446,276],[20,798,372,446],[415,820,363,400],[811,801,431,433]],
  91:[[15,9,389,379],[433,9,389,379],[851,9,389,403],[29,436,358,379],[426,445,403,379],[920,432,259,386],[82,834,280,411],[484,844,237,357],[813,906,436,280]],
 }
 const bank={},reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function load(n){
  globalThis.regalia?.warm(n)
  if(globalThis.puppet?.full(n))return bank[n]=puppet.tex(n)
  if(globalThis.puppet?.has(n))puppet.tex(n)
  if(globalThis.regalia?.units[n])return bank[n]=regalia.tex(regalia.plate(n))
  if(!cuts[n])return
  if(!bank[n]){const im=new Image();im.src='art/v53/rig'+n+'.webp?v=g2';bank[n]=im}
  return bank[n]
 }
 function brush(c,n,skin){
  const im=skin?.image||bank[n]
  function put(i,p,w,h,ox=.5,oy=.5,flip=false){
   const box=(skin?.boxes||cuts[n])[i];h=h||w*box[3]/box[2]
   c.save();c.translate(p.x,p.y);c.rotate(p.a*D);if(flip)c.scale(-1,1)
   const adj=skin?.joints?.[i]
   if(adj){
    c.translate(w*adj.x,h*adj.y);c.rotate(adj.angle*D);c.scale(adj.size,adj.size)
   }
   if(c.boardParts)c.drawImage(battleScene.part(im,...box),-w*ox,-h*oy,w,h)
   else c.drawImage(im,...box,-w*ox,-h*oy,w,h)
   c.restore()
  }
  function link(i,from,to,w,ox,oy,end,angle=0,flip=false){
   const x=to.x-from.x,y=to.y-from.y
   put(i,pt(from.x,from.y,atan2(y,x)/D-90+angle),w,hypot(x,y)/(end-oy),ox,oy,flip)
  }
  function glow(p,r,col,v){
   if(v<=.02)return
   c.save();c.globalAlpha=cl(v);c.globalCompositeOperation='lighter'
   if(c.radial){c.radial(p.x,p.y,r,col);c.restore();return}
   const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r)
   g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g
   c.fillRect(p.x-r,p.y-r,r*2,r*2);c.restore()
  }
  // A local emitter follows its own slot's mount adjustment in the editor.
  function socket(i,parent,point,w,h,flip=false){
   const a=skin?.joints?.[i]
   if(!a||(!a.x&&!a.y&&!a.angle&&a.size===1))return point
   const sign=flip?-1:1
   const base=bone(parent,sign*w*a.x,h*a.y)
   return bone(pt(base.x,base.y,sign*a.angle),a.size*(point.x-parent.x),a.size*(point.y-parent.y))
  }
  return {put,link,glow,c,socket,custom:!!skin}
 }
 function bull(b,f){
  const {put,link,glow,c}=b,{t,breath,draw,load,shout,hit,echo,jaw,flare}=f
  const lean=sin(t*2.2),down=load+.45*draw
  const hips=pt(528+13*lean+53*draw-58*hit,622+down*51+38*hit-19*shout,3*lean-6*hit)
  const chest=bone(hips,-13+39*draw-66*hit,-181-14*breath-37*shout+37*load,8*draw-13*hit-7*load+6*shout)
  const neck=bone(chest,-52-37*hit,-148+32*load-8*breath)
  const head=bone(neck,-14,-2+8*sin(t*3.1-.7),-2+5*sin(t*2.9-.6)+13*shout-9*load+6*echo)
  const axe=pt(502+23*lean+195*draw-105*sin(Math.PI*draw)-95*hit,632-26*breath-252*draw-24*shout+43*hit+38*load,2+6*sin(t*2.55)+96*draw-32*hit+12*shout-9*echo)
  const rear=bone(chest,-130,-61),near=bone(chest,161,-54)
  const g1=bone(axe,-85,0),g2=bone(axe,126,0),elbow=joint(near,g2,155,157,-1)
  const far=joint(rear,g1,148,135,1)
  const blade=b.socket(8,axe,bone(axe,-278,0),706+55*hit,402+39*hit)
  function weapon(){
   put(8,axe,706+55*hit,402+39*hit,.61,.495)
   glow(blade,105,'#ff7614',.24+.22*breath+.43*flare)
  }
  function grip(a,d,s){
   link(7,a,d,146*s,.66,.115,.785,-12)
  }
  function legs(){
   link(5,bone(hips,99,-5),pt(716,908),217,.65,.15,.955,14,true)
   link(5,bone(hips,-110,-10),pt(288,929),244,.66,.14,.96,-17)
  }
  legs()
  link(6,rear,far,189,.5,.30,.89)
  put(4,bone(hips,2,-18+6*echo),421,266,.5,.24)
  put(3,chest,404,400+14*breath,.5,.48)

  link(6,near,elbow,232,.5,.29,.90)
  weapon();grip(far,g1,.88)
  put(jaw,head,447+27*shout+20*hit,0,.54,.60)
  grip(elbow,g2,1.07)
  const mouth=bone(head,-137,51)
  glow(mouth,102,'#ff6e25',.5*shout)
  return {mouth,tip:blade}
 }
 function dragon(b,f){
  const {put,link,glow}=b,{t,breath,draw,load,shout,hit,echo,jaw,flare}=f
  const wave=sin(t*2.6),sweep=sin(t*2.6-.87),sway=sin(t*2.6-1.69)
  const {reach,trail}=f
  const coil=pt(520,785+6*sway)
  const spine=bone(coil,-18+36*wave+56*draw-40*hit,-178-19*breath+49*load-32*shout,-5*wave+12*draw-8*hit)
  const neck=bone(spine,2+26*sweep+46*draw,-104-22*shout-24*draw,-11*sweep+9*draw-21*hit)
  const skull=bone(neck,-87+33*sway-58*hit,-166+18*breath-25*draw+60*hit+49*load+15*echo,-4*wave-7*load+22*shout+5*echo)
  const head=pt(skull.x,skull.y,skull.a*.59+6*shout)
  const tail=pt(682-35*sway-42*draw+31*trail,776+27*wave+18*trail,9*sway-9*draw-19*shout+15*echo-12*trail)
  put(6,tail,456,690+24*wave,.42,.90)
  put(5,coil,742,337)
  const claw=(far)=>{
   const root=bone(spine,far?-91:85,-86)
   const hand=bone(root,far?-188-29*wave:151+30*sweep-212*reach+37*draw,far?126+25*breath-110*shout:129-23*breath-106*shout-97*draw+47*reach)
   const mag=far?.71:1+.31*reach+.07*breath
   const pitch=far?-2*breath-38*shout:23-25*wave+26*draw-74*reach+12*echo
   link(7,root,hand,221*mag,.7,.25,.93,far?-35:35,!far)
   put(8,pt(hand.x,hand.y,pitch),247*mag,0,.54,.79,far)
  }
  claw(true)
  put(4,spine,379,434,.51,.48)
  link(3,skull,neck,230,.54,.11,.82,2)
  const jewel=bone(spine,-64,-102)
  glow(jewel,116,'#00efff',.33+.29*breath+.25*flare)
  put(jaw,head,478+39*hit+24*shout,0,.59,.57)
  claw(false)
  const headW=478+39*hit+24*shout
  const mouth=b.socket(jaw,head,bone(head,-174,56),headW,headW*cuts[100][jaw][3]/cuts[100][jaw][2])
  glow(mouth,134,'#6affff',.6*shout+.45*hit)
  return {mouth,tip:mouth}
 }
 function bird(b,f){
  const {put,glow}=b,{t,draw,load,shout,hit,echo,jaw,flare}=f
  const phase=t*3.12+.32*sin(t*3.12-.7),s=sin(phase),lift=cos(phase-.67)
  const stroke=mix(mix(.49+.455*s,.085,cl(load)),.97,Math.max(draw,shout))
  const root=pt(466+13*sin(t*2)+63*draw-88*hit,500+28*lift+58*load-41*draw-28*shout+42*hit,5*s+10*draw-18*hit)
  function wing(far){
   const up=cl(mix(stroke,.018,hit)+(far?.03*cos(phase):0)),size=(far?.91:1.04)*(1+.1*shout)
   const at=bone(root,far?-43:66,-25)
   if(globalThis.regalia&&!b.custom&&regalia.tex('wing').naturalWidth){
    const side=far?-1:1,im=regalia.tex('wing')
    const idx=up>.74?0:up<.19?2:1
    const [sx,sy,sw,sh,ax,ay,base]=[[0,1,658,701,66,509,-42],[658,146,799,434,62,256,-16],[1462,111,710,610,51,145,29]][idx]
    const span=(far?515:558)*(1+.077*shout-.14*load-.115*hit)
    const angle=31-80*up+(far?-4:0)+3.5*sin(phase-.8)+(far?3:-2)*echo
    const factor=span/[750,736,698][idx]
    const ctx=b.c;ctx.save();ctx.translate(at.x,at.y);ctx.scale(side,1);ctx.rotate((angle-base)*D)
    if(ctx.boardParts)ctx.drawImage(battleScene.part(im,sx,sy,sw,sh),-ax*factor,-ay*factor,sw*factor,sh*factor)
    else ctx.drawImage(im,sx,sy,sw,sh,-ax*factor,-ay*factor,sw*factor,sh*factor)
    ctx.restore()
    return pt(at.x+side*.93*span*cos(angle*D),at.y+.93*span*sin(angle*D))
   }
   // Three sets of primary feathers show the underside on the power stroke.
   const index=up>.66?3:up>.28?4:5
   // Match the leading primary's bearing about the shoulder across cel swaps.
   const tilt=37-108*up-(index===3?-48:index===4?-25:36)
   const pivot=pt(at.x,at.y,tilt*(far?-1:1)+(far?-9:0))
   put(index,pivot,(index===4?489:454)*size,(index===3?430:index===4?328:342)*size,
       index===3?.11:.09,index===3?.82:index===4?.71:.21,far)
   const bearing=(37-108*up)*D,length=(index===3?428:index===4?415:382)*size
   const edge=bone(pt(at.x,at.y,far?-9:0),(far?-1:1)*cos(bearing)*length,sin(bearing)*length)
   return b.socket(index,pivot,edge,(index===4?489:454)*size,(index===3?430:index===4?328:342)*size,far)
  }
  const tail=bone(root,40,60)
  for(let i=2;i>=0;i--){
   put(6,pt(tail.x,tail.y,(-17+30*i)+13*sin(phase*.5-i*.57)+8*lift-23*f.trail+22*echo),360-i*34,400-i*20,.1,.1,i===2)
  }
  const left=wing(true)
  const leg=bone(root,24,49)
  put(7,pt(leg.x,leg.y,18*lift-8-31*hit),150,181,.67,.12,true)
  put(2,root,305,333)
  put(7,bone(root,-51,43,17+11*lift+23*hit),150,209,.62,.13)
  const right=wing(false)
  const head=bone(root,-64-48*hit,-112+14*sin(phase-.38)-24*shout,4*s+14*shout-18*hit)
  put(jaw===2?1:0,head,318,0,.54,.67)
  const heart=bone(root,-44,37,-9*s+11*echo)
  put(8,heart,181,218,.5,.42)
  const core=bone(heart,0,-16)
  glow(core,128,'#ff9f1d',.55+.22*s+.4*flare)
  return {mouth:bone(head,-128,-10),tip:core,left,right}
 }
 function windPhase(left,lead){return .475*cl(1-left/lead)}
 const rigs={91:bull,92:bird,100:dragon}
 // All impact curves have a short hold. Only animation time is held.
 function pose(n,t,intro,attack=-1,charge=0,skill=-1){
  const ms=t*1000
  const action=skill>=0?skill:attack
  const power=(offset=0)=>intro?bell(ms-offset*1100,1800,2040,2540,2110):bell(action-offset,.316,.50,.975,.575)
  const release=power(),reach=power(.053),trail=power(.112)
  const draw=intro?bell(ms,1460,1780,2035,1820):bell(action,0,.261,.49,.298)
  const load=intro?1-ramp(ms,708,1140):.35*draw+.25*charge
  const shout=intro?bell(ms,927,1120,1760,1480):skill>=0?bell(action,.18,.48,.97,.605):0
  const jaw=intro?ms<752?0:ms<1035?1:ms<1640?2:ms<1910?1:ms<2280?2:ms<2450?1:0:
    shout>.55||release>.53?2:draw>.21||release>.055||charge>.3?1:0
  const fl=intro?Math.max(0,ms-2040)/1000:Math.max(0,action-.5)
  return {intro,action:intro?cl((ms-1570)/940):action,t,reach,trail,breath:sin(t*(n===91?3.18:2.67)),draw,load,shout,hit:release,jaw,echo:sin(fl*15)*Math.exp(-fl*4.7),flare:Math.max(shout,release,charge)}
 }
 function paint(c,n,f,x,y,width,face=1,skin){
  c.save();c.translate(x,y);c.scale(face*width/1000,width/1000);c.translate(-500,-500)
  if(n>70&&n<91&&!rigs[n])imperial.crest(c,n,f)
  // 7성 등장 장면(93~99번)은 그 장면용 큰 그림을 그대로 쓴다
  const result=globalThis.puppet?.full(n)&&!(f.intro&&n<100)?puppet.paint(c,n,f):rigs[n]?rigs[n](brush(c,n,skin),f):regalia.actor(c,n,f)
  c.restore()
  for(const p of Object.values(result)){
   if(p.done)continue
   p.x=x+(p.x-500)*face*width/1000;p.y=y+(p.y-500)*width/1000;p.done=true
  }
  return result
 }
 // Live board. Control times come from the simulation, evaluated between ticks for smooth arcs.
 const byCell=new Map()
 // Measure deployed rigs together after layout. Weapon joints themselves are
 // animated in local canvas space, so only a resize or remount needs a new box.
 function measureRig(a,host,rect){
  const lane=rect(host),box=rect(a.canvas)
  if(!lane.width||!box.width)return null
  return {host,w:laneWidth,h:laneHeight,round:player.wave,vw:innerWidth,vh:innerHeight,at:player.board[a.i]?.largeAt,
   x:box.left-lane.left,y:box.top-lane.top,width:box.width,height:box.height,lane}
 }
 const measureAfterLayout=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{
  if(!globalThis.stdPower?.low||!player)return
  const host=$('enemies')
  for(const {target} of entries){
   const a=byCell.get(target.closest('.cell'))
   if(a?.canvas===target&&target.isConnected)a.geo=measureRig(a,host,el=>el.getBoundingClientRect())
  }
 }):null
 function mount(cell,piece,n,i){
  const prev=byCell.get(cell)
  if(prev){measureAfterLayout?.unobserve(prev.canvas);battleScene.unregister(prev)}
  byCell.delete(cell)
  const im=load(n)
  if(!im||!piece)return
  if(globalThis.unitMistEnabled!==false)imperial.mistTexture()
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  if(!c)return
  canvas.setAttribute('aria-hidden','true');canvas.className='jointCanvas'
  canvas.width=canvas.height=globalThis.stdPower?.low?192:320
  const actor={n,i,cell,piece,canvas,c,last:0,at:0,face:1,aim:1,wind:0,impact:-Infinity,cast:-Infinity,phase:i*1.91}
  byCell.set(cell,actor);battleScene.register(actor)
  piece.after(canvas);measureAfterLayout?.observe(canvas)
  im.decode().then(()=>{if(canvas.isConnected)renderActor(actor,performance.now())}).catch(()=>{})
 }
 function active(a){
  return !!a?.canvas.isConnected&&bank[a.n].complete&&!!bank[a.n].naturalWidth&&!reduce.matches
 }
 function aim(a,x){
  const u=player.board[a.i],at=u?.largeAt
  const origin=unitCenter(a.i)[0]+(at!=null?(at%7-a.i%7+.5)*(unitCenter(1)[0]-unitCenter(0)[0]):0)
  if(Math.abs(origin-x)>5)a.aim=x>origin?-1:1
 }
 function sync(cell,u,hit,p,lead){
  const a=byCell.get(cell)
  if(!active(a))return false
  if(hit){
   const [x]=art53.paintPoint(p.paintTarget,p.x,p.y)
   aim(a,x);p.released=true
   a.impact=a.at;a.wind=0;a.last=-Infinity;a.prev=performance.now();renderActor(a,a.prev)
  }else if(!strategyFrozen(player,u)){
   // A ready defender can strike on the very tick an enemy crosses the
   // boundary. Predict only the pose; leave selection and damage to combat.
   // A skill may also fire beyond ordinary reach at the end of cooldown.
   const box=rangeBox(a.i,unitRange(u),u.largeAt)
   if(!boardReady()&&!a.wind&&u.rangeEnergy&&u.rangeWait>0&&u.rangeWait<=.45&&player.enemies.length&&
      !player.enemies.some(e=>e.hp>0&&box.onPath(e.d))){
    const area=skillRange.locate(a.i,skillRange.describe(dish(u.id),u.grade),player.enemies)
    if(area){
     a.lead=.1*Math.ceil((u.rangeWait-1e-8)*10);a.wind=player.time+a.lead;aim(a,area.cx)
    }
   }
   const horizon=a.n===100&&Number.isFinite(a.impact) ? .24 : Math.max(lead,.46)
   if(!boardReady()&&u.cd<=horizon&&a.at>=(a.probe||0)){
    a.probe=a.at+.052
    const range=box
    let best=horizon+.001,target,spawn=false
    const earliest=Math.max(0,u.cd)
    for(let j=0;j<player.enemies.length&&best>earliest;j++){
     const mob=player.enemies[j]
     if(mob.hp<=0)continue
     const d=mob.d,step=E[mob.type].speed*(mob.pace||1)*(player.time<player.dashUntil?1.7:1)*enemyMoveFactor(player,mob)
     if(!range.onPath(d+step*horizon)&&!range.onPath(d))continue
     for(let delay=earliest;delay<best;delay+=.05){
      if(!range.onPath(d+step*delay))continue
      best=delay;target=d+step*delay;break
     }
    }
    // The first pack is created and hit inside one simulation step.
    // Wind up only at the entrance and only in the combat phase.
    const arrival=player.nextSpawn-player.time,entry=turnBattle(player) ? .0435 : 0
    if(target==null&&arrival>0&&arrival<horizon&&u.cd<=arrival&&
       player.nextSpawn<TOTAL-12&&!boardReady()&&range.onPath(entry)){
     target=entry;best=arrival;spawn=true
    }
    if(target!=null){
     // Predict on the same 100 ms boundaries as step(), including float carry.
     // A prediction only animates the wind-up. Combat owns the release.
     let due=player.time+.1
     while(due<player.time+best-1e-7)due+=.1
     if(spawn&&due<player.nextSpawn)due+=.1
     if(!a.wind||a.wind<player.time-.08){
      aim(a,pos(target)[0]);a.wind=due;a.lead=Math.max(.1,due-player.time)
     }
    }
   }
  }
  return true
 }
 function pulse(i,area,compact=false){
  const a=byCell.get(grids[i]);if(!active(a))return
  const x=area.cx,y=area.cy
  aim(a,x);a.cast=a.at;a.last=-Infinity;a.prev=performance.now();renderActor(a,a.prev)
  if(!compact&&a.n<=100&&a.n>70)emit($('enemies'),a,x,y,speed,true)
 }
 const strikeLength={91:.39,92:.353,93:.34,94:.29,95:.36,96:.39,97:.305,98:.375,99:.245,100:.236}
 function renderActor(a,now){
  const {cell,piece,canvas,n,i}=a
  if(!active(a)){canvas.hidden=true;piece.classList.remove('rigHidden');piece.closest('.idleLife')?.classList.remove('rigLife');return}
  const u=player?.board[i];if(!u)return
  const idle=typeof boardReady==='function'&&boardReady()
  const rate=idle?1:Math.max(1,speed)
  const elapsed=Math.min(.07,Math.max(0,(now-(a.prev||now))*.001))
  a.mistClock=(a.mistClock??a.phase+n*.83)+elapsed
  a.at+=elapsed*rate;a.prev=now
  const hit=a.at-a.impact,cast=a.at-a.cast,lite=!!globalThis.stdPower?.low
  const duration=strikeLength[n]??(.279+.017*(n%6))
  const skill=cast<.396?.5+.5*cast/.396:-1
  const left=a.wind-player.time-(typeof acc==='number'?acc:0)
  if(idle||left<-.23)a.wind=0
  // Ease a missed prediction back to guard rather than faking contact.
  const prep=a.wind ? windPhase(left,a.lead) : -1
  // Brace at contact, then recover. The simulation keeps running.
  const brace=impactPrefs.hold?Math.min(.058,duration*.18):0
  const strike=hit<duration?.5+.5*Math.max(0,hit-brace)/(duration-brace):prep
  const charge=(!idle&&u.rangeEnergy&&u.rangeWait>0&&u.rangeWait<.46)?1-u.rangeWait/.46:0
  const rateLimit=(strike>=0||skill>=0)?(lite?32:15):(lite?68:byCell.size>5?41:30)
  if(now-a.last<rateLimit)return
  a.last=now;if(canvas.hidden)canvas.hidden=false;if(!piece.classList.contains('rigHidden')){piece.classList.add('rigHidden');piece.closest('.idleLife')?.classList.add('rigLife')}
  if(a.aim!==a.face&&((strike<.18&&skill<0)||hit<.022||cast<.022))a.face=a.aim
  const time=a.at*.75+a.phase
  const f=pose(n,time,false,strike,charge,skill)
  if(prep>=0&&strike===prep&&skill<0){
   const fade=1-ramp(-left,.055,.23)
   f.draw*=fade;f.load*=fade;f.hit*=fade;f.reach*=fade;f.trail*=fade
   if(fade<.5)f.action=-1
   f.flare=charge;f.jaw=fade>.38&&prep>.09?1:0
  }
  const w=canvas.width,side=w/(n===92?1.42:1.34)
  // The paths for the axe arc and charge are still vector-painted.
  const gathering=impactPrefs.sprites&&skill<0&&strike===prep&&prep>=0
  const axe=impactPrefs.sprites&&n===91&&f.hit>.13&&(skill>=0||strike!==prep)
  const c=battleScene.pen(a,!gathering&&!axe&&(rigs[n]||globalThis.puppet?.full(n)||[93,94,95,99].includes(n)))
  if(!a.direct){c.boardParts=lite;c.clearRect(0,0,w,w)}
  c.save()
  c.translate(w/2,w/2);c.scale(side/1000,side/1000)
  c.save();c.translate(0,411);c.scale(n===92?280:440,76)
  if(a.direct)c.radial(0,0,1,'#301528b0')
  else{
  if(!a.ground){
   const g=a.ground=c.createRadialGradient(0,0,.08,0,0,1)
   g.addColorStop(0,"#301528b0");g.addColorStop(1,"#35152900")
  }
  c.fillStyle=a.ground;c.fillRect(-1,-1,2,2)}c.restore()
  c.restore()
  f.lit=impactPrefs.sprites;f.lite=lite
  const dense=lite||player.enemies.length>=80
  const mist=front=>{
   if(globalThis.unitMistEnabled===false)return
   c.save();c.translate(w/2,w/2);c.scale(side/1000,side/1000)
   imperial.fog(c,n,a.mistClock,dense,front,f.draw);c.restore()
  }
  mist(false)
  const out=paint(c,n,f,w/2,w/2,side,a.face)
  mist(true)
  a.revision=(a.revision||0)+1; a.out=out
  if(gathering){
   gather(c,n,out,ramp(prep,.035,.255)*(1-ramp(-left,.02,.17)),time,side/1000)
  }
  if(axe){
   const {tip}=out
   c.save();c.globalAlpha=cl(f.hit*.92)
   c.translate(tip.x,tip.y);c.scale(side/1000,side/1000)
   c.strokeStyle=n===100?'#90f8ff':'#ffdb70';c.lineWidth=19
   if(n===91){c.beginPath();c.arc(245*a.face,-235,336,a.face>0?2.51:-1.66,a.face>0?4.8:.63);c.stroke()}

   c.restore()
  }
 }
 function compactHits(pending){
  for(const [cell,a] of byCell){
   const u=player.board[a.i],p=pending?.get(a.i)
   if(u&&p&&u.uid===p.uid&&u.grade===p.grade)sync(cell,u,true,p,.16)
  }
 }
 function tick(now){
  for(const [cell,a] of byCell){
   if(!a.canvas.isConnected){measureAfterLayout?.unobserve(a.canvas);battleScene.unregister(a);byCell.delete(cell);continue}
   // 전투가 멎어도 내리치던 동작은 마저 끝낸다
   if(battleClockActive())a.still=0
   else if(modal||now-(a.still||=now)>1100){a.prev=now;continue}
   else a.wind=0
   // pulse/sync may have painted this strike with a newer timestamp.
   if(now>a.last)renderActor(a,now)
  }
 }
 // Contact points drive both the in-game cast and the offline editor.
 const attacks={
  ...Object.fromEntries(Object.entries(globalThis.regalia?.units||{}).map(([n,r])=>[n,{from:n==='96'?Array.from({length:9},(_,i)=>'head'+i):['tip'],color:r[3],name:r[5]}])),
  ...Object.fromEntries(Object.keys(globalThis.puppetData||{}).filter(n=>n>100||n<71).map(n=>[n,{from:['mouth'],color:globalThis.regalia?.color(+n)||'#ffd36a',name:'관절 공격'}])),
  91:{from:['tip'],color:'#ffb045',name:'도끼날 · 내려찍기 → 지면 파열'},
  92:{from:['left','right'],color:'#ff6316',name:'양쪽 날개 끝 · 하강 → 화염 깃 쇄도'},
  100:{from:['mouth'],color:'#16daff',name:'입 · 들숨 → 수압 브레스'}
 }
 function gather(c,n,out,power,ts,scale){
  if(power<.02)return
  const sea=n===100,fire=n===92,theme=attacks[n]
  for(const key of theme.from){
   const p=out[key];c.save();c.translate(p.x,p.y);c.scale(scale,scale)
   c.globalAlpha=cl(power);c.globalCompositeOperation='lighter'
   const r=(sea?94:fire?73:86)*(.5+.5*power)
   const g=c.createRadialGradient(0,0,0,0,0,r*1.3)
   g.addColorStop(0,'#ffffed');g.addColorStop(.21,theme.color);g.addColorStop(1,theme.color+'00')
   c.fillStyle=g;c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6)
   for(let j=0;j<6;j++){
    c.rotate(2.4)
    const u=(ts*2.7+j*.389)%1,d=r*(1.9-u*1.35)
    c.beginPath();c.moveTo(d,0);c.quadraticCurveTo(d+13,-12,d+41,sea?-24:4)
    c.lineWidth=5+5*u;c.strokeStyle=j%2?theme.color:'#fff4bf';c.stroke()
   }
   c.restore()
  }
 }
 // Draw each path in its local along/across axes. The leading edge is at
 // the victim on the damage tick. Only trailing matter travels after contact.
 function ribbon(c,n,r,t,side,skill){
  const sea=n===100,fire=n===92,color=attacks[n].color
  const k=1-t,wide=skill?1.38:1,amp=Math.min(r*.23,skill?36:26)
  const bend=u=>sin(Math.PI*u)*(fire?side*amp:sea?amp*.24*sin(7*u-12*t):-amp)
  const tail=sea?cl((t-.34)*1.5):t*t
  c.save();c.lineJoin='round';c.lineCap='round'
  for(const [w,hue,alpha] of [[26,color,.23],[15,sea?'#153aaf':fire?'#cc1030':'#9b2910',.9],[10,sea?'#00deff':fire?'#ff7800':'#ffae17',1],[4,sea?'#e9ffff':'#fffdd7',1]]){
   c.beginPath()
   for(let i=0;i<=24;i++){
    const u=mix(tail,1,i/24)
    c.lineTo(r*u,bend(u))
   }
   c.globalAlpha=alpha*(1-t*t);c.lineWidth=w*wide*k;c.strokeStyle=hue;c.stroke()
  }
  if(sea){
   // Water pressure spirals around a single white-hot centre.
   for(const sign of [-1,1]){
    c.beginPath()
    for(let i=0;i<=40;i++){
     const u=mix(tail,1,i/40)
     c.lineTo(u*r,bend(u)+sign*(3+12*u)*sin(15*u-19*t)*wide*k)
    }
    c.lineWidth=3*k;c.strokeStyle=sign>0?'#83ebff':'#e3ffff';c.globalAlpha=k;c.stroke()
   }
  }
  const count=fire?5:sea?12:8
  for(let j=0;j<count;j++){
   const u=(j+.54)/count+(1-(j+.54)/count)*t
   const offset=fire?side*(7+12*t):sin(j*51)*(7+25*t)
   c.save();c.translate(u*r,bend(u)+offset);c.rotate(atan2(bend(u+.02)-bend(u-.02),r*.04)+offset*.02)
   const size=Math.min(1,r/98)*wide*(.55+.45*cos(4*j)**2)
   c.scale(size,size);c.globalAlpha=k;c.fillStyle=j%2?color:sea?'#edffff':'#fff3a4'
   c.beginPath()
   if(fire){
    c.moveTo(12,0);c.bezierCurveTo(-1,-10,-10,-5,-24,-2);c.lineTo(-10,-1);c.lineTo(-17,3);c.quadraticCurveTo(0,6,12,0)
   }else if(sea)c.ellipse(0,0,6,2,0,0,Math.PI*2)
   else{c.moveTo(-9,2);c.lineTo(4,-4);c.lineTo(8,3);c.lineTo(-2,5)}
   c.fill();c.restore()
  }
  c.restore()
 }
 function trace(surface,sprite,x,y,rate){
  const a=byCell.get(sprite?.closest('.cell'))
  // 관절 요리몬은 저마다 따로 그린 투사체를 쏜다
  if(!active(a)||a.n>100||a.n<71)return false
  if(a.at-a.cast<.065)return true
  emit(surface,a,x,y,rate,false)
 }
 function emit(surface,a,x,y,rate,skill){
  if(!active(a)||!a.out||!impactPrefs.sprites||!surface||(!skill&&surface.childElementCount>48))return
  // The flight surface may use display:contents in a shadow root.
  const rect=globalThis.nyamFrameRect||(el=>el.getBoundingClientRect())
  const host=globalThis.stdPower?.low?$('enemies'):(surface.getRootNode().host||surface)
  // In locked waves the rig moves inside its canvas. A camera kick moves the
  // whole arena, so store only relative placement, never screen coordinates.
  const stable=globalThis.stdPower?.low&&globalThis.stdTurn?.phase==='fight'
  let geo=a.geo
  // The first volley can run before ResizeObserver. Never force layout in a hit.
  if(stable&&(!geo||geo.host!==host||geo.vw!==innerWidth||geo.vh!==innerHeight||
     geo.at!==player.board[a.i]?.largeAt||Math.abs(geo.lane.width-laneWidth)>1||Math.abs(geo.lane.height-laneHeight)>1)){
   if(!laneWidth||!laneHeight)return
   const [cx,cy]=unitCenter(a.i,player.board[a.i]),side=Math.min(laneWidth*.24,laneHeight*.48)
   geo={lane:{width:laneWidth,height:laneHeight},x:cx*laneWidth*.01-side/2,y:cy*laneHeight*.01-side/2,width:side,height:side}
  }else if(!stable){
   geo=measureRig(a,host,rect)
   if(!geo)return
   a.geo=stable?geo:null
  }
  const lane=geo.lane
  const keys=a.n===96?(!skill?['head8']:globalThis.stdPower?.low?['head0','head3','head6','head8']:attacks[a.n].from):attacks[a.n].from
  for(const key of keys){
   const point=a.out[key]
   const sx=geo.x+geo.width*point.x/a.canvas.width
   const sy=geo.y+geo.height*point.y/a.canvas.height
   const dx=x*.01*lane.width-sx,dy=y*.01*lane.height-sy,r=hypot(dx,dy)
   if(r<8)continue
   const dur=Math.max(110,(skill?358:a.n===100?242:a.n===92?266:187)/rate)
   if((skill||globalThis.stdPower?.low)&&globalThis.stdBattleFx?.rigWake?.(a.n,key,sx,sy,r,atan2(dy,dx),dur,skill))continue
   const el=document.createElement('canvas'),c=el.getContext('2d')
   const start=performance.now()
   el.width=Math.ceil(r+48);el.height=164;el.className='v53Impact'
   el.style.cssText='position:absolute;pointer-events:none;left:'+(sx-24)+'px;top:'+(sy-82)+'px;width:'+el.width+'px;height:164px;transform-origin:24px 82px;rotate:'+atan2(dy,dx)+'rad'
   surface.append(el);c.translate(24,82)
   function draw(now){
    const t=cl((now-start)/dur)
    if(t>=1||!el.isConnected){el.remove();return}
    c.clearRect(-24,-82,r+48,164)
    regalia.trail(c,a.n,r,t,key,skill)
    requestAnimationFrame(draw)
   }
   draw(start)
  }
 }
 function land(cell,t){
  const a=byCell.get(cell)
  if(!active(a))return
  a.phase=t-.75*a.at;a.prev=performance.now();a.last=-Infinity
  renderActor(a,a.prev)
 }
 return {attacks,gather,ribbon,load,pose,paint,windPhase,template:n=>cuts[n].map(row=>row.slice()),mount,land,sync,pulse,tick,trace,compactHits}
})()
