// ---------------------------------------------------------------- the Twin Towers Mall
// Its doors are in the front of the slab under the twin towers (myKLCC, 23k_malaysia.js). Inside: a hall from the doors back to a food
// court that runs the width of the building, three stores down the hall's left side and two down its right. Each store has a counter
// with someone behind it who sells things: clothes you can wear (and keep in the wardrobe at home), phone cases and home screens you see
// when you open your phone, plasters, pads and food that do you good, and souvenirs that only make you feel better. Open all day and
// all night, busiest at lunch and in the evening.
//
// The frame is the building's (71_interiors.js): x along the front, +z out of the doors, y up from the floor. Walking in you face -z,
// with -x on your left.

const MALL={
  // the stores, each with its board (painted by mallSigns into the sign atlas) and the side of the hall it opens off
  stores:{
    kicks:{k:'mallKicks',name:'CORAL KICKS',tag:'TRAINERS  ·  SPORT',bg:'#ec5a3e',fg:'#ffffff',ink:'#ffe1d6',band:0xec5a3e,side:'L',floor:'rubber',wall:0xf3f1ec},
    trink:{k:'mallTrink',name:'TOWER TRINKETS',tag:'GIFTS  ·  SOUVENIRS',bg:'#22365e',fg:'#ffd25e',ink:'#ffd25e',band:0x22365e,side:'L',floor:'oak',wall:0xf0e3c4},
    pill:{k:'mallPill',name:'PLASTER & PILL',tag:'PHARMACY',bg:'#f4f7f8',fg:'#1f5f9f',ink:'#2f8a5f',band:0x2f8a5f,side:'L',floor:'lino',wall:0xf1efe9},
    silk:{k:'mallSilk',name:'CINDER & SILK',tag:'CLOTHING  ·  MADE ON THE ISLAND',bg:'#221d27',fg:'#f2e4c9',ink:'#c9a24a',band:0x221d27,side:'R',floor:'oak',wall:0xece4d6},
    gecko:{k:'mallGecko',name:'GECKO GADGETS',tag:'PHONES  ·  CASES  ·  AUDIO',bg:'#15614e',fg:'#eaf7ef',ink:'#9be0b9',band:0x15614e,side:'R',floor:{c:0xd9dddc,m:'FLOOR',p:12,a:.35},wall:0xe6eeea},
  },
  food:{k:'mallFood',name:'FOOD COURT',tag:'EAT  ·  DRINK  ·  SIT DOWN',bg:'#b8452a',fg:'#fff1d6',ink:'#ffd98a'},
  // the food court's stalls, left to right along its back wall: [dish, price, health, what it's like, options]
  stalls:[
    {k:'stall0',name:'CHICKEN RICE',bg:'#f3c623',fg:'#6e2410',col:0xe9b51f,kit:['food_boiler','food_station'],sub:'Rice cooked in the broth, and a queue that moves fast',
      menu:[['Chicken rice',6,35,'Poached chicken, rice cooked in the broth, chilli on the side. The perfect lunch.'],['Roast chicken rice',7,40,'Crackling skin, a dark sweet sauce and a little bowl of soup.'],['Iced lemon tea',2,5,'Sweet, sour and very cold.']]},
    {k:'stall1',name:'SATAY',bg:'#7a2a12',fg:'#ffd98a',col:0x7a2a12,kit:['food_griddle','food_station'],sub:'Skewers over charcoal, fanned by hand',
      menu:[['Chicken satay, ten sticks',7,30,'Smoky, sticky and gone in a minute. The peanut sauce is the point.'],['Beef satay, ten sticks',8,32,'Charred at the edges, tender in the middle.'],['Rice cakes and peanut sauce',3,10,'Little cubes of pressed rice, for mopping up the sauce.']]},
    {k:'stall2',name:'CURRY LAKSA',bg:'#e0662a',fg:'#fff4dc',col:0xd4592a,kit:['food_boiler','food_station'],sub:'Noodles in coconut curry. Mind your shirt',
      menu:[['Curry laksa',8,40,'Coconut curry, noodles, tofu and prawns. Your nose runs. So, soon, will you.',{spice:60,d:'+40 health, and you sprint faster for a while'}],['Prawn noodle soup',8,38,'A deep red broth that tastes of the sea.']]},
    {k:'stall3',name:'BUBBLE TEA',bg:'#f2b8c6',fg:'#5a2a3a',col:0xe89aae,kit:['drinksfridge','food_station'],sub:'Tea, milk and chewy pearls, shaken hard',
      menu:[['Brown sugar bubble tea',5,10,'Tiger stripes of syrup down the cup, and chewy pearls in every sip.'],['Mango bubble tea',4,10,'Fruity, icy and very orange.'],['Extra pearls',1,2,'More chewing. Fewer regrets.']]},
    {k:'stall4',name:'SHAVED ICE',bg:'#7fd0e0',fg:'#10404c',col:0x5fbfd2,kit:['fridge','food_station'],sub:'A mountain of ice, and whatever you want on top',
      menu:[['Shaved ice with red beans',4,10,'Ice, syrup, red beans and sweetcorn. It works. Trust it.'],['Durian shaved ice',5,12,'The smell arrives a long time before the spoon does.'],['Mango sago',4,10,'Mango, coconut milk and tiny pearls of sago.']]},
  ],
  SAY:{
    guard:['Welcome to the Twin Towers Mall. Stores down both sides, food court at the back.','Open twenty-four hours. So am I, apparently.',
      'No running in the hall. Unless the shoes are from Coral Kicks. Then it’s a demonstration.','Lost something? Try the food court. Everything ends up at the food court.',
      'Everybody looks straight up when they walk out of here. Watch the kerb.'],
    shopper:['I came in for one thing. I have six bags.','Best air conditioning in the city. I come here to be cold.','Have you tried the curry laksa? My nose is still running.',
      'I’m just looking. I’ve been just looking for three hours.','My phone case matches my shoes now. Life is good.','If you lose me, I’m at the food court. I’m always at the food court.'],
    diner:['Chicken rice. Every day. Never wrong.','The satay man gives you extra sauce if you say please.','Shaved ice for lunch is a perfectly normal decision.',
      'Bubble tea with extra pearls. It’s a drink and a meal.','I sat down for ten minutes an hour ago.'],
    cleaner:['Mind the floor, it’s wet. It’s always wet. I am very good at my job.','The food court on a Saturday. You don’t want to know.','Somebody dropped a whole durian once. We don’t talk about it.'],
    dir:['Left side: Plaster & Pill, Tower Trinkets, Coral Kicks. Right side: Gecko Gadgets, Cinder & Silk. The food court is at the back.',
      'A red dot says YOU ARE HERE. It’s right, which is more than most maps manage.','Open twenty-four hours, every day. Somebody has to be the city’s living room.'],
    atm:['The screen says your balance is “whatever is in your pocket”. Fair.','It offers you a loan at a very exciting rate. You decline. It looks hurt.','It beeps at you, twice, for no reason anyone has ever found.'],
    scale:['You step on. It says a number. You step off and agree not to discuss it.','Weight, height and a fortune on a little card: “You will buy plasters.”'],
    model:['Two silver towers and a little bridge, taller than a child. The real ones are bigger, they tell you.','A small brass plate: DO NOT CLIMB. Somebody has, a bit.'],
    mirror:[()=>SHP.TAILFIT[OUTFITS[PL.outfit]?.name]||'You look like yourself, which is a start.','The light in here is very kind. Buy something before you go outside and find out.'],
  },
};
// the tailor's mirror knows the mall's outfits too (75_shops.js)
Object.assign(SHP.TAILFIT,{'Island shirt':'Palm leaves all over. You look like a holiday that got lost on the way home.','Tracksuit':'Zipped to the chin. You look ready to run, or at least to stand near people who run.',
  'Office smart':'Pressed shirt, sharp trousers. You look like you have a meeting about meetings.','Evening out':'Dark plum and a flash of gold. The night has been warned.'});

