// One immutable texture per direction and frame, prepared off the game thread.
// Source is the 112px thumbnail pass used by crowdTile, in mobwalk order.
const names=["mouse", "n_ant", "n_beetle", "n_burntoast", "n_chili", "n_coconut", "n_crumb", "n_dumpling", "n_egg", "n_fly", "n_garlic", "n_moldbun", "n_noodle", "n_onion", "n_pea", "n_pineapple", "n_potknight", "n_radish", "n_rat", "n_rotapple", "n_seed", "n_shrimp", "n_shroom", "n_sourmilk", "n_sugar", "n_wasp", "pfox", "raccoon"];
onmessage=async({data:{side,needed}})=>{
 try{
  const response=await fetch('art/mob/walk/lane112.webp?v=1');
  if(!response.ok)throw Error('lane');
  const sheet=await createImageBitmap(await response.blob(),{premultiplyAlpha:'premultiply'});
  const canvas=new OffscreenCanvas(side,side),ctx=canvas.getContext('2d');
  const tiles=[];
  for(let row=0;row<names.length;row++){
   if(needed?.length&&!needed.includes(names[row]))continue;
   if(['n_crumb','n_pea','n_seed','n_sugar'].includes(names[row]))continue;
   const frames=[];
   for(let k=0;k<4;k++){
    const pair=[];
    for(let flip=0;flip<2;flip++){
     ctx.setTransform(flip?-1:1,0,0,1,flip?side:0,0);
     ctx.imageSmoothingQuality='high';ctx.drawImage(sheet,k*112,row*112,112,112,0,0,side,side);
     pair.push(canvas.transferToImageBitmap());
    }
    frames.push(pair);
   }
   tiles.push([names[row],frames]);
  }
  sheet.close();
  postMessage(tiles,tiles.flatMap(t=>t[1].flat()));
 }catch{postMessage(null)}
 close();
};
