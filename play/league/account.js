(()=>{
 if(location.hostname.endsWith('.github.io')){
  const b=document.createElement('button')
  b.id='chefAccount'
  b.textContent='계정 안내'
  const open=()=>alert('현재 기기에 자동 저장됩니다. 온라인 일반전과 친구 대전은 게스트로 이용할 수 있어요. 계정 가입과 기기 간 저장은 서버 연결 후 지원됩니다.')
  b.onclick=open
  document.getElementById('guest').after(b)
  window.chefCloud={user:'',open,save:async()=>{}}
  return
 }
 const keys=['nyam.recipe.solo.progress.v1',...['collection','heroes','tutorial','foil','stageUnlock','nick','sys','firstGuide'].map(x=>'nyamnyam.play.'+x+'.v1')]
 const snapshot=()=>Object.fromEntries(keys.filter(k=>localStorage.getItem(k)!=null).map(k=>[k,localStorage.getItem(k)]))
 function restore(values){for(const k of keys)typeof values[k]==='string'?localStorage.setItem(k,values[k]):localStorage.removeItem(k)}
 const request=async body=>{
  const r=await fetch('/account-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:JSON.stringify(body).length<15000})
  if(!r.ok)throw Error('서버에 연결하지 못했습니다')
  const d=await r.json()
  if(d.error)throw Error(d.error)
  return d
 }
 const user=localStorage.getItem('fdp-user')||''
 let rev=Number(localStorage.getItem('fdp-rev')),last=localStorage.getItem('fdp-synced'),saving,stopped=false,status=''
 function update(v){status=v;const el=document.getElementById('cloudNote');if(el)el.textContent=v}
 async function save(){
  if(!user||stopped||user!==localStorage.getItem('fdp-user'))return
  if(saving)return saving
  const data=snapshot(),str=JSON.stringify(data)
  if(str===last)return
  saving=request({op:'save',name:user,rev,snapshot:data}).then(d=>{
   rev=d.rev;last=str;localStorage.setItem('fdp-rev',rev);localStorage.setItem('fdp-synced',last);update('동기화 완료')
  }).catch(e=>{update(e.message);if(e.message.includes('로그인'))stopped=true}).finally(()=>saving=null)
  return saving
 }
 const button=document.createElement('button')
 button.id='chefAccount'
 button.textContent=user?user+' · 계정':'계정 로그인 / 가입'
 const guest=document.getElementById('guest')
 guest.after(button)
 if(user)guest.textContent='이어하기'
 const dialog=document.createElement('dialog')
 dialog.id='chefAuth'
 dialog.innerHTML='<form><h2>셰프 계정</h2><p></p><input aria-label="아이디" placeholder="아이디 · 영문과 숫자 4~24자" autocomplete="username" required maxlength="24"><input type="password" aria-label="비밀번호" autocomplete="current-password" placeholder="비밀번호 · 10자 이상" required minlength="10" maxlength="128"><div></div><small id="cloudNote" role="status"></small></form>'
 document.body.append(dialog)
 const form=dialog.querySelector('form'),[id,pw]=form.querySelectorAll('input')
 function open(){
  form.querySelector('p').textContent=user?user+' · 모험 진행, 편성, 영웅 자동 저장':'가입하면 이 기기의 게스트 기록을 이어받습니다.'
  form.querySelector('div').innerHTML=(user?'<button value="logout">로그아웃</button><button value="login">다시 로그인</button>':'<button value="login">로그인</button><button value="join">회원가입</button>')+'<button type="button">닫기</button>'
  id.value=user;id.readOnly=!!user
  form.querySelector('[value=logout]')?.setAttribute('formnovalidate','')
  form.querySelector('[type=button]').onclick=()=>dialog.close()
  update(status||'다른 서비스와 다른 비밀번호를 사용하세요.')
  dialog.showModal()
 }
 dialog.onclose=()=>pw.value=''
 button.onclick=open
 window.chefCloud={user,open,save}
 form.onsubmit=async e=>{
  e.preventDefault()
  const op=e.submitter.value
  if(!op)return
  if(user&&op==='login'&&!confirm('서버에 저장된 기록을 불러옵니다. 동기화되지 않은 변경은 사라집니다.'))return
  for(const b of form.querySelectorAll('button'))b.disabled=true
  try{
   await save()
   if(op==='logout'&&last!==JSON.stringify(snapshot())&&!confirm('저장되지 않은 기록이 있어요. 로그아웃할까요?'))return
   const data=snapshot()
   const d=await request({op,name:id.value.trim(),password:pw.value,key:localStorage.getItem('fdp-league-key'),snapshot:op==='join'?data:{}})
   stopped=true
   if(op==='logout'){
    restore(JSON.parse(localStorage.getItem('fdp-guest-backup')||'{}'))
    for(const k of ['fdp-user','fdp-rev','fdp-synced','fdp-guest-backup'])localStorage.removeItem(k)
   }else{
    if(!user)localStorage.setItem('fdp-guest-backup',JSON.stringify(data))
    if(op==='join')localStorage.removeItem('fdp-league-key')
    restore(d.snapshot)
    localStorage.setItem('fdp-user',d.name)
    localStorage.setItem('fdp-rev',d.rev)
    localStorage.setItem('fdp-synced',JSON.stringify(snapshot()))
   }
   location.reload()
  }catch(e){update(e.message)}
  finally{for(const b of form.querySelectorAll('button'))b.disabled=false}
 }
 if(user){
  setInterval(save,4000)
  addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  request({op:'status'}).then(d=>{
   if(d.name!==user||d.rev!==rev){stopped=true;update('다시 로그인해 주세요');button.textContent='다시 로그인'}
  }).catch(()=>update('오프라인 · 저장 대기'))
 }
})()
