// ============================================================ places to eat and drink
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Shop units: one floor, street door at the front.

// ---------------------------------------------------------------- café: a counter across the back, cakes under glass, small tables
VEN.cafe={name:'Café',ex:.8,hours:VL.open(7,20),busy:VL.busy.cafe,build(c){
  const open=c.isOpen,h=c.hour,early=!open&&h>=5&&h<7,late=!open&&h>=20&&h<22.5,lit=open?1.35:early||late?.75:.3;
  const shade=c.pick([0x2c3a36,0x8a3f2a,0x2f4a66,0xd9c3a0]),P=VL.shop(c,{front:{name:'café',floor:c.pick(['checker','oak','terrazzo','plank']),wall:c.pick(['cream','sage','butter','mint','rose','white']),light:{kind:'pendant',col:'warm',k:lit,shade}},
    backRoom:{name:'kitchen',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:open||early?1.5:.4}},wcRoom:{light:{kind:'bulb',col:'soft',k:open||early||late?1.1:.15,n:[1,1]}}}),F=c.R(P.front),W=F.x1-F.x0,wood=c.pick([FM.walnut,FM.oak,FM.dark,FM.pale]);
  const lines=['I’ve been nursing this coffee for three hours. It isn’t getting better.','The password for the wireless is “buy something”.','I’m writing a novel. It’s about a man writing a novel in a café.',
    'They do a cake here so dense it has its own weather.','Don’t sit by the window. That’s Gerald’s window.','Decaf? On this island? Bold.'];
  const menu=VL.menu(c.name||'Café','Coffee strong enough to stand a spoon in. The spoon is extra.',[
    VL.food('Flat white',4,10,'Your hands stop shaking. Then start again, faster.'),VL.food('Pot of tea',3,8,'Proper tea. The bag stays in.'),
    VL.food('Almond croissant',5,20,'Flaky. You are now thirty percent crumbs.'),VL.food('Toasted sandwich',8,35,'Cheese at the temperature of the sun'),
    VL.food('Quadruple espresso',7,15,'You can hear colours',{spice:45,d:'+15 health, and you sprint faster for a while'})]);
  // the counter runs across the back with room to work behind it; the gap at one end is the staff's way through
  const side=P.door?P.door.side:c.chance(.5)?'left':'right',zs=F.z0+(P.back!==null?WALL_T/2:0),gap=1.05,len=min(W-gap-.2,4.6),x0=side==='left'?F.x1-.1-len:F.x0+.1,cz=zs+1.35+.3;
  const glass=len>=2.6?1.2:0,counter=c.tryPut('counter',x0+(len-glass)/2+(side==='left'?glass:0),cz,0,{w:len-glass,d:.6,till:1,col:wood,top:FM.marble});
  const cakes=glass?c.tryPut('glasscounter',side==='left'?x0+glass/2:x0+len-glass/2,cz,0,{w:glass,d:.6,goods:'cakes',empty:!open&&!early,off:!open&&!early&&!late}):null;
  // behind it: a work counter with the coffee machine, and the menu chalked up above
  const back=c.tryPut('counter',x0+len/2,zs+.25,0,{w:min(len,3),d:.45,h:.92,col:wood,top:FM.granite,stuff:1}); let board=null;
  if(back){ const [mx,mz]=c.at(back,-.4,0); c.put('coffee',mx,mz,0,{y:.92}); board=VL.above(c,back,'board',1.55,{w:min(2.2,back.o.w),h:.75,kind:'black'}); }
  // things to look at from the customers’ side of the counter
  if(cakes) VL.lookAt(c,cakes,open||early?'Look at the cakes':'Look in the cake counter',open||early?FOOD.SAY.cafeCakes:FOOD.SAY.cafeCakesShut,{d:.5});
  // (the chalkboard is read from the end of the counter away from where you watch the coffee machine)
  const front=counter||cakes; if(front&&board){ const [bx,bz]=c.at(front,(front===counter?(side==='left'?-1:1):1)*min(.6,front.o.w/2-.2),.55); VL.look(c,bx,bz,'Read the chalkboard',open?FOOD.SAY.cafeBoard:FOOD.SAY.cafeBoardShut,{it:board,r:1.2}); }
  if(counter&&back){ const [ox,oz]=c.at(counter,(side==='left'?1:-1)*(counter.o.w/2-.35),.55); VL.look(c,ox,oz,open?'Watch the coffee machine':'Look at the coffee machine',open?FOOD.SAY.cafeMachine:FOOD.SAY.cafeMachineShut,{it:back,r:1.0}); }
  const barista={role:'Barista',dress:'food_barista'};
  if(open){ const b=VL.behind(c,front,{...barista,menu,verb:'Order from'}); if(!b&&counter) VL.on(c,counter,'Order',{menu}); }
  else if(early) VL.behind(c,front,{...barista,pose:'work',lines:FOOD.SAY.cafeEarly});
  // tables between the counter and the street; a ledge with stools down one wall when the unit is narrow
  const area=[F.x0+.3,cz+.3+1.1,F.x1-.3,F.z1-1.0],sets=[];
  if(W>=4.6) sets.push(...c.tables(P.front,{area,round:true,n:2,w:.7,chair:'cafechair',sx:1.75,sz:1.75}));
  else { const s=side==='left'?'left':'right',ledge=c.fit('counter',P.front,s,.35,{w:min(2.6,area[3]-area[1]),d:.32,h:1.05,col:wood,top:wood}); if(ledge){ for(let i=0;i<3;i++){ const [x,z]=c.at(ledge,(i-1)*.75,.55); const st=c.tryPut('barstool',x,z,ledge.yaw+PI,{into:ledge}); if(st) sets.push(st); } } }
  if(open){ c.fill(sets,.55,{role:'Customer',lines,dress:'food_civvy'});
    if(counter){ const [qx,qz]=c.at(counter,c.rr(-.5,.5),1.0); if(c.canStand(qx,qz)) c.npc({role:'Customer',dress:'food_civvy',x:qx,z:qz,yaw:counter.yaw+PI,lines:['I’m just deciding. I’ve been deciding since Tuesday.','After you. No, after you. This could take all day.','Is the flat white flatter than the other white? I’ve never known.','I’ll have what she’s having. She’s having a crisis.']}); } }
  else if(late){ const t=sets.find(q=>q&&q.table); const ch=t&&t.chairs.find(Boolean);
    if(ch){ c.sit(ch,0,{role:'Owner',dress:'food_barista',lines:FOOD.SAY.cafeBooks}); FOOD.paperwork(c,t.table); }
    else if(front) VL.behind(c,front,{role:'Owner',dress:'food_barista',pose:'work',lines:FOOD.SAY.cafeBooks}); }
  VL.seats(c,sets,.8);
  FOOD.decor(c,P.front,{n:c.ri(1,3)});
  // the kitchen and the loo
  if(P.back!==null){ VL.kitchen(c,P.back,{table:false}); VL.store(c,P.back,{goods:'jars',crates:1,max:2}); if((open||early)&&c.chance(.6)) VL.standers(c,P.back,1,{role:'Cook',dress:'cook',pose:'work',lines:['Out. Unless you can pipe meringue.','The oven runs hot. So do I. Mind your elbows.','The scones are resting. Do not disturb the scones.','I bake at dawn. I have not seen a sunset since 2009.']}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the rest of the island's eating and drinking
// Shared by the recipes below: FOOD.* helpers and lines, FURN.food_* pieces, PEDLOOK.food_* outfits.
const FOOD={};
// VL.decor's plant, the same draw of the dice, but a big plant's leaves spread well past its pot: stood in tight to a corner they
// come through the wall into the next room (or out through the shop window), so it stands far enough out that they stay inside
FOOD.bigPlant=(c,room,order=['bl','br','fl','fr'],o={})=>{ const r=c.R(room),g=.62; for(const k of order){ const b=k.includes('b'),l=k.includes('l'),it=c.tryPut('bigplant',l?r.x0+g:r.x1-g,b?r.z0+g:r.z1-g,0,o); if(it) return it; } return null; };
FOOD.decor=(c,room,o={})=>{ VL.decor(c,room,{...o,plant:false}); if(o.plant!==false&&c.chance(o.plantP??.6)) return c.chance(.5)?VL.corners(c,'plant',room):FOOD.bigPlant(c,room,undefined,{keep:true}); return null; };
FOOD.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+3)%list.length];          // the same pick on every visit and floor
FOOD.col=v=>typeof v==='string'?(WALLS[v]??0xe9e1d2):v;
// a ceiling-light grid for a w x d room: about one every sp metres, at most cap each way (every lamp costs light-baking time)
FOOD.lgrid=(w,d,sp=3.1,cap=3)=>[clamp(round(w/sp),1,cap),clamp(round(d/sp),1,cap)];
// keep a box of floor free while other things go down (c.drop it afterwards)
// (it claims the floor from other pieces but is no obstacle to the walking checks; nothing is drawn once it is dropped)
FOOD.hold=(c,x,z,hx,hz)=>c.put('crate',x,z,0,{w:hx*2,d:hz*2,nocol:true});
// a seat taken by someone with their own way of sitting (fn changes the sitting pose: a pint raised, a head on the table)
FOOD.sitAs=(c,it,i,o,fn)=>{ const s=it&&it.seats[i]; if(!s||(it.taken&&it.taken.has(i))) return null; const h=s[3]??.46; return c.sit(it,i,{...o,pose:'lie',dy:h-.46,poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.4; fn(P,q); }}); };
FOOD.drink=(P,q)=>{ const t=GAME.t*.55+q.off*7,u=max(0,sin(t))**6; P.ra=-.75-1.05*u; P.rf=-1.35-.4*u; P.hx=.02-.25*u; };
FOOD.slump=(P,q)=>{ P.tx=.62; P.hx=.55; P.la=P.ra=-1.25; P.lf=P.rf=-1.6; P.hyw=.35*sin(q.off*9); P.hy+=.004*sin(GAME.t*1.1+q.off); };
// a table with its chairs, only where its floor is free (o as for ctx.tableSet; the box is worked out from the chairs)
FOOD.tset=(c,x,z,o)=>{ const rd=!!o.round,w=o.w||(rd?.84:1.2),d=o.d||(rd?.84:.8),n=o.n??(rd?3:4); let hx,hz;
  if(rd){ const r=w/2+.56; if(n===2){ const sx=abs(sin(o.a0||0))>.5; hx=sx?r:w/2+.06; hz=sx?w/2+.06:r; } else hx=hz=r; }
  else { hx=n>4?w/2+.6:w/2+.06; hz=n===1?d/2+.06:d/2+.56; }
  if(!c.fitsBox(x,z,hx,hz,o.yaw||0)) return null; return c.tableSet(x,z,o); };
// fill a stretch [xa..xb] x [za..zb] with tables: columns of fours where it is wide enough, else a column of twos;
// o: {four, two: tableSet options, step4, step2, fill2: where the grid's own table will not go, a table for two
// (either way round) anywhere inside that table's share of the floor}
FOOD.zone=(c,xa,xb,za,zb,o)=>{ const w=xb-xa,out=[]; if(w<.92||zb-za<1.3) return out; const big=w>=(o.need4??2.2)&&o.four,cols=big?max(1,floor(w/(o.need4??2.2))):1,step=big?(o.step4??2.3):(o.step2??2.0),rows=max(1,floor((zb-za+.2)/step));
  const one=(x,z,t,k=1,lim=.3)=>{ for(const [a,b] of FOOD.NUDGE) if(abs(a)<=lim&&(k||!a)){ const s=FOOD.tset(c,x+a*k,z+b,t); if(s) return s; } return null; },lim=big&&cols===1?max(.3,w/2-.9):.3,ch=(zb-za)/rows/2;
  for(let i=0;i<cols;i++){ const x=big?xa+w*(i+.5)/cols:(o.wall==='right'?xb-.52:o.wall==='left'?xa+.52:(xa+xb)/2),cx0=big?xa+w*i/cols:xa,cx1=big?xa+w*(i+1)/cols:xb;
    for(let j=0;j<rows;j++){ const z=zb-(zb-za)*(j+.5)/rows; let s=one(x,z,big?o.four:o.two,big?1:0,lim);
      if(!s&&o.fill2&&o.two) s=FOOD.cell(c,x,z,cx0,cx1,z-ch,z+ch,o.two);
      if(s) out.push(s); } } return out; };
// a table for two near x,z kept inside the box [xa..xb] x [za..zb], tried both ways round
FOOD.cell=(c,x,z,xa,xb,za,zb,t)=>{ const hx=(t.w||1.2)/2+.06,hz=(t.d||.8)/2+.56,O=[0,-.3,.3,-.6,.6,-.9,.9];
  for(const yw of [0,PI/2]){ const ex=yw?hz:hx,ez=yw?hx:hz; for(const dz of O){ const Z=z+dz; if(Z-ez<za-.1||Z+ez>zb+.1) continue; for(const dx of O){ const X=x+dx; if(X-ex<xa-.1||X+ex>xb+.1) continue; const s=FOOD.tset(c,X,Z,{...t,yaw:yw}); if(s) return s; } } } return null; };
FOOD.NUDGE=[[0,0],[0,-.35],[.3,0],[-.3,0],[0,.35],[.3,-.35],[-.3,-.35],[.5,0],[-.5,0],[.5,-.35],[-.5,-.35],[.7,0],[-.7,0]];          // (beyond .3 only for a lone column with room to slide)
// a candle in a glass on a table that has no candle of its own (lit: no light of its own, only the flame)
FOOD.candle=(c,t)=>{ if(!t) return; const h=t.kind==='roundtable'?.756:(t.o.h||.76)+.006; c.build(m=>{ m.cyl(t.x,h,t.z,.036,.03,.075,8,fc(0xb8ccc8,'GLOSS',{a:.7}),false); m.cyl(t.x,h,t.z,.024,.024,.06,6,FM.cream); m.box(t.x,h+.068,t.z,.007,.02,.007,{c:[1,.7,.3],m:MAT.GLOW,p:80},0,63); }); };
// the books spread over a table: a ledger, receipts, a calculator, a cold cup of tea
FOOD.paperwork=(c,t)=>{ if(!t) return; const h=t.kind==='roundtable'?.756:(t.o.h||.76)+.006; c.build(m=>{ m.box(t.x-.08,h,t.z,.16,.02,.11,fc(0x6a2a28),.2,63); m.box(t.x-.08,h+.02,t.z,.15,.004,.1,FM.paper,.2,16);
  for(let i=0;i<4;i++) m.box(t.x+.12+i*.03,h+i*.003,t.z-.08+i*.05,.05,.002,.08,FM.paper,i*.5,16); m.box(t.x+.14,h,t.z+.14,.04,.012,.06,FM.dgrey,.1,63); m.cyl(t.x-.2,h,t.z+.16,.04,.035,.08,8,FM.white); }); };
// someone standing at the side of a table facing it (a waiter taking an order); null when there is no room
FOOD.atTable=(c,set,o)=>{ const t=set&&set.table; if(!t) return null; for(const [dx,dz] of [[.9,0],[-.9,0],[0,1.0],[0,-1.0],[.75,.75],[-.75,.75]]){ const x=t.x+dx,z=t.z+dz; if(c.roomAt(x,z)&&c.canStand(x,z,.26)) return c.npc({pose:'stand',...o,x,z,yaw:atan2(t.x-x,t.z-z)}); } return null; };
// plates, cutlery and glasses laid at each chair of a table set; flowers by day, a candle (lit) in the evening
FOOD.places=(c,set,o={})=>{ const t=set&&set.table; if(!t) return; const rd=t.kind==='roundtable',h=rd?.756:(t.o.h||.76)+.006,R0=rd?(t.o.r||.42)*.64:min(t.o.w||1.2,t.o.d||.8)*.34;
  c.build(m=>{ for(const ch of set.chairs){ const dx=ch.x-t.x,dz=ch.z-t.z,L=hypot(dx,dz)||1,ux=dx/L,uz=dz/L,px=t.x+ux*R0,pz=t.z+uz*R0,yw=atan2(ux,uz),sx=-uz,sz=ux;
      m.cyl(px,h,pz,.1,.11,.012,10,FM.porcelain); for(const s of [-1,1]) m.box(px+sx*s*.14,h,pz+sz*s*.14,.008,.004,.075,FM.chrome,yw,16);
      if(o.glass!==false){ const gx=px-ux*.13-sx*.12,gz=pz-uz*.13-sz*.12; m.cyl(gx,h,gz,.028,.028,.005,6,FM.glass); m.tube([gx,h,gz],[gx,h+.09,gz],.005,3,FM.glass); m.cyl(gx,h+.09,gz,.018,.034,.06,6,fc(0xd8e4e4,'GLOSS',{a:.8}),false); } } });
  if(o.flowers&&!(rd&&t.o.candle)) c.put('flowers',t.x,t.z,0,{y:h}); };
// a chequered cloth over a table (the cloth itself comes from tableSet's cloth colour)
FOOD.checks=(c,set,ink=0xf4f2ec)=>{ const t=set&&set.table; if(!t||t.kind!=='table') return; const w=(t.o.w||1.2)+.04,d=(t.o.d||.8)+.04,h=(t.o.h||.76)+.008,n=max(3,round(w/.16)),k=max(3,round(d/.16)),C=fc(ink);
  c.build(m=>{ for(let i=0;i<n;i++) for(let j=0;j<k;j++){ if((i+j)%2) continue; const lx=-w/2+w*(i+.5)/n,lz=-d/2+d*(j+.5)/k,[x,z]=c.at(t,lx,lz); m.box(x,h,z,w/n/2,.001,d/k/2,C,t.yaw,16); } }); };
// a sign hung over a doorway in a wall: on room's `side` above x (or z)
FOOD.sign=(c,room,side,u,text,o={})=>{ const r=c.R(room),t=side==='back'||side==='front'?VL.tOf(c,room,side,u,side==='back'?r.z0:r.z1):VL.tOf(c,room,side,side==='left'?r.x0:r.x1,u); return c.hang('sign',room,side,t,min(2.2,c.H-.4),{w:o.w||.5,h:.14,col:o.col||0x23304a,ink:o.ink||0xf4efe6}); };
// the board you read: hung on the first wall where its reading spot is free to stand on
FOOD.near=(c,it)=>[.5,.85,1.2].some(d=>{ const [x,z]=VL.front(c,it,d); return c.canWalk(x,z,.2); });          // can you stand somewhere in front of it? (a doorway's floor will do)
FOOD.hangAt=(c,room,sides,ts,y,kind,o={})=>{ for(const s of sides) for(const t of ts){ const it=c.hang(kind,room,s,t,y,o); if(!it) continue; if(FOOD.near(c,it)) return it; c.drop(it); } return null; };
FOOD.board=(c,room,sides,ts,y,o,label,lines,who='')=>{ const it=FOOD.hangAt(c,room,sides,ts,y,o.kind==='neon'?'neon':o.piece||'board',o); if(it) VL.look(c,...VL.front(c,it,.5),label,lines,{it,who,r:1.45}); return it; };
// a framed thing on a wall above the furniture, read from wherever you can get near it
FOOD.frame=(c,room,sides,ts,y,o,label,lines)=>FOOD.board(c,room,sides,ts,y,{piece:'picture',...o},label,lines);
// the same, where the floor you read it from is clear of every chair (a diner at the next chair would be nearer than the board
// and win the E): the board on the first wall that gives that, else wherever FOOD.board can put it
FOOD.boardAway=(c,room,sides,ts,y,o,label,lines,chairs,gap=1.0)=>{ const kind=o.kind==='neon'?'neon':o.piece||'board'; let best=null;
  const spot=it=>{ for(const d of [.5,.7,.9]){ const [x,z]=VL.front(c,it,d); if(c.canWalk(x,z,.22)) return [x,z]; } return null; },clear=p=>min(9,...chairs.map(ch=>hypot(ch.x-p[0],ch.z-p[1])));
  for(const s of sides) for(const t of ts){ const it=c.hang(kind,room,s,t,y,o); if(!it) continue; const sp=spot(it),cl=sp?clear(sp):-1;
    if(cl>=gap){ VL.look(c,sp[0],sp[1],label,lines,{it,r:1.45}); return it; } if(sp&&(!best||cl>best.cl)) best={s,t,cl}; c.drop(it); }
  // nowhere quite clear: the wall that leaves the most room between the reader and the nearest chair
  const it=best?c.hang(kind,room,best.s,best.t,y,o):null,sp=it&&spot(it); if(sp){ VL.look(c,sp[0],sp[1],label,lines,{it,r:1.45}); return it; } if(it) c.drop(it);
  return FOOD.board(c,room,sides,ts,y,o,label,lines); };
// an open pass between a kitchen and the room in front of it: a steel counter along the shared wall with the staff's way
// through at one end (o.gapAt 'left'|'right'), the wall above it cut back to a bulkhead with heat lamps, plates waiting.
FOOD.pass=(c,kit,din,o={})=>{ const K=c.R(kit),Dn=c.R(din),zl=K.z1,a=max(K.x0,Dn.x0),b=min(K.x1,Dn.x1),gap=o.gap??1.05,gl=o.gapAt==='left',xa=gl?a+gap:a+.1,xb=gl?b-.1:b-gap,w=xb-xa;
  c.open(kit,din,{pass:gap-.12,at:gl?a+gap/2:b-gap/2}); if(w<.9) return null;
  const it=c.tryPut('counter',(xa+xb)/2,zl+.08,0,{w,d:.6,h:1.04,col:o.col||FM.steel,top:o.top||FM.steel,panels:false,stuff:false}); if(!it) return null;
  it.hold=FOOD.hold(c,gl?a+gap/2+.1:b-gap/2-.1,zl+.75,gap/2+.2,.7);                // the floor in front of the staff's way through: drop it when the room is furnished
  const H=c.H,wc={c:hex(FOOD.col(o.wall??'plaster'))},y0=min(2.3,H-.35);
  c.build(m=>{ m.box((a+b)/2,y0,zl,(b-a)/2,H-y0,WALL_T/2,wc,0,63); m.box((a+b)/2,y0-.04,zl,(b-a)/2+.01,.04,WALL_T/2+.01,fc(0xe7e0d2),0,63);
    m.box((xa+xb)/2,1.62,zl+.06,w/2-.05,.025,.17,FM.steel,0,63); for(const s of [-1,1]) m.tube([(xa+xb)/2+s*(w/2-.12),1.05,zl+.06],[(xa+xb)/2+s*(w/2-.12),1.62,zl+.06],.015,4,FM.steel);
    for(let x=xa+.3;x<xb-.2;x+=.55){ m.box(x,1.66,zl+.06,.1,.05,.08,FM.dgrey); m.box(x,1.655,zl+.06,.08,.004,.06,o.on===false?FM.dgrey:{c:[1,.32,.12],m:MAT.GLOW,p:60},0,32); }
    if(o.plates!==false&&o.on!==false) for(let x=xa+.35;x<xb-.3;x+=.62){ m.cyl(x,1.04,zl+.08,.12,.13,.014,10,FM.porcelain); m.blob(x,1.07,zl+.08,.06,.025,.05,fc(o.food||0xc98b5a),floor(x*9),.3,0); }
    for(let x=xa+.2;x<xb-.1;x+=.24) m.box(x,y0-.2,zl+WALL_T/2+.005,.04,.075,.002,FM.paper,(x*13%2-1)*.08,1); });
  if(o.on!==false) c.lamp((xa+xb)/2,zl+.1,1.5,{k:.5,col:[1,.5,.3],r:1.6,room:din}); return it; };
// a loo's fittings (VL.wc), with another go at the basin where VL.wc's few places along the walls all missed (a painted
// door on the street side, the swing of the loo's own door): more places, then the toilet moved into a corner to make
// room; and the one use to match what it got
FOOD.wc=(c,room,lines)=>{ const g=VL.wc(c,room,{lines:false}),TS=[.62,.38,.58,.42,.66,.34,.7,.3,.75,.25,.8,.2,.92,.08],bas=()=>VL.wall(c,'basin',room,['left','right','front','back'],{},TS);
  if(g.toilet&&!g.basin){ let b=bas();
    if(!b){ const t0=g.toilet,keep=[t0.x,t0.z,t0.yaw,t0.o]; c.drop(t0); g.toilet=null;
      for(const s of ['back','left','right']){ for(const t of [.8,.2,.75,.25]){ const t1=c.fit('toilet',room,s,t,{}); if(!t1) continue; b=bas(); if(b){ g.toilet=t1; break; } c.drop(t1); } if(b) break; }
      if(!g.toilet) g.toilet=c.put('toilet',keep[0],keep[1],keep[2],keep[3]); }
    if(b){ g.basin=b; VL.above(c,b,'mirror',1.15,{w:.5,h:.6}); } }
  if(g.basin) VL.lookAt(c,g.basin,'Wash your hands',lines||VL.SAY.wc); else if(g.toilet) VL.lookAt(c,g.toilet,'Look around',FOOD.SAY.loo); return g; };
// one or two loos side by side across [x0..x1] x [z0..z1], each with a door onto the room in front of them (din) and a
// sign over it. o: {n, signs, floor, wall, lines}. Returns the ids.
FOOD.loos=(c,x0,z0,x1,z1,din,o={})=>{ const n=o.n??(x1-x0>=2.7?2:1),w=(x1-x0)/n,out=[],S=o.signs||(n>1?['LADIES','GENTS']:['TOILET']);
  for(let i=0;i<n;i++){ const a=x0+i*w,id=c.room(a,z0,a+w,z1,{name:'WC',floor:o.floor||'tile',wall:o.wall||'white',light:{kind:'bulb',col:'soft',k:o.k??1.1,n:[1,1]}}); c.link(id,din,{door:o.door??true,w:.8,at:a+w/2}); out.push(id); }
  for(let i=0;i<n;i++){ FOOD.wc(c,out[i],o.lines); FOOD.sign(c,din,'back',x0+(i+.5)*w,S[i],{col:o.signCol}); }
  return out; };
// the business end of a kitchen: a range and units along the back wall, the fridge and shelves on a side wall, a steel
// prep table when deep enough, and the cooks. o: {range: width, cooks, lines, dress, prep: false, units: false}
FOOD.kitchen=(c,kit,o={})=>{ const K=c.R(kit),kw=K.x1-K.x0,kd=K.z1-K.z0,out={},hold=o.front?FOOD.hold(c,(K.x0+K.x1)/2,K.z1-o.front/2,kw/2,o.front/2):null,rw=o.range||(kw>=4.4?1.6:1.2);
  out.range=VL.wall(c,o.rangeKind||'range',kit,['back'],{w:rw},[.3,.7,.5,.15,.85])||VL.wall(c,o.rangeKind||'range',kit,['left','right'],{w:rw},[.5,.3,.7]);
  const uw=min(2.4,round((kw-(out.range?1.9:.6))*5)/5); out.units=null;
  if(o.units!==false) for(const w of uw>1.6?[uw,1.2]:uw>=1?[uw]:[1.2]){ out.units=VL.wall(c,'kitchen',kit,['back','left','right'],{w,sink:-w/2+.4,upper:true,h:2.2,stuff:true},[.75,.25,.5,.9,.1]); if(out.units) break; }
  out.fridge=VL.wall(c,'fridge',kit,['left','right','back'],{col:FM.steel},[.15,.85,.5,.3,.7]);
  if(o.shelf!==false&&kd>=2.6) out.shelf=VL.wall(c,'shelf',kit,['left','right'],{w:min(1.6,kd-1.3),d:.42,h:min(2,c.H-.4),goods:o.goods||'jars',col:FM.steel},[.5,.25,.75]);
  if(o.prep!==false&&kd>=3.9&&kw>=3.2&&out.range&&VL.sideOf(out.range)==='back'){ const z=out.range.z+.43+.85+.38; out.prep=c.tryPut('counter',K.x0+kw/2,z,PI,{w:min(2,kw-1.8),d:.7,h:.92,col:FM.steel,top:FM.steel,panels:false,stuff:true}); }
  if(!out.units&&!out.prep&&o.prep!==false){ out.prep=VL.mid(c,'counter',kit,0,{w:min(1.6,kw-1.6),d:.7,h:.92,col:FM.steel,top:FM.steel,panels:false,stuff:true,dz:o.front?-o.front/2:0});
    // (else a steel table end on wherever the floor allows: a kitchen walled in by windows)
    const P={w:min(1.2,kd-1.3),d:.62,h:.92,col:FM.steel,top:FM.steel,panels:false,stuff:true,keep:true},cz=(K.z0+K.z1)/2-(o.front?o.front/2:0);
    if(kd>=2.4) for(const [x,yw] of [[K.x1-.61,-PI/2],[K.x0+.61,PI/2],[(K.x0+K.x1)/2,-PI/2],[(K.x0+K.x1)/2,PI/2]]){ for(const dz of [-.4,-.2,0,.2,-.6]){ out.prep=c.tryPut('counter',x,cz+dz,yw,P); if(out.prep) break; } if(out.prep) break; } }
  if(hold) c.drop(hold); const cooks=[]; if(o.cooks!==0&&out.range){ const [x,z]=c.at(out.range,0,.43+.42); if(c.canStand(x,z)) cooks.push(c.npc({x,z,yaw:out.range.yaw+PI,role:o.role||'Cook',dress:o.dress||'cook',pose:'work',lines:o.lines})); }
  if((o.cooks??2)>1&&out.units){ const [x,z]=c.at(out.units,-out.units.o.w/2+.4,.31+.42); if(c.canStand(x,z)) cooks.push(c.npc({x,z,yaw:out.units.yaw+PI,role:o.role2||'Kitchen porter',dress:'cook',pose:'work',lines:o.lines2||FOOD.SAY.porter})); }
  out.cooks=cooks; return out; };

