const fs=require("node:fs"), fsp=require("node:fs/promises"), path=require("node:path"), http=require("node:http");
const {execFileSync}=require("node:child_process");
const {launch,pause}=require("./browser.cjs");

function parse(argv){
  const switches=new Set(["--smoke","--help","--keep-profile"]);
  const values=new Set(["--target","--expected","--output","--seconds","--profile","--cycles","--compare","--device-json","--fixture","--beta-manifest","--expect-board"]);
  const result={};
  for(let i=0;i<argv.length;i++){
    const arg=argv[i];
    if(switches.has(arg))result[arg.slice(2)]=true;
    else if(values.has(arg)&&argv[i+1]&&!argv[i+1].startsWith("--"))result[arg.slice(2)]=argv[++i];
    else throw Error("인수를 확인하세요: "+arg);
  }
  return result;
}
const MIME={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
  ".json":"application/json",".webmanifest":"application/manifest+json",".webp":"image/webp",
  ".png":"image/png",".woff2":"font/woff2",".mp3":"audio/mpeg",".svg":"image/svg+xml"};
function fromLocal(target){
  const stat=fs.statSync(target), base=fs.realpathSync(stat.isDirectory()?target:path.dirname(target));
  if(!fs.existsSync(path.join(base,"index.html")))throw Error("게임 폴더에 index.html이 없습니다.");
  return base;
}
async function startLocal(root){
  const prefix="/nyamnyam/";
  const server=http.createServer(async(req,res)=>{
    try{
      const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
      if(!["GET","HEAD"].includes(req.method)||!pathname.startsWith(prefix)){res.writeHead(404).end();return}
      const relative=pathname.slice(prefix.length)||"index.html";
      if(relative.split(/[\\/]/).some(x=>x.startsWith(".")||x.includes(":"))){res.writeHead(404).end();return}
      const physical=await fsp.realpath(path.join(root,relative));
      if(!physical.toLowerCase().startsWith(root.toLowerCase()+path.sep)||!(await fsp.stat(physical)).isFile()){
        res.writeHead(404).end();return;
      }
      res.setHeader("Content-Type",MIME[path.extname(physical).toLowerCase()]||"application/octet-stream");
      res.setHeader("Content-Length",(await fsp.stat(physical)).size);
      if(req.method==="HEAD"){res.end();return}
      fs.createReadStream(physical).on("error",()=>res.destroy()).pipe(res);
    }catch{if(!res.headersSent)res.statusCode=404;res.end()}
  });
  await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
  return {url:"http://127.0.0.1:"+server.address().port+prefix,close:()=>server.close()};
}
function metricBag(metrics){return Object.fromEntries((metrics.metrics||[]).map(m=>[m.name,m.value]))}
function gitCommit(root){
  if(!root)return null;
  try{return execFileSync("git",["-C",root,"rev-parse","--short","HEAD"],{encoding:"utf8",windowsHide:true,stdio:["ignore","pipe","ignore"]}).trim()}
  catch{return null}
}
const profiles={
  low:{width:320,height:568,dpr:1,cpu:6,low:true,p95:55},
  mid:{width:360,height:640,dpr:2,cpu:3,low:false,p95:40},
  high:{width:430,height:932,dpr:3,cpu:1,low:false,p95:28}
};
const names={low:"저사양",mid:"중사양",high:"고사양"};
async function waitUntil(fn,ms){
  const deadline=Date.now()+ms;
  while(Date.now()<deadline){
    try{const result=await fn();if(result)return result}catch{}
    await pause(190);
  }
  throw Error("페이지 준비 시간이 초과되었습니다.");
}
function makeReporter(folder,report){
  const escape=str=>String(str??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
  const label={pass:"정상",warn:"주의",fail:"실패",blocked:"미검증"};
  fs.writeFileSync(path.join(folder,"results.json"),JSON.stringify(report,null,2));
  const cards=Object.keys(label).map(k=>`<div class="${k}"><strong>${report.rows.filter(r=>r.status===k).length}</strong> ${label[k]}</div>`).join("");
  const lines=report.rows.map(r=>`<tr class="${r.status}"><td>${label[r.status]}</td><td>${escape(r.title)}</td><td>${escape(r.note)}${r.file?` · <a href="${encodeURIComponent(r.file)}">화면</a>`:""}</td></tr>`).join("");
  const diff=(report.compare||[]).map(s=>`<tr><td>${names[s.profile]} ${s.speed}×</td><td>${s.p95Delta.toFixed(1)} ms</td><td>${s.fpsDelta.toFixed(1)}</td><td>${(s.imageDelta/1048576).toFixed(2)} MiB</td><td>${(s.audioDelta/1048576).toFixed(2)} MiB</td></tr>`).join("");
  const diag=[...report.diagnostics,...(report.missing||[]).map(x=>({kind:x.status,note:x.url}))];
  fs.writeFileSync(path.join(folder,"index.html"),`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>냠냠디펜스 모바일 회귀 검사</title><style>
  :root{color-scheme:dark;background:#151928;color:#edf2fc;font:16px system-ui}body{max-width:1100px;margin:auto;padding:20px}h1{margin-bottom:6px}
  .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:20px 0}.cards div{padding:14px;background:#25304a;border-radius:7px}.cards strong{font-size:26px}
  .pass{color:#b1f5cb}.warn{color:#ffd7a4}.fail{color:#ffaeaf}.blocked{color:#c7bbff}
  table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #3a4358;padding:10px;text-align:left}td:first-child{min-width:62px}td:last-child{color:#d8deeb;overflow-wrap:anywhere}
  a{color:#99dbff}p{line-height:1.5}pre{white-space:pre-wrap}
  </style><h1>냠냠디펜스 모바일 회귀 검사</h1>
  <p>Windows 브라우저 모의 환경 · ${escape(report.version||"버전 미확인")} · ${escape(report.commit||"커밋 없음")} · ${escape(report.mode)}</p>
  <div class="cards">${cards}</div><p><a href="results.json">원시 JSON</a> · CPU/DPR 모의값은 기기 벤치마크가 아닙니다.</p>
  <table><thead><tr><th>판정</th><th>항목</th><th>결과</th></tr></thead><tbody>${lines}</tbody></table>
  ${diff?'<h2>이전 검사 대비</h2><table><thead><tr><th>조건</th><th>p95 Δ</th><th>FPS Δ</th><th>이미지 Δ</th><th>음원 Δ</th></tr></thead><tbody>'+diff+'</tbody></table>':""}
  ${diag.length?'<details><summary>콘솔 및 네트워크 세부</summary><ul>'+diag.slice(0,30).map(d=>'<li>'+escape(d.kind)+' · '+escape(d.note)+'</li>').join("")+'</ul></details>':""}
  <h2>실제 모바일 기록</h2><p>${escape(report.device?.label||"실제 기기 수집 없음")}</p>
  ${report.device?'<pre>'+escape(JSON.stringify(report.device,null,2))+'</pre>':""}</html>`);
}
function deviceRecord(file){
  const data=JSON.parse(fs.readFileSync(file,"utf8").replace(/^\uFEFF/,""));
  if(data.source!=="android-adb"||!data.model||!data.package||!Array.isArray(data.samples)||data.samples.length<2)
    throw Error("ADB 실제 기기 결과 형식이 맞지 않습니다.");
  return data;
}

async function main(){
  const opt=parse(process.argv.slice(2));
  if(opt.help){console.log("node run.cjs --target <폴더 또는 HTTPS 베타 URL> [--expected v105] [--seconds 60] [--smoke] [--compare results.json] [--device-json mobile.json]");return}
  if(opt["beta-manifest"]){
    const file=opt["beta-manifest"];
    const raw=/^https:\/\//i.test(file)?await fetch(file,{signal:AbortSignal.timeout(10000)}).then(r=>{
      if(!r.ok)throw Error("베타 목록 HTTP "+r.status);return r.text();
    }):fs.readFileSync(file,"utf8");
    const manifest=JSON.parse(raw.replace(/^\uFEFF/,""));
    if(!manifest.target||!/^v[0-9]+[a-z]?(?:[-._][a-z0-9]+)*$/i.test(manifest.expected??""))
      throw Error("베타 목록에 target과 expected를 지정해야 합니다.");
    if(opt.target)throw Error("--target과 --beta-manifest 중 하나만 선택합니다.");
    opt.target=manifest.target;
    opt.expected=opt.expected||manifest.expected;
    if(manifest.board!=null)opt["expect-board"]??=String(manifest.board);
  }
  if(!opt.target)throw Error("--target 또는 --beta-manifest를 지정하세요.");
  if(opt.profile&&!profiles[opt.profile])throw Error("--profile은 low, mid, high 중 하나입니다.");
  const duration=Number(opt.seconds??(opt.smoke?2:45)), cycles=Number(opt.cycles??(opt.smoke?3:5));
  if(!Number.isFinite(duration)||duration<1||duration>1800||!Number.isInteger(cycles)||cycles<2||cycles>30)
    throw Error("측정 시간(1~1800초) 또는 반복 횟수(2~30)를 확인하세요.");
  if(opt["expect-board"]&&!["20","24","30"].includes(opt["expect-board"]))throw Error("기대 칸 수는 20, 24, 30 중 하나입니다.");
  const remote=/^https:\/\//i.test(opt.target);
  const root=remote?null:fromLocal(opt.target);
  const base=path.resolve(opt.output||path.join(__dirname,"runs"));
  fs.mkdirSync(base,{recursive:true});
  const folder=fs.mkdtempSync(path.join(base,new Date().toISOString().replace(/[:.]/g,"-")+"-"));
  const report={started:new Date().toISOString(),mode:opt.smoke?"짧은 실행 확인":"반복 출시 회귀",
    target:opt.target,version:null,commit:gitCommit(root),rows:[],scenarios:[],ui:[],leak:[],diagnostics:[],
    device:opt["device-json"]?deviceRecord(opt["device-json"]):null};
  const row=(status,title,note,file)=>report.rows.push({status,title,note,file});
  let local=null,browser=null;
  const launchedProfiles=[];
  const selected=opt.profile?[opt.profile]:Object.keys(profiles);
  const adapter=fs.readFileSync(opt.fixture||path.join(__dirname,"v101-fixture.js"),"utf8");
  try{
    local=root?await startLocal(root):null;
    const address=new URL(local?.url??opt.target);
    if(!local&&(address.protocol!=="https:"||address.username||address.password))
      throw Error("공개 HTTPS 베타 URL을 사용하세요.");
    let c;
    const network=new Map(), failures=new Map();
    const push=(kind,note)=>{
      if(!note||report.diagnostics.some(d=>d.kind===kind&&d.note===note)||report.diagnostics.length>=200)return;
      report.diagnostics.push({kind,note:String(note).slice(0,900)});
    };
    const required=url=>{try{return new URL(url).origin===address.origin&&!url.endsWith("favicon.ico")}catch{return false}};
    const ignored=url=>{try{return new URL(url).pathname==="/favicon.ico"}catch{return false}};
    const newBrowser=async()=>{
      browser?.cdp.close();browser?.close();
      network.clear();
      const profile=path.join(folder,"edge-profile-"+(launchedProfiles.length+1));
      launchedProfiles.push(profile);
      browser=await launch(profile);c=browser.cdp;
      c.on("Runtime.exceptionThrown",e=>push("exception",e.exceptionDetails?.exception?.description||e.exceptionDetails?.text));
      c.on("Runtime.consoleAPICalled",e=>{
        if(e.type==="error"||e.type==="warning")push(e.type,e.args.map(x=>x.value??x.description).join(" "));
      });
      c.on("Log.entryAdded",({entry})=>{
        if(entry.level==="error"&&entry.source!=="network")push("browser-log",entry.text);
      });
      c.on("Network.requestWillBeSent",e=>{if(network.size<10000)network.set(e.requestId,e.request.url)});
      c.on("Network.responseReceived",e=>{
        const {url,status}=e.response;
        if(status>=400&&!ignored(url))failures.set(url,{url,status,required:required(url)});
      });
      c.on("Network.loadingFailed",e=>{
        const url=network.get(e.requestId);
        if(url&&!ignored(url)&&!e.canceled&&e.errorText!=="net::ERR_ABORTED")failures.set(url,{url,status:e.errorText,required:required(url)});
      });
      for(const domain of ["Network","Runtime","Log","Performance"])await c.send(domain+".enable");
    };
    const emulate=async p=>{
      await c.send("Emulation.setDeviceMetricsOverride",{width:p.width,height:p.height,deviceScaleFactor:p.dpr,mobile:true});
      await c.send("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:5});
      await c.send("Emulation.setCPUThrottlingRate",{rate:p.cpu});
    };
    const open=async()=>{
      const response=await c.send("Page.navigate",{url:address.href});
      if(response.errorText)throw Error(response.errorText);
      await waitUntil(()=>c.eval("!!document.querySelector('#cv')&&document.readyState==='complete'"),18000);
      await c.eval(adapter+"\nNyamProbe.status()");
      await waitUntil(()=>c.eval("NyamProbe.status().ready"),22000);
    };
    await newBrowser();await emulate(profiles.mid);await open();
    report.version=await c.eval(`fetch(new URL('sw.js',location.href),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(s=>(s.match(/nyamdef-(v[0-9]+[a-z]?(?:[-._][a-z0-9]+)*)(?=['"])/i)||[])[1]||null).catch(()=>null)`);
    if(opt.expected&&String(report.version).toLowerCase()!==opt.expected.toLowerCase()){
      row("fail","베타 버전 확인","요구 "+opt.expected+" / 실제 "+(report.version??"미확인")+". 잘못된 빌드의 전투는 시작하지 않았습니다.");
      report.finished=new Date().toISOString();
      return;
    }
    row(report.version?"pass":"warn","빌드 확인",report.version?(report.version+(opt.expected?" · 기대 버전 일치":" · 입력한 대상에서 읽음. 최신성 별도 미확인")):"sw.js에서 버전 추출 실패");
    const shadow=await c.eval("NyamProbe.setup({slots:0,rate:1,seconds:8})");
    if(shadow.blocked){
      row("blocked","전투 진입",shadow.blocked);
      throw Error("테스트 어댑터를 이 빌드에 맞춰 확인하세요.");
    }
    report.nativeBoard=shadow.capacity;
    if(opt["expect-board"]&&shadow.capacity!==Number(opt["expect-board"])){
      row("fail","기대 전장 확인","기대 "+opt["expect-board"]+"칸 / 실제 "+shadow.capacity+"칸");
      await c.eval("NyamProbe.toHome()");
      return;
    }
    for(const size of [24,30]){
      row(shadow.capacity===size?"pass":"blocked",size+"칸 네이티브 전장",
        shadow.capacity===size?"칸 수와 전장 좌표 확인. 아래 시나리오에서 실제 배치.":"현재 입력 빌드는 "+shadow.capacity+"칸. 해당 전장 빌드로 별도 실행 필요.");
    }
    row(shadow.giantDivineCount>0?"pass":"blocked","거대 신수 모드",shadow.giantDivineCount>0
      ?"네이티브 거대 신수 "+shadow.giantDivineCount+"개 배치 확인."
      :"현행 어댑터에서 별도 거대 유닛 배율 진입점을 확인하지 못했습니다. 상위 신수 전 칸과 84px 크기 보스 표적은 실제 시험에 포함됩니다.");
    await c.eval("NyamProbe.toHome()");
    const tap=async point=>{
      await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});
      await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      await pause(330);
    };
    const center=selector=>c.eval(`(()=>{const a=document.querySelector(${JSON.stringify(selector)});if(!a)return null;const r=a.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    for(const key of selected){
      const p=profiles[key];
      await emulate(p);
      const ui=await c.eval("NyamProbe.ui()");
      const screenshot="home-"+key+".png";
      const image=await c.send("Page.captureScreenshot",{format:"png"});
      fs.writeFileSync(path.join(folder,screenshot),Buffer.from(image.data,"base64"));
      report.ui.push({profile:key,scene:"home",...ui});
      const narrow=ui.controls.filter(x=>x.undersize).length;
      const cut=ui.controls.filter(x=>x.cut||x.occluded).length;
      row(ui.scrollWidth>ui.width+1?"fail":cut||narrow?"warn":"pass",names[key]+" 홈 UI",
        `${ui.width}×${ui.height}, 터치 44px 미만 ${narrow}, 가림·경계 접촉 ${cut}`,screenshot);
      // Test the game's DOM touch entry path on a clean lab screen, independently of stress fixtures.
      if(key===selected[0]){
        const button=await center("#h_go");
        if(button&&button.y<p.height){
          await tap(button);
          const confirm=await center("#ov.on #s1");
          if(confirm&&confirm.y<p.height)await tap(confirm);
          const state=await c.eval("typeof state==='string'?state:null");
          row(state==="play"?"pass":"warn","홈 시작 버튼 터치","터치 이후 상태 "+(state||"미확인"));
          await c.eval("NyamProbe.toHome()");
        }else row("blocked","홈 시작 버튼 터치","현재 화면에서 홈 시작 버튼 중심을 찾지 못했습니다.");
      }
      for(const rate of [1,2,3]){
        if(!opt.smoke){await newBrowser();await emulate(p);await open()}
        const settings={slots:shadow.capacity,rate,low:p.low,gfx:key,seconds:duration,seedValue:19217};
        console.log(`[${names[key]}] ${rate}배속 · ${duration}초 · ${shadow.capacity}칸`);
        const setup=await c.eval("NyamProbe.setup("+JSON.stringify(settings)+")");
        if(setup.blocked){row("blocked",names[key]+" "+rate+"×",setup.blocked);continue}
        await pause(opt.smoke?350:1200);
        const before=metricBag(await c.send("Performance.getMetrics"));
        const startMemory=await c.eval("NyamProbe.memory()");
        const frames=await c.eval(`NyamProbe.frames(${duration})`,Math.ceil(duration*1000+35000));
        const endMemory=await c.eval("NyamProbe.memory()");
        const after=metricBag(await c.send("Performance.getMetrics"));
        if(rate===1){
          const check=await c.eval("NyamProbe.ui()");
          report.ui.push({profile:key,scene:"battle",...check});
          const file="battle-"+key+".png";
          const grab=await c.send("Page.captureScreenshot",{format:"png"});
          fs.writeFileSync(path.join(folder,file),Buffer.from(grab.data,"base64"));
          row(check.battle.some(r=>r.cut||r.undersize)?"warn":"pass",names[key]+" 전투 터치 영역",
            `Canvas 컨트롤 ${check.battle.length}개, 화면 밖 ${check.battle.filter(r=>r.cut).length}, 44px 미만 ${check.battle.filter(r=>r.undersize).length}`,file);
          if(key===selected[0]){
            const control=check.battle.find(r=>r.id==="spd");
            if(control?.center&&!control.cut){
              await tap(control.center);
              const current=await c.eval("typeof speed==='number'?speed:null");
              row(current===2?"pass":"warn","전투 배속 버튼 터치","1×에서 터치 후 실제 배속 "+(current??"미확인"));
            }
          }
        }
        const sample={profile:key,speed:rate,emulation:p,frames,startMemory,endMemory,
          rendererTaskMs:Math.round(((after.TaskDuration??0)-(before.TaskDuration??0))*1000),
          heapBytes:after.JSHeapUsedSize??null};
        report.scenarios.push(sample);
        const f=endMemory.game;
        const fail=!frames.fps||f?.state!=="play"||!f?.maxSameTick||f.castErrors.length||(f.currentSpeed!=null&&f.currentSpeed!==rate);
        const mib=b=>(b/1048576).toFixed(1)+" MiB";
        row(fail?"fail":frames.p95ms>p.p95?"warn":"pass",names[key]+" "+rate+"× 전투",
          `${frames.fps?.toFixed(1)??"?"} FPS, p95 ${frames.p95ms?.toFixed(1)??"?"}ms, 같은 틱 궁극기 ${f?.maxSameTick??0}회, 이미지 추정 ${mib(endMemory.imageBytes)}, 음원 PCM ${mib(endMemory.audioBytes)}`);
        await c.eval("NyamProbe.toHome()");
      }
    }
    if(!opt.smoke){await newBrowser();await emulate(profiles.mid);await open()}
    else await emulate(profiles.mid);
    report.synthetic=[];
    if(await c.eval("typeof NyamProbe.synthetic==='function'")){
      for(const size of [24,30].filter(x=>x!==shadow.capacity)){
        try{
          const measured=await c.eval(`NyamProbe.synthetic(${size},${opt.smoke?1:Math.min(12,duration)})`,30000);
          const file="synthetic-"+size+".png";
          const shot=await c.send("Page.captureScreenshot",{format:"png"});
          fs.writeFileSync(path.join(folder,file),Buffer.from(shot.data,"base64"));
          report.synthetic.push(measured);
          row("pass",size+"칸 독립 합성 부하",`기존 원화 · 거대 표시 ${measured.large}개 · ${measured.sample.fps.toFixed(1)} FPS · 네이티브 전장 검증과 별개`,file);
        }catch(err){row("warn",size+"칸 독립 합성 부하",String(err.message||err))}
        finally{await c.eval("globalThis.__nyamSyntheticClose?.(); delete globalThis.__nyamSyntheticClose")}
      }
    }
    for(let i=0;i<cycles;i++){
      await c.eval(`NyamProbe.setup({slots:0,rate:2,seconds:12,seedValue:19217})`);
      await pause(opt.smoke?480:2900);
      const battle=await c.eval("NyamProbe.memory()");
      await c.eval("NyamProbe.toHome()");
      await pause(opt.smoke?420:1200);
      try{await c.send("HeapProfiler.collectGarbage")}catch{}
      const home=await c.eval("NyamProbe.memory()"), heap=metricBag(await c.send("Performance.getMetrics"));
      report.leak.push({cycle:i+1,battle,home,heap:heap.JSHeapUsedSize??null,domNodes:heap.Nodes??null});
    }
    const first=report.leak[0], last=report.leak.at(-1);
    const delta=(last.heap??0)-(first.heap??0);
    row(first.heap==null||last.heap==null?"blocked":delta>2*1048576?"warn":"pass","반복 후 JS 힙 증가",
      `${cycles}회 · 첫 회 대비 ${(delta/1048576).toFixed(2)} MiB · 강제 GC 후 관찰치`);
    const beforeCount=last.battle.specialImageKeys?.length, afterCount=last.home.specialImageKeys?.length;
    row(beforeCount==null?"blocked":afterCount>beforeCount||afterCount===beforeCount&&beforeCount>0?"warn":"pass",
      "홈 전환·게임 이미지 참조 해제",`대형 이미지 참조 ${beforeCount??"?"} → ${afterCount??"?"} · 디코더 물리 메모리와 별개`);
    const cache=await c.eval(`(async()=>{
      if(!('caches'in window)||!('serviceWorker'in navigator))return {blocked:'CacheStorage 또는 서비스 워커 없음'};
      const original=await caches.keys();
      if(!navigator.serviceWorker.controller&&location.hostname==='127.0.0.1') {
        const sw=await navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>null);
        if(!sw)return {blocked:'독립 localhost 워커 등록 실패',original};
        await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,2200))]);
      }
      const names=(await caches.keys()).filter(n=>n.startsWith('nyamdef-'));
      const entries=await Promise.all(names.map(async n=>({name:n,requests:(await (await caches.open(n)).keys()).length})));
      if(!entries.length)return {blocked:'검사 대상 게임 캐시를 확인하지 못함',original};
      for(const n of names)await caches.delete(n);
      const remaining=(await caches.keys()).filter(n=>n.startsWith('nyamdef-'));
      return {entries,remaining,manualLocal:location.hostname==='127.0.0.1'};
    })()`);
    report.cache=cache;
    row(cache.blocked?"blocked":cache.remaining.length?"warn":"pass","격리 프로필 CacheStorage 해제",
      cache.blocked??`${cache.entries.length}개 → ${cache.remaining.length}개 · ${cache.manualLocal?"localhost 시험용 워커 등록":"격리 베타 캐시"}`);
    const errs=report.diagnostics.filter(d=>d.kind==="exception"||d.kind==="error");
    report.missing=[...failures.values()];
    const requiredFiles=report.missing.filter(a=>a.required);
    row(errs.length?"fail":report.diagnostics.length?"warn":"pass","브라우저 콘솔",
      `오류 ${errs.length}, 기타 ${report.diagnostics.length-errs.length} · 상세 JSON`);
    row(requiredFiles.length?"fail":report.missing.length?"warn":"pass","누락·HTTP 실패",
      `게임 출처 ${requiredFiles.length}, 외부 ${report.missing.length-requiredFiles.length}`);
    if(root){
      const registered=await c.eval("Object.keys(window.AV||{})");
      const inspectable=registered.filter(k=>/^[abs]\/[a-zA-Z0-9_./-]+$/.test(k)&&!k.split("/").includes(".."));
      const absent=inspectable.filter(k=>!fs.existsSync(path.join(root,k)));
      report.registeredAssets={checked:inspectable.length,unsafeNames:registered.length-inspectable.length,missing:absent};
      row(absent.length?"fail":!inspectable.length||report.registeredAssets.unsafeNames?"warn":"pass","로컬 AV 등록 파일 누락 확인",
        `${inspectable.length}개 검사 · 누락 ${absent.length}개 · 미판독 경로 ${report.registeredAssets.unsafeNames}개`);
    }else row("blocked","미요청 원격 에셋","이 베타에서 실제 요청된 파일의 응답만 확인했습니다.");
    if(opt.compare){
      const prior=JSON.parse(fs.readFileSync(opt.compare,"utf8").replace(/^\uFEFF/,""));
      report.compare=report.scenarios.flatMap(s=>{
        const match=prior.scenarios?.find(b=>b.profile===s.profile&&b.speed===s.speed&&JSON.stringify(b.emulation)===JSON.stringify(s.emulation));
        if(!match||prior.nativeBoard!==report.nativeBoard||Math.abs(match.frames.wallSeconds-s.frames.wallSeconds)>Math.max(2,duration*.15))return [];
        return [{profile:s.profile,speed:s.speed,p95Delta:s.frames.p95ms-match.frames.p95ms,
          fpsDelta:s.frames.fps-match.frames.fps,imageDelta:s.endMemory.imageBytes-match.endMemory.imageBytes,
          audioDelta:s.endMemory.audioBytes-match.endMemory.audioBytes}];
      });
      row(report.compare.length?report.compare.some(x=>x.p95Delta>5||x.fpsDelta< -5)?"warn":"pass":"blocked",
        "에셋 변경 전후 비교",`${report.compare.length}개 동일 조건 · 프레임/이미지/오디오 증감은 JSON`);
    }
  }catch(err){
    row("fail","실행 중단",String(err.message||err));
  }finally{
    try{browser?.cdp.close();browser?.close()}finally{local?.close()}
    if(!opt["keep-profile"])for(const candidate of launchedProfiles){
      const profile=path.resolve(candidate);
      if(path.dirname(profile)===path.resolve(folder)&&fs.existsSync(profile)){
        try{
          if(fs.realpathSync(profile).toLowerCase()===profile.toLowerCase())
            await fsp.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:250});
        }catch{report.profileRetained=true}
      }
    }
    report.finished=new Date().toISOString();
    makeReporter(folder,report);
    console.log(path.join(folder,"index.html"));
    if(report.rows.some(r=>r.status==="fail"))process.exitCode=1;
  }
}
main().catch(err=>{console.error(err.message||err);process.exitCode=2});
