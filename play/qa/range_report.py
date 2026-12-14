"""Render per-unit metrics and paired campaign results from balance_range.py verify."""
from pathlib import Path
import sys,json,statistics
from balance_range import ROOT

folder=Path(sys.argv[1])
def load(label):
    rows=[json.loads(line) for line in (folder/label).read_text().splitlines()]
    assert len(rows)==10 and len(set(r[0] for r in rows))==10
    return {i:(wins,wave) for i,wins,wave in rows}

def change(x):
    return 100*(x['newA']/x['oldA']-1)

def line(x):
    return (f"|{x['name']} · {x['id']}|{x['rarity']}|★{x['grade']}|{x['n']} / {x['skill']}|"
            f"{100*x['c']:.2f} / {100*x['cs']:.2f}|{x['oldA']:.2f} → {x['newA']:.2f}|"
            f"{1/x['interval']:.3f} → {1/x['newT']:.3f}|{x['teamDps']:.2f}|"
            f"{x['oldV']:.2f} → {x['newV']:.2f}|{change(x):+.1f}%|")

def table(rows):
    return ['|요리몬 · ID|희귀도|별|칸 / 스킬|커버율 % 평타 / 스킬|공격력|초당 공격|팀 기여 후|유효 가치|공격력 보정|',
            '|---|---|---|---|---:|---:|---:|---:|---:|---:|',*map(line,rows),'']

pre,post=load('before'),load('final')
out=['## 동일 시드 진행 결과','',
     '|지역-판|이전 승률|이후 승률|이전 평균 웨이브|이후 평균 웨이브|','|---|---:|---:|---:|---:|']
for i,(w,v) in sorted(pre.items()):
    z,q=post[i]
    out.append(f'|{(i-1)//30+1}-{(i-1)%30+1}|{w}%|{z}%|{v:.2f}|{q:.2f}|')
avg=lambda rows,k:statistics.mean(x[k] for x in rows.values())
out+=['|전체|%.1f%%|%.1f%%|%.3f|%.3f|'%(avg(pre,0),avg(post,0),avg(pre,1),avg(post,1)),'']
for label,title in [('normal','기본 모드'),('lab','레시피 실험 모드'),('deck','재료 선택 모드')]:
    rows=json.loads((folder/(label+'.json')).read_text())
    out += ['## '+title,'',f"{len(rows)//9}종 × 9등급에서 그룹 평균 대비 최대 편차 {max(abs(x['deviation']) for x in rows)*100:.5f}%.",
            '', '|사거리|★6 표본 수|평균 공격력 변화|','|---|---:|---:|']
    for n in (1,2,3):
        ys=[x for x in rows if x['n']==n and x['grade']==6]
        out.append(f'|{n}칸|{len(ys)}|{statistics.mean(map(change,ys)):+.1f}%|')
    out+=['','### 극단값','', '공격력 보정률 양 끝 5종씩을 뽑았다. 같은 ID는 절댓값이 가장 큰 단계만 표시한다.','']
    byid={}
    for x in sorted(rows,key=lambda r:abs(change(r))):
        byid[x['id']]=x
    extremes=sorted(byid.values(),key=change)
    out+=table(extremes[:5]+extremes[-5:])
    for grade,end in [(1,2),(3,5),(6,9)]:
        out+=[f'### ★{grade}~{end} · ★{grade} 수치','']
        out+=table(sorted((x for x in rows if x['grade']==grade),key=lambda r:(r['rarity'],r['id'])))
dest=ROOT/'play/docs/balance_range_1214.md'
intro=dest.read_text().split('## 동일 시드 진행 결과')[0]
dest.write_text(intro.rstrip()+'\n\n'+'\n'.join(out))
