(()=>{
let M=null,S=null,TS=32,cbs=null;
let cars=[],walkers=[],animals=[];
let mycar=null,driving=false,carVx=0,carVy=0;
let shakeT=0,downT=0,crowd=[],amb=null,promptEl=null,busyFlag=false;
let lastPromptAt=0,lastGreetAt=0,honkBoost=0;

function roadBand(){
  const roads=(M.roads||[]).filter(r=>r.pts&&r.pts.length>=2);
  const main=roads.find(r=>r.type==='main')||roads[0];
  if(main)return{y:main.pts[0][1],xMin:1,xMax:M.cols-2};
  return{y:Math.min(M.rows-3,(M.spawn?.y||10)+3),xMin:1,xMax:M.cols-2};
}
function makeCarSprite(color){
  const c=S.make(28,16),g=c.getContext('2d');
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(2,12,24,4);
  g.fillStyle=color;g.fillRect(2,4,24,8);
  g.fillStyle='#dceeff';g.fillRect(7,5,10,4);
  g.fillStyle='#222';g.fillRect(4,11,5,4);g.fillRect(19,11,5,4);
  return c;
}
function init(callbacks){
  M=MAP;S=Sprites;TS=M.tile;cbs=callbacks;
  const band=roadBand();
  const colors=['#e53935','#1e88e5','#43a047','#f5f5f5','#8e24aa'];
  cars=Array.from({length:6},(_,i)=>{
    const dir=i%2===0?1:-1;
    return{x:band.xMin+(i*(band.xMax-band.xMin)/6),y:band.y+(dir>0?0.35:-0.35),
      dir,spd:3.6+(i%3)*0.55,img:makeCarSprite(colors[i%colors.length]),kind:'car'};
  });
  mycar={x:(M.spawn?.x||10)+2.2,y:(M.spawn?.y||10)+0.5,dir:1,img:makeCarSprite('#fdd835'),kind:'mycar'};
  walkers=Array.from({length:5},(_,i)=>({
    x:Math.max(2,(M.spawn?.x||10)-6+i*3),y:band.y-1.3,dir:i%2===0?1:-1,spd:1.0,t:i*1.7,saidAt:0
  }));
  animals=[
    {x:(M.spawn?.x||10)+5,y:band.y-1.5,dir:-1,spd:0.55,kind:'cow'},
    {x:(M.spawn?.x||10)-5,y:band.y+1.6,dir:1,spd:0.45,kind:'dog'}
  ];
}
function toggleDrive(me){
  if(busyFlag||downT>0)return false;
  if(!driving){
    if(Math.hypot(me.x-mycar.x,me.y-mycar.y)>3.4)return false;
    driving=true;carVx=0;carVy=0;me.x=mycar.x;me.y=mycar.y;return true;
  }
  driving=false;carVx=0;carVy=0;
  const safe=cbs?.safe?cbs.safe(mycar.x,mycar.y+1.2):{x:mycar.x,y:mycar.y+1.2};
  me.x=safe.x;me.y=safe.y;return false;
}
function honk(){
  Sound.play('horn');honkBoost=1.2;
  if(window.Systems)Systems.toast('Beep-beep! Cars yielding');
}
function triggerCrash(me,now){
  if(busyFlag||now-lastPromptAt<4000)return;
  lastPromptAt=now;shakeT=0.65;downT=3.0;busyFlag=true;driving=false;carVx=0;carVy=0;
  Sound.play('crash');
  crowd=[{x:me.x-0.9,y:me.y-0.3},{x:me.x+0.9,y:me.y-0.2},{x:me.x,y:me.y-0.9},{x:me.x-0.5,y:me.y+0.8}];
  if(!promptEl){
    promptEl=document.createElement('div');promptEl.className='modalCard';
    document.body.appendChild(promptEl);
  }
  promptEl.innerHTML=`
    <h3>दुर्घटना! Ambulance चाहिए?</h3>
    <button class="pri" id="ambYes">हाँ (Ambulance)</button>
    <button id="ambNo">नहीं (सब ठीक है)</button>`;
  promptEl.style.display='block';
  document.getElementById('ambYes').onclick=()=>{
    promptEl.style.display='none';Sound.play('siren');
    const band=roadBand();amb={x:1,y:band.y,targetX:me.x,targetY:me.y,phase:'in'};
  };
  document.getElementById('ambNo').onclick=()=>{
    promptEl.style.display='none';downT=0;crowd=[];busyFlag=false;
    Sound.say('ok',['सब ठीक है!','Everyone says okay.']);
  };
}
function moveDriving(me,vec,baseSpd,dt){
  const targetSpd=baseSpd*2.15;
  const tx=vec.x*targetSpd,ty=vec.y*targetSpd;
  const rate=Math.min(1,dt*6.5);
  carVx+=(tx-carVx)*rate;carVy+=(ty-carVy)*rate;
  const nx=me.x+carVx*dt,ny=me.y+carVy*dt;
  if(cbs?.blocked&&!cbs.blocked(nx,me.y))me.x=nx;else carVx=0;
  if(cbs?.blocked&&!cbs.blocked(me.x,ny))me.y=ny;else carVy=0;
  if(Math.abs(carVx)>Math.abs(carVy)){if(Math.abs(carVx)>0.2)mycar.dir=carVx<0?-1:1;}
}
function update(dt,me){
  const now=performance.now();
  if(shakeT>0)shakeT=Math.max(0,shakeT-dt);
  if(downT>0)downT=Math.max(0,downT-dt);
  if(honkBoost>0)honkBoost=Math.max(0,honkBoost-dt);
  const band=roadBand();
  for(const c of cars){
    const nearHonk=honkBoost>0&&Math.hypot(c.x-mycar.x,c.y-mycar.y)<7;
    c.x+=c.dir*c.spd*(nearHonk?0.25:1)*dt;
    if(c.x>band.xMax)c.x=band.xMin;if(c.x<band.xMin)c.x=band.xMax;
    if(!busyFlag&&!driving&&Math.hypot(c.x-me.x,c.y-me.y)<0.72)triggerCrash(me,now);
  }
  if(driving){
    mycar.x=me.x;mycar.y=me.y;
    if(!busyFlag&&cars.some(c=>Math.hypot(c.x-mycar.x,c.y-mycar.y)<0.78))triggerCrash(me,now);
  }
  for(const w of walkers){
    w.x+=w.dir*w.spd*dt;w.t+=dt*6;
    if(w.x>band.xMax)w.dir=-1;if(w.x<band.xMin)w.dir=1;
    if(!busyFlag&&!driving&&Math.hypot(w.x-me.x,w.y-me.y)<1.4&&now-w.saidAt>12000&&now-lastGreetAt>5000){
      w.saidAt=now;lastGreetAt=now;Sound.say('hello',['हैलो भाई!','Hello brother!']);
    }
  }
  for(const a of animals){
    a.x+=a.dir*a.spd*dt;if(a.x>band.xMax)a.dir=-1;if(a.x<band.xMin)a.dir=1;
  }
  if(amb){
    if(amb.phase==='in'){amb.x+=(me.x-amb.x)*Math.min(1,dt*4);if(Math.abs(amb.x-me.x)<0.4)amb.phase='out';}
    else{const safe=cbs?.safe?cbs.safe(me.x,me.y):{x:M.spawn.x+.5,y:M.spawn.y+.5};me.x=safe.x;me.y=safe.y;amb.x+=18*dt;if(amb.x>band.xMax+2){amb=null;downT=0;crowd=[];busyFlag=false;}}
  }
}
function drawables(){
  const out=[];
  const push=(img,x,y,flip=false)=>out.push({img,x:x*TS-img.width,y:y*TS-img.height*2,base:y*TS,flip});
  for(const c of cars)push(c.img,c.x,c.y,c.dir<0);
  push(mycar.img,mycar.x,mycar.y,mycar.dir<0);
  for(const w of walkers)push(S.player(w.dir<0?'left':'right',(w.t|0)%4),w.x,w.y,false);
  for(const a of animals){const img=S.tree(a.kind==='cow'?'mango':'bamboo');out.push({img,x:a.x*TS-16,y:a.y*TS-24,base:a.y*TS,flip:a.dir<0});}
  for(const p of crowd)push(S.player('down',0),p.x,p.y,false);
  if(amb){const c=S.make(32,16),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(2,4,28,8);g.fillStyle='#e53935';g.fillRect(12,5,8,6);push(c,amb.x,amb.y,false);}
  return out;
}
window.Traffic={init,update,drawables,moveDriving,honk,
  shake:()=>shakeT>0?8:0,down:()=>downT>0,busy:()=>busyFlag,driving:()=>driving,
  speedMult:()=>driving?2.15:1,blocks:()=>false,toggleDrive};
})();
