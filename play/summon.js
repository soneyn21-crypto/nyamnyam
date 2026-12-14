// Shared by board attacks and the reveal. Keep all presentation state out of combat saves.
window.summonCine=(()=>{
 const lines={
  steak:'이 철권에 불맛을 새겨주마.',ramen:'한 가닥도 놓치지 않는다!',pudding:'황금빛 단맛에 무릎 꿇어라.',
  hiddenTteok:'비밀 양념, 봉인을 푼다!',tteok:'매운맛은 이제 시작이야.',grilledTteok:'두 칼에 불꽃을 두른다!',
  gJelly:'말랑해도 밀리진 않아!',gTiger:'내 발톱 앞에 갑옷은 없다.',gDragon:'흑룡의 숨결로 녹여주마.',gCloud:'내 구름 뒤에 숨어!',
  grilledFish:'바다여, 용솟음쳐라!',salmonGrill:'얼어붙은 파도를 갈라주지.',riceBowl:'풍년의 힘을 받아라!',
  tomatoSoup:'용암이 끓는 소리가 들리나?',onionRoast:'달빛 아래 꼬리를 펼쳐라.',roastCarrot:'숲의 화살은 빗나가지 않아.',
  friedEgg:'태양을 한 손에!',seaweedRoll:'검은 파도에 몸을 숨긴다.',curryStew:'황금 모래여, 검이 되어라.',
  pantry24:'붉은 갑옷에 맹세한다.',pantry27:'포자 하나면 충분하지.',bibimbap:'모든 맛을 하나로!',
  curry:'향신료의 폭풍을 일으키지.',cheese:'한번 붙으면 끝이야!',pancake:'한 장 더 뒤집어 볼까?',
  gratin:'황금빛 갑옷을 깨 보시지.',fish:'물살보다 빠르게!',ricecake:'부딪칠수록 강해진다!',
  risotto:'한 알 한 알에 힘을 담아.',salmonSushi:'물결을 타고 단칼에!',caviarToast:'검은 보석이 눈을 뜬다.',
  trufflePasta:'깊은 숲의 향을 따라와.',salmonSteak:'거센 강을 거슬러 간다!',flatbread:'바람을 가르는 한 장!',
  cheeseToast:'녹아내릴 각오는 됐나?',omelet:'황금 망토를 펼쳐라.',eggRice:'노른자처럼 빛나라!',
  kimbap:'한 줄로 쓸어주지.',soup:'한 숟갈이면 살아나!',onion:'눈물 흘릴 준비는 됐나?',
  spicyNoodles:'불길처럼 휘감아 주마.',rootRoast:'대지의 뿌리여, 일어나라.',caviarCanape:'심해의 별을 터뜨린다.',
  truffleRoast:'땅속의 보물을 지켜라.',pizza:'마지막 조각은 내 거야!',pasta:'얽힌 운명을 끊어주지.',
  sushi:'칼끝에 바다를 담았다.',bulgogi:'숯불이여, 타올라라!',burger:'겹겹이 쌓은 힘을 봐!',
  cheeseBurger:'황금 방패로 막아주지.',truffleBurger:'숲의 왕이 돌아왔다.',creamCake:'부드럽게 끝내줄게.',
  strawberryCake:'붉은 왕관은 내 거야!',weddingCake:'오늘의 주인공은 나야!',
  strawberryMilk:'분홍 물결에 올라타!',strawberryCream:'딸기 구름을 피워볼까?',butterCookie:'바삭한 한 방 간다!',
  butterPotato:'돌처럼 단단하게!',soyRice:'짭조름한 승리를 위해!',cornSoup:'황금 알갱이여, 쏟아져라!',
  cornButter:'한 알도 남기지 마!',yamLatte:'보랏빛 잠에 빠져라.',sweetFritter:'달콤한 반격이야!',
  braisedTofu:'속까지 단단히 다졌다.',mapoTofu:'혀끝까지 번개를!',cabbagePancake:'잎사귀 방패를 펼쳐라.',
  porkDumpling:'꽉 찬 힘을 터뜨린다!',cucumberRoll:'초록 돌풍을 일으켜!',chiliEgg:'불꽃을 깨고 나왔지.',
  pepperRice:'매운 한 수를 보여주마.',eggplantRice:'보랏빛 칼날을 받아라.',spinachEgg:'초록 기운이 솟는다!',
  pumpkinSoup:'호박빛으로 물들여라.',duckRice:'날개를 펼칠 시간이다.',lambOnion:'뿔끝으로 돌파한다!',
  tunaSushi:'푸른 바다를 가른다.',squidFry:'먹물 속을 조심해!',octopusRice:'여덟 방향을 한 번에!',
  crabSoup:'집게에 걸리면 끝이야.',clamNoodles:'조개껍질을 열어라!',lobsterButter:'붉은 집게로 베어주지.',
  bananaMilk:'미끄러지지 않게 조심해!',lemonFish:'짜릿한 파도가 온다!',peachCream:'복숭아 안개에 잠겨라.',
  mangoRice:'남쪽 태양을 불러낸다.',pineRice:'가시 왕관을 걸고!',melonPunch:'시원하게 터뜨려 볼까?',
  berryMuffin:'작은 열매도 폭탄이 돼!',honeyRiceCake:'꿀보다 끈질기게!',brownie:'짙은 어둠을 맛봐라.',
  coffeeLatte:'잠든 힘을 깨워라!',almondCookie:'껍질째 부숴주지.',peanutRice:'작다고 얕보지 마!',
  oliveBread:'올리브 잎에 맹세한다.',hallabongMilk:'한라의 햇살을 한 줌!',grapePunch:'보랏빛 소나기를 내려라.',
  herbMushroom:'숲의 숨결을 빌린다.',shrimpTempura:'꼬리 끝까지 바삭하게!',cheeseKimchiRice:'불길도 녹여버리겠어.',
  seaRamen:'국물에 폭풍을 담았다.',lobsterSeaRamen:'심해의 왕이 명한다!'
 };
 // Recipes with only ingredient thumbnails borrow the closest existing atlas at G5+.
 // Dedicated artwork always wins. Keep their own id for pose lookup and dialogue.
 const extras={
  ex01:['riceBowl','든든한 한 그릇이면 돼!'],
  ex02:['kimbap','노란 띠를 매고 출격!'],
  ex03:['tteok','매운 불길을 감싸주지.'],
  ex04:['grilledFish','붉은 비늘을 세워라!'],
  ex05:['tomatoSoup','붉은 태양을 깨워라.'],
  ex06:['pancake','숲의 아침을 뒤집어 볼까?'],
  ex07:['curry','하얀 폭풍을 부른다.'],
  ex08:['riceBowl','이 주먹은 풀리지 않아!'],
  ex09:['rootRoast','뿌리째 뒤집어주마.'],
  ex10:['spicyNoodles','맵게 꼬인 운명이군!'],
  ex11:['tomatoSoup','바다여, 붉게 끓어라!'],
  ex12:['ricecake','달빛처럼 부드럽게.'],
  ex13:['porkDumpling','단단히 봉해 둔 힘이다!'],
  ex14:['fish','파도를 한입에 삼킨다.'],
  ex15:['flatbread','황금빛 속을 보여주지.'],
  ex16:['cheeseToast','검은 갑옷을 두른다!'],
  ex17:['risotto','붉은 한 알도 놓치지 마.'],
  ex18:['soup','땅의 온기를 나눠줄게.'],
  ex19:['grilledTteok','한 꼬치에 꿰어주마.'],
  ex20:['roastCarrot','싱그럽게 시작할까?'],
  ex21:['seaweedRoll','해류를 휘감아라!'],
  ex22:['soup','설원의 숨결을 담아!'],
  ex23:['salmonGrill','겹겹이 밀려오는 파도다.'],
  ex24:['curry','파도를 황금으로!'],
  ex25:['salmonSteak','금빛 지느러미를 펼쳐라.'],
  ex26:['salmonSushi','아침 해를 타고 왔다!'],
  ex27:['caviarCanape','작은 진주가 해를 가린다.'],
  ex28:['rootRoast','대지에 진주를 심어라!'],
  ex29:['trufflePasta','심해의 실을 뽑아내지.'],
  ex30:['salmonSushi','검은 물결을 말아 올려라!'],
  ex31:['risotto','숲의 향기를 모은다.'],
  ex32:['omelet','숲을 품은 태양이다.'],
  ex33:['steak','숲의 철권을 받아라!'],
  ex34:['pantry27','깊은 숲의 잠을 깨워라.'],
  ex35:['pizza','한 조각에 숲을 담았다.'],
  ex36:['grilledTteok','나무 사이로 불꽃이 춤춘다.'],
  ex37:['salmonSushi','황금 물결에 길을 열어라!'],
  ex38:['caviarCanape','진주와 숲의 맹세를 걸고!'],
  ex39:['steak','왕실의 검이 여기 있다.'],
  ex40:['salmonGrill','왕관의 무게를 견뎌라!'],
  ex41:['caviarToast','흑진주여, 빛을 삼켜라.'],
  ex42:['cheese','녹아드는 숲의 마법!'],
  ex43:['caviarCanape','바다의 보석을 지켜라.'],
  ex44:['riceBowl','산과 바다를 한 솥에!'],
  ex45:['salmonSteak','별빛 아래 연회를 열자!'],
  ex46:['truffleRoast','흑룡의 만찬을 시작하지.'],
  ex47:['pudding','진주의 빛으로 지켜줄게.'],
  ex48:['bibimbap','오색 구름을 거느려라!'],
  cheeseRamen:['ramen','황금 면발을 펼쳐라!'],
  kimchiRamen:['ramen','붉은 국물이 끓는다!'],
  kimchiCheeseRamen:['ramen','매운맛을 휘감아 주지.'],
  eggRamen:['ramen','면발 위로 해가 뜬다!'],
  scallionRamen:['ramen','푸른 칼날을 뽑아라!'],
  porkRamen:['ramen','묵직하게 한 그릇 간다!'],
  shrimpRamen:['ramen','붉은 갑옷의 면무사다!'],
  abaloneRamen:['ramen','심해의 국물을 맛봐라.'],
  kimchiRice:['bibimbap','붉은 낟알이 튀어 오른다!'],
  eggKimchiRice:['eggRice','불꽃 위에 뜬 태양이다!'],
  porkKimchiRice:['bibimbap','볶아낼수록 강해진다!'],
  porkGukbap:['riceBowl','이 솥은 식지 않아!'],
  kimchiStew:['tomatoSoup','푹 익은 한 방이다!'],
  garlicPork:['bulgogi','알싸한 불맛을 새겨주지.'],
  garlicChicken:['steak','날개에 불을 붙여라!'],
  chickenRice:['riceBowl','한 그릇의 기적을 봐!'],
  chickenCurry:['curry','황금 날개로 날아오른다.'],
  potatoCurry:['curryStew','황금 대지를 울려라!'],
  chickenPotatoCurry:['curry','모래바람을 뚫고 간다!'],
  potatoSoup:['soup','따뜻한 대지의 품으로.'],
  cheesePotato:['gratin','노릇하게 구워주지!'],
  mixedJuice:['pudding','두 가지 햇살을 한 잔에!'],
  fruitSmoothie:['pudding','과일 눈보라를 일으켜!'],
  shrimpRice:['pantry24','붉은 꼬리로 쓸어주마!'],
  shrimpSushi:['pantry24','새우등에 바다를 업었다.'],
  abalonePorridge:['soup','파도가 잦아들 때까지.'],
  abaloneGarlic:['grilledFish','바위에 새긴 약속이다.'],
  mushroomSoup:['pantry27','안갯속에 포자를 풀어라.'],
  mushroomRisotto:['risotto','숲의 한 알이 깨어난다!'],
  garlicShrimp:['pantry24','알싸한 창끝을 조심해!'],
  scallionPancake:['pancake','빗소리에 맞춰 베어라.'],
  kimchiPancake:['pancake','바삭한 불꽃을 피운다!'],
  seafoodPancake:['pancake','파도를 통째로 뒤집어!'],
  garlicBread:['flatbread','향기만으로 쓰러뜨리지.'],
  mushroomPasta:['trufflePasta','균사의 그물에 걸렸군.'],
  shrimpPasta:['pasta','붉은 실로 묶어주지!'],
  seafoodRisotto:['risotto','바다가 넘쳐흐른다!'],
  pantry18:['ramen','끝없이 이어지는 면발!'],
  pantry19:['spicyNoodles','오래 묵힌 내 힘을 봐!'],
  pantry20:['bulgogi','지글거리는 소릴 들어봐.'],
  pantry21:['steak','잿불 속에서 날아오른다!'],
  pantry22:['rootRoast','대지의 열기를 받아라.'],
  pantry23:['pudding','한 잔의 태양을 마셔봐!'],
  pantry25:['grilledFish','파도에도 끄떡없지.'],
  pantry26:['pudding','붉은 열매의 힘을 빌려줘!'],
  pantry28:['onion','초록 창을 높이 들어라.'],
  pantry29:['onionRoast','한 쪽이면 충분해!'],
 };
 function fallbackArt(id,grade){
  const alias=extras[id]?.[0];
  return grade>=5&&alias?foodEvolutionArt(alias,grade)?.replace('data-evo-species="'+alias+'"','data-evo-species="'+id+'"'):null;
 }
 const seen=new WeakMap(),previews=new WeakMap(),poses=new Map();
 const eligible=u=>!!u&&(u.grade>=5||u.id==='hiddenTteok'||!!dish(u.id).sources);
 const theme=(id,g)=>id==='hiddenTteok'?'void':dish(id).sources?'jade':g>=7?'star':g===6?'gold':'fire';
 // Atlas-local endpoints in a 100 x 100 cell, middle then final form.
 // Look up the actual illustration so recipe aliases inherit the same socket.
 // A null socket means there is no exposed weapon in that drawing.
 const tips={
  ex01:[[6,45],[6,42]],ex02:[[94,33],[87,26]],ex03:[[16,8],[14,8]],
  ex04:[[96,33],[96,20]],ex05:[[6,44],[92,34]],pancake:[[16,31],[20,37]],
  curry:[[12,41],[17,18]],riceBowl:[[94,10],null],flatbread:[[90,22],[93,10]],
  spicyNoodles:[[92,27],[92,26]],tomatoSoup:[null,null],ricecake:[[96,37],[92,36]],
  bulgogi:[[92,28],[92,27]],risotto:[[84,42],[78,24]],soup:[[12,31],[11,81]],
  grilledTteok:[[6,34],[73,28]],friedEgg:[[11,16],[68,17]],
  seaweedRoll:[[92,33],[75,56]],salmonSteak:[[95,24],[95,7]],salmonSushi:[[92,55],[88,30]],
  ex27:[[94,41],[90,12]],ex29:[[89,9],[79,8]],ex30:[[89,36],[88,39]],
  ex31:[[88,16],[83,11]],omelet:[[6,25],[28,34]],truffleRoast:[[94,30],[92,42]],
  pizza:[[15,42],[94,29]],caviarCanape:[[90,74],[96,76]],gratin:[[84,6],[14,14]],
  bibimbap:[[91,27],[19,9]],ramen:[[92,42],[90,22]],kimchiRamen:[[12,10],[16,7]],
  kimchiRice:[[14,7],[19,8]],eggRice:[[91,37],[88,29]],curryStew:[[14,20],[66,89]],
  steak:[[6,67],[8,65]],rootRoast:[[6,20],[94,22]],pudding:[[86,24],[83,15]],
  salmonGrill:[[96,73],[93,74]],grilledFish:[[95,45],[92,38]],scallionPancake:[[18,6],[12,6]],
  trufflePasta:[[90,21],[87,5]],kimbap:[[11,19],[92,23]],sushi:[[94,31],null],
  cheeseToast:[[95,22],[93,9]],pantry27:[[94,31],[92,34]],pantry24:[[96,42],[95,30]],
  burger:[[8,38],[14,35]],cheeseBurger:[[6,43],[5,55]],truffleBurger:[[5,91],[96,24]],
  strawberryCake:[[96,35],[96,26]],tteok:[[95,46],[90,15]],pasta:[[6,20],[16,24]],
  cheese:[[8,24],[13,35]],fish:[[14,13],null],onionRoast:[[90,44],[80,95]],
  caviarToast:[[94,46],[88,22]],roastCarrot:[[95,36],[93,24]],hiddenTteok:[[16,38],[31,21]]
 };
 // Species with separate pose art in art/pose/<id>-{ready,slash,finish}.webp and the minimum grade it depicts (final form).
 const POSE_ART={hiddenTteok:0,curry:6};
 function warm(id,grade=9){
  if(!Object.hasOwn(POSE_ART,id)||grade<POSE_ART[id]||poses.has(id))return;
  const frames={};poses.set(id,frames);
  for(const key of ['ready','slash','finish']){
   const img=new Image();
   img.onload=()=>{frames[key]={backgroundImage:'url("'+img.src+'")',backgroundPosition:'center',backgroundSize:'contain'}};
   img.src='art/pose/'+encodeURIComponent(id)+'-'+key+'.webp';
  }
 }
 // One rotational pivot for the artwork and the trailing edge. The local
 // arc ends exactly at the socket. Subtract the painted pixels from the foreground ribbon.
 function swing(sprite,duration){
  const atlas=sprite.style.backgroundImage.match(/evo-hq-r\d+-(\w+)\.webp/);
  const tip=tips[atlas?.[1]]?.[Number(sprite.dataset.evoForm)-1];
  const clip=globalThis.motionBank?.curves?.sword?.[0];
  if(!clip)return null;
  const side=tip?.[0]<50?-1:1;
  const {keys,hitFrame:hit}=clip;
  const angles=keys.map(k=>k[5]);
  const start=angles.indexOf(Math.min(...angles)),peak=angles.indexOf(Math.max(...angles));
  // Retarget the sampled arm angle to the entire illustration. Hit at 32%
  // matches the existing slice sound on both the short and long reveals.
  const at=i=>i<=hit ? .32*i/hit : .32+.68*(i-hit)/(keys.length-1-hit);
  const frames=keys.map((k,i)=>({offset:at(i),transform:'rotate('+side*k[5]*(tip ? .32 : .12)+'deg)'}));
  const body=sprite.animate(frames,duration);
  if(!tip)return body;
  const [x,y]=tip,dx=x-50,dy=y-50,r=Math.hypot(dx,dy);
  const angle=Math.atan2(dy,dx)*180/Math.PI;
  const trail=document.createElement('span');
  trail.className='tipTrail';trail.setAttribute('aria-hidden','true');
  const point=(radius,a)=>[50+radius*Math.cos(a),50-radius*Math.sin(a)].join(' ');
  const end=point(r,0),tail=point(r,.52);
  trail.innerHTML=`<span class="tipMask"><svg viewBox="0 0 100 100" overflow="visible">
   <g transform="rotate(${angle} 50 50) translate(0 ${side<0?100:0}) scale(1 ${side})">
    <path fill="var(--light,#ffdc77)" d="M${end} Q${point(r+8,.22)} ${tail} Q${point(r-1,.25)} ${end}"/>
    <path fill="none" stroke="white" stroke-width="1.1" d="M${tail} A${r} ${r} 0 0 1 ${end}"/>
    <circle cx="${50+r}" cy="50" r="2" fill="white"/>
   </g></svg></span>`;
  // A double-size mask permits overshoot. Center the chosen atlas cell
  // in it, with the neighbouring rows outside the socket's sweep.
  const mask=trail.firstElementChild;
  mask.style.maskImage='linear-gradient(white,white),'+sprite.style.backgroundImage;
  mask.style.maskPosition='center,50% '+(sprite.dataset.evoForm==='2'?'100%':'50%');
  sprite.after(trail);
  trail.animate(frames,duration);
  // Reveal only during forward travel. Collapse towards the tip, never
  // toward the face, while the sampled shoulder returns to neutral.
  const svg=mask.firstElementChild;
  svg.style.transformOrigin=x+'% '+y+'%';
  svg.animate([{transform:'scale(0)'},{offset:at(start),transform:'scale(0)'},
   {offset:at(hit),transform:'scale(1)'},{offset:at(peak),transform:'scale(1)'},
   {offset:at(peak+1),transform:'scale(0)'},{transform:'scale(0)'}],{duration,fill:'both'});
  body.onfinish=body.oncancel=()=>trail.remove();
  return body;
 }
 function reveal(sprite,id,grade,duration){
  if(!sprite||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(grade>=POSE_ART[id])return strike(sprite,1,-.24,id,grade,duration);
  const fx=globalThis.unitFx?.profile(id,grade);
  if(fx&&!['twin','sword','spear'].includes(fx.kind)){
   unitFx.accent(sprite.parentElement,fx,duration,grade);
   return strike(sprite,1,-.24,id,grade,duration);
  }
  if(sprite.classList.contains('guardianActor'))
   return strike(sprite,1,-.24,id,grade,duration);
  if(sprite.classList.contains('evoActor'))return swing(sprite,duration);
 }
 function strike(sprite,dx,dy,id,grade,duration=205){
  if(!sprite?.animate)return null;
  warm(id,grade);
  const frames=(Object.hasOwn(POSE_ART,id)&&grade>=POSE_ART[id]&&poses.get(id))||{},side=dx<0?-1:1,guardian=sprite.classList.contains('guardianActor');
  const hold=impactPrefs.hold ? .58 : .46;
  const keys=[[0,'ready',0],[.24,'ready',5],[.32,'slash',-6],[hold,'slash',-6],[.72,'finish',-2],[.96,'finish',0],[1,'idle',0]];
  const body=sprite.animate(deWiggle(keys.map(([offset,key,lean])=>({
   offset,transformOrigin:'50% 80%',transform:'scaleX('+side+') skewX('+lean+'deg)'
  }))),duration);
  // Step the atlas independently so a partial pose set can never pan between rows.
  let art;
  if(guardian||Object.keys(frames).length){
   const idle={backgroundImage:sprite.style.backgroundImage||'url(guardian-actions.webp)',
    backgroundPosition:sprite.style.backgroundPosition||'0% var(--actor-row)',backgroundSize:sprite.style.backgroundSize||'200% 400%'};
   art=sprite.animate(keys.map(([offset,key])=>({
    offset,easing:'steps(1,end)',...idle,...(guardian&&key==='slash'?{backgroundPositionX:'100%'}:{}),...frames[key]
   })),duration);
  }
  // The dedicated slash frames already contain the exact painted stroke.
  body.onfinish=body.oncancel=()=>art?.cancel();
  return body;
 }
 // Paint fine detail once. Only composite transforms and opacity during playback.
 function draw(scene,color){
  const ctx=scene.querySelector('canvas').getContext('2d');
  ctx.translate(300,300);
  ctx.strokeStyle=ctx.fillStyle=color;
  for(const r of [191,197,232,238,274,279]){
   ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
  }
  for(let i=0;i<120;i++){
   ctx.rotate(Math.PI/60);
   ctx.fillRect(-1,242,2,i%5?6:24);
   if(i%5)continue;
   ctx.save();ctx.translate(0,-215);ctx.rotate(Math.PI/4);
   ctx.strokeRect(-8,-8,16,16);ctx.fillRect(-3,-3,6,6);ctx.restore();
   if(i%4===0){
    ctx.beginPath();ctx.moveTo(0,190);ctx.lineTo(165,-95);ctx.stroke();
   }
  }
  const sky=scene.querySelector('.scSky').getContext('2d');
  sky.fillStyle=color;
  for(let i=0;i<380;i++){
   const x=Math.random()*960,y=Math.random()*540,r=Math.random()**4*2+.35;
   sky.globalAlpha=Math.random()*.85+.15;
   sky.beginPath();sky.arc(x,y,r,0,7);sky.fill();
   if(r>2){sky.fillRect(x-6,y,12,.7);sky.fillRect(x,y-6,.7,12)}
  }
  const bolts=scene.querySelector('.scBolt').getContext('2d');
  bolts.strokeStyle='white';bolts.shadowColor=color;bolts.shadowBlur=8;
  function bolt(x,y,toX,toY,n){
   bolts.lineWidth=n/16;bolts.beginPath();bolts.moveTo(x,y);
   for(let i=1;i<=n;i++){
    const t=i/n,px=x+(toX-x)*t+(Math.random()-.5)*23,py=y+(toY-y)*t;
    bolts.lineTo(px,py);
   }
   bolts.stroke();
  }
  for(const side of [-1,1]){
   const x=480+side*300;
   bolt(x,-5,480+side*64,335,33);
   bolt(x-side*80,110,x+side*55,245,14);
  }
 }
 let current=null;
 function show(unit,cell,land,history=seen){
  const {id,grade}=unit;
  current?.finish(false);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const owner=player||document;
  if(!history.has(owner))history.set(owner,new Set());
  const short=reduced||impactPrefs.shortSummon||history.get(owner).has(id);
  history.get(owner).add(id);
  warm(id,grade);
  const duration=short?800:3000,kind=theme(id,grade);
  const scene=document.createElement('div');
  scene.className='summonScene '+kind;
  paintHandPower(scene,summonHands.get(unit));
  const fx=globalThis.unitFx?.profile(id,grade);
  if(fx){
   scene.style.setProperty('--light',fx.edge);
   scene.style.setProperty('--tone',fx.base);
   scene.style.setProperty('--dark',fx.kind==='breath'?'#1f0b15':'#211523');
   scene.style.setProperty('--wing','url(art/fx/kn/smoke-08.webp)');
  }
  scene.setAttribute('role','status');
  scene.innerHTML=`<div class="scWorld">
    <div class="scHalo"><canvas width="600" height="600"></canvas></div>
    <canvas class="scSky" width="960" height="540"></canvas>
    <div class="scWings"></div><div class="scBeam"></div>
    <canvas class="scBolt" width="960" height="440"></canvas>
    <div class="scFloor"></div>
   </div>
   <div class="scHero">${resultArt(dish(id),grade)}</div>
   <div class="scTitle"><small></small><strong></strong><span></span></div>
   <div class="scSkip">화면을 눌러 건너뛰기</div>`;
  const get=q=>scene.querySelector(q),hero=get('.scHero'),world=get('.scWorld');
  get('small').textContent=kind==='jade'?'★'+grade:({void:'히든',star:'신화',fire:'영웅',gold:'전설'})[kind]+'   ·   ★'+grade;
  get('strong').textContent=foodMonsterName(id,grade);
  get('.scTitle span').textContent=kind==='jade'?'':'“'+(lines[id]||extras[id]?.[1]||foodMonsterName(id,grade)+'의 힘을 보여주지!')+'”';
  const timers=[];
  let landingFade;
  function finish(landing=true){
   if(current?.scene!==scene)return;
   current=null;
   timers.forEach(clearTimeout);
   landingFade?.cancel();
   document.removeEventListener('keydown',skip,true);
   scene.remove();
   if(landing)land?.();
  }
  function skip(e){e.preventDefault();e.stopPropagation();finish()}
  scene.addEventListener('pointerdown',skip);
  scene.addEventListener('click',skip);
  document.addEventListener('keydown',skip,true);
  document.body.append(scene);
  current={scene,finish};
  const at=(ms,fn)=>timers.push(setTimeout(fn,ms));
  at(duration,()=>finish());
  globalThis.combatAudio?.play('legend',grade);
  const color=getComputedStyle(scene).getPropertyValue('--light').trim();
  draw(scene,color);
  const animate=(el,frames,ms=duration,delay=0)=>el.animate(frames,{duration:ms,delay,fill:'both'});
  animate(scene,[{opacity:0},{offset:.08,opacity:1},{offset:.94,opacity:1},{opacity:0}]);
  if(reduced){get('.scBolt').hidden=true;get('.scBeam').hidden=true;return}
  const target=cell?.querySelector('.food .piece');
  const rect=(target||cell)?.getBoundingClientRect();
  if(land&&target)landingFade=animate(target,[{opacity:1},{offset:.15,opacity:0},{offset:.94,opacity:0},{opacity:1}]);
  const dest=rect?.width?rect:null;
  const x=dest?dest.left+dest.width/2-innerWidth/2:0;
  const y=dest?dest.top+dest.height/2-innerHeight*.42:innerHeight*.29;
  const size=dest?dest.width/hero.offsetWidth:.15;
  animate(world,[{opacity:1},{offset:.82,opacity:1},{opacity:0}]);
  // Spread the mirrored background ornaments during the strike.
  animate(get('.scWings'),[{transform:'scale(.96)'},{offset:.3,transform:'scale(1.16)'},
   {offset:.58,transform:'scale(1.16)'},{transform:'scale(1)'}]);
  animate(get('.scSky'),[{translate:'0 0'},{translate:'0 -16%'}]);
  animate(get('.scHalo canvas'),[{rotate:'0deg'},{rotate:'36deg'}]);
  animate(get('.scHalo'),[{scale:'.32',opacity:0},{offset:.16,scale:'1',opacity:1},{scale:'1.15',opacity:.65}]);
  animate(get('.scBeam'),[{opacity:0},{offset:.1,opacity:0,scale:'.1 1'},{offset:.2,opacity:1,scale:'1 1'},{offset:.36,opacity:.35},{opacity:0}]);
  animate(get('.scBolt'),[{opacity:0},{offset:.13,opacity:0},{offset:.16,opacity:1},{offset:.2,opacity:.12},
   {offset:.23,opacity:1},{offset:.31,opacity:0},{opacity:0}]);
  animate(hero,[{opacity:0,transform:'translateY(45%)'},{offset:short ? .03:.16,opacity:0},
   {offset:short ? .18:.33,opacity:1,transform:'translateY(-4%)'},
   {offset:.39,transform:'none'},{offset:.83,transform:'none',easing:'cubic-bezier(.45,0,.6,1)'},
   {offset:.975,transform:'translate('+x+'px,'+y+'px) scale('+size+')',opacity:1},
   {transform:'translate('+x+'px,'+y+'px) scale('+size+')',opacity:0}]);
  animate(get('.scTitle'),[{opacity:0},{offset:short ? .13:.48,opacity:0,translate:'0 15%'},
   {offset:short ? .24:.55,opacity:1,translate:'0 0'},{offset:.82,opacity:1},{offset:.89,opacity:0},{opacity:0}]);
  at(short?110:1040,()=>{
   reveal(hero.firstElementChild,id,grade,short?260:640);
  });
  at(short?194:1245,()=>{
   globalThis.combatAudio?.play('hit',grade,combatAudio.profile({id,grade}),'',true);
   if(impactPrefs.camera)animate(world,[{translate:'0 0'},{translate:'-5px 2px'},{translate:'4px -2px'},{translate:'-2px 1px'},{translate:'0 0'}],145);
   if(impactPrefs.flash)animate(get('.scFloor'),[{opacity:1,scale:'1.45'},{opacity:.65,scale:'1'}],250);
   if(impactPrefs.arrivalHaptic&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(45);
  });
 }
 window.stdSummonTest=(id,grade=6)=>{
  if(typeof id!=='string'||!Number.isInteger(grade)||grade<1||grade>9||(!Object.hasOwn(lines,id)&&!Object.hasOwn(extras,id))||!eligible({id,grade}))return false;
  const i=player?.board.findIndex(u=>u?.id===id)??-1;
  show({id,grade},document.getElementById('grid')?.children[i<0?7:i],null,previews);
  return true;
 };
 function weaponTip(sprite,id,grade){
  const atlas=sprite.style.backgroundImage.match(/evo-hq-r\d+-(\w+)\.webp/);
  return (tips[atlas?.[1]]||tips[id])?.[grade>=6?1:0];
 }
 return {weaponTip,hasPose:(id,grade)=>grade>=POSE_ART[id],eligible,strike,reveal,show,fallbackArt,get active(){return !!current},cancel(){current?.finish(false)}};
})();
