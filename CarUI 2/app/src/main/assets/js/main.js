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
  const b=$('#boot');b.innerHTML=`<b>${esc(state.brand)}</b><i></i><span>WELCOME ${esc(state.name).toUpperCase()}</span>`;b.classList.remove('gone');
  setTimeout(()=>{b.classList.add('gone');document.body.classList.add('intro');touched=Date.now();setTimeout(()=>document.body.classList.remove('intro'),1600)},2400);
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
fit();status=getStatus();loadPhoto();pollTrack();view=autoView();apply();boot();requestAnimationFrame(frame);
