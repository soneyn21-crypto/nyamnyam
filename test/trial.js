// Standalone playtest only. No imports, server calls or persistent test rewards.
(()=>{
 if(!window.crownTrial)return
 const ready=()=>{
  if(document.getElementById('boot')){setTimeout(ready,120);return}
  const names=['황소 괴수왕','불멸의 불사조','심해의 연회왕','장미 성채의 군주','황금깃 봉황','구절룡','콰트로 전차왕','홍련 마왕','태양 재규어','해룡 황제']
  const style=document.createElement('style')
  style.textContent=`
  #trialPicker{position:fixed;inset:0;margin:auto;padding:2.6vh 2.2vw;max-width:95vw;max-height:96vh;width:min(93vw,180vh);box-sizing:border-box;overflow:auto;background:linear-gradient(160deg,#283433,#101829 55%,#293235);border:2px solid #d6a056;border-radius:2.5vh;box-shadow:0 2vh 10vh #0009, inset 0 0 0 3px #1b1514;color:#fff1ce;text-align:center;font-family:Kitchen,sans-serif}
  #trialPicker::backdrop{background:#091021cc}
  #trialPicker header strong, #trialPicker header a, #trialPicker footer{color:#4b2919!important;text-shadow:none!important}
  #trialPicker header a{background:#fff3c8!important;border:1px solid #925c28!important}
  #trialPicker header{display:flex;align-items:center;justify-content:space-between;padding:0 0 2vh;background:none;color:#ffe5a5;font:inherit;font-size:4.5vh}
  #trialPicker a{color:#fbe3b7;font-size:3vh;text-decoration:none;border:1px solid #d6a056;border-radius:1.6vh;padding:1vh 1.5vw}
  #trialPicker section{display:grid;grid-template-columns:repeat(5,1fr);gap:1.5vh .9vw}
  #trialPicker button{width:100%;min-width:0;min-height:0;height:31vh;background:radial-gradient(ellipse at 50% 46%,#81513590,#1c202c 82%);border:1px solid #e9bc76;color:#fff1ce;border-radius:1.8vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;gap:1vh;font:inherit;font-size:min(3vh,1.68vw);line-height:1.2;text-shadow:0 1px 3px #000}
  #trialPicker button:is(:focus-visible,:hover){border-color:#ffea94;background-color:#784119}
  #trialPicker img{display:block;width:100%;height:23vh;object-fit:contain}
  #trialPicker footer{margin-top:2vh;font:inherit;color:#dfc89d;font-size:min(3vh,1.7vw)}
  `
  document.head.append(style)
  const panel=document.createElement('dialog');panel.id='trialPicker'
  panel.innerHTML='<header><strong>최상급 요리몬 체험</strong><a href="./" target="_top">일반 테스트판</a></header><section></section><footer>6성 요리몬을 선택한 뒤 전투 시작을 누르세요. 새로고침하면 다시 선택합니다. 체험 기록은 저장되지 않습니다.</footer>'
  for(const [j,name] of names.entries()){
   const n=91+j,id='r'+String(n).padStart(3,'0')
   const btn=document.createElement('button')
   btn.innerHTML='<img alt="" src="art/v53/'+id.slice(1)+'-3-160.webp">'+name
   btn.onclick=()=>{
    panel.close()
    $('guest').click()
    setAutoMerge(false)
    nyamSys.state.legacy=true
    nyamSys.state.form.slots=['r001','r011',null,id,null,null,null,null,null,null]
    beginGame('solo',false,false,1)
    if(modal)close()
    window.stdRankFx?.cancel()
    const s=player
    s.board.fill(null);s.cooks=2
    s.stageNo=n===95?8:4;s.levelNo=10;s.wave=n===95?4:3
    s.time=(s.wave-1)*36;s.nextSpawn=s.time+.8;s.lastOfferTime=s.time
    s.linkedCards=Object.fromEntries(series53.linkDeck([id]))
    const key=Object.keys(s.linkedCards).find(k=>s.linkedCards[k]===id)
    for(const i of [1,8])s.board[i]=makeUnit(dish(key),5,0)
    playing=true;paused=false;syncBattleSleep()
    render()
    impactPrefs.shortSummon=false
    confirmBoardMerge(8,1,preview(s,8,1),false)
   }
   panel.querySelector('section').append(btn)
  }
  document.body.append(panel);panel.showModal()
  panel.addEventListener('cancel',e=>e.preventDefault())
 }
 window.addEventListener('load',ready,{once:true})
})()
