'use strict';
const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
const emerald='#0fa97f', navy='#0f2744', night='#0a1a30', orange='#ff8a2b', gold='#ffbe3b', cream='#fff6e3', cyan='#38bdf8', mint='#34d399', red='#e63946', ink='#111d2b', white='#fff';
const tutorialUrl='https://see-python.pages.dev/';
const mono='Menlo, Consolas, monospace', heavy='"Arial Black", "Helvetica Neue", Arial, "PingFang SC", sans-serif';
const back=gsap.parseEase('back.out(1.85)'), smooth=gsap.parseEase('power2.inOut');
const {sin,cos,PI}=Math;
const ramp=(f,a,d)=>Math.min(1,Math.max(0,(f-a)/d));
const slide=(f,a,d=14)=>smooth(ramp(f,a,d));
const pop=(f,a,d=16)=>back(ramp(f,a,d));
const bump=(f,a,d=16)=>sin(PI*ramp(f,a,d));
function local(x,y,r,w,h,draw){
  if(w<=0||h<=0)return;
  g.save(); g.translate(x,y); g.rotate(r*PI/180); g.scale(w,h); draw(); g.restore();
}
function box(x,y,w,h,r,color,line=0,edge=ink){
  g.beginPath(); g.roundRect(x-w/2,y-h/2,w,h,r); g.fillStyle=color; g.fill();
  if(line){g.lineWidth=line;g.strokeStyle=edge;g.stroke()}
}
function dot(x,y,r,c){box(x,y,r*2,r*2,r,c)}
function letter(s,x,y,size,c=ink,font=heavy,max=1000,weight=.024){
  g.font='900 '+size+'px '+font;
  g.fillStyle=g.strokeStyle=c;
  const m=g.measureText(s), baseline=y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  if(weight){g.lineWidth=size*weight;g.strokeText(s,x,baseline,max)}
  g.fillText(s,x,baseline,max);
}
function tag(s,x,y,w,h,size,bg,fg,font=heavy){
  box(x,y,w,h,h/2,bg);letter(s,x,y,size,fg,font,w-36);
}
function path(d,color,width=0){
  const p=new Path2D(d);
  if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
  else {g.fillStyle=color;g.fill(p)}
}
const {fps,chunks,subtitles}=window.VO;
window.DUR=VO.dur;
window.TOTAL_FRAMES=VO.totalFrames;
function f(cid,frac=0){
  const c=chunks[cid];
  return Math.round((c.t0+c.dur*frac)*fps);
}
const at=(n,p=0)=>f('c'+String(n).padStart(2,'0'),p);
const qa=[[0,15],[1,.28],[1,.78],[2,.29],[2,.55],[2,.87],[3,.42],[3,.89],
  [4,.46],[4,.84],[5,.21],[5,.59],[5,.91],[6,.48],[6,.89],[7,.42],
  [7,.77],[7,.95],[8,.40],[8,.66],[8,.93],[9,.96],[10,.69],[11,.72]];
window.QA_TIMES=qa.map(([n,p],i)=>['qa'+String(i+1).padStart(2,'0'),(n?at(n,p):p)/fps]);
const subStart=(id,i)=>Math.round(chunks[id].subParts[i].t0*fps);
const floorNote=subStart('c02',1), mod=subStart('c02',2), fold=at(3,.58), short=at(5,.41),
      slam=at(6,.79), lock=at(7,.71), success=at(7,.87), run=subStart('c08',1);
const recap=[.04,.17,.30,.43,.56].map(p=>at(9,p));
const cues=[];
function hit(frame,suara,db=-19,nada=0,ulang=1,jarak=.07){
  cues.push({frame,suara,db,nada,ulang,jarak});
}
hit(2,'pop',-20,1);
for(const n of [1,2,3,4,7,8,9,11])hit(at(n),'whoosh');
for(const frame of [at(1,.64),floorNote,mod,at(4,.58),at(5,.64),at(5,.77),at(5,.87),at(10)])
  hit(frame,'pop',-20,1);
