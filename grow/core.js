// 규칙만 담는다. 큰 수(골드, 체력, 공격력)는 log10 값으로 들고 다녀 한계가 없다.
(function(root){
const L2=Math.log10(2),NO=-Infinity,lg=Math.log10;
const ladd=(a,b)=>{if(a<b){const t=a;a=b;b=t}return b===NO||a-b>16?a:a+lg(1+Math.pow(10,b-a))};
const lsub=(a,b)=>{if(b===NO||a-b>16)return a;const d=1-Math.pow(10,b-a);return d<=1e-12?NO:a+lg(d)};
const UNITS=root.NKU,BY={};UNITS.forEach(u=>BY[u.id]=u);
const FREE=[['012',1],['035',3],['115',6],['047',10],['039',15]];
const GRADE=[{n:'일반',c:'#9a7b55',w:1,p:58,sh:4},{n:'희귀',c:'#3f8fd8',w:1.25,p:30,sh:6},{n:'영웅',c:'#a04fd6',w:1.6,p:9.5,sh:12},{n:'전설',c:'#ef9a1a',w:2.1,p:2.2,sh:30},{n:'신화',c:'#e8453c',w:2.8,p:.3,sh:80}];
// 성격: h 한 방, t 간격, n 맞는 수, b 보스 배수 / 기술: sk 배수, cd 재사용
const KIND={
 one :{n:'한 방',h:1.5,t:1.5,k:1,b:1,sk:5.2,cd:9,s:'묵직한 한 방'},
 fast:{n:'연타',h:.62,t:.62,k:1,b:1,sk:4.2,cd:6,s:'빠른 연속 공격'},
 wide:{n:'광역',h:.82,t:1.5,k:4,b:1,sk:4.2,cd:10,s:'모두에게 피해'},
 boss:{n:'보스',h:1.05,t:1.4,k:1,b:1.7,sk:5,cd:12,s:'보스 방어 낮추기'},
 gold:{n:'벌이',h:.9,t:1.1,k:1,b:1,sk:2,cd:15,s:'골드 쏟아지기'},
 aid :{n:'응원',h:.6,t:1.3,k:2,b:1,sk:2,cd:14,s:'5초 동안 공격 +40%'}};
const EL={
 fire:{n:'불맛',k:'atk',t:'공격력',v:[.15,.4]},water:{n:'시원한 맛',k:'spd',t:'공격 속도',v:[.1,.25]},earth:{n:'구수한 맛',k:'boss',t:'보스 피해',v:[.25,.6]},
 ice:{n:'달달한 맛',k:'critd',t:'치명타 피해',v:[.25,.6]},nature:{n:'풀향',k:'inc',t:'골드와 재료',v:[.2,.5]},lightning:{n:'짜릿한 맛',k:'crit',t:'치명타 확률',v:[.08,.2]},
 magic:{n:'신비한 맛',k:'skill',t:'기술 피해',v:[.3,.8]},holy:{n:'깊은 맛',k:'all',t:'모든 피해',v:[.1,.25]}};
const ELS=Object.keys(EL);
// 고유 특성: v 는 일반 급 기준, 급이 오르면 커진다. c 는 분류(self 자기, team 모두에게, foe 적에게)
const TV=[1,1.2,1.45,1.75,2.1],TR={
 open:{n:'선제공격',c:'self',v:40,t:'체력이 가득한 적에게 피해 +V%'},exec:{n:'마무리',c:'self',v:40,t:'체력 30% 아래 적에게 피해 +V%'},rage:{n:'분노',c:'self',v:30,t:'보스 체력이 절반 아래면 피해 +V%'},
 crit:{n:'급소 찌르기',c:'self',v:10,t:'내 치명타 확률 +V%'},critd:{n:'강타',c:'self',v:35,t:'내 치명타 피해 +V%'},combo:{n:'연속 공격',c:'self',v:30,t:'때릴수록 세져요, 최대 +V%'},twice:{n:'재빠름',c:'self',v:12,t:'V% 확률로 한 번 더 때려요'},
 solo:{n:'고독한 맛',c:'self',v:28,t:'덱에 같은 맛이 없으면 피해 +V%'},big:{n:'거물 사냥',c:'self',v:28,t:'보스에게 피해 +V%'},cool:{n:'빠른 준비',c:'self',v:18,t:'내 기술이 V% 빨리 돌아와요'},
 tatk:{n:'응원가',c:'team',v:7,t:'모두의 공격력 +V%'},tspd:{n:'행진곡',c:'team',v:6,t:'모두의 공격 속도 +V%'},tcrit:{n:'집중',c:'team',v:4,t:'모두의 치명타 확률 +V%'},tskill:{n:'비법 전수',c:'team',v:12,t:'모두의 기술 피해 +V%'},
 tel:{n:'한솥밥',c:'team',v:12,t:'같은 맛 요리몬의 피해 +V%'},tgold:{n:'단골 손님',c:'team',v:10,t:'골드와 재료 +V%'},gauge:{n:'분위기 메이커',c:'team',v:14,t:'풀코스가 V% 빨리 차요'},
 stun:{n:'기절',c:'foe',v:9,t:'V% 확률로 적을 멈춰 세워요'},slow:{n:'끈적끈적',c:'foe',v:20,t:'맞은 적이 V% 느려져요'},weak:{n:'갑옷 깨기',c:'foe',v:12,t:'V% 확률로 적이 받는 피해 +20%'},burn:{n:'화끈한 뒷맛',c:'foe',v:22,t:'3초 동안 피해 V%를 더 줘요'},push:{n:'밀치기',c:'foe',v:14,t:'V% 확률로 적을 밀어내요'},splash:{n:'파편',c:'foe',v:25,t:'옆 적에게 피해 V%가 튀어요'}};
const tv=id=>Math.round(TR[BY[id].tr].v*TV[BY[id].g]),trT=id=>TR[BY[id].tr].t.replace('V',tv(id)),is=(id,k)=>BY[id].tr===k?tv(id)/100:0;
const SETS=[
 ['분식집',['057','031','039'],{atk:.35,spd:.1},'공격력 +35%, 속도 +10%'],['한정식',['063','106','120'],{boss:.6},'보스 피해 +60%'],
 ['보양식',['104','103'],{atk:.2},'공격력 +20%'],['피자집',['056','037'],{critd:.5},'치명타 피해 +50%'],
 ['바다 한 상',['063','019','118'],{wide:.5},'광역 피해 +50%'],['디저트 카페',['121','115','118'],{skill:.6},'기술 피해 +60%'],
 ['버거 세트',['035','019'],{inc:.3},'골드와 재료 +30%'],['여름밤 빙수점',['125','129','140'],{crit:.05,spd:.1},'치명타 +5%, 속도 +10%'],['번개 야시장',['124','126','136'],{spd:.25},'속도 +25%'],['중화 대잔치',['130','135','142'],{atk:.25},'공격력 +25%'],['디저트 궁전',['128','143','145'],{inc:.3},'골드와 재료 +30%'],['호텔 조식',['012','047','117'],{spd:.2,crit:.05},'속도 +20%, 치명타 +5%']];
const AB={atk:{base:5,g:1.075},critd:{base:60,g:1.17,open:5},crit:{base:40,g:1.2,open:5,max:60},spd:{base:120,g:1.28,open:10,max:40},gold:{base:150,g:1.25,open:10}};
const GEAR=[
 {k:'knife',n:'칼',m:'atk',t:'공격력',w:.5},{k:'hat',n:'요리 모자',m:'atk',t:'공격력',w:.5},{k:'pan',n:'팬',m:'critd',t:'치명타 피해',w:.5},{k:'glove',n:'장갑',m:'critd',t:'치명타 피해',w:.5},
 {k:'ladle',n:'국자',m:'skill',t:'기술 피해',w:.3},{k:'apron',n:'앞치마',m:'skill',t:'기술 피해',w:.3},{k:'neck',n:'목걸이',m:'inc',t:'골드와 재료',w:.3},{k:'boots',n:'장화',m:'inc',t:'골드와 재료',w:.3}];
// 장비 12등급. QS 는 한 등급의 힘(6등급 때의 0.62배라 전체 폭은 그대로), UL 은 등급이 열리는 솥 레벨
const Q=[['일반','#8d7a63'],['고급','#4f9d3a'],['희귀','#2f7fd0'],['정예','#5d7387'],['영웅','#9445cf'],['전설','#e08a0c'],['신화','#e0405e'],['불멸','#0f9288'],['천상','#3f97df'],['태초','#668a1c'],['창세','#4b41b4'],['초월','#d23db4']].map(([n,c])=>({n,c})),QT=11,QS=.62,UL=[1,1,3,8,13,17,20,22,24,26,27,28];
const OPT={atk:['공격력',1],critd:['치명타 피해',1.4],boss:['보스 피해',1.4],skill:['기술 피해',1.4],wide:['광역 피해',1.4],inc:['골드와 재료',1]};ELS.forEach(e=>OPT['t_'+e]=[EL[e].n+' 피해',1.7]);const OK=Object.keys(OPT);
const C={hpG:lg(1.08),mobs:8,bossHp:25,bossTime:30,offCap:12*3600,offRate:.75,starMul:1.35,full:8,gauge:35,slotDbl:40,gDbl:60,lvBase:4,lvPow:2,ironBase:5,ironPow:2.2,q:lg(1.35),stage:120,ingS:100};
const dbl=n=>Math.floor(n/25)*L2+lg(1+(n%25)/25);
const abCost=(k,n)=>lg(AB[k].base)+n*lg(AB[k].g),abSum=(k,n,m)=>{const g=AB[k].g;return abCost(k,n)+lg((Math.pow(g,m)-1)/(g-1))};
const lvCost=l=>Math.ceil(C.lvBase*Math.pow(l,C.lvPow)),ironCost=l=>Math.ceil(C.ironBase*Math.pow(l+1,C.ironPow)),starCost=s=>Math.ceil(10*Math.pow(1.45,s-1));
const formOf=s=>s<2?1:s<5?2:3;
const areaTrait=s=>s<=100?null:['hard','rush','rich','swarm','calm'][(Math.floor((s-1)/10)*7)%5];
const isBoss=s=>s%10===0;
const early=s=>1.1+Math.min(s,60)/60*1.65; // 60단계까지 서서히 매워진다
const mobHp=s=>early(s)+(s-1)*C.hpG+(areaTrait(s)==='hard'?lg(1.5):areaTrait(s)==='swarm'?lg(.6):0);
const mobGold=s=>lg(2.2)+(s-1)*C.hpG+(areaTrait(s)==='rich'?L2:areaTrait(s)==='hard'?lg(1.5):areaTrait(s)==='swarm'?lg(.6):0);
const mobCount=s=>areaTrait(s)==='swarm'?14:C.mobs;
const bossHp=s=>early(s)+(s-1)*C.hpG+lg(C.bossHp*(s<=10?.55:s%100===0?1.6:1));
const ingPer=s=>.06*(1+Math.max(0,(s||1)-200)/200),matAt=s=>1+s/C.ingS,ironPer=s=>.12*(1+s/60);
/* 손님과 단골 */
const HG=root.NKG,FC=root.NKF,HOSTS=Object.keys(HG).map(Number),hostOf=s=>{const k=(Math.floor((s-1)/10)%40)+1;return{18:13,23:10,38:22}[k]||k};
const taste=s=>HG[hostOf(s)][1];
// 별점: 이기면 하나, 좋아하는 맛, 땡기는 음식, 싫어하는 맛이 없을 때, 인생 메뉴 하나씩
function serveStar(h,d,want){const g=HG[h],on=d.filter(Boolean),a={like:on.some(i=>BY[i].el===g[1]),food:on.some(i=>FC[i]===(want||g[3])),clean:!on.some(i=>BY[i].el===g[2]),life:on.includes(g[4])};a.n=1+a.like+a.food+a.clean+a.life;return a}
const RT=[5,15,35,70,120],regLv=x=>RT.filter(t=>x>=t).length,regOf=S=>HOSTS.reduce((a,h)=>a+regLv(S.rg[h]?.h||0),0),REGB=.005,regB=S=>{const x=regOf(S)*REGB;return x<=.2?x:.2+(x-.2)*.25};
// 오늘의 예약 손님 셋: 만난 손님 가운데 날짜로 정한다. 그날따라 땡기는 음식이 다를 수 있다
const FK=[...new Set(Object.values(FC))],booked=(S,d)=>{const m=HOSTS.filter(h=>S.rg[h]);let x=(d.n*7919+13)%9973;const o=[];while(o.length<Math.min(3,m.length)){x=(x*31+17)%9973;const h=m[x%m.length];if(!o.some(q=>q.h===h))o.push({h,want:x%3===0?HG[h][3]:FK[(x>>2)%FK.length]})}return o};
// 입맛 덱: 이길 수 있는 덱 안에서 별을 가장 많이 받는 다섯. 인생 메뉴는 찾아낸 것만 안다
function tasteDeck(S,h,want,s){const g=HG[h],own=Object.keys(S.units),v=id=>dps(S,s,[id,null,null,null,null]),L=own.filter(i=>BY[i].el!==g[2]).sort((a,b)=>v(b)-v(a)),o=[],add=i=>{if(i&&!o.includes(i)&&o.length<5)o.push(i)};if(S.rg[h]?.f&&S.units[g[4]])add(g[4]);if(!o.some(i=>BY[i].el===g[1]))add(L.find(i=>BY[i].el===g[1]&&FC[i]===(want||g[3]))||L.find(i=>BY[i].el===g[1]));if(!o.some(i=>FC[i]===(want||g[3])))add(L.find(i=>FC[i]===(want||g[3])));L.forEach(add);while(o.length<5)o.push(null);return o}
function fresh(){return{v:2,gold:NO,ing:20,spice:0,iron:0,pc:0,dia:0,tk:0,tm5:4,tm60:1,tm480:0,ab:{atk:0,critd:0,crit:0,spd:0,gold:0},units:{'012':{s:1,n:0,f:1}},slot:[1,1,1,1,1],deck:[['012',null,null,null,null],[null,null,null,null,null]],
 stage:1,best:1,v12:1,hero:{g:0,s:[-1,-1]},skin:{},dust:0,gs:Array(8).fill(0),wd:Array(8).fill(0),gear:Array(8).fill(null),glv:Array(8).fill(0),pot:{lv:1,n:0,all:0,up:0,dry:0},w:1,log:[],ps:{f:0,p:0},meal:{to:0,key:''},wk:{key:'',n:0},iv:2,tw:0,tp:[null,null,null],th:2,kg:{w:0,s0:1,b:0,got:0},rg:{},rv:[],cb:[],gb:0,key:0,dl:{gold:0,food:0,forge:0,star:0},pk:{},ga:{n:0,l:0,m:0},dex:{},dup:{},dexV:1,buy:{},x3:0,ads:{},rec:0,last:0,born:0,play:0,kills:0,bosses:0,farm:false,gauge:0,
 opt:{spd:2,auto:true,sk:true,push:true,sfx:true,bgm:true,vib:true,brief:false,keep:0,sw:true,bt:1,ap:false,ts:true,ae:true,ev:1,aq:99,ao:''},day:{key:'',n:0,gift:false,t:[0,0,0,0],got:[0,0,0,0],all:false}}}
/* 도감: 등록하면 영구 효과, 중복 카드를 모으면 도감 레벨이 오른다 */
const DEXP=[.3,.5,1,2,4],DEXD=[5,10,20,50,150],DEXMAX=10,dexNeed=l=>l; // l → l+1 에 필요한 중복 카드 수
const MILE=[[10,'inc',.1,'골드와 재료 +10%'],[20,'atk',.1,'공격력 +10%'],[35,'critd',.2,'치명타 피해 +20%'],[50,'boss',.2,'보스 피해 +20%'],[70,'skill',.3,'기술 피해 +30%'],[85,'spd',.1,'공격 속도 +10%'],[102,'all',.3,'모든 피해 +30%'],[UNITS.length,'all',.4,'모든 피해 +40%']];
const dxC=new WeakMap(),dexCan=(S,id)=>S.units[id]&&(!S.dex[id]||(S.dex[id]<DEXMAX&&(S.dup[id]||0)>=dexNeed(S.dex[id])));
function dexB(S){let d=dxC.get(S);if(d&&d.v===S.dexV)return d;d={v:S.dexV,n:0,all:0,b:{},el:{}};const c={};for(const u of UNITS){const l=S.dex[u.id];if(l){d.n++;d.all+=DEXP[u.g]*l/100;c[u.el]=(c[u.el]||0)+1}}for(const m of MILE)if(d.n>=m[0])d.b[m[1]]=(d.b[m[1]]||0)+m[2];for(const e of ELS)if(c[e]===UNITS.filter(u=>u.el===e).length)d.el[e]=.3;d.c=c;dxC.set(S,d);return d}
function dexUp(S,id){if(!dexCan(S,id))return 0;const l=S.dex[id]||0;if(l)S.dup[id]-=dexNeed(l);S.dex[id]=l+1;S.dexV++;return l?0:DEXD[BY[id].g]}
/* 덱 */
const count=(S,id)=>S.units[id]&&S.units[id].f>=3?2:1;
function synergy(S,deck){const n={},on=deck.filter(Boolean);for(const id of on){const e=BY[id].el;n[e]=(n[e]||0)+count(S,id)}
 const b={},act=[],add=(o)=>{for(const k in o)b[k]=(b[k]||0)+o[k]};
 for(const e in n){const lv=n[e]>=3?2:n[e]>=2?1:0;act.push({el:e,n:n[e],lv});if(lv)add({[EL[e].k]:EL[e].v[lv-1]})}
 const sets=SETS.map((s,i)=>{const miss=s[1].filter(id=>!on.includes(id));if(!miss.length)add(s[2]);return{i,miss,on:!miss.length}});
 return{b,act:act.sort((a,b)=>b.lv-a.lv||b.n-a.n),sets}}
// 별: 신화부터 녹이면 나오는 별가루로 부위에 새긴다. 장비를 바꿔도 남고 끝이 없다
const DUST=[0,0,0,0,0,0,1,4,12,40,120,400],dustOf=g=>(DUST[g.q]||0)*(1+(g.t||0)*.5),starC=n=>Math.ceil(20*Math.pow(1.08,n)),starB=n=>n*lg(1.02);
const gMain=(g,lv,i)=>GEAR[i].w*((g?((g.q*QS+(g.t||0)*.6)*1.1+1+g.l/C.stage)*C.q:0)+lv/C.gDbl*L2);
function stats(S,deck,gear){deck=deck||S.deck[0];gear=gear||S.gear;const y=synergy(S,deck).b,m={atk:0,critd:0,skill:0,inc:0},o={};
 for(let i=0;i<8;i++){m[GEAR[i].m]+=gMain(gear[i],S.glv[i],i)+starB(S.gs?.[i]||0)*GEAR[i].w;const g=gear[i];if(g)for(const [k,v] of g.o)o[k]=(o[k]||0)+v/100}
 const dx=dexB(S),v=k=>(1+(y[k]||0)+(o[k]||0))*(1+(dx.b[k]||0)),aid=deck.reduce((a,id)=>a+(id&&BY[id].kind==='aid'?(S.units[id].f>=2?.26:.18):0),0),full=deck.every(Boolean)?1.2:1;
 const tm=k=>deck.reduce((a,id)=>a+(id?is(id,k):0),0),p=Math.min(.95,.05+S.ab.crit*.0075+(y.crit||0)+tm('tcrit')),cd=ladd(0,lg(.5*v('critd'))+dbl(S.ab.critd)+m.critd),spd=(1+S.ab.spd*.02)*(1+(y.spd||0)+tm('tspd'))*(1+(dx.b.spd||0));
 return{p,cd,spd,atk:dbl(S.ab.atk)+m.atk+lg(v('atk')*(1+(y.all||0))*(1+dx.all)*twB(S)*(1+regB(S)+(S.cb||[]).length*.01)*(1+(dx.b.all||0))*(1+aid)*(1+tm('tatk'))*full*(1+wardB(S))),boss:lg(v('boss')),wide:lg(v('wide')),skill:m.skill+lg(v('skill')+tm('tskill')),inc:dbl(S.ab.gold)+m.inc+lg(v('inc')+tm('tgold')),mat:lg(v('inc')+tm('tgold'))+m.inc*.25,ingm:Math.min(3,v('inc')+tm('tgold')),gauge:1+tm('gauge'),el:Object.fromEntries(ELS.map(e=>[e,lg((1+(o['t_'+e]||0))*(1+(dx.el[e]||0))*(1+deck.reduce((a,id)=>a+(id&&BY[id].el===e?is(id,'tel'):0),0)))])),alone:Object.fromEntries(ELS.map(e=>[e,deck.filter(id=>id&&BY[id].el===e).length<2])),exp:ladd(lg(1-p),lg(p)+cd)}}
function hit(S,id,i,st){const u=BY[id];return lg(4*KIND[u.kind].h*GRADE[u.g].w*u.at*(st.alone[u.el]?1+is(id,'solo'):1))+(S.slot[i]-1)/C.slotDbl*L2+(S.units[id].s-1)*lg(C.starMul)+st.atk+st.el[u.el]+(u.kind==='wide'?st.wide:0)}
const kn=(S,id)=>{const f=S.units[id].f,k=KIND[BY[id].kind];return{n:k.k+(BY[id].kind==='wide'&&f>=2?2:0),b:(BY[id].kind==='boss'&&f>=2?2.1:k.b)*(1+is(id,'big')),dbl:(BY[id].kind==='fast'&&f>=2?.2:0)+is(id,'twice'),pc:(BY[id].kind==='one'&&f>=2?.12:0)+BY[id].cr/100+is(id,'crit'),cd:lg(1+is(id,'critd'))}};
const iv=(id,st)=>KIND[BY[id].kind].t/BY[id].sp/st.spd,cdOf=id=>KIND[BY[id].kind].cd*(1-is(id,'cool'));
// 조건이 붙는 특성의 평균 몫(전투력과 추천 덱 계산용)
const avg=(id,s)=>1+is(id,'open')*(s?.03:.35)+is(id,'exec')*.3+(s?is(id,'rage')*.5:0)+is(id,'combo')*(s?.85:.35)+is(id,'burn')*.8+(s?0:is(id,'splash')*.8)+is(id,'weak')*.5+is(id,'stun')*.3+is(id,'slow')*.12+is(id,'push')*.2;
// 초당 피해. s가 있으면 보스 한 명, 없으면 잡졸 무리
function dps(S,s,deck,gear){deck=deck||S.deck[0];const st=stats(S,deck,gear);let t=NO,up=1;/* 응원 기술(5초 동안 공격 +40%)이 켜져 있는 평균 몫 */for(const id of deck)if(id&&BY[id].kind==='aid')up*=1-Math.min(1,5/cdOf(id));deck.forEach((id,i)=>{if(!id)return;const k=KIND[BY[id].kind],x=kn(S,id),h=hit(S,id,i,st),mu=s?x.b*Math.pow(10,st.boss)*(BY[id].el===taste(s)?1.5:1):1,av=avg(id,s),pc=Math.min(.95,st.p+x.pc),ex=ladd(lg(1-pc),lg(pc)+st.cd+x.cd);
  const n=s?1:Math.min(x.n,2.8);const base=h+ex+lg(mu*n*av*(1+x.dbl)/iv(id,st)),sk=h+ex+st.skill+lg(k.sk/cdOf(id)*mu*(s?1:BY[id].kind==='wide'?2.8:1.4)),fu=h+ex+st.skill+lg(C.full*(S.units[id].f>=3?1.6:1)/C.gauge*st.gauge*mu*(s?1:2));t=ladd(t,ladd(base,ladd(sk,fu)))});return t+lg(1+.4*(1-up))+lg(1+HERO)}
// 주인공은 팀이 내는 피해의 15%를 더 보탠다. 장비가 팀을 키우는 만큼 같이 세진다
const HERO=.15,wardN=S=>(S.wd||[]).reduce((a,m)=>{for(;m;m&=m-1)a++;return a},0),wardB=S=>wardN(S)*.005;
const goldMul=(S,st)=>st.inc+S.deck[0].reduce((a,id)=>a+(id&&BY[id].kind==='gold'?lg(S.units[id].f>=2?1.4:1.25):0),0);
const killRate=(S,s)=>1/(.62+Math.pow(10,Math.min(6,mobHp(s)-dps(S,0))));
// 19레벨부터는 필요한 횟수가 천천히 는다. 기다리는 시간은 길어도 8시간(8시간 타이머 한 개)
/* 솥: 좋은 등급은 드물고, 여는 횟수가 많다. 레벨이 한 번에 여는 개수와 등급을 푼다 */
const potNeed=l=>{const r=25*Math.pow(1.47,Math.min(l,5)-1)*Math.pow(1.7,Math.max(0,Math.min(l,13)-5))*Math.pow(1.25,Math.max(0,Math.min(l,19)-13))*Math.pow(1.12,Math.max(0,Math.min(l,28)-19))*Math.pow(1.25,Math.max(0,l-28));if(l<6)return Math.ceil(r);const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(r))-1));return Math.round(r/p)*p},potMax=l=>{let q=1;while(q<QT&&UL[q+1]<=l)q++;return q},potTime=l=>l<4?0:Math.round(Math.min(720,10*Math.pow(1.6,l-4)))*6e4;
// 솥 타이머: 5분, 1시간, 8시간
const TMK=['tm5','tm60','tm480'],TMM=[5,60,480],tmUse=(S,i,now)=>{if(!S.pot.up||!(S[TMK[i]]>0))return false;S[TMK[i]]--;S.pot.up=Math.max(now,S.pot.up-TMM[i]*6e4);return true};
// 남기지 않게 알아서 쓴다: 큰 것부터, 마지막 한 토막은 작은 것으로
function tmAuto(S,now){const u=[0,0,0];for(let i=2;i>=0;i--)while(S.pot.up&&S[TMK[i]]>0&&S.pot.up-now>=TMM[i]*6e4){tmUse(S,i,now);u[i]++}return u}
const BATCH=[[1,1],[3,2],[5,3],[8,5],[11,10],[15,20],[20,50]],AUTO_AT=1,batchMax=l=>BATCH.filter(b=>b[0]<=l).pop()[1];
const OW=Q.map((_,q)=>Math.pow(.24,q));
function potOdds(l){const f=1+l*.012,n=potMax(l),w=OW.map((v,q)=>q<=n?v*Math.pow(f,q):0),t=w.reduce((a,b)=>a+b,0);return w.map(v=>v/t)}
// 마지막 등급 초월은 솥 두 레벨마다 한 단계씩 끝없이 열린다
const trMax=l=>Math.max(0,Math.floor((l-UL[QT])/2));
const potReady=S=>!S.pot.up&&S.pot.n>=potNeed(S.pot.lv);
function potUp(S,now){if(!potReady(S))return false;S.pot.n-=potNeed(S.pot.lv);const t=potTime(S.pot.lv);if(t)S.pot.up=now+t;else S.pot.lv++;return true}
function potTick(S,now){if(S.pot.up&&now>=S.pot.up){S.pot.up=0;S.pot.lv++;return true}return false}
const cookCost=()=>1;
function cook(S,R){R=R||Math.random;const od=potOdds(S.pot.lv);let x=R(),q=0;while(q<QT&&(x-=od[q])>0)q++;while(!od[q])q--;const n=[0,1,1,1,2,2,2,3,3,3,4,4][q],o=[],used={};while(o.length<n){const k=OK[Math.floor(R()*OK.length)];if(used[k])continue;used[k]=1;o.push([k,Math.round((3+R()*3)*(1+q*QS*.5)*OPT[k][1]*10)/10])}
 let t=0;if(q===QT)for(const m=trMax(S.pot.lv);t<m&&R()<.35;)t++;
 S.pot.n++;S.pot.all++;return{i:Math.floor(R()*8),q,...(t?{t}:{}),l:S.best,o,v:Math.ceil((5+S.pot.lv*1.5)*matAt(S.best)*(1+q*QS*.6))}}