FOOD.SAY={
  porter:['I wash the pans. The pans come back. It’s a cycle.','Mind the floor. It’s either wet or about to be.','Chef says I’m the backbone of this kitchen. Then he shouts at the backbone.','Ten years at this sink. I’ve seen every pan there is. Some twice.'],
  shut:['We’re shut. Come back when the lights are on and so are we.','Closed, I’m afraid. Even the kettle’s gone home.','We’re not open. I’m only here because I forgot my keys. Inside. Where I am.'],
  loo:['A cistern with a chain, a cracked tile, a calendar from a year nobody liked. It does the job.','No basin. A sign asks you to wash your hands. It does not say where.','Somebody has written a phone number on the wall. Somebody else has corrected it.'],
};

// ---------------------------------------------------------------- what the staff wear (the shared 'vest' is a high-visibility one, so none here)
Object.assign(PEDLOOK,{
  // floor and bar staff wear a waistcoat ('waist', in acc) over a pale shirt; the diner's waitress a uniform dress and a white apron
  food_waiter:()=>makeLook({top:0xf4f2ec,bot:0x1c1c1e,shoe:0x111111,acc:pick([0x1c1c1e,0x2a2f3a,0x3a2a24],R),wear:['trouser','waist','sleeve',R()<.5?'hairS':'bun']}),
  food_waitress:()=>{ const d=pick([0x9fd0c4,0xf2b8c0,0xf4e2a0],R); return makeLook({top:d,bot:d,shoe:0xf4f2ec,acc:0xf4f2ec,wear:['skirt','waist',R()<.6?'bun':'hairL']}); },
  food_baker:()=>makeLook({top:0xf6f4ee,bot:pick([0xdcd8cf,0x4a4c4d],R),shoe:0x2a2a2a,acc:0xf6f4ee,wear:['trouser','cap']}),
  food_pizzaiolo:()=>makeLook({top:0xf6f4ee,bot:0x2b2b2d,shoe:0x111111,acc:0xb02a1a,wear:['trouser','cap']}),
  food_barman:()=>makeLook({top:pick([0xf2efe6,0xdfe8ee,0xe9dcc2],R),bot:0x1f1f22,shoe:0x15130f,acc:pick([0x3a2a20,0x2a3a2e,0x5a1f1f],R),wear:['trouser','waist',R()<.5?'sleeve':'trouser',R()<.5?'hairS':'bun']}),
  // the landlord (or the innkeeper) a coloured shirt and a tweedy waistcoat, so as not to pass for the barman; the landlady her own
  food_landlord:()=>makeLook({top:pick([0x8a3f2a,0x5d6b4a,0x3f5d7a,0x7a6a5a],R),bot:pick([0x3a3f46,0x4a4136],R),shoe:0x15130f,acc:pick([0x4a3b2c,0x3b4636,0x2f2f33,0x5a3a2a],R),wear:['trouser','waist',R()<.6?'sleeve':'trouser',R()<.75?'hairS':'trouser'],s:rr(1.0,1.07,R)}),
  food_landlady:()=>makeLook({top:pick([0xefe7dc,0xe3d0d6,0xdbe3e8,0x9c3b4a],R),bot:pick([0x3a3f46,0x4a4136,0x2b2b2d],R),shoe:0x15130f,acc:pick([0x5a2f3a,0x2f3a4a,0x3b4636,0x4a3b2c],R),wear:[R()<.55?'skirt':'trouser','waist',R()<.5?'sleeve':'waist',R()<.5?'hairL':'bun'],s:rr(.96,1.03,R)}),
  food_sunday:()=>makeLook({skin:0xc99a72,hair:0xd8d4cc,top:0xa8201a,bot:0x1f1f22,shoe:0x15130f,acc:0x1f1f22,wear:['trouser','sleeve','bun'],s:.9}),
  food_barista:()=>makeLook({top:pick([0x2b2b2d,0xf2efe6,0x3d4d6a,0x6d7f4a],R),bot:pick([0x2e3440,0x1f1f22,0x4a4136],R),shoe:0x15130f,acc:pick([0x6b4a35,0x2f4a3a,0x3a2a24],R),wear:[R()<.6?'trouser':'skirt','waist',R()<.5?'bun':'hairS']}),
  food_noodler:()=>makeLook({top:0xf4f2ec,bot:0x2b2b2d,shoe:0x111111,acc:pick([0x1c1c1e,0xa8201a],R),wear:['trouser','waist',R()<.7?'cap':'hairS']}),
  // customers: the town's own clothes, but a coat in a sober colour (a mustard or orange one reads as a road crew's vest)
  food_civvy:()=>makeLook({acc:pick([0x2b2b2d,0x3d4d6a,0x4a4136,0x2f4a3a,0x5a4a6a,0x6b4a35,0x5a2f2a,0x8a7a63],R)}),
  // a dark suit, jacket and all (the shared 'suit' can come with a jacket in any colour, orange included); a chef in a white cap
  food_suit:()=>{ const s=pick([0x2f3640,0x3b3f46,0x4a3c34,0x26313d,0x1c1c1e],R); return makeLook({top:s,bot:0x2b3136,shoe:0x15130f,acc:s,wear:['trouser','jacket','sleeve',R()<.5?'hairS':'hairL']}); },
  food_chef:()=>makeLook({top:0xf4f2ec,bot:0x2b2b2b,shoe:0x111111,acc:0xf4f2ec,wear:['trouser','sleeve','cap']}),
});

// ---------------------------------------------------------------- the pieces only these places have
// a wine rack: a lattice of bottles lying on their sides
FURN.food_winerack={w:1.0,d:.36,h:2.0,front:.45,build(m,o,it,c){ const w=o.w||1.0,h=o.h||2.0,W=fc(o.col||FM.walnut),r=rg(c),nc=max(3,round((w-.06)/.13)),nr=max(5,round((h-.12)/.13)),cw=(w-.06)/nc,rh=(h-.12)/nr;
  m.box(0,0,-.165,w/2,h,.012,fc(mulc(W.c,.55))); for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,h,.17,W); m.box(0,h-.03,0,w/2,.03,.17,W,0,63); m.box(0,0,0,w/2,.06,.17,W);
  for(let i=1;i<nc;i++) m.box(-w/2+.03+i*cw,.06,.02,.006,h-.09,.15,W,0,1|4|8); for(let j=1;j<nr;j++) m.box(0,.06+j*rh,.02,w/2-.03,.006,.15,W,0,1|16);
  for(let i=0;i<nc;i++) for(let j=0;j<nr;j++){ if(r()<.14) continue; const x=-w/2+.03+cw*(i+.5),y=.06+rh*(j+.5)-.012,g=fc([0x1f3a2a,0x3a1420,0x2a2f1a,0x4a1a1a,0xc9c3a8,0x1f3a2a][floor(r()*6)],'GLOSS',{a:.7});
    m.tube([x,y,-.13],[x,y,.07],.037,5,g); m.tube([x,y,.07],[x,y,.15],.014,4,g); m.tube([x,y,.15],[x,y,.165],.016,4,fc(r()<.5?0x8a2a28:0xc9a24a)); } }};
// a domed wood-fired oven on a stone plinth, logs stacked underneath, the fire showing in its mouth
FURN.food_oven={w:1.6,d:1.6,h:2.0,front:.8,col:[[0,0,.78,.78,1.65]],build(m,o,it,c){ const B=fc(o.col||0xa8482c),S=fc(0x8d8378,'STONE'),H=c&&c.H||2.8,glow=o.off?fc(0x2a1a12):{c:[1,.42,.12],m:MAT.GLOW,p:70},emb=o.off?fc(0x3a2c24):{c:[1,.22,.05],m:MAT.GLOW,p:45},r=rg(c);
  m.box(0,0,0,.78,.92,.78,S); m.box(0,.08,.781,.52,.58,.003,fc(0x241a14),0,1); for(let i=0;i<9;i++){ const x=-.42+(i%5)*.21+(i>4?.1:0),y=.16+(i>4?.14:0); m.tube([x,y,.6],[x,y,.79],.065,6,fc(i%2?0x6b4630:0x8a6646)); }
  m.box(0,.92,0,.82,.08,.82,fc(0xcfc6b8),0,63); m.blob(0,1.0,-.05,.72,.64,.72,B,7,.03,1); m.box(0,1.0,.62,.38,.5,.13,fc(mulc(B.c,.82)));
  m.box(0,1.0,.752,.25,.33,.002,fc(0x170d08),0,1); m.box(0,1.0,.756,.22,.12,.002,glow,0,1); m.blob(0,1.03,.55,.2,.05,.1,emb,3,.3,0);
  for(let i=0;i<5;i++) m.box(-.3+i*.15,1.5,.755,.06,.025,.002,fc(0xd9c3a0),0,1); m.cyl(0,1.5,-.25,.1,.09,H-1.5,8,FM.steel,false);
  if(o.peel!==false){ m.tube([.7,0,.82],[.62,1.75,.82],.015,4,FM.pale); m.box(.62,1.7,.82,.13,.02,.18,FM.pale,0,63); } },light:o=>o.off?[]:[[0,.85,1.15,.9,[1,.5,.22],2.6]]};
// a diner booth: a table running out from the wall between two high-backed benches
FURN.food_booth={w:1.7,d:1.25,h:1.15,front:.5,seats:[[-.6,.3,PI/2,.46],[-.6,-.28,PI/2,.46],[.6,.3,-PI/2,.46],[.6,-.28,-PI/2,.46]],
  col:[[0,0,.36,.6,.78],[-.6,0,.25,.62,1.15],[.6,0,.25,.62,1.15]],build(m,o){ const U=fc(o.col||0xa8402c,'GLOSS',{a:.25}),T=fc(o.top||0xe9e4da,'GLOSS',{a:.3}),d=.62;
  m.box(0,.72,0,.36,.04,d-.04,T,0,63); m.box(0,.72,0,.37,.04,d-.03,FM.chrome,0,1|2|4|8); m.tube([0,0,.12],[0,.72,.12],.04,6,FM.chrome); m.cyl(0,0,.12,.2,.18,.02,10,FM.chrome);
  for(const s of [-1,1]){ const x=s*.6; m.box(x+s*.02,0,0,.23,.38,d,fc(mulc(U.c,.7))); m.box(x,.38,.02,.25,.09,d-.01,U); m.box(x+s*.19,.47,0,.07,.64,d,U); m.box(x+s*.19,1.11,0,.075,.03,d+.004,FM.chrome,0,63); } }};
// a fireplace: stone surround, a log fire, a mantelpiece, the chimney breast up to the ceiling
FURN.food_fireplace={w:1.5,d:.62,h:1.25,front:.5,col:[[0,-.06,.75,.25,1.25]],build(m,o,it,c){ const w=o.w||1.5,S=fc(o.col||0x8d8378,'STONE'),H=c&&c.H||2.8,glow={c:[1,.5,.15],m:MAT.GLOW,p:70},emb={c:[1,.25,.06],m:MAT.GLOW,p:40};
  for(const s of [-1,1]) m.box(s*(w/2-.16),0,-.08,.16,1.12,.23,S); m.box(0,.84,-.08,w/2-.32,.28,.23,S); m.box(0,0,-.27,w/2-.32,.84,.04,fc(0x1c1410));
  m.box(0,1.12,-.04,w/2+.07,.06,.28,FM.dark,0,63); m.box(0,1.18,-.17,w/2-.06,H-1.18,.14,fc(FOOD.col(o.wall??'cream'))); m.box(0,0,.17,w/2+.05,.04,.15,fc(0x3a3d3f),0,63);
  for(const a of [-1,1]) m.tube([a*.22,.08,-.12],[-a*.15,.16,.02],.05,6,fc(0x5a3a24)); m.box(0,.05,-.2,w/2-.4,.32,.002,glow,0,1); m.blob(0,.1,-.08,.25,.06,.12,emb,5,.3,0);
  for(let i=0;i<4;i++){ const x=-.18+i*.12; m.tri([x-.06,.1,-.06],[x+.06,.1,-.06],[x,.3+(i%2)*.12,-.08],glow); }
  m.cyl(-w/2+.3,1.18,0,.03,.03,.16,8,FM.cream); m.cyl(w/2-.3,1.18,0,.03,.03,.16,8,FM.cream); m.box(0,1.18,-.02,.1,.2,.05,FM.walnut); m.box(0,1.26,.031,.06,.06,.002,FM.white,0,1);
  m.tube([w/2+.05,0,.15],[w/2+.05,.6,.12],.012,4,FM.iron); },light:o=>[[0,.4,.5,.8,[1,.55,.25],2.4]]};
// a baker's rack on castors: trays of dough proving, or loaves cooling
FURN.food_rack={w:.62,d:.72,h:1.75,build(m,o,it,c){ const r=rg(c),k=o.kind||'dough'; for(const a of [-1,1]) for(const b of [-1,1]){ m.box(a*.29,.08,b*.34,.012,1.65,.012,FM.steel,0,15); m.cyl(a*.29,0,b*.34,.035,.035,.08,6,FM.black); }
  for(let i=0;i<7;i++){ const y=.2+i*.215; m.box(0,y,0,.28,.012,.34,fc(0x9a8a6a,'GLOSS',{a:.2}),0,63); if(r()<.14) continue;
    if(k==='bread') for(let j=0;j<3;j++) m.blob(-.18+j*.18,y+.05,0,.075,.045,.25,fc(r()<.5?0xc8843a:0xa86a2a),j+i*3,.12,0);
    else for(let j=0;j<6;j++) m.blob(-.17+(j%3)*.17,y+.036,j<3?-.13:.13,.07,.035,.07,fc(k==='dough'?0xf0e4cc:0xd9a65e),j+i*7,.1,0); } }};
// flour sacks on a pallet
FURN.food_sacks={w:.95,d:.75,h:.72,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.47,.11,.37,FM.pine); [[-.22,.11],[.22,.11],[0,.38]].forEach(([x,y],i)=>{ m.blob(x,y+.13,0,.23,.14,.33,fc([0xeae3d3,0xe2d6bd,0xd9cdb0][floor(r()*3)]),i+3,.07,1); m.box(x,y+.12,.3,.1,.08,.004,fc(0x8a3f2a),0,1); }); }};
// a dough mixer: the bowl, the column, the head over it
FURN.food_mixer={w:.7,d:.8,h:1.4,front:.5,build(m){ const C=fc(0x5d7a6a,'GLOSS',{a:.3}); m.box(0,0,0,.33,.12,.38,C); m.box(0,.12,-.27,.2,1.12,.11,C); m.box(0,1.08,-.12,.22,.24,.3,C); m.cyl(0,.12,.08,.26,.29,.44,14,FM.steel,false); m.cyl(0,.14,.08,.25,.25,.34,14,fc(0xf0e4cc)); m.tube([0,1.08,.1],[0,.44,.08],.025,6,FM.chrome); }};
// a deck oven: three baking chambers behind glowing glass doors
FURN.food_deck={w:1.8,d:1.1,h:1.9,front:.9,build(m,o){ const w=o.w||1.8,S=FM.steel,B=fc(0x2a2c2e); m.box(0,0,0,w/2,.3,.55,S);
  for(let i=0;i<3;i++){ const y=.3+i*.5; m.box(0,y,0,w/2,.48,.55,S); m.box(0,y+.07,.551,w/2-.12,.32,.004,B,0,1); m.box(0,y+.12,.556,w/2-.3,.18,.002,o.off?fc(0x1c1c1e):{c:[1,.55,.2],m:MAT.GLOW,p:30},0,1); m.box(0,y+.36,.57,w/2-.2,.02,.02,FM.chrome,0,63); m.box(w/2-.07,y+.12,.553,.03,.22,.004,{c:[.3,1,.5],m:MAT.SCREEN,s:3,q:1},0,1); }
  m.box(0,1.8,0,w/2,.1,.55,S,0,63); },light:o=>o.off?[]:[[0,.8,1.1,.5,[1,.55,.25],2]]};
// a pizza bench: steel under a marble top, dough balls in a tray, the sauce, the cheese, the toppings, a base half made
FURN.food_dough={w:1.8,d:.7,h:.92,front:.75,build(m,o,it,c){ const w=o.w||1.8; m.box(0,0,0,w/2,.88,.34,FM.steel); m.box(0,.88,0,w/2+.02,.04,.36,FM.marble,0,63);
  m.box(-w/2+.36,.92,-.06,.3,.035,.22,fc(0x9aa4a8)); if(!o.off) for(let i=0;i<6;i++) m.blob(-w/2+.17+(i%3)*.19,.97,-.15+floor(i/3)*.18,.075,.045,.075,fc(0xf0e4cc),i,.08,0);
  [[0xb02a1a,-.02],[0xf2e6c0,.24],[0x4a7a2a,.46],[0x8a2a2a,.62]].forEach(([k,x])=>{ m.cyl(x,.92,-.22,.09,.09,.1,10,FM.steel); m.cyl(x,1.0,-.22,.088,.088,.012,10,o.off?FM.steel:fc(k)); });          // (o.off: put away for the night, the tubs lidded)
  if(!o.off){ m.cyl(.28,.92,.1,.17,.17,.012,14,fc(0xf0e4cc)); m.cyl(.28,.932,.1,.14,.14,.004,14,fc(0xb02a1a)); } m.box(-.12,.92,.15,.04,.08,.04,FM.white); }};
// a diner's flat-top griddle with the hood above it; things frying
FURN.food_griddle={w:1.2,d:.72,h:.92,front:.8,build(m,o,it,c){ const w=o.w||1.2,r=rg(c); m.box(0,0,0,w/2,.86,.36,FM.steel); m.box(0,.86,0,w/2,.04,.36,fc(0x1c1c1e,'GLOSS',{a:.35}),0,63); m.box(0,.9,-.33,w/2,.22,.03,FM.steel,0,63);
  for(const s of [-1,1]) m.box(s*(w/2-.015),.9,0,.015,.07,.36,FM.steel,0,63); m.box(0,.78,.37,w/2-.05,.06,.03,FM.steel); m.box(0,.12,.361,w/2-.06,.5,.004,FM.dgrey,0,1); for(let i=0;i<4;i++) m.cyl(-w/2+.2+i*(w-.4)/3,.7,.37,.025,.025,.02,6,FM.black);
  for(let i=0;i<6;i++){ const x=-w/2+.16+r()*(w-.32),z=(r()-.5)*.4; if(r()<.5) m.cyl(x,.9,z,.06,.06,.02,10,fc(0x6b3a1e)); else { m.cyl(x,.9,z,.07,.07,.008,10,FM.white); m.cyl(x,.905,z,.03,.03,.008,8,fc(0xe8a32a)); } }
  m.box(0,1.62,-.2,w/2+.08,.42,.38,FM.steel,0,31|32); }};
// a filter coffee machine with two glass pots, for standing on a counter (put it with o.y at the counter's height)
FURN.food_brewer={w:.42,d:.32,h:.48,col:false,build(m){ const B=fc(0x1c1c1e); m.box(0,0,-.11,.2,.46,.05,B); m.box(0,.36,0,.2,.1,.16,B); m.box(0,0,0,.2,.03,.16,B);
  for(const s of [-1,1]){ m.cyl(s*.1,.03,.03,.065,.065,.07,10,fc(0x3a1f12)); m.cyl(s*.1,.1,.03,.065,.045,.07,10,fc(0xc8d6d8,'GLOSS',{a:.7})); m.box(s*.1+s*.08,.05,.03,.012,.1,.02,B); m.box(s*.1,.03,.155,.02,.012,.006,{c:[1,.3,.2],m:MAT.GLOW,p:30},0,1); } }};
// a noodle cooker: big pots on burners over a steel stand
FURN.food_boiler={w:1.6,d:.8,h:1.2,front:.8,build(m,o){ const w=o.w||1.6,n=max(2,round(w/.62)); m.box(0,0,0,w/2,.6,.4,FM.steel); m.box(0,.6,0,w/2,.05,.4,FM.dgrey,0,63); m.box(0,.1,.401,w/2-.05,.42,.004,FM.dgrey,0,1);
  for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n; m.cyl(x,.652,0,.2,.2,.008,12,{c:[.35,.55,1],m:MAT.GLOW,p:40},false); m.cyl(x,.66,0,.27,.26,.5,14,FM.steel,false); m.cyl(x,1.12,0,.245,.245,.006,14,fc(i%2?0xc8a060:0xdcc9a0));
    for(const s of [-1,1]) m.box(x+s*.28,1.0,0,.03,.03,.05,FM.dgrey,0,63); if(i===0){ m.tube([x-.05,1.13,0],[x-.3,1.45,.05],.012,4,FM.dgrey); m.cyl(x-.05,.95,0,.1,.1,.2,8,fc(0x8a8f90),false); } } }};
// a family shrine: a red cabinet, the little altar on it with a photograph, candles, oranges and incense
FURN.food_shrine={w:.7,d:.42,h:1.45,front:.45,build(m){ const Rd=fc(0x8a1f1a,'GLOSS',{a:.4}),G=FM.brass; m.box(0,0,0,.35,.82,.21,Rd); m.box(0,.82,0,.37,.03,.22,G,0,63); m.box(0,.1,.211,.3,.6,.004,fc(0x6a1612),0,1);
  m.box(0,.85,-.13,.3,.52,.08,Rd); m.box(0,1.37,-.13,.34,.04,.11,G,0,63); m.box(0,.95,-.045,.1,.13,.006,fc(0x2a2420),0,1); m.box(0,.97,-.038,.08,.09,.002,fc(0xd8c8a8),0,1);
  for(const s of [-1,1]){ m.cyl(s*.22,.85,.06,.025,.025,.14,8,fc(0xc2201a)); m.box(s*.22,.99,.06,.008,.025,.008,{c:[1,.7,.3],m:MAT.GLOW,p:80},0,63); }
  m.cyl(0,.85,.1,.1,.06,.04,10,fc(0xd9c3a0)); for(let i=0;i<4;i++) m.blob(-.04+(i%2)*.08,.92,.08+floor(i/2)*.05,.034,.034,.034,fc(0xe07a2a),i,.05,0);
  m.cyl(.13,.85,-.01,.04,.04,.05,8,G); for(let i=0;i<3;i++) m.tube([.13+(i-1)*.01,.9,-.01],[.13+(i-1)*.025,1.1,-.01],.003,3,fc(0x8a5a3a)); },light:()=>[[0,.12,1.05,.25,[1,.55,.3],1.6]]};
// a paper lantern hanging from the ceiling (put it with o.y, its middle; o.cord up to the ceiling)
FURN.food_lantern={w:.4,d:.4,h:.5,col:false,flat:true,build(m,o){ const C=o.off?fc(0x8a2418):{c:o.glow||[1,.32,.18],m:MAT.GLOW,p:24};   /* off: plain red paper, unlit */ m.blob(0,0,0,.2,.24,.2,C,5,.02,1); for(const y of [.2,-.25]) m.cyl(0,y,0,.09,.09,.05,8,fc(0x2a1a12)); m.tube([0,.25,0],[0,.25+(o.cord||.6),0],.006,3,fc(0x1c1c1c)); m.tube([0,-.25,0],[0,-.42,0],.014,3,fc(0xd9a62e)); },light:o=>o.dark||o.off?[]:[[0,0,0,.3,o.glow||[1,.45,.3],2.2]]};

// ================================================================ restaurant: the host at the door, clothed tables, the pass into the kitchen
// Three on the island, each its own place: the decor, the dishes and the board follow the name over the door.
FOOD.REST={
  lemon:{floor:['terrazzo','checker'],wall:['butter','white','cream'],shade:0xd9b42e,seat:0xc99a2e,wood:FM.pale,cloth:0xf6f3ea,food:0xe8c35a,
    sub:'Everything comes with lemon. Even the lemon.',
    dishes:[['Salt-baked bream',28,100,'They crack the salt crust at your table like a safe. Inside: dinner.'],['Lemon and crab linguine',22,70,'The crab is local. It was not consulted.'],
      ['Grilled sardines on toast',14,40,'Six sardines in a row, like a choir that has been told off.'],['Salt cod fritters',15,45,'Crisp outside, cod inside, salt everywhere else.'],
      ['Burnt lemon tart',14,30,'Burnt on purpose. The chef was very firm about that.']],
    wine:['Glass of island white',7,'Crisp, cold and faintly of the harbour.'],
    specials:['“Today: lemon sole, with lemon. Tomorrow: the same, but with more conviction.”','“Lemon posset. We cannot stop you.”','“The salt is from the bay. The bay has plenty.”','“Ask about our lemons. Then stand well back.”']},
  tide:{floor:['dark','plank'],wall:['teal','sky','white'],shade:0x27344d,seat:0x27344d,wood:FM.walnut,cloth:0xf4f2ec,food:0xd98a5a,
    sub:'Sea to plate in an hour. The sea is very close.',
    dishes:[['Lobster thermidor',30,100,'Half a lobster in brandy and cream. It went peacefully.'],['Fish of the tide',24,75,'Whatever came in this morning. Today it’s hake. It looks surprised.'],
      ['Mussels in cider',18,55,'A pot of mussels and a bowl for the shells. The bowl wins.'],['Smoked eel on rye',16,45,'Smoked over driftwood. The eel is past caring.'],
      ['Seaweed soup',14,35,'Green, hot and full of the sea. You feel faintly tidal.']],
    wine:['Glass of house white',7,'Bone dry. Like the waiter.'],
    specials:['“Lobster: market price. The market is a man called Ron.”','“Catch of the day: ask. Catch of yesterday: don’t.”','“Oysters, when there is an R in the month and a boat in the harbour.”','“High tide at four. Chips at all tides.”']},
  fig:{floor:['oak','plank'],wall:['sage','ochre','rose'],shade:0x5e3247,seat:0x5e3247,wood:FM.dark,cloth:0xefe6d2,food:0x9a5a3a,
    sub:'Slow food. Very slow. Bring a book.',
    dishes:[['Slow-roast lamb with figs',29,100,'Seven hours in the oven. It falls off the bone out of sheer exhaustion.'],['Charred octopus',24,70,'Eight legs, lightly blackened. Two of them seem to wave.'],
      ['Fennel and orange risotto',19,55,'Stirred by hand for forty minutes. The chef’s right arm is now enormous.'],['Stuffed vine leaves',14,35,'Little green parcels. Nobody knows who wrapped them. Nobody asks.'],
      ['Fig and honey cake',14,30,'Sticky enough to hold a door shut.']],
    wine:['Glass of red',8,'Big, dark and slightly overbearing. Like a good uncle.'],
    specials:['“Today’s slow dish: the lamb. Order now; it will be with you on Thursday.”','“Figs from the tree out the back. The tree has been told.”','“Fennel: love it, or leave it on the side of your plate like everyone else.”','“Pudding takes an hour. Sit back. Think about what you’ve done.”']},
};
FOOD.restT=c=>{ const n=(c.name||'').toUpperCase(),k=n.includes('LEMON')?'lemon':n.includes('TIDE')?'tide':n.includes('FIG')?'fig':FOOD.sp(c,['lemon','tide','fig'],5),T=FOOD.REST[k];
  return {...T,key:k,floor:FOOD.sp(c,T.floor,6),wall:FOOD.sp(c,T.wall,7)}; };
