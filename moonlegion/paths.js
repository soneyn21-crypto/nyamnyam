// Permanent paths are tied to discoveries. No fallen individual is stored here.
const careers=[
 ['초승 검객','5종 영입','세 번째 검격이 양쪽에 초승달 검파를 보냅니다.','검파 위력',gold,0],
 ['영혼 사냥꾼','희귀 동료 1명 획득','돌진으로 봉인을 깨면 각인 기술이 즉시 발동합니다.','강적에게 주는 피해',cyan,2],
 ['수호 군주','족장 1명 영입','집결하면 전열에 5초간 보호막을 부여합니다.','보호막 흡수량','#98ffa5',4]
]
function discoveryCount(){return Object.keys(album).length}
function careerRank(){return 1+[12,32,72,128,192,256].filter(n=>discoveryCount()>=n).length}
function hasCareer(i){return [discoveryCount()>=5,(legacy.hunts||0)>0,legacy.conquests>0][i]}
function careerReady(){return legacy.job==null&&[0,1,2].some(hasCareer)}
function selectCareer(i){
 if(!hasCareer(i))return
 legacy.job=i;persist();sound('up')
}
function spiritGuard(u){
 if(!active(u,'봉인')){
  u.shield=max(active(u,'수막')?u.shield||0:0,14+careerRank()*6)
  status(u,'수막',5)
 }
}
function careerAttack(dir,enemies){
 const power=15+7*careerRank()+G.level*1.6
 for(let sign of [-1,1]){
  let a=dir+sign*.71
  fx('wave',H.x,H.y-24,gold,.36,272,{dir:a})
  for(let u of enemies)if(u.hp>0&&dist(H,u)<272&&cos(ang(H,u)-a)>.89)hurt(u,power,H,96)
 }
}
function careerScreen(){
 let n=discoveryCount(),rank=careerRank(),next=[12,32,72,128,192,256][rank-1]
 withAt(-166,-165,1.12,0,()=>hero(tier(),0,0,1))
 txt(legacy.job==null?'영혼 기사':careers[legacy.job][0],63,-254,31,gold,null)
 txt('원정 Lv. '+G.level+'   ·   영구 숙련 '+rank+'단계',63,-213,21,light,null)
 txt('도감 '+n+'/256'+(next?'   ·   다음 단계까지 '+(next-n)+'종':'   ·   완성'),63,-175,19,cyan,null)
 for(let [i,[name,unlock,skill,stat,color,ability]] of careers.entries()){
  let y=-54+i*163,owned=hasCareer(i),equipped=legacy.job===i
  box(-273,y-72,546,146,19,equipped?'#504077':'#25213d',equipped?color:'#705e86',equipped?3:2)
  glow(-212,y,56,color+'4d');icon(ability,-212,y,1.36)
  txt(name,-153,y-39,25,color,null,0,'left')
  txt(equipped?'선택 중':owned?'전직  ›':unlock,248,y-39,18,owned?trim:'#c3bddb',null,0,'right')
  txt(skill,-153,y+4,17,light,null,0,'left')
  txt(stat+'   '+[15+7*rank+' + 레벨 보너스','+'+(10+rank*4)+'%',14+rank*6][i],-153,y+42,19,color,null,0,'left')
  add(-273,y-72,546,146,()=>selectCareer(i))
 }
 txt('직업은 자유롭게 변경할 수 있습니다.',0,374,21,trim,null)
 txt('새 종을 영입하면 모든 직업이 성장합니다. 원정이 끝나도 유지됩니다.',0,411,17,cream,null)
}
