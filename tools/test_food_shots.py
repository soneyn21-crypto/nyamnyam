"""Exercise real queueHit, including secondary damage and detached sprites."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

probe="""() => {
 if(modal)close();reset();playing=false;
 const field=$('field'),s=player;
 s.board[0]=makeUnit(dish('raw1'),3,0);
 spawn(s,'normal');spawn(s,'normal');render();
 const [a,b]=s.enemies, count=()=>field.querySelectorAll('.foodShot').length;
 function shoot(from=null,branch=null,source=null){
  s.shots.length=0;
  const hit=queueHit(s,0,b,from,branch,5,source);
  showContacts(field,[hit],{numbers:false});
  return count();
 }
 const direct=shoot(),node=field.querySelector('.foodShot');
 const grade=node?.style.scale;
 const clear=()=>{clearContacts();const n=count();field.querySelectorAll('.foodShot').forEach(el=>el.remove());return n};
 const left=clear(),burn=shoot(null,null,'residual-burn');clear();
 const splash=shoot(a,'splash');clear();
 const chain=shoot(a,'chain');clear();
 for(let i=0;i<15;i++){shoot();field.querySelector('.foodShot')?.remove();clearContacts()}
 const next=shoot();clear();
 s.board[0]=makeUnit(dish('raw31'),1,0);
 const expanded=shoot(),atlas=field.querySelector('.foodShot')?.style.backgroundImage.includes('pantry-icons.webp');clear();
 return {direct,left,burn,splash,chain,next,expanded,atlas,grade};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':844,'height':390},reduced_motion='no-preference')
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1]+('?ingredientDeck=1' if '?' not in sys.argv[1] else '&ingredientDeck=1'))
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("beginGame('solo');if(modal)close()")
    page.wait_for_function("!!window.pantryStamp?.('food/raw31')",timeout=5000)
    result=page.evaluate(probe)
    print(result)
    assert result==dict(direct=1,left=0,burn=0,splash=0,chain=0,next=1,expanded=1,atlas=True,grade='1.105')
    assert page.evaluate('''()=>{
      const field=$('field'),s=player,q=s.shots[0];
      for(let i=0;i<15;i++)launchFood(field,q);
      return field.querySelectorAll('.foodShot').length===12;
    }''')
    page.wait_for_function('foodShotsLive.size===0 && !document.querySelector(".foodShot")',timeout=3000)
    page.emulate_media(reduced_motion='reduce')
    assert page.evaluate(probe)['direct']==0
    print('PASS food shots')
    browser.close()
