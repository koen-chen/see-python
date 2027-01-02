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
// CITY 02 · styles_18, case 2. Bake each wall and its silhouette once.
function store(ctx,d,a,b){
  function block(x,y,w,h,c=d,r=0){
    ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  block(142,60,616,140);block(120,40,660,54,d,7);block(126,56,648,17,a);
  block(354,6,192,88,d,14);
  ctx.font='900 66px '+heavy;ctx.textAlign='center';ctx.fillStyle=a;ctx.fillText('24H',450,73);
  for(const x of [166,550]){block(x,107,184,72,b);block(x,139,184,6)}
  for(const x of [380,456])block(x,102,64,98,a);
}
const walls=new Map();
function wall(color){
  return layerCanvas(1080,1920,ctx=>{
    const dark=color===night||color===navy, tone=dark?cream:navy;
    ctx.fillStyle=color;ctx.fillRect(0,0,1080,1920);
    if(color===cream){ctx.fillStyle=emerald;ctx.fillRect(540,0,540,1920)}
    ctx.globalAlpha=dark?.05:.105;ctx.fillStyle=tone;
    for(let y=0;y<1920;y+=168){
      for(const dy of [0,14])ctx.fillRect(0,y+dy-3,1080,6);
      for(let x=0;x<1080;x+=270)
        [3,8,5,14,3,6,11].forEach((w,i)=>ctx.fillRect(x+18*i+12,y+42,w,98));
    }
    ctx.globalAlpha=.68;ctx.fillStyle=orange;
    ctx.fillRect(0,0,1080,12);ctx.fillRect(0,20,1080,18);
    const shop=layerCanvas(1080,315,c=>{
      c.translate(90,2);store(c,tone,orange,emerald);
      c.fillStyle=tone;c.fillRect(-90,200,1080,113);
    });
    ctx.globalAlpha=.32;ctx.drawImage(shop,0,1605);
  });
}
function drawBackdrop(t,color){
  if(!walls.has(color))walls.set(color,wall(color));
  g.drawImage(walls.get(color),0,0);
  box(540,1812,410,48,24,ink,2,'#fff6e360');
  letter('CITY 02 · 24 小时便利店',540,1812,26,cream);
  g.save();
  if(t>=at(11))glow(gold,16);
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
function confetti(t,start){
  for(let i=0;i<24;i++){
    const p=ramp(t,start+i%5,38+i%8);
    if(!p||p===1)continue;
    const side=i%2?1:-1,dx=40+i*73%84,dy=170+i*97%315;
    local(540+side*(404+dx*4*p*(1-p)),1170-dy*4*p*(1-p),side*510*p,1-p*p,1-p*p,()=>{
      const c=[gold,red,cyan,white,navy,mint,ink][i%7];
      if(i%4<2)path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',c);
      else box(0,0,12,29,2,c);
    });
  }
}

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
  box(540,468,860,116,58,ink,4,orange);
  letter('第 02 课（下） · 整除与优先级',540,468,56,gold);
  sheen(ramp(t,8,26),540,468,860,116,58);
  box(540,574,680,66,33,orange,5);
  letter('// 整除、% 取余、** 乘方与括号 ()',540,574,33,ink);
  local(540,955,0,1,1,()=>panel(0,860,600,cream,48));
  dot(540,855,167,orange);dot(540,855,151,cream);
  local(540,971,0,1.12,1.12,()=>{
    g.translate(-450,-200);store(g,navy,orange,emerald);
  });
  box(540,971,780,8,4,navy);
  for(const [x,y,r,c] of [[247,746,34,gold],[815,724,24,navy],[886,772,16,gold],[315,1020,20,orange]])
    sparkle(x,y,r*(1+.18*bump(t,6,25)),c);
  box(540,1100,760,92,24,night);
  letter('17 // 5 → 3    17 % 5 → 2',540,1100,43,gold,mono);
  box(540,1196,760,62,31,gold,4,emerald);
  letter('CITY 02 · 24 小时便利店  |  进阶运算符',540,1196,32,ink);
}
// Product counters share the five-pip arrangement across the packing cut.
function item(x,y,r,c=orange){
  dot(x,y,r,ink);dot(x,y,r*.88,c);dot(x-r*.3,y-r*.34,r*.22,white);
}
function five(d,r){
  for(const [x,y] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])item(x*d,y*d,r);
}
function card(y,h,c=night,w=860){
  punch(540,y,1,()=>panel(0,w,h,c));
}
function puzzle(t){
  card(552,286);
  letter('items = 17',540,491,64,cyan,mono);
  letter('print(items / 5)',433,614,54,white,mono);
  reveal(t,at(1,.42),614,()=>letter('→ 3.4',270,0,55,gold,mono));
  card(958,390,cream);
  tag('每 5 件装 1 袋',540,817,394,69,38,navy,cream);
  for(let i=0;i<3;i++)punch(245+207*i,991,pop(t,at(1,.07)+i*9),()=>{
    box(0,0,182,215,28,white,5,emerald);five(48,29);
  });
  for(let i=0;i<2;i++)punch(857,937+i*106,pop(t,at(1,.24)+i*6),()=>item(0,0,40,gold));
  reveal(t,at(1,.64),1271,()=>punch(0,0,1,()=>{
    panel(0,660,130,gold);letter('3.4 袋怎么办？',0,0,74);
  },-3));
}
function divmod(t){
  for(const side of [-1,1]){
    const left=side<0, start=left?at(2,.09):mod;
    punch(540+side*222,0,1,()=>{
      tag(left?'// 整除':'% 取余',0,477,360,104,60,navy,left?gold:mint);
      box(0,640,411,112,23,night);
      letter(left?'bags = items // 5':'loose = items % 5',0,640,37,white,mono,385);
      if(left){
        for(let i=-1;i<=1;i++)punch(i*138,879,pop(t,start+10*i+10),()=>{
          box(0,-69,62,73,28,cream,9);
          box(0,0,119,147,17,white,6);five(30,18);
        });
      }else{
        for(const k of [-1,1]){
          item(k*95,868,72,gold);
          sparkle(k*95+56,796,16+13*bump(t,start,22),white);
        }
      }
      const focus=left?at(2,.26):at(2,.86);
      punch(0,1099,1+.07*bump(t,focus,18),()=>{
        box(0,0,388,160,32,left?navy:cream,6);
        letter(left?'3':'2',-89,0,119,left?gold:navy);
        letter(left?'整袋':'件零头',66,0,51,left?white:navy);
        sheen((t-focus)/32,0,0,380,150,30);
      });
    });
  }
  const note=pop(t,floorNote)*(1-slide(t,mod-12,12));
  punch(540,1292,note,()=>tag('向下取整 · 例: -7 // 2 = -4',0,0,741,103,46,ink,gold));
  if(t>=mod)banner(t,mod,1292,'17 = 5 × 3 + 2',gold,ink,618);
}
function power(t){
  card(519,200);
  letter('print(2 ** 3)',540,519,76,cyan,mono);
  const p=slide(t,fold,24);
  for(let i=-1;i<=1;i++){
    const z=pop(t,at(3,.15)+i*10)*(1-p);
    punch(540+i*300*(1-p),862,z,()=>{
      g.save();glow(mint,20);box(0,0,198,230,35,night,6,mint);g.restore();
      letter('2',0,0,162,white);
    },i*p*65);
    if(i<1)punch(540+(i+.5)*300*(1-p),862,z,()=>letter('×',0,0,76,gold));
  }
  reveal(t,fold+22,851,()=>letter('2 ** 3',0,0,161,gold,mono));
  burst(t,fold+23,540,851,365,152,mint);
  reveal(t,at(3,.76),1098,()=>letter('→ 8',0,0,183,white));
  banner(t,at(3,.25),1303,'** 乘方 · 连乘简写',gold,ink,654);
}
function compound(t){
  card(530,215,navy);
  letter('pay = items * 6',423,530,51,white,mono);
  letter('→ 102',802,530,51,cyan,mono);
  const p=slide(t,short,30), a=at(4,.58);
  if(t>=at(4,.15))card(887,383,navy);
  // Keep the outside operands attached to the converging operator.
  if(t>=at(4,.15)){
    const size=58+15*p, unit=size*.602;
    const pulse=bump(t,a,23)+bump(t,a+29,23)+bump(t,short-26,24);
    function token(s,index,c,scale=1,mark=false){
      const x=540+unit*(index+s.length/2-(20-5*p)/2);
      const arc=sin(PI*p);
      const dy=s==='-'?-74*arc:s==='='?58*arc:0;
      punch(x,815+dy,scale,()=>{
        if(mark&&t>=a){
          box(0,0,unit*3+14,86+12*pulse,16,pulse>.5?orange:gold);
          c=ink;
        }
        letter(s,0,0,size,c,mono);
      });
    }
    g.save();
    if(p)glow(gold,12*p);
    token('pay',0,p?gold:cyan,1,!p);
    token('=',4+p,p?gold:white);
    token('pay',6-2*p,cyan,1-slide(t,short,13),true);
    token('-',10-6*p,p?gold:white);
    token('bags * 2',12-5*p,p?gold:white);
    g.restore();
  }
  reveal(t,at(4,.39),987,()=>letter('→ 96',0,0,94,mint,mono));
  burst(t,short+26,540,815,391,116,gold);
  if(t<at(5))banner(t,a,1242,'敲了两遍 pay？',orange,ink,580);
  else if(t<at(5,.62))banner(t,at(5),1242,'复合赋值 · 简写',gold,ink,595);
  ['+= 累加','-= 累减','*= 累乘'].forEach((s,i)=>{
    punch(256+i*284,1245,pop(t,at(5,[.64,.77,.87][i])),()=>{
      tag(s,0,0,258,110,44,[mint,gold,cyan][i],ink);
    });
  });
}
function warning(t){
  const grab=at(6,.34), p=slide(t,grab,14);
  punch(540,550,1+.04*bump(t,at(6),10),()=>{
    panel(0,860,246,night);
    box(0,0,837,222,32,night,5,red);
    box(178,0,300*p,89,13,'#e6394655');
    letter('pay = 96 - 16 * 0.8',0,0,54,white,mono);
    if(p)path('M29 42v17h298v-17',gold,7*p);
  });
  if(t>=grab)card(888,312,cream);
  reveal(t,grab,821,()=>letter('16 * 0.8 → 12.8',0,0,66,navy,mono));
  reveal(t,at(6,.56),953,()=>letter('96 - 12.8 → 83.2',0,0,66,red,mono));
  tag('先减 16 元券，再打 8 折',540,718,572,70,39,ink,cream);
  if(t>=slam){
    punch(540,1194,1.12-.12*slide(t,slam,7),()=>{
      panel(0,751,150,white);letter('83.2 ≠ 64.0 !',0,0,94,red);
    },-4);
    tag('先算了乘法 !',540,1337,390,76,43,ink,gold);
    burst(t,slam,540,1194,400,167,cream);
  }
}
function recovery(t){
  card(510,186);
  ['① ** 乘方','② * / // %','③ + -'].forEach((s,i)=>{
    const x=260+i*280;
    const on=t>=at(7,[.14,.28,.4][i]);
    tag(s,x,510,235,93,39,on?[gold,mint,cyan][i]:navy,on?ink:white);
    if(i<2)letter('→',x+140,510,36,cream);
  });
  card(912,476);
  tag('pay = 96',540,716,314,76,41,mint,ink,mono);
  const p=slide(t,lock,15);
  // Reserve one monospace cell per clamp so the expression stays aligned.
  letter('pay - 16',393,847,64,white,mono);
  letter('* 0.8',749,847,64,cyan,mono);
  if(p)for(const k of [-1,1]){
    g.save();glow(gold,14);
    punch(393+k*178,847-(1-p)*79,p,()=>letter(k<0?'(':')',0,0,85,gold,mono));
    g.restore();
  }
  if(t<lock){
    letter('先算 16 * 0.8 → 12.8',540,1030,53,orange);
    sheen((t-at(7,.5))/35,741,845,232,85,14);
  }else{
    reveal(t,lock+14,1030,()=>letter('80 × 0.8',-178,0,65,cream,mono));
    reveal(t,success,1030,()=>letter('→ 64.0 ✓',174,0,78,mint,heavy,355));
    burst(t,success,711,1030,198,101,gold);
  }
  banner(t,lock,1280,'括号 () 锁定先算',gold,ink,645);
}
const script=[
  '# 购物打包结算单','items = 17','price = 6','bags = items // 5',
  'loose = items % 5','pay = items * price','pay -= bags * 2','pay = (pay - 16) * 0.8'
];
function capstone(t){
  card(678,562);
  const step=slide(t,at(8,.08),run-at(8,.08))*7;
  box(540,462+step*62,798,58,12,navy);
  script.forEach((line,i)=>{
    const y=462+62*i;
    letter('0'+(i+1),185,y,28,i===Math.round(step)?gold:cyan,mono);
    g.save();g.textAlign='left';
    letter(line,238,y,46,i===0?mint:i===7?gold:white,mono,686,0);
    g.restore();
  });
  reveal(t,at(8,.29),1117,()=>{
    panel(0,858,215,cream);
    tag('24H 便利店电子结算卡',0,-58,512,66,38,navy,cream);
    ['整袋: 3','零散: 2','实付: 64.0'].forEach((s,i)=>{
      punch([-272,-35,242][i],39,pop(t,[at(8,.34),at(8,.47),run][i]),()=>{
        letter(s,0,0,49,i===2?navy:ink);
      });
    });
    sheen((t-run)/36,0,0,845,205,32);
  });
  reveal(t,run+6,1316,()=>{
    panel(0,858,109,night,27);
    letter('→ 3  2  |  实付: 64.0',0,0,49,mint,mono);
  });

}
function summary(t){
  const mid=at(11),p=slide(t,mid,16);
  if(p<1)local(540,755-715*p,0,1,1,()=>{
    g.globalAlpha=1-p;
    panel(0,880,720,navy);
    letter('第 02 集（下）核心语法汇总',-112,-304,43,cream,heavy,585);
    tag('截图保存',297,-304,194,72,38,cream,ink);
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
    letter('➜',-213,head,47,red);
    letter('20 瓶水每 6 瓶一提',0,5,36+7*p,ink,heavy,824);
    letter('20 // 6 = ?     20 % 6 = ?',0,foot,44+6*p,ink,mono,822);
    sheen((t-at(10,.8))/26,0,foot,810,60,10);
  }
  reveal(t,at(10),1265-685*p,quiz);
  if(!p)return;
  // Enter from below the moving quiz, including its shadow at every frame.
  const age=t-mid;
  punch(540,1390-320*p,p*(1+.012*bump(t,mid+8,8)),()=>{
    panel(0,880,440,navy);
    g.save();glow(gold,12);
    box(0,0,858,418,29,navy,6,gold);
    g.restore();
    tag('免费在线互动教程 · 边玩边学',0,-146,510,60,34,mint,ink);
    for(const side of [-1,1])sparkle(side*316,-146,27+5*bump(age,10,24),gold);
    g.save();glow(cyan,10);
    box(0,-32,808,96,24,night,3,cyan);
    g.restore();
    letter(tutorialUrl,0,-32,46,cyan,mono,778,0);
    sheen((age-8)/40,0,-32,808,96,24);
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
    if(state==='ending')for(const k of [-1,1])letter('✦',k*39,-43,19,gold);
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
    box(68,60,110,61,30,dad?navy:gold);
    letter(dad?'顺顺爸':'顺顺',68,60,28,dad?white:ink);
    g.font=subFont;g.textAlign='left';g.textBaseline='middle';g.fillStyle=ink;
    const rows=lines.get(sub)||wrapLines(g,sub.text,640);
    rows.forEach((s,i)=>g.fillText(s,134,60+(i-(rows.length-1)/2)*43));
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
      if(kind==='split')g.rect(540*(1-p),0,1080*p,1920);
      else g.rect(1080*(1-p),0,1080,1920);
      g.clip();
    }
    drawBackdrop(t,color);
    if(act){
      box(540,332,436,56,28,ink,color===navy||color===night?3:0,gold);
      letter(VO.acts[act-1].chapter,540,332,30,cream,heavy,400);
    }
    if(act===5)confetti(t,run);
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
