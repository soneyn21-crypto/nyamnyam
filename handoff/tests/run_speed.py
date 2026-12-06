import json,subprocess,concurrent.futures as cf
T=[('초보',{'meta':5,'hero':5}),('중급',{'meta':15,'hero':15,'all':1})]
jobs=[dict(url='http://localhost:8765/index.html',tier=tc,seeds=[1,2,3,4,5,6],max=3600,ver='v105',name=tn,speed=sp,out='/home/claude/diag/speed.jsonl') for tn,tc in T for sp in [1,2,3]]
def go(c):subprocess.run(['timeout','5400','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(2) as ex:list(ex.map(go,jobs))