Object.assign(FOOD.SAY,{
  host:['Do you have a reservation? No? Neither does anyone. We pretend.','A table for one. I’ll put you by the window, where it looks deliberate.','The chef recommends the fish. The fish was not asked.',
    'Jackets are not required. Shoes are strongly encouraged.','If you hear shouting from the kitchen, that’s the specials being decided.','We were in a guidebook once. Page ninety. Under “also”.'],
  diner:['The portions here are architectural. I’ve been eating the scaffolding.','We’re celebrating. I can’t remember what. That’s the wine.','I sent it back twice. It came back smaller each time.',
    'Excuse me, this isn’t what I ordered. It’s better. I’m furious.','First date. He’s ordered for both of us. There won’t be a second.','I come here every Thursday. It’s Tuesday. I panicked.'],
  chef:['Out of my kitchen unless you can fillet a halibut blindfolded.','Behind! Hot! Sharp! Me!','The sauce has been reducing since Tuesday. So have I.','Fish this fresh still has opinions.',
    'Service! That means the waiters. Unless you’re a waiter. Are you a waiter?','Every plate leaves this pass perfect, or it doesn’t leave. Some of them live here now.'],
  pass:['Through the pass, a chef plates a single scallop with tweezers and enormous concentration.','Flames leap from a pan. Nobody in the kitchen reacts. This is normal.',
    'A row of order tickets flutters under the heat lamps like small white flags.','Someone shouts “Two bream, one no lemon!” A shocked silence follows.'],
  wine:['A wall of wine, sorted by colour, then by how hard it is to pronounce.','The house red is described on its label as “brave”.','One bottle wears a tag: “Do not sell. Do not drink. Do not ask.”'],
  laying:['We open at twelve. Until then the tables have to be laid exactly. I use a ruler.','Every fork two centimetres from the plate. Chef checks. His ruler is bigger than mine.','Not open yet. You can watch me fold napkins into swans. Some of them are geese. Don’t tell anyone.'],
  books:['We’re closed. I’m doing the books. The books are winning.','Forty covers tonight and one argument. The argument was on the house.','If you’re here about a job, come back tomorrow. If you’re here about a bill, I’ve never seen you.','The wine’s locked away. Mainly from me.'],
  review:['“The best meal I have had on this island.” The rest of the review has been carefully cut off.','“Four stars.” Out of how many, it does not say.','A newspaper review, framed: “Ambitious.” The word has been underlined twice by someone proud and once by someone else, sadly.'],
  guests:['“Lovely evening. The waiter was rude in a way we found restful.” — the Pettigrews','“Came for an anniversary. Stayed for the pudding. Left without the husband.”','“Ten out of ten. Would be shouted at by the chef again.”','“Found a pearl in my mussels. Kept it. Sorry.”'],
  cleaner:['I mop, they walk on it, I mop. It’s a sort of dance.','Mind the wet floor. Mind the dry floor too; it’s next.','You find everything under these tables. Yesterday, a whole lobster. Not eaten. Just resting.'],
});
FURN.food_station={w:1.1,d:.5,h:.92,front:.5,build(m,o,it,c){ const w=o.w||1.1,W=fc(o.col||FM.walnut); m.box(0,0,0,w/2,.88,.25,W); m.box(0,.88,0,w/2+.02,.04,.26,fc(mulc(W.c,.8)),0,63);
  for(const s of [-1,1]) m.box(s*w/4,.5,.251,w/4-.03,.3,.003,fc(mulc(W.c,.75)),0,1); m.box(0,.08,.251,w/2-.03,.36,.003,fc(mulc(W.c,.75)),0,1);
  for(let i=0;i<6;i++) m.cyl(-w/2+.12+(i%3)*.08,.92,-.12+floor(i/3)*.08,.028,.028,.1,6,FM.glass,false); m.cyl(.05,.92,-.05,.06,.05,.22,8,fc(0xd8e4e4,'GLOSS',{a:.8}),false);
  for(let i=0;i<4;i++) m.box(w/2-.16,.92+i*.02,0,.11,.01,.15,FM.white); m.box(w/2-.38,.92,.04,.05,.07,.05,FM.chrome); }};

VEN.restaurant={name:'Restaurant',ex:.8,hours:VL.open(12,23),busy:VL.busy.meals,build(c){
  const T=FOOD.restT(c),{x0,x1,z0,z1,W,D}=c,open=c.isOpen,h=c.hour,eve=h>=18||h<4,prep=!open&&h>=9&&h<12,late=!open&&!prep,d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2;
  const kd=W>=4.3?clamp(D*.3,2.9,4.0):2.6,zk=z0+kd,RO={name:'dining room',floor:T.floor,wall:T.wall,light:{kind:'pendant',col:'warm',k:open?(eve?1.0:1.3):prep?.9:h>=23||h>=6?.55:.35,shade:T.shade,n:FOOD.lgrid(W,D-kd,3.3)}};
  const KO={name:'kitchen',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:open||prep?1.6:h>=23?.7:.3,n:[clamp(round(W/4),1,2),1]}};
  const menu=VL.menu(c.name||'Restaurant',T.sub,[...T.dishes.map(([t,p,hp,s])=>VL.food(t,p,hp,s)),VL.food(T.wine[0],T.wine[1],5,T.wine[2])]);
  const four={round:true,w:.9,n:4,a0:0,cloth:late?0:T.cloth,col:T.wood,chair:'chair',chairCol:T.wood,seat:T.seat},two={w:.72,d:.72,n:2,cloth:late?0:T.cloth,col:T.wood,chair:'chair',chairCol:T.wood,seat:T.seat};
  let din,kit,pass=null,stand=null,aisle,za,side=null; const sets=[];
  if(W>=4.3){ // the kitchen across the back with the loos beside it; the pass between kitchen and dining room
    const wide=W>=8.2,bw=wide?2.8:1.5,wcL=FOOD.sp(c,[true,false],3);
    din=c.room(x0,zk,x1,z1,RO); kit=c.room(wcL?x0+bw:x0,z0,wcL?x1:x1-bw,zk,KO);
    FOOD.loos(c,wcL?x0:x1-bw,z0,wcL?x0+bw:x1,zk,din,{signCol:T.shade,k:RO.light.k>=.5?1.1:.15});
    pass=FOOD.pass(c,kit,din,{gapAt:wcL?'right':'left',wall:T.wall,food:T.food,on:!late});
    // the tables go either side of an aisle that runs from the front to the pass, the aisle put where the most tables go
    // (nearest the door of the equals: half a seat more per table, as more, smaller tables fill awkward corners better)
    const band=z1-.3-zk-1.12,seatsIn=w=>w>=2.2?floor(w/2.2)*floor((band+.2)/2.3)*4.5:w>=.92?floor((band+.2)/2)*2.5:0; let best=-1; aisle=clamp(lx,x0+1.2,x1-1.2);
    for(let a=x0+1.2;a<=x1-1.2+1e-6;a+=.1){ const s=seatsIn(a-.7-x0)+seatsIn(x1-a-.7)-abs(a-lx)*.05; if(s>best+1e-6){ best=s; aisle=a; } }
    const slack=w=>w>=2.2?w-2.2*floor(w/2.2):w>=.92?w-.92:9,sL=slack(aisle-.7-x0),sR=slack(x1-aisle-.7);
    // the host's stand by the door, on the roomier side
    if(d0) for(const s of lx-x0>x1-lx?[-1,1]:[1,-1]){ const x=lx+s*(d0.w/2+.78); if(x<x0+.5||x>x1-.5) continue; stand=c.tryPut('lectern',x,z1-1.4,0,{}); if(stand){ side=s; break; } }
    if(stand) VL.lookAt(c,stand,'Read the guest book',FOOD.SAY.guests);
    // the wine on the side wall whose tables have room to move over for it (away from the loos when either will do);
    // a waiters' station on the other side in a room wide enough to spare the wall
    const near=abs(sL-sR)<.25,rk=near?[wcL?'right':'left',wcL?'left':'right']:sL>sR?['left','right']:['right','left'],tb=s=>s==='left'?[.78,.62,.45,.3]:[.22,.38,.55,.7];
    let rack=VL.wall(c,'food_winerack',din,rk[0],{col:T.wood},tb(rk[0]))||VL.wall(c,'food_winerack',din,rk[1],{col:T.wood},tb(rk[1]));
    const sd=rack?(VL.sideOf(rack)==='left'?'right':'left'):rk[1]; if(W>=6) VL.wall(c,'food_station',din,sd,{col:T.wood},tb(sd));
    za=zk+1.12; const zb=z1-.3,zo={four,two,fill2:true},lay=()=>[...FOOD.zone(c,x0+.1,aisle-.6,za,zb,{...zo,wall:'left'}),...FOOD.zone(c,aisle+.6,x1-.1,za,zb,{...zo,wall:'right'})];
    // the tables first, then the wine on whatever wall they leave; only where none is left do they make room for it
    let L; if(rack){ const keep=[rack.x,rack.z,rack.yaw],T2=[.1,.2,.3,.4,.5,.6,.7,.8,.9]; c.drop(rack); L=lay(); rack=VL.wall(c,'food_winerack',din,rk[0],{col:T.wood},T2)||VL.wall(c,'food_winerack',din,rk[1],{col:T.wood},T2);
      if(!rack){ for(const s of L){ c.drop(s.table); for(const ch of s.chairs) c.drop(ch); } rack=c.put('food_winerack',keep[0],keep[1],keep[2],{col:T.wood}); L=lay(); } } else L=lay();
    if(rack) VL.lookAt(c,rack,'Look at the wine',FOOD.SAY.wine);
    sets.push(...L);
  } else { // a narrow one: the kitchen across the back behind a door, the loo in a corner off the way to it, tables for two down one wall
    const wl=FOOD.sp(c,[true,false],3),N=VL.carve(c,wl?'bl':'br',1.5,1.9,RO,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:RO.light.k>=.5?1.1:.15,n:[1,1]}},[x0,zk,x1,z1]); VL.dress(c,N.beside,{light:{...RO.light,n:[1,1]}});
    din=N.rest; kit=c.room(x0,z0,x1,zk,KO); c.link(kit,N.beside,{door:true,w:.9}); c.link(N.nook,N.beside,{door:true,w:.75});
    FOOD.wc(c,N.nook);
    const R=c.R(din); aisle=wl?x1-.6:x0+.6; za=R.z0+.15;
    sets.push(...FOOD.zone(c,wl?x0+.1:x1-1.1,wl?x0+1.1:x1-.1,za,z1-1.75,{two:{...two,w:.62,d:.62},wall:wl?'left':'right',step2:1.7}));
    const rack=VL.wall(c,'food_winerack',din,wl?'right':'left',{col:T.wood,w:.8},wl?[.12,.25,.5]:[.88,.75,.5])||VL.wall(c,'food_winerack',din,wl?'left':'right',{col:T.wood,w:.8},[.5,.25,.75]);
    if(rack) VL.lookAt(c,rack,'Look at the wine',FOOD.SAY.wine);
    else FOOD.board(c,din,[wl?'left':'right',wl?'right':'left'],[.5,.3,.7],1.25,{piece:'food_bottles',w:1.2,col:T.wood},'Look at the wine',FOOD.SAY.wine);          // no floor to spare: a shelf of it over the tables
  }
  if(pass&&pass.hold) c.drop(pass.hold);
  // the tables laid (not after closing), a candle on each in the evening
  for(const s of sets){ if(!late) FOOD.places(c,s,{flowers:!eve}); if(open&&eve) FOOD.candle(c,s.table); }
  const D0=c.R(din);
  const chs=sets.flatMap(s=>s.chairs||[]),spec=FOOD.boardAway(c,din,['left','right','back'],[.5,.35,.65,.2,.8,.12,.88],1.38,{w:.9,h:.66,kind:'black'},'Read the specials board',T.specials,chs);
  FOOD.boardAway(c,din,['left','right','back'],[.3,.7,.15,.85,.5,.4,.6],1.45,{piece:'picture',w:.5,h:.38,frame:0xc9a24a},'Read the framed review',FOOD.SAY.review,spec?[...chs,spec]:chs);
  if(pass) VL.look(c,...VL.front(c,pass,.45),'Peer through the pass',FOOD.SAY.pass,{it:pass});
  FOOD.decor(c,din,{n:c.ri(2,4),hang:['picture','picture','mirror','clock'],plantP:.7});
  // the kitchen and its people
  const K=FOOD.kitchen(c,kit,{front:pass?1.1:0,lines:open||prep?FOOD.SAY.chef:FOOD.SAY.porter,cooks:open||prep?2:late&&h>=23?1:0,role:open||prep?'Cook':'Kitchen porter',lines2:FOOD.SAY.porter});
  if((open||prep)&&pass){ const [x,z]=c.at(pass,0,-(.3+.42)); if(c.canStand(x,z)) c.npc({x,z,yaw:pass.yaw,role:'Head chef',dress:'food_chef',pose:'work',lines:FOOD.SAY.chef}); }
  // the floor staff and the diners
  if(open){
    if(stand) VL.behind(c,stand,{role:'Maître d’',dress:'food_suit',lines:FOOD.SAY.host});
    let w1=null; if(pass){ for(const dx of [pass.o.w/2-.35,-(pass.o.w/2-.35),0]){ const [x,z]=c.at(pass,dx,.3+.5); if(c.canStand(x,z)){ w1=c.npc({x,z,yaw:pass.yaw+PI,role:'Waiter',dress:'food_waiter',menu,verb:'Order from'}); break; } } }
    else { const p=VL.spot(c,din,[aisle-.3,D0.z0+.4,aisle+.3,D0.z0+1.6]); if(p) w1=c.npc({x:p[0],z:p[1],yaw:PI,role:'Waiter',dress:'food_waiter',menu,verb:'Order from'}); }
    const nSeat=sets.reduce((a,s)=>a+s.chairs.length,0),ate=c.fill(sets,min(.8,16/max(1,nSeat)),{role:'Diner',lines:FOOD.SAY.diner,dress:'food_civvy'});
    if(c.busy>.45&&sets.length>2){ const busyT=sets.filter(s=>s.chairs.some(ch=>ch.taken&&ch.taken.size)); if(busyT.length) FOOD.atTable(c,c.pick(busyT),{role:'Waitress',dress:'food_waiter',pose:'work',menu,verb:'Order from'}); }
    if(!w1){ const p=VL.spot(c,din); if(p) c.npc({x:p[0],z:p[1],yaw:0,role:'Waiter',dress:'food_waiter',menu,verb:'Order from'}); }
    if(stand&&eve&&c.busy>.6){ const [x,z]=c.at(stand,0,.85); for(const dx of [0,.5]) if(c.canStand(x+dx,z)) c.npc({x:x+dx,z,yaw:PI,role:'Diner',dress:'food_civvy',lines:['We’ve booked. Under “Dinner”. They looked at us oddly.','He said ten minutes. That was a week ago. Lovely bread, though.']}); }
    VL.seats(c,sets,.9);
  } else if(prep){
    const s=sets.length?c.pick(sets):null; if(s) FOOD.atTable(c,s,{role:'Waiter',dress:'food_waiter',pose:'work',lines:FOOD.SAY.laying});
    VL.seats(c,sets,.6);
  } else {
    if(h>=23&&sets.length){ const s=c.pick(sets); c.sit(s.chairs[0],0,{role:'Owner',dress:'food_suit',lines:FOOD.SAY.books}); FOOD.paperwork(c,s.table); }
    else if(h>=6){ const p=VL.spot(c,din); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Cleaner',dress:'cleaner',pose:'work',lines:FOOD.SAY.cleaner}); }
    VL.seats(c,sets,.5);
  }
}};

// ================================================================ bar: the long bar with its taps and bottles, regulars on the stools, darts, the cellar
// The name over the door decides what kind of pub it is (a fishermen's local, a boiler house, a cellar bar...).
FOOD.BAR={
  barrel:{floor:['dark','plank'],wall:['green','wood'],wood:FM.dark,top:0x2a1a10,seat:0x2f5a4e,cellar:'brick',light:{kind:'globe',col:'warm',k:1.1},
    sub:'Est. a long time ago. The barrels have seen worse.',
    special:['Barrel-aged rum',8,5,'Aged in a barrel that was itself, frankly, aged.',{spice:40,d:'+5 health, and you sprint faster for a while'}],
    pie:['Fish pie',6,30,'There is fish in it somewhere. You find it on the third forkful.'],
    reg:['This place used to be a cooperage. The barrels never left.','The rum here is aged in oak. The landlord is aged in rum.','I sailed the seven seas. Well, the bay. Seven times.','Don’t lean on that barrel. It’s Hector’s. Hector is in it, spiritually.'],
    barrels:true},
  bell:{floor:['carpet','greencarpet'],wall:['oxblood','cream'],ceil:0xe6d6ae,wood:FM.walnut,top:0x2a1a10,seat:0x7a2a28,cellar:'grey',light:{kind:'globe',col:'warm',k:1.05},
    sub:'Last orders when the bell rings. The bell is old and rings when it likes.',
    special:['Pint of Bellringer',5,10,'A dark, serious ale. It has been to sea.'],
    pie:['Steak and ale pie',7,35,'The ale went into the pie. The steak went in after it, bravely.'],
    reg:['The bell’s from a ship that sank. It rang all the way down. Now it rings for last orders.','I’ve been coming here since before the carpet. The carpet remembers me.','Dominoes on Tuesdays. Bring your own. Ours have gone feral.','He rings the bell at eleven. Nobody leaves. It’s more of a suggestion.'],
    bell:true},
  boiler:{floor:['concrete'],wall:['brick',0x6e6a64],ceil:0x77736c,wood:FM.iron,top:0x4a4c4d,seat:0x3a3d3f,cellar:'grey',light:{kind:'bulb',col:'warm',k:1.25,sp:2.2},
    sub:'Industrial strength. The drinks, the stools, the management.',
    special:['Boilermaker',9,5,'A pint and a whisky, in that order, very quickly.',{spice:50,d:'+5 health, and you sprint faster for a while'}],
    pie:['Pork pie',5,25,'Cold, dense and engineered to last.'],
    reg:['Shift finished at six. I’ll go home when the steam stops.','The pipes are real. They used to heat the whole street. Now they heat Gary.','Everything in here is bolted down. Including the regulars.','I work at the plant. I drink here. I haven’t seen a weekday in daylight since spring.'],
    pipes:true,who:'worker'},
  cellar:{floor:[{c:0x4f4841,m:'FLOOR',p:16,a:.15}],wall:[0x6e3c2e,'slate'],ceil:0x4a3f38,wood:FM.dark,top:0x1c1c1e,seat:0x4a3c34,cellar:'brick',light:{kind:'bulb',col:'warm',k:.9,sp:2.4},
    sub:'Down here, nobody can hear you order a spritzer.',
    special:['Cellar stout',6,10,'Black as a coal hole and very nearly as warm.'],
    pie:['Cheese and onion pasty',5,25,'Hot enough to weld with. Leave it a minute.'],
    reg:['You get used to the damp. It gets used to you.','Lovely and dark down here. Nobody can see what you’re drinking. Or who with.','The candles are for atmosphere. And because the electrics are more of a rumour.','There’s a draught from somewhere. Nobody’s found it. Nobody’s looked.'],
    candles:true},
  eels:{floor:['plank'],wall:['teal','sky'],wood:FM.wood,top:0x2a2f31,seat:0x2f6f6b,cellar:'grey',light:{kind:'pendant',col:'warm',k:1.15,shade:0x2f6f6b},
    sub:'Two eels. Neither of them is for sale. Stop asking.',
    special:['Fisherman’s cider',5,10,'Cloudy, sharp and smelling faintly of nets.'],
    pie:['Jellied eels',6,30,'Cold, wobbling and proudly traditional. Like the regulars.'],
    reg:['The eels in the tank are Albert and Victoria. They’re older than the pub.','I fished forty years. Now I sit here and tell people about it. Mostly the eels.','Don’t ask the eels about the weather. They only ever say “wet”.','Cod’s been bad this year. So has the beer. So has my knee.'],
    tank:true,who:'oilskin'},
};
FOOD.barT=c=>{ const n=(c.name||'').toUpperCase(),k=n.includes('BRINE')||n.includes('BARREL')?'barrel':n.includes('BELL')?'bell':n.includes('BOILER')?'boiler':n.includes('CELLAR')||n.includes('DAMP')?'cellar':n.includes('EEL')?'eels':FOOD.sp(c,Object.keys(FOOD.BAR),5),T=FOOD.BAR[k];
  return {...T,key:k,floor:FOOD.sp(c,T.floor,6),wall:FOOD.sp(c,T.wall,7)}; };
Object.assign(FOOD.SAY,{
  barman:['What can I get you? Apart from a better evening.','The tap on the left is bitter. So is the man on the left.','We don’t do cocktails. We do drinks, and then we do more drinks.',
    'If you’re here about the tab, I’ve never heard of you. If you’re here to pay it, welcome back.','Ice? This isn’t the mainland.','Thirty years pulling pints. They come out the same shape every time. That’s the skill.'],
  regular:['I’m not drunk. I’m relaxed in a vertical direction.','That’s my stool. It knows my shape.','I only came in for the one. I’ve been having the one since four.','Quiz night’s Thursday. We came second last year. There were two teams.','My wife thinks I’m at the library. I am, in spirit.'],
  drunk:['Mmf. ’Nother one. Same again.','(He snores, then says “the eels” quite clearly.)','Tell my wife… tell her the library was shut.','I’m just resting my eyes. On the table. With my face.'],
  barShut:['We’re shut. The pumps are asleep. So should you be.','Opening at noon. The beer needs its rest.','I’m only counting the takings. It won’t take long. It never does.','Afters? There is no afters. There’s a mop.'],
  cellarman:['Changing the barrels. Pass me that spanner. Not that one. That one.','The cellar stays at twelve degrees. So do I, mostly.','Every barrel has a name. This one’s Trouble. Don’t ask why.'],
  darts:['Treble twenty. A regular puts down his pint in shock.','Your dart hits the wall. The wall is full of holes. You are not the first.','Bullseye. Nobody saw. Of course nobody saw.','Double one. The darts players nod gravely: that’s where it always ends.','Your second dart splits the first. Somebody whispers “Robin Hood”.'],
  pool:['You break. The balls scatter, sulk, and settle nearly where they were.','You pot the black first. The regulars look at you with deep sympathy.','A long, careful shot. It misses everything, including the table.','You pot two in one shot. Nobody is watching. Nobody is ever watching.'],
  prices:['“Pints: five. Whisky: eight. Arguments: free.”','“No credit. No tabs. No, not even for you, Malcolm.”','“Crisps: two. Pie: ask. Pie of the day: don’t.”'],
  tank:['Two eels lie in the tank looking at you. One of them looks disappointed.','A card on the tank says “ALBERT” and “VICTORIA”. Victoria appears to be eating Albert’s tea.','The eels have seen everything this pub has to offer. They have opinions.'],
  bellPull:['You ring the bell. The whole pub shouts “Last orders!”, then orders, then stays.','DONG. A regular wakes up, says “Mine’s a pint” and goes back to sleep.','The bell rings out like a shipwreck. The landlord gives you a long, slow look.'],
  pipes:['The pipes knock and hiss. Somewhere far off a valve gives up.','A brass plate on the pipe reads “Do not touch. Do not lean. Do not name.”','The pipe is warm. Someone has drawn a face on it in chalk.'],
  carvings:['Carved in the table: “J.T. was here.” Under it: “So was P.L.” Under that: “P.L. never left.”','Someone has carved a very detailed eel into the tabletop. It took them years.','“Mind the step” is carved into the table. There is no step. There never was.'],
  oche:['Darts players stand at the line and squint, as if the board owes them money.','The oche is a strip of brass worn bright by a hundred years of toes.'],
  pubCleaner:['Mind the floor. It’s had a long night and it remembers all of it.','Beer mats, crisps, one shoe. Every morning, one shoe. Never the other one.','I found a false tooth under table four. It’s in lost property, with the others.'],
  tvOff:['The telly is off. In its dark screen you can see the whole bar, empty, and one stool still slowly turning.','Switched off at the wall. A note taped to it says “NO MORE RACING AFTER TEN. THE MANAGEMENT.”'],
  racing:['The racing, with the sound down. A horse called Second Thoughts is leading. Nobody here backed it.','The three-fifteen. A man at the bar says “go on” very quietly, then very loudly, then tears up a slip.',
    'Snooker, with no sound. Somebody at the bar is doing the commentary under his breath, badly.','The football. Nobody is watching it, and everybody knows the score.'],
});
FOOD.jukebox=VL.menu('Jukebox','A dollar a song. It plays what it likes.',[['Sea shanty number nine','Everyone joins in for the chorus, then nobody remembers the verses.'],['The Ferryman’s Lament','Twelve minutes long. Somebody always cries at minute nine.'],
  ['Volcano Love Song','Hot, slow and slightly alarming.'],['Something with an accordion','It is very much something with an accordion.']].map(([t,s])=>VL.buy(t,1,'One play',()=>{ sfx.click(); return s; })));
FOOD.barMenu=(c,T)=>VL.menu(c.name||'Bar',T.sub,[VL.food('Pint of bitter',5,8,'Brown, flat and absolutely correct.'),VL.food('Pint of cider',5,8,'Cloudy, like the windows.'),VL.food('Glass of wine',6,6,'Red or white. It’s the same bottle.'),
  VL.food('Large whisky',8,5,'It warms you from the inside out, then from the outside back in.',{spice:40,d:'+5 health, and you sprint faster for a while'}),VL.food(T.special[0],T.special[1],T.special[2],T.special[3],T.special[4]||{}),
  VL.food('Packet of crisps',2,5,'Salt and vinegar. The vinegar is very sure of itself.'),VL.food(T.pie[0],T.pie[1],T.pie[2],T.pie[3])]);
// a wall bench with a table in front of it and two stools across the table: the pub corner. Returns {table, chairs} or null
FOOD.pubSeat=(c,room,side,t,o={})=>{ const b=c.fit('bench',room,side,t,{w:o.w||1.3,back:true,col:o.col,keep:false}); if(!b) return null; const [tx,tz]=c.at(b,0,.21+.06+.3),ty=b.yaw;
  const tb=c.tryPut('table',tx,tz,ty,{w:(o.w||1.3)-.3,d:.6,col:o.col}); if(!tb){ c.drop(b); return null; } const ch=[b];
  for(const s of [-1,1]){ const [sx,sz]=c.at(tb,s*.3,.3+.32); const st=c.tryPut('stool',sx,sz,ty+PI,{col:o.col,h:.5}); if(st) ch.push(st); } return {table:tb,chairs:ch}; };
