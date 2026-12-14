"""Check displayed version and hash the local or published play entry dependencies."""
from io import BytesIO
from PIL import Image
if __package__:
    from . import gemini_register as register
else:
    import gemini_register as register
import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor

PUBLIC = 'https://soneyn21-crypto.github.io/nyamnyam/play/'


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = {}
        self.labels = []

    def add(self, url, *, image=False):
        if url.startswith('data:'):
            return
        ui_image = image and re.fullmatch(r'art/ui/[A-Za-z0-9_-]+\.webp', url)
        if not ui_image and not re.fullmatch(r'[A-Za-z0-9_-]+\.[A-Za-z0-9]+(?:\?v=[A-Za-z0-9_.-]+)?', url):
            raise ValueError(f'unexpected play asset URL {url[:100]}')
        name = url.partition('?')[0]
        if self.files.setdefault(name, url) != url:
            raise ValueError(f'conflicting URLs for {name}')

    def handle_starttag(self, tag, attrs):
        key = {'script':'src', 'link':'href', 'img':'src'}.get(tag)
        url = dict(attrs).get(key)
        if url:
            self.add(url, image=tag == 'img')

    def handle_data(self, data):
        match = re.fullmatch(r'LAB (\d+) · R(\d+) · s(\d+)', data.strip())
        if match:
            self.labels.append(match.groups())


def parse(html):
    refs = References()
    refs.feed(html)
    refs.close()
    if len(refs.labels) != 2 or len(set(refs.labels)) != 1:
        raise ValueError(f'boot and header build labels disagree: {refs.labels}')
    lab, release, patch = refs.labels[0]
    build = f'{lab}-r{release}-play-s{patch}'
    # A cache-busting suffix (install.js?v=<build>-<tag>) is allowed; the build part must match the labels.
    if not re.fullmatch(re.escape('install.js?v='+build)+r'(?:-[\w.-]+)?', refs.files.get('install.js') or ''):
        raise ValueError(f'update script does not match {build}')
    # These optional scripts are added dynamically before the template is run.
    loader = re.findall(r"const extra=\[('[a-z]+'(?:,'[a-z]+')*)\]\.map\(name=>\{\s*"
                        r"const script=document.createElement\('script'\);script.src='pantry-'\+name\+'\.js\?v=([\w.-]+)'",html)
    if len(loader) != 1:
        raise ValueError('review ingredient deck loader')
    names, version = loader[0]
    for name in re.findall(r"'([a-z]+)'",names):
        url = f'pantry-{name}.js?v={version}'
        # The optional deck and the normal catalog load different icon URLs.
        if name == 'icons' and 'pantry-icons.js' in refs.files:
            refs.files[url] = url
        else:
            refs.add(url)
    required = {'stages.js','motion-bank.js','pantry-engine.js','pantry-bridge.js',
                'pantry-ui.js','pantry-icons.js','pantry-data.js','save-recovery.js'}
    if not required.issubset(refs.files):
        raise ValueError(f'missing entry dependencies: {required-refs.files.keys()}')
    return build, refs.files


def fetch(url):
    return subprocess.check_output(['curl','-fsS','--retry','2','--max-time','20',PUBLIC+url])


def motion_files(root):
    """Use the selected branch's game IDs and the runtime's exact WebP URLs."""
    folder=root/'play'/'motions'
    path=folder/'ASSET_MANIFEST.json'
    if not path.resolve().is_relative_to((root/'play').resolve()):
        raise ValueError('outside play')
    data=json.loads(path.read_text(),object_pairs_hook=register.culinary_import.unique)
    if data.get('version')!=1 or not isinstance(data.get('clips'),list) or not data['clips']:
        raise ValueError('invalid motion manifest')
    ids=register.registry(True,root)
    actions={}
    files={}
    for c in data['clips']:
        key=(c['characterId'],c['attackId'],c['skillId'])
        rows=actions.setdefault(key,[])
        if rows and any(c[k]!=rows[0][k] for k in ('required','revision')):
            raise ValueError('inconsistent motion action')
        rows.append(c)
        src=c['src']
        if not re.fullmatch(r'[A-Za-z0-9_-]+\.webp',src) or not re.fullmatch('[a-f0-9]{64}',c['sha256']):
            raise ValueError('invalid motion source')
        size,count=c['frameSize'],c['frames']
        if not (type(size)==type(count)==type(c['hitFrame'])==type(c['releaseFrame'])==int
                and 16<=size<=512 and 1<=count<=32 and count*size<=16383
                and 0<=c['releaseFrame']<=c['hitFrame']<count
                and type(c['fps']) in (int,float) and 1<=c['fps']<=60
                and isinstance(c['pivot'],list) and len(c['pivot'])==2
                and all(type(v) in (float,int) and 0<=v<=1 for v in c['pivot'])):
            raise ValueError('invalid motion timing or dimensions')
        strip=folder/src
        if not strip.resolve().is_relative_to(folder.resolve()):
            raise ValueError('outside motions')
        raw=strip.read_bytes()
        if hashlib.sha256(raw).hexdigest()!=c['sha256']:
            raise ValueError('motion checksum '+src)
        with Image.open(BytesIO(raw)) as im:
            if im.format!='WEBP' or im.size!=(size*count,size) or im.is_animated:
                raise ValueError('motion dimensions '+src)
            im.load()
        name='motions/'+src
        files[name]=name+'?v='+c['sha256']
    for rows in actions.values():
        register.check_action(dict(rows[0],clips=rows),ids)
    return files


def audit(root, live=False):
    folder = root / 'play'
    build, files = parse((folder/'index.html').read_text())
    files['index.html'] = ''
    files['motions/ASSET_MANIFEST.json'] = 'motions/ASSET_MANIFEST.json'

    files.update(motion_files(root))

    def compare(item):
        name,url = item
        path = folder / name.partition('?')[0]
        if not path.resolve().is_relative_to(folder.resolve()):
            raise ValueError(name)
        local = path.read_bytes()
        if not local or (live and fetch(url) != local):
            raise ValueError(f'empty or mismatched asset: {name}')
        return (url or 'index.html', hashlib.sha256(local).hexdigest())

    with ThreadPoolExecutor(max_workers=4) as pool:
        hashes = dict(pool.map(compare, sorted(files.items())))
    return dict(build=build,live=live,sha256=hashes)


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    cli.add_argument('--live',action='store_true',help='compare to the canonical GitHub Pages URL')
    args=cli.parse_args()
    print(json.dumps(audit(args.root,args.live),indent=2))
