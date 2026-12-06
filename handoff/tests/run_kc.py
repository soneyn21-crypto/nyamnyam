import json,subprocess,concurrent.futures as cf
T=[('중급_신수까지',{'meta':15,'hero':15,'maxg':5}),('숙련_신수까지',{'meta':25,'hero':25,'maxg':5})]
jobs=[dict(url='http://localhost:8765/index.html',tier=tc,seeds=list(range(s,s+5)),max=3600,ver='v105b',name=tn,out='/home/claude/diag/kc.jsonl') for tn,tc in T for s in [1,6]]
def go(c):subprocess.run(['timeout','5400','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(2) as ex:list(ex.map(go,jobs))
