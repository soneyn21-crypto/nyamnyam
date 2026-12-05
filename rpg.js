// 신수 원정 — 메이플식 횡스크롤 성장 RPG (시험판)
'use strict';
const $=s=>document.getElementById(s);
const av=p=>p+(window.AV&&AV[p]?'?v='+AV[p]:'');
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>{n=Math.floor(n);return n>=1e8?(n/1e8).toFixed(1)+'억':n>=1e4?(n/1e4).toFixed(n>=1e5?0:1)+'만':String(n)};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const PROF=store.get('fd_prof')||'주형';
const M=store.get('fd2_meta_'+PROF)||{};
const KR='fd2_rpg_'+PROF;
const LOWFX=!!M.lowfx;

// ---------- 이미지 ----------
const IM={};
function load(n){if(IM[n])return IM[n];const i=new Image();i.src=av('a/'+n+'.webp');IM[n]=i;return i}
const ok=n=>{const i=IM[n];return i&&i.complete&&i.naturalWidth>0};
function fxT(n,col){const key='fxw_'+n+col;if(IM[key])return key;const im=IM['fxw_'+n];if(!im||!im.naturalWidth)return null;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.78;q.fillStyle=col;q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='lighter';q.globalAlpha=.4;q.drawImage(im,0,0);c.naturalWidth=c.width;c.complete=true;IM[key]=c;return key}
['flash','star','orb','shock','slash','xslash','streak','shard_m','smoke','arc'].forEach(n=>load('fxw_'+n));
['ui_coin','ui_gem','ui_ticket','u_rw_coin'].forEach(load);

// ---------- 직업·주인공 ----------
const SEX=M.heroSex==='f'?'f':'m';
let JOB=M.heroJob||'pat';if(JOB==='jelly'&&SEX==='f')JOB='pat';
const JOBS={pat:{n:'용기사',kind:'melee',c:'#ff8a5a'},boba:{n:'신궁',kind:'ranged',c:'#5fd3c8'},cotton:{n:'성좌 마도사',kind:'magic',c:'#b08bff'},jelly:{n:'신수 소환사',kind:'summoner',c:'#7be0a0'}};
const J=JOBS[JOB]||JOBS.pat;
const HERO='hero_'+SEX+'_'+JOB;load(HERO);

// ---------- 신수(소환수) ----------
const ULTS={u65:['sk_n11','pop'],u64:['sk_n10','implode'],u63:['sk_n09','wipe'],u62:['sk_n08','twist'],u61:['sk_n07','pop'],u60:['sk_n06','spin'],u59:['sk_n05','spin'],u58:['sk_n04','pop'],u57:['sk_n03','spin'],u56:['sk_u51','pop'],u55:['sk_n02','pop'],u53:['sk_n01','pop'],u45:['sk_kraken','pop'],u43:['sk_obsidian','pop'],u42:['sk_haetae','pop'],u41:['sk_kumiho','spin'],u51:['sk_crystal','twist'],u23:['sk_chili','pop']};
const owned=(Array.isArray(M.un)?M.un:[]).filter(k=>U[k]);
const SPOOL=owned.length?owned:Object.keys(U).slice(0,3);

// ---------- 저장 ----------
const R=Object.assign({lv:1,exp:0,gold:0,stone:3,cube:1,inv:[],eq:{},map:0,boss:0,uid:1,sum:null,ride:false},store.get(KR)||{});
if(!R.sum||!R.sum.length)R.sum=SPOOL.slice().sort((a,b)=>U[b].g-U[a].g).slice(0,3+(R.lv>=10?1:0)+(R.lv>=20?1:0));
R.sum=R.sum.filter(k=>U[k]);
if(!R.eq.wpn&&!R.inv.length){const w=mkItem('wpn',0,1,0);R.eq.wpn=w}
function save(){store.set(KR,R)}
setInterval(save,10000);addEventListener('pagehide',save);
R.sum.forEach(k=>{load('us_'+k);load('uc_'+k);const u=ULTS[k];if(u)load(u[0])});
['sk_n01'].forEach(load);

// ---------- 탈것 ----------
const MTIMG={mt1:'mt_mt1',mt2:'mt_mt2',mt3:'mt_mt3',mt4:'mt_mt4',mt5:'uc_u53',mt6:'uc_u55',mt7:'uc_u59',mt8:'uc_u43',mt9:'uc_u63'};
const MTG={mt1:0,mt2:1,mt3:2,mt4:3,mt5:4,mt6:5,mt7:6,mt8:7,mt9:8};
const myMt=(M.eqMt&&(M.gear||{})[M.eqMt])?M.eqMt:null;
if(myMt)load(MTIMG[myMt]);

// ---------- 장비 ----------
const SLOTS=[['wpn','무기','⚔️'],['hat','모자','⛑️'],['top','상의','🥋'],['bot','하의','👖'],['shoe','신발','👢'],['glove','장갑','🧤'],['ring','반지','💍'],['cape','망토','🧣']];
const SLN=Object.fromEntries(SLOTS.map(s=>[s[0],s]));
const PRE=['캐러멜','사탕 결정','천궁','천제'];
const POT=[['atkP','공격력',v=>`+${v}%`],['hpP','체력',v=>`+${v}%`],['crit','치명타',v=>`+${v}%`],['boss','보스 피해',v=>`+${v}%`],['goldP','골드 획득',v=>`+${v}%`]];
function rollPot(g){const n=g>=6?3:g>=4?2:g>=2?1:0,a=[];for(let i=0;i<n;i++){const p=pick(POT),v=Math.max(1,Math.round((p[0]==='crit'?1:2)+g*(p[0]==='crit'?.6:1.2)*rnd(.5,1.2)));a.push([p[0],v])}return a}
function mkItem(slot,g,lv,reg){return{id:R.uid++,slot,g,lv,reg:reg||0,star:0,pot:rollPot(g)}}
function itemStat(it){const k=1+it.g*.45,sb=1+it.star*.07,s={atk:0,hp:0,crit:0};
 if(it.slot==='wpn')s.atk=(6+it.lv*1.8)*k*sb+it.star*2;
 else if(it.slot==='ring'){s.atk=(2+it.lv*.5)*k*sb;s.crit=1+it.g*.5}
 else if(it.slot==='cape'){s.atk=(1.5+it.lv*.4)*k*sb;s.hp=(10+it.lv*3)*k*sb}
 else if(it.slot==='glove'){s.atk=(1+it.lv*.5)*k*sb;s.hp=(8+it.lv*3)*k*sb}
 else s.hp=(20+it.lv*6)*k*sb;
 return s}
function itemName(it){return `${GN[it.g]} ${PRE[it.reg]||''} ${SLN[it.slot][1]}`}

// ---------- 능력치 ----------
let ST={};
function calc(){const s={atk:8+R.lv*2.6,hp:120+R.lv*26,crit:5,atkP:0,hpP:0,boss:0,goldP:0};
 for(const k in R.eq){const it=R.eq[k];if(!it)continue;const a=itemStat(it);s.atk+=a.atk;s.hp+=a.hp;s.crit+=a.crit;for(const[p,v]of it.pot)s[p]+=v}
 s.col=Math.min(30,(owned.filter(k=>U[k].g>=5).length)*2);s.atkP+=s.col;s.atk*=1+s.atkP/100;s.hp*=1+s.hpP/100;s.crit=Math.min(80,s.crit);
 if(J.kind==='summoner')s.sumMul=1.5;else s.sumMul=1;
 s.cp=Math.round(s.atk*10*(1+s.crit/100)*(1+s.boss/200)+s.hp*1.5+R.sum.reduce((a,k)=>a+U[k].g*120,0));ST=s;return s}
const expNeed=lv=>Math.floor(22*Math.pow(lv,1.75)+30);

// ---------- 지역 ----------
const RMAPS=[
 {n:'캐러멜 숲',lv:1,mons:['bean','cat','mouse','ant'],ml:[1,6],sky:['#ffb36b','#ffe2b0'],hill:'#c9783f',hill2:'#a65a2a',ground:'#8a5530',top:'#9be36a',plat:'#c98a4c',deco:'tree'},
 {n:'사탕 결정 동굴',lv:8,mons:['beetle','crow','snail','hop'],ml:[8,13],sky:['#2b1a4a','#6a3f8f'],hill:'#4a2f72',hill2:'#3a2260',ground:'#3d2a5a',top:'#c79bff',plat:'#7a56b8',deco:'crystal'},
 {n:'구름 위 천궁',lv:15,mons:['mosq','snake','hedge','mole'],ml:[15,20],sky:['#6fc3ff','#e6f6ff'],hill:'#ffffff',hill2:'#d8ecff',ground:'#e9d6a8',top:'#ffe48a',plat:'#f3e2b8',deco:'cloud'},
 {n:'천궁 정상 · 대왕의 방',lv:18,mons:[],ml:[22,22],sky:['#1d0f2e','#8a2b3a'],hill:'#3a1a3a',hill2:'#2a1030',ground:'#4a2a2a',top:'#ff8a5a',plat:'#7a3a3a',deco:'pillar',boss:'bdrag'}];
RMAPS.forEach(m=>m.mons.forEach(k=>load('ms_'+k)));load('ms_bdrag');
const GY=470;let MW=2600;
let PLATS=[];
function buildMap(i){const m=RMAPS[i];MW=i===3?1500:2600;PLATS=[];
 let seed=i*977+13;const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 if(i<3){for(let x=260;x<MW-320;x+=r()*160+220){const y=GY-110-r()*150,w=140+r()*140;PLATS.push({x,y,w});if(r()<.45&&y>230)PLATS.push({x:x+w*.3+r()*60,y:y-120-r()*40,w:110+r()*80})}}
 else{PLATS.push({x:260,y:GY-130,w:180},{x:MW-440,y:GY-130,w:180},{x:MW/2-90,y:GY-230,w:180})}
 bgCache={}}
const surfaces=()=>[{x:0,y:GY,w:MW,g:1}].concat(PLATS);

// ---------- 화면 ----------
const cv=$('cv'),cx=cv.getContext('2d');let OY=0,W=0,H=0,S=1,DPR=1,VW=900,GH=540,camX=0,shake=0,black=0,flash=0,hs=0;
const TOUCH=('ontouchstart' in window)||matchMedia('(pointer:coarse)').matches;if(TOUCH)document.body.classList.add('touch');
function fit(){W=innerWidth;H=innerHeight;const q=M.q||'hi';DPR=Math.min(devicePixelRatio||1,q==='lo'?1.3:q==='mid'?1.8:2.2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 GH=H;S=Math.min(GH/540,W/600);OY=GH-540*S-(TOUCH?GH*.07:0);VW=W/S;bgCache={}}
addEventListener('resize',fit);

// ---------- 상태 ----------
const P={x:200,y:GY,vx:0,vy:0,g:true,face:1,hp:100,inv:0,atk:0,combo:0,lastAtk:0,atkHit:false,jumps:0,walk:0,hurt:0,dash:0,cd:{X:0,C:0},ult:0,lvT:0};
let PR=[],mons=[],projs=[],fxs=[],parts=[],txts=[],drops=[],toasts=[],sums=[],boss=null,warns=[],T=0,paused=false,portalCd=0,cut=null;
function enterMap(i,fromRight){R.map=i;buildMap(i);mons=[];projs=[];drops=[];warns=[];boss=null;P.x=fromRight?MW-220:150;P.y=GY;P.vx=P.vy=0;
 mkSums();
 if(i===3){spawnBoss()}else for(let j=0;j<11;j++)spawnMon(true);
 toast(RMAPS[i].n,'#ffe9c4');save()}

// ---------- 몬스터 ----------
function spawnMon(any){const m=RMAPS[R.map];if(!m.mons.length)return;const k=pick(m.mons),t=MT[k]||{};const ss=surfaces();let s=pick(ss);
 let x=s.g?rnd(300,MW-200):rnd(s.x+20,s.x+s.w-20);if(!any&&Math.abs(x-P.x)<VW*.6){x=(x+VW)%MW;if(s.g===undefined){s=ss[0]}}
 const lv=Math.round(rnd(m.ml[0],m.ml[1])),fly=!!t.fly;
 mons.push({k,x:s.g?x:clamp(x,s.x+20,s.x+s.w-20),y:s.y-(fly?rnd(60,120):0),by:s.y,sf:s,vx:0,face:Math.random()<.5?-1:1,lv,mhp:Math.round(28*Math.pow(1.27,lv)),hp:0,atk:5+lv*3.2,sz:(t.sz||38)*1.55,fly,t:rnd(0,9),hit:0,kb:0,ai:rnd(1,3),dead:0});
 const mm=mons[mons.length-1];mm.hp=mm.mhp}
function spawnBoss(){boss={k:'bdrag',x:MW-380,y:GY,by:GY,sf:{x:0,y:GY,w:MW,g:1},vx:0,face:-1,lv:22,mhp:90000,hp:90000,atk:140,sz:300,t:0,hit:0,kb:0,ai:2,boss:1,phase:0,dead:0};mons.push(boss)}

// ---------- 입력 ----------
const K={};const KM={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',KeyZ:'Z',ControlLeft:'Z',ControlRight:'Z',KeyX:'X',KeyC:'C',KeyV:'V',Space:'J',AltLeft:'J',AltRight:'J',KeyR:'M',Digit1:'U1',Digit2:'U2',Digit3:'U3',Digit4:'U4',Digit5:'U5',KeyI:'I',KeyA:'L',KeyD:'R',KeyW:'U'};
const PRESS={};
addEventListener('keydown',e=>{const k=KM[e.code];if(!k)return;e.preventDefault();if(!K[k])PRESS[k]=1;K[k]=1});
addEventListener('keyup',e=>{const k=KM[e.code];if(k){K[k]=0;e.preventDefault()}});
document.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();if(!K[k])PRESS[k]=1;K[k]=1;b.classList.add('on')},off=e=>{e.preventDefault();K[k]=0;b.classList.remove('on')};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{for(const p of PR)if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<p.r){e.preventDefault();ult(p.i);return}});
$('bBag').onclick=()=>openBag();$('bSum').onclick=()=>openSum();$('bHome').onclick=()=>{save();location.href='index.html'};

