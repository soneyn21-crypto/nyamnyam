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
 const span=30,total=tales.length*span,modes=['보통','어려움','지옥'];
 const sceneIndex=l=>Math.floor((l-1)/3);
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
  const c=chapters[w-1],scene=missionScenes[w]?.[sceneIndex(l)];if(!c||!scene)return '';
  if(l===1)return c[0]+' · '+c[1];
  const food=M[tales[w-1][0]][0],tip=stageAdvice[w]||'적의 이동 경로에 맞춰 요리몬을 배치하라.';
  return scene+' · '+(l===span?food+' 회수를 위한 마지막 방어전. ':food+' 수송로를 방어하라. ')+tip;
 }
 function missionHint(s){return mission(s.stageNo,s.levelNo);}
 // Story presentation only: no saves, rewards, timers, RNG, or combat state changes.
 const opening=[["프롤로그 · 만상의 세계수", "세계수엔 천 개의 부엌이 있었다", "story-worldtree.svg"], ["대균열", "엄마, 한 그릇 더!", "field-edge.webp"], ["여덟 수호 계약", "땡, 땡. 국자가 두 번 울렸다", "hall.webp"], ["경계의 계승자", "탐은 끝내 자신마저 삼켰다", "field-edge.webp"], ["검은 밀랍", "엄마가 수프를 잊은 밤", "field-orchard.webp"], ["첫 번째 원정", "나는 그 맛을 되찾으러 간다", "field-orchard.webp"]], scenery=["map2-1.webp","map2-2.webp","map2-3.webp","map2-4.webp","map2-5.webp","map2-6.webp","map2-7.webp","map2-8.webp","map2-9.webp","map2-10.webp"], seenStory=new Set();
 function showStory(frames,openingMovie,done,anchor){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  showCinema({frames,done,anchor,delay:()=>3900,draw(art,i){
   const scene=frames[i][2];
   const img=document.createElement('img');img.alt='';
   img.src=(reduced&&scene==='story-worldtree.svg')?'hall.webp':scene||'hall.webp';
   art.append(img);
   if(!reduced)img.animate?.([{opacity:.55},{opacity:1}],{duration:400});
   if(openingMovie&&i===3){
    img.src='art/ui/spawn-gate-open.webp';img.className='nyVoid';
    const shadow=new Image();shadow.src='art/boss-378.webp';shadow.alt='';shadow.className='nyShadow';art.append(shadow)
    if(!reduced)shadow.animate([{scale:'.76',opacity:.15},{scale:'1',opacity:1}],{duration:3700,fill:'both'})
    return
   }
   if(!openingMovie||reduced)return;
   const v=document.createElement('video');
   if(!v.canPlayType?.('video/mp4'))return;
   v.playsInline=true;v.defaultMuted=v.muted=true;v.hidden=true;
   v.onplaying=()=>{v.hidden=false;img.hidden=true};
   function dispose(){
    if(!v.isConnected)return;
    document.removeEventListener('visibilitychange',visibility);
    v.onplaying=v.onerror=null;v.pause();v.removeAttribute('src');v.load();v.remove();img.hidden=false;
   }
   function visibility(){if(document.hidden)v.pause();else if(!v.ended)v.play().catch(()=>{if(!document.hidden)dispose()})}
   v.onerror=dispose;
   document.addEventListener('visibilitychange',visibility);
   art.append(v);v.src='story-prologue-'+String(i+1).padStart(2,'0')+'.mp4?v=1';
   visibility();return dispose;
  }});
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
  const w=s.stageNo,chapter=chapters[w-1];if(!chapter){done?.();return false;}
  const key=kind+':'+w;if(seenStory.has(key)){done?.();return false;}
  const frames=kind==='opening'?opening:kind==='complete'?[[chapter[0]+' · 해결',chapter[2],scenery[w-1]],[w===10?'새로운 모험':'다음 여정',w===10?'왕국의 수송로는 복원됐다. 그러나 세계수의 다른 가지에서 새로운 경계의 문이 열리고 있었다. 아직 이름조차 알지 못하는 영웅들의 기록이 도착하기 시작했다.':'다음 수송로로 이어지는 단서를 확보했다.',scenery[Math.min(9,w)]]]:[[name(w),chapter[1],scenery[w-1]],['이번 임무',mission(w,1),scenery[w-1]]];
  const finish=()=>{if(player!==s)return;rememberStory(key);done?.()};
  // Keep battle pause, save and result handling owned by the game dialog.
  dialog(frames[0][0],'<div class="storyAnchor"></div>',[['건너뛰기',finish,'filmSkip']]);
  const anchor=document.querySelector('#dialog .storyAnchor');
  if(kind==='complete'){const r=window.chronicle?.record(s);if(r)frames.splice(0,frames.length,[chapter[0],r[3],scenery[w-1]],[chapter[0],w===10?'멀리서 국자가 세 번 울렸다':'기록을 찾았다 · '+r[4],scenery[w-1]])}
  if(anchor)showStory(frames,kind==='opening',finish,anchor);
  return true;
 }
 function introSlides(s){if(s.floor||tutorialActive)return;
  const enter=()=>window.chronicle?.enter(s);
  if(s.levelNo===1&&window.chronicle?.world(s)===1&&!seenStory.has('opening:1')){
   storySlides(s,'opening',()=>{close();enter()})
  }else enter();
 }


 const el=id=>document.getElementById(id);
 let cleared=0,worn=0,sessionOnly=false,selection=1,difficulty=0,floor=0,best=0,legacy=0;
 const tracks=Array.from({length:3},()=>Array(10).fill(0));
 const name=w=>STAGE_NAMES[w];
 const world=n=>Math.floor((n-1)/span)+1,level=n=>(n-1)%span+1;
 const label=n=>world(n)+'-'+level(n)+' '+name(world(n));
 const owned=w=>w>=1&&w<=10&&(legacy>=w||tracks[0][w-1]===span);
 const available=w=>w===1||owned(w-1);
 const unlocked=(w,d)=>available(w)&&(!d||tracks[0][w-1]===span);
 const canPlay=(n,d)=>Number.isInteger(n)&&n>=1&&n<=total&&!!tracks[d]&&unlocked(world(n),d)&&level(n)<=tracks[d][world(n)-1]+1;
 const frontier=()=>{
  let w=1;while(w<10&&available(w+1))w++;
  return Math.min(total,(w-1)*span+tracks[0][w-1]+1);
 };
 const run=()=>({difficulty,floor});
 const starKey=(w,l,d,f)=>f?'tower:'+f:(d?'d'+d+':':'')+w+'-'+l;
 const encode=()=>JSON.stringify({v:2,tracks,legacy,worn,best});
 // Cooperating tabs serialize read/merge/write on the existing solo key.
 // Older browsers have no atomic localStorage CAS. Recheck before/after writing
 // there and warn users to play in one tab. Never replace unrecognized data.
 const locks=globalThis.navigator?.locks;
 let dirty=false,titleIntent=null,pending=0;
 const notice=()=>sessionOnly&&ledger.pending?'단계와 칭호 임시 보관 · 단계 선택에서 저장을 다시 시도합니다.':sessionOnly?'기기 기록을 안전하게 저장하지 못했어요. 이번 변경은 이 창에서만 유지됩니다. 단계 선택을 열면 다시 시도합니다.'
  :pending?'진행과 칭호를 저장하고 있어요. 잠시 창을 닫지 마세요.'
  :(!locks?.request?'동시 저장 충돌을 피하려면 한 창에서만 플레이하세요. ':'')+'단계와 칭호는 이 기기에 저장됩니다. 영웅과 뽑기 기록은 각 메뉴에서 확인하세요. 진행 중인 한 판은 새로고침하면 종료됩니다.';
 const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
 const ledger=locks?.request&&typeof recoverableLedger==='function'?recoverableLedger(storage,key,decodeProgress):storage;
 function snapshot(){return decodeProgress(ledger.getItem(key))}
 function decodeProgress(raw){
  const d=raw==null?{cleared:0,worn:0}:JSON.parse(raw);
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  if(d&&Object.keys(d).length===2&&valid(d.cleared,100)&&valid(d.worn,Math.floor(d.cleared/10))){
   // Each old chapter contributes only its actual prefix. Keep earned titles separately.
   const rows=tracks.map((row,k)=>row.map((_,i)=>k?0:Math.min(10,Math.max(0,d.cleared-i*10))));
   return {raw,tracks:rows,worn:d.worn,legacy:Math.floor(d.cleared/10),best:0};
  }
  if(d?.v!==2||Object.keys(d).length!==5||!valid(d.legacy,10)||!valid(d.worn,10)||
     !valid(d.best,Number.MAX_SAFE_INTEGER)||!Array.isArray(d.tracks)||d.tracks.length!==3||
     !d.tracks.every(row=>Array.isArray(row)&&row.length===10&&row.every(n=>valid(n,span)))||
     d.worn>d.legacy&&d.tracks[0][d.worn-1]!==span||
     d.best&&d.tracks[0].some(n=>n!==span)||
     d.tracks[0].some((n,i)=>i<d.legacy&&n<10||n<span&&(d.tracks[1][i]||d.tracks[2][i])||n&&i>d.legacy&&d.tracks[0][i-1]!==span))
   throw Error('unknown solo save');
  return {...d,raw};
 }
 function absorb(d){
  tracks.forEach((row,k)=>row.forEach((n,i)=>row[i]=Math.max(n,d.tracks[k][i])));
  cleared=tracks[0].reduce((a,b)=>a+b,0);
  best=Math.max(best,d.best);legacy=Math.max(legacy,d.legacy);
  if(titleIntent===null)worn=d.worn;
  else if(titleIntent.auto&&(d.legacy||d.tracks[0][0]===span)){worn=d.worn;titleIntent=null}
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
  globalThis.stdTitles?.sync();
 }
 function commit(){
  if(!dirty)return;
  // Older clients without a lock must leave an interrupted save untouched.
  if(!locks?.request&&typeof recoverableLedger==='function'&&['.pending.v1','.closing.v1'].some(suffix=>storage.getItem(key+suffix)!==null))
   throw Error('Recovery requires exclusive access');
  const before=snapshot();
  absorb(before);
  const raw=encode();
  if(ledger.getItem(key)!==before.raw)throw Error('concurrent change');
  if(ledger.pending||before.raw!==raw){
   // A storage adapter may throw after persisting. Verify the actual record.
   try{ledger.setItem(key,raw)}catch{}
  }
  const after=snapshot();
  if(ledger.pending||after.raw!==raw)throw Error('write conflict');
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
 ledger.onClose?.(()=>dirty&&pending?encode():null);
 read();selection=frontier();if(ledger.pending)save();
 function stage(n,d=0,f=0){
  if(f?cleared!==total||f>best+1:!canPlay(n,d))return false;
  selection=n;difficulty=d;floor=f;return true;
 }
 function tower(f){return stage(total-span+(f-1)%span+1,0,f)}
 function paint(){
  const w=world(selection),[food]=tales[w-1];
  el('worldOpen').innerHTML=piece(food)+(floor?' 무한 탑 '+floor+'층':' '+modes[difficulty]+' '+label(selection));
  el('guestSessionNote').textContent=notice();
  el('worldTitle').textContent=worn?'〈'+tales[worn-1][1]+'〉':'';
  el('worldTitle').hidden=!worn;
  globalThis.stdTitles?.sync();
 }
 const realmMeta=[["풍요의 왕국","검은 밀랍","데메테르 · 로키","속사 · 광역"],["덩굴의 기록관","조작된 장부","로키 · 아난시","광역 · 연쇄"],["태초의 뿌리","마른 샘","아난시","방어 무시"],["황금 왕국의 변경","식은 오븐","마이다스","감속 · 속사"],["폭풍의 항로","항구 봉쇄","토르 · 헤르메스","광역 · 감속"],["신들의 대장간","봉인의 대장간","헤파이스토스","방어 무시"],["금단의 봉인지","밀수 항로","판도라","보스 집중"],["망자의 교역로","향신료의 거래","아누비스","감속 · 방어 무시"],["영원한 겨울","얼어붙은 증거","스카디 · 크로노스","방어 무시"],["신들의 왕좌","최후의 계약","아테나","복합 편성"]];
 function renderRealmMap(w){
  const map=el('realmMap');if(!map)return;
  map.replaceChildren();
  const node=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
  for(let i=1;i<=tales.length;i++){
   const data=realmMeta[i-1],locked=!available(i),b=node('button');
   b.type='button';b.className='realmCard';b.dataset.locked=String(locked);b.setAttribute('aria-pressed',String(i===w));
   const picture=node('img');picture.src=scenery[i-1];picture.alt='';picture.loading='lazy';
   const label=node('span',String(i).padStart(2,'0')+' · '+data[0]),state=node('small',tracks[0][i-1]===span?'클리어':locked?'잠김':'도전 가능');
   b.append(picture,label,state);b.setAttribute('aria-label',data[0]+' · '+state.textContent);b.onclick=()=>browse(i);map.append(b);
  }
  const selected=map.children[w-1];if(selected)map.scrollLeft=Math.max(0,selected.offsetLeft-map.offsetLeft-(map.clientWidth-selected.offsetWidth)/2);
  const panel=el('realmDetail'),data=realmMeta[w-1];panel.replaceChildren();panel.dataset.realm=w;
  const image=node('img');image.src=scenery[w-1];image.alt='';
  const info=node('section');info.append(node('small','제1부 · 대균열의 서막'),node('h3',data[0]),node('p','지역: '+name(w)+' · '+data[1]),node('p','관련 영웅: '+data[2]),node('p','권장 전략: '+data[3]),node('small',!available(w)?'앞 지역을 클리어하면 열려요.':tracks[0][w-1]+' / 30 스테이지 완료'));
  panel.append(image,info);
 }
 function browse(w,d=0){
  const bar=el('worldModes');bar.replaceChildren();
  function button(text,disabled,active,action,hint){
   const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.title=hint;
   b.setAttribute('aria-pressed',String(active));b.onclick=action;bar.append(b);
  }
  const hint=k=>k?'체력·물량 ×'+stageStrength({stageNo:w,difficulty:k})+' · 보상 ×'+[1,1.5,2.2][k]:'기본 난이도';
  modes.forEach((m,k)=>button(m+['',' ×1.5',' ×2.2'][k],k>0&&!unlocked(w,k),d===k,()=>browse(w,k),k&&!unlocked(w,k)?'지역 보통 30단계 완료 후 해금':hint(k)));
  button('무한 탑 · 최고 '+best+'층',cleared!==total,!!floor,()=>{tower(best+1);paint();el('worldSheet').close()},cleared===total?'다음 도전 '+(best+1)+'층':'보통 300단계 완료 후 해금');
  const done=tracks[d][w-1];
  const [food,title,intro,ending]=tales[w-1];
  el('worldPick').value=String(w);renderRealmMap(w);
  el('worldStory').textContent=owned(w)?chapters[w-1][2]:mission(w,1);
  el('worldPrize').textContent=d?modes[d]+' '+done+' / 30 · '+hint(d):(owned(w)?'보상 획득 완료 · ':'지역 클리어 보상 · ')+M[food][0]+' · 칭호 〈'+title+'〉';
  const grid=el('worldLevels');grid.replaceChildren();
  for(let l=1;l<=span;l++){
   const n=(w-1)*span+l,b=document.createElement('button');
   b.disabled=!canPlay(n,d);
   // UI 청크 B: 지도형 스테이지 토큰(번호 + 별 + 상태). 별은 stars.js 최고 기록(읽기 전용).
   const stars=Math.max(0,Math.min(3,globalThis.stdStars?.get?.(starKey(w,l,d))||0));
   b.className='stageNode';b.dataset.state=l<=done?'clear':b.disabled?'locked':'open';
   if(l%10===0)b.dataset.boss='1';
   const num=document.createElement('span');num.className='stageNum';num.textContent=w+'-'+l;b.append(num);
   const row=document.createElement('span');row.className='stageStars';row.setAttribute('aria-hidden','true');
   for(let i=0;i<3;i++){const st=document.createElement('i');if(i<stars)st.className='on';row.append(st)}
   b.append(row);
   b.setAttribute('aria-pressed',String(!floor&&selection===n&&difficulty===d));
   const mark=document.createElement('small');
   mark.textContent=l%10===0?(l===30?'지역 보스':'중간 보스'):l%5===0?'물량전':l<=done?'클리어':b.disabled?'잠김':'도전';
   b.append(mark);
   b.setAttribute('aria-label','스테이지 '+w+'-'+l+(b.disabled?' 잠김':'')+' · '+mark.textContent+(l<=done?' · 별 '+stars+'개':''));
   b.onclick=()=>{if(stage(n,d)){paint();el('worldSheet').close()}};
   grid.append(b);
  }
 }
 function open(){
  read();if(dirty)save();paint();syncNotice();
  const pick=el('worldPick'),titles=el('worldWear');
  pick.replaceChildren();titles.replaceChildren(new Option('칭호 없음','0'));
  for(let w=1;w<=tales.length;w++){
   pick.add(new Option(w+' · '+name(w)+(!available(w)?' (잠김)':''),String(w)));
   if(owned(w))titles.add(new Option(tales[w-1][1],String(w)));
  }
  titles.value=String(worn);titles.disabled=!owned(1);globalThis.stdTitles?.sync();
  el('worldCount').innerHTML='<span class="worldChip worldChipStar">클리어 <b>'+cleared+'</b> / '+total+'</span><span class="worldChip worldChipFood">되찾은 재료 <b>'+tales.filter((_,i)=>owned(i+1)).length+'</b> / 10</span>';
  browse(world(selection),difficulty);el('worldSheet').showModal();el('worldSheet').scrollTop=0;const selected=el('realmMap').querySelector('[aria-pressed=true]');if(selected)el('realmMap').scrollLeft=selected.offsetLeft-(el('realmMap').clientWidth-selected.offsetWidth)/2;
 }
 function replayOpening(){
  showStory(opening,true);
 }
 function bind(){
  el('worldOpen').onclick=open;
  const map=document.createElement('nav');map.id='realmMap';map.setAttribute('aria-label','세계수 원정 지역');const detail=document.createElement('div');detail.id='realmDetail';el('worldStory').before(map,detail);
  const replayButton=document.createElement('button');replayButton.type='button';replayButton.id='worldStoryReplay';replayButton.textContent='프롤로그 다시 보기';replayButton.style.minHeight='44px';replayButton.onclick=replayOpening;const journal=document.createElement('div');journal.id='realmJournal';el('worldStory').before(journal);journal.append(el('worldStory'),replayButton);
  el('worldPick').onchange=e=>browse(Number(e.target.value));
  // UI 청크 B: 표준 용어(월드 맵·지역·칭호)
  el('worldHeading').textContent='월드 맵';
  el('worldSheet').querySelector('.sheetHead form button')?.classList.add('ui-close');
  const relabel=(sel,text)=>{const lab=el(sel)?.closest('label');const t=lab&&[...lab.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t)t.textContent=text};
  relabel('worldPick','지역 ');relabel('worldWear','칭호 ');
  el('worldWear').onchange=e=>{
   if(globalThis.stdTitles)return stdTitles.equip(e.target.value);
   const w=Number(e.target.value);read();
   if(w!==0&&!owned(w))return;
   worn=w;titleIntent={auto:false};save();paint();syncNotice();
  };
  paint();
 }
 const numberFor=s=>(s.stageNo-1)*span+s.levelNo;
 function replay(s){
  if(mode==='solo')stage(numberFor(s),s.difficulty||0,s.floor||0);
  close();reset();
 }
 function result(s,body,retryLead=''){
  const n=numberFor(s),won=s.status==='won',d=s.difficulty||0,f=s.floor||0;
  read();
  if(f){
   if(won&&cleared===total&&f===best+1){best=f;save()}
   tower(best+1);
   const actions=[];
   if(won)actions.push(['다음 층',()=>{tower(best+1);close();reset()},'primary']);
   actions.push(['다시 하기',()=>replay(s)],['로비',selectMode]);
   dialog(resultTitle()+' · 무한 탑 '+f+'층',retryLead+'<p>최고 '+best+'층</p><small id=journeySync>'+notice()+'</small>'+body,actions);
   return;
  }
  const w=world(n),l=level(n),[food,title]=tales[w-1];
  const first=won&&canPlay(n,d)&&l===tracks[d][w-1]+1;
  const award=first&&!d&&l===span&&!owned(w);
  if(first){
   tracks[d][w-1]=l;
   if(!d)cleared++;
   if(award&&w===1&&!worn&&!globalThis.stdTitles?.hasChoice()){worn=w;titleIntent={auto:true}}
   save();
  }else if(won&&dirty)save();
  const next=won&&(!d||l<span)&&canPlay(n+1,d)?n+1:0;
  const opened=first&&next&&(l<span||w>legacy);
  stage(next||n,d);
  let story=won?(l===span?chapters[w-1][2]:l+' / 30 방어 성공 · 남은 단계 '+(span-l)):'수송로를 확보하지 못했다. '+M[food][0]+' 회수 작전을 다시 준비하라.';
  if(award)story+='<br>칭호 〈'+title+'〉 획득 · '+((globalThis.stdTitles?stdTitles.current()?.id===String(w):worn===w)?'장착 완료':'로비에서 단계를 선택해 장착');
  if(first&&!d&&l===span)story+='<br>어려움 · 지옥 해금'+(cleared===total?' · 무한 탑 해금':'');
  if(opened)story+='<br>'+label(next)+' 해금';
  if(won&&!first)story+='<br>이미 완료한 단계입니다. 최초 보상은 한 번만 지급됩니다.';
  const actions=[];
  if(next)actions.push(['다음 스테이지 '+world(next)+'-'+level(next),()=>{stage(next,d);close();reset();introSlides(player)},'primary']);
  actions.push(['다시 하기',()=>replay(s),next?'':'primary'],['로비',selectMode]);
  const showResult=()=>{
   const nextWorld=next?world(next):w;
   const art=won?'<div class="journeyClearArt"><img src="'+scenery[w-1]+'" alt=""><strong>'+name(w)+' '+l+'단계 방어 성공</strong><small>'+(next?'다음 · '+name(nextWorld)+' '+level(next)+'단계 · '+missionScenes[nextWorld][sceneIndex(level(next))]:'지역 방어 완료')+'</small></div>':'';
   dialog(resultTitle()+' · '+modes[d]+' '+label(n),retryLead+art+'<p class="journeyResult">'+piece(food)+' '+story+'<small id=journeySync style="display:block">'+(sessionOnly||pending||!locks?.request?notice():'')+'</small></p>'+body,actions);
  };
  if(award)storySlides(s,'complete',showResult);else showResult();
 }
 // 로비 스테이지 배너(lobby.js)용 읽기 전용 정보: 저장·진행에는 손대지 않는다.
 const lobbyInfo=()=>{const w=world(selection),l=level(selection);return {star:starKey(w,l,difficulty,floor),caption:floor?'무한 탑 '+floor+'층':modes[difficulty]+' '+w+'-'+l,n:selection,world:w,level:l,name:name(w),realm:realmMeta[w-1]?.[0]||name(w),scene:scenery[w-1],mission:missionScenes[w]?.[sceneIndex(l)]||'',cleared,total}};
 const titles=()=>tales.map((t,i)=>({id:i+1,name:t[1],owned:owned(i+1)}));
 return {titles,legacyTitle:()=>worn,run,starKey,lobbyInfo,marketCount:()=>frontier()-1,clearedCount:()=>cleared,needsRetry,retrySave,whenSaved,world:()=>world(selection),level:()=>level(selection),bind,paint,result,replay,missionHint,introSlides};
})();
function chosenWorld(){return worldJourney.world()}
function chosenLevel(){return worldJourney.level()}
