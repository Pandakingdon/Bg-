(()=>{
const MUSIC_URL='https://files.catbox.moe/qjjl9m.mp3';
const BASE_VOL=0.25,DUCK_VOL=0.10;
let bgm=null,muted=false,unlocked=false,duckTimer=0,actx=null;

function ensureCtx(){
  if(actx)return actx;
  const C=window.AudioContext||window.webkitAudioContext;
  if(C)actx=new C();
  return actx;
}
function tone(freq,dur,type='sine',vol=0.12,slideTo=0){
  const c=ensureCtx();if(!c||muted)return;
  const o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);
  if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,c.currentTime+dur);
  g.gain.setValueAtTime(vol,c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+dur);
  o.connect(g);g.connect(c.destination);
  o.start();o.stop(c.currentTime+dur);
}
function synthSfx(name){
  if(name==='horn'){tone(440,0.18,'sawtooth',0.08);setTimeout(()=>tone(554,0.22,'sawtooth',0.08),110);}
  else if(name==='bell'){tone(1046,0.5,'triangle',0.09,784);}
  else if(name==='crash'){tone(140,0.35,'square',0.14,42);}
  else if(name==='siren'){tone(740,0.25,'sine',0.09,980);setTimeout(()=>tone(980,0.25,'sine',0.09,740),260);}
  else if(name==='coin'){tone(880,0.1,'sine',0.09,1320);}
  else if(name==='stamp'){tone(660,0.12,'triangle',0.08,880);}
}
function ensureBgm(){
  if(bgm)return bgm;
  bgm=new Audio(MUSIC_URL);
  bgm.loop=true;bgm.preload='auto';bgm.crossOrigin='anonymous';
  bgm.volume=muted?0:BASE_VOL;
  return bgm;
}
function duck(ms=3800){
  if(!bgm||muted)return;
  bgm.volume=DUCK_VOL;
  clearTimeout(duckTimer);
  duckTimer=setTimeout(()=>{if(bgm&&!muted)bgm.volume=BASE_VOL;},ms);
}
function play(name){
  if(muted||!name)return;
  synthSfx(name);
  try{const a=new Audio(`audio/${name}.mp3`);a.volume=0.7;a.play().catch(()=>{});}catch(_){}
}
function say(id,lines){
  if(muted)return;
  const hi=Array.isArray(lines)?lines[0]:lines;
  const en=Array.isArray(lines)?(lines[1]||''):'';
  duck(4200);
  const b=document.querySelector('#caption b'),s=document.querySelector('#caption span');
  if(b)b.textContent=hi||'';if(s)s.textContent=en;
  const fallback=()=>{
    if(!('speechSynthesis'in window))return;
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(hi||'');
    u.lang='hi-IN';
    u.onend=()=>{if(bgm&&!muted)bgm.volume=BASE_VOL;};
    window.speechSynthesis.speak(u);
  };
  try{
    const clip=new Audio(`audio/${id}.mp3`);
    clip.volume=0.9;
    clip.onended=()=>{if(bgm&&!muted)bgm.volume=BASE_VOL;};
    clip.play().catch(fallback);
  }catch(_){fallback();}
}
window.Sound={
  unlock(){
    unlocked=true;ensureCtx();if(actx&&actx.state==='suspended')actx.resume().catch(()=>{});
    const m=ensureBgm();m.volume=muted?0:BASE_VOL;m.play().catch(()=>{});
  },
  toggle(){
    muted=!muted;
    const m=ensureBgm();m.volume=muted?0:BASE_VOL;
    if(!muted&&unlocked)m.play().catch(()=>{});
    return muted;
  },
  play,say
};
})();
