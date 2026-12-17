// Test auth responses locally without sending mail or opening real accounts.
const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(__dirname+'/../league/cloud.js','utf8')
const moduleURL='data:text/javascript;base64,'+Buffer.from(source).toString('base64')
const db=new Map()
global.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
const mail='tester@example.invalid'
const sessionKey='fdp-cloud-session'
const ok=payload=>new Response(JSON.stringify(payload))
const auth={access_token:'new',refresh_token:'next',expires_at:Date.now()/1000+300,user:{email:mail}}
let renewed=0
global.fetch=async(url,options)=>{
 if(url.includes('grant_type=refresh_token')){
  renewed++
  await new Promise(r=>setTimeout(r,10))
  return ok(auth)
 }
 if(url.includes('/signup'))return ok({identities:[]})
 if(url.includes('grant_type=password'))return ok(auth)
 assert.equal(options.headers.Authorization,'Bearer new')
 return ok({})
}
;(async()=>{
 const {account,compete}=await import(moduleURL)
 const form={name:mail,password:'test-only-value'}
 assert.deepEqual(await account({...form,op:'join'}),{loginSuggested:true})
 await assert.rejects(account({...form,op:'login'}),/저장 기록/)
 assert(!db.has(sessionKey))
 db.set(sessionKey,JSON.stringify({name:mail,refresh:'old',expires:1}))
 db.set('fdp-user',mail)
 await Promise.all([account({op:'save'}),compete('status')])
 assert.equal(renewed,1)
 assert.equal(JSON.parse(db.get(sessionKey)).refresh,'next')
 console.log('PASS duplicate signup, incomplete save, concurrent refresh')
})().catch(e=>{console.error(e.message);process.exitCode=1})
