// Combat runs locally. Only a completed guard break can request a shared season hit.
const affinity={fire:1,bolt:1,light:1,ice:2,water:2,dark:2,nature:3,earth:3,sweet:3}
const elements=['','불','물','풀']
const shots=['','red','water','leaf']
const fmt=n=>n.toLocaleString('ko-KR')
export function raid(root,btn,submit){
 const $=s=>root.querySelector(s),sys=window.nyamSys
 const ids=sys.state.form.slots.filter(id=>id&&sys.owned(id)&&sys.byId[id])
 const bonus=sys.power()/Math.max(1,ids.reduce((s,id)=>s+sys.unitPower(id),0))
 const team=ids.map((id,i)=>{
  const u=sys.byId[id],power=sys.unitPower(id)*bonus
  const max=Math.round(320+Math.sqrt(power)*12)
  return {u,power,max,i,hp:max,element:affinity[u.element]||3}
 })
 $('main').innerHTML=`<section class="raid">
 <div class="raidHud"><b></b><div class="life"><i></i><span></span></div><strong></strong></div>
 <div class="arena"><div class="giant"><img alt=""></div><div class="warning" hidden></div></div>
 <div class="commands"><div class="charge"><span></span><progress max="1" value="0"></progress></div>
 ${btn('form','','덱 편성')}${btn('deploy','','레이드 시작',true)}${btn('guard','','방어',true)}${btn('burst','','협공',true)}${btn('soup','','회복',true)}</div></section>`
 const field=$('.arena'),boss=$('.giant'),go=$('[data-op=deploy]'),guard=$('[data-op=guard]'),warn=$('.warning')
 const burst=$('[data-op=burst]'),soup=$('[data-op=soup]')
 let points=0,precise=false,combo=0,record=0,rush=0,parries=0
 function command(){
  burst.hidden=soup.hidden=!active
  burst.disabled=disconnected||!active||points<2||rush>time||pending||shield>=required
  soup.disabled=disconnected||!active||points<2||!team.some(f=>f.hp&&f.hp<f.max)
  const text=rush>time?'협공 '+Math.ceil(rush-time)+'초':'협공 '+points+'/2'
  if(burst.textContent!==text)burst.textContent=text
 }
 function powerMove(recover){
  if(!active||disconnected||points<2||document.hidden)return
  if(recover){
   const hurt=team.filter(f=>f.hp&&f.hp<f.max)
   if(!hurt.length)return
   for(const f of hurt){
    const heal=Math.min(f.max-f.hp,Math.ceil(.35*f.max))
    f.hp+=heal;health(f);pop(f.x,f.y-8,'+'+heal,'#90ffb3')
   }
   note('보양 수프 · 생존 요리몬 체력 35% 회복')
  }else{
   if(rush>time||pending||shield>=required)return
   rush=time+4
   for(const f of team)if(f.hp)f.ready=Math.min(f.ready,time+.06*f.i)
   flash('cross-gold');note('일제 협공 · 4초 동안 공격 속도와 방어 파괴력 상승!')
  }
  points=0;command()
 }
 function flash(name){
  if(little)return
  const el=document.createElement('img')
  el.src='art/fx/sl-'+name+'.webp';el.className='burst';el.alt=''
  el.style.width='min(33cqw,82cqh)';place(el,76,49);field.append(el)
  el.animate([{scale:'.5',opacity:0},{scale:'1',opacity:1,offset:.24},{scale:'1.3',opacity:0}],480).onfinish=()=>el.remove()
  animate(boss,[{translate:'0'},{translate:'11% -5%',offset:.21},{translate:'0'}],320)
 }
 go.disabled=true
 const little=matchMedia('(prefers-reduced-motion: reduce)').matches
 const note=t=>{$('footer').textContent=t}
 let time=0,previous,frame,active=false,tier,mine,weak,damage=0,shield=0,required,waitUntil=0,pending=false
 let disconnected=false,lastPop=[]
 let nextBlow,protectedNow,impacts=[],contributions,round=0
 function place(el,x,y){
  el.style.left=x+'%';el.style.top=y+'%'
 }
 function animate(el,frames,duration){
  if(!little)el.animate(frames,{duration,easing:'ease-out'})
 }
 function pop(x,y,text,color){
  const el=document.createElement('b')
  el.className='raidNumber';el.textContent=text;el.style.color=color
  place(el,x,y);field.append(el)
  el.animate([{opacity:1},{opacity:1,offset:.55},{opacity:0,translate:little?'none':'0 -1.8em'}],650).onfinish=()=>el.remove()
  return el
 }
 function health(f){
  f.el.classList.toggle('fallen',!f.hp)
  f.el.querySelector('i').style.width=100*f.hp/f.max+'%'
 }
 function reset(f){
  const rows=Math.min(team.length,3),row=f.i%rows,col=Math.floor(f.i/rows)
  f.y=50+(row-(rows-1)/2)*26
  f.x=(team.length<=3?32:47)-col*11+(row===1?6:0)
  f.hp=f.max;f.ready=.55+f.i*.13
  place(f.el,f.x,f.y);health(f)
 }
 for(const f of team){
  const el=f.el=document.createElement('div')
  el.className='raider';el.title=f.u.name+' · '+elements[f.element]
  const original=window.YORIMON_ART?.[window.art53.tag(f.u.id)]&&f.u.art
  const art=(original&&summonedArt(window.cardPresentation?.recipeById?.(original)||{id:original},f.u.star))||window.art53.draw(f.u.id,f.u.star)||(!sys.eventPortrait(f.u.id)&&window.art53.pending(f.u.id))
  const portrait=sys.eventPortrait(f.u.id)||'art/fx/shot-'+shots[f.element]+'.webp'
  const fallback='<img src="'+portrait+'" alt="'+f.u.name+'">'
  el.innerHTML='<div class="body">'+(art||fallback)+'</div><div class="unitLife"><i></i></div>'
  field.append(el);reset(f)
  const sprite=el.querySelector('.y53')
  if(sprite)window.art53.warm(sprite)
  f.actor=sprite||el.querySelector('.yoriActor')
  if(f.actor?.dataset.yori)f.actor.style.backgroundPosition='0% 0%'
 }
 // Only the opt-in phone test gets a report link. Reuse the idle meter's slot.
 let report
 function reportReady(){
  if(!window.perf53||active||pending)return
  if(!report){
   report=document.createElement('button')
   report.type='button'
   report.textContent='측정 결과'
   report.onclick=()=>window.perf53.show()
   $('.charge').after(report)
  }
  $('.charge').style.display='none'
  report.hidden=false
 }
 function meter(){
  $('.charge span').textContent=active?'방어 파괴 '+Math.floor(100*shield/required)+'%':team.length+'명 출전 · '+sys.formatPower(sys.power())
  $('.charge progress').value=active?shield/required:0
 }
 function finish(reason){
  window.perf53?.flush();window.perf53?.raid('finish');active=false;cancelAnimationFrame(frame);impacts=[];warn.hidden=true
  for(const f of team){f.actor?._strike53?.cancel();f.actor?._yoriAnim?.cancel()}
  field.querySelectorAll(".missile").forEach(el=>el.remove())
  field.classList.remove('danger','guarded','counter41')
  guard.hidden=true;go.hidden=false;go.disabled=disconnected||pending||!team.length
  $('[data-op=form]').hidden=false
  command();go.textContent='재도전';meter();reportReady()
  note(reason+' · 피해 '+fmt(damage)+' · 완벽 방어 '+parries+'회 · 최고 '+record+'연속')
 }
 function attack(f){
  const speed=Math.max(.35,Number(f.u.aspd)||1)
  f.ready=time+(rush>time?.65:1)/speed
  const body=f.el.querySelector('.body')
  const guardian=body.querySelector('.guardianActor')
  if(guardian)animate(guardian,[{backgroundPositionX:'100%'},{backgroundPositionX:'100%'}],260)
  if(f.actor?.dataset.yori&&!f.actor.dataset.unit53&&!little)window.yorimon?.playAttack(f.actor,f.u.art)
  if(!body.querySelector('.y53'))animate(body,[{transform:'translateX(0)'},{transform:'translateX(22%) rotate(9deg)',offset:.35},{transform:'translateX(0)'}],380)
  const shot=document.createElement('img')
  shot.className='missile';shot.alt='';shot.src='art/fx/shot-'+shots[f.element]+'.webp'
  shot.style.left=shot.style.top='0';field.append(shot)
  const flight=.26+(55-f.x)*.005
  const actor=f.actor?.dataset.unit53?f.actor:null
  const anim=window.art53.attack(actor,flight*1000)
  if(anim)anim.pause()
  impacts.push({f,anim,shot,start:time,flight,amount:Math.round(f.power*(rush>time?1.6:1)/speed),tier})
 }
 function land({f,amount}){
  const value=f.element===weak?Math.round(amount*1.5):amount
  window.art53.contact(field,f.u.id,f.u.star)
  if(shield<required){
   contributions[f.element]+=Math.min(required-shield,value)
   shield=Math.min(required,shield+value);meter()
  }
  animate(boss.querySelector('img'),[{filter:'brightness(1.9)'},{filter:'brightness(1)'}],180)
  if(shield<required||!pending){
   const lane=f.i%3
   const last=lastPop[lane]
   if(!last||time-last.at>.60){
    lastPop[lane]={at:time,el:pop(68+lane*9,34+lane*12,value,f.element===weak?'#ffe551':'#fff'),value}
   }else{
    last.value+=value
    last.el.textContent=last.value
   }
  }
  if(f.u.support){
   const ally=team.filter(a=>a.hp).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
   if(ally&&ally.hp<ally.max){
    const heal=Math.min(14,ally.max-ally.hp)
    ally.hp+=heal;health(ally);pop(ally.x,ally.y-8,'+'+heal,'#95ff92')
   }
  }
 }
 function strike(){
  round++
  const all=round%3===0
  const targets=team.filter(f=>f.hp&&(all||f.y===targetY))
  for(const f of targets){
   const effect=document.createElement('img')
   effect.className='burst';effect.alt=''
   effect.src='art/fx/'+(protectedNow?'sl-crescent-ice':'sl-claw-red')+'.webp'
   place(effect,f.x,f.y);field.append(effect)
   effect.animate([{opacity:1},{opacity:0}],500).onfinish=()=>effect.remove()
   const hit=protectedNow?0:(all?154:204)+round*4
   f.hp=Math.max(0,f.hp-hit);health(f)
   pop(f.x,f.y-7,hit?'−'+hit:'방어',hit?'#ff9680':'#83ffff')
   animate(f.el.querySelector('.body'),[{transform:'translateX(-25%)',filter:'brightness(2)'},{}],290)
  }
  animate(boss,[{translate:'0'},{translate:'-28% 0',offset:.34},{translate:'0'}],450)
  if(protectedNow){
   combo++;record=Math.max(record,combo)
   points=Math.min(2,points+(precise?2:1))
   if(precise){
    parries++;flash('arc-bolt')
    for(const f of team)if(f.hp)f.ready=Math.min(f.ready,time+.04*f.i)
   }
   pop(50,14,(precise?'완벽 반격! ':'방어 성공 ')+combo+'연속','#ffe887')
  }else combo=0
  precise=false
  protectedNow=false;warn.hidden=true;guard.disabled=true;guard.textContent='방어'
  field.classList.remove('danger','guarded','counter41')
  nextBlow=time+(time<15?4.6:time<30?3.9:3.25)
 }
 let targetY
 function tick(now){
  if(!active)return
  frame=requestAnimationFrame(tick)
  const dt=Math.max(0,Math.min(.08,(now-previous)/1000))
  previous=now
  if(document.hidden||disconnected)return
  window.perf53?.sample('레이드',now,team.length)
  time+=dt;command()
  if(time>=45)return finish('시간 종료')
  const label='철수 · '+Math.ceil(45-time)+'초'
  if(go.textContent!==label)go.textContent=label
  if(nextBlow-time<1.65&&warn.hidden){
   const alive=team.filter(f=>f.hp)
   targetY=alive[round%alive.length].y
   const all=round%3===2
   warn.hidden=false;warn.style.top=(all?50:targetY)+'%';warn.classList.toggle('all',all)
   field.classList.add('danger');guard.disabled=false;guard.textContent='지금 방어!'
   note(all?'전장 전체 공격! 방어를 눌러 막으세요.':'붉은 줄에 보스 공격! 방어를 눌러 막으세요.')
  }
  if(!protectedNow&&nextBlow-time<=.55&&guard.textContent!=='반격!'){
   guard.textContent='반격!';field.classList.add('counter41')
  }
  if(nextBlow-time<.42&&!warn.dataset.launched){
   warn.dataset.launched='1'
   const rows=new Set(team.filter(f=>f.hp&&(round%3===2||f.y===targetY)).map(f=>f.y))
   if(!little)for(const y of rows){
    const wave=document.createElement('img')
    wave.className='burst';wave.alt='';wave.src='art/fx/sl-rise-fire.webp'
    place(wave,70,50);field.append(wave)
    wave.animate([{left:'70%',top:'50%'},{left:'12%',top:y+'%'}],510).onfinish=()=>wave.remove()
   }
  }
  if(time>=nextBlow){
   delete warn.dataset.launched
   strike()
   if(!team.some(f=>f.hp))return finish('전원 쓰러짐')
   note(points===2?'기력 충전! 협공 4초 또는 생존자 회복 35%를 선택하세요.':time>=30?'광폭화! 공격 직전 금빛에 맞춰 반격하세요.':'붉은 예고에 방어 · 마지막 금빛에 누르면 반격과 기력 2칸!')
  }
  for(const f of team)if(f.hp&&time>=f.ready)attack(f)
  impacts=impacts.filter(p=>{
   const t=(time-p.start)/p.flight
   if(p.anim)p.anim.currentTime=Math.min(1,t)*p.flight*1000+0.01
   if(t>=1){p.anim?.play();p.shot.remove();if(p.tier===tier)land(p);return false}
   const x=p.f.x+(76-p.f.x)*t,y=p.f.y+(50-p.f.y)*t-6*Math.sin(Math.PI*t)
   p.shot.style.transform='translate3d('+x+'cqw,'+y+'cqh,0) translate(-50%,-50%)'
   return true
  })
  if(shield>=required&&!pending&&now>=waitUntil){
   const element=contributions.indexOf(Math.max(...contributions))
   if(submit(element)){pending=true;window.perf53?.raid('pending')}
  }
 }
 function start(){
  if(active)return finish('철수 완료')
  if(disconnected||!team.length||!tier||pending)return
  field.querySelectorAll('.missile,.raidNumber').forEach(el=>el.remove())
  delete warn.dataset.launched
  lastPop=[]
  if(report){report.hidden=true;$('.charge').style.display=''}
  window.perf53?.raid('start',team.length)
  points=combo=record=rush=parries=0;precise=false;active=true;time=damage=shield=round=0;nextBlow=4.5;protectedNow=false;warn.hidden=true;field.classList.remove('danger','guarded','counter41')
  contributions=[0,0,0,0]
  for(const f of team){
   reset(f)
   animate(f.el,[{translate:'-160% 0'},{translate:'0'}],470)
  }
  $('[data-op=form]').hidden=true;guard.hidden=false;guard.disabled=true;guard.textContent='방어'
  command();meter();note(points===2?'기력 충전! 협공 4초 또는 생존자 회복 35%를 선택하세요.':time>=30?'광폭화! 공격 직전 금빛에 맞춰 반격하세요.':'붉은 예고에 방어 · 마지막 금빛에 누르면 반격과 기력 2칸!')
  previous=performance.now();frame=requestAnimationFrame(tick)
 }
 function block(){
  if(!active||disconnected||warn.hidden||protectedNow)return
  window.perf53?.raid('guard')
  precise=nextBlow-time<=.55;field.classList.remove('counter41')
  protectedNow=true;guard.disabled=true;guard.textContent='방어 중'
  field.classList.add('guarded');note(precise?'완벽 방어 · 즉시 반격 준비':'방어 태세 · 이번 공격을 막습니다.')
 }
 function disconnect(){
  window.perf53?.flush()
  if(!disconnected&&(active||pending))window.perf53?.raid('disconnect')
  disconnected=true;command()
  if(!active)go.disabled=true
  guard.disabled=true
  note('연결 확인 중 · 토벌 기록을 다시 불러옵니다.')
 }
 function sync(d,hit,recovered=false){
  if(recovered){
   disconnected=false;command()
   previous=performance.now()
   guard.disabled=!active||warn.hidden||protectedNow
   go.disabled=!active&&(pending||disconnected||!team.length)
   note(active?(warn.hidden?'연결 복구 · 토벌을 계속합니다.':'보스 공격 예고 · 방어를 확인하세요.'):'연결이 복구됐습니다.')
  }
  const level=1+Math.floor(d.total/30000),hp=30000-d.total%30000
  const gain=hit?Math.max(0,d.mine-mine):0
  const changed=mine!==d.mine
  mine=d.mine;weak=d.weak
  // Server reports whole seconds rounded up. Do not restart the rounded
  // timer on every poll or add another 3s after recovering a lost response.
  const next=performance.now()+Math.max(0,Math.min(3,d.wait))*1000
  waitUntil=changed||hit||!waitUntil?next:Math.min(waitUntil,next)
  if(hit){
   window.perf53?.raid('hit',gain)
   pending=false;damage+=gain
   if(gain){
    flash('smash-gold');pop(58,15,'공동 피해 −'+gain,'#ffde64')
    shield=0;contributions=[0,0,0,0];meter()
   }
   if(!active){reportReady();go.disabled=disconnected||!team.length;note('이번 피해 '+fmt(damage)+' · 시즌 누적 '+fmt(mine))}
  }
  if(tier!==level){
   if(active)finish(level<tier?'시즌 변경':'보스 격파')
   tier=level
   required=1200+Math.min(15,tier-1)*90
   const n=(tier-1)%40+1,skin=window.restTheme?.current()
   boss.querySelector('img').src=window.chronicle.portrait(n)
   $('.raidHud b').textContent=tier+'단계 · '+window.chronicle.at(n)[0]
   field.style.backgroundImage='url('+(skin&&skin!=='house'?'art/mapskin/'+skin:'map2-'+n)+'.webp)'
   if(!team.length||go.textContent==='레이드 시작')note(team.length?'방어를 깨면 가장 큰 피해를 준 속성으로 공동 체력을 깎습니다.':'덱 편성에서 출전할 요리몬을 선택하세요.')
   go.disabled=!active&&(pending||disconnected||!team.length)
  }
  $('.life i').style.width=hp/300+'%'
  $('.life span').textContent=fmt(hp)+' / 30,000'
  $('.raidHud strong').textContent=elements[weak]+' 약점 ×3'
 }
 guard.hidden=true;meter()
 command()
 return {powerMove,start,block,sync,disconnect,stop(){if(active)finish('철수 완료');cancelAnimationFrame(frame)}}
}
