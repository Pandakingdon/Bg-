// Units are TILES (1 tile ≈ 8 m). Edit numbers and lines only.
window.MAP=(()=>{
const M={cols:160,rows:120,tile:32,speed:4.5,spawn:{x:18,y:63},
roads:[ // main roads get a 1-tile footpath on both sides
 ...[[[8,16],[78,16]],[[104,16],[126,16]],[[8,44],[80,44]],[[8,102],[150,102]],[[8,114],[150,114]],[[108,70],[128,70]],
     [[6,16],[6,114]],[[52,16],[52,44]],[[80,16],[80,114]],[[124,62],[124,114]]].map(pts=>({type:'lane',w:2,pts})),
 {type:'main',w:4,pts:[[36,110],[36,40],[42,40],[42,12]]},   // West Temple Lane (bends round mandir)
 {type:'main',w:4,pts:[[98,110],[98,48],[86,48],[86,12]]},   // Babaji Kuti Road (bends round kuti)
 {type:'main',w:4,pts:[[126,58],[139,24]]},                  // Devna Road
 {type:'main',w:4,pts:[[0,58],[159,58]]}                     // Bangaon-Mahishi Road
],
paved:[{x:17,y:60,w:3,h:4}],
courts:[{x:90,y:18,w:29,h:25},{x:25,y:35,w:9,h:4}],
ponds:[{x:8,y:82,w:18,h:12},{x:134,y:68,w:18,h:14},{x:58,y:24,w:14,h:10}],
park:{x:58,y:84,w:22,h:14},
grounds:[{x:46,y:77,w:11,h:5},{x:18,y:77,w:11,h:4}],
greenery:{seed:7,density:.04,edgeDensity:.15,fieldEdge:6},
banyans:[{x:110,y:36}],
buildings:[
 {type:'gate',label:'Bangaon Entrance Gate',x:14,y:56,w:4,h:4,colors:['#f4f1e6','#1f7a3a']},
 {type:'bhagwati',label:'Maa Bhagwati & Maa Kali Mandir',x:22,y:28,w:10,h:7,door:[4,6],solid:[0,2,10,5],colors:['#f7cc24','#c8302a']},
 {type:'laxminath',label:'Baba Laxminath Mandir',x:93,y:21,w:9,h:6,door:[4,5],colors:['#efc3c0','#b5482e']},
 {type:'bangla',label:'Sant Khiyali Khan Bangla',x:108,y:23,w:6,h:6,door:[2,5],solid:[0,1,6,3],colors:['#f3e7c4','#2e8b57']},
 {type:'thakurji',label:'Thakurji Mandir',x:96,y:31,w:8,h:6,door:[3,5],colors:['#fbf6e6','#d9c9a0']},
 {type:'thakurbari',label:'Lakshmi Narayan Thakurbari',x:64,y:76,w:10,h:6,door:[4,5],colors:['#f5e6bd','#c58a2c']},
 {type:'shiva',label:'Baba Baneshwar Shiva Temple',x:143,y:14,w:7,h:6,door:[3,5],colors:['#fffaf0','#f28c28']},
 {type:'school',label:'Kalawati High School',x:46,y:72,w:10,h:5,door:[4,4],colors:['#e8b77a','#8c3f2b']},
 {type:'school',label:'Fuldaai Kanya Uchh Vidyalaya',x:18,y:72,w:11,h:5,door:[5,4],colors:['#e9c9d0','#8c3f5b']},
 {type:'school',label:'Sanskrit Maha Vidyalaya',x:108,y:63,w:11,h:5,door:[5,4],colors:['#d9d2b0','#2f5d8a']},
 {type:'bench',label:'Bench',x:66,y:90,w:2,h:1,colors:['#8a5a2b']}
]};
// shops: id (also audio/<id>.mp3), kind (sound), name, x, y, w, h, awning, Hindi, English
M.shops=[
 ['tea','kettle','चाय की दुकान',22,52,4,3,'#d9483b','गरमा-गरम चाय! चाय ले लो भाई!','Hot tea! Come get fresh tea, brother!'],
 ['barber','snip','नाई की दुकान',29,52,4,3,'#2f7fbf','आइए भैया, बाल-दाढ़ी बढ़िया बना देंगे!','Come in brother, crisp haircut and shave!'],
 ['sweet','sizzle','मिठाई-समोसा दुकान',46,52,4,3,'#e8842c','गरम समोसा और जलेबी तैयार है!','Hot samosas and jalebi are ready!'],
 ['kirana','coin','किराना दुकान',54,52,4,3,'#2e8b57','राशन, तेल, मसाला सब मिलेगा!','Groceries, oil, and spices all here!'],
 ['tailor','snip','दर्ज़ी की दुकान',62,52,4,3,'#8e44ad','कुर्ता-पजामा की सिलाई एकदम फिट!','Custom kurta-pajama stitching!'],
 ['medical','coin','दवाई दुकान',70,52,4,3,'#1e9e5a','सही दवाई और प्राथमिक उपचार यहाँ है!','Medicines and first aid available here!'],
 ['mobile','coin','मोबाइल व हार्डवेयर',106,52,4,3,'#34495e','रिचार्ज, चार्जर और घर का सामान!','Mobile recharge, chargers, and hardware!'],
 ['paan','coin','पान की दुकान',114,52,3,3,'#b03060','मीठा बनारसी पान खाकर जाइए!','Try a sweet paan before you go!'],
 ['mandi','chatter','सब्ज़ी मंडी',45,61,5,3,'#6a9a2a','ताज़ी सब्ज़ी, आलू-प्याज़ ले लो!','Fresh vegetables, potatoes and onions!'],
 ['cycle','horn','साइकिल रिपेयर',56,61,4,3,'#7a6a55','हवा भरवा लो, पंचर तुरंत बनेगा!','Air refill and instant puncture repair!'],
 ['dhobi','slap','धोबी घाट',12,79,6,3,'#c9c0ae','कपड़ा धुल रहा है, एकदम चकाचक!','Washing clothes clean on the ghat stones!'],
 ['fish','chatter','मछली बाज़ार',127,73,6,3,'#2c8c99','ताज़ी रोहू और कतला मछली ले लो!','Fresh rohu and katla fish, come buy!']
].map(([id,sfx,label,x,y,w,h,col,hi,en])=>({type:'shop',kind:id,id,sfx,label,x,y,w,h,colors:[col,'#fff6e0'],hi,en}));
M.buildings.push(...M.shops);
M.lines={
 driver:['अरे बाप रे! देखकर चलो भाई!','Oh my goodness! Watch where you’re walking, brother!'],
 water:['अरे पानी लाओ, भाई को चोट लगी!','Bring water, brother got hurt!'],
 space:['थोड़ा हटिए, हवा आने दीजिए!','Move back a little, let him breathe!'],
 help:['पुलिस और एम्बुलेंस को फ़ोन करो!','Call the police and an ambulance!'],
 arrived:['एम्बुलेंस और पुलिस पहुँच गई है!','The ambulance and police have arrived!'],
 ok:['अब आप ठीक हैं, फुटपाथ पर चलिए।','You’re okay now, walk on the footpath.']};
// vehicles loop along their path (India keeps left)
const east=[[-4,57],[164,57]], west=[[164,59],[-4,59]], south=[[99,62],[99,106],[97,106],[97,62]], lane=[[35,62],[35,104],[37,104],[37,62]];
M.vehicles=[{type:'auto',path:east,at:40,speed:4},{type:'auto',path:east,at:120,speed:3.5},{type:'auto',path:west,at:60,speed:4},
 {type:'auto',path:south,at:0,speed:3},{type:'auto',path:lane,at:0,speed:3},{type:'police',path:west,at:5,speed:5}];
M.animals=[['dog',25,56],['dog',49,56],['dog',59,64],['dog',116,56],['cow',40,51],['cow',92,63],['cow',44,64],['buffalo',11,84],['buffalo',20,86],['buffalo',27,89],['buffalo',136,80]];
[[8,11],[16,11],[24,11],[58,11],[68,11],[108,11],[116,11],
 [8,39],[16,39],[24,39],[46,39],[56,39],[64,39],[72,39],
 [8,97],[16,97],[26,97],[44,97],[52,97],[86,97],[108,97],[116,97],[128,97],
 [10,109],[20,109],[28,109],[44,109],[54,109],[64,109],[72,109],[86,109],[108,109],[116,109],[128,109],[142,109],[108,73]]
.forEach(([x,y],i)=>M.buildings.push({type:'house',label:'House',x,y,w:5,h:4,colors:[['#f1e3bd','#a9cbe0','#f2bfa0','#f0d772'][i%4],'#8a5a3c']}));
return M;})();