// where everything goes, from the hall's box (MALL_BOX): the food court across the back, the hall up the middle to the doors, the stores
// either side of it ([x0,z0,x1,z1] each)
MALL.plan=()=>{ const B=MALL_BOX,x0=-B.hx+.25,x1=B.hx-.25,z0=B.z0+.25,z1=B.z1-.25,zF=z0+9.5,hw=10,lz=(z1-zF)/3,rz=zF+13.5;
  return {x0,x1,z0,z1,zF,hw,box:{kicks:[x0,zF,-hw,zF+lz],trink:[x0,zF+lz,-hw,zF+2*lz],pill:[x0,zF+2*lz,-hw,z1],silk:[hw,zF,x1,rz],gecko:[hw,rz,x1,z1]}}; };

// the boards, painted into the sign atlas with mySigns' tools (23k_malaysia.js)
function mallSigns(g,cell,txt,box,frame,LAT){
  cell('mallEnt',512,1344,512,56,(w,h)=>{ box(0,0,w,h,'#262d33'); frame(3,3,w-6,h-6,'#c9a24a',2); txt('TWIN TOWERS MALL',`800 38px ${LAT}`,'#f4ead6',w/2,30,w-40); });
  const board=(s,x,y)=>cell(s.k,x,y,384,64,(w,h)=>{ box(0,0,w,h,s.bg); frame(4,4,w-8,h-8,s.ink,2); txt(s.name,`800 34px ${LAT}`,s.fg,w/2,27,w-40); txt(s.tag,`600 13px ${LAT}`,s.ink,w/2,50,w-60); });
  const at={silk:[1024,1792],kicks:[1024,1856],gecko:[1024,1920],pill:[1024,1984],trink:[0,1880]}; for(const id in at) board(MALL.stores[id],...at[id]); board(MALL.food,0,1944);
  MALL.stalls.forEach((s,i)=>cell(s.k,1664,1488+i*64,256,64,(w,h)=>{ box(0,0,w,h,s.bg); frame(3,3,w-6,h-6,s.fg,2); txt(s.name,`800 34px ${LAT}`,s.fg,w/2,34,w-28); }));
  // the directory by the doors: the plan as you see it walking in, the food court at the top and you at the bottom
  cell('mallDir',768,1724,256,320,(w,h)=>{ const P=MALL.plan(),X=x=>16+(x-P.x0)/(P.x1-P.x0)*224,Y=z=>62+(z-P.z0)/(P.z1-P.z0)*166;
    box(0,0,w,h,'#1f2a33'); frame(4,4,w-8,h-8,'#c9a24a',2); txt('TWIN TOWERS MALL',`800 24px ${LAT}`,'#f4ead6',w/2,26,w-30); txt('STORE DIRECTORY',`600 13px ${LAT}`,'#c9a24a',w/2,47);
    const R=(b,col,t,fg)=>{ const x=X(b[0]),y=Y(b[1]),ww=X(b[2])-x,hh=Y(b[3])-y; box(x,y,ww,hh,col); g.strokeStyle='#1f2a33'; g.lineWidth=2; g.strokeRect(x,y,ww,hh); if(t) txt(t,`700 11px ${LAT}`,fg,x+ww/2,y+hh/2,ww-6); };
    R([P.x0,P.z0,P.x1,P.zF],MALL.food.bg,'FOOD COURT',MALL.food.fg); R([-P.hw,P.zF,P.hw,P.z1],'#e8dfcf');
    for(const id in P.box){ const s=MALL.stores[id]; R(P.box[id],s.bg,s.name,s.fg); }
    g.fillStyle='#6f9a4f'; g.beginPath(); g.arc(X(0),Y((P.zF+P.z1)/2),7,0,TAU); g.fill();
    g.fillStyle='#e0402a'; g.beginPath(); g.arc(X(0),Y(P.z1-2.2),6,0,TAU); g.fill(); txt('YOU ARE HERE',`700 12px ${LAT}`,'#ff8a6a',w/2,Y(P.z1)+14);
    txt('OPEN 24 HOURS  ·  EVERY DAY',`600 13px ${LAT}`,'#f4ead6',w/2,h-44); txt('CLOTHES · SHOES · PHONES · PHARMACY · GIFTS · FOOD',`600 10px ${LAT}`,'#c9a24a',w/2,h-24,w-24); });
}

