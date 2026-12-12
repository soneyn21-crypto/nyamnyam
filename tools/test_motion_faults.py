"""Only intercept disposable test pages. No altered files reach the deployment."""
import json,sys
from shutil import which
from playwright.sync_api import sync_playwright


def check(browser,url):
    page=browser.new_page(service_workers='block')
    warnings=[]
    errors=[]
    page.on('console',lambda msg:warnings.append(msg.text) if 'Motion fallback' in msg.text else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    # Read the unmodified deployment via Chromium's normal network stack before
    # intercepting requests. Route.fetch uses a separate Node/IPv6 connection.
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(url,timeout=45000)
    page.wait_for_selector('#boot',state='detached')
    assert page.evaluate('motionBank.ready')==8
    manifest=page.evaluate('''async()=>{
        const res=await fetch(new URL('motions/ASSET_MANIFEST.json',document.baseURI),{cache:'no-cache'});
        if(!res.ok)throw Error('manifest '+res.status);
        return res.json();
    }''')
    calls={}
    def serve(route):
        name=route.request.url.split('?')[0].split('/')[-1]
        calls[name]=calls.get(name,0)+1
        if name=='ASSET_MANIFEST.json':
            if calls[name]==1:return route.fulfill(status=503)
            data=manifest
            clips=data['clips']
            raw=next(c for c in clips if c['characterId']=='raw1')
            clips.extend([dict(raw),None])
            next(c for c in clips if c['characterId']=='gCloud')['required']=['body','impact']
            next(c for c in clips if c['characterId']=='raw3')['fps']='10'
            return route.fulfill(body=json.dumps(data),content_type='application/json')
        if name=='gJelly-basic-body.webp' and calls[name]==1:return route.abort('connectionreset')
        if name=='gTiger-basic-body.webp':return route.fulfill(body=b'corrupt')
        if name=='gDragon-basic-body.webp':return route.fulfill(status=404)
        return route.continue_()
    page.route('**/motions/**',serve)
    page.reload(timeout=45000)
    page.wait_for_selector('#boot',state='detached')
    assert page.evaluate('motionBank.ready')==5
    page.evaluate("""()=>{
        beginGame('solo');if(modal)close();playing=false;
        for(const id of ['gCloud','raw1','raw3','gJelly','gTiger','gDragon'])motionBank.get(id);
    }""")
    page.wait_for_function("!!motionBank.get('gJelly')",timeout=12000)
    page.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('gDragon-basic'))")
    assert page.evaluate("""()=>{
        const s=player;
        for(let i=0;i<30;i++)for(const id of ['gCloud','raw1','raw3','gTiger','gDragon'])
          if(motionBank.get(id))return false;
        const u=s.board[0]=makeUnit(dish('gJelly'),3,0);
        render();playing=true;
        spawn(s,'normal');const e=s.enemies[0];e.d=.001;e.hp=e.max=10000;
        u.cd=.05;step(s,.1,false);syncHits(s);
        const hp=e.hp;syncHits(s);
        const tile=document.querySelector('[data-motion="body"][data-character="gJelly"]');
        playing=false;
        return tile?.dataset.frame==='1'&&hp<10000&&hp===e.hp
    }"""),warnings
    for name,n in [('ASSET_MANIFEST.json',2),('gJelly-basic-body.webp',2),
                   ('gTiger-basic-body.webp',1),('gDragon-basic-body.webp',1)]:
        assert calls[name]==n,calls
    assert not any(x.startswith(('raw1-','raw3-','gCloud-')) for x in calls)
    assert not errors,errors
    print('PASS motion fault isolation',calls,warnings)
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        check(b,sys.argv[1])
        b.close()
