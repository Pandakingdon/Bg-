(()=>{
const M=MAP,S=Sprites,TS=M.tile,T=S.T;
const $=id=>document.getElementById(id), cv=$('game'), ctx=cv.getContext('2d');
const inRect=(x,y,r,p=0)=>x>=r.x-p&&x<r.x+r.w+p&&y>=r.y-p&&y<r.y+r.h+p;

const grid=Array.from({length:M.rows},(_,y)=>Array.from({length:M.cols},(_,x)=>{
  const e=M.greenery.fieldEdge;return x<e||y<e||x>=M.cols-e||y>=M.rows-e?'crop':'grass';}));
const set=(x,y,t)=>{if(grid[y]&&x>=0&&x<M.cols)grid[y][x]=t;};
const fill=(r,t)=>{for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)set(x,y,t);};
M.courts.forEach(r=>fill(r,'court'));M.grounds.forEach(r=>fill(r,'ground'));M.paved.forEach(r=>fill(r,'foot'));
const lay=(rd,w,type)=>{for(let i=1;i<rd.pts.length;i++){
  const [ax,ay]=rd.pts[i-1],[bx,by]=rd.pts[i],n=Math.max(Math.abs(bx-ax),Math.abs(by-ay))*2,o=Math.floor(w/2);
  for(let k=0;k<=n;k++)fill({x:Math.round(ax+(bx-ax)*k/n)-o,y:Math.round(ay+(by-ay)*k/n)-o,w,h:w},type);
}};
M.roads.filter(r=>r.type==='main').forEach(r=>lay(r,r.w+2,'foot'));
M.roads.forEach(r=>lay(r,r.w,r.type));
const p=M.park;
for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)
  if(grid[y][x]==='grass'&&(x===p.x+10||y===p.y+6||x===p.x+1||x===p.x+p.w-2))set(x,y,'park');
M.ponds.forEach(r=>{fill(r,'ghat');fill({x:r.x+1,y:r.y+1,w:r.w-2,h:r.h-2},'water');});

const solids=M.ponds.map(r=>({x:r.x+1,y:r.y+1,w:r.w-2,h:r.h-2}));
const add=(x,y,w,h)=>{if(w>0&&h>0)solids.push({x,y,w,h});};
for(const b of M.buildings){
  if(b.type==='gate'){for(const x of[b.x,b.x+b.w-.6])for(const y of[b.y,b.y+b.h-.5])add(x,y,.6,.5);continue;}
  const d=b.door||[b.w>>1,b.h-1],s=b.solid||[0,Math.min(1,b.h-1),b.w,Math.max(1,b.h-1)];
  const x=b.x+s[0],y=b.y+s[1],w=s[2],h=s[3];
  if(['bench','shop'].includes(b.type)){add(x,y+.3,w,h-.3);continue;}
  add(x,y,w,h-1);add(x,y+h-1,b.x+d[0]-x,1);add(b.x+d[0]+1,y+h-1,x+w-(b.x+d[0]+1),1);
}

let seed=M.greenery.seed;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const trees=M.banyans.map(t=>({...t,kind:'banyan'}));
for(let y=1;y<M.rows-1;y++)for(let x=1;x<M.cols-1;x++){
  const g=grid[y][x],r=rnd(),edge=g==='crop',inPark=inRect(x,y,p);
  if((g!=='grass'&&!edge)||r>(edge?M.greenery.edgeDensity:inPark?.1:M.greenery.density))continue;
  if(M.buildings.some(b=>x>=b.x-1&&x<=b.x+b.w&&y>=b.y-1&&y<b.y+b.h+3))continue;
  trees.push({x,y,kind:['mango','mango','banana','bamboo'][rnd()*4|0]});
}
trees.forEach(t=>add(t.x+.25,t.y+.5,t.kind==='banyan'?1:.5,.5));

const ground=S.make(M.cols*T,M.rows*T),gg=ground.getContext('2d');
grid.forEach((row,y)=>row.forEach((t,x)=>S.tile(gg,t,x,y)));
const objects=[
  ...M.buildings.map(b=>{const s=S.building(b);return{img:s.img,x:b.x*TS,y:b.y*TS-s.top*2,base:b.type==='gate'?(b.y+b.h)*TS:(b.y+b.h)*TS-4};}),
  ...trees.map(t=>{const img=S.tree(t.kind);return{img,x:(t.x+.5)*TS-img.width,y:(t.y+1)*TS-img.height*2,base:(t.y+1)*TS};})
].sort((a,b)=>a.base-b.base);

