// Display only. One payout replaces the HUD caption briefly, without covering the balance.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let owner,last=0,amount=0,since=0,label,timer;
 function clear(){
  clearTimeout(timer);
  label?.parentElement?.parentElement?.classList.remove('showPayout');
  if(label)label.firstChild.data='';
 }
 function burst(delta){
  const caption=document.getElementById('coins')?.parentElement?.querySelector('small');
  if(!caption||delta<=0)return;
  if(label?.parentNode!==caption){
   clear();
   label=document.createElement('b');label.className='cfxGain';label.dataset.noCoinunit='';
   label.setAttribute('aria-hidden','true');
   label.append(document.createTextNode(''));caption.append(label);
  }
  if(!caption.parentElement.classList.contains('showPayout'))caption.parentElement.classList.add('showPayout');
  label.firstChild.data='+'+Math.round(delta*100).toLocaleString('ko-KR')+'G';
  clearTimeout(timer);timer=setTimeout(clear,720);
  if(!reduced.matches)label.animate([{opacity:.6,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],145);
 }
 function tick(){
  if(typeof player==='undefined')return;
  const s=player;
  if(!s||s!==owner||s.status!=='live'){
   if(label?.firstChild.data)clear();
   owner=s;last=s?.coins||0;amount=0;return;
  }
  const now=performance.now(),delta=s.coins-last;last=s.coins;
  if(delta>0){if(!amount)since=now;amount+=delta}
  if(amount&&now-since>=230){burst(amount);amount=0}
 }
 window.stdCoinFx={burst,tick};
})();
