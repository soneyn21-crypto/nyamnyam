"""Offline fixtures in temporary storage. No artwork or approval registry is modified."""
from contextlib import redirect_stderr
from io import StringIO
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from PIL import Image, ImageDraw
from tools.raw_actor_sheet import main


class RawSheetTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root/'original.png'
        self.output = self.root/'candidate'
        sheet = Image.new('RGB', (48,32), 'white')
        draw = ImageDraw.Draw(sheet)
        for row in range(2):
            for i in range(3):
                x, y = 16*i+4+i, row*16+5-i
                draw.rectangle((x-2,y-2,x+2,y+3),fill=['blue','green'][row])
                draw.point((x,y),fill='white')
                draw.line((x+2,y-1,x+3+i,y-i),fill='black')
        sheet.save(self.source)
        self.original = self.source.read_bytes()

    def tool(self, *args):
        return main([str(self.source),str(self.output),'--grid','3','2','--size','64',*args])

    def invalid(self, *args):
        with redirect_stderr(StringIO()), self.assertRaises(SystemExit):
            self.tool(*args)
        self.assertFalse(self.output.exists())

    def test_stage_only_reviewed(self):
        from tools.stage_raw_build import checked,stage
        self.tool('--ids','raw0','raw1','--key','white')
        rows=checked(self.output)
        source=self.root/'play'
        source.mkdir()
        original='const approvedBattleArt={raw:{},illustrations:[],frames:[]};'
        (source/'index.html').write_text(original)
        out=self.root/'build/play'
        with self.assertRaises(ValueError):
            stage(source,out,rows,{'raw0':rows['raw1'][0]})
        stage(source,out,rows,{'raw0':rows['raw0'][0]})
        self.assertTrue((out/'art/raw/raw0.webp').exists())
        self.assertFalse((out/'art/raw/raw1.webp').exists())
        self.assertIn('raw0.webp',(out/'index.html').read_text())
        self.assertEqual((source/'index.html').read_text(),original)
        with self.assertRaises(ValueError):
            stage(out,self.root/'next',rows,{'raw0':rows['raw0'][0]})

    def test_rows_preserve_input_and_align_feet(self):
        manifest = self.tool('--ids','raw0','raw1','--key','white')
        self.assertEqual(self.source.read_bytes(), self.original)
        self.assertEqual(manifest, json.loads((self.output/'manifest.json').read_text()))
        for actor in ('raw0','raw1'):
            spec = manifest[actor]
            self.assertEqual(spec, dict(src=f'art/raw/{actor}.webp',frames=3,hit=1,ms=100))
            review = self.output/'review'/actor
            details = json.loads((review/'frames.json').read_text())
            self.assertEqual(details['approval'],'manual_review')
            x,y = details['pivot']
            with Image.open(review/'preview.gif') as gif, Image.open(self.output/spec['src']) as strip:
                self.assertEqual(strip.size,(192,64))
                self.assertEqual(gif.n_frames,3)
                for i in range(3):
                    gif.seek(i)
                    self.assertEqual(gif.info['duration'],100)
                    frame=strip.crop((i*64,0,(i+1)*64,64))
                    self.assertEqual(frame.getpixel((0,0))[3],0)
                    self.assertTrue(any(color==(255,255,255,255) for _,color in frame.getcolors()))
                    self.assertEqual(frame.getchannel('A').getbbox()[3],y)
                    self.assertEqual(frame.getpixel((x,y-1))[3],255)
                    with Image.open(review/f'frame_{i:03d}.png') as png:
                        self.assertEqual(frame.tobytes(),png.tobytes())
        with redirect_stderr(StringIO()), self.assertRaises(SystemExit):
            self.tool('--ids','raw0','raw1','--key','white')
        self.assertEqual(self.source.read_bytes(),self.original)

    def test_mapping_and_lab_gate(self):
        spec = self.root/'order.json'
        spec.write_text('{"raw25":[1,2,0]}')
        self.invalid('--layout',str(spec),'--key','#ffffff')
        manifest = self.tool('--layout',str(spec),'--key','white','--lab','--hit','2','--ms','80')
        self.assertEqual(manifest['raw25'],dict(src='art/raw/raw25.webp',frames=3,hit=2,ms=80))
        details=json.loads((self.output/'review/raw25/frames.json').read_text())
        self.assertEqual(details['name'],'전복')
        self.assertEqual(details['cells'],[1,2,0])

    def test_static_has_no_attack(self):
        self.source = self.root/'single.png'
        frame = Image.new('RGBA',(16,16))
        ImageDraw.Draw(frame).rectangle((4,4,11,11),fill='blue')
        frame.save(self.source)
        manifest=self.tool('--grid','1','1','--ids','raw17')
        self.assertEqual(manifest['raw17']['hit'],0)
        details=json.loads((self.output/'review/raw17/frames.json').read_text())
        self.assertEqual(details['motion_review'],'still_only')

    def test_bad_layout_and_opaque_cells(self):
        self.invalid('--ids','raw0','raw1')
        self.invalid('--ids','raw0','raw0','--key','white')
        self.invalid('--ids','raw0','../raw1','--key','white')
        self.invalid('--ids','raw0','raw1','--key','white','--hit','3')
        self.invalid('--ids','raw0','raw1','--key','white','--ms','9')
        self.invalid('--ids','raw0','raw1','--key','white','--ms','1001')
        self.invalid('--ids','raw0','raw1','--key','white','--grid','5','2')
        spec = self.root/'order.json'
        for text in ('{"raw0":[0,1],"raw0":[2]}','{"raw0":[1,1]}','{"raw0":[6]}',
                     '{"raw30":[2]}','{"raw0":[0,1],"raw1":[1,2]}'):
            spec.write_text(text)
            self.invalid('--layout',str(spec),'--key','white','--lab')

    def test_empty_or_identical_poses_reject_batch(self):
        with Image.open(self.source) as source:
            sheet=source.copy()
        for fill in ('white', sheet.crop((0,16,16,32))):
            sheet.paste(fill,(32,16,48,32))
            sheet.save(self.source)
            self.invalid('--ids','raw0','raw1','--key','white')


if __name__=='__main__':
    unittest.main()
