"""Offline pantry registration must not change existing IDs or enable kitchen-only actors."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from PIL import Image
if __package__:
    from . import gemini_register as tool
else:
    import gemini_register as tool


class PantryRegistryTests(unittest.TestCase):
    def test_live_opt_in(self):
        legacy = tool.registry()
        merged = tool.registry(True)
        self.assertEqual({k: merged[k] for k in legacy}, legacy)
        self.assertNotIn('raw30', legacy)
        self.assertNotIn('butterCookie', legacy)
        skill = dict(characterId='butterCookie', attackId='skill', skillId='pierce',
                     revision=1, required=['body'], clips=[dict(component='body')])
        self.assertEqual(tool.check_action(skill, merged), ('butterCookie','skill','pierce'))
        with self.assertRaisesRegex(ValueError, 'Skill mismatch'):
            tool.check_action(dict(skill, skillId='income'), merged)
        for i in range(30, 74):
            key = f'raw{i}'
            if i in (32, 33, 34, 69):
                self.assertNotIn(key, merged)
            else:
                self.assertEqual(merged[key], '')

    def test_mapping_guard(self):
        raw = dict(id='raw0', name='쌀', seasoning=False, actorKey='actor/raw0')
        recipe = dict(id='testCake', skill='zone', actorKey='actor/testCake')
        ids = dict(raw0='', existing='mark')
        def merge(actor=raw, dish=recipe):
            return tool.pantry_registry(ids, ['쌀'], dict(ingredients=[actor], recipes=[dish]))
        self.assertEqual(merge()['testCake'], 'zone')
        self.assertNotIn('testCake', ids)
        for patch in [dict(name='딸기'), dict(id='raw1'), dict(seasoning=True), dict(actorKey='food/raw0')]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                merge(actor=dict(raw, **patch))
        for patch in [dict(id='existing', actorKey='actor/existing'), dict(skill='../'),
                      dict(id='raw32', actorKey='actor/raw32'), dict(actorKey='actor/raw1')]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                merge(dish=dict(recipe, **patch))

    def test_explicit_ledger(self):
        with TemporaryDirectory() as d:
            folder = Path(d)
            ledger, dest = folder/'delivery.json', folder/'review'
            # Test pattern stays in the temporary directory.
            fixture = Image.new('RGBA', (32, 16))
            fixture.paste('red', (4, 3, 10, 13))
            fixture.paste('blue', (20, 3, 28, 13))
            fixture.save(folder/'cells.png')
            body = dict(component='body', source='cells.png', grid=[2,1], range=[0,1],
                        fps=10, pivot=[.5,.9], releaseFrame=0, hitFrame=1)
            action = dict(characterId='raw71', attackId='basic', skillId='', revision=1,
                          required=['body'], clips=[body])
            def run(**options):
                ledger.write_text(json.dumps(dict(version=1, actions=[action], **options)))
                return tool.register(ledger, folder, dest, size=32)
            with self.assertRaisesRegex(ValueError, 'Unknown characterId'):
                run()
            with self.assertRaisesRegex(ValueError, 'boolean'):
                run(includePantry='false')
            self.assertFalse(dest.exists())
            clip = run(includePantry=True)['clips'][0]
            self.assertEqual(clip['characterId'], 'raw71')
            self.assertTrue((dest/clip['src']).is_file())


if __name__ == '__main__':
    unittest.main()
