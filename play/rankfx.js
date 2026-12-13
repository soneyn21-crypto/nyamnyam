// 2026-12-13 대표: 족보마다 내용에 맞는 서로 다른 연출. "고스톱 같은 건 예시였고 우린 고급지게."
// 원칙: 외침 글자·카드 딱지 없이, 빛·선·입자로 족보의 성격을 보여 주고 이름은 단정한 금빛 명판으로. 높은 족보일수록 화면을 더 크게 씀.
(()=>{
 const R='art/fx/';
 const css=`
 .rfx{position:absolute;inset:0;pointer-events:none;z-index:44;overflow:hidden}
 .rfx i{position:absolute;display:block}
 .rfx .sh{background-repeat:no-repeat;transform:translate(-50%,-50%)}
 .rfx .vig{inset:0;background:radial-gradient(ellipse at 50% 45%,#0000 35%,#0d0a06c0 100%)}
 .rfx .plate{left:50%;top:22%;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:2px;white-space:nowrap}
 .rfx .plate small{font:600 clamp(8px,2.2dvh,12px)/1 Georgia,'Times New Roman',serif;letter-spacing:.42em;color:#f4dfa3;text-shadow:0 1px 2px #0009;padding-left:.42em}
 .rfx .plate b{font:900 clamp(20px,6.6dvh,40px)/1.05 Kitchen,sans-serif;color:#fff8e2;letter-spacing:.04em;
  text-shadow:0 0 1px #5a3a08,0 2px 0 #8a5a12,0 3px 6px #0008,0 0 18px var(--c)}
 .rfx .plate u{display:block;height:2px;width:clamp(120px,40vw,300px);text-decoration:none;background:linear-gradient(90deg,#0000,var(--c),#fff6d0,var(--c),#0000)}
 .rfx .plate.big b{font-size:clamp(26px,9dvh,56px)}
 .rfx .needle{height:3px;width:34%;top:50%;border-radius:3px;background:linear-gradient(90deg,#0000,var(--c),#fff);filter:drop-shadow(0 0 6px var(--c))}
 .rfx .ring{left:50%;top:50%;aspect-ratio:1;border-radius:50%;border:2px solid var(--c);transform:translate(-50%,-50%);box-shadow:0 0 14px var(--c),inset 0 0 10px var(--c)}
 .rfx .col{bottom:8%;width:1.6%;border-radius:99px;background:linear-gradient(0deg,#0000,var(--c) 30%,#fff 70%,#0000);filter:drop-shadow(0 0 8px var(--c))}
 .rfx .ribbon{height:5%;left:-60%;width:60%;border-radius:99px;background:linear-gradient(90deg,#0000,var(--c) 55%,#fff);filter:drop-shadow(0 0 10px var(--c))}
 .rfx .aurora{inset:-20% -10%;background:linear-gradient(115deg,#0000 25%,var(--c) 45%,#fff8 50%,var(--c) 55%,#0000 75%);mix-blend-mode:screen;opacity:.55}
 .rfx .mandala{left:50%;top:50%;width:62vmin;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);
  background:repeating-conic-gradient(from 0deg,var(--c) 0 1.2deg,#0000 1.2deg 15deg);-webkit-mask:radial-gradient(circle,#0000 38%,#000 40%,#000 47%,#0000 49%,#0000 60%,#000 62%,#000 64%,#0000 66%);mask:radial-gradient(circle,#0000 38%,#000 40%,#000 47%,#0000 49%,#0000 60%,#000 62%,#000 64%,#0000 66%);opacity:.85}
 .rfx .beam{left:50%;top:50%;height:2.4%;width:75%;transform-origin:0 50%;background:linear-gradient(90deg,#fff,var(--c) 40%,#0000);filter:drop-shadow(0 0 8px var(--c))}
 .rfx .rays{left:50%;top:50%;width:170vmax;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:repeating-conic-gradient(from 0deg,#ffe8a033 0 3deg,#0000 3deg 14deg);-webkit-mask:radial-gradient(circle,#000 0,#0000 45%);mask:radial-gradient(circle,#000 0,#0000 45%)}
 .rfx .dust{width:5px;height:5px;border-radius:50%;background:#fff3c4;box-shadow:0 0 8px 2px #ffd76a}
 .rfx .crown{left:50%;top:46%;width:clamp(60px,20dvh,120px);transform:translate(-50%,-50%);filter:drop-shadow(0 0 16px #ffd76a)}
 @media (prefers-reduced-motion:reduce){.rfx{display:none}}`;
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 const A=(n,k,o)=>n.animate(k,{fill:'both',...o});
 const add=(L,cls,style={})=>{const n=document.createElement('i');n.className=cls;Object.assign(n.style,style);L.append(n);return n};
 function sheet(L,src,frames,x,y,size,ms){const n=add(L,'sh',{left:x+'%',top:y+'%',width:size+'px',height:size+'px',backgroundImage:`url(${R}${src})`,backgroundSize:`${frames*size}px ${size}px`});
  let f=0;const t=setInterval(()=>{f++;if(f>=frames){clearInterval(t);n.remove();return}n.style.backgroundPosition=`${-f*size}px 0`},ms/frames)}
 const shake=(amp,ms)=>{const f=document.getElementById('field');if(f)f.animate([0,1,2,3,4].map(i=>({translate:i===4?'0 0':`${(i%2?1:-1)*amp}px 0`})),{duration:ms})};
 const NAME={'2,1,1,1':['원페어','ONE PAIR'],'2,2,1':['투페어','TWO PAIR'],'3,1,1':['트리플','THREE OF A KIND'],'3,2':['풀하우스','FULL HOUSE'],'4,1':['포카드','FOUR OF A KIND'],'5':['파이브 카드','FIVE OF A KIND'],
  straight:['스트레이트','STRAIGHT'],fourStep:['포 스텝','FOUR STEP'],flush:['플러시','FLUSH'],pairStraight:['페어 스트레이트','PAIR STRAIGHT'],pairFlush:['페어 플러시','PAIR FLUSH'],fullFlush:['풀하우스 플러시','FULL FLUSH'],
  straightFlush:['스트레이트 플러시','STRAIGHT FLUSH'],royal:['로열 코스','ROYAL COURSE']};
 function plate(L,key,c,delay,ms,big){
  const [ko,en]=NAME[key]||['',''];if(!ko)return;
  const p=document.createElement('div');p.className='plate'+(big?' big':'');p.style.setProperty('--c',c);p.style.position='absolute';
  p.innerHTML='<small></small><b></b><u></u>';p.querySelector('small').textContent=en;p.querySelector('b').textContent=ko;L.append(p);
  A(p,[{opacity:0,filter:'blur(6px)'},{offset:.18,opacity:1,filter:'blur(0)'},{offset:.82,opacity:1},{opacity:0,translate:'0 -6px'}],{duration:ms,delay,easing:'ease-out'});
  A(p.querySelector('u'),[{scale:'0 1'},{offset:.3,scale:'1 1'},{scale:'1 1'}],{duration:ms,delay});
 }
 const dust=(L,n,ms)=>{for(let i=0;i<n;i++){const d=add(L,'dust',{left:(4+Math.random()*92)+'%'});A(d,[{top:'-4%',opacity:0},{offset:.15,opacity:1},{top:(60+Math.random()*45)+'%',opacity:0}],{duration:ms*(.6+Math.random()*.6),delay:Math.random()*ms*.5,easing:'cubic-bezier(.3,0,.6,1)'})}};
 const vig=(L,ms)=>{const v=add(L,'vig');A(v,[{opacity:0},{offset:.18,opacity:1},{offset:.82,opacity:1},{opacity:0}],{duration:ms});return v};
 const FX={
  // 원페어: 빛 바늘 두 개가 양쪽에서 미끄러져 와 한 점에서 만난다
  '2,1,1,1':(L,c)=>{const a=add(L,'needle',{left:'-34%'}),b=add(L,'needle',{left:'100%',transform:'scaleX(-1)'});[a,b].forEach(x=>x.style.setProperty('--c',c));
   A(a,[{left:'-34%',opacity:1},{offset:.55,left:'16%',opacity:1},{left:'16%',opacity:0}],{duration:620,easing:'cubic-bezier(.5,0,.2,1)'});
   A(b,[{left:'100%',opacity:1},{offset:.55,left:'50%',opacity:1},{left:'50%',opacity:0}],{duration:620,easing:'cubic-bezier(.5,0,.2,1)'});
   setTimeout(()=>sheet(L,'sheet-hit-holy.webp',8,50,50,150,360),300);plate(L,'2,1,1,1',c,220,1100)},
  // 투페어: 두 겹의 고리가 차례로 퍼진다
  '2,2,1':(L,c)=>{[[40,0],[60,170]].forEach(([x,d])=>[0,90].forEach(dd=>{const r=add(L,'ring',{left:x+'%'});r.style.setProperty('--c',c);A(r,[{width:'2%',opacity:1},{width:'30%',opacity:0}],{duration:700,delay:d+dd,easing:'ease-out'})}));plate(L,'2,2,1',c,220,1150)},
  // 트리플: 가는 빛기둥 셋이 차례로 솟는다
  '3,1,1':(L,c)=>{[32,50,68].forEach((x,i)=>{const p=add(L,'col',{left:x+'%'});p.style.setProperty('--c',c);A(p,[{height:'0%',opacity:1},{offset:.45,height:'70%',opacity:1},{height:'70%',opacity:0}],{duration:900,delay:i*130,easing:'cubic-bezier(.2,.8,.3,1)'})});
   setTimeout(()=>shake(2,140),300);plate(L,'3,1,1',c,330,1200)},
  // 풀하우스: 금빛 문양 고리가 돌며 펼쳐진다
  '3,2':(L,c)=>{vig(L,1500);const m=add(L,'mandala');m.style.setProperty('--c',c);A(m,[{scale:'.4',rotate:'0deg',opacity:0},{offset:.3,scale:'1',opacity:.85},{rotate:'40deg',opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.8,.3,1)'});plate(L,'3,2',c,250,1350)},
  // 포카드: 네 방향 빛줄기가 중앙으로 모여 번쩍
  '4,1':(L,c)=>{vig(L,1500);[-150,-30,30,150].forEach((a,i)=>{const b=add(L,'beam');b.style.setProperty('--c',c);A(b,[{rotate:(a+180)+'deg',scale:'0 1',opacity:1},{offset:.5,rotate:(a+180)+'deg',scale:'1 1',opacity:1},{rotate:(a+180)+'deg',scale:'1 .2',opacity:0}],{duration:700,delay:i*60})});
   setTimeout(()=>{sheet(L,'sheet-hit-holy.webp',8,50,50,240,420);shake(5,220)},380);plate(L,'4,1',c,420,1300)},
  // 파이브 카드: 암전 + 느린 금빛 광선 + 금가루, 큰 명판
  '5':(L,c)=>{vig(L,2200);const r=add(L,'rays');A(r,[{opacity:0,rotate:'0deg'},{offset:.2,opacity:1},{offset:.8,opacity:1},{opacity:0,rotate:'30deg'}],{duration:2200});
   dust(L,30,1800);setTimeout(()=>shake(4,260),200);plate(L,'5',c,250,1900,true)},
  // 스트레이트: 한 줄기 빛 리본이 왼쪽에서 오른쪽으로 매끈하게
  straight:(L,c)=>{const s=add(L,'ribbon',{top:'48%'});s.style.setProperty('--c',c);A(s,[{left:'-60%'},{left:'110%'}],{duration:620,easing:'cubic-bezier(.6,0,.3,1)'});
   for(let i=0;i<10;i++){const d=add(L,'dust',{top:(46+Math.random()*8)+'%',left:(10+i*8)+'%'});A(d,[{opacity:0},{offset:.4,opacity:1},{opacity:0,translate:'0 10px'}],{duration:600,delay:60+i*45})}
   plate(L,'straight',c,300,1150)},
  fourStep:(L,c)=>{const s=add(L,'ribbon',{top:'48%',height:'3%'});s.style.setProperty('--c',c);A(s,[{left:'-60%'},{left:'110%'}],{duration:560,easing:'cubic-bezier(.6,0,.3,1)'});plate(L,'fourStep',c,260,1000)},
  // 플러시: 같은 빛깔의 오로라가 한 번 스친다
  flush:(L,c)=>{const w=add(L,'aurora');w.style.setProperty('--c',c);A(w,[{translate:'-60% 0',opacity:0},{offset:.3,opacity:.6},{translate:'60% 0',opacity:0}],{duration:1000,easing:'ease-in-out'});plate(L,'flush',c,280,1150)}
 };
 FX.pairStraight=(L,c)=>{FX.fourStep(L,c);setTimeout(()=>FX['2,1,1,1'](L,c),200)};
 FX.pairFlush=(L,c)=>{FX.flush(L,c);setTimeout(()=>FX['2,1,1,1'](L,c),250)};
 FX.fullFlush=(L,c)=>{FX.flush(L,c);setTimeout(()=>FX['3,2'](L,c),300)};
 FX.straightFlush=(L,c)=>{FX.straight(L,c);setTimeout(()=>FX.flush(L,c),300);setTimeout(()=>FX['4,1'](L,c),600)};
 FX.royal=(L,c)=>{FX['5'](L,'#ffe49b');const k=document.createElementNS('http://www.w3.org/2000/svg','svg');k.setAttribute('viewBox','0 0 100 70');k.setAttribute('class','crown');
  k.innerHTML='<defs><linearGradient id="rfxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#f3c34a"/><stop offset="1" stop-color="#a8700f"/></linearGradient></defs><path d="M8 60 L4 18 L28 38 L50 8 L72 38 L96 18 L92 60 Z" fill="url(#rfxg)" stroke="#6b4300" stroke-width="2.5" stroke-linejoin="round"/><rect x="8" y="58" width="84" height="8" rx="3" fill="url(#rfxg)" stroke="#6b4300" stroke-width="2"/><circle cx="50" cy="40" r="6" fill="#e2412c" stroke="#6b4300" stroke-width="1.5"/>';
  Object.assign(k.style,{position:'absolute'});L.append(k);A(k,[{opacity:0,translate:'0 -30px',scale:'1.3'},{offset:.3,opacity:1,translate:'0 0',scale:'1'},{offset:.85,opacity:1},{opacity:0}],{duration:2000,easing:'cubic-bezier(.3,1.3,.5,1)'})};
 // 복합 족보는 하위 연출의 명판을 지우고 자기 이름 명판 하나만 남긴다
 const COMBO=new Set(['pairStraight','pairFlush','fullFlush','straightFlush','royal']);
 const COLOR={'2,1,1,1':'#bfe8b6','2,2,1':'#8fe6d6','3,1,1':'#9fd2ff','3,2':'#ffd38a','4,1':'#ffbd7a','5':'#ffe49b',straight:'#8fe9ff',fourStep:'#c6defd',flush:'#cdb4ff',pairStraight:'#9feadb',pairFlush:'#dcb8ff',fullFlush:'#ffc89a',straightFlush:'#e8c8ff',royal:'#ffe49b'};
 let last=null;
 window.stdRankFx=(key,still)=>{
  if(still||!FX[key]||navigator.webdriver&&!window.stdRankFxInTest)return;
  const field=document.getElementById('field');if(!field)return;
  last?.remove();const L=document.createElement('div');L.className='rfx';L.dataset.rank=key;field.append(L);last=L;
  try{
   FX[key](L,COLOR[key]);
   if(COMBO.has(key)){const own=()=>L.querySelectorAll('.plate:not([data-own])').forEach(p=>p.remove());[0,260,320,620].forEach(t=>setTimeout(own,t+5));
    const p0=L.childElementCount;plate(L,key,COLOR[key],0,1700,key==='royal');L.lastElementChild.dataset.own='1'}
  }catch(e){}
  setTimeout(()=>{if(L.isConnected)L.remove();if(last===L)last=null},3000);
 };
 window.stdRankFx.keys=Object.keys(FX);
})();
