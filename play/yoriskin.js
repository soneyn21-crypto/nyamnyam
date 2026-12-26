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
  detail:s.base+'('+s.dish+') 전용 · '+s.story+'이에요. 능력치는 같아요.'}));
 const force=(e,o)=>{for(const k in o)e.style.setProperty(k,o[k],'important')};
 // 다른 창 규칙이 끼어들지 않게 따로 그린다
 function shell(host,html){
  const box=document.createElement('div');force(box,{display:'block',position:'static',width:'100%',height:'100%','max-width':'none','max-height':'none','aspect-ratio':'auto',margin:'0'});
  host.replaceChildren(box);const r=box.attachShadow({mode:'open'});r.innerHTML=html;return r;
 }
 // 상세 창: 1, 2, 3단계와 필살기 한 장면을 나란히
 function stages(host,n){
  const small=innerHeight<430,cell=(art,t)=>'<figure>'+art+'<figcaption>'+t+'</figcaption></figure>';
  force(host,{display:'block',width:'calc(100% - '+(small?150:120)+'px)','max-width':'460px',height:small?'64px':'116px',margin:small?'0 auto 2px':'0 auto 6px',padding:'0',background:'none'});
  shell(host,'<style>:host{display:block}.r{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;height:100%}figure{margin:0;min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#7a6bd0,#2a2760)}img{width:100%;height:100%;min-height:0;object-fit:contain}i{display:grid;place-items:center;min-height:0;container-type:size}i::before{content:"";width:min(100cqw,100cqh);aspect-ratio:1;background:var(--s) 40% 50%/600% 100% no-repeat}figcaption{font:'+(small?11:12)+'px/1 Kitchen,sans-serif;color:#ffe9b0;text-align:center;padding:3px 0 5px;white-space:nowrap}</style><div class="r">'+
   [1,2,3].map(s=>cell('<img alt="" src="art/v53/'+n+'s-'+s+'-512.webp">',s+'단계')).join('')+cell('<i style="--s:url(art/fx/finale/'+n+'s.webp?v=3)"></i>','필살기')+'</div>');
 }
 // 전투 미리보기: 세 단계로 자란 뒤 필살기를 한 번 보여 준다
 function demo(host,n){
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
 const ready=()=>window.finale&&window.sovereign&&globalThis.regalia&&globalThis.puppet;
 function sync(){if(!ready())return;for(const n of Object.keys(list)){const on=worn(n);if(last[n]===on)continue;if(last[n]===undefined&&!on){last[n]=on;continue}last[n]=on;dress(+n)}}
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:Object.keys(list).map(n=>'data-'+slot(n)+'-skin')});
 if(document.readyState==='complete')sync();else addEventListener('load',sync);
 return {list,items,stages,demo,worn,key,sync,shot:n=>worn(n)?list[n].shot:n};
})();
