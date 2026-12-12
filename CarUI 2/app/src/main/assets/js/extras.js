// Version 6: settings app, wallpapers, themes, clocks, dancers, tap effects
state.wall=state.wall||'city'; if(state.lite===undefined)state.lite=true;
document.head.insertAdjacentHTML('beforeend',`<style>
#gear{position:fixed;left:1rem;top:.5rem;z-index:6;width:2.6rem;height:2.6rem;border-radius:50%;display:grid;place-items:center;color:inherit;border:0;background:var(--glass)}#gear svg{width:1.4rem;height:1.4rem}
body.idle #gear,body.behind #gear{display:none}
#by{position:absolute;right:1.6rem;bottom:1.2rem;font:italic 1.3rem cursive;text-shadow:0 0 1rem var(--a)}
#custom{background:#000e;color:#fff}.list{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;padding:0 1.4rem}
.row2{display:flex;gap:1rem;align-items:center;padding:.9rem;border:0;border-radius:1.2rem;background:#1c1c22;color:#fff;font:1.05rem sans-serif;text-align:left}
.row2 i{width:2.6rem;height:2.6rem;border-radius:50%;display:grid;place-items:center;font-style:normal}
body.icon-black .ic{background:#000;color:#fff;border:1px solid #fff3}body.icon-red .ic{background:#d71920;color:#fff;border-radius:50%}body.icon-clear .ic{background:#fff2;color:var(--text);border:1px solid #fff5}
.dotc{height:8rem;max-width:80vw;fill:currentColor}.c-wide .clock{font-weight:700;transform:scaleX(1.4)}.c-heavy .clock{font-weight:900;font-family:sans-serif-black,sans-serif}
</style>`);
const bar0=renderBar;renderBar=()=>{bar0();$('#bar>b').textContent=''};
const boot0=boot;boot=()=>{boot0();$('#boot').insertAdjacentHTML('beforeend','<em id="by">by Prince</em>')};

// Clocks and fonts
const DOT=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
const clock0=clockHTML;clockHTML=()=>{if(state.clock!='dot')return clock0();let x=0,o='';
  for(const c of timeText()){if(c==':'){o+=`<circle cx="${x}" cy="1" r=".4"/><circle cx="${x}" cy="3" r=".4"/>`;x+=1.4;continue}
    [...DOT[c]].forEach((r,j)=>{for(let i=0;i<3;i++)if(+r&(4>>i))o+=`<circle cx="${x+i}" cy="${j}" r=".4"/>`});x+=3.8}
  return `<svg class="dotc" viewBox="-.5 -.5 ${x} 5">${o}</svg>`};
Object.assign(OPTIONS[0][2],{dot:'Dot',wide:'Wide',heavy:'Heavy'});
Object.assign(OPTIONS[1][2],{'sans-serif-light':'Light','sans-serif-black':'Black',cursive:'Handwriting'});
Object.assign(OPTIONS.find(o=>o[0]=='icons')[2],{black:'Black',red:'Red',clear:'Transparent'});

