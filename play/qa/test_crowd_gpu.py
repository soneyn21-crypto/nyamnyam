"""Compare rendered lane pixels and recover from WebGL loss during a populated wave."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport=dict(width=915,height=412))
    errors = []
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
      localStorage.setItem('nyamnyam.play.power.v1','normal');
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.helper.v1','off');
      const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      const proto=WebGL2RenderingContext.prototype,draw=proto.drawArraysInstanced;
      window.calls=[];
      proto.drawArraysInstanced=function(...args){calls.push(args[3]);return draw.apply(this,args)};
    """)
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      beginGame('solo');if(modal)close();playing=false;
      const s=player;s.enemies=[];s.board[0]=makeUnit(dish('gCloud'),7,0);s.cooks=1;stdTurn.start();
      playing=false;speed=3;
      for(let i=0;i<300;i++){
       spawn(s,['normal','fast','armor'][i%3]);
       const e=s.enemies.at(-1);e.d=(i+.5)/300;e.hp=e.max=1e6;
      }
      s.enemies[80].elite='thief';
      s.time+=2;render();
    }""")
    page.wait_for_function("()=>{syncEnemies(player.enemies);return crowdSize===300 && laneWidth>0}")
    page.evaluate("""()=>{
      // Explicitly exercise the shaders on software-only test hosts.
      if(!gpuLane&&!pendingLane){
       const canvas=document.createElement('canvas');canvas.style.cssText=cpuLane.style.cssText;
       const batch=createCrowdBatch(canvas,false);if(!batch)throw Error('WebGL2 unavailable');
       canvas.addEventListener('webglcontextlost',lostLane);pendingLane={batch,canvas};
      }
      paintCrowd(1,performance.now())
    }""")
    for w,h in [(568,320),(915,412),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(500)
        result=page.evaluate("""()=>{
          if(!gpuLane)throw Error('unexpected CPU fallback');
          const gl=crowdLayer.getContext('webgl2');
          const now=performance.now();
          player.enemies[90].hp-=2000;
          batchEnemies(player.enemies);
          crowdDamage([{enemy:player.enemies[15],loss:1234,critical:true}],true);
          paintCrowd(1,now);
          calls.length=0;
          paintCrowd(1,now);
          const {width,height}=crowdLayer;
          const copy=document.createElement('canvas');copy.width=width;copy.height=height;
          const ctx=copy.getContext('2d');ctx.drawImage(crowdLayer,0,0);
          const a=ctx.getImageData(0,0,width,height).data;
          cpuLane.width=width;cpuLane.height=height;
          drawLane(1,now,null);
          const b=crowdContext.getImageData(0,0,width,height).data;
          let pixels=0,diff=0,visible=0;
          for(let i=0;i<a.length;i+=4){
           if(a[i+3]||b[i+3])pixels++;
           if(a[i+3])visible++;
           diff+=Math.abs(a[i+3]-b[i+3]);
           for(let k=0;k<3;k++)diff+=Math.abs(a[i+k]*a[i+3]-b[i+k]*b[i+3])/255
          }
          return {width,height,visible,mae:diff/(pixels*4),calls,error:gl.getError()};
        }""")
        print(w,result,flush=True)
        assert result['visible']>1000 and result['mae']<5 and not result['error']
        assert len(result['calls'])==1 and result['calls'][0]>=305
    page.evaluate("crowdLayer.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    page.wait_for_function('!gpuLane && crowdLayer===cpuLane')
    assert page.evaluate("""()=>{
      return cpuLane.isConnected&&crowdSize===300&&crowdContext.getImageData(0,0,cpuLane.width,cpuLane.height).data.some(Boolean)
    }""")
    assert not errors,errors
    print('PASS context loss and fallback')
    browser.close()
