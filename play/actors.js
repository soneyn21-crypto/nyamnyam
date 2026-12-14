function deWiggle(fs){try{return fs.map(f=>f&&f.transform?{...f,transform:String(f.transform).replace(/rotate\([^)]*\)/g,'').replace(/(^|\s)scale\([^)]*\)/g,' ').trim()||'none'}:f)}catch{return fs}}
// Cooked food art stays in the cookbook. Only the summoned form uses these sprites.
// Standard and advanced appearances share an identity; there is no new legendary design.
const actorFrames=new Map();
for(const [sheet,ids] of Object.entries({
 b:'ricecake risotto salmonSushi caviarToast trufflePasta salmonSteak riceBowl friedEgg steak roastCarrot onionRoast tomatoSoup flatbread pudding cheeseToast grilledFish',
 c:'seaweedRoll grilledTteok spicyNoodles curryStew rootRoast salmonGrill caviarCanape truffleRoast hiddenTteok tteok bulgogi bibimbap curry omelet eggRice kimbap',
 d:'sushi soup pizza pasta cheese pancake gratin fish onion'
})){
 const names=ids.split(' '),n=Math.sqrt(names.length);
 names.forEach((id,i)=>actorFrames.set(id,{sheet,n,x:i%n*100/(n-1),y:Math.floor(i/n)*100/(n-1)}));
}

/* 07 / 04: original 4-species evolution art, three individually drawn forms.
   The cookbook food, simulation, skill and unit IDs remain unchanged. */
