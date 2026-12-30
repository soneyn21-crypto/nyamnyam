// Portal atlas, field HUD and the streamed world use the same district records.
let boonPick=null,routeView=false,portalPick=0,portalTier=0,guideSite=null,guideKind=0
function selectSite(n){
 boonPick=null;portalPick=n;portalTier=Realm.stage(n);routeView=!Realm.open(floor(n/4))
}
function portalReset(){
 journal=lodgeUI=sagaUI=null
 if(G.realm?.nest)openLodge()
 chartPick=guideSite=null
 selectSite(G.realm?.site??G.gates?.last??0)
}
function viewGuide(n){
 guideSite=n
 guideKind=Array.from({length:16},(_,i)=>i).find(i=>!(Realm.progress(n).seen&1<<i))??15
}
function portalGlyph(x,y,s,color){
 withAt(x,y,s,0,()=>{
  if(Realm.open(8)){
   p('M-20 11 L-24 -12 -9 -5 0 -20 9 -5 24 -12 20 11Z',gold,ink,3)
   jewel(0,1,.9,aqua);return
  }
  el(0,1,17,20,ink,'#f1c376',2.7)
  el(0,1,12,16,'#23476c',color,3)
  p('M7 -7 Q-5 -13 -7 1 T5 8 Q9 5 5 1',null,color,3)
  p('M-4 -18 L0 -25 4 -18 0 -13Z',cream,ink,2)
 },s)
}
// The player picks a quarry. A boss trail runs through the living guards,
// while a hidden species goes straight to its own off-road habitat.
function pursueSite(n,k){
 if(G.realm?.site===n&&G.realm.trip==null)Realm.track(n,k)
 else Realm.request(n,k)
}
function gateRoutes(w,block){
 const {from,boss,rare,done,need}=Realm.route(w)
 const title=Realm.worlds[from].name
 const can=s=>!Realm.commitment()||G.realm?.site===s.n
 const t=Realm.chief(boss.n),left=max(0,t.need-Realm.progress(boss.n).kills)
 const have=rare.filter(v=>v.got).length
 box(-271,-107,542,106,17,'#1b2943','#ae9563',2)
 withAt(-212,-24,1.01,0,()=>beastPortrait(boss.k,false,0,0))
 txt(boss.name,-151,-81,19,pearl,null,0,'left')
 txt(types[boss.k],-151,-50,25,trim,null,0,'left')
 txt((left?'현지 '+left+'마리 → ':'')+types[t.k]+(left?'':' 출현'),-151,-20,17,aqua,null,0,'left')
 hallButton('routeBoss',178,-55,157,76,Guild.bossDone(from)?'여정 보기':'보스 추적',()=>Guild.bossDone(from)?openSaga(from):pursueSite(boss.n,boss.k),can(boss)?'gold':'off',23)
 txt(have===3?'가호 3종 완성  ·  보스 1종 인정':'가호 3종을 모으면 보스 1종 인정',0,31,22,have===3?aqua:cream,null)
 for(const [i,{site,k,got}] of rare.entries()){
  const x=(i-1)*184,active=can(site)
  box(x-86,58,172,196,16,got?'#174449':'#2b2548',got?aqua:'#a687df',2)
  txt(site.name,x,82,19,pearl,null)
  el(x,161,38,8,'#080c2088')
  withAt(x,161,1.02,0,()=>beastPortrait(k,got,0,0))
  txt(types[k],x,182,21,cream,null)
  box(x-77,201,154,44,11,got?'#135760':active?'#e4d3ff':'#514564')
  txt(['검','무리','수호'][i]+'  ·  '+(got?'✓ 수집':active?'추적 ›':'전투 중'),x,224,20,got?aqua:active?ink:mist,null)
  add(x-86,58,172,196,()=>{if(active&&!got)pursueSite(site.n,k)},'routeRare'+i)
 }
 const missing=max(0,need-done-(have===3?1:0))
 const status=!missing?'보스 목표 완료   ·   위의 여정를 눌러 다음 목적지 확인':have===3?'보스 '+missing+'종 더 사냥하면 토벌 완료':missing===1?'보스 1종 또는 남은 가호 '+(3-have)+'종':'보스 '+missing+'종 또는 보스 '+(missing-1)+'종과 남은 가호 '+(3-have)+'종'
 txt(block||status,0,289,21,block?trim:pearl,null)
 hallButton('routeBack',-144,362,253,74,title+' 목록',()=>selectSite(boss.n),'aqua',22)
 hallButton('warp',136,362,269,74,block?'전장으로 돌아가기':Realm.worlds[w].name+' 미리보기',()=>{if(block)command(-1);else routeView=false},'plain',21)
}
function showBoons(){
 if(boonPick){boonPick=null;return}
 const recruits=friends().filter(u=>u.denKind)
 boonPick=Array.from({length:3},(_,i)=>{
  const group=recruits.filter(u=>u.denKind===i+1)
  const at=max(0,group.findIndex(v=>v.id===(G.gates?.partner||G.realm?.boon?.id)))
  return {group,at}
 })
}
function partnerList(selected,block){
 const path=Realm.open(selected.w)?null:Realm.route(selected.w)
 for(const [i,entry] of boonPick.entries()){
  const {group,at}=entry,u=group[at],y=-37+i*130
  const s=path?path.rare[i].site:selected
  const pinned=u&&u.id===G.gates?.partner,live=u&&u.id===G.realm?.boon?.id
  const k=u?u.k:s.pool[10+i],line=pinned?trim:live?aqua:edgeBlue
  box(-270,y-61,540,122,18,pinned?'#44334a':'#14203a',line,2)
  withAt(-213,y+23,.94,0,()=>beastPortrait(k,!!u,0,0))
  if(group.length>1){
   txt((at+1)+'/'+group.length+'  ›',-212,y+42,17,aqua,null)
   add(-268,y-58,105,115,()=>{entry.at=(at+1)%group.length},'cycleBoon'+i)
  }
  txt(Realm.boonNames[i]+'  ·  '+types[k],-147,y-31,20,pinned?trim:cream,null,0,'left')
  txt(Realm.boonEffect[i],-147,y+1,20,aqua,null,0,'left')
  txt(u?'체력 '+Math.ceil(u.hp)+' / '+u.max+(live?'   ·   발동 중':u.reserve?'   ·   야영 중':''):s.name+'   ·   은둔종',-147,y+34,17,pearl,null,0,'left')
  const label=!u?'사냥 정보':!Realm.line()?'충원 필요':block?'교전 중':pinned?'고정 해제':'동행 고정'
  hallButton('boon'+i,186,y,141,76,label,()=>{
   if(u)Realm.pinBoon(u)
   else{viewGuide(s.n);guideKind=10+i}
  },!u?'aqua':block||!Realm.line()?'off':pinned?'plain':'gold',21)
 }
 txt(block||'월드 전열에 한 명을 고정해요. 전사하면 가호도 사라져요.',0,302,18,block?trim:pearl,null)
 hallButton('boonBack',0,368,532,70,'포탈 목록으로',showBoons,'aqua',23)
}
function portalPanel(){
 if(sagaUI)return sagaPanel()
 if(journal)return guildPanel()
 if(guideSite!=null)return habitatGuide()
 if(lodgeUI)return lodgePanel()
 if(G.realm&&chartPick!=null)return worldChart()
 const wide=splitPanel(),s=Realm.sites[portalPick],w=s.w,a=Realm.worlds[w],cleared=Realm.cleared(w)
 const g=Realm.progress(s.n),i=portalTier,t=Realm.chief(s.n,i),boss=types[t.k],open=Realm.open(w),wait=Realm.wait(s.n,i),stats=Realm.stats(s.n,i)
 const block=Realm.block(),hard=Realm.commitment(),queued=block&&!hard,color=a.tone
 // Two halves form one column on a phone and sit side by side on rotation.
 uiBlock(wide?-286:0,wide?151:0,()=>{
  hallButton('journal',-237,-406,78,57,'의뢰',()=>openGuild(w),'aqua',21)
  hallButton('journey',-148,-406,85,57,'여정',()=>openSaga(open?w:Realm.route(w).from),'gold',22)
  hallButton('lodge',-50,-406,98,57,'탐사대',()=>openLodge(w),'plain',21)
  hallButton('boons',46,-406,79,56,boonPick?'목록':G.gates?.partner?'가호 ★':'가호',showBoons,boonPick?'aqua':'plain',18)
  hallButton('guide',147,-406,107,56,'서식종',()=>viewGuide(s.n),'aqua',19)
  if(!wide)hallClose(247,-405,()=>command(-1))
  for(const t of Realm.worlds){
   const id=t.w,x=(id%4-1.5)*139,y=-314+floor(id/4)*97,sel=id===w,free=Realm.open(id)
   box(x-65,y-44,130,87,15,sel?'#3b425b':'#171f3b',sel?trim:edgeBlue,sel?3.5:1.6)
   box(x-56,y-36,112,5,3,t.ground)
   txt(t.name,x,y-7,21,sel?trim:free?cream:mist,null)
   txt(free?'Lv.'+t.lv+'   '+Realm.cleared(id)+'/4':'잠김   Lv.'+t.lv,x,y+21,17,free?aqua:'#a7b3cf',null)
   add(x-66,y-45,132,90,()=>{selectSite(id*4)},'world'+id)
  }
  const goal=Realm.quotas[w]
  const next=w===7?'별빛 왕관':Realm.worlds[w+1].name
  if(boonPick){
   txt('포탈을 지나도 고정한 동료의 가호는 유지돼요',0,-145,21,trim,null)
  }else if(routeView){
   const r=Realm.route(w)
   hallButton('routeGuild',0,-146,526,54,Realm.worlds[r.from].name+'  →  '+Realm.worlds[r.from+1].name+'    ·    여정 '+(Saga.complete(r.from)?'완료':'보기')+'  ›',()=>openSaga(r.from),'aqua',21)
  }else{
   const done=Realm.open(w+1)
   const hint=!open?'잠긴 월드  ·  개방 경로 보기  ›':done?next+' 개방 완료  ·  보스 '+cleared+'/4':
    next+'까지   보스 '+(cleared+Realm.credit(w))+'/'+goal+'   ·   여정 '+(Saga.complete(w)?'완료':'7장')+'  ›'
   if(!done||!open){
    box(-265,-168,530,48,15,'#263750','#498c99',1.8)
    add(-265,-169,530,50,()=>{if(open&&(w===7||Guild.bossDone(w)))openSaga(w);else selectSite((open?w+1:w)*4)},'route')
   }
   txt(hint,0,-144,21,open?aqua:trim,null)
  }
  if(wide){
   withAt(0,22,.63,0,()=>gateArt({x:0,y:0},a,false,true))
   txt('첫 처치마다 월드 피해 +1%  ·  16종까지 동행 +1',0,67,21,pearl,null)
   txt('일반 26초  ·  수문장 64초  ·  보스 90초',0,104,19,mist,null)
  }
 })
 uiBlock(wide?288:0,wide?-145:0,()=>{
  if(wide){txt(boonPick?'가호 동행':routeView?'월드 개방 경로':a.name+' 사냥터',-265,-102,30,trim,null,0,'left');hallClose(242,-103,()=>command(-1))}
  if(boonPick)return uiBlock(0,wide?44:0,()=>partnerList(s,block))
  if(routeView)return uiBlock(0,wide?44:0,()=>gateRoutes(w,block))
  for(let j=0;j<4;j++){
   const n=w*4+j,b=Realm.sites[n],x=j%2?140:-140,y=wide?-14+112*floor(j/2):-62+109*floor(j/2),chosen=n===s.n
   const record=Realm.progress(n),cool=Realm.wait(n)
   box(x-134,y-50,268,100,17,chosen?'#414660':'#121c35',chosen?color:edgeBlue,chosen?3.2:1.6)
   el(x-83,y+30,37,8,'#00031a77')
   withAt(x-83,y+30,.89,0,()=>beastPortrait(b.k,false,0,0))
   txt(b.name,x-31,y-25,21,chosen?cream:pearl,null,0,'left')
   txt(types[b.k],x-31,y,18,mist,null,0,'left')
   txt(cool?'재등장 '+cool+'초':'Lv.'+(b.lv+3)+(record.wins?'   ✓':Realm.ready(n)?'   출현':'   보스'),x-31,y+27,17,cool?trim:record.wins?aqua:color,null,0,'left')
   add(x-134,y-50,268,100,()=>{selectSite(n)},'zone'+j)
  }
  const shift=wide?44:0
  uiBlock(0,shift,()=>{
   box(-274,113,548,151,18,'#10172d',edgeBlue,2)
   for(const t of s.chiefs){
    const x=-224+83*t.i,selected=t.i===i,co=selected?trim:edgeBlue
    box(x-38,124,76,126,13,selected?'#433552':'#202d49',co,selected?3:1.5)
    withAt(x,207,.73,0,()=>beastPortrait(t.k,false,0,0))
    txt((g.wins||Realm.stage(s.n)>t.i?'✓ ':'')+['Ⅰ','Ⅱ','보스'][t.i],x,229,18,selected?trim:pearl,null)
    add(x-41,119,82,137,()=>{portalTier=t.i},'chief'+t.i)
   }
   txt(boss,1,142,23,cream,null,0,'left')
   txt(riteNames[t.rite],1,173,18,color,null,0,'left')
   txt('야생   체력 '+stats.max+'  공격 '+stats.dmg,1,207,18,pearl,null,0,'left')
   txt('영입   체력 '+stats.pactHp+'  공격 '+stats.pactDmg,1,236,18,aqua,null,0,'left')
   const local=G.realm?.site===s.n
   const info=block||(!open?'잠긴 월드  ·  아래에서 다음 사냥 목표를 확인하세요':G.pending.length?'합류 중인 영혼 '+G.pending.length+'명도 함께 이동해요':
    wait?boss+' 재등장까지 '+wait+'초':Realm.ready(s.n,i)?boss+' 출현  ·  시전 중 돌진으로 차단':
    (i>Realm.stage(s.n)?'수문장 격파 + ':'')+'현지 몬스터 '+min(g.kills,t.need)+' / '+t.need+' 처치 시 등장')
   txt(info,0,296,20,block?trim:G.pending.length?aqua:pearl,null)
   if(G.realm)hallButton('backHome',-184,362,181,74,queued?'복귀 예약':'원정 복귀',()=>Realm.request(-1),hard?'off':'plain',22)
   hallButton('warp',G.realm?97:0,362,G.realm?345:535,74,hard?'전장으로 돌아가기':!open?'개방 경로 보기':queued?local?'포탈 귀환 예약':s.name+' 이동 예약':local?'포탈로 귀환':s.name+' 입장',()=>{
    if(hard)command(-1)
    else if(!open)routeView=true
    else Realm.request(s.n)
   },hard?'plain':'gold',queued?22:25)
   if(!wide)txt(G.realm?(G.realm.boon?Realm.boonNames[G.realm.boon.i]:'이번 출정')+'    영입 '+(G.realm.joined||0)+'명   ·   전사 '+(G.realm.casualties||0)+'명   ·   결원 '+Realm.gap()+'명':'보스 '+Realm.found()+'/32   ·   월드 피해 +'+Realm.found()+'%   ·   동행 +'+min(16,Realm.found())+'명',0,426,17,mist,null)
  })
 })
}
function portalButton(z){
 const y=portrait?207:144*z,x=portrait?109:313*z,s=portrait?1:z
 const order=Realm.order
 if(order){
  withAt(x,y,s,0,()=>{
   box(-93,-29,186,58,17,'#231e3af7',trim,2)
   txt(order.n===-1?'원정 복귀':Realm.sites[order.n].name,0,-12,18,cream,null)
   txt('취소  ×   '+Math.ceil(order.until-G.time)+'초',0,12,19,trim,null)
  })
  add(x-92*s,y-29*s,184*s,58*s,()=>{Realm.order=null;msg('이동 예약 취소',cream)},'cancelGate')
  return
 }
 withAt(x,y,s,0,()=>{
  box(-93,-27,186,54,18,'#131a34ef',ink,4)
  box(-91,-25,182,50,17,null,'#76dfd7',2)
  portalGlyph(-66,1,.82,aqua)
  txt(G.realm?.nest?'탐사대':G.realm?Realm.worlds[G.realm.w].name:'월드 포탈',15,1,21,cream,null)
  txt('›',75,1,24,aqua,null)
 })
 add(x-92*s,y-27*s,184*s,54*s,()=>command(14),'portal')
 if(G.realm?.nest)return
 if(!G.realm&&portrait&&!G.travel.notice&&!G.raid){
  box(226,y-25,228,50,15,'#261e38ee',trim,2)
  star(252,y,11,trim);txt('왕수 탐사대   ›',351,y+1,21,cream,null)
  add(226,y-26,228,52,()=>{command(14);openLodge()},'lodgeShortcut')
 }
 if(G.realm){
  const a=Realm.relic(),dest=G.march?.relic!=null,xx=portrait?283:503*z
  const guildX=portrait?432:661*z,region=G.realm.w
  if(G.realm.trip!=null){
   hallButton('fieldJourney',guildX,y,124*s,48*s,'여정 지도',()=>{command(14);openSaga(region,'map',G.realm.trip)},'plain',19*s)
   const help=G.realm.duelist&&Realm.gap()>0
   hallButton('leaveTrail',xx,y,155*s,48*s,help?'충원 사냥 '+Realm.gap():'일반 필드로',()=>help?Saga.restock():Realm.request(G.realm.site),help&&Realm.line()<10?'gold':'plain',19*s)
   return
  }
  const report=Guild.report(region),awards=report.done.some((v,i)=>v&&!(Guild.record(region).paid&1<<i))
  const first=!region&&Guild.beginner(),notify=first||awards
  box(guildX-62*s,y-25*s,124*s,50*s,14,notify?'#ffe389':'#171e39',notify?cream:trim,2)
  txt(first?'첫 장비 !':notify?'의뢰 보상':!region&&!G.gates.guild.first?'첫 장비 '+min(8,report.got[0])+'/8':'의뢰 '+report.count+'/6',guildX,y+1,20*s,notify?ink:trim,null)
  add(guildX-62*s,y-25*s,124*s,50*s,()=>{command(14);openGuild(region)},'fieldJournal')
  if(G.realm.resupply!=null){
   const j=G.realm.resupply
   hallButton('returnTrail',xx,y,155*s,48*s,'수호자 복귀',()=>Saga.go(region,j),'gold',19*s)
   return
  }
  const need=Realm.gap(),fill=need&&!dest&&(G.realm.joined||G.gates.total||G.realm.casualties),forage=G.march?.forage
  const caption=fill?(forage?'충원 중 ':'충원 사냥 ')+'· '+need+'명':dest?'유적 '+round(dist(a||H,H)/10)+'m':a?'유적 탐색 '+(3-Realm.current().relics.filter(t=>!G.gates.relics?.[t.id]).length)+'/3':'유적 완료'
  const color=fill?'#ffae91':dest?aqua:trim
  box(xx-78*s,y-25*s,156*s,50*s,15,'#141d36ec',color,2)
  txt(caption.replace(' 사냥 ',' ').replace(' 탐색 ', ' '),xx,y+1,19*s,fill?color:cream,null)
  add(xx-78*s,y-25*s,156*s,50*s,fill?()=>Realm.follow(true):()=>Realm.travel(),fill?'refill':'findRelic')
 }
}
function portalTrack(x,y,s){
 if(G.realm.trip!=null){
  const r=G.realm,j=r.trip,a=Saga.record(r.w),n=Saga.stages[j]
  const label=Saga.books[r.w].names[j]
  withAt(x,y,s,0,()=>{
   box(-138,2,276,53,17,'#141931ed',trim,2)
   txt(label+'  ·  '+(r.duelist?'결전':(a.trips[j].room+1)+'/'+n),0,29,20,cream,null)
  })
  add(x-140*s,y,280*s,57*s,()=>{command(14);openSaga(r.w,'map',j)},'trailTrack')
  return
 }
 if(G.realm.nest){
  const q=G.realm.nest
  withAt(x,y,s,0,()=>{
   box(-139,2,278,53,17,'#171c36ee',trim,2)
   txt(Lodge.lords[G.realm.w].place+'   ·   균열 '+q.breaks,0,29,20,cream,null)
  })
  return
 }
 const m=G.march
 if(m?.warrant||m?.patrol||m?.relic!=null){
  const v=Guild.warrant(G.realm.w),wave=v.start/4+1
  const label=m.warrant?'수배대  '+wave+'/3':m.patrol?'소탕  '+max(0,m.patrol-Realm.progress(m.huntZone).kills)+' 남음':'유적 발굴'
  withAt(x,y,s,0,()=>{
   box(-139,2,278,53,17,'#171c36ee',aqua,2)
   txt('Ⅱ   '+label,-120,29,20,aqua,null,0,'left')
   txt(round(dist(H,m)/10)+'m',120,29,20,cream,null,0,'right')
  })
  add(x-140*s,y,280*s,57*s,()=>{G.march=null;save()},'huntZone')
  return
 }
 const n=Realm.zone(),b=Realm.progress(n),t=Realm.chief(n),wait=Realm.wait(n,t.i),active=G.march?.huntZone!=null&&!G.march.forage
 const k=G.march?.targetKind,ready=Realm.ready(n,t.i)
 const target=k!=null?types[k]:['Ⅰ ','Ⅱ ','♛ '][t.i]+types[t.k]
 const seeking=k!=null&&Realm.sites[n].chiefs.some(v=>v.k===k&&!Realm.ready(n,v.i))
 const progress=seeking&&!ready?b.kills+'/'+t.need:k!=null?round(dist(H,G.march)/10)+'m':wait?wait+'초':ready?round(dist(H,t)/10)+'m':b.kills+'/'+t.need
 withAt(x,y,s,0,()=>{
  box(-141,0,282,57,18,'#171c36ee',ink,4)
  box(-139,2,278,53,17,null,active?aqua:trim,2)
  txt(active?'Ⅱ':'▶',-116,29,20,active?aqua:trim,null)
  txt(target,-96,29,target.length>7?17:20,cream,null,0,'left')
  txt(progress,124,29,20,ready?'#ffcb83':aqua,null,0,'right')
 })
 add(x-140*s,y,280*s,57*s,()=>{if(G.march?.targetKind!=null){G.march=null;save()}else Realm.follow()},'huntZone')
}
function portalSignal(){
 if(G.realm.nest)return 'royal'
 const r=G.realm,s=Realm.current(),b=Realm.danger()
 if(r.trip!=null&&(!r.duelist||!b))return 'voyage'
 if(!armed&&G.time>0&&!G.march)return 'resume'
 if(r.memory&&G.time-r.memory.at<6&&!G.march)return 'binding'
 if(b)return 'lord'
 if(r.spoil&&G.time-r.spoil.at<5&&!G.march)return 'warrant'
 if(r.reward&&G.time-r.reward.at<5.2&&!(r.reward.officer&&G.march))return 'loot'
 if(r.trophy&&r.boon&&G.time-r.trophy.at<4.8)return 'trophy'
 if(r.found&&G.time-r.found.at<3)return 'treasure'
 if(G.time-r.entered<3.5&&!G.march||!armed)return 'intro'
 if(Realm.ready(s.n,Realm.stage(s.n))&&!G.march&&!sortieNews())return 'boss'
}
function portalBanner(kind){
 if(kind==='royal')return royalHUD()
 if(kind==='voyage'||kind==='binding')return sagaBanner(kind)
 const r=G.realm,s=Realm.current(),u=Realm.danger(),data=r.reward,t=Realm.chief(s.n)
 const sc=portrait?.97:.82,x=portrait?W/2:W/2+76,y=portrait?304:211
 let heading,desc,btn,action,co=trim
 if(kind==='warrant'){
  const id=r.spoil.id
  heading=r.spoil.item||Guild.sealName(id)+' +'+Guild.sealRank(id)
  desc='수배 완료   ·   '+Guild.regions[id>>4].mat+' +'+(r.spoil.amount||14)+'   ·   인장 '+Guild.sealRank(id)+'/5'
  const piece=r.spoil.part>=0
  co=trim;btn=piece?'장비 보기':'인장 보기'
  action=()=>{
   command(14);openGuild(id>>4,piece?2:1,id%16)
   if(piece)journal.part=r.spoil.part
  }
 }else if(kind==='resume'){
  heading=s.name+'   ·   휴식 중';desc='검격을 누르거나 움직이면 전투 재개';btn='재개';action=()=>{armed=true}
 }else if(kind==='loot'){
  const v=livingMember(data.id),a=Realm.sites[data.n],waiting=G.pending.some(p=>p.u.id===data.id)
  heading=types[Realm.chief(data.n,Realm.index(data)).k]+(waiting?'  ·  영혼 귀속 중':v?'  ·  영입!':'  ·  전사')
  desc=(data.unlock?(a.w===7?'별빛 왕관':Realm.worlds[a.w+1].name)+' 개방':data.item!=null?gear[data.item][0]+' 획득':data.first?'월드 피해 +1%':'보스 재등장 90초')+(data.item!=null&&data.unlock?'  ·  '+gear[data.item][0]:'  ·  제련석 +'+data.stone)
  btn=v?'동료':'포탈';action=v?()=>{openSquad();inspectAlly=v.id;inspectGrade=summonGrade(v)}:()=>command(14);co=aqua
  if(data.officer){
   desc='수문장 '+data.officer+' 격파   ·   제련석 +'+data.stone
   btn='다음 ›';action=()=>Realm.follow()
  }
 }else if(kind==='trophy'){
  const pinned=r.trophy.id!=null&&r.trophy.id!==r.boon.id
  heading=types[r.trophy.k]+'   ·   '+(pinned?'은둔종 영입':Realm.boonNames[r.boon.i])
  desc=r.trophy.unlock?Realm.worlds[r.w+1].name+' 개방  ·  가호 3종 완성':pinned?Realm.boonNames[r.boon.i]+' 고정 유지':Realm.boonEffect[r.boon.i]+'   ·   전사 시 소멸'
  btn='동행';co=aqua;action=()=>{command(14);showBoons()}
 }else if(kind==='treasure'){
  heading=r.found.name+' 발견';desc=Guild.regions[r.w].mat+' +8  ·  제련석 +4  ·  천검 충전';btn='의뢰';action=()=>{command(14);openGuild(r.w)}
 }else if(kind==='lord'){
  heading=(u.sentinel?(u.switched?'각성':'수호자'):u.outlaw?'수배대장  ':u.officer?'수문장 '+u.officer:'Lv.'+u.lv)+'   '+types[u.k]+(u.enraged?'  ·  분노':'')
  desc=u.skyLaw!=null&&!channel(u)?Saga.laws[u.skyLaw][0]+'   ·   '+Math.ceil(u.hp)+' HP':channel(u)?riteNames[riteFamily(u)]+'   ·   돌진으로 차단!':'체력 '+Math.ceil(u.hp)+' / '+u.max
  co=channel(u)?'#ff9a82':trim;btn=channel(u)?'돌진':'검격'
  action=()=>channel(u)?use(1,u):use(0)
 }else{
  const active=Realm.ready(s.n,t.i)
  heading=(t.i===2?'보스 ':'수문장 '+(t.i+1)+'  ')+types[t.k]+(active?' 출현':'')
  desc=active?'표식을 따라 사냥하세요':'현지 몬스터 '+max(0,t.need-Realm.progress(s.n).kills)+'마리 더 처치하면 등장'
  btn=active?'추적':'사냥';action=()=>{if(!G.march)Realm.follow();else armed=true}
 }
 withAt(x,y,sc,0,()=>{
  frame(-254,-47,508,94,20,grad(-47,47,'#35415e','#15192e'),co)
  const k=kind==='warrant'?r.spoil.k:kind==='trophy'?r.trophy.k:kind==='loot'?Realm.chief(data.n,Realm.index(data)).k:u?.k??t.k
  if(kind==='warrant'){
   const f=quietMotion()?0:max(0,1-(G.time-r.spoil.at)/.54)
   const pop=sin(f*PI)
   dot(-206,0,35+4*pop,'#17243e',trim,2)
   guildIcon(r.spoil.part>=0?r.spoil.part:3,-206,0,1.05+.28*pop,r.w)
   for(let i=0;i<6;i++){
    const a=TAU*i/6+.5*f
    star(-206+(40+3*pop)*cos(a),32*sin(a),3+3*pop,i%2?aqua:cream)
   }
  }else withAt(-207,29,.88,0,()=>beastPortrait(k,kind==='loot',0,0))
  txt(heading,-154,-17,23,co,null,0,'left')
  if(kind==='lord')meter(-152,-2,269,9,u.hp/u.max,'#e94967','#ff936a')
  txt(desc,-154,21,18,pearl,null,0,'left')
  box(138,-32,103,64,14,grad(-32,32,'#fff2bb','#ffb548'),cream,1.6)
  txt(btn,189,1,22,ink,null)
 })
 add(x+134*sc,y-36*sc,110*sc,72*sc,action,'realmAction')
}
function portalMap(x,y,s){
 const a=Realm.current(),w=Realm.worlds[a.w]
 withAt(x,y,s,0,()=>{
  dot(0,0,79,'#d9ba7f',ink,4);dot(0,0,74,w.deep,ink,4)
  const mark=(p,r,fill)=>{
   const k=min(.032,57/max(1,dist(H,p)))
   dot((p.x-H.x)*k,(p.y-H.y)*k,r,fill,ink,2)
  }
  for(const v of G.units)if(!v.good&&v.hp>0&&dist(H,v)<1900)mark(v,v.regent?7:3.8,v.elite?'#ffae48':'#ff626a')
  if(G.realm.trip!=null){
   const chest=Saga.cachePoint(a.w,G.realm.trip)
   mark(Saga.point(a.w,G.realm.trip),8,trim)
   if(chest)mark(chest,6,'#ff9ef7')
  }else for(let j=0;j<3;j++)if(!(Realm.progress(a.n).seen&1<<(10+j)))mark(a.hides[j],5,'#cb9bff')
  if(G.realm.trip==null)for(const t of a.relics)if(!G.gates.relics?.[t.id])mark(t,5,trim)
  mark(a.gate,7,aqua)
  if(G.realm.nest?.mark)mark(G.realm.nest.mark,7,aqua)
  if(G.march)mark(G.march,7,aqua)
  else if(Realm.ready(a.n,Realm.stage(a.n)))mark(Realm.chief(a.n),8,'#ff525b')
  withAt(0,0,1,H.face*.6,()=>p('M0 -12 L9 9 0 5 -9 9Z','white',ink,3))
  txt('N',0,-73,18,light,ink,4)
 })
 add(x-77*s,y-77*s,154*s,154*s,openChart,'map')
}
// The live world is generated by tile coordinate. Limit terrain memory even
// after visiting all worlds. Dynamic features never get baked into the tile.
const fieldTiles=new Map()
function realmFloor(x,y,w,h){
 const a=Realm.worlds[G.realm.w],size=512
 for(let i=floor(x/size);i<=floor((x+w)/size);i++)
  for(let j=floor(y/size);j<=floor((y+h)/size);j++){
   const key=a.w+'_'+i+'_'+j
   let tile=fieldTiles.get(key)
   if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=size
    const ctx=c;c=tile.getContext('2d',{alpha:false});c.lineJoin=c.lineCap='round'
    const r=rng(i*3193+j*58519+a.w*13897)
    c.fillStyle=a.ground;c.fillRect(0,0,size,size)
    for(let l=0;l<34;l++){
     const p=r()*size,q=r()*size,rad=16+r()*60
     el(p,q,rad,rad*.47,l%3?a.deep+'1f':'#ffffee25')
    }
    for(let k=0;k<86;k++){
     const x=round(r()*size),y=round(r()*size)
     if(k%4)withAt(x,y,.46+r()*.82,0,()=>{
      el(0,0,7,2.6,a.deep+'8e')
      if(k%3===1){el(0,-2,5,2.4,a.road);return}
      if([1,3,4,5,7].includes(a.w))p('M-6 -4 Q0 0 8 -4 M-1 2 L4 1',null,a.tone+'93',2.3)
      else p('M-7 -2 L-10 -10 -3 -6 1 -14 3 -5 10 -9 6 -1Z',a.deep+'99')
     })
     if(k%8===0)dot(x,y,2.6,a.tone)
    }
    if(a.w===5||a.w===7)for(let q=0;q<4;q++)withAt(r()*410+53,r()*400+50,1,r()*PI,()=>{
     p('M-62 -11 L-21 4 -12 -6 2 3 44 -9 63 4',null,a.deep,10)
     p('M-60 -10 L-21 4 -12 -6 2 3 44 -9 61 3',null,a.tone,3)
    })
    if(a.w===1)for(let q=0;q<6;q++)el(r()*370+70,r()*410+40,44,16,'#2f8fb952','#b1f5ec5a',4)
    c=ctx
    if(fieldTiles.size>=32)fieldTiles.delete(fieldTiles.keys().next().value)
   }
   c.drawImage(tile,i*size,j*size,size+.5,size+.5)
  }
 const s=Realm.current()
 const road=new Path2D()
 road.moveTo(s.gate.x,s.gate.y)
 for(const v of s.route)road.lineTo(v.x,v.y)
 const trail=new Path2D()
 trail.moveTo(s.gate.x,s.gate.y)
 for(const v of s.flocks)trail.lineTo(v.x,v.y)
 c.save();c.setLineDash([17,29]);paint(trail,null,a.road,14);c.restore()
 for(const [rad,col] of [[134,a.deep+'80'],[121,a.road+'ce'],[100,a.road]])paint(road,null,col,rad)
 c.save();c.setLineDash([5,41]);paint(road,null,a.deep+'51',6);c.restore()
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  if(dx)box(dx*Realm.width-(dx<0?2200:0),y-50,2200,h+100,0,'#192840a1')
  else box(x-50,dy*Realm.height-(dy<0?2200:0),w+100,2200,0,'#192840a1')
 }
}
function habitatProp(a,big){
 const n=a.w
 el(1,-1,big?74:44,big?24:14,'#17273738')
 if(!big){
  if(n===1){
   for(let i=-2;i<=2;i++)withAt(i*10,-4,1,i*.36,()=>{el(0,-14,8,15,'#ffbc83',ink,2);el(-2,-16,4,9,'#fff0b0')})
   return
  }
  for(let i=-1;i<=1;i++){
   const len=i?24:42,co=n===3?'#deeffb':n===4?'#ffcd87':n===0?'#60a54e':a.deep
   withAt(i*23,-4,.72,0,()=>{
    if([0,6].includes(n)){el(0,-len/2,27,len/2,co,shade,3);el(-5,-len*.64,20,len*.32,n===0?'#a0d655':'#a388c7');dot(-7,-len+3,6,a.tone)}
    else{p('M-21 0 L-15 -22 8 -32 24 -11 18 1Z',co,ink,2);p('M-15 -22 L8 -32 24 -11 -5 -9Z',a.tone+'ad')}
   })
  }
  return
 }
 if(n===0){
  p('M-43 8 Q-17 0 -16 -100 L17 -98 Q12 -12 37 5 L17 2 9 8 0 0 -21 10 -17 0Z','#91563f','#593944',4)
  p('M-15 -8 Q-8 -25 -8 -72 M7 -18 L6 -55',null,'#d28550',5)
  for(const [x,y,r] of [[-39,-66,42],[37,-73,42],[0,-74,52],[0,-114,47]]){
   dot(x,y,r,'#28694f','#265647',4)
   el(x-3,y-10,r*.93,r*.76,'#5bae4e')
   el(x-7,y-19,r*.73,r*.55,'#a1d84e')
   for(let k=0;k<4;k++)el(x-17+12*k,y-20-sin(k*2)*9,6,4,'#c7e969')
  }
  for(let i=-1;i<=1;i++){dot(i*41,-77+sin(i*4)*18,7,'#ff8359','#763949',2);dot(i*41-2,-80+sin(i*4)*18,2,cream)}
 }else if(n===1){
  p('M-13 4 Q25 -47 4 -106 H28 Q46 -42 15 5Z','#b27550',ink,3)
  for(let i=0;i<7;i++)withAt(17,-100,1,i*.90,()=>{
   p('M0 0 Q24 -54 80 -18 L59 -16 47 -24 51 -14 Q23 -16 0 0Z','#159574','#19534e',3)
   p('M6 -5 Q31 -34 71 -20 Q37 -43 6 -5','#70dc92')
  })
  for(let d of [-1,1])dot(17+d*11,-92,11,'#f2964c',ink,2.8)
 }else if(n===3||n===6){
  box(-10,-48,20,50,4,'#694752',ink,3)
  for(let j=0;j<3;j++)withAt(0,-22-36*j,1-.16*j,0,()=>{
   p('M-67 0 L-49 -12 -58 -14 0 -98 56 -12 43 -13 65 1 Q0 31 -67 0Z',n===3?'#508ba7':'#473865',ink,3.6)
   p('M-50 -10 L0 -95 50 -10 Q35 -5 17 -15 Q9 4 -14 -10 Q-20 0 -50 -10Z',n===3?'#eafcff':'#ad75a4')
  })
  if(n===6){box(-14,-54,28,38,8,'#503042',ink,3);el(0,-37,8,12,'#fff3b7')}
 }else if(n===4){
  for(let d of [0,1,2])withAt(-d*9,-d*36,1-d*.16,.04*(d-1),()=>{
   p('M-54 0 L-52 -36 25 -49 47 -26 50 -2 0 9Z','#bf7046','#884747',3)
   p('M-52 -36 L25 -49 47 -26 -10 -16Z','#ffd78f')
   p('M-10 -16 L47 -26 50 -2 0 9Z','#e79750')
  })
 }else{
  for(let i=-1;i<=1;i++)withAt(i*30,0,i?.72:1,.38*i,()=>{
   p('M-24 -6 L-27 -84 0 -146 28 -94 22 -8 1 1Z',a.deep,ink,3)
   p('M-27 -84 L0 -146 6 -89 -6 -14Z',a.tone)
   p('M0 -146 L28 -94 6 -89Z',n===5?'#ff6c34':'#ffe4b7')
   p('M6 -89 L28 -94 22 -8 -6 -14Z',n===5?'#6b3340':n===2?'#af7954':'#8c9be7')
  })
 }
}
function gateArt(pos,a,home=false,small=false){
 const X=pos.x+(home||small?0:-151),Y=pos.y+(home||small?0:-51)
 withAt(X,Y,home?.83:1,0,()=>{
  const t=quiet?0:clock,color=home?'#81fff0':a.tone
  el(0,2,112,33,'#17233950')
  glow(0,-64,139,color+'9a')
  el(0,-64,64,83,grad(-141,11,'#15204c','#384b8f','#3fc4c0'),ink,5)
  c.save();c.clip(new Path2D('M-60 -48 Q-60 -142 0 -142 Q60 -142 60 -48 L55 -2 H-55Z'))
  for(let j=0;j<6;j++)el(0,-64,12+j*8+sin(t*2+j)*4,18+10*j,null,j%2?'#97faf461':'#9381ff88',2.7)
  for(let j=0;j<16;j++)star(42*sin(j*4.34),-6-(t*30+37*j)%121,3+j%5,color)
  c.restore()
  for(let d of [-1,1])withAt(0,0,d,0,()=>{
   for(let j=0;j<5;j++)withAt(0,-64,1,-j*.365,()=>{
    p('M56 9 L54 -16 79 -29 84 15Z','#475177',ink,3.4)
    p('M60 -13 L76 -22 78 2 62 6Z','#8f9cba')
   })
   box(54,-72,30,71,5,'#6d7395',ink,3.7)
   box(56,-72,8,69,3,'#bbbcd4')
   box(42,-21,54,27,5,'#70769d',ink,4);box(46,-21,45,8,3,'#c6ceda')
   box(44,-89,47,15,4,'#e5b557',ink,3.5)
   jewel(69,-47,1.05,color)
  },1)
  p('M0 -179 L22 -149 0 -122 -22 -149Z','#ffca62',ink,4);jewel(0,-150,2.07,aqua)
  el(0,0,65,14,'#0c2443',color,4)
  el(0,-1,49,8,null,'#80e4dd',2)
  if(!small)txt(home?'월드 포탈':'포탈',0,-192,24,cream,ink,6)
 })
}
function realmObjects(visible){
 if(G.realm.trip!=null)return sagaObjects(visible)
 const warrant=Guild.warrant(G.realm.w)
 if(visible(warrant))warrantCamp(warrant)
 const s=Realm.current(),w=Realm.worlds[s.w]
 for(const t of s.chiefs)if(t.i<2&&visible(t)){
  const co=Realm.ready(s.n,t.i)?'#ff7656':w.tone
  el(t.x,t.y,150,88,w.deep+'4d',co,4)
  for(const d of [-1,1])withAt(t.x+d*148,t.y,1,0,()=>{
   p('M0 5V-106',null,ink,7)
   p('M2 -98H53V-42L27 -53 2 -42Z',w.deep,co,3)
   txt(t.i?'Ⅱ':'Ⅰ',26,-75,24,co)
   jewel(0,-107,1,co)
  })
  const wait=Realm.wait(s.n,t.i)
  if(!Realm.ready(s.n,t.i))txt(wait?'재등장 '+wait+'초':'수문장 '+(t.i+1)+'   ·   '+types[t.k],t.x,t.y+31,21,cream)
 }
 if(visible(s.den)){
  const d=s.den
  el(d.x,d.y,216,135,'#48313d32',w.deep,6);el(d.x,d.y,202,122,null,w.tone,2)
  for(let j=0;j<12;j++)withAt(d.x+cos(j*PI/6)*209,d.y+sin(j*PI/6)*130,.8,0,()=>jewel(0,0,1.4,Realm.ready(s.n)?'#ff7162':w.tone))
  if(!Realm.ready(s.n))txt(Realm.wait(s.n)?'보스 재등장 '+Realm.wait(s.n)+'초':'잠든 보스',d.x,d.y,24,cream)
 }
 const to=G.march||Realm.ready(s.n,Realm.stage(s.n))&&Realm.chief(s.n)
 if(to&&dist(H,to)>133){
  const a=ang(H,to)
  for(let j=0;j<4;j++)withAt(H.x+cos(a)*(92+42*j),H.y+sin(a)*(92+42*j),1,a,()=>{
   p('M-9 -12 L9 0 -9 12 -5 0Z',G.march?.relic!=null?trim:cream,ink,2)
  })
 }
}
function realmLabel(u,dense,altitude=0){
 if(u.crown)return
 if(u.regent){
  const co=u.enraged?'#ff8563':u.officer?'#fff6d3':trim,h=(u.officer?126:163)+altitude
  el(u.x,u.y,83,23,null,co,3)
  if(!dense)txt(u.sentinel?comradeName(u):(u.outlaw?'수배대장  ':'')+types[u.k],u.x,u.y-h-16,22,co,ink,5)
  meter(u.x-59,u.y-h,118,10,u.hp/u.max,'#e94068',co)
  return
 }
 const y=u.y-altitude-(u.elite?107:76)
 if(u.denKind){
  el(u.x,u.y,54,15,null,'#da8aff',3)
  txt('◆ '+types[u.k],u.x,y-12,21,'#ffd7ff',ink,5)
 }else if(u.elite&&!dense&&dist(H,u)<470||!dense&&u.hp<u.max&&dist(H,u)<190){
  txt((u.elite?'정예  ':'')+'Lv.'+u.lv+'  '+types[u.k],u.x,y,17,u.elite?trim:light,ink,4)
 }
 if(u.hp<u.max)meter(u.x-20,y+12,40,6,u.hp/u.max,'#e7465d','#ff9376')
}
function beastPortrait(k,g,walk,atk){minion(k,g,false,0,walk,atk)}

