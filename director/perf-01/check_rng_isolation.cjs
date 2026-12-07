// Q-05 source-level regression companion. Reads only; not a game patch.
// Run: node check_rng_isolation.cjs <exp/v104 source directory>
// Intended for the documented baseline; changed extraction boundaries require review.
'use strict';
function audit(src) {
  const find=(s,re)=>{const l=s.split(/\r?\n/).find(x=>re.test(x));if(!l)throw Error('Source boundary changed: '+re);return l};
  const between=(s,start,end)=>{const a=s.indexOf(start),b=s.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Source boundary changed: '+start);return s.slice(a,b)};
  const replaceOnce=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Expected exactly one source marker: '+a);return s.replace(a,b)};
  const gr=find(src.ui,/^function GR\(/),seed=find(src.ui,/^function seedGR\(/);
  const grade=find(src.eq,/^function eqRollGrade\(/);
  const sugar=find(src.game,/^ if\(G\.sugarT>0\)/);
  const sugarCandidate=replaceOnce(sugar,'if(GR()<.3)','if((mode==="split"?VR():GR())<.3)');
  const roll=between(src.home,'function rollGacha(','function gachaPanel(');
  if((roll.match(/Math\.random\(\)/g)||[]).length!==2)throw Error('Unexpected rollGacha RNG sites');
  const rollCandidate=roll.replaceAll('Math.random()','(mode==="split"?ER():Math.random())');
  const gacha=find(src.data,/^const GACHA=/);
  const shards=find(src.data,/^const SHARD_DUP=/);
  const pity=find(src.home,/^const GPITY=/);
  const cfg=between(src.data,'const UNLOCK_CFG=','// 자동화 상품 권한 구조');
  const hero=between(src.game,'function heroShots(','function drawHero(');
  const clamp=find(src.game,/^function drawFx0\(/).match(/const pdt=(.*?);G\.lpT=T/);
  if(!clamp||!find(src.game,/^function drawFx0\(/).includes('heroShots(pdt)'))throw Error('Render coupling changed; review manually');
  const sugarSrc=[
    'let _gs=0,vs=0x12345678;'+gr+'\n'+seed+'\n'+grade,
    'function VR(){vs=(Math.imul(vs,1664525)+1013904223)>>>0;return vs/4294967296}',
    'let G={sugarT:1,sugarTick:0,sugarD:5},al=Array.from({length:5},(_,i)=>({p:i,hp:100})),dt=.1,marks=0;',
    'function hurt(o,d){o.hp-=d} function ppos(p){return[p,p]} function sparks(){marks++}',
    'return function(s){seedGR(s);if(mode!=="omit"){'+sugarCandidate+'}else{for(const o of al)hurt(o,G.sugarD)}',
    'return {hp:al.map(o=>o.hp),grades:Array.from({length:20},()=>eqRollGrade(148,false)),marks}}'
  ].join('\n');
  // Production weights, duplicate amounts and pity rule; synthetic unit pool.
  const gachaSrc=[
    'let s=0,e=0;const Math=Object.create(globalThis.Math);Math.random=()=>{s=(globalThis.Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};',
    'function ER(){e=(globalThis.Math.imul(e,1664525)+1013904223)>>>0;return e/4294967296}',
    pity,gacha,shards,cfg,
    'const UD=Array.from({length:16},(_,i)=>({id:"test"+i,g:i%8})),HID=8;let M={un:[],sh:{},gpity:0,kess:0};',
    rollCandidate,
    'return function(seed,burn){s=seed;e=seed;for(let i=0;i<burn;i++)Math.random();const draws=[],pities=[];for(let i=0;i<40;i++){draws.push(rollGacha("g"));pities.push(M.gpity)}return {draws,pities,M}}'
  ].join('\n');
  const heroSrc=[
    'let _gs=0;'+gr+'\n'+seed,
    'const m={hp:100,p:45};let G={hb:[{t:m,x:0,y:0,dm:5}],lpT:0},T=0,hits=0;',
    'const ppos=p=>[p,0],hval=()=>0,heroSheet=()=>null,heroK=()=>"fixture",IM={},myJob=()=>({shot:"#fff"}),sparks=()=>{},cx={beginPath(){},arc(){},fill(){}};',
    'function hurt(o,d){o.hp-=d;hits++}',
    hero,
    'return function(s,times){seedGR(s);for(const t of times){T=t;const pdt='+clamp[1]+';G.lpT=T;heroShots(pdt)}return {hits,hp:m.hp,shots:G.hb.length,next:GR()}}'
  ].join('\n');
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const out={seeds:256,sugar:{baselineMismatch:0,candidateMismatch:0,damageMatches:0},gacha:{baselineMismatch:0,candidateMismatch:0,pityAndEssencePass:0},heroRender:{baselineMismatch:0,example:null}};
  for(let s=1;s<=out.seeds;s++){
    const run=m=>new Function('mode',sugarSrc)(m)(s);
    const a=run('original'),b=run('omit'),c=run('split');
    out.sugar.baselineMismatch+=!same(a.grades,b.grades);out.sugar.candidateMismatch+=!same(c.grades,b.grades);out.sugar.damageMatches+=same(a.hp,b.hp)&&same(c.hp,b.hp);
    const g=(m,n)=>new Function('mode',gachaSrc)(m)(s,n);
    const p=g('original',0),q=g('original',17),u=g('split',0),v=g('split',17);
    out.gacha.baselineMismatch+=!same(p,q);out.gacha.candidateMismatch+=!same(u,v);
    out.gacha.pityAndEssencePass+=u.M.kess===40&&u.pities.every(n=>n>=0&&n<20)&&u.draws.length===40;
    const hr=t=>new Function(heroSrc)()(s,t);
    const h=hr([.05,.1]),j=hr([.1]);
    out.heroRender.baselineMismatch+=!same(h,j);
    if(s===1)out.heroRender.example={twoFrames:h,oneLongFrame:j};
  }
  // A negative control must actually reproduce the baseline defect.
  if(out.sugar.baselineMismatch!==256||out.gacha.baselineMismatch!==256||out.heroRender.baselineMismatch!==256)throw Error('Baseline reproduction changed: '+JSON.stringify(out));
  if(out.sugar.candidateMismatch!==0||out.sugar.damageMatches!==256||out.gacha.candidateMismatch!==0||out.gacha.pityAndEssencePass!==256)throw Error('Candidate isolation experiment failed: '+JSON.stringify(out));
  return out;
}
if(typeof module!=='undefined'){
  module.exports=audit;
  if(require.main===module){
    const fs=require('node:fs'),path=require('node:path'),root=process.argv[2]||'.';
    try{
      const src=Object.fromEntries(['ui','game','eq','home','data'].map(n=>[n,fs.readFileSync(path.join(root,n+'.js'),'utf8')]));
      console.log(JSON.stringify(audit(src),null,2));
      console.log('PASS: baseline reproduction + isolated candidate experiment; NOT integrated game/device validation.');
    }catch(e){console.error(e.message);process.exitCode=1}
  }
}
