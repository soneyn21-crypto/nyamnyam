// The book, the journey on foot and the chamber share a single saved route.
let sagaUI=null
// A bell crosses all eight regions. Optional paths complete the keeper's
// memory. Only reveal the last scene once the hidden guardian is won.
const trailScenes=[
 ['달뿔 새끼들의 잠자리가 비었다.','여우가 발자국 위에 꼬리를 끈다.','둑 너머 작은 뿔이 흔들린다.','어미의 울음에 숲이 답한다.','지기는 왜 울타리를 열었을까?','종을 울리면 함께 길을 건너자.','새끼들이 집으로 달리기 시작했다.','빈 둥지에 파도 소리가 남았다.'],
 ['백 년 전 우편선이 구조를 청한다.','병 속 주소는 모두 바다 밑이다.','조개마다 다른 목소리가 들린다.','선장은 편지를 놓지 않았다.','편지 한 장이 등대를 밝힌다.','해도에 없는 왕국에서 온 답장.','파도마다 편지가 한 통씩 떠간다.','물속에서 기차 소리가 울린다.'],
 ['막차가 손님 없이 되돌아왔다.','누군가 선로를 통째로 훔쳤다.','탄가루 위에 하얀 깃털 한 장.','빈 화물칸에서 아이가 웃는다.','천장에 뒤집힌 역이 매달렸다.','기관사는 새들의 귀향을 기다린다.','눈 덮인 산을 향해 막차가 달린다.','선로 끝에 얼음꽃이 피었다.'],
 ['겨울이 삼 년째 떠나지 않는다.','호수 밑에 철새 떼가 잠들었다.','얼음꽃 한 송이에 봄이 하루씩.','설인의 어깨에서 새 둥지를 찾았다.','조각난 봄을 모아 강을 녹이자.','마지막 표본에 여름이 갇혔다.','철새가 떠나자 얼음이 갈라진다.','봄물이 모래 밑으로 흘러간다.'],
 ['우물을 찾아 도시가 움직인다.','수면에 내일의 거리가 비친다.','장터에서 빗소리를 판다.','낙타들이 빈 수레를 지키고 있다.','잿더미 속에 젖은 지도가 있다.','옛 지도엔 도시도 우물이었다.','긴 행렬이 마침내 멈춰 섰다.','샘 밑에서 심장이 뛰기 시작한다.'],
 ['멈춘 심장을 화로에 올린다.','숯 속에 어린 불씨가 숨었다.','쇳물이 뛰는 박자를 기억하자.','불새가 꺼진 알을 품고 있다.','용의 허물이 바람을 가로막는다.','불꽃 속에서 낯선 이름을 읽었다.','도시의 등불이 하나씩 살아난다.','마지막 불씨가 묘지로 날아간다.'],
 ['이름 없는 무덤에 불이 켜진다.','꽃잎 뒤에 이름이 한 글자씩.','호위병은 누구의 길을 지켰을까?','소리 대신 기억을 울리는 종이다.','망자가 마지막 배의 이름을 댔다.','달이 없는 날에만 길이 보인다.','길을 따라 잊힌 이름이 돌아온다.','빈 의자 위에 항해 일지가 있다.'],
 ['밤하늘에서 별길 하나가 사라졌다.','길잡이 별이 자꾸 뒤를 돌아본다.','고래의 등 위로 익숙한 발자국.','밤의 끝에서 숲 냄새가 난다.','늘 두 별이 서로를 밝혀 왔다.','용은 길을 잃은 별을 품고 있었다.','모든 별길이 한 점에서 만난다.','처음 떠난 숲이 밤하늘에 보인다.']
]
const hiddenLetters=[
 '달뿔의 은방울을 우편선에 실었다.',
 '은방울의 주소는 자정의 광산역.',
 '철새가 은방울을 산 너머로 옮겼다.',
 '봄물이 은방울을 사막으로 실어 갔다.',
 '은방울을 녹여 심장을 만들기로 했다.',
 '심장이 울릴 때마다 이름이 떠오른다.',
 '종에 새긴 첫 이름은 달뿔이었다.',
 '은방울이 울렸다. 새끼들이 답했다.'
]

