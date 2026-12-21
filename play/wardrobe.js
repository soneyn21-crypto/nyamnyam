// The shop owns permanent gear. A fitting is bound to a single solo board,
// not the wallet, account, save file or combat simulation.
window.nyamWardrobe=(()=>{
 const styles={
  plum:{name:'매화 꿀청',tag:'일반',price:250,palette:['#692348','#ff528a','#fff0be'],icon:'sl-crescent-pink',
   detail:'피격 불꽃과 스킬 잔광을 매화빛으로 물들여요.'},
  frost:{name:'빙하 소르베',tag:'고급',price:600,palette:['#133069','#44daff','#eaffff'],icon:'sl-crescent-ice',
   phases:['water','ice','ice','water'],mark:2,
   detail:'물결을 모아 얼음 창을 쏘고, 깨진 빙정이 물보라로 흩어져요.'},
  eclipse:{name:'일식의 만찬',tag:'최상급',price:1100,palette:['#581c84','#ffaf29','#fff9ba'],icon:'sl-holy-cross',
   phases:['magic','holy','holy','magic'],mark:5,
   detail:'자줏빛 소용돌이에서 황금 창이 솟아요. 묵직한 타격음과 풀코스·수라상 전용 연출도 함께 적용돼요.'}
 };
 const items=Object.entries(styles).map(([id,s])=>({
  id,group:'finish',kind:'finish',category:'skill',currency:'cash',price:s.price,name:s.name,tag:s.tag,
  detail:s.detail+' 전투 능력치는 같아요.',
  art:'<span role="img" aria-label="'+s.name+'" style="display:block!important;width:100%!important;height:100%!important;background:url(art/fx/'+s.icon+'.webp) center/auto 87% no-repeat,radial-gradient(circle closest-side,#ffefcc 0%,'+s.palette[0]+' 67%,#130d2a 85%,'+s.palette[1]+' 90%,#ffdc8b 94%,transparent 97%)!important"></span>'
 }));
 let pending='',owner=null,worn=null;
 const used=new Set();
 const queued=id=>pending===id;
 function reserve(id){
  if(!styles[id]||used.has(id))return;
  pending=pending===id?'':id;
  return pending;
 }
 function start(board){
  owner=board;
  if(pending){used.add(pending);worn=styles[pending];pending=''}
  else worn=styles[document.body.dataset.finishSkin]||null;
 }
 function end(){owner=null;worn=null}
 addEventListener('stdmatchend',end);
 function preview(item){
  const box=document.createElement('dialog');
  box.className='finishFilm';box.setAttribute('aria-label',item.name+' 전투 미리보기');
  const v=document.createElement('video');v.playsInline=true;v.loop=true;v.muted=true;
  v.poster='art/finish/'+item.id+'.jpg';v.src='art/finish/'+item.id+'.mp4';
  const bar=document.createElement('div'),title=document.createElement('b'),done=document.createElement('button');
  title.textContent=item.name+' · 전투 장면';
  done.type='button';done.textContent='닫기';done.onclick=()=>box.close();
  bar.append(title);
  if(item.id==='eclipse'){
   const listen=document.createElement('button');
   listen.type='button';listen.textContent='타격음 듣기';
   listen.onclick=()=>window.combatAudio?.play('impact-cinematic');
   bar.append(listen);
  }
  bar.append(done);box.append(v,bar);document.body.append(box);
  box.onclose=()=>{v.pause();v.removeAttribute('src');v.load();box.remove()};
  v.onerror=()=>{if(box.open)title.textContent='영상을 불러오지 못했어요'};
  box.showModal();v.controls=true;v.play().catch(()=>{});
 }
 return {items,queued,reserve,cancel:()=>{pending=""},preview,start,end,used:id=>used.has(id),
  get active(){return worn&&owner===player&&!ended?worn:null}};
})();
