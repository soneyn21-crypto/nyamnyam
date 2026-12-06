const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function edgePath(){
  const candidates=[process.env.NYAM_EDGE,process.env["ProgramFiles(x86)"],process.env.ProgramFiles]
    .filter(Boolean).map(p=>p.toLowerCase().endsWith(".exe")?p:path.join(p,"Microsoft","Edge","Application","msedge.exe"));
  const found=candidates.find(p=>fs.existsSync(p));
  if(!found) throw Error("Microsoft Edge 실행 파일을 찾을 수 없습니다. NYAM_EDGE에 경로를 지정하세요.");
  return found;
}
async function launch(profile){
  fs.mkdirSync(profile,{recursive:false});
  // 리눅스 작업 공간용(원본은 PowerShell Start-Process): 같은 옵션으로 Chromium 직접 실행
  const cp=require("child_process");const ch=cp.spawn(edgePath(),["--headless=new","--no-first-run","--no-default-browser-check","--disable-background-networking","--mute-audio","--autoplay-policy=no-user-gesture-required","--remote-debugging-port=0","--no-sandbox","--user-data-dir="+profile,"about:blank"],{detached:true,stdio:"ignore"});ch.unref();const pid=ch.pid;
  const stop=()=>{if(Number.isInteger(pid)&&pid>0)try{process.kill(pid)}catch{}};
  try{
    const ready=path.join(profile,"DevToolsActivePort");
    for(let i=0;i<90;i++){
      if(!fs.existsSync(ready)){await pause(100);continue}
      const port=fs.readFileSync(ready,"utf8").split(/\r?\n/)[0];
      try {
        const tabs=await (await fetch("http://127.0.0.1:"+port+"/json/list",{signal:AbortSignal.timeout(800)})).json();
        const tab=tabs.find(t=>t.type==="page");
        if(tab)return {cdp:await attach(tab.webSocketDebuggerUrl),close:stop};
      }catch{ }
      await pause(100);
    }
    throw Error("Edge 로컬 검사 연결 시간이 초과되었습니다.");
  }catch(err){stop();throw err}
}
async function attach(url){
  const socket=new WebSocket(url);
  const pending=new Map(), listeners=new Map();
  let counter=0;
  socket.onmessage=e=>{
    const msg=JSON.parse(e.data);
    if(msg.id&&pending.has(msg.id)){
      const {ok,bad,timer}=pending.get(msg.id);
      pending.delete(msg.id);clearTimeout(timer);
      if(msg.error)bad(Error(msg.error.message));else ok(msg.result);
    }else for(const f of listeners.get(msg.method)||[])f(msg.params);
  };
  socket.addEventListener("close",()=>{
    for(const p of pending.values()){clearTimeout(p.timer);p.bad(Error("브라우저 연결이 닫혔습니다."))}
    pending.clear();
  });
  await new Promise((ok,bad)=>{
    const alarm=setTimeout(()=>bad(Error("브라우저 CDP 연결 지연")),4500);
    socket.addEventListener("open",()=>{clearTimeout(alarm);ok()},{once:true});
    socket.addEventListener("error",()=>{clearTimeout(alarm);bad(Error("Edge CDP 연결 실패"))},{once:true});
  });
  function send(method,params={},timeout=20000){
    return new Promise((ok,bad)=>{
      const id=++counter;
      const timer=setTimeout(()=>{pending.delete(id);bad(Error(method+" 시간 초과"))},timeout);
      pending.set(id,{ok,bad,timer});
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  return {send,on(name,f){listeners.set(name,[...(listeners.get(name)||[]),f])},
    async eval(expression,timeout=20000){
      const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true,userGesture:true},timeout);
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
      return r.result.value;
    },close(){socket.close()}};
}
module.exports={launch,pause};
