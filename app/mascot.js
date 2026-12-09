/* v28 · load after evo.js. Beta tuning only. No board slots, collection grants or new storage keys. */
(function(w){
'use strict';
if(w.NyamMascot)return;
const CFG={
 base:5,milestones:[10,20,30,50,80,100],bonus:2,
 costs:[1,2,3,5,8,13,21].map((n,i)=>Array(i===6?4:5).fill(n)), // provisional; previous costs unchanged
 fieldCD:18,trialRound:10,
 basicSeconds:3.2,basicRatio:.14,cooldown:9,starGain:.02,stageGain:.08,secondary:.4,dragon:1.8,
 radius:90,cone:120,line:140,width:44,
 // One row per stable save ID. Keep retired rows with selectable:false. To reskin, change folder/name only. kit = mong/lion/soda/dark.
 families:{
  mong:{folder:'mongjel',kit:'mong',name:'몽젤',key:'u57',color:'#ff81b6',skill:'젤리 파동',desc:'가까이 모인 적에게 말랑한 파동이 퍼져요.'},
  lion:{folder:'lion',kit:'lion',name:'크림 사자',key:'u40',color:'#ffbc47',skill:'수호 포효',desc:'선두에서 뒤쪽으로 부채꼴 포효를 펼쳐요.'},
  soda:{folder:'soda',kit:'soda',name:'소다',key:'u59',color:'#35cbff',skill:'탄산 관통',desc:'줄지은 적을 날카로운 물살로 꿰뚫어요.'},
  dark:{folder:'dark',kit:'dark',name:'초코 흑룡',key:'u43',color:'#b282ff',skill:'흑설탕 브레스',desc:'한 적에게 모든 힘을 집중해요.'}
 }};
const F=CFG.families,ids=Object.keys(F),num=n=>Number.isSafeInteger(n)&&n>=0;
const ordinary=g=>g&&!g.bench&&!g.daily&&(!g.mode||g.mode==='normal');
const fresh=()=>({id:null,stage:1,star:1,material:0,receipts:{}});
const read=()=>M.mascot||fresh();
const valid=p=>p&&(p.id===null||ids.includes(p.id))&&Number.isInteger(p.stage)&&p.stage>=1&&p.stage<=7&&Number.isInteger(p.star)&&p.star>=1&&p.star<=5&&num(p.material)&&p.receipts&&typeof p.receipts==='object'&&!Array.isArray(p.receipts);
const cost=p=>CFG.costs[p.stage-1]?.[p.star-1]??null;
const mult=p=>1+CFG.stageGain*(p.stage-1)+CFG.starGain*((p.stage-1)*5+p.star-1);
const key=p=>'mascot-'+p.id+'-'+p.stage;
const kit=p=>F[p.id].kit;const art=p=>{const id=F[p.id].folder;return 'assets/art-r1/'+id+'-evo/'+id+'_s'+p.stage+'.webp'};
const imgs=new Map();
function load(path){if(!path)return null;let a=imgs.get(path);if(!a){a=new Image();imgs.set(path,a);a.src=path}return a.naturalWidth?a:null}
function image(p){
 const f=F[p.id];let a=null;
 for(let j=p.stage;j>=1&&!a;j--)a=load(art({id:p.id,stage:j}));
 if(!a){const u=IM['uc_'+f.key];if(u?.width)a=u}
 if(a)return [a,a.width,a.height];
 a=IM['us_'+f.key];return a?.width?[a,a.width/4,a.height/2]:null;
}
function portrait(c,p,x,y,size){
 const v=image(p);if(!v){c.fillStyle=F[p.id].color;c.font='bold '+size*.5+'px system-ui';c.textAlign='center';c.fillText(F[p.id].name[0],x,y+size*.15);return}
 const [a,b,h]=v,k=size/Math.max(b,h);c.drawImage(a,0,0,b,h,x-b*k/2,y-h*k/2,b*k,h*k)
}
function thumb(c,p){
 let start=performance.now();function frame(){if(!c.isConnected)return;const a=c.getContext('2d');a.clearRect(0,0,160,160);portrait(a,p,80,80,154);if(performance.now()-start<3000)setTimeout(frame,240)}
 requestAnimationFrame(frame)
}
const oldEnd=endRun,oldSave=saveMeta,oldHome=home,oldTick=heroTick,oldDraw=drawHero;
let pending=null,dialog=null,notice='',busy=false;
function close(){if(dialog){dialog.close();dialog.remove();dialog=null}}
function modal(title,html){
 close();const d=document.createElement('dialog');dialog=d;d.className='mascotBox';d.innerHTML='<h2>'+title+'</h2>'+html+'<button data-back>닫기</button>';
 document.body.appendChild(d);d.querySelector('[data-back]').onclick=close;d.onclose=()=>{d.remove();if(dialog===d)dialog=null};d.showModal();return d
}
const style=document.createElement('style');style.textContent=`
.mascotBox,#mascotCard{font:15px/1.45 system-ui;color:#442840;background:#fff7e6;border:1px solid #e1bb77;border-radius:18px;text-align:center;box-sizing:border-box;word-break:keep-all;touch-action:pan-y}
.mascotBox{margin:auto;padding:15px;width:min(440px,94vw);max-height:88vh;overflow:auto;overscroll-behavior:contain}
.mascotBox::backdrop{background:#211635af}
.mascotBox *{touch-action:pan-y;text-shadow:none}
.mascotBox h2{font:bold 21px system-ui;color:#492748;margin:6px}
.mascotBox button,#mascotCard button{min-height:44px;border:0;border-radius:12px;padding:7px 12px;background:#542e66;color:white;font:bold 15px system-ui;cursor:pointer;margin:3px}
.mascotBox button[data-back]{background:#efe1cd;color:#462943}
.mascotBox .choices{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.mascotBox .choices button{background:#fff;color:#412841;border-bottom:3px solid var(--accent)}
.mascotBox canvas,#mascotCard canvas{display:block;margin:auto;width:72px;height:72px}
#mascotCard{display:flex;flex:none;align-items:center;gap:6px;width:min(95%,420px);padding:6px;margin:5px auto;position:relative;z-index:1}
#mascotCard canvas{width:54px;height:54px;margin:0}
@media (orientation:landscape){.mascotBox{width:min(720px,96vw);max-height:94vh;padding:10px 14px}.mascotBox h2{font-size:19px;margin:2px}.mascotBox .choices{grid-template-columns:repeat(4,1fr)}.mascotBox .choices canvas{width:64px;height:64px}.mascotBox p{margin:4px 0}}
#mascotCard div{flex:1;text-align:left}#mascotCard small{display:block;font-size:12px}
#mascotCard button:disabled{opacity:.52}
.nyam-ui-polish #home.nyam-brand-home>#mascotCard{order:2;max-width:100%}
@media(min-width:640px) and (orientation:landscape){
.nyam-ui-polish #home.nyam-brand-home>#mascotCard{grid-column:1;grid-row:2 / span 2;align-self:end;width:100%}
.nyam-ui-polish #home.nyam-brand-home:has(#mascotCard)>.charbar{margin-bottom:100px!important}
}
`;document.head.appendChild(style);
// Attach material to the original end receipt BEFORE its existing write and deletion of the run.
saveMeta=function(){
 const a=pending;
 if(a&&!a.checked&&a.owner===M&&G===a.run&&M.settle?.[a.tag]?.end){
  a.checked=true;const p=read();
  if(valid(p)&&!Object.hasOwn(p.receipts,a.tag)){
   const amount=a.amount;
   if(num(p.material+amount)){M.mascot={...p,material:p.material+amount,receipts:{...p.receipts,[a.tag]:amount}};a.award=amount}
  }
 }
 const ok=oldSave.apply(this,arguments);if(a&&a.checked)a.saved=ok!==false;return ok
};
endRun=function(win){
 dismiss();
 if(state!=='play'||!ordinary(G))return oldEnd.apply(this,arguments);
 const prior=battles.get(G);if(prior){prior.trial=null;unlink(prior);prior.field=null;prior.slows=[];prior.aim=false}
 const tag=runTag(),done=Math.max(0,G.r-G.startR+(win?1:0)),amount=done>0&&G.kills>0?CFG.base+CFG.bonus*CFG.milestones.filter(n=>done>=n).length:0;
 const a={tag,run:G,owner:M,amount,checked:!!M.settle?.[tag]?.end};pending=a;
 let r;try{r=oldEnd.apply(this,arguments)}finally{pending=null}
 if(a.award!=null){
  notice=a.saved?'진화 재료 +'+a.award+(a.award?'':' · 한 라운드 완료와 처치 필요'):'정산 저장 확인 필요';
  const h=document.getElementById('big');if(h){const b=document.createElement('p');b.textContent=notice;h.after(b)}
  if(a.saved&&!read().id)choose();
 }
 return r
};
function write(prev,next){
 if(busy||!valid(next)||M.mascot!==prev)return false;
 busy=true;try{M.mascot=next;if(saveMeta()===false)throw Error('save');return true}
 catch(e){if(prev===undefined)delete M.mascot;else M.mascot=prev;notice='저장 실패 · 변경하지 않았어요';return false}finally{busy=false}
}
function choose(){
 const owner=M;
 if(read().id||!M.runs||!['home','over'].includes(state))return;
 const d=modal('함께 자랄 친구를 골라요','<p>'+notice+'</p><div class="choices">'+ids.filter(id=>F[id].selectable!==false).map(id=>'<button data-id="'+id+'" style="--accent:'+F[id].color+'"><canvas width="160" height="160"></canvas>'+F[id].name+'<br><small>3단계 · '+F[id].skill+'</small></button>').join('')+'</div><p id="mascotHint">그림은 임시 모습일 수 있어요. 선택은 한 번만 가능해요.</p><button id="mascotPick" disabled>먼저 친구를 눌러요</button>');
 let id;const pick=d.querySelector('#mascotPick');
 d.querySelectorAll('[data-id]').forEach(b=>{thumb(b.querySelector('canvas'),{id:b.dataset.id,stage:1});b.onclick=()=>{id=b.dataset.id;d.querySelector('#mascotHint').textContent=F[id].desc+' · 선택 후 변경할 수 없어요.';pick.disabled=false;pick.textContent=F[id].name+'와 함께하기'}});
 pick.onclick=()=>{if(dialog!==d||M!==owner||read().id||!id)return;
 if(!write(M.mascot,{...read(),id})){d.querySelector('#mascotHint').textContent=notice;return}
 notice='다음 일반전부터 영웅 옆에서 함께 싸워요.';close();card()}
}
function card(){
 document.getElementById('mascotCard')?.remove();
 if(state!=='home'||!M.runs)return;
 const p=read(),owner=M,b=document.createElement('section');b.id='mascotCard';
 const anchor=HOME.querySelector('#stage')||HOME.querySelector('#h_stats');
 if(anchor)anchor.before(b);else HOME.prepend(b);
 if(!valid(p)){b.textContent='마스코트 저장 확인 필요 · 원본 유지';return}
 if(!p.id){b.innerHTML='<div><b>나만의 마스코트</b><br><small>전투에서 함께 싸우고 함께 자라는 동반자예요 · 재료 '+p.material+'</small></div><button>마스코트 고르기</button>';b.querySelector('button').onclick=choose;return}
 const n=cost(p),left=CFG.costs[p.stage-1].slice(p.star-1).reduce((a,b)=>a+b,0);
 b.innerHTML='<canvas width="160" height="160"></canvas><div><b>'+F[p.id].name+' · '+p.stage+'단계 ★'+p.star+'</b><small>재료 '+p.material+' · '+(n===null?'이번 성장 완료':(p.stage===7?'완성':'진화')+'까지 '+Math.max(0,left-p.material)+'개 더')+'</small><small>'+(p.stage>=3?F[p.id].skill:'작은 별탄')+' · '+(p.stage>=7?'전장 C':p.stage>=6?'연계':p.stage>=5?'보조 B':p.stage>=4?'친구 연결':'눌러 지휘')+'</small></div><button '+(n===null||p.material<n?'disabled':'')+'>'+(n===null?'완성':(p.star===5?'진화':'별 올리기')+' · '+n)+'</button>';
 thumb(b.querySelector('canvas'),p);
 b.querySelector('button').onclick=()=>{if(state!=='home'||M!==owner||M.mascot!==p||n===null||p.material<n)return;
 const next={...p,material:p.material-n,stage:p.stage+(p.star===5?1:0),star:p.star===5?1:p.star+1};
 if(!write(p,next)){b.querySelector('small').textContent=notice;return}
 card();if(next.stage!==p.stage)celebrate(p,next);else toast2('★'+next.star+' · 함께 더 강해졌어요!')}
}
home=function(){dismiss();const r=oldHome.apply(this,arguments);card();return r};
// evo.js play() requires a live board cell. Reuse its exact R1 light renderer
// for home portraits without manufacturing a run or calling a combat skill.
const pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-cl(x))**3;
const sheets={"summon_03_beast_full.webp":[4,8,960,0.5,0.82],"summon_03_beast_low.webp":[4,4,960,0.5,0.82],"summon_04_celestial_full.webp":[4,8,1120,0.5,0.82],"summon_04_celestial_low.webp":[4,4,1120,0.5,0.82],"summon_05_taeguk_full.webp":[4,8,1280,0.5,0.5],"summon_05_taeguk_low.webp":[4,4,1280,0.5,0.5],"first_transform_full.webp":[5,10,1200,0.5,0.65],"first_transform_low.webp":[5,5,1200,0.5,0.65]};

function burst(c,q,t){
 const im=load(q.file),[cols,n,ms,px,py]=sheets[q.file.split("/").pop()];
 const progress=(t-(q.arrival?0:320))/ms;
 if(!im||progress<0||progress>=1)return;
 const j=Math.floor(progress*n),a=im.width/cols,b=im.height/(n/cols),h=q.low?94:122,d=h*a/b;
 c.drawImage(im,j%cols*a,Math.floor(j/cols)*b,a,b,-d*px,22-h*py,d,h);
}
function wrap(c,q,t,front){
 const p=cl(t/1200),hit=Math.exp(-((p-.46)**2)/.004),fade=cl(p*8)*cl((1-p)*4);
 c.save();c.globalAlpha*=fade;
 if(!front){
 const r=38+hit*15,g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,'#fffce1');g.addColorStop(.46,q.color);g.addColorStop(1,'#ffcd5700');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
 }else{
 c.globalAlpha*=hit;c.fillStyle='#fffce5';c.beginPath();c.ellipse(0,0,27,34,0,0,7);c.fill();c.globalAlpha=fade;
 burst(c,q,t);
 }
 const count=q.low?2:q.grade>=7?6:4;
 for(let i=0;i<count;i++){
 const a=p*9+i*2*pi/count;
 if((Math.sin(a)>0)!==front)continue;
 c.save();c.rotate(-.38);c.scale(1,.41);c.beginPath();c.arc(0,0,33+hit*12,a-.95,a);c.strokeStyle=i%2?q.color:'#fff3bb';c.lineWidth=2+i%3;c.stroke();c.restore();
 }
 if(front&&p>.44){
 const u=(p-.44)/.56;
 for(let i=0;i<(q.low?5:12+q.grade);i++){
 const a=i*2.4,d=21+(22+i%5*7)*ease(u);
 c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d+17*u*u);c.rotate(a);c.scale(1-u,1-u);c.fillStyle=i%2?'#fff7bf':q.color;c.beginPath();c.moveTo(-7,0);c.lineTo(0,-1.6);c.lineTo(4,0);c.lineTo(0,1.6);c.fill();c.restore();
 }}
 c.restore();
}

