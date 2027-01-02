'use strict';
const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
const ink='#111d2b', navy='#152c4e', terracotta='#e85d3f', night='#0e1b2a', gold='#ffbe3b', cream='#fff6e3',
      cyan='#38bdf8', mint='#34d399', green='#0fa97f', red='#e63946', white='#fff';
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
function ticks(x,y,r,c,t){
  for(let side of [-1,1]) for(let i=-1;i<=1;i++){
    local(x,y,side*i*26,1,1,()=>box(side*(r+9*sin(t+i)),0,i?48:68,19,10,c));
  }
}
function path(d,color,width=0){
  const p=new Path2D(d);
  if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
  else {g.fillStyle=color;g.fill(p)}
}
function hangingTag(label,x,y,w,h,bg,fg,angle,reach=0){
  local(x,y,angle,1,1,()=>{
    const a=w/2,b=h/2;
    const loop='M0 0 C-75 30 -46 114 16 91 Q61 67 0 0';
    local(-a+38,0,0,1,1,()=>{
      const cord=reach?`M0 0 C-30 120 ${reach} 196 ${reach} 114 Q${reach} 68 0 0`:loop;
      path(cord,ink,16);path(cord,cream,7);
    });
    const d=`M${-a} 0 L${34-a} ${-b} H${a-14} Q${a} ${-b} ${a} ${14-b} V${b-14} Q${a} ${b} ${a-14} ${b} H${34-a}Z`;
    path(d,bg);path(d,ink,10);
    dot(38-a,0,16,ink);dot(38-a,0,8,cream);
    letter(label,26,0,h*.52,fg,mono,w-90);
  });
}
function coin(value,x,y,r){
  dot(x,y,r,ink);dot(x,y,r-10,gold);
  box(x,y,(r-22)*2,(r-22)*2,r,'#ffda62',5,'#ff922f');
  letter('¥'+value,x,y,r*.78,ink,heavy,r*1.54);
}

const {fps,chunks,subtitles}=window.VO;
window.DUR=VO.dur;
window.TOTAL_FRAMES=VO.totalFrames;
function f(cid,frac=0){
  const c=chunks[cid];
  return Math.round((c.t0+c.dur*frac)*fps);
}
const at=(n,p=0)=>f('c'+String(n).padStart(2,'0'),p);
const tutorialURL='https://see-python.pages.dev/';
const qa=[[0,15],[1,.55],[2,.85],[3,.53],[3,.92],[4,.35],[5,.43],[5,.88],
  [6,.57],[6,.9],[7,.68],[8,.93],[9,.57],[9,.89],
  [10,.95],[11,.86],[12,.85],[13,.82],[14,.36],[14,.86],[15,.94],
  [16,.9],[17,.55],[18,.65]];
window.QA_TIMES=qa.map(([n,p],i)=>['qa'+String(i+1).padStart(2,'0'),(n?at(n,p):p)/fps]);

const cues=[];
function hit(frame,suara,db=-19,nada=0,ulang=1,jarak=.07){
  cues.push({frame,suara,db,nada,ulang,jarak});
}
hit(2,'pop');
for(const n of [1,2,4,5,6,7,9,10,13,14,15,16,18]) hit(at(n),'whoosh');
for(const [n,p] of [[1,0],[2,.55],[3,0],[4,.1],[6,.12],[7,.5],[9,.72],[11,0],[17,.08]])
  hit(at(n,p),'pop',-19,n===9?-3:1);
for(const [n,p] of [[3,.24],[3,.46],[5,.14],[6,.48],[10,.36],[10,.76],[12,0],[14,0]])
  hit(at(n,p),'tik',-23,2,5);
for(const [n,p] of [[6,.76],[14,.6]]){
  hit(at(n,p),'glitch',-15);
  hit(at(n,p)+2,'pegas',-18,-4);
}
for(const [n,p] of [[3,.8],[5,.6],[8,.86],[12,.64],[13,.56],[15,.85],[17,.08]])
  hit(at(n,p),'ding',-17);
hit(at(3,.62),'desir');
hit(at(3,.66),'plop');
hit(at(5,.3),'plop',-17,3);
hit(at(8,.08),'ketuk',-22,1,5,.1);
for(const t of [at(9,.44),at(13,.14),at(13,.45)]) hit(t,'karet');
for(const p of [.35,.64]){
  hit(at(11,p),'desir');
  hit(at(11,p)+12,'plop',-18,4);
}
hit(at(13,.56)+4,'kaca',-20,5);
hit(at(15,.72)+8,'plop',-17,3);
hit(at(16),'swell',-21);
hit(at(18)+6,'ding',-17);
hit(at(18)+6,'kaca',-20,5);
const recap=[.16,.44,.7].map(p=>at(16,p));
recap.forEach((t,i)=>hit(t,'ketuk',-21,i));
window.SFX_CUES=cues.sort((a,b)=>a.frame-b.frame);

// Frame-derived phases keep every effect deterministic on seeks.
const bounce=gsap.parseEase('bounce.out'), spring=gsap.parseEase('elastic.out(1,.46)');
function glow(c,r=14){g.shadowColor=c;g.shadowBlur=r}
// Ch01 from scratch/styles_18.html. Build the artwork once per renderer.
function bakeryLayer(w,h,paint){
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  const ctx=layer.getContext('2d');
  ctx.lineCap=ctx.lineJoin='round';
  paint(ctx);
  return layer;
}
function brickPattern(tone){
  const tile=bakeryLayer(180,144,ctx=>{
    ctx.strokeStyle=tone;
    // Include adjacent courses so strokes straddling the repeat edges stay whole.
    ctx.lineWidth=4;
    ctx.stroke(new Path2D('M0 0H180 M0 72H180 M0 144H180 M0 0V72 M180 0V72 M90 72V144'));
    ctx.lineWidth=2;
    ctx.stroke(new Path2D('M0 72L90 0L180 72L90 144Z'));
  });
  return g.createPattern(tile,'repeat');
}
const navyBricks=brickPattern(navy), creamBricks=brickPattern(cream);
const scallop=new Path2D('M0 0H90V10A45 44 0 0 1 0 10Z');

