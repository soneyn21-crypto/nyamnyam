// The great skill of a six or seven star yorimon. One row is one of them: name and drawn sheet.
// A sheet (art/fx/finale/<number>.webp) is six 384 px pictures: gather, rise, show itself, burst, scatter, fade.
window.finale=(()=>{
 const rows={
  92:['불사조의 심판','#ff7a3d'],
  93:['심연의 촉수','#6fd6ff'],
  99:['태양신의 포효','#ffd24a']
 };
 const sheets=new Map(),cuts=[0,.1,.23,.43,.63,.82,1];
 function warm(n){
  if(!rows[n]||sheets.has(n))return;
  const im=new Image();im.decoding='async';im.src='art/fx/finale/'+n+'.webp?v=1';im.decode?.().catch(()=>{});sheets.set(n,im);
 }
 const ready=n=>{warm(n);return !!sheets.get(n)?.naturalWidth};
 function draw(c,a,t,W,H,low){
  const im=sheets.get(a.finale);if(!im?.naturalWidth)return;
  let i=0;while(i<5&&t>=cuts[i+1])i++;
  const u=(t-cuts[i])/(cuts[i+1]-cuts[i]),size=a.size;
  // It stands wholly on the field, over the place it strikes.
  const half=size*.46,x=Math.max(half,Math.min(W-half,a.cx*W/100)),y=Math.max(half*.86,Math.min(H-half*.86,a.cy*H/100));
  if(a.great&&!low){c.save();c.globalAlpha=.34*Math.min(1,t*9)*Math.min(1,(1-t)*3.4);c.fillStyle='#0b0820';c.fillRect(0,0,W,H);c.restore()}
  const pop=i===3?1.1-.1*Math.min(1,u*3):i>3?1+.05*u:1.06-.06*Math.min(1,u*3),s=size*pop,q=im.naturalHeight;
  c.save();c.globalAlpha=i===5?1-u*u:1;c.imageSmoothingQuality='high';
  if(i===3&&!low&&impactPrefs.camera){const k=(1-u)*size*.012;c.translate(k*Math.sin(u*46),k*Math.cos(u*39))}
  c.drawImage(im,i*q,0,q,q,x-s/2,y-s/2,s,s);c.restore();
  // The name of the blow, once, for the seven star.
  if(a.great&&t<.72){
   const [name,color]=rows[a.finale],f=Math.max(15,H*.062),ny=Math.max(H*.17,y-size*.47);
   c.save();c.globalAlpha=Math.min(1,t*10)*Math.min(1,(.72-t)*7);c.font='900 '+f+'px Kitchen,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   const nx=Math.max(c.measureText(name).width/2+8,Math.min(W-c.measureText(name).width/2-8,x));
   c.lineWidth=f*.26;c.strokeStyle='#1c1030';c.strokeText(name,nx,ny);c.fillStyle=color;c.fillText(name,nx,ny);c.restore();
  }
 }
 return {rows,warm,ready,draw,has:n=>!!rows[n]};
})();
