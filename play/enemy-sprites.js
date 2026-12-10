// Original b/ms_* sheets in alphabetic order, 3 columns by 3 rows each.
const enemyStages=[
 [0,19,3,2,5],[2,17,26,24,12],[22,18,3,8,25],[9,0,26,14,23],
 [15,18,6,14,28],[8,21,1,7,11],[12,24,26,15,4],[27,19,6,7,16],
 [13,21,9,14,20],[4,18,1,10,17]
];
const stillEnemies=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function enemySprite(n,e,time,stage){
 const group=enemyStages[stage-1]||enemyStages[0];
 const id=group[{normal:0,fast:1,armor:2,split:3,child:3,boss:4}[e.type]??0];
 const dir=Math.floor(((e.d%1+1)%1)*4);
 if(n.value>e.hp)n.hitUntil=time+.16;
 const frame=stillEnemies?.matches?0:time<n.hitUntil?2:Math.floor(time*5)%2;
 const key=id*12+dir*3+frame;
 if(n.frame===key)return;
 n.frame=key;
 const style=n.el.firstElementChild.style;
 style.backgroundPosition=((id%5*3+frame)*100/14)+'% '+((Math.floor(id/5)*3+[0,1,0,2][dir])*100/17)+'%';
 style.scale=(dir===2?'-':'')+(e.type==='child'?'.73 .73':'1 1');
}
