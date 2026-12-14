"""python play/tests/kitchen_audio.py http://localhost:8945/play/"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

def main(url):
    files = sorted(p.stem for p in (Path(__file__).resolve().parents[1]/'audio/kitchen').glob('*.mp3'))
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium'))
        p = b.new_page(viewport={'width':915, 'height':412})
        errors = []
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script("""window.notes=[];window.liveNotes=new Set();
        const paths=new WeakMap(),clips=new WeakMap();
        const read=Response.prototype.arrayBuffer,decode=AudioContext.prototype.decodeAudioData;
        Response.prototype.arrayBuffer=async function(){
          const data=await read.call(this);
          if(this.url.includes('/audio/kitchen/'))paths.set(data,this.url.split('/').pop().split('.')[0]);
          return data;
        };
        AudioContext.prototype.decodeAudioData=function(data,...args){
          const result=decode.call(this,data,...args);
          if(paths.has(data))result.then(b=>clips.set(b,paths.get(data)));
          return result;
        };
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          if(clips.has(this.buffer)){
            notes.push(clips.get(this.buffer));liveNotes.add(this);
            this.addEventListener('ended',()=>liveNotes.delete(this));
          }
          return start.apply(this,args);
        };""")
        p.goto(url)
        p.wait_for_function("!!window.combatAudio && !!window.stdBattleFx")
        p.keyboard.press("Shift")
        p.wait_for_function("audio?.state==='running'")
        ev=p.evaluate
        ev("""names=>{for(const name of names)combatAudio.accent(name)}""",files)
        p.wait_for_function("""n=>performance.getEntriesByType('resource')
          .filter(e=>e.name.includes('/audio/kitchen/')).length===n""",arg=len(files))
        p.wait_for_timeout(550)
        assert ev("""names=>{notes.length=0;
          for(const n of names){combatAudio.stop();combatAudio.accent(n)}
          combatAudio.stop();return notes}""",files)==files
        ranks=ev("""()=>{notes.length=0;
          for(const key of stdRankFx.keys){combatAudio.stop();stdRankFx.sound(key)}
          combatAudio.stop();return notes}""")
        assert sorted(ranks)==[n for n in files if n.startswith('rank-')]
        p.wait_for_timeout(200)
        assert ev("""()=>{notes.length=0;
          for(const n of ['joker','merge','boss','reward','win','lose'])combatAudio.accent(n);
          return notes.length}""")==6
        p.wait_for_timeout(85)
        assert ev("liveNotes.size")<=4
        ev("combatAudio.stop();notes.length=0;combatAudio.play('hit',3,{},'area')")
        assert ev("notes.includes('area')")
        ev("combatAudio.stop();notes.length=0;combatAudio.accent('tap');combatAudio.accent('tap')")
        assert ev("notes")==['tap']
        ev("""()=>{const slider=document.querySelector('[aria-label="효과음 음량"]');
           slider.value=0;slider.dispatchEvent(new Event('input'));notes.length=0;
           combatAudio.accent('reward')}""")
        p.wait_for_timeout(150)
        assert ev("!notes.length&&!liveNotes.size")
        assert not errors,errors
        print('PASS',len(files),'decoded and played, cap, contact, debounce, mute')
        b.close()

if __name__=='__main__':
    main(sys.argv[1])
