/* 이용 횟수: 사람을 세지 않고 일어난 일의 횟수만 보낸다. 게임 이름, 판 번호, 일 이름 말고는 아무것도 보내지 않는다.
   설정에서 끌 수 있다. 보내지 못해도 게임은 기다리지 않는다. */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.tally.v1',API='https://ndjxebbrkgwxagywnvmy.supabase.co/rest/v1/rpc/count_play',CLIENT='sb_publishable_G-CzZXjComRdkWeV8s9DAw_6f8gdk0w';
 let note={};try{note=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(note));return true}catch{return false}};
 const testing=navigator.webdriver||/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==='file:';
 const day=()=>Math.floor((Date.now()+9*36e5)/864e5),build=String(document.querySelector('.top .tag')?.textContent.match(/\d{6,}[\d.]*/)?.[0]||'web').replace(/[^0-9A-Za-z.-]/g,'').slice(0,24)||'web';
 const on=()=>!note.off;
 function send(e){
  if(!on())return;note.did=note.did||{};if(note.did[e])return;note.did[e]=1;
  if(!keep()||testing)return;   // 적어 두지 못하는 기기에서는 두 번 셀 수 있으니 보내지 않는다
  try{fetch(API,{method:'POST',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',headers:{apikey:CLIENT,'Content-Type':'application/json'},body:JSON.stringify({g:'defense',b:build,e})}).catch(()=>{})}catch{}
 }
 // 이 기능이 생기기 전부터 하던 사람은 새로 온 사람으로 세지 않는다
 if(!note.first){const old=!!window.nyamHad;
  note.first=day();if(old)note.old=1;keep()}
 const fresh=!note.old,age=day()-note.first;
 if(fresh){if(age===0)send('open_new');if(age===1)send('back_d1');if(age===7)send('back_d7')}
 const boot=()=>{const b=document.getElementById('boot');if(b){setTimeout(boot,300);return}if(fresh){if(performance.now()>1e4)send('boot_slow');send('boot_ok')}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 let stay=0;
 if(fresh){
  const t=setInterval(()=>{if(document.hidden)return;stay+=1;
   if(age===0&&stay>=180)send('stay_3m');
   if(window.stdTurn?.phase==='fight')send('fight_1');
   if(note.did?.fight_1&&(age!==0||note.did?.stay_3m))clearInterval(t)},1000);
  addEventListener('stdmatchend',e=>{if(note.did?.fight_1_win||note.did?.fight_1_lose)return;send('fight_1');send(e.detail?.status==='won'?'fight_1_win':'fight_1_lose')});
 }
 // 오류는 하루 한 번, 있었다는 것만
 const wrong=()=>{if(note.err===day())return;note.err=day();if(note.did)delete note.did.error;send('error')};
 addEventListener('error',e=>{if(e instanceof ErrorEvent&&e.message)wrong()});addEventListener('unhandledrejection',wrong);
 const label=()=>'이용 횟수 보내기 · '+(on()?'켬':'끔');
 function mount(){const menu=document.querySelector('#settingsSheet .settingsGrid');if(!menu)return;
  const b=document.createElement('button');b.id='tallyMode';b.type='button';b.textContent=label();
  b.onclick=()=>{note.off=on()?1:0;keep();b.textContent=label()};menu.append(b)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 window.nyamTally={on,seen:()=>({...note.did})};
})();
