window.Controls = (()=>{
  const keys=new Set(), stick={x:0,y:0};
  const joy=document.getElementById('joy'), knob=document.getElementById('knob');
  let id=null;
  addEventListener('keydown',e=>{keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault();});
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();end();});
  function move(e){
    if(e.pointerId!==id)return;
    const r=joy.getBoundingClientRect(),max=44;
    let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const d=Math.hypot(x,y);if(d>max){x*=max/d;y*=max/d;}
    knob.style.transform=`translate(${x}px,${y}px)`;
    const dead=d<8;stick.x=dead?0:x/max;stick.y=dead?0:y/max;
  }
  function end(){id=null;stick.x=stick.y=0;knob.style.transform='';}
  joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);move(e);});
  joy.addEventListener('pointermove',move);
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>joy.addEventListener(n,end));
  const has=(a,b)=>keys.has(a)||keys.has(b)?1:0;
  return {vector(){
    if(window.Traffic&&Traffic.busy())return {x:0,y:0};
    let x=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),y=has('KeyS','ArrowDown')-has('KeyW','ArrowUp');
    if(!x&&!y){x=stick.x;y=stick.y;}
    const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}
    return {x,y};
  }};
})();