FOOD.shuffle=(c,a)=>{ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=floor(c.rng()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; };
// a heating pipe coming down the wall, with a valve wheel and a gauge
FURN.food_pipe={w:.34,d:.3,h:2.6,col:[[0,0,.12,.12,2.6]],build(m,o,it,c){ const H=c&&c.H||2.8; m.tube([0,0,-.02],[0,H,-.02],.09,8,FM.iron); for(const y of [.3,H-.4]) m.cyl(0,y,-.02,.11,.11,.04,8,FM.iron);
  m.tube([0,1.25,-.02],[0,1.25,.16],.025,5,FM.iron); m.cyl(0,1.25,.16,.12,.12,.015,10,fc(0xa8402c),false); m.box(0,1.25,.168,.12,.012,.004,fc(0xa8402c),0,63); m.box(0,1.25,.168,.012,.12,.004,fc(0xa8402c),0,63);
  m.cyl(.1,1.62,0,.07,.07,.03,10,FM.brass); m.box(.1,1.62,.032,.055,.055,.002,FM.white,0,1); m.box(.1,1.64,.035,.004,.04,.002,FM.black,.6,1); }};
// a candle in a wine bottle, wax down its sides
FOOD.bottleCandle=(c,t)=>{ if(!t) return; const h=t.kind==='roundtable'?.75:t.kind==='barrel'?.89:(t.o.h||.76); c.build(m=>{ m.cyl(t.x,h,t.z,.04,.04,.17,8,fc(0x2f5a3a,'GLOSS',{a:.6})); m.cyl(t.x,h+.17,t.z,.04,.014,.06,8,fc(0x2f5a3a,'GLOSS',{a:.6}));
  m.cyl(t.x,h+.2,t.z,.024,.024,.07,6,FM.cream); for(let i=0;i<3;i++) m.box(t.x+.04*sin(i*2.1),h+.1,t.z+.04*cos(i*2.1),.008,.1,.008,FM.cream,i,63); m.box(t.x,h+.28,t.z,.008,.022,.008,{c:[1,.7,.3],m:MAT.GLOW,p:80},0,63); }); };
// shelves of bottles on the wall behind a bar where there is no room for a back bar (hang it, o.y about 1.15)
FURN.food_bottles={w:1.6,d:.22,h:.9,col:false,build(m,o,it,c){ const w=o.w||1.6,W=fc(o.col||FM.walnut); m.box(0,0,-.1,w/2,.9,.01,FM.mirror,0,1);
  for(const y of [0,.45]){ m.box(0,y,0,w/2,.025,.11,W,0,63); bottles(m,-w/2+.1,w/2-.1,y+.025,0,c); } for(const s of [-1,1]) m.box(s*(w/2-.015),0,-.02,.015,.85,.09,W); }};
// a jukebox wall-box: the pub's jukebox where there is no floor for a whole one (hang it about 1.2 up)
FURN.food_wallbox={w:.46,d:.2,h:.56,col:false,light:o=>o.off?[]:[[0,.3,.18,.1,[1,.75,.45],.9]],build(m,o){ const C=fc(o.col||0x8a2a28,'GLOSS',{a:.35});   // (o.off: switched off at the wall)
  m.box(0,0,-.02,.22,.5,.08,C); m.box(0,.5,-.02,.23,.03,.085,FM.chrome,0,63); m.box(0,0,-.02,.23,.025,.085,FM.chrome,0,63); for(const s of [-1,1]) m.box(s*.22,0,-.02,.012,.5,.085,FM.chrome,0,1|2|4|8);
  m.box(0,.2,.062,.17,.24,.002,o.off?{c:[.5,.46,.38]}:{c:[1,.86,.6],m:MAT.GLOW,p:45},0,1); for(let i=0;i<5;i++) for(const s of [-1,1]) m.box(s*.085,.23+i*.04,.065,.07,.012,.001,FM.paper,0,1);
  for(let i=0;i<10;i++) m.box(-.16+i*.035,.1,.064,.012,.016,.008,FM.chrome); m.box(.16,.46,.062,.018,.025,.002,FM.dark,0,1); }};
// a ship's bell on a bracket (hang it)
FURN.food_bell={w:.4,d:.35,h:.55,col:false,build(m){ m.box(0,.05,-.165,.09,.5,.01,FM.dark); m.box(0,.46,-.08,.025,.025,.1,FM.iron,0,63); m.cyl(0,.1,0,.14,.075,.26,12,FM.brass,false); m.cyl(0,.36,0,.075,.04,.05,10,FM.brass);
  m.tube([0,.12,0],[0,-.12,.02],.007,3,fc(0xe9dcc2)); m.blob(0,-.14,.02,.022,.03,.022,fc(0xe9dcc2),1,0,0); }};

VEN.bar={name:'Bar',ex:.78,hours:VL.open(12,2),busy:VL.busy.night,build(c){
  const T=FOOD.barT(c),{x0,x1,z0,z1,W,D}=c,open=c.isOpen,h=c.hour,prep=!open&&h>=7,count=!open&&h>=2&&h<4,d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2;
  const LO={...T.light,k:T.light.k*(open?1:prep?.75:count?.5:.3),n:FOOD.lgrid(W,D>=9?D-clamp(D*.2,2.2,3.0):D,T.light.sp||3.1,T.light.sp?4:3)},MO={name:'bar',floor:T.floor,wall:T.wall,ceil:T.ceil,light:LO},menu=FOOD.barMenu(c,T);
  // the bar goes down a side wall without windows (the far side from the door when both will do)
  const ok=['left','right'].filter(s=>!c.ext[s]),sb=ok.length===2?FOOD.sp(c,ok,9):ok[0]||FOOD.sp(c,['left','right'],9),e=sb==='left'?1:-1,xw=sb==='left'?x0:x1,other=sb==='left'?'right':'left';
  const big=W>=6.2,bd=D>=9?clamp(D*.2,2.2,3.0):0,zb=z0+bd,ww=W>=8?2.8:1.5;
  let main,cellar=null,zs,ze;
  if(bd){ main=c.room(x0,zb,x1,z1,MO); cellar=c.room(sb==='left'?x0:x0+ww,z0,sb==='left'?x1-ww:x1,zb,{name:'cellar',floor:'concrete',wall:T.cellar,light:{kind:'bulb',col:'warm',k:open||prep?.9:.25}});
    c.link(cellar,main,{door:true,w:.8,at:xw+e*.55}); FOOD.loos(c,sb==='left'?x1-ww:x0,z0,sb==='left'?x1:x0+ww,zb,main,{signCol:T.seat,k:open||prep||count?1.1:.15}); zs=zb+.95; ze=min(z1-2.2,zs+(big?6:4.4)); }
  else { // shallow: the loo in a back corner behind the bar; the staff get round the front end of the bar; a hatch down to the cellar
    const N=VL.carve(c,sb==='left'?'bl':'br',1.7,2.0,MO,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:open||prep||count?1.1:.15,n:[1,1]}}); VL.dress(c,N.beside,{light:{...LO,n:[max(1,round((W-1.7)/3.1)),1]}});
    main=N.rest; c.link(N.nook,N.beside,{door:true,w:.75}); FOOD.wc(c,N.nook);
    zs=c.R(main).z0+.1; ze=z1-1.0; }
  if(W<3.6) ze=min(ze,max(zs+3.2,z1-4.2));          // a narrow pub's bar stops short, to leave room past its end for the seats, the jukebox and the eels
  const M=c.R(main),dB=big?.65:.55,off=big?.42+.95+dB/2:.85+dB/2,L=ze-zs;
  // the bar itself, its stools, and the bottles behind it
  const bar=L>=1.4?c.tryPut('bar',xw+e*off,(zs+ze)/2,e*PI/2,{w:L,d:dB,col:T.wood,top:T.top,taps:L>3?4:3,tapx:L/2-.9*1}):null,stools=[];
  if(bar){ for(let x=-L/2+.4;x<=L/2-.3;x+=.62){ const [sx,sz]=c.at(bar,x,dB/2+.32); const st=c.tryPut('barstool',sx,sz,bar.yaw+PI,{into:bar,col:T.seat}); if(st) stools.push(st); }
    const tb=VL.tOf(c,main,sb,xw,(zs+ze)/2);
    if(big&&!c.ext[sb]) VL.wall(c,'backbar',main,sb,{w:min(L-.3,4.2),col:T.wood,keep:false},[tb,tb+.04,tb-.04]);
    else if(big){ const bw=min(L-.4,3.2),bk=c.fit('counter',main,sb,tb,{w:bw,d:.42,h:.92,col:T.wood,top:T.top,panels:false,stuff:false,keep:false})||c.tryPut('counter',xw+e*.28,(zs+ze)/2,e*PI/2,{w:bw,d:.42,h:.92,col:T.wood,top:T.top,panels:false,stuff:false});
      if(bk){ const B=[]; for(let u=-bw/2+.12;u<bw/2-.1;u+=.08+c.rng()*.04) if(abs(u)>.25) B.push([...c.at(bk,u,-.08),[0x2f5a3a,0x6a3a1a,0xc9c3a8,0x3a1f2a,0x8a6a2a,0x1f3a4a][c.ri(0,5)],.22+c.rng()*.12]);
        c.build(m=>{ for(const [x,z,col,hh] of B){ const C=fc(col,'GLOSS',{a:.7}); m.cyl(x,.94,z,.035,.035,hh*.7,6,C); m.cyl(x,.94+hh*.7,z,.035,.012,hh*.3,6,C); } }); } }
    else for(const dz of L>3.6?[-.95,.95]:[0]) c.hang('food_bottles',main,sb,VL.tOf(c,main,sb,xw,(zs+ze)/2+dz),1.15,{w:min(1.6,L-.4),col:T.wood}); }
  if(!bd&&bar){ const [hx,hz]=c.at(bar,L/2-.7,-(dB/2+.4)); c.build(m=>{ m.box(hx,.002,hz,.4,.012,.32,FM.dark,bar.yaw,63); m.box(hx,.014,hz,.05,.01,.15,FM.iron,bar.yaw,63); }); }
  if(!bd&&bar) VL.look(c,...c.at(bar,L/2-.7,-(dB/2+.4)),'Peer down the cellar hatch',['A trapdoor behind the bar. Below: barrels, darkness, and a smell of a hundred years of spilled bitter.','You lift the hatch an inch. Something down there sighs.'],{r:1.1});
  if(bd) VL.wall(c,'shelf',cellar,['back'],{w:1.6,d:.45,h:min(2,c.H-.4),goods:'bottles',col:FM.steel,keep:false},[.5,.25,.75]);
  // where the drinkers go: the other side of the room, from the stools to the far wall
  const ax=xw+e*(off+dB/2+.32+.21+.85),R2=sb==='left'?[ax,M.z0+.15,x1-.1,z1-.3]:[x0+.1,M.z0+.15,ax,z1-.3],sets=[];
  // a barrel to stand a drink on, a stool each side of it (al: one at each end, for a strip too narrow for that)
  const barrel=(x,z,al)=>{ if(!c.fitsBox(x,z,al?.45:.95,al?.95:.45)) return null; const b=c.tryPut('barrel',x,z,0,{col:0x6b4630}); if(!b) return null; const ch=[];
    for(const s of [-1,1]){ const st=al?c.tryPut('barstool',x,z+s*.62,s>0?PI:0,{col:T.seat}):c.tryPut('barstool',x+s*.62,z,s>0?-PI/2:PI/2,{col:T.seat}); if(st) ch.push(st); } const q={table:b,chairs:ch}; sets.push(q); return q; };
  // the theme pieces first
  // (the wall past the street end of the bar, keeping a way round the end of it: ts for a piece hw wide each side of its middle)
  const bend=(us,hw,g=.75)=>bar?us.map(u=>VL.tOf(c,main,sb,xw,ze+g+hw+u*max(0,z1-ze-.9-g-2*hw))).filter(t=>t>.02&&t<.98):[];
  // (with a cellar door behind the bar the staff can do without a way round its street end, so the eels may close it)
  if(T.tank){ const tk=VL.wall(c,'fishtank',main,[other,'back'],{},[.25,.5,.75])||VL.wall(c,'fishtank',main,[sb],{},bend([0,.5,1],.6))||(bd?VL.wall(c,'fishtank',main,[sb],{},bend([0,.25,.5],.6,.4)):null); if(tk){ VL.lookAt(c,tk,'Look at the eels',FOOD.SAY.tank); c.build(m=>{ for(let k=0;k<2;k++){ const P=[]; for(let i=0;i<7;i++){ const [px,pz]=c.at(tk,-.42+i*.13,.224); P.push([px,.95+k*.2+.05*sin(i*1.3+k*2),pz]); } for(let i=0;i<6;i++) m.tube(P[i],P[i+1],.025-.002*abs(i-3),5,fc(k?0x3a3a24:0x2a2e1e)); } }); } }
  if(T.bell){ const bl=c.hang('food_bell',main,'back',VL.tOf(c,main,'back',xw+e*1.55,M.z0),1.55,{}); if(bl) VL.look(c,...VL.front(c,bl,.55),'Ring the bell',FOOD.SAY.bellPull,{it:bl,sfx:'ping',r:1.3}); }
  if(T.pipes){ const yy=c.H-.22; c.build(m=>{ for(const [a,r] of [[.18,.09],[.42,.06]]) m.tube([sb==='left'?x1-a:x0+a,yy-r,M.z0+.05],[sb==='left'?x1-a:x0+a,yy-r,z1-.05],r,8,FM.iron); m.tube([(x0+x1)/2,yy-.12,M.z0+.2],[(x0+x1)/2,yy-.12,z1-.2],.05,6,fc(0x8a4a2a,'GLOSS',{a:.3})); });
    const pp=VL.wall(c,'food_pipe',main,[other,'front'],{keep:false},[.3,.5,.7,.15]); if(pp) VL.lookAt(c,pp,'Listen to the pipes',FOOD.SAY.pipes); }
  // darts on a wall with the throwing line clear in front of it (and the floor to it kept clear while the seats go down)
  // (last of all, a narrow pub's: the wall past the street end of its bar, throwing across the room)
  let dart=null; for(const [s,t] of [['back',sb==='left'?.8:.2],[other,.25],[other,.5],['back',.5],[other,.75],['back',sb==='left'?.62:.38],[other,.12],[other,.88],...bend([.2,.5,.8,1],.25).map(t=>[sb,t])]){ const it=c.hang('dartboard',main,s,t,1.5,{}); if(!it) continue; const [ox,oz]=VL.front(c,it,2.37),[mx,mz]=VL.front(c,it,1.2); if(c.canStand(ox,oz,.3)&&c.canStand(mx,mz,.3)){ dart=it; break; } c.drop(it); }
  if(dart){ const [ox,oz]=VL.front(c,dart,2.37),hold=c.put('crate',...VL.front(c,dart,1.25),dart.yaw,{w:.9,d:2.3,nocol:true}); VL.look(c,ox,oz,'Throw some darts',FOOD.SAY.darts,{it:dart,sfx:'thump',r:1.1}); c.build(m=>{ m.box(ox,.002,oz,.35,.004,.025,FM.brass,dart.yaw,16); }); dart.hold=hold; }
  // a pool table where the drinkers' side has room for it and the cues (across the room if it is wide enough, else down
  // it), as far back as it goes clear of the darts and the doors; the far wall beside it is the pool table's
  const R2w=R2[2]-R2[0],R2d=R2[3]-R2[1],px=(R2[0]+R2[2])/2; let pool=null;
  if(R2w>=3.5&&R2d>=5.4) for(const yw of R2w>=4.6?[0,PI/2]:[PI/2]){ const hx=yw?1.55:2.1,hz=yw?2.1:1.5;
    for(let pz=R2[1]+hz-.05;pz<=R2[3]-hz-.4&&!pool;pz+=.45){ if(!c.fitsBox(px,pz,hx,hz)) continue; pool=c.tryPut('pooltable',px,pz,yw,{col:T.wood}); if(!pool) continue;
      VL.look(c,...c.at(pool,0,1.25),'Play a frame of pool',FOOD.SAY.pool,{it:pool,sfx:'click',r:1.2}); FOOD.hold(c,px,pz,hx-.1,hz-.05).pool=true; } if(pool) break; }
  // seats: benches and tables all along the far wall where it is free, and on the street wall clear of the corner (so
  // every seat can be got at); a drinking shelf where the far side is too narrow for tables
  const fw=sb==='left'?x1:x0,room2=abs(fw-ax)+.85,pd=1.75;
  let farN=0; if(room2>=2.45){ let last=-99; for(let z=M.z0+.75;z<=z1-.75;z+=.4){ if(z-last<1.9) continue; const s=FOOD.pubSeat(c,main,other,VL.tOf(c,main,other,fw,z),{col:T.wood}); if(s){ sets.push(s); last=z; farN++; } }
    for(const k of [0,1]){ const x=fw+(sb==='left'?-1:1)*(pd+.75+.65+k*1.45),t=VL.tOf(c,main,'front',x,z1); if(t<=.02||t>=.98) continue; const s=FOOD.pubSeat(c,main,'front',t,{col:T.wood}); if(s) sets.push(s); } }
  else if(room2>=1.3) for(const t of [.3,.65]){ const lg=c.fit('counter',main,other,t,{w:1.4,d:.3,h:1.05,col:T.wood,top:T.wood,panels:false}); if(lg) sets.ledges=(sets.ledges||[]).concat(lg); }
  // a narrow pub sits its drinkers past the street end of the bar: a bench under the window, and little tables round the door
  if(!farN&&bar&&W<4.4&&z1-ze>=2.6){ const za=ze+.95; for(const t of [.12,.88,.3,.7]){ const s=FOOD.pubSeat(c,main,'front',t,{col:T.wood}); if(s){ sets.push(s); break; } }
    if(!T.barrels){ for(let z=za+.7;z<=z1-.75;z+=.3){ const s=FOOD.pubSeat(c,main,other,VL.tOf(c,main,other,fw,z),{col:T.wood}); if(s){ sets.push(s); break; } }
      sets.push(...FOOD.zone(c,x0+.1,x1-.1,za,z1-.3,{two:{round:true,w:.66,n:2,a0:PI/2,col:T.wood,chair:'stool',chairCol:T.wood},step2:1.3,fill2:true})); }
    else { const P=[]; for(let z=z1-1.3;z>=ze+1.25&&P.length<3;z-=.3) for(let x=x0+.85;x<=x1-.85+1e-6&&P.length<3;x+=.3) if(P.every(([a,b])=>abs(a-x)>1.9||abs(b-z)>2.2)&&(barrel(x,z,true)||barrel(x,z,false))) P.push([x,z]); } }
  // the jukebox: on the far or back wall, else by the street end of the bar (a cellar behind lets the staff out that way),
  // else a little wall-box over the seats where there is no floor for a whole one
  const jt=[.15,.85,.5,.3,.7,.4,.6],jo={off:!open},jb=VL.wall(c,'jukebox',main,[other,'back'],jo,jt)||VL.wall(c,'jukebox',main,[sb],jo,bend([0,.5,1],.4))||VL.wall(c,'jukebox',main,['front'],jo,[.08,.92,.2,.8])
    ||FOOD.hangAt(c,main,[other,'back','front'],[.5,.3,.7,.15,.85,.4,.6],1.2,'food_wallbox',{off:!open})||FOOD.hangAt(c,main,[sb],bend([0,.5,1],.25),1.2,'food_wallbox',{off:!open});
  if(jb){ if(open) VL.on(c,jb,'Choose a song',{menu:FOOD.jukebox,d:.5,r:1.45}); else VL.lookAt(c,jb,'Look at the jukebox',jb.kind==='jukebox'?FOOD.SAY.jukeOff:FOOD.SAY.boxOff,{d:.5,r:1.45}); }
  FOOD.board(c,main,[other,'back',sb],[.5,.3,.7,.85,.15],1.35,{w:.8,h:.6,kind:'black'},'Read the price list',FOOD.SAY.prices);
  if(!dart||FOOD.sp(c,[0,1,1],11)) FOOD.board(c,main,[other,'back','front'],[.5,.3,.7,.15,.85],min(1.9,c.H-.75),{piece:'tvwall',w:.8,tint:open?[.55,.8,.5]:[.035,.04,.045],s:7,off:!open},open?'Watch the telly':'Look at the telly',open?FOOD.SAY.racing:FOOD.SAY.tvOff);          // (switched off at the wall when shut)
  // the middle: what is left between the seats along the far wall and the way along the stools
  const mx0=sb==='left'?ax:(farN?x0+pd+.7:R2[0]),mx1=sb==='left'?(farN?x1-pd-.7:R2[2]):ax;
  if(T.barrels){ const x=(mx0+mx1)/2,al=mx1-mx0<1.95;          // (too narrow for a stool each side: one at each end instead)
    for(let z=R2[3]-1.0,last=99;z>R2[1]+.6;z-=.3) if(last-z>=(al?2.2:1.9)&&barrel(x,z,al)) last=z; }
  else if(mx1-mx0>=1.9) sets.push(...FOOD.zone(c,mx0,mx1,R2[1],R2[3],{four:{round:true,w:.72,n:3,a0:0,col:T.wood,chair:'stool',chairCol:T.wood},two:{round:true,w:.66,n:2,a0:PI/2,col:T.wood,chair:'stool',chairCol:T.wood},need4:2.3,step4:2.1,step2:1.9,fill2:true}));
  else if(mx1-mx0>=.8) sets.push(...FOOD.zone(c,mx0,mx1,R2[1],R2[3],{two:{w:.6,d:.6,h:1.05,n:2,col:T.wood,chair:'barstool',chairCol:T.seat},step2:2.0}));
  // and tables along the far wall wherever its benches could not go (windows to the floor, the pool table's end)
  const ZO={four:{round:true,w:.72,n:3,a0:0,col:T.wood,chair:'stool',chairCol:T.wood},two:{round:true,w:.66,n:2,a0:PI/2,col:T.wood,chair:'stool',chairCol:T.wood},need4:2.3,step4:2.1,step2:1.9};
  if(farN&&!T.barrels){ const a=sb==='left'?x1-pd-.6:x0+.1,b=sb==='left'?x1-.1:x0+pd+.6; sets.push(...FOOD.zone(c,a,b,R2[1],R2[3],ZO)); }
  // a pool table that has left the drinkers hardly anywhere to sit goes, and tables stand where it was
  if(pool&&sets.reduce((n,s)=>n+s.chairs.length,0)<8){ c.drop(pool); pool=null; for(const it of [...c.items]) if(it.pool) c.drop(it); if(!T.barrels) sets.push(...FOOD.zone(c,R2[0],R2[2],R2[1],R2[3],ZO)); }
  if(dart&&dart.hold) c.drop(dart.hold); for(const it of [...c.items]) if(it.pool) c.drop(it);
  if(T.candles) for(const s of sets) if(s.table) FOOD.bottleCandle(c,s.table);
  if(T.key==='cellar'&&sets.length){ const s=sets[0]; VL.look(c,...c.at(s.table,0,.9),'Read the carvings',FOOD.SAY.carvings,{it:s.table,r:1.3}); }
  if(bd){ for(const k of [0,1,2,3]){ const p=VL.spot(c,cellar); if(!p) break; c.tryPut(k%3===2?'crate':'barrel',p[0],p[1],0,{col:0x6b4630,s:.85}); } }
  FOOD.decor(c,main,{n:c.ri(2,4),hang:T.key==='boiler'?['picture','clock']:['picture','picture','mirror','clock'],plantP:T.key==='boiler'||T.key==='cellar'?0:.5});
  // people
  const who=(k=.4)=>T.who&&c.chance(k)?T.who:undefined,mix=()=>{ const d=who(.25); return d?PEDLOOK[d]:undefined; },regL=[...T.reg,...FOOD.SAY.regular],LL=FOOD.sp(c,['Landlord','Landlady'],15),LLd=LL==='Landlady'?'food_landlady':'food_landlord';          // (the same one on every visit)
  if(open){
    const boss=bar?VL.behind(c,bar,{dx:-L/4,role:LL,dress:LLd,menu,verb:'Order from'}):null;
    if(bar&&c.busy>.45&&L>3) VL.behind(c,bar,{dx:L/4,role:'Barmaid',dress:'food_barman',menu,verb:'Order from'});
    if(!boss){ const p=VL.spot(c,main); if(p) c.npc({x:p[0],z:p[1],yaw:0,role:LL,dress:LLd,menu,verb:'Order from'}); }
    const nReg=round(stools.length*min(.85,.2+c.busy*.7)); for(const st of FOOD.shuffle(c,stools).slice(0,nReg)) FOOD.sitAs(c,st,0,{role:'Regular',lines:regL,dress:who()||'food_civvy'},FOOD.drink);
    if((h>=23||h<2)&&sets.length){ const s=c.pick(sets),ch=s.chairs.find(q=>q&&q.kind!=='bench'&&!(q.taken&&q.taken.size)); if(ch) FOOD.sitAs(c,ch,0,{role:'Regular',lines:FOOD.SAY.drunk,dress:'food_civvy'},FOOD.slump); }
    const nSeat=sets.reduce((a,q)=>a+q.chairs.reduce((b,ch)=>b+(ch?ch.seats.length:0),0),0); c.fill(sets,min(.5,11/max(1,nSeat)),{role:'Drinker',lines:regL,look:mix,dress:'food_civvy'});
    for(const lg of sets.ledges||[]) if(c.chance(c.busy)){ const [x,z]=c.at(lg,c.rr(-.4,.4),.15+.35); if(c.canStand(x,z)) c.npc({x,z,yaw:lg.yaw+PI,role:'Drinker',pose:'lean',lines:regL,dress:who()||'food_civvy'}); }
    if(dart&&c.busy>.35){ const [ox,oz]=VL.front(c,dart,2.6); if(c.canStand(ox,oz)) c.npc({x:ox,z:oz,yaw:dart.yaw+PI,role:'Darts player',pose:'work',lines:['Shh. I’m on a double.','Thirty years I’ve played. I’ve hit the board most of them.','Stand back. Not that far. Further.']}); }
    VL.seats(c,[...sets,...stools.map(s=>({chair:s}))],.9);
  } else if(prep||count){
    if(prep){ const p=cellar&&VL.spot(c,cellar); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:LL,dress:LLd,pose:'work',lines:FOOD.SAY.cellarman}); else if(bar) VL.behind(c,bar,{role:LL,dress:LLd,pose:'work',lines:FOOD.SAY.cellarman}); }
    if(prep){ const p=VL.spot(c,main,R2)||VL.spot(c,main); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Cleaner',dress:'cleaner',pose:'work',lines:FOOD.SAY.pubCleaner}); }
    let counted=false; if(count&&sets.length){ const s=sets.find(q=>q.table&&q.table.kind!=='barrel')||sets[0],ch=s.chairs.find(q=>q&&!(q.taken&&q.taken.size)); if(ch){ counted=!!c.sit(ch,0,{role:LL,dress:LLd,lines:FOOD.SAY.barShut}); FOOD.paperwork(c,s.table); } }
    if(count&&!counted&&bar) VL.behind(c,bar,{role:LL,dress:LLd,lines:FOOD.SAY.barShut});          // no table: the takings counted on the bar
    VL.seats(c,sets,.5);
  } else VL.seats(c,sets,.4);
}};

// ================================================================ bakery: the bread on the wall behind the counter, cakes under glass, the bakehouse behind
// wooden shelving full of loaves (o.full: how much of it is still there, 0..1)
FURN.food_breadwall={w:1.4,d:.5,h:1.8,front:.5,build(m,o,it,c){ const w=o.w||1.4,h=o.h||1.8,W=fc(o.col||FM.oak),Wk=fc(0xa8844e),r=rg(c),full=o.full??1;
  m.box(0,0,-.235,w/2,h,.015,W); for(const s of [-1,1]) m.box(s*(w/2-.02),0,0,.02,h,.25,W); m.box(0,0,0,w/2,.12,.25,W); m.box(0,h-.03,0,w/2,.03,.25,W,0,63);
  for(let i=0;i<4;i++){ const y=.12+i*.41; m.box(0,y,0,w/2-.04,.02,.23,Wk,0,63); m.box(0,y,.215,w/2-.04,.07,.015,Wk,0,15);
    for(const zz of i===1?[0]:[-.1,.09]) for(let x=-w/2+.14;x<w/2-.12;x+=.2+r()*.04){ if(r()>full) continue; const k=r(),xx=x+.04+(zz>0?.05:0);
      if(i===1) m.tube([x-.05,y+.05,-.16],[x+.03,y+.05,.18],.038,6,fc(0xd09a4a));
      else if(k<.45) m.blob(xx,y+.08,zz,.115,.065,.085,fc(0xc8843a),floor(r()*99),.15,0);
      else if(k<.8) m.blob(xx,y+.085,zz,.09,.075,.09,fc(0xa8622a),floor(r()*99),.12,0);
      else m.box(xx,y+.02,zz,.1,.11,.07,fc(0xd9a65e)); } } }};
