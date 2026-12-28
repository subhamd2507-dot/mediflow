/* An original parametric helix. The model is shared by the GPU and 2D renderers. */
(()=>{
"use strict";
let canvas=document.querySelector('#dna');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width: 740px)');
const toggle=document.querySelector('#pauseButton'), tau=Math.PI*2;
let seed=71214;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function normal(){return (random()+random()+random()+random()-2)*1.73}
function model(half,quality){
  const data=[],pitch=2.04;
  function atom(s,r,v,size,density,soft=0,shade=random()){
    const f=s*tau/pitch;
    data.push(s, Math.cos(f)*r-Math.sin(f)*v, Math.sin(f)*r+Math.cos(f)*v, size,density,soft,shade);
  }

  for(let side of [-1,1]){
    for(let i=0;i<9500*half*quality;i++){
      const s=(random()*2-1)*half;
      const fluff=random(), variance=fluff<.67?.022:fluff<.93?.061:.142;
      const mix=1+.27*Math.sin(s*10+side)+.15*Math.cos(24*s);
      let size=1.05+random()**3*3.65;
      if(fluff>.93)size*=.9;
      atom(s,side*(.465+.006*Math.cos(55*s))+normal()*variance*mix,normal()*variance*mix,size,fluff>.93?.35:.72,random()<.025?1:0);
    }
    for(let i=0;i<430*half*quality;i++){
      const s=(random()*2-1)*half;
      atom(s,side*.465+normal()*.052,normal()*.067,3.1+random()**2*7,.84,random()<.065?1:0);
    }
    // Loosely attached particles, clustered around small spiral filaments.
    for(let group=0;group<65*half;group++){
      let s=(random()*2-1)*half,r=side*(.47+normal()*.116),v=normal()*.133;
      for(let j=0;j<40*quality;j++)
        atom(s+normal()*.019,r+normal()*.016,v+normal()*.019,1.4+random()*3,.63);
    }
    for(let i=0;i<88*half*quality;i++)
      atom((random()*2-1)*half,.46*side+normal()*.175,normal()*.21,2+random()**2*19,.32,1);
  }
  for(let n=-Math.ceil(half*14/pitch);n<=Math.ceil(half*14/pitch);n++){
    const center=n*pitch/14;
    for(let i=0;i<355*quality;i++){
      const r=(random()-.5)*.93;
      const fog=random()<.14?.017:.0065;
      atom(center+normal()*fog,r,normal()*fog,1.15+random()**3*3.4,.7,0,random()*.6);
    }
    for(let j=-14;j<=14;j++)atom(center,j*.031,0,3.3+random()*2,.62);
  }
  return new Float32Array(data);
}
const vertex=`
precision highp float;
attribute vec3 point;
attribute vec4 style;
uniform vec2 screen, axis, phase;
uniform float d, shift, scale;
varying vec3 pigment;
varying float opacity, blur;
void main(){
 float x=dot(point.yz,vec2(phase.x,-phase.y));
 float z=dot(point.yz,phase.yx);
 float t=point.x+shift;
 float width=1.+.10*sin(2.6*t+.4)+.095*z;
 vec2 n=vec2(axis.y,-axis.x);
 vec2 pixel=d*(axis*(t+.045*z)+n*(x*width+.044*sin(2.85*t+.25)));
 vec2 uv=pixel/screen;
 gl_Position=vec4(uv*vec2(2.,-2.),0.,1.);
 float front=clamp(z+.5,0.,1.);
 float grad=clamp(.47+dot(uv,axis)*.93+.16*(style.w-.5)+.13*x,0.,1.);
 vec3 a=vec3(.37,.155,.878);
 vec3 b=vec3(.74,.172,.788);
 vec3 c=vec3(.084,.495,.915);
 pigment=mix(mix(a,b,smoothstep(.03,.54,grad)),c,smoothstep(.52,1.,grad));
 pigment=mix(pigment, vec3(.29,.12,.73),.26*style.w);
 pigment=mix(pigment,vec3(.99,.98,1.),clamp(.51-.54*front+.32*(style.w-.5),0.,.76));
 blur=max(style.z,smoothstep(.32,.62,-z)*.72);
 gl_PointSize=max(1.,scale*style.x*(.82+.4*front)*(1.+blur*.72));
 opacity=style.y*(.41+.61*front)*(1.-blur*.57);
}`;
const fragment=`
precision mediump float;
varying vec3 pigment;
varying float opacity,blur;
void main(){
 vec2 st=gl_PointCoord-.5;
 float dist=length(st)*2.;
 if(dist>1.)discard;
 float alpha=(1.-smoothstep(.69-blur*.62,1.,dist))*opacity;
 float shine=(1.-smoothstep(0.,.31,length(st+vec2(.15,.16))))*.57;
 gl_FragColor=vec4(pigment+(1.-pigment)*shine,alpha);
}`;
function gpu(gl){
 const p=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Particle shader unavailable');
   gl.attachShader(p,shader);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('Shaders could not link');
 gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 for(const [name,len,offset] of [['point',3,0],['style',4,12]]){
   const loc=gl.getAttribLocation(p,name);
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,len,gl.FLOAT,false,28,offset);
 }
 const un={};
 for(const key of ['screen','axis','phase','d','shift','scale']) un[key]=gl.getUniformLocation(p,key);
 gl.clearColor(1,1,1,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 return {
   init(data){gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(un.screen,w,h);gl.uniform2f(un.axis,ax,ay);gl.uniform1f(un.d,d);gl.uniform1f(un.scale,scale*dpr)},
   draw(c,s,k){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(un.phase,c,s);gl.uniform1f(un.shift,k);gl.drawArrays(gl.POINTS,0,points.length/7)}
 };
}
function software(){
  const ctx=canvas.getContext('2d',{alpha:false});
  const sprites=document.createElement('canvas');sprites.width=32*20;sprites.height=32*6;
  const sc=sprites.getContext('2d');
  for(let i=0;i<20;i++)for(let j=0;j<6;j++){
    const x=i*32+16,y=j*32+16;
    const hue=i<10?257+i*3.6:293-(i-10)*9.7;
    const tone=58+j%3*7;
    const g=sc.createRadialGradient(x-2,y-3,0,x,y,16);
    g.addColorStop(0,'hsla('+hue+',85%,'+(tone+13)+'%,.87)');
    g.addColorStop(.55,'hsla('+hue+',79%,'+tone+'%,'+(j>=3?.23:.78)+')');
    g.addColorStop(1,'hsla('+hue+',70%,'+tone+'%,0)');
    sc.fillStyle=g;sc.fillRect(x-16,y-16,32,32);
  }
  return {init(){ctx.setTransform(dpr,0,0,dpr,0,0)},draw(c,s,k){
    ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    const a=points;
    for(let j=0;j<a.length;j+=7){
      let t=a[j]+k,m=a[j+1]*c-a[j+2]*s,z=a[j+1]*s+a[j+2]*c;
      let v=m*(1+.1*Math.sin(2.6*t+.4)+z*.095)+.044*Math.sin(2.85*t+.25);
      let x=w*.5+d*(ax*(t+.045*z)+ay*v),y=h*.5+d*(ay*(t+.045*z)-ax*v);
      if(x<-18||x>w+18||y<-18||y>h+18)continue;
      const f=Math.max(0,Math.min(1,z+.5)),b=a[j+5]||z<-.4;
      const size=a[j+3]*scale*(1.23+f*.52)*(b?1.6:1);
      const hue=Math.max(0,Math.min(19,Math.floor(20*(.5+(x/w-.5)*ax+(y/h-.5)*ay+.18*(a[j+6]-.5)))));
      const row=(b?3:0)+(f>.68?0:f>.34?1:2);
      ctx.globalAlpha=Math.min(.96,a[j+4]*(.4+.74*f));
      ctx.drawImage(sprites,hue*32,row*32,32,32,x-size*.5,y-size*.5,size,size);
    }
  }};
}
let w,h,ax,ay,d,points,scale,dpr,render,hasGL=false;
try{
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',depth:false});
 if(gl){render=gpu(gl);hasGL=true}
}catch{}
function fallback(){
 const next=canvas.cloneNode();canvas.replaceWith(next);canvas=next;render=software();hasGL=false;
}
if(!render)fallback();
else canvas.addEventListener('webglcontextlost',()=>{fallback();observer.disconnect();observer.observe(canvas);resize()});
let paused=reduce.matches,visible=true,angle=.38,last=0,tickId;
function draw(){
 const k=mobile.matches?0:Math.min(window.scrollY/h,1.2);
 const phase=angle+k*.78;
 render.draw(Math.cos(phase),Math.sin(phase),-k*.11)
}
function tick(time){
  if(!visible||paused||document.hidden)return;
  const delta=time-last;
  if(delta>=1000/(hasGL?(mobile.matches?30:32):20)-2){
    last=time;angle+=Math.min(delta,75)*.00054;draw()
  }
  tickId=requestAnimationFrame(tick)
}
function run(){cancelAnimationFrame(tickId);last=0;if(points&&visible&&!document.hidden){draw();if(!paused)tickId=requestAnimationFrame(tick)}}
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  const phone=mobile.matches;
  dpr=Math.min(window.devicePixelRatio||1,phone?1.85:1.55);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  const slope=phone?-.16:Math.min(.51,.405*w/h);
  const factor=1/Math.sqrt(1+slope*slope);
  ax=phone?factor:slope*factor;ay=phone?slope*factor:factor;
  d=phone?Math.min(.46*w,.585*h):Math.min(w*.525,h*.472);
  scale=Math.max(.61,Math.min(1.45,d/348));
  seed=77819;
  points=model((Math.hypot(ax*w,ay*h)/2)/d+.46,hasGL?(phone?.48:1):(phone?.325:.48));
  render.init(points);run()
}
function state(value){
  paused=value;document.documentElement.classList.toggle('paused',value);
  const label=paused?'Play animation':'Pause animation';
  toggle.title=label;toggle.setAttribute('aria-label',label);toggle.querySelector('use').setAttribute('href',paused?'#play':'#pause');
  run()
}
toggle.addEventListener('click',()=>state(!paused));
reduce.addEventListener('change',e=>state(e.matches));
const observer=new ResizeObserver(resize);
observer.observe(canvas);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;run()}).observe(document.querySelector('.helix'));
document.addEventListener('visibilitychange',run);
resize();state(paused);
})();
