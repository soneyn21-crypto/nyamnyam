"""Check displayed version and hash the local or published play entry dependencies."""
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

    def add(self, url):
        if url.startswith('data:'):
            return
        if not re.fullmatch(r'[A-Za-z0-9_-]+\.[A-Za-z0-9]+(?:\?v=[A-Za-z0-9_.-]+)?', url):
            raise ValueError(f'unexpected play asset URL {url[:100]}')
        name = url.partition('?')[0]
        if self.files.setdefault(name, url) != url:
            raise ValueError(f'conflicting URLs for {name}')

    def handle_starttag(self, tag, attrs):
        key = {'script':'src', 'link':'href', 'img':'src'}.get(tag)
        url = dict(attrs).get(key)
        if url:
            self.add(url)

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
    if refs.files.get('install.js') != 'install.js?v='+build:
        raise ValueError(f'update script does not match {build}')
    # These optional scripts are added dynamically before the template is run.
    loader = re.findall(r"const extra=\[('[a-z]+'(?:,'[a-z]+')*)\]\.map\(name=>\{\s*"
                        r"const script=document.createElement\('script'\);script.src='pantry-'\+name\+'\.js\?v=([\w.-]+)'",html)
    if len(loader) != 1:
        raise ValueError('review ingredient deck loader')
    names, version = loader[0]
    for name in re.findall(r"'([a-z]+)'",names):
        refs.add(f'pantry-{name}.js?v={version}')
    required = {'stages.js','motion-bank.js','pantry-engine.js','pantry-bridge.js',
                'pantry-ui.js','pantry-icons.js','pantry-data.js','save-recovery.js'}
    if not required.issubset(refs.files):
        raise ValueError(f'missing entry dependencies: {required-refs.files.keys()}')
    return build, refs.files


def fetch(url):
    return subprocess.check_output(['curl','-fsS','--retry','2','--max-time','20',PUBLIC+url])


def audit(root, live=False):
    folder = root / 'play'
    build, files = parse((folder/'index.html').read_text())
    files['index.html'] = ''
    files['motions/ASSET_MANIFEST.json'] = 'motions/ASSET_MANIFEST.json'

    def compare(item):
        name,url = item
        path = folder / name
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