// 헛손질 막기: 한참 동안 더 좋은 장비가 안 나오면 다음은 지금 것보다 좋은 것이 꼭 나온다
const dryMax=S=>40*batchMax(S.pot.lv);
function lucky(S,R){R=R||Math.random;const L=S.gear.map((g,i)=>[g,i]).filter(a=>a[0]).sort((a,b)=>gMain(a[0],0,a[1])/GEAR[a[1]].w-gMain(b[0],0,b[1])/GEAR[b[1]].w),roll=(g,q,t)=>({...g,q,...(t?{t}:{}),l:S.best,o:g.o.map(([k])=>[k,Math.round((3+R()*3)*(1+q*QS*.5)*OPT[k][1]*10)/10]),v:Math.ceil((5+S.pot.lv*1.5)*matAt(S.best)*(1+q*QS*.6))});
 for(const [g] of L)for(const [q,t] of [[g.q,g.t||0],g.q<potMax(S.pot.lv)?[g.q+1,0]:[g.q,Math.min(trMax(S.pot.lv),(g.t||0)+1)]]){let b=null,bd=.0006;for(let i=0;i<12;i++){const c=roll(g,q,t),d=gearDiff(S,c);if(d>bd){bd=d;b=c}}if(b)return b}return null}
const nextBoss=S=>isBoss(S.stage)?S.stage:Math.ceil(S.stage/10)*10;
const power=(S,gear)=>{const b=S.deck[1].some(Boolean)?S.deck[1]:S.deck[0];return (dps(S,0,null,gear)+dps(S,nextBoss(S),b,gear))/2+stats(S,null,gear).inc*.35};
function gearDiff(S,g){const a=S.gear.slice();a[g.i]=g;return power(S,a)-power(S)}
/* 뽑기: 10번마다 희귀 이상, 60번 안에 전설 이상, 300번 안에 신화 */
const POOL=GRADE.map((_,g)=>UNITS.filter(u=>u.g===g).map(u=>u.id));
function pull(S,R){R=R||Math.random;const G=S.ga;G.n++;G.l++;G.m++;let g;if(G.m>=300)g=4;else if(G.l>=60)g=3;else{let x=R()*100;g=0;while(g<4&&(x-=GRADE[g].p)>=0)g++;if(G.n%10===0&&g<1)g=1}
 if(g>=3)G.l=0;if(g>=4)G.m=0;const id=POOL[g][Math.floor(R()*POOL[g].length)],nw=!S.units[id];if(nw)S.units[id]={s:1,n:0,f:1};else{S.units[id].n+=GRADE[g].sh;S.dup[id]=(S.dup[id]||0)+1}return{id,g,nw}}