for(const frame of [at(1,.07),at(2,.09),at(3,.15),at(7,.14),at(8,.08)])hit(frame,'tik',-23,2,3,.15);
for(const frame of [fold,short,at(6,.34),lock])hit(frame,'desir');
for(const frame of [at(3,.76),short+30,success,run,at(11)+9])hit(frame,'ding',-18);
hit(at(6),'glitch');hit(slam,'ketuk',-15,-3);hit(lock+12,'plop');hit(run+4,'kaca');
recap.forEach((frame,i)=>hit(frame,'ketuk',-21,i));
window.SFX_CUES=cues.sort((a,b)=>a.frame-b.frame);
function glow(c,r=14){g.shadowColor=c;g.shadowBlur=r}
function layerCanvas(w,h,paint){
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  const ctx=layer.getContext('2d');
  ctx.lineCap=ctx.lineJoin='round';
  paint(ctx);
  return layer;
}
// CITY 02 • styles_18 case 2. Punch out the glass on monochrome layers.
function shelves(tone){
  return g.createPattern(layerCanvas(270,168,c=>{
    c.fillStyle=tone;
    for(const y of [0,14,168])c.fillRect(0,y-3,270,6);
    [3,8,5,14,3,6,11].forEach((w,i)=>c.fillRect(18*i+12,42,w,98));
  }),'repeat');
}
const lightBars=shelves(cream),darkBars=shelves(navy);
const trim=new Path2D('M0 0H90V12H0Z M0 20H90V38H0Z');
function store(c,tone,mask){
  function block(x,y,w,h,color=tone,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  block(142,60,616,140);block(120,40,660,54,tone,7);
  if(mask)c.globalCompositeOperation='destination-out';
  block(126,56,648,17,orange);
  c.globalCompositeOperation='source-over';
  block(354,6,192,88,tone,14);
  if(mask)c.globalCompositeOperation='destination-out';
  c.save();c.font='900 66px '+heavy;c.textAlign='center';c.fillStyle=gold;
  c.shadowBlur=10;c.shadowColor=orange;c.fillText('24H',450,73);c.restore();
  for(const x of [166,550])block(x,107,184,72,cream);
  for(const x of [380,456])block(x,102,64,98,emerald);
  c.globalCompositeOperation='source-over';
  for(const x of [166,550])block(x,139,184,6);
}
function skyline(tone){
  return layerCanvas(1080,315,c=>{
    c.translate(90,2);store(c,tone,true);
    c.fillStyle=tone;c.fillRect(-90,200,1080,113);
  });
}
const darkShop=skyline(navy),lightShop=skyline(cream);
const crest=layerCanvas(900,210,c=>store(c,navy,false));

const city='CITY 02 · 24 小时便利店';
function drawBackdrop(t,color){
  const split=color===cream, dark=color===navy||color===night;
  g.fillStyle=split?navy:color;g.fillRect(0,0,1920,1080);
  g.save();
  if(color===red){
    g.globalAlpha=.24;
    for(const y of [0,1038])for(let x=t*2%84-126;x<1920;x+=84)
      path(`M${x} ${y}h42l42 42h-42Z`,ink);
  }else{
    const dx=t*.35%270,dy=t*.35%168;
    g.translate(dx,dy);g.globalAlpha=dark?.055:.095;
    g.fillStyle=lightBars;g.fillRect(-dx,-dy,1920,1080);
    g.translate(-dx,-dy);
    g.save();g.fillStyle=orange;g.globalAlpha=1;
    for(let i=0;i<1920;i+=90){g.fill(trim);g.translate(90,0)}
    g.restore();
  }
  g.globalAlpha=.16;
  for(const x of [0,960])g.drawImage(dark||split?lightShop:darkShop,x,800,960,280);
  g.restore();
}
function header(act){
  box(333,79,514,61,31,ink,3,gold);
  letter('第 02 课（下） · '+VO.acts[act-1].chapter,341,79,29,cream);
  tag(city,1010,79,365,58,28,orange,ink);
  box(1532,79,624,57,29,ink,3,gold);
  letter('在线互动教程 |',1327,79,24,gold);
  letter(tutorialUrl,1626,79,23,cream,mono);
}
function sheen(p,x,y,w,h,r=0){
  if(p<=0||p>=1)return;
  g.save();g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.clip();
  const d=(p-.5)*(w+h*.55+124);
  local(x+d,y,24,1,1,()=>{
    for(const [dx,width,a] of [[0,94,.13],[0,38,.37],[39,7,.52]]){
      g.globalAlpha=a;box(dx,0,width,h*2+80,0,white);
    }
  });
  g.restore();
}
function burst(t,start,x,y,rx,ry,c,n=12){
  const p=ramp(t,start,16);
  if(!p||p===1)return;
  for(let i=0;i<n;i++){
    const a=i*2*PI/n,d=.65+.35*(2*p-p*p);
    local(x+rx*d*cos(a),y+ry*d*sin(a),360*i/n,1-p,1-p,()=>{
      box(0,0,44,8,4,i%2?c:gold);
      if(i%3===0)box(0,0,7,26,4,c);
    });
  }
}
function punch(x,y,z,draw,r=0){local(x,y,r,z,z,draw)}
function card(x,y,w,h,r,bg,b=7,edge=ink){
  box(x+6,y+11,w,h,r,ink,b)
  box(x,y,w,h,r,bg,b,edge)
}
function face(name,x,y,r,active=false,ending=false){
  const dad=name.startsWith('dad'), img=sprites[name]
  punch(x,y,r/48,()=>{
    g.globalAlpha=1
    if(active)dot(0,0,55,cyan)
    box(0,0,96,96,48,white,5)
    dot(0,0,42,dad?active?cyan:'#d8eef8':ending?gold:'#ffefc4')
    const h=dad?136:ending?166:130,w=h*img.naturalWidth/img.naturalHeight
    const offset=dad?name==='dad_explain'?-14:-9:name==='shunshun_aha'?-2:0
    g.save();g.beginPath();g.arc(0,0,45,0,2*PI);g.clip()
    g.imageSmoothingQuality='high'
    g.drawImage(img,-w/2+offset,-42,w,h);g.restore()
    if(active){
      dot(-37,35,17,ink);dot(-37,35,14,ending?emerald:gold)
      if(ending)path('M-44 35l5 5 10 -11',white,4)
      else sparkle(-37,35,12,ink)
    }
    if(ending&&!dad)for(const side of [-1,1])sparkle(side*45,-35,12)
  })
}
function sparkle(x,y,r,color){
  punch(x,y,r,()=>path('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',color));
}
function coverIntro(t){

  tag('看见 Python · 知识城',291,148,390,74,36,ink,cream)
  tag('STAGE 1 · 入门基础',690,148,366,74,33,cream,ink)
  box(331,295,470,122,61,ink)
  box(331,295,454,106,53,ink,4,gold)
  letter('第 02 课（下）',343,295,60,gold)
  tag(city,807,295,432,90,36,orange,ink)
  g.save();g.textAlign='left'
  letter('整除、取余与优先级',96,449,96,ink,heavy,924,.14)
  letter('整除、取余与优先级',96,445,96,cream,heavy,924,.044)
  g.restore()
  tag('// 整除 · % 取余 · ** 乘方 · 复合赋值 · 括号 ()',555,566,918,76,34,navy,cream)
  box(555,750,912,146,73,cream,6)
  face('shunshun_cheer',176,750,54,false,true)
  face('dad_approve',299,750,54)
  letter('顺顺 & 顺顺爸 · 双人互动零基础学 Python',682,750,32,ink,heavy,592)
  box(555,945,918,100,50,ink)
  box(555,945,902,84,42,ink,3,gold)
  tag('在线互动教程',231,945,220,62,29,gold,ink)
  letter(tutorialUrl,666,945,35,cyan,mono,614)
  card(1450,553,738,824,46,cream,10)

  sheen(ramp(t,8,26),331,295,454,106,53);
  dot(1450,345,177,orange);dot(1450,345,158,cream);
  for(const [x,y,r,c] of [[1195,305,39,gold],[1250,241,15,navy],[1702,260,29,gold],[1744,324,17,navy]])
    sparkle(x,y,r*(1+.18*sin(t/5+x)),c);
  g.drawImage(crest,1045,322,810,189);
  box(1450,504,628,8,4,navy);
  box(1450,694,646,204,30,night);
  box(1159,694,5,128,3,orange);
  for(const [i,line] of ['bags = 17 // 5   # 3','loose = 17 % 5   # 2'].entries()){
    g.save();g.textAlign='left';g.font='900 39px '+mono;
    let x=1190;
    for(const part of line.match(/[a-z]+|# .|[0-9]+|./g)){
      g.fillStyle=part.startsWith('#')?mint:/[a-z]/.test(part)?cyan:/[0-9]/.test(part)?gold:white;
      g.fillText(part,x,674+i*66);x+=g.measureText(part).width;
    }
    g.restore();
  }
  tag('进阶运算符 · 18 站 3D 知识城',1450,878,588,84,36,gold,ink)

}
const sprites={};
for(const name of ['shunshun_confused','shunshun_aha','shunshun_walk','shunshun_error',
                    'shunshun_cheer','dad_explain','dad_point','dad_approve']){
  const img=new Image();
  img.src='../../shared/sprites/'+name+'.png';
  sprites[name]=img;
}
function states(t){
  if(t<at(1))return {son:'cheer',dad:'approve',shake:0};
  const n=Number(Object.values(chunks).findLast(c=>t>=f(c.id)).id.slice(1));
  const win=n===7&&t>=success||n===8&&t>=run;
  const son=win?'cheer':n===6?'error':[1,4,10].includes(n)?'confused':
    [9,11].includes(n)?'ending':n===2||n===5?'aha':'listen';
  const dad=win||n>=9?'approve':[2,5,7].includes(n)?'point':'explain';
  return {son,dad,shake:4*sin(t*1.9)*bump(t,slam,14)};
}
function icon(state){
  if(['listen','explain'].includes(state))return;
  const color=({error:red,point:navy,confused:gold,aha:gold,ending:gold})[state]||emerald;
  dot(0,0,20,ink);dot(0,0,18,white);dot(0,0,16,color);
  if(state==='aha'){
    dot(0,-4,9,ink);dot(0,-4,6,cream);
    box(0,5,10,6,2,ink);box(0,11,7,2,1,ink);
  }else if(['point','ending'].includes(state)){
    path('M0 -13 Q2 -2 13 0 Q2 2 0 13 Q-2 2 -13 0 Q-2 -2 0 -13',state==='point'?white:ink);
  }else if(['approve','cheer'].includes(state))path('M-9 0 L-3 7 L10 -8',white,5);
  else letter(state==='error'?'!':'?',0,0,26,state==='error'?white:ink);
}
function avatar(t,dad,state,active,age,shake,y){
  const name=({listen:'walk',ending:'cheer'})[state]||state;
  const img=sprites[(dad?'dad_':'shunshun_')+name];
  const bust=['confused','aha'].includes(name);
  // Center the face independently of outstretched arms in the source PNG.
  const offset=({explain:-14,point:-9,approve:-9,walk:3,aha:-2})[name]||0;
  const h=dad?136:bust?130:166,w=h*img.naturalWidth/img.naturalHeight;
  const z=active?1+.05*bump(age,0,11):.96;
  punch(1582,y,z*1.79,()=>{
    g.globalAlpha=1;
    if(active)dot(0,0,54,dad?cyan:gold);
    box(0,0,96,96,48,white,6);
    dot(0,0,42,active?(dad?cyan:gold):(dad?'#d8eef8':'#ffefc4'));
    g.save();
    g.beginPath();g.arc(0,0,45,0,2*PI);g.clip();
    g.imageSmoothingQuality='high';
    g.drawImage(img,-w/2+offset+shake,-42,w,h);
    g.restore();
    punch(dad?-34:34,34,1,()=>icon(state));
    if(state==='ending')for(const k of [-1,1])letter('✦',k*39,-43,19+4*sin(t/5),gold);
  });
}

// Break only at phrase boundaries in the source VO. Keep code and URLs intact.
const breaks=[
  ['件装 1 袋，'],['几整袋、'],
  ['运算符：','取整），'],['负数如','得到 -4'],['（取模），','余数，'],
  ['最后一个','符号：'],['表示','相乘，'],
  ['元，'],['变量','变量名，'],['赋值：','bags * 2','简写成'],
  ['累加、','累乘，'],['8 折，'],['64.0，'],
  ['优先级：','**，','%，'],['0.8！','减法，'],
  ['脚本：','整袋、'],['元，'],['运算符','这里，'],
  ['一提，','20 % 6'],[],['，'],['，']
];
const lines=new Map();
window.checkSubtitles=()=>{
  const failures=[];
  g.save();
  subtitles.forEach((sub,i)=>{
    let rest=sub.text;
    const rows=[];
    for(const mark of breaks[i]){
      const idx=rest.indexOf(mark);
      if(idx<0)continue;
      rows.push(rest.slice(0,idx+mark.length).trim());
      rest=rest.slice(idx+mark.length).trim();
    }
    if(rest)rows.push(rest);
    const layout=rows.map(s=>{
      const url=s.startsWith(tutorialUrl),font=url?mono:heavy;
      let size=url?23:33;
      g.font='900 '+size+'px '+font;
      while(size>22&&g.measureText(s).width>420)g.font='900 '+(--size)+'px '+font;
      return {s,size,font,width:g.measureText(s).width};
    });
    if(rows.length>4||layout.some(row=>row.width>420)||
       rows.join('').replaceAll(' ','')!==sub.text.replaceAll(' ',''))failures.push(sub);
    lines.set(sub,layout);
  });
  g.restore();
  return {count:subtitles.length,failures};
};
function dock(t,sub){
  const x=1582,{son,dad,shake}=states(t);
  // Hold the last speaker's layout through pauses, without extending subtitles.
  const last=sub||subtitles.findLast(s=>t>=Math.round(s.t0*fps));
  const child=last?.speaker==='shunshun',age=sub?t-Math.round(sub.t0*fps):0;
  const end=t>=at(9);
  box(x,564,528,868,42,end?'#fff6e3ed':'#203856',4,end?ink:'#36516d');
  avatar(t,false,son,child&&!!sub,age,shake,246);
  avatar(t,true,dad,sub?.speaker==='dad',age,0,child?754:521);
  if(!sub){
    tag('顺顺',x,378,186,52,27,gold,ink);
    tag('顺顺爸',x,child?890:654,186,52,27,'#245fe6',white);
    box(x,child?536:808,424,160,32,cream,5);
    g.drawImage(crest,x-225,child?482:754,450,105);
  }else tag(child?'顺顺爸 · 听讲中':'顺顺 · 听讲中',x,child?890:378,250,52,27,'#304967','#e0ebfc');
  if(sub)local(x,child?378:654,0,1,1,()=>{
    const d='M-204 0H-23L0 -23L23 0H204Q236 0 236 32V224Q236 256 204 256H-204Q-236 256 -236 224V32Q-236 0 -204 0Z';
    for(const offset of [7,0])punch(offset,offset,1,()=>{path(d,offset?ink:white);path(d,ink,6)});
    tag(child?'顺顺':'顺顺爸',-143,43,130,50,27,child?gold:'#245fe6',child?ink:white);
    const rows=lines.get(sub);
    g.textAlign='left';
    rows.forEach(({s,size,font},i)=>letter(s,-210,158+(i-(rows.length-1)/2)*(rows.length===4?42:51),
      size,font===mono?'#1758c6':ink,font,420));
  });
  box(x,959,366,52,26,ink);
  g.drawImage(crest,x-175,944,92,26);
  letter(city,x+36,959,23,gold,heavy,258);
}
// Product counters share the five-pip arrangement across the packing cut.
function item(x,y,r,c=orange){
  dot(x,y,r,ink);dot(x,y,r*.88,c);dot(x-r*.3,y-r*.34,r*.22,white);
}
function five(d,r){
  for(const [x,y] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])item(x*d,y*d,r);
}
// Stage coordinates use the original choreography's center line (540).
function panel(y,w,h,color,r=38){
  card(0,y,w,h,r,color,7);
}
function reveal(t,start,y,draw){
  if(t<start)return;
  local(540,y,0,slide(t,start,9),pop(t,start),draw);
}
function banner(t,start,y,text,bg=mint,fg=ink,w=814){
  reveal(t,start,y,()=>{
    tag(text,0,0,w,100,50,bg,fg);
    sheen((t-start-12)/32,0,0,w,100,50);
  });
}
function puzzle(t){
  card(540,252,1168,222,38,night);
  letter('items = 17',540,200,59,cyan,mono);
  letter('print(items / 5)',421,299,63,white,mono);
  reveal(t,at(1,.42),299,()=>letter('→ 3.4',320,0,69,gold,mono));
  card(540,594,1168,382,38,cream);
  tag('每 5 件装 1 袋',540,459,394,69,38,navy,cream);
  for(let i=0;i<3;i++)punch(140+280*i,638,pop(t,at(1,.07)+i*9),()=>{
    box(0,0,226,221,28,white,5,emerald);five(54,32);
  });
  for(let i=0;i<2;i++)punch(960,580+i*116,pop(t,at(1,.24)+i*6),()=>item(0,0,45,gold));
  reveal(t,at(1,.64),897,()=>{
    panel(0,790,132,gold);letter('3.4 袋怎么办？',0,0,78);
  });
}
function divmod(t){
  g.save();g.beginPath();g.roundRect(-58,128,1196,872,42);g.clip();
  for(const side of [-1,1]){
    const x=side<0?-58:540;
    g.fillStyle=side<0?cream:emerald;g.fillRect(x,128,598,872);
    g.globalAlpha=.08;g.fillStyle=side<0?darkBars:lightBars;
    g.fillRect(x,128,598,872);g.globalAlpha=1;
  }
  glow(mint,20);box(540,564,9,872,0,mint);g.restore();

  for(const side of [-1,1]){
    const left=side<0,start=left?at(2,.09):mod;
    punch(540+side*300,0,1,()=>{
      tag(left?'// 整除':'% 取余',0,213,402,104,60,navy,left?gold:mint);
      box(0,355,548,115,23,night);
      letter(left?'bags = items // 5':'loose = items % 5',0,355,47,white,mono,514);
      if(left){
        for(let i=-1;i<=1;i++)punch(i*178,560,1.2*pop(t,start+10*i+10),()=>{
          box(0,-69,62,73,28,cream,9);
          box(0,0,119,147,17,white,6);five(30,18);
        });
      }else for(const k of [-1,1]){
        item(k*113,549,84,gold);
        sparkle(k*113+69,468,16+13*bump(t,start,22),white);
      }
      const focus=left?at(2,.26):at(2,.86);
      punch(0,759,1+.05*bump(t,focus,18),()=>{
        box(0,0,526,158,32,left?navy:cream,6);
        letter(left?'17 // 5 = 3':'17 % 5 = 2',0,-28,57,left?gold:navy,mono);
        letter(left?'3 整袋':'2 件零头',0,39,42,left?white:navy);
        sheen((t-focus)/32,0,0,520,150,30);
      });
    });
  }
  const note=pop(t,floorNote)*(1-slide(t,mod-12,12));
  punch(540,922,note,()=>tag('向下取整 · 例: -7 // 2 = -4',0,0,790,99,48,ink,gold));
  if(t>=mod)banner(t,mod,922,'17 = 5 × 3 + 2',gold,ink,618);
}
function power(t){
  card(540,234,1168,182,38,night);
  letter('print(2 ** 3)',540,234,76,cyan,mono);
  const p=slide(t,fold,24);
  for(let i=-1;i<=1;i++){
    const z=pop(t,at(3,.15)+i*10)*(1-p);
    punch(540+i*370*(1-p),520,z,()=>{
      g.save();glow(mint,20);box(0,0,233,233,35,night,6,mint);g.restore();
      letter('2',0,0,162,white);
    },i*p*65);
    if(i<1)punch(540+(i+.5)*370*(1-p),520,z,()=>letter('×',0,0,76,gold));
  }
  reveal(t,fold+22,520,()=>letter('2 ** 3',0,0,161,gold,mono));
  burst(t,fold+23,540,520,365,152,mint);
  reveal(t,at(3,.76),735,()=>letter('→ 8',0,0,154,white));
  banner(t,at(3,.25),920,'** 乘方 · 连乘简写',gold,ink,654);
}
function compound(t){
  card(540,248,1168,208,38,navy);
  letter('pay = items * 6',397,248,73,white,mono);
  letter('→ 102',920,248,73,cyan,mono);
  const p=slide(t,short,30), a=at(4,.58);
  if(t>=at(4,.15))card(540,594,1168,384,38,navy);
  // Keep the outside operands attached to the converging operator.
  if(t>=at(4,.15)){
    const size=82+21*p, unit=size*.602;
    const pulse=bump(t,a,23)+bump(t,a+29,23)+bump(t,short-26,24);
    function token(s,index,c,scale=1,mark=false){
      const x=540+unit*(index+s.length/2-(20-5*p)/2);
      const arc=sin(PI*p);
      const dy=s==='-'?-74*arc:s==='='?58*arc:0;
      punch(x,516+dy,scale,()=>{
        if(mark&&t>=a){
          box(0,0,unit*3+14,111+12*pulse,16,pulse>.5?orange:gold);
          c=ink;
        }
        letter(s,0,0,size,c,mono);
      });
    }
    g.save();
    if(p)glow(gold,5*p);
    token('pay',0,p?gold:cyan,1,!p);
    token('=',4+p,p?gold:white);
    token('pay',6-2*p,cyan,1-slide(t,short,13),true);
    token('-',10-6*p,p?gold:white);
    token('bags * 2',12-5*p,p?gold:white);
    g.restore();
  }
  reveal(t,at(4,.39),689,()=>letter('→ 96',0,0,94,mint,mono));
  burst(t,short+26,540,516,512,110,gold);
  if(t<at(5))banner(t,a,911,'敲了两遍 pay？',orange,ink,580);
  else if(t<at(5,.62))banner(t,at(5),911,'复合赋值 · 简写',gold,ink,595);
  ['+= 累加','-= 累减','*= 累乘'].forEach((s,i)=>{
    punch(160+i*380,911,pop(t,at(5,[.64,.77,.87][i])),()=>{
      tag(s,0,0,324,110,52,[mint,gold,cyan][i],ink);
    });
  });
}
function warning(t){
  const grab=at(6,.34), p=slide(t,grab,14);
  punch(540,263,1+.04*bump(t,at(6),10),()=>{
    panel(0,1112,210,night);
    box(0,0,1088,188,32,night,5,red);
    box(243,0,414*p,89,13,'#e6394655');
    letter('pay = 96 - 16 * 0.8',0,0,74,white,mono);
    if(p)path('M37 47v17h408v-17',gold,7*p);
  });
  if(t>=grab)card(540,575,1112,281,38,cream);
  reveal(t,grab,523,()=>letter('16 * 0.8 → 12.8',0,0,77,navy,mono));
  reveal(t,at(6,.56),638,()=>letter('96 - 12.8 → 83.2',0,0,77,red,mono));
  tag('先减 16 元券，再打 8 折',540,407,572,70,39,ink,cream);
  if(t>=slam){
    punch(540,836,1.07-.07*slide(t,slam,7),()=>{
      panel(0,852,134,white);letter('83.2 ≠ 64.0 !',0,0,94,red);
    },-2);
    tag('先算了乘法 !',540,961,390,62,37,ink,gold);
    burst(t,slam,540,836,503,130,cream);
  }
}
function recovery(t){
  card(540,235,1168,184,38,night);
  ['① ** 乘方','② * / // %','③ + -'].forEach((s,i)=>{
    const x=160+i*380;
    const on=t>=at(7,[.14,.28,.4][i]);
    tag(s,x,235,310,98,46,on?[gold,mint,cyan][i]:navy,on?ink:white);
    if(i<2)letter('→',x+190,235,36,cream);
  });
  card(540,601,1168,452,38,night);
  tag('pay = 96',540,449,314,76,41,mint,ink,mono);
  const p=slide(t,lock,15);
  // Reserve one monospace cell per clamp so the expression stays aligned.
  letter('pay - 16',347,585,86,white,mono);
  letter('* 0.8',821,585,86,cyan,mono);
  if(p)for(const k of [-1,1]){
    g.save();glow(gold,14);
    punch(347+k*236,585-(1-p)*79,p,()=>letter(k<0?'(':')',0,0,104,gold,mono));
    g.restore();
  }
  if(t<lock){
    letter('先算 16 * 0.8 → 12.8',540,731,53,orange);
    sheen((t-at(7,.5))/35,821,585,283,85,14);
  }else{
    reveal(t,lock+14,731,()=>letter('80 × 0.8',-232,0,78,cream,mono));
    reveal(t,success,731,()=>letter('→ 64.0 ✓',221,0,92,mint,heavy,432));
    burst(t,success,761,731,198,101,gold);
  }
  banner(t,lock,922,'括号 () 锁定先算',gold,ink,645);
}
const script=[
  '# 购物打包结算单','items = 17','price = 6','bags = items // 5',
  'loose = items % 5','pay = items * price','pay -= bags * 2','pay = (pay - 16) * 0.8'
];
function capstone(t){
  card(540,396,1168,514,38,night);
  const step=slide(t,at(8,.08),run-at(8,.08))*7;
  box(540,190+step*59,1110,56,12,navy);
  script.forEach((line,i)=>{
    const y=190+59*i;
    letter('0'+(i+1),65,y,30,i===Math.round(step)?gold:cyan,mono);
    g.save();g.textAlign='left';
    letter(line,151,y,46,i===0?mint:i===7?gold:white,mono,917,0);
    g.restore();
  });
  reveal(t,at(8,.29),772,()=>{
    panel(0,1168,168,cream);
    tag('24H 便利店电子结算卡',0,-41,512,60,35,navy,cream);
    ['整袋: 3','零散: 2','实付: 64.0'].forEach((s,i)=>{
      punch([-378,-46,333][i],35,pop(t,[at(8,.34),at(8,.47),run][i]),()=>{
        letter(s,0,0,55,i===2?navy:ink);
      });
    });
    sheen((t-run)/36,0,0,1158,157,32);
  });
  reveal(t,run+6,938,()=>{
    panel(0,1168,92,night,27);
    letter('→ 3  2  |  实付: 64.0',0,0,54,mint,mono);
  });
  confetti(t,run);
}
function confetti(t,start){
  for(let i=0;i<24;i++){
    const p=ramp(t,start+i%5,38+i%8);
    if(!p||p===1)continue;
    const side=i%2?1:-1,dx=40+i*73%84,dy=170+i*97%315;
    local(540+side*(465+dx*4*p*(1-p)),834-dy*4*p*(1-p),side*510*p,1-p*p,1-p*p,()=>{
      const c=[gold,red,cyan,white,navy,mint,ink][i%7];
      if(i%4<2)path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',c);
      else box(0,0,12,29,2,c);
    });
  }
}

function summary(t){
  const mid=at(11),p=slide(t,mid,16);
  if(p<1)local(540,441-640*p,0,1,1,()=>{
    g.globalAlpha=1-p;
    panel(0,1168,602,navy);
    letter('第 02 课（下）核心语法汇总',-189,-246,46,cream,heavy,585);
    tag('截图保存',422,-246,194,72,38,cream,ink);
    const rows=[
      [cyan,'+ - * /','四则运算，/ 真除法必出小数 float'],
      [gold,'报错边界','"7" + 3 报 TypeError，除 0 报 ZeroDivisionError'],
      [mint,'//  %  **','// 取整数商，% 取余数，** 算乘方'],
      [cyan,'+=  -=  *=','复合赋值简写，更新原变量标签'],
      [gold,'圆括号 ()','遵循先乘除后加减，用 () 锁定优先计算']
    ];
    rows.forEach(([color,line,desc],i)=>{
      const a=recap[i];
      if(t<a)return;
      g.save();g.globalAlpha*=slide(t,a,10);
      local((i%2?1:-1)*32*(1-pop(t,a)),-150+98*i,0,1,1,()=>{
        box(0,0,1102,89,23,night,4,color);
        punch(-481,0,pop(t,a+3),()=>tag('0'+(i+1),0,0,91,61,36,color,ink));
        letter(line,-281,0,36,color,mono,232);
        letter(desc,190,0,32,cream,heavy,685);
        sheen((t-a-11)/24,0,0,1102,89,23);
      });
      g.restore();
    });
  });

  // Both edges interpolate with the same easing, leaving space for shadows.
  reveal(t,at(10),872-558*p,()=>{
    panel(0,1168,202+122*p,white);
    const head=-60-40*p,foot=57+42*p;
    tag('评论区检验题',0,head,312,56+12*p,35+5*p,red,white);
    path(`M181 ${head}h59m-19 -18l19 18 -19 18`,red,10);
    letter('20 瓶水每 6 瓶一提',0,-2,37+17*p);
    letter('20 // 6 = ?     20 % 6 = ?',0,foot,49+14*p,ink,mono,1080);
    sheen((t-at(10,.8))/26,0,foot,990,60,10);
  });
  if(!p)return;
  const age=t-mid;
  punch(540,1000-245*p,p,()=>{
    box(0,0,1196,462,44,ink);
    g.save();glow('#ffe79f',26*p);box(0,0,1174,440,36,night,7,gold);g.restore();
    tag('免费在线互动教程 · 边玩边学',0,-151,568,66,36,mint,ink);
    for(const k of [-1,1]){
      sparkle(k*336,-152,26+5*bump(age,10,24),gold);
      sparkle(k*385,-173,12,white);
    }
    g.save();glow(cyan,19*p);box(0,-28,1088,124,31,navy,5,cyan);g.restore();
    letter(tutorialUrl,0,-28,54,'#79e5ff',mono,1040);
    sheen((age-8)/40,0,-28,1088,124,31);
    ['3D 知识城','在线敲代码','免费零门槛'].forEach((label,i)=>
      tag(label,(i-1)*300,97,259,64,33,gold,ink));
    letter('浏览器直接打开 · 跟着顺顺动手实战',0,174,31,cream);
  });
}

// Rebuild both layers of each wipe, even on a backwards seek.
const shots=[
  [0,0,emerald,coverIntro,0],
  [at(1),10,emerald,puzzle,1],
  [at(2),11,cream,divmod,1,'split'],
  [at(3),10,navy,power,2],
  [at(4),10,night,compound,3],
  [at(6),0,red,warning,4,'slam'],
  [at(7),10,navy,recovery,4],
  [at(8),10,emerald,capstone,5],
  [at(9),10,emerald,summary,6]
];
function render(sec){
  const t=Math.max(0,Math.min(VO.totalFrames-1,Math.round(sec*fps)));
  g.lineJoin=g.lineCap='round';g.textAlign='center';
  for(const [i,[start,duration,color,draw,act,kind]] of shots.entries()){
    const next=shots[i+1];
    if(t<start||next&&t>=next[0]+next[1])continue;
    g.save();
    if(t<start+duration){
      const p=slide(t,start,duration);
      g.beginPath();
      if(kind==='split')g.rect(670*(1-p),0,1920*p,1080);
      else g.rect(1920*(1-p),0,1920,1080);
      g.clip();
    }

    drawBackdrop(t,color);
    if(act){
      g.save();
      g.beginPath();g.rect(72,128,1196,872);g.clip();
      g.translate(130,0);draw(t);
      g.restore();
    }else draw(t);
    g.restore();
  }
  if(t>=at(1)){
    const [,,,,act]=shots.findLast(([start])=>t>=start);
    header(act);
    dock(t,subtitles.find(s=>t>=Math.round(s.t0*fps)&&t<Math.round(s.t1*fps)));
  }
}
window.render=render;
const clean=true;
const audio=new Audio();
let raf;
window.__seek=sec=>{
  cancelAnimationFrame(raf);
  audio.pause();
  if(!clean)audio.currentTime=sec;
  render(sec);
};
window.__ready=Promise.all([document.fonts.ready,...Object.values(sprites).map(img=>img.decode())]).then(()=>{
  window.checkSubtitles();
  render(0);
  if(clean)return;
  audio.src='assets/mix.mp3';audio.loop=true;
  function paint(){
    render(audio.currentTime);
    if(!audio.paused)raf=requestAnimationFrame(paint);
  }
  audio.onplay=()=>{cancelAnimationFrame(raf);paint()};
  const play=()=>audio.play().catch(()=>{});
  const toggle=()=>audio.paused?play():audio.pause();
  canvas.onclick=toggle;
  window.onkeydown=e=>{
    if(e.code==='KeyR'){window.__seek(0);play()}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
  };
  play();
});