function bakeryShop(ctx,tone,cutouts,baseWidth=832){
  function block(x,y,w,h,r=0,accent=null){
    ctx.globalCompositeOperation=cutouts&&accent?'destination-out':'source-over';
    ctx.fillStyle=accent||tone;
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function line(d){
    ctx.globalCompositeOperation='source-over';
    ctx.strokeStyle=tone;ctx.lineWidth=6;ctx.stroke(new Path2D(d));
  }
  block(598,14,48,60);block(590,9,64,14);
  block(188,62,524,138);block(170,50,560,25,8);
  for(let i=0;i<12;i++)block(174+i*46,62,46,48,[0,0,20,20],i%2?gold:white);
  for(const x of [240,528])block(x,120,132,80,[66,66,0,0],cream);
  block(404,116,92,84,0,gold);
  line('M306 120V200 M594 120V200 M450 116V200');
  block(364,7,172,52,26);block(376,16,148,34,17,gold);
  line('M410 16l14 15 M440 16l14 15 M470 16l14 15');
  block(450-baseWidth/2,198,baseWidth,6,3);
}
function skyline(tone){
  return bakeryLayer(1080,315,ctx=>{
    ctx.save();ctx.translate(90,2);bakeryShop(ctx,tone,true);ctx.restore();
    ctx.fillStyle=tone;ctx.fillRect(0,202,1080,113);
  });
}
const darkShop=skyline(navy), lightShop=skyline(cream);
const crest=bakeryLayer(900,240,ctx=>{
  for(const [r,c] of [[118,terracotta],[105,cream]]){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(450,120,r,0,2*PI);ctx.fill();
  }
  const star=new Path2D('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1');
  for(const [x,y,r,c] of [[88,91,32,gold],[780,50,24,gold],[829,112,14,navy]]){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.fillStyle=c;ctx.fill(star);ctx.restore();
  }
  ctx.translate(0,15);bakeryShop(ctx,navy,false);
});
const city='CITY 01 · 面包店'
function star(x,y,r,c=gold){
  punch(x,y,r,()=>path('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',c))
}
function facade(x,w,bg,pattern,alpha,trim,opacity,height){
  g.save()
  g.translate(x,0)
  g.fillStyle=bg; g.fillRect(0,0,w,1080)
  g.globalAlpha=alpha;g.fillStyle=pattern;g.fillRect(0,0,w,1080)
  g.globalAlpha=opacity;g.fillStyle=trim
  const n=Math.round(w/90)
  g.scale(w/n/90,height/54)
  for(let i=0;i<n;i++){g.fill(scallop);g.translate(90,0)}
  g.restore()
}

function drawBackdrop(t,color){
  const dark=color===night||color===navy;
  if(color===cream){
    facade(0,670,cream,navyBricks,.08,navy,.13,42);
    facade(670,620,green,creamBricks,.095,cream,.18,42);
    facade(1290,630,navy,creamBricks,0,terracotta,1,40);
    g.save();glow(mint,20);box(670,540,10,1080,0,mint);
    box(670,t*4%1400-160,4,264,2,white);g.restore();
  }else if(color===red){
    box(960,540,1920,1080,0,red);
    g.save();g.globalAlpha=.16;
    for(const y of [134,970])for(let x=t*3%64-64;x<1920;x+=64)
      path('M'+x+' '+y+'h32l24 24h-32Z',ink);
    g.restore();
  }else if(dark)facade(0,1920,color,creamBricks,.055,terracotta,1,40);
  else facade(0,1920,gold,navyBricks,.10,navy,.14,42);
  g.save();g.globalAlpha=dark?.08:color===gold?.16:.07;
  for(let x=0;x<1920;x+=960)g.drawImage(dark?lightShop:darkShop,x,800,960,280);
  g.restore();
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
function panel(y,w,h,color,r=38){
  box(0,y+10,w,h,r,ink);
  box(0,y,w,h,r,color,10);
}
function reveal(t,start,y,draw){
  if(t<start)return;
  local(670,y,0,slide(t,start,9),pop(t,start),draw);
}
function flap(t,mid,x,y,w,h,draw){
  const z=Math.abs(2*slide(t,mid-7,14)-1);
  local(x,y,0,1,z,draw);
  if(z<1){
    g.save();g.globalAlpha=.6*(1-z);
    box(x,y,w,6+h*(1-z)*.09,3,ink);
    box(x,y-3,w,2,1,white);g.restore();
  }
}
// Reserve the finished line so the caret moves without recentering earlier glyphs.
function code(line,y,size,shown=line.length,focus='',max=1040){
  const parts=line.match(/"[^"]*"|[a-zA-Z]+|\d+|./gu);
  g.font='900 '+size+'px '+mono;
  const widths=parts.map(p=>g.measureText(p).width);
  const width=widths.reduce((a,b)=>a+b,0);
  let x=-width/2;
  punch(0,y,Math.min(1,max/width),()=>{
    g.textAlign='left';
    for(const [i,p] of parts.entries()){
      if(shown<=0)break;
      g.fillStyle=({print:mint,name:cyan,price:gold,'=':gold,pric:cream})[p]||
        (/^[“”（）]/.test(p)?red:p===focus?mint:/^\d/.test(p)?gold:p[0]==='"'?cyan:white);
      const s=p.slice(0,shown);
      g.fillText(s,x,size*.31);
      x+=s===p?widths[i]:g.measureText(s).width;
      shown-=p.length;
    }
    if(x<width/2-.1){glow(mint);box(x+3,0,6,size,2,mint)}
  });
}
function typeLine(t,start,end,line,y,size,prefix=0){
  code(line,y,size,prefix+Math.floor((line.length-prefix)*ramp(t,start,end-start)));
}
const bad='print（“菠萝包”）', good='print("菠萝包", 10)', typo='print(pric)';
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
      dot(-37,35,17,ink);dot(-37,35,14,ending?green:gold)
      if(ending)path('M-44 35l5 5 10 -11',white,4)
      else star(-37,35,12,ink)
    }
    if(ending&&!dad)for(const side of [-1,1])star(side*45,-35,12)
  })
}
function coverIntro(t){
  drawBackdrop(t,gold)
  tag('看见 Python · 知识城',291,148,390,74,36,ink,cream)
  tag('STAGE 1 · 入门基础',690,148,366,74,33,cream,ink)
  box(331,295,470,122,61,ink)
  box(331,295,454,106,53,ink,4,gold)
  letter('第 01 课（上）',343,295,60,gold)
  tag(city,786,295,390,90,40,terracotta,white)
  g.save();g.textAlign='left'
  letter('初识 Python：输出与变量',96,445,76,ink,heavy,924,.044)
  g.restore()
  tag('print() 逐行输出 · 英文符号避坑 · 变量贴标签',491,566,790,76,30,navy,cream)
  box(555,750,912,146,73,cream,6)
  face('shunshun_cheer',176,750,54,false,true)
  face('dad_approve',299,750,54)
  letter('顺顺 & 顺顺爸 · 双人互动零基础学 Python',682,750,32,ink,heavy,592)
  box(555,945,918,100,50,ink)
  box(555,945,902,84,42,ink,3,gold)
  tag('在线互动教程',231,945,220,62,29,gold,ink)
  letter(tutorialURL,666,945,35,cyan,mono,614)
  card(1450,553,738,824,46,cream,10)
  dot(1450,345,177,terracotta);dot(1450,345,158,cream)
  for(const [x,y,r,c] of [[1195,305,39,gold],[1250,241,15,navy],[1702,260,29,gold],[1744,324,17,navy]])star(x,y,r*(1+.16*sin(t/6+x)),c)
  punch(1450,318,1.07,()=>{g.translate(-450,0);bakeryShop(g,navy,false,586)})
  box(1450,694,646,204,30,night)
  box(1159,694,5,128,3,terracotta)
  for(const [i,s] of ['name = "菠萝包"','print("标题:", name, 10)'].entries()){
    g.font='900 37px '+mono
    punch(1190+g.measureText(s).width/2,661+i*66,1,()=>code(s,0,37))
  }
  tag('零基础入门 · 18 站 3D 知识城',1450,878,588,84,36,gold,ink)

  sheen(ramp(t,8,26),331,295,454,106,53);
  sheen(ramp(t,13,34),1450,694,646,204,30);
}
function header(t,act,color){
  const w=act===6?592:540;
  box(76+w/2,79,w,61,31,ink,3,gold);
  letter('第 01 课（上） · '+VO.acts[act-1].chapter,80+w/2,79,29,cream,heavy,w-32);
  tag(city,1060,79,272,58,28,color===gold?terracotta:gold,color===gold?white:ink);
  g.save();
  if(t>=at(18))glow(gold,19+7*sin(t/9));
  box(1532,79,624,57,29,ink,3,t>=at(18)?'#ffe79f':gold);
  g.restore();
  letter('在线互动教程 |',1327,79,24,gold);
  letter(tutorialURL,1626,79,23,cream,mono);
}
function terminal(y,lit){
  punch(670,y,1,()=>{
    panel(0,1060,374,night,54);
    box(0,-108,980,5,2,navy);
    [lit,cream,cyan].forEach((c,i)=>dot(-446+42*i,-151,12,c));
    letter('SEEPYTHON  /  OUTPUT',306,-151,23,cream,mono);
  });
}
function standby(t){
  punch(670,202,.84+.16*pop(t,at(1)),()=>{
    panel(0,748,86,navy);
    letter('零基础学 PYTHON · 第 01 课（上）',0,0,49,cream,heavy,700);
  },-2);
  box(670,361,704,140,34,cream,8);
  g.drawImage(crest,430,297,480,128);
  const blink=t%30<16;
  terminal(754,blink?red:navy);
  const scan=650+t*2%258;
  g.save();g.globalAlpha=.32;glow(mint);box(670,scan,754,3,1,mint);g.restore();
  letter('待机中 · 等待第一行指令',670,790,64,cream);
  if(blink)box(670,886,52,13,2,mint);
  local(670,491,0,1,.55,()=>ticks(0,0,115,ink,t/6));
  letter('?',670,491+6*sin(t/6),85);
  for(let i=0;i<6;i++){
    const a=t*.016+i*PI/3;
    // Follow the outside of the rounded terminal, leaving the header clear.
    const edge=v=>Math.sign(v)*Math.abs(v)**.32;
    // Round the orbit out near the corners and allow for the panel shadow.
    const x=edge(cos(a)),y=edge(sin(a)),z=(x**36+y**36)**(-1/36);
    if(y>0||Math.abs(x)>.32)letter('?',670+566*x*z,754+(y<0?214:232)*y*z,23+i,ink,mono);
  }
}
function command(t){
  const land=at(2)+12,pill=at(2,.34);
  local(670,300,0,1.12*slide(t,at(2),12)-.12*slide(t,land,7),1,()=>letter('print',0,0,184,mint,mono));
  burst(t,land,670,300,389,180,cyan,16);
  reveal(t,pill,510,()=>{
    tag('= 打印 / 输出',0,0,554,108,62,gold,ink);
    sheen((t-pill)%(fps*3)/26,0,0,554,108,54);
  });
  reveal(t,at(2,.55),701,()=>tag('[ 命令名 print ]',0,0,850,138,66,white,navy));
  reveal(t,at(3),888,()=>{
    const open=at(3)+9,d=66+26*pop(t,open,19);
    box(0,0,850,138,69,cyan);
    letter('[ 英文小括号',-180,0,57);
    letter(']',360,0,65);
    for(const k of [-1,1])letter(k<0?'(':')',152+k*d,0,72,ink,mono);
    g.save();g.globalAlpha=slide(t,open+6,7)*(1-slide(t,open+64,12));
    glow('#78ffff',24);box(152,0,142,55,14,'#78ffff');g.shadowBlur=0;
    letter('内容放这里',152,0,25);g.restore();
  });
}
function runPrint(t){
  const expand=slide(t,at(3,.46),12),run=at(3,.62);
  reveal(t,at(3,.24),327,()=>{
    panel(0,1060,164+132*expand,night);
    typeLine(t,at(3,.24),at(3,.44),'print("欢迎光临")',-62*expand,74);
    if(expand)local(0,64,0,1,expand,()=>typeLine(t,at(3,.46),at(3,.58),'print(10)',0,76));
  });
  terminal(777,t<run?red:mint);
  for(const [i,label] of ['① 欢迎光临','② 10'].entries()){
    const start=at(3,i?.8:.66),a=i?start-27:run,y=i?391:265;
    if(t>=a&&t<start){
      g.save();glow(gold,20);
      if(t<start-8){
        const x=230+880*ramp(t,a,start-8-a);
        box(x,y,12,103,6,gold);box(x,y,4,95,2,white);
      }else for(let k=-1;k<=1;k++){
        const dy=(680-y)*ramp(t,start-8+Math.abs(k),7);
        box(1110+19*k,y+dy,7,48,4,gold);dot(1110+19*k,y+dy+24,5,white);
      }
      g.restore();
    }
    punch(670,750+125*i,pop(t,start),()=>{
      letter(label,0,0,i?92:78,i?gold:cream);
      local(0,0,0,1,.30,()=>ticks(0,0,i?208:314,mint,t/6));
    });
  }
}
function lone(t){
  tag('第 2 行输出',670,205,363,84,44,navy,cream);
  local(670,521,t*.65,1,1,()=>{
    g.setLineDash([32,19]);g.strokeStyle=cyan;g.lineWidth=5;
    g.beginPath();g.arc(0,0,225,0,2*PI);g.stroke();
    glow(gold);dot(225,0,10,gold);dot(-225,0,7,mint);
  });
  letter('10',670,521,290,gold,mono);
  punch(670,879+11*sin(t/7),pop(t,at(4,.1)),()=>{
    path('M-42 -68 L0 -114 L42 -68Z',white);
    tag('? 代表什么',0,0,560,154,83,white,navy);
  });
}
function comma(t){
  const start=at(5,.36),land=start+9,spread=spring(ramp(t,land-3,26));
  reveal(t,at(5,.14),245,()=>{
    panel(0,1080,152,night);typeLine(t,at(5,.14),at(5,.34),good,0,86);
  });
  for(const i of [0,1]){
    const x=670+(i?1:-1)*(230+75*spread);
    tag(i?'10':'"菠萝包"',x,474,404,144,i?94:66,i?gold:cyan,ink,mono);
  }
  if(t>=start)punch(670,366+108*bounce(ramp(t,start,25)),slide(t,start,6),()=>letter(',',0,0,156,gold,mono));
  reveal(t,land,647,()=>tag('英文逗号 · 自动补空格',0,0,640,94,49,mint,ink));
  reveal(t,at(5,.6),835,()=>{
    panel(0,978,202,cream);
    letter('→ 菠萝包',-104,-29,84);
    letter('10',212,-29,88,ink,mono);
    g.save();g.shadowColor=gold;g.shadowBlur=15+7*sin(t/5);
    box(115,10,45,8,4,gold);g.restore();
    letter('[空格]',115,51,30,navy);
    tag('一眼看懂',0,101,300,76,44,mint,ink);
    sheen((t-at(5,.6)-8)/24,0,0,978,202,38);
  });
}



