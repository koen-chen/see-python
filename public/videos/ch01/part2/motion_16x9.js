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
function hangingTag(label,x,y,w,h,bg,fg,angle){
  local(x,y,angle,1,1,()=>{
    const a=w/2,b=h/2;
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
const spring=gsap.parseEase('elastic.out(1,.46)');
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
function typeLine(t,start,end,line,y,size,prefix=0,max=780){
  code(line,y,size,prefix+Math.floor((line.length-prefix)*ramp(t,start,end-start)),'',max);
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
const city='CITY 01 · 面包店', images=sprites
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
function backdrop(dark=false){
  if(dark)facade(0,1920,night,creamBricks,.055,terracotta,1,40)
  else facade(0,1920,gold,navyBricks,.10,navy,.14,42)
  g.save();g.globalAlpha=dark?.08:.16
  for(let x=0;x<1920;x+=960)g.drawImage(dark?lightShop:darkShop,x,800,960,280)
  g.restore()
}
function card(x,y,w,h,r,bg,b=7,edge=ink){
  box(x+6,y+11,w,h,r,ink,b)
  box(x,y,w,h,r,bg,b,edge)
}
function face(name,x,y,r,active=false,ending=false){
  const dad=name.startsWith('dad'), img=images[name]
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
  backdrop()
  tag('看见 Python · 知识城',291,148,390,74,36,ink,cream)
  tag('STAGE 1 · 入门基础',690,148,366,74,33,cream,ink)
  box(331,295,470,122,61,ink)
  box(331,295,454,106,53,ink,4,gold)
  letter('第 01 课（下）',343,295,60,gold)
  sheen(ramp(t,8,26),331,295,454,106,53)
  tag(city,786,295,390,90,40,terracotta,white)
  g.save();g.textAlign='left'
  letter('变量改值、留底与注释 #',96,445,76,ink,heavy,924,.044)
  g.restore()
  tag('为什么改了新值，原价还是 10？',491,566,790,76,41,navy,cream)
  box(555,750,912,146,73,cream,6)
  face('shunshun_cheer',176,750,54,false,true)
  face('dad_approve',299,750,54)
  letter('顺顺 & 顺顺爸 · 双人互动零基础学 Python',682,750,32,ink,heavy,592)
  box(555,945,918,100,50,ink)
  box(555,945,902,84,42,ink,3,gold)
  tag('在线互动教程',231,945,220,62,29,gold,ink)
  letter(tutorialUrl,666,945,35,cyan,mono,614)
  card(1450,553,738,824,46,cream,10)
  dot(1450,345,177,terracotta);dot(1450,345,158,cream)
  for(const [x,y,r,c] of [[1195,305,39,gold],[1250,241,15,navy],[1702,260,29,gold],[1744,324,17,navy]])star(x,y,r*(1+.15*sin(t/5+x)),c)
  punch(1450,318,1.07,()=>{g.translate(-450,0);bakeryShop(g,navy,false,586)})
  box(1450,694,646,204,30,night)
  box(1159,694,5,128,3,terracotta)
  for(const [i,s] of ['old_price = price','price = 8'].entries()){
    g.font='900 37px '+mono
    punch(1190+g.measureText(s).width/2,661+i*66,1,()=>code(s,0,37))
  }
  tag('重新赋值 · 独立留底 · # 注释',1450,878,588,84,36,gold,ink)
}
function header(act){
  const w=550
  box(76+w/2,79,w,61,31,ink,3,gold)
  letter('第 01 课（下） · '+VO.acts[act-1].chapter,84+w/2,79,29,cream)
  tag(city,1060,79,272,58,28,gold,ink)
  box(1532,79,624,57,29,ink,3,gold)
  letter('在线互动教程 |',1327,79,24,gold)
  letter(tutorialUrl,1626,79,23,cream,mono)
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
function avatar(t,dad,state,active,age,shake,y){
  const name=({listen:'walk',ending:'cheer'})[state]||state;
  const img=sprites[(dad?'dad_':'shunshun_')+name];
  const bust=['confused','aha'].includes(name);
  // Center the face independently of outstretched arms in the source PNG.
  const offset=({explain:-14,point:-9,approve:-9,walk:3,aha:-2})[name]||0;
  const h=dad?136:bust?130:166,w=h*img.naturalWidth/img.naturalHeight;
  const z=active?1+.05*bump(age,0,11):.96;
  punch(1582,y,z*86/48,()=>{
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

// Keep assignments, identifiers and the tutorial URL intact across line breaks.
const lines=new Map();
function layout(text){
  const tokens=text.match(/https?:\/\/[^，\s]+|\w+\s*=\s*\w+|print\(b\)|\w+|./gu);
  for(let size=33;size>=20;size--){
    const font='800 '+size+'px "PingFang SC", sans-serif';
    g.font=font;
    const memo=new Map();
    function fit(i,left){
      if(i===tokens.length)return {rows:[],cost:0};
      if(!left)return null;
      const key=i*5+left;
      if(memo.has(key))return memo.get(key);
      let best=null;
      for(let j=i+1;j<=tokens.length;j++){
        const s=tokens.slice(i,j).join('').trim();
        const w=g.measureText(s).width;
        if(w>420)break;
        if(!s||/[（“]$/.test(s)||/^[，。？！：、）”]/.test(tokens[j]))continue;
        const tail=fit(j,left-1);
        if(!tail)continue;
        const cost=tail.cost+1+(1-w/420)**2+(/[，。！？：、]$/.test(s)?0:.23);
        if(!best||cost<best.cost)best={cost,rows:[s,...tail.rows]};
      }
      memo.set(key,best);
      return best;
    }
    const result=fit(0,4);
    if(result)return {font,rows:result.rows};
  }
  return {font:g.font,rows:[text]};
}
window.checkSubtitles=()=>{
  g.save();
  const failures=[];
  for(const sub of subtitles){
    const data=layout(sub.text);
    lines.set(sub,data);
    g.font=data.font;
    if(data.rows.length>4||data.rows.some(s=>g.measureText(s).width>420))failures.push(sub);
  }
  g.restore();
  return {count:subtitles.length,failures};
};
function dock(t,light){
  const activeSub=subtitles.find(s=>t>=Math.round(s.t0*fps)&&t<Math.round(s.t1*fps));
  const last=activeSub||subtitles.findLast(s=>t>=Math.round(s.t0*fps));
  const speaking=Boolean(activeSub);
  const child=last?.speaker==='shunshun';
  const dadSpeaking=speaking&&activeSub.speaker==='dad';
  const sonSpeaking=speaking&&activeSub.speaker==='shunshun';
  const age=activeSub?t-Math.round(activeSub.t0*fps):0;
  const state=states(t),x=1582,end=t>=at(14);
  box(x,564,528,868,42,light?'#fff6e3da':'#203856',4,light?ink:'#36516d');
  // Keep Shunshun ALWAYS on top (y=246) and Dad ALWAYS below (y=754 when Shunshun talks, y=521 when Dad talks).
  let dadY=child?754:521;
  if(!speaking){
    const prev=subtitles.findLast(s=>t>=Math.round(s.t1*fps));
    const next=subtitles.find(s=>t<Math.round(s.t0*fps));
    if(prev&&next){
      const a=Math.round(prev.t1*fps),b=Math.round(next.t0*fps);
      const from=prev.speaker==='dad'?521:754,to=next.speaker==='dad'?521:754;
      dadY=from+(to-from)*slide(t,a,Math.max(1,b-a));
    }
  }
  avatar(t,false,state.son,sonSpeaking,age,state.shake,246);
  avatar(t,true,state.dad,dadSpeaking,age,0,dadY);
  if(end){
    box(x,389,388,61,30,white,5);
    path('M1566 361l16 -16 16 16',white);
    path('M1566 359l16 -14 16 14',ink,5);
    letter('把你的答案写在评论区！',x+6,389,29);
  }else if(speaking){
    tag(child?'顺顺爸 · 听讲中':'顺顺 · 听讲中',x,child?886:378,242,54,27,'#304967','#e0ebfc');
  }else{
    tag('顺顺 · 听讲中',x,378,242,54,27,'#304967','#e0ebfc');
    tag('顺顺爸 · 听讲中',x,dadY+132,242,54,27,'#304967','#e0ebfc');
  }
  if(speaking){
    const by=child?378:654;
    const bubble='M-204 0H-23L0 -23L23 0H204Q236 0 236 32V224Q236 256 204 256H-204Q-236 256 -236 224V32Q-236 0 -204 0Z';
    for(const d of [7,0])punch(x+d,by+d,1,()=>{path(bubble,d?ink:white);path(bubble,ink,6)});
    tag(child?'顺顺':'顺顺爸',x-143,by+43,130,50,27,child?gold:'#245fe6',child?ink:white);
    const {font,rows}=lines.get(activeSub);
    g.save();g.font=font;g.textAlign='left';g.textBaseline='middle';g.fillStyle=ink;
    rows.forEach((s,i)=>g.fillText(s,x-209,by+160+(i-(rows.length-1)/2)*(rows.length===4?41:51)));
    g.restore();
  }
  box(x,959,302,52,26,ink);
  punch(x-104,949,.093,()=>{g.translate(-450,0);bakeryShop(g,cream,false,560)});
  letter(city,x+36,959,23,gold,heavy,196);
}
function drawBackdrop(t,color){
  if(color===cream){
    facade(0,645,cream,navyBricks,.08,navy,.13,42);
    facade(645,645,green,creamBricks,.095,cream,.18,42);
    box(1605,540,630,1080,0,navy);
    g.save();glow(mint,20);box(645,540,10,1080,0,mint);box(645,t*4%1400-150,4,264,2,white);g.restore();
  }else if(color===red){
    box(960,540,1920,1080,0,red);
    g.save();g.globalAlpha=.18;
    for(const y of [0,1056])for(let x=t*3%64-64;x<1920;x+=64)
      path(`M${x} ${y}h32l24 24h-32Z`,ink);
    g.drawImage(darkShop,0,800,960,280);g.restore();
  }else backdrop(color!==gold);
  if(color===navy||color===night)box(670,564,1192,868,42,'#101f32d9',4,'#2b435e');
}
const original='price = 10',savePrice='old_price = price',discount='price = 8';
function reveal(t,start,y,draw){
  local(670,y,0,slide(t,start,9),pop(t,start),draw);
}
function banner(t,start,text,bg=mint,fg=ink,x=670){
  local(x,922,0,slide(t,start,9),pop(t,start),()=>{
    tag(text,0,0,1080,100,50,bg,fg);
    sheen((t-start-12)/32,0,0,1080,100,50);
  });
}
function puzzle(t){
  punch(670,208,.92+.08*pop(t,at(1)),()=>{
    tag('猜一猜 · 改价后，原价还在吗？',0,0,898,112,52,navy,cream);
    sheen((t-at(1))/42,0,0,898,112,56);
  });
  card(670,521,1176,438,38,night);
  [original,savePrice,discount].forEach((s,i)=>{
    const a=at(1,[.27,.42,.62][i]),y=390+i*130;
    letter('0'+(i+1),192,y,42,[gold,cyan,mint][i],mono);
    if(t>=a)punch(725,y,1,()=>typeLine(t,a,at(1,[.39,.59,.73][i]),s,0,74));
    else box(725,y,470,7,3,navy);
  });
  card(670,880,1176,186,36,cream);
  letter('old_price →',385,880,66,navy,mono);
  punch(936,880,.92+.08*pop(t,at(1,.75)),()=>letter('10 ?  还是  8 ?',0,0,76,ink,heavy,520));
}
function pair(t,keep){
  const start=keep?at(3,.43):at(2,.44);
  box(670,268,1138,228,30,navy);
  box(231,268,3,162,2,'#385174');
  for(let i=0;i<2;i++)letter('0'+(i+1),170,218+i*98,36,'#92a8bf',mono);
  punch(726,218,1,()=>{
    code(original,0,68);
    if(t>=start)typeLine(t,start,keep?at(3,.74):peel,keep?savePrice:discount,98,68);
    else box(0,98,340,6,3,night);
  });
}
// Draw cord in stage coordinates, anchored to the rim even while the tag rotates.
function tether(old,x,y,angle,cx,cy,z=1){
  if(z<=0)return;
  const w=old?376:280,a=angle*PI/180;
  const hx=x+(38-w/2)*cos(a)*z,hy=y+(38-w/2)*sin(a)*z;
  const d=`M${hx} ${hy} Q${hx-42} ${cy+48} ${cx} ${cy} Q${cx+28} ${cy-46} ${hx} ${hy}`;
  path(d,ink,15*z);path(d,cream,6*z);
  punch(x,y,z,()=>hangingTag(old?'old_price':'price',0,0,w,96,old?cyan:gold,ink,angle));
}
function transfer(t,a,b,x0,x1,y0,y1,left,right,top,lift){
  const p=ramp(t,a,b-a),u=p*p*(3-2*p),arc=4*p*(1-p);
  const settle=t<b?0:1-spring(ramp(t,b,29));
  const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-lift*arc+12*settle;
  const k=slide(t,a,7)-slide(t,b-7,7);
  burst(t,a,x0,y0,170,80,cream);burst(t,b,x1,y1,181,84,mint);
  tether(false,x,y,-4+arc*(38*p-23)+12*settle,(p<.5?left:right)*(1-k)+(x-80)*k,top*(1-k)+(y+90)*k);
}
function reassign(t){
  pair(t,false);
  g.save();g.globalAlpha=1-.74*slide(t,peel,28);coin(10,354,703,122);g.restore();
  punch(986,703,pop(t,at(2,.42)),()=>{
    dot(0,0,130,mint);coin(8,0,0,122);sheen((t-hook)/27,0,0,222,222,111);
  });
  const z=pop(t,at(2,.09));
  if(z<1)tether(false,354,502,-4,354,586,z);
  else transfer(t,peel,hook,354,986,502,502,354,986,586,34);
  sheen((t-at(2,.32))/32,354,703,220,220,110);
  reveal(t,hook+14,706,()=>tag('print(price) → 8',0,0,346,84,34,cream,ink,mono));
  banner(t,at(2,.82),'重新赋值 · 同一时刻只指一个值');
}
function keepValue(t){
  pair(t,true);
  const p=slide(t,scan,found-scan),fade=1-slide(t,found+18,14);
  if(t>=scan&&fade){
    g.save();g.globalAlpha=fade;glow(cyan,18);
    g.font='900 68px '+mono;
    const w=g.measureText('price').width,x=726+(g.measureText(savePrice).width-w)/2;
    box(x,361,w,7,3,cyan);
    const dx=(670-x)*p,dy=163*p;
    path(`M${x} 373l${dx} ${dy}`,cyan,8);
    local(x+dx,373+dy,64,1,1,()=>path('M-20 -14L0 18L20 -14L0 -8Z',cyan));
    g.restore();
  }
  for(const delay of [0,14]){
    const q=ramp(t,found+delay,38);
    if(!q||q===1)continue;
    g.save();g.globalAlpha=1-q;
    g.beginPath();g.arc(670,679,155+91*q,0,2*PI);g.strokeStyle=cyan;g.lineWidth=8;g.stroke();g.restore();
  }
  coin(10,670,679,155);sheen((t-found)/32,670,679,283,283,141);
  tether(false,1050,514,6,800,600,pop(t,at(3,.12)));
  burst(t,backup+20,330,514,220,100,mint);
  const q=slide(t,backup,20);
  tether(true,330-200*(1-q),514-44*sin(PI*q),-6+10*(1-spring(ramp(t,backup+20,24))),540,600,q);
  banner(t,at(4,.86),'给当前值 10 多贴一张新标签',gold);
}
function padlock(t){
  punch(151,639,pop(t,lock-9),()=>{
    local(0,-23*(1-slide(t,lock,8)),0,1,1,()=>{
      path('M-24 4V-24A24 24 0 0 1 24 -24V4',ink,17);
      path('M-24 4V-24A24 24 0 0 1 24 -24V4',cream,7);
    });
    box(0,19,87,74,14,mint,8);dot(0,12,10,ink);box(0,26,9,22,4,ink);
  });
  burst(t,lock+8,151,639,69,79,green,8);
}
function split(t){
  local(645,222,0,1,1,()=>{
    box(0,0,1146,184,36,night);code(discount,-43,71);
    for(const i of [0,1])local(i?317:-317,49,0,1,1,()=>code(i?'print(price)':'print(old_price)',0,42));
  });
  for(const i of [0,1]){
    const x=i?962:328;
    box(x,592,508,512,40,i?navy:white,8);
    coin(i?8:10,x,623,116);
    sheen((t-(i?move+46:lock))/25,x,623,210,210,105);
    punch(x,794,pop(t,at(6,i?.69:.61)),()=>tag(i?'→ 8':'→ 10',0,0,253,78,55,i?gold:cyan,ink,mono));
  }
  tether(true,328,418,-3,312,515);
  transfer(t,move,move+46,641,962,537,418,416,962,548-33*slide(t,move,46),10);
  padlock(t);
  const show=at(6,.34),breakup=slide(t,snap,12);
  if(t>=show&&breakup<1){
    local(645+8*sin(t*2)*bump(t,snap-18,18),460,0,1,1,()=>{
      g.save();g.setLineDash([16,13]);g.lineDashOffset=-t*3;
      for(const k of [-1,1])path(`M${k*285} -6V26H${k*285*breakup}`,red,8);
      g.restore();
      punch(0,26,(1-breakup)*pop(t,show),()=>tag('绑在 price 上 ×',0,0,327,68,36,red,white));
    });
  }
  burst(t,snap,645,486,162,89,red,14);
  banner(t,at(6,.76),'各指各的值 · 完全互不联动 ✓',navy,cream,645);
}

function wrongOrder(t){
  const second=t>=at(8)?t>=pile:t>=at(7,.56);
  const shock=t<slam?at(7):slam;
  local(670+9*cos(t*2)*(1-slide(t,shock,9)),257,0,1,1,()=>{
    box(0,0,1160,246,36,night,10,ink);
    box(0,0,1134,220,26,night,5,red);
    for(const [i,line] of [discount,savePrice].entries()){
      const y=i?50:-50;
      if(second===!!i)box(0,y,1090,88,16,'#70263b');
      letter(i?'②':'①',-465,y,46,white);
      local(35,y,0,1,1,()=>code(line,0,67));
    }
  });
  g.save();g.globalAlpha=1-.72*slide(t,strike+12,24);
  coin(10,317,687,126);g.restore();
  punch(317,687,pop(t,strike,9),()=>{
    for(const c of [ink,red])path('M-94 -94L94 94M-94 94L94 -94',c,c===ink?42:28);
  });
  coin(8,914,687,128);
  const p=slide(t,strike-21,21);
  tether(false,317+762*p,476-20*sin(p*PI),-4+10*p,317+650*p,578);
  tether(true,700,476,-5,843,581,pop(t,pile,14));
  burst(t,pile+14,914,687,157,141,white);
  if(t<slam){
    letter('?',670,906+8*sin(t/8),117,cream);
    ticks(670,906,146,ink,t/8);
  }else{
    punch(670,880,1+.10*(1-slide(t,slam,7)),()=>{
      box(0,0,670,80,18,white,10);
      letter('原价 10 丢了 !',0,0,60,red);
    },-1);
    reveal(t,slam+6,970,()=>tag('先改了 8，再留底只剩 8',0,0,740,56,36,ink,cream));
  }
}
function recovery(t){
  tag('price = 10',670,211,484,92,55,cream,ink,mono);
  for(const i of [0,1]){
    const mid=restore+10+i*4,correct=t>=mid;
    flap(t,mid,670,365+164*i,1100,140,()=>{
      box(0,0,1100,140,30,navy);
      if(correct)tag(i?'② 再改价':'① 先留底',-376,0,292,82,43,i?gold:cyan,ink);
      const order=correct?[savePrice,discount]:[discount,savePrice];
      local(correct?150:0,0,0,1,1,()=>code(order[i],0,62));
    });
    punch(i?955:385,740,pop(t,at(8,.76)+i*9),()=>{
      box(0,0,510,194,30,i?gold:cyan);
      letter(i?'price':'old_price',0,-47,54,ink,mono);
      letter(i?'→ 8 ✓':'→ 10 ✓',0,47,67,navy);
    });
  }
  banner(t,at(8,.87),'严格从上往下 · 先留底，再改新值 ✓',mint,ink);
}

const script=['# 商品下午特价牌','name = "菠萝包"',original,savePrice,discount,
  'stock = 4','print(name, old_price, price, stock)'];
function comment(t){
  const note=at(10,.12),lit=t>=note;
  if(t<note)reveal(t,at(9,.22),209,()=>tag('?  隔几天怎么一眼看懂？',0,0,699,115,54,cream,ink));
  else punch(756,209,pop(t,note),()=>{
    box(0,0,716,111,16,gold,8);
    path('M293 55L358 -8V55Z',cream);
    letter('# comment · 给人类看的注释',-8,0,45,ink,heavy,628);
  },-2);
  local(670,570,0,1,1,()=>{
    box(0,0,1134,550,34,night);
    for(let i=0;i<5;i++){
      const y=-182+i*99;
      if(!i&&lit)box(100,y,838,91,16,'#37342c',4,gold);
      if(i===1&&t>=land)box(100,y,838,91,16,navy,4,mint);
      letter('0'+(i+1),-373,y,30,i?cream:gold,mono);
      local(100,y,0,1,1,()=>{
        if(i)code(script[i],0,60);
        else letter(script[0],0,0,63,'#8aa89c',mono);
      });
    }
  });
  sheen((t-note-12)/37,770,388,838,90,16);
  if(t>=at(10,.55)){
    const q=ramp(t,vault,land-vault);
    // Bend out into the gutter, clear of both line numbers and the comment.
    const point=p=>[216-68*sin(PI*p),302+185*p];
    const [x,y]=t<vault?[216,281+21*slide(t,vault-20,20)]:point(q);
    g.save();glow(gold,16);
    g.beginPath();
    for(let i=0;i<=20;i++)g.lineTo(...point(i*q/20));
    g.strokeStyle=gold;g.lineWidth=6;g.stroke();
    local(x,y,0,1,1,()=>path('M-12 -16L17 0L-12 16Z',gold));
    g.restore();
    burst(t,land,216,487,49,45,gold,8);
    punch(221,219,pop(t,at(10,.61)),()=>tag('自动跳过 ↷',0,0,244,62,32,gold,ink));
  }
  banner(t,at(10,.84),'# 注释只给人看 · 不显示 · 不报错 ✓',mint,ink);
}
function confetti(t,start){
  for(let i=0;i<24;i++){
    const p=ramp(t,start+i%5,38+i%8);
    if(!p||p===1)continue;
    const side=i%2?1:-1,dx=48+i*73%100,dy=172+i*97%243;
    local(670+side*(555+dx*.32*4*p*(1-p)),947-dy*4*p*(1-p),side*510*p,1-p*p,1-p*p,()=>{
      const c=[gold,red,cyan,white,navy,mint,ink][i%7];
      if(i%4<2)path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',c);
      else box(0,0,12,29,2,c);
    });
  }
}

function capstone(t){
  const stock=at(11,.32),print=at(11,.48);
  local(670,381,0,1,1,()=>{
    card(0,0,1178,492,32,night);
    script.forEach((s,i)=>{
      const y=(i-3)*65;
      if(i===(t<stock?-1:t<print?5:6))box(0,y,1134,61,17,navy,3,i===5?gold:mint);
      if(i===0)letter(s,0,y,47,'#8aa89c',mono);
      else if(i<5)code(s,y,52);
      else{
        const a=i===5?stock:print;
        if(t>=a)typeLine(t,a,a+(i===5?33:62),s,y,i===5?50:48,0,1070);
        else box(0,y,302,5,2,navy);
      }
    });
  });
  box(670,757,1176,202,26,'#884731',9);
  box(670,757,1140,170,15,navy,6);
  for(const [i,[title,value]] of [['品名','菠萝包'],['原价','10'],['现价','8'],['库存','4']].entries()){
    const x=250+i*280,start=at(11,[.13,.2,.27,.41][i]);
    box(x,757,264,143,12,night);
    letter(title,x,721,33,cream);
    flap(t,start,x,784,172,66,()=>letter(t<start?'—':value,0,0,i?65:49,[white,cyan,gold,mint][i],heavy,168));
  }

  confetti(t,run);
  burst(t,run,670,877,502,15,cream,18);
  reveal(t,run,941,()=>{
    box(0,0,1176,110,30,night);
    letter('→ 菠萝包 10 8 4',0,0,67,mint,mono,788);
    sheen((t-run-10)/40,0,0,1176,110,38);
  });
}

function summary(t){
  const mid=at(14),p=slide(t,mid,16);
  if(p<1)punch(670,422-602*p,1,()=>{
    g.globalAlpha=1-p;
    card(0,0,1180,572,38,navy);
    letter('第 01 集（下）核心语法汇总',-135,-230,49,cream);
    tag('截图保存',431,-230,220,66,36,cream,ink);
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
      punch((i%2?1:-1)*24*(1-pop(t,a)),-139+90*i,1,()=>{
        g.globalAlpha*=slide(t,a,10);
        box(0,0,1122,78,19,night,3,color);
        punch(-509,0,pop(t,a+3),()=>tag('0'+(i+1),0,0,76,54,32,color,ink));
        letter(line,-236,0,37,color,mono,422);
        letter(desc,268,0,32,cream,heavy,541);
        sheen((t-a-11)/24,0,0,1122,78,19);
      });
    });
  });
  reveal(t,at(13),861-547*p,()=>{
    card(0,0,1188,240+84*p,40,white,8);
    const head=-74-26*p,foot=77+33*p;
    tag('评论区检验题',-46,head,312,62,38,red,white);
    punch(138+6*sin(t/7),head,1,()=>path('M0 0H61M41 -20L61 0L41 20',red,12));
    letter('a = 10   b = a   a = 5  →  print(b)',0,4,49+4*p,ink,mono,1110);
    letter('最后会输出 10 还是 5？评论区写答案！',0,foot,40+5*p,ink,heavy,1100);
    sheen((t-at(13,.8))/26,0,foot,810,60,10);
  });
  if(!p)return;
  // The tutorial grows upward from its lower edge, below the quiz shadow.
  punch(670,1005-250*p,p,()=>{
    box(0,0,1196,462,44,ink);
    g.save();glow('#ffe79f',26);box(0,0,1174,440,36,night,7,gold);g.restore();
    tag('免费在线互动教程 · 边玩边学',0,-151,568,66,36,mint,ink);
    for(const k of [-1,1]){star(k*336,-152,26+4*sin(t/6));star(k*385,-173,12,white)}
    g.save();glow(cyan,19);box(0,-28,1088,124,31,navy,5,cyan);g.restore();
    letter(tutorialUrl,0,-28,54,'#79e5ff',mono,1040);
    sheen((t-mid-8)%120/40,0,-28,1088,124,31);
    ['3D 知识城','在线敲代码','免费零门槛'].forEach((s,i)=>tag(s,(i-1)*300,97,259,64,33,gold,ink));
    letter('浏览器直接打开 · 跟着顺顺动手实战',0,174,31,cream);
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
      if(kind==='split')g.rect(960*(1-p),0,1920*p,1080);
      else g.rect(1920*(1-p),0,1920,1080);
      g.clip();
    }
    if(act){
      drawBackdrop(t,color);
      header(act);
      g.save();g.beginPath();g.rect(0,113,1290,967);g.clip();
      draw(t);
      g.restore();
      dock(t,color===gold);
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
