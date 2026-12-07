// P-01 source-level targeting experiment; read-only, not a game patch.
// node check_target_cache.cjs <exp/v104 source directory>
'use strict';
function audit(game,ui){
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0)throw Error('Changed source boundary: '+a);return s.slice(i,j)};
const path=cut(game,"const PATH=","// ── 판 칸"),target=cut(game,"function targetable(","function inArea("),gr=ui.split("\n").filter(l=>/^function (GR|seedGR)\(/.test(l)).join("\n");
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Changed source marker: '+a);return s.replace(a,b)};
let patched=once(target,"function findTarget(x,y,u)","function findTarget(x,y,u,pos=ppos)");
patched=once(patched,"const[mx,my]=ppos(m.p);const d=","const[mx,my]=pos(m.p);const d=");
patched=once(patched,"function unitTick(dt){","function unitTick(dt){const cache=new Map();const pos=p=>{if(cache.has(p))return cache.get(p);const a=ppos(p);cache.set(p,a);return a};");
patched=once(patched,"const t=findTarget(x,y,u);","const t=findTarget(x,y,u,pos);");
const make=mode=>new Function("f","seed",[
"let _gs=0,calls=0;",gr,path.replace("function ppos(p){","function ppos(p){calls++;"),
"const G={B:{reveal:f.reveal,mana:.1},mons:[],cells:[],shots:[]},LEG=4,UNOP=new Set();",
"const U={a:{rng:160,sp:'normal',rate:1,g:2,sks:[]},b:{rng:400,sp:'snipe',rate:1,g:3,sks:[]},c:{rng:300,sp:'under',rate:1,g:4,sks:[]},d:{rng:350,sp:'multi',n2:3,rate:1,g:5,sks:[{e:'multi',p:.5}],hasMana:true}};",
"const cellC=i=>[55+(i%6)*55,110+Math.floor(i/6)*55],unitDmg=i=>10+i,unitRate=i=>1;let sounds=0,casts=0,steps=0;const SFX={shot(){sounds++}};",
"function sigTick(c,i){if(f.mutate&&i%4===0&&G.mons.length){const m=G.mons[(i+steps)%G.mons.length];m.p+=17;m.hid=m.hid?0:.3;}}",
"function castNext(i){casts++;if(f.mutate&&G.mons.length){const m=G.mons[i%G.mons.length];m.hp-=20;m.p-=40;}}",
mode==="candidate"?patched:target,
"seedGR(seed);G.mons=Array.from({length:f.n},(_,i)=>({id:i,p:f.ties?Math.floor(i/2)*23-15:(i*31+seed*7)%1396-30,hp:i%11===0&&f.status?0:100+(i%5)*10,inv:f.status&&i%7===0?.3:0,digging:i%2===0,hid:f.status&&i%9===0?.3:0}));",
"G.cells=Array.from({length:f.u},(_,i)=>({k:'abcd'[i%4],cd:0,born:0,at:0,dis:0,web:0,mana:i%4===3?99:0}));",
"for(steps=0;steps<3;steps++){G.cells.forEach(c=>c.cd=0);unitTick(1/30)}",
"return {calls,state:JSON.stringify({G,sounds,casts,rng:_gs})};"
].join("\n"));
const a=make("base"),b=make("candidate");let total=0,pass=0,oldCalls=0,newCalls=0,heavy=null;
for(const n of [0,1,20,80,99])for(const u of [1,15,24,30])for(const status of [false,true])for(const mutate of [false,true])for(const ties of [false,true])for(const reveal of [false,true])for(const seed of [1,7,41,111]){const f={n,u,status,mutate,ties,reveal};const x=a(f,seed),y=b(f,seed);total++;pass+=x.state===y.state;oldCalls+=x.calls;newCalls+=y.calls;if(n===99&&u===24&&!status&&!mutate&&!ties&&!reveal&&seed===1)heavy={before:x.calls,after:y.calls,same:x.state===y.state};}
if(pass!==total||total!==1280||newCalls>=oldCalls)throw Error("Target cache regression: "+JSON.stringify({total,pass,oldCalls,newCalls}));
return {total,pass,oldCalls,newCalls,heavy,reduction:100*(1-newCalls/oldCalls),scope:"Actual ppos/targetable/findTarget/unitTick; synthetic unit data, sigTick/castNext and sound stubs. Calls, not FPS or elapsed-time improvement."};
}
if(typeof module!=="undefined"){module.exports=audit;if(require.main===module){try{const fs=require("node:fs"),p=require("node:path"),root=process.argv[2]||".";console.log(JSON.stringify(audit(fs.readFileSync(p.join(root,"game.js"),"utf8"),fs.readFileSync(p.join(root,"ui.js"),"utf8")),null,2));}catch(e){console.error(e.message);process.exitCode=1}}}
