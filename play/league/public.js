import {compete} from './cloud.js?v=season1'
const endpoint='https://ndjxebbrkgwxagywnvmy.supabase.co/rest/v1/rpc/nyam_duel'
const apikey='sb_publishable_G-CzZXjComRdkWeV8s9DAw_6f8gdk0w'
export function findDuel({root,btn,card,render,menu,ranked=false}){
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
  const response=await fetch(endpoint,{method:'POST',headers:{apikey,'Content-Type':'application/json'},
   body:JSON.stringify({token,op,match_id:id}),signal:AbortSignal.timeout(5500)})
  if(!response.ok)throw Error('arena '+response.status)
  return response.json()
 }
 function wait(label){
  $('main').innerHTML=card('<b>'+label+'</b>',btn('cancel','','취소'))
  $('footer').textContent=ranked?'균등 랭킹전 · 포기하면 패배합니다.':'공개 일반전 · 실제 유저끼리만 매칭됩니다.'
 }
 async function poll(){
  clearTimeout(timer)
  busy=true
  const action=id?move||'poll':'find'
  move=''
  let delay=850
  try{
   const data=await call(action)
   if(stopped){
    if(!id&&data.id){id=data.id;call('leave').catch(()=>{})}
    return
   }
   failures=0
   if(data.expired)return menu('대기 시간이 끝났어요. 다시 찾아주세요.')
   id=data.id
   const {seat,game}=data
   if(game.end){
    stopped=true
    const result=({left:'연결 또는 대전 종료',draw:'무승부'})[game.end]||(game.end===(seat===1?'one':'two')?'승리':'패배')
    $('header').innerHTML='<b>경기 종료</b>'+btn('close','','닫기')
    $('main').innerHTML=card('<h2>'+result+'</h2>',game.tick+'초 · 내 체력 '+game.players[seat].hp,btn('cancel','','대기실'))
    $('footer').textContent=ranked?'랭킹전 · 시즌 순위에서 결과를 확인하세요.':'공개 일반전 · 랭킹과 보상에 반영되지 않아요.'
    return
   }
   if(data.waiting)delay=1500
   else if(data.starting)wait('상대를 찾았어요! 곧 시작합니다.')
   else {room.game=game;render(game,seat,true,ranked)}
  }catch{
   if(stopped)return
   if(++failures>=3)return menu('대전 서버에 연결할 수 없어요. 다시 시도해 주세요.')
   $('footer').textContent='서버에 다시 연결 중…'
  }
  busy=false
  timer=setTimeout(poll,move?0:delay)
 }
 wait('상대를 찾는 중…')
 poll()
 return room
}