// Wallpapers
const city=drawBackground;
drawBackground=(t,l,n)=>{const g=bx,w=bgCanvas.width,h=bgCanvas.height,k=state.wall;
  if(k=='city'||state.photo)return city(t,l,n);
  g.fillStyle=k=='black'?'#000':'#03040c';g.fillRect(0,0,w,h);g.lineCap='round';
  if(k=='aurora')for(let i=0;i<4;i++){g.strokeStyle=`hsla(${140+i*45},90%,60%,.22)`;g.lineWidth=h*.14;g.beginPath();for(let x=0;x<=w+40;x+=40)g.lineTo(x,h*(.25+i*.14)+Math.sin(x/w*6+t*.6+i)*h*(.08+l*.08));g.stroke()}
  if(k=='stars')for(let i=0;i<120;i++){const p=(R(i)+t*.12)%1,a=R(i+7)*6.283,d=p*p*w*.7;g.strokeStyle=`rgba(200,220,255,${p})`;g.lineWidth=p*3;g.beginPath();g.moveTo(w/2+Math.cos(a)*d,h/2+Math.sin(a)*d);g.lineTo(w/2+Math.cos(a)*d*(1.04+l*.2),h/2+Math.sin(a)*d*(1.04+l*.2));g.stroke()}
  if(k=='rain'){g.strokeStyle='#6fc8ff77';g.lineWidth=2;g.beginPath();for(let i=0;i<110;i++){const x=R(i)*w,y=(R(i+3)+t*(.5+R(i+5)*.5))%1*h;g.moveTo(x,y);g.lineTo(x-4,y+22)}g.stroke()}
  if(k=='grid'){const y0=h*.55;g.strokeStyle='#ff2fa0';g.lineWidth=1.5;g.beginPath();for(let i=-12;i<=12;i++){g.moveTo(w/2+i*w*.02,y0);g.lineTo(w/2+i*w*.16,h)}for(let i=0;i<10;i++){const p=((i+t*.8)%10)/10,y=y0+p*p*(h-y0);g.moveTo(0,y);g.lineTo(w,y)}g.stroke();glow(g,w/2,y0,h*.3,'#ff8a3d88')}};
if(state.lite)Object.defineProperty(bx,'shadowBlur',{get:()=>0,set(){}});

// Settings, like a phone
const THEMES={car:{wall:'city',icons:'jewel',accent:'auto',clock:'thin'},black:{wall:'black',icons:'black',accent:'#5cb8ff',clock:'bold'},nothing:{wall:'black',icons:'black',accent:'#ff3355',clock:'dot'},neon:{wall:'grid',icons:'neon',accent:'#b18cff',clock:'glow'}};
const WALLS={speedo:'Speedometer',watch:'Analog watch',hybrid:'Digital + needle',beats:'Music bars',city:'Night Drive',aurora:'Aurora',stars:'Warp stars',rain:'Rain',grid:'Neon grid',black:'Pure black'};
const SECS={theme:['Themes','🎨',[]],wall:['Wallpaper','🖼️',[]],clock:['Clock and font','🕒',['clock','font','date','hour12']],icons:['Icons and colour','🔷',['icons','smart']],auto:['Auto on / off','🔁',['mode','view','idle','dancers','anim']],anim:['Animation','✨',['trans','aod']]};
SECS.tap=['Tap effect','👆',['tap']];
let sec=null;
const chip=(k,v,n)=>`<button class="chip ${String(state[k])==v?'on':''}" data-act="opt" data-id="${k}:${v}">${n}</button>`;
const full=(()=>{const f=drawCustom;return f})();
drawCustom=()=>{const el=$('#custom'),y=el.scrollTop;
  if(sec=='more'){full();el.querySelector('[data-act=back]').dataset.act='sec';return}
  const head=`<div class="head"><b>${sec?SECS[sec][0]:'Settings'}</b><button class="round glass" data-act="${sec?'sec':'back'}">${icon('close')}</button></div>`;
  if(!sec)el.innerHTML=head+`<div class="list">${[...Object.entries(SECS),['more',['Network, music, device','⚙️']]].map(([k,[n,i]],j)=>`<button class="row2" data-act="sec" data-id="${k}"><i style="background:hsl(${j*51},60%,35%)">${i}</i>${n}</button>`).join('')}</div>`;
  else{let h='';if(sec=='theme')h=`<div class="row">${Object.keys(THEMES).map(k=>`<button class="chip" data-act="theme" data-id="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`;
    if(sec=='wall')h=`<div class="row">${Object.entries(WALLS).map(([k,n])=>`<button class="chip ${!state.photo&&state.wall==k?'on':''}" data-act="wall" data-id="${k}">${n}</button>`).join('')}<label class="chip">+ My photo<input type="file" id="photo" accept="image/*" hidden></label></div>`;
    h+=SECS[sec][2].map(k=>{const o=OPTIONS.find(o=>o[0]==k);return `<h3>${o[1]}</h3><div class="row">${Object.entries(o[2]).map(([v,n])=>chip(k,v,n)).join('')}</div>`}).join('');
    el.innerHTML=head+`<div class="set">${h}</div>`}
  el.scrollTop=y};
