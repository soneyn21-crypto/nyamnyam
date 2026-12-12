"""Run from repository root with python -m unittest tools.test_sprite_pipeline."""
import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

from PIL import Image, ImageDraw

from tools.sprite_pipeline import main


class SpriteTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.source = Path(tmp.name) / "source.png"
        self.out = Path(tmp.name) / "result"

    def run_tool(self, *options):
        main([str(self.source), str(self.out), "--grid", "2", "1", *options])
        return json.loads((self.out / "frames.json").read_text(encoding="utf-8"))

    def test_cleanup_and_alignment(self):
        sheet = Image.new("RGBA", (20, 10), (1, 254, 0, 255))
        draw = ImageDraw.Draw(sheet)
        for i, (x, y) in enumerate([(1, 1), (14, 3)]):
            draw.rectangle((x, y, x+4, y+4), fill=("black", "blue")[i])
            draw.point((x+2, y+2), fill="#00ff00")
            draw.point((i*10+8, 0), fill="red")
            draw.point((x, y+5), fill=(255, 0, 0, 8))
        sheet.save(self.source)
        data = self.run_tool("--key", "#00ff00", "--tolerance", "1", "--cutoff", "16",
                             "--despeckle", "--align", "feet", "--ms", "80")
        self.assertEqual(data["pivot"], [6, 8])
        with Image.open(self.out / "preview.gif") as gif, Image.open(self.out / "sheet.webp") as atlas:
            self.assertEqual(gif.n_frames, 2)
            for i, row in enumerate(data["frames"]):
                self.assertEqual(row["visible"], [4, 3, 9, 8])
                x, y, w, h = row["rect"]
                with Image.open(self.out / row["file"]) as png:
                    self.assertEqual(png.getpixel((6, 5)), (0, 255, 0, 255))
                    self.assertEqual(atlas.crop((x, y, x+w, y+h)).tobytes(), png.tobytes())
                    gif.seek(i)
                    self.assertEqual(gif.info["duration"], 80)
                    preview = gif.convert("RGBA")
                    self.assertEqual(preview.getchannel("A").tobytes(), png.getchannel("A").tobytes())
                    self.assertEqual(preview.getpixel((4, 3)), png.getpixel((4, 3)))

    def test_odd_grid_and_no_overwrite(self):
        Image.new("RGBA", (11, 4), "orange").save(self.source)
        data = self.run_tool("--count", "1")
        self.assertEqual(data["frames"][0]["source_box"], [0, 0, 6, 4])
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            self.run_tool()
        self.assertFalse((self.out / "frame_001.png").exists())

    def test_invalid_input_leaves_no_partial_output(self):
        Image.new("RGBA", (10, 4)).save(self.source)
        for options in [(), ("--ms", "13"), ("--count", "3"), ("--grid", "0", "2")]:
            with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
                self.run_tool(*options)
            self.assertFalse(self.out.exists())

    def test_game_coin_effect_keeps_motion_and_alpha(self):
        self.source = Path(__file__).resolve().parents[1] / "app/assets/vfx-r2/kill_coin_pop_full.webp"
        data = self.run_tool("--grid", "4", "2", "--ms", "60")
        self.assertEqual(data["cell"], [128, 128])
        with Image.open(self.source) as sheet, Image.open(self.out / "sheet.webp") as packed:
            self.assertEqual(sheet.convert("RGBA").tobytes(), packed.convert("RGBA").tobytes())
        with Image.open(self.out / "preview.gif") as gif:
            self.assertEqual(gif.n_frames, 8)
            for i, row in enumerate(data["frames"]):
                gif.seek(i)
                with Image.open(self.out / row["file"]) as png:
                    mask = png.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
                    self.assertEqual(gif.convert("RGBA").getchannel("A").tobytes(), mask.tobytes())


if __name__ == "__main__":
    unittest.main()
