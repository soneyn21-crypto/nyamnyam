// node tools/fx_catalog.cjs <directory> — read trusted game scripts only.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {engine,exactRanks}=require('./simulate_play.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,'../play',f),'utf8');
const html=read('index.html'),fx=read('feedback.js'),art=read('dishes.js');
function section(src,start,end){
 const a=src.indexOf(start),b=src.indexOf(end,a+start.length);
 assert(a>=0&&b>a,start);
 return src.slice(a,b);
}
const data=new Function('location',[
 'const tutorialActive=false;',
 section(html,'const M=[[','// Exact next-spin'),
 section(html,'function ingredientPattern','// Recipe rarity'),
 section(html,'function exchangeTier','function exchangeMethods'),
 section(html,'const impactOptions=', 'const impactPrefs'),
 section(fx,'const rankCelebrations=', 'let rankCelebrationNode'),
 section(fx,'const motifs=[','const motif=motifs'),
 section(art,'const impactMix=', 'const chefImpactAssets'),
 section(html,'const JOKER_TIER=', 'function jokerTier('),
 'return {M,VALUE,TIER,TAG,ingredientPattern,exchangeCost,exchangeCap,exchangeLabel,rankStrength,RANK,RANK_GRADE,ROYAL_COURSES,ROYAL_RECIPES,impactOptions,rankCelebrations,motifs,impactMix,JOKER_TIER_LABEL}'
].join('\n'))({search:''});
const g=engine(false),natural=exactRanks(g,1,false);
const {M,VALUE,TIER,TAG,rankStrength,RANK,RANK_GRADE,ROYAL_COURSES,ROYAL_RECIPES}=data;
const ingredients=M.map(([name],i)=>({id:'raw'+i,name,pattern:data.ingredientPattern(i),value:VALUE[i],
 tier:TIER[VALUE[i]],role:TAG[i],probability:g.singleDrawProbability(i,1)}));
const royal=ROYAL_COURSES.map(hand=>{
 const r=ROYAL_RECIPES.find(r=>hand.every(i=>r.need.includes(i)));
 assert(r);assert.equal(g.rankKey(hand),'royal');
 return {id:r.id,name:r.name,ingredients:hand.map(i=>'raw'+i),skill:r.skill,
  probability:120*hand.reduce((p,i)=>p*ingredients[i].probability,1)};
});
assert(Math.abs(royal.reduce((p,c)=>p+c.probability,0)-natural.probabilities.royal)<1e-12);
const levelFor=new Function('key',section(fx,'const level=({straight:','const groups=rankVisualGroups')+'return level');
const timings=new Function('still','moving','level',
 'let end=0;const stops=[];moving.forEach((s,i)=>{'+section(fx,'end=still?i*24','const f=s.querySelector')+
 '});'+section(fx,'const hit=end+40','try{scoreReels')+'return {stops,hit}');
