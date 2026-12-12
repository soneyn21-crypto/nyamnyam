from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import stat
import unittest
from unittest.mock import patch
from zipfile import ZipFile, ZipInfo

from PIL import Image
if __package__:
    from . import art_intake as tool
else:
    import art_intake as tool


def png(level):
    stream=BytesIO()
    image=Image.new("RGBA",(12,15),(255,255,255,0))
    image.putpixel((1,1),(255,255,255,255))
    image.save(stream,format="PNG",compress_level=level)
    return stream.getvalue()


class TestIntake(unittest.TestCase):
    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.package=self.root/"handoff.zip"
        self.repo=self.root/"play"
        self.repo.mkdir()
        (self.repo/"original.png").write_bytes(png(0))

    def write(self,extra=(),manifest=None):
        with ZipFile(self.package,"w") as z:
            z.writestr("draft/README.md","대표 납품")
            z.writestr("draft/MANIFEST.json",json.dumps(manifest or {}))
            for k,v in extra:
                z.writestr(k,v)

    def test_inventory(self):
        self.write([("draft/a.png",png(0)),("draft/b.png",png(9)),("draft/c.png",png(0)),
                    ("draft/approved.png",b"bad")],{"assets":[
                    {"path":"a.png","id":"gJelly","status":"approved"},
                    {"path":"b.png","status":"candidate","sha256":"wrong"},
                    {"path":"c.png","status":"temp"},"missing.png"]})
        before=self.package.read_bytes()
        report=tool.inspect(self.package,[self.repo])
        self.assertEqual(before,self.package.read_bytes())
        self.assertFalse((self.root/"draft").exists())
        self.assertEqual(report["readme"],"대표 납품")
        self.assertEqual(report["missingDeclaredPaths"],["missing.png"])
        self.assertEqual(report["declaredCounts"],dict(approved=1,candidate=1,temporary=1,unknown=1))
        a,bad,b,c=report["images"]
        self.assertIn("review",bad)
        self.assertFalse(b["shaMatches"])
        self.assertTrue(a["sha256Matches"])
        self.assertFalse(b["sha256Matches"])
        self.assertEqual(a["rgbaSha256Matches"],b["rgbaSha256Matches"])
        self.assertEqual((a["width"],a["height"],a["alphaChannel"],a["alphaRange"]),(12,15,True,[0,255]))
        self.assertFalse(a["verifiedApproval"])
        self.assertEqual(a["runtime"],"unknown")
        self.assertCountEqual([len(x["paths"]) for x in report["duplicates"]],[2,3])

    def test_reject_unsafe_archives(self):
        special=ZipInfo("link.png")
        special.external_attr=(stat.S_IFLNK|0o777)<<16
        for paths in [("../x",),("x/../y",),("C:\\x",),("/root",),("a","A"),(special,)]:
            with self.subTest(paths=paths):
                self.write([(p,b"x") for p in paths])
                with self.assertRaises(ValueError):
                    tool.inspect(self.package)
        self.write()
        with patch.object(tool,"MAX_TOTAL",1),self.assertRaises(ValueError):
            tool.inspect(self.package)

    def test_documents_first(self):
        with ZipFile(self.package,"w") as z:
            z.writestr("a.png",b"bad")
        with patch.object(tool,"image_info",side_effect=AssertionError()),self.assertRaises(ValueError):
            tool.inspect(self.package)
        self.write([("a.png",png(0))])
        with patch.object(tool,"MAX_PIXELS",10):
            self.assertEqual(tool.inspect(self.package)["images"][0]["review"],"pixel limit")


if __name__=="__main__":
    unittest.main()
