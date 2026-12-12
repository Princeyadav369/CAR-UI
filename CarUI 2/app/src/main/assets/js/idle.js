// Always-on display: icons break into pieces, then fly around. Touch brings them back.
let aod=null,shards=[];
const fx=$('#fx'),fg=fx.getContext('2d');
function burst(x,y,hue,n,size){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=3+Math.random()*11;shards.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,r:Math.random()*6,vr:(Math.random()-.5)*.5,s:size*(.3+Math.random()),h:hue+Math.random()*40-20,l:1})}}
function drawFx(){fg.clearRect(0,0,fx.width,fx.height);shards=shards.filter(p=>(p.l-=.022)>0);
  for(const p of shards){p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.r+=p.vr;fg.save();fg.translate(p.x,p.y);fg.rotate(p.r);fg.globalAlpha=p.l;fg.fillStyle=`hsl(${p.h},95%,62%)`;fg.beginPath();fg.moveTo(-p.s,-p.s*.7);fg.lineTo(p.s,-p.s*.2);fg.lineTo(-p.s*.2,p.s);fg.fill();fg.restore()}}
const calm=()=>speedNow()>5;          // no flying icons while the car is moving
function startIdle(){
  const style=state.aod=='mix'?(music.playing?'dancers':'fly'):state.aod;
  const els=[...document.querySelectorAll('#dock [data-app]')];
  aod={style,list:[],since:Date.now()};document.body.classList.add('idle');
  if(style=='fly'&&!calm()) els.forEach((el,i)=>{const ic=el.querySelector('.ic'),r=ic.getBoundingClientRect(),m=meta(el.dataset.app);burst(r.left+r.width/2,r.top+r.height/2,m.hue,26,r.width/7);ic.style.visibility='hidden';
    setTimeout(()=>{if(!aod||aod.style!='fly')return;const c=el.cloneNode(true);c.className='app fly';c.querySelector('.x')?.remove();c.querySelector('.ic').style.visibility='';c.style.scale='1.2';$('#aod').appendChild(c);
      aod.list.push({el:c,hue:m.hue,x:r.left,y:r.top,w:c.offsetWidth,h:c.offsetHeight,vx:(i%2?1:-1)*(3+Math.random()*2.5),vy:(i%3?-1:1)*(2.5+Math.random()*2)})},700)});
  $('#aod').classList.add('on');$('#chars').style.zIndex=style=='dancers'?41:1;tickAod();
}
function stopIdle(){
  if(!aod)return;const a=aod;aod=null;document.body.classList.remove('idle');$('#aod').classList.remove('on');$('#chars').style.zIndex=1;
  a.list.forEach(b=>b.el.remove());
  document.querySelectorAll('#dock .ic').forEach(e=>e.style.visibility='');
  document.body.classList.add('intro');setTimeout(()=>document.body.classList.remove('intro'),1400);
}
function moveIdle(){
  if(!aod)return;const W=innerWidth,H=innerHeight,k=1+music.level*1.6;
  for(const b of aod.list){b.x+=b.vx*k;b.y+=b.vy*k;let hit=false;
    if(b.x<0||b.x>W-b.w){b.vx*=-1;b.x=Math.max(0,Math.min(W-b.w,b.x));hit=true}
    if(b.y<0||b.y>H-b.h){b.vy*=-1;b.y=Math.max(0,Math.min(H-b.h,b.y));hit=true}
    if(hit)burst(b.x+b.w/2,b.y+b.h/2,b.hue,7,6);
    b.el.style.transform=`translate(${b.x}px,${b.y}px) rotate(${b.vx*3}deg)`}
}
function tickAod(){$('#aodclock').innerHTML=`${timeText()}<small>${dateText().toUpperCase()}</small>`}