function celebrate(a,b){
 const f=F[b.id],api=w.NyamEvo;
 for(const p of [a,b])api?.register?.(key(p),{name:f.name,grade:p.stage,image:art(p)});
 const d=modal(f.name+' · '+b.stage+'단계 진화','<canvas width="440" height="350" style="width:min(100%,300px);height:auto"></canvas><p>'+(b.stage===2?'친구를 눌러 공격할 적을 직접 골라요.':['','','',f.skill+' 개화 · '+f.desc,'전장 친구 한 명을 연결하고 최근 적을 함께 겨냥해요.','보조 B 개방 · A와 재사용 시간을 공유해요.','연계 개방 · 명령 적중 후 3초 안에 연결 친구가 맞히면 한 번 더 발동해요.','전장 C 개방 · 4초 동안 네 번 타격해요.'][b.stage])+'</p>');
 const canvas=d.querySelector('canvas');
 if(api&&!api.playMascotPortrait)api.playMascotPortrait=homeEvolution;
 (api?.playMascotPortrait||homeEvolution)(canvas,a,b)
}
function homeEvolution(canvas,a,b){
 const f=F[b.id];
 const c=canvas.getContext('2d'),q={color:f.color,grade:b.stage,low:M.lowfx,file:'assets/vfx-r1/first_transform_'+(M.lowfx?'low':'full')+'.webp'},start=performance.now();
 load(q.file);
 function frame(now){if(!canvas.isConnected)return;const t=Math.min(1200,now-start),p=t/1200;
 c.clearRect(0,0,440,350);c.save();c.translate(220,175);c.scale(2.6,2.6);wrap(c,q,t,false);
 portrait(c,p<.46?a:b,0,0,88+24*Math.exp(-((p-.61)**2)/.009));wrap(c,q,t,true);c.restore();
 if(t<1200)requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
}
const battles=new WeakMap();
function battle(){
 if(!ordinary(G)||!M?.mascot?.id||!valid(M.mascot))return null;
 if(!battles.has(G)){const p=M.mascot;battles.set(G,{p,link:null,recent:null,combo:null,field:null,trial:null,slows:[],beams:[],cd:G.resumed?(p.stage>=7?CFG.fieldCD:CFG.cooldown):0,basic:1,t:0,aim:false,fx:[],screen:null})}
 return battles.get(G)
}
const origin=()=>{const x=pilotX()+(eqMt()?12:0);return [x+(x>200?-37:37),PSY+3]};
const alive=m=>targetable(m)&&!(m.inv>0);
const enemies=()=>G.mons.filter(alive).sort((a,b)=>b.p-a.p);
const point=m=>ppos(m.p);
function plan(p,m,list){
 if(p.stage<3||kit(p)==='dark')return [m];
 const [x,y]=point(m),[sx,sy]=origin(),ang=Math.atan2(y-sy,x-sx),dx=Math.cos(ang),dy=Math.sin(ang);
 // Wave starts at contact; lion fans away from the caster. Soda pierces through contact.
 const rest=list.filter(o=>{if(o===m)return false;const [a,b]=point(o),u=a-x,v=b-y,l=u*dx+v*dy,h=Math.abs(u*dy-v*dx);
 if(kit(p)==='mong')return u*u+v*v<=CFG.radius**2;
 if(kit(p)==='lion')return l>=h&&u*u+v*v<=CFG.cone**2;
 return l>=-CFG.line/2&&l<=CFG.line/2&&h<=CFG.width/2});
 return [m,...rest.slice(0,2)]
}
function fire(s,m,basic){
 if(!s||paused||state!=='play'||G.over||!G.mons.includes(m)||!alive(m)||(basic?s.basic:s.cd)>0)return false;
 const p=s.p,kind=!basic&&p.stage>=3?kit(p):'star',D=heroDm()*mult(p);
 if(!(D>0&&Number.isFinite(D)))return false;
 const victims=basic?[m]:plan(p,m,enemies()),a=origin(),b=point(m);
 if(basic)s.basic=CFG.basicSeconds;else{s.lastCD=s.cd=CFG.cooldown;s.aim=false}
 s.fx.push({a,b,kind,t:0,hits:[],landed:false,victims,D,basic});return true
}
function land(s,z){
 z.landed=true;
 for(const [i,m] of z.victims.entries()){
  if(!G.mons.includes(m)||!alive(m))continue;
  const hp=m.hp,shield=m.shield||0,pos=point(m);
  hurt(m,z.D*(z.basic?CFG.basicRatio:i?CFG.secondary:z.kind==='dark'?CFG.dragon:1),{});
  if(m.hp<hp||(m.shield||0)<shield){z.hits.push(pos);if(!z.basic&&!z.armed){z.armed=true;arm(s,z.D,false,m)}}
 }
 z.victims=[]
}
heroTick=function(dt){
 const r=oldTick.apply(this,arguments),s=battle();if(!s||paused||state!=='play'||G.over)return r;
 s.t+=dt;advance(s,dt);s.cd=Math.max(0,s.cd-dt);s.basic=Math.max(0,s.basic-dt);
 for(const z of s.fx){z.t+=dt;if(!z.landed&&z.t>=.17)land(s,z)}
 s.fx=s.fx.filter(z=>z.t<.62);
 if(!s.basic){const m=enemies()[0];if(m)fire(s,m,true);else s.basic=.15}
 return r
};
function stroke(c,color,width,points){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function effect(c,z,p){
 const [x,y]=z.b,[a,b]=z.a,angle=Math.atan2(y-b,x-a),color=F[p.id].color;
 c.save();c.lineCap='round';
 if(!z.landed){
  const k=ease(z.t/.17),u=a+(x-a)*k,v=b+(y-b)*k-Math.sin(pi*k)*11;
  stroke(c,color,z.basic?2:5,[[u-(x-a)*.08,v-(y-b)*.08],[u,v]]);
  c.translate(u,v);c.rotate(angle);c.fillStyle='#fff9dc';c.beginPath();c.ellipse(0,0,z.basic?4:8,3,0,0,7);c.fill();c.restore();return
 }
 if(!z.hits.length){c.restore();return}
 const t=cl((z.t-.17)/.45),k=ease(t);c.globalAlpha=1-t;
 c.save();c.translate(x,y);c.rotate(angle);
 if(z.kind==='mong'||z.kind==='lion'){
  const lion=z.kind==='lion',r=lion?CFG.cone:CFG.radius;
  for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*k*(1-i*.19),lion?-pi/4:0,lion?pi/4:2*pi);c.strokeStyle=i===1?'#fffada':color;c.lineWidth=7-i*2;c.stroke()}
 }else if(z.kind==='soda'){
  for(let j=-1;j<=1;j++){const h=j*CFG.width*.4;stroke(c,j?color:'#efffff',j?6:3,[[-70*k,h],[0,h*.5],[70*k,h]])}
 }else if(z.kind==='dark'){
  const l=Math.hypot(x-a,y-b);
  for(const [col,width] of [['#240f30',24],[color,14],['#fff0c9',4]])stroke(c,col,width*(1-t),[[-l,0],[-l*.52,-6*Math.sin(t*14)],[0,0]])
 }
 c.restore();
 for(const [u,v] of z.hits){for(let i=0;i<(M.lowfx?4:p.star>=3?14:8);i++){
  const ang=i*2.4,r=(z.basic?10:24)*k*(1+i%3*.25),dx=Math.cos(ang),dy=Math.sin(ang);
  stroke(c,i%2?color:'#fff8dd',2,[[u+dx*r*.6,v+dy*r*.6],[u+dx*r,v+dy*r]])
 }}
 c.restore()
}
drawHero=function(){
 const r=oldDraw.apply(this,arguments),s=battle();if(tray&&(paused||state!=='play'||tray.run!==G))dismiss();if(!s)return r;
 const [x,y]=origin(),p=s.p,f=F[p.id],c=cx,h=25+5*Math.min(4,p.stage);
 const mat=c.getTransform();s.screen={x:mat.a*x+mat.c*y+mat.e,y:mat.b*x+mat.d*y+mat.f,mat};
 c.save();try{
 paintWorld(c,s);for(const z of s.fx)effect(c,z,p);
 const token=w.NyamAdaptiveCombat?.beginBillboard(x,y);try{
 c.fillStyle='#2a14244d';c.beginPath();c.ellipse(x,y+15,14,4,0,0,7);c.fill();
 const z=s.fx[s.fx.length-1],thrust=z?Math.sin(pi*cl(z.t/.3)):0;
 drawForm(c,s,x+(z&&z.b[0]<x?-1:1)*thrust*6,y+14-h/2-Math.sin(s.t*3)-thrust*3,h);
 c.strokeStyle=s.cd?'#897884':f.color;c.lineWidth=2;c.beginPath();c.arc(x,y,19,-pi/2,pi*2*(1-s.cd/(s.lastCD||CFG.cooldown))-pi/2);c.stroke();
 c.textAlign='center';c.font='bold 11px system-ui';c.lineWidth=3;c.strokeStyle='#24152d';c.fillStyle='#fff4bd';
 if(p.star>=2&&s.cd<1){c.fillStyle=f.color;for(let j=0;j<3;j++){const a=s.t*3+j*2.094;c.fillRect(x+16*Math.cos(a),y+11*Math.sin(a),3,3)}}
 if(p.star>=4&&s.fx.some(z=>z.hits.length)){c.strokeStyle=f.color;c.beginPath();c.arc(x,y,22,0,7);c.stroke()}
 const text=s.aim?(s.aim==='link'?'친구 선택':'적 선택'):s.trial&&s.t-s.trial.at<3?'다음 모습 체험':s.cd?Math.ceil(s.cd)+'초':(p.star===5?'★ ':'')+(p.stage<3?'별탄':f.skill);
 c.strokeText(text,x,y-24);c.fillText(text,x,y-24);
 }finally{w.NyamAdaptiveCombat?.endBillboard(token)}
 if(s.aim&&s.aim!=='link')for(const m of enemies().slice(0,12)){const [u,v]=point(m);c.strokeStyle=f.color;c.lineWidth=2;c.beginPath();c.arc(u,v,14,0,7);c.stroke()}
 }finally{c.restore()}return r
};

