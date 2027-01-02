const base='https://ndjxebbrkgwxagywnvmy.supabase.co'
const apikey='sb_publishable_G-CzZXjComRdkWeV8s9DAw_6f8gdk0w'
const key='fdp-cloud-session'
async function post(path,body,token){
 const r=await fetch(base+path,{method:'POST',headers:{apikey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),keepalive:body?.cmd==='save'&&new Blob([JSON.stringify(body)]).size<48000,signal:AbortSignal.timeout(10000)})
 const d=r.status===204?{}:await r.json().catch(()=>null)
 if(r.ok&&!d)throw Error('서버 응답을 확인할 수 없어요.')
 if(!r.ok&&!d)throw Error(r.status===401?'다시 로그인해 주세요.':'연결 실패 · 잠시 후 다시 시도해 주세요.')
 if(!r.ok){
  if(d.message==='conflict')throw Error('다른 기기에서 저장했습니다. 다시 로그인해 주세요.')
  if(d.error_code==='over_email_send_rate_limit')throw Error('메일 발송 한도 초과 · 1시간 뒤 재시도')
  if(d.error_code==='email_address_not_authorized')throw Error('메일 발송 대상이 제한돼 있어요.')
  if(path.startsWith('/auth/v1/signup')&&['user_already_exists','email_exists'].includes(d.error_code))return {identities:[]}
  if(path.includes('grant_type=refresh_token')&&[400,401,403].includes(r.status))throw Error('다시 로그인해 주세요.')
  if(r.status===429)throw Error('요청이 많아요. 잠시 후 다시 시도해 주세요.')
  if(d.error_code==='email_not_confirmed'&&path.startsWith('/auth/v1/token?grant_type=password'))return {pending:true}
  if(d.error_code==='weak_password')throw Error('더 안전한 비밀번호를 입력해 주세요.')
  if(d.error_code==='invalid_credentials')throw Error('이메일과 비밀번호를 확인하세요.')
  throw Error(r.status===401?'다시 로그인해 주세요.':'연결 실패 · 잠시 후 다시 시도해 주세요.')
 }
 return d
}
// The recovery token belongs only to the mail tab, never the game save session.
export async function resetPassword(token,password){
 if(!token||password.length<8)throw Error('인증 링크와 비밀번호를 확인해 주세요.')
 const r=await fetch(base+'/auth/v1/user',{method:'PUT',headers:{apikey,'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({password}),signal:AbortSignal.timeout(15000)})
 if(!r.ok){
  const code=(await r.json().catch(()=>({})))?.error_code
  if(code==='same_password')throw Error('기존과 다른 비밀번호를 입력하세요.')
  if(r.status===422)throw Error('더 안전한 비밀번호를 입력하세요.')
  if(r.status===429)throw Error('잠시 후 다시 시도하세요.')
  if([401,403].includes(r.status)||code==='session_not_found'){
   const error=Error('새 메일을 요청해 주세요.')
   error.name='ExpiredLink'
   throw error
  }
  throw Error('변경하지 못했어요. 다시 시도하세요.')
 }
}
function validateAuth(d){
 if(!d.user?.email||!d.access_token||!d.refresh_token||!Number.isFinite(d.expires_at)||d.expires_at*1000<=Date.now())
  throw Error('다시 로그인해 주세요.')
}
function store(d){
 localStorage.setItem(key,JSON.stringify({access:d.access_token,refresh:d.refresh_token,expires:d.expires_at,name:d.user.email}))
}
function readSession(){
 try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}
}
function sameUser(name){
 if(!name||name!==localStorage.getItem('fdp-user')||name!==readSession()?.name)
  throw Error('계정이 변경됐어요. 다시 로그인해 주세요.')
}
let renewing
async function session(){
 const s=readSession()
 if(!s?.access||!s.refresh||!Number.isFinite(s.expires))throw Error('다시 로그인해 주세요.')
 sameUser(s.name)
 if(s.expires*1000>Date.now()+60000)return s
 if(!renewing){
  const refresh=async()=>{
   // Another tab may already have rotated this one-time refresh token.
   if(readSession()?.refresh!==s.refresh)return
   const d=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh})
   validateAuth(d)
   if(d.user.email!==s.name)throw Error('다시 로그인해 주세요.')
   sameUser(s.name)
   if(readSession()?.refresh===s.refresh)store(d)
  }
  renewing=(navigator.locks?navigator.locks.request(key,refresh):refresh()).finally(()=>renewing=null)
 }
 await renewing
 const next=readSession()
 sameUser(s.name)
 if(!next?.access||!next.refresh||!Number.isFinite(next.expires)||next.name!==s.name||next.expires*1000<=Date.now())throw Error('다시 로그인해 주세요.')
 return next
}
export async function compete(cmd,mid=null,choice=null){
 const owner=globalThis.chefCloud?.user
 const s=await session()
 if(owner!==undefined&&s.name!==owner)throw Error('계정이 변경됐어요. 다시 로그인해 주세요.')
 const data=await post('/rest/v1/rpc/nyam_compete',{cmd,mid,choice},s.access)
 sameUser(s.name)
 return data
}
// 순위표 명함. 서버에 함수가 아직 없으면 null 을 돌려주고, 부르는 쪽은 예전 순위표를 그대로 쓴다.
export async function rank(card){
 const s=await session()
 const r=await fetch(base+'/rest/v1/rpc/nyam_rank',{method:'POST',headers:{apikey,'Content-Type':'application/json',Authorization:'Bearer '+s.access},body:JSON.stringify({card}),signal:AbortSignal.timeout(8000)})
 if(!r.ok)return null
 const d=await r.json().catch(()=>null)
 sameUser(s.name)
 return d&&Array.isArray(d.leaders)?d:null
}
export async function rankTop(){
 try{
  const r=await fetch(base+'/rest/v1/rpc/nyam_rank_top',{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(6000)})
  if(!r.ok)return null
  const d=await r.json()
  return Array.isArray(d)?d:null
 }catch{return null}
}
export async function account({op,name,password,snapshot,rev}){
 if(op==='logout'){
  const old=readSession()
  if(name&&localStorage.getItem('fdp-user')!==name)throw Error('계정이 변경됐어요. 다시 로그인해 주세요.')
  localStorage.removeItem(key)
  if(old)await post('/auth/v1/logout?scope=local',{},old.access).catch(()=>{})
  return {}
 }
 const redirect='?redirect_to='+encodeURIComponent('https://soneyn21-crypto.github.io/nyamnyam/play/verified.html')
 if(op==='recover'){
  await post('/auth/v1/recover'+redirect,{email:name})
  return {}
 }
 if(op==='resend'){
  await post('/auth/v1/resend'+redirect,{type:'signup',email:name})
  return {pending:true}
 }
 if(op==='join'||op==='login'){
  const before=localStorage.getItem('fdp-user')
  const d=await post(op==='join'?'/auth/v1/signup'+redirect:'/auth/v1/token?grant_type=password',{email:name,password})
  if(op==='join'&&!d.access_token&&d.identities?.length===0)return {loginSuggested:true}
  if(!d.access_token||d.user?.email_confirmed_at===null)return {pending:true}
  validateAuth(d)
  if(d.user.email.toLowerCase()!==name.trim().toLowerCase())throw Error('계정을 다시 확인해 주세요.')
  const data=await post('/rest/v1/rpc/nyam_cloud',{cmd:'login',data:{snapshot}},d.access_token)
  if(!data?.snapshot||typeof data.snapshot!=='object'||Array.isArray(data.snapshot)||!Number.isInteger(data.rev))
   throw Error('저장 기록을 확인할 수 없어요. 다시 로그인해 주세요.')
  if(localStorage.getItem('fdp-user')!==before)throw Error('계정이 변경됐어요. 다시 로그인해 주세요.')
  store(d)
  return {...data,name:d.user.email}
 }
 const s=await session()
 if(name&&name!==s.name)throw Error('계정이 변경됐어요. 다시 로그인해 주세요.')
 // The existing login RPC is the only one returning the complete profile.
 // Only read after status confirms that this account already has a profile.
 if(op==='readback'){
  const state=await post('/rest/v1/rpc/nyam_cloud',{cmd:'status',data:{}},s.access)
  sameUser(s.name)
  if(!Number.isInteger(state.rev))throw Error('저장 버전을 확인할 수 없어요.')
  if(state.rev!==rev)return {...state,name:s.name}
  const d=await post('/rest/v1/rpc/nyam_cloud',{cmd:'login',data:{snapshot:{}}},s.access)
  sameUser(s.name)
  if(!Number.isInteger(d.rev)||!d.snapshot||typeof d.snapshot!=='object'||Array.isArray(d.snapshot))throw Error('저장 기록을 확인할 수 없어요.')
  return {...d,name:s.name}
 }
 const data=await post('/rest/v1/rpc/nyam_cloud',{cmd:op,data:{snapshot,rev}},s.access)
 sameUser(s.name)
 if(!Number.isInteger(data.rev))throw Error('저장 기록을 확인할 수 없어요.')
 return {...data,name:s.name}
}
