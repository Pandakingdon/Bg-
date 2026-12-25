(()=>{
const KEY='bangaon_rpg_save_v1';
const LANDMARKS=[
  'Bangaon Entrance Gate',
  'Baba Laxminath Mandir',
  'Sant Khiyali Khan Bangla',
  'Thakurji Mandir',
  'Maa Bhagwati Asthan',
  'Bangaon Thakurbari Park',
  'Pokhar (village pond)'
];
const QUESTS=[
  {id:'chai',title:'Chai to Club Chowk',target:'Bangaon Entrance Gate',reward:35,item:'Kulhad Chai'},
  {id:'prasad',title:'Darshan at Bhagwati Asthan',target:'Maa Bhagwati Asthan',reward:50,item:'Prasad'},
  {id:'bangla',title:'Visit Sant Khiyali Bangla',target:'Sant Khiyali Khan Bangla',reward:40,item:'Mithila Patra'},
  {id:'pokhar',title:'Evening Breeze at Pokhar',target:'Pokhar (village pond)',reward:30,item:'Lotus Token'}
];
const defaults=()=>({
  money:200,bag:[],stamps:[],questsDone:[],activeQuest:'chai',
  dayTime:0.22,rain:false,score:0
});
let state=load();
let modalEl=null,toastTimer=0,activeShop=null,shopCooldowns={};
let rainDrops=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:0.6+Math.random()*0.9}));

function load(){
  try{const r=JSON.parse(localStorage.getItem(KEY));return r?{...defaults(),...r}:defaults();}
  catch(_){return defaults();}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){}}
