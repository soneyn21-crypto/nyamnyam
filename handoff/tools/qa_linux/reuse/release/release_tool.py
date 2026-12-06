import argparse, hashlib, json, re, subprocess, sys, tempfile, zipfile
from pathlib import Path, PurePosixPath
from collections import Counter

KIT = Path(__file__).resolve().parent
ROOT = {'.nojekyll','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable.png','av.js','char.js','data.js','eq.js','game.js','home.js','sw.js','tb.js','ui.js'}
DIR = {'a','b','s','licenses'}
EXT = {'.png':'image','.webp':'image','.svg':'image','.jpg':'image','.jpeg':'image','.mp3':'audio','.ogg':'audio','.wav':'audio','.woff2':'font','.woff':'font','.ttf':'font','.otf':'font'}
APPROVED = {'자체 제작','상업적 사용 가능','조건부 사용'}
def sha(data): return hashlib.sha256(data).hexdigest()
def encode(o): return json.dumps(o,ensure_ascii=False,sort_keys=True,indent=2).encode('utf-8')
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def digest(files): return sha(encode({k:sha(v) for k,v in files.items()}))
def safe(name):
    p=PurePosixPath(name)
    return bool(p.parts and all(re.fullmatch(r'[A-Za-z0-9_.-]+', x) and x not in ('.','..') and not x.endswith('.') for x in p.parts) and p.as_posix()==name)
def snapshot(game):
    files={}; excluded=[]
    for p in sorted(game.rglob('*')):
        rel=p.relative_to(game)
        if rel.parts[0]=='.git' or p.is_dir(): continue
        k=rel.as_posix()
        if k in ROOT or (rel.parts[0] in DIR and len(rel.parts)>1 and (p.suffix.lower() in EXT or rel.parts[0]=='licenses' and p.suffix.lower() in {'.txt','.md'})):
            if not safe(k) or p.is_symlink() or not p.resolve().is_relative_to(game.resolve()): raise ValueError('배포 경로 확인 필요 '+k)
            files[k]=p.read_bytes()
        else: excluded.append(k)
    if not {'index.html','sw.js'} <= files.keys(): raise ValueError('index.html 또는 sw.js 없음')
    v=re.search(rb'nyamdef-(v[0-9]+[a-z]?(?:[-._][a-z0-9]+)*)(?=[\x27\x22])',files['sw.js'],re.I)
    if not v: raise ValueError('서비스 워커 버전을 확인할 수 없습니다')
    if len({p.casefold() for p in files})!=len(files): raise ValueError('대소문자만 다른 배포 경로')
    return files,excluded,v[1].decode()
def inventory(files,claims):
    seen={}
    for k,v in files.items():
        h=sha(v); group=EXT.get(PurePosixPath(k).suffix,'runtime')
        if k.startswith('s/bgm_'): group='bgm'
        c=claims.get(k,{})
        status=c.get('status')
        proven=(status in APPROVED and c.get('sha256')==h and bool(str(c.get('source') or '').strip()) and bool(str(c.get('evidence') or '').strip()))
        if status=='조건부 사용':
            n=c.get('notice','')
            proven=proven and n.startswith('licenses/') and n in files and sha(files[n])==c.get('noticeSha256') and bool(c.get('condition'))
        row={'path':k,'category':group,'sha256':h,'bytes':len(v),'status':status if proven else '권리 미확인','claim':c,'duplicateOf':seen.get(h)}
        seen.setdefault(h,k)
        yield row
def zipped(p, members):
    p.parent.mkdir(parents=True,exist_ok=True)
    output=p.open('xb')
    try:
        with output, zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as z:
            for k,v in members.items(): z.writestr(k,v)
    except Exception:
        p.unlink(missing_ok=True)
        raise
def verify(p):
    with zipfile.ZipFile(p) as z:
        names=z.namelist()
        if len({n.casefold() for n in names})!=len(names) or not all(map(safe,names)): raise ValueError('ZIP 경로 오류')
        m=json.loads(z.read('manifest.json'))
        files={k:z.read('payload/'+k) for k in m['files']}
        if set(names)!={'manifest.json',*('payload/'+k for k in files)}: raise ValueError('ZIP 구성 오류')
        if m['files']!={k:sha(v) for k,v in files.items()} or digest(files)!=m['fingerprint']: raise ValueError('해시 오류')
        if m['kind']=='release':
            if m['version'] is None: raise ValueError('버전 없음')
        elif m['kind']=='rollback':
            if not isinstance(m['remove'],list) or not all(map(safe,m['remove'])): raise ValueError('복구 목록 오류')
        else: raise ValueError('ZIP 유형 오류')
    return m,files
def differences(old,new):
    return {'added':sorted(new.keys()-old.keys()),'removed':sorted(old.keys()-new.keys()),'changed':sorted(k for k in old.keys()&new.keys() if old[k]!=new[k])}
def make_package(path, files, metadata):
    manifest={**metadata,'fingerprint':digest(files),'files':{k:sha(v) for k,v in files.items()}}
    zipped(path,{'manifest.json':encode(manifest),**{'payload/'+k:v for k,v in files.items()}})
    verify(path)
