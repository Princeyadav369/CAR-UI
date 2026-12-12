// The Customise page. To add an option, add one line to OPTIONS.
const OPTIONS=[
 ['clock','Clock style',{thin:'Thin',bold:'Bold',stack:'Stacked',glow:'Neon outline',analog:'Analog'}],
 ['font','Font',{'sans-serif':'Modern','serif':'Classic','monospace':'Digital','sans-serif-condensed':'Sport','casual':'Fun'}],
 ['date','Date style',{long:'Saturday, 12 December',short:'12/12/2026',day:'Only day'}],
 ['hour12','Time',{true:'12 hour',false:'24 hour'}],
 ['icons','Icon style',{jewel:'Jewel',glass:'Frosted glass',neon:'Neon ring'}],
 ['trans','Opening animation',{zoom:'Zoom',slide:'Slide',flip:'3D flip',warp:'Warp'}],
 ['view','Middle of screen',{auto:'Smart (auto)',time:'Clock',speed:'Speed',music:'Music'}],
 ['aod','Always-on display',{mix:'Smart',fly:'Break & fly',dancers:'Dancers',clock:'Clock only'}],
 ['idle','Start always-on after',{0:'Never',20:'20 sec',30:'30 sec',60:'1 min'}],
 ['dancers','Dancers with music',{true:'On',false:'Off'}],
 ['smart','Most used apps first',{true:'On',false:'Off'}],
 ['mode','Day / Night',{auto:'Automatic',day:'Day',night:'Night'}],
 ['anim','All animations',{true:'On',false:'Off'}]];
const ACCENTS={auto:'linear-gradient(135deg,#5cb8ff,#ff3355)','#5cb8ff':'#5cb8ff','#ff3355':'#ff3355','#e8bd6a':'#e8bd6a','#3dffa8':'#3dffa8','#b18cff':'#b18cff'};
function openCustom(){drawCustom();$('#custom').classList.add('open');document.body.classList.add('behind')}
function drawCustom(){
  const el=$('#custom'),y=el.scrollTop;
  el.innerHTML=`<div class="head"><b>CUSTOMISE</b><button class="round glass" data-act="back">${icon('close')}</button></div><div class="set">
  <h3>Your names</h3><div class="row">Title <input type="text" id="brand" maxlength="18" value="${esc(state.brand)}"> Driver <input type="text" id="name" maxlength="18" value="${esc(state.name)}"></div>
  <h3>Light colour</h3><div class="row">${Object.entries(ACCENTS).map(([k,c])=>`<button class="dot ${state.accent==k?'on':''}" style="background:${c}" data-act="opt" data-id="accent:${k}"></button>`).join('')}</div>
  ${OPTIONS.map(([key,title,vals])=>`<h3>${title}</h3><div class="row">${Object.entries(vals).map(([v,n])=>`<button class="chip ${String(state[key])==v?'on':''}" data-act="opt" data-id="${key}:${v}">${n}</button>`).join('')}</div>`).join('')}
  <h3>Day / Night time</h3><div class="row">Day from <input type="time" id="dayAt" value="${state.dayAt}"> Night from <input type="time" id="nightAt" value="${state.nightAt}"></div>
  <h3>Wallpaper</h3><div class="row"><button class="chip ${state.photo?'':'on'}" data-act="opt" data-id="photo:false">Night Drive (moving)</button><label class="chip ${state.photo?'on':''}">+ My photo<input type="file" id="photo" accept="image/*" hidden></label></div>
  <h3>Music and speed</h3><div class="row"><button class="chip" data-act="set" data-id="notify">Allow song names</button><button class="chip" data-act="sync">Allow beat sync</button>
   <button class="chip ${sender?'on':''}" data-act="sender">This is my phone: send speed</button><button class="chip ${demoAt?'on':''}" data-act="demo">Speed demo</button></div>
  <h3>Device</h3><div class="row"><button class="chip" data-act="set" data-id="home">Set as Home app</button><button class="chip" data-act="replay">Play start-up</button><button class="chip" data-act="reset">Reset all</button></div></div>`;
  el.scrollTop=y;
}
