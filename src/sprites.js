// All art is drawn at 16px per tile, then scaled 2x.
window.Sprites = (()=>{
  const T=16;
  const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0);};
  const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  const dome=(g,c,cx,by,r,hh=r)=>{for(let i=0;i<hh;i++){const w=r*Math.sqrt(1-(i/hh)**2);R(g,c,cx-w,by-i,w*2,1);R(g,'#0002',cx+w*.4,by-i,w*.6,1);}R(g,'#e0a32e',cx-1,by-hh-5,2,6);};
  const spire=(g,c,cx,by,w,h,band)=>{for(let i=0;i<h;i++){const s=w*(1-(i/h)**1.8)+1;R(g,c,cx-s/2,by-i,s,1);if(band&&i%6<2)R(g,band,cx-s/2,by-i,s,1);}R(g,'#e0a32e',cx-1,by-h-5,2,6);R(g,'#e0a32e',cx-3,by-h-2,6,2);};

  function tile(g,type,x,y){
    const px=x*T,py=y*T,h=hash(x,y);
    const base={grass:'#5a9e3f',crop:'#7fae35',main:'#575a60',sec:'#77767a',foot:'#c9a58a',lane:'#b9744a',court:'#d8c4a0',park:'#d9b978',ghat:'#c9c0ae',water:'#2f7fb8',ground:'#c8a66a'}[type];
    R(g,base,px,py,T,T);
    if(type==='grass'){R(g,'#4a8a34',px+h*12,py+hash(y,x)*12,2,3);if(h>.93)R(g,'#f6e27a',px+7,py+5,2,2);}
    else if(type==='crop'){for(let i=1;i<16;i+=4){R(g,'#5e8a22',px+i,py,2,16);R(g,'#d9c247',px+i,py+(h*12|0),2,3);}}
    else if(type==='lane'){g.fillStyle='#9a5c39';for(let i=0;i<16;i+=4){g.fillRect(px,py+i,16,1);g.fillRect(px+(i%8?4:10),py+i,1,4);}}
    else if(type==='court'||type==='ghat'){R(g,'#0002',px,py+15,16,1);R(g,'#0002',px+15,py,1,16);}
    else if(type==='water'){R(g,'#7cc4e6',px+h*9,py+hash(y,x)*14,6,1);if(h>.9){R(g,'#3f8f4a',px+4,py+6,7,5);R(g,'#f59ac0',px+7,py+6,2,2);}}
    else R(g,'#0002',px+h*14,py+hash(y,x)*14,2,2);
  }

  const cache=new Map();
  function building(b){
    const key=[b.type,b.w,b.h,...b.colors].join();
    if(cache.has(key))return cache.get(key);
    const W=b.w*T,H=b.h*T,top=48,c=make(W,H+top),g=c.getContext('2d'),[a,d]=b.colors,B=H+top;
    const wall=(y,h,col=a)=>{R(g,'#3a281c',0,y-1,W,h+1);R(g,col,1,y,W-2,h);};
    const door=(h=20,col='#4a2c18')=>{const x=(b.door?b.door[0]:b.w>>1)*T;R(g,col,x+2,B-h,14,h);R(g,'#e0a32e',x+12,B-h/2,2,2);};
    const arches=(y,n,col)=>{for(let i=0;i<n;i++){const x=(i+.5)*W/n-5;R(g,col,x,y+3,10,14);R(g,col,x+2,y,6,3);for(let j=2;j<10;j+=3)R(g,'#fff5',x+j,y+3,1,14);}};
    const pillars=(y,h,col,n)=>{for(let i=0;i<=n;i++)R(g,col,i*(W-5)/n,y,5,h);};
    const steps=()=>{for(let i=0;i<3;i++)R(g,i%2?'#aaa394':'#d5cdbc',W*.3-i*3,B-9+i*3,W*.4+i*6,3);};
    if(b.type==='gate'){
      R(g,a,0,top,13,H);R(g,a,W-13,top,13,H);R(g,'#0002',9,top,4,H);R(g,'#0002',W-4,top,4,H);
      for(let x=0;x<W;x++){const t=(x-W/2)/(W/2);R(g,a,x,top-14+t*t*12,1,30);}
      R(g,d,6,top,W-12,11);g.fillStyle='#fff';g.font='bold 8px monospace';g.textAlign='center';g.fillText('BANGAON',W/2,top+9);
      dome(g,'#f28fb0',W/2,top-15,7);
    }else if(b.type==='bhagwati'){
      wall(top+30,H-30);spire(g,a,W*.3,top+30,48,68,'#fff3');dome(g,a,W*.72,top+30,34,30);
      for(let x=2;x<W-4;x+=8){R(g,d,x,top+36,4,H-36);R(g,'#fff',x+4,top+36,4,H-36);}
      R(g,d,0,top+28,W,3);for(let x=0;x<W;x+=7)R(g,d,x,top+21,2,8);arches(B-30,5,'#5a2a1a');door(26);
    }else if(b.type==='laxminath'){
      wall(top+28,H-28);for(let i=0;i<22;i++)R(g,i%4?d:'#8f3320',20-i,top+7+i,W-40+i*2,1);
      R(g,a,W-34,top-14,24,30);dome(g,d,W-22,top-14,13);
      pillars(top+30,H-30,'#b02a2a',5);for(let x=4;x<W;x+=4)R(g,'#777',x,B-24,1,20);door(26);steps();
    }else if(b.type==='bangla'){
      R(g,'#bfb49a',0,B-20,W,20);pillars(top+30,H-48,a,3);
      for(let x=0;x<W;x++){const t=(x-W/2)/(W/2),y=top+2+t*t*22;R(g,d,x,y,1,14);R(g,'#f7cc24',x,y+14,1,(x%10<5)?5:3);}
      dome(g,'#f7cc24',W/2,top+2,9);steps();
    }else if(b.type==='thakurji'||b.type==='thakurbari'){
      wall(top+34,H-34);const n=b.type==='thakurji'?[[.5,36,66],[.22,24,44],[.78,24,44]]:[[.5,40,52],[.2,22,30],[.8,22,30]];
      n.forEach(([p,w,h])=>spire(g,a,W*p,top+34,w,h,d));dome(g,d,8,top+34,8);dome(g,d,W-8,top+34,8);
      R(g,d,0,top+34,W,4);arches(B-34,5,'#4b3a2a');door(24);if(b.type==='thakurbari')pillars(top+40,H-40,d,4);steps();
    }else if(b.type==='shiva'){
      wall(top+36,H-36);R(g,d,0,top+36,W,6);dome(g,a,W/2,top+36,36,40);R(g,d,W/2-30,top+24,60,4);
      dome(g,d,9,top+36,9);dome(g,d,W-9,top+36,9);arches(B-32,3,d);door(26);
      R(g,'#c0392b',W/2,top-18,14,8);steps();
    }else if(b.type==='school'||b.type==='house'){
      const roof=b.type==='school'?26:24;wall(top+roof,H-roof);
      R(g,'#9b9a94',0,top,W,roof);R(g,'#c6c3b8',3,top+3,W-6,roof-6);R(g,d,0,top+roof,W,4);
      R(g,a,W-26,top-10,20,20);R(g,d,W-28,top-13,24,4);R(g,'#4a2c18',W-21,top-2,8,12);
      for(let x=6;x<W-12;x+=20){R(g,'#3d5a73',x,B-28,10,11);R(g,'#fff6',x+4,B-28,1,11);}
      if(b.type==='school'){R(g,d,0,B-35,W,4);pillars(B-32,32,'#f4efe0',6);}
      door();if(b.type==='house'){R(g,d,0,B-8,7,8);R(g,d,W-7,B-8,7,8);}
    }else if(b.type==='stall'){
      R(g,'#6b4423',3,top+4,W-6,H-4);R(g,'#c98f4e',0,B-14,W,7);
      for(let x=0;x<W;x+=8){R(g,x%16?d:a,x,top-10,8,16);R(g,x%16?d:a,x+1,top+6,6,3);}
      for(let x=6;x<W-6;x+=9)R(g,'#f2b84b',x,B-19,6,5);
    }else if(b.type==='bench'){R(g,a,1,B-12,W-2,4);R(g,a,1,B-19,W-2,3);R(g,'#333',3,B-16,2,16);R(g,'#333',W-5,B-16,2,16);}
    else if(b.type==='cycle'){g.strokeStyle='#222';g.lineWidth=2;for(let x=8;x<W;x+=16){g.beginPath();g.arc(x,B-6,5,0,7);g.stroke();R(g,'#c0392b',x-1,B-16,2,10);R(g,'#222',x-4,B-17,8,2);}}
    const s={img:c,top};cache.set(key,s);return s;
  }

  const trees={};
  function tree(kind){
    if(trees[kind])return trees[kind];
    const big=kind==='banyan',W=big?112:40,H=big?104:52,c=make(W,H),g=c.getContext('2d'),m=W/2;
    const blob=(x,y,r,col)=>{for(let i=-r;i<r;i++){const w=Math.sqrt(r*r-i*i);R(g,col,x-w,y+i,w*2,1);}};
    if(kind==='bamboo')for(let i=0;i<5;i++){const x=8+i*6;R(g,'#9caf3a',x,8+i%3*4,3,44);for(let y=14;y<50;y+=9){R(g,'#5f7020',x,y,3,1);R(g,'#4f9a2e',x+(i%2?3:-6),y-4,6,2);}}
    else if(kind==='banana'){R(g,'#8a9a3a',m-2,24,5,28);[[-18,18],[-14,6],[-3,2],[6,8],[7,20]].forEach(([x,y])=>{R(g,'#3f9a35',m+x,y,13,9);R(g,'#8fd05a',m+x,y+4,13,1);});R(g,'#f1cf3b',m+2,28,5,8);}
    else{R(g,'#6b4423',m-(big?10:3),H-(big?48:20),big?20:6,big?48:20);
      if(big)for(const x of[14,26,84,98])R(g,'#8a6238',x,50,2,54);
      const r=big?28:13,y=big?38:20;blob(m-r*.8,y+r*.3,r*.8|0,'#24602a');blob(m+r*.8,y+r*.3,r*.8|0,'#24602a');blob(m,y-r*.2,r,'#2f7a32');blob(m-r*.3,y-r*.5,r*.4|0,'#4c9a3c');
      if(!big)for(const[x,yy]of[[12,22],[25,17],[21,28]])R(g,'#f4a72c',x,yy,3,4);}
    return trees[kind]=c;
  }

  const chars={};
  function player(dir,f,shirt='#e8742c'){ // dir: down, up, left, right ; f: 0-3
    const k=dir+f+shirt;if(chars[k])return chars[k];
    const c=make(16,22),g=c.getContext('2d'),s=f===1?1:f===3?-1:0,side=dir==='left'||dir==='right';
    R(g,'#0004',3,19,10,3);
    R(g,'#eee8d8',5,15,3,5-(s>0?2:0));R(g,'#eee8d8',9,15,3,5-(s<0?2:0));
    R(g,shirt,4,9,8,7);R(g,'#c68a5c',2,10+s,2,5);R(g,'#c68a5c',12,10-s,2,5);
    R(g,'#c68a5c',4,2,8,7);R(g,'#221712',4,1,8,3);
    if(dir==='up')R(g,'#221712',4,2,8,6);
    else if(side){const L=dir==='left';R(g,'#221712',L?9:4,3,3,5);R(g,'#000',L?5:10,5,1,2);}
    else{R(g,'#000',6,5,1,2);R(g,'#000',9,5,1,2);}
    R(g,'#c0392b',4,9,8,1);
    return chars[k]=c;
  }
  return {T,make,tile,building,tree,player,hash};
})();
(()=>{
const S=Sprites,{make}=S,R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const old=S.building,cache={};
S.building=b=>{
  if(b.type!=='shop')return old(b);
  if(cache[b.id])return cache[b.id];
  const W=b.w*16,H=b.h*16,top=12,c=make(W,H+top),g=c.getContext('2d'),[a,d]=b.colors,B=H+top,k=b.kind;
  if(k==='dhobi'){for(let i=0;i<4;i++){R(g,i%2?'#a89f8d':'#d5cdbc',0,B-28+i*7,W,7);}
    for(let x=4;x<W-10;x+=18){R(g,['#e74c3c','#3498db','#f1c40f','#fff'][x%4],x,top+4,12,9);R(g,'#555',x,top+3,14,1);}}
  else{R(g,'#6b4423',2,top+8,W-4,H-8);R(g,'#3a2414',5,top+15,W-10,18);
    for(let x=0;x<W;x+=8){R(g,x%16?d:a,x,top-2,8,14);R(g,x%16?d:a,x+1,top+12,6,3);}
    R(g,'#c98f4e',0,B-13,W,6);
    const goods={tea:['#ccc','#8b4a1f'],barber:['#cfe8f5','#fff'],sweet:['#f2a12c','#d98e2b'],kirana:['#e0c068','#c0392b'],tailor:['#e84393','#3498db'],medical:['#fff','#e74c3c'],mobile:['#111','#5dade2'],paan:['#2ecc71','#c0392b'],mandi:['#e74c3c','#4caf50'],cycle:['#222','#999'],fish:['#b8c7d1','#7f97a8']}[k];
    for(let x=4;x<W-8;x+=8){R(g,goods[0],x,B-19,6,6);R(g,goods[1],x+1,B-17,4,2);}
    if(k==='medical'){R(g,'#e74c3c',W/2-2,top,4,10);R(g,'#e74c3c',W/2-5,top+3,10,4);}}
  g.drawImage(S.player('down',0,'#'+(k.length%2?'2980b9':'16a085')),W/2-8,k==='dhobi'?B-34:top+10);
  return cache[b.id]={img:c,top};
};
const dyn={};
// autos, police, ambulance: h = driving horizontally; face right / down
S.vehicle=(type,h,f)=>{
  const key=type+h+f;if(dyn[key])return dyn[key];
  const c=make(h?36:22,h?24:32),g=c.getContext('2d'),body={auto:'#f4c20d',police:'#f4f4f4',ambulance:'#fff'}[type],trim={auto:'#1e8449',police:'#2456c4',ambulance:'#d62d20'}[type];
  const w=c.width,H=c.height;
  R(g,body,2,4,w-4,H-9);R(g,trim,2,H-12,w-4,5);R(g,type==='auto'?trim:'#ddd',4,2,w-8,5);
  R(g,'#8fd3ff',h?w-12:4,h?7:H-19,h?8:w-8,6);R(g,'#8fd3ff',6,8,h?9:w-12,5);
  if(h){R(g,'#111',5,H-7,7,6);R(g,'#111',w-12,H-7,7,6);}else{R(g,'#111',0,8,3,7);R(g,'#111',w-3,8,3,7);R(g,'#111',0,H-10,3,7);R(g,'#111',w-3,H-10,3,7);}
  if(type!=='auto'){R(g,f?'#f00':'#04f',w/2-6,0,6,3);R(g,f?'#04f':'#f00',w/2,0,6,3);}
  if(type==='police')R(g,'#d62d20',2,H-14,w-4,2);
  if(type==='ambulance'){R(g,trim,13,8,3,9);R(g,trim,10,11,9,3);}
  return dyn[key]=c;
};
S.animal=(type,f)=>{ // faces right
  const key=type+f;if(dyn[key])return dyn[key];
  const dog=type==='dog',c=make(dog?18:28,dog?14:20),g=c.getContext('2d'),col={dog:'#b07a45',cow:'#eee6d8',buffalo:'#33323a'}[type],w=c.width,H=c.height;
  R(g,col,3,H-11,w-10,7);R(g,col,w-10,H-15,7,8);R(g,col,5,H-5,2,5);R(g,col,w-11,H-5,2,5);R(g,'#000',w-5,H-13,1,2);
  R(g,col,f?0:1,f?H-13:H-10,3,dog?3:6);
  if(type==='cow'){R(g,'#7a4a2a',7,H-11,6,4);R(g,'#c9a227',w-9,H-18,1,3);R(g,'#c9a227',w-5,H-18,1,3);}
  if(type==='buffalo'){R(g,'#bbb',w-12,H-17,4,2);R(g,'#bbb',w-4,H-17,4,2);}
  return dyn[key]=c;
};
})();