function syntax(t){
  const start=at(6,.48);
  for(const i of [0,1]){
    punch(386+568*i,370,pop(t,at(6,i?.12:0)),()=>{
      tag(i?'10':'"菠萝包"',0,0,490,206,i?130:94,i?gold:cyan,ink,mono);
    });
  }
  if(t<start)letter('?',670,730+9*sin(t/9),180,cream);
  else local(670,730+122*(1-slide(t,start,12)),0,1,pop(t,start),()=>{
    box(0,0,1080,228,42,navy,10,red);
    typeLine(t,start,at(6,.72),bad,0,99);
  });
}
function errorStamp(t,isSyntax){
  const start=isSyntax?at(6,.76):at(14,.6),age=t-start;
  const title=isSyntax?'SyntaxError':'NameError';
  letter(isSyntax?bad:typo,670,289,92,white,mono,1050);
  punch(670,550,1+.05*(1-slide(age,0,6)),()=>{
    letter(title,0,13,160,ink,heavy,1060,.04);
    letter(title,0,0,160,white,heavy,1060,.04);
    if(age<(isSyntax?4:3))for(let i=0;i<5;i++){
      const dx=(i+age)%2?14:-14;
      g.save();g.beginPath();g.rect(-570,-100+i*40,1140,30);g.clip();
      for(const [x,c] of [[dx,'#00ffff'],[-dx,'#ff003c'],[dx*.4,white]])
        letter(title,x,0,160,c,heavy,1060,.04);
      g.restore();
    }
  },-6);
  reveal(t,start+5,838,()=>tag(isSyntax?'中文全角符号 · 电脑读不懂':'名称错误 · 找不到这个标签',0,0,1020,136,57,ink,cream));
}
function rules(t){
  const first=t<at(7,.5), start=at(8,.08), rise=slide(t,start,14);
  local(670,208,0,1,1,()=>{
    box(0,0,1162,138,69,night);
    code(good,0,74,good.length,first?'"菠萝包"':'10');
  });
  for(const i of [0,1]){
    punch(386+568*i,605-156*rise,1,()=>{
      if(i)box(0,0,520,288,43,cream,10);
      else{
        const points=[];
        for(const k of [-1,1])for(let j=0;j<=28;j++)points.push([k*(266-j*19),k*(j%2?135:150)]);
        const d='M'+points.join(' L')+'Z';
        path(d,navy);path(d,ink,10);
      }
      if(i){
        const a=at(7,.62),p=ramp(t,a,at(7,.84)-a);
        punch(0,-48,1+.17*bump(p,0,.28),()=>letter('10',0,0,127,ink,mono));
        sheen(p,0,-48,182,130,15);
      }else{
        const a=at(7,.14),p=ramp(t,a,at(7,.42)-a);
        letter('文字',0,-48,98,cream,mono);
        for(const k of [-1,1]){
          const u=1-spring(ramp(p,.44,.56));
          g.save();g.globalAlpha=slide(p,0,.38);
          punch(k*(137+76*u),-48-54*u,1,()=>{
            letter('"',0,0,95,cyan,mono);
          },k*40*u);
          g.restore();
        }
      }
      letter(i?'数字直接写 · 不用引号':'必须英文引号 · 原样文本',0,65,36,i?navy:gold,heavy,484);
    });
  }
  for(const i of [0,1]){
    reveal(t,start+i*4,666+127*i,()=>{
      const c=i?mint:red;
      box(0,0,1162,110,28,night);
      tag(i?'英文半角':'中文全角',-402,0,288,72,39,c,i?ink:white);
      Array.from(i?'("")':'（“”）').forEach((v,k)=>{
        const press=start+14+k*6,warning=bump(t,start+8,15);
        const y=i?10*bump(t,press,9):0;
        const x=-135+k*142+(i?0:6*sin(t*2)*warning);
        box(x,6,106,78,14,i?green:'#94243b');
        box(x,y-4,106,78,14,cream);
        letter(v,x+(i?0:[-13,0,0,13][k]),y-3,54,ink,mono);
        if(i)burst(t,press+4,x,-45,38,28,cyan,6);
      });
      letter(i?'✓':'×',476,0,68,c);
    });
  }
  const wipe=slide(t,at(8,.86),14);
  if(wipe){
    g.save();g.beginPath();g.rect(84,864,1172*wipe,132);g.clip();
    tag(good+'  →  菠萝包 10 ✓',670,930,1154,120,51,mint,ink,mono);
    g.restore();
  }
}

