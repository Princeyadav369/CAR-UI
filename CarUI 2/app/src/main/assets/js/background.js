// Night Drive scene: city, road and red/blue light trails. It follows the time of day.
const R=i=>Math.abs((Math.sin(i*91.7)*43758.5)%1);
const bgCanvas=$('#bg'),bx=bgCanvas.getContext('2d');let photo=null;
function loadPhoto(){let d;try{d=localStorage.getItem('carui5-photo')}catch(e){}if(d){const i=new Image();i.onload=()=>photo=i;i.src=d}}
function glow(g,x,y,r,c){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
let layerKey='',skyL,townL;
function layer(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c}
function drawBackground(t,level,night){
  const g=bx,w=bgCanvas.width,h=bgCanvas.height,y0=h*.56;
  if(state.photo&&photo){const k=Math.max(w/photo.width,h/photo.height)*(1.05+level*.04);g.drawImage(photo,(w-photo.width*k)/2,(h-photo.height*k)/2,photo.width*k,photo.height*k);
    g.fillStyle=night?'#0008':'#fff4';g.fillRect(0,0,w,h);return}
  const hr=new Date().getHours(), dawn=!night&&(hr<9||hr>=16);       // morning / evening mood
  const key=[w,h,night,dawn].join();
  if(key!=layerKey){layerKey=key;
    skyL=layer(w,h,g=>{
  const sky=g.createLinearGradient(0,0,0,y0);
  const c=night?['#01020a','#0b1438','#1d2b60']:dawn?['#7aa7ff','#ffc3a0','#ffe0b0']:['#5aa9ff','#a9d6ff','#e8f5ff'];
  sky.addColorStop(0,c[0]);sky.addColorStop(.6,c[1]);sky.addColorStop(1,c[2]);g.fillStyle=sky;g.fillRect(0,0,w,h);
  if(!night)glow(g,w*.8,h*.2,h*.34,dawn?'#fff0c0ee':'#ffffffee');
    });
    townL=layer(w,h,g=>{
  for(let k=0;k<2;k++) for(let i=0;i<30;i++){const bw=w/26,x=i*bw*.92+(k?bw*.4:0)-bw,bh=h*(.04+R(i+k*40+5)*(k?.12:.2));
    g.fillStyle=night?(k?'#04071a':'#0a1130'):(k?'#8aa7cf':'#b4c9e6');g.fillRect(x,y0-bh,bw*.8,bh);
    for(let j=0;j<7;j++)if(R(i*13+j+k*71)>.55){g.fillStyle=night?(R(i+j)>.6?'#7fd4ff':'#ffd58a'):'#ffffffaa';
      g.fillRect(x+bw*(.12+(j%3)*.22),y0-bh+5+Math.floor(j/3)*bh*.3,3,3)}}
  g.fillStyle=night?'#04050c':'#c3d3e8';g.fillRect(0,y0,w,h-y0);
  g.fillStyle=night?'#0b0e1b':'#56627a';g.beginPath();g.moveTo(w*.475,y0);g.lineTo(w*.525,y0);g.lineTo(w*1.02,h);g.lineTo(-w*.02,h);g.fill();
    });
  }
  g.drawImage(skyL,0,0);
  if(night){for(let i=1;i<110;i++){g.globalAlpha=.35+.65*Math.abs(Math.sin(t*.8+i));g.fillStyle='#fff';g.beginPath();g.arc(R(i)*w,R(i+9)*h*.4,R(i+3)*1.4,0,7);g.fill()}g.globalAlpha=1;
    const s=(t%9)/9; if(s<.12){g.strokeStyle='#cfe4ff';g.lineWidth=1.5;g.beginPath();g.moveTo(w*(.2+s*3),h*(.08+s));g.lineTo(w*(.2+s*3)-70,h*(.08+s)-22);g.stroke()}}
  g.drawImage(townL,0,0);
  g.lineCap='round';
  [[-1,'#eaf6ff','#3aa8ff',.55],[1,'#ff2846','#ff7a3d',.38]].forEach(([s,c1,c2,v])=>{
    for(let lane=0;lane<2;lane++){const col=lane?c2:c1,sp=w*(lane?.37:.2);
      g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=18+level*30;
      g.globalAlpha=.28;g.lineWidth=1.5+level*3;g.beginPath();g.moveTo(w/2+s*w*.008,y0);g.lineTo(w/2+s*sp,h);g.stroke();g.globalAlpha=1;
      for(let i=0;i<3;i++){const p=(i/3+t*v*(1+lane*.3)+lane*.17)%1,a=p*p,b=Math.min(1,a+.1+level*.12);
        g.lineWidth=1+a*(7+level*9);g.beginPath();g.moveTo(w/2+s*(w*.008+a*(sp-w*.008)),y0+a*(h-y0));g.lineTo(w/2+s*(w*.008+b*(sp-w*.008)),y0+b*(h-y0));g.stroke()}}});
  g.shadowBlur=0;
}
