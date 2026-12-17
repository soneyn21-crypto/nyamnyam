const modes={rank:'랭킹 아레나',fair:'균등 아레나',coop:'협동 방어',war:'길드전',boss:'월드 보스',duel:'친선전'}
const tabs=['아레나','랭킹','월드 보스','길드','친구','명예 상점']
const icons=['swords','trophy','badge-fork','chefhat','gift','chest']
const icon=i=>'<img alt="" src="art/ui/icon-'+icons[i]+'.webp">'
const btn=(op,x,t,disabled=false)=>'<button data-op="'+op+'" data-x="'+x+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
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
 const host=current=document.createElement('dialog')
 host.style.cssText='width:96dvw!important;height:94dvh!important;max-height:96dvh!important;max-width:1100px!important;border:2px solid #e3b45e!important;border-radius:18px!important;margin:auto!important;padding:0!important;background:#19172b!important;color:#fff4d9!important'
 const frame=document.createElement('div')
 frame.style.height='100%'
 host.append(frame)
 const root=frame.attachShadow({mode:'open'})
 root.innerHTML='<link rel="stylesheet" href="league/ui.css"><header></header><nav></nav><main></main><footer></footer>'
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
 const close=()=>{clearTimeout(timer);host.close();host.remove();restoreSpeed();dock.removeEventListener('click',reopen,true)}
 host.oncancel=e=>{e.preventDefault();if(!state?.game&&!state?.queue)close()}
 function fight(g){
  const {me,players}=state,a=g.players[me.id],t=g.tick-g.start
  const panel=([id,u])=>card('<b>'+ (id===me.id?'나 · ':'')+players[id].name+'</b>　♥ '+Math.max(0,u.hp)+'　방어 '+u.shield,bar(u.hp,100),
   '<div class="lane" title="'+(u.deck||[]).map(k=>S.byId[k]?.name).join(' · ')+'"><i role="img" aria-label="요리몬" style="background-position:center '+(u.atk<8?0:u.atk<13?50:100)+'%"></i>'+Array.from({length:Math.min(7,Math.ceil(u.foes/4))},(_,j)=>'<img style="right:'+j*9+'%" src="art/boss-369.webp" alt="">').join('')+'</div>',
   '적 '+u.foes+' · 초당 공격 '+u.atk+(g.mode==='boss'?' · 피해 '+u.damage:''))
  return row('<b>'+modes[g.mode]+' · '+Math.min(12,1+Math.floor(t/5))+' / 12</b>',(60-t)+'초', '🪙 '+a.gold,btn('leave','','포기'))+
    '<div class="grid">'+Object.entries(g.players).map(panel).join('')+(g.mode==='boss'?card('월드 보스 · '+fmt(state.hp),bar(state.hp,100000),'누적 피해 '+fmt(me.damage)):'')+'</div>'+
    row(...['소환 +1','폭발 −40','회복 +14',g.mode==='coop'?'동료 보호':'적 25 전송'].slice(0,g.mode==='boss'?3:4).map((v,k)=>btn('play',k===3?'send':k,'<img alt="" src="art/ui/icon-'+['chefhat','swords','gift','boot'][k]+'.webp">'+v+'<br>'+[14,9,12,18][k]+'G',a.gold<[14,9,12,18][k]||a.ready>state.now)))+
    '<small>초당 3G · 적이 12마리를 넘으면 피해를 받아요. 15초 이상, 행동 3회부터 보상</small>'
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
  if(tab===2)return card('<img class="boss" src="art/boss-369.webp" alt="보스">','<b>시즌 공동 토벌 · '+fmt(hp)+' / 100,000</b>',bar(hp,100000),'내 기여 피해 '+fmt(p.damage),row(btn('queue','boss','하루 1회 도전',!hp||p.days.boss===Math.floor((now+32400)/86400)),btn('sort','damage','기여 순위')))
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
  if(!locked)$('nav').innerHTML=tabs.map((x,i)=>btn('tab',i,icon(i)+x+(i===4&&(p.requests.length||p.invite.until>state.now)?' ●':''),i===tab)).join('')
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
