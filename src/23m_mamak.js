// ============================================================ the mamak at work, and seats to sit on
// The mamak on the lantern-street corner never closes. People eat at its tables, the roti man spins dough over his griddle out front and
// the tea man pulls teh tarik by the urns. Take a free chair (E) and raise your hand (E): the waiter comes over with his notepad, you
// choose from the menu and pay, and he brings it out on a tray. Eating it puts health back a little at a time.
// Every bench in the city is a seat as well.
const MY_MAMAK='Bright Star Mamak';
// the menu, as the board over the counter shows it and the waiter takes it down. hp: the health it puts back; spice: for how many
// seconds a strong drink keeps you sprinting faster (as the noodle bar's extra-hot bowl does)
const MY_MENU=[
  {k:'roti',n:'Roti Canai',p:2,hp:20,d:'flatbread with dhal curry'},
  {k:'eggroti',n:'Egg Roti',p:3,hp:30,d:'roti folded round an egg'},
  {k:'rice',n:'Nasi Lemak',p:4,hp:45,d:'coconut rice and sambal'},
  {k:'noodles',n:'Fried Noodles',p:5,hp:40,d:'with egg, tofu and chilli'},
  {k:'tea',n:'Teh Tarik',p:2,hp:10,d:'and you sprint faster',drink:1,spice:30},
  {k:'coffee',n:'Black Coffee',p:1,hp:5,d:'and you sprint faster',drink:1,spice:40},
  {k:'milo',n:'Iced Malt',p:2,hp:10,d:'chocolate malt on ice',drink:1},
  {k:'lime',n:'Iced Lime',p:2,hp:8,d:'fresh lime juice on ice',drink:1}];
const MY_MOST=4;                                                                    // things on one order
// the people at work and eating, and your order. st, what the waiter is doing about it: '' nothing | call (your hand is up) | come |
// greet | take (the menu is open) | fetch | cook | bring | serve | eat
const MYD={on:false,peds:[],w:null,cook:null,tea:null,st:'',t:0,hand:0,ord:null,q:[],spT:0,fxT:0,ck:{st:'spin',t:2.8}}; MY.dine=MYD;

// ---- the dishes, the glasses and the staff's things (made the first time they're needed)
const MYM={};
function myMeshes(){ if(MYM.plate) return MYM; const mk=f=>{ const m=new MB(512); f(m); return mkMesh(m); },steel={c:hex(0xb8bcc0),m:MAT.GLOSS,a:.5},bowl=(m,x,z,c)=>{ m.cyl(x,.016,z,.03,.038,.03,10,C(0xece8df)); m.cyl(x,.046,z,.033,.033,.004,10,C(c)); };
  MYM.plate=mk(m=>m.cyl(0,0,0,.115,.13,.016,16,C(0xf4f1ea)));
  MYM.food={
    roti:mk(m=>{ m.box(-.02,.016,.01,.07,.012,.055,C(0xd9a95a),.4); m.box(0,.028,-.015,.065,.012,.05,C(0xe6bd70),-.3); bowl(m,.072,.062,0xd08a2a); }),
    eggroti:mk(m=>{ m.box(-.015,.016,0,.075,.024,.065,C(0xd4a050),.2); m.box(-.015,.04,0,.06,.004,.05,C(0xe8c27a),.2); bowl(m,.072,.066,0xc9702a); }),
    rice:mk(m=>{ m.box(0,.016,0,.1,.004,.1,C(0x3f7a2a),.7); m.cyl(-.01,.02,-.005,.056,.032,.05,12,C(0xf3efe2)); m.cyl(.056,.02,.03,.026,.02,.016,8,C(0xb8321f)); m.cyl(.05,.02,-.045,.022,.02,.013,8,C(0xf6f2e6)); m.cyl(.05,.033,-.045,.011,.011,.003,6,C(0xf0b429));
      m.cyl(-.06,.02,.05,.017,.017,.006,8,C(0x8fc25a)); m.cyl(-.04,.02,.068,.017,.017,.006,8,C(0x8fc25a)); for(let i=0;i<6;i++) m.box(-.075+i*.011,.02,-.05+(i*7%3)*.01,.005,.006,.012,C(i%2?0x9a6a3a:0xc79a5a),i); }),
    noodles:mk(m=>{ m.cyl(0,.016,0,.09,.05,.04,12,C(0xc7802f)); for(let i=0;i<6;i++){ const a=i*1.1,r=.03+(i%3)*.018; m.box(cos(a)*r,.05-r*.3,sin(a)*r,.011,.009,.011,C([0xf0dc9a,0x5b9a3a,0xc8352b][i%3]),a); } })};
  const glass=(c,top)=>mk(m=>{ m.cyl(0,0,0,.032,.038,.11,10,C(c)); m.cyl(0,.11,0,.038,.037,.012,10,C(top)); });
  MYM.drink={tea:glass(0xc8925a,0xefdcc0),coffee:glass(0x3a2414,0x5a3a22),milo:glass(0x6b4226,0x8a5a3a),lime:glass(0xc8d86a,0xe4ecb0)};
  MYM.tray=mk(m=>m.cyl(0,0,0,.2,.21,.012,18,steel));
  MYM.pad=mk(m=>{ m.box(0,0,0,.045,.006,.065,C(0xf4f1ea)); for(let i=0;i<3;i++) m.box(0,.006,-.03+i*.02,.032,.001,.002,C(0x2f5fa8)); });
  MYM.mug=mk(m=>{ m.cyl(0,0,0,.042,.046,.11,10,steel); m.box(.05,.03,0,.008,.05,.006,steel); });
  MYM.stream=mk(m=>m.cyl(0,0,0,.011,.009,1,6,C(0xc8925a),false));
  MYM.dough=mk(m=>m.cyl(0,0,0,.3,.3,.006,16,C(0xf3ead6)));
  MYM.roti=mk(m=>{ m.cyl(0,0,0,.27,.27,.01,16,C(0xdcae5e)); for(let i=0;i<7;i++){ const a=i*2.3,r=.05+(i%4)*.05; m.cyl(cos(a)*r,.01,sin(a)*r,.025,.02,.002,7,C(0xa8692c)); } });
  return MYM; }