// ---------- 전투 ----------
function dmgRoll(mul,m){let d=ST.atk*mul*rnd(.88,1.12);const cr=Math.random()*100<ST.crit+(JOB==='boba'&&m?Math.min(25,Math.abs(m.x-P.x)/20):0);if(cr)d*=1.7;if(m&&m.boss)d*=1+ST.boss/100;return[Math.max(1,Math.round(d)),cr]}
function hurt(m,mul,kb,src,noU){if(m.hp<=0)return;const[d,cr]=dmgRoll(mul,m);m.hp-=d;m.hit=.18;if(!m.boss){m.kb=kb||0;m.kbd=Math.sign(m.x-(src!=null?src:P.x))||P.face}
 dtxt(m.x,m.y-m.sz*.9,d,cr,m);if(!noU)chargeUlt((cr?2.2:1.2)*(m.boss?.6:1)*.6);
 hitFx(m.x,m.y-m.sz*.45,cr);if(cr&&!LOWFX)hs=Math.max(hs,.045);
 if(m.hp<=0)kill(m)}
function kill(m){m.dead=.5;const lvd=m.lv;
 gainExp(Math.round((10+lvd*5)*(m.boss?60:1)));
 const gold=Math.round((4+lvd*3)*rnd(.7,1.3)*(1+ST.goldP/100)*(m.boss?40:1));
 dropAt(m.x,m.y-20,'gold',gold);
 const rg=Math.min(R.map,2),gRoll=()=>{let r=Math.random(),g=0;const th=m.boss?[0,0,0,0,.55,.8,.93,.985,1]:[.62,.86,.95,.985,.996,.9995,1,1,1];while(g<8&&r>th[g])g++;return m.boss?Math.max(4,g):Math.min(g,4+R.map)};
 if(m.boss){for(let i=0;i<3;i++)dropAt(m.x+rnd(-80,80),m.y-60,'item',mkItem(pick(SLOTS)[0],gRoll(),22,3));dropAt(m.x,m.y-40,'stone',10);dropAt(m.x+30,m.y-40,'cube',3);
  if(!R.boss){R.boss=1;try{const MM=store.get('fd2_meta_'+PROF);if(MM){MM.gem=(MM.gem||0)+30;store.set('fd2_meta_'+PROF,MM)}}catch(e){}toast('대왕 첫 처치! 디펜스 보석 +30','#ffd23f')}else R.boss++;
  toast('대왕 처치!','#ff8a5a');setTimeout(()=>{if(R.map===3)spawnBoss()},15000);boss=null}
 else{if(Math.random()<.085)dropAt(m.x,m.y-20,'item',mkItem(pick(SLOTS)[0],gRoll(),m.lv,rg));if(Math.random()<.06)dropAt(m.x,m.y-20,'stone',1);if(Math.random()<.012)dropAt(m.x,m.y-20,'cube',1);
  setTimeout(()=>spawnMon(false),rnd(1500,3500))}
 for(let i=0;i<(LOWFX?4:10);i++)parts.push({x:m.x,y:m.y-m.sz*.4,vx:rnd(-240,240),vy:rnd(-380,-80),t:0,d:rnd(.4,.8),c:pick(['#ffd23f','#fff','#ffb0d0',J.c]),r:rnd(3,7)})}
function gainExp(e){R.exp+=e;while(R.exp>=expNeed(R.lv)){R.exp-=expNeed(R.lv);R.lv++;calc();P.hp=ST.hp;P.lvT=1.6;toast('LEVEL UP!  Lv '+R.lv,'#ffd23f');if(R.lv===10||R.lv===20)toast('신수 슬롯 +1! (🐉 신수에서 추가)','#c79bff');flash=.35;
 for(let i=0;i<24;i++)parts.push({x:P.x+rnd(-40,40),y:P.y-rnd(0,140),vx:rnd(-60,60),vy:rnd(-420,-160),t:0,d:rnd(.7,1.3),c:pick(['#ffd23f','#fff3a0','#ffb000']),r:rnd(3,6)})}}
function dropAt(x,y,kind,v){drops.push({x,y,vx:rnd(-90,90),vy:-rnd(260,420),kind,v,t:0,g:false})}
function hitFx(x,y,cr){const im=fxT(cr?'xslash':'slash',cr?'#ffd23f':J.c);if(im)fxs.push({img:im,x,y,sz:cr?120:80,t:0,d:.22,an:'pop',ang:rnd(-.6,.6)});
 if(!LOWFX)for(let i=0;i<(cr?8:4);i++)parts.push({x,y,vx:rnd(-300,300),vy:rnd(-300,120),t:0,d:rnd(.2,.4),c:cr?'#ffe98a':'#fff',r:rnd(2,4)})}
function dtxt(x,y,v,cr,m){const st=txts.filter(t=>t.m===m&&t.t<.25).length;txts.push({x:x+rnd(-8,8),y:y-st*26,v,cr,t:0,m})}
function toast(s,c){toasts.push({s,c:c||'#fff',t:0})}
function inBox(m,x0,x1,y0,y1){return m.hp>0&&m.x+m.sz*.3>x0&&m.x-m.sz*.3<x1&&m.y>y0&&m.y-m.sz*.8<y1}
function nearest(x,y,r,dir){let b=null,bd=r;for(const m of mons){if(m.hp<=0)continue;if(dir&&Math.sign(m.x-x)!==dir&&Math.abs(m.x-x)>20)continue;const d=Math.hypot(m.x-x,(m.y-m.sz*.4)-y);if(d<bd){bd=d;b=m}}return b}

function doAttack(){const now=T;if(now-P.lastAtk>.7)P.combo=0;P.combo=P.combo%3+1;P.lastAtk=now;P.atk=.3;P.atkHit=false}
// ---------- 직업별 전투 설계 ----------
// 용기사: 용혈 게이지(0~3) · 캐러멜 화상 5중첩 → 굳음 / 신궁: 탄산 압력(이동하면 차오름, 멈춰 쏘면 차지샷) · 먼 과녁
// 성좌 마도사: 별사탕 별(최대 5) → 3개부터 별자리 선이 적을 지짐 / 신수 소환사: 꼬마 정령 사신 변환(청룡·백호·주작·현무)
const JS={pat:{X:['용린 돌파',4],C:['승천창',7]},boba:{X:['소다 폭주',4],C:['백스텝 산개',6]},cotton:{X:['유성 낙하',5],C:['은하 도약',4]},jelly:{X:['정령 돌격',5],C:['사신 변환',3]}};
const JK=JS[JOB]?JOB:'pat',JSK=JS[JK];
const JDESC={pat:'용혈: 3타째·승천창으로 쌓여요. 용린 돌파가 용혈을 모두 써서 더 길고 세게 돌파합니다. 공격마다 캐러멜 화상이 쌓이고 5번이면 적이 굳어요.',boba:'탄산 압력: 움직이면 차올라요. 절반 넘게 찼을 때 멈춰서 공격하면 관통 차지샷! 멀리 있는 적일수록 치명타가 잘 터져요.',cotton:'별사탕 성좌: 유성 낙하·은하 도약을 쓴 자리에 별이 박혀요. 3개부터 별자리 선이 이어져 지나가는 적을 계속 지집니다.',jelly:'사신 변환: 꼬마 정령이 청룡(연쇄 번개)·백호(할퀴기)·주작(화염 장판)·현무(받는 피해 -40%)로 바뀌어요. 떡부적은 붙었다가 터집니다.'};
const FORMS=[['청룡','#4fc3ff','연쇄 번개'],['백호','#f4f4ff','할퀴기'],['주작','#ff6a3a','화염'],['현무','#5fd38a','보호막']];
const JB={blood:0,fizz:0,stars:[],form:0,haz:[],spirit:{x:0,y:0,dash:0}};
let starTick=0;
function onHitJob(m,big){if(JK==='pat'){m.burn=(m.burn||0)+1;if(m.burn>=5&&!m.boss){m.burn=0;m.stun=1.2;txts.push({x:m.x,y:m.y-m.sz-10,v:'굳음!',t:0,info:'#ffb04a'})}if(big)JB.blood=Math.min(3,JB.blood+1)}}
function attackHit(){const big=P.combo===3,mul=big?1.6:1;
 if(JK==='pat'){const x0=P.face>0?P.x-10:P.x-160,x1=P.face>0?P.x+160:P.x+10;let n=0;
  for(const m of mons){if(n>=6)break;if(inBox(m,x0,x1,P.y-150,P.y+10)){hurt(m,mul,big?260:110);onHitJob(m,big&&n===0);n++}}
  const im=fxT(big?'arc':'slash',big?'#ff7a2a':'#ffb04a');if(im)fxs.push({img:im,x:P.x+P.face*80,y:P.y-70,sz:big?210:150,t:0,d:.25,an:'wipe',ang:P.face>0?0:Math.PI});if(big){shake=Math.max(shake,.12);caramel(P.x+P.face*90,P.y-60,8)}}
 else if(JK==='boba'){const charged=JB.fizz>=50&&Math.abs(P.vx)<40;
  if(charged){JB.fizz=0;projs.push({x:P.x+P.face*40,y:P.y-75,vx:P.face*1300,vy:0,life:.7,pierce:9,mul:3.2,hit:new Set(),img:fxT('streak','#7ff0d8'),sz:220,boom:1});const im=fxT('shock','#7ff0d8');if(im)fxs.push({img:im,x:P.x+P.face*50,y:P.y-75,sz:160,t:0,d:.3,an:'pop'});shake=Math.max(shake,.15);bubbles(P.x+P.face*50,P.y-75,10)}
  else projs.push({x:P.x+P.face*40,y:P.y-75,vx:P.face*950,vy:0,life:.65,pierce:big?4:1,mul,hit:new Set(),img:fxT('streak','#5fd3c8'),sz:big?110:80})}
 else if(JK==='cotton'){for(let i=0;i<(big?5:3);i++){const m=nearest(P.x,P.y-80,520);projs.push({x:P.x+P.face*30,y:P.y-100,vx:P.face*rnd(150,350),vy:rnd(-380,-120),life:1.5,pierce:1,mul:mul*.55,hit:new Set(),img:fxT('star',pick(['#c79bff','#ffd23f','#8fd3ff'])),sz:46,home:1,tg:m,spin:1})}}
 else{const f=JB.form;for(let i=0;i<(big?3:2);i++){const m=nearest(P.x,P.y-80,520,P.face);projs.push({x:P.x+P.face*30,y:P.y-90,vx:P.face*500,vy:-150+i*120,life:1.2,pierce:1,mul:mul*.7,hit:new Set(),img:fxT('shard_m','#fff3c4'),sz:50,home:1,tg:m,tal:1})}
  if(f===1){for(const m of mons)if(inBox(m,P.x-130,P.x+130,P.y-150,P.y+10))hurt(m,mul*.8,90);const im=fxT('xslash','#f4f4ff');if(im)fxs.push({img:im,x:P.x+P.face*60,y:P.y-70,sz:140,t:0,d:.25,an:'pop'})}}}
function talBoom(x,y){const f=JB.form,col=FORMS[f][1];for(const m of mons)if(m.hp>0&&Math.hypot(m.x-x,(m.y-m.sz*.4)-y)<70)hurt(m,.6,50,x);const im=fxT('flash',col);if(im)fxs.push({img:im,x,y,sz:110,t:0,d:.25,an:'pop'});
 if(f===0){let prev={x,y},hit=new Set();for(let k=0;k<3;k++){const m=mons.filter(o=>o.hp>0&&!hit.has(o)).sort((a,b)=>Math.hypot(a.x-prev.x,a.y-prev.y)-Math.hypot(b.x-prev.x,b.y-prev.y))[0];if(!m||Math.hypot(m.x-prev.x,m.y-prev.y)>260)break;hit.add(m);bolts.push({x0:prev.x,y0:prev.y,x1:m.x,y1:m.y-m.sz*.4,t:0});hurt(m,.5,30,prev.x);prev={x:m.x,y:m.y-m.sz*.4}}}
 if(f===2)JB.haz.push({x:x-60,w:120,t:0,d:1.6,tick:0,col:'#ff6a3a'});
 for(const s of sums)chargeUlt(.4)}
