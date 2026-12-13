// Reel result presentation only. Keep the captured hand even if cooking has consumed it.
(() => {
 const ranks = {
  '2,1,1,1':[0,'#70ffc2'], '2,2,1':[0,'#54fff6'],
  fourStep:[1,'#6acaff'], '3,1,1':[1,'#55bcff'], straight:[1,'#29ebff'],
  pairStraight:[1,'#50ffd3'], flush:[1,'#d590ff'], pairFlush:[1,'#ff92dc'],
  '3,2':[2,'#ffa347'], fullFlush:[2,'#ff719b'], '4,1':[2,'#ff7236'],
  straightFlush:[3,'#ed8aff'], '5':[3,'#ffba20'], royal:[3,'#ffc01c']
 };
 const plates = ['small','medium','large','legend'].map(id=>{
  const image=new Image();
  image.src='art/fx/rank-plate-'+id+'.webp';
  return image;
 });
 const banner=new Image();
 banner.src='art/ui/kit-banner.webp';
 const style=document.createElement('style');
 style.textContent=`
 .rfx{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:1100;font:normal 1em Kitchen,sans-serif;isolation:isolate}
 .rfx *{box-sizing:border-box}
 .rfx .rf-stage,.rfx .rf-rays,.rfx .rf-hit,.rfx .crown,.rfx .rf-card,.rfx .rf-title{position:absolute;left:50%;top:50%;translate:-50% -50%}
 .rfx .rf-stage{width:1em;height:1em;top:43%}
 .rfx .rf-rays{width:3em;height:3em;background:repeating-conic-gradient(var(--glow) 0deg,transparent 5deg,transparent 13deg);mask-image:radial-gradient(#000,transparent 68%);opacity:.48}
 .rfx .rf-edge{position:absolute;inset:0;box-shadow:inset 0 0 8vmin var(--suit);mask-image:conic-gradient(from 0deg,#000,transparent 28%,#000 50%,transparent 78%,#000)}
 .rfx .rf-card{width:.195em;height:.278em;background:url(art/ui/kit-frame.webp) center/100% 100%;border-radius:.019em;box-shadow:0 .012em .015em #16072588;display:grid;place-items:center}
 .rfx .rf-card strong{position:absolute;top:10%;left:14%;font:900 .042em/1 Kitchen,sans-serif;white-space:nowrap}
 .rfx .rf-art{position:absolute;top:27%;width:76%;height:55%;display:grid;place-items:center}
 .rfx .rf-art>*{display:block;width:100%!important;height:100%!important}
 .rfx .rf-title{width:1em;height:.35em;top:84%;background:center/100% 100% no-repeat;text-align:center;white-space:nowrap;z-index:10}
 .rfx .rf-title b,.rfx .rf-title span{position:absolute;left:50%;top:29%;translate:-50% -50%;line-height:1.2;paint-order:stroke fill; -webkit-text-stroke:.14em #321830;filter:drop-shadow(0 .055em 0 #1c0d21) drop-shadow(0 .04em .04em #16091d88)}
 .rfx .rf-title b{color:#321830}
 .rfx .rf-title b:after{content:attr(data-text);position:absolute;inset:0;background:linear-gradient(#fff 18%,#fffbd6 39%,var(--glow) 76%);background-clip:text;color:transparent;-webkit-text-stroke:0}
 .rfx .rf-title span{top:63%;color:#fff7cb;font-size:.068em;font-weight:900}
 .rfx .rf-hit{background:url(art/fx/sheet-hit-holy.webp) 0 0/800% 100% no-repeat;width:.68em;height:.68em;z-index:8;mix-blend-mode:screen}
 .rfx .crown{width:.26em;top:26%;filter:drop-shadow(0 0 .025em gold);z-index:9}
 .rfx .rf-skip{position:absolute;bottom:6%;left:50%;translate:-50%;font:18px Kitchen,sans-serif;color:#fff5cd;text-shadow:0 2px 4px #000}
 `;
 document.head.append(style);
 function add(parent,cls,tag='div'){
  const el=document.createElement(tag);
  el.className=cls;
  parent.append(el);
  return el;
 }
 function crown(stage,ms){
  const k=document.createElementNS('http://www.w3.org/2000/svg','svg');k.setAttribute('viewBox','0 0 100 70');k.setAttribute('class','crown');
  k.innerHTML='<defs><linearGradient id="rfxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#f3c34a"/><stop offset="1" stop-color="#a8700f"/></linearGradient></defs><path d="M8 60 L4 18 L28 38 L50 8 L72 38 L96 18 L92 60 Z" fill="url(#rfxg)" stroke="#6b4300" stroke-width="2.5" stroke-linejoin="round"/><rect x="8" y="58" width="84" height="8" rx="3" fill="url(#rfxg)" stroke="#6b4300" stroke-width="2"/><circle cx="50" cy="40" r="6" fill="#e2412c" stroke="#6b4300" stroke-width="1.5"/>';
  stage.append(k);
  k.animate([{transform:'translateY(-220%) scale(1.7)',opacity:0},
   {offset:.35,opacity:1},{offset:.8,transform:'translateY(8%) scale(.9)'},{transform:'none'}],
   {delay:ms*.14,duration:ms*.36,fill:'both'});
 }
 function sound(slot,file,volume){
  if(typeof audioAllowed!=='function'||!audioAllowed())return;
  const a=new Audio(window.stdAssets?.sfx?.[slot]||'s/px/sfx/'+file+'.mp3');
  a.volume=volume;
  a.play().catch(()=>{});
  return a;
 }
 const pose=(x,y,a=0,s=1)=>`translate(${x}em,${y}em) rotate(${a}deg) scale(${s})`;
 function cards(stage,key,hand,ms,short){
  const run=['fourStep','straight','straightFlush','pairStraight'].includes(key);
  const all=run||['flush','royal','pairFlush','fullFlush'].includes(key);
  const groups=[...new Set(hand)].map(id=>hand.map((n,i)=>n===id?i:-1).filter(i=>i>=0))
    .sort((a,b)=>b.length-a.length);
  const order=run?hand.map((_,i)=>i).sort((a,b)=>INGREDIENT_STEP[hand[a]]-INGREDIENT_STEP[hand[b]]):groups.flat();
  const count=all?5:Number(key[0])+(key==='2,2,1'||key==='3,2'?2:0);
  let active=order.slice(0,count);
  if(key==='fourStep')active=active.filter((i,j)=>!j||INGREDIENT_STEP[hand[i]]!==INGREDIENT_STEP[hand[order[j-1]]]);
  order.forEach((i,j)=>{
   const id=hand[i], n=active.indexOf(i), d=j-2, m=n-(active.length-1)/2;
   const el=add(stage,'rf-card');
   el.dataset.ingredient=id;
   add(el,'','strong').textContent=ingredientPattern(id);
   el.style.color=[1,2].includes(INGREDIENT_SUIT[id])?'#b42343':'#282043';
   const art=add(el,'rf-art');
   art.innerHTML=ingredientArt(id);
   if(!art.firstElementChild)art.style.fontSize='.11em';
   el.style.zIndex=n<0?0:n+1;
   const fan=pose(d*.184,d*d*.016,d*10,.91);
   const frames=[
    {offset:0,transform:pose(d*.33,1.35+Math.abs(d)*.16,d*48,.35),opacity:0,easing:'ease-out'},
    {offset:.19,transform:fan,opacity:1},
    {offset:.23,transform:fan}
   ];
   if(n<0){
    frames.push({offset:.46,transform:pose((j%2?1:-1)*(.3+j*.03),-.06,j%2?24:-24,.66),opacity:.26});
   }else{
    let x=m*.148,y=m*m*.012,angle=m*7;
    if(key==='2,2,1'||key==='3,2'||key==='fullFlush'){
     const side=n<groups[0].length?-1:1;
     frames.push({offset:.36,transform:pose(x+side*.104,side*.045,side*12),easing:'ease-in'});
     x+=side*.028;
    }else if(key==='3,1,1'){
     for(let t=0;t<4;t++){
      const a=(n+t*.45)*Math.PI*2/3;
      frames.push({offset:.27+t*.052,transform:pose(Math.sin(a)*.205,Math.cos(a)*.145,t*14-21)});
     }
    }else if(key==='4,1'||key==='5'){
     const a=n*Math.PI*2/count;
     frames.push({offset:.35,transform:pose(.42*Math.sin(a),-.39*Math.cos(a),n*36,1.15),easing:'ease-in'});
    }else if(run){
     const t=.235+n*.038;
     frames.push({offset:t,transform:fan},{offset:t+.047,transform:fan+' rotateY(90deg) translateY(-15%)'});
     if(key==='pairStraight')x+=groups[0].includes(i)?0:Math.sign(m)*.019;
    }else if(key==='2,1,1,1'||key==='pairFlush'){
     if(n<2)frames.push({offset:.32,transform:pose(x+(n?1:-1)*.24,-.04,n?18:-18),easing:'ease-in'});
    }
    frames.push({offset:.47,transform:pose(x*.82,y,angle,1.06),opacity:1},
     {offset:.56,transform:pose(x,y,angle),opacity:1});
    el.animate([{filter:'none'},{filter:'brightness(1.6) drop-shadow(0 0 .026em var(--glow))'},{filter:'drop-shadow(0 0 .012em var(--glow))'}],
     {delay:ms*.31,duration:ms*.32,fill:'forwards'});
   }
   const rest=frames.at(-1);
   frames.push({...rest,offset:1});
   el.animate(short?frames.slice(-1):frames,{duration:ms,fill:'both'});
  });
 }
 function burst(stage,tier,width,life){
  const hits=stage.parentNode.dataset.rank==='2,2,1'?[.32,.68]:[.5];
  for(const at of hits){
   const hit=add(stage,'rf-hit');
   hit.style.left=at*100+'%';
   hit.animate([{backgroundPosition:'0% 0'},{backgroundPosition:'100% 0'}],
    {duration:life*.54,easing:'steps(7,end)'}).onfinish=()=>hit.remove();
  }
  const stars=[6,12,20,32][tier];
  for(let i=0;i<stars;i++){
   const angle=i*2.4,dist=width*(.36+.38*(i%5)/4);
   window.stdJuice?.particle('star-06',width/2,width/2,width*(.035+.012*(i%4)),i%2?'#fffacc':'var(--glow)',[
    {s:.2},{t:.45,dx:Math.cos(angle)*dist*.77,dy:Math.sin(angle)*dist*.77,s:1.3,r:90},
    {dx:Math.cos(angle)*dist,dy:Math.sin(angle)*dist+width*.09,s:.3,r:180,o:0}
   ],life,undefined,60,stage);
  }
 }
 let cancel,previous;
 function show(key,still,hand=player?.hand,bonus=RANK[key]?.[1]){
  if(still||!Object.hasOwn(ranks,key)||hand?.length!==5||!player||document.hidden||
    (navigator.webdriver&&!window.stdRankFxInTest)||matchMedia('(prefers-reduced-motion:reduce)').matches||
    document.querySelector('.stdCine'))return false;
  cancel?.();
  const owner=player,now=performance.now();
  const short=previous?.owner===owner&&(previous.key===key||now-previous.time<2200);
  previous={owner,key,time:now};
  const [tier,color]=ranks[key],size=short?0:tier;
  const ms=short?480:[600,1000,1400,2000][tier],full=size===3;
  const width=Math.min(innerWidth*.95,innerHeight*.94,820)*[.66,.81,.93,1][size];
  const root=add(document.body,'rfx');
  root.dataset.rank=key;
  root.style.fontSize=width+'px';
  root.style.setProperty('--glow',color);
  root.style.background=`radial-gradient(ellipse at 50% 43%,${color}44,#120a28${['77','aa','db','fa'][size]} 78%)`;
  root.setAttribute('aria-hidden','true');
  let frame,release,impactTimer,endTimer,resumeTimer;
  const sounds=[];
  const finish=(skip=false)=>{
   clearTimeout(impactTimer);
   clearTimeout(endTimer);
   clearTimeout(resumeTimer);
   cancelAnimationFrame(frame);
   if(skip)sounds.forEach(a=>a?.pause());
   release?.();
   root.remove();
   cancel=null;
  };
  cancel=()=>finish(true);
  endTimer=setTimeout(finish,ms);
  if(full){
   root.style.pointerEvents='auto';
   add(root,'rf-skip').textContent='탭하여 건너뛰기';
   root.addEventListener('click',cancel,{once:true});
   release=window.stdHoldRank?.(owner);
  }
  root.animate([{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.89},{opacity:0}],{duration:ms});
  if(/flush/i.test(key)){
   const edge=add(root,'rf-edge');
   edge.style.setProperty('--suit',['#50ffb8','#ff427b','#ff973c','#769cff'][INGREDIENT_SUIT[hand[0]]]);
   edge.animate(Array.from({length:41},(_,i)=>({maskImage:`conic-gradient(from ${i*9}deg,#000,transparent 28%,#000 50%,transparent 78%,#000)`})),ms);
  }
  const stage=add(root,'rf-stage');
  if(size>=2)add(stage,'rf-rays').animate([{rotate:'0deg',scale:.3},{rotate:'35deg',scale:1.1}],ms);
  cards(stage,key,hand,ms,short);
  if(key==='royal'&&!short)crown(stage,ms);
  const title=add(stage,'rf-title');
  title.style.backgroundImage='url('+(plates[size].naturalWidth?plates[size]:banner).src+')';
  const name=add(title,'','b'),value=add(title,'','span');
  name.textContent=name.dataset.text=RANK[key][0].split(' · ')[0];
  name.style.fontSize=Math.min(.134,.89/name.textContent.length)+'em';
  title.animate([{opacity:0,scale:.4},{offset:.68,opacity:1,scale:1.09},{opacity:1,scale:1}],
   {duration:ms*.2,delay:short?0:ms*.13,fill:'both'});
  const update=()=>{
   if(player!==owner||document.hidden||!document.getElementById('homeScreen')?.hidden||ended)return finish(true);
   const t=Math.max(0,Math.min(1,((performance.now()-now)/ms-.23)/.34));
   const label='피해 ×'+(1+bonus*(short?1:1-(1-t)**3)).toFixed(2).replace(/0$/,'');
   if(value.textContent!==label)value.textContent=label;
   frame=requestAnimationFrame(update);
  };
  update();
  if(!root.isConnected)return false;
  if(!short)sounds.push(sound(['flip','sweep','cutin','cutinLegend'][size],
    ['card-flip','wind-whoosh','holy-cast','epic-reveal'][size],[.24,.32,.48,.65][size]));
  impactTimer=setTimeout(()=>{
   if(!full&&!short){
    release=window.stdHoldRank?.(owner);
    resumeTimer=setTimeout(()=>{release?.();release=null},150);
   }
   sounds.push(sound(['coin','magic','impact','impactLegend'][size],
    ['coin-get','magic-impact','impact-ground','impact-cinematic'][size],[.24,.42,.65,.82][size]));
   const amp=[1.5,3,6,9][size];
   document.getElementById('field')?.animate([0,-1,.83,-.54,.32,0].map(x=>({translate:amp*x+'px '+amp*x*.45+'px'})),130+45*size);
   burst(stage,size,width,ms*.49);
  },short?55:ms*.46);
  return true;
 }
 window.stdRankFx=Object.assign(show,{keys:Object.keys(ranks),cancel:()=>cancel?.()});
})();
