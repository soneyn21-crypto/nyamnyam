// Authored ranges, then stable variation by recipe ID. Never consume game RNG.
(()=>{
 const rows={
  thermidor:"claw R",pekingDuck:"gust G",blackRisotto:"charge G",wagyu:"charge R",
  blini:"dart D",bouillabaisse:"gust B",bisqueRamen:"breath Y",imperialSoup:"breath O",
  lambCrown:"charge G",porcini:"blunt Y",tunaRose:"twin R",goldCrab:"claw Y",
  abaloneMoon:"spirit P",foieOpera:"magic W",azureDragon:"breath B",scarletPearl:"magic R",
  gJelly:"spirit P",
  gTiger:"claw I",
  gDragon:"breath D",
  gCloud:"charge W",
  ex01:"sword B",
  ex02:"magic G",
  ex03:"spear R",
  ex04:"dart I",
  ex05:"blunt R",
  ex06:"magic Y",
  ex07:"blunt Y",
  ex08:"magic/spirit W",
  ex09:"blunt G",
  ex10:"spirit R",
  ex11:"charge R",
  ex12:"magic W",
  ex13:"blunt/fist B",
  ex14:"blunt/fist W",
  ex15:"blunt Y",
  ex16:"blunt Y",
  ex17:"magic Y",
  ex18:"magic/gust G",
  ex19:"twin/spirit R",
  ex20:"blunt/charge O",
  ex21:"sword S",
  ex22:"magic/gust S",
  ex23:"magic S",
  ex24:"blunt S",
  ex25:"spear S",
  ex26:"magic S",
  ex27:"magic V",
  ex28:"blunt D",
  ex29:"magic V",
  ex30:"magic W",
  ex31:"magic V",
  ex32:"blunt/spirit B",
  ex33:"sword D",
  ex34:"magic/gust D",
  ex35:"blunt/spirit D",
  ex36:"twin/spirit D",
  ex37:"magic Y",
  ex38:"bow S",
  ex39:"sword Y",
  ex40:"magic Y",
  ex41:"sword D",
  ex42:"blunt Y",
  ex43:"magic S",
  ex44:"magic/spirit V",
  ex45:"sword S",
  ex46:"breath D",
  ex47:"charge W",
  ex48:"magic/cannon Y",
  ramen:"sword/fist R",
  cheeseRamen:"sword/fist Y",
  kimchiRamen:"spear/spirit R",
  kimchiCheeseRamen:"sword/fist R",
  eggRamen:"sword/fist Y",
  scallionRamen:"sword/fist G",
  porkRamen:"sword/fist B",
  shrimpRamen:"sword/fist S",
  abaloneRamen:"sword/fist B",
  kimchiRice:"blunt/magic R",
  eggKimchiRice:"blunt/spirit Y",
  porkKimchiRice:"blunt/spirit B",
  porkGukbap:"blunt/sword W",
  kimchiStew:"charge R",
  garlicPork:"blunt/fist B",
  garlicChicken:"fist B",
  chickenRice:"magic/spirit Y",
  chickenCurry:"blunt Y",
  potatoCurry:"blunt Y",
  chickenPotatoCurry:"blunt Y",
  potatoSoup:"magic/gust W",
  cheesePotato:"magic Y",
  mixedJuice:"magic O",
  fruitSmoothie:"magic O",
  shrimpRice:"blunt/spirit S",
  shrimpSushi:"magic S",
  abalonePorridge:"magic/gust Y",
  abaloneGarlic:"frost/frost W",
  mushroomSoup:"magic/gust G",
  mushroomRisotto:"magic G",
  garlicShrimp:"gust/breath S",
  scallionPancake:"magic R",
  kimchiPancake:"blunt R",
  seafoodPancake:"blunt B",
  garlicBread:"blunt Y",
  mushroomPasta:"spear W",
  shrimpPasta:"spear R",
  seafoodRisotto:"magic S",
  strawberryMilk:"magic P",
  strawberryCream:"magic P",
  butterCookie:"blunt Y",
  butterPotato:"magic Y",
  soyRice:"magic/spirit W",
  cornSoup:"magic/gust Y",
  cornButter:"magic Y",
  yamLatte:"magic V",
  sweetFritter:"magic V",
  braisedTofu:"blunt/sword B",
  mapoTofu:"spirit R",
  cabbagePancake:"blunt G",
  porkDumpling:"blunt/fist G",
  cucumberRoll:"sword G",
  chiliEgg:"blunt/charge R",
  pepperRice:"blunt/spirit Y",
  eggplantRice:"magic V",
  spinachEgg:"blunt/spirit G",
  pumpkinSoup:"magic/gust Y",
  duckRice:"magic/spirit B",
  lambOnion:"fist B",
  tunaSushi:"twin/gust O",
  squidFry:"gust/breath V",
  octopusRice:"magic/spirit V",
  crabSoup:"charge S",
  clamNoodles:"sword/fist B",
  lobsterButter:"spear B",
  bananaMilk:"magic Y",
  lemonFish:"gust/breath B",
  peachCream:"magic P",
  mangoRice:"magic/spirit Y",
  pineRice:"blunt/spirit Y",
  melonPunch:"magic R",
  berryMuffin:"magic V",
  honeyRiceCake:"magic W",
  brownie:"sword D",
  coffeeLatte:"magic B",
  almondCookie:"blunt B",
  peanutRice:"magic/spirit B",
  oliveBread:"blunt G",
  hallabongMilk:"magic O",
  grapePunch:"magic V",
  herbMushroom:"magic G",
  shrimpTempura:"spear S",
  cheeseKimchiRice:"blunt/spirit R",
  seaRamen:"sword/fist S",
  lobsterSeaRamen:"sword/fist S",
  burger:"fist Y",
  cheeseBurger:"fist Y",
  truffleBurger:"magic D",
  creamCake:"magic W",
  strawberryCake:"dart P",
  weddingCake:"magic P",
  eggRice:"blunt/spirit Y",
  omelet:"blunt/spirit Y",
  bibimbap:"magic/cannon Y",
  curry:"blunt Y",
  bulgogi:"blunt/fist B",
  tteok:"twin/gust R",
  kimbap:"sword G",
  sushi:"twin/gust I",
  soup:"magic/gust O",
  pizza:"blunt/spirit R",
  pasta:"spear/spirit O",
  cheese:"blunt/charge Y",
  pancake:"magic Y",
  gratin:"blunt Y",
  fish:"blunt/gust I",
  onion:"twin/claw W",
  ricecake:"magic W",
  risotto:"magic Y",
  salmonSushi:"magic S",
  caviarToast:"magic D",
  trufflePasta:"spear B",
  salmonSteak:"spear I",
  riceBowl:"magic/spirit W",
  friedEgg:"blunt/charge Y",
  steak:"fist B",
  roastCarrot:"spear O",
  onionRoast:"twin/claw V",
  tomatoSoup:"charge R",
  flatbread:"blunt Y",
  pudding:"magic W",
  cheeseToast:"sword Y",
  grilledFish:"gust/breath I",
  seaweedRoll:"sword G",
  grilledTteok:"twin/spirit R",
  spicyNoodles:"spirit R",
  curryStew:"blunt/sword Y",
  rootRoast:"magic G",
  salmonGrill:"frost/frost I",
  caviarCanape:"bow D",
  truffleRoast:"sword D",
  pantry18:"sword/fist W",
  pantry19:"spirit R",
  pantry20:"blunt/fist B",
  pantry21:"fist Y",
  pantry22:"magic O",
  pantry23:"magic S",
  pantry24:"spear I",
  pantry25:"gust/breath O",
  pantry26:"magic G",
  pantry27:"magic G",
  pantry28:"twin/claw Y",
  pantry29:"twin/claw Y",
  hiddenTteok:"magic Y",
  raw0:"food W",
  raw1:"food Y",
  raw2:"food B",
  raw3:"food O",
  raw4:"food V",
  raw5:"food R",
  raw6:"food W",
  raw7:"food W",
  raw8:"food Y",
  raw9:"food I",
  raw10:"food G",
  raw11:"food W",
  raw12:"food R",
  raw13:"food Y",
  raw14:"food G",
  raw15:"food I",
  raw16:"food D",
  raw17:"food D",
  raw18:"food W",
  raw19:"food R",
  raw20:"food B",
  raw21:"food W",
  raw22:"food Y",
  raw23:"food O",
  raw24:"food S",
  raw25:"food O",
  raw26:"food O",
  raw27:"food G",
  raw28:"food G",
  raw29:"food W",
  raw30:"food P",
  raw31:"food Y",
  raw32:"food W",
  raw33:"food W",
  raw34:"food Y",
  raw35:"food G",
  raw36:"food Y",
  raw37:"food V",
  raw38:"food W",
  raw39:"food G",
  raw40:"food G",
  raw41:"food G",
  raw42:"food R",
  raw43:"food O",
  raw44:"food V",
  raw45:"food G",
  raw46:"food O",
  raw47:"food B",
  raw48:"food B",
  raw49:"food I",
  raw50:"food W",
  raw51:"food I",
  raw52:"food S",
  raw53:"food B",
  raw54:"food R",
  raw55:"food Y",
  raw56:"food Y",
  raw57:"food P",
  raw58:"food Y",
  raw59:"food Y",
  raw60:"food R",
  raw61:"food V",
  raw62:"food W",
  raw63:"food Y",
  raw64:"food D",
  raw65:"food B",
  raw66:"food B",
  raw67:"food B",
  raw68:"food W",
  raw69:"food B",
  raw70:"food G",
  raw71:"food O",
  raw72:"food V",
  raw73:"food G",
 };
 // One source for the weapon shown by motion-bank and the reach used in combat.
 // Noodles use the existing forward thrust strip for a long, flexible lash.
 for(const id of ['ramen','cheeseRamen','kimchiRamen','kimchiCheeseRamen','eggRamen','scallionRamen','porkRamen','shrimpRamen','abaloneRamen','seaRamen','lobsterSeaRamen','clamNoodles','spicyNoodles','pasta','trufflePasta']){
  if(rows[id])rows[id]='spear '+rows[id].split(' ')[1];
 }
 const lengths={sword:1,twin:1,blunt:1,claw:1,charge:1,fist:1,
  spear:2,breath:2,gust:2,frost:2,food:2,
  bow:3,dart:3,cannon:3,magic:3,spirit:3};
 function form(id,grade){
  const [mid,final=mid]=(rows[id]||'food Y').split(' ')[0].split('/');
  if(grade<3&&id!=='hiddenTteok'&&!/^g[A-Z]/.test(id))return 'food';
  return grade>=6?final:mid;
 }
 const band=range=>['','단','중','장'][range];
 const factor=range=>range===1?1.06:range===2?1:.95;
 const styles={
  noodle:[.29,.55,74,4,0,0,3,.06,1.55,480],
  roast:[1.08,1.54,62,0,0,0,1,.20,2.1,270],
  soup:[.84,1.26,68,0,.13,0,1,.06,1.5,240],
  fish:[.36,.63,78,0,0,3,2,.08,1.6,530],
  monster:[1.25,1.60,82,0,.17,0,1,.12,2,310],
  insect:[.25,.36,60,0,0,0,4,.07,1.45,590],
  sweet:[.50,.91,70,0,0,0,2,.05,1.45,345],
  volley:[.28,.51,61,0,0,1,2,.09,1.65,530],
  mortar:[.83,1.24,66,0,.10,0,1,.07,1.7,260],
  heavy:[.89,1.31,81,0,0,0,1,.16,1.95,330],
  pulse:[.53,.94,68,0,0,0,1,.08,1.72,405]
 };
 const overrides={
  ramen:{interval:.32,chain:6,hits:3},steak:{interval:1.44,crit:.24,multiplier:2.2},
  gDragon:{interval:1.6,radius:.19},tunaRose:{interval:.38,pierce:5},
  salmonSushi:{interval:.39,pierce:4},friedEgg:{interval:.25,hits:3}
 };
 function style(r){
  const name=r.name+' '+r.id;
  // Match the final-form breath entries in the motion catalog, including aliases.
  if(['ex46','garlicShrimp','squidFry','lemonFish','grilledFish','pantry25'].includes(r.id))return 'monster';
  if(r.id==='honeyRiceCake')return 'insect';
  if(/용왕|드래곤|흑룡|괴수|해태|dragon|wyvern/i.test(name))return 'monster';
  if(/곤충|꿀벌|사마귀|풍뎅|나비|beetle/i.test(name))return 'insect';
  if(/라면|국수|우동|면발|파스타|누들|냉면|ramen/i.test(name))return 'noodle';
  if(/스프|수프|찌개|스튜|전골|탕$|국밥|육수|국 |탕 |stew|soup/i.test(name))return 'soup';
  if(/초밥|생선|참치|연어|고등어|회 |사시미|sushi/i.test(name))return 'fish';
  if(/스테이크|갈비|오리구이|바베큐|고기|삼겹|햄버거|돈까스|wagyu|steak/i.test(name))return 'roast';
  if(/케이크|초콜릿|마카롱|푸딩|아이스|젤리|빙수|과자|타르트|와플|쿠키|디저트|크림|사탕|블리니/.test(name))return 'sweet';
  return ({속사:'volley',보스:'heavy',광역:'mortar'})[r.role]||'pulse';
 }

 const round=x=>Math.round(x*100)/100;
 function attach(r){
  if(!r||r.profile)return r;
  const kind=style(r);
  const [lo,hi,,chain,radius,pierce,hits,crit,multiplier,velocity]=styles[kind];
  let h=2166136261;
  for(const c of r.id)h=Math.imul(h^c.charCodeAt(0),16777619);
  const roll=n=>{h=Math.imul(h^(h>>>16),0x45d9f3b);return (h>>>0)%n};
  const area=radius||(r.role==='광역'||r.skill==='area'||r.skill==='zone'?.09:0);
  // Retain the seeded cadence sequence of already collected recipes.
  const interval=round(lo+roll(101)*(hi-lo)/100);
  roll(13); // Retire the old range roll without shifting crit and hit rolls.
  const p={
   kind,interval,
   range:lengths[form(r.id,4)],finalRange:lengths[form(r.id,7)],
   chain:chain?chain+roll(3):r.skill==='chain'?1+roll(4):0,
   radius:area?round(area+.01*(roll(5)-2)):0,
   pierce:pierce?pierce+roll(3):r.skill==='pierce'?1+roll(3):0,
   hits:hits===1?1:hits+roll(2),crit:round(crit+roll(5)*.01),
   multiplier:round(multiplier+roll(7)*.04),velocity:velocity+5*(roll(17)-8),
   ...overrides[r.id]
  };
  // A secondary point counts as 0.22 of focused damage. Cap the measured
  // reference pack at six neighbours. Grade growth is applied by attackPower.
  p.targets=p.radius?(r.role==='광역'?11:4):0;
  p.splash=r.role==='광역'?.43:.22;
  const extra=Math.min(6,p.targets)*p.splash+(p.chain?.80:0)+(p.pierce?.6:0);
  const direct=r.skill==='burst'?.15:p.kind==='insect'?.12:0;
  const budget=r.id.startsWith('raw')?30:52;
  p.power=round(budget*(.95+roll(11)*.01)*p.interval/(1+direct+.22*extra));
  // The new recipes already spend 5.6% on their signature. Keep the single
  // target budget close to the old mean and limit the six-neighbour premium.
  if(r.highGrade){
   p.secondaryScale=extra?Math.min(1,.82/extra):1;
   const focused=(p.range===1?44.6:p.range>=3?43.55:44)+roll(4)*.05;
   p.power=round(focused*p.interval/factor(p.range));
  }
  if(r.id.startsWith('raw')){p.crit=0;p.multiplier=1}
  p.power=round(p.power*factor(p.range));
  p.hit=p.power/p.hits;
  r.profile=Object.freeze(p);
  return r;
 }
 function spread(s,u,r,origin,targets,power,hit){
  const p=r.profile;
  if(!p)return;
  if(p.kind==='sweet'&&origin.hp>0)applyUnitSlow(origin,.48);
  if(p.kind==='insect'&&origin.hp>0){
   origin.burnOwner=u.uid;origin.burnUntil=s.time+p.interval;
   origin.burnDps=power*.12/p.interval;
  }
  if(p.kind==='soup'){
   s.zones??=[];
   s.zones=s.zones.filter(z=>z.key!==u.uid);
   s.zones.push({key:u.uid,d:origin.d,radius:p.radius,until:s.time+p.interval});
  }
  if(!p.targets&&!p.chain&&!p.pierce)return;
  const alive=targets.filter(e=>e!==origin&&e.hp>0);
  const deal=(e,k,from,type)=>hit(e,unitStrikeDamage(s,u,r,e,power,k*(p.secondaryScale??1)),from,type);
  if(p.targets){
   let n=0;
   for(const e of alive)if(pathGap(e.d,origin.d)<=p.radius){
    deal(e,p.splash,origin,'splash');if(++n>=p.targets)break;
   }
  }
  if(p.chain){
   const pool=alive.slice();let from=origin;
   for(let n=0;n<p.chain;n++){
    let best=-1,d=.16;
    for(let j=0;j<pool.length;j++){
     const gap=pathGap(pool[j].d,from.d);
     if(pool[j].hp>0&&gap<d){best=j;d=gap}
    }
    if(best<0)break;
    const e=pool.splice(best,1)[0];deal(e,.8/p.chain,from,'chain');from=e;
   }
  }
  if(p.pierce){
   const delta=e=>(e.d-origin.d+1)%1;
   const line=alive.filter(e=>e.hp>0&&delta(e)<.14).sort((a,b)=>delta(a)-delta(b));
   for(const e of line.slice(0,p.pierce))deal(e,.6/p.pierce,origin,'pierce');
  }
 }
 // The same glyphs are used on the board, cards and stat panels.
 const symbols=[
  '',
  'M4 20 9 15M5 12l7 7M8 13 17 4l4-1-1 4-9 9',
  'M4 20 16 8M13 7l8-4-4 8-4-4ZM6 15l3 3',
  'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8M17 4h3v3'
 ];
 // Unplaced cards describe both possibilities. Board badges reflect the current slot.
 const height=(n,i)=>i>=0?rangeBox(i,n).vertical:n===3?0:1;
 const size=(n,i)=>'↔'+n+' ↕'+(height(n,i)||'1~2');
 const badges=symbols.map((path,n)=>[0,1,2].map(v=>{
  const label=band(n)+'거리 가로 ±'+n+'칸, 세로 '+(v?'±'+v+'칸':'±1칸, 안쪽 두 줄 ±2칸');
  return '<svg class="rangeToken" data-reach="'+n+'" data-vertical="'+v+'" viewBox="0 0 24 24" role="img" aria-label="'+label+'"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
 }));
 const badge=(n,i)=>badges[n][height(n,i)];
 function bars(r,u){
  if(!r.profile)return '';
  const p=r.profile,period=u?unitInterval(r,player,u):p.interval;
  const reach=u?unitRange(u):r.highGrade>=6?p.finalRange:p.range;
  const slot=u?player.board.indexOf(u):-1;
  const values=[['◷','공속',round(1/period),4],['✦','1타',round((u?attackPower(u):p.power)/p.hits),90*(u?unitGradeFactor(u.grade):1)],['↝','연쇄',p.chain,6],['◎','광역',Math.round(p.radius*100),20],[badge(reach,slot),band(reach)+'거리',reach,3,size(reach,slot)]];
  return '<div class="identityMeters">'+values.map(([icon,label,x,max,text=x])=>
   '<span title="'+label+' '+text+'"><b>'+icon+' '+label+'</b><i style="--fill:'+Math.min(100,x/max*100)+'%"></i>'+text+'</span>').join('')+'</div>';
 }
 globalThis.unitIdentity={attach,spread,bars,badge,size,form,rows:Object.freeze(rows),lengths:Object.freeze(lengths),band,factor};
})();
