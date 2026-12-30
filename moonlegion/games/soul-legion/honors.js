// Battle, roster and inspection all use the same six silhouettes. These parts
// are shared across species and never change collision radii or attack range.
const honorScale=[.94,1.06,1.19,1.34,1.52,1.73]
const honorParts=['영혼의 매듭','비취 깃장식','은빛 대검과 방패','황혼 망토와 쌍정석','태양의 날개와 금륜','여섯 날개와 별의 왕관']
function fieldScale(u,g,crowd){
 const chief=u.boss||u.alpha||u.oathRank>=4
 const champion=u.id===G.standardId||G.retinue?.includes(u.id)
 return honorScale[g]*(chief?1.085:1)*(champion?1.08:1)*(1-crowd*(champion?.11:chief?.16:.25))
}
// Keep the same gold / crowned ivory hierarchy across the four elements.
// Facets, leaf veins, lightning forks and feathers still read at low scale.
const wingNames={불:'화염',땅:'잎새',번개:'뇌광',물:'빙정'}
function wing(el,myth){
 const top=myth?'#fff9df':'#ffe07a',edge=myth?'#ec4378':'#e88a37'
 if(el==='물'){
  p('M0 0 L9 -25 31 -38 30 -30 46 -57 50 -27 41 -12 34 -17 30 -6Z',myth?'#359ecc':'#397cbe',ink,2.6)
  p('M6 -5 L13 -23 27 -33 28 -21 44 -49 36 -20 25 -10Z',top)
  p('M46 -46 L47 -28 40 -16 38 -21Z','#acffff')
  p('M16 -14 L25 -26 M33 -13 L46 -48',null,'#f3ffff',1.7)
 }else if(el==='땅'){
  p('M0 0 Q-6 -26 21 -34 Q38 -39 45 -52 Q60 -21 38 -12 L42 -9 Q27 5 0 0Z',myth?'#40ad85':'#559849',ink,2.6)
  p('M7 -5 Q2 -26 25 -32 Q38 -34 44 -44 Q48 -22 30 -16 L35 -15 Q28 -6 7 -5Z',top)
  p('M5 -3 Q33 -17 44 -43 M19 -11 L20 -23 M28 -20 L39 -24',null,'#338065',2)
  p('M11 -18 Q15 -28 30 -31',null,light,2)
 }else if(el==='번개'){
  p('M-1 -1 L14 -29 28 -29 28 -38 55 -55 44 -32 54 -35 35 -12 43 -12 22 1Z',myth?'#956aff':'#af6029',ink,2.6)
  p('M6 -4 L17 -25 32 -25 32 -36 49 -48 37 -26 46 -29 27 -9 27 -18Z',top)
  p('M12 -8 L29 -21 25 -12 41 -26',null,'#fffdf8',2)
 }else{
  p('M0 0 Q8 -21 25 -25 Q40 -30 52 -51 Q53 -30 43 -22 L50 -26 Q48 -11 32 -8 L38 -6 Q23 4 0 0Z',edge,ink,2.6)
  p('M5 -4 Q12 -20 25 -22 Q41 -29 49 -43 Q42 -22 32 -19 L44 -22 Q32 -11 21 -10 L28 -8Z',top)
  p('M7 -5 Q30 -7 47 -36',null,'#fffde8',1.9)
  p('M8 -4 L22 -12 17 -5Z',myth?'#ff8188':'#fff9d9')
 }
}
function honorsBack(g,small=false,u){
 if(!g)return
 const elType=g>=4?elementOf(u):''
 sprite('honor-back-'+g+elType+(small?'s':''),0,0,188,132,112,()=>{
  const co=summonColors[g],myth=g===5
  if(g===1){
   for(let d of [-1,1])withAt(0,0,d,0,()=>{
    p('M12 -12 L25 -27 40 -32 Q39 -21 34 -20 L38 -21 Q31 -9 17 -9Z','#318a85',ink,2.6)
    p('M19 -13 L37 -29 29 -17 34 -18 26 -14Z',co)
    p('M21 -15 L34 -25',null,light,1.3)
   },1)
   return
  }
  if(g===2){
   p('M-25 -9 L-23 -20 -37 -53 -34 -67 -24 -58 -16 -24 -9 -21 -11 -15Z','#75bdea',ink,3)
   p('M-34 -64 L-28 -54 -19 -23 -24 -22Z','#f4ffff')
   p('M-37 -22 L-30 -17 -14 -22 -11 -29 -9 -18 -34 -11Z',gold,ink,2.3)
   p('M12 -19 L39 -42 43 -39 37 -11 17 -4Z','#427cc9',ink,2.6)
   return
  }
  // Split tails remain visible underneath round-bodied creatures.
  const fabric=['','','','#6e41c7','#b34939','#c82365'][g]
  for(let d of [-1,1])withAt(0,0,d,0,()=>{
   p('M5 -31 Q27 -32 35 -16 L48 1 33 -4 31 3 8 -5Z',fabric,ink,2.7)
   p('M12 -24 Q30 -25 41 -3 L32 -8 24 -14 32 -3 15 -8Z',co)
   p('M12 -6 L29 -1 31 -8 43 -2',null,'#ffe6a0',1.6)
  },1)
  if(g===3){
   for(let d of [-1,1])withAt(0,0,d,0,()=>{
    p('M27 -14 L26 -38 44 -59 46 -35Z','#7041b7',ink,2.6)
    p('M43 -54 L37 -35 29 -24 30 -37Z','#e1baff')
    p('M33 -34 L42 -51',null,light,1.6)
    p('M31 -13 L43 -29 53 -32 46 -18Z','#e9a2fc',ink,2.5)
   },1)
   return
  }
  if(!small){
   const metal=myth?'#ffb17c':'#ffe696'
   el(0,-49,38,40,null,ink,6)
   el(0,-49,38,40,null,metal,3.4)
   el(0,-49,34,36,null,light,1)
   for(let i=0;i<5;i++){
    let a=i*PI/4
    jewel(cos(a)*38,-49-sin(a)*40,.56,co)
   }
  }
  for(let d of [-1,1])withAt(0,0,d,0,()=>{
   for(let j=myth?2:1;j>=0;j--)withAt(16,-19,small?.65:1,(myth?-.19:.01)+j*.46,()=>wing(elType,myth))
   jewel(35,-23,.75,tint[elType])
  },1)
  if(myth&&!small){
   p('M-17 -86 L-21 -101 -9 -94 0 -109 9 -94 21 -101 17 -86 0 -81Z','#ffb544',ink,2.5)
   p('M-16 -97L-8 -91 0 -105 8 -91 16 -97',null,light,2)
   jewel(0,-91,.93,'#ff4978')
  }
 },1.6)
}
function honorsFront(g,small=false){
 if(!g)return
 sprite('honor-face-'+g,0,0,104,56,47,()=>{
  const co=summonColors[g]
  if(g===2){
   p('M18 -26 L31 -33 44 -26 42 -12 31 -3 20 -12Z','#effdff',ink,2.5)
   p('M22 -24 L31 -29 40 -24 38 -14 31 -8 24 -14Z','#316ebe',ink,1.7)
   star(31,-19,8,light)
  }else for(let d of [-1,1])withAt(0,0,d,0,()=>{
   p('M18 -14 L26 -23 36 -19 34 -10 24 -7Z',g===1?'#4fd7a3':g===3?'#9757d1':'#e98e36',ink,2.3)
   p('M21 -14 L27 -20 34 -18',null,light,2)
   jewel(27,-13,.57,co)
  },1)
 },1.6)
 if(g>=3&&!small){
  const a=quiet?0:clock*2
  star(41+sin(a)*4,-46,4+sin(a),light)
  star(-35,-55+cos(a)*4,4,summonColors[g])
  if(g===5)star(10*sin(a),-97,6,light)
 }
}
function decoratedPortrait(u,g,x,y,s){
 withAt(x,y,s,0,()=>{
  el(0,1,29,7,'#15153582')
  honorsBack(g,false,u)
  minion(u.k,true,!!u.boss,u.t||0,0,0)
  honorsFront(g)
 })
}