const open0=openCustom;openCustom=()=>{sec=null;open0()};
ACTIONS.sec=k=>{sec=k||null;$('#custom').scrollTop=0;drawCustom()};
ACTIONS.wall=k=>{state.wall=k;state.photo=false;save();drawCustom()};
ACTIONS.theme=k=>{Object.assign(state,THEMES[k],{photo:false});save();apply();toast('Theme applied')};

// Hold the wallpaper or the clock to edit it
let hold;addEventListener('pointerdown',e=>{const t=e.target;if(t.closest('button,[data-app],#bar,.page,#shade,#aod')||aod)return;
  const x=e.clientX,y=e.clientY;hold={x,y,id:setTimeout(()=>{skip=true;swipeX=null;openCustom();ACTIONS.sec(t.closest('#hero')?'clock':'wall')},700)}});
const drop=e=>{if(hold&&(e.type!='pointermove'||Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>14)){clearTimeout(hold.id);hold=null}};
['pointerup','pointercancel','pointermove'].forEach(n=>addEventListener(n,drop));
apply();boot();
const apply1=apply;apply=()=>{apply1();if(state.wall!='city'&&!state.photo)document.body.classList.replace('day','night')};apply();
// Version 7
if(!state.v7){state.v7=1;if(state.idle==30)state.idle=20}state.tap=state.tap||'shards';save();
OPTIONS.push(['tap','Effect when you touch',{shards:'Classic pieces',ripple:'Ripple',double:'Double ring',glow:'Soft glow',sparks:'Sparks',rays:'Light rays',dots:'Dot circle',square:'Squares',cross:'Cross flash',none:'None'}]);
let taps=[];const burst1=burst;
burst=(x,y,h,n,s)=>{if(n!=6||state.tap=='shards')return burst1(x,y,h,n,s);if(state.tap!='none')taps.push({x,y,l:1,k:state.tap})};
const fx1=drawFx;drawFx=()=>{fx1();taps=taps.filter(p=>(p.l-=.06)>0);
  for(const{x,y,l,k}of taps){const r=(1-l)*70+6,g=fg;g.globalAlpha=l;g.strokeStyle=g.fillStyle='#9fd4ff';g.lineWidth=2;g.beginPath();
    if(k=='ripple'||k=='double'){g.arc(x,y,r,0,7);g.stroke();if(k=='double'){g.beginPath();g.arc(x,y,r*.55,0,7);g.stroke()}}
    else if(k=='glow')glow(g,x,y,r,'#7cc4ff99');
    else if(k=='square')g.strokeRect(x-r/2,y-r/2,r,r);
    else if(k=='cross'){g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()}
    else for(let i=0;i<10;i++){const a=i*.628,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(k=='dots'){g.beginPath();g.arc(X,Y,3,0,7);g.fill()}else{g.beginPath();g.moveTo(X,Y);g.lineTo(x+Math.cos(a)*r*(k=='rays'?.3:.8),y+Math.sin(a)*r*(k=='rays'?.3:.8));g.stroke()}}}
  fg.globalAlpha=1};