/* 던전 넷: 보스마다 규칙이 하나 있어 덱을 달리 짜게 한다 */
const DUN={gold:{n:'금화 시장',r:0,rn:'도둑 떼',rt:'시간 안에 다 잡아요',map:'tall_gold',b:4},food:{n:'식재료 창고',r:1,rn:'지키기',rt:'재료를 지켜요',map:'tall_food',b:12},forge:{n:'화산 대장간',r:2,rn:'망치질',rt:'박자에 맞춰 눌러요',map:'tall_forge',b:26},star:{n:'별의 샘',r:4,rn:'면역',rt:'오늘의 맛은 거의 안 통해요',map:'tall_star',b:33}};
const DK=Object.keys(DUN),DOPEN=30,DTIME=45,DFREE=2,dunS=l=>20+l*10,dunHp=l=>bossHp(dunS(l))-(isBoss(dunS(l))&&dunS(l)%100===0?lg(1.6):0);
// 네 던전은 싸우는 법이 다르다: 떼 쓸어 담기, 창고 지키기, 박자 맞춰 내려치기, 별 모아 변신하기.
// 모두 손을 놓아도 굴러가고, 손을 대면 더 잘된다. 이미 이긴 층을 다시 돌 때는 체력을 줄인다
const dunRules=(S,k,l)=>({hp:DK.includes(k)&&l>0&&S.dl[k]===l?.7:1});
// 싸우는 법마다 쉬운 정도가 달라 체력으로 맞춘다. 값은 자동으로만 돌려 예전과 같은 힘에서 이기게 잰 것
const DTUNE={gold:0,food:0,forge:.45,star:.2};
const immune=d=>ELS[d%8];
const dunGet=(S,k,l)=>{const st=stats(S);return k==='gold'?{gold:mobGold(dunS(l))+lg(2500)+goldMul(S,st)}:k==='food'?{ing:80+l*8}:k==='forge'?{iron:Math.round(60*(1+dunS(l)/60))}:{pc:4+Math.floor(l/3)}};
// 싸우지 않고도 이길 게 뻔한지. 규칙 때문에 여유를 넉넉히 둔다
const dunSure=(S,k,l,d)=>{const dk=k!=='gold'&&k!=='food'&&S.deck[1].some(Boolean)?S.deck[1]:S.deck[0],im=immune(d),x=k==='star'?dk.map(i=>i&&BY[i].el===im?null:i):dk;return x.some(Boolean)&&dps(S,dunS(l),x)+lg(DTIME)-.5>=dunHp(l)+DTUNE[k]};
/* 천층 주방: 층마다 정해진 맛이 두 배로 통한다. 한 층 오를 때마다 영구 능력 */
const TWO=40,TWT=30,twS=f=>18+f*5,twEl=f=>ELS[(f*3+(f>>3))%8],twHp=f=>bossHp(twS(f))-(f%10===0?0:lg(1.5)),twB=S=>1+Math.min(50,S.tw||0)*.02+Math.max(0,(S.tw||0)-50)*.01,twGet=f=>f%10===0?{dia:100,tk:10}:{dia:10,pc:2+Math.floor(f/20)};
const elDeck=(S,e,s)=>{const L=Object.keys(S.units).map(i=>[dps(S,s,[i,null,null,null,null])+(BY[i].el===e?L2:0),i]).sort((a,b)=>b[0]-a[0]).slice(0,5).map(a=>a[1]);while(L.length<5)L.push(null);return L};
/* 대왕 손님: 이번 주 손님 한 명, 45초 동안 낸 맛(피해)만큼 별 */
const KGO=60,KGN=1,KGT=45,kgH=w=>HOSTS[(w*7+3)%HOSTS.length],kgW=t=>Math.floor((t+324e5-3456e5)/6048e5),KGS=[-2,-1.5,-1,-.5,0,.5,1,1.6,2.3,3],kgStar=(b,s0)=>KGS.filter(x=>b-bossHp(s0)>=x-1e-9).length;
/* 배달: 덱에 안 쓰는 요리몬이 심부름을 다녀온다. 주문한 맛을 데려가면 두 배까지 */
const TPO=50,TPH=[2,4,8],TPK=[['시장 심부름','ing'],['대장간 심부름','iron'],['별 줍기','pc']],tpEl=(d,i)=>ELS[(d*3+i*5+1)%8];
const tpPick=(S,d)=>{const out=new Set(S.deck.flat().filter(Boolean));for(const t of S.tp||[])if(t)t.u.forEach(i=>out.add(i));return i=>{const e=tpEl(d,i),L=Object.keys(S.units).filter(x=>!out.has(x)).sort((a,b)=>(BY[b].el===e)-(BY[a].el===e)||S.units[a].s-S.units[b].s).slice(0,3);L.forEach(x=>out.add(x));return L}};
// 6등급 때 저장을 12등급으로 옮긴다. 힘이 줄지 않게 올림한다
const Q6=[0,2,3,5,7,9],to12=g=>{if(!g)return g;const t=g.t||0;g.q=Q6[g.q];if(t){g.q=Math.min(QT,9+t);if(t>2)g.t=t-2;else delete g.t}return g};
function mig12(S){if(S.v12)return S;S.v12=1;S.gear=S.gear.map(to12);if(S.pend)to12(S.pend);S.opt.aq=S.opt.aq<9?Q6[S.opt.aq]:99;S.hero=S.hero||{g:0,s:[-1,-1]};S.skin=S.skin||{};S.dust=S.dust||0;S.gs=S.gs||Array(8).fill(0);S.wd=Array(8).fill(0);S.gear.forEach(g=>g&&wear(S,g));return S}
// 옷장: 한 번 얻은 모습은 남는다. 새 모습이면 참
function wear(S,g){const b=1<<g.q;if(S.wd[g.i]&b)return false;S.wd[g.i]|=b;return true}
const X={TMK,TMM,tmUse,tmAuto,QT,QS,UL,DUST,dustOf,starC,starB,wear,wardN,wardB,mig12,HERO,dryMax,lucky,TWO,TWT,twS,twEl,twHp,twB,twGet,elDeck,KGO,KGN,KGT,kgH,kgW,KGS,kgStar,TPO,TPH,TPK,tpEl,tpPick,HG,FC,HOSTS,hostOf,serveStar,RT,regLv,regOf,regB,REGB,booked,tasteDeck,DUN,DK,DOPEN,DTIME,DFREE,dunRules,DTUNE,dunS,dunHp,immune,dunGet,dunSure,L2,NO,ladd,lsub,UNITS,BY,FREE,GRADE,KIND,EL,ELS,TR,tv,trT,is,iv,cdOf,avg,SETS,AB,GEAR,Q,OPT,C,dbl,abCost,abSum,lvCost,ironCost,starCost,formOf,areaTrait,isBoss,mobHp,mobGold,mobCount,bossHp,ingPer,ironPer,taste,fresh,synergy,gMain,stats,hit,kn,dps,goldMul,killRate,potNeed,potMax,potOdds,trMax,cookCost,cook,BATCH,AUTO_AT,batchMax,potTime,potReady,potUp,potTick,matAt,nextBoss,power,gearDiff,pull,POOL,DEXP,DEXD,DEXMAX,dexNeed,MILE,dexCan,dexB,dexUp};
if(typeof module!=='undefined')module.exports=X;else root.NK=X;
})(typeof window!=='undefined'?window:globalThis);
