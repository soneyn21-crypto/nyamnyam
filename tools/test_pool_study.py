"""Exact edge cases and independent checks on live five-card calculations."""
from graphlib import CycleError
import math
import unittest
from tools import pool_study as study


class PoolStudy(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data=study.study()
        cls.runs=cls.data['runs']

    def test_all_pools(self):
        for key,r in self.runs.items():
            self.assertAlmostEqual(sum(r['supply'].values()),1)
            self.assertEqual(r['blocked']+r['reachable'],138)
            self.assertEqual(r['unordered'],math.comb(len(r['ids'])+4,5))
            for row in r['recipes'].values():
                self.assertGreaterEqual(row['hold']['probability'],row['natural']['probability'])
                for strategy in ['natural','hold']:
                    q=row[strategy]
                    p=q['probability']
                    if row['missing'] or row.get('modeLocked'):
                        self.assertEqual(p,0)
                        self.assertIsNone(q['meanCoins'])
                        self.assertIsNone(q['p90'])
                    else:
                        self.assertGreater(p,0)
                        self.assertAlmostEqual(q['meanCoins']*p,q['coinsPerTrial'])
                        self.assertLessEqual((1-p)**q['p90'],.1+1e-11)
                        self.assertGreater((1-p)**(q['p90']-1),.1-1e-11)
        self.assertEqual(self.runs['default18']['reachable'],44)
        self.assertEqual(self.runs['lab30w1']['reachable'],138)

    def test_default_exact(self):
        r=self.runs['default18']
        rice=r['supply']['raw0']
        egg=r['supply']['raw1']
        p=1-(1-rice)**5-(1-egg)**5+(1-rice-egg)**5
        self.assertAlmostEqual(r['recipes']['eggRice']['natural']['probability'],p)
        pantry=r['recipes']['riceBowl']
        miss=(1-rice)**5
        one=5*rice*(1-rice)**4
        self.assertAlmostEqual(pantry['natural']['probability'],1-miss-one)
        self.assertAlmostEqual(pantry['hold']['probability'],1-miss*(miss+one)-one*(1-rice)**4)
        self.assertAlmostEqual(pantry['hold']['coinsPerTrial'],5+3*(miss+one))

    def test_guardian_sources(self):
        self.assertIsNone(self.runs['lab8w1']['guardians']['gTiger']['meanDraws'])
        self.assertGreater(self.runs['lab8fish']['guardians']['gTiger']['meanDraws'],0)
        for r in self.runs.values():
            for g in r['guardians'].values():
                for source,v in g['sources'].items():
                    self.assertLessEqual(v['g2Probability'],r['recipes'][source]['natural']['probability']+1e-12)
                    if v['fixedPairCoins']:
                        self.assertLessEqual(g['meanCoins'],v['fixedPairCoins']+1e-8)

    def test_graph(self):
        tree=self.data['graph']
        self.assertEqual(len(tree['topologicalOrder']),172)
        self.assertEqual(tree['recipes']['riceBowl']['requires'],{'raw0':2})
        self.assertGreater(len(tree['synthesis']),100)
        with self.assertRaises(CycleError):
            study.validate_graph(dict(tree,synthesis=[dict(to='raw0',**{'from':['riceBowl']})]))
        with self.assertRaises(ValueError):
            study.validate_graph(dict(tree,synthesis=[dict(to='raw0',**{'from':['missing']})]))

    def test_invalid_pool(self):
        with self.assertRaises(ValueError):
            study.scenarios([0]*20)
        with self.assertRaises(ValueError):
            study.scenarios(list(range(20)))
