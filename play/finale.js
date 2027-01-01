// The great skill of a six or seven star yorimon. One row is one of them: name and drawn sheet.
// The picture is the thing that makes it that yorimon: its lance, its pan, its bull. It leaves the caster, runs the road and strikes whom it passes.
window.finale=(()=>{
 const rows={
  76:['해일룡 강습','#7fd4ff'],
  78:['천겹 성벽','#ffd470'],
  80:['먹물 심연','#d59bff'],
  81:['용암 집게','#ff8a5c'],
  82:['홍익 난무','#ff7d72'],
  83:['산맥 돌파','#ff9a62'],
  84:['삼지창 격류','#7ff0ea'],
  85:['그믐 표창','#cfa6ff'],
  86:['황야의 대포','#ffc05c'],
  87:['화산 분화','#ff9150'],
  88:['쌍철 낙뢰','#cbb0ff'],
  89:['비취 송곳니','#9cf58a'],
  90:['가시 숲','#c4f07a'],
  77:['백파 십자섬','#9fe4ff'],
  79:['거신의 철권','#ffb066'],
  91:['황금뿔 대지진','#ffc14a'],
  92:['불사조의 심판','#ff7a3d'],
  93:['심연의 촉수','#6fd6ff'],
  94:['홍련 장미 폭풍','#ff6f86'],
  95:['성창 강림','#ffe9a0'],
  96:['구절룡 승천','#ffd75a'],
  97:['불수레 돌격','#ffae42'],
  98:['귀왕의 화염','#ff6a48'],
  99:['태양신의 포효','#ffd24a'],
  100:['해룡 뇌격','#7fe8ff'],
  101:['빙하 대붕괴','#a9ecff'],
  102:['천년 숲의 돌진','#b8f07a'],
  103:['흑염 봉황참','#ffc24d'],
  104:['숯불 천뢰','#ffe25a'],
  105:['빙하 대돌진','#bfe9ff'],
  106:['갈비뼈 대지진','#ffb45c'],
  107:['네 낫의 일섬','#c9f56a'],
  108:['꿀손 대강타','#ffc93c'],
  109:['심해의 이빨','#58d8e6'],
  110:['흑장 유성권','#c68bff'],
  111:['삼두 뇌격','#ffd84a'],
  112:['고추엄니 돌격','#ff7a3a'],
  113:['황금뿔 산사태','#ffc860'],
  114:['진주 해일','#8fd8ff'],
  115:['캐러멜 해일','#ffb84a'],
  116:['천년삼 뿌리진','#c9f56a'],
  117:['캐비아 창격','#58d8e6'],
  118:['과일 화채 폭우','#ff9ad0'],
  119:['대파 화염도','#ff7a3a'],
  120:['금빛 약탕 공양','#ffd75a'],
  121:['초콜릿 아리아','#ff6a9a'],
  66:['금물결 꼬리치기','#7fd4ff'],
  41:['크랩 기사 대집게','#ff8a5c'],
  61:['텐동 연발포','#ffae42'],
  62:['오징어 대포','#cfa6ff'],
  63:['간장 집게 강습','#c9a26a'],
  64:['포자 산탄','#d59bff'],
  67:['타코 금빛 선풍','#ffe07a'],
  69:['소시지 장갑 포격','#ffae42'],
  70:['노른자 철갑 돌파','#ffe25a'],
  71:['무스비 철권','#ffb066'],
  72:['면발 독침','#ffe25a'],
  73:['퐁듀 대마법','#ffe07a'],
  74:['규카츠 황소 뿔','#ff8a5c'],
  75:['칠리 쌍포','#ff6a48'],
  1:['황금창 일섬','#ffb84a'],
  2:['구미 양파 환영','#d59bff'],
  3:['김 그림자 표창','#9cf58a'],
  4:['연어 삼지창','#7fd4ff'],
  5:['회오리 나선창','#ffc05c'],
  6:['감튀 일제사격','#ffae42'],
  7:['버터 뿔 돌진','#ffe07a'],
  8:['팝콘 포효','#fff0a0'],
  9:['불고추 발도','#ff6a48'],
  10:['버섯꼬치 화염진','#ff9150'],
  11:['토마토 방패 강타','#ff7d72'],
  12:['노른자 팬 강타','#ffe25a'],
  14:['불꼬치 부적','#ff8a5c'],
  15:['닭다리 대망치','#ffb066'],
  16:['문어 소시지 난타','#7ff0ea'],
  17:['포크 대관통','#ff9a62'],
  18:['새우 비룡승천','#ffae42'],
  65:['덩굴 칼춤','#9cf58a'],
  68:['달꽃 칼날','#cfa6ff'],
  19:['오징어링 결계','#cfa6ff'],
  20:['파도 집게','#7fd4ff'],
  21:['주먹밥 철권','#ffb066'],
  22:['갈릭 성검','#ffe9a0'],
  23:['꼬불면 낙뢰','#ffe25a'],
  24:['백호 연어 할퀴기','#9fe4ff'],
  25:['흑김 이무기','#b48cff'],
  26:['고추룡 화염숨','#ff6a48'],
  56:['톱니 피자 원반','#ff8a5c'],
  27:['탕후루 수정탄','#ff9ad0'],
  28:['버섯 거인의 발','#ffc860'],
  29:['육포 불채찍','#ff6a48'],
  30:['토스트 대폭아','#ffd75a'],
  32:['금빛말이 방울','#ffe07a'],
  33:['태양 오므라이스','#ffb84a'],
  34:['새우버거 집게','#7fd4ff'],
  35:['치즈버거 로켓권','#ffc05c'],
  36:['콘치즈 잎새칼','#c4f07a'],
  37:['치즈독침','#ffe07a'],
  38:['강정 불새 깃','#ff8a5c'],
  39:['소떡 대회전','#ff7d72'],
  40:['먹물 심해','#b48cff'],
  42:['파도창 관통','#7fd4ff'],
  43:['갈릭새우 해일','#7ff0ea'],
  44:['버섯갈기 지진','#ffc860'],
  45:['미트볼 유성권','#ff8a5c'],
  47:['양파깃 밤의 소용돌이','#cfa6ff'],
  48:['고로케 구르기','#ffc05c'],
  49:['콘도그 전차포','#ffe25a'],
  50:['칠리 꼬리 채찍','#ff6a48'],
  51:['보라날개 철판풍','#cfa6ff'],
  52:['홍련 떡 지네','#ff6a48'],
  53:['황금날개 축복','#ffe9a0'],
  54:['분홍 먹물 탄','#ff9ad0'],
  55:['송이 방패 진격','#ffc860'],
  13:['치즈 송곳니','#ffd75a'],
  31:['오색 김밥 승천','#b8f07a'],
  46:['당근뿔 돌진','#ffb84a'],
  57:['뇌전 면룡파','#8fd8ff'],
  58:['황금뿔 지진','#ffc14a'],
  59:['홍염 이빨','#ff7a4a'],
  60:['구미호 불꽃','#ffb27a']
 };
 // 길 위에서 움직이는 법. 그림(art/fx/road/<번호>.webp)은 그 요리몬의 물건이나 분신 하나이고 오른쪽을 본다.
 //  d 각도: 창, 화살, 불덩이. 날 끝(그림에서 가리키는 각도)을 가는 쪽으로 돌려 꿰고 지나간다
 //  s: 구르는 것과 도는 날     b: 짐승과 물결. 가는 쪽을 보고 달린다     f: 위에서 내리찍거나 길에서 솟는다
 const how={};
 for(const [k,ids] of Object.entries({
  d:'1:-22 2 47 48 4:-30 6:-8 7:-14 8 9:-48 10:-38 11 14:-28 17:-24 18:-35 19 21:-4 22:-22 23:42 24:42 26:-14 27:-14 31 33 35 36 38 39:-26 41:46 42:-20 45:42 46 49:-20 54 5 61:-34 62:22 64:-22 69 70:36 71 72:-20 74 75:-16 86:-24 102 108:24 116 117 119:-34 120 121',
  s:'3 40 56 65 77 80 85 88 97 99 107 67',
  b:'13 16 20 25 29 30 34 37 43 50 51 52 53 57 58 59 60 63 66 73 76 81 82 83 89 92 93 94 95 96 98 100 103 104 105 109 111 112 113 114 115 118',
  f:'12 15 28 32 44 55 68 78 79 84 87 90 91 101 106 110'
 }))for(const v of ids.split(' ')){const [n,a]=v.split(':');how[n]=[k,(+a||0)*Math.PI/180]}
 const sheets=new Map();
 function warm(n){
  if(!rows[n]||sheets.has(n))return;
  const im=new Image();im.decoding='async';im.src='art/fx/road/'+(window.yoriSkin?yoriSkin.key(n):n)+'.webp?v=8';sheets.set(n,im);
  // 첫 스킬 순간에 그림을 풀면 화면이 멎는다. 뒤에서 풀어 그 결과를 들고 있는다
  im.decode?.().then(()=>window.createImageBitmap?createImageBitmap(im):null).then(b=>{if(!b)return;if(sheets.get(n)!==im){b.close();return}b.naturalWidth=b.width;b.naturalHeight=b.height;sheets.set(n,b);
   if(sheets.size>18){const on=new Set((typeof player==='undefined'?[]:player?.board||[]).map(u=>u&&Number(globalThis.art53?.resolve(u.id)?.slice(1))));for(const [k,v] of sheets)if(sheets.size>14&&!on.has(k)&&k!==n){sheets.delete(k);v.close?.()}}
  }).catch(()=>{});
 }
 // 판에 오른 요리몬의 그림은 첫 스킬을 쓰기 전에 받아 둔다. 늦으면 첫 스킬이 옛 효과로 나갔다(2027-01-01)
 setInterval(()=>{
  if(typeof player==='undefined'||document.hidden)return;
  for(const u of player?.board||[]){const n=u&&Number(globalThis.art53?.resolve(u.id)?.slice(1));if(n)warm(n)}
 },400);
 const ready=n=>{warm(n);return !!sheets.get(n)?.naturalWidth};
 // 맞은 자리의 빛은 그 요리몬의 색을 따른다
 const tones={};
 const tone=n=>tones[n]||(tones[n]=(()=>{const v=parseInt((rows[n]?.[1]||'#ffb84a').slice(1),16),r=v>>16,g=v>>8&255,b=v&255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo||1,h=(hi===r?(g-b)/d+6:hi===g?(b-r)/d+2:(r-g)/d+4)*60%360;return h<28||h>335?'fire':h<42?'earth':h<62?'holy':h<165?'nature':h<205?'water':h<235?'ice':'magic'})());
 const ease=u=>1-(1-u)**3,clip=u=>u<0?0:u>1?1:u;
 // 배속이 빨라도 터지고 부서지는 장면은 눈에 남을 만큼 둔다
 const tail=a=>a.tail||(a.tail=.42*Math.max(1,Math.min(2,typeof speed==='number'?speed:1)));
 const length=a=>a.chart.end+(a.kind0==='zone'?1.6:0)+tail(a)+.24;
 // 그림은 8칸(가로 4, 세로 2)이다. 솟는 것: 0~2 솟음, 3 때림, 4~5 다시 준비, 6~7 부서짐. 가는 것: 0~3 되풀이, 4 덮침, 5 터짐, 6~7 잔해.
 // 한 장짜리 옛 그림(가로세로가 같다)도 같은 시간표로 움직인다. 떴다 사라지기를 되풀이하지 않는다(대표 2026-12-31 "그냥 깜빡대기만하고").
 // t: 스킬이 나간 뒤 흐른 게임 시간(초). spark(x,y,각도,0~1): 맞은 자리
 let duskArt;
 const dusk=()=>{if(duskArt)return duskArt;const k=duskArt=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),r=g.createRadialGradient(64,64,8,64,64,64);r.addColorStop(0,'#12061e');r.addColorStop(.55,'#12061ed0');r.addColorStop(1,'#12061e00');g.fillStyle=r;g.fillRect(0,0,128,128);return k};
 // 기운: 그 요리몬 색의 빛 무리
 const auras=new Map(),aura=h=>{if(auras.has(h))return auras.get(h);const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'#ffffffcc');r.addColorStop(.3,h+'aa');r.addColorStop(.65,h+'38');r.addColorStop(1,h+'00');g.fillStyle=r;g.fillRect(0,0,128,128);auras.set(h,k);return k};
 const PULSE=.4,GAIT=new Set([25,52,59,60,83,89,92,96,105,111,112]);
 function draw(c,a,t,W,H,low,spark){
  const im=sheets.get(a.finale);if(!im?.naturalWidth)return;
  const reel=im.naturalWidth>im.naturalHeight*1.5,cw=reel?im.naturalWidth/4:im.naturalWidth,ch=reel?im.naturalHeight/2:im.naturalHeight;
  const BREAK=tail(a);let [mode,tip]=how[a.finale]||['b',0];if(reel)tip=0;
  // 크기는 두 말씀의 사이다(2027-01-01 아침 "눈에 너무 안띄어", 낮 "너무 과해졌어 적당히"). 아침 전 .5/.4/.3, 아침 .66/.55/.45
  const S=H*(a.great?.5:a.jab?.19:a.small?.32:.41)*(a.chart.runs.length>1?.88:1),{runs,hits,lead}=a.chart,sx=a.x*W/100,sy=a.y*H/100;
  const at=l=>{const [x,y]=skillRange.roadPoint(a.d,l);return [x*W/100,y*H/100]};
  const pad=.43,keep=(x,y,s)=>[Math.max(s*pad,Math.min(W-s*pad,x)),Math.max(s*pad,Math.min(H-s*pad,y))];
  // f: 몇 번째 칸, show: 아래에서부터 얼마나 솟았나(한 장짜리만)
  const put=(x,y,s,rot,flip,alpha,f=0,wide=1,tall=1,show=1)=>{
   if(alpha<=.01||show<=.01)return;c.save();c.globalAlpha=Math.min(1,alpha);c.translate(x,y);if(rot)c.rotate(rot);c.scale(flip?-wide:wide,tall);
   if(!reel)f=0;const cut=[f%4*cw,(f>>2)*ch,cw,ch*show,-s/2,-s/2+s*(1-show),s,s*show];c.drawImage(im,...cut);if(!low){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,alpha)*.42;c.drawImage(im,...cut)}c.restore()};
  // 네 발로 달리는 짐승은 0~3을 그대로 돌린다. 물결과 이빨처럼 자라는 그림은 튀어나올 때 자라고 그 뒤로는 넘실거린다
  const beat4=Math.floor(t*13),loop=!reel||mode==='s'?0:!GAIT.has(a.finale)?(t<lead?Math.min(1,Math.floor(t/lead*2)):[1,2,3,2][beat4%4]):beat4%4;
  // 가는 쪽으로 맞춰 놓는다
  const face=(x,y,dx,dy,s,alpha,f=loop)=>{
   const left=dx<-.01||Math.abs(dx)<=.01&&x>W/2;
   [x,y]=keep(x,y,s);shade(x,y,s,f<4?alpha:f===4?.9:f===5?.7:f===6?.35:0);
   if(mode==='s')put(x,y,s,f<4?(left?-1:1)*t*13:0,false,alpha,f);
   else if(mode==='d'){const h=Math.atan2(dy,dx);left?put(x,y,s,h-Math.PI+tip,true,alpha,f):put(x,y,s,h-tip,false,alpha,f)}
   else put(x,y,s,(left?-1:1)*Math.max(-.3,Math.min(.3,Math.atan2(dy,Math.abs(dx)||1)*.3)),left,alpha,f);
  };
  // 닿은 뒤: 덮치고, 터지고, 부서진다. q 0~1
  const smash=(x,y,dx,dy,s,q)=>{
   if(q>=1)return;
   if(reel)return face(x,y,dx,dy,s*1.12,q<.75?1:1-(q-.75)/.25,4+Math.min(3,Math.floor(q*4)));
   const k=ease(Math.min(1,q*2.2));face(x+Math.sign(dx)*s*.07*k,y,dx,dy,s*(1.16-.08*k),q<.35?1:1-(q-.35)/.65,0);
  };
  // 맞은 자리의 빛은 그림보다 먼저. 위에 덮으면 그림이 하얗게 묻힌다
  for(const h of hits){const v=(t-h.at)/.3;if(v>=0&&v<1)spark(h,v)}
  // 바닥과 적 무리에서 떠 보이게 그림 뒤를 어둡게 받친다
  const shade=(x,y,s,alpha)=>{if(a.jab||low||alpha<=0)return;c.globalAlpha=alpha*.5;c.drawImage(aura(rows[a.finale][1]),x-s*.72,y-s*.6,s*1.44,s*1.2);c.globalAlpha=alpha*.22;c.drawImage(dusk(),x-s*.68,y-s*.68,s*1.36,s*1.36);c.globalAlpha=1};
  c.save();c.imageSmoothingQuality='low';
  for(const r of runs){
   const zone=a.kind0==='zone',stay=zone?PULSE*4:0;
   const [bx,by]=at(r.from);
   if(mode==='f'){
    // 평타마다 나무가 돋았다 사라지면 깜빡임이 된다. 평타는 맞은 자리의 빛만 낸다
    if(a.jab)continue;
    // 길을 따라 차례로 솟아 끝까지 서서 때리고, 다 같이 부서진다
    const n=Math.max(1,Math.min(a.kind0==='world'?5:3,Math.round((r.from-r.to)/2.4))),land=k=>r.at+(zone?0:n>1?r.dur*(k+.5)/n:r.dur*.5),end=land(n-1)+stay+.24;
    for(let k=0;k<n;k++){
     const hit=land(k),grow=Math.min(.34,hit),v=t-hit,s=S*(n>2?.74:1);if(v<-grow||t>end+BREAK)continue;
     let [x,y]=at(n>1?r.from+(r.to-r.from)*(k+.5)/n:(r.from+r.to)/2);[x,y]=keep(x,y-s*.24,s);
     const flip=k%2===1;shade(x,y,s,v<0?1+v/grow:t>end?1-(t-end)/BREAK:1);
     if(v<0){const q=1+v/grow;reel?put(x,y,s,0,flip,1,Math.min(2,Math.floor(q*3))):put(x+Math.sin(t*70)*s*.012,y,s,0,flip,1,0,1,1,.12+.88*ease(q));continue}
     if(t>end){const q=(t-end)/BREAK;reel?put(x,y,s,0,flip,q<.6?1:1-(q-.6)/.4,q<.5?6:7):put(x+Math.sin(t*80)*s*.02,y,s,0,flip,1,0,1,1,1-q*q);continue}
     // 때리는 박자: 장판은 0.4초마다, 나머지는 한 번 크게 치고 버틴다
     const beat=zone?v%PULSE:v,q=beat/PULSE;
     if(reel)put(x+(beat<.1?Math.sin(t*95)*s*.014:0),y,s,0,flip,1,beat<.17?3:zone?q<.72?4:5:Math.floor((beat-.17)/.2)%2?5:4);
     else{const w=Math.exp(-beat*9)*Math.cos(beat*34);put(x,y+s*.09*w,s,0,flip,1,0,1+.13*w,1-.18*w)}
    }
    continue;
   }
   const u0=t-r.at+lead;if(u0<0)continue;
   // 자리에서 뛰어나와 길로
   if(u0<lead){const q=ease(u0/lead),x=sx+(bx-sx)*q,y=sy+(by-sy)*q-H*.1*Math.sin(q*Math.PI);face(x,y,bx-sx,by-sy,S*(.4+.6*q),Math.min(1,u0/lead*4));continue}
   const run=t-r.at;
   if(r.from===r.to){smash(bx,by,bx-sx,by-sy,S*1.05,run/BREAK);continue}
   // 장판은 그 자리를 세 번 훑는다. 돌아설 때 느려졌다가 다시 달린다
   const span=zone?PULSE*4+r.dur:r.dur,laps=zone?3:1,w=v=>zone?.5-.5*Math.cos(Math.PI*laps*v):v;
   const place=v=>{const q=w(v),q2=w(Math.min(1,v+.012)),d=q2>=q?-.25:.25,l=r.from+(r.to-r.from)*q,[x,y]=at(l),[x2,y2]=at(l+d);return [x,y,x2-x,y2-y]};
   const u=run/span,[x,y,dx,dy]=place(Math.min(.985,u));
   if(u>=1){smash(x,y,dx,dy,S,(u-1)*span/BREAK);continue}
   // 지나온 길에 기운이 남는다
   if(!low&&!a.jab)for(let g=3;g;g--){const v=u-g*.055/span;if(v>0){const [px,py,pdx,pdy]=place(v);face(px,py,pdx,pdy,S*(1-.07*g),[0,.34,.2,.1][g])}}
   face(x,y,dx,dy,S,1);
  }
  c.restore();
  // 누가 무엇을 썼는지는 쓴 요리몬 머리 위에
  if(t<1&&!a.jab&&!a.small){
   const [name,color]=rows[a.finale],f=Math.max(11,H*(a.great?.056:.044)),y=Math.max(f*.8,sy-H*.115);
   c.save();c.globalAlpha=Math.min(1,t*9)*Math.min(1,(1-t)*5);c.font='900 '+f+'px Kitchen,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   const w=c.measureText(name).width/2+6,x=Math.max(w,Math.min(W-w,sx));
   c.lineWidth=f*.28;c.strokeStyle='#1c1030';c.strokeText(name,x,y);c.fillStyle=color;c.fillText(name,x,y);c.restore();
  }
 }
 return {rows,how,tone,forget:n=>sheets.delete(n),warm,ready,draw,length,has:n=>!!rows[n]};
})();
