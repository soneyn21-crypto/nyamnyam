// 친구 초대 창과 로비 단추. 규칙과 보상은 sys-core.js 의 INVITE 한 곳에 있다.
// 초대 링크(#invite=번호)로 처음 들어오면 환영 선물이 우편함에 온다. 고마워 코드는 링크가 아니라 글로 보낸다:
// 카카오톡 안에서 열린 화면은 저장이 따로라, 링크로 받으면 하던 게임에 들어가지 않기 때문이다.
(()=>{
 const S=window.nyamSys;if(!S?.inviteInfo)return;
 const I={t:'art/ui/icon-ticket.webp',e:'art/ui/icon-summon.webp',g:'art/ui/icon-coin.webp'};
 const words=r=>[r.tickets&&['뽑기권',r.tickets+'장',I.t],r.eventTickets&&['소환권',r.eventTickets+'장',I.e],r.gold&&['골드',r.gold.toLocaleString('ko-KR'),I.g]].filter(Boolean);
 const link=()=>location.origin+location.pathname+'#invite='+S.inviteInfo().me;
 // 링크로 들어온 사람: 조용히 우편함에 넣는다. 첫 전투 안내를 가리지 않는다.
 const came=/[#&]invite=([A-Za-z0-9]{6})\b/.exec(location.hash);
 if(came){const r=S.inviteAccept(came[1]);history.replaceState(null,'',location.pathname+location.search);if(r==='ok')dispatchEvent(new CustomEvent('nyam-invited'))}
 async function send(text,button,done){
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text});return}}catch(e){if(e?.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';(button.getRootNode().host?.closest('dialog')||document.body).append(t);t.select();document.execCommand('copy');t.remove()}
  const was=button.textContent;button.textContent=done;setTimeout(()=>{if(button.isConnected)button.textContent=was},1600);
 }
 const CSS=`
 :host{display:block;height:100%}*{box-sizing:border-box;margin:0}
 .box{position:relative;display:grid;grid-template:"head head" auto "side list" minmax(0,1fr) "code code" auto/minmax(0,5fr) minmax(0,8fr);gap:clamp(6px,2dvh,12px) 16px;height:100%;padding:clamp(10px,3dvh,20px) clamp(14px,2.4vw,26px);border-radius:18px;
  background:radial-gradient(circle at 22% 50%,#4b3f94 0,#2a2760 42%,#181a3f 100%);border:3px solid #e2b866;box-shadow:inset 0 0 0 2px #6b4a1e,0 12px 40px #000a;color:#fff6df;font:clamp(13px,4dvh,19px)/1.2 Kitchen,sans-serif;word-break:keep-all}
 .head{grid-area:head;text-align:center;font-size:1.45em;color:#ffe39b;text-shadow:0 2px 2px #0008;white-space:nowrap}
 .side{grid-area:side;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto auto;gap:clamp(4px,1.4dvh,8px);justify-items:center;text-align:center}
 .side img{height:100%;min-height:0;max-width:100%;object-fit:contain;filter:drop-shadow(0 6px 8px #0008)}
 .count{white-space:nowrap}.count b{font-weight:400;color:#ffe39b;font-size:1.25em}
 .list{grid-area:list;min-height:0;display:grid;gap:clamp(4px,1.3dvh,8px);align-content:center}
 .row{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px;padding:clamp(3px,1dvh,7px) 12px;border-radius:12px;background:#0f1130b8;box-shadow:inset 0 0 0 1.5px #7d73c9;white-space:nowrap}
 .row.got{box-shadow:inset 0 0 0 1.5px #7fd6a0}.row>span{color:#cfc8f2;font-size:.9em}
 .goods{display:flex;gap:12px;align-items:center;justify-content:flex-end;min-width:0}.goods i{font-style:normal;display:flex;align-items:center;gap:4px;color:#ffe39b}
 .goods img{width:clamp(18px,5.4dvh,28px);aspect-ratio:1;object-fit:contain}
 .code{grid-area:code;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}
 .code input{all:unset;box-sizing:border-box;width:100%;height:clamp(40px,11.5dvh,52px);padding:0 14px;border-radius:12px;background:#fff6df;color:#2a2148;font:inherit;letter-spacing:.04em;text-transform:uppercase;box-shadow:inset 0 2px 4px #0005}
 .code input::placeholder{color:#8d84a8;letter-spacing:0;text-transform:none}
 .say{grid-column:1/-1;min-height:1.2em;text-align:center;font-size:.86em;color:#cfc8f2;white-space:nowrap}.say.bad{color:#ffb4a6}.say.good{color:#a6f0bf}
 button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;height:clamp(40px,11.5dvh,52px);padding:0 6px;min-width:6.4em;color:#fff;text-align:center;text-shadow:0 2px 2px #0009;white-space:nowrap;-webkit-tap-highlight-color:transparent;border:12px solid transparent}
 button.teal{border-image:url(art/ui3/btn_teal.webp) 60 fill/12px stretch}button.gold{border-image:url(art/ui3/btn_summon.webp) 50 fill/12px stretch}
 .side button{width:100%}
 button:active{translate:0 2px}button:focus-visible{outline:2px solid #fff4ae;border-radius:10px}
 .x{all:unset;position:absolute;top:8px;right:8px;width:44px;height:44px;min-width:0;border:0;cursor:pointer;background:url(art/kitchen/exit.webp) center/38px no-repeat}
 @media(orientation:portrait) and (min-height:600px){.box{font-size:16px;grid-template:"head" auto "side" minmax(0,1fr) "list" auto "code" auto/minmax(0,1fr)}}
 @media(max-width:700px) and (orientation:landscape){.box{font-size:13px}}`;
 function open(){
  if(document.querySelector('dialog.nyInvite'))return null;
  const d=document.createElement('dialog');d.className='nyInvite';d.setAttribute('aria-label','친구 초대');
  const tall=innerHeight>innerWidth;
  for(const [k,v] of Object.entries({position:'fixed',inset:'0',margin:'auto',padding:'0',border:'0',background:'none',overflow:'visible','max-width':'none','max-height':'none','box-sizing':'border-box',
   width:tall?'min(92vw,430px)':'min(90vw,740px)',height:tall?'min(80dvh,600px)':'min(90dvh,440px)'}))d.style.setProperty(k,v,'important');
  const host=document.createElement('div');host.style.setProperty('height','100%','important');host.style.setProperty('display','block','important');d.append(host);
  const r=host.attachShadow({mode:'open'}),make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const box=make('section','box'),side=make('div','side'),list=make('div','list'),code=make('div','code'),say=make('p','say'),x=make('button','x');
  const style=make('style','',CSS),pic=new Image();pic.alt='';pic.src='art/kitchen/friends.webp';
  const count=make('p','count'),share=make('button','gold','초대 링크 보내기'),input=make('input'),take=make('button','teal','받기');
  share.type=take.type=x.type='button';x.setAttribute('aria-label','닫기');input.placeholder='고마워 코드 넣기';input.setAttribute('aria-label','고마워 코드');input.autocomplete='off';input.spellcheck=false;input.maxLength=24;
  side.append(pic,count,share);code.append(input,take,say);box.append(make('header','head','친구 초대'),side,list,code,x);r.append(style,box);
  const goods=rw=>{const g=make('div','goods');for(const [name,n,src] of words(rw)){const i=make('i'),p=new Image();p.alt=name;p.src=src;i.append(p,n);g.append(i)}return g};
  const paint=()=>{
   const v=S.inviteInfo(),R=v.rules;count.replaceChildren('초대한 친구 ',make('b','',String(v.friends)),' / '+R.max);
   list.replaceChildren();
   for(const [label,rw,got] of [['친구 선물',R.welcome,false],['내 선물 · 1명마다',R.friend,false],...Object.entries(R.bonus).map(([n,rw])=>[n+'명 채우면',rw,v.friends>=n])]){const row=make('div','row'+(got?' got':''));row.append(make('span','',label),goods(rw));list.append(row)}
   if(v.thanks){const b=make('button','gold','고마워 코드 보내기');b.type='button';b.onclick=()=>send('냠냠디펜스 고마워 코드: '+v.thanks+'\n친구 초대 창에 넣으면 선물을 받아!',b,'복사했어요');const row=make('div','row');row.style.gridTemplateColumns='minmax(0,1fr) auto';row.append(make('span','','초대해 준 친구에게'),b);b.style.height='clamp(34px,10dvh,46px)';list.append(row)}
   else if(v.by){const row=make('div','row');row.style.gridTemplateColumns='1fr';row.append(make('span','',v.goalText+'을 깨면 친구에게 보낼 고마워 코드가 나와요'));list.append(row)}
   if(!say.textContent)say.textContent='친구가 '+v.goalText+'을 깨고 보내 준 코드를 넣어요';
  };
  share.onclick=()=>send('냠냠디펜스 같이 하자! 이 링크로 시작하면 뽑기권 '+S.inviteInfo().rules.welcome.tickets+'장을 받아.\n'+link(),share,'복사했어요');
  const redeem=()=>{const out=S.inviteRedeem(input.value);if(out.why){say.className='say bad';say.textContent=out.why;return}
   input.value='';say.className='say good';say.textContent='친구 '+out.n+'명째! 선물을 받았어요';paint();
   const parts=out.got.flatMap(words).map(w=>w[0]+' '+w[1]);window.rewardShow?.({parts,tier:2,count:parts.length,target:'보상 +',type:'once'})};
  take.onclick=redeem;input.onkeydown=e=>{if(e.key==='Enter')redeem()};
  x.onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();
  paint();document.body.append(d);d.showModal();share.blur();return d;
 }
 // 로비 오른쪽 위, 패스 훈장 옆.
 function badge(){
  const row=document.querySelector('#playMenu .passAwards');if(!row||row.querySelector('.inviteAward'))return;
  const b=document.createElement('button');b.type='button';b.className='passAward inviteAward';
  const pic=new Image();pic.className='passEmblem';pic.alt='';pic.src='art/kitchen/friends.webp';const name=document.createElement('span');name.className='passRibbon';name.textContent='친구 초대';
  b.append(pic,name);b.onclick=open;row.prepend(b);
 }
 badge();new MutationObserver(badge).observe(document.getElementById('playMenu')||document.body,{childList:true,subtree:true});
 window.nyamInvite={open,link};
})();
