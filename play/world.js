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
 const chapters=[["첫 번째 도난","수확제의 토마토를 훔친 군단이 과수원을 포위했다. 요리의 향으로 동료를 깨워 수레가 돌아올 길을 지키자.","수레에서 검은 밀랍으로 봉인한 레시피 조각을 발견했다. 다음 흔적은 덩굴숲이다."],["숲속의 비밀","군단은 단순히 먹을 것을 훔치는 게 아니다. 트러플 창고 아래 숨겨진 레시피 조각을 찾고 있다.","트러플과 두 번째 조각을 되찾았다. 조각에는 정글의 샘이 그려져 있다."],["마른 샘","정글의 샘이 마르자 요리몬들의 힘이 약해졌다. 뿌리를 빼앗은 방패병을 막아 샘을 되살리자.","샘의 물이 다시 흐른다. 수면에 축제를 준비하던 딸기 언덕의 모습이 비쳤다."],["멈춰 버린 축제","우유 배달이 끊겨 축제의 오븐이 식었다. 달려드는 적을 저지해 재료를 마을로 돌려보내자.","케이크가 완성되자 아이들이 웃었다. 남쪽 항구에서 구조 요청이 도착했다."],["바다의 봉쇄","어선이 돌아오지 못하고 있다. 생선 상자를 지키고 군단이 항구를 봉쇄한 이유를 알아내자.","어선의 선장이 군단의 다음 목적지가 화산섬이라고 알려 주었다."],["꺼지지 않는 화덕","고추장 항아리에 숨겨진 조각을 노리는 군단이 화산섬을 공격한다. 마을의 화덕을 지키자.","화덕이 살아났다. 훔친 재료를 실은 배가 늪지로 향했다는 단서를 얻었다."],["안개 속의 추격","늪지의 쌀 배가 포위되었다. 적을 물리쳐 식량을 되찾고 군단의 운반로를 추적하자.","쌀 배에서 발견한 지도는 사막의 향신료 길로 이어진다."],["향신료의 길","군단이 사막 상단을 막고 마지막 연회를 준비할 재료를 빼앗고 있다. 상인들의 길을 열자.","상단의 지도에서 설원으로 향하는 비밀 통로를 찾았다."],["얼어붙은 약속","설원의 어부들이 고립되었다. 연어를 되찾고 궁전으로 향하는 마지막 통로를 열자.","얼음길이 열렸다. 모든 도난 사건의 흔적이 별빛 궁전으로 이어진다."],["별빛의 마지막 식탁","궁전의 군단이 왕국의 마지막 재료를 노린다. 동료들과 함께 식탁을 지키고 잃어버린 레시피를 완성하자.","열 지역의 재료가 다시 모였다. 왕국의 식탁에 불이 켜지고 요리몬들의 새로운 모험이 시작된다."]];
 const total=tales.length*10;
 // Narrative objectives describe existing encounters only, never extra win conditions.
 const missionScenes=[
 null,
 ['수레의 행방','과수원 입구','붉은 발자국','과일 창고','수확제 경비','나무 사이의 매복','운반로 확보','잃어버린 상자','수레 호송','토마토 탈환'],
 ['밀랍의 단서','덩굴 초소','갈라진 오솔길','버섯 창고','숲속의 매복','뿌리 아래 통로','향기 추적','숨겨진 창고','레시피 호송','트러플 탈환'],
 ['마른 샘','정글 입구','부러진 뿌리','이끼 돌다리','샘의 수호자','방패병 진지','덩굴 장벽','물길의 흔적','뿌리 운반로','샘의 회복'],
 ['식은 오븐','딸기밭 입구','배달 수레','언덕의 추격','축제 광장','빠른 발자국','제빵소 경비','우유 창고','마지막 배달','축제의 재개'],
 ['항구 봉쇄','모래톱','조개 해안','어선의 흔적','부두의 매복','파도 속 운반로','생선 상자','등대 아래','어선 귀환로','항구 해방'],
 ['화덕의 불씨','검은 암석길','장독대 초소','잿빛 고개','뜨거운 매복','화산의 관문','항아리 창고','불씨 호송','마지막 장독대','고추장 탈환'],
 ['안개 낀 선착장','갈대밭','쌀 배 추적','물길 초소','늪지의 매복','가라앉은 나루','운반대의 흔적','식량 창고','햅쌀 호송','쌀 배 구출'],
 ['흩어진 상단','모래 언덕','향의 흔적','오아시스 입구','상인의 쉼터','모래바람 매복','잃어버린 지도','향신료 창고','상단 귀환로','시장의 재개'],
 ['얼어붙은 나루','눈 덮인 길','은빛 흔적','빙판의 매복','얼음 초소','고립된 어부','얼음 강의 관문','설원 창고','궁전으로 가는 길','연어 탈환'],
 ['별빛 관문','궁전 외곽','연회장 입구','잃어버린 식기','정원의 매복','왕국의 식탁','레시피 보관소','마지막 창고','연회의 수호자','별빛 대연회']
 ];
 function mission(w,l=1){
  const c=chapters[w-1],scene=missionScenes[w]?.[l-1];if(!c||!scene)return '';
  if(l===1)return c[0]+' · '+c[1];
  const food=M[tales[w-1][0]][0],tip=stageAdvice[w]||'적의 움직임에 맞춰 요리몬을 배치하세요.';
  return scene+' · '+(l===10?food+' 회수를 위한 마지막 방어전. ':food+' 운반로를 지켜 주세요. ')+tip;
 }
 function missionHint(s){return mission(s.stageNo,s.levelNo);}
 // Story presentation only: no saves, rewards, timers, RNG, or combat state changes.
 const opening=[["태초의 요리사","아주 먼 옛날, 한 요리사가 맛에 생명을 불어넣는 비밀을 발견했어요.","hall.webp"],["함께 사는 왕국","사람과 요리몬, 전설의 신수들은 왕국의 식탁을 함께 지켰죠.","village.webp"],["검은 군단","그러던 어느 날, 맛을 빼앗는 검은 군단이 식재료 운반로를 습격했어요.","field-edge.webp"],["흩어진 레시피","태초의 레시피는 산산조각 나 열 지역에 흩어졌어요.","tools.webp"],["신참 요리사","이제 당신의 요리가 동료를 깨우고, 빼앗긴 재료를 되찾을 힘이 됩니다.","load.webp"],["첫 모험","토마토 수레가 사라진 과수원으로! 작은 동료와 함께 첫 방어전을 시작하세요.","field-orchard.webp"]], scenery=["field-orchard.webp","field-2.webp","field-3.webp","field-4.webp","field-5.webp","field-6.webp","field-7.webp","field-8.webp","field-9.webp","field-10.webp"], seenStory=new Set();
 function storySlides(s,kind,done){
  const w=s.stageNo,l=s.levelNo,chapter=chapters[w-1];if(!chapter){done?.();return false;}
  const key=kind+':'+w;if(seenStory.has(key)){done?.();return false;}
  const frames=kind==='opening'?opening:kind==='complete'?[[chapter[0]+' · 해결',chapter[2],scenery[w-1]],[w===10?'새로운 모험':'다음 여정',w===10?'되찾은 식탁에 다시 불이 켜졌어요.':'다음 지역에서 기다리는 동료들을 만나러 가요.',scenery[Math.min(9,w)]]]:[[name(w),chapter[1],scenery[w-1]],['이번 임무',mission(w,1),scenery[w-1]]];
  let i=0,finished=false;const owner=s;
  const finish=()=>{if(finished||player!==owner)return;finished=true;seenStory.add(key);done?.();};
  function draw(){if(finished||player!==owner)return;const [title,caption,art]=frames[i];const next=()=>{if(i+1<frames.length){i++;draw()}else finish()};dialog(title,'<div class="storySlide"><img alt="" src="'+art+'"><p>'+caption+'</p><small>'+(i+1)+' / '+frames.length+'</small></div>',[[i+1===frames.length?'계속':'다음',next,'primary'],...(i>0?[['이전',()=>{i--;draw()}]]:[]),['건너뛰기',finish]]);}
  draw();return true;
 }
 function introSlides(s){if(s.levelNo!==1)return;storySlides(s,s.stageNo===1?'opening':'region',close);}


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
    const Controller=globalThis.AbortController;
    const controller=Controller?new Controller():null;
    let timer=null;
    const stopTimer=()=>{if(timer!==null){globalThis.clearTimeout(timer);timer=null}};
    if(controller)timer=globalThis.setTimeout(()=>controller.abort(),5000);
    try{
     locks.request(key,controller?{mode:'exclusive',signal:controller.signal}:{mode:'exclusive'},()=>{
      stopTimer();commit();
     }).then(()=>{stopTimer();finish();if(dirty)save()},()=>{stopTimer();fail()});
    }catch(e){stopTimer();throw e}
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
  el('worldStory').textContent=owned(w)?chapters[w-1][2]:mission(w,1);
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
  let story=won?(level(n)===10?chapters[w-1][2]:level(n)+' / 10 방어 성공 · '+M[food][0]+' 회수까지 '+(10-level(n))+'단계'):intro;
  if(first&&level(n)===10)story+='<br>칭호 〈'+title+'〉 획득 · '+(worn===w?'장착 완료':'로비에서 단계를 선택해 장착');
  if(first&&next)story+='<br>'+label(next)+' 해금';
  if(won&&!first)story+='<br>이미 완료한 단계입니다. 최초 보상은 한 번만 지급됩니다.';
  story+='<small id=journeySync style="display:block">'+(sessionOnly||pending||!locks?.request?notice():'')+'</small>';
  const actions=[];
  if(next)actions.push(['다음 전투 '+world(next)+'-'+level(next),()=>{stage(next);close();reset();introSlides(player)},'primary']);
  actions.push(['다시 플레이',()=>replay(s),next?'':'primary'],['홈',selectMode]);
  const showResult=()=>dialog(resultTitle()+' · '+label(n),'<p class="journeyResult">'+piece(food)+' '+story+'</p>'+body,actions);
  if(first&&level(n)===10)storySlides(s,'complete',showResult);else showResult();
 }
 return {world:()=>world(selection),level:()=>level(selection),bind,paint,result,replay,missionHint,introSlides};
})();
function chosenWorld(){return worldJourney.world()}
function chosenLevel(){return worldJourney.level()}
