// No payment, ads SDK, network calls or telemetry. Demo entitlements are local
// test fixtures, not receipts. A production port must verify its store grants.
const attire=[
 ['그믐의 기사','#ce9bff','#8442ec','#462795','기본 의상'],
 ['봄날의 화관','#ffdab6','#ef7693','#963482','적 12명 처치'],
 ['청해의 창끝','#b9fff3','#21c4cc','#2257a7','첫 거점 점령'],
 ['태양의 불사조','#fff1a6','#fc8b29','#c4395e','지역 수호자 넷 격파'],
 ['설원의 여우','#f7fdff','#94ceff','#5965c9','눈꽃 귀 장식과 서리 망토'],
 ['별밤의 나비','#ffc1f4','#ad60df','#3b237f','초승달 머리 장식과 별빛 날개']
]
const boutique=(()=>{
 const demo=new URLSearchParams(location.search).get('shop')==='demo'
 const key=saveKey+'-wardrobe-demo-v1'
 let selected=0,confirm=null,note='',grants={},preview=null
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem(key)||'{}')
   if(!data||typeof data!=='object'||Array.isArray(data))return false
   grants=data;return true
  }catch{return false}
 }
 if(demo)read()
 function owned(i){
  if(i<4)return [true,G.kills>=12,legacy.conquests>=1,keysWon()===4][i]
  return demo&&grants[i]?.owned===true
 }
 function trial(i){return demo&&grants[i]?.until>Date.now()}
 function look(){
  if(preview!=null)return preview
  const i=G?.attire||0
  return attire[i]&&(owned(i)||trial(i))?i:0
 }
 function open(){
  campPage=5;selected=look();note='';confirm=null
 }
 function select(i){selected=i;confirm=null;note=''}
 function wear(i){
  if(!owned(i)&&!trial(i))return
  G.attire=i;save()
  note=saveFailed?'저장 공간을 확인하세요':'착용 완료  ·  모든 전투 능력은 그대로입니다'
  sound('guard')
 }
 function ask(type){
  if(!demo||selected<4||owned(selected)||type==='ad'&&trial(selected))return
  confirm={type,i:selected};note=''
 }
 function settle(request,completed){
  if(!demo||request!==confirm||!request||request.i!==selected)return
  confirm=null
  const {type,i}=request
  if(!completed){note=type==='ad'?'시청 취소  ·  체험을 시작하지 않았어요':'결제 시연을 취소했어요';return}
  if(!read()){note='기록을 읽지 못했어요  ·  다시 시도하세요';return}
  if(owned(i)||type==='ad'&&trial(i)){note='이미 받은 상품입니다';return}
  const next={...grants,[i]:type==='ad'?{until:Date.now()+86400000}:{owned:true}}
  try{
   localStorage.setItem(key,JSON.stringify(next))
   grants=next;wear(i)
   if(!saveFailed)note=type==='ad'?'시연 완료  ·  24시간 체험 시작':'시연 완료  ·  이 브라우저에 소장했어요'
  }catch{note='저장 실패  ·  상품을 지급하지 않았어요'}
 }
 function restore(){
  if(!demo)return
  note=read()?'이 브라우저의 모의 소장품 '+[4,5].filter(owned).length+'종 확인':'소장 기록을 읽지 못했어요'
 }
 function panel(){
  const i=selected,a=attire[i],o=owned(i),trying=!o&&trial(i)
  const b=lodgeButton
  txt('달빛 의상실',-269,-406,34,trim,null,0,'left')
  b('closetBack',98,-405,194,59,'야영지',openCamp)
  txt(demo?'출시 시연용  ·  실제 광고와 결제가 없습니다':'모든 장과 엔딩 무료  ·  의상은 외형만 바뀝니다',0,-333,21,cyan,null)
  const framePath=new Path2D()
  framePath.roundRect(-272,-290,544,298,20)
  c.save();c.clip(framePath)
  withAt(-272,-290,544/960,0,()=>Vista.draw([3,0,1,2,1,3][i],clock))
  box(-272,-290,544,298,0,grad(-290,8,'#26144422','#20152b55','#17122aff'))
  glow(0,-164,150,a[1]+'88');el(0,-61,117,17,'#191429d9',a[1],2.6)
  preview=i
  try{withAt(-6,-65,1.75,0,()=>hero(tier(),0,0,1))}finally{preview=null;c.restore()}
  paint(framePath,null,a[1],2)
  txt(a[0],0,-24,26,light)
  if(confirm){
   const request=confirm,ad=request.type==='ad'
   txt(ad?'보상형 광고 시연':'일회성 구매 시연',0,69,31,trim,null)
   txt(ad?'완료하면 이 의상을 24시간 착용합니다.':'의상 하나를 소장합니다. 구독이나 자동 결제는 없습니다.',0,127,21,light,null)
   txt(ad?'닫으면 체험 시간이 시작되지 않습니다.':'가격 가안  2,900원  ·  실제 청구 0원',0,172,22,cream,null)
   txt('시연 기록은 이 브라우저 안에만 보관됩니다.',0,230,20,cyan,null)
   b('cancelOffer',-140,339,248,80,'취소',()=>settle(request,false))
   b('finishOffer',138,339,260,80,ad?'시청 완료 모의 실행':'구매 모의 실행',()=>settle(request,true),true)
   return
  }
  for(const [j,d] of attire.entries()){
   let x=(j%3-1)*182,y=63+floor(j/3)*78
   b('look'+j,x,y,172,70,d[0],()=>select(j),i===j,19)
   jewel(x,y-29,.93,d[1])
  }
  const state=trying?'체험 중  ·  남은 시간 '+Math.ceil((grants[i].until-Date.now())/60000)+'분':o?look()===i?'착용 중':'보유':i<4?'도전 보상':'선택 상품  ·  출시 준비 중'
  txt(state+'   /   '+a[4],0,221,20,cream,null)
  if(demo&&i>=4&&!o){
   b(trying?'wear':'try',-139,300,264,70,trying?'체험 의상 착용':'광고 시연  ·  24시간',()=>trying?wear(i):ask('ad'),false,21)
   b('own',139,300,264,70,'소장 시연  ·  2,900원',()=>ask('buy'),true,21)
  }else if(o)b('wear',0,300,536,70,look()===i?'착용 중':'착용',()=>wear(i),look()!==i)
  else txt(i<4?'목표 달성 후 무료로 착용할 수 있어요':'미리보기 전용  ·  현재 판매하지 않습니다',0,300,23,trim,null)
  if(note)txt(note,0,385,19,cyan,null)
  else if(demo)b('restore',0,391,358,56,'모의 소장품 복원',restore,false,20)
  else txt('광고 시청이나 결제 없이 끝까지 진행할 수 있어요',0,391,19,cyan,null)
 }
 function openCamp(){campPage=0;confirm=null}
 return {panel,open,look}
})()