function toast(msg){
  let el=document.getElementById('toast');
  if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el);}
  el.textContent=msg;el.style.display='block';
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2400);
}
function closeModal(){if(modalEl){modalEl.remove();modalEl=null;}activeShop=null;}
function ensureModal(){
  if(modalEl)return modalEl;
  modalEl=document.createElement('div');modalEl.className='modalCard';
  document.body.appendChild(modalEl);return modalEl;
}
function renderHud(){
  const hud=document.getElementById('hud');if(!hud)return;
  const q=QUESTS.find(x=>x.id===state.activeQuest);
  const phase=state.dayTime<0.65?'Day':state.dayTime<0.85?'Golden Hour':'Dusk';
  hud.innerHTML=`
    <span class="pill">₹${state.money}</span>
    <span class="pill">Bag: ${state.bag.length}</span>
    <span class="pill">Stamps: ${state.stamps.length}/${LANDMARKS.length}</span>
    <span class="pill">${phase}${state.rain?' · Rain':''}</span>
    ${q?`<span class="pill">Quest: ${q.title} (+₹${q.reward})</span>`:'<span class="pill">All Quests Done!</span>'}`;
}
function openShop(shop){
  if(modalEl||activeShop)return;
  activeShop=shop;
  const price=shop.price||20;
  const item=shop.item||shop.id||'Snack';
  const m=ensureModal();
  m.innerHTML=`
    <h3>${shop.name||shop.id}</h3>
    <p style="margin:0 0 10px;font-size:13px;">${shop.hi||'क्या चाहिए भाई?'} — <b>₹${price}</b></p>
    <button class="pri" id="bPay">Pay ₹${price}</button>
    <button id="bBargain">Bargain (~₹${Math.max(5,Math.round(price*0.75))})</button>
    <button id="bNo">Decline</button>`;
  Sound.say(shop.id,[shop.hi||'क्या चाहिए भाई?',shop.en||'Want something?']);
  document.getElementById('bPay').onclick=()=>{
    if(state.money<price){toast('Not enough ₹!');return;}
    state.money-=price;state.bag.push(item);state.score+=10;save();renderHud();
    Sound.play('coin');toast(`Bought ${item} for ₹${price}`);closeModal();
  };
  document.getElementById('bBargain').onclick=()=>{
    const deal=Math.max(5,Math.round(price*0.75));
    if(Math.random()<0.65&&state.money>=deal){
      state.money-=deal;state.bag.push(item);state.score+=15;save();renderHud();
      Sound.play('coin');Sound.say('bargain',['ठीक है, ले लो!','Deal! Take it.']);
      toast(`Bargained down to ₹${deal}!`);closeModal();
    }else{
      Sound.say('haggle',['इतना कम में नहीं होगा!','Too low!']);
      toast('Vendor refused bargain.');
    }
  };
  document.getElementById('bNo').onclick=closeModal;
}
function openBook(){
  if(modalEl){closeModal();return;}
  const m=ensureModal();
  const list=LANDMARKS.map(l=>`<li>${state.stamps.includes(l)?'✅':'⬜'} ${l}</li>`).join('');
  const qList=QUESTS.map(q=>`<li>${state.questsDone.includes(q.id)?'🏆':'🎯'} ${q.title} → <i>${q.target}</i> (+₹${q.reward})</li>`).join('');
  m.innerHTML=`
    <h3>Darshan Stamp Book & Quests</h3>
    <ul style="margin:0 0 10px;padding-left:18px;font-size:13px;">${list}</ul>
    <h3 style="margin-top:8px;">Village Errands</h3>
    <ul style="margin:0 0 10px;padding-left:18px;font-size:13px;">${qList}</ul>
    <button id="bRain">Toggle Rain</button>
    <button id="bReset">Reset Save</button>
    <button class="pri" id="bClose">Close</button>`;
  document.getElementById('bRain').onclick=()=>{state.rain=!state.rain;save();renderHud();toast(state.rain?'Monsoon rain on':'Clear skies');};
  document.getElementById('bReset').onclick=()=>{state=defaults();save();renderHud();toast('Save reset to ₹200');closeModal();};
  document.getElementById('bClose').onclick=closeModal;
}
function checkLandmark(label){
  if(!label)return;
  if(LANDMARKS.includes(label)&&!state.stamps.includes(label)){
    state.stamps.push(label);state.score+=25;Sound.play('stamp');save();renderHud();
    toast(`Stamp unlocked: ${label}`);
  }
  const q=QUESTS.find(x=>x.id===state.activeQuest);
  if(q&&q.target===label&&!state.questsDone.includes(q.id)){
    state.questsDone.push(q.id);state.money+=q.reward;state.bag.push(q.item);state.score+=50;
    const next=QUESTS.find(x=>!state.questsDone.includes(x.id));
    state.activeQuest=next?next.id:null;
    save();renderHud();Sound.play('coin');toast(`Quest done! +₹${q.reward}`);
  }
}
function update(dt,me,shops,currentLabel){
  state.dayTime=(state.dayTime+dt*0.006)%1;
  renderHud();
  checkLandmark(currentLabel);
  if(modalEl||!shops)return;
  const now=performance.now();
  for(const s of shops){
    const d=Math.hypot(me.x-(s.x+s.w/2),me.y-(s.y+s.h/2));
    if(d<2.1&&now>(shopCooldowns[s.id]||0)){
      shopCooldowns[s.id]=now+25000;
      openShop(s);break;
    }
  }
}
function drawOverlay(ctx,W,H,timeMs){
  const t=state.dayTime;
  let tint='rgba(0,0,0,0)';
  if(t>=0.65&&t<0.85)tint='rgba(255,145,55,0.18)';
  else if(t>=0.85)tint='rgba(15,24,62,0.38)';
  if(tint!=='rgba(0,0,0,0)'){ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);}
  if(state.rain){
    ctx.strokeStyle='rgba(190,225,255,0.45)';ctx.lineWidth=1;
    for(const r of rainDrops){
      r.x=(r.x-0.002)%1;r.y=(r.y+0.018*r.s)%1;
      if(r.x<0)r.x+=1;
      const px=r.x*W,py=r.y*H;
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-4,py+11);ctx.stroke();
    }
  }
  ctx.fillStyle=`rgba(255,255,255,${0.04+0.03*Math.sin(timeMs/600)})`;
  ctx.fillRect(0,0,W,1);
}
function snapshot(canvas,label){
  const out=document.createElement('canvas');
  out.width=canvas.width;out.height=canvas.height;
  const g=out.getContext('2d');
  g.drawImage(canvas,0,0);
  g.fillStyle='rgba(15,19,26,0.85)';g.fillRect(16,out.height-64,out.width-32,48);
  g.fillStyle='#ffe082';g.font='bold 18px system-ui,sans-serif';
  g.fillText(`Bangaon RPG — ${label||'Village'} · ₹${state.money}`,28,out.height-34);
  const a=document.createElement('a');a.download='bangaon-postcard.png';a.href=out.toDataURL();a.click();
  toast('Postcard saved!');
}
renderHud();
window.Systems={update,drawOverlay,openBook,snapshot,isOpen:()=>!!modalEl,toast};
})();
