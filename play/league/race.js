// 본게임 대결: 두 사람이 같은 씨앗의 같은 스테이지를 자기 요리몬으로 동시에 한다.
// 서버(nyam_race)는 진행 상황만 주고받는다. 먼저 깨면 승리, 먼저 무너지면 패배.
const endpoint='https://ndjxebbrkgwxagywnvmy.supabase.co/rest/v1/rpc/nyam_race'
const apikey='sb_publishable_G-CzZXjComRdkWeV8s9DAw_6f8gdk0w'
const name='fd-arena-guest-v1'
function token(){
 let t=localStorage.getItem(name)
 if(!/^[a-f0-9]{64}$/.test(t)){t=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem(name,t)}
 return t
}
async function call(op,id=null,data={}){
 const r=await fetch(endpoint,{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({token:token(),op,race_id:id,data}),signal:AbortSignal.timeout(5500)})
 if(!r.ok)throw Error('race '+r.status)
 return r.json()
}
let ready=null
export const raceReady=()=>ready??=call('ping').then(d=>d?.ok===true,()=>false)
const S=()=>window.nyamSys
const myStage=()=>{try{const f=S().frontier(0);return Math.max(1,Math.min(400,(f.w-1)*10+f.l))}catch{return 1}}
const chip=()=>{
 let e=document.getElementById('raceChip')
 if(!e){e=document.createElement('div');e.id='raceChip';e.setAttribute('role','status');document.body.append(e)}
 return e
}
export function race({root,btn,card,menu,close,encode,match=null}){
 const $=s=>root.querySelector(s)
 let id=match,stopped=false,timer,phase='room',fails=0,info=null,over=null,sent=false,hidden=false
 const room={code:'',stop(){
  if(stopped)return
  stopped=true;clearTimeout(timer);document.getElementById('raceChip')?.remove()
  if(window.nyamRace===api)delete window.nyamRace
  if(id&&!over)call('leave',id).catch(()=>{})
 }}
 // 전투 쪽(sys-battle)이 부르는 곳
 const api={
  // 내 판이 끝났다. 서버가 이미 승패를 정했으면 그것을 따르고, 아니면 내 결과를 알린다.
  settle(won){
   if(!over){over={win:won,text:won?'상대보다 먼저 깼어요':'상대보다 먼저 무너졌어요'};if(!sent){sent=true;call('post',id,{...snap(),done:won?'won':'lost'}).catch(()=>{})}}
   clearTimeout(timer);document.getElementById('raceChip')?.remove()
   return over
  },
  done(){room.stop()}
 }
 const snap=()=>{try{return {wave:player.wave|0,foes:player.enemies.length|0,limit:defeatLimit()|0,time:Math.round(player.time||0)}}catch{return {}}}
 function begin(d){
  phase='play'
  const n=Math.max(1,Math.min(400,d.stage|0)),w=Math.ceil(n/10),l=(n-1)%10+1
  info={...S().stageInfo(w,l,0),race:true,key:'race:'+id}
  window.nyamRace=api
  globalThis.nyamRaceSeed=Number(d.seed)>>>0
  let ok=false
  try{ok=window.nyamSysBattle.start(info)}finally{delete globalThis.nyamRaceSeed}
  if(!ok){phase='room';delete window.nyamRace;return menu('전투를 시작하지 못했어요. 하던 판을 끝내고 다시 해 주세요.')}
  hidden=true;close(true)
  chip().textContent='상대 준비 중'
 }
 function show(d){
  const foe=d.foe||{},c=chip()
  c.textContent=foe.wave?'상대 '+foe.wave+'웨이브 · 적 '+(foe.foes|0)+(foe.limit?'/'+foe.limit:''):'상대 준비 중'
  c.dataset.hot=foe.limit&&foe.foes>=foe.limit*.7?'1':''
 }
 function verdict(d){
  if(over)return
  const mine=d.winner===d.seat
  over={win:d.winner===0?null:mine,text:d.why==='left'?'상대가 나갔어요':d.why==='time'?'시간이 다 됐어요':mine?(d.why==='clear'?'상대보다 먼저 깼어요':'상대가 먼저 무너졌어요'):(d.why==='clear'?'상대가 먼저 깼어요':'상대보다 먼저 무너졌어요')}
  sent=true
  // 아직 하고 있으면 판을 끝낸다. 결과 창은 전투 쪽이 settle 로 받아 띄운다.
  // 준비 시간에는 판이 스스로 끝나지 않으므로 결과 창을 직접 부른다.
  try{if(player.sysKey===info.key&&player.status==='live'){player.status=over.win===false?'lost':'won';window.nyamSysBattle.raceEnd()}}catch{}
 }
 async function tick(){
  clearTimeout(timer)
  if(stopped)return
  let delay=phase==='play'?1000:1200
  try{
   const d=await call(id?(phase==='play'?'post':match&&phase==='room'&&!room.joined?'join':'poll'):'host',id,phase==='play'?snap():{stage:myStage()})
   if(stopped){if(!id&&d.id)call('leave',d.id).catch(()=>{});return}
   fails=0
   if(d.expired){if(phase==='play'){verdict({winner:1,seat:1,why:'left'});return}return menu(match?'방 코드가 맞지 않거나 이미 시작한 방이에요.':'기다리는 시간이 끝났어요. 다시 만들어 주세요.')}
   id=d.id;room.joined=true
   if(phase==='play'){
    try{if(player.sysKey!==info.key){over={win:false,text:'판을 나갔어요'};return room.stop()}}catch{}
    if(d.winner!==null&&d.winner!==undefined){verdict(d);return}
    show(d)
   }else if(d.waiting){
    if(!room.code){
     room.code='R'+encode(id.replaceAll('-','').match(/../g).map(x=>parseInt(x,16)))
     $('main').innerHTML=card('<b>본게임 대결 · 친구를 기다리는 중</b>','<input readonly aria-label="초대 코드" value="'+room.code+'" style="font:16px monospace;text-align:center;width:min(320px,90%)">',btn('copy','','코드 복사'),btn('cancel','','취소'))
     $('footer').textContent='5분 안에 친구에게 코드를 보내세요 · 같은 스테이지를 자기 요리몬으로 겨뤄요'
    }
    delay=1500
   }else if(d.winner!==null&&d.winner!==undefined){return menu('이미 끝난 대결이에요.')}
   else if(d.start_in>250){
    const n=Math.max(1,Math.min(400,d.stage|0))
    $('header').innerHTML='<b>본게임 대결</b>'
    $('main').innerHTML=card('<h2>'+Math.ceil(d.start_in/1000)+'</h2>','<b>'+Math.ceil(n/10)+'-'+((n-1)%10+1)+' 스테이지</b>','먼저 깨면 승리 · 먼저 무너지면 패배')
    $('footer').textContent='같은 적, 같은 카드 순서 · 배속은 2배까지'
    delay=Math.min(500,d.start_in-200)
   }else{begin(d);if(phase!=='play')return}
  }catch{
   if(stopped)return
   if(++fails>=(phase==='play'?12:3)){
    if(phase==='play'){verdict({winner:0,seat:1,why:'time'});over.text='서버와 연결이 끊겼어요';return}
    return menu('대결 서버에 연결할 수 없어요. 다시 시도해 주세요.')
   }
  }
  // 산 배속이 승패를 가르지 않게 2배까지만
  if(phase==='play')try{if(speed>2)speed=2}catch{}
  timer=setTimeout(tick,Math.max(150,delay))
 }
 $('header').innerHTML='<b>본게임 대결</b>'+btn('cancel','','취소')
 $('main').innerHTML=card('<b>'+(match?'방에 들어가는 중…':'방을 만드는 중…')+'</b>')
 $('footer').textContent='같은 스테이지를 자기 요리몬으로 겨뤄요'
 tick()
 return room
}
