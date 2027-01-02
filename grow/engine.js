// 전투: 규칙(core)과 그림 사이. 기술은 전조 → 타격 → 여파 순서로 진행되고 적은 물리로 반응한다.
(()=>{
const N=NK,{C,BY,ladd,EL}=N,A=NKM,lg=Math.log10,R=Math.random;
const G=window.G={dpr:2.6,cell:(i,n,k)=>[Math.min(n-1,k)*i.naturalWidth/n,0,i.naturalWidth/n,i.naturalHeight],S:null,dim:false,on:{},T:0,phase:'walk',farmS:0,bossT:0};
const emit=(k,...a)=>G.on[k]&&G.on[k](...a);
/* 그림 */
// 보스와 맵은 묶음(k/*.json)으로 받는다
// 그림은 다 풀린 뒤에 한 화면에 하나씩 옮겨 담는다. 한꺼번에 하면 켤 때와 덱이 바뀔 때 멈춘다
const JOB=[],WT=new Set();let WM=0;
// 그림 풀기는 따로 도는 일꾼에게 맡긴다. 화면을 그리는 쪽은 다 풀린 판을 받기만 해서 켤 때 멈추지 않는다. 일꾼을 못 쓰는 곳에서는 예전 길로 간다
const WKS=()=>{const pk={};onmessage=async e=>{const{p,u,k,t}=e.data;if(!p)return postMessage({p:0});try{let b;if(k){const o=await(pk[k]||(pk[k]=fetch(k).then(r=>r.json())));if(!o[p])throw 0;const s=atob(o[p]),q=new Uint8Array(s.length);for(let i=0;i<s.length;i++)q[i]=s.charCodeAt(i);b=new Blob([q],{type:'image/webp'});setTimeout(()=>{delete pk[k]},9000)}else{const r=await fetch(u);if(!r.ok)throw 0;b=await r.blob()}
 let m=await createImageBitmap(b),W=m.width,H=m.height,fr=null;
 if(t){const[n,cl,L]=t,rw=W/cl,rh=H/Math.ceil(n/cl),o=L.map((q,i)=>[q,i]).filter(a=>a[0][2]).sort((a,b)=>b[0][3]-a[0][3]),mw=Math.max(...L.map(q=>q[2]))+2,ww=Math.max(mw,Math.min(2048,Math.ceil(Math.sqrt(L.reduce((a,q)=>a+q[2]*q[3],0)*1.15))));let x=0,y=0,h=0;fr=L.map(()=>null);
  for(const[q,i]of o){if(x+q[2]+2>ww){x=0;y+=h+2;h=0}fr[i]=[x,y,q[2],q[3],q[0]/rw,q[1]/rh,q[2]/rw,q[3]/rh];x+=q[2]+2;h=Math.max(h,q[3])}
  const c=new OffscreenCanvas(ww,Math.max(1,y+h)),g=c.getContext('2d');fr.forEach((f,i)=>f&&g.drawImage(m,Math.round(i%cl*rw)+L[i][0],Math.round(Math.floor(i/cl)*rh)+L[i][1],f[2],f[3],f[0],f[1],f[2],f[3]));m.close();m=c.transferToImageBitmap()}
 postMessage({p,m,W,H,fr,b:k&&p[0]==='b'?b:0},[m])}catch(x){postMessage({p,bad:1})}}};
let WK=null,WKQ=[],WKN=0;const wkSend=(w,p)=>{const[d,n]=p.split('/'),A=x=>new URL(x,document.baseURI).href;w.postMessage({p,u:A(p+'.webp'),k:d==='b'||d==='map'?A('k/'+d+Math.floor((n-1)/(d==='b'?8:5))+'.json'):0,t:d==='fx'?window.NKT?.[p.slice(3)]:null})};
const wkGot=e=>{const{p,m,W,H,fr,bad,b}=e.data,o=IM[p];if(!p)return;if(!o||!o.wk){m?.close();return}WT.delete(o);if(bad){delete IM[p];NOWK.add(p);im(p);return}m.naturalWidth=W;m.naturalHeight=H;m.complete=true;m.src=b?URL.createObjectURL(b):p;m.bl=b?1:0;m.at=G.T;if(fr)m.fr=fr;IM[p]=m;if(p[0]==='u'){const id=p.slice(2),s=A&&S().units[id];if(s&&A.m[id])JOB.push(()=>spr(id,s.f))}},NOWK=new Set();
try{if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)throw 0;const u=URL.createObjectURL(new Blob(['('+WKS+')()'],{type:'text/javascript'})),L=[0,1].map(()=>{const w=new Worker(u);w.onmessage=e=>{if(WK===null){WK=L;for(const p of WKQ)wkSend(L[WKN++%2],p);WKQ=[]}wkGot(e)};w.onerror=()=>wkFail();return w});L[0].postMessage({p:0});setTimeout(()=>{if(WK===null)wkFail()},1500)}catch{WK=false}
function wkFail(){const q=WK===null?WKQ:Object.keys(IM).filter(p=>IM[p].wk);WK=false;WKQ=[];for(const p of q){WT.delete(IM[p]);delete IM[p];im(p)}}
// 싸움을 시작하는 데 꼭 있어야 하는 것. 이펙트는 시작한 뒤에 이어서 받는다
const must=i=>!/fx\//.test(i.p||i.src||'');
G.work=ms=>{const t=performance.now();do{const j=JOB.shift();if(!j)return;j()}while(performance.now()-t<ms)};
G.ready=()=>{let n=0;for(const i of WT)if(must(i))n++;WM=Math.max(WM,n);return n?1-n/Math.max(1,WM):1};
const IM={},PK={},pack=k=>PK[k]||(PK[k]=fetch('k/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{setTimeout(()=>delete PK[k],3000);return null}));
// 카드의 큰 그림은 세 종씩 한 꾸러미. 주소로 바꿔 두고 화면의 카드에도 채운다
// 보시는 곳에 따라 fetch 로 data: 주소를 못 열게 막는다. 그래서 글자를 직접 풀고, blob 주소가 막힌 곳에서는 data: 주소를 그대로 쓴다
let BL=null;const b64=s=>{const a=atob(s),q=new Uint8Array(a.length);for(let i=0;i<a.length;i++)q[i]=a.charCodeAt(i);return new Blob([q],{type:'image/webp'})},blobOK=()=>BL||(BL=new Promise(r=>{try{const i=new Image();i.onload=()=>r(true);i.onerror=()=>r(false);i.src=URL.createObjectURL(b64('UklGRhwAAABXRUJQVlA4TA8AAAAvAUAAAAcQ/Y/+ByKi/wEA'));setTimeout(()=>r(false),1500)}catch{r(false)}}));
G.hiUrl={};const HU={};G.hi=id=>HU[id]||(HU[id]=pack('h'+Math.floor((id-12)/3)).then(async o=>{if(!o){delete HU[id];return null}const bk=await blobOK();for(const k in o){const q=k.slice(2);if(!G.hiUrl[q])G.hiUrl[q]=bk?URL.createObjectURL(b64(o[k])):'data:image/webp;base64,'+o[k];for(const e of document.querySelectorAll('.hif[data-h="'+q+'"]'))e.style.backgroundImage='url('+G.hiUrl[q]+')'}setTimeout(()=>{delete PK['h'+Math.floor((id-12)/3)]},4000);return G.hiUrl[id]}).catch(()=>{delete HU[id];return null}));
// 큰 그림이 끝내 안 오면 전투 그림판의 것으로 대신해 같은 칸 배치로 만든다
G.hiSpare=id=>{const u=im('u/'+id);if(!ok(u))return null;const c=document.createElement('canvas');c.width=1728;c.height=576;const g=c.getContext('2d');g.imageSmoothingQuality='high';for(let f=0;f<3;f++)g.drawImage(u,f*320,0,320,320,f*576,0,576,576);c.naturalWidth=1728;c.naturalHeight=576;c.complete=true;return c};
const WRE=/^(fx\/(?!reveal|evolve)|mob|pot|b\/|u\/|map|hr\/)/;
const im=G.im=p=>{let i=IM[p];if(i)i.at=G.T;else if(WK!==false&&WRE.test(p)&&!NOWK.has(p)){i=IM[p]={wk:1,wt:1,p,naturalWidth:0,at:G.T};WT.add(i);if(WK)wkSend(WK[WKN++%2],p);else WKQ.push(p)}else{i=IM[p]=new Image();i.onerror=()=>{i.bad=1};const[d,n]=p.split('/');if(d==='h')G.hi(n).then(u=>{if(u)i.src=u;else setTimeout(()=>delete IM[p],4000)});else if(d==='b'||d==='map')pack(d+Math.floor((n-1)/(d==='b'?8:5))).then(o=>{if(o&&o[p])i.src='data:image/webp;base64,'+o[p];else setTimeout(()=>delete IM[p],4000)});else i.src=p+'.webp';i.at=G.T;if(/^(h|rv)\/|^fx\/(reveal|evolve)/.test(p)){i.wt=1;i.onload=()=>(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{i.wt=0});i.onerror=()=>{i.bad=1;i.wt=0}}else if(/^(fx\/(?!reveal|evolve)|mob|pot|ui|b\/|u\/|map|hr\/)/.test(p)){i.wt=1;WT.add(i);i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(()=>JOB.push(()=>{WT.delete(i);i.wt=0;if(IM[p]!==i)return;if(p[0]==='u'&&p[1]==='/'){const id=p.slice(2),s=A&&S().units[id];if(s&&A.m[id])wet(spr(id,s.f))}else if(!/^(map|hr\/[^pk])/.test(p))wet(IM[p]=pin(p,i))}),()=>{WT.delete(i);i.wt=0});i.onerror=()=>{i.bad=1;i.wt=0;WT.delete(i)}}}return i},ok=G.ok=i=>i&&!i.wt&&i.complete&&i.naturalWidth>0;
// 한참 안 쓴 큰 그림은 내려놓는다. 폰은 들고 있는 그림이 많으면 매번 다시 풀어서 끊긴다
// 다 받으면 한 번 부른다
G.when=(p,fn,n=0)=>{const i=im(p);if(ok(i))fn(i);else if(!i.bad&&n<150)setTimeout(()=>G.when(p,fn,n+1),80)};
G.prune=()=>{if(G.keep)for(const p of G.keep)if(IM[p])IM[p].at=G.T;for(const i of WT)if(!Object.values(IM).includes(i))WT.delete(i);for(const p in IM)if(/^(u|b|map|h|hr|d|fx)\//.test(p)&&G.T-IM[p].at>50){IM[p].onerror=IM[p].onload=null;if(IM[p].tagName==='IMG')IM[p].src='';else if(IM[p].close){if(IM[p].bl)URL.revokeObjectURL(IM[p].src);IM[p].close()}else if(IM[p].getContext)IM[p].width=1;delete IM[p]}for(const k in SP)if(G.T-SP[k].at>30){SP[k].width=1;delete SP[k]}for(const k in HC)if(G.T-HC[k].at>40){HC[k].b.width=1;if(HC[k].a)HC[k].a.width=HC[k].f.width=1;delete HC[k]}for(const k in TN)if(G.T-TN[k].at>20)delete TN[k];if(TX.size>160)TX.clear()};
// 한 번 그린 것을 다시 쓰는 종이들: 물든 손님, 숫자 글씨, 바닥 그림, 발밑 빛
const TN={},TX=new Map(),pc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
// 폰은 쥔 그림이 많으면 버렸다가 그릴 때마다 다시 푼다. 그래서 한 번 풀어 판에 옮겨 두고 쓴다. 이펙트는 칸마다 빈 가장자리를 빼고 담는다(화소는 그대로)
const pin=(p,i)=>{const t=window.NKT?.[p.slice(3)],W=i.naturalWidth,Hh=i.naturalHeight;let c;
 if(p.startsWith('fx/')&&t){const[n,cl,L]=t,rw=W/cl,rh=Hh/Math.ceil(n/cl),o=L.map((q,k)=>[q,k]).filter(a=>a[0][2]).sort((a,b)=>b[0][3]-a[0][3]),mw=Math.max(...L.map(q=>q[2]))+2,ww=Math.max(mw,Math.min(2048,Math.ceil(Math.sqrt(L.reduce((a,q)=>a+q[2]*q[3],0)*1.15))));let x=0,y=0,h=0;const fr=L.map(()=>null);
  for(const[q,k]of o){if(x+q[2]+2>ww){x=0;y+=h+2;h=0}fr[k]=[x,y,q[2],q[3],q[0]/rw,q[1]/rh,q[2]/rw,q[3]/rh];x+=q[2]+2;h=Math.max(h,q[3])}
  c=pc(ww,y+h);const g2=c.getContext('2d');fr.forEach((f,k)=>f&&g2.drawImage(i,Math.round(k%cl*rw)+L[k][0],Math.round(Math.floor(k/cl)*rh)+L[k][1],f[2],f[3],f[0],f[1],f[2],f[3]));c.fr=fr}
 else{c=pc(W,Hh);c.getContext('2d').drawImage(i,0,0)}
 c.naturalWidth=W;c.naturalHeight=Hh;c.complete=true;c.src=i.src;c.at=G.T;return c};
// 그리라고 시킨 일은 처음 화면에 나올 때 몰아서 처리된다. 한 점을 읽어 그 자리에서 끝낸다
const wet=c=>{if(!c)return;wx.drawImage(c,0,0,1,1);wx.getImageData(0,0,1,1)},wx=pc(1,1).getContext('2d',{willReadFrequently:true});
// 요리몬은 지금 모습의 서 있기와 움직임 칸만 떼어 쥔다
// 당긴 자세를 가장 오래 붙들고 내딛는 칸은 스치듯, 때린 칸은 잠깐 멈춘 뒤 푼다. 맞는 순간(가운데 칸의 시작)은 고른 시간표와 같다
const BEAT={8:[.08,.18,.42,.5,.65,.77,.9],6:[.1,.22,.5,.65,.83],4:[.16,.5,.72]},cellAt=(n,t)=>{const b=BEAT[n];if(!b)return Math.min(n-1,Math.floor(t*n));let i=0;while(i<b.length&&t>=b[i])i++;return i};
const SP={},spr=G.spr=(id,f)=>{const key=id+'_'+f;let c=SP[key];if(!c){const i=im('u/'+id);if(!ok(i))return null;const M=A.m[id],q=U.m[f-1],n=M.x&&M.x[f-1]?0:M.m[f-1][0];c=SP[key]=pc(320+n*q[2],320);const x=c.getContext('2d');x.drawImage(i,(f-1)*320,0,320,320,0,0,320,320);if(n)x.drawImage(i,q[0],q[1],n*q[2],q[2],320,0,n*q[2],q[2])}c.at=G.T;return c};
/* 주인공: 맨몸 위에 낀 장비를 부위별로 겹쳐 한 판으로 만든다. 유료 스킨을 켜면 장비와 상관없이 통그림 */
const HK=NKH[0],HS=NKH[1],HC={},ELB=[408,436]; // ELB: 칼 든 팔꿈치
G.heroKey=(S,o={})=>{const g=o.g??S.hero.g,sk=o.s??S.hero.s[g];return sk>=0?g+'s'+sk:g+'|'+(o.bare?Array(8).fill('-'):S.gear.map(x=>x?x.q:'-')).join(',')};
G.heroPic=k=>{let c=HC[k];if(c){c.at=G.T;return c}const g=+k[0];if(k[1]==='s'){const i=im('hr/s'+g+k[2]+(k==='0s1'||k==='1s0'?'b':''));if(!ok(i))return null;const[w,h,f]=HS[g*6+ +k[2]];const b=pc(w,h);b.getContext('2d').drawImage(i,0,0);wet(b);return HC[k]={b,ax:f,ay:h-3,h,at:G.T}}
 const q=k.slice(2).split(',').map(x=>x==='-'?-1:+x),at=[im('hr/'+g+'b')],use=[...new Set(q.filter(x=>x>=0))];for(const x of use)at.push(im('hr/'+g+x));if(!at.every(ok))return null;
 const b=pc(624,750),a=pc(624,750),f=pc(624,750),dr=(c,i,m,p)=>{const r=HK[g][m][p];if(r)c.drawImage(i,r[0],r[1],r[2],r[3],r[4],r[5],r[2],r[3])},x=b.getContext('2d'),y=a.getContext('2d'),B=at[0],I=n=>at[1+use.indexOf(n)],pt=(c,s,p)=>q[s]>=0&&dr(c,I(q[s]),q[s]+1,p??s);
 pt(x,5,8);dr(x,B,0,'b');dr(x,B,0,q[1]>=0?'h':'n');pt(x,4);pt(x,7);pt(x,5);pt(x,6);pt(x,3);pt(x,2);pt(x,1);
 dr(y,B,0,'r');pt(y,3,9);pt(y,0);dr(f.getContext('2d'),B,0,'f');wet(b);wet(a);return HC[k]={b,a,f,ax:312,ay:712,h:650,at:G.T}};
const PS=typeof NKP==='undefined'?null:NKP,PN=PS?PS[3]:[];
G.posePic=(k,n)=>{const key=k+'#'+n;let c=HC[key];if(c){c.at=G.T;return c}if(k[1]==='s'){const f={A1:0,A2:1,B1:2,B2:3,C:1}[n],i=im('hr/k'+k[0]+k[2]);if(!ok(i)||typeof NKK==='undefined')return null;const r=NKK[k[0]*6+ +k[2]]?.[f];if(!r)return null;const b=pc(r[2],r[3]);b.getContext('2d').drawImage(i,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);wet(b);return HC[key]={b,ax:r[4],ay:r[5],h:r[6],at:G.T}}
 const pi=PN.indexOf(n);if(pi<0)return null;const g=+k[0],q=k.slice(2).split(',').map(x=>x==='-'?-1:+x),use=[...new Set(q.filter(x=>x>=0))],B=im('hr/p'+g+'b'),at=use.map(x=>im('hr/p'+g+x));if(!ok(B)||!at.every(ok))return null;const z=PS[2],b=pc(Math.ceil(624*z),Math.ceil(750*z)),x=b.getContext('2d'),dr=(i,m,p)=>{const r=PS[0][g][m][p+''+pi],f=q[3]<0&&m&&BH[n+p]||[0,0];if(r)x.drawImage(i,r[0],r[1],r[2],r[3],r[4]+f[0]*z,r[5]+f[1]*z,r[2],r[3])},pt=s=>q[s]>=0&&dr(at[use.indexOf(q[s])],q[s]+1,s);
 pt(4);dr(B,0,'b');dr(B,0,q[1]>=0?'h':'n');for(const s of[7,5,6,2,3,0,1])pt(s);wet(b);return HC[key]={b,ax:PS[1][g][pi][0],ay:PS[1][g][pi][1],h:PS[1][g][pi][2],at:G.T}};
// 장갑이 없으면 손잡이가 드러나므로 맨손 쪽으로 당겨 쥔다
const BH={A12:[-26,0],A10:[8,14],B12:[14,0],B10:[-16,16],B22:[-22,0],B20:[10,0],C4:[0,18],C2:[6,-8]};
G.poseWarm=k=>{for(const n of['A1','A2','B1','B2','C'])if(!HC[k+'#'+n]){G.posePic(k,n);return}};
G.poseOK=k=>!PS||['A1','A2','B1','B2','C'].every(n=>HC[k+'#'+n]);
G.heroDraw=(c,k,x,y,h,o={})=>{const p=(o.ps&&G.posePic(k,o.ps))||G.heroPic(k);if(!p)return false;const z=h/p.h,t=o.t;c.save();c.translate(x,y);if(o.flip)c.scale(-1,1);c.scale(z*(o.sx||1),z*(o.sy||1));if(o.rot)c.rotate(o.rot);c.translate(-p.ax,-p.ay);c.drawImage(p.b,0,0);if(p.f&&t>=0)c.drawImage(p.f,0,0);if(p.a){c.translate(ELB[0],ELB[1]);c.rotate(o.arm||0);c.translate(-ELB[0],-ELB[1]);c.drawImage(p.a,0,0)}c.restore();return true};
/* 주인공 싸움: 젖혔다 내려 베기, 돌았다 팬 후려치기를 번갈아. 풀코스에는 국자를 번쩍 든다 */
const hr={t:-1,d:.5,cd:.8,n:0,full:-1,gh:[]},HP=[.29,.86],HT=(g=>g>=8?3:g>=4?2:1);
function heroStep(dt){if(hr.t>=0&&(hr.t+=dt)>hr.d)hr.t=-1;if(hr.full>=0&&(hr.full+=dt)>1.1)hr.full=-1;if((hr.cd-=dt)>0)return;const f=near(1)[0];if(!f||hr.full>=0){hr.cd=0;return}const iv=1.15/Math.max(1,Math.min(2.2,st.spd)),pan=hr.n++%2;hr.cd=iv;hr.d=Math.min(.56,iv*.86);hr.t=0;hr.pan=pan;hr.f=f;const s=S(),b=G.phase==='boss',L=N.dps(s,b?G.farmS:0,G.deck())+lg(N.HERO/(1+N.HERO)*iv)+(G.dun?.chg>0?lg(5):hr.tn>0?lg(TP):0);
 who='hero';after(hr.d*.42,()=>{const o=f.hp>0?f:near(1)[0];if(!o)return;const c=R()<st.p,l=L+(c?.18:-.05)+lg(.92+R()*.16);hurt(o,l,c,{spark:1});o.vx+=(pan?90:40)/o.m;if(pan&&o.m===1)o.vz=Math.max(o.vz,130);if(see()){const sk=s.hero.s[s.hero.g]>=0,gr=s.gear[pan?2:0],p=(pan?'fx/pan':'fx/slash')+(sk?3:HT(gr?gr.q:0)),N6=ok(im(p));if(c)shake=Math.max(shake,.14);stop=Math.max(stop,c?.05:.025);add('sheet',{p:N6?p:'fx/slash',n:N6?6:7,cw:512,ch:N6?512:384,x:o.x-14,y:o.y-o.z-o.h*(pan&&N6?.62:.45),w:(o.boss?230:168)*q0(),d:.26,rot:pan||N6?0:-.12,flip:N6&&!pan,fb:'hit'})}})}
G.heroFull=()=>{hr.full=0;hr.t=-1};
/* 변신: 풀코스가 터지거나 별을 다 모으면 주인공이 신화 의상으로 갈아입고 더 세게 때린다. 두 벌이 번갈아 나오고, 이미 입은 것은 건너뛴다 */
const TT=8,TP=3,tnOn=()=>G.dun?.chg>0||hr.tn>0,tnNext=()=>{const w=S().hero.s[S().hero.g],n=(hr.ts??1)?0:1;return n===w?1-n:n};
const tnKey=i=>G.heroKey(S(),{s:i}),tnFx=on=>{if(!see())return;const x=W*HP[0],y=H*PY(HP[1]);if(on){add('sheet',{p:'fx/levelup',n:8,cw:384,ch:384,x,y:y-58*q0(),w:230*q0(),d:.62});add('sheet',{p:'fx/shock',n:8,cw:768,ch:256,x,y:y+8,w:270*q0(),d:.45,an:1})}else add('sheet',{p:'fx/pop',n:6,cw:128,ch:128,x,y:y-56*q0(),w:170*q0(),d:.36})};
// 옷은 터지는 빛에 가려진 사이에 바뀐다. 시작과 끝 모두 .12초 뒤
const turn=()=>{hr.ts=tnNext();hr.tn=TT;hr.tw=0;tnFx(1)};
function turnStep(dt){const on=tnOn();if(on)hr.tw=(hr.tw||0)+dt;if(hr.tn>0&&(hr.tn-=dt)<=0)hr.tn=0;if(hr.on&&!tnOn()){hr.off=.12;hr.tw=0;tnFx(0)}if(hr.off>0)hr.off-=dt;hr.on=tnOn();
 // 게이지가 반을 넘으면 다음 의상을 한 장면에 하나씩 미리 손질해 둔다
 if(!on&&S().gauge>.5&&see()&&!later.busy){const k=tnKey(tnNext());if(G.heroPic(k))G.poseWarm(k)}}
function heroD(y){const s=S(),k1=(hr.on&&hr.tw>.12)||hr.off>0?tnKey(hr.ts??1):0,tn=k1&&G.heroPic(k1)?k1:0,k=tn||G.heroKey(s),h=(tn?tall()?158:148:118)*q0()*(tn&&hr.tw<.4?1+Math.sin(Math.max(0,hr.tw-.12)/.28*Math.PI)*.12:1),x0=W*HP[0],b=Math.sin(G.T*3)*.014,q=hr.t>=0?hr.t/hr.d:-1;let dx=0,dz=0,ps='',sx=1-b,sy=1+b,tl=0;
 if(hr.full>=0){const v=hr.full;ps='C';dz=v<.25?Math.sin(v/.25*Math.PI)*22:0;const w=v<.12?1-v/.12:0;sy=1+w*.14;sx=1-w*.1}
 else if(q>=0){const tx=hr.f&&hr.f.hp>0?Math.max(20,Math.min(96,hr.f.x-hr.f.w*.4-x0-58)):60;if(q<.36){const v=q/.36;ps=hr.pan?'B1':'A1';dx=-12*Math.sin(v*1.57);sy=1-.05*v;sx=1+.04*v}else if(q<.78){const v=(q-.36)/.42,e=1-Math.pow(1-Math.min(1,v*3.2),3);ps=hr.pan?'B2':'A2';dx=-12+(tx+12)*e;dz=hr.pan?Math.sin(Math.min(1,v*1.4)*Math.PI)*20:0;const w=Math.max(0,1-v*5);sx=1+w*.16;sy=1-w*.1;tl=v<.3?1:0}else{const v=(q-.78)/.22;dx=tx*(1-v)*(1-v);dz=Math.sin(v*Math.PI)*10}}
 const x=x0+dx;shadow(x,y,h*.62,dz);if(tl)for(const g0 of[.3,.16]){g.save();g.globalAlpha=g0;G.heroDraw(g,k,x-(g0>.2?14:28)*(hr.pan?1:1.2),y-dz,h,{ps});g.restore()}
 G.heroDraw(g,k,x,y-dz,h,{ps,sx,sy});if(!ps&&!later.busy)G.poseWarm(k)}
const TINT={ice:'saturate(.35) brightness(1.15) hue-rotate(160deg)',fire:'brightness(.82) sepia(.35)',zap:'brightness(1.9) contrast(1.2)',weak:'saturate(.7) brightness(.86)',lit:'brightness(1.45)'};
function tint(w,o,k,K){const key=o.img+(o.sx||0)+','+(o.sy||0)+k+Math.round(o.w);let c=TN[key];if(!c){c=TN[key]=pc(o.w*K,o.h*K);const x=c.getContext('2d');x.filter=TINT[k];o.sw?x.drawImage(w,o.sx,o.sy,o.sw,o.sh,0,0,c.width,c.height):x.drawImage(w,0,0,c.width,c.height)}c.at=G.T;return c}
function word(t,z,K){const key=t.s+'|'+(t.b?'b':t.c||0);let c=TX.get(key);if(!c){const k=z*K*1.25,f=k+'px Kit,sans-serif';mx.font=f;c=pc(mx.measureText(t.s).width+k*.8,k*1.6);const x=c.getContext('2d');x.font=f;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4.5*k/z;x.strokeStyle=t.c===2?'#27406e':t.c||t.b?'#8a1d08':'#4a2a17';x.fillStyle=t.c===2?'#a9d8ff':t.c?'#ffe14a':t.b?'#ffb03a':'#fff';x.strokeText(t.s,c.width/2,c.height/2);x.fillText(t.s,c.width/2,c.height/2);c.k=1/(K*1.25);TX.set(key,c)}return c}
const mx=pc(1,1).getContext('2d');let floor=null,floorK='';const glow={};
const aura=gr=>glow[gr]||(glow[gr]=(()=>{const c=pc(128,128),x=c.getContext('2d'),q=x.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,AU[gr]);q.addColorStop(1,AU[gr]+'00');x.fillStyle=q;x.fillRect(0,0,128,128);return c})());
const U={st:f=>[(f-1)*320,0,320,320],hi:f=>[(f-1)*576,0,576,576],m:[[0,320,288],[1152,320,288],[0,608,320]],sig:[964,8,300,300],sig2:[1264,8,300,300]};G.U=U;
/* 좌표: 가로 400 기준 */
const cv=document.getElementById('cv');let g=cv.getContext('2d'),W=400,H=390;
const POS=[[.115,.62],[.475,.95],[.315,.585],[.475,.72],[.105,.95]],SZ=[0,78,88,100],tall=G.tall=()=>!!(G.dun||G.hold),q0=()=>tall()?Math.max(.8,Math.min(1.34,H/520)):Math.max(.72,Math.min(1,H/360)),PY=y=>tall()?.6+(y-.56)*.76:y;
let foes=[],ups=[],shots=[],fx=[],dec=[],txt=[],later=[],parts=[],st=null,queue=0,spawnT=0,phaseT=0,shake=0,stop=0,full=null,guest=null,guestT=70,fade=0,oldBg=0,tryT=0,dark=0,darkTo=0,flash=0,zoom=0;
G.state=()=>({foes,ups,phase:G.phase,queue,bossT:G.bossT,guest,W,H});
let who='';const after=(d,f)=>{const w=who;later.push({t:G.T+d,f(){who=w;f()}})};
const at=u=>({x:W*POS[u.i][0],y:H*PY(POS[u.i][1])});
const S=()=>G.S,cur=G.cur=()=>S().farm?S().stage-1:S().stage;
const hostOf=G.hostOf=N.hostOf,mapOf=G.mapOf=s=>(Math.floor((s-1)/10)%20)+1;
// 단계에는 새 악당만 나온다. 자루 멘 양파와 생쥐는 도둑 던전에만 남겼다(대표 2026-12-31 "적은 너무 하찮게만 생겼어")
const FOE=A.mobs.map((m,i)=>m[0].startsWith('v_')?i:-1).filter(i=>i>=0);
const mobsOf=s=>{const k=Math.floor((s-1)/10),n=FOE.length;return[0,1,2,3].map(i=>FOE[(k*3+i*7)%n])};
const deckNow=G.deckNow=()=>{const s=S();return G.phase==='boss'&&s.opt.sw&&s.deck[1].some(Boolean)?1:0};
let warmAll=0;function warm(){const s=S();G.heroPic(G.heroKey(s));if(!warmAll){warmAll=1;setTimeout(()=>{warmAll=2;warm()},5000)}for(const d of warmAll<2?[s.deck[deckNow()]]:G.sd?[...s.deck,G.sd]:s.deck)for(const id of d)if(id){spr(id,s.units[id]?.f||1);const e=BY[id].el;for(const k of ['_pre','_hit','_body','_mark'])im('fx/'+e+k);im('fx/'+e);skI(id)}
 for(const k of ['dust','shock','crack','slash','claw','spark','coins','pop'])im('fx/'+k);im('mob/all');im('map/'+mapOf(s.stage));im('map/'+mapOf(s.stage+3));im('b/'+hostOf(s.stage));for(const k in N.DUN)if(s.best>=N.DOPEN)im('b/'+N.DUN[k].b)}
G.deck=()=>G.dun?.deck||(G.phase==='boss'&&G.sd)||S().deck[deckNow()];
function line(){const d=G.deck();ups=d.map((id,i)=>{if(!id)return null;const o=ups[i];return o&&o.id===id?o:{id,i,cd:.3+i*.13,sk:G.sk?.[id]??3+i*1.2,t:-1,d:.4,hop:.4,px:0,py:0,z:0,gh:[]}});G.ups=ups}
G.reset=()=>{foes=[];shots=[];fx=[];dec=[];later=[];parts=[];full=null;ups=[];G.phase='rest';begin(true)};
G.relineup=()=>{line();warm()};
/* 던전: 보스 자리에 던전 보스를 세우고 규칙을 건다 */
const DM=N.DUN;
// 단골 초대: 만난 손님을 다시 모신다
G.invite=(h,s,want,deck)=>{G.dun={h,s,want,deck};foes=[];later=[];shots=[];full=null;dec=[];ups.forEach(u=>u&&(u.busy=u.px=u.py=u.z=0,u.mv=null));fade=1;queue=1;spawnT=.6;G.farmS=s;G.phase='boss';G.bossT=C.bossTime;line();ups.forEach(u=>u&&(u.sk=Math.min(u.sk,1.5+u.i*.5)));st=N.stats(S(),G.deck());emit('sfx','boss');emit('head')};
/* 네 던전의 싸우는 법 */
let stars=[];const DT={gold:36,food:26,bag:10,beat:1.9,star:12,chg:9};G.DT=DT;
const DNEW={gold:()=>({n:DT.gold,out:0,got:0,at:.5}),food:()=>({n:DT.food,out:0,got:0,at:.7,bag:DT.bag}),forge:()=>({bt:DT.beat,heat:0,soft:0,row:0,msg:0}),star:()=>({pt:0,chg:0,at:1})};
const crowd=()=>G.dun&&(G.dun.k==='gold'||G.dun.k==='food');
// 떼로 나오는 적 하나. 그림은 고정: 금화 시장은 복면 도둑, 창고는 먹보들
function mkRun(d){const gold=d.k==='gold',nth=d.out,big=gold?nth%12===11:nth%13===12,i=gold?11:[16,0,8,1,3,12][nth%6],m=A.mobs[i],h=(big?96:gold?60:64)*q0(),k=h/Math.max(m[1],m[2]),r=R(),wt=big?3:1,tot=gold?DT.gold+6:DT.food+4;
 return{vx:0,z:0,vz:0,rot:0,vr:0,stun:0,b:R()*9,hit:0,atk:2,hp:1,el:{},img:'mob/all',sx:i%6*200,sy:Math.floor(i/6)*200,sw:m[1],sh:m[2],w:m[1]*k,h:m[2]*k,x:W+34,y:H*PY(.6+r*.36),to:gold?-70:W*.43,L:d.L-lg(tot)+lg(wt),v:gold?(big?74:88+R()*34):(big?44:62+R()*22),m:big?2:1,run:d.k,big}}
function dunStep(dt,ready){const d=G.dun;if(!DM[d.k])return;
 if(crowd()){const gold=d.k==='gold',on=foes.length;if(d.out<d.n&&on<(gold?15:9)&&(d.at-=dt)<=0){d.at=gold?.42:.95;foes.push(mkRun(d));d.out++}
  for(const f of foes){if(f.hp<=0)continue;if(gold){if(f.x<-44){f.x=W+34;f.stun=0}}
   else if(f.bag){f.x+=(118+(f.big?-30:0))*dt*(f.stun>0?0:f.slow>0?1-f.slv:1);if(f.x>W+30){f.hp=0;f.gone=1;f.dead=9;d.bag=Math.max(0,d.bag-f.bag);d.got++;shake=Math.max(shake,.12);emit('sfx','lose')}}
   else if(f.x<=f.to+1){f.bag=f.big?2:1;f.to=W+80;if(see()){say(f,'슬쩍!');f.sq=.16}}}
  foes=foes.filter(f=>!f.gone);d.pr=gold?1-d.got/d.n:d.bag/DT.bag}
 else if(ready){const f=foes.find(f=>f.main);if(!f)return;
  if(d.msg>0)d.msg-=dt;
  if(d.k==='forge'){if(d.soft>0&&(d.soft-=dt)<=0)d.heat=0;d.bt-=dt;if(d.bt<=0)beat(0)}
  else{const T=f=>{f.t+=dt};if((d.at-=dt)<=0&&stars.length<5&&!(d.chg>0)){d.at=.95;stars.push({x:W*(.2+R()*.66),y:H*(.42+R()*.32),t:0,r:R()*6})}
   stars.forEach(T);for(const s of stars)if(!s.go&&s.t>2.7)take(s,1);
   stars=stars.filter(s=>!(s.go&&s.t-s.go>.45));
   if(d.chg>0&&(d.chg-=dt)<=0){d.chg=0;d.pt=0}
  }}}
// 별은 가만둬도 스스로 날아온다. 떨어지는 것을 바로 누르면 두 개 값이다
function take(s,n){const d=G.dun;s.go=Math.max(.001,s.t);if(d.chg>0)return;d.pt=Math.min(DT.star,d.pt+n);if(see()){add('sheet',{p:'fx/spark',n:6,cw:256,ch:256,x:s.x,y:s.y,w:n>1?120:80,d:.26,rot:R()*6});say({x:s.x,y:s.y,z:0,h:16},'별 +'+n);emit('sfx','coins')}
 if(d.pt>=DT.star){d.chg=DT.chg;hr.ts=tnNext();hr.tw=0;d.turn=(d.turn||0)+1;stars.forEach(o=>o.go||(o.go=o.t||.001));S().gauge=1;ups.forEach(u=>u&&(u.buff=DT.chg,u.bel='holy',u.sk=Math.min(u.sk,.4),u.hop=.5));if(see()){const x=W*HP[0],y=H*PY(HP[1]);flash=.22;shake=.3;stop=.06;add('sheet',{p:'fx/levelup',n:8,cw:384,ch:384,x,y:y-60,w:230,d:.7});add('sheet',{p:'fx/shock',n:8,cw:768,ch:256,x,y:y+8,w:300,d:.5,an:1});emit('el','holy',1);emit('toast','별의 요리사로 변신!')}}}
// 망치질: 고리가 과녁에 닿는 순간이 박자. 그대로 두면 보통, 맞춰 누르면 완벽
const BW=.24;function beat(q){const d=G.dun,f=foes.find(f=>f.main);d.bt=DT.beat;if(!f)return;d.row=q>1?d.row+1:q?0:d.row;const pw=q>1?1.9+Math.min(6,d.row)*.12:q?1.15:1,sf=d.soft>0?1.6:1;d.last=q;d.msg=.6;if(!(d.soft>0)){d.heat=Math.min(10,d.heat+(q>1?2:1));if(d.heat>=10){d.soft=5;f.weak=5;f.stun=Math.max(f.stun,1);say(f,'말랑해졌다!')}}
 who='hero';const s=S(),L=N.dps(s,G.farmS,G.deck())+lg(DT.beat*.42*pw*sf);const mt=Math.pow(10,Math.min(4,st.mat));s.iron+=N.ironPer(G.farmS)*mt*(q>1?4:2);s.gauge=Math.min(1,s.gauge+(q>1?.05:.02));hurt(f,L,q>1,{big:q>1});f.vx+=q>1?60:24;f.sq=.18;
 if(see()){if(q)hr.full=.1;add('sheet',{p:'fx/shock',n:8,cw:768,ch:256,x:f.x,y:f.y+10,w:q>1?330:220,d:.42,an:1});add('sheet',{p:'fx/fire_hit',n:10,cw:384,ch:640,x:f.x,y:f.y+8,w:q>1?190:120,h:q>1?316:200,d:.5,an:1,from:5});shake=Math.max(shake,q>1?.26:.1);stop=Math.max(stop,q>1?.06:.02);emit('sfx','kill')}}
function dunTap(x,y){const d=G.dun;
 if(crowd()){const L=foes.filter(f=>f.hp>0&&Math.hypot(f.x-x,f.y-f.z-f.h/2-y)<62+f.w*.3);if(!L.length)return false;const u=ups.find(Boolean);if(!u)return false;S().gauge=Math.min(1,S().gauge+.003);
  for(const f of L.slice(0,3)){f.stun=Math.max(f.stun,f.big?.35:.7);if(d.k==='food'){f.vx+=(f.big?120:260);f.vz=Math.max(f.vz,150)}else if(f.big&&see())coins(f,2);hurt(f,N.hit(S(),u.id,u.i,st)+lg(1.4),false,{spark:1,tap:true})}return true}
 if(d.k==='forge'){if(!foes.some(f=>f.main&&f.x<=f.to+2))return false;if(d.bt>DT.beat*.72)return false;beat(d.bt<=BW?2:1);return true}
 const s=stars.filter(s=>!s.go).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(s&&Math.hypot(s.x-x,s.y-y)<54){take(s,2);return true}return null}
// 규칙이 눈에 보이게 그린다. 모두 있는 그림을 쓴다
const G0=(p,n,k,x,y,w,o={})=>frame9(im(p),n,256,256,k,x,y,w,w,o);
function dunUnder(){const d=G.dun;if(!d||!DM[d.k])return;if(d.k==='food'){const n=Math.ceil(d.bag/2),i=im('ui/ing');if(ok(i))for(let k=0;k<n;k++){const x=W*(.36+(k%2)*.1),y=H*PY(.62+k*.075);shadow(x,y,44,0);g.drawImage(i,x-25,y-44,50,50)}}
}
function dunOver(){const d=G.dun;if(!d||!DM[d.k])return;
 if(d.k==='gold'||d.k==='food')for(const f of foes){if(f.hp<=0)continue;const y=f.y-f.z-f.h;if(d.k==='gold'&&f.big)frame9(im('fx/coins'),8,128,128,Math.floor(G.T*12)%8,f.x,y-16,26,26);if(f.bag){const i=im('ui/ing');ok(i)&&g.drawImage(i,f.x-17,y-28+Math.sin(G.T*12)*2,34,34)}}
 else if(d.k==='forge'){const f=foes.find(f=>f.main);if(!f||f.x>f.to+2)return;const x=W*.7,y=H*.885,rc=k=>[k*256,0,256,256],v=Math.max(0,d.bt/DT.beat),hot=d.bt<=BW,z=76,rg=im('ui/skillring'),ir=im('ui/iron');
  // 박자판은 싸움과 겹치지 않게 아래 빈 바닥에 둔다: 가운데 쇳덩이 둘레로 불고리가 좁혀 온다
  shadow(x,y+38,96,0);const pp=d.msg>.45&&d.last?1.16:hot?1.07:1,s=54*pp;if(ok(ir)){g.drawImage(ir,x-s/2,y-s/2,s,s);if(d.soft>0||hot){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=hot?.55:.35;g.drawImage(ir,x-s/2,y-s/2,s,s);g.restore()}}if(ok(rg))g.drawImage(rg,...rc(0),x-z/2*pp,y-z/2*pp,z*pp,z*pp);
  if(d.bt<DT.beat*.86){const w=z*(1+v*1.9);g.globalAlpha=Math.min(1,(1-v)*2.4);if(ok(rg))g.drawImage(rg,...rc(1),x-w/2,y-w/2,w,w);g.globalAlpha=1;if(hot)frame9(im('fx/aura'),6,384,192,6+Math.floor(G.T*12)%6,x,y,z*1.5,z*1.45,{c:6,n:18})}
  if(d.msg>0){const t=d.last>1?'완벽!':d.last?'좋아요':'';if(t){const c=word({s:t,c:d.last>1?1:0,b:d.last>1},30,cv.width/W),k=c.k*(1+Math.max(0,d.msg-.45)*2);g.globalAlpha=Math.min(1,d.msg*4);g.drawImage(c,x-c.width*k/2,y-62-c.height*k/2,c.width*k,c.height*k);g.globalAlpha=1}}}
 else for(const s of stars){const i=im('ui/ic_star');if(!ok(i))continue;const q=Math.min(1,s.t/.6),up=(1-q)*(1-q)*H*.5;let x=s.x+up*.35,y=s.y-up,z=48+Math.sin(s.t*5+s.r)*3,a=1;if(s.go){const v=Math.min(1,(s.t-s.go)/.45);x+=(W*HP[0]-x)*v*v;y+=(H*PY(HP[1])-60-y)*v*v;z*=1-v*.5}else shadow(s.x,s.y+26,40,up);if(q<1||s.go)frame9(im('fx/spark'),6,256,256,Math.floor(s.t*16)%3+1,x+10,y-10,62,62,{a:.8});g.save();g.translate(x,y);g.rotate(Math.sin(s.t*3+s.r)*.2);g.drawImage(i,-z/2,-z/2,z,z);g.restore()}}
G.dungeon=(k,l,im)=>{const rules=N.dunRules(S(),k,l);G.dun={k,l,im,rules,L:N.dunHp(l)+lg(rules.hp)+N.DTUNE[k],pr:1,...DNEW[k]()};if(k==='gold'||k==='food')G.dun.deck=S().deck[0].slice();stars=[];foes=[];later=[];shots=[];full=null;dec=[];ups.forEach(u=>u&&(u.busy=u.px=u.py=u.z=0,u.mv=null));fade=1;queue=1;spawnT=.6;G.farmS=N.dunS(l);G.phase='boss';G.bossT=N.DTIME;line();ups.forEach(u=>u&&(u.sk=Math.min(u.sk,2+u.i*.6)));st=N.stats(S(),G.deck());emit('sfx','boss');emit('head')};
G.special=o=>{G.dun=o;foes=[];later=[];shots=[];full=null;dec=[];ups.forEach(u=>u&&(u.busy=u.px=u.py=u.z=0,u.mv=null));fade=1;queue=1;spawnT=.6;G.farmS=o.s;G.phase='boss';G.bossT=o.T;line();ups.forEach(u=>u&&(u.sk=Math.min(u.sk,1.5+u.i*.5)));st=N.stats(S(),G.deck());warm();emit('sfx','boss');emit('head')};
const dunEnd=w=>{const d=G.dun;G.dun=null;G.hold=d.k?d:null;foes=[];later=[];shots=[];full=null;darkTo=0;ups.forEach(u=>u&&(u.busy=u.px=u.py=u.z=0,u.mv=null));G.phase='rest';phaseT=w?.9:.5;fade=.6;oldBg=0;d.h?emit('inv',d,w):emit('dun',d,w)};
G.dunQuit=()=>G.dun&&dunEnd(false);
function begin(first){const s=cur(),b=N.isBoss(s)&&!S().farm;if(oldBg&&mapOf(s)!==oldBg)fade=1;oldBg=mapOf(s);G.farmS=s;foes=[];queue=b?1:N.mobCount(s);spawnT=first?.2:.45;const was=deckNow();G.phase=b?'boss':'mob';G.sd=null;if(b&&S().opt.ts){const d=N.tasteDeck(S(),hostOf(s),null,s);if(N.dps(S(),s,d)+lg(C.bossTime*.85)>=N.bossHp(s))G.sd=d}G.bossT=C.bossTime;line();st=N.stats(S(),G.deck());warm();emit('head');if(b){emit('sfx','boss');if(!G.sd&&deckNow()!==was)emit('toast','보스 덱!')}}
function mk(boss){if(boss&&G.dun){const o=G.dun,k=o.h||o.b||DM[o.k].b,d=A.boss[k],q=q0()*(o.k==='king'?1.22:1);return{vx:0,z:0,vz:0,rot:0,vr:0,stun:0,b:R()*9,hit:0,atk:2,hp:1,el:{},boss,img:'b/'+k,sx:0,sy:0,sw:0,w:Math.min(1.25,d[0]/d[1])*182*q,h:Math.min(1.25,d[0]/d[1])/(d[0]/d[1])*182*q,x:W+110,y:H*PY(.8),to:W*.71,L:o.L??(o.h?N.bossHp(o.s):N.dunHp(o.l)),main:1,v:170,m:5,rule:DM[o.k]?o.k:0}}const s=G.farmS,t=N.areaTrait(s),q=q0(),base={vx:0,z:0,vz:0,rot:0,vr:0,stun:0,b:R()*9,hit:0,atk:1+R(),hp:1,el:{}};if(boss){const k=hostOf(s),d=A.boss[k];return{...base,boss,img:'b/'+k,sx:0,sy:0,sw:0,w:d[0]/d[1]*150*q,h:150*q,x:W+70,y:H*.82,to:W*.75,L:N.bossHp(s),v:150,m:5,atk:2}}
 const i=mobsOf(s)[Math.floor(R()*4)],m=A.mobs[i],h=71*q*(t==='hard'?1.15:t==='swarm'?.85:1),k=h/Math.max(m[1],m[2]),r=R();return{...base,img:'mob/all',sx:i%6*200,sy:Math.floor(i/6)*200,sw:m[1],sh:m[2],w:m[1]*k,h:m[2]*k,x:W+30+R()*20,y:H*PY(.56+r*.38),to:W*(.64+R()*(r>.45?.14:.27)),L:N.mobHp(s),v:t==='rush'?330:t==='calm'?170:225,m:1}}
const alive=()=>foes.filter(f=>f.hp>0&&f.x<W-6&&f.x>4);
const near=n=>alive().sort((a,b)=>a.x-b.x).slice(0,n);
// 화면이 꺼졌거나 다른 창이 전투를 다 덮고 있으면 이펙트를 만들지 않는다. 피해와 보상 계산은 그대로 돈다
const see=()=>!G.dim&&!G.cov;
G.cover=v=>{if(v===!!G.cov)return;G.cov=v;if(v){G.keep=Object.keys(IM).filter(p=>G.T-IM[p].at<3);shots.forEach(s=>s.go());shots=[];fx=[];parts=[];txt=[];stop=shake=0}else G.keep=null};
/* 피해 */
function hurt(f,L,crit,o={}){if(f.hp<=0)return;if(f.weak>0)L+=lg(1.2);
 if(f.rule==='star'&&o.el&&o.el===G.dun?.im&&!(G.dun.chg>0)){L-=1;if(see()&&R()<.25)say(f,'안 통함')}{const a=Math.min(f.hp,Math.pow(10,Math.min(4,L-f.L)))*(f.run?Math.pow(10,f.L-G.dun.L):1);if(G.dun&&(f.main||f.run)&&who)(G.dun.by||(G.dun.by={}))[who]=(G.dun.by[who]||0)+a;f.hp-=Math.pow(10,Math.min(4,L-f.L))}f.hit=.16;
 if(see()){if(txt.length<(tall()?18:14)||crit&&txt.length<24){const tx=Math.max(34,Math.min(W-(tall()?36:74),f.x+(R()-.5)*30));let ty=f.y-f.z-f.h*.75-R()*6,n=0;while(n<5&&txt.some(t=>t.t<.42&&Math.abs(t.x-tx)<46&&Math.abs(t.y-t.t*26-ty)<15)){ty-=16;n++}if(n<5||crit)txt.push({x:tx,y:ty,s:G.big(L),c:crit,b:o.big,t:0})}if(o.el&&fx.length<50)add('old',{el:o.el,x:f.x,y:f.y-f.z-f.h*.45,d:.3,z:f.boss?100:76});if(o.spark)add('sheet',{p:'fx/spark',n:6,cw:256,ch:256,x:f.x-6,y:f.y-f.z-f.h*.5,w:f.boss?90:64,d:.22,rot:R()*6});emit('sfx','hit')}
 if(f.hp<=0)die(f)}
function die(f){if(f.run){const d=G.dun;if(d){d.got++;if(f.bag&&see())say(f,'되찾았다!')}}const s=G.farmS,s0=S(),n=f.boss?10:1;s0.gold=ladd(s0.gold,N.mobGold(s)+lg(n)+N.goldMul(s0,st));const mt=Math.pow(10,Math.min(4,st.mat))*(f.boss?5:1);s0.ing+=N.ingPer(s)*st.ingm*(f.boss?5:1);s0.iron+=N.ironPer(s)*mt;s0.kills++;emit('task',0,1);s0.gauge=Math.min(1,s0.gauge+.003);
 if(see()){f.dead=0;f.vx+=60+R()*50;f.vz=Math.max(f.vz,f.boss?120:190+R()*90);f.vr=(R()*4+4)*(f.boss?.3:1);dec2.push(f);coins(f,f.boss?12:1+(R()<.3));emit('sfx','kill');if(f.boss){shake=.45;stop=.09}}}
let dec2=[];
function coins(f,n){for(let i=0;i<n&&parts.length<70;i++)parts.push({k:'coin',x:f.x,y:f.y,z:f.h*.5+f.z,vx:(R()-.5)*170,vz:200+R()*190,t:-R()*.1,l:.75+R()*.25})}
/* 물리로 밀고 띄우기 */
const push=(f,vx,vz,stun)=>{const m=f.m;f.vx+=vx/m;if(vz&&f.z<=30)f.vz=Math.max(f.vz,vz/(m>1?2.6:1));f.stun=Math.max(f.stun,(stun||0)/(m>1?2:1));if(vz&&m===1)f.vr=(R()-.3)*5};
/* 맛마다 맞은 뒤의 일 */
function status(f,el,L){if(f.hp<=0)return;const s=f.el;
 if(el==='fire'){s.fire=2.4;for(let i=1;i<=3;i++)after(i*.7,()=>f.hp>0&&hurt(f,L-1,false));push(f,30,90,.15)}
 else if(el==='ice'){s.ice=1.5;s.iceT=0;f.stun=Math.max(f.stun,f.boss?.7:1.5);f.vx=0}
 else if(el==='lightning'){s.lightning=1.1;f.stun=Math.max(f.stun,f.boss?.4:1.1);const o=alive().filter(x=>x!==f&&!(x.el.lightning>0)).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];if(o)after(.14,()=>{if(o.hp<=0)return;if(see())add('bolt',{a:f,b:o,d:.26});o.el.lightning=.8;o.stun=Math.max(o.stun,.6);hurt(o,L+lg(.4),false,{spark:1})})}
 else if(el==='water'){s.water=1.6;push(f,250,70,.3)}
 else if(el==='earth'){s.earth=1.1;push(f,40,430,.4)}
 else if(el==='nature'){s.nature=1.7;f.stun=Math.max(f.stun,f.boss?.8:1.7);f.vx=0}
 else if(el==='magic'){s.magic=1.6;push(f,90+R()*60,250,.3)}
 else if(el==='holy'){s.holy=1.4;push(f,40,200,.3);after(.3,()=>f.hp>0&&hurt(f,L+lg(.2),false))}}
/* 효과 그림 넣기 */
const add=(k,o)=>{o.k=k;o.t=0;fx.push(o);return o},mark=(p,x,y,w)=>{if(dec.length>14)dec.shift();dec.push({p,x,y,w,t:0,d:2.6})};
// 기술이 닿는 자리를 바닥에 잠깐 비춘다. 두께는 원근에 맞춰 눌러 그린 고리 그림이고, 판정에는 끼어들지 않는다
const zone=(x,y,w,d,row=1)=>{if(see())dec.push({p:'fx/aura',ar:1,row,x,y,w,t:0,d})};
const have=(e,k)=>ok(im('fx/'+e+k));
// 때리는 순간(초). 그림의 부딪히는 칸과 맞춘다.
const HIT={lightning:.2,fire:.3,water:.34,ice:.22,earth:.14,nature:.28,magic:.42,holy:.26},PRE={lightning:.5,fire:.4,water:.35,ice:.4,earth:.35,nature:.4,magic:.45,holy:.45};
const SKY={lightning:1,fire:1,holy:1};
// 요리몬마다 자기 기술 그림(sk/<번호>.webp, 8칸 4×2). 냠냠디펜스와 같은 그림, 같은 분류다.
//  d: 쏘고 던지는 것(숫자는 그림 속 날 끝의 각도)  s: 구르고 도는 것  b: 달리는 짐승과 물결  f: 내리찍거나 솟는 것
const SKH={};for(const[k,v]of Object.entries({d:'1:-22 2 47 48 4:-30 6:-8 7:-14 8 9:-48 10:-38 11 14:-28 17:-24 18:-35 19 21:-4 22:-22 23:42 24:42 26:-14 27:-14 31 33 35 36 38 39:-26 41:46 42:-20 45:42 46 49:-20 54 5 61:-34 62:22 64:-22 69 70:36 71 72:-20 74 75:-16 86:-24 102 108:24 116 117 119:-34 120 121 126 128 133 135 143 131',s:'3 40 56 65 77 80 85 88 97 99 107 67 124 125 134 145',b:'13 16 20 25 29 30 34 37 43 50 51 52 53 57 58 59 60 63 66 73 76 81 82 83 89 92 93 94 95 96 98 100 103 104 105 109 111 112 113 114 115 118 122 132 136 137 142 139 141',f:'12 15 28 32 44 55 68 78 79 84 87 90 91 101 106 110 123 127 130 138 144 129 140'}))for(const t of v.split(' ')){if(!t)continue;const[n,a]=t.split(':');SKH[+n]=[k,(+a||0)*Math.PI/180]}
const skI=id=>{if(!SKH[+id])return null;const i=im('sk/'+id);if(!i.dq&&i.complete&&i.naturalWidth){i.dq=1;i.decode?.().catch(()=>{})}return i};
function storm(el,x,y,z,o){ // 한 곳에서 벌어지는 맛의 사건. o.do(적) 이 피해를 준다
 const q=o.q||1,pre=o.pre===false?0:PRE[el]*q,w=230*z*q0(),hz=w/384*640;
 const yi=see()&&pre?skI(who):null,yo=yi&&ok(yi);
 if(yo){const u0=ups.find(a=>a&&a.id===who),p0=u0?at(u0):{x:x-W*.3,y};add('yori',{i:yi,kd:SKH[+who][0],ra:SKH[+who][1],x0:p0.x+26,y0:p0.y-SZ[1]*q0()*.45,x,y,w:Math.min(w*.86,196*q0()),T:pre+HIT[el],d:pre+HIT[el]+.66})}
 if(see()){if(pre){if(!yo&&have(el,'_pre'))add('sheet',{p:'fx/'+el+'_pre',n:8,cw:512,ch:384,x,y:SKY[el]&&el!=='fire'?H*.30:y+8,w:w*1.25,d:pre+.18,an:SKY[el]&&el!=='fire'?.5:1,fade:.2});if(el==='lightning'||el==='holy'||el==='magic')darkTo=Math.max(darkTo,.42);emit('el',el,0);if(el==='lightning'||el==='earth')shake=Math.max(shake,pre*.5)}
  after(pre,()=>{if(yo)return;if(have(el,'_hit')){const top=SKY[el]?Math.max(hz,y+10):hz;add('sheet',{p:'fx/'+el+'_hit',n:10,cw:384,ch:640,x,y:y+10,w,h:top,d:.62,an:1})}else add('old',{el,x,y:y-40*z,d:.45,z:150*z})})}
 after(pre+HIT[el],()=>{if(see()){emit('el',el,1);shake=Math.max(shake,.16+.16*z);if(el==='lightning'){flash=.34;after(.09,()=>flash=.2)}stop=Math.max(stop,.035*z);if(!yo&&have(el,'_mark'))mark('fx/'+el+'_mark',x,y+6,w*.9);if(!yo&&(el==='earth'||el==='fire'))add('sheet',{p:'fx/shock',n:8,cw:768,ch:256,x,y:y+14,w:w*1.3,d:.42,an:1})}
  if(el==='magic')foes.forEach(f=>{if(f.hp>0&&Math.abs(f.x-x)<120)f.vx+=(x-f.x)*2/f.m});o.do()});
 if(see()&&pre)after(pre+.5,()=>{darkTo=0})}
/* 평타 */
function strike(u){who=u.id;const b=BY[u.id],k=N.KIND[b.kind],x=N.kn(S(),u.id),ts=near(x.n);if(!ts.length)return false;const[n,h]=A.m[u.id].m[S().units[u.id].f-1],iv=N.iv(u.id,st);u.d=Math.min(.5,iv*.92);u.t=0;u.cd=iv;const L=N.hit(S(),u.id,u.i,st)+(u.buff>0?lg(1.4):0),two=R()<x.dbl;
 const fire=dl=>after(u.d*h/n+dl,()=>{const p=at(u);ts.forEach(f=>{const go=()=>{who=u.id;if(f.hp<=0)f=near(1)[0]||f;const c=R()<st.p+x.pc,l=L+(c?st.cd+x.cd:0)+boss(f,u)+cond(u,f)+lg(.92+R()*.16);hurt(f,l,c,{el:b.el});trait(u,f,l);if(f.m===1&&f.z<=0)f.vx+=22};if(G.dim)go();else shots.push({el:b.el,x:p.x+26,y:p.y-34,f,t:0,d:.17,go})})});fire(0);if(two)fire(.12);return true}
const boss=(f,u)=>f.boss?lg(N.kn(S(),u.id).b)+st.boss+(BY[u.id].el===(G.dun?.like||(G.dun?.h?N.HG[G.dun.h][1]:N.taste(G.farmS)))?lg(G.dun?.k==='tower'?2:1.5):0):0;
/* 고유 특성: 조건 피해와, 때릴 때 적에게 생기는 일 */
const cond=(u,f)=>{const id=u.id;let m=1;if(f.hp>.98)m+=N.is(id,'open');if(f.hp<.3)m+=N.is(id,'exec');if(f.boss&&f.hp<.5)m+=N.is(id,'rage');const c=N.is(id,'combo');if(c){u.cb=u.cf===f?Math.min(8,(u.cb||0)+1):0;u.cf=f;m+=c*u.cb/8}return lg(m)};
const say=(f,s)=>see()&&txt.length<26&&txt.push({x:f.x,y:f.y-f.z-f.h-4,s,c:2,t:-.05});
function trait(u,f,l){if(f.hp<=0)return;const id=u.id,k=BY[id].tr,v=N.is(id,k);if(!v)return;
 if(k==='stun'){if(R()<v*(f.boss?.5:1)){f.stun=Math.max(f.stun,.7);f.sq=.16;say(f,'기절')}}else if(k==='slow'){if(!(f.slow>0))say(f,'느려짐');f.slow=1.6;f.slv=v}else if(k==='weak'){if(R()<v){if(!(f.weak>0))say(f,'방어 약화');f.weak=3}}
 else if(k==='push'){if(R()<v){push(f,170,120,.2);say(f,'밀치기')}}else if(k==='burn'){if(!(f.bt>G.T)){f.bt=G.T+3;f.el.fire=Math.max(f.el.fire||0,3);for(let i=1;i<=3;i++)after(i,()=>f.hp>0&&hurt(f,l+lg(v/3*4),false))}}
 else if(k==='splash'){const o=alive().filter(x=>x!==f).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];if(o)hurt(o,l+lg(v),false,{spark:1})}}
/* 기술: 요리몬이 움직이고, 맛의 사건이 벌어지고, 적이 반응한다 */
const move=(u,x,y,d,arc=0,ease=2)=>{u.mv={x0:u.px,y0:u.py,x1:x,y1:y,t:0,d,arc,ease}};
const swing=(u,d)=>{u.t=0;u.d=d};
function skill(u,mul,q=1){who=u.id;const id=u.id,b=BY[id],kd=b.kind,p=at(u),L=N.hit(S(),id,u.i,st)+st.skill+lg(mul)+(u.buff>0?lg(1.4):0),el=b.el,ts=near(9);if(!ts.length)return false;u.busy=1.6*q;
 const deal=(f,part,big)=>{if(f.rule==='star'&&el===G.dun?.im&&!(G.dun.chg>0))part*=.1;const kx=N.kn(S(),id),c=R()<st.p+kx.pc;hurt(f,L+lg(part)+(c?st.cd+kx.cd:0)+boss(f,u)+cond(u,f),c,{big,spark:1})},home=(d,t)=>after(d,()=>{move(u,0,0,t,46);after(t,()=>{u.busy=0;if(see())add('sheet',{p:'fx/dust',n:8,cw:256,ch:192,x:p.x,y:p.y+6,w:70,d:.3,an:1})})});
 const m=ts.reduce((a,f)=>f.boss||f.hp>a.hp?f:a,ts[0]);if(see())emit('el',el,2);
 if(kd==='one'){ // 솟구쳤다가 맛의 사건과 함께 내려찍는다
  const T0=PRE[el]*q+HIT[el]-.02;swing(u,T0);u.sq=.18;zone(m.x,m.y+6,250,T0+.12);after(.1,()=>move(u,m.x-p.x-34,m.y-p.y+4,T0-.1,150,1.7));storm(el,m.x,m.y,1.35,{q,do(){if(see()){add('sheet',{p:'fx/shock',n:8,cw:768,ch:256,x:m.x,y:m.y+14,w:300,d:.45,an:1});mark('fx/crack',m.x,m.y+8,220);shake=.36;stop=.08}
   foes.forEach(f=>{if(f.hp<=0)return;const d=Math.abs(f.x-m.x);if(f===m){deal(f,1,1);status(f,el,L)}else if(d<115){deal(f,.35);push(f,(f.x>m.x?1:-1)*150,300,.4)}});u.sq=.2}});home(T0+.4,.34*q)}
 else if(kd==='fast'){ // 적 사이를 가르며 벤다
  const n=6;swing(u,.7*q);move(u,ts[0].x-p.x-46,ts[0].y-p.y,.14,14);for(let i=0;i<n;i++)after((.16+i*.105)*q,()=>{const l=near(9),f=l[i%Math.max(1,l.length)];if(!f)return;const side=i%2?-1:1;u.ghost=.12;move(u,f.x-p.x-side*44,f.y-p.y+2,.085,8);u.face=side;swing(u,.13);after(.06,()=>{if(see())add('sheet',{p:'fx/slash',n:7,cw:512,ch:384,x:f.x,y:f.y-f.z-f.h*.45,w:150,d:.2,flip:side<0,rot:(R()-.5)*.9,fb:'hit'});deal(f,1/n,i===n-1);f.vx+=side*70/f.m;if(f.m===1)f.vz=Math.max(f.vz,90);if(i>=n-2)status(f,el,L-lg(2))})});after((.16+n*.105)*q,()=>{u.face=1});home((.24+n*.105)*q,.24)}
 else if(kd==='wide'){ // 땅을 치면 앞으로 번져 나간다
  swing(u,.5);u.sq=.25;after(.12,()=>move(u,24,0,.2,34));const x0=W*.665,n=3,gp=W*.12;for(let i=0;i<n;i++)after(.13*i*q,()=>{const xx=x0+i*gp,yy=H*PY(.72+(i%2)*.13);zone(xx,yy+6,W*.2,PRE[el]*q+HIT[el]+.1);storm(el,xx,yy,.86,{q,do(){foes.forEach(f=>{if(f.hp>0&&Math.abs(f.x-xx)<W*.07&&(f.sk||0)!==u.sn){f.sk=u.sn;deal(f,1);status(f,el,L-lg(1.5))}});if(i===n-1)foes.forEach(f=>{if(f.hp>0&&f.x<W&&f.sk!==u.sn){f.sk=u.sn;deal(f,1);status(f,el,L-lg(1.5))}})}})});u.sn=(G.sn=(G.sn||0)+1);home(.55*q,.25)}
 else if(kd==='boss'){ // 달려들어 갑옷을 찢고 마지막 일격
  zone(m.x,m.y+6,m.w*1.35,PRE[el]*q+HIT[el]+.1);move(u,m.x-p.x-m.w*.5-24,m.y-p.y,.2,30);for(let i=0;i<3;i++)after((.24+i*.13)*q,()=>{swing(u,.13);if(see())add('sheet',{p:'fx/claw',n:7,cw:512,ch:384,x:m.x-6,y:m.y-m.z-m.h*.5,w:m.boss?190:130,d:.2,rot:i*.5-.4,flip:i%2,fb:'hit'});if(m.hp>0){deal(m,.13);m.vx+=26/m.m}});after(.62*q,()=>{m.weak=N.kn(S(),id).b>2?5:3.5;m.hitw=.5;if(see())txt.push({x:m.x,y:m.y-m.h-8,s:'방어 약화',c:2,t:-.25})});storm(el,m.x,m.y,1.1,{q,do(){if(m.hp>0){deal(m,.61,1);status(m,el,L)}}});home(1.05*q,.3)}
 else if(kd==='gold'){swing(u,.45);const tx=ts.reduce((a,f)=>a+f.x,0)/ts.length,ty=ts.reduce((a,f)=>a+f.y,0)/ts.length;zone(tx,ty+8,270,.55);if(see())add('toss',{id,x0:p.x+16,y0:p.y-50,x:tx,y:ty-24,d:.46});after(.46,()=>{if(see()){add('sheet',{p:'fx/shock',n:8,cw:768,ch:256,x:tx,y:ty+10,w:250,d:.4,an:1});shake=.18;for(let i=0;i<16;i++)coins({x:tx,y:ty,z:0,h:30},1)}ts.forEach(f=>{deal(f,1);push(f,60,240,.3)});S().gold=ladd(S().gold,N.mobGold(G.farmS)+lg(N.kn(S(),id)&&S().units[id].f>=2?14:9)+N.goldMul(S(),st));emit('sfx','coins')});after(.6,()=>u.busy=0)}
 else{swing(u,.5);u.hop=.5;after(.18,()=>{ups.forEach((a,i)=>a&&after(i*.05,()=>{a.buff=5;a.bel=el;a.hop=.36;const c=at(a);zone(c.x,c.y+8,SZ[1]*q0()*1.5,.7,0);say({x:c.x,y:c.y,z:0,h:SZ[1]*q0()*.8},'공격 +40%')}))});storm(el,m.x,m.y,.85,{q,do(){ts.slice(0,3).forEach(f=>{deal(f,1);status(f,el,L-lg(2))})}});after(.7,()=>u.busy=0)}
 return true}
G.cast=i=>{const u=ups[i];if(!u||u.sk>0||u.busy>0||full)return false;const k=N.KIND[BY[u.id].kind];if(!skill(u,k.sk))return false;u.sk=N.cdOf(u.id);emit('cast',i);return true};
function serve(){if(full||S().gauge<1||!alive().length)return false;S().gauge=0;emit('task',1,1);full={t:0,i:-1,list:ups.filter(Boolean),gap:S().opt.brief?.35:.72};turn();hr.full=0;hr.t=-1;if(see()){emit('sfx','full');emit('full')}return true}G.serve=serve;
/* 한 걸음 */
function step(dt){if(stop>0&&see()){stop-=dt;return}G.T+=dt;const s=S();turnStep(dt);
 for(let i=0;i<later.length;i++)if(later[i].t<=G.T)later.splice(i--,1)[0].f();
 if(G.phase==='rest'){phaseT-=dt;phys(dt);if(phaseT<=0&&!G.hold)begin();return}
 st=N.stats(s,G.deck());
 if(crowd())queue=0;if(queue>0&&(spawnT-=dt)<=0){foes.push(mk(G.phase==='boss'));queue--;spawnT=N.areaTrait(G.farmS)==='swarm'?.3:.5}
 phys(dt);const ready=crowd()?foes.length>0:foes.some(f=>f.boss&&f.x<=f.to+2);foes=foes.filter(f=>f.hp>0);
 heroStep(dt);
 for(const u of ups)if(u){if(u.t>=0&&(u.t+=dt)>u.d)u.t=-1;if(u.busy>0){u.busy-=dt;if(u.busy<=0){u.px=u.py=u.z=0;u.mv=null;u.face=1}}if(u.buff>0)u.buff-=dt;if(u.sk>0)u.sk-=dt*(1+(st.spd-1)*.3);if(!(u.busy>0)&&(u.cd-=dt)<=0&&!strike(u))u.cd=0;if(s.opt.sk&&u.sk<=0&&!full&&!(u.busy>0)&&(G.phase!=='boss'||ready)&&!ups.some(o=>o&&o!==u&&o.busy>.7))G.cast(u.i)}
 if(full){full.t+=dt;const i=Math.floor(full.t/full.gap);while(full&&full.i<i){full.i++;if(full.i>=full.list.length){full=null;break}const u=full.list[full.i];u.busy=0;u.px=u.py=0;skill(u,C.full*(s.units[u.id].f>=3?1.6:1),.62)}}
 else s.gauge=Math.min(1,s.gauge+dt/C.gauge*st.gauge);
 if(s.opt.auto&&s.gauge>=1&&(G.phase!=='boss'||ready))serve();
 if(G.dun)dunStep(dt,ready);
 if(G.phase==='boss'&&ready&&foes.length){G.bossT-=dt;if(G.bossT<=0)lose()}
 if(G.dun){if(crowd()?G.dun.bag===0:0){G.dun.hp=1;dunEnd(false)}else if(crowd()?G.dun.out>=G.dun.n&&!foes.some(f=>f.hp>0):!queue&&!foes.some(f=>f.main))dunEnd(true)}else if(!foes.length&&!queue&&G.phase!=='rest')clear();
 if(s.farm&&s.opt.push&&!G.dun){tryT-=dt;if(tryT<=0){tryT=6;const d=s.opt.sw&&s.deck[1].some(Boolean)?s.deck[1]:s.deck[0];if(N.dps(s,s.stage,d)+lg(C.bossTime*.9)>=N.bossHp(s.stage))challenge()}}
 if(see()){const r=dt/G.speed();if(guest){guest.x-=28*r;guest.b+=r;if(guest.x<-70)guest=null}else if((guestT-=r)<=0){guestT=300+R()*180;const k=ok(im('fx/guest'))?Math.floor(R()*3):[28,16,1][Math.floor(R()*3)];guest={k,x:W+40,y:H*.5,b:0}}}}
G.step=step;G.guestSoon=()=>guestT=0;
function phys(dt){for(const f of foes.concat(dec2)){if(f.vz||f.z>0){f.vz-=1250*dt;f.z+=f.vz*dt;f.rot+=f.vr*dt;if(f.z<=0){f.z=0;if(f.hp>0){if(f.vz<-260&&see())add('sheet',{p:'fx/dust',n:8,cw:256,ch:192,x:f.x,y:f.y+6,w:f.w*1.3,d:.3,an:1});f.vz=f.vz<-330?-f.vz*.28:0;f.vr*=.3;if(!f.vz){f.rot=0;f.vr=0;f.sq=.14}}else f.vz=0}}
  f.x+=f.vx*dt;f.vx*=Math.pow(.02,dt);if(f.hp>0){if(f.x>W*.97&&f.x<W+5&&f.vx>0)f.vx=0;if(f.stun>0)f.stun-=dt;else if(f.z<=0&&f.x>f.to)f.x=Math.max(f.to,f.x-f.v*dt*(f.slow>0?1-f.slv:1));if((f.atk-=dt*(f.slow>0?1-f.slv:1))<0)f.atk=1.6+R();if(f.weak>0)f.weak-=dt;if(f.slow>0)f.slow-=dt}else f.dead+=dt;if(f.hit>0)f.hit-=dt;if(f.sq>0)f.sq-=dt;for(const e in f.el)if(f.el[e]>0){f.el[e]-=dt;if(e==='ice')f.el.iceT+=dt}}
 dec2=dec2.filter(f=>f.dead<.42);
 for(const u of ups)if(u){if(u.mv){const m=u.mv;m.t+=dt;const q=Math.min(1,m.t/m.d),e=1-Math.pow(1-q,m.ease);u.px=m.x0+(m.x1-m.x0)*e;u.py=m.y0+(m.y1-m.y0)*e;u.z=Math.sin(Math.PI*Math.min(1,m.arc>100?Math.pow(q,.72):q))*m.arc;if(q>=1){u.mv=null;u.z=0}}if(u.sq>0)u.sq-=dt;if(u.hop>0)u.hop-=dt;if(u.ghost>0)u.ghost-=dt}}
function clear(){const s=G.farmS,s0=S();if(s0.farm){G.phase='rest';phaseT=.15;return}const b=N.isBoss(s);if(b){s0.bosses++;emit('serve',hostOf(s),G.deck().slice(),null)}s0.stage++;G.phase='rest';phaseT=b?.9:.5;const nw=s0.stage>s0.best;if(nw)s0.best=s0.stage;emit('clear',s,b,nw)}
function lose(){if(G.dun){const m=foes.find(f=>f.main);G.dun.hp=G.dun.k==='gold'?G.dun.pr:m?Math.max(0,m.hp):0;G.dun.late=1;return dunEnd(G.dun.k==='king'||G.dun.k==='food')}const f=foes[0],left=Math.max(1,Math.ceil(f.hp*100)),s=S();foes=[];later=[];shots=[];full=null;s.farm=true;tryT=20;G.phase='rest';phaseT=.6;ups.forEach(u=>u&&(u.busy=u.px=u.py=u.z=0,u.mv=null));darkTo=0;emit('lose',left)}
const challenge=G.challenge=()=>{const s=S();if(!s.farm)return;s.farm=false;foes=[];later=[];shots=[];full=null;ups.forEach(u=>u&&(u.busy=u.px=u.py=u.z=0,u.mv=null));begin();emit('head')};
G.tap=(x,y)=>{x*=W;y*=H;who='tap';if(guest&&Math.abs(x-guest.x)<50&&Math.abs(y-guest.y+34)<56){const p=guest;guest=null;for(let i=0;i<14;i++)coins({x:p.x,y:p.y,z:0,h:50},1);emit('guest');return}if(G.phase==='rest'||!st)return;if(G.dun&&DM[G.dun.k]){const v=dunTap(x,y);if(v!==null)return v}const f=alive().sort((a,b)=>Math.hypot(a.x-x,a.y-a.h/2-y)-Math.hypot(b.x-x,b.y-b.h/2-y))[0];if(!f)return;const u=ups.find(Boolean),d=G.dun;S().gauge=Math.min(1,S().gauge+.003);hurt(f,N.hit(S(),u.id,u.i,st)+lg(d?.7:.35),false,{spark:1,tap:true});f.vx+=20/f.m;return true};
/* 그리기 */
// 칸 배치는 그림 비율로 알아낸다(한 줄이든 여러 줄이든)
const gridOf=(i,n,cw,ch)=>{if(i.gn===n)return i.gc;let b=1,bd=9;for(let c=1;c<=n;c++){const d=Math.abs(Math.log(i.naturalWidth/c/(i.naturalHeight/Math.ceil(n/c))/(cw/ch)));if(d<bd-.001){bd=d;b=c}}i.gn=n;return i.gc=b};
function frame9(i,n,cw,ch,k,x,y,w,h,o={}){if(!ok(i))return;const cols=o.c||gridOf(i,n,cw,ch),rw=i.naturalWidth/cols,rh=i.naturalHeight/Math.ceil((o.n||n)/cols);g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(o.flip)g.scale(-1,1);if(o.a!==undefined)g.globalAlpha=o.a;if(i.fr){const q=i.fr[k];if(q)g.drawImage(i,q[0],q[1],q[2],q[3],-w/2+q[4]*w,-h*(o.an??.5)+q[5]*h,q[6]*w,q[7]*h)}else g.drawImage(i,(k%cols)*rw,Math.floor(k/cols)*rh,rw,rh,-w/2,-h*(o.an??.5),w,h);g.restore()}
G.fr9=(c,i,n,cw,ch,k,x,y,w,h,an=.5)=>{const g0=g;g=c;try{frame9(i,n,cw,ch,k,x,y,w,h,{an})}finally{g=g0}};
const shadow=(x,y,w,z)=>{const k=1/(1+z/90);g.fillStyle='rgba(20,8,0,'+.24*k+')';g.beginPath();g.ellipse(x,y-1,w*.42*k,w*.12*k,0,0,7);g.fill()};
const AU=['#fff0','#6fb5ff','#c07bff','#ffc23a','#ff5a4a'];
let box=null;try{new ResizeObserver(()=>box=null).observe(cv)}catch{}addEventListener('resize',()=>box=null);
function paint(dt){const r=box||(box=cv.getBoundingClientRect()),d=Math.min(G.dpr,devicePixelRatio||1),pw=Math.round(r.width*d),ph=Math.round(r.height*d);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}const K=pw/W;H=ph/K;const sp=G.speed(),vd=stop>0?0:dt*sp;
 let ox=0,oy=0;if(shake>0){shake-=dt;const a=Math.min(1,shake*4)*7;ox=Math.sin(G.T*90)*a;oy=Math.cos(G.T*77)*a*.6}g.setTransform(K,0,0,K,ox*K,oy*K);
 const D0=G.dun||G.hold,bg=im(D0?.k?(D0.map||'d/'+DM[D0.k].map):'map/'+mapOf(D0?.h?(D0.h-1)*10+1:cur()));if(ok(bg)){const key=bg.src.length+bg.src.slice(-24)+pw+'x'+ph;if(floorK!==key){const z=Math.max(W/bg.naturalWidth,H/bg.naturalHeight)*1.05,bw=bg.naturalWidth*z,m=9*K;floor=pc(pw+m*2,ph+m*2);const x=floor.getContext('2d',{alpha:false});x.setTransform(K,0,0,K,m,m);x.fillStyle='#caa55f';x.fillRect(-9,-9,W+18,H+18);x.drawImage(bg,(W-bw)/2,-6,bw,bg.naturalHeight*z);floorK=key}g.setTransform(1,0,0,1,0,0);g.drawImage(floor,Math.round((ox-9)*K),Math.round((oy-9)*K));g.setTransform(K,0,0,K,ox*K,oy*K)}else{g.fillStyle='#caa55f';g.fillRect(-9,-9,W+18,H+18)}
 dark+=(darkTo-dark)*Math.min(1,vd*9);if(dark>.01){g.fillStyle='rgba(16,10,36,'+dark+')';g.fillRect(-9,-9,W+18,H+18)}
 for(const m of dec){m.t+=vd;if(m.ar){const q=Math.min(1,m.t/m.d),s=m.w*(1.12-.12*Math.min(1,q*4));frame9(im('fx/aura'),6,384,192,m.row*6+Math.floor(m.t*14)%6,m.x,m.y,s,s*.46,{c:6,n:18,a:Math.min(1,q*6)*Math.min(1,(1-q)*4)});continue}const q=m.t/m.d,k=q<.05?0:q<.1?1:q<.6?2:q<.75?3:q<.88?4:5,big=m.p==='fx/crack';frame9(im(m.p),6,big?768:512,big?256:192,k,m.x,m.y+4,m.w,m.w*(big?256/768:192/512),{an:.88,a:Math.min(1,(1-q)*3)})}dec=dec.filter(m=>m.t<m.d);
 for(const u of ups)if(u){const s=S().units[u.id],p=at(u),z=SZ[s.f]*q0(),x=p.x+u.px,y=p.y+u.py,au=im('fx/aura'),lv=s.s>=30?2:s.s>=20?1:s.s>=10?0:-1;if(lv>=0&&ok(au))frame9(au,6,384,192,lv*6+Math.floor(G.T*9)%6,x,y+8,z*1.45,z*.72,{a:.95,c:6,n:18});else{const gr=BY[u.id].g;if(gr>=2){g.save();g.globalAlpha=.42+.14*Math.sin(G.T*4+u.i);g.drawImage(aura(gr),x-z*.62,y-z*.62*.28,z*1.24,z*1.24*.28);g.restore()}}
  if(u.buff>0)frame9(im('fx/'+(u.bel||'holy')+'_body'),8,256,256,Math.floor(G.T*14)%8,x,y-z*.42,z*1.15,z*1.15,{a:.75})}
 dunUnder();if(hr.on&&hr.tw>.12){const z=tall()?210:176*q0(),lf=G.dun?.chg>0?G.dun.chg:hr.tn;frame9(im('fx/aura'),6,384,192,12+Math.floor(G.T*14)%6,W*HP[0],H*PY(HP[1])+4,z,z*.5,{c:6,n:18,a:Math.min(1,lf*2)*(lf<1.5?.65+.35*Math.sin(lf*18):1)})}const L=[[hr.t>=0||hr.full>=0?H*2:H*PY(HP[1]),hr,3]];for(const u of ups)if(u)L.push([H*PY(POS[u.i][1])+u.py,u,0]);for(const f of foes.concat(dec2))L.push([f.y,f,1]);if(guest)L.push([guest.y,guest,2]);L.sort((a,b)=>a[0]-b[0]);
 for(const [y,o,e] of L){if(e===3)heroD(H*PY(HP[1]));else if(e===2){const s=ok(im('fx/guest')),i=s?im('fx/guest'):im('b/'+o.k);if(!ok(i))continue;const h=72*q0(),w=s?h:h*i.naturalWidth/i.naturalHeight,b=Math.abs(Math.sin(o.b*5))*5;shadow(o.x,y,w,b);g.save();g.drawImage(aura(3),o.x-w*.8,y-h*1.3-b,w*1.6,h*1.7);s?g.drawImage(i,...G.cell(i,3,o.k),o.x-w/2,y-h-b,w,h):g.drawImage(i,o.x-w/2,y-h-b,w,h);g.restore()}
  else if(e){foe(o,y,vd);}else unit(o,y)}
 for(const s of shots){s.t+=vd;const q=Math.min(1,s.t/s.d),tx=s.f.x,ty=s.f.y-s.f.z-s.f.h*.45;frame9(im('fx/'+s.el),32,256,256,Math.floor(q*7.9),s.x+(tx-s.x)*q,s.y+(ty-s.y)*q,58,58,{rot:Math.atan2(ty-s.y,tx-s.x)});if(q>=1){s.go();s.x=null}}shots=shots.filter(s=>s.x!==null);
 dunOver();for(const p of parts){p.t+=vd;if(p.t<0)continue;p.vz-=900*vd;p.x+=p.vx*vd;p.z+=p.vz*vd;if(p.z<0){p.z=0;p.vz=p.vz<-90?-p.vz*.45:0;p.vx*=.6}const q=Math.max(0,(p.t-p.l*.62)/(p.l*.38)),x=p.x+(44-p.x)*q*q,yy=(p.y-p.z)*(1-q*q)-10*q*q,c=im('fx/coins');ok(c)?frame9(c,8,128,128,Math.floor(p.t*18+p.l*9)%8,x,yy-8,19,19):frame9(im('fx/coin'),8,128,128,3,x,yy-8,22,22)}parts=parts.filter(p=>p.t<p.l);
 for(const f of fx){f.t+=vd;if(f.t<0)continue;const q=Math.min(.999,f.t/f.d);
  if(f.k==='sheet'){const i=im(f.p);if(ok(i)){const h=f.h||f.w*f.ch/f.cw;if(f.lit){g.save();g.globalCompositeOperation='lighter'}frame9(i,f.n,f.cw,f.ch,(f.from||0)+Math.floor(q*(f.n-(f.from||0))),f.x,f.y,f.w,h,{rot:f.rot,flip:f.flip,an:f.an,a:f.fade&&q>1-f.fade?(1-q)/f.fade:1});if(f.lit)g.restore()}else if(f.fb==='hit')frame9(im('fx/fire'),32,256,256,8+Math.floor(q*11),f.x,f.y,f.w*.6,f.w*.6)}
  else if(f.k==='yori'){ // 요리몬 기술 그림. 날아갈 때는 잔상과 늘어짐, 닿는 순간에는 번쩍임과 튕김으로 '그림'이 아니라 '타격'으로 보이게 한다
    const t=f.t,T=f.T,a=t-T,w=f.w,fade=q>.84?(1-q)/.16:1,F=(k,x,y,sx,sy,o)=>frame9(f.i,8,432,432,k,x,y,w*sx,w*sy,{c:4,...o}),lit=(fn)=>{g.save();g.globalCompositeOperation='lighter';fn();g.restore()};
    if(f.kd==='f'){
     if(a<0){const p=t/T,k=Math.min(2,Math.floor(p*3)),r=p*3-k,pop=r<.3?Math.sin(r/.3*Math.PI)*.12:0;F(k,f.x,f.y,1+pop*.5,.8+.2*Math.min(1,r*3)+pop,{an:.93})}
     else{const e1=a<.18?Math.sin(a/.18*Math.PI):0,k=a<.18?3:a<.38?4+Math.floor((a-.18)/.1)%2:6+Math.min(1,Math.floor((a-.38)/.12)),up=k>=6?(a-.38)*40:0;
      if(a<.11)lit(()=>F(3,f.x,f.y,1.16+e1*.3,1.16-e1*.1,{an:.93,a:.6*(1-a/.11)}));
      F(k,f.x,f.y-up,1+e1*.3,1-e1*.16,{an:.93,a:fade})}}
    else if(a<0){const p=t/T,ty=f.y-w*.3,at2=u=>{const e2=u*u*(3-2*u)*.45+u*u*.55;return[f.x0+(f.x-f.x0)*e2,f.y0+(ty-f.y0)*e2-Math.sin(u*Math.PI)*(f.kd==='b'?0:22)]},k=Math.floor(t*14)%4,rot=f.kd==='d'?Math.atan2(ty-f.y0,f.x-f.x0)-f.ra:0,grow=.62+.16*Math.min(1,p*2.5);
     lit(()=>{for(let n=3;n>0;n--){const[u,v]=at2(Math.max(0,p-n*.055));F((k+4-n)%4,u,v,grow*1.1,grow*.9,{rot,a:.2-n*.045})}});
     const[x,y]=at2(p);F(k,x,y,grow*1.12,grow*.9,{rot})}
    else{const ty=f.y-w*.3,e1=a<.2?Math.sin(a/.2*Math.PI):0,k=a<.06?4:a<.27?5:6+Math.min(1,Math.floor((a-.27)/.15)),up=k>=6?(a-.27)*34:0,s=k===4?.8:.86+e1*.32;
     if(a>=.06&&a<.16)lit(()=>F(5,f.x,ty,s*1.22,s*1.22,{a:.65*(1-(a-.06)/.1)}));
     F(k,f.x,ty-up,s,s,{a:fade})}}
   else if(f.k==='old')frame9(im('fx/'+f.el),32,256,256,8+Math.floor(q*13),f.x,f.y,f.z,f.z);
  else if(f.k==='bolt'){const a=f.a,b=f.b,ax=a.x,ay=a.y-a.z-a.h*.5,bx=b.x,by=b.y-b.z-b.h*.5,dd=Math.hypot(bx-ax,by-ay),i=im('fx/lightning');frame9(i,32,256,256,Math.floor(q*8),(ax+bx)/2,(ay+by)/2,dd+40,56,{rot:Math.atan2(by-ay,bx-ax)})}
  else if(f.k==='toss'){const i=im('u/'+f.id),x=f.x0+(f.x-f.x0)*q,y=f.y0+(f.y-f.y0)*q-Math.sin(q*Math.PI)*92;if(ok(i)){g.save();g.translate(x,y);g.rotate(q*9);g.drawImage(i,...U.sig,-42,-42,84,84);g.restore()}}}
 fx=fx.filter(f=>f.t<f.d);
 for(const t of txt){t.t+=dt*1.2;if(t.t<0)continue;const q=t.t/.62,z=t.b?25:t.c===2?15:t.c?19:15,pop=q<.16?1.5-q*3.1:1,c=word(t,z,K),w=c.width*c.k*pop,h=c.height*c.k*pop,y=Math.max(tall()?150:G.phase==='boss'?84:62,t.y-q*26);g.globalAlpha=q>.7?Math.max(0,(1-q)/.3):1;g.drawImage(c,t.x-w/2,y-z*.36*pop-h/2,w,h)}g.globalAlpha=1;txt=txt.filter(t=>t.t<.62);
 if(flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(.75,flash)+')';g.fillRect(-9,-9,W+18,H+18);flash-=dt*4.5}
 if(fade>0){fade-=dt*2.2;g.fillStyle='rgba(43,23,16,'+Math.max(0,fade)+')';g.fillRect(-9,-9,W+18,H+18)}}
G.paint=paint;
function foe(o,y,vd){const K=cv.width/W,w=im(o.img);if(!ok(w))return;o.b+=vd;const stun=o.stun>0,walk=!stun&&(o.x>o.to||o.bag)&&o.z<=0,a=!stun&&o.atk>1.35&&!walk?Math.sin((1.6-Math.min(1.6,o.atk))*12.5):0,bob=walk?Math.abs(Math.sin(o.b*9))*6:stun?0:Math.sin(o.b*3)*1.5,zap=o.el.lightning>0,ice=o.el.ice>0,sq=(o.hit>0?.1:0)+(o.sq>0?o.sq*1.6:0),x=o.x+(zap?Math.sin(G.T*95)*3.2:0)-Math.max(0,a)*12+(o.hit>0?4:0),yy=y-Math.max(0,bob)-o.z,dq=o.hp<=0?o.dead/.42:0;
 shadow(o.x,y,o.w,o.z);g.save();g.translate(x,yy-o.h/2);g.rotate(o.rot+(walk?Math.sin(o.b*9)*.06:0)+(o.el.nature>0?Math.sin(G.T*20)*.03:0));g.scale((o.bag?-1:1)*(1+sq)*(1-dq*.35),(1-sq)*(1-dq*.35));if(dq>.55)g.globalAlpha=1-(dq-.55)/.45;
 const dr=()=>o.sw?g.drawImage(w,o.sx,o.sy,o.sw,o.sh,-o.w/2,-o.h/2,o.w,o.h):g.drawImage(w,-o.w/2,-o.h/2,o.w,o.h);
 const tn=ice?'ice':o.el.fire>0?'fire':zap&&Math.floor(G.T*22)%3===0?'zap':o.weak>0?'weak':'';if(tn)g.drawImage(tint(w,o,tn,K),-o.w/2,-o.h/2,o.w,o.h);else dr();if(o.hit>.08){g.globalCompositeOperation='lighter';g.globalAlpha=.45;dr()}g.restore();
 for(const e in o.el)if(o.el[e]>0&&e!=='iceT'&&o.hp>0){const i=im('fx/'+e+'_body');if(ok(i)){const k=e==='ice'?Math.min(7,o.el.ice>.35?Math.min(4,Math.floor(o.el.iceT*16)):5+Math.floor((.35-o.el.ice)/.12)):Math.floor(G.T*14+o.b)%8,z=Math.max(o.w,o.h)*1.22;frame9(i,8,256,256,k,o.x,y-o.z-o.h*.48,z,z,{a:Math.min(1,o.el[e]*4)})}else if(e==='fire'||e==='nature'||e==='water'||e==='magic')frame9(im('fx/'+e),32,256,256,24+Math.floor(G.T*12)%5,o.x,y-o.z-o.h*.3,o.w*1.1,o.w*1.1,{a:.8})}
 if(o.hp<=0&&o.dead>.24&&!o.pp){o.pp=1;add('sheet',{p:'fx/pop',n:6,cw:128,ch:128,x:o.x,y:y-o.z-o.h*.5,w:o.boss?210:96,d:.34})}
 if(!o.boss&&o.hp>0&&o.hp<1){g.fillStyle='#2a130ac0';g.fillRect(o.x-19,yy-o.h-9,38,6);g.fillStyle='#ff6a4a';g.fillRect(o.x-18,yy-o.h-8,36*Math.max(0,o.hp),4)}}
function unit(u,y){const p=at(u),s=S().units[u.id],f=s.f,z=SZ[f]*q0(),M=A.m[u.id],i=spr(u.id,f),x=p.x+u.px,h=(u.hop>0?Math.sin(u.hop/.5*Math.PI)*18:0)+u.z,b=Math.sin(G.T*3.2+u.i)*.018,sq=u.sq>0?Math.sin(u.sq*14)*.16:0;shadow(x,y,z,h);if(!i)return;
 const one=(X,Y,al)=>{g.save();g.globalAlpha=al;g.translate(X,Y-h+z*(M.b[f-1]+.022));if(u.face<0)g.scale(-1,1);g.scale(1+sq-b,1-sq+b);if(u.t>=0&&M.x&&M.x[f-1]){const k=u.t/u.d,w=k<.35?-k/.35:k<.55?-1+(k-.35)/.2*2.3:1.3*(1-(k-.55)/.45);g.translate(w*z*.13,0);g.rotate(w*.13);g.scale(1+w*.07,1-w*.05);g.drawImage(i,0,0,320,320,-z/2,-z,z,z)}else if(u.t>=0){const c=U.m[f-1],n=M.m[f-1][0],k=cellAt(n,u.t/u.d),q=M.f[f-1];// 뒤집어 담은 칸은 맞춤 값도 좌우를 바꾼다
   const mir=q[3]===1||(Array.isArray(q[3])&&q[3].includes(k)),X0=mir?z/2-q[1]/100*z-z*q[0]:-z/2+q[1]/100*z;g.drawImage(i,320+k*c[2],0,c[2],c[2],X0,-z+q[2]/100*z,z*q[0],z*q[0])}else g.drawImage(i,0,0,320,320,-z/2,-z,z,z);g.restore()};
 if(u.ghost>0){u.gh.push([x,y]);if(u.gh.length>5)u.gh.shift();u.gh.forEach((q,j)=>one(q[0],q[1],.1+j*.07))}else if(u.gh.length)u.gh.shift();one(x,y,1)}
G.speed=()=>S().opt.spd;
})();
