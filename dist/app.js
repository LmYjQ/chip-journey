'use strict';

const get = id => document.getElementById(id);
const state = {device:0, level:0, part:0, packageMode:0, opened:false, diced:false, step:-1, reached:-1};
const button = (label, attrs = '') => `<button type="button" ${attrs}>${label}</button>`;
const pills = (entries, active) => entries.map((entry, i) => button(Array.isArray(entry) ? entry[0] : entry, `data-index="${i}" aria-pressed="${i === active}"`)).join('');
function setPill(id, index) {
  [...get(id).children].forEach((el, i) => el.setAttribute('aria-pressed', String(i === index)));
}
function onOption(id, callback) {
  get(id).addEventListener('click', event => {
    const item = event.target.closest('button[data-index]');
    if (item) callback(Number(item.dataset.index));
  });
}
function table(head, rows) {
  return `<div class="table-wrap" tabindex="0"><table><thead><tr>${head.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((s,i) => i === 0 ? `<th scope="row">${s}</th>` : `<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function polygon(ctx, points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x,y], i) => i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function rect(ctx,x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}
function textAt(ctx,value,x,y,color = '#e3f3e8',size = 16) {
  ctx.font = `600 ${size}px "Noto Sans CJK SC", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(value,x,y);
}
function disk(ctx,x,y,r,fill) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function deviceArt(canvas, device, level, detail = 0, opened = false, diced = false, kind = chipRoutes[device][detail], packageMode = 0) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width/720,0,0,canvas.height/440,0,0);
  ctx.clearRect(0,0,720,440);
  const project = (x,y,z) => [359 + 2.05*x - 1.55*y,244 + .76*x + .73*y-z];
  function slab(x,y,z,w,h,d,top,front,side,edge = '#101f19') {
    const a = project(x,y,z), b = project(x+w,y,z), c = project(x+w,y+h,z), e = project(x,y+h,z);
    const down = ([px,py]) => [px,py+d];
    polygon(ctx,[e,c,down(c),down(e)],front,edge);
    polygon(ctx,[c,b,down(b),down(c)],side,edge);
    polygon(ctx,[a,b,c,e],top,edge);
  }
  function line(points,color,width=2) {
    ctx.beginPath();
    points.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
    ctx.lineWidth = 1;
  }
  function board(x,y,w,h,count,active) {
    slab(x,y,12,w,h,12,'#3f745e','#244739','#203930','#82b799');
    const chips = [];
    for(let i=0;i<count;i++) {
      const col = i%3, row = Math.floor(i/3);
      const px = x + 12 + col*(w/3), py = y + 11 + row*(h/2);
      chips.push([px,py]);
      for(let j=0;j<4;j++) {
        const yy = py+4+j*3;
        line([project(px,yy,13),project(px-7,yy,13),project(px-10,yy+5,13)],'#b7bd76',1);
        line([project(px+17,yy,13),project(px+24,yy,13),project(px+28,yy+4,13)],'#b7bd76',1);
      }
      slab(px,py,21,19,14,9,i===active?'#ebae76':'#233632','#162b23','#152620',i===active?'#ffdd99':'#77ab95');
    }
    return chips;
  }

  if(level===0 || level===1) {
    if (level === 1) {
      const layouts = [
        {base:[-78,-43,156,86], chips:[[-37,-27,31,27],[4,-26,27,21],[40,-24,25,22],[-65,-29,18,25],[-9,13,17,13],[27,14,22,14]]},
        {base:[-64,-62,132,124],chips:[[-47,-17,36,36],[-47,-17,36,36],[-1,-45,11,86],[17,10,42,15]]},
        {base:[-94,-39,181,77],chips:[[-32,-18,40,37],[16,-25,22,18],[50,-21,19,55]]}
      ];
      const {base,chips} = layouts[device];
      slab(base[0],base[1],8,base[2],base[3],14,'#3e7059','#254737','#1b382d','#83b69b');
      if (device === 0) {
        slab(-70,0,12,27,30,4,'#9bad9d','#6c8473','#536f69');
        slab(52,-9,13,23,37,5,'#699181','#436252','#335545');
      }
      if (device === 1) {
        slab(-52,-23,13,45,46,7,'#9a9c87','#535a4d','#6b735f');
        for (const x of [12,24,36]) slab(x,-48,13,5,45,3,'#647a59','#4b6250','#577554');
        slab(-52,35,13,63,11,4,'#b8ac85','#706748','#87785c');
      }
      if (device === 2) {
        slab(-99,-42,20,7,81,29,'#849f92','#4d6d62','#607e71');
        for (const [x,y] of [[-62,-13],[-49,12],[16,2],[17,25],[-17,25]]) {
          slab(x,y,16,19,12,6,'#253631','#132820','#153026','#76a692');
        }
      }
      chips.forEach(([x,y,w,h],i) => {
        if (device === 1 && i === 1) return;
        const active = i === detail || (device === 1 && i === 0 && detail === 1);
        for(let j=0;j<4;j++) {
          const yy = y+h/5*(j+1);
          line([project(x,yy,10),project(x-6,yy,10),project(x-10,yy+4,10)],'#b7bd76',1);
        }
        slab(x,y,24,w,h,10,active?'#ebae76':'#253631','#26332d','#162820',active?'#ffdd99':'#77ab95');
        if (device === 1 && i === 0 && detail === 1) slab(x+5,y+4,26,11,28,4,'#c3adcf','#86668a','#86668a');
      });
      const [x,y,w,h] = chips[detail];
      const [px,py] = project(x+w/2,y+h/2,26);
      line([[px,py],[px,py-29],[px+28,py-41]],'#f1b17a',1.5);
      textAt(ctx,devices[device].parts[detail][0],px+28,py-49,'#f8c89d');
      return;
    }

    if(device===0) {
      slab(-68,-44,1,128,85,11,'#1e372e','#244a3b','#152c23','#70a28a');
      if(opened) {
        board(-60,-38,49,71,3,0);
        slab(-11,-34,17,65,63,9,'#556d61','#2e4e3e','#1e362a','#89a88e');
        textAt(ctx,'电池',405,272);
      }
      const height = opened ? 135 : 16;
      slab(-68,-44,height,128,85,10,'#274e44','#25473b','#182f27','#79af9b');
      slab(-63,-39,height+1,118,75,2,'#396d61','#294b3f','#2b5345','#5e9482');
      for(let i=0;i<5;i++) line([project(-54+i*15,-34,height+4),project(43,-34+i*12,height+4)],'#4b8173');
      slab(-62,-14,height+4,4,24,2,'#152d24','#192c24','#192c24','#6fa08d');
    } else if(device===1) {
      slab(-76,-53,0,147,107,16,'#4f7162','#35584a','#234539','#8db7a2');
      if(opened) board(-68,-47,126,95,4,0);
      const z = opened ? 124 : 15;
      slab(-76,-53,z,147,107,12,'#213d35','#2e5848','#1e382e','#6ea28d');
      for(let i=0;i<5;i++) line([project(-55,-22+i*11,z+1),project(48,-22+i*11,z+1)],'#45665a');
      for(let i=0;i<3;i++) disk(ctx,...project(53,-35+i*11,z+2),3,'#bbefb9');
    } else {
      const z = opened ? 94 : 25;
      board(-86,-30,150,67,3,0);
      slab(-98,-30,24,10,67,35,'#91aa9d','#587a68','#6c8d7b','#b0cbb9');
      slab(-86,-31,z,150,70,21,'#283d38','#192c26','#1a3228','#75998b');
      for(const x of [-50,24]) {
        const [cx,cy] = project(x,4,z+1);
        ctx.save(); ctx.translate(cx,cy);ctx.scale(1,.7);
        disk(ctx,0,0,44,'#151f1d');
        for(let i=0;i<8;i++) {
          ctx.rotate(Math.PI/4);
          polygon(ctx,[[3,-9],[10,-40],[23,-32],[13,-9]],'#4c695e');
        }
        disk(ctx,0,0,11,'#77a68c');ctx.restore();
      }
    }
    return;
  }
  if (level === 2) {
    const copper = ['#e1ad75','#906049','#b77b58','#f2c594'];
    const glass = ['#8db6d4','#50768e','#618ba3','#bdd9e7'];
    slab(-77,-55,0,154,110,13,'#29523f','#17372b','#1b3d2d','#548a6f');
    for (let x=-50;x<=50;x+=20) for (let y=-36;y<=36;y+=18) disk(ctx,...project(x,y,16),3,'#d0a775');
    if (packageMode === 1) {
      slab(-57,-24,46,69,59,32,...copper);
      for (const x of [24,52]) slab(x,-26,35,18,48,24,...glass);
      textAt(ctx,'GPU',310,172);textAt(ctx,'GDDR',446,184);
    } else if (packageMode === 2) {
      slab(-66,-47,32,132,94,17,'#64a785','#336a51','#397858','#9cbea3');
      slab(-48,-17,70,64,43,24,...copper);
      for (const x of [28,50]) for (let i=0;i<4;i++) slab(x,-22,58+i*7,15,46,7,...glass);
      textAt(ctx,'GPU',331,145);textAt(ctx,'HBM',445,150);
    } else if (kind === 'cpu' || kind === 'sram') {
      slab(-35,-25,49,70,50,25,...glass);
      slab(-66,-43,111,132,86,19,'#b5c7bd','#6c8880','#526d65','#dcebe0');
      textAt(ctx,'散热顶盖',360,95);
      textAt(ctx,kind === 'sram' ? '含缓存的 CPU 裸片' : 'CPU 裸片',360,207);
    } else if (kind === 'cis' || kind === 'mobileDram' || kind === 'nand' || kind === 'ssd') {
      slab(-44,-33,39,88,66,16,...copper);
      const stacked = kind === 'nand' || kind === 'ssd';
      for (let i=0;i<(stacked?4:1);i++) slab(-33,-24,67+i*9,66,48,10,...glass);
      if (kind === 'cis') {
        for (let x=-28;x<29;x+=8) for (let y=-20;y<21;y+=8) {
          disk(ctx,...project(x,y,69),3, x%3 ? '#bee3ad' : '#e5a385');
        }
      }
      textAt(ctx,chipStructures[kind].package[2],360,stacked?133:151);
    } else {
      const small = kind === 'power' || kind === 'radio';
      slab(small?-27:-45,-27,44,small?54:90,54,20,...copper);
      if (kind === 'radio') for (let i=0;i<4;i++) slab(35,-30+i*17,11,11,8,7,...glass);
      textAt(ctx,chipStructures[kind].package[2],360,158);
    }
    return;
  }

  if (level === 3) {
    const isArray = ['desktopDram','mobileDram','gddr','hbm','nand','ssd','cis','sram'].includes(kind);
    ctx.save();ctx.translate(245,210);ctx.rotate(-.25);ctx.scale(1,.67);
    const grad = ctx.createLinearGradient(-150,-140,155,120);
    ['#487d78','#80c4a2','#6394a8','#aa80a9','#dea66d'].forEach((color,i) => grad.addColorStop(i/4,color));
    disk(ctx,0,0,151,grad);ctx.save();ctx.clip();
    const dx = isArray ? 18 : 27;
    const dy = isArray ? 26 : 23;
    for (let x=-162;x<=162;x+=dx) line([[x,-160],[x,160]],'#d5ebdb9e',1);
    for (let y=-161;y<=160;y+=dy) line([[-160,y],[160,y]],'#d5ebdb9e',1);
    rect(ctx,0,-31,dx,dy,diced?'#13291d':'#f6bf74');
    ctx.restore();ctx.restore();
    textAt(ctx,'晶圆',242,339);
    line([[258,195],[364,181],[410,181]],'#f3c188',1.5);
    const base = diced ? '#d5b883' : '#274d40';
    rect(ctx,410,128,224,152,base);
    const colors = ['#72a994','#c09774','#849fb6'];
    const area = chipStructures[kind].die[2];
    if (kind === 'soc') {
      area.forEach((name,i) => {
        rect(ctx,421+i*69,140,64,124,colors[i]);
        textAt(ctx,name,453+i*69,208,'#122c21',14);
      });
    } else {
      const repeat = kind==='gpu' ? 8 : isArray ? 12 : kind==='cpu' ? 4 : 2;
      const columns = repeat===12 ? 4 : repeat===8 ? 4 : repeat===4 ? 2 : 1;
      const rows = repeat/columns;
      for (let i=0;i<repeat;i++) {
        rect(ctx,421+i%columns*(140/columns),140+Math.floor(i/columns)*(124/rows),140/columns-4,124/rows-4,colors[0]);
      }
      rect(ctx,565,140,58,60,colors[1]);
      rect(ctx,565,204,58,56,colors[2]);
      for (let i=0;i<3;i++) {
        disk(ctx,439+i*69,303,4,colors[i]);
        textAt(ctx,String(i+1),455+i*69,308,'#d6eddf',14);
      }
    }
    textAt(ctx,diced?'切割后的裸片':'放大的裸片版图',522,345);
    return;
  }

  const micro = chipStructures[kind].micro;
  const blue = '#87bbd4';
  const orange = '#eca777';
  const green = '#79ad93';
  const gold = '#dfbf7f';
  const positions = [210,360,510];
  rect(ctx,142,288,436,35,'#37604e');
  if (kind === 'nand' || kind === 'ssd') {
    for (let i=0;i<7;i++) rect(ctx,170,117+i*23,380,12,i%2 ? gold : orange);
    for (const x of positions) {
      rect(ctx,x-11,98,22,192,blue);
      rect(ctx,x-4,98,8,192,'#396073');
    }
  } else if (kind === 'cis') {
    positions.forEach((x,i) => {
      cLens(x,136);
      rect(ctx,x-50,151,100,17,[green,orange,blue][i]);
      polygon(ctx,[[x-50,174],[x+50,174],[x+35,243],[x-35,243]],blue);
      rect(ctx,x-33,251,66,28,orange);
    });
  } else if (kind === 'hbm') {
    for (let i=0;i<4;i++) {
      rect(ctx,174,121+i*47,372,31,green);
      for (let j=0;j<7;j++) rect(ctx,193+j*43,129+i*47,26,14,blue);
    }
    for (const x of [234,365,492]) rect(ctx,x,117,10,177,orange);
  } else if (['desktopDram','mobileDram','gddr'].includes(kind)) {
    rect(ctx,167,266,386,8,blue);
    for (const x of positions) {
      rect(ctx,x-16,227,32,56,orange);
      rect(ctx,x-26,132,52,100,green);
      rect(ctx,x-18,132,36,91,'#243e34');
      rect(ctx,x-11,132,22,86,gold);
    }
  } else if (kind === 'sram') {
    rect(ctx,165,154,390,5,blue);
    for (const x of [204,264,324,384,444,504]) {
      rect(ctx,x-15,214,30,53,green);
      rect(ctx,x-5,194,10,54,orange);
      line([[x,194],[x,156]],gold,2);
    }
    line([[264,183],[264,174],[444,174],[444,191]],'#ed9e91',3);
    line([[324,192],[324,166],[384,166],[384,198]],'#9bd6b1',3);
  } else {
    const wide = kind === 'power';
    slab(-78,-53,-14,155,106,32,'#436956','#23493a','#2e5543','#719c84');
    for (let i=0;i<3;i++) {
      const x = -64+i*45;
      slab(x,-31,12,30,56,23,green,'#3b755d','#4f8a72');
      slab(x+10,-38,26,9,70,31,orange,'#9a614a','#b27a5c');
      slab(x+18,-20,55,9,9,48,blue,'#7c765e','#a49c83');
    }
    for (let i=0;i<3;i++) slab(-74,-43+i*23,69,146,wide?15:8,13,gold,'#8f6546','#aa7f56');
    if (kind === 'gpu' || kind === 'soc') {
      for (let i=0;i<3;i++) slab(-61+i*53,-47,98,10,100,23,blue,'#536f81','#678c9a');
    }
  }
  textAt(ctx,micro[0],360,65,'#f9d3a4',22);
  micro[2].forEach((name,i) => textAt(ctx,name,positions[i],373,'#c7e4d1',16));

  function cLens(x,y) {
    ctx.beginPath();ctx.ellipse(x,y,50,20,0,Math.PI,Math.PI*2);ctx.fillStyle=gold;ctx.fill();
  }
}

function renderExplore() {
  const device = devices[state.device];
  const [partName,partDescription] = device.parts[state.part];
  const selectedKind = chipRoutes[state.device][state.part];
  const kind = state.packageMode === 2 ? 'hbm' : selectedKind;
  const chip = chipStructures[kind];
  const canCompare = selectedKind === 'gpu' || selectedKind === 'gddr';
  const packageCopy = state.packageMode ? packageComparison[state.packageMode-1] : chip.package;
  const copy = [
    [`拆解${device.name}`,device.intro],
    [`${device.name}电路板`,'选一个元件。继续放大时，页面会沿着这颗芯片展示后续结构。'],
    packageCopy,
    chip.die,
    chip.micro
  ][state.level];
  setPill('device-grid',state.device);
  setPill('levels',state.level);
  const routeName = kind === 'hbm' ? 'HBM' : partName;
  const route = state.level >= 2 ? `<p class="route-label">${device.name} / ${routeName}</p>` : '';
  get('level-copy').innerHTML = `${route}<h3>${copy[0]}</h3><p>${copy[1]}</p>`;
  const options = state.level === 1 ? device.parts :
    state.level === 2 && canCompare ? ['独立封装',...packageComparison] : null;
  const active = state.level === 1 ? state.part : state.packageMode;
  get('level-options').innerHTML = options ? pills(options,active) : '';
  const details = [
    state.opened ? '外壳已打开，可以继续查看电路板。' : '',
    partDescription,
    state.packageMode === 2 ? '继续放大将追踪 HBM 堆叠里的存储裸片。' : '',
    state.diced ? '示意图中的裸片已经与晶圆分离。' : '',
    ''
  ];
  const labels = [
    null,null,
    state.packageMode===1?['GPU 封装','GDDR 封装','板级互连']:chip.package.slice(2),
    chip.die[2],
    chip.micro[2]
  ][state.level];
  get('level-detail').innerHTML = (details[state.level] ? `<p>${details[state.level]}</p>` : '') +
    (labels ? `<ul class="structure-key" aria-label="图中结构">${labels.map(name=>`<li>${name}</li>`).join('')}</ul>` : '');
  get('level-back').disabled = state.level === 0;
  get('level-next').textContent = [
    state.opened ? '查看电路板' : '拆开外壳',selectedKind === 'sram' ? '查看缓存所在封装' : `查看${partName}封装`,`查看${routeName}晶圆`,
    state.diced ? '放大内部结构' : '切割裸片','进入虚拟实验室'
  ][state.level];
  get('device-view').setAttribute('aria-label',`${copy[0]}结构图${labels ? `，${labels.join('、')}` : ''}`);
  deviceArt(get('device-view'),state.device,state.level,state.part,state.opened,state.diced,kind,state.packageMode);
}
function selectLevel(index) {
  state.level = index;
  renderExplore();
}
get('device-grid').innerHTML = devices.map(({name,subtitle},i) => button(
  `<canvas width="310" height="190" aria-hidden="true"></canvas><b>${name}</b><small>${subtitle}</small>`,
  `class="device-card" data-index="${i}" aria-pressed="false"`
)).join('');
[...get('device-grid').children].forEach((card,i) => deviceArt(card.querySelector('canvas'),i,0));
get('levels').innerHTML = pills(levels,0);
onOption('device-grid', i => {
  Object.assign(state,{device:i,part:0,packageMode:0,opened:false,diced:false});
  selectLevel(0);
  get('workbench').scrollIntoView({block:'start'});
});
onOption('levels', selectLevel);
onOption('level-options', i => {
  if (state.level === 1) {
    if (i !== state.part) Object.assign(state,{part:i,packageMode:0,diced:false});
  } else if (i !== state.packageMode) {
    Object.assign(state,{packageMode:i,diced:false});
  }
  const focus = document.activeElement?.closest('#level-options');
  renderExplore();
  if (focus) get('level-options').children[i].focus({preventScroll:true});
});
document.querySelectorAll('[data-jump-level]').forEach(item => item.addEventListener('click',() => {
  selectLevel(Number(item.dataset.jumpLevel));
  get('workbench').scrollIntoView({block:'start'});
}));
get('level-back').addEventListener('click', () => selectLevel(state.level-1));
get('level-next').addEventListener('click', () => {
  if (state.level===0 && !state.opened) state.opened = true;
  else if (state.level===3 && !state.diced) state.diced = true;
  else if (state.level===4) { location.hash = 'lab'; return; }
  else { selectLevel(state.level + 1); return; }
  renderExplore();
});
renderExplore();

get('memory-table').innerHTML = table(['芯片','单元结构','工作原理','断电后仍保存','制造与检测关注点'],memory);
let logicInput = 0;
function renderLogic() {
  get('logic-output').textContent = `输入 ${logicInput} · PMOS ${logicInput?'截止':'导通'} · NMOS ${logicInput?'导通':'截止'} · 输出 ${1-logicInput}`;
}
get('logic-toggle').addEventListener('click', () => {logicInput = 1 - logicInput; renderLogic();});
renderLogic();
get('stage-grid').innerHTML = layers.map(([title,desc]) => {
  const [code,name] = title.split(' · ');
  return `<article class="stage-card"><span class="mono">${code}</span><h3>${name}</h3><p>${desc}</p></article>`;
}).join('');
get('process-buttons').innerHTML = pills(process,0);
function renderProcess(i) {setPill('process-buttons',i);get('process-copy').textContent = process[i][1];}
onOption('process-buttons',renderProcess);
renderProcess(0);
get('qa-grid').innerHTML = qa.map(([en,name,desc]) => `<article class="qa-card"><span class="mono">${en}</span><h3>${name}</h3><p>${desc}</p></article>`).join('');
get('inspection-table').innerHTML = table(['制造环节','关注问题','典型技术'],checks);
get('inspection-tabs').innerHTML = pills(modalities,0);
function renderModality(i) {
  setPill('inspection-tabs',i);
  get('inspection-copy').innerHTML = `<p>${modalities[i][1]}</p><p>${modalities[i][2]}</p>`;
}
onOption('inspection-tabs',renderModality);
renderModality(0);
function renderCalc() {
  const pitch = Number(get('pitch').value), rate = Number(get('rate').value);
  const px = Math.PI*150**2/(pitch*1e-6)**2;
  const hours = px/(rate*1e9*3600);
  get('pitch-value').textContent = `${pitch} nm`;
  get('rate-value').textContent = `${rate} Gpx/s`;
  get('calc-data').textContent = px >= 1e15 ? `${(px/1e15).toFixed(2)} PB` : `${(px/1e12).toFixed(1)} TB`;
  get('calc-time').textContent = hours >= 24 ? `${(hours/24).toFixed(1)} 天` : hours >= 1 ? `${hours.toFixed(2)} 小时` : `${(hours*60).toFixed(1)} 分钟`;
}
['pitch','rate'].forEach(id => get(id).addEventListener('input',renderCalc));
renderCalc();

const material = {silicon:'#395d50', metal:'#df9c64', film:'#779eb1', resist:'#9e80ae', mask:'#a7c2a8'};
get('mask').value = 'single';
get('defect').innerHTML = defects.map(([key,label]) => `<option value="${key}">${label}</option>`).join('');
get('defect').value = 'residue';
get('instrument').innerHTML = instruments.map((name,i) => `<option value="${i}">${name}</option>`).join('');
get('lab-legend').innerHTML = [
  ['silicon','硅衬底'],['metal','铜'],['film','介电层'],['resist','光刻胶']
].map(([key,label]) => `<span><i style="background:${material[key]}"></i>${label}</span>`).join('');
get('steps').innerHTML = steps.map(([name],i) => button(`<b>${String(i+1).padStart(2,'0')}</b>${name}`,`data-index="${i}"`)).join('');

function labArt(canvas, defect, pair, instrument, seen) {
  const c = canvas.getContext('2d');
  const step = state.step;
  const crossSection = step !== 7 || instrument === 4;
  c.clearRect(0,0,760,275);
  for (const sample of [0,1]) {
    const x = sample ? 394 : 14;
    const left = x+19, width = 314;
    const actual = sample && step >= defect[2] ? defect[0] : 'none';
    const holes = pair ? [left+101,left+213] : [left+157];
    const affectedHoles = holes.map((center,i) => i === 0 && actual === 'overlay' ? center+36 : center);
    rect(c,x,15,352,239,'#112a20');
    for(let i=1;i<12;i++) rect(c,x+29*i,16,1,235,'#17382b');
    for(let i=1;i<8;i++) rect(c,x+1,15+29*i,350,1,'#17382b');
    if(crossSection) {
      const top = 98, bottom = 176;
      rect(c,left,bottom+17,width,31,material.silicon);
      c.strokeStyle = '#294b3c';c.lineWidth=1;
      for(let i=5;i<width-4;i+=9) {
        c.beginPath();c.moveTo(left+i,bottom+46);c.lineTo(left+i+7,bottom+30);c.stroke();
      }
      rect(c,left,bottom,width,17,material.silicon);
      holes.forEach(center => rect(c,center-46,bottom,92,17,material.metal));
      if(step>=0) rect(c,left,top,width,bottom-top,material.film);
      if(step>=1 && step<=3) rect(c,left,top-19,width,19,material.resist);
      if(step===2) {
        rect(c,left,top-40,width,7,material.mask);
        holes.forEach(center => rect(c,center-18,top-40,36,7,'#203e32'));
      }
      affectedHoles.forEach((center,i) => {
        const holeWidth = i===0 && actual==='dose' ? 21 : 35;
        const edge = center-holeWidth/2;
        if(step===3) rect(c,edge,top-19,holeWidth,19,'#112a20');
        if(step>=4) {
          const floor = bottom - (i===0 && actual==='residue' ? 9 : 0);
          const start = step>=6 && i===0 && actual==='dishing' ? top+12 : top;
          rect(c,edge,top,holeWidth,floor-top,'#112a20');
          if(step>=5) rect(c,edge,start,holeWidth,floor-start,material.metal);
          if(step>=5 && i===0 && actual==='void') {
            c.beginPath();c.ellipse(center,top+48,6,14,0,0,Math.PI*2);c.fillStyle='#2d4a3c';c.fill();
          }
        }
      });
      if(step===5) rect(c,left,top-15,width,15,material.metal);
      if(step>=6 && actual==='bridge') {
        const start = holes[0], end = pair ? holes[1] : left+width-34;
        rect(c,start,top-5,end-start+5,6,material.metal);
        if(!pair) rect(c,end-6,top-3,26,9,material.metal);
      }
      if(actual==='dust') disk(c,left+57,top-(step===3?24:5),5,'#f5db9a');
      textAt(c,step===7?'截面分析':'晶圆剖面',x+176,243,'#a8caba',15);
      continue;
    }

    const vc = instrument === 5, dark = instrument === 1;
    const plate = vc ? '#646a66' : dark ? '#0c1711' : '#5b8490';
    rect(c,left,54,width,132,plate);
    affectedHoles.forEach((center,i) => {
      const column = v => i===0 && seen ? v : false;
      const sampledCenter = column(actual==='overlay') ? center : holes[i];
      const size = column(actual==='dose') ? 12 : 18;
      const brightness = column(actual==='residue' || actual==='bridge') ? '#484e4a' : '#d8ddd9';
      if(dark) return;
      disk(c,sampledCenter,120,size,vc ? brightness : '#f1bb82');
      if(instrument===3) {
        c.strokeStyle='#e9f9ee';c.lineWidth=1.5;c.strokeRect(holes[i]-26,94,52,52);
      }
      if(instrument===2) {
        rect(c,sampledCenter-size,148,size*2,2,'#e9f9ee');
        rect(c,sampledCenter-size,143,2,12,'#e9f9ee');
        rect(c,sampledCenter+size-2,143,2,12,'#e9f9ee');
      }
      if(column(actual==='dishing')) disk(c,sampledCenter,120,11,'#aa794f');
    });
    if(seen && actual==='dust') {
      disk(c,left+57,109,13,'#8e7d4b');
      disk(c,left+57,109,5,'#f4dc96');
    }
    if(seen && actual==='bridge') {
      const end = pair ? holes[1] : left+width-34;
      rect(c,holes[0],116,end-holes[0]+5,8,vc?'#373e38':'#eac38e');
      if(!pair) rect(c,end-8,109,24,21,vc?'#565b57':'#f1bb82');
    }
    if(instrument===6) {
      rect(c,left,54,width,132,'#173329');
      textAt(c,seen?'电学响应异常':'电学响应正常',x+176,125,seen?'#ffb283':'#c7f5cc',20);
    }
    textAt(c,vc ? '电压衬度图（灰度示意）' : instruments[instrument],x+176,225,'#a8caba',16);
  }
}
function renderLab() {
  const selection = get('defect').value;
  const defect = defects.find(([key]) => key === selection);
  const instrument = Number(get('instrument').value);
  const detected = defect[3].includes(instrument);
  const step = state.step;
  const current = steps[step];
  const done = step === steps.length-1;
  [...get('steps').children].forEach((item,i) => {
    item.disabled = i > state.reached + 1;
    if(i===step) item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
  });
  get('lab-next').disabled = done;
  get('lab-next').textContent = state.step < 0 ? '开始沉积' : done ? '加工已完成' : `执行${steps[step+1][0]}`;
  get('step-title').textContent = current?.[0] ?? '准备加工';
  get('step-copy').textContent = done
    ? `${instruments[instrument]} · ${selection==='none' || detected ? defect[4] : '该视图未显示能够确认缺陷的证据。试试其他检测设备，或返回前面的工序观察剖面。'}`
    : current?.[1] ?? '两份样本从同样的晶圆结构出发。选择实验条件，执行第一道工序。';
  get('lab-view').setAttribute('aria-label',done ? `正常与实验样本的${instruments[instrument]}对比` : '正常样本与实验样本的加工剖面');
  labArt(get('lab-view'),defect,get('mask').value==='pair',instrument,detected);
}
function runStep(step) {
  state.step = step;
  state.reached = Math.max(step,state.reached);
  renderLab();
}
onOption('steps',runStep);
get('lab-next').addEventListener('click',() => {
  runStep(state.step+1);
  if(state.step===steps.length-1) get('instrument').focus({preventScroll:true});
});
get('lab-reset').addEventListener('click',() => {
  state.reached = -1;
  runStep(-1);
});
for(const id of ['mask','defect','instrument']) get(id).addEventListener('change',renderLab);
renderLab();
