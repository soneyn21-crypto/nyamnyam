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
      tutorialActive=false;
      const s=state(1214);Object.assign(s,{stageNo:10,levelNo:30,wave:5,recipeCombo:true});
      const lab=collectionCore(collectionLab.list),data=nyamUnits.units.filter(u=>u.active);
      for(const u of data){
       const r=dish(u.id);
       if(!r.sources&&r.id!=='hiddenTteok'&&nyamUnits.available(r.id)){
         s.hand=[...(r.hand||r.need)];
         while(s.hand.length<5)s.hand.push(s.hand[0]);
         if(!options(s).some(v=>v.id===r.id))throw Error('unreachable '+r.id);
       }
       if(r.id!==u.id||r.hand&&rankKey(r.hand)!==r.key||!r.sources&&r.id!=='hiddenTteok'&&!Number.isFinite(opensAt(r)))throw Error(u.id);
      }
      const pools=Object.keys(lab.slots).map(k=>lab.odds(k));
      lab.state.pity=9;
      for(const k of ['mom','dad','visit'])if(lab.odds(k).some(x=>x.ppm&&lab.cardProgress(x.id).tier!==2))throw Error(k);
      return {pools,ids:lab.list.filter(r=>nyamUnits.available(r.id)).map(r=>r.id),offers:offers.map(o=>[o.id,o.name,o.stack?[o.stack,o.qty||1]:o.grant?.toString()||o.name]),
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
    d['imageCount']=len(images)
    return frames,d

def report(frames,d,images):
    n=len(frames['result']);held=len(frames['held'])
    rows=[
      ('그림',f'{n}종 × 3단계, 고유 픽셀 {images}개','렌더된 CSS의 원본 시트와 셀을 읽어 RGBA SHA-256 비교'),
      ('이름',f'{n}종 × 세 형태 + 메뉴 {n+held}개','공백·기호 제거 후 다른 ID 간 삽입·삭제·치환 1자 이내'),
      ('재료와 족보',f'{n}종, 대체 {held}개','재료 순서를 제거하고 개수를 유지한다. 합성 부모와 실제 족보, 마지막 지역 후보도 대조'),
      ('수치와 스킬',f'{n}종','역할·효과·범위·히트·연쇄·반경·사거리·관통이 같고 공격력과 간격 모두 2% 이내'),
      ('모션과 연출',f'{n}종 × 중간·최종','무기 동작, 범위, 시전 속성, 타격 이펙트의 조합'),
      ('상시 팩',str(list(map(len,d['pools'])))+' 종','전체 지역 개방 시 각 후보 ID는 정확히 한 번. 팩마다 1,000,000 ppm'),
      ('상점',str(len(d['offers']))+'개','실제 목록의 ID, 상품명, 지급 함수 또는 품목과 수량 비교'),
      ('폐기 문구','게임 JS, HTML, 주 스타일, 정적 묶음','지정된 한국어 명칭과 공백 변형 검색')]
    lines=['# 중복 검사','', '재현 명령은 `python play/qa/test_design.py "$PLAY_URL"`이다. 정적 데이터 검사와 Chromium 실측이 모두 성공해야 표를 생성한다.','',
           '|대상|범위|검사 조건|충돌|','|---|---|---|---:|']
    lines.extend(f'|{label}|{sample}|{method}|0|' for label,sample,method in rows)
    lines+=['','대기 ID의 과거 캐릭터 이름은 저장 복구용이다. 같은 요리몬의 진화 단계와 원화 대기 메뉴가 의도적으로 공유하는 대체 결과는 별도 캐릭터로 세지 않는다. 상점에서 같은 통화를 다른 수량으로 주는 상품과 묶음에 포함된 개별 소모품은 구분한다.']
    (OUT/'dup_check.md').write_text('\n'.join(lines)+'\n')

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
        report(frames,d,d['imageCount'])
        return frames,d
if __name__=='__main__':test()
