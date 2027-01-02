import {rooms} from './rooms.js?v=race1'
const staticHost=!/^(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(location.hostname)
const leagueStyle=`:host{display:flex;flex-direction:column;font:clamp(13px,3.6dvh,19px)/1.25 Kitchen,sans-serif;text-align:center}
*{box-sizing:border-box}
header,nav,.row{display:flex;align-items:center;justify-content:space-between;gap:5px}
header{background:linear-gradient(#337869,#103633);padding:5px 12px;border-bottom:2px solid #d8ae59;min-height:40px}
nav{padding:5px;background:#412636}
nav[hidden]{display:none}
button,input{font:inherit;border:1px solid #ffdf94;border-radius:10px;background:linear-gradient(#fff0bf,#e4ad50);color:#3a1d14;padding:6px;min-height:34px;cursor:pointer;min-width:0;flex:1;box-shadow:inset 0 -3px #71401c40}
header button{flex:none;width:auto;min-width:34px}
button:active{transform:translateY(1px)}
button:disabled{background:#23635c;color:white;cursor:default}
img{width:2.4em;vertical-align:middle}
nav img{width:1.6em;margin-right:3px}
nav button{display:flex;align-items:center;justify-content:center;height:clamp(34px,10dvh,58px);white-space:nowrap}nav button img{height:1.6em;object-fit:contain}
main{flex:1;min-height:0;overflow:auto;padding:6px 2%;background:radial-gradient(ellipse at top,#3b3456,#111c30)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(28%,1fr));gap:8px}
article,.row{background:#302738;border:1px solid #826040;padding:7px;border-radius:12px;margin-bottom:5px}
article{display:flex;flex-direction:column;gap:5px;align-items:center;background:linear-gradient(#493545,#211d30)}
article .row{width:100%;padding:0;border:none;background:none;margin:0}
article button{flex:auto;width:100%}
.row button:not(:first-child):last-child:not(:only-child){max-width:45%}
b,strong{font-size:1.13em;color:#ffda86}
small,footer{color:#bddedb;font-size:.9em}
footer{padding:3px}
meter{display:block;width:96%;height:12px}
.lane{position:relative;border-radius:8px;width:100%;height:15dvh;background:linear-gradient(#507b48,#bfa067);overflow:hidden}
.lane img{position:absolute;left:0;top:0;height:100%;width:30%;object-fit:contain}
.lane i~img{left:auto;width:17%;animation:march .6s infinite alternate}
@keyframes march{to{transform:translate(-4px,3px)}}
.boss{height:19dvh;width:auto}
@media(max-height:380px){article,.row{padding:4px;gap:3px}nav{padding:3px}button{padding:3px}footer{font-size:11px}}
.lane i.squad{background:none}
.lane .squad>span,.lane .squad img{display:block;width:100%;height:100%;object-fit:contain}
.lane i{position:absolute;height:100%;aspect-ratio:1;top:0;left:0;background:url(art/arena/chickenCurry.webp) center top/100% 300% no-repeat}
main>.row:first-child [data-op=leave]{flex:none;padding-inline:14px;background:#67313d;color:#fff1dc}
[data-op=play]:disabled{background:#494050;color:#dbcfc4;border-color:#90725a}
[data-op=play]:last-child:not(:disabled){background:linear-gradient(#82daba,#257569);color:white;text-shadow:0 1px 2px #193442}
@media(max-height:340px){.lane{height:12dvh}main{padding-block:3px}}
@media(max-height:345px){
 nav[hidden]+main .lane{height:10dvh}
 nav[hidden]+main .row{padding:2px;margin-bottom:3px}
 nav[hidden]+main article{gap:1px}
 nav[hidden]+main small{font-size:11px}
 nav[hidden]+main .row:first-child button{min-height:28px}
}
:host{background:linear-gradient(#100c22bb,#190f25ef),url(map2-1.webp) center/cover}
header{background:linear-gradient(#5aab8d,#165a50 43%,#0d342f);box-shadow:inset 0 2px #aff4c5}
main{background:transparent}
button{background:linear-gradient(#fff7df,#fbe6af 48%,#efc37b 51%,#cc8847);border-color:#f8cd84;box-shadow:inset 0 1px #fff,0 2px #723910,0 3px 4px #160c20a6;transition:filter .15s,translate .15s}
button:enabled:hover{filter:brightness(1.1)}
button:enabled:active{translate:0 2px}
[data-op=queue],[data-op=campaign]{background:linear-gradient(#ffde88,#ffb423 45%,#ec820f 52%,#ad4c06);color:#391a0a;text-shadow:0 1px #ffef95}
[data-op=queue][data-x=coop],button[data-op=tab]:disabled{background:linear-gradient(#46bfa7,#146f66 55%,#0b403e);color:white;text-shadow:0 2px #113338}
article{border-color:#cf9651;box-shadow:inset 0 0 0 2px #25112a,inset 0 1px 10px #ffd58833}
nav img{filter:drop-shadow(0 1px 1px #42101788)}
main>.row:has([data-op=form]){padding:0;background:none;border:0}
[data-op=form],[data-op=account]{background:linear-gradient(#594768,#2a213a);color:#ffdda2;border-color:#af8457;min-height:28px;padding:2px}
@media(max-height:380px){main>.row:has([data-op=queue]){padding:0;border:0}nav:not([hidden])+main small:last-child:not(article small){display:none}}
[data-op=play] img,[data-op=queue] img{width:1.25em;vertical-align:middle;margin-right:.16em;filter:drop-shadow(0 1px 1px #48162666)}
[data-op=play] img{float:left;width:clamp(22px,6dvh,38px)}
@media(max-width:640px){[data-op=play] img{width:19px}}
.trophies article{position:relative;isolation:isolate;overflow:hidden;justify-content:center;background:radial-gradient(ellipse at 6% 30%,#8b4823,#392234 55%,#22162a)}
.trophies article+article{background:radial-gradient(ellipse at 6% 30%,#246474,#202242 55%,#151932)}
.trophies article::before{content:'';position:absolute;left:3%;top:12%;width:23%;height:76%;background:url(art/ui/icon-trophy-laurel.webp) no-repeat center/contain;filter:drop-shadow(0 4px 3px #14081da0);z-index:-1}
.trophies article+article::before{background-image:url(art/ui/icon-chest-open.webp)}
.trophies article{padding-left:25%}
.trophies meter{width:90%}
@media(max-width:680px){.trophies article{padding-left:17%}.trophies article::before{left:1%;width:17%}.trophies article>b{font-size:1em}}
@media(min-height:600px){[data-op=form],[data-op=account]{min-height:48px}}
@media(min-height:400px){.trophies article{min-height:min(31dvh,260px)}.row [data-op=queue]{min-height:min(13dvh,110px)}.row [data-op=queue] img{width:2em}}

button[data-op]{background:transparent!important;box-shadow:none!important;border:none!important;color:#fff9e3!important;text-shadow:0 2px 2px #160810!important;display:inline-flex;align-items:center;justify-content:center;gap:3px}
button[data-op] img{width:clamp(21px,6dvh,35px);height:clamp(21px,6dvh,35px);object-fit:contain;filter:drop-shadow(0 1px 2px #14092490)}
button[data-op=tab]:disabled,button[data-op=sort]:disabled{filter:drop-shadow(0 0 4px #ffb325);color:#ffdd72!important}
button[data-op=play]:disabled{opacity:.62}
button[data-op=close]{font-size:0}
main .row:has(>button[data-op=queue]),main .row:has(>button[data-op=play]){background:none;border:0}
@media(max-width:680px){button[data-op]{font-size:12px;padding:2px}button[data-op] img{width:19px;height:21px}button[data-op=close]{font-size:0}}
:host{background:linear-gradient(#0c1421ac,#190d20ef),url(art/chapters/11.webp) center/cover}
header{background:linear-gradient(#326e63,#102b32);color:#ffedc2}
button[data-op]:not([data-op=close]){
 border:0 solid transparent!important;border-image:url(art/press/3.webp) 78 138 fill/42% 1.3em!important;
 padding:5px 12px;min-height:clamp(36px,9dvh,58px);line-height:1.2;word-break:keep-all}
button[data-op]:is([data-op=find],[data-op=rank],[data-op=join],[data-op=accept],[data-op=tab]:disabled){
 border-image-source:url(art/press/2.webp)!important;color:#371b1a!important;text-shadow:0 1px #fff1bd!important}
button[data-op=close]{width:38px;min-height:38px;display:grid;place-items:center}
button[data-op]:active{filter:brightness(1.14)}
main:has([data-op=find]){display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(min-content,1fr) auto auto;gap:clamp(4px,1.6dvh,14px);padding:2dvh 2%;background:none;align-content:center}
main:has([data-op=find])>article{justify-content:center;padding:clamp(6px,2dvh,22px);background:linear-gradient(#1c122678,#1c0f20f5),url(art/chapters/11.webp) center/cover;border-color:#ca965a;margin:0}
main:has([data-op=find])>article:nth-of-type(2){background-image:linear-gradient(#1c1226aa,#1c0f20f5),url(art/chapters/5.webp)}
main:has([data-op=find])>article:nth-of-type(2) .row{flex-direction:column}
main:has([data-op=find])>article:nth-of-type(2) button{max-width:none!important;width:100%;flex:1 0 auto}
main:has([data-op=find])>.row{grid-row:2;margin:0;padding:4px;min-width:0;gap:3px;background:#171729e0}
main:has([data-op=find])>.row button{flex:1;white-space:nowrap;max-width:none;padding-inline:5px}
main:has([data-op=find])>.row input{width:58%;min-width:0;text-align:center}
main:has([data-op=find])>small{grid-column:1/-1;color:#ffe9b5}
main button[data-op=find]{flex:0 1 auto;max-width:350px;min-height:clamp(42px,12dvh,78px);font-size:clamp(16px,4.4dvh,26px)}
main button[data-op=find] img{width:1.5em;height:1.5em}
@media(max-width:740px){
 main:has([data-op=find]){grid-template-columns:1.16fr 1fr;padding:4px 6px;gap:4px}
 main:has([data-op=find])>.row button{font-size:11px;padding:0 4px;gap:1px}
 main:has([data-op=find])>.row button img{width:16px;height:16px}
 main:has([data-op=find]) small{font-size:11px}
 main:has([data-op=find])>article{padding:3px}
 main:has([data-op=find])>article:nth-of-type(2) button{min-height:32px;padding:2px}
}

main:has(.raid){padding:0}
.raid{display:grid;height:100%;grid-template-rows:auto 1fr auto;background:#171327;font-size:clamp(12px,3.3dvh,18px)}
.raidHud,.commands{display:flex;align-items:center;justify-content:space-between;gap:2%;padding:1dvh 2%}
.raidHud b{color:#ffebb2}.raidHud strong{color:#ffcb70}
.life,.unitLife{overflow:hidden;border-radius:20px;background:#37182c;position:relative;border:1px solid #ffc760}
.life{flex:1;height:1.45em}
.life i,.unitLife i{height:100%;display:block;background:linear-gradient(#ff9772,#eb372e 48%,#a60e31)}
.life span{position:absolute;inset:0;display:grid;place-items:center;text-shadow:1px 1px 2px black}
.arena{position:relative;background:center/cover;overflow:hidden;container-type:size;isolation:isolate}
.giant,.raider,.missile,.raidNumber{position:absolute;transform:translate(-50%,-50%);aspect-ratio:1;pointer-events:none}
.giant{width:min(32cqw,72cqh);top:49%;left:77%}
.giant img,.body,.body>*,.body img{width:100%;height:100%;object-fit:contain}
.giant img,.body{filter:drop-shadow(0 4px 3px #42201299)}
.raider{width:min(11cqw,24cqh)}
.body .guardianActor{display:block;background:url(guardian-actions.webp) 0% var(--actor-row)/200% 400% no-repeat}
.body .yoriActor{background-image:var(--ys)!important;background-size:var(--yn) 100%!important;background-position:0 0}
.burst{position:absolute;transform:translate(-50%,-50%);width:min(15cqw,32cqh);height:auto;z-index:2;pointer-events:none}
.unitLife{height:clamp(4px,1.6cqh,7px);width:76%;margin:-3% auto 0;border-color:#312521}
.unitLife i{background:#57fb78}
.fallen{opacity:.46;filter:grayscale(1);rotate:-25deg}
.missile{width:min(5cqw,11cqh);height:auto;object-fit:contain;z-index:2;filter:drop-shadow(1px 1px 2px #401526)}
.raidNumber{white-space:nowrap;aspect-ratio:auto;font-size:1.25em;text-shadow:0 2px 2px #300e15,1px -1px 2px #300e15,-1px 0 #471327;z-index:3}
.warning{position:absolute;inset-inline:0;height:27%;translate:0 -50%;border-block:2px solid #ff4028;background:linear-gradient(90deg,#ff131a8f,#ff151b51);z-index:-1}
.arena.counter41 .warning{background:linear-gradient(90deg,#ffab0066,#ffe064aa);border-color:#fff587}
.raid:has(.counter41) button[data-op=guard]{filter:drop-shadow(0 0 6px gold)!important;color:#841d00!important}
.commands:has([data-op=burst]:not([hidden])){gap:1%;padding-inline:1%}
.commands:has([data-op=burst]:not([hidden])) .charge{width:24%;font-size:.92em}
main .raid .commands button{font-size:clamp(12px,3.5dvh,19px);white-space:nowrap;min-width:0;min-height:34px;padding-inline:1.5%}
.warning.all{height:100%}
.guarded .warning{background:#0adff866;border-color:cyan}
.guarded .body{filter:drop-shadow(0 0 6px cyan) drop-shadow(0 0 3px white)}
.charge{width:36%;display:grid;gap:2px;color:#ffe5a0}
.charge progress{height:.75em;width:100%;accent-color:#ffd14f}
.commands button[hidden]{display:none!important}
.commands button:disabled{filter:saturate(.25);opacity:.8}
main .commands button:is([data-op=deploy],[data-op=guard]:enabled){border-image-source:url(art/press/2.webp)!important;color:#451d11!important;text-shadow:0 1px #fff3c1!important}
.raid:has(.danger) button[data-op=guard]:enabled{filter:drop-shadow(0 0 5px gold)}
@media(prefers-reduced-motion:no-preference){
 .giant img,.raider:not(.fallen) .body{animation:breath 1.6s ease-in-out infinite alternate}
 .raider:nth-child(even) .body{animation-delay:-.85s}
 @keyframes breath{to{translate:0 -5%}}
}


.hall{display:grid;grid-template-columns:2.2em minmax(0,1fr) auto 4.6em;align-items:center;gap:8px;width:min(100%,640px);margin-inline:auto;padding:5px 6px;text-align:left;border-bottom:1px solid #ffffff1f}
.hall:last-child{border-bottom:0}
.hall>b{display:grid;place-items:center;width:2em;height:2em;border-radius:50%;background:#2c2947;color:#fff4d9;font-size:.9em}
.hall.top1>b{background:linear-gradient(#ffe48a,#e2a11d);color:#4a2b00}.hall.top2>b{background:linear-gradient(#f1f4f8,#a9b3c2);color:#2b3340}.hall.top3>b{background:linear-gradient(#f0b98a,#b9692f);color:#3d1c05}
.hall strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hall strong small{opacity:.6;font-size:.75em}
.hall em{display:block;font-style:normal;font-size:.74em;color:#ffd98a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hall .deck{display:flex;gap:2px}.hall .deck i{display:block;width:1.9em;height:1.9em;border-radius:6px;background:#00000040;overflow:hidden}
.hall .deck i>span,.hall .deck i>img{display:block!important;width:100%!important;height:100%!important;object-fit:contain}
article>button[data-op=hall],article>button[data-op=race]{flex:0 0 auto!important;height:auto!important;min-height:0!important;align-self:center}
.hall>u{text-decoration:none;font-weight:700;color:#fff;white-space:nowrap;text-align:right}
@media (max-width:520px){.hall .deck i:nth-child(n+4){display:none}}`
const modes={rank:'랭킹 아레나',fair:'균등 아레나',coop:'협동 방어',war:'길드전',boss:'월드 보스',duel:'친선전'}
const tabs=['아레나','랭킹','월드 보스','길드','친구','명예 상점']
const icons=['swords','trophy','badge-fork','chefhat','gift','chest']
const icon=i=>'<img alt="" src="art/ui/icon-'+icons[i]+'.webp">'
const glyphs={close:'exit',account:'profile',form:'formation',campaign:'flag',leave:'back',cancel:'exit',add:'plus',create:'guild',join:'enter',exit:'exit',check:'calendar',donate:'gold',accept:'check',invite:'battle',pair:'formation',gift:'gift',buy:'store',queue:'battle'}
const btn=(op,x,t,disabled=false)=>{
 const iconName=op==='sort'?({score:'trophy',power:'battle',wave:'flag',best:'speed',damage:'hero'}[x]):glyphs[op]
 const picture=iconName&&!t.includes('<img')?'<img src="art/kitchen/'+iconName+'.webp" alt="">':''
 return '<button data-op="'+op+'" data-x="'+x+'" '+(op==='close'?'aria-label="닫기" ':'')+(disabled?'disabled':'')+'>'+picture+t+'</button>'
}
const row=(...x)=>'<div class="row">'+x.join('')+'</div>'
const card=(...x)=>'<article>'+x.join('')+'</article>'
const fmt=x=>x.toLocaleString('ko-KR')
const tier=x=>['브론즈','실버','골드','플래티넘','다이아','마스터','챌린저'][Math.min(6,Math.floor(x/100))]
const labels={score:'점수',power:'리그 전투력',wave:'웨이브',best:'승리 시간',damage:'보스 피해'}
const portrait=p=>(p.seasonStar?'👑 ':'')+(p.badge?'〔'+p.badge+'〕 ':'')+p.name+' #'+p.id
const bar=(value,max)=>'<meter min="0" max="'+max+'" value="'+Math.max(0,value)+'"></meter>'
let current
export function openLeague(name){
 if(current?.isConnected){if(!current.open)current.showModal();return}
 const S=window.nyamSys
 const host=current=document.createElement('dialog');host.dataset.arena='true'
 host.style.cssText='width:96dvw!important;height:94dvh!important;max-height:min(96dvh,690px)!important;max-width:1100px!important;border:2px solid #e3b45e!important;border-radius:18px!important;margin:auto!important;padding:0!important;background:#19172b!important;color:#fff4d9!important'
 const frame=document.createElement('div')
 frame.style.height='100%'
 host.append(frame)
 const root=frame.attachShadow({mode:'open'})
 const style=document.createElement('style')
 style.textContent=leagueStyle
 root.append(style)
 for(const tag of ['header','nav','main','footer'])root.append(document.createElement(tag))
 const $=s=>root.querySelector(s)
 document.body.append(host)
 host.showModal()
 let pending=null,tab=0,sort='score',state,timer,busy=false,last='',note='',until=0
 const keyName='fdp-league-key'
 if(!localStorage.getItem(keyName))localStorage.setItem(keyName,Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join(''))
 const key=localStorage.getItem(keyName)
 const message=t=>{note=t;until=Date.now()+3500}
 let native=null
 const dock=document.getElementById('speed')
 const original=dock.getAttribute('aria-label')
 function restoreSpeed(){
  delete dock.dataset.league
  dock.setAttribute('aria-label',original)
 }
 function reopen(e){
  if(!native)return
  e.preventDefault()
  e.stopImmediatePropagation()
  expand()
 }
 dock.addEventListener('click',reopen,true)
 function expand(){
  restoreSpeed()
  if(!host.open)host.showModal()
 }
 const originalClick=dock.onclick
 dock.onclick=expand
 function launch(){
  if(!native){
   if(window.nyamSysBattle.active&&document.getElementById('homeScreen').hidden)return
   const sel=S.selected()
   if(!window.nyamSysBattle.start(S.stageInfo(sel.w,sel.l,sel.d)))return
   const a=state.game.players[state.me.id]
   native={id:state.game.id,owner:player,cooks:player.cooks||0,incoming:a.incoming,aid:a.aid,kills:player.kills||0}
  }
  host.close()

  dock.dataset.league='리그'
 }
 function bridge(){
  if(!native)return
  const g=state.game
  if(!g||native.id!==g.id||player!==native.owner||player.status!=='live'||!document.getElementById('homeScreen').hidden){
   native=null
   expand()
   return
  }
  const a=g.players[state.me.id]
  dock.dataset.league='리그\n'+(60-g.tick+g.start)+'초'
  dock.setAttribute('aria-label','리그 열기 · 체력 '+Math.max(0,a.hp))
  if(a.incoming>native.incoming){
   player.extra=(player.extra||0)+3*(a.incoming-native.incoming)
   native.incoming=a.incoming
  }
  if(a.aid>native.aid){
   player.gold+=100*(a.aid-native.aid)
   native.aid=a.aid
  }
  if(a.ready>state.now||pending)return
  if(player.cooks>native.cooks&&a.gold>=14){
   native.cooks++
   pending=['play','0']
  }else if(player.kills>=native.kills+20&&a.gold>=9&&a.foes>0){
   native.kills+=20
   pending=['play','1']
  }
 }
 const close=()=>{if(dock.onclick===expand)dock.onclick=originalClick;clearTimeout(timer);host.close();host.remove();restoreSpeed();dock.removeEventListener('click',reopen,true)}
 host.oncancel=e=>{e.preventDefault();if(!state?.game&&!state?.queue)close()}
 // Online summons use the saved order. The server alone determines the combat values.
 const order=S.state.form.slots.filter(id=>id&&(S.artOk(id)||S.eventPortrait(id)));
 const captain=S.heroes().find(h=>h.id===window.chefDeck?.current);
 function cardAt(atk){
  return order.length?S.byId[order[Math.max(0,atk-4)%order.length]]:null
 }
 function squad(id,u){
  const unit=id===state.me.id&&cardAt(u.atk);
  if(unit){
   const grade=u.atk<8?1:u.atk<13?3:6;
   const event=S.eventPortrait(unit.id)
   const art=window.art53.draw(unit.id,grade)|| (event?'<img src="'+event+'" alt="">':foodEvolutionArt(unit.art,grade,'illustration')||summonedArt({id:unit.art},grade));
   if(art)return '<i class="squad" role="img" aria-label="'+unit.name+'">'+art+'</i>'
  }
  return '<i role="img" aria-label="요리몬" style="background-position:center '+(u.atk<8?0:u.atk<13?50:100)+'%"></i>'
 }
 function fight(g){
  const {me,players}=state,a=g.players[me.id],t=g.tick-g.start
  const panel=([id,u])=>card('<b>'+ (id===me.id?'나 · ':'')+players[id].name+'</b>　♥ '+Math.max(0,u.hp)+'　방어 '+u.shield,bar(u.hp,100),
   '<div class="lane" title="'+(u.deck||[]).map(k=>S.byId[k]?.name).join(' · ')+'">'+squad(id,u)+Array.from({length:Math.min(7,Math.ceil(u.foes/4))},(_,j)=>'<img style="right:'+j*9+'%" src="art/v53/boss40.webp" alt="">').join('')+'</div>',
   '적 '+u.foes+' · 초당 공격 '+u.atk+(g.mode==='boss'?' · 피해 '+u.damage:''))
  return row('<b>'+modes[g.mode]+' · '+Math.min(12,1+Math.floor(t/5))+' / 12</b>','<span>'+(60-t)+'초</span>', '<span><img alt="골드" style="height:1.2em;width:1.2em" src="art/kitchen/gold.webp"> '+a.gold+'</span>',btn('leave','','포기'))+
    '<div class="grid">'+Object.entries(g.players).map(panel).join('')+(g.mode==='boss'?card('월드 보스 · '+fmt(state.hp),bar(state.hp,100000),'누적 피해 '+fmt(me.damage)):'')+'</div>'+
    row(...['소환 +1','폭발 −40','회복 +14',g.mode==='coop'?'동료 보호':'적 25 전송'].slice(0,g.mode==='boss'?3:4).map((v,k)=>btn('play',k===3?'send':k,'<img alt="" src="art/ui/icon-'+['chefhat','swords','gift','boot'][k]+'.webp">'+v+'<br>'+[14,9,12,18][k]+'G',a.gold<[14,9,12,18][k]||a.ready>state.now)))+
    (staticHost?'':'<small>초당 3G · 적이 12마리를 넘으면 피해를 받아요. 15초 이상, 행동 3회부터 보상</small>')
 }
 function page(){
  const {me:p,players:P,guilds:G,game,queue,hp,rank,prize,left,now}=state
  if(game)return fight(game)
  if(queue)return card('<h2>'+modes[queue]+' · 상대 찾는 중</h2>다른 셰프가 입장하면 자동 시작합니다.',btn('cancel','','대기 취소'))
  const list=Object.values(P)
  const guild=G[p.guild]
  const field=(op,t)=>row('<input maxlength="10" placeholder="'+t+'" aria-label="'+t+'">',btn(op,'input',t))
  const battle=k=>btn('queue',k,icon(k==='rank'?0:k==='fair'?1:3)+modes[k])
  if(tab===0){
   const rival=list.filter(u=>u.score>p.score).sort((a,b)=>a.score-b.score)[0]
   return (p.result?row('<strong>'+p.result+'</strong>'):'')+
   '<div class="grid trophies">'+card('<b>'+tier(p.score)+' · '+rank+'위</b>',bar(p.score%100,100),p.score+'점 · '+(p.score>=600?'최고 등급':(100-p.score%100)+'점 뒤 승급'),
    '<small>리그 전투력 '+fmt(P[p.id].power)+' · '+p.streak+'연승</small>',rival?rival.name+'까지 '+(rival.score-p.score)+'점 · 전투력 차 '+fmt(Math.abs(rival.power-P[p.id].power)):'선두 그룹')+
   card('<b>시즌 종료까지 '+Math.floor(left/86400)+'일 '+Math.floor(left/3600)%24+'시간</b>','예상 보상 · 명예 '+prize,'<small>승리 +25 · 패배 −12 · 상위 3명 왕관</small>','<small>시즌 종료 시 점수 절반 유지</small>')+'</div>'+
   row(battle('rank'),battle('fair'),battle('coop'))+
   row(btn('form','','편성 · '+S.formatPower(S.power())),btn('account','',window.chefCloud?.user?'내 계정':'계정 연결'))+'<small>60초 생존 · 균등전은 성장 효과 제외 · 협동은 둘 다 생존해야 승리</small>'
  }
  if(tab===1)return row(...Object.entries(labels).map(([k,v])=>btn('sort',k,v,k===sort)))+
   list.filter(u=>sort!=='best'||u.best).sort((a,b)=>sort==='best'?a.best-b.best:b[sort]-a[sort]).slice(0,20).map((u,n)=>row((n+1)+'위',portrait(u),fmt(u[sort])+(sort==='best'?'초':''))).join('')+
   '<small>리그 기록 기준 · 친선전 제외 · 승리 시간은 짧을수록 유리</small>'
  if(tab===2)return card('<img class="boss" src="art/v53/boss40.webp" alt="보스">','<b>시즌 공동 토벌 · '+fmt(hp)+' / 100,000</b>',bar(hp,100000),'내 기여 피해 '+fmt(p.damage),row(btn('queue','boss','하루 1회 도전',!hp||p.days.boss===Math.floor((now+32400)/86400)),btn('sort','damage','기여 순위')))
  if(tab===3)return (guild?card(row('<b>'+p.guild+' · '+guild.wins+'승</b>', '성장 '+guild.points,btn('exit','','탈퇴')),'<small>100점마다 시작 공격 +1 · 최대 +2</small>',row(btn('check','','출석 +5'),btn('donate','','기부 10'),battle('war'))):field('create','길드 창설'))+
   Object.entries(G).sort((a,b)=>b[1].wins-a[1].wins).map(([k,g])=>row(k,g.wins+'승 · '+g.points+'점',guild?'':btn('join',k,'가입'))).join('')
  if(tab===4)return field('add','친구 번호')+
   (p.invite.until>now?row(P[p.invite.id].name,modes[p.invite.mode],btn('accept',p.invite.id,'초대 수락')):'')+
   p.requests.map(i=>row(portrait(P[i]),btn('add',i,'친구 수락'))).join('')+
   p.friends.map(i=>card(portrait(P[i])+' · '+P[i].score+'점 · '+P[i].wave+'웨이브',row(btn('invite',i,'친선전'),btn('pair',i,'협동 초대'),btn('gift',i,'명예 5 선물')))).join('')+
   p.news.map(v=>row(v)).join('')
  return '<div class="grid">'+['은빛 포크','황금 셰프','불꽃 왕관'].map((x,j)=>card(icon([2,3,1][j]),'<b>'+x+'</b>',btn('buy',x,p.badge===x?'착용 중':p.items.includes(x)?'착용':('명예 '+[25,60,120][j]),p.badge===x))).join('')+'</div>리그 순위표에서 이름 앞에 표시되는 칭호입니다.'
 }
 function draw(){
  const p=state.me,locked=state.game||state.queue
  $('header').innerHTML='<b>셰프 리그</b><span>'+p.name+' #'+p.id+'</span> 명예 '+fmt(p.honor)+(state.game?btn('campaign','',native?'전장 복귀':'모험 연동'):locked?'':btn('close','','✕'))
  $('nav').hidden=!!locked
  if(!locked)$('nav').innerHTML=tabs.map((x,i)=>btn('tab',i,'<img alt="" src="art/kitchen/'+['battle','ladder','boss','guild','friends','chest'][i]+'.webp">'+x+(i===4&&(p.requests.length||p.invite.until>state.now)?' ●':''),i===tab)).join('')
  const html=page()
  if(html!==last&&!$('input:focus')){
   const y=$('main').scrollTop
   $('main').innerHTML=last=html
   $('main').scrollTop=y
  }
  $('footer').textContent=Date.now()<until?note:(!state.game&&p.news[0])||(state.game?'소환은 초당 공격 강화 · 폭발은 적 제거 · 회복은 체력 회복':'경기 중 모험 연동 · 소환과 20처치로 리그 스킬 발동')
 }
 async function sync(op='',x=''){
  if(!host.open&&!native)return
  if(busy){
   if(op&&!pending)pending=[op,x]
   return
  }
  busy=true
  clearTimeout(timer)
  try{
   const r=await fetch('/league-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,slots:S.state.form.slots.map(id=>id&&S.owned(id)?id:null),name:name.replace(/[^가-힣a-zA-Z0-9_ ]/g,'').trim().slice(0,12)||'셰프',op,x,seq:(state?.me.seq||0)+1}),signal:AbortSignal.timeout(5000)})
   const data=await r.json()
   if(!data.me)throw Error()
   if(data.error)message(data.error)
   if(state?.game&&!data.game){tab=0;pending=null}
   if(!state?.game&&data.game)$('input')?.blur()
   if(state&&data.me.streak>state.me.streak)message(data.me.streak+'연승! · '+data.me.score+'점')
   if(op==='invite'||op==='pair')message(data.error||'초대를 보냈어요 · 60초간 유효')
   state=data
   bridge()
   draw()
  }catch{
   $('header').innerHTML='리그 연결 재시도 중'+btn('close','','닫기')
   $('footer').textContent='리그 서버에 연결할 수 없습니다. 싱글 플레이는 계속 이용할 수 있어요.'
  }finally{
   busy=false
   if(pending){const next=pending;pending=null;sync(...next)}
   else if(host.open||native)timer=setTimeout(()=>sync(),state?.game?550:state?.queue?1000:3000)
  }
 }
 if(staticHost){
  return rooms({root,btn,row,card,close,name,render(game,id,online=false,ranked=false){
   state={me:{id:String(id)},players:online?{1:{name:'셰프 1'},2:{name:'셰프 2'}}:{1:{name:'방장'},2:{name:'참가자'}},game,now:game.tick}
   $('header').innerHTML=online?(ranked?'<b>셰프 리그 · 균등 랭킹전</b>':'<b>셰프 리그 · 공개 일반전</b>'):'<b>셰프 리그</b>친구 경기 · '+(id===1?'방장':'참가자')
   const html=online?fight(game).replace('친선전',ranked?'랭킹전':'일반전'):fight(game)
   if(html!==last||!$('[data-op=play]'))$('main').innerHTML=last=html
   const a=game.players[id],next=cardAt(a.atk+1);
   const guide=a.foes>12?'폭발로 적을 줄이세요':a.hp<65?'회복으로 방어를 보충하세요':'적 12마리 초과 시 피해';
   $('footer').textContent=(captain?captain.name+' · ':'')+(next?'다음 소환 '+next.name+' · ':'')+guide
  }})
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  let {op,x}=b.dataset
  if(op==='close')return close()
  if(op==='campaign')return launch()
  if(op==='form'){close();window.nyamSysUI.open('form');return}
  if(op==='account'){close();window.chefCloud.open();return}
  if(op==='tab'||op==='sort'){
   if(op==='tab')tab=+x
   else {tab=1;sort=x}
   $('main').scrollTop=0
   return draw()
  }
  if(x==='input'&&$('input'))x=$('input').value.trim()
  if(['exit','leave'].includes(op)&&!confirm(b.textContent+'하시겠어요?'))return
  sync(op,x)
 })
 $('header').innerHTML='리그 연결 중'+btn('close','','닫기')
 sync()
}
