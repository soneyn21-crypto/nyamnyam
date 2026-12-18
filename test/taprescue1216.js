// 12-16 대표 '버튼이 무작위로 안 먹혀': 화면을 자주 다시 그리는 곳에서 손가락을 누른 사이 버튼이 새 버튼으로 바뀌면
// 브라우저가 클릭을 버림. 누른 버튼이 사라졌는데 같은 자리에 같은 버튼(같은 id 또는 같은 글자)이 있으면 대신 한 번 눌러 줌.
(()=>{
 'use strict';
 const SEL='button,[role=button],a[href],.stdCard,.slot,.cell';
 let down=null,clicked=false;
 const key=el=>el?(el.id?'#'+el.id:'')+'|'+(el.className||'')+'|'+(el.textContent||'').trim().slice(0,40):'';
 addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button>0){down=null;return}
  const el=e.target.closest?.(SEL);
  down=el?{el,k:key(el),x:e.clientX,y:e.clientY,t:performance.now()}:null;clicked=false;
 },true);
 addEventListener('click',()=>{clicked=true},true);
 addEventListener('pointerup',e=>{
  const d=down;down=null;
  if(!d||!e.isPrimary)return;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||performance.now()-d.t>700)return;
  const x=e.clientX,y=e.clientY;
  setTimeout(()=>{
   if(clicked||d.el.isConnected)return;          // 정상 클릭이 났거나 원래 버튼이 그대로면 손대지 않음
   const now=document.elementFromPoint(x,y)?.closest?.(SEL);
   if(!now||now.disabled||now.getAttribute('aria-disabled')==='true')return;
   if(key(now)!==d.k)return;                      // 같은 버튼일 때만
   now.click();
  },80);
 },true);
})();
