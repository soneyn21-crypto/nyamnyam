// WebGL2 fast path for the dense lane. One instance per sprite or bar, in
// painter's order. All measurements use the same pixels as the Canvas2D path.
function createCrowdBatch(canvas,hardwareOnly=true){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,depth:false,
  stencil:false,antialias:false,failIfMajorPerformanceCaveat:hardwareOnly});
 if(!gl)return null;
 const info=gl.getExtension('WEBGL_debug_renderer_info');
 if(hardwareOnly&&info&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))return null;
 const program=gl.createProgram();
 function attach(type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
 layout(location=4) in vec2 corner;
 layout(location=0) in vec4 rect;
 layout(location=1) in vec4 source;
 layout(location=2) in vec4 tint;
 layout(location=3) in vec4 basis;
 uniform vec2 screen;
 out vec2 uv;
 flat out vec4 bounds;
 flat out vec4 color;
 void main(){

  vec2 at=mat2(basis)*(corner*rect.zw)+rect.xy;
  gl_Position=vec4(at/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  uv=source.xy+corner*source.zw;
  bounds=vec4(source.xy+.5,source.xy+source.zw-.5);
  color=tint;
 }`);
 attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 uv;
 flat in vec4 bounds;
 flat in vec4 color;
 uniform sampler2D atlas;
 out vec4 pixel;
 void main(){
  vec2 coord=clamp(uv,bounds.xy,bounds.zw)/vec2(textureSize(atlas,0));
  vec4 sampleColor=texture(atlas,coord);
  // Negative red flags a silhouette. Reuse alpha from this walk frame,
  // with the same premultiplication as source-in on the Canvas path.
  pixel=color.r<0. ? mix(sampleColor,vec4(sampleColor.a),.55)*color.a : sampleColor*color;
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const screen=gl.getUniformLocation(program,'screen');
 const stride=16,capacity=1024,data=new Float32Array(capacity*stride);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.FLOAT,false,0,0);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.STREAM_DRAW);
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,i*16);
  gl.vertexAttribDivisor(i,1);
 }
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const size=2048;
 const texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,size,size);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 if(gl.getError()!==gl.NO_ERROR)throw Error('Crowd atlas unavailable');
 let count=0,images=new WeakMap(),pen=1,row=0,tall=1;
 function flush(){
  if(!count)return;
  gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,count*stride);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);count=0;
 }
 function upload(img,revision){
  let slot=images.get(img);
  if(slot&&(slot.w!==img.width||slot.h!==img.height))slot=null;
  if(slot&&slot.revision===revision)return slot;
  if(!slot){
   const w=img.width,h=img.height;
   if(w>=size||h>=size)throw Error('Oversize sprite');
   if(pen+w>size){row+=tall;pen=0;tall=0}
   if(row+h>size){
    // Finish referencing old pixels before recycling the atlas.
    flush();images=new WeakMap();row=0;pen=1;tall=1;
   }
   slot={x:pen,y:row,w,h};pen+=w;tall=Math.max(tall,h);
   images.set(img,slot);
  }
  slot.revision=revision;
  gl.texSubImage2D(gl.TEXTURE_2D,0,slot.x,slot.y,gl.RGBA,gl.UNSIGNED_BYTE,img);
  return slot;
 }
 function quad(x,y,w,h,u,v,sw,sh,r,g,b,a,cos=1,sin=0,crossX=-sin,crossY=cos){
  if(count===capacity)flush();
  let i=count++*stride;
  data[i++]=x;data[i++]=y;data[i++]=w;data[i++]=h;
  data[i++]=u;data[i++]=v;data[i++]=sw;data[i++]=sh;
  data[i++]=r;data[i++]=g;data[i++]=b;data[i++]=a;
  data[i++]=cos;data[i++]=sin;data[i++]=crossX;data[i]=crossY;
 }
 return {
  begin(w,h){
   count=0;
   if(gl.isContextLost())throw Error('Lost lane context');
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.uniform2f(screen,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
  },
  sprite(img,x,y,w,h,alpha=1,sx=0,sy=0,sw=img.width,sh=img.height){
   const t=upload(img,0);
   quad(x,y,w,h,t.x+sx,t.y+sy,sw,sh,alpha,alpha,alpha,alpha);
  },
  flash(img,x,y,w,h,alpha){
   const t=upload(img,0);
   quad(x,y,w,h,t.x,t.y,img.width,img.height,-1,0,0,alpha);
  },
  bone(f,x,y,sx,sy){
   const t=upload(f.img,0),k=f.alpha
   // Premultiplied light adds RGB without occluding the layer below.
   quad(x+sx*f.x,y+sy*f.y,1,1,t.x,t.y,f.img.width,f.img.height,k,k,k,f.add?0:k,
    sx*f.a,sy*f.b,sx*f.c,sy*f.d)
  },
  refresh(img,revision){
   if(images.has(img))upload(img,revision);
  },
  pose(img,revision,x,y,w,h){
   const t=upload(img,revision);
   quad(x,y,w,h,t.x,t.y,img.width,img.height,1,1,1,1);
  },
  spin(img,x,y,w,h,angle,a){
   const t=upload(img,0),c=Math.cos(angle),s=Math.sin(angle);
   quad(x-.5*(w*c-h*s),y-.5*(w*s+h*c),w,h,t.x,t.y,img.width,img.height,a,a,a,a,c,s);
  },
  bar(x,y,w,h,color){
   quad(x,y,w,h,0,0,1,1,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,1);
  },
  number(n,x,y,s){
   const t=upload(n.tile,n.revision),a=n.crit?-.12:0,c=Math.cos(a),d=Math.sin(a);
   quad(x+s*(-48*c+12*d),y+s*(-48*d-12*c),96*s,72*s,t.x,t.y,t.w,t.h,1,1,1,1,c,d);
  },
  flush
 };
}
