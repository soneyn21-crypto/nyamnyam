// 조커와 뽑기가 같은 타임라인을 사용한다. 실제 카드는 제자리에 두고 뒷면만 날린다.
(() => {
 const ORDER=['N','R','SR','SSR','UR'];
 const colors=['#c7af82','#59bbff','#c288ff','#ffce55'];
 // 뽑기 내부 등급 기준. SSR과 UR은 같은 전설 프레임을 쓴다.
 const grade={N:0,R:1,SR:2,SSR:3,UR:3};
 const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const poses=[],moon=new Image();
 const inspectJoker=new URLSearchParams(location.search).get('fx')==='1';
 const skipJoker=()=>reduced()||!Element.prototype.animate||
  (!inspectJoker&&(navigator.webdriver||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=2));
 if(!skipJoker()){
  moon.fetchPriority='low';moon.src='art/dealer/moon.webp?v=21';moon.decode().catch(()=>{});
  for(let i=1;i<=6;i++){
   const image=new Image();
   image.fetchPriority='low';
   image.src='art/dealer/pose'+i+'.webp';
   poses.push(image);
  }
 }
 let stop;
 const JOKER_PACE=1;
 function flipSound(foil){
  globalThis.combatAudio?.accent?.('flip');
  if(ORDER.indexOf(foil)>0)globalThis.combatAudio?.accent?.('foil-'+foil.toLowerCase());
 }
 function reveal(host,cards,levels,done,joker=false){
  stop?.();
  const layer=document.createElement('div');
  layer.className='dealStage';
  layer.setAttribute('aria-hidden','true');
  host.append(layer);
  const animations=[],timers=[],sounds=[];
  const pace=joker?JOKER_PACE:1;
  const at=(ms,fn)=>timers.push(setTimeout(fn,ms*pace));
  function animate(node,frames,duration,delay=0,easing='ease-in-out'){
   animations.push(node.animate(frames,{duration:duration*pace,delay:delay*pace,easing,fill:'both'}));
  }
  function sound(file){
   // main sound-match: 효과음 음량 슬라이더를 따르도록 combatAudio로 보낸다(없으면 직접 재생).
   if(window.combatAudio?.ui)return window.combatAudio.ui('../s/'+file+'.mp3',.65);
   if(typeof audioAllowed==='function'&&!audioAllowed())return;
   const a=window.combatAudio?.ui('../s/'+file+'.mp3',.65);if(!a)return;
   sounds.push(a);
  }
  function finish(event,natural=false){
   event?.stopPropagation();
   if(stop!==finish)return;
   stop=null;
   window.removeEventListener('resize',finish);
   timers.forEach(clearTimeout);
   animations.forEach(a=>a.cancel());
   if(!natural)sounds.forEach(a=>a.pause());
   layer.remove();
   done();
  }
  stop=finish;
  layer.onclick=finish;
  window.addEventListener('resize',finish);
  // 조커 전용 실시간(ms). 게임 배속과 무관하게 손동작과 착지를 맞춘다.
  function dealJoker(rects){
   if(!cards.length||poses.some(p=>!p.naturalWidth))return finish();
   const gold=levels.includes(3);
   const shuffle=800,fan=1410,offer=1870,first=2070,flight=350;
   const gap=Math.min(190,570/Math.max(1,cards.length-1));
   const last=first+gap*(cards.length-1)+flight;
   const bow=last+(gold?450:126),flip=bow+425,end=flip+264+(cards.length-1)*42;
   at(end,()=>finish(null,true));
   function cue(file,gain,rate){
    const audio=window.combatAudio?.ui(file+'.mp3',gain,rate);
    if(audio)sounds.push(audio);
   }
   cue('../s/boss_stomp',.72,.78);
   for(let k=0;k<4;k++)at(shuffle+90+k*126,()=>cue('s/px/sfx/card-flip',.45,1.7));
   function add(name,parent=layer){
    const el=document.createElement('div');
    el.className=name;
    parent.append(el);
    return el;
   }
   const shade=add('dealShade jokerShade');
   animate(shade,[{opacity:0},{offset:120/end,opacity:1},{offset:bow/end,opacity:1},{opacity:0}],end,0,'linear');
   const dealer=add('dealDealer');
   const body=add('jokerBody',dealer);
   const h=dealer.offsetHeight;
   // 원본 이미지에서 카드가 닿는 지점 (가로, 세로 비율). 각 포즈의 폭이 다르다.
   function hand(pose,x,y){
    const img=poses[pose-1];
    return [innerWidth/2+(x-.5)*h*img.naturalWidth/img.naturalHeight,h*y];
   }
   const leftHand=hand(2,.44,.64),rightHand=hand(2,.90,.55);
   const spread=hand(3,.18,.49),tip=hand(4,.50,.80),spark=hand(5,.78,.16);
   animate(dealer,[{opacity:0,transform:'translateY(8px) scale(.96)'},{opacity:1,transform:'none'}],680,120,'ease-out');
   animations.push(body.animate([{transform:'scale(1)'},{transform:'scale(1.008)'},{transform:'scale(1)'}],
    {duration:2000*pace,iterations:Infinity,easing:'ease-in-out'}));
   const changes=[[1,120],[2,shuffle],[3,fan],[4,offer]];
   if(gold)changes.push([5,last]);
   changes.push([6,bow]);
   changes.forEach(([pose,start],i)=>{
    const img=poses[pose-1].cloneNode();
    body.append(img);
    const next=changes[i+1]?.[1]??bow+170;
    const duration=next-start+(pose===6?270:150);
    animate(img,[{opacity:i?0:1},{opacity:1,offset:150/duration},
     {opacity:1,offset:(next-start)/duration},{opacity:0}],duration,start,'linear');
    if(pose===1){
     const eyes=img.cloneNode();
     eyes.className='jokerEyes';
     body.append(eyes);
     animate(eyes,[{opacity:0},{opacity:1,offset:.55},{opacity:0}],320,495);
    }
   });
   if(gold)at(last+155,()=>{
    cue('../s/fire_hit',.65,.9);
    if(document.getElementById('arrivalHaptic')?.checked)navigator.vibrate?.([35,25,60]);
   });
   cards.forEach((card,i)=>{
    const {left,top,width,height}=rects[i];
    const back=add('dealBack jokerBack');
    Object.assign(back.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    const cx=left+width/2,cy=top+height/2;
    const small=h*.24/height,slot=Math.min(.60,innerHeight*.38/height);
    const target=[cx,top+height*(1-slot/2)];
    const move=([x,y],angle=0,size=small)=>
     `translate(${x-cx}px,${y-cy}px) rotate(${angle}deg) scale(${size})`;
    const rank=i-(cards.length-1)/2,side=i%2?1:-1;
    const launch=first+i*gap,land=launch+flight,turn=flip+42*i;
    const frames=[];
    function key(ms,transform,opacity=1,easing='ease-in-out'){
     frames.push({offset:ms/turn,transform,opacity,easing});
    }
    const stack=move(leftHand,rank*3);
    key(0,stack,0);
    key(shuffle,stack,0);
    key(shuffle+110,stack);
    for(let k=0;k<2;k++){
     const t=shuffle+240+k*245;
     key(t,move((i+k)%2?rightHand:leftHand,side*14));
     key(t+120,move([(leftHand[0]+rightHand[0])/2,h*(.47+i*.014)],rank*4));
    }
    const fanPoint=[spread[0]+rank*h*.112,spread[1]+rank*rank*h*.016];
    key(fan+164+i*19,move(fanPoint,rank*19,small*1.25));
    key(offer,move([fanPoint[0],fanPoint[1]-h*.022],rank*17,small*1.25));
    if(i)key(first,move([tip[0]+rank*h*.016,tip[1]-i*h*.008],rank*4));
    key(launch,move(tip,rank*3),1,'linear');
    // A shared release speed, smooth deceleration and a small weighted landing.
    for(let k=1;k<=18;k++){
     const q=k/18,t=1-(1-q)**1.34,arc=4*t*(1-t);
     const point=[tip[0]+(cx-tip[0])*t,tip[1]+(target[1]-tip[1])*t-h*.145*arc+h*.009*t];
     key(launch+flight*q,move(point,rank*3*(1-t)+Math.sign(rank)*10*arc,small+(slot-small)*t),1,'linear');
    }
    at(land,()=>cue('../s/hammer_hit',.46,.91+i*.045));
    key(land+105,move(target,0,slot));
    key(bow,move(target,0,slot),1,'cubic-bezier(.22,.72,.28,1)');
    key(turn-170,move([cx,cy-height*.009],0,1.014));
    key(turn-116,move([cx,cy],0,1),1,'ease-in');
    key(turn,'perspective(750px) rotateY(90deg)');
    key(turn,'perspective(750px) rotateY(90deg)',0);
    animate(back,frames,turn,0,'linear');
    const mask=add('moonMask',back),sheen=add('moonSheen',mask);
    animate(sheen,[{opacity:0,transform:'translateX(-95%)'},{offset:.5,opacity:.32},{opacity:0,transform:'translateX(95%)'}],380,bow-133+42*i,'linear');
    const legend=levels[i]===3;
    if(legend){
     const flame=add('jokerFlame');
     const fire=add('jokerFire',back);
     animate(fire,[{opacity:0,transform:'scaleY(.2)'},{opacity:1,offset:.43,transform:'scaleY(1)'},
      {opacity:0,transform:'translateY(-15%)'}],350,last+310);
     const point=([x,y])=>`translate(${x}px,${y}px)`;
     animate(flame,[{opacity:0,transform:point(spark)},{opacity:1,offset:.18,transform:point(spark)},
      {opacity:1,offset:.8,transform:point(target)},{opacity:0,transform:point(target)+' scale(2)'}],300,last+105);
     animate(back,[{boxShadow:'none'},{boxShadow:'0 -24px 35px #ff5226,0 -8px 16px 5px #ffdf69',filter:'brightness(1.6)'},
      {boxShadow:'0 0 24px #fd9',filter:'none'}],310,last+315);
    }
    animate(card,[{opacity:1,offset:0,transform:'perspective(750px) rotateY(-90deg)',filter:legend?'brightness(1.8)':'none'},
     {opacity:1,offset:.62,transform:'perspective(750px) rotateY(4deg) scale(1.016)',filter:'none'},
     {opacity:1,transform:'none',filter:'none'}],264,turn,'ease-out');
   });
  }
  // 레이아웃과 조커 도구 위치가 확정된 뒤 카드 중심을 측정한다.
  requestAnimationFrame(()=>{
   if(stop!==finish)return;
   const rects=cards.map(c=>c.getBoundingClientRect());
   if(rects.some(r=>!r.height))return finish();
   if(joker)return dealJoker(rects);
   const start=500;
   const gap=Math.min(100,300/Math.max(1,cards.length-1));
   const gold=levels.includes(3);
   const burst=start+840;
   const end=gold?burst+250:start+gap*(cards.length-1)+(levels.includes(2)?720:500);
   at(end,()=>finish(null,true));
   {
    const pack=document.createElement('div');
    pack.className='gfxPack';
    pack.innerHTML='<b></b>';
    layer.append(pack);
    animate(pack,[{opacity:0,transform:'translateY(-35%) rotate(-9deg)'},{offset:.43,opacity:1,transform:'scale(1.05)'},{offset:.72,transform:'rotate(4deg)',opacity:1},{opacity:0,transform:'scale(1.35)',filter:'brightness(2)'}],510);
    sound('summon_open');
   }
   const shade=document.createElement('div');
   shade.className='dealShade';
   layer.prepend(shade);
   animate(shade,[{opacity:.86},{opacity:.86,offset:start/end},{opacity:0,offset:(start+300)/end},
    ...(gold?[{opacity:.83,offset:(burst-170)/end},{opacity:0,offset:(burst+110)/end}]:[]),{opacity:0}],end,0,'linear');
   // 여러 전설이 함께 나오면 암전·진동·소리를 한 번만 재생한다.
   if(gold){
    at(burst-350,()=>sound('summon_mythic'));
    at(burst,()=>{
     sound('jackpot');
     if(document.getElementById('arrivalHaptic')?.checked)navigator.vibrate?.([35,25,60]);
    });
   }
   cards.forEach((card,i)=>{
    const {left,top,width,height}=rects[i];
    const level=levels[i],legend=level===3;
    const back=document.createElement('div');
    back.className='dealBack';
    Object.assign(back.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    back.style.setProperty('--edge',colors[level]);
    layer.append(back);
    if(legend)back.style.zIndex=1;
    const x=innerWidth/2-left-width/2,y=innerHeight*.5-top-height/2;
    const scale=Math.min(110,innerHeight*.29)/height;
    const stack=(dx,angle)=>'translate('+(x+dx)+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')';
    const angle=(i-(cards.length-1)/2)*4;
    const launch=start+i*gap,land=launch+260;
    const flip=legend?burst:land+[80,120,270][level];
    const frames=[{transform:stack(0,angle),opacity:0,offset:380/flip},
     {transform:stack(0,angle),opacity:1,offset:500/flip}];
    frames.push({offset:launch/flip,transform:stack(angle*2,angle*2)},
     {offset:land/flip,transform:'none'});
    if(legend){
     for(let k=0;k<6;k++)frames.push({offset:(flip-265+k*35)/flip,transform:'scale(1.06) rotate('+(k%2?3:-3)+'deg)'});
     const rays=document.createElement('div');
     rays.className='dealRays';
     rays.style.left=left+width/2+'px';
     rays.style.top=top+height/2+'px';
     layer.insertBefore(rays,layer.querySelector('.dealBack'));
     animate(rays,[{opacity:0,transform:'scale(.3)'},{offset:.58,opacity:1,transform:'rotate(14deg)'},{opacity:0,transform:'scale(1.4) rotate(24deg)'}],500,flip-290);
    }
    frames.push({offset:(flip-65)/flip,opacity:1,transform:level>=2?'scale(1.07)':'none'},
     {transform:'perspective(750px) rotateY(90deg)',opacity:0});
    animate(back,frames.map(f=>({easing:'ease-in-out',...f})),flip,0,'linear');
    // main sound-match: 카드마다 넘김 소리, 금색(SR) 카드는 컷인 소리. 전설은 위의 암전 소리가 맡는다.
    at(flip,()=>{if(!joker)flipSound(cards[i].dataset.f);window.combatAudio?.play('card-flip');if(level===2)window.combatAudio?.play('cutin',4)});
    if(level)animate(back,[{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 0 3px var(--edge),0 0 26px 6px var(--edge)'}],140,land-120);
    animate(card,[{transform:'perspective(750px) rotateY(-90deg)',opacity:0},
     {offset:.48,opacity:1,transform:'scale('+[1,1.03,1.06,1.14][level]+')',filter:legend?'brightness(1.9)':'none'},
     {transform:'none',opacity:1,filter:'none'}],legend?240:160,flip);
   });
  });
 }
 window.stdJokerFx=(cards,unlock)=>{
  if(skipJoker())return unlock();
  // 12-16 대표: 연출이 깔리기 전 카드 앞면이 잠깐 보였다가 삐에로가 나오던 순서 꼬임 — 어두운 막이 다 덮을 때까지 앞면을 숨김
  const dlg=cards[0]?.closest('#dialog');dlg?.classList.add('jokerDealing');
  const revealTimer=setTimeout(()=>dlg?.classList.remove('jokerDealing'),520);
  reveal(document.body,cards,cards.map(c=>Math.max(0,Number(c.dataset.jokerTier)-1)),()=>{clearTimeout(revealTimer);dlg?.classList.remove('jokerDealing');unlock()},true);
 };
 const art=(id,form)=>{try{const r=collectionLab.list.find(r=>r.id===id);return summonedArt(r,Math.max(r.highGrade||1,form||1))||''}catch{try{return foodEvolutionArt(id,1)||''}catch{return ''}}};
 const nm=receipt=>{try{return cardUnitName(receipt.id,receipt.form)}catch{return receipt.id}};
 // The draw and foil ledgers have already settled. Only sort a display copy.
 // Receipts are immutable here. Neither skip nor replay performs a transaction.
 function packSummary(cards,auto=false,receipts=[]){
  const host=document.createElement('dialog'),grid=document.createElement('div');
  host.className='sysReveal done receipt41';host.dataset.n=cards.length;host.setAttribute('aria-label','획득 카드 결과');
  grid.className='sysRevealGrid';
  const pager=showcase23.gallery(host,grid,cards,12);
  const bar=document.createElement('div'),ok=document.createElement('button');
  bar.className='sysRevealBar';ok.className='sysBtn primary';ok.type='button';ok.textContent='확인';
  bar.append(ok);
  // 한 번 더 뽑기: 방금 산 팩을 같은 장수로
  const paid=receipts.filter(x=>x.cost).length,more=paid&&!receipts[0].attendance?window.packRepeat?.(receipts[0].key,paid):null;
  if(more){
   const again=document.createElement('button');again.className='sysBtn again62'+(more.can?'':' short');again.type='button';
   again.innerHTML='<span class="two62"><b>한 번 더 뽑기</b><small>'+(more.can?'뽑기권 '+more.cost+'장':'다이아로 바로 사기')+'</small></span>';
   again.onclick=()=>{if(again.disabled)return;const go=()=>{again.disabled=true;host.close();more.draw()};if(!more.can&&window.ticketTopUp){window.ticketTopUp(more.cost,go);return}go()};
   bar.classList.add('pair62');bar.prepend(again);
   const set=(e,css)=>{for(const [k,v] of Object.entries(css))e.style.setProperty(k,v,'important')};
   set(bar,{'grid-column':'1/-1','justify-self':'center',display:'flex',width:'auto','justify-content':'center',gap:'14px'});
   for(const b of [again,ok])set(b,{width:'min(210px,43vw)','max-width':'none','min-width':'0',height:'52px',margin:'0',display:'flex','flex-direction':'row',gap:'6px','align-items':'center','justify-content':'center','white-space':'nowrap'});
  }
  host.append(grid,pager,bar);document.body.append(host);
  host.addEventListener('close',()=>host.remove(),{once:true});
  host.showModal();ok.focus();ok.onclick=()=>host.close();
  if(auto)showcase23.highlight(cards,true);
 }
 function openPack(receipts,grades){
  const {faceFor,recipeById,packFor,applyCover}=window.cardPresentation;
  const featured=window.showcase23?.pack(receipts,grades);
  const queue=receipts.map((receipt,i)=>({receipt,f:grades[i]}));
  const rank=item=>ORDER.indexOf(item.f);
  const best=queue.reduce((a,b)=>rank(b)>=rank(a)?b:a);
  if(queue.length>5){queue.sort((a,b)=>rank(b)-rank(a));queue.length=5;if(!queue.includes(best))queue[4]=best}
  queue.push(...queue.splice(queue.indexOf(best),1));
  const key=receipts[0].key;
  const pack=document.querySelector('.packSlot[data-key="'+key+'"] .booster')?.cloneNode(true)
   ||packFor(key);
  const stage=document.createElement('dialog');stage.className='packOpening';
  stage.setAttribute('aria-label',((collectionLab.slots[key]||collectionLab.allSlots[key])?.name||'카드팩')+' 개봉');
  stage.innerHTML='<div class="seal"></div><div class="deckBack"><i></i><i></i><i></i></div><button class="advance">탭하거나 옆으로 밀어 뜯기</button><button class="skip">건너뛰기</button>';
  const seal=stage.querySelector('.seal'),hint=stage.querySelector('.advance');
  const topSeal=pack.cloneNode(true);
  applyCover(pack);applyCover(topSeal);
  // 조각은 겉칸(half)이 움직인다: 카드팩 그림의 크기·위치 규칙과 겹치지 않게
  for(const [part,name] of [[pack,'lower'],[topSeal,'upper']]){const half=document.createElement('div');half.className='half '+name;half.append(part);seal.append(half)}
  let timer,index=0,startX,phase='sealed';
  function close(skip=false){
   if(!stage.open)return;
   clearTimeout(timer);stage.close();stage.remove();
   if(featured?.length){packSummary(featured,!skip,receipts);return}
   if(!skip)window.rewardShow?.({parts:[nm(best.receipt)],count:receipts.length,target:'도감 +',summary:receipts.length+'장 · '+nm(best.receipt),tier:Math.min(3,1+rank(best)),card:faceFor(recipeById(best.receipt.id),best.f,false,false,best.receipt.form)});
  }
  function flip(){
   clearTimeout(timer);
   if(featured?.length){
    close();return
   }
   if(index===queue.length){close();return}
   const {receipt,f}=queue[index++];
   const face=faceFor(recipeById(receipt.id),f,!receipt.duplicate,false,receipt.form);
   stage.querySelector('.recipeCard')?.remove();
   stage.append(face);window.fitKitchenCards?.(stage);
   flipSound(f);
   stage.dataset.phase=phase='flip';stage.dataset.grade=f;
   for(const animation of stage.getAnimations())animation.currentTime=0;
   stage.classList.toggle('finalCard',index===queue.length);
   hint.textContent=(receipts.length>5?'주요 카드 ':'')+index+' / '+queue.length+'   ·   '+(index===queue.length?'결과 보기':'다음 카드');
   timer=setTimeout(flip,index===queue.length?1900:1050);
   if(ORDER.indexOf(f)>=3)navigator.vibrate?.([40,35,80]);
   globalThis.combatAudio?.play('level-up');
  }
  function advance(){
   if(phase!=='sealed'){flip();return}
   stage.dataset.phase=phase='torn';hint.textContent='탭해서 넘기기';
   timer=setTimeout(flip,1050);
  }
  stage.onclick=e=>e.target.closest('.skip')?close(true):advance();
  stage.onpointerdown=e=>{startX=e.clientX};
  stage.onpointerup=e=>{
   if(e.target.closest(".skip")||phase!=='sealed'||Math.abs(e.clientX-startX)<28)return;
   const suppress=e=>e.stopImmediatePropagation();
   stage.addEventListener('click',suppress,{once:true,capture:true});
   setTimeout(()=>stage.removeEventListener('click',suppress,true),0);
   advance();
  };
  stage.oncancel=e=>{e.preventDefault();close(true)};
  document.body.append(stage);stage.showModal();hint.focus();
 }
 window.stdGachaFx=(receipts,grades)=>{
  if(!receipts?.length)return;
  if(window.showcase23?.quick()){packSummary(showcase23.pack(receipts,grades),false,receipts);return}
  if(reduced()&&window.showcase23){packSummary(showcase23.pack(receipts,grades),false,receipts);return}
  if(window.cardPresentation&&(receipts[0].attendance||document.querySelector('#collectionLab[open]'))){
   openPack(receipts,grades);return;
  }
  stop?.();
  document.querySelector('dialog.gfx')?.remove();
  const SHOW=window.stdFoil?.show||{},BON=window.stdFoil?.bonus||{};
  const top=grades.reduce((a,f)=>ORDER.indexOf(f)>ORDER.indexOf(a)?f:a,'N');
  const d=document.createElement('dialog');d.className='gfx';d.dataset.top=top;d.style.setProperty('--gc',colors[grade[top]]);
  d.innerHTML='<div class="gfxGrid" data-n="'+receipts.length+'"></div><small class="gfxHint">화면을 누르면 빨리 넘겨요</small><button type="button" class="gfxOk" hidden>확인</button>';
  const grid=d.querySelector('.gfxGrid'),cards=[];
  receipts.forEach((r,i)=>{
   const f=grades[i]||'N',c=document.createElement('div');c.className='gfxCard';c.dataset.f=f;c.style.setProperty('--cc',colors[grade[f]]);
   const stars=Math.max(r.form||1,dish(r.id).highGrade||1);
   c.innerHTML='<div class="gfxFace"><em>'+(stars>1?'★'+stars:SHOW[f]||f)+'</em>'+(BON[f]?'<span class="cardBonus">+'+BON[f]+'%</span>':'')+'<span class="gfxArt">'+art(r.id,r.form)+'</span><strong></strong>'+(r.duplicate?'':'<u>NEW</u>')+'</div>';
   c.querySelector('strong').textContent=nm(r);c.querySelectorAll('.gfxArt [data-evo-species]').forEach(x=>x.removeAttribute('data-evo-species'));grid.append(c);cards.push(c);
  });
  document.body.append(d);d.addEventListener('cancel',e=>e.preventDefault());d.showModal();

  function finish(){
   d.querySelector('.gfxOk').hidden=false;
   d.querySelector('.gfxHint').hidden=true;
   d.onclick=()=>{d.close();d.remove()};
  }
  if(reduced()||!Element.prototype.animate)finish();
  else reveal(d,cards,cards.map(c=>grade[c.dataset.f]),finish);
 };
 const css=document.createElement('style');
 css.textContent=`
.dealStage,.dealShade{position:fixed;inset:0;background:#080610;pointer-events:none}
.dealStage{z-index:2147483646;background:transparent;overflow:hidden;pointer-events:auto;touch-action:manipulation;display:grid;place-items:center}
.jokerShade{background:radial-gradient(ellipse at 50% 38%,#291526,#0b0712 52%,#030208)}
.dealDealer{position:absolute;top:0;height:min(64dvh,90vw);width:100%;pointer-events:none}
.jokerBody{height:100%;mask-image:linear-gradient(black 82%,transparent)}
.jokerBody img{position:absolute;left:50%;translate:-50%;height:100%;width:auto}
.jokerEyes{mask-image:radial-gradient(ellipse 5% 4% at 72% 32%,black,transparent),radial-gradient(ellipse 4% 3% at 79% 38%,black,transparent);filter:brightness(2.6) drop-shadow(0 0 5px orange)}
.jokerFlame{position:absolute;left:0;top:0;translate:-50% -50%;width:10dvh;height:17dvh;background:radial-gradient(ellipse,#fffde2 6%,#ffb432 23%,#ff431488 44%,transparent 68%);mix-blend-mode:screen}
.dealStage .jokerBack > .jokerFire{position:absolute;inset:-28% -8% 64%;transform-origin:bottom;filter:drop-shadow(0 0 9px #ff461b);
 background:radial-gradient(ellipse 18% 68% at 28% 67%,#fff6ae,#ff9826 37%,transparent 70%),radial-gradient(ellipse 21% 76% at 72% 60%,#fff6ae,#ff9826 37%,transparent 70%),radial-gradient(ellipse at 50% 55%,#ff8534,#ff421880 44%,transparent 70%)}
#dialog.jokerDealing .options,#dialog.jokerDealing .dialogBody{visibility:hidden}
.dealBack.jokerBack{background:#29213a;outline:none;border:1px solid #b4935c;border-radius:5%/3%;box-shadow:0 3px 7px #07020c90,inset 0 0 0 2px #382735}
.dealBack.jokerBack::before{content:"";position:absolute;inset:1.1%;border-radius:inherit;background:url(art/dealer/moon.webp?v=21) center/100% 100% no-repeat;filter:saturate(.47) sepia(.32) brightness(.81);opacity:.89}
.jokerBack .moonMask{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.jokerBack .moonSheen{position:absolute;inset:0;clip-path:inset(0);background:linear-gradient(113deg,transparent 31%,#eab9ff35 43%,#fff7d098 49%,#fff6ee44 52%,transparent 61%);pointer-events:none}
.dealBack{position:absolute;box-sizing:border-box;border-radius:9px;border:2px solid #d6b677;outline:1px solid #e9d49f88;outline-offset:-6px;
 background:url(logo.webp) center/72% auto no-repeat,repeating-linear-gradient(45deg,#ffffff08 0 1px,transparent 1px 7px),radial-gradient(ellipse,#35436d,#110e22)}
.dealRays{position:absolute;translate:-50% -50%;width:145vmax;aspect-ratio:1;background:repeating-conic-gradient(#ffcf6088 0deg,transparent 5deg 12deg,#ffe5a1aa 13deg,transparent 15deg 29deg);mask-image:radial-gradient(#000,transparent 68%)}
.gfx::backdrop{background:#0b0712}
.gfx:not([open]){display:none}
.gfx{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:2147483600;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,#2a1d3d,#0b0712 75%);overflow:hidden;font-family:Kitchen,sans-serif;animation:gfxBg .3s ease both}
@keyframes gfxBg{from{opacity:0}}
.gfxPack{position:relative;width:min(34dvh,180px);aspect-ratio:7/10;border-radius:14px;background:linear-gradient(160deg,#3b5a8a,#1b2742);border:3px solid #BCA57E;box-shadow:0 0 30px var(--gc),0 0 80px color-mix(in srgb,var(--gc) 60%,transparent);}
.gfxPack b{position:absolute;inset:10%;background:url(logo.webp) center/contain no-repeat}
.gfxPack::before,.gfxPack::after{content:"";position:absolute;left:0;right:0;height:9px;background:repeating-linear-gradient(90deg,#BCA57E 0 6px,transparent 6px 12px)}.gfxPack::before{top:-3px}.gfxPack::after{bottom:-3px}
.gfxGrid{position:absolute;inset:6dvh 3vw 15dvh;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.4dvh 1.2vw;place-content:center;justify-items:center;pointer-events:none}
.gfxGrid[data-n="1"]{grid-template-columns:minmax(0,1fr)}.gfxGrid[data-n="5"]{grid-template-columns:repeat(5,minmax(0,1fr))}
.gfxCard{position:relative;width:min(100%,calc(38dvh * .574));aspect-ratio:560/976}
.gfxGrid[data-n="1"] .gfxCard{width:min(60vw,43dvh)}.gfxGrid[data-n="5"] .gfxCard{width:min(100%,43dvh)}
.gfxFace{position:absolute;inset:0;box-shadow:0 0 12px var(--cc)}
.gfxFace em{font:900 clamp(10px,2.6dvh,15px)/1.2 Kitchen,sans-serif;font-style:normal;padding:1px 8px;border-radius:7px;background:var(--cc);color:#1d1326}
.gfxArt{flex:1;min-height:0;width:86%;display:grid;place-items:center}.gfxArt>*,.gfxArt .piece{display:block!important;width:min(100%,22dvh)!important;height:auto!important;aspect-ratio:1!important;max-height:100%;font-size:min(9dvh,44px)}
.gfxFace strong{font:normal clamp(10px,2.7dvh,15px)/1.15 Kitchen,sans-serif;text-align:center;word-break:keep-all}
.gfxFace u{position:absolute;top:4px;right:4px;text-decoration:none;font:900 10px Kitchen,sans-serif;background:#e2412c;color:#fff;border-radius:6px;padding:1px 5px}
.gfxHint{position:absolute;bottom:4dvh;color:#e8dcc4;opacity:.8;font-size:13px}
html body .gfx button.gfxOk{position:absolute;bottom:3dvh;left:50%;translate:-50% 0;width:auto!important;min-width:180px!important;min-height:46px!important;padding:0 24px!important;border-radius:12px!important;border:2px solid #BCA57E!important;background:linear-gradient(#4f7a5f,#314B40)!important;color:#fff!important;font:normal 19px Kitchen,sans-serif!important;animation:gfxBg .3s both}
html body .gfx button.gfxOk[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.gfx *,.gfx{animation-duration:.01s!important;transition-duration:.01s!important}}

/* 2026-12-13 대표 "디자인 수정" — 등급별 카드 틀 */
dialog.gfx .gfxFace{border:0;border-radius:6px;padding:0;background:var(--frame) center/100% 100% no-repeat;display:block;overflow:visible}
dialog.gfx .gfxCard[data-f="N"]{--frame:url(art/joker-frame-0.webp)}
dialog.gfx .gfxCard[data-f="R"]{--frame:url(art/joker-frame-2.webp)}
dialog.gfx .gfxCard[data-f="SR"]{--frame:url(art/joker-frame-3.webp)}
dialog.gfx .gfxCard[data-f="SSR"],dialog.gfx .gfxCard[data-f="UR"]{--frame:url(art/joker-frame-4.webp)}
dialog.gfx .gfxFace em{position:absolute;left:50%;top:5.2%;translate:-50% 0;background:none;padding:0;color:#fff;font:900 clamp(12px,3.6dvh,22px)/1 Kitchen,sans-serif;white-space:nowrap;-webkit-text-stroke:3px #2a1a0c;paint-order:stroke fill;letter-spacing:.03em}
dialog.gfx .gfxArt{position:absolute;left:14%;right:14%;top:12%;height:47%;width:auto;display:grid;place-items:center}
dialog.gfx .gfxArt>*{width:100%!important;height:100%!important;background-size:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55))}
dialog.gfx .gfxFace strong{position:absolute;left:10%;right:10%;top:70%;height:22%;display:grid;place-items:center;color:#3a2412;font-size:clamp(13px,4dvh,24px);font-weight:900;white-space:nowrap}
dialog.gfx .gfxCard[data-f="UR"] .gfxFace{filter:drop-shadow(0 0 6px #fff) saturate(1.15)}
dialog.gfx .gfxCard[data-f="UR"] .gfxFace::after{content:"";position:absolute;inset:0;border-radius:6px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,rgba(255,160,240,.35) 52%,transparent 66%) 0 0/250% 100%;mix-blend-mode:screen;animation:gfxShine 1.8s linear infinite;pointer-events:none}
@keyframes gfxShine{to{background-position:-250% 0}}

`;
 document.head.append(css);
})();
