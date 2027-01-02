'use strict';
const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
const ink='#111d2b', navy='#0f2744', orange='#ff8a2b', night='#0a1a30', gold='#ffbe3b', cream='#fff6e3',
      cyan='#38bdf8', mint='#34d399', emerald='#0fa97f', red='#e63946', white='#fff';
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
const {fps,chunks,subtitles}=window.VO;
window.DUR=VO.dur;
window.TOTAL_FRAMES=VO.totalFrames;
function f(cid,frac=0){
  const c=chunks[cid];
  return Math.round((c.t0+c.dur*frac)*fps);
}
const at=(n,p=0)=>f('c'+String(n).padStart(2,'0'),p);
const qa=[[0,15],[1,.44],[1,.88],[2,.24],[2,.51],[2,.78],[2,.96],
  [3,.48],[3,.83],[4,.33],[4,.66],[4,.92],[5,.22],[5,.78],
  [6,.38],[6,.89],[7,.32],[7,.81],[8,.14],[8,.85],[9,.76],[10,.32],[10,.88],[11,.68]];
window.QA_TIMES=qa.map(([n,p],i)=>['qa'+String(i+1).padStart(2,'0'),(n?at(n,p):p)/fps]);
const flip=at(1,.72),total=at(2,.74),change=at(2,.92),decimal=at(3,.62),
      merge=at(4,.84),zero=at(5,.64),clash=at(6,.72),solve=at(8,.64);
