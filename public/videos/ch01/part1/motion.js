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
function drawBackdrop(t,color){
  g.save();
  g.fillStyle=color;g.fillRect(0,0,1080,1920);
  const dark=color===navy||color===night;
  const dy=t*.35%144, dx=dark?0:t*.35%180;
  function facade(x,w,pattern,alpha,trim,opacity){
    g.save();
    g.translate(dx,dy);g.globalAlpha=alpha;g.fillStyle=pattern;
    g.fillRect(x-dx,-dy,w,1920);
    g.restore();
    g.save();g.globalAlpha=opacity;g.fillStyle=trim;
    g.translate(x,0);
    for(let i=0;i<w/90;i++){g.fill(scallop);g.translate(90,0)}
    g.restore();
  }
  if(color===cream){
    g.fillStyle=green;g.fillRect(540,0,540,1920);
    facade(0,540,navyBricks,.08,navy,.13);
    facade(540,540,creamBricks,.095,cream,.18);
    const y=t*4%2300-190;
    g.save();glow(mint);box(540,y,7,300,4,mint);box(540,y,4,160,2,white);g.restore();
  }else if(color===gold){
    facade(0,1080,navyBricks,.105,navy,.14);
  }else if(color===red){
    g.globalAlpha=.16;g.fillStyle=ink;
    for(const y of [318,1368])for(let x=t*3%64-64;x<1080;x+=64)
      path(`M${x} ${y}h32l24 24h-32Z`,ink);
  }else{
    facade(0,1080,creamBricks,.055,terracotta,.58);
    g.globalAlpha=.055;g.fillStyle=cream;g.font='900 32px '+mono;
    for(let i=0;i<72;i++)
      g.fillText(['( )','=','>','""','10'][i%5],78+i%6*184,((i*347-t*.5)%2040+2040)%2040-60);
  }
  g.globalAlpha=color===red?.12:.21;
  g.drawImage(dark?lightShop:darkShop,0,1605);
  g.restore();
  box(540,1812,340,48,24,ink,2,'#fff6e366');
  letter('CITY 01 · 面包店',540,1812,26,cream);
  const outro=t-at(18);
  g.save();
  if(outro>=0)glow(gold,18+6*sin(outro/9));
  box(540,1874,816,54,27,ink,3,outro>=0?'#ffe28a':gold);
  g.restore();
  tag('在线互动教程',258,1874,216,38,24,gold,ink);
  letter(tutorialURL,648,1874,28,cream,mono,540);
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
  local(540,y,0,slide(t,start,9),pop(t,start),draw);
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
function code(line,y,size,shown=line.length,focus='',max=780){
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
function terminal(y,lit){
  local(540,y,0,1,1,()=>{
    panel(0,840,394,night,54);
    box(0,-108,766,5,2,navy);
    [lit,cream,cyan].forEach((c,i)=>dot(-350+42*i,-151,12,c));
    letter('SEEPYTHON  /  OUTPUT',214,-151,23,cream,mono);
  });
}
function sparkle(x,y,r,t){
  punch(x,y,r*(1+.17*sin(t/6)),()=>{
    path('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',gold);
  });
}
function coverIntro(t){
  // Clear both headings when the first speech bubble appears over the wipe.
  if(t<at(1)){
    tag('看见 Python · 知识城',540,236,460,62,30,ink,cream);
    tag('STAGE 1 · 入门基础',540,322,344,50,26,cream,ink);
  }
  box(540,468,860,116,58,ink,4,gold);
  letter('第 01 课（上） · 初识 Python',540,468,56,gold,heavy,808);
  sheen(ramp(t,8,26),540,468,856,112,56);
  box(540,574,640,66,33,terracotta,5);
  letter('输出 print() 与变量贴标签',540,574,36,cream);

  local(540,955,0,1,1,()=>panel(0,860,600,cream,48));
  const y=855+5*sin(t/10);
  dot(540,y,168,terracotta);
  dot(540,y,151,cream);
  // Draw the original vector shop directly at poster size.
  punch(540,y,1.21,()=>{
    g.translate(-450,-105);
    bakeryShop(g,navy,false,628);
  });
  sparkle(230,741,32,t);
  sparkle(853,739,26,t+12);
  sparkle(910,817,16,t+24);
  box(540,1100,760,92,24,night);
  local(540,1100,0,1,1,()=>code('name = "菠萝包"   print(name, 10)',0,38,undefined,'',718));
  tag('CITY 01 · 面包店  |  零基础入门',540,1196,506,58,30,gold,ink);
}
function standby(t){
  punch(540,455,.84+.16*pop(t,at(1)),()=>{
    panel(0,748,86,navy);
    letter('零基础学 PYTHON · 第 01 课（上）',0,0,49,cream,heavy,700);
  },-4);
  box(540,621,704,140,34,cream,8);
  g.drawImage(crest,300,557,480,128);
  const blink=t%30<16;
  terminal(1090,blink?red:navy);
  const scan=997+t*2%258;
  g.save();g.globalAlpha=.32;glow(mint);box(540,scan,754,3,1,mint);g.restore();
  letter('待机中 · 等待第一行指令',540,1125,64,cream);
  if(blink)box(540,1228,52,13,2,mint);
  ticks(540,775,115,ink,t/6);
  letter('?',540,772+6*sin(t/6),126);
  for(let i=0;i<6;i++){
    const a=t*.016+i*PI/3;
    // Follow the outside of the rounded terminal, leaving the header clear.
    const edge=v=>Math.sign(v)*Math.abs(v)**.32;
    // Round the orbit out near the corners and allow for the panel shadow.
    const x=edge(cos(a)),y=edge(sin(a)),z=(x**36+y**36)**(-1/36);
    letter('?',540+438*x*z,1090+(y<0?227:247)*y*z,26+i*2,ink,mono);
  }
}
function command(t){
  const land=at(2)+12,pill=at(2,.34);
  local(540,584,0,1.12*slide(t,at(2),12)-.12*slide(t,land,7),1,()=>letter('print',0,0,148,mint,mono));
  burst(t,land,540,584,389,180,cyan,16);
  reveal(t,pill,807,()=>{
    tag('= 打印 / 输出',0,0,554,108,62,gold,ink);
    sheen((t-pill)%(fps*3)/26,0,0,554,108,54);
  });
  reveal(t,at(2,.55),1010,()=>tag('[ 命令名 print ]',0,0,730,138,66,white,navy));
  reveal(t,at(3),1210,()=>{
    const open=at(3)+9,d=66+26*pop(t,open,19);
    box(0,0,730,138,69,cyan);
    letter('[ 英文小括号',-144,0,57);
    letter(']',313,0,65);
    for(const k of [-1,1])letter(k<0?'(':')',152+k*d,0,72,ink,mono);
    g.save();g.globalAlpha=slide(t,open+6,7)*(1-slide(t,open+64,12));
    glow('#78ffff',24);box(152,0,142,55,14,'#78ffff');g.shadowBlur=0;
    letter('内容放这里',152,0,25);g.restore();
  });
}
function runPrint(t){
  const expand=slide(t,at(3,.46),12),run=at(3,.62);
  reveal(t,at(3,.24),567,()=>{
    panel(0,840,164+132*expand,night);
    typeLine(t,at(3,.24),at(3,.44),'print("欢迎光临")',-62*expand,74);
    if(expand)local(0,64,0,1,expand,()=>typeLine(t,at(3,.46),at(3,.58),'print(10)',0,76));
  });
  terminal(1112,t<run?red:mint);
  for(const [i,label] of ['① 欢迎光临','② 10'].entries()){
    const start=at(3,i?.8:.66),a=i?start-27:run,y=i?631:505;
    if(t>=a&&t<start){
      g.save();glow(gold,20);
      if(t<start-8){
        const x=180+720*ramp(t,a,start-8-a);
        box(x,y,12,103,6,gold);box(x,y,4,95,2,white);
      }else for(let k=-1;k<=1;k++){
        const dy=(1016-y)*ramp(t,start-8+Math.abs(k),7);
        box(900+19*k,y+dy,7,48,4,gold);dot(900+19*k,y+dy+24,5,white);
      }
      g.restore();
    }
    punch(540,1082+137*i,pop(t,start),()=>{
      letter(label,0,0,i?105:86,i?gold:cream);
      ticks(0,0,i?208:314,mint,t/6);
    });
  }
}
function lone(t){
  tag('第 2 行输出',540,516,363,84,44,navy,cream);
  local(540,818,t*.65,1,1,()=>{
    g.setLineDash([32,19]);g.strokeStyle=cyan;g.lineWidth=5;
    g.beginPath();g.arc(0,0,225,0,2*PI);g.stroke();
    glow(gold);dot(225,0,10,gold);dot(-225,0,7,mint);
  });
  letter('10',540,818,290,gold,mono);
  punch(540,1160+11*sin(t/7),pop(t,at(4,.1)),()=>{
    path('M-42 -68 L0 -136 L42 -68Z',white);
    tag('? 代表什么',0,0,560,154,83,white,navy);
  });
}
function comma(t){
  const start=at(5,.36),land=start+9,spread=spring(ramp(t,land-3,26));
  reveal(t,at(5,.14),505,()=>{
    panel(0,844,152,night);typeLine(t,at(5,.14),at(5,.34),good,0,69);
  });
  for(const i of [0,1]){
    const x=540+(i?1:-1)*(167+76*spread);
    tag(i?'10':'"菠萝包"',x,761,334,144,i?94:66,i?gold:cyan,ink,mono);
  }
  if(t>=start)punch(540,616+142*bounce(ramp(t,start,25)),slide(t,start,6),()=>letter(',',0,0,156,gold,mono));
  reveal(t,land,953,()=>tag('英文逗号 · 自动补空格',0,0,640,94,49,mint,ink));
  reveal(t,at(5,.6),1197,()=>{
    panel(0,812,236,cream);
    letter('→ 菠萝包',-104,-29,84);
    letter('10',212,-29,88,ink,mono);
    g.save();g.shadowColor=gold;g.shadowBlur=15+7*sin(t/5);
    box(115,10,45,8,4,gold);g.restore();
    letter('[空格]',115,51,30,navy);
    tag('一眼看懂',0,117,300,76,44,mint,ink);
    sheen((t-at(5,.6)-8)/24,0,0,812,236,38);
  });
}


function syntax(t){
  const start=at(6,.48);
  for(const i of [0,1]){
    const z=pop(t,at(6,i?.12:0));
    punch(540,551+i*224,z,()=>tag(i?'10':'"菠萝包"',0,0,582,166,i?126:89,i?gold:cyan,ink,mono));
  }
  if(t<start)letter('?',540,1090+9*sin(t/9),180,cream);
  else local(540,1110+122*(1-slide(t,start,12)),0,1,pop(t,start),()=>{
    box(0,0,830,192,42,navy,10,red);
    typeLine(t,start,at(6,.72),bad,0,75);
  });
}
function errorStamp(t,isSyntax){
  const start=isSyntax?at(6,.76):at(14,.6),age=t-start;
  const title=isSyntax?'SyntaxError':'NameError';
  letter(isSyntax?bad:typo,540,564,76,white,mono,829);
  punch(540,835,1+.05*(1-slide(age,0,6)),()=>{
    letter(title,0,13,128,ink,heavy,825,.04);
    letter(title,0,0,128,white,heavy,825,.04);
    if(age<(isSyntax?4:3))for(let i=0;i<5;i++){
      const dx=(i+age)%2?14:-14;
      g.save();g.beginPath();g.rect(-450,-80+i*32,900,24);g.clip();
      for(const [x,c] of [[dx,'#00ffff'],[-dx,'#ff003c'],[dx*.4,white]])
        letter(title,x,0,128,c,heavy,825,.04);
      g.restore();
    }
  },-6);
  reveal(t,start+5,1135,()=>tag(isSyntax?'中文全角符号 · 电脑读不懂':'名称错误 · 找不到这个标签',0,0,820,136,57,ink,cream));
}
function rules(t){
  const first=t<at(7,.5), start=at(8,.08), rise=slide(t,start,14);
  local(540,488,0,1,1,()=>{
    box(0,0,844,154,77,night);
    code(good,0,68,good.length,first?'"菠萝包"':'10');
  });
  for(const i of [0,1]){
    punch(316+448*i,884-122*rise,1,()=>{
      if(i)box(0,0,386,298,43,cream,10);
      else{
        const points=[];
        for(const k of [-1,1])for(let j=0;j<=20;j++)points.push([k*(190-j*19),k*(j%2?135:150)]);
        const d='M'+points.join(' L')+'Z';
        path(d,navy);path(d,ink,10);
      }
      if(i){
        const a=at(7,.62),p=ramp(t,a,at(7,.84)-a);
        punch(0,-48,1+.17*bump(p,0,.28),()=>letter('10',0,0,114,ink,mono));
        sheen(p,0,-48,182,130,15);
      }else{
        const a=at(7,.14),p=ramp(t,a,at(7,.42)-a);
        letter('文字',0,-48,86,cream,mono);
        for(const k of [-1,1]){
          const u=1-spring(ramp(p,.44,.56));
          g.save();g.globalAlpha=slide(p,0,.38);
          punch(k*(113+76*u),-48-54*u,1,()=>{
            letter('"',0,0,78,cyan,mono);
          },k*40*u);
          g.restore();
        }
      }
      letter(i?'数字直接写 · 不用引号':'必须英文引号 · 原样文本',0,65,32,i?navy:gold,heavy,358);
    });
  }
  for(const i of [0,1]){
    reveal(t,start+i*4,1008+127*i,()=>{
      const c=i?mint:red;
      box(0,0,830,114,28,night);
      letter(i?'英文半角':'中文全角',-286,0,46,white);
      Array.from(i?'("")':'（“”）').forEach((v,k)=>{
        const press=start+14+k*6,warning=bump(t,start+8,15);
        const y=i?10*bump(t,press,9):0;
        const x=-112+k*118+(i?0:6*sin(t*2)*warning);
        box(x,6,80,78,14,i?green:'#94243b');
        box(x,y-4,80,78,14,c);
        letter(v,x,y-3,51,i?ink:white,mono);
        if(i)burst(t,press+4,x,-45,38,28,cyan,6);
      });
      letter(i?'✓':'×',343,0,68,c);
    });
  }
  const wipe=slide(t,at(8,.86),14);
  if(wipe){
    g.save();g.beginPath();g.rect(112,1248,856*wipe,112);g.clip();
    tag(good+'  →  菠萝包 10 ✓',540,1304,856,110,45,mint,ink,mono);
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
    local(540,455+i*535,0,1,1,()=>{
      box(0,0,850,116,32,night,10);
      const prefix='print("'+(i?'小票':'标题')+':", ';
      if(!i&&t>=edit)typeLine(t,edit,mid,prefix+'"甜甜圈", 8)',0,49,prefix.length);
      else code(prefix+'"菠萝包", 10)',0,49);
    });
  }
  local(540,682,0,1.68,1,()=>flap(t,mid,0,0,398,256,()=>sign(t>=mid)));
  const feed=t<edit?1-slide(t,edit-9,9):slide(t,edit,fps*.5);
  local(540,1220,0,1.37,.94,()=>receipt(false,feed));
  if(age>=0){
    const z=2.1-1.2*slide(age,0,5)+.1*slide(age,5,6);
    burst(age,0,540,865,387,142,red,16);
    punch(540,865,z,()=>{
      box(0,0,440,125,16,cream,11,red);
      box(0,0,417,103,9,red);
      letter('两处不一致 !',0,0,62,white);
    },-9);
    punch(839,811,pop(t,stamp+7),()=>{dot(0,0,51,ink);letter('?',0,0,70,gold)});
  }
  g.restore();
}
function variable(t){
  const use=at(12),move=slide(t,use,19),run=at(12,.64);
  if(t<at(10,.36)){
    punch(540,623,1,()=>sign(true));
    punch(540,1092,1,()=>receipt(false));
    tag('两处写死了品名和价格',540,856,676,97,50,gold,ink);
    return;
  }
  for(const i of [0,1]){
    reveal(t,t<use?at(10,i?.76:.36):use,488+i*154,()=>{
      panel(0,842,130,navy,32);
      if(t<use)typeLine(t,at(10,i?.76:.36),at(10,i?.96:.65),i?'price = 10':'name = "菠萝包"',0,81);
      else typeLine(t,at(12,i?.28:0),at(12,i?.55:.26),'print("'+(i?'小票':'标题')+':", name, price)',0,49);
    });
  }
  if(t<at(11)){
    reveal(t,at(10,.36),975,()=>tag('变量',0,0,366,148,88,gold,ink));
    return;
  }
  if(t<use){
    const a=at(11),p=slide(t,a+24,21),shrink=slide(t,at(11,.35)-14,14);
    punch(540,854,1-shrink,()=>{
      g.save();glow(gold,28*bump(t,a,42));
      letter('=',-150*p,0,192,gold,mono);
      local(-55,0,0,p,1,()=>path('M0 -9H191V-37L247 0L191 37V9H0Z',gold));
      g.restore();
    });
    reveal(t,a,1062,()=>{
      g.translate(0,-261*shrink);
      tag('= 不是数学相等，是贴标签',0,0,792,108,54,gold,ink);
    });
  }
  if(t>=use){
    const p=slide(t,run-24,24);
    for(const x of [320,760])for(const dest of [320,760]){
      if(!p)continue;
      const c=x===320?cyan:gold,end=dest+(x===320?-60:60);
      g.save();g.setLineDash([20,14]);g.lineDashOffset=-t*5;
      glow(c,12);
      path('M'+x+' 915 L'+(x+(end-x)*p)+' '+(915+144*p),c,7);
      const q=((t-run+24+(dest===320?0:9))%25)/25*p;
      dot(x+(end-x)*q,915+144*q,11,c);dot(x+(end-x)*q,915+144*q,6,white);
      g.restore();
    }
    if(t>=run){
      punch(320,1158,.9+.1*pop(t,run),()=>sign(false));
      punch(760,1158,1,()=>receipt(false,slide(t,run,15)));
    }
  }
  for(const i of [0,1]){
    const start=at(11,i?.64:.35),p=ramp(t,start,12),side=i?1:-1;
    const x=320+i*440,y=1041-255*move,z=1-.34*move;
    punch(x,y,z*pop(t,start-12),()=>{
      if(i)coin(10,0,180,113);
      else{box(0,176,360,125,24,cream,9);letter('"菠萝包"',0,176,64,ink,mono)}
    });
    const twang=sin((t-start-12)*.8)*bump(t,start+12,15);
    punch(x-side*220*(1-p),y-420*p*(1-p)+8*twang,z*pop(t,start,10),()=>{
      hangingTag(i?'price':'name',0,0,290,108,i?gold:cyan,ink,side*(5+24*(1-p)+6*twang),104+24*twang);
    });
  }
}
function confetti(t,start){
  for(let i=0;i<24;i++){
    const p=ramp(t,start+i%5,38+i%8);
    if(!p||p===1)continue;
    const side=i%2?1:-1,dx=64+i*73%354,dy=180+i*97%314;
    local(540+side*dx*(2*p-p*p),1240-dy*4*p*(1-p)+112*p,side*510*p,1-p*p,1-p*p,()=>{
      const c=[gold,red,cyan,white,navy,mint,ink][i%7];
      if(i%4<2)path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',c);
      else box(0,0,12,29,2,c);
    });
  }
}
function sync(t){
  const change=at(13,.14),price=at(13,.45),run=at(13,.56);
  flap(t,t<price-9?change:price,540,485,850,144,()=>{
    panel(0,850,144,night);
    code('name = "'+(t<change?'菠萝包':'甜甜圈')+'"  price = '+(t<price?'10':'8'),0,52);
  });
  tag('下方两行 · 一个字不动',540,640,625,92,47,gold,ink);
  local(540,786,0,1,1,()=>{
    box(0,0,840,166,32,navy,10);
    for(const i of [0,1])code('print("'+(i?'小票':'标题')+':", name, price)',-37+i*74,44);
  });
  const trigger=run+8;
  local(540,1090,0,1,.84,()=>{
    flap(t,trigger,-220,0,398,256,()=>sign(t>=trigger));
    punch(220,0,1,()=>receipt(t>=trigger,t<trigger?1-slide(t,run,8):slide(t,trigger,15)));
  });
  if(t>=run){
    if(t<run+18){
      g.save();glow(mint,26);box(540,880+26*(t-run),15,131,7,mint);g.restore();
    }
    confetti(t,trigger);
    local(540,1311,0,1,.4,()=>ticks(0,0,386,ink,t/6));
    reveal(t,run,1311,()=>tag('一改全变 · 处处同步 ✓',0,0,665,108,53,night,gold));
  }
}


function miss(t){
  const a=at(14,.36),step=(at(14,.6)-a)/5;
  local(540,684,0,1,1,()=>{
    panel(0,832,240,navy);
    typeLine(t,at(14,.14),a,typo,0,88);
    if(t<a)return;
    g.font='900 88px '+mono;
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
    punch(250+i*290+dx,522,1,()=>{
      box(0,0,259,134,25,i?red:mint,9);
      letter(s,-26,0,49,i?white:ink,mono,165);
      punch(86,0,pop(t,j+10,10),()=>letter(i?'×':'✓',0,0,55,i?white:ink));
    });
    g.restore();
  }
  tag('严格区分拼写与大小写',540,678,708,98,51,gold,ink);
  const fall=bounce(ramp(t,start,22));
  local(540,946,0,1,1,()=>{
    panel(0,822,174,night);
    if(t<start){code(typo,0,88);return}
    g.font='900 88px '+mono;
    const w=g.measureText('e').width;
    [...'print(price)'].forEach((s,i)=>{
      g.save();if(i===10)glow(mint);
      g.fillStyle=i===10||i<5?mint:cream;
      g.fillText(s,(i-5.5)*w,27-(i===10?170*(1-fall):0));
      g.restore();
    });
    burst(t,start+8,4.5*w,0,115,110,mint);
  });
  reveal(t,run,1208,()=>{
    letter('→ 8 ✓',-195,0,107,gold,mono);
    coin(8,250,59,101);
    punch(145,-69-46*(1-pop(t,run+5)),pop(t,run+5),()=>{
      hangingTag('price',0,0,274,97,gold,ink,-6,193);
      sheen((t-run-15)/22,12,0,241,91,12);
    });
  });
}
function summary(t){
  const flip=at(18),p=slide(t,flip,16);
  if(p<1)local(540,731-180*p,0,1,.9+.1*pop(t,at(16)),()=>{
    g.globalAlpha=1-p;
    panel(0,880,676,navy);
    letter('第 01 集（上）核心语法汇总',-112,-269,43,cream,heavy,585);
    tag('截图保存',297,-269,194,72,38,cream,ink);
    const rows=[
      [cyan,'print("文字", 10)','逐行输出，英文逗号自动补空格'],
      [gold,'"文字" vs 10','英文引号、数字裸写、全半角（避 SyntaxError）'],
      [mint,'name = "甜甜圈"','= 贴标签一改全变，区分大小写（避 NameError）']
    ];
    rows.forEach(([color,line,desc],i)=>{
      const start=recap[i],end=recap[i+1]||at(17);
      if(t<start)return;
      g.save();g.globalAlpha*=slide(t,start,10);
      local((i===1?1:-1)*44*(1-pop(t,start)), -111+170*i,0,1,1,()=>{
        g.save();
        if(t<end){g.shadowBlur=24;g.shadowColor=color}
        box(0,0,796,147,27,night,6,color);
        g.restore();
        punch(-316,0,pop(t,start+6,11),()=>tag('0'+(i+1),0,0,105,86,49,color,ink));
        letter(line,63,-30,48,color,mono,582);
        letter(desc,63,36,31,cream,heavy,617);
        sheen((t-start-12)/28,0,0,796,147,27);
      });
      g.restore();
    });
  });
  if(t<at(17))return;

  // Grow into the space vacated by the quiz, keeping both cards in the stage.
  const z=ramp(p,.2,.8);
  punch(540,1400-330*p,z,()=>{
    g.save();glow(gold,14+4*sin((t-flip)/9));
    box(0,0,880,440,40,navy,8,gold);
    g.restore();
    tag('免费在线互动教程 · 边玩边学',0,-146,510,60,34,mint,ink);
    for(const side of [-1,1]){
      sparkle(side*303,-146,26,t+side*8);
      sparkle(side*346,-132,12,t+side*14);
    }
    g.save();glow(cyan,12);
    box(0,-32,824,100,32,night,3,cyan);
    g.restore();
    letter(tutorialURL,0,-32,46,cyan,mono,790);
    sheen(((t-flip-16)%104)/48,0,-32,822,98,31);
    ['3D 知识城','在线敲代码','免费零门槛'].forEach((label,i)=>{
      tag(label,(i-1)*256,82,232,60,33,i===1?cream:gold,ink);
    });
    letter('浏览器直接打开 · 跟着顺顺动手实战',0,158,31,cream);
  });
  punch(540,1244-664*p,slide(t,at(17),10),()=>{
    panel(0,880,316,white);
    tag('评论区检验题',0,-98,335,65,40,red,white);
    letter('➜',-210+7*sin(t/8),-98,46,red);
    letter('print（"面包"）',0,0,62,ink,mono);
    letter('能不能正常运行？会报什么错？评论区写答案！',0,98,42,ink,heavy,818);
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
function avatar(t,dad,state,active,age,shake){
  const name=({listen:'walk',ending:'cheer'})[state]||state;
  const img=sprites[(dad?'dad_':'shunshun_')+name];
  const bust=['confused','aha'].includes(name);
  // Center the face independently of outstretched arms in the source PNG.
  const offset=({explain:-14,point:-9,approve:-9,walk:3,aha:-2})[name]||0;
  const h=dad?136:bust?130:166,w=h*img.naturalWidth/img.naturalHeight;
  const z=active?1+.05*bump(age,0,11):.96;
  punch(dad?942:138,dad?1484:236,z,()=>{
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

const subFont='800 31px "PingFang SC", sans-serif';
// Prefer breaks after punctuation, then whitespace, then CJK boundaries.
function wrapLines(ctx,text,maxWidth){
  const width=s=>ctx.measureText(s).width;
  if(width(text)<=maxWidth)return [text];
  let best,score=Infinity;
  const chars=Array.from(text);
  for(let i=1;i<chars.length;i++){
    const a=chars.slice(0,i).join('').trimEnd(),b=chars.slice(i).join('').trimStart();
    const l=width(a),r=width(b);
    if(Math.max(l,r)>maxWidth)continue;
    const penalty=(/^[，。！？、；：）”.,)]/.test(b)||/[（“(]$/.test(a)?2000:0)
      +(/[a-zA-Z0-9]/.test(chars[i-1])&&/[a-zA-Z0-9]/.test(chars[i])?1000:0)
      -(/[，。！？、；：]/.test(chars[i-1])?180:/\s/.test(chars[i-1])?60:0);
    const cost=Math.abs(l-r)+penalty;
    if(cost<score){best=[a,b];score=cost}
  }
  return best||[text];
}
const lines=new Map();
window.checkSubtitles=()=>{
  g.save();g.font=subFont;
  const failures=[];
  for(const sub of subtitles){
    const rows=wrapLines(g,sub.text,640);
    lines.set(sub,rows);
    if(rows.length>2||rows.some(s=>g.measureText(s).width>640))failures.push(sub);
  }
  g.restore();
  return {count:subtitles.length,failures};
};
function bubble(sub){
  const dad=sub.speaker==='dad';
  local(dad?90:204,dad?1424:176,0,1,1,()=>{
    // Keep the six-pixel offset and the outside of the stroke in the footprint.
    g.save();g.translate(2.5,2.5);g.scale(775/786,109/120);
    const d='M28 0 H758 A28 28 0 0 1 786 28 V46 L812 60 L786 74 V92 A28 28 0 0 1 758 120 H28 A28 28 0 0 1 0 92 V28 A28 28 0 0 1 28 0Z';
    for(const offset of [6,0]){
      g.save();g.translate((dad?0:786)+offset,offset);if(!dad)g.scale(-1,1);
      path(d,offset?ink:white);path(d,ink,5);g.restore();
    }
    g.restore();
    box(68,60,110,61,30,dad?'#245fe6':gold);
    letter(dad?'顺顺爸':'顺顺',68,60,28,dad?white:ink);
    g.font=subFont;g.textAlign='left';g.textBaseline='middle';g.fillStyle=ink;
    const rows=lines.get(sub)||wrapLines(g,sub.text,640);
    rows.forEach((s,i)=>g.fillText(s,134,60+(i-(rows.length-1)/2)*43));
  });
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
      if(kind==='split')g.rect(540*(1-p),0,1080*p,1920);
      else g.rect(1080*(1-p),0,1080,1920);
      g.clip();
    }
    drawBackdrop(t,color);
    if(act){
      box(540,332,436,56,28,ink,color===navy||color===night?3:0,gold);
      letter(VO.acts[act-1].chapter,540,332,30,cream,heavy,400);
    }
    const top=act===0?160:365;
    g.beginPath();g.rect(90,top,900,1413-top);g.clip();
    draw(t);
    g.restore();
  }
  const sub=subtitles.find(s=>t>=Math.round(s.t0*fps)&&t<Math.round(s.t1*fps));
  const age=sub?t-Math.round(sub.t0*fps):0;
  const {son,dad,shake}=states(t);
  if(sub)bubble(sub);
  avatar(t,false,son,sub?.speaker==='shunshun',age,shake);
  avatar(t,true,dad,sub?.speaker==='dad',age,0);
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
