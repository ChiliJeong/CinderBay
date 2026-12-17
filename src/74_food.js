// ============================================================ places to eat and drink
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Shop units: one floor, street door at the front.

// ---------------------------------------------------------------- café: a counter across the back, cakes under glass, small tables
VEN.cafe={name:'Café',ex:.8,hours:VL.open(7,20),busy:VL.busy.cafe,build(c){
  const shade=c.pick([0x2c3a36,0x8a3f2a,0x2f4a66,0xd9c3a0]),P=VL.shop(c,{front:{name:'café',floor:c.pick(['checker','oak','terrazzo','plank']),wall:c.pick(['cream','sage','butter','mint','rose','white']),light:{kind:'pendant',col:'warm',k:1.35,shade}},
    backRoom:{name:'kitchen',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:1.5}}}),F=c.R(P.front),W=F.x1-F.x0,wood=c.pick([FM.walnut,FM.oak,FM.dark,FM.pale]);
  const lines=['I’ve been nursing this coffee for three hours. It isn’t getting better.','The password for the wireless is “buy something”.','I’m writing a novel. It’s about a man writing a novel in a café.',
    'They do a cake here so dense it has its own weather.','Don’t sit by the window. That’s Gerald’s window.','Decaf? On this island? Bold.'];
  const menu=VL.menu(c.name||'Café','Coffee strong enough to stand a spoon in. The spoon is extra.',[
    VL.food('Flat white',4,10,'Your hands stop shaking. Then start again, faster.'),VL.food('Pot of tea',3,8,'Proper tea. The bag stays in.'),
    VL.food('Almond croissant',5,20,'Flaky. You are now thirty percent crumbs.'),VL.food('Toasted sandwich',8,35,'Cheese at the temperature of the sun'),
    VL.food('Quadruple espresso',7,15,'You can hear colours',{spice:45,d:'+15 health, and you sprint faster for a while'})]);
  // the counter runs across the back with room to work behind it; the gap at one end is the staff's way through
  const side=P.door?P.door.side:c.chance(.5)?'left':'right',zs=F.z0+(P.back!==null?WALL_T/2:0),gap=1.05,len=min(W-gap-.2,4.6),x0=side==='left'?F.x1-.1-len:F.x0+.1,cz=zs+1.35+.3;
  const glass=len>=2.6?1.2:0,counter=c.tryPut('counter',x0+(len-glass)/2+(side==='left'?glass:0),cz,0,{w:len-glass,d:.6,till:1,col:wood,top:FM.marble});
  const cakes=glass?c.tryPut('glasscounter',side==='left'?x0+glass/2:x0+len-glass/2,cz,0,{w:glass,d:.6,goods:'cakes'}):null;
  // behind it: a work counter with the coffee machine, and the menu chalked up above
  const back=c.tryPut('counter',x0+len/2,zs+.25,0,{w:min(len,3),d:.45,h:.92,col:wood,top:FM.granite,stuff:1}); if(back){ const [mx,mz]=c.at(back,-.4,0); c.put('coffee',mx,mz,0,{y:.92}); VL.above(c,back,'board',1.55,{w:min(2.2,back.o.w),h:.75,kind:'black'}); }
  const barista=VL.behind(c,counter||cakes,{role:'Barista',dress:'apron',menu,verb:'Order from'});
  if(!barista&&counter) VL.on(c,counter,'Order',{menu});
  // tables between the counter and the street; a ledge with stools down one wall when the unit is narrow
  const area=[F.x0+.3,cz+.3+1.1,F.x1-.3,F.z1-1.0],sets=[];
  if(W>=4.6) sets.push(...c.tables(P.front,{area,round:true,n:2,w:.7,chair:'cafechair',sx:1.75,sz:1.75}));
  else { const s=side==='left'?'left':'right',ledge=c.fit('counter',P.front,s,.35,{w:min(2.6,area[3]-area[1]),d:.32,h:1.05,col:wood,top:wood}); if(ledge){ for(let i=0;i<3;i++){ const [x,z]=c.at(ledge,(i-1)*.75,.55); const st=c.tryPut('barstool',x,z,ledge.yaw+PI,{into:ledge}); if(st) sets.push(st); } } }
  c.fill(sets,.55,{role:'Customer',lines});
  VL.seats(c,sets,.8);
  if(c.isOpen&&counter){ const [qx,qz]=c.at(counter,c.rr(-.5,.5),1.0); if(c.canStand(qx,qz)) c.npc({role:'Customer',x:qx,z:qz,yaw:counter.yaw+PI,lines:['I’m just deciding. I’ve been deciding since Tuesday.','After you. No, after you. This could take all day.']}); }
  VL.decor(c,P.front,{n:c.ri(1,3)});
  // the kitchen and the loo
  if(P.back!==null){ VL.kitchen(c,P.back,{table:false}); VL.store(c,P.back,{goods:'jars',crates:1,max:2}); if(c.chance(.6)) VL.standers(c,P.back,1,{role:'Cook',dress:'cook',pose:'work',lines:['Out. Unless you can pipe meringue.','The oven runs hot. So do I. Mind your elbows.']}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};
