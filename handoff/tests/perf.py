from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-precise-memory-info']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3)
    bytes_=[0];cnt=[0];errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    def fin(r):
        if '/a/' in r.url or '/b/' in r.url:
            try:bytes_[0]+=r.sizes()['responseBodySize'];cnt[0]+=1
            except:pass
    pg.on('requestfinished',fin)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_load_state('networkidle')
    boot=(cnt[0],round(bytes_[0]/1e6,1))
    pg.get_by_text('주형').last.click();pg.wait_for_timeout(20000)
    dec="()=>{let s=0,n=0;for(const k of Object.keys(IM)){const i=IM[k];if(i&&i.naturalWidth){s+=i.naturalWidth*i.naturalHeight*4;n++}else if(i&&i.width&&!i.naturalWidth){s+=i.width*i.height*4;n++}}return [n,Math.round(s/1e6)]}"
    home=pg.evaluate(dec);homeNet=(cnt[0],round(bytes_[0]/1e6,1))
    pg.evaluate("()=>{const M=__D.M();M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.r=10;['u63','u64','u65','u62','u59','u42','u45','u41','u23','u58','u57','u55','u01','u02','u11','u12'].forEach((k,i)=>{try{putUnit(i,k,1)}catch(e){}});for(let i=0;i<30;i++){const m=mkMon('bean',99999999,30,40);m.p=60+i*14;G.mons.push(m)}}")
    pg.wait_for_timeout(4000)
    fr=pg.evaluate("()=>new Promise(r=>{const a=[];let l=performance.now(),t0=l;function f(t){a.push(t-l);l=t;if(t-t0<6000)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);r({fps:Math.round(a.length/6*10)/10,p50:Math.round(a[a.length>>1]),p95:Math.round(a[Math.floor(a.length*.95)])})}}requestAnimationFrame(f)})")
    battle=pg.evaluate(dec);heap=pg.evaluate("()=>Math.round(performance.memory.usedJSHeapSize/1e6)")
    print(json.dumps({'boot_imgs_MB':boot,'home20s_net':homeNet,'home_decoded':home,'battle_decoded':battle,'frame':fr,'heapMB':heap,'errs':errs[:3]},ensure_ascii=False))
    b.close()
