/* ---------- 캐릭터 장비 8칸 + 펫: 몬스터를 잡으면 가끔 떨어지고, 라운드가 높을수록 좋은 등급 ---------- */
const EQS=[
 {id:'helm',n:'투구',ic:'helm',st:'atk',v:.012,d:'친구 공격력'},
 {id:'shield',n:'방패',ic:'shield',st:'boss',v:.02,d:'보스 피해'},
 {id:'shoes',n:'신발',ic:'boots',st:'spd',v:.007,d:'친구 공격속도'},
 {id:'gloves',n:'장갑',ic:'gloves',st:'crit',v:.005,d:'치명타'},
 {id:'cape',n:'망토',ic:'cape',st:'en',v:.03,d:'기력 충전'},
 {id:'ring',n:'반지',ic:'ring',st:'hatk',v:.05,d:'캐릭터 공격력'},
 {id:'brace',n:'팔찌',ic:'brace',st:'atk',v:.01,d:'친구 공격력'},
 {id:'neck',n:'목걸이',ic:'neck',st:'kc',v:.03,d:'처치 코인'}];
const EQ_NM={helm:['솜사탕 털모자','곰돌이 헬멧','왕관 투구','별빛 투구','용비늘 투구'],shield:['쿠키 방패','마카롱 방패','크림 방패','황금 방패','용비늘 방패'],shoes:['젤리 장화','리본 구두','바람 신발','별빛 부츠','용비늘 부츠'],
 gloves:['오븐 장갑','털실 장갑','반짝 장갑','별빛 건틀릿','용비늘 건틀릿'],cape:['식탁보 망토','리본 망토','벨벳 망토','별빛 망토','용날개 망토'],ring:['사탕 반지','하트 반지','루비 반지','별빛 반지','용의 눈 반지'],
 brace:['구슬 팔찌','진주 팔찌','은빛 팔찌','별빛 팔찌','용비늘 팔찌'],neck:['도토리 목걸이','조개 목걸이','하트 로켓','별빛 목걸이','용의 심장']};
const EQ_GV=[1,1.7,2.7,4.2,6.5,10,15,22,32];
const ST_NM={atk:'친구 공격력',spd:'친구 공격속도',crit:'치명타',hatk:'캐릭터 공격력',en:'기력 충전',boss:'보스 피해',kc:'처치 코인'};
const SUB_POOL=['atk','spd','crit','hatk','boss','kc','en'],SUB_V={atk:.006,spd:.004,crit:.003,hatk:.025,boss:.01,kc:.015,en:.015};
const eqDef=s=>EQS.find(e=>e.id===s);
const eqName=it=>EQ_NM[it.s][Math.min(4,Math.floor(it.g/2))]+(it.g>=8?' ✦':'');
const eqMaxLv=it=>5+it.g*2;
function eqMain(it){const d=eqDef(it.s);return d.v*EQ_GV[it.g]*(1+.12*it.lv)}
function eqSubV(it){return it.sub?SUB_V[it.sub]*EQ_GV[it.g]*(1+.08*it.lv):0}
function eqInv(){M.inv=M.inv||[];M.eq=M.eq||{};return M.inv}
function eqWorn(){eqInv();return EQS.map(e=>M.inv.find(i=>i.u===M.eq[e.id])).filter(Boolean)}
let _eqvC=null,_eqvT=0;
function eqv(st){const now=Date.now();if(!_eqvC||now-_eqvT>500){_eqvT=now;_eqvC={};for(const it of eqWorn()){const d=eqDef(it.s);_eqvC[d.st]=(_eqvC[d.st]||0)+eqMain(it);if(it.sub)_eqvC[it.sub]=(_eqvC[it.sub]||0)+eqSubV(it)}
  const p=myPet();if(p){const m=1+.25*(petLv(p.id)-1);for(const k in p.b)_eqvC[k]=(_eqvC[k]||0)+p.b[k]*m}}return _eqvC[st]||0}
