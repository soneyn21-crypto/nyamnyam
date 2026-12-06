# 거대 신수 배치 실험 (게임 코드와 분리된 계산 실험) — 공개 버전 미적용
import itertools,random,json,math
BOARD_W,BOARD_H=296,290   # 지금 전투판 크기(논리 px, 화면 폭 400 기준) GX=52..348, GY=102..392
PHONE=412/400            # 412px 폰에서 1논리px = 1.03 CSS px
SHAPES={'1칸':[(1,1)],'2칸':[(2,1),(1,2)],'4칸':[(2,2)],'6칸':[(3,2),(2,3)]}
FIELDS={20:(5,4),24:(6,4),30:(6,5),35:(7,5),40:(8,5)}
def fits(cols,rows,pieces):
    """사각형 조각들을 cols×rows 칸에 겹치지 않게 놓을 수 있는지(회전 허용) — 백트래킹"""
    if sum(w*h for w,h in pieces)>cols*rows:return False
    if all(w*h==1 for w,h in pieces):return True
    grid=[[0]*cols for _ in range(rows)]
    pieces=sorted(pieces,key=lambda p:-(p[0]*p[1]))
    def place(i):
        if i==len(pieces):return True
        w,h=pieces[i]
        for (pw,ph) in {(w,h),(h,w)}:
            for y in range(rows-ph+1):
                for x in range(cols-pw+1):
                    if all(grid[y+dy][x+dx]==0 for dy in range(ph) for dx in range(pw)):
                        for dy in range(ph):
                            for dx in range(pw):grid[y+dy][x+dx]=1
                        if place(i+1):return True
                        for dy in range(ph):
                            for dx in range(pw):grid[y+dy][x+dx]=0
        return False
    return place(0)
from functools import lru_cache
def max_giants(cols,rows,w,h):
    """첫 빈칸 기준 탐색(메모): 그 칸을 조각의 왼쪽 위로 쓰거나, 비워 둠"""
    if w*h==1:return cols*rows
    N=cols*rows;full=(1<<N)-1;ors={(w,h),(h,w)}
    @lru_cache(None)
    def go(mask):
        if mask==full:return 0
        i=(~mask&full).bit_length()-1
        # 가장 낮은 빈 비트 찾기
        i=((~mask)&(mask+1)).bit_length()-1
        x,y=i%cols,i//cols;best=go(mask|1<<i)
        for pw,ph in ors:
            if x+pw>cols or y+ph>rows:continue
            m=0;okk=True
            for dy in range(ph):
                for dx in range(pw):
                    b=1<<((y+dy)*cols+x+dx)
                    if mask&b:okk=False;break
                    m|=b
                if not okk:break
            if okk:best=max(best,1+go(mask|m))
        return best
    return go(0)
def free_block_prob(cols,rows,w,h,fill,trials=1500,rnd=random.Random(7)):
    """정리(재배치) 없이 무작위로 fill 비율이 찬 판에서 w×h 빈 자리가 있을 확률"""
    N=cols*rows;ok=0
    for _ in range(trials):
        occ=set(rnd.sample(range(N),int(N*fill)))
        found=False
        for (pw,ph) in {(w,h),(h,w)}:
            for y in range(rows-ph+1):
                for x in range(cols-pw+1):
                    if all((y+dy)*cols+(x+dx) not in occ for dy in range(ph) for dx in range(pw)):found=True;break
                if found:break
            if found:break
        ok+=found
    return ok/trials
out={'geometry':[],'capacity':[],'random_fit':[],'four_symbols':[],'value':[],'bench':[]}
for N,(c,r) in FIELDS.items():
    cw,ch=BOARD_W/c,BOARD_H/r;s=min(cw,ch)
    out['geometry'].append({'칸수':N,'배치':f'{c}x{r}','칸 크기(폰 CSS px)':f'{cw*PHONE:.0f}x{ch*PHONE:.0f}','1칸 유닛 그림(px)':round(s*.98*PHONE),'2x2 신수 그림(px)':round(min(cw*2,ch*2)*.98*PHONE),'터치 44px 이상':cw*PHONE>=44 and ch*PHONE>=44})
for N,(c,r) in FIELDS.items():
    row={'칸수':N}
    for nm,sh in SHAPES.items():
        w,h=sh[0];row[nm]=max_giants(c,r,w,h)
    out['capacity'].append(row)
for N,(c,r) in [(20,(5,4)),(30,(6,5)),(40,(8,5))]:
    for nm in ['2칸','4칸','6칸']:
        w,h=SHAPES[nm][0]
        for fill in [.5,.7,.85]:
            need=w*h
            if N*(1-fill)<need:continue
            out['random_fit'].append({'칸수':N,'크기':nm,'찬 비율':fill,'정리 없이 빈 자리 있을 확률':round(free_block_prob(c,r,w,h,fill),2),'자동 정리 후':1.0 if (fits(c,r,[(w,h)]) and N-need>=int(N*fill)) else 0.0})
for N,(c,r) in FIELDS.items():
    for nm in ['2칸','4칸','6칸']:
        w,h=SHAPES[nm][0];can=fits(c,r,[(w,h)]*4);left=N-4*w*h
        out['four_symbols'].append({'칸수':N,'크기':nm,'사방신 4마리 동시 배치':can,'남는 칸':left if can else '-'})
# 공간 대비 기여도: 기본 초당 피해(공격력×공속, 스킬 제외) 등급 평균 — 게임 데이터에서 측정
DPS={'전설':241.6,'신수':752.8,'천상':1942.3,'개천':2751.8,'태극':3736.6}
for gname in ['천상','개천','태극']:
    for nm,k in [('2칸',2),('4칸',4),('6칸',6)]:
        for filler in ['전설','신수','천상']:
            need=DPS[filler]*k/DPS[gname]
            out['value'].append({'거대 신수':gname,'크기':nm,'대신 못 놓는 유닛':filler,'본전 배율(×)':round(need,2),'권장 배율(×, 칸당 +25%)':round(need*1.25,2)})
SCREEN_FREE=0  # 지금 화면은 빈 세로 공간이 없음: 전투판(290) + 범례·기술줄 + 간식 통 + 하단 버튼
for seats in [4,5,6,8]:
    w=BOARD_W/seats
    out['bench'].append({'대기석':seats,'한 칸 폭(폰 px)':round(w*PHONE),'필요 세로 공간(논리 px)':round(min(w,60)),'가져올 곳':'간식 통 높이(현재 약 206) 또는 전투판 높이에서'})
json.dump(out,open('/home/claude/diag/giant/giant_result.json','w'),ensure_ascii=False,indent=1)
for k,v in out.items():
    print('==',k)
    for x in v[:40]:print(' ',x)
