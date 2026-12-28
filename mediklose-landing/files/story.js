(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement,nav=$('.nav'),links=all('nav a'),anchors=links.map(a=>$(a.hash));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,m=0,M=1)=>Math.min(M,Math.max(n,m));
let still=reduced.matches||root.classList.contains('paused'),bar,height,pending=false;
const fader=(el,y=24)=>{if(!still)el.animate([{opacity:.18,transform:'translateY('+y+'px)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.22,.72,.17,1)'})};
const swipe=(el,cb)=>{
 let x=0,y=0,touch=false;
 el.addEventListener('touchstart',e=>{touch=e.touches.length===1;if(touch){x=e.touches[0].clientX;y=e.touches[0].clientY}},{passive:true});
 el.addEventListener('touchend',e=>{
   if(!touch)return;
   touch=false;
   const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
   if(Math.abs(dx)>45&&Math.abs(dx)>1.45*Math.abs(dy))cb(dx>0?-1:1)
 },{passive:true});
};
// Stop the feature strip while the visitor is interacting with it.
const teasers=[
 ['Before your visit','Choosing a doctor','Compare departments and see where each doctor consults before booking.','#doctors'],
 ['On the day','Following your token','See how your place changes as the doctor calls each patient.','#queue-demo'],
 ['After your visit','Finding your notes','Explore sample visit notes and see how to find a record by date.','#history']
];
const tease=$('#teaser'),strip=$('.broadcast'),meter=$('.meter');
let feature=0,auto,seen=true,hold=false;
function roll(){
 clearTimeout(auto);
 meter.getAnimations().forEach(anim=>anim.cancel());
 if(still||!seen||hold||document.hidden||strip.contains(document.activeElement)||$('#portal').open)return;
 meter.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:8000});
 auto=setTimeout(()=>change(1),8000)
}
function change(inc){
 feature=(feature+inc+3)%3;
 const [period,title,body,link]=teasers[feature];
 $('#period').textContent=period;$('#headline').textContent=title;$('#digest').textContent=body;
 $('#issue').textContent='0'+(feature+1);
 tease.href=link;fader(tease,inc*16);roll()
}
strip.onmouseenter=()=>{hold=true;roll()};strip.onmouseleave=()=>{hold=false;roll()};
strip.onfocusin=roll;strip.onfocusout=()=>setTimeout(roll);
swipe(strip,change);
new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;roll()}).observe(strip);
new MutationObserver(roll).observe($('#portal'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',roll);
all('.ticker').forEach(line=>{
 const run=document.createElement('div');
 line.dataset.words.split('|').forEach(word=>{const span=document.createElement('span');span.textContent=word;run.append(span)});
 line.append(run,run.cloneNode(true),run.cloneNode(true))
});
const mission=$('#mission'),words=mission.textContent.split(' ');
mission.setAttribute('aria-label',mission.textContent);mission.textContent='';
const spans=words.map((word,i)=>{
 const span=document.createElement('span');span.textContent=word;
 if(i>=8&&i<11)span.classList.add('accent');
 span.setAttribute('aria-hidden','true');
 mission.append(span,' ');return span
});
// Native scrolling drives three independent sequences. Buttons work even on short screens.
const stages=[
 {host:$('.walk'),buttons:all('.step'),paint:drawDeck},
 {host:$('.journey'),buttons:all('.stops button'),paint:drawDay},
 {host:$('.memory'),buttons:all('.dates button'),paint:drawNote}
];
const sheets=all('.sheet'),steps=stages[0],trail=$('.trail i');
const agenda=[
 ['Before you leave','Check your appointment slip for the hospital, department and reporting time.'],
 ['At the hospital','Check in at the OPD desk and confirm which room will call your token.'],
 ['While you wait','Compare your token with the number being called. Keep an eye on the queue as your turn gets closer.'],
 ['After the consultation','Reopen the visit to find the doctor’s notes and any follow-up instructions.']
];
function drawDeck(value,index,changed,manual){
 sheets.forEach((el,i)=>{
   const past=clamp(value-i),future=clamp(i-value,0,2),tilt=(i%2?1:-1);
   const lift=past*past*(height*.75+140);
   const rotation=still?0:tilt*(2.6+future*4.7+past*21);
   const transform='translate3d('+(tilt*past*12)+'%,'+(future*5-lift)+'px,0) rotate('+rotation+'deg) scale('+(1-.045*future+.06*past)+')';
   const opacity=clamp(1-(past-.32)*1.5);
   if(manual&&!still)el.animate([{transform:el.style.transform,opacity:el.style.opacity},{transform,opacity}],{duration:540,easing:'cubic-bezier(.18,.8,.3,1)'});
   el.style.zIndex=sheets.length-i;el.style.transform=transform;el.style.opacity=opacity;
   el.setAttribute('aria-hidden',i!==index)
 })
}
function drawDay(value,index,changed){
 trail.style.transform='scaleX('+value/3+')';
 if(changed){
   $('#when').textContent=agenda[index][0];$('#tip').textContent=agenda[index][1];
   fader($('#moment'))
 }
}
function drawNote(value,index,changed){
 if(!changed)return;
 document.dispatchEvent(new CustomEvent('sampledate',{detail:index}));
 if(!still)$('#note').animate([{opacity:.2,transform:'translate3d(5%,15%,0) rotate(7deg) scale(.94)'},{opacity:1,transform:'none'}],{duration:570,easing:'cubic-bezier(.17,.76,.25,1)'})
}
function render(stage,value,manual=false){
 if(stage.value===value&&!manual)return;
 const index=Math.round(value),changed=index!==stage.index;
 stage.index=index;stage.value=value;
 if(changed)stage.buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index));
 stage.paint(value,index,changed,manual);
}
function select(stage,index){
 index=clamp(index,0,3);
 if(stage.travel>0){
   const fraction=(index+.17)/3.34;
   const y=scrollY+stage.host.getBoundingClientRect().top-bar+fraction*stage.travel;
   window.scrollTo({top:y,behavior:'instant'})
 }
 render(stage,index,true)
}
stages.forEach(stage=>{
 stage.box=stage.host.firstElementChild;
 stage.value=-1;stage.index=0;
 stage.buttons.forEach((b,i)=>b.onclick=()=>select(stage,i));
});
const advance=dir=>select(steps,(steps.index+dir+4)%4);
swipe($('.stack'),advance);
swipe($('.folder'),dir=>select(stages[2],(stages[2].index+dir+4)%4));
all('[data-shift]').forEach(btn=>btn.onclick=()=>{
 const target=btn.dataset.shift,by=+btn.dataset.by;
 if(target==='intro')return change(by);
 if(target==='how')return advance(by);
 const row=document.getElementById(target);
 const dx=row.children[1].offsetLeft-row.children[0].offsetLeft;
 const edge=row.scrollWidth-row.clientWidth;
 if(edge<3){
   // Rotate a full-width row instead of leaving its controls inactive.
   if(by>0)row.append(row.firstElementChild);else row.prepend(row.lastElementChild);
   if(!still)Array.from(row.children).forEach((node,i)=>node.animate([{opacity:.35,transform:'translateX('+by*45+'px)'},{opacity:1,transform:'none'}],{duration:410,delay:i*30,easing:'ease-out',fill:'backwards'}));
   return
 }
 let left=row.scrollLeft+by*dx;
 if(by>0&&row.scrollLeft>=edge-4)left=0;
 else if(by<0&&row.scrollLeft<4)left=edge;
 row.scrollTo({left,behavior:still?'instant':'smooth'})
});
const counter=$('#reading'),visit=$('.visit-image img'),queue=$('.visit-image'),movie=$('#film'),film=$('.film-stage'),mark=$('.wordmark'),ticket=$('.pass'),end=$('.begin');
const entrances=new IntersectionObserver(entries=>{
 for(const {target:el,isIntersecting} of entries){
   if(!isIntersecting)continue;
   if(!still){
    // Animate the container so nested scroll snap targets stay in place.
    const rail=el.classList.contains('rail');
    el.animate([{opacity:0,transform:rail?'translateX(34px)':'translateY(44px)'},{opacity:1,transform:'none'}],{duration:630,easing:'cubic-bezier(.2,.63,.28,1)',fill:'backwards'})
   }
   entrances.unobserve(el)
 }
},{threshold:.06});
all('.care-lead,.routes,.spaced .lineHead,.faq .answers,.rail').forEach(el=>entrances.observe(el));
const sculptures=all('.sculpture img');
const view=el=>{const r=el.getBoundingClientRect();return clamp((height-r.top)/(height+r.height))};
let previousIndex=-1;
function draw(){
 pending=false;
 const max=root.scrollHeight-innerHeight;
 const idx=scrollY>=max-2?anchors.length-1:anchors.reduce((best,s,i)=>s.getBoundingClientRect().top<=height*.43?i:best,0);
 if(idx!==previousIndex){
   links.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});previousIndex=idx
 }
 nav.classList.toggle('glazed',scrollY>10);
 counter.style.transform='scaleX('+clamp(scrollY/max)+')';
 stages.forEach(stage=>{
   if(stage.travel>0){
     const normalized=(bar-stage.host.getBoundingClientRect().top)/stage.travel;
     const raw=clamp(normalized*3.34-.17,0,3);
     const base=Math.floor(raw),u=clamp((raw-base-.16)/.68);
     render(stage,stage===steps?base+u*u*(3-2*u):raw)
   }else render(stage,stage.index)
 });
 const progress=still?1:clamp((height*.93-mission.getBoundingClientRect().top)/(height*.435));
 spans.forEach((span,i)=>span.style.opacity=.33+.67*clamp(2+progress*spans.length-i));
 const q=still?.5:view(queue);
 visit.style.transform='scale('+(1.14-q*.095)+') translateY('+((.5-q)*7)+'%)';
 sculptures.forEach((img,i)=>{
   const pos=still?.5:view(img.parentElement);
   img.style.transform='scale('+(1.11-.06*pos)+') translateY('+((pos-.5)*8)+'%) rotate('+((pos-.5)*(i?-6:4))+'deg)'
 });
 const m=still?.55:view(movie),arrive=clamp(m*2.35),away=clamp((m-.66)*3);
 film.style.clipPath='inset(0 '+(5*(1-arrive))+'% round '+(34*(1-arrive))+'px)';
 mark.style.transform='scale('+(arrive*.65+.35+away*.4)+') rotate('+((1-arrive)*-22+away*12)+'deg)';
 film.firstElementChild.style.transform='scale('+(1.14-m*.13)+')';
 orbitScroll=m;
 const settle=still?1:clamp((view(end)-.09)*2.96);
 ticket.style.transform='translate3d('+(1-settle)*-90+'%,'+(-135*(1-settle))+'%,0) rotate('+(-7-50*(1-settle))+'deg)';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(draw)}}