// ---------------------------------------------------------------- what the stores sell
MALL.menu={
  silk:()=>VL.menu('Cinder & Silk','Island clothing, folded by someone who cares',()=>[
    ...OUTFITS.map((o,i)=>[o,i]).filter(([o])=>o.mall).map(([o,i])=>{ const on=PL.outfit===i;
      if(ownsOutfit(i)) return {...VL.free(o.name,on?'You’re wearing it':'Yours already: change into it',()=>{ PL.setOutfit(i); SAVE.write(); return 'You change in the fitting room. The mirror approves.'; }),off:on};
      return VL.buy(o.name,o.price,'Wear it out of the shop. It hangs in your wardrobe at home after',()=>{ STAT.fits=(STAT.fits|0)|1<<i; PL.setOutfit(i); return SHP.TAILFIT[o.name]||'It fits.'; }); }),
    ...VL.goods([['Silk scarf',18,'Printed with tiny volcanoes',()=>'Wrapped in tissue paper, with a sticker shaped like a volcano.'],['Sun hat',12,'Wide enough to shade a small family'],['Socks, three pairs',6,'Each pair a different shade of beige']])]),
  kicks:()=>VL.menu('Coral Kicks','Trainers, balls and anything that squeaks on a court',[
    VL.buy('Running shoes',30,'New-shoe spring: you sprint faster for five minutes',()=>{ GAME.spice=max(GAME.spice||0,300); return 'You bounce out of the box. They feel fast, and for a while they are.'; }),
    VL.food('Sports drink',3,10,'Blue. It tastes of electricity and swimming pools.',{spice:40,d:'+10 health, and you sprint faster for a while'}),
    VL.food('Cycling helmet',22,0,'Foam, plastic and a strap. Your head feels insured.',{armor:20,d:'+20 armour'}),
    VL.food('Knee and elbow pads',14,0,'Everything bends, carefully, and everything is padded.',{armor:10,d:'+10 armour'}),
    ...VL.goods([['Football',10,'Size five. It will roll straight to the nearest drain.'],['Sweatband',3,'Terry towelling. Very serious.'],['Water bottle',5,'It holds a litre, and a promise to drink more water.']])]),
  gecko:()=>VL.menu('Gecko Gadgets','Phones, cases and things that need charging',()=>{ const ci=STAT.pcase|0,wi=STAT.pwall|0; return [
    ...PCASE.map((q,i)=>({...VL.buy(`${q.name} phone case`,q.p,i===ci?'On your phone now':'Clips on while you wait',()=>{ STAT.pcase=i; return q.line+' Open your phone to see it.'; }),off:i===ci})),
    ...PWALL.map((q,i)=>({...VL.buy(`${q.name} home screen`,q.p,i===wi?'On your phone now':'A picture for behind your apps',()=>{ STAT.pwall=i; return q.line; }),off:i===wi})),
    ...VL.goods([['Earbuds',25,'Tiny, white and destined to be lost one at a time'],['Power bank',12,'Charges your phone twice, or your patience once'],['Screen protector',8,'Your phone looks exactly the same. That’s the point.']])]; }),
  pill:()=>VL.menu('Plaster & Pill','Pharmacy. The pharmacist has seen worse, and says so',[
    VL.food('Plasters',3,10,'Twenty in a tin, all the wrong size. One of them fits.'),VL.food('Painkillers',6,25,'Two with water. The edges of everything go soft.'),
    VL.food('First aid kit',15,60,'Bandages, wipes, tape and very small scissors. You patch yourself up.'),
    VL.food('Glucose sweets',2,5,'A sugar rush in a paper bag.',{spice:25,d:'+5 health, and you sprint faster for a while'}),
    ...VL.goods([['Sunscreen',7,'Factor fifty. The sun here takes it personally.'],['Mosquito spray',5,'Smells of lemons. The mosquitoes hate lemons.'],['Throat sweets',3,'Menthol strong enough to clear a tunnel']])]),
  trink:()=>VL.menu('Tower Trinkets','Souvenirs of the towers, for people standing right under them',VL.goods([
    ['Twin tower model',12,'Two silver towers and a bridge, in a box with a window',()=>'A pocket skyline. The bridge is glued on very slightly crooked.'],
    ['Snow globe',8,'The towers in a storm of glitter. It has never snowed here.',()=>'You shake it. Glitter falls on the towers. Somewhere a weather forecaster frowns.'],
    ['Keyring',3,'A tiny tower. It will outlast your keys.'],['Postcards',2,'Six views of the towers, one of them at night'],['Fridge magnet',3,'The towers, flattened for your fridge'],
    ['Souvenir mug',6,'I SAW THE TWIN TOWERS, it says. (From the food court.)',()=>'Wrapped in newspaper. It will hold tea and a great deal of pride.']])),
};
MALL.stallMenu=i=>{ const s=MALL.stalls[i]; return VL.menu(titleCase(s.name),s.sub,s.menu.map(([t,p,hp,msg,o])=>VL.food(t,p,hp,msg,o||{}))); };
MALL.vend=VL.menu('Drinks machine','Cold cans, one coin at a time',[VL.food('Canned coffee',2,5,'Sweet, milky and colder than it has any right to be.'),VL.food('Soy milk',2,8,'Thick, sweet and faintly of beans.'),
  VL.food('Isotonic drink',2,5,'It tastes like a sports advert.',{spice:20,d:'+5 health, and you sprint faster for a while'})]);

