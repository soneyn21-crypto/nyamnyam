let selected=0
function book(k=chapter*32){
 if(mode==='book'){mode='play';return}
 if(!['pause','play'].includes(mode))return
 selected=k;mode='book';clearInput();save()
}
function emblem(x,y,s){
 withAt(x,y,s,0,()=>{
  frame(-26,-23,52,46,13,grad(-25,25,'#614288','#241c37'))
  bothPages()
 })
 add(x-26*s,y-23*s,52*s,46*s,()=>book())
}
function bothPages(){
 for(let j of [-1,1])withAt(0,0,j,0,()=>{
  p('M0 -8 Q9 -15 16 -11 V11 Q7 8 0 13Z',cream,ink,2)
  p('M4 -4 l8 -2 M4 2 l8 -2',null,'#aa704e',2)
 },1)
 jewel(0,1,.61)
}
function codexScreen(){
 const scale=min(1,W/919,(B-26)/701),x=W/2,y=B/2
 const F=selected>>3,wild=F>=16,R=wild?rangeOrder.indexOf(F-16)>>2:F>>2,entry=atlas[selected],row=lineages[F],list=friends(),bands=muster(list)
 const here=list.filter(u=>u.k===selected).length
 const alive=list.filter(u=>u.k>>3===F).length
 const current=G.banner===F
 let buttons=targets
 withAt(x,y,scale,0,()=>{
  frame(-446,-337,892,674,25,grad(-340,330,'#433766','#221e39'))
  withAt(-384,-289,1.28,0,bothPages)
  txt('종족 도감',-349,-286,32,trim,null,0,'left')
  txt('영입 기록   '+Object.keys(album).length+' / 256',-113,-286,20,cyan,null)
  smallBox(86,-287,147,53,wild?'부족 보기':'야생 보기',()=>selected=wild?R*32:128+rangeOrder[R*4]*8,false,21)
  txt('군단  '+list.length,262,-286,20,cream,null)
  dot(396,-287,22,'#262340',trim,2);txt('×',396,-285,32,trim,null)
  add(367,-313,59,55,()=>book())
  for(let r=0;r<4;r++){
   let a=-312+r*208
   box(a-100,-248,200,47,11,r===R?'#ffcc69':'#24213d',ink,3)
   txt((r+1)+'장   '+regions[r],a,-223,21,r===R?panel:cream,null)
   add(a-100,-248,200,47,()=>selected=wild?128+rangeOrder[r*4]*8:r*32)
   let i=wild?16+rangeOrder[R*4+r]:R*4+r
   box(a-100,-187,200,43,10,F===i?'#7253ac':panel,F===i?'#d3adff':ink,2)
   txt(lineages[i][0]+'   '+bands[i].size+'/8',a,-164,21,bonds[i]?cyan:light,null)
   if(G.banner===i)star(a-77,-165,11,trim)
   add(a-100,-187,200,43,()=>selected=i*8)
  }
  for(let j=0;j<8;j++){
   let a=-362+j*103.5,k=F*8+j,n=list.filter(u=>u.k===k).length
   box(a-48,-124,96,129,13,selected===k?'#594585':'#292640',selected===k?gold:ink,selected===k?3:2)
   withAt(a,-43,wild?.85:1,0,()=>minion(k,false,false,0,0,0))
   txt(types[k],a,-18,types[k].length>=6?14:17,album[k]?cream:'#c2b3d1',null)
   if(n)txt('×'+n,a+29,-105,16,cyan)
   if(album[k])star(a-33,-106,8,gold)
   add(a-48,-124,96,129,()=>selected=k)
  }
  box(-411,23,822,153,15,'#1d1c33','#65517f',2)
  glow(-329,95,74,'#7a58f388')
  withAt(-328,144,1.63,0,()=>minion(selected,true,false,2,0,0))
  txt(types[selected]+'   ·   '+roles[entry.role][0],-246,55,26,trim,null,0,'left')
  txt(roles[entry.role][1],-246,94,20,light,null,0,'left')
  txt(entry.trait,-246,130,19,'#b9eaff',null,0,'left')
  txt('생존  '+here+'    전사  '+((G.history[selected]||0)-here),383,56,18,cyan,null,0,'right')
  txt(row[1],383,96,18,trim,null,0,'right')
  txt(album[selected]?'영입 기록 있음':'미영입',383,131,17,'#cdbce3',null,0,'right')
  txt(row[0]+' 결속  '+bonds[F]+'단계   ·   '+row[3]+'  /  단계',0,209,22,cyan,null)
  txt('3종 · 6종 생존 시 결속  /  깃발을 지정한 계통은 받는 피해 25% 감소',0,239,18,light,null)
  button(-216,290,342,current?'수호 깃발 해제':row[0]+' 수호 깃발 지정',()=>G.banner=current?null:F,current)
  button(213,290,330,'고유 기술과 진화 트리',()=>command(1,selected))
 })
 for(let a of buttons){a.x=x+scale*a.x;a.y=y+scale*a.y;a.w*=scale;a.h*=scale}
}