const foodEvolutionFrames=Object.freeze({friedEgg:0,roastCarrot:1,steak:2,grilledFish:3});
const foodEvolutionSolo=Object.freeze({riceBowl:'rice',tomatoSoup:'tomato',onionRoast:'onion'});
const foodMonsterNames=Object.freeze({
 friedEgg:['에그링','에그나이트','골든에그 팔라딘'],
 roastCarrot:['캐롯비','캐롯레인저','포레스트 캐롯로드'],
 steak:['스테이록','스테이크 브루저','화산 철권'],
 grilledFish:['피쉬링','마린 피셔','청룡어신'],
 riceBowl:['솥동이','솥무사','풍작 거신'],
 tomatoSoup:['토마팟','홍갑귀','용암 현무'],
 onionRoast:['어니링','어니블레이드','월영 구미호']
});
function foodMonsterName(id,grade){
 const names=foodNamesR05[id]||foodMonsterNames[id];
 return names?names[grade>=6?2:grade>=3?1:0]:dish(id).name;
}
// R05: eight individually packed 3-form atlases; visuals only.
const foodEvolutionR05=Object.freeze({"ramen":"ramen","pantry24":"shrimp","pantry27":"mushroom","pudding":"pudding","seaweedRoll":"seaweed","grilledTteok":"mochi","curryStew":"curry","salmonGrill":"salmon"});
const foodNamesR05=Object.freeze({"ramen":["라멘링","면무사","염면 대장군"],"pantry24":["슈림피","해류 창병","홍각 해왕"],"pantry27":["머쉬링","포자술사","균림 현자"],"pudding":["푸딩링","카라멜 메이지","황금당 군주"],"seaweedRoll":["노리링","녹영 닌자","흑해 풍마"],"grilledTteok":["떡보끼","쌍검 떡무사","화염 떡신"],"curryStew":["카리팟","사막 검령","황사 성기사"],"salmonGrill":["살모링","빙해 사냥꾼","설빙 해왕"]});
// HQ R07: re-extracted approved original designs, 256x256 transparent frames.
const foodEvolutionHQ07=Object.assign(Object.create(null),{"thermidor":"evo-hq-r08-thermidor.webp","pekingDuck":"evo-hq-r08-pekingDuck.webp","blackRisotto":"evo-hq-r08-blackRisotto.webp","wagyu":"evo-hq-r08-wagyu.webp","blini":"evo-hq-r08-blini.webp","bouillabaisse":"evo-hq-r08-bouillabaisse.webp","bisqueRamen":"evo-hq-r08-bisqueRamen.webp","imperialSoup":"evo-hq-r08-imperialSoup.webp","lambCrown":"evo-hq-r08-lambCrown.webp","porcini":"evo-hq-r08-porcini.webp","tunaRose":"evo-hq-r08-tunaRose.webp","goldCrab":"evo-hq-r08-goldCrab.webp","foieOpera":"evo-hq-r08-foieOpera.webp","riceBowl":"evo-hq-r08-riceBowl.webp","grilledTteok":"evo-hq-r08-grilledTteok.webp","curryStew":"evo-hq-r08-curryStew.webp","seaweedRoll":"evo-hq-r08-seaweedRoll.webp","friedEgg":"evo-hq-r08-friedEgg.webp","roastCarrot":"evo-hq-r08-roastCarrot.webp","steak":"evo-hq-r08-steak.webp","grilledFish":"evo-hq-r08-grilledFish.webp","tteok":"evo-hq-r08-tteok.webp","hiddenTteok":"evo-hq-r08-hiddenTteok.webp","bibimbap":"evo-hq-r08-bibimbap.webp","curry":"evo-hq-r08-curry.webp","cheese":"evo-hq-r08-cheese.webp","pancake":"evo-hq-r08-pancake.webp","gratin":"evo-hq-r08-gratin.webp","fish":"evo-hq-r08-fish.webp","ricecake":"evo-hq-r08-ricecake.webp","risotto":"evo-hq-r08-risotto.webp","salmonSushi":"evo-hq-r08-salmonSushi.webp","caviarToast":"evo-hq-r08-caviarToast.webp","trufflePasta":"evo-hq-r08-trufflePasta.webp","salmonSteak":"evo-hq-r08-salmonSteak.webp","flatbread":"evo-hq-r08-flatbread.webp","cheeseToast":"evo-hq-r08-cheeseToast.webp","omelet":"evo-hq-r08-omelet.webp","eggRice":"evo-hq-r08-eggRice.webp","kimbap":"evo-hq-r08-kimbap.webp","soup":"evo-hq-r08-soup.webp","onion":"evo-hq-r07-onionRoast.webp","spicyNoodles":"evo-hq-r08-spicyNoodles.webp","rootRoast":"evo-hq-r08-rootRoast.webp","caviarCanape":"evo-hq-r08-caviarCanape.webp","truffleRoast":"evo-hq-r08-truffleRoast.webp","pizza":"evo-hq-r08-pizza.webp","pasta":"evo-hq-r08-pasta.webp","sushi":"evo-hq-r08-sushi.webp","bulgogi":"evo-hq-r08-bulgogi.webp","onionRoast":"evo-hq-r07-onionRoast.webp","tomatoSoup":"evo-hq-r07-tomatoSoup.webp","salmonGrill":"evo-hq-r07-salmonGrill.webp","ramen":"evo-hq-r07-ramen.webp","pantry24":"evo-hq-r07-pantry24.webp","pantry27":"evo-hq-r07-pantry27.webp","pudding":"evo-hq-r07-pudding.webp","burger":"evo-hq-r08-burger.webp","cheeseBurger":"evo-hq-r08-cheeseBurger.webp","truffleBurger":"evo-hq-r08-truffleBurger.webp","strawberryCake":"evo-hq-r08-strawberryCake.webp","ex03":"evo-hq-r08-ex03.webp","kimchiRamen":"evo-hq-r08-kimchiRamen.webp","kimchiRice":"evo-hq-r08-kimchiRice.webp","scallionPancake":"evo-hq-r08-scallionPancake.webp","ex29":"evo-hq-r08-ex29.webp","ex30":"evo-hq-r08-ex30.webp","ex31":"evo-hq-r08-ex31.webp","ex27":"evo-hq-r08-ex27.webp","ex01":"evo-hq-r08-ex01.webp","ex02":"evo-hq-r08-ex02.webp","ex04":"evo-hq-r08-ex04.webp","ex05":"evo-hq-r08-ex05.webp"});
// A pantry dish keeps its own identity and grade while its dedicated atlas is pending.
const foodEvolutionPantryAlias={"strawberryMilk": "evo-hq-r07-pudding.webp", "strawberryCream": "evo-hq-r08-pancake.webp", "butterCookie": "evo-hq-r08-flatbread.webp", "butterPotato": "evo-hq-r08-rootRoast.webp", "soyRice": "evo-hq-r08-riceBowl.webp", "cornSoup": "evo-hq-r08-soup.webp", "cornButter": "evo-hq-r08-rootRoast.webp", "yamLatte": "evo-hq-r07-pudding.webp", "sweetFritter": "evo-hq-r08-rootRoast.webp", "braisedTofu": "evo-hq-r08-curryStew.webp", "mapoTofu": "evo-hq-r08-spicyNoodles.webp", "cabbagePancake": "evo-hq-r08-flatbread.webp", "porkDumpling": "evo-hq-r08-bulgogi.webp", "cucumberRoll": "evo-hq-r08-kimbap.webp", "chiliEgg": "evo-hq-r08-friedEgg.webp", "pepperRice": "evo-hq-r08-eggRice.webp", "eggplantRice": "evo-hq-r08-bibimbap.webp", "spinachEgg": "evo-hq-r08-omelet.webp", "pumpkinSoup": "evo-hq-r08-soup.webp", "duckRice": "evo-hq-r08-riceBowl.webp", "lambOnion": "evo-hq-r08-steak.webp", "tunaSushi": "evo-hq-r08-sushi.webp", "squidFry": "evo-hq-r08-grilledFish.webp", "octopusRice": "evo-hq-r08-riceBowl.webp", "crabSoup": "evo-hq-r07-tomatoSoup.webp", "clamNoodles": "evo-hq-r07-ramen.webp", "lobsterButter": "evo-hq-r08-salmonSteak.webp", "bananaMilk": "evo-hq-r07-pudding.webp", "lemonFish": "evo-hq-r08-grilledFish.webp", "peachCream": "evo-hq-r08-pancake.webp", "mangoRice": "evo-hq-r08-riceBowl.webp", "pineRice": "evo-hq-r08-eggRice.webp", "melonPunch": "evo-hq-r07-pudding.webp", "berryMuffin": "evo-hq-r08-pancake.webp", "honeyRiceCake": "evo-hq-r08-ricecake.webp", "brownie": "evo-hq-r08-cheeseToast.webp", "coffeeLatte": "evo-hq-r07-pudding.webp", "almondCookie": "evo-hq-r08-flatbread.webp", "peanutRice": "evo-hq-r08-riceBowl.webp", "oliveBread": "evo-hq-r08-flatbread.webp", "hallabongMilk": "evo-hq-r07-pudding.webp", "grapePunch": "evo-hq-r07-pudding.webp", "herbMushroom": "evo-hq-r07-pantry27.webp", "shrimpTempura": "evo-hq-r07-pantry24.webp", "cheeseKimchiRice": "evo-hq-r08-eggRice.webp", "seaRamen": "evo-hq-r07-ramen.webp", "lobsterSeaRamen": "evo-hq-r07-ramen.webp", "burger": "evo-hq-r08-steak.webp", "cheeseBurger": "evo-hq-r08-cheeseToast.webp", "truffleBurger": "evo-hq-r08-truffleRoast.webp", "creamCake": "evo-hq-r08-pancake.webp", "strawberryCake": "evo-hq-r08-pancake.webp", "weddingCake": "evo-hq-r08-pancake.webp"};
for(const [id,file] of Object.entries(foodEvolutionPantryAlias))foodEvolutionHQ07[id]??=file;
// 12/14 확장 레시피(전용 그림 제작 전): 이름이 가장 가까운 기존 요리몬 그림을 보드·상세창·컷인 공통으로 사용
const foodEvolutionNameAlias={"ex01": "evo-hq-r08-riceBowl.webp", "ex02": "evo-hq-r08-kimbap.webp", "ex03": "evo-hq-r08-tteok.webp", "ex04": "evo-hq-r08-grilledFish.webp", "ex05": "evo-hq-r08-friedEgg.webp", "ex06": "evo-hq-r08-pancake.webp", "ex07": "evo-hq-r08-curry.webp", "ex08": "evo-hq-r08-riceBowl.webp", "ex09": "evo-hq-r08-flatbread.webp", "ex10": "evo-hq-r08-spicyNoodles.webp", "ex11": "evo-hq-r07-tomatoSoup.webp", "ex12": "evo-hq-r08-ricecake.webp", "ex13": "evo-hq-r08-bulgogi.webp", "ex14": "evo-hq-r08-bulgogi.webp", "ex15": "evo-hq-r08-curry.webp", "ex16": "evo-hq-r08-flatbread.webp", "ex17": "evo-hq-r08-risotto.webp", "ex18": "evo-hq-r08-soup.webp", "ex19": "evo-hq-r08-grilledTteok.webp", "ex20": "evo-hq-r08-friedEgg.webp", "ex21": "evo-hq-r08-seaweedRoll.webp", "ex22": "evo-hq-r08-soup.webp", "ex23": "evo-hq-r08-pancake.webp", "ex24": "evo-hq-r08-curry.webp", "ex25": "evo-hq-r08-salmonSteak.webp", "ex26": "evo-hq-r08-salmonSushi.webp", "ex27": "evo-hq-r08-caviarCanape.webp", "ex28": "evo-hq-r08-flatbread.webp", "ex29": "evo-hq-r08-trufflePasta.webp", "ex30": "evo-hq-r08-seaweedRoll.webp", "ex31": "evo-hq-r08-risotto.webp", "ex32": "evo-hq-r08-omelet.webp", "ex33": "evo-hq-r08-truffleRoast.webp", "ex34": "evo-hq-r08-soup.webp", "ex35": "evo-hq-r08-pizza.webp", "ex36": "evo-hq-r08-grilledTteok.webp", "ex37": "evo-hq-r08-salmonSushi.webp", "ex38": "evo-hq-r08-caviarCanape.webp", "ex39": "evo-hq-r08-truffleRoast.webp", "ex40": "evo-hq-r08-pancake.webp", "ex41": "evo-hq-r08-truffleRoast.webp", "ex42": "evo-hq-r08-gratin.webp", "ex43": "evo-hq-r08-pancake.webp", "ex44": "evo-hq-r08-riceBowl.webp", "ex45": "evo-hq-r08-truffleRoast.webp", "ex46": "evo-hq-r08-truffleRoast.webp", "ex47": "evo-hq-r08-truffleRoast.webp", "ex48": "evo-hq-r08-bibimbap.webp", "cheeseRamen": "evo-hq-r07-ramen.webp", "kimchiRamen": "evo-hq-r07-ramen.webp", "kimchiCheeseRamen": "evo-hq-r07-ramen.webp", "eggRamen": "evo-hq-r07-ramen.webp", "scallionRamen": "evo-hq-r07-ramen.webp", "porkRamen": "evo-hq-r07-ramen.webp", "shrimpRamen": "evo-hq-r07-ramen.webp", "abaloneRamen": "evo-hq-r07-ramen.webp", "kimchiRice": "evo-hq-r08-eggRice.webp", "eggKimchiRice": "evo-hq-r08-eggRice.webp", "porkKimchiRice": "evo-hq-r08-eggRice.webp", "porkGukbap": "evo-hq-r08-curryStew.webp", "kimchiStew": "evo-hq-r07-tomatoSoup.webp", "garlicPork": "evo-hq-r08-bulgogi.webp", "garlicChicken": "evo-hq-r08-steak.webp", "chickenRice": "evo-hq-r08-riceBowl.webp", "chickenCurry": "evo-hq-r08-curry.webp", "potatoCurry": "evo-hq-r08-curry.webp", "chickenPotatoCurry": "evo-hq-r08-curry.webp", "potatoSoup": "evo-hq-r08-soup.webp", "cheesePotato": "evo-hq-r08-rootRoast.webp", "mixedJuice": "evo-hq-r07-pudding.webp", "fruitSmoothie": "evo-hq-r07-pudding.webp", "shrimpRice": "evo-hq-r08-eggRice.webp", "shrimpSushi": "evo-hq-r08-salmonSushi.webp", "abalonePorridge": "evo-hq-r08-soup.webp", "abaloneGarlic": "evo-hq-r07-salmonGrill.webp", "mushroomSoup": "evo-hq-r08-soup.webp", "mushroomRisotto": "evo-hq-r08-risotto.webp", "garlicShrimp": "evo-hq-r08-grilledFish.webp", "scallionPancake": "evo-hq-r08-flatbread.webp", "kimchiPancake": "evo-hq-r08-flatbread.webp", "seafoodPancake": "evo-hq-r08-flatbread.webp", "garlicBread": "evo-hq-r08-flatbread.webp", "mushroomPasta": "evo-hq-r08-trufflePasta.webp", "shrimpPasta": "evo-hq-r08-trufflePasta.webp", "seafoodRisotto": "evo-hq-r08-risotto.webp"};
for(const [id,file] of Object.entries(foodEvolutionNameAlias))foodEvolutionHQ07[id]??=file;

