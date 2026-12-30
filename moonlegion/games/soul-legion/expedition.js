// Field lodge, permanent training and the star atlas. All bounds are in the
// same local coordinate space as the existing command screen.
let campPage=0,trialPick=0,trialRank=1
function lodgeButton(id,x,y,w,h,label,fn,on=false,size=22){
 smallBox(x,y,w,h,label,fn,on,size)
 targets.at(-1).id=id
}
function campScreen(){

 dot(247,-404,29,ink,trim,2);txt('×',247,-401,37)
 add(206,-445,82,82,()=>command(-1),'campClose')
 if(campPage===5){boutique.panel();return}
 txt('기사단 야영지',-270,-407,34,trim,null,0,'left')
 lodgeButton('wardrobe',97,-405,193,58,'의상실  ›',boutique.open,false,23)
 ;['의뢰','탈것','별의 원정','성장','각인'].forEach((name,i)=>{
  lodgeButton('camp'+i,-220+110*i,-332,106,59,name,()=>campPage=i,campPage===i,20)
 })
 if(campPage===4){sigilBoard();return}
 if(campPage===2){trialBoard();return}
 if(campPage===3){
  txt('훈련  '+G.perks.reduce((a,b)=>a+b,0)+' / 16   ·   별의 힘 +'+(G.stars*.8||0).toFixed(1)+'%',0,-257,24,cyan,null)
  perkTiles(false)
  lodgeButton('career',-139,382,262,72,'기사 전직',()=>command(5))
  lodgeButton('shop',139,382,262,72,'장비 강화',()=>command(3),true)
  return
 }
 if(campPage===1){
  mounts.forEach((m,id)=>{
   const y=-213+id*146,on=id===G.riding,ok=earned(id),goal=milestones().find(t=>t[4]===id)
   box(-272,y-65,544,131,17,on?'#493668':'#211d38',on?gold:'#67587d',2.5)
   glow(-194,y,61,m.color+'5a')
   withAt(-194,y+40,.89,0,()=>Steed.draw(id,0,1))
   txt(m.name,-114,y-26,25,m.color,null,0,'left')
   txt(m.perk,-114,y+7,18,cream,null,0,'left')
   txt(ok?on?'탑승 중':'보유':goal[1]+'  '+goal[2]+' / '+goal[3],-114,y+36,18,ok?cyan:trim,null,0,'left')
   lodgeButton('ride'+id,193,y,125,71,ok?on?'내리기':'탑승':'의뢰',()=>ok?rideMount(id):campPage=0,ok&&!on)
  })
  txt('탑승한 채 전투 가능  ·  교전 중 속도 보너스 32% 적용',0,332,19,light,null)
  lodgeButton('rideBack',0,397,532,62,'필드로 돌아가기',()=>command(-1),true)
  return
 }
 const tasks=milestones()
 for(let j=0;j<tasks.length;j++){
  const [title,goal,n,need,id]=tasks[j],y=-246+84*j,ok=earned(id),steed=id<4
  box(-273,y-38,546,76,14,ok?'#253249':'#211e38',ok?'#47857f':'#625578',2)
  if(steed)withAt(-229,y+25,.55,0,()=>Steed.draw(id,0,1))
  else gearBadge(id,-227,y)
  txt(title,-174,y-13,22,trim,null,0,'left')
  txt(steed?mounts[id].name:gear[id][0]+' · 제련석 15',-174,y+15,18,light,null,0,'left')
  txt(ok?'획득 완료':goal,52,y-13,18,ok?cyan:cream,null)
  meter(-2,y+6,109,12,ok?1:n/need,ok?'#49bdb6':'#cc8141',ok?cyan:gold)
  if(!ok)txt(n+' / '+need,53,y+16,16,light,ink,3)
  lodgeButton('reward'+id,194,y,127,54,ok?steed?'마구간':'장비':id===1?'여행':id===11?'사냥':id===3?'토벌':'전황',()=>{
   if(ok){if(steed)campPage=1;else{command(3);fitGear(id)}}
   else if(id===3)campPage=2
   else command(id===1?6:id===11?4:0)
  },ok,20)
 }
 txt('조건 달성 즉시 지급  ·  사망해도 장비와 탈것은 유지됩니다',0,344,18,cream,null)
 lodgeButton('campCareer',-138,397,262,59,'전직',()=>command(5))
 lodgeButton('campGear',138,397,262,59,'장비와 강화',()=>command(3),true)
}
function perkTiles(selecting){
 const ids=selecting?G.choices:[0,4,5,6,7,3,2,1]
 for(const [j,k] of ids.entries()){
  const x=j%2?138:-138,y=-148+133*floor(j/2),rank=G.perks[k]
  const [name,detail]=perks[k]
  box(x-132,y-61,264,122,14,'#231d3c',selecting?'#ab89db':'#6b6186',2)
  icon(k,x-97,y-27,.81)
  txt(name,x-64,y-27,22,trim,null,0,'left')
  for(let i=0;i<4;i++)dot(x+62+16*i,y-28,5,i<rank?cyan:i===rank&&selecting?gold:'#655976')
  detail.split(' · ').forEach((v,i)=>txt(v,x,y+8+i*25,19,light,null))
  if(selecting)add(x-132,y-61,264,122,()=>choose(j),'train'+k)
 }
}
function talentScreen(){
 const s=min(1.17,(W-20)/596,(B-28)/794)
 withAt(W/2,B/2,s,0,()=>{
  frame(-296,-392,592,784,28,grad(-380,380,'#52406b','#201b36'))
  txt('Lv. '+G.level+'    기사 훈련',0,-328,38,trim,null)
  txt('동행 +2명   ·   스탯 +1   ·   초상화를 눌러 분배',0,-271,21,cyan,null)
  perkTiles(true)
  txt('남은 훈련  '+max(1,16-G.perks.reduce((a,b)=>a+b,0))+'회  ·  기술마다 최대 4단계',0,346,22,cyan,null)
 })
 for(const a of targets){a.x=W/2+a.x*s;a.y=B/2+a.y*s;a.w*=s;a.h*=s}
}
function giftChip(){
 const gift=G.delivery
 if(!gift||G.time-gift.at>5||G.travel.notice&&G.time-G.travel.notice.at<3.6)return
 const x=W/2,y=portrait?246:121
 const label=gift.name.split(' · ')[0]+' 획득  ·  야영지 ›'
 box(x-161,y-22,322,44,14,'#271d3bec',gold,2)
 txt(label,x,y,20,light,null)
 add(x-161,y-22,322,44,()=>command(11),'gift')
}
const sigilColor=['#ff8a61','#60dbfa','#eaa1ff','#8eeaba','#93a9ff','#ffd565','#fff5d1']
function sigilBoard(){
 txt('별의 각인  ·  한 번에 하나만 장착할 수 있어요',0,-255,22,trim,null)
 for(let i=0;i<7;i++){
  const [name,detail,n,unit]=sigils[i],y=-178+81*i
  const rank=sigilRank(i),on=G.sigil===i,co=rank?sigilColor[i]:'#9789ac'
  box(-272,y-38,544,74,15,on?'#483966':'#211d38',on?gold:'#67587d',2)
  dot(-229,y,27,'#16152c',co,2)
  jewel(-229,y,1.96,co)
  txt(name,-183,y-14,23,co,null,0,'left')
  for(let j=0;j<3;j++)star(-107+21*j,y-14,10,j<rank?gold:'#52446a')
  txt(detail+' '+(n*(rank||1))+unit,-183,y+15,18,cream,null,0,'left')
  if(rank)lodgeButton('sigil'+i,200,y,118,54,on?'장착 중':G.raid?'전투 중':'장착',()=>equipSigil(i),on,19)
  else txt(i===6?'최종전':trialRules[i],200,y,18,cyan,null)
 }
 txt('오른쪽에 적힌 토벌을 완료해 각인을 얻으세요.',0,379,19,cream,null)
 txt('영웅과 신화 난도에서 각인이 2단계와 3단계로 강화됩니다.',0,412,18,cyan,null)
}
function trialBoard(){
 const k=trialPick,q=G.raid
 if(q){
  txt(trials[q.k],0,-155,38,trim,null)
  txt('철수 시 이번 토벌의 단계를 처음부터 진행합니다.',0,0,21,cream,null)
  txt('영입과 전사 기록은 남습니다.',0,43,21,cyan,null)
  lodgeButton('withdraw',0,192,457,76,'철수하기',retreatTrial)
  lodgeButton('return',0,296,457,76,'전투 계속',()=>command(-1),true)
  return
 }
 const n=chapter
 txt(regions[n]+'  ·  '+sealsWon(n)+'/5',-266,-265,24,trim,null,0,'left')
 txt('수호자  '+keysWon()+'/4   ·   별  '+(G.stars||0)+'/75',265,-265,21,cyan,null,0,'right')
 for(let j=0;j<6;j++){
  const i=n*6+j,a=waypoints[n][j],x=j%2?137:-137,y=-192+82*floor(j/2)
  box(x-132,y-37,264,74,14,i===k?'#604d76':'#251e3e',i===k?gold:'#71618b',2)
  withAt(x-96,y+26,.59,0,()=>minion(trialSpecies[i],false,false,1,0,0))
  txt(trials[i],x-61,y-12,20,j===5?gold:light,null,0,'left')
  txt(a.name,x-61,y+15,16,G.travel.seen[i]?cyan:'#c2b4d5',null,0,'left')
  for(let f=0;f<3;f++)star(x+77+f*17,y+14,8,cleared(i)>f?gold:'#52446a')
  add(x-132,y-37,264,74,()=>{trialPick=i;trialRank=min(3,cleared(i)+1)},'trial'+i)
 }
 lodgeButton('trial24',0,55,538,60,'최종전   ·   별을 삼킨 군주    '+keysWon()+' / 4',()=>{trialPick=24;trialRank=min(3,cleared(24)+1)},k===24)
 const lock=trialLock(k),visited=k===24||G.travel.seen[k],r=k===24?5:k%6
 const canVisit=touring()&&!visited&&(k%6!==5||stampCount()>=3)
 const at=waypoints[n][k%6],block=travelBlock()
 txt(k===24?'왕관 수호 → 돌진 → 쌍둥이 결계':trialRules[r]+'   ·   '+trialHints[r],0,126,21,light,null)
 for(let j=1;j<=3;j++){
  const ok=j<=cleared(k)+1
  lodgeButton('rank'+j,(j-2)*182,190,169,58,['일반','영웅','신화'][j-1]+(ok?'':' · 잠김'),()=>{if(ok)trialRank=j},j===trialRank,20)
 }
 const sid=sigilOf(k),upgrade=sigilRank(sid)<trialRank
 const hint=!touring()?'지역을 해방한 뒤 여행 지도로 돌아오세요':lock||block||
  (cleared(k)<trialRank?(upgrade?sigils[sid][0]+' 각인 '+trialRank+'단계  ·  ':'')+'별 +1  ·  제련석 '+(10+5*trialRank):'재도전  ·  영입과 제련석 3개')
 txt(hint,0,261,20,cyan,null)
 txt('지역마다 명소 3곳을 토벌한 뒤 비경에서 수호자를 만나세요.',0,305,18,cream,null)
 lodgeButton('tripMap',-177,384,176,72,'여행 지도',()=>command(6))
 lodgeButton('launch',93,384,349,72,canVisit?'명소까지 진군':lock?'다른 명소 찾기':block?'전투 종료 대기':'토벌 시작  ›',()=>{
  if(canVisit)tripTo(at)
  else if(lock)command(6)
  else if(!block)startTrial(k,trialRank)
 },canVisit||!lock&&!block)
}
function trialGround(){
 const q=G.raid
 dot(q.x,q.y,735,'#31245157','#e5b7ff',6)
 for(let i=0;i<32;i++){
  const t=i*TAU/32
  jewel(q.x+715*cos(t),q.y+715*sin(t),1.4,i%4?cyan:gold)
 }
 if(q.beacon){
  const {x,y}=q.beacon
  dot(x,y,78,'#ffd04866',ink,9);dot(x,y,78,null,gold,5)
  const arc=new Path2D();arc.arc(x,y,65,-PI/2,TAU*q.progress-PI/2)
  paint(arc,null,cyan,9)
  for(let j=0;j<6;j++)star(x+78*cos(clock+j*PI/3),y+78*sin(clock+j*PI/3),10,light)
 }
}
function sealPointer(){
 const q=G.raid
 if(q?.guards){
  const guards=G.units.filter(v=>v.keeper&&v.hp>0)
  for(const v of guards){
   jewel(v.x,v.y-94,2.2,gold)
   meter(v.x-42,v.y-75,84,8,v.hp/v.max,'#ff5937',gold)
  }
  const v=nearest(H,guards,1700)
  if(v&&dist(H,v)>125)withAt(H.x,H.y,1,ang(H,v),()=>p('M84 -19 L125 0 84 19 94 0Z',gold,ink,5))
  return
 }
 if(!q?.beacon)return
 const a=ang(H,q.beacon),d=dist(H,q.beacon)
 if(d>80)withAt(H.x,H.y,1,a,()=>p('M84 -19 L125 0 84 19 94 0Z',gold,ink,5))
 const span=min(d,183)
 withAt(H.x+span*cos(a),H.y+span*sin(a)-52,.92,0,()=>{
  jewel(0,0,1.63,gold)
  if(d<160)txt(q.rule===4?'돌진!':round(100*q.progress)+'%',0,-30,22,light)
 })
}
function trialObjective(x,y,s){
 const q=G.raid,boss=G.units.find(u=>u.elder&&u.hp>0)
 withAt(x,y,s,0,()=>{
  frame(-157,0,314,60,17,'#221b3af5')
  txt(trials[q.k]+'   '+q.wave+' / '+q.total,0,30,22,trim,null)
  if(boss)meter(-144,62,288,15,boss.hp/boss.max,'#e94159','#ff9a70')
  const hint=q.guards?'결계 파수병 '+q.guards+'명 처치':q.beacon?q.rule===4?'금색 원으로 돌진하세요':q.rule===2?'두 수정을 차례로 밟으세요':'금색 원을 점령하세요':boss?'수호자 격파':q.state==='claim'?'영혼 귀속 중':'남은 적 '+q.remaining+'명'
  txt(hint,0,94,22,q.beacon?gold:light,ink,5)
 })
 add(x-157*s,y,314*s,64*s,()=>command(11,2),'raid')
}
function reportScreen(){
 const q=G.trialReport,final=q.k===24
 const z=min(1.14,(W-18)/602,(B-32)/754)
 withAt(W/2,B/2,z,0,()=>{
  frame(-296,-372,592,744,28,grad(-372,372,'#664c83','#261d42','#17162b'))
  vistaPanel(chapter,289,280,-205)
  txt(final?'별의 왕관을 잇다':'토벌 완료',0,-306,40,trim)
  glow(0,-173,145,'#a177efaa')
  for(let i=0;i<15;i++)star(224*sin(i*2.7),-177+68*cos(i*2.1),5+3*sin(uiTime*3+i),gold)
  withAt(73,-98,1.48,0,()=>{
   if(final||q.k%6===5)astralMantle(final?5:4,true)
   minion(trialSpecies[q.k],true,false,3,0,0)
  })
  withAt(-74,-105,1.23,0,()=>hero(tier(),0,0,1))
  txt(trials[q.k]+'  ·  '+['일반','영웅','신화'][q.rank-1],0,-49,26,light)
  txt(final?'별을 삼킨 군주도 이제 당신의 깃발 아래 걷습니다.':'쓰러진 수호자가 기사단의 일원이 되었습니다.',0,5,20,cream,null)
  txt(q.duration+'초   ·   전사 '+q.lost+'명   ·   생존 '+friends().length+'명',0,63,22,cyan,null)
  txt('별 '+G.stars+' / 75   ·   제련석 +'+q.ore,0,109,25,gold,null)
  txt(final?'왕국에 새벽이 돌아왔습니다.  ·  끝':'기록한 최고 난도만큼 별이 쌓입니다.',0,157,21,light,null)
  const id=sigilOf(q.k)
  txt(sigils[id][0]+' 각인 '+sigilRank(id)+'단계  ·  '+(G.sigil===id?'장착 중':'야영지에서 장착 가능'),0,203,22,sigilColor[id],null)
  lodgeButton('reportCamp',-137,286,250,76,'다음 토벌',()=>closeReport(true))
  lodgeButton('reportField',137,286,250,76,'여행 계속',()=>closeReport(false),true)
 })
 for(const a of targets){a.x=W/2+a.x*z;a.y=B/2+a.y*z;a.w*=z;a.h*=z}
}
function closeReport(menu){
 delete G.trialReport;mode='play';save()
 if(menu)command(11,2)
}

