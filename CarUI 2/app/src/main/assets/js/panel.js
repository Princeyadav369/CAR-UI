// Pull down from the top: 10 useful car controls
const TOGGLES=[['wifi','Wi-Fi'],['bluetooth','Bluetooth'],['hotspot','Hotspot'],['gps','Location'],['airplane','Airplane'],['night','Night'],['mute','Mute'],['assistant','Voice'],['screen','Screen off'],['custom','Customise']];
const TICON={night:'moon',custom:'set'};
function renderShade(){
  $('#shade').innerHTML=`<div class="toggles">${TOGGLES.map(([k,n])=>`<button class="tg ${(k=='night'?isNight():status[k])?'on':''}" data-act="toggle" data-id="${k}"><b class="glass">${icon(TICON[k]||k)}</b>${n}</button>`).join('')}</div>
  <div class="slide">${icon('sound')}<input type="range" id="volume" style="--v:${status.volume??50}%" value="${status.volume??50}"></div>
  <div class="slide">${icon('display')}<input type="range" id="bright" min="5" style="--v:${state.bright}%" value="${state.bright}"></div>
  <div class="hint" style="margin-top:.8rem"><button data-act="closeShade">▲ CLOSE</button></div>`;
}
function openShade(){renderShade();$('#shade').style.transform='';$('#shade').classList.add('open')}
function closeShade(){$('#shade').style.transform='';$('#shade').classList.remove('open')}
let pull=null;
$('#bar').addEventListener('pointerdown',e=>{pull=e.clientY;renderShade();$('#bar').setPointerCapture(e.pointerId)});
$('#bar').addEventListener('pointermove',e=>{if(pull==null||e.clientY-pull<8)return;const s=$('#shade');s.style.transition='none';s.style.transform=`translateY(${Math.min(0,e.clientY-s.offsetHeight)}px)`});
function endPull(e){if(pull==null)return;const d=e.clientY-pull;pull=null;$('#shade').style.transition='';(d<8||d>60)?openShade():closeShade()}
$('#bar').addEventListener('pointerup',endPull);$('#bar').addEventListener('pointercancel',endPull);
function renderBar(){
  const mark=k=>`<span class="${status[k]?'':'off'}">${icon(k)}</span>`;
  $('#bar').innerHTML=`<b>${esc(state.brand)}</b><i class="grip"></i><span>${mark('wifi')}${mark('bluetooth')}<b>${timeText()}</b></span>`;
}