// a low stepped stand of bread baskets for the shop window
FURN.food_basket={w:1.0,d:.55,h:.6,build(m,o,it,c){ const w=o.w||1.0,W=fc(o.col||FM.pine),Wk=fc(0xa8844e),r=rg(c),full=o.full??1;
  m.box(0,0,-.13,w/2,.5,.14,W); m.box(0,0,.14,w/2,.26,.13,W);
  for(const [y,z] of [[.5,-.13],[.26,.14]]) for(let x=-w/2+.18;x<w/2-.12;x+=.3){ m.cyl(x,y,z,.1,.12,.07,10,Wk,false); m.cyl(x,y+.005,z,.1,.1,.004,10,FM.paper); if(r()<full) m.blob(x,y+.1,z,.1,.06,.085,fc(r()<.5?0xc8843a:0xa8622a),floor(r()*99),.15,0); }
  m.box(w/2-.14,.26,.272,.07,.05,.004,FM.paper,0,1); }};
// the baker's bench: a thick wooden top dusted with flour, dough balls, a rolling pin, the scraper, the scales; sacks underneath
FURN.food_bench={w:2.0,d:.9,h:.92,front:.7,build(m,o,it,c){ const w=o.w||2.0,d=o.d||.9,W=fc(o.col||FM.pine);
  m.box(0,.86,0,w/2,.06,d/2,W,0,63); legs4(m,w/2-.04,d/2-.04,.86,.045,W); m.box(0,.14,0,w/2-.08,.025,d/2-.08,W,0,63); m.box(0,.921,0,w/2-.12,.002,d/2-.1,fc(0xf6f2e8),0,16);
  for(let i=0;i<8;i++) m.blob(-w/2+.3+(i%4)*.2,.96,-.16+floor(i/4)*.2,.07,.04,.07,fc(0xf0e4cc),i,.08,0);
  m.tube([.05,.955,.22],[.45,.955,.2],.03,8,fc(0xc79a64)); m.box(.55,.92,-.05,.11,.012,.08,FM.steel,0,63); m.cyl(w/2-.3,.92,-.18,.11,.14,.08,12,FM.steel,false); m.box(w/2-.28,.92,.2,.09,.05,.09,FM.white);
  for(let i=0;i<3;i++) m.blob(-.4+i*.4,.25,0,.18,.09,.16,fc(0xeae3d3),i+11,.06,1); }};
Object.assign(PEDLOOK,{ food_counter:()=>makeLook({top:pick([0xe8b4b8,0x9cb8d0,0xd9c3a0,0xb8d0b0,0xc9a0c0],R),bot:pick([0x2e3440,0x4a4136,0x2b2b2d],R),acc:0xf4f2ec,wear:[R()<.5?'trouser':'skirt','waist','sleeve',pick(['bun','hairS','hairL'],R)]}) });   // a white tabard over the shop's colours
Object.assign(FOOD.SAY,{
  baker:['Up at three. The bread doesn’t rise on its own. Well, it does, but it likes to be watched.','Flour gets everywhere. I found some in a letter I hadn’t opened yet.',
    'The sourdough starter is older than my marriage. Better tempered, too.','Knock on the bottom of a loaf. If it sounds hollow, it’s done. The same goes for most people.',
    'Don’t open the oven to look. It sulks for an hour.','I go to bed when everyone else has lunch. I haven’t seen a sunset in eleven years.','Bread is flour, water, salt and patience. Two of those I can buy wholesale.'],
  counter:['We’re shut. The bread’s gone, and so, very nearly, am I.','Everything sold by two. You should see the queue at seven. Actually, you shouldn’t. It’s frightening.',
    'Come back at six tomorrow. Six in the morning. Yes, there is one.','I’m cashing up. Mostly crumbs and a button.','There’s one iced bun left, but it’s spoken for. By me.','The baker’s asleep. Don’t ring the bell. He hears it in his dreams.'],
  counterEarly:['We open at six. I’m just putting the bread out. It’s still warm. So am I.','Not yet. The till isn’t awake and neither am I.','You can wait outside with the others. There are always others.'],
  bakeQ:['I came in for one loaf. I’m leaving with a cake and no regrets.','They sell out of cheese twists by nine. I set an alarm.','Is the seeded one the one with seeds? I like to be sure.',
    'Every morning I say I’ll just have a coffee. Then the smell gets me.','My pasty has been cooling for twenty minutes. It’s still the temperature of the sun.','My doctor says to cut down on bread. My doctor has never been in here.'],
  smell:['Warm bread. Your shoulders drop an inch.','You smell crust, butter and something that is either cinnamon or happiness.','The smell follows you halfway down the street. It knows where you live.'],
  cakes:['Sponges, tarts and a trifle under a glass dome like a museum piece.','A cake shaped like the lighthouse. It leans, like the real one.','Custard slices, standing to attention. One éclair has clearly been looked at for too long.'],
  bakeBoard:['LOAF $3. BUNS $2. PASTIES $4. CAKE $4. Yesterday’s anything: make an offer.','At the bottom, underlined twice: “NO, WE DO NOT SLICE THE BAGUETTES.”','“Cakes to order for weddings, birthdays and anything in between.”'],
  oven:['A wall of heat. Your eyebrows reconsider their position.','Three decks of loaves, browning in perfect silence.','The oven ticks as it breathes. It has been lit for longer than anyone here has been alive.'],
  ovenCold:['The oven is off for once, ticking as it cools. Even ovens need a rest.','Cold steel and the ghost of this morning’s bread.'],
  dough:['You poke a ball of dough. It slowly forgives you.','Rack upon rack of dough, rising with the patience of a tide.','The trays are labelled in chalk: WHITE, RYE, SEEDED and, mysteriously, “GERALD”.'],
});
FOOD.BAKE={
  warm:{wall:['butter','cream'],floor:['checker','tile'],wood:FM.oak,top:FM.marble,shade:0x8a3f2a,sub:'Baked before you were awake. Possibly before you were born.'},
  crumb:{wall:['mint','sky','rose'],floor:['terrazzo','bigtile'],wood:FM.pale,top:FM.granite,shade:0x2f4a66,sub:'Everything leaves crumbs. That is how you know it was good.'}};
FOOD.bakeMenu=(c,T)=>VL.menu(c.name||'Bakery',T.sub,[VL.food('Crusty loaf',3,15,'Still warm. You tear the end off before you’re out of the door. Everyone does.'),
  VL.food('Iced bun',2,10,'An inch of icing on a bun of no fixed opinion.'),VL.food('Steak pasty',4,25,'Hot enough to remove your fingerprints. Worth it.'),
  VL.food('Slice of sponge cake',4,20,'Jam, cream and the quiet confidence of a cake that has won things.'),VL.food('Yesterday’s bread',1,5,'Half the price, twice the chew. Popular with ducks.')]);
VEN.bakery={name:'Bakery',ex:.8,hours:VL.open(6,15),busy:h=>h<6||h>=15?.1:.3+.7*max(exp(-((h-8)**2)/2.5),exp(-((h-12.5)**2)/3)),build(c){
  const nm=(c.name||'').toUpperCase(),T=FOOD.BAKE[nm.includes('CRUMB')?'crumb':nm.includes('WARM')?'warm':FOOD.sp(c,['warm','crumb'],5)],{x0,x1,z0,z1,W,D}=c,h=c.hour,open=c.isOpen,early=!open&&h>=3&&h<6,late=!open&&h>=15&&h<18,full=open?1:early?.4:late?.15:0,hot=open||early;
  // the staff end of the counter (and the bakehouse door) is the end away from the street door
  const d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2,dw=d0?d0.w:1.6,sd=lx>(x0+x1)/2?'left':'right',e=sd==='left'?1:-1,xs=sd==='left'?x0:x1,bd=clamp(D*.38,3.1,5.0),zb=z0+bd;
  const shop=c.room(x0,zb,x1,z1,{name:'shop',floor:FOOD.sp(c,T.floor,6),wall:FOOD.sp(c,T.wall,7),light:{kind:'pendant',col:'warm',k:open?1.3:early?(h>=5?.7:.3):late?.7:.3,shade:T.shade,n:[clamp(round(W/3.4),1,3),clamp(round((z1-zb)/3.4),1,3)]}});
  const bh=c.room(x0,z0,x1,zb,{name:'bakehouse',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:hot?1.45:.22,n:[clamp(round(W/4),1,3),1]}});
  c.link(shop,bh,{door:true,w:.9,at:xs+e*.75}); FOOD.sign(c,shop,'back',xs+e*.75,'STAFF ONLY',{col:T.shade});
  const menu=FOOD.bakeMenu(c,T);
  // the counter across the shop with a gap at the staff end; cakes under glass at the far end; the till by the gap
  const Lc=min(W-1.1,5.6),cz=zb+1.75,ca=xs+e*1.0,cb=ca+e*Lc,glass=Lc>=2.6?min(1.5,Lc*.38):0,cl=Lc-glass,tillX=e*(.45-cl/2);
  const counter=cl>=1?c.tryPut('counter',ca+e*cl/2,cz,0,{w:cl,d:.6,col:T.wood,top:T.top,till:tillX,stuff:false}):null;
  const cakes=glass?c.tryPut('glasscounter',cb-e*glass/2,cz,0,{w:glass,d:.6,goods:'cakes',col:T.wood}):null;
  if(cakes) VL.lookAt(c,cakes,'Look at the cakes',open?FOOD.SAY.cakes:['What’s left of today’s cakes, under the glass for the night. Tomorrow they’ll be half price and twice as popular.','Two slices of something chocolate and a lonely custard tart, waiting for the morning like everyone else.'],{d:.5});
  // bread on the wall behind it, the price board over the bread
  const sa=xs+e*1.45,L=abs(cb-sa),nS=max(0,floor((L+.05)/1.45)),shelves=[];
  for(let i=0;i<nS;i++){ const x=min(sa,cb)+(i+.5)*L/nS,it=c.fit('food_breadwall',shop,'back',VL.tOf(c,shop,'back',x,zb),{w:min(1.4,L/nS-.06),col:T.wood,full,keep:false}); if(it) shelves.push(it); }
  const bx=shelves.length?shelves.reduce((a,q)=>a+q.x,0)/shelves.length:(sa+cb)/2;
  let board=null; for(const dx of [0,.4,-.4,.8,-.8]){ board=c.hang('board',shop,'back',VL.tOf(c,shop,'back',bx+dx,zb),1.9,{w:min(1.6,max(.9,L*.5)),h:.55,kind:'black'}); if(board) break; }
  if(!board) board=c.hang('board',shop,sd==='left'?'right':'left',.7,1.5,{w:.8,h:.6,kind:'black'});
  if(board) VL.look(c,board.x,min(z1-1.2,cz+.8),'Read the price board',FOOD.SAY.bakeBoard,{it:board,r:1.4});
  // the window: baskets of bread either side of the door
  const baskets=[]; for(const t of [.1,.9,.28,.72]){ if(baskets.length>=3) break; const it=c.fit('food_basket',shop,'front',t,{w:1.0,full,col:T.wood,keep:false}); if(it) baskets.push(it); }
  // a few small tables for those who stay: either side of the way in, in front of the queue; and beyond the counter in a wide shop
  const za=cz+.3+1.6,zf=z1-.2,sets=[],T2={round:true,w:.62,n:2,a0:PI/2,chair:'cafechair',col:T.wood,chairCol:T.wood};
  if(W>=6.5){ for(const [xa,xb] of [[x0+.3,lx-dw/2-.45],[lx+dw/2+.45,x1-.3]]) if(xb-xa>=1.85) sets.push(...FOOD.zone(c,xa,xb,za,zf,{four:T2,two:T2,need4:1.9,step4:1.5,step2:1.5}));
    const xe=cb+e*.9,xf=sd==='left'?x1-.3:x0+.3; if(abs(xf-xe)>=1.85) sets.push(...FOOD.zone(c,min(xe,xf),max(xe,xf),zb+.4,za-.2,{four:T2,two:T2,need4:1.9,step4:1.5,step2:1.5})); }
  if(sets.length) VL.wall(c,'fridge',shop,['back'],{keep:false},sd==='left'?[.95,.88]:[.05,.12]);
  // a narrow shop: a ledge with stools down the wall away from the door, for a coffee and a bun
  if(W<6.5){ const sw=lx>(x0+x1)/2?'left':'right',zl0=za,zl1=z1-.5,lg=zl1-zl0>=1.6?c.fit('counter',shop,sw,VL.tOf(c,shop,sw,sw==='left'?x0:x1,(zl0+zl1)/2),{w:min(2.4,zl1-zl0),d:.32,h:1.05,col:T.wood,top:T.wood,panels:false,stuff:false,keep:false}):null;
    if(lg) for(let i=-1;i<=1;i++){ if(lg.o.w<2&&i===1) break; const [x,z]=c.at(lg,i*.72,.5); const st=c.tryPut('barstool',x,z,lg.yaw+PI,{into:lg,col:T.wood}); if(st) sets.push(st); } }
  // the bread is smelt from in front of whichever basket leaves most room to the nearest chair (a customer there would answer instead)
  { const chs=sets.flatMap(q=>q.chairs||[q]),smell=open||early?FOOD.SAY.smell:['A faint smell of this morning’s bread. Like a memory, but with crust.']; let best=null;
    for(const b of baskets) for(const d of [.5,.7,.9]){ const [x,z]=VL.front(c,b,d); if(!c.canWalk(x,z,.22)) continue; const cl=min(9,...chs.map(q=>hypot(q.x-x,q.z-z))); if(!best||cl>best.cl+.05) best={b,x,z,cl}; break; }
    if(best) VL.look(c,best.x,best.z,'Smell the bread',smell,{it:best.b,r:1.2}); else if(counter) VL.look(c,counter.x,cz+.85,'Smell the bread',smell,{r:1.2}); }
  FOOD.decor(c,shop,{n:c.ri(1,2),hang:['picture','clock','picture'],plantP:.25});
  // the bakehouse: the deck oven on the back wall, the bench in the middle, proving racks, the mixer, the flour
  let deck=VL.wall(c,'food_deck',bh,['back'],{w:W>=6?1.8:1.5,off:!hot,keep:false},sd==='left'?[.72,.5,.3]:[.28,.5,.7]);
  if(!deck) deck=VL.wall(c,'food_deck',bh,[...['left','right'].filter(q=>!c.ext[q]),'front',...['left','right'].filter(q=>c.ext[q])],{w:1.5,off:!hot,keep:true},[.5,.3,.7]);
  if(deck) VL.lookAt(c,deck,hot?'Feel the heat of the oven':'Look at the oven',hot?FOOD.SAY.oven:FOOD.SAY.ovenCold,{d:.6});
  const bench=VL.mid(c,'food_bench',bh,0,{w:min(2.0,W-2.8),keep:true,dz:.25});
  let nR=0; for(const [s,t] of [['left',.55],['right',.55],['left',.25],['right',.25],['back',sd==='left'?.1:.9]]){ if(nR>=(W>=7?3:2)) break; const it=c.fit('food_rack',bh,s,t,{kind:'dough',keep:true}); if(it){ if(!nR) VL.lookAt(c,it,'Poke the dough',FOOD.SAY.dough,{d:.45}); nR++; } }
  if(!nR&&bench) VL.look(c,...c.at(bench,(bench.o.w/2+.45)*e,0),'Poke the dough',FOOD.SAY.dough,{it:bench,r:1.2});
  VL.corners(c,'food_mixer',bh,{keep:true},sd==='left'?['br','rb','bl','lb']:['bl','lb','br','rb']); VL.corners(c,'food_sacks',bh,{keep:true},['lf','rf','fl','fr','bl','br']);
  c.fit('food_rack',bh,'front',VL.tOf(c,bh,'front',xs+e*1.75,zb),{kind:'bread',keep:true});
  // people
  const shopQ=()=>{ if(!counter) return; const tx=counter.x+tillX,n=min(4,round(c.busy*4*c.rr(.7,1.2))); let z=cz+.85; for(let i=0;i<n;i++,z+=.72){ const x=tx+c.rr(-.12,.12); if(c.canStand(x,z,.26)) c.npc({role:'Customer',dress:'food_civvy',x,z,yaw:PI,lines:FOOD.SAY.bakeQ}); } };
  const baker=(role,first)=>{ const it=first?bench:deck; let p=null; if(it){ const [x,z]=first?c.at(it,0,(it.o.d||.9)/2+.35):VL.front(c,it,.7); if(c.canStand(x,z,.25)) p=c.npc({role,dress:'food_baker',pose:'work',x,z,yaw:it.yaw+PI,lines:first?FOOD.SAY.baker:[...FOOD.SAY.baker].reverse()}); }
    if(!p){ const q=VL.spot(c,bh); if(q) p=c.npc({role,dress:'food_baker',pose:'work',x:q[0],z:q[1],yaw:c.rr(-PI,PI),lines:FOOD.SAY.baker}); } return p; };
  if(open){
    const as=VL.behind(c,counter||cakes,{role:'Shop assistant',dress:'food_counter',menu,verb:'Buy from',dx:counter?tillX:0});
    if(!as&&(counter||cakes)) VL.on(c,counter||cakes,'Buy bread',{menu});
    baker('Baker',true); if(W>=7&&c.busy>.5) baker('Apprentice',false);
    shopQ(); c.fill(sets,.5,{role:'Customer',lines:FOOD.SAY.bakeQ,dress:'food_civvy'}); VL.seats(c,sets,.8);
  } else if(early){
    baker('Baker',true); baker('Apprentice',false);
    if(h>=5&&shelves.length){ const s=shelves[0],[x,z]=c.at(s,0,.6); if(c.canStand(x,z,.25)) c.npc({role:'Shop assistant',dress:'food_counter',pose:'work',x,z,yaw:s.yaw+PI,lines:FOOD.SAY.counterEarly}); }
    VL.seats(c,sets,.5);
  } else if(late){
    const as=VL.behind(c,counter||cakes,{role:'Shop assistant',dress:'food_counter',pose:'work',lines:FOOD.SAY.counter,dx:counter?tillX:0}); if(as&&counter) FOOD.paperwork(c,{kind:'table',x:counter.x+tillX*.4,z:cz,o:{h:.996}});
    VL.seats(c,sets,.5);
  } else VL.seats(c,sets,.3);
}};

// ================================================================ pizza: the domed oven behind the counter, the pizzaiolo at his bench, boxes, checked cloths
// flat pizza boxes in two stacks (o.n boxes in the taller one)
FURN.food_boxes={w:.9,d:.46,h:1.1,build(m,o,it,c){ const r=rg(c),n=o.n||22,C=fc(0xeee3c8),Rd=fc(0xb02a1a);
  for(const [x,k] of [[-.22,n],[.23,max(4,round(n*(.4+r()*.4)))]]){ for(let i=0;i<k;i++){ const y=i*.045,tw=(r()-.5)*.08; m.box(x,y,0,.21,.04,.21,C,tw); if(i%3===0) m.box(x,y+.012,.211,.08,.016,.002,Rd,tw,1); } } }};
// a heated display of pizza by the slice: a steel base, a glass case, two pizzas cut into eight
// a wire rack of takeaway menus on the wall by the door
FURN.food_menurack={w:.34,d:.08,h:.46,col:false,flat:true,build(m){ const W=FM.chrome,R=fc(0xb02a1a); m.box(0,0,.012,.17,.46,.008,W,0,63);
  for(const y of [.04,.25]){ m.box(0,y,.055,.16,.01,.04,W,0,63); m.box(0,y,.094,.16,.07,.004,W,0,63); for(let i=0;i<3;i++) m.box(-.1+i*.1,y+.01,.06,.042,.17,.005,i===1?FM.white:R,0,1|2|16); } }};
FURN.food_slices={w:1.2,d:.6,h:1.35,front:.6,build(m,o,it,c){ const w=o.w||1.2,r=rg(c); m.box(0,0,0,w/2,.95,.3,FM.steel); m.box(0,.95,0,w/2,.02,.3,FM.dgrey,0,63); m.box(0,.12,.301,w/2-.05,.7,.004,fc(0xb02a1a),0,1);
  for(const s of [-1,1]){ const x=s*w/4; m.cyl(x,.97,0,.2,.2,.012,16,FM.steel); if(o.off) continue; m.cyl(x,.982,0,.18,.18,.012,16,fc(0xd9a65e)); m.cyl(x,.994,0,.155,.155,.004,16,fc(r()<.5?0xb83a22:0xc9502f));
    for(let i=0;i<7;i++){ const a=i/7*TAU+r(); m.cyl(x+sin(a)*.09,.998,cos(a)*.09,.025,.025,.004,8,fc(s<0?0xf2e6c0:0x8a2a2a)); } for(let i=0;i<4;i++) m.box(x,.999,0,.18,.002,.004,fc(0x7a4a20),i*PI/4,16); }
  // the case: clear glass front, ends and top on a chrome frame (so the pizzas show from the queue), sliding clear doors at the back for the server
  m.box(0,.97,.296,w/2-.014,.358,.004,FM.clear,0,1); m.box(0,.97,-.296,w/2-.014,.358,.004,FM.clear,0,2); for(const s of [-1,1]) m.box(s*(w/2-.006),.97,0,.004,.358,.29,FM.clear,0,12); m.box(0,1.326,0,w/2-.012,.004,.29,FM.clear,0,16);
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*(w/2-.012),.97,b*.288,.012,.372,.012,FM.chrome,0,15); for(const b of [-1,1]) m.box(0,1.33,b*.288,w/2,.012,.012,FM.chrome,0,63); for(const s of [-1,1]) m.box(s*(w/2-.012),1.33,0,.012,.012,.288,FM.chrome,0,63);
  m.box(0,.97,-.292,.01,.358,.008,FM.chrome,0,15); for(const s of [-1,1]){ m.box(s*.2,1.1,-.303,.035,.012,.006,FM.chrome,0,63); m.box(s*w/4,.972,.27,.06,.04,.003,FM.paper,0,1); m.box(s*w/4,.99,.274,.035,.008,.001,fc(0xb02a1a),0,1); }
  m.box(0,1.3,0,w/2-.05,.01,.02,o.off?FM.dgrey:{c:[1,.6,.3],m:MAT.GLOW,p:40},0,63); },light:o=>o.off?[]:[[0,0,1.25,.2,[1,.62,.35],1.2]]};          // o.off: shut, emptied and switched off
Object.assign(PEDLOOK,{ food_pizzastaff:()=>makeLook({top:pick([0xb02a1a,0x2f5a3a],R),bot:0x2b2b2d,shoe:0x111111,acc:0xf4f2ec,wear:['trouser','waist','sleeve',R()<.6?'cap':'hairS']}) });   // a white apron-tabard over the shop shirt
Object.assign(FOOD.SAY,{
  pizzaiolo:['Four hundred degrees in there. I haven’t felt cold since I was nineteen.','The dough rests for two days. I rest for two hours. The dough is the priority.',
    'Pineapple? I’ll make it. I won’t watch you eat it.','You spin the dough to stretch it. Also because people clap.','The oven came over from the mainland in nine pieces. It took four men and a priest to put it back together.',
    'Ninety seconds in the oven. Any longer and it becomes a roof tile.','My grandfather made pizza. My father made pizza. I tried accountancy for a week. Now I make pizza.'],
  pizzaPrep:['We open at eleven. The oven takes two hours to get hot. So do I.','Not yet. The dough is still thinking about it.','I’m lighting the oven. Stand back. No, further. It remembers people.'],
  pizzaShut:['We’re closed. The oven’s asleep. Let it lie.','Last pizza went out at midnight. On a bicycle. In the rain. Like a hero.','The tills are counted, the floor is mopped, and the cheese is under lock and key.','Come back at eleven. Bring an appetite and a napkin.','I’m not making you a pizza. I’m not even making me a pizza.','If you’re after the leftover crusts, the gulls got there first.'],
  pizzaQ:['They said twelve minutes. That was twelve minutes ago. I’m choosing to stay calm.','I’ve ordered for six people. There are two of us. We have a plan.',
    'The smell of the oven gets into your coat. I wear this coat on purpose.','I come here after every shift. The boxes have started to recognise me.',
    'Best pizza on the island. Also the only pizza on the island. Still the best.','I always say I’ll have a salad. Nobody believes me, least of all me.','We came in for a slice two hours ago. There may be pudding.'],
  pizzaOven:['Logs crackle in the mouth of the dome. The heat finds your face from three metres away.','A pizza goes in pale and comes out ninety seconds later, blistered and perfect. You applaud. Nobody else does.','The dome is black with a thousand evenings of soot. It looks very pleased with itself.'],
  pizzaOvenCold:['The oven is banked down for the night. A few embers glow, keeping one eye open.','Cold ash and a peel leaning against the dome. Tomorrow it starts again.'],
  pizzaBoard:['MARGHERITA. PEPPERONI. FOUR CHEESES. “THE HARBOUR”, which has anchovies and an attitude.','Underneath, smaller: “No, you cannot have it without the crust. The crust is load-bearing.”','“Ask about our family-size pizza. Then ask about our family-size stretcher.”'],
  slices:['Two pizzas under glass, cut into eights and keeping warm under a lamp, like sunbathers.','A slice of pepperoni has curled up at the edges. It is ready for you.','The cheese has set into an expression of great patience.'],
  leaflets:['A stack of takeaway menus. On the back, in biro: “Tuesday: 2 for 1. Wednesday: 2 for 2.”','You take a menu. It has a coffee ring on it already, like a seal of quality.','“Free delivery within the harbour. Beyond the harbour: a boat, and a conversation.”'],
});
FOOD.pizzaMenu=c=>VL.menu(c.name||'Pizza','Wood-fired in a dome older than the harbour wall.',[VL.food('Slice of margherita',3,15,'Folded in half, the proper way. Hot enough to brand cattle.'),
  VL.food('Slice of pepperoni',4,18,'The oil runs down your wrist. This is part of the experience.'),VL.food('Whole pizza',14,100,'Twelve inches of commitment. You could share it. You won’t.'),
  VL.food('Garlic bread',4,12,'Garlic, with a little bread for structure.'),VL.food('Can of lemonade',2,5,'Cold, sweet and slightly dented.')]);
