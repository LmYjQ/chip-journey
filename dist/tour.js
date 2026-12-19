(()=>{
'use strict';
const el = name=>document.getElementById('tour-'+name);
const first=[
 ['切片制备','原料 · 单晶硅棒','芯片为什么从圆片开始？','硅在拉晶炉里长成圆柱形单晶。定径后，一排细线同时切过硅棒，得到许多薄片。再经倒角、研磨、去除损伤层、抛光和清洗，才得到可加工的晶圆。橙色标记跟踪其中一片。',['单晶硅棒固定在切片机上','多根锯线同时切入','硅片沿轴向分开','经抛光和清洗，得到镜面晶圆'],'SUMCO · 晶圆制造','https://www.sumcosi.com/english/products/process/',0],
 ['形成器件','前段与中段 · 局部剖面','第一层铜线下面有什么？','用平面 MOS 管简化演示。隔离区分开相邻器件，薄介质把栅极与硅隔开。离子注入和退火形成源漏区，接触孔填入导体，把器件引到布线层。实际先进逻辑芯片的栅极往往包绕沟道。',['在硅中形成隔离区','形成栅介质与栅极','源漏注入并退火','做接触孔，接上局部金属线'],'机械 07','BV1GGJi6zEtA',49],
 ['四站换位','PECVD · 多工位沉积','为什么要换四个位置？','这里选一层互连绝缘膜。四片晶圆在同一腔内分别沉积一部分膜厚。等离子体关闭后，中央拨叉抬起、转过四分之一圈再放下。轮流经过不同工位，能减小工位差异对最终膜厚的影响。',['四片晶圆在加热盘上同时沉积','停止放电，拨叉抬起并换位','下一站继续沉积','重复换位，跟踪片完成四站'],'整机 29','BV1wQyxzzEeU',200],
 ['气相成膜','PECVD · 单工位剖面','气体怎样变成一层固体？','剖开刚才的一个工位。反应气体经过分配腔，从喷淋头小孔进入。射频放电产生活性粒子，它们在加热的晶圆表面反应，留下介质薄膜。泵从边缘抽走剩余气体和副产物。',['气体进入分配腔','从喷淋孔分散到晶圆上方','等离子体辅助表面成膜','薄膜增厚，尾气从周边抽走'],'整机 30','BV1q1ybzgE98',152],
 ['旋涂光刻胶','涂胶显影机 · 旋涂杯','怎样把一滴胶铺匀？','晶圆背面吸在旋转台上。喷嘴向中心滴胶，转台加速让胶向外铺展，多余液体甩进回收杯。机械手随后把晶圆送到热板软烘，除去部分溶剂，冷却后送去曝光。',['喷嘴移至晶圆中心','滴下光刻胶','转台加速，余胶甩入杯壁','移到热板软烘，再冷却'],'整机 13','BV1uJ4L6fEtu',195],
 ['EUV 光源','光刻机 · 激光等离子体光源','为什么一颗锡滴要打两次？','二氧化碳激光从收集镜中央穿过。预脉冲把锡滴打展，主脉冲再把它变成发光的等离子体。凹面收集镜把其中一部分极紫外光汇聚到中间焦点，送往照明系统。',['锡滴进入激光作用区','预脉冲把锡滴打展','主脉冲产生等离子体','收集镜汇聚 13.5 纳米 EUV 光'],'整机 02','BV1moxN6fEX8',247],
 ['反射成像','光刻机 · 0.33 NA EUV','图案怎样从掩模到晶圆？','EUV 很容易被空气和透镜材料吸收。照明镜组把光引到朝下的反射式掩模，返回的光携带图案。六面投影镜把图案按线性尺寸缩小到四分之一，在晶圆胶层上成像。紫线只表示光路。',['照明镜组引导光束','掩模反射，图案进入投影系统','光束经六面投影镜折返','缩小后的像落到光刻胶上'],'整机 02','BV1moxN6fEX8',346],
 ['双台扫描','光刻机 · 量测与曝光','一台在曝光，另一台做什么？','左侧测量晶圆的高度起伏和对准标记，右侧用狭缝光场逐区扫描。两张工件台交换位置后，用先前的数据调整对焦和位置。一次只能曝光一个视场，要步进多次才覆盖整片。',['橙边晶圆测量，另一片曝光','两台错身交换工位','按量测结果对准焦面','逐场步进，狭缝扫描曝光'],'整机 06','BV15Exm6dEpL',346],
 ['烘烤显影','涂胶显影机 · 正胶剖面','曝光就能把沟槽挖出来吗？','曝光改变胶的化学性质。以化学放大正胶为例，曝光后烘烤推动反应，显影液再溶去曝光区。冲洗、干燥后，开口下面的浅色介质仍然完整。接下来才把图案刻进介质。',['曝光区在胶内形成潜像','曝光后烘烤促进反应','显影去掉可溶的胶','冲洗干燥，介质尚未开槽'],'前道 22','BV1Hw1NzjEA7',281]
];
const lastSteps=[
 ['电镀槽','铜互连 · 电化学沉积','怎么给沟槽里也通上电？','先沉积阻挡层防止铜扩散，再铺导电种子层。夹具接触晶圆边缘，让正面朝下斜入镀液，排走气泡。通电后铜离子在晶圆上还原成金属铜。底部阳极和隔膜分处不同高度。',['带种子层的晶圆夹在密封环内','倾斜入液，减少气泡','旋转通电，铜沉积在正面','出槽清洗，再做退火'],'整机 41','BV13SyozGEoc',160],
 ['填满沟槽','铜互连 · 局部剖面','为什么填完铜还会短路？','回看同一区域。添加剂帮助沟槽从底部优先填起，降低开口提前封住、里面留空的风险。填满时，表面也覆盖了一整层连续的铜，相邻导线还连在一起。',['沟槽壁铺阻挡层','连续铜种子层提供导电路径','沟槽从底部逐渐填满','多余的铜连成一片'],'整机 41','BV13SyozGEoc',66],
 ['三盘换位','CMP · 转盘式抛光机','为什么一台机器有三个盘？','这是一种三盘加装卸位的布局。十字转架吊着四个抛光头，晶圆正面朝下。抬头后整个转架换位，同一片晶圆依次经历快速去铜、精细清铜和去除表面阻挡层。',['装卸位接片，抛光头提起','第一盘快速去掉大部分铜','第二盘清除残铜','第三盘去掉表面阻挡层'],'整机 39','BV1ngyZzoEH9',202],
 ['抛光头','CMP · 单盘剖面','表面被盖住，怎么知道磨到哪？','抛光头和垫盘各自旋转，分区气囊通过膜片施压。浆料使表层更容易被磨去，修整盘恢复垫面纹理。这里用盘下的涡流传感器跟踪铜膜变化，磨后还要刷洗、漂洗和干燥。',['保持环限位，分区气囊下压','浆料流到旋转抛光垫上','修整盘扫过垫面，传感器测铜膜','达到终点，抬头送往清洗'],'整机 40','BV1pKyZz8ExT',66],
 ['多层互连','互连剖面 · 重复加工','一层铜线怎样变成立体网络？','磨掉表面多余的铜和阻挡层，槽里的铜线才彼此分开。清洗和量测后，再做绝缘膜、通孔与上一层布线。上下金属线只在指定通孔处相连。不同层会重复使用前面的设备。',['去掉表层铜和阻挡层','得到彼此绝缘的铜线','再沉积介质，形成通孔','重复图形化、填铜、抛光，逐层连线'],'机械 01','BV1x7JX63ExA',163],
 ['晶圆测试','晶圆探针台 · 电性筛选','还没切开，怎么逐颗测？','探针卡对准芯片的测试焊盘，晶圆台抬升接触。测试机施加信号并读取响应，再移到下一个位置。结果记进晶圆图，后面挑片时就能避开未通过的裸片。',['探针卡对准焊盘','晶圆台上升，探针接触','测试机读回信号，逐点步进','晶圆图标出合格与异常位置'],'爱德万 · 晶圆测试','https://www.advantest.com/en/semiconductor-basics/wafer-inspection/',0],
 ['划片取芯','划片机 · 金刚石刀片','切开后，裸片怎么不会散？','晶圆背面贴着固定在环框上的胶膜。高速刀片沿预留的划片道切下，冷却水带走碎屑。换方向切完后，胶膜仍托着裸片。吸嘴根据测试图取走一颗合格的逻辑裸片。',['胶膜和环框固定晶圆','刀片沿划片道切过','转台转过 90°，完成另一组切缝','按测试图吸起一颗合格裸片'],'整机 43','BV1Hr1xzgEct',400],
 ['HBM 热压','并行产线 · 存储裸片堆叠','旁边那摞内存从哪来？','切换到另一批已减薄、带硅通孔的 DRAM 裸片。以热压键合路线为例，上下相机对准微凸点和焊盘，光学组件退出后再压合、加热、冷却。每次放一片，竖向通道逐层接通。',['吸嘴取片，微凸点朝下','上下相机对位后退出','键合头下压并加热接点','冷却释放，逐层叠放 DRAM'],'整机 46','BV1551xzZETm',169],
 ['中介层合封','2.5D 封装 · 逻辑与 HBM 汇合','处理器和内存怎样接通？','回到刚才挑出的逻辑裸片。它与 HBM 并排连接到硅中介层，细密走线横向连接两者，硅通孔把信号引向下方基板。这里分层展示装配关系，省略中介层晶圆减薄、分割等步骤。',['中介层表面细线与硅通孔','逻辑裸片倒装到中介层','两侧 HBM 接入细密布线','组合体与带焊球的封装基板连接'],'整机 42','BV1Kx1WzkEkH',260],
 ['封装终测','成品 · 封装与电性验证','封好以后还要测什么？','填充和封装保护完成后，把器件放进测试座，接触底部焊球。测试机检查供电、计算功能和存储接口。通过测试的器件才会进入板级装配。内部焊点还可用 X 射线等方式检查。',['装上散热盖，形成完整封装','器件放入测试座','接触焊球，检查功能和互连','通过终测，准备装板'],'爱德万 · 芯片测试','https://www.advantest.com/en/about/business/',0]
];
const etch=[
 ['天车送盒','洁净车间 · 高架运输','为什么要把晶圆装进盒里？','光刻后的晶圆成批装入前开式晶圆盒（FOUP），减少途中沾上颗粒的机会。天车夹爪扣住盒顶的凸缘。到站并确认端口就绪后，卷带放下整盒，夹爪松开。',
  ['天车运送整盒晶圆','对准装载端口','卷带放下晶圆盒','晶圆盒就位，夹爪收回'], '整机 50','BV1Gw1bzeEdu',131],
 ['取片对准','设备前端 · 常压','怎么从盒里取出一片？','装载端口开门、扫描槽位，机械手把薄叉伸到晶圆背面，一次只取一片。对准台旋转晶圆，找到边缘缺口，校正方向，再由机械手送入真空锁。',
  ['开盒并检查槽位','薄叉托出单片','对准台寻找缺口','把晶圆送进真空锁'], '整机 50','BV1Gw1bzeEdu',512],
 ['真空过渡','真空锁 · 压差控制','为什么要隔两道门？','如果把常压侧直接接到真空传输腔，气流会扰动颗粒，整台设备也得重新抽气。只需抽空中间的小舱，等两侧压差进入允许范围，就能打开内阀。两道门不会同时打开。',
  ['机械手退出，大气门关闭','两侧密闭，开始缓慢抽气','继续抽气，舱内气体减少','压差达标，真空阀打开'], '机械 26','BV1ignG62Eec',334],
 ['送入腔室','真空传输腔 · 单片搬运','为什么共用一只机械手？','中央机械手把晶圆分送到多个工艺腔，便于并行加工。图中腔室围成一圈，也有机型把腔室排成相对的两列。顶针接住晶圆，等薄叉退出，再下降把晶圆放到静电卡盘上。',
  ['真空机械手从锁内取片','收臂转向选定工艺腔','伸臂送片，顶针接住晶圆','薄叉退出，顶针下降'], '整机 25','BV1VPyszXEUY',69],
 ['等离子刻蚀','工艺腔剖面 · 干法刻蚀','气体怎样刻掉固体？','以电容耦合刻蚀为例。气体从上方进入，射频电场维持等离子体。活性自由基参与表面反应，带正电的离子在晶圆附近被加速，帮助向下刻蚀。挥发性产物被抽走。',
  ['卡盘吸附晶圆，通入气体','射频放电，形成等离子体','离子向下加速，自由基参与反应','挥发性产物随气流排出'], '整机 25','BV1VPyszXEUY',148],
 ['薄膜开槽','局部放大 · 晶圆截面','光刻的图案去哪了？','绿色掩膜保护不想刻掉的区域。开口下的浅色介质逐渐变薄，原本只在掩膜上的图案就转移到了介质里。到达目标深度后停止刻蚀，再去掉掩膜、清洗。下一步可以填入金属。',
  ['显影后，开口只在掩膜上','开口下的介质逐渐被去除','沟槽到达目标深度，停止刻蚀','去掉掩膜，留下沟槽'], '整机 25','BV1VPyszXEUY',295]
];
const stops=[...first,...etch,...lastSteps];
const chapters=[['硅片与器件',0],['薄膜沉积',2],['EUV 光刻',4],['转运与刻蚀',9],['填铜与 CMP',15],['测试与封装',20]];
const duration=stops.length*8;
const routes=['wafer','film','euv','etch','cmp','package'];
const entry=routes.indexOf(new URLSearchParams(location.search).get('stage'));
const fmt=t=>clock(Math.floor(t));
const clock=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
const link=(bv,t)=>bv.startsWith('https:')?bv:'https://www.bilibili.com/video/'+bv+'/?t='+t;
const extra=[
 ['整机 01','车间设备分工','BV1vWxK63EBx',93],['机械 28','顶针怎样接片','BV1c1n56hEvn',65],
 ['整机 13','显影单元','BV1uJ4L6fEtu',499],['整机 49','封装内部检测','BV1JU1tzVEEa',0],
 ['整机 39','抛光与清洗','BV1ngyZzoEH9',182],['整机 22','电子束复查','BV13W4J6kEes',64],
 ['整机 28','深孔刻蚀','BV1Xgy4zxEDp',144]
];
function sourceName(n){return n.replace('整机','造芯整机全拆解').replace('机械','半导体设备机械入门').replace('前道','半导体前道工艺入门')}
for(const [name,title,bv,t] of [...stops.map(s=>[s[5],s[0],s[6],s[7]]),...extra]){
 const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=link(bv,t);a.textContent=sourceName(name)+' · '+title+ (bv.startsWith('BV')?' '+clock(t):''); el('links').append(a);
}
let time=entry<0?0:chapters[entry][1]*8,index=-1,speed=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,engine,requested=false,last=0,raf=0;
const chapterButtons=chapters.map(([name,start])=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>seek(start*8);el('chapters').append(b);return b;
});
const buttons=stops.map(([title],i)=>{
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>seek(i*8);el('stops').append(b);return b;
});
function update(){
 const i=Math.min(stops.length-1,Math.floor(time/8)),p=(time-i*8)/8,s=stops[i];
 if(index!==i){
  index=i;
  const chapter=chapters.reduce((k,[,start],j)=>i>=start?j:k,0);
  chapterButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===chapter)));
  buttons.forEach((b,n)=>{
   b.hidden=n<chapters[chapter][1]||n>=(chapters[chapter+1]?.[1]??stops.length);
   b.setAttribute('aria-pressed',String(n===i));
  });
  el('time').setAttribute('aria-valuetext',s[0]+'，第 '+(i+1)+' 站');
  el('place').textContent=String(i+1).padStart(2,'0')+' / '+stops.length+'　'+s[1];el('question').textContent=s[2];el('answer').textContent=s[3];
  el('source').textContent=s[6].startsWith('https:')?s[5]:'JackieL1 · '+s[5]+' · '+clock(s[7]);el('source').href=link(s[6],s[7]);
  el('prev').disabled=!i;el('next').textContent=i===stops.length-1?'做通孔实验':'下一站';
  el('next').title=stops[i+1]?.[0]??'制造一根金属通孔';
  el('view').setAttribute('aria-label',s[1]+'。'+s[3]);
 }
 const status=s[4][Math.min(3,Math.floor(p*4))];
 if(el('status').textContent!==status)el('status').textContent=status;
 el('meter').firstElementChild.style.transform='scaleX('+p+')';
 el('time').value=time;el('clock').textContent=fmt(time)+' / '+fmt(duration);
 const label=playing?'暂停':time===duration?'重播':'播放';
 if(el('play').textContent!==label)el('play').textContent=label;
 engine?.draw(i,p);
}
function tick(now){
 raf=0;
 if(!visible||!playing||document.hidden||!engine)return;
 if(last) time=Math.min(duration,time+Math.min(.65,(now-last)/1000)*speed);
 last=now;if(time===duration)playing=false;
 update();schedule();
}
function schedule(){if(!raf&&visible&&playing&&engine&&!document.hidden)raf=requestAnimationFrame(tick)}
function seek(t){time=t;last=0;update();schedule()}
el('play').onclick=()=>{playing=!playing;seek(time===duration?0:time)};
el('time').oninput=e=>{playing=false;seek(+e.target.value)};
el('prev').onclick=()=>seek(Math.max(0,(index-1)*8));
el('next').onclick=()=>{if(index<stops.length-1)seek((index+1)*8);else location.hash='lab'};
el('speed').onclick=e=>{speed=({'1':1.5,'1.5':2,'2':.5,'0.5':1})[speed];e.target.textContent=speed+'×'};
document.addEventListener('visibilitychange',()=>{last=0;schedule()});
function loadScript(url){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.onload=resolve;script.onerror=reject;script.src=url;document.head.append(script)})}
async function start(){
 requested=true;
 try{
  await Promise.all([loadScript('vendor/three.min.js'),loadScript('fab-model.js'),loadScript('process-line.js')]);
  engine=window.buildFab(el);
 }catch(err){
  console.warn('三维视图不可用',err);
  el('hint').textContent='分步示意 · 当前浏览器未启用 3D';
  document.querySelector('.tour-tools').hidden=true;el('tags').replaceChildren();
  const frame=document.createElement('img');frame.alt='';frame.className='tour-still';el('frame').prepend(frame);
  let src='';
  engine={draw(i,p){const next='frames/stage'+i+'-'+Math.min(3,Math.floor(4*p))+'.webp';if(next!==src)frame.src=src=next}};
 }
 update();schedule();
}
new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!requested)start()},{rootMargin:'550px'}).observe(el('frame'));
new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>.28;last=0;schedule()},{threshold:[0,.28,.3,1]}).observe(el('frame'));
update();
})();
