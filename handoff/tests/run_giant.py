import json,subprocess,concurrent.futures as cf
T=[('중급',{'meta':15,'hero':15,'all':1}),('숙련',{'meta':25,'hero':25,'all':1})]
V=[({'giant':False},'5x4_기존'),({'giant':True},'6x4_거대')]
jobs=[dict(url='http://localhost:8765/index.html',tier=tc,seeds=[1,2,3,4],max=3600,ver=vn,name=tn,board=bd,out='/home/claude/diag/giant_sim.jsonl') for tn,tc in T for bd,vn in V]
def go(c):subprocess.run(['timeout','5400','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(3) as ex:list(ex.map(go,jobs))
