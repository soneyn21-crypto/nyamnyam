/* 냠냠 시스템 코어 (2026-12-15, 기획안 v1): 카드 N~UR · 뽑기/천장 · 도감 · 출전 편성 · 전투력 · 월드 40 × 노말/하드/헬
   · 미션 · 시즌 패스 · 이벤트(4총사 주간 픽업) · 랭킹(끝없는 심연) · 우편함 · 공지 · 기능 해금 · 튜토리얼 단계.
   화면(DOM)은 sys-ui.js, 전투 연결은 sys-battle.js. 이 파일은 순수 로직이라 node 에서도 돈다(play/qa/test_sys_core.cjs).
   저장: localStorage 'nyamnyam.play.sys.v1' 한 키(기존 키는 읽기만, 지우지 않음). 실제 결제 없음(가짜 처리). */
(function(root){
 'use strict';
 const D=root.NYAM_SYS_DATA;
 if(!D||root.nyamSys)return;
 const KEY='nyamnyam.play.sys.v1';
 const R=D.rarities,LV=D.levels,WN=D.worlds,TOTAL=WN*LV;
 const byId=Object.create(null);for(const u of D.units)byId[u.id]=u;
 const store=root.__nyamSysStore||{get:k=>{try{return root.localStorage?.getItem(k)}catch{return null}},set:(k,v)=>{try{root.localStorage?.setItem(k,v);return true}catch{return false}}};
 const clock=root.nyamClock,now=()=>clock?clock.now():Date.now();
 const pad=n=>String(n).padStart(2,'0');
 const dayKey=(t=now())=>{if(clock)return clock.day(t);const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 const weekNo=(t=now())=>Math.floor(((t+324e5)/864e5+3)/7);   // 월요일 시작 주 번호
 let rnd=Math.random;

 // ── 저장 ─────────────────────────────────────────────
 function fresh(){
  let legacy=false;
  try{legacy=store.get('nyamnyam.play.tutorial.v1')==='done'||!!store.get('nyam.recipe.solo.progress.v1')}catch{}
  return {v:1,created:now(),legacy,
   tut:{step:legacy?'done':'battle',packOpened:legacy?false:false,hints:{},stuckShown:{}},
   cards:{},shards:0,frags:{},tkTotal:legacy?30:10,eventTickets:0,
   gacha:{pulls:0,since7:0,since6:0,log:[]},
   decks:[null,null,null],form:{slots:Array(10).fill(null),hero:null},
   camp:{prog:[0,0,0],stars:{},sel:null,lose:{},chest:{},first:{}},
   mis:{day:'',week:0,d:{},w:{},cd:[],cw:[]},
   pass:{season:1,xp:0,premium:false,free:[],paid:[]},
   ev:{week:0,got:{}},offer:{first:0,sub:0,got:0,day:'',seen:{}},invite:{me:'',by:'',friends:[],bonus:[]},grow:{v:2,m:{},r:{},k:{oven:0,knife:0,pantry:0},seed:-1},abyss:{best:0,runs:[]},
   mail:[],noticeRead:[],metrics:{},pending:null};
 }
 let S,baseline=null,invalid=false,issue='',stable;
 const identity=store.get('fdp-user')||'';
 function warn(message){
  issue=message;
  if(root.document)root.document.dispatchEvent(new CustomEvent('nyamSaveIssue',{detail:message}));
  return false;
 }
 // Gold stays in the adventure snapshot until the wallet acknowledges the same delivery.
 function flushGold(){
  const q=S.goldDelivery,w=root.stdWallet;
  if(!q||!w?.receiveAdventure)return;
  if(w.receiveAdventure(q.id,q.gold))delete S.goldDelivery;
  else warn('골드 지급 대기 · 저장 공간을 확인하고 다시 열어 주세요');
 }
 function exclusive(job){
  const locks=root.navigator?.locks;
  if(!locks)return job();
  return locks.request('nyam.adventure.'+(root.SAVE_NS||'web'),job);
 }
 function load(){
  let s=null;invalid=false;
  try{baseline=store.get(KEY)??null;s=JSON.parse(baseline??'null');if(baseline!==null&&(!s||s.v!==1))invalid=true}catch{invalid=true}
  issue='';
  // Early clients wrote only a legacy marker before the first adventure.
  if(s?.legacy===true&&Object.keys(s).length===1){invalid=false;s=null}
  const f=fresh();
  if(s&&s.v===1&&(!Array.isArray(s.form?.slots)||s.form.slots.length!==10||!Array.isArray(s.camp?.prog)||!s.cards||!s.gacha)){invalid=true;s=null}
  if(!s||s.v!==1){s=f;seedStart(s);}
  // 예전에는 모험 뽑기권이 따로 있었다. 가진 만큼을 그대로 합친다.
  if(s.tkTotal===undefined)s.tkTotal=Number.isSafeInteger(s.tickets)&&s.tickets>=0?s.tickets:0;
  const fill=s.grow===undefined;
  for(const k of Object.keys(f))if(s[k]===undefined)s[k]=f[k];
  if(fill)growSeed(s);else if(s.grow.v!==2)growMove(s);
  for(const k of ['oven','knife','pantry'])if(!Number.isInteger(s.grow.k?.[k])||s.grow.k[k]<0){s.grow.k={oven:0,knife:0,pantry:0,...s.grow.k};s.grow.k[k]=0}
  if(!s.grow.m||typeof s.grow.m!=='object')s.grow.m={};if(!s.grow.r||typeof s.grow.r!=='object')s.grow.r={};
  movePass(s);wallet(s);stable=JSON.stringify(s);return s;
 }
 // ── 뽑기권 지갑 ─────────────────────────────────────────
 // 뽑기권은 게임 전체에 하나다(카드 수집 기록의 tokens). 모험 쪽에서 얻고 쓴 합계(tkTotal)를 영수증처럼 남기고,
 // 수집 기록이 어디까지 반영했는지(passClaims.adventure)를 함께 저장해 도중에 꺼져도 장수가 맞는다.
 const lab=()=>typeof collectionLab==='undefined'?null:collectionLab;
 const balance=s=>{const c=lab()?.state;return Math.max(0,(c?.tokens||0)+s.tkTotal-(c?.passClaims?.adventure?.n||0))};
 function wallet(s){delete s.tickets;Object.defineProperty(s,'tickets',{configurable:true,enumerable:false,get:()=>balance(s),set(v){s.tkTotal+=Math.max(0,Math.floor(v))-balance(s)}});return s}
 function settleTickets(){
  const c=lab();if(!c?.syncAdventure||!S||invalid||(c.state.passClaims?.adventure?.n||0)===S.tkTotal)return;
  if((store.get(KEY)??null)!==baseline)return;   // 다른 창이 더 새 기록을 갖고 있으면 건드리지 않는다
  c.syncAdventure(S.tkTotal);
 }
 // 모험 수첩에 따로 있던 시즌 패스는 로비 패스와 합쳤다. 못 받은 보상은 우편으로 보낸다.
 function movePass(s){
  if(!s.pass||s.pass.moved)return;
  const lv=Math.floor((s.pass.xp||0)/100),r={tickets:0,gold:0,eventTickets:0};
  for(let n=1;n<=Math.min(30,lv);n++){
   if(!s.pass.free.includes(n)){if(n%5===0){r.tickets+=3;r.gold+=200}else r.gold+=100+n*10}
   if(s.pass.premium&&!s.pass.paid.includes(n)){r.tickets+=n%5===0?8:2;if(n%5===0)r.eventTickets+=2}
  }
  s.pass.moved=true;
  if(r.tickets||r.gold)s.mail.push({id:'passMove',t:'모험 패스 남은 보상',reward:r,at:now()});
 }
 function save(){
  issue='';
  const fail=msg=>{S=wallet(JSON.parse(stable));return warn(msg)};
  if(invalid)return fail('저장 기록을 읽을 수 없어 원본을 보존했어요. 고객 지원에 문의해 주세요.');
  try{
   if((store.get('fdp-user')||'')!==identity||(store.get(KEY)??null)!==baseline)
    return fail('다른 창에서 기록이 변경됐어요. 새로고침 후 다시 시도해 주세요.');
   const data=JSON.stringify(S);
   if(store.set(KEY,data)===false||store.get(KEY)!==data)throw Error('storage');
   baseline=stable=data;
  }catch{return fail('저장하지 못했어요. 저장 공간을 확인하고 다시 시도해 주세요.')}
  flushGold();stable=JSON.stringify(S);settleTickets();
  return true;
 }
 // 시작 덱: 하급 3장(N). 기존 플레이어는 입문 팩을 우편으로.
 function seedStart(s){
  for(const star of [1,2,3]){const u=pool(star)[0];if(u)s.cards[u.id]={N:1}}
  s.mail.push({id:'welcome',t:'냠냠 왕국에 온 걸 환영해요',reward:{tickets:10},at:now()});
  if(s.legacy){s.tut.step='done';s.mail.push({id:'introPack',t:'입문 팩 선물',reward:{introPack:1},at:now()})}
 }

 // ── 유닛·카드 ───────────────────────────────────────────
 // v5.3: archived IDs remain readable for old saves and bonuses.
 const artOk=id=>root.series53?root.series53.byUnit.has(id):
   !!byId[id]?.art&&(!root.nyamUnits||root.nyamUnits.available(byId[id].art));
 const pools={};
 function pool(star){return pools[star]||(pools[star]=D.units.filter(u=>u.star===star&&u.kind!=='four'&&artOk(u.id)))}
 const livePool=star=>pool(star).filter(u=>artOk(u.id));
 function owned(id){
  if(S.cards[id])return S.cards[id]
  const key=root.series53?.byUnit.get(id)
  if(key&&typeof collectionLab!=='undefined'&&collectionLab.state.cards[key]>0)return {N:1}
  return null
 }
 function copies(o){if(!o)return 0;let n=0;for(const r of R)n+=(o[r]||0)*(r==='UR'?5:1);return n}
 function unitBonus(id){
  const o=owned(id);if(!o)return {passive:0,dupe:0,full:false,total:0};
  let passive=0;for(const r of R)if(o[r])passive+=D.passive[r];
  const full=R.every(r=>o[r]);
  const dupe=D.dupeMax*(1-Math.pow(D.dupeBase,Math.max(0,copies(o)-1)));
  const mastery=masteryLv(id)*GROW.masteryPer;
  return {passive,dupe,full,mastery,total:passive+dupe+(full?D.setUnit:0)+mastery};
 }
 function codex(){
  let distinct=0,fulls=0;
  for(const [id,o] of Object.entries(S.cards)){for(const r of R)if(o[r])distinct++;if(R.every(r=>o[r]))fulls++}
  const book=Math.min(D.codexMax,distinct*D.codexPer);
  const account=Math.min(D.codexMax,fulls*D.setAccount);
  return {distinct,fulls,book,account,total:book+account,max:D.units.filter(u=>artOk(u.id)||u.kind==='four').length*R.length};
 }
 const DUPE_CAP=20;   // 중복 강화 상한(10%의 96%) 넘는 장은 조각으로
 function addCard(id,rar,out){
  const o=S.cards[id]||(S.cards[id]={});
  const was=o[rar]||0;
  if(copies(o)>=DUPE_CAP&&was){S.shards+=rar==='UR'?25:rar==='SSR'?10:rar==='SR'?5:rar==='R'?2:1;if(out)out.shard=true;return}
  o[rar]=was+1;if(out){out.fresh=!was;}
 }

 // ── 성장: 손맛 · 족보 숙련 · 주방 (2026-12-26, 2판) ─────────────
 // 숫자는 nyam-ops/tools/nyam-balance/growth_fit.py 가 만든다(fit.json). 헬 끝까지 한 바퀴를 무과금으로 도는 사람을 돌려서
 //  - 주방은 깬 단계 수만큼만 열린다: 화덕·칼 100단계(12단계마다 한 칸), 바구니 20단계(60단계마다). 골드를 쌓아 둬도 한 번에 끝까지 못 올린다.
 //  - 단계 값 = 그 칸이 열려 있는 동안 버는 골드의 절반을 세 도구에 나눈 것. 나머지 절반은 뽑기권·소모품·테두리 몫이다.
 //  - 적 체력 곡선(data/sys-balance.js)은 이렇게 키운 사람의 성장만큼 올려 둔 것이다. 여기 숫자를 바꾸면 그 도구를 다시 돌린다.
 const GROW={v:2,mastery:[3,8,15,25,40,60,85,115,150,200,250,310,380,460,550,650,760,880,1000,1130],masteryPer:.01,rankPer:.001,
  rankNeed:{"5":[1,2,3,4,5,6,7,8,9,10],"1,1,1,1,1":[126,326,734,1305,2040,4518,6150,8032,10166,12551],"2,2,1":[11,29,66,116,181,402,547,715,905,1117],"2,1,1,1":[102,265,595,1058,1654,3664,4987,6514,8244,10178],"fourStep":[31,79,179,318,497,1101,1499,1958,2478,3059],"pairStraight":[11,28,63,112,176,390,530,692,876,1082],"straight":[8,21,49,87,136,301,410,536,678,837],"4,1":[1,2,3,4,5,12,17,22,28,34],"pairFlush":[1,4,8,16,24,54,73,95,121,149],"3,2":[1,2,3,5,7,15,21,28,35,43],"3,1,1":[9,23,51,91,142,316,430,561,710,877],"flush":[1,2,3,6,8,19,26,35,44,54],"fullFlush":[1,2,3,4,5,6,7,8,11,13],"straightFlush":[1,2,3,4,5,6,7,8,9,10],"royal":[1,2,3,4,5,6,7,8,9,10]},
  rankGrade:{'1,1,1,1,1':2,'2,1,1,1':2,fourStep:2,'2,2,1':3,'3,1,1':3,straight:3,pairStraight:3,flush:3,pairFlush:3,'3,2':4,fullFlush:4,'4,1':5,straightFlush:5,royal:5,'5':6},
  rankFreq:{'1,1,1,1,1':.418,'2,1,1,1':.339,fourStep:.102,'2,2,1':.037,'3,1,1':.029,straight:.028,pairStraight:.036,flush:.002,pairFlush:.005,'3,2':.0014,fullFlush:.0004,'4,1':.0011,straightFlush:.0002,royal:0,'5':0},
  kitchen:{oven:{name:'화덕',text:'모든 요리몬 공격',max:100,step:12,per:.35,unit:'%'},knife:{name:'칼',text:'보스에게 주는 피해',max:100,step:12,per:.5,unit:'%'},pantry:{name:'바구니',text:'전투 시작 코인',max:20,step:60,per:1,unit:''}},
  cost:{"oven":[1700,1700,1800,1800,1800,1800,1800,1900,1900,1900,1900,2000,2000,2000,2000,2100,2100,2100,2100,2100,2100,2100,2100,2200,2200,2200,2200,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2400,2400,2400,2500,2600,2600,2600,2700,2800,2800,2800,2800,2900,2900,3000,3000,3100,3200,3400,3700,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4200,5000,6400,8300,11000,16000,22000,32000,35000,40000,45000],"knife":[1200,1200,1200,1300,1300,1300,1300,1300,1300,1300,1300,1400,1400,1400,1400,1400,1400,1400,1400,1500,1500,1500,1500,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1600,1700,1700,1700,1700,1800,1800,1800,1900,1900,1900,2000,2000,2100,2100,2100,2100,2200,2200,2400,2600,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,2800,3000,3500,4500,5800,8000,11000,15000,22000,25000,28000,32000],"pantry":[2800,2900,3000,3100,3100,3200,3400,3500,3700,4000,4200,4300,4400,4600,4700,5700,13000,15000,17000,20000]},
  seedKitchen:[[[5,5,0],[8,9,1],[12,13,2],[17,17,2],[21,21,3],[25,25,4],[29,30,5],[33,34,6]],[[38,38,6],[42,42,7],[46,46,8],[50,50,9],[54,55,9],[58,59,10],[62,63,11],[67,67,13]],[[69,71,13],[71,75,13],[74,80,13],[77,84,13],[82,88,13],[88,91,13],[94,95,16],[100,100,20]]],
  // 1판(같은 날 낮)의 값. 그때 쓴 골드를 돌려줄 때만 쓴다.
  old:{f:{oven:1,knife:.8,pantry:.5},seed:[[[2,3,3],[3,3,5],[4,4,5],[4,5,6],[5,5,7],[5,6,8],[6,7,8],[6,7,9]],[[7,7,9],[7,7,10],[7,8,10],[8,8,10],[8,10,10],[9,10,10],[9,11,10],[10,11,10]],[[10,11,10],[10,12,10],[11,12,10],[11,13,10],[12,13,10],[12,13,10],[12,14,10],[13,14,10]]]}};
 const growCost=(kind,n)=>GROW.cost[kind][n-1];
 const lvOf=(v,need)=>{let n=0;for(const t of need)if(v>=t)n++;return n};
 const masteryLv=id=>lvOf(S?.grow.m[id]||0,GROW.mastery);
 const rankNeed=key=>GROW.rankNeed[key]||GROW.rankNeed['5'];
 const rankLv=key=>lvOf(S.grow.r[key]||0,rankNeed(key));
 function rankTotal(){let n=0;for(const k in GROW.rankGrade)n+=rankLv(k);return n}
 const growMul=()=>(1+S.grow.k.oven*GROW.kitchen.oven.per/100)*(1+rankTotal()*GROW.rankPer);
 // 예전부터 하던 계정은 로비의 큰 전투 단추가 옛 여정을 연다. 그 여정에서 깬 단계도 성장에 쳐 준다(여정 3단계 = 모험 1단계).
 const journeyN=()=>{try{return typeof worldJourney==='undefined'?0:worldJourney.clearedCount()|0}catch{return 0}};
 const clearedAll=(s=S)=>{const n=s.camp.prog[0]+s.camp.prog[1]+s.camp.prog[2];return s===S&&s.legacy?Math.max(n,Math.floor(journeyN()/3)):n};
 // 옛 여정 한 판이 끝났을 때: 그 판에서 만든 족보와 이긴 출전 요리몬의 손맛을 적는다.
 function growJourney(won){if(!S.legacy)return [];const ups=growSettle(won);save();return ups}
 // 지금 열려 있는 칸 수
 const growCap=(kind,s=S)=>Math.min(GROW.kitchen[kind].max,Math.ceil(clearedAll(s)/GROW.kitchen[kind].step));
 const seedRow=(table,n)=>{if(n<=0)return [0,0,0];const d=Math.min(2,Math.floor((n-1)/400)),p=n-400*d,i=Math.floor(p/50)-1;return i>=0?table[d][Math.min(7,i)]:d?table[d-1][7]:p>=20?table[0][0].map(v=>Math.floor(v/2)):[0,0,0]};
 // 예전부터 하던 사람: 지금까지 깬 단계만큼, 보통으로 키웠을 때의 성장을 채워 준다(난이도가 함께 올랐기 때문).
 function growSeed(s){
  const n=clearedAll(s);s.grow.seed=n;s.grow.v=GROW.v;if(!n)return;
  for(const id of s.form.slots)if(id)s.grow.m[id]=Math.min(GROW.mastery[GROW.mastery.length-1],n);
  for(const k in GROW.rankFreq)if(GROW.rankFreq[k])s.grow.r[k]=Math.round(n*11*GROW.rankFreq[k]);
  const row=seedRow(GROW.seedKitchen,n);
  s.grow.k={oven:row[0],knife:row[1],pantry:row[2]};
  if(n>=10)s.mail.push({id:'growOpen',t:'성장이 열렸어요 · 지금까지 한 만큼 채웠어요',reward:{gold:500},at:now()});
 }
 // 1판에서 올려 둔 주방: 그때 직접 쓴 골드는 우편으로 돌려주고, 새 단계표의 제자리(깬 단계 기준)로 옮긴다. 손맛과 족보 횟수는 그대로다.
 function growMove(s){
  const was=s.grow.k||{},base=seedRow(GROW.old.seed,s.grow.seed>0?s.grow.seed:0);let back=0;
  ['oven','knife','pantry'].forEach((kind,i)=>{for(let l=base[i]+1;l<=(was[kind]|0);l++)back+=Math.round((200+150*l*l)*GROW.old.f[kind]/10)*10});
  const row=seedRow(GROW.seedKitchen,clearedAll(s));
  s.grow.k={oven:row[0],knife:row[1],pantry:row[2]};s.grow.v=GROW.v;
  s.mail.push({id:'grow2',t:'성장이 훨씬 깊어졌어요'+(back?' · 쓴 골드를 돌려드려요':''),reward:{gold:back+300},at:now()});
 }
 let cooked={};
 function growCook(key){if(GROW.rankGrade[key])cooked[key]=(cooked[key]||0)+1}
 // 전투가 끝날 때 한 번에 적는다. 오른 것들을 돌려준다(결과 창에서 알림).
 function growSettle(won){
  const ups=[],top=GROW.mastery[GROW.mastery.length-1];
  for(const k in cooked){const was=rankLv(k);S.grow.r[k]=(S.grow.r[k]||0)+cooked[k];if(rankLv(k)>was)ups.push({kind:'rank',key:k,lv:rankLv(k)})}
  cooked={};
  if(won)for(const id of new Set(S.form.slots)){if(!id||!owned(id))continue;const was=masteryLv(id);S.grow.m[id]=Math.min(top,(S.grow.m[id]||0)+1);if(masteryLv(id)>was)ups.push({kind:'mastery',id,lv:masteryLv(id)})}
  return ups;
 }
 function kitchenUp(kind){
  const k=GROW.kitchen[kind];if(!k)return {why:'없는 도구예요'};
  const lv=S.grow.k[kind];if(lv>=k.max)return {why:'끝까지 올렸어요'};
  if(lv>=growCap(kind))return {why:'스테이지를 더 깨면 열려요'};
  const c=growCost(kind,lv+1),w=root.stdWallet;if(!w||w.gold<c)return {why:'골드가 모자라요'};
  S.grow.k[kind]=lv+1;if(!save()){S.grow.k[kind]=lv;return {why:issue||'저장하지 못했어요'}}
  w.gold-=c;return {ok:true,lv:lv+1};
 }
 function growInfo(){
  const names=typeof RANK!=='undefined'?RANK:{},n=clearedAll(),gold=root.stdWallet?.gold||0;
  const kitchen=Object.entries(GROW.kitchen).map(([id,k])=>{const lv=S.grow.k[id],cap=growCap(id),open=lv<cap;return {id,name:k.name,text:k.text,lv,max:k.max,cap,now:Math.round(lv*k.per*100)/100,next:lv<k.max?Math.round((lv+1)*k.per*100)/100:null,unit:k.unit,cost:open?growCost(id,lv+1):0,wait:lv<k.max&&!open?lv*k.step+1-n:0}});
  const ranks=Object.keys(GROW.rankGrade).map(key=>{const need=rankNeed(key),lv=rankLv(key),c=S.grow.r[key]||0;return {key,name:(names[key]?.[0]||key).split(' · ')[0],grade:GROW.rankGrade[key],lv,max:need.length,n:c,next:need[lv]??null,prev:lv?need[lv-1]:0}});
  const units=[...new Set(S.form.slots.filter(Boolean))].map(id=>{const lv=masteryLv(id),c=S.grow.m[id]||0;return {id,name:byId[id]?.name||id,lv,max:GROW.mastery.length,n:c,next:GROW.mastery[lv]??null,prev:lv?GROW.mastery[lv-1]:0}});
  return {kitchen,ranks,units,cleared:n,rankTotal:rankTotal(),rankBonus:rankTotal()*GROW.rankPer*100,masteryPer:GROW.masteryPer*100,gold,canBuy:kitchen.some(k=>k.cost&&k.cost<=gold)};
 }

 // ── 영웅 ───────────────────────────────────────────────
 const HERO_ELEM={midas:'light',chronos:'bolt',pandora:'dark',anansi:'nature',demeter:'nature',hermes:'water',anubis:'dark',loki:'sweet',fire:'fire',storm:'bolt',ice:'ice',team:'earth'};
 function heroes(){
  let jobs={};try{jobs=(typeof CHEF_JOBS!=='undefined'?CHEF_JOBS:root.CHEF_JOBS)||{}}catch{}const ids=root.chefDeck?.ids||Object.keys(jobs);
  const list=(ids.length?ids:Object.keys(HERO_ELEM)).map(id=>({id,name:jobs[id]?.name||id,skill:jobs[id]?.skill||'',element:HERO_ELEM[id]||'earth'}));
  return list;
 }
 function heroFactor(slots=S.form.slots,hero=S.form.hero){
  if(!hero)return 1;
  const h=heroes().find(x=>x.id===hero);if(!h)return 1;
  let m=0;for(const id of slots)if(id&&byId[id]?.element===h.element)m++;
  return 1+0.05+Math.min(.05,m*.01);
 }

 // ── 편성 · 전투력 ───────────────────────────────────────
 const SLOT_OF=[];for(const s of D.slots)for(let i=0;i<s.size;i++)SLOT_OF.push(s);
 function slotFits(i,id){const s=SLOT_OF[i],u=byId[id];return !!(s&&u&&u.star>=s.lo&&u.star<=s.hi)}
 function formCost(slots=S.form.slots){let c=0;for(const id of slots)if(id)c+=byId[id]?.cost||0;return c}
 function unitPower(id){const u=byId[id];if(!u)return 0;return u.base*D.starCoef[u.star]*(1+unitBonus(id).total)}
 // UI points only. Keep combat ratios, thresholds and saved data in base units.
 const formatPower=value=>Math.round(value*100).toLocaleString('ko-KR');
 // Always derive combos from the selected adventure hero, not the last lobby selection.
 function synergy(slots=S.form.slots,hero=S.form.hero){
  const h=heroes().find(x=>x.id===hero);
  const team=[...new Set(slots.filter(id=>id&&owned(id)))].map(id=>byId[id]);
  const matches=team.filter(u=>u.element===h?.element).length;
  const types=new Set(team.map(u=>u.element)).size;
  // 장비 조건은 없앴다(2026-12-26). 영웅을 세우고 속성을 맞추면 된다.
  const focus=matches>=2&&!!h;
  const blend=types>=3&&!!h;
  const secret=focus&&blend;
  const bonus=(focus?4:0)+(blend?3:0)+(secret?3:0);
  const hint=!h?'영웅 선택':matches<2?'동일 속성 '+matches+'/2':types<3?'서로 다른 속성 '+types+'/3':'비밀 능력 발동';
  return {bonus,secret,hint,label:[focus?'화력 집중':'',blend?'오색 조리':'',secret?'비밀 만찬':''].filter(Boolean).join(' · ')};
 }
 function power(slots=S.form.slots,hero=S.form.hero){
  let sum=0;for(const id of slots)if(id&&owned(id))sum+=unitPower(id);
  return Math.round(sum*(1+codex().total)*heroFactor(slots,hero)*(1+synergy(slots,hero).bonus/100)*growMul());
 }
 function setSlot(i,id){
  if(!Number.isInteger(i)||i<0||i>=10||id&&!byId[id])return {ok:false,why:'자리 안 맞음'};
  if(id&&(!owned(id)||!slotFits(i,id)))return {ok:false,why:'자리 안 맞음'};
  const next=S.form.slots.slice();
  if(id){const j=next.indexOf(id);if(j>=0)next[j]=null}
  next[i]=id||null;
  if(formCost(next)>D.costCap)return {ok:false,why:'코스트 초과'};
  S.form.slots=next;if(!next.includes(S.form.focus))delete S.form.focus;track('form',1);return save()?{ok:true}:{ok:false,why:issue};
 }
 function useDeck(i,write=false){
  if(!Number.isInteger(i)||i<0||i>=3)return false;
  const src=write?S.form:S.decks[i];
  if(!src||!Array.isArray(src.slots)||src.slots.length!==10||!src.slots.some(Boolean)||
     src.slots.some((id,j)=>id&&(!owned(id)||!slotFits(j,id)||src.slots.indexOf(id)!==j))||
     formCost(src.slots)>D.costCap||(src.hero&&src.hero!=='none'&&!heroes().some(h=>h.id===src.hero)))return false;
  const copy={hero:src.hero,slots:src.slots.slice()},before=write?S.decks[i]:S.form;
  if(src.focus&&copy.slots.includes(src.focus))copy.focus=src.focus;
  if(write)S.decks[i]=copy;else S.form=copy;
  if(save()){
   if(!write&&root.chefDeck)root.chefDeck.select(copy.hero||'none',true);
   return true;
  }
  if(write)S.decks[i]=before;else S.form=before;
  return false;
 }
 function setHero(id){
  if(id!=='none'&&!heroes().some(h=>h.id===id))return false;
  const before=S.form.hero;S.form.hero=id;
  if(!save()){S.form.hero=before;return false}
  return root.chefDeck?.select(id,true)??true;
 }
 // 스테이지 기믹 → 대응 스킬(덱 추천)
 const GIMMICKS=['적 가속','보스 방어 상승','분열','공격력 하락','사거리 축소','일정 시간 무적','소환 칸 봉쇄','재료 부패','공속 하락','족보 봉인','아군 성급 강등'];
 const COUNTER={'적 가속':['field'],'보스 방어 상승':['pierce','single'],'분열':['chain','bigAoe','allAoe','midAoe'],'공격력 하락':['single','pierce'],'사거리 축소':['global'],'일정 시간 무적':['chain','field'],'소환 칸 봉쇄':['bigAoe','midAoe'],'재료 부패':['smallAoe','fan'],'공속 하락':['field','chain'],'족보 봉인':['allAoe','bigAoe'],'아군 성급 강등':['single','pierce']};
 function gimmicks(w,d=0){const a=GIMMICKS[(w*7+3)%GIMMICKS.length],b=GIMMICKS[(w*5+1)%GIMMICKS.length];return d>=2&&a!==b?[a,b]:[a]}
 // Pure preview. Weights rank candidates only, they never change battle stats.
 function suggest(w,d,style='counter'){
  const groups={crowd:['chain','field','bigAoe','allAoe','midAoe'],pierce:['pierce','single','fan']}
  const [kind,tint]=style.split(':'),V=root.variety60,daily=V?.today()||[],seen=V?.recent()||new Set(),now=new Set(S.form.slots)
  // color: 한 속성으로 모으기, fresh: 지금 덱과 최근 판에 없던 요리몬부터
  const preferred=id=>kind==='color'?byId[id].element===tint:kind==='fresh'?!now.has(id)&&!seen.has(id):groups[kind]?.includes(byId[id].skill)
  const hero=S.form.hero||root.chefDeck?.current||null
  const affinity=heroes().find(h=>h.id===hero)?.element
  const preference=id=>(preferred(id)?kind==='color'?3:kind==='fresh'?2.4:1.32:1)*(daily.includes(id)?1.2:1)*(affinity&&byId[id].element===affinity?1.01:1)

  const want=new Set(gimmicks(w,d).flatMap(g=>COUNTER[g]||[]));
  const mine=D.units.filter(u=>artOkOrFour(u.id)&&owned(u.id)).map(u=>u.id);
  const score=id=>unitPower(id)*preference(id)*(want.has(byId[id].skill)?1.25:1)*(byId[id].range==='global'&&want.has('global')?1.2:1);
  const slots=Array(10).fill(null);const used=new Set();
  // 높은 칸부터 채우되 코스트 상한 안에서
  const order=[9,6,7,8,3,4,5,0,1,2];
  for(const i of order){
   const cand=mine.filter(id=>!used.has(id)&&slotFits(i,id)).sort((a,b)=>score(b)-score(a));
   for(const id of cand){const t=slots.slice();t[i]=id;if(formCost(t)<=D.costCap){slots[i]=id;used.add(id);break}}
  }
  // Search one tier at a time. Keep the strongest team per (cost, mechanics, tier count).
  // Compare the final candidates with the greedy deck including hero and equipment bonuses.
  const goals=gimmicks(w,d),boss={boss:true,gimmicks:goals};
  const masks=new Map(mine.map(id=>[id,goals.reduce((m,g,i)=>m|(COUNTER[g].some(k=>byId[id].skill===k||byId[id].range===k)?1<<i:0),0)]));
  let frontier=[{cost:0,bits:0,ids:[],p:0}],start=0;
  for(const tier of D.slots){
   const groups=Array.from({length:tier.size+1},()=>new Map());
   const put=(map,c)=>{const key=c.cost*4+c.bits;if(!map.has(key)||map.get(key).p<c.p)map.set(key,c)};
   for(const c of frontier)put(groups[0],c);
   for(const id of mine){
    if(!slotFits(start,id))continue;
    const price=byId[id].cost,base=unitPower(id)*preference(id);
    for(let n=tier.size;n>0;n--)for(const c of groups[n-1].values()){
     if(c.cost+price>D.costCap)continue;
     put(groups[n],{cost:c.cost+price,bits:c.bits|masks.get(id),ids:c.ids.concat(id),p:c.p+base});
    }
   }
   const merged=new Map();
   for(const group of groups)for(const c of group.values())put(merged,c);
   frontier=[...merged.values()];start+=tier.size;
  }
  const value=a=>{
   const p=power(a,hero),mods=battleMods({hp:1,speed:1},p)
   // Rank equal capped multipliers by their actual power, instead of dropping cards.
   const counter=counterPlan(boss,a).bonus+(synergy(a,hero).secret?8:0)
   const weight=(style==='counter'?1:1+(kind==='color'||kind==='fresh'?.3:.07)*a.filter(id=>id&&preferred(id)).length)*(1+(V?.color(a).pct||0)*.5)
   return mods.dmg*(1+counter/100)*weight+p*1e-9
  };
  let best=value(slots);
  for(const c of frontier){
   const arr=Array(10).fill(null);
   for(const id of c.ids){const pos=arr.findIndex((x,j)=>!x&&slotFits(j,id));arr[pos]=id}
   const v=value(arr);
   if(v>best){slots.splice(0,10,...arr);best=v}
  }
  let chef=hero
  if(!chef){let bp=-1;for(const h of heroes()){const p=power(slots,h.id);if(p>bp){bp=p;chef=h.id}}}
  const plan=counterPlan(boss,slots),syn=synergy(slots,chef)
  return {slots,hero:chef,want:[...want],gimmicks:goals,style,bonus:plan.bonus+(syn.secret?8:0),power:power(slots,chef),specialists:slots.filter(id=>id&&preferred(id)).length}
 }
 function deckPlans(w=selected().w,d=selected().d){
  const plans=[],seen=new Set()
  const have={};for(const u of D.units)if(u.kind==='recipe'&&artOk(u.id)&&owned(u.id))have[u.element]=(have[u.element]||0)+1
  const tints=Object.entries(have).filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,2).map(e=>'color:'+e[0])
  for(const style of ['counter',...tints,'fresh','crowd','pierce']){
   if(plans.length===4)break
   const plan=suggest(w,d,style),key=plan.slots.filter(Boolean).sort().join(',')
   if(!key||seen.has(key))continue
   if((style==='crowd'||style==='pierce')&&plan.specialists<=plans[0].slots.filter(id=>id&&(style==='crowd'?['chain','field','bigAoe','allAoe','midAoe']:['pierce','single','fan']).includes(byId[id].skill)).length)continue
   if(style==='fresh'&&plan.specialists<2)continue
   if(tints.includes(style)&&!root.variety60?.color(plan.slots).pct)continue
   seen.add(key);plans.push(plan)
  }
  return plans
 }
 function recommend(w=selected().w,d=selected().d,style='counter',expected){
  const result=suggest(w,d,style),{slots,hero}=result
  if(!slots.some(Boolean)||expected&&(expected.hero!==hero||expected.slots.join(',')!==slots.join(',')))return {failed:true,gimmicks:[]}
  S.form.slots=slots;S.form.hero=hero
  if(!slots.includes(S.form.focus))delete S.form.focus
  return save()?result:{slots:S.form.slots,failed:true,gimmicks:[]}
 }
 const artOkOrFour=id=>byId[id]?.kind==='four'||artOk(id);

 // ── 사거리 커버율(네모 순환 길, balance_sim.py 와 같은 식) ─────
 const N=9,PATH=[];for(let i=0;i<80;i++){const t=i/10;PATH.push([t,0],[8,t],[8-t,8],[0,8-t])}
 function inRange(shape,ux,uy,px,py,grow=1){
  const dx=px-ux,dy=py-uy,g=D.rangeGeom[shape]||{};
  if(shape==='circle')return dx*dx+dy*dy<=(g.r*grow)**2;
  if(shape==='line'){const horiz=Math.min(ux,N-1-ux)<Math.min(uy,N-1-uy);return horiz?Math.abs(dy)<=g.w:Math.abs(dx)<=g.w}
  if(shape==='fan'){const d=Math.hypot(dx,dy);if(d===0)return true;if(d>g.r*grow)return false;let cx=ux-(N-1)/2,cy=uy-(N-1)/2;if(!cx&&!cy)cy=-1;const c=(dx*cx+dy*cy)/(d*Math.hypot(cx,cy));return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI<=g.deg/2}
  if(shape==='cross')return Math.abs(dx)<=g.w&&Math.abs(dy)<=g.arm*grow||Math.abs(dy)<=g.w&&Math.abs(dx)<=g.arm*grow;
  return true;
 }
 function coverage(shape,ux,uy,grow=1){let n=0;for(const [x,y] of PATH)if(inRange(shape,ux,uy,x,y,grow))n++;return n/PATH.length}
 function coverCells(shape,ux,uy,grow=1){return PATH.filter(([x,y])=>inRange(shape,ux,uy,x,y,grow))}

 // ── 뽑기 ───────────────────────────────────────────────
 const bundles=root.nyamBundles||Object.freeze({1:0,30:3,100:15});
 const G=D.gacha;G.cost=Object.fromEntries(Object.keys(bundles).map(n=>[n,+n]));
 const gachaLevel=()=>Math.min(G.levelMax,Math.floor(S.gacha.pulls/G.levelEvery));
 function rate7(since=S.gacha.since7,level=gachaLevel()){if(since+1>=G.pity7)return 100;let b=G.star[7]+level*G.levelStar7;if(since+1>G.soft7)b+=(since+1-G.soft7)/(G.pity7-G.soft7)*30;return b}
 function rates(){
  // Mirror rollOne: the seven-star draw sees the incremented counter.
  // Lower stars and foils are weighted pools, not fixed percentages.
  const lvl=gachaLevel(),star={...G.star},g=S.gacha;
  const p7=rate7(g.since7,Math.min(G.levelMax,Math.floor((g.pulls+1)/G.levelEvery)));
  star[7]=p7;
  star[6]=Math.min(100-p7,g.since6+1>=G.pity6?100:G.star[6]+lvl*G.levelStar6);
  const weights=G.star[1]+G.star[2]+G.star[3]+G.star[4]+G.star[5];
  for(let n=1;n<6;n++)star[n]=(100-p7-star[6])*G.star[n]/weights;
  const rar={...G.rarity};if(S.srUp)rar.SR*=2;rar.UR+=lvl*G.levelUR;
  const total=R.reduce((v,r)=>v+rar[r],0);
  for(const r of R)rar[r]=100*rar[r]/total;
  return {star,rarity:rar,level:lvl,pity6:G.pity6-g.since6,pity7:G.pity7-g.since7,soft:g.since7+1>G.soft7,rate7:p7};
 }
 function rollOne(){
  const g=S.gacha,lvl=gachaLevel();
  g.pulls++;
  const p7=rate7(),p6=G.star[6]+lvl*G.levelStar6,x=rnd()*100;
  let star;
  if(x<p7)star=7;else if(g.since6+1>=G.pity6||x<p7+p6)star=6;
  else{let y=rnd()*(G.star[1]+G.star[2]+G.star[3]+G.star[4]+G.star[5]);for(star=1;star<=5;star++){y-=G.star[star];if(y<0)break}if(star>5)star=5}
  g.since7=star===7?0:g.since7+1;g.since6=star>=6?0:g.since6+1;
  const rr={...G.rarity};if(S.srUp){rr.SR*=2;S.srUp--}rr.UR+=lvl*G.levelUR;let tot=0;for(const r of R)tot+=rr[r];
  let y=rnd()*tot,rar='N';for(const r of R){y-=rr[r];if(y<0){rar=r;break}}
  const list=livePool(star).length?livePool(star):livePool(star>=6?6:1);
  const u=list[Math.floor(rnd()*list.length)];
  const out={id:u.id,star:u.star,rar};addCard(u.id,rar,out);
  return out;
 }
 function canPull(n){return Number.isInteger(n)&&Object.hasOwn(bundles,n)&&S.tickets>=n}
 function pull(n){
  if(!canPull(n))return null;
  S.tickets-=n;const res=[];for(let i=0;i<n+bundles[n];i++)res.push(rollOne());
  S.gacha.log=(S.gacha.log.concat(res.filter(r=>r.star>=6||r.rar==='UR'||r.rar==='SSR').map(r=>({...r,at:now()})))).slice(-50);
  track('pull',res.length);if(!save())return null;root.stdDaily?.drawn?.(res.length);return res;
 }
 // 천장 직전 알림 기준
 const pityNear=()=>({six:G.pity6-S.gacha.since6<=5,seven:G.pity7-S.gacha.since7<=20});
 // 입문 팩: ★6 1장 확정 + ★4~5 2장
 function openIntroPack(){
  if(S.tut.packOpened)return null;
  const pick=star=>{const l=livePool(star);return l[Math.floor(rnd()*l.length)]};
  const res=[[pick(6),'SR'],[pick(4),'R'],[pick(5),'R']].filter(([u])=>u).map(([u,r])=>{const o={id:u.id,star:u.star,rar:r};addCard(u.id,r,o);return o});
  S.tut.packOpened=true;track('pack',1);metric('introPack');S.pending=null;return save()?res:null;
 }

 // ── 캠페인: 월드 40 × 10단계 × 노말/하드/헬 ───────────────
 const idx=(w,l)=>(w-1)*LV+l;                          // 1..400
 const wl=n=>({w:Math.floor((n-1)/LV)+1,l:(n-1)%LV+1});
 function diffOpen(d){return d===0||S.camp.prog[d-1]>=TOTAL}
 function canPlay(w,l,d){return !(root.NYAM_DEMO&&(w>1||d))&&diffOpen(d)&&w>=1&&w<=WN&&l>=1&&l<=LV&&idx(w,l)<=S.camp.prog[d]+1}
 function frontier(d){return wl(Math.min(TOTAL,S.camp.prog[d]+1))}
 function selected(){const s=S.camp.sel;if(s&&canPlay(s.w,s.l,s.d))return s;const d=diffOpen(2)?2:diffOpen(1)?1:0;const f=frontier(d);return root.NYAM_DEMO&&f.w>1?{w:1,l:10,d:0}:{w:f.w,l:f.l,d}}
 function select(w,l,d){if(!canPlay(w,l,d))return false;S.camp.sel={w,l,d};return save()}
 const cleared=(w,l,d=0)=>S.camp.prog[d]>=idx(w,l);
 // 1-1~1-3 은 전투 배율이 없는 연습 판이라 처음 받은 편성으로 충분하다. 입문 팩을 받은 뒤인 1-4 부터 표의 값을 쓴다.
 const recPower=(w,l,d)=>d===0&&w===1&&l<=3?300+l*20:D.recPower[d][w-1][l-1];
 const hpMult=(w,l,d)=>D.hpMult[d][w-1][l-1];
 // 기존 전투 단계로 연결: 월드 1~10 그림·적 구성 재사용(11~40 은 임시 순환), 단계 1~10 → 기존 1~30 중 같은 성격
 const LEVEL_MAP=[1,3,5,8,10,13,16,19,24,30];
 function battleStage(w,l){return {world:(w-1)%10+1,level:LEVEL_MAP[l-1],map:D.maps[w-1],mapFile:(w<=D.mapReady?D.maps[w-1]:'map2-'+((w-1)%10+1))+'.webp'}}
 function stageInfo(w,l,d){
  const diff=D.difficulty[d];
  return {w,l,d,key:(d?'d'+d+':':'')+w+'-'+l,name:w+'-'+l,boss:l===10?'월드 보스':l===5?'중간 보스':'',rec:recPower(w,l,d),hp:hpMult(w,l,d),
   speed:diff.speed,phases:l%5===0?diff.bossPhases:0,elite:diff.eliteMul,gimmicks:gimmicks(w,d),diff,map:battleStage(w,l),reward:stageReward(w,l,d)};
 }
 function stageReward(w,l,d){
  const inc=D.income,mul=[1,inc.clearHardMul,inc.clearHellMul][d];
  const t=(l===10?inc.clearBoss10:l===5?inc.clearBoss5:inc.clearNormal)*mul;
  const r={gold:(60+w*6+l*4)*(d+1),tickets:t};
  if(d===1&&l%5===0)r.srUp=1;
  if(d===2&&l%5===0)r.frags=l===10?5:2;
  if(d===2&&l===10)r.deco='헬 '+w+' 장식';
  return r;
 }
 // 전투 배율(sys-battle.js): 튜토리얼 1-1~1-3 은 배율 없음
 // A counter is counted once per mechanic, regardless of duplicate slots.
 function counterPlan(info,slots=S.form.slots){
  if(!info?.boss||info.floor)return {bonus:0,total:0,hits:0};
  const team=slots.filter(id=>id&&owned(id)).map(id=>byId[id]).filter(Boolean);
  const goals=[...new Set(info.gimmicks)];
  const hits=goals.filter(g=>team.some(u=>COUNTER[g]?.some(k=>u.skill===k||u.range===k))).length;
  return {hits,total:goals.length,bonus:hits*4};
 }
 const counterNames=list=>[...new Set(list.flatMap(g=>COUNTER[g]||[]).map(k=>D.skillKo[k]||D.rangeKo[k]))].filter(Boolean);
 function strategyTip(info){
  const counters=[...new Set(info.gimmicks.flatMap(g=>COUNTER[g]||[]))];
  const ready=k=>S.form.slots.some(id=>id&&owned(id)&&(byId[id]?.skill===k||byId[id]?.range===k));
  const missing=info.gimmicks.find(g=>COUNTER[g]&&!COUNTER[g].some(ready));
  const key=(info.boss&&missing?COUNTER[missing][0]:counters.find(ready))||counters[0];
  return D.skillKo[key]||D.rangeKo[key]||'광역';
 }
 function battleMods(info,p=power()){
  if(!info||(info.d===0&&info.w===1&&info.l<=3))return {hp:1,speed:1,dmg:1};
  // Transition out of the tutorial before the first guaranteed starter pack.
  // Existing progression resumes as soon as the deck clears this minimum.
  const entry=info.w===1&&info.d===0&&!info.floor;
  // The level map jumps from 8 to 10 at the first boss. Keep the
  // opening floor through world one if the free pack is still unequipped.
  const base=!entry ? .35 : info.l===4 ? .84 : .88;
  const ratio=Math.max(base,p/D.pRef);
  return {hp:info.hp,speed:info.speed,dmg:Math.pow(ratio,D.k)/* 상한을 두지 않는다. 헬 후반은 적 체력 배수가 4,000을 넘어(40-10은 47,229) 상한이 있으면 깰 수 없다 */,knife:S.grow.k.knife*GROW.kitchen.knife.per,coins:S.grow.k.pantry*GROW.kitchen.pantry.per};
 }
 function result(info,won,stat={}){
  if(!info||!canPlay(info.w,info.l,info.d))return null;
  const out={won,first:false,reward:null,stars:0,newStars:0,unlocked:[]};
  const key=info.key;
  track('battle',1);out.grow=growSettle(won);
  if(!won){S.camp.lose[key]=(S.camp.lose[key]||0)+1;S.offer.lostKey=key;S.offer.lostW=info.w;out.stuck=S.camp.lose[key]>=2&&!S.tut.stuckShown[key];return save()?out:null}
  S.camp.lose[key]=0;track('win',1);if(info.l%5===0)track('boss',1);
  const n=idx(info.w,info.l);
  const before=unlockSnapshot();
  if(S.camp.prog[info.d]<n){
   S.camp.prog[info.d]=n;out.first=true;S.camp.sel=null;
   out.reward=stageReward(info.w,info.l,info.d);grant(out.reward,out);
   if(info.d===0&&info.w===1&&info.l===1)metric('t11');
   if(info.d===0&&info.w===1&&info.l===3){metric('t13');if(S.tut.step==='battle')S.tut.step='pack'}
   if(info.d===0&&info.w===1&&info.l===10){metric('w1');S.tut.step='done'}
  }
  // 별 3개 도전: 무피해 · 시간 내 · 특정 편성
  const goals=starGoals(info),got=goals.map(g=>!!g.test(stat));
  const st=got.filter(Boolean).length,old=S.camp.stars[key]||0;
  out.goals=got;out.stars=st;if(st>old){S.camp.stars[key]=st;out.newStars=st-old}
  // 월드 별 상자: 노말 기준 별 10·20·30개
  const ws=worldStars(info.w,info.d);
  for(const need of [10,20,30]){const ck=info.d+':'+info.w+':'+need;if(ws>=need&&!S.camp.chest[ck]){S.camp.chest[ck]=1;const r={tickets:D.income.starChestPerWorld*(need/10),gold:300};grant(r,out);(out.chests||(out.chests=[])).push(need)}}
  const after=unlockSnapshot();out.unlocked=Object.keys(after).filter(k=>after[k]&&!before[k]);
  if(info.d===0&&info.w===40&&info.l===10&&out.first)mailPush('hardOpen','어려움 1월드가 열렸어요',{tickets:20});
  if(info.d===1&&info.w===40&&info.l===10&&out.first)mailPush('hellOpen','지옥 1월드가 열렸어요',{tickets:30});
  return save()?out:null;
 }
 function starGoals(info){
  // The last scheduled wave must finish at 180s before victory can be recorded.
  // Turn mode rewinds the extra waves, so the objective counts only overtime.
  const sec=Math.max(186,150+info.l*6);
  const want=info.gimmicks.flatMap(g=>COUNTER[g]||[])[0]||'single';
  return [
   {id:'clean',text:'적 30% 미만 유지',test:s=>s.leaked===0},
   {id:'time',text:'연장 '+(sec-180)+'초 이내 승리',test:s=>s.time>0&&s.time<=sec},
   {id:'form',text:(D.skillKo[want]||D.rangeKo[want]||'대응')+' 요리몬 편성',test:()=>S.form.slots.some(id=>id&&(byId[id]?.skill===want||byId[id]?.range===want))}
  ];
 }
 function worldStars(w,d){let n=0;for(let l=1;l<=LV;l++)n+=S.camp.stars[(d?'d'+d+':':'')+w+'-'+l]||0;return n}
 function grant(r,out){
  if(!r)return;
  if(r.tickets)S.tickets+=r.tickets;
  if(r.gold){
   const w=root.stdWallet;
   if(w?.receiveAdventure){
    if(!S.goldDelivery)S.goldDelivery={id:root.crypto?.randomUUID?.()||String(now())+'-'+Math.random(),gold:0};
    S.goldDelivery.gold+=r.gold;
   }else if(w)w.gold+=r.gold;else S.gold=(S.gold||0)+r.gold;
  }
  if(r.frags){const t=eventTaste();S.frags[t.id]=(S.frags[t.id]||0)+r.frags}
  if(r.srUp)S.srUp=(S.srUp||0)+r.srUp;
  if(r.deco)S.decorations=[...new Set([...(S.decorations||[]),r.deco])];
  if(r.introPack&&!S.tut.packOpened)S.pending='introPack';
  if(r.eventTickets)S.eventTickets+=r.eventTickets;
  if(out)out.granted=(out.granted||[]).concat([r]);
 }

 // ── 기능 해금(기획안 "기능 해금 기준") ────────────────────
 const UNLOCK={shop:[1,3],form:[1,3],hero:[1,3],gacha:[1,10],codex:[1,3],missions:[1,3],pass:[1,10],attend:[1,1],event:[1,10],hardPreview:[2,1],rank:[2,1],abyss:[3,1],weeklyBoss:[10,10]};
 const FEAT_KO={shop:'상점',form:'출전 편성',hero:'영웅',gacha:'뽑기',codex:'도감',missions:'미션',pass:'시즌 패스',attend:'출석',event:'이벤트',hardPreview:'어려움 예고',rank:'랭킹',abyss:'끝없는 심연',weeklyBoss:'주간 보스'};
 function unlocked(f){if(S.legacy&&f!=='weeklyBoss'&&f!=='abyss'&&f!=='rank'&&f!=='hardPreview')return true;const u=UNLOCK[f];return !u||cleared(u[0],u[1],0)}
 function lockText(f){const u=UNLOCK[f];return u?u[0]+'-'+u[1]+' 클리어 시 열림':''}
 function unlockSnapshot(){const o={};for(const f of Object.keys(UNLOCK))o[f]=unlocked(f);return o}

 // 미션과 시즌 패스는 로비의 것(daily.js) 하나만 쓴다. 여기서는 튜토리얼과 통계용 횟수만 센다.
 function track(kind,n=1){const w=weekNo(),d=dayKey();if(S.mis.day!==d){S.mis.day=d;S.mis.d={}}if(S.mis.week!==w){S.mis.week=w;S.mis.w={}}S.mis.d[kind]=(S.mis.d[kind]||0)+n;S.mis.w[kind]=(S.mis.w[kind]||0)+n}
 // 가짜 결제: 실제 결제·영수증 서버 없음. 체험용 표시만.
 function fakeBuy(product){
  if(root.NYAM_BILLING_READY!==true)return null;
  const receipt={id:'fake-'+now().toString(36),product,at:now(),test:true};
  if(product==='tickets10')S.tickets+=10;
  else if(product==='tickets100')S.tickets+=110;   // 할인 묶음(10% 덤)
  else if(EV_PACKS[product]){const g=packWeek(),p=EV_PACKS[product];if((g[product]||0)>=p.max)return null;g[product]=(g[product]||0)+1;S.eventTickets+=p.n}
  else if(product==='first'){if(S.offer.first||!unlocked('gacha'))return null;S.offer.first=now();grant({tickets:20,eventTickets:10,gold:5000})}
  else if(product==='sweep10')sw().n+=10;
  else if(product==='world'){const p=worldPack();if(!p.open)return null;S.offer.world[p.w]=now();sw().n+=p.sweep;grant({gold:p.gold,tickets:p.tickets})}
  else if(product==='rescue'){const p=rescuePack();if(!p.open)return null;(S.offer.rescue||(S.offer.rescue={}))[p.key]=now();sw().n+=p.sweep;grant({gold:p.gold,tickets:p.tickets})}
  else if(product==='pieces20'){const p=piecesPack();if(p.left<1)return null;S.offer.pcs={week:weekNo(),n:PACK.pieces.max-p.left+1}}
  else if(product==='sub'){if(subInfo().on)return null;S.offer.sub=dayNo();S.offer.got=0;S.tickets+=10;S.eventTickets+=5}
  else if(product!=='season')return null;
  (S.receipts||(S.receipts=[])).push(receipt);if(!save())return null;flushGold();return receipt;
 }
 // ── 소탕 · 월드 꾸러미 · 구조 꾸러미 · 카드 조각 (2027-01-02 대표 "이거 다 진행시켜") ──────────
 // 성장의 스테이지 잠금은 그대로 두고, 그 안에서 재료가 빨리 모이게 하는 길만 연다. 값과 수량은 SWEEP·PACK 한 곳.
 const SWEEP={free:3,sub:3},PACK={world:{gold:w=>6000+1000*w,tickets:20,sweep:10},rescue:{gold:w=>3000+450*w,tickets:10,sweep:5},pieces:{n:20,max:3}};
 const sw=()=>{const o=S.sweep||(S.sweep={n:0,day:'',used:0});if(o.day!==dayKey()){o.day=dayKey();o.used=0}return o};
 function sweepInfo(){const o=sw(),daily=SWEEP.free+(subInfo().on?SWEEP.sub:0);return {free:Math.max(0,daily-o.used),daily,n:o.n,left:Math.max(0,daily-o.used)+o.n}}
 const sweepKey=info=>info.key;
 const canSweep=info=>!!info&&canPlay(info.w,info.l,info.d)&&(S.camp.stars[sweepKey(info)]||0)>=3;
 // 별 셋으로 깬 단계를 싸우지 않고 보상만 받는다. 무료분을 먼저 쓴다. 손맛은 이긴 것으로 쳐 준다.
 function sweep(info){
  if(!canSweep(info))return {why:'별 3개로 깬 스테이지만 소탕할 수 있어요'};
  const o=sw(),i=sweepInfo();if(!i.left)return {why:'소탕권이 없어요',empty:true};
  const keep=JSON.stringify(o);if(i.free)o.used++;else o.n--;
  // 골드는 한 판 이겼을 때(economy.js goldFor: 100+웨이브*12+처치/2, 어려움 1.5배·지옥 2.2배)와 비슷하게. 뽑기권은 주지 않는다(뽑기권 상품과 겹치지 않게).
  const r={gold:Math.round(250*[1,1.5,2.2][info.d])},out={reward:r};grant(r,out);
  const ups=[],top=GROW.mastery[GROW.mastery.length-1];for(const id of new Set(S.form.slots)){if(!id||!owned(id))continue;const was=masteryLv(id);S.grow.m[id]=Math.min(top,(S.grow.m[id]||0)+1);if(masteryLv(id)>was)ups.push({kind:'mastery',id,lv:masteryLv(id)})}
  out.grow=ups;track('sweep',1);
  if(!save()){S.sweep=JSON.parse(keep);return {why:issue||'저장하지 못했어요'}}
  flushGold();return out;
 }
 const clearedWorld=()=>Math.floor(S.camp.prog[0]/LV);
 const worldPack=()=>{const w=clearedWorld(),o=S.offer.world||(S.offer.world={});return {w,open:w>=1&&!o[w],gold:PACK.world.gold(w),tickets:PACK.world.tickets,sweep:PACK.world.sweep}};
 const rescuePack=()=>{const o=S.offer,k=o.lostKey||'',w=o.lostW||1;return {key:k,w,open:!!k&&!(o.rescue||{})[k],gold:PACK.rescue.gold(w),tickets:PACK.rescue.tickets,sweep:PACK.rescue.sweep}};
 const piecesPack=()=>{const o=S.offer.pcs&&S.offer.pcs.week===weekNo()?S.offer.pcs:{week:weekNo(),n:0};return {n:PACK.pieces.n,max:PACK.pieces.max,left:PACK.pieces.max-o.n}};
 // 매일 도시락: 산 날부터 30일. 못 받은 날도 쌓여서 30일치를 모두 받는다.
 const SUB_DAYS=30,dayNo=()=>Math.floor((now()+324e5)/864e5);
 function subInfo(){
  const o=S.offer;if(!o.sub||o.got>=SUB_DAYS)return {on:false,ready:0,left:0};
  const open=Math.min(SUB_DAYS,Math.max(0,dayNo()-o.sub+1));
  return {on:true,ready:Math.max(0,open-o.got),left:SUB_DAYS-open};
 }
 function subClaim(){const n=subInfo().ready;if(!n)return 0;S.offer.got+=n;S.tickets+=n;S.eventTickets+=n;return save()?n:0}

 // ── 이벤트: 8성 신수 주간 소환 ─────────────────────────────
 // 조각은 네 신수가 함께 쓴다. 미션을 다 하면 2주, 반쯤 하면 한 달, 꾸러미를 사면 일주일에 100개가 모인다.
 const FOUR=D.units.filter(u=>u.kind==='four');
 const eventPortrait=id=>byId[id]?.kind==='four'?'art/four/'+(root.yoriSkin?.four?root.yoriSkin.four(id):id)+'.webp?v=heaven42':'';
 function eventTaste(t=now()){return FOUR[weekNo(t)%FOUR.length]}
 const EV={direct:.05,fragPerPull:1,need:100,cost:1};
 const fragSum=()=>FOUR.reduce((n,u)=>n+(S.frags[u.id]||0),0);
 function eventInfo(){
  const u=eventTaste(),w=weekNo(),frags=fragSum(),mine=!!owned(u.id),all=FOUR.every(x=>owned(x.id));
  return {unit:u,frags,need:EV.need,direct:EV.direct,owned:mine,all,ready:frags>=EV.need&&(!mine||all),ends:((w+1)*7-3)*864e5-324e5,tickets:S.eventTickets,
   turns:FOUR.map((_,i)=>{const x=FOUR[(w+i)%FOUR.length];return {unit:x,weeks:i,owned:!!owned(x.id)}})};
 }
 function eventPull(n=1){
  if(![1,10].includes(n)||S.eventTickets<EV.cost*n)return null;S.eventTickets-=EV.cost*n;
  const u=eventTaste(),got=[];
  for(let i=0;i<n;i++){
   S.frags[u.id]=(S.frags[u.id]||0)+EV.fragPerPull;
   if(rnd()*100<EV.direct){const c={id:u.id,star:8,rar:'SR'};addCard(u.id,'SR',c);got.push(c)}
  }
  if(!save())return null;root.stdDaily?.drawn?.(n);return {unit:u,got,n,frags:fragSum()};
 }
 // 조각 100개로 이번 주 신수를 확정으로 받는다. 이미 있으면 아껴 두었다가 다음 신수에 쓴다.
 function eventClaim(){
  const e=eventInfo();if(!e.ready)return null;
  let left=EV.need;for(const u of FOUR){const k=Math.min(left,S.frags[u.id]||0);S.frags[u.id]=(S.frags[u.id]||0)-k;left-=k}
  // 네 신수를 다 모은 뒤에는 아직 없는 희귀도의 카드로 받아 계속 강해진다
  const o=S.cards[e.unit.id]||{},rar=e.owned?['SR','SSR','UR'].find(r=>!o[r])||'UR':'SR';
  const c={id:e.unit.id,star:8,rar};addCard(c.id,rar,c);return save()?c:null;
 }
 // 주간 꾸러미: 한 주에 살 수 있는 수가 정해져 있다.
 const EV_PACKS={event10:{n:10,won:3900,max:2},event40:{n:40,won:14900,max:2}};
 const packWeek=()=>{const w=weekNo();if(w>S.ev.week||!S.ev.week)S.ev={week:w,got:{}};return S.ev.got};
 function eventPacks(){const g=S.ev.week>=weekNo()?S.ev.got:{};return Object.entries(EV_PACKS).map(([id,p])=>({id,...p,left:p.max-(g[id]||0)}))}

 // ── 랭킹: 끝없는 심연(로컬 기록) ─────────────────────────
 function abyssInfo(f){const w=Math.min(WN,10+Math.ceil(f/2)),l=(f-1)%LV+1;const base=stageInfo(w,l,0);return {...base,key:'abyss:'+f,floor:f,name:'심연 '+f+'층',rec:Math.round(D.pRef*Math.pow(base.hp*(1+f*.04),1/D.k)),hp:base.hp*(1+f*.04)}}
 function abyssRecord(f,won){if(!won)return false;S.abyss.runs=S.abyss.runs.concat([{f,at:now()}]).slice(-30);if(f>S.abyss.best){S.abyss.best=f;return save()?true:null}return save()?false:null}
 function ranking(){
  const me={name:'나',floor:S.abyss.best,me:true};
  // 로컬 기록만: 이 기기의 최고 층 기록들을 날짜별로
  const runs=S.abyss.runs.slice().sort((a,b)=>b.f-a.f||a.at-b.at).slice(0,10);
  return {best:S.abyss.best,runs,me};
 }

 // ── 친구 초대 (2026-12-26 대표 "친구초대하면 보상주는 기능") ──────────────
 // 서버 없이 돈다. 초대받은 친구가 1-10을 깨면 고마워 코드가 나오고, 초대한 사람이 그 코드를 넣어야 보상을 받는다.
 // 새로 깔기를 되풀이해 쌓지 못하게: 친구마다 한 번, 모두 열 명까지, 자기 번호는 안 된다.
 const INVITE={max:10,goal:[1,10],welcome:{tickets:10,gold:2000},friend:{tickets:5,eventTickets:1},bonus:{3:{eventTickets:3},10:{tickets:20,eventTickets:5}}};
 const INV_ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 const invId=()=>{let v='';const r=root.crypto?.getRandomValues?.(new Uint8Array(6));for(let i=0;i<6;i++)v+=INV_ABC[(r?r[i]:Math.floor(Math.random()*256))%INV_ABC.length];return v};
 const invSum=(by,me)=>{let h=2166136261;for(const c of by+'>'+me+'#nyam-invite-1'){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}let v='';for(let i=0;i<5;i++){v+=INV_ABC[h%INV_ABC.length];h=Math.floor(h/INV_ABC.length)}return v};
 const invOk=id=>typeof id==='string'&&/^[A-HJ-KM-NP-Z2-9]{6}$/.test(id);
 function inviteMe(){if(!invOk(S.invite.me)){S.invite.me=invId();save()}return S.invite.me}
 const inviteReached=()=>cleared(INVITE.goal[0],INVITE.goal[1],0);
 // 초대 링크로 처음 들어온 사람. 이미 1-10을 깬 사람과 이미 초대받은 사람은 받지 못한다.
 function inviteAccept(id){
  id=String(id||'').toUpperCase();
  if(!invOk(id))return 'bad';if(id===inviteMe())return 'self';if(S.invite.by)return 'already';if(inviteReached())return 'old';
  S.invite.by=id;mailPush('inviteWelcome','친구가 보낸 환영 선물',INVITE.welcome);return save()?'ok':'bad';
 }
 const inviteThanks=()=>S.invite.by&&inviteReached()?S.invite.by+'-'+inviteMe()+'-'+invSum(S.invite.by,inviteMe()):'';
 function inviteRedeem(text){
  const m=/([A-Z2-9]{6})-?([A-Z2-9]{6})-?([A-Z2-9]{5})/.exec(String(text||'').toUpperCase().replace(/\s+/g,''));
  if(!m)return {why:'코드를 끝까지 붙여 넣어 주세요'};
  const [,by,who,sum]=m;
  if(invSum(by,who)!==sum)return {why:'코드가 맞지 않아요'};
  if(by!==inviteMe())return {why:who===inviteMe()?'내가 받은 코드예요. 초대해 준 친구에게 보내 주세요':'다른 친구에게 갈 코드예요'};
  if(S.invite.friends.includes(who))return {why:'이미 받은 친구예요'};
  if(S.invite.friends.length>=INVITE.max)return {why:'열 명을 모두 채웠어요'};
  S.invite.friends.push(who);const n=S.invite.friends.length,got=[INVITE.friend];grant(INVITE.friend);
  if(INVITE.bonus[n]&&!S.invite.bonus.includes(n)){S.invite.bonus.push(n);grant(INVITE.bonus[n]);got.push(INVITE.bonus[n])}
  return save()?{got,n}:{why:'저장하지 못했어요. 다시 눌러 주세요'};
 }
 const inviteInfo=()=>({me:inviteMe(),by:S.invite.by,reached:inviteReached(),thanks:inviteThanks(),friends:S.invite.friends.length,rules:INVITE,goalText:INVITE.goal.join('-')});

 // ── 우편 · 공지 ─────────────────────────────────────────
 function mailPush(id,t,reward){if(S.mail.some(m=>m.id===id))return;S.mail.push({id,t,reward,at:now()});}
 function mailClaim(id){const m=S.mail.find(x=>x.id===id);if(!m||m.claimed)return null;m.claimed=true;grant(m.reward);return save()?m.reward:null}
 const NOTICES=[
  {id:'n0102',t:'소탕과 온라인',b:'별 3개로 깬 스테이지는 소탕으로 바로 보상을 받아요. 매일 3번은 무료예요. 로비 아래에 온라인이 생겼어요. 공개 대전과 친구 방, 협동전을 해 보세요. 하루 첫 온라인 경기에는 뽑기권 2장을 드려요.'},
  {id:'n1226',t:'성장과 친구 초대',b:'로비 오른쪽 위에 성장과 친구 초대가 생겼어요. 주방은 골드로 올리고, 손맛은 출전해서 이기면, 족보 숙련은 족보를 만들면 올라요. 전용 필살기는 이제 모든 요리몬이 ★6부터 써요.'},
  {id:'n1215',t:'새 카드 뽑기 오픈',b:'1·30·100회 뽑기와 천장이 생겼어요.'},
  {id:'n1215b',t:'★8 신수 소환',b:'매주 다른 신수가 와요. 조각 100개면 확정이에요.'},
  {id:'n1215c',t:'어려움·지옥 난이도',b:'보통 40월드를 깨면 어려움이 열려요.'}
 ];
 const notices=()=>NOTICES.map(n=>({...n,read:S.noticeRead.includes(n.id)}));
 function readNotice(id){if(!S.noticeRead.includes(id)){S.noticeRead.push(id);save()}}
 function badges(){
  return {
   missions:unlocked('missions')&&!!root.stdDaily?.ready?.(),
   pass:unlocked('pass')&&!!(root.passReady41?.(false)||root.passReady41?.(true)),
   shop:!S.tut.packOpened&&(S.tut.step==='pack'||S.pending==='introPack'),mail:S.mail.some(x=>!x.claimed),notice:notices().some(n=>!n.read),
   gacha:false,event:unlocked('event')&&(S.eventTickets>0||eventInfo().ready)
  };
 }
 function metric(k){if(!S.metrics[k]){S.metrics[k]=now()}}
 function markHint(k){if(S.tut.hints[k])return false;S.tut.hints[k]=1;save();return true}

 S=load();if(!invalid){flushGold();stable=JSON.stringify(S)}
 // A figure whose star changed moves to a seat of its new class, or trades places; nothing is lost from the collection.
 for(const form of [S.form,...(S.decks||[])]){const seats=form?.slots;if(!Array.isArray(seats))continue;
  for(let i=0;i<seats.length;i++){const id=seats[i];if(!id||slotFits(i,id))continue;
   let j=seats.findIndex((x,k)=>!x&&slotFits(k,id));if(j<0)j=seats.findIndex((x,k)=>x&&slotFits(k,id)&&slotFits(i,x));
   if(j<0){seats[i]=null;continue}[seats[i],seats[j]]=[seats[j],id]}
  while(formCost(seats)>D.costCap){const k=seats.findIndex(Boolean);if(k<0)break;seats[k]=null}}
 if(!S.form.slots.some(Boolean))try{recommend(1,0)}catch{}
 root.nyamSys={KEY,D,byId,exclusive,get issue(){return issue},get state(){return S},save,reload(){S=load();if(!invalid){flushGold();stable=JSON.stringify(S)}return S},reset(){S=fresh();seedStart(S);S.pass.moved=true;wallet(S);save();return S},
  setRandom(f){rnd=f},now,dayKey,weekNo,
  units:D.units,pool,livePool,artOk,owned,copies,unitBonus,codex,heroes,heroFactor,
  slotOf:i=>SLOT_OF[i],slotFits,formCost,unitPower,synergy,power,formatPower,setSlot,setHero,useDeck,recommend,deckPlans,gimmicks,counterPlan,strategyTip,COUNTER,
  coverage,coverCells,PATH,inRange,
  rates,gachaLevel,bundles,canPull,pull,pityNear,openIntroPack,
  idx,wl,diffOpen,canPlay,frontier,selected,select,cleared,stageInfo,recPower,battleStage,battleMods,result,starGoals,worldStars,grant,
  unlocked,lockText,FEAT_KO,UNLOCK,
  track,fakeBuy,subInfo,subClaim,sweepInfo,canSweep,sweep,worldPack,rescuePack,piecesPack,addSummon(n){S.eventTickets+=n;return save()},settleTickets,
  eventInfo,eventPull,eventClaim,eventPacks,eventTaste,eventPortrait,abyssInfo,abyssRecord,ranking,
  inviteInfo,inviteAccept,inviteRedeem,
  growInfo,growCook,growJourney,growMul:()=>growMul(),growKnife:()=>S.grow.k.knife*GROW.kitchen.knife.per,kitchenUp,masteryLv,GROW,
  mailClaim,mailPush,notices,readNotice,badges,metric,markHint,counterNames,
  tutStep:()=>S.tut.step};
 if(root.setInterval&&root.document)root.setInterval(settleTickets,1000);
})(typeof window!=='undefined'?window:globalThis);
