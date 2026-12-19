const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const tau=2*Math.PI;
function rng(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
function path(c,pts,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.stroke()}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function text(c,t,x,y,color,size=17){c.font=size+'px Menlo,monospace';c.fillStyle=color;c.fillText(t,x,y)}
function gradient(c,a,b){const g=c.createLinearGradient(0,0,1100,600);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,1120,620)}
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
