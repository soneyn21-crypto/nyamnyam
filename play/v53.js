// Shared roster art adapter. The existing recipe table and loot pool stay authoritative.
(()=>{
 const catalog=window.yori53,sys=window.nyamSys
 const evo32=new Set([91,92,93,94,95,96,97,98,99,100,44,50,53,56,58,61,65,67,68,70,73,25,27,30,31,35,38]);
 const tag=id=>sys.artOk(id)?id.slice(1):''
 const turned=new Set(['0503','0571','0582','0913','0923','1003','0491','0492','0493','0302','0442'])
 const cut66=new Set(['0912','0922','0972','0992','0413']),cutM66=new Set(['0912','0922','0972','0992','0882','0883','0612','0613','0672','0573','0663','0683'])
 // 2026-12-28 새로 그리거나 다시 딴 그림
 const gloss=new Set(["012", "013", "014", "015", "016", "017", "018", "019", "020", "021", "022", "023", "024", "025", "026", "027", "028", "029", "030", "031", "032", "033", "034", "035", "036", "037", "038", "039", "040", "041", "042", "043", "044", "045", "046", "047", "048", "049", "050", "051", "052", "053", "054", "055", "056", "057", "058", "059", "060", "061", "062", "063", "064", "065", "066", "067", "068", "069", "070", "071", "072", "073", "074", "075", "076", "077", "078", "079", "080", "081", "082", "083", "084", "085", "086", "087", "088", "089", "090", "091", "092", "093", "094", "095", "096", "097", "098", "099", "100", "101", "102", "103", "103s", "104", "104s", "105", "106", "106s", "107", "108", "109", "110", "111", "112", "113", "114", "115", "116", "117", "118", "119", "120", "121"]);
 const redrawn=new Set(["0911", "0912", "0921", "0922", "0931", "0932", "0941", "0942", "0951", "0952", "0961", "0962", "0971", "0972", "0981", "0982", "0991", "0992", "1001", "1002", "1011", "1012", "1021", "1022"]);
 const cooked=new Set(["0121", "0122", "0123", "0131", "0132", "0133", "0141", "0142", "0143", "0151", "0152", "0153", "0161", "0162", "0163", "0171", "0172", "0173", "0181", "0182", "0183", "0191", "0192", "0193", "0201", "0202", "0203", "0211", "0212", "0213", "0221", "0222", "0223", "0231", "0232", "0233", "0251", "0252", "0253", "0261", "0262", "0263", "0271", "0272", "0273", "0281", "0282", "0283", "0291", "0292", "0293", "0301", "0302", "0303", "0311", "0312", "0313", "0321", "0322", "0323", "0331", "0332", "0333", "0341", "0342", "0343", "0351", "0352", "0353", "0361", "0362", "0363", "0371", "0372", "0373", "0381", "0382", "0383", "0391", "0392", "0393", "0401", "0402", "0403", "0411", "0412", "0413", "0421", "0422", "0423", "0431", "0432", "0433", "0441", "0442", "0443", "0451", "0452", "0453", "0461", "0462", "0463", "0471", "0472", "0473", "0481", "0482", "0483", "0491", "0492", "0493", "0501", "0502", "0503", "0521", "0522", "0523", "0531", "0532", "0533", "0541", "0542", "0543", "0551", "0552", "0553", "0561", "0562", "0563", "0571", "0572", "0573", "0581", "0582", "0583", "0591", "0592", "0593", "0601", "0602", "0603", "0621", "0622", "0623", "0631", "0632", "0633", "0641", "0642", "0643", "0651", "0652", "0653", "0661", "0662", "0663", "0671", "0672", "0673", "0681", "0682", "0683", "0691", "0692", "0693", "0701", "0702", "0703", "0721", "0722", "0723", "0731", "0732", "0733", "0741", "0742", "0743", "0751", "0752", "0753", "0761", "0762", "0763", "0781", "0782", "0783", "0791", "0792", "0793", "0811", "0812", "0813", "0821", "0822", "0823", "0831", "0832", "0833", "0841", "0842", "0843", "0861", "0862", "0863", "0871", "0872", "0873", "0891", "0892", "0893", "0901", "0902", "0903", "0911", "0912", "0913", "0921", "0922", "0923", "0931", "0932", "0933", "0941", "0942", "0943", "0951", "0952", "0953", "0961", "0962", "0963", "0971", "0972", "0973", "0981", "0982", "0983", "0991", "0992", "0993", "1001", "1002", "1003", "1021", "1022", "1023", "1031", "1032", "1033", "1041", "1042", "1043", "1052", "1053", "1061", "1062", "1063", "1071", "1072", "1073", "1081", "1082", "1083", "1091", "1092", "1093", "1101", "1102", "1103", "1111", "1112", "1113", "1121", "1122", "1123", "1131", "1132", "1133", "1141", "1142", "1143", "1152", "1153", "1162", "1163", "1171", "1172", "1173", "1182", "1183", "1191", "1192", "1193", "1202", "1203", "1211", "1212", "1213"])
 const grand=new Set(['012','015','019','026','030','034','037','043','061','067','072','080','117']);  // 2027-01-01 새로 그린 3단계
 // 2027-01-02 얼굴이 잘 보이게 덜 촘촘한 새 그림(번호+단계)
 const calm=new Set(['0771','0772','0773','1121','1122','1123','0263','0673','0723','0272','0273','0282','0283','0131','0132','0133','0161','0162','0163','0231','0232','0233','0173','0383','0413','0493','0601','0602','0603','0441','0442','0443','0551','0552','0553','0641','0642','0643','0201','0202','0203','0341','0342','0343','0631','0632','0633','0751','0752','0753','0811','0812','0813'])
 const sv53=(k,s)=>calm.has(look(String(k))+s)?'?v=calm3':odd.has(look(String(k))+s)?'?v=odd1':+s===3&&grand.has(look(String(k)))?'?v=s3':look(String(k))==='077'?'?v=g3':gloss.has(look(String(k)))?'?v=g2':redrawn.has(String(k)+s)?'?v=cook3':cooked.has(String(k)+s)?'?v=cook2':cut66.has(String(k)+s)?'?v=cut66':(String(k)+s==='0573'||String(k)+s==='0583')?'?v=rig1':String(k)+s==='0382'?'?v=62':+k>100?'?v=codex1':turned.has(String(k)+s)?'?v=face60':+k>=91&&+s===3?'?v=21':+s<3&&evo32.has(+k)?'?v=polish39':''
 // 장착한 스킨이 있으면 그 그림 이름을 쓴다
 const look=k=>window.yoriSkin?yoriSkin.key(k):k
 const available=id=>!!(catalog[tag(id)]?.static||window.YORIMON_ART?.[tag(id)])
 function pending(id){
  // Compact portraits are exported for every recovered unit. Missing sheet
  // metadata must never put a piece of interface text on a live square.
  return tag(id)?draw(id,sys.byId[id].star):''
 }
 const phase=g=>g>=6?3:g>=3?2:1
 // 단계가 오를수록 확실히 커 보이게: 그림마다 잰 배율(size53, tools/nyam-size/size.py)
 const sizes=(k,s)=>{const v=window.size53?.[look(String(k))]||window.size53?.[k];return v?'--vs:'+v[s-1]+';--vp:'+v[s+2]+';--vy:'+v[s+5]+'%;':''}
 function draw(id,grade,large=false){
  const k=tag(id),s=phase(grade),meta=catalog[k]
  const original=window.YORIMON_ART?.[k]
  if(original)return '<span class="piece dishArt cookedActor evoActor" data-unit53="'+id+'" data-stage="'+s+'" style="'+sizes(k,s)+'display:inline-block;aspect-ratio:1;background:url('+original.pt+') center '+(s-1)*50+'%/100% 300% no-repeat"></span>'
  if(!k)return ''
  const size=large&&meta?.static?.[s-1]||160
  return '<span aria-hidden="true" class="piece dishArt cookedActor evoActor y53" data-unit53="'+id+'" data-y53="'+k+'" data-stage="'+s+'" style="'+sizes(k,s)+'display:inline-block;aspect-ratio:1;background:url(art/v53/'+look(k)+'-'+s+'-'+size+'.webp'+sv53(k,s)+') center/contain no-repeat"></span>'
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const cache=new Map()
 const clean=new Set(['0502','0503','0323','0492','0433','0392'])
 const drawn62=new Set(['0292','0302','0333','0381','0382','0383','0442','0491','0492','0493','0532','0533'])
 const odd=new Set(['0771','0772','0773','0712','0713','0272','0273']);const mv53=(k,s)=>calm.has(look(String(k))+s)?'?v=calm3':look(String(k))==='121'&&+s===3?'?v=even1':odd.has(look(String(k))+s)?'?v=odd1':+s===3&&grand.has(look(String(k)))?'?v=s3':look(String(k))==='077'?'?v=g3':gloss.has(look(String(k)))?'?v=g2':redrawn.has(String(k)+s)?'?v=cook3':cooked.has(String(k)+s)?'?v=cook2':cutM66.has(String(k)+s)?'?v=cut66':drawn62.has(String(k)+s)?'?v=62':+k>100?'?v=codex1':clean.has(String(k)+s)?'?v=clean60':+k>=91&&+s===3?'?v=21':+s<3&&evo32.has(+k)?'?v=polish39':''
 function warm(sprite){
  const k=sprite.dataset.y53,s=sprite.dataset.stage,info=catalog[k]?.motion[s]
  if(!info)return
  const src=k==='100'&&s==='3'&&sprite.closest('.scOcean')&&!globalThis.stdPower?.low?'art/v53/100-roar.webp':'art/v53/'+look(k)+'-m'+s+'.webp'+mv53(k,s)
  if(!cache.has(src)){
   // Keep the portrait while loading. Retry a transient CDN miss twice per
   // sheet, sharing the same image and retry URL with every active actor.
   const img=new Image()
   let retries=0
   img.onerror=()=>{
    if(retries===2){img.onerror=null;return}
    retries++
    const url=src+(src.includes('?')?'&':'?')+'retry='+retries
    setTimeout(()=>{img.src=url},retries===1?450:1800)
   }
   img.onload=()=>{img.onerror=null}
   cache.set(src,img)
   img.src=src
  }
  const img=cache.get(src)
  return {img,info,src:img.getAttribute('src')}
 }
 // Retain the original artwork until both idle and attack sources decode.
 // Cache by URL so deployed copies of the same recipe share the sheet.
 const tiles=new Map(), sources=new Map()
 function source(url){
  if(!sources.has(url)){
   const img=new Image(),entry={img,ready:false}
   img.decoding='async'
   if(sources.size>=36)sources.delete(sources.keys().next().value)
   sources.set(url,entry)
   img.src=url
   img.decode().then(()=>entry.ready=true,()=>{if(sources.get(url)===entry)sources.delete(url)})
  }
  const e=sources.get(url)
  return e.ready?e.img:null
 }
 // Rasterize only the currently fielded strips, outside the game thread.
 // Connected actors keep a reference to their original art for fallback.
 const bitmaps=new Map(),submitted=new Set()
 let worker,closeWorker=0,queued=0
 function warmBoard(){
  if(!globalThis.stdPower?.low||queued||!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)return
  queued=requestAnimationFrame(()=>{
   queued=0
   if(!globalThis.stdPower?.low||!player)return
   const wanted=new Set()
   for(const el of document.querySelectorAll('#grid .food [data-unit53]')){
    if(!['1','2'].includes(el.dataset.stage)||(!el.dataset.yori&&!el.dataset.y53))continue
    const id=el.dataset.unit53.slice(1),s=el.dataset.stage
    const url=el.dataset.yori?window.YORIMON_ART?.[id]?.stages[s-1]?.src:'art/v53/'+look(id)+'-m'+s+'.webp'+mv53(id,s)
    if(url){
     stripSource(el)
     wanted.add(url)
    }
   }
   for(const [url,img] of bitmaps)if(!wanted.has(url)){bitmaps.delete(url);img.close()}
   for(const url of wanted){
    if(bitmaps.has(url)||submitted.has(url))continue
    try{
     if(!worker){
      worker=new Worker('strip-worker.js?v=polish39')
      worker.onmessage=({data:{url,bitmap}})=>{
       submitted.delete(url)
       if(bitmap){
        if(bitmaps.size<28)bitmaps.set(url,bitmap)
        else bitmap.close()
       }
       if(!submitted.size){worker.terminate();worker=null;clearTimeout(closeWorker)}
      }
      worker.onerror=stop
     }
     submitted.add(url)
     worker.postMessage(url)
     clearTimeout(closeWorker);closeWorker=setTimeout(stop,15000)
    }catch{stop();break}
   }
  })
 }
 function stop(){worker?.terminate();worker=null;submitted.clear();clearTimeout(closeWorker)}
 addEventListener('nyampower',()=>{
  if(globalThis.stdPower?.low)warmBoard()
  else{stop();for(const img of bitmaps.values())img.close();bitmaps.clear()}
 })
 function stripSource(sprite){
  const stage=sprite.dataset.stage
  if(sprite.dataset.yori){
   const st=window.YORIMON_ART?.[sprite.dataset.unit53.slice(1)]?.stages[stage-1]
   if(!st)return
   const sheet=source(st.src),hit=st.attack.indexOf(st.hit)
   if(sheet&&hit>0)return {sheet,idle:sheet,count:st.n,hit,st}
   return
  }
  const key=sprite.dataset.y53
  if(!key)return
  const m=warm(sprite)
  if(!m)return
  const idle=source('art/v53/'+look(key)+'-'+stage+'-160.webp'+sv53(key,stage))
  if(!idle||!m.img.complete||!m.img.naturalWidth)return
  if(solo53.has(key+stage))return {sheet:idle,idle,count:m.info[0],hit:m.info[1],solo:true}
  return {sheet:m.img,idle,count:m.info[0],hit:m.info[1]}
 }
 // Reproduce the original weight shift on the same clock, with planted feet.
 function breathe(t,now){
  const q=.5-.5*Math.cos((now+t.phase)*2*Math.PI/t.period)
  switch(t.life.dataset.gait){
   case 'soar':return [0,1-9*q,0,1,1]
   case 'steel':return [0,1-3.6*q,0,1,1]
   case 'heavy':return [0,0,0,1+.025*q,.974+.07*q]
   case 'coil':return [0,0,0,1,.98+.067*q,4.4*q-2]
   case 'stalk':return [0,0,0,1,.969+.081*q,2.8*q-1]
   case 'duel':return [0,0,0,1,.98+.047*q,3.7*q-1.8]
   default:return [0,0,0,1+.012*q,.986+.06*q]
  }
 }
 function detachTile(t){
  t.life.classList.remove('stripActor')
  battleScene.unregister(t)
  t.canvas.remove()
  tiles.delete(t.sprite)
 }
 function flushTiles(s,now=performance.now()){
  for(const t of tiles.values()){
   if(!s||s!==t.state||!t.sprite.isConnected||s.board[t.index]!==t.unit||
      reduce.matches||(!t.pose&&(!globalThis.stdPower?.low||boardReady()||s.enemies.length<50))){
    detachTile(t)
    continue
   }
   if(!t.dirty&&(t.pose||now-t.last<49))continue
   t.dirty=false;t.last=now
   const {canvas,pose,frame,st}=t,ctx=battleScene.pen(t,true)
   const img=pose?t.sheet:t.idle,cols=t.solo?1:pose||st?t.count:1
   const raster=bitmaps.get(img.getAttribute('src'))||img
   const w=(raster.naturalWidth||raster.width)/cols,h=raster.naturalHeight||raster.height
   if(pose)t.eased=now
   let turn=pose||breathe(t,now)
   // 공격이 끝난 자리에서 0.3초에 걸쳐 숨쉬기로 이어 준다
   const mix=(now-(t.eased||-1e9))/300
   if(!pose&&mix<1)turn=[0,0,0,1,1,0].map((v,k)=>v+((turn[k]??v)-v)*mix)
   const [x,y,angle,sx,sy,skew]=turn
   const index=t.solo?0:pose?frame:st?st.idle[0]:0
   ctx.setTransform(1,0,0,1,0,0)
   if(!t.direct)ctx.clearRect(0,0,canvas.width,canvas.height)
   ctx.translate(80+x,115+y)
   if(angle)ctx.rotate(angle*Math.PI/180)
   if(skew)ctx.transform(1,0,Math.tan(skew*Math.PI/180),1,0,0)
   ctx.scale(sx,sy)
   if(pose&&!st&&!t.solo){const fit=fitShift53(t.sprite.dataset.y53,t.sprite.dataset.stage,50,85);if(fit){ctx.translate(fit[1],fit[2]);ctx.scale(fit[0],fit[0])}}
   ctx.drawImage(raster,w*index,0,w,h,-50,-85,100,100)
   t.revision=(t.revision||0)+1
  }
 }
 function tileStrike(s,i,u,sprite,windup,aim){
  if(reduce.matches||u.grade>=6||!s.enemies)return
  let t=tiles.get(sprite)
  if(t&&(t.unit!==u||t.state!==s)){detachTile(t);t=null}
  if(!t){
   if(!globalThis.stdPower?.low||s.enemies.length<64)return
   const life=sprite.closest('.idleLife')
   const src=stripSource(sprite)
   if(!life||!src)return
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=160
   const ctx=combatPen(canvas)
   if(!ctx)return
   canvas.style.cssText='position:absolute;left:-30%;top:-30%;width:160%;height:160%;max-width:none;pointer-events:none'
   const period=parseFloat(life.style.getPropertyValue('--breath'))*1000||2100
   t={sprite,life,canvas,ctx,state:s,index:i,unit:u,period,phase:i*617,...src}
   tiles.set(sprite,t)
   sprite.append(canvas)
   battleScene.register(t)
   life.classList.add('stripActor')
   life.querySelector('.idleBody')?.classList.remove('pauseBreath')
  }
  const seq=t.st?.attack
  const duration=windup*(seq?.length||t.count)/t.hit
  const sample=seq?p=>[seq[Math.min(seq.length-1,Math.floor(p*seq.length))],[0,0,0,1,1]]:
   strikeFrames53(sprite.dataset.y53,sprite.dataset.stage,'',t.count,t.hit,aim,'tile')
  return {tile:true,duration,seek(ms){
   const [frame,pose]=sample(Math.min(1,Math.max(0,ms/duration)))
   t.frame=frame;t.pose=pose;t.dirty=true
  },cancel(){t.pose=null;t.dirty=true}}
 }
 // The bank seeks each attack by the simulation clock. In low power mode
 // sample the original pose curve directly; no paused browser timeline, no
 // repeated atlas/style key construction. Summons still play independently.
 // 회전 중심은 같은 요리몬·단계·자리에서는 늘 같다. 매번 화면에 물으면 전투 중 화면 전체를 다시 계산하므로 한 번만 잰다.
 const origins=new Map(),clearOrigins=()=>origins.clear()
 addEventListener('resize',clearOrigins)
 const originOf=e=>{
  const key=e.dataset.y53+'|'+e.dataset.stage+'|'+(e.className+'|'+(e.parentElement?.className||'')).replace(/ ?\b(?:swinging|pauseBreath|striking)\b/g,'')
  let v=origins.get(key);if(v)return v
  const o=getComputedStyle(e).transformOrigin.split(' ').map(parseFloat),w=e.offsetWidth,h=e.offsetHeight
  if(!w||!h)return [50,50]
  v=[100*o[0]/w,100*o[1]/h];if(origins.size>400)origins.clear();origins.set(key,v);return v
 }
 function sampledStrike(sprite,windup,aim){
  if(!sprite.dataset.y53||reduce.matches)return
  const m=warm(sprite)
  if(!m?.img.naturalWidth)return
  const [count,hit]=m.info
  const duration=windup*count/hit
  const sample=strikeFrames53(sprite.dataset.y53,sprite.dataset.stage,m.src,count,hit,aim,true,originOf(sprite))
  if(typeof sample!=='function')return
  const css=sprite.style,own=solo53.has(sprite.dataset.y53+sprite.dataset.stage)
  let before=null,prev=-1,pose
  return {duration,seek(time){
   if(!before){
    before=[css.backgroundImage,css.backgroundSize,css.backgroundPosition,css.transform]
    if(!own){css.backgroundImage='url("'+m.src+'")';css.backgroundSize=count*100+'% 100%'}
   }
   const [i,t]=sample(Math.min(1,Math.max(0,time/duration)))
   if(i!==prev&&!own){css.backgroundPosition=100*i/(count-1)+'% 0%';prev=i}
   if(t!==pose){css.transform=t;pose=t}
  },cancel(){
   if(!before)return
   ;[css.backgroundImage,css.backgroundSize,css.backgroundPosition,css.transform]=before
   before=null
  }}
 }
 function attack(sprite,windup=300,speed=1,aim=[1,0]){
  if(!sprite||reduce.matches)return
  if(sprite.dataset.yori){
   const st=window.YORIMON_ART[sprite.dataset.unit53.slice(1)]?.stages[+sprite.dataset.stage-1]
   if(!st)return
   const hit=st.attack.indexOf(st.hit)
   if(hit<=0)return
   const frames=st.attack.map((key,j)=>({offset:j/st.attack.length,
    backgroundPosition:(100*key/(st.n-1))+'% 0%',easing:'step-end'}))
   frames.push({offset:1,backgroundPosition:'0% 0%'})
   sprite._yoriAnim?.cancel()
   const a=sprite.animate(frames,{duration:windup*st.attack.length/hit})
   a.playbackRate=speed;sprite._yoriAnim=a;return a
  }
  const m=warm(sprite)
  if(!m?.img.naturalWidth)return
  const [count,hit]=m.info
  const duration=windup*count/hit
  const frames=strikeFrames53(sprite.dataset.y53,sprite.dataset.stage,m.src,count,hit,aim,false,originOf(sprite))
  // Every pose uses the same sheet and size. Only register these two
  // properties at the ends, retaining all stepped poses and transform keys.
  for(let i=1;i<frames.length-1;i++){
   delete frames[i].backgroundImage
   delete frames[i].backgroundSize
  }
  sprite._strike53?.cancel()
  const a=sprite.animate(frames,{duration})
  a.playbackRate=speed;sprite._strike53=a
  return a
 }
 // Unlinked pre-series recipes can still be cooked. These visual aliases
 // never enter deck links, unlocks, save records or combat tables.
 const legacyLooks={
  eggRice:33,curry:111,bulgogi:58,sushi:24,soup:1,pasta:45,cheese:32,pancake:30,
  fish:66,ricecake:52,risotto:44,caviarToast:30,trufflePasta:40,
  ex01:74,ex02:31,ex03:52,ex04:66,ex05:33,ex08:21,ex18:47,ex22:4,ex24:76,
  ex27:53,ex29:40,ex30:42,ex31:44,ex33:55,ex36:39,ex40:84,ex44:87,ex45:77,
  ex46:83,ex47:46,ex48:89,kimchiRamen:57,kimchiCheeseRamen:57,kimchiRice:87,
  garlicChicken:59,chickenRice:14,chickenCurry:38,potatoCurry:48,chickenPotatoCurry:82,
  fruitSmoothie:27,scallionPancake:88,soyRice:21,duckRice:59,octopusRice:80,
  honeyRiceCake:39,grapePunch:27,burger:35,truffleBurger:79,strawberryCake:94,
  thermidor:81,pekingDuck:82,blackRisotto:44,wagyu:83,blini:53,bouillabaisse:81,
  bisqueRamen:57,imperialSoup:76,lambCrown:113,porcini:64,tunaRose:77,goldCrab:20,
  abaloneMoon:114,foieOpera:78,azureDragon:81,scarletPearl:77,riceBowl:21,steak:29,
  tomatoSoup:90,flatbread:22,pudding:46,cheeseToast:13,grilledFish:66,grilledTteok:39,
  spicyNoodles:9,curryStew:50,rootRoast:1,salmonGrill:4,caviarCanape:60,truffleRoast:10,
  pantry22:5,pantry27:10,hiddenTteok:52,
  // Old recipes outside the card collection used ingredient previews in battle.
  ex06:46,ex07:50,ex09:88,ex10:72,ex11:81,ex12:52,
  ex13:70,ex14:66,ex15:49,ex16:13,ex17:44,ex19:39,
  ex20:32,ex21:42,ex23:84,ex25:60,ex26:24,ex28:41,
  ex32:33,ex34:47,ex35:56,ex37:77,ex38:30,ex39:83,
  ex41:81,ex42:73,ex43:60,cheeseRamen:57,eggRamen:57,scallionRamen:57,
  porkRamen:57,shrimpRamen:57,abaloneRamen:57,eggKimchiRice:33,porkKimchiRice:87,porkGukbap:87,
  kimchiStew:50,garlicPork:58,potatoSoup:47,cheesePotato:37,mixedJuice:27,shrimpRice:76,
  shrimpSushi:77,abalonePorridge:76,abaloneGarlic:43,mushroomSoup:28,mushroomRisotto:44,garlicShrimp:43,
  kimchiPancake:88,seafoodPancake:88,garlicBread:22,mushroomPasta:45,shrimpPasta:45,seafoodRisotto:76,
  strawberryMilk:46,strawberryCream:46,butterCookie:30,butterPotato:5,cornSoup:36,cornButter:7,
  yamLatte:37,sweetFritter:6,braisedTofu:37,mapoTofu:50,cabbagePancake:88,porkDumpling:70,
  cucumberRoll:31,chiliEgg:12,pepperRice:87,eggplantRice:90,spinachEgg:32,pumpkinSoup:47,
  lambOnion:14,tunaSushi:24,squidFry:19,crabSoup:75,clamNoodles:57,lobsterButter:81,
  bananaMilk:46,lemonFish:66,peachCream:46,mangoRice:21,pineRice:87,melonPunch:27,
  berryMuffin:46,brownie:46,coffeeLatte:30,almondCookie:30,peanutRice:21,oliveBread:22,
  hallabongMilk:27,herbMushroom:55,shrimpTempura:18,cheeseKimchiRice:87,lobsterSeaRamen:57,creamCake:46,
  weddingCake:46,pantry18:23,pantry19:52,pantry20:16,pantry21:59,pantry23:27,
  pantry25:43,pantry26:27,pantry28:10,pantry29:27
 }
 const linked=id=>typeof player!=='undefined'&&player?.linkedCards?.[id]
 // 요리몬 → 자기 음식 레시피. 덱·손님은 여기에 먼저 선다(2026-12-26).
 let homes=null
 function home(unit){
  if(!homes){
   homes=new Map()
   const rank=r=>series53.cards.get(r.id)?3:/^요리몬 음식/.test(nyamUnits.byId[r.id]?.review||'')?2:1,best=new Map()
   for(const r of rosterById.values()){const u=resolve(r.id,false);if(u&&rank(r)>(best.get(u)||0)){best.set(u,rank(r));homes.set(u,r.id)}}
  }
  return homes.get(unit)||null
 }
 function resolve(id,battle=true){
  const link=battle&&linked(id)
  if(link&&available(link))return link
  const unit=series53.cards.get(id)?.u.id||id
  if(series53.byUnit.has(unit))return unit
  return Object.hasOwn(legacyLooks,id)?'r'+String(legacyLooks[id]).padStart(3,'0'):null
 }
 function preview(id,grade,large=false){
  const unit=resolve(id)
  return unit&&available(unit)?draw(unit,grade,large):''
 }
 function fromRecipe(id,grade,large){
  return preview(id,grade,large)
 }
 // Contact-only overlays, no target lookup or damage calls.
 function contact(field,id,grade,point){
  const k=tag(id),stage=phase(grade)
  if(reduce.matches||!catalog[k]?.static)return
  let emitted=false
  function flash(asset,x,y,angle,duration,frames){
   if(point?.compact&&emitted)return
   emitted=true
   const img=new Image()
   img.src='art/fx/'+asset+'.webp';img.alt=''
   img.style.cssText='position:absolute;left:'+x+'%;top:'+y+'%;width:min(22cqw,42cqh);height:auto;translate:-50% -50%;rotate:'+angle+'deg;pointer-events:none'
   if(point){
    img.className="v53Impact"
    img.style.left=(point.x+(x-73)*.36)+"%"
    img.style.top=(point.y+(y-50)*.55)+"%"
    img.style.width=(7+stage*1.45)+"%"
    img.style.rotate=(angle+point.angle)+"deg"
    duration=Math.max(85,duration/point.speed)
   }
   field.append(img)
   img.animate(frames,{duration,easing:'ease-out'}).onfinish=()=>img.remove()
  }
  const burst=[{scale:'.28',opacity:1},{scale:'1',opacity:1,offset:.34},{scale:'1.12',opacity:0}]
  const arc=[{transform:'rotate(-65deg) scale(.35)',opacity:.7},{transform:'rotate(12deg) scale(1.05)',offset:.6},{transform:'rotate(80deg) scale(1.1)',opacity:0}]
  const jab=[{transform:'translateX(-55%) scaleX(.25)'},{transform:'translateX(0) scaleX(1.2)',offset:.45},{transform:'translateX(24%) scaleX(.85)',opacity:0}]
  if(k==='053'){
   flash(['sl-holy-cross','sl-thrust-orange','sl-cross-gold'][stage-1],72,50,0,220,[burst,jab,arc][stage-1])
  }else if(k==='054'){
   flash('sl-sweep-cyan',70,50,25,235,arc)
   if(stage===3)flash('sl-crescent-pink',77,47,180,175,arc)
  }else if(k==='055'){
   flash('sl-smash-gold',71,56,15,215,[{transform:'translate(-25%,-36%) scale(.4)'},{transform:'translateY(10%) scale(1.1)',offset:.32},{transform:'scale(1.2,.55)',opacity:0}])
  }else if(k==='056')flash('sl-whirl-green',72,50,0,240,arc)
  else if(k==='057')flash('sl-claw-red',73,52,25,220,burst)
  else if(k==='060')flash('sl-crescent-pink',72,50,-15,260,arc)
  else if(k==='061')flash('sl-thrust-orange',74,50,0,145,jab)
  else if(k==='076')flash('sl-rise-fire',73,50,0,230,[{transform:'translateY(36%) scaleY(.2)'},{transform:'translateY(-20%)',opacity:0}])
  else if(k==='091')flash('sl-smash-gold',74,57,0,200,burst)
  else {
   // Contact choreography in local raid coordinates. All effects are decorative.
   const fan=(asset,n,spread,angle=0)=>{for(let i=0;i<n;i++){
    const t=i-(n-1)/2
    flash(asset,73+Math.abs(t)*1.3,51+t*spread,angle+t*22,135+35*i,jab)
   }}
   const cross=(l,r)=>{flash(l,71,49,32,185,arc);flash(r,75,52,-65,235,jab)}
   const hammer=(asset,x=73)=>flash(asset,x,58,0,245,[{transform:'translateY(-60%) scale(.4)'},{transform:'scale(1.25,.75)',offset:.4},{transform:'scale(1.5,.4)',opacity:0}])
   const spin=(asset,turn=240)=>flash(asset,73,50,0,275,[{transform:'rotate(0) scale(.32)'},{transform:'rotate('+turn+'deg) scale(1.15)',offset:.74},{opacity:0,transform:'rotate('+turn*1.3+'deg) scale(.85)'}])
   const wave=(a,b)=>{flash(a,70,58,-28,230,jab);flash(b,75,46,25,285,arc)}
   const puff=(a)=>{for(const i of [-1,0,1])flash(a,72+i*3,50+i*i*4,i*28,220+i*45,[{transform:'scale(.13)'},{transform:'translateY(-24%) scale(.45)',offset:.66},{transform:'translateY(-50%) scale(.62)',opacity:0}])}
   const cut='sl-cross-gold',push='sl-thrust-orange',ice='sl-crescent-ice',rose='sl-crescent-pink',fire='sl-rise-fire',paw='sl-claw-red',vine='sl-whirl-green',light='sl-holy-cross',ink='sl-shadow-purple',sweep='sl-sweep-cyan',smash='sl-smash-gold',bolt='sl-arc-bolt'
   switch(+k){
    case 12:case 35:case 45:hammer(smash);break
    case 13:case 38:case 50:cross(paw,fire);break
    case 14:case 17:case 30:wave(fire,cut);break
    case 15:case 21:case 28:hammer(vine);break
    case 16:case 19:case 40:spin(rose,-320);break
    case 18:case 26:case 43:fan(fire,stage,4,-12);break
    case 20:case 34:case 41:cross(sweep,paw);break
    case 22:case 36:fan(cut,stage,3);break
    case 23:case 32:case 48:spin(smash,420);break
    case 24:case 31:case 42:wave(ice,sweep);break
    case 25:case 29:case 51:wave(push,fire);break
    case 27:case 44:case 47:puff(rose);break
    case 33:case 37:case 46:flash(paw,73,49,15,200,arc);break
    case 39:case 49:flash(push,73,50,0,190,jab);break
    case 52:spin(paw,350);break
    case 58:hammer(smash,70);hammer(paw,76);break
    case 59:cross(push,paw);break
    case 62:wave(sweep,push);break
    case 63:cross(ice,rose);break
    case 64:puff(smash);break
    case 65:fan('shot-red',3,4);break
    case 66:fan(push,2,2);break
    case 67:cross(vine,cut);break
    case 68:spin(rose);break
    case 69:fan(smash,3,2,36);break
    case 70:spin(smash,360);break
    case 71:hammer(ink);break
    case 72:wave(push,cut);break
    case 73:flash(push,73,50,-15,230,arc);break
    case 74:hammer(cut);break
    case 75:cross(fire,paw);break
    case 77:cross(cut,sweep);break
    case 78:hammer(smash);flash(light,74,49,0,200,burst);break
    case 79:hammer(smash);hammer(fire,76);break
    case 80:puff(ink);flash(sweep,75,51,0,230,arc);break
    case 81:cross(paw,smash);break
    case 82:wave(paw,fire);break
    case 83:fan(push,2,5);hammer(smash);break
    case 84:fan(ice,3,3);break
    case 85:fan(cut,4,4);break
    case 86:flash(fire,72,50,90,235,jab);break
    case 87:hammer(fire);puff('shot-red');break
    case 88:cross(smash,cut);break
    case 89:spin(vine,-300);flash(ink,74,52,0,195,burst);break
    case 90:fan('shot-leaf',3,4,-45);spin(vine,110);break
    case 92:spin(fire,310);break
    case 93:cross(sweep,paw);puff('shot-water');break
    case 94:spin(light,90);flash(rose,73,52,0,180,burst);break
    case 95:fan(push,4,5,-30);break
    case 96:fan(bolt,3,6);fan(cut,3,4);fan(vine,3,2);break
    case 97:spin(cut,520);break
    case 98:fan(fire,3,5,90);break
    case 99:spin(smash,150);flash(light,73,50,0,165,burst);break
    case 100:wave(ice,fire);flash(sweep,75,54,-15,210,burst);break
   }
  }
 }
 const hasMotion=(id,grade=6)=>{
  const k=tag(resolve(id)||''),s=phase(grade)
  return !reduce.matches&&!!(catalog[k]?.motion[s]||(+k>0&&window.YORIMON_ART?.[k]?.stages[s-1]))
 }
 // The enemy painter spreads a pack off the centre line. Keep combat coordinates intact.
 function paintPoint(target,x,y){
  const pt=target&&globalThis.enemyPaintPoint?.(target)
  return pt&&(pt[0]||pt[1])&&laneWidth>0&&laneHeight>0?[100*pt[0]/laneWidth,100*pt[1]/laneHeight]:[x,y]
 }
 // Draw the pressure jet in battle space, ending at the painted target.
 // Two simultaneous plumes maximum. No additional damage or target queries.
 function tidal(surface,x,y,dx,dy,speed,compact){
  const length=Math.hypot(dx,dy)/100
  if(!length||surface.querySelectorAll('.seaJet').length>=2)return
  const lite=compact||globalThis.stdPower?.low
  const range=Math.min(length*.22,60),size=lite?34:48
  const canvas=document.createElement('canvas'),span=range+size*2
  canvas.className='seaJet v53Impact'
  canvas.width=Math.ceil(span);canvas.height=size*2
  canvas.style.cssText='position:absolute;pointer-events:none;left:'+x+'%;top:'+y+'%;width:'+span+'px;height:'+size*2+'px;translate:-'+(range+size)+'px -'+size+'px;transform-origin:'+(range+size)+'px 50%;rotate:'+Math.atan2(dy,dx)+'rad'
  const c=canvas.getContext('2d')
  if(!c)return
  surface.append(canvas)
  const start=performance.now(),duration=Math.max(165,390/speed)
  const grad=c.createLinearGradient(-range,0,0,0)
  grad.addColorStop(0,'#00aaff00');grad.addColorStop(.26,'#1065e8');grad.addColorStop(1,'#32caff')
  c.translate(range+size,size)
  function draw(now){
   const t=(now-start)/duration
   if(t>=1||!canvas.isConnected){canvas.remove();return}
   c.clearRect(-span,-size,span+size,size*2)
   c.globalAlpha=Math.min(1,(1-t)*2)
   if(t<.64){
    const tail=range*(1-(t/.64)**2)
    for(const side of [1,-1]){
     c.beginPath()
     for(let j=0;j<=22;j++){
      const v=j/22
      c.lineTo((v-1)*tail,side*Math.sin(v*8-12*t)*Math.sin(v*Math.PI)*size*.26)
     }
     for(const [w,col] of [[11,grad],[5,'#5bdeff'],[2,'#f4ffff']]){
      c.strokeStyle=col;c.lineWidth=w*(1-t);c.stroke()
     }
    }
   }
   const radius=size*(.13+.68*Math.sqrt(t))
   for(let j=0;j<(lite?6:14);j++){
    const a=j*2.4,r=radius*(.68+(j%4)*.12)
    c.beginPath();c.moveTo(Math.cos(a)*r*t,Math.sin(a)*r*t)
    c.lineTo(Math.cos(a)*r,Math.sin(a)*r+t*t*7)
    c.strokeStyle=j%2?'#c3ffff':'#38ceff';c.lineWidth=3*(1-t);c.stroke()
   }
   c.beginPath();c.arc(0,0,radius*.8,0,Math.PI*2);c.strokeStyle='#a0ffff';c.lineWidth=4*(1-t);c.stroke()
   requestAnimationFrame(draw)
  }
  draw(start)
 }
 function boardHit(surface,sprite,p,dx,dy,speed,x=p.x,y=p.y,compact=false){
  if(!sprite||!p||p.swept)return
  const inSkill=p.grade>=6&&!reduce.matches&&globalThis.crownRig?.trace(surface,sprite,x,y,speed)
  if(globalThis.sovereign?.has(+sprite.dataset.y53)&&p.grade>=6&&!reduce.matches&&globalThis.sovereign){
   if(!inSkill)sovereign.strike(surface,Number(sprite.dataset.y53),p,x,y,dx,dy,speed,compact)
   p.swept=true;return
  }
  if(sprite.dataset.y53==='100'&&p.grade>=6&&!reduce.matches){
   tidal(surface,x,y,dx,dy,speed,compact);p.swept=true;return
  }
  contact(surface,'r'+sprite.dataset.y53,p.grade,{x,y,compact,angle:Math.atan2(dy,dx)*180/Math.PI,speed})
  p.swept=true
 }
 // Source frame zero and the ground-aligned box used by build_yorimon.
 // Large reveals only. Never fetch the source sheets for the battlefield.
 const nativeBoxes=[[384,512,11,111,360],[384,512,28,142,328],[384,512,28,149,326],[384,512,3,101,377],[384,512,9,110,365],[384,512,8,108,369],[384,512,24,141,336],[384,512,31,155,321],[384,512,3,97,380],[384,512,11,115,361],[384,512,43,175,299],[384,512,33,157,317],[384,512,-1,90,386],[384,512,43,178,297],[384,512,28,150,325],[384,512,25,144,332],[384,512,28,149,326],[384,512,17,129,348],[384,512,36,164,311],[384,512,42,174,300],[384,512,38,167,308],[384,512,26,141,333],[512,512,39,46,433],[384,512,26,144,332],[768,512,131,-22,503],[512,512,32,29,449],[384,512,12,114,361],[768,512,146,5,475],[512,512,62,90,387],[384,512,33,157,317],[768,512,121,-12,513],[512,512,66,100,372],[384,512,-1,119,352],]
 function focusArt(sprite){
  const k=sprite?.dataset.unit53?.slice(1),stage=+sprite?.dataset.stage
  const box=nativeBoxes[(+k-1)*3+stage-1]
  if(!box||!window.YORIMON_ART?.[k])return
  const [w,h,x,y,a]=box,img=new Image()
  img.decoding='async'
  img.onload=()=>{
   if(!sprite.isConnected||sprite.dataset.unit53!=='r'+k||+sprite.dataset.stage!==stage)return
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=a
   const c=canvas.getContext('2d')
   if(!c)return
   c.drawImage(img,0,0,w,h,-x,-y,w,h)
   canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none'
   sprite.style.backgroundImage='none'
   sprite.replaceChildren(canvas)
  }
  img.src='art/yorimon/'+k+'_s'+stage+'.webp'
 }
 window.art53={bigger:(k,s)=>catalog[k]?.static?.[s-1]||0,home,focusArt,warmBoard,resolve,preview,paintPoint,boardHit,linked,hasMotion,available,tag,pending,draw,warm,attack,tileStrike,flushTiles,sampledStrike,fromRecipe,contact}
})()
