"""Exact limiting cases and independent agreement with recipe_research."""
import unittest

if __package__:
    from .guardian_paths import expected_rolls, scan, recipe_research
else:
    from guardian_paths import expected_rolls, scan, recipe_research


class PathTests(unittest.TestCase):
    def test_one_target_needs_two_successes(self):
        self.assertAlmostEqual(expected_rolls([.9, .1]), 20)
        self.assertIsNone(expected_rolls([1., 0.]))

    def test_simultaneous_offers_are_one_cook(self):
        self.assertAlmostEqual(expected_rolls([.5, 0, 0, .5]), 4)
        self.assertAlmostEqual(expected_rolls([0, .5, .5, 0]), 2.5)
        self.assertAlmostEqual(expected_rolls([0, .5, .5, 0], allowed=1), 4)
        # On simultaneous offers, take A. Every future hand also offers A.
        self.assertAlmostEqual(expected_rolls([0, .7, 0, .3]), 2)

    def test_invalid_mass(self):
        for mass in ([0, .2], [0, -.1, 1, .1], [0, .5, .5]):
            with self.assertRaises(ValueError):
                expected_rolls(mass)

    def test_game_marginals(self):
        summary = scan(False, 1)
        recipes = recipe_research.analyze(5000, 'normal')['normal']['recipes']
        self.assertEqual(len(summary['rows']), 4)
        for g in summary['rows']:
            mass = g['mass']
            self.assertGreater(sum(p for i,p in enumerate(mass) if i.bit_count()>1), 0)
            for j, key in enumerate(g['sources']):
                p = sum(q for i,q in enumerate(mass) if i & (1 << j))
                row = recipes[key]
                self.assertAlmostEqual(p, row['probability']*row['grades']['2'])
                self.assertLessEqual(expected_rolls(mass), 2/p)


if __name__ == '__main__':
    unittest.main()