def qa_errors(results, version):
    errors=[]
    if results.get('version')!=version or results.get('mode')!='반복 출시 회귀': errors.append('버전 또는 전체 회귀 모드 불일치')
    rows=results.get('rows',[])
    if not rows or any(r.get('status')=='fail' for r in rows): errors.append('회귀 실패 또는 결과 없음')
    scenarios=results.get('scenarios',[])
    expected={(p,s) for p in ('low','mid','high') for s in (1,2,3)}
    if len(scenarios)!=9 or {(s['profile'],s['speed']) for s in scenarios}!=expected or any(s['frames']['wallSeconds']<44 for s in scenarios): errors.append('9개 전투 시나리오 또는 측정 시간 미달')
    return errors
def outside(game,path):
    if path.resolve().is_relative_to(game.resolve()): raise ValueError('출력은 게임 폴더 밖에 지정하세요')
def main():
    a=argparse.ArgumentParser()
    a.add_argument('command',choices=['audit','qa','build','verify','diff','check-rollback'])
    a.add_argument('--game',type=Path); a.add_argument('--claims',type=Path); a.add_argument('--report',type=Path)
    a.add_argument('--output',type=Path); a.add_argument('--previous',type=Path); a.add_argument('--runner',type=Path,default=KIT/'mobile-runner'/'run.cjs')
    a.add_argument('--smoke',action='store_true'); a.add_argument('--rollback',type=Path)
    a.add_argument('--expect-board',choices=['20','24','30'])
    x=a.parse_args()
    if x.command in ('verify','diff','check-rollback'):
        m,files=verify(x.output)
        if x.command=='verify': print(m['kind'],m['version'],len(files),m['fingerprint']); return
        prior,old=verify(x.previous)
        if x.command=='diff': print(encode(differences(old,files)).decode()); return
        r,restore=verify(x.rollback)
        if r['kind']!='rollback' or r['from']!=m['fingerprint'] or r['to']!=prior['fingerprint']: raise ValueError('복구 대상 불일치')
        restored={k:v for k,v in files.items() if k not in r['remove']};restored.update(restore)
        if restored!=old: raise ValueError('복구 검증 실패')
        print('복구 바이트 일치',len(restored)); return
    outside(x.game,x.output)
    files,excluded,version=snapshot(x.game)
    if x.command=='qa':
        if not x.runner.is_file(): raise ValueError('기존 회귀 도구의 run.cjs 경로를 지정하세요')
        x.output.mkdir(parents=True,exist_ok=False)
        args=[sys.executable] # Runner is the unchanged Node tool.
        with tempfile.TemporaryDirectory(prefix='game-stage-',dir=x.output.resolve()) as staged:
            stage=Path(staged)
            for key,data in files.items():
                target=stage/key
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(data)
            args=['node',str(x.runner.resolve()),'--target',str(stage),'--expected',version,'--output',str(x.output.resolve())]
            if x.smoke: args.append('--smoke')
            if x.expect_board: args+=['--expect-board',x.expect_board]
            result=subprocess.run(args)
            if digest(snapshot(stage)[0])!=digest(files): raise ValueError('회귀 스테이징 파일이 변경되었습니다')
        records=list(x.output.glob('*/results.json'))
        if len(records)!=1 or digest(snapshot(x.game)[0])!=digest(files): raise ValueError('결과가 없거나 실행 중 게임 파일이 변경되었습니다')
        evidence=records[0]; err=qa_errors(read(evidence),version)
        if result.returncode: err.append('회귀 실행 실패')
        (x.output/'release-qa.json').write_bytes(encode({'version':version,'fingerprint':digest(files),'expectedBoard':x.expect_board,'evidence':evidence.relative_to(x.output).as_posix(),'evidenceSha256':sha(evidence.read_bytes()),'errors':err}))
        return 1 if err else 0
    rows=list(inventory(files,read(x.claims) if x.claims else {}))
    missing=[r['path'] for r in rows if r['status']=='권리 미확인']
    if x.command=='audit':
        x.output.parent.mkdir(parents=True,exist_ok=True)
        x.output.write_bytes(encode({'version':version,'fingerprint':digest(files),'counts':dict(Counter(r['category'] for r in rows)),'rights':dict(Counter(r['status'] for r in rows)),'files':rows,'excluded':excluded}))
        print(version,len(rows),'권리 미확인',len(missing));return
    if missing: raise ValueError(f'권리 미확인 {len(missing)}건 · audit 실행')
    att=read(x.report)
    ev=(x.report.parent/att['evidence']).resolve()
    if not ev.is_relative_to(x.report.parent.resolve()) or att['fingerprint']!=digest(files) or att['version']!=version or att['errors'] or sha(ev.read_bytes())!=att['evidenceSha256'] or qa_errors(read(ev),version): raise ValueError('현재 파일과 일치하는 통과 회귀 결과가 필요합니다')
    changes=None
    if x.previous:
        pm,old=verify(x.previous)
        if pm['kind']!='release' or pm['version']==version: raise ValueError('이전 배포 버전을 확인하세요')
        changes=differences(old,files)
        if x.output.with_suffix('.rollback.zip').exists(): raise ValueError('복구 출력이 이미 있습니다')
    make_package(x.output,files,{'kind':'release','version':version,'changes':changes,'rights':rows,'qaSha256':att['evidenceSha256']})
    if changes is not None:
        make_package(x.output.with_suffix('.rollback.zip'),{k:old[k] for k in changes['removed']+changes['changed']},{'kind':'rollback','version':pm['version'],'from':digest(files),'to':digest(old),'remove':changes['added']})
if __name__=='__main__':
    try: sys.exit(main())
    except (ValueError,OSError,KeyError,TypeError,AttributeError,zipfile.BadZipFile) as e:
        print('차단',e,file=sys.stderr);sys.exit(2)



