import unittest
from .trace_exchange import losses

class Replay(unittest.TestCase):
    def setUp(self):
        self.example=dict(policies=dict(control=[dict(seed=42,won=True)],
                                        trade=[dict(seed=42,won=False,trades=2)]))

    def test_loss_only(self):
        self.assertEqual(list(losses(self.example,'')),[42])
        self.example['policies']['trade'][0]['won']=True
        self.assertEqual(losses(self.example,''),{})

    def test_mismatch(self):
        self.example['policies']['trade'][0]['seed']=43
        with self.assertRaises(ValueError):losses(self.example,'')

    def test_no_intervention(self):
        self.example['policies']['trade'][0]['trades']=0
        with self.assertRaises(ValueError):losses(self.example,'')
