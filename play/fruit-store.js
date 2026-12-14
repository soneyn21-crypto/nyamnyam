// Frame only. A blocked store must never fall back to the public profile.
function fruitStore(kind){
 const prefix='nyamnyam.play.fruit.';
 return {
  getItem:key=>window[kind].getItem(prefix+key),
  setItem:(key,value)=>window[kind].setItem(prefix+key,value),
  removeItem:key=>window[kind].removeItem(prefix+key)
 };
}
const localStorage=fruitStore('localStorage'),sessionStorage=fruitStore('sessionStorage');
addEventListener('storage',e=>{
 const prefix='nyamnyam.play.fruit.';
 if(!e.key?.startsWith(prefix)){e.stopImmediatePropagation();return}
 Object.defineProperty(e,'key',{value:e.key.slice(prefix.length)});
},true);
