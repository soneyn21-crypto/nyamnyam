"""Validate a saved commerce export or run a small disposable local simulation."""
import json
from math import sqrt
from pathlib import Path
import sys
import unittest

if __package__:
    from .commerce_catalog import generate
else:
    from commerce_catalog import generate


def validate(data):
    shop=data['SHOP_CATALOG']
    report=data['ECONOMY_SIMULATION']
    pvp=data['PVP_RULES']
    assert shop['build']==report['build']==pvp['build']
    assert not shop['priceApproval'] and not shop['paidEntitlementRestore']
    assert not pvp['realPlayerServer'] and not pvp['ratingExperiment']['live']
    assert pvp['outcomes']['won-won']==pvp['outcomes']['lost-lost']=='draw'
    assert pvp['outcomes']['won-live']=='win' and pvp['outcomes']['live-won']=='loss'
    assert [x['count'] for x in pvp['firstLosingEnemyCount']]==[100,51]
    p=shop['products']
    assert len({i['id'] for i in p})==len(p)==72
    placement=next(i for i in p if i['id']=='i-formation')
    assert placement['duration']=='permanent' and placement['restore']=='playWallet'
    assert placement['currency']=='gold' and placement['price']==1500 and placement['once']
    assert all(not i['gift'] and not i['realPayment'] for i in p)
    assert sum(i['status']=='trialShop' and i['restore']=='none' for i in p)==55
    assert len(shop['freePaletteStudies'])==11  # themes.js manifest 11종
    assert report['cardUpgradeCosts']==[3,5,7,9,11]
    assert all(i['lockedBelowLevel'] is True or i['level']==1 for i in report['gear']['items'])
    assert len(report['gear']['items'])==14 and len(report['gear']['slots'])==6
    assert all(not x['repeat'] and x['repeatXP']==0 for x in report['rewards'].values())
    assert [(v['tokens'],v['xp']) for v in report['rewards'].values()]==[(12,30),(5,10),(12,0),(5,0)]
    for key,item in report['baskets'].items():
        assert sum(item['observed'])==item['count'] and sum(item['tiers'])==1000000
        assert sum(x['ppm'] for x in item['pityAtNine'])==sum(x['ppm'] for x in item['base'])==1000000
        assert key=='me' or item['forcedBatchFirst']==2
        assert item['batch']==10
        for tier,n in zip(item['tiers'],item['observed']):
            prob=tier/1000000
            assert abs(n-item['count']*prob)<=6*sqrt(item['count']*prob*(1-prob))+1
    scenarios={(s['minutes'],s['speed'],s['slot']):s['means'] for s in report['projections']}
    assert len(scenarios)==30
    for minutes in (15,30,60):
        for slot in ('me','mom'):
            def rows(speed):
                return scenarios[minutes,speed,slot]
            assert rows('trial')[0]==rows(3)[0]
            assert rows('week')[:2]==rows(3)[:2]
            for speed in (1,2,'trial','week',3):
                assert [r['day'] for r in rows(speed)]==[1,7,30]
                for r in rows(speed):
                    assert abs(140+r['earned']-r['spent']-r['balance'])<=.021
                    assert r['matches']>=r['wins'] and r['highestCard']<=5 and r['heroLevel']<=10
    assert len(report['speedComparison'])==54
    assert report['paidCohort'] is None


class CommerceTest(unittest.TestCase):
    def test_extraction(self):
        validate(generate(2,2,500,20261212))


if __name__=='__main__':
    if len(sys.argv)==2:
        folder=Path(sys.argv[1])
        validate({name:json.loads((folder/(name+'.json')).read_text())
                  for name in ('SHOP_CATALOG','ECONOMY_SIMULATION','PVP_RULES')})
        print('PASS shop, equipment, basket probabilities, speed, rewards and versus')
    else:
        unittest.main()
