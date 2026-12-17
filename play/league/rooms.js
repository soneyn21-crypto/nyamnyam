import {compete} from './cloud.js?v=season1'
import {findDuel} from './public.js?v=season1'
// Private, unranked play for static hosting. Paho MQTT 1.1.0 (EDL 1.0).
// The broker sees ephemeral topics and ciphertext. No user ID or save data.
let library
function loadClient(){
 if(!library)library=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src=new URL('./vendor/paho-mqtt-min.js',import.meta.url)
  s.onload=resolve
  s.onerror=()=>{library=null;reject(new Error('relay unavailable'))}
  document.head.append(s)
 })
 return library
}
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const encode=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const text=new TextEncoder()
const modes=['coop','duel']
const unit=()=>({hp:100,gold:30,foes:0,atk:4,ready:0,shield:0})
const commands=['0','1','2','send']
function play(g,id,x){
 const a=g.players[id],b=g.players[3-id],cost=[14,9,12,18][commands.indexOf(x)]
 if(!cost||a.ready>g.tick||a.gold<cost||g.end)return false
 a.gold-=cost
 a.ready=g.tick+1
 if(x==='0')a.atk++
 if(x==='1')a.foes=Math.max(0,a.foes-40)
 if(x==='2'){a.hp=Math.min(100,a.hp+14);a.shield+=5}
 if(x==='send'){
  if(g.mode==='coop'){b.shield+=20;b.foes=Math.max(0,b.foes-30)}
  else b.foes+=25
 }
 return true
}
function step(g){
 g.tick++
 const {1:a,2:b}=g.players
 for(const p of [a,b]){
  p.gold+=3
  p.foes=Math.max(0,p.foes+4+Math.floor(g.tick/5)-p.atk)
  if(p.foes>12){
   const damage=Math.min(12,Math.floor(p.foes/5))
   p.hp=Math.max(0,p.hp-Math.max(0,damage-p.shield))
   p.shield=Math.max(0,p.shield-damage)
  }
 }
 if(g.tick<60&&a.hp&&b.hp)return
 const diff=a.hp-b.hp||b.foes-a.foes||a.atk-b.atk
 g.end=g.mode==='coop'?(a.hp&&b.hp?'clear':'lost'):(!diff||(!a.hp&&!b.hp)?'draw':diff>0?'one':'two')
}
// Never insert remote strings into the game's HTML renderer.
function valid(g){
 return g&&modes.includes(g.mode)&&g.start===0&&Number.isInteger(g.tick)&&g.tick>=0&&g.tick<=60&&
 [null,'clear','lost','draw','one','two','left'].includes(g.end)&&g.players&&
 Object.keys(g.players).length===2&&[1,2].every(i=>{
  const a=g.players[i]
  return a&&Object.keys(a).length===6&&Object.keys(unit()).every(k=>Number.isInteger(a[k])&&a[k]>=0&&a[k]<5000)
 })
}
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
  try{old.client.disconnect()}catch{}
 }
 function menu(msg=''){
  dispose()
  $('header').innerHTML='<b>셰프 리그 · 온라인</b>'+btn('close','','닫기')
  $('main').innerHTML=card(btn('find','','<img src="art/kitchen/battle.webp" alt=""> 공개 대전 찾기'),'60초 일반전 · 초대 없이 자동 매칭 · 랭킹 제외')+
   row(btn('board','','<img src="art/kitchen/trophy.webp" alt=""> 시즌 · 길드전'),btn('boss','','<img src="art/boss-369.webp" alt=""> 월드 보스'),btn('account','','계정'))+
   card('<b>친구와 플레이</b>',
   row(btn('host','duel','<img src="art/kitchen/battle.webp" alt=""> 친선전 만들기'),btn('host','coop','<img src="art/kitchen/friends.webp" alt=""> 협동전 만들기')))+
   row('<input placeholder="받은 방 코드" aria-label="방 코드" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="40">',btn('join','','입장'))+
   '<small>방장이 판정하는 비공식 경기 · 랭킹과 보상에 반영되지 않아요.<br>방 생성·입장 시 EMQX 공개 테스트 중계망에 암호화된 경기 데이터만 전송해요.</small>'
  $('footer').textContent=msg||'친구에게 방 코드를 보내거나 받은 코드를 입력하세요.'
 }
 const clans=['','불꽃','파도','숲']
 async function season(op,x){
  if(!window.chefCloud?.user){$('footer').textContent='시즌과 월드 보스는 계정 로그인 후 참여할 수 있어요.';return}
  if(op==='clan'&&!confirm(clans[x]+' 길드에 시즌 종료까지 소속됩니다. 가입할까요?'))return
  dispose()
  const r=room={}
  const boss=op==='boss'||op==='hit'
  $('header').innerHTML='<b>'+(boss?'월드 보스':'균등 랭킹전 · 시즌')+'</b>'+btn('cancel','','돌아가기')
  async function refresh(cmd){
   if(room!==r||r.busy)return
   r.busy=true
   try{
    const d=await compete(cmd,null,Number(x)||null)
    if(room!==r)return
    if(boss){
     const names=['','불','물','풀']
     $('main').innerHTML=card('<b>월드 보스 '+(1+Math.floor(d.total/30000))+'단계 · 남은 체력 '+(30000-d.total%30000)+'</b>',
      '<progress max="30000" value="'+(30000-d.total%30000)+'"></progress>',
      '내 누적 피해 '+d.mine+' · 약점 '+names[d.weak],
      row(...[1,2,3].map(i=>btn('hit',i,names[i]+' 공격'+(d.weak===i?' ×3':''),d.wait>0))))
     $('footer').textContent='모두 함께 공격 · 약점은 6초마다 변경 · '+(d.wait?d.wait+'초 후 공격 가능':'공격 준비 완료')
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
 async function connect(mode){
  const host=modes.includes(mode)
  const code=host?encode(random(16)):$('input').value.trim()
  if(!/^[\w-]{22}$/.test(code)||encode(decode(code))!==code){$('footer').textContent='22자리 방 코드를 다시 확인하세요.';return}
  dispose()
  const r=room={host,code,seq:0,seen:0,id:encode(random(12)),last:Date.now()}
  $('main').innerHTML=card('연결 중…',btn('cancel','','취소'))
  await loadClient()
  const key=await crypto.subtle.importKey('raw',decode(code),'AES-GCM',false,['encrypt','decrypt'])
  const channel='nyam-private/v1/'+encode(new Uint8Array(await crypto.subtle.digest('SHA-256',decode(code))))
  if(room!==r)return
  const tx=channel+(host?'/a':'/b'),rx=channel+(host?'/b':'/a')
  const client=r.client=new window.Paho.Client('wss://broker.emqx.io:8084/mqtt',r.id)
  function fail(){if(room===r)menu('연결이 끊겼어요. 네트워크를 확인하고 새 방에서 다시 시도하세요.')}
  client.onConnectionLost=fail
  let queue=Promise.resolve()
  r.send=data=>queue=queue.then(async()=>{
   if(room!==r)return
   const iv=random(12)
   const payload=text.encode(JSON.stringify({id:r.id,seq:++r.seq,...data}))
   const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:text.encode(tx)},key,payload)
   if(room===r)client.send(tx,encode(iv)+encode(new Uint8Array(cipher)),0,false)
  }).catch(fail)
  function show(){
   const g=r.game
   if(!g.end){
    render(g,host?1:2)
    return
   }
   const winner=host?'one':'two'
   const result=({clear:'협동 성공',lost:'협동 실패',left:'상대가 나갔습니다',draw:'무승부'})[g.end]||(g.end===winner?'승리':'패배')
   $('header').innerHTML='<b>경기 종료</b>'+btn('close','','닫기')
   $('main').innerHTML=card('<h2>'+result+'</h2>',g.tick+'초 · 내 체력 '+g.players[host?1:2].hp,btn('cancel','','대기실'))
   $('footer').textContent='친구 경기 결과는 랭킹에 반영되지 않아요.'
   clearInterval(r.loop)
  }
  function publish(){
   show()
   r.send({to:r.remote,g:r.game})
  }
  client.onMessageArrived=async m=>{
   try{
    if(room!==r||m.payloadBytes.length>2048||r.game?.end)return
    const data=m.payloadString
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(data.slice(0,16)),additionalData:text.encode(rx)},key,decode(data.slice(16)))
    const v=JSON.parse(new TextDecoder().decode(plain))
    if(room!==r||r.game?.end||typeof v.id!=='string'||v.id.length!==16||!Number.isSafeInteger(v.seq)||v.seq<=r.seen||(r.remote&&v.id!==r.remote))return
    if(!host&&(v.to!==r.id||!valid(v.g)))return
    if(host&&!r.remote&&v.cmd!=='hello')return
    r.last=Date.now();r.seen=v.seq;r.remote=v.id
    if(!host){r.game=v.g;show();return}
    if(!r.game){
     r.game={mode,start:0,tick:0,end:null,players:{1:unit(),2:unit()}}
     r.started=Date.now()
     publish()
    }else if(v.cmd==='leave'){r.game.end='left';publish()}
    else if(play(r.game,2,v.cmd))publish()
   }catch{/* Invalid or unrelated packets on a public broker are ignored. */}
  }
  r.move=x=>{
   if(!r.game||r.game.end)return
   if(!host)r.send({cmd:x})
   else if(play(r.game,1,x))publish()
  }
  function ready(){
   if(room!==r)return
   r.last=Date.now()
   $('main').innerHTML=host?card('<b>'+(mode==='coop'?'협동 방어':'친선전')+' · 상대를 기다리는 중</b>',
    '<input readonly aria-label="초대 코드" value="'+code+'" style="font:16px monospace;text-align:center;width:min(300px,90%)">',
    row(btn('copy','','코드 복사'),btn('cancel','','취소'))):card('방을 찾고 있어요…',btn('cancel','','취소'))
   $('footer').textContent=host?'상대가 입장하면 바로 시작해요. 5분 후 방이 닫혀요.':'두 기기에서 게임 화면을 열어 두세요.'
   if(!host)r.send({cmd:'hello'})
   r.loop=setInterval(()=>{
    if(room!==r)return
    if(Date.now()-r.last>(r.game?15000:host?300000:20000)){menu('대기 시간이 끝났어요. 새 방을 만들거나 코드를 확인하세요.');return}
    if(!host){r.send({cmd:r.game?'ping':'hello'});return}
    if(!r.game)return
    const elapsed=Math.floor((Date.now()-r.started)/1000)
    while(!r.game.end&&r.game.tick<elapsed)step(r.game)
    publish()
   },1000)
  }
  client.connect({mqttVersion:4,useSSL:true,timeout:10,cleanSession:true,onFailure:fail,onSuccess:()=>{
   if(room!==r){client.disconnect();return}
   client.subscribe(rx,{timeout:8,onFailure:fail,onSuccess:ready})
  }})
 }
 async function exit(){
  const r=room
  if(r?.game&&!r.game.end){
   if(!confirm('경기에서 나갈까요?'))return
   if(r.stop){dispose();close();return}
   if(r.host){r.game.end='left';await r.send({to:r.remote,g:r.game})}
   else await r.send({cmd:'leave'})
  }
  dispose();close()
 }
 root.host.parentElement.oncancel=e=>{e.preventDefault();exit()}
 root.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const {op,x}=b.dataset
  if(op==='close'||op==='leave')return exit()
  if(op==='account'){dispose();close();window.chefCloud.open();return}
  if(['clan','board','boss','hit'].includes(op))return season(op,x)
  if(op==='find'||op==='rank'){dispose();room=findDuel({root,btn,card,render,menu,ranked:op==='rank'});return}
  if(op==='cancel')return menu()
  if(op==='play')return room?.move(x)
  if(op==='copy'){
   try{await navigator.clipboard.writeText(room.code);$('footer').textContent='복사 완료 · 친구에게 코드를 보내세요.'}
   catch{$('input')?.select();$('footer').textContent='선택한 코드를 길게 눌러 복사하세요.'}
  }
  if(op==='host'||op==='join')connect(x).catch(err=>{console.warn(err.message);menu('연결할 수 없어요. 다시 시도하세요.')})
 })
 menu()
}
