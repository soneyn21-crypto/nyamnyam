const installButton = document.getElementById('installGame');
let installRequest;
// play/ test: no service worker registration; preserve deployment isolation.
let appInstalledThisSession=false;const installedApp=()=>appInstalledThisSession||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||(matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement&&!document.webkitFullscreenElement);function syncInstall(){const installed=installedApp();installButton.hidden=installed;const b=document.getElementById('lobbyInstall');if(b)b.hidden=installed}syncInstall();
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installRequest = event;
});
window.addEventListener('appinstalled',()=>{appInstalledThisSession=true;syncInstall()});
installButton.onclick = async () => {
  if (installRequest) {
    const request = installRequest;
    installRequest = null;
    try{await request.prompt();await request.userChoice;syncInstall();return}catch{}
  }
  alert('아이폰은 Safari에서 공유 → 홈 화면에 추가를 선택하세요. 안드로이드는 Chrome 메뉴에서 앱 설치 또는 홈 화면에 추가를 선택하세요. 메신저 안에서 열었다면 먼저 기본 브라우저로 여세요.');
};

document.getElementById('lobbyInstall').onclick=()=>installButton.click();
const root=document.documentElement;
const fullMode=matchMedia('(display-mode: fullscreen)');
const inFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const expand=root.requestFullscreen||root.webkitRequestFullscreen;
const fullButton=document.createElement('button');
fullButton.id='expandGame';
fullButton.textContent='전체화면';
document.getElementById('entryTools').append(fullButton);
function updateFull(){
  fullButton.hidden=inFull()||!expand;
  syncInstall();
}
async function enterFull(manual){
  if(inFull()||!expand)return;
  try{try{await expand.call(root,{navigationUI:'hide'})}catch(first){await expand.call(root)} updateFull()}
  catch(e){if(manual)alert('이 브라우저에서 전체화면을 열 수 없습니다. 기본 브라우저 또는 홈 화면에서 실행해 주세요.')}
}
fullButton.onclick=()=>enterFull(true);
// A launcher display preference does not guarantee immersive Android system bars.
document.addEventListener('click',event=>{
 if(!event.isTrusted||event.target.closest('button,a,input,select,dialog')||!document.getElementById('guest').getClientRects().length)return;
 if(navigator.maxTouchPoints>0)enterFull(false);
},true);
document.addEventListener('visibilitychange',updateFull);
window.addEventListener('pageshow',updateFull);
for(const id of ['guest','dialogGuest','soloStart','aiStart','aiSpeedStart','resumeGame']){
 document.getElementById(id)?.addEventListener('click',()=>{
   if(navigator.maxTouchPoints>0||fullMode.matches||matchMedia('(any-pointer: coarse)').matches||matchMedia('(display-mode: standalone)').matches)enterFull(false);
 },true);
}
document.addEventListener('fullscreenchange',updateFull);
document.addEventListener('webkitfullscreenchange',updateFull);
fullMode.addEventListener?.('change',updateFull);
updateFull();

// Offer updates only at home. Never reload an active match automatically.
let lastVersionCheck=0;
async function checkBetaVersion(manual=false){
 if(document.hidden||(manual!==true&&Date.now()-lastVersionCheck<60000))return;
 lastVersionCheck=Date.now();
 try{
  const response=await fetch('./',{cache:'no-store'});
  if(!response.ok)throw Error('version');
  const latest=Number((await response.text()).match(/LAB (\d+)/)?.[1]);
  const current=Number(document.querySelector('.top .tag')?.textContent.match(/\d+/)?.[0]);
  if(!latest||!current)throw Error('version');
  if(manual===true)document.getElementById('settingsStatus').textContent=latest>current?'LAB '+latest+' 버전이 있습니다. 설정을 닫고 업데이트하세요.':'현재 LAB '+current+' · 연결된 버전 LAB '+latest;
  if(!(latest>current)||document.getElementById('betaUpdate'))return;
  const b=document.createElement('button');b.id='betaUpdate';b.textContent='새 버전 LAB '+latest+' 열기';
  b.onclick=()=>{if(confirm('새 버전을 열면 현재 판을 이어갈 수 없습니다. 업데이트할까요?'))location.reload()};
  document.querySelector('#homeScreen>div').prepend(b);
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
  by('mergeSwitch').textContent='일반 합성 확인 '+(skipMerge?'끔':'켬');
  by('screenSwitch').hidden=!expand||inFull();
  by('guideInstall').hidden=installButton.hidden;
 };
 by('homeSettings').onclick=()=>{
  sync();by('settingsStatus').textContent=document.querySelector('.top .tag').textContent;
  by('settingsSheet').showModal();
 };
 by('masterSwitch').onclick=()=>{by('soundToggle').click();sync()};
 by('musicSwitch').onclick=()=>{toggleBattleMusic();sync()};
 by('mergeSwitch').onclick=()=>{skipMerge=!skipMerge;sync()};
 by('screenSwitch').onclick=()=>{by('settingsSheet').close();enterFull(true)};
 by('guideInstall').onclick=()=>installButton.click();
 by('checkBuild').onclick=()=>checkBetaVersion(true);
 matchMedia('(orientation:portrait)').addEventListener('change',e=>{
  if(e.matches)for(const id of ['buySheet','store','settingsSheet'])by(id).close();
 });
}

// Use the loading artwork as the Android activation surface before showing the title.
function prepareLaunch(boot){
 const mobile=/Android/i.test(navigator.userAgent)||navigator.maxTouchPoints>0;
 const fills=()=>innerHeight>=screen.height-2&&innerWidth>=screen.width-2;
 if(!mobile||!expand||inFull()||fills())return ()=>boot.remove();
 let ready=false,tapped=false;
 function start(){
   if(tapped)return;
   tapped=true;
   enterFull(false);
   if(ready)boot.remove();
 }
 boot.addEventListener('click',start);
 return ()=>{
   ready=true;
   if(tapped||inFull()||fills()){boot.remove();return}
   const prompt=document.createElement('button');
   prompt.type='button';
   prompt.textContent='화면을 터치해 시작';
   prompt.style.cssText='width:auto;padding:10px 26px;border-radius:28px;background:#30241ee8;color:white;font:20px Kitchen;text-align:center';
   boot.replaceChildren(prompt);
   boot.setAttribute('role','group');
   prompt.focus({preventScroll:true});
 };
}
