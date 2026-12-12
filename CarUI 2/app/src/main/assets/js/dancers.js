// Roaming dancers, dragon and a sports car. Drawn with simple paths to stay light.
const cc=$('#chars'),cx=cc.getContext('2d');let stageIn=0,carT=0,carN=0;
const TEAM=[['hip','#3b6ea8','#1d2430','#b9825a'],['bhangra','#c9571f','#e9e4d8','#a86f4a'],['lehenga','#8e2457','#d0487f','#c99170'],['robot','#aeb7c2','#5b6470','#8d97a3'],['skeleton','#ded8c8','#ded8c8','#ded8c8'],['suit','#20242c','#14161b','#8d5a3c']];
const hits=[];
function seg(a,b,w1,w2,c){const n=Math.atan2(b[1]-a[1],b[0]-a[0])+1.571,X=Math.cos(n),Y=Math.sin(n);cx.fillStyle=c;cx.beginPath();cx.moveTo(a[0]+X*w1,a[1]+Y*w1);cx.lineTo(b[0]+X*w2,b[1]+Y*w2);cx.lineTo(b[0]-X*w2,b[1]-Y*w2);cx.lineTo(a[0]-X*w1,a[1]-Y*w1);cx.fill();dot(...a,w1,c);dot(...b,w2,c)}
function dot(x,y,r,c){cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}
function poly(c,...p){cx.fillStyle=c;cx.beginPath();p.forEach((q,i)=>i?cx.lineTo(...q):cx.moveTo(...q));cx.fill()}
function person([k,top,leg,skin,acc],t,i){
  const b=t*6+i*1.9,s=Math.sin(b),h=Math.sin(b/2),bone=k=='skeleton',w=bone?.45:1;
  const hip=[h*9,-92+Math.abs(s)*6],ch=[h*4,-148+Math.abs(s)*5];
  for(const d of[-1,1]){const lift=Math.max(0,d*h)*(k=='bhangra'?30:14),kn=[d*18+h*8,-48-lift*.6],ft=[d*24,-lift];seg([hip[0]+d*8,hip[1]],kn,9*w,7*w,leg);seg(kn,ft,7*w,4*w,leg);seg(ft,[ft[0]+d*12,ft[1]+2],4,3,'#111')}
  if(k=='lehenga')poly(leg,[hip[0]-13,hip[1]],[hip[0]+13,hip[1]],[hip[0]+40+s*9,-18],[hip[0]-40+s*9,-18]);
  if(bone)for(let j=0;j<5;j++)seg([ch[0]-17+j,ch[1]+j*9],[ch[0]+17-j,ch[1]+j*9],2,2,top);
  seg(hip,ch,(bone?3:12),(bone?3:18),top);
  for(const d of[-1,1]){const sh=[ch[0]+d*19,ch[1]+2];
    const [el,hd]=k=='bhangra'?[[d*44,-160],[d*48,-200-s*d*12]]:k=='robot'?[[d*46,-146],[d*46,s*d>0?-184:-110]]:k=='lehenga'?[[d*40,-140-d*h*22],[d*66,-150-d*h*48]]:k=='suit'?[[d*32,-118],[d*14+h*30,-130-s*20]]:[[d*42,-132-s*d*18],[d*56+s*10,-160-d*s*44]];
    seg(sh,el,7*w,5*w,top);seg(el,hd,5*w,3*w,skin);dot(...hd,4.5,skin)}
  const hx=ch[0]+h*3,hy=ch[1]-28;seg([ch[0],ch[1]-8],[hx,hy],5*w,5*w,skin);dot(hx,hy,15,skin);
  if(k=='bhangra'){poly('#d99a1b',[hx-17,hy-5],[hx-12,hy-22],[hx+4,hy-28],[hx+17,hy-7]);poly('#24150f',[hx-12,hy+4],[hx+12,hy+4],[hx,hy+24])}
  else if(k=='robot'){seg([hx-9,hy-2],[hx+9,hy-2],3,3,'#4ef0ff')}
  else if(bone){dot(hx-5,hy-2,4,'#111');dot(hx+5,hy-2,4,'#111');seg([hx-6,hy+9],[hx+6,hy+9],1,1,'#111')}
  else if(k=='alien'){dot(hx,hy-4,19,skin);dot(hx-7,hy-3,6,'#06121a');dot(hx+7,hy-3,6,'#06121a')}
  else{cx.fillStyle='#1b100c';cx.beginPath();cx.arc(hx,hy-2,16,2.9,6.5);cx.fill();if(k=='lehenga')seg([hx-12,hy],[hx-20-s*6,hy+40],6,2,'#1b100c')}
  if(acc=='cap'){poly('#e0313a',[hx-17,hy-6],[hx-10,hy-20],[hx+10,hy-20],[hx+16,hy-7],[hx+28,hy-5])}
  if(acc=='crown')poly('#f4c542',[hx-14,hy-12],[hx-15,hy-30],[hx-6,hy-20],[hx,hy-33],[hx+6,hy-20],[hx+15,hy-30],[hx+14,hy-12]);
  if(acc=='phones'){seg([hx-17,hy],[hx,hy-20],3,3,'#eee');seg([hx,hy-20],[hx+17,hy],3,3,'#eee');dot(hx-17,hy+2,7,'#22d3ee');dot(hx+17,hy+2,7,'#22d3ee')}
  if(acc=='santa'){poly('#c81e2b',[hx-16,hy-9],[hx+16,hy-9],[hx+24,hy-34]);dot(hx+24,hy-34,5,'#fff');seg([hx-15,hy-9],[hx+15,hy-9],4,4,'#fff')}
  if(acc=='helmet'){dot(hx,hy,23,'#cfe8ff55');seg([hx-10,hy+20],[hx+10,hy+20],5,5,'#ddd')}
  if(acc=='band'){seg([hx-15,hy-8],[hx+15,hy-8],3,3,'#e11d48');seg([hx+15,hy-8],[hx+30,hy+4+s*5],3,1,'#e11d48')}
  if(acc=='shades')seg([hx-11,hy-1],[hx+11,hy-1],4,4,'#050505');
}
function dragon(t,W,H){
  const d=Math.cos(t*.23)>0?1:-1,x=W*(.5+.42*Math.sin(t*.23)),y=H*(.2+.07*Math.sin(t*.9)),f=Math.sin(t*4);
  cx.save();cx.translate(x,y);cx.scale(d*H/600,H/600);
  let p=[-20,0];for(let i=1;i<14;i++){const q=[-20-i*13,Math.sin(t*3-i*.5)*i*1.6];seg(p,q,17-i*1.1,16-i*1.1,'#274a3b');p=q}
  const wing=(o,c)=>{poly(c,[o,-6],[o-30,-80-f*55],[o-118,-62-f*70],[o-92,-30-f*35],[o-70,-34-f*25],[o-56,-6-f*8],[o-34,-14]);seg([o,-6],[o-30,-80-f*55],5,3,'#1c3429');seg([o-30,-80-f*55],[o-118,-62-f*70],3,1,'#1c3429')};
  wing(30,'#3d5c46aa');seg([-25,0],[30,2],18,20,'#2f5a46');seg([30,0],[62,-24],15,9,'#2f5a46');seg([62,-24],[88,-34],11,9,'#2f5a46');
  poly('#2f5a46',[84,-45],[124,-30],[84,-24]);poly('#1c3429',[86,-22],[118,-21],[84,-17]);seg([82,-42],[58,-64],3,1,'#c9bfa0');dot(95,-36,2.5,'#ffb000');wing(5,'#4c7356ee');cx.restore();
}
function car(x,y,s,d){
  cx.save();cx.translate(x,y);cx.scale(d*s,s);const g=cx.createLinearGradient(0,-78,0,-10);g.addColorStop(0,'#ff5a5f');g.addColorStop(.5,'#b3101c');g.addColorStop(1,'#3d0308');
  poly('#fff6cc22',[125,-40],[330,-75],[330,5],[125,-28]);
  poly(g,[-130,-18],[-128,-48],[-85,-56],[-45,-80],[30,-78],[70,-52],[125,-42],[134,-18]);
  poly('#0d1b2c',[-66,-56],[-40,-73],[-2,-73],[-2,-55]);poly('#0d1b2c',[6,-73],[28,-71],[55,-53],[6,-55]);seg([116,-37],[130,-34],3,3,'#fff5c0');seg([-129,-42],[-120,-42],3,3,'#ff2030');
  for(const w of[-78,82]){dot(w,-17,26,'#08080a');dot(w,-17,15,'#b8bec8');for(let i=0;i<5;i++){const a=x*.06+i*1.257;seg([w,-17],[w+Math.cos(a)*14,-17+Math.sin(a)*14],2,2,'#333')}}
  cx.restore();
}
// 24 characters
const SKIN=['#c99170','#a86f4a','#8d5a3c','#b9825a'];
['cap','phones','shades','band','crown','santa','helmet',''].forEach((a,i)=>{const h=i*47;TEAM.push(['hip',`hsl(${h},60%,45%)`,'#1d2430',SKIN[i%4],a],['lehenga',`hsl(${h+150},60%,35%)`,`hsl(${h+180},70%,55%)`,SKIN[(i+1)%4],a])});
TEAM.push(['alien','#2f9e5b','#1f6b3f','#7be08f'],['bhangra','#1f7a8c','#e9e4d8','#8d5a3c']);
function mood(){if(state.mood&&state.mood!='auto')return state.mood;const s=(music.title+' '+music.artist).toLowerCase();
  if(/bhajan|aarti|arti |chalisa|mantra|shiv|krishna|hanuman|ganesh|ganpati|\bram\b|mata |sai baba|bhakti|devotional|kirtan|भजन|आरती|चालीसा|शिव|राम|कृष्ण|हनुमान|गणेश|माता/.test(s))return'bhakti';
  return /sad|dard|bewafa|judaai|judai|alvida|broken|tanha|दर्द|बेवफ़ा|जुदाई/.test(s)?'sad':'party'}
