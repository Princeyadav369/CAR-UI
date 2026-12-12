// Senses music by itself: playing or not, how loud, song name and cover
const music={playing:false,level:0,title:'',artist:'',cover:'',access:true,demo:false};
function pollTrack(){
  if(!native){music.playing=music.demo;music.title=music.demo?'Demo song':'';music.artist=music.demo?'Preview only':'';return}
  const t=JSON.parse(native.track());music.playing=!!t.playing;music.access=t.access!==false;music.artist=t.artist||'';
  if((t.title||'')!==music.title){music.title=t.title||'';music.cover=native.cover()}
}
function pollLevel(){
  let v=-1;if(native&&music.playing)v=native.level();
  if(v<0)v=music.playing?30+50*Math.abs(Math.sin(Date.now()/250))*(.6+Math.random()*.4):0;   // soft beat if the device can't measure
  music.level+=(v/100-music.level)*.5;
}
setInterval(pollLevel,150);setInterval(pollTrack,2500);
const playBtn=()=>icon(music.playing?'pause':'play');
