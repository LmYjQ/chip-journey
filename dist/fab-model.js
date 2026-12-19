// Orthographic cutaways. All movement is a function of the playhead, including reverse scrubbing.
window.buildFab = function(el){
 const T=window.THREE,canvas=el('view'),frame=el('frame');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
 const v=(x,y,z)=>new T.Vector3(x,y,z),sin=Math.sin,cos=Math.cos,PI=Math.PI;
 const smooth=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 const white=0xd6e2e1,light=0xf1f6ed,steel=0x8ca9b1,slate=0x42616a,black=0x183940,teal=0x32b9a2,mint=0x8dffda,gold=0xff9940,blue=0x86cfea,silicon=0x527daa;
 scene.add(new T.HemisphereLight(0xedffff,0x788da0,1.65));
 for(const [x,y,z,c,k] of [[5,12,5,0xfff8e7,2.1],[-7,5,-3,0x9ddfff,1.3]]){
  const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)
 }
 const geometries=new Map(),materials=new Map();
 function geo(key,build){if(!geometries.has(key))geometries.set(key,build());return geometries.get(key)}
 function mat(c,a){
  const key=c+':'+a;
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,roughness:.51,metalness:.18,
   transparent:a<1,opacity:a,depthWrite:a===1,side:a<1?T.DoubleSide:T.FrontSide,
   emissive:[mint,gold,0xd99bff].includes(c)?c:0,emissiveIntensity:.37}));
  return materials.get(key)
 }
 function item(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
 function group(parent,x=0,y=0,z=0){return item(parent,new T.Group(),x,y,z)}
 function solid(parent,g,x,y,z,sx,sy,sz,c,a){
  const m=item(parent,new T.Mesh(g,mat(c,a)),x,y,z);m.scale.set(sx,sy,sz);return m
 }
 function box(g,x,y,z,w,h,d,c,a=1){return solid(g,geo('cube',()=>new T.BoxGeometry()),x,y,z,w,h,d,c,a)}
 function drum(g,x,y,z,r,h,c,n=48,a=1){return solid(g,geo(n,()=>new T.CylinderGeometry(1,1,1,n)),x,y,z,r,h,r,c,a)}
 function ring(g,x,y,z,r,th,c){
  const o=solid(g,geo('ring'+th,()=>new T.TorusGeometry(1,th,7,60)),x,y,z,r,r,r,c,1);o.rotation.x=PI/2;return o
 }
 function dot(g,x,y,z,r,c){return solid(g,geo('dot',()=>new T.SphereGeometry(1,9,7)),x,y,z,r,r,r,c,1)}
 function boltCircle(g,y,r,n,c){for(let j=0;j<n;j++)drum(g,r*cos(2*PI*j/n),y,r*sin(2*PI*j/n),.038,.044,c,6)}
 function batch(parent){
  // Static machinery shares draw calls by material and geometry.
  parent.updateWorldMatrix(true,true);
  const inv=parent.matrixWorld.clone().invert(),sets=new Map();
  parent.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;const key=o.geometry.id+'-'+o.material.id;
   if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)});
  for(const list of sets.values()){
   if(list.length<2)continue;
   const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
   list.forEach((o,j)=>{inst.setMatrixAt(j,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});parent.add(inst)
  }
 }
 const fab=group(scene),hall=group(fab),front=group(fab),lock=group(fab,0,0,-2.4),back=group(fab,0,0,-4.9);
 const deck=group(fab);
 box(deck,0,-.18,-1,21,.3,13,slate);
 for(let x=-10;x<=10;x++)for(let z=-7;z<=5;z++)box(deck,x,0,z,.975,.025,.975,0x30514f);
 for(const z of [1.38,3.54])box(deck,0,.028,z,21,.018,.035,0xa1bfae);
 for(let i=-10;i<11;i++)box(deck,i,.028,4.6,.34,.014,.045,steel);
 for(const x of [-6.2,0,6.2])box(deck,x,.023,-.55,5.91,.009,7.78,0x223e3d);
 batch(deck);
 // Tool bays and overhead rail. Front faces look toward +Z.
 function cabinet(g,x,z,w,h,d){
  const m=group(g,x,0,z),f=d/2;
  box(m,0,.14,0,w-.18,.28,d-.15,black);box(m,0,h/2+.13,0,w,h-.26,d,white);
  box(m,0,h-.07,0,w+.04,.14,d+.04,steel);
  box(m,0,h-.22,f,w,.09,.025,teal);
  for(let k=0;k<3;k++){
   const a=(k-1)*w/3;
   box(m,a,h*.53,f+.02,w/3-.04,h*.71,.04,light);
   box(m,a+w/9,h*.5,f+.06,.035,.28,.04,slate);
   for(let j=0;j<5;j++)box(m,a,h*.24+.055*j,f+.049,w*.21,.019,.022,steel);
  }
  for(let k=0;k<2;k++){const a=(k-.5)*w*.43;
   box(m,a,h+.03,0,w*.36,.09,d*.76,slate);
   for(let j=-4;j<=4;j++)box(m,a,h+.08,j*d*.072,w*.32,.025,.028,steel);
  }
  box(m,w*.27,h*.73,f+.09,.52,.46,.12,black);box(m,w*.27,h*.73,f+.16,.43,.34,.02,teal);
  drum(m,-w*.4,h+.22,0,.04,.46,black);drum(m,-w*.4,h+.48,0,.069,.14,mint);
 }
 function port(g,x){
  const m=group(g,x,0,2.4);
  box(m,0,.47,0,1.22,.92,1.16,white);box(m,0,.46,.59,1.1,.74,.05,steel);
  box(m,0,.73,.63,.79,.16,.05,black);
  for(let j=-1;j<2;j++)dot(m,.18*j,.73,.66,.036,j===1?gold:mint);
  box(m,0,.94,0,1.52,.12,1.5,black);
  for(const [x,z] of [[-.49,.39],[.49,.39],[0,-.5]])drum(m,x,1.04,z,.068,.09,gold);
 }
 function pod(g,x,y,z,focus=false){
  const m=group(g,x,y,z);
  box(m,0,.055,0,1.37,.11,1.31,black);
  box(m,0,.57,0,1.3,.94,1.26,focus?gold:blue,.21);
  for(const side of [-1,1]){
   for(const f of [-.54,.54])box(m,side*.61,.57,f,.085,.94,.09,focus?gold:steel);
   box(m,side*.69,.54,0,.11,.36,.38,slate)
  }
  for(let j=0;j<7;j++)if(!focus||j!==3)drum(m,0,.21+j*.11,0,.54,.045,silicon,32);
  box(m,0,1.04,0,1.34,.1,1.31,focus?gold:slate);
  box(m,0,1.13,0,.44,.1,.42,black);box(m,0,1.21,0,.63,.075,.61,steel);batch(m);return m;
 }
 const bays=group(hall);
 for(const x of [-6.2,6.2]){
  cabinet(bays,x,-.44,4.72,2.78,3.8);cabinet(bays,x,-4.65,4.24,3.5,3.5);
  for(let j=-1;j<=1;j++){port(bays,x+j*1.58);if(j)pod(bays,x+j*1.58,1,2.4)}
 }
 for(const z of [2.4,-6.65]){
  for(const a of [-.25,.25]){
   box(bays,0,5.25,z+a,20,.25,.12,steel);box(bays,0,5.13,z+a,20,.05,.15,black);
   for(let j=-9;j<=9;j+=3)box(bays,j,5.69,z+a,.05,.75,.05,steel);
  }
  for(let j=-9;j<=9;j+=3)box(bays,j,5.43,z,.13,.09,.75,white)
 }
 cabinet(bays,0,.38,5.46,2.65,2.2);
 batch(bays);
 const transporter=group(hall,0,0,2.4),hoist=group(hall,0,0,2.4);
 box(transporter,0,4.99,0,.92,.34,.72,black);box(transporter,0,4.65,0,1.9,.46,1.62,light);
 box(transporter,0,4.61,0,1.94,.15,1.66,gold);
 const straps=[];
 for(const a of [-1,1]){
  box(transporter,a*.9,3.88,0,.13,1.35,1.56,white);
  box(transporter,a*.9,3.12,0,.14,.18,1.56,slate);
  for(const z of [-.43,.43])straps.push(box(transporter,a*.42,4,z,.04,1,.042,black))
 }
 const grippers=[-1,1].map(side=>{
   const hand=group(hoist);box(hand,0,-.105,0,.067,.18,.36,black);box(hand,-side*.043,-.165,0,.145,.045,.34,black);return hand
 });
 box(hoist,0,0,0,1.19,.16,1.13,slate);box(hoist,0,.1,0,1.05,.08,1.08,white);
 const load=pod(front,0,1,2.4,true),door=box(front,0,1.56,1.72,1.25,1.04,.09,slate);
 const platform=group(front);
 for(const x of [-1.85,0,1.85]){port(platform,x);if(x)pod(platform,x,1,2.4)}
 box(platform,0,.35,.04,5.5,.66,2.97,steel);box(platform,0,.72,.04,5.53,.1,2.97,white);
 for(let side of [-1,1]){
  box(platform,side*2.7,1.39,.04,.11,1.32,3,steel);
  for(const z of [-1.34,1.45])box(platform,side*2.62,1.99,z,.13,2.54,.15,slate)
 }
 box(platform,0,.8,.01,4.6,.09,.37,slate);
 drum(platform,-1.89,1.05,0,.65,.49,black);drum(platform,-1.89,1.37,0,.58,.15,steel);
 ring(platform,-1.89,1.454,0,.5,.028,mint);
 batch(platform);
 const beam=box(front,0,1.94,1.67,1.3,.025,.04,mint);
 const wafer=group(fab);
 drum(wafer,0,0,0,.555,.062,gold,64);drum(wafer,0,.035,0,.521,.014,0xe78a43,64);
 ring(wafer,0,.048,0,.538,.034,0xffdb98);
 box(wafer,0,.049,.506,.095,.016,.08,black);
 for(let k=-3;k<=3;k++)for(let j=0;j<=1;j++){
  const n=Math.sqrt(.51**2-(k*.13)**2)*2;
  box(wafer,j?0:k*.13,.045,j?k*.13:0,j?n:.006,.004,j?.006:n,0xffc681)
 }
 batch(wafer);
 // Symmetric folding arms. The wrist stays radial while the two elbows bend outwards.
 function robot(g){
  drum(g,0,.92,0,.42,.62,slate);drum(g,0,1.19,0,.37,.14,steel);
  const rotor=group(g),links=[];
  for(const a of [-1,1]){
   const upper=box(rotor,0,1.29,0,.14,.105,1,white),fore=box(rotor,0,1.38,0,.12,.082,1,teal);
   const joint=drum(rotor,0,1.35,0,.12,.19,black);links.push({a,upper,fore,joint})
  }
  drum(rotor,0,1.35,0,.23,.18,white);ring(rotor,0,1.45,0,.16,.08,teal);
  const fork=group(rotor);
  box(fork,0,1.446,-.55,.51,.065,.24,slate);
  for(const a of [-1,1])box(fork,a*.18,1.468,-.08,.105,.056,.87,steel);
  return (angle,r,lift=0)=>{
   rotor.rotation.y=angle;rotor.position.y=lift;fork.position.z=r;
   const half=(r-.55)/2,spread=Math.sqrt(1.01-half*half);
   for(const {a,upper,fore,joint} of links){
    joint.position.set(a*spread,1.35,half);
    upper.position.set(a*spread/2,1.29,half/2);upper.rotation.y=a*Math.atan2(spread,half);
    fore.position.set(a*spread/2,1.38,1.5*half);fore.rotation.y=-upper.rotation.y;
   }
  }
 }
 const air=robot(front),vac=robot(back);
 const shell=group(lock);
 box(shell,0,.54,0,1.96,1.07,1.82,slate);box(shell,0,1.07,0,2.06,.13,1.98,white);
 box(shell,0,1.62,0,1.89,1,1.78,blue,.12);
 for(const a of [-1,1]){
  box(shell,a*.94,1.6,0,.085,1.06,1.94,steel);
  for(const b of [-1,1]){
   box(shell,a*.81,1.62,b*.92,.29,1.05,.16,white);
   drum(shell,a*.38,1.31,b*.29,.044,.38,gold)
  }
  box(shell,0,2.08,a*.92,2.02,.15,.2,white);
  box(shell,0,1.18,a*.92,1.94,.27,.16,steel);
 }
 box(shell,0,2.15,0,2.05,.08,1.95,blue,.25);
 drum(shell,-.71,2.27,0,.16,.28,slate);drum(shell,-.71,2.435,0,.12,.05,mint);
 box(shell,1.65,.4,0,.99,.79,1.1,black);
 for(let j=0;j<7;j++)box(shell,1.65,.48,(j-3)*.135,1.03,.74,.054,steel);
 drum(shell,1.3,.91,0,.155,1.04,slate);drum(shell,1.12,1.33,0,.145,.62,slate).rotation.z=PI/2;
 batch(shell);
 const gates=[1,-1].map(a=>{const g=group(lock,0,0,a*.93);box(g,0,0,0,1.42,.73,.086,slate);box(g,0,.18,a*.052,1.36,.055,.026,gold);return g});
 const gas=Array.from({length:64},()=>dot(lock,0,0,0,.026,mint));
 const cluster=group(back);
 drum(cluster,0,.44,0,1.56,.81,slate,8).rotation.y=PI/8;
 drum(cluster,0,.885,0,1.59,.105,white,8).rotation.y=PI/8;
 drum(cluster,0,1.49,0,1.56,1.12,blue,8,.09).rotation.y=PI/8;
 for(let j=0;j<8;j++){
  const a=(j+.5)*PI/4;
  drum(cluster,1.52*cos(a),1.48,1.52*sin(a),.055,1.22,steel,8)
 }
 function chuck(g){
  drum(g,0,.49,0,.59,.98,black);drum(g,0,.91,0,1.03,.29,steel);
  drum(g,0,1.07,0,.91,.13,slate);drum(g,0,1.185,0,.68,.13,white);
  ring(g,0,1.24,0,.628,.046,teal);boltCircle(g,1.145,.832,16,light)
 }
 for(const [x,z] of [[-2.54,0],[0,-2.53],[2.54,0]]){
  const g=group(cluster,x,0,z);chuck(g);
  if(x>0){drum(g,0,1.61,0,.99,1.02,blue,48,.14);ring(g,0,2.115,0,.99,.036,gold);continue}
  drum(g,0,1.59,0,1.02,1.12,white,12);
  drum(g,0,2.17,0,1.04,.17,slate,12);drum(g,0,2.32,0,.92,.16,steel);
  boltCircle(g,2.415,.82,14,white);
  box(g,0,2.65,0,1.03,.51,1.02,black);box(g,0,2.8,.52,.87,.045,.05,mint);
 }
 batch(cluster);
 const pins=group(back,2.54,0,0);
 for(const a of [0,2*PI/3,4*PI/3])drum(pins,.39*cos(a),1.245,.39*sin(a),.023,.51,gold);
 const cell=group(scene),housing=group(cell);chuck(housing);
 // Half of the cylindrical wall is removed to reveal the electrode gap.
 item(housing,new T.Mesh(new T.CylinderGeometry(1,1,1.55,60,1,true,PI/2,PI),mat(steel,.5)),0,1.87,0);
 for(const a of [-1,1])box(housing,a,1.87,0,.065,1.55,.11,white);
 drum(housing,0,2.66,0,1.05,.14,white);drum(housing,0,2.53,0,.85,.12,slate);
 drum(housing,0,2.8,0,.73,.17,steel);drum(housing,0,3.035,0,.135,.34,teal);
 boltCircle(housing,2.745,.92,18,slate);
 for(const a of [-1,1]){
  drum(housing,a*.78,.59,0,.1,.6,steel);drum(housing,a*.91,.31,0,.105,.47,steel).rotation.z=PI/2;
 }
 drum(housing,0,1.285,0,.56,.066,gold,64);
 batch(housing);
 const glow=group(cell);
 for(let j=0;j<6;j++)drum(glow,0,1.99,0,.78-j*.04,.71-j*.08,0x9567fa,48,.105);
 const particles=Array.from({length:98},(_,k)=>dot(cell,0,0,0,k%2?.021:.017,[mint,0xd99bff,blue,0xffc887][k%4]));
 const cut=group(scene),mask=group(cut),film=group(cut);
 box(cut,0,.225,0,5,.45,2.65,slate);box(cut,0,.52,0,5,.14,2.65,0xc17b4d);
 box(cut,0,.76,0,5,.34,2.65,0x90afc7);
 const recess=[],ions=[];
 for(const x of [-2,-.69,.69,2]){
  const w=Math.abs(x)>1?.99:.76;
  box(film,x,1.53,0,w,1.2,2.65,white);
  box(mask,x,.177,0,w,.354,2.65,teal)
 }
 for(const x of [-1.2875,0,1.2875]){
  const w=x?.435:.62;
  recess.push(box(cut,x,1.53,0,w,1.2,2.65,white));
  for(let j=0;j<17;j++)ions.push(dot(cut,x+.36*w*sin(j*4),0,1.2*cos(j*5),.038,j%2?gold:0xd99bff))
 }
 mask.position.y=2.13;
 const shots=[
 // target, horizontal and vertical extents, azimuth, elevation
  [[0,2.36,-.55],25,14.8,.32,.47],
  [[0,1.15,.15],9,6.6,.82,.85],
  [[.3,1.23,0],5.65,4.3,.64,.47],
  [[.2,1.45,-4.65],10,8.5,.34,.85],
  [[0,1.58,0],5.85,4.38,.29,.25],
  [[0,1.49,0],7.85,5.5,.41,.43]
 ];
 const line=window.processLine({T,scene,v,group,box,drum,ring,dot,item,mat,batch,boltCircle,white,light,steel,slate,black,teal,mint,gold,blue,silicon,smooth,PI,sin,cos});
 let current=-1,phase=0,dx=0,dy=0,zoom=1,width=0,height=0;
 const tags=Array.from({length:3},()=>{const node=document.createElement('span');el('tags').append(node);return node});
 function label(items){
  const used=[];
  tags.forEach((node,k)=>{
   node.hidden=true;if(!items[k])return;
   const [text,x,y,z]=items[k],pt=v(x,y,z).project(cam);
   const u=width*(pt.x+1)/2,b=height*(1-pt.y)/2-13;
   if(u<15||u>width-15||b<32||b>height||used.some(([a,h])=>Math.abs(a-u)<96&&Math.abs(h-b)<36))return;
   if(b<79&&(u>width-163||u<93))return;
   used.push([u,b]);node.hidden=false;
   if(node.textContent!==text)node.textContent=text;
   node.style.left=Math.max(51,Math.min(width-51,u))+'px';node.style.top=b+'px'
  })
 }
 function draw(n,p){
  const i=n>=9&&n<=14?n-9:-1;
  if(n!==current){dx=dy=0;zoom=1}
  current=n;phase=p;
  if(!width||!height)return;
  const [at,w,h,az,elev]=i<0?line.view(n):shots[i],aspect=width/height;
  const sy=Math.max(w/aspect,h)/zoom/2,angle=az+dx,pitch=Math.max(.09,Math.min(1.53,elev+dy));
  cam.left=-sy*aspect;cam.right=sy*aspect;cam.top=sy;cam.bottom=-sy;
  cam.position.copy(v(...at)).addScaledVector(v(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)),30);
  cam.lookAt(...at);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  line.root.visible=i<0;
  if(i<0){
   fab.visible=cell.visible=cut.visible=false;
   const labels=line.draw(n,p);
   renderer.render(scene,cam);label(labels);return
  }
  fab.visible=i<4;hall.visible=i===0;front.visible=i<2;back.visible=i===0||i===3;
  lock.position.z=i===2?0:-2.4;deck.visible=i!==2;cell.visible=i===4;cut.visible=i===5;
  const f=(a,b)=>smooth(p,a,b);
  const x=i===0?-6.2*(1-f(.02,.44)):0,y=i===0?1+2.07*(1-f(.47,.77)):1;
  transporter.position.x=x;hoist.position.set(x,y+1.33+2.07*f(.8,.99),2.4);
  grippers.forEach((g,j)=>g.position.x=(2*j-1)*(.37+.14*f(.77,.81)));
  for(const s of straps){s.scale.y=4.43-hoist.position.y;s.position.y=4.43-s.scale.y/2}
  load.position.set(x,y,2.4);door.position.set(x,y+.56-(i===1?1.11*f(0,.12):0),1.72);
  beam.visible=i===1&&p>.12&&p<.23;beam.position.y=1.97-.87*f(.12,.23);
  const openAir=i===1?f(.65,.78):i===2?1-f(.04,.22):0;
  const openVac=i===2?f(.79,.96):i===3?1-f(.32,.43):0;
  gates[0].position.y=1.67-openAir*.79;gates[1].position.y=1.67-openVac*.79;
  gas.forEach((m,j)=>{m.visible=i===2&&j<64*(1-f(.21,.79));m.position.set(.76*cos(j*31+p*7),1.6+.38*sin(j*4+p*12),.73*sin(j*2+p*8))});
  wafer.position.set(x,y+.54,2.4);wafer.rotation.y=0;air(0,.83);vac(0,.83);
  let labels=[];
  if(i===0)labels=[['天车 · OHT',x,5.28,2.4],['刻蚀机',0,2.84,0],['光刻区',-6.2,3,-1.32]];
  if(i===1){
   const a=-PI/2*(f(.34,.45)+f(.7,.81));
   const r=.84+1.56*(f(.17,.25)-f(.26,.34)) +1.05*(f(.45,.5)-f(.51,.54)+f(.62,.66)-f(.67,.7))+1.56*(f(.81,.91)-f(.92,.99));
   air(a,r,p<.25||p>.91?-.054:0);
   if(p>.25&&p<.91)wafer.position.set(r*sin(a),1.54,r*cos(a));
   if(p>=.51&&p<=.66)wafer.position.set(-1.89,1.54,0);
   if(p>=.91)wafer.position.set(0,1.54,-2.4);
   wafer.rotation.y=a+PI*1.29*f(.54,.62);
   labels=[['晶圆盒',0,2.26,2.4],['对准台',-2.29,1.84,0],['真空锁',0,2.23,-2.4]];
  }
  if(i===2){
   wafer.position.set(0,1.54,0);
   labels=[['大气门'+(openAir>.95?'开':openAir>.02?'关闭中':'关'),0,1.75,1],['真空阀'+(openVac>.95?'开':openVac>.02?'开启中':'关'),0,2.13,-.92],['抽气泵',1.69,.94,0]];
  }
  if(i===3){
   const a=PI/2*f(.33,.52),r=.87+1.63*(f(.01,.12)-f(.15,.32))+1.67*(f(.53,.68)-f(.74,.89));
   vac(a,r,p<.12||p>.72?-.055:0);
   pins.position.y=-.25*f(.88,.985);
   wafer.position.set(0,1.54,-2.4);
   if(p>.12)wafer.position.set(r*sin(a),1.54,-4.9+r*cos(a));
   if(p>=.68)wafer.position.set(2.54,1.54+pins.position.y,-4.9);
   labels=[['目标工艺腔',2.54,2.17,-4.9],['真空机械手',0,1.44,-4.9],['真空锁',0,2.25,-2.4]];
  }
  if(i===4){
   const ignition=f(.22,.34);glow.scale.setScalar(.01+ignition*(.99+.018*sin(p*68)));
   particles.forEach((m,j)=>{
    const u=(j*.618+p*(j%2?5:3))%1;
    m.visible=j%4===0||p>.24;
    const theta=j*2.4+p,r=.53*Math.sqrt((j*.727)%1);
    m.position.set(r*cos(theta),2.46-u*(j%4===0?.72:1.13),r*sin(theta));
    if(j%4===1){m.position.y=1.54+.81*u;m.position.x+=.14*sin(j+p*21)}
    if(j%4===3){m.visible=p>.55;m.position.set((j%8===3?1:-1)*(.36+.43*Math.min(1,u*2)),1.37+.2*sin(u*PI)-.74*u*u,.08)}
   });
   labels=[['晶圆',-.54,1.33,.2],['上电极',-.71,2.71,-.2],['静电卡盘',.84,.86,.4]];
  }
  if(i===5){
   const depth=f(.2,.66),remain=1-depth;
   mask.scale.y=1-f(.76,.96);mask.visible=p<.96;
   recess.forEach(m=>{m.scale.y=Math.max(.0001,1.2*remain);m.position.y=.93+.6*remain;m.visible=remain>.0001});
   ions.forEach((m,j)=>{m.visible=p>.14&&p<.67;m.position.y=3.21-(1.06+depth*1.16)*((j*.618+p*4)%1)});
   labels=[['沟槽',0,2.49-depth*.38,1.1],['介质层',1.99,1.47,1.32],...(p<.91?[['掩膜',-2,2.53,0]]:[])];
   if(p<.25)labels[0][0]='开口'
  }
  renderer.render(scene,cam);label(labels)
 }
 const redraw=()=>{if(current>=0)draw(current,phase)};
 const resize=()=>{
  width=frame.clientWidth;height=frame.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(width,height,false);redraw()
 };
 new ResizeObserver(resize).observe(frame);resize();
 let drag;
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,dx,dy];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;dx=drag[2]-(e.clientX-drag[0])*.009;dy=drag[3]+(e.clientY-drag[1])*.006;redraw()};
 canvas.onlostpointercapture=()=>drag=null;
 document.querySelectorAll('.tour-tools button').forEach((b,i)=>b.onclick=()=>{
  if(i===2){zoom=1;dx=dy=0}else zoom=Math.min(2.3,Math.max(.65,zoom*(i?1.2:1/1.2)));redraw()
 });
 return {draw};
};
