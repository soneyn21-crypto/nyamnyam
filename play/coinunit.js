// 2026-12-13 대표 지시: 코인 표시 단위 ×100 (화면 표시만, 실제 계산·저장값은 그대로)
(()=>{
 const K=100,seen=new WeakMap();
 const f=n=>(Math.round(Number(String(n).replace(/,/g,''))*K)).toLocaleString('ko-KR');
 // 12/14 대표 'G만 쓰니 없어 보인다 → 상황에 맞게 골드/G': 명사·문장 속 금액은 '골드', 버튼·배지·칩처럼 좁은 곳의 숫자만 'G'
 const conv=(t,compact)=>{const U=compact?'G':' 골드';return t
  .replace(/코인 ([+−-])(\d[\d,]*)/g,(m,sign,n)=>sign+f(n)+U)
  .replace(/코인 (\d[\d,]*)개(당)?/g,(m,n,d)=>f(n)+U+(d||''))
  .replace(/(\d[\d,]*)(\s?)코인/g,(m,n)=>f(n)+U)
  .replace(/코인/g,'골드')
  .replace(/골드(으로|을|은|이(?=\s|$)|과)/g,(_,particle)=>'골드'+({으로:'로',을:'를',은:'는',이:'가',과:'와'})[particle])
  .replace(/상한 999\b/g,'상한 '+f(999))};
 const tight=p=>!!p.closest('button,#jokerWaves,#fightPrice,.stdCost,.exChip,.chip,[class*=Chip],[class*=badge],[class*=Badge],[class*=cost],[class*=Cost],[class*=price],[class*=Price]');
 const fix=node=>{
  if(seen.get(node)===node.data)return;
  const p=node.parentElement;if(!p||p.closest('script,style,textarea,input,[data-no-coinunit]'))return;
  let t=node.data,o=t;
  if(p.classList.contains('stdCost')&&/^\d+$/.test(t.trim()))t=f(t.trim())+'G';
  else if(p.id==='coins'&&/^\d+$/.test(t.trim()))t=f(t.trim());
  else if(/코인/.test(t))t=conv(t,tight(p));
  if(tight(p))t=t.replace(/(\d[\d,]*)\s*골드(?![가-힣])/g,'$1G');
  if(!tight(p)&&/\dG(?![\dA-Za-z])/.test(t))t=t.replace(/(\d[\d,]*)G(?![\dA-Za-z])/g,'$1 골드');
  if(t!==o)node.data=t;
  seen.set(node,node.data);
 };
 // 2026-12-14: 화면 글과 같은 단위를 보조 기술(aria-description·aria-label·title)에도 쓴다.
 const ATTRS=['aria-description','aria-label','title'];
 const fixAttr=(el,a)=>{
  const v=el.getAttribute(a);
  if(!v||!/(코인|\dG)/.test(v)||el.closest('[data-no-coinunit]'))return;
  const t=conv(v,false).replace(/(\d[\d,]*)G(?![\dA-Za-z])/g,'$1 골드');if(t!==v)el.setAttribute(a,t);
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