// where a person drawn this frame has their hands: the right one's grip, the left one's wrist (B: their bones, from drawPerson)
const myHand=(B,left)=>left?[B[76]-.3*B[68],B[77]-.3*B[69],B[78]-.3*B[70]]:[B[188],B[189],B[190]];
// a glass drawn with only k of its drink left (squashed down from the top)
function myGlass(mesh,x,y,z,k){ const d=drawMesh(mesh,x,y,z,0,1,{noSh:true}); M4.trs(d.bones,x,y,z,0,0,0,1,max(.08,k),1); }
// dishes laid out on a table in front of a seat (the main dishes in front, the drinks to the right), k of each still to eat
const MY_PLATE=[[0,.4],[.26,.42],[-.26,.42],[0,.7]], MY_CUP=[[-.28,.64],[-.17,.72],[.28,.64],[.17,.72]];
function myLay(s,list,k){ const T=s.T,dx=T.x-s.x,dz=T.z-s.z,l=len2(dx,dz)||1,fx=dx/l,fz=dz/l,y=T.y+.757; let f=0,g=0;
  for(const m of list){ const [a,b]=m.drink?MY_CUP[g++%4]:MY_PLATE[f++%4],x=s.x+fx*b+fz*a,z=s.z+fz*b-fx*a;   // a > 0 is the sitter's left
    if(m.drink) myGlass(MYM.drink[m.k],x,y,z,k); else { drawMesh(MYM.plate,x,y,z,s.yaw,1,{noSh:true}); if(k>0) drawMesh(MYM.food[m.k],x,y,z,s.yaw,.25+.75*k,{noSh:true}); } } }

// ---- seats: the mamak's chairs (myMamak keeps them by their tables) and both ends of every bench
const myBench=it=>it.mySeats||(it.mySeats=[-1,1].map(k=>{ const c=cos(it.yaw),s=sin(it.yaw),q=it.s||1,lx=k*.42*q,lz=.02*q; return {x:it.x+lx*c+lz*s,z:it.z-lx*s+lz*c,y:it.y,yaw:it.yaw,h:.49*q,kind:'bench',it}; }));
function mySeatNear(){ let best=null,bd=0,bs=1e9; const M=MY.mamak,fx=sin(PL.yaw),fz=cos(PL.yaw),f=s=>{ if(s.who||NET.sat(s)) return; const dx=s.x-PL.x,dz=s.z-PL.z,d=len2(dx,dz); if(d>1.3||abs(s.y-PL.y)>.7) return; const k=d-.45*max(0,(dx*fx+dz*fz)/(d||1)); if(k<bs){ bs=k; bd=d; best=s; } };   // (the seat you face wins over one just behind you)
  if(M&&M.tables&&len2(M.o.x-PL.x,M.o.z-PL.z)<30) for(const T of M.tables) T.ch.forEach(f);
  if(INST.bench) INST.bench.grid.each(PL.x-2,PL.z-2,PL.x+2,PL.z+2,it=>{ if(!it.gone) myBench(it).forEach(f); });
  return best&&{s:best,d:bd}; }