// Both props use the same data. The paper feeds behind a fixed slot.
function sign(changed){
  box(0,0,398,256,32,'#884731',10);
  box(0,0,360,218,18,navy,6);
  box(0,-122,130,48,13,gold,7);
  for(const k of [-1,1])dot(k*44,-122,6,ink);
  letter('标题:',0,-51,39,gold);
  letter(changed?'甜甜圈 8':'菠萝包 10',0,33,62,cream,heavy,326);
}
function receipt(changed,feed=1){
  g.save();g.beginPath();g.rect(-205,-144,410,346);g.clip();
  g.translate(0,-334*(1-feed));
  let edge='M-186 -158 H186 V144';
  for(let i=0;i<24;i++)edge+=' L'+(186-15.5*(i+1))+' '+(i%2?144:161);
  path(edge+'Z',white);path(edge+'Z',ink,9);
  letter('SEEPYTHON · 小票',0,-89,30,ink,mono);
  for(let x=-146;x<=146;x+=24)box(x,-51,13,4,1,ink);
  letter(changed?'甜甜圈 .... 8':'菠萝包 .... 10',0,0,41,ink,mono,320);
  for(let x=-142,i=0;x<142;i++){
    const w=[3,8,4,2,6,9,3][i%7];
    box(x,87,w,54-i%3*4,0,ink);x+=w+4;
  }
  g.restore();
  box(0,-149,406,32,14,ink);
  box(0,-154,362,6,3,'#526782');
}

