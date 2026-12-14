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
  const pair = {fire:'seal',wave:'seal',stars:'seal',blade:'spark',spark:'seal',shade:'seal',seal:'stars'};
  const gold = '#ffbb19';
  const key = 'fdp.unitAura';
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  let lite = !window.stdPower && (navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2);
  const tau = 2 * Math.PI;
  const textures = {};
  for (const [name,file] of Object.entries({fire:'sl-rise-fire',wave:'sl-sweep-cyan',
    spark:'sl-arc-bolt',shade:'kn/smoke-07',star:'kn/star-06',drop:'shot-water'})) {
    const img = new Image();
    img.src = 'art/fx/'+file+'.webp';
    textures[name] = img;
  }

  // Small immutable stamps keep gradients, tinting and rune paths out of the frame loop.
  const cache = new Map();
  function stamp(name,color) {
    const id = name+color;
    if (cache.has(id)) return cache.get(id);
    const img = textures[name];
    if (img && !img.naturalWidth) return null;
    const tile = document.createElement('canvas');
    tile.width = tile.height = name === 'seal' ? 192 : 96;
    const c = tile.getContext('2d');
    c.scale(tile.width/96,tile.height/96);
    if (img) {
      c.drawImage(img,0,0,96,96);
      if (color) {
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = color;
        c.fillRect(0,0,96,96);
        c.globalCompositeOperation = 'source-atop';
        c.globalAlpha = name === 'shade' ? 0 : name === 'spark' ? .75 : .44;
        c.drawImage(img,0,0,96,96);
      }
    } else if (name === 'seal') {
      c.translate(48,48);
      c.shadowBlur = 6;
      c.shadowColor = c.strokeStyle = color;
      for (const r of [32,43]) {
        c.beginPath(); c.arc(0,0,r,0,tau); c.lineWidth = 2; c.stroke();
      }
      c.strokeStyle = '#fffddb';
      c.lineWidth = 1.4;
      for (let i=0;i<24;i++) {
        c.rotate(tau/24);
        c.beginPath(); c.moveTo(-3,35); c.lineTo(0,40); c.lineTo(3,35);
        if (i%3) c.lineTo(-3,38);
        c.stroke();
      }
    } else {
      const g = c.createRadialGradient(48,48,0,48,48,48);
      g.addColorStop(0,color); g.addColorStop(.52,color+'aa'); g.addColorStop(1,color+'00');
      c.fillStyle = g; c.fillRect(0,0,96,96);
    }
    cache.set(id,tile);
    return tile;
  }

  function draw(c,kind,grade,t,x,y,size) {
    const level = grade-5, royal = grade>=9;
    const color = royal ? gold : colors[kind];
    const n = (lite ? 2 : 4)+level;
    const s = size*(1+.042*level);
    const power = .74+.065*level;
    const phase = t*Math.PI; // Two-second loop for cached frames.
    const pulse = Math.sin(phase);
    function paint(name,tint,dx,dy,w,h,alpha,angle=0,flip=false) {
      const tile = stamp(name,tint);
      if (!tile) return;
      c.save();
      c.translate(dx,dy);
      if (angle) c.rotate(angle);
      if (flip) c.scale(-1,1);
      c.globalAlpha = power*alpha;
      c.drawImage(tile,-w/2,-h/2,w,h);
      c.restore();
    }
    c.save();
    c.translate(x,y); c.scale(s,s);
    if (kind !== 'blade') paint('glow',kind==='shade'?'#200936':color,0,.13,1.45,1,.85);
    if (royal) paint('glow',gold,0,.27,1.55,.64,.9);
    for (const mode of grade>=7 ? [pair[kind],kind] : [kind]) {
      if (mode === 'seal') {
        c.save(); c.translate(0,.34); c.scale(1,.31);
        paint('seal',color,0,0,1.38,1.38,1,phase/4);
        c.restore();
      } else if (mode === 'fire' || mode === 'wave') {
        const fire = mode==='fire';
        for (const side of [-1,1]) {
          const cycle = (t+(side+1)*.25)%1;
          paint(mode,royal?gold:'',side*.23,.02+.05*pulse,.91,fire?1.15:1,1,side*(fire?-.26:phase),side<0);
          if (!lite && fire) paint(mode,royal?gold:'',side*.18,.21-cycle*.48,.98,1.06,Math.sin(cycle*Math.PI),side*.14,side<0);
        }
      } else if (mode === 'spark') {
        const tick = Math.floor(t*7);
        paint('spark',color,0,0,1.48,1.25,.86+.13*Math.sin(tick*13),tick*2.4);
      } else if (mode === 'shade') {
        for (let i=0;i<n;i++) {
          const rise = (t*.5+i/n)%1;
          const side = i%2?1:-1;
          paint('shade',i%3?'#170928':color,side*(.39+.1*Math.sin(phase+i)),.36-rise*.85,
            .58,.65,Math.sin(rise*Math.PI),phase+i);
        }
      }
    }
    if (kind === 'blade' && grade<7) { c.restore(); return; }
    for (let i=0;i<n;i++) {
      const a = phase+tau*i/n;
      const rise = (i/n+t*.5)%1;
      const up = kind==='fire'||kind==='shade';
      const dx = up ? (i%2?1:-1)*(.43+.1*Math.sin(a)) : .55*Math.cos(a);
      const dy = up ? .4-rise*.96 : .44*Math.sin(a);
      const w = (.12+.015*level)*(.8+.3*Math.sin(a*4+phase));
      paint('glow',color,dx,dy,w*1.87,w*1.87,.74);
      paint(kind==='wave'?'drop':'star',royal?'#fff6ac':'',dx,dy,w,w*(up?1.55:1),1,a);
    }
    c.restore();
  }

  function blade(actor,id,grade) {
    if (!actor) return;
    const toast = id==='cheeseToast';
    actor.classList.add('aura-tip');
    actor.style.setProperty('--tip-x',toast?'88%':'80%');
    actor.style.setProperty('--tip-y',toast?(grade<6?'24%':'17%'):'18%');
    actor.style.setProperty('--tip-size',35+(grade-5)*6+'%');
    actor.style.setProperty('--tip-color',grade>=9?gold:colors.blade);
  }

  const canvas = document.createElement('canvas');
  canvas.id = 'unitAura';
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden','true');
  grid.before(canvas);
  const ctx = canvas.getContext('2d');
  let units = [], visible = false, frame = 0, last = 0, lastPaint = 0, slow = 0, preview;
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
  for (const img of Object.values(textures)) img.addEventListener('load',()=>frames.clear());

  function resize() {
    const w = grid.offsetWidth, h = grid.offsetHeight;
    const dpr = lite ? 1 : Math.min(2,devicePixelRatio);
    Object.assign(canvas.style,{left:grid.offsetLeft+'px',top:grid.offsetTop+'px',width:w+'px',height:h+'px'});
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    ctx.scale(dpr,dpr);
    for (const u of units) {
      const cell = u.cell;
      u.x = cell.offsetLeft+cell.offsetWidth/2;
      u.y = cell.offsetTop+cell.offsetHeight*.5;
      u.size = Math.min(cell.offsetWidth*.94,cell.offsetHeight*1.06);
    }
  }
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (!window.stdPower && !lite && !preview && last && player?.enemies.length<60) {
      slow = Math.max(0,slow+(now-last>23 ? 3 : -1));
      if (slow>24) { lite=true; sync(); return; }
    }

    last = now;
    if (preview) { preview.paint(now/1000); return; }
    const dense=window.stdPower?.low||player?.enemies.length>=60;
    if (dense && now-lastPaint<240) return;
    lastPaint = now;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for (const u of dense?units.slice(0,6):units) {
      if (dense) drawLite(u,now/1000);
      else draw(ctx,u.kind,u.grade,now/1000+u.phase,u.x,u.y,u.size);
    }
  }
  function sync() {
    cancelAnimationFrame(frame);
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
        const fx=globalThis.unitFx?.profile(unit.id,unit.grade);
        const kind = fx?.kind==='breath'?'shade':({fire:'fire',earth:'spark',nature:'seal',water:'wave',ice:'wave',magic:'stars',holy:'stars'})[fx?.element]||byDish[unit.id]||'seal';
        if (!lite && kind==='blade') blade(cell.querySelector('.evoActor'),unit.id,unit.grade);
        units.push({cell,kind,grade:unit.grade,phase:i*.723});
      });
    }
    if (units.length) resize();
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
      enabled = !enabled;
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
      b.firstElementChild.textContent = enabled?'켜짐':'꺼짐';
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
        if (byDish[id]==='blade') blade(el.firstElementChild,id,grade);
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
