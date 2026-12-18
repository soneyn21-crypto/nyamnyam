(() => {
 const launch=document.getElementById('watchTrailer');
 const stage=document.createElement('dialog');
 stage.id='trailerStage';
 stage.setAttribute('aria-label','냠냠디펜스 트레일러');
 stage.innerHTML='<video playsinline controls preload="none" aria-label="게임 소개 영상"></video><button type="button" aria-label="닫기">닫기</button><a hidden href="trailer-ko.mp4">영상 열기</a>';
 document.body.append(stage);
 const video=stage.querySelector('video'),fallback=stage.querySelector('a');
 launch.onclick=()=>{
  stage.showModal();fallback.hidden=true;
  video.src='../play/trailer-ko.mp4';
  video.play().catch(()=>{if(stage.open)fallback.hidden=false});
 };
 video.onerror=()=>{if(stage.open)fallback.hidden=false};
 stage.querySelector('button').onclick=()=>stage.close();
 stage.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
})();