// what E does at a seat (updatePlaces asks, once the shop counters and doors have had their say): sit down, call the waiter, get up
function myDineSpot(bd){ const S=PL.seat,s=S&&S.my,D=MYD;
  if(s) return s.kind==='chair'&&!D.st&&D.w&&!D.w.down?{label:'Raise your hand for the waiter',go:myRaise}:{label:'Stand up',go:myStand};
  if(S||PL.car||PL.swim||PL.climb||INT.on) return null; const n=mySeatNear(); if(!n||n.d>bd-.3) return null;
  return {label:n.s.kind==='bench'?'Sit on the bench':'Sit down',go(){ mySit(n.s); }}; }
// (hold: the keys that walked you to the seat must be let go before a step gets you up again)
function mySit(s){ PL.seat={x:s.x,z:s.z,y:s.y,yaw:s.yaw,h:s.h,back:[PL.x,PL.z],my:s,hold:true}; s.who=PL; PL.x=s.x; PL.z=s.z; PL.yaw=s.yaw; PL.vx=PL.vz=0; }
function myStand(){ const S=PL.seat; if(!S||!S.my) return; S.my.who=null; PL.seat=null; MYD.hand=0; const [x,z]=S.back; PL.x=x; PL.z=z; PL.y=groundAt(x,z,S.y+1.5).y; PL.vx=PL.vy=PL.vz=0; }
function myRaise(){ const s=PL.seat&&PL.seat.my,D=MYD; if(!s||D.st||!D.w) return; D.ord={seat:s,items:null,st:'',left:0,got:0,hp:0,dur:1}; D.st='call'; D.t=1.2; D.hand=2.4; }
// you sitting: getting up when you walk off (or anything throws you out of the seat), and the hand going down again
function myPlayerSeat(dt){ if(MYD.hand>0) MYD.hand-=dt; const S=PL.seat; if(!S||!S.my) return; const s=S.my;
  if(PL.dead||PL.down||PL.car||INT.on||s.it&&s.it.gone){ s.who=null; PL.seat=null; return; }
  const mv=K('KeyW')||K('KeyA')||K('KeyS')||K('KeyD')||K('ArrowUp')||K('ArrowDown')||K('ArrowLeft')||K('ArrowRight')||abs(INP.lx)+abs(INP.ly)>.3;
  if(S.hold){ if(!mv) S.hold=false; } else if(mv||HIT('Space')) myStand(); }

// ---- poses
// a mouthful now and then: the right hand from the plate up to the mouth and back, the left resting by the plate
function myEatArms(P,t){ const u=max(0,sin(t))**4; P.tx=.1; P.la=-.85; P.lf=-.7; P.las=.24; P.ra=lerp(-.85,-1.0,u); P.rf=lerp(-.7,-2.3,u); P.ras=lerp(.22,.34,u); P.hx=lerp(.3,.06,u); }
// you at the table (60_player.js asks as it poses you sitting): the hand up for the waiter, eating, or waiting with your hands on the table
function mySeatPose(Q){ const s=PL.seat&&PL.seat.my,o=MYD.ord; if(!s||s.kind!=='chair') return;
  if(MYD.hand>.25){ Q.ra=-2.95+.14*sin(GAME.t*9); Q.rf=-.25; Q.ras=.16; Q.la=-.8; Q.lf=-.6; Q.las=.2; Q.hx=-.06; return; }
  if(o&&o.seat===s&&o.st==='served'&&o.left>0){ myEatArms(Q,GAME.t*1.8); return; }
  Q.la=Q.ra=-.8; Q.lf=Q.rf=-.62; Q.las=Q.ras=.2; Q.tx=.05; }
