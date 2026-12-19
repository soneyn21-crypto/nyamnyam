(()=>{
 const d=document.createElement('dialog');
 d.id='trailerStage';d.className='story23';
 d.setAttribute('aria-label','세 번째 그릇 예고편');
 d.innerHTML='<video playsinline preload="none" aria-label="세 번째 그릇"></video><footer><button>이전</button><button>일시정지</button><span aria-live="polite"></span><button>다음</button><button>닫기</button></footer><a hidden href="trailer-ko.mp4?v=gem23">영상 열기</a>';
 document.body.append(d);
 const v=d.querySelector('video'),status=d.querySelector('span'),link=d.querySelector('a');
 const [prev,toggle,next,exit]=d.querySelectorAll('button');
 const pos=()=>Math.min(13,Math.floor(v.currentTime/4.5));
 function update(){
  const at=pos();
  status.textContent=(at+1)+' / 14';
  toggle.textContent=v.ended?'다시 보기':v.paused?'재생':'일시정지';
  prev.disabled=!at;next.textContent=at===13?'처음':'다음'
 }
 function seek(i){
  v.currentTime=(i%14)*4.5+.38;update()
 }
 function play(){v.play().catch(()=>{if(d.open&&v.error)link.hidden=false;update()})}
 v.onplay=v.onpause=v.ontimeupdate=v.onended=update;
 v.onerror=()=>{if(d.open)link.hidden=false};
 prev.onclick=()=>seek(Math.max(0,pos()-1));next.onclick=()=>seek(pos()+1);
 toggle.onclick=v.onclick=()=>v.paused?play():v.pause();
 exit.onclick=()=>d.close();
 d.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
 d.onclose=()=>{v.pause();v.removeAttribute('src');v.load()};
 document.getElementById('watchTrailer').onclick=window.playTrailer23=()=>{
  link.hidden=true;d.showModal();v.src=link.href;play();update()
 }
})();
