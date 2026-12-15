'use strict';

const hardwareModels = [
  {name:'Google Pixel 6 Pro',source:'iFixit 拆解',url:'https://www.ifixit.com/News/55239/pixel-6-pro-teardown-google-actually-did-something-right',note:'从三摄模组沿主板找到 Tensor 和 LPDDR5。为便于点选，图中将上下叠放的处理器和内存错开展示，主板两面的器件合并到同一视图。'},
  {name:'MSI MAG B550 TOMAHAWK',source:'主板手册',url:'https://download.msi.com/archive/mnu_exe/mb/MAGB550TOMAHAWK.pdf#page=25',note:'AM4 插座右边是四条 DDR4 插槽，下方是两处 M.2 接口。图中装了一块 SSD。选 SRAM 时会亮起 CPU，因为缓存就在处理器内部。'},
  {name:'RTX 3080 Founders Edition',source:'拆解图',url:'https://www.tomshardware.com/reviews/nvidia-geforce-rtx-3080-review',note:'这张 10 GB 显卡左右各有四颗 GDDR6X，上下各一颗。两侧是供电电路，板尾的三角缺口为散热气流留出空间。HBM 可在封装层另行对比。'}
];
const camera = {};
function resetCamera() {
  Object.assign(camera,{angle:-.17,tilt:.64,zoom:1});
}
resetCamera();
let targets = [];
function bindCamera(canvas,tools,redraw,select) {
  let drag;
  canvas.onpointerdown = event => {
    if (!canvas.classList.contains('interactive')) return;
    canvas.setPointerCapture(event.pointerId);
    drag = {x:event.clientX,y:event.clientY,...camera};
  };
  canvas.onpointermove = event => {
    if (!drag) return;
    const dx=event.clientX-drag.x, dy=event.clientY-drag.y;
    if (Math.hypot(dx,dy)<4 && !drag.moved) return;
    drag.moved=true;
    camera.angle=drag.angle+dx*.009;
    camera.tilt=Math.max(0,Math.min(1.22,drag.tilt+dy*.008));
    redraw();
  };
  canvas.onpointercancel=()=>{drag=null;};
  canvas.onpointerup = event => {
    if (!drag) return;
    if (!drag.moved) {
      const box=canvas.getBoundingClientRect();
      const x=(event.clientX-box.left)*720/box.width, y=(event.clientY-box.top)*440/box.height;
      const context=canvas.getContext('2d');
      context.save();
      context.resetTransform();
      const hit=targets.findLast(t=>context.isPointInPath(t.path,x,y));
      context.restore();
      if(hit) select(hit.part);
    }
    drag=null;
  };
  tools.onclick = event => {
    const index=[...tools.querySelectorAll('button')].indexOf(event.target);
    if(index<0) return;
    if(index===3) resetCamera();
    else if(index===2) Object.assign(camera,{angle:0,tilt:0,zoom:1});
    else camera.zoom=Math.min(2,Math.max(.65,camera.zoom*(index?1.2:1/1.2)));
    redraw();
  };
}

