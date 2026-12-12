from unittest import TestCase
from .first_choices import summarize

def trial(seed,won,first=1.7):
    return dict(seed=seed,won=won,first=first,trades=0,retries=0,heroHits=0,cooks=0,merges=0)

class Comparison(TestCase):
    def test_compare_within_deck(self):
        win,loss=trial(1,True),trial(1,False,None)
        result=summarize(dict(policies=dict(control=[win],empty_control=[loss],empty_trade=[win])))
        self.assertIsNone(result['empty_control']['first'])
        self.assertEqual(result['empty_trade']['gained'],1)
        self.assertEqual(result['empty_control']['lost'],0)
        self.assertEqual(result['empty_control']['missingFirst'],1)

    def test_pairing(self):
        with self.assertRaises(AssertionError):
            summarize(dict(policies=dict(control=[trial(1,True)],trade=[trial(2,False)])))
