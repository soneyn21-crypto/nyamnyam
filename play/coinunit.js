// 2026-12-13 대표 지시: 코인 표시 단위 ×100 (화면 표시만, 실제 계산·저장값은 그대로)
(()=>{
 const K=100,seen=new WeakMap();
 const f=n=>(Math.round(Number(String(n).replace(/,/g,''))*K)).toLocaleString('ko-KR');
 const conv=t=>t
  .replace(/코인 (\d[\d,]*)개(당)?/g,(m,n,d)=>f(n)+'G'+(d||''))
  .replace(/(\d[\d,]*)(\s?)코인/g,(m,n)=>f(n)+'G')
  .replace(/상한 999\b/g,'상한 '+f(999));
 const fix=node=>{
  if(seen.get(node)===node.data)return;
  const p=node.parentElement;if(!p||p.closest('script,style,textarea,input,[data-no-coinunit]'))return;
  let t=node.data,o=t;
  if(p.classList.contains('stdCost')&&/^\d+$/.test(t.trim()))t=f(t.trim())+'G';
  else if(p.id==='coins'&&/^\d+$/.test(t.trim()))t=f(t.trim());
  else if(p.closest('#quickDraw')&&/·\s*\d+\s*$/.test(t))t=t.replace(/(·\s*)(\d+)(\s*)$/,(m,a,n,b)=>a+f(n)+'G'+b);
  else if(/\d\s?코인|코인 \d/.test(t))t=conv(t);
  if(t!==o)node.data=t;
  seen.set(node,node.data);
 };
 const walk=root=>{
  if(root.nodeType===3){fix(root);return}
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode()))fix(n);
 };
 const start=()=>{
  walk(document.body);
  new MutationObserver(list=>{for(const m of list){if(m.type==='characterData')fix(m.target);else m.addedNodes.forEach(walk)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true});
 };
 window.stdCoinUnit={K,f,conv};
 document.body?start():addEventListener('DOMContentLoaded',start);
})();
