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