const myDinerPose=(P,p)=>{ poseSit(P); myEatArms(P,GAME.t*p.ew+p.ph0); P.hyw=.3*sin(GAME.t*.21+p.ph0); };
const myChatPose=(P,p)=>{ poseSit(P); P.la=P.ra=-.82; P.lf=P.rf=-.6; P.las=P.ras=.22; P.tx=.04; P.hx=.05; P.hyw=p.look2; };
// the waiter: notepad out, carrying the tray, setting it down
const myPadPose=P=>{ poseIdle(P,GAME.t); P.la=-.75; P.lf=-1.1; P.las=-.22; P.ra=-.8+.05*sin(GAME.t*13); P.rf=-1.25; P.ras=-.32; P.hx=.3; P.hyw=0; };
const myCarryPose=(P,p)=>{ if(p.sp>.25) poseWalk(P,p.ph,p.sp); else poseIdle(P,GAME.t); P.la=P.ra=-1.2; P.lf=P.rf=-.5; P.las=P.ras=.04; };
const myServePose=P=>{ poseIdle(P,GAME.t); P.tx=.32; P.la=P.ra=-1.35; P.lf=P.rf=-.25; P.las=P.ras=.04; P.hx=.25; P.hyw=0; };
// the roti man: spin the dough out thin, slap it down on the griddle, turn it as it cooks, fold it onto the stack
const myCookPose=P=>{ poseIdle(P,GAME.t); const c=MYD.ck,t=GAME.t; P.hyw=0; P.tx=.14; P.hx=.32;
  if(c.st==='spin'){ const w=t*11; P.la=-1.35+.28*sin(w); P.ra=-1.35-.28*sin(w); P.lf=-.95-.25*cos(w); P.rf=-.95+.25*cos(w); P.las=P.ras=-.06; P.ty=.08*sin(w); P.hx=.12; }
  else if(c.st==='slap'){ P.la=P.ra=-1.0; P.lf=P.rf=-.3; P.las=P.ras=.05; P.tx=.3; P.hx=.42; }
  else if(c.st==='cook'){ P.ra=-1.15+.12*sin(t*5); P.rf=-.75; P.ras=.08; P.la=-.95; P.lf=-.55; P.las=.2; P.tx=.2; P.hx=.45; }
  else { P.la=P.ra=-1.1; P.lf=P.rf=-.75+.3*sin(t*9); P.las=P.ras=-.02; P.tx=.22; P.hx=.45; } };
// the tea man pulls teh tarik: one mug held high, poured in a long stream down into the other, and back up again
const myPull=()=>.5+.5*sin(GAME.t*2.1);
const myTeaPose=P=>{ poseIdle(P,GAME.t); const k=myPull(); P.ra=lerp(-2.0,-2.95,k); P.rf=lerp(-.5,-.08,k); P.ras=-.22; P.la=-.55; P.lf=-1.2; P.las=-.25; P.hx=lerp(.2,-.05,k); P.hyw=0; };

// ---- the people: staff when you come near, diners filling the tables
// (a staff member's draw keeps their bones, so their things can go in their hands)
const myDrawKeep=function(){ const n=dpI; Ped.prototype.draw.call(this); this.B=dpI>n?DP[dpI-1].bones:null; };
function myDineOn(){ const M=MY.mamak,o=M.o,ax=M.ax,D=MYD; D.on=true; myMeshes();
  const at=(u,v,look,fn,back)=>{ const [x,z]=LW(o,ax*u,v),y=groundAt(x,z,M.yf+1.2).y,p=new Ped(x,z,look,{y,fixed:true,ghost:true,amb:false,hp:80}); p.yaw=o.yaw+(back?PI:0); p.pin=[x,z,p.yaw]; p.poseFn=fn; p.t=1e9; p.draw=myDrawKeep; return p; };
  D.cook=at(o.hx-1.3,o.hz+1.1+.5+.32,makeLook({skin:0x5f3c28,hair:0x161210,top:0xf4f2ec,bot:0x3b4a6b,shoe:0x3a2a1e,acc:0xf4f2ec,wear:['trouser','beanie'],s:1}),myCookPose,true);
  D.tea=at(2.2,-o.hz+1.6,makeLook({skin:0x7a4e32,hair:0x161210,top:0xf4f2ec,bot:0x2b2b2d,shoe:0x15130f,acc:0x2b2b2d,wear:['trouser','sleeve','hairS'],s:1.02}),myTeaPose);
  const w=D.w=at(-2,-o.hz+1.8,makeLook({skin:0x6a4128,hair:0x161210,top:0xf4f2ec,bot:0x1d1d20,shoe:0x15130f,acc:0x1f4a33,wear:['trouser','sleeve','hairS','waist'],s:.98}),null);
  w.post=w.pin; w.pin=null; w.state='ai'; w.path=[]; w.think=myWalk;
  const n=myWant(); for(let i=0;i<n;i++) myDiner(true); }
