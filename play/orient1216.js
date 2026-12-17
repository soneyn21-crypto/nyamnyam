(()=>{
 const lock=()=>screen.orientation?.lock?.('landscape')?.catch(()=>{});
 lock();
 document.addEventListener('pointerdown',lock,{once:true});
 document.addEventListener('fullscreenchange',lock);
})();
