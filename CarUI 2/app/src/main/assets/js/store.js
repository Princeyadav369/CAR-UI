const DEFAULTS={brand:'CAR UI',name:'Driver',mode:'auto',dayAt:'06:00',nightAt:'18:00',
  apps:['@carplay','@youtube','@music','@phone'],swap:{},uses:{},smart:true,
  clock:'thin',font:'sans-serif',date:'long',hour12:true,accent:'auto',icons:'jewel',trans:'zoom',aod:'mix',idle:30,dancers:true,view:'auto',anim:true,bright:80,photo:false};
let state=JSON.parse(JSON.stringify(DEFAULTS));
try{Object.assign(state,JSON.parse(localStorage.getItem('carui5')||'{}'))}catch(e){}
function save(){try{localStorage.setItem('carui5',JSON.stringify(state))}catch(e){}}
const native=window.Android||null;
const $=s=>document.querySelector(s);
let status={};
function isNight(){
  if(state.mode!='auto') return state.mode=='night';
  const d=new Date(),m=d.getHours()*60+d.getMinutes(),min=t=>+t.slice(0,2)*60+ +t.slice(3),a=min(state.dayAt),b=min(state.nightAt);
  return a<b?(m<a||m>=b):(m<a&&m>=b);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.className='show';clearTimeout(toastT);toastT=setTimeout(()=>t.className='',2800)}
function timeText(){const t=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:state.hour12});return t.replace(/\s?[AP]M/,'')}
function dateText(){const d=new Date();
  if(state.date=='short')return d.toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric'});
  if(state.date=='day')return d.toLocaleDateString('en-US',{weekday:'long'});
  return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}