const bg1=drawBackground;drawBackground=(t,l,n)=>{if(document.body.classList.contains('behind'))return;const k=state.wall;
  if(state.photo||!['speedo','watch','hybrid','beats'].includes(k))return bg1(t,l,n);
  const g=bx,w=bgCanvas.width,h=bgCanvas.height,X=w/2,Y=h*.45,r=h*.4,d=new Date();g.fillStyle='#04060d';g.fillRect(0,0,w,h);
  const hand=(f,len,wd,c)=>{const a=f*6.283-1.571;g.strokeStyle=c;g.lineWidth=wd;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*len,Y+Math.sin(a)*len);g.stroke()};
  if(k=='beats'){for(let i=0;i<40;i++){const v=(.06+l*.5)*(.4+.6*Math.abs(Math.sin(t*3+i*.7)))*h;g.fillStyle=`hsl(${200+i*3},80%,55%)`;g.fillRect(i*w/40+2,h-v,w/40-4,v)}return}
  g.globalAlpha=.45;const sp=k=='speedo',N=sp?36:60;
  for(let i=0;i<=N;i++){const a=sp?2.356+i/N*4.712:i/N*6.283,m=i%(sp?4:5)==0;g.strokeStyle=sp&&i>27?'#ff3b4e':'#cfe0ff';g.lineWidth=m?4:1.5;g.beginPath();g.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);g.lineTo(X+Math.cos(a)*r*(m?.88:.94),Y+Math.sin(a)*r*(m?.88:.94));g.stroke()}
  if(sp){const v=speedNow()||0;hand(.625+Math.min(v,180)/180*.75,r*.85,5,'#ff3b4e');g.fillStyle='#fff';g.font=`bold ${h*.07}px sans-serif`;g.textAlign='center';g.fillText(v+' km/h',X,Y+r*.75)}
  else{if(k=='watch'){hand((d.getHours()%12+d.getMinutes()/60)/12,r*.5,8,'#fff');hand(d.getMinutes()/60,r*.75,5,'#fff')}hand((d.getSeconds()+d.getMilliseconds()/1000)/60,r*.9,2,'#ffb020')}
  g.globalAlpha=1};
document.head.insertAdjacentHTML('beforeend','<style>.page{filter:none!important}#boot #by{font:600 .95rem sans-serif;letter-spacing:.08em}</style>');
// Controls close on outside touch, swipe up, or after 8 seconds
let shY=null,shT=0;const shut=()=>$('#shade').classList.contains('open')&&closeShade();
addEventListener('pointerdown',e=>{if(!$('#shade').classList.contains('open'))return;clearTimeout(shT);shT=setTimeout(shut,8000);
  if(e.target.closest('#shade'))shY=e.target.closest('input')?null:e.clientY;else if(!e.target.closest('#bar')){shut();skip=true;e.stopPropagation()}},true);
addEventListener('pointerup',e=>{if(shY!=null&&shY-e.clientY>30){shut();skip=true}shY=null;if($('#shade').classList.contains('open')){clearTimeout(shT);shT=setTimeout(shut,8000)}},true);
// Say when Wi-Fi or Bluetooth connects or disconnects
let link=null;setInterval(()=>{const now={'Wi-Fi':!!status.wifi,'Bluetooth':!!status.bluetooth};if(link)for(const k in now)if(now[k]!=link[k])toast(k+(now[k]?' connected':' disconnected'));link=now},1000);
// Version 8
if(!state.v8){state.v8=1;state.view='time';save()}
const setView0=setView;setView=(v,dir)=>{if(v!=view){state.view=v;save()}setView0(v,dir)};
// One big circle clock as the only extra slide
const ring=(r,f,c)=>`<circle cx="100" cy="100" r="${r}" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="100" cy="100" r="${r}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="${f*100} 100" transform="rotate(-90 100 100)"/>`;
const ringFace=()=>{const d=new Date();return `<svg viewBox="0 0 200 200" style="height:min(56vh,44vw);display:block;margin:auto"><circle cx="100" cy="100" r="99" fill="var(--glass)"/>${ring(91,(d.getHours()%12+d.getMinutes()/60)/12,'var(--a)')+ring(78,d.getMinutes()/60,'var(--a2)')+ring(65,d.getSeconds()/60,'#ffb020')}<text x="100" y="112" text-anchor="middle" fill="currentColor" font-size="36" font-weight="300">${timeText()}</text></svg>`};
VIEWS.push('rings');if(!VIEWS.includes(state.view)&&state.view!='auto'){state.view='time';save()}
const hero0=renderHero;renderHero=dir=>{document.body.classList.toggle('big',view=='rings');if(view!='rings')return hero0(dir);shown=view;
  $('#hero').innerHTML=`<div class="view" style="--in:${dir||'fromR'}"><div id="face">${ringFace()}</div></div>`;renderMini()};
