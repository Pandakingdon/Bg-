(()=>{
const joy=document.getElementById('joy');
const knob=document.getElementById('knob');
const keys={};
let jx=0,jy=0,activeId=null,pointerId=null,eventsCount=0;

const setKnob=(dx,dy)=>{
  if(knob)knob.style.transform=`translate(${dx}px,${dy}px)`;
};
const resetJoy=()=>{
  activeId=null;pointerId=null;jx=0;jy=0;setKnob(0,0);
};
const applyPos=(clientX,clientY)=>{
  if(!joy)return;
  const r=joy.getBoundingClientRect();
  const cx=r.left+r.width/2,cy=r.top+r.height/2;
  const max=Math.max(18,r.width*0.35);
  let dx=clientX-cx,dy=clientY-cy;
  const d=Math.hypot(dx,dy);
  if(d>max){dx=dx/d*max;dy=dy/d*max;}
  jx=dx/max;jy=dy/max;
  setKnob(dx,dy);
  eventsCount++;
};

if(joy){
  joy.addEventListener('pointerdown',e=>{
    e.preventDefault();
    pointerId=e.pointerId;
    try{joy.setPointerCapture(e.pointerId);}catch(_){}
    applyPos(e.clientX,e.clientY);
  });
  joy.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointerId)return;
    e.preventDefault();
    applyPos(e.clientX,e.clientY);
  });
  const endPtr=e=>{if(e.pointerId===pointerId)resetJoy();};
  joy.addEventListener('pointerup',endPtr);
  joy.addEventListener('pointercancel',endPtr);

  joy.addEventListener('touchstart',e=>{
    if(pointerId!==null)return;
    e.preventDefault();
    const t=e.changedTouches[0];
    activeId=t.identifier;
    applyPos(t.clientX,t.clientY);
  },{passive:false});
  joy.addEventListener('touchmove',e=>{
    if(pointerId!==null)return;
    e.preventDefault();
    for(const t of e.changedTouches){
      if(t.identifier===activeId)applyPos(t.clientX,t.clientY);
    }
  },{passive:false});
  const endTouch=e=>{
    for(const t of e.changedTouches){
      if(t.identifier===activeId)resetJoy();
    }
  };
  joy.addEventListener('touchend',endTouch);
  joy.addEventListener('touchcancel',endTouch);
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
  },
  debug:()=>({jx:+jx.toFixed(2),jy:+jy.toFixed(2),eventsCount,pointerId,activeId})
};
})();
