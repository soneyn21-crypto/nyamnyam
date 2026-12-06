# 저사양/일반 첫 불일치 지점 추적: lowfx_same과 같은 조건, 프레임마다 상태 기록
from playwright.sync_api import sync_playwright
import json,sys
URL='http://localhost:8765/index.html';SEED=int(sys.argv[1]) if len(sys.argv)>1 else 33
JS=open('/home/claude/diag/lowfx_same.py').read().split('r=pg.evaluate("""')[1].split('""",[gfx,seed])')[0]
JS=JS.replace("let t=0;while(state==='play'&&t<900){update(1/30);t+=1/30;","const TR=[];let fr=0,mr=0;const oMR=Math.random;Math.random=()=>{mr++;return oMR()};let t=0;while(state==='play'&&t<900){update(1/30);t+=1/30;fr++;TR.push([fr,_gs,G.kills,Math.round(G.coins),G.mons.length,G.fruits.length,mr,G.st.merges,G.cells.map(c=>c?c.k:'-').join('')].join('|'));")
JS=JS.replace("return {r:G.r,","return {TR,r:G.r,")
def run(gfx):
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page();pg.goto(URL);pg.wait_for_timeout(2500)
        try:pg.get_by_text('주형').last.click(timeout=3000)
        except:pass
        pg.wait_for_timeout(800);r=pg.evaluate('([gfx,seed])=>{'+JS.split('=>{',1)[1] if False else JS,[gfx,SEED]);b.close();return r
a=run('hi');c=run('lo')
for i,(x,y) in enumerate(zip(a['TR'],c['TR'])):
    if x!=y:
        print('첫 불일치 프레임',i+1);print(' hi',x[:160]);print(' lo',y[:160]);print(' 직전',a['TR'][i-1][:160]);break
else:print('불일치 없음',len(a['TR']),len(c['TR']))
