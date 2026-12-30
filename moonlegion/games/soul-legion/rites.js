// A cast is one saved mine with several footprints. All pieces resolve together,
// so standing on the intersection never multiplies damage. Geometry is frozen at cast time.
const riteNames=['쇄도하는 뿔','폭풍 쐐기','폭약 삼각진','홍련 부채','해구의 눈','함대 일제사격','사냥꾼의 발톱','여왕의 그물','서리꽃','유리 회오리','황금 덫','쌍열 증기포','핏빛 장미','십자 균열','대지 파쇄','삼중 성궤']
function riteFamily(u){return u.markRite!=null?u.markRite:u.crown?Lodge.lords[u.crown-1].rite:u.regent?Realm.chief(u.regent-1,Realm.index(u)).rite:(u.k-128)>>3}
function channel(u){
 return u&&!u.good&&(u.alpha||u.regent)&&G.mines.find(m=>m.rite!=null&&!m.good&&m.source===u.id&&m.t>0)
}
function riteShape(f,origin,v,g){
 const zones=[],a=ang(origin,v),d=dist(origin,v),dx=cos(a),dy=sin(a),w=g*4
 // Coordinates along and across the line of attack, relative to the locked target.
 const point=(along,side)=>({x:v.x+along*dx-side*dy,y:v.y+along*dy+side*dx})
 const disk=(x,y,r,hole=0)=>zones.push({...point(x,y),r,hole})
 const bar=(x,y,len,dir,r)=>zones.push({...point(x,y),len,dir:a+dir,r})
 const spoke=(angle,len,r,start=-d)=>bar(start,0,len,angle,r)
 switch(f){
  case 0:spoke(0,d+145,46+w);disk(115,0,78+w);break
  case 1:for(let sign of [-1,1])spoke(.67*sign,206,32+w,-29);disk(-31,0,75);break
  case 2:disk(0,0,82+w);for(let sign of [-1,1])disk(-115,sign*115,63+w);break
  case 3:for(let n=-1;n<=1;n++)spoke(.39*n,d+126,31+w);break
  case 4:disk(-93,0,169+w,69);break
  case 5:for(let i=-1;i<=1;i++)bar(i*105,-130+96*i,260,PI/2,32+w);break
  case 6:for(let i=-1;i<=1;i++)bar(-117,i*79,220,.22,22+w);break
  case 7:for(let i=0;i<3;i++)bar(-184*cos(i*PI/3),-184*sin(i*PI/3),368,i*PI/3,20+w);break
  case 8:disk(0,0,66+w);for(let i=0;i<6;i++)disk(147*cos(i*PI/3),147*sin(i*PI/3),47+w);break
  case 9:disk(0,0,67+w);disk(0,0,218+w,154);break
  case 10:for(let sign of [-1,1])bar(-113,sign*62,200,-sign*.27,38+w);disk(91,0,72);break
  case 11:for(let i of [-1,1])bar(-d,i*42,d+171,0,37+w);break
  case 12:for(let i=0;i<5;i++)disk(74*cos(i*TAU/5),74*sin(i*TAU/5),76+w);break
  case 13:bar(-208,0,416,0,35+w);bar(0,-208,416,PI/2,35+w);break
  case 14:spoke(0,d+27,41+w);for(let n of [-1,1])spoke(n*.96,190,47+w,0);break
  case 15:for(let i=0;i<3;i++)disk(98*cos(i*TAU/3),98*sin(i*TAU/3),119+w,58);break
 }
 return zones
}
function riteContains(z,v){
 let x=v.x-z.x,y=v.y-z.y
 if(z.len){
  const dx=cos(z.dir),dy=sin(z.dir),t=clamp(x*dx+y*dy,0,z.len)
  x-=dx*t;y-=dy*t
 }
 const sq=x*x+y*y
 return sq<=z.r*z.r&&(!z.hole||sq>=z.hole*z.hole)
}
// The scatter planner accepts disks. Provide a short chain for each lane and
// sample the perimeter of hollow rings, keeping the central refuge passable.
function riteObstacles(m){
 if(!m.zones)return [m]
 const out=[]
 for(const z of m.zones){
  if(z.len){
   const n=Math.ceil(z.len/(1.4*z.r))
   for(let i=0;i<=n;i++)out.push({x:z.x+cos(z.dir)*z.len*i/n,y:z.y+sin(z.dir)*z.len*i/n,r:z.r})
  }else if(z.hole){
   let mid=(z.r+z.hole)/2
   for(let i=0;i<12;i++)out.push({x:z.x+mid*cos(i*TAU/12),y:z.y+mid*sin(i*TAU/12),r:mid-z.hole})
  }else out.push(z)
 }
 return out
}
function castRite(u,v,borrowed=false){
 const f=riteFamily(u),origin=borrowed?H:u
 const s=borrowed?.36:1.68-.10*u.grade-(u.rage?.16:0)
 const col=borrowed?cyan:ranges[f][6]
 G.mines.push({rite:f,zones:riteShape(f,origin,v,u.grade),x:v.x,y:v.y,
  source:u.id,k:u.k,t:s,s,good:borrowed,col,
  d:borrowed?(23+G.level*2.4)*(1+u.grade*.23):u.dmg*(1.55+.17*u.grade)})
 if(!borrowed)sound('warn')
 else{
  fx('text',H.x,H.y-139,cyan,.82,22,{s1:riteNames[f],dx:0})
 }
}
function disruptRite(u){
 const m=channel(u)
 if(!m)return
 G.mines=G.mines.filter(b=>b!==m)
 u.secret=true;u.interrupted=G.time;G.hunt.checkpoint=true
 fx('breakRite',u.x,u.y-49,gradeColors[u.grade],.61,128)
 sound('guard')
 if((!u.seals||u.open>G.time)&&typeof punch==='function')punch(1.14,H,u,cyan)
}
function releaseRite(m,u,targets){
 fx('rite',m.x,m.y,m.col,.42,1,{zones:m.zones,rite:m.rite,good:m.good})
 const f=m.rite,attacker={good:m.good,owner:u.id,sortie:m.sortie,x:u.x,y:u.y,k:u.k,echo:true}
 let drained=0
 for(const v of targets){
  if(v.hp<=0||!m.zones.some(z=>riteContains(z,v)))continue
  const hp=v.hp
  hurt(v,m.d*(u.regent&&!u.good&&v!==H?1.45:1),attacker,f===0||f===14?440:80)
  if(v.hp>=hp)continue
  if(f===12)drained+=min(hp,hp-v.hp)*.22
  if(v.hp<=0)continue
  if(f===4||f===9)nudge(v,m.x,m.y,-520)
  if(f===7||f===8||f===10)v.slow=max(v.slow||0,1.15)
  if(f===3||f===6||f===13)status(v,'침식',1.45)
  if(f===1||f===11)status(v,'냉각',1.35)
 }
 if(drained)heal(u,min(u.max*.025,drained),true)
 sound('hit')
}
