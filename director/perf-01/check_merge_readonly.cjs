// Read-only Q-05 regression: drawBar -> mergeCount -> mergePairs -> unlockFirst.
// Baseline-only extraction, with an isolated proposal; no production files changed.
// node check_merge_readonly.cjs <exp/v104 source directory>
'use strict';
function audit(src){
  const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0)throw Error('Source boundary changed: '+a);return s.slice(i,j)};
  const line=(s,re)=>{const v=s.split(/\r?\n/).find(l=>re.test(l));if(!v)throw Error('Missing '+re);return v};
  const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Marker changed: '+a);return s.replace(a,b)};
  const gr=line(src.ui,/^function GR\(/),seed=line(src.ui,/^function seedGR\(/);
  const deck=between(src.game,'function deckOf(','// 판이 꽉 차고');
  const mergeAt=between(src.game,'function mergeAt(','function canCraft(');
  const merge=between(src.game,'function mergePairs(','// 자동 정리 (v105c)');
  const bar=between(src.game,'function drawBar(','function draw(){');
  const odds=line(src.data,/^const MERGE_OK=/);
  const patched=once(once(once(merge,'function mergePairs(){','function mergePairs(commit=false){'),'!unlockFirst(g+1)','!(commit?unlockFirst(g+1):canUnlockFirst(g+1))'),'const p=mergePairs();','const p=mergePairs(true);');
  const pred='function canUnlockFirst(g){return g<=LEG&&!!M&&UD.some(u=>u.g===g&&!M.un.includes(u.id))}';
  const code=[
    'let _gs=0;'+gr+'\n'+seed+'\n'+odds,
    'const LEG=4,HID=8,UD=Array.from({length:12},(_,i)=>({id:"g"+Math.floor(i/3)+"_"+i%3,g:Math.floor(i/3),n:"fixture"+i})).concat([{id:"g4_0",g:4,n:"fixture12"},{id:"g4_1",g:4,n:"fixture13"}]);',
    'const U=Object.fromEntries(UD.map(u=>[u.id,u])),GN=["0","1","2","3","4"],GC=GN;',
    'let G,M,saves=0,banners=0,used=[];const NC=()=>G.cells.length,goalScan=()=>({used}),saveMeta=()=>{saves++},banner=()=>{banners++};',
    'const noop=()=>{},SFX=new Proxy({},{get:()=>noop}),toast=noop,fx=noop,txt=noop,arrange=noop,notify=noop,cellC=()=>[0,0],putUnit=(i,k)=>{G.cells[i]={k,st:1,cd:GR()*.5}};',
    'const BAR=[{id:"sum",x:0,y:0,w:10,h:10}],cx=new Proxy({},{get:(t,k)=>t[k]??noop}),rr=noop,fitImg=noop,label=noop,sumCost=()=>20;',
    deck,mergeAt,'if(false){}',pred,
    'return function(f,s,draws,act){M={un:f.un.slice(),deck:JSON.parse(JSON.stringify(f.deck)),goal:f.goal||null};G={cells:JSON.parse(JSON.stringify(f.cells)),mode:f.mode||"normal",coins:f.coins??0,st:{merges:0}};used=f.used||[];seedGR(s);',
    'const snap=()=>({un:M.un.slice(),deck:JSON.parse(JSON.stringify(M.deck)),coins:G.coins,cells:JSON.parse(JSON.stringify(G.cells)),rng:_gs>>>0,saves,banners,flash:G.flash||0,merges:G.st.merges});',
    'const before=snap();let count=null;for(let i=0;i<draws;i++)drawBar();if(draws)count=mergeCount();const after=snap();if(act)mergeAll();return {before,after,final:snap(),count}}'
  ];
  const run=(mode,f,s,draws,act=false)=>new Function(code.slice(0,8).concat(mode==='candidate'?patched:merge,bar,code.slice(8)).join('\n'))()(f,s,draws,act);
  const c=(k,st=1,lock=false)=>({k,st,lock});
  const fixtures=[
    {name:'rare_two_star_missing_hero',cells:[c('g2_0',2),c('g2_0',2)],un:['g2_0'],deck:{},mutates:true},
    {name:'hero_two_star_missing_legend',cells:[c('g3_0',2),c('g3_1',2)],un:['g3_0','g3_1'],deck:{},mutates:true},
    {name:'tower_missing_hero',cells:[c('g2_0',2),c('g2_0',2)],un:['g2_0'],deck:{},mode:'tower',mutates:true},
    {name:'enough_coins_still_unlocks',cells:[c('g2_0',2),c('g2_0',2)],un:['g2_0'],deck:{},coins:500,mutates:true},
    {name:'locked_material',cells:[c('g2_0',2,true),c('g2_0',2)],un:['g2_0'],deck:{}},
    {name:'goal_reserved_hero',cells:[c('g3_0',2),c('g3_1',2)],un:['g3_0','g3_1'],deck:{},goal:'fixture',used:[0]},
    {name:'rare_one_star',cells:[c('g2_0'),c('g2_0')],un:['g2_0'],deck:{}},
    {name:'already_owned_hero',cells:[c('g2_0',2),c('g2_0',2)],un:['g2_0','g3_0'],deck:{}},
    {name:'different_stars',cells:[c('g2_0'),c('g2_0',2)],un:['g2_0'],deck:{}},
    {name:'empty_board',cells:[null,null],un:[],deck:{}},
    {name:'three_identical',cells:[c('g2_0',2),c('g2_0',2),c('g2_0',2)],un:['g2_0'],deck:{},mutates:true}
  ];
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const rows=[];
  for(const f of fixtures){
    const row={name:f.name,baselineRenderMutation:0,candidateRenderMutation:0,explicitActionMatches:0,renderedVsHeadlessCandidate:0};
    for(let s=1;s<=128;s++){
      const a=run('baseline',f,s,60,true),b=run('candidate',f,s,60,true);
      const h=run('baseline',f,s,0,true),j=run('candidate',f,s,0,true);
      row.baselineRenderMutation+=!eq(a.before,a.after);
      row.candidateRenderMutation+=!eq(b.before,b.after);
      row.explicitActionMatches+=eq(h.final,j.final);
      row.renderedVsHeadlessCandidate+=eq(b.final,j.final);
      if(s===1&&f.name==='rare_two_star_missing_hero')row.example={before:a.before,baselineAfter:a.after,candidateAfter:b.after,candidateAction:b.final};
    }
    if(row.baselineRenderMutation!==(f.mutates?128:0)||row.candidateRenderMutation!==0||row.explicitActionMatches!==128||row.renderedVsHeadlessCandidate!==128)throw Error(JSON.stringify(row));
    rows.push(row);
  }
  return {seeds:128,fixtures:rows,caseCount:rows.length*128,scope:'actual source functions, synthetic units, mocked renderer and putUnit; baseline-only, not integrated game'};
}
if(typeof module!=='undefined'){
 module.exports=audit;
 if(require.main===module){try{const fs=require('node:fs'),path=require('node:path'),root=process.argv[2]||'.';console.log(JSON.stringify(audit(Object.fromEntries(['ui','game','data'].map(n=>[n,fs.readFileSync(path.join(root,n+'.js'),'utf8')]))),null,2));}catch(e){console.error(e.message);process.exitCode=1}}
}
