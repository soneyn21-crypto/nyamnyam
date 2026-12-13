// One modal for story cuts, battle introductions and theater films.
function showCinema({frames,draw,done,delay,nextCut,anchor}){
 const screen=document.createElement('dialog');
 screen.className='filmScreen';
 screen.innerHTML='<div class="filmArt"></div><div class="filmLine" aria-live="polite"></div>';
 const [art,line]=screen.children;
 const skip=anchor?.closest('#dialog').querySelector('.filmSkip')||document.createElement('button');
 skip.type='button';skip.className='filmSkip';skip.textContent='건너뛰기 ▶▶';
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
 const resize=new ResizeObserver(()=>{if(screen.open)caption(frames[index][1])});resize.observe(line);
 renderFrame();
}

function showTheaterFilm(title,status){
 const video=document.createElement('video');
 video.playsInline=true;
 const controller=new AbortController();
 const {signal}=controller;
 let url,cut=0;
 async function load(){
  try{
   const parts=[];
   for(let i=0;i<30;i+=5){
    const batch=await Promise.all(Array.from({length:5},async(_,j)=>{
     const response=await fetch('cinema-preview01/'+String(i+j).padStart(2,'0')+'.b64',{signal});
     if(!response.ok)throw Error('Missing film part');
     return Uint8Array.from(atob(await response.text()),c=>c.charCodeAt(0));
    }));
    parts.push(...batch);
   }
   if(signal.aborted)return;
   url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
   video.src=url;
   if(cut)video.currentTime=cut*3;
   if(!document.hidden)await video.play();
  }catch(err){
   if(signal.aborted)return;
   if(document.hidden&&err.name==='AbortError')return;
   if(err.name==='NotAllowedError'){
    video.muted=true;
    video.play().catch(fail);
   }else fail();
  }
 }
 function fail(){
  if(signal.aborted)return;
  status.textContent='영상을 불러오지 못했습니다. 다시 선택해 주세요.';
  video.closest('dialog')?.close();
 }
 showCinema({frames:[[title,'']],nextCut(){
  // Chapter one has eight cuts, each exactly three seconds long.
  cut=Math.max(cut,Math.floor(video.currentTime/3))+1;
  if(cut>=8)return false;
  if(url)video.currentTime=cut*3;
  return true;
 },draw(art,i,advance){
  video.onended=advance;
  video.onerror=fail;
  const heading=document.createElement('span');
  heading.textContent=title;
  video.onplaying=()=>heading.remove();
  art.append(video,heading);
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)video.pause();
   else if(url)video.play().catch(fail);
  },{signal});
  load();
  return ()=>{
   controller.abort();video.onerror=video.onended=null;
   video.pause();video.removeAttribute('src');video.load();
   if(url)URL.revokeObjectURL(url);
  };
 }});
}