function myDineOff(){ const D=MYD; for(const p of [...D.peds,D.w,D.cook,D.tea]) if(p){ p.gone=true; if(p.mys) p.mys.who=null; } D.peds.length=0; D.w=D.cook=D.tea=null; D.on=false; D.st=''; D.ord=null; }
const myWant=()=>{ const h=GAME.hour; return round((h<2||h>=22?12:h<6?6:h<11?10:15)*(GFX.crowd??1)); };
// a diner at a free chair: not the one your order is going to, and (once you're close) not one you're looking at
function myDiner(any){ const M=MY.mamak,o=MYD.ord,L=[]; for(const T of M.tables) for(const s of T.ch) if(!s.who&&!(o&&o.seat===s)&&!NET.sat(s)&&(any||!inView(s.x,s.y+1,s.z,1.2))) L.push(s); if(!L.length) return;
  const s=pick(L,R),p=new Ped(s.x,s.z,makeLook(),{y:s.y,ghost:true,amb:false}); p.yaw=s.yaw; p.t=1e9; p.mys=s; s.who=p; p.ew=rr(1.2,1.8,R); p.ph0=R()*TAU; p.style=R()<.3?1:0; p.look2=rr(-.6,.6,R); p.poseFn=p.style?myChatPose:myDinerPose;
  p.dish=pick(MY_MENU.filter(m=>!m.drink),R); p.drink=pick(MY_MENU.filter(m=>m.drink),R); p.stay0=p.stay=rr(60,180,R); p.left=rr(.5,1,R); MYD.peds.push(p); }
// a diner who was frightened or knocked over leaves their seat to the town's usual crowd
function myFree(p){ if(p.mys) p.mys.who=null; p.mys=null; p.poseFn=null; p.ghost=false; p.amb=true; p.talkT=0; }
// the waiter walks his path, slowing for the last step
function myWalk(){ const p=this.path[0]; if(!p) return null; const dx=p[0]-this.x,dz=p[1]-this.z,l=len2(dx,dz),last=this.path.length===1; if(l<(last?.12:.4)){ this.path.shift(); return null; } return [dx/l,dz/l,last?min(1.8,.5+l*2.2):1.8]; }
// his way from his spot at the counter to the corner of your table beside you: up the aisle by the party wall, then along the gap
// between two rows (the tables are packed too close to cut across); to the tables outside, out of the front and along the shop
function myRoute(s){ const M=MY.mamak,o=M.o,ax=M.ax,HX=o.hx,HZ=o.hz,P=(u,v)=>LW(o,ax*u,v),L=(x,z)=>{ const dx=x-o.x,dz=z-o.z; return [ax*(dx*o.c-dz*o.s),dx*o.s+dz*o.c]; };
  const T=s.T,[tu,tv]=L(T.x,T.z),[su,sv]=L(s.x,s.z),a=atan2(su-tu,sv-tv),posts=[[HX-.22,HZ-.22],[HX-.22,HZ-5.2],[HX-.22,-HZ+2.6],[HX-4.6,HZ-.22],[-(HX-1.8),HZ-.22]];
  const sc=q=>q[1]-.5*min(1,...posts.map(p=>len2(p[0]-q[0],p[1]-q[1]))); let c=null;
  for(const d of [PI/4,-PI/4]){ const q=[tu+sin(a+d)*.9,tv+cos(a+d)*.9]; if(!c||sc(q)<sc(c)) c=q; }   // of the two corners beside you, the one nearer the counter
  const out=min(...M.tables.filter(q=>q.out).map(q=>L(q.x,q.z)[1]))-1.15,lane=T.out||c[1]>tv&&tv>HZ-2.5?out:c[1]<tv?tv-1.2:tv+1.2;
  if(lane<-HZ+5.5) return [P(c[0],lane),P(c[0],c[1])];   // the row nearest the counter: straight across the open floor
  return [P(-3.5,-HZ+3.1),P(-3.5,lane),P(c[0],lane),P(c[0],c[1])]; }
