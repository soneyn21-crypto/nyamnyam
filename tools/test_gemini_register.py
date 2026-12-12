"""Private synthetic fixtures only. No generated sample is shipped."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from PIL import Image, ImageDraw

if __package__:
    from . import gemini_register as tool
else:
    import gemini_register as tool


class RegisterTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        ids=tool.registry()
        cls.mock=patch.object(tool,'registry',return_value=ids)
        cls.mock.start()
        cls.addClassCleanup(cls.mock.stop)

    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        folder=Path(tmp.name)
        self.root=folder/'originals'
        self.root.mkdir()
        self.ledger=folder/'ledger.json'
        self.output=folder/'new'
        self.source=self.root/'Gemini_Generated_Image_ABC.png'
        self.image=Image.new('RGB',(98,65),'white')
        draw=ImageDraw.Draw(self.image)
        for i in range(6):
            x,y=round(i%3*98/3)+9,round(i//3*65/2)+9
            draw.rectangle((x,y,x+9+i,y+12),fill=(100+i*10,48,99))
            draw.rectangle((x+2,y+3,x+4,y+5),fill='white')
        self.image.save(self.source)
        self.body=dict(component='body',source=self.source.name,grid=[3,2],range=[0,2],
                       fps=10,pivot=[.5,.95],releaseFrame=1,hitFrame=2,background='white')
        self.fx=dict(self.body,component='impact',range=[3,5],pivot=[.5,.5])
        self.action=dict(characterId='raw1',attackId='basic',skillId='',revision=1,
                         required=['body','impact'],clips=[self.body,self.fx])
        self.data=dict(version=1,actions=[self.action])

    def split_fixture(self):
        self.action.update(required=['body'],clips=[self.body])
        for k in ('source','grid','range','background'):
            del self.body[k]
        self.body.update(frameCount=6,releaseFrame=3,hitFrame=4,segments=[])
        for i,y in enumerate((0,32)):
            name=f'part-{i}.png'
            self.image.crop((0,y,98,32 if i==0 else 65)).save(self.root/name)
            self.body['segments'].append(dict(source=name,grid=[3,1],range=[0,2],background='white'))

    def test_two_originals_one_clip(self):
        self.split_fixture()
        c=self.run_tool()['clips'][0]
        self.assertEqual((c['frames'],c['hitFrame']),(6,4))
        for part in c['segments']:
            self.assertEqual(part['sourceSha256'],hashlib.sha256((self.root/part['source']).read_bytes()).hexdigest())
        with Image.open(self.output/c['src']) as strip:
            self.assertEqual(strip.size,(384,64))

    def test_split_count(self):
        self.split_fixture()
        self.body['frameCount']=10
        self.fails('Frame count mismatch')

    def test_split_ambiguous(self):
        self.split_fixture()
        self.body['source']=self.source.name
        self.fails('Ambiguous')

    def run_tool(self):
        self.ledger.write_text(json.dumps(self.data))
        return tool.register(self.ledger,self.root,self.output,64)

    def fails(self,why):
        with self.assertRaisesRegex(ValueError,why):
            self.run_tool()
        self.assertFalse(self.output.exists())

    def test_compound_sheet_rounds_boundaries_and_preserves_original(self):
        original=self.source.read_bytes()
        self.run_tool()
        result=json.loads((self.output/'ASSET_MANIFEST.json').read_text())
        self.assertEqual(result['version'],1)
        self.assertEqual(len(result['clips']),2)
        body,fx=result['clips']
        self.assertEqual(body['boxes'],[[0,0,33,32],[33,0,65,32],[65,0,98,32]])
        self.assertEqual(fx['boxes'][-1],[65,32,98,65])
        self.assertEqual(body['sourceSha256'],hashlib.sha256(original).hexdigest())
        self.assertEqual(body['src'],'raw1-basic-body.webp')
        self.assertEqual(body['frames'],3)
        for clip in result['clips']:
            path=self.output/clip['src']
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(),clip['sha256'])
            with Image.open(path) as strip:
                self.assertEqual(strip.size,(192,64))
                self.assertEqual(strip.getpixel((0,0))[3],0)
                self.assertTrue(any(color==(255,255,255,255) for _,color in strip.getcolors()))
                if clip is body:
                    for i in range(3):
                        frame=strip.crop((64*i,0,64*(i+1),64))
                        self.assertEqual(frame.getbbox()[3],61)
        with self.assertRaisesRegex(ValueError,'new directory'):
            self.run_tool()
        self.assertEqual(self.source.read_bytes(),original)

    def test_transparent_skill(self):
        self.action.update(characterId='ex04',attackId='skill',skillId='burn')
        self.image=tool.sprite_pipeline.clean(self.image.convert('RGBA'),(255,255,255),0,1,False)
        self.image.save(self.source)
        for clip in self.action['clips']:
            clip.pop('background')
        self.assertEqual(self.run_tool()['clips'][0]['src'],'ex04-skill-burn-body.webp')

    def test_existing_guardian_sheet(self):
        self.action.update(characterId='gTiger')
        sheet=self.root/'guardian-actions.webp'
        self.image.save(sheet,lossless=True)
        for clip in self.action['clips']:
            clip['source']=sheet.name
        self.assertEqual(self.run_tool()['clips'][1]['src'],'gTiger-basic-impact.webp')

    def test_action_pairing(self):
        self.action.update(characterId='ex04',attackId='basic',skillId='burn')
        self.fails('attackId')
        self.action.update(attackId='skill',skillId='')
        self.fails('attackId')

    def test_invalid_actions(self):
        for field,value,reason in [('characterId','raw999','characterId'),('skillId','chain','Skill'),
                                   ('revision',0,'revision'),('required',[],'required'),
                                   ('required',['body','projectile'],'Missing components'),
                                   ('clips',[self.body,self.body],'Duplicate')]:
            with self.subTest(field=field):
                old=self.action[field]
                self.action[field]=value
                self.fails(reason)
                self.action[field]=old
        self.data['actions'].append(self.action)
        self.fails('Duplicate action')

    def test_bad_frame_metadata(self):
        for field,value,reason in [('range',[1,6],'Range'),('fps',0,'fps'),('hitFrame',3,'timing'),
                                   ('releaseFrame',-1,'timing'),('sha256','bad','hash mismatch'),
                                   ('source','../'+self.source.name,'path'),('grid',[0,3],'Range'),
                                   ('pivot',[1,2],'pivot'),('resolution',[98,64],'Resolution')]:
            with self.subTest(field=field):
                old=dict(self.body)
                self.body[field]=value
                self.fails(reason)
                self.body.clear()
                self.body.update(old)
        self.fx['range']=[2,5]
        self.fails('Overlapping')

    def test_duplicate_and_missing_sources(self):
        twin=self.root/'Gemini_Generated_Image_DEF.png'
        self.fx['source']=twin.name
        with self.assertRaises(FileNotFoundError):
            self.run_tool()
        self.assertFalse(self.output.exists())
        twin.write_bytes(self.source.read_bytes())
        self.fails('Duplicate original')

    def test_background_and_crossing(self):
        draw=ImageDraw.Draw(self.image)
        draw.line((29,10,35,10),fill='red')
        self.image.save(self.source)
        self.fails('Cell crossing')
        draw.line((29,10,35,10),fill='white')
        for i in range(10):
            draw.point((2+i*2,2),fill='black')
        self.image.save(self.source)
        self.fails('Noisy')

    def test_revision_gate(self):
        self.body['frameCount']=4
        self.fails('Frame count')
        self.body['frameCount']=3
        before=self.run_tool()
        after=json.loads(json.dumps(before))
        tool.compare_revision(before,after)
        after['clips'][0]['fps']=12
        with self.assertRaisesRegex(ValueError,'Increment revision'):
            tool.compare_revision(before,after)
        after['clips'][0]['revision']=2
        tool.compare_revision(before,after)
        after['clips'].pop()
        with self.assertRaisesRegex(ValueError,'Missing prior component'):
            tool.compare_revision(before,after)

    def test_incremental_play_copy(self):
        from tools.stage_gemini import stage
        play=self.root.parent/'play'
        play.mkdir()
        self.output=play/'motions'
        self.run_tool()
        previous=(self.output/'ASSET_MANIFEST.json').read_bytes()
        self.action['characterId']='raw4'
        self.ledger.write_text(json.dumps(self.data))
        out=self.root.parent/'review'
        with self.assertRaisesRegex(ValueError,'Duplicate runtime'):
            stage(play,self.ledger,self.root,out,64)
        self.assertFalse(out.exists())
        self.image.point(lambda v: v if v==255 else v//2).save(self.source)
        result=stage(play,self.ledger,self.root,out,64)
        self.assertEqual(len(result['clips']),4)
        self.assertEqual(previous,(self.output/'ASSET_MANIFEST.json').read_bytes())
        self.assertTrue((out/'play/motions/raw1-basic-body.webp').exists())
        with Image.open(out/'review/raw4-basic-body.gif') as im:
            self.assertEqual(im.n_frames,3)

    def test_duplicate_frame(self):
        self.image.paste(self.image.crop((0,0,33,32)),(65,0))
        self.image.save(self.source)
        self.fails('Duplicate normalized')


if __name__=='__main__':
    unittest.main()
