// Solo progress only. No access to accounts, old game saves or shop balances.
const worldJourney=(()=>{
 const key='nyam.recipe.solo.progress.v1';
 const tales=[
  [5,'과수원 파수꾼','수확제 전날, 토마토 수레가 사라졌어요. 붉은 즙이 찍힌 길을 지켜 주세요.','토마토 수레가 돌아와 마을에 첫 소스 향이 퍼집니다.'],
  [17,'덩굴 추적자','덩굴 아래 트러플 창고가 털렸어요. 흙 묻은 발자국이 숲 안으로 이어집니다.','되찾은 트러플 한 조각이 수프의 향을 깨웁니다.'],
  [14,'뿌리 탐험가','정글의 샘을 지키던 판타지 뿌리가 뽑혔어요. 운반대를 막아 주세요.','뿌리를 돌려놓자 메말랐던 샘이 다시 솟습니다.'],
  [7,'언덕의 제빵사','딸기 케이크에 쓸 우유를 빼앗겼어요. 해가 지기 전에 배달길을 열어야 해요.','돌아온 우유로 딸기 언덕의 축제 케이크를 완성했어요.'],
  [9,'파도지기','수박 해변의 어선이 포위됐어요. 생선 상자를 실은 배가 돌아올 길을 지켜 주세요.','항구에 생선이 가득하고 밤새 숯불이 꺼지지 않아요.'],
  [12,'화산의 불맛','화산섬의 고추장 항아리를 노리는 무리가 몰려옵니다. 장독대를 지켜 주세요.','살아남은 마지막 항아리로 섬의 매운맛을 되찾았어요.'],
  [0,'늪지의 쌀지기','늪을 건너던 쌀 배가 갇혔어요. 물안개 속에서 길을 열어 주세요.','첫 햅쌀이 도착해 마을마다 밥 짓는 김이 피어오릅니다.'],
  [13,'모래바람의 향','모래바람에 카레가루를 실은 상단이 흩어졌어요. 향신료 길을 되찾아 주세요.','흩어진 상인들이 돌아와 사막 시장이 다시 문을 엽니다.'],
  [15,'설원의 길잡이','얼어붙은 강에 연어 떼가 갇혔어요. 얼음길을 막은 적을 물리쳐 주세요.','강물이 흐르자 은빛 연어 떼가 눈밭을 가로질러 돌아옵니다.'],
  [16,'별빛 대연회장','마지막 연회 재료인 캐비어를 빼앗겼어요. 궁전 문을 지켜 식탁을 완성해 주세요.','열 곳에서 되찾은 재료로 별빛 대연회가 열렸어요. 모든 방어전을 완주했습니다!']
 ];
 const total=tales.length*10;
 const el=id=>document.getElementById(id);
 let cleared=0,worn=0,sessionOnly=false,selection=1;
 const name=w=>STAGE_NAMES[w];
 const world=n=>Math.floor((n-1)/10)+1,level=n=>(n-1)%10+1;
 const label=n=>world(n)+'-'+level(n)+' '+name(world(n));
 const frontier=()=>Math.min(total,cleared+1);
 const owned=w=>Number.isInteger(w)&&w>=1&&10*w<=cleared;
 // Cooperating tabs serialize read/merge/write on the existing solo key.
 // Older browsers have no atomic localStorage CAS. Recheck before/after writing
 // there and warn users to play in one tab. Never replace unrecognized data.
 const locks=globalThis.navigator?.locks;
 let dirty=false,titleIntent=null,pending=0;
 const notice=()=>sessionOnly?'기기 기록을 안전하게 저장하지 못했어요. 이번 변경은 이 창에서만 유지됩니다. 단계 선택을 열면 다시 시도합니다.'
  :pending?'진행과 칭호를 저장하고 있어요. 잠시 창을 닫지 마세요.'
  :(!locks?.request?'동시 저장 충돌을 피하려면 한 창에서만 플레이하세요. ':'')+'단계와 칭호는 이 기기에 저장됩니다. 진행 중인 한 판은 새로고침하면 종료됩니다.';
 function snapshot(){
  const raw=localStorage.getItem(key);
  if(raw==null)return {raw,cleared:0,worn:0};
  const d=JSON.parse(raw);
  if(!d||Object.keys(d).length!==2||!Number.isInteger(d.cleared)||d.cleared<0||d.cleared>total||
     !Number.isInteger(d.worn)||d.worn<0||d.worn*10>d.cleared)throw Error('unknown solo save');
  return {raw,cleared:d.cleared,worn:d.worn};
 }
 function absorb(d){
  cleared=Math.max(cleared,d.cleared);
  if(titleIntent===null)worn=d.worn;
  else if(titleIntent.auto&&d.cleared>=10){worn=d.worn;titleIntent=null}
 }
 function read(){
  try{absorb(snapshot());if(!dirty)sessionOnly=false}
  catch{sessionOnly=true}
 }
 function syncNotice(){
  el('guestSessionNote').textContent=notice();
  el('worldSaveNote').textContent=sessionOnly||pending||!locks?.request?notice():'';
  const status=el('journeySync');
  if(status)status.textContent=sessionOnly||pending||!locks?.request?notice():'';
  el('worldTitle').textContent=worn?'〈'+tales[worn-1][1]+'〉':'';
  el('worldTitle').hidden=!worn;
 }
 function commit(){
  if(!dirty)return;
  const before=snapshot();
  absorb(before);
  const raw=JSON.stringify({cleared,worn});
  if(localStorage.getItem(key)!==before.raw)throw Error('concurrent change');
  if(before.cleared!==cleared||before.worn!==worn)localStorage.setItem(key,raw);
  const after=snapshot();
  if(after.cleared<cleared||after.worn!==worn)throw Error('write conflict');
  absorb(after);titleIntent=null;dirty=false;sessionOnly=false;
 }
 function save(){
  dirty=true;
  if(pending)return;
  pending=1;
  const finish=()=>{pending=0;syncNotice()};
  const fail=()=>{sessionOnly=true;finish()};
  try{
   if(locks?.request){
    syncNotice();
    const controller=typeof AbortController==='function'?new AbortController():null;
    let timer=null;
    const stop=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
    if(controller)timer=setTimeout(()=>controller.abort(),5000);
    try{
     locks.request(key,controller?{mode:'exclusive',signal:controller.signal}:{mode:'exclusive'},()=>{stop();commit()})
      .then(()=>{stop();finish();if(dirty)save()},()=>{stop();fail()});
    }catch(e){stop();throw e}
   }else{commit();finish()}
  }catch{fail()}
 }
 read();selection=frontier();
 function stage(n){
  if(!Number.isInteger(n)||n<1||n>frontier())return false;
  selection=n;return true;
 }
 function paint(){
  const w=world(selection),[food]=tales[w-1];
  el('worldOpen').innerHTML=piece(food)+' 솔로 '+label(selection)+' · 선택';
  el('guestSessionNote').textContent=notice();
  el('worldTitle').textContent=worn?'〈'+tales[worn-1][1]+'〉':'';
  el('worldTitle').hidden=!worn;
 }
 function browse(w){
  const [food,title,intro,ending]=tales[w-1];
  el('worldPick').value=String(w);
  el('worldStory').innerHTML=piece(food)+' '+(owned(w)?ending:intro);
  el('worldPrize').textContent=(owned(w)?'회수 완료 · ':'되찾을 재료 · ')+M[food][0]+' / 완주 칭호 〈'+title+'〉';
  const grid=el('worldLevels');grid.replaceChildren();
  for(let l=1;l<=10;l++){
   const n=(w-1)*10+l,b=document.createElement('button');
   b.disabled=n>frontier();
   b.textContent=w+'-'+l;
   b.setAttribute('aria-pressed',String(selection===n));
   const mark=document.createElement('small');
   mark.textContent=n<=cleared?'완료':b.disabled?'잠김':'도전';
   b.append(mark);
   b.onclick=()=>{if(stage(n)){paint();el('worldSheet').close()}};
   grid.append(b);
  }
 }
 function open(){
  read();if(dirty)save();paint();syncNotice();
  const pick=el('worldPick'),titles=el('worldWear');
  pick.replaceChildren();titles.replaceChildren(new Option('칭호 장착 해제','0'));
  for(let w=1;w<=tales.length;w++){
   pick.add(new Option(w+' · '+name(w)+(w>world(frontier())?' (잠김)':''),String(w)));
   if(owned(w))titles.add(new Option(tales[w-1][1],String(w)));
  }
  titles.value=String(worn);titles.disabled=cleared<10;
  el('worldCount').textContent=cleared+' / '+total+' 완료 · 재료 '+Math.floor(cleared/10)+' / 10';
  browse(world(selection));el('worldSheet').showModal();
 }
 function bind(){
  el('worldOpen').onclick=open;
  el('worldPick').onchange=e=>browse(Number(e.target.value));
  el('worldWear').onchange=e=>{
   const w=Number(e.target.value);read();
   if(w!==0&&!owned(w))return;
   worn=w;titleIntent={auto:false};save();paint();syncNotice();
  };
  paint();
 }
 const numberFor=s=>(s.stageNo-1)*10+s.levelNo;
 function replay(s){
  if(mode==='solo')stage(numberFor(s));
  close();reset();
 }
 function result(s,body){
  const n=numberFor(s),won=s.status==='won';
  read();
  const first=won&&n===cleared+1&&n<=total;
  const w=world(n),[food,title,intro,ending]=tales[w-1];
  if(first){
   cleared=n;
   if(n===10&&!worn){worn=w;titleIntent={auto:true}}
   save();
  }else if(won&&dirty){save()}
  const next=won&&n<total&&n+1<=frontier()?n+1:0;
  stage(next||n);
  let story=won?(level(n)===10?ending:level(n)+' / 10 방어 성공 · '+M[food][0]+' 회수까지 '+(10-level(n))+'단계'):intro;
  if(first&&level(n)===10)story+='<br>칭호 〈'+title+'〉 획득 · '+(worn===w?'장착 완료':'로비에서 단계를 선택해 장착');
  if(first&&next)story+='<br>'+label(next)+' 해금';
  if(won&&!first)story+='<br>이미 완료한 단계입니다. 최초 보상은 한 번만 지급됩니다.';
  story+='<small id=journeySync style="display:block">'+(sessionOnly||pending||!locks?.request?notice():'')+'</small>';
  const actions=[];
  if(next)actions.push(['다음 전투 '+world(next)+'-'+level(next),()=>{stage(next);close();reset()},'primary']);
  actions.push(['다시 플레이',()=>replay(s),next?'':'primary'],['홈',selectMode]);
  dialog(resultTitle()+' · '+label(n),'<p class="journeyResult">'+piece(food)+' '+story+'</p>'+body,actions);
 }
 return {world:()=>world(selection),level:()=>level(selection),bind,paint,result,replay};
})();
function chosenWorld(){return worldJourney.world()}
function chosenLevel(){return worldJourney.level()}