let bolts=[];
function caramel(x,y,n){if(LOWFX)n=Math.ceil(n/2);for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-260,260),vy:rnd(-360,-60),t:0,d:rnd(.5,.9),c:pick(['#ffb04a','#ff7a2a','#ffd27a','#e04a2a']),r:rnd(3,7),drip:1})}
function bubbles(x,y,n){if(LOWFX)n=Math.ceil(n/2);for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-120,120),vy:rnd(-260,-60),t:0,d:rnd(.5,1),c:pick(['#bff7ea','#7ff0d8','#ffffff']),r:rnd(3,8),ring:1})}
function addStar(x,y){JB.stars.push({x,y,t:0});if(JB.stars.length>5)JB.stars.shift();const im=fxT('star','#ffd23f');if(im)fxs.push({img:im,x,y,sz:90,t:0,d:.35,an:'pop'});if(JB.stars.length>=3&&JB.stars.length%1===0){P.cd.X=Math.max(0,P.cd.X-.5);P.cd.C=Math.max(0,P.cd.C-.5)}}
function skill1(){if(P.cd.X>0)return;P.cd.X=JSK.X[1];
 if(JK==='pat'){const b=JB.blood;JB.blood=0;const len=260+b*60;P.dash=.22+b*.04;P.inv=Math.max(P.inv,.35);const x0=Math.min(P.x,P.x+P.face*len),x1=Math.max(P.x,P.x+P.face*len);
  setTimeout(()=>{for(const m of mons)if(inBox(m,x0-30,x1+30,P.y-160,P.y+10)){hurt(m,2.2*(1+b*.5),220);onHitJob(m,false)}},90);
  JB.haz.push({x:x0,w:x1-x0,t:0,d:2+b,tick:0,col:'#ff8a2a',y:P.y});const im=fxT('streak','#ff8a2a');if(im)fxs.push({img:im,x:P.x+P.face*len/2,y:P.y-60,sz:len+80,t:0,d:.3,an:'wipe',ang:P.face>0?0:Math.PI});if(b)toast('용혈 '+b+'칸 해방!','#ff8a5a')}
 else if(JK==='boba'){projs.push({x:P.x+P.face*40,y:P.y-75,vx:P.face*1100,vy:0,life:.6,pierce:6,mul:2,hit:new Set(),img:fxT('streak','#7ff0d8'),sz:150,boom:1})}
 else if(JK==='cotton'){const m=nearest(P.x+P.face*150,P.y-60,600,P.face);const tx=m?m.x:P.x+P.face*250,ty=m?m.by:GY;warnFx(tx);setTimeout(()=>{for(const o of mons)if(o.hp>0&&Math.abs(o.x-tx)<130&&Math.abs(o.by-ty)<120)hurt(o,3.2,160,tx);const a=fxT('flash','#c79bff'),b=fxT('shock','#ffd23f');if(a)fxs.push({img:a,x:tx,y:ty-60,sz:260,t:0,d:.4,an:'pop'});if(b)fxs.push({img:b,x:tx,y:ty-20,sz:320,t:0,d:.4,an:'pop'});shake=Math.max(shake,.25);addStar(tx,ty-90)},380)}
 else{JB.spirit.dash=.5;JB.spirit.dir=P.face;JB.spirit.hit=new Set();JB.spirit.sx=P.x}}
function warnFx(x){const im=fxT('orb','#ffd23f');if(im)fxs.push({img:im,x,y:GY-400,sz:90,t:0,d:.38,an:'pop',fall:1,y0:GY-420,y1:GY-60})}
function skill2(){if(P.cd.C>0)return;P.cd.C=JSK.C[1];
 if(JK==='pat'){const x0=P.face>0?P.x-20:P.x-170,x1=P.face>0?P.x+170:P.x+20;const hit=mons.filter(m=>inBox(m,x0,x1,P.y-170,P.y+10)).slice(0,6);
  for(const m of hit){hurt(m,1.8,0);onHitJob(m,false);if(!m.boss){m.uv=-720}}const im=fxT('arc','#ff7a2a');if(im)fxs.push({img:im,x:P.x+P.face*70,y:P.y-90,sz:200,t:0,d:.3,an:'wipe',ang:-Math.PI/2*P.face});
  for(let k=1;k<=2;k++)setTimeout(()=>{for(const m of hit)if(m.hp>0){hurt(m,1.2,0);onHitJob(m,k===2)}caramel(P.x+P.face*80,P.y-150,5)},200+k*160);JB.blood=Math.min(3,JB.blood+1)}
 else if(JK==='boba'){P.vy=-420;P.vx=-P.face*520;P.g=false;P.dash=0;P.inv=Math.max(P.inv,.4);for(let i=-1;i<=1;i++)projs.push({x:P.x,y:P.y-70,vx:P.face*900*Math.cos(i*.22),vy:900*Math.sin(i*.22),life:.6,pierce:2,mul:1.5,hit:new Set(),img:fxT('streak','#5fd3c8'),sz:90});JB.fizz=Math.min(100,JB.fizz+40);bubbles(P.x,P.y-40,8)}
 else if(JK==='cotton'){const ox=P.x;addStar(ox,P.y-80);P.x=clamp(P.x+P.face*240,30,MW-30);P.inv=Math.max(P.inv,.3);for(const m of mons)if(m.hp>0&&Math.abs(m.x-P.x)<120&&Math.abs(m.y-P.y)<150)hurt(m,1.4,120);const im=fxT('star','#c79bff');if(im){fxs.push({img:im,x:ox,y:P.y-70,sz:130,t:0,d:.3,an:'pop'});fxs.push({img:im,x:P.x,y:P.y-70,sz:170,t:0,d:.35,an:'spin',rot:5})}}
 else{JB.form=(JB.form+1)%4;const f=FORMS[JB.form];toast(`${f[0]} 형태 · ${f[2]}`,f[1]);const im=fxT('flash',f[1]);if(im)fxs.push({img:im,x:JB.spirit.x,y:JB.spirit.y,sz:150,t:0,d:.35,an:'pop'});chargeUlt(6)}}
function jobUpdate(dt){
 if(JK==='boba'&&Math.abs(P.vx)>60)JB.fizz=Math.min(100,JB.fizz+38*dt);
 if(JK==='cotton'){for(const s of JB.stars)s.t+=dt;JB.stars=JB.stars.filter(s=>s.t<12);starTick-=dt;
  if(JB.stars.length>=3&&starTick<=0){starTick=.45;for(let i=0;i<JB.stars.length-1;i++){const a=JB.stars[i],b=JB.stars[i+1];for(const m of mons){if(m.hp<=0)continue;const px=m.x,py=m.y-m.sz*.4,dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1,u=clamp(((px-a.x)*dx+(py-a.y)*dy)/l2,0,1),d=Math.hypot(a.x+dx*u-px,a.y+dy*u-py);if(d<m.sz*.4+16)hurt(m,.35,0,px)}}}}
 for(const h of JB.haz){h.t+=dt;h.tick-=dt;if(h.tick<=0){h.tick=.4;for(const m of mons)if(m.hp>0&&m.x>h.x&&m.x<h.x+h.w&&Math.abs(m.by-(h.y||m.by))<40){hurt(m,.35,0,m.x);onHitJob(m,false)}}}JB.haz=JB.haz.filter(h=>h.t<h.d);
 if(JK==='jelly'){const sp=JB.spirit;if(sp.dash>0){sp.dash-=dt;sp.x+=sp.dir*900*dt;sp.y+=((P.y-70)-sp.y)*Math.min(1,dt*8);for(const m of mons)if(m.hp>0&&!sp.hit.has(m)&&Math.abs(m.x-sp.x)<m.sz*.4+30&&Math.abs((m.y-m.sz*.4)-sp.y)<90){sp.hit.add(m);hurt(m,2.6,200,sp.x);talBoom(m.x,m.y-m.sz*.4)}}
  else{const tx=P.x+P.face*50,ty=P.y-110+Math.sin(T*3)*8;sp.x+=(tx-sp.x)*Math.min(1,dt*6);sp.y+=(ty-sp.y)*Math.min(1,dt*6)}}
 for(const b of bolts)b.t+=dt;bolts=bolts.filter(b=>b.t<.22)}