// ---------------------------------------------------------------- the pieces
// a board with a name on it, on a dark panel, in the building frame (y up from the floor), facing (fx,fz)
MALL.board=(m,x,y,z,fx,fz,w,h,k,glow=70)=>{ m.box(x-fx*.06,y-.1,z-fz*.06,fz?w/2+.1:.06,h+.2,fz?.06:w/2+.1,{c:hex(0x2b3034)}); myBoardW(m,x+fx*.005,y,z+fz*.005,fx,fz,w,h,MYS[k],glow); };
// pieces down both long walls of a store, clear of the counter at the far end and of the opening onto the hall
MALL.walls=(c,R,b,L,kind,o,gap=.12)=>{ const W=b[2]-b[0],a=L?3.6:1.2,e=L?1.2:3.6; return [...c.along(kind,R,'back',{from:a/W,to:1-e/W,gap},o),...c.along(kind,R,'front',{from:e/W,to:1-a/W,gap},o)]; };
// n spots down the middle of a store, from the counter end to the opening (at z offset dz)
MALL.mid=(b,L,n,dz=0)=>{ const xa=L?b[0]+4.6:b[0]+2.8,xb=L?b[2]-2.8:b[2]-4.6,zc=(b[1]+b[3])/2+dz; return Array.from({length:n},(_,i)=>[n>1?lerp(xa,xb,i/(n-1)):(xa+xb)/2,zc]); };
// a silver model of the towers on a stand (in the gift shop)
MALL.model=(c,x,z)=>{ const st={c:hex(0xd3d8dd),m:MAT.GLOSS,a:.5}; c.build(m=>{ m.box(x,0,z,.6,.82,.45,{c:hex(0x22365e)}); m.box(x,.82,z,.63,.03,.48,{c:hex(0xe9e4da)});
    for(const s of [-1,1]){ const tx=x+s*.22; for(const [y0,h,r] of [[.85,.78,.085],[1.63,.12,.07],[1.75,.1,.055],[1.85,.08,.04]]) m.cyl(tx,y0,z,r,r,h,8,st); m.tube([tx,1.93,z],[tx,2.16,z],.008,4,st); }
    m.box(x,1.26,z,.14,.035,.022,st); }); c.solid.push([x,z,.63,.48,2.2]); };
