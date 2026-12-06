# v105d 결정 2·4: 시드 확대 검증 (거대 판 편성 비교 + 배속 보정)
import json,subprocess,concurrent.futures as cf,sys
S=list(range(11,19))  # 8시드(기존 1~6과 겹치지 않게)
U='http://localhost:8791/index.html'  # 고정본(작업 중 수정과 분리)
jobs=[]
for cn,tc in [('일반',{'meta':15,'hero':15,'maxg':4}),('신수중심',{'meta':15,'hero':15,'maxg':5}),('혼합',{'meta':15,'hero':15,'all':1})]:
    for bd,vn in [({'giant':False},'5x4'),({'giant':True},'6x4')]:
        jobs.append(dict(url=U,tier=tc,seeds=S,max=3600,ver=vn,name=cn,board=bd,out='/home/claude/diag/v105d_giant.jsonl'))
for tn,tc in [('초보',{'meta':5,'hero':5}),('중급',{'meta':15,'hero':15,'all':1})]:
    for sp,fc,vn in [(1,None,'1x'),(2,{'1':1,'2':1.75,'3':2.8},'2x_1.75'),(3,{'1':1,'2':1.75,'3':2.8},'3x_2.8')]:
        jobs.append(dict(url=U,tier=tc,seeds=S,max=3600,ver=vn,name=tn,speed=sp,fc=fc,out='/home/claude/diag/v105d_speed.jsonl'))
def go(c):subprocess.run(['timeout','9000','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(int(sys.argv[1]) if len(sys.argv)>1 else 3) as ex:list(ex.map(go,jobs))
open('/tmp/v105d_done','w').write('ok')
