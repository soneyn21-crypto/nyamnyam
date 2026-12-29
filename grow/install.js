// 앱으로 설치: 안드로이드와 PC 크롬은 설치 창을 띄우고, 아이폰은 홈 화면에 추가하는 법을 알려 준다
(()=>{
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
 const app=()=>navigator.standalone===true||['standalone','fullscreen'].some(m=>matchMedia('(display-mode:'+m+')').matches&&!document.fullscreenElement);
 if(app())return;
 let ask=null;const KEY='nk_install',ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const css=document.createElement('style');css.textContent='#nkApp{position:fixed;left:50%;top:max(64px,calc(env(safe-area-inset-top) + 58px));transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:10px;width:min(92vw,400px);box-sizing:border-box;padding:9px 10px;border-radius:16px;background:#4a2413f2;border:2px solid #e2b25a;color:#fff3d6;box-shadow:0 6px 18px #0008}#nkApp[hidden]{display:none}#nkApp img{width:46px;height:46px;border-radius:11px;flex:none}#nkApp p{flex:1;margin:0;font-size:15px;line-height:1.3;word-break:keep-all}#nkApp button{flex:none;min-height:44px;font:inherit;font-size:15px;border:0;border-radius:11px;padding:0 13px;color:#fff;background:#d9542b}#nkApp .nkNo{background:none;padding:0 6px;color:#f3dcae}';
 document.head.append(css);
 const box=document.createElement('div');box.id='nkApp';box.hidden=true;box.innerHTML='<img src="icon-192.png" alt=""><p></p><button class="nkGo">설치</button><button class="nkNo" aria-label="닫기">✕</button>';document.body.append(box);
 const say=t=>{box.querySelector('p').textContent=t},go=box.querySelector(".nkGo");
 const late=()=>{try{return Date.now()-Number(localStorage.getItem(KEY)||0)<864e5}catch{return false}};
 // 다른 창이 떠 있는 동안은 기다린다
 const show=()=>{if(late()||app())return;if(document.querySelector('#pop:not([hidden]),.pop:not([hidden])')){setTimeout(show,2500);return}box.hidden=false};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;say('앱으로 설치하면 바로 켜져요');setTimeout(show,1500)});
 addEventListener('appinstalled',()=>{box.hidden=true});
 if(ios){say('공유 단추를 누르고 "홈 화면에 추가"를 고르면 앱이 돼요');go.hidden=true;setTimeout(show,4000)}
 go.onclick=async()=>{if(!ask)return;const a=ask;ask=null;box.hidden=true;a.prompt();const r=await a.userChoice.catch(()=>null);if(r?.outcome!=='accepted')try{localStorage.setItem(KEY,String(Date.now()))}catch{}};
 box.querySelector(".nkNo").onclick=()=>{box.hidden=true;try{localStorage.setItem(KEY,String(Date.now()))}catch{}};
})();
