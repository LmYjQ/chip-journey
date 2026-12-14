'use strict';

const get = id => document.getElementById(id);
const state = {device:0, level:0, detail:0, opened:false, diced:false, step:-1, reached:-1};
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

function deviceArt(canvas, device, level, detail = 0, opened = false, diced = false) {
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
    if(level===1) {
      if(device===0) slab(-65,-50,3,120,100,10,'#293e37','#1a3028','#1d372c','#4a7760');
      const chips = board(-65,-50,126,100,devices[device].parts.length,detail);
      const [x,y] = chips[detail];
      const [px,py] = project(x+9,y+5,31);
      line([[px,py],[px,py-30],[px+32,py-41]],'#f1b17a',1.5);
      textAt(ctx,devices[device].parts[detail][0],px+32,py-47,'#f8c89d');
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
  if(level===2) {
    slab(-77,-55,0,154,110,13,'#29523f','#17372b','#1b3d2d','#548a6f');
    for(let x=-50;x<=50;x+=20) for(let y=-36;y<=36;y+=18) disk(ctx,...project(x,y,16),3,'#d0a775');
    if(detail===2) {
      slab(-66,-47,32,132,94,17,'#64a785','#336a51','#397858','#9cbea3');
      slab(-48,-17,70,64,43,24,'#deae72','#835843','#b87c55','#f4d09e');
      for(const x of [28,50]) for(let i=0;i<4;i++) slab(x,-22,58+i*7,15,46,7,'#8fb5db','#527b99','#507389','#bbd8ea');
      textAt(ctx,'GPU',331,145);textAt(ctx,'HBM',445,165);
    } else if(detail===1) {
      slab(-57,-24,46,69,59,32,'#d4a470','#835843','#a46e54','#ebccaa');
      for(const x of [24,52]) slab(x,-26,35,18,48,24,'#8fb5db','#527b99','#507389','#bbd8ea');
      textAt(ctx,'GPU',310,173);textAt(ctx,'GDDR',440,185);
    } else {
      slab(-47,-31,49,94,62,33,'#c6a177','#815a46','#b77d55','#f6cdab');
      slab(-27,-23,95,54,46,21,'#7cacc8','#3a6982','#426e80','#adc6d1');
      textAt(ctx,'裸片',360,126);textAt(ctx,'封装基板',440,331);
    }
    return;
  }
  if(level===3) {
    ctx.save(); ctx.translate(diced?298:360,220);ctx.rotate(-.25);ctx.scale(1,.65);
    const grad = ctx.createLinearGradient(-150,-140,155,120);
    ['#487d78','#80c4a2','#6394a8','#aa80a9','#dea66d'].forEach((color,i) => grad.addColorStop(i/4,color));
    disk(ctx,0,0,160,grad);ctx.save();ctx.clip();
    for(let i=-160;i<=160;i+=20) {
      line([[i,-160],[i,160]],'#d5ebdb9e',1);
      line([[-160,i],[160,i]],'#d5ebdb9e',1);
    }
    rect(ctx,20,-40,20,20,diced?'#13291d':'#f6bf74');
    ctx.restore();ctx.restore();
    if(diced) {
      line([[330,197],[436,179],[485,179]],'#f3c188',1.5);
      slab(64,-24,114,29,30,12,'#e9b889','#97674d','#a77c65','#ffdca1');
      textAt(ctx,'裸片',508,146);
    } else textAt(ctx,'晶圆上的裸片',360,356);
    return;
  }
  slab(-78,-53,-14,155,106,32,'#436956','#23493a','#2e5543','#719c84');
  for(let i=0;i<3;i++) {
    const x = -64 + i*45;
    slab(x,-31,12,30,56,23,'#7ab398','#3b755d','#4f8a72');
    slab(x+10,-38,26,9,70,31,detail===0?'#f1ad79':'#a38c70','#9a614a','#b27a5c');
    slab(x+18,-20,55,9,9,48,detail===1?'#ffd080':'#a7a4a6','#7c765e','#a49c83');
  }
  for(let i=0;i<3;i++) slab(-74,-40+i*23,69,146,8,13,detail===2?'#ffd282':'#bf986b','#8f6546','#aa7f56');
  for(let i=0;i<2;i++) slab(-54+i*69,-49,104,12,101,23,detail===2?'#ecaf70':'#957869','#664f45','#8b6c52');
  textAt(ctx,layers[detail][0],360,97,'#f9d3a4',19);
}

function renderExplore() {
  const device = devices[state.device];
  setPill('device-grid',state.device);
  setPill('levels',state.level);
  const copy = [
    [`拆解${device.name}`,device.intro],
    ['认识电路板', '选择一个元件，查看它的工作原理。'],
    ['观察芯片封装','切换连接方式，观察信号在什么位置跨越不同器件。'],
    ['从晶圆切出裸片','整片晶圆完成加工和电性测试后，可以切成许多小块。每一块独立的芯片硅片叫裸片。'],
    ['观察晶体管与互连','切换晶圆制造的三个阶段，在剖面中查看对应结构。']
  ][state.level];
  get('level-copy').innerHTML = `<h3>${copy[0]}</h3><p>${copy[1]}</p>`;
  const options = [null,device.parts,packages,null,layers][state.level];
  get('level-options').innerHTML = options ? pills(options,state.detail) : '';
  const detail = options?.[state.detail]?.[1] ??
    (state.level === 0 && state.opened ? '外壳已打开，可以继续查看电路板。' : state.level === 3 && state.diced ? '示意裸片已分离。下一层会放大它内部的晶体管和线路。' : '');
  get('level-detail').innerHTML = detail ? `<p>${detail}</p>` : '';
  get('level-back').disabled = state.level === 0;
  get('level-next').textContent = [
    state.opened ? '查看电路板' : '拆开外壳','打开芯片封装','查看晶圆',
    state.diced ? '放大到晶体管' : '切割裸片','进入虚拟实验室'
  ][state.level];
  get('device-view').setAttribute('aria-label',`${copy[0]}结构图`);
  deviceArt(get('device-view'),state.device,state.level,state.detail,state.opened,state.diced);
}
function selectLevel(index) {
  state.level = index;
  state.detail = 0;
  renderExplore();
}
get('device-grid').innerHTML = devices.map(({name,subtitle},i) => button(
  `<canvas width="310" height="190" aria-hidden="true"></canvas><b>${name}</b><small>${subtitle}</small>`,
  `class="device-card" data-index="${i}" aria-pressed="false"`
)).join('');
[...get('device-grid').children].forEach((card,i) => deviceArt(card.querySelector('canvas'),i,0));
get('levels').innerHTML = pills(levels,0);
onOption('device-grid', i => {
  Object.assign(state,{device:i,opened:false,diced:false});
  selectLevel(0);
  get('workbench').scrollIntoView({block:'start'});
});
onOption('levels', selectLevel);
onOption('level-options', i => {
  state.detail = i;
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
