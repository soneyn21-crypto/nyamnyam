"""Independent IID checks of the ordinary game, including repeated pantry IDs."""
import unittest
if __package__:
    from .recipe_research import analyze
else:
    from recipe_research import analyze


class RecipeResearch(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = analyze(5000, "normal")["normal"]
        cls.recipes = cls.data["recipes"]
        cls.rice, cls.egg = [r["probability"] for r in cls.data["ingredients"][:2]]

    def test_ordinary_pairs(self):
        a, b = self.rice, self.egg
        exact = 1 - (1-a)**5 - (1-b)**5 + (1-a-b)**5
        self.assertAlmostEqual(self.recipes["eggRice"]["probability"], exact)
        self.assertAlmostEqual(self.recipes["eggRice"]["paidCoins"], 5/exact)
        self.assertAlmostEqual(self.recipes["riceBowl"]["probability"],
                               1 - (1-a)**5 - 5*a*(1-a)**4)

    def test_exchange(self):
        methods = self.recipes["eggRice"]["exchange"]
        self.assertAlmostEqual(methods["일반 교환"]["chance"], 1-(1-self.rice-self.egg)**5)
        self.assertGreater(methods["일반 교환"]["coins"], methods["일반 교환권"]["coins"])
        for r in self.recipes.values():
            ex = r["exchange"]
            chances = [r["probability"]] + [m["chance"] for m in ex.values()]
            self.assertEqual(chances, sorted(chances))
            self.assertAlmostEqual(ex["프리미엄 교환권"]["chance"], ex["만능 재료"]["chance"])
            self.assertAlmostEqual(sum(r["grades"].values()), 1)
        self.assertEqual(self.recipes["caviarCanape"]["exchange"]["고급 교환권"]["itemUse"], 0)

    def test_one_reroll(self):
        # Exact disjoint opening cases: neither, only rice, only egg, both.
        a,b=self.rice,self.egg
        recipe=self.recipes['eggRice']
        both=recipe['probability']
        neither=(1-a-b)**5
        rice_only=(1-b)**5-neither
        egg_only=(1-a)**5-neither
        target=both + neither*both + rice_only*(1-(1-b)**4) + egg_only*(1-(1-a)**4)
        h=recipe['hold']
        self.assertAlmostEqual(h['probability'],target)
        self.assertAlmostEqual(h['paidCoins'],(5+3*(1-both))/target)
        self.assertAlmostEqual(h['exchange']['일반 교환']['chance'],1-(1-a-b)**10)
        pantry=self.recipes['riceBowl']
        p=pantry['probability']
        self.assertAlmostEqual(pantry['hold']['probability'],
                               p+(1-a)**5*p+5*a*(1-a)**4*(1-(1-a)**4))
        self.assertAlmostEqual(pantry['hold']['exchange']['일반 교환권']['chance'],1-(1-a)**10)

    def test_quantiles_and_caps(self):
        for recipe in self.recipes.values():
            for policy in (recipe,recipe['hold']):
                methods=policy['exchange']
                self.assertGreaterEqual(policy['probability'],recipe['probability'])
                for row in [policy,*methods.values()]:
                    p=row.get('probability',row.get('chance'))
                    for key,q in [('medianAttempts',.5),('p95Attempts',.95)]:
                        t=row[key]
                        self.assertLess(1-(1-p)**(t-1),q)
                        self.assertGreaterEqual(1-(1-p)**t,q)
                self.assertEqual(methods['프리미엄 교환권']['chance'],methods['만능 재료']['chance'])
            h=recipe['hold']
            self.assertAlmostEqual(sum(h['holdCountMass'])+recipe['probability'],1)
            self.assertAlmostEqual(h['rerollCoinsPerBasket'],
                sum(x*y for x,y in zip(h['holdCountMass'],self.data['holdCosts'])))
            self.assertGreaterEqual(h['observed'],recipe['observed'])

    def test_mass(self):
        self.assertAlmostEqual(sum(self.data["ranks"].values()), 1)
        self.assertEqual(self.data["ordered"], 18**5)
        self.assertEqual(self.data["unordered"], 26334)
        self.assertEqual(self.data["unorderedDistinct"], 8568)

    def test_invalid_input(self):
        with self.assertRaises(ValueError):
            analyze(0)


if __name__ == "__main__":
    unittest.main()
