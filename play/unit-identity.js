// Authored ranges, then stable variation by recipe ID. Never consume game RNG.
(()=>{
 const styles={
  noodle:[.29,.55,74,4,0,0,3,.06,1.55,480],
  roast:[1.08,1.54,62,0,0,0,1,.20,2.1,270],
  soup:[.84,1.26,68,0,.13,0,1,.06,1.5,240],
  fish:[.36,.63,78,0,0,3,2,.08,1.6,530],
  monster:[1.25,1.60,82,0,.17,0,1,.12,2,310],
  insect:[.25,.36,60,0,0,0,4,.07,1.45,590],
  sweet:[.50,.91,70,0,0,0,2,.05,1.45,345],
  volley:[.28,.51,61,0,0,1,2,.09,1.65,530],
  mortar:[.83,1.24,66,0,.10,0,1,.07,1.7,260],
  heavy:[.89,1.31,81,0,0,0,1,.16,1.95,330],
  pulse:[.53,.94,68,0,0,0,1,.08,1.72,405]
 };
 const overrides={
  ramen:{interval:.32,chain:6,hits:3},steak:{interval:1.44,crit:.24,multiplier:2.2},
  gDragon:{interval:1.6,radius:.19},tunaRose:{interval:.38,pierce:5},
  salmonSushi:{interval:.39,pierce:4},friedEgg:{interval:.25,hits:3}
 };
 function style(r){
  const name=r.name+' '+r.id;
  // Match the final-form breath entries in the motion catalog, including aliases.
  if(['ex46','garlicShrimp','squidFry','lemonFish','grilledFish','pantry25'].includes(r.id))return 'monster';
  if(r.id==='honeyRiceCake')return 'insect';
  if(/용왕|드래곤|흑룡|괴수|해태|dragon|wyvern/i.test(name))return 'monster';
  if(/곤충|꿀벌|사마귀|풍뎅|나비|beetle/i.test(name))return 'insect';
  if(/라면|국수|우동|면발|파스타|누들|냉면|ramen/i.test(name))return 'noodle';
  if(/스프|수프|찌개|스튜|전골|탕$|국밥|육수|국 |탕 |stew|soup/i.test(name))return 'soup';
  if(/초밥|생선|참치|연어|고등어|회 |사시미|sushi/i.test(name))return 'fish';
  if(/스테이크|갈비|오리구이|바베큐|고기|삼겹|햄버거|돈까스|wagyu|steak/i.test(name))return 'roast';
  if(/케이크|초콜릿|마카롱|푸딩|아이스|젤리|빙수|과자|타르트|와플|쿠키|디저트|크림|사탕|블리니/.test(name))return 'sweet';
  return ({속사:'volley',보스:'heavy',광역:'mortar'})[r.role]||'pulse';
 }
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const round=x=>Math.round(x*100)/100;
 function attach(r){
  if(!r||r.profile)return r;
  const kind=style(r);
  const [lo,hi,reach,chain,radius,pierce,hits,crit,multiplier,velocity]=styles[kind];
  let h=2166136261;
  for(const c of r.id)h=Math.imul(h^c.charCodeAt(0),16777619);
  const roll=n=>{h=Math.imul(h^(h>>>16),0x45d9f3b);return (h>>>0)%n};
  const area=radius||(r.role==='광역'||r.skill==='area'||r.skill==='zone'?.09:0);
  const p={
   kind,interval:round(lo+roll(101)*(hi-lo)/100),
   range:clamp(reach+roll(13)-6,52,87),
   chain:chain?chain+roll(3):r.skill==='chain'?1+roll(4):0,
   radius:area?round(area+.01*(roll(5)-2)):0,
   pierce:pierce?pierce+roll(3):r.skill==='pierce'?1+roll(3):0,
   hits:hits===1?1:hits+roll(2),crit:round(crit+roll(5)*.01),
   multiplier:round(multiplier+roll(7)*.04),velocity:velocity+5*(roll(17)-8),
   ...overrides[r.id]
  };
  // A secondary point counts as 0.22 of focused damage. Cap the measured
  // reference pack at six neighbours. Grade growth is applied by attackPower.
  p.targets=p.radius?(r.role==='광역'?11:4):0;
  p.splash=r.role==='광역'?.43:.22;
  const extra=Math.min(6,p.targets)*p.splash+(p.chain?.80:0)+(p.pierce?.6:0);
  const direct=r.skill==='burst'?.15:p.kind==='insect'?.12:0;
  const budget=r.id.startsWith('raw')?30:52;
  p.power=round(budget*(.95+roll(11)*.01)*p.interval/(1+direct+.22*extra));
  // The new recipes already spend 5.6% on their signature. Keep the single
  // target budget close to the old mean and limit the six-neighbour premium.
  if(r.highGrade){
   p.secondaryScale=extra?Math.min(1,.82/extra):1;
   const focused=extra?43+roll(13)*.1:44.2+roll(6)*.1;
   p.power=round(focused*p.interval);
  }
  if(r.id.startsWith('raw')){p.crit=0;p.multiplier=1}
  p.hit=p.power/p.hits;
  r.profile=Object.freeze(p);
  return r;
 }
 function spread(s,u,r,origin,targets,power,hit){
  const p=r.profile;
  if(!p)return;
  if(p.kind==='sweet'&&origin.hp>0)applyUnitSlow(origin,.48);
  if(p.kind==='insect'&&origin.hp>0){
   origin.burnOwner=u.uid;origin.burnUntil=s.time+p.interval;
   origin.burnDps=power*.12/p.interval;
  }
  if(p.kind==='soup'){
   s.zones??=[];
   s.zones=s.zones.filter(z=>z.key!==u.uid);
   s.zones.push({key:u.uid,d:origin.d,radius:p.radius,until:s.time+p.interval});
  }
  if(!p.targets&&!p.chain&&!p.pierce)return;
  const alive=targets.filter(e=>e!==origin&&e.hp>0);
  const deal=(e,k,from,type)=>hit(e,unitStrikeDamage(s,u,r,e,power,k*(p.secondaryScale??1)),from,type);
  if(p.targets){
   let n=0;
   for(const e of alive)if(pathGap(e.d,origin.d)<=p.radius){
    deal(e,p.splash,origin,'splash');if(++n>=p.targets)break;
   }
  }
  if(p.chain){
   const pool=alive.slice();let from=origin;
   for(let n=0;n<p.chain;n++){
    let best=-1,d=.16;
    for(let j=0;j<pool.length;j++){
     const gap=pathGap(pool[j].d,from.d);
     if(pool[j].hp>0&&gap<d){best=j;d=gap}
    }
    if(best<0)break;
    const e=pool.splice(best,1)[0];deal(e,.8/p.chain,from,'chain');from=e;
   }
  }
  if(p.pierce){
   const delta=e=>(e.d-origin.d+1)%1;
   const line=alive.filter(e=>e.hp>0&&delta(e)<.14).sort((a,b)=>delta(a)-delta(b));
   for(const e of line.slice(0,p.pierce))deal(e,.6/p.pierce,origin,'chain');
  }
 }
 function bars(r,u){
  if(!r.profile||r.highGrade)return '';
  const p=r.profile,period=u?unitInterval(r,player,u):p.interval;
  const values=[['◷','공속',round(1/period),4],['✦','1타',round((u?attackPower(u):p.power)/p.hits),90*(u?unitGradeFactor(u.grade):1)],['↝','연쇄',p.chain,6],['◎','광역',Math.round(p.radius*100),20],['⌖','거리',p.range,90]];
  return '<div class="identityMeters">'+values.map(([icon,label,x,max])=>
   '<span title="'+label+' '+x+'"><b>'+icon+' '+label+'</b><i style="--fill:'+Math.min(100,x/max*100)+'%"></i>'+x+'</span>').join('')+'</div>';
 }
 globalThis.unitIdentity={attach,spread,bars};
})();
