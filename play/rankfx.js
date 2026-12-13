// 2026-12-13 대표 지시: 족보마다 내용에 맞는 서로 다른 연출 (고스톱 원고·투고·쓰리고처럼)
(()=>{
 const R='art/fx/';
 const css=`
 .rfx{position:absolute;inset:0;pointer-events:none;z-index:44;overflow:hidden}
 .rfx i{position:absolute;display:block}
 .rfx .sh{background-repeat:no-repeat;transform:translate(-50%,-50%)}
 .rfx .card{width:9%;aspect-ratio:3/4;border-radius:6px;background:linear-gradient(160deg,#fff8e6,#f2d79a);border:2px solid #b8862b;box-shadow:0 3px 10px #0007}
 .rfx .ray{left:50%;top:50%;width:160%;height:160%;transform:translate(-50%,-50%);background:repeating-conic-gradient(from 0deg,#ffe8a055 0 6deg,transparent 6deg 18deg);border-radius:50%;animation:rfxSpin 2.4s linear forwards}
 .rfx .dim{inset:0;background:radial-gradient(circle,#0000 20%,#000a 85%);animation:rfxFade 1.8s ease forwards}
 .rfx .word{left:50%;top:22%;transform:translate(-50%,-50%);font:900 clamp(26px,9dvh,60px)/1.1 system-ui,sans-serif;color:#fff6cf;text-shadow:-2px -2px 0 #6b3300,2px -2px 0 #6b3300,-2px 2px 0 #6b3300,2px 2px 0 #6b3300,0 5px 0 #6b3300,0 0 20px var(--c);white-space:nowrap;letter-spacing:.04em}
 .rfx .streak{height:6%;left:-40%;width:40%;border-radius:99px;background:linear-gradient(90deg,transparent,var(--c),#fff);filter:drop-shadow(0 0 8px var(--c))}
 .rfx .ring{left:50%;top:50%;width:10%;aspect-ratio:1;border-radius:50%;border:5px solid var(--c);transform:translate(-50%,-50%);box-shadow:0 0 22px var(--c)}
 .rfx .pillar{bottom:0;width:6%;height:0;background:linear-gradient(90deg,transparent,var(--c) 30%,#fff 50%,var(--c) 70%,transparent);-webkit-mask:linear-gradient(0deg,#000 60%,transparent);mask:linear-gradient(0deg,#000 60%,transparent);filter:drop-shadow(0 0 12px var(--c))}
 .rfx .drop{width:3.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff7c0,#f3b320 60%,#a86a00);box-shadow:0 0 6px #ffd76a}
 .rfx .crown{left:50%;top:-30%;font-size:clamp(40px,14dvh,96px);transform:translateX(-50%);filter:drop-shadow(0 0 14px #ffd76a)}
 @keyframes rfxSpin{0%{opacity:0;rotate:0deg}15%{opacity:1}80%{opacity:1}100%{opacity:0;rotate:60deg}}
 @keyframes rfxFade{0%{opacity:0}20%{opacity:1}75%{opacity:1}100%{opacity:0}}
 @media (prefers-reduced-motion:reduce){.rfx{display:none}}`;
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 const A=(n,k,o)=>n.animate(k,o);
 function sheet(layer,src,frames,px,x,y,size,ms){
  const n=document.createElement('i');n.className='sh';
  Object.assign(n.style,{left:x+'%',top:y+'%',width:size+'px',height:size+'px',backgroundImage:`url(${R}${src})`,backgroundSize:`${frames*size}px ${size}px`});
  layer.append(n);let f=0;const step=ms/frames;
  const t=setInterval(()=>{f++;if(f>=frames){clearInterval(t);n.remove();return}n.style.backgroundPosition=`${-f*size}px 0`},step);
  return n;
 }
 const shake=(amp,ms)=>{const f=document.getElementById('field');if(!f)return;
  A(f,[0,1,2,3,4,5].map(i=>({translate:i===5?'0 0':`${(i%2?1:-1)*amp}px ${(i%3-1)*amp*.6}px`})),{duration:ms,easing:'linear'})};
 const flash=(layer,c,ms=260)=>{const n=document.createElement('i');n.style.cssText=`inset:0;background:${c}`;layer.append(n);A(n,[{opacity:.75},{opacity:0}],{duration:ms,fill:'forwards'})};
 const word=(layer,t,c,delay=0,ms=1100)=>{const n=document.createElement('i');n.className='word';n.textContent=t;n.style.setProperty('--c',c);layer.append(n);
  A(n,[{opacity:0,scale:2.2},{opacity:1,scale:.92,offset:.18},{opacity:1,scale:1,offset:.3},{opacity:1,offset:.8},{opacity:0,scale:1.05,translate:'0 -10px'}],{duration:ms,delay,fill:'both',easing:'cubic-bezier(.2,.9,.3,1)'})};
 const cards=(layer,n,delay)=>{const out=[];for(let k=0;k<n;k++){const c=document.createElement('i');c.className='card';layer.append(c);out.push(c)}return out};

 const FX={
  // 원페어: 카드 두 장이 "착" 붙는 한 방
  '2,1,1,1':(L,c)=>{const [a,b]=cards(L,2);
   A(a,[{left:'20%',top:'45%',rotate:'-20deg'},{left:'44%',top:'45%',rotate:'-6deg'}],{duration:260,fill:'forwards',easing:'ease-in'});
   A(b,[{left:'72%',top:'45%',rotate:'20deg'},{left:'48%',top:'45%',rotate:'6deg'}],{duration:260,fill:'forwards',easing:'ease-in'});
   setTimeout(()=>{sheet(L,'sheet-hit-holy.webp',8,128,50,50,170,360);shake(3,160)},250);
   [a,b].forEach(x=>A(x,[{opacity:1},{opacity:0}],{delay:700,duration:250,fill:'forwards'}));},
  // 투페어: 두 쌍이 X자로 엇갈리며 두 번 "착착"
  '2,2,1':(L,c)=>{const cs=cards(L,4);const pos=[[10,25,38,44],[90,75,62,44],[10,75,38,56],[90,25,62,56]];
   cs.forEach((x,i)=>{const [x0,y0,x1,y1]=pos[i];A(x,[{left:x0+'%',top:y0+'%'},{left:x1+'%',top:y1+'%',rotate:(i%2?12:-12)+'deg'}],{duration:240,delay:i<2?0:180,fill:'forwards',easing:'ease-in'});A(x,[{opacity:1},{opacity:0}],{delay:820,duration:240,fill:'forwards'})});
   setTimeout(()=>{sheet(L,'sheet-hit-water.webp',8,128,42,48,150,340);shake(3,140)},230);
   setTimeout(()=>{sheet(L,'sheet-hit-water.webp',8,128,58,54,150,340);shake(4,160)},410);},
  // 트리플: 쿵·쿵·쿵 세 번 내려찍기
  '3,1,1':(L,c)=>{[30,50,70].forEach((x,i)=>setTimeout(()=>{sheet(L,'sheet-manual-aoe.webp',8,192,x,56,300,420);shake(4+i*2,170)},i*190));
   word(L,'쿵! 쿵! 쿵!',c,560,900);},
  // 풀하우스: 정식 세트가 차려지듯 금빛 링이 퍼지고 접시 순서대로 착지
  '3,2':(L,c)=>{for(let i=0;i<3;i++){const r=document.createElement('i');r.className='ring';r.style.setProperty('--c',c);L.append(r);A(r,[{width:'6%',opacity:1},{width:'85%',opacity:0}],{duration:900,delay:i*170,fill:'both',easing:'ease-out'})}
   [[28,40],[50,34],[72,40],[38,62],[62,62]].forEach(([x,y],i)=>setTimeout(()=>sheet(L,'sheet-kill-coin-pop.webp',8,128,x,y,140,420),120+i*110));
   word(L,'정식 세트!',c,620,1000);},
  // 포카드: 네 귀퉁이에서 불기둥 + 강한 진동
  '4,1':(L,c)=>{[8,32,58,82].forEach((x,i)=>{const p=document.createElement('i');p.className='pillar';p.style.left=x+'%';p.style.setProperty('--c',c);L.append(p);
    A(p,[{height:'0%',opacity:1},{height:'110%',opacity:1,offset:.4},{height:'110%',opacity:0}],{duration:900,delay:i*120,fill:'both'});
    setTimeout(()=>sheet(L,'sheet-hit-fire.webp',8,128,x+4.5,78,200,400),i*120)});
   setTimeout(()=>{flash(L,'#ffb56688');shake(8,260)},480);word(L,'특선!',c,560,1000);},
  // 파이브 카드(한상차림): 암전 + 금빛 광선 + 코인 비 + 큰 컷인
  '5':(L,c)=>{const d=document.createElement('i');d.className='dim';L.append(d);const r=document.createElement('i');r.className='ray';L.append(r);
   flash(L,'#fff5',300);shake(10,320);
   for(let i=0;i<26;i++){const p=document.createElement('i');p.className='drop';p.style.left=(4+Math.random()*92)+'%';L.append(p);A(p,[{top:'-8%',rotate:'0deg'},{top:'108%',rotate:'540deg'}],{duration:900+Math.random()*600,delay:200+Math.random()*700,fill:'both',easing:'ease-in'})}
   word(L,'한상차림!!',c,250,1600);},
  // 스트레이트: 왼→오 연속 질주선
  straight:(L,c)=>{[30,44,58,72].forEach((y,i)=>{const s=document.createElement('i');s.className='streak';s.style.top=y+'%';s.style.setProperty('--c',c);L.append(s);A(s,[{left:'-40%'},{left:'110%'}],{duration:420,delay:i*90,fill:'both',easing:'ease-in'})});
   setTimeout(()=>sheet(L,'sheet-hit-lightning.webp',8,128,88,50,200,360),420);word(L,'순서대로!',c,380,900);},
  fourStep:(L,c)=>{[40,58].forEach((y,i)=>{const s=document.createElement('i');s.className='streak';s.style.top=y+'%';s.style.setProperty('--c',c);L.append(s);A(s,[{left:'-40%'},{left:'110%'}],{duration:420,delay:i*110,fill:'both',easing:'ease-in'})})},
  // 플러시: 같은 색 물결이 화면을 한 번 쓸고 감
  flush:(L,c)=>{const w=document.createElement('i');w.style.cssText=`top:0;bottom:0;width:60%;background:linear-gradient(90deg,transparent,${c}aa,transparent)`;L.append(w);A(w,[{left:'-60%'},{left:'100%'}],{duration:700,fill:'both',easing:'ease-in-out'});
   setTimeout(()=>sheet(L,'sheet-hit-space.webp',8,128,50,50,220,420),300);word(L,'한 빛깔!',c,320,900);}
 };
 FX.pairStraight=(L,c)=>{FX['2,1,1,1'](L,c);setTimeout(()=>FX.fourStep(L,c),300)};
 FX.pairFlush=(L,c)=>{FX['2,1,1,1'](L,c);setTimeout(()=>FX.flush(L,c),280)};
 FX.fullFlush=(L,c)=>{FX.flush(L,c);setTimeout(()=>FX['3,2'](L,c),350)};
 FX.straightFlush=(L,c)=>{FX.straight(L,c);setTimeout(()=>FX.flush(L,c),380);setTimeout(()=>{flash(L,'#e5baff88');shake(8,260)},760)};
 FX.royal=(L,c)=>{FX['5'](L,'#ffe49b');const k=document.createElement('i');k.className='crown';k.textContent='♛';k.style.color='#ffd76a';L.append(k);
  A(k,[{top:'-30%'},{top:'18%',offset:.35},{top:'16%',offset:.45},{top:'16%',opacity:1,offset:.85},{top:'16%',opacity:0}],{duration:1800,fill:'both',easing:'cubic-bezier(.3,1.4,.5,1)'})};
 const COLOR={'2,1,1,1':'#a8e3a2','2,2,1':'#76e4d2','3,1,1':'#8acbff','3,2':'#ffd180','4,1':'#ffb566','5':'#ffe49b',straight:'#73e6ff',fourStep:'#b9d7ff',flush:'#c1a5ff',pairStraight:'#85e7cc',pairFlush:'#d3a7ff',fullFlush:'#ffbd85',straightFlush:'#e5baff',royal:'#ffe49b'};
 let last=null;
 window.stdRankFx=(key,still)=>{
  if(still||!FX[key]||navigator.webdriver&&!window.stdRankFxInTest)return;
  const field=document.getElementById('field');if(!field)return;
  last?.remove();const L=document.createElement('div');L.className='rfx';L.dataset.rank=key;field.append(L);last=L;
  try{FX[key](L,COLOR[key])}catch(e){}
  setTimeout(()=>{if(L.isConnected)L.remove();if(last===L)last=null},2600);
 };
 window.stdRankFx.keys=Object.keys(FX);
})();