// The throne folds behind its owner after recruitment. The dark eclipse
// changes to an open dawn, with the same three suspended crown jewels.
function astralMantle(rank,allied,phase=0){
 const final=rank===5,t=quiet?0:clock
 const core=allied?cyan:phase===2?'#ff5d4c':'#ff85bf',edge=allied?'#4095d7':'#b34487'
 const spread=final?1:.76
 withAt(0,-36,spread,0,()=>{
  if(final){
   dot(0,-9,39,'#201539',gold,2)
   dot(0,-9,35,null,core,1)
   dot(0,-10,31,allied?'#d0fbff':'#f774a4')
   dot(6*sin(t*.6),-14,29,allied?'#5541ad':'#160f29')
   for(let j=0;j<8;j++){
    const a=j*PI/4+t*.28
    star(37*cos(a),-9+37*sin(a),j%2?2:5,light)
   }
  }
  for(let i of [-1,1])withAt(0,1,i,0,()=>{
   for(let j=2;j>=0;j--)withAt(12,6-j*2,1,.39*j+.09*sin(t*2.4+j*.7),()=>{
    p('M0 1 Q31 -9 53 -41 L47 -19 51 -24 Q44 -6 18 4 L27 4 Q16 10 0 8Z',edge,ink,2.8)
    p('M12 2 Q34 -7 50 -34 Q36 -9 12 2Z',core)
    p('M8 0 Q29 -8 50 -36',null,'#ffe19c',1.55)
    jewel(31,-9,.52,core)
   })
  },1)
  withAt(0,-40+2*sin(t*3),1,0,()=>{
   p('M-17 -6 L-6 0 0 -13 6 0 17 -6 12 8 Q0 4 -12 8Z',gold,ink,2)
   p('M-10 4 Q0 1 10 4',null,light,1.5)
   jewel(0,-3,.69,core)
  })
 })
}

