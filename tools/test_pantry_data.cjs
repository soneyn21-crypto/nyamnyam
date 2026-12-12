'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=readFileSync(path.join(__dirname,'../play/index.html'),'utf8');
const model=html.slice(html.indexOf('const M=[['),html.indexOf('// Exact next-spin'));
function catalog(data){
 const sandbox={location:{search:'?recipeLab=1'},URLSearchParams,PANTRY_DATA:data};
 return JSON.parse(vm.runInNewContext(model+';JSON.stringify({M,VALUE,TAG,INGREDIENT_STEP,INGREDIENT_SUIT,recipes:[...RECIPE_POOL,...PANTRY]})',sandbox));
}
const base=catalog(null);
require('../play/pantry-data.js');
const {ingredients,recipes,worlds}=globalThis.PANTRY_DATA;
assert.equal(ingredients.length,74);
assert.equal(base.recipes.length,138);
assert.deepEqual(ingredients.slice(30).map(a=>a.name),'딸기 버터 설탕 소금 식용유 콩 옥수수 고구마 두부 배추 양배추 오이 고추 파프리카 가지 시금치 호박 오리고기 양고기 참치 오징어 문어 꽃게 바지락 랍스터 바나나 레몬 복숭아 망고 파인애플 수박 블루베리 코코넛 꿀 카카오 커피콩 아몬드 땅콩 생크림 간장 올리브 한라봉 포도 허브'.split(' '));
assert.deepEqual(ingredients.filter(a=>a.seasoning).map(a=>a.name),['설탕','소금','식용유','간장']);
const keys=new Set();
ingredients.forEach((a,i)=>{
 assert.equal(a.id,'raw'+i);
 assert(a.en&&a.ja&&a.icon&&a.category&&a.tag);
 assert([1,2,4,7].includes(a.rarity)&&a.suit>=0&&a.suit<=3&&a.step>=0&&a.step<=4);
 if(i<30)assert.deepEqual([[a.name,a.icon],a.rarity,a.tag,a.suit,a.step],
   [base.M[i],base.VALUE[i],base.TAG[i],base.INGREDIENT_SUIT[i],base.INGREDIENT_STEP[i]]);
 else assert(a.recipeIds.some(id=>recipes.some(r=>r.id===id&&[...r.need,...r.seasonings].includes(i))),a.name);
});
for(const r of [...base.recipes,...recipes]){
 const need=r.pantry?[...r.need,...r.need]:r.need;
 for(const key of ['id:'+r.id,'name:'+r.name.replaceAll(' ',''),'need:'+need.slice().sort((a,b)=>a-b).join(',')]){
   assert(!keys.has(key),key);
   keys.add(key);
 }
}
for(const r of recipes){
 assert.equal(r.need.length,new Set(r.need).size);
 assert(r.need.length>=2&&r.need.length<=5);
 assert(r.need.every(i=>!ingredients[i].seasoning));
 assert(r.seasonings.every(i=>ingredients[i].seasoning));
 assert(r.power>0&&r.method&&r.skill&&r.actorName&&r.appearance&&r.basicAttack);
}
assert.equal(worlds.length,10);
for(const pair of worlds){
 assert.equal(new Set(pair).size,2);
 assert(pair.every(i=>!ingredients[i].seasoning&&ingredients[i].rarity!==7));
}
const live=catalog(globalThis.PANTRY_DATA);
assert.equal(live.M.length,74);
for(const r of [...base.recipes,...recipes])assert.deepEqual(live.recipes.find(a=>a.id===r.id),r);
console.log('PASS',ingredients.length,'ingredients,',recipes.length,'new recipes,',live.recipes.length,'combined');