function jet(x,y,s){cx.save();cx.translate(x,y);cx.scale(s,s);poly('#7d8a99',[90,0],[20,-12],[-70,-9],[-95,-40],[-82,0],[-70,9],[30,10]);poly('#566270',[10,0],[-55,42],[-25,0]);dot(35,-6,7,'#12263a');dot(-92,0,7+Math.random()*4,'#ff9d2e');cx.restore()}
let lastT=0,show=0;
function drawDancers(t){
  const W=cc.width,H=cc.height,dt=Math.min(.1,t-lastT);lastT=t;cx.clearRect(0,0,W,H);
  stageIn+=((music.playing&&state.dancers?1:0)-stageIn)*.08;cc.style.zIndex=typeof aod!='undefined'&&aod&&stageIn>.1?41:1;
  if(stageIn<.02){carT=0;return}
  const m=mood(),party=m=='party',s=Math.min(H/650,W/1000),turn=Math.floor(t/18);cx.globalAlpha=stageIn;
  carT+=party?dt:0;if(carT>13){carT=0;show++}
  const ev=party?show%6:-1,u=(carT-5)/4,on=u>0&&u<1,d=show%2?-1:1;let carX=null;
  if(ev==1)dragon(t,W,H);
  if(ev==5)band(t,W,H,s);
  const n=W>H?9:6,pool=m=='bhakti'?[1,2,7,9,23]:null,bombs=[];
  if(ev==3&&on)for(let j=0;j<3;j++){const x=u*(W+500)-150-j*150,y=H*(.12+j*.05);jet(x,y,s);const f=(u*3+j*.3)%1,bx=W*(.2+j*.3),by=H*.12+f*f*H*.66;
    if(u>.25){if(f<.85)seg([bx,by],[bx,by+14],5,3,'#333');else{const r=(f-.85)*6.6;dot(bx,H*.73,r*110*s,`rgba(255,140,30,${1-r})`);dot(bx,H*.73,r*60*s,`rgba(255,235,150,${1-r})`);bombs.push(bx)}}}
  if(ev==0&&on)carX=d>0?-300+u*(W+600):W+300-u*(W+600);
  for(let i=0;i<n;i++){
    const sp=m=='party'?.35:.12,x=W*((i+.5)/n+.09*Math.sin(t*sp+i*2.1)),y=H*(.75+(i%2)*.04),h=hits[i];
    const near=bombs.find(b=>Math.abs(b-x)<110*s);if(!h&&(near!=null||carX!=null&&Math.abs(carX-x)<90*s))hits[i]={t,d:near!=null?(x<near?-1:1):d};
    cx.save();cx.translate(x,y);let fall=false;
    if(hits[i]){const a=(t-hits[i].t)/3;fall=true;if(a>=1)hits[i]=null;else if(a<.25){const v=a/.25;cx.translate(hits[i].d*v*90*s,-Math.sin(v*Math.PI)*H*.3);cx.rotate(hits[i].d*v*1.57)}else if(a<.7){cx.translate(hits[i].d*90*s,0);cx.rotate(hits[i].d*1.57)}else{const v=(a-.7)/.3;cx.translate(hits[i].d*90*s*(1-v),0);cx.rotate(hits[i].d*1.57*(1-v))}}
    cx.scale(s,s);cx.fillStyle='#0007';cx.beginPath();cx.ellipse(0,4,44,8,0,0,7);cx.fill();
    const p=TEAM[pool?pool[i%5]:ev==2&&i%2?4:(turn*n+i)%TEAM.length],tt=fall?0:m=='party'?t:t*.35;
    if(m=='bhakti'){person([p[0],['#e8871e','#c2185b','#f2c14e'][i%3],['#f5efe0','#a3123a','#e8871e'][i%3],p[3]],tt,i);
      const c=Math.abs(Math.sin(t*4))*12;if(i%3){dot(-c,-128,6,p[3]);dot(c,-128,6,p[3])}else{const a=t*2+i,px=Math.cos(a)*34,py=-135+Math.sin(a)*26;seg([px-16,py],[px+16,py],4,4,'#d4a017');dot(px,py-10,6+Math.random()*2,'#ffb02e')}}
    else person(p,tt,i);
    cx.restore();cx.globalAlpha=stageIn;
  }
  if(carX!=null)car(carX,H*.775,s*1.15,d);
  if(ev==0&&carT>9)heli(t,W,H,s,(carT-9)/4);
  if(ev==4&&on)player(t,W,H,s,u);
  if(m!='party')for(let i=0;i<24;i++){const q=(t*(m=='sad'?.5:.12)+R(i))%1,X=R(i+7)*W;if(m=='sad')seg([X,q*H],[X-3,q*H+16],1,1,'#8ab4f877');else dot(X+Math.sin(t+i)*20,q*H,4,i%2?'#ff9f1c':'#ff4d6d')}
  cx.globalAlpha=1;
}
const ev0=()=>carN%4==0;
function heli(t,W,H,s,u){const x=-200+u*(W+400),y=H*.22;cx.save();cx.translate(x,y);cx.scale(s,s);
  seg([0,0],[-120,-8],14,4,'#56707f');dot(10,4,34,'#6d8a9b');poly('#14283a',[14,-22],[42,-4],[14,8]);seg([-30,50],[50,50],3,3,'#222');seg([0,35],[0,50],2,2,'#222');
  const r=Math.cos(t*40)*130;seg([-r,-42],[r,-42],3,3,'#cfd8dc');seg([0,-30],[0,-42],4,4,'#333');dot(-120,-8,14+Math.sin(t*50)*3,'#cfd8dc55');
  seg([0,38],[Math.sin(t*2)*14,190],1.5,1.5,'#ddd');cx.translate(Math.sin(t*2)*14,330);cx.scale(.8,.8);person(TEAM[0],t,1);cx.restore()}
function guitar(t){poly('#a0561f',[-14,-118],[6,-134],[26,-112],[8,-92]);dot(-4,-105,17,'#a0561f');dot(6,-114,5,'#2a1408');seg([8,-118],[56,-150],3,3,'#3b2414')}
function note(x,y,t){for(let i=0;i<6;i++){const p=(t*.4+i/6)%1;cx.fillStyle=`hsl(${i*60},90%,70%)`;cx.font='26px sans-serif';cx.fillText('♪',x+p*90+Math.sin(p*9)*14,y-p*170)}}
function player(t,W,H,s,u){cx.save();cx.translate(-100+u*(W+200),H*.76+Math.abs(Math.sin(t*5))*5);cx.scale(s,s);person(TEAM[5],t*.5,2);guitar(t);note(20,-150,t);cx.restore()}
function band(t,W,H,s){cx.save();cx.translate(W*.5,H*.7);cx.scale(s,s);person(TEAM[1],t,0);for(const d of[-1,1]){dot(d*40,-55,24,'#8c1d2c');dot(d*40,-55,18,'#e8dcc4');seg([d*30,-100],[d*42,-62-Math.abs(Math.sin(t*12+d))*18],2,2,'#d8b98a')}note(30,-170,t);cx.restore()}
