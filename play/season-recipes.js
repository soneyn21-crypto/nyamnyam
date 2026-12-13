// Season 1. The art manifest is generated from validated sheets only.
globalThis.seasonKitchen=(()=>{
 const art=globalThis.seasonArt||{};
 const ingredients=[
  ['얼음꽃','❄️',4,'감속',3,4,9],
  ['별가루쌀','🌾',7,'수급',0,4,10],
  ['용암후추','🌶️',4,'화상',1,3,6]
 ].map(([name,icon,rarity,tag,suit,step,region])=>({name,icon,rarity,tag,suit,step,regions:[region]}));
 // id, name, region, cuisine, ingredients, role, signature, effect, attacks per proc, strength, hidden
 const rows=[
  ["appleChip","사과칩",1,"디저트",[26,6],"속사","사각연타","echo",2,14,false],
  ["cornDog","옥수수핫도그",1,"길거리음식",[36,6,8],"화력","바삭파열","burst",2,17,false],
  ["popRice","뻥튀기",1,"길거리음식",[0,36],"광역","팝콘폭죽","spread",2,9,false],
  ["appleSlush","사과슬러시",1,"디저트",[26,56],"감속","얼음소용돌이","chill",2,6,false],
  ["tomatoBeef","토마토우육면",1,"중식",[5,2,18],"방깎","새콤부식","peel",2,9,false],
  ["sunBasket","햇살수확전",1,"전설",[37,36,1,6],"지원","황금이삭","rally",2,7,true],
  ["herbDuck","허브오리구이",2,"양식",[47,73],"보스","숲의추격","hunt",2,22,false],
  ["mushPot","버섯솥밥",2,"한식",[27,0],"경제","포자배당","mint",2,9,false],
  ["enokiRoll","버섯소고기말이",2,"일식",[27,2,28],"속사","팽이연사","pierce",2,12,false],
  ["herbChicken","허브치킨",2,"양식",[21,73,56],"화력","레몬불꽃","burn",2,10,false],
  ["fungusWok","버섯잡채",2,"한식",[27,3,2,4],"광역","덩굴회전","chain",2,11,false],
  ["moonBroth","달빛송이탕",2,"전설",[27,17,73,7],"감속","달안개","frost",2,6,true],
  ["pinePork","파인애플탕수육",3,"중식",[59,20,6],"방깎","산미침투","mark",2,8,false],
  ["coconutSoup","코코넛닭수프",3,"양식",[62,21,4],"지원","백색파도","haste",2,7,false],
  ["jungleSkewer","망고새우꼬치",3,"해산물",[58,24],"보스","밀림의일격","burst",3,18,false],
  ["bananaFry","바나나튀김",3,"길거리음식",[55,6],"경제","황금껍질","mint",3,10,false],
  ["cocoBall","코코넛경단",3,"디저트",[62,11],"속사","눈송이탄","spread",3,10,false],
  ["jungleRoast","밀림왕의통구이",3,"전설",[48,59,58,73,14],"화력","밀림포효","hunt",3,23,true],
  ["berryCrepe","딸기크레이프",4,"디저트",[30,6,68],"광역","크림폭풍","spread",4,11,false],
  ["berryIce","딸기빙수",4,"디저트",[30,7,11],"감속","딸기눈꽃","frost",3,7,false],
  ["berryCandy","딸기탕후루",4,"길거리음식",[30,26],"방깎","유리깨기","peel",3,10,false],
  ["shortcakeRoll","딸기롤케이크",4,"디저트",[30,68,1,6,64],"지원","나선응원","rally",3,8,false],
  ["berryTuna","딸기참치타르타르",4,"해산물",[30,49,56],"보스","붉은표식","mark",3,9,false],
  ["rubyParfait","루비구름파르페",4,"전설",[30,68,64,61],"경제","루비수확","mint",4,11,true],
  ["abaloneRoll","전복김밥",5,"한식",[25,0,10],"속사","바다연타","echo",3,15,false],
  ["squidRice","오징어덮밥",5,"한식",[50,12,0],"화력","불바다","burn",3,11,false],
  ["shrimpToast","멘보샤",5,"중식",[24,6,1],"광역","황금파편","pierce",3,13,false],
  ["coldSoba","냉모밀",5,"일식",[6,28,10],"감속","파도냉각","chill",3,7,false],
  ["citrusFish","한라봉세비체",5,"해산물",[71,9,41],"방깎","감귤침식","peel",4,11,false],
  ["clamRice","바지락영양밥",5,"해산물",[53,0,3],"지원","진주박자","haste",3,8,false],
  ["tunaDon","참치덮밥",5,"일식",[49,0,28],"보스","참치가르기","hunt",4,24,false],
  ["pearlFeast","진주해왕찜",5,"전설",[25,54,16,73,56],"경제","흑진주교역","mint",5,12,true],
  ["chiliSkewer","고추닭꼬치",6,"길거리음식",[42,21],"속사","홍련속사","burn",4,12,false],
  ["hotPot","마라훠궈",6,"중식",[42,2,39,38],"화력","마라폭발","burst",4,19,false],
  ["garlicNoodles","마늘볶음면",6,"중식",[29,18,20],"광역","갈릭회오리","chain",3,12,false],
  ["spicyCold","비빔냉면",6,"한식",[6,12,41,1],"감속","냉열교차","chill",4,8,false],
  ["pepperShrimp","화산후추새우",6,"해산물",[76,24,29],"방깎","후추균열","mark",4,10,false],
  ["phoenixRice","불사조돌솥밥",6,"전설",[76,21,0,42,1],"지원","잿불행진","rally",4,9,true],
  ["crabRice","꽃게덮밥",7,"해산물",[52,0,1],"보스","집게압착","burst",5,20,false],
  ["lotusRice","연잎밥",7,"한식",[0,66,67],"경제","연못장터","mint",2,13,false],
  ["octoBall","타코야키",7,"길거리음식",[51,6,1],"속사","문어탄막","echo",4,16,false],
  ["crabChili","칠리크랩",7,"중식",[52,42,5],"화력","홍게화염","burn",5,13,false],
  ["octoSalad","문어초회",7,"해산물",[51,41,56],"광역","물보라연쇄","chain",4,13,false],
  ["fogStew","안개수호탕",7,"전설",[51,52,27,14],"감속","늪안개","frost",4,8,true],
  ["grapeLamb","포도양갈비",8,"양식",[72,48,73],"방깎","포도산성","peel",5,12,false],
  ["melonMilk","수박우유빙과",8,"디저트",[60,7,62],"지원","오아시스","haste",4,9,false],
  ["desertPilaf","양고기필라프",8,"양식",[48,0,3,13],"보스","사막추적","hunt",5,25,false],
  ["grapeJelly","포도젤리",8,"디저트",[72,26],"경제","보랏빛금고","mint",3,14,false],
  ["lambWrap","양고기샤와르마",8,"길거리음식",[48,6,40,5],"속사","모래관통","pierce",4,14,false],
  ["mirageCurry","신기루황금카레",8,"전설",[13,72,14,48,0],"화력","태양의심장","burst",2,21,true],
  ["snowCheese","치즈퐁뒤",9,"양식",[8,31,7],"광역","설산눈사태","spread",5,12,false],
  ["iceNoodles","물냉면",9,"한식",[74,6,41,2],"감속","동치미냉기","frost",5,9,false],
  ["butterCod","버터대구구이",9,"해산물",[31,9,73],"방깎","버터침투","mark",5,11,false],
  ["snowStew","크림스튜",9,"양식",[68,22,21,31],"지원","온기나눔","rally",5,10,false],
  ["salmonDon","연어덮밥",9,"일식",[15,0,41],"보스","은빛역류","hunt",2,26,false],
  ["auroraSorbet","오로라소르베",9,"전설",[74,61,72,68],"경제","극광결산","mint",4,15,true],
  ["starSenbei","별쌀센베이",10,"일식",[75,10],"속사","별가루난사","echo",5,17,false],
  ["palaceDuck","북경오리",10,"중식",[47,6,41,28],"화력","황실불꽃","burn",2,14,false],
  ["palaceDumpling","샤오룽바오",10,"중식",[20,6,28],"광역","육즙분출","spread",2,13,false],
  ["snowMochi","눈꽃모찌",10,"일식",[74,11,30],"감속","찹쌀결계","chill",5,9,false],
  ["nightRamen","흑마늘라멘",10,"일식",[29,18,1,20],"방깎","흑월침식","peel",2,13,false],
  ["feastPasta","궁정봉골레",10,"양식",[53,6,29,70],"지원","조개합창","haste",5,10,false],
  ["starSushi","은하수초밥",10,"전설",[75,16,15,25,10],"보스","별자리심판","hunt",3,27,false],
  ["royalBowl","별빛구절판",10,"전설",[75,14,76,74,63],"경제","만찬의축복","mint",5,16,true],
 ];
 const power={속사:18,화력:33,광역:19,감속:32,방깎:31,지원:32,보스:30,경제:33};
 const recipes=rows.map(([id,name,region,cuisine,need,role,title,effect,every,strength,hidden])=>({
  id,name,region,cuisine,need,role,hidden,season:true,enabled:Object.hasOwn(art,id),
  signature:{title,effect,every,strength},skill:'signature',
  power:Math.round(power[role]*(1+.035*(need.length-2)+(hidden?.05:0)))
 }));
 const active=recipes.filter(r=>r.enabled);
 const categories={
  한식:'bibimbap bulgogi kimbap fish ricecake ex02 ex04 ex09 ex12 ex18 kimchiRice eggKimchiRice porkKimchiRice porkGukbap kimchiStew garlicPork scallionPancake kimchiPancake seafoodPancake soyRice braisedTofu cabbagePancake peanutRice cheeseKimchiRice riceBowl friedEgg rootRoast pantry19 pantry20 pantry28 pantry29',
  일식:'omelet curry sushi salmonSushi ex01 ex07 ex08 ex21 ex24 ex26 chickenRice chickenCurry potatoCurry chickenPotatoCurry shrimpSushi cucumberRoll spinachEgg tunaSushi shrimpTempura curryStew',
  중식:'eggRice ex05 ex13 ex14 shrimpRice mapoTofu porkDumpling chiliEgg pepperRice eggplantRice duckRice lambOnion pineRice',
  디저트:'pancake ex06 mixedJuice fruitSmoothie strawberryMilk strawberryCream butterCookie yamLatte bananaMilk peachCream melonPunch berryMuffin honeyRiceCake brownie coffeeLatte almondCookie hallabongMilk grapePunch creamCake strawberryCake weddingCake pudding pantry23 pantry26',
  길거리음식:'tteok ex03 ex10 ex15 ex16 ex19 ramen cheeseRamen kimchiRamen kimchiCheeseRamen eggRamen scallionRamen porkRamen cornButter sweetFritter burger cheeseBurger cheeseToast seaweedRoll grilledTteok spicyNoodles pantry18',
  해산물:'salmonSteak caviarToast ex11 ex22 ex23 ex25 ex27 ex28 ex29 ex30 shrimpRamen abaloneRamen abalonePorridge abaloneGarlic garlicShrimp shrimpPasta seafoodRisotto squidFry octopusRice crabSoup clamNoodles lobsterButter lemonFish seaRamen lobsterSeaRamen grilledFish salmonGrill caviarCanape pantry24 pantry25',
  전설:'ex37 ex38 ex39 ex40 ex41 ex42 ex43 ex44 ex45 ex46 ex47 ex48 gJelly gTiger gCloud gDragon',
  양식:'soup pizza pasta cheese gratin onion risotto trufflePasta ex17 ex20 ex31 ex32 ex33 ex34 ex35 ex36 garlicChicken potatoSoup cheesePotato mushroomSoup mushroomRisotto garlicBread mushroomPasta butterPotato cornSoup pumpkinSoup mangoRice oliveBread herbMushroom truffleBurger steak roastCarrot onionRoast tomatoSoup flatbread truffleRoast pantry21 pantry22 pantry27'
 };
 const byId=new Map(Object.entries(categories).flatMap(([name,ids])=>ids.split(' ').map(id=>[id,name])));
 const category=r=>r.cuisine||byId.get(r.id)||'길거리음식';
 const secret=r=>r.hidden||r.sources||r.id==='hiddenTteok';
 // The original 22 keep their roles, IDs and animations. Signatures are solo-only.
 const original={
  eggRice:['볶음연사','echo',4,12],omelet:['노른자파열','burst',4,21],bibimbap:['오색비빔','chain',3,9],
  curry:['향신료침식','peel',3,11],bulgogi:['불맛화염','burn',2,12],tteok:['고추장폭발','spread',4,10],
  kimbap:['소풍행진','rally',4,8],sushi:['칼끝추격','hunt',4,20],soup:['당근소용돌이','chill',2,8],
  pizza:['조각분산','spread',3,12],pasta:['면발관통','pierce',3,12],cheese:['치즈응원','haste',3,9],
  pancake:['시럽저금','mint',3,8],gratin:['치즈불꽃','burn',4,11],fish:['전분장막','frost',4,7],
  onion:['눈물표식','mark',3,10],ricecake:['새해축복','rally',3,10],risotto:['크림결속','haste',4,9],
  salmonSushi:['회귀추적','hunt',3,22],caviarToast:['흑진주탄','echo',3,16],
  trufflePasta:['포자균열','peel',4,15],salmonSteak:['불판작열','burst',3,21]
 };
 function attach(base){
  for(const r of base){
   const [title,effect,every,strength]=original[r.id];
   r.signature={title,effect,every,strength};
  }
 }
 function describe({title,effect,every,strength:k}){
  const text={
   echo:'주 대상 추가타 '+k+'%',burst:'주 대상 폭발 +'+k+'%',hunt:'보스 추가타 '+k+'%',
   spread:'주변 3명에 '+k+'%',chain:'주변 2명에 '+k+'%',pierce:'진행 방향 2명에 '+k+'%',
   chill:'주변 2명 감속 '+k/10+'초',frost:'주변 3명 감속 '+k/10+'초',
   burn:'2초간 매초 '+k+'% 화상',peel:'2초간 방어 피해 감소량의 '+k+'% 무시',
   mark:'2초간 받는 피해 +12%',rally:'다른 아군 피해 +'+k+'% (2초)',
   haste:'다른 아군 대기 시간 '+k/100+'초 단축',mint:'처치 모드 '+k+'% 확률로 1코인'
  };
  return title+' · '+every+'타마다 '+text[effect];
 }
 function strike(s,i,u,target,damage,isAI,power,r){
  const {effect,every,strength:k}=r.signature;
  u.signatureHits=(u.signatureHits||0)+1;
  if(u.signatureHits%every)return;
  const hit=(e,scale)=>{
   if(e.hp<=0)return;
   const loss=dealDamage(e,unitStrikeDamage(s,u,r,e,power,scale));
   if(!isAI&&loss)queueHit(s,i,e,target,'chain',loss);
  };
  const nearby=(limit,ahead=false)=>s.enemies.filter(e=>e!==target&&e.hp>0&&
   (ahead?(e.d-target.d+1)%1<.12:pathGap(e.d,target.d)<.10)).slice(0,limit);
  switch(effect){
   case 'echo': case 'burst':hit(target,k/100);break;
   case 'hunt':if(target.type==='boss')hit(target,k/100);break;
   case 'spread': case 'chain': case 'pierce':
    for(const e of nearby(effect==='spread'?3:2,effect==='pierce'))hit(e,k/100);
    break;
   case 'frost': case 'chill':
    for(const e of nearby(effect==='frost'?3:2))applyUnitSlow(e,k/10);
    break;
   case 'burn':
    if(target.hp>0&&(s.time>= (target.burnUntil||0)||damage*k/100>=(target.burnDps||0))){
     target.burnDps=damage*k/100;target.burnOwner=u.uid;target.burnUntil=s.time+2;
    }
    break;
   case 'peel':applyArmorShred(s,target,k/100);break;
   case 'mark':target.markUntil=Math.max(target.markUntil||0,s.time+2);break;
   case 'rally':u.rallyUntil=s.time+2;break;
   case 'haste':for(const ally of s.board)if(ally&&ally!==u&&ally.cd>0)ally.cd=Math.max(0,ally.cd-k/100);break;
   case 'mint':if(s.economy==='kill'&&!target.sent&&rewardRng(s)<k/100)s.coins++;break;
  }
 }
 return {active,recipes,ingredients,category,secret,attach,describe,strike,art};
})();