// Spend level points separately from permanent training. Bonuses apply at hit
// time, so changing builds never refills health or replaces lost soldiers.
let resetAsk=false
function statBoard(){
 const spare=sparePoints(),points=G.talents||[0,0,0,0]
 const safe=combat<=0&&!G.mines.length&&!G.shots.length&&!G.raid&&!G.flank&&!G.blasts.length
 txt('스탯 분배',-262,-399,36,trim,null,0,'left')
 txt('Lv. '+G.level+'  '+(legacy.job==null?'영혼 기사':careers[legacy.job][0]),-88,-397,19,pearl,null,0,'left')
 hallClose(245,-400,()=>command(-1))
 const rating=BattleRating.read(),num=BattleRating.number
 box(-271,-360,542,96,17,'#141b34','#a0917a',2)
 const entries=[['총 전투력',rating.total,trim],['기사',rating.hero,pearl],['출전 '+rating.count+'명',rating.army,aqua]]
 entries.forEach(([name,value,color],i)=>{
  const x=(i-1)*179
  if(i)box(x-90,-340,2,55,1,'#455378')
  txt(name,x,-333,20,color,null)
  txt(num(value),x,-292,i?28:33,color,null)
 })
 box(66,-426,131,54,15,'#30263c',trim,2)
 txt('남은 점수 '+spare,131,-398,20,trim,null)
 const boosts=[
  ['검술','기사 피해',3.5,'3연격 막타 피해 +14%'],
  ['인내','기사 받는 피해',-1.9,'체력 40% 미만 시 피해 19% 추가 감소'],
  ['통솔','소환수 피해',3,'출격 공격 피해 +25%'],
  ['결속','소환수 받는 피해',-1.8,'기사 곁에서 피해 14% 추가 감소']
 ]
 boosts.forEach(([name,effect,amount,bonus],i)=>{
  const y=-195+i*134,n=points[i],color=i<2?trim:aqua
  const fmt=v=>(amount>0?'+':'')+round(v*amount*10)/10+'%'
  box(-272,y-59,544,119,17,i<2?'#2e253e':'#142a40',n>=8?color:'#63587f',2)
  if(i>=2)ghost(-231,y-24,.9,color)
  else if(i===0)withAt(-231,y-23,1.23,.6,()=>{
   p('M0 -21L6 -12 4 9 -4 9 -6 -12Z',cream,ink,2)
   p('M-10 8H10 M0 9V18',null,gold,4)
  })
  else withAt(-231,y-23,1.2,0,()=>{p('M-15 -12 L0 -17 15 -12 13 6 0 19 -13 6Z',trim,ink,3);jewel(0,0,1,aqua)})
  txt(name+'  '+n,-198,y-24,24,color,null,0,'left')
  txt(effect+' '+fmt(n),-83,y-24,20,cream,null,0,'left')
  for(let j=0;j<20;j++)box(-246+j*19.6,y-1,16,6,2,j<n?color:j===7?'#aa8e63':'#525673')
  txt((n>=8?'◆ ':'8점  ')+bonus,-244,y+32,18,n>=8?color:mist,null,0,'left')
  hallButton('stat'+i,203,y,105,83,n===20?'최대':(amount>0?'+':'')+amount+'%',()=>{resetAsk=false;invest(i)},spare&&n<20?(i<2?'gold':'aqua'):'off',21)
 })
 const cap=G.level>=33
 const next=[3,9,16][tier()]
 const step=next?'군단 성장  Lv.'+next:'레벨당 스탯 +1'
 const banked=G.xp-need()
 const progress=cap?(G.gates?.saga?'별가루 +1까지   경험치 '+G.xp+' / 200':'월드 포탈에 입장하면 경험치로 별가루 획득'):
  banked>=0?'레벨업 대기  ·  '+(banked?'남은 경험치 '+num(banked)+' 보관':'경험치 충족'):
  '경험치   '+num(G.xp)+' / '+num(need())+'     ·     '+step
 txt(progress,0,283,20,aqua,null)
 txt(resetAsk?'모든 포인트를 돌려받을까요?':safe?'각 능력치 최대 20  ·  전투 밖 무료 회수':'전투 중에는 포인트를 회수할 수 없어요',0,316,18,pearl,null)
 hallButton('respec',-136,380,253,74,resetAsk?'회수 확정':'전체 회수',()=>{
  if(!resetAsk){resetAsk=true;return}
  G.talents=[0,0,0,0];resetAsk=false;save()
 },safe&&points.some(Boolean)?'plain':'off',24)
 hallButton('statsDone',136,380,253,74,resetAsk?'취소':'완료',()=>{if(resetAsk)resetAsk=false;else command(-1)},'gold',24)
}
