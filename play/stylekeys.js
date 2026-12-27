// 화면 규칙에 이름표를 붙인다. ":is(.a,.b)"처럼 끝나는 규칙은 브라우저가 어느 요소용인지 몰라 전투 중 모든 요소에 대 본다.
// ":where(.a):is(.a,.b)"로 나눠 적으면 고르는 대상과 우선순위는 그대로이고, .a 를 가진 요소에만 대 본다.
(()=>{
 const split=(s,ch)=>{const o=[];let d=0,q='',c='';for(let i=0;i<s.length;i++){const x=s[i];if(q){c+=x;if(x==='\\')c+=s[++i]||'';else if(x===q)q='';continue}if(x==='"'||x==="'"){q=x;c+=x;continue}if(x==='\\'){c+=x+(s[++i]||'');continue}if(x==='('||x==='[')d++;if(x===')'||x===']')d--;if(!d&&x===ch){o.push(c.trim());c=''}else c+=x}o.push(c.trim());return o}
 // 마지막 덩어리(실제로 고르는 요소)와 그 앞부분
 const tail=s=>{let d=0,q='',cut=0;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x==='\\')i++;else if(x===q)q='';continue}if(x==='"'||x==="'"){q=x;continue}if(x==='\\'){i++;continue}if(x==='('||x==='[')d++;else if(x===')'||x===']')d--;else if(!d&&(x===' '||x==='>'||x==='+'||x==='~'))cut=i+1}return [s.slice(0,cut),s.slice(cut)]}
 // 덩어리를 낱개로: 태그, #이름, .이름, [속성], :조건(...), ::가상
 const parts=c=>{const o=[];let i=0;while(i<c.length){let j=i;if(c[j]===':'){j++;if(c[j]===':')j++}else if(c[j]==='.'||c[j]==='#')j++;else if(c[j]==='&'||c[j]==='*'){o.push(c[j]);i=j+1;continue}
   if(c[i]==='['){let q='';for(j=i+1;j<c.length;j++){if(q){if(c[j]==='\\')j++;else if(c[j]===q)q=''}else if(c[j]==='"'||c[j]==="'")q=c[j];else if(c[j]===']')break}j++}
   else{while(j<c.length&&/[\w\-\\\u0080-\uffff]/.test(c[j]))j+=c[j]==='\\'?2:1;if(c[j]==='('){let d=0,q='';for(;j<c.length;j++){const x=c[j];if(q){if(x==='\\')j++;else if(x===q)q='';continue}if(x==='"'||x==="'")q=x;else if(x==='(')d++;else if(x===')'&&!--d)break}j++}}
   if(j===i)return null;o.push(c.slice(i,j));i=j}return o}
 // 이 덩어리에 맞는 요소가 반드시 가진 이름표들. 하나로 못 정하면 null.
 const keys=(c,up,deep=0)=>{const p=parts(c);if(!p||deep>4)return null
  const id=p.find(x=>x[0]==='#');if(id)return [id]
  const cl=p.find(x=>x[0]==='.');if(cl)return [cl]
  const at=p.find(x=>x[0]==='[');if(at)return [at.replace(/^\[([\w-]+).*$/s,'[$1]')]
  let best=null
  for(const x of p){let list=null
   if(/^:(is|where)\(/.test(x))list=split(x.slice(x.indexOf('(')+1,-1),',').map(s=>tail(s)[1])
   else if(x==='&')list=up
   if(!list)continue
   const all=new Set;let ok=true;for(const s of list){const k=keys(s,up&&x==='&'?null:up,deep+1);if(!k){ok=false;break}k.forEach(v=>all.add(v))}
   if(ok&&(!best||all.size<best.length))best=[...all]}
  if(best)return best
  return /^[a-z]/i.test(p[0])?[p[0]]:null}
 let made=0
 const one=(sel,up)=>{const [head,c]=tail(sel),p=parts(c);if(!p)return null
  if(p.some(x=>x[0]==='#'||x[0]==='.'||x[0]==='['))return null
  const k=keys(c,up);if(!k||k.length>60||k.length===1&&k[0]===p[0])return null
  const tag=/^[a-z*]/i.test(p[0])?p[0]:'';if(k.every(v=>v===tag))return null
  const rest=c.slice(tag.length);return k.map(v=>head+(tag==='*'?'':tag)+(/^[a-z]/i.test(v)?':where('+v+')':':where('+v+')')+rest)}
 const walk=(rules,up)=>{for(const r of rules){let own=up
   if(r.selectorText!==undefined&&r.style){const list=split(r.selectorText,',');own=list.map(s=>tail(s)[1])
    if(!/::(?:backdrop|slotted|part)|:host|:root/.test(r.selectorText)){let hit=false;const next=[];for(const s of list){const v=one(s,up);if(v){hit=true;next.push(...v)}else next.push(s)}
     if(hit&&next.length<400){const old=r.selectorText;try{r.selectorText=next.join(', ');if(r.selectorText===old)hit=false;else made++}catch{}}}
    if(up&&own.some(s=>s.includes('&')))own=own.flatMap(s=>s.includes('&')?up:[s])}
   if(r.cssRules?.length)walk(r.cssRules,own)}}
 const done=new WeakSet
 const run=()=>{for(const s of document.styleSheets){if(done.has(s))continue;let r;try{r=s.cssRules}catch{continue}done.add(s);walk(r,null)}return made}
 globalThis.styleKeys={run,count:()=>made}
 // 한 번에 다 하면 로비가 뜬 직후 0.4초쯤 멈춘다. 한가할 때마다 조금씩(한 번에 0.05초쯤) 나눠 한다.
 // 그 사이 전투가 시작돼 run()이 불리면 남은 시트를 그 자리에서 마저 한다.
 const idle=f=>(globalThis.requestIdleCallback||setTimeout)(f,{timeout:1500})
 const piece=()=>{const t=performance.now();for(const s of document.styleSheets){if(done.has(s))continue;let r;try{r=s.cssRules}catch{done.add(s);continue}done.add(s);walk(r,null);if(performance.now()-t>45){idle(piece);return}}}
 const later=()=>idle(piece)
 if(document.readyState==='complete')later();else addEventListener('load',later,{once:true})
})();
