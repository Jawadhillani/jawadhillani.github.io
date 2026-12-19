// Orthographic point renderer. The scan line selects a band in model space.
function portrait(){
 const el=$('#portrait'), c=el.getContext('2d'),rotate=$('#rotate');
 const random=rng(73), seeds=Float32Array.from({length:cloud.length/6*3},random);
 const zmap=new Float32Array(256*256);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame;
 let angle=-.76,mode=0,paused=motion.matches,drag=null,visible=true,last=0,time=0;
 const limit=a=>Math.max(-Math.PI/2,Math.min(Math.PI/2,a));
 const night=()=>document.documentElement.dataset.theme==='night';
 const palettes=[['#10286a','#2456f6','#609eff','#b5e3ff','#ffffff'],['#eff7ff','#b8d2ff','#6691e6','#1b4496','#051a42'],['#651783','#632fff','#0985ff','#00e6de','#fff19d']];
 function blend(colors,i){
  const u=Math.min(.999,i/255)*(colors.length-1),k=Math.floor(u);
  return [1,3,5].map(j=>{
   const channel=n=>parseInt(colors[n].slice(j,j+2),16);
   return channel(k)+(u-k)*(channel(k+1)-channel(k));
  })
 }
 const ramps=palettes.map(colors=>Array.from({length:256},(_,i)=>blend(colors,i)));
 function paint(){
  const w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const res=Math.min(devicePixelRatio||1,2,1470/w);
  const W=Math.round(w*res),H=Math.round(h*res);
  if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  const scale=Math.min(H/10.25,W/10.5),cx=W*.50,cy=H*.447;
  const a=limit(angle+.135*Math.sin(time*.00052)),cs=Math.cos(a),sn=Math.sin(a);
  const level=1.05+1.6*Math.sin(time*.00065),dark=night(),ramp=ramps[mode===1?2:dark?0:1];
  if(!frame||frame.width!==W||frame.height!==H)frame=c.createImageData(W,H);
  const pixels=frame,buf=pixels.data;
  buf.fill(0);
  zmap.fill(-10);
  for(let i=0;i<cloud.length;i+=6){
   const x=cloud[i]/6000,y=cloud[i+1]/6000,z=cloud[i+2]/6000;
   const d=z*cs-x*sn,j=Math.floor((x*cs+z*sn)*26+128)+256*Math.floor((y+d*.065)*26+128);
   if(d>zmap[j])zmap[j]=d;
  }
  const radius=Math.max(1,scale*.026);
  for(let i=0,k=0;i<cloud.length;i+=6,k+=3){
   const x=cloud[i]/6000,y=cloud[i+1]/6000,z=cloud[i+2]/6000;
   const nx=cloud[i+3]/31000,ny=cloud[i+4]/31000,nz=cloud[i+5]/31000;
   const X=x*cs+z*sn,d=z*cs-x*sn,Y=y+d*.065,n=nz*cs-nx*sn;
   const j=Math.floor(X*26+128)+256*Math.floor(Y*26+128);
   if(n<-.05||d+.21<Math.max(zmap[j],zmap[j+1],zmap[j-1],zmap[j+256],zmap[j-256]))continue;
   const q=seeds[k],r=seeds[k+1],v=seeds[k+2];
   const edge=Math.max(0,(X-.65)/2.15,(-y-1.6)/2.15);
   const fuzz=Math.min(1,edge*edge);
   const drift=(fuzz*q*q*q+(r>.975?q*q*.34:0));
   const u=cx+scale*(X+drift*(v*5-.75)),b=cy-scale*(Y+drift*(r*2.7-1.2));
   const band=Math.abs(y-level);
   const light=.53*ny-.57*(cs*nx+sn*nz)+.38*n;
   let brightness=.19+light*.72+.64*(1-n)**3+.26*v;
   if(mode===1) brightness=.48+d*.174;
   if(mode===2&&Math.abs(Math.sin(y*17))>.37)continue;
   if(mode===2)brightness+=.26;
   if(mode===0)brightness+=.24*Math.exp(-band*6);
   const color=ramp[Math.min(255,Math.max(0,brightness*255|0))];
   const alpha=(1-fuzz*.5)*(1-drift*.54)*Math.min(1,(H*.85-b)/(.14*H));
   if(alpha<=0)continue;
   const size=radius*(.54+.7*r)*(mode===2?1.32:1);
   const left=Math.round(u-size),right=Math.round(u+size),top=Math.round(b-size),bottom=Math.round(b+size);
   if(left<0||right>=W||top<0||bottom>=H)continue;
   for(let py=top;py<bottom;py++)for(let px=left;px<right;px++){
    const dist=((px+.5-u)**2+(py+.5-b)**2)/(size*size);
    if(dist>=1)continue;
    const pos=4*(py*W+px),opacity=alpha*(1-dist)*255;
    if(opacity<buf[pos+3])continue;
    buf[pos]=color[0];buf[pos+1]=color[1];buf[pos+2]=color[2];buf[pos+3]=opacity;
   }
  }
  c.putImageData(pixels,0,0);
  c.save();c.translate(cx,cy);c.scale(scale/60,scale/60);
  const ink=dark?'#91baff':'#1f5acc',shine=dark?'#d9faff':'#124dc0';
  // Registration marks and orbital guides around the sampled surface.
  for(let i=0;i<440;i++){
   const x=(seeds[i*3]-.5)*Math.min(850,W*60/scale),y=(seeds[i*3+1]-.5)*487;
   if(x*x+y*y<22800)continue;
   dot(c,x,y,.25+seeds[i*3+2]*.94,ink+(i%6?'55':'ba'))
  }
  for(const [x,y] of [[-248,-180],[248,-180],[-248,135],[248,135]]){
   path(c,[[x-5,y],[x+5,y]],ink+'a0',1);path(c,[[x,y-5],[x,y+5]],ink+'a0',1)
  }
  for(const sign of [-1,1]){
   c.beginPath();c.ellipse(0,-18,293,99,sign*.55,0,tau);
   c.strokeStyle=ink+'49';c.lineWidth=.7;c.stroke();
   const t=sign*(time*.00024+.48),x=293*Math.cos(t),y=99*Math.sin(t);
   c.save();c.rotate(sign*.55);dot(c,x,y,6,ink+'30');dot(c,x,y,2.4,shine);c.restore();
  }
  if(mode===0){
   const y=-level*60;
   c.beginPath();c.ellipse(0,y,205,13,0,0,Math.PI);
   c.lineWidth=1;c.shadowBlur=10;c.shadowColor=ink;c.strokeStyle=shine;c.stroke();
   c.shadowBlur=0;dot(c,-205,y,2.6,shine);
   path(c,[[205,y],[233,y-28],[290,y-28]],ink,.9);
   dot(c,205,y,2.4,shine);
   text(c,'Y '+level.toFixed(2),237,y-36,ink,10);
  }
  c.restore();
  const deg=Math.round(a*180/Math.PI);
  el.setAttribute('aria-valuenow',deg);
  $('#angle').textContent=deg+'°'
 }
 function sync(){
  rotate.textContent=paused?'▶':'Ⅱ';
  rotate.setAttribute('aria-label',paused?'Resume rotation':'Pause rotation')
 }
 function tick(t){
  if(!paused&&visible&&!drag&&!document.querySelector('dialog[open]')&&t-last>50){
   time+=Math.min(85,t-last);last=t;paint()
  }
  requestAnimationFrame(tick)
 }
 all('.modes button').forEach((btn,i)=>btn.onclick=()=>{
  mode=i;all('.modes button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));paint()
 });
 window.repaintHead=paint;
 function move(delta){
  const offset=.135*Math.sin(time*.00052);
  angle=limit(angle+offset+delta)-offset;paint()
 }
 el.onpointerdown=e=>{drag={x:e.clientX};el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(drag){move((e.clientX-drag.x)*.009);drag.x=e.clientX}};
 el.onlostpointercapture=()=>drag=null;
 el.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){move(e.key==='ArrowRight'?.09:-.09);e.preventDefault()}
 };
 rotate.onclick=()=>{paused=!paused;sync()};sync();
 motion.onchange=()=>{paused=motion.matches;sync()};
 new ResizeObserver(paint).observe(el);
 new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(el);
 paint();requestAnimationFrame(tick)
}
