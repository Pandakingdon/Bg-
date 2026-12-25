(()=>{
const MUSIC_URL='https://files.catbox.moe/qjjl9m.mp3';
const BASE_VOL=0.25,DUCK_VOL=0.10;
let bgm=null,muted=false,unlocked=false,duckTimer=0;

function ensureBgm(){
  if(bgm)return bgm;
  bgm=new Audio(MUSIC_URL);
  bgm.loop=true;
  bgm.preload='auto';
  bgm.crossOrigin='anonymous';
  bgm.volume=muted?0:BASE_VOL;
  return bgm;
}
function duck(ms=3500){
  if(!bgm||muted)return;
  bgm.volume=DUCK_VOL;
  clearTimeout(duckTimer);
  duckTimer=setTimeout(()=>{if(bgm&&!muted)bgm.volume=BASE_VOL;},ms);
}
function play(name){
  if(muted)return;
  try{
    const a=new Audio(`audio/${name}.mp3`);
    a.volume=0.7;
    a.play().catch(()=>{});
  }catch(_){}
}
function say(id,lines){
  if(muted)return;
  const hi=Array.isArray(lines)?lines[0]:lines;
  duck(4000);
  const capB=document.querySelector('#caption b');
  const capS=document.querySelector('#caption span');
  if(capB)capB.textContent=hi||'';
  if(capS)capS.textContent=Array.isArray(lines)?(lines[1]||''):'';

  const fallback=()=>{
    if(!('speechSynthesis'in window))return;
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(hi||'');
    u.lang='hi-IN';
    u.onend=()=>{if(bgm&&!muted)bgm.volume=BASE_VOL;};
    window.speechSynthesis.speak(u);
  };
  const clip=new Audio(`audio/${id}.mp3`);
  clip.volume=0.9;
  clip.onended=()=>{if(bgm&&!muted)bgm.volume=BASE_VOL;};
  clip.play().catch(fallback);
}
window.Sound={
  unlock(){
    unlocked=true;
    const m=ensureBgm();
    m.volume=muted?0:BASE_VOL;
    m.play().catch(()=>{});
  },
  toggle(){
    muted=!muted;
    const m=ensureBgm();
    m.volume=muted?0:BASE_VOL;
    if(!muted&&unlocked)m.play().catch(()=>{});
    return muted;
  },
  play,say
};
})();