function attireTrim(i){
 const [,hi,,dark]=attire[i]
 if(i===1){
  for(let j=-2;j<=2;j++){
   const x=j*11,y=-26+j*j*2
   for(let k=0;k<5;k++)dot(x+cos(k*TAU/5)*4,y+sin(k*TAU/5)*4,3.5,hi,'#ad4b67',1)
   dot(x,y,3,gold)
  }
 }else if(i===2){
  for(let s of [-1,1])withAt(20*s,-13,s,0,()=>{
   p('M0 0 Q8 -16 21 -18 L17 -9 24 -10 Q18 1 4 7Z',hi,ink,2.5)
   p('M6 0 L17 -12',null,dark,2)
  },1)
 }else if(i===3){
  p('M-14 -22 L-25 -48 -8 -37 3 -56 13 -37 28 -47 18 -21 Q1 -29 -14 -22Z',grad(-54,-25,light,gold,'#f45f35'),ink,3)
  jewel(2,-35,1.26,dark)
 }else if(i===4){
  for(const s of [-1,1])withAt(20*s,-16,s,0,()=>{
   p('M-15 -12 Q-10 -26 9 -40 Q21 -18 9 2Z',hi,ink,3)
   p('M-6 -14 L7 -32 9 -11 6 -15 3 -8Z','#e59abe')
   p('M5 2 L20 -3 14 5 21 6 8 12',hi,ink,2)
  },1)
  star(5,-24,11,light)
 }else if(i===5){
  dot(3,-30,14,gold,ink,2.5);dot(8,-34,11,dark);star(10,-36,8,light)
 }
}
function attireCape(i){
 const [,hi,mid,dark]=attire[i]
 if(i===5){
  for(const s of [-1,1])withAt(12*s,-19,s,0,()=>{
   p('M0 0 Q20 -44 51 -44 Q52 -21 32 -13 Q48 -9 38 7 Q23 20 0 0Z',grad(-39,13,hi,mid,dark),ink,3)
   p('M0 0 Q19 -23 42 -36 M11 0 Q22 -8 30 2',null,hi,2)
   jewel(33,-22,.7);star(26,2,5)
  },1)
 }else{
  p('M-6 -34 Q-25 -36 -55 -15 L-67 -19 Q-56 2 -28 -1 L-33 3 Q-16 5 4 -17Z',grad(-37,2,hi,mid,dark),ink,3)
  p('M-58 -13 Q-39 0 -21 -9',null,hi,2)
  if(i===4)for(let j=0;j<5;j++)dot(-48+j*7,-6+.6*sin(j),5,light,dark,1)
  else jewel(-43,-13,.58,hi)
 }
}
