"""Read-only tests. Synthetic proposals are never written to the game."""
import itertools
import json
import unittest
from tools import culinary_import as importer


def proposal(rid='testCatalog', **changes):
    candidate = dict(id=rid, name='테스트 '+rid, need=['raw0','raw1','raw2','raw3','raw4'],
                     foodKey='food/'+rid, actorKey='actor/'+rid)
    candidate.update(changes)
    return candidate


class ImportTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data=importer.baseline()

    def review(self,*rows):
        return importer.inspect(self.data,dict(recipes=list(rows)))

    def test_default_and_lab_are_reusable(self):
        self.assertEqual(len(self.data['ingredients']),30)
        self.assertEqual(sum(r['mode']=='default' for r in self.data['recipes']),44)
        result=importer.inspect(self.data,self.data)
        self.assertEqual(result['counts'],dict(reuse=138,candidate=0,blocked=0))
        example=importer.template(self.data)
        row=example['recipes'][0]
        old=row['need']
        row['need']=list(reversed(old))
        self.assertEqual(importer.inspect(self.data,example)['counts']['reuse'],1)
        self.assertFalse(importer.inspect(self.data,example,120)['valid'])

    def test_staged_120_unique_order_independent_ids(self):
        combos=itertools.islice(itertools.combinations(self.data['ingredients'],5),120)
        rows=[proposal('fixture'+str(i),need=list(need)) for i,need in enumerate(combos)]
        for seq in [rows,list(reversed(rows))]:
            result=importer.inspect(self.data,dict(recipes=seq),120)
            self.assertTrue(result['valid'])
            self.assertEqual(result['counts']['candidate'],120)
            self.assertTrue(result['reviewOnly'])
            self.assertEqual([x['input']['id'] for x in result['rows']],[r['id'] for r in seq])

    def test_collisions(self):
        for row,issue in [
            (proposal(name=' 달걀\t볶음밥 '),'existing name: eggRice'),
            (proposal(need=['raw1','raw0']),'existing need: eggRice'),
            (proposal(need=['raw0','raw0']),'existing need: riceBowl'),
            (proposal('gTiger'),'existing id: gTiger'),
            (proposal('hiddenTteok'),'existing id: hiddenTteok'),
            (proposal('eggRice'),'existing id: eggRice'),
            (proposal(need=['raw0','raw31']),'missing ingredient: raw31'),
            (proposal(foodKey='food/eggRice'),'existing asset: eggRice'),
            (proposal(actorKey='food/testCatalog'),'invalid actorKey')]:
            result=self.review(row)
            self.assertFalse(result['valid'])
            self.assertIn(issue,result['rows'][0]['issues'])

    def test_repeated_need_does_not_lose_copies(self):
        result=self.review(proposal(need=['raw0','raw0','raw1']))
        self.assertFalse(result['valid'])
        self.assertNotIn('existing need: eggRice',result['rows'][0]['issues'])

    def test_duplicate_batch_blocks_both(self):
        for alt in [proposal(),proposal('other',name='테스트 testcatalog'),
                    proposal('other',need=['raw0','raw3'],actorKey='actor/testCatalog')]:
            self.assertEqual(self.review(proposal(),alt)['counts']['blocked'],2)

    def test_delivery_alias_resolves_by_name_and_required_counts(self):
        row=proposal('temp01',geminiId='G-01',name='달걀 볶음밥',need=['raw1','raw0'])
        result=self.review(row)['rows'][0]
        self.assertEqual(result['status'],'reuse')
        self.assertEqual(result['destination'],dict(id='eggRice',foodKey='food/eggRice',actorKey='actor/eggRice'))
        self.assertEqual(row['id'],'temp01')
        self.assertFalse(self.review(dict(row,id='sushi'))['valid'])
        self.assertFalse(self.review(dict(row,need=['raw1','raw2']))['valid'])
        self.assertEqual(self.review(row,proposal(geminiId='g-01'))['counts']['blocked'],2)
        self.assertEqual(self.review(row,proposal('other',foodKey='food/temp01'))['counts']['blocked'],2)

    def test_invalid_schema(self):
        self.assertFalse(self.review()['valid'])
        for row in [None,{},proposal('../file'),proposal('raw99'),proposal(need=[0,1]),
                    proposal(need=['raw1']*6),proposal(need=None)]:
            self.assertFalse(self.review(row)['valid'])
        with self.assertRaises(ValueError):
            json.loads('{"id":"a","id":"b"}',object_pairs_hook=importer.unique)


if __name__=='__main__':
    unittest.main()
