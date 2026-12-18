"""Run python play/tests/audio.py http://localhost:3100/play/ with Chromium, Playwright and HTTP Range support."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=which("chromium"))
p=browser.new_page()
ev=p.evaluate
errors=[]
p.on('pageerror',lambda e:errors.append(e.stack))
p.add_init_script("""window.decks=[];window.Audio=class extends Audio{constructor(...args){super(...args);decks.push(this)}}""")
p.add_init_script("performance.setResourceTimingBufferSize(12000)")
p.goto(sys.argv[1])
p.wait_for_function('!!window.combatAudio && !!window.stdBattleFx')
assert not ev("performance.getEntriesByType('resource').some(r=>r.name.includes('/px/bgm/'))")
ev('''()=>{
 window.started=[];
 const original=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer)started.push([Math.round(this.buffer.duration*1000),this.playbackRate.value]);
   return original.apply(this,args);
 };
}''')
p.wait_for_timeout(800)
ev("document.getElementById('homeScreen').hidden=false")
p.keyboard.press('Shift')
routes=dict(lobby='lobby-bon-voyage',map1='region-medieval',map7='region-mysterious-box',
            shop='shop-tavern',battle='battle-prelude',danger='battle-moment-of-truth',
            boss='boss-to-the-death',finale='boss-final',joker='joker-halloween-waltz',spooky='joker-spooky')
def state(key,js=''):
 if js:ev('()=>{'+js+'}')
 file=ev('key=>stdAssets.music[key]',key) or routes.get(key,key);file=file.removesuffix('.mp3').split('/')[-1]
 p.wait_for_function("stdMusic.state==='"+key+"' && decks.some(a=>a.src.endsWith('/"+file+".mp3')&&!a.paused&&a.readyState>=2)",timeout=15000)
 print(key,flush=True)
state('lobby')
assert ev("performance.getEntriesByType('resource').filter(r=>r.name.includes('/px/bgm/')).every(r=>r.name.includes('lobby-bon-voyage'))")
p.wait_for_function("decks.some(a=>a.volume>.2)")
ev("()=>{window.first=decks.find(a=>a.volume>.2);first.currentTime=first.duration-.55}")
p.wait_for_function("decks.filter(a=>a.volume>.015 && !a.paused && a.src===first.src).length===2",timeout=5000)
p.wait_for_function("first.paused&&first.volume===0")
print('loop crossfade passed')

ev("document.getElementById('worldOpen').click()")
for i in range(1,11):state('map'+str(i),f"document.getElementById('worldPick').value={i}")
state('shop',"document.getElementById('worldSheet').close();document.getElementById('store').showModal()")
state('summon',"window.dd=document.body.appendChild(document.createElement('dialog'));dd.className='gfx';dd.showModal()")
state('daily',"dd.className='stdDaily'")
state('feast',"dd.close();document.getElementById('store').close();document.getElementById('feastSheet').showModal()")
state('battle',"document.getElementById('feastSheet').close();document.getElementById('homeScreen').hidden=true;playing=false;ended=false;player.time=12;player.enemies=[]")
for i in range(1,11):state('march'+str(i),f'player.stageNo={i};player.time=42')
ev("decks.find(a=>a.src.endsWith('/march10.mp3')).currentTime=9")
p.wait_for_function("decks.some(a=>a.src.endsWith('/march10.mp3')&&a.currentTime>=9&&!a.seeking)")
state('spooky',"modal=true;document.getElementById('dialog').classList.add('jokerchoice')")
state('march10','modal=false')
p.wait_for_function("decks.some(a=>a.src.endsWith('/march10.mp3')&&a.currentTime>=9&&!a.paused)",timeout=3000)
state('joker',"player.stageNo=1;modal=true;document.getElementById('dialog').classList.add('jokerchoice')")

state('danger',"modal=false;player.enemies=Array.from({length:Math.ceil(defeatLimit()*.6)},()=>({hp:1,d:.12,type:'normal'}))")
state('omen',"player.enemies=[];player.levelNo=30;player.time=134;player.bossSpawn=false")
state('boss',"player.enemies=[{hp:1,d:.12,type:'boss'}]")
state('finale','player.stageNo=10')
state('win',"ended=true;player.status='won'")
state('lose',"player.status='lost'")
assert ev("performance.getEntriesByType('resource').filter(r=>r.name.includes('/px/sfx/')).length")>=27
ev("armReels()")
p.wait_for_function("audio.state==='running'")
assert ev("""()=>{const cases=['steak','roastCarrot','curryStew','grilledTteok'];
 return cases.map(id=>combatAudio.profile({id,grade:4}).accent)}""")==['blunt','spear','sand','twin']
ev("combatAudio.stop()")
assert ev("""()=>{combatAudio.contacts([{dishId:'grilledTteok',attacker:2,i:0,grade:6,enemy:{},recipeCue:'area'}]);
 return combatAudio.count}""")==1
ev('combatAudio.stop()')
# Check clipped samples on the actual Web Audio graph. Reset throttles between simulated contacts.
def clips(js,expected):
 actual=ev("()=>{combatAudio.stop();started.length=0;"+js+";return started.map(x=>x[0])}")
 for duration in expected:assert duration in actual,(js,actual)
for kind,durations in {'boss':[1550,2280],'legend':[2240],'death':[1040],'rank':[940],
                       'coin-collect':[390],'coin-get':[650],'level-up':[880],
                       'victory-fanfare':[3280],'card-flip':[390]}.items():
 clips("combatAudio.play('"+kind+"')",durations)
for id,grade,durations in [('grilledTteok',4,[310,520,580]),('steak',4,[580,450]),
                           ('roastCarrot',4,[350,185]),('curryStew',4,[840,450]),
                           ('salmonGrill',7,[700]),('grilledFish',3,[840]),
                           ('cheese',4,[580,450]),('gJelly',4,[620]),
                           ('gDragon',7,[580,1040]),('gTiger',7,[185,450]),
                           ('gCloud',7,[580]),('grilledTteok',7,[620])]:
 clips(f"combatAudio.play('hit',{grade},combatAudio.profile({{id:'{id}',grade:{grade}}}))",durations)
for w,g,heavy,durations in [('bow',3,'false',[200]),('bow',5,'false',[640]),
                            ('cannon',6,'false',[460]),('cannon',8,'false',[950]),('sword',4,'true',[320])]:
 clips(f"combatAudio.play('hit',{g},{{weapon:'{w}'}},'',{heavy})",durations)
ev('combatAudio.stop()')
print('27 sample cues passed')

# Compare playback rates at equal grade, allowing the existing ±5% humanization.
def rate(js, duration):
 clips(js,[duration])
 return ev(f"started.find(([ms])=>ms==={duration})[1]")
normal=rate("combatAudio.play('hit',4,{weapon:'blunt'})",580)
boss=rate("""const q={dishId:'steak',attacker:2,i:0,grade:4};
 combatAudio.contacts([{...q,enemy:{type:'boss'}},{...q,enemy:{},recipeCue:'area'}])""",580)
coin=rate("combatAudio.play('coin-collect',4)",390)
assert .65<normal<.73 and .58<boss<normal and .92<coin<1.03,(normal,boss,coin)
clips("combatAudio.play('fall',2,{combo:5})",[450])
assert ev("""()=>{combatAudio.stop();
 for(let i=0;i<100;i++)combatAudio.play('fall',2,{combo:i});
 return combatAudio.count}""")==1
ev('combatAudio.stop()')
print('battle pitch, multi-target boss, coin and combo throttle passed')

assert ev("""()=>{for(const k of ['boss','legend','death','cutin','rank','critical','jackpot','extra','ninth'])combatAudio.play(k,7);return combatAudio.count}""")==8
ev("document.getElementById('soundToggle').click()")
p.wait_for_function("!audioAllowed() && decks.every(a=>a.paused) && combatAudio.count===0")
ev("document.getElementById('soundToggle').click()")
p.set_viewport_size({'width':390,'height':800})
p.wait_for_function("!audioAllowed() && decks.every(a=>a.paused)")
p.set_viewport_size({'width':1220,'height':760})
p.wait_for_function("audioAllowed()")
ev("""()=>{for(const input of document.querySelectorAll('.stdVolRow input')){input.value=0;input.oninput()}combatAudio.play('boss')}""")
assert ev("stdMusic.volume===0&&combatAudio.count===0")
p.goto(sys.argv[1])
p.wait_for_function("!!window.combatAudio && stdMusic.volume===0")
assert ev("Array.from(document.querySelectorAll('.stdVolRow input'),x=>x.value)")==['0','0']
assert not errors,errors
print('pass')
browser.close();pw.stop()
