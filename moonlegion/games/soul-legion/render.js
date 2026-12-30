// Keep the ground projection for telegraphs, reach and hit tests. Only lift
// the sprite, insignia and health bar. Flying fighters dip when they strike.
function flightHeight(u){
 if(!airborne(u))return 0
 const height=u===H?30:u.rear?14:u.boss||u.regent||u.alpha?33:24
 if(quiet)return height
 return height+sin(clock*4.5+u.id*1.73)*4-min(1,(u.atk||0)*4)*height*.47
}
function world(patient=veteranCrisis()){
 const zoom=cam.zoom*(1+pulse*.043), w=W/zoom,h=B/zoom,X=cam.x-w/2,Y=cam.y-h/2
 c.save();c.scale(zoom,zoom);c.translate(-X+(fxRoll()-.5)*shake-cos(recoil)*rumble*pulse*8,-Y+(fxRoll()-.5)*shake-sin(recoil)*rumble*pulse*8)
 if(G.realm?.nest)denFloor(X,Y,w,h);else if(G.realm)realmFloor(X,Y,w,h);else ground(X,Y,w,h)
 if(G.eclipse)nightSky(X,Y,w,h)
 if(!G.realm&&targetCamp()!==3&&dist(H,camps[3])<1500){
  let a=camps[3];dot(a.x,a.y,426,'#65286d4d','#f6b7ff',6)
  for(let i=0;i<40;i++){let b=clock*.07+i*TAU/40;star(a.x+cos(b)*426,a.y+sin(b)*426,13)}
 }
 const visible=o=>o.x>X-167&&o.x<X+w+167&&o.y>Y-32&&o.y<Y+h+270
 if(G.realm){
  if(!G.realm.nest)realmObjects(visible)
  for(const m of G.mines){
   if(m.rite!=null)riteGround(m)
   else dot(m.x,m.y,m.r,m.good?'#91ffff4e':'#ff4b6366',m.good?cyan:'#ff3e50',3)
  }
  if(G.realm.nest)royalSignal()
 }
 else{
  travelArt(X,Y,w,h);denArt();warArt(visible);mythGround()
 }
 if(G.sky){
  box(X-45,Y-45,w+90,h+90,0,'#1a144966')
  skyFloor(G.sky)
 }
 if(G.reef){
  box(X-50,Y-50,w+100,h+100,0,'#082b5554')
  reefAim(G.reef,false)
 }
 if(G.tide)floodBed(G.tide)
 if(G.footpath)lotusBridge(G.footpath)
 if(G.bastion)stoneCircle(G.bastion,false)
 if(G.raid)trialGround()
 if(G.flank){
  const u=ambusher()
  if(u){
   const q=G.flank
   // This moving projection telegraphs the rear attack only, not a hero hitbox.
   const zones=riteShape(riteFamily(u),u,{x:H.x,y:H.y+309},2)
   c.save()
   for(const z of zones){
    c.setLineDash([13,7]);c.lineDashOffset=-clock*28
    paint(ritePath(z),'#ff28442b','#ff395abc',3)
   }
   c.restore()
   el(u.x,u.y,75,37,'#64142682',ink,7)
   el(u.x,u.y,75,37,null,'#ff5960',5)
   el(u.x,u.y,72*(1-q.t/q.s),34*(1-q.t/q.s),'#ff5037a8')
  }
 }
 let rear=0,actors=G.units.filter(u=>!u.reserve&&visible(u)&&u.hp>0&&(!u.rear||rear++<48));actors.push(H)
 let dense=actors.length>36
 const crowd=clamp((actors.length-16)/43,0,1)
 const featured=u=>u.good&&(u.id===G.standardId||G.retinue?.includes(u.id))
 const leaders=actors.filter(a=>!a.good&&(a.boss||a.alpha||a.elder||a.regent||a.raider))
 const focus=u=>dist(H,u)<123||leaders.some(a=>dist(a,u)<106)
 const sky=[],layers=Terrain.collect(X,Y,w,h)
 for(let u of actors){
   const flying=airborne(u)
   if(flying)sky.push(u);else layers.push(u)
   if(u.rear)continue
   let r=u===H?33:u.good?24*fieldScale(u,summonGrade(u),crowd):u.boss?48:23
   if(flying){
    el(u.x,u.y+2,r*.98,r*.34,'#19374a45')
    if(!dense)el(u.x,u.y+2,r*.58,r*.21,'#18304c33')
    continue
   }
   el(u.x,u.y+2,r*1.13,r*.41,'#23423050')
   if(!dense)el(u.x,u.y+1,r*.71,r*.29,'#19334546')
   if(!G.realm&&lakeAt(u.x,u.y))el(u.x,u.y,r*1.24+sin(clock*4)*3,10,null,'#b2ffffba',2)
 }
 if(tier()||G.recall){
  let col=G.recall?'#85ffbd':tier()===3?gold:cyan
  glow(H.x,H.y-15,109,col+'72')
  withAt(H.x,H.y,1,0,()=>{el(0,0,60,25,null,col,2);for(let i=0;i<6;i++)star(cos(clock*2+i*1.047)*60,sin(clock*2+i*1.047)*25,7,col)})
 }
 for(let b of G.blasts){
  if(b.cap){bloomGround(b);continue}
  if(b.ridge){
   for(let j=-1;j<=1;j++)withAt(b.x+34*j,b.y+18,1,j*.25,()=>p('M-13 0 L0 -52 13 0Z','#ffd060','#702746',4))
  }
  dot(b.x,b.y,b.r,'#f32b353e','#fff1c7',5);dot(b.x,b.y,b.r*(1-b.t/b.s),'#ff232b77');dot(b.x,b.y,b.r,null,'#ed303e',3)
  txt('!',b.x,b.y,44,'#ffeed7','#bb1f35',6)
 }
 let signals=0
 for(const u of actors){
  if(!u.good||!u.exitRun||u.rear||dist(u,u.exitRun)<24)continue
  if(signals++>=(dense?6:10))break
  escapeArrow(u)
 }
 for(let f of effects)if(['puff','after','ring','rite'].includes(f.kind))effect(f)
 // In a dense battle, paint incidental weapon trails behind the chief and knight.
 const behind=f=>['swipe','beam','dust','plus','nova','storm','wave','glance'].includes(f.kind)
 // A flying sprite always clears roofs, trees and ground troops. Depth is
 // still sorted within the air layer, with the mounted rider drawn last.
 layers.sort((a,b)=>a.y-b.y)
 sky.sort((a,b)=>a===H?1:b===H?-1:a.y-b.y)
 for(const u of sky)layers.push(u)
 let trails=dense
 for(let u of layers){
  if(trails&&(u===H||leaders.includes(u))){
   trails=false
   let strokes=0
   for(const f of effects){
    if(!visible(f)||!behind(f))continue
    if(f.kind==='swipe'&&(focus(f)||strokes++>=14))continue
    if((f.kind==='dust'||f.kind==='plus')&&focus(f))continue
    c.globalAlpha=f.kind==='beam'||f.kind==='swipe'?.5:.88
    effect(f)
   }
   c.globalAlpha=1
  }
  c.save()
  let waterline=0
  if(u.s){
   paintTerrain(u)
  }else{
   let player=u===H
   if(!player&&u.good&&u.y>H.y&&u.y-H.y<70&&abs(u.x-H.x)<39)c.globalAlpha*=.68
   const lift=flightHeight(u)
   if(!player&&lift&&abs(u.x-H.x)<42&&abs(u.y-lift-H.y)<62)c.globalAlpha*=u.good?.53:.8
   c.translate(u.x,u.y-lift)
   if(lift&&!dense&&!quiet&&!u.rear&&(u.moving||player&&moving)){
    // Paired short slipstreams show which side of an obstacle a flyer is on.
    const sway=sin(clock*8+u.id)*3
    withAt(0,0,u.face,0,()=>{
     for(let i of [-1,1])withAt(-15,-12+sway+i*10,1,0,()=>{
      p('M-29 3 Q-17 -2 1 0 Q-16 1 -29 3',u.good?'#dbfffdde':'#fff6cbbd')
     })
    },1)
   }
   const rank=u.good&&!player?summonGrade(u):0
   const compact=dense&&!featured(u)&&!u.alpha&&!u.boss
   if(u.good&&u.id===G.standardId){
    const color=summonColors[summonGrade(u)]
    el(0,-3,35,13,null,color,3)
    flagIcon(-27,-64,color,1.14)
    jewel(-27,-46,.66,color)
   }
   if(u.rear){
    c.globalAlpha*=.78
    withAt(0,sin(clock*6+u.id)*2,.43+rank*.035,0,()=>{
     if(u.crown)return royalBody(u.crown-1,true)
     if(rank)honorsBack(rank,true,u)
     sprite('rear'+u.k+'-'+tierOf(u.k)+'-'+(G.paths[u.k]||0),0,0,118,112,103,()=>minion(u.k,true,false,1,0,0),.85)
    })
    c.restore();continue
   }
   const wet=!lift&&!G.realm&&!G.footpath&&(!dense||player||u.boss||featured(u))&&
    (lakeAt(u.x,u.y,-10)||canal(u.x,u.y))
   if(wet){
    const walk=player?moving:u.moving,t=quiet?0:clock*(walk?2.7:.7)+u.id
    const size=player&&G.riding!=null||u.boss?45:player?34:24
    waterline=size
    const swell=t%1
    el(0,-3,size+15*swell,7+6*swell,null,'rgba(217,255,255,'+(.8-.8*swell)+')',2.4)
    c.beginPath();c.rect(-420,-520,840,511);c.clip()
   }
   if(u.alpha)alphaAura(u)
   if(u.shield>0&&active(u,'수막'))el(0,-27,37,39,'#64ffff48',cyan,2)
   if(u.flash>.058&&!player&&!quiet){
    const f=accent
    if(f?.game===G&&G.time-f.at<.10&&hypot(u.x-f.x,u.y-30-f.y)<65){
     const kick=f.power*u.flash/.12
     c.translate(cos(f.dir)*kick*12,sin(f.dir)*kick*11)
     c.rotate(kick*.13*Math.sign(cos(f.dir)))
    }
    c.scale(1.14,.83);c.translate(0,-6)
   }
   if(u.flash>.05){glow(0,-24,55,'#ffdc9dca');c.globalAlpha=.76}
   if(player){
    if(!quiet&&accent?.game===G&&G.time-accent.at<.13&&H.atk>0){
     const reach=accent.power*11*(1-(G.time-accent.at)/.13)
     c.translate(cos(accent.dir)*reach,sin(accent.dir)*reach)
    }
    if(H.inv>0&&H.inv<.39)c.globalAlpha=.78+.18*sin(clock*47)
    if(dense){
     glow(0,-39,90,'#513adffa')
     el(0,-40,61,66,'#251b5970','#ffef96',3)
     el(0,-5,62,25,null,cyan,4)
     for(let i of [-1,1])star(i*62,-6,10)
    }
    if(chapter>0){
     glow(0,-47,66,['','#79ebff73','#ffd77a91','#f282ff96'][chapter])
     for(let i of [-1,1])withAt(-5,-20,i,0,()=>{
      for(let j=0;j<chapter;j++)withAt(0,-j*10,1,j*.06,()=>{
       p('M10 0 Q41 -6 57 -36 Q59 -11 47 -6 L52 -6 Q43 8 17 8Z',['','#8eeeff','#ffce5e','#ffc4ff'][chapter],ink,2)
       p('M23 2 Q42 -4 52 -19',null,light,2)
      })
     },1)
    }
    if(legacy.job!=null){
     let accent=careers[legacy.job][4]
     for(let i of [-1,1])withAt(i*26,-23,i,0,()=>{
      if(legacy.job===0)withAt(4,6,.64,-.66,()=>blade(2))
      if(legacy.job===1)flame(12,1,.93,accent)
      if(legacy.job===2)icon(4,6,-2,.65)
     },1)
    }
    const body=()=>{
     const walk=G.riding!=null?0:H.walk
     if(H.atk>0)SwordMotion.knight(tier(),walk,H.face,H.combo,H.angle,1-H.atk/(H.duration||.21))
     else hero(tier(),walk,0,H.face)
    }
    if(G.riding!=null)Steed.draw(G.riding,H.walk,H.face,body)
    else body()
    fairyTrail()
    if(G.gates?.saga?.stars>=3)skyCoronet(G.gates.saga.stars)
    if(chapter>=2){
      el(0,-101,26,6,null,ink,6);el(0,-101,26,6,null,chapter===2?gold:cyan,3)
      star(cos(clock*3)*26,-101+sin(clock*3)*6,9)
    }
   }else{
    if(G.sky?.id===u.id)skyThrone(G.sky)
    if(G.reef?.id===u.id)reefThrone(G.reef)
    if(G.tide?.id===u.id)floodThrone(G.tide)
    let s=u.boss?(u.good?1.31:1.78):1.05+u.t*.035
    if(!u.good&&u.habitatId!=null)s=u.regent?u.officer?1.72:2.25:u.elite?1.38:.82+min(.32,u.lv*.01)
    if(u.elder){
     s=2.32
     glow(0,-82,131,'#de526d94');el(0,-4,76,26,null,gold,4)
     for(let i=0;i<9;i++)star(76*cos(clock+i*TAU/9),-67+76*sin(clock+i*TAU/9),10,trim)
    }
    if(u.oathRank>=4&&!u.good){
     withAt(0,0,s*(u.good&&dense?.76:1),0,()=>astralMantle(u.oathRank,u.good,G.raid?.stage))
    }
    if(G.sky?.id===u.id)s=2.25
    if(G.reef?.id===u.id)s=2.02
    if(G.tide?.id===u.id)s=2.07
    if(u.raider){
     s=u.good?1.25:1.69
     if(!u.good){
      glow(0,-52,96,'#ff4154bb')
     }
    }
    if(u.alpha)s=u.good?1.27:(u.myth!=null?2.07:1.78)+u.grade*.16
    if(u.good){
     s=fieldScale(u,rank,crowd)
     if(rank>=3&&!compact&&featured(u)){
      el(0,-1,37*s,12*s,'#3b20586e',ink,5)
      el(0,-1,37*s,12*s,null,summonColors[rank],2.6)
     }
     if(rank&&!u.crown)withAt(0,0,s,0,()=>honorsBack(rank,compact,u))
    }
    if(u.sentinel&&(!u.good||!compact))sentinelMantle(u,s)
    if(u.crown)s=u.good?max(s,1.5):2.35
    if(dense&&u.boss&&!u.good){glow(0,-57,112,'#a82734f9');el(0,-2,67,23,null,'#ff4838',6)}
    if(u.boss&&!u.good&&ward(u))el(0,-47,75,73,'#ffffbe59',gold,5)
    if(G.mirage?.id===u.id)moonSeal(u)
    if(u.guard)el(0,0,32,12,'#e3442166',gold,3)
    let phase=u.walk?round(sin(u.walk)*2):0
    let swing=round(sin(u.atk/.29*PI)*2)
    const casting=u.regent&&channel(u)
    const brace=casting?1-casting.t/casting.s:0
    withAt(-brace*7*u.face,sin(clock*4+u.id)*1.5,s*u.face,-.13*brace*u.face,()=>{
     if(u.crown){royalBody(u.crown-1,u.good,phase*.55,swing*.5,brace,u.enraged);return}
     const charge=u.k===0&&u.boss&&!u.good&&growingCap()
     if(u.k<8&&(charge||u.prep!=null||swing)){
       const wind=charge?1-charge.t/charge.s:u.prep==null?0:clamp(1-u.cd/.28,0,1)
       Grove.pose(u.k,wind,swing*.5,()=>minion(u.k,u.good,u.boss,u.t,phase*.7,swing*.5-wind*.68))
     }else if(u.k>=8&&u.k<16&&(swing||!dense||u.boss)){
       Moonfolk.pose(u.k,phase,swing*.5,()=>minion(u.k,u.good,u.boss,u.t,phase*.7,swing*.5))
     }else if(dense&&!u.boss&&!u.alpha&&!u.regent&&!swing){
       sprite('mob'+u.k+'-'+u.t+u.good+(u.k>=128&&u.good?'-'+tierOf(u.k)+'-'+(G.paths[u.k]||0):''),0,-abs(phase)*1.8,118,112,103,()=>minion(u.k,u.good,false,u.t,0,0),1.1)
     }else minion(u.k,u.good,u.boss,u.t,phase*.7,swing*.5)
    },s*(1-.12*brace))
    if(u.k>>3===5&&!u.shell||G.waveGuard?.until>G.time&&G.waveGuard.targets[u.id])waveArmor(s)
    if(u.k>>3===6&&!dense&&u.k!==54)el(0,0,29,8,null,'#ddfffdad',2)
    if(u.plume>G.time&&G.skyId&&(!dense||u.boss||u.alpha||dist(u,H)<180))windFeather(12,u.boss?-158:-65,.85,.59,cyan)
    if(u.stoneGift&&!u.good){
     withAt(0,-5,s*u.face,0,()=>{
      const cracks='M-24 -61 L-15 -50 -22 -42 -18 -32 M20 -52 L13 -46 22 -41 18 -31 M-36 -31 L-43 -24 -31 -16 -40 -10'
      p(cracks,null,ink,4)
      p(cracks,null,'#ffe869',1.7)
     },s)
    }
    if(rank)withAt(0,0,s,0,()=>honorsFront(rank,compact))
    if(u.alpha&&(!u.good||rank<4))alphaCrown(u)
    if(u.tracker!=null)mythMarker(u,s)
    if(featured(u)){
     const high=u.id===G.standardId
     withAt(0,-(rank===5?116:rank===4?99:83)*s,.9,0,()=>{
      const co=summonColors[rank]
      box(-36,-13,72,25,9,'#241d42ef',co,1.9)
      txt(u.myth!=null?myths[u.myth].name:summonTitles[rank],8,1,17,co,null)
      if(high)flagIcon(-18,0,co,.68)
      else star(-18,0,8,gold)
     })
    }
    if(u.id===G.escortId){
     el(0,1,35,13,null,'#ffed94',2.6)
     icon(4,-29,-53+2*sin(clock*3),.54)
    }
    if(u.good&&rank<3&&tierOf(u.k)&&(!dense||u.boss)){
      let col=G.paths[u.k]>=2?'#ffbafc':gold
      if(tierOf(u.k)===2)el(0,-70,14,4,null,col,3)
      star(18,-47,7,col)
    }
    if(u.good&&u.t>1&&!dense)star(-22,-57+4*sin(clock*6+u.id),5,u.t===3?gold:cyan)
   }
  }
  c.restore()
  if(waterline){
   const size=waterline
   el(u.x,u.y-8,size,4,'#63d3e4b5')
   el(u.x-size*.35,u.y-8,size*.47,1.5,'#f3ffff')
   el(u.x+size*.68,u.y-9,size*.23,1.6,'#f3ffff')
  }
 }
 let chasing=false
 for(let b of G.shots){
  if(b.sideArc){chasing=true;continue}
  if(dense&&b.good&&focus(b))continue
  let co=b.good?cyan:'#ff672c'
  glow(b.x,b.y-23,24,co+'ae')
  withAt(b.x,b.y-23,1,b.a,()=>{p('M-31 0 L0 -6 6 0 0 6Z',co,ink,2);dot(0,0,4,light)})
 }
 for(let u of actors){
  if(u.rear||u.alpha&&!u.good)continue
  const altitude=flightHeight(u)
  let x=u.x,y=u.y-altitude-(u===H?122:(u.k===8||u.k===16||u.k===24||u.k===32||u.k===40||u.k===48)&&u.boss?110:u.k===0&&u.boss?105:u.k===1?60:u.k===10?75:83)*(u.boss?(u.good?1.35:1.74):1)
  if(u===H){
   if(dense)continue
   withAt(x,y+sin(clock*4)*3,1,0,()=>{p('M-12 -8 L0 -5 12 -8 0 5Z',gold,'#61363a',2.7);p('M-9 -7 L0 -5 9 -7',null,light,2)})
  }else if(u.good){
   if(u===patient){
    withAt(x,y,1,0,()=>{
     box(-24,-6,48,12,6,ink)
     box(-22,-4,max(2,44*u.hp/u.max),8,4,'#ff5c71')
     p('M-8 -15 H-3 V-20 H3 V-15 H8 V-9 H3 V-4 H-3 V-9 H-8Z','#ffcc73',ink,2)
    })
    continue
   }
   if(dist(H,u)<(dense?127:85)&&u.y>H.y-90||dense&&leaders.some(a=>dist(a,u)<102))continue
   if(actors.length>22)y+=16
   if(dense&&u.hp>u.max*.62&&!u.boss)continue
   if(u.hp<u.max*.98)meter(x-17,y-1,34,6,u.hp/u.max,'#48e5ed','#75fcd5')
   else withAt(x,y-1,1,0,()=>p('M0 -5 L6 0 0 6 -6 0Z',cyan,'#145771',2))
  }else if(u.habitatId!=null){
   realmLabel(u,dense,altitude)
  }else if(u.raider){
   c.save();c.translate(0,-altitude)
   const winding=u.id===G.flank?.id
   txt(winding?'기습대장':'격파 기회!',x,u.y-153,21,winding?'#ffc680':cyan,ink,5)
   meter(x-50,u.y-137,100,10,u.hp/u.max,winding?'#ee3255':'#2989dd',winding?'#ffb256':cyan)
   if(winding){
    box(x-49,u.y-136,34,8,3,'#ffbb49')
    box(x-17,u.y-138,3,12,1,ink)
   }
   if(winding)withAt(x,u.y-106+sin(clock*7)*4,1,0,()=>{
    p('M-19 -13L0 -5 19 -13 0 7Z','#ff5137',ink,3)
    p('M-14 -11L0 -5 14 -11',null,light,2)
   })
   c.restore()
  }else if(dist(H,u)<550||u.hp<u.max||u.boss){
   if(dense&&!u.boss&&!u.guard&&!u.captain&&focus(u))continue
   let w=u.boss?86:39
   if(u.mark&&u.mark.end>G.time)dot(x-w/2-8,y+3,6,tint[u.mark.el],ink,2)
   if(u.captain)flagIcon(x,y-17,'#fa4546',1.12)
   if(G.sky?.id===u.id||G.reef?.id===u.id)continue
   if(G.tide?.id===u.id)y-=floodLift(G.tide)+25
   if(u.boss)txt(G.tide?.id===u.id?'해일 소환':ward(u)?'방어막':G.ore?.id===u.id?'갑주 충전':types[u.k]+' 족장',x,y-18,22,'#ffe499',ink,5)
   if(u.guard){jewel(x,y-11,1.3,'#ff452d');star(x,y-11,5)}
   meter(x-w/2,y,w,u.boss?10:7,u.hp/u.max,'#df324b','#ff7664')
  }
 }
 for(let f of effects)if(!['puff','after','ring','rite','beacon'].includes(f.kind)&&visible(f)){
  if(dense&&behind(f))continue
  if(dense&&f.kind==='text'&&(f.s1==='+1'||f.r<19)&&dist(H,f)<180)continue
  if(dense&&(f.kind==='soul'||f.kind==='lost')&&focus(f))c.globalAlpha=.54
  effect(f)
  c.globalAlpha=1
 }
 paintContact()
 if(G.raid)sealPointer()
 // Keep spirits above the knight's wide finisher, below hostile targeting marks.
 if(chasing)for(const b of G.shots)if(b.sideArc)foxArrow(b)
 if(G.bastion)stoneCircle(G.bastion,true)
 if(G.ore){const chief=leaders.find(u=>u.id===G.ore.id);if(chief)oreOrbit(chief)}
 if(G.footpath)pathGlow(G.footpath)
 if(G.riders)nightCavalry(G.riders)
 if(G.reef)reefAim(G.reef,true)
 if(G.swoop)falconDive(G.swoop)
 if(G.sky)skyFlight(G.sky)
 if(G.tide)surgingWater(G.tide)
 if(G.eclipse)nightChains(G.eclipse,leaders.find(u=>u.id===G.eclipse.id))
 for(let f of effects)if(f.kind==='beacon')effect(f)
 for(const m of G.mines)if(m.rite!=null)riteOverlay(m)
 const prey=rareEnemy()
 if(prey)huntAim(prey)
 for(let b of G.siege)if(!b.side&&!b.lead)siegeAim(b)
 if(dense){
  let xx=H.x,yy=H.y-139
  p('M'+xx+' '+yy+' l-17 -18 17 5 17 -5Z',gold,ink,3.5)
  if(rear){let n=G.units.reduce((n,v)=>n+(v.good&&v.rear&&!v.reserve&&v.hp>0?1:0),0);txt('후열  '+n,xx,H.y+254,19,cyan,ink,5)}
 }
 for(let b of G.blasts){
  if(b.cap){bloomAim(b);continue}
  dot(b.x,b.y,b.r,null,'#ff3439',4)
  let arc=new Path2D();arc.arc(b.x,b.y,b.r,-PI/2,-PI/2+TAU*(1-b.t/b.s));paint(arc,null,'#ffe890',5)
 }
 for(let b of G.siege){
  if(b.returning)returnArc(b)
  else if(b.lead)siegeAim(b)
 }
 for(let i=0;i<80;i++){
  let x=sin(i*83)*970+cos(clock*.75+i)*16,y=cos(i*578)*542+sin(clock+i)*18
  let a=.5+.48*cos(clock*1.45+i);c.globalAlpha=a
  if(i%4)dot(cam.x+x,cam.y+y,2.1,'#ffffab');else star(cam.x+x,cam.y+y,5,'#fff9a5')
 }
 c.restore()
 sprite('vignette'+(H.hp<H.max*.25)+W+B,W/2,B/2,W,B,B/2,()=>{
 c.translate(-W/2,-B/2)
 let g=c.createRadialGradient(W/2,B*.49,B*.28,W/2,B*.49,hypot(W,B)*.56)
 g.addColorStop(0,'#1d564900');g.addColorStop(.68,'#12593b17');g.addColorStop(1,H.hp<H.max*.25?'#a300417f':'#0639357a')
 c.fillStyle=g;c.fillRect(0,0,W,B)
 },.34)
}
// Officers mark the escape direction on the field. Keep paths beneath actors.
function escapeArrow(u){
 const a=u.exitRun,d=min(105,dist(u,a)),co=a.guide===u.id?'#fff5ae':'#7dffed'
 withAt(u.x,u.y,1,ang(u,a),()=>{
  const line=new Path2D()
  line.moveTo(0,0);line.lineTo(d-13,0)
  paint(line,null,'#15274888',9);paint(line,null,co+'c5',3)
  withAt(d,0,1,0,()=>{
   p('M-18 -11 L1 0 -18 11 -12 0Z',co,ink,2.5)
   if(!quiet)star(-7,0,4+2*sin(18*clock))
  })
 })
}
function rallyBeacon(t){
 const span=quiet?1:min(1,t*5),r=57+span*55
 c.globalAlpha*=min(1,(1-t)*3)
 el(0,0,r,r*.48,'#3affc819','#125665ba',8)
 el(0,0,r,r*.48,null,'#aaffea',3)
 for(let i=0;i<8;i++){
  const a=PI*i/4+(quiet?0:t*.4)
  star(cos(a)*r,sin(a)*r*.48,8,'#fff9bc')
 }
 withAt(0,-90-12*span,span,0,()=>{
  for(const k of [-1,1])withAt(0,0,k,0,()=>{
   p('M8 -3 Q38 -4 68 -23 Q62 -4 45 1 L54 0 Q39 18 10 12Z','#90fff1',ink,3)
   p('M15 5 Q40 4 52 -6',null,'#fffdeb',3)
  },1)
  p('M-20 -15 L0 -21 20 -15 17 6 Q14 18 0 25 Q-14 18 -17 6Z',gold,ink,3)
  p('M-14 -11 L0 -15 14 -11 11 5 Q11 10 0 18 Q-11 10 -11 5Z','#177e87',ink,2)
  star(0,0,13)
 })
}
function effect(f){
 let a=f.t/f.s,t=1-a,r=f.r,col=f.co
 let follow=f.kind==='slash'&&H.atk>0
 withAt(follow?H.x:f.x,follow?H.y-(G.riding!=null?68:26):f.y,1,0,()=>{
  c.globalAlpha*=min(1,a*2)
  switch(f.kind){
   case 'joinAttack':{
    const ease=1-(1-min(t*1.37,1))**2,side=sin(ease*PI)*f.lane
    const dir=atan2(f.dy,f.dx)
    const x=f.dx*ease-side*sin(dir),y=f.dy*ease+side*cos(dir)-27
    if(!quiet){
     withAt(x,y,.95,dir,()=>p('M-81 0 Q-37 -1 -7 -14 L12 0 -7 14 Q-32 2 -81 0Z','#59f6ffb8',light,1.6))
     withAt(x,y+18,f.dx<0?-.8:.8,.18*sin(ease*TAU),()=>minion(f.k,true,false,1,1,.88),.8)
    }
    if(quiet||t>.43)star(f.dx,f.dy-30,29*max(0,sin((t-.43)*PI/.57)),light)
    break
   }
   case 'wingOrder':wingOrder(f,t);break
   case 'skyBurst':case 'skyRush':skyExplosion(f,t);break
   case 'lift':updraft(t,r,snowSky);break
   case 'pearlBreak':pearlSplash(f,t);break
   case 'riposte':case 'surge':undertow(f,t);break
   case 'beacon':rallyBeacon(t);break
   case 'duskSeal':case 'duskCut':nightFlash(f,t);break
   case 'fracture':case 'ridge':stoneBurst(f,t);break
   case 'moonRing':moonFlash(f,t);break
   case 'bloom':bloomBurst(f,t);break
   case 'canopy':canopyArt(t);break
   case 'rite':riteImpact(f,t);break
   case 'breakRite':riteShatter(t,col);break
   case 'shatter':shattered(t);break
   case 'breath':breath(f,t,a);break
   case 'afterWild':c.globalAlpha*=.48;minion(f.k,false,false,0,0,0);break
   case 'pact':case 'oath':{
     const small=f.kind==='oath',scale=small?.83:1,rad=r*min(1,t*5)
     glow(0,-22,r,'#4a19c4bc')
     el(0,0,rad,rad*.48,'#4f1da675',cyan,4)
     el(0,0,rad*.82,rad*.39,null,gold,2)
     for(let j=0;j<8;j++){
      let b=(clock*1.6+j*PI/4),x=cos(b)*rad,y=sin(b)*rad*.48
      jewel(x,y,scale);flame(x,y-18,scale*(1+sin(clock*5+j)*.26),cyan)
     }
     if(small)withAt(0,-88*t,1.23,0,()=>f.crown?royalBody(f.crown-1,true):minion(f.k,true,true,3,0,0))
     else{
      let h=235*sin(t*PI)
      for(let i of [-1,1])withAt(0,0,i,0,()=>p('M0 0 L69 '+(-h)+' L40 0Z','#a9ffff65'),1)
      star(0,-h,28)
     }
     break
    }
   case 'glance':SwordMotion.contact(f.dir,t,false,true);break
   case 'impact':
    if(f.small){star(0,0,28*a,col);star(0,0,16*a,'#fff')}
    else SwordMotion.contact(f.dir,t,f.heavy,false,f.co)
    break
   case 'total':
    withAt(0,-27*t,1+.13*max(0,1-6*t),0,()=>{
     box(-104,-21,208,42,20,'#231b36ed',trim,2)
     txt(f.count+'회 적중',-47,1,20,cream,null)
     txt(round(f.total),47,1,29,trim,null)
    })
    break
   case 'wave':case 'nova':case 'judgement':specialArt(f,t,a);break
   case 'text':c.scale(1+.4*max(0,1-t*4),1+.4*max(0,1-t*4));txt(f.s1,f.dx*t,-52*t,r,col,ink,4);break
   case 'plus':box(-3,-10-30*t,6,20,2,col);box(-10,-3-30*t,20,6,2,col);break
   case 'soul':case 'lost':
    SwordMotion.soul(t,f.kind==='lost',effects.length>85)
    break
   case 'dust':star(f.vx*t,f.vy*t+32*t*t,r*a,col);break
   case 'beam':{c.beginPath();c.moveTo(0,0);c.lineTo(f.to.x-f.x,f.to.y-f.y-12);c.strokeStyle=col;c.lineWidth=r;c.stroke();break}
   case 'ring':el(0,0,r*(1-a*a),r*(1-a*a)*.77,null,col,9*a);break
   case 'puff':dot(0,-t*14,r*a,col+'9b');break
   case 'after':
    c.globalAlpha=a*.31
    Regalia.trail(tier(),f.face)
    if(f.frost){
     c.globalAlpha=a
     withAt(0,4,.54+.10*f.frost,-f.face*.32,()=>{
      p('M-10 0 L-12 -22 -4 -16 2 -40 9 -8 15 -15 11 0Z',cyan,'#5054ab',2)
      p('M-4 -1 L2 -35 3 -9Z',light)
     })
    }
    break
   case 'storm':
    let radius=r*(1-a**3)
    glow(0,0,radius,'#9942ff91');dot(0,0,radius,'#773df74d',col,12*a)
    for(let j=0;j<10;j++){
     let b=j*.628+t*5
     withAt(0,0,1,b,()=>{let arc=new Path2D();arc.arc(0,0,radius*.92,-.51,0);paint(arc,null,cyan,7*a);ghost(radius*.92,0,.74,light)})
    }break
   case 'slash':SwordMotion.cut(f,t);break
   case 'swipe':
    let big=f.kind==='slash',span=f.heavy?TAU-.01:big?3.15:1.8
    c.rotate(f.dir);if(f.flip)c.scale(1,-1)
    let end=span*(min(1,t*2)-.5),start=span*(max(0,t*1.75-.75)-.5)
    for(let i=0;i<3;i++){
     let arc=new Path2D(),rr=r*(1-.075*i)*(.82+.18*t)
     arc.arc(0,0,rr,start,end)
     arc.arc(0,0,rr*(big?.77+.05*i:.86),end,start,true);arc.closePath()
     paint(arc,[big?'#7039ff98':col,col+'bd','white'][i])
    }
    if(big)for(let j=0;j<6;j++){let b=f.dir+j*2;star(r*cos(b)*.74,r*sin(b)*.74,8*a)}
  }
 })
}

