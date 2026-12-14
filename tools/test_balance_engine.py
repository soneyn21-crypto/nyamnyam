"""Run python -m unittest tools.test_balance_engine (local Chromium required)."""
import unittest

if __package__:
    from .balance_engine import expected_dps, run
else:
    from balance_engine import expected_dps, run


class ModelTests(unittest.TestCase):
    def test_example_and_slot_cost(self):
        self.assertEqual(expected_dps(100, 1, uptime=.85), 85)
        self.assertEqual(expected_dps(100, .5, targets=3, slots=2), 300)

    def test_split_resistance_and_crit(self):
        self.assertAlmostEqual(expected_dps(
            100, 1, magic_share=.5, defense=.4, resistance=.6, armor_shred=.25,
            magic_shred=.5, crit=.25, crit_damage=2, element=2), 175)

    def test_bad_inputs(self):
        for params in [{'interval': 0}, {'interval': 1, 'crit': 1.01},
                       {'interval': 1, 'magic_shred': float('nan')}]:
            with self.assertRaises(ValueError):
                expected_dps(1, **params)


class BenchTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = run(draws=100)

    def test_catalog(self):
        for report in self.data.values():
            rows = report['rows']
            self.assertEqual(len(rows), len({r['id'] for r in rows}))
            self.assertTrue(all(r['single']['shots'] > 0 and r['power'] > 0 for r in rows))
            self.assertTrue(all(0 <= r['opening']['probability'] <= 1 for r in rows))
            self.assertAlmostEqual(report['inheritanceProbe']['lineageBonus'], .08)
            self.assertEqual(len(report['pairs']), 12)
            self.assertTrue(all(p['grade'] == 3 and p['coinCost'] == 0 for p in report['pairs']))

    def test_engine_roles(self):
        for lab, report in self.data.items():
            rows = {r['id']: r for r in report['rows']}
            jelly, tiger, dragon = (rows[k] for k in ['gJelly','gTiger','gDragon'])
            self.assertGreater(jelly['cluster']['dps'], 2*jelly['single']['dps'])
            # Shorter reach gives moving bosses and normal enemies different contact windows.
            self.assertEqual(dragon['fixedBoss']['shots'], dragon['fixedNormal']['shots'])
            self.assertGreater(dragon['fixedBoss']['dps'], dragon['fixedNormal']['dps'])
            self.assertEqual(tiger['armorInteractionDps'] > .001, lab == 'lab')
            self.assertEqual(tiger['armor']['shredTargetSeconds'] > 0, lab == 'lab')
            self.assertGreater(max(r['fast']['slowTargetSeconds'] for r in rows.values()), 0)
            self.assertTrue(all(r['opening']['offers'] == 0 for r in rows.values()
                                if r['guardianSources']))


if __name__ == '__main__':
    unittest.main()
