import unittest
if __package__:
    from .balance_alerts import describe, paired, rate, report, simulation, SIM, screen, compare
else:
    from balance_alerts import describe, paired, rate, report, simulation, SIM, screen, compare


class BalanceAlertsTest(unittest.TestCase):
    def test_distribution(self):
        self.assertIsNone(describe([None,None]))
        self.assertEqual(describe([3])["sd"],0)
        summary=describe([None,4,0,2,1,3])
        self.assertAlmostEqual(summary["p5"],.2)
        self.assertEqual(summary["p75"],3)
        self.assertAlmostEqual(summary["sd"],2**.5)

    def test_wilson(self):
        self.assertAlmostEqual(rate([False]*10)["wilson95"][1],.2775328,6)
        self.assertAlmostEqual(rate([True]*10)["wilson95"][0],.7224672,6)

    def test_matched(self):
        self.assertEqual(paired([True],[True])["mcnemarExactP"],1)
        self.assertAlmostEqual(paired([True]*6,[False]*6)["mcnemarExactP"],.03125)
        with self.assertRaises(ValueError):
            paired([True],[])

    def test_tiers(self):
        self.assertEqual(screen("primordial",None),"unmeasured")
        self.assertEqual(screen("skilledMythicSummon",.5),"within")
        self.assertEqual(screen("primordial",.5),"above")
        self.assertEqual(screen("challenge",.2),"below")

    def test_compare(self):
        def build(seed,won):
            trial=dict(won=won,guardianAt=None,kills=9,guardianOnBoard=0)
            return dict(groups={"deck":[trial]},seeds=[seed],decks={},indexSha256="abc")
        with self.assertRaises(ValueError):
            compare(build(1,False),build(2,True))
        self.assertEqual(compare(build(1,False),build(1,True))["groups"]["deck"]["clear"]["afterMinusBefore"]["delta"],1)

    def test_policy_guard(self):
        self.assertEqual(simulation(False),SIM)
        self.assertIn("v.ready",simulation(True))

    def test_alert_boundaries(self):
        base=dict(guardianAt=None,guardianOnBoard=0,remaining=None,time=210.1,
                  kills=0,coins=2,cooks=0,merges=0)
        def sample(n):
            return [dict(base,won=i<n) for i in range(20)]
        groups={"rapid16":sample(18),"power16":sample(16)}
        raw=dict(groups=groups,seeds=list(range(20)))
        got=report(raw,dict(rows=[]))
        self.assertEqual([a["metric"] for a in got["alerts"]],["botClear"])
        self.assertIsNone(got["groups"]["rapid16"]["guardianTimeFraction"])
        groups["power16"]=sample(15)
        got=report(raw,dict(rows=[]))
        self.assertIn("deckGap",[a["metric"] for a in got["alerts"]])
