'use strict';
const {readFileSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const html=readFileSync(require('node:path').join(__dirname,'../play/index.html'),'utf8');
function slice(a,b){
 const i=html.indexOf(a),j=html.indexOf(b,i+1);
 assert(i>=0&&j>i,a);
 return html.slice(i,j);
}
const catalog=new Function([slice('const JOKERS=[','function jokerExtraEligible'),
 slice('const JOKER_SIGILS=','// Paths are enabled'),
 slice('const JOKER_KEYWORDS=','function maybeJoker('),
 'return Object.values(JOKER_CATALOG).map(j=>({...j,summary:JOKER_KEYWORDS[j.id]}))'].join('\n'))();
assert.equal(catalog.length,36);
for(const c of catalog){
 for(const k of ['rarity','desc','iconKey','summary','illustrationKey','frameKey','trigger','effectType','effectParams','stackPolicy','procSource','soundKey','targetFilter'])assert(c[k],c.id+' '+k);
 assert(slice('function applyJoker(s,id)','const E={normal:').includes("case '"+c.id+"'"));
}
module.exports=catalog;
if(require.main===module)writeFileSync(process.argv[2],JSON.stringify(catalog,null,2)+'\n');
