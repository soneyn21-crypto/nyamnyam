// Lodge and field share the same roster and the same animated boss pieces.
let lodgeUI=null
function openLodge(w=G.realm?.w??floor((G.gates?.last||0)/4)){
 const rec=Lodge.record(w)
 lodgeUI={w,rank:min(3,(rec.best||0)+1),crew:Lodge.crew(w),idx:[0,0]}
}
function campHills(x,y,w,a){
 c.save();c.beginPath();c.roundRect(x-267,y-109,534,218,21);c.clip()
 withAt(x,y,1,0,()=>{
  box(-268,-110,536,221,0,grad(-110,95,'#19254e',a.deep,a.ground))
  dot(156,-45,43,'#fff5cd')
  for(let i=0;i<14;i++)star(-245+i*37,-90+(i*317)%65,i%3?2:4,a.tone)
  for(let i=0;i<7;i++)withAt(-248+i*93,66,.86,0,()=>{
   p('M-122 0 L0 -123 112 0Z',i%2?a.deep:'#37405c')
   p('M-32 -91 L0 -123 34 -86 7 -101 -5 -94 -12 -101Z',a.tone)
  },.55+(i*173+w)%9*.08)
  el(0,111,396,77,a.ground,ink,3)
  for(const d of [-1,1])withAt(d*184,60,d,0,()=>{
   p('M-60 0 L-12 -79 35 -74 67 0Z',a.deep,ink,3)
   p('M-60 0 L-12 -79 28 0Z','#eed6a4',ink,3)
   p('M-36 0 L-15 -52 5 0Z',ink)
   p('M-58 -4 L-15 -71 24 -4',null,'#ba6542',5)
   p('M-14 -71 V-112',null,ink,5)
   p('M-12 -110 H24 L15 -98 26 -92 H-12Z',w%2?cyan:'#ff8760',ink,2)
   star(0,-101,6,ink)
   el(-81,12,23,7,'#765241',ink,3)
   flame(-81,10,.94+sin(clock*6)*.09,'#e95d42',gold)
  },1)
  el(0,71,80,17,'#20234352')
 })
 c.restore();box(x-267,y-109,534,218,21,null,a.tone,2.3)
}
function lodgePanel(){
 const wide=splitPanel(),l=lodgeUI,w=l.w,a=Realm.worlds[w],v=Lodge.lords[w],rec=Lodge.record(w)
 const unlocked=Realm.open(w),revealed=Lodge.trail(w),wait=Lodge.wait(w)
 const crew=l.crew.map((row,i)=>row[l.idx[i]]),missing=crew.findIndex(u=>!u)
 const active=G.realm?.nest,exit=()=>{lodgeUI=null}
 const maxRank=min(3,1+(rec.best||0)),pact=Lodge.params(w,l.rank)
 uiBlock(wide?-288:0,wide?187:0,()=>{
  txt('왕수 탐사대',-263,-405,34,trim,null,0,'left')
  txt('영입 '+Lodge.lords.filter(v=>Lodge.record(v.w).won).length+' / 8',131,-404,21,pearl,null)
  if(!wide)hallClose(246,-406,exit)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*67,on=i===w,cleared=Lodge.record(i).best
   box(x-30,-351,60,54,13,on?'#ffcc6a':'#13233c',on?cream:cleared?aqua:edgeBlue,2)
   txt((cleared?'✓ ':'')+(i+1),x,-323,cleared?19:23,on?ink:Realm.open(i)?aqua:mist,null)
   if(!active)add(x-32,-356,64,64,()=>openLodge(i),'den'+i)
  }
  campHills(0,-167,w,a)
  withAt(0,-96,1.71,0,()=>royalBody(w,false,clock*1.5))
  txt(v.name,-258,-23,29,cream,null,0,'left')
  txt(a.name+'  ·  '+v.place,262,-22,19,aqua,null,0,'right')
  if(wide)txt('첫 승리 시 제련석 '+(12*l.rank+4*w)+'개  ·  왕수 전사 시 재사냥',0,63,19,mist,null)
 })
 uiBlock(wide?287:0,wide?-227:0,()=>{
  if(wide){txt('탐사대 편성',-261,2,30,trim,null,0,'left');hallClose(241,2,exit)}
  const off=wide?51:0
  uiBlock(0,off,()=>{
   box(-268,6,536,82,17,'#14223d',edgeBlue,1.7)
   txt(v.skill,-250,30,23,trim,null,0,'left')
   txt('영입   체력 '+pact.hp+'  ·  공격 '+pact.atk,-250,64,19,pearl,null,0,'left')
   for(let rank=1;rank<=3;rank++)hallButton('denRank'+rank,82+69*(rank-1),46,59,58,['Ⅰ','Ⅱ','Ⅲ'][rank-1],()=>l.rank=rank,rank>maxRank?'off':l.rank===rank?'gold':'plain',21)
   for(let i=0;i<2;i++){
    const x=i?139:-139,u=crew[i],many=l.crew[i].length>1
    box(x-129,103,258,150,18,i?'#31243b':'#142c45',i?'#d18e68':'#60b8dc',2)
    if(u)withAt(x-80,179,u.crown?.68:.94,0,()=>u.crown?royalBody(u.crown-1,true):beastPortrait(u.k,true,.1,0))
    else ghost(x-78,154,1.08,mist)
    txt(i?'지상  ·  발굴':'비행  ·  정찰',x+27,132,20,i?trim:aqua,null)
    txt(u?types[u.k]:'동료 필요',x+27,166,20,cream,null)
    const even=u&&atlas[u.k].role%2===0
    txt(u?i?even?'균열 시간 +1초':'균열 시 14% 회복':even?'예고 시간 +0.38초':'가까운 약점 탐지':'서식지 안내 가능',x,202,18,pearl,null)
    txt(many?'교체  ›  '+(l.idx[i]+1)+'/'+l.crew[i].length:u?'배치 완료':'미배치',x,231,17,many?aqua:mist,null)
    if(many)add(x-129,103,258,150,()=>{l.idx[i]=(l.idx[i]+1)%l.crew[i].length},'worker'+i)
   }
   let info='빛나는 발굴 지점을 밟으면 공격 차단과 피해 2배',label='왕수 사냥  ·  '+v.name
   let action=()=>Lodge.start(w,crew.map(u=>u.id),l.rank)
   if(active){
    info='전사한 동료는 다시 돌아오지 않아요'
    label=active.done?'생존자와 귀환':'전투로 돌아가기'
    action=active.done?()=>Lodge.leave():()=>command(-1)
   }else if(!unlocked){
    info='먼저 '+a.name+' 포탈을 열어야 해요';label='개방 경로 보기'
    action=()=>{exit();selectSite(w*4)}
   }else if(wait){
    info='플레이하는 동안 시간이 흘러요';label='재등장 '+wait+'초  ·  사냥터 보기'
    action=()=>{exit();selectSite(w*4)}
   }else if(!revealed){
    const n=w*4,t=Realm.chief(n)
    info='이 월드의 수문장이나 은둔종을 처음 잡으면 둥지 발견'
    label=types[t.k]+' 추적  ›'
    action=()=>{exit();selectSite(n);if(!Realm.commitment())pursueSite(n,t.k)}
   }else if(missing!==-1){
    const {n,k}=Lodge.source(w,!missing)
    info=(missing?'지상':'비행')+' 동료가 필요해요  ·  '+Realm.sites[n].name
    label=types[k]+' 추적  ›'
    action=()=>{exit();selectSite(n);if(!Realm.commitment())pursueSite(n,k)}
   }else if(Realm.line()<2){
    info='전열 두 자리를 채우세요';label='충원 사냥'
    action=()=>{if(!G.realm&&!Realm.request(w*4))return;if(G.realm)Realm.follow(true)}
   }else if(Realm.block()){
    info=Realm.block();label='전장으로 돌아가기';action=()=>command(-1)
   }
   txt(info,0,292,19,pearl,null)
   hallButton('lodgeBack',-195,364,143,73,active&&!active.done?'철수':'포탈',active&&!active.done?()=>Lodge.leave():exit,'plain',22)
   hallButton('explore',77,364,377,73,label,action,'gold',23)
   if(!wide)txt('영입한 왕수를 군단에서 기수로 임명하면 출격 기술 사용',0,429,17,mist,null)
  })
 })
}
function denFloor(x,y,width,height){
 const r=G.realm,q=r.nest,a=Realm.worlds[r.w],v=Lodge.lords[r.w]
 box(x-30,y-30,width+60,height+60,0,grad(y,y+height,'#192345',a.deep,'#15162b'))
 withAt(Lodge.x,Lodge.y,1,0,()=>{
  el(0,9,608,569,v.coat,ink,16)
  el(0,0,584,546,grad(-550,580,a.deep,a.ground,a.deep),a.tone,6)
  // The fringe is decorative. Keep the playable circle free of props.
  for(let i=0;i<32;i++){
   const t=i*TAU/32+.08
   const px=cos(t)*(i%2?568:594),py=sin(t)*(i%2?544:565)
   if(px+Lodge.x<x-150||px+Lodge.x>x+width+150||py+Lodge.y<y-100||py+Lodge.y>y+height+240)continue
   withAt(px,py,i%2?.81:1.18,0,()=>sprite('den-prop'+a.w,0,0,204,208,185,()=>habitatProp(a,true),1))
  }
  for(let i=0;i<108;i++){
   const t=i*2.4,d=47+405*((i*37)%109)/109
   const px=cos(t)*d,py=sin(t)*d*.93
   el(px,py,i%2?9:5,3,i%3?'#130a3214':'#fffcc52d')
   if(a.w===0&&!(i%6)){
    dot(px,py,7,'#ff9baa');dot(px-4,py-5,5,'#ffdee0');dot(px,py,2,cream)
   }
  }
  el(0,0,443,417,'#241b3f38',a.tone+'ba',6)
  el(0,0,320,294,null,'#fff9d850',4)
  el(0,0,137,123,'#ffedd52a','#fff9d860',4)
  for(let j=0;j<16;j++){
   const b=j*TAU/16
   withAt(403*cos(b),382*sin(b),1,b,()=>{
    p('M-20 0 L4 -9 16 0 4 9Z',a.tone+'8a')
    if(j%2===0){
     box(108,-41,61,82,12,a.deep,ink,4)
     box(111,-32,38,64,9,v.coat,ink,3)
     jewel(128,0,1.45,v.gem)
    }
   })
  }
  for(let j=0;j<8;j++)withAt(0,0,1,j*TAU/8,()=>p('M0 -23 L-21 -60 0 -106 21 -60Z',null,'#fff9d871',4))
  if(!quiet)for(let j=0;j<30;j++){
   const drift=clock*(14+j%7)+j*39
   const xx=(j*251)%1100-550+sin(drift*.018)*60,yy=drift%1120-560
   withAt(xx,yy,1,drift*.04,()=>el(0,0,3,6,j%2?v.gem+'b0':v.fur+'cc'))
  }
 })
}
function royalSignal(){
 const q=G.realm.nest,t=q.mark
 if(!t)return
 const k=quiet?1:.94+.06*sin(clock*10)
 el(t.x,t.y,76*k,49*k,'#163957a3',ink,6)
 el(t.x,t.y,76*k,49*k,null,aqua,4)
 el(t.x,t.y,61*k,40*k,null,cream,2)
 star(t.x,t.y,24,aqua)
 for(const d of [-1,1])withAt(t.x+d*88,t.y,1,d===1?0:PI,()=>p('M0 0 L13 -9 13 9Z',cream,ink,2))
}
function royalHUD(){
 const r=G.realm,q=r.nest,v=Lodge.lords[r.w],u=G.units.find(t=>t.id===q.id),m=channel(u)
 const x=W/2+(portrait?0:76),y=portrait?305:104,s=portrait?.97:.82
 const weak=u?.fracture>G.time
 const title=q.done?v.name+'  ·  영입 성공':v.name+'   '+['Ⅰ','Ⅱ','Ⅲ'][q.rank-1]+(u?.enraged?'  ·  각성':'')
 const msg=q.done?'균열 '+q.breaks+'회  ·  전사 '+(G.lost-q.fall)+'명  ·  제련석 +'+q.ore:weak?'균열 발생  ·  지금 공격하면 피해 2배':q.mark?'청록색 별로 이동해 차단하세요':m?'약점 탐사 불가  ·  돌진으로 차단':'정찰과 발굴  ·  예고가 뜨면 별을 밟으세요'
 withAt(x,y,s,0,()=>{
  frame(-254,-47,508,94,20,grad(-47,47,'#35415e','#15192e'),q.mark?aqua:trim)
  withAt(-206,28,.72,0,()=>royalBody(r.w,q.done))
  txt(title,-151,-20,22,trim,null,0,'left')
  if(!q.done&&u)meter(-151,-4,261,8,u.hp/u.max,'#db454e',trim)
  txt(msg,-151,21,17,pearl,null,0,'left')
  box(133,-33,108,66,14,grad(-33,33,'#fff4b9',q.mark?aqua:'#ffb548'),cream,2)
  txt(q.done?'귀환':q.mark?'별로 이동':'공격',187,0,20,ink,null)
 })
 add(x+130*s,y-35*s,114*s,70*s,q.done?()=>Lodge.leave():()=>Lodge.aim(),'denAct')
}
