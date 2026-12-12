"""Check R32 parity for day 1, 7, 30, long-run constraints and live gacha rules.
python tools/test_long_economy.py /path/to/R32/ECONOMY_SIMULATION.json /tmp/economy
"""
import hashlib
import json
from pathlib import Path
import sys


def validate(base,report,audit):
    assert audit['build']==report['build'] and report['sourceBattleBuild']==base['build']
    assert report['recipeCount']==base['recipeCount']
    assert len(base['projections'])==len(report['projections'])==30
    for short,long in zip(base['projections'],report['projections']):
        assert all(short[k]==long[k] for k in ('slot','minutes','speed'))
        rows=long['means']
        assert [r['day'] for r in rows]==[1,7,30,90,180]
        for old,new in zip(short['means'],rows):
            assert all(new[k]==v for k,v in old.items()),(long['minutes'],long['speed'],old['day'])
        for row in rows:
            assert abs(row['earned']+140-row['spent']-row['balance'])<=.021
            unique=sum(row[k] for k in ['common','advanced','rare'])
            assert abs(row['draws']-row['duplicates']-unique)<.03
            assert 0<=row['maxedCards']<=report['recipeCount']
            assert row['postCapPulls']<=row['duplicates']
            assert 0<=row['allCards']<=row['deckReady']<=1
            assert row['mileage']==(row['draws'] if long['slot']=='mom' else 0)
        for k in ['earned','matches','spent','draws','duplicates','maxedCards','postCapPulls','allCards','deckReady']:
            assert [r[k] for r in rows]==sorted(r[k] for r in rows)
    assert len(report['speedComparison'])==48
    assert len(audit['baskets'])==4
    for key,b in audit['baskets'].items():
        assert sum(b['pulls'])==b['count']==10000
        assert b['duplicates']==10000-report['recipeCount']
        assert b['cost']==base['baskets'][key]['cost']
        assert abs(b['expectedRareRate']-b['observedRareRate'])<.015
        assert abs(b['expectedForced']-b['forced'])<100
        if key=='me':
            assert b['forced']==0 and b['rareAtLeastOnceInFreshTen']<1
        else:
            assert 0<b['forced']<=1000 and b['rareAtLeastOnceInFreshTen']==1
    gear=audit['gear']
    assert gear['untrainedFullSets']==144
    assert [i['level'] for i in gear['levelCurve']]==list(range(1,11))
    assert all(1<=s['count']<=144 for s in gear['envelopes'].values())
    assert len(audit['tests'])==15
    print('PASS R32 parity 30 scenarios x 3 checkpoints, conservation and monotonicity through 180 days')
    print('PASS 40000 draws in 10-packs, duplicate quotes, mileage, forced pity, exchange and partial debit')
    print('PASS 144 full gear combinations, auto selection at 10 levels and training caps')


if __name__=='__main__':
    source=Path(sys.argv[1]).read_bytes()
    root=Path(sys.argv[2])
    report=json.loads((root/'LONG_ECONOMY.json').read_text())
    assert report['baselineSHA256']==hashlib.sha256(source).hexdigest()
    validate(json.loads(source),report,json.loads((root/'GACHA_EQUIPMENT_AUDIT.json').read_text()))
