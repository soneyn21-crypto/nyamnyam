// Keep the existing deploy button (including resume, coach and install handlers).
(()=>{
 const by=id=>document.getElementById(id);
 const poker=by('deploy'),cards=document.createElement('div');
 cards.id='modeCards';
 poker.before(cards);
 const fruit=document.createElement('button');
 fruit.id='fruitStart';fruit.textContent='과일 모드';
 cards.append(poker,fruit);
 const sheet=document.createElement('dialog');
 sheet.id='fruitSheet';
 sheet.innerHTML='<header>과일 모드 <span></span><button>로비로</button></header>';
 document.body.append(sheet);
 const balance=()=>sheet.querySelector('span').textContent=window.stdWallet.gold.toLocaleString('ko-KR')+' G';
 sheet.querySelector('button').onclick=()=>sheet.close();
 sheet.onclose=()=>{
  const frame=sheet.querySelector('iframe');
  try{frame?.contentWindow.saveFruit?.()}finally{frame?.remove()}
 };
 // The public game's assets and scripts are read only. Never navigate the
 // parent or load its manifest. The frame has its own prefixed storage.
 fruit.onclick=async()=>{
  if(sheet.open)return;
  balance();sheet.showModal();
  const frame=document.createElement('iframe');
  frame.title='과일 모드';sheet.append(frame);
  try{
   const base=new URL('../',location.href);
   const response=await fetch(new URL('index.html',base));
   if(!response.ok)throw Error('fruit');
   const source=new DOMParser().parseFromString(await response.text(),'text/html');
   if(!source.querySelector('#cv')||!source.querySelector('#load'))throw Error('fruit');
   const styles=Array.from(source.querySelectorAll('style'),s=>s.outerHTML).join('');
   frame.srcdoc='<!doctype html><meta charset="utf-8"><base href="'+base.href+'">'+styles+
    '<link rel="stylesheet" href="play/fruit.css"><body><canvas id="cv"></canvas><div id="home"></div><div id="ov"></div><div id="sa"></div>'+
    source.querySelector('#load').outerHTML+
    ['play/fruit-store','av','ui','save','data','eq','game','home','tb','char','play/fruit'].map(file=>'<script src="'+file+'.js"></script>').join('');
  }catch{
   if(frame.isConnected)sheet.querySelector('span').textContent='연결을 확인해 주세요.';
  }
 };
 sheet.addEventListener('fruitWin',()=>{
  if(!window.stdWallet.fruitBonus())return;
  balance();sheet.querySelector('span').textContent+=' · 오늘 첫 승 +30 G';
 });
})();

// Friendly, unranked comparison only. Codes are untrusted and never grant rewards.
(()=>{
 const key='nyamnyam.play.records.v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
 const stage=r=>r[0]+'-'+r[1];
 const encode=r=>'NY1-'+btoa(JSON.stringify(r)).replace(/=+$/,'');
 function decode(code){
  try{
   if(!/^NY1-[a-zA-Z0-9+/]{1,512}$/.test(code))return;
   const row=JSON.parse(atob(code.slice(4)));
   if(!Array.isArray(row)||row.length!==6)return;
   const [w,l,win,wave,kills,board]=row;
   if(!row.slice(0,5).every(Number.isSafeInteger)||w<1||w>10||l<1||l>30||
      win<0||win>1||wave<1||wave>100||kills<0||kills>100000)return;
   if(Array.isArray(board)&&board.length===N&&board.every(x=>Number.isInteger(x)&&x>=0&&x<=20))return row;
  }catch{}
 }
 addEventListener('stdmatchend',()=>{
  if(mode!=='solo'||tutorialActive||RECIPE_LAB||player.floor||player.difficulty||player.status==='live')return;
  const row=[player.stageNo,player.levelNo,+(player.status==='won'),player.wave,player.kills,Array.from(player.board,u=>u?.grade||0)];
  const code=encode(row);
  if(!decode(code))return;
  const history=read();history.last=history[stage(row)]=code;
  try{localStorage.setItem(key,JSON.stringify(history))}catch{}
 });
 const entry=document.createElement('button');
 entry.id='recordOpen';entry.textContent='친구 기록 대전';
 document.getElementById('battleSetup').append(entry);
 const sheet=document.createElement('dialog');
 sheet.id='recordSheet';
 sheet.innerHTML='<form method="dialog"><button aria-label="닫기">×</button></form><h2>친구 기록 대전</h2>'+
  '<p>보통 · 승리 → 웨이브 → 처치 순으로 겨뤄요.</p>'+
  '<label>내 코드 <input readonly aria-label="내 코드" placeholder="보통 한 판을 마치면 생겨요"></label>'+
  '<label>친구 코드 <input maxlength="516" aria-label="친구 코드" placeholder="NY1-…"></label>'+
  '<button id="compareRun">기록 비교</button><output aria-live="polite"></output>';
 document.body.append(sheet);
 const [mine,other]=sheet.querySelectorAll('input'),out=sheet.querySelector('output');
 mine.onclick=()=>mine.select();
 const score=r=>r[2]*1e8+r[3]*1e6+r[4];
 function display(r,label){
  const text=document.createElement('div');
  text.textContent=label+' · '+stage(r)+' · '+(r[2]?'승리':'실패')+' · '+r[3]+'웨이브 · '+r[4]+'처치';
  const grid=document.createElement('div');grid.className='recordGrid';
  grid.setAttribute('aria-label',label+' 별 등급 배치');
  for(const grade of r[5]){
   const cell=document.createElement('span');cell.textContent=grade?'★'+grade:'·';grid.append(cell);
  }
  out.append(text,grid);
 }
 function compare(){
  const history=read(),guest=decode(other.value.trim());
  if(!guest){out.textContent='친구 코드를 확인해 주세요.';return}
  const own=decode(history[stage(guest)]);
  mine.value=own?encode(own):'';
  const result=document.createElement('b');result.style.gridColumn='1/-1';out.replaceChildren(result);
  result.textContent=!own?stage(guest)+' 보통에 도전해요.':score(own)===score(guest)?'무승부':score(own)>score(guest)?'내가 이겼어요!':'친구가 이겼어요!';
  if(own)display(own,'나');
  display(guest,'친구');
 }
 entry.onclick=()=>{
  const last=decode(read().last);
  mine.value=last?encode(last):'';out.textContent='';
  if(other.value)compare();
  sheet.showModal();
 };
 sheet.querySelector('#compareRun').onclick=compare;
})();