// Pixel atlases are opt-in per verified species; preserve original art for future cosmetic skins.
const foodPixelAtlases=Object.freeze({});
function foodEvolutionArt(id,grade,appearance='default'){
 const secret=globalThis.highKitchen?.portrait(id);if(secret)return secret;
 const pixel=appearance==='illustration'?null:foodPixelAtlases[id];
 if(pixel){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:pixelated;background-image:url('+pixel+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const hq=foodEvolutionHQ07[id]||globalThis.seasonArt?.[id];if(hq){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:auto;background-image:url('+hq+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const newest=foodEvolutionR05[id];
 const atlas=newest==='curry'?'evo-r06-curry-hq.webp':'evo-r05-'+newest+'.webp';
 if(newest){const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url('+atlas+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const solo=foodEvolutionSolo[id];if(solo){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(evo-r03-'+solo+'.webp);background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}
 const col=foodEvolutionFrames[id];if(col===undefined)return null;
 const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(evo-food-r02.webp);background-repeat:no-repeat;background-size:400% 300%;background-position:'+(col*100/3)+'% '+(row*50)+'%"></span>';
}
function strikeEvolutionActor(cell,dx,dy,id,grade){
 const sprite=cell.querySelector('.food .evoActor');if(!sprite?.animate)return null;
 const attack=globalThis.motionBank?.attack(cell,sprite,dx,dy,id,grade);if(attack)return attack;
 if(globalThis.summonCine?.eligible({id,grade}))return summonCine.strike(sprite,dx,dy,id,grade);
 const norm=Math.hypot(dx,dy)||1,x=dx/norm,y=dy/norm,side=dx<0?-1:1;
 const sign=id==='grilledFish'&&grade<3?-side:side;
 const frame=(offset,reach,lift,rotation,sx,sy)=>({offset,transformOrigin:'50% 70%',transform:'translate('+x*reach+'%,'+(y*reach-lift)+'%) scaleX('+sign+') rotate('+rotation*side+'deg) scale('+sx+','+sy+')'});
 let frames,duration;
 if(id==='friedEgg'){frames=[frame(0,-3,0,-7,.92,1.04),frame(.22,9,1,6,1.09,.92),frame(.46,9,0,3,1,.98),frame(.73,-2,0,-3,1.02,1),{offset:1,transform:'none'}];duration=135}
 else if(id==='roastCarrot'){frames=[frame(0,-5,2,-9,.92,1.04),frame(.25,17,7,10,1.10,.94),frame(.46,12,4,4,1.03,1),frame(.75,-3,1,-4,.98,1),{offset:1,transform:'none'}];duration=165}
 else if(Object.hasOwn(foodEvolutionR05,id)){
 // Different motion profiles by weapon/body. These are transform accents, not new frame-drawn attack art.
 const profiles={
 ramen:[-6,16,3,12,1.12,.9,145],
 pantry24:[-4,20,5,7,1.10,.94,165],
 pantry27:[-2,6,7,15,1.04,1.02,185],
 pudding:[-2,7,3,-12,1.17,.88,180],
 seaweedRoll:[-7,19,3,-14,1.08,.95,140],
 grilledTteok:[-4,13,10,18,1.20,.83,220],
 curryStew:[-5,15,8,16,1.06,.96,190],
 salmonGrill:[-5,12,2,5,1.15,.89,200]
 };
 const [back,reach,lift,tilt,sx,sy,d]=profiles[id],strength=grade>=6?1.15:grade>=3?1.06:1;
 frames=[frame(0,back,1,-tilt*.5,.98,1.02),frame(.13,back*.7,lift*.35,-tilt*.7,.96,1.04),frame(.29,reach*strength,lift,tilt,sx,sy),frame(.42,reach*.9,lift*.5,tilt*.6,1.04,.96),frame(.57,reach*.4,2,-tilt*.2,1,1),frame(.71,-2,1,-tilt*.25,.98,1.02),frame(.87,1,0,tilt*.1,1,1),{offset:1,transform:'none'}];duration=d;
 }
 else if(id==='onionRoast'){frames=[frame(0,-5,1,-8,.95,1.03),frame(.16,15,5,13,1.05,.98),frame(.32,9,2,-12,.98,1.03),frame(.47,17,7,12,1.07,.94),frame(.68,5,2,-4,1,1),frame(.85,-2,0,2,.99,1),{offset:1,transform:'none'}];duration=grade>=6?205:grade>=3?180:155}
 else if(id==='riceBowl'||id==='tomatoSoup'){frames=[frame(0,-3,0,-5,1.03,.97),frame(.24,7,5,6,.98,1.06),frame(.43,13,-1,2,1.12,.87),frame(.74,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=id==='riceBowl'?180:210}
 else if(id==='steak'){frames=[frame(0,-3,6,-4,1.08,.93),frame(.30,11,-2,5,1.17,.82),frame(.48,8,0,2,1.08,.94),frame(.76,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=210}
 else{frames=[frame(0,-4,3,-9,.98,1.03),frame(.25,13,10,13,1.07,.96),frame(.52,9,3,-6,1.02,1),frame(.78,-2,3,3,.99,1.01),{offset:1,transform:'none'}];duration=185}
 // Contact has already resolved in step()/queuePose(). Do not replay anticipation.
 const contactIndex=id==='onionRoast'?3:Object.hasOwn(foodEvolutionR05,id)||id==='riceBowl'||id==='tomatoSoup'?2:1;
 const impact=frames[contactIndex],hold=.18;
 const recovery=frames.slice(contactIndex+1).map(p=>({...p,offset:hold+(1-hold)*(p.offset-impact.offset)/(1-impact.offset)}));
 // Preserve mirrored handedness through recovery; fill:none restores the idle orientation after completion.
 if(sign<0)recovery[recovery.length-1]={...recovery.at(-1),transformOrigin:'50% 70%',transform:'translate(0%,0%) scaleX(-1) rotate(0deg) scale(1,1)'};
 return sprite.animate(deWiggle([{...impact,offset:0},{...impact,offset:hold},...recovery]),{duration,easing:'ease-out'});
}

function summonedArt(r,grade){
 const evo=foodEvolutionArt(r.id,grade);if(evo)return evo;
 const f=actorFrames.get(r.id);
 if(!f)return globalThis.summonCine?.fallbackArt(r.id,grade)||battleDishArt(r);
 const form=grade>=3?3:2;
 warmStrike(f.sheet+form);
 return '<span class="piece dishArt cookedActor form'+form+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(actor-'+f.sheet+form+'.webp);background-repeat:no-repeat;background-size:'+f.n*100+'% '+f.n*100+'%;background-position:'+f.x+'% '+f.y+'%"></span>';
}
function summonPreview(r,grade){
 if(!r.season&&dishArt(r).includes('recipeIngredientPreview'))return '<div class="summonPreview"><span>'+dishArt(r)+'<small>재료 미리보기</small></span></div>';
 if(!r.season&&!actorFrames.has(r.id)&&!Object.hasOwn(foodEvolutionR05,r.id)&&!Object.hasOwn(foodEvolutionHQ07,r.id)&&!Object.hasOwn(foodEvolutionSolo,r.id)&&!Object.hasOwn(foodEvolutionFrames,r.id)){
  const preview=dishArt(r);
  return preview.includes('recipeIngredientPreview')
   ? '<div class="summonPreview"><span>'+preview+'<small>재료 미리보기</small></span></div>'
   : '';
 }
 const cooked=r.season?foodEvolutionArt(r.id,1):dishArt(r),label=cooked.includes('recipeIngredientPreview')?'재료 미리보기':'완성 요리';
 return '<div class="summonPreview"><span>'+cooked+'<small>'+label+'</small></span><b>→</b><span>'+summonedArt(r,grade)+'<small>G'+grade+' '+foodMonsterName(r.id,grade)+'</small></span></div>';
}
function handLabel(hand){return rank(hand)[0].split(' · ')[0]}
function resultArt(recipe,grade){
 return summonedArt(recipe,grade);
}

// Decode on first preview or summon. Unavailable artwork falls back to
// the standard hit response. Animation cancellation restores the idle frame.
const strikeAtlas=new Map();
const strikeSheets=new Set(["b2","b3","c2","c3","d2","d3"]);
// Demand-driven recovery; six fixed atlas keys, no background timer.
const strikeLoads=new Map();
function warmStrike(key){
 if(!strikeSheets.has(key)||strikeAtlas.get(key)||typeof Image==='undefined')return;
 const old=strikeLoads.get(key),now=performance.now();
 // A stalled image request must not block attacks for the whole session.
 if(old?.pending){
  if(now-old.startedAt<8000)return;
  old.pending=false;
  old.retryAt=now+(old.attempt===1?1000:4000);
  return;
 }
 if(old&&(old.attempt>=3||now<old.retryAt))return;
 const state={attempt:(old?.attempt||0)+1,pending:true,retryAt:Infinity,startedAt:now};
 strikeLoads.set(key,state);
 strikeAtlas.set(key,null);
 let image;
 const finish=ok=>{
  if(strikeLoads.get(key)!==state||!state.pending)return;
  state.pending=false;
  if(ok&&image?.naturalWidth>0){strikeAtlas.set(key,image);return}
  state.retryAt=performance.now()+(state.attempt===1?1000:4000);
 };
 try{
  image=new Image();
  if(typeof image.decode==='function'){
   image.src='strike-'+key+'.webp';
   image.decode().then(()=>finish(true),()=>finish(false));
  }else{
   image.onload=()=>finish(true);
   image.onerror=()=>finish(false);
   image.src='strike-'+key+'.webp';
  }
 }catch{finish(false)}
}
function strikeActor(cell,dx,dy,role,id,grade){
 // 12/14: 새 r07/r08 진화 그림을 쓰는 요리몬은 예전 쿵푸 strike-*.webp 아틀라스로 바뀌면 안 된다 → 그림 교체 없이 진화 그림 그대로 돌진
 if(cell.querySelector('.food .evoActor'))return strikeEvolutionActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionHQ07,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionFrames,id)||Object.hasOwn(foodEvolutionSolo,id)||Object.hasOwn(foodEvolutionR05,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
 const frame=actorFrames.get(id);
 if(!frame)return null;
 const key=frame.sheet+(grade>=3?3:2);
 const atlas=strikeAtlas.get(key);
 if(!atlas){warmStrike(key);return null;}
 const sprite=cell.querySelector('.food .cookedActor');
 if(!sprite?.animate)return null;
 const sign=dx<0?-1:1;
 const length=Math.hypot(dx,dy)||1;
 const x=dx/length,y=dy/length;
 // #20: contact hold, recoil arc and settling follow-through.
 // The hit has already resolved. Never hold the simulation or the attack queue.
 const fast=role==='속사',heavy=role==='광역'||role==='보스';
 // Scale the director's mixer to the small board cells. The fallback is
 // used only by isolated atlas checks without the combat script.
 const mix=typeof impactMix==='undefined'?{anti:100,squash:100,follow:100}:impactMix;
 const amount=fast ? .25 : heavy ? .5 : .375;
 const anti=amount*mix.anti/100,squash=amount*mix.squash/100,follow=amount*mix.follow/100;
 const reach=fast?8:heavy?14:11;
 const lift=fast?2:heavy?6:4;
 const pose=(offset,distance,height,tilt,stretch,easing='ease-out')=>({
  offset,easing,backgroundImage:'url("strike-'+key+'.webp")',
  transformOrigin:'50% 75%',
  transform:'translate('+x*distance+'%,'+(y*distance-height)+'%) scaleX('+sign+') rotate('+tilt+'deg) scale('+(1/stretch)+','+stretch+')'
 });
 return sprite.animate(deWiggle([
  // Damage has resolved: show contact first, then recoil rather than a late wind-up.
  pose(0,reach,lift*.45,8*follow,1-.28*squash),
  pose(fast ? .15 : heavy ? .26 : .20,reach,lift*.45,8*follow,1-.28*squash,'ease-in-out'),
  pose(.40,reach*.63,lift,1,1+.26*squash),
  pose(.56,-3*anti,0,-4*anti,1-.10*anti,'ease-out'),
  pose(.74,1,0,4*follow,1+.08*squash),
  pose(.89,-2*follow,2*follow,-4*follow,1-.04*squash),
  pose(1,0,0,0,1)
 ]),{duration:fast?105:heavy?185:165});
}
