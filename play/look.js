// ---------- 주인공 외형 그리기 연결 (HERO-01) ----------
// 무엇을 입을지는 ava.js가 정하고(avaNow → 그림 키), 여기서는 그 그림을 기존 그리기 코드에 연결만 한다.
// drawHero·heroShots·loadAll·heroSheet(전투 담당 영역)는 무변경: 그 코드가 찾는 키(hero_{몸}_{직업})의 파일 경로만
// 자산 경로 표(AOVR)로 바꿔 끼우고, 원래 경로(실험판 승인 최적화 파일 포함)는 기억했다가 되돌린다. 능력치와 무관.
const LOOK_ORIG={};let LOOK_CUR=null,LOOK_SEQ=0;
const lookPathOf=k=>'a/'+k+'.webp';
function lookApply(reload){try{window.AOVR=window.AOVR||{};
 if(LOOK_CUR){const p=lookPathOf(LOOK_CUR);if(LOOK_ORIG[p]===undefined)delete AOVR[p];else AOVR[p]=LOOK_ORIG[p];LOOK_CUR=null}
 const k='hero_'+avaBody()+'_'+myJob().id,r=avaNow();
 if(r.key!==k){const p=lookPathOf(k);if(!(p in LOOK_ORIG))LOOK_ORIG[p]=AOVR[p];AOVR[p]=lookRaw(lookPathOf(r.key));LOOK_CUR=k}
 if(r.parts&&r.parts.length&&typeof IM==='object'){const seq=++LOOK_SEQ;if(reload)lookCompose(k,src(k),r.parts,seq);else{let n=0;const w=setInterval(()=>{if(++n>40||seq!==LOOK_SEQ){clearInterval(w);return}if(IM[k]&&IM[k].width){clearInterval(w);lookCompose(k,src(k),r.parts,seq)}},250)}}
 else if(reload&&typeof IM==='object'){const im=new Image(),seq=++LOOK_SEQ;im.onload=()=>{if(seq!==LOOK_SEQ)return;(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{try{warm(im)}catch(_){}});IM[k]=im;try{window.dispatchEvent(new CustomEvent('nyam:look',{detail:{k}}))}catch(_){}};im.src=src(k)} // 그림 캐시 쓰는 쪽은 'nyam:look'로 다시 그리면 됨
 return r}catch(e){return null}}
function lookAfterChange(){return lookApply(true)}
// 부품 합성: 몸 시트(지금 보일 옷) 위에 부품 시트(같은 4×2 격자)를 칸 순서대로 겹친 캔버스를 같은 그림 키(IM[k])에 넣음 → 그리기 코드 무변경
function lookCompose(k,baseUrl,parts,seq){const urls=[baseUrl].concat(parts.map(p=>lookRaw(lookPathOf(p))));let left=urls.length;const ims=urls.map(u=>{const im=new Image();im.onload=im.onerror=()=>{if(--left)return;if(seq!==LOOK_SEQ||!ims[0].width)return;
  const c=document.createElement('canvas');c.width=ims[0].width;c.height=ims[0].height;const g=c.getContext('2d');for(const x of ims)if(x.width)g.drawImage(x,0,0,c.width,c.height);c.__composed=1;IM[k]=c;try{window.dispatchEvent(new CustomEvent('nyam:look',{detail:{k}}))}catch(_){}};im.src=u;return im})}
// 바꿔 끼우기 전 원래 경로(미리보기는 항상 그 그림 자체)
function lookRaw(p){if(p in LOOK_ORIG)return LOOK_ORIG[p]||((window.ASSET_BASE||'')+p+(window.AV&&AV[p]?'?'+AV[p]:''));return av(p)}
// 옷 미리보기(시트 첫 칸, 대기 자세). 미리보기 그림은 따로 불러 실제 전투 키와 섞이지 않게
const LOOK_PV={};
function lookThumb(key,w){const c=document.createElement('canvas'),h=Math.round(w*450/400);c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';
 const draw=im=>{const g=c.getContext('2d'),cw=im.width/4,ch=im.height/2,s=Math.min(c.width/cw,c.height/ch),dw=cw*s,dh=ch*s;g.drawImage(im,0,0,cw,ch,(c.width-dw)/2,c.height-dh,dw,dh)};
 if(LOOK_PV[key]&&LOOK_PV[key].width)draw(LOOK_PV[key]);else{const im=new Image();im.onload=()=>{LOOK_PV[key]=im;draw(im)};im.src=lookRaw(lookPathOf(key))}return c}
lookApply(false);