let inspectAlly=null,inspectGrade=0
function unitStation(u){
 if(u.reserve)return '야영지'
 return u.rear?'후열':'전열'
}
function pinFollower(u){
 if(!u||rosterAfter||!livingMember(u.id)||G.tide||G.flank)return
 const pins=G.retinue??=[]
 if(pins.includes(u.id))G.retinue=pins.filter(id=>id!==u.id)
 else if(pins.length<3)pins.push(u.id)
 else return
 reassemble();sound('guard');save()
}
function honorDetail(u){
 const current=summonGrade(u),g=inspectGrade,co=summonColors[g],preview=g!==current
 const pins=G.retinue||[],pinned=pins.includes(u.id),locked=G.flank||G.tide
 txt(types[u.k],-265,-405,32,light,null,0,'left')
 smallBox(169,-404,194,57,'‹  부대 목록',()=>{inspectAlly=null},false,21)
 targets.at(-1).id='honorBack'
 const t=quiet?0:clock
 frame(-266,-355,532,339,22,grad(-355,-16,'#171937','#433771','#24203f'),co)
 c.save()
 const clip=new Path2D();clip.roundRect(-263,-352,526,333,20);c.clip(clip)
 // The stage stays fixed so the size difference between ranks is visible.
 glow(0,-168,184,co+'84')
 for(let j=0;j<24;j++){
  const x=sin(j*9)*243,y=-330+((j*173+t*9)%294)
  star(x,y,2+2*sin(t+j),co)
 }
 for(let d of [-1,1])withAt(202*d,-356,d,0,()=>{
  p('M-28 0 H28 V218 L0 245 -28 218Z','#201c42',ink,4)
  p('M-22 0 V214 L0 236 22 214 V0',null,co,2)
  star(0,168,15,co);jewel(0,207,.8,co)
 },1)
 el(0,-75,147,26,'#14122c',ink,5)
 el(0,-82,146,24,'#352857',co,2.5)
 el(0,-82,130,19,null,'#e9eeff82',1.5)
 for(let i=0;i<8;i++){
  const a=t*.38+i*TAU/8
  star(cos(a)*133,-82+sin(a)*20,5,light)
 }
 decoratedPortrait(u,g,0,-82+sin(t*3)*2,1.28*honorScale[g])
 c.restore()
 box(-246,-336,126,35,13,'#15162ee8',co,1.5)
 txt(preview?'외형 미리보기':'현재 등급',-183,-317,18,co,null)
 txt('#'+u.id,229,-317,18,light,null,0,'right')
 const part=g>=4?wingNames[elementOf(u)]+(g===5?'의 여섯 날개와 별의 왕관':'의 날개와 금륜'):honorParts[g]
 txt(summonTitles[g]+'  ·  '+part,0,-44,21,co,ink,4)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*89,color=summonColors[i]
  box(x-41,4,82,75,13,i===g?'#524571':'#201c39',i===g?color:'#665781',i===g?3:1.5)
  jewel(x,25,i===g?1.56:1.05,color)
  txt(summonTitles[i],x,57,19,color,null)
  if(i===current)star(x+26,17,7,light)
  add(x-43,1,86,82,()=>{inspectGrade=i},'previewGrade'+i)
 }
 const next=honorSteps[current+1]
 txt(unitStation(u)+'  ·  '+summonTitles[current]+'   공훈 '+honors(u)+(next?' / '+next:'  ·  최고 등급'),0,120,23,trim,null)
 txt('공격 · 치료 · 후열 사격으로 승급   /   기수 협공 '+standardPower[current]+'%',0,153,18,cream,null)
 const count=marching().length
 box(-268,182,536,122,16,'#211c38','#695889',2)
 txt('동행 '+count+' / '+commandLimit()+'     야영지 '+(friends().length-count)+'명     고정 '+pins.length+' / 3',0,212,21,cyan,null)
 txt('레벨마다 +2명  ·  거점마다 +3명  ·  별로 최대 +16명',0,247,18,cream,null)
 txt('빈자리는 자동 충원됩니다. 전사한 동료는 돌아오지 않아요.',0,278,17,'#ffc7c1',null)
 if(rosterAfter)return
 smallBox(-135,367,253,74,locked?'교전 후 편성':pinned?'동행 고정 해제':pins.length>=3?'고정 3명 가득 참':'동행 고정',()=>pinFollower(u),pinned,20)
 targets.at(-1).id='pinFollower'
 const appointed=G.standardId===u.id
 smallBox(135,367,253,74,appointed?'기수 임명 해제':'기수 임명',()=>setStandard(u),!appointed,21)
 targets.at(-1).id='chooseCaptain'
}
