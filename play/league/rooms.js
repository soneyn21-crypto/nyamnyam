import {compete} from './cloud.js?v=sync93'
import {findDuel} from './public.js?v=sync93'
const encode=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
export function rooms({root,btn,row,card,close,render}){
 const $=s=>root.querySelector(s)
 let room
 $('nav').hidden=true
 function dispose(){
  const old=room
  room=null
  if(!old)return
  old.stop?.()
  clearInterval(old.loop)

 }
 function menu(msg=''){
  dispose()
  $('header').innerHTML='<b>셰프 리그 · 온라인</b>'+btn('form','','덱 편성')+btn('close','','닫기')
  $('main').innerHTML=card(btn('find','','<img src="art/kitchen/battle.webp" alt=""> 공개 대전 찾기'),'60초 일반전 · 초대 없이 자동 매칭 · 랭킹 제외')+
   row(btn('board','','<img src="art/kitchen/trophy.webp" alt=""> 시즌 · 길드전'),btn('boss','','<img src="art/boss-369.webp" alt=""> 월드 보스'),btn('account','','계정'))+
   card('<b>친구와 플레이</b>',
   row(btn('host','duel','<img src="art/kitchen/battle.webp" alt=""> 친선전 만들기'),btn('host','coop','<img src="art/kitchen/friends.webp" alt=""> 협동전 만들기')))+
   row('<input placeholder="받은 방 코드" aria-label="방 코드" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="40">',btn('join','','입장'))+
   '<small>덱 순서대로 소환 · 대전 능력치는 모두 동일해요.</small>'
  $('footer').textContent=msg||'친구에게 방 코드를 보내거나 받은 코드를 입력하세요.'
 }
 const clans=['','불꽃','파도','숲']
 async function season(op,x){
  if(!window.chefCloud?.user){$('footer').textContent='시즌과 월드 보스는 계정 로그인 후 참여할 수 있어요.';return}
  if(op==='clan'&&!confirm(clans[x]+' 길드에 시즌 종료까지 소속됩니다. 가입할까요?'))return
  dispose()
  const r=room={}
  const boss=op==='boss'
  if(boss){
   const sys=window.nyamSys
   const affinity={fire:1,bolt:1,light:1,ice:2,water:2,dark:2,nature:3,earth:3,sweet:3}
   r.team=sys.state.form.slots.filter(id=>id&&sys.owned(id)&&sys.byId[id]).map(id=>sys.byId[id])
   const team=r.team.map((u,i)=>{
    const art=u.art?summonedArt({id:u.art},u.star):''
    return btn('hit',i,'<span class="fighter">'+art+'</span><b>'+u.name+'</b><small></small>',true)
   }).join('')
   $('main').innerHTML='<section class="raid"><div class="raidArt"><img alt=""><strong aria-live="polite"></strong></div><div class="raidInfo"><b></b><progress max="30000" value="0"></progress><span></span><em></em></div></section>'+
    '<div class="raidTeam">'+(team||'출전할 요리몬을 먼저 편성해 주세요.')+'</div>'+
    row(btn('form','','덱 편성'),btn('volley','','전원 연속 공격',true))
   $('footer').textContent='토벌 기록을 불러와요'
   r.element=i=>affinity[r.team[i]?.element]||3
   r.volley=[]
   r.strike=i=>{
    if(r.busy||!r.team[i])return
    r.attacker=Number(i)
    return refresh('hit',r.element(i))
   }
   r.start=()=>{
    if(r.volley.length){r.volley=[];$('[data-op=volley]').textContent='전원 연속 공격';return}
    if(r.busy||!r.team.length)return
    r.volley=r.team.map((_,i)=>i)
    r.strike(r.volley[0])
   }
  }
  $('header').innerHTML='<b>'+(boss?'월드 보스':'균등 랭킹전 · 시즌')+'</b>'+btn('cancel','','돌아가기')
  async function refresh(cmd,choice=x){
   if(room!==r||r.busy)return
   r.busy=true
   if(cmd==='hit')for(const b of root.querySelectorAll('[data-op=hit]'))b.disabled=true
   try{
    const d=await compete(cmd,null,Number(choice)||null)
    if(room!==r)return
    if(boss){
     const names=['','불','물','풀']
     const tier=1+Math.floor(d.total/30000),hp=30000-d.total%30000
     const n=(tier-1)%40,agent=window.chronicle.at(n+1)[0]
     const art=$('.raidArt img'),stage=$('.raidArt')
     if(stage.dataset.tier!==String(tier)){
      stage.dataset.tier=tier;art.src=window.chronicle.portrait(n+1);art.alt=agent
      stage.style.backgroundImage='linear-gradient(#16112715,#16112777),url(art/folio/'+([1,3,4,5,6,7,8,9,10,44][n]||n+3)+'.webp)'
     }
     $('.raidInfo b').textContent=tier+'단계 · '+agent
     $('.raidInfo progress').value=hp
     $('.raidInfo span').textContent='남은 체력 '+hp.toLocaleString('ko-KR')+' / 30,000'
     $('.raidInfo em').textContent='내 누적 피해 '+d.mine.toLocaleString('ko-KR')
     if(cmd==='hit'&&r.mine!=null){
      const gain=d.mine-r.mine
      const fighter=root.querySelectorAll('[data-op=hit]')[r.attacker]
      if(gain>0){
       if(r.volley.length)r.volley.shift()
       if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const src=fighter.querySelector('.fighter')
        const fx=src.cloneNode(true)
        fx.style.cssText='position:absolute;bottom:5%;left:5%;width:34%;height:50%;pointer-events:none'
        stage.append(fx)
        fx.animate([{opacity:0,transform:'translateY(30%)'},{opacity:1,offset:.2},{opacity:1,transform:'translate(65%,-30%)',offset:.75},{opacity:0,transform:'translate(75%,-30%)'}],{duration:650}).onfinish=()=>fx.remove()
       }
      }
      $('.raidArt strong').textContent=gain>0?(tier>r.tier?'격파! ':'')+'−'+gain:'재공격 대기'
      if(gain>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:370})
     }
     r.mine=d.mine;r.tier=tier
     for(const b of root.querySelectorAll('[data-op=hit]')){
      const i=Number(b.dataset.x),element=r.element(i),weak=d.weak===element
      b.querySelector('small').textContent=names[element]+(weak?' ×3':'')
      b.classList.toggle('weak',weak);b.disabled=!!d.wait||!!r.volley.length
     }
     const go=$('[data-op=volley]')
     go.disabled=!r.team.length||(!r.volley.length&&!!d.wait)
     go.textContent=r.volley.length?'연속 공격 중지 · 남은 '+r.volley.length+'회':'전원 연속 공격'
     $('footer').textContent='약점 '+names[d.weak]+' ×3 · '+(d.wait?d.wait+'초 후 공격 가능':'요리몬을 눌러 공격')+' · 연속 공격은 편성 순서대로 한 번씩'
     if(!d.wait&&r.volley.length&&cmd==='boss'&&!document.hidden)queueMicrotask(()=>{if(room===r&&r.volley.length)r.strike(r.volley[0])})
    }else{
     const badge=d.previous>=100?'왕실 총주방장':d.previous>=30?'황금 셰프':d.previous>=5?'별빛 셰프':''
     const leaders=(d.leaders||[]).map((l,i)=>'<div>'+(i+1)+'위　셰프 #'+l.number+'　'+l.points+'점</div>').join('')
     $('main').innerHTML=card('<b>'+(badge?'★ '+badge+' · ':'')+'셰프 #'+d.number+' · '+d.points+'점 · '+d.games+'전 · 명예 '+d.honor+'</b>',
      btn('rank','','<img src="art/kitchen/battle.webp" alt=""> 랭킹 대전 찾기'),'승리 +20 · 패배 −20 · 동일 능력치')+
      card('<b>길드전 · '+(clans[d.clan]||'시즌 길드 선택')+'</b>',row(...[1,2,3].map(i=>btn('clan',i,clans[i]+' '+(d.clans?.[i]||0),!!d.clan))),
      '10초 이상 랭킹전에서 승리 5 · 무승부 2 · 패배 1 명예')+
      card('<b>시즌 순위</b>',leaders||'첫 경기를 시작해 보세요.')+card('<b>다음 시즌 칭호</b>','명예 5 별빛 셰프 · 30 황금 셰프 · 100 왕실 총주방장')
     $('footer').textContent='28일 시즌 · 이전 시즌 명예 '+(d.previous||0)+' · 길드별 명예 합산'
    }
   }catch(e){if(room===r)menu(e.message)}
   finally{r.busy=false}
  }
  await refresh(op)
  if(room===r)r.loop=setInterval(()=>refresh(boss?'boss':'board'),boss?1200:12000)
 }
 function connect(mode){
  let match=null
  if(!mode){
   const code=$('input').value.trim()
   if(!/^[\w-]{22}$/.test(code)||encode(decode(code))!==code){$('footer').textContent='22자리 코드를 확인하세요.';return}
   match=Array.from(decode(code),x=>x.toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.*)$/, '$1-$2-$3-$4-$5')
  }
  dispose()
  room=findDuel({root,btn,card,render,menu,invite:mode||'join',match,encode})
 }
 async function exit(){
  if(room?.game&&!room.game.end&&!confirm('경기에서 나갈까요?'))return
  dispose();close()
 }
 root.host.parentElement.oncancel=e=>{e.preventDefault();exit()}
 root.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const {op,x}=b.dataset
  if(op==='close'||op==='leave')return exit()
  if(op==='form'){dispose();close();window.nyamSysUI.open('form');return}
  if(op==='account'){dispose();close();window.chefCloud.open();return}
  if(op==='volley')return room?.start?.()
  if(op==='hit')return room?.strike?.(x)
  if(['clan','board','boss'].includes(op))return season(op,x)
  if(op==='find'||op==='rank'){dispose();room=findDuel({root,btn,card,render,menu,ranked:op==='rank'});return}
  if(op==='cancel')return menu()
  if(op==='play')return room?.move(x)
  if(op==='copy'){
   try{await navigator.clipboard.writeText(room.code);$('footer').textContent='복사 완료 · 친구에게 코드를 보내세요.'}
   catch{$('input')?.select();$('footer').textContent='선택한 코드를 길게 눌러 복사하세요.'}
  }
  if(op==='host'||op==='join')connect(x)
 })
 menu()
}
