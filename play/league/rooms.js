import {raid} from './raid.js?v=one41'
import {compete,rank,rankTop} from './cloud.js?v=rank1'
import {findDuel} from './public.js?v=wave24'
import {race,raceReady} from './race.js?v=race1'
const encode=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
export function rooms({root,btn,row,card,close,render,name=''}){
 const $=s=>root.querySelector(s)
 let room
 // 순위표: 이름·칭호·대표 요리몬·기록. 서버가 준 글자는 그대로 넣지 않고 다듬어 쓴다.
 const S=window.nyamSys
 const safe=(t,n=12)=>String(t??'').replace(/[^가-힣a-zA-Z0-9_ ]/g,'').trim().slice(0,n)
 const title=p=>p>=100?'왕실 총주방장':p>=30?'황금 셰프':p>=5?'별빛 셰프':''
 const myCard=()=>{
  const slots=(S.state.form?.slots||[]).filter(id=>id&&S.owned(id)).slice(0,5)
  return {name:safe(name)||'셰프',hero:safe(S.heroes().find(h=>h.id===window.chefDeck?.current)?.name),deck:slots,stage:Math.max(0,...Object.values(S.state.camp?.prog||{}).map(Number).filter(Number.isFinite))}
 }
 const face=id=>{const u=S.byId[id];if(!u)return '';const e=S.eventPortrait(id);const a=window.art53?.draw(id,1)||(e?'<img src="'+e+'" alt="">':'');return a?'<i title="'+safe(u.name,20)+'">'+a+'</i>':''}
 const who=(l,i)=>{
  const n=Number(l.number)||0,known=typeof l.name==='string'
  return '<div class="hall'+(i<3?' top'+(i+1):'')+'"><b>'+(i+1)+'</b><span>'+
   '<strong>'+(known?safe(l.name)||'셰프':'셰프')+' <small>#'+n+'</small></strong>'+
   '<em>'+[title(Number(l.previous)||0),known&&l.hero?safe(l.hero)+' 셰프':'',known&&l.stage>0?'모험 '+Math.min(9999,l.stage|0)+'판':'',known&&l.games>0?(l.games|0)+'전':''].filter(Boolean).join(' · ')+'</em></span>'+
   '<span class="deck">'+(known&&Array.isArray(l.deck)?l.deck.slice(0,5).map(x=>typeof x==='string'?face(x):'').join(''):'')+'</span>'+
   '<u>'+(Number(l.points)||0)+'점</u></div>'
 }
 let raceOn=null // 본게임 대결: 서버에 함수가 있을 때만 단추를 보인다
 let hallOn=null // null 모름, false 서버에 없음, 배열이면 마지막으로 받은 순위
 async function hall(){
  dispose()
  const r=room={}
  $('header').innerHTML='<b>시즌 랭킹</b>'+btn('cancel','','돌아가기')
  $('main').innerHTML=card('<b>순위를 불러와요</b>')
  const list=await rankTop()
  if(room!==r)return
  if(!list){hallOn=false;return menu('랭킹을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.')}
  hallOn=list
  $('main').innerHTML=list.length?card('<b>상위 '+list.length+'명</b>',list.map(who).join('')):card('<b>아직 순위가 없어요</b>','랭킹전을 한 판 하면 첫 줄에 이름이 올라가요.')
  $('footer').textContent='최근 28일 접속 기준 · 랭킹전은 계정 로그인 뒤 참여해요'
 }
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
  if(raceOn===null){raceOn=false;raceReady().then(ok=>{if(ok){raceOn=true;if(!room)menu(msg)}})}
  if(hallOn===null){hallOn=false;rankTop().then(l=>{if(l){hallOn=l;if(!room)menu(msg)}})}
  $('header').innerHTML='<b>셰프 리그 · 온라인</b>'+btn('form','','덱 편성')+btn('close','','닫기')
  $('main').innerHTML=card(btn('find','','<img src="art/kitchen/battle.webp" alt=""> 공개 대전 찾기'),'60초 일반전 · 초대 없이 자동 매칭 · 랭킹 제외',hallOn?btn('hall','','<img src="art/kitchen/ladder.webp" alt=""> 랭킹 보기'):'')+
   row(btn('board','','<img src="art/kitchen/trophy.webp" alt=""> 시즌 · 길드전'),btn('boss','','<img src="art/v53/boss40.webp" alt=""> 월드 보스'),btn('account','','계정'))+
   card('<b>친구와 플레이</b>',
   row(btn('host','duel','<img src="art/kitchen/battle.webp" alt=""> 친선전 만들기'),btn('host','coop','<img src="art/kitchen/friends.webp" alt=""> 협동전 만들기')),
   raceOn?btn('race','','<img src="art/kitchen/flag.webp" alt=""> 본게임 대결 만들기'):'')+
   row('<input placeholder="받은 방 코드" aria-label="방 코드" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="40">',btn('join','','입장'))+
   (window.perf53?btn('report','','측정 결과'):'')+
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
   $('footer').textContent='토벌 기록을 불러와요'
   Object.assign(r,raid(root,btn,element=>{
    if(room!==r||r.busy)return false
    refresh('hit',element)
    return true
   }))
  }
  $('header').innerHTML='<b>'+(boss?'월드 보스':'균등 랭킹전 · 시즌')+'</b>'+btn('cancel','','돌아가기')
  // On a lost hit response, reconcile with the next read. Never replay the write.
  let failures=0,uncertain=false
  async function refresh(cmd,choice=x){
   if(room!==r||r.busy)return
   r.busy=true
   try{
    let d=null
    if(!boss&&cmd==='board'&&!r.carded){r.carded=1;d=await rank(myCard()).catch(()=>null);if(d)r.cards=d.leaders}
    if(!d)d=await compete(cmd,null,Number(choice)||null)
    if(room!==r)return
    if(boss){
     if(!d||![d.mine,d.total,d.weak,d.wait].every(Number.isFinite)||d.wait<0||d.wait>3||d.mine<0||d.total<d.mine||![1,2,3].includes(d.weak))throw Error('토벌 기록을 확인할 수 없어요.')
     r.sync(d,cmd==='hit'||uncertain,failures>0)
     failures=0;uncertain=false
    }else{
     const badge=d.previous>=100?'왕실 총주방장':d.previous>=30?'황금 셰프':d.previous>=5?'별빛 셰프':''
     const known=new Map((r.cards||[]).map(l=>[l.number,l]))
     const leaders=(d.leaders||[]).map((l,i)=>who({...known.get(l.number),...l,name:l.name??known.get(l.number)?.name},i)).join('')
     $('main').innerHTML=card('<b>'+(badge?'★ '+badge+' · ':'')+'셰프 #'+d.number+' · '+d.points+'점 · '+d.games+'전 · 명예 '+d.honor+'</b>',
      btn('rank','','<img src="art/kitchen/battle.webp" alt=""> 랭킹 대전 찾기'),'승리 +20 · 패배 −20 · 동일 능력치')+
      card('<b>길드전 · '+(clans[d.clan]||'시즌 길드 선택')+'</b>',row(...[1,2,3].map(i=>btn('clan',i,clans[i]+' '+(d.clans?.[i]||0),!!d.clan))),
      '10초 이상 랭킹전에서 승리 5 · 무승부 2 · 패배 1 명예')+
      card('<b>시즌 순위</b>',leaders||'첫 경기를 시작해 보세요.')+card('<b>다음 시즌 칭호</b>','명예 5 별빛 셰프 · 30 황금 셰프 · 100 왕실 총주방장')
     $('footer').textContent='28일 시즌 · 이전 시즌 명예 '+(d.previous||0)+' · 길드별 명예 합산'
    }
   }catch(e){
    if(room!==r)return
    if(!boss||/로그인|계정/.test(e.message)||++failures>=4){menu(e.message);return}
    uncertain ||= cmd==='hit'
    r.disconnect()
   }
   finally{r.busy=false}
  }
  await refresh(op)
  if(room===r)r.loop=setInterval(()=>refresh(boss?'boss':'board'),boss?1200:12000)
 }
 function connect(mode){
  let match=null
  if(!mode){
   const code=$('input').value.trim()
   if(/^R[\w-]{22}$/.test(code)&&encode(decode(code.slice(1)))===code.slice(1)){
    const m=Array.from(decode(code.slice(1)),x=>x.toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.*)$/, '$1-$2-$3-$4-$5')
    dispose();room=race({root,btn,card,menu,close,encode,match:m});return
   }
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
  if(op==='report')return window.perf53?.show()
  if(op==='deploy')return room?.start?.()
  if(op==='soup'||op==='burst')return room?.powerMove?.(op==='soup')
  if(op==='guard')return room?.block?.()
  if(op==='hall')return hall()
  if(op==='race'){dispose();room=race({root,btn,card,menu,close,encode});return}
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
