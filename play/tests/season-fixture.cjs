// Isolated logic tests only. No flag, image stand-in or test query in production.
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync(require.resolve('../season-recipes.js'),'utf8');
const catalog=vm.runInNewContext(script+';seasonKitchen.recipes',{});
module.exports=async page=>{
 const flags=Object.fromEntries(catalog.map(r=>[r.id,'art/evo-hq-r08-'+r.id+'.webp']));
 await page.route('**/season-art.js*',r=>r.fulfill({
  contentType:'text/javascript',body:'globalThis.seasonArt='+JSON.stringify(flags)
 }));
};
