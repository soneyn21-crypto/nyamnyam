const base='https://ndjxebbrkgwxagywnvmy.supabase.co'
const apikey='sb_publishable_G-CzZXjComRdkWeV8s9DAw_6f8gdk0w'
const key='fdp-cloud-session'
async function post(path,body,token){
 const r=await fetch(base+path,{method:'POST',headers:{apikey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)})
 const d=r.status===204?{}:await r.json()
 if(!r.ok){
  if(d.message==='conflict')throw Error('다른 기기에서 저장했습니다. 다시 로그인해 주세요.')
  if(r.status===429)throw Error('요청이 많아요. 잠시 후 다시 시도해 주세요.')
  if(d.error_code==='email_not_confirmed')throw Error('이메일 인증 후 로그인하세요.')
  if(d.error_code==='invalid_credentials')throw Error('이메일과 비밀번호를 확인하세요.')
  throw Error(r.status===401?'다시 로그인해 주세요.':'연결 실패 · 잠시 후 다시 시도해 주세요.')
 }
 return d
}
function store(d){
 localStorage.setItem(key,JSON.stringify({access:d.access_token,refresh:d.refresh_token,expires:d.expires_at,name:d.user.email}))
}
let renewing
async function session(){
 const s=JSON.parse(localStorage.getItem(key)||'null')
 if(!s||s.name!==localStorage.getItem('fdp-user'))throw Error('다시 로그인해 주세요.')
 if(s.expires*1000>Date.now()+60000)return s
 if(!renewing)renewing=post('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh}).then(d=>{
  if(JSON.parse(localStorage.getItem(key)||'null')?.refresh===s.refresh)store(d)
 }).finally(()=>renewing=null)
 await renewing
 const next=JSON.parse(localStorage.getItem(key)||'null')
 if(!next||next.name!==s.name)throw Error('다시 로그인해 주세요.')
 return next
}
export async function compete(cmd,mid=null,choice=null){
 return post('/rest/v1/rpc/nyam_compete',{cmd,mid,choice},(await session()).access)
}
export async function account({op,name,password,snapshot,rev}){
 if(op==='logout'){
  const old=JSON.parse(localStorage.getItem(key)||'null')
  localStorage.removeItem(key)
  if(old)await post('/auth/v1/logout?scope=local',{},old.access).catch(()=>{})
  return {}
 }
 if(op==='join'||op==='login'){
  const d=await post(op==='join'?'/auth/v1/signup?redirect_to='+encodeURIComponent('https://soneyn21-crypto.github.io/nyamnyam/play/verified.html'):'/auth/v1/token?grant_type=password',{email:name,password})
  if(!d.access_token)throw Error('메일에서 인증한 뒤 이 창에서 로그인하세요. 연결 오류가 떠도 로그인을 시도해 보세요.')
  const data=await post('/rest/v1/rpc/nyam_cloud',{cmd:'login',data:{snapshot}},d.access_token)
  store(d)
  return {...data,name:d.user.email}
 }
 const s=await session()
 return {...await post('/rest/v1/rpc/nyam_cloud',{cmd:op,data:{snapshot,rev}},s.access),name:s.name}
}