function eqDirty(){_eqvC=null}
function eqRollGrade(r,boss){const L=Math.max(0,r)/100+(boss?.5:0),w=[60,25,10,4,1.2,.35,.1,.025,.006].map((v,g)=>v*Math.pow(1+L,g*.55));let s=w.reduce((a,b)=>a+b,0)*GR();for(let g=0;g<9;g++){if((s-=w[g])<0)return g}return 0}
function eqMake(g){const d=EQS[Math.floor(GR()*EQS.length)];const it={u:Date.now().toString(36)+VR().toString(36).slice(2,6),s:d.id,g,lv:0};
 if(g>=2){const pool=SUB_POOL.filter(x=>x!==d.st);it.sub=pool[Math.floor(GR()*pool.length)]}return it}
// W-02 P1-6: 가방이 가득(80)일 때 자동 분해는 잠기지 않고·착용 중이 아니고·보호 등급(전설) 미만인 장비만. 후보가 없으면 분해하지 않고 보관(80 초과 허용)+안내
function eqAdd(it){const inv=eqInv();inv.push(it);if(inv.length>80){const worn=new Set(Object.values(M.eq||{})),pg=(typeof GROW_UI!=='undefined'&&GROW_UI.protectG)||4;
  const c=inv.filter(i=>!worn.has(i.u)&&!i.lock&&i.g<pg).sort((a,b)=>a.g-b.g||a.lv-b.lv)[0];
  if(c){M.pearl+=eqSalv(c);inv.splice(inv.indexOf(c),1)}else if(!eqAdd.warned){eqAdd.warned=1;try{(typeof toast==='function')&&toast('장비 가방이 가득 찼어요 · 보호 장비는 분해하지 않고 보관해요. 장비 정리를 해 주세요',2.4)}catch(e){}}}
 if(!M.eq[it.s]&&inv.includes(it)){M.eq[it.s]=it.u;eqDirty()}}
const eqSalv=it=>Math.round(6*Math.pow(1+it.g,2)*(1+it.lv*.5));
const eqCostOld=(g,l)=>Math.round(30*Math.pow(1+g,1.5)*Math.pow(1.28,l)),eqCostL=(g,l)=>Math.min(eqCostOld(g,l),Math.round(30*Math.pow(1+g,1.5)*(1+.3*l+.025*l*l)));
const eqCost=it=>eqCostL(it.g,it.lv);
// 판 안: 몬스터 처치 시 확률 드롭
function eqKillDrop(m,x,y){if(!G||G.mode==='tower')return;const p=m.boss?.4:.0028*(1+Math.min(3,G.r/150));if(GR()>=p)return;
 const it=eqMake(eqRollGrade(G.r,m.boss));eqAdd(it);G.st.eq=(G.st.eq||0)+1;if(it.g>(G.st.eqBest==null?-1:G.st.eqBest))G.st.eqBest=it.g;
 G.eqfly=G.eqfly||[];G.eqfly.push({x,y,it,t:0});if(it.g>=4)setTimeout(()=>G&&banner(GN[it.g]+' 장비! '+eqName(it),GC[it.g]),650);
 if(m.boss&&GR()<.06)petGain(petRoll(G.r/100),true)}
function drawEqFly(dt){const L=G.eqfly;if(!L||!L.length)return;const hx=PSX[0]+12,hy=PSY-30;
 for(const f of L){f.t+=dt;const k=Math.min(1,f.t/.9),up=k<.3?k/.3:1,e=k<.3?0:(k-.3)/.7,x=f.x+(hx-f.x)*e*e,y=f.y-30*up+(hy-f.y)*e*e-Math.sin(e*Math.PI)*40,col=GC[f.it.g];
  cx.save();cx.globalAlpha=k>.9?(1-k)*10:1;cx.beginPath();cx.arc(x,y,13,0,7);cx.fillStyle='rgba(255,255,255,.92)';cx.fill();cx.lineWidth=3;cx.strokeStyle=col;cx.stroke();
  if(f.it.g>=4){cx.beginPath();cx.arc(x,y,17+Math.sin(T*12)*2,0,7);cx.strokeStyle=col;cx.globalAlpha*=.5;cx.lineWidth=2;cx.stroke()}cx.restore();
  {const im=icoImg(eqDef(f.it.s).ic);if(im&&im.complete)cx.drawImage(im,x-10,y-10,20,20)}if(k>=1&&!f.done){f.done=1;txt(hx+20,hy-14,eqDef(f.it.s).n+' '+GN[f.it.g],col,12,.9)}}
 G.eqfly=L.filter(f=>f.t<1)}
