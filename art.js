const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const tau=2*Math.PI;
function rng(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
function path(c,pts,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.stroke()}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function text(c,t,x,y,color,size=17){c.font=size+'px Menlo,monospace';c.fillStyle=color;c.fillText(t,x,y)}
function gradient(c,a,b){const g=c.createLinearGradient(0,0,1100,600);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,1120,620)}
function portrait(){
 const el=$('#portrait'),c=el.getContext('2d'),rand=rng(74),N=cloud.length/6;
 const grain=Float32Array.from({length:N*4},rand);
 let angle=-.79,start=0,last=0,drag=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true;
 let mode=0;
 const colors=Array.from({length:64},(_,i)=>'hsl('+(235-212*i/63)+' 78% '+(28+20*i/63)+'%)');
 const rotate=$('#rotate');
 function sync(){rotate.textContent=paused?'▶':'Ⅱ';rotate.setAttribute('aria-label',paused?'Resume rotation':'Pause rotation')}
 function paint(a){
 const cs=Math.cos(a),sn=Math.sin(a),s=Math.min(el.clientWidth/620,el.clientHeight/554);
 if(!s)return;
 const W=el.clientWidth,H=el.clientHeight,ratio=Math.min(2,devicePixelRatio||1.5);
 if(el.width!==Math.round(W*ratio)||el.height!==Math.round(H*ratio)){el.width=Math.round(W*ratio);el.height=Math.round(H*ratio)}
 c.setTransform(s*ratio,0,0,s*ratio,W*ratio/2,H*ratio*.46);c.clearRect(-W/s,-H/s,2*W/s,2*H/s);
 for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){if(i*i+j*j<=30)c.fillStyle='#56514830',c.fillRect(i*49,j*49,1,1)}
 for(let i of [-1,1])for(let j of [-1,1]){
 const x=i*244,y=j*173;
 path(c,[[x-5,y],[x+5,y]],'#9c9b8e',.8);path(c,[[x,y-5],[x,y+5]],'#9c9b8e',.8)}
 const zmap=new Float32Array(220*220).fill(-10);
 for(let j=0;j<cloud.length;j+=6){
   const X=cloud[j]/6000,Y=cloud[j+1]/6000,Z=cloud[j+2]/6000;
   const d=Z*cs-X*sn;
   const pos=Math.floor((X*cs+Z*sn)*18+110)+220*Math.floor((Y+d*.062)*18+110);
   if(d>zmap[pos])zmap[pos]=d;
 }
 const night=document.documentElement.dataset.theme==='night';c.fillStyle=night?'#aaf4eb':'#131615';
 for(let i=0,k=0;i<cloud.length;i+=6,k+=4){
 const x=cloud[i]/6000,y=cloud[i+1]/6000,z=cloud[i+2]/6000,nx=cloud[i+3]/31000,ny=cloud[i+4]/31000,nz=cloud[i+5]/31000;
 const depth=-sn*x+cs*z,n=-sn*nx+cs*nz;
 if(n<-.01)continue;
 const pos=Math.floor((x*cs+z*sn)*18+110)+220*Math.floor((y+depth*.062)*18+110);
 if(y>-.9 && depth+.23<Math.max(zmap[pos],zmap[pos+1],zmap[pos-1],zmap[pos+220],zmap[pos-220]))continue;
 const X=(x*cs+z*sn)*55+9,Y=-y*55+6-depth*3.4;
 const q=grain[k],r=grain[k+1],u=grain[k+2],v=grain[k+3];
 const fall=Math.min(1,Math.max(0,(Y-126)/89,(X-44)/115));
 const scatter=fall*fall*(q**3)*172+(r>.964?Math.pow(u,4)*92:0);
 const xx=X+scatter*(v*1.65-.43),yy=Y+scatter*(r-.48);
 if(Math.abs(yy)>218||Math.abs(xx)>278||u<fall*.23)continue;
 const light=.56*ny-.64*(cs*nx+sn*nz)+.44*n;
 const sz=(.66+.86*v)*(.89-.29*light);
 c.globalAlpha=Math.max(.08,Math.min(1,(.67-.52*light+.35*(1-n))*(1-fall*.47)));
 if(mode===2){
 if(Math.abs(Math.sin(y*17))>.48)continue;
 c.fillStyle=y>.92&&y<1.28?'#e04316':night?'#aaf4eb':'#161917';c.globalAlpha=.88;
 c.fillRect(xx,yy,sz*2.7,sz*1.35)
 }else if(mode===1){
 c.fillStyle=colors[Math.max(0,Math.min(63,Math.floor((depth+2.6)*12)))];
 c.globalAlpha=.76*(1-fall*.55);c.fillRect(xx,yy,sz*1.5,sz*1.5)
 }else c.fillRect(xx,yy,sz,sz)
 }
 c.globalAlpha=1;
 const red='#ed5126';
 for(let k=0;k<110;k++){
 const x=(grain[k*4]-.42)*510,y=(grain[k*4+1]-.5)*385;
 if(x*x+y*y>22000)dot(c,x,y,grain[k*4+2]*1.3,red)
 }
 const pts=[[-.8,1.56,1.92],[.7,1.47,1.96],[0,1.06,2.52],[1.3,1.03,1.3],[.42,.09,1.96],[1.5,.4,.7]].map(([x,y,z])=>[(x*cs+z*sn)*55+9,-y*55+6-(-sn*x+cs*z)*3.4]);
 for(const [x,y] of pts){dot(c,x,y,2.3,red)}
 const [x,y]=pts[3];path(c,[[x,y],[x+45,y-44],[212,y-44]],red,.7);
 text(c,'X '+(x/55).toFixed(2)+'   Y '+(-y/55).toFixed(2),121,y-52,red,9);
 c.strokeStyle=red;c.lineWidth=.9;c.strokeRect(x-6,y-6,12,12);
 el.setAttribute('aria-valuenow',Math.round(a*180/Math.PI))
 }
 all('.modes button').forEach((btn,i)=>btn.onclick=()=>{mode=i;all('.modes button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));paint(angle)});
 window.repaintHead=()=>paint(angle);function tick(t){if(!paused&&visible&&!document.querySelector('dialog[open]')&&!drag&&t-last>48){paint(Math.min(1.57,Math.max(-1.57,angle+.14*Math.sin(t*.00065))));last=t}requestAnimationFrame(tick)}
 function move(a){angle=Math.max(-1.57,Math.min(1.57,a));paint(angle)}
 el.onpointerdown=e=>{drag=true;start=e.clientX;el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(drag){move(angle+(e.clientX-start)*.009);start=e.clientX}};
 el.onlostpointercapture=()=>drag=false;
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){move(angle+(e.key==='ArrowRight'?.09:-.09));e.preventDefault()}};
 rotate.onclick=()=>{paused=!paused;sync()};sync();
 new ResizeObserver(()=>paint(angle)).observe(el);new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(el);paint(angle);requestAnimationFrame(tick)
}
portrait();
const decode=async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();return im};
async function scan(i,adc,model,alpha){
 const [im,ms]=await Promise.all([decode(mr[i].img[adc]),decode(mr[i].mask)]);
 const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
 g.drawImage(ms,0,0);const bits=g.getImageData(0,0,96,96).data;
 g.drawImage(im,0,0);let pix=g.getImageData(0,0,96,96);
 for(let j=0;j<bits.length;j+=4){
 const b=bits[j]>>3,ref=b&1,pr=b&(2<<model);
 const col=ref&&pr?[64,239,211]:ref?[255,136,68]:pr?[169,126,255]:null;
 for(let k=0;k<3;k++)pix.data[j+k]=col?pix.data[j+k]*(1-alpha)+col[k]*alpha:pix.data[j+k]*[.85,.94,1.06][k]
 }g.putImageData(pix,0,0);return c
}
async function anatomy(){
 const g=$('#syn canvas').getContext('2d');gradient(g,'#0c1826','#1c3242');
 for(let i=0;i<5;i++){
 const img=await scan(5+i,0,3,i===4?.78:.16);
 g.save();g.translate(144+130*i,133+9*i);g.transform(.92,-.34,0,1,0,0);
 g.shadowColor='#03080b';g.shadowBlur=42;g.fillStyle='#000';g.fillRect(0,0,411,411);g.shadowBlur=0;g.drawImage(img,8,8,80,80,0,0,411,411);
 g.strokeStyle=i===4?'#8ef7e8':'#adbaceab';g.lineWidth=2;g.strokeRect(0,0,411,411);g.restore()
 }
 path(g,[[890,305],[969,224],[1020,224]],'#8dfde7',2);dot(g,890,305,5,'#8dfde7');text(g,'TZ',975,210,'#8dfde7',24)
}
anatomy();
function cameras(){
 const g=$('#par canvas').getContext('2d');gradient(g,'#123dcc','#628ef5');
 for(let i=-20;i<=20;i++){
 path(g,[[560+i*152,620],[560+i*19,0]],'#ffffff35');
 path(g,[[0,620-620*(1-.83**i)],[1120,620-620*(1-.83**i)]],'#ffffff40')}
 const rand=rng(1);
 for(let i=0;i<39;i++){
 const y=rand()*280+100,x=180+rand()*760;
 path(g,[[x,y],[x,y+53]],'#e4edff83',1.8);dot(g,x,y,3+y/85,'#dfeaff');dot(g,x,y+54,3,'#ffffff95')
 }
 for(const x of [165,955]){
 const pts=[[479,133],[640,165],[623,351],[459,330]];
 for(const p of pts)path(g,[[x,485],p],'#d2f3ffb0',1.8);
 path(g,[[x,485],[550,237]],'#ffdd83',3);
 dot(g,x,485,15,'#fff');text(g,'CAM 0'+(x<500?1:2),x-44,546,'white',23)
 }
 dot(g,550,237,19,'#ffdb72');g.strokeStyle='#ffdb72';g.beginPath();g.arc(550,237,30,0,tau);g.stroke()
}
cameras();
function network(){
 const g=$('#liv canvas').getContext('2d');gradient(g,'#442e56','#a583ba');
 const r=rng(56),nodes=[];
 for(let i=0;i<6;i++){
 const n=[10,16,11,6,4,1][i],col=[];
 for(let j=0;j<n;j++){
 const p=[137+i*168,310+(j-(n-1)/2)*Math.min(410/n,90)];
 if(i)for(const prev of nodes[i-1]){g.globalAlpha=.12+.48*r();path(g,[prev,p],'#ffecfb',r()*2)}
 col.push(p)
 }nodes.push(col)}
 g.globalAlpha=1;nodes.forEach((v,i)=>v.forEach(([x,y])=>dot(g,x,y,i===5?26:9,i===5?'#ffbf6a':'#ffe6f3')))
}
network();
function motion(){
 const g=$('#run canvas').getContext('2d');gradient(g,'#bd3c1c','#ff8452');
 for(let j=0;j<20;j++)path(g,[[0,30*j],[1120,30*j]],'#ffffff21');
 for(let i=0;i<8;i++){
 const x=120+119*i,y=332+Math.cos(i*1.7)*10;
 const col='rgba(255,244,206,'+(.14+i*.118)+')';dot(g,x+44,y-146,24,col);
 for(let s of [-1,1]){
 const phase=i*.87+s*Math.PI/2,dx=81*Math.sin(phase),dy=64+34*Math.cos(phase);
 path(g,[[x-4,y],[x+dx,y+dy],[x+dx-85*Math.cos(phase*.9),y+dy+60]],col,12);
 path(g,[[x+35,y-109],[x+18-dx*.81,y-43],[x+86-dx*.8,y-57-dx*.52]],col,9)
 }path(g,[[x,y],[x+35,y-112]],col,19)
 }
}
motion()