const recap=[.08,.21,.34].map(p=>at(9,p));
const cues=[];
function hit(frame,suara,db=-19,nada=0,ulang=1,jarak=.07){
  cues.push({frame,suara,db,nada,ulang,jarak});
}
for(const n of [1,2,3,4,8,9,11])hit(at(n),'whoosh');
for(const frame of [2,flip,at(3,.36),at(4,.55),at(7),at(10)])hit(frame,'pop',-20,1);
for(const p of [.29,.4,.56,.79])hit(at(2,p),'tik',-24,2,6,.085);
hit(at(3,.28),'tik',-23,1,8,.085);
for(const frame of [total,change,decimal,merge,solve,at(11)+15])hit(frame,'ding',-18);
for(const frame of [zero,clash]){hit(frame,'glitch');hit(frame+4,'ketuk',-18,-3)}
hit(at(8,.1),'desir');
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
function drawBackdrop(t,color){
  g.save();g.fillStyle=color;g.fillRect(0,0,1080,1920);
  const dark=color===night||color===navy;
  function facade(x,w,light=false){
    const dx=t*.35%270,dy=t*.35%168;
    g.save();g.translate(dx,dy);g.globalAlpha=light?.075:dark?.055:.095;
    g.fillStyle=light?darkBars:lightBars;g.fillRect(x-dx,-dy,w,1920);g.restore();
    g.save();g.translate(x,0);g.fillStyle=orange;g.globalAlpha=light?.25:.78;
    for(let i=0;i<w;i+=90){g.fill(trim);g.translate(90,0)}
    g.restore();
  }
  if(color===red){
    g.globalAlpha=.24;
    for(const y of [0,360,1360,1878])for(let x=t*2%84-126;x<1080;x+=84)
      path(`M${x} ${y}h42l42 42h-42Z`,ink);
  }else if(color===cream){
    g.fillStyle=emerald;g.fillRect(540,0,540,1920);
    facade(0,540,true);facade(540,540);
  }else{
    facade(0,1080);
    g.globalAlpha=.08;g.fillStyle=cream;g.font='900 44px '+mono;
    for(let i=0;i<40;i++)g.fillText('+-*/'[i%4],63+i%5*238,((i*347-t*.5)%2040+2040)%2040-60);
  }
  g.globalAlpha=color===red?.12:.21;
  g.drawImage(dark?lightShop:darkShop,0,1605);g.restore();
  box(540,1812,420,48,24,ink,2,'#fff6e360');
  letter('CITY 02 · 24 小时便利店',540,1812,25,cream);
  g.save();
  if(t>=at(11))glow(gold,22);
  box(540,1874,816,54,27,ink,3,gold);
  tag('在线互动教程',258,1874,216,38,24,gold,ink);
  letter(tutorialUrl,648,1874,28,cream,mono,540,0);g.restore();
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
  const parts=line.match(/"[^"]*"|[a-zA-Z_]+|\d+|./gu);
  g.font='900 '+size+'px '+mono;
  const widths=parts.map(p=>g.measureText(p).width);
  const width=widths.reduce((a,b)=>a+b,0);
  let x=-width/2;
  punch(0,y,Math.min(1,max/width),()=>{
    g.textAlign='left';
    for(const [i,p] of parts.entries()){
      if(shown<=0)break;
      g.fillStyle=({rice:cyan,cola:cyan,print:mint,total:mint,change:mint,'=':gold})[p]||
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
function sparkle(x,y,r,color){
  punch(x,y,r,()=>path('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',color));
}
function coverIntro(t){
  // Release the header area for the first speech bubble during the wipe.
  if(t<at(1)){
    tag('看见 Python · 知识城',540,236,460,62,30,ink,cream);
    tag('STAGE 1 · 入门基础',540,322,344,50,26,cream,ink);
  }
  box(540,468,860,116,58,ink,4,orange);
  letter('第 02 课（上） · 四则运算',540,468,56,gold);
  sheen(ramp(t,8,26),540,468,860,116,58);
  box(540,574,680,66,33,orange,5);
  letter('* / 算账、小数 float 与两类报错',540,574,34);
  local(540,955,0,1,1,()=>panel(0,860,600,cream,48));
  dot(540,855,167,orange);dot(540,855,151,cream);
  g.drawImage(crest,54,767,972,227);
  box(540,984,780,8,4,navy);
  for(const [x,y,r,c] of [[247,746,34,gold],[815,724,24,navy],[886,772,16,gold],[161,880,20,orange]])
    sparkle(x,y,r*(1+.18*sin(t/5+x)),c);
  box(540,1100,760,92,24,night);
  local(540,1100,0,1,1,()=>code('total = rice * 2 + cola * 3',0,40));
  tag('CITY 02 · 24 小时便利店  |  运算符入门',540,1196,760,62,30,gold,ink);
}
function act1Shot(t){
  tag('Python 算账入门 · 第 02 课（上）',540,448,706,86,40,cream,ink);
  g.drawImage(crest,270,524,540,126);
  letter('键盘上没有 × 和 ÷？',540,740,72,white);
  for(const side of [-1,1]){
    const x=540+side*205,a=flip+side*5,c=side<0?orange:cyan;
    const shake=sin(t*.9)*bump(t,a-78,58);
    flap(t,a,x,1002,314,290,()=>{
      punch(0,0,1+.06*bump(t,a,18),()=>{
        if(t>=a)glow(c,30);
        box(0,19,304,276,54,ink);box(0,0,304,276,54,t<a?cream:c,10);
        g.shadowBlur=0;
        letter((t<a?'×÷':'*/')[side<0?0:1],0,0,212,ink,mono);
      },side*4+shake*6);
    });
    burst(t,a,x,1002,194,184,white);
    punch(x,1264,1,()=>tag(t<a?'?':side<0?'英文星号':'英文斜杠',0,0,240,80,44,ink,t<a?gold:c),shake*10);
  }
}
function checkout(t){
  ['+','-','×','÷'].forEach((s,i)=>{
    const x=219+i*214,c=[cream,cream,orange,cyan][i],a=at(2,[.02,.05,.13,.21][i]);
    punch(x,485,1+.06*bump(t,a,15),()=>{
      box(0,8,192,132,26,ink);box(0,0,192,132,26,c,6);
      letter(s,-58,0,58);letter('→',0,0,41);
      letter('+-*/'[i],58,0,68,ink,mono);
      sheen((t-a)/22,0,0,192,132,26);
    });
  });
  local(540,780,0,1,1,()=>{
    panel(0,866,384,night);
    tag('24H  ·  便利店收银台',0,-141,380,58,30,emerald,white);
    const rows=[['rice = 7',.29,.36],['cola = 3',.4,.47],['total = rice * 2 + cola * 3',.56,.73],['change = 50 - total',.79,.91]];
    rows.forEach(([line,a,b],i)=>{
      if(t>=at(2,a))typeLine(t,at(2,a),at(2,b),line,-66+i*70,45);
    });
    if(t<at(2,.29))letter('饭团  ¥7    ·    可乐  ¥3',0,18,48,gold);
  });
  // The purchase stays on the register until the receipts replace it.
  const basket=1-slide(t,total-12,12);
  local(540,1166,0,1,basket,()=>{
    box(0,0,826,252,32,ink,4,emerald);
    tag('购物清单',0,-78,242,60,34,gold,ink);
    for(const [x,label,a] of [[-255,'饭团 × 2',.29],[0,'可乐 × 3',.4],[255,'实付 ¥50',.49]]){
      const on=t>=at(2,a);
      box(x,36,226,96,22,on?cream:navy);
      letter(label,x,36,38,on?ink:cream);
      sheen((t-at(2,a))/22,x,36,226,96,22);
    }
  });
  for(const [x,a,title,n,expr,c] of [[326,total,'总价',23,'7×2 + 3×3',orange],[754,change,'找零',27,'50 − 23',cyan]]){
    punch(x,1186,slide(t,a,9)+.04*bump(t,a+7,10),()=>{
      panel(0,386,308,cream,22);
      tag('24H  ·  '+title,0,-94,260,64,34,c,ink);
      letter('¥'+n,0,5,94);
      for(let i=-9;i<=9;i++)box(i*18,70,10,3,1,navy);
      letter(expr,0,110,37,ink,mono);
    });
    burst(t,a,x,1186,206,176,c);
  }
}
function division(t){
  tag('整包 4 瓶 · 共 12 元',540,459,510,84,42,ink,cream);
  local(540,630,0,1,1,()=>{
    panel(0,834,176,night);
    if(t>=at(3,.27))typeLine(t,at(3,.27),at(3,.54),'print(12 / 4)',0,78);
    if(t<at(3,.27))letter('每瓶多少钱？',0,0,56,gold);
  });
  for(const [x,title,c] of [[306,'人脑预期',cream],[774,'Python 输出',gold]])
    tag(title,x,835,332,84,42,navy,c);
  punch(306,1020,pop(t,at(3,.31)),()=>{
    letter('3',0,0,220,navy,mono);tag('int',0,196,202,72,42,navy,white,mono);
  });
  if(t<decimal)letter('?',774,1020,174,cream);
  else{
    const p=slide(t,decimal+9,14);
    letter('3',774-118*p,1020,197,cream,mono);
    punch(834,1020,p,()=>letter('.0',0,0,197,gold,mono));
    punch(774,1216,pop(t,decimal+24)+.08*bump(t,at(3,.85),20),()=>{
      tag('多了个 .0 ?',0,0,350,82,44,ink,gold);
    });
    burst(t,decimal+14,830,1020,145,118,white);
  }
}
function fusion(t){
  tag('/ 真除法 · 整除也必出小数 float',540,480,864,110,46,gold,ink);
  sheen((t-at(4,.27))/34,540,480,864,110,55);
  const p=slide(t,at(4,.49),28);
  local(540,866-196*p,0,1,1,()=>{
    panel(0,820,184,night);
    code('12 / 4 → 3.0',0,83);
    sheen((t-at(4,.38))/34,0,0,820,184,38);
  });
  if(!p)return;
  const q=slide(t,merge-22,22);
  for(const side of [-1,1]){
    const x=540+side*(253*(1-q)+16*bump(t,merge-28,7));
    punch(x,974-48*sin(q*PI),p*(1-q*q),()=>{
      panel(0,312,258,side<0?cream:cyan);
      letter(side<0?'10':'3.5',0,-32,106,ink,mono);
      tag(side<0?'int 整数':'float 浮点数',0,78,256,60,32,ink,white);
    });
  }
  punch(540,974,p*(1-q),()=>letter('+',0,0,104,gold));
  burst(t,merge-4,540,974,405,200,mint,22);
  punch(540,974,pop(t,merge),()=>{
    glow(mint,5);letter('13.5',0,-47,196,mint,mono);
    g.shadowBlur=0;tag('float 浮点数',0,90,334,70,40,mint,ink);
  });
  reveal(t,merge+10,1246,()=>{panel(0,828,140,night);code('print(10 + 3.5) → 13.5',0,54)});
}
function warning(t,isZero){
  const a=isZero?zero:clash,word=isZero?'ZeroDivisionError':'TypeError';
  const line=isZero?'print(12 / 0)':'print("7" + 3)';
  const pulse=bump(t,a-54,26)+bump(t,a-26,26);
  local(540,514,0,1,1,()=>{
    panel(0,858,192,night);
    g.font='900 80px '+mono;
    const unit=g.measureText('0').width;
    [...line].forEach((s,i)=>{
      const hot=isZero?i>=9&&i<=11:i>=6&&i<=8;
      g.save();
      if(hot)glow(isZero?gold:red,4+18*pulse);
      g.fillStyle=hot?(isZero?'#ffed42':'#ff5566'):i<5?mint:white;
      g.fillText(s,(i-(line.length-1)/2)*unit,25);g.restore();
    });
  });
  if(t<a){
    tag(isZero?'除数不能为 0':'注意这对英文引号',540,758,666,112,56,gold,ink);
    return;
  }
  punch(540,758,1+.045*(1-slide(t,a,7)),()=>{
    panel(0,826,156,cream,16);
    box(0,0,800,132,9,cream,5,red);
    const size=isZero?73:98;
    letter(word,0,0,size,red,mono,768);
    if(t<a+11)for(const s of [-1,1]){
      g.save();g.beginPath();g.rect(-400,s*23+9*sin(t),800,15);g.clip();
      letter(word,s*15,0,size,s<0?cyan:ink,mono,768);g.restore();
    }
  },-4);
}
function divisionError(t){
  warning(t,true);
  punch(540,1068,1+.07*bump(t,zero,15),()=>{
    const d='M0 -162L166 -112Q175 94 0 169Q-175 94 -166 -112Z';
    path(d,navy);path(d,ink,18);path(d,gold,8);
    letter('÷ 0',0,-12,114,white);
    path('M-114 105L114 -122',ink,30);path('M-114 105L114 -122',red,19);
  });
  burst(t,zero,540,1060,255,183,cream);
  tag('除零错误 · 除数绝对不能为 0 !',540,1312,814,90,44,ink,gold);
}
function typeError(t){
  warning(t,false);
  const p=slide(t,clash-18,18),q=slide(t,at(7),20);
  const gap=270-80*p+36*bump(t,clash,14);
  for(const side of [-1,1]){
    const str=side<0,x=540+side*gap;
    punch(x,1070-66*q,1-.21*q+.04*bump(t,at(7,str?.07:.25),24),()=>{
      if(str){
        panel(0,268,206,cream,12);
        for(let i=-5;i<=5;i++)dot(i*22,-78,5,navy);
        letter('"7"',0,8,110,red,mono);
      }else{
        dot(0,0,124,ink);dot(0,0,114,gold);
        box(0,0,190,190,95,'#ffda62',6,orange);letter('3',0,0,128);
      }
      tag(str?'str 文字':'int 数字',0,155,242,66,37,ink,white);
    },side*(8-5*p));
  }
  if(!p)letter('+',540,1060,100,white);
  punch(540,1050-34*q,p,()=>{
    const bolt='M14 -88L-45 10H-9L-21 88L46 -16H9Z';
    path(bolt,gold);path(bolt,ink,7);
  });
  burst(t,clash,540,1040,157,160,gold);
  if(!q&&t>=clash)tag('类型冲突 !',540,1321,414,80,46,gold,ink);
  else local(540,1275,0,1,q,()=>{
    panel(0,832,188,night);
    tag('"7" 是文字',-185,-38,308,66,38,cream,ink);
    tag('3 是数字',185,-38,308,66,38,gold,ink);
    letter('文字和数字类型不同，无法直接相加',0,47,38,white);
    sheen((t-at(7,.58))/32,0,47,680,58,12);
  });
}
function recovery(t){
  tag('去掉英文引号',540,478,476,90,48,ink,gold);
  const p=slide(t,at(8,.08),36);
  local(540,714,0,1,1,()=>{
    panel(0,858,274,night);
    const line='print(7 + 3)';
    g.font='900 82px '+mono;
    const w=g.measureText('0').width;
    [...line].forEach((s,i)=>{
      g.fillStyle=i<5?mint:/\d/.test(s)?gold:white;
      g.fillText(s,(i-5.5+(i===6?0:i<6?p-1:1-p))*w,26);
    });
    for(const side of [-1,1])punch(w/2+side*(w+365*p),-24-245*p,1-p,()=>{
      letter('"',0,0,82,red,mono);
    },side*p*180);
  });
  burst(t,at(8,.08)+30,540,714,420,168,gold);
  reveal(t,at(8,.31),1264,()=>tag('两边都是数字 · 正常相加',0,0,718,94,46,navy,white));
  punch(540,1038,pop(t,solve),()=>{
    panel(0,716,242,cream);
    letter('→',-220,0,118);letter('10',0,0,172,ink,mono);
    path('M162 0L203 42L290 -48',emerald,28);
    sheen((t-solve-12)/29,0,0,716,242,38);
  });
  burst(t,solve,540,1038,404,164,white);
}
function summary(t){
  const mid=at(11),p=slide(t,mid,16);
  if(p<1)local(540,731-715*p,0,1,1,()=>{
    g.globalAlpha=1-p;
    panel(0,880,680,navy);
    letter('第 02 集（上）核心语法汇总',-112,-278,43,cream,heavy,585);
    tag('截图保存',297,-278,194,72,38,cream,ink);
    const rows=[
      [orange,'乘 *   /   除 /','键盘用英文 * 和 /，除数不能为 0','除以 0 会报 ZeroDivisionError'],
      [cyan,'12 / 4 → 3.0','/ 真除法必出小数 float','整数配小数，结果也是小数'],
      [mint,'"7" + 3  ×','套引号是文字，直接加数字','会报 TypeError（类型错误）']
    ];
    rows.forEach(([color,line,desc,note],i)=>{
      const a=recap[i];
      if(t<a)return;
      g.save();g.globalAlpha*=slide(t,a,10);
      local((i%2?1:-1)*32*(1-pop(t,a)),-133+178*i,0,1,1,()=>{
        box(0,0,806,162,23,night,4,color);
        punch(-335,0,pop(t,a+3),()=>tag('0'+(i+1),0,0,96,74,43,color,ink));
        letter(line,58,-47,44,color,mono,635);
        letter(desc,58,5,33,cream,heavy,649);
        letter(note,58,49,33,cream,heavy,649);
        sheen((t-a-11)/24,0,0,806,162,23);
      });
      g.restore();
    });
  });
  function quiz(){
    panel(0,880,224+92*p,white);
    const head=-71-27*p,foot=70+23*p;
    tag('评论区检验题',0,head,325,62,39,red,white);
    letter('➜',-213+10*sin(t/7),head,47,red);
    letter('print(8 / 2)',0,5,48+12*p,ink,mono,824);
    letter('会输出 4 还是 4.0？评论区写答案！',0,foot,43-p,ink,heavy,822);
    sheen((t-at(10,.8))/26,0,foot,810,60,10);
  }
  reveal(t,at(10),1265-685*p,quiz);
  if(!p)return;
  // Enter from below the moving quiz, including its shadow at every frame.
  const age=t-mid;
  punch(540,1390-320*p,p*(1+.04*bump(t,mid+8,8)),()=>{
    panel(0,880,440,navy);
    g.save();glow(gold,12);
    box(0,0,858,418,29,navy,6,gold);
    g.restore();
    tag('免费在线互动教程 · 边玩边学',0,-146,510,60,34,mint,ink);
    for(const side of [-1,1])sparkle(side*316,-146,27+5*sin(age/6+side),gold);
    g.save();glow(cyan,10);
    box(0,-32,808,96,24,night,3,cyan);
    g.restore();
    letter(tutorialUrl,0,-32,46,cyan,mono,778,0);
    sheen((age-8)%120/40,0,-32,808,96,24);
    ['3D 知识城','在线敲代码','免费零门槛'].forEach((label,i)=>
      tag(label,(i-1)*258,82,238,60,32,[gold,cyan,mint][i],ink));
    letter('浏览器直接打开 · 跟着顺顺动手实战',0,158,31,cream);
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
  const n=Number(Object.values(chunks).findLast(c=>t>=f(c.id)).id.slice(1));
  const wrong=n>=5&&n<=7,win=n===8&&t>=solve;
  const son=wrong?'error':win?'cheer':[9,11].includes(n)?'ending':
    [1,3,10].includes(n)?'confused':n===4||t>=total?'aha':'listen';
  const dad=win||n>=9?'approve':[2,4,5,7].includes(n)?'point':'explain';
  return {son,dad,shake:4*sin(t*1.9)*bump(t,n===5?zero:clash,14)};
}
function icon(state){
  if(['listen','explain'].includes(state))return;
  const color=({error:red,point:'#2461e9',confused:gold,aha:gold,ending:gold})[state]||emerald;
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
    const penalty=(/print(\([^)]*)?$/.test(a)?1500:0)
      +(/^[，。！？、；：）”.,)]/.test(b)||/[（“(]$/.test(a)?2000:0)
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
  [0,0,emerald,coverIntro,0],
  [at(1),10,emerald,act1Shot,1],
  [at(2),11,navy,checkout,1],
  [at(3),10,cream,division,2,'split'],
  [at(4),11,navy,fusion,2],
  [at(5),0,red,divisionError,3],
  [at(6),0,red,typeError,4],
  [at(8),10,emerald,recovery,4],
  [at(9),10,emerald,summary,5]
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
    const top=act?365:160;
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
