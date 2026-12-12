"""python -B -m unittest tools.test_character_package"""
import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

from PIL import Image

from tools.character_package import ACTIONS, MOTIONS, ROLES, main, template, validate


class PackageTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.manifest = self.root / "manifest.json"
        self.data = template()
        self.data.update(game_id="ex45", asset_version="test", review_status="passed",
                         approval_status="approved")
        self.assets = self.data["assets"]
        for role in ROLES:
            item = self.assets[role]
            if role == "preview":
                first = Image.new("RGB", (8, 8), "blue")
                first.save(self.root / item["path"], save_all=True, duration=80,
                           append_images=[Image.new("RGB", (8, 8), "green")])
                continue
            n = 10 if role in ACTIONS else 1
            item.update(cell=[8, 8], grid=[n, 1], source_size=[n*16, 16], count=n,
                        order=list(range(n)), durations_ms=[80]*n)
            if role in MOTIONS:
                item.update(pivot=[4, 8])
            if role in ACTIONS:
                item.update(launch_ms=160, damage_ms=400)
            if role.endswith("_fx"):
                item.update(anchor=[4, 4])
            sheet = Image.new("RGBA", (8*n, 8))
            for i in range(n):
                sheet.putpixel((8*i+3, 4), (30+i, 90, 120, 255))
            sheet.save(self.root / item["path"])

    def run_gate(self, game_id="ex45"):
        self.manifest.write_text(json.dumps(self.data))
        return validate(self.manifest, game_id)

    def test_complete_and_read_only(self):
        self.assertEqual(self.run_gate(), dict(ok=True, errors=[], warnings=[]))
        before = {p: p.read_bytes() for p in self.root.iterdir()}
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(main([str(self.manifest), "--game-id", "ex45"]), 0)
            self.assertEqual(main([str(self.manifest), "--game-id", "ex46"]), 1)
        self.assertEqual(before, {p: p.read_bytes() for p in self.root.iterdir()})

    def test_missing_roles_and_approval(self):
        self.data.update(review_status="pending", approval_status="pending")
        del self.assets["art"]
        self.assets["idle"]["approval_status"] = "pending"
        self.assets["skill_icon"]["path"] = "missing.png"
        self.assets["preview"]["path"] = "../preview.gif"
        result = self.run_gate()
        self.assertFalse(result["ok"])
        self.assertEqual(len(result["errors"]), 6, result)

    def test_timing_geometry_and_order(self):
        for key, value in [("grid", [2, 2]), ("count", 11), ("source_size", []),
                           ("cell", [0, 8]), ("order", [0]*10), ("durations_ms", [80, -1]),
                           ("pivot", [4, 20]), ("damage_ms", 810), ("launch_ms", 500),
                           ("launch_ms", False)]:
            with self.subTest(key=key):
                old = self.assets["attack"][key]
                self.assets["attack"][key] = value
                self.assertFalse(self.run_gate()["ok"])
                self.assets["attack"][key] = old
        self.assets["attack_fx"]["anchor"] = [-1, 3]
        self.assertFalse(self.run_gate()["ok"])

    def test_opaque_empty_and_static_preview(self):
        Image.new("RGB", (8, 8)).save(self.root / "art.png")
        Image.new("RGBA", (8, 8), "red").save(self.root / "idle.png")
        Image.new("RGBA", (8, 8)).save(self.root / "skill_icon.png")
        Image.new("RGB", (8, 8)).save(self.root / "preview.gif")
        result = self.run_gate()
        self.assertEqual(len(result["errors"]), 4, result)

    def test_target_advisory_ignores_translation(self):
        sheet = Image.new("RGBA", (80, 8))
        for i in range(10):
            sheet.putpixel((8*i+i%5, 3), (255, 120, 90, 255))
        sheet.save(self.root / "attack.png")
        self.data["skill_type"] = "ultimate"
        result = self.run_gate()
        self.assertIn("1 distinct crops", result["warnings"][0])
        self.assertIn("16–24", result["warnings"][1])

    def test_batch_manifest_not_approved(self):
        self.data = {"assets": [{"status": "manual_review"}]}
        self.assertFalse(self.run_gate()["ok"])