const ranks=Object.keys(RANK).sort((a,b)=>rankStrength(b)-rankStrength(a)).map(key=>{
 const [name,bonus,rule]=RANK[key],level=levelFor(key);
 const [praise,color,symbol,power]=data.rankCelebrations[key]||[];
 const full=level>=4;
 return {key,name,rule,grade:RANK_GRADE[key],strength:rankStrength(key),bonus,goldBonus:bonus*2,
  probability:natural.probabilities[key],tutorial:/^[0-9,]+$/.test(key),fx:{
   level,scope:full?'field':level>=2?'battleMoment':level?'stamp':'none',
   stampMs:level?950+level*170:0,extraMs:full?900+power*75:level>=2?1250:0,
   plaque:full?{praise,color,symbol,stars:power,starMs:650+power*35}:null,
   hitMs:level?timings(false,Array(5).fill(0),level).hit:null,
   reducedHitMs:level?timings(true,Array(5).fill(0),level).hit:null,
   pulseMs:[8,9,[8,55,9],19,[13,65,18],[15,42,23],[22,48,30]][level],
   motifOffsetMsHz:data.motifs[level]}};
});
assert.equal(ranks.length,15);assert.equal(ranks.filter(r=>r.tutorial).length,7);
assert(ranks.every(r=>r.probability>0&&r.fx.level>=0));
const exchanges=[0,1,2,3].map(method=>{
 const s={exchangeCoupon:method};
 return {method,name:data.exchangeLabel(s),coins:data.exchangeCost(s),cap:data.exchangeCap(s),
  hermesCoins:data.exchangeCost({...s,chef:{id:'hermes'}})};
});
exchanges.push({method:-1,name:'만능 재료',coins:0,cap:7,requires:'wild'});
const slot={basis:'일반 모드 첫 공급 5칸. 고정·교환·재공급 전. 모든 순열을 중복 조합별로 합산.',hands:natural.hands,
 ingredients,royal,ranks,exchanges,hold:{max:4,cost:0},rankKey:section(html,'function rankKey(hand)','function rankStrength'),
 cooking:'원재료 G1. 일반 조리 G2, 최고급 레시피 G3 하한. 황금 조커는 족보 공격 보너스만 2배.',
 exchange:'고정 칸 제외, 족보 상승 우선. 목표 신수 재료와 전투 기여도 비교 후 선택창에서 직접 확정.',
 timing:[1,2,3,4,5].map(n=>({moving:n,stopsMs:timings(false,Array(n).fill(0),0).stops,
 reducedStopsMs:timings(true,Array(n).fill(0),0).stops})),stopHz:[523,587,659,784,880],
 trigger:'공급·다시 돌리기·교환. 마지막 정지 +40ms +14ms × level 후 족보 표시. 새 공급과 화면 이탈 시 취소.',
 skip:'강화 연출 끔은 추가 패널 생략. 동작 줄이기는 별 입자와 진동 비활성화.'};
const cards=require('./joker_catalog.cjs');
const reveal=html.match(/chime\(info\.revealHz,\.12,0\)[^}]*\},(\d+)\+i\*(\d+)\)/);
assert(reveal,'Recheck joker reveal markers');
const legendary=html.match(/chime\(info\.revealHz,(\.\d+),0,(\d+)\);/);
assert(legendary,'Recheck legendary reveal');
const manifest={scope:'일반 모드. ms, Hz. Web Audio 합성음. 독립 효과를 확인하지 못한 항목은 미확정.',
 controls:Object.fromEntries(data.impactOptions.map(([id,name])=>[id,name])),slot,
 impact:{trigger:'체력 감소 확정 후 첫 렌더',scope:'피격 대상',mix:data.impactMix,
   flashMs:{heavy:200,other:130,reduced:180},maxContacts:8,simulationPauseMs:0,
   sound:{trigger:'강한 공격 또는 보스 피격, 강화 연출과 모션 사용',cooldownMs:280,
     type:'triangle',heavyHz:[195,78],bossHz:[150,52],durationMs:120,cameraPx:1,cameraMs:120}},
 jokers:data.JOKER_TIER_LABEL.map((name,i)=>({name,tier:i,flipStartMs:[0,1,2,3].map(n=>+reveal[1]+n*reveal[2]),
  flipMs:340,flipHz:[cards.find(c=>c.tier===i).revealHz,...(i===4?[+legendary[2]]:[])],flipAudioMs:i===4?1000*legendary[1]:120,medallionMs:i===4?420:0,selectHz:[cards.find(c=>c.tier===i).selectHz,[660,784,988,1175,1568][i]],
  selectMs:320,pulseMs:12})),
 arrival:['hidden','guardian','prismatic','gold','rare'].map(kind=>{
   const special=['hidden','guardian'].includes(kind);
   return {kind,durationMs:special?1950:1550,quietMs:1100,enhancedHz:[special?392:523,kind==='prismatic'?1568:1046],
    audioMs:420,pulseMs:special?[65,45,95]:[35,25,60]};
 }),
 unknown:['독립 치명타 연출','태초 소환','신화 등급과 G등급의 대응 관계'],
 source:['play/index.html','play/feedback.js','play/dishes.js','tools/simulate_play.cjs']};
const out=process.argv[2];
assert(out,'pass output folder');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'FX_AUDIO_MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('PASS',natural.hands,'hands',ranks.length,'ranks',royal.length,'royal',ingredients.length,'ingredients');
