// Reusable, non-combat illustration stage. All paths use the approved source coordinates.
// The base image is always visible until the complete replacement has decoded.
(()=>{
 'use strict';
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 const home=document.getElementById('homeScreen'),welcome=document.getElementById('welcome');
 const sessions=new Map();
 const quiet=()=>document.hidden||media.matches||root.classList.contains('lowPower')||
  !!navigator.connection?.saveData||document.body.dataset.turn==='fight'||
  (typeof playing!=='undefined'&&playing&&!ended&&home?.hidden);
 const fetchImage=async url=>{
  const image=new Image();image.decoding='async';image.src=url;await image.decode();return image
 };
 function close(host){
  const view=sessions.get(host);if(!view)return;
  sessions.delete(host);view.guard.disconnect();view.resize.disconnect();
  for(const a of view.motion)a.cancel();
  view.stage.remove();
  for(const c of view.stage.querySelectorAll('canvas'))c.width=c.height=0;
  view.motion.length=0
 }
 const stopAll=()=>{for(const host of sessions.keys())close(host)};
 function mount(host,options){
  close(host);
  if(!host?.isConnected||quiet()||!host.animate||!host.getClientRects().length||!window.ResizeObserver||
     !Number.isFinite(options.addedBytes)||options.addedBytes>1000000||options.addedBytes<0)return;
  const {width:w,height:h,original,background,front,layers}=options;
  const stage=document.createElement('nyam-illustration');
  stage.ariaHidden='true';stage.inert=true;
  stage.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1;contain:strict';
  const frame=document.createElement('span');
  frame.style.cssText='position:absolute;left:0;top:50%;display:block;transform-origin:0 0;width:'+w+'px;height:'+h+'px';
  stage.append(frame);
  const live=()=>sessions.get(host)===view;
  function fit(){
   if(!live())return;
   if(!host.isConnected||!host.clientWidth||!host.clientHeight||quiet()){close(host);return}
   const s=Math.max(host.clientWidth/w,host.clientHeight/h);
   frame.style.transform='translateX('+((host.clientWidth-w*s)*(options.alignX??.5))+'px) scale('+s+') translateY(-50%)';
  }
  const guard=new MutationObserver(()=>{
   if(!host.isConnected||host.closest('[hidden],dialog:not([open])')||quiet())close(host)
  });
  const resize=new ResizeObserver(fit);
  const view={guard,resize,stage,motion:[]};
  sessions.set(host,view);
  for(let node=host;node;node=node.parentElement){
   guard.observe(node,{attributes:true,attributeFilter:['hidden','open','data-turn'],childList:true})
  }
  resize.observe(host);
  function animate(node,keyframes,ms,delay=0){
   view.motion.push(node.animate(keyframes,{duration:ms,iterations:Infinity,delay,easing:'linear',fill:'both'}))
  }
  function drift(node,[dx,dy,ms]){
   const points=[0,1,0,-1,0].map((k,i)=>({transform:'translate('+dx*k+'px,'+dy*k+'px)',easing:'ease-in-out'}));
   animate(node,points,ms)
  }
  function add(parent,tag,box){
   const [x,y,width,height]=box,node=document.createElement(tag);
   node.style.cssText='position:absolute;display:block;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px';
   if(tag==='canvas'){node.width=width;node.height=height}
   parent.append(node);return node
  }
  function cut(parent,image,layer){
   const [x,y]=layer.box;
   const c=add(parent,'canvas',layer.box),ctx=c.getContext('2d');
   const path=new Path2D(layer.path);
   ctx.translate(-x,-y);
   ctx.fill(path,'evenodd');
   // A narrow overdraw margin only on the matching, unseparated background
   // hides seams at rest. Never include old scenery on a replacement plate.
   if(layer.margin){ctx.lineJoin='round';ctx.lineWidth=layer.margin*2;ctx.stroke(path)}
   ctx.globalCompositeOperation='source-in';
   ctx.drawImage(image,0,0,w,h);
   return c
  }
  function gleam(parent,part,g){
   const [x,y,width,height]=g.box;
   const stripe=add(parent,'span',[x-part.box[0],y-part.box[1],width,height]);
   stripe.style.clipPath='path("'+g.path+'")';
   stripe.style.overflow='hidden';
   const shine=add(stripe,'span',[-width,0,width,height]);
   shine.style.background='linear-gradient(110deg,transparent 30%,#ffefa35c 44%,#fffde8ec 50%,#fff7b476 55%,transparent 70%)';
   animate(shine,[{transform:'translateX(0)'},{transform:'translateX(200%)',offset:.14},{transform:'translateX(200%)'}],g.period,g.delay)
  }
  function flow(parent,v){
   const [x,y,width,height]=v.box;
   const mask=add(parent,'span',v.box);mask.style.overflow='hidden';
   mask.style.maskImage='radial-gradient(ellipse,#000 8%,transparent 72%)';
   const water=add(mask,'span',[0,0,width,height]);
   water.style.transform='rotate('+(v.angle||0)+'deg)';
   for(let j=0;j<v.count;j++){
    const cycle=(j*37+11)%97/97,spot=(j*53+3)%89/89;
    const streak=add(water,'span',v.ripple?[width*spot,0,Math.round(width*(.16+cycle*.32)),2]:[width*spot,0,2+Math.round(3*cycle),height*(.18+cycle*.19)]);
    streak.style.cssText+=';border-radius:100%;background:linear-gradient('+(v.ripple?90:180)+'deg,transparent,#f2ffffbf,transparent)';
    const dy=v.ripple?height*.66:height;
    animate(streak,[{transform:'translateY(0)',opacity:0},{opacity:.72,offset:.45},{transform:'translate('+ (v.ripple?-28:0)+'px,'+dy+'px)',opacity:0}],(v.ripple?2800:1280)+cycle*1100,-j*441)
   }
  }
  Promise.all([fetchImage(original),background?fetchImage(background):null]).then(([image,bg])=>{
   if(!live()||quiet())return closeIfLive();
   if(image.naturalWidth!==w||image.naturalHeight!==h||bg&&Math.abs(bg.naturalWidth/bg.naturalHeight-w/h)>.02)throw Error('art dimensions');
   const base=add(frame,'span',[-4,-3,w+8,h+6]);
   base.dataset.plane='background';
   const plate=add(base,'span',[0,0,w+8,h+6]);
   plate.style.background='url("'+(bg||image).src+'") center/100% 100% no-repeat';
   // Keep the source coordinates exact on all cutouts and the base.
   if(!bg){plate.style.inset='3px auto auto 4px';plate.style.width=w+'px';plate.style.height=h+'px'}
   for(const water of options.water||[])flow(base,water);
   drift(base,options.drift||[1,0,19600]);
   for(const part of [...layers,...(front?[front]:[])]){
    const plane=add(frame,'span',part.box);plane.dataset.plane=part.name;
    const art=cut(plane,image,{...part,margin:bg?0:part.margin});
    art.style.left=art.style.top='0';
    for(const g of part.glints||[])gleam(plane,part,g);
    drift(plane,part.drift)
   }
   fit();if(live())host.prepend(stage)
  }).catch(closeIfLive);
  function closeIfLive(){if(live())close(host)}
  return closeIfLive
 }
 // The three figures share one original. No generation, substitution or pose changes.
 const title={
  width:1920,height:1080,alignX:0,original:'key_h1.webp',background:null,addedBytes:0,drift:[-.95,.3,21700],
  water:[
   {box:[163,146,94,253],angle:-8,count:8},{box:[1083,478,52,165],angle:-10,count:5},
   {box:[1404,461,52,163],angle:7,count:5},{box:[1319,700,109,171],angle:-7,count:8},
   {box:[1579,590,91,245],angle:8,count:8},{box:[1195,1014,638,67],count:9,ripple:true},
   {box:[146,914,442,77],count:9,ripple:true},{box:[1218,648,189,46],count:6,ripple:true}
  ],
  layers:[
   {name:'dragon',box:[200,55,739,708],drift:[1.3,-3.1,8400],margin:5,
    path:'M288 368 C174 339 197 179 413 265 L422 276 413 257 429 254 Q409 241 408 211 Q342 208 325 169 L341 168 Q310 150 321 122 L332 123 Q330 86 393 120 Q382 81 416 72 Q487 82 458 182 Q482 192 490 211 L493 198 524 226 528 192 541 212 566 219 Q545 171 510 176 Q554 155 581 215 L610 224 650 239 Q620 197 592 182 Q694 193 729 269 L725 229 Q757 255 758 278 L759 261 779 304 Q806 302 814 332 C904 358 892 233 796 267 C889 208 959 367 813 346 L795 363 787 354 Q758 392 746 422 L725 429 719 439 771 416 Q785 384 816 399 Q839 365 879 401 L884 422 Q928 430 912 476 Q905 515 865 524 Q882 510 870 496 L855 490 829 496 Q818 517 798 517 L780 528 Q876 534 869 606 L788 650 639 751 589 696 516 609 462 552 C363 537 321 479 395 410 L364 403 313 420 332 392 Q276 389 263 417 Q259 369 325 363 L351 359 Q326 330 301 344 Q325 306 399 341 L423 349 431 337 377 318 346 319 375 306 422 304 449 296 409 278 C247 196 211 338 288 368 Z M411 420 Q367 505 441 506 L452 487 462 480 443 471 402 471 Q381 457 411 420Z',
    glints:[{box:[542,435,134,95],path:'M14 28 Q15 1 57 11 Q85 -3 86 28 Q116 35 91 64 Q78 92 44 76 Q9 88 14 55 Q-6 39 14 28Z',period:11800,delay:3350}]},
   {name:'salmon',box:[55,477,544,476],drift:[-1.9,1.3,11400],margin:6,
    path:'M78 525 L101 568 90 570 Q98 614 129 604 L106 546 100 546 96 494 136 543 129 542 156 588 Q196 601 144 512 L198 558 207 616 Q177 599 174 625 L194 679 214 682 224 701 251 668 246 653 221 649 Q225 629 255 623 L257 614 Q234 577 269 580 L276 554 281 568 Q332 512 389 519 L377 537 Q441 534 470 575 L445 608 Q511 592 553 636 L594 679 548 681 534 656 Q620 736 558 769 L522 759 506 750 Q592 819 522 895 L522 841 Q489 816 470 852 L429 852 448 925 397 935 356 916 330 874 307 909 305 921 264 893 244 911 220 930 183 925 154 907 166 874 158 854 Q136 797 97 855 Q58 754 190 763 L207 751 180 737 Q157 712 176 687 L155 650 142 646 148 635 128 627 116 648 76 613Z',
    glints:[{box:[71,490,139,165],path:'M7 35 L30 78 19 80 Q27 124 58 114 L35 56 29 56 25 4 65 53 58 52 85 98 Q125 111 73 22 L127 68 136 126 Q106 109 103 135 L109 149 83 160 71 156 77 145 57 137 45 158 5 123Z',period:10600,delay:300}]},
   {name:'corn',box:[538,546,615,416],drift:[2.4,.54,13100],margin:5,
    path:'M556 800 Q577 698 681 731 Q605 650 582 698 Q596 635 716 666 L649 638 705 642 Q658 594 599 647 Q630 584 697 599 L682 577 721 604 733 606 Q733 579 750 563 L785 610 777 565 Q862 574 910 665 Q915 620 950 596 Q921 624 978 669 L991 693 983 720 1014 715 1017 734 1023 748 1005 776 Q1094 754 1131 664 Q1144 696 1080 801 L1078 833 Q1068 843 1071 799 L1054 814 Q1054 864 1042 830 L1026 836 1008 866 Q1054 908 1051 934 L937 931 915 907 904 884 873 896 883 924 853 923 853 945 726 938 721 917 707 909 701 878 671 891 681 932 613 929 590 913 609 855 619 829 613 824 635 808 Q555 774 583 855 Q552 842 556 800Z',
    glints:[{box:[974,656,164,195],path:'M2 141 Q114 96 157 8 Q170 40 106 145 L104 177 Q94 187 97 143 L80 158 Q80 208 68 174 L52 180 Q9 184 2 141Z',period:9700,delay:1840}]}
  ],
  front:{name:'grass',box:[0,824,1920,256],margin:8,drift:[-3.7,.65,15200],
   path:'M0 894 L58 992 159 923 110 995 Q129 965 173 959 L294 980 347 1012 345 979 362 1004 388 962 390 1003 417 980 406 1007 547 973 628 984 702 1009 792 1021 824 983 818 1013 856 991 834 1023 968 1042 1000 1080 0 1080Z M1221 907 L1320 909 1399 884 1428 894 1413 841 1449 875 1462 849 1455 886 1501 901 1554 892 1594 868 1603 898 1645 839 1632 888 1694 904 1779 947 1920 949 1920 1007 1737 996 1659 963 1536 980 1292 938Z'}
 };
 function refresh(){
  const show=home&&!home.hidden&&welcome&&!welcome.hidden&&home.dataset.keyvisual===title.original&&!quiet();
  if(!show){if(home)close(home);return}
  if(!sessions.has(home))mount(home,title)
 }
 window.nyamIllustration=Object.freeze({mount,close,stopAll});
 if(home&&welcome){
  const titleWatch=new MutationObserver(refresh);
  titleWatch.observe(home,{attributes:true,attributeFilter:['hidden','data-keyvisual']});
  titleWatch.observe(welcome,{attributes:true,attributeFilter:['hidden']});
 }
 const power=new MutationObserver(()=>{if(quiet())stopAll();refresh()});
 power.observe(root,{attributes:true,attributeFilter:['class']});
 power.observe(document.body,{attributes:true,attributeFilter:['data-turn']});
 const changed=()=>{if(quiet())stopAll();refresh()};
 document.addEventListener('visibilitychange',changed);media.addEventListener('change',changed);
 addEventListener('nyampower',changed);addEventListener('pagehide',stopAll);addEventListener('pageshow',refresh);
 refresh()
})();
