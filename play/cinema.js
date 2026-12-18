// One modal for story cuts, battle introductions and theater films.
function showCinema({frames,draw,done,delay,nextCut,anchor,score="hearth",onEnd}){
 const screen=document.createElement('dialog');
 screen.className='filmScreen';screen.dataset.score=score;
 screen.innerHTML='<div class="filmArt"></div><div class="filmLine" aria-live="polite"></div>';
 const [art,line]=screen.children;
 const skip=anchor?.closest('#dialog').querySelector('.filmSkip')||document.createElement('button');
 skip.type='button';skip.className='filmSkip';skip.textContent='건너뛰기';
 skip.setAttribute('aria-label','건너뛰기');
 screen.append(skip);
 let index=0,timer,subtitle,release,observer;
 function clear(){
  clearTimeout(timer);clearTimeout(subtitle);
  release?.();release=null;
 }
 function finish(notify=true){
  if(!screen.isConnected)return;
  observer?.disconnect();resize.disconnect();clear();
  screen.close();screen.remove();
  if(notify)done?.();
 }
 function advance(){
  if(nextCut?.())return;
  if(++index===frames.length){finish();onEnd?.()}
  else renderFrame();
 }
 // Measure with the actual game font and page long dialogue at word boundaries.
 function caption(copy){
  clearTimeout(subtitle);
  const lines=[];
  line.textContent='';
  for(const word of copy.split(/\s+/)){
   const previous=line.textContent;
   line.textContent=previous?previous+' '+word:word;
   if(previous&&(line.scrollWidth>line.clientWidth||(/[.!?]$/.test(previous)&&previous.length>=12))){
    lines.push(previous);line.textContent=word;
   }
  }
  lines.push(line.textContent);
  function display(){
   line.textContent=lines.shift();
   if(lines.length)subtitle=setTimeout(display,Math.max(2200,line.textContent.length*95));
  }
  display();
 }
 function renderFrame(){
  clear();art.replaceChildren();
  const [title,copy]=frames[index];
  screen.setAttribute('aria-label',title);
  release=draw(art,index,advance);
  caption(copy);
  if(delay)timer=setTimeout(advance,delay(copy));
 }
 skip.onclick=e=>{e.stopPropagation();finish()};
 screen.onclick=advance;
 screen.oncancel=e=>{e.preventDefault();finish()};
 screen.onclose=()=>finish();
 document.body.append(screen);screen.showModal();
 if(anchor){
  // A reset or replacement battle dialog invalidates the old continuation.
  observer=new MutationObserver(()=>{
   if(!anchor.isConnected||anchor.closest('[hidden]'))finish(false);
  });
  observer.observe(anchor.closest('#overlay'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
 }
 const resize=new ResizeObserver(()=>{if(screen.open&&!nextCut)caption(frames[index][1])});resize.observe(line);
 renderFrame();
}

// The second line follows the actual edit, including after buffering or resuming.
const kitchenReels=[
 ['엄마는 늘 수프를 세 그릇 끓였다','우리 집엔 둘밖에 없었는데.'],
 ['탐은 제 몸까지 먹고도 굶주렸다','그날부터 녀석은 기억을 먹었다.'],
 ['여덟 셰프가 굶주린 도시를 살렸다','한 솥을 끓일 때마다 한 사람을 잊는 계약이었다.'],
 ['내 첫 요리몬이 나를 보고 울었다','“형, 엄마는 아직도 세 그릇 놔?”'],
 ['수송대를 막은 건 엄마였다','검은 밀랍에 내 이름이 찍혀 있었다.'],
 ['명령서엔 한 줄뿐이었다.','“아들아, 수도에 닿기 전에 나를 잊어라.”']
];
function showTheaterFilm(title,index){
 const lines=kitchenReels[index];
 const video=document.createElement('video');
 video.playsInline=true;
 video.muted=true;
 let second=false,flip;
 showCinema({frames:[[title,lines[0]]],score:['hearth','wax','wax','embers','embers','embers'][index],
 onEnd(){if(index+1<kitchenReels.length)showTheaterFilm(title,index+1)},nextCut(){
   if(second)return false;
   if(video.readyState&&!video.error)video.currentTime=3.7;
   flip();return true;
 },draw(art,i,advance){
  const still=new Image();still.alt='';still.src='art/chapters/'+(index*2+1)+'.webp';
  const line=art.nextElementSibling;
  art.append(still);
  let stopped=false,timeout,stillMode=false;
  flip=()=>{
   second=true;line.textContent=lines[1];
   if(stillMode){still.src='art/chapters/'+(index*2+2)+'.webp';clearTimeout(timeout);timeout=setTimeout(advance,3800)}
  };
  const fallback=()=>{
   if(stopped||stillMode)return;
   stillMode=true;video.pause();video.remove();still.hidden=false;
   if(second)flip();else timeout=setTimeout(flip,3700);
  };
  const play=()=>{
   if(stopped||stillMode)return;
   if(document.hidden){video.pause();return}
   video.play().catch(()=>{
    if(stopped||document.hidden||stillMode)return;
    video.muted=true;video.play().catch(fallback);
   });
  };
  video.onplaying=()=>{still.hidden=true;if(second&&video.currentTime<3.5)video.currentTime=3.7};
  video.ontimeupdate=()=>{if(!second&&video.currentTime>=3.65)flip()};
  video.onended=()=>{flip();advance()};
  video.onerror=fallback;
  video.poster=still.src;video.src='art/chapters/ch'+(index+1)+'.mp4';
  art.append(video);document.addEventListener('visibilitychange',play);play();
  return ()=>{
   stopped=true;clearTimeout(timeout);document.removeEventListener('visibilitychange',play);
   video.onended=video.onerror=video.onplaying=video.ontimeupdate=null;
   video.pause();video.removeAttribute('src');video.load();
  };
 }});
}

// Scene numbers are ordered by narrative location, independently of the combat arenas.
function chapterArt(i){
 return 'art/folio/'+([1,3,4,5,6,7,8,9,10,44][i]||i+3)+'.webp';
}
// Each paragraph keeps its place across reflow and replay. The novel is the sole script.
function showChapterFilm(title,prose,chapter,score,cast){
 const d=document.createElement('dialog');
 d.className='filmScreen chapterFilm';d.dataset.score=score;
 d.innerHTML='<div class="chapterScene"></div><header><strong></strong><button class="filmSkip">닫기</button></header><div class="filmLine" aria-live="polite"></div><footer><button>이전</button><button>일시정지</button><button>다음</button></footer>';
 const scene=d.firstChild,line=d.querySelector('.filmLine'),heading=d.querySelector('strong');
 const [exit,back,pause,next]=d.querySelectorAll('button');
 const world=chapterArt(chapter);
 const paintings=n=>'art/chapters/'+n+'.webp';
 // Establish location, then cut to people, objects and memories actually mentioned.
 const cues=[[/검은 밀랍|서명|인장|편지|도장|장부|계약서|명령서/,10],[/수송|마차|수레|바퀴/,9],[/어머니|엄마|식탁|부엌|의자/,2],[/여덟 셰프|수호 계약|왕궁|황실/,5],[/탐은|탐의|괴물|허기/,4],[/요리몬/,8],[/화덕|불씨|수프|냄비|솥/,6],[/원정|여행|성문|떠났/,12],[/뿌리|가지|나무/,1],[/칼|앞치마|요리사/,11]];
 const agent=window.chronicle?.at(chapter+1)?.[0];
 const scenes=prose.map((copy,i)=>{
  if(agent&&copy.includes(agent))return window.chronicle.portrait(chapter+1);
  if(chapter===0)return ['f1','f1','p11','f7','f2','p8','f2','p9','p9','f43','p5'].map(k=>
   k[0]==='p'?paintings(+k.slice(1)):'art/folio/'+k.slice(1)+'.webp')[i]||world;
  if(!i)return world;
  if(cast&&copy.includes(cast[1]))return 'art/portraits/'+cast[0]+'.webp';
  const memory=[[/검은 밀랍|서명|도장/,43],[/세 그릇|그릇 세|세 번째 그릇/,2],[/장부|서류|기록관/,3],[/시계|초침|분침/,11],[/빈 의자|의자 하나/,12],[/화덕|장작/,7],[/밧줄|빵집/,1],[/바다|폭풍/,6],[/왕좌|황제/,5]].find(([pattern])=>pattern.test(copy));
  if(memory)return 'art/folio/'+memory[1]+'.webp';
  const shot=cues.find(([pattern])=>pattern.test(copy));
  return shot?paintings(shot[1]):world;
 });
 let pages=[],at=0,timer,paused=false;
 document.body.append(d);d.showModal();
 function paginate(){
  const old=pages[at];pages=[];
  const ctx=document.createElement('canvas').getContext('2d'),style=getComputedStyle(line);
  ctx.font=style.fontSize+' '+style.fontFamily;
  const width=(line.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight))*.96;
  prose.forEach((text,para)=>{
   let buf='',start=0;
   for(const word of text.split(/\s+/)){
    const test=buf?buf+' '+word:word;
    if(buf&&(ctx.measureText(test).width>width||(/[.!?]”?$/.test(buf)&&buf.length>10))){
     pages.push({para,start,copy:buf});start+=buf.length+1;buf=word;
    }else buf=test;
   }
   if(buf)pages.push({para,start,copy:buf});
  });
  at=old?Math.max(0,pages.findLastIndex(p=>p.para===old.para&&p.start<=old.start)):0;
  draw();
 }
 function draw(){
  clearTimeout(timer);
  const {para,copy}=pages[at],src=scenes[para];
  heading.textContent=title+'　'+(at+1)+' / '+pages.length;
  line.textContent=copy;
  if(scene.dataset.src!==src){
   scene.dataset.src=src;
   const img=new Image();img.alt='';img.src=src;
   const actor=/portraits|worldboss/.test(src);
   img.className=actor?'chapterActor':'chapterStill';
   if(actor){
    const locationShot=new Image();locationShot.alt='';locationShot.src=world;locationShot.style.filter='brightness(.5)';
    scene.replaceChildren(locationShot,img);
   }else scene.replaceChildren(img);
  }
  back.disabled=!at;next.textContent=at===pages.length-1?'완료':'다음';
  if(!paused&&!document.hidden)timer=setTimeout(forward,Math.max(2550,copy.length*137));
 }
 function forward(){if(at+1<pages.length){at++;draw()}else d.close()}
 back.onclick=()=>{if(at){at--;draw()}};
 pause.onclick=()=>{paused=!paused;pause.textContent=paused?'계속 보기':'일시정지';draw()};
 next.onclick=forward;exit.onclick=()=>d.close();
 scene.onclick=line.onclick=forward;
 const ro=new ResizeObserver(paginate);
 const visibility=()=>{if(document.hidden)clearTimeout(timer);else if(d.open)draw()};
 document.addEventListener('visibilitychange',visibility);
 d.onclose=()=>{ro.disconnect();clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);d.remove()};
 paginate();ro.observe(line);
}
