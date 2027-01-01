(()=>{
 const cloud=!/^(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(location.hostname)
 const keys=['nyam.recipe.solo.progress.v1',...['collection','heroes','tutorial','foil','stageUnlock','nick','sys','firstGuide'].map(x=>'nyamnyam.play.'+x+'.v1')]
 // Progress that older clients kept only on the device. Never transfer device
 // settings, login tokens or a guest's progress into an existing account.
 const extra=['herograde','stars','library','reel','titles','recipeJournal','records','hands.seen','firstwin','guardianGoal','feast.best','restaurant','bestwave','shop.wishes','firstPurchase','speed3.owned'].map(x=>'nyamnyam.play.'+x+'.v1')
 // Rewards, purchases and their claim flags travel in a single revision.
 // Keep volume, power mode, auto-use preferences and authentication device-local.
 extra.push(...['wallet','inv','shopown','daily','losestreak'].map(x=>'nyamnyam.play.'+x+'.v1'))
 extra.push('nyamnyam.play.ads.state','nyamnyam.play.ads.deals','nyamnyam.play.ads.idle','nyamnyam.play.ads.adfree')
 extra.push('nyamnyam.play.fragments.v2','nyamnyam.play.story.v2')
 keys.push(...extra)
 const snapshot=()=>Object.fromEntries(keys.filter(k=>localStorage.getItem(k)!=null).map(k=>[k,localStorage.getItem(k)]))
 function restore(values){for(const k of keys)typeof values[k]==='string'?localStorage.setItem(k,values[k]):localStorage.removeItem(k)}
 const request=async body=>{
  if(cloud)return (await import('./cloud.js?v=wave22')).account(body)
  const r=await fetch('/account-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:JSON.stringify(body).length<15000})
  if(!r.ok)throw Error('서버에 연결하지 못했습니다')
  const d=await r.json()
  if(d.error)throw Error(d.error)
  return d
 }
 const user=localStorage.getItem('fdp-user')||''
 let rev=Number(localStorage.getItem('fdp-rev')),last=localStorage.getItem('fdp-synced'),saving,stopped=false,status=''
 function update(v){
  if(user&&dialog.dataset.view==='profile'){
   if(stopped&&dialog.open&&!busy){status=v;open();return}
   const badge=dialog.querySelector('.accountState')
   if(badge)badge.textContent=v.includes('오프라인')?'오프라인':checked?'로그인 중':'계정 확인 중'
  }
  status=v
  document.getElementById('cloudNote').textContent=v
 }
 const owner=()=>user&&!stopped&&localStorage.getItem('fdp-user')===user
 const matches=(a,b)=>a&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>a[k]===b[k])
 const conflict=()=>Error('다른 기기에서 저장했습니다. 다시 로그인해 주세요.')
 let uncertain
 function accept(d,data){
  if(!owner())return
  checked=true;rev=d.rev;last=JSON.stringify(data)
  localStorage.setItem('fdp-rev',rev);localStorage.setItem('fdp-synced',last)
  update('동기화 완료')
 }
 async function reconcile(){
  // A lost response can follow a committed write. Never advance the local
  // revision on a version number alone, or retry over another device's data.
  const d=await request({op:'readback',name:user,rev:rev+1})
  if(!owner())return
  if(d.rev!==rev){
   if(d.rev!==rev+1||!matches(d.snapshot,uncertain))throw conflict()
   accept(d,uncertain)
  }
  uncertain=null
 }
 async function upload(){
  if(uncertain)await reconcile()
  if(!owner())return
  const data=snapshot()
  if(JSON.stringify(data)===last)return
  try{
   const d=await request({op:'save',name:user,rev,snapshot:data})
   if(d.rev!==rev+1)throw Error('저장 버전을 확인할 수 없어요.')
   accept(d,data)
  }catch(e){
   if(!cloud||!owner()||e.message.includes('로그인')&&!e.message.includes('다른 기기'))throw e
   uncertain=data
   await reconcile()
   if(uncertain||last!==JSON.stringify(data))throw e
  }
 }
 let queued=false
 function save(){
  if(!owner())return
  // A visibility change or logout can race an earlier autosave. Drain the newest
  // snapshot after confirmation, never issue two writes at the same revision.
  if(saving){queued=true;return saving}
  saving=(async()=>{
   do{
    queued=false
    await upload()
   }while(queued&&owner()&&JSON.stringify(snapshot())!==last)
  })().catch(e=>{
   if(!owner())return
   if(e.message.includes('로그인')){stopped=true;button.textContent='다시 로그인'}
   update(e instanceof TypeError||e.name==='TimeoutError'?'오프라인 · 저장 대기':e.message)
  }).finally(()=>saving=null)
  return saving
 }
 async function verify(){
  if(!user||!cloud)return '로그인 필요'
  try{
   await save()
   if(!owner())return '다시 로그인 필요'
   const data=snapshot(),version=rev
   if(uncertain||JSON.stringify(data)!==last)return '저장 대기'
   const d=await request({op:'readback',name:user,rev:version})
   if(!owner()||version!==rev||JSON.stringify(snapshot())!==last)return '재확인 필요'
   return d.rev===version&&matches(d.snapshot,data)?'서버 기록 일치':'서버 기록 불일치'
  }catch{return '연결 확인 필요'}
 }
 const button=document.createElement('button')
 button.id='chefAccount'
 button.textContent=user?(cloud?'내':user+' ·')+' 계정':'계정 로그인 / 가입'
 const guest=document.getElementById('guest')
 guest.after(button)
 if(user)guest.textContent='이어하기'
 const dialog=document.createElement('dialog')
 dialog.id='chefAuth'
 dialog.innerHTML='<form><h2 tabindex="-1" autofocus>셰프 계정</h2><p></p><input aria-label="아이디" placeholder="아이디 · 영문과 숫자 4~24자" autocomplete="username" required maxlength="24"><input type="password" aria-label="비밀번호" autocomplete="current-password" placeholder="비밀번호 · 10자 이상" required minlength="10" maxlength="128"><div></div><small id="cloudNote" role="status"></small></form><button type="button" class="authClose" aria-label="닫기">닫기</button>'
 dialog.querySelector('.authClose').onclick=()=>dialog.close()
 const links=document.createElement('nav')
 links.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:0 18px;margin:4px auto 0'
 for(const [file,title] of [['privacy','개인정보 처리방침'],['delete','계정 삭제 요청']]){
  const a=document.createElement('a');a.href=new URL(file+'.html',document.baseURI)
  a.target='_blank';a.rel='noopener noreferrer';a.textContent=title
  a.style.cssText='color:#ffedb3;text-decoration:underline;font:15px/40px Kitchen,sans-serif';links.append(a)
 }
 dialog.append(links)
 document.body.append(dialog)
 const form=dialog.querySelector('form'),[id,pw]=form.querySelectorAll('input')
 if(cloud){id.type='email';id.maxLength=254;id.placeholder='이메일 주소';id.setAttribute('aria-label','이메일 주소')}
 form.addEventListener('invalid',e=>{
  e.preventDefault()
  const first=[id,pw].find(field=>!field.validity.valid)
  if(e.target!==first)return
  const label=cloud?'이메일 주소':'아이디'
  update(first===id?(id.validity.valueMissing?label+'를 입력해 주세요.':'이메일 주소를 확인해 주세요.'):'비밀번호를 '+pw.minLength+'자 이상 입력해 주세요.')
  first.focus()
 },true)
 let checked=false,waiting=false,busy=false,lastTry=0,resendAt=0,timer,resumeTimer
 const heading=form.querySelector('h2'),hint=form.querySelector('p')
 function waitForMail(sent){
  dialog.dataset.view='pending'
  waiting=true
  heading.textContent='메일 인증 대기 중'
  hint.textContent=id.value+' · 메일 인증 후 앱으로 돌아오세요.'
  id.hidden=pw.hidden=true
  form.querySelector('div').innerHTML='<button value="login">인증 확인</button><button value="resend">다시 보내기</button><button type="button">수정</button>'
  form.querySelector('[type=button]').onclick=()=>{const email=id.value;clearTimeout(resumeTimer);clearInterval(timer);waiting=false;status='';open();id.value=email}
  if(sent)resendAt=Date.now()+60000
  clearInterval(timer)
  const tick=()=>{
   const left=Math.ceil((resendAt-Date.now())/1000),b=form.querySelector('[value=resend]')
   if(!b)return
   b.disabled=busy||left>0
   b.textContent=left>0?'재전송 '+left+'초':'다시 보내기'
  }
  tick();timer=setInterval(tick,500)
  update(sent?'메일함에서 냠냠디펜스 또는 Supabase Auth를 검색하세요.':'아직 인증 전이에요. 인증을 마쳤다면 인증 확인을 눌러 주세요.')
 }
 // Coalesce pageshow, focus and visibility notifications. A quick return
 // during the login cooldown must not silently discard the verification.
 function resume(){
  clearTimeout(resumeTimer)
  if(!waiting||!dialog.open||document.hidden)return
  const left=lastTry+1500-Date.now()
  if(busy||left>0){resumeTimer=setTimeout(resume,Math.max(250,left));return}
  form.requestSubmit(form.querySelector('[value=login]'))
 }
 if(cloud){
  addEventListener('focus',resume)
  document.addEventListener('visibilitychange',resume)
  addEventListener('pageshow',resume)
  if(window.BroadcastChannel){
   const channel=new BroadcastChannel('nyam-mail-v1')
   channel.onmessage=e=>{if(e.data==='done')resume()}
  }
 }
 function open(existing=false){
  const connected=user&&!stopped
  dialog.dataset.view=connected?'profile':existing?'duplicate':user?'expired':'guest'
  heading.textContent=connected?'내 계정':existing?'이미 있는 계정입니다':user?'다시 로그인':'셰프 계정'
  id.hidden=pw.hidden=!!connected
  pw.required=!connected
  if(!existing)pw.value=''
  if(cloud){id.autocapitalize='none';id.spellcheck=false;pw.minLength=8;pw.placeholder='비밀번호 · 8자 이상'}

  hint.textContent=connected?user:existing?'가입된 이메일이에요. 비밀번호로 로그인하세요.':user?'저장된 계정으로 다시 연결하세요.':'가입하면 현재 기록을, 로그인하면 계정 기록을 이어가요.'
  const actions=form.querySelector('div')
  actions.innerHTML=connected?'<button value="logout">로그아웃</button>':'<button value="login">로그인</button>'+(user?'<button value="logout">로그아웃</button>':existing?'<button type="button" class="editMail">주소 수정</button>':'<button value="join">회원가입</button>')
  if(existing)actions.querySelector('.editMail').onclick=()=>{
   const email=id.value;status='';open();id.value=email;id.focus();id.select()
  }
  if(cloud){
   const recover=document.createElement('button')
   recover.type='button';recover.className='recover';recover.textContent='비밀번호 재설정'
   recover.onclick=async()=>{
    if(busy||!id.reportValidity())return
    if(Date.now()<resendAt){update('잠시 후 다시 시도하세요.');return}
    busy=true;recover.disabled=true;pw.value=''
    try{
     await request({op:'recover',name:id.value.trim()})
     resendAt=Date.now()+60000
     update('가입한 주소라면 재설정 메일이 도착합니다.')
    }catch(e){update(e.message)}
    finally{busy=false;recover.disabled=false}
   }
   form.querySelector('div').append(recover)
  }
  if(!existing)id.value=user
  id.readOnly=!!user||existing
  form.querySelector('[value=logout]')?.setAttribute('formnovalidate','')
  if(connected){
   const badge=document.createElement('strong')
   badge.className='accountState'
   badge.textContent=checked?'로그인 중':'계정 확인 중'
   hint.prepend(badge)
  }
  update(existing?'인증 메일을 기다릴 필요가 없어요.':status||(connected?'모험 · 영웅 · 지갑 · 보유품 자동 저장':'다른 서비스와 다른 비밀번호를 사용하세요.'))
  if(!dialog.open)dialog.showModal()
 }
 dialog.onclose=()=>{waiting=false;clearTimeout(resumeTimer);clearInterval(timer);pw.value='';if(!user)status=''}
 button.onclick=()=>open()
 window.chefCloud={get user(){return stopped?'':user},open,save,verify}
 // A tab must never continue playing or writing with another profile’s local data.
 addEventListener('storage',e=>{
  if((e.key==='fdp-user'||e.key===null)&&(localStorage.getItem('fdp-user')||'')!==user){
   stopped=true
   location.reload()
  }
 })
 form.onsubmit=async e=>{
  e.preventDefault()
  const op=e.submitter?.value||'login'
  if(!op||busy||dialog.dataset.view==='profile'&&op!=='logout')return
  if(cloud&&op==='join'&&(pw.value===id.value.trim()||/^(.)\1+$/.test(pw.value))){
   update('이메일과 다른 비밀번호를 사용하고 반복 문자를 피해 주세요.')
   pw.focus();return
  }
  if(waiting&&op==='resend'&&Date.now()<resendAt)return
  if(user&&op==='login'&&!confirm('서버에 저장된 기록을 불러옵니다. 동기화되지 않은 변경은 사라집니다.'))return
  busy=true
  if(waiting)lastTry=Date.now()
  update(op==='resend'?'인증 메일을 보내고 있어요…':op==='join'?'가입 신청 중…':'계정 확인 중…')
  for(const b of dialog.querySelectorAll('button'))b.disabled=true
  try{
   await save()
   if(op==='logout'&&last!==JSON.stringify(snapshot())&&!confirm('저장되지 않은 기록이 있어요. 로그아웃할까요?'))return
   if((localStorage.getItem('fdp-user')||'')!==user){location.reload();return}
   const data=snapshot()
   const d=await request({op,name:id.value.trim(),password:pw.value,key:localStorage.getItem('fdp-league-key'),snapshot:cloud||op==='join'?data:{}})
   if((localStorage.getItem('fdp-user')||'')!==user){location.reload();return}
   if(d.loginSuggested){if(dialog.open){open(true);heading.focus()}return}
   if(d.pending){if(dialog.open)waitForMail(op!=='login');return}
   waiting=false;clearTimeout(resumeTimer);clearInterval(timer)
   // Snapshot only in memory. A failed write must not mix a guest and a cloud profile.
   const touched=[...keys,'fdp-user','fdp-rev','fdp-synced','fdp-guest-backup','fdp-league-key'];
   const prior=touched.map(k=>localStorage.getItem(k));
   stopped=true
   try{
   if(op==='logout'){
    restore(JSON.parse(localStorage.getItem('fdp-guest-backup')||'{}'))
    for(const k of ['fdp-user','fdp-rev','fdp-synced','fdp-guest-backup'])localStorage.removeItem(k)
   }else{
    if(!user)localStorage.setItem('fdp-guest-backup',JSON.stringify(data))
    if(op==='join')localStorage.removeItem('fdp-league-key')
    // A refresh of the same profile can precede its first expanded upload.
    const saved={...d.snapshot}
    if(user&&d.name===user){
     for(const k of extra)if(!(k in saved)&&typeof data[k]==='string')saved[k]=data[k]
    }
    restore(saved)
    localStorage.setItem('fdp-user',d.name)
    localStorage.setItem('fdp-rev',d.rev)
    localStorage.setItem('fdp-synced',JSON.stringify(Object.fromEntries(keys.filter(k=>typeof d.snapshot[k]==='string').map(k=>[k,d.snapshot[k]]))))
   }
   }catch(err){
    const changed=touched.map((k,i)=>localStorage.getItem(k)!==prior[i]);
    touched.forEach((k,i)=>{if(changed[i])localStorage.removeItem(k)});
    touched.forEach((k,i)=>{if(changed[i]&&prior[i]!=null)localStorage.setItem(k,prior[i])});
    throw Error('계정을 전환하지 못했어요. 저장 공간을 확보한 뒤 다시 로그인해 주세요.');
   }
   location.reload()
  }catch(e){update(e.name==='TimeoutError'||e instanceof TypeError?'연결이 지연됐어요. 다시 시도해 주세요.':e.message)}
  finally{busy=false;for(const b of dialog.querySelectorAll('button'))b.disabled=b.value==='resend'&&Date.now()<resendAt}
 }
 if(user){
  setInterval(save,4000)
  addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  const initialRev=rev
  request({op:'status'}).then(async d=>{
   if(saving)await saving
   if(!owner()||initialRev!==rev)return
   if(cloud&&d.name===user&&d.rev===rev+1){
    const current=snapshot(),remote=await request({op:'readback',name:user,rev:d.rev})
    if(!owner()||initialRev!==rev)return
    if(remote.rev===d.rev&&matches(remote.snapshot,current)){accept(remote,current);return}
   }
   if(d.name===user&&d.rev===rev){checked=true;update('모험 · 영웅 · 지갑 · 보유품 자동 저장')}else{stopped=true;update('다시 로그인해 주세요');button.textContent='다시 로그인'}
  }).catch(e=>{
   if(!owner()||initialRev!==rev)return
   if(e.message.includes('로그인')){stopped=true;update('로그인이 만료됐어요.');button.textContent='다시 로그인'}
   else update('오프라인 · 저장 대기')
  })
 }
})()