// a round planter with a tree in it, in the middle of the hall
MALL.tree=(c,x,z)=>{ c.build(m=>{ m.cyl(x,0,z,1.6,1.6,.55,24,{c:hex(0xd8d0c2)}); m.cyl(x,.55,z,1.68,1.68,.06,24,{c:hex(0xc4bbab)}); m.cyl(x,.6,z,1.5,1.5,.012,20,{c:hex(0x4a3626)});
    const T={c:hex(0x7a5a3a)}; m.tube([x,.6,z],[x+.12,3.4,z+.05],.17,8,T,.11); m.tube([x+.12,3.4,z+.05],[x+.04,4.3,z-.04],.11,8,T,.07);
    const G=[0x3f7a3a,0x4f8a42,0x5d9a4a]; for(let i=0;i<7;i++){ const a=i/7*TAU,r=i?1.0:0; m.blob(x+cos(a)*r,4.25+(i?-.1:.35),z+sin(a)*r,1.05,.72,1.05,{c:hex(G[i%3])},i+3,.25,1); } });
  c.solid.push([x,z,1.6,1.6,.6]); };

// one store: the room, its opening onto the hall with the name over it, a counter at the far end with someone behind it who sells, the
// name again on the wall behind them, and a shopper or two. Returns what the fill needs: {R, b, L (on the hall's left), far, dir, zc}
MALL.store=(c,P,HALL,id)=>{ const s=MALL.stores[id],b=P.box[id],L=s.side==='L',dir=L?1:-1,far=L?b[0]:b[2],open=L?b[2]:b[0],zc=(b[1]+b[3])/2;
  const R=c.room(...b,{name:id,floor:s.floor,wall:s.wall,light:{kind:'spot',col:'neutral',k:1.7}}); c.link(R,HALL,{at:zc,w:5.2,h:3.6});
  c.build(m=>{ MALL.board(m,open+dir*(WALL_T/2+.12),3.85,zc,dir,0,4.8,.8,s.k); MALL.board(m,far+dir*.12,3.0,zc,dir,0,4.6,.77,s.k,55);
    // a band of the store's colour round its walls, above the shelving (all but the wall onto the hall)
    const B={c:hex(s.band)},f=(v,lim)=>abs(v-lim)<.01?0:WALL_T/2,za=b[1]+f(b[1],c.z0),zb=b[3]-f(b[3],c.z1),xf=far+dir*f(far,L?c.x0:c.x1),xo=open-dir*WALL_T/2;
    m.box(xf+dir*.012,2.3,(za+zb)/2,.012,.32,(zb-za)/2,B,0,63); for(const z of [za+.012,zb-.012]) m.box((xf+xo)/2,2.3,z,abs(xo-xf)/2,.32,.012,B,0,63); });
  const yw=L?PI/2:-PI/2,cx=far+dir*1.75,co={w:2.4,col:0x2b2f33,top:FM.marble},cnt=c.tryPut('counter',cx,zc,yw,{...co,keep:true})||c.put('counter',cx,zc,yw,co);
  VL.behind(c,cnt,{gap:.3,role:'Clerk',dress:'clerk',menu:MALL.menu[id](),label:`Shop at ${titleCase(s.name)}`});
  for(let i=0,n=VL.count(c,2);i<n;i++){ const p=VL.spot(c,R,[min(open-dir*1.2,far+dir*3.6),b[1]+.9,max(open-dir*1.2,far+dir*3.6),b[3]-.9]); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'wander',area:[min(open-dir*1.2,far+dir*3.6),b[1]+1,max(open-dir*1.2,far+dir*3.6),b[3]-1],spd:.6,dress:'staff',role:'Shopper',lines:MALL.SAY.shopper}); }
  return {R,b,L,far,dir,zc,side:L?'left':'right'}; };

