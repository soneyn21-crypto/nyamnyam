# 거대 신수 2차 실험: 과일 통을 줄이지 않는 칸 나누기(20/24/30) · 등급별 점유 규칙 · 잠금/기존 거대 유닛이 섞인 자동 재배치 · 시각 크기 분리
import random,json,itertools
FIELDS={20:(5,4),24:(6,4),30:(6,5)}
BW,BH,PH=296,290,412/400
RULES={'A 신수1·천상2·개천2·태극4':{5:(1,1),6:(2,1),7:(2,1),8:(2,2)},
       'B 신수1·천상2·개천4·태극4':{5:(1,1),6:(2,1),7:(2,2),8:(2,2)},
       'C 신수2·천상2·개천4·태극4':{5:(2,1),6:(2,1),7:(2,2),8:(2,2)},
       'S 태극만 6칸(특수)':{5:(1,1),6:(2,1),7:(2,2),8:(3,2)}}
def place(cols,rows,occ,w,h):
    for pw,ph in {(w,h),(h,w)}:
        for y in range(rows-ph+1):
            for x in range(cols-pw+1):
                cells=[(x+dx,y+dy) for dy in range(ph) for dx in range(pw)]
                if all(c not in occ for c in cells):return cells
    return None
def arrange(cols,rows,giants,pins,smalls,rnd):
    """고정: 잠금 유닛(pins 칸)과 기존 거대 유닛 위치는 그대로. 나머지(1칸 유닛)는 빈 곳으로 자동 정리.
       giants: [(w,h,fixed_pos or None)] 새 거대 유닛은 pos None. 반환: 성공 여부, 놓인 1칸 유닛 수"""
    occ=set(pins)
    for w,h,pos in giants:
        if pos:occ|=set(pos)
    for w,h,pos in giants:
        if pos:continue
        c=place(cols,rows,occ,w,h)
        if not c:return False,0
        occ|=set(c)
    free=cols*rows-len(occ);return True,min(free,smalls)
def scenario(rule,N,mix,trials=400,rnd=random.Random(5)):
    cols,rows=FIELDS[N];sz=RULES[rule]
    need=sum(sz[g][0]*sz[g][1]*n for g,n in mix.items());units=sum(mix.values())
    ok=0;smalls=[];lost=[]
    for _ in range(trials):
        # 기존 거대 유닛: 무작위 위치에 하나 먼저 놓고(재배치 불가), 잠금 1칸 유닛 2~4개 무작위 고정, 나머지 거대 유닛은 새로 들어옴
        pins=set();occ=set();gl=[]
        items=[g for g,n in mix.items() for _ in range(n)];rnd.shuffle(items)
        first=True
        for g in items:
            w,h=sz[g]
            if first and w*h>1:
                for t in range(30):
                    pw,ph=(w,h) if rnd.random()<.5 else (h,w)
                    x=rnd.randrange(cols-pw+1) if cols>=pw else 0;y=rnd.randrange(rows-ph+1) if rows>=ph else 0
                    cells=[(x+dx,y+dy) for dy in range(ph) for dx in range(pw)]
                    if all(0<=a<cols and 0<=b<rows for a,b in cells):gl.append((w,h,cells));occ|=set(cells);first=False;break
            else:gl.append((w,h,None))
        npin=rnd.randint(2,4);free=[(x,y) for x in range(cols) for y in range(rows) if (x,y) not in occ];rnd.shuffle(free);pins=set(free[:npin])
        okk,s=arrange(cols,rows,gl,pins,99,rnd)
        if okk:ok+=1;smalls.append(s+npin)
    rest=N-need
    return {'규칙':rule,'칸수':N,'고급 구성':' '.join(f'{["","","","","","신수","천상","개천","태극"][g]}{n}' for g,n in mix.items() if n),'필요 칸':need,'남는 칸(다른 유닛)':rest,
            '잠금·기존 거대 섞인 자동 배치 성공률':round(ok/trials,2),'평균 1칸 유닛 수':round(sum(smalls)/len(smalls),1) if smalls else 0}
MIXES=[{5:2,6:1,7:1,8:0},{5:2,6:2,7:2,8:1},{5:1,6:1,7:3,8:1},{5:0,6:2,7:2,8:2},{5:1,6:2,7:2,8:0}]
out={'scen':[],'geo':[],'four':[],'visual':[]}
for rule in RULES:
    for N in FIELDS:
        for mix in MIXES:out['scen'].append(scenario(rule,N,mix))
for N,(c,r) in FIELDS.items():
    cw,ch=BW/c*PH,BH/r*PH;out['geo'].append({'칸수':N,'배치':f'{c}x{r}','칸(px)':f'{cw:.0f}x{ch:.0f}','1칸 그림':round(min(cw,ch)*.98),'2칸 그림':round(min(cw*2,ch)*.98),'4칸 그림':round(min(cw,ch)*2*.98),'과일 통 변화':'없음(전투판 넓이 그대로)','터치44':min(cw,ch)>=44})
# 사방신(주작 g5/7, 청룡 g7, 백호 g6, 현무 g6) 공명: 강제 크기 없이 규칙별로 가능한지
FOUR={5:1,6:2,7:1}  # 딸기 아기주작(5) 기준; 신수 주작(7)이면 7:2
for rule in RULES:
    for N,(c,r) in FIELDS.items():
        for mix,lab in [({5:1,6:2,7:1},'주작(신수)'),({6:2,7:2},'주작(개천)')]:
            sz=RULES[rule];pieces=[sz[g] for g,n in mix.items() for _ in range(n)]
            occ=set();ok=True
            for w,h in sorted(pieces,key=lambda p:-p[0]*p[1]):
                cc=place(c,r,occ,w,h)
                if not cc:ok=False;break
                occ|=set(cc)
            out['four'].append({'규칙':rule,'칸수':N,'사방신':lab,'동시 배치':ok,'남는 칸':N-len(occ) if ok else '-'})
# 시각 크기 분리: 점유 1칸, 그림만 크게 → 이웃 칸을 얼마나 가리나(그림 지름이 칸보다 큰 만큼)
for N,(c,r) in FIELDS.items():
    cw,ch=BW/c,BH/r;base=min(cw,ch)*.98
    for g,scale in [(5,1.15),(6,1.3),(7,1.45),(8,1.65)]:
        d=base*scale;over=max(0,(d-cw)/2)/cw*100
        out['visual'].append({'칸수':N,'등급':['','','','','','신수','천상','개천','태극'][g],'그림 배율':scale,'그림(px)':round(d*PH),'옆 칸 침범(칸 폭 대비 %)':round(over)})
json.dump(out,open('/home/claude/diag/giant/giant2_result.json','w'),ensure_ascii=False,indent=1)
import collections
for k in ['geo','four','visual']:
    print('==',k)
    for x in out[k]:print(' ',x)
print('== scen (요약)')
agg=collections.defaultdict(list)
for s in out['scen']:agg[(s['규칙'],s['칸수'])].append(s)
for (ru,N),L in agg.items():print(' ',ru,N,'성공률',[x['잠금·기존 거대 섞인 자동 배치 성공률'] for x in L],'남는칸',[x['남는 칸(다른 유닛)'] for x in L])
