const BUILTIN={'@carplay':['CarPlay','car',215],'@youtube':['YouTube','youtube',352],'@music':['Music','music',285],'@phone':['Phone','phone',145],'@more':['More Apps','apps',36]};
const URLS={'@youtube':'https://www.youtube.com','@music':'https://music.youtube.com','@phone':'tel:'};
let cache=null,editing=false;
function getApps(){ if(!cache)cache=(native?JSON.parse(native.getApps()):['Spotify','Netflix','Facebook','Camera','Radio','Files','Chrome','Gallery'].map(n=>({name:n,pkg:n}))).sort((a,b)=>a.name.localeCompare(b.name));return cache }
function meta(id){
  const real=getApps().find(a=>a.pkg==(state.swap[id]||id)),b=BUILTIN[id];
  if(!real&&!b)return null;
  const swapped=state.swap[id]&&real, name=swapped?real.name:b?b[0]:real.name;
  const hue=b&&!swapped?b[2]:[...name].reduce((s,c)=>s+c.charCodeAt(0)*13,0)%360;
  const pic=real&&real.icon&&id!='@carplay'?`<img src="data:image/png;base64,${real.icon}" alt="" draggable="false">`:icon(b?b[1]:'apps');
  return {name,hue,pic};
}
const uses=id=>state.uses[id]||0;
function dockIds(){          // your apps (most used first), then other apps you use a lot
  const mine=[...state.apps];
  if(state.smart){mine.sort((a,b)=>uses(b)-uses(a));
    Object.keys(state.uses).filter(id=>uses(id)>=3&&!mine.includes(id)&&!Object.values(state.swap).includes(id)&&meta(id)).sort((a,b)=>uses(b)-uses(a)).slice(0,Math.max(0,5-mine.length)).forEach(id=>mine.push(id))}
  return mine.slice(0,7);
}
function appButton(id,removable){const m=meta(id);if(!m)return'';
  return `<button class="app" data-app="${esc(id)}" style="--h:${m.hue}"><span class="ic">${m.pic}</span><span class="n">${esc(m.name)}</span>${removable?`<i class="x" data-act="remove" data-id="${esc(id)}">×</i>`:''}</button>`}
function allAppIds(){const own=Object.keys(BUILTIN).filter(k=>k!='@more'),taken=new Set(Object.values(state.swap));
  return own.concat(getApps().map(a=>a.pkg).filter(p=>!taken.has(p))).filter(meta).sort((a,b)=>uses(b)-uses(a))}
function openApp(id,el){
  if(id=='@more')return openApps();
  const pkg=state.swap[id]||(BUILTIN[id]?null:id);
  if(id=='@carplay'&&!pkg){toast('Choose the CarPlay app of your box');return openApps(id)}
  state.uses[id]=uses(id)+1;save();
  launchAnim(el,meta(id),()=>{ if(!native)return toast('On the device this opens '+meta(id).name); pkg?native.launch(pkg):native.openUrl(URLS[id]) });
}
function launchAnim(el,m,done){          // the icon grows to full screen, then the app opens
  if(!state.anim||!el)return done();
  const r=el.getBoundingClientRect(),d=document.createElement('div');d.id='launch';d.innerHTML=m.pic.replace('<img','<img style="width:6rem;height:6rem"');
  Object.assign(d.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});d.style.setProperty('--h',m.hue);document.body.appendChild(d);
  d.offsetWidth;Object.assign(d.style,{left:0,top:0,width:'100%',height:'100%',borderRadius:0});
  setTimeout(done,460);setTimeout(()=>d.remove(),1300);
}
/* More Apps: 3D cards, most used first */
let picking=null;
function openApps(slot=null){
  picking=slot;const el=$('#apps');
  el.innerHTML=`<div class="head"><b>${slot=='+'?'ADD TO HOME':slot?'CHOOSE APP':'ALL APPS'}</b><button class="round glass" data-act="back">${icon('close')}</button></div>
   <div class="deck">${allAppIds().map(id=>{const m=meta(id);return `<button class="card" data-app="${esc(id)}" style="--h:${m.hue}"><i class="pin">${state.apps.includes(id)?'ON HOME':''}</i><span class="ic">${m.pic}</span><span class="n">${esc(m.name)}</span></button>`}).join('')}</div>
   <div class="hint">SWIPE · TAP TO ${slot?'SELECT':'OPEN'}${slot?'':' · HOLD TO ADD TO HOME'}</div>${slot&&slot!='+'?'<div class="hint" style="margin-top:.5rem"><button class="chip" data-act="original">Use original button</button></div>':''}`;
  el.classList.add('open');document.body.classList.add('behind');
  const d=el.querySelector('.deck'),c=d.children[1];if(c)d.scrollLeft=c.offsetLeft-(d.clientWidth-c.offsetWidth)/2;
}
function tiltCards(){const d=$('#apps.open .deck');if(!d)return;const mid=d.scrollLeft+d.clientWidth/2;
  for(const el of d.children){const off=el.offsetLeft+el.offsetWidth/2-mid;if(Math.abs(off)>d.clientWidth)continue;const k=Math.max(-1.5,Math.min(1.5,off/el.offsetWidth));
    el.style.transform=`rotateY(${-k*30}deg) translateZ(${-Math.abs(k)*3}rem) scale(${1.08-Math.abs(k)*.1})`}}
