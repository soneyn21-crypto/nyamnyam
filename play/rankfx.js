// Wall-clock choreography. Each frame is composed once, then animated only by
// transform and opacity. The captured hand can already have been cooked.
(() => {
 const cue=(scene,ms,tint,shake,hold,intro,hit)=>({scene,ms,tint,shake,hold,intro,hit});
 const ranks={
  '1,1,1,1,1':cue('high',600,'#ffe39e',0,0,'card-flip','coin-get'),
  fourStep:cue('steps',720,'#85cfff',1,15,'wind-whoosh','coin-get'),
  '2,1,1,1':cue('pair',800,'#5af7ae',1.5,24,'card-flip','coin-collect'),
  '2,2,1':cue('two',940,'#38f6ef',2,32,'card-flip','level-up'),
  straight:cue('run',1040,'#36deff',2.5,40,'wind-whoosh','spear-stab'),
  pairStraight:cue('rails',1120,'#42ffcd',3,45,'arrow-volley','magic-grand'),
  '3,1,1':cue('trio',1200,'#669aff',3.5,50,'wind-long','ice-grand'),
  flush:cue('vortex',1300,'#cf83ff',4,55,'water-magic','magic-grand'),
  pairFlush:cue('wings',1420,'#ff86d2',4.5,60,'magic-grand','level-up'),
  '3,2':cue('house',1550,'#ff9c3c',5,70,'wind-long','impact-ground'),
  fullFlush:cue('seal',1680,'#ff577e',6,80,'water-magic','holy-grand'),
  '4,1':cue('quad',1820,'#ff6536',7,90,'cannon-2','rock-smash'),
  straightFlush:cue('slash',2100,'#b57aff',8,105,'wind-long','sword-slice-heavy'),
  '5':cue('nova',2300,'#ffad21',9,120,'legend','explosion-deep'),
  royal:cue('royal',2500,'#ffce3d',10,140,'holy-grand','victory-fanfare')
 };
 const logos={
  '1,1,1,1,1':'단품',fourStep:'미니 코스','2,1,1,1':'페어링','2,2,1':'더블 페어링',
  straight:'코스',pairStraight:'페어링 코스','3,1,1':'삼합',
  flush:'일미',pairFlush:'페어링 일미','3,2':'정찬',fullFlush:'정찬 일미',
  '4,1':'사대진미',straightFlush:'풀코스','5':'한상차림',royal:'수라상'
 };
 const style=document.createElement('style');
 style.textContent=`
 .rfx{position:fixed;inset:0;overflow:hidden;z-index:1100;font:normal 1em Kitchen,sans-serif;isolation:isolate;touch-action:none;cursor:pointer;background:radial-gradient(ellipse at 50% 38%,var(--tint) 0%,#211437ec 46%,#08091bed 99%)}
 .rfx *{box-sizing:border-box;pointer-events:none}
 .rfx .rf-stage,.rfx .rf-stage>*{position:absolute;left:50%;top:50%;translate:-50% -50%}
 .rfx .rf-stage{width:1em;height:1em;top:35%}
 .rfx .rf-rays{width:3.2em;height:3.2em;background:repeating-conic-gradient(#fff9ca80,transparent 4deg,transparent 14deg,var(--tint) 16deg,transparent 17deg,transparent 30deg);mask-image:radial-gradient(#000,transparent 68%)}
 .rfx .rf-card{width:.175em;height:.242em;border-radius:.019em;background:linear-gradient(125deg,#fff8d7,#fffefa 43%,#ffdf95);border:.006em solid #ffefb6;box-shadow:inset 0 0 0 .004em #bc7c38,0 .009em 0 #57223e,0 .018em .03em #180826ad,0 0 .033em var(--tint)}
 .rfx .rf-card:before{content:'';position:absolute;inset:.011em;border:.0025em solid #dcac5d;border-radius:.006em}
 .rfx .rf-card strong{position:absolute;top:7%;left:12%;font:900 .042em/1 Kitchen,sans-serif;white-space:nowrap}
 .rfx .rf-art{position:absolute;top:28%;left:10%;width:80%;height:58%;display:grid;place-items:center}
 .rfx .rf-art>*{display:block;width:100%!important;height:100%!important}
 .rfx .rf-stage.rf-paired{left:34%}
 .rfx .rf-unit{position:absolute;left:78%;top:46%;translate:-50% -50%;width:.52em;display:grid;justify-items:center;text-align:center;isolation:isolate}
 .rfx .rf-unit:before{content:'';position:absolute;inset:-8%;z-index:-1;background:radial-gradient(ellipse,var(--tint),transparent 68%);opacity:.72}
 .rfx .rf-unit .piece{width:.46em!important;height:.46em!important;filter:drop-shadow(0 .018em .012em #10091999)}
 .rfx .rf-unit strong{font:900 clamp(12px,.047em,30px)/1.3 Kitchen,sans-serif;color:#fff5d4;padding:.25em .65em;border:1px solid var(--tint);background:#1b132deb;border-radius:.55em;word-break:keep-all;max-width:100%}
 .rfx .rf-title{width:1em;height:.32em;top:88%;text-align:center;white-space:nowrap;z-index:12;background:linear-gradient(90deg,transparent,#140b32c9 25% 75%,transparent)}
 .rfx .rf-title b,.rfx .rf-title span{width:max-content;white-space:nowrap!important;position:absolute;left:50%;top:29%;translate:-50% -50%;line-height:1.2;paint-order:stroke fill;-webkit-text-stroke:.135em #230d2b;filter:drop-shadow(0 .055em 0 #130625) drop-shadow(0 0 .065em #16091daa);color:#230d2b}
 .rfx .rf-title b:after,.rfx .rf-title span:after{content:attr(data-text);position:absolute;inset:0;background:linear-gradient(white 18%,#fffbd6 38%,var(--tint) 82%);background-clip:text;color:transparent;-webkit-text-stroke:0}
 .rfx .rf-title span{top:74%;font-size:.111em;font-weight:900;--tint:#ffbc2f}
 .rfx .rf-title:before,.rfx .rf-title:after{content:'';position:absolute;width:.198em;top:74%;height:.016em;left:0;background:linear-gradient(90deg,transparent,#fff6bf,var(--tint));clip-path:polygon(0 50%,88% 32%,94% 0,100% 50%,94% 100%,88% 68%)}
 .rfx .rf-title:after{left:auto;right:0;transform:scaleX(-1)}
 .rfx .rf-skip{position:absolute;bottom:3%;left:50%;translate:-50%;font:16px Kitchen,sans-serif;color:#fff5cd;text-shadow:0 2px 4px #000}
 .rfx .rf-beam{width:150vw;height:.095em;background:linear-gradient(transparent,var(--tint) 43%,#fff 48% 52%,var(--tint) 57%,transparent);mix-blend-mode:screen}
 .rfx .rf-cut{width:130vw;height:.22em;background:linear-gradient(90deg,transparent,#100921 28% 72%,transparent);border-block:.006em solid var(--tint);display:grid;place-items:center}
 @font-face{font-family:TitanOne;src:url(fonts/TitanOne-Regular.ttf) format('truetype');font-display:swap}
 .rfx .rf-title b,.stdCine .cineText b.rankLogo{font-family:TitanOne,Kitchen,sans-serif;font-weight:400;letter-spacing:-.025em;transform:skew(-7deg);filter:drop-shadow(0 .065em 0 #683161) drop-shadow(0 .05em 0 #230d2b) drop-shadow(0 0 .08em #100820)}
 .rfx .rf-title b:after{background-image:linear-gradient(#fff 20%,#fff3a5 49%,#ffa730 50%,#ffdc5d 81%,#fff2b9)}
 .rfx .rf-cut b{font:400 .105em/1 TitanOne,Kitchen,sans-serif;color:#fff9dc;text-shadow:0 0 .12em var(--tint)}
 .rfx .crown{width:.267em;top:29%;filter:drop-shadow(0 0 .024em gold);z-index:9}
 .rfx .rf-star{width:.055em;height:.055em;background:radial-gradient(white 12%,#fff7ab 30%,var(--tint));clip-path:polygon(50% 0,62% 37%,100% 50%,62% 63%,50% 100%,38% 63%,0 50%,38% 37%);z-index:10}
 .rfx .rf-suit{width:.12em;height:.12em;display:grid;place-items:center;color:#fff5ca;filter:drop-shadow(0 0 .01em var(--tint))}
 .rfx .rf-suit b{font:bold .106em/1 serif}
 `;
style.textContent+=`/* A single stage for the scored ingredients and the actual summon. */
.rfx[data-rank]{
 background:radial-gradient(ellipse at 50% 28%,#1a4a50b8,transparent 70%),linear-gradient(158deg,#0e2330fa,#141023fb 75%);
 --foil:#ffe293;
}
.rfx[data-rank]:after{content:"";position:absolute;inset:2.3vmin;pointer-events:none;border:1px solid #f7cb775e;border-image:none;box-shadow:0 0 0 .6vmin #08071575,inset 0 0 6vmin #09041873;border-radius:1.8vmin}
.rfx .rf-stage{top:34%;font-size:.91em}
.rfx .rf-stage.rf-paired{left:32%}
.rfx .rf-card{background:radial-gradient(ellipse at 50% 62%,white 10%,#fff1c8 53%,#e2b87d 99%);border:.005em solid #ffefb1;box-shadow:0 0 0 .004em #9a632c,inset 0 0 0 .005em #be853e,0 .011em .005em #371619,0 .027em .046em #000a}
.rfx .rf-card:before{inset:.01em;border:.002em solid #b77a36;border-radius:.012em}
.rfx .rf-card strong{left:50%;translate:-50%;font-size:.04em;top:9%;font-weight:900}
.rfx .rf-art{height:61%;width:82%;top:29%;filter:drop-shadow(0 .006em .003em #a6693d64)}
.rfx .rf-stage .rf-title{top:91%;width:1.16em;height:.326em;background:none}
.rfx .rf-title b{font-family:Kitchen,sans-serif;letter-spacing:-.026em;transform:none;line-height:1.3;-webkit-text-stroke:.105em #28182a;filter:drop-shadow(0 .055em #64291c) drop-shadow(0 .025em .05em #000b)}
.rfx .rf-title b:after{background-image:linear-gradient(#fffff3 18%,#ffefae 48%,#ffbd64 51%,#ffdf95 76%,#fffac4);background-clip:text}
.rfx .rf-title span{font-size:.079em;top:80%;--tint:#ffd25f}
.rfx .rf-title:before,.rfx .rf-title:after{top:80%;width:.255em}
.rfx .rf-unit{left:77%;top:47%;width:.64em}
.rfx .rf-unit .piece{width:.546em!important;height:.546em!important;z-index:1;filter:drop-shadow(0 .012em .009em #070518cc)}
.rfx .rf-unit:before{inset:-10% -20% 0;background:radial-gradient(ellipse, var(--tint),transparent 68%);opacity:.55}
.rfx .rf-unit strong{font-size:clamp(13px,.053em,34px);letter-spacing:-.02em;padding:.28em 1.4em;border:0;border-radius:0;background:linear-gradient(90deg,transparent,#0b1521e0 12% 88%,transparent);text-shadow:0 .08em #301427;border-block:1px solid;border-image:linear-gradient(90deg,transparent,#e0a34f,#fff6c6,#e0a34f,transparent) 1}
.rfx .rf-halo svg{display:block;width:100%}
.rfx .rf-halo{position:absolute;top:.27em;left:50%;translate:-50% -50%;width:.615em;height:.615em;opacity:.84;z-index:-1}
.rfx .rf-skip{font-size:clamp(10px,3dvh,18px);color:#ffedc9c9;bottom:4%;letter-spacing:.06em}
.rfx .rf-rays{opacity:.25;mask-image:radial-gradient(#0006,transparent 43%)}
.rfx .rf-unit .rf-number{font-size:.033em;position:absolute;top:-2.45em;color:#ffdf9e;letter-spacing:.17em;font-weight:900}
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
 const pose=(x,y,a=0,s=1)=>`translate(${x}em,${y}em) rotate(${a}deg) scale(${s})`;
 const out='cubic-bezier(.16,.8,.3,1)';
 function animate(el,frames,duration,delay=0){
  return el.animate(frames,{duration,delay,fill:'both'});
 }
 // Positions in stage heights. Inactive kickers are set apart from scoring cards.
 function layout(scene,i){
  const d=i-2,side=i%2?1:-1;
  switch(scene){
   case 'high':return [d*.146,d*d*.025,d*13,.92];
   case 'steps':return [(i-1.5)*.185,-(i-1.5)*.061,0,.9];
   case 'pair':return [side*.097,0,side*9,1.1];
   case 'two':return [(i<2?-.245:.245)+side*.086,0,side*6,.97];
   case 'run':return [d*.19,0];
   case 'rails':return [[-.37,-.235,-.01,.19,.39][i],i<2?-.05:.035,i<2?side*7:0,.94];
   case 'trio':return [[0,-.155,.155][i],i?.064:-.119,i?-side*13:0,.94];
   case 'vortex':return [d*.177,.083-d*d*.04,-d*11,.93];
   case 'wings':return [[-.09,.09,-.31,.31,0][i],i<2?.091:i===4?-.123:-.036,i===4?0:side*(i<2?7:22),.88];
   case 'house':return [i<3?(i-1)*.164:side*.083,i<3?.102:-.1,0,.83];
   case 'seal':return [i<3?-.31+i*.126:.183+(i-3)*.147,i<3?.06:-.05,i<3?-12:12,.88];
   case 'quad':return [side*.128,i<2?-.108:.108,side*(i<2?-8:8),.86];
   case 'slash':return [d*.193,-d*.051,-12,.96];
   case 'nova':{
    const a=i*Math.PI*.4;
    return [.327*Math.sin(a),-.19*Math.cos(a),Math.sin(a)*12,.78];
   }
   case 'royal':return [d*.183,.067+d*d*.014,d*9,.98];
  }
 }
 function cards(stage,{scene,ms,hold},hand,lite){
  const groups=[...new Set(hand)].map(id=>hand.filter(n=>n===id)).sort((a,b)=>b.length-a.length);
  let order=groups.flat();
  const run=order.slice().sort((a,b)=>INGREDIENT_STEP[a]-INGREDIENT_STEP[b]);
  if(['steps','run','slash'].includes(scene))order=run;
  if(scene==='steps'){
   order=run.filter((id,i)=>!i||INGREDIENT_STEP[id]!==INGREDIENT_STEP[run[i-1]]);
   order.push(...run.filter(id=>!order.includes(id)));
  }
  if(scene==='rails')order=[...order.slice(0,2),...run.filter(id=>id!==order[0])];
  const count=({pair:2,two:4,steps:4,trio:3,quad:4})[scene]||5;
  order.forEach((id,i)=>{
   const active=i<count,side=i%2?1:-1;
   const [x,y,a=0,s=1]=active?layout(scene,i):[side*(.47+(i-count)*.071),.016,side*22,.67];
   const card=add(stage,'rf-card');
   card.dataset.ingredient=id;
   card.style.zIndex=active?i+2:1;
   add(card,'','strong').textContent=ingredientPattern(id);
   card.style.color=[1,2].includes(INGREDIENT_SUIT[id])?'#b42343':'#282043';
   const art=add(card,'rf-art');
   art.innerHTML=ingredientArt(id);
   if(!art.firstElementChild)art.style.fontSize='.105em';
   // One native atlas cell (5×5 pieces, 4×3 ingredients, pantry tiles).
   const pixels=id<30?250:128;
   art.style.maxWidth=art.style.maxHeight=pixels/(Math.max(1,window.devicePixelRatio||1)*Math.max(1,s)*1.09)+'px';
   art.style.left='50%';art.style.translate='-50% 0';
   const angle=i*Math.PI*.4;
   let from=pose(x*2,.78,a*3,.45),delay=i*.031;
   switch(scene){
    case 'high':from=pose(0,.18,0,.6);break;
    case 'pair':case 'two':case 'seal':from=pose(Math.sign(x)*1.2,y,a*5);delay=Math.floor(i/2)*.088;break;
    case 'run':case 'rails':case 'slash':from=pose(-1.35,y+.22,-44);delay=i*.043;break;
    case 'trio':case 'vortex':case 'nova':from=pose(Math.cos(angle),Math.sin(angle),180);break;
    case 'house':from=pose(x,-.86);delay=i<3?0:.144;break;
    case 'quad':from=pose(...[[0,-1],[1.4,0],[-1.4,0],[0,1],[1,.5]][i]);delay=0;break;
    case 'royal':from=pose(0,.65,0,.33);delay=Math.abs(i-2)*.05;break;
    case 'wings':from=pose(0,0,side*80,.2);break;
   }
   const dest=pose(x,y,a,s),impact=pose(x,y,a,s*1.055);
   const spin=['trio','vortex'].includes(scene);
   const start=lite?0:delay+(ms>=1500?.1:0);
   const frames=[
    {transform:lite?dest:from,opacity:0,offset:start,easing:out},
    {transform:spin&&!lite?pose(Math.sin(angle)*.3,-Math.cos(angle)*.2,63,.8):dest,opacity:active?1:.36,offset:start+.145,easing:out},
    {transform:impact,offset:.46},
    {transform:impact,offset:.46+hold/ms,easing:out},
    {transform:dest,offset:.69,opacity:active?1:.36},
    {transform:dest,offset:.87,opacity:active?1:.36,easing:'ease-in'},
    {transform:pose(x*1.15,y-.14,a,.8*s),opacity:0}
   ];
   animate(card,frames,ms);
   });
 }
 // Vector crests share the same gilt edge but have distinct silhouettes.
 const crests={
  steps:'M-390 194H-195V132H0V70H195V8H390',
  pair:'M-8 0a150 150 0 1 1 0 -1 M292 0a150 150 0 1 1 0 -1',
  two:'M-245 -190l225 190 -225 190 -225 -190Z M245 -190l225 190 -225 190 -225 -190Z',
  trio:'M0 -255L288 172H-288Z M0 -218L240 152H-240Z',
  house:'M-342 -10L0 -289L342 -10 M-295 -20V245H295V-20 M-315 -4L0 -262L315 -4',
  seal:'M0 -264Q184 -174 408 -193Q418 106 0 260Q-418 106 -408 -193Q-184 -174 0 -264Z',
  nova:'M0 -237L233 196L-380 -73H380L-233 196Z',
  wings:[-1,1].map(s=>[0,1,2,3].map(i=>
   `M0 98Q${s*310} ${-188+i*89} ${s*(582-i*50)} ${-228+i*103}Q${s*470} ${-31+i*68} 0 140`).join('')).join('')
 };
 function emblem(stage,path){
  const node=add(stage,'rf-emblem');
  node.style.cssText='width:1.3em;height:.65em;filter:drop-shadow(0 0 .012em var(--tint))';
  node.innerHTML=`<svg style="display:block" width="100%" height="100%" viewBox="-650 -325 1300 650" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${path}" stroke="var(--tint)" stroke-width="21"/><path d="${path}" stroke="#fff9cc" stroke-width="6"/></svg>`;
  return node;
 }
 function spectacle(stage,{scene,ms,shake},suit){
  const top=shake>=8;
  const rays=add(stage,'rf-rays');
  animate(rays,[{transform:'rotate(-24deg) scale(.25)',opacity:0},{offset:.46,opacity:.76},{transform:'rotate(21deg) scale(1.2)',opacity:.14}],ms);
  if(crests[scene]){
   animate(emblem(stage,crests[scene]),[
    {transform:'scale(.36)',opacity:0,easing:out},{offset:.32,transform:'scale(1.04)',opacity:1},{transform:'scale(1)',opacity:.55}
   ],ms*.62,ms*.29);
  }
  // Drawn effects: start, hit, scatter. Six pictures per sheet, never a stretched bar.
  function drawn(name,{x=0,y=0,w=1.6,angle=0,flip=1,turn=1,at=.3,span=.44,z=10,hue=0,alpha=1,wide=false}={}){
   // wide: laid over the whole screen instead of the card half, so nothing is cut at the middle.
   const node=add(wide?stage.parentNode:stage,'rf-drawn'),ratio=name==='run'?.572:.8435;
   node.style.cssText=`width:${w}em;height:${w*ratio}em;background:url(art/fx/rank/${name}.webp?v=2) 0 0/600% 100% no-repeat;z-index:${z};${wide?'position:absolute;left:50%;top:46%;translate:-50% -50%;':''}${hue?`filter:hue-rotate(${hue}deg);`:''}`;
   const place=`translate(${x}em,${y}em) rotate(${angle}deg) scale(${turn},${flip})`,cuts=[0,.13,.25,.46,.64,.82];
   animate(node,[{opacity:0,transform:place,backgroundPosition:'0% 0',easing:'steps(1,end)'},
    ...cuts.map((o,i)=>({offset:Math.max(.001,o),opacity:i===5?alpha*.7:alpha,transform:place,backgroundPosition:i*20+'% 0',easing:'steps(1,end)'})),
    {opacity:0,transform:place,backgroundPosition:'100% 0'}],ms*span,ms*at);
  }
  if(scene==='rails'){drawn('run',{y:.15,w:1.45,at:.24,z:0});drawn('run',{y:-.17,w:1.25,at:.31,z:0,flip:-1})}
  if(scene==='run')drawn('run',{w:1.7,at:.26,z:0});
  if(scene==='slash'){
   // The cards ride in on the stream, one cut splits the whole screen, a second answers it, embers settle.
   drawn('run',{y:.1,w:1.75,angle:-10,at:.08,span:.34,z:0,hue:95});
   drawn('slash',{w:3,angle:14,at:.27,span:.42,z:6,wide:true});
   drawn('slash',{w:2.5,angle:-12,turn:-1,at:.38,span:.4,z:5,wide:true,hue:-35,alpha:.9});
   drawn('burst',{x:stage.classList.contains('rf-paired')?.47:0,y:-.03,w:1.25,at:.42,span:.46,z:0,wide:true,hue:235});
  }
  if(scene==='nova'){drawn('burst',{y:-.09,w:1.28,at:.3,span:.56,z:0});drawn('run',{y:.2,w:1.5,at:.42,span:.4,z:0})}
  if(scene==='quad')drawn('burst',{y:-.04,w:1.12,at:.34,span:.5,z:0,hue:-18});
  if(scene==='royal'){
   crown(stage,ms);
   drawn('burst',{y:-.1,w:1.55,at:.28,span:.62,z:0});
   drawn('slash',{w:1.9,at:.38,span:.42,z:1,alpha:.8});
  }
  if(['vortex','wings','seal'].includes(scene)){
   const orbit=scene==='vortex';
   for(let i=0;i<(orbit?10:6);i++){
    const node=add(stage,'rf-suit');
    add(node,'','b').textContent=suit;
    const frames=Array.from({length:13},(_,j)=>{
     const t=j/12,a=i*.628+t*4.8,r=.85*(1-t);
     const x=orbit?r*Math.sin(a):(i%2?1:-1)*(.435+.054*Math.floor(i/2))*t;
     const y=orbit?r*.5*Math.cos(a):(.14-.16*Math.floor(i/2))*t;
     return {transform:pose(x,y,0,.7+t*.36),opacity:Math.min(1,t*5)};
    });
    animate(node,frames,ms*.38,ms*.08);
   }
   const crest=add(stage,'rf-suit');
   add(crest,'','b').textContent=suit;
   crest.style.zIndex=9;
   animate(crest,[{transform:'scale(.25)',opacity:0,easing:out},{offset:.28,transform:'scale(2.1)',opacity:1},{transform:'scale(4.6)',opacity:0}],ms*.29,ms*.39);
  }
  if(top&&impactPrefs.flash){
   const flare=add(stage.parentNode,'rf-flare');
   flare.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,#fffbe6 8%,#fff3b9b0 34%,#fff3b900 78%);z-index:7';
   animate(flare,[{opacity:0},{offset:.19,opacity:.8},{opacity:0}],260,ms*(scene==='slash'?.355:.45));
  }
  for(let i=0;i<8+shake*3;i++){
   const a=i*2.4,r=(top?1.35:.69)*(.47+i%7*.103);
   const x=Math.cos(a)*r,y=Math.sin(a)*r*.67;
   animate(add(stage,'rf-star'),[
    {transform:pose(0,0,0,.12),opacity:0,easing:out},
    {offset:.33,transform:pose(x*.72,y*.72,90,.5+i%4*.27),opacity:1},
    {transform:pose(x,y+.12,185,.15),opacity:0}
   ],ms*.48,ms*(.36+i%5*.034));
  }
 }
 function sound(key){
  const scene=ranks[key]?.scene;
  if(scene&&scene!=='high')window.combatAudio?.accent?.('rank-'+scene);
 }
 let cancel;
 // A player can cook before the last reel stops. Keep only the exact hand's outcome.
 const cooked=new WeakMap();
 function recordCook(hand,u){if(hand&&u)cooked.set(hand,{id:u.id,grade:u.grade,roster:window.art53?.resolve(u.id)})}
 function outcome(hand){
  if(cooked.has(hand))return cooked.get(hand);
  if(player?.hand!==hand||!activeRecipe)return;
  // The very unit that will stand on the board, joins included.
  const {id,grade}=cookOutcome(player,activeRecipe);return {id,grade};
 }
 function show(key,still,hand=player?.hand,bonus=RANK[key]?.[1],unit){
  if(!Object.hasOwn(ranks,key)||hand?.length!==5||!player||document.hidden||ended||
    !document.getElementById('homeScreen')?.hidden||(navigator.webdriver&&!window.stdRankFxInTest)||
    document.querySelector('.stdCine'))return false;
  cancel?.();
  sound(key);
  const owner=player,spec=ranks[key],{scene,tint,shake,intro,hit}=spec;
  const reducedMotion=still||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lite=reducedMotion||!impactPrefs.sprites||!enhancedFeedback();
  const ms=lite?600:spec.ms;
  const root=add(document.body,'rfx');
  const feast=window.nyamWardrobe?.active?.mark===5&&(key==='royal'||key==='straightFlush');
  if(feast)root.classList.add('feast47');
  root.dataset.rank=key;
  root.style.fontSize=Math.min(innerWidth*.76,innerHeight*.97,750)*(lite?.82:.84+shake*.016)+'px';
  paintHandPower(root,key);
  root.style.setProperty('--tint',handColors[handPower[key]]||tint);
  root.setAttribute('aria-hidden','true');
  let frame,release,impactTimer,endTimer,vibrating=false;
  function finish(){
   if(cancel!==finish)return;
   cancel=null;
   document.removeEventListener('visibilitychange',finish);
   clearTimeout(impactTimer);
   clearTimeout(endTimer);
   cancelAnimationFrame(frame);
   if(vibrating)vibrateSafe(0);
   release?.();
   root.remove();
  }
  cancel=finish;
  endTimer=setTimeout(finish,ms);
  root.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();finish()});
  root.addEventListener('click',finish);
  document.addEventListener('visibilitychange',finish,{once:true});
  release=window.stdHoldRank?.(owner);
  const stage=add(root,'rf-stage');
  if(feast&&!lite&&!window.stdPower?.low){
   animate(stage,[{transform:'translateY(18%) scale(.75)',opacity:0},{offset:.44,transform:'translateY(-2%) scale(1.045)',opacity:1},{transform:'none'}],ms*.39);
  }
  const roster=unit&&(unit.roster||window.art53?.resolve(unit.id))
  const portrait=roster&&art53.draw(roster,unit.grade,true);
  if(portrait){
   if(innerWidth<innerHeight*1.46)root.style.fontSize=innerWidth*.53+'px';
   stage.classList.add('rf-paired');
   const figure=add(root,'rf-unit');
   figure.innerHTML=portrait;
   art53.focusArt(figure.firstElementChild);
   const halo=add(figure,'rf-halo');
   halo.innerHTML='<svg viewBox="-160 -160 320 320" fill="none" stroke="#e6b86e"><circle r="139" stroke-width="1.6"/><circle r="132" stroke-dasharray="1 4"/><circle r="125" stroke-opacity=".5"/>'+
    Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+')"><path d="M-32 -135Q-10 -137 0 -156Q10 -137 32 -135L0 -127Z" fill="#172339"/><path d="M0 -149L5 -140L0 -131L-5 -140Z" fill="var(--tint)"/><path d="M-11 -134L0 -111L11 -134"/></g>').join('')+'</svg>';
   add(figure,'rf-number','small').textContent='◆  NO. '+roster.slice(1)+'  ◆';
   if(!lite)animate(halo,[{transform:'rotate(-33deg) scale(.63)'},{transform:'rotate(12deg) scale(1)'}],ms*.69,ms*.14);
   add(figure,'','strong').textContent='★'+unit.grade+' '+nyamSys.byId[roster].name;
   if(!lite)animate(figure,[{opacity:0,transform:'translateX(12%) scale(.8)'},
    {opacity:1,transform:'scale(1.05)',offset:.65},{opacity:1,transform:'none'}],ms*(scene==='slash'?.2:.28),ms*(scene==='slash'?.4:.28));
  }
  const name=RANK[key]?.[0].split(' · ')[0]||logos[key];
  if(!lite){
   spectacle(stage,spec,['♣','♥','♦','♠'][INGREDIENT_SUIT[hand[0]]]);
  }
  cards(stage,{scene,ms,hold:impactPrefs.hold&&!lite?spec.hold:0},hand,lite);
  const title=add(stage,'rf-title');
  const label=add(title,'','b'),value=add(title,'','span');
  label.textContent=label.dataset.text=name;
  label.style.fontSize=Math.min(.132,1.13/name.length)+'em';
  value.textContent=value.dataset.text='공격 +'+Math.round(bonus*100)+'%';
  if(!lite){
   add(root,'rf-skip').textContent='탭하여 건너뛰기';
   animate(title,[{transform:'translateY(24%) scale(.62)',opacity:0,easing:out},
    {offset:.62,transform:'scale(1.08)',opacity:1},{transform:'none',opacity:1}],ms*.21,ms*.27);
   animate(value,[{transform:'scale(.28)',opacity:0,easing:out},{offset:.57,transform:'scale(1.12)',opacity:1},{transform:'none',opacity:1}],ms*.16,ms*.42);
   if(impactPrefs.camera&&shake){
    animate(stage,[0,-1,.83,-.54,.32,0].map(n=>({transform:`translate(${n*shake}px,${n*shake*.45}px)`})),130+shake*13,ms*.46);
   }
   animate(root,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.87},{opacity:0}],ms);
   window.combatAudio?.play(intro,Math.ceil(shake));
   impactTimer=setTimeout(()=>{
    window.combatAudio?.play(hit,Math.ceil(shake));
    if(scene==='slash')window.combatAudio?.play('jackpot',8);
    if(impactPrefs.arrivalHaptic&&shake>=5){
     vibrating=true;
     vibrateSafe(shake>=8?[25,38,shake*7]:shake*6);
    }
   },ms*.46);
  }else if(reducedMotion){
   for(const anim of stage.getAnimations({subtree:true})){anim.pause();anim.currentTime=ms*.73}
  }
  function update(){
   if(player!==owner||document.hidden||!document.getElementById('homeScreen')?.hidden||ended||!root.isConnected)return finish();
   frame=requestAnimationFrame(update);
  }
  update();
  return true;
 }
 // Ready before the first hand, so no effect starts on a blank frame.
 setTimeout(()=>{for(const n of ['slash','run','burst']){const im=new Image();im.src='art/fx/rank/'+n+'.webp?v=2';im.decode?.().catch(()=>{})}},4000);
 window.stdRankFx=Object.assign(show,{sound,recordCook,outcome,keys:Object.keys(ranks),
  logo:hand=>logos[Object.keys(logos).find(key=>RANK[key][0].split(' · ')[0]===hand)],
  cancel:()=>cancel?.()});
})();
