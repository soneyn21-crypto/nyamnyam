# v105e 시뮬: A 피날레 보스 피해·길이 → B 배속 4단계 → C 거대 상위 편성 2시간
import json,subprocess,concurrent.futures as cf,sys
U='http://localhost:8792/index.html'  # 작업 중 수정과 분리한 고정본
OUT='/home/claude/diag/'
MID={'meta':15,'hero':15,'all':1}
A=[];B=[];C=[]
S6=list(range(21,25))
for nm,fin in [('끔',{'on':False}),('8%',{'boss':.08}),('10%',{'boss':.10}),('14%',{'boss':.14}),('18%',{'boss':.18}),('14%짧게',{'boss':.14,'len':'short'}),('14%길게',{'boss':.14,'len':'long'})]:
    A.append(dict(url=U,tier=MID,seeds=S6,max=3600,ver=nm,name='중급',board={'giant':True},fin=fin,life=5,out=OUT+'v105e2_fin.jsonl'))
S5=list(range(31,34))
for tn,tc in [('초보',{'meta':5,'hero':5}),('중급',MID),('숙련',{'meta':25,'hero':25,'all':1}),('최상급',{'meta':40,'hero':40,'all':1})]:
    for vn,sp,fc in [('1x',1,None),('2x_1.75',2,{'1':1,'2':1.75,'3':2.8}),('2x_1.95',2,{'1':1,'2':1.95,'3':2.8}),('3x_2.8',3,{'1':1,'2':1.75,'3':2.8}),('3x_3.2',3,{'1':1,'2':1.75,'3':3.2})]:
        B.append(dict(url=U,tier=tc,seeds=S5,max=3600,ver=vn,name=tn,speed=sp,fc=fc,board={'giant':True},life=5,out=OUT+'v105e2_speed.jsonl'))
for bd,vn in [({'giant':False},'5x4'),({'giant':True},'6x4')]:
    C.append(dict(url=U,tier=MID,seeds=S6,max=7200,ver=vn,name='혼합',board=bd,life=5,out=OUT+'v105e2_giant.jsonl'))
def go(c):subprocess.run(['timeout','20000','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
for name,jobs in [('A',A),('B',B),('C',C)]:
    with cf.ThreadPoolExecutor(2) as ex:list(ex.map(go,jobs))
    open('/tmp/v105e_'+name,'w').write('ok')
