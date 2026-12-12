"""Run with python -m unittest tools.r34_test_timeout."""
import unittest

if __package__:
    from .r34_timeout import findings
else:
    from r34_timeout import findings


class DeadlineTests(unittest.TestCase):
    @staticmethod
    def trial(seed, *survivors):
        return dict(seed=seed,won=not survivors,time=210.1 if survivors else 185,
                    phases={},remaining={k:dict(n=1,hp=5) for k in survivors},
                    bossAt=None if "boss" in survivors else 181,guardianAt=None,
                    guardianSeconds=0,shots=0,merges=3,cooks=5,kills=80,units=2)

    def test_causes(self):
        rows=[self.trial(0),self.trial(1,"boss"),self.trial(2,"armor"),self.trial(3,"armor","boss")]
        stats=findings(rows,rows)
        self.assertEqual(stats["timeouts"],3)
        for key in ("timeoutBossOnly","timeoutBossAndOthers","timeoutBossAlreadyDead"):
            self.assertEqual(stats[key],1)
        self.assertEqual(stats["timeoutRemaining"]["armor"]["totalHp"],10)
        self.assertIsNone(stats["guardianShots"])

    def test_presence_is_not_attack(self):
        rows=[dict(self.trial(1),guardianAt=180,guardianSeconds=5)]
        stats=findings(rows,rows)
        self.assertEqual(stats["guardianNeverAttacked"],1)
        self.assertAlmostEqual(stats["guardianOnBoardFraction"]["mean"],5/185)

    def test_seed_mismatch(self):
        with self.assertRaises(ValueError):
            findings([self.trial(0)],[self.trial(1)])