VEN.pizza={name:'Pizza',ex:.8,hours:VL.open(11,24),busy:h=>h<11?.1:.3+.7*max(exp(-((h-13)**2)/2),exp(-((h-20.5)**2)/4)),build(c){
  const {x0,x1,z0,z1,W,D}=c,h=c.hour,open=c.isOpen,prep=!open&&h>=9&&h<11,shut=!open&&!prep,d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2,dw=d0?d0.w:1.6;
  const sd=lx>(x0+x1)/2?'left':'right',e=sd==='left'?1:-1,xs=sd==='left'?x0:x1,zk=D>=11.5?z0+2.2:z0,menu=FOOD.pizzaMenu(c);
  const wall=FOOD.sp(c,['ochre','cream','sage','rose'],4),floor=FOOD.sp(c,['checker','terrazzo','tile'],5);
  const main=c.room(x0,zk,x1,z1,{name:'pizzeria',floor,wall,light:{kind:'pendant',col:'warm',k:open?1.25:prep?.85:h<1?.6:.3,shade:FOOD.sp(c,[0xb02a1a,0x2f5a3a,0x2c3a36],6),n:FOOD.lgrid(W,z1-zk,3.3)}});
  let store=null; if(zk>z0){ const wc=W>=6?1.5:0; store=c.room(sd==='left'?x0:x0+wc,z0,sd==='left'?x1-wc:x1,zk,{name:'store room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:open||prep?1.2:.25,n:[1,1]}});
    c.link(store,main,{door:true,w:.85,at:xs+e*.6}); let wcr=null;
    if(wc){ wcr=c.room(sd==='left'?x1-wc:x0,z0,sd==='left'?x1:x0+wc,zk,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:open||prep||h<1?1.1:.15,n:[1,1]}}); c.link(store,wcr,{door:true,w:.75}); }
    VL.store(c,store,{goods:'cans',crates:1,max:2}); VL.corners(c,'food_sacks',store,{keep:true},['br','bl','fr','fl']); if(wcr!==null) FOOD.wc(c,wcr); }
  // the counter run across the room from the staff gap: the till, the slices under glass, the pizzaiolo's bench
  const M=c.R(main),zc=M.z0+.06+1.6+1.0+.35,ca=xs+e*1.0,room=W-1.1,wl=W>=6.4,parts=[['counter',1.2],...(wl?[['food_slices',1.2]]:[]),['food_dough',1.8]];
  const out={}; let x=ca; for(const [k,w] of parts){ if(abs(x-xs)+w>W-.05) break; out[k]=c.tryPut(k,x+e*w/2,zc,0,k==='counter'?{w,d:.7,till:e*(-w/2+.4),col:FM.dark,top:FM.marble,stuff:false}:{w,off:k==='food_dough'?shut:!open}); x+=e*w; }
  const rest=W-.05-abs(x-xs); if(rest>=.7) c.tryPut('counter',x+e*rest/2,zc,0,{w:rest,d:.7,col:FM.dark,top:FM.marble,panels:false,stuff:false});
  const till=out.counter,dough=out.food_dough,sl=out.food_slices;
  if(till) c.put('food_boxes',till.x+e*.3,zc-.12,0,{y:1.02,n:9,col:false});
  if(sl) VL.lookAt(c,sl,'Look at the slices',open?FOOD.SAY.slices:['The slice cabinet is empty and switched off. It looks cold and a little embarrassed.'],{d:.5});
  // the oven on the back wall behind the bench (or the far side wall); boxes, a fridge and the sink behind the counter
  const hot=open||prep,ox=dough?dough.x:xs+e*(W-1.3); let oven=c.fit('food_oven',main,'back',VL.tOf(c,main,'back',ox,M.z0),{off:!hot,keep:false});
  if(!oven) oven=VL.wall(c,'food_oven',main,['back'],{off:!hot,keep:false},sd==='left'?[.75,.6,.5,.3]:[.25,.4,.5,.7]);
  if(!oven){ const fs=sd==='left'?'right':'left'; for(const dz of [.92,1.0,1.1]){ oven=c.fit('food_oven',main,fs,VL.tOf(c,main,fs,sd==='left'?x1:x0,M.z0+dz),{off:!hot,keep:false}); if(oven) break; } }
  if(!oven) oven=c.tryPut('food_oven',ox,M.z0+.06+.82,0,{off:!hot});
  if(oven) VL.look(c,oven.x,zc+.8,hot?'Feel the heat of the oven':'Look at the oven',hot?FOOD.SAY.pizzaOven:FOOD.SAY.pizzaOvenCold,{it:oven,r:1.3});
  VL.wall(c,'fridge',main,['back'],{col:FM.steel,keep:false},sd==='left'?[.32,.25,.4]:[.68,.75,.6]);
  c.fit('food_boxes',main,sd==='left'?'left':'right',VL.tOf(c,main,sd,xs,M.z0+.9),{n:24,keep:false});
  // the menu board over the till end of the back wall, read from the counter
  let board=null; for(const dx of [1.8,2.3,1.3,2.8]){ board=c.hang('board',main,'back',VL.tOf(c,main,'back',xs+e*dx,M.z0),1.55,{w:1.2,h:.75,kind:'black'}); if(board) break; }
  if(board) VL.look(c,board.x,zc+.75,'Read the menu board',FOOD.SAY.pizzaBoard,{it:board,r:1.3});
  else { board=FOOD.board(c,main,[sd==='left'?'right':'left',sd],[.6,.5,.7,.4,.8],1.5,{w:1.0,h:.7,kind:'black'},'Read the menu board',FOOD.SAY.pizzaBoard); }
  // tables with checked cloths either side of the way in; a bench for those waiting for a takeaway
  const zq=zc+.35+1.5,sets=[],four={w:1.1,d:.8,n:4,cloth:0xf4f2ec,col:FM.dark,chair:'chair',chairCol:FM.dark,seat:0xb02a1a},two={w:.72,d:.72,n:2,cloth:0xf4f2ec,col:FM.dark,chair:'chair',chairCol:FM.dark,seat:0xb02a1a};
  const wait=c.fit('bench',main,sd==='left'?'right':'left',VL.tOf(c,main,sd==='left'?'right':'left',sd==='left'?x1:x0,zq-.55),{w:1.3,back:true,col:FM.dark,keep:false});
  for(const [xa,xb,wl2] of [[x0+.3,lx-dw/2-.4,'left'],[lx+dw/2+.4,x1-.3,'right']]) if(xb-xa>=1.4) sets.push(...FOOD.zone(c,xa,xb,zq+(wait&&((wl2==='right')===(sd==='left'))?.5:0),z1-.3,{four,two,wall:wl2,need4:2.4,step4:2.2,step2:1.9}));
  for(const s of sets){ FOOD.checks(c,s,0xb02a1a); if(open) FOOD.bottleCandle(c,s.table); }
  // the takeaway menus: a rack on the wall beside the door (not at the till, where you stand to order)
  let rack=null; if(d0) for(const s of [-1,1]){ const rx=lx+s*(dw/2+.32); if(!c.canWalk(rx,z1-.62,.22)) continue; rack=c.hang('food_menurack',main,'front',VL.tOf(c,main,'front',rx,z1),1.0); if(rack) break; }
  if(rack) VL.lookAt(c,rack,'Take a menu',FOOD.SAY.leaflets,{r:.95,d:.4}); else if(till) VL.look(c,till.x+e*.75,zc+.62,'Take a menu',FOOD.SAY.leaflets,{it:till,r:.7});
  FOOD.decor(c,main,{n:c.ri(2,3),hang:['picture','picture','clock'],plantP:.4});
  // people (those waiting for an order stand back from the counter, so the slices and the oven can still be seen to from the glass)
  const cust=FOOD.SAY.pizzaQ;
  if(open){
    const pz=dough?VL.behind(c,dough,{role:'Pizzaiolo',dress:'food_pizzaiolo',pose:'work',lines:FOOD.SAY.pizzaiolo}):null;
    const cs=VL.behind(c,till||sl||dough,{role:'Server',dress:'food_pizzastaff',menu,verb:'Order from',dx:till?e*(-.6+.4):0,gap:.25}); if(!cs&&(till||dough)) VL.on(c,till||dough,'Order',{menu});
    if(!pz&&oven){ const [px,pz2]=VL.front(c,oven,.6); if(c.canStand(px,pz2)) c.npc({role:'Pizzaiolo',dress:'food_pizzaiolo',pose:'work',x:px,z:pz2,yaw:oven.yaw+PI,lines:FOOD.SAY.pizzaiolo}); }
    if(c.busy>.55&&oven&&dough){ const [px,pz2]=VL.front(c,oven,.55); if(c.canStand(px,pz2,.25)) c.npc({role:'Cook',dress:'food_pizzaiolo',pose:'work',x:px,z:pz2,yaw:oven.yaw+PI,lines:[...FOOD.SAY.pizzaiolo].reverse()}); }
    const nq=min(3,round(c.busy*3*c.rr(.6,1.2))); for(let i=0;i<nq;i++){ const x=(till?till.x:ca)+e*(.6+i*.75)+c.rr(-.08,.08),z=zc+.35+1.05+c.rr(0,.2); if(c.canStand(x,z,.26)) c.npc({role:'Customer',dress:'food_civvy',x,z,yaw:PI+c.rr(-.3,.3),lines:cust}); }
    if(wait&&c.chance(.4+c.busy*.5)) c.sit(wait,0,{role:'Customer',lines:cust,dress:'food_civvy'});
    c.fill(sets,min(.55,10/max(1,sets.length*3.4)),{role:'Customer',lines:cust,dress:'food_civvy'}); VL.seats(c,[...sets,wait],.8);
  } else if(prep){
    const pz=dough?VL.behind(c,dough,{role:'Pizzaiolo',dress:'food_pizzaiolo',pose:'work',lines:[...FOOD.SAY.pizzaPrep,...FOOD.SAY.pizzaiolo]}):null;
    if(!pz){ const p=VL.spot(c,main,[M.x0+.4,M.z0+.4,M.x1-.4,zc-.5]); if(p) c.npc({role:'Pizzaiolo',dress:'food_pizzaiolo',pose:'work',x:p[0],z:p[1],yaw:PI,lines:FOOD.SAY.pizzaPrep}); }
    VL.seats(c,[...sets,wait],.5);
  } else {
    if(h<1||h>=23.5){ const p=VL.spot(c,main,[x0+.5,zq,x1-.5,z1-1]); if(p) c.npc({role:'Server',dress:'food_pizzastaff',pose:'work',x:p[0],z:p[1],yaw:c.rr(-PI,PI),lines:FOOD.SAY.pizzaShut}); }
    VL.seats(c,[...sets,wait],.4);
  }
}};

// ================================================================ diner: the long counter with fixed stools, the griddle and the coffee behind it, booths down the wall
// a pie on a glass cake stand, a slice gone (for standing on a counter: put it with o.y)
FURN.food_piestand={w:.36,d:.36,h:.24,col:false,build(m,o){ const P=fc(o.pie||0xc8843a); m.cyl(0,0,0,.07,.04,.1,10,FM.glass); m.cyl(0,.1,0,.17,.17,.012,16,FM.glass); m.cyl(0,.112,0,.145,.135,.055,14,P); m.cyl(0,.167,0,.135,.13,.006,14,fc(o.fill||0x8a2a2a));
  for(let i=0;i<6;i++){ const a=i/6*TAU; m.box(sin(a)*.07,.172,cos(a)*.07,.004,.002,.07,fc(mulc(P.c,.8)),a,16); } m.box(.09,.112,.09,.06,.062,.06,FM.glass,PI/4); }};
// ketchup, mustard and a napkin box for a counter or a table top at height y (in a build)
FOOD.condiments=(m,x,y,z,yaw=0)=>{ const ca=cos(yaw),sa=sin(yaw),P=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca]; let [a,b]=P(-.08,0); m.cyl(a,y,b,.028,.024,.15,8,fc(0xb02a1a)); m.cyl(a,y+.15,b,.012,.005,.04,6,fc(0xb02a1a));
  [a,b]=P(-.01,.02); m.cyl(a,y,b,.028,.024,.15,8,fc(0xd9b22e)); m.cyl(a,y+.15,b,.012,.005,.04,6,fc(0xd9b22e)); [a,b]=P(.09,0); m.box(a,y,b,.05,.11,.045,FM.chrome,yaw); m.box(a,y+.11,b,.035,.015,.03,FM.white,yaw); };
FOOD.DINER={
  copper:{wall:['cream','butter'],floor:['checker'],booth:0xa8402c,top:0xe9e4da,front:0xb87333,ceil:0xf2e6cc,sub:'Copper pans. Cast-iron opinions. Breakfast until we drop.'},
  lunch:{wall:['mint','sky'],floor:['terrazzo','checker'],booth:0x2f6f6b,top:0xf3f1ec,front:0x7fb5a4,ceil:0xf2efe8,sub:'Breakfast all day. Lunch all afternoon. Patience all evening.'}};
Object.assign(FOOD.SAY,{
  dinerPorter:['Hash browns by the sackful. I peel, I grate, I dream in hash browns.','The fryer oil gets changed on Mondays. Today is not Monday. Don’t look at it.','Ketchup bottles get topped up from the big tin. Nobody knows. Now you know.','Plates, mugs, pie dishes, plates. Mugs come back with lipstick. Pie dishes come back licked.'],
  shortorder:['Two over easy, one sunny side up, and a man at table four who wants them “how they come”. They come how I say.','This griddle has been seasoned by thirty years of bacon. Don’t touch it. Don’t even look at it hard.',
    'Order up! No, not you. You haven’t ordered. Order something and then I’ll shout.','Hash browns are an art. Mine are a sculpture.','I can crack four eggs at once. I don’t, because it frightens the waitress.','The secret ingredient is butter. The other secret ingredient is more butter.'],
  dinerShut:['We open at six. The coffee’s on. It’s always on. It has never once been off.','Sit anywhere you like once we’re open. Not there. That’s Harold’s stool.','I’m filling the ketchup bottles. All forty of them. It’s my meditation.',
    'The griddle takes twenty minutes to heat up. The cook takes forty.','If you want pie at this hour, you’ll have to fight the cook for it.','Twenty years I’ve worked here. Never late, never early. Six o’clock exactly.'],
  waitress:['More coffee? That wasn’t a question, love. Hold your cup still.','Pie’s good today. Pie’s good every day. That’s the thing about pie.','Booth seven has been reading the same newspaper since Tuesday. He tips well.','I walk eleven miles a shift and I’ve never once left the building.'],
  dinerQ:['Same breakfast, same stool, every day for eleven years. It’s not a rut. It’s a tradition.','They’ve refilled my coffee nine times. I can hear colours.','The pie of the day is the same as yesterday’s. Yesterday’s was very good.',
    'I came in for a quick coffee in March.','Best breakfast on the island. Served all day, so I eat it all day.','The jukebox only plays one song. It’s a good song. It was a good song.'],
  pies:['Apple, cherry and one labelled “The Other One”. Nobody will tell you what the other one is.','A pie the size of a cartwheel, a slice missing like a door left open.','The meringue on the lemon pie stands a good four inches tall. It is braver than you.'],
  griddle:['Bacon, eggs and a row of pancakes, all hissing in close harmony.','The cook flips three eggs without looking. One lands on a plate. Two land on toast. All three were planned.','Steam, smoke and the smell of a breakfast that will see you through to Thursday.'],
  griddleCold:['The griddle is scraped clean and cooling, gleaming like it has never seen a sausage.'],
  specials:['TODAY: Meat loaf. Fish on Friday. Soup: “Yes.”','“All-day breakfast — ask about our all-night breakfast.” Underneath: “We don’t have an all-night breakfast.”','Pie of the day: the pie we have.'],
});
FOOD.dinerJuke=VL.menu('Jukebox','Chrome, coloured lights and a dent where someone kicked it in nineteen sixty-one.',[['Rock Around the Lighthouse','The whole diner taps one foot. The cook taps a spatula.'],['Blue Plate Special','A slow one. The waitress sways as she pours.'],['Twelve Bar Breakfast','You eat a little faster without meaning to.'],['Number 47','Nobody knows its name. Everybody knows the words.']].map(([t,d])=>VL.buy(t,1,'',()=>{ sfx.click&&sfx.click(); return d; })));
FOOD.dinerMenu=(c,T)=>VL.menu(c.name||'Diner',T.sub,[VL.food('All-day breakfast',11,100,'Eggs, bacon, sausage, beans, toast, mushrooms and a tomato for your conscience.'),
  VL.food('Mug of coffee',3,6,'Refilled until you leave or stop them. Nobody stops them.',{spice:25,d:'+6 health, and you sprint faster for a while'}),VL.food('Slice of pie',4,20,'Warm, with cream or ice cream. Saying “both” is allowed here.'),
  VL.food('Milkshake',4,12,'So thick the straw stands up on its own and refuses to leave.'),VL.food('Fried egg sandwich',5,30,'The yolk breaks on the first bite. Your shirt was always going to be part of this.')]);
VEN.diner={name:'Diner',ex:.8,hours:VL.open(6,24),busy:h=>h<6?.08:.25+.75*max(exp(-((h-8)**2)/2),exp(-((h-13)**2)/2),.7*exp(-((h-19.5)**2)/3)),build(c){
  const nm=(c.name||'').toUpperCase(),T=FOOD.DINER[nm.includes('COPPER')?'copper':nm.includes('LUNCH')?'lunch':FOOD.sp(c,['copper','lunch'],5)],{x0,x1,z0,z1,W,D}=c,h=c.hour,open=c.isOpen,prep=!open&&h>=5;
  const LO={kind:'pendant',col:'warm',k:open?1.3:prep?.75:.3,shade:T.booth,n:FOOD.lgrid(W,D-2.4,3.3)},MO={name:'diner',floor:FOOD.sp(c,T.floor,6),wall:FOOD.sp(c,T.wall,7),ceil:T.ceil,light:LO},menu=FOOD.dinerMenu(c,T);
  // the counter goes down a side wall without windows; the booths down the other
  const ok=['left','right'].filter(s=>!c.ext[s]),sb=ok.length===2?FOOD.sp(c,ok,9):ok[0]||FOOD.sp(c,['left','right'],9),e=sb==='left'?1:-1,xw=sb==='left'?x0:x1,other=sb==='left'?'right':'left',xo=sb==='left'?x1:x0;
  const bd=D>=9?clamp(D*.22,2.4,3.0):0,zb=z0+bd,ww=W>=8?2.8:1.5; let main,kit=null,zs,ze;
  if(bd){ main=c.room(x0,zb,x1,z1,MO); kit=c.room(sb==='left'?x0:x0+ww,z0,sb==='left'?x1-ww:x1,zb,{name:'kitchen',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:open||prep?1.5:.25,n:[1,1]}});
    c.link(kit,main,{door:true,w:.85,at:xw+e*.55}); FOOD.loos(c,sb==='left'?x1-ww:x0,z0,sb==='left'?x1:x0+ww,zb,main,{signCol:T.booth,k:open||prep?1.1:.15}); zs=zb+.95; }
  else { const N=VL.carve(c,sb==='left'?'br':'bl',1.6,2.0,MO,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:open||prep?1.1:.15,n:[1,1]}}); VL.dress(c,N.beside,{light:{...LO,n:[max(1,round((W-1.6)/3.3)),1]}});
    main=N.rest; c.link(N.nook,N.beside,{door:true,w:.75}); FOOD.wc(c,N.nook); zs=z0+.95; }
  const M=c.R(main); ze=min(z1-2.2,zs+7.2); if(W<4.85) ze=min(ze,zs+max(3.6,D*.35));          // (too narrow for booths beside the counter: they go past its end)
  const L=ze-zs,xb=xw+e*(.06+.31),xc=xw+e*(.06+.62+.95+.35);
  // behind the counter: the griddle, the coffee, the sink and the fridge, along the wall
  const back=[]; let z=zs+.1; for(const [k,w,o] of [['food_griddle',1.2,{}],['kitchen',1.2,{d:.62,sink:false,hob:false,stuff:true,col:FM.steel,top:FM.steel}],['kitchen',1.2,{d:.62,sink:true,hob:false,col:FM.steel,top:FM.steel}],['fridge',.66,{col:FM.steel}],['kitchen',1.2,{d:.62,col:FM.steel,top:FM.steel}]]){
    if(z+w>ze+.3) break; const it=c.tryPut(k,xb,z+w/2,e*PI/2,{w,...o,...(k==='kitchen'?{h:2.15}:{})}); if(it) back.push(it); z+=w+.02; }          // (h: the units carry their cupboards up the wall)
  const grid=back.find(q=>q.kind==='food_griddle'),coffee=back.find(q=>q.kind==='kitchen');
  if(coffee){ const [bx,bz]=c.at(coffee,-.25,-.08); c.put('food_brewer',bx,bz,coffee.yaw,{y:.92}); const [cx2,cz2]=c.at(coffee,.3,-.05); c.put('food_brewer',cx2,cz2,coffee.yaw,{y:.92}); }
  // the counter itself, its stools, the pies and the sauce bottles on it
  // (shortened from the back where its full length will not go: a passage through, say)
  let counter=null,cz=zs; while(ze-cz>=1.6&&!(counter=c.tryPut('counter',xc,(cz+ze)/2,e*PI/2,{w:ze-cz,d:.7,h:1.0,col:T.front,top:T.top,panels:true,stuff:false}))) cz+=.3;
  // along the counter, s runs from its kitchen end (by the griddle) to its street end (the pies and the till, no stools: what
  // you look at there is not behind somebody's back); u=pe*(s-Lc/2) is the same place in the counter's own terms
  const Lc=ze-cz,stools=[],pe=-e,U=s=>pe*(s-Lc/2),pz0=Lc>3?1.2:.8;
  if(counter){ for(let s=.4;s<=Lc-pz0+1e-6;s+=.66){ const [sx,sz]=c.at(counter,U(s),.35+.34); const st=c.tryPut('barstool',sx,sz,counter.yaw+PI,{into:counter,col:T.booth}); if(st) stools.push(st); }
    const [px,pz]=c.at(counter,U(Lc-.45),.05); c.put('food_piestand',px,pz,counter.yaw,{y:1.0,pie:0xc8843a,fill:0x8a2a2a}); if(Lc>3){ const [qx,qz]=c.at(counter,U(Lc-.95),.05); c.put('food_piestand',qx,qz,counter.yaw,{y:1.0,pie:0xe8d27a,fill:0xf3ecd8}); }
    VL.look(c,...c.at(counter,U(Lc-(Lc>3?.7:.45)),.35+.55),'Look at the pies',FOOD.SAY.pies,{it:counter,r:1.2});
    c.build(m=>{ for(let s=.7;s<Lc-1.25;s+=1.32){ const [x,zz]=c.at(counter,U(s),.1); FOOD.condiments(m,x,1.0,zz,counter.yaw); } }); }
  // the griddle is watched from the counter's kitchen end (in front, the stools are taken at breakfast)
  if(grid&&counter) VL.look(c,...c.at(counter,U(-.3),.35),open||prep?'Watch the griddle':'Look at the griddle',open||prep?FOOD.SAY.griddle:FOOD.SAY.griddleCold,{it:grid,r:1.3});
  // the specials on the wall over the back counter, read from the stools: up above its wall cupboards (which the units
  // behind the counter carry up to 2.15 m), the middle of the counter, else either side of it
  const yb=max(2.18,c.H-.66),hb=min(.55,c.H-yb-.06); let sp=null;
  if(hb>=.3) for(const [dz,w] of [[0,min(2.2,L*.4)],[0,1.2],[1.2,1.0],[-1.1,1.0],[2.1,1.0],[-2.0,1.0]]){ const zz=(cz+ze)/2+dz; if(abs(dz)>max(0,(ze-cz)/2-.4)) continue; sp=c.hang('board',main,sb,VL.tOf(c,main,sb,xw,zz),yb,{w,h:hb,kind:'black'}); if(sp) break; }
  if(sp&&counter) VL.look(c,...c.at(counter,U(Lc+.3),.35),'Read the specials',FOOD.SAY.specials,{it:sp,r:1.3});          // (from the street end of the counter: it is a big board)
  // booths down the other wall (under the windows too: a diner booth is meant to look out)
  const booths=[]; for(let zz=M.z0+.15+.85;zz+.85<=z1-.35;zz+=1.74){ const bt=c.tryPut('food_booth',xo-e*(.06+.63),zz,-e*PI/2,{col:T.booth,top:T.top}); if(bt) booths.push(bt); }
  c.build(m=>{ for(const bt of booths){ const [x,zz]=c.at(bt,0,-.3); FOOD.condiments(m,x,.76,zz,bt.yaw+PI/2); } });
  // the middle: tables for two in a wide diner; the jukebox near the front
  const mx0=sb==='left'?xc+.35+.6+.6:xo+1.3+.6,mx1=sb==='left'?xo-1.3-.6:xc-.35-.6-.6,sets=[];
  if(mx1-mx0>=1.0) sets.push(...FOOD.zone(c,mx0-.2,mx1+.2,M.z0+.6,z1-1.9,{two:{w:.7,d:.7,n:2,col:FM.chrome,chair:'cafechair',chairCol:T.booth},four:null}));
  // the jukebox by the door, else against the back wall, else a wall-box (the kind with the song cards behind glass)
  const jb=VL.wall(c,'jukebox',main,[sb,'front',other],{keep:false,off:!open},[.12,.18,.88,.25])||VL.wall(c,'jukebox',main,['back'],{keep:false,off:!open},[.5,.4,.6,.3,.7])
    ||FOOD.hangAt(c,main,['front',other,'back',sb],[.15,.85,.3,.7,.5,.4,.6],1.2,'food_wallbox',{col:T.booth,off:!open});
  if(jb){ if(open) VL.on(c,jb,'Choose a song',{menu:FOOD.dinerJuke,d:.5,r:1.45}); else VL.lookAt(c,jb,'Look at the jukebox',jb.kind==='jukebox'?FOOD.SAY.jukeOff:FOOD.SAY.boxOff,{d:.5,r:1.45}); }
  FOOD.decor(c,main,{n:c.ri(1,3),hang:['picture','clock','mirror'],plantP:.2});
  if(kit!==null) FOOD.kitchen(c,kit,{front:.9,cooks:open||prep?1:0,role:'Kitchen porter',lines:FOOD.SAY.dinerPorter,units:true});
  // people
  if(open){
    if(grid){ const [gx,gz]=VL.front(c,grid,.42); if(c.canStand(gx,gz,.24)) c.npc({role:'Cook',dress:'cook',pose:'work',x:gx,z:gz,yaw:grid.yaw+PI,lines:FOOD.SAY.shortorder}); }
    // (the waitress works the far end of the counter from the cook)
    const gu=grid&&counter?(grid.z-counter.z)*-e:1,ws=counter?VL.behind(c,counter,{role:'Waitress',dress:'food_waitress',menu,verb:'Order from',dx:(gu>0?-1:1)*Lc/4,gap:.45}):null; if(!ws&&counter) VL.on(c,counter,'Order',{menu});
    if(c.busy>.5){ const p=VL.spot(c,main,[min(mx0,mx1+.1),M.z0+.8,max(mx1,mx0-.1),z1-1.5]); if(p) c.npc({role:'Waitress',dress:'food_waitress',x:p[0],z:p[1],yaw:0,pose:'wander',area:[min(mx0,mx1),M.z0+.8,max(mx0,mx1),z1-1.6],lines:FOOD.SAY.waitress}); }
    const nReg=min(6,round(stools.length*min(.7,.1+c.busy*.5))); for(const st of FOOD.shuffle(c,stools).slice(0,nReg)) c.sit(st,0,{role:'Regular',lines:FOOD.SAY.dinerQ,dress:'food_civvy'});
    c.fill([...booths,...sets],min(.55,9/max(1,booths.length*4+sets.length*2)),{role:'Customer',lines:FOOD.SAY.dinerQ,dress:'food_civvy'}); VL.seats(c,[...booths,...sets,...stools.map(s=>({chair:s}))],.9);
  } else if(prep){
    if(grid){ const [gx,gz]=VL.front(c,grid,.42); if(c.canStand(gx,gz,.24)) c.npc({role:'Cook',dress:'cook',pose:'work',x:gx,z:gz,yaw:grid.yaw+PI,lines:FOOD.SAY.shortorder}); }
    const bt=booths.length?c.pick(booths):null; let ws=null; if(bt){ const [x,zz]=c.at(bt,0,.95); if(c.canStand(x,zz,.24)) ws=c.npc({role:'Waitress',dress:'food_waitress',pose:'work',x,z:zz,yaw:bt.yaw+PI,lines:FOOD.SAY.dinerShut}); }
    if(!ws&&counter) VL.behind(c,counter,{role:'Waitress',dress:'food_waitress',pose:'work',lines:FOOD.SAY.dinerShut});
    VL.seats(c,[...booths,...sets],.5);
  } else VL.seats(c,[...booths,...sets],.4);
}};

// ================================================================ inn: the taproom and its fire, the reception desk and the keys, the corridor of little rooms behind
// a coil of tarred rope on a peg (hang it)
FURN.food_rope={w:.6,d:.1,h:.6,col:false,build(m){ const C=fc(0xb8945a); for(let k=0;k<5;k++){ const r=.25-k*.035,P=[]; for(let i=0;i<=14;i++){ const a=i/14*TAU; P.push([sin(a)*r,.3+cos(a)*r,.035+k*.01]); } for(let i=0;i<14;i++) m.tube(P[i],P[i+1],.02,5,C); } m.box(0,.53,0,.025,.07,.05,FM.iron,0,63); m.tube([.05,.1,.05],[.12,-.15,.06],.02,5,C); }};
// three old photographs in a row: the rope walk, a ship at the quay, a founder with a moustache and opinions
FURN.food_photos={w:1.0,d:.04,h:.5,col:false,build(m,o){ const F=fc(0x2a2018),S=fc(0xcdb894),S2=fc(0xb9a27c),D=fc(0x4a3a2a),E=fc(0x7a6448);
  m.box(-.25,.1,0,.24,.32,.018,F,0,63); m.box(-.25,.13,.019,.21,.26,.001,S,0,1); m.box(-.25,.13,.02,.21,.08,.001,E,0,1);
  if(o.set==='shop'){ m.box(-.25,.21,.021,.16,.16,.001,D,0,1); m.box(-.25,.33,.022,.15,.03,.001,fc(0x8a2a1a),0,1); m.box(-.25,.21,.022,.04,.1,.001,E,0,1); m.box(-.12,.21,.022,.012,.09,.001,S,0,1); m.box(-.38,.21,.022,.02,.07,.001,E,0,1); }
  else { m.box(-.25,.27,.021,.2,.004,.001,D,0,1); for(let k=0;k<6;k++) m.box(-.42+k*.065,.2,.021,.008+.0015*k,.05+k*.008,.001,D,0,1); }
  m.box(.2,.2,0,.14,.3,.018,F,0,63); m.box(.2,.225,.019,.115,.25,.001,S2,0,1); m.box(.2,.225,.02,.11,.07,.001,D,0,1); for(const x of [.15,.25]) m.box(x,.29,.021,.006,.17,.001,D,0,1); m.box(.2,.4,.021,.07,.004,.001,D,0,1);
  m.box(.42,.02,0,.075,.22,.018,F,0,63); m.box(.42,.04,.019,.058,.18,.001,S,0,1); m.box(.42,.04,.02,.05,.07,.001,D,0,1); m.box(.42,.12,.021,.025,.05,.001,E,0,1); m.box(.42,.125,.022,.02,.006,.001,D,0,1); }};
