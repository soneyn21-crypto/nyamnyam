"""python play/qa/test_design.py http://127.0.0.1:3991/play/"""
import sys,json,shutil,hashlib,tempfile,collections,itertools
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'tools'),str(ROOT/'tests')]
from build_units import build,read,compile_units,DATA
from check_design import audit,OUT,warning
from dedup_1214 import PROBE,cell
URL=sys.argv[1]
fixture=Path(__file__).parent/'fixtures/2026-12-winter.json'
def load(browser,bundle=None):
    p=browser.new_page(viewport=dict(width=915,height=412))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    if bundle:
        p.route('**/data/units.js*',lambda r:r.fulfill(path=bundle,content_type='application/javascript'))
        p.add_init_script("window.now=Date.parse('2026-11-20T00:00:00Z'); Date.now=()=>window.now")
    # Read the actual shop inventory without adding a production debug API.
    p.route('**/shop.js*',lambda r:r.fulfill(body=(ROOT/'shop.js').read_text().replace('const known=new Set','globalThis.offers=[...items,...guideItems()];const known=new Set'),content_type='application/javascript'))
    p.goto(URL)
    p.wait_for_selector('#boot',state='detached')
    return p

def live(b):
    p=load(b)
    table=read(ROOT/'unit-names.json')
    frames=p.evaluate(PROBE,table)
    images={}
    for i,*art,weapon in frames['result']:
        for file in art:
            digest=hashlib.sha256(cell(file).tobytes()).digest()
            assert images.setdefault(digest,i)==i,(i,images[digest])
    d=p.evaluate("""()=>{
      const lab=collectionCore(collectionLab.list),data=nyamUnits.units.filter(u=>u.active);
      for(const u of data){
       const r=dish(u.id);
       if(r.id!==u.id||r.hand&&rankKey(r.hand)!==r.key||!r.sources&&r.id!=='hiddenTteok'&&!Number.isFinite(opensAt(r)))throw Error(u.id);
      }
      const pools=Object.keys(lab.slots).map(k=>lab.odds(k));
      lab.state.pity=9;
      for(const k of ['mom','dad','visit'])if(lab.odds(k).some(x=>x.ppm&&lab.cardProgress(x.id).tier!==2))throw Error(k);
      return {pools,ids:lab.list.map(r=>r.id),offers:offers.map(o=>[o.id,o.name,o.stack?[o.stack,o.qty||1]:o.grant?.toString()||o.name]),
       stats:data.map(u=>{const r=dish(u.id),a=r.profile;
        return [r.id,a.interval,a.power,a.hits,a.chain,a.radius,a.range,a.pierce,r.role,r.skill,u.casts.map(s=>s.kind)]})}
    }""")
    assert all(sum(r['ppm'] for r in pool)==1000000 for pool in d['pools'])
    flat=[r['id']for pool in d['pools']for r in pool]
    assert sorted(flat)==sorted(d['ids'])
    for col in zip(*d['offers']):assert len(col)==len(set(map(str,col)))
    for a,c in itertools.combinations(d['stats'],2):
        if a[3:]==c[3:]:
            assert max(abs(a[i]/c[i]-1) for i in (1,2))>.02,(a,c)
    p.close()
    print('PASS live',len(frames['result']),len(images),len(d['offers']),list(map(len,d['pools'])))
    return frames,d

def event(b,tmp,permanent):
    cfg=read(fixture)
    cfg['permanent']=permanent
    pack=tmp/'packs'/fixture.name
    pack.write_text(json.dumps(cfg))
    out=tmp/'bundle.js'
    build(tmp,out)
    p=load(b,out)
    p.evaluate("""()=>{
     const k='2026-12-winter',l=collectionLab;
     if(l.slots[k]||l.quote(k)||nyamUnits.available('snowRice'))throw Error('early');
     window.now=Date.parse(nyamUnits.packs[k].start);
     if(!nyamUnits.available('snowRice')||l.odds('me').some(r=>r.id==='snowRice'))throw Error('event leak');
     const pool=l.odds(k);
     if(pool.length!==2||pool.find(x=>x.id==='snowRice').ppm!==666667)throw Error(JSON.stringify(pool));
     if(!dish('snowRice').profile||!categoryMatches(dish('snowRice'),'눈꽃 밥상'))throw Error('missing recipe');
    }""")
    p.click('#guest');p.click('#shopOpen');p.click('.stdTabs [data-section=draw]')
    p.locator('.packSlot[data-key="2026-12-winter"] button.packDetails').click(timeout=6000)
    p.evaluate("""async permanent=>{
     const k='2026-12-winter',l=collectionLab;
     const got=l.draw(l.quote(k).id);if(!got)throw Error('no grant');
     await l.whenSaved();
     const stale=l.quote(k),n=l.state.tokens;
     window.now=Date.parse(nyamUnits.packs[k].end);
     if(l.draw(stale.id)||l.slots[k]||l.odds(k).length||l.state.tokens!==n)throw Error('expiry');
     const all=collectionCore(l.list);
     if(all.odds('me').some(x=>x.id==='snowRice')!==permanent||nyamUnits.available('snowRice')!==permanent)throw Error('transfer');
     if(!l.cardProgress(got.id).cards)throw Error('lost copy');
    }""",permanent)
    p.close()
    print('PASS event',permanent)
def test():
    audit(compile_units())
    assert warning(dict(name='카레',need=[9,7],casts=[]))
    with sync_playwright() as pw,tempfile.TemporaryDirectory() as folder:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        frames,d=live(b)
        tmp=Path(folder);(tmp/'packs').mkdir()
        base=read(DATA/'units.json')
        new=read(fixture)['units'][0]
        base['units'].append(dict(new,packId='base'))
        path=tmp/'units.json';path.write_text(json.dumps(base))
        build(tmp,tmp/'demo.js')
        p=load(b,tmp/'demo.js')
        assert p.evaluate("collectionLab.list.some(r=>r.id==='snowRice')&&dish('snowRice').profile.range===2")
        p.close();shutil.copy(DATA/'units.json',path)
        for flag in [True,False]:event(b,tmp,flag)
        b.close()
        return frames,d
if __name__=='__main__':test()
