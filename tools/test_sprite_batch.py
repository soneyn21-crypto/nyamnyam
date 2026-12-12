"""Run with python -B -m unittest tools.test_sprite_batch."""
import json
import tempfile
import unittest
from pathlib import Path

from PIL import Image

from tools.sprite_batch import main


class BatchTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.source = Path(tmp.name) / "input"
        self.source.mkdir()
        self.out = Path(tmp.name) / "out"

    def process(self, config, *args):
        spec = self.source.parent / "config.json"
        spec.write_text(json.dumps(config))
        main(list(map(str, [self.source, self.out, "--config", spec, *args])))
        return json.loads((self.out / "manifest.json").read_text())

    def test_duplicate_missing_and_corrupt(self):
        for name in ["x.png", "y.png"]:
            Image.new("RGBA", (9, 6), "blue").save(self.source / name)
        (self.source / "bad.png").write_bytes(b"")
        report = self.process({"assets": {"x.png": {"id": "<dup>", "grid": [3, 2]},
                                          "y.png": {"id": "<dup>", "grid": [3, 3]},
                                          "missing.png": {}}, "required_ids": ["bad", "<dup>"]})
        self.assertEqual(report["missing_sources"], ["missing.png"])
        self.assertEqual(report["missing_ids"], ["bad"])
        self.assertEqual(report["assets"][0]["status"], "blocked")
        self.assertEqual(len(report["id_map"]["<dup>"]), 2)
        self.assertNotIn("<dup>", (self.out / "index.html").read_text())
        for row, count in zip(report["assets"][1:], [6, 9]):
            self.assertEqual(row["frames"], count)
            self.assertIn("duplicate content", row["issues"])
            self.assertIn("duplicate ID", row["issues"])
            self.assertIn("repeated frame: 1 = 0", row["issues"])

    def test_grid_scale_and_overlay(self):
        image = Image.new("RGBA", (8, 8), "blue")
        image.putpixel((0, 0), (255, 0, 0, 255))
        image.save(self.source / "hero.png")
        layer = Image.new("RGBA", (8, 8))
        layer.putpixel((4, 4), (0, 255, 0, 255))
        layer.save(self.source / "hit.png")
        spec = {"grid": [2, 2], "pixel_grid": 2, "size": [8, 8], "overlay": "hit.png"}
        row = self.process({"assets": {"hero.png": spec}})["assets"][0]
        self.assertEqual(row["kind"], "hero")
        self.assertIn("grid corrected: 0", row["issues"])
        with Image.open(self.out / row["folder"] / "frame_000.png") as frame:
            self.assertEqual(frame.size, (8, 8))
            self.assertEqual(frame.getpixel((0, 0)), (0, 0, 255, 255))
            self.assertEqual(frame.getpixel((4, 4)), (0, 255, 0, 255))
        with Image.open(self.source / "hero.png") as source:
            self.assertEqual(source.tobytes(), image.tobytes())

    def test_real_game_link(self):
        game = Path(__file__).resolve().parents[1] / "play"
        (self.source / "renamed.webp").write_bytes((game / "button-gold.webp").read_bytes())
        row = self.process({}, "--game", game)["assets"][0]
        self.assertIn("button-art.css", row["literal_references"]["button-gold.webp"])
        self.assertEqual(row["format"], "WEBP")
        self.assertEqual(row["status"], "manual_review")

    def test_overlay_outside_input_blocked(self):
        Image.new("RGBA", (8, 8), "blue").save(self.source / "hero.png")
        row = self.process({"defaults": {"overlay": "../outside.png"}})["assets"][0]
        self.assertEqual(row["status"], "blocked")
        self.assertFalse("folder" in row)