Object.assign(FOOD.SAY,{
  boxOff:['Switched off at the wall for the night. A card in the glass says “NOT B7. NEVER AGAIN B7.”','Dark behind the glass. The song cards are the same ones as last year, and the year before, in the same order.','Somebody has stuck a beer mat over the coin slot. Closing time means closing time.'],
  jukeOff:['Unplugged for the night. A note is taped to the glass: “NOT B7. NEVER AGAIN B7.”','Dark and quiet, which it never is when the place is open. The coins inside rattle when you lean on it.','The plug is out and the lead is wound round its foot, so nobody can feed it a coin and play the one song again.'],
  cafeCakesShut:['Empty. The cakes have gone into the fridge for the night, leaving crumbs, a cake slice and a price card for a “Volcano Bun”.','Nothing under the glass but a doily and a smear of icing. The lemon drizzle will be back at seven, a day older and no wiser.'],
  cafeCakes:['A lemon drizzle with the texture of a cloud and the weight of a brick.','A carrot cake. Technically a vegetable. Technically.','One slice of chocolate cake has a label: “Reserved. Gerald.”'],
  cafeBoard:['FLAT WHITE $4. POT OF TEA $3. ALMOND CROISSANT $5. “NO, WE DO NOT DO A HALF-CAF.”','The board has a drawing of a smiling coffee cup. The cup looks tired.','“TODAY’S SOUP: ASK.” Nobody has ever asked.'],
  cafeBoardShut:['The board still says TODAY’S SOUP. Today’s soup has gone home.','Someone has rubbed out the prices and written “TOMORROW” in big letters.','“BACK AT SEVEN. THE COFFEE MACHINE, AT FIVE PAST.”'],
  cafeMachine:['The coffee machine hisses, gurgles and produces something black and urgent.','The milk steams with the sound of a small, angry kettle.','A sign on the machine: “DO NOT TOUCH. IT BITES.”'],
  cafeMachineShut:['The machine is cooling, ticking quietly to itself like a sleeping cat.','The portafilters are washed and hung up in a row, like medals.','A sign on the machine: “OFF. DO NOT WAKE.”'],
  cafeEarly:['We open at seven. The coffee machine opens at five past, if it’s in the mood.','I’m warming the cups. Warm cups are the difference between coffee and soup.',
    'You can wait if you like. You can’t have anything, but you can wait.','The croissants arrive at half six, in a van, with a man who never speaks.','The first customer is always the same man. He orders nothing and reads the paper.','I’ve done the milk. The milk and I are not speaking.'],
  cafeBooks:['We’re shut. I’m doing the books. The books are doing me.','Forty flat whites, thirty-one croissants and one man who paid in buttons.','Chairs go up after the floor’s done. The floor is not done. The floor is never done.',
    'If you want a coffee, come back at seven. If you want to help with the till roll, sit down.'],
  innkeep:['Rooms are along the corridor. The building is long rather than tall, like a dachshund.','Breakfast is seven till nine. After nine it’s lunch, and I start charging.',
    'This was a rope walk once. Men walked backwards for a quarter of a mile twisting ships’ rope. Our guests mostly walk forwards.','We’ve had sailors, smugglers and a bishop. The bishop was the worst.',
    'The keys are on the board. If a key is missing, so is a guest, usually into the bar.','Quiet after eleven, please. The floorboards report everything to me.'],
  innNight:['Night porter. I’m awake. Mostly. Ring the bell if you need me, then ring it again.','Checking in at this hour? Sensible. The sea’s no place to sleep.','The bar’s shut. The fire isn’t. Sit by it if you like; it doesn’t charge.'],
  knock:['“Occupied!”','“Go away, I’m asleep.”','“If that’s room service, we didn’t order the kippers.”','A long silence. Then, very politely: “No, thank you.”','“There’s nobody here. Please stop knocking. Signed, Nobody.”'],
  innGuest:['The bed was lovely. The pipes sang all night. I think it was opera.','I came for one night. That was in April.','Breakfast comes with a kipper whether you ask for it or not.',
    'The fire’s been lit since I arrived. I’m told it’s been lit since the war.','I asked for a sea view. I can see the sea if I stand on the wardrobe.'],
  innReg:['I’ve drunk here since before the rooms upstairs had numbers. They had names then. Mine was “Bert’s”.','Guests come and go. We stay. We’re part of the fittings, like the horse brasses.','Ask the innkeeper about the ghost on the top landing. Then watch his face.','Same stool, same pint, same view of the stairs. You see everyone going up to bed. Some of them twice.'],
  innRoam:['I was looking for the bathroom. I found a cupboard, the boiler and a man called Derek.','Do you know which room I’m in? I’ve tried four. Two were lovely.'],
  fire:['You hold out your hands. The fire has been lit since before the inn had a name.','A log shifts and settles in a burst of sparks. You settle with it.','The heat soaks into your coat. You may never leave. People don’t, much.'],
  ropes:['An old photograph of the rope walk: a quarter of a mile of men walking backwards, twisting hemp into ships’ rope.','A coil of tarred rope on a peg. It smells of harbours and of 1890.','A framed certificate: “Best Kept Rope Walk, Harbour District.” There was one entrant.'],
  roomBoard:['ROOMS $35 A NIGHT. Breakfast seven till nine. Kippers not negotiable.','“Guests are asked not to feed the gulls from the windows. They have been fed.”','“Bath at the end of the corridor. Knock first. Then knock again, louder.”'],
  pillow:['A note on the pillow: “Welcome. The window sticks. So does the drawer. So, after a pint, will you.”','The bed is made with hospital corners and a mint on the pillow, slightly furry.','In the drawer, a tide table and a bible, both well thumbed.'],
  innBell:['Ding. The innkeeper appears as if from the wallpaper.','Ding. Somewhere upstairs a floorboard creaks in reply.','Ding. You feel slightly more important.'],
});
FOOD.room35=()=>VL.buy('A room for the night',35,'Sleep till seven. It saves your game.',()=>{ UI.close(); nap(7); return ''; });
FOOD.innBar=c=>VL.menu(c.name||'Inn','The taproom. Ale from the yard, stew from the pot.',[VL.food('Pint of Rope Walk ale',5,8,'Brewed in the yard. Twisted, like the rope. It tastes nothing like rope, mostly.'),
  VL.food('Bowl of stew',6,40,'Thick enough to moor a boat to. The dumpling is the size of a fist.'),VL.food('Glass of port',6,6,'Ruby, sweet, and passed to the left out of habit.'),
  VL.food('Pickled egg',1,4,'From the jar on the bar. Nobody knows how long the jar has been there. The jar knows.'),FOOD.room35()]);
FOOD.innDesk=c=>VL.menu(c.name||'Inn','Reception. Ring the bell, sign the book, wipe your feet.',[FOOD.room35(),VL.food('Pot of tea',3,8,'Strong enough to stand the spoon in. The spoon is part of the service.'),
  c.hour>=6&&c.hour<11?VL.food('Kipper breakfast',7,60,'A kipper, looking at you with mild reproach, and a rack of toast.'):VL.food('Cheese and pickle sandwich',4,25,'Cut into triangles, as a courtesy. The pickle has been in the family longer than the cheese.'),VL.free('Sign the guest book','',()=>'You sign it. Your handwriting looks as if it is trying to escape.')]);
// the open guest room: a made bed, a lamp by it, a wardrobe, a washbasin
FOOD.guestRoom=(c,id,o={})=>{ const r=c.R(id),w=min(r.x1-r.x0,r.z1-r.z0)>=2.6?1.35:.95,bo={w,sheet:0xf4f2ec,cover:FOOD.sp(c,[0x8a3f4a,0x3f5d7a,0x5d7a4a,0xc99a2e],12)};
  // the bed's head against the back wall, on the side away from the door when the door is in a corner
  // (or, when the back wall is all window, head to the side wall by the door, tucked into the back corner)
  const far=o.door===undefined?null:o.door<(r.x0+r.x1)/2?r.x1-w/2-.08:r.x0+w/2+.08,sA=o.door<(r.x0+r.x1)/2?'left':'right';
  const bed=(far!==null&&(c.fit('bed',id,'back',VL.tOf(c,id,'back',far,r.z0),bo)||c.fit('bed',id,sA,VL.tOf(c,id,sA,sA==='left'?r.x0:r.x1,r.z0+w/2+.07),bo)))||VL.wall(c,'bed',id,['back','left','right','front'],bo,[.5,.4,.6,.3,.7]);
  if(bed){ for(const s of [-1,1]){ const [x,z]=c.at(bed,s*(w/2+.3),-2.08/2+.22); if(c.tryPut('nightstand',x,z,bed.yaw,{lamp:true})) break; } VL.above(c,bed,'picture',1.35,{w:min(.9,w*.7),h:.45}); VL.seats(c,bed,1,'Lie down'); VL.lookAt(c,bed,'Read the note on the pillow',FOOD.SAY.pillow,{d:.35}); }
  if(!(far!==null&&bed&&c.fit('wardrobe',id,'back',VL.tOf(c,id,'back',o.door<(r.x0+r.x1)/2?r.x0+.5:r.x1-.5,r.z0),{w:.9}))) VL.wall(c,'wardrobe',id,['left','right','back','front'],{w:.9}); VL.wall(c,'basin',id,['left','right','front','back'],{},[.8,.2,.5,.65,.35]); if(min(r.x1-r.x0,r.z1-r.z0)>=2.4) VL.corners(c,'chair',id,{keep:false},['fr','fl','br','bl']); };
// tables wherever they will go in [xa..xb] x [za..zb], street end first, at least `gap` apart (FOOD.zone's grid is too coarse for a room full of corners)
FOOD.scan=(c,xa,xb,za,zb,o,max=4,gap=2.15,step=.4)=>{ const out=[]; for(let z=zb-.95;z>=za+.95&&out.length<max;z-=step) for(let x=xa+.95;x<=xb-.95+1e-6&&out.length<max;x+=step){
  if(out.some(s=>hypot(s.table.x-x,s.table.z-z)<gap)) continue; const s=FOOD.tset(c,x,z,o); if(s) out.push(s); } return out; };
// a guest wandering the corridor at night in a dressing gown and slippers
PEDLOOK.food_gown=()=>{ const g=pick([0x7a2a28,0x3d4d6a,0x5a4a6a,0x2f4a3a,0x8a7a63],R); return makeLook({top:g,bot:g,shoe:0x5a3d28,wear:['sleeve','skirt',R()<.5?'hairS':'bun']}); };
// drinkers in winter coats rather than whatever the town is wearing
FOOD.civvy=c=>()=>({acc:c.pick([0x2b2b2d,0x3d4d6a,0x4a4136,0x2f4a3a,0x5a4a6a,0x6b4a35,0x5a2f2a,0x8a7a63])});
VEN.inn={name:'Inn',ex:.8,hours:()=>true,busy:h=>h<7?.08:h<11?.3:.25+.75*exp(-((h-20.5)**2)/8),build(c){
  const {x0,x1,z0,z1,W,D}=c,h=c.hour,bar=h>=11,night=h<7||h>=23,bfast=h>=7&&h<10,fl=FOOD.sp(c,['carpet','dark','greencarpet'],3),wl=FOOD.sp(c,['cream','oxblood','green','sage'],4);
  const d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2,menuB=FOOD.innBar(c),menuD=FOOD.innDesk(c),narrow=W<4.5;
  // the bar down a side wall without windows (away from the street door when both will do); the desk and the fire down the other
  const ok=['left','right'].filter(s=>!c.ext[s]),sb=ok.length===2?(lx>(x0+x1)/2?'left':'right'):ok[0]||(lx>(x0+x1)/2?'left':'right'),e=sb==='left'?1:-1,xA=sb==='left'?x0:x1,sB=sb==='left'?'right':'left',xB=sb==='left'?x1:x0;
  const TL={kind:'globe',col:'warm',k:bar?1.05:night?.45:.8},rooms=[],sets=[];
  let tap,hall,zt,doorAt;
  if(!narrow){ const back=clamp(D*.3,3.0,3.8),zh0=z0+back; zt=zh0+1.3;
    tap=c.room(x0,zt,x1,z1,{name:'taproom',floor:fl,wall:wl,ceil:0xe6d6ae,light:{...TL,n:FOOD.lgrid(W,z1-zt,3.6)}});
    hall=c.room(x0,zh0,x1,zt,{name:'corridor',floor:fl,wall:'cream',light:{kind:'bulb',col:'warm',k:night?.5:.9,n:[clamp(round(W/4),1,2),1]}}); c.link(tap,hall,{door:true,w:.9,at:(x0+x1)/2});
    const cuts=VL.cuts(c,x0,x1,W<4.8?W/2:3.2,'x',2.2),n=cuts.length-1,openI=FOOD.sp(c,[...Array(n).keys()],8),bathI=n>=3?(openI===n-1?0:n-1):-1;
    for(let i=0;i<n;i++){ const rect=[cuts[i],z0,cuts[i+1],zh0];
      if(i===openI){ const id=VL.unit(c,hall,rect,{name:'guest room',floor:'carpet',wall:FOOD.sp(c,['rose','sky','sage','cream'],11),light:{kind:'pendant',col:'warm',k:1.1,n:[1,1]}}); rooms.push(id); }
      else if(i===bathI){ const id=VL.unit(c,hall,rect,{name:'bathroom',floor:'tile',wall:'white',light:{kind:'bulb',col:'neutral',k:1.2,n:[1,1]}}); VL.bath(c,id); }
      else VL.shut(c,hall,rect,{num:i+1,label:`Knock on room ${i+1}`,lines:FOOD.SAY.knock,col:0x5a3a28}); } }
  else { zt=z0+4.6; const hw=1.05,xh=xA+e*hw,zg=z0+2.35,dx=xA+e*hw/2;
    tap=c.room(x0,zt,x1,z1,{name:'taproom',floor:fl,wall:wl,ceil:0xe6d6ae,light:{...TL,n:[1,clamp(round((z1-zt)/3.2),1,3)]}});
    hall=c.room(min(xA,xh),zg,max(xA,xh),zt,{name:'corridor',floor:fl,wall:'cream',light:{kind:'bulb',col:'warm',k:night?.5:.9,n:[1,1]}}); c.link(tap,hall,{door:true,w:.85,at:dx});
    const id=VL.unit(c,hall,[x0,z0,x1,zg],{name:'guest room',floor:'carpet',wall:FOOD.sp(c,['rose','sky','sage','cream'],11),light:{kind:'pendant',col:'warm',k:1.1,n:[1,1]},at:dx}); rooms.push(id); doorAt=dx;
    VL.door(c,hall,sB,VL.tOf(c,hall,sB,xh,(zg+zt)/2),{num:2,label:'Knock on room 2',lines:FOOD.SAY.knock,col:0x5a3a28}); }
  const T0=c.R(tap);
  // the bar: a short one, the bottles on the wall behind it; stools
  const dB=narrow?.5:.6,big=!narrow&&W>=7&&!c.ext[sb],off=big?.42+.95+dB/2:.85+dB/2,zs=zt+(narrow?1.85:.95),Lb=clamp(z1-zt-(narrow?4.3:3.0),1.6,4.0),ze=zs+Lb;
  const counter=c.tryPut('bar',xA+e*off,(zs+ze)/2,e*PI/2,{w:Lb,d:dB,col:FM.walnut,top:0x2a1a10,taps:Lb>2.5?3:2,tapx:Lb/2-.7}),stools=[];
  if(counter){ for(let u=-Lb/2+.4;u<=Lb/2-.3;u+=.64){ const [sx,sz]=c.at(counter,u,dB/2+.32); const st=c.tryPut('barstool',sx,sz,counter.yaw+PI,{into:counter,col:0x5a2a22}); if(st) stools.push(st); }
    const tb=VL.tOf(c,tap,sb,xA,(zs+ze)/2); if(big) VL.wall(c,'backbar',tap,sb,{w:min(Lb-.3,3),col:FM.walnut,keep:false},[tb,tb+.04,tb-.04]); else c.hang('food_bottles',tap,sb,tb,1.15,{w:min(1.6,Lb-.4),col:FM.walnut}); }
  // the reception desk: its own corner by the corridor door (further towards the street where the bar leaves no room there;
  // a little one in a narrow inn), the keys on the wall behind the innkeeper. No room at all: the bar is the desk
  let desk=null,keys=null; const dO={col:FM.walnut,top:FM.dark,bell:true};
  const barDesk=()=>{ if(!counter) return; c.hang('keyrack',tap,sb,VL.tOf(c,tap,sb,xA,zt+1.0),1.3,{}); const [bx,bz]=c.at(counter,e*(Lb/2-.3),dB/2+.5); VL.look(c,bx,bz,'Ring the bell',FOOD.SAY.innBell,{it:counter,sfx:'ping',r:.9}); };
  // (a narrow inn has no desk: between the end of the bar and the back wall it would stand across the only way to the rooms)
  if(!narrow) for(let z=zt+1.05;!desk&&z<=z1-1.6;z+=.3) desk=c.tryPut('reception',xB-e*(.06+.95+.35),z,-e*PI/2,{w:1.5,d:.7,...dO});
  if(desk){ keys=c.hang('keyrack',tap,sB,VL.tOf(c,tap,sB,xB,desk.z),1.3,{}); VL.lookAt(c,desk,'Ring the bell',FOOD.SAY.innBell,{sfx:'ping',d:.5}); } else barDesk();
  FOOD.board(c,tap,[sB,'back',sb],desk?[VL.tOf(c,tap,sB,xB,desk.z+1.1),.5,.7]:[.3,.5,.7],1.4,{w:.6,h:.45,kind:'cork'},'Read the room prices',FOOD.SAY.roomBoard);
  // the fire: the far side wall past the desk, else the back wall, else wherever a chimney could go
  let fire=null; const fz=desk?desk.z+.75+.5+.75:zt+1.2,cx=(x0+x1)/2,FC=narrow?[['back',xB-e*.75],['back',xB-e*.85],[sb,ze+1.0],[sb,ze+1.3],[sb,ze+1.6]]:[[sB,fz],[sB,fz+.6],[sB,fz+1.2],['back',cx+e*(.45+.95)],['back',cx-e*(.45+.95)],[sb,ze+1.3]];
  const fireAt=()=>{ for(const [s,u] of FC){ const t=s==='back'?VL.tOf(c,tap,'back',u,T0.z0):VL.tOf(c,tap,s,s===sB?xB:xA,u); fire=c.fit('food_fireplace',tap,s,t,{w:narrow?1.3:1.5,wall:wl,keep:false}); if(fire) return; }
    fire=c.tryPut('food_fireplace',xB-e*(.06+.31),narrow?z1-1.6:min(z1-1.6,fz),-e*PI/2,{w:1.3,wall:wl}); };
  fireAt(); if(!fire&&narrow&&desk){ c.drop(desk); if(keys) c.drop(keys); desk=null; fireAt(); barDesk(); }          // (a narrow inn's little desk gives up the fireside corner: the bar takes the bookings)
  if(fire){ VL.lookAt(c,fire,'Warm your hands by the fire',FOOD.SAY.fire,{d:.65}); { const [rx,rz]=c.at(fire,0,.31+.55); c.put('rug',rx,rz,fire.yaw,{w:narrow?1.2:1.7,d:.9,col:0x7a3a34}); } for(const s of narrow?[]:[-1,1]){ const [ax,az]=c.at(fire,s*.75,1.25); const ac=c.tryPut('armchair',ax,az,fire.yaw+PI-s*.5,{col:FOOD.sp(c,[FM.leather,FM.green,0x7a2a28],13)}); if(ac) sets.push({chairs:[ac]}); } }
  // tables, benches under the front window, the ropes and old photographs on the walls
  if(!narrow){ let k=0; for(const t of sb==='left'?[.15,.35,.85,.65]:[.85,.65,.15,.35]){ const s=k<2&&FOOD.pubSeat(c,tap,'front',t,{col:FM.walnut}); if(s){ sets.push(s); k++; } } }
  const ax=xA+e*(off+dB/2+.32+.21+.8);
  { const xa=min(ax,xB-e*.06),xb=max(ax,xB-e*.06),TO={round:true,w:.8,n:3,a0:0,col:FM.walnut,chair:'chair',chairCol:FM.walnut,seat:0x5a2a22},n0=sets.length;
    sets.push(...FOOD.scan(c,xa,xb,zt+.2,z1-.1,TO,clamp(round((xb-xa)*(z1-zt)/7),1,5)));
    if(sets.length===n0) sets.push(...FOOD.scan(c,xa,xb,zt+.2,z1-.1,{...TO,w:.66,n:2,a0:PI/2},2,1.8));
    // and the floor past the street end of the bar (keeping the way out from behind it)
    const wb=off+dB/2+.53,hb=counter?FOOD.hold(c,xA+e*wb/2,ze+.4,wb/2,.4):null,F=narrow?[]:FOOD.scan(c,x0+.1,x1-.1,ze,z1-.1,TO,2); sets.push(...F);
    if(!F.length) sets.push(...FOOD.scan(c,x0+.1,x1-.1,ze,z1-.1,{...TO,w:.66,n:2,a0:PI/2},2,1.8)); if(hb) c.drop(hb); }
  for(const k of [0,1,2]) c.hang('food_rope',tap,c.pick(['back','front',sB]),c.rr(.15,.85),1.5,{});
  FOOD.board(c,tap,['back',sB,sb],[.3,.7,.5,.85],1.35,{piece:'food_photos'},'Look at the old photographs',FOOD.SAY.ropes);
  VL.decor(c,tap,{n:1,hang:['clock'],plant:false});
  for(const id of rooms) FOOD.guestRoom(c,id,{door:doorAt});
  // people: the innkeeper (or the night porter) always; the bar from eleven
  const kr=FOOD.sp(c,['Innkeeper','Innkeeper’s wife'],16),keeper=night?{role:'Night porter',dress:'food_suit',menu:menuD,verb:'Talk to'}:{role:kr,dress:kr==='Innkeeper'?'food_landlord':'food_landlady',menu:menuD,verb:'Talk to'};
  // no desk: the innkeeper takes the bookings at the bar (at its far end while the barman pours)
  let kp=null; if(desk) kp=VL.behind(c,desk,keeper); else if(counter&&(!bar||narrow)) kp=VL.behind(c,counter,bar?{...keeper,dx:Lb/4}:keeper);
  if(bar&&counter){ VL.behind(c,counter,{role:narrow&&!desk&&!kp?'Innkeeper':'Barman',dress:'food_barman',menu:menuB,verb:'Order from',dx:-Lb/5});
    const nReg=round(stools.length*min(.8,.15+c.busy*.7)); for(const st of FOOD.shuffle(c,stools).slice(0,nReg)) FOOD.sitAs(c,st,0,{role:'Regular',lines:[...FOOD.SAY.innReg,...FOOD.SAY.innGuest.slice(0,2)],dress:'food_civvy'},FOOD.drink);
    c.fill(sets,min(.5,9/max(1,sets.length*2.6)),{role:'Drinker',lines:[...FOOD.SAY.innGuest,...FOOD.SAY.innReg],look:FOOD.civvy(c)}); }
  else if(bfast){ const tb=sets.filter(s=>s.table); let k=0; for(const s of FOOD.shuffle(c,tb).slice(0,2)){ const ch=s.chairs.find(q=>q&&!(q.taken&&q.taken.size)); if(ch){ c.sit(ch,0,{role:'Guest',lines:FOOD.SAY.innGuest,dress:'food_civvy'}); FOOD.places(c,{table:s.table,chairs:[ch]},{glass:false}); k++; } }
    if(!k&&stools.length) FOOD.sitAs(c,stools[stools.length-1],0,{role:'Guest',lines:FOOD.SAY.innGuest,dress:'food_civvy'},FOOD.drink); }
  else if(night&&c.chance(.35)){ const p=VL.spot(c,hall); if(p) c.npc({role:'Guest',dress:'food_gown',x:p[0],z:p[1],yaw:c.rr(-PI,PI),lines:FOOD.SAY.innRoam}); }
  if(fire&&!bar&&!night&&c.chance(.5)){ const ac=sets.find(s=>s.chairs&&s.chairs[0]&&s.chairs[0].kind==='armchair'); if(ac) c.sit(ac.chairs[0],0,{role:'Guest',lines:FOOD.SAY.innGuest,dress:'food_civvy'}); }
  VL.seats(c,[...sets,...stools.map(s=>({chair:s}))],.8);
}};

// ================================================================ noodle: Sunday Noodles. A counter facing the open kitchen and its steaming pots; the dining room and the noodle room upstairs; Auntie Sunday’s flat at the top
// wooden menu tags in a row, one dish to a tag
FURN.food_tags={w:2.0,d:.03,h:.5,col:false,build(m,o){ const w=o.w||2.0,n=max(4,round(w/.17)),S=fc(0xe9dcc2),I=fc(0x1c1612),Rd=fc(0xa8201a); m.box(0,.46,0,w/2+.04,.035,.016,fc(0x3a2418),0,63);
  for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n; m.box(x,0,0,w/n*.4,.45,.01,S,0,63); m.box(x,.14,.011,.007,.27,.001,I,0,1); m.box(x,.035,.011,.022,.06,.001,i%3?I:Rd,0,1); } }};
// fresh noodles hung over wooden poles to dry
FURN.food_noodlerack={w:1.4,d:.5,h:1.75,front:.5,build(m,o){ const w=o.w||1.4,Wd=fc(0x8a6a4a),N=fc(0xf0e2b8),n=max(6,round(w/.09)); for(const s of [-1,1]){ m.box(s*(w/2-.03),0,0,.03,1.75,.03,Wd); m.box(s*(w/2-.03),0,0,.03,.04,.24,Wd); }
  for(const z of [-.14,0,.14]){ m.tube([-w/2+.03,1.62,z],[w/2-.03,1.62,z],.013,5,Wd); for(let i=0;i<n;i++){ const x=-w/2+.1+(w-.2)*(i+.5)/n,k=(i*7+round(z*50)+10)%5; for(const e of [-1,1]) m.box(x,.75+k*.04,z+e*.012,.012,.86-k*.04,.004,N,0,63); } } }};
// a bowl of noodles on a counter or table at x,y,z (y = the top it stands on)
FOOD.bowl=(m,x,y,z)=>{ m.cyl(x,y,z,.045,.085,.07,10,fc(0xf4f2ec)); m.cyl(x,y+.071,z,.078,.078,.003,10,fc(0xb8803a),false); for(let i=0;i<3;i++) m.tube([x-.04+i*.03,y+.076,z-.03],[x-.03+i*.025,y+.076,z+.035],.006,3,fc(0xf0dc98));
  m.blob(x+.03,y+.076,z-.02,.022,.009,.022,fc(0xf6efe0),1,.1); m.tube([x+.09,y+.08,z-.04],[x-.04,y+.11,z+.08],.004,3,fc(0x3a2418)); m.tube([x+.1,y+.08,z-.03],[x-.03,y+.115,z+.09],.004,3,fc(0x3a2418)); };
// soy, chilli oil and a pot of chopsticks
FOOD.cond=(m,x,y,z)=>{ m.cyl(x,y,z,.024,.024,.1,8,fc(0x2a1a10)); m.cyl(x,y+.1,z,.012,.008,.04,6,fc(0xa8201a)); m.cyl(x+.07,y,z,.03,.03,.06,8,fc(0xe8e2d4)); m.cyl(x+.07,y+.06,z,.032,.032,.012,8,fc(0xa8201a));
  m.cyl(x-.07,y,z,.03,.028,.12,8,fc(0x6a4a2a)); for(let i=0;i<5;i++) m.tube([x-.07+(i-2)*.008,y+.1,z],[x-.07+(i-2)*.014,y+.24,z+.01*(i%2)],.004,3,fc(0xd9c3a0)); };
