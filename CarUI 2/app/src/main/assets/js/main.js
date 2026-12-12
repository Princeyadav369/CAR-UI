// Starts everything and handles touch
let sender=false,touched=Date.now(),nightWas=null;
function getStatus(){return native?JSON.parse(native.status()):{wifi:true,bluetooth:true,volume:60,speed:-1}}
function fit(){const w=innerWidth,h=innerHeight;document.documentElement.style.fontSize=Math.max(9,w>h?Math.min(w/64,h/36):w/30)+'px';
  for(const c of[bgCanvas,cc,fx]){c.width=w;c.height=h}}
function apply(){
  nightWas=isNight();
  const keep=[...document.body.classList].filter(c=>['behind','intro','editing','idle'].includes(c));
  document.body.className=[nightWas?'night':'day','icon-'+state.icons,'tr-'+state.trans,state.anim?'':'no-anim',...keep].join(' ');
  document.body.style.setProperty('--font',state.font);
  if(state.accent=='auto'){document.body.style.removeProperty('--a')}else document.body.style.setProperty('--a',state.accent);
  renderBar();renderDock();heroKey='';renderHero('none');
}
function goHome(){stopIdle();closeShade();editing=false;document.body.classList.remove('editing','behind');$('#apps').classList.remove('open');$('#custom').classList.remove('open');apply()}
function boot(){
  const b=$('#boot');b.innerHTML=`<svg viewBox="9 9 90 90" style="width:9rem;height:9rem;border-radius:24%"><defs><linearGradient id="cg0" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="108"><stop stop-color="#232a52"/><stop offset="1" stop-color="#05060c"/></linearGradient><linearGradient id="cg3" gradientUnits="userSpaceOnUse" x1="54" y1="36" x2="54" y2="51"><stop stop-color="#ff9a3d"/><stop offset="1" stop-color="#e0182d"/></linearGradient><linearGradient id="cg7" gradientUnits="userSpaceOnUse" x1="54" y1="49" x2="54" y2="71"><stop stop-color="#ff5a36"/><stop offset="1" stop-color="#a3001f"/></linearGradient></defs><path d="M0,0H108V108H0Z" fill="url(#cg0)"/><path d="M24,47H33L35,51L27,52Z" fill="#ff6a2b"/><path d="M84,47H75L73,51L81,52Z" fill="#ff6a2b"/><path d="M35,51L42,38Q43,36 46,36H62Q65,36 66,38L73,51Z" fill="url(#cg3)"/><path d="M40,49L44.5,40H63.5L68,49Z" fill="#0b1022"/><path d="M24,70H34V75Q34,78 31,78H27Q24,78 24,75Z" fill="#11131c"/><path d="M74,70H84V75Q84,78 81,78H77Q74,78 74,75Z" fill="#11131c"/><path d="M22,66L24,55Q28,49 38,49L54,53L70,49Q80,49 84,55L86,66Q86,71 81,71H27Q22,71 22,66Z" fill="url(#cg7)"/><path d="M26,55L42,59.5L40,62.5L28,60Z" fill="#e9fbff"/><path d="M82,55L66,59.5L68,62.5L80,60Z" fill="#e9fbff"/><path d="M39,64H69L64,69H44Z" fill="#14060c"/><path d="M28,83H80V84.6H28Z" fill="#38d6ff"/><path d="M38,88H70V89.2H38Z" fill="#1f6f99"/></svg><b>${esc(state.brand)}</b><i></i><span>WELCOME ${esc(state.name).toUpperCase()}</span>`;b.classList.remove('gone');
  setTimeout(()=>{b.classList.add('gone');document.body.classList.add('intro');touched=Date.now();setTimeout(()=>document.body.classList.remove('intro'),1600)},1300);
}
const ACTIONS={
  back:goHome, closeShade, done:()=>{editing=false;document.body.classList.remove('editing');renderDock()},
  add:()=>openApps('+'), remove:id=>{state.apps=state.apps.filter(x=>x!==id);delete state.uses[id];save();renderDock()},
  original:()=>{delete state.swap[picking];save();goHome()},
  media:m=>{if(native)native.media(m);else if(m=='play')music.demo=!music.demo;setTimeout(()=>{pollTrack();if(!native&&state.view=='auto'){manualUntil=0;view=autoView();renderHero()}else tickHero()},250)},
  toggle:k=>{
    if(k=='night'){state.mode=isNight()?'day':'night';save();apply()}
    else if(k=='custom'){closeShade();openCustom();return}
    else if(k=='screen'){closeShade();$('#dim').style.display='block';return}
    else if(!native){status[k]=!status[k];toast('Works on the device')}
    else if(k=='wifi'||k=='bluetooth')native.toggle(k);else if(k=='mute')native.mute();else native.openSettings(k);
    renderShade();renderBar()},
  opt:s=>{const i=s.indexOf(':'),k=s.slice(0,i),v=s.slice(i+1);state[k]=v=='true'?true:v=='false'?false:k=='idle'?+v:v;
    if(k=='view'){view=autoView()}save();apply();drawCustom()},
  set:k=>native?native.openSettings(k):toast('Opens on the device'),
  sync:()=>native?native.musicSync():toast('Works on the device'),
  sender:()=>{if(!native)return toast('Use this on an Android phone');sender=!sender;native.speedSender(sender);drawCustom()},
  demo:()=>{demoAt=demoAt?0:Date.now();manualUntil=0;goHome();view=autoView();renderHero()},
  replay:()=>{goHome();boot()},
  reset:()=>{try{localStorage.removeItem('carui5')}catch(e){}location.reload()},
};
let press=null,skip=false;
document.addEventListener('pointerdown',e=>{
  touched=Date.now();skip=false;
  if($('#dim').style.display=='block'){$('#dim').style.display='';skip=true;return}
  if(aod){stopIdle();skip=true;swipeX=null;return}
  const el=e.target.closest('[data-app]');
  if(!el||e.target.closest('.x')){ if(state.anim&&!e.target.closest('input'))burst(e.clientX,e.clientY,210,6,5); return}
  press={id:el.dataset.app,el,x:e.clientX,y:e.clientY};
  press.timer=setTimeout(()=>{
    if(el.closest('#apps')){skip=true;if(!state.apps.includes(press.id)){state.apps.push(press.id);save();renderDock();el.querySelector('.pin').textContent='ON HOME'}toast('Added to Home')}
    else if(!editing){skip=true;editing=true;press=null;document.body.classList.add('editing');renderDock();toast('Drag to move · tap to change app · × removes')}
  },650);
},true);
document.addEventListener('pointermove',e=>{
  if(!press||Math.hypot(e.clientX-press.x,e.clientY-press.y)<14)return;
  clearTimeout(press.timer);press.moved=true;
  if(!editing||!press.el.closest('#dock'))return;
  const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('#dock [data-app]');
  if(over&&over.dataset.app!=press.id){const a=dockIds(),i=a.indexOf(press.id),j=a.indexOf(over.dataset.app);
    if(i>=0&&j>=0){a.splice(i,1);a.splice(j,0,press.id);state.apps=a;state.smart=false;save();renderDock()}}
});
function release(){if(!press)return;clearTimeout(press.timer);if(press.moved)skip=true;press=null}
document.addEventListener('pointerup',()=>{touched=Date.now();release()});document.addEventListener('pointercancel',release);
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{
  if(skip){skip=false;return}
  const act=e.target.closest('[data-act]');if(act)return ACTIONS[act.dataset.act](act.dataset.id);
  const el=e.target.closest('[data-app]');if(!el)return;const id=el.dataset.app;
  if(el.closest('#apps')&&picking){if(picking=='+'){if(!state.apps.includes(id))state.apps.push(id)}else state.swap[picking]=id;save();return goHome()}
  if(editing){if(id!='@more')openApps(id);return}
  openApp(id,el.querySelector('.ic'));
},true);
document.addEventListener('scroll',()=>touched=Date.now(),true);
document.addEventListener('input',e=>{const{id,value}=e.target;touched=Date.now();
  if(id=='volume'||id=='bright'){e.target.style.setProperty('--v',value+'%');if(id=='bright'){state.bright=+value;save()}return native&&(id=='volume'?native.setVolume(+value):native.setBrightness(+value))}
  if(['brand','name','dayAt','nightAt'].includes(id)&&value){state[id]=value;save();renderBar()}});
