"""Resolve IDs through the actual /play/ renderers. Output JSON on stdout.
Run python tools/asset_routes.py http://127.0.0.1:3000/play/ > routes.json
The page context is disposable. A decoded asset is not proof of artwork approval.
"""
import json
import shutil
import sys
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from playwright.sync_api import sync_playwright


ROUTES = r"""async ()=>{
 const routes=[],urls=new Set();
 const host=document.createElement('div');
 host.className='cell';host.style.cssText='position:absolute;visibility:hidden;pointer-events:none';
 $('field').append(host);
 function collect(kind,id,name,html,fields={}){
   host.innerHTML='<span class="food">'+html+'</span>';
   const frames=[];
   for(const el of host.querySelectorAll('*')){
     const style=getComputedStyle(el);
     const match=style.backgroundImage.match(/url\("([^"]+)"\)/);
     if(!match)continue;
     const url=new URL(match[1],location.href);
     urls.add(url.href);
     frames.push({file:url.pathname.split('/').pop(),position:style.backgroundPosition,size:style.backgroundSize});
   }
   const fallback=!!host.querySelector('.recipeIngredientPreview');
   routes.push({kind,id,name,...fields,frames,fallback});
 }
 for(const [i,[name]] of M.entries())collect('ingredient','raw'+i,name,ingredientArt(i));
 for(const r of [...RECIPE_POOL,...PANTRY,dish('hiddenTteok'),...guardians]){
   const kind=r.sources?'guardian':'food';
   for(const grade of (r.sources?[3]:[1,3,6])){
     const actor=actorFrames.get(r.id);
     const pose=foodEvolutionArt(r.id,grade)?null:r.sources?'guardian-actions.webp':
       actor?'strike-'+actor.sheet+(grade>=3?3:2)+'.webp':null;
     if(pose)urls.add(new URL(pose,location.href).href);
     collect(kind,r.id,r.name,summonedArt(r,grade),{grade,role:r.role,pose,skill:r.skill||null});
   }
 }
 for(const j of JOKERS)collect('joker',j.id,j.title,jokerChoiceArt(j.id),{tier:jokerTier(j)});
 host.remove();
 const images=[];
 for(const url of urls){
   const image=new Image();image.src=url;
   try{await image.decode();images.push({file:new URL(url).pathname.split('/').pop(),width:image.naturalWidth,height:image.naturalHeight})}
   catch{throw Error('Failed to decode '+url)}
 }
 return {routes,images,heroes:HERO_IDS.map(id=>({id,...CHEF_JOBS[id]})),enemyStages};
}"""


def inspect(browser,url,lab):
    parts=urlsplit(url)
    query=dict(parse_qsl(parts.query),recipeLab=str(int(lab)))
    page=browser.new_page(viewport={'width':915,'height':412})
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(urlunsplit(parts._replace(query=urlencode(query))))
    page.wait_for_selector('#boot',state='detached',timeout=10000)
    page.evaluate("beginGame('solo');if(modal)close();render()")
    result=page.evaluate(ROUTES)
    page.close()
    return result


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        result={mode:inspect(browser,sys.argv[1],mode=='lab') for mode in ('normal','lab')}
        browser.close()
        print(json.dumps(result,ensure_ascii=False,indent=2))