function boards(t){
  const edit=at(9,.44),mid=at(9,.66),stamp=at(9,.72),age=t-stamp;
  g.save();
  if(age>=0&&age<5)g.translate(5*cos(age*PI),4*sin(age*2));
  for(const i of [0,1]){
    punch(670,214+i*133,1,()=>{
      box(0,0,1150,116,32,night,8);
      const prefix='print("'+(i?'小票':'标题')+':", ';
      if(!i&&t>=edit)typeLine(t,edit,mid,prefix+'"甜甜圈", 8)',0,60,prefix.length);
      else code(prefix+'"菠萝包", 10)',0,60);
    });
  }
  punch(386,633,1.16,()=>flap(t,mid,0,0,398,256,()=>sign(t>=mid)));
  const feed=t<edit?1-slide(t,edit-9,9):slide(t,edit,fps*.5);
  punch(954,633,1.1,()=>receipt(false,feed));
  if(age>=0){
    const z=1.18-.28*slide(age,0,5)+.1*slide(age,5,6);
    burst(age,0,670,901,387,88,red,16);
    punch(670,901,z,()=>{
      box(0,0,470,110,16,cream,11,red);
      box(0,0,447,89,9,red);
      letter('两处不一致 !',0,0,60,white);
    },-3);
    punch(995,895,pop(t,stamp+7),()=>{dot(0,0,51,ink);letter('?',0,0,70,gold)});
  }
  g.restore();
}
function variable(t){
  const use=at(12),move=slide(t,use,19),run=at(12,.64);
  box(670,564,1192,868,42,'#101f32d9',4,'#2b435e');
  if(t<at(10,.36)){
    punch(386,586,1.2,()=>sign(true));
    punch(954,586,1.2,()=>receipt(false));
    tag('两处写死了品名和价格',670,257,750,97,50,gold,ink);
    return;
  }
  const top=248+70*(1-move);
  box(670,top,1140,190,30,navy);
  box(232,top,3,126,2,'#385174');
  for(const i of [0,1]){
    const y=top-38+i*76;
    letter('0'+(i+1),174,y,32,'#92a8bf',mono);
    punch(714,y,1,()=>{
      if(t<use)typeLine(t,at(10,i?.76:.36),at(10,i?.96:.65),i?'price = 10':'name = "菠萝包"',0,64);
      else typeLine(t,at(12,i?.28:0),at(12,i?.55:.26),'print("'+(i?'小票':'标题')+':", name, price)',0,55);
    });
  }
  if(t<at(11)){
    reveal(t,at(10,.36),685,()=>tag('变量',0,0,366,148,88,gold,ink));
    return;
  }
  if(t<use){
    const a=at(11),p=slide(t,a+24,21),shrink=slide(t,at(11,.35)-14,14);
    punch(670,574,1-shrink,()=>{
      g.save();glow(gold,28*bump(t,a,42));
      letter('=',-150*p,0,192,gold,mono);
      local(-55,0,0,p,1,()=>path('M0 -9H191V-37L247 0L191 37V9H0Z',gold));
      g.restore();
    });
    reveal(t,a,781,()=>{
      g.translate(0,-296*shrink);
      tag('= 不是数学相等，是贴标签',0,0,840,92,51,gold,ink);
    });
  }
  if(t>=use){
    const p=slide(t,run-24,24);
    for(const x of [386,954])for(const dest of [386,954]){
      if(!p)continue;
      const c=x===386?cyan:gold,end=dest+(x===386?-110:110);
      g.save();g.setLineDash([20,14]);g.lineDashOffset=-t*5;
      glow(c,12);
      path('M'+x+' 580 L'+(x+(end-x)*p)+' '+(580+123*p),c,7);
      const q=((t-run+24+(dest===386?0:9))%25)/25*p;
      dot(x+(end-x)*q,580+123*q,11,c);dot(x+(end-x)*q,580+123*q,6,white);
      g.restore();
    }
    if(t>=run){
      punch(386,840,.92+.1*pop(t,run),()=>sign(false));
      punch(954,835,.89,()=>receipt(false,slide(t,run,15)));
    }
  }
  for(const i of [0,1]){
    const start=at(11,i?.64:.35),p=ramp(t,start,12),side=i?1:-1;
    const x=386+i*568,y=678-271*move,z=.95-.14*move;
    const twang=sin((t-start-12)*.8)*bump(t,start+12,15);
    punch(x-side*220*(1-p),y-170*p*(1-p)+8*twang,z*pop(t,start,10),()=>{
      hangingTag(i?'price':'name',0,0,296,100,i?gold:cyan,ink,side*(5+24*(1-p)+6*twang),104+24*twang);
    });
    punch(x,y,z*pop(t,start-12),()=>{
      if(i)coin(10,0,168,99);
      else{box(0,168,404,133,24,cream,9);letter('"菠萝包"',0,168,71,ink,mono)}
    });
  }
}
function confetti(t,start){
  for(let i=0;i<24;i++){
    const p=ramp(t,start+i%5,38+i%8);
    if(!p||p===1)continue;
    const side=i%2?1:-1,dx=64+i*73%354,dy=180+i*97%314;
    local(670+side*dx*(2*p-p*p),912-dy*4*p*(1-p)+112*p,side*510*p,1-p*p,1-p*p,()=>{
      const c=[gold,red,cyan,white,navy,mint,ink][i%7];
      if(i%4<2)path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',c);
      else box(0,0,12,29,2,c);
    });
  }
}