// a bowl before everyone sitting at a table
FOOD.bowls=(c,sets)=>c.build(m=>{ for(const s of sets){ const t=s.table; if(!t) continue; const y=t.kind==='roundtable'?.756:(t.o.h||.76)+.006,R0=t.kind==='roundtable'?(t.o.w||.9)*.27:.2;
  for(const ch of s.chairs) if(ch&&ch.taken&&ch.taken.size){ const dx=ch.x-t.x,dz=ch.z-t.z,L=hypot(dx,dz)||1; FOOD.bowl(m,t.x+dx/L*R0,y,t.z+dz/L*R0); } } });
// steam off the pots: one puff every dt seconds, taking the pots in turn
FOOD.steam=(c,pts,dt=.3)=>{ if(!pts.length) return; let next=0,i=0; c.animate(t=>{ if(t<next) return; next=t+dt; const p=pts[i++%pts.length],[X,Y,Z]=c.wp(p[0],p[1],p[2]); fx.puff(X,Y,Z,.22,.96,.2,1.8,.5,0,0); }); };
// head down over the bowl, the chopsticks going up and down
FOOD.slurp=(P,q)=>{ const t=GAME.t*1.1+q.off*6,u=max(0,sin(t))**4; P.ra=-1.05-.55*u; P.rf=-1.35-.35*u; P.la=-.85; P.lf=-1.1; P.hx=.16-.1*u; P.tx=.12; };
Object.assign(FOOD.SAY,{
  cook:['The broth has been on since 1962. We top it up. Nobody has ever been brave enough to empty it.','Hand-pulled, every one. If you get a short noodle, that was a bad day.',
    'Auntie says the secret is patience. Auntie has never once been patient.','Mind the pot. The pot does not mind you.','Fourteen, extra chilli! Somebody ordered extra chilli. Somebody will be sorry.',
    'I came to wash up. That was eleven years ago. I am now in charge of eggs.'],
  slurper:['I come every day. I tell myself it’s for the broth. It is for the broth.','I asked for mild. Auntie looked at me until I asked for medium.',
    'The steam does wonders for the sinuses. Less so for the glasses.','Slurping is polite here. I’ve never been so polite in my life.','Best bowl on the island. Don’t tell the others. There aren’t any others.'],
  takeaway:['Takeaway. It never makes it home. It barely makes it to the corner.','I phoned ahead. Auntie said “we know”, and hung up.','I’m collecting for the whole office. They’ve asked for “whatever she thinks”.','Is that mine? It smells like mine. Everything here smells like mine.'],
  noodler:['Flour, water, salt and forty years of shouting. That is the whole recipe.','Stretch, fold, stretch. On a good day, four thousand noodles. On a bad day, one, very long.',
    'Don’t touch the dough. It knows.','The racks are for drying. Not for coats. Not for umbrellas. Not for Kevin.','Auntie can tell who pulled a noodle by tasting it. I believe her. I’ve seen her do it.',
    'Upstairs is where the noodles are born. Downstairs is where they are eaten. It’s all very moving.'],
  upWaiter:['Upstairs is for parties, birthdays and people Auntie likes. You’ll have to decide which you are.','Mind the lazy Susan. It is lazy, but it is also fast.',
    'The big table is booked. The big table is always booked. Nobody knows by whom.','The fish are not on the menu. Please stop asking the fish.','Tea comes free. The pot keeps coming until you turn the lid over.',
    'We had a wedding up here once. Two families, one table, nine hundred dumplings.'],
  party:['Grandma’s ninetieth. She’s ordered for the table. She’s ordered for the street.','Uncle has spun the lazy Susan four times and won nothing.',
    'We booked the round table. The round table booked us, frankly.','Somebody said “just a light lunch”. That was three hours ago.','Pass the dumplings. No, the other dumplings.'],
  husband:['I married into noodles. I was in insurance. Noodles are less stressful.','Sunday runs the shop. I run the television. We both carry our burdens.',
    'That photograph is the shop in 1962. Same pot. Some say the same broth.','Don’t sit on the left cushion. The left cushion belongs to the cat, who is out.',
    'Sixty years of noodles. I still don’t know what goes in the broth. I am not allowed in the kitchen.','If she sends you up here, she likes you. If she sends you down again, she likes you more.'],
  husbandNight:['Mm? Is it morning? Is the broth on? The broth is always on.','Sunday’s downstairs. Sunday is always downstairs.','Go to bed. Or downstairs. Everyone goes downstairs in the end.'],
  grandkid:['Grandma says I can have the shop when I’m older. I want to be an astronaut. She says astronauts need noodles too.','I’m doing my maths. It’s about noodles. Everything here is about noodles.',
    'Grandpa says he’s resting his eyes. His eyes have been resting since lunch.','I’m not allowed in the kitchen till I’m twelve. Or tall. Whichever is first.'],
  shrine:['A small family shrine: oranges, two red candles, and a photograph of a stern old woman holding a ladle.','The incense smells of sandalwood and, very faintly, of broth.','Someone has left a single perfect noodle on the altar. Out of respect, presumably.'],
  shopPhotos:['The shop in 1962: the same sign, the same pot, and a much younger Auntie Sunday glaring at the camera.','The great flood of ’78. The shop stayed open. Customers came by boat.','A framed first dollar, slightly greasy, and a note: “Never spend this. Spend the others.”'],
  tags:['Wooden tags, one dish to a tag, in Auntie Sunday’s brushwork: PORK BONE. BEEF. WONTON. THE USUAL.','One tag has hung upside down since the day it went up. Fixing it is not permitted.',
    'The prices have been painted over so often that the newest numbers stand proud of the wood.'],
  pots:['The pots roll and steam. A cook drops in a fistful of noodles like a man feeding a dragon.','You breathe in: pork bones, star anise, ginger, and something you will never be told.','The steam fogs the windows. The whole street can smell it. That is the advertising.'],
  potsOff:['The noodle boilers are off and lidded. Only the broth still murmurs to itself at the back, as it has since 1962.','No cooks, no noodles, no steam: just a row of scrubbed pots and the smell of a hundred thousand bowls.'],
  pullNoodles:['Slap, stretch, fold. One rope of dough becomes two, four, eight, a hundred.','The flour hangs in the air like weather.','The noodle-puller never looks down. The dough does what it is told.'],
  dryNoodles:['Rows of fresh noodles drying on the poles, like a very edible harp.','Each pole is chalked: THIN, THICK, SUNDAY’S. Nobody but Sunday touches the last one.','They sway when the door opens, like a bead curtain that went into catering.'],
  noodleMop:['Two in the morning. The broth is still going downstairs. The broth never sleeps, so neither do I.','Somebody dropped a dumpling under table three in 1987. I am still looking for it.',
    'The lazy Susan has done more laps tonight than the ferry.','Mind the wet floor. It’s the only clean thing in Saltmarket.'],
  fish:['A large, dignified carp looks at you as if it already knows your order.','The fish are not on the menu. Auntie wants this understood.','One fish is called Councillor. Nobody will say why.'],
});
FOOD.sundayMenu=c=>{ const base=shopMenu('noodle'); return ()=>{ const m=base(); if(!c.isOpen) m.sub=c.hour>=6&&c.hour<10?'Not open yet. The broth has been on since four. You may watch, quietly.':'Shut. Auntie Sunday is doing the books, which are, as usual, doing her.'; return m; }; };
FOOD.noodleUp=c=>VL.menu(c.name||'Sunday Noodles','Upstairs. Same pot, more chairs.',[VL.food('Bowl of the usual',12,100,'Pork-bone broth, hand-pulled noodles, an egg, and the feeling of being looked after.'),
  VL.food('Wontons in chilli oil',8,40,'Eight wontons, swimming. The chilli oil has opinions.',{spice:25}),VL.food('Pot of jasmine tea',3,6,'Refilled until you turn the lid over. Nobody tells you about the lid.'),
  VL.food('Sesame balls',4,15,'Crisp, chewy, and hot enough to remember for a week.')]);
// the landing round the stairs (back right) and the room in front of it; the rest is the caller’s
FOOD.landing=(c,o)=>{ const k=c.core; if(!k) return {LW:c.x1,LZ:c.z0,land:null,nook:null}; const LW=k.x0-1.1,LZ=min(c.z1-2.5,k.z1+1.1);
  const land=c.room(LW,c.z0,c.x1,LZ,{name:o.name||'stairs',floor:'dark',wall:'oxblood',light:{kind:'bulb',col:'warm',k:.8,n:[1,1]}}),nook=c.room(LW,LZ,c.x1,c.z1,{...o.room,name:o.nook||'front',light:{...o.room.light,n:[1,clamp(round((c.z1-LZ)/3.6),1,2)]}});
  c.link(land,nook,{w:1.2}); return {LW,LZ,land,nook}; };
FOOD.noodle0=c=>{ const {x0,z0,z1,D}=c,h=c.hour,open=c.isOpen,prep=!open&&h>=6&&h<10,on=open||prep,kd=clamp(D*.3,3.0,3.6);
  const BR={name:'noodle bar',floor:{c:0x5a3826,m:'PLANK',p:9},wall:'cream',ceil:0x3a2a22,light:{kind:'pendant',col:'warm',k:open?1.15:on?.6:.3,shade:0xa8201a}};
  const L=FOOD.landing(c,{room:BR,nook:'front'}),LW=L.LW;
  const kit=c.room(x0,z0,LW,z0+kd,{name:'kitchen',floor:'wet',wall:'white',light:{kind:'tube',col:'cool',k:on?1.35:.3,n:[clamp(round((LW-x0)/4.5),1,2),1]}});
  const bar=c.room(x0,z0+kd,LW,z1,{...BR,light:{...BR.light,n:FOOD.lgrid(LW-x0,z1-z0-kd,3.6,3)}});
  if(L.land!==null){ c.open(bar,L.nook,{pass:1.1}); c.link(kit,L.land,{door:true,w:.85,at:z0+1.0}); } c.open(kit,bar,{pass:0});
  // along the kitchen’s back wall: the fridge, the two noodle boilers, the range and sink, a shelf of bowls
  let bx=x0+.06; const back=(kind,w,o={})=>{ if(bx+w>LW-.06) return null; const it=c.fit(kind,kit,'back',VL.tOf(c,kit,'back',bx+w/2,z0),{w,...o}); bx+=w+.04; return it; };
  back('fridge',.64,{col:FM.steel}); const boil=[back('food_boiler',1.6),back('food_boiler',1.6)].filter(Boolean),ku=back('kitchen',2.0,{sink:true,hob:true,col:FM.steel,top:FM.steel}); back('shelf',min(1.6,LW-bx-.1),{goods:'jars',h:1.8});
  const tags=boil.length?c.hang('food_tags',kit,'back',VL.tOf(c,kit,'back',(boil[0].x+boil[boil.length-1].x)/2,z0),1.72,{w:min(3.2,boil.length*1.6)}):null;
  const steam=[]; for(const b of boil) for(const px of [-.53,0,.53]){ const [x,z]=c.at(b,px,0); steam.push([x,z,1.25]); } if(on) FOOD.steam(c,steam);
  // the counter across the front of the kitchen, a gap at the end by the stairs for the staff; stools before it
  const zc=z0+kd-.4,ce=LW-1.0,cl=ce-x0,n=max(1,round(cl/2.4)),segs=[],stools=[];
  for(let i=0;i<n;i++){ const w=cl/n,it=c.tryPut('counter',x0+w*(i+.5),zc,0,{w:w-.01,d:.6,h:1.05,col:0x7a2a1e,top:0x2a1a12,till:i===n-1?w/2-.45:undefined}); if(!it) continue; segs.push(it);
    for(let u=-w/2+.36;u<=w/2-.3;u+=.62){ const [sx,sz]=c.at(it,u,.3+.42); const st=c.tryPut('barstool',sx,sz,PI,{into:it,col:0xa8201a}); if(st) stools.push(st); } }
  c.build(m=>{ for(const sg of segs) for(let u=-sg.o.w/2+.66;u<sg.o.w/2-.3;u+=1.24){ const [x,z]=c.at(sg,u,.12); FOOD.cond(m,x,1.05,z); } });
  if(boil.length) VL.look(c,boil[0].x+.8,z0+kd+.95,on?'Watch the pots':'Look at the pots',on?FOOD.SAY.pots:FOOD.SAY.potsOff,{it:boil[0],r:1.3});
  if(tags){ const tx=boil[0].x-.75>x0+.5?boil[0].x-.75:boil[boil.length-1].x+.85; VL.look(c,tx,z0+kd+.95,'Read the menu tags',FOOD.SAY.tags,{it:tags,r:1.1}); }
  // lanterns over the counter, every other one throwing light; out when the shop is shut
  for(let i=0,x=x0+1.2;x<ce;i++,x+=2.3) c.put('food_lantern',x,z0+kd-.05,0,{y:c.H-.6,cord:.36,dark:i%2===1,off:!open});
  // tables at the front, a bench by the second door for the takeaways
  const sets=FOOD.scan(c,x0+.06,LW-.06,z0+kd+1.7,z1-.1,{round:true,w:.8,n:4,a0:PI/4,col:0x3a2418,chair:'chair',chairCol:0x3a2418,seat:0xa8201a},6,2.25);
  const wait=L.nook!==null?c.fit('bench',L.nook,'right',.5,{w:1.6,back:true,col:0x3a2418,keep:false}):null;
  FOOD.board(c,bar,['left','front'],[.5,.3,.7],1.45,{piece:'food_photos',set:'shop'},'Look at the photographs',FOOD.SAY.shopPhotos);
  if(L.nook!==null) FOOD.decor(c,L.nook,{n:1,hang:['clock'],plant:true});
  // people
  const sunday={role:'Auntie Sunday',label:'Talk to Auntie Sunday',dress:'food_sunday',menu:FOOD.sundayMenu(c)},last=segs[segs.length-1];
  const cook=(b,i)=>{ const [x,z]=c.at(b,0,.4+.4); if(c.canStand(x,z,.25)) c.npc({role:'Cook',dress:'food_noodler',pose:'work',x,z,yaw:b.yaw+PI,lines:FOOD.SAY.cook}); };
  if(open){ if(last) VL.behind(c,last,{...sunday,dx:last.o.w/2-.45}); boil.forEach(cook);
    const nS=round(stools.length*min(.75,.15+c.busy*.6)),sat=FOOD.shuffle(c,stools).slice(0,nS); for(const st of sat) FOOD.sitAs(c,st,0,{role:'Customer',lines:FOOD.SAY.slurper,dress:'food_civvy'},FOOD.slurp);
    c.build(m=>{ for(const st of sat){ const sg=segs.find(q=>abs(st.x-q.x)<=q.o.w/2+.01); if(sg) FOOD.bowl(m,st.x,1.05,zc+.17); } });
    c.fill(sets,min(.55,7/max(1,sets.length*4)),{role:'Customer',lines:FOOD.SAY.slurper,look:FOOD.civvy(c)}); FOOD.bowls(c,sets);
    if(wait&&c.busy>.4) c.sit(wait,0,{role:'Takeaway customer',label:'Talk to the takeaway customer',lines:FOOD.SAY.takeaway,look:FOOD.civvy(c)()});
    if(c.busy>.6){ const p=VL.spot(c,bar); if(p) c.npc({role:'Takeaway customer',label:'Talk to the takeaway customer',x:p[0],z:p[1],yaw:PI,lines:FOOD.SAY.takeaway,look:FOOD.civvy(c)()}); } }
  else if(prep){ boil.forEach(cook); if(boil.length){ const [x,z]=c.at(boil[0],.9,.75); c.npc({...sunday,x,z,yaw:PI,pose:'work'}); } else if(last) VL.behind(c,last,sunday); }
  else { const t=sets[0]; if(t&&t.table){ const ch=t.chairs.find(Boolean); if(ch){ c.sit(ch,0,sunday); FOOD.paperwork(c,t.table); c.put('food_lantern',t.table.x,t.table.z,0,{y:c.H-.8,cord:.55,glow:[1,.62,.34]}); c.lamp(t.table.x,t.table.z,c.H-.95,{k:.85,col:[1,.66,.4],r:2.6}); } else VL.behind(c,last||t.table,sunday); } else if(last) VL.behind(c,last,sunday); }   // (the books, by one lantern, after closing)
  VL.seats(c,[...sets,...stools.map(q=>({chair:q})),...(wait?[{chair:wait}]:[])],.8); };
FOOD.noodle1=c=>{ const {x0,z0,z1,D}=c,h=c.hour,open=c.isOpen,prep=!open&&h>=4&&h<10,mop=!open&&h>=2&&h<4,pd=clamp(D*.32,3.2,4.0);
  const DR={name:'dining room',floor:{c:0x5a3826,m:'PLANK',p:9},wall:'oxblood',ceil:0x3a2a22,light:{kind:'pendant',col:'warm',k:open?1.1:.3,shade:0xa8201a}};
  const L=FOOD.landing(c,{room:DR,name:'landing',nook:'front room'}),LW=L.LW;
  const nr=c.room(x0,z0,LW,z0+pd,{name:'noodle room',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:open||prep?1.3:.3,n:[clamp(round((LW-x0)/4.5),1,2),1]}});
  const din=c.room(x0,z0+pd,LW,z1,{...DR,light:{...DR.light,n:FOOD.lgrid(LW-x0,z1-z0-pd,3.6,2)}});
  if(L.land!==null){ c.open(din,L.nook,{pass:1.1}); c.link(nr,L.land,{door:true,w:.85,at:z0+1.2}); } c.link(nr,din,{door:true,w:.9,at:x0+1.3});
  // the noodle room: the pulling bench, the drying racks, flour, the mixer, a sink
  const bench=VL.mid(c,'food_bench',nr,0,{keep:true});
  const racks=[]; for(const t of [.2,.42,.64,.86]){ const r=c.fit('food_noodlerack',nr,'back',t,{w:1.4}); if(r) racks.push(r); if(racks.length>=3) break; }
  VL.corner(c,'food_sacks',nr,'fl')||VL.corner(c,'food_sacks',nr,'bl'); VL.wall(c,'food_mixer',nr,['left','front'],{},[.5,.3,.7,.85]); VL.wall(c,'kitchen',nr,['right','front'],{w:1.4,sink:true},[.5,.7,.3]);
  if(racks.length) VL.lookAt(c,racks[0],'Look at the drying noodles',FOOD.SAY.dryNoodles,{d:.55});
  // the dining room: round tables for parties with lazy Susans, the fish tank, lanterns
  const sets=FOOD.scan(c,x0+.06,LW-.06,z0+pd+.15,z1-.1,{round:true,w:1.3,n:6,a0:0,col:FM.walnut,chair:'chair',chairCol:0x3a2418,seat:0xa8201a,cloth:0xf4f2ec},3,2.9);
  if(sets.length<2) sets.push(...FOOD.scan(c,x0+.06,LW-.06,z0+pd+.15,z1-.1,{round:true,w:.9,n:4,a0:PI/4,col:FM.walnut,chair:'chair',chairCol:0x3a2418,seat:0xa8201a},3-sets.length,2.3));
  c.build(m=>{ for(const s of sets) m.cyl(s.table.x,.77,s.table.z,(s.table.o.w||.9)*.3,(s.table.o.w||.9)*.3,.025,16,fc(0x3a2418)); });
  for(const s of sets) c.put('food_lantern',s.table.x,s.table.z,0,{y:c.H-.65,cord:.4,dark:s!==sets[0],off:!open});
  const tank=VL.wall(c,'fishtank',din,['back','left'],{},[.6,.8,.4,.5]); if(tank) VL.lookAt(c,tank,'Look at the fish',FOOD.SAY.fish,{d:.5});
  if(L.nook!==null){ VL.wall(c,'bench',L.nook,['right'],{w:1.4,back:true,col:0x3a2418},[.5,.3,.7]); FOOD.decor(c,L.nook,{n:1,plant:true}); }
  FOOD.board(c,din,['left','front'],[.5,.3,.7],1.45,{piece:'picture',w:.9,h:.6,frame:0xa8201a},'Look at the painting',['A painting of a mountain, a mist and a very small man fishing. He looks content. He has clearly never worked in a noodle bar.']);
  // people
  const nood={role:'Noodle maker',dress:'food_noodler',pose:'work',lines:FOOD.SAY.noodler};
  if((open||prep)&&bench){ const [x,z]=c.at(bench,0,-.45-.4); if(c.canStand(x,z,.25)) c.npc({...nood,x,z,yaw:bench.yaw}); else VL.behind(c,bench,nood); VL.lookAt(c,bench,'Watch the noodles being pulled',FOOD.SAY.pullNoodles,{d:.6}); }
  if(mop){ const p=VL.spot(c,din); if(p) c.npc({role:'Cleaner',dress:'cleaner',pose:'work',x:p[0],z:p[1],yaw:c.rr(-PI,PI),lines:FOOD.SAY.noodleMop}); }
  if(open){ const p=L.nook!==null?VL.spot(c,L.nook):VL.spot(c,din); if(p) c.npc({role:'Waiter',dress:'food_noodler',x:p[0],z:p[1],yaw:-PI/2,menu:FOOD.noodleUp(c),verb:'Order from',lines:FOOD.SAY.upWaiter});
    c.fill(sets,c.busy>.45?.6:.25,{role:'Diner',lines:FOOD.SAY.party,look:FOOD.civvy(c)}); FOOD.bowls(c,sets); }
  VL.seats(c,sets,.8); };
// a sitting room, cheaply: the sofa on a wall clear of the door, the television facing it, an armchair, a rug and a lamp
// (pieces against walls need no walk check; the doorways keep themselves clear)
FOOD.lounge=(c,id,o={})=>{ const r=c.R(id); let sofa=null,tv=null,arm=null;
  for(const [s,t] of [['back',.24],['back',.76],['right',.5],['left',.5],['back',.5]]){ sofa=c.fit('sofa',id,s,t,{n:3,col:o.col||FM.green,keep:false}); if(sofa) break; }
  if(sofa){ const [tx,tz]=c.at(sofa,0,1.12); c.tryPut('coffeetable',tx,tz,sofa.yaw,{w:1.0,into:sofa}); const [rx,rz]=c.at(sofa,0,1.05); c.put('rug',rx,rz,sofa.yaw,{w:2.4,d:1.7,col:o.rug||0x8a2a28});
    const opp={back:'front',front:'back',left:'right',right:'left'}[VL.sideOf(sofa)],[vx,vz]=c.at(sofa,0,2.7);
    tv=c.fit('tvunit',id,opp,VL.tOf(c,id,opp,sofa.x,sofa.z),{keep:false})||c.tryPut('tvunit',vx,vz,sofa.yaw+PI,{});
    for(const sd of [1,-1]){ const [ax,az]=c.at(sofa,sd*1.62,.95); arm=c.tryPut('armchair',ax,az,sofa.yaw-sd*1.22,{col:o.arm||FM.leather}); if(arm) break; }
    const [lx,lz]=c.at(sofa,-1.32,.02); c.tryPut('lamp',lx,lz,0,{}); }
  return {sofa,tv,arm}; };
FOOD.noodle2=c=>{ const h=c.hour,day=h>=8&&h<22;
  const sp=VL.spine(c,{rects:true,at:.42,cw:1.3,back:[4.2,2.4,3.7],front:[7.2,5.3],hall:{floor:'plank',wall:'cream',light:{kind:'bulb',col:'warm',k:.9,n:[2,1]}}});
  if(sp.stair!==null) VL.dress(c,sp.stair,{light:{kind:'bulb',col:'warm',k:.9,n:[1,1]}});
  const U=(r,o)=>r?VL.unit(c,sp.hall,r,o):null,[rk,rb,rs]=sp.back,[rl,rbd]=sp.front;
  const kit=U(rk,{name:'kitchen',floor:'lino',wall:'butter',light:{kind:'bulb',col:'warm',k:1.1,n:[1,1]}}),bath=U(rb,{name:'bathroom',floor:'tile',wall:'mint',light:{kind:'bulb',col:'neutral',k:1.1,n:[1,1]}});
  const box=U(rs,{name:'box room',floor:'plank',wall:'plaster',light:{kind:'bulb',col:'warm',k:.9,n:[1,1]}}),liv=U(rl,{name:'living room',floor:'carpet',wall:'rose',light:{kind:'pendant',col:'warm',k:1.2,n:[1,1]}}),bed=U(rbd,{name:'bedroom',floor:'plank',wall:'sky',light:{kind:'pendant',col:'warm',k:1.0,n:[1,1]}});
  const him={role:'Mr Achterberg',label:'Talk to Mr Achterberg',look:{hair:0xd8d4cc,top:0x6a7f8a,bot:0x4a4136,acc:0x8a7a63,wear:['trouser','sleeve','jacket','hairS']}};
  if(liv!==null){ const lo=FOOD.lounge(c,liv,{col:FM.plum,arm:FM.leather}); if(day){ const st=lo.arm||lo.sofa; if(st) c.sit(st,0,{...him,lines:FOOD.SAY.husband}); } VL.seats(c,[lo.sofa,lo.arm].filter(Boolean));
    const sh=VL.wall(c,'food_shrine',liv,['left','right','back','front'],{},[.5,.3,.7,.15,.85]); if(sh) VL.lookAt(c,sh,'Look at the shrine',FOOD.SAY.shrine,{d:.5});
    FOOD.board(c,liv,['back','left','right'],[.3,.7,.5],1.4,{piece:'food_photos',set:'shop'},'Look at the photographs',FOOD.SAY.shopPhotos);
    const r=c.R(liv),mj=FOOD.scan(c,r.x0+.1,r.x1-.1,r.z0+.1,r.z1-.1,{w:.9,d:.9,n:4,col:FM.walnut,chair:'chair',chairCol:FM.walnut,cloth:0x2f6a4a},1);
    if(mj.length){ const t=mj[0].table; c.build(m=>{ for(const s of [-1,1]) for(let i=0;i<6;i++){ m.box(t.x-.25+i*.1,.77,t.z+s*.32,.03,.04,.02,fc(0xf0ead8)); m.box(t.x+s*.32,.77,t.z-.25+i*.1,.02,.04,.03,fc(0xf0ead8)); } });
      if(day&&h>=15){ const ch=mj[0].chairs.find(Boolean); if(ch) c.sit(ch,0,{role:'Grandchild',dress:'kid',lines:FOOD.SAY.grandkid}); } VL.seats(c,mj,.8); }
    for(const [x,z] of [[.3,.5],[.7,.5]]){ const rr_=c.R(liv); c.put('food_lantern',rr_.x0+(rr_.x1-rr_.x0)*x,rr_.z0+(rr_.z1-rr_.z0)*z,0,{y:c.H-.6,cord:.4,dark:true,off:!day}); } }
  if(kit!==null) VL.kitchen(c,kit,{table:true}); if(bath!==null) VL.bath(c,bath); if(bed!==null) VL.bedroom(c,bed,{sleeper:.9,who:{...him,lines:FOOD.SAY.husbandNight}});
  if(box!==null){ for(const t of [.28,.72]) c.fit('shelf',box,'back',t,{w:1.2,d:.45,h:2.0,goods:'mixed',col:FM.steel,keep:false}); for(const w of ['fl','fr','lf']) if(VL.corner(c,'crate',box,w,{s:.8})) break; } };
VEN.noodle={name:'Noodle bar',door:'the noodle bar',ex:.8,hours:VL.open(10,2),busy:h=>.15+.85*max(exp(-(hrD(h,12.8)**2)/2.2),exp(-(hrD(h,19.5)**2)/3),.55*exp(-(hrD(h,.5)**2)/1.5)),
  floorName:i=>['the noodle bar','the dining room upstairs','Auntie Sunday’s flat'][i]||'',
  build(c){ const f=c.floor; if(f===0) FOOD.noodle0(c); else if(f===1) FOOD.noodle1(c); else FOOD.noodle2(c); c.way(); }};