/* ---------- 펫: 하나만 데리고 다녀요 ---------- */
const PETS=[
 {id:'p1',n:'솜뭉치 토끼',img:'rabbit',g:0,b:{kc:.1},d:'처치 코인 +10%'},
 {id:'p2',n:'꼬마 펭귄',img:'ipeng',g:1,b:{en:.15},d:'기력 충전 +15%'},
 {id:'p3',n:'똘똘 부엉이',img:'kowl',g:2,b:{crit:.05},d:'치명타 +5%'},
 {id:'p4',n:'아이스크림 요정',img:'icecream',g:3,b:{boss:.15},d:'보스 피해 +15%'},
 {id:'p5',n:'무지개 조랑말',img:'hpony',g:4,b:{spd:.08},d:'친구 공격속도 +8%'},
 {id:'p6',n:'솜사탕 구름양',img:'csheep',g:5,b:{atk:.12},d:'친구 공격력 +12%'},
 {id:'p7',n:'하늘 아기용',img:'bdrag',g:6,b:{hatk:.4,atk:.05},d:'캐릭터 공격력 +40% · 친구 공격력 +5%'},
 {id:'p8',n:'달빛 정령',img:'moon',g:7,b:{atk:.15,en:.2},d:'친구 공격력 +15% · 기력 충전 +20%'},
 {id:'p9',n:'태극의 딸기용',img:'sdragon',g:8,b:{atk:.2,spd:.1,kc:.2},d:'공격력 +20% · 공격속도 +10% · 코인 +20%'}];
const petLv=id=>((M.pets||{})[id]||0);
const myPet=()=>PETS.find(p=>p.id===M.pet&&petLv(p.id)>0);
function petRoll(L){const w=PETS.map(p=>[60,30,14,7,3,1.2,.4,.12,.03][p.g]*Math.pow(1+Math.max(0,L),p.g*.8));let s=w.reduce((a,b)=>a+b,0)*GR();for(let i=0;i<PETS.length;i++){if((s-=w[i])<0)return PETS[i]}return PETS[0]}
function petGain(p,inGame){M.pets=M.pets||{};const was=petLv(p.id);M.pets[p.id]=Math.min(5,was+1);if(!M.pet||(myPet()&&myPet().g<p.g&&!was))M.pet=p.id;eqDirty();saveMeta();
 const s=was?(was>=5?p.n+' (최대 레벨) · 진주 +100':p.n+' 레벨 업! Lv'+M.pets[p.id]):'새 펫! '+p.n;if(was>=5)M.pearl+=100;
 if(inGame&&G)banner(s,GC[p.g]);else if(typeof toast2==='function')toast2(s);return s}
function drawPet(c,x,y,sz,t){const p=myPet();if(!p)return;const im=IM['ms_'+p.img];if(!im||!im.width)return;const cw=im.width/3,ch=im.height/3,f=Math.floor(t*3)%2,b=Math.abs(Math.sin(t*4))*sz*.12;
 c.save();c.globalAlpha=.25;c.fillStyle='#5a473a';c.beginPath();c.ellipse(x,y,sz*.3,sz*.08,0,0,7);c.fill();c.restore();
 c.drawImage(im,f*cw,0,cw,ch,x-sz/2,y-sz-b,sz,sz);if(p.g>=5){c.globalAlpha=.5+.5*Math.sin(t*5);c.fillStyle=p.g===8?'#ffd23f':GC[p.g];c.beginPath();c.arc(x+sz*.35,y-sz*.9-b,sz*.06,0,7);c.fill();c.globalAlpha=1}}