// what fills each store
MALL.fill={
  silk(c,S){ const {R,b,L,dir,far,zc,side}=S; MALL.walls(c,R,b,L,'rack',{w:1.5});
    for(const dz of [-2.5,2.5]) for(const [x,z] of MALL.mid(b,L,3,dz)) c.tryPut('shp_shirttable',x,z,0,{keep:true});
    for(const dz of [-3.4,3.4]) c.tryPut('shp_mannequin',b[L?2:0]-dir*1.4,zc+dz,L?PI/2:-PI/2,{keep:true});
    c.fit('shp_booth',R,side,L?.88:.12,{}); const mir=c.fit('trd_floormirror',R,side,L?.12:.88,{w:.45}); if(mir) VL.lookAt(c,mir,'Look in the mirror',MALL.SAY.mirror); },
  gecko(c,S){ const {R,b,L,side}=S; MALL.walls(c,R,b,L,'trd_dispwall',{w:1.2});
    for(const [x,z] of MALL.mid(b,L,3)) c.tryPut('glasscounter',x,z,0,{w:1.6,goods:'jewels',col:0xf2f2ee,keep:true});
    c.hang('screenwall',R,side,.5,1.95,{w:2.4,tint:[.45,.95,.7]}); },
  kicks(c,S){ const {R,b,L,dir,zc}=S; MALL.walls(c,R,b,L,'trd_shoewall',{w:1.2,col:0xf3f1ec});
    const M=MALL.mid(b,L,3); c.tryPut('trd_shoetable',...M[0],0,{keep:true}); for(const p of M.slice(1)) c.tryPut('trd_fitbench',...p,0,{w:1.2,col:0xec5a3e,keep:true});
    for(const [dz,col] of [[-3.0,0xec5a3e],[3.0,0x2f5d8a]]) c.tryPut('srv_bike',b[L?2:0]-dir*1.5,zc+dz,L?-PI/2:PI/2,{col:0x2b2b2d,acc:col,keep:true}); },
  trink(c,S){ const {R,b,L,dir,zc}=S; MALL.walls(c,R,b,L,'shelf',{w:1.6,h:1.8,goods:'jars'});
    const M=MALL.mid(b,L,3); MALL.model(c,...M[1]); for(const p of [M[0],M[2]]) c.tryPut('glasscounter',...p,0,{w:1.6,goods:'jewels',col:0x22365e,keep:true});
    for(const dz of [-3.1,3.1]) c.tryPut('trd_cardrack',b[L?2:0]-dir*1.9,zc+dz,dz<0?0:PI,{keep:true});        // facing into the shop
    VL.look(c,M[1][0],M[1][1]+1.05,'Look at the model towers',MALL.SAY.model); },
  pill(c,S){ const {R,b,L,dir,zc}=S; MALL.walls(c,R,b,L,'trd_medshelf',{w:1.2});
    for(const [x,z] of MALL.mid(b,L,2)) c.tryPut('trd_medshelf',x,z,0,{w:1.6,double:true,keep:true});
    const sc=c.tryPut('trd_weighscale',S.far+dir*1.6,zc+2.6,L?PI/2:-PI/2,{keep:true}); if(sc) VL.lookAt(c,sc,'Weigh yourself',MALL.SAY.scale); },
};

