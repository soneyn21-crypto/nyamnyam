// Convert only deployed attackers, sequentially. A failed conversion leaves
// the already-loaded source sheet in use. Drop the worker when idle.
let pending=Promise.resolve();
self.onmessage=({data:url})=>{
 pending=pending.then(async()=>{
  if(!/^art\/(?:v53\/\d{3}-m[12]|yorimon\/px\/\d{3}_s[12])\.webp(?:\?v=polish39)?$/.test(url)){self.postMessage({url});return}
  let src;
  try{
   const res=await fetch(url,{cache:'force-cache'});
   if(!res.ok)throw Error();
   src=await createImageBitmap(await res.blob());
   const h=Math.min(108,src.height);
   const c=new OffscreenCanvas(Math.round(src.width*h/src.height),h);
   c.getContext('2d').drawImage(src,0,0,c.width,h);
   const bitmap=c.transferToImageBitmap();
   self.postMessage({url,bitmap},[bitmap]);
  }catch{self.postMessage({url})}
  finally{src?.close()}
 });
};
