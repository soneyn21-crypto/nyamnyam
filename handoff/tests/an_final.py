import json,statistics as st,collections,sys
def load(p):
    g=collections.defaultdict(list)
    for l in open(p):
        x=json.loads(l)
        if 'err' in x:continue
        g[x['name']].append(x)
    return g
def S(a):
    a=[v for v in a if v is not None]
    if not a:return '-'
    a=sorted(a);return dict(n=len(a),mean=round(st.mean(a),1),med=round(st.median(a),1),min=a[0],max=a[-1],p10=a[int(len(a)*.1)],p90=a[min(len(a)-1,int(len(a)*.9))])
def summ(p):
    g=load(p);out={}
    for t in ['신규','초보','중급','숙련','최상위']:
        xs=g.get(t,[])
        if not xs:continue
        src=collections.Counter();bg=collections.Counter()
        for x in xs:src.update(x['bySrc']);bg.update({str(k):v for k,v in x['byG'].items()})
        n=len(xs)
        out[t]=dict(n=n,end=S([x['end'] for x in xs]),min_t=S([round(x['t']/60,1) for x in xs]),myth=S([x['myth'] for x in xs]),distinct=S([x['distinct'] for x in xs]),dup=S([x['dup'] for x in xs]),consumed=S([x['consumed'] for x in xs]),
          first=S([x['firstMyth'] for x in xs]),firstG6=S([x['firstByG'].get('6') for x in xs]),firstG7=S([x['firstByG'].get('7') for x in xs]),avgOn=S([x['avgOn'] for x in xs]),maxOn=S([x['maxOn'] for x in xs]),life=S([x['avgLife'] for x in xs]),
          mythDmg=S([x['mythDmg'] for x in xs]),full=S([x['full'] for x in xs]),blocked=S([x['blocked'] for x in xs]),rich=S([x['rich'] for x in xs]),
          fruitShare=S([round(100*x['fruitCoin']/max(1,x['fruitCoin']+x['sumSpend']*0+0),1) for x in xs]) if False else None,
          fruitCoin=S([x['fruitCoin'] for x in xs]),spend=S([x['sumSpend'] for x in xs]),bosses=S([x['bosses'] for x in xs]),top1=S([x['top1'] for x in xs]),pearl=S([x['pearl'] for x in xs]),
          withMyth=sum(1 for x in xs if x['myth']>0),r100=sum(1 for x in xs if x['end']>=100),r150=sum(1 for x in xs if x['end']>=150),r200=sum(1 for x in xs if x['end']>=200),capped=sum(1 for x in xs if x['t']>=3590),
          src={k:round(v/n,1) for k,v in src.items()},byG={k:round(v/n,1) for k,v in sorted(bg.items())},errs=sum(len(x['errs']) for x in xs))
        hist=collections.Counter((x['end']//25)*25 for x in xs);out[t]['endHist']=dict(sorted(hist.items()))
        mh=collections.Counter(min(x['myth'],60)//5*5 for x in xs);out[t]['mythHist']=dict(sorted(mh.items()))
    return out
if __name__=='__main__':
    r=summ(sys.argv[1]);json.dump(r,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
    for t,v in r.items():
        print(t,v['n'],'end',v['end'],'\n  myth',v['myth'],'withMyth',v['withMyth'],'\n  first',v['first'],'g6',v['firstG6'],'g7',v['firstG7'],'\n  on',v['avgOn']['mean'] if v['avgOn']!='-' else '-','dmg',v['mythDmg'],'\n  blk',v['blocked']['mean'],'rich',v['rich']['mean'],'full',v['full']['mean'],'capped',v['capped'],'r100/150/200',v['r100'],v['r150'],v['r200'],'\n  src',v['src'],'byG',v['byG'],'hist',v['endHist'],'mh',v['mythHist'],'errs',v['errs'])
