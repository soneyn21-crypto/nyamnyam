"""Run from repository root with python -B -m unittest tools.test_audit_play."""
import base64
import contextlib
import csv
import io
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

from PIL import Image

from tools import audit_play


def encode(image, fmt):
    stream = io.BytesIO()
    image.save(stream, fmt, lossless=True, exact=True)
    return stream.getvalue()


class AuditTest(unittest.TestCase):
    def test_path_roles(self):
        for source in ("audit/run/scene.png", "src/c14/diag/ba/home.jpg",
                       "design/claude-code/qa/demo.zip!shots/1.png", "tests/run/frame.webp"):
            self.assertEqual(audit_play.role(source), "audit/reference")
        self.assertEqual(audit_play.role("assets/hero/rollback/icon.png"), "rollback")
        self.assertEqual(audit_play.role("assets/hero/apply/icon.png"), "candidate")
        self.assertEqual(audit_play.role("library/art/demo.png"), "reference")

    def test_pixel_key_includes_dimensions_and_alpha(self):
        image = Image.new("RGBA", (4, 2), (20, 30, 40, 128))
        key = audit_play.pixels(encode(image, "PNG"))
        self.assertNotEqual(key, audit_play.pixels(encode(image.transpose(Image.Transpose.ROTATE_90), "PNG")))
        image.putalpha(127)
        self.assertNotEqual(key, audit_play.pixels(encode(image, "PNG")))

    def test_zip_to_embedded_and_lossless(self):
        with tempfile.TemporaryDirectory() as root:
            ops, game = Path(root) / "ops", Path(root) / "game"
            (ops / "assets").mkdir(parents=True)
            (game / "play").mkdir(parents=True)
            image = Image.new("RGBA", (4, 2), (15, 55, 155, 188))
            png, webp = encode(image, "PNG"), encode(image, "WEBP")
            with zipfile.ZipFile(ops / "assets/group.zip", "w") as archive:
                archive.writestr("frame.png", png)
                archive.writestr("frame.webp", webp)
                archive.writestr("sound.mp3", b"sound")
                archive.writestr("missing.png", b"")
                archive.writestr("preview.html", b'"data:image/png;base64,' + base64.b64encode(png) + b'"')
            (game / "play/empty.js").write_bytes(b"")
            (game / "alternate.png").write_bytes(png)
            (game / "play/demo.js").write_bytes(
                b'"data:image/webp;base64,' + base64.b64encode(webp) +
                b'";"data:audio/mpeg;base64,c291bmQ="')
            output = io.StringIO()

            def paths(folder):
                return sorted(f.relative_to(folder) for f in folder.rglob("*") if f.is_file())

            with patch.object(audit_play, "tracked", paths), contextlib.redirect_stdout(output):
                audit_play.main(ops, game)
            rows = {row["source"].split("!")[-1]: row for row in csv.DictReader(io.StringIO(output.getvalue()))}
            self.assertEqual(rows["missing.png"]["comparison"], "no exact match")
            self.assertEqual(rows["missing.png"]["role"], "empty")
            self.assertEqual(rows["preview.html#data-1.png"]["role"], "embedded candidate")
            self.assertEqual(rows["frame.png"]["comparison"], "play")
            self.assertEqual(rows["frame.png"]["play match"], "embedded pixels")
            self.assertIn("play/demo.js#data-", rows["frame.png"]["game paths"])
            self.assertEqual(rows["frame.webp"]["play match"], "embedded bytes")
            self.assertEqual(rows["sound.mp3"]["play match"], "embedded bytes")
