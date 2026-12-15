"""Static checks shared by base and event imports. Run live checks with qa/test_design.py."""
from collections import Counter,defaultdict
from itertools import combinations
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/design_1214'
# Every matching noun must have a source. Alternatives are separated by a slash.
RULES={'피자':'6 8','카레|커리':'13','라면|라멘':'18','김밥|김초밥':'10 0','초밥|덮밥|솥밥|콩밥|주먹밥|리소토|볶음밥|비빔밥':'0',
 '떡':'11','떡볶이':'12','생선':'9','스테이크':'2/15','연어':'15','캐비어':'16','트러플|송로':'17','토마토':'5','달걀|오믈렛|오므라이스':'1','치즈':'8',
 '우유|라테|셰이크':'7','크림':'7/68','버섯':'27','돼지고기':'20','랍스터':'54','새우':'24','파스타|케이크|머핀|빵|버거|만두|블리니':'6',
 '당근':'3','김치':'19','사과':'26','오렌지':'23','오이':'41','양파':'4','마늘':'29','버터':'31/8/7','(?<!회)오리':'47','참치':'49','전복':'25','램 크라운':'48',
 '감자':'22','딸기':'30','꿀':'63','바나나':'55','수박':'60','고추장':'12','닭':'21','파전|대파':'28','문어':'51','불고기|와규|소고기':'2','게찜':'52'}
def warning(u):
    if 'sources'in u:return []
    n=set(u['need'])
    issues=[k for k,v in RULES.items()if re.search(k,u['name']) and not all(n.intersection(map(int,x.split('/'))) for x in v.split())]
    if re.search('셰이크|화채|주스|빙수|아이스',u['name']) and any(f['element']=='fire' for f in u['casts']):issues.append('찬 음료와 불')
    return issues
def near(a,b):
    if len(a)>len(b):return near(b,a)
    if len(a)==len(b):return sum(x!=y for x,y in zip(a,b))<=1
    return len(a)+1==len(b) and any(a==b[:j]+b[j+1:]for j in range(len(b)))
def route(u):
    if u.get('sources'):return '★2 두 장 합성'
    if u['id']=='hiddenTteok':return '떡볶이★2~8 + 달걀★1'
    if u.get('pantry'):return '페어 이상'
    if u.get('hand'):return {'5':'파이브카드','4,1':'포카드','3,2':'풀하우스','straightFlush':'스트레이트 플러시'}[u['key']]
    return '로열' if u['id']in ('ex45','ex46','ex47','ex48') else '필수 재료 포함'
def audit(data,write=False):
    units=[u for u in data['units']if u['active']]
    by={u['id']:u for u in units}
    problems=defaultdict(list)
    seen={}
    def record(k,v,i):
        old=seen.setdefault((k,v),i)
        if old!=i:problems[k].append((old,i))
    lines=['# 조합 검토','', '기본 조미료와 물은 공통이다. 합성은 앞 요리 중 같은 종류 두 장을 사용한다. 속성은 조리 열원 또는 캐릭터의 무기 테마다. [그림 검수표](../dedup_1214/mapping.csv)와 같은 ID를 쓴다. 재료 규칙은 요리명의 핵심 식재료와 찬 음료의 불 속성을 검사한다. 원화의 미적 적합성은 자동 판정하지 않는다.','', '|재료 또는 합성 원본|결과|★|조건|최종형 · 무기 · 속성 · 범위|판정|수정|','|---|---|---:|---|---|---|---|']
    names=[]
    for u in units:
        i=u['id'];s=u['casts'][-1]
        issues=warning(u)
        if issues:problems['재료 경고'].append((i,issues))
        for n in [u['name'],*u['names']]:
            n=re.sub(r'\W','',n).lower()
            names.append((i,n))
        materials=u.get('hand',u['need']*(2 if u.get('pantry')else 1))
        if u.get('sources'):
            mat=' / '.join(by[x]['name']for x in u['sources'])
            for x in u['sources']:record('합성',x,i)
        else:
            mat=' + '.join(data['ingredients'][j]+('×'+str(c)if c>1 else '')for j,c in Counter(materials).items())
            record('레시피',tuple(sorted(materials)),i)
        for j,f in enumerate(u['casts']):
            weapon=u['motion'].split()[0].split('/')[0 if j==0 else -1]
            record('모션과 연출',(j,weapon,f['kind'],f['element'],f['effect']),i)
        if u['art']:record('원화 경로',str(u['art']),i)
        verdict='검토 필요' if issues else '규칙 통과'
        lines.append(f"|{mat}|{u['name']} ({i})|{u['grade']}|{route(u)}|{u['names'][-1]} · {u['motion']} · {s['element']} · {s['kind']}|{verdict}|{u.get('review','—')}|")
    lines+=['','## 원화 대기 레시피의 대체 결과','',
        '재료가 결정하는 메뉴 이름을 유지한다. 전투에서는 확정된 대체 캐릭터의 등급·무기·속성을 사용한다. 보류 ID로 새 카드를 지급하지 않는다.','',
        '|재료|완성 메뉴|대체 캐릭터|속성|판정|수정|','|---|---|---|---|---|---|']
    for u in data['units']:
        if u['active']:continue
        i=u['id']
        if u.get('result') not in by:raise ValueError('missing redirect '+i)
        target=by[u['result']]
        names.append((i,re.sub(r'\W','',u['name']).lower()))
        for need in [u['need']]+([u['labNeed']]if 'labNeed'in u else []):
            issues=warning(dict(u,need=need,casts=target['casts']))
            if issues:problems['대체 경고'].append((i,issues))
            record('레시피',tuple(sorted(need*(2 if u.get('pantry')else 1))),i)
        mat=' + '.join(data['ingredients'][j] for j in u['need'])+('×2'if u.get('pantry')else '')
        lines.append(f"|{mat}|{u['name']} ({i})|{target['names'][-1]} ({target['id']})|{target['casts'][-1]['element']}|재료 규칙 통과|{u.get('review','메뉴명 보존')}|")
    for (a,x),(b,y) in combinations(names,2):
        if a!=b and near(x,y):problems['이름'].append((a,b,x,y))
    for file in [*ROOT.glob('*.js'),ROOT/'index.html',ROOT/'kitchen.css',ROOT/'data/units.js']:
        # 12-15 시스템 기획(모험 수첩)은 기획안 용어('덱 추천'·'4총사')를 그대로 쓰기로 함 → sys-* 파일은 문구 검사에서 제외
        if file.exists() and not file.name.startswith('sys-'):
            for term in re.findall(r'신수|수호신|폭식\s*대작전|덱|4총사',file.read_text()):problems['문구'].append((file.name,term))
    if problems:raise ValueError(dict(problems))
    if write:
        OUT.mkdir(exist_ok=True,parents=True)
        (OUT/'recipe_logic.md').write_text('\n'.join(lines)+'\n')
