"""All playable ingredients at five positions. Check actual text boxes, not ellipsis containers."""
from pathlib import Path
import shutil
import sys
from urllib.parse import urlsplit, parse_qsl, urlencode
from playwright.sync_api import sync_playwright

SIZES=((568,320),(640,360),(667,375),(740,360),(844,390),(915,412),(1024,768),(1280,720))
CHECK="""skin=>{
 document.body.dataset.cardsSkin=skin;
 const issues=[],s=player;
 const box=e=>e.getBoundingClientRect();
 const range=e=>{const r=document.createRange();r.selectNodeContents(e);return box(r)};
 const clips=(a,b)=>a.left<b.left-1||a.right>b.right+1||a.top<b.top-1||a.bottom>b.bottom+1;
 const overlaps=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
 for(let k=0;k<M.length;k++){
  s.hand=[k,k,(k+1)%M.length,(k+2)%M.length,(k+3)%M.length];s.hold=[0];render();
  slots.forEach((b,i)=>{
   const id=s.hand[i],name=M[id][0],label=b.querySelector('.ingredientName'),n=label.querySelector('span');
   const mark=b.querySelector('.slotMark'),badge=b.querySelector('.matchcount'),value=b.querySelector('.rarity');
   const cell=box(b),area=range(n);
   const bad=what=>issues.push([k,i,name,what]);
   if(n.textContent!==name||clips(area,box(label))||clips(area,cell)||area.height===0)bad('name');
   if(!mark||mark.textContent!==ingredientPattern(id).replace(' ','')||clips(range(mark),cell))bad('pattern');
   if(!b.getAttribute('aria-label').includes(ingredientPattern(id)))bad('accessibility');
   if(value.textContent!==TIER[VALUE[id]]+VALUE[id]||clips(range(value),cell))bad('value');
   if((i<2)!==!!badge||badge&&badge.textContent!=='×2')bad('pair');
   const parts=[area,range(mark),range(value),box(b.querySelector('.food .piece'))];
   if(badge)parts.push(range(badge));
   for(let j=0;j<parts.length;j++)for(let x=0;x<j;x++)if(overlaps(parts[j],parts[x]))bad('overlap '+x+' '+j);
   if(Math.abs(cell.width-box(slots[0]).width)>1||Math.abs(cell.height-box(slots[0]).height)>1||cell.height<44)bad('size');
  });
 }
 return [M.length*5,issues.length,issues.slice(0,5)];
}"""


def run(browser,url,lab):
    parts=urlsplit(url)
    query=dict(parse_qsl(parts.query),recipeLab=str(int(lab)))
    p=browser.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    p.goto(parts._replace(query=urlencode(query)).geturl())
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');if(modal)close();playing=false;player.coins=100;render()")
    p.evaluate("document.fonts.ready")
    total=0
    failed=[]
    for w,h in SIZES:
        p.set_viewport_size({'width':w,'height':h})
        for skin in ('default','honey'):
            count,n,sample=p.evaluate(CHECK,skin)
            total+=count
            if n:
                failed.append((w,h,skin,n,sample))
        if len(sys.argv)>2 and w in (568,667,844):
            p.evaluate("document.body.dataset.cardsSkin='default';player.hand=[14,14,13,16,17];render()")
            p.screenshot(path=Path(sys.argv[2])/f'slots-{w}-{lab}.png')
    print('lab',lab,'cases',total,'failures',failed,flush=True)
    assert not errors,errors
    p.close()
    return not failed


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        results=[run(b,sys.argv[1],lab) for lab in (False,True)]
        b.close()
        assert all(results)
