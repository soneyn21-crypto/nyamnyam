// Wild silhouettes are drawn around the animal's feet, facing right.
const hideColors=[
 '7793bc eeb260 ff7354 93cf55 74d8ff 89df9a f9c653 b46bd5',
 '6476dd c89ce9 80cedf ffe6bb 83ccff cc826c f96550 8294bb',
 '9ec747 90ce57 52b791 add955 c8da68 a6cc4a 71c9a0 90d953',
 'ff614e 696185 75dafa fff0c7 5495ea b28460 b1a7ee c866ae',
 '5386dd 65bc92 ffd836 72deda 75bd95 c476cb 5ba5e9 ff794e',
 '8edfd6 d47a4b 7495a8 f05855 b68459 86baa7 dba581 fff3df',
 'd77b48 f0aa55 9793b1 95cb51 b45047 ed6469 74d4c9 9ed851',
 'ab74ca ffc961 eebe45 e56051 6ba7af ffd563 a8588e 91d061',
 'ecfcff 94bcda 9585a2 e8b889 bceffc 76bade b7eeff 9e81ec',
 'da895b a4c35f cb7358 70c685 c6aa62 59cde4 e4a662 f6bf41',
 'ce7441 ad7757 b2536d edab39 facf44 b4a1da 77ecff b87959',
 '8b99a9 80d4c9 acc5d4 c47152 bdcde2 656c97 ffb859 90a5b6',
 'a686c8 c26d93 726492 9b66b4 eb73a0 72769c a471b2 9f526e',
 'e4584a d95974 666888 9d63ce f7aa65 e95944 a386b5 b7665f',
 '83c662 70a7c7 ed9961 a1cd62 ebc270 7ac8ab b187cb e86554',
 'a986fa 7cbde8 7374d6 e691ed ffc159 c8a3ee 88a1df a6daee'
].flatMap(s=>s.split(' ').map(h=>'#'+h))
function wildBody(k,good,t,walk,atk){
 const i=k-128,f=i>>3,j=i%8,fly=f===1||f===3||[45,48+6,57,58,69,70,84,89,99,109,116,121,122,123].includes(i)
 let bob=fly?6+3*sin(clock*5+i):abs(sin(walk))*3+sin(clock*3+i)*1.2
 withAt(atk*5,-bob,1,.07*atk,()=>{
  if(f===1||f===3)for(let sign of [-1,1]){
   let flap=sin(clock*(f===1?9:5)+i)*.25
   withAt(sign*7,-30,sign,.02+flap,()=>{
    const co=hideColors[i]
    p(f===1?'M0 7 Q13 -25 43 -34 L40 -25 52 -22 Q41 -12 48 1 Q27 -10 29 5 Q17 1 12 12Z':'M0 10 L12 -22 21 -19 39 -35 37 -22 49 -24 Q36 -6 43 10 Q22 -1 20 13Z',co,ink,3)
    p('M8 5 Q25 -27 38 -23 L30 -17 40 -16 35 -6 Q28 -12 22 -3Z',j%2?'#53295e92':'#ffe296c9')
    p('M10 -2 Q24 -25 39 -27 M25 -15 L28 -5',null,ink,2)
   },1)
  }
  sprite('beast'+i,0,0,116,102,93,()=>drawBeast(i),1.65)
  if(good){
   let level=tierOf(k),path=G.paths[k]||0
   if(level){
    let hue=path>=2?'#ef9afb':'#ffdf79'
    for(let sign of [-1,1])withAt(17*sign,-14,sign,0,()=>{
     if(path<2)p('M-4 3 L-5 -5 5 -12 13 -5 10 3Z',hue,ink,2)
     else{el(6,-7,5,8,hue,ink,2);star(6,-7,5)}
     if(level===2){
      if(path%2)jewel(12,-15,.86,hue)
      else p('M5 -8 L12 -23 15 -6Z',hue,ink,2)
     }
    },1)
   }
   let y=f===0?-12:-10
   p('M-16 '+(y-6)+' q16 8 30 0 l-3 7 -14 4 -13 -4Z',t>1?'#8e62e4':cyan,ink,2)
   jewel(0,y,t>=2?.96:.72,t>=2?gold:cyan)
   if(t)for(let sign of [-1,1])withAt(sign*15,y,sign,0,()=>p('M-3 0 L8 -8 5 1 10 0 4 6 -2 4Z',t===3?gold:cyan,ink,1.8),1)
  }
 })
}
function drawBeast(i){
 const j=i%8,f=i>>3,C=hideColors[i],W=light,Y=gold,Q=cyan,N='#565478',D='#8e5c45',P='#ff92b3',R='#f05756',K='#4c375d',L='#97d94f',F='#ffdea9',B='#68b9f6',V='#ae7aef'
 const shape=(d,col=C,w=2.7)=>p(d,col,ink,w),line=(d,col=ink,w=2.4)=>p(d,null,col,w)
 const ball=(x,y,w,h=w,col=C)=>el(x,y,w,h,col,ink,2.7),rod=(d,color,w)=>{line(d,ink,w+4.8);line(d,color,w)}
 const pair=fn=>{for(let a of [-1,1])withAt(0,0,a,0,fn,1)}
 const at=(x,y,fn,s=1,a=0)=>withAt(x,y,s,a,fn)
 const face=(x=0,y=0,d=8)=>at(x,y,()=>eyes(0,d,false))
 const oval=(x,y,w,h,col=C)=>{ball(x,y,w,h,col);el(x-w*.38,y-h*.64,w*.28,2,'#ffffff77')}
 const gem=(x,y,col=Q,s=1,a=0)=>at(x,y,()=>{shape('M-8 0 L-10 -13 -1 -25 8 -17 6 1Z',col);line('M-8 -13 L0 -8 -1 -22 M0 -8 L1 0',W,1.9)},s,a)
 const ears=(col=C)=>pair(()=>shape('M9 -5 L21 -26 23 0Z',col))
 const horns=(col=W,s=1)=>pair(()=>at(12,-8,()=>shape('M-5 -2 Q8 -5 14 -21 Q18 -5 4 6Z',col),s))
 const tusks=()=>pair(()=>shape('M7 8 L11 19 15 7Z',W,2))
 const crest=(col=Y)=>shape('M-15 -12 L-18 -27 -7 -21 0 -31 8 -21 18 -27 15 -12Z',col)
 const eye=(x,y,r=9,col=P)=>{ball(x,y,r,r,W);dot(x+1,y,r*.66,col);dot(x+2,y,r*.42,ink);dot(x,y-2,r*.2,W)}
 const leaf=(x,y,a,col=L)=>at(x,y,()=>{shape('M0 0 Q-18 -16 0 -24 Q13 -12 0 0',col);line('M0 -17 V-3',ink,1.6)},1,a)
 const tail=(co=C)=>shape('M-10 -9 Q-41 -3 -46 -34 Q-32 -19 -13 -28Z',co)
 const feet=(col=C)=>pair(()=>{ball(12,-6,8,5,col);line('M14 -6 l1 3',W,1.6)})
 const body=(co=C)=>{feet();box(-14,-30,28,24,8,co,ink,3)}
 const paw=(x,y,col=C)=>{ball(x,y,10,7,col);shape('M'+x+' '+y+' l7 -1 4 5 -10 1Z',W,1.6)}
 const reptile=(color,kind=0)=>{
   if(kind===1)horns(Y,1.07)
   if(kind===2)pair(()=>shape('M11 -7 L33 -18 24 -3 30 -1 11 5Z',color))
   oval(0,-2,21,17,color)
   if(kind===3)gem(0,-14,W,.69)
   ball(6,7,17,8,kind===1?F:color);dot(4,5,1.7,ink);dot(14,5,1.7,ink)
   line('M-3 10 Q6 14 18 9',ink,1.6)
   shape('M11 11 l6 -1 -2 6Z',W,1.3)
   face(0,-4,8)
 }
 const animal=(color=C,kind=0)=>{
   if(!kind)ears(color)
   if(kind===1)pair(()=>ball(16,-12,9,9,color))
   if(kind===2)horns()
   oval(0,0,21,17,color);el(4,8,12,7,W);el(5,5,4,3,ink);face(0,-2)
 }
 const helmet=(col=N)=>{shape('M-23 0 Q-21 -27 0 -23 Q22 -24 23 0 L5 -6 0 1 -4 -6Z',col);line('M-16 -10 Q-8 -20 4 -18',W,2);jewel(0,-12,.73,Y)}
 const hat=(col=K)=>{shape('M-19 -12 L3 -36 16 -28 9 -26 18 -12Z',col);ball(0,-12,28,5,col);star(2,-22,6,Y)}
 const wings=(co,bat=false)=>pair(()=>shape(bat?'M9 1 Q19 -21 40 -16 L32 -9 41 1 Q31 -2 28 10 L17 3Z':'M11 6 Q35 2 38 -17 Q44 3 36 2 L39 7 Q31 17 12 11Z',co))
 const bone=()=>{oval(0,-2,19,15,W);box(-11,6,23,10,4,W,ink,2);pair(()=>{dot(8,0,5,ink);dot(9,-1,1.6,V)});line('M0 11 v4 M5 11 v4 M-5 11 v4')}
 const hooded=(col=C)=>{shape('M-24 11 Q-31 -17 0 -28 Q29 -16 25 12 L12 18 -16 17Z',col);ball(1,3,17,12,ink);pair(()=>el(8,2,3,5,Q))}
 const spin=(n,fn)=>{for(let a=0;a<n;a++)at(0,0,fn,1,a*TAU/n)}
 const gear=(x,y,col=N)=>at(x,y,()=>{spin(8,()=>box(-5,-24,10,12,2,col,ink,2));ball(0,0,17,17,col);ball(0,0,9,9,Y)})
 const legs=(count=3)=>pair(()=>{for(let n=0;n<count;n++)rod('M13 '+(-31+8*n)+' l17 -6 7 10',C,4)})
 const bladeArm=(a=.4)=>at(25,-14,()=>blade(0),.74,a)
 if(f===0){
  tail();paw(-16,-6);paw(11,-6)
  if(j===2)flame(-43,-29,1.1,Y,R)
  if(j===3){ball(-19,-33,15,12,L);leaf(-18,-37,-.7);flower(-13,-41,4,W)}
  if(j===0||j===4||j===7)for(let a=0;a<3;a++)gem(-25+a*10,-28,j===0?N:j===4?Q:P,.72+a*.12,(a-1)*.44)
  if(j===5)for(let a=0;a<3;a++)ball(-24+8*a,-34-6*(a%2),6,6,V)
  if(j===6)shape('M-36 -19 L-44 -46 -28 -39 -20 -57 -17 -22Z',Y)
  oval(-5,-21,26,15)
  if(!j)for(let a=-2;a<=0;a++)box(a*10-5,-40,13,20,5,N,ink,2)
  at(11,-30,()=>{
   if(j===1)shape('M-6 -5 L17 -35 8 -6Z',W)
   reptile(C,[0,0,1,0,3,2,1,2][j])
   if(!j)helmet(N)
   if(j===5)line('M8 14 v6 l6 3',L,4)
   if(j===7)horns(P,.79)
  })
  return
 }
 if(f===1||f===3){
  if(f===1){
   rod('M-2 -21 Q-20 0 -38 -11',C,8)
   at(-38,-11,()=>shape('M0 0 L-12 -14 6 -10Z',j===1?L:Y))
   pair(()=>shape('M5 -18 L17 -4 16 -16 22 -10 15 -24Z',W))
  }else{tail();feet();pair(()=>paw(18,-14));if(j===0)flame(-42,-30,1.28,Y,R)}
  oval(0,-24,17,f===1?12:19);el(0,-17,10,8,F)
  at(1,f===1?-38:-43,()=>{
   if(j===1)ears(K)
   if(j===3)el(0,-27,20,5,null,Y,4)
   if(j===4||f===3&&j===2)for(let a=-1;a<=1;a++)gem(a*10,-10,Q,.92,a*.43)
   if(j===6)pair(()=>flame(11,-10,1.26,f===1?R:V))
   reptile(C,[1,2,2,1,0,1,0,2][j])
   if(j===0)crest(f===1?Q:Y)
   if(j===2&&f===1)shape('M-13 -14 L25 -31 4 -14Z',W)
   if(j===5)pair(()=>shape('M9 9 L18 25 17 6Z',W))
   if(j===7)f===1?helmet():jewel(0,-14,1.25,P)
   if(f===3&&j===1)horns(R)
   if(f===3&&j===5)helmet(D)
   if(f===3&&j===6)pair(()=>rod('M12 11 q16 -8 22 5',W,2))
  },f===1?.91:1.1)
  return
 }
 if(f===2){
  body(j===0?R:D)
  if(j===7)at(0,-12,()=>animal(N),.83)
  at(0,j===7?-43:-32,()=>{
   pair(()=>shape('M9 -8 Q25 -7 38 -18 Q36 3 12 5Z'))
   oval(0,0,22,17);shape('M2 -5 L12 6 0 7Z','#65a54d',1.9);face(0,-3)
   pair(()=>shape('M10 12 l4 -7 1 8Z',W,1.6))
   if(!j){crest();jewel(0,-19,.84,R)}
   if(j===1){helmet(Y);ball(0,-12,6,6,W)}
   if(j===2){box(-21,-11,43,14,5,K,ink,2);pair(()=>el(8,-4,3,4,W))}
   if(j===3||j===7){shape('M-22 -8 Q-20 -25 2 -18 L22 -14 21 -8Z',R);leaf(-10,-15,-.72,j===3?B:Y)}
   if(j===4)leaf(1,-13,.6)
   if(j===5)pair(()=>{ball(10,-8,9,9,N);dot(10,-9,5,Q)})
   if(j===6)hat(V)
  })
  if(j===0||j===2)bladeArm()
  if(j===1){rod('M17 -9 L33 -46',D,4);shape('M17 -48 Q32 -58 44 -35 L30 -42Z',N)}
  if(j===3){rod('M15 -16 L42 -16',D,5);line('M29 -36 Q47 -18 29 0',Y,4)}
  if(j===4||j===6){rod('M24 -8 V-48',D,4);ball(24,-49,8,8,j===4?P:Q)}
  if(j===5){ball(23,-13,13,13,K);line('M22 -26 l7 -8',Y,3);star(29,-36,10,Y)}
  return
 }

 // Larger wildlife use different body plans, including legless and inanimate enemies.
 if(f===7||i===37||i===39){legs(i===56?4:3);oval(0,-20,19,15)}
 else if([44,49,50,51,52,65,66,68,75,78,95,112,113,114,117,119,124,125,127].includes(i)){tail();oval(-5,-21,23,16);pair(()=>paw(14,-7))}
 else if(f!==10&&f!==11&&![32,36,38,53,55,72,76,77,79,103,105,109,115,121,123].includes(i))body([42,44,47,98,100,102,107].includes(i)?K:C)
 at(0,-30,()=>{
 switch(i){
 case 32:rod('M-39 13 Q-31 31 -7 21 T11 -3',C,15);pair(()=>shape('M12 0 L29 -21 32 7Z',Q));reptile(C,1);gem(0,-17,Q,.58);break
 case 33:ball(-11,3,21,21,L);at(7,3,()=>reptile(C,0),.87);pair(()=>leaf(12,-7,.5,P));break
 case 34:tail(Y);pair(()=>shape('M15 8 L36 -14 22 -11 33 -26 9 -10Z',Y));oval(0,1,19,14);face();break
 case 35:pair(()=>ball(14,-6,12,18,B));oval(0,0,16,14,F);face();ball(0,-15,7,7,W);shape('M-11 18 Q-20 1 -28 17 Q-36 31 -11 23',Q);break
 case 36:case 55:case 72:case 76:
  ball(0,18,29,10);ball(-5,11,23,9)
  if(i===76)ball(-1,-3,26,25,Y)
  if(i===55)for(let a of [-1,1])leaf(10*a,-9,.76*a)
  if(i===72){spin(9,()=>shape('M-8 -12 L0 -27 8 -12Z',F));ball(0,0,18,18,K);eye(2,1,10,Y)}
  else{reptile(C,i===36?2:0);line('M8 12 v7 l5 3',R,3)}
  break
 case 37:for(let a of [-1,1])rod('M'+a*8+' 7 q'+a*35+' 33 '+a*29+' -16 t'+a*9+' -1',V,7)
  oval(0,-6,21,23);eye(0,-4,13,Y);break
 case 38:tail();shape('M-10 11 L-20 -26 10 -9Z',N);oval(0,0,26,15);face();shape('M9 5 L48 -10 16 10Z',Q);break
 case 39:pair(()=>shape('M14 9 Q37 3 26 -20 L38 -8 42 -21 Q56 9 19 15Z'));oval(0,7,19,13);face(0,5);flame(0,-6,.92,Y,R);break
 case 40:case 45:case 47:bone()
  if(i===40){shape('M-29 -10 Q-31 -24 -17 -19 Q0 -40 17 -19 L30 -24 23 -8Z',K);jewel(0,-17,.95);bladeArm()}
  if(i===45){shape('M-21 -8 Q-16 -28 19 -14 L21 -8Z',R);rod('M22 15 V-11',D,4);ball(23,-14,13,14,Q);line('M14 -18 l15 12 M15 -7 l11 -13')}
  if(i===47){hat(N);ball(16,11,10,12,D);rod('M18 8 l10 -21',Y,4);dot(15,12,4,ink)}break
 case 41:box(-17,-21,34,45,9,D,ink,3);for(let n of [-15,16])box(-20,n,40,5,2,N,ink,2);face();flame(0,-18,.9,Y,R);break
 case 42:animal(C,1);helmet(B);rod('M24 -20 v35 M10 7 Q23 26 38 7',N,6);break
 case 43:wings(L);oval(0,-1,19,18);face(0,-4);shape('M0 2 Q24 -4 10 14Z',Y);leaf(-4,-14,-.33,Y);break
 case 44:box(-23,-17,46,33,11,D,ink,3);line('M-16 -8 H12 M-5 11 H16',F,2);face();leaf(-8,-16,-.7);break
 case 46:animal(C,1);shape('M-23 -7 L-18 -21 16 -17 24 -8Z',B);bladeArm();break
 case 48:wings(R,true);rod('M-12 12 Q-48 -32 -17 -28',D,6);shape('M-21 -35 L-7 -26 -22 -22Z',R);at(0,0,()=>spin(10,()=>ball(0,-19,8,8,D)));animal(Y);tusks();break
 case 49:animal();tusks();pair(()=>shape('M11 -8 L22 -11 18 -3Z',D));break
 case 50:animal(C,2);shape('M2 6 L22 -14 17 9Z',W);break
 case 51:pair(()=>leaf(13,1,.9,Q));oval(0,1,18,15,F);leaf(0,-9,-.49);leaf(0,-9,.75);face();break
 case 52:at(4,-6,()=>animal(D),.82);rod('M22 15 V-27',Y,4);shape('M17 -23 L23 -39 30 -23Z',W);break
 case 53:spin(6,()=>{ball(0,-17,13,15);dot(0,-23,3,F)});ball(0,0,14,14,K);face(0,-1,6);tusks();break
 case 54:wings(B);oval(0,0,19,17,F);leaf(2,-11,.36,Q);face();shape('M-2 3 L15 4 7 12Z',Y);break
 case 56:oval(0,1,21,17);for(let a=-1;a<=1;a++)eye(a*11,-3,5,R);tusks();crest();break
 case 57:case 58:case 61:case 79:
  pair(()=>{ball(17,-9,11,17,i===79?Y:W);line('M4 -8 l10 -18',ink,3);dot(14,-26,4,K)})
  oval(0,3,18,14);face(0,1)
  if(i===57)flame(0,21,1,Y,W)
  if(i===58)shape('M11 14 L42 1 11 5Z',N)
  if(i===61)ball(13,16,10,9,Y)
  if(i===79)gem(0,-9,R,.72)
  break
 case 59:ball(0,-17,17,13,N);oval(0,4,18,13);face(0,4);break
 case 60:ball(0,-4,23,20,B);line('M0 -21 V3 M-21 -6 h42',N,3);oval(0,9,15,10);face(0,9,6);break
 case 62:for(let a=3;a>=0;a--)ball(-9*a,4-6*a,11,10,R);animal(C,2);tusks();break
 case 63:pair(()=>shape('M13 13 L29 -23 Q47 -8 23 19Z',L));shape('M-22 -13 Q0 -21 22 -13 L2 14Z');face(0,-5,11);break
 case 64:pair(()=>paw(21,12,W));horns(B);ball(0,-2,24,24);oval(1,2,17,13,'#90c2ec');face();tusks();break
 case 65:animal();pair(()=>gem(14,-7,Q,.77,.53));break
 case 66:pair(()=>ball(16,1,15,18));oval(0,0,21,20);face(0,-4);pair(()=>shape('M9 6 Q22 21 27 5 Q23 30 8 14Z',F));rod('M3 3 Q0 27 14 20',C,8);break
 case 67:animal(C,1);ball(0,-19,21,5,W);ball(-5,-26,6,6,Y);break
 case 68:animal(C,1);pair(()=>ball(18,-7,5,9,P));shape('M-20 10 Q0 16 20 10 L20 18 -22 17Z',B);break
 case 69:wings(B,true);animal();pair(()=>gem(12,6,Q,.62,PI));break
 case 70:spin(6,()=>gem(0,-10,W,.95));oval(0,0,15,15);face();break
 case 71:hooded();hat(B);rod('M22 17 V-16',N,4);gem(23,-14,Q,.68);break
 case 73:pair(()=>shape('M14 9 L30 -15 17 -13 24 -26 8 -15Z',L));reptile(C,3);eye(0,-7,7,R);break
 case 74:at(0,31,()=>legs());rod('M-4 7 Q-44 -29 -14 -25',C,7);shape('M-22 -32 L-7 -20 -23 -18Z',R);oval(0,3,19,14);face();break
 case 75:for(let a=-2;a<=2;a++)at(0,5,()=>shape('M-7 -8 L0 -30 6 -7Z',L),1,a*.58);oval(3,6,18,12);face(0,5);flower(-8,-15,5,P);break
 case 77:shape('M-17 6 Q-19 -9 3 -34 Q39 19 5 20 Q-12 21 -17 6');face(0,3);leaf(-8,13,-1.25);break
 case 78:animal();pair(()=>shape('M8 -12 L27 -32 21 -3Z',F));box(-17,9,37,9,3,R,ink,2);break
 case 80:box(-25,-23,50,46,8,D,ink,3);box(-25,-6,50,19,5,K,ink,2);pair(()=>{shape('M6 -6 l4 10 6 -10',W);eye(11,-15,6,Y)});line('M-24 -5 h48 M-24 14 h48',Y,3);break
 case 81:rod('M-14 22 L8 -18',D,8);shape('M-23 -19 L1 -13 25 -24 Q16 -6 25 4 L4 -2 -24 1Z',N);eye(1,-9,8,R);break
 case 82:pair(()=>shape('M0 -14 Q19 -22 29 -11 L26 18 Q9 12 0 19Z',F));line('M0 -14 V18',D);eye(0,-2,11,V);break
 case 83:rod('M0 12 Q-12 -5 4 -19',P,11);shape('M-31 2 L-4 9 Q28 -4 18 19 L-4 22Z',Y);face(0,13,6);ball(2,-17,10,10,V);break
 case 84:wings(K,true);ball(0,0,21,21);ball(0,0,16,16,Y);face();break
 case 85:ghost(0,-11,1.22,V);shape('M-20 -2 H20 L4 14 12 23 H-12 L-4 14Z',Y);break
 case 86:rod('M0 1 V24 h9 M0 15 h9',Y,6);gem(0,1,Q,1.34);eye(-1,-10,8,B);break
 case 87:ball(0,4,19,19);box(-16,-17,32,10,4,Y,ink,2);face(0,4);flame(2,-14,1,Q,V);break
 case 88:case 89:case 90:case 91:case 92:case 93:case 94:case 95:
  if(i===89)pair(()=>ball(20,-9,15,9,Q))
  if(i===91)rod('M-27 16 H27',D,8)
  if(i===92)spin(10,()=>shape('M-7 -18 L4 -27 8 -13Z',W))
  if(i===93)pair(()=>rod('M17 9 Q38 5 30 -15',R,8))
  if(i===94)gear(-12,-9,N)
  if(i===95)ears()
  box(-18,-16,37,34,7,C,ink,3);box(-13,-8,27,15,5,K,ink,2);pair(()=>dot(7,-1,3,i%2?Q:Y))
  if(i===88){gear(12,16);gear(-13,16);rod('M8 8 L37 -8',N,9)}
  if(i===89)shape('M13 0 L37 -9 15 6Z',Y)
  if(i===90)pair(()=>box(15,-9,14,30,5,N,ink,3))
  if(i===91)shape('M11 6 L38 -18 27 9Z',W)
  if(i===94)line('M0 -25 v14 M-7 -18 h14',R,5)
  if(i===95)pair(()=>paw(13,20))
  break
 case 96:case 97:case 98:case 99:case 100:case 101:case 102:case 103:
  if(i===96||i===99)wings(K,true)
  if(i===98)animal()
  else if(i===103){shape('M-14 -25 H14 L23 -8 14 24 H-14 L-23 -8Z',D);line('M0 -19 V15 M-11 -7 H11',Y,4);eye(0,3,8,R)}
  else if(i===101){hooded(K);box(-20,-28,40,15,4,K,ink);ball(0,-14,25,5,K);bladeArm()}
  else{
   ball(0,-4,23,21);oval(0,0,17,14,'#ffe3dd');face(0,0,7)
   if(i===96)shape('M-21 -4 Q-20 -26 2 -21 Q18 -21 20 -3 L10 -8 0 0 -9 -11Z',K)
   if(i===97){shape('M-23 -5 Q-22 -36 19 -12 L18 -6Z',W);line('M0 -23 v13 M-5 -18 h10',R,3)}
   if(i===100)for(let a=-1;a<=1;a++)flower(a*12,-17,5,R)
   if(i===102){hat();ball(24,6,10,13,Q)}
   if(i===99){ears();rod('M20 19 Q35 0 20 -15',Y,3)}
  }
  if(i===96||i===98)tusks()
  break
 case 104:case 105:case 106:case 107:case 108:case 109:case 110:case 111:
  if(i===104||i===107||i===111)wings(N,true)
  if(i===105){spin(7,()=>flame(0,-9,.86,R));eye(0,0,18,Y)}
  else if(i===109){flame(0,0,1.75,Y,R);bladeArm();hooded(K)}
  else if(i===111)reptile(C,1)
  else{hooded();horns(i===104?Y:W);if(i===106)helmet();if(i===108)jewel(0,-13,1.3);if(i===110)pair(()=>{for(let a=0;a<4;a++)ball(20+5*a,13-a*7,5,5,N)})}
  if(i===104)rod('M22 19 L32 -24',Y,5)
  break
 case 112:tail();at(5,-3,()=>reptile(C,0),1.17);tusks();pair(()=>line('M4 -9 L16 -14',D,3));break
 case 113:spin(8,()=>ball(0,-19,9,9,B));reptile(C,1);gem(4,6,W,.74,.4);break
 case 114:for(let a=-2;a<=1;a++)gem(10*a,-5,R,1,a*.4);at(12,6,()=>reptile(C),.86);break
 case 115:tail();leaf(-8,-8,-.6,R);reptile(C,2);break
 case 116:wings(N,true);shape('M-21 1 L-34 -24 7 -16 37 7 0 12Z');face(-7,-3,7);break
 case 117:rod('M-3 15 Q21 7 4 -20',C,12);at(5,-20,()=>reptile(C),.8);leaf(-8,-29,-.69);break
 case 118:ball(0,-4,21,21);line('M-11 9 Q-27 -15 -1 -18 Q23 -12 7 3 Q-4 7 -3 -7',K,4);ball(6,14,16,9,F);face(4,14,7);break
 case 119:shape('M-26 10 L-23 -19 -17 -13 -10 -30 4 -15 14 -21 17 11Z',R);at(11,4,()=>reptile(C,0),.81);break
 case 120:pair(()=>at(24,1,()=>reptile(B,1),.78));at(0,-10,()=>reptile(C,1));jewel(0,-26,1);break
 case 121:tail();oval(2,0,27,19);face();shape('M-18 9 Q3 15 24 6 Q0 31 -18 9Z',W);star(-9,-10,7,Y);break
 case 122:wings(B);hooded();star(0,-15,13,Y);bladeArm();break
 case 123:for(let a=-2;a<=2;a++)rod('M'+a*7+' 0 q10 11 0 20',P,4);shape('M-24 1 Q-19 -35 5 -27 Q24 -19 24 1Z');face(0,-9);break
 case 124:spin(10,()=>gem(0,-12,Y,.72));animal(F);star(0,-12,7);break
 case 125:pair(()=>leaf(11,7,.88,V));animal();jewel(0,-13,1.17);break
 case 126:gear(0,0);eye(0,0,12,Q);at(0,0,()=>el(0,0,36,7,null,Y,3),1,-.5);break
 case 127:rod('M2 16 L1 -8',C,14);at(2,-10,()=>{animal(C,2);gem(1,-14,Q,.9);star(14,1,6)},.88);break
 }
 })
}
