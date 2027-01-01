import {compete} from './cloud.js?v=wave22'
const endpoint='https://ndjxebbrkgwxagywnvmy.supabase.co/rest/v1/rpc/nyam_duel'
const apikey='sb_publishable_G-CzZXjComRdkWeV8s9DAw_6f8gdk0w'
export function findDuel({root,btn,card,render,menu,ranked=false,invite='',match=null,encode}){
 const $=s=>root.querySelector(s)
 const name='fd-arena-guest-v1'
 let token=localStorage.getItem(name)
 if(!/^[a-f0-9]{64}$/.test(token)){
  token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
  localStorage.setItem(name,token)
 }
 let id=null,stopped=false,timer,busy=false,move='',failures=0
 const room={move(x){move=x;if(!busy)poll()},stop(){
  if(stopped)return
  stopped=true;clearTimeout(timer)
  if(id)call('leave').catch(()=>{})
 }}
 async function call(op){
  if(ranked)return compete(op,id)
  const response=await fetch(invite?endpoint.replace('nyam_duel','nyam_invite'):endpoint,{method:'POST',headers:{apikey,'Content-Type':'application/json'},
   body:JSON.stringify({token,op,match_id:id||match}),signal:AbortSignal.timeout(5500)})
  if(!response.ok)throw Error('arena '+response.status)
  return response.json()
 }
 function wait(label){
  $('main').innerHTML=card('<b>'+label+'</b>',btn('cancel','','취소'))
  $('footer').textContent=ranked?'균등 랭킹전 · 포기하면 패배합니다.':'공개 일반전 · 실제 유저끼리만 매칭돼요 · 상대가 없으면 잠시 뒤 다시 찾아 주세요'
 }
 async function poll(){
  clearTimeout(timer)
  busy=true
  const action=id?move||'poll':invite||'find'
  move=''
  let delay=850
  try{
   const data=await call(action)
   if(stopped){
    if(!id&&data.id){id=data.id;call('leave').catch(()=>{})}
    return
   }
   failures=0
   if(data.expired)return menu(invite?'초대 코드가 유효하지 않거나 이미 입장한 방입니다.':'대기 시간이 끝났어요. 다시 찾아주세요.')
   id=data.id
   const {seat,game}=data
   if(game.end){
    stopped=true
    const result=({clear:'협동 성공',lost:'협동 실패',left:'상대가 나갔습니다',draw:'무승부'})[game.end]||(game.end===(seat===1?'one':'two')?'승리':'패배')
    $('header').innerHTML='<b>경기 종료</b>'+btn('close','','닫기')
    $('main').innerHTML=card('<h2>'+result+'</h2>',game.tick+'초 · 내 체력 '+game.players[seat].hp,btn('cancel','','대기실'))
    $('footer').textContent=invite?'친구 경기 · 랭킹 제외':ranked?'랭킹전 · 시즌 순위에서 결과를 확인하세요.':'공개 일반전 · 랭킹에 반영되지 않아요.'
    // 하루 첫 온라인 경기(20초 넘게 한 것)에 뽑기권 2장. 기기에서만 세므로 작게 준다.
    try{const S=window.nyamSys,day=S.dayKey();if(game.end!=='left'&&game.tick>=20&&S.state.leagueDay!==day){S.state.leagueDay=day;S.grant({tickets:2});if(S.save())$('footer').textContent='오늘의 첫 온라인 경기 · 뽑기권 2장을 받았어요'}}catch{}
    return
   }
   if(data.waiting){
    delay=1500
    if(invite&&!room.code){
     room.code=encode(id.replaceAll('-','').match(/../g).map(x=>parseInt(x,16)))
     $('main').innerHTML=card('<b>'+(invite==='coop'?'협동 방어':'친선전')+' · 친구를 기다리는 중</b>',
      '<input readonly aria-label="초대 코드" value="'+room.code+'" style="font:16px monospace;text-align:center;width:min(300px,90%)">',
      btn('copy','','코드 복사'),btn('cancel','','취소'))
     $('footer').textContent='5분 안에 친구에게 초대 코드를 보내세요.'
    }
   }
   else if(data.starting)wait('상대를 찾았어요! 곧 시작합니다.')
   else {room.game=game;render(game,seat,!invite,ranked)}
  }catch{
   if(stopped)return
   if(++failures>=3)return menu('대전 서버에 연결할 수 없어요. 다시 시도해 주세요.')
   $('footer').textContent='서버에 다시 연결 중…'
  }
  busy=false
  timer=setTimeout(poll,move?0:delay)
 }
 wait(invite?'방에 연결 중…':'상대를 찾는 중…')
 poll()
 return room
}
