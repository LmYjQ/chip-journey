'use strict';

const hardwareModels = [
  {name:'iPhone 17 Pro',source:'iFixit 芯片识别',url:'https://www.ifixit.com/Teardown/iPhone%2B17%2BPro%2BChip%2BID/196117',note:'三摄旁是 A19 Pro 和叠在它上方的 LPDDR5X。为方便点选，图中将上下两层错开展示，并把不同板面的元件放在同一视图。'},
  {name:'MacBook Air 13 英寸（M5，2026）',source:'Apple 维修手册',url:'https://support.apple.com/en-us/125721',note:'找到中央的 M5 封装。旁边的统一内存供 CPU、GPU 等共同访问，右侧的 NAND 则负责长期存储。选 SRAM 时会亮起 M5，缓存位于芯片内部。'},
  {name:'GeForce RTX 5090 Founders Edition',source:'PCB 拆解',url:'https://www.tomshardware.com/pc-components/gpus/more-geforce-rtx-5090-founders-edition-mysteries-revealed-backside-of-the-pcb',note:'三块电路板分别承担核心运算、显示输出和 PCIe 连接。中间主板上的 16 颗 GDDR7 合计 32 GB，围绕 GB202 排列。HBM 是另一种封装示例。'}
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
  const [width,height]=[[510,235],[480,board?160:324],[board||opened?480:550,260]][device];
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
  let shape;
  if(device===0) {
    shape=[[8,8],[490,8],[490,70],[448,70],[448,85],[229,85],[229,226],[8,226]];
    if(!board) {
      extrude(box(-4,-4,518,243),-3,14,'#384448',steel);
      component(237,93,205,130,6,'#252e33','Li-ion');
      component(449,80,49,141,8,black,'USB-C');
    }
    for(const [x,y] of [[17,17],[17,94],[80,56]]) component(x,y,66,66,16,black,'',3,lens);
    component(151,20,70,67,7,black,'A19 Pro',0);
    component(151,96,70,48,6,black,'LPDDR5X',1);
    component(242,20,70,49,6,black,'NAND',2);
    component(155,164,52,42,5,black,'PMIC',4);
    component(336,20,45,40,4,black,'RF',5);
    for(const x of [396,441]) component(x,16,36,39,5,steel,'',-1,metal);
    for(const x of [24,63,102]) component(x,185,32,12,4,black,'',-1,fins);
  } else if(device===1) {
    if(!board) {
      extrude(box(-4,-4,488,332),-5,10,'#a2b1bc',steel);
      for(const x of [39,175,311]) component(x,161,130,150,6,'#222b30',x===175?'Li-ion':'');
      for(const x of [6,449]) component(x,164,25,141,7,black,'',-1,fins);
    }
    shape=[[4,7],[475,7],[475,119],[410,119],[410,145],[62,145],[62,118],[4,118]];
    for(const y of [21,54,87]) component(0,y,37,23,8,steel,'',-1,metal);
    component(440,24,38,22,8,steel,'',-1,metal);
    component(150,27,87,90,9,'#303e49','M5',part===1?1:0);
    for(const y of [27,75]) component(244,y,39,42,8,black,'DRAM',2);
    for(const x of [320,375]) component(x,45,48,61,6,black,'NAND',3);
    for(const x of [54,80,106]) for(let i=0;i<4;i++) component(x,22+i*25,18,17,6,i%2?black:'#59666b');
    for(const x of [85,310,362]) component(x,125,42,12,5,black,'',-1,fins);
  } else {
    shape=box(75,5,388,217);
    extrude(box(2,5,52,218),0,5,'#293639');
    extrude(box(105,230,302,29),0,5,'#293639');
    surface(0,()=>{
      for(let i=0;i<82;i++) if(i!==11) rect(ctx,114+i*3,246,2.4,13,gold);
      for(const y of [38,150]) rect(ctx,54,y,21,24,'#a19875');
      rect(ctx,189,222,130,8,'#a19875');
    });
    component(-4,0,9,232,27,steel);
    for(let i=0;i<4;i++) component(4,15+i*53,40,39,17,steel,'',-1,metal);
    component(213,63,104,104,8,'#286451','GB202',0,(x,y)=>{
      metal(x+12,y+12,80,80);rect(ctx,x+15,y+15,74,74,'#39475a');
      for(let i=0;i<16;i++) for(const offset of [5,95]) rect(ctx,x+6+i*6,y+offset,3,4,gold);
    });
    for(const x of [172,323]) for(let i=0;i<4;i++) component(x,47+i*35,35,29,5,black,'G7',1);
    for(const y of [18,176]) for(let i=0;i<4;i++) component(202+i*33,y,28,35,5,black,'G7',1);
    for(const x of [87,128,369,410]) for(let i=0;i<8;i++) {
      component(x,15+i*25,18,18,9,'#637073','R22',2);
      component(x+21,17+i*25,10,14,4,black,'',2);
    }
    component(441,38,23,64,18,black,'',2,fins);
  }
  if (board || opened) drawBoard();
  else drawCover();

  function drawBoard() {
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
      if(device===1) rect(ctx,141,18,151,111,'#407869');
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
        if(label) textAt(ctx,label,x+w/2,y+h/2+3,'#e3e7e2',Math.min(13,w*1.32/label.length));
      });
      if(main && board && id>=0) {
        const region=new Path2D();
        face.forEach(([px,py])=>region.lineTo(px,py));region.closePath();
        targets.push({part:id,path:region});
      }
    }
  }

  function drawCover() {
    const z=device===1?23:32;
    extrude(box(0,0,width,height),z,device===2?32:12,device===1?'#abbcc6':'#344248',steel);
    surface(z,()=>{
      if(device===0) {
        ctx.beginPath();ctx.roundRect(2,2,506,231,19);ctx.fillStyle='#e8894a';ctx.fill();
        ctx.beginPath();ctx.roundRect(13,12,145,211,20);ctx.fillStyle='#c76b31';ctx.fill();
        for(const [x,y] of [[20,21],[20,98],[83,60]]) lens(x,y,66);
        disk(ctx,44,196,12,'#f4e7bd');disk(ctx,126,196,11,black);
        ctx.beginPath();ctx.roundRect(169,13,325,209,19);ctx.fillStyle='#ee9b62';ctx.fill();
      } else if(device===1) {
        rect(ctx,17,4,446,9,black);
        for(let row=0;row<6;row++) for(let col=0;col<14;col++) {
          if(row===5 && col>3 && col<10) continue;
          rect(ctx,39+col*29,26+row*26,26,23,black);
        }
        rect(ctx,155,156,171,23,black);
        rect(ctx,151,191,178,122,'#7e929e');rect(ctx,153,193,174,118,'#b3c5cd');
        for(const x of [10,446]) fins(x,24,24,156);
      } else {
        fins(7,7,536,246);
        for(const x of [122,428]) fan(x,130,107);
        rect(ctx,237,7,76,246,'#242f34');textAt(ctx,'RTX 5090',275,134,'#ecf4f3',14);
      }
    });
  }
}
