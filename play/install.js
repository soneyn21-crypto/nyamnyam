const installButton = document.getElementById('installGame');
installButton.textContent='앱 설치'; // UI 청크 B: 표준 용어(옛 '앱 다운로드 / 설치')
let installRequest;
// play/ test: no service worker registration; preserve deployment isolation.
let appInstalledThisSession=false;const installedApp=()=>appInstalledThisSession||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||(matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement&&!document.webkitFullscreenElement);function syncInstall(){const installed=installedApp();installButton.hidden=installed;const b=document.getElementById('lobbyInstall');if(b)b.hidden=installed}syncInstall();
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installRequest = event;
});
const lobbyInstall=document.getElementById('lobbyInstall');
const welcomeCard=document.createElement('dialog');
welcomeCard.id='firstVisit';
welcomeCard.setAttribute('aria-labelledby','firstVisitTitle');
document.body.append(welcomeCard);
const iosSafari=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const iosGuide=iosSafari&&/Version\/.*Safari/.test(navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
const installSeen='nyamnyam.play.installPrompt.v1';
let offered=false;
function recentlyOffered(){
 try{return Date.now()-Number(localStorage.getItem(installSeen))<86400000}catch{return false}
}
if(recentlyOffered())lobbyInstall.classList.add('pending');
function firstVisit(kind){
 const install=kind==='install',ios=kind==='ios';
 welcomeCard.dataset.view=kind;
 const title=install?'앱으로 설치':ios?'홈 화면에 추가':'첫 판을 함께 해 볼까요?';
 const detail=install?'전체화면 · 빠른 실행 · 이 기기에 안전하게 저장':ios?
  '<svg viewBox="0 0 132 42" width="132" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18v20h32V18M22 27V3m-9 9 9-9 9 9M52 21h25m-8-8 8 8-8 8"/><rect x="94" y="4" width="34" height="34" rx="7"/><path d="M111 12v18m-9-9h18"/></svg><br>Safari에서 공유 → 홈 화면에 추가 → 추가':
  '소환과 첫 전투를 연습해요.';
 welcomeCard.innerHTML='<h2 id="firstVisitTitle">'+title+'</h2><p>'+detail+'</p><button class="visitGo">'+
  (install?'설치하기':ios?'확인':'첫 판 배우기')+'</button><button class="visitLater">'+(ios?'나중에':install?'나중에':'로비 둘러보기')+'</button>';
 const later=()=>{
  if(kind==='learn'||tutorialDone||window.nyamSys?.cleared(1,1,0))welcomeCard.close();
  else {lobbyInstall.classList.add('pending');firstVisit('learn')}
 };
 welcomeCard.oncancel=e=>{e.preventDefault();later()};
 welcomeCard.querySelector('.visitLater').onclick=later;
 welcomeCard.querySelector('.visitGo').onclick=()=>{
  if(install)installButton.click();
  else if(ios)later();
  else {welcomeCard.close();document.getElementById('tutorialStart').click()}
 };
 if(!welcomeCard.open)welcomeCard.showModal();
 welcomeCard.querySelector('.visitGo').focus();
}
function offerFirstVisit(){
 if(offered||!window.nyamSys?.cleared(1,1,0)||installedApp()||recentlyOffered())return;
 offered=true;
 // Give the lobby a paint and Chrome a chance to deliver beforeinstallprompt.
 setTimeout(()=>{
  if(document.getElementById('homeScreen').hidden||document.getElementById('playMenu').hidden||document.querySelector('dialog[open]')){offered=false;return}
  const recent=recentlyOffered();
  if(!installedApp()&&!recent&&(installRequest||iosGuide)){
   try{localStorage.setItem(installSeen,String(Date.now()))}catch{}
   firstVisit('install');
  }else offered=false;
 },400);
}
function installComplete(){
 appInstalledThisSession=true;syncInstall();
 if(welcomeCard.open&&welcomeCard.dataset.view!=='learn')firstVisit('learn');
}
window.addEventListener('appinstalled',installComplete);
installButton.onclick=async()=>{
 if(installedApp())return;
 if(installRequest){
  const request=installRequest;
  installRequest=null;
  try{
   await request.prompt();
   if((await request.userChoice).outcome==='accepted')installComplete();
   else if(welcomeCard.open)welcomeCard.querySelector('.visitLater').click();
   return;
  }catch{}
 }
 if(iosGuide){firstVisit('ios');return}
 if(welcomeCard.open)welcomeCard.querySelector('.visitLater').click();
 (window.nyamAlert||alert)('Chrome 메뉴에서 앱 설치 또는 홈 화면에 추가를 선택하세요. 아이폰은 Safari에서 공유 → 홈 화면에 추가를 선택하세요.',{title:'앱 설치 방법'});
};
lobbyInstall.innerHTML='<span class="lobToolName">설치</span>';
lobbyInstall.onclick=()=>installButton.click();
const root=document.documentElement;
const fullMode=matchMedia('(display-mode: fullscreen)');
const inFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const expand=root.requestFullscreen||root.webkitRequestFullscreen;
function updateFull(){
  const active=inFull();
  const setting=document.getElementById('screenSwitch');
  if(setting){setting.hidden=!expand&&!active;setting.textContent=active?'전체화면 해제':'전체화면'}
  syncInstall();
}
async function enterFull(){
  if(inFull()||!expand)return;
  try{try{localStorage.removeItem('nyamnyam.play.full')}catch(_){};await expand.call(root,{navigationUI:'show'});updateFull()}
  catch(e){(window.nyamAlert||alert)('전체화면을 사용할 수 없습니다. 일반 화면으로 계속 플레이할 수 있어요.')}
}
async function leaveFull(){
  if(!inFull())return;
  const exit=document.exitFullscreen||document.webkitExitFullscreen;
  if(!exit)return;
  try{localStorage.setItem('nyamnyam.play.full','0')}catch(_){}
  try{await exit.call(document)}catch(e){(window.nyamAlert||alert)('기기의 뒤로가기 또는 시스템 홈 버튼을 이용해 주세요.')}
  updateFull();
}
function toggleGameFullscreen(){return inFull()?leaveFull():enterFull()}
// Never enter fullscreen on boot, guest entry, battle start, resume, or app return.
document.addEventListener('visibilitychange',updateFull);
window.addEventListener('pageshow',updateFull);
document.addEventListener('fullscreenchange',updateFull);
document.addEventListener('webkitfullscreenchange',updateFull);
fullMode.addEventListener?.('change',updateFull);
updateFull();

// Offer updates only at home. Never reload an active match automatically.
let lastVersionCheck=0;
const betaScriptSource=document.currentScript?.getAttribute('src')||'';
function parseBetaRelease(label,scriptSource=''){
 const stamp=/^(\d{8})\.(\d{4})$/.exec(String(label||'').trim());
 if(stamp)return {lab:Number(stamp[1]),rev:Number(stamp[2]),patch:0,label:stamp[0]};
 const m=String(label||'').match(/LAB\s+(\d+)(?:\s*[·-]\s*R(\d+))?/i);
 if(!m)return null;
 const asset=String(scriptSource).match(/[?&]v=(\d+)-r(\d+)-play-s(\d+)(?:-[\w.-]*)?(?:&|$)/i);
 const lab=Number(m[1]),rev=Number(m[2]||0);
 return {lab,rev,patch:asset&&Number(asset[1])===lab&&Number(asset[2])===rev?Number(asset[3]):Number(String(label).match(/·\s*s(\d+)/i)?.[1]||0),label:'LAB '+lab+(rev?' · R'+rev:'')};
}
function newerBetaRelease(a,b){
 if(!a||!b)return false;
 return a.lab!==b.lab?a.lab>b.lab:a.rev!==b.rev?a.rev>b.rev:a.patch>b.patch;
}
async function checkBetaVersion(manual=false){
 if(document.hidden||(manual!==true&&Date.now()-lastVersionCheck<60000))return;
 lastVersionCheck=Date.now();
 try{
  const response=await fetch('./',{cache:'no-store'});
  if(!response.ok)throw Error('version');
  const html=await response.text();
  const latest=parseBetaRelease(html.match(/class=["']tag["'][^>]*>([^<]+)/i)?.[1],html.match(/<script\b[^>]*\bsrc=["']([^"']*install\.js[^"']*)["']/i)?.[1]);
  const current=parseBetaRelease(document.querySelector('.top .tag')?.textContent,betaScriptSource);
  if(!latest||!current)throw Error('version');
  const available=newerBetaRelease(latest,current);
  const display=r=>r.label+(r.patch?' · s'+r.patch:'');
  if(manual===true)document.getElementById('settingsStatus').textContent=available?display(latest)+' 버전이 있습니다. 설정을 닫고 업데이트하세요.':'현재 '+display(current)+' · 연결된 버전 '+display(latest);
  const existing=document.getElementById('betaUpdate');
  if(!available){existing?.remove();return;}
  const home=document.querySelector('#homeScreen>div');
  if(!home)return;
  const b=existing||document.createElement('button');
  b.id='betaUpdate';b.textContent='새 버전 '+display(latest)+' 열기';
  b.onclick=()=>{const ask=window.nyamConfirm?nyamConfirm('새 버전을 열면 현재 판을 이어갈 수 없습니다. 업데이트할까요?',{title:'새 버전',ok:'업데이트'}):Promise.resolve(confirm('새 버전을 열면 현재 판을 이어갈 수 없습니다. 업데이트할까요?'));ask.then(ok=>{if(ok)location.reload()})};
  if(!existing)home.prepend(b);
 }catch{if(manual===true)document.getElementById('settingsStatus').textContent='버전을 확인할 수 없어요.'}
}
document.addEventListener('visibilitychange',checkBetaVersion);
window.addEventListener('pageshow',checkBetaVersion);

{
 const by=id=>document.getElementById(id);
 const sync=()=>{
  by('masterSwitch').textContent='전체 '+by('soundToggle').textContent;
  by('musicSwitch').hidden=typeof battleMusicLabel!=='function';
  if(!by('musicSwitch').hidden)by('musicSwitch').textContent=battleMusicLabel();
  for(const id of ['masterSwitch','musicSwitch']){
   const button=by(id);
   if(button)button.setAttribute('aria-pressed',String(button.textContent.includes('켬')));
  }
  by('screenSwitch').hidden=!expand&&!inFull();
  by('screenSwitch').textContent=inFull()?'전체화면 해제':'전체화면';
  by('guideInstall').hidden=installButton.hidden;
 };
 // UI 청크 B: 설정 화면 표준 용어 (기능·저장 키는 그대로)
 {
  const text=(input,t)=>{const lab=by(input)?.closest('label');const n=lab&&[...lab.childNodes].find(c=>c.nodeType===3&&c.textContent.trim());if(n)n.textContent=' '+t};
  // 진동: 못 하는 기기에서는 켜지지 않는 까닭을 적고, 끈 사람에게는 어떤 연출도 울리지 않는다(대표 12-29)
  if(typeof navigator.vibrate==='function'){text('arrivalHaptic','진동');const raw=navigator.vibrate.bind(navigator);try{navigator.vibrate=p=>by('arrivalHaptic')?.checked===false?false:raw(p)}catch{}}
  else{const i=by('arrivalHaptic');text('arrivalHaptic','진동 · 이 기기는 웹에서 안 돼요');if(i){i.disabled=true;i.closest('label')?.classList.add('noShake')}}
  text('strongFeedback','타격·족보 연출');
  const legend=document.querySelector('#autoStrategySettings>legend');if(legend)legend.textContent='전투 보조 (솔로)';
  const done=by('nativeSettingsReturn');if(done)done.textContent='확인';
  const help=document.querySelector('#settingsSheet .settingsHelp>summary');if(help)help.textContent='게임 정보';
 }
 by('homeSettings').onclick=()=>{
  sync();by('settingsStatus').textContent='버전 '+document.querySelector('.top .tag').textContent.replace(/[^0-9]+/g,'.').replace(/^\./,'');
  by('settingsSheet').showModal();
 };
 by('masterSwitch').onclick=()=>{by('soundToggle').click();sync()};
 by('musicSwitch').onclick=()=>{toggleBattleMusic();sync()};
 by('screenSwitch').onclick=()=>{by('settingsSheet').close();toggleGameFullscreen()};
 by('guideInstall').onclick=()=>installButton.click();
 by('checkBuild').onclick=()=>checkBetaVersion(true);
 // 세로 화면이 기본이 된 뒤로 설정 창은 회전해도 열어 둔다(구매 확인 창만 닫음).
 matchMedia('(orientation:portrait)').addEventListener('change',e=>{
  if(e.matches)for(const id of ['buySheet'])by(id).close();
 });
}

// Loading is non-interactive; never require a fullscreen activation tap.
function prepareLaunch(boot){return ()=>boot?.remove()}
