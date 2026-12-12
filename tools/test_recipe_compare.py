import unittest
from .recipe_compare import compare


class RoleComparison(unittest.TestCase):
    def setUp(self):
        self.recipes = dict(lab=False,candidate=False,recipes={})
        self.bench = dict(lab=False,rows=[])
        for i,key in enumerate(['one','two']):
            self.recipes['recipes'][key]=dict(name=key,role='제어',paidCoins=i+1,liveRarity=None,gradeOnlyDps=12)
            row=dict(id=key,name=key,role='제어',skill=None,range=100,armorInteractionDps=0)
            for enemy in ('single','cluster','armor','boss','fast'):
                row[enemy]=dict(dps=11,slowTargetSeconds=2,shredTargetSeconds=0,markTargetSeconds=0,coins=0)
            self.bench['rows'].append(row)

    def test_cost_and_control(self):
        self.assertEqual(compare(self.bench,self.recipes)['two']['compare'],['one'])
        self.bench['rows'][1]['fast']['slowTargetSeconds']+=1
        self.assertEqual(compare(self.bench,self.recipes),{})

    def test_old_catalog(self):
        self.bench['rows'][0]['role']='광역'
        with self.assertRaises(ValueError):
            compare(self.bench,self.recipes)