const me={x:M.spawn.x+.5,y:M.spawn.y+.5,dir:'right',t:0};
const blocked=(x,y)=>x<.3||y<.5||x>M.cols-.3||y>M.rows-.1||
  solids.some(r=>x+.28>r.x&&x-.28<r.x+r.w&&y+.1>r.y&&y-.3<r.y+r.h);

if(blocked(me.x,me.y)){
  for(let r=1;r<=6&&blocked(me.x,me.y);r++){
    const dirs=[[r,0],[-r,0],[0,r],[0,-r]];
    for(const [dx,dy] of dirs){if(!blocked(me.x+dx,me.y+dy)){me.x+=dx;me.y+=dy;break;}}
  }
}

Traffic.init({blocked,safe:(x,y)=>{let best={x:M.spawn.x+.5,y:M.spawn.y+.5},bd=1e9;
  grid.forEach((row,j)=>row.forEach((c,i)=>{const d=Math.hypot(i+.5-x,j+.6-y);if(c==='foot'&&d<bd&&!blocked(i+.5,j+.6)){bd=d;best={x:i+.5,y:j+.6};}}));return best;}});

const mkBtn=(text,bottom,fn)=>{const b=document.createElement('button');b.className='actBtn';b.textContent=text;
  b.style.cssText=`right:12px;bottom:${bottom}px;`;b.onclick=fn;document.body.appendChild(b);return b;};
const driveBtn=mkBtn('Drive car',168,()=>{Traffic.toggleDrive(me);syncDrive();});
mkBtn('Horn',212,()=>Traffic.honk());
mkBtn('Quests',256,()=>window.Systems&&Systems.openBook());
mkBtn('Snap',300,()=>window.Systems&&Systems.snapshot(cv,shown));
let lastDriving=null;
const syncDrive=()=>{
  const d=!!(Traffic.driving&&Traffic.driving());
  if(d!==lastDriving){lastDriving=d;driveBtn.textContent=d?'Exit car':'Drive car';}
};

const mini=$('minimap'),mg=mini.getContext('2d'),mbase=S.make(M.cols,M.rows),bg=mbase.getContext('2d');
const mc={grass:'#4f8f38',crop:'#7fae35',main:'#333',sec:'#555',lane:'#b9744a',water:'#2f7fb8',ghat:'#ccc',court:'#d8c4a0',park:'#d9b978',foot:'#c9a58a',ground:'#c8a66a'};
grid.forEach((row,y)=>row.forEach((t,x)=>{bg.fillStyle=mc[t]||'#4f8f38';bg.fillRect(x,y,1,1);}));
M.buildings.forEach(b=>{bg.fillStyle=b.type==='house'?'#e8dcc0':'#ff4d3d';bg.fillRect(b.x,b.y,b.w,b.h);});
const toggleMap=()=>mini.classList.toggle('hide');
$('mapBtn').onclick=toggleMap;
if(innerWidth<500){mini.style.width='132px';mini.style.height='99px';}

addEventListener('keydown',e=>{
  if(e.code==='KeyE'){Traffic.toggleDrive(me);syncDrive();}
  if(e.code==='KeyH')Traffic.honk();
  if(e.code==='KeyM')toggleMap();
});

function update(dt){
  if((Traffic.busy&&Traffic.busy())||(window.Systems&&Systems.isOpen()))return;
  const v=Controls.vector();
  if(!v.x&&!v.y){me.t=0;return;}
  if(Traffic.driving&&Traffic.driving()){
    if(Traffic.moveDriving)Traffic.moveDriving(me,v,M.speed,dt);
    me.t+=dt*4;return;
  }
  const spd=M.speed;
  const nx=me.x+v.x*spd*dt,ny=me.y+v.y*spd*dt;
  if(!blocked(nx,me.y)&&!(Traffic.blocks&&Traffic.blocks(nx,me.y,me)))me.x=nx;
  if(!blocked(me.x,ny)&&!(Traffic.blocks&&Traffic.blocks(me.x,ny,me)))me.y=ny;
  me.dir=Math.abs(v.x)>Math.abs(v.y)?(v.x<0?'left':'right'):(v.y<0?'up':'down');
  me.t+=dt*8;
}

