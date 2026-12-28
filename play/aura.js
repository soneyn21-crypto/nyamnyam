// Board presentation only. Never modify unit state or the actor's transform.
(() => {
  'use strict';
  const grid = document.getElementById('grid');
  if (!grid) return;

  // Recipe IDs are independent of atlas aliases (several dishes share a sprite).
  const families = {
    fire: 'raw18 raw19 raw20 raw21 raw34 raw42 raw43 raw47 raw48 raw2 raw5 raw12 raw13 steak ramen curryStew spicyNoodles tteok bibimbap curry tomatoSoup grilledTteok bulgogi pizza mapoTofu chiliEgg pepperRice cheeseKimchiRice cheeseRamen kimchiRamen kimchiCheeseRamen eggRamen scallionRamen porkRamen kimchiRice eggKimchiRice porkKimchiRice kimchiStew garlicPork garlicChicken chickenCurry potatoCurry chickenPotatoCurry kimchiPancake pantry18 pantry19 pantry20 pantry21 ex03 ex04 ex05 ex07 ex10 ex15 ex19 ex33',
    wave: 'raw24 raw25 raw49 raw50 raw51 raw52 raw53 raw54 raw9 raw10 raw15 raw16 grilledFish fish salmonGrill salmonSushi salmonSteak caviarCanape caviarToast sushi seaweedRoll tunaSushi squidFry octopusRice crabSoup clamNoodles lobsterButter lemonFish shrimpTempura seaRamen lobsterSeaRamen shrimpRamen abaloneRamen shrimpRice shrimpSushi abalonePorridge abaloneGarlic garlicShrimp seafoodPancake shrimpPasta seafoodRisotto pantry24 pantry25 ex11 ex14 ex21 ex22 ex23 ex24 ex25 ex26 ex27 ex28 ex29 ex30 ex37 ex38 ex40 ex43 ex45',
    stars: 'raw23 raw26 raw30 raw32 raw55 raw56 raw57 raw58 raw59 raw60 raw61 raw62 raw63 raw64 raw65 raw66 raw67 raw68 raw71 raw72 raw7 raw11 pudding strawberryMilk strawberryCream butterCookie yamLatte sweetFritter bananaMilk peachCream mangoRice pineRice melonPunch berryMuffin honeyRiceCake brownie coffeeLatte almondCookie hallabongMilk grapePunch creamCake strawberryCake weddingCake pancake ricecake mixedJuice fruitSmoothie pantry23 pantry26 gJelly gCloud ex06 ex12 ex16 ex47',
    blade: 'cheeseToast trufflePasta',
    spark: 'raw31 raw33 raw36 raw1 raw8 friedEgg eggRice cheese cheeseBurger burger gratin cornButter kimbap omelet porkDumpling duckRice lambOnion cheesePotato chickenRice gTiger ex01 ex02 ex08 ex13 ex39 ex42',
    shade: 'raw44 raw69 raw17 hiddenTteok truffleBurger truffleRoast onionRoast eggplantRice gDragon ex41 ex46',
    seal: 'raw22 raw27 raw28 raw29 raw35 raw37 raw38 raw39 raw40 raw41 raw45 raw46 raw70 raw73 raw0 raw3 raw4 raw6 raw14 riceBowl roastCarrot onion flatbread soup pasta rootRoast risotto pantry27 butterPotato soyRice cornSoup braisedTofu cabbagePancake cucumberRoll spinachEgg pumpkinSoup peanutRice oliveBread herbMushroom porkGukbap potatoSoup mushroomSoup mushroomRisotto scallionPancake garlicBread mushroomPasta pantry22 pantry28 pantry29 ex09 ex17 ex18 ex20 ex31 ex32 ex34 ex35 ex36 ex44 ex48'
  };
  const byDish = Object.freeze(Object.fromEntries(Object.entries(families)
    .flatMap(([kind, ids]) => ids.split(' ').map(id => [id, kind]))));
  const colors = {fire:'#ff5319',wave:'#00cdff',stars:'#ff70d8',blade:'#91faff',
    spark:'#9465ff',shade:'#ba59ff',seal:'#26fbb0'};
  const gold = '#ffbb19';
  const key = 'fdp.unitAura';
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  globalThis.unitMistEnabled=enabled;
  let lite = !window.stdPower && (navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  // A soft bounce of reflected ground light, no orbiting props or runes.
  const cache=new Map();
  function draw(c,kind,grade,t,x,y,size){
    const color=grade>=9?gold:colors[kind];
    let tile=cache.get(color);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=96;
      const g=tile.getContext('2d'),glow=g.createRadialGradient(48,48,0,48,48,48);
      glow.addColorStop(0,'#fff1b4');glow.addColorStop(.45,color+'a0');glow.addColorStop(1,color+'00');
      g.fillStyle=glow;g.fillRect(0,0,96,96);cache.set(color,tile);
    }
    c.save();c.globalAlpha=.35+(grade-5)*.035+(reduced.matches?0:.045*Math.cos(t*Math.PI));
    c.drawImage(tile,x-size*.51,y+.16*size,size*1.02,size*.38);c.restore();
  }

  const canvas = document.createElement('canvas');
  canvas.id = 'unitAura';
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden','true');
  grid.before(canvas);
  const ctx = canvas.getContext('2d');
  let units = [], visible = false, frame = 0, nap = 0, last = 0, lastPaint = 0, slow = 0, preview;
  // Low-end devices share a bounded set of precomposed frames by family and grade.
  // Bake only the frames actually used, once the source images have loaded.
  const frames = new Map();
  function drawLite(u,seconds) {
    const index = Math.floor(seconds*4)%8;
    const key = u.kind+':'+u.grade+':'+index;
    let tile = frames.get(key);
    if (!tile) {
      tile = document.createElement('canvas');
      tile.width = tile.height = 88;
      draw(tile.getContext('2d'),u.kind,u.grade,index/4,44,44,52);
      if (frames.size >= 256) frames.delete(frames.keys().next().value);
      frames.set(key,tile);
    }
    const side = u.size*88/52;
    ctx.drawImage(tile,u.x-side/2,u.y-side/2,side,side);
  }

  // Cache cell geometry on actual layout changes, not on every board mutation.
  const cells = new WeakMap();
  function place() {
    for (const u of units) {
      const b=cells.get(u.cell), a=cells.get(u.anchor);
      if(!b)continue;
      u.x=a?a.x+b.w:b.x+b.w/2;
      u.y=a?a.y+b.h:b.y+b.h/2;
      u.size=Math.min(b.w*.94,b.h*1.06)*(a?1.86:1);
    }
  }
  function resize() {
    const w=grid.offsetWidth,h=grid.offsetHeight;
    const left=grid.offsetLeft,top=grid.offsetTop;
    const dpr=lite?1:Math.min(2,devicePixelRatio);
    for(const cell of grid.children)cells.set(cell,{
      x:cell.offsetLeft,y:cell.offsetTop,w:cell.offsetWidth,h:cell.offsetHeight
    });
    place();
    Object.assign(canvas.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
    if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
    if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function loop(now) {
    const home=document.getElementById('homeScreen');
    // 80ms 마다 그리므로 그 사이에는 화면을 깨우지 않는다
    if (preview) frame = requestAnimationFrame(loop);
    else nap = setTimeout(()=>{frame=requestAnimationFrame(loop)}, home&&!home.hidden?300:now-lastPaint<80?0:64);
    if (!preview&&home&&!home.hidden) return;
    if (!window.stdPower && !lite && !preview && last && player?.enemies.length<60) {
      slow = Math.max(0,slow+(now-last>23 ? 3 : -1));
      if (slow>24) { lite=true; sync(); return; }
    }

    last = now;
    if (preview) { preview.paint(now/1000); return; }
    const dense=window.stdPower?.low||player?.enemies.length>=60;
    if (now-lastPaint<(dense?240:80)) return;
    lastPaint = now;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for (const u of dense?units.slice(0,6):units) {
      if(!u.size)continue;
      if (dense) drawLite(u,now/1000);
      else draw(ctx,u.kind,u.grade,now/1000+u.phase,u.x,u.y,u.size);
    }
  }
  function sync() {
    cancelAnimationFrame(frame);clearTimeout(nap);
    last = 0;
    grid.classList.toggle('aura-paused',lite || document.hidden || !visible || !!preview);
    canvas.hidden = lite || document.hidden || !!preview || !visible || !units.length || !enabled;
    if (!document.hidden && (preview || !canvas.hidden&&!document.documentElement.classList.contains("battleSleeping"))) frame = requestAnimationFrame(loop);
  }
  addEventListener('nyambattlesleep',sync);
  addEventListener('nyampower',()=>{frames.clear();sync()});
  function scan() {
    units = [];
    grid.querySelectorAll('.aura-tip').forEach(el=>el.classList.remove('aura-tip'));
    if (enabled && typeof player !== 'undefined' && player) {
      player.board.forEach((unit,i)=>{
        if (!unit || unit.grade<5) return;
        const cell = grid.children[i];
        if(unit.grade>=6&&cell?.querySelector(".jointCanvas"))return;
        const fx=globalThis.unitFx?.profile(unit.id,unit.grade);
        const kind = fx?.kind==='breath'?'shade':({fire:'fire',earth:'spark',nature:'seal',water:'wave',ice:'wave',magic:'stars',holy:'stars'})[fx?.element]||byDish[unit.id]||'seal';
        units.push({cell,anchor:unit.largeAt==null?null:grid.children[unit.largeAt],kind,grade:unit.grade,phase:i*.723});
      });
    }
    if (units.length) place();
    else frames.clear();
    sync();
  }
  new MutationObserver(scan).observe(grid,{subtree:true,attributes:true,attributeFilter:['data-unit']});
  const observer = new ResizeObserver(resize);
  observer.observe(grid);
  observer.observe(grid.parentElement);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; sync();}).observe(grid);
  document.addEventListener('visibilitychange',sync);
  scan();

  function addSwitch(container) {
    if (!container || container.querySelector('.auraSwitch')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'settingOption auraSwitch';
    button.setAttribute('role','switch');
    button.innerHTML = '오라 효과<span class="prefsState"></span>';
    button.onclick = ()=>{
      enabled = !enabled;globalThis.unitMistEnabled=enabled;
      try { localStorage.setItem(key,enabled?'on':'off'); } catch {}
      refresh();
      scan();
    };
    container.insertBefore(button,container.querySelector('.settingLink'));
    refresh();
  }
  function refresh() {
    document.querySelectorAll('.auraSwitch').forEach(b=>{
      b.setAttribute('aria-checked',String(enabled));
      b.dataset.on = String(enabled);
      b.querySelector('.prefsState').textContent = enabled?'켜짐':'꺼짐';
    });
  }
  addSwitch(document.querySelector('#settingsSheet .settingsGrid'));
  const dialog = document.getElementById('dialog');
  new MutationObserver(()=>{
    if (dialog.querySelector('#controlsStatus')) addSwitch(dialog.querySelector('.options'));
  }).observe(dialog,{childList:true});

  // QA uses the same painter and summoned art without changing the live board.
  window.stdAuraTest = () => {
    if (preview) return preview.sheet;
    const sheet = document.createElement('dialog');
    sheet.id = 'stdAuraSheet';
    sheet.innerHTML = '<button type="button">닫기</button><strong>요리몬 오라 도감</strong><div class="samples"><canvas width="1680" height="1480"></canvas><strong>효과</strong><strong>G5</strong><strong>G7</strong><strong>G9 · 황금</strong></div>';
    const samples = sheet.querySelector('.samples');
    const surface = samples.querySelector('canvas');
    const c = surface.getContext('2d');
    const entries = [];
    for (const [id,title] of [['ramen','불꽃'],['risotto','마법원'],['cheeseToast','무기광'],['pudding','별빛'],['friedEgg','번개'],['hiddenTteok','그림자']]) {
      const label = document.createElement('strong');
      label.textContent = title;
      samples.append(label);
      for (const grade of [5,7,9]) {
        const el = document.createElement('div');
        el.className = 'sample';
        el.innerHTML = summonedArt(dish(id),grade);
        samples.append(el);
        entries.push({el,kind:byDish[id],grade});
      }
    }
    document.body.append(sheet);
    sheet.showModal();
    sheet.querySelector('button').onclick = ()=>sheet.close();
    sheet.onclose = ()=>{sheet.remove(); preview=null; sync();};
    preview = {sheet,paint(t) {
      c.setTransform(surface.width/samples.offsetWidth,0,0,surface.height/samples.offsetHeight,0,0);
      c.clearRect(0,0,samples.offsetWidth,samples.offsetHeight);
      for (const {el,kind,grade} of entries)
        draw(c,kind,grade,t,el.offsetLeft+el.offsetWidth/2,el.offsetTop+58,94);
    }};
    sync();
    return sheet;
  };
})();