function sync(t){
  const change=at(13,.14),price=at(13,.45),run=at(13,.56);
  for(const i of [0,1]){
    flap(t,i?price:change,386+568*i,218,532,126,()=>{
      panel(0,532,126,night);
      code(i?'price = '+(t<price?'10':'8'):'name = "'+(t<change?'菠萝包':'甜甜圈')+'"',0,54,99,'',484);
    });
  }
  tag('下方两行 · 一个字不动',670,355,625,84,45,gold,ink);
  punch(670,502,1,()=>{
    box(0,0,1110,166,32,navy,10);
    for(const i of [0,1])code('print("'+(i?'小票':'标题')+':", name, price)',-37+i*74,54);
  });
  const trigger=run+8;
  flap(t,trigger,386,757,398,256,()=>sign(t>=trigger));
  punch(954,757,.89,()=>receipt(t>=trigger,t<trigger?1-slide(t,run,8):slide(t,trigger,15)));
  if(t>=run){
    if(t<run+18){
      g.save();glow(mint,26);box(670,616+15*(t-run),15,100,7,mint);g.restore();
    }
    confetti(t,trigger);
    local(670,952,0,1,.22,()=>ticks(0,0,401,ink,t/6));
    reveal(t,run,952,()=>tag('一改全变 · 处处同步 ✓',0,0,678,72,43,night,gold));
  }
}
function miss(t){
  const a=at(14,.36),step=(at(14,.6)-a)/5;
  local(670,550,0,1,1,()=>{
    panel(0,1080,340,navy);
    typeLine(t,at(14,.14),a,typo,0,116);
    if(t<a)return;
    g.font='900 116px '+mono;
    const w=g.measureText('e').width;
    let pos=0;
    for(let i=0;i<4;i++)pos+=slide(t,a+i*step,step*.75);
    const x=w*(1+pos-.5*slide(pos,3,1));
    local(x,0,0,1,1,()=>{
      local(76,100,-34,1,1,()=>box(0,0,42,126,17,gold,10));
      g.beginPath();g.arc(0,0,77,0,2*PI);g.lineWidth=12;g.strokeStyle=cyan;g.stroke();
      if(pos===4){
        glow(gold);box(0,1,6,74,3,gold);
        g.beginPath();g.arc(0,0,90+6*sin(t),0,2*PI);g.lineWidth=4;g.strokeStyle=mint;g.stroke();
      }
    });
  });
}
function fix(t){
  const start=at(15,.72),run=at(15,.85);
  for(const [i,s] of ['price','pric','Price'].entries()){
    const j=at(15,[0,.06,.46][i]);
    if(t<j)continue;
    const dx=(i===1?1:-1)*110*(1-pop(t,j));
    g.save();g.globalAlpha=slide(t,j,10);
    punch(298+i*372+dx,233,1,()=>{
      box(0,0,326,134,25,i?red:mint,9);
      letter(s,-26,0,60,i?white:ink,mono,206);
      punch(115,0,pop(t,j+10,10),()=>letter(i?'×':'✓',0,0,55,i?white:ink));
    });
    g.restore();
  }
  tag('严格区分拼写与大小写',670,385,708,98,51,gold,ink);
  const fall=bounce(ramp(t,start,22));
  local(670,607,0,1,1,()=>{
    panel(0,1020,174,night);
    if(t<start){code(typo,0,88);return}
    g.font='900 88px '+mono;
    const w=g.measureText('e').width;
    [...'print(price)'].forEach((s,i)=>{
      g.save();if(i===10)glow(mint);
      g.fillStyle=i===10||i<5?mint:cream;
      g.fillText(s,(i-5.5)*w,27-(i===10?130*(1-fall):0));
      g.restore();
    });
    burst(t,start+8,4.5*w,0,115,110,mint);
  });
  reveal(t,run,841,()=>{
    letter('→ 8 ✓',-195,0,107,gold,mono);

    punch(145,-51-18*(1-pop(t,run+5)),pop(t,run+5),()=>{
      hangingTag('price',0,0,274,97,gold,ink,-6,193);
      sheen((t-run-15)/22,12,0,241,91,12);
    });
    coin(8,306,51,87);
  });
}