document.addEventListener('change',e=>{
  if(e.target.id!='photo'||!e.target.files[0])return;
  const img=new Image(),url=URL.createObjectURL(e.target.files[0]);
  img.onload=()=>{const k=Math.min(1,1600/img.width),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
    try{localStorage.setItem('carui5-photo',c.toDataURL('image/jpeg',.82))}catch(x){return toast('Photo is too big')}
    state.photo=true;save();loadPhoto();drawCustom()};
  img.src=url;
});
let last=0,time=3;
function frame(now){
  requestAnimationFrame(frame);tiltCards();if(now-last<33)return;const step=Math.min(now-last,100)/1000;last=now;
  if(state.anim)time+=step*(1+music.level*1.5+(speedNow()||0)/60);
  if(!aod)drawBackground(time,music.level,nightWas);
  if(state.anim)drawDancers(now/1000,aod&&aod.style=='dancers');else cx.clearRect(0,0,cc.width,cc.height);
  if($('.cover'))$('.cover').style.setProperty('--lv',music.level);
  moveIdle();drawFx();
}
setInterval(()=>{
  status=getStatus();renderBar();
  if(isNight()!=nightWas)apply();
  if(state.view!='auto'||Date.now()>manualUntil){const v=autoView();if(v!=view&&(state.view!='auto'||Date.now()>manualUntil))setView(v,'fromR')}
  tickHero();if(aod){tickAod();return}
  const busy=editing||document.body.classList.contains('behind')||$('#shade').classList.contains('open');
  if(state.idle&&state.anim&&!busy&&Date.now()-touched>state.idle*1000)startIdle();
},1000);
addEventListener('resize',()=>{fit();apply()});
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else{$('#launch')?.remove();touched=Date.now();if(hiddenAt&&Date.now()-hiddenAt>600000){goHome();boot()}}});
fit();status=getStatus();loadPhoto();pollTrack();view=autoView();apply();requestAnimationFrame(frame);
