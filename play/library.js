(()=>{
 const launch=document.getElementById('openLibrary'),key='nyamnyam.play.library.v1';
 const book=document.createElement('dialog');
 book.id='supperBook';
 book.setAttribute('aria-label','세 번째 그릇');
 book.innerHTML='<nav><b>세 번째 그릇</b><select aria-label="회차 선택"></select><button type="button">닫기</button></nav><article tabindex="0"></article><footer><button>이전 장</button><span></span><button>다음 장</button></footer>';
 document.body.append(book);
 const [close,prev,next]=book.querySelectorAll('button'),menu=book.querySelector('select'),page=book.querySelector('article'),status=book.querySelector('footer span');
 const cast={2:['loki','로키'],4:['midas','마이다스'],29:['chronos','크로노스'],31:['loki','로키'],32:['midas','마이다스'],33:['anansi','아난시'],34:['pandora','판도라'],36:['chronos','크로노스'],40:['loki','로키']};
 const volumes=['굶주린 식탁','빌려 온 내일','그 애가 고른 이름','저녁을 부르는 사람들','바다를 건너는 빵'];
 let chapters,index=0,timer;
 const unlocked=()=>Math.min(40,Math.max(1,1+Math.floor((window.nyamSys?.state.camp.prog[0]||0)/10),
   1+Math.floor((typeof worldJourney==='undefined'?0:worldJourney.clearedCount())/30)));
 const limit=()=>unlocked()>=40?chapters.length:unlocked();
 const score=i=>i>=40?["wax","tide","forge","hearth"][i-40]||"hearth":({2:'archive',5:'tide',6:'forge',8:'archive',11:'tide',12:'tide',13:'tide',17:'oath',22:'forge',24:'archive',26:'tide',29:'oath',33:'oath',36:'archive',38:'forge'})[i+1]||['hearth','wax','hearth','wax','embers','embers','hearth','wax','embers','wax',
  'embers','wax','hearth','wax','hearth','wax','embers','embers','hearth','wax',
  'hearth','wax','wax','embers','embers','wax','hearth','hearth','embers','wax',
  'embers','wax','hearth','hearth','embers','embers','wax','wax','embers','hearth'][i];
 function save(){
   const ratio=page.scrollTop/Math.max(1,page.scrollHeight-page.clientHeight);
   try{localStorage.setItem(key,JSON.stringify({index,ratio}))}catch{}
 }
 function read(i,ratio=0){
   if(i<0||i>=limit())return;
   book.dataset.score=score(i);
   clearTimeout(timer); index=i; menu.selectedIndex=i;
   prev.disabled=!i;next.disabled=i>=limit()-1;
   status.textContent=volumes[Math.floor(i/10)]+' · '+(i+1)+' / '+chapters.length;
   const [title,...lines]=chapters[i];
   page.replaceChildren();
   function add(tag,text){const node=document.createElement(tag);node.textContent=text;page.append(node);return node}
   const hero=cast[i+1];
   const cover=add('img','');cover.alt='';
   cover.src=hero?'art/portraits/'+hero[0]+'.webp':chapterArt(i);
   cover.className=hero?'novelHero':'novelWorld';
   add('small',(window.nyamWorldNames?.[i]||'')+(hero?' · '+hero[1]:''));add('h2',title);
   lines.forEach(line=>add('p',line));
   page.focus({preventScroll:true});page.scrollTop=ratio*(page.scrollHeight-page.clientHeight);save();
 }
 page.onscroll=()=>{clearTimeout(timer);if(book.open)timer=setTimeout(save,150)};
 menu.onchange=()=>read(menu.selectedIndex);
 prev.onclick=()=>read(index-1);next.onclick=()=>read(index+1);
 close.onclick=()=>book.close();
 book.onclose=()=>clearTimeout(timer);
 book.addEventListener('cancel',save);
 close.addEventListener('pointerdown',save);
 async function fetchChapters(){
  if(chapters)return;
  const res=await fetch('novel.txt?v=gem23b');
  if(!res.ok)throw Error();
  const data=(await res.text()).split(/^# /m).slice(1).map(part=>part.trim().split(/\n+/));
  if(data.length<40||data.some((c,i)=>!c[1]||parseInt(c[0],10)!==i+1))throw Error();
  chapters=data;
 }
 launch.onclick=async()=>{
  try{await fetchChapters()}catch{launch.textContent='다시 열기';return}
  menu.replaceChildren();
  chapters.slice(0,limit()).forEach(([title],i)=>menu.add(new Option(title+' · '+(window.nyamWorldNames?.[i]||''),i)));
  let pos;try{pos=JSON.parse(localStorage.getItem(key))}catch{}
  if(!book.open)book.showModal();
  const valid=chapters[pos?.index]&&pos.index<limit();
  read(valid?pos.index:0,valid?Number(pos.ratio)||0:0);
 };
 const list=document.getElementById('cinemaList'),detail=document.getElementById('cinemaDetail');
 const legacyParas=[[0, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16], [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], [0, 1, 2, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]];
 const reelKey='nyamnyam.play.reel.v53';
 let marks={};
 function mark(i,pos){
  if(pos)marks[i]=pos;else delete marks[i];
  try{localStorage.setItem(reelKey,JSON.stringify({...marks,gem23:true}))}catch{}
  const tag=list.children[i+1]?.querySelector('small');
  if(tag)tag.textContent=badgeFor(i);
 }
 const badgeFor=i=>'제'+(i+1)+'장'+(marks[i]?' · 이어보기':'');
 function film(i){
  if(i>=limit())return;
  const [title,...prose]=chapters[i];
  showChapterFilm(title,prose,i,score(i),cast[i+1],marks[i],pos=>mark(i,pos),i+1<limit()?()=>film(i+1):null);
 }
 window.openChapters=async()=>{
  list.replaceChildren();
  detail.textContent='이야기를 불러오는 중';
  try{await fetchChapters()}catch{detail.textContent='이야기를 다시 열어 주세요';return}
  const n=limit();
  marks={};
  try{
   const fresh=localStorage.getItem(reelKey)
   const saved=JSON.parse(fresh||localStorage.getItem('nyamnyam.play.reel.v1')||'{}')
   if(!fresh)for(const [i,m] of Object.entries(saved))if(m&&legacyParas[i]?.[m.para]!=null)m.para=legacyParas[i][m.para];
   for(let i=0;i<n;i++){
    const pos=i===0&&fresh&&!saved.gem23?null:saved[i];
    if(Number.isInteger(pos?.para)&&pos.para>=0&&pos.para<chapters[i].length-1&&Number.isInteger(pos.start)&&pos.start>=0)marks[i]=pos;
   }
  }catch{}
  detail.textContent=n===chapters.length?'전 '+n+'장 해금':n+' / '+chapters.length+'장 · 월드 '+n+' 완료 시 다음 장 해금';
  const add=(title,src,badge,click)=>{
   const el=document.createElement('button'),pic=new Image(),name=document.createElement('strong'),tag=document.createElement('small');
   pic.alt='';pic.loading='lazy';pic.src=src;name.textContent=title;tag.textContent=badge;
   el.append(pic,name,tag);el.onclick=click;list.append(el);return el;
  };
  add('세 번째 그릇','gem23/oven2.webp','예고편 · 63초',()=>window.playTrailer23());
  chapters.forEach(([title],i)=>{
   const unlocked=i<n;
   const b=add(unlocked?title.slice(3):i>=40?'월드 40 진입 시 해금':'월드 '+(i+1)+' 진입 시 해금',chapterArt(i),unlocked?badgeFor(i):'제'+(i+1)+'장',()=>film(i));
   b.disabled=!unlocked;
  });
  list.scrollTop=0;
 };
})();
