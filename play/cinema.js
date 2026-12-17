// One modal for story cuts, battle introductions and theater films.
function showCinema({frames,draw,done,delay,nextCut,anchor}){
 const screen=document.createElement('dialog');
 screen.className='filmScreen';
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
  if(++index===frames.length)finish();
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
 video.muted=!document.getElementById('soundToggle')?.textContent.includes('켬')||
  (typeof musicWanted==='boolean'&&!musicWanted);
 let second=false,flip;
 showCinema({frames:[[title,lines[0]]],nextCut(){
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
