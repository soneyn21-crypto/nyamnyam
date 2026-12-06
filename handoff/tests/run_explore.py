import json,subprocess,concurrent.futures as cf
V={'V0현재':{},'V1소환가중25':{'pick':.25},'V2바치기절반':{'unit':{'3':8,'4':20,'5':35,'6':50,'7':70}},'V3코인2배보스↓':{'coin':240,'boss1':30,'boss':10},'V4물들이기2배':{'dye':[0,0,120,320,900,3000,8000,18000],'dyeUp':1.0},
   'V5종합':{'pick':.3,'unit':{'3':10,'4':25,'5':45,'6':60,'7':80},'coin':200,'boss1':40,'boss':15,'dye':[0,0,90,240,680,2250,6000,13500]}}
tier={'meta':25,'hero':25,'all':1}
jobs=[dict(url='http://localhost:8765/index.html',tier=tier,seeds=[s],max=3600,fg=v,ver='v105x',name=k,out='/home/claude/diag/explore.jsonl') for k,v in V.items() for s in [1,2,3,4]]
def go(c):subprocess.run(['timeout','600','python3','/home/claude/diag/sim3.py',json.dumps(c,ensure_ascii=False)])
with cf.ThreadPoolExecutor(2) as ex:list(ex.map(go,jobs))