function openSaga(w,page='map',j=Saga.next(w)){
 journal=lodgeUI=chartPick=guideSite=boonPick=null
 sagaUI={w,page,j,focus:w}
}
function skyCount(n){let k=0;while(n){n&=n-1;k++}return k}
function sagaScene(w,x,y,s=1){
 const a=Realm.worlds[w],r=rng(78+w),co=a.tone
 withAt(x,y,s,0,()=>{
  c.save()
  const frame=new Path2D();frame.roundRect(-270,-77,540,154,18);c.clip(frame)
  box(-270,-77,540,154,18,grad(-78,72,'#111e43',a.deep,co))
  glow(177,-17,113,co+'a1');dot(177,-19,49,co);dot(164,-28,30,'#fffcd54a')
  for(let i=0;i<28;i++)star(r()*526-260,r()*90-74,r()*5+1,cream)
  for(const h of [28,61])for(let i=-6;i<8;i++){
   const x=50*i+r()*26,y=h-r()*39
   withAt(x,y,1,0,()=>{
    p('M-69 93L-22 7 -12 6 0 -33 48 37 75 100Z',h===28?a.deep:'#12283f')
    if(w===3||w===5||w===7)p('M-12 6L0 -33 21 -1 2 -8 -2 2Z',w===5?'#fb8045':co)
   })
  }
  if(w===1||w===3||w===4){
   box(-271,22,544,62,0,a.ground)
   for(let i=0;i<18;i++)el(r()*520-248,22+r()*52,r()*60,2,i%2?a.deep:co)
  }
  for(let i=0;i<13;i++){
   const x=i*48-270,h=r()*23
   withAt(x,h+44,.6+r()*.64,0,()=>{
    if(w===0||w===3)p('M-34 19L-13 -10 -23 -10 -10 -28 -18 -28 0 -65 18 -28 10 -28 23 -10 13 -10 34 19Z','#0e2936')
    if(w===2||w===6||w===7){
     box(-16,-51,32,76,4,'#142038')
     p('M-23 -50L0 -76 23 -50Z','#142038')
     box(-3,-41,6,14,2,co)
    }
    if(w===4)p('M-44 4L0 -61 44 4Z',a.deep)
    if(w===5)p('M-19 18L-28 -23 3 -68 17 -25 14 16Z','#421e3e',co,1)
   })
  }
  if(w===1)p('M58 24H134L120 40H74ZM91 19V-53L130 15Z M56 13L85 -32V14Z',ink)
  if(w===2)p('M-277 6Q15 24 270 -20',null,ink,7)
  const g=c.createLinearGradient(-270,0,105,0)
  g.addColorStop(0,'#0c1834fa');g.addColorStop(.62,'#0c1834d7');g.addColorStop(1,'#0c18340a')
  box(-270,-80,542,160,0,g)
  c.restore();box(-270,-77,540,154,18,null,co+'ba',2)
 })
}
function sagaPanel(){
 const l=sagaUI,{w,j,page}=l,a=Saga.record(w),v=Saga.books[w],wide=splitPanel(),world=Realm.worlds[w]
 const data=page==='board'&&Saga.ready(w,j)&&Saga.board(w,j)
 const t=a.trips[j],book=data?Saga.books[data.b.w]:v,keeper=Saga.keeper(w,j)
 uiBlock(wide?-286:0,wide?150:0,()=>{
  hallButton('sagaBack',-210,-405,120,55,data?'‹ 지도':'‹ 포탈',()=>{
   if(data){save();openSaga(w,'map',j)}
   else{selectSite(4*w);sagaUI=null}
  },'plain',22)
  txt(world.name+'   /   '+(data?v.names[j]:'별의 여정'),29,-402,25,trim,null)
  hallClose(245,-405,()=>command(-1))
  sagaScene(book.w,0,-281)
  const co=Realm.worlds[book.w].tone
  withAt(177,-226,1.57,0,()=>beastPortrait(keeper.k,!!(a.mask&1<<j),0,0))
  star(117,-283,11,co);star(223,-329,8,co)
  const tag=data?(j+1)+'장    ·    구간 '+(t.room+1)+' / '+Saga.stages[j]:a.loop?'심층 '+a.loop+'    ·    '+Saga.moons[a.sky]+'의 하늘':'첫 여정    ·    '+skyCount(a.mask)+' / 8장'
  const guided=data&&Saga.canGuide(w,j)
  const progress=guided?(j+1)+'장   '+(t.room+1)+'/'+Saga.stages[j]+'    ·    '+skyMeter(data.b,data.s).split('   ·')[0]:tag
  txt(progress,-245,-325,progress.length>24?17:20,co,null,0,'left')
  txt(data?book.game:v.name,-246,-281,33,cream,null,0,'left')
  const scene=page!=='map'?Saga.complete(w)?v.ending:v.opening:
   j===7&&!Saga.open(w,7)?'놓친 갈림길을 돌아보세요.':j===7&&a.mask===255?hiddenLetters[w]:
   j===6&&(a.mask&64)?v.ending:trailScenes[w][j]
  if(!guided)txt(data?skyMeter(data.b,data.s):scene,-244,-233,data?21:18,pearl,ink,3,'left')
  if(data){
   if(guided){
    const {u,k,n}=Saga.guide(w,j)
    const label=u?(Realm.line()?'지름길 ›':'충원 필요'):'길잡이 추적'
    const go=()=>{
     if(!u){sagaUI=null;pursueSite(n,k);return}
     if(!l.confirm){l.confirm=true;return}
     if(Saga.guidePath(w,j))sagaUI=null
    }
    hallButton('trailGuide',171,-232,176,49,l.confirm?'전열 배치 확정':label,go,u&&!Realm.line()?'off':u?'gold':'aqua',19)
    box(-254,-256,326,49,12,'#111c37')
    txt(l.confirm?'구간 보상 포기  ·  전사 위험':(u?'동행  ':'길잡이  ')+types[k],-241,-231,19,l.confirm?'#ffbc9f':aqua,null,0,'left')
   }
   const b=data.b
   let rule=['빛나는 이웃 칸을 눌러 1번부터 찾고 문으로 가세요','모두 구해 문으로 가세요. 화살표는 급류예요','선로를 돌려 두 역을 이으세요. 금색 못은 고정돼요','얼음꽃을 모아 문으로 가세요. 벽까지 미끄러져요','우물에서 물을 채우며 화물을 모아 문으로 가세요','누른 칸과 '+(b.diagonal?'대각선':'상하좌우')+(b.combo?'와 세로 두 칸':'')+' 반전. 불을 모두 끄세요','빨간 칸을 피해 혼백을 모으세요. 내 칸은 대기','모든 별을 한 번씩 밟고 마지막 문에 도착하세요'][b.w]
   if(t.moves.length===256||l.hint===-1||!Trails.options(b,data.s).some(i=>Trails.move(b,data.s,i)))rule='길이 막혔어요. 한 수 물리거나 처음으로 돌아가세요'
   if(t.moves.length<256&&l.hint!=null&&l.hint>=0)rule='금빛으로 표시한 칸을 눌러 보세요'
   txt(rule,0,-162,rule.length>=30?18.5:20,l.hint!=null?trim:cream,null)
  }else{
   for(const [i,title] of ['여정 지도','별 유산','심층 하늘'].entries()){
    const name=['map','skills','deep'][i]
    hallButton('sagaTab'+i,(i-1)*182,-160,171,56,title,()=>{l.page=name;l.confirm=false},page===name?'gold':'plain',22)
   }
  }
  if(wide){
   box(-269,-92,538,205,20,'#13213d',edgeBlue,2)
   withAt(-174,17,1.48,0,()=>sagaSigil(book.w))
   txt(book.game,-92,-45,27,world.tone,null,0,'left')
   txt(keeper.name,-92,3,24,cream,null,0,'left')
   txt('처치하면 영입  ·  전사 시 소멸',-92,43,19,pearl,null,0,'left')
   txt('숨은 보물로 별가루를 얻고 천검을 충전하세요',0,88,19,aqua,null)
  }
 })
 uiBlock(wide?286:0,wide?-151:0,()=>{
  if(data)return skyGrid(l,data)
  if(page==='skills')return skySkills(l)
  if(page==='deep')return skyDeep(l)
  skyMap(l,a,keeper)
 })
}
function skyMap(l,a,k){
 const {w,j}=l,v=Saga.books[w],t=a.trips[j],done=!!(a.mask&1<<j),free=Saga.open(w,j),full=a.mask===255
 const need=Saga.routes[w][j]&~a.mask,req=Array.from({length:7},(_,i)=>i).filter(i=>need&1<<i)
 const next=w===7?'별빛 왕관':Realm.worlds[w+1].name
 const cleared=Realm.cleared(w)+Realm.credit(w),left=max(0,Realm.quotas[w]-cleared)
 box(-269,-106,538,203,18,grad(-106,90,'#10162e','#192d46'),edgeBlue,2)
 const r=rng(880+w)
 for(let i=0;i<52;i++)star(-258+r()*518,-98+r()*181,1+4*r(),'#a3cdff72')
 const depth=[]
 Saga.routes[w].forEach((bits,i)=>depth.push(!i?0:1+max(...depth.filter((d,n)=>bits&1<<n))))
 const points=depth.map((d,i)=>[-222+444*d/depth[7],-2+(depth.filter(n=>n===d).length>1?(depth.indexOf(d)===i?-51:51):0)])
 for(let i=1;i<8;i++)for(let n=0;n<i;n++)if(Saga.routes[w][i]&1<<n&&(i!==7||n===6)){
  const [x,y]=points[n],[x2,y2]=points[i]
  c.save();c.setLineDash([7,6]);p('M'+x+' '+y+'L'+x2+' '+y2,null,a.mask&1<<n?aqua:edgeBlue,3.5);c.restore()
 }
 points.forEach(([x,y],i)=>{
  const open=Saga.open(w,i),ok=!!(a.mask&1<<i),hot=i===j,co=hot?trim:ok?aqua:open?cream:'#7687a8'
  if(hot){glow(x,y,54,'#ffba3790');dot(x,y,35,null,trim,2)}
  dot(x,y,28,ok?'#1b645e':open?'#594460':'#202740',co,3)
  if(i===6||i===7)star(x,y-28,10,trim)
  txt(ok?'✓':i===7?'?':i+1,x,y+1,26,co,null)
  add(x-36,y-38,72,76,()=>{l.j=i},'case'+i)
 })
 const lock=j===7?'앞선 일곱 장을 모두 마치면 열려요':req.map(i=>(i+1)+'장').join(Saga.forks[w].includes(j)?' 또는 ':'과 ')+' 완료 후 개방'
 txt((j===7?'숨은 장':(j+1)+'장')+'   '+v.names[j],-252,134,27,trim,null,0,'left')
 txt(done?'✓ 완료':!free?'잠김':t.wound?'남은 체력 '+Math.ceil(t.wound*100)+'%':t.room===Saga.stages[j]?'수호자 결전':v.game+' '+(t.room+1)+'/'+Saga.stages[j],253,134,20,done?aqua:pearl,null,0,'right')
 box(-269,161,538,115,17,'#17213b',edgeBlue,2)
 withAt(-205,260,1.18,0,()=>beastPortrait(k.k,done,0,0))
 txt(k.name+'   '+(done?'기록':'영입'),-130,195,24,cream,null,0,'left')
 txt(!free?lock:a.loop?Saga.laws[a.sky][0]+'   ·   심층 하늘에서 공략 확인':riteNames[k.rite]+'   ·   '+(done?'별 유산 강화 가능':'별가루 +'+[4,4,4,4,4,4,8,12][j]),-130,240,20,free?aqua:mist,null,0,'left')
 const ready=Saga.ready(w,j),complete=Realm.open(w+1),blocked=Realm.commitment()
 txt(blocked||(complete?next+' 개방   ·   '+(full?'심층 탐험 가능':'8장을 마치면 심층 개방'):next+'까지   ·   보스 '+min(Realm.quotas[w],cleared)+'/'+Realm.quotas[w]+'   ·   여정 7장 '+(Saga.complete(w)?'완료':'필요')),0,311,21,blocked?trim:pearl,null)
 hallButton('sagaBoss',-172,379,193,76,left?'보스 추적':complete&&w<7?'다음 월드':'포탈 보기',()=>{
  sagaUI=null
  if(left){const b=Realm.route(w+1).boss;pursueSite(b.n,b.k)}
  else selectSite(complete&&w<7?(w+1)*4:w*4)
 },blocked&&left?'off':'aqua',23)
 const label=full?'심층 하늘 열기':!free||done?'다음 여정 보기':ready?'탐색 시작':t.room===Saga.stages[j]?'수호자 재도전':t.room||t.moves.length?'여정 계속하기':'여정 출발'
 hallButton('sagaGo',102,379,334,76,label,()=>{
  if(full){l.page='deep';return}
  if(!free||done){l.j=Saga.next(w);return}
  if(ready){openSaga(w,'board',j);return}
  if(Saga.go(w,j))sagaUI=null
 },!free||done||!blocked?'gold':'off',25)
}
function skySkills(l){
 const t=G.gates?.saga,i=l.focus,book=Saga.books[i],rank=t?.ranks[i]||0,link=Saga.linked(i),worn=t?.wear.includes(i),cost=Saga.price(i)
 txt('별가루  '+(t?.gems||0),-261,-83,23,trim,null,0,'left')
 txt('장착  '+(t?.wear.length||0)+' / 2',252,-83,21,aqua,null,0,'right')
 for(const b of Saga.books){
  const n=b.w,x=(n%4-1.5)*136,y=-6+floor(n/4)*114,active=t?.wear.includes(n),col=i===n?trim:active?aqua:edgeBlue
  box(x-62,y-51,124,102,16,active?'#164352':'#151f3b',col,i===n?4:2)
  withAt(x,y-13,.71,0,()=>sagaSigil(n))
  txt(b.art+'  '+(t?.ranks[n]||0),x,y+31,19,col===edgeBlue?mist:col,null)
  if(active)txt('✓',x+44,y-30,20,aqua,null)
  add(x-63,y-52,126,104,()=>{l.focus=n},'school'+n)
 }
 txt(book.art+'  '+rank+'/12   ·   '+book.perk,0,198,23,cream,null)
 txt(!Saga.completeSite(i)?Realm.worlds[i].name+'에서 수호자를 처음 잡으면 열려요':link?'수호자 출전 중   ·   유산 효과 +60%':'해당 월드 수호자 출전 시 효과 +60%',0,240,20,link?aqua:pearl,null)
 txt('단계당 기본 효과 +12%   ·   만렙 이후 경험치로 별가루 획득',0,293,18,mist,null)
 hallButton('wearStar',-146,374,245,76,worn?'해제':t?.wear.length===2?'먼저 해제':'장착',()=>Saga.wear(i),rank&&(worn||t.wear.length<2)?'aqua':'off',23)
 hallButton('upgradeStar',125,374,287,76,rank===12?'최고 단계':(rank?'강화':'해금')+'   ·   별가루 '+cost,()=>Saga.upgrade(i),Saga.completeSite(i)&&rank<12&&t?.gems>=cost?'gold':'off',23)
}
function sagaSigil(w,n){
 if(w===0){
  for(let i=0;i<3;i++)el((i-1)*16,i===1?-21:-13,6,8,trim,ink,2)
  p('M-21 9Q0 -26 21 9Q26 26 0 21Q-26 26 -21 9Z',trim,ink,2)
  if(n)txt(n,0,10,24,ink,null)
 }else if(w===1){
  dot(0,0,19,null,ink,16);dot(0,0,19,null,light,11)
  for(let i=0;i<4;i++)withAt(0,0,1,PI*i/2,()=>box(-7,13,14,13,2,'#fa684b',ink,1))
 }else if(w===2){
  box(-23,-20,46,39,8,'#f2a351',ink,3)
  box(-16,-13,32,14,4,'#adf7fb',ink,3)
  for(let d of [-1,1])dot(d*12,13,5,light,ink,2)
  p('M-23 26L-17 19H17L23 26Z',mist,ink,2)
 }else if(w===3){
  for(let i=0;i<6;i++)withAt(0,0,1,PI*i/3,()=>p('M0 3L-7 -14 0 -27 7 -14Z','#e2ffff','#529dd3',2))
  dot(0,0,7,trim,ink,2)
 }else if(w===4){
  box(-22,-19,44,39,5,'#ce7341',ink,3)
  p('M-22 -12H22M-22 12H22M0 -18V19',null,trim,6)
  jewel(0,0,1.2,cyan)
 }else if(w===5){
  p('M-4 -29Q13 -18 10 -4L17 -13Q34 21 0 24Q-30 20 -18 -12L-13 -2Q-3 -11 -4 -29Z','#ff6940',ink,2.5)
  p('M1 -8Q22 18 0 20Q-14 16 1 -8Z','#ffdf72');star(2,9,8,light)
 }else if(w===6){
  p('M-23 21Q-20 6 -20 -6A20 20 0 0 1 20 -6V12L25 20L12 17 4 23 -8 17Z','#abf5ff',ink,2.5)
  for(const d of [-1,1])el(7*d,-6,3,6,ink)
 }else{
  p('M0 -28L7 -9 26 -8 12 5 16 24 0 14 -16 24 -12 5 -26 -8 -7 -9Z',trim,ink,2)
  star(0,-1,15,light)
 }
}
function skyMeter(b,s){
 if(b.w===5)return '남은 불  '+skyCount(s.fire)+'개'
 if(b.w===7)return '이은 별  '+s.used.length+' / '+b.stars.length
 if(b.w===2)return '연결한 선로  '+(Trails.rail(b,s).length-1)+' / '+(b.path.length-1)
 return ['발자국','표류자','','얼음꽃','화물','','혼백'][b.w]+'  '+skyCount(s.bag)+' / '+b.goals.length+(b.w===4?'     물  '+s.water+' / '+b.water:'   ·   모두 모으면 문이 열려요')
}
function skyGrid(l,{b,s,t}){
 const w=b.w,F=w===5,co=Realm.worlds[w].tone,cols=F?sqrt(b.anvils.length):6,size=462/cols
 const xx=i=>(i%cols-(cols-1)/2)*size,yy=i=>111+(floor(i/cols)-(cols-1)/2)*size
 const tiles=F?b.anvils:Array.from({length:36},(_,i)=>i)
 const danger=w===6?Trails.danger(b,s.turn+1):[],used=w===2?Trails.rail(b,s):s.used
 const options=Trails.options(b,s).filter(i=>Trails.move(b,s,i))
 box(-240,-129,480,480,22,'#101732',co,2)
 if(w===7)for(const i of b.stars)for(const d of [0,1]){
  const j=Trails.step(i,d)
  if(b.stars.includes(j))p('M'+xx(i)+' '+yy(i)+'L'+xx(j)+' '+yy(j),null,'#777dc1',3)
 }
 if(w===7)for(let j=1;j<used.length;j++)p('M'+xx(used[j-1])+' '+yy(used[j-1])+'L'+xx(used[j])+' '+yy(used[j]),null,aqua,6)
 tiles.forEach((i,n)=>{
  const x=xx(n),y=yy(n),can=options.includes(i),player=i===s.p&&!F&&w!==2,hint=i===l.hint,track=b.rails[i],col=hint?gold:can?aqua:co,wall=b.wall.includes(i),dangerous=danger.includes(i),hot=F&&s.fire&1<<n
  const goal=b.goals.indexOf(i),miss=goal>=0&&!(s.bag&1<<goal)
  const linked=used.includes(i)
  withAt(x,y,size/77,0,()=>{
   if(w===7&&!b.stars.includes(i)){star(0,0,3+(i*7)%4,'#7384be');return}
   if(w!==7){
    const base=wall?'#171d30':dangerous?'#733044':F?hot?'#964335':'#2d3248':w===2?linked?'#285555':track?'#4c3d40':'#242234':can?'#1f685e':Realm.worlds[w].deep+'75'
    box(-35,-35,70,70,11,base,can&&!F&&w!==2?aqua:dangerous?'#ff8484':'#bddef31c',can&&w!==2&&!F?3:1.5)
    if(!wall&&!dangerous&&!F)box(-27,-32,54,3,2,'#ffffff16')
   }
   if(w===7){
    dot(0,0,22,linked?'#237780':'#423d82',can?aqua:'#8888cc',3)
    withAt(0,0,.69,0,()=>sagaSigil(7))
   }
   if(F){
    if(hot)withAt(0,0,.91,0,()=>sagaSigil(5))
    else p('M-18 -9H18L10 1 7 4 13 11H-14L-7 4 -12 0Z','#8a91ae',ink,2)
    for(const [m,v] of tiles.entries())if(m!==n&&(b.pattern[i]&1<<m)){
     const dx=v%6-i%6,dy=floor(v/6)-floor(i/6)
     dot(dx*22,dy*(abs(dy)===2?15:22),2.5,cream)
    }
   }else if(w===2){
    if(i===b.a||i===b.z)withAt(0,0,.94,0,()=>sagaSigil(2))
    else if(track){
     for(let d=0;d<4;d++)if(s.rails[i]&1<<d)withAt(0,0,1,d*PI/2,()=>{
      p('M0 0H38',null,ink,21);p('M0 0H38',null,linked?aqua:'#deb489',13);p('M8 0H38',null,ink,4)
     })
     dot(0,0,9,track.fixed?gold:mist,ink,2)
    }else jewel(0,0,.55,'#72616a')
   }else if(wall){
    if(!w){
     p('M-24 19L-12 -1 -18 -1 0 -27 18 -1 12 -1 24 19Z','#4c9e70',ink,2)
     p('M-18 0L0 -27 17 -1 0 -8Z','#97d582')
    }else{
     p('M-27 13L-20 -12 -2 -23 16 -13 27 15 4 22Z','#5a6788',ink,2)
     p('M-20 -12L-2 -23 16 -13 6 -5Z',co)
    }
   }else{
    if(i===b.z)portalGlyph(0,0,.99,skyCount(s.bag)===b.goals.length?aqua:trim)
    if(b.river[i]!=null)withAt(0,0,1,b.river[i]*PI/2,()=>p('M-22 -6H2V-17L23 0 2 17V6H-22Z','#8ceafa',ink,2))
    if(b.well.includes(i))p('M0 -24Q34 19 0 22Q-34 19 0 -24Z','#69dffe',cream,2)
    if(miss)withAt(player?17:0,player?19:0,player?.52:.95,0,()=>sagaSigil(w,goal+1))
    if(w===6&&b.watch.some(v=>v[0]===i)){
     el(0,0,24,15,'#ff9561',ink,3);el(0,0,6,13,ink)
    }
    if(player){
     el(0,18,22,7,'#152039aa')
     p('M-21 14Q-25 -22 0 -25Q26 -22 21 14L0 24Z','#524384',cream,3)
     el(0,1,17,13,'#111831',ink,2)
     for(let d of [-1,1])el(d*7,1,3,6,aqua)
     jewel(0,-17,.8,gold)
    }else if(can&&w!==7&&!miss&&i!==b.z&&!b.well.includes(i)&&b.river[i]==null)dot(0,0,5,aqua)
   }
   if(hint){box(-34,-34,68,68,12,null,gold,5);star(26,-23,13,light)}
  })
  if(can)add(x-size/2,y-size/2,size,size,()=>{
   const room=t.room
   if(!Saga.press(l.w,l.j,i))return
   l.hint=null;l.confirm=false
   if(t.room!==room)sagaUI=null
   else sound('unit')
  },'tile'+i)
 })
 for(const [n,label] of ['한 수 취소','한 수 힌트','처음부터'].entries())hallButton(['undo','hint','resetBoard'][n],(n-1)*177,394,165,59,label,()=>{
  l.confirm=false
  if(n===1){l.hint=Trails.solve(b,s)?.[0]??-1;return}
  l.hint=null;Saga.press(l.w,l.j,n===0?-1:-2)
 },n===1?'aqua':t.moves.length?'plain':'off',21)
}
function sagaObjects(visible){
 const {w,trip:j,duelist}=G.realm,pos=Saga.point(w,j),cache=Saga.cachePoint(w,j)
 const co=Realm.worlds[w].tone,t=quiet?0:clock
 if(visible(pos))withAt(pos.x,pos.y,1,0,()=>{
  el(0,0,158,66,'#10244479',ink,6);el(0,-5,149,62,null,co,5)
  el(0,-6,127,50,'#28335180',aqua,2)
  for(let i=0;i<8;i++)withAt(143*cos(i*PI/4),58*sin(i*PI/4),1,0,()=>jewel(0,-6,1.15,co))
  if(!duelist){
   for(const d of [-1,1])withAt(d*103,-24,1,0,()=>{
    p('M-18 0L-14 -65 0 -92 14 -65 18 0Z','#2a3652',ink,4)
    jewel(0,-52,1.46,co)
   })
   const h=-88+7*sin(t*3)
   glow(0,h,128,co+'d4');dot(0,h,56,'#19223a',co,4)
   withAt(0,h,1.45,0,()=>sagaSigil(w))
   txt(Saga.books[w].names[j],0,-177,28,cream)
  }
 })
 if(cache&&visible(cache)){
  fieldRelic({...cache,name:'숨은 보물'})
  for(let i=0;i<8;i++)star(cache.x+sin(i*41)*60,cache.y-3-(t*27+31*i)%110,6+i%3,cream)
 }
 const to=G.march||pos
 if(dist(H,to)>174&&!duelist){
  const a=ang(H,to)
  for(let i=0;i<4;i++)withAt(H.x+cos(a)*(93+42*i),H.y+sin(a)*(93+42*i),1,a,()=>p('M-9 -12L9 0 -9 12 -5 0Z',G.march?.treasure?trim:aqua,ink,2))
 }
}
function sagaBanner(kind){
 const r=G.realm,{w,trip:j,memory:m}=r,won=kind==='binding',v=Saga.books[w]
 const pos=!won&&(r.duelist&&G.units.find(v=>v.id===r.duelist)||Saga.point(w,j)),cache=!won&&Saga.cachePoint(w,j),treasure=!!G.march?.treasure
 const ready=!won&&Saga.ready(w,j),near=cache&&dist(H,cache)<630&&!ready&&!treasure
 const sc=portrait?.97:.82,x=portrait?W/2:W/2+76,y=portrait?304:211
 const item=won?livingMember(m.id):null
 const title=won?types[m.k]+(item?' 영입!':G.pending.some(v=>v.u.id===m.id)?' 귀속 중':' 전사'):r.duelist?'수호자 재추적':ready?Saga.books[Saga.board(w,j).b.w].game:treasure?'숨은 보물':near?'보물의 빛 발견':v.names[j]
 const label=won?'여정':ready?'탐색':near?'보물로':G.march&&armed?'정지':'이동'
 const sub=won?'별가루 +'+m.bonus+(m.j===7&&Saga.record(w).loop?'   ·   '+Saga.moons[Saga.record(w).sky]+' 훈장':m.j===6&&Realm.open(w+1)?(w===7?'   ·   별빛 왕관':'   ·   다음 지역 개방'):'   ·   별 유산 강화'):ready?'길을 풀어 수호자를 찾아요':near?'샛길로 가면 별가루 +3':round(dist(H,treasure&&cache?cache:pos)/10)+'m   ·   '+(G.march&&armed?'이동 중':'여정 계속하기')
 withAt(x,y,sc,0,()=>{
  frame(-254,-47,508,94,20,grad(-47,47,'#35415e','#15192e'),trim)
  if(won)withAt(-206,30,.89,0,()=>beastPortrait(m.k,!!item,0,0))
  else withAt(-206,1,1.06,0,()=>sagaSigil(Saga.rule(w,j,Saga.record(w).trips[j].room,Saga.record(w).loop)))
  txt(title,-151,-17,24,trim,null,0,'left');txt(sub,-151,18,19,pearl,null,0,'left')
  box(133,-32,107,64,14,grad(-32,32,'#fff2bb','#ffb548'),cream,1.6);txt(label,186,1,23,ink,null)
 })
 add(x+128*sc,y-36*sc,118*sc,72*sc,()=>{
  if(won||ready){command(14);openSaga(w,won?'map':'board',won?Saga.next(w):j)}
  else if(near){marchTo(cache);G.march.treasure=true}
  else if(G.march&&armed){G.march=null;save()}
  else Saga.walk(w,j)
 },'realmAction')
}
function skyDeep(l){
 const w=l.w,a=Saga.record(w),t=G.gates?.saga,full=a.mask===255
 l.sky??=full?max(0,Saga.laws.findIndex((_,i)=>!(a.medals&1<<i))):a.sky??0
 const k=l.sky,law=Saga.laws[k],won=Saga.badges(k),on=t?.crest===k,can=full&&G.realm?.trip==null
 const sum=Saga.laws.reduce((v,_,i)=>v+Saga.badges(i),0)
 txt('하늘 훈장   '+sum+' / 96',-259,-88,23,trim,null,0,'left')
 txt(a.loop?'현재  '+Saga.moons[a.sky]+'의 하늘':full?'다음 하늘 선택':'8장 완주 시 개방',259,-88,20,aqua,null,0,'right')
 for(const [i,name] of Saga.moons.entries()){
  const x=(i%4-1.5)*136,y=-25+floor(i/4)*75,badge=a.medals&1<<i,active=t?.crest===i
  box(x-62,y-33,124,65,14,active?'#185653':badge?'#413853':'#111c35',i===k?trim:badge?aqua:edgeBlue,i===k?3:1.6)
  txt((active?'◆ ':badge?'✓ ':'')+name,x,y,21,i===k?trim:active?aqua:pearl,null)
  if(Saga.badges(i)&&!badge)star(x+46,y-20,6,trim)
  add(x-63,y-34,126,68,()=>{l.sky=i;l.confirm=false},'sky'+i)
 }
 txt(law[0]+'   ·   '+won+'개 월드 정복',0,186,23,trim,null)
 txt(law[1],0,222,20,cream,null)
 txt('훈장   '+law[2]+'  '+Saga.strength(k)+'%',0,263,19,aqua,null)
 txt(l.confirm?'이 월드의 여정만 새로 열려요. 장비와 전우는 남아요.':full?'다음 하늘을 선택하세요. 8장 완주 시 훈장 획득':'별의 관  '+(t?.stars||0)+'/12종   ·   훈장 3, 6, 9, 12종에 외형 성장',0,313,19,pearl,null)
 hallButton('skyWear',-161,380,213,73,on?'훈장 해제':won?'훈장 장착':'훈장 미획득',()=>Saga.select(k),won?'aqua':'off',22)
 hallButton('skyNext',113,380,307,73,!full?'여정 계속하기':!can?'진행 중인 여정 종료 필요':l.confirm?'새 여정 시작':Saga.moons[k]+'의 하늘로',()=>{
  if(!full){openSaga(w);return}
  if(!l.confirm){l.confirm=true;return}
  if(Saga.ascend(w,k))openSaga(w)
 },can||!full?'gold':'off',22)
}
// Campaign honours sit behind the model. Avoid a second status bar in combat.
function sentinelMantle(u,s){
 const tone=Realm.worlds[u.sentinel-1].tone,co=u.good?aqua:u.switched?'#ff8860':tone
 const v=quiet?0:sin(clock*3+u.id)*1.8
 withAt(0,-32*s,s,0,()=>{
  if(!u.good){
   el(0,1,44,44,null,ink,3);el(0,1,44,44,null,co,1.7)
   for(let j=0;j<8;j++){
    const a=TAU*j/8+(quiet?0:clock*.39)
    star(44*cos(a),1+44*sin(a),3.7,cream)
   }
   for(const d of [-1,1])withAt(d*38,v,d,0,()=>{
    if(u.skyLaw!=null||u.switched)p('M-4 8L19 -31 13 -6 23 -8 6 18Z',co,ink,1.7)
    jewel(2,5,.69,tone)
   },1)
  }
  withAt(0,-42+v,.34,0,()=>{
   dot(0,0,29,ink,co,4)
   sagaSigil(u.sentinel-1)
  })
 })
}
function skyCoronet(n){
 const tier=floor(n/3),col=[null,trim,'#a4fffc','#eda6ff','#fff1a1'][tier]
 withAt(0,-115+(quiet?0:sin(clock*2.3)*2),1,0,()=>{
  if(tier>=2)el(0,1,23,6,null,col,2.2)
  if(tier>=3)for(const d of [-1,1])withAt(0,0,d,0,()=>{
   p('M8 2L35 -15 27 -3 33 -4 18 6Z',tier===4?gold:col,ink,2)
  },1)
  jewel(0,0,1.34,col)
  if(tier===4)for(const d of [-1,1])star(d*42,-6,8,cream)
 })
}
