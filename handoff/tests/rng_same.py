# 같은 씨앗(seedGR)으로 그래픽 설정만 바꿔 전투·경제 결과가 완전히 같은지 (연출 함수는 그대로 실행)
from playwright.sync_api import sync_playwright
import json,sys
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html'
def run(pg,gfx,seed,start=1,units=None):
    return pg.evaluate("""([gfx,seed,start,units])=>{const M=__D.M();M.tut=1;M.autoPS=true;M.autoCraft='auto';M.dmgNum='all';
      if(gfx==='lowonly'){applyGfx('hi');M.lowfx=true}else applyGfx(gfx);
      window.saveMeta=()=>0;window.saveRun=()=>0;hide();seedGR(seed);__D.newRun(start);__D.play();const G=__G();G.cnt=0;G.auto=true;
      if(units)units.forEach((k,i)=>putUnit(i,k,1));
      let t=0,n=0;while(state==='play'&&t<600){update(1/30);t+=1/30;n++;if(n%36===0&&G.dropCd<=0){G.aimX=60+(n*37)%280;dropFruit()}}
      const hp=G.mons.reduce((a,m)=>a+m.hp,0);return {r:G.r,kills:G.kills,coins:Math.round(G.coins),hp:Math.round(hp),cells:G.cells.map(c=>c?c.k+(c.st||1):'-').join(','),merges:G.st.merges,fruits:G.fruits.map(f=>f.t+':'+Math.round(f.x)).join(','),eq:G.st.eq||0,fg:G.fg||0}}""",[gfx,seed,start,units])
with sync_playwright() as p:
    b=p.chromium.launch();res=[];allsame=True
    for seed,start,units in [(11,1,None),(22,1,None),(33,30,['u63','u64','u65','u59','u23','u41']),(44,60,['u62','u61','u60','u56','u55','u45','u42','u43'])]:
        outs={}
        for g in ['hi','mid','lo','lowonly']:
            pg=b.new_page();pg.goto(URL);pg.wait_for_timeout(2200)
            try:pg.get_by_text('주형').last.click(timeout=2500)
            except:pass
            pg.wait_for_timeout(600);outs[g]=run(pg,g,seed,start,units);pg.close()
        same=all(outs[g]==outs['hi'] for g in outs);allsame&=same
        print('씨앗',seed,'시작',start,'같음' if same else '다름',{k:[outs[g][k] for g in outs] for k in ['r','kills','coins','merges','eq']} if not same else {k:outs['hi'][k] for k in ['r','kills','coins','merges']})
        res.append({'seed':seed,'start':start,'same':same,'out':outs})
    json.dump(res,open('/home/claude/diag/rng_same.json','w'),ensure_ascii=False);print('전체 동일' if allsame else '불일치 있음');b.close()
