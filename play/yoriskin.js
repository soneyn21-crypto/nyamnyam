// 요리몬 스킨. 상점에서 장착하면 1~3단계 모습, 움직임, 투사체, 필살기, 이름과 색이 함께 바뀐다. 능력치는 같다.
// 새 스킨을 넣는 법은 nyam-ops/tools/nyam-skins/README.md. 원래 요리몬 번호 뒤에 s 를 붙인 그림을 쓴다.
window.yoriSkin=(()=>{
 const list={
  103:{name:'설화 백봉황',base:'오골 흑봉황',dish:'오골계 삼계탕',blow:'설화 봉황참',color:'#9fe3ff',back:'sea100',shot:105,price:980,story:'눈 내린 매화 가지에 내려앉은 하얀 봉황'},
  104:{name:'백자 청화룡',base:'숯불 뇌룡왕',dish:'장어 숯불구이',blow:'청화 천뢰',color:'#6fc4ff',back:'sea100',shot:100,price:980,story:'금으로 이어 붙인 백자에 모란을 두른 용'},
  106:{name:'단청 현무',base:'갈비성채 현무',dish:'갈비찜',blow:'봉화 대지진',color:'#ffb04a',back:'realm0',shot:26,price:980,story:'등에 궁궐을 지고 봉화를 밝힌 현무'}
 };
 const slot=n=>'y'+n,worn=n=>!!list[n]&&document.body.dataset[slot(n)+'Skin']==='ys-'+n;
 // 그림 파일 이름: 장착했으면 104 대신 104s
 const key=k=>worn(+k)?k+'s':k;
 const items=Object.entries(list).map(([n,s])=>({id:'ys-'+n,group:slot(n),kind:'unit',category:'hero',currency:'cash',price:s.price,name:s.name,unit:+n,
  art:'<img class="ysArt" src="art/v53/'+n+'s-3-512.webp" alt="" loading="lazy">',
  detail:s.base+' 전용 · 능력치는 같아요'}));
 // 8성 신수 스킨. 그림은 art/four/<이름>s, 효과 그림은 fx/skill/<이름>_*, v53/sigil-<이름>
 const gods={
  t8sweet:{name:'은하수 멜리아르',base:'천공의 꿀날개 멜리아르',blow:'은하 심판',color:'#a98bff',light:'#eaf4ff',price:1480,story:'밤하늘 깃에 은하수를 담은 여섯 날개 봉황'},
  t8bitter:{name:'단풍노을 아마르가',base:'세계를 감은 뱀 아마르가',blow:'노을 포식',color:'#ff9a3c',light:'#fff0c4',price:1480,story:'가을 노을 속 세상을 감싼 진주 비늘의 뱀'},
  t8spicy:{name:'청양 하바니르',base:'작열하는 늑대왕 하바니르',blow:'청염 분쇄',color:'#35d98a',light:'#eaff9a',price:1480,story:'청양고추를 두른 도깨비불 늑대왕'},
  t8salty:{name:'분홍소금 할로스',base:'심연의 소금고래 할로스',blow:'소금꽃 뇌옥',color:'#ff86b4',light:'#fff0f4',price:1480,story:'분홍소금 결정을 등에 피운 고래'}
 };
 const fourOn=id=>gods[id]&&document.body.dataset['y'+id+'Skin']==='ys-'+id?gods[id]:null;
 const four=id=>fourOn(id)?id+'s':id;
 items.unshift(...Object.entries(gods).map(([id,s])=>({id:'ys-'+id,group:'y'+id,kind:'unit',category:'hero',currency:'cash',price:s.price,name:s.name,unit:id,
  art:'<img class="ysArt" src="art/four/'+id+'s.webp" alt="" loading="lazy">',detail:'★8 '+s.base.split(' ').pop()+' 전용 · 능력치는 같아요'})));
 // 아직 없는 요리몬의 스킨이면 사기 전에 알려 준다
 const missing=n=>{try{return !nyamSys.owned(gods[n]?n:'r'+n)}catch{return false}};
 const force=(e,o)=>{for(const k in o)e.style.setProperty(k,o[k],'important')};
 // 다른 창 규칙이 끼어들지 않게 따로 그린다
 function shell(host,html){
  const box=document.createElement('div');force(box,{display:'block',position:'static',width:'100%',height:'100%','max-width':'none','max-height':'none','aspect-ratio':'auto',margin:'0'});
  host.replaceChildren(box);const r=box.attachShadow({mode:'open'});r.innerHTML=html;return r;
 }
 // 상세 창: 1, 2, 3단계와 필살기 한 장면을 나란히
 function stages(host,n){
  if(gods[n])return godStages(host,n);
  const small=innerHeight<430,cell=(art,t)=>'<figure>'+art+'<figcaption>'+t+'</figcaption></figure>';
  force(host,{display:'block',width:'calc(100% - '+(small?150:120)+'px)','max-width':'460px',height:small?'64px':'116px',margin:small?'0 auto 2px':'0 auto 6px',padding:'0',background:'none'});
  shell(host,'<style>:host{display:block}.r{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;height:100%}figure{margin:0;min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#7a6bd0,#2a2760)}img{width:100%;height:100%;min-height:0;object-fit:contain}i{display:grid;place-items:center;min-height:0;container-type:size}i::before{content:"";width:min(100cqw,100cqh);aspect-ratio:1;background:var(--s) 40% 50%/600% 100% no-repeat}figcaption{font:'+(small?11:12)+'px/1 Kitchen,sans-serif;color:#ffe9b0;text-align:center;padding:3px 0 5px;white-space:nowrap}</style><div class="r">'+
   [1,2,3].map(s=>cell('<img alt="" src="art/v53/'+n+'s-'+s+'-512.webp">',s+'단계')).join('')+cell('<i style="--s:url(art/fx/finale/'+n+'s.webp?v=3)"></i>','필살기')+'</div>');
 }
 // 전투 미리보기: 세 단계로 자란 뒤 필살기를 한 번 보여 준다
 function demo(host,n){
  if(gods[n])return godDemo(host,n);
  const r=shell(host,'<style>:host{display:block}.f{position:relative;height:100%;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%}</style><div class="f"><canvas></canvas></div>');
  const cv=r.querySelector('canvas'),c=cv.getContext('2d'),load=s=>{const i=new Image();i.src=s;return i},body=[1,2,3].map(s=>load('art/v53/'+n+'s-'+s+'-512.webp')),fx=load('art/fx/finale/'+n+'s.webp?v=3');
  const cuts=[0,.1,.23,.43,.63,.82,1];let start=0,raf=0;
  const soft=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now){
   if(!host.isConnected||!host.closest('dialog')?.open)return;
   const k=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==Math.round(W*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k)}
   c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);c.imageSmoothingQuality='high';
   const t=soft?9:(now-start)/1000,s=t<.7?0:t<1.4?1:2,im=body[s],q=H*[.5,.68,.86][s],bob=Math.sin(now/420)*.014,x=W*.27;
   if(im.naturalWidth){c.save();c.translate(x,H*.95);c.scale(1-bob,1+bob);const u=Math.min(1,(t-s*.7)*5),z=s<2||u<1?1+.16*(1-u):1;c.scale(z,z);c.drawImage(im,-q/2,-q,q,q);c.restore()}
   const u=(t-2)/1.5;
   if(u>=0&&u<1&&fx.naturalWidth){let i=0;while(i<5&&u>=cuts[i+1])i++;const g=fx.naturalHeight,z=H*1.02,v=(u-cuts[i])/(cuts[i+1]-cuts[i]);c.save();c.globalAlpha=i===5?1-v*v:1;c.drawImage(fx,i*g,0,g,g,W*.68-z/2,H*.5-z/2,z,z);c.restore()}
   raf=requestAnimationFrame(frame);
  }
  const play=()=>{start=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
  setTimeout(play,60);return play;
 }
 // 신수 상세 창: 원래 모습, 스킨, 필살기 효과
 function godStages(host,id){
  const small=innerHeight<430,cell=(art,t)=>'<figure>'+art+'<figcaption>'+t+'</figcaption></figure>';
  force(host,{display:'block',width:'calc(100% - '+(small?150:120)+'px)','max-width':'400px',height:small?'70px':'124px',margin:small?'0 auto 2px':'0 auto 6px',padding:'0',background:'none'});
  shell(host,'<style>:host{display:block}.r{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;height:100%}figure{margin:0;min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#7a6bd0,#2a2760)}img{width:100%;height:100%;min-height:0;object-fit:contain}i{display:grid;place-items:center;min-height:0;container-type:size}i::before{content:"";width:min(100cqw,100cqh);aspect-ratio:1;background:var(--s) 0 33.4%/400% 400% no-repeat}figcaption{font:'+(small?11:12)+'px/1 Kitchen,sans-serif;color:#ffe9b0;text-align:center;padding:3px 0 5px;white-space:nowrap}</style><div class="r">'+
   cell('<img alt="" src="art/four/'+id+'.webp?v=heaven42">','기본')+cell('<img alt="" src="art/four/'+id+'s.webp">','스킨')+cell('<i style="--s:url(art/fx/skill/'+id+'_impact.webp)"></i>',gods[id].blow)+'</div>');
 }
 // 신수 전투 미리보기: 실제 등장 장면을 보여 주고 숨 쉬는 자세로 남는다
 function godDemo(host,id){
  const r=shell(host,'<style>:host{display:block;height:100%}canvas{display:block;width:100%;height:100%}</style><canvas></canvas>'),cv=r.querySelector('canvas'),c=cv.getContext('2d'),s=gods[id];
  const key='y'+id+'Skin',was=document.body.dataset[key]||'';let actor;
  // 아직 안 샀어도 스킨 모습으로 보여 주려고 만드는 동안만 입힌다
  document.body.dataset[key]='ys-'+id;try{actor=celestial45.create(id,!!globalThis.stdPower?.low,s.color,s.light,true)}finally{document.body.dataset[key]=was}
  let start=0,raf=0;const soft=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now){
   if(!host.isConnected||!host.closest('dialog')?.open)return;
   const k=Math.min(2,devicePixelRatio||1),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(cv.width!==W){cv.width=W;cv.height=H}
   c.clearRect(0,0,W,H);if(!start&&actor.tex.naturalWidth)start=now;
   const t=start?soft?1:(now-start)/2550:0;
   if(start)if(t<1)actor.enter(c,W,H,t,W*.5,H*.94);else actor.draw(c,W*.5,H*.5,H*.94,(now-start)*.001,0,0,0,0,0,0,1);
   raf=requestAnimationFrame(frame);
  }
  const play=()=>{start=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
  setTimeout(play,60);return play;
 }
 const original={};
 function dress(n){
  const s=list[n],on=worn(n),was=original[n]||(original[n]={blow:finale.rows[n],role:sovereign.roles[n],hue:regalia.hues[n]});
  finale.rows[n]=on?[s.blow,s.color]:was.blow;finale.forget(n);
  sovereign.roles[n]=on?[s.name,s.dish,s.back,s.color]:was.role;
  regalia.hues[n]=on?s.color:was.hue;
  puppet.dress(n,on);
 }
 const last={};
 // 필살기와 연출 코드가 모두 불린 뒤에 입힌다
 const ready=()=>window.finale&&window.sovereign&&globalThis.regalia&&globalThis.puppet&&window.divinity41;
 function sync(){if(!ready())return;for(const n of Object.keys(list)){const on=worn(n);if(last[n]===on)continue;if(last[n]===undefined&&!on){last[n]=on;continue}last[n]=on;dress(+n)}
  for(const id of Object.keys(gods)){const on=!!fourOn(id);if(!!last[id]!==on){last[id]=on;divinity41.dress(id,fourOn(id))}}}
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:[...Object.keys(list),...Object.keys(gods)].map(n=>'data-'+slot(n)+'-skin')});
 if(document.readyState==='complete')sync();else addEventListener('load',sync);
 return {list,gods,fourOn,four,missing,items,stages,demo,worn,key,sync,shot:n=>worn(n)?list[n].shot:n};
})();
