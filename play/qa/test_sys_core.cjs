// node play/qa/test_sys_core.cjs — sys-core.js 순수 로직 검사(브라우저 없이)
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const mem={};const g={localStorage:{getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)}},console,Math,Date,JSON};
g.window=g;vm.createContext(g);
for(const f of ['data/sys-balance.js','sys-core.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),g);
const S=g.nyamSys;let seed=7;S.setRandom(()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
// 1) 시작 상태: 새 플레이어 → 튜토리얼 battle, 하급 3장
assert.equal(S.tutStep(),'battle');assert.equal(Object.keys(S.state.cards).length,3);
assert(!S.unlocked('gacha')&&!S.unlocked('form'));assert.equal(S.lockText('form'),'1-3 클리어 시 열림');
// 2) 캠페인: 1-1~1-3 클리어 → pack 단계, 편성 해금
for(let l=1;l<=3;l++){const i=S.stageInfo(1,l,0);assert(S.canPlay(1,l,0));const r=S.result(i,true,{leaked:0,time:100});assert(r.first)}
assert.equal(S.tutStep(),'pack');assert(S.unlocked('form')&&S.unlocked('shop')&&!S.unlocked('gacha'));
assert.deepEqual(S.battleMods(S.stageInfo(1,2,0)),{hp:1,speed:1,dmg:1});
const pack=S.openIntroPack();assert.equal(pack.length,3);assert.equal(pack.filter(c=>c.star===6).length,1);assert(pack.every(c=>c.star>=4));
assert.equal(S.openIntroPack(),null);
// 3) 편성: 추천 → 코스트 상한·칸 규칙
const rec=S.recommend(1,0);assert(S.formCost()<=S.D.costCap);
S.state.form.slots.forEach((id,i)=>{if(id)assert(S.slotFits(i,id),'slot '+i)});
assert(S.power()>0);assert(S.state.form.hero);
// 4) 뽑기 천장: ★6 50회 안에 1장 이상, ★7 300회째 보장
S.state.tickets=1000;let since6=0,max6=0,since7=0,max7=0;
for(let i=0;i<10;i++){for(const c of S.pull(100)){since6=c.star>=6?0:since6+1;max6=Math.max(max6,since6);since7=c.star===7?0:since7+1;max7=Math.max(max7,since7)}}
assert(max6<50,'pity6 '+max6);assert(max7<300,'pity7 '+max7);assert.equal(S.gachaLevel(),10);
assert.equal(S.pull(100),null);
// 5) 패시브·중복·도감
const id=Object.keys(S.state.cards).find(k=>S.copies(S.state.cards[k])>3);const b=S.unitBonus(id);assert(b.dupe>0&&b.dupe<=.1);
const cx=S.codex();assert(cx.book<=.1&&cx.distinct>0);
// 6) 난이도 순환: 노말 40 → 하드 열림
assert(!S.diffOpen(1));S.state.camp.prog[0]=399;S.result(S.stageInfo(40,10,0),true,{});assert(S.diffOpen(1));assert(S.canPlay(1,1,1)&&!S.canPlay(1,2,1));
const h=S.stageInfo(1,1,1);assert.equal(h.diff.hp,4);assert(h.rec>S.stageInfo(1,1,0).rec);
// 권장 전투력 곡선은 단조 증가(같은 난이도 안, 보스 단계 제외 1단계끼리)
for(let d=0;d<3;d++)for(let w=2;w<=40;w++)assert(S.recPower(w,1,d)>S.recPower(w-1,1,d));
// 7) 미션·패스·우편·가짜 결제
const m=S.missions();assert(m.daily.length>=4&&m.weekly.length>=3);
const done=m.daily.find(x=>x.done);if(done)assert(S.claimMission('d',done.id));
assert(S.state.mail.some(x=>x.id==='hardOpen'));assert(S.mailClaim('welcome'));assert.equal(S.mailClaim('welcome'),null);
assert(S.fakeBuy('pass').test===true&&S.state.pass.premium);assert.equal(S.fakeBuy('real-money'),null);
// 8) 이벤트 조각 100개 확정
S.state.eventTickets=100;let got=null;for(let i=0;i<100&&!got;i++)got=S.eventPull().got;assert(got&&got.star===8);
// 9) 커버율: 모서리 근처가 원형 명당, 전역 100%
assert.equal(S.coverage('global',4,4),1);assert(S.coverage('circle',1,1)>S.coverage('circle',4,4));
// 10) 그림 없는 유닛은 뽑기 풀에 없음
for(let s=1;s<=7;s++)for(const u of S.livePool(s))assert(u.art);
assert(S.units.filter(u=>u.kind==='four').every(u=>!S.livePool(8).includes(u)));
// 11) 저장 키 하나
assert.deepEqual(Object.keys(mem),['nyamnyam.play.sys.v1']);
console.log('test_sys_core: ok · power',S.power(),'· pulls',S.state.gacha.pulls);
// Adventure gear bonuses are derived, never persisted or counted twice.
{
 const hr=S.heroes().find(h=>S.units.filter(u=>u.element===h.element).length>=2);
 const team=S.units.filter(u=>u.element===hr.element).slice(0,2);
 for(const u of S.units)if(team.length<4&&!team.some(a=>a.element===u.element))team.push(u);
 const ids=team.map(u=>u.id);
 ids.forEach(id=>S.state.cards[id]={N:1});
 const gear={};
 g.growthFor=()=>({st:{equipped:gear}});
 const before=S.power(ids,hr.id);
 gear.weapon='wood';
 assert.equal(S.synergy(ids,hr.id).bonus,4);
 gear.head='hat';
 assert(S.synergy(ids,hr.id).secret);
 assert(Math.abs(S.power(ids,hr.id)-before*1.10)<2);
 assert(!S.synergy([ids[0],ids[0],...ids.slice(2)],hr.id).secret);
}
// Boss preview and battle share a capped roster bonus, never awarded for locked units.
{
 const boss={boss:'월드 보스',gimmicks:['적 가속','분열']};
 const team=['field','chain'].map(skill=>S.units.find(u=>u.skill===skill).id);
 team.forEach(id=>S.state.cards[id]={N:1});
 assert.equal(S.counterPlan(boss,team).bonus,8);
 assert.equal(S.counterPlan(boss,[team[0],team[0]]).bonus,4);
 assert.equal(S.counterPlan({...boss,boss:''},team).bonus,0);
 delete S.state.cards[team[0]];
 assert.equal(S.counterPlan(boss,team).bonus,4);
}
