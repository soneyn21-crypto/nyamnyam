from playwright.sync_api import sync_playwright
import sys
from shutil import which
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 p=b.new_page(viewport={'width':915,'height':412})
 p.add_init_script("""window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.helper.v1','off')""")
 p.goto(sys.argv[1]);p.wait_for_selector('#boot',state='detached')
 p.evaluate("""()=>{beginGame('solo');if(modal)close();playing=false;document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('homeScreen').hidden=true;player.cooks=1;player.stageNo=5;render();stdTurn.start();playing=false;}""")
 for w,h in [(568,320),(915,412),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(420)
  heroes=p.evaluate("""()=>{const result=[];for(const id of Object.keys(CHEF_JOBS))for(const time of [0,60]){
  const s=player;s.chef=makeChef(id);s.time=time;paintHeroBar(s);
  const [b,n,c]=['chefBar','chefName','chefCast'].map(id=>$(id).getBoundingClientRect());
  result.push([id,$('chefName').innerText,$('chefCast').innerText,b.width,Math.round(n.width),Math.round(c.width),n.left+n.width/2-b.left-b.width/2,Math.round(c.left-n.right)])}return result}""")
  for row in heroes:
   assert abs(row[-2]) < 0.1 and row[-1]>=3, (w,row)
  rects=p.evaluate("""()=>{
   const s=player;
   s.chef=makeChef('loki');s.powerEnd=s.frostEnd=6;s.boostFactor=1.24;s.boostUntil=100;s.time=0;
   paintHeroBar(s);paintJokerEffects(s);
   $('jokerstatus').textContent='안정된 화덕 적용';
   const report=document.querySelector('.fightReport');
   report.dataset.order='보스 피해 30% · 치즈 요리몬';
   const meter=report.querySelector('.killMeter')||report.appendChild(document.createElement('div'));
   meter.className='killMeter';meter.textContent='처치 833 · 남은 적 69';
   return ['#drawPanel','#jokerstatus','.fightStats','.fightNext','.killMeter','#jokerWaves','#turnStart'].map(q=>{
    const r=document.querySelector(q).getBoundingClientRect();
    return [q,r.top,r.bottom,r.left,r.right];
   });
  }""")
  for i,(q,t,end,x,right) in enumerate(rects):
   assert 0<=x<right<=w and 0<=t<end<=h and (not i or t>=rects[i-1][2]-0.1), (w,rects)
  print('PASS',w,h,len(heroes),'hero states and fight panel',flush=True)
  if len(sys.argv)>2:p.screenshot(path=f'{sys.argv[2]}-{w}.png')
 p.evaluate("stdTurn.prepare(player);playing=false")
 for w,h in [(568,320),(915,412),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h))
  for exchanged in [False,True]:
   p.evaluate("x=>{player.exchanged=x;render()}",exchanged)
   p.wait_for_selector('#adTrade',state='visible' if exchanged else 'hidden')
   p.wait_for_timeout(350)
   if not exchanged:
    slot=p.locator('#exchange').bounding_box()
   else:
    assert slot and p.locator('#adTrade').bounding_box()==slot and not p.is_visible('#exchange'),w
    if len(sys.argv)>2:p.screenshot(path=f'{sys.argv[2]}-trade-{w}.png')
  print('PASS',w,h,'trade slot')
 p.evaluate("""()=>{playing=true;let hidden=true;Object.defineProperty(document,"hidden",{configurable:true,get:()=>hidden});document.dispatchEvent(new Event("visibilitychange"));hidden=false;document.dispatchEvent(new Event("visibilitychange"));delete document.hidden}""");p.wait_for_timeout(400)
 for w,h in [(568,320),(915,412),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(400)
  assert p.evaluate("""()=>{
    const r=q=>document.querySelector(q).getBoundingClientRect();
    const icon=r('.r16PauseArt'),title=r('#battleDialogTitle');
    return icon.top>=title.top && icon.bottom<=title.bottom && icon.right<title.left+title.width/2 &&
      [...document.querySelectorAll('.r16Pause .options button')].every(b=>{
       const rect=b.getBoundingClientRect(),range=document.createRange();
       range.selectNodeContents(b.lastChild);
       const label=range.getBoundingClientRect();
       return Math.abs(label.left+label.width/2-rect.left-rect.width/2)<1 && rect.bottom<=innerHeight;
      });
  }"""),w
  if len(sys.argv)>2:p.screenshot(path=f'{sys.argv[2]}-pause-{w}.png')
  print('PASS',w,h,'pause')
 p.click('.r16Pause button.primary')
 p.wait_for_function('!paused && !modal')
 b.close()
