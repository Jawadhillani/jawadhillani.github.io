'use strict';
const lab=$('#labView'),stage=$('#space'),ctx=stage.getContext('2d',{alpha:true});
const knobs=all('.knobs input'),modes=all('#shaders button');
let yaw=-.7,pitch=.06,shader=0,spinning=false,grab=null,lastFrame=0,frameRequest;
const count=cloud.length/6;
const radians=Math.PI/180;
function theme(){
 const root=document.documentElement;
 root.dataset.theme=root.dataset.theme==='night'?'day':'night';
 try{localStorage.jhTheme=root.dataset.theme}catch{}
 repaintHead()
}
$('#theme').onclick=theme;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function fragment(){return location.hash.slice(1).split('?')[0]}
function params(){return new URLSearchParams(location.hash.split('?')[1]||'')}
function saveParams(id,p){history.replaceState(null,'','#'+id+'?'+p)}
async function copyView(b){
 const link='https://jawadhillani.github.io/'+location.hash;
 try{
  await navigator.clipboard.writeText(link);
  if(!b.dataset.original)b.dataset.original=b.textContent;
  b.textContent='Link copied';setTimeout(()=>b.textContent=b.dataset.original,1600)
 }catch{window.prompt('Copy the link to this view',link)}
}
function drawCloud(){
 if(!lab.open)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 const scale=Math.min(1.7,devicePixelRatio,Math.sqrt(1700000/(w*h)));
 const W=Math.round(w*scale),H=Math.round(h*scale);
 if(!W||!H)return;
 if(stage.width!==W||stage.height!==H){
  stage.width=W;stage.height=H;
  drawCloud.img=ctx.createImageData(W,H);
  drawCloud.z=new Float32Array(W*H)
 }
 const buffer=drawCloud.img,depth=drawCloud.z,pixels=buffer.data;
 depth.fill(-20);pixels.fill(0);
 const cut=+$('#cut').value,size=+$('#size').value,zoom=+$('#zoom').value;
 const S=Math.min(W/9.3,H/9.8)*zoom/100,limit=4.35-cut*.087;
 const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch);
 const radius=Math.min(5,Math.round(size*.00018*Math.min(W,H)));
 let shown=0;
 for(let i=0;i<cloud.length;i+=6){
  const x=cloud[i]/6000,y=cloud[i+1]/6000,z=cloud[i+2]/6000;
  if(x>limit)continue;
  const X=b*x+a*z,forward=b*z-a*x,Y=d*y-c*forward,Z=c*y+d*forward;
  const px=(W*.5+X*S)|0,py=(H*.48-Y*S)|0;
  if(px<radius||px>=W-radius||py<radius||py>=H-radius)continue;
  if(shader===2&&Math.abs(Math.sin(y*17))>.39)continue;
  const nx=cloud[i+3]/31000,ny=cloud[i+4]/31000,nz=cloud[i+5]/31000;
  const near=clamp(.5+Z/5.5,0,1);
  let red,green,blue;
  if(shader===1){
   red=128+nx*126;green=128+ny*126;blue=128+nz*126
  }else if(shader===2){
   red=near*150;green=near*135+118;blue=223
  }else{
   red=near<.5?72-96*near:24+346*(near-.5);
   green=68+187*near;blue=192+19*near;
   const shade=.64+.36*clamp((c*ny+d*(b*nz-a*nx))*.7+ny*.42-.36*(b*nx+a*nz),0,1);
   red*=shade;green*=shade;blue*=shade
  }
  if(cut&&limit-x<.065){red=255;green=135;blue=79}
  shown++;
  for(let dy=-radius;dy<=radius;dy++){
   for(let dx=-radius;dx<=radius;dx++){
    if(dx*dx+dy*dy>radius*radius)continue;
    const pos=(py+dy)*W+px+dx;
    if(Z<=depth[pos])continue;
    depth[pos]=Z;
    const j=pos*4;pixels[j]=red;pixels[j+1]=green;pixels[j+2]=blue;pixels[j+3]=255
   }
  }
 }
 ctx.putImageData(buffer,0,0);
 $('#coord').textContent=shown.toLocaleString('en-US')+' points · '+Math.round(yaw/radians)+'°';
 knobs.forEach((v,i)=>v.previousElementSibling.textContent=i===1?(+v.value/10).toFixed(1)+'×':v.value+'%');
}
function selectShader(i){
 shader=i;
 modes.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
 $('#explain').textContent=[
 'Color encodes depth relative to the viewer. Near points are mint, far points are indigo. The scan has no metric calibration here.',
 'RGB encodes the direction of each surface normal in model coordinates. A point keeps its color as you turn the head.',
 'Horizontal bands sample the surface at regular heights. Cutting the point cloud exposes its hollow interior.'
 ][i];
 $('#modeText').textContent=['Far → Near','XYZ → RGB','Height bands'][i];
 $('#scale').style.background=['','linear-gradient(90deg,#ff7171,#94ff83,#778aff)','repeating-linear-gradient(90deg,#80f2ff 0 2px,transparent 2px 6px)'][i];
 drawCloud()
}
function rotateLab(t){
 if(!lab.open||!spinning)return;
 if(t-lastFrame>38){yaw=(yaw+Math.min(t-lastFrame,70)*.00031+Math.PI)%tau-Math.PI;drawCloud();lastFrame=t}
 frameRequest=requestAnimationFrame(rotateLab)
}
function spin(enabled){
 cancelAnimationFrame(frameRequest);spinning=enabled;
 $('#spin').textContent=enabled?'Pause':'Orbit';
 if(enabled)frameRequest=requestAnimationFrame(rotateLab)
}
function orient(y,p=0){spin(false);yaw=y;pitch=p;drawCloud()}
function openLab(){
 if(!lab.open)lab.showModal();
 const p=params();
 for(const k of knobs){k.value=p.has(k.id)?p.get(k.id):k.defaultValue}
 yaw=clamp(Number(p.get('az')??-40)||0,-180,180)*radians;
 pitch=clamp(Number(p.get('el')??4)||0,-85,85)*radians;
 selectShader([0,1,2].includes(+p.get('mode'))?+p.get('mode'):0);
 spin(!p.has('az')&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
 lab.scrollTop=0
}
new ResizeObserver(drawCloud).observe(stage);
knobs.forEach(v=>v.oninput=drawCloud);
modes.forEach((b,i)=>b.onclick=()=>selectShader(i));
$('#spin').onclick=()=>spin(!spinning);
$('#front').onclick=()=>orient(0);$('#profile').onclick=()=>orient(-Math.PI/2);
$('#undo').onclick=()=>{knobs.forEach(v=>v.value=v.defaultValue);orient(-.7,.06);selectShader(0)};
stage.onpointerdown=e=>{spin(false);stage.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY]};
stage.onpointermove=e=>{
 if(!grab)return;
 yaw=(yaw+(e.clientX-grab[0])*.009+3*Math.PI)%tau-Math.PI;
 pitch=clamp(pitch+(e.clientY-grab[1])*.009,-85*radians,85*radians);
 grab=[e.clientX,e.clientY];drawCloud()
};
stage.onlostpointercapture=()=>grab=null;
stage.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();spin(false);
 yaw=(yaw+(e.key==='ArrowRight'?.09:e.key==='ArrowLeft'?-.09:0)+3*Math.PI)%tau-Math.PI;
 pitch=clamp(pitch+(e.key==='ArrowUp'?-.09:e.key==='ArrowDown'?.09:0),-85*radians,85*radians);drawCloud()
};
$('#saveView').onclick=()=>{
 spin(false);
 const p=new URLSearchParams({az:(yaw/radians).toFixed(2),el:(pitch/radians).toFixed(2),mode:shader});
 knobs.forEach(v=>p.set(v.id,v.value));saveParams('lab',p);copyView($('#saveView'))
};
lab.onclose=()=>spin(false);
lab.oncancel=$('#exitLab').onclick=()=>{lab.close();history.replaceState(null,'',location.href.split('#')[0])};

