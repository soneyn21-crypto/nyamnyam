(()=>{
 const launch=document.getElementById('openLibrary'),key='nyamnyam.play.library.v1';
 const book=document.createElement('dialog');
 book.id='supperBook';
 book.setAttribute('aria-label','세 번째 그릇');
 book.innerHTML='<nav><b>세 번째 그릇</b><select aria-label="회차 선택"></select><button type="button">닫기</button></nav><article tabindex="0"></article><footer><button>이전 장</button><span></span><button>다음 장</button></footer>';
 document.body.append(book);
 const [close,prev,next]=book.querySelectorAll('button'),menu=book.querySelector('select'),page=book.querySelector('article'),status=book.querySelector('footer span');
 const cast={2:['loki','로키'],4:['midas','마이다스'],29:['chronos','크로노스'],31:['loki','로키'],32:['midas','마이다스'],33:['anansi','아난시'],34:['pandora','판도라'],36:['chronos','크로노스'],40:['loki','로키']};
 const volumes=['굶주린 식탁','빌려 온 내일','그 애가 고른 이름','저녁을 부르는 사람들'];
 let chapters,index=0,timer;
 function save(){
   const ratio=page.scrollTop/Math.max(1,page.scrollHeight-page.clientHeight);
   try{localStorage.setItem(key,JSON.stringify({index,ratio}))}catch{}
 }
 function read(i,ratio=0){
   clearTimeout(timer); index=i; menu.selectedIndex=i;
   prev.disabled=!i;next.disabled=i===chapters.length-1;
   status.textContent=volumes[Math.floor(i/10)]+' · '+(i+1)+' / '+chapters.length;
   const [title,...lines]=chapters[i];
   page.replaceChildren();
   function add(tag,text){const node=document.createElement(tag);node.textContent=text;page.append(node);return node}
   const hero=cast[i+1];
   const cover=add('img','');cover.alt='';
   cover.src=hero?'art/portraits/'+hero[0]+'.webp':'map2-'+(i+1)+'.webp';
   cover.className=hero?'novelHero':'novelWorld';
   add('small',(window.nyamWorldNames?.[i]||'')+(hero?' · '+hero[1]:''));add('h2',title);
   lines.forEach(line=>add('p',line));
   page.focus({preventScroll:true});page.scrollTop=ratio*(page.scrollHeight-page.clientHeight);save();
 }
 page.onscroll=()=>{clearTimeout(timer);if(book.open)timer=setTimeout(save,150)};
 menu.onchange=()=>read(menu.selectedIndex);
 prev.onclick=()=>read(index-1);next.onclick=()=>read(index+1);
 close.onclick=()=>book.close();
 book.onclose=()=>clearTimeout(timer);
 book.addEventListener('cancel',save);
 close.addEventListener('pointerdown',save);
 launch.onclick=async()=>{
   if(!chapters){
     try{
       const r=await fetch('novel.txt?v=102');if(!r.ok)throw Error();
       const data=(await r.text()).split(/^# /m).slice(1).map(part=>part.trim().split(/\n+/));
       if(data.length!==40)throw Error();
       chapters=data;
       chapters.forEach(([title],i)=>menu.add(new Option(title+' · '+(window.nyamWorldNames?.[i]||''),i)));
     }catch{launch.textContent='다시 열기';return}
   }
   let pos;try{pos=JSON.parse(localStorage.getItem(key))}catch{}
   if(!book.open)book.showModal();
   read(chapters[pos?.index]?pos.index:0,Number(pos?.ratio)||0);
 };
})();