function drawHardware(canvas,device,level,part,opened) {
  const ctx=canvas.getContext('2d');
  const main=canvas.id==='device-view';
  if(main) targets=[];
  const board=level===1;
  const [width,height]=[[510,235],[292,365],[board||opened?430:550,245]][device];
  const {angle,tilt,zoom}=camera;
  const c=Math.cos(angle),s=Math.sin(angle),pitch=Math.cos(tilt),rise=Math.sin(tilt);
  const extentX=Math.abs(c)*width+Math.abs(s)*height;
  const extentY=(Math.abs(s)*width+Math.abs(c)*height)*pitch;
  const scale=zoom*Math.min(618/extentX,342/(extentY+rise*(board?26:62)));
  const centerY=main?216:230;
  function point(x,y,z) {
    x-=width/2;
    y-=height/2;
    return [360+scale*(x*c-y*s),centerY+scale*((x*s+y*c)*pitch-(z-(board?4:18))*rise)];
  }
  function surface(z,paint) {
    ctx.save();
    ctx.transform(scale*c,scale*s*pitch,-scale*s,scale*c*pitch,...point(0,0,z));
    paint();
    ctx.restore();
  }
  const gold='#dabb71',steel='#a4b2b4',black='#182025';
  const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  function extrude(shape,z,depth,color,edge='#71827f') {
    const face=shape.map(([x,y])=>point(x,y,z));
    const base=shape.map(([x,y])=>point(x,y,z-depth));
    face.forEach((a,i)=>{
      const j=(i+1)%face.length;
      if(a[0]>face[j][0]) polygon(ctx,[a,face[j],base[j],base[i]],a[1]>face[j][1]?'#455156':'#273236','#10191b');
    });
    polygon(ctx,face,color,edge);
    return face;
  }
  function metal(x,y,w,h) {
    const gradient=ctx.createLinearGradient(x,y,x+w,y+h);
    ['#768688','#e2e7df','#899799','#bbc7c7'].forEach((v,i)=>gradient.addColorStop(i/3,v));
    rect(ctx,x,y,w,h,gradient);
  }
  function fan(x,y,r) {
    ctx.save();ctx.translate(x,y);
    disk(ctx,0,0,r+3,steel);disk(ctx,0,0,r,'#080e12');
    for(let i=0;i<11;i++) {
      ctx.rotate(Math.PI*2/11);
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(r*.55,-r*.45,r*.96,-r*.12);
      ctx.lineTo(r*.85,r*.3);ctx.quadraticCurveTo(r*.6,0,0,r*.2);
      ctx.fillStyle='#354147';ctx.fill();ctx.strokeStyle='#677478';ctx.stroke();
    }
    disk(ctx,0,0,r*.29,black);disk(ctx,0,0,r*.21,'#495458');ctx.restore();
  }
  const parts=[];
  function component(x,y,w,h,d,color,label='',id=-1,paint) {
    parts.push({x,y,w,h,d,color,label,id,paint,depth:(x+w/2)*s+(y+h/2)*c});
  }
  function fins(x,y,w,h) {
    for(let i=3;i<w-2;i+=4) rect(ctx,x+i,y+2,1.5,h-4,'#677578');
  }
  function lens(x,y,w) {
    for(const [radius,color] of [[.49,steel],[.44,'#11171b'],[.32,'#303c50'],[.26,'#090e1a'],[.15,'#253657']]) disk(ctx,x+w/2,y+w/2,w*radius,color);
    disk(ctx,x+w*.43,y+w*.4,w*.05,'#96ccdf');
  }
  let shape=box(0,0,width,height);
  if(device===0) {
    shape=[[8,8],[489,8],[489,63],[448,63],[448,83],[176,83],[176,226],[8,226]];
    if(!board) {
      extrude(box(-4,-4,518,243),-3,14,'#384448',steel);
      component(181,89,261,134,6,'#252e33','Li-ion');
      component(449,76,49,145,8,black,'USB-C');
    }
    for(let i=0;i<3;i++) component(20,19+i*68,60,60,16,black,'',3,lens);
    component(92,23,71,69,7,black,'Tensor',0);
    component(98,100,61,49,6,black,'LPDDR5',1);
    component(188,22,78,49,6,black,'UFS',2);
    component(98,163,43,41,5,black,'PMIC',4);
    component(298,20,45,40,4,black,'RF',5);
    for(const x of [353,397,444]) component(x,16,36,35,5,steel,'',-1,metal);
    for(const x of [278,352,393]) component(x,65,32,10,4,black,'',-1,fins);
  } else if(device===1) {
    if(!board) extrude(box(-15,-12,322,389),-4,51,'#344145');
    for(let i=0;i<6;i++) component(-4,14+i*28,34,25,25,steel,'',-1,metal);
    component(34,20,30,120,23,black,'',-1,fins);
    component(71,7,106,23,19,black,'',-1,fins);
    for(let i=0;i<8;i++) component(69,46+i*13,10,10,8,'#667276');
    component(88,53,87,87,12,'#c3c9c7','AM4',part===1?1:0,(x,y)=>{
      rect(ctx,x+5,y+5,77,77,'#25615a');metal(x+10,y+10,67,67);
    });
    for(let i=0;i<4;i++) component(192+i*16,12,12,160,i%2?24:10,i%2?'#245646':black,'',2,(x,y)=>{
      rect(ctx,x+5,y,2,160,gold);
      if(i%2) for(let j=0;j<8;j++) rect(ctx,x+1,y+6+j*19,10,15,black);
      for(const end of [y,y+154]) rect(ctx,x,end,12,6,steel);
    });
    component(265,64,20,88,14,black,'',-1,(x,y)=>{
      for(let j=0;j<12;j++) for(let k=0;k<2;k++) rect(ctx,x+3+k*8,y+3+j*7,5,5,'#667071');
    });
    component(52,165,124,27,6,'#316355','',3,(x,y)=>{
      for(let j=0;j<4;j++) rect(ctx,x+5+j*29,y+3,24,21,black);
      textAt(ctx,'SSD',x+74,y+16,'#fff',8);
    });
    for(const y of [207,288]) component(46,y,161,14,13,y===207?steel:black,'',-1,(x,y)=>rect(ctx,x+4,y+5,151,4,'#161a1f'));
    component(53,253,122,24,5,black,'M.2');
    component(217,221,66,65,15,'#374148','B550',-1,fins);
    component(140,313,37,37,5,black,'',-1,(x,y)=>disk(ctx,x+18,y+18,17,steel));
    for(const y of [239,322]) component(46,y,44,10,10,black);
    for(let i=0;i<5;i++) component(194+i*18,345,15,11,8,black);
  } else {
    shape=[[0,0],[425,0],[425,20],[353,117],[425,219],[425,232],[267,232],[267,245],[47,245],[47,232],[0,232]];
    component(-9,-5,10,254,27,steel);
    for(let i=0;i<4;i++) component(0,15+i*53,40,39,17,steel,'',-1,metal);
    component(150,64,103,103,8,'#286451','GA102',0,(x,y)=>{
      metal(x+14,y+14,75,75);rect(ctx,x+17,y+17,69,69,'#39475a');
      for(let i=0;i<16;i++) for(const offset of [5,94]) rect(ctx,x+6+i*6,y+offset,3,4,gold);
    });
    for(const x of [107,261]) for(let i=0;i<4;i++) component(x,46+i*36,36,30,5,black,'G6X',1);
    for(const y of [14,177]) component(182,y,37,32,5,black,'G6X',1);
    for(const x of [65,311]) for(let i=0;i<9;i++) {
      component(x,10+i*24,19,19,11,'#647072','R22',2);
      component(x+22,12+i*24,10,15,5,black,'',2);
    }
    component(339,4,47,23,21,black,'12 PIN',2);
  }
  extrude(shape,0,5,device===0?'#23483f':'#212e31','#a5b8a5');
  surface(0,()=>{
    ctx.beginPath();shape.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.clip();
    // Bundled traces and passive parts illustrate board density, not electrical routing.
    for(let i=0;i<85;i++) {
      const x=i*83%width,y=i*37%height;
      for(let j=0;j<4;j++) {
        const row=y+j*1.7;
        ctx.beginPath();ctx.moveTo(x,row);ctx.lineTo(x+23,row);ctx.lineTo(x+38,row+15);ctx.lineTo(x+78,row+15);
        ctx.strokeStyle='#49605b';ctx.lineWidth=.6;ctx.stroke();disk(ctx,x,row,.8,gold);
      }
    }
    for(let i=0;i<120;i++) {
      const x=(i*73)%width,y=(i*113)%height;
      for(let j=0;j<5;j++) {
        rect(ctx,x,y+4*j,6,2.3,steel);rect(ctx,x+1,y+j*4,4,2.3,i%2?'#9d825a':'#091314');
      }
    }
    for(const x of [11,width-12]) for(const y of [12,height-15]) {
      disk(ctx,x,y,6,gold);disk(ctx,x,y,3.6,'#111a1b');
    }
    if(device===2) for(let i=0;i<82;i++) if(i!==11) rect(ctx,50+i*2.6,231,2,14,gold);
  });
  parts.sort((a,b)=>a.depth-b.depth);
  for(const {x,y,w,h,d,color,label,id,paint} of parts) {
    const active=board && id===part;
    const face=extrude(box(x,y,w,h),d,d,color);
    surface(d,()=>{
      if(paint) paint(x,y,w,h);
      if(active) {
        rect(ctx,x,y,w,h,'#ffab4840');ctx.strokeStyle='#ffc577';ctx.lineWidth=2.5;ctx.strokeRect(x,y,w,h);
      }
      if(label) textAt(ctx,label,x+w/2,y+h/2+3,label==='AM4'?'#142625':'#e3e7e2',Math.min(13,w*1.32/label.length));
    });
    if(main && board && id>=0) {
      const region=new Path2D();
      face.forEach(([px,py])=>region.lineTo(px,py));region.closePath();
      targets.push({part:id,path:region});
    }
  }
  if(board || opened) return;
  const z=device===1?48:32;
  extrude(box(0,0,width,height),z,device===2?32:12,'#344248',steel);
  surface(z,()=>{
    if(device===0) {
      ctx.beginPath();ctx.roundRect(3,3,504,229,19);ctx.fillStyle='#b3c4c0';ctx.fill();
      rect(ctx,50,3,66,229,'#0e1319');
      for(let i=0;i<3;i++) lens(59,18+i*59,47);
      disk(ctx,82,209,8,'#f4e7bd');textAt(ctx,'G',264,130,'#576967',36);
    } else if(device===1) {
      rect(ctx,9,9,274,347,'#172429');
      for(const y of [77,200]) fan(217,y,52);
      fan(82,106,61);fins(20,278,248,62);textAt(ctx,'ATX',80,235,steel,20);
    } else {
      fins(7,7,536,231);fan(122,122,102);
      for(const sign of [1,-1]) polygon(ctx,[[157,0],[193,0],[395,245],[358,245]].map(([x,y])=>[x,sign===1?y:245-y]),steel);
      rect(ctx,365,101,153,43,black);textAt(ctx,'RTX 3080',440,129,'#ecf4f3',22);
    }
  });
}
