import json,subprocess,concurrent.futures as cf
jobs=[]
for t,tc in [('중급',{'meta':15,'hero':15,'all':1}),('숙련',{'meta':25,'hero':25,'all':1}),('최상위',{'meta':35,'hero':40,'all':1})]:
    for seed in [1,2,3]:
        c=dict(url='http://localhost:8765/index.html',ver='new2',name=t,seed=seed,drop=1.2,skill=0.3,max=5400,ac='auto');c.update(tc);jobs.append(c)
def go(c):
    out=subprocess.run(['timeout','420','python3','/home/claude/diag/sim2.py',json.dumps(c,ensure_ascii=False)],capture_output=True,text=True).stdout.strip().splitlines()
    l=out[-1] if out else json.dumps({'err':1,'name':c['name']},ensure_ascii=False)
    open('/home/claude/diag/tiers2.jsonl','a').write(l+'\n')
open('/home/claude/diag/tiers2.jsonl','w').close()
with cf.ThreadPoolExecutor(4) as ex:list(ex.map(go,jobs))