function layout(){
 height=innerHeight;bar=nav.offsetHeight;
 still=root.classList.contains('paused');
 stages.forEach(stage=>{
   const fits=!still&&stage.box.offsetHeight+bar<=height+3;
   stage.host.classList.toggle('is-pinned',fits);
   stage.travel=fits?Math.max(0,stage.host.offsetHeight-stage.box.offsetHeight):0;
   stage.value=-1
 });
 if(still)document.getAnimations().filter(a=>a.constructor.name==='Animation').forEach(a=>a.cancel());
 schedule();roll();restart()
}

// Project a rotating cloud of points inside a translucent sphere.
const canvas=$('#particles'),ctx=canvas.getContext('2d');
let orbitScroll=.5,active=false,frame,last=0,phase=0,width=0,h=0;
let seed=9123;
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
const dots=Array.from({length:1160},()=>{
 const y=random()*2-1,r=Math.sqrt(1-y*y),a=random()*6.283,rad=random()>.72?.3+random()*.7:.99;
 return {x:r*Math.cos(a)*rad,y:y*rad,z:r*Math.sin(a)*rad,size:random()**4*2.4+.55,color:Math.floor(random()*4)}
});
const colors=['#8851eb','#353dd1','#9d83ef','#ffffff'];
function globe(){
 if(!ctx||!width)return;
 ctx.clearRect(0,0,width,h);
 const angle=phase+orbitScroll*2.8,cos=Math.cos(angle),sin=Math.sin(angle);
 const R=Math.min(width*.347,h*.334)*(1+.1*Math.sin(angle)),x=width/2,y=h/2;
 ctx.save();ctx.translate(x,y);ctx.rotate(-.54);
 for(let i=0;i<3;i++){
  ctx.strokeStyle='rgba(134,108,213,.19)';ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(0,0,R*(1.56+i*.42),R*(1.04+i*.22),0,0,Math.PI*2);ctx.stroke()
 }
 ctx.restore();
 const g=ctx.createRadialGradient(x-R*.17,y-R*.19,R*.35,x,y,R);
 g.addColorStop(0,'#ffffff42');g.addColorStop(.7,'#aab1fd3d');g.addColorStop(.935,'#9873f45c');g.addColorStop(.975,'#ffffffb0');g.addColorStop(1,'#b8adeb7d');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.fill();
 for(let i=0;i<(width<650?570:dots.length);i++){
   const p=dots[i],u=p.x*cos-p.z*sin,z=p.x*sin+p.z*cos;
   const Z=z*.9-p.y*.435,v=p.y*.9+z*.435;
   const r=p.size*(1.2+.32*Z)*clamp(R/218,.52,1.5);
   ctx.globalAlpha=(.42+Z*.31)*clamp(Math.abs(v)*2,.38,1);ctx.fillStyle=colors[p.color];
   ctx.beginPath();ctx.arc(x+u*R,y+v*R,r,0,2*Math.PI);ctx.fill()
 }
 ctx.globalAlpha=1;
 for(let i=0;i<9;i++){
  const a=angle*(i%2?.8:-.67)+i*2.388,d=(1.26+.43*(i%4))*R;
  const cx=x+Math.cos(a)*d*1.34,cy=y+Math.sin(a)*d*.82,r=R*(.031+.02*(i%4));
  if(cx<-r||cx>width+r||cy<-r||cy>h+r)continue;
  const lens=ctx.createRadialGradient(cx-r*.29,cy-r*.44,0,cx,cy,r);
  lens.addColorStop(0,'#ffffff');lens.addColorStop(.4,'#aea4fcaa');lens.addColorStop(.87,i%2?'#586deeac':'#9562c9ad');lens.addColorStop(1,'#ffffff');
  ctx.fillStyle=lens;ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.fill()
 }
}
function tick(t){
 if(!active||document.hidden||still)return;
 if(t-last>33){phase+=Math.min(65,t-last)*.00037;last=t;globe()}
 frame=requestAnimationFrame(tick)
}
function restart(){
 cancelAnimationFrame(frame);if(!ctx)return;
 const ratio=Math.min(1.5,window.devicePixelRatio||1);
 if(width!==canvas.clientWidth||h!==canvas.clientHeight){
   width=canvas.clientWidth;h=canvas.clientHeight;canvas.width=width*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
 }
 if(active){globe();if(!still)frame=requestAnimationFrame(tick)}
}
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;restart()},{rootMargin:'120px'}).observe(movie);
document.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',layout);
document.addEventListener('visibilitychange',restart);
new MutationObserver(layout).observe(root,{attributes:true,attributeFilter:['class']});
const measure=new ResizeObserver(layout);
stages.forEach(stage=>measure.observe(stage.box));
measure.observe(nav);measure.observe(movie);
reduced.addEventListener('change',layout);
document.fonts.ready.then(layout);
layout();
})();
