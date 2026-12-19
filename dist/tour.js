(()=>{
'use strict';
const el = name=>document.getElementById('tour-'+name);
const stops=[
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
const fmt=t=>'00:'+String(Math.floor(t)).padStart(2,'0');
const clock=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
const link=(bv,t)=>'https://www.bilibili.com/video/'+bv+'/?t='+t;
const extra=[
 ['整机 01','车间设备分工','BV1vWxK63EBx',93],['机械 28','顶针怎样接片','BV1c1n56hEvn',65],
 ['整机 13','旋涂光刻胶','BV1uJ4L6fEtu',195],['整机 41','电镀填铜','BV13SyozGEoc',66],
 ['整机 39','抛光与清洗','BV1ngyZzoEH9',182],['整机 22','电子束复查','BV13W4J6kEes',64],
 ['整机 28','深孔刻蚀','BV1Xgy4zxEDp',144],['整机 46','HBM 热压键合','BV1551xzZETm',169]
];
function sourceName(n){return n.replace('整机','造芯整机全拆解').replace('机械','半导体设备机械入门')}
for(const [name,title,bv,t] of [...stops.map(s=>[s[5],s[0],s[6],s[7]]),...extra]){
 const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=link(bv,t);a.textContent=sourceName(name)+' · '+title+' '+clock(t); el('links').append(a);
}
let time=0,index=-1,speed=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,engine,requested=false,last=0,raf=0;
const buttons=stops.map(([title],i)=>{
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>seek(i*8);el('stops').append(b);return b;
});
function update(){
 const i=Math.min(5,Math.floor(time/8)),p=(time-i*8)/8,s=stops[i];
 if(index!==i){
  index=i;
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  el('place').textContent=s[1];el('question').textContent=s[2];el('answer').textContent=s[3];
  el('source').textContent='JackieL1 · '+s[5]+' · '+clock(s[7]);el('source').href=link(s[6],s[7]);
  el('prev').disabled=!i;el('next').textContent=i===5?'做通孔实验':'下一站';
  el('view').setAttribute('aria-label',s[1]+'。'+s[3]);
 }
 const status=s[4][Math.min(3,Math.floor(p*4))];
 if(el('status').textContent!==status)el('status').textContent=status;
 el('meter').firstElementChild.style.transform='scaleX('+p+')';
 el('time').value=time;el('clock').textContent=fmt(time)+' / 00:48';
 const label=playing?'暂停':time===48?'重播':'播放';
 if(el('play').textContent!==label)el('play').textContent=label;
 engine?.draw(i,p);
}
function tick(now){
 raf=0;
 if(!visible||!playing||document.hidden||!engine)return;
 if(last) time=Math.min(48,time+Math.min(.2,(now-last)/1000)*speed);
 last=now;if(time===48)playing=false;
 update();schedule();
}
function schedule(){if(!raf&&visible&&playing&&engine&&!document.hidden)raf=requestAnimationFrame(tick)}
function seek(t){time=t;last=0;update();schedule()}
el('play').onclick=()=>{playing=!playing;seek(time===48?0:time)};
el('time').oninput=e=>{playing=false;seek(+e.target.value)};
el('prev').onclick=()=>seek(Math.max(0,(index-1)*8));
el('next').onclick=()=>{if(index<5)seek((index+1)*8);else location.hash='lab'};
el('speed').onclick=e=>{speed=({'1':1.5,'1.5':2,'2':.5,'0.5':1})[speed];e.target.textContent=speed+'×'};
document.addEventListener('visibilitychange',()=>{last=0;schedule()});
function loadScript(url){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.onload=resolve;script.onerror=reject;script.src=url;document.head.append(script)})}
async function start(){
 requested=true;
 try{
  await Promise.all([loadScript('vendor/three.min.js'),loadScript('fab-model.js')]);
  engine=window.buildFab(el);
 }catch(err){
  console.warn('三维视图不可用',err);
  el('hint').textContent='分步示意 · 当前浏览器未启用 3D';
  document.querySelector('.tour-tools').hidden=true;el('tags').replaceChildren();
  const frame=document.createElement('img');frame.alt='';frame.className='tour-still';el('frame').prepend(frame);
  let src='';
  engine={draw(i,p){const next='frames/'+i+'-'+Math.min(3,Math.floor(4*p))+'.webp';if(next!==src)frame.src=src=next}};
 }
 update();schedule();
}
new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!requested)start()},{rootMargin:'550px'}).observe(el('frame'));
new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>.28;last=0;schedule()},{threshold:[0,.28,.3,1]}).observe(el('frame'));
update();
})();
