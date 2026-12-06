import json,subprocess,itertools,concurrent.futures as cf
tiers=[('신규',{'fresh':1}),('초보',{'meta':5,'hero':5}),('중급',{'meta':15,'hero':15,'all':1}),('숙련',{'meta':25,'hero':25,'all':1}),('최상위',{'meta':35,'hero':40,'all':1})]
vers=[('old','http://localhost:8768/index.html',{}),('new','http://localhost:8765/index.html',{'ac':'auto'})]
jobs=[]
for (tn,tc),(vn,url,vc),seed in itertools.product(tiers,vers,[1,2,3]):
    c=dict(url=url,ver=vn,name=tn,seed=seed,drop=1.2,skill=0.3,max=5400);c.update(tc);c.update(vc);jobs.append(c)
def go(c):
    try:out=subprocess.run(['timeout','420','python3','/home/claude/diag/sim2.py',json.dumps(c,ensure_ascii=False)],capture_output=True,text=True).stdout.strip().splitlines()
    except Exception as e:out=[]
    line=out[-1] if out else json.dumps({'name':c['name'],'ver':c['ver'],'seed':c['seed'],'err':'timeout'},ensure_ascii=False)
    with open('/home/claude/diag/tiers.jsonl','a') as f:f.write(line+'\n')
    return line
open('/home/claude/diag/tiers.jsonl','w').close()
with cf.ThreadPoolExecutor(4) as ex:list(ex.map(go,jobs))
print('done')
