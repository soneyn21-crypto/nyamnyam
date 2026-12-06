import json,subprocess,sys,concurrent.futures as cf
T=[('신규',{'fresh':1}),('초보',{'meta':5,'hero':5}),('중급',{'meta':15,'hero':15,'all':1}),('숙련',{'meta':25,'hero':25,'all':1}),('최상위',{'meta':35,'hero':40,'all':1})]
seeds=list(range(int(sys.argv[1]),int(sys.argv[2])+1));out=sys.argv[3];mx=int(sys.argv[4]) if len(sys.argv)>4 else 3600
jobs=[]
for tn,tc in T:
    for i in range(0,len(seeds),5):jobs.append(dict(url='http://localhost:8765/index.html',tier=tc,seeds=seeds[i:i+5],max=mx,ver='v104b값',name=tn,out=out,fg={'coin':120,'boss1':50,'boss':20}))
def go(c):subprocess.run(['timeout','5400','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(2) as ex:list(ex.map(go,jobs))
