"""Run python play/tests/audio.py http://localhost:3100/play/ with Chromium and Playwright."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=which("chromium"))
p=browser.new_page()
ev=p.evaluate
errors=[]
p.on('pageerror',lambda e:errors.append(str(e)))
p.add_init_script("""window.decks=[];window.Audio=class extends Audio{constructor(...args){super(...args);decks.push(this)}}""")
p.goto(sys.argv[1])
p.wait_for_function('!!window.combatAudio && !!window.stdBattleFx')
p.keyboard.press('Shift')
def state(key,js=''):
 if js:ev('()=>{'+js+'}')
 p.wait_for_function("stdMusic.state==='"+key+"' && decks.some(a=>a.src.endsWith('/"+key+".mp3')&&!a.paused&&a.readyState>=2)",timeout=15000)
 print(key,flush=True)
state('lobby')
ev("document.getElementById('worldOpen').click()")
for i in range(1,11):state('map'+str(i),f"document.getElementById('worldPick').value={i}")
state('shop',"document.getElementById('worldSheet').close();document.getElementById('store').showModal()")
state('summon',"window.dd=document.body.appendChild(document.createElement('dialog'));dd.className='gfx';dd.showModal()")
state('daily',"dd.className='stdDaily'")
state('feast',"dd.close();document.getElementById('store').close();document.getElementById('feastSheet').showModal()")
state('battle',"document.getElementById('feastSheet').close();document.getElementById('homeScreen').hidden=true;playing=false;ended=false;player.time=12;player.enemies=[]")
for i in range(1,11):state('march'+str(i),f'player.stageNo={i};player.time=42')
state('joker',"modal=true;document.getElementById('dialog').classList.add('jokerchoice')")
state('danger',"modal=false;player.enemies=Array.from({length:62},()=>({hp:1}))")
state('omen',"player.enemies=[];player.time=134;player.bossSpawn=false")
state('boss',"player.enemies=[{hp:1,type:'boss'}]")
state('win',"ended=true;player.status='won'")
state('lose',"player.status='lost'")
ev("armReels()")
p.wait_for_function("audio.state==='running'")
assert ev("""()=>{const cases=['steak','roastCarrot','curryStew','grilledTteok'];
 return cases.map(id=>combatAudio.profile({id,grade:4}).accent)}""")==['blunt','spear','sand','twin']
assert ev("""()=>{combatAudio.contacts([{dishId:'grilledTteok',attacker:2,i:0,grade:6,enemy:{},recipeCue:'area'}]);
 return combatAudio.count}""")==1
ev('combatAudio.stop()')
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