// All transient state belongs to the run. Never write a borrowed appearance to M.
const names={mong:['젤리 튕김','젤리 정원'],lion:['크림 둔화','수호 포효'],soda:['탄산 둔화','탄산 물결'],dark:['그림자 표식','그림자 브레스']};
const dist2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const validEnemy=m=>!!m&&G.mons.includes(m)&&alive(m);
function unlink(s){s.link=s.recent=s.combo=null}
function linked(s){
 if(!s.link)return -1;
 const {cell,k,star}=s.link,i=G.cells.indexOf(cell);
 if(i<0||cell.k!==k||(cell.st||1)!==star){unlink(s);return -1}
 return i
}
function connect(s,i){
 const cell=G.cells[i];unlink(s);s.aim=false;
 if(cell&&U[cell.k]){s.link={cell,k:cell.k,star:cell.st||1};toast(U[cell.k].n+' 연결')}
}
function beam(s,a,b,tag){s.beams.push({a,b,tag,end:s.t+.42});if(s.beams.length>24)s.beams.shift()}
function strike(s,m,d,a,tag){
 if(!validEnemy(m))return false;
 const hp=m.hp,shield=m.shield||0,b=point(m);hurt(m,d,{});
 if(m.hp>=hp&&(m.shield||0)>=shield)return false;
 beam(s,a,b,tag);return true
}
function slow(s,m,pct,seconds){s.slows.push({m,pct,end:s.t+seconds})}
// Apply only the difference from stronger/weaker native slow during movement.
// Preserve native timers and any boss enrage speed change made inside monTick.
const nativeMove=monTick;
monTick=function(dt){
 const s=battles.get(G);if(!s?.slows.length)return nativeMove.apply(this,arguments);
 const rates=new Map(),undo=[];
 for(const q of s.slows)if(q.end>s.t&&validEnemy(q.m))rates.set(q.m,Math.max(rates.get(q.m)||0,q.pct));
 for(const [m,v] of rates){const base=m.slow>0?m.sv:0;if(base>=v)continue;
  const scale=(1-v)/(1-base),old=m.spd;m.spd*=scale;undo.push([m,scale,old])}
 try{return nativeMove.apply(this,arguments)}finally{for(const [m,k,old] of undo)m.spd=m.spd===old*k?old:m.spd/k}
};
function arm(s,D,B,target){
 if(linked(s)<0)return;
 const k=kit(s.p),special=B&&(k==='mong'||k==='dark');
 if(s.p.stage<6&&!special)return;
 s.combo={D,end:s.t+3,target,special,k}
}
function linkedHit(s,m,pos){
 const i=linked(s);if(i<0)return;
 s.recent={m,end:s.t+3};
 const q=s.combo;if(!q||q.end<=s.t)return;
 if(q.special&&q.k==='dark'&&q.target!==m)return;
 s.combo=null; // consume before any secondary hurt
 const a=cellC(i);
 if(q.k==='mong'){
  const other=enemies().filter(o=>o!==m&&dist2(point(o),pos)<=90**2).sort((u,v)=>dist2(point(u),pos)-dist2(point(v),pos))[0];
  if(other)strike(s,other,q.D*(q.special ? .30 : .35),pos,'연계')
 }else if(validEnemy(m)){
  if(q.k==='lion'){if(!m.boss){m.stun=Math.max(m.stun||0,.5);beam(s,a,pos,'경직')}}
  else if(q.k==='soda'){slow(s,m,m.boss ? .05 : .10,1);beam(s,a,pos,'감속')}
  else strike(s,m,q.D*(q.special ? .50 : .35),a,'연계')
 }
}
// Snapshot the firing instance. A sold or merged unit cannot transfer its projectile.
const shots=new WeakMap(),baseUnits=unitTick,baseShot=hitShot,baseHurt=hurt;
unitTick=function(){
 const s=battles.get(G),i=s?linked(s):-1,first=G.shots.length;
 const r=baseUnits.apply(this,arguments);
 if(i>=0)for(let j=first;j<G.shots.length;j++){const z=G.shots[j];if(z.i===i&&z.k===s.link?.k&&!z.raw&&!z.cannon&&z.dm!=null)shots.set(z,s.link)}
 return r
};
let observing=null;
hurt=function(m,dm,u,i){
 const watch=observing;
 if(!watch||watch.hit||i!==watch.i||u!==U[watch.k]||!alive(m))return baseHurt.apply(this,arguments);
 const hp=m.hp,shield=m.shield||0,pos=point(m),r=baseHurt.apply(this,arguments);
 if(m.hp<hp||(m.shield||0)<shield)watch.hit={m,pos};
 return r
};
hitShot=function(z){
 const s=battles.get(G);
 if(!s||!s.link||shots.get(z)!==s.link||linked(s)!==z.i)return baseShot.apply(this,arguments);
 const prev=observing,o={i:z.i,k:z.k};observing=o;shots.delete(z);
 try{return baseShot.apply(this,arguments)}finally{observing=prev;if(o.hit)linkedHit(s,o.hit.m,o.hit.pos)}
};
function fieldContains(f,m){
 const [x,y]=point(m),u=x-f.b[0],v=y-f.b[1];
 if(f.k==='soda')return Math.abs(u*f.dx+v*f.dy)<=80&&Math.abs(v*f.dx-u*f.dy)<=27.5;
 return u*u+v*v<=f.radius*f.radius
}
function pulse(s){
 const f=s.field;if(!f)return;
 while(f.next<4&&s.t+1e-8>=f.start+f.next){
  f.next++;
  const targets=[...new Set(enemies().filter(m=>fieldContains(f,m)))].slice(0,6);
  // Fixed .6D budget per pulse, including sparse or empty waves.
  for(const m of targets)if(strike(s,m,f.D*.6/targets.length,f.b,'영역')&&!f.armed){arm(s,f.D,false,m);f.armed=true}
 }
 if(s.t>=f.start+4)s.field=null
}
function command(s,mode,m){
 if(!validEnemy(m)||s.cd>0||paused||state!=='play'||G.over)return false;
 if(mode==='A')return fire(s,m,false);
 if(!['B','C'].includes(mode)||s.p.stage<(mode==='B'?5:7))return false;
 const D=heroDm()*mult(s.p),k=kit(s.p),a=origin(),b=point(m),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
 if(!(D>0&&Number.isFinite(D)))return false;
 if(mode==='C'){
  s.field={k,D,b,start:s.t,next:0,dx:Math.cos(angle),dy:Math.sin(angle),angle,radius:{mong:110,lion:90,dark:75}[k]};
  pulse(s)
 }else{
  if((k==='mong'||k==='dark')&&linked(s)<0){toast('먼저 전장 친구를 연결해 주세요');return false}
  if(k==='lion'||k==='soda'){
   const list=k==='lion'?plan(s.p,m,enemies()):[m,...enemies().filter(o=>o!==m&&dist2(point(o),b)<=75**2)].slice(0,3);
   for(const o of list){slow(s,o,o.boss ? .1 : .2,o.boss?1:2);beam(s,a,point(o),'감속')}
  }else beam(s,a,b,k==='dark'?'표식':'튕김 준비');
  arm(s,D,true,m)
 }
 s.lastCD=s.cd=mode==='C'?CFG.fieldCD:CFG.cooldown;s.aim=false;return true
}
function advance(s,dt){
 linked(s);if(s.combo?.end<=s.t)s.combo=null;
 if(s.recent&&(s.recent.end<s.t||!validEnemy(s.recent.m)))s.recent=null;
 if(s.slows.length)s.slows=s.slows.filter(q=>q.end>s.t&&q.m.hp>0);
 if(s.beams.length)s.beams=s.beams.filter(q=>q.end>s.t);
 if(s.field)pulse(s)
}
const originalKill=kill;
kill=function(m){
 const s=m.boss&&G.r>=CFG.trialRound&&G.boss===m&&m.hp<=0?battle():null,r=originalKill.apply(this,arguments);
 if(s&&!s.trial&&s.p.stage<7&&m.hp<=0){
  const next={...s.p,stage:s.p.stage+1,star:1},q={at:s.t,ms:0,last:performance.now(),next,color:F[s.p.id].color,grade:next.stage,low:M.lowfx,file:'assets/vfx-r1/first_transform_'+(M.lowfx?'low':'full')+'.webp'};
  s.trial=q;image(next);load(q.file);
  w.NyamEvo?.register?.(key(next),{name:F[next.id].name,grade:next.stage,image:art(next)});
  banner(F[next.id].name+' · '+next.stage+'단계 모습 체험! 이번 판 한정','#ffcf54');
 }
 return r
};
function trialFrame(c,s,x,y,h){
 const q=s.trial,now=performance.now();if(!paused&&!document.hidden)q.ms+=Math.min(80,Math.max(0,now-q.last));q.last=now;const t=q.ms;
 c.save();c.translate(x,y);if(t<1200)wrap(c,q,t,false);
 portrait(c,t<550?s.p:q.next,0,0,h*(1.13+.22*Math.exp(-((t-650)**2)/19000)));
 if(t<1200)wrap(c,q,t,true);
 c.strokeStyle='#ffc845';c.lineWidth=1.7;c.beginPath();c.ellipse(0,13,17,4,0,0,2*pi);c.stroke();
 c.fillStyle='#fff4ac';c.font='bold 11px system-ui';c.fillText('✦ '+q.next.stage+' 체험',0,26);c.restore()
}
function drawForm(c,s,x,y,h){
 if(!s.trial||state!=='play'||G.over)return portrait(c,s.p,x,y,h);
 const api=w.NyamEvo;if(api&&!api.drawMascotTrial)api.drawMascotTrial=trialFrame;
 (api?.drawMascotTrial||trialFrame)(c,s,x,y,h)
}
function paintWorld(c,s){
 c.save();const color=F[s.p.id].color,i=linked(s);
 if(i>=0){const a=cellC(i);c.globalAlpha=s.combo ? .85 : .36;stroke(c,color,s.combo?3:1,[origin(),a]);c.globalAlpha=1;
 c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(...a,20,0,2*pi);c.stroke()}
 if(s.combo?.special&&s.combo.k==='dark'&&validEnemy(s.combo.target)){const [x,y]=point(s.combo.target);stroke(c,'#e1a7ff',3,[[x-8,y-14],[x,y-6],[x+8,y-14]])}
 const f=s.field;
 if(f){
  const age=s.t-f.start,t=age%1;c.save();c.translate(...f.b);c.rotate(f.angle);
  c.globalAlpha=.18;c.fillStyle=color;c.strokeStyle=color;c.lineWidth=2;c.beginPath();
  if(f.k==='soda')c.rect(-80,-27.5,160,55);else c.arc(0,0,f.radius,0,2*pi);
  c.fill();c.globalAlpha=.48*(1-age/4);c.stroke();c.clip();
  const glow=c.createRadialGradient(0,0,1,0,0,f.radius||80);
  glow.addColorStop(0,'#ffffff');glow.addColorStop(.29,color);glow.addColorStop(1,'#23165000');
  c.globalAlpha=.48*(1-t);c.fillStyle=glow;c.fillRect(-120,-120,240,240);
  if(f.k==='soda'){
   for(let j=0;j<(M.lowfx?4:11);j++){
    const u=(age*(1.1+j%4*.2)+j*.317)%1,x=u*210-103,y=19*Math.sin(j*7+age*4);
    c.globalAlpha=.85*Math.sin(pi*u);c.strokeStyle=j%2?'#eaffff':'#0087f8';c.lineWidth=j%3+1;
    c.beginPath();c.moveTo(x-45,y+8);c.quadraticCurveTo(x-16,y-7,x,y);c.stroke();
    c.beginPath();c.arc(x+4,y,1+j%4,0,2*pi);c.stroke()
   }
  }else for(let j=0;j<(M.lowfx?6:18);j++){
   const u=(age+j*.37)%1,a=j*2.4+age*(f.k==='dark'?-2:.8),r=f.radius*(f.k==='dark'?1-u:u);
   c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r);c.rotate(a);c.globalAlpha=Math.sin(pi*u);
   c.fillStyle=j%2?'#fff8c2':color;c.beginPath();
   if(f.k==='mong')c.ellipse(0,0,3+j%6,3+j%4,0,0,2*pi);
   else{c.moveTo(-10,-2);c.lineTo(14,0);c.lineTo(-5,4)}
   c.fill();c.restore()
  }
  for(let j=0;j<(M.lowfx?2:5);j++){
   const p=(t+j*.2)%1;c.globalAlpha=.85*(1-p);c.strokeStyle=j%2?color:'#fff5c9';c.lineWidth=2+4*(1-p);c.beginPath();
   if(f.k==='soda'){c.moveTo(160*p-80,-24);c.quadraticCurveTo(160*p-42,0,160*p-80,24)}
   else if(f.k==='dark'){c.fillStyle='#291238';c.arc(0,0,75*(1-p),0,2*pi);c.fill()}
   else if(f.k==='lion'){for(let v=0;v<=48;v++){const a=v*pi/24,r=90*p*(v%2?.84:1);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}}
   else c.ellipse(0,0,110*p,95*p,.3*Math.sin(age*6),0,2*pi);
   c.stroke()
  }c.restore()
 }
 for(const z of s.beams){
  const t=cl((z.end-s.t)/.42);c.globalAlpha=t;stroke(c,color,5*t,[z.a,z.b]);stroke(c,'#fffbe8',1.6*t,[z.a,z.b]);
  c.strokeStyle=color;c.beginPath();c.arc(...z.b,4+18*(1-t),0,2*pi);c.stroke();
  if(z.tag!=='영역'){c.fillStyle='#fff';c.font='bold 12px system-ui';c.fillText(z.tag,z.b[0],z.b[1]-15)}
 }c.restore()
}
let tray=null;
function dismiss(){tray?.remove();tray=null}
function menu(s,x,y){
 dismiss();s.aim=false;const run=G,d=document.createElement('div');tray=d;d.run=G;
 d.id='mascotOrders';d.setAttribute('role','group');d.setAttribute('aria-label','마스코트 지휘');
 d.style.cssText='position:fixed;z-index:82;width:min(288px,94vw);max-height:82dvh;overflow:auto;touch-action:pan-y;background:#fff6df;color:#38203d;border:2px solid #ecc475;border-radius:16px;padding:10px;box-sizing:border-box;font:14px/1.45 system-ui;box-shadow:0 5px 22px #21132a44';
 const i=linked(s),p=s.p,k=kit(p);
 d.textContent=F[p.id].name+' · '+p.stage+'단계'+(s.trial?' · '+s.trial.next.stage+'단계 외형 체험':'');
 function button(label,action,off=false){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=off;
  b.style.cssText='display:block;width:100%;min-height:44px;margin:4px 0;border:0;border-radius:10px;background:'+(off?'#e6dcd7;color:#665659':'#49264d;color:white')+';font:600 14px system-ui;touch-action:manipulation';
  b.onclick=()=>{dismiss();if(G===run&&state==='play'&&!paused)action()};d.appendChild(b);return b
 }
 button(i<0?'전장 친구 한 명 연결':'연결 변경 · '+U[s.link.k].n,()=>{s.aim='link';toast('연결할 전장 친구를 눌러요')});
 if(i>=0)button('연결 해제',()=>unlink(s));
 const aim=k=>()=>{s.aim=k;toast('적을 눌러요 · 빈 곳은 취소')};
 button('A · '+F[p.id].skill+' · 9초',aim('A'),s.cd>0);
 if(i>=0&&s.recent&&s.recent.end>=s.t){const m=s.recent.m;button('A · 연결 친구가 방금 맞힌 적',()=>{if(s.recent?.m!==m||s.recent.end<s.t||!command(s,'A',m))toast('표적이 만료됐어요')},s.cd>0)}
 if(p.stage>=5)button('B · '+names[k][0]+' · 9초'+((k==='dark'||k==='mong')&&i<0?' (연결 필요)':''),aim('B'),s.cd>0||((k==='dark'||k==='mong')&&i<0));
 if(p.stage>=7)button('C · '+names[k][1]+' · 4초 영역 / 18초',aim('C'),s.cd>0);
 const hint=document.createElement('div');hint.textContent=(p.stage>=6?'명령 적중 후 3초 안에 연결 친구의 일반타가 맞으면 한 번 연계해요.':'연결 친구가 최근 3초 안에 맞힌 적을 함께 노릴 수 있어요.');
 if(s.cd){const status=document.createElement('div');d.appendChild(status);
  const refresh=()=>{if(tray!==d)return;if(s.cd<=0){menu(s,x,y);return}status.textContent='공유 대기 '+Math.ceil(s.cd)+'초';setTimeout(refresh,220)};refresh()}
 d.appendChild(hint);button('닫기',()=>{});document.body.appendChild(d);
 d.style.left=Math.max(4,Math.min(innerWidth-d.offsetWidth-5,x-120))+'px';
 d.style.top=Math.max(5,Math.min(innerHeight-d.offsetHeight-5,y-d.offsetHeight-24))+'px'
}
// Project the actual world transform rather than assuming a fixed portrait layout.
const captured=new Set();
w.addEventListener('pointerdown',e=>{
 if(tray&&!tray.contains(e.target))dismiss();
 if(e.target!==cv||paused||state!=='play'||!e.isPrimary)return;
 const s=battle();if(!s?.screen||!cv.isConnected)return;
 const r=cv.getBoundingClientRect(),a=s.screen.mat,project=(u,v)=>[(a.a*u+a.c*v+a.e)*r.width/cv.width+r.left,(a.b*u+a.d*v+a.f)*r.height/cv.height+r.top];
 const dist=([u,v])=>Math.hypot(u-e.clientX,v-e.clientY);
 if(dist(project(...origin()))<=22){
  if(s.aim)s.aim=false;
  else if(s.p.stage>=4)menu(s,e.clientX,e.clientY);
  else if(s.cd>0)toast('준비 중 · '+Math.ceil(s.cd)+'초');
  else if(!enemies().length)toast('공격할 적이 없어요');
  else if(s.p.stage===1)fire(s,enemies()[0],false);
  else{s.aim=true;toast('공격할 적을 눌러요 · 친구를 다시 누르면 취소')}
 }else if(s.aim==='link'){
  const found=G.cells.map((cell,i)=>cell&&U[cell.k]?[i,dist(project(...cellC(i)))]:null).filter(Boolean).sort((a,b)=>a[1]-b[1])[0];
  if(found&&found[1]<=34)connect(s,found[0]);else s.aim=false
 }else if(s.aim){
  const targets=enemies().map(m=>[m,dist(project(...point(m)))]).sort((a,b)=>a[1]-b[1]);
  if(targets.length&&targets[0][1]<=32)command(s,s.aim===true?'A':s.aim,targets[0][0]);else s.aim=false
 }else return;
 captured.add(e.pointerId);e.preventDefault();e.stopImmediatePropagation()
},true);
for(const name of ['pointermove','pointerup','pointercancel'])w.addEventListener(name,e=>{if(!captured.has(e.pointerId))return;if(name!=='pointermove')captured.delete(e.pointerId);e.preventDefault();e.stopImmediatePropagation()},true);
w.NyamMascot={CFG,inspect:()=>({profile:read(),cooldown:battle()?.cd,aim:battle()?.aim,screen:battle()?.screen,linked:battle()?linked(battle()):-1,preview:battle()?.trial?.next.stage||null,pulses:battle()?.field?.next||0,combo:!!battle()?.combo}),refresh:card};
if(typeof state!=='undefined'&&state==='home'&&typeof M!=='undefined'&&M)card();
})(window);


