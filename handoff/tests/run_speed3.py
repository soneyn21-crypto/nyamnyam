import json,subprocess,concurrent.futures as cf
T=[('초보',{'meta':5,'hero':5}),('중급',{'meta':15,'hero':15,'all':1})]
V=[(1,None,'1x'),(2,{'1':1,'2':1.6,'3':2.8},'2x_1.6'),(2,{'1':1,'2':1.75,'3':2.8},'2x_1.75'),(3,{'1':1,'2':1.95,'3':2.8},'3x_2.8')]
jobs=[dict(url='http://localhost:8765/index.html',tier=tc,seeds=[1,2,3,4],max=3600,ver=vn,name=tn,speed=sp,fc=fc,out='/home/claude/diag/speed3.jsonl') for tn,tc in T for sp,fc,vn in V]
def go(c):subprocess.run(['timeout','5400','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(3) as ex:list(ex.map(go,jobs))
