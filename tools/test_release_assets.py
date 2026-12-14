import unittest
from pathlib import Path
from unittest.mock import patch

from tools import release_assets as release


class ReleaseAudit(unittest.TestCase):
    root=Path(__file__).resolve().parents[1]
    html=(root/'play/index.html').read_text()

    def test_same_bytes(self):
        def read(url):
            return (self.root/'play'/(url.partition('?')[0] or 'index.html')).read_bytes()
        with patch.object(release,'fetch',read):
            report=release.audit(self.root,True)
        self.assertTrue(any(key.startswith('pantry-bridge.js?') for key in report['sha256']))
        self.assertIn('motions/ASSET_MANIFEST.json',report['sha256'])
        self.assertEqual(sum(key.startswith('pantry-icons.js?') for key in report['sha256']), 2)

    def test_ui_images(self):
        _, files = release.parse(self.html+'<img src="art/ui/icon-chefhat.webp">')
        self.assertIn('art/ui/icon-chefhat.webp', files)
        for bad in ['<img src="art/ui/../outside.webp">', '<script src="art/ui/item.webp"></script>']:
            with self.assertRaises(ValueError):
                release.parse(self.html+bad)

    def test_stale_asset(self):
        with patch.object(release,'fetch',return_value=b'old'):
            with self.assertRaisesRegex(ValueError,'mismatched asset'):
                release.audit(self.root,True)

    def test_versions(self):
        for bad in [self.html.replace('LAB 34 · R','LAB 34 · R0',1),
                    self.html.replace('install.js?v=', 'install.js?v=old-'),
                    self.html.replace("'icons','bridge'", "'icons','missing'"),
                    self.html+'<script src="install.js?v=other"></script>',
                    self.html+'<script src="../outside.js"></script>']:
            self.assertNotEqual(self.html,bad)
            with self.assertRaises(ValueError):
                release.parse(bad)

    def test_stale_motion_strip(self):
        def read(url):
            if url.startswith('motions/gTiger-basic-body.webp?v='):
                return b'old'
            return (self.root/'play'/(url.partition('?')[0] or 'index.html')).read_bytes()
        with patch.object(release,'fetch',read):
            with self.assertRaisesRegex(ValueError,'mismatched asset: motions/gTiger'):
                release.audit(self.root,True)

    def test_motion_manifest_guards(self):
        from tempfile import TemporaryDirectory
        import json
        import shutil
        ids=release.register.registry(True,self.root)
        with TemporaryDirectory() as folder,patch.object(release.register,'registry',return_value=ids):
            root=Path(folder)
            dest=root/'play/motions'
            shutil.copytree(self.root/'play/motions',dest)
            path=dest/'ASSET_MANIFEST.json'
            original=path.read_text()
            for fields in (dict(characterId='gAbalone'),dict(releaseFrame=9),dict(frameSize=16),
                           dict(required=['body','impact']),dict(sha256='0'*64),dict(src='../a.webp'),
                           dict(fps=0),dict(skillId='unknown',attackId='skill')):
                data=json.loads(original)
                data['clips'][0].update(fields)
                path.write_text(json.dumps(data))
                with self.subTest(fields=fields),self.assertRaises(ValueError):
                    release.motion_files(root)
