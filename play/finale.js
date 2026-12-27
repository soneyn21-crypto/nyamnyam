// The great skill of a six or seven star yorimon. One row is one of them: name and drawn sheet.
// A sheet (art/fx/finale/<number>.webp) is six 384 px pictures: gather, rise, show itself, burst, scatter, fade.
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
 const sheets=new Map(),cuts=[0,.1,.23,.43,.63,.82,1];
 function warm(n){
  if(!rows[n]||sheets.has(n))return;
  const im=new Image();im.decoding='async';im.src='art/fx/finale/'+(window.yoriSkin?yoriSkin.key(n):n)+'.webp?v=5';im.decode?.().catch(()=>{});sheets.set(n,im);
 }
 const ready=n=>{warm(n);return !!sheets.get(n)?.naturalWidth};
 function draw(c,a,t,W,H,low){
  const im=sheets.get(a.finale);if(!im?.naturalWidth)return;
  let i=0;while(i<5&&t>=cuts[i+1])i++;
  const u=(t-cuts[i])/(cuts[i+1]-cuts[i]),size=a.size;
  // It stands wholly on the field, over the place it strikes.
  const half=size*.46,x=Math.max(half,Math.min(W-half,a.cx*W/100)),y=Math.max(half*.86,Math.min(H-half*.86,a.cy*H/100));
  if(a.great&&!low){c.save();c.globalAlpha=.34*Math.min(1,t*9)*Math.min(1,(1-t)*3.4);c.fillStyle='#0b0820';c.fillRect(0,0,W,H);c.restore()}
  const pop=i===3?1.1-.1*Math.min(1,u*3):i>3?1+.05*u:1.06-.06*Math.min(1,u*3),s=size*pop,q=im.naturalHeight;
  c.save();c.globalAlpha=i===5?1-u*u:1;c.imageSmoothingQuality='high';
  if(i===3&&!low&&impactPrefs.camera){const k=(1-u)*size*.012;c.translate(k*Math.sin(u*46),k*Math.cos(u*39))}
  c.drawImage(im,i*q,0,q,q,x-s/2,y-s/2,s,s);c.restore();
  // The name of the blow, once, for the seven star.
  if(a.great&&t<.72){
   const [name,color]=rows[a.finale],f=Math.max(15,H*.062),ny=Math.max(H*.17,y-size*.47);
   c.save();c.globalAlpha=Math.min(1,t*10)*Math.min(1,(.72-t)*7);c.font='900 '+f+'px Kitchen,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   const nx=Math.max(c.measureText(name).width/2+8,Math.min(W-c.measureText(name).width/2-8,x));
   c.lineWidth=f*.26;c.strokeStyle='#1c1030';c.strokeText(name,nx,ny);c.fillStyle=color;c.fillText(name,nx,ny);c.restore();
  }
 }
 return {rows,forget:n=>sheets.delete(n),warm,ready,draw,has:n=>!!rows[n]};
})();