function enhanceStudy(id){
 const box=$('.demo'),q=params();
 const panel=document.createElement('div');panel.id='inspector';box.append(panel);
 if(id==='synapse'){
  panel.innerHTML='<h3>Behind the average</h3><p>Explore whole-volume Dice for seven test cases. The MRI above stays on volume 01, seed 17, weighted loss.</p><div class="controls"><select id="loss" aria-label="Loss function"><option>Weighted</option><option>Initial</option></select><select id="target" aria-label="Anatomy"><option>Peripheral</option><option>Transition</option></select><select id="repeat" aria-label="Seed"><option>All seeds</option><option>Seed 17</option><option>Seed 29</option><option>Seed 43</option></select></div><div id="matrix"></div><p id="readout"></p>';
 }else if(id==='runsignal'){
  panel.innerHTML='<h3>What does a stricter alert cost?</h3><p>Each point represents a possible decision threshold on these clips. The orange marker follows your setting.</p><div id="trade"></div>'
 }else if(id==='parallax'){
  panel.innerHTML='<h3>Compare the same assignment</h3><label>Rejection gate <input type="range" min="0" max="35" value="10" id="gate"><output id="gateValue"></output></label><p>Zero disables rejection. With full one-to-one matching, adding the same vertical offset to all detections changes total squared cost equally for every assignment. The gate can still reject individual matches.</p>';
 }else{
  panel.innerHTML='<h3>Try a teaching signal</h3><label>Soft target <input id="soft" type="range" min="0" max="100" value="75"><output id="softValue"></output></label><div id="blend"></div><p>For a toy binary example with label 1 and equal loss temperatures, the effective target is the weighted average of the label and the teacher score. This is a calculation, not patient data.</p>'
 }
 const fields=all('.demo input,.demo select');
 for(const f of fields){
  if(!q.has(f.id))continue;
  if(f.tagName==='SELECT'){let i=Number(q.get(f.id));if(Number.isInteger(i)&&i>=0&&i<f.options.length)f.selectedIndex=i}
  else f.value=q.get(f.id)
 }
 function update(){
  if(id==='synapse'){
   const data=diceData[1-$('#loss').selectedIndex],z=$('#target').selectedIndex,s=$('#repeat').selectedIndex;
   const scores=s?[data[s-1]]:data;
   const table=[0,1,2,3].map(m=>Array.from({length:7},(_,i)=>scores.reduce((a,v)=>a+v[m][i][z],0)/scores.length));
   $('#matrix').innerHTML=table.map((row,m)=>'<div class="level"><span>'+['Independent','Shared','Uniform','Learned'][m]+'</span><b>'+(row.reduce((a,b)=>a+b)/7).toFixed(3)+'</b></div><div class="dots">'+row.map((v,k)=>'<button data-k="'+k+'" title="Volume '+(k+1)+'" style="background:rgba(38,171,140,'+(v*.75+.07)+')">'+v.toFixed(2)+'</button>').join('')+'</div>').join('');
   function inspect(k){
    all('.dots button').forEach(b=>b.classList.toggle('chosen',+b.dataset.k===k));
    const delta=table[3][k]-table[0][k];
    $('#readout').textContent='Volume 0'+(k+1)+' · Learned minus independent: '+(delta>0?'+':'')+delta.toFixed(3)+' Dice. Select a column to compare another volume.'
   }
   all('.dots button').forEach(b=>b.onclick=()=>{panel.dataset.col=b.dataset.k;inspect(+b.dataset.k)});inspect(+(panel.dataset.col||0))
  }else if(id==='runsignal'){
   const r=trials.filter(t=>!$('#condition').value||t[0]===$('#condition').value).sort((a,b)=>b[4]-a[4]);
   let tp=0,fp=0,curve='M34 140',mark='34 140';
   for(const a of r){if(a[1]===2)tp++;else fp++;
    const pt=(34+fp*430/(r.length*2/3))+' '+(140-tp*125/(r.length/3));
    curve+='L'+pt;if(a[4]>=+$('#margin').value)mark=pt
   }
   const [x,y]=mark.split(' ');
   $('#trade').innerHTML='<svg viewBox="0 0 480 175" role="img" aria-label="Recall versus false alerts"><path d="M34 15V140H464M34 78H464" stroke="currentColor" opacity=".22"/><path d="'+curve+'" stroke="#46998d" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#ee5023"/><g fill="currentColor" font-size="11"><text x="0" y="13">100%</text><text x="6" y="142">0%</text><text x="34" y="165">0 false alerts</text><text x="462" y="165" text-anchor="end">'+fp+' false alerts</text><text x="43" y="14">Recall</text></g></svg>'
  }else if(id==='parallax'){
   $('#gateValue').textContent=+$('#gate').value?$('#gate').value+' px':'Off'
  }else{
   const t=+$('#soft').value/100,v=+$('#weight').value/100;
   $('#softValue').textContent=t.toFixed(2);$('#blend').innerHTML=bars([['Effective target',1-v+v*t]])
  }
 }
 box.addEventListener('input',update);box.dispatchEvent(new Event('input'));
 if(id==='runsignal')$('#reset').addEventListener('click',update);
 $('#share').onclick=()=>{
  const p=new URLSearchParams();
  for(const f of fields)p.set(f.id,f.tagName==='SELECT'?f.selectedIndex:f.value);
  if(id==='synapse')p.set('col',panel.dataset.col||0);
  saveParams(id,p);copyView($('#share'))
 }
 if(id==='synapse'&&/^[0-6]$/.test(q.get('col'))) {panel.dataset.col=q.get('col');update()}
}
