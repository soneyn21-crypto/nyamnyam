# 실험판 폴더 만들기: dst/beta/ 에 js 복사 + index.html 수정 (자산은 ../a/ 등 원본 공유, av.js도 원본 것 사용)
import sys,os,shutil,re
src,dst=sys.argv[1],sys.argv[2]
b=os.path.join(dst,'beta');os.makedirs(b,exist_ok=True)
for f in ['ui.js','save.js','data.js','eq.js','game.js','home.js','tb.js','char.js','forge.js','ufx.js','ult_registry.js','ult_remaster.js','ult_adapter.js','ult_six_registry.js','ult_six.js','fin_core.js','hall.js','grow.js','sec_save.js']:shutil.copy(os.path.join(src,f),b)
h=open(os.path.join(src,'index.html'),encoding='utf-8').read()
h=h.replace('url(a/','url(../a/')
h=h.replace('<script src="av.js"></script>','<script>window.SAVE_NS="b";window.ASSET_BASE="../";</script>\n<script src="../av.js"></script>',1)
h=h.replace('<link rel="manifest"','<link rel="x-manifest-off"')
h=re.sub(r'<title>[^<]*</title>','<title>냠냠디펜스 실험판</title>',h,1)
h=h.replace('</style>','#betabadge{position:fixed;right:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);z-index:998;background:#a35cff;color:#fff;font:12px Jua,sans-serif;padding:3px 8px;border-radius:10px;pointer-events:none;opacity:.85}\n</style>',1)
h=h.replace('<body>','<body>\n<div id="betabadge">실험판 · 원래 저장과 분리</div>',1)
open(os.path.join(b,'index.html'),'w',encoding='utf-8').write(h)
print('beta ok',os.listdir(b))
# v105: 실험판 전용 승인 에셋(manifest의 approved_sha256과 일치하고, 공개 원본이 original_sha256과 일치할 때만) → beta/a/ + AOVR
import json,hashlib
EA='/home/claude/exp_assets';mf=os.path.join(EA,'manifest.json')
if os.path.exists(mf) and not os.environ.get('NO_EXP_ASSETS'):
    H=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()
    m=json.load(open(mf));ov={};bad=[]
    os.makedirs(os.path.join(b,'a'),exist_ok=True)
    for f in m['files']:
        gp=f['game_path'];newp=os.path.join(EA,gp);orig=os.path.join(dst,gp)
        if not(os.path.exists(newp) and H(newp)==f['approved_sha256'] and os.path.exists(orig) and H(orig)==f['original_sha256']):bad.append(gp);continue
        shutil.copy(newp,os.path.join(b,gp));ov[gp]=gp+'?'+f['approved_sha256'][:8]
    for x in os.listdir(os.path.join(b,'a')):
        if 'a/'+x not in ov:os.remove(os.path.join(b,'a',x))
    h=open(os.path.join(b,'index.html'),encoding='utf-8').read()
    h=h.replace('<script src="../av.js"></script>','<script src="../av.js"></script>\n<script>window.AOVR='+json.dumps(ov)+';</script>',1)
    open(os.path.join(b,'index.html'),'w',encoding='utf-8').write(h)
    print('exp assets',len(ov),'mismatch',bad)
# v105b: 거대 신수 독립 실험판 복사
gs=os.path.join(src,'giant')
if os.path.isdir(gs):
    os.makedirs(os.path.join(b,'giant'),exist_ok=True);shutil.copy(os.path.join(gs,'index.html'),os.path.join(b,'giant','index.html'));print('giant ok')
# v105c: Codex 그래픽 1차(등급 문양·마법진·몬스터 효과·아이콘) — 실험판 전용 beta/gfx/, 공개판 a/는 건드리지 않음
gx=os.path.join(src,'gfx')
if os.path.isdir(gx):
    import hashlib as _h
    od=os.path.join(b,'gfx');os.makedirs(od,exist_ok=True);gv={}
    for x in sorted(os.listdir(gx)):
        if x.endswith('.webp'):shutil.copy(os.path.join(gx,x),od);gv['a/'+x]='gfx/'+x+'?'+_h.sha256(open(os.path.join(gx,x),'rb').read()).hexdigest()[:8]
    sx=os.path.join(src,'snd_rm')
    if os.path.isdir(sx):
        sd=os.path.join(b,'snd_rm');os.makedirs(sd,exist_ok=True)
        for x in sorted(os.listdir(sx)):
            if x.endswith('.mp3'):shutil.copy(os.path.join(sx,x),sd);gv['s/'+x]='snd_rm/'+x+'?'+_h.sha256(open(os.path.join(sx,x),'rb').read()).hexdigest()[:8]
    h=open(os.path.join(b,'index.html'),encoding='utf-8').read()
    h=h.replace('<script src="ui.js"></script>','<script>window.AOVR=Object.assign(window.AOVR||{},'+json.dumps(gv)+');</script>\n<script src="ui.js"></script>',1)
    open(os.path.join(b,'index.html'),'w',encoding='utf-8').write(h);print('gfx',len(gv))
