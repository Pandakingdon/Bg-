(()=>{
const joy=document.getElementById('joy');
const knob=document.getElementById('knob');
const keys={};
let jx=0,jy=0,activeId=null;

const setKnob=(dx,dy)=>{
  if(knob)knob.style.transform=`translate(${dx}px,${dy}px)`;
};
const resetJoy=()=>{
  activeId=null;jx=0;jy=0;setKnob(0,0);
};
const updateJoy=(clientX,clientY)=>{
  if(!joy)return;
  const r=joy.getBoundingClientRect();
  const cx=r.left+r.width/2,cy=r.top+r.height/2;
  const max=r.width*0.35;
  let dx=clientX-cx,dy=clientY-cy;
  const d=Math.hypot(dx,dy);
  if(d>max){dx=dx/d*max;dy=dy/d*max;}
  jx=dx/max;jy=dy/max;
  setKnob(dx,dy);
};

if(joy){
  joy.addEventListener('touchstart',e=>{
    e.preventDefault();
    const t=e.changedTouches[0];
    activeId=t.identifier;
    updateJoy(t.clientX,t.clientY);
  },{passive:false});

  joy.addEventListener('touchmove',e=>{
    e.preventDefault();
    for(const t of e.changedTouches){
      if(t.identifier===activeId)updateJoy(t.clientX,t.clientY);
    }
  },{passive:false});

  const endTouch=e=>{
    for(const t of e.changedTouches){
      if(t.identifier===activeId)resetJoy();
    }
  };
  joy.addEventListener('touchend',endTouch);
  joy.addEventListener('touchcancel',endTouch);

  let mouseDown=false;
  joy.addEventListener('mousedown',e=>{mouseDown=true;updateJoy(e.clientX,e.clientY);});
  addEventListener('mousemove',e=>{if(mouseDown)updateJoy(e.clientX,e.clientY);});
  addEventListener('mouseup',()=>{if(mouseDown){mouseDown=false;resetJoy();}});
}

addEventListener('keydown',e=>{keys[e.code]=true;});
addEventListener('keyup',e=>{keys[e.code]=false;});

window.Controls={
  vector(){
    let x=jx,y=jy;
    if(keys.ArrowLeft||keys.KeyA)x-=1;
    if(keys.ArrowRight||keys.KeyD)x+=1;
    if(keys.ArrowUp||keys.KeyW)y-=1;
    if(keys.ArrowDown||keys.KeyS)y+=1;
    const m=Math.hypot(x,y);
    return m>1?{x:x/m,y:y/m}:{x,y};
  }
};
})();
