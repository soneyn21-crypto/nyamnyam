// Use one guest profile per local play save. Continue via the original run picker.
const fullHelp=howPanel;
let firstHelp=!M.seenHow&&!store.get(KR())?.r;
profPick=afterLogin;
howPanel=function(page=0){
 if(!firstHelp)return fullHelp(page);
 const tips=['뽑기·합성으로 친구를 불러요.','같은 간식끼리 닿으면 커져요.','적이 100마리 쌓이기 전에 막아요.'];
 const last=page===tips.length-1;
 show('<h2>과일 모드 · '+(page+1)+'/3</h2><p>'+tips[page]+'</p><button class="b yel" id="'+(last?'ok':'nx')+'">아무 곳이나 눌러요</button>');
 bind({nx:()=>howPanel(page+1),ok:()=>{firstHelp=false;home()},xb:()=>{firstHelp=false;home()}});
};
window.saveFruit=()=>{if(state==='play')saveRun();saveMeta()};
const endFruit=endRun;
endRun=function(win){
 const cleared=state==='play'&&win&&G.mode!=='tower'&&!SAVE.suspend&&!SAVE.ro;
 endFruit(win);
 if(cleared)frameElement?.parentElement.dispatchEvent(new Event('fruitWin'));
};
document.addEventListener('click',e=>{
 if(e.target.closest('button,input,a')||!document.querySelector('#ov.on #nx,#ov.on #ok')||!document.querySelector('#ov h2')?.textContent.includes('/3'))return;
 e.stopPropagation();
 document.querySelector('#ov #nx,#ov #ok')?.click();
},true);
// Distinguish the two blue and two red tiers while retaining the grade labels.
GC[6]='#008179';
GC[8]='#932335';