// The chart and the small radar share the actual world coordinates. Choosing
// a destination plots a walking route, so travel works with hostile units nearby.
let chartPick=null
function openChart(){
 if(!G.realm)return
 if(G.realm.nest)return command(14)
 command(14)
 if(G.realm.trip!=null)return openSaga(G.realm.w,'map',G.realm.trip)
 chartPick=Realm.current().n
}
function worldChart(){
 const a=Realm.sites[chartPick],w=Realm.worlds[a.w],wide=splitPanel()
 const zoom=260/Realm.width,mx=v=>v.x*zoom,my=v=>v.y*zoom
 const move=(v,key)=>{
  command(-1)
  marchTo(v)
  if(key!=null)G.march.relic=key
  else G.march.landmark=true
  save()
 }
 uiBlock(wide?-292:0,wide?150:0,()=>{
  txt(w.name+'   지도',-267,-405,33,cream,null,0,'left')
  if(!wide)hallClose(247,-405,()=>command(-1))
  txt('◆ 내 위치     ● 포탈     ★ 유적',wide?258:178,-404,18,aqua,null,0,'right')
  withAt(0,-143,1,0,()=>{
   box(-272,-208,544,416,19,'#12213a',trim,2.6)
   const r=rng(138+w.w)
   for(const s of Realm.sites.slice(a.w*4,a.w*4+4)){
    const x=mx(s.gate),y=my(s.gate),chosen=s===a
    box(x-129,y-97,258,194,12,w.deep,chosen?trim:'#233755',chosen?4:1.5)
    el(x,y,122,92,w.ground+'ad')
    for(let i=0;i<20;i++){
     const px=x-114+r()*226,py=y-80+r()*160
     el(px,py,9,5,w.ground+'a1')
     if(i%2===1)withAt(px,py,.67,0,()=>p('M-17 4 L-7 -14 0 -5 6 -21 19 4Z',w.deep+'c1'))
    }
    c.beginPath();c.moveTo(x,y)
    for(const v of s.route)c.lineTo(mx(v),my(v))
    c.lineWidth=4;c.strokeStyle=w.road;c.stroke()
    const q=Guild.warrant(a.w)
    if(q.n===s.n)flagIcon(mx(q),my(q), '#ff6c6c',.65)
    for(const t of s.hides)dot(mx(t),my(t),4.8,'#d79bff',ink,2)
    for(const t of s.relics)if(!G.gates.relics?.[t.id]){
     dot(mx(t),my(t),9,ink);star(mx(t),my(t),10,trim)
    }
    dot(x,y,8,aqua,ink,3)
    for(const t of s.chiefs)if(t.i!==2)dot(mx(t),my(t),5,'#ff9272',ink,2)
    withAt(mx(s.den),my(s.den)+8,.49,0,()=>minion(s.k,false,false,0,0,0))
    box(x-78,y+59,156,31,10,'#131e35ed')
    txt(s.name,x,y+75,19,chosen?trim:pearl,null)
    add(x-128,y-240,256,194,()=>{chartPick=s.n},'district'+s.j)
   }
   if(G.march){
    c.save();c.setLineDash([7,5]);c.beginPath();c.moveTo(mx(H),my(H));c.lineTo(mx(G.march),my(G.march))
    c.strokeStyle='#ffffff';c.lineWidth=3;c.stroke();c.restore()
   }
   withAt(mx(H),my(H),1,0,()=>p('M0 -13 L9 0 0 12 -9 0Z',light,ink,3))
  })
 })
 uiBlock(wide?290:0,wide?-230:0,()=>{
  if(wide)hallClose(247,-12,()=>command(-1))
  txt(a.name,-261,111,25,cream,null,0,'left')
  hallButton('guide',29,109,146,55,'서식종 추적',()=>viewGuide(a.n),'aqua',20)
  hallButton('chartPortal',188,109,148,55,'월드 포탈',()=>command(14),'plain',20)
  const b=Realm.progress(a.n),t=Realm.chief(a.n),wait=Realm.wait(a.n,t.i)
  const label=wait?'재등장 '+wait+'초':Realm.ready(a.n,t.i)?'출현':b.kills+' / '+t.need+' 처치'
  const dest=Realm.boss(a.n,t.i)||t
  hallButton('walkDen',0,192,526,74,types[t.k]+'  ·  '+label+'     둥지로 '+round(dist(H,dest)/10)+'m',()=>move(dest),'gold',22)
  for(let i=0;i<3;i++){
   const v=a.relics[i],taken=G.gates.relics?.[v.id]
   hallButton('walkRelic'+i,0,274+i*68,526,58,v.name+'    ·    '+(taken?'탐색 완료':round(dist(H,v)/10)+'m  이동'),()=>move(v,v.id),taken?'off':'plain',21)
  }
  if(wide)txt('지도를 눌러 목적지를 고르세요',0,36,22,trim,null)
 })
}

