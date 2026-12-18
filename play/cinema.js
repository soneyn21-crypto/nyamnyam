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
// Original paragraph offsets, zero based. w location, k chapter illustration,
// b local encounter, h featured chef, f landscape, p memory, t recalled scene.
// An optional score persists until the next change, including on rewind.
const storyCuts=[
 {"0": "f1", "1": "k", "2": "41", "4": "p2", "5": "f7", "6": "49:wall", "8": "f2", "9": "k", "10": "k", "13": "p9:wax", "14": "b", "15": "f43", "16": "f1", "17": "f43"},
 {"0": "t1", "3": "w", "4": "k", "5": "b", "7": "k", "10": "w", "13": "f43:wax", "15": "h", "16": "k", "17": "f43"},
 {"0": "w", "1": "k", "2": "b", "3": "f7", "5": "w", "6": "k:wall", "7": "50", "8": "42", "9": "50", "10": "42", "13": "p4:wax", "14": "w"},
 {"0": "w", "1": "k", "2": "b", "4": "k", "6": "f5", "7": "k:embers", "9": "f6", "13": "f5", "14": "w"},
 {"0": "b", "1": "w", "3": "k", "6": "w:wall", "8": "53", "14": "w"},
 {"0": "w", "1": "b", "2": "f7", "4": "k:wall", "6": "52", "7": "w", "9": "k", "11": "w"},
 {"0": "p10", "3": "b", "5": "w", "7": "f2", "10": "b", "15": "k:wall", "16": "w"},
 {"0": "b", "2": "w", "3": "f43", "5": "p10", "9": "k:wax", "11": "w"},
 {"0": "w", "1": "p9", "3": "b", "4": "k:wall", "7": "f2", "9": "w", "10": "w"},
 {"0": "t9", "2": "w", "3": "51", "7": "b:wax", "9": "51", "10": "51:wall", "14": "f2", "15": "43", "16": "k:embers"},
 {"0": "t1", "3": "k", "6": "f1", "7": "w", "8": "b", "9": "k:wall"},
 {"0": "t11", "1": "w", "2": "b", "3": "w", "7": "b", "8": "k", "9": "k:wall"},
 {"0": "t12", "1": "w", "2": "b", "4": "w", "5": "k:embers", "8": "w"},
 {"0": "t13", "1": "w", "2": "b", "3": "w", "6": "p10", "8": "k:home"},
 {"0": "t14", "1": "w", "3": "b", "6": "f2", "8": "w", "9": "k:wall", "12": "f2"},
 {"0": "t15", "1": "w", "2": "k:embers", "4": "b", "6": "k", "9": "52", "11": "f3"},
 {"0": "t16", "1": "w", "2": "b", "5": "w", "6": "k:home", "9": "b", "10": "k"},
 {"0": "t17", "1": "w", "2": "b", "4": "w", "6": "f7", "8": "k:forge", "10": "f43"},
 {"0": "t18", "1": "w", "2": "b", "4": "w", "5": "k", "7": "p10:wax", "9": "w"},
 {"0": "t19", "2": "w", "4": "b", "6": "w", "8": "t14:home", "9": "w", "12": "w", "13": "k:wall"},
 {"0": "t20", "2": "w", "4": "b", "5": "k", "6": "w", "7": "p10", "9": "b:wall", "10": "w", "11": "f2"},
 {"0": "t21", "1": "w", "3": "b", "5": "p10", "6": "k:wax", "10": "w"},
 {"0": "t22", "1": "w", "2": "b", "3": "k", "5": "t22", "8": "w", "10": "t22:wall"},
 {"0": "t23", "1": "w", "2": "k", "3": "b", "5": "k", "6": "p10:wall", "9": "f3"},
 {"0": "t24", "1": "w", "3": "b", "4": "k:wall", "8": "f43", "10": "k"},
 {"0": "t25", "1": "w", "2": "k", "3": "b", "4": "k:wax", "6": "w", "11": "k"},
 {"0": "t26", "1": "w", "2": "b", "3": "k:wax", "5": "p5", "7": "w:home", "9": "t14", "10": "w"},
 {"0": "t27", "1": "w", "2": "b", "3": "k:wax", "5": "w", "7": "k", "9": "k:wall"},
 {"0": "t28", "1": "w", "3": "f11", "4": "h", "5": "k:home", "9": "f23:forge"},
 {"0": "t29", "1": "b", "2": "w", "4": "k:embers", "6": "k", "11": "w", "13": "t22", "14": "f7"},
 {"0": "t30", "1": "w", "3": "h", "5": "b", "6": "k:wax", "8": "h", "9": "k", "11": "w"},
 {"0": "t31", "1": "w", "2": "h", "3": "t4", "5": "k:forge", "7": "k", "11": "t4:wall"},
 {"0": "t32", "1": "w", "2": "h", "4": "k", "6": "k", "8": "b", "9": "k:home"},
 {"0": "t33", "1": "w", "2": "h", "3": "k:wax", "7": "h", "8": "k", "9": "w"},
 {"0": "t34", "1": "w", "2": "f35", "4": "t1", "6": "w:wall", "8": "t1", "9": "54", "11": "k", "12": "42"},
 {"0": "t35", "1": "w", "2": "b", "4": "f11", "5": "h", "6": "k:wall", "10": "h", "11": "k"},
 {"0": "t36", "1": "w", "2": "k", "3": "b", "4": "p10", "6": "k:wall", "9": "w"},
 {"0": "t37", "1": "w", "2": "t5", "3": "b", "4": "w:oath", "5": "k", "6": "53", "7": "t26"},
 {"0": "t38", "1": "w", "2": "p4:wax", "4": "t6", "6": "w", "7": "46", "9": "46", "12": "52", "14": "k"},
 {"0": "t39", "1": "f13:embers", "2": "w", "3": "b:wax", "4": "f7", "5": "h", "7": "f43", "8": "47:home", "10": "b", "12": "47", "13": "55:wax", "14": "f13:embers", "15": "48:wall", "18": "f2", "20": "k:home", "22": "42", "23": "k", "25": "56:wax", "27": "56"}
];
// Each paragraph keeps its place across reflow and replay. The novel is the sole script.
function showChapterFilm(title,prose,chapter,score,cast,bookmark,onMark){
 const d=document.createElement('dialog');
 d.className='filmScreen chapterFilm';d.dataset.score=score;
 d.innerHTML='<div class="chapterScene"></div><header><strong></strong><button class="filmSkip">닫기</button></header><div class="filmLine" aria-live="polite"></div><footer><button>이전</button><button>일시정지</button><button>다음</button></footer>';
 const scene=d.firstChild,line=d.querySelector('.filmLine'),heading=d.querySelector('strong');
 const [exit,back,pause,next]=d.querySelectorAll('button');
 const restart=document.createElement('button');
 restart.className='filmRestart';restart.textContent='처음부터';
 restart.onclick=()=>{at=0;draw(true)};
 heading.before(restart);
 const world=chapterArt(chapter);
 const cues=storyCuts[chapter];
 const art=code=>{
  if(code==='w')return world;
  if(code==='b')return window.chronicle.portrait(chapter+1);
  if(code==='h')return 'art/portraits/'+cast[0]+'.webp';
  if(code[0]==='f')return 'art/folio/'+code.slice(1)+'.webp';
  if(code[0]==='p')return 'art/chapters/'+code.slice(1)+'.webp';
  return 'art/turning/'+(code==='k'?chapter+1:parseInt(code.replace('t',''),10))+'.webp';
 };
 let cue='w',theme=score,sound,previous=-1;
 const scenes=prose.map((_,i)=>{
  if(cues[i]){
   const [frame,change]=cues[i].split(':');cue=frame;if(change)theme=change;
  }
  return {src:art(cue),theme};
 });
 const warm=new Image();
 const progress=document.createElement('i');progress.className='chapterProgress';d.append(progress);
 let pages=[],at=0,timer,paused=false,pending,deadline;
 document.body.append(d);d.showModal();
 function paginate(){
  const old=bookmark;pages=[];
  const ctx=document.createElement('canvas').getContext('2d'),style=getComputedStyle(line);
  ctx.font=style.fontSize+' '+style.fontFamily;
  const width=(line.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight))*.96;
  prose.forEach((text,para)=>{
   // Break at a sentence, then balance longer clauses at natural pauses.
   let start=0;
   const emit=copy=>{pages.push({para,start,copy});start+=copy.length+1};
   const measure=t=>ctx.measureText(t).width;
   const fit=copy=>{
    const span=measure(copy);
    if(span<=width||!copy.includes(' ')){emit(copy);return}
    const target=span/Math.ceil(span/width);
    let best=Infinity,cut=copy.indexOf(' ');
    for(let i=cut;i!==-1;i=copy.indexOf(' ',i+1)){
     const left=copy.slice(0,i),length=measure(left);
     if(length>width)break;
     const penalty=/[,，]$|(?:는데|더니|니까|지만|하고|하며|면서|에는|에선|하자|다가|도록|하려고)$/.test(left)?0:width*.1;
     const cost=Math.abs(target-length)+penalty;
     if(cost<best){best=cost;cut=i}
    }
    emit(copy.slice(0,cut));fit(copy.slice(cut+1));
   };
   const sentences=text.split(/(?<=[.!?]”?)\s+/);
   let group='';
   for(const part of sentences){
    if(group&&(group.length>9||group.endsWith('”')||part.startsWith('“')||measure(group+' '+part)>width)){
     fit(group);group='';
    }
    group=group?group+' '+part:part;
   }
   if(group)fit(group);
  });
  at=old?Math.max(0,pages.findLastIndex(p=>p.para===old.para&&p.start<=old.start)):0;
  draw();
 }
 function draw(moved=false){
  clearTimeout(timer);
  const {para,copy}=pages[at],{src,theme}=scenes[para];
  if(d.dataset.score!==theme)d.dataset.score=theme;
  progress.style.transform='scaleX('+((at+1)/pages.length)+')';
  restart.hidden=!at;
  if(moved){
   bookmark=at?{para,start:pages[at].start}:null;
   onMark?.(bookmark);
  }
  if(previous!==at){
   sound?.pause();sound=null;
   const fx=copy.includes('길게 둘')?'knock':copy.includes('황실의 종이')?'bell':null;
   if(fx&&!document.hidden&&!paused)sound=window.combatAudio?.ui('s/story-'+fx+'.mp3',.65);
   previous=at;
  }
  heading.textContent=title+'　'+(at+1)+' / '+pages.length;
  line.textContent=copy;
  if(scene.dataset.src!==src){
   scene.dataset.src=src;
   // A late response from a previous visit to the same scene must not
   // replace the current image or restart the reading timer.
   clearTimeout(deadline);
   const img=pending=new Image();img.alt='';img.decoding='async';
   const actor=/portraits|worldboss|v53\/boss/.test(src);
   img.className=actor?'chapterActor':'chapterStill';
   scene.classList.add('awaitArt');
   const reveal=()=>{
    if(!d.open||pending!==img)return;
    clearTimeout(deadline);pending=null;
    scene.classList.remove('awaitArt');
    scene.style.setProperty('--vista','url("'+(actor?world:img.src)+'")');
    scene.classList.toggle('actorShot',actor&&img.className==='chapterActor');
    scene.replaceChildren(img);
    const nextScene=scenes.slice(para+1).find(s=>s.src!==src);
    if(nextScene)warm.src=nextScene.src;
    schedule();
   };
   img.onload=reveal;
   img.onerror=()=>{
    if(!d.open||pending!==img)return;
    img.onerror=null;img.className='chapterStill';img.src=world;
   };
   deadline=setTimeout(()=>{
    if(!d.open||pending!==img)return;
    pending=null;scene.classList.remove('awaitArt');
    scene.replaceChildren();scene.style.setProperty('--vista','url("'+world+'")');
    schedule();
   },8000);
   img.src=src;
  }
  back.disabled=!at;next.textContent=at===pages.length-1?'완료':'다음';
  schedule();
 }
 function schedule(){
  clearTimeout(timer);
  if(pending||paused||document.hidden||!d.open)return;
  const {copy,para}=pages[at];
  timer=setTimeout(forward,Math.max(2200,1050+copy.length*117)+(pages[at+1]?.para!==para?550:0)+(at===pages.length-1?1200:0));
 }
 function forward(){if(at+1<pages.length){at++;draw(true)}else{onMark?.(null);d.close()}}
 back.onclick=()=>{if(at){at--;draw(true)}};
 pause.onclick=()=>{paused=!paused;if(paused)sound?.pause();pause.textContent=paused?'계속 보기':'일시정지';draw()};
 next.onclick=forward;exit.onclick=()=>d.close();
 scene.onclick=line.onclick=forward;
 const ro=new ResizeObserver(paginate);
 const visibility=()=>{if(document.hidden)clearTimeout(timer);else if(d.open)draw()};
 document.addEventListener('visibilitychange',visibility);
 d.onclose=()=>{sound?.pause();clearTimeout(deadline);ro.disconnect();clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);d.remove()};
 paginate();ro.observe(line);
}
