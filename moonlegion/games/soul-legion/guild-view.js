// A single journal. The same three controls and selection survive rotation.
let journal=null
function openGuild(w=G.realm?.w??0,page=0,pick){
 if(!Realm.open(w))w=Realm.route(w).from
 const a=Guild.record(w)
 const active=G.gates?.guild?.seal
 journal={w,page,pick:pick??Guild.pick(w),part:a.ranks.indexOf(min(...a.ranks))}
 if(page===2&&active>=0&&active>>4===w)journal.pick=active%16
}
function guildIcon(kind,x,y,s,w){
 const t=Realm.worlds[w],co=t.tone,hi=t.ground
 withAt(x,y,s,0,()=>{
  if(kind===0){
   p('M-14 21 L-17 7 9 -18 18 -11 -8 21Z',hi,ink,3)
   p('M-14 15 L13 -13 M-5 -17 L20 6',null,co,6)
   p('M4 -9 L16 -25 23 -27 21 -19 9 -5Z',pearl,ink,2)
  }else if(kind===1){
   p('M-11 -17 Q-27 -12 -25 18 L-12 14 0 25 15 14 25 17 Q21 -8 10 -17Z',hi,ink,3)
   p('M-12 -12 L-11 10 -2 17 0 -9 12 9 10 -13Z',t.deep)
   p('M-15 -20 Q0 -27 15 -20 L11 -10 0 -3 -12 -11Z',co,ink,2)
  }else if(kind===2){
   p('M-10 -20 Q1 -27 22 -18 L18 9 Q4 2 -10 10Z',hi,ink,3)
   p('M-11 -24 L-11 25',null,ink,7);p('M-11 -24 L-11 24',null,co,3);star(-11,-23,8,co)
  }else{
   for(let j=0;j<4;j++)withAt(0,0,1,j*PI/2,()=>p('M-10 -7 L-14 -19 0 -26 13 -18 9 -5Z',hi,ink,2.4))
   dot(0,0,15,t.deep,ink,2.5)
  }
  jewel(kind===2?4:0,kind===2?-10:kind===1?-11:0,kind>=3?1.34:.91,co)
 })
}
function guildPanel(){
 const l=journal,w=l.w,r=Guild.regions[w],a=Guild.record(w),t=Realm.worlds[w],q=Guild.report(w)
 const wide=splitPanel(),s=Guild.warrant(w,l.pick),id=w*16+l.pick
 const back=()=>{journal=null;selectSite(w*4+(G.realm?.w===w?G.realm.site%4:0))}
 const hint=G.gates?.guild?.wear||[-1,-1,-1]
 const buttons=['의뢰','사냥터','장비','여정']
 const move=(job,pick)=>{if(Guild.go(w,job,pick))journal=null}
 const ready=q.done.filter((v,i)=>v&&!(a.paid&1<<i)).length
 const lock=Realm.commitment()
 uiBlock(wide?-289:0,wide?182:0,()=>{
  hallButton('journalBack',-209,-402,121,57,'‹ 포탈',back,'plain',21)
  txt(t.name,-49,-404,30,trim,null)
  guildIcon(3,70,-405,.65,w);txt(r.mat+' '+a.stock,95,-402,20,aqua,null,0,'left')
  if(l.spark&&uiTime-l.spark.time<.9){
   const f=(uiTime-l.spark.time)/.9
   txt('+'+l.spark.n,142,-378-(quietMotion()?0:8*f),19,trim,ink,3)
  }
  hallClose(248,-405,()=>command(-1))
  for(let i=0;i<4;i++){
   hallButton('guildTab'+i,(i-1.5)*137,-330,129,61,buttons[i]+(!i&&ready?'  • '+ready:''),()=>{if(i===3)openSaga(Realm.open(w)?w:Realm.route(w).from);else l.page=i},l.page===i?'gold':'plain',24)
  }
  // Landscape vignette at the top of an order, not an overlay on combat.
  c.save();c.beginPath();c.roundRect(-270,-284,540,152,19);c.clip()
  box(-270,-284,540,152,18,grad(-284,-132,'#1a2446',t.deep,t.ground))
  dot(-138,-246,24,t.tone)
  for(let i=0;i<4;i++)withAt(-226+i*98,-162,1,0,()=>p('M-90 0L-10 -73 11 -40 33 -65 94 0Z',t.deep))
  el(-154,-133,219,26,t.ground)
  box(-84,-284,370,152,0,'#111931df')
  if(l.page===2)guildIcon(l.part,-175,-207,2.05,w)
  else withAt(-178,-150,1.47,0,()=>beastPortrait(l.page?s.k:[2,46,66,53,65,80,25,78][w],!l.page,clock*2,0))
  c.restore();box(-270,-284,540,152,19,null,t.tone,2)
  const total=Realm.open(w+1)
  const next=w===7?'별빛 왕관':Realm.worlds[w+1].name
  const regionTitle=l.page===0?r.npc:l.page===1?r.gang+'  ·  '+types[s.k]:r.set+' 세트'
  txt(regionTitle,-61,-250,regionTitle.length>14?20:25,trim,null,0,'left')
  if(!l.page){
   txt(r.story,-61,-209,17,pearl,null,0,'left')
   if(total&&w<7){
    hallButton('nextWorld',92,-167,307,47,next+' 포탈 보기  ›',()=>{journal=null;selectSite((w+1)*4)},'aqua',21)
   }else txt(total?'별빛 왕관 획득':'선택 의뢰 '+q.count+'/6  ·  다음은 여정',-61,-166,21,aqua,null,0,'left')
  }else if(l.page===1){
   txt(Guild.grounds[id>>2][s.style]+'   ·   '+Guild.styles[s.style],-61,-210,22,pearl,null,0,'left')
   txt(Guild.tactics[s.style],-61,-168,17,aqua,null,0,'left')
  }else{
   txt('세 부위 착용 시 폭풍에 '+r.spell,-61,-211,18,cream,null,0,'left')
   txt(r.effect,-61,-171,18,aqua,null,0,'left')
  }
  if(wide){
   txt(total?'다음 지역 개방 완료':'지역 장비와 인장은 자유롭게 수집하세요',0,-84,21,trim,null)
   txt('첫 수배는 장비 확정  ·  이후 최대 4회',0,-42,20,pearl,null)
   txt('수배지마다 고유 인장  ·  5번 승리하면 최대 강화',0,0,19,mist,null)
  }
 })
 uiBlock(wide?287:0,wide?-147:0,()=>{
  if(l.page===0){
   const intro=w===0&&!G.gates?.guild?.first
   if(intro){
    const can=Guild.beginner()
    hallButton('firstQuest',0,-81,533,67,can?'첫 장비 재료  ·  바람꽃 24개 받기':'첫 장비   ·   현지 사냥 '+min(8,q.got[0])+'/8    ›',()=>{
     if(can){Guild.starter();l.page=2;l.part=0}
     else move(0)
    },can?'gold':'aqua',22)
   }else{
    txt(q.royal?'왕수 영입 완료  ·  여정에서 새 수호자 찾기':'다음 월드는 보스 토벌과 여정 7장으로 열려요',0,-80,20,pearl,null)
   }
   const rows=['현지 몬스터','유적 발견','서식지별 영입','서로 다른 수배지','세 부위 단계 합계',w===7?'보스 4종':'가호 3종이면 +1']
   for(let i=0;i<6;i++){
    const off=i===5?1:i===0?0:i+1
    const y=-6+off*69,paid=a.paid&1<<i,hot=q.done[i]&&!paid
    const accent=hot?trim:paid?aqua:pearl
    box(-268,y-30,536,60,14,hot?'#493c37':'#17233d',hot?trim:edgeBlue,1.7)
    txt(Guild.titles[i],-251,y-8,20,accent,null,0,'left')
    txt(min(q.need[i],q.got[i])+'/'+q.need[i],-43,y-8,19,accent,null,0,'right')
    meter(-250,y+10,208,8,q.got[i]/q.need[i],hot?'#ce8331':'#2c858a',hot?trim:aqua)
    txt(hot?r.mat+' +'+Guild.reward[i]:rows[i],30,y+1,17,hot?trim:mist,null)
    let next=Guild.next(w,i),block=!next&&i!==3&&i!==4
    let label=hot?'보상 받기':i===4?'공방 ›':i===3?'수배 ›':blockedText(i,paid,block)
    const act=()=>{
     if(hot){if(Guild.claim(w,i))l.spark={time:uiTime,n:Guild.reward[i]};return}
     if(i===3){l.pick=Guild.pick(w);l.page=1}
     else if(i===4)l.page=2
     else if(!lock)move(i)
    }
    function blockedText(i,paid,block){return block?'완료':i===0&&paid?'반복':i===1?'탐색 ›':'추적 ›'}
    hallButton('job'+i,196,y-1,128,49,label,act,hot?'gold':block||lock&&i!==3&&i!==4?'off':paid?'plain':'aqua',19)
   }
   txt(lock||'한 구역 50마리마다 '+r.mat+' +8   ·   유적 +8   ·   은둔종 +7',0,394,18,lock?trim:mist,null)
   return
  }
  if(l.page===1){
   for(let j=0;j<4;j++){
    const x=(j-1.5)*138
    hallButton('sector'+j,x,-81,131,57,Realm.sites[w*4+j].name,()=>{l.pick=j*4+l.pick%4},floor(l.pick/4)===j?'aqua':'plain',18)
   }
   for(let i=0;i<4;i++){
    const pick=floor(l.pick/4)*4+i,v=Guild.warrant(w,pick),x=i%2?138:-138,y=11+floor(i/2)*103
    const selected=l.pick===pick,stars=a.clears[pick],active=pick===Guild.pick(w)&&a.down||a.masks[pick]
    box(x-132,y-46,264,92,15,selected?'#3b4456':'#131e37',selected?trim:edgeBlue,selected?3:1.5)
    withAt(x-87,y+31,.87,0,()=>beastPortrait(v.k,false,0,0))
    txt(Guild.grounds[w*4+floor(pick/4)][i],x-39,y-13,20,selected?cream:pearl,null,0,'left')
    txt(active?'전투 진행 중':Guild.styles[i]+'   '+(stars?'★ '+min(5,stars):'미발견'),x-39,y+16,18,stars?aqua:mist,null,0,'left')
    add(x-132,y-46,264,92,()=>{l.pick=pick},'denPick'+i)
   }
   box(-268,171,536,119,17,'#10182c',edgeBlue,2)
   guildIcon(3,-221,229,1.25,w)
   txt(Guild.sealName(id),-174,198,21,trim,null,0,'left')
   txt(Guild.attr[id%4]+' +'+(1+max(1,Guild.sealRank(id)))+'%   ·   '+Guild.triggers[(id>>2)%4]+' 시 '+Guild.powers[w],-174,232,17,aqua,null,0,'left')
   txt('매회 인장 +1  ·  최대 5단계  ·  발동 간격 10초',-174,265,17,mist,null,0,'left')
   const on=G.gates?.guild?.seal===id
   hallButton('wearSeal',-153,339,230,69,on?'인장 해제':a.clears[l.pick]?'인장 착용':'첫 승리로 획득',()=>Guild.wearSeal(id),!a.clears[l.pick]?'off':on?'plain':'aqua',22)
   hallButton('goBounty',122,339,289,69,'3차전  ·  '+(a.clears[l.pick]?'다시 사냥':'토벌 시작'),()=>move(3,l.pick),lock?'off':'gold',23)
   txt(lock||(a.ranks.every(n=>n===5)?'장비 대신 재료 +40':a.contracts?'장비 확정까지 최대 '+(4-a.pity)+'회':'첫 토벌 장비 확정')+'    ·    '+r.mat+' +14',0,405,19,trim,null)
   return
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*182,y=-27,on=hint[i]===w,lvl=a.ranks[i]
   box(x-86,y-84,172,168,17,l.part===i?'#3c4654':'#19263f',l.part===i?trim:edgeBlue,2.5)
   const age=l.forge?.i===i?uiTime-l.forge.time:1
   const pulse=age<.55&&!quietMotion()?sin(PI*age/.55):0
   if(pulse>0){
    c.save();c.globalAlpha*=pulse
    for(let j=0;j<7;j++){
     const theta=TAU*j/7+age*.8
     star(x+cos(theta)*(43+age*42),y-28+sin(theta)*(28+age*25),7,j%2?aqua:trim)
    }
    c.restore()
   }
   guildIcon(i,x,y-28,1.47+.27*pulse,w)
   txt(Guild.gear(w,i),x,y+22,21,cream,null)
   txt((on?'착용  ':'')+(lvl?'+'+lvl:'미제작'),x,y+56,19,on?aqua:mist,null)
   add(x-86,y-84,172,168,()=>{l.part=i},'part'+i)
  }
  const i=l.part,rank=a.ranks[i],cost=Guild.fees[rank],have=hint[i]===w
  const bonus=['기사 공격','전체 피해 감소','군단 공격'][i]
  box(-266,76,532,98,16,'#142039',edgeBlue,2)
  txt(bonus+'   '+Guild.boost(i,rank)+'%'+(rank<5?'   →   '+Guild.boost(i,rank+1)+'%':'   최대'),0,105,24,cream,null)
  txt('현재 착용    '+(hint[i]===-1?'없음':Guild.gear(hint[i],i)+' +'+Guild.rank(i))+'    ·    세트 '+hint.filter(v=>v===w).length+'/3',0,146,19,aqua,null)
  hallButton('wear',-160,222,213,68,have?'해제':'착용',()=>Guild.equip(w,i),!rank?'off':have?'plain':'aqua',24)
  hallButton('smith',113,222,312,68,rank===5?'강화 완료':(rank?'강화':'제작')+'   ·   '+r.mat+' '+cost,()=>{if(Guild.craft(w,i))l.forge={time:uiTime,i}},cost<=a.stock?'gold':'off',23)
  hallButton('gather',-137,306,258,63,'재료 사냥  ·  50마리',()=>move(0),lock?'off':'plain',20)
  hallButton('seekGear',138,306,258,63,'장비 수배지 찾기  ›',()=>{l.page=1;l.pick=Guild.pick(w)},'aqua',20)
  const seal=G.gates?.guild?.seal
  txt(lock||(seal>=0?'착용 인장   '+Guild.sealName(seal)+' +'+Guild.sealRank(seal):'수배대 첫 승리 시 인장을 자동 착용해요'),0,379,19,mist,null)
  txt(Guild.set()>=0?Guild.regions[Guild.set()].spell+' 활성화':'같은 월드의 세 부위를 장착하면 세트 기술 발동',0,411,18,trim,null)
 })
}
function warrantCamp(q){
 const w=Realm.worlds[q.w],title=Guild.grounds[q.n][q.style]
 withAt(q.x,q.y,1,0,()=>{
  el(0,0,227,151,w.deep+'57',w.deep,5)
  el(0,0,186,123,'#13162d30',w.tone,3)
  for(let i=0;i<8;i++){
   const a=i*PI/4,x=206*cos(a),y=136*sin(a)
   if(q.style===0)withAt(x,y,1,a,()=>p('M0 -14 L-25 0 0 14 -8 0Z',w.tone,ink,2))
   if(q.style===1)withAt(x,y,1,a,()=>p('M6 0 L-21 -16 -15 0 -21 16Z','#ea8060',ink,2))
   if(q.style===2)box(x-15,y-23,30,32,6,w.deep,ink,3)
   if(q.style===3)jewel(x,y,1.68,w.tone)
  }
  for(const side of [-1,1])withAt(side*122,-88,side,0,()=>{
   el(0,0,34,12,'#20203460')
   p('M0 0 V-90',null,ink,11);p('M0 0 V-90',null,trim,5)
   p('M0 -80 Q33 -97 62 -75 L44 -56 54 -40 0 -47Z','#d34458',ink,4)
   guildIcon(3,24,-65,.55,q.w)
  },1)
  box(-128,-177,256,43,11,'#1e1834e0',trim,2)
  txt(title+'  ·  '+Guild.styles[q.style],0,-156,19,cream,null)
 })
}
