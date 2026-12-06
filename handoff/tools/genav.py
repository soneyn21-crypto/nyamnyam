import hashlib,os,json,sys
root=sys.argv[1];m={}
for d in ('a','s','b'):
    for f in sorted(os.listdir(os.path.join(root,d))):
        p=os.path.join(root,d,f)
        if os.path.isfile(p):m[d+'/'+f]=hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
open(os.path.join(root,'av.js'),'w').write('window.AV='+json.dumps(m,separators=(',',':'))+';\n')
