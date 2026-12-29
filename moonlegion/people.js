// Original miniature silhouettes. Local origin is the center of the face.
function floats(k){return [1,10,19,23,25,26,41,44,45,47,58,62,63,80,81,84,86,87,96,97,98,99,100,104,105,106,107,108,109,110,114,117,120,121,122,123,124,125,127].includes(k)}
function creature(k,g){
 const A='#fc7858',O='#ffa744',Y='#ffdd55',L='#9ede53',E='#59c88b',Q='#52ddd9',B='#50a9ec',V='#a889ff',P='#ff91c0',D='#675381',T='#b67850',U='#fbcb96',W=light,Z='#a3afc7',N='#47547d',F='#ffdda9'
 let C=g?cyan:'#ffce56'
 const path=(d,col,stroke=ink,w=2.7)=>p(d,col,stroke,w),line=(d,color=ink,w=2.2)=>p(d,null,color,w)
 const both=fn=>{for(let i of [-1,1])withAt(0,0,i,0,fn,1)}
 function ball(x,y,r,col,h=r){el(x,y,r,h,col,ink,2.6)}
 function head(col,w=21,h=17,dy=0){ball(0,dy,w,col,h);el(-w*.4,dy-h*.68,5,2,'#ffffff78')}
 function cheeks(y=2,s=9){eyes(y,s,g,false)}
 function muzzle(y=8){el(3,y,10,6,W);el(3,y-2,3,2,ink);line('M0 10 Q3 12 5 10',ink,1.4)}
 function animal(col,ear=0){both(()=>{
  if(ear===1)ball(14,-13,9,col)
  else if(ear===2)path('M9 -10 Q28 -28 28 -6 Q28 12 17 5Z',col)
  else path('M4 -12 L19 -26 20 -1Z',col)
 });head(col);muzzle();cheeks(-1)}
 function horns(col=W,h=1){both(()=>withAt(0,0,1,0,()=>path('M9 -7 Q22 -13 22 -29 Q31 -10 15 0Z',col),h))}
 function leaf(x,y,a=0,col=L,s=1){withAt(x,y,s,a,()=>{path('M0 0 Q-13 -13 2 -23 Q14 -6 0 0Z',col);line('M0 -2 L1 -14','#388760',1.8)})}
 function sprout(){leaf(0,-11,-.96,L,.87);leaf(0,-13,.74,E,.82)}
 function wings(col=W,bird=true){
  both(()=>path(bird?'M9 6 Q31 -3 35 -19 Q43 -7 34 1 L40 -1 Q38 8 30 10 L35 10 Q25 19 9 14Z':'M8 12 Q12 -20 32 -19 L29 -12 42 -9 Q31 -2 36 9 Q26 5 22 16Z',col))
 }
 function gem(col){path('M0 -5 L-11 -17 -4 -32 8 -27 12 -12Z',col);line('M-4 -28 L-3 -16 6 -23 M-3 -16 L1 -9',W,2)}
 function mask(col,eye=C){box(-22,-16,44,33,9,col,ink,3);box(-16,-6,34,16,6,ink);both(()=>el(9,2,3,5,eye));line('M-15 -12 h13',W,2.3)}
 function spin(n,fn){for(let i=0;i<n;i++)withAt(0,0,1,i*TAU/n,fn)}
 function petals(n,col){spin(n,()=>ball(0,-18,7,col,10))}
 function spikes(n,col){spin(n,()=>path('M-8 -15 L0 -29 8 -15Z',col))}
 function cyclops(col,iris){head(col);ball(2,0,12,W);dot(3,0,8,iris);dot(4,0,4,ink);dot(1,-3,2,W)}
 function tail(col){path('M-8 15 Q-30 29 -35 -4 Q-23 5 -12 -4Z',col)}
 function beak(){path('M-4 5 L11 5 4 12Z',O,ink,1.8)}
 function bird(col){head(col);el(2,5,16,10,W);cheeks();beak()}
 function crown(){path('M-13 -12 L-17 -26 -6 -20 0 -31 7 -20 16 -25 13 -11Z',Y);jewel(0,-17,.65)}
 function antenna(){both(()=>{line('M7 -9 Q4 -25 17 -23',ink,3);dot(17,-23,3,Y,ink,2)})}
 function legs(n){both(()=>{for(let i=0;i<n;i++)withAt(0,-10+i*8,1,0,()=>line('M12 4 L28 -2 34 6',ink,3))})}
 function cape(co){path('M-14 2 Q-11 15 -22 24 L23 24 Q12 12 14 3Z',co)}
 function person(skin,hair){
   head(skin,20,18);path('M-20 4 Q-29 -15 -8 -20 Q16 -26 22 -2 L14 -8 13 -2 6 -10 -3 -6 -1 -12 -15 -6Z',hair);cheeks(3)
 }
 function elf(){both(()=>path('M11 6 Q24 6 31 -12 L12 -8Z',F))}
 function helm(co){
  path('M-22 1 Q-23 -23 0 -22 Q24 -22 22 1 L15 -4 -2 -7 -17 -4Z',co)
  line('M-18 -6 Q0 -13 18 -6',W,2.5);jewel(0,-12,.72)
 }
 function beard(col){path('M-19 3 Q-16 20 -9 19 L-6 25 0 22 6 26 11 20 Q20 17 19 3 Q9 10 0 6 Q-10 10 -19 3Z',col)}
 function halo(col=Y){el(0,-26,18,5,null,ink,6);el(0,-26,18,5,null,col,3)}
 function tendrils(n,col){for(let j=0;j<n;j++)withAt(j*11-11*(n-1)/2,8,1,0,()=>{let d='M0 0 Q-8 20 5 15';line(d,ink,8);line(d,col,4)})}
 function dragon(col){
  horns(Y);head(col,22,18);ball(7,8,16,col,8);dot(2,7,1.6,ink);dot(12,7,1.6,ink);cheeks(-5)
 }
 function rim(col){spin(8,()=>box(-4,-27,8,10,2,col,ink,2));head(col,21,21)}
 withAt(0,-30,1,0,()=>{
 switch(k){
 case 56:legs(3);path('M-6 2 L-9 -33 -1 -27 9 -33 5 3Z',D);mask(N,Q);both(()=>ball(16,9,8,D));break
 case 57:both(()=>ball(15,-13,11,W,15));head(Y);line('M-16 -9 h32 M-15 11 h31',ink,4);cheeks();break
 case 58:legs(3);antenna();head(A,17,16);cheeks();break
 case 59:antenna();both(()=>path('M11 13 L27 -7 30 -17 33 -6 24 18Z',L));path('M-24 -10 Q0 -18 24 -10 L2 18Z',L);cheeks(-3,12);break
 case 60:legs(4);head(D,19,17);for(let j=-1;j<=1;j++)dot(j*8,-7,2.6,P);cheeks(5);break
 case 61:legs(3);line('M-11 11 Q-45 -23 -16 -25',ink,9);line('M-11 11 Q-45 -23 -16 -25',V,4);path('M-21 -32 L-6 -22 -19 -20Z',A);head(D);cheeks();break
 case 62:antenna();wings(Q);head(Y,14,16,4);cheeks(2,6);star(0,13,7,W);break
 case 63:both(()=>{ball(21,-9,13,P,17);ball(19,12,10,V);dot(24,-10,7,Y);dot(21,12,4,B)});antenna();head(U,13,16);cheeks(2,6);break
 case 64:cape(A);person(F,T);flame(0,-11,.93,A);helm(Z);break
 case 65:elf();person(F,Y);leaf(-12,-6,-.75,L,.85);jewel(0,-12,.62);break
 case 66:person(F,O);horns();beard(O);helm(Z);break
 case 67:elf();person(E,N);both(()=>path('M6 12 L11 3 13 14Z',W));break
 case 68:both(()=>path('M9 9 Q34 6 36 -15 L12 -8Z',L));head(L);cheeks(-2);path('M3 -2 L13 8 0 9Z',E,ink,2);break
 case 69:animal(D,1);both(()=>{dot(13,-9,2,W);dot(9,-12,2,W)});break
 case 70:person(U,T);for(let i=-2;i<=2;i++)ball(i*8,-13+abs(i)*3,7,T);break
 case 71:horns(B);head('#acecfa',24,18);beard(W);cheeks(-2);break
 case 72:tail(P);animal(W);path('M-5 -10 L8 -34 7 -10Z',Y);break
 case 73:wings(Q);elf();person(F,P);flower(-14,-13,5,W);break
 case 74:for(let i=-3;i<=3;i++)withAt(0,12,1,i*.54,()=>leaf(0,0,0,i%2?W:O,1.85));animal(W);jewel(0,-8,.71,A);break
 case 75:elf();person(U,L);sprout();flower(11,-10,5,P);break
 case 76:tail(T);ball(-12,14,15,T,8);person(F,T);helm(Y);break
 case 77:both(()=>{ball(15,-12,10,U);ball(16,-13,6,T)});person(U,D);beard(T);break
 case 78:wings(A);flame(0,-7,1.23,O);bird(O);jewel(0,-10,.73,A);break
 case 79:horns(W,1.18);head(T,23,18);ball(1,8,16,U,8);cheeks(-4);dot(3,14,4,null,Y,2.8);break
 case 80:both(()=>box(10,-26,9,22,2,T,ink,2));mask(T);box(-9,8,18,9,1,Y,ink,2);dot(-12,-31,5,W);break
 case 81:ball(0,-11,16,Z);mask(N,A);box(8,-13,23,10,4,Z,ink,3);box(26,-15,8,14,2,N,ink,2);break
 case 82:both(()=>ball(5,-26,5,Y));line('M0 -13 V-23');mask(P);both(()=>ball(21,-2,6,Y));break
 case 83:box(-21,-3,42,23,4,T,ink);box(-21,-18,42,17,5,O,ink);line('M-18 0 H18',ink,7);for(let j=-2;j<=2;j++)path('M'+j*7+' -2 l3 6 3 -6',W,ink,1);cheeks(-9);break
 case 84:ball(-20,1,11,null);el(-20,1,10,10,null,T,6);path('M12 8 L33 -16 38 -10 20 13Z',W);head(W);ball(0,-15,16,B,5);dot(0,-22,5,Y,ink,2);cheeks(3);break
 case 85:both(()=>ball(16,-12,9,N));person(W,N);line('M-16 5 l5 1 -3 6',B,1.5);flower(13,-13,4,A);break
 case 86:rim(Z);cyclops(N,Y);break
 case 87:rim(Y);ball(0,0,16,W);line('M0 -12 L0 0 9 -6',ink,3);dot(0,0,3,A);both(()=>dot(9,6,2,ink));break
 case 88:wings(A,false);dragon(A);break
 case 89:tail(Q);dragon(B);both(()=>line('M9 6 Q29 1 28 17',Y,3));break
 case 90:wings(E,false);dragon(L);break
 case 91:both(()=>{ball(19,-13,10,E);dot(21,-14,3,ink);line('M16 -7 h8')});head(Q,18,15,4);cheeks(4);break
 case 92:petals(8,T);head(O);both(()=>path('M10 -7 L19 -24 17 -5Z',W));cheeks();beak();break
 case 93:tail(E);head(L,24,17);cheeks(-3);line('M-15 6 h31',ink,4);both(()=>path('M8 5 L12 17 15 5Z',W,ink,2));break
 case 94:spikes(9,Z);dragon(N);gem(B);break
 case 95:wings(Y);head(E);cheeks();crown();line('M2 6 v9 l-4 3 M2 15 l5 3',A,2);break
 case 96:flame(0,23,1.92,A,O);cheeks(3,7);break
 case 97:path('M0 -31 Q-40 13 0 20 Q37 13 0 -31Z',Q);el(-8,-5,4,7,W);cheeks(5,7);break
 case 98:spin(6,()=>line('M0 -29 L0 -6 M-6 -24 L0 -18 6 -24',W,4));head('#a6f4ff',15,15);cheeks(2,7);break
 case 99:path('M1 -32 L-21 4 -7 4 -10 26 24 -9 8 -8 13 -32Z',Y);cheeks(-3,7);break
 case 100:for(let i=0;i<5;i++)ball(i%2*6-3,19-i*8,7+i*4,i%2?W:'#9de0ef',6);cheeks(-4,8);break
 case 101:wings('#a7e7fa');head(Q,16,17);leaf(-2,-10,-.8,W,.93);cheeks();break
 case 102:flame(-3,-8,1.05,A);path('M-25 18 L-12 -18 10 -18 24 18Z',N);path('M-16 -8 L-12 -18 10 -18 17 -3 5 -8 0 -2 -5 -10Z',O);cheeks(8);break
 case 103:both(()=>ball(20,5,9,T));gem(L);mask(T,L);break
 case 104:wings();person(F,Y);helm(Y);halo();break
 case 105:petals(10,O);animal(Y,1);halo();break
 case 106:wings();person(U,Y);path('M4 9 L29 4 29 17Z',Y);halo();break
 case 107:wings(W);person(F,O);halo();break
 case 108:spin(3,()=>el(0,0,32,12,null,Y,5));cyclops(W,B);break
 case 109:wings(Y);mask(W,Q);crown();break
 case 110:spikes(9,Y);cape(W);person(F,W);jewel(0,-12,1);break
 case 111:wings();animal(W);halo();break
 case 112:horns(T);cyclops('#ed8d66',A);break
 case 113:wings(D,false);horns(N,.82);head(A);cheeks();break
 case 114:tendrils(5,D);cyclops(V,E);break
 case 115:wings(A,false);head(D);cheeks();both(()=>path('M4 7 l4 7 2 -7Z',W,ink,1));break
 case 116:flame(-10,-3,1.32,A);animal(N,2);both(()=>line('M5 -5 l9 -5',A,3));break
 case 117:wings(P,false);horns(D);person('#ffcbde',V);break
 case 118:horns(A,1.22);mask(D,O);gem(A);break
 case 119:petals(7,D);path('M-19 -20 L0 -12 19 -20 16 9 0 21 -15 10Z',W);cheeks(-1);jewel(0,10,.7,A);break
 case 120:spikes(10,O);ball(0,0,22,N,22);dot(0,0,18,ink,Y,2);both(()=>el(8,2,3,5,W));star(13,-16,9);break
 case 121:path('M12 -26 Q-6 -5 22 12 Q-4 30 -20 7 Q-34 -17 12 -26Z',Y);el(-12,-1,3,5,ink);star(13,-5,10,W);break
 case 122:spikes(5,Y);head(Y,16,16);cheeks(0,7);break
 case 123:ball(0,-4,18,Q,19);cheeks(-7);ball(0,9,31,N,8);for(let j=-2;j<=2;j++)dot(j*10,9,3,Y);break
 case 124:path('M-1 12 L-38 -12 -24 -12 -34 -29 8 -17Z',B);head(Q,17,15,4);cheeks(4,7);break
 case 125:flame(-5,-2,1.18,O);head(T,20,19);for(let j=0;j<3;j++)dot(j*10-10,-9,3,'#925253');cheeks(5);break
 case 126:antenna();ball(0,0,23,W,21);mask(N,Q);box(-8,14,16,6,3,O,ink,2);break
 case 127:head(V,20,20);withAt(0,4,1,-.36,()=>el(0,0,34,7,null,Y,4));cheeks(-5,8);break
 }
 })
}
