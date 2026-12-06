/* Test-only State adapter, injected through CDP into an isolated browser. */
globalThis.NyamProbe=(()=>{
  let fixture=null, ticker=0, seed=19217;
  const supported=()=>typeof newRun==="function"&&typeof play==="function"&&typeof putUnit==="function"&&typeof cellC==="function";
  const status=()=>({ready:typeof home==="function"&&!document.getElementById("load"),
                     href:location.href,canvas:!!document.querySelector("#cv"),supported:supported()});
  const choices=["u45","u23","u42","u53","u59","u63","u64","u65","u62","u43","u56","u47"];
  function setup({slots=0,rate=1,low=false,gfx="mid",seconds=60,seedValue=19217}){
    if(!supported())return {blocked:"게임 테스트 진입 함수가 달라 어댑터 확인 필요"};
    clearInterval(ticker);seed=seedValue>>>0;
    if(!globalThis.__nyamOriginalRandom)globalThis.__nyamOriginalRandom=Math.random;
    Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    M.tut=1;M.lowfx=low?1:0;M.gfx=low?"low":gfx==="high"?"hi":"mid";
    try{au()}catch{}
    newRun(1);
    const capacity=Array.isArray(G.cells)?G.cells.length:0;
    const pos=Array.from({length:capacity},(_,i)=>cellC(i));
    const unique=new Set(pos.filter(p=>Array.isArray(p)&&p.every(Number.isFinite)).map(p=>p.join(","))).size;
    const inside=pos.every(p=>p?.length===2&&p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H);
    if(!capacity||unique!==capacity||!inside)return {blocked:"네이티브 전장 좌표 판독 실패",capacity,unique,inside};
    if(slots&&slots!==capacity)return {blocked:"이 스냅샷의 네이티브 전장 칸 수와 다름",capacity,requested:slots};
    const ids=choices.filter(id=>U[id]);
    if(!ids.length)return {blocked:"신수 ID 또는 레지스트리 변경",capacity};
    play();speed=rate;G.r=1;G.phase="wave";G.wt=(seconds+10)*rate;G.spawnLeft=0;G.auto=false;
    for(let i=0;i<capacity;i++)putUnit(i,ids[i%ids.length],true);
    for(let i=0;i<Math.max(32,capacity+8);i++){
      const bossFixture=i===0;
      const m=mkMon(i%2&&MT.cat?"cat":"bean",2e9,i===0?11:25+i%6,bossFixture?84:31+i%7);
      m.p=20+i*31;
      if(bossFixture)m.boss={img:m.img};
      G.mons.push(m);
    }
    const big=G.cells.filter(c=>c&&U[c.k].g>=6).length;
    fixture={capacity,rate,low,units:G.cells.filter(Boolean).length,highRankDivine:big,
             giantDivineMode:"capability not verified",bossFixtureSize:84,skillCasts:0,
             burstCount:0,maxSameTick:0,castErrors:[],startT:T,initialWaveTime:G.wt};
    function burst(){
      if(state!=="play"||!G.mons.some(x=>x.hp>0))return;
      let count=0;
      for(let i=0;i<G.cells.length;i++){
        const u=U[G.cells[i]?.k];
        if(!u)continue;
        const skill=u.sks?.find(s=>s.k==="ult")||u.sks?.find(s=>s.e==="sig");
        if(!skill)continue;
        try{
          if(u.id==="u45"&&u.sk==="tentacle"&&typeof castSkill==="function")castSkill(i);
          else castGen(i,skill);
          count++;
        }catch(err){
          if(fixture.castErrors.length<24)fixture.castErrors.push(String(err));
        }
      }
      fixture.skillCasts+=count;fixture.burstCount++;fixture.maxSameTick=Math.max(fixture.maxSameTick,count);
    }
    burst();
    ticker=setInterval(burst,2600);
    return fixture;
  }
  function toHome(){
    clearInterval(ticker);ticker=0;
    if(globalThis.__nyamOriginalRandom)Math.random=globalThis.__nyamOriginalRandom;
    if(typeof home==="function")home();
    return {state:typeof state==="string"?state:null};
  }
  function memory(){
    const ims=typeof IMRAW!=="undefined"?Object.values(IMRAW):[];
    const unique=new Set();
    let imageBytes=0;
    for(const im of ims){
      if(!im?.naturalWidth||!im?.naturalHeight)continue;
      const key=im.currentSrc||im.src||im;
      if(unique.has(key))continue;unique.add(key);
      imageBytes+=im.naturalWidth*im.naturalHeight*4;
    }
    const audio=new Set([
      ...(typeof SND!=="undefined"?Object.values(SND):[]),
      ...(typeof BGM!=="undefined"?Object.values(BGM.bufs):[])
    ].filter(b=>b?.length&&b?.numberOfChannels));
    return {imageBytes,imageCount:unique.size,audioBytes:[...audio].reduce((n,b)=>n+b.length*b.numberOfChannels*4,0),
      audioCount:audio.size,heap:performance.memory?.usedJSHeapSize??null,
      specialImageKeys:typeof IMRAW!=="undefined"?Object.keys(IMRAW).filter(k=>/^(sk|uc|ps)_/.test(k)):null,
      game:fixture?{...fixture,elapsedGame:typeof T!=="undefined"?T-fixture.startT:0,
                    currentSpeed:typeof speed==="number"?speed:null,
                    waveClockDelta:typeof G==="object"&&typeof G?.wt==="number"?fixture.initialWaveTime-G.wt:null,
                    state:typeof state==="string"?state:null,monsters:typeof G==="object"?G?.mons?.length:null}:null};
  }
  function ui(){
    const width=innerWidth,height=innerHeight,tree=document.querySelector("#home");
    const candidates=[...(tree??document).querySelectorAll("button,[role=button],a[href],.mb")];
    const result=[];
    for(const n of candidates){
      const r=n.getBoundingClientRect(),st=getComputedStyle(n);
      if(!r.width||!r.height||st.visibility==="hidden"||r.bottom<0||r.top>height||(!n.innerText?.trim()&&!n.id))continue;
      const x=Math.min(width-1,Math.max(0,r.left+r.width/2)),y=Math.min(height-1,Math.max(0,r.top+r.height/2));
      const hit=document.elementFromPoint(x,y);
      result.push({id:n.id,label:(n.innerText||n.title||n.id).trim().replace(/\s+/g," ").slice(0,70),
        w:Math.round(r.width),h:Math.round(r.height),
        cut:r.left<-.5||r.right>width+.5||r.top<-.5||r.bottom>height+.5,
        occluded:!!hit&&hit!==n&&!n.contains(hit),undersize:r.width<44||r.height<44});
    }
    const cv=document.querySelector("#cv");
    let battle=[];
    if(cv?.getClientRects().length&&typeof TOPB!=="undefined"){
      const br=cv.getBoundingClientRect();
      const scale=typeof S==="number"?S:br.width/400;
      const ox=br.left+(typeof OX==="number"?OX:0), oy=br.top+(typeof OY==="number"?OY:0);
      const active=[...TOPB,...(typeof BAR!=="undefined"?BAR:[])];
      battle=active.map(b=>({id:b.id,w:Math.round(b.w*scale),h:Math.round(b.h*scale),
        center:{x:ox+(b.x+b.w/2)*scale,y:oy+(b.y+b.h/2)*scale},
        cut:ox+b.x*scale<0||ox+(b.x+b.w)*scale>width+1||oy+b.y*scale<0||oy+(b.y+b.h)*scale>height+1,
        undersize:b.w*scale<44||b.h*scale<44}));
    }
    return {width,height,devicePixelRatio,scrollWidth:document.documentElement.scrollWidth,controls:result,battle,
            rotationVisible:getComputedStyle(document.querySelector("#rot")||document.body).display!=="none"};
  }
  function frames(seconds){
    return new Promise(resolve=>{
      const begin=performance.now(), gaps=[];
      let last, previous=begin;
      const observer=PerformanceObserver.supportedEntryTypes?.includes("longtask")
        ? new PerformanceObserver(list=>long+=list.getEntries().length):null;
      let long=0;observer?.observe({type:"longtask"});
      function step(t){
        if(last!==undefined)gaps.push(t-last);
        last=t;
        if(t-begin<seconds*1000){requestAnimationFrame(step);return}
        long+=observer?.takeRecords().length||0;observer?.disconnect();
        gaps.sort((a,b)=>a-b);
        const quantile=f=>gaps[Math.min(gaps.length-1,Math.floor(gaps.length*f))]??null;
        resolve({wallSeconds:(t-previous)/1000,frames:gaps.length,
          fps:gaps.length?gaps.length*1000/(t-begin):null,p50ms:quantile(.5),p95ms:quantile(.95),
          slow50:gaps.filter(n=>n>50).length,longTasks:observer?long:null});
      }
      requestAnimationFrame(step);
    });
  }
  async function synthetic(slots,seconds){
    const paths=["a/uc_u45.webp","a/uc_u23.webp","a/uc_u63.webp","a/sk_kraken.webp","a/sk_chili.webp","a/sk_n09.webp"];
    const load=async path=>{const img=new Image();img.src=path;await img.decode();return img};
    const [a,b,c,...effects]=await Promise.all(paths.map(load));
    const actors=[a,b,c], imageBytes=[...actors,...effects].reduce((n,i)=>n+i.width*i.height*4,0);
    const layer=document.createElement("canvas");
    const w=innerWidth,h=innerHeight,scale=Math.min(3,devicePixelRatio);
    layer.width=Math.round(w*scale);layer.height=Math.round(h*scale);
    layer.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:2000;pointer-events:none";
    document.body.append(layer);
    const cx=layer.getContext("2d"), start=performance.now();
    let raf=0;
    function paint(time){
      const t=(time-start)/1000;
      cx.setTransform(scale,0,0,scale,0,0);
      cx.fillStyle="#212945";cx.fillRect(0,0,w,h);
      cx.fillStyle="#e3f6ff";cx.font="16px system-ui";cx.fillText("브라우저 합성 부하 · "+slots+"칸 / 거대 3개",12,26);
      const cell=Math.min(w*.15,(h-180)/(slots/6+1));
      for(let i=0;i<slots;i++){
        const x=w/2-2.5*cell+i%6*cell, y=58+Math.floor(i/6)*cell;
        cx.fillStyle="#344369";cx.fillRect(x-cell*.45,y-cell*.15,cell*.9,cell*.83);
        const size=cell*(i<3?1.43:.83);
        cx.drawImage(actors[i%3],x-size/2,y+cell*.63-size+Math.sin(t*4+i)*1.4,size,size);
        if((t+i*.015)%1.3<.49){
          cx.globalAlpha=.86-((t+i*.015)%1.3);
          cx.drawImage(effects[i%3],x-cell*.62,y-cell*.24,cell*1.24,cell*1.24);
          cx.globalAlpha=1;
        }
      }
      raf=requestAnimationFrame(paint);
    }
    paint(start+.15);
    globalThis.__nyamSyntheticClose=()=>{cancelAnimationFrame(raf);layer.remove()};
    try{return {slots,large:3,imageBytes,sample:await frames(seconds)}}catch(err){globalThis.__nyamSyntheticClose();throw err}
  }
  return {status,setup,toHome,memory,ui,frames,synthetic};
})();