function summary(t){
  // Compact the recap for the quiz, then fold it away above the rising quiz.
  const q=slide(t,at(17)-14,14),p=slide(t,at(18),16);
  const h=820-336*q;
  if(p<1)local(670,153-26*p+h*(1-p)/2,0,1,(1-p)*(.96+.04*pop(t,at(16))),()=>{
    panel(0,1160,h,navy);
    const top=-h/2;
    letter('第 01 课（上）核心语法汇总',-120,top+56,44,cream);
    tag('截图保存',425,top+56,204,66,36,cream,ink);
    const rows=[
      [cyan,'print("文字", 10)','逐行输出，英文逗号自动补空格'],
      [gold,'"文字" vs 10','英文引号、数字裸写、全半角（避 SyntaxError）'],
      [mint,'name = "甜甜圈"','= 贴标签一改全变，区分大小写（避 NameError）']
    ];
    rows.forEach(([color,line,desc],i)=>{
      const start=recap[i],end=recap[i+1]||at(17);
      if(t<start)return;
      const step=(h-116)/3;
      g.save();g.globalAlpha*=slide(t,start,10);
      local((i===1?1:-1)*36*(1-pop(t,start)),top+100+step*(i+.5),0,1,1,()=>{
        g.save();
        if(t<end)glow(color,24);
        box(0,0,1080,step-18,25,night,5,color);
        g.restore();
        punch(-447,0,pop(t,start+6,11),()=>tag('0'+(i+1),0,0,110,76,46,color,ink));
        letter(line,65,-step*.19,61-20*q,color,mono,870);
        letter(desc,65,step*.21,37-8*q,cream,heavy,886);
        sheen((t-start-12)/28,0,0,1080,step-18,25);
      });
      g.restore();
    });
  });
  if(t<at(17))return;
  punch(670,826-512*p,slide(t,at(17),10),()=>{
    g.translate(-670,-314);
  card(670,314,1188,324,40,white,8)
  tag('评论区检验题',624,214,312,68,40,red,white)
  g.translate(5*sin(t/8),0);path('M805 214H866M846 194L866 214L846 234',red,12);g.translate(-5*sin(t/8),0)
  letter('print（"面包"）',670,322,100,ink,mono)
  letter('能不能正常运行？会报什么错？评论区写答案！',682,424,44)

  });
  punch(670,755+224*(1-p),ramp(p,.14,.86),()=>{
    g.translate(-670,-755);
  box(670,755,1196,462,44,ink)
  g.save();glow('#ffe79f',26+6*sin(t/9));box(670,755,1174,440,36,night,7,gold);g.restore()
  tag('免费在线互动教程 · 边玩边学',670,604,568,66,36,mint,ink)
  for(const k of [-1,1]){star(670+k*336,603,26+4*sin(t/6+k));star(670+k*385,582,12,white)}
  g.save();glow(cyan,19);box(670,727,1088,124,31,navy,5,cyan);g.restore()
  letter(tutorialURL,670,727,54,'#79e5ff',mono,1040)
  ;['3D 知识城','在线敲代码','免费零门槛'].forEach((s,i)=>tag(s,370+300*i,852,259,64,33,gold,ink))
  letter('浏览器直接打开 · 跟着顺顺动手实战',670,929,31,cream)

    sheen(((t-at(18)-16)%104)/48,670,727,1088,124,31);
  });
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
  const n=Number(Object.values(chunks).findLast(c=>t>=f(c.id))?.id.slice(1)||1);
  const error=({6:.76,9:.72,14:.6})[n];
  const win=({3:.8,5:.6,8:.86,12:.64,13:.56,15:.85})[n];
  const aha=({2:.8,7:.8,11:.8,15:.54})[n];
  const wrong=error!==undefined&&t>=at(n,error);
  const success=win!==undefined&&t>=at(n,win);
  const son=wrong?'error':success?'cheer':[16,18].includes(n)?'ending':
    aha!==undefined&&t>=at(n,aha)?'aha':[1,4,6,9,14,17].includes(n)?'confused':'listen';
  const dad=success||n===18||(n===17&&t>=at(17,.7))?'approve':[2,7,8,11,15].includes(n)?'point':'explain';
  return {son,dad,shake:wrong?4*sin(t*1.9)*bump(t,at(n,error),.45*fps):0};
}
function icon(state){
  if(['listen','explain'].includes(state))return;
  const color=({error:red,point:'#2461e9',confused:gold,aha:gold,ending:gold})[state]||green;
  dot(0,0,20,ink);dot(0,0,18,white);dot(0,0,16,color);
  if(state==='aha'){
    dot(0,-4,9,ink);dot(0,-4,6,cream);
    box(0,5,10,6,2,ink);box(0,11,7,2,1,ink);
  }else if(['point','ending'].includes(state)){
    path('M0 -13 Q2 -2 13 0 Q2 2 0 13 Q-2 2 -13 0 Q-2 -2 0 -13',state==='point'?white:ink);
  }else if(['approve','cheer'].includes(state))path('M-9 0 L-3 7 L10 -8',white,5);
  else letter(state==='error'?'!':'?',0,0,26,state==='error'?white:ink);
}
function avatar(t,y,dad,state,active,age,shake){
  const name=({listen:'walk',ending:'cheer'})[state]||state;
  const img=sprites[(dad?'dad_':'shunshun_')+name];
  const bust=['confused','aha'].includes(name);
  // Center the face independently of outstretched arms in the source PNG.
  const offset=({explain:-14,point:-9,approve:-9,walk:3,aha:-2})[name]||0;
  const h=dad?136:bust?130:166,w=h*img.naturalWidth/img.naturalHeight;
  const z=active?1+.025*bump(age,0,11):.96;
  punch(1582,y,z*(dad?80:86)/48,()=>{
    g.globalAlpha=1;
    if(active)dot(0,0,55,dad?cyan:gold);
    box(0,0,96,96,48,white,6);
    dot(0,0,42,active?(dad?cyan:gold):(dad?'#d8eef8':'#ffefc4'));
    g.save();
    g.beginPath();g.arc(0,0,45,0,2*PI);g.clip();
    g.imageSmoothingQuality='high';
    g.drawImage(img,-w/2+offset+shake,-42,w,h);
    g.restore();
    if(active)punch(-37,35,.85,()=>icon(state==='listen'?'aha':state==='explain'?'point':state));
    if(state==='ending')for(const k of [-1,1])letter('✦',k*39,-43,19+4*sin(t/5),gold);
  });
}


