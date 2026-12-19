// Each shot owns a local coordinate system. Kinematics use absolute phase so that
// scrubbing, changing speed, or skipping a chapter always yields the same geometry.
window.processLine=function({T,scene,v,group,box,drum,ring,dot,item,mat,batch,boltCircle,white,light,steel,slate,black,teal,mint,gold,blue,silicon,smooth,PI,sin,cos}){
 const root=group(scene), defs={},tau=2*PI,cu=0xe98c4e,ink=0x102c35,uv=0xd99bff,red=0xe96048;
 function shot(n,y,w,h,az,elev,make){defs[n]={view:[[0,y,0],w,h,az,elev],make}}
 function row(n,fn){return Array.from({length:n},(_,j)=>fn(j))}
 function grid(nx,nz,dx,dz,fn){return row(nx,i=>row(nz,j=>fn((i-(nx-1)/2)*dx,(j-(nz-1)/2)*dz,i,j))).flat()}
 function line(g,a,b,r,c,opacity=1){
  const d=v(...b).sub(v(...a)),pos=v(...a).addScaledVector(d,.5);
  const m=drum(g,...pos.toArray(),r,d.length(),c,12,opacity);
  m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return m
 }
 function pipe(g,points,r,c){
  const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
  return item(g,new T.Mesh(new T.TubeGeometry(curve,28,r,9,false),mat(c,1)),0,0,0)
 }
 function rail(g,x,y,z,w,h,d){
  box(g,x,y,z,w,h,d,slate);
  for(const a of [-1,1])box(g,x,y+h/2,z+d*a*.35,w,.04,.045,light)
 }
 function deck(g,w,d,y=0){
  box(g,0,y-.23,0,w-.15,.32,d-.16,ink);
  box(g,0,y-.08,0,w,.17,d,steel);
  box(g,0,y+.014,0,w-.1,.03,d-.1,slate);
  for(const a of [-1,1])for(const b of [-1,1])drum(g,a*(w/2-.16),y+.04,b*(d/2-.16),.058,.03,white,6)
 }
 function windowWall(g,r,b,t,c=blue){
  const m=item(g,new T.Mesh(new T.CylinderGeometry(r,r,t-b,56,1,true,PI/2,PI),mat(c,.23)),0,(t+b)/2,0);
  for(const a of [-r,r])box(g,a,(t+b)/2,0,.055,t-b,.08,steel);return m
 }
 function disc(g,r,color=silicon,focus=true){
  const a=group(g);
  drum(a,0,0,0,r,.067,color,64);
  ring(a,0,.03,0,r,.015,focus?gold:steel);
  box(a,0,.038,r-.04,.09,.012,.072,ink);
  if(focus)box(a,0,.04,-r+.052,.15,.013,.08,gold);
  return a
 }
 function holes(g,r,y,num=4){
  for(let k=1;k<=num;k++)row(8*k,j=>drum(g,r*k/num*cos(j*tau/(8*k)),y,r*k/num*sin(j*tau/(8*k)),.028,.013,ink,8))
 }
 function lift(m,y,h){m.position.y=y+h/2;m.scale.y=Math.max(.0001,h);m.visible=h>.0001}
 function pulse(t,a,b,d=.04){return smooth(t,a,a+d)-smooth(t,b-d,b)}
 function pathDots(g,pts,count,r,c){
  const path=new T.CatmullRomCurve3(pts.map(p=>v(...p)));
  const dots=row(count,()=>dot(g,0,0,0,r,c));
  return (t,show=true)=>dots.forEach((m,j)=>{m.visible=show;if(show)m.position.copy(path.getPoint((j/count+t)%1))})
 }
 function emit(g,count,r,c){return row(count,j=>dot(g,0,0,0,r,Array.isArray(c)?c[j%c.length]:c))}
 function shower(g,y,r){
  drum(g,0,y,0,r,.12,steel);ring(g,0,y+.063,0,r*.95,.023,white);
  drum(g,0,y+.16,0,r*.8,.19,blue,48,.22);
  drum(g,0,y+.3,0,r*.88,.09,slate);drum(g,0,y+.53,0,r*.17,.42,steel);
  boltCircle(g,y+.353,r*.75,12,white);holes(g,r*.84,y-.061);holes(g,r*.84,y+.058)
 }
 // 0. Wire web and a cylindrical ingot, with the rightmost slice singled out.
 shot(0,1.57,9.9,6.38,.54,.36,g=>{
  const base=group(g),saw=group(g),chunks=[];
  deck(base,6.7,4.65);
  for(const z of [-1.88,1.88]){
   const roller=drum(saw,-.55,0,z,.24,4.26,slate);roller.rotation.z=PI/2;
   for(const x of [-2.73,1.63])drum(saw,x,0,z,.3,.18,steel).rotation.z=PI/2;
   for(const x of [-2.78,1.68])box(base,x,1.5,z,.16,3,.17,steel)
  }
  row(15,j=>{
   const x=-2.24+j*.24;
   const m=drum(g,x,1.58,0,1.14,.239,j===14?silicon:steel,72);m.rotation.z=-PI/2;chunks.push(m);
   if(j!==14)line(saw,[x+.12,0,-1.88],[x+.12,0,1.88],.011,light)
  });
  const edge=ring(g,0,1.58,0,1.14,.022,gold);edge.rotation.set(0,PI/2,0);
  box(base,-.55,.22,0,3.75,.35,1.4,black);box(base,-.55,.425,0,3.52,.08,.75,white);
  const gleam=box(g,0,1.58,0,.013,1,.06,mint,.65);
  batch(base);batch(saw);
  return(p,f)=>{
   saw.position.y=3.32-3.08*f(.14,.55);
   chunks.forEach((m,j)=>{m.position.x=-2.24+j*.24+(j===14?1.72:(j-7)*.067)*f(.54,.8);m.scale.y=.239-(j===14?.17:0)*f(.55,.77)});
   edge.position.x=chunks[14].position.x+.5*chunks[14].scale.y;
   const z=2.24*f(.78,.99)-1.12;gleam.visible=p>.78&&p<.99;gleam.position.set(edge.position.x+.01,1.58,z);gleam.scale.y=2*Math.sqrt(1.27-z*z);
   return [['目标硅片',edge.position.x,2.7,0],['单晶硅棒',-1.48,2.74,0],['线网',-.55,saw.position.y,1.78]]
  }
 });
 shot(1,1.23,8.5,5.1,.47,.38,g=>{
  const iso=group(g),gate=group(g),via=group(g),doped=group(g),chips=emit(g,54,.033,gold);
  box(g,0,.34,0,5.8,.68,2.5,slate);
  for(const x of [-1.38,1.38]){
   box(g,x,.88,0,2.38,.4,2.5,silicon);
   box(gate,x,.035,0,.87,.07,2.5,light);box(gate,x,.315,0,.72,.49,2.49,teal);
   for(const side of [-1,1]){
    const xx=x+side*.79;
    box(doped,xx,-.126,0,.68,.26,2.52,0x96dabe);
    box(via,xx,.52,0,.28,1.04,.46,steel);box(via,xx,1.14,0,.52,.21,2.5,cu)
   }
   box(via,x,.79,-.65,.22,.46,.25,steel);box(via,x,1.14,-.65,.42,.21,.45,cu)
  }
  for(const x of [-2.735,0,2.735])box(iso,x,.2,0,x===0?.38:.33,.4,2.5,white);
  iso.position.y=.68;gate.position.y=via.position.y=doped.position.y=1.08;
  const dielectric=box(g,0,1.6,0,5.8,1,2.5,blue,.19);
  return(p,f)=>{
   iso.scale.y=f(0,.23);gate.scale.y=f(.23,.47);via.scale.y=f(.77,.98);doped.scale.y=f(.5,.73);
   for(const m of [iso,gate,via,doped])m.visible=m.scale.y>0;
   lift(dielectric,1.08,f(.71,.83));
   chips.forEach((o,k)=>{o.visible=p>.46&&p<.72;o.position.set((k%4<2?-1:1)*1.38+(k%2?1:-1)*.79+.2*sin(k*8),1.04+1.74*((k*.319+12-p*6)%1),cos(k*3.5))});
   return [['栅极',1.38,1.77,0],['隔离区',0,1.1,1.2],p>.79?['接触柱',-2.17,2.34,0]:['硅衬底',-2,.68,1.24]]
  }
 });
 // 2. Four wafers index between fixed pedestals. The fork drops below the supports before returning.
 shot(2,1.22,9.4,6.85,.44,.69,g=>{
  const fixed=group(g),fork=group(g),rotor=group(g),plumes=[],plates=[];
  deck(fixed,5.65,5.65);
  for(const x of [-2.78,2.78]){
   box(fixed,x,.99,0,.09,2,5.6,blue,.105);
   for(const z of [-2.77,2.77])box(fixed,x,1.07,z,.13,2.18,.13,steel)
  }
  box(fixed,0,1.01,-2.78,5.6,2,.08,blue,.16);
  drum(fixed,0,.67,0,.25,1.34,black);drum(fork,0,0,0,.32,.16,steel);
  row(4,j=>{
   const a=PI/4+j*PI/2,x=1.86*cos(a),z=1.86*sin(a);
   const st=group(fixed,x,0,z);
   drum(st,0,.31,0,.85,.59,slate);drum(st,0,.645,0,1.09,.13,white);
   drum(st,0,.77,0,.76,.125,steel);ring(st,0,.65,0,1.05,.035,teal);
   const head=group(st,0,1.98,0);
   drum(head,0,0,0,1,.142,steel);drum(head,0,.135,0,.89,.14,slate);
   drum(head,0,.36,0,.18,.43,light);boltCircle(head,.23,.71,12,steel);
   const glow=drum(g,x,1.37,z,.91,.87,uv,36,.18);plumes.push(glow);
   const carry=group(rotor,x,0,z);disc(carry,.98,silicon,j===0);
   plates.push(drum(carry,0,.045,0,.94,.02,j===0?gold:blue,48,.58));
   const jaw=group(fork);jaw.rotation.y=-a;
   box(jaw,.5,0,0,.88,.12,.14,light);
   for(const sign of [-1,1]){
    line(jaw,[.75,0,0],[1.45,0,.84*sign],.06,white);
    box(jaw,1.92,0,.84*sign,1,.08,.106,white)
   }
  });
  batch(fixed);batch(fork);
  return (p,f)=>{
   const q=Math.min(3.999,p*4),k=Math.floor(q),u=q-k,spin=k===3?0:smooth(u,.6,.89);
   rotor.rotation.y=(k+spin)*PI/2;
   fork.rotation.y=(spin-smooth(u,.93,1))*PI/2;
   fork.position.y=.609+(k===3?0:.48*pulse(u,.48,.98,.11));
   rotor.position.y=Math.max(.87,fork.position.y+.077);
   plumes.forEach(m=>m.visible=u<.48||k===3);
   plates.forEach((m,j)=>{m.scale.y=.016+.05*((j+k)%4+smooth(u,0,.46));m.position.y=.035+m.scale.y/2});
   const a=PI/4-rotor.rotation.y;
   return [['第 '+(k+1)+' 站',1.86*cos(a),1.38,1.86*sin(a)],['喷淋头',-1.32,2.43,-1.32],['换位拨叉',0,1.4,0]]
  }
 });
 shot(3,1.75,7.6,5.15,.37,.24,g=>{
  const main=group(g);deck(main,4.9,3.8);windowWall(main,1.87,.1,2.92);
  drum(main,0,.57,0,.54,1.05,slate);drum(main,0,.97,0,1.51,.23,steel);
  drum(main,0,1.14,0,1.4,.13,white);ring(main,0,1.065,0,1.47,.038,gold);
  disc(main,1.34).position.y=1.24;shower(main,2.76,1.6);
  const film=drum(g,0,1.28,0,1.33,.1,light);
  const mist=drum(g,0,2.06,0,1.35,.9,uv,48,.2);
  const particles=emit(g,90,.031,[mint,blue,uv]);
  const out=[];
  for(const side of [-1,1]){
   const route=[[side*1.25,1.53,0],[side*1.68,1.01,0],[side*1.72,.55,0],[side*2.54,.46,0]];
   pipe(main,route.slice(1),.15,steel);out.push(pathDots(g,route,10,.042,gold))
  }
  batch(main);
  return(p,f)=>{
   particles.forEach((m,j)=>{
    const u=(j*.618+p*2.6)%1,r=Math.sqrt((j*.341)%1)*1.26;
    m.visible=u<Math.min(1,p*2.3)&&p<.94;
    m.position.set(r*cos(j*7)*smooth(u,.08,.26),3.48-2.07*u,r*sin(j*7)*smooth(u,.08,.26))
   });
   mist.scale.y=pulse(p,.37,.96,.08);mist.visible=mist.scale.y>.001;lift(film,1.276,.16*f(.42,.96));out.forEach(fn=>fn(2*p,p>.45));
   return [['介质膜',1,1.5,.78],['喷淋头',-1.2,2.97,0],['加热盘',-1.06,.99,.8]]
  }
 });
 // 4. Spin cup, drain and adjacent hotplate.
 shot(4,1.24,8.55,5.36,.43,.53,g=>{
  const base=group(g),cup=group(base,-1.6,0,0),head=group(g),carrier=group(g);
  deck(base,6.68,3.5);
  drum(cup,0,.46,0,1.51,.74,white);drum(cup,0,.84,0,1.45,.04,ink);
  for(const y of [.86,1.02,1.18,1.33])ring(cup,0,y,0,1.42,.064,steel);
  drum(cup,0,.99,0,.4,.59,black);drum(cup,0,1.25,0,.91,.14,steel);
  drum(base,1.6,.64,0,1.28,1.14,white);drum(base,1.6,1.267,0,1.21,.104,slate);
  for(let j=0;j<6;j++)ring(base,1.6,1.32,0,.25+j*.17,.024,gold);
  rail(base,0,2.5,-1.43,6.5,.2,.25);
  for(const x of [-3,3])box(base,x,1.33,-1.45,.25,2.63,.25,steel);
  box(head,0,2.53,-.69,.25,.27,1.65,light);drum(head,0,2.31,0,.135,.4,slate);drum(head,0,2.03,0,.055,.19,steel);
  pipe(head,[[0,2.46,-1.42],[0,2.9,-1.04],[0,2.73,0]],.048,teal);
  disc(carrier,1.14,steel);const resist=drum(carrier,0,.049,0,1,.028,teal,64);
  const fluid=drum(g,-1.6,1.67,0,.032,.56,teal);
  const drops=emit(g,36,.026,mint);
  const hand=group(g);for(const side of [-1,1])box(hand,side*.41,0,-.3,.12,.065,1.94,white);
  box(hand,0,0,-1.26,1.08,.1,.3,slate);batch(base);
  return(p,f)=>{
   const transit=f(.78,.93),up=pulse(p,.71,.99,.06),radius=f(.28,.63);
   head.position.x=-2.91+1.31*pulse(p,.01,.55,.21);
   carrier.position.set(-1.6+3.2*transit,1.37+.42*up,0);
   carrier.rotation.y=f(.28,.74)*tau*4;
   hand.position.set(carrier.position.x,carrier.position.y-.071,-2+2*f(.61,.73));hand.visible=p>.61&&p<.99;
   fluid.visible=p>.237&&p<.345;resist.scale.x=resist.scale.z=1.14*Math.sqrt(radius);
   drops.forEach((m,j)=>{const u=(p*6+j*.367)%1;m.visible=p>.52&&p<.705;m.position.set(-1.6+(1.1+.28*u)*cos(j),1.4-.36*u*u,(1.1+.28*u)*sin(j))});
   return [['旋涂杯',-2.49,1.34,.6],['热板',1.8,1.47,.3],['供胶喷嘴',head.position.x,2.73,0]]
  }
 });
 // 5. Source vessel, open central bore through a curved collector.
 shot(5,1.92,7.48,5.75,.21,.27,g=>{
  const fixed=group(g);deck(fixed,4.85,3.94);
  drum(fixed,0,.51,0,.395,.97,black);drum(fixed,0,.83,0,.46,.17,steel);
  ring(fixed,0,1.38,0,1.64,.061,steel);ring(fixed,0,3.93,0,.61,.1,white);
  ring(fixed,0,3.94,0,.48,.05,slate);
  const bowl=row(25,j=>{const x=.17+j*.06;return new T.Vector2(x,.98+x*x*.162)});
  item(fixed,new T.Mesh(new T.LatheGeometry(bowl,72),new T.MeshStandardMaterial({color:0x9ab6d6,metalness:.36,roughness:.12,side:T.DoubleSide})),0,0,0);
  item(fixed,new T.Mesh(new T.CylinderGeometry(.63,1.72,2.52,48,1,true,PI/2,PI),mat(blue,.2)),0,2.66,0);
  for(const a of [-1,1]){
   line(fixed,[a*1.63,1.38,0],[a*.62,3.93,0],.056,steel);
   line(fixed,[a*1.65,1.35,0],[a*1.65,.05,0],.095,white);
   line(fixed,[a*2.22,2.07,0],[a*1.25,2.07,0],.17,steel);
   line(fixed,[a*2.5,2.07,0],[a*1.87,2.07,0],.32,slate)
  }
  const tin=dot(g,0,2.07,0,.12,white),laser=drum(g,0,1.125,0,.046,1.88,gold);
  const plasma=group(g);for(let j=0;j<5;j++)drum(plasma,0,0,0,.24+.075*j,.16+.052*j,uv,40,.24);
  dot(plasma,0,0,0,.19,light);plasma.position.y=2.07;
  const rays=group(g);row(12,j=>{
   const r=1.12+.31*(j%2),a=tau*j/12,q=[r*cos(a),.98+r*r*.162,r*sin(a)];
   line(rays,[0,2.07,0],q,.013,uv,.78);line(rays,q,[0,3.93,0],.013,uv,.84)
  });
  batch(fixed);
  return(p,f)=>{
   tin.position.x=-1.26+1.26*f(0,.26);tin.scale.set(.12+.17*f(.27,.4),.12-.092*f(.27,.4),.12+.17*f(.27,.4));tin.visible=p<.54;
   const pulse1=pulse(p,.239,.365,.045),pulse2=pulse(p,.46,.64,.052);
   laser.visible=pulse1+pulse2>.01;laser.scale.x=laser.scale.z=.035*pulse1+.093*pulse2;
   plasma.visible=p>.5;plasma.scale.setScalar(smooth(p,.5,.66));rays.visible=p>.625;
   return [[p<.51?'锡滴':'锡等离子体',0,2.44,0],['收集镜',-1.4,1.34,.25],['中间焦点',0,4.04,0]]
  }
 });
 // 6. Mirror normals bisect the incident and outgoing ray directions.
 shot(6,2.58,8.3,6.65,.18,.22,g=>{
  const b=group(g),mask=group(g),table=group(g);
  deck(b,6.56,3.06);box(b,0,2.55,-1.28,6.32,5,.08,blue,.11);
  for(const x of [-3.12,3.12])box(b,x,2.53,-1.27,.17,5.05,.19,steel);
  box(b,0,5.03,-.46,6.43,.17,1.94,steel);
  for(const x of [-1.38,.17])rail(b,x,4.83,0,.48,.26,1.09);
  box(mask,-.58,4.65,0,2.13,.19,1.43,black);box(mask,-.58,4.52,0,1.8,.065,1.15,teal);
  for(let j=0;j<13;j++)box(mask,-1.34+j*.13,4.48,0,.069,.022,.96,white);
  box(table,1.38,.31,0,2.61,.45,2.41,black);disc(table,1.06).position.set(1.38,.585,0);
  const pts=[[-3.05,.85,0],[-2.65,3.05,0],[-1.53,1.5,0],[-.58,4.47,0],[.23,2.61,0],[1.08,3.91,0],[1.67,2.03,0],[2.51,3.4,0],[2.77,1.37,0],[1.45,1.68,0],[1.38,.631,0]];
  const path=[];
  pts.forEach((a,j)=>{
   if(j)path.push(line(g,pts[j-1],a,.026,uv));
   if(!j||j===3||j===pts.length-1)return;
   const m=group(b,...a),n=v(...pts[j-1]).sub(v(...a)).normalize().add(v(...pts[j+1]).sub(v(...a)).normalize()).normalize();
   m.quaternion.setFromUnitVectors(v(0,1,0),n);
   drum(m,0,-.094,0,.4,.16,steel);drum(m,0,-.012,0,.38,.024,blue);
   line(b,[a[0],a[1],-.22],[a[0],a[1],-1.2],.097,slate)
  });
  const spot=dot(g,0,0,0,.065,light);batch(b);
  return(p,f)=>{
   const q=Math.min(9.999,p*12.25),i=Math.floor(q);
   path.forEach((m,k)=>m.visible=k<=i);
   spot.position.lerpVectors(v(...pts[i]),v(...pts[i+1]),q-i);
   table.position.z=.24*f(.79,1);mask.position.z=-.96*f(.79,1);
   return [['反射掩模',-.54,4.93,0],['投影镜组',1.98,3.83,0],['晶圆台',1.42,.78,1]]
  }
 });
 shot(7,1.52,9.6,6.87,.32,.61,g=>{
  const b=group(g);deck(b,7.45,5);
  for(let i=0;i<19;i++)box(b,-3.42+i*.38,.064,0,.31,.066,4.42,i%2?steel:slate);
  for(const x of [-1.87,1.87]){
   box(b,x,1.62,-2.73,.42,3.22,.4,white);
   box(b,x,3.1,-1.27,1,.4,3.1,steel);drum(b,x,2.87,0,.62,.72,slate);
   drum(b,x,2.39,0,.45,.35,steel);drum(b,x,2.17,0,.36,.13,black);
   ring(b,x,2.102,0,.32,.07,x>0?uv:mint)
  }
  const trays=[-1,1].map(a=>{
   const t=group(g);box(t,0,.29,0,2.2,.36,2.17,black);box(t,0,.49,0,2.29,.12,2.26,white);
   disc(t,1.04,silicon,a<0).position.y=.6;
   const fields=grid(4,4,.4,.4,(x,z,i,j)=>box(t,x,.644,z,.37,.016,.371,a<0?teal:steel,.84));
   return {t,fields}
  });
  const beam=[-1,1].map(a=>line(g,[a*1.87,.66,0],[a*1.87,2.15,0],.035,a<0?mint:uv,.9));
  const slit=box(g,1.87,.666,0,.395,.026,.065,uv);
  batch(b);
  return(p,f)=>{
   const swap=f(.248,.54),travel=1.38*pulse(p,.16,.623,.1);
   const scan=p<.38?Math.min(1,p/.24):Math.max(0,(p-.65)/.35);
   const q=Math.min(15.999,scan*16),k=Math.floor(q),col=Math.floor(k/4),off=k%4;
   const x=.6-.4*col,z=(col%2?-1:1)*(.8-.4*(off+q-k));
   const live=p<.24||p>.65;
   const offset=1-smooth(p,.224,.289)+smooth(p,.59,.66);
   trays.forEach(({t,fields},j)=>{
    t.position.set((j?1:-1)*1.87*(1-2*swap)+offset*x,0,(j?-1:1)*travel+offset*z);
    fields.forEach((m,l)=>m.visible=(j===0&&p>.65||j===1&&p<.65)&&(p>=.24&&j===1||l<col*4||Math.floor(l/4)===col&&(col%2?3-l%4:l%4)<=off))
   });
   slit.visible=live;beam.forEach(m=>m.visible=live);
   return [['曝光位',1.87,3.29,0],['量测位',-1.87,3.29,0]]
  }
 });
 // Shared coordinates match the dry etch cross-section in fab-model.js.
 const land=[[-2,.99],[-.69,.76],[.69,.76],[2,.99]],trenches=[[-1.2875,.435],[0,.62],[1.2875,.435]];
 function section(g,full){
  box(g,0,.225,0,5,.45,2.65,slate);box(g,0,.52,0,5,.14,2.65,cu);
  box(g,0,.76,0,5,.34,2.65,0x90afc7);
  if(full)box(g,0,1.53,0,5,1.2,2.65,white);
  else for(const [x,w] of land)box(g,x,1.53,0,w,1.2,2.65,white)
 }
 shot(8,1.49,7.85,5.5,.41,.43,g=>{
  section(g,true);
  for(const [x,w] of land)box(g,x,2.307,0,w,.354,2.65,teal);
  const exposed=trenches.map(([x,w])=>box(g,x,2.307,0,w,.354,2.65,teal));
  const film=box(g,0,2.55,0,5,.12,2.65,blue,.45);
  const rinse=emit(g,55,.027,blue);
  return(p,f)=>{
   const h=.354*(1-f(.48,.76));exposed.forEach(o=>{lift(o,2.13,h);o.material=mat(p<.11?teal:p<.28?uv:gold,1)});
   film.visible=p>.43&&p<.77;
   rinse.forEach((m,j)=>{m.visible=p>.68&&p<.94;m.position.set(sin(j*23)*2.32,2.45+((j*.47+9-p*7)%1),cos(j*9)*1.25)});
   return [[p<.68?'曝光区':'显影开口',0,2.57,1.04],['介质层',1.99,1.47,1.32],['光刻胶',-2,2.53,0]]
  }
 });
 shot(15,1.96,7.7,6.24,.35,.26,g=>{
  const b=group(g),holder=group(g);deck(b,4.9,4.54);windowWall(b,1.92,.24,2.28);
  drum(b,0,.3,0,1.85,.32,slate);drum(b,0,.53,0,1.58,.16,cu);
  drum(b,0,.9,0,1.8,.058,white);drum(b,0,1.26,0,1.69,.098,steel);holes(b,1.53,1.311,6);
  drum(b,0,1.345,0,1.85,1.585,blue,60,.14);ring(b,0,2.14,0,1.85,.023,blue);
  ring(b,0,2.23,0,1.94,.043,steel);
  drum(holder,0,.34,0,1.48,.39,slate);drum(holder,0,.6,0,.81,.16,steel);
  drum(holder,0,.99,0,.26,.83,white);boltCircle(holder,.56,1.24,18,light);
  drum(holder,0,.066,0,1.26,.125,cu);ring(holder,0,.06,0,1.36,.075,black);
  ring(holder,0,.05,0,1.25,.021,gold);
  const ions=emit(g,85,.036,[gold,cu]);batch(b);batch(holder);
  return(p,f)=>{
   const down=pulse(p,.21,.99,.24);
   holder.position.y=2.91-1.04*down;holder.rotation.z=-.18*pulse(p,.18,.52,.12);holder.rotation.y=tau*1.8*f(.49,.84);
   ions.forEach((m,k)=>{const a=k*2.38,r=Math.sqrt((k*.743)%1)*1.19;m.position.set(cos(a)*r,.61+1.24*((k*.719+p*2)%1),sin(a)*r);m.visible=p>.45&&p<.83});
   return [['晶圆正面向下',-.93,holder.position.y+.15,.85],['隔膜',1.43,.9,.48],['铜阳极',0,.49,1.68]]
  }
 });
 function copper(g){
  section(g,false);const liner=group(g),seed=group(g);
  const fill=trenches.map(([x,w])=>{
   for(const [l,d,c] of [[liner,.018,slate],[seed,.049,cu]]){
    for(const a of [-1,1])box(l,x+a*(w/2-d),1.529,0,.033,1.2,2.65,c);
    box(l,x,.93+d,0,w-2*d,.033,2.65,c)
   }
   return box(g,x,1.56,0,w-.124,1.14,2.65,cu)
  });
  const barrier=land.map(([x,w])=>box(g,x,2.146,0,w,.032,2.65,slate));
  const top=land.map(([x,w])=>box(g,x,2.182,0,w,.038,2.65,cu));
  const over=box(g,0,2.33,0,5,.4,2.65,cu);
  return {liner,seed,fill,barrier,top,over}
 }
 shot(16,1.49,7.85,5.5,.41,.43,g=>{
  const {liner,seed,fill,barrier,top,over}=copper(g);
  const ions=emit(g,54,.037,gold);
  return(p,f)=>{
   liner.visible=p>.09;seed.visible=p>.284;
   for(const m of barrier)m.visible=liner.visible;
   for(const m of top)m.visible=seed.visible;
   const h=1.14*f(.41,.8);
   for(const m of fill)lift(m,.99,h);
   lift(over,2.13,.39*f(.79,.98));
   ions.forEach((m,j)=>{m.visible=p>.38&&p<.91;m.position.set(trenches[j%3][0]+.113*sin(j),1.01+h+(2.13-h)*((j*.37+6-p*4)%1),cos(j*6)*1.17)});
   return [[p<.29?'阻挡层':p<.5?'铜种子层':p<.8?'槽底长铜':'连续铜膜',0,1.42+h,1.23],['介质层',1.99,1.47,1.32]]
  }
 });
 function pad(g,r){
  drum(g,0,.35,0,r,.62,steel);drum(g,0,.7,0,r,.13,0xc89857);
  row(9,j=>ring(g,0,.766,0,r*(.12+.1*j),.009,0x855932));
  row(12,j=>line(g,[.14*cos(j*PI/6),.767,.14*sin(j*PI/6)],[.98*r*cos(j*PI/6),.767,.98*r*sin(j*PI/6)],.009,0x855932));
  box(g,0,.44,r,.15,.16,.03,mint)
 }
 shot(17,1.09,10.1,7.78,.24,.74,g=>{
  const deckGroup=group(g),rack=group(g),heads=[],pads=[];
  deck(deckGroup,6.43,6.43);drum(deckGroup,0,1.05,0,.34,2.1,slate);
  drum(rack,0,1.97,0,.56,.31,steel);boltCircle(rack,2.15,.42,12,black);
  row(4,j=>{
   const a=PI*.75-j*PI/2,x=2.23*cos(a),z=2.23*sin(a);
   const station=group(g,x,0,z);pads.push(station);
   if(j){
    pad(station,1.42);
    const pole=group(deckGroup,x,0,z);pole.rotation.y=-a;
    drum(pole,1.26,.95,.85,.09,1.84,steel);
    pipe(pole,[[1.26,1.86,.85],[1.19,2.01,.81],[.86,1.86,.72],[.78,1.15,.59]],.058,teal)
   }else{
    drum(station,0,.33,0,1.08,.66,black);drum(station,0,.71,0,.97,.11,white);ring(station,0,.79,0,.84,.049,teal)
   }
   const head=group(rack,x,0,z);heads.push(head);
   line(rack,[0,1.97,0],[x,1.97,z],.175,white);
   drum(head,0,1.04,0,.834,.39,slate);drum(head,0,1.31,0,.67,.17,white);
   drum(head,0,1.72,0,.19,.76,steel);boltCircle(head,1.422,.54,10,black);
   drum(head,0,.819,0,.78,.086,cu);
   ring(head,0,1.206,0,.83,.049,j===0?gold:teal);
   if(!j)drum(head,0,2.15,0,.26,.095,gold);
   batch(station);batch(head)
  });batch(deckGroup);
  return(p,f)=>{
   const angle=(f(.18,.31)+f(.43,.56)+f(.68,.81))*PI/2;
   rack.rotation.y=angle;
   rack.position.y=.35*(pulse(p,.09,.36,.07)+pulse(p,.37,.61,.055)+pulse(p,.62,.86,.055));
   heads.forEach((m,j)=>{m.rotation.y=11*p;pads[j].rotation.y=j?-9*p:0});
   const a=.75*PI-angle;return [['目标抛光头',2.23*cos(a),2.29,2.23*sin(a)],['装卸位',-2.25,.94,2.2],['转架',0,2.21,0]]
  }
 });
 shot(18,1.28,8.18,6.15,.4,.46,g=>{
  const b=group(g),platen=group(g),head=group(g),arm=group(g,-2.58,0,-.66);
  deck(b,6.12,5.45);pad(platen,2.42);
  // Cutaway of the head shows pressure zones above the membrane.
  const x=.98;head.position.x=x;
  drum(head,0,.046,0,1.038,.08,cu);drum(head,0,.128,0,1.065,.077,black);
  ring(head,0,.124,0,1.134,.094,steel);
  for(let j=0;j<4;j++)ring(head,0,.286,0,.18+.25*j,.12/(.18+.25*j),j%2?blue:teal);
  windowWall(head,1.175,.13,.64,steel);drum(head,0,.68,0,1.17,.135,steel);
  drum(head,0,.82,0,.77,.17,slate);drum(head,0,1.29,0,.291,.85,white);boltCircle(head,.76,.98,20,light);
  for(const a of [-1,1])pipe(head,[[a*.67,.88,0],[a*.63,1.17,0],[a*.47,1.31,0],[a*.39,1.85,0]],.052,blue);
  drum(arm,0,.86,0,.13,1.64,white);box(arm,.77,1.55,0,1.72,.19,.23,steel);
  drum(arm,1.53,1.26,0,.097,.65,black);drum(arm,1.53,.882,0,.45,.219,slate);
  ring(arm,1.53,.805,0,.444,.043,gold);
  pipe(b,[[-2.56,0,1.32],[-2.56,1.92,1.32],[-1.73,2.1,1.12],[-.79,1.95,.81],[-.79,1.6,.81]],.074,steel);
  const slurry=pathDots(g,[[-.79,1.6,.81],[-.79,.8,.81],[-.52,.79,1.2],[.33,.79,1.63]],19,.05,light);
  const sensor=group(platen,1.02,0,0);box(sensor,0,.748,0,.42,.06,.31,black);ring(sensor,0,.786,0,.119,.18,mint);
  const field=drum(sensor,0,.8,0,.19,.2,mint,20,.33);
  batch(b);batch(head);
  return(p,f)=>{
   head.position.y=.77+.67*(1-f(.06,.24)+f(.84,.99));head.rotation.y=10*p;
   platen.rotation.y=-tau*2*f(.12,.9);arm.rotation.y=-.4+.9*sin(8*p);slurry(4*p,p>.18&&p<.87);
   field.visible=cos(platen.rotation.y)>.68;
   return [['分区抛光头',.88,head.position.y+1.74,0],['修整盘',-1.13,1.67,-.4],p>.46?['涡流传感器',1.02*cos(platen.rotation.y),.83,-1.02*sin(platen.rotation.y)]:['供浆管',-1.89,2.18,1.14]]
  }
 });
 shot(19,1.87,8.65,6.05,.45,.4,g=>{
  const {barrier,top,over}=copper(g);
  const upper=row(2,k=>{
   const layer=group(g,0,2.13+k*.83,0);
   const ins=box(layer,0,.4,0,5,.83,2.65,blue,.22);
   const posts=group(layer),tracks=group(layer);
   for(const x of [-1.2875,0,1.2875]){
    drum(posts,x,.26,x===0?-.75:.75,.139,.52,cu);
    if(k)box(tracks,x,.67,0,.4,.32,2.65,cu)
   }
   if(!k)for(const z of [-.75,.75])box(tracks,0,.67,z,5,.32,.4,cu);
   return {ins,posts,tracks}
  });
  return(p,f)=>{
   lift(over,2.13,.39*(1-f(.023,.27)));for(const m of top)m.visible=p<.26;for(const m of barrier)m.visible=p<.3;
   upper.forEach(({ins,posts,tracks},j)=>{
    const t=.36+.31*j;lift(ins,0,.83*f(t,t+.13));posts.scale.y=f(t+.11,t+.2);posts.visible=posts.scale.y>0;tracks.visible=p>=t+.19;tracks.scale[j?'z':'x']=f(t+.19,t+.3)
   });
   return [[p<.29?'多余铜膜':'槽内铜线',0,2.4,1.28],...(p>.5?[['通孔',1.29,2.53,.75]]:[]),...(p>.63?[['上层布线',-1.34,p>.86?3.87:3,-.6]]:[])]
  }
 });
 // 20–21. Both machines use the same die grid and selected center site.
 function dice(g){
  const tiles=[];
  grid(7,7,.527,.527,(x,z)=>{
   if(Math.hypot(x,z)>1.69)return;
   const t=group(g,x,0,z);box(t,0,0,0,.508,.105,.508,silicon);
   const mark=box(t,0,.06,0,.452,.015,.452,slate);
   tiles.push({x,z,t,mark})
  });
  return tiles
 }
 shot(20,1.54,9.24,7.36,.5,.51,g=>{
  const b=group(g),table=group(g),card=group(b,0,1.6,0);
  deck(b,6.26,5.6);rail(b,0,.22,-1.21,5.6,.24,.25);rail(b,0,.22,1.21,5.6,.24,.25);
  box(b,-1.81,1.74,-2.35,.49,3.49,.42,steel);box(b,-.9,3.26,-1.12,2.61,.36,2.86,white);
  drum(card,0,1.19,0,.76,.71,slate);drum(card,0,.85,0,1.21,.17,steel);
  drum(card,0,.694,0,1.39,.12,teal);boltCircle(card,.779,1.29,18,gold);
  box(card,0,.418,0,.67,.42,.67,black);
  grid(5,5,.096,.096,(x,z)=>drum(card,x,.102,z,.014,.224,gold,8));
  drum(table,0,-.284,0,2.07,.395,steel);drum(table,0,-.111,0,2.027,.106,silicon);
  const tiles=dice(table);
  const map=group(b,3.08,1.95,.11);
  box(map,0,0,0,1.77,1.98,.139,black);
  const cells=tiles.map(({x,z})=>box(map,x*.41,-z*.41,.092,.18,.18,.037,slate));
  batch(card);
  return(p,f)=>{
   const u=p*4-Math.min(3,Math.floor(p*4));
   table.position.set(-.527*(1-f(.17,.26))+.527*f(.44,.51)-.527*f(.71,.8),1.14+.385*pulse(u,.13,.87,.19),0);
   tiles.forEach(({mark,x,z},j)=>{
    const done=p>.745||z===0&&(x===.527&&p>.14||!x&&p>.4||x===-.527&&p>.64);
    const c=done?(j===3||j===12?red:mint):slate;cells[j].material=mat(c,1);
    mark.material=mat(!x&&!z&&p>.4?gold:done?c:slate,1)
   });
   return [['探针卡',.92,2.53,.53],['测试图',3.08,3.06,.1],['晶圆台',-1.41,1.16,1.14]]
  }
 });
 shot(21,1.14,8.4,6.85,.56,.68,g=>{
  const b=group(g),table=group(g),spindle=group(g),nozzle=group(g);
  deck(b,6.38,5.84);drum(table,0,.37,0,2.21,.64,slate);drum(table,0,.736,0,2.2,.094,blue);
  ring(table,0,.805,0,2.27,.049,steel);ring(table,0,.8,0,2.41,.03,light);
  const rim=drum(table,0,.819,0,2.01,.058,silicon);
  const patch=group(table,0,.844,0),tiles=dice(patch),center=tiles.find(d=>!d.x&&!d.z);
  center.mark.material=mat(gold,1);
  const motor=drum(spindle,0,0,-.79,.34,1.41,slate);motor.rotation.x=PI/2;
  const wheel=group(spindle);drum(wheel,0,0,0,.651,.037,steel,64).rotation.x=PI/2;
  drum(wheel,0,0,.045,.37,.081,black).rotation.x=PI/2;
  for(let j=0;j<8;j++)dot(wheel,.29*cos(j*PI/4),.29*sin(j*PI/4),.095,.04,white);
  pipe(spindle,[[-.34,.21,-.79],[-.48,.24,.21],[-.44,-.24,.19]],.057,teal);
  const jet=pathDots(spindle,[[-.44,-.24,.19],[-.38,-.49,.085],[-.4,-.62,0]],10,.035,blue);
  drum(nozzle,0,.57,0,.12,1.12,steel);drum(nozzle,0,.077,0,.198,.154,black);
  batch(b);
  return(p,f)=>{
   table.rotation.y=PI/2*f(.41,.545);rim.visible=p<.78;
   const q=p<.5?f(.12,.411):f(.547,.781);
   spindle.position.set(-2.28+4.56*q,1.43+1.11*(1-pulse(p,.039,.476,.07)-pulse(p,.49,.842,.049)),.2635);
   wheel.rotation.z=-p*tau*11;jet(6*p,q>0&&q<1);
   const expand=f(.78,.89);tiles.forEach(({x,z,t})=>{t.position.x=x*(1+.083*expand);t.position.z=z*(1+.083*expand)});
   const raise=1.22*f(.88,.997);
   nozzle.position.set(0,.913+raise+1.82*(1-f(.77,.874)),0);nozzle.visible=p>.74;
   center.t.position.y=raise;
   return [['合格裸片',0,1.03+raise,0],['环框',-1.93,.92,1.45],['切割刀片',spindle.position.x,spindle.position.y+.64,.26]]
  }
 });
 function memory(g,y,w,d,h,detail=true){
  const die=group(g,0,y,0);
  box(die,0,h*.66,0,w,.68*h,d,silicon);
  box(die,0,h*.32,0,w,.116*h,d,steel);
  grid(6,4,w/6,d/4,(x,z)=>{
   drum(die,x,h*.132,z,h*.104,h*.264,gold,10);
   if(detail)drum(die,x,h*.639,z,h*.064,h*.74,cu,8)
  });batch(die);return die
 }
 shot(22,2,8.4,5.97,.39,.28,g=>{
  const b=group(g),head=group(g),optic=group(g),h=.358;
  deck(b,6.15,4.4);drum(b,0,.27,0,1.96,.48,steel);drum(b,0,.54,0,1.86,.086,black);
  drum(b,0,.61,0,1.79,.07,silicon);ring(b,0,.66,0,1.61,.017,gold);
  box(b,0,.724,0,2.32,.15,1.86,slate);grid(6,4,.35,.26,(x,z)=>drum(b,x,.814,z,.053,.03,cu,12));
  for(const x of [-2.64,2.64]){
   box(b,x,2,-1.63,.31,4,.39,steel);box(b,x,3.87,-.82,.31,.33,1.87,light)
  }
  rail(b,0,3.97,0,5.9,.43,.41);
  box(head,0,.13,0,2.06,.26,1.61,black);
  const heater=box(head,0,.31,0,2.11,.166,1.69,steel);
  box(head,0,.54,0,1.94,.29,1.47,slate);drum(head,0,1.03,0,.46,.72,white);
  for(const a of [-1,1]){
   pipe(head,[[a*.62,.66,0],[a*.75,1.1,0],[a*.46,1.41,-.11]],.052,teal);
   drum(optic,0,a*.184,0,.263,.24,slate);drum(optic,0,a*.323,0,.195,.056,blue)
  }
  box(optic,-1.24,0,0,3.07,.204,.56,light);
  const scan=drum(optic,0,0,0,.14,1.36,mint,24,.24);
  const shaft=drum(g,0,0,0,.23,1,steel);
  const stack=row(4,j=>memory(g,0,2.11,1.64,h));
  batch(b);
  return(p,f)=>{
   const j=p<.677?0:Math.min(3,1+Math.floor((p-.677)/.108)),u=j===0?p/.677:(p-.677-(j-1)*.108)/.108;
   const down=smooth(u,.62,.803),release=smooth(u,.898,1),bottom=.829+j*h;
   const plane=bottom+(1-down)*(2.72-bottom);
   head.position.set((1-smooth(u,.15,.465))*.29,plane+h+release*(2.72-bottom),0);
   heater.material=mat(u>.755&&u<.889?gold:steel,1);
   lift(shaft,head.position.y+1.15,Math.max(.001,3.98-head.position.y-1.15));
   optic.position.set(-2.47*(1-pulse(u,.126,.62,.219)),1.79,0);optic.visible=j===0;
   scan.visible=u>.3&&u<.46;
   stack.forEach((m,k)=>{m.visible=k<=j;m.position.set(k===j?head.position.x:0,k===j?plane:.829+k*h,0)});
   return [['键合头',head.position.x+.7,head.position.y+.72,.52],['底座晶圆',-1.31,.73,.91],j===0&&u<.61?['对位相机',optic.position.x,2.12,.04]:['微凸点',.88,bottom,.83]]
  }
 });
 // A logic die and two independent memory stacks share one interposer.
 function moduleParts(g){
  const carrier=group(g),inter=group(g),logic=group(inter);
  box(carrier,0,.104,0,6.35,.204,3.64,teal);
  grid(16,9,.377,.392,(x,z)=>dot(carrier,x,-.108,z,.118,steel));
  box(inter,0,.236,0,5.68,.25,3.01,0x88a4c5);
  grid(14,8,.389,.365,(x,z)=>{
   drum(inter,x,.063,z,.066,.126,cu,10);drum(inter,x,.235,z,.035,.26,gold,8)
  });
  row(17,j=>{
   const z=(j-8)*.15;
   box(inter,0,.373,z,5.26,.022,.054,cu);
   for(const side of [-1,1])box(inter,side*2.38,.375,z,.068,.02,.134,gold)
  });
  box(logic,0,.373,0,2.18,.53,2.46,slate);box(logic,0,.698,0,2.16,.114,2.45,gold);
  grid(8,9,.25,.249,(x,z)=>drum(logic,x,.055,z,.044,.11,cu,10));
  const hbm=[-1,1].map(a=>{
   const bank=group(inter,a*1.92,0,0);
   box(bank,0,.072,0,1.25,.144,2.11,black);
   for(let j=0;j<4;j++)memory(bank,.145+j*.235,1.2,2,.235);
   return bank
  });
  batch(carrier);batch(logic);
  // Keep movable child assemblies out of the static mesh batch.
  inter.remove(logic,...hbm);batch(inter);inter.add(logic,...hbm);
  return {carrier,inter,logic,hbm}
 }
 shot(23,1.87,9.59,6.78,.54,.46,g=>{
  const {carrier,inter,logic,hbm}=moduleParts(g);
  const dots=[-1,1].flatMap(a=>row(4,j=>dot(inter,0,.425,0,.048,mint)));
  return(p,f)=>{
   carrier.position.y=.26;carrier.visible=p>.655;inter.position.y=1.06-.596*f(.71,.937);
   logic.visible=p>.138;logic.position.y=.39+1.51*(1-f(.16,.417));
   hbm.forEach((m,j)=>{m.visible=p>.376+j*.098;m.position.y=.39+1.43*(1-f(.4+j*.098,.588+j*.098))});
   dots.forEach((m,j)=>{m.visible=p>.66;m.position.x=(j<4?-1:1)*(1.02+.32*((p*6+j*.361)%1));m.position.z=((j%4)-1.5)*.45});
   return [[p<.15?'硅中介层':'逻辑裸片',0,inter.position.y+(p<.15?.5:logic.position.y+.77),0],...(p>.49?[['HBM',1.92,hbm[1].position.y+inter.position.y+1.13,0]]:[]),[p<.7?'细密布线':'封装基板',-2.32,p<.7?1.46:.48,1.41]]
  }
 });
 shot(24,1.53,9.94,7.72,.42,.48,g=>{
  const mod=group(g),{inter,logic,hbm}=moduleParts(mod);
  inter.position.y=.204;logic.position.y=.39;hbm.forEach(m=>m.position.y=.39);
  const lid=group(mod),socket=group(g),b=group(socket);
  box(lid,0,.091,0,6.12,.182,3.52,white);
  box(lid,0,.2,0,4.74,.086,2.85,steel);
  for(const x of [-2.981,2.981])box(lid,x,-.771,0,.15,1.542,3.52,white);
  deck(b,7.43,4.8);grid(16,9,.377,.392,(x,z)=>drum(b,x,.212,z,.056,.365,gold,8));
  for(const x of [-3.41,3.41])box(b,x,.47,0,.418,.88,4.43,black);
  const lamps=row(7,j=>box(socket,-2.46+j*.8,.108,2.16,.56,.092,.14,slate));
  batch(lid);batch(b);
  return (p,f)=>{
   lid.position.y=1.706+1.21*(1-f(.01,.242));mod.position.y=1.36-.742*f(.29,.527)+1.12*f(.83,1);
   socket.position.y=-.99+1.01*f(.16,.42);
   lamps.forEach((m,j)=>m.material=mat(p>.52+j*.039?mint:slate,1));
   return [[p<.27?'散热盖':p<.79?'封装芯片':'终测通过',0,mod.position.y+lid.position.y+.26,0],['测试座',-2.67,.49+socket.position.y,1.86]]
  }
 });
 let active;
 return {root,view:n=>defs[n].view,draw(n,p){
  const d=defs[n];
  if(!d.animate){d.node=group(root);d.animate=d.make(d.node)}
  if(active!==d){if(active)active.node.visible=false;active=d;d.node.visible=true}
  return d.animate(p,(a,b)=>smooth(p,a,b))
 }};
};
