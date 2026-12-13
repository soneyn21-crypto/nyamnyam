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
 const chapters=[["검은 밀랍","수확제 사흘 전, 토마토 수송대가 습격당했다. 왕국의 인장이 찍힌 가짜 명령서가 발견됐다. 요리몬을 배치해 수송로를 확보하라.","수레를 되찾았다. 짐칸에서 검은 밀랍으로 봉인된 레시피 조각을 발견했다. 봉인의 문양은 덩굴숲의 창고를 가리켰다."],["조작된 장부","트러플 창고의 장부에는 이미 폐기된 수호 계약이 기록돼 있었다. 습격자는 식재료가 아니라 레시피의 소유권을 노렸다.","두 번째 조각과 함께 위조 계약서를 확보했다. 서명에 사용된 잉크는 정글의 샘에서만 구할 수 있었다."],["마른 샘","샘의 물길이 끊기자 요리몬의 힘이 약해졌다. 군단은 뿌리의 힘으로 봉인을 해제하려 했다.","수원을 탈환했다. 물길에 숨겨진 밀수 항로가 딸기 언덕으로 이어졌다."],["식은 오븐","우유 공급이 끊기고 언덕의 제빵소가 폐쇄됐다. 군단은 식량을 독점해 수호 계약을 무력화할 계획이었다.","제빵소의 불씨를 되찾았다. 남쪽 항구의 봉쇄 소식이 도착했다."],["항구 봉쇄","어선이 돌아오지 못했다. 군단은 바닷길을 차단한 채 왕국의 식량을 다른 항구로 빼돌리고 있었다.","수송선의 항해 일지를 확보했다. 목적지는 화산섬이었다."],["봉인의 대장간","화산섬의 화덕은 레시피 조각을 봉인했던 대장간이었다. 군단이 마지막 불씨를 탈취하려 했다.","대장간의 봉인을 지켰다. 군단의 운반선이 늪지로 향했다."],["밀수 항로","안개 속 수송선에 왕국의 인장이 찍혀 있었다. 쌀을 되찾고 군단의 보급로를 차단하라.","수송선을 확보했다. 선실의 지도에는 사막의 비밀 교역로가 표시돼 있었다."],["향신료의 거래","사막 상단은 위조된 레시피 조각을 거래하고 있었다. 군단의 계약을 파기하기 위해 교역로를 되찾아야 했다.","위조 계약의 원본을 발견했다. 서명자는 설원으로 도주했다."],["얼어붙은 증거","설원에 남은 마지막 증인은 군단의 창설 기록을 보관하고 있었다. 얼음길을 확보하고 추격을 끝내라.","증언을 확보했다. 군단은 왕궁 내부의 계약을 이용해 식량을 통제하려 했다."],["최후의 계약","왕궁의 마지막 식재료가 탈취됐다. 열 지역의 레시피 조각을 모아 위조 계약을 무효화하고 수송로를 되찾아라.","위조 계약이 파기됐다. 수송로는 왕국의 사람들에게 돌아갔다. 그러나 검은 밀랍의 최초 소유자는 밝혀지지 않았다."]];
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
  const food=M[tales[w-1][0]][0],tip=stageAdvice[w]||'적의 이동 경로에 맞춰 요리몬을 배치하라.';
  return scene+' · '+(l===10?food+' 회수를 위한 마지막 방어전. ':food+' 수송로를 방어하라. ')+tip;
 }
 function missionHint(s){return mission(s.stageNo,s.levelNo);}
 // Story presentation only: no saves, rewards, timers, RNG, or combat state changes.
 const opening=[["프롤로그 · 만상의 세계수","세계수의 가지마다 서로 다른 세계가 존재했다. 신과 인간, 정령과 신수는 각자의 법칙 아래 살아갔다. 세계를 잇는 문은 오래전 봉인되었다.","story-worldtree.svg"],["대균열","봉인이 무너지자 다른 시대와 세계의 권능이 식재료에 깃들었다. 요리사는 그 힘을 결합하여 요리몬을 깨울 수 있었다.","field-edge.webp"],["여덟 수호 계약","아테나는 왕국의 수호자들을 소집했다. 데메테르와 헤르메스는 식량과 교역을, 토르와 스카디는 항로와 설원을, 헤파이스토스와 아누비스는 봉인과 심판을 맡았다. 로키는 계약의 허점을 조사했다.","hall.webp"],["경계의 계승자","수호 계약은 영원한 명령이 아니었다. 경계를 넘은 영웅은 원래의 힘을 온전히 쓸 수 없었고, 요리사는 서로 다른 권능을 연결할 수 있었다. 새로운 동료와 맺는 계약은 언제나 열려 있었다.","field-edge.webp"],["검은 밀랍","수확제 사흘 전, 토마토 수송대가 습격당했다. 가짜 왕국 인장과 검은 밀랍이 발견됐다. 태초의 레시피를 노리는 자가 내부에 있었다.","field-orchard.webp"],["첫 번째 원정","수송로를 확보하라. 사라진 레시피는 각 세계의 권능을 결합하는 열쇠다. 이를 되찾는 것이 모든 원정의 시작이다.","field-orchard.webp"]], scenery=["field-orchard.webp","field-2.webp","field-3.webp","field-4.webp","field-5.webp","field-6.webp","field-7.webp","field-8.webp","field-9.webp","field-10.webp"], seenStory=new Set();
 // Cinematic camera motion only; no autoplay, game timers or sound changes.
 // Optional pre-rendered cinematic films. Load only the current scene.
 // Failure, reduced motion, and old browsers retain the existing story illustration.
 let activeStoryMovie=null;
 function stopStoryMovie(){activeStoryMovie?.dispose();}
 function playStoryMovie(root,fallback,index){
  stopStoryMovie();
  if(!root||!fallback||!Number.isInteger(index)||index<0||index>=6||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return false;
  const v=document.createElement('video');
  if(typeof v.play!=='function'||!v.canPlayType?.('video/mp4'))return false;
  const host=root.closest('#dialog,dialog'),overlay=root.closest('#overlay');
  const originalDisplay=fallback.style.display,decor=Array.from(root.querySelectorAll('.storyShade,[data-story-film-decor]'));
  const originalDecor=decor.map(e=>e.style.display);
  v.setAttribute('aria-label','시나리오 영상');
  v.playsInline=true;v.setAttribute('playsinline','');v.defaultMuted=true;v.muted=true;v.controls=true;v.preload='auto';v.autoplay=true;
  v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0b171a;border-radius:10px;opacity:0;pointer-events:none';
  let disposed=false,ready=false,observer=null,timer=null;
  const current={dispose(){
   if(disposed)return;disposed=true;
   if(timer!==null)clearTimeout(timer);
   observer?.disconnect();document.removeEventListener('visibilitychange',visibility);
   v.onloadeddata=v.oncanplay=v.onerror=null;
   try{v.pause();v.removeAttribute('src');v.load()}catch{}
   v.remove();fallback.style.display=originalDisplay;
   decor.forEach((e,i)=>e.style.display=originalDecor[i]);
   if(activeStoryMovie===current)activeStoryMovie=null;
  }};
  function visibility(){if(document.hidden)v.pause()}
  function show(){
   if(disposed||ready||!root.isConnected)return;
   ready=true;if(timer!==null){clearTimeout(timer);timer=null}
   fallback.style.display='none';decor.forEach(e=>e.style.display='none');
   v.style.cssText='display:block;width:100%;height:clamp(105px,43dvh,360px);object-fit:contain;background:#0b171a;border-radius:10px';
   if(!document.hidden)try{v.play()?.catch(()=>{})}catch{}
  }
  activeStoryMovie=current;
  v.onloadeddata=show;v.oncanplay=show;v.onerror=()=>current.dispose();
  root.append(v);
  if(typeof MutationObserver==='function'){
   observer=new MutationObserver(()=>{if(!root.isConnected||overlay?.hidden||(host?.tagName==='DIALOG'&&!host.open))current.dispose()});
   if(host)observer.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
   if(overlay)observer.observe(overlay,{attributes:true,attributeFilter:['hidden']});
  }
  document.addEventListener('visibilitychange',visibility);
  timer=setTimeout(()=>{if(!ready)current.dispose()},8000);
  v.src='story-prologue-'+String(index+1).padStart(2,'0')+'.mp4?v=1';
  if(!document.hidden)try{v.play()?.catch(()=>{})}catch{}
  return true;
 }
 const storyKey='nyamnyam.play.story.v2';
 function validStory(k){return typeof k==='string'&&/^(opening:1|region:(?:[2-9]|10)|complete:(?:[1-9]|10))$/.test(k)}
 function loadStory(){
  try{
   const raw=localStorage.getItem(storyKey),a=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(a))return;
   for(const k of a)if(validStory(k))seenStory.add(k);
   if(a.every(validStory))return raw;
  }catch{}
 }
 loadStory();
 function rememberStory(k){
  seenStory.add(k);
  const raw=loadStory();
  try{
   if(raw!==undefined&&localStorage.getItem(storyKey)===raw)localStorage.setItem(storyKey,JSON.stringify([...seenStory]));
  }catch{}
 }
 function storySlides(s,kind,done){
  const w=s.stageNo,l=s.levelNo,chapter=chapters[w-1];if(!chapter){done?.();return false;}
  const key=kind+':'+w;if(seenStory.has(key)){done?.();return false;}
  const frames=kind==='opening'?opening:kind==='complete'?[[chapter[0]+' · 해결',chapter[2],scenery[w-1]],[w===10?'새로운 모험':'다음 여정',w===10?'왕국의 수송로는 복원됐다. 그러나 세계수의 다른 가지에서 새로운 경계의 문이 열리고 있었다. 아직 이름조차 알지 못하는 영웅들의 기록이 도착하기 시작했다.':'다음 수송로로 이어지는 단서를 확보했다.',scenery[Math.min(9,w)]]]:[[name(w),chapter[1],scenery[w-1]],['이번 임무',mission(w,1),scenery[w-1]]];
  let i=0,finished=false;const owner=s;
  const finish=()=>{if(finished||player!==owner)return;stopStoryMovie();finished=true;rememberStory(key);done?.();};
  function draw(){if(finished||player!==owner)return;stopStoryMovie();const [title,caption,art]=frames[i];const next=()=>{if(i+1<frames.length){i++;draw()}else finish()};
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
  const scene=(reduced&&art==='story-worldtree.svg')?'hall.webp':art||'hall.webp';
  dialog(title,'<div class="storySlide"><div class="storyCinema" style="position:relative;isolation:isolate;overflow:hidden;border-radius:12px;background:#182d29"><img alt="" src="'+scene+'" style="display:block"><div class="storyShade" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#10241b99,transparent 45%,#10241b33)"></div><span data-story-film-decor aria-hidden="true" style="position:absolute;bottom:9px;left:12px;color:#fff1cf;font:600 12px system-ui;text-shadow:0 1px 4px #000">기록 '+(i+1)+' / '+frames.length+'</span></div><p>'+caption+'</p></div>',[[i+1===frames.length?'계속':'다음',next,'primary'],...(i>0?[['이전',()=>{i--;draw()}]]:[]),['건너뛰기',finish]]);
  const root=document.querySelector('#dialog .storyCinema'),img=root?.querySelector('img'),shade=root?.querySelector('.storyShade');
  if(kind==='opening'&&!reduced)playStoryMovie(root,img,i);
  if(!root||!img||!img.animate||reduced||scene==='story-worldtree.svg')return;
  img.animate([{transform:'scale(1.035)',opacity:.65},{transform:'scale(1.13) translateX('+(i%2?'-1.5':'1.5')+'%)',opacity:1}],{duration:6500,easing:'ease-out',fill:'both'});
  shade?.animate([{opacity:.9},{opacity:.25},{opacity:.65}],{duration:6500,fill:'both'});
 }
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
 const notice=()=>sessionOnly&&ledger.pending?'단계와 칭호 임시 보관 · 단계 선택에서 저장을 다시 시도합니다.':sessionOnly?'기기 기록을 안전하게 저장하지 못했어요. 이번 변경은 이 창에서만 유지됩니다. 단계 선택을 열면 다시 시도합니다.'
  :pending?'진행과 칭호를 저장하고 있어요. 잠시 창을 닫지 마세요.'
  :(!locks?.request?'동시 저장 충돌을 피하려면 한 창에서만 플레이하세요. ':'')+'단계와 칭호는 이 기기에 저장됩니다. 영웅과 장보기 기록은 각 메뉴에서 확인하세요. 진행 중인 한 판은 새로고침하면 종료됩니다.';
 const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
 const ledger=locks?.request&&typeof recoverableLedger==='function'?recoverableLedger(storage,key,decodeProgress):storage;
 function snapshot(){return decodeProgress(ledger.getItem(key))}
 function decodeProgress(raw){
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
  // Older clients without a lock must leave an interrupted save untouched.
  if(!locks?.request&&typeof recoverableLedger==='function'&&['.pending.v1','.closing.v1'].some(suffix=>storage.getItem(key+suffix)!==null))
   throw Error('Recovery requires exclusive access');
  const before=snapshot();
  absorb(before);
  const raw=JSON.stringify({cleared,worn});
  if(ledger.getItem(key)!==before.raw)throw Error('concurrent change');
  if(ledger.pending||before.cleared!==cleared||before.worn!==worn){
   // A storage adapter may throw after persisting. Verify the actual record.
   try{ledger.setItem(key,raw)}catch{}
  }
  const after=snapshot();
  if(ledger.pending||after.cleared<cleared||after.worn!==worn)throw Error('write conflict');
  absorb(after);titleIntent=null;dirty=false;sessionOnly=false;
 }
 // Retry the merged progression only. Never replay a result or grant rewards.
 let lastSave=Promise.resolve(true);
 const needsRetry=()=>dirty&&!pending;
 const whenSaved=()=>lastSave;
 const retrySave=()=>needsRetry()?save():lastSave;
 function save(){
  dirty=true;
  if(pending)return lastSave;
  pending=1;
  lastSave=flushProgress();
  return lastSave;
 }
 async function flushProgress(){
  let timer=null;
  const stopTimer=()=>{if(timer!==null){globalThis.clearTimeout(timer);timer=null}};
  try{
   if(locks?.request){
    syncNotice();
    const Controller=globalThis.AbortController;
    const controller=Controller?new Controller():null;
    if(controller)timer=globalThis.setTimeout(()=>controller.abort(),5000);
    await locks.request(key,controller?{mode:'exclusive',signal:controller.signal}:{mode:'exclusive'},()=>{
     stopTimer();commit();
    });
   }else commit();
  }catch{
   sessionOnly=dirty;
   return !dirty;
  }finally{
   stopTimer();pending=0;syncNotice();
  }
  // A new stage or title may have arrived after the lock callback ran.
  return dirty?save():true;
 }
 ledger.onClose?.(()=>dirty&&pending?JSON.stringify({cleared,worn}):null);
 read();selection=frontier();if(ledger.pending)save();
 function stage(n){
  if(!Number.isInteger(n)||n<1||n>frontier())return false;
  selection=n;return true;
 }
 function paint(){
  const w=world(selection),[food]=tales[w-1];
  el('worldOpen').innerHTML=piece(food)+' 스테이지 '+label(selection);
  el('guestSessionNote').textContent=notice();
  el('worldTitle').textContent=worn?'〈'+tales[worn-1][1]+'〉':'';
  el('worldTitle').hidden=!worn;
 }
 const realmMeta=[["풍요의 왕국","검은 밀랍","데메테르 · 로키","속사 · 광역"],["덩굴의 기록관","조작된 장부","로키 · 아난시","광역 · 연쇄"],["태초의 뿌리","마른 샘","아난시","방어 무시"],["황금 왕국의 변경","식은 오븐","마이다스","감속 · 속사"],["폭풍의 항로","항구 봉쇄","토르 · 헤르메스","광역 · 감속"],["신들의 대장간","봉인의 대장간","헤파이스토스","방어 무시"],["금단의 봉인지","밀수 항로","판도라","보스 집중"],["망자의 교역로","향신료의 거래","아누비스","감속 · 방어 무시"],["영원한 겨울","얼어붙은 증거","스카디 · 크로노스","방어 무시"],["신들의 왕좌","최후의 계약","아테나","복합 편성"]];
 function renderRealmMap(w){
  const map=el('realmMap');if(!map)return;
  map.replaceChildren();
  const node=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
  for(let i=1;i<=tales.length;i++){
   const data=realmMeta[i-1],locked=i>world(frontier()),b=node('button');
   b.type='button';b.className='realmCard';b.dataset.locked=String(locked);b.setAttribute('aria-pressed',String(i===w));
   const picture=node('img');picture.src=scenery[i-1];picture.alt='';picture.loading='lazy';
   const label=node('span',String(i).padStart(2,'0')+' · '+data[0]),state=node('small',owned(i)?'완료':locked?'미개방':'탐험 가능');
   b.append(picture,label,state);b.onclick=()=>browse(i);map.append(b);
  }
  const selected=map.children[w-1];if(selected)map.scrollLeft=Math.max(0,selected.offsetLeft-map.offsetLeft-(map.clientWidth-selected.offsetWidth)/2);
  const panel=el('realmDetail'),data=realmMeta[w-1];panel.replaceChildren();
  const image=node('img');image.src=scenery[w-1];image.alt='';
  const info=node('section');info.append(node('small','제1부 · 대균열의 서막'),node('h3',data[0]),node('p','지역: '+name(w)+' · '+data[1]),node('p','관련 영웅: '+data[2]),node('p','권장 전략: '+data[3]),node('small',w>world(frontier())?'앞선 지역을 완료하면 개방됩니다.':Math.max(0,Math.min(10,cleared-(w-1)*10))+' / 10 스테이지 완료'));
  panel.append(image,info);
 }
 function browse(w){
  const [food,title,intro,ending]=tales[w-1];
  el('worldPick').value=String(w);renderRealmMap(w);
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
 function replayOpening(){
  const source=el('worldSheet');let index=0;
  const d=document.createElement('dialog');d.setAttribute('aria-label','프롤로그 다시 보기');
  d.style.cssText='width:min(760px,94vw);max-height:94dvh;overflow:auto;box-sizing:border-box;background:#182e2b;color:#fff1cf;border:2px solid #c3a66e;border-radius:14px;padding:12px;text-align:center';
  const head=document.createElement('h2'),frame=document.createElement('div'),caption=document.createElement('p'),nav=document.createElement('div');
  frame.className='storySlide';caption.style.cssText='font:clamp(15px,3.5dvh,20px)/1.5 system-ui,sans-serif;word-break:keep-all';
  nav.style.cssText='display:flex;justify-content:center;gap:8px;flex-wrap:wrap';
  const controls=['이전','다음','닫기'].map(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:44px;min-width:80px;padding:6px 16px;border-radius:9px;border:1px solid #c3a66e;background:#fff1cf;color:#243c35;font:16px system-ui';nav.append(b);return b});
  const [prev,next,exit]=controls;
  function draw(){
   stopStoryMovie();const [title,copy,art]=opening[index];head.textContent=title+' · '+(index+1)+'/'+opening.length;caption.textContent=copy;
   const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
   const img=document.createElement('img');img.alt='';img.src=(reduced&&art==='story-worldtree.svg')?'hall.webp':art||'hall.webp';frame.replaceChildren(img);
   if(!reduced)playStoryMovie(frame,img,index);
   if(!reduced&&art!=='story-worldtree.svg'&&img.animate)img.animate([{opacity:.5},{opacity:1}],{duration:400,fill:'both'});
   prev.disabled=index===0;next.textContent=index===opening.length-1?'완료':'다음';
  }
  prev.onclick=()=>{if(index>0){index--;draw()}};
  next.onclick=()=>{if(index+1<opening.length){index++;draw()}else d.close()};
  exit.onclick=()=>d.close();
  d.addEventListener('close',()=>{stopStoryMovie();d.remove();if(source.isConnected&&!source.open)source.showModal()},{once:true});
  d.append(head,frame,caption,nav);document.body.append(d);source.close();d.showModal();draw();
 }
 function bind(){
  el('worldOpen').onclick=open;
  const map=document.createElement('nav');map.id='realmMap';map.setAttribute('aria-label','세계수 원정 지역');const detail=document.createElement('div');detail.id='realmDetail';el('worldStory').before(map,detail);
  const replayButton=document.createElement('button');replayButton.type='button';replayButton.id='worldStoryReplay';replayButton.textContent='프롤로그 다시 보기';replayButton.style.minHeight='44px';replayButton.onclick=replayOpening;el('worldStory').after(replayButton);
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
 function result(s,body,retryLead=''){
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
  let story=won?(level(n)===10?chapters[w-1][2]:level(n)+' / 10 방어 성공 · '+M[food][0]+' 회수까지 '+(10-level(n))+'단계'):'수송로를 확보하지 못했다. '+M[food][0]+' 회수 작전을 다시 준비하라.';
  if(first&&level(n)===10)story+='<br>칭호 〈'+title+'〉 획득 · '+(worn===w?'장착 완료':'로비에서 단계를 선택해 장착');
  if(first&&next)story+='<br>'+label(next)+' 해금';
  if(won&&!first)story+='<br>이미 완료한 단계입니다. 최초 보상은 한 번만 지급됩니다.';
  const actions=[];
  if(next)actions.push(['다음 스테이지 '+world(next)+'-'+level(next),()=>{stage(next);close();reset();introSlides(player)},'primary']);
  actions.push(['다시 하기',()=>replay(s),next?'':'primary'],['로비',selectMode]);
  const showResult=()=>{
   const nextWorld=next?world(next):w;
   const art=won?'<div class="journeyClearArt"><img src="'+scenery[w-1]+'" alt=""><strong>'+name(w)+' '+level(n)+'단계 방어 성공</strong><small>'+(next?'다음 · '+name(nextWorld)+' '+level(next)+'단계 · '+(missionScenes[nextWorld]?.[level(next)-1]||'새 원정'):'모든 지역 방어 완료')+'</small></div>':'';
   dialog(resultTitle()+' · '+label(n),retryLead+art+'<p class="journeyResult">'+piece(food)+' '+story+'<small id=journeySync style="display:block">'+(sessionOnly||pending||!locks?.request?notice():'')+'</small></p>'+body,actions);
  };
  if(first&&level(n)===10)storySlides(s,'complete',showResult);else showResult();
 }
 return {clearedCount:()=>cleared,needsRetry,retrySave,whenSaved,world:()=>world(selection),level:()=>level(selection),bind,paint,result,replay,missionHint,introSlides};
})();
function chosenWorld(){return worldJourney.world()}
function chosenLevel(){return worldJourney.level()}