const tick0=tickHero;tickHero=()=>{if($('#face'))$('#face').innerHTML=ringFace();tick0()};
// Chosen colour also drives the welcome line
const apply2=apply;apply=()=>{apply2();const s=document.body.style;state.accent=='auto'?s.removeProperty('--a2'):s.setProperty('--a2',state.accent)};
// Only switched-on things show in the corner
const demo={wifi:false,bluetooth:false,volume:60,speed:-1};if(!native)getStatus=()=>({...demo,...status});
if(!native)status={...demo};
renderBar=()=>{$('#bar').innerHTML=`<b></b><i class="grip"></i><span>${['airplane','gps','hotspot','wifi','bluetooth'].filter(k=>status[k]).map(k=>icon(k)).join('')}<b>${timeText()}</b></span>`};
// Hold Wi-Fi / Bluetooth in the pull-down to open its screen (pick network, type password)
let lp;addEventListener('pointerdown',e=>{const b=e.target.closest('#shade [data-act=toggle]');if(!b||!['wifi','bluetooth','hotspot','gps','airplane'].includes(b.dataset.id))return;
  lp=setTimeout(()=>{skip=true;closeShade();native?native.openSettings(b.dataset.id):toast('On the device this opens '+b.dataset.id+' settings')},550)},true);
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>clearTimeout(lp),true));
// 7 more themes, 4 more icon styles, 5 animated wallpapers
const th=(wall,icons,accent,clock)=>({wall,icons,accent,clock});
Object.assign(THEMES,{ocean:th('ocean','glass','#5cb8ff','thin'),forest:th('fireflies','clear','#3dffa8','bold'),gold:th('black','gold','#e8bd6a','thin'),sunset:th('sunset','square','#ff3355','heavy'),galaxy:th('galaxy','neon','#b18cff','glow'),matrix:th('matrix','outline','#3dffa8','dot'),night:th('bokeh','accent','#5cb8ff','wide')});
Object.assign(OPTIONS.find(o=>o[0]=='icons')[2],{accent:'My colour',square:'Square',outline:'Outline',gold:'Gold'});
document.head.insertAdjacentHTML('beforeend','<style>body.icon-accent .ic{background:var(--a);color:#000}body.icon-square .ic{border-radius:.3rem;background:hsl(var(--h),70%,42%);color:#fff}body.icon-outline .ic{background:none;border:2px solid var(--text);color:var(--text)}body.icon-gold .ic{background:linear-gradient(145deg,#f7df9a,#9a7322);color:#1c1405}#dots{flex-wrap:wrap}</style>');
Object.assign(WALLS,{ocean:'Ocean waves',fireflies:'Fireflies',sunset:'Sunset drive',galaxy:'Galaxy',matrix:'Digital rain',bokeh:'City lights'});
const bg2=drawBackground;drawBackground=(t,l,n)=>{const k=state.wall,g=bx,w=bgCanvas.width,h=bgCanvas.height;
  if(state.photo||document.body.classList.contains('behind')||!['ocean','fireflies','sunset','galaxy','matrix','bokeh'].includes(k))return bg2(t,l,n);
  g.fillStyle='#03060f';g.fillRect(0,0,w,h);
  if(k=='ocean')for(let i=0;i<5;i++){g.fillStyle=`hsl(205,70%,${10+i*6}%)`;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+30;x+=30)g.lineTo(x,h*(.5+i*.1)+Math.sin(x*.012+t*(1+i*.2)+i)*(14+l*30));g.lineTo(w,h);g.fill()}
  if(k=='fireflies')for(let i=0;i<45;i++)glow(g,(R(i)*w+Math.sin(t*.4+i)*60),(R(i+2)*h+Math.cos(t*.5+i)*40),6+R(i+4)*10+l*12,'#d8ff6acc');
  if(k=='bokeh')for(let i=0;i<28;i++)glow(g,(R(i)*w+t*12*(1+R(i+1)))%w,R(i+5)*h,30+R(i+3)*50,['#ffb03d66','#ff4f7a55','#4fb8ff55'][i%3]);
  if(k=='sunset'){const y=h*.56;glow(g,w/2,y,h*.6,'#ff5a2acc');g.fillStyle='#ffd27a';g.beginPath();g.arc(w/2,y,h*.18,3.14,6.29);g.fill();g.fillStyle='#120718';g.fillRect(0,y,w,h-y);g.fillStyle='#ffd27a';for(let i=0;i<8;i++){const p=((i+t*2)%8)/8;g.fillRect(w/2-2-p*5,y+p*p*(h-y),4+p*10,6+p*26)}}
  if(k=='galaxy')for(let i=0;i<220;i++){const r=R(i)*h*.75,a=(i%3)*2.094+r*.012+t*.12+R(i+4)*.7;g.fillStyle=`hsl(${220+R(i+2)*90},80%,75%)`;g.fillRect(w/2+Math.cos(a)*r*1.5,h/2+Math.sin(a)*r*.7,2,2)}
  if(k=='matrix'){g.font='15px monospace';for(let i=0;i<w/22;i++){const y=(R(i)+t*(.12+R(i+3)*.2))%1.3*h;for(let j=0;j<10;j++){g.fillStyle=`rgba(61,255,168,${1-j/10})`;g.fillText((i*7+j)%10,i*22,y-j*17)}}}};
