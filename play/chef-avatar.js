/* Cosmetic player-avatar motion; never changes the patron or combat calculations.
 * Atlas: 4x3, 192px square per frame, frame 6 = confirmed contact.
 * Local imports are never sent to a server. Optional deployed artwork is loaded once.
 */
const chefAvatar=(()=>{
 const key='nyamnyam.play.avatarMotion.v1',W=768,H=576,cols=4,rows=3,contact=6;
 let src='',ready=false,storageOk=true,owner=null,hitAt=-Infinity,hitWall=-Infinity,lastFrame=-1,seq=0,dialog=null,preview=null,raf=0,legacy=false;
 const defaultAtlas='../beta/a/hero_f_pat.webp',legacyFrames=[0,0,1,1,2,2,3,3,2,1,0,0];
 const by=id=>document.getElementById(id);
 function xy(frame){const n=Math.max(0,Math.min(11,Math.floor(frame)));return (n%cols*100/(cols-1))+'% '+(Math.floor(n/cols)*100/(rows-1))+'%'}
 function frameAt(time,next,impact,hasTarget){
  const elapsed=time-impact;
  if(elapsed>=0&&elapsed<.28)return Math.min(11,contact+Math.floor(elapsed/.28*6));
  const until=next-time;
  if(hasTarget&&until>0&&until<=.24)return Math.min(5,Math.floor((.24-until)/.24*6));
  return 0;
 }
 function atlasPosition(n,old=false){if(!old)return xy(n);const f=legacyFrames[Math.max(0,Math.min(11,Math.floor(n)))];return (f%4*100/3)+'% '+(Math.floor(f/4)*100)+'%'}
 function paintNode(node,n){if(!node)return;node.style.backgroundImage=ready?'url("'+src+'")':'';node.style.backgroundSize=legacy?'400% 200%':'400% 300%';node.style.backgroundPosition=atlasPosition(n,legacy);node.hidden=!ready}
 async function decode(url,w=W,h=H){const i=new Image();i.src=url;if(i.decode)await i.decode();else await new Promise((ok,no)=>{if(i.complete)return i.naturalWidth?ok():no(Error('image'));i.onload=ok;i.onerror=no});if(i.naturalWidth!==w||i.naturalHeight!==h)throw Error('atlas dimensions');return url}
 function message(t){const e=by('avatarMotionStatus');if(e)e.textContent=t}
 async function set(url,persist,old=false){const attempt=++seq;await decode(url,old?1280:W,old?640:H);if(attempt!==seq)return false;src=url;legacy=old;ready=true;lastFrame=-1;if(persist)try{localStorage.setItem(key,url);storageOk=true}catch{storageOk=false}paintNode(preview,0);paintNode(by('chefAvatarSprite'),0);message(old?'기존 딸기 기사 기본 외형 · 공격 원화 재사용':storageOk?'12프레임 외형 적용 · 기기에 저장':'12프레임 외형 적용 · 현재 세션만 유지');return true}
 function validData(v){return typeof v==='string'&&v.length<1500000&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(v)}
 async function loadDefault(){try{return await set(defaultAtlas,false,true)}catch{message('기본 외형 로드 실패');return false}}
 async function init(){let v;try{v=localStorage.getItem(key)}catch{storageOk=false}if(validData(v)){const attempt=seq+1;try{await set(v,false);return}catch{if(seq!==attempt)return}}await loadDefault()}
 function reset(){owner=null;hitAt=-Infinity;hitWall=-Infinity;lastFrame=-1;paintNode(by('chefAvatarSprite'),0)}
 function hit(s){if(owner!==s){owner=s;hitAt=-Infinity;hitWall=-Infinity}hitAt=s.time;hitWall=performance.now()}
 function paint(s){const node=by('chefAvatarSprite');if(!node)return;if(!ready||!s?.chef){node.hidden=true;return}if(owner!==s){owner=s;hitAt=-Infinity;hitWall=-Infinity;lastFrame=-1}
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const funded=!['loki','midas','chronos','pandora','anansi'].includes(s.chef.id)||(s.chef.lokiCredit||0)>0;
 const age=(performance.now()-hitWall)/1000;
 const impact=age>=0&&age<.28?s.time-age:hitWall===-Infinity?hitAt:-Infinity;
 const n=reduced?0:frameAt(s.time,s.chef.next,impact,funded&&s.enemies.some(e=>e.hp>0));
 if(n!==lastFrame||node.hidden){paintNode(node,n);lastFrame=n}}
 function open(){
  if(!dialog){dialog=document.createElement('dialog');dialog.id='avatarMotionSheet';
   dialog.innerHTML='<header><h2>플레이어 모션 외형</h2><button type="button" id="avatarMotionClose">닫기</button></header><div class="avatarMotionPreview" id="avatarMotionPreview" role="img" aria-label="플레이어 공격 동작" hidden></div><p id="avatarMotionStatus" role="status">전용 모션 외형을 선택하세요.</p><label>12프레임 WebP 시트 (768×576)<input id="avatarMotionFile" type="file" accept="image/webp,.webp"></label><button type="button" id="avatarMotionPlay">공격 모션 미리보기</button><button type="button" id="avatarMotionRemove">기본 외형으로</button><small>플레이어의 외형만 바뀌며, 수호 계약·영웅의 능력에는 영향이 없습니다.</small>';
   document.body.append(dialog);preview=by('avatarMotionPreview');
   by('avatarMotionClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{cancelAnimationFrame(raf);raf=0});
   by('avatarMotionFile').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;if(f.size>1000000||f.type!=='image/webp'){message('WebP 이미지 (1MB 이하)만 사용할 수 있습니다.');return}
    try{const url=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(f)});if(!validData(url))throw Error('format');await set(url,true)}catch{message('4열 × 3행, 768×576 WebP 시트를 확인하세요.')}};
   by('avatarMotionPlay').onclick=()=>{if(!ready){message('먼저 모션 시트를 선택하세요.');return}cancelAnimationFrame(raf);if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){paintNode(preview,0);message('동작 줄이기 설정으로 정지 외형을 표시합니다.');return}const start=performance.now();const animate=t=>{if(!dialog.open)return;const n=Math.floor((t-start)/48);paintNode(preview,n<12?n:0);if(n<12)raf=requestAnimationFrame(animate)};raf=requestAnimationFrame(animate)};
   by('avatarMotionRemove').onclick=async()=>{++seq;ready=false;src='';legacy=false;cancelAnimationFrame(raf);try{localStorage.removeItem(key)}catch{}reset();paintNode(preview,0);await loadDefault()};
  }
  paintNode(preview,0);if(!dialog.open)dialog.showModal();
 }
 if(typeof document!=='undefined')init();
 return {open,paint,hit,reset,xy,frameAt,atlasPosition};
})();