// Keep the whole foreground opaque except for a feathered window around the
// knight. Reuse a single cropped canvas, never copy any screen pixels.
let canopyLayer
function terrainArt(o){
 switch(o.k){
  case 'field':return withAt(o.x,o.y,o.s,0,()=>sprite('terrain_'+o.world+'_'+o.big,0,0,224,224,182,()=>habitatProp(Realm.worlds[o.world],o.big),1.16))
  case 'portal':return gateArt(o.home?Realm.home:Realm.sites[Realm.zone(o)].gate,Realm.worlds[G.realm?.w??0],!!o.home)
  case 'relic':return fieldRelic(o.relic)
  case 'watch':return paintWatch(G.posts[o.id])
  case 'landmark':return withAt(o.site.x,o.site.y,1,0,()=>landmark(o.site))
  default:return scenery(o)
 }
}
function paintTerrain(o){
 const ahead=o.y-H.y
 if(airborne(H)||ahead<0||ahead>o.h+10||abs(o.x-H.x)>o.w+39)return terrainArt(o)
 const dst=c,scale=1.18
 if(!canopyLayer){
  const b=document.createElement('canvas');b.width=576;b.height=548
  canopyLayer=b.getContext('2d');canopyLayer.lineJoin=canopyLayer.lineCap='round'
 }
 const x=floor(o.x-o.w-23),y=floor(o.y-o.h-26)
 const w=min(576,Math.ceil((o.w*2+46)*scale)),h=min(548,Math.ceil((o.h+153)*scale))
 c=canopyLayer
 c.save()
 try{
  c.clearRect(0,0,w,h)
  c.scale(scale,scale);c.translate(-x,-y)
  terrainArt(o)
  const hx=H.x,hy=H.y-(G.riding!=null?62:45)
  const mask=c.createRadialGradient(hx,hy,15,hx,hy,G.riding!=null?86:65)
  mask.addColorStop(0,'#000c');mask.addColorStop(.42,'#0006');mask.addColorStop(1,'#0000')
  c.globalCompositeOperation='destination-out';c.fillStyle=mask
  c.fillRect(hx-105,hy-105,210,210)
 }finally{canopyLayer.restore();c=dst}
 dst.drawImage(canopyLayer.canvas,0,0,w,h,x,y,w/scale,h/scale)
}