function myGo(w,path){ w.path=path; w.state='ai'; }
// and back to his spot: retracing as much of the way as he'd come (all of it, once he's at the table)
const myBack=(w,s)=>{ const r=myRoute(s); return [...r.slice(0,r.length-w.path.length).reverse(),w.post]; };
const myFace=(p,x,z,dt)=>{ p.yaw=dampA(p.yaw,atan2(x-p.x,z-p.z),8,dt); };

// ---- every frame (simulate, while playing)
function myDineUpdate(dt){ myPlayerSeat(dt); const M=MY.mamak,D=MYD; if(!M||!M.tables) return; const d=len2(M.o.x-PL.x,M.o.z-PL.z);
  if(d>150){ if(D.on) myDineOff(); return; } if(!D.on){ if(d>125) return; myDineOn(); }
  // the staff stay at their posts, whatever the traffic does
  for(const p of [D.cook,D.tea]){ if(!p||p.down||p.rise>0) continue; p.state='idle'; p.x=p.pin[0]; p.z=p.pin[1]; p.vx=p.vz=0; p.yaw=p.pin[2]; }
  const c=D.ck; c.t-=dt; if(c.t<0){ const n={spin:['slap',.35],slap:['cook',3.2],cook:['fold',.9],fold:['spin',2.8]}[c.st]; c.st=n[0]; c.t=n[1]; }
  // diners: sat still at their chairs, chatting now and then; one leaves when nobody's looking, another sits down
  for(let i=D.peds.length-1;i>=0;i--){ const p=D.peds[i],s=p.mys; if(p.gone||p.down||p.rise>0||p.state!=='idle'||!s){ myFree(p); D.peds.splice(i,1); continue; }
    if(NET.sat(s)){ s.who=null; p.gone=true; D.peds.splice(i,1); continue; } p.x=s.x; p.z=s.z; p.y=s.y; p.yaw=s.yaw; p.vx=p.vz=0; p.stay-=dt; p.left=max(.12,p.left-dt/p.stay0*.8); if(p.style&&R()<dt*.3) p.talkT=GAME.t+rr(1.5,4,R);
    if(p.stay<0&&(d>45||!inView(p.x,p.y+1,p.z,1.2))){ s.who=null; p.gone=true; D.peds.splice(i,1); } }
  D.spT-=dt; if(D.spT<0){ D.spT=rr(1,4,R); if(D.peds.length<myWant()) myDiner(d>70); }
  myWaiter(dt,d); myEat(dt);
  // steam off the griddle and the tea urns
  D.fxT-=dt; if(D.fxT<0&&len2(M.o.x-CAM.x,M.o.z-CAM.z)<40){ D.fxT=.2; const st=M.stall; if(st&&c.st==='cook') emit(0,st.x+rr(-.15,.15,R),st.y+.1,st.z+rr(-.15,.15,R),0,rr(.3,.5,R),0,.05,.25,.9,.88,.85,.14,rr(1,1.6,R),-.15,.9,1,rr(-.5,.5,R));
    for(const u of M.urns) if(R()<.35) emit(0,u[0]+rr(-.05,.05,R),u[1],u[2]+rr(-.05,.05,R),0,rr(.25,.4,R),0,.04,.2,.95,.95,.95,.12,rr(1.2,1.8,R),-.1,.9,1,rr(-.5,.5,R)); } }
