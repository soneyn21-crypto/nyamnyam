// 2026-12-13 대표 지시: 코인 표시 단위 ×100 (화면 표시만, 실제 계산·저장값은 그대로)
(()=>{
 const K=100,seen=new WeakMap();
 const f=n=>(Math.round(Number(String(n).replace(/,/g,''))*K)).toLocaleString('ko-KR');
 const conv=t=>t
  .replace(/코인 (\d[\d,]*)개(당)?/g,(m,n,d)=>f(n)+'G'+(d||''))
  .replace(/(\d[\d,]*)(\s?)코인/g,(m,n)=>f(n)+'G')
  .replace(/코인으로|골드로/g,'G로').replace(/코인을|골드를/g,'G를')
  .replace(/코인이|골드가/g,'G가').replace(/코인은|골드는/g,'G는')
  .replace(/코인|골드/g,'G')
  .replace(/상한 999\b/g,'상한 '+f(999));
 const fix=node=>{
  if(seen.get(node)===node.data)return;
  const p=node.parentElement;if(!p||p.closest('script,style,textarea,input,[data-no-coinunit]'))return;
  let t=node.data,o=t;
  if(p.classList.contains('stdCost')&&/^\d+$/.test(t.trim()))t=f(t.trim())+'G';
  else if(p.id==='coins'&&/^\d+$/.test(t.trim()))t=f(t.trim());
  else if(p.closest('#quickDraw')&&/·\s*\d+\s*$/.test(t))t=t.replace(/(·\s*)(\d+)(\s*)$/,(m,a,n,b)=>a+f(n)+'G'+b);
  else if(/코인|골드/.test(t))t=conv(t);
  if(t!==o)node.data=t;
  seen.set(node,node.data);
 };
 // 2026-12-14: 화면 글과 같은 단위를 보조 기술(aria-description·aria-label·title)에도 쓴다.
 const ATTRS=['aria-description','aria-label','title'];
 const fixAttr=(el,a)=>{
  const v=el.getAttribute(a);
  if(!v||!/코인|골드/.test(v)||el.closest('[data-no-coinunit]'))return;
  const t=conv(v);if(t!==v)el.setAttribute(a,t);
 };
 const fixAttrs=root=>{
  for(const a of ATTRS)if(root.hasAttribute(a))fixAttr(root,a);
  for(const el of root.querySelectorAll('[aria-description],[aria-label],[title]'))for(const a of ATTRS)if(el.hasAttribute(a))fixAttr(el,a);
 };
 const walk=root=>{
  if(root.nodeType===3){fix(root);return}
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode()))fix(n);
  fixAttrs(root);
 };
 const start=()=>{
  walk(document.body);
  new MutationObserver(list=>{for(const m of list){if(m.type==='characterData')fix(m.target);else if(m.type==='attributes')fixAttr(m.target,m.attributeName);else m.addedNodes.forEach(walk)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
 };
 window.stdCoinUnit={K,f,conv};
 document.body?start():addEventListener('DOMContentLoaded',start);
})();
