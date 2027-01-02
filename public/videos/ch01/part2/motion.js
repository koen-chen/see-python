'use strict';
const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
const ink='#111d2b', navy='#152c4e', terracotta='#e85d3f', night='#0e1b2a', gold='#ffbe3b', cream='#fff6e3',
      cyan='#38bdf8', mint='#34d399', green='#0fa97f', red='#e63946', white='#fff';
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
function hangingTag(label,x,y,w,h,bg,fg,angle,reach=0,drop=1){
  local(x,y,angle,1,1,()=>{
    const a=w/2,b=h/2;
    const loop='M0 0 C-75 30 -46 114 16 91 Q61 67 0 0';
    local(-a+38,0,0,1,drop,()=>{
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
const qa=[[0,15],[1,.55],[2,.28],[2,.575],[2,.89],[3,.83],[4,.43],[4,.91],
  [5,.48],[5,.89],[6,.45],[6,.89],[7,.74],[8,.31],[8,.62],[8,.94],
  [9,.78],[10,.35],[10,.655],[10,.93],[11,.46],[11,.81],[13,.79],[14,.65]];
window.QA_TIMES=qa.map(([n,p],i)=>['qa'+String(i+1).padStart(2,'0'),(n===0?p:at(n,p))/fps]);

const peel=at(2,.52),hook=at(2,.63),scan=at(4,.28),found=at(4,.51);
const backup=at(4,.69),move=at(5,.38),lock=at(6,.09),snap=at(6,.54);
const strike=at(8,.23),pile=at(8,.46),slam=at(8,.55),restore=at(8,.66);
const vault=at(10,.60),land=at(10,.71),run=at(11,.77);
const recap=[.06,.25,.44,.63,.82].map(p=>at(12,p));
const cues=[];
function hit(frame,suara,db=-19,nada=0,ulang=1,jarak=.07){
  cues.push({frame,suara,db,nada,ulang,jarak});
}
hit(2,'pop',-20,1);
for(const frame of [at(1),at(2),at(3),at(5),restore,at(9),at(11),at(12),at(14)])hit(frame,'whoosh');
for(const [n,p] of [[1,.27],[1,.42],[1,.62],[2,.44],[3,.43],[11,.32],[11,.48]])
  hit(at(n,p),'tik',-24,2,6,.085);
for(const [n,p] of [[1,0],[1,.75],[2,.09],[2,.82],[3,.12],[4,.86],[6,.34],
                    [8,.76],[9,.22],[10,.12],[10,.61],[11,.17],[13,0]])
  hit(at(n,p),'pop',-20,1);
for(const frame of [hook+14,found,backup+24,at(6,.76),at(8,.87),at(10,.84),run,at(12,.98),at(14)+6])
  hit(frame,'ding',-18);
for(const [frame,sound,pitch=0] of [
  [peel,'karet'],[peel+8,'desir'],[hook,'plop',3],[scan,'desir'],[backup,'whoosh'],
  [backup+20,'plop'],[move,'karet'],[move+46,'plop'],[lock+8,'ketuk',-4],[snap,'kaca'],
  [at(7),'glitch'],[at(7,.26),'ketuk'],[at(7,.56),'ketuk',3],[strike,'pegas',-4],
  [pile+14,'plop'],[slam,'glitch',-3],[slam+3,'pegas'],[restore+14,'ketuk'],
  [at(10,.55),'swell'],[vault,'desir'],[land,'plop',4],[run-12,'swell'],[run+3,'kaca',5],
  [at(13,.8),'karet'],[at(14)+6,'kaca']])hit(frame,sound,-20,pitch);
recap.forEach((frame,i)=>hit(frame,'ketuk',-21,i));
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

function bakeryShop(ctx,tone,cutouts){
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
  block(34,198,832,6,3);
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
  box(540,1812,340,48,24,ink,2,'#fff6e360');
  letter('CITY 01 · 面包店',540,1812,26,cream);
  g.save();
  if(t>=at(14))glow(gold,16+5*sin((t-at(14))/9));
  box(540,1874,816,54,27,ink,3,gold);
  g.restore();
  tag('在线互动教程',258,1874,216,38,24,gold,ink);
  letter(tutorialUrl,648,1874,28,cream,mono,540,0);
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
      g.fillStyle=({old_price:cyan,stock:mint,print:mint,name:cyan,price:gold,'=':gold,pric:cream})[p]||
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
function confetti(t,start){
  for(let i=0;i<24;i++){
    const p=ramp(t,start+i%5,38+i%8);
    if(!p||p===1)continue;
    const side=i%2?1:-1,dx=48+i*73%100,dy=172+i*97%243;
    local(540+side*(412-dx*4*p*(1-p)),840-dy*4*p*(1-p),side*510*p,1-p*p,1-p*p,()=>{
      const c=[gold,red,cyan,white,navy,mint,ink][i%7];
      if(i%4<2)path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',c);
      else box(0,0,12,29,2,c);
    });
  }
}

const original='price = 10',savePrice='old_price = price',discount='price = 8';
function banner(t,start,y,text,bg=mint,fg=ink,w=814){
  reveal(t,start,y,()=>{
    tag(text,0,0,w,100,50,bg,fg);
    sheen((t-start-12)/32,0,0,w,100,50);
  });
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
  box(540,468,860,116,58,ink,4,gold);
  letter('第 01 课（下） · 变量与注释',540,468,56,gold);
  sheen(ramp(t,8,26),540,468,860,116,58);
  box(540,574,680,66,33,terracotta,5);
  letter('改了新值，原价为什么还是 10？',540,574,35,cream);
  local(540,955,0,1,1,()=>panel(0,860,600,cream,48));
  dot(540,855,167,terracotta);
  dot(540,855,151,cream);
  local(540,855,0,680/560,680/560,()=>{
    g.translate(-450,-105);
    // Shorten the long street baseline to fit the poster.
    g.beginPath();g.rect(130,0,640,198);g.clip();
    bakeryShop(g,navy,false);
  });
  box(540,971,780,8,4,navy);
  for(const [x,y,r,c] of [[247,746,34,gold],[815,724,24,navy],[886,772,16,gold],[161,880,20,terracotta]])
    sparkle(x,y,r*(1+.18*sin(t/5+x)),c);
  box(540,1100,760,92,24,night);
  local(540,1100,0,1,1,()=>code('old_price = price   price = 8',0,38));
  tag('CITY 01 · 面包店  |  重新赋值 · 独立留底 · #',540,1196,760,62,30,gold,ink);
}
function puzzle(t){
  punch(540,452,.92+.08*pop(t,at(1)),()=>{
    panel(0,796,90,navy);
    letter('90% 新手都会猜错 · 第 01 课（下）',0,0,46,cream,heavy,752);
  },-3);
  box(540,613,704,138,34,cream,8);
  g.drawImage(crest,300,549,480,128);
  sheen((t-at(1))/42,540,613,704,138,34);
  local(540,892,0,1,1,()=>{
    panel(0,844,358,night);
    [original,savePrice,discount].forEach((s,i)=>{
      const a=at(1,[.27,.42,.62][i]);
      const y=(i-1)*104;
      dot(-375,y,10,t<a?navy:[gold,cyan,mint][i]);
      if(t>=a)typeLine(t,a,at(1,[.39,.59,.73][i]),s,y,62);
      else if(!i)box(-180,y,7,58,3,t%30<16?mint:navy);
      else box(0,y,320+i*40,6,3,navy);
    });
  });
  local(540,1242,0,1,1,()=>{
    panel(0,770,236,cream);
    letter('old_price  →',0,-56,63,navy,mono);
    punch(0,46,.92+.08*pop(t,at(1,.75)),()=>letter('10 ?  还是  8 ?',0,0,83,ink));
    for(const k of [-1,1]){
      const a=t*.065+k;
      letter('?',k*(419+9*cos(a)),58*sin(a),45,navy,mono);
    }
    local(0,-53,0,.67,.21,()=>ticks(0,0,472,terracotta,t/10));
  });
}
function pair(t,keep){
  const start=keep?at(3,.43):at(2,.44);
  local(540,521,0,1,1,()=>{
    panel(0,842,236,night);
    code(original,-52,65);
    if(t>=start)typeLine(t,start,keep?at(3,.74):at(2,.52),keep?savePrice:discount,51,64);
    else box(0,51,308,6,3,navy);
  });
}
// A detached loop travels with the tag. The cord extends only at the hooks.
function transfer(t,a,b,x0,x1,y0,y1,lift,reach0,reach1){
  const p=ramp(t,a,b-a),u=p*p*(3-2*p),arc=4*p*(1-p);
  const settle=t<b?0:1-spring(ramp(t,b,29));
  const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-lift*arc;
  const cord=reach0*(1-slide(t,a,7))+reach1*slide(t,b-7,7);
  burst(t,a,x0,y0,170,80,cream);
  burst(t,b,x1,y1,181,84,mint);
  hangingTag('price',x,y+12*settle*p,274,96,gold,ink,
    -4+arc*(38*p-23)+12*p*settle,cord,.77);
}
function reassign(t){
  pair(t,false);
  const dim=slide(t,peel,28);
  g.save();g.globalAlpha=1-.74*dim;coin(10,318,990,123);g.restore();
  punch(762,990,pop(t,at(2,.42)),()=>{
    dot(0,0,130,mint);coin(8,0,0,123);
    sheen((t-hook)/27,0,0,222,222,111);
  });
  punch(318,810,pop(t,at(2,.09)),()=>transfer(t,peel,hook,0,444,0,0,80,115,115));
  sheen((t-at(2,.32))/32,318,990,220,220,110);
  reveal(t,hook+14,1195,()=>tag('print(price) → 8',0,0,686,97,59,cream,ink,mono));
  banner(t,at(2,.82),1326,'重新赋值 · 同一时刻只指一个值');
}
function keepValue(t){
  pair(t,true);
  const p=slide(t,scan,found-scan),fade=1-slide(t,found+18,14);
  if(t>=scan&&fade){
    g.save();g.globalAlpha=fade;glow(cyan,18);
    g.font='900 64px '+mono;
    const x=540+(g.measureText(savePrice).width-g.measureText('price').width)/2;
    box(x,613,194,7,3,cyan);
    const dx=(540-x)*p,dy=160*p;
    path(`M${x} 625l${dx} ${dy}`,cyan,8);
    local(x+dx,625+dy,55,1,1,()=>path('M-20 -14L0 18L20 -14L0 -8Z',cyan));
    g.restore();
  }
  for(const delay of [0,14]){
    const q=ramp(t,found+delay,38);
    if(!q||q===1)continue;
    g.save();g.globalAlpha=1-q;
    g.beginPath();g.arc(540,960,170+91*q,0,2*PI);g.strokeStyle=cyan;g.lineWidth=8;g.stroke();g.restore();
  }
  coin(10,540,960,171);
  sheen((t-found)/32,540,960,313,313,156);
  punch(803,785,pop(t,at(3,.12)),()=>hangingTag('price',0,0,266,100,gold,ink,6,-61,.87));
  burst(t,backup+20,316,778,236,116,mint);
  const q=slide(t,backup,20);
  punch(316-380*(1-q),778-68*sin(PI*q),q,()=>{
    hangingTag('old_price',0,0,363,100,cyan,ink,-6-15*(1-q)+10*(1-spring(ramp(t,backup+20,24))),304,.85);
  });
  banner(t,at(4,.86),1282,'给当前值 10 多贴一张新标签',gold);
}
function padlock(t){
  punch(159,927,pop(t,lock-9),()=>{
    local(0,-23*(1-slide(t,lock,8)),0,1,1,()=>{
      path('M-24 4V-24A24 24 0 0 1 24 -24V4',ink,17);
      path('M-24 4V-24A24 24 0 0 1 24 -24V4',cream,7);
    });
    box(0,19,87,74,14,mint,8);dot(0,12,10,ink);box(0,26,9,22,4,ink);
  });
  burst(t,lock+8,159,927,69,79,green,8);
}
function split(t){
  local(540,515,0,1,1,()=>{
    panel(0,850,214,night);code(discount,-43,71);
    for(const i of [0,1])local(i?211:-193,49,0,1,1,()=>code(i?'print(price)':'print(old_price)',0,38));
  });
  for(const i of [0,1]){
    const x=i?766:314;
    box(x,911,402,512,40,i?navy:white,8);
    coin(i?8:10,x,957,119);
    sheen((t-(i?move+46:lock))/25,x,957,218,218,109);
    punch(x,1119,pop(t,at(6,i?.69:.61)),()=>tag(i?'→ 8':'→ 10',0,0,253,78,55,i?gold:cyan,ink,mono));
  }
  hangingTag('old_price',314,718,356,96,cyan,ink,-3,146);
  transfer(t,move,move+46,560,766,854,746,18,-57,119);
  padlock(t);
  const show=at(6,.34),breakup=slide(t,snap,12);
  if(t>=show&&breakup<1){
    local(540+8*sin(t*2)*bump(t,snap-18,18),796,0,1,1,()=>{
      g.save();g.setLineDash([16,13]);g.lineDashOffset=-t*3;
      for(const k of [-1,1])path(`M${k*218} -6V26H${k*218*breakup}`,red,8);
      g.restore();
      punch(0,26,(1-breakup)*pop(t,show),()=>tag('绑在 price 上 ×',0,0,327,68,36,red,white));
    });
  }
  burst(t,snap,540,822,162,89,red,14);
  banner(t,at(6,.76),1291,'各指各的值 · 完全互不联动 ✓',navy,cream);
}

function wrongOrder(t){
  const second=t>=at(8)?t>=pile:t>=at(7,.56);
  const shock=t<slam?at(7):slam;
  local(540+9*cos(t*2)*(1-slide(t,shock,9)),524,0,1,1,()=>{
    box(0,0,846,246,36,night,10,ink);
    box(0,0,820,220,26,night,5,red);
    for(const [i,line] of [discount,savePrice].entries()){
      const y=i?50:-50;
      if(second===!!i)box(0,y,784,88,16,'#70263b');
      letter(i?'②':'①',-342,y,46,white);
      local(35,y,0,1,1,()=>code(line,0,59));
    }
  });
  g.save();g.globalAlpha=1-.72*slide(t,strike+12,24);
  coin(10,282,940,126);g.restore();
  punch(282,940,pop(t,strike,9),()=>{
    for(const c of [ink,red])path('M-94 -94L94 94M-94 94L94 -94',c,c===ink?42:28);
  });
  coin(8,704,940,128);
  const p=slide(t,strike-21,21);
  hangingTag('price',282+530*p,752-20*sin(p*PI),267,93,gold,ink,-4+10*p,110-80*p,.83);
  punch(485,752,pop(t,pile,14),()=>hangingTag('old_price',0,0,314,94,cyan,ink,-5,300,.91));
  burst(t,pile+14,704,940,157,141,white);
  if(t<slam){
    letter('?',540,1220+8*sin(t/8),146,cream);
    ticks(540,1220,146,ink,t/8);
  }else{
    punch(540,1182,1+.18*(1-slide(t,slam,7)),()=>{
      box(0,0,682,128,18,white,10);
      letter('原价 10 丢了 !',0,0,88,red);
    },-6);
    reveal(t,slam+6,1337,()=>tag('先改了 8，再留底只剩 8',0,0,700,85,49,ink,cream));
  }
}
function recovery(t){
  tag('price = 10',540,459,484,92,55,cream,ink,mono);
  for(const i of [0,1]){
    const mid=restore+10+i*4,correct=t>=mid;
    flap(t,mid,540,617+170*i,848,145,()=>{
      panel(0,848,145,night);
      if(correct)tag(i?'② 再改价':'① 先留底',-283,0,221,74,38,i?gold:cyan,ink);
      const order=correct?[savePrice,discount]:[discount,savePrice];
      local(correct?117:0,0,0,1,1,()=>code(order[i],0,52));
    });
    punch(i?757:323,1044,pop(t,at(8,.76)+i*9),()=>{
      panel(0,393,224,i?gold:cyan);
      letter(i?'price':'old_price',0,-47,54,ink,mono);
      letter(i?'→ 8 ✓':'→ 10 ✓',0,47,67,navy);
    });
  }
  banner(t,at(8,.87),1295,'严格从上往下 · 先留底，再改新值 ✓',mint,ink,862);
}

const script=['# 商品下午特价牌','name = "菠萝包"',original,savePrice,discount,
  'stock = 4','print(name, old_price, price, stock)'];
function comment(t){
  const note=at(10,.12),lit=t>=note;
  if(t<note)reveal(t,at(9,.22),478,()=>tag('?  隔几天怎么一眼看懂？',0,0,699,115,54,cream,ink));
  else punch(540,477,pop(t,note),()=>{
    box(0,0,766,111,16,gold,8);
    path('M318 55L383 -8V55Z',cream);
    letter('# comment · 给人类看的注释',-8,0,49,ink,heavy,695);
  },-2);
  local(540,894,0,1,1,()=>{
    panel(0,859,623,night);
    for(let i=0;i<5;i++){
      const y=-188+i*108;
      if(!i&&lit)box(48,y,706,91,16,'#37342c',4,gold);
      if(i===1&&t>=land)box(48,y,706,91,16,navy,4,mint);
      letter('0'+(i+1),-329,y,30,i?cream:gold,mono);
      local(49,y,0,1,1,()=>{
        if(i)code(script[i],0,60);
        else letter(script[0],0,0,63,'#8aa89c',mono);
      });
    }
  });
  sheen((t-note-12)/37,588,706,700,90,16);
  if(t>=at(10,.55)){
    const q=ramp(t,vault,land-vault);
    // Bend out into the gutter, clear of both line numbers and the comment.
    const point=p=>[133+31*sin(PI*p),621+193*p];
    const [x,y]=t<vault?[133,600+21*slide(t,vault-20,20)]:point(q);
    g.save();glow(gold,16);
    g.beginPath();
    for(let i=0;i<=20;i++)g.lineTo(...point(i*q/20));
    g.strokeStyle=gold;g.lineWidth=6;g.stroke();
    local(x,y,0,1,1,()=>path('M-12 -16L17 0L-12 16Z',gold));
    g.restore();
    burst(t,land,133,814,49,45,gold,8);
    reveal(t,at(10,.61),618,()=>tag('自动跳过 ↷',0,0,305,64,39,gold,ink));
  }
  banner(t,at(10,.84),1310,'# 注释只给人看 · 不显示 · 不报错 ✓',mint,ink,855);
}
function capstone(t){
  const stock=at(11,.32),print=at(11,.48);
  local(540,689,0,1,1,()=>{
    panel(0,866,574,night);
    script.forEach((s,i)=>{
      const y=(i-3)*77;
      if(i===(t<stock?-1:t<print?5:6))box(0,y,834,72,17,navy,3,i===5?gold:mint);
      if(i===0)letter(s,0,y,51,'#8aa89c',mono);
      else if(i<5)code(s,y,52);
      else{
        const a=i===5?stock:print;
        if(t>=a)typeLine(t,a,a+(i===5?33:62),s,y,i===5?52:36);
        else box(0,y,302,5,2,navy);
      }
    });
  });
  box(540,1114,861,202,26,'#884731',9);
  box(540,1114,826,170,15,navy,6);
  for(const [i,[title,value]] of [['品名','菠萝包'],['原价','10'],['现价','8'],['库存','4']].entries()){
    const x=240+i*200,start=at(11,[.13,.2,.27,.41][i]);
    box(x,1114,186,143,12,night);
    letter(title,x,1078,33,cream);
    flap(t,start,x,1141,172,66,()=>letter(t<start?'—':value,0,0,i?65:49,[white,cyan,gold,mint][i],heavy,168));
  }

  confetti(t,run);
  burst(t,run,540,1232,398,15,cream,18);
  reveal(t,run,1308,()=>{
    panel(0,856,125,night);
    letter('→ 菠萝包 10 8 4',0,0,67,mint,mono,788);
    sheen((t-run-10)/40,0,0,856,125,38);
  });
}

function summary(t){
  const mid=at(14),p=slide(t,mid,16);
  if(p<1)local(540,755-715*p,0,1,1,()=>{
    g.globalAlpha=1-p;
    panel(0,880,720,navy);
    letter('第 01 集（下）核心语法汇总',-112,-304,43,cream,heavy,585);
    tag('截图保存',297,-304,194,72,38,cream,ink);
    const rows=[
      [cyan,'print("文字", 10)','从上往下逐行输出，逗号自动留空格'],
      [gold,'"文字" vs 10','文字套英文引号，数字裸写，全用半角'],
      [mint,discount,'= 是贴标签，重新赋值覆盖旧指向'],
      [cyan,savePrice,'独立指向原值 10，完全互不联动'],
      [gold,'先留底再改价 · #','顺序决定结果，# 注释运行自动跳过']
    ];
    rows.forEach(([color,line,desc],i)=>{
      const a=recap[i];
      if(t<a)return;
      g.save();g.globalAlpha*=slide(t,a,10);
      local((i%2?1:-1)*32*(1-pop(t,a)),-192+118*i,0,1,1,()=>{
        box(0,0,806,105,23,night,4,color);
        punch(-335,0,pop(t,a+3),()=>tag('0'+(i+1),0,0,96,74,43,color,ink));
        letter(line,58,-23,40,color,mono,635);
        letter(desc,58,23,32,cream,heavy,649);
        sheen((t-a-11)/24,0,0,806,105,23);
      });
      g.restore();
    });
  });
  function quiz(){
    panel(0,880,224+92*p,white);
    const head=-71-27*p,foot=70+23*p;
    tag('评论区检验题',0,head,325,62,39,red,white);
    letter('➜',-213+10*sin(t/7),head,47,red);
    letter('a = 10   b = a   a = 5   →   print(b)',0,5,36+7*p,ink,mono,824);
    letter('最后会输出 10 还是 5？评论区写答案！',0,foot,43-p,ink,heavy,822);
    sheen((t-at(13,.8))/26,0,foot,810,60,10);
  }
  reveal(t,at(13),1265-685*p,quiz);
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
  const n=Number(Object.values(chunks).findLast(c=>t>=f(c.id))?.id.slice(1)||1);
  const wrong=t>=at(7,.56)&&t<restore;
  const win=(n===6&&t>=at(6,.76))||(n===8&&t>=at(8,.87))||(n===11&&t>=run);
  const aha=(n===5&&t<move)||(n===10&&t>=land)||(n===4&&t>=backup+20)||(n===2&&t>=hook);
  const son=wrong?'error':win?'cheer':aha?'aha':(n===12||n===14)?'ending':
    [1,3,5,7,9,13].includes(n)?'confused':'listen';
  const dad=win||[12,13,14].includes(n)?'approve':[2,4,6,8,10].includes(n)?'point':'explain';
  return {son,dad,shake:wrong?4*sin(t*1.9)*bump(t,t<slam?at(7,.56):slam,14):0};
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
  [at(1),10,gold,puzzle,1],
  [at(2),11,navy,reassign,1],
  [at(3),10,night,keepValue,2],
  [at(5),11,cream,split,3,'split'],
  [at(7),0,red,wrongOrder,4,'slam'],
  [restore,10,navy,recovery,4],
  [at(9),10,navy,comment,5],
  [at(11),10,gold,capstone,6],
  [at(12),10,gold,summary,7]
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
