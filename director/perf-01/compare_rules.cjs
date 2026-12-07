'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const [aRoot,bRoot]=process.argv.slice(2);if(!aRoot||!bRoot)throw Error('Usage: node compare_rules.cjs /path/to/reference/www /path/to/public/runtime');
const read=(r,n)=>fs.readFileSync(path.join(r,n),'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const a=read(aRoot,'game.js'),b=read(bRoot,'game.js'),ad=read(aRoot,'data.js'),bd=read(bRoot,'data.js');
function block(s,start,end){const i=s.indexOf(start),j=s.indexOf(end,i+start.length);assert.ok(i>=0&&j>i,start);return s.slice(i,j);}
const scopes=[['unitDmg','function unitDmg(i)','function unitRate(i)'],['unitRate','function unitRate(i)','const sumCost'],
 ['calcBuffs','function calcBuffs(){','const grpOf'],['unitTick','function unitTick(dt)','function inArea'],
 ['castNext','function castNext(i)','const SFX_OF'],['castSkill','function castSkill(i,sc,noAwk)','function towerClear'],
 ['soda','case\'soda\':','case\'kirin\':'],['hurt','function hurt(m,dm,u,ci,force)','function kill'],
 ['innateSignature','const SIGF=','function sigTick'],['castGen','function castGen(i,s)','function applyProcs']];
const functions=scopes.map(([name,start,end])=>{const x=block(a,start,end),y=block(b,start,end);return{name,identical:x===y,referenceHash:sha(x),publicHash:sha(y)};});
function units(s){const c=vm.createContext({});vm.runInContext(s+';globalThis.unitFacts=UD.map(u=>({id:u.id,g:u.g,dmg:u.dmg,rate:u.rate,sm:u.sm,sp:u.sp,pas:u.pas,pv:u.pv,sks:u.sks}));',c);return JSON.parse(JSON.stringify(c.unitFacts));}
const au=units(ad),bu=units(bd);const out={scope:'Byte comparison and final data evaluation of named slices only; no ancestry, private latest integration, application or gameplay certification.',referenceGameHash:sha(a),publicGameHash:sha(b),referenceDataHash:sha(ad),publicDataHash:sha(bd),functions,selectedUnitFactsIdentical:JSON.stringify(au)===JSON.stringify(bu),referenceUnitCount:au.length,publicUnitCount:bu.length};
fs.writeFileSync(path.join(__dirname,'rule_comparison_results.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));
