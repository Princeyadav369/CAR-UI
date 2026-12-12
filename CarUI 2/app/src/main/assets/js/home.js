// Middle of the screen: TIME, SPEED or MUSIC. Chooses by itself, or swipe to choose.
const VIEWS=['time','speed','music'];
let view='time',manualUntil=0,demoAt=0,shown='';
function speedNow(){return demoAt?Math.round(62+42*Math.sin((Date.now()-demoAt)/2600)):status.speed>=0?Math.round(status.speed):null}
function autoView(){
  if(state.view!='auto')return state.view;
  if(speedNow()>5)return'speed';
  return music.playing?'music':'time';
}
function clockHTML(){const [h,m]=timeText().split(':');return state.clock=='stack'?`<b>${h}</b>${m}`:`${h}:${m}`}
function gauge(){
  const pt=(a,r)=>[200+Math.cos(a*Math.PI/180)*r,200+Math.sin(a*Math.PI/180)*r];
  let ticks='';for(let i=0;i<=45;i++){const a=135+i*6,big=i%5==0,[x,y]=pt(a,160),[X,Y]=pt(a,big?138:150);ticks+=`<path d="M${x} ${y}L${X} ${Y}" stroke="currentColor" opacity="${big?1:.35}" stroke-width="${big?4:2}"/>`}
  const [x,y]=pt(135,176),[X,Y]=pt(45,176),arc=`M${x} ${y}A176 176 0 1 1 ${X} ${Y}`;
  return `<svg class="gauge" viewBox="0 0 400 390"><circle cx="200" cy="200" r="194" fill="var(--glass)" stroke="var(--line)"/>${ticks}
   <path d="${arc}" fill="none" stroke="var(--line)" stroke-width="10"/><path id="garc" d="${arc}" fill="none" stroke="var(--a2)" stroke-width="10" pathLength="100" stroke-dasharray="0 100" style="filter:drop-shadow(0 0 8px var(--a2));transition:stroke-dasharray .9s"/>
   <g id="needle" style="transform-origin:200px 200px;transform:rotate(135deg);transition:transform .9s cubic-bezier(.3,1.4,.5,1)"><path d="M292 200H352" stroke="var(--a2)" stroke-width="6" stroke-linecap="round"/></g>
   <circle cx="200" cy="200" r="88" fill="var(--glass)" stroke="var(--a2)" stroke-width="2"/>
   <text id="kmh" x="200" y="222" text-anchor="middle" fill="currentColor" font-size="70" font-weight="800" font-style="italic">--</text>
   <text id="src" x="200" y="254" text-anchor="middle" fill="var(--soft)" font-size="14" letter-spacing="4">KM/H</text></svg>`;
}
function renderHero(dir='fromR'){
  shown=view;
  const inner=view=='time'?(state.clock=='analog'?analog():`<div class="clock">${clockHTML()}</div>`)+`<div class="date">${dateText()}</div>`
    :view=='speed'?gauge()
    :`<div class="cover">${music.cover?'':icon('music')}</div><div id="title">${esc(music.title||(music.playing?'Music playing':'Press play'))}</div><div class="date">${esc(music.artist)}</div>
      <div class="ctl"><button data-act="media" data-id="prev">${icon('prev')}</button><button class="main" data-act="media" data-id="play">${playBtn()}</button><button data-act="media" data-id="next">${icon('next')}</button></div>`;
  $('#hero').innerHTML=`<div class="view c-${state.clock}" style="--in:${dir}">${inner}</div>`;
  if(view=='music'&&music.cover)$('.cover').style.backgroundImage=`url(data:image/jpeg;base64,${music.cover})`;
  $('#dots').innerHTML=VIEWS.map(v=>`<i class="${v==view?'on':''}"></i>`).join('');
  renderMini();tickHero();
}
function analog(){return `<svg class="gauge" style="max-height:15rem" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="var(--glass)" stroke="var(--a)" stroke-width="2"/>${Array.from({length:12},(_,i)=>`<path d="M100 12v12" stroke="currentColor" stroke-width="3" transform="rotate(${i*30} 100 100)"/>`).join('')}
  <path id="hh" d="M100 100V52" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path id="mh" d="M100 100V30" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path id="sh" d="M100 112V24" stroke="var(--a2)" stroke-width="2"/><circle cx="100" cy="100" r="5" fill="var(--a2)"/></svg>`}
function renderMini(){
  $('#mini').innerHTML=view=='music'?'':`<div class="pill glass"><small>${esc(music.title||'Music')}</small><button data-act="media" data-id="prev">${icon('prev')}</button><button data-act="media" data-id="play">${playBtn()}</button><button data-act="media" data-id="next">${icon('next')}</button></div>`;
}
let heroKey='';
function tickHero(){
  const d=new Date();
  if(view=='time'&&$('#hero .clock'))$('#hero .clock').innerHTML=clockHTML();
  if($('#hh')){const rot=(s,a)=>$(s).setAttribute('transform',`rotate(${a} 100 100)`);rot('#hh',(d.getHours()%12)*30+d.getMinutes()/2);rot('#mh',d.getMinutes()*6);rot('#sh',d.getSeconds()*6)}
  if($('#kmh')){const v=speedNow();$('#kmh').textContent=v??'--';const f=Math.min(1,(v||0)/180);$('#garc').style.strokeDasharray=`${f*100} 100`;$('#needle').style.transform=`rotate(${135+f*270}deg)`;
    $('#src').textContent=demoAt?'DEMO':v==null?'CONNECT PHONE':'KM/H'}
  const key=[music.title,music.playing,music.cover.length].join();
  if(key!=heroKey){heroKey=key;view=='music'?renderHero('none'):renderMini()}
}
function setView(v,dir){if(v==view&&v==shown)return;view=v;renderHero(dir)}
let swipeX=null;
$('#hero').addEventListener('pointerdown',e=>swipeX=e.clientX);
addEventListener('pointerup',e=>{if(swipeX==null)return;const d=e.clientX-swipeX;swipeX=null;if(Math.abs(d)<60)return;
  manualUntil=Date.now()+45000;setView(VIEWS[(VIEWS.indexOf(view)+(d<0?1:VIEWS.length-1))%VIEWS.length],d<0?'fromR':'fromL')});
function renderDock(){$('#dock').className='glass';$('#dock').innerHTML=dockIds().map(id=>appButton(id,true)).join('')+
  (editing?`<button class="app" data-act="add" style="--h:120"><span class="ic">${icon('plus')}</span><span class="n">Add</span></button><button class="app" data-act="done" style="--h:145"><span class="ic">✓</span><span class="n">Done</span></button>`
  :appButton('@more'))}