function drawJob(){
 for(const h of JB.haz){const a=Math.min(1,(h.d-h.t)/.5)*.9;cx.save();cx.globalCompositeOperation='lighter';const yy=(h.y||GY);const g=cx.createLinearGradient(0,yy-40,0,yy);g.addColorStop(0,h.col+'00');g.addColorStop(1,h.col+'cc');cx.globalAlpha=a;cx.fillStyle=g;cx.fillRect(h.x,yy-40+Math.sin(T*12)*3,h.w,40);cx.restore();if(!LOWFX&&Math.random()<.3)parts.push({x:rnd(h.x,h.x+h.w),y:yy-5,vx:rnd(-20,20),vy:rnd(-160,-60),t:0,d:.5,c:h.col,r:rnd(2,5)})}
 if(JK==='cotton'&&JB.stars.length){cx.save();cx.globalCompositeOperation='lighter';if(JB.stars.length>=3){cx.strokeStyle=`rgba(255,220,120,${.55+.25*Math.sin(T*8)})`;cx.lineWidth=4;cx.shadowColor='#ffd23f';cx.shadowBlur=12;cx.beginPath();JB.stars.forEach((s,i)=>i?cx.lineTo(s.x,s.y):cx.moveTo(s.x,s.y));cx.stroke()}
  for(const s of JB.stars){const im=fxT('star','#ffd23f');if(im){cx.save();cx.translate(s.x,s.y);cx.rotate(T*1.5);fitD(im,0,0,46+6*Math.sin(T*5+s.x));cx.restore()}}cx.restore()}
 if(JK==='jelly'){const sp=JB.spirit,f=FORMS[JB.form],sz=sp.dash>0?110:56;cx.save();cx.globalCompositeOperation='lighter';const im=fxT('orb',f[1]);if(im)fitD(im,sp.x,sp.y,sz*1.3);cx.restore();cx.font=Math.round(sz*.42)+'px Jua';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.55)';cx.strokeText(f[0][0],sp.x,sp.y+sz*.15);cx.fillStyle='#fff';cx.fillText(f[0][0],sp.x,sp.y+sz*.15)}
 if(bolts.length){cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle='#bfe9ff';cx.lineWidth=4;cx.shadowColor='#4fc3ff';cx.shadowBlur=14;for(const b of bolts){cx.globalAlpha=1-b.t/.22;cx.beginPath();cx.moveTo(b.x0,b.y0);for(let k=1;k<6;k++)cx.lineTo(b.x0+(b.x1-b.x0)*k/6+rnd(-12,12),b.y0+(b.y1-b.y0)*k/6+rnd(-12,12));cx.lineTo(b.x1,b.y1);cx.stroke()}cx.restore()}
 if(JK==='pat'&&JB.blood>0&&!LOWFX){cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(P.x,P.y-70,10,P.x,P.y-70,70+JB.blood*12);g.addColorStop(0,`rgba(255,90,40,${.12*JB.blood})`);g.addColorStop(1,'rgba(255,90,40,0)');cx.fillStyle=g;cx.beginPath();cx.arc(P.x,P.y-70,70+JB.blood*12,0,7);cx.fill();cx.restore()}
 if(JK==='boba'&&JB.fizz>=50){cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(127,240,216,${.5+.4*Math.sin(T*14)})`;cx.lineWidth=3;cx.beginPath();cx.arc(P.x,P.y-70,62,0,7);cx.stroke();cx.restore()}}
function hudJob(x,y){cx.textAlign='left';cx.font='14px Jua';
 if(JK==='pat'){cx.fillStyle='#ffb08a';cx.fillText('용혈',x,y+5);for(let i=0;i<3;i++){cx.fillStyle=i<JB.blood?'#ff5a2a':'rgba(255,255,255,.18)';cx.beginPath();cx.moveTo(x+40+i*22,y-6);cx.lineTo(x+50+i*22,y+1);cx.lineTo(x+40+i*22,y+8);cx.lineTo(x+30+i*22,y+1);cx.fill()}}
 else if(JK==='boba'){cx.fillStyle='#7ff0d8';cx.fillText('탄산',x,y+5);cx.fillStyle='rgba(255,255,255,.18)';rr(x+36,y-5,100,10,5);cx.fill();cx.fillStyle=JB.fizz>=50?'#7ff0d8':'#3fae9c';rr(x+36,y-5,JB.fizz,10,5);cx.fill();if(JB.fizz>=50){cx.fillStyle='#fff';cx.fillText('멈춰서 공격 = 차지샷',x+142,y+5)}}
 else if(JK==='cotton'){cx.fillStyle='#d8b6ff';cx.fillText('성좌',x,y+5);for(let i=0;i<5;i++){cx.fillStyle=i<JB.stars.length?'#ffd23f':'rgba(255,255,255,.18)';cx.fillText('★',x+38+i*16,y+5)}if(JB.stars.length>=3){cx.fillStyle='#ffd23f';cx.fillText('별자리 완성',x+122,y+5)}}
 else{const f=FORMS[JB.form];cx.fillStyle=f[1];cx.fillText(`정령: ${f[0]} (${f[2]})`,x,y+5)}}

const ULTG={};let lastUlt=-9;
const maxSlots=()=>3+(R.lv>=10?1:0)+(R.lv>=20?1:0);
function chargeUlt(v){for(const s of sums){s.ult=Math.min(100,(s.ult||0)+v*(1.25-U[s.k].g*.04));ULTG[s.k]=s.ult}}
const maxUlt=()=>sums.reduce((a,s)=>Math.max(a,s.ult||0),0);
function mkSums(){sums=[];buildSBar()}
function ult(i){if(cut)return;const s=i!=null?sums[i]:sums.find(s=>s.ult>=100);if(!s){if(!sums.length)toast('신수가 없어요','#ffb0b0');return}
 if(s.ult<100){toast(U[s.k].n+' 게이지 '+Math.floor(s.ult)+'%','#ddd');return}
 s.ult=0;ULTG[s.k]=0;const k=s.k,combo=T-lastUlt<4.5;lastUlt=T;
 const u=U[k],[img,an]=ULTS[k]||['sk_n01','pop'];load(img);cut={k,t:0,n:(combo?'합동 · ':'')+((typeof SIGN!=='undefined'&&SIGN[u.sk])||'신수 궁극기'),col:GC[u.g]};black=.9;
 if(combo){toast('⚡ 합동 궁극기! 피해 1.5배','#ffd23f')}
 setTimeout(()=>{const cxw=camX+VW/2,cyw=GY-200;fxs.push({img,x:cxw,y:cyw,sz:Math.min(VW,540)*1.05,t:0,d:1.3,an,rot:an==='spin'?2:0});
  if(combo){const im=fxT('shock',GC[u.g]);if(im)fxs.push({img:im,x:cxw,y:cyw,sz:Math.min(VW,540)*1.4,t:0,d:.6,an:'pop'})}
  flash=.5;shake=.5;const vis=mons.filter(m=>m.hp>0&&m.x>camX-50&&m.x<camX+VW+50);
  for(let h=0;h<4;h++)setTimeout(()=>{for(const m of vis)if(m.hp>0)hurt(m,(m.boss?3:6)*(1+u.g*.25)*ST.sumMul/2*(combo?1.5:1),h===3?400:60,cxw,1);shake=Math.max(shake,.25)},250+h*180)},700)}
const MT_=()=>{const k=R.rideK;if(k&&SPOOL.includes(k)&&U[k]&&U[k].g>=5)return{img:'uc_'+k,g:U[k].g,n:U[k].n};if(myMt)return{img:MTIMG[myMt],g:MTG[myMt],n:'탈것'};return null};
if(R.rideK)load('uc_'+R.rideK);

// ---------- 업데이트 ----------
function update(dt){T+=dt;portalCd-=dt;
 if(PRESS.I){openBag()}
 if(cut){cut.t+=dt;if(cut.t>1.9)cut=null}
 if(hs>0){hs-=dt;return}
 const spd=(R.ride&&MT_()?300+MT_().g*12:225)*(P.dash>0?3.6:1);
 // 이동
 let mv=(K.R?1:0)-(K.L?1:0);if(P.atk>0&&P.g)mv*=.25;
 if(P.dash>0){P.dash-=dt;P.vx=P.face*spd}else{if(mv)P.face=mv;P.vx+=(mv*spd-P.vx)*Math.min(1,dt*14)}
 if(PRESS.J){if(P.g&&K.D&&P.sf&&!P.sf.g){P.y+=6;P.g=false;P.drop=.25}else if(P.g||P.jumps<2){P.vy=P.jumps?-560:-640;if(R.ride&&MT_())P.vy*=1.08;P.g=false;P.jumps++;if(P.jumps===2)for(let i=0;i<8;i++)parts.push({x:P.x,y:P.y,vx:rnd(-120,120),vy:rnd(0,120),t:0,d:.35,c:'#fff',r:rnd(3,6)})}}
 P.vy+=1900*dt;const py=P.y;P.x=clamp(P.x+P.vx*dt,30,MW-30);P.y+=P.vy*dt;P.drop=(P.drop||0)-dt;
 P.g=false;if(P.vy>=0){for(const s of surfaces()){if(!s.g&&P.drop>0)continue;if(P.x>s.x-6&&P.x<s.x+s.w+6&&py<=s.y+2&&P.y>=s.y){P.y=s.y;P.vy=0;P.g=true;P.jumps=0;P.sf=s;break}}}
 if(P.y>GY){P.y=GY;P.vy=0;P.g=true;P.jumps=0;P.sf={g:1}}
 P.walk+=Math.abs(P.vx)*dt;
 if(R.ride&&MT_()&&P.g&&Math.abs(P.vx)>120&&!LOWFX&&Math.random()<.6)parts.push({x:P.x-P.face*30,y:P.y-4,vx:-P.face*rnd(30,90),vy:rnd(-60,-10),t:0,d:.5,c:GC[MT_().g],r:rnd(3,6)});
 // 공격
 if(PRESS.Z||(K.Z&&P.atk<=0))if(P.atk<=0)doAttack();
 if(P.atk>0){P.atk-=dt;if(!P.atkHit&&P.atk<.2){P.atkHit=true;attackHit()}}
 if(PRESS.X)skill1();if(PRESS.C)skill2();if(PRESS.V)summonAll();for(let i=0;i<5;i++)if(PRESS['U'+(i+1)])summon(i);
 if(PRESS.M){const mt=MT_();if(mt){R.ride=!R.ride;toast(R.ride?mt.n+' 탑승!':'내렸어요','#fff')}else toast('🐉 신수 메뉴에서 탈 신수를 고르거나, 디펜스에서 탈것을 얻으세요','#ffe9c4')}
 jobUpdate(dt);for(const k in P.cd)P.cd[k]=Math.max(0,P.cd[k]-dt);P.inv-=dt;P.hurt-=dt;P.lvT-=dt;
 // 포탈
 if(K.U&&portalCd<=0&&P.g){const m=R.map;if(P.x>MW-190&&m<3){const nx=RMAPS[m+1];if(R.lv>=nx.lv){portalCd=1;enterMap(m+1,false)}else{portalCd=1;toast(`Lv ${nx.lv}부터 갈 수 있어요`,'#ffb0b0')}}else if(P.x<190&&m>0){portalCd=1;enterMap(m-1,true)}}
 // 몬스터
 for(const m of mons){m.t+=dt;if(m.dead>0){m.dead-=dt;continue}if(m.hit>0)m.hit-=dt;
  if(m.boss){bossAI(m,dt);continue}
  if(m.uv!=null){m.up=(m.up||0)-m.uv*dt;m.uv+=1800*dt;if(m.up<=0){m.up=0;m.uv=null}}
  if(m.stun>0){m.stun-=dt;m.y=m.by-(m.up||0);continue}
  if(m.kb>0){m.x+=m.kbd*m.kb*dt;m.kb*=Math.pow(.02,dt);if(m.kb<10)m.kb=0}
  else{m.ai-=dt;const near=Math.abs(P.x-m.x)<300&&Math.abs(P.y-m.by)<60;if(m.ai<=0){m.ai=rnd(1.5,3.5);m.vx=near?0:pick([-1,0,1])}
   const dir=near?Math.sign(P.x-m.x):m.vx;if(dir)m.face=dir;m.x+=dir*(MT[m.k]&&MT[m.k].spd?MT[m.k].spd:40)*1.4*dt}
  const s=m.sf;if(!s.g)m.x=clamp(m.x,s.x+15,s.x+s.w-15);else m.x=clamp(m.x,40,MW-40);
  if(m.fly)m.y=m.by-90+Math.sin(m.t*2)*25-(m.up||0);else m.y=m.by-(m.up||0);
  if(P.inv<=0&&m.hp>0&&Math.abs(m.x-P.x)<m.sz*.4+20&&P.y>m.y-m.sz*.9&&P.y-120<m.y)hitP(m.atk,m.x)}
 mons=mons.filter(m=>!(m.hp<=0&&m.dead<=0));
 // 경고 장판
 for(const w of warns){w.t+=dt;if(!w.done&&w.t>=w.d){w.done=1;if(P.x>w.x0&&P.x<w.x1&&P.y>GY-w.h)hitP(w.dmg,(w.x0+w.x1)/2);const im=fxT('shock','#ff5c3a');if(im)fxs.push({img:im,x:(w.x0+w.x1)/2,y:GY-20,sz:w.x1-w.x0+80,t:0,d:.4,an:'pop'});shake=Math.max(shake,.35)}}
 warns=warns.filter(w=>w.t<w.d+.3);
 // 투사체
 for(const p of projs){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.home&&p.tg&&p.tg.hp>0){const a=Math.atan2(p.tg.y-p.tg.sz*.4-p.y,p.tg.x-p.x);p.vx+=Math.cos(a)*2400*dt;p.vy+=Math.sin(a)*2400*dt;const v=Math.hypot(p.vx,p.vy),mx=700;if(v>mx){p.vx*=mx/v;p.vy*=mx/v}}
  for(const m of mons){if(p.pierce<=0)break;if(m.hp>0&&!p.hit.has(m)&&Math.abs(m.x-p.x)<m.sz*.35+14&&p.y>m.y-m.sz*.9&&p.y<m.y+10){p.hit.add(m);p.pierce--;if(p.sumk){hurt(m,p.mul,140,p.x,1);fxs.push({cell:['us_'+p.sumk,7],img:'us_'+p.sumk,x:m.x,y:m.y-m.sz*.4,sz:170,t:0,d:.35,an:'pop'})}else if(p.sum)sumHit(m,p);else{hurt(m,p.mul,90,p.x-p.vx);if(p.tal){const mm=m;setTimeout(()=>talBoom(mm.x,mm.y-mm.sz*.4),350)}}}}
  if(p.boom&&(p.life-dt<=0||p.pierce<=0)&&!p.boomed){p.boomed=1;for(const o of mons)if(o.hp>0&&Math.hypot(o.x-p.x,(o.y-o.sz*.4)-p.y)<110)hurt(o,p.mul*.6,120,p.x);const im=fxT('shock','#7ff0d8');if(im)fxs.push({img:im,x:p.x,y:p.y,sz:220,t:0,d:.35,an:'pop'});bubbles(p.x,p.y,12)}
  if(p.pierce<=0)p.life=0}
 projs=projs.filter(p=>p.life>0);
 sumUpdate(dt);
 // 드롭
 for(const d of drops){d.t+=dt;if(!d.g){d.vy+=1500*dt;const py=d.y;d.x+=d.vx*dt;d.y+=d.vy*dt;for(const s of surfaces())if(d.x>s.x&&d.x<s.x+s.w&&py<=s.y&&d.y>=s.y){d.y=s.y;d.g=true;break}if(d.y>GY){d.y=GY;d.g=true}}
  const dx=P.x-d.x,dy=(P.y-40)-(d.y-10),dd=Math.hypot(dx,dy);if(d.t>.45&&dd<110){d.g=false;d.vx=dx*8;d.vy=dy*8}if(d.t>.45&&dd<34)pickup(d)}
 drops=drops.filter(d=>!d.got&&d.t<60);
 for(const f of fxs){f.t+=dt;if(f.fall)f.y=f.y0+(f.y1-f.y0)*Math.min(1,f.t/f.d)}fxs=fxs.filter(f=>f.t<f.d);if(fxs.length>120)fxs.splice(0,fxs.length-120);
 for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=600*dt}parts=parts.filter(p=>p.t<p.d);if(parts.length>350)parts.splice(0,parts.length-350);
 for(const t of txts)t.t+=dt;txts=txts.filter(t=>t.t<1);
 for(const t of toasts)t.t+=dt;toasts=toasts.filter(t=>t.t<2.4);
 shake=Math.max(0,shake-dt*1.6);black=Math.max(0,black-dt*.9);flash=Math.max(0,flash-dt*1.8);
 camX+=(clamp(P.x-VW*.45,0,Math.max(0,MW-VW))-camX)*Math.min(1,dt*6);
 // 회복·사망
 if(P.hp<ST.hp)P.hp=Math.min(ST.hp,P.hp+ST.hp*.012*dt);
 for(const k in PRESS)delete PRESS[k]}
function sumHit(m,p){const u=U[p.sum],[d,cr]=dmgRoll(.32+u.g*.11,m),dd=Math.round(d*ST.sumMul);m.hp-=dd;m.hit=.15;dtxt(m.x,m.y-m.sz*.9,dd,cr,m);chargeUlt(.25);{const s=sums.find(s=>s.k===p.sum);if(s){s.ult=Math.min(100,s.ult+.9);ULTG[s.k]=s.ult}}
 const im=fxT('flash',GC[u.g]);if(im)fxs.push({img:im,x:p.x,y:p.y,sz:70,t:0,d:.2,an:'pop'});if(m.hp<=0)kill(m)}
function hitP(dmg,sx){if(P.inv>0)return;if(JOB==='jelly'&&JB.form===3)dmg*=.6;const d=Math.max(1,Math.round(dmg*rnd(.9,1.1)));P.hp-=d;P.inv=1.1;P.hurt=.35;P.vy=-300;P.vx=Math.sign(P.x-sx||1)*320;P.g=false;
 txts.push({x:P.x,y:P.y-140,v:d,cr:false,t:0,me:1});shake=Math.max(shake,.2);
 if(P.hp<=0){P.hp=1;toast('쓰러졌어요… 마을로 돌아갑니다','#ffb0b0');const lose=Math.floor(R.exp*.1);R.exp-=lose;setTimeout(()=>{calc();P.hp=ST.hp;enterMap(Math.max(0,R.map-1),false)},900)}}
function bossAI(b,dt){b.ai-=dt;const dir=Math.sign(P.x-b.x);if(b.hit<=0)b.face=dir||b.face;
 if(b.rush>0){b.rush-=dt;b.x=clamp(b.x+b.face*560*dt,120,MW-120);if(P.inv<=0&&Math.abs(P.x-b.x)<110&&P.y>GY-170)hitP(b.atk*1.4,b.x)}
 else if(Math.abs(P.x-b.x)>150)b.x+=dir*70*dt;
 if(P.inv<=0&&Math.abs(P.x-b.x)<100&&P.y>GY-190)hitP(b.atk,b.x);
 if(b.ai<=0){const r=Math.random(),hpR=b.hp/b.mhp;b.ai=hpR<.5?1.8:2.6;if(hpR<.5&&!b.enr){b.enr=1;toast('대왕이 분노했다!','#ff5c3a');flash=.4}
  if(r<.45){const w=hpR<.5?320:240;warns.push({x0:P.x-w/2,x1:P.x+w/2,h:220,t:0,d:hpR<.5?.75:1,dmg:b.atk*2.2});if(hpR<.5)warns.push({x0:P.x+w/2+60,x1:P.x+w*1.5+60,h:220,t:0,d:1.05,dmg:b.atk*2.2},{x0:P.x-w*1.5-60,x1:P.x-w/2-60,h:220,t:0,d:1.05,dmg:b.atk*2.2})}
  else if(r<.75){b.face=dir||1;warns.push({x0:b.face>0?b.x:0,x1:b.face>0?MW:b.x,h:150,t:0,d:.7,dmg:0,line:1});setTimeout(()=>{if(b.hp>0)b.rush=.9},700)}
  else{for(let i=0;i<5;i++){const x=rnd(100,MW-100);warns.push({x0:x-70,x1:x+70,h:600,t:0,d:1.1+i*.12,dmg:b.atk*1.6,fall:1})}}}}
function pickup(d){d.got=1;if(d.kind==='gold'){R.gold+=d.v;txts.push({x:P.x,y:P.y-150,v:'+'+fmt(d.v)+' 골드',t:0,info:'#ffd23f'})}
 else if(d.kind==='stone'){R.stone+=d.v;txts.push({x:P.x,y:P.y-150,v:'강화석 +'+d.v,t:0,info:'#8fd3ff'})}
 else if(d.kind==='cube'){R.cube+=d.v;txts.push({x:P.x,y:P.y-150,v:'잠재 큐브 +'+d.v,t:0,info:'#d8b6ff'})}
 else{if(R.inv.length>=60){toast('가방이 가득 찼어요','#ffb0b0');d.got=0;d.t=0;return}R.inv.push(d.v);toast(itemName(d.v)+' 획득!',GC[d.v.g])}}

// ---------- 그리기 ----------
let bgCache={};
function bgLayer(i,layer){const key=i+'_'+layer+'_'+Math.round(S*100);if(bgCache[key])return bgCache[key];const m=RMAPS[i];
 const w=Math.ceil(1200*S*DPR),h=Math.ceil(540*S*DPR),c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.scale(S*DPR,S*DPR);
 let seed=i*31+layer*7+1;const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 if(layer===0){const g=q.createLinearGradient(0,0,0,540);g.addColorStop(0,m.sky[0]);g.addColorStop(1,m.sky[1]);q.fillStyle=g;q.fillRect(0,0,1200,540);
  if(m.deco==='crystal'||m.deco==='pillar'){for(let k=0;k<60;k++){q.fillStyle=`rgba(255,255,255,${r()*.6})`;q.beginPath();q.arc(r()*1200,r()*300,r()*1.6+.4,0,7);q.fill()}}
  else{q.fillStyle='rgba(255,255,240,.55)';q.beginPath();q.arc(900,110,60,0,7);q.fill();q.fillStyle='rgba(255,255,240,.25)';q.beginPath();q.arc(900,110,95,0,7);q.fill()}
  q.fillStyle=m.hill2;q.beginPath();q.moveTo(0,540);for(let x=0;x<=1200;x+=60)q.lineTo(x,330-Math.sin(x/1200*Math.PI*4)*50-r()*30);q.lineTo(1200,540);q.fill()}
 else{q.fillStyle=m.hill;q.globalAlpha=.9;
  for(let k=0;k<7;k++){const x=k*175+r()*60,y=GY-10;
   if(m.deco==='tree'){q.fillStyle='#7a4a24';q.fillRect(x-7,y-120,14,120);q.fillStyle=pick(['#e8913f','#d8722e','#f0a64e']);for(let b=0;b<4;b++){q.beginPath();q.arc(x+rnd(-30,30),y-130-rnd(0,40),rnd(30,46),0,7);q.fill()}}
   else if(m.deco==='crystal'){q.fillStyle=pick(['#9a6bff','#c79bff','#6f4bd0']);const hh=rnd(70,170);q.beginPath();q.moveTo(x-22,y);q.lineTo(x-8,y-hh);q.lineTo(x+6,y-hh-20);q.lineTo(x+24,y);q.fill();q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.moveTo(x-6,y-10);q.lineTo(x-2,y-hh+10);q.lineTo(x+4,y-10);q.fill()}
   else if(m.deco==='cloud'){q.fillStyle='rgba(255,255,255,.85)';for(let b=0;b<5;b++){q.beginPath();q.arc(x+b*22-40,y-200-r()*120+Math.sin(b)*8,rnd(22,36),0,7);q.fill()}}
   else{q.fillStyle='#5a2a3a';q.fillRect(x-16,y-260,32,260);q.fillStyle='#ffb05a';q.globalAlpha=.6;q.beginPath();q.arc(x,y-275,10,0,7);q.fill();q.globalAlpha=.9}}}
 bgCache[key]=c;return c}
function drawBg(){const i=R.map;for(const[layer,par]of[[0,.15],[1,.45]]){const c=bgLayer(i,layer),tw=1200;let ox=-(camX*par)%tw;for(let x=ox;x<VW;x+=tw)cx.drawImage(c,x,0,tw,540)}}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function drawGround(){const m=RMAPS[R.map];const x0=Math.max(0,camX-20),x1=Math.min(MW,camX+VW+20);
 const g=cx.createLinearGradient(0,GY,0,600);g.addColorStop(0,m.ground);g.addColorStop(1,'#2a1a10');cx.fillStyle=g;cx.fillRect(x0,GY,x1-x0,200);
 cx.fillStyle=m.top;rr(x0,GY-6,x1-x0,18,8);cx.fill();cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(x0,GY-4,x1-x0,4);
 for(const p of PLATS){if(p.x>x1||p.x+p.w<x0)continue;cx.fillStyle='rgba(0,0,0,.18)';rr(p.x+4,p.y+6,p.w,22,10);cx.fill();cx.fillStyle=m.plat;rr(p.x,p.y-4,p.w,24,10);cx.fill();cx.fillStyle=m.top;rr(p.x,p.y-6,p.w,10,6);cx.fill();cx.fillStyle='rgba(255,255,255,.4)';cx.fillRect(p.x+8,p.y-4,p.w-16,3)}
 // 포탈
 const pt=(x,ok)=>{cx.save();cx.translate(x,GY-60);const a=T*2;for(let k=0;k<3;k++){cx.strokeStyle=ok?`rgba(140,220,255,${.7-k*.2})`:`rgba(200,200,200,${.5-k*.15})`;cx.lineWidth=6-k*1.5;cx.beginPath();cx.ellipse(0,0,34+k*6,58+k*8,0,a+k,a+k+4.5);cx.stroke()}cx.fillStyle=ok?'rgba(160,230,255,.25)':'rgba(200,200,200,.15)';cx.beginPath();cx.ellipse(0,0,30,54,0,0,7);cx.fill();cx.restore()};
 if(R.map<3)pt(MW-110,R.lv>=RMAPS[R.map+1].lv);if(R.map>0)pt(110,true)}
function cellD(n,col,row,cols,rows,x,y,size,flip,rot,alpha){const i=IM[n];if(!i||!i.naturalWidth)return false;const cw=i.width/cols,ch=i.height/rows;cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(flip)cx.scale(-1,1);if(alpha!=null)cx.globalAlpha=alpha;cx.drawImage(i,col*cw,row*ch,cw,ch,-size/2,-size,size,size*ch/cw);cx.restore();return true}
function fitD(n,x,y,box,alpha){const i=IM[n];if(!i||!i.naturalWidth)return;const s=box/Math.max(i.width,i.height);if(alpha!=null)cx.globalAlpha=alpha;cx.drawImage(i,x-i.width*s/2,y-i.height*s/2,i.width*s,i.height*s);cx.globalAlpha=1}
function drawMon(m){if(m.x<camX-200||m.x>camX+VW+200)return;const a=m.dead>0?m.dead*2:1,hit=m.hit>0,fr=Math.floor(m.t*5)%2,sz=m.sz;
 cx.fillStyle='rgba(0,0,0,.2)';cx.beginPath();cx.ellipse(m.x,m.by,sz*.32,sz*.07,0,0,7);cx.fill();
 if(hit&&!m.boss){cx.save();cx.filter='brightness(1.8)'}
 cellD('ms_'+m.k,hit?2:fr,0,3,3,m.x,m.y+sz*.08,sz,m.face<0,m.boss&&m.rush>0?m.face*.12:0,a);
 if(hit&&!m.boss)cx.restore();
 if(m.boss&&m.hit>0){cx.save();cx.globalCompositeOperation='lighter';cellD('ms_'+m.k,2,0,3,3,m.x,m.y+sz*.08,sz,m.face<0,0,m.hit*1.5);cx.restore()}
 if(m.hp>0&&m.hp<m.mhp&&!m.boss){const w=sz*.6;cx.fillStyle='rgba(30,10,10,.6)';rr(m.x-w/2,m.y-sz*.95,w,7,3);cx.fill();cx.fillStyle='#ff5c5c';rr(m.x-w/2,m.y-sz*.95,w*m.hp/m.mhp,7,3);cx.fill()}
 if(!m.boss&&m.hp>0){cx.font='11px Jua';cx.textAlign='center';cx.fillStyle='rgba(255,255,255,.85)';cx.fillText('Lv.'+m.lv+' '+(MT[m.k]?MT[m.k].n:''),m.x,m.by+16)}}
function drawPlayer(){const flip=P.face<0,inv=P.inv>0&&Math.floor(T*16)%2;let col=0,row=0;
 if(P.hurt>0){col=0;row=1}else if(P.atk>0){col=P.combo===3?3:(P.atk>.2?1:2)}else if(!P.g){col=1;row=1}
 const walking=P.g&&Math.abs(P.vx)>30&&P.atk<=0,bob=walking?Math.abs(Math.sin(P.walk/26))*-6:0,tilt=walking?Math.sin(P.walk/26)*.06:0;
 let hy=P.y;
 cx.fillStyle='rgba(0,0,0,.22)';cx.beginPath();cx.ellipse(P.x,P.g?P.y:GY,40,8,0,0,7);cx.fill();
 const mt=R.ride&&MT_(),riding=mt&&ok(mt.img);
 if(riding){const ms=118,mb=P.g?Math.abs(Math.sin(P.walk/30))*-5:0;cx.save();cx.translate(P.x,P.y+mb);if(flip)cx.scale(-1,1);fitD(mt.img,0,-ms*.42,ms*(mt.g>=5?1.25:1));cx.restore();hy=P.y-ms*.42+mb}
 // 강화 오라
 const totStar=Object.values(R.eq).reduce((a,it)=>a+(it?it.star:0),0);
 if(totStar>=20&&!LOWFX){cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(P.x,hy-60,10,P.x,hy-60,90);g.addColorStop(0,`rgba(255,210,63,${.25+.1*Math.sin(T*4)})`);g.addColorStop(1,'rgba(255,210,63,0)');cx.fillStyle=g;cx.beginPath();cx.arc(P.x,hy-60,90,0,7);cx.fill();cx.restore()}
 if(P.lvT>0){cx.save();cx.globalCompositeOperation='lighter';const a=Math.min(1,P.lvT);const g=cx.createLinearGradient(P.x-50,0,P.x+50,0);g.addColorStop(0,'rgba(255,210,63,0)');g.addColorStop(.5,`rgba(255,230,120,${.7*a})`);g.addColorStop(1,'rgba(255,210,63,0)');cx.fillStyle=g;cx.fillRect(P.x-50,P.y-400,100,400);cx.restore()}
 if(inv)return;
 cellD(HERO,col,row,4,2,P.x,hy+6+bob*.5,150,flip,tilt);}
// ---------- 신수 강림 (스킬마다 큰 신수가 직접 내려와 싸우고, 떠날 때 궁극기) ----------
const SCD={};let beams=[],banner=null;
const sumCD=k=>14+U[k].g*.6,SDUR=9;
const sumMul=k=>(1+U[k].g*.24)*ST.sumMul;
function summon(i){const k=R.sum[i];if(!k)return;if(sums.some(s=>s.k===k)){toast(U[k].n+' 이미 싸우는 중!','#ddd');return}
 if((SCD[k]||0)>0){toast(U[k].n+' 재강림까지 '+SCD[k].toFixed(1)+'초','#ddd');return}
 SCD[k]=sumCD(k);load('us_'+k);load('uc_'+k);const u=U[k],[img]=ULTS[k]||['sk_n01'];load(img);
 const x=clamp(P.x+P.face*(150+sums.length*150),90,MW-90);const s={k,x,y:GY,t:0,dur:SDUR,at:.7,n:0,face:P.face,fr:0,frT:0,out:0,slot:sums.length};sums.push(s);
 black=Math.max(black,.45);flash=Math.max(flash,.35);shake=Math.max(shake,.4);beams.push({x,t:0,col:GC[u.g]});banner={k,t:0,combo:sums.length>=2};
 setTimeout(()=>{const a=fxT('shock',GC[u.g]),b=fxT('flash','#ffffff');if(a)fxs.push({img:a,x,y:GY-30,sz:420,t:0,d:.5,an:'pop'});if(b)fxs.push({img:b,x,y:GY-120,sz:260,t:0,d:.3,an:'pop'});
  for(const m of mons)if(m.hp>0&&Math.abs(m.x-x)<200)hurt(m,3*sumMul(k),300,x,1);for(let j=0;j<(LOWFX?8:20);j++)parts.push({x:x+rnd(-60,60),y:GY-rnd(0,40),vx:rnd(-420,420),vy:rnd(-520,-120),t:0,d:rnd(.5,.9),c:pick([GC[u.g],'#fff','#ffe98a']),r:rnd(3,7)})},260)}
function summonAll(){let n=0;R.sum.forEach((k,i)=>{if(!((SCD[k]||0)>0)&&!sums.some(s=>s.k===k)){setTimeout(()=>summon(i),n*280);n++}});if(!n)toast('강림할 수 있는 신수가 없어요','#ddd');else if(n>=2)setTimeout(()=>toast('⚡ 합동 강림! 신수 '+n+'마리','#ffd23f'),n*280)}
function sumFinale(s){const k=s.k,u=U[k],[img,an]=ULTS[k]||['sk_n01','pop'];const others=sums.filter(o=>o!==s&&!o.out).length,mul=1+others*.25;
 if(!cut){cut={k,t:0,n:((typeof SIGN!=='undefined'&&SIGN[u.sk])||'신수 궁극기')+(others?' · 합동':''),col:GC[u.g]};black=.85}
 setTimeout(()=>{const cxw=camX+VW/2,cyw=GY-200;fxs.push({img,x:cxw,y:cyw,sz:Math.min(VW*.8,600),t:0,d:1.3,an,rot:an==='spin'?2:0});flash=.5;shake=.5;
  const vis=mons.filter(m=>m.hp>0&&m.x>camX-50&&m.x<camX+VW+50);
  for(let h=0;h<4;h++)setTimeout(()=>{for(const m of vis)if(m.hp>0)hurt(m,(m.boss?2.4:4.5)*sumMul(k)*mul,h===3?420:60,cxw,1);shake=Math.max(shake,.25)},250+h*180)},cut&&cut.k===k?650:100)}
function sumUpdate(dt){for(const k in SCD)SCD[k]=Math.max(0,SCD[k]-dt);
 sums.forEach((s,i)=>{s.t+=dt;s.frT-=dt;const u=U[s.k];
  if(!s.out){const tx=P.x+P.face*(150+i*150);s.x+=(tx-s.x)*Math.min(1,dt*1.8);s.x=clamp(s.x,60,MW-60)}
  s.at-=dt;if(!s.out&&s.t>.45&&s.at<=0){const m=nearest(s.x,GY-110,900);
   if(m){s.n++;const big=s.n%3===0;s.fr=big?3:1;s.frT=.38;s.face=Math.sign(m.x-s.x)||s.face;s.at=big?1.4:.8;
    if(big){const[img,an]=ULTS[s.k]||[null,'pop'];const tx=m.x,ty=m.by-110;
     setTimeout(()=>{if(img)fxs.push({img,x:tx,y:ty,sz:300,t:0,d:.85,an:an==='implode'?'pop':an,rot:an==='spin'?3:0});const c7=['us_'+s.k,7];fxs.push({cell:c7,img:'us_'+s.k,x:tx,y:GY-60,sz:220,t:0,d:.4,an:'pop'});
      for(const o of mons)if(o.hp>0&&Math.abs(o.x-tx)<190)hurt(o,2.8*sumMul(s.k),220,s.x,1);shake=Math.max(shake,.25)},180)}
    else projs.push({x:s.x+s.face*70,y:GY-140,vx:s.face*500,vy:-120,life:1.6,pierce:1,home:1,tg:m,hit:new Set(),cell:['us_'+s.k,6],img:'us_'+s.k,sz:120,sumk:s.k,mul:1.25*sumMul(s.k)})}
   else s.at=.3}
  if(!s.out&&s.t>=s.dur){s.out=1;s.outT=0;s.fr=3;s.frT=1;sumFinale(s)}
  if(s.out){s.outT+=dt}});
 sums=sums.filter(s=>!(s.out&&s.outT>1.4));
 for(const b of beams)b.t+=dt;beams=beams.filter(b=>b.t<.8);if(banner){banner.t+=dt;if(banner.t>1.4)banner=null}}
function cellC(n,idx,x,y,size,rot,flip){const i=IM[n];if(!i||!i.naturalWidth)return;const cw=i.width/4,ch=i.height/2;cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(flip)cx.scale(-1,1);cx.drawImage(i,(idx%4)*cw,Math.floor(idx/4)*ch,cw,ch,-size/2,-size*ch/cw/2,size,size*ch/cw);cx.restore()}
function drawSummons(){
 for(const b of beams){const k=b.t/.8,a=k<.2?k/.2:1-(k-.2)/.8,w=70+90*Math.sin(Math.min(1,k*2)*Math.PI/2);cx.save();cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(b.x-w,0,b.x+w,0);g.addColorStop(0,b.col+'00');g.addColorStop(.5,b.col+'ee');g.addColorStop(1,b.col+'00');cx.globalAlpha=a;cx.fillStyle=g;cx.fillRect(b.x-w,-200,w*2,GY+200);const g2=cx.createLinearGradient(b.x-w*.3,0,b.x+w*.3,0);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.5,'rgba(255,255,255,.9)');g2.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g2;cx.fillRect(b.x-w*.3,-200,w*.6,GY+200);cx.restore()}
 for(const s of sums){const u=U[s.k],sz=(u.g>=6?280:240),drop=s.t<.35?(1-s.t/.35)*500:0,a=s.out?Math.max(0,1-s.outT/1.4):Math.min(1,s.t/.15),bob=Math.sin(T*2.4+s.slot)*5;
  cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(s.x,GY-sz*.35,10,s.x,GY-sz*.35,sz*.75);g.addColorStop(0,GC[u.g]+'66');g.addColorStop(1,GC[u.g]+'00');cx.globalAlpha=a*(.7+.3*Math.sin(T*5));cx.fillStyle=g;cx.beginPath();cx.arc(s.x,GY-sz*.35,sz*.75,0,7);cx.fill();
  cx.globalAlpha=a*.8;cx.strokeStyle=GC[u.g];cx.lineWidth=4;cx.beginPath();cx.ellipse(s.x,GY,sz*.42,sz*.08,0,0,7);cx.stroke();cx.restore();
  const fr=s.frT>0?s.fr:(Math.floor(T*2.2+s.slot)%2?0:2);
  if(!cellD('us_'+s.k,fr%4,Math.floor(fr/4),4,2,s.x,GY+8-drop+bob,sz,s.face<0,0,a))fitD('uc_'+s.k,s.x,GY-sz*.45-drop,sz,a);
  if(!s.out){const rem=1-s.t/s.dur;cx.fillStyle='rgba(0,0,0,.45)';rr(s.x-40,GY+14,80,7,3);cx.fill();cx.fillStyle=GC[u.g];rr(s.x-40,GY+14,80*rem,7,3);cx.fill()}}}
function drawBanner(){if(!banner)return;const k=banner.t,a=k<.15?k/.15:k>1.1?(1.4-k)/.3:1,u=U[banner.k],w=Math.min(460,W*.6),x=W/2-w/2+(k<.15?(1-k/.15)*-60:0),y=GH*.13;
 cx.globalAlpha=a;const g=cx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(10,5,20,0)');g.addColorStop(.2,'rgba(10,5,20,.85)');g.addColorStop(.8,'rgba(10,5,20,.85)');g.addColorStop(1,'rgba(10,5,20,0)');cx.fillStyle=g;cx.fillRect(x,y,w,56);cx.fillStyle=GC[u.g];cx.fillRect(x+w*.15,y,w*.7,2);cx.fillRect(x+w*.15,y+54,w*.7,2);
 fitD('uc_'+banner.k,x+w*.25,y+28,70,a);cx.globalAlpha=a;cx.textAlign='left';cx.font='12px Jua';cx.fillStyle=GC[u.g];cx.fillText(GN[u.g]+' 신수 강림'+(banner.combo?' · 합동':''),x+w*.36,y+22);cx.font='20px Jua';cx.lineWidth=4;cx.strokeStyle='#000';cx.strokeText(u.n,x+w*.36,y+45);cx.fillStyle='#fff';cx.fillText(u.n,x+w*.36,y+45);cx.globalAlpha=1}
function fixThumb(el){const k=el.dataset.k,i=load('us_'+k);const go=()=>{el.src=thumb(k)};if(i.complete&&i.naturalWidth)go();else i.addEventListener('load',go,{once:true})}
function thumb(k){const c=document.createElement('canvas');c.width=c.height=96;const q=c.getContext('2d'),i=IM['us_'+k];if(i&&i.naturalWidth){const cw=i.width/4,ch=i.height/2,s=96/Math.max(cw,ch);q.drawImage(i,0,0,cw,ch,(96-cw*s)/2,(96-ch*s)/2,cw*s,ch*s)}return c.toDataURL()}
function buildSBar(){const b=$('sbar');b.innerHTML=R.sum.map((k,i)=>`<div class="sb" data-i="${i}" style="--gc:${GC[U[k].g]}"><img src="${av('a/uc_'+k+'.webp')}" alt="" onerror="this.onerror=null;this.dataset.k='${k}';fixThumb(this)"><div class="cd"></div><i>${i+1}</i></div>`).join('')+`<div class="sb all" id="sbAll"><b>전원<br>강림</b><i>V</i></div>`;
 b.querySelectorAll('.sb[data-i]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.preventDefault();summon(+e.dataset.i)}));$('sbAll').addEventListener('pointerdown',ev=>{ev.preventDefault();summonAll()})}
function sbarTick(){const b=$('sbar');b.querySelectorAll('.sb[data-i]').forEach(e=>{const k=R.sum[+e.dataset.i],cd=SCD[k]||0,act=sums.some(s=>s.k===k&&!s.out);e.querySelector('.cd').style.height=(act?100:cd/sumCD(k)*100)+'%';e.classList.toggle('act',act);e.classList.toggle('rdy',!act&&cd<=0)})}

function drawFx(){for(const f of fxs){if(f.cell){const k=f.t/f.d,p=Math.min(1,f.t/.15);cx.globalAlpha=k>.6?1-(k-.6)/.4:1;cellC(f.cell[0],f.cell[1],f.x,f.y,f.sz*(.5+.6*p));cx.globalAlpha=1;continue}const im=IM[f.img];if(!im||!im.naturalWidth)continue;const k=f.t/f.d,fa=k>.7?1-(k-.7)/.3:1;cx.save();cx.translate(f.x,f.y);if(f.ang)cx.rotate(f.ang);
 const p=Math.min(1,f.t/.2),pop=p<1?.4+.75*(1-Math.pow(1-p,3))+.1*Math.sin(p*Math.PI):1+.03*Math.sin(f.t*9),sz=f.sz*pop;cx.globalCompositeOperation=f.img.startsWith('fxw_')?'lighter':'source-over';
 if(f.an==='wipe'){const w=Math.min(1,f.t/(f.d*.45));cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,f.sz,-Math.PI*.9,-Math.PI*.9+w*Math.PI*1.9);cx.closePath();cx.clip();cx.globalAlpha=fa;fitD(f.img,0,0,f.sz)}
 else if(f.an==='twist'){const gy=Math.min(1,f.t/.3),sx=.9+.12*Math.sin(f.t*14);cx.translate(0,sz*.5);cx.scale(sx,gy);cx.translate(0,-sz*.5);cx.globalAlpha=fa;fitD(f.img,0,0,sz)}
 else if(f.an==='implode'){const q=k,sc=q<.55?.55+.75*Math.min(1,q/.12)-.15*q:Math.max(.05,1.05-(q-.55)*2.1);cx.rotate(f.t*(1.2+q*5));cx.globalAlpha=q<.85?1:(1-q)/.15;fitD(f.img,0,0,f.sz*sc)}
 else{if(f.rot||f.an==='spin')cx.rotate(f.t*(f.rot||2));cx.globalAlpha=fa;fitD(f.img,0,0,sz)}
 cx.restore()}cx.globalAlpha=1}
function drawProjs(){cx.save();cx.globalCompositeOperation='lighter';for(const p of projs){if(p.cell){cx.globalCompositeOperation='source-over';cellC(p.cell[0],p.cell[1],p.x,p.y,p.sz,Math.atan2(p.vy,Math.abs(p.vx))*Math.sign(p.vx),p.vx<0);cx.globalCompositeOperation='lighter';continue}if(!p.img)continue;cx.save();cx.translate(p.x,p.y);cx.rotate(Math.atan2(p.vy,p.vx));fitD(p.img,0,0,p.sz);cx.restore()}cx.restore()}
function drawDrops(){for(const d of drops){const b=d.g?Math.sin(T*4+d.x)*3:0;
 if(d.kind==='gold')fitD('ui_coin',d.x,d.y-14+b,26);
 else if(d.kind==='stone'){cx.font='22px sans-serif';cx.textAlign='center';cx.fillText('🔷',d.x,d.y-4+b)}
 else if(d.kind==='cube'){cx.font='22px sans-serif';cx.textAlign='center';cx.fillText('🎲',d.x,d.y-4+b)}
 else{const it=d.v,c=GC[it.g];if(it.g>=3){cx.save();cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(0,d.y-260,0,d.y);g.addColorStop(0,c+'00');g.addColorStop(1,c+'aa');cx.fillStyle=g;cx.fillRect(d.x-14-it.g,d.y-260,28+it.g*2,260);cx.restore()}
  cx.fillStyle='rgba(255,255,255,.9)';cx.strokeStyle=c;cx.lineWidth=3;rr(d.x-17,d.y-38+b,34,34,9);cx.fill();cx.stroke();cx.font='20px sans-serif';cx.textAlign='center';cx.fillText(SLN[it.slot][2],d.x,d.y-14+b)}}}
function drawWarns(){for(const w of warns){if(w.done)continue;const k=w.t/w.d;cx.fillStyle=`rgba(255,40,40,${.12+.22*k})`;cx.fillRect(w.x0,GY-w.h,w.x1-w.x0,w.h);cx.fillStyle=`rgba(255,60,40,${.5+.4*k})`;cx.fillRect(w.x0,GY-4,(w.x1-w.x0)*k,6);cx.strokeStyle='rgba(255,90,70,.8)';cx.lineWidth=2;cx.strokeRect(w.x0,GY-w.h,w.x1-w.x0,w.h);
 if(w.fall){const yy=GY-w.h+w.h*k;cx.fillStyle='#ff8a5a';cx.beginPath();cx.arc((w.x0+w.x1)/2,yy,18,0,7);cx.fill()}}}
function drawParts(){cx.save();cx.globalCompositeOperation='lighter';for(const p of parts){cx.globalAlpha=1-p.t/p.d;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}cx.restore();cx.globalAlpha=1}
function drawTxt(){cx.textAlign='center';for(const t of txts){const k=t.t,y=t.y-k*50,a=k>.7?(1-k)/.3:1,sc=k<.08?1.5-k*6:1;cx.globalAlpha=a;
 if(t.info){cx.font='15px Jua';cx.lineWidth=4;cx.strokeStyle='rgba(40,20,0,.8)';cx.strokeText(t.v,t.x,y);cx.fillStyle=t.info;cx.fillText(t.v,t.x,y);continue}
 const s=String(fmt(t.v));cx.save();cx.translate(t.x,y);cx.scale(sc,sc);cx.font=(t.cr?'30px':'24px')+' Jua';cx.lineWidth=5;cx.strokeStyle=t.me?'#3a0a2a':'#4a1a00';cx.strokeText(s,0,0);
 const g=cx.createLinearGradient(0,-24,0,4);if(t.me){g.addColorStop(0,'#e7b6ff');g.addColorStop(1,'#a04ae0')}else if(t.cr){g.addColorStop(0,'#fff1a0');g.addColorStop(1,'#ff4a6a')}else{g.addColorStop(0,'#ffe28a');g.addColorStop(1,'#ff8a1a')}cx.fillStyle=g;cx.fillText(s,0,0);if(t.cr){cx.font='13px Jua';cx.fillStyle='#fff';cx.fillText('CRITICAL',0,-30)}cx.restore()}cx.globalAlpha=1}
function hud(){const s=1/Math.max(1,0);cx.setTransform(DPR,0,0,DPR,0,0);const top=(window.visualViewport?0:0)+8;
 // 좌상단
 const hw=Math.min(230,W-150);cx.fillStyle='rgba(40,20,8,.72)';rr(10,top,hw,64,14);cx.fill();cx.strokeStyle='#ffd79a';cx.lineWidth=2;cx.stroke();
 cx.textAlign='left';cx.font='17px Jua';cx.fillStyle='#ffd23f';cx.fillText('Lv.'+R.lv,22,top+24);cx.fillStyle='#ffe9c4';cx.font='14px Jua';cx.fillText(J.n+(hw>200?' · 전투력 '+fmt(ST.cp):''),76,top+24);
 cx.fillStyle='#3a1a10';rr(22,top+34,hw-24,16,8);cx.fill();cx.fillStyle='#ff5c6a';rr(22,top+34,(hw-24)*Math.max(0,P.hp)/ST.hp,16,8);cx.fill();cx.fillStyle='#fff';cx.font='11px Jua';cx.textAlign='center';cx.fillText(Math.ceil(P.hp)+' / '+Math.ceil(ST.hp),10+hw/2,top+46);
 // 재화
 cx.textAlign='left';cx.font='14px Jua';const gy=top+86;cx.fillStyle='rgba(40,20,8,.6)';rr(10,gy-16,230,24,12);cx.fill();fitD('ui_coin',24,gy-4,18);cx.fillStyle='#ffe9c4';cx.fillText(fmt(R.gold),36,gy+1);cx.fillText('🔷 '+R.stone+'   🎲 '+R.cube,120,gy+1);
 cx.fillStyle='rgba(255,233,196,.85)';cx.font='13px Jua';cx.fillText(RMAPS[R.map].n,14,gy+24);hudJob(14,gy+44);
 // 경험치 바
 const by=GH-10;cx.fillStyle='rgba(20,10,5,.75)';cx.fillRect(0,by,W,10);cx.fillStyle='#ffd23f';cx.fillRect(0,by,W*R.exp/expNeed(R.lv),10);cx.fillStyle='#fff';cx.font='10px Jua';cx.textAlign='center';cx.fillText('EXP '+(R.exp/expNeed(R.lv)*100).toFixed(1)+'%',W/2,by+9);
 // 신수 게이지
 PR=[];if(0){const n=sums.length,rad=TOUCH?24:30,gap=rad*2+12,y0=TOUCH?(H>W?GH-rad-22:top+rad+50):GH-rad-30;
 sums.forEach((s,i)=>{const x=W-rad-14-(n-1-i)*gap,y=y0,u=U[s.k],full=s.ult>=100;PR.push({x,y,r:rad+6,i});cx.save();cx.translate(x,y);
  if(full){cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(0,0,rad*.6,0,0,rad*1.8);g.addColorStop(0,GC[u.g]+'aa');g.addColorStop(1,GC[u.g]+'00');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,rad*1.8+Math.sin(T*8)*3,0,7);cx.fill();cx.globalCompositeOperation='source-over'}
  cx.fillStyle='rgba(25,12,35,.8)';cx.beginPath();cx.arc(0,0,rad,0,7);cx.fill();cx.strokeStyle='rgba(255,255,255,.15)';cx.lineWidth=4;cx.beginPath();cx.arc(0,0,rad,0,7);cx.stroke();
  cx.strokeStyle=full?'#ffd23f':GC[u.g];cx.lineWidth=4;cx.beginPath();cx.arc(0,0,rad,-Math.PI/2,-Math.PI/2+Math.PI*2*(s.ult||0)/100);cx.stroke();
  fitD('uc_'+s.k,0,0,rad*1.6);cx.font='11px Jua';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';const lb=full?(TOUCH?'터치!':(i+1)+' 발동'):(TOUCH?'':(i+1)+'');if(lb){cx.strokeText(lb,0,rad+13);cx.fillStyle=full?'#ffd23f':'#fff';cx.fillText(lb,0,rad+13)}cx.restore()})
 if(T-lastUlt<4.5&&!cut){cx.font='13px Jua';cx.textAlign='right';cx.fillStyle='#ffd23f';cx.fillText('합동 가능 '+(4.5-(T-lastUlt)).toFixed(1)+'초',W-14,y0-rad-10)}}
 // 토스트
 toasts.forEach((t,i)=>{const a=t.t<.2?t.t/.2:t.t>2?(2.4-t.t)/.4:1;cx.globalAlpha=a;cx.font='20px Jua';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='rgba(40,20,0,.85)';const y=GH*.24+i*30;cx.strokeText(t.s,W/2,y);cx.fillStyle=t.c;cx.fillText(t.s,W/2,y)});cx.globalAlpha=1;
 // 보스 체력
 if(boss&&boss.hp>0){const w=Math.min(520,W-40),x=(W-w)/2,y=top+(W<700?100:12);cx.fillStyle='rgba(20,5,5,.8)';rr(x,y,w,22,11);cx.fill();cx.fillStyle=boss.enr?'#ff3b3b':'#ff7a4a';rr(x,y,w*boss.hp/boss.mhp,22,11);cx.fill();cx.fillStyle='#fff';cx.font='13px Jua';cx.textAlign='center';cx.fillText('천궁의 대왕룡 Lv.22  '+(boss.hp/boss.mhp*100).toFixed(1)+'%',W/2,y+16)}
 // 쿨타임 버튼
 if(TOUCH){[['X','tbX',JSK.X[1]],['C','tbC',JSK.C[1]]].forEach(([k,id,m])=>{const b=$(id);let d=b.querySelector('.cd');if(!d){d=document.createElement('div');d.className='cd';b.appendChild(d)}d.style.height=(P.cd[k]/m*100)+'%'});}
 else if(T<45){cx.textAlign='left';cx.font='12px Jua';cx.fillStyle='rgba(255,233,196,.8)';cx.fillText('← → 이동 · Space 점프(2단) · Z 공격 · X '+JSK.X[0]+' '+(P.cd.X>0?P.cd.X.toFixed(1):'')+' · C '+JSK.C[0]+' '+(P.cd.C>0?P.cd.C.toFixed(1):'')+' · 1~5 신수 강림 · V 전원 강림 · ↑ 포탈 · R 탈것 · I 가방',14,GH-92)}}
function drawCut(){if(!cut)return;const k=cut.t,a=k<.15?k/.15:k>1.6?(1.9-k)/.3:1;cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=a;
 const h=Math.min(180,GH*.32),y=GH*.38-h/2,sl=k<.25?(1-k/.25)*W:0;cx.fillStyle='rgba(10,5,20,.85)';cx.fillRect(0,y,W,h);
 const g=cx.createLinearGradient(0,y,W,y);g.addColorStop(0,cut.col+'00');g.addColorStop(.5,cut.col+'aa');g.addColorStop(1,cut.col+'00');cx.fillStyle=g;cx.fillRect(0,y,W,3);cx.fillRect(0,y+h-3,W,3);
 fitD('uc_'+cut.k,W*.3-sl,y+h/2,h*1.25,a);cx.globalAlpha=a;cx.font=Math.round(h*.22)+'px Jua';cx.textAlign='left';cx.lineWidth=6;cx.strokeStyle='#000';cx.strokeText(cut.n,W*.48+sl,y+h*.55);cx.fillStyle='#fff';cx.fillText(cut.n,W*.48+sl,y+h*.55);cx.font=Math.round(h*.12)+'px Jua';cx.fillStyle=cut.col;cx.fillText(U[cut.k].n,W*.48+sl,y+h*.78);cx.globalAlpha=1}
function render(){cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#120a06';cx.fillRect(0,0,cv.width,cv.height);
 const sx=shake>0&&!LOWFX?rnd(-1,1)*shake*16:0,sy=shake>0&&!LOWFX?rnd(-1,1)*shake*12:0;
 if(OY>0){const m=RMAPS[R.map];cx.fillStyle=m.sky[0];cx.fillRect(0,0,cv.width,OY*DPR+2)}cx.setTransform(S*DPR,0,0,S*DPR,sx*DPR,(sy+OY)*DPR);drawBg();
 cx.setTransform(S*DPR,0,0,S*DPR,(-camX*S+sx)*DPR,(sy+OY)*DPR);
 drawGround();drawWarns();drawDrops();for(const m of mons)if(!m.boss)drawMon(m);if(boss)drawMon(boss);for(const m of mons)if(m.boss&&m!==boss)drawMon(m);
 drawJob();drawSummons();drawPlayer();drawProjs();drawFx();drawParts();drawTxt();
 cx.setTransform(DPR,0,0,DPR,0,0);
 if(black>0){cx.fillStyle=`rgba(5,0,15,${Math.min(.75,black)})`;cx.fillRect(0,0,W,GH)}
 if(flash>0){cx.fillStyle=`rgba(255,250,230,${flash*.6})`;cx.fillRect(0,0,W,GH)}
 if(GH<H){cx.fillStyle='#24150c';cx.fillRect(0,GH,W,H-GH)}
 drawCut();drawBanner();hud();sbarTick()}

// ---------- 가방 ----------
let sel=null;
function statLines(it){const a=itemStat(it),l=[];if(a.atk)l.push('공격력 +'+Math.round(a.atk));if(a.hp)l.push('체력 +'+Math.round(a.hp));if(a.crit)l.push('치명타 +'+a.crit.toFixed(1)+'%');return l.join(' · ')}
const RATE=[95,90,85,85,80,75,70,65,60,55,50,45,40,35,30];
const enhCost=it=>({gold:Math.round(40*(it.lv+5)*Math.pow(it.star+1,1.35)*(1+it.g*.25)),stone:1+Math.floor(it.star/3)});
function itBox(it,extra){const c=GC[it.g];return `<div class="it ${extra||''}" style="--gc:${c}" data-id="${it.id}">${SLN[it.slot][2]}${it.star?`<i>★${it.star}</i>`:''}<small>Lv${it.lv}</small></div>`}
function openBag(){paused=true;calc();const ov=$('ov');
 const eqHtml=SLOTS.map(([k,n,ic])=>{const it=R.eq[k];return it?itBox(it,sel&&sel.id===it.id?'sel':''):`<div class="it empty">${ic}<small>${n}</small></div>`}).join('');
 const inv=R.inv.slice().sort((a,b)=>b.g-a.g||b.lv-a.lv);
 let det='<div class="det">장비를 눌러 보세요.</div>';
 if(sel){const it=sel,isEq=R.eq[it.slot]&&R.eq[it.slot].id===it.id,cur=R.eq[it.slot],c=enhCost(it);
  det=`<div class="det"><div class="nm" style="color:${GC[it.g]}">${itemName(it)} ${it.star?`<span class="stars">★${it.star}성</span>`:''}</div>
  <div>레벨 ${it.lv} · ${GN[it.g]} 등급</div><div><b>${statLines(it)}</b></div>
  ${it.pot.length?`<div style="color:#8a52e0">잠재: ${it.pot.map(([p,v])=>POT.find(x=>x[0]===p)[1]+' '+POT.find(x=>x[0]===p)[2](v)).join(' · ')}</div>`:'<div style="color:#aaa">잠재능력 없음 (진귀 등급부터)</div>'}
  ${!isEq&&cur?`<div style="color:#888;font-size:12px">지금 착용: ${statLines(cur)}</div>`:''}
  <div class="btns">${isEq?'<button class="bt x" id="bUn">해제</button>':'<button class="bt g" id="bEq">장착</button>'}
  ${it.star<15?`<button class="bt" id="bEnh">강화 ${it.star}→${it.star+1}성 (${RATE[it.star]}%) · ${fmt(c.gold)}골드 🔷${c.stone}</button>`:'<button class="bt" disabled>최대 강화</button>'}
  ${it.g>=2?`<button class="bt p" id="bCube">잠재 재설정 🎲1</button>`:''}
  ${!isEq?`<button class="bt x" id="bSell">판매 +${fmt(Math.round(20*(it.lv+3)*(1+it.g*.8)))}</button>`:''}</div></div>`}
 const s=ST;
 ov.innerHTML=`<div class="pn"><h2>🎒 장비 · 가방 <button id="bX">닫기</button></h2><div class="pb">
 <div class="col"><div class="st">Lv.<b>${R.lv}</b> ${J.n} · 전투력 <b>${fmt(s.cp)}</b><br>공격력 <b>${Math.round(s.atk)}</b> · 체력 <b>${Math.round(s.hp)}</b> · 치명타 <b>${s.crit.toFixed(1)}%</b><br>보스 피해 +${s.boss}% · 골드 +${s.goldP}% · 신수 도감 공격력 +${s.col}%<br><span style="font-size:12px;color:#8a52e0">${JDESC[JK]}</span><br>${'<img src="'+av('a/ui_coin.webp')+'" style="width:16px;vertical-align:-3px"> '+fmt(R.gold)} · 강화석 🔷${R.stone} · 잠재 큐브 🎲${R.cube}</div>
 <div class="slots">${eqHtml}</div>${det}</div>
 <div class="col"><div style="font-size:14px;margin-bottom:6px">가방 ${R.inv.length}/60 <button class="bt x" id="bSellLow" style="padding:4px 10px;font-size:12px;margin-left:6px">평범·비범 모두 판매</button></div><div class="inv">${inv.map(it=>itBox(it,sel&&sel.id===it.id?'sel':'')).join('')||'<div style="color:#a08060;grid-column:1/-1">사냥하면 장비가 떨어져요</div>'}</div></div>
 </div></div>`;ov.classList.add('on');
 ov.querySelectorAll('.it[data-id]').forEach(b=>b.onclick=()=>{const id=+b.dataset.id;sel=R.inv.find(x=>x.id===id)||Object.values(R.eq).find(x=>x&&x.id===id);openBag()});
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('bX',()=>{ov.classList.remove('on');paused=false;sel=null;calc();P.hp=Math.min(P.hp,ST.hp);save()});
 on('bEq',()=>{const it=sel,cur=R.eq[it.slot];R.inv=R.inv.filter(x=>x.id!==it.id);if(cur)R.inv.push(cur);R.eq[it.slot]=it;openBag()});
 on('bUn',()=>{if(R.inv.length>=60)return;const it=sel;R.eq[it.slot]=null;R.inv.push(it);openBag()});
 on('bSell',()=>{const it=sel;R.gold+=Math.round(20*(it.lv+3)*(1+it.g*.8));R.inv=R.inv.filter(x=>x.id!==it.id);sel=null;openBag()});
 on('bSellLow',()=>{let g=0;R.inv=R.inv.filter(it=>{if(it.g<=1&&!it.star){g+=Math.round(20*(it.lv+3)*(1+it.g*.8));return false}return true});R.gold+=g;sel=null;openBag()});
 on('bCube',()=>{if(R.cube<1){alertB('잠재 큐브가 없어요');return}R.cube--;sel.pot=rollPot(sel.g);openBag()});
 on('bEnh',()=>{const it=sel,c=enhCost(it);if(R.gold<c.gold||R.stone<c.stone){alertB('골드나 강화석이 부족해요');return}R.gold-=c.gold;R.stone-=c.stone;
  const okk=Math.random()*100<RATE[it.star];if(okk)it.star++;else if(it.star>10)it.star--;openBag();alertB(okk?`★ 강화 성공! ${it.star}성`:(it.star>=10?'강화 실패… 1성 하락':'강화 실패 (유지)'),okk)})}
function alertB(s,good){const d=document.createElement('div');d.id='hint';d.innerHTML=s;d.style.background=good?'rgba(255,160,30,.95)':'rgba(30,15,5,.88)';d.style.fontSize='20px';document.body.appendChild(d);setTimeout(()=>d.remove(),900)}
function openSum(){paused=true;const ov=$('ov');const list=SPOOL.slice().sort((a,b)=>U[b].g-U[a].g),ms=maxSlots(),rides=list.filter(k=>U[k].g>=5);
 const card=(k,sel,badge,attr)=>{const u=U[k];return `<div class="it ${sel?'sel':''}" style="--gc:${GC[u.g]};font-size:12px" ${attr}="${k}"><img src="${av('a/uc_'+k+'.webp')}" style="width:72%;height:60%;object-fit:contain" onerror="this.style.display='none'">${badge?`<i>${badge}</i>`:''}<small>${u.n}</small></div>`};
 ov.innerHTML=`<div class="pn"><h2>🐉 신수 <button id="bX">닫기</button></h2><div class="pb" style="display:block">
 <div class="st">함께 싸울 신수 <b>${R.sum.length}/${ms}</b> <span style="font-size:12px;color:#8a6a50">(Lv10·Lv20에 한 자리씩 늘어나요)</span><br><span style="font-size:12px;color:#8a52e0">고른 신수마다 강림 버튼이 하나씩 생겨요(키보드 1~5). 누르면 그 신수가 크게 내려와 9초 동안 직접 싸우고, 세 번째 공격마다 자기 스킬, 떠날 때 궁극기를 터뜨려요. 여러 마리를 함께 부르면 <b>합동</b>으로 궁극기가 더 세져요(V = 전원 강림).<br>신수 등급 이상을 많이 모을수록 도감 보너스로 공격력이 올라가요 (지금 +${ST.col}%).</span></div>
 <div class="inv" style="grid-template-columns:repeat(auto-fill,minmax(86px,1fr));margin-bottom:12px">${list.map(k=>{const i=R.sum.indexOf(k);return card(k,i>=0,i>=0?i+1:'','data-k')}).join('')}</div>
 <div class="st">타고 다닐 신수 <span style="font-size:12px;color:#8a6a50">(신수 등급 이상 · R 키 / 탈것 버튼으로 타고 내리기)</span></div>
 <div class="inv" style="grid-template-columns:repeat(auto-fill,minmax(86px,1fr))">${myMt?`<div class="it ${!R.rideK?'sel':''}" data-r="" style="font-size:12px"><span style="font-size:30px">🐾</span><small>기본 탈것</small></div>`:''}${rides.map(k=>card(k,R.rideK===k,R.rideK===k?'탑승':'','data-r')).join('')||'<div style="color:#a08060;grid-column:1/-1">신수 등급 이상 유닛을 얻으면 타고 다닐 수 있어요</div>'}</div></div></div>`;ov.classList.add('on');
 ov.querySelectorAll('.it[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=R.sum.indexOf(k);if(i>=0)R.sum.splice(i,1);else{if(R.sum.length>=ms)R.sum.pop();R.sum.push(k)}R.sum.forEach(k=>{load('us_'+k);load('uc_'+k);const u=ULTS[k];if(u)load(u[0])});openSum()});
 ov.querySelectorAll('.it[data-r]').forEach(b=>b.onclick=()=>{const k=b.dataset.r;R.rideK=k||null;if(k)load('uc_'+k);R.ride=true;openSum()});
 $('bX').onclick=()=>{ov.classList.remove('on');paused=false;mkSums();calc();save()}}

// ---------- 시작 ----------
$('tbX').firstChild.textContent=JSK.X[0];$('tbC').firstChild.textContent=JSK.C[0];
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!paused)update(dt);else for(const k in PRESS)delete PRESS[k];render();requestAnimationFrame(loop)}
fit();calc();P.hp=ST.hp;enterMap(Math.min(R.map||0,3),false);
if(!R.seen){R.seen=1;const d=document.createElement('div');d.id='hint';d.innerHTML=`<b>신수 원정</b> 시험판<br>${TOUCH?'왼쪽 ◀ ▶ 이동 · 오른쪽 버튼으로 공격·점프·스킬':'← → 이동 · Space 점프(두 번=2단) · Z 공격<br>X 돌진 · C 광역 · V 신수 궁극기 · ↑ 포탈 · R 탈것 · I 가방'}<br>오른쪽 끝 포탈로 다음 지역!<br><small>(눌러서 시작)</small>`;d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),7000)}
window.__R={R,P,get mons(){return mons},enterMap,calc,gainExp};
requestAnimationFrame(loop);
$('bFull').onclick=async()=>{try{await document.documentElement.requestFullscreen()}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}};
