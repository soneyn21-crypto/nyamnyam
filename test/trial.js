// Standalone playtest only. No imports, server calls or persistent test rewards.
(()=>{
 if(!window.crownTrial)return
 const ready=()=>{
  if(document.getElementById('boot')){setTimeout(ready,120);return}
  const params=new URLSearchParams(location.search)
  const roster=nyamSys.units.filter(u=>u.kind==='recipe').sort((a,b)=>a.no-b.no)
  const trio=params.get('unit')==='trio'
  const dual=params.get('unit')==='032-052'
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
  style.textContent+=`
   #trialPicker{padding:2vh 2vw;overflow:auto}
   #trialPicker header{padding-bottom:1vh;font-size:4vh}
   #trialPicker header span{display:flex;align-items:center;gap:1.3vw}
   #trialPicker header select{padding:1vh 1vw;font:normal 3.1vh Kitchen,sans-serif;color:#4b2919;background:#fff3c8;border:1px solid #925c28;border-radius:1.2vh}
   #trialPicker button{height:30vh;gap:.25vh;line-height:1.1}
   #trialPicker img{height:21.7vh}
   #trialPicker footer{margin-top:1.3vh;font-size:2.85vh}
   #trialPicker button small{font-size:2.35vh;color:#ffd676}
  `
  document.head.append(style)
  const panel=document.createElement('dialog');panel.id='trialPicker'
  panel.innerHTML='<header><strong>요리몬 전장 체험</strong><span><select aria-label="요리몬 번호"></select><a href="./" target="_top">일반 테스트판</a></span></header><section></section><footer>요리몬을 고르고 전투 시작을 누르세요. 새로고침하면 다시 선택할 수 있어요. 기록은 저장되지 않아요.</footer>'
  const pages=panel.querySelector('select'),list=panel.querySelector('section')
  const code=n=>String(n).padStart(3,'0')
  for(let i=9;i>=0;i--)pages.add(new Option(code(i*10+1)+' – '+code(i*10+10),String(i)))
  function fill(){
   list.replaceChildren()
   for(const u of roster.slice(+pages.value*10,+pages.value*10+10)){
    const btn=document.createElement('button'),pic=document.createElement('img')
    pic.alt='';if(u.no>11)pic.src='art/v53/'+code(u.no)+'-3-160.webp'
    if(u.no<=11){
     const holder=document.createElement('span')
     holder.style.cssText='display:flex;width:100%;height:21.7vh;justify-content:center'
     holder.innerHTML=art53.draw(u.id,6)
     holder.firstElementChild.style.height='100%'
     btn.append(holder)
    }else btn.append(pic)
    const label=document.createElement('small')
    label.textContent=code(u.no)
    btn.append(label,u.name)
    btn.onclick=()=>start(u)
    list.append(btn)
   }
  }
  function start(u){
    const n=u.no,id=u.id
    const deck=trio?['r091','r092','r100']:dual?['r032','r052']:[id]
    panel.close()
    $('guest').click()
    setAutoMerge(false)
    nyamSys.state.legacy=true
    nyamSys.state.form.slots=[...deck,...Array(10-deck.length).fill(null)]
    beginGame('solo',false,false,1)
    if(modal)close()
    window.stdRankFx?.cancel()
    const s=player
    s.board.fill(null);s.cooks=2
    s.stageNo=n===95?8:4;s.levelNo=10;s.wave=n===95?4:3
    s.time=(s.wave-1)*36;s.nextSpawn=s.time+.8;s.lastOfferTime=s.time
    s.linkedCards=Object.fromEntries(series53.linkDeck(deck))
    const key=Object.keys(s.linkedCards).find(k=>s.linkedCards[k]===id)
    if(trio){
     s.cooks=3
     for(const [slot,uid] of [[2,'r091'],[4,'r092'],[0,'r100']]){
      const recipe=Object.keys(s.linkedCards).find(k=>s.linkedCards[k]===uid)
      const unit=s.board[slot]=makeUnit(dish(recipe),6,0)
      unit.largeAt=slot
     }
    }else if(dual){
     for(const [slot,uid] of [[1,'r032'],[5,'r052']]){
      const recipe=Object.keys(s.linkedCards).find(k=>s.linkedCards[k]===uid)
      s.board[slot]=makeUnit(dish(recipe),4,0)
     }
    }else for(const i of [1,8])s.board[i]=makeUnit(dish(key),5,0)
    playing=true;paused=false;syncBattleSleep()
    render()
    impactPrefs.shortSummon=false
    if(!trio&&!dual)confirmBoardMerge(8,1,preview(s,8,1),false)
  }
  pages.onchange=fill
  document.body.append(panel)
  const selected=roster.find(u=>u.no===(trio?91:dual?32:Number(params.get('unit'))))
  if(selected)start(selected)
  else{
   fill()
   panel.showModal()
   panel.addEventListener('cancel',e=>e.preventDefault())
  }
 }
 window.addEventListener('load',ready,{once:true})
})()
