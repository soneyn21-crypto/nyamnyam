// 성장 창과 로비 단추: 주방(골드로 올림) · 손맛(출전해서 이기면 오름) · 족보 숙련(족보를 만들면 오름).
// 규칙과 숫자는 sys-core.js 의 GROW 한 곳에 있다. 여기는 보여 주고 누르는 일만 한다.
(()=>{
 const S=window.nyamSys;if(!S?.growInfo)return;
 const PIC={oven:'art/tools/burner.webp',knife:'art/kitchen/knife.webp',pantry:'art/kitchen/basket.webp'};
 const num=n=>n.toLocaleString('ko-KR'),pct=n=>(Math.round(n*100)/100)+'';
 const CSS=`
 :host{display:block;height:100%}*{box-sizing:border-box;margin:0}
 .box{position:relative;display:grid;grid-template-rows:auto auto minmax(0,1fr);gap:clamp(5px,1.8dvh,10px);height:100%;padding:clamp(10px,3dvh,18px) clamp(14px,2.4vw,24px);border-radius:18px;
  background:radial-gradient(circle at 30% 30%,#4b3f94 0,#2a2760 45%,#181a3f 100%);border:3px solid #e2b866;box-shadow:inset 0 0 0 2px #6b4a1e,0 12px 40px #000a;color:#fff6df;font:clamp(13px,3.9dvh,18px)/1.2 Kitchen,sans-serif;word-break:keep-all}
 .head{text-align:center;font-size:1.45em;color:#ffe39b;text-shadow:0 2px 2px #0008;white-space:nowrap}
 .tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding-right:0}
 .tabs button{height:clamp(34px,9.6dvh,44px);border-radius:12px;background:#0f1130b8;box-shadow:inset 0 0 0 1.5px #7d73c9;color:#cfc8f2}
 .tabs button[aria-selected=true]{background:linear-gradient(#f6d27a,#c98a2b);color:#3a2408;text-shadow:none;box-shadow:inset 0 0 0 1.5px #fff1b8,0 2px 0 #6b4a1e}
 .pane{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;display:grid;gap:clamp(5px,1.6dvh,9px);align-content:start}
 .pane::-webkit-scrollbar{display:none}
 .note{text-align:center;color:#cfc8f2;font-size:.86em;white-space:nowrap}
 .note b{font-weight:400;color:#ffe39b}
 .tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-self:center}
 .tool{display:grid;justify-items:center;gap:clamp(3px,1.1dvh,7px);padding:clamp(6px,2dvh,12px) 8px;border-radius:14px;background:#0f1130b8;box-shadow:inset 0 0 0 1.5px #7d73c9;text-align:center;min-width:0}
 .tool img{height:clamp(44px,17dvh,84px);aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 4px 5px #0008)}
 .tool h3{font:inherit;font-size:1.1em;color:#ffe39b;white-space:nowrap}.tool h3 i{font-style:normal;color:#fff6df;font-size:.82em;margin-left:6px}
 .tool p{font-size:.86em;color:#cfc8f2;white-space:nowrap}.tool p b{font-weight:400;color:#a6f0bf}
 .buy.wait{font-size:.78em;white-space:nowrap;letter-spacing:-.02em}
 .cost{display:flex;align-items:center;justify-content:center;gap:5px}.cost img{width:1.15em;height:1.15em;filter:none}
 .grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
 .unit{display:grid;justify-items:center;gap:3px;padding:6px 4px;border-radius:12px;background:#0f1130b8;box-shadow:inset 0 0 0 1.5px #7d73c9;min-width:0;text-align:center}
 .unit .art{width:min(100%,clamp(40px,15dvh,72px));aspect-ratio:1}.unit .art>*{width:100%!important;height:100%!important;display:block!important}
 .unit b{font-weight:400;font-size:.8em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .unit i{font-style:normal;font-size:.8em;color:#ffe39b;white-space:nowrap}
 .bar{width:100%;height:6px;border-radius:3px;background:#0008;overflow:hidden}.bar u{display:block;height:100%;background:linear-gradient(90deg,#7fd6a0,#d7f58a);border-radius:3px}
 .ranks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 8px}
 .rank{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px;padding:clamp(3px,1dvh,6px) 10px;border-radius:10px;background:#0f1130b8;box-shadow:inset 0 0 0 1.5px #7d73c9;white-space:nowrap}
 .rank b{font-weight:400;overflow:hidden;text-overflow:ellipsis}.rank i{font-style:normal;color:#ffe39b;font-size:.86em}.rank .bar{grid-column:1/-1}
 .rank.full,.unit.full{box-shadow:inset 0 0 0 1.5px #e2b866}
 button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;text-align:center;white-space:nowrap;-webkit-tap-highlight-color:transparent}
 .buy{width:100%;height:clamp(38px,11dvh,50px);color:#fff;text-shadow:0 2px 2px #0009;border:12px solid transparent;border-image:url(art/ui3/btn_summon.webp) 50 fill/12px stretch}
 .buy[disabled]{filter:grayscale(1) brightness(.75);cursor:default}.buy:not([disabled]):active{translate:0 2px}
 button:focus-visible{outline:2px solid #fff4ae;border-radius:10px}
 .x{position:absolute;top:8px;right:8px;width:44px;height:44px;background:url(art/kitchen/exit.webp) center/38px no-repeat}
 @media(orientation:portrait) and (min-height:600px){.box{font-size:15px}.tools{grid-template-columns:minmax(0,1fr)}.tool{grid-template-columns:auto minmax(0,1fr);grid-template-areas:"pic name" "pic text" "buy buy";justify-items:start;text-align:left;column-gap:12px}.tool img{grid-area:pic;height:64px}.tool .buy{grid-area:buy}.grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ranks{grid-template-columns:repeat(2,minmax(0,1fr))}.note{white-space:normal}}
 @media(max-width:700px) and (orientation:landscape){.box{font-size:12.5px}}`;
 let last='kitchen';
 function open(tab){
  const old=document.querySelector('dialog.nyGrow');if(old){if(old.open)return null;old.remove()}
  const d=document.createElement('dialog');d.className='nyGrow';d.setAttribute('aria-label','성장');
  const tall=innerHeight>innerWidth;
  for(const [k,v] of Object.entries({position:'fixed',inset:'0',margin:'auto',padding:'0',border:'0',background:'none',overflow:'visible','max-width':'none','max-height':'none','box-sizing':'border-box',
   width:tall?'min(94vw,440px)':'min(92vw,780px)',height:tall?'min(84dvh,640px)':'min(92dvh,460px)'}))d.style.setProperty(k,v,'important');
  const host=document.createElement('div');host.style.setProperty('height','100%','important');host.style.setProperty('display','block','important');d.append(host);
  const r=host.attachShadow({mode:'open'}),make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const box=make('section','box'),tabs=make('div','tabs'),pane=make('div','pane'),x=make('button','x');x.type='button';x.setAttribute('aria-label','닫기');tabs.setAttribute('role','tablist');
  box.append(make('header','head','성장'),tabs,pane,x);r.append(make('style','',CSS),box);
  const bar=(n,prev,next)=>{const b=make('div','bar'),u=make('u');u.style.width=(next==null?100:Math.max(0,Math.min(100,(n-prev)/(next-prev)*100)))+'%';b.append(u);return b};
  const name=id=>{const u=S.byId[id];try{return window.series53?.cards.get(window.series53.byUnit.get(id))?.u?.name||window.foodMonsterName?.(u.art||id,3)||u.name}catch{return u?.name||''}};
  const views={
   kitchen(v){
    const note=make('p','note');note.append('스테이지를 깰수록 더 높이 열려요 · 가진 골드 ',make('b','',num(v.gold)));
    const row=make('div','tools');
    for(const k of v.kitchen){
     const c=make('div','tool'),pic=new Image();pic.alt='';pic.src=PIC[k.id];
     const h=make('h3','',k.name);h.append(' ',make('i','','Lv.'+k.lv+(k.lv>=k.max?' 최대':' / '+k.max)));
     const p=make('p');p.append(k.text+' +'+pct(k.now)+k.unit);if(k.next!=null)p.append(' → ',make('b','','+'+pct(k.next)+k.unit));
     const b=make('button','buy');b.type='button';
     if(k.cost){const c2=make('span','cost'),g=new Image();g.alt='골드';g.src='art/ui/icon-coin.webp';c2.append(g,num(k.cost));b.append(c2);b.disabled=v.gold<k.cost;b.setAttribute('aria-label',k.name+' 강화, 골드 '+num(k.cost));
      b.onclick=()=>{const out=S.kitchenUp(k.id);if(out.ok){window.combatAudio?.ui?.('../s/level_up.mp3',.6);try{if(document.getElementById('arrivalHaptic')?.checked!==false)setTimeout(()=>navigator.vibrate?.([35,40,70]),0)}catch{}paint();c.animate?.([{filter:'brightness(2.2)'},{filter:'brightness(1)'}],420)}else{note.textContent=out.why}}}
     else{b.textContent=k.wait?k.wait+'단계 더 깨면 열려요':'최대';b.disabled=true;if(k.wait)b.classList.add('wait')}
     c.append(pic,h,p,b);row.append(c)}
    pane.append(note,row);
   },
   mastery(v){
    const note=make('p','note');note.append('출전해서 이기면 올라요 · 단계마다 그 요리몬 공격 ',make('b','','+'+pct(v.masteryPer)+'%'));pane.append(note);
    if(!v.units.length){pane.append(make('p','note','편성에 요리몬을 올리면 여기에 나와요'));return}
    const g=make('div','grid');
    for(const u of v.units){const c=make('div','unit'+(u.lv>=u.max?' full':'')),a=make('div','art');try{a.innerHTML=window.art53?.draw(u.id,S.byId[u.id].star)||''}catch{}
     c.append(a,make('b','',name(u.id)),make('i','','손맛 '+u.lv+(u.next!=null?' · '+u.n+'/'+u.next:' · 최대')),bar(u.n,u.prev,u.next));g.append(c)}
    pane.append(g);
   },
   rank(v){
    const made=v.ranks.filter(k=>k.n>0).length,sum=v.ranks.reduce((n,k)=>n+k.lv,0),top=v.ranks.reduce((n,k)=>n+k.max,0);const note=make('p','note');note.append('전투에서 족보를 만들면 올라요 · 만들어 본 족보 ',make('b','',made+'/'+v.ranks.length),' · 숙련 ',make('b','',sum+'/'+top),' · 모든 공격 ',make('b','','+'+pct(v.rankBonus)+'%'));pane.append(note);
    const g=make('div','ranks');
    for(const k of [...v.ranks].sort((a,b)=>a.grade-b.grade)){const c=make('div','rank'+(k.lv>=k.max?' full':''));c.append(make('b','',k.name),make('i','',k.n>0?'숙련 '+k.lv+(k.next!=null?' · '+k.n+'/'+k.next:' · 최대'):'아직 못 만든 족보'),bar(k.n,k.prev,k.next));g.append(c)}
    pane.append(g);
   }};
  const labels=[['kitchen','주방'],['mastery','손맛'],['rank','족보 숙련']];
  function paint(){
   const v=S.growInfo();tabs.replaceChildren();pane.replaceChildren();
   for(const [id,label] of labels){const b=make('button','',label);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(id===last));b.onclick=()=>{last=id;paint();pane.scrollTop=0};tabs.append(b)}
   views[last](v);badge();
  }
  if(tab&&views[tab])last=tab;
  x.onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>{d.remove();badge()};
  paint();document.body.append(d);d.showModal();return d;
 }
 // 로비 오른쪽 위, 패스 훈장 옆. 올릴 수 있는 주방 도구가 있으면 점을 켠다.
 function badge(){
  const row=document.querySelector('#playMenu .passAwards');if(!row)return;
  let b=row.querySelector('.growAward');
  if(!b){b=document.createElement('button');b.type='button';b.className='passAward growAward';
   const pic=new Image();pic.className='passEmblem';pic.alt='';pic.src='art/kitchen/glove.webp';const name=document.createElement('span');name.className='passRibbon';name.textContent='성장';
   b.append(pic,name);b.onclick=()=>open();row.prepend(b)}
  let can=false;try{can=S.growInfo().canBuy}catch{}
  if(b.dataset.dot!==String(can))b.dataset.dot=String(can);
 }
 const css=document.createElement('style');css.textContent='#playMenu .passAwards .growAward{position:relative}#playMenu .passAwards .growAward[data-dot=true]::after{content:"";position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#ff5a4a;box-shadow:0 0 0 2px #fff6df}';document.head.append(css);
 badge();new MutationObserver(badge).observe(document.getElementById('playMenu')||document.body,{childList:true,subtree:true});
 window.stdWallet?.on?.(badge);
 window.nyamGrow={open};
})();