// ---------------------------------------------------------------- the mall
VEN.mall={name:'Twin Towers Mall',door:'the Twin Towers Mall',ex:.86,busy:h=>.25+.75*max(exp(-(hrD(h,13)**2)/8),exp(-(hrD(h,19.5)**2)/6)),build(c){
  const P=MALL.plan(),{x0,x1,z0,z1,zF,hw}=P,H=c.H,zm=(zF+z1)/2;
  const FC=c.room(x0,z0,x1,zF,{name:'food court',floor:'terrazzo',wall:'cream',light:{kind:'pendant',col:'warm',k:1.7,n:[10,2],shade:0x8a3a2a}});
  const HALL=c.room(-hw,zF,hw,z1,{name:'hall',floor:{c:0xe9e3d8,m:'FLOOR',p:12,a:.5},wall:'white',light:{kind:'panel',col:'neutral',k:1.8,n:[2,6]}});
  c.open(HALL,FC,{pass:3.2});
  for(const id in P.box) MALL.fill[id](c,MALL.store(c,P,HALL,id));
  // the hall: a mat at the doors with plants either side, the guard, the directory, the tree in the middle with benches round it, a
  // skylight over it all, banners, a cash machine, a drinks machine, people walking about
  c.put('rug',0,z1-1.7,0,{w:3.6,d:2.4,col:0x3a3f44}); for(const s of [-1,1]) c.tryPut('bigplant',s*2.9,z1-.6,0,{keep:true});
  c.npc({x:5.4,z:z1-2.2,yaw:0,role:'Guard',dress:'guard',pose:'stand',lines:MALL.SAY.guard});
  { const x=-6,z=z1-3.2; c.build(m=>{ m.box(x,0,z,.7,2.35,.1,{c:hex(0x2b3136)}); for(const f of [-1,1]) myBoardW(m,x,.7,z+f*.105,0,f,1.2,1.5,MYS.mallDir,50); }); c.solid.push([x,z,.7,.1,2.35]); VL.look(c,x,z+.95,'Read the store directory',MALL.SAY.dir); }
  MALL.tree(c,0,zm); const benches=[[0,zm+2.4,0],[0,zm-2.4,PI],[2.4,zm,PI/2],[-2.4,zm,-PI/2]].map(([x,z,y])=>c.put('bench',x,z,y,{w:1.8,back:true,col:0x8a6a4a}));
  for(const [x,z] of [[-hw,zF+(z1-zF)/3*1],[hw,zF+13.5-2.05]]) benches.push(c.fit('bench',HALL,x<0?'left':'right',VL.tOf(c,HALL,x<0?'left':'right',x,z),{w:1.8,back:true,col:0x8a6a4a}));
  VL.seats(c,benches.filter(Boolean),1,'Sit on the bench');
  const atm=c.fit('atm',HALL,'left',VL.tOf(c,HALL,'left',-hw,zF+(z1-zF)/3*2)); if(atm) VL.on(c,atm,'Use the cash machine',{menu:VL.menu('Cash machine','Touch the screen to begin.',()=>[VL.free('Check your balance','On screen',()=>`Your pocket: ${fmtMoney(PL.cash)}. ${pick(MALL.SAY.atm)}`),...bnkJarRow()])});
  const vm=c.fit('vending',HALL,'right',VL.tOf(c,HALL,'right',hw,zF+13.5),{col:0xc2452a}); if(vm) VL.on(c,vm,'Use the drinks machine',{menu:MALL.vend});
  c.build(m=>{ const gl={c:[.86,.94,1],m:MAT.WINDOW,p:2},fr={c:hex(0x6d747a)},L=z1-zF-7; m.box(0,H-.06,zm,3.1,.05,L/2,gl,0,63);
    for(let k=0;k<=8;k++) m.box(0,H-.09,zm-L/2+L*k/8,3.15,.05,.05,fr); for(const s of [-1,1]) m.box(s*3.15,H-.09,zm,.06,.06,L/2+.05,fr);
    const BC=[0xec5a3e,0x22365e,0x1f5f9f,0xc9a24a,0x15614e,0xb8452a]; for(let k=0;k<6;k++){ const x=(k%2?1:-1)*7.2,z=zF+2.5+k*3.6; m.box(x,H-.4,z,.025,.4,.025,fr); m.box(x,H-3.0,z,.02,2.6,.5,{c:hex(BC[k])}); } });
  for(let k=0;k<4;k++) c.lamp(0,zF+3.5+k*(z1-zF-7)/3,H-.3,{k:1.1,col:'cool',r:5,room:HALL});
  for(let i=0,n=VL.count(c,9);i<n;i++){ const p=VL.spot(c,HALL,[-hw+1.2,zF+1,hw-1.2,z1-2.6]); if(p) c.npc({x:p[0],z:p[1],pose:'wander',area:[-hw+1.2,zF+1,hw-1.2,z1-2.6],spd:.8,dress:'staff',role:'Shopper',lines:MALL.SAY.shopper}); }
  // the food court: five stalls along the back wall, each a counter with a cook behind it and the kit against the wall, its name on a
  // board above; tables and chairs in front, some of them taken
  const SW=5.2,n=MALL.stalls.length,sx0=-(n-1)/2*SW,zc=z0+2.15;
  MALL.stalls.forEach((s,i)=>{ const x=sx0+i*SW,cnt=c.tryPut('counter',x,zc,0,{w:3.4,col:s.col,top:FM.steel,keep:true})||c.put('counter',x,zc,0,{w:3.4,col:s.col,top:FM.steel});
    s.kit.forEach((k,j)=>c.fit(k,FC,'back',VL.tOf(c,FC,'back',x+(j?1.15:-.9),z0),{}));
    VL.behind(c,cnt,{gap:.3,role:'Cook',dress:'cook',pose:'work',menu:MALL.stallMenu(i),label:`Order at ${titleCase(s.name)}`}); });
  c.build(m=>{ for(let i=0;i<=n;i++){ const x=sx0+(i-.5)*SW; m.box(x,0,z0+1.25,.05,3.0,1.25,{c:hex(0xe9e4da)}); }
    MALL.stalls.forEach((s,i)=>{ const x=sx0+i*SW; m.box(x,2.7,z0+2.45,SW/2-.06,.7,.06,{c:hex(0x2b3034)}); myBoardW(m,x,2.75,z0+2.515,0,1,2.4,.6,MYS[s.k],70); }); });
  for(let i=0;i<=n;i++) c.solid.push([sx0+(i-.5)*SW,z0+1.25,.05,1.25,3]);
  // FOOD COURT over the way through from the hall, hung from the ceiling on two rods
  c.build(m=>{ MALL.board(m,0,H-1.25,zF-.05,0,1,4.2,.7,MALL.food.k); for(const s of [-1,1]) m.box(s*1.7,H-.45,zF-.11,.015,.45,.015,{c:hex(0x6d747a)}); });
  const T=c.tables(FC,{area:[x0+.9,z0+3.6,x1-.9,zF-.7],w:1.2,d:.8,n:4,sx:3.3,sz:2.2,col:0xe9e4da,chairCol:0xc9502f});
  for(let i=0,k=VL.count(c,12);i<k;i++){ const t=c.pick(T); if(!t) break; const ch=c.pick(t.chairs); if(ch&&!(ch.taken&&ch.taken.size)) c.sit(ch,0,{dress:'staff',role:'Diner',lines:MALL.SAY.diner}); }
  VL.seats(c,T,1,'Sit down');
  for(const s of ['left','right']) c.fit('bigplant',FC,s,.5,{});
  c.npc({x:-3.4,z:zF+1.4,yaw:PI/2,pose:'work',role:'Cleaner',look:()=>makeLook({top:0x3f6f8a,bot:0x3f6f8a,shoe:0x1b1817,acc:0xe0c040,wear:['trouser','sleeve','cap']}),lines:MALL.SAY.cleaner});
}};
