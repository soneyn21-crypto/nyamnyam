import unittest
from tools.expansion34 import catalog


class Strawberry(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base=catalog.culinary_import.baseline()
        cls.result=catalog.study()

    def test_not_in_active_pool(self):
        self.assertNotIn('raw30',self.base['ingredients'])
        self.assertNotIn('raw30',catalog.gemini_register.registry())
        self.assertEqual(len(self.base['recipes']),138)
        rows=self.result['baseline']
        self.assertEqual([x['eligible'] for x in rows],[18,18,30,30])
        self.assertEqual(sum(x['samples'] for x in rows),40000)
        self.assertTrue(all(x['probabilityDelta']==0 for x in rows))
        self.assertGreater(sum(x['regionalHands'] for x in rows),0)

    def test_swap_losses(self):
        for row in self.result['regionalOnly']:
            self.assertEqual(set(row['blocked']),{'mixedJuice','fruitSmoothie','pantry23'})
            self.assertEqual(row['unaffected'],135)
            for r in row['blocked'].values():
                self.assertGreater(r['before']['natural']['probability'],0)
                self.assertIsNone(r['after']['hold']['meanCoins'])
                self.assertEqual(r['after']['missing'],['raw23'])
            candidate=row['candidates']['strawberryMilk']
            self.assertGreater(candidate['hold']['probability'],candidate['natural']['probability'])

    def test_dilution(self):
        for row in self.result['baseline']:
            if row['lab']:
                self.assertAlmostEqual(sum(row['expanded'].values()),1.)
                self.assertEqual(row['expanded']['raw30'],row['expanded']['raw23'])
        for row in self.result['addOnly']:
            self.assertEqual(len(row['changed']),35)
            self.assertTrue(all(-1<r['relative']<0 for r in row['changed'].values()))

    def test_id_and_asset_protection(self):
        for key,value in [('id','raw23'),('name','오렌지'),('enabled',True),
                          ('actorKey','food/raw30'),('geminiId','strawberry')]:
            data=catalog.read()
            data['ingredients'][0][key]=value
            with self.assertRaises(ValueError):
                catalog.validate(data,self.base)

    def test_no_inferred_mapping(self):
        fruit=catalog.validate(catalog.read(),self.base)
        action=dict(attackId='basic',skillId='',revision=1,
                    required=['body'],clips=[dict(component='body')])
        with self.assertRaises(ValueError):
            catalog.map_action(fruit,'strawberry',action)
        fixture=dict(fruit,geminiId='fixture123')
        result=catalog.map_action(fixture,'fixture123',action)
        self.assertEqual(result['characterId'],'raw30')
        self.assertNotIn('characterId',action)
        with self.assertRaises(ValueError):
            catalog.map_action(fixture,'fixture123',dict(action,characterId='raw23'))
