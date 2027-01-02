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

const city='CITY 02 · 24 小时便利店';
function drawBackdrop(t,color){
  const split=color===cream, dark=color===navy;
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
  letter('第 02 课（上） · '+VO.acts[act-1].chapter,341,79,29,cream);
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
function code(line,y,size,shown=line.length,focus='',max=1060){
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
function coverIntro(t){

  tag('看见 Python · 知识城',291,148,390,74,36,ink,cream)
  tag('STAGE 1 · 入门基础',690,148,366,74,33,cream,ink)
  box(331,295,470,122,61,ink)
  box(331,295,454,106,53,ink,4,gold)
  letter('第 02 课（上）',343,295,60,gold)
  tag(city,807,295,432,90,36,orange,ink)
  g.save();g.textAlign='left'
  letter('四则运算与两类报错',96,449,76,ink,heavy,924,.14)
  letter('四则运算与两类报错',96,445,76,cream,heavy,924,.044)
  g.restore()
  tag('* / 算账 · 小数 float · ZeroDivisionError · TypeError',555,566,918,76,30,navy,cream)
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
  for(const [i,s] of ['total = rice * 2 + cola * 3','change = 50 - total'].entries()){
    g.font='900 34px '+mono;
    punch(1190+g.measureText(s).width/2,661+i*66,1,()=>code(s,0,34));
  }
  tag('运算符入门 · 18 站 3D 知识城',1450,878,588,84,36,gold,ink);
}
function act1Shot(t){
  tag('Python 算账入门 · 第 02 课（上）',670,202,706,86,40,cream,ink);
  g.drawImage(crest,265,274,405,94.5);
  letter('键盘上没有 × 和 ÷？',881,325,51,white);
  for(const side of [-1,1]){
    const x=670+side*274,a=flip+side*5,c=side<0?orange:cyan;
    const shake=sin(t*.9)*bump(t,a-78,58);
    flap(t,a,x,607,314,290,()=>{
      punch(0,0,1.18+.06*bump(t,a,18),()=>{
        if(t>=a)glow(c,30);
        box(0,19,304,276,54,ink);box(0,0,304,276,54,t<a?cream:c,10);
        g.shadowBlur=0;
        letter((t<a?'×÷':'*/')[side<0?0:1],0,0,212,ink,mono);
      },side*4+shake*6);
    });
    burst(t,a,x,607,237,222,white);
    punch(x,903,1,()=>tag(t<a?'?':side<0?'英文星号':'英文斜杠',0,0,240,80,44,ink,t<a?gold:c),shake*10);
  }
}
function checkout(t){
  ['+','-','×','÷'].forEach((s,i)=>{
    const x=244+i*284,c=[cream,cream,orange,cyan][i],a=at(2,[.02,.05,.13,.21][i]);
    punch(x,217,1+.06*bump(t,a,15),()=>{
      box(0,8,246,124,26,ink);box(0,0,246,124,26,c,6);
      letter(s,-58,0,58);letter('→',0,0,41);
      letter('+-*/'[i],58,0,68,ink,mono);
      sheen((t-a)/22,0,0,246,124,26);
    });
  });
  local(670,501,0,1,1,()=>{
    panel(0,1128,370,night);
    tag('24H  ·  便利店收银台',0,-141,380,58,30,emerald,white);
    const rows=[['rice = 7',.29,.36],['cola = 3',.4,.47],['total = rice * 2 + cola * 3',.56,.73],['change = 50 - total',.79,.91]];
    rows.forEach(([line,a,b],i)=>{
      if(t>=at(2,a))typeLine(t,at(2,a),at(2,b),line,-66+i*70,51);
    });
    if(t<at(2,.29))letter('饭团  ¥7    ·    可乐  ¥3',0,18,48,gold);
  });
  // The purchase stays on the register until the receipts replace it.
  const basket=1-slide(t,total-12,12);
  local(670,836,0,1,basket,()=>{
    box(0,0,1100,238,32,ink,4,emerald);
    tag('购物清单',0,-78,242,60,34,gold,ink);
    for(const [x,label,a] of [[-350,'饭团 × 2',.29],[0,'可乐 × 3',.4],[350,'实付 ¥50',.49]]){
      const on=t>=at(2,a);
      box(x,36,302,96,22,on?cream:navy);
      letter(label,x,36,38,on?ink:cream);
      sheen((t-at(2,a))/22,x,36,302,96,22);
    }
  });
  for(const [x,a,title,n,expr,c] of [[381,total,'总价',23,'7×2 + 3×3',orange],[959,change,'找零',27,'50 − 23',cyan]]){
    punch(x,838,slide(t,a,9)+.04*bump(t,a+7,10),()=>{
      panel(0,526,238,cream,22);
      tag('24H  ·  '+title,0,-75,256,53,31,c,ink);
      letter('¥'+n,0,-1,80);
      for(let i=-9;i<=9;i++)box(i*22,49,10,3,1,navy);
      letter(expr,0,84,36,ink,mono);
    });
    burst(t,a,x,838,266,139,c);
  }
}

function division(t){
  g.save();g.beginPath();g.roundRect(72,128,1196,872,42);g.clip();
  for(const side of [-1,1]){
    const x=side<0?72:670;
    g.fillStyle=side<0?cream:emerald;g.fillRect(x,128,598,872);
    g.globalAlpha=.08;g.fillStyle=side<0?darkBars:lightBars;
    g.fillRect(x,128,598,872);g.globalAlpha=1;
  }
  glow(mint,20);box(670,564,9,872,0,mint);g.restore();
  tag('整包 4 瓶 · 共 12 元',670,198,510,84,42,ink,cream);
  local(670,360,0,1,1,()=>{
    panel(0,1030,156,night);
    if(t>=at(3,.27))typeLine(t,at(3,.27),at(3,.54),'print(12 / 4)',0,78);
    if(t<at(3,.27))letter('每瓶多少钱？',0,0,56,gold);
  });
  for(const [x,title,c] of [[371,'人脑预期',cream],[969,'Python 输出',gold]])
    tag(title,x,530,332,84,42,navy,c);
  punch(371,725,pop(t,at(3,.31)),()=>{
    letter('3',0,0,220,navy,mono);tag('int',0,196,202,72,42,navy,white,mono);
  });
  if(t<decimal)letter('?',969,725,174,cream);
  else{
    const p=slide(t,decimal+9,14);
    letter('3',969-118*p,725,197,cream,mono);
    punch(1029,725,p,()=>letter('.0',0,0,197,gold,mono));
    punch(969,917,pop(t,decimal+24)+.08*bump(t,at(3,.85),20),()=>{
      tag('多了个 .0 ?',0,0,350,82,44,ink,gold);
    });
    burst(t,decimal+14,1029,725,145,118,white);
  }
}
function fusion(t){
  tag('/ 真除法 · 整除也必出小数 float',670,216,1012,100,46,gold,ink);
  sheen((t-at(4,.27))/34,670,216,1012,100,55);
  const p=slide(t,at(4,.49),28);
  local(670,581-200*p,0,1,1,()=>{
    panel(0,1030,156,night);
    code('12 / 4 → 3.0',0,83);
    sheen((t-at(4,.38))/34,0,0,1030,156,38);
  });
  if(!p)return;
  const q=slide(t,merge-22,22);
  for(const side of [-1,1]){
    const x=670+side*(308*(1-q)+16*bump(t,merge-28,7));
    punch(x,662-48*sin(q*PI),p*(1-q*q),()=>{
      panel(0,398,246,side<0?cream:cyan);
      letter(side<0?'10':'3.5',0,-32,106,ink,mono);
      tag(side<0?'int 整数':'float 浮点数',0,78,256,60,32,ink,white);
    });
  }
  punch(670,662,p*(1-q),()=>letter('+',0,0,104,gold));
  burst(t,merge-4,670,662,405,200,mint,22);
  punch(670,662,pop(t,merge),()=>{
    glow(mint,5);letter('13.5',0,-47,196,mint,mono);
    g.shadowBlur=0;tag('float 浮点数',0,90,334,70,40,mint,ink);
  });
  reveal(t,merge+10,912,()=>{panel(0,1080,122,night);code('print(10 + 3.5) → 13.5',0,62)});
}
function warning(t,isZero){
  const a=isZero?zero:clash,word=isZero?'ZeroDivisionError':'TypeError';
  const line=isZero?'print(12 / 0)':'print("7" + 3)';
  const pulse=bump(t,a-54,26)+bump(t,a-26,26);
  local(670,242,0,1,1,()=>{
    panel(0,1082,174,night);
    g.font='900 91px '+mono;
    const unit=g.measureText('0').width;
    [...line].forEach((s,i)=>{
      const hot=isZero?i>=9&&i<=11:i>=6&&i<=8;
      g.save();
      if(hot)glow(isZero?gold:red,4+18*pulse);
      g.fillStyle=hot?(isZero?'#ffed42':'#ff5566'):i<5?mint:white;
      g.fillText(s,(i-(line.length-1)/2)*unit,28);g.restore();
    });
  });
  if(t<a){
    tag(isZero?'除数不能为 0':'注意这对英文引号',670,469,666,112,56,gold,ink);
    return;
  }
  punch(670,469,1+.045*(1-slide(t,a,7)),()=>{
    panel(0,1040,146,cream,16);
    box(0,0,1014,122,9,cream,5,red);
    const size=isZero?90:98;
    letter(word,0,0,size,red,mono,978);
    if(t<a+11)for(const s of [-1,1]){
      g.save();g.beginPath();g.rect(-500,s*23+9*sin(t),1000,15);g.clip();
      letter(word,s*15,0,size,s<0?cyan:ink,mono,978);g.restore();
    }
  },-4);
}
function divisionError(t){
  warning(t,true);
  punch(670,740,0.87+.05*bump(t,zero,15),()=>{
    const d='M0 -162L166 -112Q175 94 0 169Q-175 94 -166 -112Z';
    path(d,navy);path(d,ink,18);path(d,gold,8);
    letter('÷ 0',0,-12,114,white);
    path('M-114 105L114 -122',ink,30);path('M-114 105L114 -122',red,19);
  });
  burst(t,zero,670,737,255,183,cream);
  tag('除零错误 · 除数绝对不能为 0 !',670,951,944,76,44,ink,gold);
}
function typeError(t){
  warning(t,false);
  const p=slide(t,clash-18,18),q=slide(t,at(7),20);
  const gap=339-148*p+36*bump(t,clash,14);
  for(const side of [-1,1]){
    const str=side<0,x=670+side*gap;
    punch(x,711-26*q,1-.21*q+.04*bump(t,at(7,str?.07:.25),24),()=>{
      if(str){
        panel(0,268,206,cream,12);
        for(let i=-5;i<=5;i++)dot(i*22,-78,5,navy);
        letter('"7"',0,8,110,red,mono);
      }else{
        dot(0,0,124,ink);dot(0,0,114,gold);
        box(0,0,190,190,95,'#ffda62',6,orange);letter('3',0,0,128);
      }
      if(!q)tag(str?'str 文字':'int 数字',0,160,242,62,35,ink,white);
    },side*(8-5*p));
  }
  if(!p)letter('+',670,711,100,white);
  punch(670,711-26*q,p,()=>{
    const bolt='M14 -88L-45 10H-9L-21 88L46 -16H9Z';
    path(bolt,gold);path(bolt,ink,7);
  });
  burst(t,clash,670,712,157,160,gold);
  if(!q&&t>=clash)tag('类型冲突 !',670,949,414,80,46,gold,ink);
  else local(670,894,0,1,q,()=>{
    panel(0,1086,172,night);
    tag('"7" 是文字',-185,-38,308,66,38,cream,ink);
    tag('3 是数字',185,-38,308,66,38,gold,ink);
    letter('文字和数字类型不同，无法直接相加',0,47,38,white);
    sheen((t-at(7,.58))/32,0,47,680,58,12);
  });
}
function recovery(t){
  tag('去掉英文引号',670,207,476,90,48,ink,gold);
  const p=slide(t,at(8,.08),36);
  local(670,426,0,1,1,()=>{
    panel(0,1076,242,night);
    const line='print(7 + 3)';
    g.font='900 82px '+mono;
    const w=g.measureText('0').width;
    [...line].forEach((s,i)=>{
      g.fillStyle=i<5?mint:/\d/.test(s)?gold:white;
      g.fillText(s,(i-5.5+(i===6?0:i<6?p-1:1-p))*w,26);
    });
    for(const side of [-1,1])punch(w/2+side*(w+450*p),-24-245*p,1-p,()=>{
      letter('"',0,0,82,red,mono);
    },side*p*180);
  });
  burst(t,at(8,.08)+30,670,426,420,168,gold);
  reveal(t,at(8,.31),913,()=>tag('两边都是数字 · 正常相加',0,0,718,94,46,navy,white));
  punch(670,704,pop(t,solve),()=>{
    panel(0,912,224,cream);
    letter('→',-220,0,118);letter('10',0,0,172,ink,mono);
    path('M162 0L203 42L290 -48',emerald,28);
    sheen((t-solve-12)/29,0,0,912,224,38);
  });
  burst(t,solve,670,704,404,164,white);
}
function summary(t){
  const mid=at(11),p=slide(t,mid,16);
  if(p<1)local(670,420-624*p,0,1,1,()=>{
    g.globalAlpha=1-p;
    panel(0,1154,558,navy);
    letter('第 02 课（上）核心语法汇总',-112,-218,48,cream);
    tag('截图保存',405,-218,222,68,36,cream,ink);
    const rows=[
      [orange,'× → *   ÷ → /','键盘用英文 * 和 /，除数不能为 0','除以 0 会报 ZeroDivisionError'],
      [cyan,'12 / 4 → 3.0','/ 真除法必出小数 float','整数配小数，结果也是小数'],
      [mint,'"7" + 3  ×','套引号是文字，直接加数字','会报 TypeError（类型错误）']
    ];
    rows.forEach(([color,line,desc,note],i)=>{
      const a=recap[i];
      if(t<a)return;
      local((i%2?1:-1)*32*(1-pop(t,a)),-91+141*i,0,1,1,()=>{
        g.globalAlpha*=slide(t,a,10);
        box(0,0,1092,126,23,night,4,color);
        punch(-479,0,pop(t,a+3),()=>tag('0'+(i+1),0,0,94,72,41,color,ink));
        letter(line,-231,0,44,color,mono,353);
        box(-29,0,3,80,1,color);
        letter(desc,253,-25,32,cream,heavy,516);
        letter(note,253,25,32,cream,heavy,516);
        sheen((t-a-11)/24,0,0,1092,126,23);
      });
    });
  });
  // The moving quiz is the boundary between the departing recap and tutorial.
  const y=850-536*p,h=240+84*p;
  punch(670,y,slide(t,at(10),10),()=>{
    card(0,0,1156,h,40,white,8);
    tag('评论区检验题',-46,-70-30*p,312,62,38,red,white);
    local(148+8*sin(t/7),-70-30*p,0,1,1,()=>path('M-28 0H28M8 -20L28 0L8 20',red,12));
    letter('print(8 / 2)',0,8,66+34*p,ink,mono);
    letter('会输出 4 还是 4.0？评论区写答案！',0,79+31*p,44);
    sheen((t-at(10,.8))/26,0,79,810,60,10);
  });
  if(!p)return;
  punch(670,y+h/2+48+231,1,()=>{
    box(0,0,1196,462,44,ink);
    g.save();glow('#ffe79f',26);box(0,0,1174,440,36,night,7,gold);g.restore();
    tag('免费在线互动教程 · 边玩边学',0,-151,568,66,36,mint,ink);
    for(const k of [-1,1]){
      sparkle(k*336,-152,26+5*sin((t-mid)/6+k),gold);
      sparkle(k*385,-173,12,white);
    }
    g.save();glow(cyan,19);box(0,-28,1088,124,31,navy,5,cyan);g.restore();
    letter(tutorialUrl,0,-28,54,'#79e5ff',mono,1040);
    ['3D 知识城','在线敲代码','免费零门槛'].forEach((s,i)=>tag(s,(i-1)*300,97,259,64,33,gold,ink));
    letter('浏览器直接打开 · 跟着顺顺动手实战',0,174,31,cream);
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
  ['计算，','乘号“×”'],['忙'],['-，','*，'],['和','可乐，'],
  ['2','3，'],['元，'],['3.0，'],['规则：','真除法，'],
  ['小数，','3.5，'],['规矩：'],['报','Error'],['，'],
  [')，','红'],['文字，','数字，'],['文字','，','Error'],['写成','，','数字，'],
  ['的','，'],['里',')'],[],['，'],['，']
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
      if(kind==='split')g.rect(670*(1-p),0,1920*p,1080);
      else g.rect(1920*(1-p),0,1920,1080);
      g.clip();
    }
    drawBackdrop(t,color);
    if(act){
      header(act);
      g.beginPath();g.rect(72,128,1196,872);g.clip();
      if(color===navy)box(670,564,1192,868,42,'#101f32d9',4,'#2b435e');
    }
    draw(t);
    g.restore();
  }
  if(t>=at(1)){
    const sub=subtitles.find(s=>t>=Math.round(s.t0*fps)&&t<Math.round(s.t1*fps));
    dock(t,sub);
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