// Cache balanced breaks once fonts have loaded. Keep code and the URL intact.
const lines=new Map();
function layout(text){
  // Preserve common spoken phrases alongside indivisible code tokens.
  const tokens=text.match(/https:\/\/see-python\.pages\.dev\/，?|print[（(][^）)]*[）)]|price = \d+|name = "[^"]*"|[a-zA-Z0-9]+\.?|"[^"]*"|“[^”]*”|——|原意|小括号|自动|一个|核心语法|标签名|第一步|第一行|第二行|指令|基础|孤零零|放进|这是|套引号|结果|拼对|汇总|在这里|./gu);
  for(let size=33;size>=23;size--){
    const cache=new Map();
    function fit(i,n){
      if(i===tokens.length)return {rows:[],score:0};
      if(!n)return null;
      const key=i*5+n;
      if(cache.has(key))return cache.get(key);
      let best=null;
      for(let j=i+1;j<=tokens.length;j++){
        const s=tokens.slice(i,j).join('').trim();
        if(!s||/^[，。！？、；：）”.,)]/.test(s)||/[（“(]$/.test(s))continue;
        const url=s.startsWith(tutorialURL),font=url?mono:heavy,px=url?22:size;
        if(url&&j>i+1)break;
        g.font='900 '+px+'px '+font;
        const w=g.measureText(s).width+px*.024;
        if(w>420)break;
        const rest=fit(j,n-1);
        if(!rest)continue;
        const score=rest.score+150000+(420-w)**2-(/[，。！？、；：]$/.test(s)?24000:0);
        if(!best||score<best.score)best={score,rows:[{s,w,px,font,url},...rest.rows]};
      }
      cache.set(key,best);
      return best;
    }
    const result=fit(0,4);
    if(result)return result.rows;
  }
  return [];
}
window.checkSubtitles=()=>{
  g.save();
  const failures=[];
  for(const sub of subtitles){
    const rows=layout(sub.text);
    lines.set(sub,rows);
    if(!rows.length||rows.length>4||rows.some(r=>r.w>420)||
       rows.map(r=>r.s).join('').replace(/\s/g,'')!==sub.text.replace(/\s/g,''))failures.push(sub);
  }
  g.restore();
  return {count:subtitles.length,failures};
};
function bubble(sub){
  const dad=sub.speaker==='dad',x=1582,y=dad?654:381;
  const d='M-204 0H-23L0 -23L23 0H204Q236 0 236 32V224Q236 256 204 256H-204Q-236 256 -236 224V32Q-236 0 -204 0Z';
  for(const k of [7,0])punch(x+k,y+k,1,()=>{path(d,k?ink:white);path(d,ink,6)});
  tag(dad?'顺顺爸':'顺顺',x-143,y+43,130,50,27,dad?'#245fe6':gold,dad?white:ink);
  g.save();g.textAlign='left';
  const rows=lines.get(sub),step=rows.length===4?41:51;
  rows.forEach(({s,px,url,font},i)=>{
    letter(s,x-205,y+158+step*(i-(rows.length-1)/2),px,url?'#1758c6':ink,font,420);
  });
  g.restore();
}
function dock(t,color){
  const x=1582,end=t>=at(18),light=color===gold,split=color===cream;
  const sub=subtitles.find(s=>t>=Math.round(s.t0*fps)&&t<Math.round(s.t1*fps));
  const age=sub?t-Math.round(sub.t0*fps):0;
  const speaking=sub?.speaker==='shunshun',dadLive=sub?.speaker==='dad';
  const {son,dad,shake}=states(t);
  box(x,564,528,866,42,light?cream:split?navy:color===red?night:'#203856af',4,light?ink:'#36516d');
  avatar(t,246,false,son,speaking,age,shake);
  if(end){
    box(x,389,388,61,30,white,5);
    path('M1566 361l16 -16 16 16',white);
    path('M1566 359l16 -14 16 14',ink,5);
    letter('把你的判断写在评论区！',x+6,389,30);
  }else if(!speaking)tag('顺顺 · 听讲中',x,378,224,54,27,'#304967','#e0ebfc');
  // During VO pauses move the listener into position before the next line.
  let lower=speaking?765:521;
  if(!sub){
    const prev=subtitles.findLast(s=>t>=Math.round(s.t1*fps));
    const next=subtitles.find(s=>t<Math.round(s.t0*fps));
    if(prev&&next){
      const a=Math.round(prev.t1*fps),b=Math.round(next.t0*fps);
      const from=prev.speaker==='dad'?521:765,to=next.speaker==='dad'?521:765;
      lower=from+(to-from)*slide(t,a,b-a);
    }
  }
  avatar(t,lower,true,dad,dadLive,age,0);
  if(sub)bubble(sub);
  const model=t>=at(11)&&t<at(13),w=model?454:302;
  box(x,959,w,52,26,ink);
  punch(x-w/2+47,949,.093,()=>{g.translate(-450,0);bakeryShop(g,cream,false,560)});
  letter(city+(model?' · 挂绳标签模型':''),x+36,959,23,gold,heavy,w-106);
}

// Rebuild both layers of each wipe, even on a backwards seek.
const shots=[
  [0,0,gold,coverIntro,0],
  [at(1),10,gold,standby,1],
  [at(2),11,navy,command,1],
  [at(3,.24),0,navy,runPrint,1],
  [at(4),10,night,lone,2],
  [at(5),10,navy,comma,2],
  [at(6),10,night,syntax,3],
  [at(6,.76),0,red,t=>errorStamp(t,true),3,'slam'],
  [at(7),11,cream,rules,3,'split'],
  [at(9),10,gold,boards,4],
  [at(10),10,night,variable,5],
  [at(13),11,cream,sync,5,'split'],
  [at(14),10,night,miss,6],
  [at(14,.6),0,red,t=>errorStamp(t,false),6,'slam'],
  [at(15),10,navy,fix,6],
  [at(16),10,gold,summary,7]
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

      if(kind==='split')g.rect(960*(1-p),0,1920*p,1080);
      else g.rect(1920*(1-p),0,1920,1080);
      g.clip();
    }
    if(act){
      drawBackdrop(t,color);
      header(t,act,color);
      g.save();
      g.beginPath();g.rect(60,118,1220,900);g.clip();
      draw(t);
      g.restore();
      dock(t,color);
    }else draw(t);
    g.restore();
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