// the waiter's round: you raise your hand, he comes over, takes the order, fetches it from the counter, sets it down and goes back
function myWaiter(dt,d){ const D=MYD,w=D.w,o=D.ord,fy=MY.mamak.o.yaw; if(!w) return; if(w.down||w.rise>0) return; if(w.state!=='ai') w.state='ai';
  if(d>60&&D.st){ D.st=''; D.ord=null; w.tray=false; w.poseFn=null; w.path=[]; w.x=w.post[0]; w.z=w.post[1]; return; }   // you've gone: it's all called off
  const s=o&&o.seat,here=s&&PL.seat&&PL.seat.my===s,give=t=>{ w.poseFn=null; w.say(t); myGo(w,myBack(w,s)); D.ord=null; D.st=''; };
  switch(D.st){
    case '': case 'eat': if(!w.path.length) myFace(w,w.x+sin(fy),w.z+cos(fy),dt); break;
    case 'call': D.t-=dt; if(!here){ D.ord=null; D.st=''; break; } if(D.t<0&&!w.path.length){ w.say(pick(['Coming, boss!','Yes boss, one moment!','Coming!'],R)); myGo(w,myRoute(s)); D.st='come'; } break;
    case 'come': if(!here){ give('Okay, never mind.'); break; } if(!w.path.length){ D.st='greet'; D.t=.7; w.poseFn=myPadPose; w.say('Yes boss, what would you like?'); } break;
    case 'greet': myFace(w,PL.x,PL.z,dt); D.t-=dt; if(!here){ give('Okay, never mind.'); break; } if(D.t<0){ D.st='take'; D.q=MY_MENU.map(()=>0); UI.menu(myOrderMenu); } break;
    case 'take': if(UI.modal) break; if(!o.items){ give('No problem, boss.'); break; } w.poseFn=null; w.say(pick(['Okay boss, coming right up!','One moment, boss!'],R)); myGo(w,myBack(w,s)); D.st='fetch'; break;   // (the menu has closed)
    case 'fetch': if(!w.path.length){ D.st='cook'; D.t=rr(2.5,4,R); } break;
    case 'cook': myFace(w,w.x-sin(fy),w.z-cos(fy),dt); D.t-=dt; if(D.t<0){ w.tray=true; w.poseFn=myCarryPose; myGo(w,myRoute(s)); D.st='bring'; } break;
    case 'bring': if(!w.path.length){ D.st='serve'; D.t=1; w.poseFn=myServePose; } break;
    case 'serve': myFace(w,s.T.x,s.T.z,dt); D.t-=dt; if(D.t<.5&&w.tray){ w.tray=false; o.st='served'; o.left=1; o.hp=o.items.reduce((a,m)=>a+m.hp,0); o.dur=3+2.2*o.items.length; }
      if(D.t<0){ w.poseFn=null; w.say(pick(['Here you go, boss. Enjoy!','Enjoy your meal, boss!'],R)); myGo(w,myBack(w,s)); D.st='eat'; } break; } }
// the order: how many of each (‹ › or Enter), then pay. Leaving the menu sends the waiter away again
function myOrderMenu(){ const D=MYD,q=D.q; let n=0,tot=0,hp=0; MY_MENU.forEach((m,i)=>{ n+=q[i]; tot+=q[i]*m.p; hp+=q[i]*m.hp; });
  const items=MY_MENU.map((m,i)=>({t:m.n,d:`${fmtMoney(m.p)} · +${m.hp} health${m.drink&&m.spice?', ':' · '}${m.d}`,v:q[i],adj(a){ if(a>0&&(q[i]>=3||n>=MY_MOST)) q[i]=0; else q[i]=clamp(q[i]+a,0,3); }}));
  items.push({t:n?`Order ${n===1?'it':`these ${n}`} · +${min(100,hp)} health`:'Choose something first',p:n?-tot:0,off:!n,act(){ if(!D.ord){ UI.close(); return; } price(tot,()=>{ D.ord.items=MY_MENU.flatMap((m,i)=>Array(q[i]).fill(m)); UI.close(); }); }});
  return {title:MY_MAMAK,sub:`Choose how many with ‹ ›, up to ${MY_MOST} things, then order.`,items,leave:'Nothing, thanks'}; }
// eating: health comes back as the plates empty, only while you're sat at them (stand up and it waits for you, sit elsewhere or leave and it's cleared)
function myEat(dt){ const D=MYD,o=D.ord; if(!o||o.st!=='served') return; const s=PL.seat&&PL.seat.my;
  if(o.left<=0){ if(s!==o.seat) D.ord=null; return; }   // the empty plates go once you get up
  if(s!==o.seat){ if((D.st===''||D.st==='eat')&&(s&&s.kind==='chair'||len2(o.seat.x-PL.x,o.seat.z-PL.z)>40)){ D.ord=null; D.st=''; } return; }
  const k=min(o.left,dt/o.dur),h0=PL.hp; o.left-=k; PL.hp=min(100,PL.hp+o.hp*k); o.got+=PL.hp-h0;
  if(o.left<=1e-4){ o.left=0; for(const m of o.items) appDid('my_'+m.k); const sp=max(0,...o.items.map(m=>m.spice||0)); if(sp) GAME.spice=max(GAME.spice||0,sp); UI.toast(o.got>=1?`That hit the spot · +${round(o.got)} health`:'That hit the spot'); if(D.st==='eat') D.st=''; } }