// A record belongs to this habitat, not to a species globally. A player can
// complete a district without earning duplicate rewards by farming one slot.
function habitatGuide(){
 const wide=splitPanel(),n=guideSite,s=Realm.sites[n],record=Realm.progress(n),found=Realm.count(n)
 const kinds=[...s.pool,...s.chiefs.map(t=>t.k)],j=guideKind,k=kinds[j],b=j>=13?s.chiefs[j-13]:null
 const active=G.realm?.site===n&&G.realm.trip==null,open=Realm.open(s.w)
 const rare=j>=10&&!b,wait=rare?max(0,Math.ceil((G.gates?.slots[n+'h'+(j-10)]||0)-G.time)):b&&Realm.wait(n,b.i)
 const ready=!b||Realm.ready(n,b.i),can=!open||!wait&&(active||!Realm.commitment())
 const back=()=>{guideSite=null}
 uiBlock(wide?-293:0,wide?149:0,()=>{
  txt(s.name,-264,-402,31,trim,null,0,'left')
  txt('서식종  '+found+' / 16',99,-400,23,aqua,null)
  if(!wide)hallClose(248,-402,back)
  for(let i=0;i<16;i++){
   const id=kinds[i],x=137*(i%4-1.5),y=-282+floor(i/4)*133-(wide?44:0),selected=i===j,hunted=record.seen&(1<<i)
   const line=selected?trim:i===15?'#f88376':i>=13?'#cf9dff':i>=10?'#a381e3':hunted?'#529b9d':edgeBlue
   box(x-64,y-62,128,124,16,selected?'#574460':i>=13?'#362442':'#19243f',line,selected?4:2)
   el(x,y+19,37,8,'#0d112eaa')
   withAt(x,y+21,.84,0,()=>beastPortrait(id,false,0,0))
   if(hunted){dot(x-44,y-41,13,aqua,ink,2);txt('✓',x-44,y-40,19,ink,null)}
   if(i>=10&&i<13)jewel(x+42,y-40,1.25,'#dd9cff')
   if(i>=13)txt(['Ⅰ','Ⅱ','♛'][i-13],x+43,y-40,21,trim,ink,3)
   txt(types[id],x,y+43,types[id].length>6?15:18,selected?trim:pearl,null)
   add(x-66,y-64,132,128,()=>{guideKind=i},'kind'+i)
  }

 })
 uiBlock(wide?289:0,wide?-175:0,()=>{
  if(wide){
   hallClose(245,-70,back)
   txt('한 사냥터에 16종  ·  월드마다 64종',-255,-70,23,trim,null,0,'left')
   el(0,136,101,17,'#0f1329aa')

  }
  const action=b?riteNames[b.rite]:FieldTactics.names[atlas[k].role]
  const title=b?['첫 수문장','둘째 수문장','지역 보스'][b.i]:rare?'은둔종':j<5?'토착종':'이주종'
  if(wide)withAt(0,130,1.90,0,()=>beastPortrait(k,false,0,0))
  txt(title+' · '+travelMode(k)+'  '+types[k],-262,224,types[k].length>6?20:22,trim,null,0,'left')
  txt(action,261,224,21,'#ffa58d',null,0,'right')
  txt(rare?Realm.boonNames[j-10]+'   ·   '+Realm.boonEffect[j-10]:'영입 기술   '+(b?riteNames[b.rite]:techniques[k].name),-262,267,rare?19:21,aqua,null,0,'left')
  txt(record.seen&(1<<j)?'사냥 완료':'미발견',259,267,19,pearl,null,0,'right')
  const next=min(16,4+4*floor(found/4))
  for(let i=0;i<16;i++)box(-261+33*i,297,i%4===3?24:29,8,4,i<found?i%4===3?trim:aqua:'#4c5075')
  const bonus=found===16?'전종 사냥 완료  ·  보상 수령':next+'종 사냥 시 제련석 +'+(next===16?12:3)
  if(wide&&rare)txt(bonus,0,446,18,mist,null)
  txt(rare?'포탈에서 가호 동행 고정 가능  ·  전사 시 해제':bonus,0,330,19,pearl,null)
  hallButton('guideBack',-189,391,157,65,'목록으로',back,'plain',21)
  const label=!open?'개방 경로 보기':wait?'재등장 '+wait+'초':!active&&Realm.commitment()?'전투가 끝나면 이동':!active&&Realm.block()?'이동과 추적 예약':!ready?'출현 조건부터 추적':active?'이 종 추적':'입장 후 추적'
  hallButton('guideHunt',85,391,365,65,label,()=>{
   if(!open){back();selectSite(n);return}
   pursueSite(n,k)
  },can?'gold':'off',23)
 })
}

function fieldRelic(a){
  const used=G.gates.relics?.[a.id]
  withAt(a.x,a.y,1,0,()=>{
   el(0,0,104,34,'#28234460',ink,4);el(0,-8,98,32,'#6f6380',cream,3)
   if(!used)glow(0,-58,132,'#fff698c2')
   box(-41,-61,82,54,7,'#9c5835',ink,4)
   box(-44,used?-100:-77,88,32,9,'#db8541',ink,4)
   for(let d of [-1,1])box(25*d-6,used?-55:-74,12,62,2,trim,ink,3)
   if(!used)jewel(0,-43,2.3,aqua)
   txt(used?'발견 완료':a.name,0,-124,23,cream)
  })
 }
