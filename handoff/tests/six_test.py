# 궁극기 전용 장식 6종 검사(v105e)
from playwright.sync_api import sync_playwright
import json,sys
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8768/beta/index.html'
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
SET="""(o)=>{M.tut=1;M.lowfx=false;hide();seedGR(o.seed);__D.newRun(1);__D.play();const G=__G();G.r=40;G.cells.fill(null);G.cells[0]={k:o.k,st:1,mana:0,lv:1};G.cells[5]={k:'u12',st:1,lv:1,mana:0};
 for(let j=0;j<10;j++)spawnOne();G.mons.forEach((m,j)=>{m.p=40+j*30;m.hp=m.mh=1e7});ULT_CFG.deco=o.deco;const L=ultLayer();if(L&&L.clear)L.clear();
 let sum=0;const oh=window.hurt;window.hurt=function(m,d){sum+=Math.min(d,m.hp);return oh.apply(this,arguments)};let payload=null;const os=window.ultSix;window.ultSix=function(k,s,p){payload=p;return os.apply(this,arguments)};
 const s=U[o.k].sks.find(s=>s.k==='ult'&&s.e===o.e);castGen(0,s);const st=L&&L.six?JSON.parse(JSON.stringify(L.six.stats?L.six.stats():{})):null;
 for(let f=0;f<60;f++)update(1/30);window.hurt=oh;window.ultSix=os;ULT_CFG.deco=true;
 return {e:s.e,dmg:Math.round(sum),gs:_gs,six:!!(L&&L.six),route:!!(L&&L.lookup(o.k,s)&&L.lookup(o.k,s).motif),st,pn:payload?(payload.targets?payload.targets.length:(payload.allies||[]).length):0,center:payload&&payload.center?1:0}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None);pg.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(500);E=pg.evaluate
    rows=[]
    EV={'u41':'judg','u43':'bless','u45':'bless','u53':'judg','u57':'bless','u58':'judg'}
    for k in ['u41','u43','u45','u53','u57','u58']:
        a=E(SET,{'k':k,'seed':4,'deco':True,'e':EV[k]});c=E(SET,{'k':k,'seed':4,'deco':False,'e':EV[k]})
        rows.append({'k':k,'e':a['e'],'route':a['route'],'same':(a['dmg'],a['gs'])==(c['dmg'],c['gs']),'payload':a['pn'],'center':a['center'],'st':a['st']})
    ok('6종 전용 경로 연결(이름·이벤트 일치)',all(r['route'] for r in rows),rows)
    ok('장식 켜고 꺼도 피해·난수 동일',all(r['same'] for r in rows),[(r['k'],r['same']) for r in rows])
    ok('심판은 실제 판정 대상(1~3), 축복은 아군·폭발 중심 전달',all((r['payload']>=1 and r['payload']<=3) if r['e']=='judg' else (r['payload']>=1 and r['center']==1) for r in rows),[(r['k'],r['e'],r['payload'],r['center']) for r in rows])
    E("()=>{const G=__G();G.cells.fill(null);['u41','u43','u45','u53','u57','u58'].forEach((k,i)=>G.cells[i]={k,st:1,lv:1,mana:0});G.cells.forEach((c,i)=>{if(c){const s=U[c.k].sks.find(s=>s.k==='ult'&&s.e===({u41:'judg',u43:'bless',u45:'bless',u53:'judg',u57:'bless',u58:'judg'})[c.k]);castGen(i,s)}})}")
    pg.wait_for_timeout(250);pg.screenshot(path='/home/claude/diag/shots/six_cast.png')
    ok('그림 파일 로드(404 없음)·오류 없음',not errs and not [u for u in bad if 'vfx_v105d' in u],(errs[:2],bad[:2]))
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/six_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