// ---- every picture: what's on the tables and in people's hands
function myDineDraw(){ const D=MYD,M=MY.mamak; if(!D.on||!M||len2(M.o.x-CAM.x,M.o.z-CAM.z)>70) return;
  for(const p of D.peds) if(p.mys&&!p.gone) myLay(p.mys,[p.dish,p.drink],p.left);
  const o=D.ord; if(o&&o.st==='served') myLay(o.seat,o.items,o.left);
  // the roti man's dough: spun between his hands, slapped down, cooked golden, folded onto the stack
  const c=D.ck,st=M.stall,k=D.cook; if(st&&k&&k.B&&!k.down&&!(k.rise>0)){ const l=myHand(k.B,1),r=myHand(k.B,0),m=[(l[0]+r[0])/2,(l[1]+r[1])/2+.05,(l[2]+r[2])/2],y=st.y+.056;
    if(c.st==='spin') drawMesh(MYM.dough,m[0],m[1],m[2],GAME.t*12,.5+.5*(1-c.t/2.8),{p:.3*sin(GAME.t*7),noSh:true});
    else if(c.st==='slap'){ const f=1-c.t/.35; drawMesh(MYM.dough,lerp(m[0],st.x,f),lerp(m[1],y,f*f),lerp(m[2],st.z,f),0,1,{noSh:true}); }
    else if(c.st==='cook') drawMesh(MYM.roti,st.x,y,st.z,.7,1,{noSh:true});
    else { const f=1-c.t/.9; drawMesh(MYM.roti,lerp(st.x,st.sx,f),y+.1*sin(f*PI),lerp(st.z,st.sz,f),.7,1-.6*f,{noSh:true}); } }
  // the tea man's two mugs, and the tea poured between them
  const t=D.tea; if(t&&t.B&&!t.down&&!(t.rise>0)){ const r=myHand(t.B,0),l=myHand(t.B,1); drawMesh(MYM.mug,r[0],r[1]-.06,r[2],t.yaw,1,{p:.35,noSh:true}); drawMesh(MYM.mug,l[0],l[1]-.1,l[2],t.yaw,1,{noSh:true});
    const a=[l[0],l[1]+.01,l[2]],dx=r[0]-a[0],dy=r[1]-.06-a[1],dz=r[2]-a[2],h=Math.hypot(dx,dy,dz); if(dy>.15){ const q=drawMesh(MYM.stream,a[0],a[1],a[2],0,1,{noSh:true}); M4.trs(q.bones,a[0],a[1],a[2],atan2(dx,dz),acos(dy/h),0,1,h,1); } }
  // the waiter's notepad, or his tray with your order on it
  const w=D.w; if(w&&w.B&&!w.down&&!(w.rise>0)){ const l=myHand(w.B,1),r=myHand(w.B,0);
    if(w.poseFn===myPadPose) drawMesh(MYM.pad,l[0],l[1]+.01,l[2],w.yaw,1,{p:-.7,noSh:true});
    if(w.tray&&o&&o.items){ const x=(l[0]+r[0])/2,y=(l[1]+r[1])/2+.02,z=(l[2]+r[2])/2,cy=cos(w.yaw),sy=sin(w.yaw); drawMesh(MYM.tray,x,y,z,w.yaw,1,{noSh:true});
      o.items.forEach((m,i)=>{ const a=(i%2-.5)*.17,b=(floor(i/2)%2-.5)*.15,px=x+a*cy+b*sy,pz=z-a*sy+b*cy; if(m.drink) myGlass(MYM.drink[m.k],px,y+.012,pz,1); else { drawMesh(MYM.plate,px,y+.012,pz,w.yaw,.75,{noSh:true}); drawMesh(MYM.food[m.k],px,y+.012,pz,w.yaw,.75,{noSh:true}); } }); } } }
