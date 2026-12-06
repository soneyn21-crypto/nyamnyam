# 개천 카드 얻는 길 후보 비교: 고급 뽑기 몇 번이면 개천 카드를 얻을 수 있게 되나 (몬테카를로 20,000회)
import random,json,statistics as st
D=json.load(open('/tmp/kdata.json'));G={5:D['G5'],6:D['G6']};R7=D['R7'];R6=D['R6']  # g4 재료는 보통 이미 보유로 봄
P=[0,14,28,32,20,5,1];PITY=20
def pull(own,state,p7=0):
    r=random.random()*100;acc=0;g=0
    probs=P[:] if not p7 else [0,14,28,32,20-p7,5,1,p7]
    for i,v in enumerate(probs):
        acc+=v
        if r<acc:g=i;break
    state['pity']+=1
    if g<5 and state['pity']>=PITY:g=5
    if g>=5:state['pity']=0
    if g==7:own.add('k7');return
    if g in (5,6):own.add(random.choice(G[g]))
def ok(own,mode):
    if mode=='A':return 'k7' in own
    can6=lambda k:k in own or (mode=='B2' and all(m in own for m in R6[k]))
    return any(all((can6(m) if m in R6 else m in own) for m in need) for need in R7.values())
def run(mode,p7=0,cap=5000):
    own=set();s={'pity':0}
    for n in range(1,cap+1):
        pull(own,s,p7)
        if ok(own,mode):return n
    return cap
out={}
for name,mode,p7 in [('A 고급 뽑기에 개천 0.2%','A',.2),('A 고급 뽑기에 개천 0.5%','A',.5),('B 재료 카드 다 있으면 첫 조합으로 획득(개천만)','B',0),('B2 천상·개천 모두 첫 조합 획득','B2',0)]:
    xs=[run(mode,p7) for _ in range(20000)];xs.sort()
    out[name]={'평균':round(st.mean(xs)),'중앙':xs[len(xs)//2],'10%':xs[len(xs)//10],'90%':xs[len(xs)*9//10]}
    print(name,out[name])
json.dump(out,open('/home/claude/diag/kaecheon_mc.json','w'),ensure_ascii=False,indent=1)
