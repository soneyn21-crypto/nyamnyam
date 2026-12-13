"""Check the shipped manifest, including partial releases, without modifying the checkout."""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    folder = Path(temp)
    (folder / 'tests').mkdir()
    script = folder / 'tests/register-season-art.py'
    shutil.copyfile(root / 'tests' / script.name, script)
    shutil.copyfile(root / 'season-recipes.js', folder / 'season-recipes.js')
    manifest = folder / 'season-art.js'
    args = [sys.executable, str(script)]
    for base in (Path('.'), Path('art')):
        (folder / base).mkdir(exist_ok=True)
        for path in (root / base).glob('evo-hq-r08-*.webp'):
            (folder / base / path.name).symlink_to(path)
    subprocess.run(args, check=True)
    assert manifest.read_bytes() == (root / manifest.name).read_bytes(), 'Regenerate season-art.js'
    # Isolate the format check from the real catalog and use a known R08 sheet.
    (folder / 'season-recipes.js').write_text('const rows=[["cheese"],["missingTestSheet"] ];')
    subprocess.run(args, check=True)
    valid = manifest.read_text()
    assert '"cheese": "evo-hq-r08-cheese.webp"' in valid and 'missingTestSheet' not in valid
    bad = folder / 'evo-hq-r08-missingTestSheet.webp'
    assert not bad.is_symlink()
    bad.write_bytes(b'incomplete')
    result = subprocess.run(args, capture_output=True)
    assert result.returncode and manifest.read_text() == valid
    print('PASS partial, missing and corrupt sheets')
