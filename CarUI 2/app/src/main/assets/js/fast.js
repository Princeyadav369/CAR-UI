// Speed layer for 2 GB devices. Loaded last.
const fit0=fit;fit=()=>{fit0();for(const c of[bgCanvas,cc]){c.width=innerWidth/2|0;c.height=innerHeight/2|0}};fit();
const fx2=drawFx;let dirty=false;drawFx=()=>{if(!shards.length&&!taps.length){if(dirty){fg.clearRect(0,0,fx.width,fx.height);dirty=false}return}dirty=true;fx2()};
// Nothing behind a full screen or the pull-down is redrawn
frame=now=>{requestAnimationFrame(frame);tiltCards();drawFx();
  if(now-last<40||$('#shade.open')||$('.page.open')||!$('#boot').classList.contains('gone'))return;
  const step=Math.min(now-last,100)/1000;last=now;
  if(state.anim)time+=step*(1+music.level*1.5+(speedNow()||0)/60);
  if(!aod)drawBackground(time,music.level,nightWas);
  if(state.anim)drawDancers(now/1000,aod&&aod.style=='dancers');else cx.clearRect(0,0,cc.width,cc.height);
  if($('.cover'))$('.cover').style.setProperty('--lv',music.level);
  moveIdle()};
// Pull-down: built once, later only updated
const shade0=renderShade;renderShade=()=>{const s=$('#shade');if(!s.firstElementChild)return shade0();
  for(const b of s.querySelectorAll('.tg')){const k=b.dataset.id;b.classList.toggle('on',!!(k=='night'?isNight():status[k]))}
  const v=$('#volume');v.value=status.volume??50;v.style.setProperty('--v',v.value+'%')};
const oldBar=$('#bar'),bar=oldBar.cloneNode(true);oldBar.replaceWith(bar);
let py=null,ph=0,raf=0;
bar.addEventListener('pointerdown',e=>{py=e.clientY;renderShade();ph=$('#shade').offsetHeight;bar.setPointerCapture(e.pointerId)});
bar.addEventListener('pointermove',e=>{const y=e.clientY;if(py==null||y-py<8||raf)return;raf=requestAnimationFrame(()=>{raf=0;if(py==null)return;const s=$('#shade');s.style.transition='none';s.style.visibility='visible';s.style.transform=`translate3d(0,${Math.min(0,y-ph)}px,0)`})});
const end=e=>{if(py==null)return;const d=e.clientY-py;py=null;const s=$('#shade');s.style.transition=s.style.visibility='';(d<8||d>60)?openShade():closeShade()};
bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
let barHtml='';const bar1=renderBar;renderBar=()=>{const key=[timeText(),...['airplane','gps','hotspot','wifi','bluetooth'].map(k=>!!status[k])].join();if(key!=barHtml||!$('#bar').firstElementChild){barHtml=key;bar1()}};
// Buttons react at once, then confirm with the device
const tog=ACTIONS.toggle;ACTIONS.toggle=k=>{if(native&&(k=='wifi'||k=='bluetooth'||k=='mute')){
    if(k=='mute'){native.mute()}else{status[k]=!status[k];native.toggle(k)}
    renderShade();renderBar();for(const t of[900,3000])setTimeout(()=>{status=getStatus();renderShade();renderBar()},t)}
  else tog(k)};
// Remove apps from the bottom bar from Settings too
SECS.dock=['Bottom bar (remove apps)','➖',[]];
const draw10=drawCustom;drawCustom=()=>{draw10();const b=$('#custom .set');if(sec=='dock'&&b)b.innerHTML=`<h3>Tap an app to remove it</h3><div class="row">${dockIds().map(id=>{const m=meta(id);return m?`<button class="chip" data-act="unpin" data-id="${esc(id)}">✕ ${esc(m.name)}</button>`:''}).join('')}</div>`};
ACTIONS.unpin=id=>{state.apps=state.apps.filter(x=>x!==id);delete state.uses[id];save();renderDock();drawCustom();toast('Removed')};
function appsChanged(){cache=null;if(!editing)renderDock()}
// More Apps: flat cover-flow (no 3D layers), and the cards are freed after closing
let lastX=-1,lastDeck=null;tiltCards=()=>{const e=$('#apps.open .deck');if(!e){lastDeck=null;return}
  if(e===lastDeck&&e.scrollLeft===lastX)return;
  if(e!==lastDeck){lastDeck=e;e._c=[...e.children].map(c=>[c,c.offsetLeft+c.offsetWidth/2,c.offsetWidth]);e._w=e.clientWidth}
  lastX=e.scrollLeft;const mid=lastX+e._w/2;
  for(const[c,x,w]of e._c){if(Math.abs(x-mid)>e._w)continue;const k=Math.min(1.5,Math.abs(x-mid)/w);c.style.transform=`translateY(${k*.9}rem) scale(${1.1-k*.14})`}};
let freeT;const open11=openApps;openApps=slot=>{clearTimeout(freeT);open11(slot)};
const home11=goHome;goHome=()=>{home11();clearTimeout(freeT);freeT=setTimeout(()=>{if(!$('#apps.open'))$('#apps').innerHTML=''},700)};
ACTIONS.back=goHome;
// Wallpaper rests after 15 s without touch or music: redrawn once a second only
if(state.rest===undefined)state.rest=true;
OPTIONS.push(['rest','Rest wallpaper when idle (less load)',{true:'On',false:'Off'}]);SECS.auto[2].push('rest');
const frame13=frame;let restAt=0;
frame=now=>{const resting=state.rest&&!aod&&!music.playing&&!(speedNow()>5)&&Date.now()-touched>15000;
  if(!resting)return frame13(now);
  requestAnimationFrame(frame);drawFx();
  if(now-restAt<1000||$('#shade.open')||$('.page.open'))return;restAt=now;
  drawBackground(time,0,nightWas);cx.clearRect(0,0,cc.width,cc.height)};
// Quiet auto clean: every minute, only while nobody is touching. Settings and wallpapers stay saved.
function cleanNow(){
  if(Date.now()-touched<20000||editing||aod)return false;
  if(!$('#apps.open')){$('#apps').innerHTML='';lastDeck=null}
  if(!$('#custom.open'))$('#custom').innerHTML='';
  if(!$('#shade.open'))$('#shade').innerHTML='';
  shards=[];taps=[];
  if(state.wall!='city'||state.photo){skyL=townL=null;layerKey=''}
  if(!state.photo)photo=null;
  native?.clean?.();return true}
setInterval(cleanNow,60000);
