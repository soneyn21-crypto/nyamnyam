from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':915,'height':412},has_touch=True,ignore_https_errors=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""for(let prefix of ['','fbqa.recipe.']){for(let [k,v] of Object.entries({'tutorial':'done','sys':JSON.stringify({legacy:true}),'herograde':JSON.stringify({version:1,grades:{loki:6,pandora:5,anansi:2}})}))localStorage.setItem(prefix+'nyamnyam.play.'+k+'.v1',v)}""")
 p.goto(sys.argv[1],wait_until='domcontentloaded',timeout=70000);p.wait_for_selector('#guest',timeout=80000);p.wait_for_selector('#boot',state='detached')
 p.tap('#guest');p.wait_for_timeout(1100)
 p.set_default_timeout(45000)
 ev=p.evaluate
 for monthly in [True,False]:
  track=ev("""async monthly=>{
   const k=(monthly?'calendar-':'season-')+nyamSys.dayKey().slice(0,7);
   await collectionLab.passEvent(k,'win','fixture');
   const rec=collectionLab.state.passClaims[k];
   Object.assign(rec,{xp:400,premium:true,taken:[1,3],paid:[2]});
   collectionLab.setTrialGrowth(false);await collectionLab.whenSaved();
   openPass(monthly);return k;
  }""",monthly)
  print(track,p.inner_text('.passAll'))
  gold=ev('stdWallet.gold')
  p.tap('.passAll')
  print(p.inner_text('.batchConfirm'))
  p.tap('.batchOK');p.wait_for_selector('.rewardShow')
  assert ev('stdWallet.gold')==gold+(1600 if monthly else 4000)
  p.tap('.rewardShow')
  assert p.is_disabled('.passAll')
  ev("document.querySelector('.passBook').close()")
  print('PASS',monthly,ev("collectionLab.state.passClaims['"+track+"']"))
 p.reload();p.wait_for_selector('#boot',state='detached');p.tap('#guest');p.wait_for_timeout(650)
 for monthly in [True,False]:
  ev("m=>openPass(m)",monthly)
  assert p.is_disabled('.passAll')
  ev("document.querySelector('.passBook').close()")
 print('reloaded OK')
 ev("""()=>{
  const S=nyamSys;
  for(let i=0;i<3;i++){
   if(!S.useDeck(i,true))throw Error('save');
   const before=S.state.form.slots.join();
   S.setSlot(0,null);S.reload();
   if(!S.useDeck(i)||before!==S.state.form.slots.join())throw Error('load');
  }
  S.state.camp.prog[0]=9;
  document.getElementById('cinemaOpen').click();
 }""")
 p.wait_for_selector('#cinemaList button')
 assert p.locator('#cinemaList button:enabled').count()==2
 ev("async()=>{nyamSys.state.camp.prog[0]=10;await openChapters()}")
 assert p.locator('#cinemaList button:enabled').count()==3
 ev("async()=>{nyamSys.state.camp.prog[0]=400;await openChapters()}")
 for w,h in [(568,320),(915,412),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(250)
  print(w,ev(r"""async()=>{
   const chapters=(await(await fetch('novel.txt?v=123')).text()).split(/^# /m).slice(1);
   let pages=0;
   for(const [i,txt] of chapters.entries()){
    document.querySelectorAll('#cinemaList button')[i+1].click();
    const d=document.querySelector('.chapterFilm[open]'),line=d.querySelector('.filmLine');
    let copy='',illustration=false;
    const scenes=new Set(),scores=new Set();
    const targets=storyCuts[i];
    if(!targets[0]||Math.max(...Object.keys(targets))>=txt.trim().split('\n').length-1)throw Error('misplaced cue '+i);
    while(d.open){
     if(++pages>6000||line.scrollWidth>line.clientWidth+1)throw Error('line '+line.textContent);
     const src=d.querySelector('.chapterScene').dataset.src;
     if(src==='art/turning/'+(i+1)+'.webp')illustration=true;
     scenes.add(src);scores.add(d.dataset.score);
     copy+=line.textContent;
     d.querySelector('footer button:last-child').click();
    }
    if(!illustration||scenes.size<3||scores.size<2)throw Error('missing direction '+(i+1)+' '+[...scores]);
    if(txt.split('\n').slice(1).join('').replace(/\s/g,'')!==copy.replace(/\s/g,''))throw Error('missing '+i);
    await new Promise(r=>setTimeout(r,0));
   }
   return pages;
  }"""),'captions')
 ev("document.getElementById('cinemaTheater').close()")
 print(ev("""()=>{
  for(const kind of ['solo','ai','camp']){
   if(kind==='camp')nyamSysBattle.start(nyamSys.stageInfo(12,10,0));
   else beginGame(kind,false,false,3);
   playing=false;
   const s=player,ids=s.deckArt;
   if(!ids?.length)throw Error('empty deck '+kind);
   const r=dish(ids[0]),u=makeUnit(r,2,0),t={type:'normal',max:99999,hp:99999};
   const hit=()=>unitStrikeDamage(s,u,r,t,1000);
   const bonus=hit();s.deckArt=[];if(Math.abs(bonus/hit()-1.05)>.0001)throw Error('damage '+kind);
   if(kind==='camp'){
    s.time=144;finalPack(s);stageTick(s);
    if(!s.enemies.some(e=>e.type==='boss'&&e.storyPhase===1)||bossName(s)!==chronicle.at(12)[0])throw Error('boss '+bossName(s));
    chronicle.defeat(s);
    if(!JSON.parse(localStorage.getItem('nyamnyam.play.fragments.v2')).includes(12))throw Error('archive');
   }
  }
  return 'PASS decks and boss';
 }"""))
 assert not errors,errors