let shown='';
function landmark(){
  let best=null,bd=4;
  for(const b of M.buildings){if(b.type==='house'||b.type==='bench')continue;
    const d=Math.hypot(Math.max(b.x-me.x,0,me.x-b.x-b.w),Math.max(b.y-me.y,0,me.y-b.y-b.h));
    if(d<bd){bd=d;best=b.label;}}
  if(!best&&inRect(me.x,me.y,p))best='Bangaon Thakurbari Park';
  if(!best&&M.ponds.some(r=>inRect(me.x,me.y,r,2)))best='Pokhar (village pond)';
  if((best||'')!==shown){shown=best||'';if(shown)$('popup').textContent=shown;
    $('popup').classList.toggle('on',!!shown);}
  const d=Controls.debug?Controls.debug():{jx:0,jy:0,eventsCount:0};
  const busy=Traffic.busy&&Traffic.busy()?1:0;
  const modal=window.Systems&&Systems.isOpen()?1:0;
  $('badge').textContent=`${shown||'Bangaon'} | j:${d.jx},${d.jy} e:${d.eventsCount} b:${busy} m:${modal}`;
}

function resize(){cv.width=innerWidth;cv.height=innerHeight;ctx.imageSmoothingEnabled=false;}
addEventListener('resize',resize);resize();
let last=performance.now();

function draw(now=performance.now()){
  const W=cv.width,H=cv.height,colsTS=M.cols*TS,rowsTS=M.rows*TS,meX=me.x*TS,meY=me.y*TS;
  const clamp=(v,view,world)=>world<view?(world-view)/2:Math.max(0,Math.min(world-view,v-view/2));
  const k=Traffic.shake?Traffic.shake():0;
  const j=()=>(Math.random()-.5)*k;
  const cx=Math.round(clamp(meX,W,colsTS)+j()),cy=Math.round(clamp(meY,H,rowsTS)+j());
  ctx.fillStyle='#24401f';ctx.fillRect(0,0,W,H);ctx.drawImage(ground,-cx,-cy,colsTS,rowsTS);

  const hero=()=>{
    if(Traffic.driving&&Traffic.driving())return;
    const img=S.player(me.dir,(me.t|0)%4),x=Math.round(meX-cx),y=Math.round(meY-cy);
    if(!Traffic.down||!Traffic.down())return ctx.drawImage(img,x-16,y-40,32,44);
    ctx.save();ctx.translate(x,y-8);ctx.rotate(-Math.PI/2);ctx.drawImage(img,-16,-22,32,44);ctx.restore();
    ctx.fillStyle='#ffe14d';
    for(let i=0;i<3;i++){const a=last/200+i*2.1;ctx.fillRect(x-18+Math.cos(a)*14,y-26+Math.sin(a)*6,5,5);}
  };

  let drawn=false;
  for(const o of [...objects,...(Traffic.drawables?Traffic.drawables():[])].sort((a,b)=>a.base-b.base)){
    if(!drawn&&o.base>meY){hero();drawn=true;}
    const x=o.x-cx,y=o.y-cy,w=o.img.width*2,h=o.img.height*2;
    if(x<W&&y<H&&x+w>0&&y+h>0){
      if(o.flip){ctx.save();ctx.translate(x+w,y);ctx.scale(-1,1);ctx.drawImage(o.img,0,0,w,h);ctx.restore();}
      else ctx.drawImage(o.img,x,y,w,h);
    }
  }
  if(!drawn)hero();
  if(window.Systems)Systems.drawOverlay(ctx,W,H,now);

  mg.drawImage(mbase,0,0);mg.fillStyle='#fff';mg.fillRect(me.x-2,me.y-2,5,5);mg.fillStyle='#f0f';mg.fillRect(me.x-1,me.y-1,3,3);
}

const cool={};
function calls(now){
  if((Traffic.busy&&Traffic.busy())||!started)return;
  if(now>(cool.bell||0)&&M.buildings.some(b=>['bhagwati','shiva','thakurji','laxminath','thakurbari'].includes(b.type)&&Math.hypot(me.x-b.x-b.w/2,me.y-b.y-b.h)<4)){
    cool.bell=now+15000;Sound.play('bell');
  }
}

let started=false,startedAt=0;
$('start').onclick=()=>{started=true;startedAt=performance.now();Sound.unlock();$('start').remove();};
$('mute').onclick=()=>{$('mute').textContent=Sound.toggle()?'Sound off':'Sound on';};

function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!started){draw(now);requestAnimationFrame(loop);return;}
  update(dt);
  if(Traffic.update)Traffic.update(dt,me);
  syncDrive();calls(now);landmark();
  if(window.Systems&&now-startedAt>1500)Systems.update(dt,me,M.shops,shown);
  draw(now);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
