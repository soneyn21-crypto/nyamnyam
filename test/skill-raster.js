// The first draw of a WebP can still synchronously decompress it after
// HTMLImageElement.decode(). Hand the game a ready-to-paint surface instead.
self.onmessage=async({data:names})=>{
 for(const name of names){
  if(!/^[a-z0-9-]+$/.test(name))continue
  let image
  try{
   const crown=name==='crown-sigil'||name==='crown-nova'
   const path=crown?'./art/v53/'+name.slice(6):'./art/fx/'+name
   const response=await fetch(path+'.webp',{cache:'force-cache'})
   if(!response.ok)continue
   image=await createImageBitmap(await response.blob())
   const columns=name.startsWith('sheet-')?image.width/image.height:1
   const scale=crown?0.5:Math.min(1,128/Math.max(image.width/columns,image.height))
   const height=Math.max(1,Math.round(image.height*scale))
   const width=Math.max(1,Math.round(columns>1?columns*height:image.width*scale))
   const surface=new OffscreenCanvas(width,height)
   surface.getContext('2d').drawImage(image,0,0,width,height)
   const bitmap=surface.transferToImageBitmap()
   self.postMessage({name,bitmap},[bitmap])
  }catch{/* The original image remains available on the main thread. */}
  finally{image?.close()}
 }
 self.postMessage({done:true})
}