apply();
// Version 9: all slides, more analog faces, smart colour, mood, smoother cards
const WC={city:'#5cb8ff',aurora:'#3dffa8',stars:'#b18cff',rain:'#5cb8ff',grid:'#ff3355',black:'#5cb8ff',speedo:'#ff3355',watch:'#e8bd6a',hybrid:'#e8bd6a',beats:'#b18cff',ocean:'#5cb8ff',fireflies:'#3dffa8',sunset:'#ff3355',galaxy:'#b18cff',matrix:'#3dffa8',bokeh:'#e8bd6a'};
if(state.match===undefined)state.match=true;
const wall0=ACTIONS.wall;ACTIONS.wall=k=>{if(state.match){state.accent=WC[k];state.icons='accent'}wall0(k);apply()};
OPTIONS.push(['match','Smart colour (follows wallpaper)',{true:'Automatic',false:'Manual'}],['mood','Dancer mood',{auto:'From song name',party:'Party',bhakti:'Bhakti',sad:'Sad'}]);
SECS.wall[2].push('match');SECS.auto[2].push('mood');
const draw9=drawCustom;drawCustom=()=>{draw9();const b=$('#custom .set');if(sec=='wall'&&b)b.insertAdjacentHTML('beforeend',`<h3>Colour</h3><div class="row">${Object.entries(ACCENTS).map(([k,c])=>`<button class="dot ${state.accent==k?'on':''}" style="background:${c}" data-act="opt" data-id="accent:${k}"></button>`).join('')}</div>`)};
// More Apps: 3D cards that glide, with a press effect
let pos=null,deck=null;tiltCards=()=>{const e=$('#apps.open .deck');if(!e){deck=null;return}
  if(e!=deck){deck=e;pos=e.scrollLeft-200;e._c=[...e.children].map(c=>[c,c.offsetLeft+c.offsetWidth/2,c.offsetWidth]);e._w=e.clientWidth}
  const to=e.scrollLeft;if(Math.abs(to-pos)<.3)return;pos+=(to-pos)*.22;const mid=pos+e._w/2;
  for(const[c,x,w]of e._c){if(Math.abs(x-mid)>e._w)continue;const k=Math.max(-1.5,Math.min(1.5,(x-mid)/w));c.style.transform=`perspective(60rem) rotateY(${-k*32}deg) translateY(${Math.abs(k)*1.2}rem) scale(${1.1-Math.abs(k)*.13})`}};
document.head.insertAdjacentHTML('beforeend','<style>#dots{display:none!important}#boot #by{font:italic 1.15rem cursive;letter-spacing:.05em}.card{will-change:transform}.card:active{filter:brightness(1.35)}.card:active .ic{scale:1.18}.card .ic{transition:scale .2s}</style>');
apply();
document.head.insertAdjacentHTML('beforeend','<style>body.big #mini{display:none}#hero .view{animation-duration:.45s!important;animation-timing-function:cubic-bezier(.2,.9,.25,1)!important;will-change:transform,opacity}.app:active .ic{scale:.9}.app .ic{transition:scale .15s ease-out}</style>');
apply();
