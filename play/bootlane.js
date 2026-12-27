// 첫 화면이 먼저. 전투에서만 쓰는 그림(이펙트, 적 걷기)은 여러 파일이 켜지자마자 한꺼번에 받아
// 로비 그림과 줄을 다퉜다. 페이지가 다 뜰 때까지 그 요청만 잠깐 세워 두었다가 조금씩 풀어 준다.
// 그림 자체와 쓰는 쪽 코드는 그대로다. src를 읽으면 넣은 주소가 그대로 나오고, decode()는 풀린 뒤에 이어진다.
(()=>{
 const later=/(^|\/)art\/(fx|mob\/walk|enemy)\//,d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
 if(!d||!d.set||document.readyState==='complete')return;
 const held=new Map(),waiters=new Map(),decode=HTMLImageElement.prototype.decode;
 let open=false;
 const abs=u=>{try{return new URL(u,document.baseURI).href}catch{return String(u)}};
 const let1=im=>{const u=held.get(im);if(u===undefined)return;held.delete(im);d.set.call(im,u);const w=waiters.get(im);if(w){waiters.delete(im);w.forEach(f=>f())}};
 Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:d.enumerable,
  get(){return held.has(this)?abs(held.get(this)):d.get.call(this)},
  set(u){if(open||!later.test(String(u))){held.delete(this);d.set.call(this,u);return}held.set(this,u)}});
 HTMLImageElement.prototype.decode=function(){
  if(!held.has(this))return decode.call(this);
  return new Promise(r=>{const a=waiters.get(this)||[];a.push(r);waiters.set(this,a)}).then(()=>decode.call(this))};
 function release(){
  if(open)return;open=true;
  const all=[...held.keys()];let i=0;
  (function step(){for(let n=0;n<10&&i<all.length;n++)let1(all[i++]);if(i<all.length)setTimeout(step,90)})();
 }
 addEventListener('load',()=>setTimeout(release,250),{once:true});
 setTimeout(release,9000);
 window.bootLane={release,waiting:()=>held.size};
})();
