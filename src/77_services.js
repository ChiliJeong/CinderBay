// ============================================================ services: places you go to have something done
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Shop units: one floor, the street door at the front.
// The sulphur spa, the laundrette, the dry cleaner, the dentist, the bank, the ferry ticket office, the gym, the vet, the
// Button Museum and the barber. Shared helpers and lines are SRV.*, pieces FURN.srv_*.

const SRV={};
SRV.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+3)%list.length];          // the same pick on every visit
SRV.first=(L,f)=>{ for(const a of L){ const r=f(a); if(r) return r; } return null; };
SRV.lg=(w,d,sp=3.1,cap=3)=>[clamp(round(w/sp),1,cap),clamp(round(d/sp),1,cap)];   // a ceiling-light grid for a w x d room
SRV.got={};                                                                   // one-off things already done, by building

// ---------------------------------------------------------------- people who look the same on every visit
SRV.SKIN=[0xf0c9a4,0xd9a06f,0xb27a4e,0x8a5a3a,0x5f3c28,0xe6b58a];
SRV.HAIR=[0x1d1614,0x3b261b,0x6d4527,0xa8793f,0x7a2f1d,0x2a1d17];
// a look from a seed. o: any of skin hair top bot shoe acc (a colour, or a list to pick from), wear (a list, or P=>list), old, kid, s
SRV.look=(seed,o={})=>{ const r=mulberry((seed>>>0)||7),P=a=>a[floor(r()*a.length)],v=(k,d)=>{ const q=o[k]??d; return Array.isArray(q)?P(q):q; },sk=v('skin',SRV.SKIN);
  return makeLook({skin:sk,hair:v('hair',o.old?[0xc9b79a,0x8d8d8a,0xe6e2da]:SRV.HAIR),
    top:o.top==='skin'?sk:v('top',[0x2f6f73,0xe9dcc2,0x3d4d6a,0x6d7f4a,0x8a3f4a,0x2b2b2d,0xb98a6a,0xf2efe6,0x5a4a6a,0x9cb8b0]),bot:v('bot',[0x2e3440,0x4a4136,0x6b5a45,0x1f1f22,0x3f5568,0x8a7a63]),
    shoe:o.shoe==='skin'?sk:v('shoe',[0x1b1817,0x5a3d28,0xe9e2d4,0x8a2f22]),acc:v('acc',[0x2b2b2d,0x3d4d6a,0x4a4136,0x2f4a3a,0x5a4a6a,0x6b4a35,0x5a2f2a]),
    wear:typeof o.wear==='function'?o.wear(P):o.wear||P(o.kid?[['trouser','hairS'],['skirt','hairL'],['trouser','cap','hairS'],['skirt','bun']]:o.old?[['trouser','hairS','sleeve','jacket'],['skirt','bun','sleeve'],['trouser','sleeve','hairS']]:
      [['trouser','hairS','sleeve'],['trouser','hairL','sleeve'],['skirt','hairL'],['trouser','bun','sleeve','jacket'],['trouser','hairS','jacket','sleeve'],['skirt','bun','sleeve']]),
    s:o.s??(o.kid?.7+r()*.1:o.old?.9+r()*.07:.93+r()*.12)}); };
SRV.who=(c,n,o={})=>SRV.look(ihash(c.seed,n*131+7,c.floor*977+3),o);         // n tells the people of one building apart
// what people wear (SRV.who(c,n,SRV.U.barber)); a customer is SRV.U.civvy, an old one SRV.U.old
SRV.U={
  civvy:{},
  old:{old:true,top:[0x8a5a3a,0x6d7f4a,0x9cb8b0,0xb98a6a,0x5a4a6a,0x7a6a5a],bot:[0x4a4136,0x6b5a45,0x2e3440]},
  kid:{kid:true,top:[0xc9502f,0x2f6f73,0xd9a62e,0x9cb8b0,0x8a3f4a]},
  barber:{top:0xf4f2ec,acc:0xf4f2ec,bot:[0x2b2b2d,0x1f1f22,0x3a3f46],shoe:0x15130f,wear:P=>['trouser','sleeve','jacket',P(['hairS','hairS','bun'])]},
  clerk:{top:[0xdfe8ee,0xf2efe6,0xe9dcc2,0xc9d6dc],bot:[0x2e3440,0x3f5568,0x4a4136,0x2b2b2d],shoe:0x1b1817,wear:P=>['trouser','sleeve',P(['hairS','bun','hairL'])]},
  suit:{top:[0xf2efe6,0xdfe8ee],acc:[0x2f3640,0x3b3f46,0x26313d,0x1c1c1e],bot:[0x2b3136,0x26313d],shoe:0x15130f,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun','hairS'])]},
  doctor:{top:0xf4f4f0,acc:0xf4f4f0,bot:[0x2f3338,0x3f5568],shoe:0xe9e2d4,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun'])]},
  scrubs:{top:[0x6fa59a,0x5d86a8,0x8fb8b4],shoe:0xf4f4f0,wear:P=>['trouser',P(['bun','hairS'])]},
  guard:{top:0x2b3136,bot:0x2b3136,shoe:0x111111,acc:0x2b3136,wear:['trouser','sleeve','cap']},
  robe:{top:0xf6f4ee,bot:0xf6f4ee,shoe:0xf6f4ee,wear:P=>['sleeve','skirt',P(['bun','hairS','hairL'])]},
  spa:{top:[0x2f6f73,0x5d7a6a],bot:[0x2f6f73,0x5d7a6a],shoe:0xe9e2d4,wear:P=>['trouser',P(['bun','hairS'])]},
  gym:{top:[0xc2452a,0x2f6f73,0x2b2b2d,0xf2efe6,0x3d4d6a,0x8a3f4a],bot:[0x1f1f22,0x2e3440,0x3f5568],shoe:0xe9e2d4,wear:P=>[P(['trouser','skirt']),P(['hairS','bun'])]},
  trainer:{top:0x2b2b2d,bot:0x1f1f22,shoe:0xe9e2d4,wear:P=>['trouser',P(['hairS','bun'])]},
  presser:{top:[0xf2efe6,0xdfe8ee,0xe9dcc2,0xc9d6dc],bot:[0x2e3440,0x4a4136,0x3f5568],shoe:0x1b1817,wear:P=>['trouser',P(['hairS','bun','hairS'])]},   // short sleeves: it is hot by the presses
  swim:{top:'skin',bot:[0x23408a,0xb0201c,0x1f1f22,0x2f6f73],shoe:'skin',wear:P=>['trouser',P(['hairS','hairS','bun'])]},
  swimF:{top:[0x23408a,0xb0201c,0x1f1f22,0xd9a62e,0x2f6f73],bot:[0x23408a,0xb0201c,0x1f1f22],wear:P=>['trouser',P(['bun','hairL','bun'])]},
  cleaner:{top:[0xe6e2d8,0xdfe8ee],bot:0x2e3440,acc:[0x2f6f73,0x3d4d6a],shoe:0x1b1817,wear:P=>['trouser','waist','sleeve',P(['bun','hairS'])]},   // a tabard over a work shirt
  shop:{top:[0xf2efe6,0xdfe8ee,0xe9dcc2],acc:[0x2f6f73,0x6a2a3a,0x23304a,0x4a5a3a],bot:[0x2e3440,0x3f3a36,0x2b2b2d],shoe:0x1b1817,wear:P=>['trouser','waist','sleeve',P(['hairS','bun','hairL'])]},   // counter staff: a tabard or waistcoat
};
// one person to place: SRV.p(c,n,'barber',{role,lines,...}) gives the ctx.npc options with their look
SRV.p=(c,n,u,o={})=>({look:SRV.who(c,n,SRV.U[u]||SRV.U.civvy),...o});

// ---------------------------------------------------------------- how they hold themselves (poseFn)
SRV.snip=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*5+q.off*9; P.tx=.16; P.hx=.22; P.ra=-1.3+.08*sin(t); P.rf=-1.05+.3*sin(t*2.3); P.ras=-.2; P.la=-1.05; P.lf=-1.3; P.las=-.12; };
SRV.sweep=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*2.3+q.off*5,s=sin(t); P.tx=.22; P.hx=.2; P.ty=.28*s; P.la=-.55+.22*s; P.ra=-.8+.22*s; P.lf=-.55; P.rf=-.45; P.las=.12; P.ras=-.08; };
SRV.read=(P,q)=>{ poseSit(P); P.la=P.ra=-.95; P.lf=P.rf=-1.45; P.las=-.18; P.ras=-.18; P.hx=.35+.03*sin(GAME.t*.3+q.off*5); };
SRV.lap=(P,q)=>{ poseSit(P); P.ra=-.9; P.rf=-1.2; P.la=-.9; P.lf=-1.2; P.las=-.3; P.ras=-.3; P.tx=.12; P.hyw=.25*sin(GAME.t*.2+q.off*7); };
SRV.jaw=(P,q)=>{ poseSit(P); P.ra=-1.1; P.rf=-2.25; P.ras=-.32; P.la=-.85; P.lf=-1.3; P.las=-.25; P.tx=.18; P.hx=.12; P.hz=.18; };   // a hand to a sore cheek
SRV.arms=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=P.ra=-.62; P.lf=P.rf=-1.7; P.las=P.ras=-.38; };     // arms folded, standing
SRV.look2=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=P.ra=.05; P.las=P.ras=.05; P.lf=P.rf=-.25; P.hx=-.08; P.hyw=.35*sin(GAME.t*.25+q.off*3); };   // hands behind, looking at things
// someone in a seat with their own way of sitting (fn changes the sitting pose)
SRV.sitAs=(c,it,i,o,fn)=>{ const s=it&&it.seats[i]; if(!s||(it.taken&&it.taken.has(i))) return null; const h=s[3]??.46; return c.sit(it,i,{...o,pose:'lie',dy:h-.46,poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.4; fn(P,q); }}); };

// ---------------------------------------------------------------- putting things and people where they go
// a free place to stand in front of a piece (d metres out, nudged sideways), or null
SRV.before=(c,it,d=.5,dxs=[0,.3,-.3,.55,-.55],ok)=>{ if(!it) return null; for(const dd of [d,d+.2,d-.1]) for(const dx of dxs){ const [x,z]=c.at(it,dx,(it.o.d??it.F.d??.5)/2+dd); if(c.canStand(x,z,.26)&&(!ok||ok(x,z))) return [x,z]; } return null; };
SRV.round=(c,it,d=.5)=>{ const w=(it.o.w??it.F.w)/2,h=(it.o.d??it.F.d)/2; for(const [a,b] of [[-w-d,0],[w+d,0],[0,h+d],[0,-h-d],[-w-d,h*.6],[w+d,-h*.6],[w*.6,h+d],[-w*.6,-h-d]]){ const [x,z]=c.at(it,a,b); if(c.roomAt(x,z)&&c.canStand(x,z,.25)&&SRV.clear(c,x,z,.8)&&!SRV.seatNear(c,x,z,.7)) return [x,z]; } return null; };
SRV.aabb=(it,m=0)=>{ const w=(it.o.w??it.F.w??.5)/2,d=(it.o.d??it.F.d??.5)/2,cs=abs(cos(it.yaw)),sn=abs(sin(it.yaw)),hx=cs*w+sn*d+m,hz=sn*w+cs*d+m; return {x0:it.x-hx,x1:it.x+hx,z0:it.z-hz,z1:it.z+hz}; };
SRV.hits=(a,b)=>a.x0<b.x1&&b.x0<a.x1&&a.z0<b.z1&&b.z0<a.z1;
SRV.npcNear=(c,x,z,r=1.0)=>c.npcs.some(n=>(n.lines||n.menu)&&len2(n.x-x,n.z-z)<r);
// VL.look, but o.menu opens a menu (a use with a menu shows the menu instead of saying lines)
SRV.lk=(c,x,z,label,lines,o={})=>o.menu?c.use(x,z,{label,r:o.r??1.2,it:o.it,menu:o.menu}):VL.look(c,x,z,label,lines,o);
SRV.lkAt=(c,it,label,lines,o={})=>{ if(!it) return null; const [x,z]=VL.front(c,it,o.d??.45); return SRV.lk(c,x,z,label,lines,{it,...o}); };
SRV.lookFree=(c,it,label,lines,o={})=>{ if(!it) return null; const [x,z]=VL.front(c,it,o.d??.45); if(SRV.npcNear(c,x,z,o.gap??1.15)||SRV.seatNear(c,x,z,o.gap??1.15)||!SRV.clear(c,x,z,.8)) return null; return SRV.lk(c,x,z,label,lines,{it,...o}); };
SRV.clear=(c,x,z,r=.85)=>!c.uses.some(u=>!u.seat&&len2(u.x-x,u.z-z)<r);            // no use spot so near that it would always win over a person here
SRV.clr=(c,it,d=.45,r=.9)=>{ if(!it) return null; const [x,z]=VL.front(c,it,d); if(SRV.clear(c,x,z,r)) return it; c.drop(it); return null; };   // the piece, if the spot before it is clear of other uses (else it goes)
// a person standing in front of a piece, facing it
SRV.facing=(c,it,o,d=.48,dxs)=>{ const p=SRV.before(c,it,d,dxs); if(!p) return null; return c.npc({role:'Customer',pose:'stand',...o,x:p[0],z:p[1],yaw:atan2(it.x-p[0],it.z-p[1])}); };
// someone behind a counter or desk facing over it, a little way along it (dx); tries a few gaps
SRV.behind=(c,it,o={},gap=.42)=>{ if(!it) return null; const d=it.o.d??it.F.d??.6; for(const e of [0,.1,-.06,.2]){ const [x,z]=c.at(it,o.dx??0,-(d/2+gap+e)); if(c.roomAt(x,z)&&c.canStand(x,z,.24)) return c.npc({role:'Staff',pose:'stand',...o,x,z,yaw:it.yaw}); } return null; };
// a look use on the near side of a piece, at local px along it
SRV.over=(c,it,px,label,lines,o={})=>{ if(!it) return null; const [x,z]=c.at(it,px,(it.o.d??it.F.d??.6)/2+(o.d??.45)); return SRV.lk(c,x,z,label,lines,{it,r:1.15,...o}); };
// something standing on top of a piece: at local px,pz on it, at its height
SRV.on=(c,it,kind,px,pz,o={})=>{ if(!it) return null; const [x,z]=c.at(it,px,pz); return c.put(kind,x,z,it.yaw+(o.turn||0),{...o,y:(it.o.h??it.F.h??1)+(o.dy||0)}); };
// hang a flat piece on the first wall spot someone can stand in front of; with a label, a look use in front of it
SRV.seatNear=(c,x,z,r=1.0)=>c.items.some(it=>it.seats&&it.seats.some(s=>{ const [a,b]=c.at(it,s[0],s[1]); return len2(a-x,b-z)<r; }));
SRV.hangLook=(c,kind,room,tries,y,o,label,lines,uo={})=>{ for(const [s,t] of tries){ const it=c.hang(kind,room,s,t,y,o); if(!it) continue; const [x,z]=VL.front(c,it,.55); if(!c.canWalk(x,z,.22)||label&&SRV.seatNear(c,x,z)){ c.drop(it); continue; } if(label) SRV.lk(c,x,z,label,SRV.rotL(c,label,lines),{it,r:1.3,...uo}); return it; } return null; };
SRV.rotL=(c,label,L)=>{ if(!Array.isArray(L)||L.length<2) return L; const k=c.uses.filter(u=>u.label===label).length%L.length; return k?[...L.slice(k),...L.slice(0,k)]:L; };   // a second poster like the first starts on a different line
// tries along a wall: t's spread over a stretch of it
SRV.ts=(n=9,a=.08,b=.92)=>Array.from({length:n},(_,i)=>a+(b-a)*(n===1?.5:i/(n-1)));
// the t on a side wall of a room for a local z (left/right) or x (back/front)
SRV.tz=(c,room,side,v)=>{ const r=c.R(room); return side==='left'||side==='right'?VL.tOf(c,room,side,side==='left'?r.x0:r.x1,v):VL.tOf(c,room,side,v,side==='back'?r.z0:r.z1); };
// is this wall of a room an outside wall with windows?
SRV.outer=(c,id,s)=>{ const r=c.R(id),e=.02,on=s==='back'?r.z0<=c.z0+e:s==='front'?r.z1>=c.z1-e:s==='left'?r.x0<=c.x0+e:r.x1>=c.x1-e; return on&&!!c.ext[s]; };
// a person on a spot near x,z (nudged about until they can stand), facing yaw or the point o.face
SRV.near=(c,x,z,r=.26)=>{ for(const [a,b] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25],[.4,.3],[-.4,.3],[.4,-.3],[-.4,-.3],[.6,0],[-.6,0],[0,.6],[0,-.6]]) if(c.roomAt(x+a,z+b)&&c.canStand(x+a,z+b,r)) return [x+a,z+b]; return null; };
SRV.at=(c,x,z,o)=>{ const p=SRV.near(c,x,z); if(!p) return null; const y=o.face?atan2(o.face[0]-p[0],o.face[1]-p[1]):o.yaw??0; return c.npc({role:'Staff',pose:'stand',...o,x:p[0],z:p[1],yaw:y}); };
// the street door, and the side of the unit it is nearer ('left' | 'right'; the middle picks by the seed)
SRV.door=c=>{ const d=c.doors[0]; return d?{lx:d.lx,w:d.w}:{lx:c.cx,w:1.4}; };
SRV.dside=(c,salt=1)=>{ const {lx}=SRV.door(c),m=c.cx; return lx<m-.6?'left':lx>m+.6?'right':SRV.sp(c,['left','right'],salt); };
// what the staff say to somebody who comes in while it is shut: before opening, or after closing
SRV.shutL=(c,S)=>S.early&&c.hour>=4&&c.hour<12?S.early:S.late;
// a lamp's strength for the hour: open, the staff in before or after hours, or shut
SRV.k=(open,staff,k=1.4)=>open?k:staff?k*.6:.1;   // (shut: .1, under the night eye's lift, so it reads as dark)
// a short stretch of hair, paper, leaves... strewn on the floor (flat, nothing bumps into it)
SRV.strew=(c,x,z,r,n,col,salt=1)=>{ const q=mulberry(ihash(c.seed,salt,77)); c.build(m=>{ for(let i=0;i<n;i++){ const a=q()*TAU,d=sqrt(q())*r; m.box(x+cos(a)*d,.002,z+sin(a)*d,.018+q()*.025,.002,.004+q()*.005,fc(col),q()*3,16); } }); };

// ---------------------------------------------------------------- a shop unit: the floor at the front, a back room behind
// The front room across the street end; a back room across the back behind a staff door at the end away from the street
// door; a WC off the back room when the unit is wide enough. o: {bd: back room depth, share (of the depth, .28), max, minF
// (the least the front keeps, 4.4), wc: false, sd: 'left'|'right', front, back, wcRoom: room options}.
// Returns {F, B (null when too shallow), wc, sd, zb (the partition), dx (the staff door's x)}
SRV.shop=(c,o={})=>{ const {x0,x1,z0,z1,D,W}=c,{lx}=SRV.door(c),sd=o.sd||(lx>c.cx+.05?'left':lx<c.cx-.05?'right':SRV.sp(c,['left','right'],2));
  let bd=o.bd??clamp(D*(o.share??.28),2.3,o.max??4.0); if(D-bd<(o.minF??4.4)) bd=D-(o.minF??4.4); if(bd<2.0) bd=0;
  const zb=z0+bd,F=c.room(x0,bd?zb:z0,x1,z1,{name:'shop',floor:'plank',wall:'plaster',...(o.front||{})}); if(!bd) return {F,B:null,wc:null,sd,zb:z0,dx:null};
  const ww=1.5,hasWc=o.wc!==false&&W>=(o.wcW??4.6)&&bd>=2.2,BO={name:'back room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.2},...(o.back||{})}; let B,wc=null;
  if(hasWc){ B=c.room(sd==='left'?x0:x0+ww,z0,sd==='left'?x1-ww:x1,zb,BO); wc=c.room(sd==='left'?x1-ww:x0,z0,sd==='left'?x1:x0+ww,zb,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:o.wcK??1.0,n:[1,1]},...(o.wcRoom||{})}); c.link(B,wc,{door:true,w:.75}); }
  else B=c.room(x0,z0,x1,zb,BO);
  const dx=sd==='left'?x0+.72:x1-.72; c.link(F,B,{at:dx,door:o.doorCol??true,w:.86}); return {F,B,wc,sd,zb,dx}; };
// a loo's fittings, and one use to match what it got
SRV.wc=(c,room,lines)=>{ const g=VL.wc(c,room,{lines:false}); if(!g.toilet) g.toilet=VL.wall(c,'toilet',room,['back','right','left','front'],{},[.92,.08,.85,.15,.95,.05,.75,.25]); if(g.basin) VL.lookAt(c,g.basin,'Wash your hands',lines||VL.SAY.wc); else if(g.toilet) VL.lookAt(c,g.toilet,'Look around',VL.SAY.loo); return g; };
// the first thing each trade's washroom says (then the usual)
SRV.WCL={barber:'You wash your hands. Somebody has left a comb in the soap dish, teeth up, like a warning.',
 dentist:'A sign over the basin: “WASH FOR TWENTY SECONDS. THAT IS ONE VERSE OF THE BRUSHING SONG.” Nobody here will tell you the brushing song.',
 vet:'A sign over the basin: “STAFF WASH HANDS BETWEEN PATIENTS.” Under it, smaller: “AND AFTER THE PARROT.”',
 spa:'Eucalyptus soap, and a hand towel folded into a swan. You unfold the swan to dry your hands, and feel terrible.',
 laundry:'The hand towel is the cleanest thing in the street. Of course it is. Look where it lives.',
 drycleaner:'Even the soap smells faintly of cleaning fluid. Everything in here does, in the end.',
 tickets:'The hand dryer roars like the ferry’s engine, and gets about as far.',
 museum:'The soap dish is shaped like a button. They couldn’t help themselves.'};
SRV.wcl=k=>[SRV.WCL[k],...VL.SAY.wc.slice(1)];
// a staff room's kitchen: the units if a wall takes them, else a short run, else a counter with the coffee machine on it
SRV.staffKit=(c,id,o={})=>{ const g=VL.kitchen(c,id,{small:true,...o}); if(g.units) return g; const TS=[.5,.3,.7,.15,.85,.08,.92],sides=['back','left','right','front'];
  for(const w of [1.2,1.0]){ const k=VL.wall(c,'kitchen',id,sides,{w,sink:true},TS); if(k) return {...g,units:k}; }
  const k=VL.wall(c,'counter',id,sides,{w:.9,d:.5,h:.92},TS); if(k) SRV.on(c,k,'coffee',-.15,0,{}); return {...g,units:k}; };
// a piece standing free in a room (when no wall will take it), where a person can get at its front
SRV.free=(c,kind,id,o={})=>{ const r=c.R(id); for(let k=0;k<30;k++){ const it=c.tryPut(kind,c.rr(r.x0+.8,r.x1-.8),c.rr(r.z0+.8,r.z1-.8),c.pick([0,PI/2,-PI/2,PI]),{...o,keep:true}); if(!it) continue; const [a,b]=VL.front(c,it,.45); if(c.canWalk(a,b,.22)) return it; c.drop(it); } return null; };

// ================================================================ barber: Barnacle Barber. Chairs at the mirrors, the bench, the pole
// a barber's pole on a stand: a glass tube with the red and blue stripes climbing round it, chrome caps
FURN.srv_pole={w:.34,d:.34,h:1.8,col:[[0,0,.12,.12,1.8]],build(m,o){ const Rd=fc(0xb0201c),Bl=fc(0x23408a),Wt=fc(0xf6f4ee),Ch=FM.chrome,y0=.62,y1=1.52,r=.075;
  m.cyl(0,0,0,.16,.14,.04,12,FM.dgrey); m.tube([0,.04,0],[0,y0,0],.025,6,Ch); m.cyl(0,y0-.06,0,.09,.09,.06,10,Ch); m.cyl(0,y0,0,r,r,y1-y0,12,Wt);
  const n=10,turns=2.5,N=round(n*turns); for(const [col,ph] of [[Rd,0],[Bl,PI]]) for(let i=0;i<N;i++){ const a=ph+i/n*TAU,b=ph+(i+1)/n*TAU,ya=y0+.03+(y1-y0-.06)*i/N,yb=y0+.03+(y1-y0-.06)*(i+1)/N; m.tube([cos(a)*r,ya,sin(a)*r],[cos(b)*r,yb,sin(b)*r],.017,4,col); }
  m.cyl(0,y0,0,r+.012,r+.012,y1-y0,12,fc(0xd8e6ea,'GLOSS',{a:.35}),false); m.cyl(0,y1,0,.09,.09,.05,10,Ch); m.blob(0,y1+.09,0,.07,.06,.07,Ch,3,0,0); }};
// a backwash basin: a white basin on a cabinet at the back, the reclined chair in front of it (lean back, head in the bowl)
FURN.srv_backwash={w:.8,d:1.45,h:1.0,col:[[0,-.5,.4,.22,.98],[0,.2,.32,.5,.65]],seats:[[0,.25,0,.5]],build(m,o){ const U=fc(o.col||0x2b2b2d,'GLOSS',{a:.25}),C=fc(o.cab||0x2b2b2d);
  m.box(0,0,-.5,.4,.82,.22,C); m.box(0,.82,-.5,.42,.03,.23,FM.marble,0,63); m.cyl(0,.84,-.48,.22,.17,.12,12,FM.porcelain,false); m.cyl(0,.84,-.48,.17,.17,.005,12,fc(0xdfe4e2)); m.tube([0,.85,-.7],[0,1.0,-.68],.012,4,FM.chrome); m.tube([0,1.0,-.68],[0,.98,-.56],.012,4,FM.chrome);
  m.cyl(0,0,.25,.22,.2,.05,10,FM.chrome); m.tube([0,.05,.25],[0,.36,.25],.05,8,FM.chrome); m.box(0,.36,.25,.29,.13,.27,U); m.q([-.28,.5,0],[.28,.5,0],[.24,.85,-.26],[-.24,.85,-.26],U); m.q([.28,.5,0],[-.28,.5,0],[-.24,.85,-.26],[.24,.85,-.26],U);
  m.q([-.25,.49,.52],[.25,.49,.52],[.25,.18,.7],[-.25,.18,.7],U); for(const s of [-1,1]) m.box(s*.3,.55,.22,.035,.03,.2,U,0,31); }};

SRV.BB={
  barber:['Short back and sides? Everyone says that. Nobody ever says what they want done to the front.','I’ve cut hair on this island for thirty years. It keeps growing back. That’s the business.','Sit still. There’s ash in here from the eruption before last.',
    'Everyone wants “a bit off the top”. A bit is a measurement. I’ll be the judge of it.','I don’t do styles. I do haircuts. Styles are what you do with them afterwards.','Holidays? Somewhere nice. Somewhere nobody talks about the volcano.',
    'The mirror’s honest and I’m kind. Between the two of us you’ll be fine.','A good barber listens. A great barber nods at the right places.'],
  barber2:['Mind the clippers, they bite. Only on Tuesdays.','I trained on balloons. Lost a lot of balloons.','He taught me everything I know. Not the jokes. Those are mine.','Strop, lather, steady hand. And don’t sneeze. That’s the whole trade.','Next! No, not you. You’re still wet.'],
  chair:['He asked what I wanted. I said “the usual”. He’s never seen me before.','Don’t make me laugh. He’s got the razor.','I came in for a trim. We’ve been talking about the tide for forty minutes.','It grows back. That’s what I keep telling myself.','I asked for a bit off. He’s taking a lot off. I’m too polite to stop him.'],
  wait:['I’m next. Then him. Then the dog, the way he keeps looking at it.','These magazines are older than my haircut, and my haircut is from the spring.','I don’t need a haircut. My wife needs me to have a haircut.','He’s good. Slow, but good. Bring a book. Bring two.',
    'I always sit here. You can see whose haircut is going wrong before they can.','I’ve been waiting so long my hair’s grown. Value for money, really.'],
  basin:['I’m having it washed. They warm the water. Nobody else in my life warms the water.','Don’t talk to me. I’m in a moment.','Is it supposed to be this relaxing? I feel guilty.'],
  board:['GENTS CUT $15 · WET SHAVE $12 · BEARD TRIM $8 · HOT TOWEL $4','BOYS UNDER TWELVE (OR BEHAVING LIKE IT) $9','NO APPOINTMENTS. NO EXCEPTIONS. NO, NOT EVEN THE HARBOURMASTER.','PERMS: ASK. THE ANSWER IS NO.'],
  styles:['A faded chart of haircuts: “The Harbourmaster”, “The Lava Flow”, “The Slagside”. They all look the same.','Style number nine is called “The Regret”. Somebody once asked for it. Twice.','One of the models has a magnificent quiff. Someone has drawn a gull nesting in it.','The photographs were taken in a year when everyone owned the same shirt.'],
  pole:['Red and blue stripes, climbing for ever and never reaching the top. Nobody has the heart to tell them.','It used to turn. Then it used to hum. Now it just stands there, being a barber’s pole, which is enough.','A note taped to it: “DO NOT SPIN THE POLE”. The note has clearly been needed.'],
  jar:['A jar of blue liquid with combs drowning in it. It smells like a hospital that takes itself seriously.','Scissors laid out by size, like a family photograph.','The cut-throat razor has a little card under it: “PROFESSIONALS ONLY. YES, THAT MEANS YOU, DES.”'],
  mags:['A magazine about boats, from before the new ferry. The new ferry is now the old ferry.','“Hair tips for the busy man.” Tip one: have hair.','A puzzle book. Every crossword is done in pencil, and every answer is “FERRY”.','A copy of Angling Weekly. Somebody has circled a fish.'],
  shelf:['Pomade, wax, oil, cream, paste, clay. Six ways to make hair do what it was going to do anyway.','A tin of moustache wax called “The Commodore”. The commodore on the lid looks worried.','Aftershave in a bottle shaped like a lighthouse. It smells like one, too.'],
  basinLook:['A backwash basin. You lean back, someone washes your hair, you think about your life.','The chair tips back further than you’d trust. The barber says nobody’s ever fallen out. The barber says that a lot.'],
  shut:['Shut. The chairs are spun to face the wall, like they’re sulking.','Closed. Come back when the pole’s lit.'],
  prodShut:['Pomade, combs and aftershave in a bottle shaped like a lighthouse, lined up for the morning. A card says “ASK AT THE CHAIR.” There is nobody at the chair.','A tin of pomade called “The Commodore”. In the dark, the Commodore on the lid looks as if he has been waiting up for you.'],
  sweep:['Closing up. Every evening I sweep up a whole extra person.','We’re shut, but I’ll be here another hour. This hair won’t sweep itself, more’s the pity.','If you want a cut, come back at nine. If you want a broom, I’ve got a spare.','All this hair. You’d think we could knit something.'],
  early:['Not open till nine. I’m stropping razors. It’s like meditation, but sharper.','Kettle’s on, chairs are dusted, razors are sharp. Now we wait for the heads.'],
};
SRV.BB.menu=c=>VL.menu(c.name||'Barnacle Barber','Walk-ins only. Sit down, keep still, come out slightly different.',()=>[
  VL.buy('Haircut',15,'Short back and sides, unless you say otherwise quickly',()=>{ sfx.click(); return pick(['You look like someone who returns library books on time','Shorter. Neater. Slightly cold round the ears','Your hairline approves','He has given you exactly the haircut he wanted to give you'],R); }),
  VL.buy('Wet shave',12,'Hot towel, cold razor, steady hand · +5 health',()=>{ PL.hp=min(100,PL.hp+5); return pick(['Smooth as a seal. You can feel the breeze on your face','You have never trusted anyone as much as you trusted him for those four minutes'],R); }),
  VL.buy('Beard trim',8,'Tidied, squared off, no questions',()=>pick(['Your beard now looks like it has a job','Neater. Your chin is relieved'],R)),
  VL.buy('Hot towel',4,'The towel is hot. That is the whole service · +5 health',()=>{ PL.hp=min(100,PL.hp+5); return 'Your face goes pink and stops worrying'; }),
  VL.info('Perm','Not since the incident')]);

// the barber's station (the engine's, with its bulbs switched off when the shop is shut: o.off)
FURN.srv_station={...FURN.station,light:o=>o.off?[]:FURN.station.light(o),build(m,o,it,c){ FURN.station.build(m,o,it,c); if(o.off) for(let i=0;i<3;i++) m.box(-.4+i*.06,1.975,-.17,.026,.03,.026,FM.dgrey,0,63); }};
VEN.barber={name:'Barber',door:'the barber’s',ex:.82,hours:VL.open(9,18),busy:h=>h<9||h>=18?.1:.35+.65*max(exp(-((h-12.5)**2)/3),exp(-((h-16.5)**2)/2.5)),build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=18&&h<20.5,early=!open&&h>=8&&h<9,staff=late||early,S=SRV.BB,{W,D,H}=c;
  const P=SRV.shop(c,{share:.26,max:3.6,minF:5.6,wcK:open||staff?1.0:.15,front:{name:'shop',floor:SRV.sp(c,['checker','checker','terrazzo','tile'],1),wall:SRV.sp(c,['white','sage','cream','sky'],2),light:{kind:'tube',col:'neutral',k:SRV.k(open,staff,1.45),rot:1}},
    back:{name:'back room',floor:'lino',wall:'cream',light:{kind:'tube',col:'cool',k:open||staff?1.2:.1}}}),F=c.R(P.F),{lx,w:dw}=SRV.door(c);
  const ds=SRV.dside(c),ms=SRV.outer(c,P.F,'left')&&!SRV.outer(c,P.F,'right')?'right':SRV.outer(c,P.F,'right')&&!SRV.outer(c,P.F,'left')?'left':ds==='left'?'right':'left',ws=VL.opp[ms];
  const chairCol=SRV.sp(c,[0x8a2a28,0x2b2b2d,0x5a3524,0x23304a],3),stCol=SRV.sp(c,[FM.white,FM.dark,FM.walnut],4);
  // the mirrors and chairs down one wall, the back of the shop first; the barbers stand behind the chairs
  const zA=F.z0+.1,zB=F.z1-1.9,sts=[]; for(let z=zA+.65;z<=zB-.45&&sts.length<5;z+=1.5){ const st=c.fit('srv_station',P.F,ms,SRV.tz(c,P.F,ms,z),{col:stCol,off:!(open||staff)}); if(!st){ z-=1.1; continue; }
    const [cx,cz]=c.at(st,0,.225+.47),ch=c.tryPut('barberchair',cx,cz,st.yaw+PI,{col:chairCol}); if(!ch){ c.drop(st); continue; } sts.push({st,ch}); }
  // the backwash basin against the back wall, at the end away from the staff door
  const bwSide=P.B!==null?(P.sd==='left'?[.82,.68,.55]:[.18,.32,.45]):[.5,.3,.7],bw=SRV.first(bwSide,t=>c.fit('srv_backwash',P.F,'back',t,{col:chairCol}));
  // the bench along the other wall, a table of magazines, the till counter at the back, the shelf of products
  const benches=[]; for(const t of [.55,.4,.7,.3,.8]){ if(benches.length>=(D>11.5?2:1)) break; const z=F.z0+(F.z1-F.z0)*(ws==='left'?1-t:t); if(abs(z-(F.z1-1.2))<.9&&abs(lx-(ws==='left'?F.x0:F.x1))<dw/2+1) continue;
    const b=c.fit('bench',P.F,ws,t,{w:1.8,back:true,col:SRV.sp(c,[FM.dark,FM.walnut,FM.oak],5)}); if(b) benches.push(b); }
  const mags=benches[0]?c.tryPut('coffeetable',...c.at(benches[0],0,.75),benches[0].yaw,{w:.9,d:.45,mag:true,into:benches[0]}):null;
  const till=SRV.first([.12,.22,.88,.3],t=>c.fit('counter',P.F,ws,ws==='left'?1-t:t,{w:1.1,d:.5,h:1.0,till:1,col:stCol===FM.white?FM.dark:stCol,top:FM.marble,stuff:false}));
  const shO={w:.9,d:.32,h:1.7,goods:'bottles',col:FM.dark,n:4}; let shelf=SRV.first([.25,.35,.18,.45,.75],t=>c.fit('shelf',P.F,ws,ws==='left'?1-t:t,shO));
  // the pole in the window, the coat stand by the door, the price list and the style chart on the walls
  const px=lx+(lx>c.cx?-1:1)*(dw/2+.55),pole=c.tryPut('srv_pole',px,F.z1-.38,0,{})||c.tryPut('srv_pole',lx-(lx>c.cx?-1:1)*(dw/2+.55),F.z1-.38,0,{});
  VL.corner(c,'coatrack',P.F,ws==='left'?'lf':'rf',{keep:true});
  const board=till?VL.above(c,till,'board',1.5,{w:1.0,h:.62,kind:'black'}):null; const brd=board||SRV.hangLook(c,'board',P.F,[[ws,.5],[ws,.25],[ws,.75],['back',.5]],1.5,{w:1.0,h:.62,kind:'black'});
  if(!shelf) shelf=VL.wall(c,'shelf',P.F,['back','front',ms],shO,[.5,.3,.7,.15,.85])||VL.wall(c,'shelf',P.F,['back','front',ws,ms],{...shO,w:.6,n:3},[.5,.3,.7,.15,.85,.08,.92]);   // (no room by the bench: the products wherever there is a bit of wall left)
  const chart=SRV.hangLook(c,'picture',P.F,[[ws,.45],[ws,.6],[ws,.3],[ws,.75],['back',.3],['back',.7]],1.45,{w:.8,h:.6},'Look at the style chart',S.styles);
  VL.decor(c,P.F,{n:1,hang:['clock'],plant:false});
  // hair under the chairs
  for(const q of sts) SRV.strew(c,q.ch.x,q.ch.z,.55,open||late?40:12,SRV.sp(c,[0x2a1d17,0x4a3426,0x8a6a4a],q.ch.x*7|0),q.st.x*13|0);
  // what you can press E at
  if(brd) VL.lookAt(c,brd,'Read the price list',S.board,{d:.5});
  if(pole) VL.lookAt(c,pole,'Look at the barber’s pole',S.pole,{d:.45});
  if(sts[0]) SRV.over(c,sts[0].st,.42,'Look at the scissors',S.jar,{d:1.0,r:1.0});
  if(mags) VL.lookAt(c,mags,'Read a magazine',S.mags,{d:.35});
  if(shelf) SRV.lkAt(c,shelf,'Look at the hair products',S.prodShut,{r:1.25,menu:open&&VL.menu('Hair products','Mostly for hair. One of them is for boots.',VL.goods([['Pomade, “The Commodore”',6,'Holds anything. Including grudges'],['Comb, black, unbreakable',2,'He says. He has tried'],['Aftershave in a lighthouse',9,'Smells of the sea, and of the 1970s'],['Beard oil',7,'For the beard you are going to grow, eventually']]))});
  if(bw) VL.lookAt(c,bw,'Look at the basin',S.basinLook,{d:.4});
  // people
  const cutters=[],nb=open?clamp(round(sts.length*(.45+.55*c.busy)),1,sts.length):0;
  for(let i=0;i<sts.length;i++){ const {st,ch}=sts[i]; if(i<nb){ const [bx,bz]=c.at(st,.32,.225+.47+.7); if(!c.canStand(bx,bz,.24)) continue;
      cutters.push(c.npc(SRV.p(c,10+i,'barber',{role:i?'Barber':'Head barber',x:bx,z:bz,yaw:st.yaw+PI-.35,lines:i?S.barber2:S.barber,menu:i?null:SRV.BB.menu(c),verb:'Talk to',poseFn:SRV.snip})));
      if(c.chance(.4+.6*c.busy)) c.sit(ch,0,SRV.p(c,20+i,c.chance(.25)?'old':'civvy',{role:'Customer',lines:S.chair})); } }
  if(open){ if(!cutters.some(q=>q.menu)&&till) VL.on(c,till,'Ask for a haircut',{menu:SRV.BB.menu(c)});
    for(let k=0;k<benches.length;k++){ const b=benches[k]; for(let i=0;i<b.seats.length;i++) if(c.chance(.25+.6*c.busy)) SRV.sitAs(c,b,i,SRV.p(c,30+k*4+i,c.chance(.2)?'old':'civvy',{role:'Waiting customer',lines:S.wait}),c.chance(.5)?SRV.read:SRV.lap); }
    if(bw&&c.busy>.5&&c.chance(.6)) c.sit(bw,0,SRV.p(c,40,'civvy',{role:'Customer',lines:S.basin})); }
  else if(late){ const p=VL.spot(c,P.F,[F.x0+.8,F.z0+.8,F.x1-.8,F.z1-1.6]); if(p) c.npc(SRV.p(c,10,'barber',{role:'Barber',x:p[0],z:p[1],yaw:c.rr(-PI,PI),lines:S.sweep,poseFn:SRV.sweep})); }
  else if(early&&sts[0]){ const [bx,bz]=c.at(sts[0].st,.32,.225+.47+.7); if(c.canStand(bx,bz,.24)) c.npc(SRV.p(c,10,'barber',{role:'Barber',x:bx,z:bz,yaw:sts[0].st.yaw+PI-.35,pose:'work',lines:S.early})); }
  else if(sts[0]) SRV.over(c,sts[0].st,-.2,'Look at the empty chairs',S.shut,{d:1.25,r:1.1});
  VL.seats(c,benches,1); VL.seats(c,sts.map(q=>q.ch),1,'Sit in the chair'); if(bw) VL.seats(c,bw,1,'Lean back at the basin');
  // the back room: a kettle, a table, towels drying, the loo
  if(P.B!==null){ const B=P.B,RB=c.R(B); VL.wall(c,'counter',B,['back','left','right'],{w:min(1.6,RB.x1-RB.x0-1.6),d:.55,h:.92,col:FM.white,top:FM.granite,stuff:true},[.5,.3,.7]);
    VL.wall(c,'washer',B,['left','right','back'],{},[.5,.3,.7]); VL.wall(c,'shelf',B,['right','left','back','front'],{w:1.0,d:.4,h:min(1.9,H-.4),goods:'folded',col:FM.steel},[.5,.25,.75]);
    if(RB.x1-RB.x0>=2.6&&RB.z1-RB.z0>=2.6) VL.table(c,B,{w:.8,d:.6,n:2,chair:'chair',col:FM.pale}); }
  if(P.wc!==null) SRV.wc(c,P.wc,SRV.wcl('barber'));
}};

// ---------------------------------------------------------------- a clinic plan: the waiting room at the front, rooms behind
// The front room across the street end (depth df). Behind it: with o.cols (two lists) a corridor up the middle with a column
// of rooms either side; with o.rooms a corridor down one side (cs) with the rooms off it, or, in a unit narrower than wMin,
// the rooms opening one into the next. A room spec: {name, d: depth wanted, min, opt: left out when it will not fit, grow:
// takes a share of floor left over, wc: carve a WC out of it, o: room options}. Returns {F, hall (null when narrow),
// cols:[[ids in the order given, null where left out]...], rooms: cols[0], cs ('left' 'right' or 'mid'), corr, two, wcs:[ids]}
SRV.clinic=(c,o={})=>{ const {x0,x1,z0,z1,W,D}=c,df=o.df??clamp(D*.38,4.0,5.4),zb=z1-df,cw=o.cw??1.3,{lx}=SRV.door(c),two=!!(o.cols&&o.cols.length>1),corr=two||W>=(o.wMin??5.0);
  const cs=two?'mid':o.cs||(!!c.ext.left!==!!c.ext.right?(c.ext.left?'right':'left'):lx<c.cx-.6?'left':lx>c.cx+.6?'right':SRV.sp(c,['left','right'],6));
  const fl=o.front?.floor||'lino',wl=o.front?.wall||'clinic',F=c.room(x0,zb,x1,z1,{name:'waiting room',floor:fl,wall:wl,...(o.front||{})});
  let hall=null,hx0=0,hx1=0; if(two){ const m=clamp(lx,c.cx-.45,c.cx+.45); hx0=m-cw/2; hx1=m+cw/2; } else if(corr){ hx0=cs==='left'?x0:x1-cw; hx1=hx0+cw; }
  if(corr){ hall=c.room(hx0,z0,hx1,zb,{name:'corridor',floor:fl,wall:wl,light:{kind:'panel',col:'neutral',k:o.hallK??1.1,n:[1,max(1,round((zb-z0)/3.2))]},...(o.hall||{})}); c.link(F,hall,{w:1.0,door:o.hallDoor??false}); }
  const lists=two?o.cols.slice(0,2):[o.rooms||[]],spans=two?[[x0,hx0],[hx1,x1]]:corr?[cs==='left'?[hx1,x1]:[x0,hx0]]:[[x0,x1]],out=lists.map(L=>L.map(()=>null)),wcs=[];
  lists.forEach((L,ci)=>{ const [ra,rb]=spans[ci],away=two?(ci?'right':'left'):cs==='left'?'right':'left',ds=[]; let left=zb-z0;
    for(let i=0;i<L.length;i++){ const rest=L.slice(i+1).reduce((s,q)=>s+(q.opt?0:q.min??2),0); let d=min(L[i].d,left-rest); if(d<(L[i].min??2)){ if(L[i].opt) continue; d=max(d,min(left,L[i].min??2)); } if(d<1.2) continue; ds.push([i,d]); left-=d; if(left<.01) break; }
    if(ds.length&&left>.01){ const g=ds.filter(([i])=>L[i].grow),T=g.length?g:ds,sum=T.reduce((s,e)=>s+e[1],0); for(const e of T) e[1]+=left*e[1]/sum; }
    let z=zb,prev=F; ds.forEach(([i,d],k)=>{ const q=L[i]; let za=z-d,zz=z,xa=ra,xb=rb,wc=null;
      if(q.wc){ const ww=xb-xa>=3.6?1.5:1.3; if(xb-xa>=3.2){ if(away==='right'){ wc=[xb-ww,za,xb,zz]; xb-=ww; } else { wc=[xa,za,xa+ww,zz]; xa+=ww; } } else if(k===ds.length-1&&zz-za>=3.3){ wc=[xa,za,xb,za+1.4]; za+=1.4; } }
      const id=c.room(xa,za,xb,zz,{name:q.name,...(q.o||{})}); out[ci][i]=id;
      if(wc){ const w=c.room(wc[0],wc[1],wc[2],wc[3],{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:o.wcK??1.0,n:[1,1]}}); c.link(id,w,{door:true,w:.75,at:wc[3]<zz-.01?(away==='right'?wc[2]-.55:wc[0]+.55):zz-.55}); wcs.push(w); }   // (its door near the front, leaving the back wall for the pan)
      if(corr) c.link(id,hall,{door:q.door??true,w:q.w??.95,at:zz-(zz-za<2.6?.62:min((zz-za)/2,.9+(zz-za)*.15))}); else c.link(id,prev,{door:q.door??true,w:q.w??.9,at:cs==='left'?xa+.75:xb-.75});   // (a small room's door near its front, so its back has walls to use)
      prev=id; z-=d; }); });
  return {F,hall,cols:out,rooms:out[0],cs,zb,corr,two,wcs}; };

// ================================================================ dentist: Pebble Dental. Reception and the waiting room, the surgeries behind
// a run of dental cabinets: white drawers, a worktop with a steel sink, the autoclave, boxes of gloves
// an aquarium on its cabinet, behind clear glass: a lit back, gravel and stones, weed, fish at all depths, a stream of bubbles, the hood with its light.
// o.low (with h:1.0) for under a window
FURN.srv_tank={w:1.0,d:.42,h:1.3,front:.4,col:o=>[[0,0,(o.w||1.0)/2,.21,o.low?1.0:1.3]],light:o=>[[0,.25,o.low?.8:1.1,o.off?.05:.2,'cool',1.0]],build(m,o,it,c){ const r=rg(c),w=o.w||1.0,hw=w/2,hd=.21,y0=o.low?.42:.72,y1=y0+.5,Cb=fc(o.col||0x2b2b2d),K=FM.dgrey,ix=hw-.012,iz=hd-.012;
  const FI=[0xf08a24,0xf2c63a,0xd94a3a,0x5ac8e0,0xf4f1ea,0xe86a9a,0x3a3a40];
  m.box(0,0,0,hw,y0-.02,hd,Cb); m.box(0,y0-.02,0,hw+.005,.02,hd+.005,K,0,63);                                                                  // the cabinet
  for(const s of [-1,1]){ m.box(s*hw/2,.05,hd+.001,hw/2-.018,y0-.12,.002,fc(mulc(Cb.c,1.2)),0,1); m.box(s*.035,y0*.55,hd+.004,.006,.05,.004,FM.chrome,0,63); }
  m.box(0,y0,-iz,ix,.5,.004,{c:o.off?[.05,.1,.24]:[.3,.7,.8],m:MAT.GLOW,p:8},0,1);                                                                              // the lit back
  m.box(0,y0,0,ix,.045,iz,fc(0xc9b48a),0,1|4|8|16);                                                                                         // gravel
  for(let k=0;k<4;k++) m.blob(-ix+.08+r()*(2*ix-.16),y0+.05,-iz+.05+r()*.18,.035+r()*.03,.022+r()*.02,.03,fc([0x8a8a88,0x6a625a,0xa89a88][k%3]),2,0,1,1);
  for(let k=0;k<6;k++){ const x=-ix+.05+r()*(2*ix-.1),z=-iz+.04+r()*.14,hh=.14+r()*.24,G=fc(k%2?0x3a7a3a:0x5a8a2a); m.box(x,y0+.045,z,.006,hh,.006,G,r()*3,63);
    for(let j=0;j<3;j++) m.box(x+(j%2?.018:-.018),y0+.07+hh*(.3+j*.22),z,.022,.005,.004,G,(j%2?-.5:.5)+r()*.3,63); }
  for(let k=0;k<8;k++){ const x=-ix+.07+r()*(2*ix-.14),y=y0+.1+r()*.32,z=-iz+.06+r()*(2*iz-.12),d=r()<.5?1:-1,F=fc(FI[floor(r()*FI.length)]),sz=.7+r()*.6;
    m.box(x,y,z,.026*sz,.02*sz,.008,F,0,63); m.box(x-d*.032*sz,y+.004,z,.008,.015*sz,.004,F,0,63); m.box(x+d*.016*sz,y+.024*sz,z+.0085,.004,.004,.001,FM.black,0,1); }
  const bx=hw-.1,bz=-iz+.06; m.box(bx,y0+.045,bz,.014,.025,.014,K,0,63); for(let k=0;k<9;k++) m.blob(bx+(r()-.5)*.02,y0+.1+k*.045,bz+(r()-.5)*.02,.006,.006,.006,fc(0xe8f4f6,'GLOSS',{a:.6}),1,0,1,1);
  m.box(0,y0,hd-.003,hw-.006,.5,.003,FM.clear,0,3); for(const s of [-1,1]) m.box(s*(hw-.003),y0,0,.003,.5,hd-.006,FM.clear,0,12);             // the glass
  for(const s of [-1,1]) m.box(s*(hw-.006),y0,hd-.006,.006,.5,.006,K,0,63); m.box(0,y0,hd-.004,hw,.025,.005,K,0,63);
  m.box(0,y1-.04,hd-.0015,hw-.008,.004,.001,fc(0xa8d8dc,'GLOSS',{a:.8}),0,1);                                                               // the waterline
  m.box(0,y1,0,hw+.008,.07,hd+.008,K,0,63); m.box(0,y1-.002,0,hw-.03,.002,hd-.04,{c:o.off?[.08,.12,.3]:[.9,.96,1],m:MAT.GLOW,p:8},0,32);
  const cx=-ix+.13,cz=-iz+.09; m.box(cx,y0+.045,cz,.04,.03,.026,fc(0x7a4a22),.3,63); m.box(cx,y0+.075,cz,.042,.012,.028,fc(0x8a5a2a),.3,63); m.box(cx,y0+.06,cz,.043,.006,.029,fc(0xd4a53a,'GLOSS',{a:.5}),.3,63);   // the treasure chest
  const dx=cx+.11,dz=cz+.03; m.box(dx,y0+.045,dz,.016,.05,.011,fc(0xd8b030),0,63); m.blob(dx,y0+.115,dz,.024,.024,.024,fc(0xb88a3a,'GLOSS',{a:.6}),2,0,1,1); m.box(dx,y0+.108,dz+.02,.012,.012,.003,fc(0x2a3a44),0,63);   // the little diver, still looking for the key
  m.box(hw-.1,y0+.05,hd+.003,.055,.028,.001,fc(0xf4f1ea),0,1); m.box(hw-.1,y0+.068,hd+.0035,.045,.004,.001,fc(0xc2452a),0,1); m.box(hw-.1,y0+.055,hd+.0035,.04,.003,.001,FM.dgrey,0,1); }};   // the sign: PLEASE DO NOT TAP THE GLASS   // the hood and its light
FURN.srv_dentcab={w:2.0,d:.6,h:.92,front:.7,build(m,o,it,c){ const w=o.w||2.0,hw=w/2,Wt=fc(0xf3f1ec,'GLOSS',{a:.2}),r=rg(c); m.box(0,0,0,hw,.88,.3,Wt); m.box(0,0,.301,hw-.01,.08,.004,FM.dgrey,0,1);
  for(let x=-hw+.3;x<hw-.1;x+=.45){ for(let k=0;k<3;k++) m.box(x,.18+k*.23,.302,.2,.2,.003,fc(0xe8e6e0),0,1); m.box(x,.38,.306,.08,.012,.008,FM.chrome,0,63); }
  m.box(0,.88,0,hw+.01,.04,.31,fc(0xd8dcdc,'GLOSS',{a:.4}),0,63); m.box(-hw+.38,.86,.02,.2,.06,.16,FM.steel,0,16); m.box(-hw+.38,.85,.02,.18,.005,.14,fc(0x8a9294,'GLOSS',{a:.6}),0,16); m.tube([-hw+.38,.92,-.2],[-hw+.38,1.15,-.2],.014,5,FM.chrome); m.tube([-hw+.38,1.15,-.2],[-hw+.38,1.1,-.05],.012,4,FM.chrome);
  if(w>1.3){ m.box(hw-.32,.92,-.02,.22,.26,.18,fc(0xc8ccce,'GLOSS',{a:.3})); m.cyl(hw-.32,1.05,.165,.07,.07,.01,10,FM.dgrey); m.box(hw-.32,1.13,.162,.06,.02,.002,{c:[.4,1,.5],m:MAT.SCREEN,s:3,q:1},0,1); }
  if(o.vet){ m.cyl(-.05,.92,-.16,.09,.09,.2,12,fc(0xdfe8e8,'GLOSS',{a:.8})); for(let i=0;i<5;i++) m.box(-.1+r()*.1,.93+i*.03,-.2+r()*.08,.03,.012,.015,fc(0xa8743a),r()*3); m.cyl(-.05,1.12,-.16,.092,.092,.025,12,fc(0xc2452a));
    for(let i=0;i<4;i++) m.cyl(.2+i*.07,.92,-.2,.025,.025,.11,8,fc([0x6a3a1a,0x2f6fb0,0x6a3a1a,0xe8e2d8][i],'GLOSS',{a:.6})); m.box(.5,.92,-.15,.08,.05,.11,fc(0x2f6f9a)); }
  else { for(let i=0;i<3;i++) m.box(-.1+i*.17,.92,-.2,.07,.06,.11,fc([0x6a9ac8,0xd889b4,0x7cc49a][i])); m.cyl(.32,.92,-.18,.045,.045,.15,8,fc(0x2f9ac8,'GLOSS',{a:.5})); } }};
// the dentist's instrument tray on its stand: mirrors and probes laid out on a paper towel
FURN.srv_tray={w:.5,d:.4,h:1.0,col:[[0,0,.18,.15,1.0]],build(m,o,it,c){ for(let i=0;i<4;i++){ const a=i/4*TAU+.4; m.tube([0,.06,0],[cos(a)*.2,.02,sin(a)*.17],.015,4,FM.chrome); m.cyl(cos(a)*.2,0,sin(a)*.17,.025,.025,.03,6,FM.black); }
  m.tube([0,.06,0],[0,.9,0],.02,6,FM.chrome); m.box(0,.9,0,.24,.025,.17,FM.steel,0,63); m.box(0,.925,0,.2,.002,.13,fc(0x9fd0e4),0,16);
  for(let i=0;i<6;i++) m.tube([-.15+i*.06,.93,-.08],[-.15+i*.06,.93,.08],.005,3,FM.chrome); m.cyl(.13,.93,.06,.025,.025,.004,8,FM.mirror); m.cyl(-.17,.93,.08,.02,.018,.05,6,fc(0xf2efe6)); }};
// an X-ray viewer on the wall: a glowing panel with films of somebody's molars clipped to it
FURN.srv_xray={w:.8,d:.06,h:.5,col:false,build(m,o){ const w=o.w||.8,h=o.h||.5; m.box(0,0,0,w/2,h,.03,FM.white,0,63); m.box(0,.04,.031,w/2-.04,h-.08,.002,o.off?fc(0x8f989e):{c:[.85,.92,1],m:MAT.GLOW,p:22},0,1);
  for(let i=0;i<2;i++){ const x=(i-.5)*w*.48; m.box(x,.07,.034,w*.21,h-.14,.002,fc(0x1a2228),0,1); for(let k=0;k<4;k++){ m.box(x-w*.15+k*w*.1,h*.52,.036,w*.035,h*.12,.002,fc(0xd8e0e6),0,1); m.box(x-w*.15+k*w*.1,h*.26,.036,w*.035,h*.12,.002,fc(0xc8d0d6),0,1); } } }};
// a poster: a coloured sheet with a picture on it. o.kind: 'tooth' 'gym' 'ferry' 'pet' 'button' 'spa' 'plain'; col the sheet, ink the picture
FURN.srv_poster={w:.6,d:.03,h:.85,col:false,build(m,o){ const w=o.w||.6,h=o.h||.85,k=o.kind||'plain',B=fc(o.col||0xf2efe6),I=fc(o.ink||0x2f5d8a),hw=w/2; m.box(0,0,0,hw,h,.006,B,0,63); m.box(0,h-.1,.007,hw-.05,.045,.002,I,0,1); m.box(0,.08,.007,hw-.08,.025,.002,I,0,1); m.box(0,.13,.007,hw-.12,.02,.002,I,0,1);
  const cy=h*.52; if(k==='tooth'){ const T=fc(0xfbfbf7); m.box(0,cy-.05,.008,hw*.5,h*.22,.002,T,0,1); m.box(-hw*.3,cy-.17,.008,hw*.18,.14,.002,T,0,1); m.box(hw*.3,cy-.17,.008,hw*.18,.14,.002,T,0,1); m.box(0,cy+.04,.009,hw*.25,.03,.002,fc(0xe8a0a0),0,1); }
  else if(k==='gym'){ m.box(0,cy-.02,.008,hw*.62,.03,.002,I,0,1); for(const s of [-1,1]) m.box(s*hw*.55,cy-.12,.008,.035,.22,.002,I,0,1); }
  else if(k==='ferry'){ m.box(0,cy-.18,.008,hw*.75,.05,.002,fc(0x2f5d8a),0,1); m.box(0,cy-.13,.008,hw*.62,.1,.002,FM.white,0,1); m.box(-hw*.1,cy-.03,.008,hw*.3,.08,.002,FM.white,0,1); m.box(hw*.1,cy+.05,.008,.03,.1,.002,fc(0xb0201c),0,1); }
  else if(k==='pet'){ m.blob(0,cy-.06,.008,hw*.4,h*.13,.004,fc(0xb08a5a),2,.05,0); for(const s of [-1,1]) m.box(s*hw*.3,cy+.09,.009,.04,.07,.002,fc(0x8a6a4a),s*.3,1); }
  else if(k==='button'){ m.cyl(0,cy-.15,.008,hw*.55,hw*.55,.004,16,I); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.cyl(a*hw*.16,cy-.15+b*hw*.16,.012,.025,.025,.003,8,B); }
  else if(k==='spa'){ for(let i=0;i<3;i++) m.box(0,cy-.18+i*.12,.008,hw*(.6-i*.1),.04,.002,I,0,1); m.blob(0,cy+.14,.009,hw*.25,.06,.003,fc(0xf2d37a),1,.05,0); } }};
// a box of toys in the corner of a waiting room
FURN.srv_toys={w:.6,d:.42,h:.5,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.3,.3,.21,fc(0xd9a62e)); m.box(0,.3,0,.3,.02,.21,fc(0xc99a2e),0,16);
  for(let i=0;i<5;i++) m.box(-.2+r()*.4,.3,-.12+r()*.24,.05,.05+r()*.05,.05,fc(GOODS[floor(r()*GOODS.length)]),r()*2); m.blob(.12,.38,.05,.07,.07,.07,fc(0xc2452a),3,0,1); m.blob(-.32,.0,.3,.06,.06,.06,fc(0x2f5d8a),5,0,1); }};

SRV.DN={
  dentist:['Open wide. Wider. Have you always had this many teeth? Interesting.','Do you floss? Don’t answer. Your gums have already told me.','People say they’re afraid of the dentist. I’m afraid of what people do to their teeth.',
    'Toffee isn’t a food. It’s a business plan. Mine.','You’ll feel a little pressure. That’s me, quietly judging you.','Two minutes, twice a day. Not two minutes a week, Mr. Pell.','Rinse. Spit. Don’t look at it.','The whole island smells of sulphur. That is not an excuse.'],
  hyg:['I’m the hygienist. I clean the teeth the dentist is too polite to mention.','Scrape, polish, lecture. In that order. Sometimes the lecture comes first.','Your gums are like the harbour wall: holding on, but only just.','Lovely. Now let’s talk about the back ones. Everyone forgets the back ones.'],
  nurse:['Suction. Always more suction. You could clean a carpet with this thing.','I hand her the little mirror. Then the other little mirror. It’s a very small job and I am excellent at it.','Don’t worry. She’s never lost a patient. A filling, once. We found it.',
    'Bib on. Yes, it’s a bib. Yes, you’re an adult. Bibs are for everybody.','Hold this. No, with your hand. Your mouth’s busy.'],
  recep:['Name? Take a seat. The magazines are for looking at, not reading.','The dentist will see you shortly. “Shortly” is a dental term.','If it hurts, tell us. We’ll book you in for the end of the month.','Toothbrushes are free. Take one. Take two. We have a cupboard.',
    'We’re very calm here. The fish sets the tone.','Did you floss this morning? I won’t tell anyone. I’ll just write it down.'],
  wait:['It’s only a check-up. I brushed for an hour. Now my gums are bleeding from fear.','I haven’t been since the bridge opened. Which bridge? Exactly.','That noise. Is that a drill? That’s a drill.','I told her I floss. She looked at me like I’d said I can fly.',
    'I’m only here with my daughter. She’s fine. I’m the one shaking.','I’ve read this magazine three times. The yacht in it is lovely. I hate the yacht.'],
  sore:['Mmf. Ith my toof. Thide one. Ow.','I bit a pebble in a pasty. The baker says it’s “rustic”.','Don’t make me laugh. It’s the laughing tooth.'],
  kid:['I’m getting a sticker. I’m getting TWO stickers if I don’t cry.','I’ve got a wobbly tooth. Want to see? It’s horrible.','The fish is called Gerald. I decided.'],
  chair:['Aaaagh. (He means “hello”.)','Hnnngh-nnh. (Something about the weather, probably.)','(Gargles something that might be a question about the ferry.)','Ith thith going to take long? (It is.)'],
  fish:['A small orange fish swims up, looks at you, and swims back the way it came.','A tiny diver stands by a tiny treasure chest. He has been looking for the key for years.','A sign on the tank: PLEASE DO NOT TAP THE GLASS. THE FISH IS IN THERAPY.','The fish has very good teeth, for a fish. Nobody knows who checks them.'],
  mags:['A magazine about yachts. Everybody in it has terribly white teeth.','“Smile!” magazine. Every page is a smile. Somehow it’s menacing.','A puzzle book. Every word search is started and none are finished. Nerves.','A leaflet: “Your Gums and You”. Your gums do not come out of it well.'],
  notice:['BRUSH · FLOSS · RINSE · REPEAT','MISSED APPOINTMENTS WILL BE CHARGED. MISSED TEETH WILL BE MENTIONED.','Our dentist is a member of the Island Dental Society (est. last spring; two members, one meeting, one argument).','WE ARE NOW ACCEPTING NEW PATIENTS. AND OLD ONES. WE ARE NOT FUSSY. YOUR TEETH SHOULD BE.'],
  xrayOff:['The light box is off. In the dark the X-rays are just grey film: somebody’s molars, waiting for morning like everybody else.','One of the fillings on the X-ray is shaped like the island. The dentist is very proud of it.','Somebody’s wisdom teeth, lying sideways like commuters on a late ferry.'],
  xray:['X-rays of somebody’s molars, glowing like a ghost’s grin.','One of the fillings on the X-ray is shaped like the island. The dentist is very proud of it.','Somebody’s wisdom teeth, lying sideways like commuters on a late ferry.'],
  tray:['Mirrors, probes, and a little hook with an unfriendly face, laid out on a paper towel. Waiting.','Everything on the tray is so clean you can see your own fillings in it.','A tiny mirror on a stick. It has seen things no mirror should see.'],
  poster:['A cut-away tooth labelled like a map: enamel, dentine, pulp, nerve. A small worried island.','A cartoon tooth with a toothbrush, giving a thumbs up. It has no thumbs. It manages.','FLOSS. YOUR GUMS ARE LISTENING.'],
  brush:['You take a toothbrush. Pink. Your teeth feel guilty already.','You take another toothbrush. The receptionist nods, as if you have finally understood something.','A toothbrush and a tiny floss. They’re free, and somehow that makes them worse.'],
  bell:['With you in a moment.','Yes? Oh, it’s you. Take a seat.','You don’t need to ring it. I’m right here. I’m always right here.'],
  bellNone:['(The bell dings. Nobody comes. The fish looks up.)','(Ding. Somewhere a kettle answers.)'],
  book:['The appointment book. Every page is full, in three colours of pen. Someone has drawn a tooth with a sad face on Friday.','Mr. Pell, Tuesday, ten o’clock. “AGAIN” is written beside his name and underlined twice.','A note on the cover: “THE BOOK DOES NOT LIE. PATIENTS DO.”'],
  early:['We open at half past eight. I’m just warming up the drill. It’s had a cold night.','Early, aren’t you? Nobody’s ever early for the dentist. Are you feeling all right?'],
  late:['Last patient’s gone. I’m going to eat one toffee. One. Don’t tell anyone.','Eight hours of other people’s mouths. I’m going to sit here very quietly for a bit.','Somebody bit me today. Gently. Out of nerves. It happens more than you’d think.'],
  shut:['Closed. The fish is the only one on duty, and it isn’t taking bookings.','The surgery’s shut. Teeth will have to look after themselves tonight.'],
  clean:['I mop round the chair every night. Nobody ever drops anything nice.','Surgery’s shut. If it’s an emergency, rinse with salt water and wait for morning like the rest of us.','I do the floors, the sinks, and the fish’s glass. The fish watches me the whole time.'],
  lecture:['Floss every day. Not the day before you see me.','Less sugar. The ferry doesn’t run on toffee and neither should you.','Brush the back ones. The back ones have feelings too.','Your gums are fine. Grudgingly fine. Keep it that way.'],
};
SRV.DN.menu=(c,who)=>VL.menu(c.name||'Pebble Dental','Check-ups, polishing and a firm talking-to.',()=>[
  VL.buy('Check-up',20,'A look, a poke, a lecture · +15 health',()=>{ PL.hp=min(100,PL.hp+15); UI.say(who,pick(SRV.DN.lecture,R),4200); return '+15 health'; }),
  VL.buy('Scale and polish',35,'Your teeth will squeak · +25 health',()=>{ PL.hp=min(100,PL.hp+25); UI.say(who,'There. You could signal ships with those.',3800); return '+25 health. You smile at nothing in particular'; }),
  VL.buy('Mouthwash',3,'Bright blue and furious',()=>'Your mouth feels like a freshly mopped floor'),
  VL.info('Whitening','“Your teeth are the colour of teeth. Leave them alone.”'),
  VL.info('Extraction','Only if it’s that bad. It isn’t. Floss.')]);
// a surgery: the chair in the middle, the cabinets along a wall, the tray, the X-ray viewer; the dentist and the nurse when open.
// o: {who: 'dentist' | 'hyg', n: the people's number, open, menu}. Returns {chair}
SRV.DN.surgery=(c,room,o={})=>{ const r=c.R(room),w=r.x1-r.x0,d=r.z1-r.z0,S=SRV.DN,wide=w>=d;
  const sides=['back','left','right','front'].filter(s=>!SRV.outer(c,room,s)).sort((a,b)=>((b==='back'||b==='front'?w:d)-(a==='back'||a==='front'?w:d)));
  const cab=VL.wall(c,'srv_dentcab',room,sides.length?sides:['back','left','right'],{w:min(2.4,(wide?w:d)-1.6)},[.5,.3,.7,.2,.8]);
  // the chair along the room's long way, its head towards the cabinets' end of the room
  let chair=null; const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2; for(const yw of wide?[PI/2,-PI/2,0,PI]:[0,PI,PI/2,-PI/2]){ for(const [a,b] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3],[.5,.2],[-.5,.2],[.5,-.2],[-.5,-.2],[0,.6],[0,-.6]]){ chair=c.tryPut('dentalchair',cx+a,cz+b,yw,{keep:true}); if(chair) break; } if(chair) break; }
  let tray=null,stool=null; if(chair){ for(const s of [1,-1]){ const [tx,tz]=c.at(chair,s*.78,-.35); tray=c.tryPut('srv_tray',tx,tz,chair.yaw,{}); if(tray){ tray.s=s; break; } } const s=tray?tray.s:1,[sx,sz]=c.at(chair,s*.62,-1.18); stool=c.tryPut('stool',sx,sz,chair.yaw+s*.9,{h:.55,col:FM.dgrey}); }
  const xr=SRV.hangLook(c,'srv_xray',room,sides.flatMap(s=>[[s,.25],[s,.75],[s,.5]]),1.35,{w:.8,h:.5,off:!o.open},'Look at the X-rays',o.open?S.xray:S.xrayOff);
  const po=SRV.hangLook(c,'srv_poster',room,['back','left','right','front'].flatMap(s=>[[s,.8],[s,.2],[s,.5]]),1.25,{kind:'tooth',col:0xf2f6f6,ink:0x2f6f9a},'Read the poster',S.poster);
  if(tray) VL.lookAt(c,tray,'Look at the instruments',SRV.rotL(c,'Look at the instruments',S.tray),{d:.35,r:1.0});
  VL.corners(c,'plant',room,{},['fl','fr','bl','br']);
  // people
  let doc=null; if(o.open&&chair){ const s=tray?tray.s:1,busy=c.chance(.35+.6*c.busy);
    if(stool) doc=SRV.sitAs(c,stool,0,SRV.p(c,o.n,'doctor',{role:o.who==='hyg'?'Hygienist':'Dentist',lines:o.who==='hyg'?S.hyg:S.dentist,menu:o.menu,verb:'Talk to'}),(P,q)=>{ P.tx=.32; P.hx=.3; P.ra=-1.25+.06*sin(GAME.t*3+q.off); P.rf=-.7; P.la=-1.1; P.lf=-.9; });
    if(!doc){ const [x,z]=c.at(chair,s*.62,-1.2); if(c.canStand(x,z,.24)) doc=c.npc(SRV.p(c,o.n,'doctor',{role:o.who==='hyg'?'Hygienist':'Dentist',x,z,yaw:chair.yaw+s*.9,pose:'work',lines:o.who==='hyg'?S.hyg:S.dentist,menu:o.menu,verb:'Talk to'})); }
    if(busy){ c.sit(chair,0,SRV.p(c,o.n+1,'civvy',{role:'Patient',lines:S.chair})); const [nx,nz]=c.at(chair,-s*.72,-.2); if(c.canStand(nx,nz,.24)) c.npc(SRV.p(c,o.n+2,'scrubs',{role:'Dental nurse',x:nx,z:nz,yaw:chair.yaw-s*PI/2,pose:'work',lines:S.nurse})); } }
  if(chair&&!(chair.taken&&chair.taken.size)) VL.seats(c,chair,1,'Lie back in the chair');
  return {chair,doc,cab}; };

SRV.DN.autoOff=['The autoclave is off for the night, its door open a crack to let it cool. It smells of very hot cleanliness.','A sticker on the autoclave: DO NOT OPEN WHILE COOKING. Somebody has added: “THE INSTRUMENTS, NOT LUNCH.”','Pouches of clean instruments, sealed and dated, filed like letters nobody wants.'];
SRV.DN.auto=['The autoclave ticks and hisses. Inside, a tray of instruments is having the hottest bath on the island.','A sticker on the autoclave: DO NOT OPEN WHILE COOKING. Somebody has added: “THE INSTRUMENTS, NOT LUNCH.”','Pouches of clean instruments, sealed and dated, filed like letters nobody wants.'];
// the sterilising room: cabinets and the autoclave, a nurse bagging instruments
SRV.DN.ster=(c,room,o={})=>{ const r=c.R(room),w=r.x1-r.x0,d=r.z1-r.z0,sides=['back','left','right','front'].filter(s=>!SRV.outer(c,room,s)).sort((a,b)=>((b==='back'||b==='front'?w:d)-(a==='back'||a==='front'?w:d)));
  const cab=VL.wall(c,'srv_dentcab',room,sides.length?sides:['back'],{w:clamp((w>=d?w:d)-1.0,1.2,2.4)},[.5,.35,.65]);
  if(cab){ VL.lookAt(c,cab,'Look at the autoclave',o.open?SRV.DN.auto:SRV.DN.autoOff,{d:.4}); if(o.open&&c.chance(.7)){ const p=SRV.before(c,cab,.38); if(p) c.npc(SRV.p(c,o.n,'scrubs',{role:'Dental nurse',x:p[0],z:p[1],yaw:cab.yaw+PI,pose:'work',lines:SRV.DN.nurse})); } }
  VL.wall(c,'shelf',room,sides.slice(1).concat(['back']),{w:1.0,goods:'boxes'},[.5,.3,.7]); return cab; };

VEN.dentist={name:'Dentist',door:'the dentist’s',ex:.84,hours:VL.open(8.5,17.5),busy:h=>h<8.5||h>=17.5?.1:.4+.6*max(exp(-((h-10.5)**2)/3),exp(-((h-15)**2)/3)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=17.5&&h<20||h>=7.5&&h<8.5),on=open||staff,S=SRV.DN,{W,D,H}=c;
  const wall=SRV.sp(c,['clinic','mint','sky','white'],1),fl=SRV.sp(c,['lino','bigtile','tile'],2);
  const sur=(kind,d,mn,x={})=>({name:'surgery',kind,d,min:mn,grow:true,...x,o:{floor:'lino',wall:'white',light:{kind:'panel',col:'cool',k:on?1.55:.1,n:[1,1]}}});
  const staffR={name:'staff room',kind:'staff',d:2.5,min:1.9,wc:true,o:{floor:'lino',wall:'cream',light:{kind:'tube',col:'cool',k:on?1.15:.1,n:[1,1]}}};
  const ster={name:'sterilising room',kind:'ster',d:2.2,min:1.8,opt:true,o:{floor:'lino',wall:'white',light:{kind:'tube',col:'cool',k:on?1.3:.1,n:[1,1]}}};
  const cols=W>=7.4?[[sur('dentist',4.4,3.2),sur('dentist2',3.8,3.0,{opt:true})],[sur('hyg',3.8,3.0),ster,staffR]]:null; if(cols&&SRV.sp(c,[0,1],7)) cols.reverse();
  const P=SRV.clinic(c,{wcK:on?1.0:.15,df:clamp(D*.36,4.0,5.2),front:{floor:fl,wall,light:{kind:'panel',col:'neutral',k:SRV.k(open,staff,1.45),n:SRV.lg(W,5)}},hall:{light:{kind:'panel',col:'neutral',k:on?1.1:.2,n:[1,2]}},
    cols,rooms:W>=5?[sur('dentist',3.8,3.1),sur('hyg',3.4,3.0,{opt:true}),staffR]:[sur('dentist',4.2,3.2),staffR]});
  const F=c.R(P.F),fw=F.x1-F.x0,fd=F.z1-F.z0,hallX=P.hall!==null?(c.R(P.hall).x0+c.R(P.hall).x1)/2:(P.cs==='left'?F.x0+.75:F.x1-.75);
  // the reception desk at the back of the waiting room, on the side away from the way through; the receptionist behind it
  const ds=hallX<c.cx?'right':'left',room=ds==='right'?F.x1-hallX-.8:hallX-F.x0-.8,dw2=min(fd<4.6?1.7:2.2,room); let desk=null;
  if(dw2>=1.1){ const xc=ds==='right'?F.x1-.12-dw2/2:F.x0+.12+dw2/2; for(const dz of [.95,1.1,.85]){ desk=c.tryPut('reception',xc,F.z0+WALL_T/2+dz+.4,0,{keep:true,w:dw2,d:.8,col:SRV.sp(c,[FM.pale,FM.white,FM.oak],3),top:FM.white,band:SRV.sp(c,[0x2f6f9a,0x6fa59a,0xc9a24a],4)}); if(desk) break; } }
  if(!desk) desk=SRV.first([.15,.3,.5],t=>c.fit('desk',P.F,ds,ds==='left'?1-t:t,{w:1.2,d:.6,pc:1,phone:1,papers:1,col:FM.white}));
  let rec=null; if(desk&&on){ const RL=open?S.recep:S.shut,menu=open?VL.menu('Reception','Toothbrushes are free. Everything else is a conversation.',[VL.free('Take a free toothbrush','Pink, probably',()=>pick(S.brush,R)),...VL.goods([['Dental floss',2,'Mint, unwaxed, unloved'],['Tube of toothpaste',3,'Stripy. Nobody knows how']]),VL.info('Book a check-up','“Next Tuesday, ten o’clock. Don’t eat toffee on Monday.”')]):null;
    rec=desk.kind==='reception'?SRV.behind(c,desk,SRV.p(c,1,'scrubs',{role:'Receptionist',lines:RL,menu,verb:'Talk to',dx:(ds==='right'?.25:-.25)})):VL.sitAt(c,c.items.find(q=>q.kind==='officechair'),SRV.p(c,1,'scrubs',{role:'Receptionist',lines:RL,menu})); }
  if(desk&&desk.kind==='reception'&&!rec){ const [x,z]=c.at(desk,(ds==='right'?.25:-.25),-(.4+.42)); if(c.canStand(x,z,.24)) VL.look(c,x,z,'Look at the appointment book',S.book,{it:desk,r:1.0}); }
  if(desk){ const at=desk.kind==='reception'?c.at(desk,(ds==='right'?-1:1)*(desk.o.w/2-.3),.4+.5):VL.front(c,desk,.5); c.use(at[0],at[1],{label:'Ring the bell',it:desk,r:1.0,act(){ sfx.click(); UI.say(rec?'Receptionist':'',pick(rec?S.bell:S.bellNone,R),3000); }}); }
  // the waiting room: rows of chairs, magazines, the fish tank, toys, the water cooler, the notices
  const oth=ds==='left'?'right':'left',rows=[],chairCol=SRV.sp(c,[0x2f6f9a,0x6fa59a,0x8a3f4a,0x3d4d6a],5),n=fd>=4.6?4:3;
  // (no row hems in the end of another where two meet in a corner: there is floor to stand on before every end seat)
  const rk=(r,i)=>{ const q=r.seats[i]; for(const f of [.7,.85,1.0]) for(const l of [0,.15,-.15]){ const [x,z]=c.at(r,q[0]+l,f); if(c.canWalk(x,z,.24)) return true; } return false; },rowsOk=g=>[...rows,g].every(r=>[0,r.seats.length-1].every(i=>rk(r,i)));
  for(const [sd,ts] of [[oth,[.55,.4,.7,.3]],[ds,[.75,.85]],['back',ds==='right'?[.2,.3,.12,.42,.55]:[.8,.7,.88,.58,.45]]]){ if(rows.length>=(fw>=6?3:2)) break; let got=null; for(const k of sd==='back'?[3,2]:[n,n-1,2]){ for(const t of ts){ got=c.fit('waiting',P.F,sd,sd==='left'?1-t:t,{n:k,col:chairCol}); if(got&&(!c.canWalk(hallX,F.z0+.5,.22)||!rowsOk(got))){ c.drop(got); got=null; } if(got) break; } if(got) break; } if(got) rows.push(got); }
  const mags=rows[0]?c.tryPut('coffeetable',...c.at(rows[0],0,.82),rows[0].yaw,{w:.8,d:.45,into:rows[0],keep:true}):null; if(mags) VL.lookAt(c,mags,'Read a magazine',S.mags,{d:.35});
  const nd=ds==='left'?['bl','lb']:['br','rb'],cooler=VL.corners(c,'watercooler',P.F,{keep:true},['bl','br','lb','rb','lf','rf'].filter(k=>!nd.includes(k)));
  if(cooler) VL.on(c,cooler,'Have a cup of water',{r:1.1,act(){ sfx.click(); const hp=VL.freeHeal(2); if(hp) UI.toast(`+${hp} health`); UI.say('','Cold water in a paper cone. You can’t put it down until it’s empty.',3000); }});
  // (nothing of the waiting room's goes behind the desk, where the receptionist stands)
  const bz=desk&&desk.kind==='reception'?{x0:desk.x-desk.o.w/2-.45,x1:desk.x+desk.o.w/2+.45,z0:F.z0-1,z1:desk.z+.1}:null,nb=it=>{ if(it&&bz&&SRV.hits(SRV.aabb(it),bz)){ c.drop(it); return null; } return it; },tcol=SRV.sp(c,[0x2b2b2d,0x6b4630,0xf2efe6],8);
  const tank=SRV.first([[ds,.62],[ds,.75],[oth,.25],[oth,.4],['back',ds==='right'?.12:.88]],([sd,t])=>nb(c.fit('srv_tank',P.F,sd,sd==='left'?1-t:t,{col:tcol,off:!on})))||nb(VL.wall(c,'srv_tank',P.F,[oth,ds,'back','front'],{col:tcol,off:!on},[.5,.3,.7,.2,.8,.1,.9]))||nb(VL.wall(c,'srv_tank',P.F,[oth,ds,'back','front'],{w:.8,low:true,h:1.0,col:tcol,off:!on},[.5,.3,.7,.2,.8,.1,.9]))||(fw>=4.5?SRV.first([1,2,3,4,5,6],()=>{ const it=nb(SRV.free(c,'srv_tank',P.F,{col:tcol,off:!on})); if(it&&SRV.seatNear(c,it.x,it.z,1.4)){ c.drop(it); return null; } return it; }):null); if(tank) VL.lookAt(c,tank,'Look at the fish',S.fish,{d:.45});   // (standing free, never hard by the chairs)
  // (only in a corner with room to stand in front of it: never behind the chairs)
  const toys=fw>=4.0?SRV.first(['fl','fr','lf','rf'],k=>{ const it=VL.corners(c,'srv_toys',P.F,{keep:true},[k]); if(!it) return null; for(const d of [.5,.65,.8,.95]){ const [x,z]=VL.front(c,it,d); for(const e of [0,-.3,.3]) if(c.freeBox({x:x+e,z,hx:.24,hz:.24,yaw:0},.02,null,true)) return it; } c.drop(it); return null; }):null;
  if(toys) VL.lookAt(c,toys,'Look in the toy box',['A wooden boat, a rubber shark and a doll with one very clean tooth.','A plastic set of teeth that chatters when you wind it up. It is the most frightening thing in the building.'],{d:.4,r:.8});
  VL.corners(c,'plant',P.F,{},['fr','fl','br','bl'].filter(k=>!nd.includes(k)));
  SRV.hangLook(c,'noticeboard',P.F,[[oth,.5],[ds,.35],['back',.5],[oth,.3],[ds,.6]],1.35,{w:.9},'Read the notices',S.notice);
  SRV.hangLook(c,'srv_poster',P.F,[[ds,.2],[oth,.8],['back',.35],['back',.65],[oth,.2]],1.3,{kind:'tooth',col:0xe8f2f2,ink:0x2f6f9a},'Read the poster',S.poster);
  if(desk&&desk.kind==='reception') VL.above(c,desk,'sign',min(2.3,H-.45),{w:min(1.4,dw2-.2),h:.3,col:0x2f6f9a,ink:0xf4f4f0});
  // the rooms behind
  const docs=[]; P.cols.forEach((L,ci)=>L.forEach((id,i)=>{ if(id===null) return; const q=(P.two?cols[ci]:W>=5?['dentist','hyg','staff']:['dentist','staff'])[i],kind=P.two?q.kind:q;
    if(kind==='dentist'||kind==='dentist2'||kind==='hyg'){ const hy=kind==='hyg',g=S.surgery(c,id,{who:hy?'hyg':'dentist',n:10+ci*20+i*6,open,menu:S.menu(c,hy?'Hygienist':'Dentist')}); if(g.doc) docs.push(g.doc); }
    else if(kind==='ster') S.ster(c,id,{open,n:40+ci*5+i});
    else if(kind==='staff'){ const R2=c.R(id); SRV.staffKit(c,id,{table:R2.z1-R2.z0>=2.5&&R2.x1-R2.x0>=2.8}); VL.wall(c,'lockers',id,['left','right','back','front'],{n:3,col:0xc9d6dc},[.5,.3,.7]); VL.corners(c,'coatrack',id,{},['bl','br','fl','fr']);
      if(staff&&c.chance(.6)){ const p=VL.spot(c,id); if(p) c.npc(SRV.p(c,45,'doctor',{role:'Dentist',x:p[0],z:p[1],yaw:c.rr(-PI,PI),lines:SRV.shutL(c,S),poseFn:SRV.arms})); } } }));
  for(const w of P.wcs) SRV.wc(c,w,SRV.wcl('dentist'));
  // people
  if(open){ for(const it of rows) for(let i=0;i<it.seats.length;i++){ if(!c.chance(.2+.55*c.busy)) continue; const k=c.ri(0,9); SRV.sitAs(c,it,i,SRV.p(c,30+rows.indexOf(it)*6+i,k<2?'old':'civvy',{role:'Patient',lines:k<4?S.sore:S.wait}),k<4?SRV.jaw:k<7?SRV.read:SRV.lap); }
    if(toys&&c.chance(.55)){ const p=SRV.before(c,toys,.4,[0,.3,-.3,.55,-.55,.8,-.8],(x,z)=>SRV.clear(c,x,z)); if(p) c.npc(SRV.p(c,50,'kid',{role:'Kid',x:p[0],z:p[1],yaw:atan2(toys.x-p[0],toys.z-p[1]),lines:S.kid,pose:'work'})); } }
  else if(!staff&&h>=20&&h<23.5&&c.chance(.6)){ const p=VL.spot(c,P.F); if(p&&SRV.clear(c,p[0],p[1])) c.npc(SRV.p(c,60,'cleaner',{role:'Cleaner',x:p[0],z:p[1],yaw:c.rr(-PI,PI),lines:S.clean,poseFn:SRV.sweep})); }
  VL.seats(c,rows,1);
  if(!on){ const q=[hallX,F.z0+.55]; if(c.canWalk(q[0],q[1],.22)&&SRV.clear(c,q[0],q[1],.8)) VL.look(c,q[0],q[1],'Look through to the surgery',S.shut,{r:1.0}); else VL.look(c,(F.x0+F.x1)/2,F.z0+.9,'Look through to the surgery',S.shut,{r:1.0}); }
}};

// ================================================================ vet: Sea Dog Vets. Waiting room of owners and pets, consulting rooms, the kennels at the back
// a dog drawn at (x,y,z) facing +z: s its size, col its coat, pose 'sit' 'lie' or 'stand'
SRV.dog=(m,x,y,z,s,col,pose,ear)=>{ const F=fc(col,'CARPET'),L=fc(mulc(F.c,1.35),'CARPET'),K=FM.black,b=(px,py,pz,rx,ry,rz,M=F)=>m.blob(x+px*s,y+py*s,z+pz*s,rx*s,ry*s,rz*s,M,3,0,1,.9),t=(a,c,r,M=F)=>m.tube([x+a[0]*s,y+a[1]*s,z+a[2]*s],[x+c[0]*s,y+c[1]*s,z+c[2]*s],r*s,5,M);
  let hy,hz; if(pose==='lie'){ b(0,.11,-.02,.12,.1,.24); b(0,.13,.12,.09,.09,.09,L); for(const q of [-1,1]) t([q*.06,.04,.12],[q*.06,.035,.3],.028); t([0,.08,-.22],[.14,.03,-.34],.02); hy=.22; hz=.25; }
  else if(pose==='stand'){ b(0,.31,0,.1,.1,.23); b(0,.33,.14,.08,.09,.08,L); for(const a of [-1,1]) for(const q of [-1,1]) t([q*.055,.27,a*.15],[q*.055,0,a*.15],.026); t([0,.35,-.21],[0,.47,-.3],.018); hy=.45; hz=.25; }
  else { b(0,.14,-.08,.12,.13,.14); b(0,.27,.02,.09,.15,.09,L); for(const q of [-1,1]) t([q*.05,.24,.07],[q*.05,0,.1],.026); t([0,.06,-.2],[.12,.03,-.28],.02); hy=.45; hz=.09; }
  b(0,hy,hz,.08,.075,.085); m.box(x,y+(hy-.045)*s,z+(hz+.06)*s,.04*s,.05*s,.05*s,L); m.blob(x,y+(hy-.005)*s,z+(hz+.115)*s,.016*s,.014*s,.012*s,K,1,0,0);
  for(const q of [-1,1]){ m.box(x+q*.034*s,y+(hy+.02)*s,z+(hz+.07)*s,.011*s,.012*s,.004*s,K); if(ear) m.blob(x+q*.07*s,y+(hy-.01)*s,z+hz*s,.022*s,.06*s,.035*s,fc(mulc(F.c,.7),'CARPET'),2,0,0); else m.tri([x+q*.035*s,y+(hy+.06)*s,z+hz*s],[x+q*.08*s,y+(hy+.05)*s,z+hz*s],[x+q*.06*s,y+(hy+.13)*s,z+(hz-.01)*s],F); } };
SRV.cat=(m,x,y,z,s,col)=>{ const F=fc(col,'CARPET'),K=FM.black; m.blob(x,y+.09*s,z-.03*s,.09*s,.09*s,.13*s,F,3,0,1,.9); m.blob(x,y+.17*s,z+.1*s,.065*s,.06*s,.06*s,F,4,0,1,.9);
  for(const q of [-1,1]){ m.tri([x+q*.02*s,y+.21*s,z+.1*s],[x+q*.06*s,y+.2*s,z+.1*s],[x+q*.05*s,y+.27*s,z+.09*s],F); m.box(x+q*.025*s,y+.18*s,z+.155*s,.01*s,.008*s,.003*s,{c:[.9,.8,.2],m:MAT.GLOW,p:3}); }
  m.tube([x,y+.05*s,z-.15*s],[x+.12*s,y+.02*s,z-.05*s],.016*s,4,F); };
FURN.srv_dog={w:.36,d:.6,h:.55,col:o=>o.y?[]:o.pose==='sit'?[[0,-.03,.11*(o.s||1),.15*(o.s||1),.5]]:[[0,0,.12*(o.s||1),.26*(o.s||1),.4]],build(m,o){ SRV.dog(m,0,0,0,o.s||1,o.col||0xb08a5a,o.pose||'sit',o.ear); }};
// a plastic pet carrier with a cat glaring out through the grille
FURN.srv_carrier={w:.5,d:.34,h:.36,col:o=>o.y?[]:[[0,0,.24,.16,.34]],build(m,o){ const P=fc(o.col||0x8fb3c9,'GLOSS',{a:.2}),G=FM.chrome; m.box(0,0,0,.24,.04,.16,fc(mulc(P.c,.8)),0,63); m.box(0,.04,-.02,.24,.26,.14,P,0,2|4|8|16); m.box(0,.3,-.02,.2,.02,.12,P,0,63);
  m.tube([-.08,.32,-.02],[-.08,.36,-.02],.01,4,FM.dgrey); m.tube([.08,.32,-.02],[.08,.36,-.02],.01,4,FM.dgrey); m.tube([-.08,.36,-.02],[.08,.36,-.02],.012,4,FM.dgrey);
  SRV.cat(m,0,.04,-.02,.95,o.cat||0xd98a3a); for(let i=0;i<7;i++) m.tube([-.18+i*.06,.05,.125],[-.18+i*.06,.29,.125],.005,3,G); m.tube([-.2,.17,.126],[.2,.17,.126],.005,3,G); }};
// a parrot on its perch in a domed cage on a stand
FURN.srv_parrot={w:.46,d:.46,h:1.75,col:[[0,0,.2,.2,1.75]],build(m,o){ const G=FM.chrome,B=fc(o.col||0x2f9a4a),R2=fc(o.wing||0xc2302c);
  for(let i=0;i<3;i++){ const a=i/3*TAU; m.tube([0,.02,0],[cos(a)*.22,0,sin(a)*.22],.014,4,FM.dgrey); } m.tube([0,0,0],[0,1.05,0],.018,6,FM.dgrey); m.cyl(0,1.05,0,.2,.2,.03,12,FM.dgrey);
  for(let i=0;i<14;i++){ const a=i/14*TAU; m.tube([cos(a)*.19,1.08,sin(a)*.19],[cos(a)*.19,1.5,sin(a)*.19],.004,3,G); m.tube([cos(a)*.19,1.5,sin(a)*.19],[cos(a)*.04,1.68,sin(a)*.04],.004,3,G); } m.cyl(0,1.68,0,.05,.01,.04,8,G); m.tube([0,1.72,0],[0,1.76,0],.01,4,G);
  m.tube([-.16,1.24,0],[.16,1.24,0],.01,4,FM.wood); m.blob(0,1.34,.01,.05,.085,.05,B,2,0,1,.9); m.blob(0,1.44,.03,.045,.045,.045,B,3,0,1,.9); m.box(0,1.41,.07,.016,.03,.022,fc(0xe8c040)); m.box(-.04,1.3,-.01,.006,.06,.03,R2); m.box(.04,1.3,-.01,.006,.06,.03,R2);
  m.tube([0,1.3,-.04],[0,1.14,-.1],.022,4,R2,.006); for(const q of [-1,1]) m.box(q*.022,1.45,.07,.008,.008,.003,FM.black); m.box(0,1.09,0,.16,.01,.16,fc(0xd8c8a0),0,16); }};
// a bank of kennels: steel cages in two tiers, some with a dog or a cat inside
FURN.srv_kennel={w:2.1,d:.72,h:1.55,front:.8,build(m,o,it,c){ const n=o.n||3,w=n*.7,hw=w/2,S=fc(0xc9cdd0,'GLOSS',{a:.3}),G=FM.chrome,r=rg(c),fill=o.fill??.6;
  m.box(0,0,-.34,hw,1.52,.02,S); m.box(-hw+.01,0,0,.015,1.52,.36,S); m.box(hw-.01,0,0,.015,1.52,.36,S); m.box(0,0,0,hw,.05,.36,S,0,63); m.box(0,.74,0,hw,.04,.36,S,0,63); m.box(0,1.5,0,hw,.04,.36,S,0,63);
  for(let i=0;i<n;i++){ const x=-hw+.35+i*.7; for(const y of [.05,.78]){ if(i) m.box(x-.35,y,0,.01,.7,.35,S); m.box(x,y,-.3,.32,.01,.03,fc(0xe6dcc8),0,16);
      const k=r(); if(k<fill*.65){ SRV.dog(m,x,y+.01,-.08,.62+r()*.3,[0xb08a5a,0x2a2624,0xe8e2d8,0x6a4a32,0x8a8a88][floor(r()*5)],r()<.5?'lie':'sit',r()<.5); } else if(k<fill){ SRV.cat(m,x,y+.01,-.05,.9+r()*.3,[0xd98a3a,0x3a3430,0xe8e2d8,0x8a8a88][floor(r()*4)]); m.cyl(x+.2,y+.01,.12,.06,.06,.04,8,fc(0x2f6fb0)); }
      if(y>.5){ m.box(x,y+.04,.342,.31,.62,.003,FM.clear,0,3); for(const e of [-1,1]){ m.box(x+e*.315,y+.03,.342,.012,.64,.008,G,0,63); m.box(x,y+(e<0?.03:.66),.342,.32,.012,.008,G,0,63); }   // the upper row: clear doors in a steel frame, a row of air holes, the latch
        for(let b=0;b<7;b++) m.box(x-.18+b*.06,y+.56,.3445,.007,.012,.001,FM.dgrey,0,1|2); m.box(x+.29,y+.3,.352,.012,.06,.008,G,0,63); m.box(x-.18,y+.52,.346,.05,.07,.002,fc(0xf2efe6),0,1); }
      else { for(let b=0;b<8;b++) m.tube([x-.3+b*.085,y+.04,.34],[x-.3+b*.085,y+.66,.34],.005,3,G); m.tube([x-.32,y+.36,.345],[x+.32,y+.36,.345],.006,3,G); m.box(x+.22,y+.52,.35,.05,.07,.004,fc(0xf2efe6),0,1); } } } }};
// the vet's examination table: stainless top on a hydraulic column, a rubber mat
FURN.srv_vettable={w:.62,d:1.15,h:.9,col:[[0,0,.31,.57,.9]],build(m){ m.box(0,0,0,.25,.04,.4,FM.dgrey); m.cyl(0,.04,0,.08,.08,.76,10,FM.chrome); m.box(0,.8,0,.31,.06,.57,fc(0xc9cdd0,'GLOSS',{a:.6}),0,63); m.box(0,.86,0,.27,.01,.5,fc(0x3a5a4a),0,16); }};
// a dog scale: a low rubber platform and a post with a green readout
FURN.srv_scale={w:.95,d:.7,h:1.05,col:[[0,0,.47,.34,.08],[0,-.3,.06,.04,1.05]],build(m){ m.box(0,0,.04,.46,.06,.3,FM.chrome,0,63); m.box(0,.06,.04,.43,.005,.27,fc(0x2a2a2a),0,16); m.box(0,0,-.3,.04,1.0,.03,FM.dgrey); m.box(0,.92,-.28,.11,.12,.04,FM.white,0,63); m.box(0,.96,-.239,.08,.05,.002,{c:[.3,1,.45],m:MAT.SCREEN,s:2,q:2},0,1); }};

SRV.VT={
  vet:['Right, let’s have a look at him. Hello, hello. Who’s a big brave boy. No, not you.','I did seven years of training to be bitten by a Pomeranian called Muffin.','He ate a sock. A whole sock. He’s fine. The sock is not fine.',
    'The trick with cats is to let them think it was their idea.','A gull came in last week. Walked in. Stood at the desk. I swear it wanted an appointment.','I’m a vet. I can treat anything with a pulse, as long as it doesn’t argue. You look like you’d argue.'],
  nurse:['I hold them still. That’s the job. I am the world’s gentlest wrestler.','Every dog in the back is called “Good Boy” until we check the notes.','Nails, ears, anal glands. You don’t want to know about the glands.','The kennels are full of holiday dogs. Their families are in the sun. They’re in here, sulking.',
    'If it barks, it’s a dog. If it hisses, it’s a cat. If it does both, it’s Mrs. Kettle’s parrot.'],
  recep:['Name? The pet’s name, not yours. Nobody remembers yours.','Take a seat. Keep him on the lead, please, the cat in the carrier has opinions.','Treats are at the desk. For the dogs. I’ve seen you looking.','We’re running about ten minutes behind. Biscuit swallowed a marble.',
    'Weigh him on the scale on the way in, would you? Just the dog. Last time it was the owner.'],
  owner:['He’s not ill. He’s just dramatic. Gets it from his father.','She ate a whole stick of butter. Wrapper and all. She’s very pleased with herself.','I told him we were going to the park. He knows. He can read the sign.','It’s just his jabs. He’s acting like it’s a funeral.',
    'The cat’s fine. I’m not. Have you ever tried to put a cat in a box?','He’s been off his food. By which I mean he only ate my dinner and not his.'],
  catOwner:['Don’t look her in the eye. She takes it personally.','Eighteen years old and she still hates every single one of us.','She was fine in the car. She sang the whole way. It wasn’t singing.'],
  kid:['Our hamster is called Captain. He’s in my pocket. Don’t tell anyone.','I want to be a vet. Or a dog. Whichever’s easier.','Can I stroke him? He looks sad. He looks like he needs a stroke.'],
  night:['Night shift. It’s just me and forty pairs of eyes.','Somebody always howls at three in the morning. Usually the beagle. Sometimes me.','Emergencies only. Unless you’re a dog, in which case: emergencies and ear scratches.'],
  dog:['A shaggy dog thumps its tail on the floor. It would like to be your best friend, immediately.','The dog sniffs your hand, decides you are all right, and leans its whole weight on your leg.','A small dog looks at you with enormous worried eyebrows.','The dog rolls over for a belly rub. Its owner sighs: “He does this to everybody.”'],
  parrot:['“PIECES OF EIGHT!” it shrieks. Then, quietly: “Who’s a pretty boy.” It is looking at you. It means itself.','The parrot does a perfect impression of the receptionist’s phone. She picks up. Nobody’s there. The parrot looks delighted.','“NOT THE VET! NOT THE VET!” The parrot says this every time. It has been coming here for nine years.','The parrot cocks its head and wolf-whistles at you. You feel strangely flattered.'],
  kennel:['Rows of cages. A beagle presses its nose to the bars and huffs at you hopefully.','A sleepy cat opens one eye, decides you are not dinner, and closes it again.','A label on a cage: “DIGBY. LOVES: everyone. HATES: the hoover. DO NOT GIVE: cheese.”','Somebody’s holiday spaniel is chewing a toy duck with great concentration.'],
  scale:['You stand on the dog scale. The readout blinks, thinks, and shows a number you decide not to remember.','The scale says you would be a very large dog. A Newfoundland, possibly. A good boy.','A sign by the scale: “PETS ONLY. YES, WE MEAN YOU, DEREK.”'],
  notes:['LOST: grey cat, answers to “Smoke”. Doesn’t answer, actually. Just looks at you.','FOUND: a tortoise, heading north, at speed. Please collect from reception.','PUPPY CLASSES Tuesdays. OWNER CLASSES: we wish.','Have you wormed your pet? Have you WORMED your PET? (Somebody has written “have you petted your worm” underneath.)'],
  poster:['A poster of a dog with a cone around its head, looking betrayed. “IT’S FOR YOUR OWN GOOD.”','FLEAS: a cartoon flea with a tiny suitcase, moving into a dog. You itch, slightly.','A chart of dog breeds, from huge to tiny. Somebody has added a gull at the bottom.'],
  shut:['Closed for the night. Emergencies: ring the bell and wait for the barking to stop.','Shut. The animals in the back aren’t, though. You can hear them discussing you.'],
  bell:['Coming! Just let me put this ferret down.','Yes? Oh. You haven’t got an animal. Have you? Are you sure?'],
  bellNone:['(The bell dings. Somewhere in the back, eleven dogs reply at once.)','(Ding. A parrot answers: “WITH YOU IN A MOMENT.”)'],
};
SRV.VT.menu=c=>VL.menu(c.name||'Sea Dog Vets','For pets. Mostly.',()=>[
  VL.buy('Have the vet look at you',25,'“A mammal’s a mammal.” · +35 health',()=>{ PL.hp=min(100,PL.hp+35); UI.say('Vet',pick(['Good teeth, healthy coat. You’ll live. I’d keep you off chocolate.','Sit. Stay. Good. You’re fine. That’ll be twenty-five dollars.','Nothing a short walk and a biscuit won’t fix.'],R),4200); return '+35 health'; }),
  VL.buy('Tetanus jab',15,'“Technically this is for horses” · +15 health',()=>{ PL.hp=min(100,PL.hp+15); return '+15 health. Your arm aches like a horse’s'; }),
  VL.buy('Flea treatment',8,'A drop on the back of the neck',()=>'You smell faintly of lavender and regret'),
  VL.info('Microchip','“You don’t need one. You know where you live.”')]);
SRV.VT.shop=c=>VL.menu('Reception','Treats, toys and things to stop scratching.',[...VL.goods([['Dog biscuits',3,'Bone-shaped, beef-ish'],['Cat treats',2,'The cat will want more'],['Squeaky toy',4,'A rubber gull. It squeaks like a real one'],['Collar with a bell',5,'For the cat. Or for you']]),VL.info('Book an appointment','“Bring the pet next time. It helps.”')]);
// a consulting room: the table in the middle, cabinets with a sink, the X-ray viewer; the vet, the nurse, an owner and an animal
SRV.VT.consult=(c,room,o={})=>{ const r=c.R(room),w=r.x1-r.x0,d=r.z1-r.z0,S=SRV.VT,sides=['back','left','right','front'].filter(s=>!SRV.outer(c,room,s)).sort((a,b)=>((b==='back'||b==='front'?w:d)-(a==='back'||a==='front'?w:d)));
  const cab=VL.wall(c,'srv_dentcab',room,sides.length?sides:['back','left','right'],{w:clamp((w>=d?w:d)-1.8,1.2,2.2),vet:true},[.5,.3,.7]);
  const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2; let tb=null; for(const yw of w>=d?[PI/2,0]:[0,PI/2]) for(const [a,b] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25],[.4,.3],[-.4,-.3]]){ if(!tb) tb=c.tryPut('srv_vettable',cx+a,cz+b,yw,{keep:true}); }
  SRV.hangLook(c,'srv_xray',room,sides.flatMap(s=>[[s,.25],[s,.75],[s,.5]]),1.35,{w:.8,h:.5,off:!o.open},'Look at the X-rays',['An X-ray of a dog. In its stomach, very clearly: a rubber duck.','A cat’s skeleton, curled up even in the X-ray.','An X-ray of a whole sock, inside a whole spaniel. The spaniel looks proud.']);
  SRV.hangLook(c,'srv_poster',room,['back','left','right','front'].flatMap(s=>[[s,.8],[s,.2],[s,.5]]),1.3,{kind:'pet',col:0xf4efe2,ink:0x3a6a4a},'Read the poster',S.poster);
  let vet=null; if(tb){ const ang=c.ri(0,3),A=[0xb08a5a,0x2a2624,0xe8e2d8,0x6a4a32][ang],busy=o.open&&c.chance(.4+.55*c.busy);
    if(busy){ c.put('srv_dog',tb.x,tb.z,tb.yaw+PI/2,{nocc:true,y:.87,s:.75+.2*c.rr(0,1),col:A,pose:c.chance(.5)?'stand':'sit',ear:c.chance(.5)}); }
    if(o.open){ for(const s of [1,-1]){ const [x,z]=c.at(tb,s*.72,0); if(c.canStand(x,z,.25)){ vet=c.npc(SRV.p(c,o.n,'doctor',{role:'Vet',x,z,yaw:tb.yaw-s*PI/2,pose:'work',lines:S.vet,menu:o.menu,verb:'Talk to'})); 
          if(busy){ const [ox,oz]=c.at(tb,-s*.75,.2); if(c.canStand(ox,oz,.25)) c.npc(SRV.p(c,o.n+1,'civvy',{role:'Owner',x:ox,z:oz,yaw:tb.yaw+s*PI/2,poseFn:SRV.arms,lines:S.owner})); const [nx,nz]=c.at(tb,-s*.6,-.72); if(c.chance(.6)&&c.canStand(nx,nz,.25)) c.npc(SRV.p(c,o.n+2,'scrubs',{role:'Vet nurse',x:nx,z:nz,yaw:tb.yaw,pose:'work',lines:S.nurse})); }
          break; } } } else VL.lookAt(c,tb,'Look at the examination table',SRV.rotL(c,'Look at the examination table',['A steel table with a rubber mat. Every dog on the island has stood here, shaking.','The table is scrubbed spotless. A single tuft of ginger fur clings on, defiant.']),{d:.4}); }
  return {tb,vet,cab}; };
// the kennels: banks of cages along the walls, a nurse
SRV.VT.kennels=(c,room,o={})=>{ const r=c.R(room),w=r.x1-r.x0,d=r.z1-r.z0,S=SRV.VT,banks=[];
  for(const sd of ['back','left','right','front']){ if(banks.length>=(o.max||3)) break; const L=sd==='back'||sd==='front'?w:d; const n=clamp(floor((L-.5)/.7),1,4); for(const k of [n,n-1,n-2]) { if(k<1) break; const it=SRV.first([.5,.3,.7],t=>c.fit('srv_kennel',room,sd,t,{n:k,fill:.65})); if(it){ banks.push(it); break; } } }
  const b0=banks[0],wide=b0&&b0.o.n>=2; let nur=null;
  if(o.who){ const p=b0?SRV.before(c,b0,.42,wide?[.45,.3]:[0]):null,q=p||VL.spot(c,room); if(q) nur=c.npc(SRV.p(c,o.n,'scrubs',{role:o.who,x:q[0],z:q[1],yaw:p?b0.yaw+PI:c.rr(-PI,PI),pose:p?'work':'stand',lines:o.lines})); }
  if(b0){ if(nur&&!wide&&banks[1]) VL.lookAt(c,banks[1],'Look in the kennels',S.kennel,{d:.45}); else SRV.over(c,b0,wide?-.45:0,'Look in the kennels',S.kennel); }
  VL.corners(c,'trolley',room,{kind:'clean'},['fl','fr','bl','br']);
  return banks; };

VEN.vet={name:'Vet',door:'the vet’s',ex:.84,hours:VL.open(8,19),busy:h=>h<8||h>=19?.1:.45+.55*max(exp(-((h-10)**2)/3),exp(-((h-17.3)**2)/2.5)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=19&&h<21||h>=7&&h<8),S=SRV.VT,{W,D,H}=c,on=open||staff;
  const wall=SRV.sp(c,['mint','cream','sky','clinic'],1),fl=SRV.sp(c,['lino','bigtile','lino'],2),rl=k=>({kind:'panel',col:'neutral',k,n:[1,1]});
  const con=(d,mn,x={})=>({name:'consulting room',kind:'consult',d,min:mn,grow:true,...x,o:{floor:'lino',wall:'white',light:rl(on?1.5:.2)}});
  const ken=(d,mn,x={})=>({name:'kennels',kind:'kennel',d,min:mn,grow:true,...x,o:{floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:.95,n:[1,1]}}});
  const staffR={name:'staff room',kind:'staff',d:2.3,min:1.9,opt:true,wc:true,o:{floor:'lino',wall:'cream',light:{kind:'tube',col:'cool',k:on?1.1:.1,n:[1,1]}}};
  const cols=W>=7.4?[[con(3.8,3.0),con(3.4,3.0,{opt:true})],[ken(3.6,2.6),staffR]]:null; if(cols&&SRV.sp(c,[0,1],7)) cols.reverse();
  const P=SRV.clinic(c,{wcK:on?1.0:.15,df:clamp(D*.36,3.4,5.2),front:{floor:fl,wall,light:{kind:'panel',col:'neutral',k:SRV.k(open,staff,1.4),n:SRV.lg(W,5)}},hall:{light:{kind:'panel',col:'neutral',k:on?1.1:.25,n:[1,2]}},
    cols,rooms:W>=5?[con(3.6,3.0),ken(3.2,2.4),staffR]:[con(3.4,2.9),ken(3.0,2.2)]});
  const F=c.R(P.F),fw=F.x1-F.x0,fd=F.z1-F.z0,hallX=P.hall!==null?(c.R(P.hall).x0+c.R(P.hall).x1)/2:(P.cs==='left'?F.x0+.75:F.x1-.75);
  // reception at the back of the waiting room, away from the way through
  const ds=hallX<c.cx?'right':'left',oth=ds==='left'?'right':'left',room=ds==='right'?F.x1-hallX-.8:hallX-F.x0-.8,dw2=min(fd<4.6?1.7:2.2,room); let desk=null;
  if(dw2>=1.1){ const xc=ds==='right'?F.x1-.12-dw2/2:F.x0+.12+dw2/2; for(const dz of [.95,1.1,.85]){ desk=c.tryPut('reception',xc,F.z0+WALL_T/2+dz+.4,0,{keep:true,w:dw2,d:.8,col:SRV.sp(c,[FM.pale,FM.oak,FM.white],3),top:FM.white,band:SRV.sp(c,[0x3a6a4a,0x2f6f9a,0xc9a24a],4)}); if(desk) break; } }
  if(!desk) desk=SRV.first([.15,.3,.5],t=>c.fit('desk',P.F,ds,ds==='left'?1-t:t,{w:1.2,d:.6,pc:1,phone:1,papers:1,col:FM.white}));
  let rec=null; if(desk&&on){ rec=desk.kind==='reception'?SRV.behind(c,desk,SRV.p(c,1,'scrubs',{role:'Receptionist',lines:open?S.recep:S.night,menu:open?S.shop(c):null,verb:'Talk to',dx:(ds==='right'?.25:-.25)})):VL.sitAt(c,c.items.find(q=>q.kind==='officechair'),SRV.p(c,1,'scrubs',{role:'Receptionist',lines:open?S.recep:S.night})); }
  if(desk&&desk.kind==='reception'&&!rec){ const [x,z]=c.at(desk,(ds==='right'?.25:-.25),-(.4+.42)); if(c.canStand(x,z,.24)) VL.look(c,x,z,'Look at the appointment book',['“Biscuit — marble.” “Muffin — bit the vet again.” “Mrs. Kettle’s parrot — swearing.”','Tomorrow: nine dogs, four cats, a rabbit, and something called “Gerald (?)”.'],{it:desk,r:1.0}); }
  if(desk){ const at=desk.kind==='reception'?c.at(desk,(ds==='right'?-1:1)*(desk.o.w/2-.3),.4+.5):VL.front(c,desk,.5); c.use(at[0],at[1],{label:'Ring the bell',it:desk,r:1.0,act(){ sfx.click(); UI.say(rec?'Receptionist':'',pick(rec?S.bell:S.bellNone,R),3000); }}); }
  if(desk&&desk.kind==='reception') VL.above(c,desk,'sign',min(2.3,H-.45),{w:min(1.4,dw2-.2),h:.3,col:0x3a6a4a,ink:0xf4f4f0});
  // benches for owners, the scale, the parrot, the pet food, the notices
  const benches=[],bcol=SRV.sp(c,[FM.oak,FM.pale,FM.teak],5);
  for(const [sd,ts] of [[oth,[.55,.4,.7,.3]],[ds,[.75,.85]],['front',[.22,.78,.3,.7]],['back',ds==='right'?[.2,.3]:[.8,.7]]]){ if(benches.length>=(fw>=6?3:2)) break; let got=null; for(const bw of [1.8,1.4,1.1]){ for(const t of ts){ got=c.fit('bench',P.F,sd,sd==='left'?1-t:t,{w:bw,back:sd!=='front',col:bcol}); if(got&&!c.canWalk(hallX,F.z0+.5,.22)){ c.drop(got); got=null; } if(got) break; } if(got) break; } if(got) benches.push(got); }
  const nd=ds==='left'?['bl','lb']:['br','rb'];
  const shelf=SRV.first([[oth,.15],[ds,.85],[oth,.85],['back',.5]],([sd,t])=>c.fit('shelf',P.F,sd,sd==='left'?1-t:t,{w:1.0,d:.35,h:1.5,goods:'cans',n:4})); if(shelf) SRV.lkAt(c,shelf,'Look at the pet food',['Tins of food with happy dogs on them. The dogs on the tins have never been to the vet.','Cat food in flavours like “Ocean Feast” and “Gourmet Duck”. You have eaten worse.'],{d:.4,menu:open&&S.shop(c)});
  // nothing of the waiting room's goes behind the desk, where the receptionist stands
  const bz=desk&&desk.kind==='reception'?{x0:desk.x-desk.o.w/2-.45,x1:desk.x+desk.o.w/2+.45,z0:F.z0-1,z1:desk.z+.1}:null,nb=it=>{ if(it&&bz&&SRV.hits(SRV.aabb(it),bz)){ c.drop(it); return null; } return it; };
  const scale=SRV.first([[ds,.62],[ds,.75],[oth,.2],['back',ds==='right'?.15:.85],[oth,.5],['front',ds==='right'?.7:.3]],([sd,t])=>nb(c.fit('srv_scale',P.F,sd,sd==='left'?1-t:t,{})))||nb(VL.wall(c,'srv_scale',P.F,[oth,'front',ds,'back'],{},[.5,.3,.7,.15,.85,.08,.92]))||SRV.first([1,2,3,4],()=>nb(SRV.free(c,'srv_scale',P.F,{}))); if(scale) VL.lookAt(c,scale,'Stand on the dog scale',S.scale,{d:.25,r:1.0});
  const pt=it=>{ it=nb(SRV.clr(c,it,.4)); if(it){ const [qx,qz]=VL.front(c,it,.4); if(SRV.seatNear(c,qx,qz,.95)){ c.drop(it); return null; } } return it; },parrot=SRV.first(['fl','fr','lf','rf','bl','br'].filter(k=>!nd.includes(k)),w=>pt(VL.corner(c,'srv_parrot',P.F,w,{keep:true})))||SRV.first([oth,'back',ds,'front'].flatMap(sd=>[.1,.9,.2,.8,.5,.35,.65].map(t=>[sd,t])),([sd,t])=>pt(c.fit('srv_parrot',P.F,sd,t,{keep:true})))||SRV.first([1,2,3],()=>pt(SRV.free(c,'srv_parrot',P.F,{}))); if(parrot) VL.lookAt(c,parrot,'Talk to the parrot',S.parrot,{d:.4,r:1.1});
  VL.corners(c,'plant',P.F,{},['fr','fl','br','bl'].filter(k=>!nd.includes(k)));
  SRV.hangLook(c,'noticeboard',P.F,[[oth,.5],[ds,.35],['back',.5],[oth,.3],[ds,.6]],1.35,{w:.9},'Read the lost-pet notices',S.notes);
  SRV.hangLook(c,'srv_poster',P.F,[[ds,.2],[oth,.8],['back',.35],['back',.65],[oth,.2]],1.3,{kind:'pet',col:0xf4efe2,ink:0x3a6a4a},'Read the poster',S.poster);
  // the rooms behind
  const kinds=P.two?cols.map(L=>L.map(q=>q.kind)):[W>=5?['consult','kennel','staff']:['consult','kennel']];
  P.cols.forEach((L,ci)=>L.forEach((id,i)=>{ if(id===null) return; const kind=kinds[ci][i];
    if(kind==='consult') S.consult(c,id,{open,n:10+ci*12+i*5,menu:S.menu(c)});
    else if(kind==='kennel') S.kennels(c,id,{n:40+ci,who:open?(c.chance(.7)?'Vet nurse':null):'Night nurse',lines:open?S.nurse:S.night});
    else if(kind==='staff'){ const R2=c.R(id); SRV.staffKit(c,id,{table:R2.z1-R2.z0>=2.5&&R2.x1-R2.x0>=2.8}); VL.wall(c,'lockers',id,['left','right','back','front'],{n:3,col:0xc9d6dc},[.5,.3,.7]); } }));
  for(const w of P.wcs) SRV.wc(c,w,SRV.wcl('vet'));
  // owners and their animals
  if(open){ const AC=[0xb08a5a,0x2a2624,0xe8e2d8,0x6a4a32,0x8a8a88,0xc9a26a],pets=[]; let k=0;
    // (a pet never boxes in a seat, taken or not: there must still be floor to stand on in front of every one)
    const reach=(b,i)=>{ const s=b.seats[i]; for(const f of [.75,.95,1.15]) for(const l of [0,.2,-.2,.35,-.35]){ const [x,z]=c.at(b,s[0]+l,f); if(c.canWalk(x,z,.24)) return true; } return false; },all=benches.flatMap(b=>b.seats.map((q,i)=>[b,i])),fine=it=>{ if(it&&!all.every(([b,i])=>reach(b,i))){ c.drop(it); return null; } return it; };
    for(const b of benches) for(let i=0;i<b.seats.length;i++){ if(!c.chance(.25+.55*c.busy)) continue; const pet=c.chance(.78)?(c.chance(.33)?'cat':'dog'):null,cat=pet==='cat',kid=!pet&&c.chance(.3);
      const who=SRV.sitAs(c,b,i,SRV.p(c,30+k*3,kid?'kid':c.chance(.25)?'old':'civvy',{role:kid?'Kid':'Owner',lines:kid?S.kid:cat?S.catOwner:S.owner}),cat?SRV.lap:c.chance(.5)?SRV.read:SRV.lap); k++;
      if(!who||!pet) continue; const s=b.seats[i],lie=!cat&&c.chance(.55),[px,pz]=c.at(b,s[0]+(cat||lie?0:.3),cat?.8:lie?.88:.58);
      const pc=c.pick([0x8fb3c9,0xc9a0b8,0xa8c99a]),kc=c.pick([0xd98a3a,0x3a3430,0xe8e2d8,0x8a8a88]),dc=c.pick(AC),ds_=.7+.45*c.rr(0,1),ear=c.chance(.5),dy=b.yaw+PI/2*(c.chance(.5)?1:-1),sy=c.rr(-.4,.4);
      let it=fine(cat?c.tryPut('srv_carrier',px,pz,b.yaw+sy*.75,{keep:true,col:pc,cat:kc}):c.tryPut('srv_dog',px,pz,lie?dy:b.yaw+sy,{keep:true,s:ds_,col:dc,pose:lie?'lie':'sit',ear}));
      // failing that, at their feet to one side
      for(const e of [.36,-.36]){ if(it) break; const [qx,qz]=c.at(b,s[0]+e,cat?.55:.58); it=fine(cat?c.tryPut('srv_carrier',qx,qz,b.yaw+PI/2,{keep:true,col:pc,cat:kc}):c.tryPut('srv_dog',qx,qz,b.yaw+sy,{keep:true,s:ds_,col:dc,pose:'sit',ear})); }
      if(it) pets.push(it); }
    // a dog on a lead with its owner, standing at the desk
    if(desk&&c.chance(.6)){ const p=SRV.before(c,desk,.55,[.5,-.5,.2,-.2],(x,z)=>SRV.clear(c,x,z,.7)); if(p){ c.npc(SRV.p(c,60,'civvy',{role:'Owner',x:p[0],z:p[1],yaw:atan2(desk.x-p[0],desk.z-p[1]),lines:S.owner})); const q=[p[0]+.45,p[1]+.1]; const dg=fine(c.tryPut('srv_dog',q[0],q[1],c.rr(-PI,PI),{keep:true,s:.9,col:c.pick(AC),pose:'sit',ear:true})); if(dg) pets.push(dg); } }
    // you can pat one of the dogs and peer at one of the cats, wherever that steals nobody's attention
    let pd=false,pc=false; for(const it of pets){ const dog=it.kind==='srv_dog'; if(dog?pd:pc) continue; const u=dog?SRV.lookFree(c,it,'Pat the dog',[],{d:.3,r:.95,gap:1.0,act(){ sfx.click(); const hp=VL.freeHeal(3); UI.say('',pick(S.dog,R),3400); if(hp) UI.toast(`+${hp} health`); }}):SRV.lookFree(c,it,'Look at the cat',['Two furious eyes glare at you through the grille. You apologise, for some reason.','The cat in the carrier makes a sound like a kettle that has been insulted.'],{d:.3,r:.95,gap:1.0}); if(u){ if(dog) pd=true; else pc=true; } } }
  else if(!on){ const q=[hallX,F.z0+.55]; if(c.canWalk(q[0],q[1],.22)&&SRV.clear(c,q[0],q[1],.8)) VL.look(c,q[0],q[1],'Listen at the back',S.shut,{r:1.0}); else VL.look(c,(F.x0+F.x1)/2,F.z0+.9,'Listen at the back',S.shut,{r:1.0}); }
  VL.seats(c,benches,1);
}};

// ================================================================ spa: Sulfur Spa, Pumice Baths. Reception, the steaming pool hall, steam room, treatment rooms
// the sulphur pool: a raised tiled tub of hot water with a stone rim; bathers sit on the ledge inside
FURN.srv_pool={w:3,d:2.2,h:.56,col:o=>[[0,0,(o.w||3)/2,(o.d||2.2)/2,.56]],
  seats:o=>{ const w=o.w||3,d=o.d||2.2,n=max(1,floor((w-.4)/.8)),S=[]; for(const s of [1,-1]) for(let i=0;i<n;i++) S.push([n===1?0:-(w-1.0)/2+i*(w-1.0)/(n-1),s*(d/2-.34),s>0?PI:0,.2]); return S; },
  build(m,o){ const w=o.w||3,d=o.d||2.2,hw=w/2,hd=d/2,T=fc(o.tile||0x8fc4c0,'FLOOR',{p:3}),Cp=fc(o.cope||0xd8d2c4,'FLOOR',{p:2,a:.2}),y=.42,e=.15;
    m.box(0,0,0,hw,.5,hd,T,0,15); m.box(0,.5,hd-e/2,hw,.06,e/2,Cp,0,63); m.box(0,.5,-hd+e/2,hw,.06,e/2,Cp,0,63); m.box(hw-e/2,.5,0,e/2,.06,hd-e,Cp,0,63); m.box(-hw+e/2,.5,0,e/2,.06,hd-e,Cp,0,63);
    const I=fc(mulc(T.c,.8),'FLOOR',{p:3}); m.box(0,y-.1,hd-e-.01,hw-e,.18,.01,I,0,63); m.box(0,y-.1,-hd+e+.01,hw-e,.18,.01,I,0,63); m.box(hw-e-.01,y-.1,0,.01,.18,hd-e,I,0,63); m.box(-hw+e+.01,y-.1,0,.01,.18,hd-e,I,0,63);
    m.q([-hw+e,y,hd-e],[hw-e,y,hd-e],[hw-e,y,-hd+e],[-hw+e,y,-hd+e],{c:[.1,.4,.4],m:MAT.POOL});
    const x=hw-.35; m.tube([x,.56,hd],[x,.9,hd-.08],.018,5,FM.chrome); m.tube([x,.9,hd-.08],[x,.9,hd-.3],.018,5,FM.chrome); m.tube([x,.9,hd-.3],[x,.42,hd-.36],.018,5,FM.chrome);
    m.box(x,0,hd+.001,.22,.2,.001,Cp,0,1); }};
// a reclining lounger with a cushion and a rolled towel
FURN.srv_lounger={w:.72,d:1.95,h:.45,lie:true,col:[[0,0,.36,.97,.45]],seats:[[0,-.05,0,.42]],build(m,o){ const F=fc(o.col||0xe8e2d4),C=fc(o.cush||0xf4f1ea),hw=.34;
  for(const a of [-1,1]) for(const b of [-.85,.8]) m.box(a*(hw-.03),0,b,.025,.3,.025,F); m.box(0,.3,.2,hw,.06,.75,F); m.box(0,.36,.25,hw-.02,.06,.7,C,0,63);
  m.q([-hw,.36,-.45],[hw,.36,-.45],[hw,.82,-.92],[-hw,.82,-.92],C); m.q([hw,.33,-.47],[-hw,.33,-.47],[-hw,.79,-.94],[hw,.79,-.94],F); m.tube([-.25,.5,-.62],[.25,.5,-.62],.07,8,fc(o.towel||0xf6f4ee)); }};
// a massage table: padded top with a face cradle and a folded towel
FURN.srv_massage={w:.76,d:1.98,h:.8,lie:true,col:[[0,0,.38,.99,.8]],seats:[[0,-.1,0,.8]],build(m,o){ const L=fc(o.col||0x8a6a4a),P=fc(o.pad||0xe9dcc2),T=fc(0xf6f4ee);
  for(const a of [-1,1]) for(const b of [-.7,.6]) m.box(a*.3,0,b,.03,.66,.03,L); m.box(0,.3,0,.3,.03,.7,L,0,63); m.box(0,.66,-.12,.37,.1,.84,P,0,63); m.box(0,.62,.83,.15,.12,.12,P,0,63); m.cyl(0,.74,.83,.08,.08,.005,10,fc(0x3a3430),false);
  m.box(0,.76,-.25,.38,.015,.3,T,0,63); m.box(0,.7,.55,.04,.002,.12,T,0,1); }};
// a rail of white robes with rolled towels on the shelf beneath
FURN.srv_robes={w:1.4,d:.5,h:1.85,front:.5,build(m,o,it,c){ const w=o.w||1.4,hw=w/2,F=FM.chrome,r=rg(c),Rb=[0xf6f4ee,0xefe9dc,0xf6f4ee,0xe8eef0]; for(const s of [-1,1]){ m.tube([s*(hw-.03),0,0],[s*(hw-.03),1.78,0],.018,6,F); m.box(s*(hw-.03),0,0,.03,.02,.22,F); }
  m.tube([-hw+.03,1.76,0],[hw-.03,1.76,0],.016,6,F); m.box(0,.34,0,hw-.06,.025,.22,fc(0xb9a27a),0,63);
  const n=max(2,floor((w-.3)/.22)); for(let i=0;i<n;i++){ const x=-hw+.22+i*(w-.44)/(n-1),C=fc(Rb[floor(r()*Rb.length)]); m.box(x,.62,0,.2,1.08,.07,C,r()*.25-.12,63); m.box(x,1.0,.07,.2,.035,.004,fc(mulc(C.c,.85)),0,1); m.tube([x,1.7,0],[x,1.76,0],.006,3,F); }
  const T=[0xf6f4ee,0xa9bfa8,0xd8c8a6,0xf6f4ee],k=floor((w-.3)/.17); for(let i=0;i<k;i++) m.tube([-hw+.2+i*.17,.44,-.18],[-hw+.2+i*.17,.44,.18],.075,8,fc(T[floor(r()*T.length)])); }};
// a built-in tiled bench with a wooden slat top, for the steam room
FURN.srv_tilebench={w:1.8,d:.5,h:.46,seats:o=>SEATS(max(1,floor((o.w||1.8)/.62)),o.w||1.8,0,.46),build(m,o){ const w=o.w||1.8,hw=w/2,T=fc(o.tile||0x8fc4c0,'FLOOR',{p:3}),W=fc(0xb08a5a,'PLANK');
  m.box(0,0,0,hw,.4,.25,T,0,63); for(let i=0;i<4;i++) m.box(0,.4,-.19+i*.125,hw-.02,.05,.05,W,0,63); }};
// three candles on a stone dish
FURN.srv_candles={w:.3,d:.2,h:.18,col:false,light:o=>o.off?[]:[[0,0,.25,.35,'warm',1.4]],build(m,o){ m.cyl(0,0,0,.14,.14,.02,12,fc(0x8a857c,'FLOOR',{p:2})); for(const [x,z,h] of [[-.07,.02,.12],[.03,-.04,.08],[.08,.05,.1]]){ m.cyl(x,.02,z,.025,.025,h,8,fc(0xf2ecd8)); if(o.off) m.box(x,.02+h,z,.003,.012,.003,FM.black,0,63); else m.box(x,.02+h,z,.006,.025,.006,{c:[1,.8,.35],m:MAT.GLOW,p:12},0,63); } }};   // o.off: snuffed (switched off) for the night

SRV.SP={
  recep:['Welcome to the baths. The smell is sulphur. You stop noticing it after a week.','Robes on the rail, towels on the shelf, phones in the sea.','The water comes straight up from the volcano. We’ve asked it to stay at forty degrees. So far it’s listened.',
    'Please don’t boil eggs in the pool. I can’t believe I have to say it, but I do, every single day.','You look tense. Everybody looks tense when they come in. That’s the business model.'],
  massage:['Lie down. Face down, please. Breathe. Not like that. Like a person.','You carry all your stress in your shoulders. And your neck. And, frankly, your face.','I can feel a knot here the size of a ferry ticket.','This oil is lavender and pumice. Mostly lavender. I hope.'],
  client:['Mmmmh. (A happy, boneless noise.)','Don’t talk to me. I’m not here. I’m a cloud.','If I fall asleep, leave me. Tell my family I was happy.'],
  bather:['The water smells like eggs and feels like heaven. I’ve made my peace with the eggs.','I come every Thursday. My knees are forty years younger. The rest of me is not.','Don’t splash. There’s a man over there who’s been asleep since lunch.',
    'They say the water cures everything. It hasn’t cured my brother-in-law, but he won’t get in.','My skin’s gone all wrinkly. That’s how you know it’s working.'],
  lounger:['Shh. I’m doing nothing, very seriously.','I had a mud wrap. I feel like a very relaxed pie.','Wake me up when the world is nicer.','Third robe today. Nobody’s counting. Except the receptionist. She counts.'],
  steamer:['Can you see me? I can’t see me.','In here you sweat out all your sins. I’ve been in here forty minutes. I had a lot of sins.','Breathe in. That’s eucalyptus. Breathe out. That’s also eucalyptus now.'],
  attendant:['No running, no diving, no eggs.','The pool’s forty degrees. Twenty minutes in, then out and drink some water. Doctor’s orders. Well. Mine.','I fish out three sunglasses and one ferry timetable a day.','If anybody nods off in the water I give them a gentle prod with the net. Gentle.'],
  pool:['The water is milky green and hot as a bath. It smells strongly of boiled eggs, which is how you know it’s working.','Bubbles rise from somewhere deep down, where the island keeps its kettle.','A brass sign on the rim: SPRING WATER, 40°. DO NOT DRINK. DO NOT BOIL EGGS.'],
  steam:['You breathe in hot eucalyptus. Your lungs say thank you. Your sinuses say something ruder.','The steam is so thick the tiles disappear. Somebody coughs politely somewhere in the cloud.','You sit in the steam for a while and think about nothing at all. It’s harder than it sounds.'],
  robes:['A rail of fluffy white robes. Each has a tag: “PROPERTY OF THE BATHS. WE KNOW WHERE YOU LIVE.”','Rolled towels in neat rows like a bakery of very soft bread.'],
  goods:['Sulphur soap, pumice stones, bath salts. All of it smells faintly of eggs.','Mud from the volcano, in a jar, with a ribbon. Thirty-five dollars. For mud.'],
  water:['A jug of water with cucumber in it. You feel two percent healthier just looking at it.','A slice of cucumber bobs in the jug. Somebody has written “HYDRATE” on the label in very calm handwriting.'],
  candleOff:['Three candles on a stone dish, switched off for the night. Battery ones. Even off, the room smells of lavender and, faintly, of eggs.','You find the little switch under one. It flickers into fake life, very convincing for a battery, and you switch it off again before anyone sees.'],
  candle:['Three candles flicker on a stone dish. The room smells of lavender and, faintly, of eggs.','The candles are battery ones. You can tell. You decide not to tell anyone.'],
  board:['MASSAGE · MUD WRAP · SULPHUR SOAK · STEAM. Underneath: “PLEASE WHISPER.”','Somebody has rubbed out “mud wrap” and written “ROLL IN MUD” instead. Nobody has corrected it.'],
  shower:['You rinse off before the pool, as the sign insists. The water arrives warm and leaves smelling faintly of the spring.','A good hot shower. The tiles sweat, the mirror gives up, and for a minute you are nobody in particular.'],
  shut:['The baths are closed. The water isn’t; it never stops steaming.','Closed till morning. The pool steams on in the dark, all by itself.'],
  early:['We open at nine. I’m counting towels. There are never as many as there were.','The steam’s been up since dawn. It keeps better hours than I do.'],
  night:['Night shift. I skim the leaves, check the temperature, and talk to the steam. It doesn’t talk back. Usually.','The spring never switches off. Somebody has to keep an eye on it. That’s me. I’m the somebody.'],
};
SRV.SP.menu=(c,who)=>VL.menu(c.name||'The Baths','Hot springs, warm hands, and a very soft robe.',()=>[
  VL.buy('Massage',35,'Fifty minutes, hot stones · full health',()=>{ PL.hp=100; UI.say(/^Mass/.test(who)?who:'Masseur',pick(['There. Your shoulders have moved back to where they started.','You were so relaxed you snored. It was lovely.','Drink some water. And try to keep this feeling for at least ten minutes.'],R),4200); return 'Full health. You feel like warm butter'; }),
  VL.buy('Mud wrap',25,'Volcanic mud, a sheet, a nap · +40 health',()=>{ PL.hp=min(100,PL.hp+40); return '+40 health. You smell of the earth, in a good way'; }),
  VL.buy('Sulphur soak',12,'Twenty minutes in the hot spring · +25 health',()=>{ PL.hp=min(100,PL.hp+25); return '+25 health. And you smell of eggs'; }),
  VL.buy('Steam room',6,'Eucalyptus and silence · +10 health',()=>{ PL.hp=min(100,PL.hp+10); return '+10 health. Your pores are speechless'; }),
  VL.info('Robe hire','Free with everything. Please give it back.')]);

// a desk with room behind it for whoever works it: tries [x,z,yaw] spots in turn and keeps the first with a free place to stand behind
// (if none has one and need is false, the first that fits at all)
SRV.desk=(c,kind,spots,o={},need=true)=>{ const d=o.d??FURN[kind].d??.6; let first=null;
  for(const [x,z,y] of spots){ const it=c.tryPut(kind,x,z,y,{...o,keep:true}); if(!it) continue;
    if([0,.1,-.06,.2].some(e=>{ const [a,b]=c.at(it,o.dx??0,-(d/2+.42+e)); return c.roomAt(a,b)&&c.canStand(a,b,.24); })) return it;
    c.drop(it); if(!first) first=[x,z,y]; }
  return first&&!need?c.tryPut(kind,first[0],first[1],first[2],{...o,keep:true}):null; };
// spots for a desk in a room: facing the street with its back to the room's back wall, then facing across from a side wall, a gap behind both
SRV.deskSpots=(c,id,w,d,away,gap=.95)=>{ const r=c.R(id),m=.08,out=[],zb=r.z0+m+gap+d/2,s=away==='left'?-1:1,ex=s>0?r.x1:r.x0;
  for(const k of [.12,.45,.8,1.15]) out.push([ex-s*(m+k+w/2),zb,0]);
  const xs=ex-s*(m+gap+d/2); for(const t of [.5,.35,.65,.25,.75]) out.push([xs,lerp(r.z0+m+w/2,r.z1-m-w/2,t),s>0?-PI/2:PI/2]);
  return out; };

VEN.spa={name:'Spa',door:'the baths',ex:.8,hours:VL.open(9,21),busy:h=>h<9||h>=21?.1:.35+.65*max(exp(-((h-11.5)**2)/4),exp(-((h-18.5)**2)/3)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=21&&h<23||h>=7.5&&h<9),on=open||staff,S=SRV.SP,{W,D,H,x0,x1,z0,z1}=c,{lx}=SRV.door(c);
  const wall=SRV.sp(c,['sage','cream','plaster','teal'],1),tile=SRV.sp(c,[0x8fc4c0,0xa9c8b8,0xe6e0d2,0x9fb8c8],2);
  // reception at the street end, the pool hall in the middle, a row of small rooms across the back
  const df=clamp(D*.25,3.0,3.8),db=clamp(D*.27,3.0,3.4),zF=z1-df,zB=z0+db;
  const F=c.room(x0,zF,x1,z1,{name:'reception',floor:SRV.sp(c,['stone','terrazzo','oak'],3),wall,light:{kind:'spot',col:'warm',k:SRV.k(open,staff,1.3),n:SRV.lg(W,df)}});
  const PH=c.room(x0,zB,x1,zF,{name:'pool hall',floor:'wet',wall:SRV.sp(c,[0xd8dcd4,0xe6e0d2,0xc9d8d0],4),light:{kind:'globe',col:'warm',k:on?1.15:.14,n:SRV.lg(W,zF-zB,3.2)}});
  const la=clamp(lx,x0+1.2,x1-1.2); c.link(F,PH,{w:1.3,at:la});
  // (every spa has a changing room; a treatment room wants the most width: a table and a person beside it)
  const wcW=W>=6.8?1.4:0,av=W-wcW,kinds=av>=8.8?['massage','steam','changing','massage']:['massage','steam','changing'],wt={massage:1.2,steam:.85,changing:.95},wsum=kinds.reduce((a,k)=>a+wt[k],0),back=[],ws=kinds.map(k=>av*wt[k]/wsum);
  if(kinds.length===3&&ws[0]<2.05){ const d=2.05-ws[0]; ws[0]=2.05; ws[1]-=d*.47; ws[2]-=d*.53; }
  let x=x0; const wcAt=SRV.sp(c,[0,1],5); if(wcW&&!wcAt){ const id=c.room(x,z0,x+wcW,zB,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:on?1.0:.15,n:[1,1]}}); c.link(id,PH,{door:true,w:.75}); back.push(['wc',id]); x+=wcW; }
  kinds.forEach((k,ki)=>{ const rw=ws[ki],id=c.room(x,z0,x+rw,zB,k==='steam'?{name:'steam room',frost:true,floor:'wet',wall:tile,ceil:0xd8e0dc,light:{kind:'globe',col:'soft',k:on?.75:.1,n:[1,1]}}:k==='massage'?{name:'treatment room',frost:true,floor:'oak',wall:SRV.sp(c,['sage','rose','cream'],6),light:{kind:'pendant',col:'warm',k:on?.8:.1,n:[1,1],shade:0xd8c8a6}}:{name:'changing room',floor:'wet',wall:'white',light:{kind:'panel',col:'neutral',k:on?1.2:.1,n:[1,1]}});
    c.link(id,PH,{door:true,w:.85,at:x+rw/2}); back.push([k,id]); x+=rw; });
  if(wcW&&wcAt){ const id=c.room(x,z0,x1,zB,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:on?1.0:.15,n:[1,1]}}); c.link(id,PH,{door:true,w:.75}); back.push(['wc',id]); }
  // ---- reception: the desk (with room behind it for the receptionist), robes and towels, the products, a bench
  const R0=c.R(F),ds=la<c.cx?'right':'left',oth=ds==='left'?'right':'left',dw=W<5?1.3:1.7;
  const dopt={w:dw,d:.75,col:SRV.sp(c,[FM.teak,FM.oak,FM.walnut],7),top:FM.marble,band:tile},desk=SRV.desk(c,'reception',SRV.deskSpots(c,F,dw,.75,ds),dopt,on)||SRV.desk(c,'reception',SRV.deskSpots(c,F,1.1,.75,ds),{...dopt,w:1.1},false);
  let rec=null; if(desk&&on) rec=SRV.behind(c,desk,SRV.p(c,1,'spa',{role:'Receptionist',lines:open?S.recep:h>=7&&h<9?S.early:S.night,menu:open?S.menu(c,'Receptionist'):null,verb:'Talk to'}));
  if(desk&&!rec){ const [bx,bz]=c.at(desk,0,.75/2+.45); VL.look(c,bx,bz,'Ring the bell',['(A soft chime. Somewhere a fountain gurgles in reply.)'],{it:desk,r:1.0,sfx:'click'}); }
  const robes=SRV.first([[oth,.5],[oth,.3],[oth,.7],['back',ds==='left'?.8:.2],['back',.5],[ds,.5],['front',.2],['front',.8]],([sd,t])=>c.fit('srv_robes',F,sd,t,{w:1.4})||c.fit('srv_robes',F,sd,t,{w:1.0})); if(robes) VL.lookAt(c,robes,'Look at the robes',S.robes,{d:.4});
  const prod=SRV.first([[oth,.2],[oth,.8],['back',.5],['back',ds==='left'?.15:.85],[ds,.8],['front',.5]],([sd,t])=>c.fit('shelf',F,sd,t,{w:1.0,d:.35,h:1.5,goods:'jars',n:4,col:FM.teak})||c.fit('shelf',F,sd,t,{w:.7,d:.3,h:1.4,goods:'jars',n:3,col:FM.teak})); if(prod) SRV.lkAt(c,prod,'Look at the bath products',S.goods,{d:.4,menu:open&&VL.menu('Bath products','From the spring, more or less.',VL.goods([['Sulphur soap',4,'It smells exactly how you think'],['Pumice stone',3,'From the beach. Polished. Probably'],['Jar of volcano mud',35,'For mud'],['Bath salts',6,'Pink, for some reason']]))});
  const wb=SRV.first([['front',.25],['front',.75],[oth,.5],['back',.5]],([sd,t])=>c.fit('bench',F,sd,t,{w:1.4,back:sd!=='front',col:FM.teak}));
  VL.corners(c,'bigplant',F,{},['fl','fr','bl','br']); SRV.hangLook(c,'board',F,[['back',.5],['back',.3],['back',.7],[oth,.5]],1.4,{w:.9,h:.6,kind:'black'},'Read the price board',S.board);
  // ---- the pool hall. Loungers first (heads to both side walls in a wide hall, else end to end down one side), then the biggest pool the rest of the floor takes
  const P0=c.R(PH),pw=P0.x1-P0.x0,wide=pw>=8.4,ls=SRV.sp(c,['left','right'],11),lo={col:0xe8e2d4,cush:SRV.sp(c,[0xf4f1ea,0xa9bfa8,0xd8c8a6],8)},loungers=[];
  if(wide){ const n=min(3,floor((P0.z1-P0.z0-.5)/1.0)); for(const sd of ['left','right']) for(let i=0;i<n;i++){ const it=c.fit('srv_lounger',PH,sd,(i+.5)/n,lo); if(it) loungers.push(it); } }
  else { const xl=ls==='left'?P0.x0+.44:P0.x1-.44; for(let z=P0.z0+1.0;z<=P0.z1-.98&&loungers.length<3;z+=.1){ const it=c.tryPut('srv_lounger',xl,z,0,{...lo,keep:true}); if(it){ loungers.push(it); z+=1.95; } } }
  let pool=null; for(const mine of [true,false]){ if(pool) break; if(!mine) for(const it of loungers.splice(0)) c.drop(it);
    const lb=!loungers.length?[P0.x0,P0.x1]:wide?[P0.x0+2.05,P0.x1-2.05]:ls==='left'?[P0.x0+.86,P0.x1]:[P0.x0,P0.x1-.86],ax0=lb[0]+.9,ax1=lb[1]-.9,az0=P0.z0+.95,az1=P0.z1-.88;
    for(const k of [0,.3,.6,.9]){ const sx=min(ax1-ax0-k,5.0),sz=min(az1-az0-k,5.0),w=min(5.0,max(sx,sz)),d=min(3.0,sx,sz); if(d<1.5||w<1.8) break; pool=c.tryPut('srv_pool',(ax0+ax1)/2,(az0+az1)/2,sx>=sz?0:PI/2,{w,d,tile,keep:true}); if(pool) break; } }
  const pbench=[]; if(!loungers.length) for(const sd of ['left','right']) for(const t of [.5,.25,.75]){ const it=c.fit('bench',PH,sd,t,{w:1.6,back:true,col:FM.teak}); if(it&&(!pool||!SRV.hits(SRV.aabb(it),SRV.aabb(pool,.8)))){ pbench.push(it); break; } if(it) c.drop(it); }
  const jug=VL.corners(c,'watercooler',PH,{keep:true},['fl','fr','lf','rf','bl','br']); if(jug) VL.on(c,jug,'Have a cup of cucumber water',{r:1.1,act(){ sfx.click(); const hp=VL.freeHeal(3); if(hp) UI.toast(`+${hp} health`); UI.say('',pick(S.water,R),3200); }});
  VL.corners(c,'bigplant',PH,{},['fl','fr','bl','br','lb','rb']);
  if(pool){ const [px,pz]=c.at(pool,pool.o.w/2-.35,pool.o.d/2+.45); if(c.canStand(px,pz,.22)) VL.look(c,px,pz,'Feel the water',S.pool,{it:pool,r:1.1}); else VL.lookAt(c,pool,'Feel the water',S.pool,{d:.4});
    // the hot spring steams day and night
    const q=pool,ww=q.o.w/2-.3,dd=q.o.d/2-.3; let next=0; c.animate(t=>{ if(t<next) return; next=t+.32; const [lx2,lz2]=c.at(q,(R()*2-1)*ww,(R()*2-1)*dd),[X,Y,Z]=c.wp(lx2,lz2,.5); fx.puff(X,Y,Z,.42,.96,.13,3.2,.16,0,0); }); }
  // ---- the rooms at the back
  let mi=0;
  for(const [k,id] of back){ const r=c.R(id),rwid=r.x1-r.x0,rdep=r.z1-r.z0,cx=(r.x0+r.x1)/2,L0=r.z0+.06;
    if(k==='wc') SRV.wc(c,id,SRV.wcl('spa'));
    else if(k==='massage'){ // the table head to the back wall with the therapist beside it; else across the room with the therapist between it and the wall
      const pad=SRV.sp(c,[0xe9dcc2,0xf4f1ea,0xc9b48a],9),tries=[]; let tb=null,spot=null,firstT=null;
      for(const g of [.05,.25]) for(const dx of [0,.2,-.2,.4,-.4]) tries.push([cx+dx,L0+.99+g,PI]); for(const g of [.72,.5,.95]) for(const dx of [0,.12,-.12]) tries.push([cx+dx,L0+.38+g,PI/2]);
      for(const [tx,tz,ty] of tries){ const it=c.tryPut('srv_massage',tx,tz,ty,{keep:true,pad}); if(!it) continue; if(!firstT) firstT=[tx,tz,ty];
        spot=SRV.first([[.72,-.15],[-.72,-.15],[.72,.2],[-.72,.2],[.8,0],[-.8,0]],([a,b])=>{ const [p,q]=c.at(it,a,b); return c.roomAt(p,q)===r&&c.canStand(p,q,.22)?[p,q]:null; });
        if(spot){ tb=it; break; } c.drop(it); }
      if(!tb&&firstT) tb=c.tryPut('srv_massage',firstT[0],firstT[1],firstT[2],{keep:true,pad});
      let busy=false; if(tb){ busy=open&&!!spot&&c.chance(.35+.6*c.busy); if(busy) c.sit(tb,0,SRV.p(c,20+mi*4,'robe',{role:'Guest',lines:S.client}));
        if(open&&spot){ const nm=mi%2?'Masseuse':'Masseur'; c.npc(SRV.p(c,21+mi*4,'spa',{role:nm,x:spot[0],z:spot[1],yaw:atan2(tb.x-spot[0],tb.z-spot[1]),pose:busy?'work':'stand',poseFn:busy?null:SRV.arms,lines:S.massage,menu:S.menu(c,nm),verb:'Talk to'})); } }
      const ms=tb&&spot&&spot[0]>tb.x?1:-1,cab=SRV.first(ms>0?['bl','br','lf','rf']:['br','bl','rf','lf'],w=>{ const it=VL.corner(c,'cabinet',id,w,{w:.6,d:.4,h:.8,col:FM.teak}); if(!it) return null; const [fx_,fz_]=VL.front(c,it,.4); if(c.canWalk(fx_,fz_,.22)) return it; c.drop(it); return null; });   // (a back corner, away from the therapist)
      if(cab){ SRV.on(c,cab,'srv_candles',0,0,{off:!open}); VL.lookAt(c,cab,'Look at the candles',open?S.candle:S.candleOff,{d:.4}); }
      if(tb&&!busy&&!(open&&spot)) VL.seats(c,tb,1,'Lie on the table');   // (with the therapist beside it, you ask them instead)
      mi++; }
    else if(k==='steam'){ const bs=[],nar=rwid<1.5; let sides=0; for(const sd of ['back','left','right']){ if(sd!=='back'&&(nar&&bs.length||sides&&rwid<2.05)) continue; const L=sd==='back'?rwid:rdep; for(const bw of [min(L-.2,2.4),min(L-.6,1.8),1.2,L-.17]){ if(bw<(nar?.9:1.1)) continue; const it=c.fit('srv_tilebench',id,sd,.5,{w:bw,tile}); if(it){ bs.push(it); if(sd!=='back') sides++; break; } } }   // (a narrow one has just the bench across the back, or one down a side; benches down both sides only with .9 m to walk between)
      let next=0; c.animate(t=>{ if(t<next) return; next=t+.22; const [X,Y,Z]=c.wp(r.x0+.3+R()*(rwid-.6),r.z0+.3+R()*(rdep-.6),.2+R()*1.2); fx.puff(X,Y,Z,.55,.97,.16,3.5,.12,0,0); });
      VL.look(c,cx,r.z1-.6,'Breathe in the steam',[],{r:1.0,act(){ sfx.click(); const hp=VL.freeHeal(4); UI.say('',pick(S.steam,R),3600); if(hp) UI.toast(`+${hp} health`); }});
      if(open) for(const b of bs) for(let i=0;i<b.seats.length;i++) if(c.chance(.2+.45*c.busy)) SRV.sitAs(c,b,i,SRV.p(c,60+i+bs.indexOf(b)*4,'robe',{role:'Guest',lines:S.steamer}),SRV.lap);
      VL.seats(c,bs,1); }
    else { // the changing room: a shower in a back corner first (its tiled sides to the walls), then the lockers, a bench, the mirror
      const SY={bl:0,br:-PI/2},SP={bl:[r.x0+.56,r.z0+.56],br:[r.x1-.56,r.z0+.56]}; let sh=null;
      for(const q of SRV.sp(c,[['bl','br'],['br','bl']],12)){ const it=c.tryPut('shower',SP[q][0],SP[q][1],SY[q],{keep:true}); if(!it) continue; const u=c.at(it,.12,.9); if(c.roomAt(u[0],u[1])&&c.canWalk(u[0],u[1],.22)){ sh=it; break; } c.drop(it); }
      if(sh){ c.put('srv_wet',sh.x,sh.z,0,{}); SRV.lk(c,...c.at(sh,.12,.9),'Rinse off in the shower',S.shower,{it:sh,sfx:'splash',r:1.0}); }
      const lk=[],lcol=SRV.sp(c,[0x5d7a7a,0x8fa9a0,0xb9a27a],10); for(const sd of ['back','left','right']){ const it=SRV.first([.5,.3,.7,.85,.15],t=>c.fit('lockers',id,sd,t,{n:rwid>=2.6||sd!=='back'?4:3,col:lcol})||c.fit('lockers',id,sd,t,{n:2,col:lcol})); if(it) lk.push(it); }
      if(lk[0]) VL.lookAt(c,lk[0],'Open a locker',['Empty, apart from one sock. It isn’t yours. It isn’t anybody’s. It has always been here.','A locker with a key on a pink rubber band. You put your things in, take the key, and feel very organised.'],{d:.4});
      // the bench where you can get at every seat of it, and not from under the shower or in front of the lockers
      const bok=b=>{ if(b&&!b.seats.every(q=>[.7,.85,1.0].some(f=>[0,.15,-.15].some(l=>{ const [x,z]=c.at(b,q[0]+l,f); return c.canWalk(x,z,.24)&&SRV.clear(c,x,z,.75); })))){ c.drop(b); return null; } return b; };
      const bn=(rwid-1.2>=.8?SRV.first([[.25,0],[-.25,0],[.55,0],[0,PI],[.3,PI]],([dz,y])=>bok(c.tryPut('bench',cx,(r.z0+r.z1)/2+dz,y,{w:min(1.4,rwid-1.2),keep:true,col:FM.teak}))):null)||SRV.first([['left',.55],['right',.55],['left',.75],['right',.75],['left',.35],['right',.35]],([sd,t])=>rwid>=1.7?bok(c.fit('bench',id,sd,t,{w:1.0,back:false,col:FM.teak})):null); if(bn) VL.seats(c,bn,1); SRV.hangLook(c,'mirror',id,[['left',.5],['right',.5],['front',.25]],1.2,{w:.6,h:.8},null,null); } }
  // no wall for the robes in reception: the changing room has them, else the pool hall
  if(!robes){ const rb=SRV.first(back.filter(q=>q[0]==='changing').map(q=>q[1]).concat([PH]),id=>SRV.clr(c,VL.wall(c,'srv_robes',id,['back','left','right'],{w:1.0},[.5,.3,.7,.15,.85]),.4)); if(rb) VL.lookAt(c,rb,'Look at the robes',S.robes,{d:.4}); }
  // ---- people in the pool hall
  if(open){ if(pool){ const n=pool.seats.length; for(let i=0;i<n;i++){ if(!c.chance(.15+.5*c.busy)) continue; const f=c.chance(.5); SRV.sitAs(c,pool,i,SRV.p(c,70+i,f?'swimF':'swim',{role:'Bather',lines:S.bather}),(P,q)=>{ P.tx=-.15; P.la=P.ra=-.3; P.lf=P.rf=-.4; }); } }
    for(const it of loungers){ if(!c.chance(.25+.5*c.busy)) continue; c.sit(it,0,SRV.p(c,80+loungers.indexOf(it),'robe',{role:'Guest',lines:S.lounger})); }
    for(const it of pbench) for(let i=0;i<it.seats.length;i++) if(c.chance(.15+.4*c.busy)) SRV.sitAs(c,it,i,SRV.p(c,86+i+pbench.indexOf(it)*3,'robe',{role:'Guest',lines:S.lounger}),SRV.lap);
    if(pool&&c.chance(.8)){ const p=SRV.round(c,pool); if(p) c.npc(SRV.p(c,90,'spa',{role:'Attendant',x:p[0],z:p[1],yaw:atan2(pool.x-p[0],pool.z-p[1]),poseFn:SRV.arms,lines:S.attendant})); }
    if(wb&&c.chance(.5)) SRV.sitAs(c,wb,0,SRV.p(c,95,'civvy',{role:'Guest',lines:['First time. My friend said it would change my life. So far it’s changed my smell.','I’m waiting for my wife. She’s been in the mud for an hour. Should I worry?']}),SRV.lap); }
  else if(!staff&&pool){ const p=SRV.round(c,pool); if(p&&c.chance(.7)) c.npc(SRV.p(c,91,'spa',{role:'Night attendant',x:p[0],z:p[1],yaw:atan2(pool.x-p[0],pool.z-p[1]),pose:'work',lines:S.night})); }
  VL.seats(c,loungers,1,'Lie on a lounger'); VL.seats(c,pbench,1); if(wb) VL.seats(c,wb,1); if(pool) VL.seats(c,pool,1,'Get in the water');
  if(!on) VL.look(c,(R0.x0+R0.x1)/2,R0.z0+.8,'Look at the steam in the dark',S.shut,{r:1.0});
}};

// ================================================================ laundry: Lava Laundry. Washers down one wall, dryers down the other, the folding table, the bored attendant
// a pair of stacked tumble dryers: two round glass doors, a coin panel, the lint drawer
FURN.srv_dryer={w:.74,d:.78,h:1.86,front:.6,build(m,o,it,c){ const W=fc(o.col||0xe9e9e4,'GLOSS',{a:.25}),r=rg(c),G=fc(0x2a3a44,'GLOSS',{a:.8}); m.box(0,0,0,.36,1.84,.38,W); m.box(0,1.84,0,.36,.02,.38,W,0,63);
  for(const y of [.5,1.32]){ m.tube([0,y,.38],[0,y,.41],.25,16,FM.chrome); m.blob(0,y,.4,.215,.215,.012,G,1,0,1,1); if(r()<.7) m.blob(0,y-.08,.413,.15,.075,.004,fc(GOODS[floor(r()*GOODS.length)]),2,.35,1,.6); m.box(-.08,y+.09,.414,.05,.012,.002,fc(0xdfe8ee),.5,1); m.box(.22,y+.18,.381,.08,.05,.003,FM.dgrey,0,1); m.box(.22,y+.2,.384,.025,.012,.003,{c:[1,.4,.2],m:MAT.GLOW,p:6},0,1); }
  m.box(0,.92,.381,.34,.04,.004,FM.dgrey,0,1); m.box(0,.05,.381,.3,.12,.004,FM.lgrey,0,1); }};
// a change machine: notes in, coins out, a sticker begging for patience
FURN.srv_changer={w:.5,d:.4,h:1.55,front:.5,build(m){ const G=fc(0x8a9294,'GLOSS',{a:.3}); m.box(0,0,0,.25,1.55,.2,G); m.box(0,1.0,.201,.18,.36,.003,fc(0x2a2f31),0,1); m.box(0,1.24,.205,.12,.06,.004,{c:[.4,1,.5],m:MAT.SCREEN,s:2,q:1},0,1); m.box(0,1.08,.205,.1,.015,.01,FM.black,0,63);
  m.box(0,.5,.19,.14,.1,.04,FM.chrome,0,63); m.box(0,.52,.23,.12,.02,.01,FM.dgrey,0,63); m.box(-.12,.75,.202,.07,.07,.002,fc(0xe0b13a),0,1); }};
// a plastic laundry basket, heaped
FURN.srv_basket={w:.55,d:.4,h:.42,col:o=>o.y?[]:[[0,0,.27,.2,.42]],build(m,o,it,c){ const P=fc(o.col||0x2f8fb0,'GLOSS',{a:.2}),r=rg(c); m.box(0,0,0,.26,.3,.19,P,0,15|32); m.box(0,0,0,.25,.02,.18,P,0,16);
  for(const s of [-1,1]) m.box(s*.26,.22,0,.008,.05,.08,fc(0x111111),0,63); for(let i=0;i<5;i++) m.blob(-.15+r()*.3,.28+r()*.08,-.1+r()*.2,.1,.06,.08,fc(GOODS[floor(r()*GOODS.length)]),i+3,.3,1,.6); }};
// piles of folded clothes, for a table top
FURN.srv_folded={w:.6,d:.35,h:.25,col:false,build(m,o,it,c){ const r=rg(c); for(let p=0;p<(o.n||2);p++){ const x=-.15+p*.3,k=2+floor(r()*4); for(let i=0;i<k;i++) m.box(x+r()*.02,i*.045,r()*.02,.12,.042,.1,fc(GOODS[floor(r()*GOODS.length)]),r()*.1,63); } }};

SRV.LD={
  att:['Service wash is eight dollars. Or you can watch it yourself for four. Most people choose to watch. It’s cheaper than television.','I’ve worked here eleven years. I can tell what a person had for dinner by their tablecloth.','Machine six eats socks. Everybody knows. Nobody listens.',
    'The dryers are hot, the chairs are hard, and the radio only gets the shipping forecast. Welcome.','Don’t put trainers in the dryer. I can hear them from the back. It sounds like a horse falling down stairs.','I don’t do ironing. I don’t do magic. I do sighing, and change.'],
  wait:['Thirty-six minutes on this wash. I’ve watched every one of them.','I come here for the warmth, honestly. My flat’s an icebox. Don’t tell her I haven’t got any washing.','Somebody took my red sock and left me a blue one. It’s an exchange, I suppose.',
    'My washing machine broke in 1998. I never got round to it. I’ve grown to like it here.','The radio’s on the shipping forecast. “Sea Dog: westerly, four, occasionally five.” Very soothing.','I’m on the spin cycle. Emotionally and literally.'],
  folder:['Fitted sheets. Nobody in the history of the world has folded a fitted sheet. I am going to be the first.','Every week I fold forty socks and end up with nineteen pairs and a mystery.','I like folding. It’s the only thing in my life that ends up square.'],
  kid:['I’m watching the bubbles. They go round and round and round and round.','My mum says if I sit still I can have a biscuit. I’ve been still for ages.','Machine six ate my football shirt. My mum says it’s in heaven.'],
  washer:['The drum turns, stops, thinks about it, turns the other way. Somebody’s jeans wave at you through the glass.','Soapy water sloshes round a load of whites and one red sock. That will end in tears, pink ones.','A sign on the door: MACHINE 6 — EATS SOCKS. USE AT OWN RISK.','You stare at the drum going round. Your shoulders drop an inch. Nobody knows why this works.'],
  dryer:['Warm air and the smell of hot cotton. A shirt pressed against the glass waves its sleeve like it’s drowning.','Somebody’s duvet goes round and round, a fat blue cloud on a loop.','The dryer is warm to the touch. You leave your hand there a moment longer than you need to.'],
  changer:['CHANGE GIVEN. NOTES ONLY. NO FOREIGN. NO BUTTONS. (Somebody has tried buttons.)','The machine whirrs, thinks, and drops four coins into the tray with the sound of a tiny jackpot. It’s your own money.'],
  notes:['ROOM TO LET, harbour view (if you lean), no pets, no parrots, no drums.','LOST: one sock, grey, sentimental value. FOUND underneath: six socks, various, no questions asked.','IRONING DONE. Reasonable rates. Very reasonable. Honestly, just bring it round.','GUITAR LESSONS from a man who knows four chords and all the words.'],
  lost:['A cardboard box marked LOST PROPERTY: odd socks, one glove, a bra, a library book three years overdue, and a single ice skate.','In the lost property: a T-shirt from a pub quiz the island lost in 1993. Somebody kept it.'],
  shut:['Closed. The machines stand in rows with their mouths open, waiting for morning.','A sign on the door: MACHINE 6 — EATS SOCKS. USE AT OWN RISK. In the dark, machine six looks very pleased with itself.'],
  dryOff:['Shut. A dryer ticks as it cools, like a clock with nowhere to be.','The dryer is still faintly warm. Somebody has left one sock stuck to the inside of the drum, spread out like a starfish.'],
  changerOff:['The change machine’s little screen glows green in the dark: CLOSED. It has been waiting all day to say it.'],
  soapOff:['The soap machine is dark. Behind its window the little boxes of powder wait in rows for morning. One is still wedged at a funny angle, as it has been since spring.'],
  early:['Not open till seven. I’m emptying last night’s lint. It’s nearly a jumper.','First wash goes in at seven. Till then the machines get their beauty sleep.'],
  late:['Last wash went in at nine. Last wash comes out whenever it likes.','I mop the floor and empty the lint. You would not believe how much lint. Whole sheep of it.'],
};
SRV.LD.wash=c=>VL.menu('Washing machine','Coins in, door shut, wait.',[VL.buy('Hot wash',4,'Sixty degrees, thirty-six minutes',()=>'You watch your clothes go round. It is the most peaceful half hour of the week'),VL.buy('Tumble dry',2,'You put your jacket on warm · +5 health',()=>{ PL.hp=min(100,PL.hp+5); return 'Warm from the dryer · +5 health'; }),VL.info('Machine 6','Eats socks. Everybody knows.')]);
SRV.LD.menu=c=>VL.menu(c.name||'Launderette','Washes, dries, sighs.',[VL.buy('Service wash',8,'Back folded by five o’clock',()=>{ UI.say('Attendant','Leave it with me. Back by five. If there’s a sock missing, it was machine six.',3800); return 'Your washing goes into a blue bag with your name spelt wrong'; }),...VL.goods([['Box of soap powder',2,'One wash’s worth'],['Fabric softener',1,'Smells like a cartoon meadow']]),VL.info('Change','“The machine does change. I do sighing.”')]);

VEN.laundry={name:'Launderette',door:'the launderette',ex:.86,hours:VL.open(7,22),busy:h=>h<7||h>=22?.1:.3+.6*max(exp(-((h-10)**2)/5),exp(-((h-19)**2)/4)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=22&&h<23||h>=6.5&&h<7),on=open||staff,S=SRV.LD,{W,D,H}=c;
  const P=SRV.shop(c,{share:.2,max:3.0,minF:4.4,wcK:on?1.0:.15,front:{name:'launderette',floor:SRV.sp(c,['lino','checker','bigtile'],1),wall:SRV.sp(c,['sky','mint','butter','white'],2),light:{kind:'tube',col:'cool',k:SRV.k(open,staff,1.55),n:SRV.lg(W,c.D,3.0),rot:1}},back:{name:'back room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:on?1.1:.1}}});
  const F=c.R(P.F),fd=F.z1-F.z0,fw=F.x1-F.x0; let ws=SRV.sp(c,['left','right'],3),dsd=ws==='left'?'right':'left'; const wcol=SRV.sp(c,[0xf2f2ee,0xe9e9e4,0xdfe3e2],4),dcol=SRV.sp(c,[0xe9e9e4,0xc9cdd0,0x8a9294],5);
  // the attendant's counter across the back, by the staff door
  const ctr=SRV.first(P.sd==='left'?[.45,.6,.75]:[.55,.4,.25],t=>c.fit('counter',P.F,'back',t,{w:min(1.8,fw-2.4),d:.6,col:SRV.sp(c,[0x3f5d7a,0x8a3f4a,0x2f6f73],6),top:FM.white}));
  // washers in a row down one wall, dryers down the other, from the back to the window
  const run=(kind,side,step,o,n0)=>{ const L=[],len=fd; for(let d=.45;d<len-1.0&&L.length<n0;d+=step){ const t=side==='left'?1-d/len:d/len,it=c.fit(kind,P.F,side,t,o); if(it) L.push(it); } return L; };
  // the soap machine and the change machine before the rows of machines take every wall: by the counter, else at the window end of a side wall
  const nearF=1-.72/fd,fl=([sd,t])=>sd==='left'?1-t:t;
  const soap=SRV.first([['back',P.sd==='left'?.72:.28],['back',.5],[dsd,nearF],[ws,nearF],[dsd,.15],[ws,.15],['back',P.sd==='left'?.86:.14]],a=>c.fit('vending',P.F,a[0],fl(a),{col:SRV.sp(c,[0xc2452a,0x2f8fb0,0x3a6a4a],8)}));
  const chg=SRV.first([['back',P.sd==='left'?.88:.12],['back',P.sd==='left'?.6:.4],[ws,nearF],[dsd,nearF],['back',.5],[ws,.12],[dsd,.12],['front',.08],['front',.92]],a=>c.fit('srv_changer',P.F,a[0],fl(a),{}));
  let washers=run('washer',ws,.66,{col:wcol},14);
  if(washers.length<3){ const alt=run('washer',dsd,.66,{col:wcol},14); if(alt.length>washers.length){ for(const it of washers) c.drop(it); washers=alt; [ws,dsd]=[dsd,ws]; } else for(const it of alt) c.drop(it); }   // (a glazed side wall takes no machines)
  const dryers=run('srv_dryer',dsd,.78,{col:dcol},10);
  // what the walls would not take goes back to back down the middle of the floor
  let isle=[]; if(fw>=5.4&&(washers.length<3||dryers.length<2)){ const kind=washers.length<3?'washer':'srv_dryer',dd=kind==='washer'?.62:.78,xa=F.x0+(washers.length>=3&&ws==='left'||dryers.length>=2&&dsd==='left'?(ws==='left'?.62:.78)+.7:0),xb=F.x1-(washers.length>=3&&ws==='right'||dryers.length>=2&&dsd==='right'?(ws==='right'?.62:.78)+.7:0),cx=(xa+xb)/2;
    for(let z=F.z0+1.5;z<F.z1-2.0&&isle.length<10;z+=kind==='washer'?.66:.78) for(const s of [-1,1]){ const it=c.tryPut(kind,cx+s*(dd/2+.02),z,s*PI/2,{col:kind==='washer'?wcol:dcol,keep:true}); if(it) isle.push(it); }
    if(kind==='washer') washers=washers.concat(isle); else dryers.push(...isle); }
  // the folding table down the middle, the seats under the window, the machines for change and soap
  let tbl=null; if(fw>=4.4&&fd>=4.2&&!isle.length){ const L=min(2.4,fd-3.0); for(const dz of [0,.3,-.3]) if(!tbl&&L>=1.2) tbl=c.tryPut('table',(F.x0+F.x1)/2,(F.z0+F.z1)/2+dz-.2,PI/2,{w:L,d:.8,col:FM.white,keep:true}); }
  if(tbl){ SRV.on(c,tbl,'srv_folded',.3,0,{n:2,turn:0}); }
  const seats=[]; for(const t of [.25,.75,.5]){ const it=c.fit('bench',P.F,'front',t,{w:min(1.6,fw/2-1.0),back:false,col:SRV.sp(c,[0xd9a62e,0xc2452a,0x2f8fb0],7)}); if(it){ seats.push(it); if(seats.length>=(fw>=6?2:1)) break; } }
  if(!seats.length) for(const [sd,t] of [[dsd,.9],[ws,.9],['back',.5],[dsd,.1],[ws,.1]]){ const it=c.fit('waiting',P.F,sd,sd==='left'?1-t:t,{n:2,col:SRV.sp(c,[0xd9a62e,0xc2452a,0x2f8fb0],7)}); if(it){ seats.push(it); break; } }
  if(!seats.length){ const it=SRV.free(c,'bench',P.F,{w:1.2,back:false,col:SRV.sp(c,[0xd9a62e,0xc2452a,0x2f8fb0],7)}); if(it) seats.push(it); }
  if(fw>=6.4&&tbl){ for(const s of [1,-1]){ const it=c.tryPut('waiting',tbl.x+s*.0,tbl.z+(tbl.o.w/2+.55)*(s>0?1:-1),s>0?0:PI,{n:3,col:SRV.sp(c,[0xd9a62e,0xc2452a,0x2f8fb0],7),keep:true}); if(it){ seats.push(it); break; } } }
  // what you can press E at
  if(washers.length&&!open) VL.lookAt(c,washers[washers.length>3?2:0],'Look at the quiet machines',S.shut,{d:.4});   // (shut: the drums are still and nothing is sold)
  else if(washers.length){ const n=washers.length,w0=washers[n>3?2:0]; VL.lookAt(c,w0,'Watch the drums go round',S.washer,{d:.4,act(){ const hp=VL.freeHeal(2); if(hp) UI.toast(`+${hp} health`); }}); const w1=washers[n>5?4:n-1]; if(w1!==w0) SRV.lkAt(c,w1,'Do a load of washing',[],{d:.4,menu:S.wash(c)}); else if(ctr) SRV.over(c,ctr,0,'Ask about a wash',[],{menu:S.wash(c)}); }
  if(dryers.length) VL.lookAt(c,dryers[min(1,dryers.length-1)],open?'Feel the warm dryer':'Touch the dryer',open?S.dryer:S.dryOff,{d:.4});
  if(chg) VL.lookAt(c,chg,open?'Use the change machine':'Look at the change machine',open?S.changer:S.changerOff,{d:.4,sfx:open?'click':null});
  if(soap) SRV.lkAt(c,soap,'Look at the soap machine',S.soapOff,{d:.45,menu:open&&VL.menu('Soap machine','Two dollars a box.',VL.goods([['Box of soap powder',2,'One wash’s worth'],['Fabric softener',1,'Cartoon meadow'],['Stain remover',3,'Optimistic']]))});
  SRV.hangLook(c,'noticeboard',P.F,[['back',.5],['back',.3],['back',.7],[ws,.5],[ws,.3],[ws,.7],[ws,.12],[dsd,.12],[dsd,.5],[dsd,.88],[ws,.88]],1.45,{w:1.0},'Read the small ads',S.notes);
  if(ctr){ const lb=c.tryPut('srv_basket',...c.at(ctr,(P.sd==='left'?1:-1)*(ctr.o.w/2+.4),.1),ctr.yaw,{keep:true,col:0x8a9294}); if(lb) VL.lookAt(c,lb,'Look in the lost property box',S.lost,{d:.3,r:1.0}); }
  // the back room: the boiler, shelves of soap, a mop
  if(P.B!==null){ VL.wall(c,'shelf',P.B,['back','left','right'],{w:1.4,goods:'bottles'},[.5,.3,.7]); VL.corners(c,'trolley',P.B,{kind:'clean'},['bl','br','fl','fr']); VL.wall(c,'washer',P.B,['left','right','back'],{col:0xd8d8d2},[.2,.8]); }
  if(P.wc!==null) SRV.wc(c,P.wc,SRV.wcl('laundry'));
  // people: the attendant, customers waiting, someone folding, someone loading
  let att=null; if(ctr&&on) att=SRV.behind(c,ctr,SRV.p(c,1,'shop',{role:'Attendant',lines:open?S.att:SRV.shutL(c,S),menu:open?S.menu(c):null,verb:'Talk to'}));
  if(open){ for(const b of seats) for(let i=0;i<b.seats.length;i++){ if(!c.chance(.2+.55*c.busy)) continue; const k=c.ri(0,9); SRV.sitAs(c,b,i,SRV.p(c,20+seats.indexOf(b)*4+i,k<2?'old':k<3?'kid':'civvy',{role:k<3&&k>=2?'Kid':'Customer',lines:k===2?S.kid:S.wait}),k<5?SRV.read:SRV.lap); }
    if(tbl&&c.chance(.45+.4*c.busy)){ const p=SRV.before(c,tbl,.35,[0,.3,-.3],(x,z)=>SRV.clear(c,x,z,.7)); if(p) c.npc(SRV.p(c,30,'civvy',{role:'Customer',x:p[0],z:p[1],yaw:atan2(tbl.x-p[0],tbl.z-p[1]),pose:'work',lines:S.folder})); }
    for(const w of washers.slice(-3)){ if(!c.chance(.25+.4*c.busy)) continue; const p=SRV.before(c,w,.38,[0],(x,z)=>SRV.clear(c,x,z,.7)); if(p){ c.npc(SRV.p(c,40+washers.indexOf(w),'civvy',{role:'Customer',x:p[0],z:p[1],yaw:w.yaw+PI,pose:'work',lines:S.wait})); break; } }
    if(!att&&c.chance(.6)){ const p=VL.spot(c,P.F); if(p&&SRV.clear(c,p[0],p[1])) c.npc(SRV.p(c,1,'shop',{role:'Attendant',x:p[0],z:p[1],yaw:c.rr(-PI,PI),poseFn:SRV.arms,lines:S.att,menu:S.menu(c)})); } }
  else if(staff&&!att){ const p=VL.spot(c,P.F); if(p&&SRV.clear(c,p[0],p[1])) c.npc(SRV.p(c,2,'shop',{role:'Attendant',x:p[0],z:p[1],yaw:c.rr(-PI,PI),poseFn:SRV.sweep,lines:SRV.shutL(c,S)})); }
  VL.seats(c,seats,1);
  if(!open&&!washers.length) VL.look(c,(F.x0+F.x1)/2,F.z1-1.0,'Look at the quiet machines',S.shut,{r:1.1});
}};

// ================================================================ drycleaner: Steam Press. The counter and its ticket spike, the rail of clothes in plastic behind it, the presses hissing in the back
// the motorised rail: a loop of clothes in plastic bags on an overhead track, a ticket on every one, the motor and its keypad at one end (o.key: -1 or 1)
FURN.srv_rail={w:3.0,d:1.1,h:2.05,front:.4,col:o=>[[0,0,(o.w||3)/2,.55,2.05]],build(m,o,it,c){ const w=o.w||3,hw=w/2,r=rg(c),y=1.92,L=hw-.36,G=FM.chrome,K=fc(0x4a5358,'GLOSS',{a:.3}),T=[0xf2c4c8,0xf3e9a6,0xf1ece0];
  for(const s of [-1,1]){ m.box(s*(hw-.05),0,0,.035,y+.1,.035,K); m.box(s*(hw-.05),0,0,.05,.025,.42,K); m.box(s*(hw-.05),y+.06,0,.035,.04,.34,K); }   // the end posts on splayed feet
  for(const z of [-.3,.3]) m.tube([-L,y,z],[L,y,z],.016,5,G);
  for(const s of [-1,1]) for(let i=0;i<8;i++){ const a=i/8*PI,b=(i+1)/8*PI; m.tube([s*(L+sin(a)*.3),y,-cos(a)*.3],[s*(L+sin(b)*.3),y,-cos(b)*.3],.016,5,G); }   // round the ends
  const e=o.key??1,px=e*(hw-.05); m.box(e*(hw-.36),y+.02,0,.2,.14,.17,fc(0x2f5d7a,'GLOSS',{a:.3}));                                          // the motor
  m.box(px,1.08,.04,.075,.2,.014,FM.dgrey,0,63); m.box(px,1.21,.055,.055,.035,.002,{c:[1,.5,.2],m:MAT.SCREEN,s:3,q:1},0,1);                  // the keypad on the post
  for(let i=0;i<6;i++) m.box(px-.03+(i%3)*.03,1.11+floor(i/3)*.04,.055,.011,.011,.003,i===5?fc(0x2f9a4a):FM.lgrey,0,1);
  for(const z of [-.3,.3]) for(let x=-L+.05;x<L-.03;x+=.07+r()*.025){ if(r()<.1){ x+=.06; continue; }
    const Cg=fc(GOODS[floor(r()*GOODS.length)]),wed=r()<.03,long=wed||r()<.25,len=long?1.05+r()*.3:.6+r()*.25,top=y-.08,Cb=wed?fc(0xf6f4ee,'GLOSS',{a:.7}):fc(Cg.c.map(v=>v*.78+.16),'GLOSS',{a:.75});
    m.tube([x,y+.01,z],[x,top,z],.004,3,G); m.box(x,top-.06,z,.016,.06,.12,Cb); m.box(x,top-len,z,.024,len-.06,.21,Cb);                     // the hook, the shoulders, the bag
    if(!wed) m.box(x,top-len-.07,z,.016,.07,.16,Cg);                                                                                         // the clothes showing under it
    if(z>0&&r()<.8) m.box(x,top-.24,z+.212,.016,.03,.002,fc(T[floor(r()*3)]),0,1); } }};                                                  // the ticket
// a steam press: the padded buck with trousers laid on it, the head lifted on its arm, the pedals, the steam pipe and its gauge
FURN.srv_press={w:1.3,d:.8,h:1.5,front:.65,col:[[0,0,.63,.38,1.5]],build(m,o,it,c){ const B=fc(o.col||0x7d8a90,'GLOSS',{a:.3}),P=fc(0xefe9da,'CARPET'),S=FM.steel,r=rg(c);
  m.box(0,0,-.1,.34,.05,.26,B); m.box(0,.05,-.2,.17,.75,.14,B); m.box(0,.8,-.03,.6,.05,.22,FM.dgrey); m.box(0,.85,0,.58,.07,.2,P);
  m.box(.05,.92,.01,.4,.012,.14,fc(GOODS[floor(r()*GOODS.length)]),.05,63);
  m.box(0,.8,-.3,.1,.56,.07,B); m.box(0,1.28,-.18,.1,.08,.18,B); m.box(0,1.12,-.06,.05,.17,.05,B); m.box(0,1.02,0,.59,.08,.21,S); m.box(0,1.1,0,.5,.03,.16,S);
  for(const s of [-1,1]) m.tube([s*.42,1.06,.2],[s*.42,1.06,.3],.014,5,FM.black); m.tube([-.42,1.06,.3],[.42,1.06,.3],.014,5,FM.black);
  for(const s of [-1,1]) m.box(s*.14,0,.24,.07,.035,.07,FM.black);
  m.tube([0,1.13,-.12],[0,1.5,-.32],.022,6,FM.chrome); m.tube([0,1.5,-.32],[0,1.5,-.4],.022,6,FM.chrome);
  m.tube([.22,.6,-.06],[.22,.6,-.035],.06,12,FM.chrome); m.blob(.22,.6,-.035,.05,.05,.005,FM.white,1,0,1,1); }};
// the dry-cleaning machine: a big drum behind a porthole, the control panel, the solvent tanks at its side
FURN.srv_dcm={w:1.6,d:1.05,h:1.8,front:.75,col:[[0,0,.8,.52,1.8]],build(m,o,it,c){ const Wt=fc(o.col||0xe4e4dc,'GLOSS',{a:.25}),A=fc(o.acc||0x2f6f73,'GLOSS',{a:.3}),G=fc(0x34444c,'GLOSS',{a:.85}),r=rg(c);
  m.box(-.15,0,-.02,.62,1.62,.5,Wt); m.box(-.15,0,.481,.6,.09,.003,FM.dgrey,0,1); m.box(-.3,1.34,.481,.44,.035,.003,A,0,1);
  m.tube([-.32,.8,.48],[-.32,.8,.54],.37,20,FM.chrome); m.blob(-.32,.8,.535,.32,.32,.016,G,1,0,1,1);
  for(let i=0;i<3;i++) m.blob(-.32+(r()-.5)*.22,.66+r()*.2,.553,.12,.07,.006,fc(GOODS[floor(r()*GOODS.length)]),i+2,.3,1,.6); m.box(-.42,.9,.554,.06,.012,.002,fc(0xdfe8ee),.6,1);
  m.box(.08,.76,.54,.03,.07,.03,FM.dgrey);
  m.box(.28,1.0,.481,.15,.28,.003,FM.dgrey,0,1); m.box(.28,1.18,.486,.1,.05,.002,{c:[.4,1,.5],m:MAT.SCREEN,s:7,q:1},0,1); for(let i=0;i<4;i++) m.box(.23+(i%2)*.1,1.04+floor(i/2)*.06,.486,.026,.018,.004,i===3?fc(0xc2452a):FM.lgrey,0,1);
  m.box(-.62,1.12,.481,.07,.07,.002,fc(0xe0b13a),0,1);
  m.cyl(.62,0,-.22,.14,.14,1.72,14,FM.steel); m.cyl(.62,0,.22,.12,.12,1.38,14,A); m.tube([.62,1.72,-.22],[.3,1.7,-.22],.03,6,FM.steel); m.tube([.62,1.38,.22],[.45,1.5,.1],.025,6,FM.steel); }};
// an ironing board with a steam iron, a shirt half done, the steam bottle under it
FURN.srv_ironboard={w:1.35,d:.42,h:.98,front:.6,col:[[0,0,.66,.2,.95]],build(m,o,it,c){ const C=fc(o.col||0x9fb8c9,'CARPET'),y=.86,S=FM.chrome,r=rg(c),ix=-.36;
  m.box(-.1,y,0,.5,.035,.18,C); m.box(.47,y,0,.08,.035,.14,C); m.box(.58,y,0,.05,.035,.09,C);
  for(const s of [-1,1]){ m.tube([-.4,0,s*.16],[.22,y,s*.08],.012,4,S); m.tube([.22,0,s*.16],[-.4,y,s*.08],.012,4,S); }
  m.box(-.64,y-.005,0,.04,.012,.12,S); m.box(.12,y+.035,0,.3,.006,.15,fc([0xf2efe6,0xdfe8ee,0xe9dcc2,0xc9d6dc][floor(r()*4)]),.08,63);
  m.box(ix,y+.035,0,.13,.014,.075,S); m.blob(ix-.01,y+.08,0,.12,.035,.065,fc(0x2f6f73,'GLOSS',{a:.4}),2,0,1,.8); m.tube([ix-.08,y+.115,0],[ix+.06,y+.13,0],.012,5,FM.black);
  m.box(-.48,0,0,.12,.3,.09,FM.white); m.box(-.48,.3,0,.03,.02,.03,FM.dgrey); m.tube([-.48,.32,0],[ix-.1,y+.1,0],.008,4,FM.black); }};
// the alterations table: a sewing machine, its lamp, the pincushion and tape, and the stool in front of it
FURN.srv_sewing={w:1.1,d:.55,h:1.0,front:.5,seats:[[0,.6,PI,.48]],col:[[0,0,.55,.27,.76],[0,.6,.18,.18,.48]],build(m,o,it,c){ const T=fc(o.col||0x8a6646,'PLANK'),M=fc(o.mc||0x2b2b2d,'GLOSS',{a:.5}),r=rg(c);
  m.box(0,.72,0,.55,.04,.27,T,0,63); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*.5,0,b*.22,.025,.72,.025,FM.iron,0,15);
  m.box(.02,.76,-.04,.2,.04,.1,M); m.box(.17,.8,-.04,.05,.2,.07,M); m.box(.02,.96,-.04,.2,.06,.065,M); m.box(-.15,.86,-.04,.045,.1,.055,M); m.tube([.22,.94,-.04],[.27,.94,-.04],.065,12,FM.chrome);
  m.box(.02,.985,.026,.12,.008,.002,fc(0xc9a24a),0,1); m.cyl(.1,1.02,-.06,.015,.015,.04,6,fc(GOODS[floor(r()*GOODS.length)]));
  m.box(-.15,.765,.07,.22,.005,.14,fc(GOODS[floor(r()*GOODS.length)]),.25,63); m.blob(-.42,.79,.1,.05,.03,.05,fc(0xc2452a),2,.1,1,.8); m.cyl(.38,.76,.12,.05,.05,.03,10,fc(0xe0b13a));
  m.tube([-.45,.76,-.2],[-.4,.99,-.16],.01,4,FM.dgrey); m.tube([-.4,.99,-.16],[-.27,.98,-.07],.01,4,FM.dgrey); m.cyl(-.27,.9,-.07,.02,.06,.07,8,FM.dgrey);
  m.cyl(0,.44,.6,.17,.17,.04,10,FM.wood); for(let i=0;i<3;i++){ const a=i/3*TAU+.5; m.tube([cos(a)*.15,0,.6+sin(a)*.15],[cos(a)*.1,.44,.6+sin(a)*.1],.016,4,FM.wood); } }};
// the boiler that feeds the presses: a red drum, its gauge and sight glass, the burner glowing at the bottom, the steam main up and away
FURN.srv_boiler={w:.8,d:.8,h:2.3,front:.6,col:[[0,0,.4,.4,2.3]],build(m,o){ const B=fc(o.col||0x8a3f2a,'GLOSS',{a:.3}),S=FM.steel;
  m.box(0,0,0,.4,.12,.4,FM.dgrey); m.cyl(0,.12,0,.34,.34,1.45,16,B); m.cyl(0,1.57,0,.34,.16,.16,16,B); m.tube([0,1.73,0],[0,2.3,0],.05,8,S); m.tube([0,2.25,0],[0,2.25,-.42],.05,8,S);
  m.tube([0,1.0,.33],[0,1.0,.39],.09,12,FM.chrome); m.blob(0,1.0,.385,.075,.075,.008,FM.white,1,0,1,1); m.box(0,1.0,.395,.004,.055,.002,FM.black,0,1);
  m.tube([.24,.4,.24],[.24,1.3,.24],.022,6,FM.glass); m.box(0,.16,.33,.12,.08,.012,FM.dgrey); m.box(0,.18,.343,.08,.035,.002,{c:[1,.45,.12],m:MAT.GLOW,p:10},0,1); m.tube([-.34,.5,0],[-.4,.5,-.3],.03,6,S); }};
// a ticket spike, three inches of pink and yellow tickets on it; a brass desk bell
FURN.srv_spike={w:.12,d:.12,h:.22,col:false,build(m,o,it,c){ const r=rg(c),T=[0xf2c4c8,0xf3e9a6,0xf1ece0,0xc9e3f0]; m.cyl(0,0,0,.05,.055,.018,10,FM.iron); m.tube([0,.018,0],[0,.21,0],.003,4,FM.steel);
  for(let i=0;i<(o.n||11);i++) m.box((r()-.5)*.012,.022+i*.011,(r()-.5)*.012,.035,.003,.05,fc(T[floor(r()*4)]),r()*.8,63); }};
FURN.srv_bell={w:.12,d:.12,h:.08,col:false,build(m){ m.cyl(0,0,0,.05,.05,.012,10,FM.dark); m.blob(0,.012,0,.045,.042,.045,FM.brass,1,0,1); m.cyl(0,.05,0,.006,.006,.018,5,FM.brass); }};

SRV.sew=(P,q)=>{ poseSit(P); P.la=P.ra=-.6; P.lf=P.rf=-1.0; P.las=-.12; P.ras=-.1; P.hx=.32; P.tx=.15; P.ra=-.6+.05*sin(GAME.t*6+q.off*3); };   // bent over the machine, guiding the cloth
SRV.DC={
  clerk:['Ticket? No ticket, no clothes. I’ve had grown men cry at this counter. I’ve had a bishop cry at this counter.','Red wine I can do. Gravy I can do. Whatever that is on your sleeve, I’m going to pretend I haven’t seen it.',
    'Everything’s ready Thursday. If you come in on Thursday, it’s ready Friday. That’s the system.','Forty years behind this counter. I know who in this town is carrying on from the lipstick on the collars. I won’t say. But I know.',
    'Don’t lean on the rail. The rail has moods.','People bring me their whole lives in a bin bag. The wedding dress, the funeral suit, the interview shirt. I give it back to them on a hanger.','Buttons we do. Zips we do. Miracles, Thursday.'],
  cust:['I’ve lost my ticket. She knows it’s my coat. I know it’s my coat. The coat knows it’s my coat. Still no.','My good suit. There’s a wedding Saturday. Not mine, thank goodness.','Somebody spilt soup on me at a funeral. Leek and potato. It felt personal.',
    'I’m collecting for my husband. He’s never collected anything in his life except grudges.','Three shirts, a jacket, and a tablecloth with a story I’m not telling.','Curtains. Twenty years of pipe smoke. She took one look and said “Thursday”, the way a doctor says “sit down”.'],
  wait:['They’re finding my coat. The rail’s been going round for five minutes. It’s like watching a fruit machine.','I always bring a book. The rail takes its time.','My daughter’s wedding dress is in there somewhere. Silk, eleven buttons, and a red wine stain nobody is ever going to mention.'],
  presser:['A hundred and sixty degrees on that head. Keep your fingers where I can see them.','Shirts, shirts, shirts. I press shirts in my sleep. In my sleep they’re also ready Thursday.','The secret of a good crease is pressure and patience. And steam. Mostly steam.',
    'You get used to the heat. You don’t get used to what people leave in their pockets.','Somebody left a fish in a pocket once. A whole fish. We don’t talk about the fish.'],
  ironer:['Collar, cuffs, sleeves, back, fronts. Do a shirt in any other order and I will know.','Silk, low. Wool, through a damp cloth. Polyester, a prayer.','Forty shirts a morning. My right arm is bigger than my left. I could arm-wrestle a docker.'],
  tailor:['Mm. Mm-hm. Mmm. (She takes the pins out of her mouth.) I said: stand still and stop breathing in.','Taking in, letting out, taking in again. A pair of trousers tells you about a man’s year.','This is the third time he’s had these let out. I don’t say anything. I just sew.','Hems, zips, buttons, darts. Wedding dresses by appointment, and with a large brandy.'],
  rail:['You press the green button. The rail lurches into life and three hundred coats in plastic file past like a queue of polite ghosts, then stop with a shudder.','The bags rustle past, a pink ticket on every shoulder: 4417, 4418, 4419, a wedding dress, a fireman’s jacket, somebody’s curtains.','The rail clanks round and stops. A suit swings gently in its bag, as if it’s waving.'],
  spike:['A spike of pink tickets three inches deep: 4417, 4418, 4419. At the very bottom, yellow and curled, number 12.','When the clothes go home the ticket goes on the spike. When the spike is full she buys another spike. There are eleven spikes in the back.'],
  prices:['SUIT (2 PIECE) 12 · SHIRT 3 · DRESS FROM 9 · WEDDING DRESS: ASK · CURTAINS: SIGH · DUVETS: NO','NOT RESPONSIBLE FOR ITEMS LEFT IN POCKETS. (THIS MEANS YOU, MR GORMLEY.)','SAME DAY SERVICE: IN BY 9, OUT BY 5. “OUT BY 5” IS A HOPE, NOT A PROMISE.'],
  press:['The press comes down with a hiss and a cloud. When it lifts, a pair of trousers has a crease you could slice bread with.','The head of the press is hot enough to make the air above it wobble. A sticker says KEEP HANDS CLEAR in three languages and a drawing.'],
  dcm:['Behind the porthole the drum turns slowly, suits going round and round in clear solvent. It smells sweet and chemical, like a new car crying.','A sticker: DO NOT OPEN DURING CYCLE. Under it, an older one: REALLY. Under that, one too old to read.'],
  boiler:['The boiler that feeds the presses ticks and grumbles. The needle sits just under the red, where it likes it.','It’s warm back here, the warm of a boiler room: dry, smelling of hot iron, and very slightly dangerous.'],
  basket:['Bags of other people’s clothes, each with a label tied on: “VERY DELICATE”, “GRANDMA’S”, “DO NOT ASK”.','A basket of shirts waiting for the press, sleeves tangled like they’ve been arguing.'],
  sorter:['Pink tickets for shirts, yellow for suits, blue for the things I’d rather not touch.','Every pocket gets checked. Coins, combs, love letters, a set of false teeth. We keep a jar. The jar is getting full.','Pin, ticket, bag, rail. Pin, ticket, bag, rail. I dream in pins.'],
  ironing:['A steam iron as heavy as a brick, on a board padded with forty years of scorch marks.','The iron sighs on its rest. Half a shirt is done; the other half waits, creased and hopeful.'],
  bell:['Ding. From somewhere behind the rail: “Coming! Have you got your ticket?”','Ding. The bags on the rail rustle, as if they heard.'],
  bellShut:['Ding. Nobody comes. Somewhere behind the rail a coat hanger answers, very faintly.','Ding. The bell is louder in an empty shop. The bags on the rail rustle, and settle.'],
  dcmOff:['The drum behind the porthole is still. One last suit hangs inside, arms folded, waiting to be let out in the morning.','A sticker: DO NOT OPEN DURING CYCLE. Under it, an older one: REALLY. Under that, one too old to read.'],
  boilerOff:['The boiler is off for the night, ticking as it cools. The needle has dropped back to nothing and lies there like a tired dog.','It’s still faintly warm back here, the warm of a boiler room after hours: dry, and smelling of hot iron.'],
  pressOff:['The press is cold, its padded head lifted, like a big grey bird asleep with its beak open.','A pair of trousers lies under the press, crease half done, waiting for the morning shift to finish the job.'],
  ironOff:['A steam iron as heavy as a brick, cold now, on a board padded with forty years of scorch marks.','Half a shirt is done; the other half waits for morning, creased and hopeful.'],
  rackShut:['The rail of unclaimed clothes: ninety days and nobody came. In the dark, the dinner jacket looks as if somebody is still inside it.','UNCLAIMED AFTER 90 DAYS · SOLD AS SEEN. Sold in the daytime, anyway. There is nobody here to take your money.'],
  shut:['Closed. Behind the counter the rail of bags hangs still, like a crowd waiting for a bus that isn’t coming.','Shut. A last breath of steam drifts out of the back, and the plastic bags rustle in the draught from the door.'],
  late:['We’re shut. Come back at eight. Bring your ticket. I can’t say that enough: bring your ticket.','I’m doing the tickets. Four hundred tickets. Two hundred of them are Thursday.'],
  early:['The boiler takes an hour to come up to pressure. So do I.','We open at eight. The presses are still warming up, and so am I.'],
};
SRV.DC.swap=()=>{ const n=BASE_FITS; let i=floor(R()*n); if(i===PL.outfit) i=(i+1)%n; PL.setOutfit(i); return `“${OUTFITS[i].name}.” She holds it up against you. “Ninety days and nobody came for it. It’s been waiting for you.”`; };
SRV.DC.menu=c=>VL.menu(c.name||'Steam Press','Dry cleaning, pressing, alterations. Ticket, please.',()=>[
  VL.buy('Clean and press what you’re wearing',9,'Twenty minutes in a paper gown with a cup of tea',()=>{ sfx.click(); return pick(['Your clothes come back warm, sharp and smelling of nothing at all','You sit in the back in a paper gown. Your clothes come back looking more confident than you'],R); }),
  VL.buy('Something unclaimed',14,'Ninety days and nobody came for it. Sold as seen',SRV.DC.swap),
  ...VL.goods([['Stain remover',3,'Wine, blood, gravy and regret'],['Lint roller',2,'Removes cat']]),
  VL.info('Same day service','In by nine, out by five. “Out by five” is a hope.')]);
SRV.DC.rack=c=>VL.menu('Unclaimed','UNCLAIMED AFTER 90 DAYS · SOLD AS SEEN. A dinner jacket, a coat with a fur collar, a sailor’s uniform with somebody else’s name sewn in.',()=>[VL.buy('Something off this rail',14,'It might fit. It fitted somebody',SRV.DC.swap),VL.info('A wedding dress','Not for sale. “She’ll come back for it. They always come back.”')]);
SRV.DC.tailor=c=>VL.menu('Alterations','Pins in, chin up, stand still.',[VL.buy('Sew a button back on',2,'While you wait',()=>pick(['The button is back on. It isn’t your button, but it is a button','She sews it on so tight it will outlive you'],R)),VL.buy('Take your trousers up',6,'Pinned, chalked and done before you’ve put your shoes back on',()=>'Your trousers now stop where your shoes start, as nature intended'),VL.info('Wedding dresses','By appointment, and with a large brandy')]);

VEN.drycleaner={name:'Dry cleaner',door:'the dry cleaner’s',ex:.84,hours:VL.open(8,18),busy:h=>h<8||h>=18?.1:.3+.7*max(exp(-((h-8.7)**2)/1.0),exp(-((h-13)**2)/1.6),exp(-((h-17.2)**2)/1.0)),build(c){
  const open=c.isOpen,h=c.hour,early=!open&&h>=7&&h<8,staff=!open&&(h>=18&&h<19||early),on=open||staff,S=SRV.DC,{x0,x1,z0,z1,W,D}=c;
  // L: the staff door, the WC and the counter's gap on the left (the street door is right of the middle); g points along the counter towards the gap
  const {lx}=SRV.door(c),L=lx>c.cx+.05?true:lx<c.cx-.05?false:SRV.sp(c,[true,false],2),g=L?-1:1,side=L?'left':'right',oside=L?'right':'left';
  const fdep=clamp(D*.42,5.2,6.1),zb=z1-fdep,bd=zb-z0,dx=L?x0+.72:x1-.72,wwall=SRV.sp(c,['grey','white','cream'],3);
  const F=c.room(x0,zb,x1,z1,{name:'shop',floor:SRV.sp(c,['lino','checker','plank','bigtile'],1),wall:SRV.sp(c,['cream','sky','mint','white','butter'],2),light:{kind:'tube',col:'neutral',k:SRV.k(open,staff,1.45),n:SRV.lg(W,fdep,3.0),rot:1}});
  // the workroom behind; across the back the WC and either the machine room (deep units) or a nook the workroom wraps into
  const deep=bd>=6.2,sb=deep?clamp(bd*.3,2.4,2.9):1.95,wcw=1.45,wx0=L?x0:x1-wcw,wx1=wx0+wcw;
  const Wk=c.room(x0,z0+sb,x1,zb,{name:'workroom',floor:'concrete',wall:wwall,light:{kind:'tube',col:'cool',k:on?1.35:.1,n:SRV.lg(W,bd-sb,3.0),rot:1}});
  const wc=c.room(wx0,z0,wx1,z0+sb,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:on?1.0:.15,n:[1,1]}});
  const St=c.room(L?x0+wcw:x0,z0,L?x1:x1-wcw,z0+sb,deep?{name:'machine room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:on?1.1:.15,n:[1,1],rot:1}}:{name:'machine room',floor:'concrete',wall:wwall,light:{kind:'tube',col:'cool',k:on?1.2:.1,n:[1,1],rot:1}});
  const Sr=c.R(St),sx=deep?(L?Sr.x1-.75:Sr.x0+.75):(Sr.x0+Sr.x1)/2;
  c.link(F,Wk,{at:dx,door:true,w:.86}); c.link(Wk,wc,{door:true,w:.72,at:(wx0+wx1)/2});
  if(deep) c.link(Wk,St,{door:true,w:.86,at:sx}); else c.open(Wk,St,{pass:1.0,at:sx});
  // the rail of clothes in plastic across the back of the shop, clear of the staff door; the counter in front of it, its gap by the door
  let rail=null; for(const w0 of [W-1.5,W-1.9,W-2.3]){ const w=min(w0,7.2); if(rail||w<1.6) continue; const xc=L?x1-.06-w/2:x0+.06+w/2; rail=c.fit('srv_rail',F,'back',(xc-x0)/W,{w,key:L?-1:1}); }
  const cl=W-.97,zc=zb+(rail?1.12:.25)+1.0+.3,cxm=L?x1-.01-cl/2:x0+.01+cl/2;
  let ctr=null; for(const dz of [0,-.15,.2,-.3]) if(!ctr) ctr=c.tryPut('counter',cxm,zc+dz,0,{w:cl,d:.6,col:SRV.sp(c,[0x2f5a7a,0x6a2a3a,0x3a5a4a,0x8a6646],4),top:SRV.sp(c,[FM.white,FM.marble,FM.lgrey],5),till:g*.3,keep:true});
  if(ctr){ SRV.on(c,ctr,'srv_spike',-g*(cl/2-.22),-.06,{}); SRV.on(c,ctr,'srv_bell',g*.95,.12,{}); }
  const fz0=ctr?ctr.z+.3:zb+1.4,tz=(s,z)=>SRV.tz(c,F,s,z);
  // the customers' side: a bench under the window, the rail of unclaimed clothes for sale, the price list, a plant
  const seats=[],bO={w:min(1.5,W/2-1.0),back:false,col:SRV.sp(c,[0x8a6646,0x2f5a7a,0x6a2a3a],6)}; for(const t of [L?.72:.28,.5,L?.28:.72]){ const it=c.fit('bench',F,'front',t,bO); if(it){ seats.push(it); break; } }
  if(!seats.length) for(const [s,z] of [[side,z1-.9],[oside,z1-1.0],[side,(fz0+z1)/2]]){ const it=fz0<z-.7?c.fit('bench',F,s,tz(s,z),{...bO,w:1.2,back:true}):null; if(it){ seats.push(it); break; } }
  const rack=SRV.first([[oside,z1-1.55],[side,z1-1.25],[oside,(fz0+z1)/2+.2],[side,(fz0+z1)/2+.2],[oside,z1-.95],[side,z1-.95],[oside,fz0+1.25],[side,fz0+1.25]],([s,z])=>z-.75>fz0+.6&&z+.75<z1-.1?c.fit('rack',F,s,tz(s,z),{w:1.4})||c.fit('rack',F,s,tz(s,z),{w:1.1}):null)
    ||SRV.first([[0,.6],[g*.8,.6],[-g*.8,.6],[0,.9]],([a,b])=>{ const zz=fz0+.9+b; if(zz+.3>z1-1.0) return null; const it=c.tryPut('rack',(x0+x1)/2+a,zz,0,{w:1.1,keep:true}); if(!it) return null; const [p,q]=VL.front(c,it,.45); if(c.canWalk(p,q,.22)&&c.canWalk((x0+x1)/2-a*1.4,zz,.25)) return it; c.drop(it); return null; });
  SRV.hangLook(c,'board',F,[...[(fz0+z1)/2,fz0+.7,fz0+.45,z1-.6,(fz0+z1)/2+.6].flatMap(z=>[[oside,tz(oside,z)],[side,tz(side,z)]]),['front',L?.88:.12],['front',L?.12:.88]],1.3,{w:.8,h:.7,kind:'white'},'Read the price list',S.prices);
  if(rail&&c.H-2.1>.45) c.hang('sign',F,'back',(rail.x-x0)/W,2.12,{w:min(2.4,rail.o.w-.5),h:.32,col:SRV.sp(c,[0x8a1f24,0x23304a,0x2f5a4e],9),ink:0xf4efe6});
  VL.corners(c,'plant',F,{},L?['fl','fr']:['fr','fl']);
  // the machine room (or the nook): the cleaning machine, the boiler, shelves of solvent and hangers
  const Wr=c.R(Wk),wd=Wr.z1-Wr.z0,fT=L?[.12,.3,.48,.66]:[.88,.7,.52,.34];   // fT: along the workroom's front wall, away from the staff door
  const tS=x=>(x-Sr.x0)/(Sr.x1-Sr.x0),eB=tS(L?Sr.x1-.45:Sr.x0+.45),eD=tS(L?Sr.x0+.85:Sr.x1-.85);
  const dcm=SRV.first([[St,'back',eD],[St,'back',.5],[St,'back',eB],[St,side,.5],[St,oside,.5],[Wk,'front',fT[1]],[Wk,oside,.5],[Wk,'back',.5],[Wk,'front',fT[2]]],([r,s,t])=>c.fit('srv_dcm',r,s,t,{col:SRV.sp(c,[0xe4e4dc,0xd8dde0],7),acc:SRV.sp(c,[0x2f6f73,0x8a3f2a,0x2f5d8a],8)}));
  const boiler=SRV.first([[St,'back',eB],[St,oside,.5],[St,'back',eD],[St,side,.5],[St,'back',.5],[St,'front',.15],[St,'front',.85],[Wk,'back',L?.92:.08],[Wk,oside,.12],[Wk,'back',L?.08:.92],[Wk,side,.12],[Wk,oside,.88],[Wk,side,.88]],([r,s,t])=>c.fit('srv_boiler',r,s,t,{}));
  VL.wall(c,'shelf',St,['back',side,oside],{w:1.0,d:.35,h:1.7,goods:'bottles',n:4},[.5,.3,.7,.15,.85]);
  if(deep) VL.corners(c,'trolley',St,{kind:'clean'},['fl','fr','bl','br']);
  // the workroom: the presses down the far side (or along the partition), the ironing, the alterations table, racks of clothes done
  const presses=[],np=clamp(floor(wd/1.45),1,3),pO={col:SRV.sp(c,[0x7d8a90,0x5d7a6a,0x8a8070],10)};
  for(const [s,t] of [...SRV.ts(6,.1,.9).map(t=>[oside,t]),...fT.map(t=>['front',t]),['back',.5],['back',.3],['back',.7]]){ if(presses.length>=np) break; const it=c.fit('srv_press',Wk,s,t,pO); if(it) presses.push(it); }
  let board=SRV.first([[side,.5],[side,.35],[side,.65],['back',L?.35:.65],['back',.5],['front',fT[3]]],([s,t])=>c.fit('srv_ironboard',Wk,s,t,{}));
  if(!board) for(const dz of [0,.4,-.4]) if(!board) board=c.tryPut('srv_ironboard',(Wr.x0+Wr.x1)/2+g*.4,(Wr.z0+Wr.z1)/2+dz,PI/2,{keep:true});
  const sew=SRV.first([[Wk,oside,.5],[Wk,'back',.5],[Wk,side,.5],[Wk,oside,.3],[Wk,oside,.7],[Wk,'back',.3],[Wk,'back',.7],[Wk,side,.3],[Wk,'front',fT[2]],[St,'back',.5],[Wk,side,.7],[Wk,'front',fT[1]],[Wk,'front',fT[3]],[Wk,oside,.15],[Wk,oside,.85],[Wk,'back',.15],[Wk,'back',.85],[St,oside,.5],[St,side,.5],[St,'back',.25],[St,'back',.75],[F,oside,.5]].filter(q=>q[0]!==F||!rack),([r,s,t])=>r===F?(fz0<z1-2.4?c.fit('srv_sewing',r,s,tz(s,fz0+1.2),{}):null):c.fit('srv_sewing',r,s,t,{}));
  const racks=[]; for(const [r,s,t] of [[Wk,'back',.5],[Wk,side,.5],[Wk,'back',.25],[Wk,'back',.75],[Wk,'front',fT[3]],[Wk,'front',fT[2]],[Wk,side,.25],[Wk,side,.75],[St,side,.5],[St,'back',.5]]){ if(racks.length>=2) break; const it=c.fit('rack',r,s,t,{w:1.3}); if(it) racks.push(it); }
  const bask=dcm?SRV.first([1,-1],s=>c.tryPut('srv_basket',...c.at(dcm,s*1.15,.0),dcm.yaw,{keep:true})):null;
  let sort=null; if(W>=6&&wd>=4.4) for(const dz of [0,.35,-.35]) if(!sort) sort=c.tryPut('table',(Wr.x0+Wr.x1)/2-g*.3,(Wr.z0+Wr.z1)/2+dz,PI/2,{w:min(2.0,wd-2.6),d:.85,col:FM.white,keep:true});
  if(sort){ SRV.on(c,sort,'srv_folded',.35,0,{n:2,turn:0}); SRV.on(c,sort,'srv_spike',-.6,.2,{n:6}); }
  SRV.wc(c,wc,SRV.wcl('drycleaner'));
  // what you can press E at
  if(ctr) SRV.over(c,ctr,-g*(cl/2-.3),'Look at the ticket spike',S.spike);
  if(rack) SRV.lkAt(c,rack,'Look through the unclaimed clothes',S.rackShut,{d:.4,menu:open&&S.rack(c)});
  if(rail){ const e=L?-1:1,[kx,kz]=c.at(rail,e*(rail.o.w/2-.05),.55+.42); VL.look(c,kx,kz,'Press the button for the rail',open||staff?S.rail:['You press the button. Nothing. The rail is switched off for the night, and the coats hang where they stopped.'],{r:1.0,sfx:'click'}); }
  if(dcm) VL.lookAt(c,dcm,'Look through the porthole',open?S.dcm:S.dcmOff,{d:.4});
  if(boiler) VL.lookAt(c,boiler,'Look at the boiler',open||early?S.boiler:S.boilerOff,{d:.4});   // (early: warming up)
  if(bask) VL.lookAt(c,bask,'Read the labels on the bags',S.basket,{d:.35,r:1.0});
  // people: the owner at the counter, customers, the pressers, the ironer, the tailor at her machine
  let clerk=null; if(ctr&&on&&!early) clerk=SRV.behind(c,ctr,SRV.p(c,1,'shop',{role:'Dry cleaner',dx:g*.3,lines:open?S.clerk:S.late,menu:open?S.menu(c):null,verb:'Talk to',poseFn:open?null:SRV.arms}));
  if(ctr&&!clerk) SRV.over(c,ctr,g*.95,'Ring the bell',on?S.bell:S.bellShut,{sfx:'ping'});
  const pressing=[]; if(open||early) presses.forEach((p,i)=>{ if(i>1||!(early?i===0:c.chance(i?.5:.9))) return; const q=SRV.before(c,p,.4,[0,.25,-.25],(x,z)=>SRV.clear(c,x,z,.75)); if(q){ c.npc(SRV.p(c,30+i,'presser',{role:'Presser',x:q[0],z:q[1],yaw:atan2(p.x-q[0],p.z-q[1]),pose:'work',lines:early?S.early:S.presser})); pressing.push(p); } });
  for(const p of presses) if(!pressing.includes(p)){ if(open) SRV.lookFree(c,p,'Watch the press',S.press,{d:.45,sfx:'whoosh'}); else SRV.lookFree(c,p,'Look at the press',S.pressOff,{d:.45}); break; }
  let ironer=null; if(board&&open&&c.chance(.65)){ const q=SRV.before(c,board,.38,[-.2,0,.2],(x,z)=>SRV.clear(c,x,z,.75)); if(q) ironer=c.npc(SRV.p(c,35,'presser',{role:'Presser',x:q[0],z:q[1],yaw:atan2(board.x-q[0],board.z-q[1]),pose:'work',lines:S.ironer})); }
  if(board&&!ironer) SRV.lookFree(c,board,'Look at the ironing',open?S.ironing:S.ironOff,{d:.45});
  if(sort&&open&&c.chance(.35+.4*c.busy)){ const q=SRV.before(c,sort,.38,[0,.3,-.3],(x,z)=>SRV.clear(c,x,z,.75)); if(q) c.npc(SRV.p(c,37,'presser',{role:'Sorter',x:q[0],z:q[1],yaw:atan2(sort.x-q[0],sort.z-q[1]),pose:'work',lines:S.sorter})); }
  let tailor=null; if(sew&&open) tailor=SRV.sitAs(c,sew,0,SRV.p(c,40,'clerk',{role:'Seamstress',lines:S.tailor,menu:S.tailor(c),verb:'Talk to'}),SRV.sew);
  if(open){ if(ctr&&c.chance(.45+.45*c.busy)){ const p=SRV.before(c,ctr,.45,[-g*.55,-g*.8,g*1.25,-g*.3],(x,z)=>SRV.clear(c,x,z,.8)); if(p) c.npc(SRV.p(c,10,c.chance(.3)?'old':'civvy',{role:'Customer',x:p[0],z:p[1],yaw:atan2(p[0]-p[0],ctr.z-p[1]),pose:'stand',lines:S.cust})); }
    for(const b of seats) for(let i=0;i<b.seats.length;i++) if(c.chance(.2+.5*c.busy)) SRV.sitAs(c,b,i,SRV.p(c,12+i,c.chance(.35)?'old':'civvy',{role:'Customer',lines:S.wait}),c.chance(.5)?SRV.read:SRV.lap);
    if(rack&&c.chance(.15+.3*c.busy)){ const p=SRV.before(c,rack,.42,[.55,-.55],(x,z)=>SRV.clear(c,x,z,.7)); if(p) c.npc(SRV.p(c,16,'civvy',{role:'Customer',x:p[0],z:p[1],yaw:atan2(rack.x-p[0],rack.z-p[1]),poseFn:SRV.look2,lines:['Ninety days and nobody came for this coat. It’s a good coat. What happened to them?','I came in for my shirts and I’m looking at a stranger’s dinner jacket. It’s my size. That’s a sign.']})); } }
  // steam off the presses and the iron
  const puffs=[...pressing.map(p=>[p,.0,.05,1.08,.5]),...(ironer?[[board,-.36,0,.95,.25]]:[]),...(on&&!pressing.length&&presses[0]?[[presses[0],0,.05,1.08,.2]]:[])];
  if(on&&puffs.length){ let next=0,i=0; c.animate(t=>{ if(t<next) return; next=t+.3+R()*.45; const [it,px,pz,y,s]=puffs[i++%puffs.length],[lx2,lz2]=c.at(it,px+(R()-.5)*.8*s,pz+(R()-.5)*.25),[X,Y,Z]=c.wp(lx2,lz2,y); fx.puff(X,Y,Z,.3+s*.4,.97,.22+s*.15,1.8,.45,0,0); }); }
  VL.seats(c,seats,1); if(sew&&!tailor) VL.seats(c,[sew],1,'Sit at the sewing machine');
  if(!on) VL.look(c,(x0+x1)/2,fz0+1.0,'Look at the rail in the dark',S.shut,{r:1.1});
}};

// ================================================================ bank: Harbor Credit. The banking hall, the teller windows behind glass, the queue between the ropes, the vault at the back
// the teller line: a panelled counter with a glass screen over it (frames, a speaking grille and a deal tray at each window), the tellers'
// desks and high chairs behind it, all in one piece against the wall (o.n windows, 1.4 m each; o.lit: which window numbers are lit)
FURN.srv_teller={w:4.2,d:1.5,h:2.15,col:o=>[[0,0,(o.n||3)*.7,.75,2.15]],seats:o=>Array.from({length:o.n||3},(_,i)=>[(i-((o.n||3)-1)/2)*1.4,-.3,0,.66]),build(m,o,it,c){
  const n=o.n||3,hw=n*.7,W=fc(o.col||0x6b4630,'PLANK'),Wd=fc(mulc(W.c,.82),'PLANK'),T=fc(o.top||FM.marble),Fr=fc(o.frame||0xc9a24a,'GLOSS',{a:.5}),Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),r=rg(c),lit=o.lit||[];
  m.box(0,0,.6,hw,1.0,.15,W); m.box(0,1.0,.6,hw+.02,.04,.17,T,0,63); m.box(0,0,.751,hw,.1,.004,FM.black,0,1);                                   // the customers' counter
  m.box(0,0,.22,hw,.9,.2,Wd); m.box(0,.9,.22,hw,.03,.21,FM.lgrey,0,63);                                                                       // the tellers' desk behind it
  m.box(0,1.04,.45,hw,.03,.02,Fr,0,63); m.box(0,2.06,.45,hw,.09,.03,Fr,0,63);                                                                 // the glass: bottom rail, top rail
  for(let k=0;k<=n;k++) m.box(-hw+k*1.4,1.04,.45,.022,1.04,.022,Fr,0,63);
  for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*1.4,on=!!lit[i]; m.box(x,1.07,.45,.678,.99,.003,FM.clear,0,3);                                  // the glass itself
    for(const [a,b,y0,y1] of [[-.45,-.25,1.12,1.95],[-.3,-.18,1.2,1.6]]){ const P=[[x+a,y0],[x+a+.03,y0],[x+b+.03,y1],[x+b,y1]]; m.q([P[0][0],P[0][1],.452],[P[1][0],P[1][1],.452],[P[2][0],P[2][1],.452],[P[3][0],P[3][1],.452],Gs); m.q([P[3][0],P[3][1],.448],[P[2][0],P[2][1],.448],[P[1][0],P[1][1],.448],[P[0][0],P[0][1],.448],Gs); }
    m.tube([x,1.45,.44],[x,1.45,.46],.06,10,FM.chrome); m.blob(x,1.45,.45,.052,.052,.006,FM.dgrey,1,0,1,1);                                // the speaking grille
    m.box(x,.99,.45,.17,.03,.13,FM.chrome,0,63);                                                                                               // the deal tray under the glass
    m.box(x,2.08,.482,.1,.05,.003,on?{c:[1,.82,.35],m:MAT.GLOW,p:14}:fc(0x3a3a3a),0,1);                                                       // the window number, lit when open
    if(!on) m.box(x,1.08,.47,.2,.09,.004,fc(0x8a1f24),0,63);                                                                                  // POSITION CLOSED
    m.box(x+.38,.93,.25,.17,.25,.025,FM.dgrey); m.box(x+.38,.96,.224,.15,.2,.002,{c:[.5,.8,1],m:MAT.SCREEN,s:9,q:1},0,2);                       // a screen, facing the teller
    m.box(x-.3,.93,.2,.1,.01,.14,FM.paper,.2,63); m.box(x-.05,.93,.1,.03,.07,.03,FM.dark); m.box(x+.05,.82,.4,.2,.08,.02,FM.dgrey,0,63);        // papers, the stamp, the cash drawer
    const sx=x,sz=-.3; m.cyl(sx,0,sz,.18,.2,.03,8,FM.dgrey); m.tube([sx,.03,sz],[sx,.6,sz],.025,6,FM.chrome); m.tube([sx,.24,sz],[sx,.26,sz],.15,10,FM.chrome); m.box(sx,.6,sz,.2,.06,.19,fc(o.seat||0x2f3a4a)); m.box(sx,.66,sz-.18,.18,.3,.03,fc(o.seat||0x2f3a4a)); } }};
// a rack of leaflets on the wall
FURN.srv_leaflets={w:.62,d:.08,h:.72,col:false,build(m,o,it,c){ const r=rg(c),w=o.w||.62; m.box(0,0,0,w/2,.72,.02,fc(o.col||0x23304a),0,63);
  for(let j=0;j<3;j++) for(let i=0;i<3;i++){ const x=-w/2+.11+i*(w-.22)/2,y=.04+j*.23; m.box(x,y+.02,.03,.08,.16,.006,fc(GOODS[floor(r()*GOODS.length)]),0,63); m.box(x,y+.12,.037,.06,.012,.001,FM.white,0,1); m.box(x,y,.04,.09,.07,.008,FM.chrome,0,63); } }};
// the slip desk: a standing desk with a sloping top, pigeonholes of slips, pens on chains
FURN.srv_slipdesk={w:1.2,d:.62,h:1.2,front:.55,col:[[0,0,.6,.31,1.2]],build(m,o,it,c){ const W=fc(o.col||0x6b4630,'PLANK'),T=fc(o.top||FM.marble),r=rg(c);
  m.box(0,0,0,.36,.04,.26,FM.dgrey); m.box(0,.04,0,.24,.98,.18,W); m.box(0,1.0,.3,.6,.04,.012,W);
  m.q([-.6,1.03,.31],[.6,1.03,.31],[.6,1.12,-.24],[-.6,1.12,-.24],T); m.q([.6,1.03,.31],[-.6,1.03,.31],[-.6,1.02,.31],[.6,1.02,.31],W); m.box(0,1.02,-.27,.6,.16,.04,W);
  for(let i=0;i<4;i++){ const x=-.45+i*.3; m.box(x,1.12,-.25,.12,.05,.02,[FM.paper,fc(0xf2c4c8),fc(0xc9e3f0),FM.cream][i],0,63); }
  for(const s of [-1,1]){ m.tube([s*.3,1.08,0],[s*.38,1.08,.08],.008,4,FM.black); m.tube([s*.3,1.08,0],[s*.3,1.13,-.22],.003,3,FM.chrome); }
  m.box(-.2,1.07,.12,.1,.002,.07,FM.paper,.3,63); }};
// the wall of safe deposit boxes: rows of little steel doors, two keyholes each
FURN.srv_boxes={w:2.0,d:.45,h:2.1,build(m,o){ const w=o.w||2.0,hw=w/2,S=fc(0xa7acae,'GLOSS',{a:.45}),B=fc(0x8d9396,'GLOSS',{a:.4}),n=max(3,round(w/.22)),cw=w/n; m.box(0,0,0,hw,2.1,.22,S);
  for(let i=0;i<n;i++) for(let j=0;j<8;j++){ const x=-hw+(i+.5)*cw,y=.08+j*.25; m.box(x,y,.221,cw/2-.008,.23,.004,B,0,1); m.box(x-.035,y+.12,.226,.007,.014,.002,FM.black,0,1); m.box(x+.035,y+.12,.226,.007,.014,.002,FM.black,0,1); m.box(x,y+.05,.226,.03,.012,.002,FM.brass,0,1); } }};
// a vault door set in the wall: the steel frame, the round door, the wheel, the hinges, the time lock
FURN.srv_vault={w:2.2,d:.45,h:2.3,front:.7,col:[[0,0,1.1,.22,2.3]],build(m,o){ const S=fc(0x9aa2a6,'GLOSS',{a:.5}),C=FM.chrome,K=fc(0x4a4f52,'GLOSS',{a:.3}),z=-.22;
  m.box(0,0,z+.03,1.1,2.3,.03,K); m.tube([0,1.15,z+.06],[0,1.15,z+.3],1.02,24,S); m.blob(0,1.15,z+.3,1.0,1.0,.04,S,1,0,1,1); m.tube([0,1.15,z+.33],[0,1.15,z+.36],.94,24,C);
  for(let i=0;i<6;i++){ const a=i/6*TAU; m.tube([0,1.15,z+.4],[cos(a)*.38,1.15+sin(a)*.38,z+.42],.03,5,C); } m.tube([0,1.15,z+.4],[0,1.15,z+.44],.38,20,C,.36);
  m.tube([0,1.15,z+.34],[0,1.15,z+.44],.12,12,K); m.blob(0,1.15,z+.44,.12,.12,.02,K,1,0,1,1); m.box(1.02,.45,z+.2,.06,.22,.08,K); m.box(1.02,1.6,z+.2,.06,.22,.08,K);
  m.box(-.5,1.9,z+.34,.17,.07,.008,FM.brass,0,63); m.box(.5,.5,z+.34,.1,.1,.012,K,0,63); m.tube([.5,.6,z+.36],[.5,.6,z+.37],.05,10,FM.white); }};
// a 'please wait here' sign on a brass post; banknotes in bands and a counting machine, for a desk top
FURN.srv_qsign={w:.4,d:.4,h:1.45,col:[[0,0,.14,.14,1.45]],build(m,o){ m.cyl(0,0,0,.15,.16,.03,10,FM.brass); m.tube([0,.03,0],[0,1.1,0],.022,6,FM.brass); m.box(0,1.08,0,.2,.32,.015,fc(o.col||0x23304a),0,63); for(const s of [1,-1]){ m.box(0,1.28,s*.016,.15,.04,.002,FM.cream,0,s>0?1:2); m.box(0,1.18,s*.016,.12,.025,.002,FM.cream,0,s>0?1:2); } }};
FURN.srv_notes={w:.6,d:.4,h:.2,col:false,build(m,o,it,c){ const r=rg(c),N=[0x6b8f6a,0x9a8a5a,0x5d7a9a];
  for(let i=0;i<4;i++){ const x=-.25+i*.11,k=2+floor(r()*5),C=fc(N[floor(r()*3)]); for(let j=0;j<k;j++) m.box(x,j*.016,-.05,.045,.015,.075,C,(r()-.5)*.06,63); m.box(x,k*.008-.01,-.05,.047,.02,.02,FM.paper,0,63); }
  m.box(.2,0,.06,.11,.13,.1,FM.lgrey); m.box(.2,.13,.06,.06,.01,.06,FM.dgrey,0,63); m.box(.2,.09,.161,.06,.025,.002,{c:[.4,1,.5],m:MAT.SCREEN,s:4,q:1},0,1); }};

SRV.tell=(P,q)=>{ poseSit(P); P.la=P.ra=-.7; P.lf=P.rf=-1.1; P.las=-.15; P.ras=-.15; P.hx=.12; P.ra=-.7+.06*sin(GAME.t*1.7+q.off*4); };
SRV.BK={
  teller:['Next, please. No, not you. Well. Yes, you.','We close at half past four. The clock closes at four twenty-eight.','I count money all day. At night I count sheep. They’re less trouble.','Have you got your passbook? Without the book you’re a stranger with an opinion.','Coins in bags of a hundred, please. Not in a sock. We’ve had socks.','Smile for the camera. There’s always a camera.'],
  queue:['This queue moved once this morning. We all cheered.','I’m paying in the church roof money. Forty-one dollars and a button. The button was a mistake.','Third time this week. They know me by name. They still ask for identification.','I’ve been in this queue so long my parking’s turned into a fine.','My grandfather opened an account here in 1931. They still have his signature on file. He’s still overdrawn.','I just want to change a fifty. You’d think I’d asked for a kidney.'],
  window:['Could you count it again? I counted forty. You counted thirty-nine. One of us is wrong and it isn’t me.','It’s my pension day. I come in, I take it out, I put some back. It’s the only exercise I get.'],
  guard:['Keep your hands where I can see them. Not like that. Normally.','Nobody’s robbed this bank since 1957. They got as far as the harbour. The tide was in.','I stand here. Sometimes I stand over there. It’s a living.','The vault’s on a time lock. Not even the manager can open it. Especially not the manager.'],
  vaultguard:['Step back from the vault, please. Further. Thank you. Bit further.','Eleven tons of door. I’ve leaned on it for twenty years and it’s never once leaned back.'],
  manager:['Harbor Credit has kept the island’s money dry since 1887. Through two floods, a fire and my predecessor.','Our interest rates are very interesting. I won’t bore you with them.','Sit down, sit down. Not that chair. That one’s for people I like.','A bank is like a lighthouse. People only notice it when it isn’t there.'],
  clerk:['I balance the books. Some days they balance me.','Today’s float is out by eleven cents. Nobody goes home until it’s found.','Stamp, sign, file. Stamp, sign, file. In thirty years I’ve filed a small forest.'],
  vault:['The vault door weighs eleven tons and runs on a time lock. It opens at half past nine and shuts at half past four, and there is nothing anybody can say to it.','A brass plate on the vault door: “MADE IN GLASGOW, 1912. PROOF AGAINST FIRE, FLOOD AND IMPATIENCE.”'],
  boxes:['Two hundred little steel doors, each with two keyholes: one for you, one for the bank. Nobody trusts anybody. That’s banking.','Box 114 is paid up until 2090. Nobody knows who rents it. Sometimes it ticks.','A label on a box: “GRANDMA’S TEETH AND WILL. DO NOT MIX UP.”'],
  leaflets:['A leaflet: “SAVING FOR A RAINY DAY? ON CINDER BAY, EVERY DAY IS A RAINY DAY.”','A leaflet: “YOUR FIRST BOAT LOAN: SAIL AWAY WITH HARBOR CREDIT” (terms and conditions apply, tide permitting).','A leaflet: “PENSIONS: THINK ABOUT IT LATER. BUT NOT TOO MUCH LATER.”','A leaflet with a cartoon seagull in a top hat: “SAMMY SAYS SAVE!” Sammy looks like he has never saved anything.'],
  slips:['Paying-in slips, withdrawal slips, and a pen on a chain. The chain is longer than the pen.','Somebody has filled in a slip for ONE MILLION DOLLARS and drawn a smiley face. Nobody has had the heart to throw it away.'],
  rates:['TODAY’S RATES · SAVINGS 1.2% · LOANS 11.9% · MAINLAND DOLLAR 0.97 · BUTTONS: NOT ACCEPTED','The rates board flickers. Interest goes up a little. Yours goes down a lot.'],
  closed:['POSITION CLOSED · PLEASE USE ANOTHER WINDOW. Behind the glass an empty chair sits facing you, very politely.'],
  portrait:['A portrait of the founder, Josiah Harbor, in oils: mutton-chop whiskers, one hand on a ledger, the other on his wallet.','Under the portrait a plaque: “NEITHER A BORROWER NOR A LENDER BE. EXCEPT AT 11.9%.”'],
  shut:['Closed. Behind the glass the teller windows are dark, and somewhere the vault’s time lock ticks quietly to itself.','The bank is shut. A single desk lamp burns in the back. Banks never really sleep; they just stop talking to you.'],
  night:['We’re closed. Come back at nine. No, you can’t see the vault. Nobody sees the vault. I haven’t seen the vault.','Night shift. Me, the alarm and the clock. The clock’s the best company.'],
  early:['We open at nine, love. I’m still counting the float.','Not till nine. The vault’s on a timer, and it’s stricter than the manager.'],
  late:['We’re closed, love. The doors are locked for the public; I’m only here to balance the drawer.','Back tomorrow at nine. The vault’s shut and it’s not opening for anyone, me included.'],
};
SRV.BK.bal=()=>`“Your balance is ${PL.cash} dollars.” She turns the screen round so you can see it, then turns it back before you can.`;
SRV.BK.menu=c=>VL.menu(c.name||'Harbor Credit','Window open. Please have your passbook ready.',()=>[
  VL.free('Check your balance','She looks it up',SRV.BK.bal),
  VL.free('Order a chequebook','Six to eight weeks',()=>'“Six to eight weeks.” She says it like a weather forecast.'),
  VL.buy('Change a soggy note for a dry one',1,'A dollar fee. Your note was wet; this one is dry',()=>'She takes your soggy note with two fingers and gives you a crisp one. It is a very small kindness, and it costs a dollar'),
  VL.info('Withdraw cash','“Everything you have is in your pocket, sir. That’s the account.”'),...bnkJarRow(),
  VL.info('Open an account','“See the manager. Bring two letters with your address on, and a good reason.”')]);
SRV.BK.mgr=c=>VL.menu('The manager','Harbor Credit, since 1887.',[
  VL.free('Ask about a loan','He steeples his fingers',()=>'“A loan. Of course. And what would you be offering as security? A boat? A house? A kidney?” He writes something down and underlines it twice.'),
  VL.free('Open a savings account','Six forms, two signatures',()=>'You sign eleven times. He gives you a pen with the bank’s name on it. You may keep the pen. “For the saving itself, use the jar in the Bay Bank app. We pay it out here.”'),
  VL.info('An overdraft','“We don’t do overdrafts. We do disappointment, very politely.”')]);
SRV.BK.atm=c=>VL.menu('Cash machine','PLEASE INSERT YOUR CARD. THANK YOU. PLEASE WAIT.',()=>[
  VL.free('Check your balance','On screen',()=>`AVAILABLE BALANCE: $${PL.cash}. The machine thinks about this for a moment, then adds: HAVE A NICE DAY.`),
  VL.free('Print a mini statement','Small, curly, faintly warm',()=>`The machine prints a curl of paper: BALANCE $${PL.cash}. On the back, an advert for loans.`),
  VL.info('Withdraw cash','SORRY. YOUR MONEY IS ALREADY IN YOUR POCKET.'),...bnkJarRow()]);

VEN.bank={name:'Bank',door:'the bank',ex:.85,hours:VL.open(9,16.5),busy:h=>h<9||h>=16.5?.1:.35+.65*max(exp(-((h-9.6)**2)/1.0),exp(-((h-12.6)**2)/1.4),exp(-((h-16)**2)/.6)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=8&&h<9||h>=16.5&&h<17.5),on=open||staff,S=SRV.BK,{x0,x1,z0,z1,W,D}=c;
  // L: the staff door on the left (the street door is right of the middle); g points along the teller line towards it
  const {lx}=SRV.door(c),L=lx>c.cx+.05?true:lx<c.cx-.05?false:SRV.sp(c,[true,false],2),g=L?-1:1,side=L?'left':'right',oside=L?'right':'left';
  const hd=clamp(D*.5,5.0,7.0),zt=z1-hd,bd=zt-z0,vd=clamp(bd*.3,1.6,2.2),zv=z0+vd,hasM=W>=6.4,Mw=hasM?clamp(W*.4,2.6,3.4):0,tx0=L?x0:x0+Mw,tx1=L?x1-Mw:x1;
  const H=c.room(x0,zt,x1,z1,{name:'banking hall',floor:SRV.sp(c,['terrazzo','checker','stone'],1),wall:SRV.sp(c,['cream','sage','butter','wood'],2),light:{kind:SRV.sp(c,['pendant','globe','panel'],3),col:'warm',k:SRV.k(open,staff,1.5),n:SRV.lg(W,hd,3.0)}});
  const T=c.room(tx0,zv,tx1,zt,{name:'back office',floor:'greycarpet',wall:'cream',light:{kind:'panel',col:'neutral',k:on?1.3:.1,n:SRV.lg(tx1-tx0,zt-zv,3.0)}});
  const M=hasM?c.room(L?tx1:x0,zv,L?x1:tx0,zt,{name:'manager’s office',floor:SRV.sp(c,['carpet','greencarpet','bluecarpet'],4),wall:SRV.sp(c,['wood','sage','oxblood'],5),light:{kind:'pendant',col:'warm',k:on?1.15:.15,n:[1,1]}}):null;
  const V=c.room(x0,z0,x1,zv,{name:'strongroom',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:on?1.1:.12,n:[max(1,round(W/3)),1],rot:1}});
  const dx=L?tx0+.72:tx1-.72; c.link(H,T,{at:dx,door:true,w:.9}); c.link(T,V,{at:dx,door:true,w:.9});
  let mr=null; if(M!==null){ mr=c.R(M); c.link(H,M,{at:(mr.x0+mr.x1)/2,door:true,w:.9}); }
  // the teller line along the hall's back wall in front of the back office; which windows are open is settled first (their numbers light)
  const span=(tx1-tx0)-1.5,n=clamp(floor(span/1.4),1,4),lit=Array.from({length:n},(_,i)=>open&&(i===0||c.chance(.4+.45*c.busy))),cxT=L?tx1-.05-n*.7:tx0+.05+n*.7;
  const tel=c.fit('srv_teller',H,'back',(cxT-x0)/W,{n,w:n*1.4,lit,col:SRV.sp(c,[0x6b4630,0x553a28,0x2f3a4a],6),frame:SRV.sp(c,[0xc9a24a,0xdfe3e4],7)});
  const tf=tel?tel.z+.77:zt+.4,tz=(s,z)=>SRV.tz(c,H,s,z);
  if(tel&&c.H-2.2>.4) c.hang('sign',H,'back',(tel.x-x0)/W,2.22,{w:min(2.6,n*1.4-.4),h:.34,col:SRV.sp(c,[0x23304a,0x2f5a4e,0x6a2a3a],8),ink:0xe8d9a8});
  // the queue: a lane between two ropes in front of the windows (one rope in a shallow hall), its head at the staff door's end
  const rw=clamp(W-3.2,1.6,3.2),rx=(x0+x1)/2-g*.25,two=z1-tf>=4.9,zA=tf+1.25,zB=zA+.95,ropes=[];
  for(const z of two?[zA,zB]:[zA+.3]){ const it=c.tryPut('rope',rx,z,0,{w:rw,keep:true}); if(it) ropes.push(it); }
  const qs=ropes.length?c.tryPut('srv_qsign',rx+g*(rw/2+.3),ropes[0].z,0,{keep:true,col:SRV.sp(c,[0x23304a,0x2f5a4e,0x6a2a3a],8)}):null;
  // the hall: cash machines, leaflets, the slip desk, the rates, chairs to wait for the manager, plants
  const atm=SRV.first([[oside,z1-1.1],[side,z1-1.1],[oside,(tf+z1)/2+.5],[side,(tf+z1)/2+.5],[oside,(tf+z1)/2],[oside,z1-1.6],[side,(tf+z1)/2],[oside,tf+.9],[side,tf+.9]],([s,z])=>c.fit('atm',H,s,tz(s,z),{}));
  const slip=SRV.first([[side,(tf+z1)/2],[oside,(tf+z1)/2],[side,tf+1.2],[oside,tf+1.2]],([s,z])=>c.fit('srv_slipdesk',H,s,tz(s,z),{col:SRV.sp(c,[0x6b4630,0x553a28,0x2f3a4a],6)}));
  const leaf=SRV.hangLook(c,'srv_leaflets',H,[...[tf+.6,(tf+z1)/2+.9,z1-.8,tf+1.8].flatMap(z=>[[oside,tz(oside,z)],[side,tz(side,z)]])],.95,{w:.62},'Take a leaflet',S.leaflets);
  SRV.hangLook(c,'screenwall',H,[...[tf+.8,(tf+z1)/2,z1-1.4,tf+1.4,z1-2.1,tf+.4].flatMap(z=>[[side,tz(side,z)],[oside,tz(oside,z)]]),['back',.08],['back',.92],['front',.5],['front',.2],['front',.8]],1.4,{w:1.0,h:.56,text:true,tint:[.5,1,.6],s:5},'Read the rates',S.rates)||SRV.hangLook(c,'screenwall',H,[...[tf+.8,(tf+z1)/2,z1-1.4].flatMap(z=>[[side,tz(side,z)],[oside,tz(oside,z)]])],1.75,{w:.8,h:.45,text:true,tint:[.5,1,.6],s:5},'Read the rates',S.rates);   // (higher up, over whatever stands there)
  const wait=hasM?SRV.first([[oside,tf+.7],[oside,tf+1.4],['front',L?.15:.85]],([s,z])=>c.fit('waiting',H,s,s==='front'?z:tz(s,z),{n:2,col:SRV.sp(c,[0x6a2a3a,0x2f3a4a,0x2f5a4e],9)})):null;
  VL.corners(c,'bigplant',H,{},L?['fl','fr']:['fr','fl']);
  // the adviser's desk in the hall when there is no office for the manager
  let adv=null,advChair=null; if(!hasM) for(const [s,z] of [[oside,tf+1.0],[side,z1-1.4],[oside,z1-1.5]]){ if(adv) break; const it=c.fit('desk',H,s,tz(s,z),{w:1.2,d:.65}); if(!it) continue; const [ax,az]=c.at(it,0,.66),ch=c.tryPut('chair',ax,az,it.yaw+PI,{keep:true,into:it,col:FM.walnut,seat:0x6a2a3a}); if(ch){ adv=it; advChair=ch; c.put('computer',...c.at(it,.3,-.08),it.yaw,{y:.76}); } else c.drop(it); }
  // the back office: the vault door on its back wall, desks, filing, the safe, a copier
  const Tr=c.R(T),tvx=L?(tx0+1.5+tx1)/2:(tx0+tx1-1.5)/2;
  const vault=c.fit('srv_vault',T,'back',(tvx-tx0)/(tx1-tx0),{})||c.fit('srv_vault',T,oside,.5,{});
  const desks=[]; for(const [s,t] of [[oside,.5],[side,.45],[oside,.25],[oside,.75],['front',L?.2:.8]]){ if(desks.length>=2) break; const it=c.fit('desk',T,s,t,{w:1.2,d:.65}); if(!it) continue; const [ax,az]=c.at(it,0,.66); const ch=c.tryPut('officechair',ax,az,it.yaw+PI,{keep:true,into:it}); if(!ch){ c.drop(it); continue; } desks.push([it,ch]); c.put('computer',...c.at(it,.3,-.1),it.yaw,{y:.76}); }
  if(desks[0]) SRV.on(c,desks[0][0],'srv_notes',-.25,0,{});
  VL.wall(c,'filing',T,[side,oside,'back'],{},[.2,.8,.5]); VL.wall(c,'safe',T,['back',oside,side],{},[L?.85:.15,.5,.2,.8]); VL.wall(c,'copier',T,[side,oside,'front'],{},[.5,.3,.7]);
  // the manager's office: the desk facing the door, the manager's chair behind it, two chairs in front, the books, the founder
  let mdesk=null,mchair=null,mvis=[]; if(M!==null){ const mz=mr.z0+1.15,mx=(mr.x0+mr.x1)/2; for(const dz of [0,.25,.5]) if(!mdesk) mdesk=c.tryPut('desk',mx,mz+dz,PI,{w:1.4,d:.7,col:FM.walnut,keep:true});
    if(mdesk){ mchair=c.tryPut('officechair',...c.at(mdesk,0,.66),0,{col:0x5a2a22,keep:true,into:mdesk}); for(const s of [-1,1]){ const ch=c.tryPut('chair',...c.at(mdesk,s*.38,-.78),PI,{col:FM.walnut,seat:0x2f5a4e,keep:true}); if(ch) mvis.push(ch); } c.put('computer',...c.at(mdesk,-.4,.1),PI,{y:.76}); }
    VL.wall(c,'bookcase',M,[side,oside,'back'],{w:1.0,h:1.9},[.5,.3,.7]); VL.corners(c,'plant',M,{},['fl','fr','bl','br']); VL.corners(c,'globe',M,{},['bl','br','fl','fr']); }
  const pT=[[oside,.5],[side,.5],[oside,.3],[oside,.7],[side,.3],[side,.7]].map(([s,t])=>[T,s,t]);
  const portrait=SRV.first(M!==null?[[M,'back',.5],[M,oside,.5],[M,side,.5],[M,'back',.3],[M,'back',.7],...pT]:[...[(tf+z1)/2,tf+.55,z1-.7,tf+1.5,z1-1.6].flatMap(z=>[[H,side,tz(side,z)],[H,oside,tz(oside,z)]]),...pT],([r,s,t])=>SRV.hangLook(c,'picture',r,[[s,t]],1.45,{w:.6,h:.8,frame:0xa8862f},'Look at the founder’s portrait',S.portrait));
  // the strongroom: safe deposit boxes round the walls, a table to open them on
  const boxes=[]; for(const [s,t,w] of [['back',.5,min(3.0,W-1.2)],['back',.5,2.0],[oside,.5,min(2.0,vd-.3)]]){ if(boxes.length) break; const it=c.fit('srv_boxes',V,s,t,{w}); if(it) boxes.push(it); }
  const vt=c.tryPut('table',(x0+x1)/2+g*.2,z0+vd*.62,0,{w:1.0,d:.5,col:FM.steel,keep:true});
  // what you can press E at
  if(atm) VL.on(c,atm,'Use the cash machine',{d:.42,menu:S.atm(c)});
  if(slip) VL.lookAt(c,slip,'Fill in a slip',S.slips,{d:.42});
  if(tel) lit.forEach((on2,i)=>{ if(!on2&&!(i===0&&!open)) SRV.over(c,tel,(i-(n-1)/2)*1.4,'Read the sign in the window',S.closed,{d:.42}); });
  if(vault) SRV.lookFree(c,vault,'Look at the vault door',S.vault,{d:.5,gap:.9});
  if(boxes[0]) VL.lookAt(c,boxes[0],'Look at the safe deposit boxes',S.boxes,{d:.45});
  // people: the tellers behind the glass, the queue, a guard by the door, the manager, the back office, the vault guard
  const tellers=[]; if(tel) lit.forEach((l,i)=>{ if(!l) return; const p=SRV.sitAs(c,tel,i,SRV.p(c,1+i,'clerk',{role:'Teller',lines:S.teller,menu:S.menu(c),verb:'Talk to'}),SRV.tell); if(p) tellers.push(i); });
  if(tel&&!tellers.length&&staff) SRV.sitAs(c,tel,0,SRV.p(c,1,'clerk',{role:'Teller',lines:SRV.shutL(c,S)}),SRV.tell);
  if(open){
    // the queue, facing its head; someone at a window that has a teller (not the first, which the player can always get to)
    if(ropes.length){ const lz=two?(zA+zB)/2:zA+.3+.5,k=floor(1+c.busy*3.2); for(let i=0;i<k;i++){ const x=rx+g*(rw/2-.3-i*.68); if(abs(x-rx)>rw/2) break; const p=SRV.near(c,x,lz,.24); if(p&&abs(p[1]-lz)<.3&&SRV.clear(c,p[0],p[1],.6)) c.npc(SRV.p(c,20+i,c.chance(.3)?'old':'civvy',{role:'Customer',x:p[0],z:p[1],yaw:g>0?PI/2:-PI/2,pose:'stand',lines:S.queue})); } }
    for(const i of tellers.slice(1)){ if(!c.chance(.4+.4*c.busy)) continue; const p=SRV.before(c,tel,.42,[(i-(n-1)/2)*1.4],(x,z)=>SRV.clear(c,x,z,.7)); if(p) c.npc(SRV.p(c,30+i,c.chance(.4)?'old':'civvy',{role:'Customer',x:p[0],z:p[1],yaw:PI,pose:'stand',lines:S.window})); }
    if(wait) for(let i=0;i<wait.seats.length;i++) if(c.chance(.3*c.busy)) SRV.sitAs(c,wait,i,SRV.p(c,40+i,'suit',{role:'Customer',lines:['I’m seeing the manager about a loan. I’ve brought my best shoes and my worst news.','Eleven o’clock appointment. It’s twenty past. In a bank, that’s still early.']}),SRV.lap); }
  let guard=null; if(on){ const gx=lx+(L?-1.1:1.1),p=SRV.near(c,gx,z1-1.0,.26); if(p&&SRV.clear(c,p[0],p[1],.7)) guard=c.npc(SRV.p(c,50,'guard',{role:'Guard',x:p[0],z:p[1],yaw:PI+(L?.4:-.4),poseFn:SRV.arms,lines:open?S.guard:SRV.shutL(c,S)})); }
  else if(c.chance(.75)){ const p=VL.spot(c,H); if(p&&SRV.clear(c,p[0],p[1],.8)) c.npc(SRV.p(c,51,'guard',{role:'Night guard',x:p[0],z:p[1],yaw:c.rr(-PI,PI),poseFn:SRV.arms,lines:S.night})); }
  if(vault&&on){ const p=SRV.before(c,vault,.35,[g*1.35,-g*1.35,g*1.1],(x,z)=>SRV.clear(c,x,z,.7)); if(p) c.npc(SRV.p(c,52,'guard',{role:'Guard',x:p[0],z:p[1],yaw:vault.yaw+(g>0?-.5:.5),poseFn:SRV.arms,lines:S.vaultguard})); }
  const bossDesk=!hasM&&!adv&&desks.length?desks[desks.length-1]:null,boss=mchair||advChair||(bossDesk&&bossDesk[1]);    // no office and no room for a desk in the hall: the manager works in the back office
  if(on) desks.forEach(([d,ch],i)=>{ if(bossDesk&&ch===bossDesk[1]&&open) return; if(i&&!c.chance(.6)) return; c.sit(ch,0,SRV.p(c,60+i,'clerk',{role:'Clerk',lines:open?S.clerk:SRV.shutL(c,S),poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.75; P.lf=P.rf=-1.0; P.hx=.25; }})); });
  if(open&&boss) c.sit(boss,0,SRV.p(c,70,'suit',{role:'Manager',lines:S.manager,menu:S.mgr(c),verb:'Talk to'}));
  if(open&&mvis.length&&c.chance(.35)) c.sit(mvis[0],0,SRV.p(c,71,'suit',{role:'Customer',lines:['He said “interesting” four times. In a bank, that’s a no.']}));
  VL.seats(c,mvis,1); if(wait) VL.seats(c,[wait],1);
  if(!on) VL.look(c,(x0+x1)/2,z1-1.6,'Look at the dark windows',S.shut,{r:1.1});
}};

// ================================================================ tickets: Ferry Tickets. The waiting room and its benches, the ticket windows, the board that never has good news, the office behind
// the ticket windows: a painted timber front with arched glazing, a speaking grille and a brass tray at each window, a roller blind down over a shut one;
// behind it the clerks' desk with its dating presses, the rack of card tickets and high stools (o.n windows, 1.4 m each; o.lit: which are open)
FURN.srv_tickwin={w:4.2,d:1.5,h:2.42,front:.6,col:o=>[[0,0,(o.n||3)*.7,.75,2.42]],seats:o=>Array.from({length:o.n||3},(_,i)=>[(i-((o.n||3)-1)/2)*1.4,-.3,0,.66]),build(m,o,it,c){
  const n=o.n||3,hw=n*.7,P=fc(o.col||0x2f5a4e),Pd=fc(mulc(P.c,.78)),Cr=fc(o.trim||0xe9e0c8),T=fc(o.top||0x6b4630,'PLANK'),Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),r=rg(c),lit=o.lit||[],K=fc(0x2a2a2c),q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); };
  m.box(0,0,.6,hw,1.0,.15,P); m.box(0,1.0,.6,hw+.02,.04,.17,T,0,63); m.box(0,0,.751,hw,.1,.004,FM.black,0,1);                                        // the counter: painted panels, a timber top
  for(let k=0;k<n*2;k++){ const x=-hw+.35+k*.7; m.box(x,.2,.752,.27,.66,.003,Pd,0,1); for(const y of [.2,.86]) m.box(x,y,.756,.28,.014,.003,Cr,0,1); for(const s of [-1,1]) m.box(x+s*.28,.2,.756,.007,.66,.003,Cr,0,1); }
  m.box(0,1.04,.45,hw,.03,.03,Cr,0,63); m.box(0,1.97,.45,hw,.41,.035,P); m.box(0,2.38,.45,hw+.03,.04,.07,Cr,0,63); m.box(0,1.97,.488,hw,.012,.004,Cr,0,1);   // the sill, the fascia, the cornice
  for(let k=0;k<=n;k++) m.box(-hw+k*1.4,1.04,.45,.04,.93,.035,P,0,63);                                                                                 // the posts between the windows
  for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*1.4,on=!!lit[i],A=[]; for(let j=0;j<=10;j++){ const a=PI*j/10; A.push([x+cos(a)*.66,1.6+sin(a)*.34]); }
    for(let j=0;j<10;j++){ m.tube([A[j][0],A[j][1],.47],[A[j+1][0],A[j+1][1],.47],.016,4,Cr); q2([A[j][0],A[j][1],.46],[A[j+1][0],A[j+1][1],.46],[A[j+1][0],1.97,.46],[A[j][0],1.97,.46],P); }   // the arch, the painted spandrels over it
    for(const [a,b,y0,y1] of [[-.45,-.25,1.12,1.85],[-.3,-.18,1.2,1.55],[.2,.32,1.15,1.4]]) q2([x+a,y0,.452],[x+a+.03,y0,.452],[x+b+.03,y1,.452],[x+b,y1,.452],Gs);                          // streaks on the glass
    m.tube([x,1.36,.44],[x,1.36,.465],.065,10,FM.brass); m.blob(x,1.36,.46,.055,.055,.006,FM.dgrey,1,0,1,1); m.box(x,.99,.45,.18,.03,.14,FM.brass,0,63);   // the speaking grille, the tray under the glass
    for(let k=0;k<7;k++) m.box(x-.24+k*.08,2.12,.489,.024,.1-(k%3===1?.02:0),.002,Cr,0,1);                                                            // TICKETS, painted on the fascia
    m.blob(x+.5,2.17,.49,.035,.035,.012,on?{c:[.5,1,.5],m:MAT.GLOW,p:10}:fc(0x5a2a26),1,0,1,1);                                                        // the lamp: green when the window is open
    if(!on){ q2([x-.6,1.1,.468],[x+.6,1.1,.468],[x+.6,1.92,.468],[x-.6,1.92,.468],fc(0xe6dcc0)); for(let y=1.18;y<1.9;y+=.09) m.box(x,y,.47,.6,.006,.002,fc(0xcfc4a6),0,1);
      m.box(x,1.44,.472,.26,.11,.003,fc(0x8a1f24),0,1); m.box(x-.12,1.47,.476,.1,.05,.001,FM.cream,0,1); m.box(x+.1,1.47,.476,.07,.05,.001,FM.cream,0,1); m.tube([x,1.1,.475],[x,1.05,.475],.006,3,K); }   // the blind down: CLOSED
    m.box(x+.35,.9,.22,.07,.14,.06,K); m.tube([x+.35,1.04,.22],[x+.35,1.12,.3],.008,4,FM.chrome); m.box(x+.35,1.11,.3,.02,.02,.02,FM.black);           // the dating press
    m.box(x-.3,.93,.2,.1,.01,.14,FM.paper,.2,63); m.box(x-.12,.93,.26,.05,.03,.035,fc(0xd8c69a),0,63);                                                 // the day sheet, a pile of tickets
    const sz=-.3; m.cyl(x,0,sz,.18,.2,.03,8,FM.dgrey); m.tube([x,.03,sz],[x,.6,sz],.025,6,FM.chrome); m.box(x,.6,sz,.2,.06,.19,fc(o.seat||0x6b4630)); m.box(x,.66,sz-.18,.18,.3,.03,fc(o.seat||0x6b4630)); }   // the stool
  m.box(0,0,.22,hw,.9,.2,Pd); m.box(0,.9,.22,hw,.03,.21,T,0,63);                                                                                       // the clerks' desk
  const TC=[0xd8c69a,0x9cc49a,0xe2a7a7,0xa9c2dc,0xf2efe6],nc=max(6,floor((hw*2-.2)/.1)),cw=(hw*2-.2)/nc;                                                // the rack of card tickets: pigeonholes, each ticket's end in its colour
  m.box(0,0,-.66,hw-.05,1.02,.09,Pd); m.box(0,1.02,-.68,hw-.05,.82,.07,T);
  for(let j=0;j<6;j++){ m.box(0,1.06+j*.13,-.609,hw-.1,.008,.002,fc(0x4a3424),0,1); for(let k=0;k<nc;k++) if(r()<.85) m.box(-hw+.1+(k+.5)*cw,1.07+j*.13,-.608,cw*.3,.035,.002,fc(TC[floor(r()*TC.length)]),0,1); }
  for(let k=0;k<=nc;k+=2) m.box(-hw+.1+k*cw,1.06,-.607,.004,.78,.002,fc(0x4a3424),0,1); }};
// the departures board: a black case of amber flaps (the times, the places, and what the weather thinks of them)
FURN.srv_departures={w:1.8,d:.08,h:.9,col:false,build(m,o,it,c){ const w=o.w||1.8,h=o.h||.9,hw=w/2,r=rg(c),G=a=>({c:a,m:MAT.GLOW,p:10}),Am=G([1,.72,.22]),Rd=G([1,.32,.22]),Gn=G([.45,1,.5]),Wt=G([.92,.92,.86]);
  m.box(0,0,0,hw,h,.04,fc(0x18191c),0,63); m.box(0,h-.17,.041,hw-.03,.004,.001,FM.dgrey,0,1);
  const p=clamp((w-.2)/30,.024,.04),gw=p*.32,gh=p*1.5,word=(x,y,n,M)=>{ for(let k=0;k<n;k++) if(r()>.12) m.box(x+k*p,y,.042,gw,gh*(.85+r()*.15),.001,M,0,1); };
  word(-hw+.08,h-.12,10,Wt); const rh=p*2.6,nr=max(2,floor((h-.24)/rh));
  for(let i=0;i<nr;i++){ const y=h-.22-(i+1)*rh+p*.6,st=r(); m.box(0,y-p*.4,.041,hw-.03,.002,.001,fc(0x2a2b2f),0,1); word(-hw+.08,y,5,Am); word(-hw+.08+6*p,y,9+floor(r()*3),Am); word(hw-.08-9*p,y,8,st<.4?Rd:st<.55?Gn:Am); } }};
// a suitcase standing on its end: a hard shell on wheels with a pull handle, or old leather with straps and a label
FURN.srv_case={w:.46,d:.26,h:.66,col:[[0,0,.23,.13,.66]],build(m,o,it,c){ const r=rg(c),C=fc(o.col??[0x6b4630,0x23304a,0x8a2f22,0x2f5a4e,0x2b2b2d,0xb98a6a,0x5d7a9a][floor(r()*7)],'GLOSS',{a:.35}),hard=o.hard??r()<.55,h=.46+r()*.14;
  m.box(0,.05,0,.22,h,.12,C);
  if(hard){ for(let k=-2;k<=2;k++) m.box(k*.07,.08,.121,.006,h-.06,.002,fc(mulc(C.c,.85)),0,1); for(const s of [-1,1]){ m.tube([s*.19,.03,-.09],[s*.14,.03,-.09],.03,8,FM.black); m.tube([s*.08,h+.05,-.08],[s*.08,h+.3,-.08],.008,4,FM.chrome); } m.box(0,h+.29,-.08,.1,.02,.014,FM.black); }
  else { const S=fc(0x4a3424); for(const s of [-1,1]){ m.box(s*.12,.05,0,.022,h+.002,.122,S,0,63); m.box(s*.12,h-.04,.123,.02,.03,.003,FM.brass,0,1); } m.box(0,h+.05,0,.07,.045,.016,S); m.box(.15,h-.2,.124,.035,.06,.002,FM.cream,.15,1); m.tube([.15,h-.14,.124],[.12,h-.05,.124],.002,3,FM.dgrey); } }};
// the souvenir kiosk: a little booth with a striped valance, a counter of snow globes and fudge, shelves of mugs and model ferries; a roller shutter at night (o.shut)
FURN.srv_kiosk={w:1.7,d:1.3,h:2.3,front:.55,col:[[0,.47,.85,.18,1.05],[0,-.5,.85,.15,2.3],[-.83,0,.03,.65,1.05],[.83,0,.03,.65,1.05]],seats:[[0,-.08,0,.66]],build(m,o,it,c){
  const r=rg(c),P=fc(o.col||0x2f5a7a),Pd=fc(mulc(P.c,.8)),T=fc(0x6b4630,'PLANK'),Rd=fc(0xc2452a),Gl=fc(0xd8e8ee,'GLOSS',{a:.9}),Gd=FM.cream;
  m.box(0,0,.47,.85,1.0,.18,P); m.box(0,1.0,.47,.87,.04,.2,T,0,63); m.box(0,.3,.652,.5,.4,.003,Pd,0,1);                                           // the counter
  for(const s of [-1,1]){ m.box(s*.83,0,0,.03,1.04,.65,P); m.tube([s*.83,1.04,.62],[s*.83,2.12,.62],.025,5,Gd); }                                     // the sides, the posts
  m.box(0,0,-.5,.85,2.12,.15,Pd); m.box(0,2.12,.02,.9,.06,.72,P); for(let k=0;k<9;k++) m.box(-.8+k*.2,1.96,.745,.1,.18,.006,k%2?FM.white:Rd,0,1);      // the back cabinet, the roof, the striped valance
  m.box(0,2.18,.75,.42,.1,.008,Gd,0,1); for(let k=0;k<9;k++) m.box(-.32+k*.08,2.2,.759,.022,.06,.002,P,0,1);                                             // SOUVENIRS
  for(let j=0;j<4;j++){ const y=1.0+j*.26; m.box(0,y,-.32,.8,.02,.05,T,0,63);
    for(let x=-.72;x<.74;x+=.16+r()*.06){ const k=floor(r()*4); if(k===0){ m.cyl(x,y+.02,-.32,.035,.04,.02,8,FM.black); m.blob(x,y+.08,-.32,.045,.045,.045,Gl,3,0,1,1); m.blob(x,y+.06,-.32,.02,.02,.02,FM.white,2,0,1,1); }
      else if(k===1) m.cyl(x,y+.02,-.32,.035,.035,.08,8,fc([0xf2efe6,0x2f6f73,0xd9a62e,0xc2452a][floor(r()*4)]));
      else if(k===2){ m.box(x,y+.02,-.32,.06,.03,.025,fc(0x23304a)); m.box(x-.005,y+.05,-.32,.04,.025,.02,FM.white); m.cyl(x+.015,y+.075,-.32,.008,.008,.02,6,Rd); }
      else m.box(x,y+.02,-.33,.05,.11,.006,fc(GOODS[floor(r()*GOODS.length)]),(r()-.5)*.2,63); } }
  for(let k=0;k<3;k++){ const x=-.6+k*.14; m.cyl(x,1.04,.5,.04,.045,.03,8,FM.black); m.blob(x,1.12,.5,.05,.05,.05,FM.clear,3,0,1,1); m.blob(x,1.1,.5,.022,.016,.012,fc(0x23304a),2,0,1,1); m.box(x,1.072,.5,.04,.006,.04,FM.white,0,16); for(let j=0;j<5;j++) m.box(x+(r()-.5)*.06,1.09+r()*.06,.5+(r()-.5)*.06,.003,.003,.003,FM.white,0,63); }   // snow globes, each with its ferry
  m.box(.05,1.04,.52,.14,.04,.09,fc(0xc9a06a)); for(let k=0;k<4;k++) m.box(-.07+k*.08,1.08,.52,.03,.01,.07,fc(0xe8d8b0),0,63); m.box(.6,1.04,.42,.12,.1,.1,FM.dgrey); m.box(.6,1.14,.45,.1,.04,.06,FM.black,0,63);   // fudge, the till
  const sz=-.08; m.cyl(0,0,sz,.18,.2,.03,8,FM.dgrey); m.tube([0,.03,sz],[0,.6,sz],.025,6,FM.chrome); m.box(0,.6,sz,.2,.06,.19,fc(0x6b4630));
  if(o.shut){ m.box(0,1.04,.66,.82,1.08,.012,fc(0x9aa0a4,'GLOSS',{a:.3})); for(let y=1.08;y<2.1;y+=.07) m.box(0,y,.673,.82,.006,.002,fc(0x7e8488),0,1); m.box(0,1.06,.678,.08,.02,.01,FM.dgrey,0,63); } }};
// the lost property shelves: steel racking of umbrellas, odd boots, hats, a teddy, bags, every one of them tagged
FURN.srv_lost={w:1.6,d:.45,h:1.95,build(m,o,it,c){ const w=o.w||1.6,hw=w/2,r=rg(c),S=fc(0x8a8f92,'GLOSS',{a:.3}),Tg=FM.paper,C=()=>fc([0x23304a,0x8a2f22,0x2f5a4e,0x2b2b2d,0xd9a62e,0x6b4630,0x5d7a9a][floor(r()*7)]);
  for(const s of [-1,1]) for(const b of [-1,1]) m.box(s*(hw-.02),0,b*.19,.02,1.95,.02,S,0,63);
  for(const y of [.06,.5,.94,1.38,1.82]) m.box(0,y,0,hw,.025,.22,S,0,63);
  for(const y of [.085,.525,.965,1.405]){ let x=-hw+.08; while(x<hw-.16){ const k=floor(r()*6),M=C(); let dx=.2;
    if(k===0&&x+.5<=hw){ m.tube([x,y+.04,-.08],[x+.46,y+.04,.06],.028,6,M); m.tube([x+.46,y+.04,.06],[x+.5,y+.07,.06],.008,4,FM.dark); dx=.55; }                   // an umbrella
    else if(k===1){ m.box(x+.05,y,0,.05,.3,.08,fc(0x2f5a3a,'GLOSS',{a:.4})); m.box(x+.05,y,.1,.05,.08,.05,fc(0x2f5a3a,'GLOSS',{a:.4})); dx=.17; }                // one wellington boot
    else if(k===2){ m.cyl(x+.1,y,0,.11,.11,.015,10,M); m.cyl(x+.1,y+.015,0,.07,.065,.09,10,M); dx=.24; }                                                        // a hat
    else if(k===3){ const B=fc(0x9a6a3a,'CARPET'); m.blob(x+.09,y+.08,0,.08,.08,.06,B,3,0,1,.9); m.blob(x+.09,y+.2,0,.06,.06,.05,B,3,0,1,.9); for(const s of [-1,1]) m.blob(x+.09+s*.045,y+.25,0,.02,.02,.015,B,2,0,1,1); dx=.2; }   // a teddy bear
    else if(k===4){ m.box(x+.1,y,0,.1,.2,.07,M); m.tube([x+.04,y+.2,0],[x+.16,y+.2,0],.008,4,FM.dark); dx=.24; }                                               // a bag
    else { m.box(x+.1,y,0,.1,.12,.1,fc(0xb08a5a,'BOX')); dx=.24; }                                                                                              // a parcel
    m.box(x+.06,y+.12,.15,.022,.03,.002,Tg,.2,1); x+=dx+.03; } } }};
// a ship's radio on a cabinet top: the set, its dial lit amber, the handset on its hook, the aerial lead
FURN.srv_radio={w:.45,d:.3,h:.3,col:false,build(m){ m.box(0,0,0,.2,.16,.12,fc(0x3a3f44)); m.box(0,.02,.121,.18,.12,.002,fc(0x23262a),0,1); for(let k=0;k<6;k++) m.box(-.1,.04+k*.018,.123,.06,.006,.001,FM.dgrey,0,1);
  m.box(.08,.08,.123,.06,.03,.002,{c:[1,.7,.3],m:MAT.GLOW,p:6},0,1); for(const x of [.03,.13]) m.tube([x,.045,.12],[x,.045,.14],.014,6,FM.black); m.box(.225,.03,0,.025,.11,.045,FM.black); m.tube([.2,.06,.03],[.225,.06,.03],.006,4,FM.black); m.tube([-.15,.16,-.08],[-.17,.55,-.1],.004,3,FM.chrome); }};
// a lifebelt on the wall, its rope round it, the ship's name on a plate underneath
FURN.srv_ring={w:.66,d:.1,h:.8,col:false,build(m,o){ const O=fc(o.col||0xe0582a,'GLOSS',{a:.3}),y=.45; m.tube([0,y,0],[0,y,.09],.31,20,O,.19); for(let k=0;k<4;k++){ const a=PI/4+k*PI/2; m.tube([cos(a-.2)*.25,y+sin(a-.2)*.25,.045],[cos(a+.2)*.25,y+sin(a+.2)*.25,.045],.062,8,FM.white); }
  m.tube([0,y,.035],[0,y,.06],.335,20,fc(0xd9cfa8),.318); m.box(0,0,0,.22,.08,.012,FM.white); for(let k=0;k<11;k++) m.box(-.17+k*.034,.025,.013,.01,.03,.001,fc(0x23304a),0,1); }};
// the model of the ferry in a glass case, on a timber cabinet with a brass plate
FURN.srv_model={w:1.1,d:.5,h:1.45,col:[[0,0,.55,.25,1.45]],light:()=>[[0,0,1.6,.25,'neutral',1.0]],build(m,o){ const W=fc(0x6b4630,'PLANK'),Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); };
  m.box(0,0,0,.55,.9,.25,W); m.box(0,.9,0,.56,.03,.26,W,0,63); m.box(0,.35,.252,.12,.05,.003,FM.brass,0,1);
  const y=.93,Hl=fc(0x23304a),Rd=fc(0xa8322a),Wh=fc(0xf2efe6),K=FM.black;
  m.box(0,y,0,.05,.025,.05,K); m.box(0,y+.03,0,.42,.08,.09,Hl); m.box(0,y+.03,0,.425,.025,.093,Rd); m.box(-.46,y+.05,0,.05,.06,.05,Hl);
  m.box(-.02,y+.11,0,.33,.06,.085,Wh); m.box(.04,y+.17,0,.23,.05,.075,Wh); m.box(-.15,y+.22,0,.06,.045,.06,Wh); for(let k=0;k<9;k++) m.box(-.3+k*.07,y+.135,.0855,.016,.015,.001,K,0,1); m.box(-.15,y+.24,.0605,.05,.014,.001,K,0,1);
  m.cyl(.1,y+.22,0,.03,.035,.1,10,Rd); m.cyl(.1,y+.32,0,.031,.031,.025,10,K); for(const s of [-1,1]) m.blob(.16,y+.19,s*.08,.04,.015,.015,fc(0xe0702a),2,0,1,1); m.tube([-.26,y+.22,0],[-.26,y+.42,0],.004,3,K);
  m.box(0,1.41,0,.53,.03,.23,W,0,63); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*.52,.93,b*.22,.012,.48,.012,W,0,15);
  for(const b of [-1,1]) m.box(0,.93,b*.224,.508,.48,.003,FM.clear,0,3); for(const a of [-1,1]) m.box(a*.52,.93,0,.003,.48,.208,FM.clear,0,12);
  for(const [a,b] of [[-.45,-.3],[-.3,-.22],[.25,.36]]) q2([a,.98,.224],[a+.04,.98,.224],[b+.04,1.36,.224],[b,1.36,.224],Gs); }};

SRV.sitArms=(P,q)=>{ poseSit(P); P.la=P.ra=-.62; P.lf=P.rf=-1.7; P.las=P.ras=-.38; P.hyw=.3*sin(GAME.t*.25+q.off*5); };   // sitting with arms folded, looking about
SRV.doze=(P,q)=>{ poseSit(P); P.la=P.ra=-.25; P.lf=P.rf=-1.25; P.las=-.22; P.ras=-.22; P.hx=.5+.05*sin(GAME.t*.6+q.off*3); P.tx=.08; };   // asleep sitting up, chin on chest
SRV.U.ferry={top:0x23304a,bot:[0x23304a,0x2b2b2d],acc:0x23304a,shoe:0x111111,wear:P=>['trouser','sleeve',P(['cap','cap','beanie'])]};
SRV.U.hiker={top:[0xc2452a,0x2f6f73,0xd9a62e,0x6d7f4a,0x3d4d6a],bot:[0x2e3440,0x4a4136,0x6b5a45],shoe:[0x5a3d28,0x1b1817],wear:P=>['trouser','sleeve','pack',P(['hairS','beanie','hairL','bun'])]};
SRV.U.tourist={top:[0xf2efe6,0x9cb8b0,0xd9a62e,0xe9dcc2,0x8a3f4a],bot:[0xb98a6a,0x3f5568,0xe9dcc2],shoe:[0xe9e2d4,0x5a3d28],wear:P=>[P(['trouser','skirt']),P(['sunhat','cap','hairS','hairL']),...P([['shades'],[],['pack']])]};
SRV.TK={
  clerk:['Next sailing’s the two-fifteen. It leaves at about three. It always leaves at about three.','Single or return? I’d go single. Nobody comes back the same anyway.','The boat’s running. The weather isn’t. We’ll see who wins.','Concessions for pensioners, students, and anyone who can prove they’ve been sick on this route. That’s most people.','This window closes in five minutes. It has been closing in five minutes since half past two.','Don’t ask me about the timetable. I only print it.'],
  queue:['I asked for a return. She said they don’t do returns. So how does anybody get back?','I’ve booked a cabin. On a forty-minute crossing. I like to lie down while I’m being sick.','They’ve cancelled the eleven o’clock. Wind. There isn’t any wind. They say it’s on its way.','I’m buying a ticket for Thursday. Today’s is sold out. Today’s was cancelled. Both, somehow.'],
  wait:['Forty minutes to the mainland, they said. That was this morning.','I’m going to see my sister. Well, I was. Now I’m seeing this bench.','Third time I’ve tried to leave this island. It keeps me, like a cat with a mouse.','Bring a sandwich, my mother said. I brought two. I’ve eaten four.','Every time the door opens we all look up. It’s never the ferry. It couldn’t be. It’s a boat.','I’ve read that departures board so many times I could sing it.','The Cinder Queen is fifty-three years old. She doesn’t like the cold either.'],
  hiker:['I came for a weekend. That was in March.','I’ve walked every path on this island. Twice. The ferry is the only way off that I haven’t tried, and it isn’t trying either.'],
  old:['We take the ferry every Thursday. Not to go anywhere. For the sea air, and the arguing.','In my day the ferry was a rowing boat and a man called Alf. Alf was never late. Alf was never early either; Alf was just Alf.'],
  asleep:['Zzz… mm? Is it boarding? …Wake me when it’s boarding.','(They are asleep, with a ticket in one hand and a sandwich in the other.)'],
  deck:['I’m crew. I’m waiting for the boat too. She doesn’t wait for anybody, but she’ll wait for me. I’ve got the keys.','Calm crossing today. Calm for us. The passengers will tell you otherwise.','There are bags under every seat. Use them. The fish don’t need the help.','The captain’s done this crossing thirty years. He still shouts “Land ho!” every time. Every single time.'],
  porter:['Bags to the boat, two dollars. Bags back off the boat when it’s cancelled, free. I do a lot of free.','This trolley’s been to the mainland more times than I have. It’s got stickers.'],
  cleaner:['They leave everything behind. Umbrellas, gloves, children. We had a whole grandmother once.','You’d be amazed what you find under the benches. I’m not. Not any more.'],
  kiosk:['Snow globes, postcards, fudge. Everything you need to prove you were here.','The postcards are all of the ferry. People like a picture of what they’re waiting for.','The fudge is local. Well, local-ish. It came over on the ferry.'],
  agent:['Cinder Queen, Cinder Queen, this is Cinder Bay, over. …She never answers first time. She sulks.','I’m the ferry agent. I agree with the boat, then I tell the passengers. Mostly I apologise.','The radio’s crackled since 1968. That’s the sound of the sea, the captain says. It’s the sound of the radio.'],
  early:['Window opens at six. I’m sorting the change and waiting for the kettle.','First window’s at six, first boat’s at seven. You’re before both of them. Well done.'],
  late:['We’re closed. First boat’s at seven, first window’s at six. Be here at five and you’ll be first, which won’t help.','Window’s shut, love. I’m only cashing up. Ask me again tomorrow and I’ll say the same thing, but nicer.'],
  stranded:['Missed the last ferry. The waiting room stays open all night. It’s the kindest thing anybody’s done for me all day.','I ran the whole length of the harbour. The ferry waved. I waved. Then it left.'],
  board:['DEPARTURES · 14:15 MAINLAND — DELAYED · 15:30 LIGHTHOUSE ROCK — SEE NOTICE · 16:45 MAINLAND — CANCELLED (FOG) · 18:00 MAINLAND — CANCELLED (NO FOG: THEY CHECKED)','The board clacks as it changes. Every flap turns over, the whole board shivers, and it settles on exactly what it said before.','GULL ISLAND DAY TRIPS: SUSPENDED UNTIL THE GULLS APOLOGISE.','ARRIVALS · 13:40 FROM THE MAINLAND — ARRIVED (MOSTLY)'],
  closed:['WINDOW CLOSED · PLEASE QUEUE AT THE NEXT WINDOW. You look at the next window. Its blind is down too.'],
  machine:['The ticket machine hums. A sticker on it says “OUT OF ORDER”, and under it another says “BACK IN ORDER”, and under that, in biro, “ha”.'],
  model:['A model of the MV Cinder Queen, built to scale by a retired engineer. The model has been in service longer than the ship.','A brass plate: “MV CINDER QUEEN · LAUNCHED 1971 · 412 PASSENGERS, 30 CARS, 1 CAPTAIN, NO EXCEPTIONS.”','Somebody has put a tiny paper “CANCELLED” sign on the model’s gangway.'],
  map:['A map of the crossing: a straight line between the island and the mainland, and a dotted line showing what actually happens.','The route map marks a rock called “The Ferryman’s Elbow”. You do not want to know how it got the name.'],
  ring:['A lifebelt, “MV CINDER QUEEN” painted round it. It has never been thrown. It is very keen.','In case of emergency, break nothing: the lifebelt just lifts off its hook.'],
  timetables:['Timetables in three colours: summer, winter, and “subject to alteration”, which is all of them.','You take a timetable. Half the sailings are crossed out in red pen, and one has a question mark.'],
  clock:['The clock is eleven minutes fast. It is the only thing in here that is ever early.'],
  lost:['Lost property: forty umbrellas, one wellington boot, a teddy bear with a ticket stub in its paw, and a trombone case. The trombone is not in it.','A label on a hat: “FOUND ON DECK, FORCE 8. OWNER LAST SEEN HOLDING ON.”','A box marked “KEYS” and another marked “MORE KEYS”. Nobody has ever come back for a key.'],
  radio:['The radio crackles. “…Cinder Bay, this is Cinder Queen, we have the mainland in sight. Repeat, we can see it. It’s still there.”','“…passenger on deck four has asked if we can go round the long way. Negative. There is no long way. Over.”','Static, then a gull, then more static. The gull sounded closer.'],
  rota:['The staff rota. Every Saturday says “KEITH”. Keith has written “WHY” in the margin.','A notice: “CREW ARE REMINDED THAT THE BOAT IS NOT A CAR. YOU DO NOT ‘PARK’ IT.”'],
  shut:['The windows are shut for the night, every blind down. A notice: “FIRST SAILING 07:00, WEATHER PERMITTING. THE WEATHER HAS NOT SAID.”','The office is dark. The departures board still glows, quietly sure that nothing is leaving.'],
  kioskShut:['The kiosk’s shutter is down. A card in the corner: “BACK AT 6. THE FUDGE IS NOT IN HERE, SO DON’T BOTHER.”'],
  next:['“Next one’s the two-fifteen,” she says, without looking up. “It’ll be the three o’clock by then.”','She checks the board, then the window, then the board again. “Soon,” she decides.','“When the captain finishes his breakfast. He has a large breakfast.”','“There’s one in the harbour now. Whether it leaves is between it and the sea.”'],
};
SRV.TK.menu=c=>VL.menu('Ferry tickets','Cinder Bay to the mainland. Sailings subject to weather, tide and mood.',()=>[
  VL.free('Ask when the next ferry is','She looks at the board',()=>pick(SRV.TK.next,R)),
  VL.buy('A timetable',1,'Pocket-sized, mostly crossings-out',()=>'A timetable, folded in eight. Half the sailings are crossed out in red pen, and one has a question mark'),
  VL.buy('A souvenir ticket',3,'A card ticket, dated today',()=>'She feeds a card ticket into the dating press: CLUNK. CINDER BAY TO MAINLAND · ADULT SINGLE · NOT VALID FOR TRAVEL'),
  VL.info('A single to the mainland','“Sold out. Fog. Possibly a whale. Try Thursday.”'),
  VL.info('A day return','“Returns are suspended until further notice. The notice went up in 1994.”')]);
SRV.TK.mach=c=>VL.menu('Ticket machine','SELECT DESTINATION. PLEASE DO NOT KICK THE MACHINE.',[
  VL.buy('A platform ticket',1,'For seeing people off',()=>'The machine thinks, whirrs, and prints: PLATFORM TICKET. VALID FOR WAVING. NOT VALID FOR BOARDING'),
  VL.free('Press HELP','A voice from the grille',()=>pick(['“Have you tried the window?” says the grille. “I’m at the machine,” you say. “Then try the window.”','The grille crackles: “All our operators are on the ferry. Which is delayed.”','A recorded voice: “Your call is important to us. Please hold until the tide turns.”'],R)),
  VL.info('A single to the mainland','PLEASE ASK AT THE WINDOW'),
  VL.info('A day return','RETURNS: SEE WINDOW. WINDOW: SEE RETURNS')]);
SRV.TK.kmenu=c=>VL.menu('Souvenirs','Postcards, snow globes, fudge. Cash only, no ferries.',[
  VL.buy('A postcard of the ferry',1,'The Cinder Queen in better weather',()=>'A postcard of the Cinder Queen, under a sky bluer than any sky has been here. “WISH YOU WERE HERE,” it says. You are'),
  VL.buy('A snow globe',4,'Shake it and the ferry goes under',()=>'You shake the snow globe. The little ferry vanishes in a blizzard and comes out the other side, still in harbour'),
  VL.buy('A seasickness band',2,'Elastic, with a little stud',()=>'You put it on your wrist. You feel exactly the same, but now you have a band'),
  VL.food('Ginger fudge',2,6,'“Good for seasickness,” says the label. It is good for being sick on land, too',{d:'+6 health, settles the stomach'})]);

VEN.tickets={name:'Ferry office',door:'the ferry office',ex:.85,hours:VL.open(6,20),busy:h=>h<6||h>=20?.12:.3+.7*max(exp(-((h-7.5)**2)/1.2),exp(-((h-12.5)**2)/2.2),exp(-((h-17)**2)/1.6)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=5.5&&h<6||h>=20&&h<20.75),on=open||staff,S=SRV.TK,{x0,x1,z0,z1,W,D}=c;
  // L: the office door on the left (the street door is right of the middle); g points along the windows towards it; the toilets at the far end
  const {lx}=SRV.door(c),L=lx>c.cx+.05?true:lx<c.cx-.05?false:SRV.sp(c,[true,false],2),g=L?-1:1,side=L?'left':'right',oside=L?'right':'left';
  const bd=clamp(D*.27,3.0,3.8),zt=z0+bd,pub=W>=6.4,wcw=1.6,wx0=L?x1-wcw:x0,wx1=wx0+wcw,paint=SRV.sp(c,[[0x2f5a4e,0xe9e0c8],[0x23304a,0xe9e0c8],[0x6a2a3a,0xe6d6b0],[0x3a4a5a,0xf2efe6]],4);
  const H=c.room(x0,zt,x1,z1,{name:'waiting room',floor:SRV.sp(c,['terrazzo','lino','checker','stone'],1),wall:SRV.sp(c,['cream','butter','sky','mint','sage'],2),light:{kind:SRV.sp(c,['globe','pendant','tube'],3),col:'warm',k:open?1.45:staff?1.0:.55,n:SRV.lg(W,z1-zt,3.0)}});
  const O=c.room(L?x0:x0+wcw,z0,L?x1-wcw:x1,zt,{name:'ticket office',floor:'lino',wall:'cream',light:{kind:'tube',col:'neutral',k:on?1.25:.15,n:SRV.lg(W-wcw,bd,3.0),rot:1}});
  const wc=c.room(wx0,z0,wx1,zt,{name:pub?'toilets':'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:pub||on?1.0:.15,n:[1,1]}});
  const dx=L?x0+.72:x1-.72; c.link(H,O,{at:dx,door:true,w:.9});
  if(pub) c.link(H,wc,{at:(wx0+wx1)/2,door:true,w:.8}); else c.link(O,wc,{at:zt-.75,door:true,w:.72});
  // the ticket windows across the back of the waiting room, between the office door and the toilets; window 0 is always open in hours
  const res0=1.5,res1=pub?1.85:.1,n0=clamp(floor((W-res0-res1)/1.4),1,4),lit=Array.from({length:n0},(_,i)=>i===0?on:open&&c.chance(.35+.5*c.busy));
  let tw=null; for(const k of [n0,n0-1]) for(const sh of [0,.25,-.25]){ if(tw||k<1) continue; const cx=(L?x0+res0+k*.7:x1-res0-k*.7)-g*sh; tw=c.fit('srv_tickwin',H,'back',(cx-x0)/W,{n:k,w:k*1.4,lit:lit.slice(0,k),col:paint[0],trim:paint[1]}); }
  const nW=tw?tw.o.n:0,tf=tw?tw.z+.75:zt+.3,tz=(s,z)=>SRV.tz(c,H,s,z),wx=i=>c.at(tw,(i-(nW-1)/2)*1.4,0)[0];
  // round the walls: the kiosk, the ticket machine, the model of the ferry, the porter's trolley
  const kiosk=SRV.first([[oside,z1-1.5],[side,z1-1.5],[oside,tf+1.15],[side,tf+1.15],[oside,(tf+z1)/2]],([s,z])=>c.fit('srv_kiosk',H,s,tz(s,z),{col:paint[0],shut:!open}));
  const tm=SRV.first([[side,z1-1.0],[oside,z1-1.0],[side,z1-1.9],[oside,z1-1.9],[side,tf+.55],[oside,tf+.55],[side,tf+1.2],[oside,tf+1.2],[side,(tf+z1)/2],[oside,(tf+z1)/2],[side,z1-2.6],[oside,z1-2.6]],([s,z])=>c.fit('ticketmachine',H,s,tz(s,z),{}))||SRV.first([L?.06:.94,L?.94:.06,.5],t=>c.fit('ticketmachine',H,'front',t,{}));
  const model=SRV.first([[oside,(tf+z1)/2+.5],[side,(tf+z1)/2+.5],[oside,tf+2.0],[side,tf+2.0],[oside,z1-2.4],[side,z1-2.4]],([s,z])=>c.fit('srv_model',H,s,tz(s,z),{}));
  const trolley=open?SRV.first([[side,(tf+z1)/2],[oside,(tf+z1)/2+1.1],[side,tf+1.7],[oside,tf+1.7]],([s,z])=>c.fit('luggage',H,s,tz(s,z),{})):null;
  // rows of benches facing the windows and the board, two to a row with an aisle down the middle where there is room
  const benches=[],bcol=SRV.sp(c,[0x6b4630,0x2f5a4e,0x23304a,0x8a6646],5),two=W-1.9>3.9;
  for(let z=tf+1.55;z<=z1-1.75;z+=1.35){ const spans=two?[[x0+.95,(x0+x1)/2-.45],[(x0+x1)/2+.45,x1-.95]]:[[x0+.95,x1-.95]];
    for(const [a,b] of spans) for(const cut of [0,.5,1.0,1.5]){ const ww=min(2.6,b-a-cut); if(ww<1.1) break; const xs=[a+cut+ww/2,b-cut-ww/2]; let it=null; for(const x of xs){ if(!it) it=c.tryPut('bench',x,z,PI,{w:ww,back:true,col:bcol,keep:true}); } if(it){ benches.push(it); break; } } }
  // on the walls: the departures board (over the windows if the ceiling allows), the clock, the route map, the lifebelt, the timetables
  let board=null,high=false; if(tw&&c.H>=2.86){   // (a low room gets a thin strip of a board over the windows)
  board=c.hang('srv_departures',H,'back',(tw.x-x0)/W,2.46,{w:min(2.6,nW*1.4-.2),h:min(.6,c.H-2.56)}); if(board){ const p=SRV.near(c,tw.x+g*.35,tf+1.0); if(p) SRV.lk(c,p[0],p[1],'Read the departures board',S.board,{r:1.3}); high=!!board; } }
  const bT=[...[tf+1.2,(tf+z1)/2,tf+2.2,z1-1.4,tf+.7,z1-2.2].flatMap(z=>[[oside,tz(oside,z)],[side,tz(side,z)]]),['back',L?.9:.1],['back',L?.1:.9],['front',.5],['front',.2],['front',.8]];
  if(!board) board=SRV.hangLook(c,'srv_departures',H,bT,1.45,{w:1.6,h:.85},'Read the departures board',S.board);
  if(!board) for(const [s,t] of bT){ board=c.hang('srv_departures',H,s,t,1.5,{w:1.4,h:.8}); if(!board) continue; const [fx_,fz_]=VL.front(c,board,.6),p=SRV.near(c,fx_,fz_); if(p){ SRV.lk(c,p[0],p[1],'Read the departures board',S.board,{r:1.4}); break; } c.drop(board); board=null; }
  SRV.hangLook(c,'srv_leaflets',H,[...[tf+.45,(tf+z1)/2+.3,z1-1.6,tf+1.8].flatMap(z=>[[side,tz(side,z)],[oside,tz(oside,z)]])],.95,{w:.62,col:paint[0]},'Take a timetable',S.timetables);
  // the clock high on a wall, where its spot is nobody else's (under it the timetables would always win)
  if(!(tw&&!high&&c.H>=2.88&&c.hang('clock',H,'back',(tw.x-x0)/W,2.47,{}))) for(const [s,t] of [[side,tz(side,tf+.4)],[oside,tz(oside,tf+.4)],['front',L?.2:.8],[side,tz(side,tf+1.1)],[oside,tz(oside,tf+1.1)],['front',L?.8:.2],[side,tz(side,(tf+z1)/2)],[oside,tz(oside,(tf+z1)/2)]]){ const it=c.hang('clock',H,s,t,min(c.H-.45,2.3),{}); if(!it) continue; const [qx,qz]=VL.front(c,it,.55); if(c.canWalk(qx,qz,.22)&&SRV.clear(c,qx,qz,1.0)&&!SRV.seatNear(c,qx,qz)){ SRV.lk(c,qx,qz,'Look at the clock',S.clock,{it,r:1.3}); break; } c.drop(it); }
  SRV.hangLook(c,'board',H,[...[(tf+z1)/2-.3,tf+1.4,z1-1.2,tf+2.6].flatMap(z=>[[side,tz(side,z)],[oside,tz(oside,z)]])],1.3,{w:1.2,h:.8,kind:'map'},'Look at the route map',S.map);
  SRV.hangLook(c,'srv_ring',H,[...[z1-.9,(tf+z1)/2+.9,tf+.9,(tf+z1)/2-1.1].flatMap(z=>[[oside,tz(oside,z)],[side,tz(side,z)]])],1.25,{},'Look at the lifebelt',S.ring);

  VL.corners(c,'bigplant',H,{},L?['fl','fr']:['fr','fl']);
  // the office: the agent's desk, the radio on the filing cabinet, the lost property, the safe, the rota
  let desk=null,chair=null; for(const [s,t] of [['back',.5],[side,.5],[oside,.5],['back',.25],['back',.75]]){ if(desk) break; const it=c.fit('desk',O,s,t,{w:1.3,d:.65}); if(!it) continue; const ch=c.tryPut('officechair',...c.at(it,0,.66),it.yaw+PI,{keep:true,into:it}); if(ch){ desk=it; chair=ch; c.put('computer',...c.at(it,-.3,-.08),it.yaw,{y:.76}); } else c.drop(it); }
  const fil=VL.wall(c,'filing',O,[oside,side,'back'],{},[.2,.8,.5,.35,.65]); if(fil) SRV.on(c,fil,'srv_radio',0,.02,{});
  const lost=VL.wall(c,'srv_lost',O,[oside,'back',side,'front'],{},[.5,.3,.7,.15,.85,.08,.92]);
  VL.wall(c,'safe',O,['back',side,oside],{},[.15,.85,.5]);
  SRV.hangLook(c,'noticeboard',O,[['back',.5],[side,.5],[oside,.5],['back',.25],['back',.75]],1.3,{},'Read the staff rota',S.rota);
  SRV.wc(c,wc,SRV.wcl('tickets'));
  // what you can press E at
  if(tm) VL.on(c,tm,'Use the ticket machine',{d:.42,menu:S.mach(c)});
  if(model) VL.lookAt(c,model,'Look at the model of the ferry',S.model,{d:.45});
  if(lost) SRV.lookFree(c,lost,'Look through the lost property',S.lost,{d:.45,gap:.9});
  if(fil) SRV.lookFree(c,fil,'Listen to the ship’s radio',S.radio,{d:.45,gap:.9});
  if(tw&&open) tw.o.lit.forEach((l,i)=>{ if(!l) SRV.over(c,tw,(i-(nW-1)/2)*1.4,'Read the sign in the window',S.closed,{d:.42}); });
  if(tw&&!on) SRV.over(c,tw,0,'Read the notice on the blinds',S.shut,{d:.5});
  if(kiosk&&!open) VL.lookAt(c,kiosk,'Look at the kiosk',S.kioskShut,{d:.42});
  // people: the clerks behind the glass, the kiosk, the travellers on the benches with their cases, the crew, the porter, the cleaner, the agent
  if(tw) tw.o.lit.forEach((l,i)=>{ if(l) SRV.sitAs(c,tw,i,SRV.p(c,1+i,'clerk',{role:'Ticket clerk',lines:open?S.clerk:SRV.shutL(c,S),...(open?{menu:S.menu(c),verb:'Talk to'}:{})}),SRV.tell); });
  const offB=(x,z,r)=>!c.uses.some(u=>u.label==='Read the departures board'&&len2(u.x-x,u.z-z)<r);   // (a person by the board's spot would always win it)
  if(open){ for(let i=1;i<nW;i++){ if(!tw.o.lit[i]||!c.chance(.45+.4*c.busy)) continue; const p=SRV.before(c,tw,.42,[(i-(nW-1)/2)*1.4],(x,z)=>SRV.clear(c,x,z,.7)&&offB(x,z,1.25)); if(p){ c.npc(SRV.p(c,20+i,c.chance(.5)?'tourist':'civvy',{role:'Traveller',x:p[0],z:p[1],yaw:PI,pose:'stand',lines:S.queue})); for(const e of [.42,-.42]) if(c.tryPut('srv_case',p[0]+e,p[1]+.08,PI/2+c.rr(-.3,.3),{keep:true})) break; } }
    if(kiosk) SRV.sitAs(c,kiosk,0,SRV.p(c,9,'shop',{role:'Kiosk attendant',lines:S.kiosk,menu:S.kmenu(c),verb:'Buy from'}),SRV.tell); }
  let k=0; const kinds=[['tourist',S.wait],['hiker',S.hiker],['civvy',S.wait],['old',S.old],['civvy',S.wait]],share=open?.12+.42*c.busy:0;
  const sitT=(b,i,sleep)=>{ const [u,L2]=kinds[(k+ihash(c.seed,k,5))%kinds.length],n=k++; return c.sit(b,i,SRV.p(c,40+n,u,{role:'Traveller',lines:sleep?(open?S.asleep:S.stranded):L2,poseFn:sleep?SRV.doze:[SRV.read,SRV.lap,null,SRV.sitArms][n%4]||undefined})); };
  for(const b of benches) b.seats.forEach((s,i)=>{ if(b.taken?.has(i)||!c.chance(share)) return; const p=sitT(b,i,c.chance(.15));
    if(p&&c.chance(.4)){ const j=i+1<b.seats.length?i+1:i-1; if(j>=0&&!b.taken.has(j)){ const [cx,cz]=c.at(b,b.seats[j][0],b.seats[j][1]-.04); c.put('srv_case',cx,cz,b.yaw+c.rr(-.3,.3),{y:b.seats[j][3]??.46}); b.taken.add(j); } } });   // a case on the next seat
  if(!open){ const F=benches.flatMap(b=>b.seats.map((s,i)=>[b,i])); for(let m=c.chance(.5)?2:1;m>0&&F.length;m--){ const [b,i]=F.splice(min(F.length-1,floor(c.rr(0,F.length))),1)[0]; sitT(b,i,true); } }   // the ones who missed the last boat
  if(open){ const p=board?SRV.near(c,(x0+x1)/2-g*.9,tf+.95,.26):null; if(p&&SRV.clear(c,p[0],p[1],.8)&&offB(p[0],p[1],1.25)&&c.chance(.7)) c.npc(SRV.p(c,60,'ferry',{role:'Deckhand',x:p[0],z:p[1],yaw:PI+c.rr(-.4,.4),poseFn:SRV.arms,lines:S.deck}));
    if(trolley){ const p2=SRV.round(c,trolley,.42); if(p2) c.npc(SRV.p(c,61,'ferry',{role:'Porter',x:p2[0],z:p2[1],yaw:atan2(trolley.x-p2[0],trolley.z-p2[1]),pose:'stand',lines:S.porter})); }
    if(c.chance(.4)){ const p3=VL.spot(c,H,[x0+.6,tf+.8,x1-.6,z1-.8]); if(p3&&SRV.clear(c,p3[0],p3[1],.8)) c.npc(SRV.p(c,62,'cleaner',{role:'Cleaner',x:p3[0],z:p3[1],yaw:c.rr(-PI,PI),poseFn:SRV.sweep,lines:S.cleaner})); } }
  else if(!on&&c.chance(.5)){ const p3=VL.spot(c,H,[x0+.6,tf+.8,x1-.6,z1-.8]); if(p3&&SRV.clear(c,p3[0],p3[1],.8)) c.npc(SRV.p(c,62,'cleaner',{role:'Cleaner',x:p3[0],z:p3[1],yaw:c.rr(-PI,PI),poseFn:SRV.sweep,lines:S.cleaner})); }
  if(on&&chair) c.sit(chair,0,SRV.p(c,70,'ferry',{role:'Ferry agent',lines:open?S.agent:SRV.shutL(c,S),poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.75; P.lf=P.rf=-1.0; P.hx=.2; }}));
  VL.seats(c,benches,1); if(chair&&!on) VL.seats(c,[chair],1);
}};

// ================================================================ gym: Basalt Gym. The front desk, the treadmills under the screens, the weights by the mirror, the punchbags, the changing rooms, a studio in the big ones
// the front desk: a counter with the logo, the screen and the towels, a low cabinet of protein tubs behind, a stool
FURN.srv_gymdesk={w:1.8,d:1.25,h:1.15,front:.55,col:[[0,.42,.9,.2,1.1],[0,-.5,.9,.12,1.15],[-.88,0,.02,.6,1.05],[.88,0,.02,.6,1.05]],seats:[[0,-.08,0,.66]],build(m,o,it,c){ const r=rg(c),P=fc(o.col||0x2b2b2d),A=fc(o.acc||0xc2452a),T=fc(0x8a8f92,'GLOSS',{a:.4});
  m.box(0,0,.42,.9,1.05,.2,P); m.box(0,1.05,.42,.92,.04,.22,T,0,63); m.box(0,.78,.621,.9,.07,.003,A,0,1); m.box(0,.3,.622,.34,.24,.003,A,0,1); for(let k=0;k<6;k++) m.box(-.25+k*.1,.4,.626,.03,.06,.001,FM.white,0,1);   // BASALT
  for(const s of [-1,1]) m.box(s*.88,0,0,.02,1.05,.6,P); m.box(0,0,-.5,.9,1.12,.12,P); m.box(0,1.12,-.5,.9,.02,.13,T,0,63);
  for(let x=-.78;x<.8;x+=.16){ const C=fc([0x2b2b2d,0xf2efe6,0xc2452a,0x2f6f73][floor(r()*4)]); m.cyl(x,1.14,-.5,.06,.06,.2,10,C); m.cyl(x,1.24,-.5,.062,.062,.06,10,fc(mulc(C.c,.6))); m.box(x,1.18,-.44,.04,.05,.002,FM.white,0,1); }   // protein tubs
  m.box(-.45,1.09,.38,.14,.01,.1,FM.dgrey,0,63); m.box(-.45,1.1,.34,.13,.2,.015,FM.black); m.box(-.45,1.13,.356,.11,.14,.001,{c:[.5,.8,1],m:MAT.SCREEN,s:6,q:1},0,1);  // the screen
  for(let k=0;k<5;k++) m.box(.45,1.09+k*.045,.42,.16,.04,.1,FM.white,(r()-.5)*.1,63); m.box(.12,1.09,.5,.05,.02,.04,FM.dgrey,0,63);                              // towels, the card reader
  const sz=-.08; m.cyl(0,0,sz,.18,.2,.03,8,FM.dgrey); m.tube([0,.03,sz],[0,.6,sz],.025,6,FM.chrome); m.box(0,.6,sz,.2,.06,.19,fc(0x1b1b1b)); }};
// an exercise bike: the flywheel at the front, the bars and the little screen, the saddle (the rider faces the flywheel)
FURN.srv_bike={w:.55,d:1.15,h:1.25,col:[[0,0,.25,.55,1.1]],seats:[[0,.3,PI,.82]],build(m,o){ const F=fc(o.col||0x2b2b2d),A=fc(o.acc||0xc2452a,'GLOSS',{a:.4}),K=fc(0x1b1b1b);
  for(const z of [-.45,.45]) m.box(0,0,z,.25,.05,.05,F); m.tube([0,.05,.45],[0,.05,-.45],.03,5,F); m.tube([0,.05,.3],[0,.78,.3],.035,6,F); m.box(0,.78,.3,.09,.06,.14,K);
  m.tube([-.035,.42,-.3],[.035,.42,-.3],.21,14,A); m.tube([-.04,.42,-.3],[.04,.42,-.3],.06,8,FM.chrome); m.tube([0,.05,-.3],[0,.42,-.3],.03,5,F);
  m.tube([0,.42,-.3],[0,1.05,-.4],.035,6,F); m.tube([-.25,1.05,-.36],[.25,1.05,-.36],.018,5,K); for(const s of [-1,1]) m.tube([s*.25,1.05,-.36],[s*.25,1.0,-.2],.018,5,K);
  m.box(0,1.08,-.44,.1,.08,.04,FM.black); m.box(0,1.1,-.399,.08,.05,.002,{c:[.4,.9,1],m:MAT.SCREEN,s:3,q:1},0,1);
  m.tube([-.13,.42,-.02],[.13,.42,-.02],.012,4,FM.chrome); for(const s of [-1,1]) m.box(s*.14,.38,-.02,.03,.03,.06,K,0,63); }};
// a rowing machine: the rail, the sliding seat, the footplates and the fan wheel at the front (the rower faces it)
FURN.srv_rower={w:.55,d:2.1,h:.6,col:[[0,0,.25,1.02,.5]],seats:[[0,.4,PI,.3]],build(m,o){ const F=fc(o.col||0x2b2b2d),A=fc(o.acc||0x2f6f73,'GLOSS',{a:.4}),K=fc(0x1b1b1b);
  m.box(0,.1,.2,.05,.04,.82,FM.chrome,0,63); m.box(0,0,.98,.22,.12,.05,F); m.box(0,0,-.75,.2,.1,.22,F); m.tube([-.09,.32,-.78],[.09,.32,-.78],.24,14,A); m.tube([-.1,.32,-.78],[.1,.32,-.78],.08,8,F);
  m.box(0,.14,.4,.12,.06,.13,K); for(const s of [-1,1]){ m.box(s*.1,.1,-.4,.06,.2,.03,F,0,63); m.box(s*.1,.1,-.36,.055,.03,.06,K,0,63); }
  m.tube([-.2,.36,-.52],[.2,.36,-.52],.014,5,K); m.tube([0,.36,-.52],[0,.36,-.62],.004,3,K); m.tube([0,.42,-.75],[0,.75,-.56],.02,5,F); m.box(0,.75,-.56,.08,.07,.02,FM.black); m.box(0,.77,-.538,.06,.04,.002,{c:[.4,.9,1],m:MAT.SCREEN,s:5,q:1},0,1); }};
// a power rack: four uprights, the bar on its hooks, the safety arms, plates on their pegs (the lifter stands inside)
FURN.srv_rack={w:1.9,d:1.3,h:2.3,col:[[0,0,.68,.62,2.3]],build(m,o){ const F=fc(o.col||0x2b2b2d),K=fc(0x1b1b1b),C=FM.chrome,A=fc(o.acc||0xc2452a);
  for(const sx of [-.62,.62]){ for(const sz of [-.55,.55]) m.box(sx,0,sz,.035,2.22,.035,F,0,63); m.box(sx,0,0,.05,.04,.62,F,0,63); m.box(sx,2.18,0,.04,.05,.6,F,0,63); m.box(sx,.62,.15,.025,.03,.42,C,0,63); }
  for(const sz of [-.55,.55]) m.box(0,2.18,sz,.66,.05,.035,F,0,63); m.tube([-.66,2.12,.55],[.66,2.12,.55],.016,5,C);
  m.tube([-.95,1.36,.5],[.95,1.36,.5],.014,5,C); for(const s of [-1,1]){ m.box(s*.62,1.3,.53,.04,.06,.04,A,0,63); m.tube([s*.72,1.36,.5],[s*.8,1.36,.5],.22,14,K); m.tube([s*.8,1.36,.5],[s*.84,1.36,.5],.17,12,K); }
  for(const s of [-1,1]) for(const y of [.45,.9]){ m.tube([s*.66,y,-.55],[s*.82,y,-.55],.02,4,C); m.tube([s*.7,y,-.55],[s*.76,y,-.55],y<.5?.22:.16,12,K); } }};
// a flat bench for the dumbbells; a row of kettlebells on a low shelf; a rack of rolled mats; an exercise ball; a yoga mat on the floor
FURN.srv_flat={w:.42,d:1.25,h:.45,col:[[0,0,.15,.6,.45]],seats:[[0,0,PI/2,.45]],build(m,o){ const F=fc(o.col||0x2b2b2d),K=fc(0x1b1b1b); m.box(0,.36,0,.14,.09,.6,K); for(const z of [-.45,.45]){ m.box(0,0,z,.2,.04,.04,F); m.tube([0,.04,z],[0,.36,z*.8],.03,5,F); } }};
FURN.srv_kbells={w:1.3,d:.38,h:.5,build(m,o,it,c){ const r=rg(c),F=fc(o.col||0x2b2b2d),K=fc(0x1b1b1b); m.box(0,0,0,.64,.05,.18,F); m.box(0,.05,-.16,.64,.1,.02,F); for(let x=-.52;x<.56;x+=.21){ const s=.07+(x+.6)*.03; m.blob(x,.05+s,0,s,s,s,K,3,0,1,1); m.tube([x-s*.55,.05+s*1.8,0],[x+s*.55,.05+s*1.8,0],.012,5,K); m.tube([x-s*.55,.05+s*1.4,0],[x-s*.55,.05+s*1.8,0],.012,4,K); m.tube([x+s*.55,.05+s*1.4,0],[x+s*.55,.05+s*1.8,0],.012,4,K); } }};
FURN.srv_mats={w:1.2,d:.45,h:1.2,col:[[0,0,.6,.22,1.2]],build(m,o,it,c){ const r=rg(c),W=fc(0x8a6646,'PLANK'); m.box(0,0,-.2,.6,1.2,.02,W); for(const y of [0,.4,.8,1.18]) m.box(0,y,0,.6,.02,.22,W,0,63); for(const s of [-1,1]) m.box(s*.59,0,0,.02,1.2,.22,W);
  for(const y of [.02,.42,.82]) for(let x=-.48;x<.5;x+=.16) m.tube([x,y+.075,-.18],[x,y+.075,.2],.07,8,fc([0x2f6f73,0x8a3f4a,0x5a4a6a,0x6d7f4a,0x2b2b2d][floor(r()*5)])); }};
FURN.srv_ball={w:.6,d:.6,h:.6,col:[[0,0,.22,.22,.55]],build(m,o){ m.blob(0,.3,0,.3,.29,.3,fc(o.col||0x5a7fa8,'GLOSS',{a:.5}),4,0,1,1); }};
FURN.srv_yogamat={w:.62,d:1.8,h:.01,col:false,build(m,o){ m.box(0,0,0,.3,.008,.88,fc(o.col||0x2f6f73)); }};
// an invisible floor piece under a shower, so nothing else is put inside its glass
FURN.srv_wet={w:.92,d:.92,h:.04,col:[[0,0,.44,.44,.04]],build(){}};

SRV.runP=(P,q)=>poseWalk(P,GAME.t*9.5+q.off*7,5.6);
SRV.pedal=(P,q)=>{ const t=GAME.t*7+q.off*3,s=sin(t),k=cos(t); P.tx=.35; P.hx=-.15; P.la=P.ra=-1.05; P.lf=P.rf=-.35; P.las=P.ras=.12; P.lt=-1.25+.28*s; P.ls=1.15+.35*k; P.rt=-1.25-.28*s; P.rs=1.15-.35*k; };
SRV.rowP=(P,q)=>{ const s=(sin(GAME.t*2.4+q.off*3)+1)/2; P.lt=P.rt=-2.15+.65*s; P.ls=P.rs=2.3-2.2*s; P.tx=.4-.7*s; P.la=P.ra=-1.4+1.1*s; P.lf=P.rf=-1.9*s; P.las=P.ras=.15; };
SRV.pressP=(P,q)=>{ poseDown(P,1,-1); const s=(sin(GAME.t*1.8+q.off*4)+1)/2; P.la=P.ra=-1.55+.6*(1-s); P.lf=P.rf=-1.6*(1-s); P.las=P.ras=.12+.4*(1-s); };
SRV.punchP=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const u=GAME.t*2.2+q.off,t1=u%1,t2=(u+.5)%1,j=t1<.2?sin(t1/.2*PI):0,j2=t2<.2?sin(t2/.2*PI):0; P.lt=-.25; P.ls=.3; P.rt=.15; P.tx=.12; P.ra=-.9-.7*j; P.rf=-2.0+1.8*j; P.la=-.9-.7*j2; P.lf=-2.0+1.8*j2; P.las=P.ras=.25; P.ty=.25*(j-j2); };
SRV.curlP=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*2.6+q.off*3; P.la=P.ra=-.1; P.lf=-.2-.95*(1+sin(t)); P.rf=-.2-.95*(1-sin(t)); P.las=P.ras=.12; };
SRV.squatP=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const s=(1-cos(GAME.t*1.6+q.off*3))/2; P.hy=-.45*s; P.lt=P.rt=-1.3*s; P.ls=P.rs=1.9*s; P.tx=.45*s; P.la=P.ra=-.4; P.lf=P.rf=-2.4; P.las=P.ras=1.0; };
SRV.toeP=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const s=(sin(GAME.t*.9+q.off*2)+1)/2,b=.4+.9*s; P.tx=b; P.hx=.2; P.la=P.ra=-b; P.lf=P.rf=-.1; };
SRV.treeP=(P,q)=>{ poseIdle(P,0); P.la=P.ra=-2.9; P.lf=P.rf=-.1; P.las=P.ras=-.15; P.rt=-.5; P.rs=1.9; P.rts=.9; P.hyw=0; };
SRV.warP=(P,q)=>{ poseIdle(P,0); P.las=P.ras=1.5; P.la=P.ra=0; P.lf=P.rf=0; P.lt=-.7; P.ls=.8; P.rt=.5; P.rs=0; P.hy=-.12; P.hyw=-.6; };
SRV.lotusP=(P,q)=>{ poseSit(P); P.hy=-.82; P.lt=P.rt=-1.45; P.ls=P.rs=2.4; P.lts=P.rts=.85; P.la=P.ra=-.35; P.lf=P.rf=-.6; P.las=P.ras=.35; P.hx=.1+.04*sin(GAME.t*.4+q.off); };
// along one wall, one piece after another from za towards zb (pieces that will not go are skipped)
SRV.wallRun=(c,room,side,za,zb,kinds,o={},gap=.12)=>{ const out=[],dir=zb<za?-1:1; let z=za; for(const k of kinds){ const w=(o[k]&&o[k].w)||FURN[k].w; let it=null; for(let e=0;e<48&&!it;e++){ const zc=z+dir*(w/2+e*.25); if(dir<0?zc-w/2<zb:zc+w/2>zb) break; it=c.fit(k,room,side,SRV.tz(c,room,side,zc),o[k]||{}); if(it) z=zc+dir*(w/2+gap); } if(it) out.push(it); } return out; };
SRV.GY={
  desk:['Welcome to Basalt Gym. Sign in, swipe in, and try not to look at the stairs on the way out.','Towels are a dollar. Smiles are free. I’m out of smiles.','Day passes, personal training, protein shakes. Or you can just stand there. Plenty do.','We open at six. The keen ones are here at quarter to, knocking.'],
  trainer:['Your body is a temple. This one is more of a garden shed, but we can work with a shed.','No pain, no gain. Some pain, some gain. Mild discomfort, a biscuit.','Squat with your legs, not your face. Why does everybody squat with their face?','I’ve trained three champions and a man who wanted to fit into his wedding suit. He was the hardest.'],
  runner:['…can’t… talk… kilometre… nine…','Keep at it and this treadmill reaches the mainland eventually. Quicker than the ferry.','I’m running from my problems. They’re keeping up.'],
  lifter:['Spot me. No, spot me. It means help, not watch.','One more. That’s what I said four ago.','I don’t lift to look good. I lift so I can carry all the shopping in one go. That’s the dream.'],
  boxer:['Jab, jab, cross. The bag never hits back. That’s why I like it.','Imagine it’s your landlord. Everybody does.'],
  curler:['I’m not looking at myself. I’m checking my form. My form looks great.','Twelve reps, then a photo, then twelve more for the photo.'],
  cyclist:['Forty kilometres and I’m still next to the water cooler.','Best view on the island, this bike. It’s of the wall.'],
  rower:['I row every morning. I have never once left the building.','My grandad rowed the actual harbour. He’d laugh at this. Then he’d want a go.'],
  stretch:['I mostly come for the stretching. And the sitting down after the stretching.','Warm-up, cool-down, sit-down. That’s my programme.'],
  yogi:['Breathe in… and out. And in. Somebody at the back is breathing very aggressively.','Now, downward dog. Not you, Gerald, that’s a nap.','Find your centre. If you can’t find it, it’s probably under a mat.'],
  student:['I’m very flexible. Just not in the directions they want.','This is the tree pose. I’m more of a shrub.','I came for inner peace. So far I’ve found my outer knees.'],
  changing:['Somebody has taken my towel. And my left sock. Just the left one.','The showers go from cold to lava with no stop in between. Very Cinder Bay.'],
  cleaner:['Wipe the machines down after, please. Wipe them down. Nobody wipes them down.','Forty years I’ve cleaned gyms. Never once used one. Look at me. Perfect health. Make of that what you will.'],
  late:['We’re closed. The machines are resting. Unlike me.','Back at six. Bring a towel. Bring two; they’re very small.'],
  tread:['You run for two minutes. The screen says you burned eleven calories: one biscuit, or most of a crumb.','You set it to “HILL”. The treadmill tilts up. Your legs put in a complaint.','You step on, it starts, you step off. The belt keeps going without you, like everybody else.'],
  bag:['You hit the bag. It swings back and nudges you gently, like a big leather cow.','Jab, jab, cross. Your wrist makes a noise. The bag is unmoved.','You hit the bag as hard as you can. Somewhere outside, a gull is unimpressed.'],
  dumb:['You pick up the smallest dumbbell. Then the next. Then you put them both back and nod knowingly.','You curl a dumbbell ten times and watch your arm in the mirror. Nothing happens. Give it a year.'],
  bench:['You lie on the bench and look up at the bar. The bar looks back. Neither of you moves.','You lift the empty bar. Twice. Somebody nearby nods, respectfully or sympathetically.'],
  rack:['The squat rack. A sign on it: “NO CURLS IN THE SQUAT RACK.” Underneath someone has written “WHY NOT”, and someone else “YOU KNOW WHY”.','Chalk on every bar, and a dent in the floor where somebody dropped a personal best.'],
  bells:['Kettlebells in a row, smallest to largest, like a family of very heavy ducks.','You swing a kettlebell once. It swings you back.'],
  mirror:['You flex. The mirror is polite about it.','The mirror is so big you can watch yourself doing nothing from three angles.','The mirror has seen everything. It has a face that says so.'],
  cooler:['The water cooler glugs. Somebody has stuck a note on it: “THIS IS NOT A PROTEIN SHAKE.”','You drink a cone of water, then another. The cones are tiny; it’s a business model.'],
  scale:[()=>`You step on the scale. It says ${58+floor(R()*40)} kilos, thinks about it, and adds two.`,'The scale shows a number and a little sad face. Somebody has stuck the sad face on with tape.'],
  times:['CLASSES · 7:00 SPIN · 12:30 CORE · 18:00 YOGA · 19:00 BOX-FIT · 20:00 “GENTLE” (IT ISN’T)','A note pinned under the timetable: “ZUMBA CANCELLED. PERMANENTLY. YOU KNOW WHAT YOU DID.”'],
  locker:['You open a locker. Inside: one sock, and the smell of every sock that came before it.','Locker 23 has three padlocks on it. Nobody knows what’s inside. Nobody asks.'],
  shower:['You run the shower. Cold, colder, scalding, gone. Very Cinder Bay.','The water pressure is best described as “drizzle with ambition”.'],
  poster:['A poster: “PAIN IS WEAKNESS LEAVING THE BODY.” Underneath, in pencil: “and arriving in the knees”.','A poster of a man lifting a boulder. The boulder looks like it’s enjoying it more.'],
  mats:['A rack of rolled mats and a heap of exercise balls, one of them slowly escaping across the floor.'],
  dark:['The gym is dark and still. The treadmill screens glow faintly, like something resting with one eye open.','The machines stand in rows in the dark, waiting for six o’clock and somebody keen.'],
};
SRV.GY.menu=c=>VL.menu(c.name||'Basalt Gym','Train hard. Rest harder. Pay at the desk.',[
  VL.food('A gym session',15,20,'An hour on the machines and a shower. Your legs have opinions now, and they are fast ones',{spice:90,d:'+20 health, and you sprint faster for a while'}),
  VL.food('A personal training session',30,35,'Forty minutes with a trainer who counts very slowly. You can’t feel your arms, but your legs are very fast',{spice:150,d:'+35 health, and you sprint faster for longer'}),
  VL.food('A protein shake',4,8,'Vanilla, or a colour that claims to be vanilla',{spice:30,d:'+8 health, and a little spring in your step'}),
  VL.buy('Hire a towel',1,'Small, white, slightly crunchy',()=>'A towel the size of a tea towel and the texture of toast'),
  VL.info('Membership','“Twelve months, paid up front. Cancellation in person, in writing, under a full moon.”')]);
SRV.GY.pt=c=>VL.menu('The trainer','“What are we working on? Don’t say everything.”',[
  VL.food('A personal training session',30,35,'Forty minutes of “one more”. You can’t feel your arms, but your legs are very fast',{spice:150,d:'+35 health, and you sprint faster for longer'}),
  VL.free('Ask for a tip','Free advice, worth every cent',()=>pick(['“Drink water. Sleep. Stop doing whatever you’re doing with your knees.”','“Warm up first. Not with a pie.”','“Lift with your legs. The back is for carrying regrets.”'],R))]);

VEN.gym={name:'Gym',door:'the gym',ex:.84,hours:VL.open(6,22),busy:h=>h<6||h>=22?.1:.25+.75*max(exp(-((h-7)**2)/1.0),exp(-((h-12.6)**2)/1.2),exp(-((h-18.5)**2)/2.2)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=5.5&&h<6||h>=22&&h<22.5),on=open||staff,S=SRV.GY,{x0,x1,z0,z1,W,D}=c;
  // L: the desk and the changing rooms on the left (the street door is right of the middle); the studio, if any, on the other side
  const {lx}=SRV.door(c),L=lx>c.cx+.05?true:lx<c.cx-.05?false:SRV.sp(c,[true,false],2),side=L?'left':'right',oside=L?'right':'left',g=L?-1:1;
  const pal=SRV.sp(c,[[0x2b2b2d,0xc2452a],[0x23304a,0xd9a62e],[0x2b2b2d,0x2f8f6a],[0x3a3f46,0xe0582a]],4),bd=W<4?2.6:clamp(D*.24,2.6,3.6),zt=z0+bd,stu=W>=6.8&&D>=13,two=W>=4.4;
  const G=c.room(x0,zt,x1,z1,{name:'gym',floor:'rubber',wall:SRV.sp(c,['grey','white','sky','cream'],2),light:{kind:'panel',col:'cool',k:SRV.k(open,staff,1.6),n:SRV.lg(W,z1-zt,2.8)}});
  // across the back: the changing rooms by the desk side, the studio beyond them in the big gyms
  const sw=stu?clamp(W-3.9,3.0,4.4):0,cw=(W-sw)/(two?2:1),ca=L?x0:x0+sw,CR=[];
  for(let i=0;i<(two?2:1);i++){ const a=ca+i*cw,b=a+cw,id=c.room(a,z0,b,zt,{name:two?(i===0)===L?'men’s changing room':'women’s changing room':'changing room',frost:true,floor:'tile',wall:SRV.sp(c,['white','sky','grey'],6+i),light:{kind:'panel',col:'neutral',k:on?1.25:.15,n:[1,1]}}); c.link(G,id,{at:cw>=2.4?(a+b)/2:(i===0)===L?b-.55:a+.55,door:true,w:.82}); CR.push(id); }   // the door to one side in a narrow room, the lockers down the other
  let Stu=null; if(stu){ const a=L?x1-sw:x0,b=a+sw; Stu=c.room(a,z0,b,zt,{name:'studio',floor:'plank',wall:SRV.sp(c,['butter','sage','cream'],7),light:{kind:'pendant',col:'warm',k:on?1.3:.15,n:SRV.lg(sw,bd,2.8)}}); c.link(G,Stu,{at:(a+b)/2,door:true,w:1.0}); }
  const tz=(s,z)=>SRV.tz(c,G,s,z),gd=z1-zt;
  // the front desk by the door, the gym's name over it, the water cooler beside it
  const desk=SRV.first([[side,z1-1.25],[oside,z1-1.25],[side,z1-2.1],[oside,z1-2.1],[side,z1-2.7],[oside,z1-2.7],[side,(zt+z1)/2],[oside,(zt+z1)/2]],([s,z])=>c.fit('srv_gymdesk',G,s,tz(s,z),{col:pal[0],acc:pal[1]}));
  const dS=desk?VL.sideOf(desk):side,dO=dS==='left'?'right':'left',dz=desk?desk.z:z1;
  if(desk&&c.H>=2.75) c.hang('sign',G,dS,tz(dS,desk.z),min(2.05,c.H-.6),{w:1.5,h:.34,col:pal[0],ink:pal[1]});
  const cooler=SRV.first(desk?[[dS,dz-1.2],[dS,dz+1.2],[dO,dz-1.2],[dO,dz]]:[[side,z1-.8],[oside,z1-.8]],([s,z])=>c.fit('watercooler',G,s,tz(s,z),{}));
  const zS=desk?dz-1.25-(cooler&&VL.sideOf(cooler)===dS&&cooler.z<dz?.45:0):z1-.6;    // where the free wall behind the desk starts
  // the cardio along the other wall (or behind the desk), screens over it; failing both, a row in the middle facing the street
  const nC=W<4?2:W<6?4:5,kinds=['treadmill','treadmill','treadmill','srv_bike','treadmill','srv_bike','srv_rower'].slice(0,nC+1),mo={srv_bike:{col:pal[0],acc:pal[1]},srv_rower:{col:pal[0]}};
  let cS=dO,cardio=SRV.wallRun(c,G,dO,z1-.6,zt+1.2,kinds,mo,.15);
  if(cardio.length<2){ for(const it of cardio) c.drop(it); cS=dS; cardio=SRV.wallRun(c,G,dS,zS,zt+1.2,kinds,mo,.15); }
  if(cardio.length<2){ for(const it of cardio) c.drop(it); cS=null; cardio=[]; const zr=zt+min(3.2,gd*.45); for(let k=0;k<nC;k++){ const x=(x0+x1)/2+(k-(nC-1)/2)*.95; const it=c.tryPut(k%3===2?'srv_bike':'treadmill',x,zr,PI,{keep:true,...(k%3===2?mo.srv_bike:{})}); if(it) cardio.push(it); } }
  for(const it of cardio){ const s=VL.sideOf(it); if(s==='left'||s==='right') c.hang('screenwall',G,s,tz(s,it.z),1.6,{w:.72,h:.42,tint:on?[.6,.85,1]:[.1,.13,.2],s:on?7:2}); }
  // the weights on the other wall from the cardio (behind the desk if they can), the mirror over them, a flat bench in front;
  // the rack and the bench press at the back, the punchbags, the mats
  let wS=cS===dS?dO:dS,wts=SRV.wallRun(c,G,wS,wS===dS?zS:z1-.8,zt+.4,['weights','srv_kbells','weights'],{srv_kbells:{col:pal[0]}},.2);
  if(!wts.length){ wS=wS===dS?dO:dS; wts=SRV.wallRun(c,G,wS,wS===dS?zS:z1-.8,zt+.4,['weights','srv_kbells'],{srv_kbells:{col:pal[0]}},.2); }
  const rackAt=fr=>SRV.first([['back',L?.75:.25],['back',.5],['back',L?.25:.75],[dO,tz(dO,zt+1.2)],[dS,tz(dS,zt+1.2)],['mid',(x0+x1)/2+g*1.3],['mid',(x0+x1)/2-g*1.3],['mid',(x0+x1)/2]],([s,t])=>s==='mid'?c.tryPut('srv_rack',t,zt+1.7,0,{keep:true,col:pal[0],acc:pal[1],front:fr}):c.fit('srv_rack',G,s,t,{col:pal[0],acc:pal[1],front:fr}));
  // a narrow gym has no floor in the middle for the bench press: it takes the back wall, before the rack does
  let bp0=null; if(W<4.2) for(const [t,z] of [[.5],[L?.7:.3],[L?.3:.7],[null,zt+1.5],[null,zt+1.8],[null,zt+2.2],[null,zt+2.6]]){ const it=t!=null?c.fit('benchpress',G,'back',t,{}):c.tryPut('benchpress',(x0+x1)/2,z,0,{keep:true}); if(!it) continue; const [ux,uz]=c.at(it,.75,.3); if(c.canWalk(ux,uz,.2)&&c.canWalk(it.x,it.z+1.0,.22)){ bp0=it; break; } c.drop(it); }
  const rack=rackAt(.8)||rackAt(0);   // (with room to step in under the bar, if it can have it)
  if(!wts.some(it=>it.kind==='weights')){ const it=SRV.first([.5,.3,.7,.15,.85],t=>c.fit('weights',G,'back',t,{}))||SRV.free(c,'weights',G,{}); if(it){ wts.unshift(it); wS=VL.sideOf(it); } }   // (no side wall: the back wall, else a stand on the floor)
  const mirrors=[]; for(const it of wts) if(it.kind==='weights'){ const m=c.hang('mirror',G,wS,tz(wS,it.z),1.06,{w:1.6,h:min(1.15,c.H-1.35),frame:0x8a8f92}); if(m) mirrors.push(m); }
  // a flat bench to one side in front of the dumbbells, and somewhere to stand at them that the bench press won't then take
  const dumbAt=()=>wts[0]&&wts[0].kind==='weights'?SRV.first([[0,.65],[-.5,.65],[.5,.65],[0,.9]],([a,b])=>{ const q=c.at(wts[0],a,b); return c.canWalk(q[0],q[1],.22)&&!SRV.seatNear(c,q[0],q[1],.8)?q:null; }):null;
  let dumb=null; const flat=wts[0]?SRV.first(wts[0].kind==='weights'?[[.42,1.05],[-.42,1.05],[0,1.3],null]:[[0,1.05]],ab=>{ if(!ab) return null; const it=c.tryPut('srv_flat',...c.at(wts[0],ab[0],ab[1]),wts[0].yaw+PI/2,{keep:true,col:pal[0]}); if(!it) return null; if(wts[0].kind==='weights'&&!(dumb=dumbAt())){ c.drop(it); return null; } return it; }):null;
  if(!dumb) dumb=dumbAt();
  let bp=bp0; const cxg=(x0+x1)/2; for(const z of [zt+.92,zt+2.2,(zt+z1)/2,zt+3.4,z1-3.0]) for(const x of [cxg-g*.6,cxg+g*.9,cxg,cxg-g*1.3,cxg+g*1.4]) for(const y of [PI,PI/2,-PI/2]){ if(bp) break; const it=c.tryPut('benchpress',x,z,y,{keep:true}); if(!it) continue; const [ux,uz]=c.at(it,.75,.3); if(c.canWalk(ux,uz,.2)&&(!dumb||c.canWalk(dumb[0],dumb[1],.22))) bp=it; else c.drop(it); }
  const bags=[]; for(const w of L?['br','bl','fr']:['bl','br','fl']){ if(bags.length>=(W>=6?2:1)) break; const it=VL.corner(c,'punchbag',G,w,{col:SRV.sp(c,[0x8a2a28,0x2b2b2d,0x23304a],8)}); if(it) bags.push(it); }
  const mats=Stu?null:VL.wall(c,'srv_mats',G,[dO,dS,'back'],{},[.5,.3,.7,.2,.8])||VL.corners(c,'srv_mats',G,{},L?['br','bl','rb','lb']:['bl','br','lb','rb']);
  if(mats) for(const e of [.75,-.75]) c.tryPut('srv_ball',...c.at(mats,e,.55),0,{keep:true,col:SRV.sp(c,[0x5a7fa8,0x8a3f4a,0x6d7f4a],9)});
  const times=SRV.hangLook(c,'noticeboard',G,[...[(zt+z1)/2,zt+.9,z1-1.4].flatMap(z=>[[dO,tz(dO,z)],[dS,tz(dS,z)]]),['back',.5]],1.35,{},'Read the class timetable',S.times);
  SRV.hangLook(c,'srv_poster',G,[['back',L?.4:.6],['back',L?.15:.85],...[(zt+z1)/2+.5,zt+1.8,(zt+z1)/2-.7,z1-2.4,zt+.75,(zt+z1)/2+1.4,z1-3.2].flatMap(z=>[[dS,tz(dS,z)],[dO,tz(dO,z)]]),['back',.5],['back',L?.75:.25]],1.3,{kind:'gym',col:0xf2efe6,ink:pal[1]},'Read the poster',S.poster)||(Stu&&SRV.hangLook(c,'srv_poster',Stu,[[L?'left':'right',.5],[L?'left':'right',.25],['front',L?.2:.8]],1.3,{kind:'gym',col:0xf2efe6,ink:pal[1]},'Read the poster',S.poster));
  // the changing rooms: lockers down one wall, a bench, a shower in a back corner, a basin and its mirror
  const shw=[],lks=[]; CR.forEach((id,i)=>{ const r=c.R(id),ww=r.x1-r.x0,dd=r.z1-r.z0,ls=(i===0)===L?'left':'right',os=ls==='left'?'right':'left',n=clamp(floor((dd-.5)/.36),3,8);
    // the shower first, in a back corner away from the lockers' wall (its tiled sides to the walls), else the other back corner, else a front corner
    const SY={bl:0,br:-PI/2,fl:PI/2,fr:PI},SP={bl:[r.x0+.56,r.z0+.56],br:[r.x1-.56,r.z0+.56],fl:[r.x0+.56,r.z1-.56],fr:[r.x1-.56,r.z1-.56]},o1=os==='left'?'l':'r',o2=ls==='left'?'l':'r';
    let sh=null; if(ww>=1.45) for(const k of ['b'+o1,'b'+o2,'f'+o2,'f'+o1]){ const it=c.tryPut('shower',SP[k][0],SP[k][1],SY[k],{keep:true}); if(!it) continue; const q=c.at(it,.12,.9); if(c.roomAt(q[0],q[1])&&c.canWalk(q[0],q[1],.22)){ sh=it; break; } c.drop(it); }
    if(sh){ c.put('srv_wet',sh.x,sh.z,0,{}); shw.push(sh); }
    let lk=null; for(const s2 of [ls,os]) for(let k=n;k>=3&&!lk;k--) for(const e of [.5,.7,.3,.85,.15]){ if(lk) break; const tb=s2==='left'?e:1-e; lk=c.fit('lockers',id,s2,tb,{n:k,w:k*.36,col:SRV.sp(c,[0x5d7a7a,0x3d4d6a,0x8a8f92],10+i)}); } if(lk) lks.push(lk);
    const cs=lk?VL.sideOf(lk):ls,co=cs==='left'?'right':'left';
    const bs=c.fit('basin',id,'front',co==='left'?.78:.22,{})||VL.wall(c,'basin',id,[co,'back',cs,'front'],{},[.5,.3,.7,.85,.15]); if(bs) VL.above(c,bs,'mirror',1.2,{w:.5,h:.6});
    const bw=min(1.5,dd-1.3); if(ww>=2.0&&bw>=.9) SRV.first([[bw,.6],[bw,.75],[bw,.45],[.9,.7],[.9,.3]],([w2,t])=>c.fit('bench',id,co,t,{w:w2,back:false,col:FM.pine})); });
  // the studio: mats on the floor in rows facing the mirror and the teacher, the mat rack, a ball or two
  const ymats=[]; let tmat=null,sm=null; if(Stu){ const r=c.R(Stu),w=r.x1-r.x0,n=clamp(floor((w-.5)/.95),2,4); c.hang('mirror',Stu,'back',.5,.3,{w:min(3.4,w-.6),h:min(1.9,c.H-.6),frame:0x8a8f92});
    tmat=c.tryPut('srv_yogamat',(r.x0+r.x1)/2,r.z0+.75,PI/2,{col:0x8a3f4a}); for(let k=0;k<n;k++){ const it=c.tryPut('srv_yogamat',r.x0+(w-(n-1)*.95)/2+k*.95,r.z1-1.35,0,{col:SRV.sp(c,[0x2f6f73,0x5a4a6a,0x6d7f4a],11+k)}); if(it) ymats.push(it); }
    sm=VL.wall(c,'srv_mats',Stu,[L?'right':'left',L?'left':'right'],{},[.3,.6]); if(sm) c.tryPut('srv_ball',...c.at(sm,.7,.5),0,{keep:true,col:0x5a7fa8}); }
  // what you can press E at
  const freeT=cardio.filter(it=>it.kind==='treadmill').slice(-1)[0]; if(freeT) VL.lookAt(c,freeT,'Run on the treadmill',S.tread,{d:.4,sfx:'beep'});
  if(bags[0]) SRV.lk(c,...c.at(bags[0],0,.62),'Hit the punchbag',S.bag,{it:bags[0],sfx:'punch',r:1.1});
  if(wts[0]&&wts[0].kind==='weights') SRV.first([dumb,...[[0,.65],[-.5,.65],[.5,.65],[0,.9]].map(([a,b])=>c.at(wts[0],a,b))],q=>q&&c.canWalk(q[0],q[1],.22)&&SRV.clear(c,q[0],q[1],.8)&&!SRV.seatNear(c,q[0],q[1],.8)?SRV.lk(c,q[0],q[1],'Lift some dumbbells',S.dumb,{it:wts[0],sfx:'clank'}):null);
  const kb=wts.find(it=>it.kind==='srv_kbells'); if(kb) SRV.lookFree(c,kb,'Swing a kettlebell',S.bells,{d:.4,gap:.8,sfx:'clank'});
  if(rack){ const rw=rack.o.w??FURN.srv_rack.w,rd=rack.o.d??FURN.srv_rack.d,p=SRV.first([[0,rd/2+.3],[rw/2+.35,0],[-rw/2-.35,0],[0,rd/2+.55]],([a,b])=>{ const q=c.at(rack,a,b); return c.canWalk(q[0],q[1],.22)?q:null; }); if(p) VL.look(c,p[0],p[1],'Look at the squat rack',S.rack,{it:rack}); }
  if(bp) SRV.lk(c,...c.at(bp,.75,.3),'Try the bench press',S.bench,{it:bp,sfx:'clank',r:1.1});
  if(mirrors[1]) SRV.lookFree(c,wts.find(it=>it.kind==='weights'&&it!==wts[0])||wts[0],'Look in the mirror',S.mirror,{d:.5,gap:.8});
  if(cooler) VL.lookAt(c,cooler,'Have a drink of water',S.cooler,{d:.4,act:()=>{ const n=VL.freeHeal(5); if(n>0) UI.toast(`+${n} health`); }});
  const mu=mats||sm; if(mu&&!SRV.lookFree(c,mu,'Look at the mats',S.mats,{d:.4,gap:.8})){ const [mx,mz]=VL.front(c,mu,.45); if(c.canWalk(mx,mz,.22)&&SRV.clear(c,mx,mz,.6)) SRV.lk(c,mx,mz,'Look at the mats',S.mats,{it:mu}); }
  if(lks[0]) SRV.lookFree(c,lks[0],'Open a locker',S.locker,{d:.4,gap:.7});
  if(shw[0]) SRV.lk(c,...c.at(shw[0],.12,.9),'Run the shower',S.shower,{it:shw[0],sfx:'splash',r:1.0});
  if(!on) VL.look(c,(x0+x1)/2,z1-1.4,'Look at the dark gym',S.dark,{r:1.1});
  // people
  if(desk&&on) SRV.sitAs(c,desk,0,SRV.p(c,1,'trainer',{role:'Receptionist',lines:open?S.desk:S.late,...(open?{menu:S.menu(c),verb:'Talk to'}:{})}),SRV.tell);
  if(open){ const B=c.busy,gy=(n,o)=>SRV.p(c,n,'gym',o);
    cardio.forEach((it,i)=>{ if(it===freeT||!c.chance(.3+.6*B)) return; if(it.kind==='treadmill'){ const [x,z]=c.at(it,0,.12); c.npc(gy(10+i,{role:'Runner',x,z,yaw:it.yaw+PI,pose:'lie',dy:.21,poseFn:SRV.runP,lines:S.runner})); }
      else SRV.sitAs(c,it,0,gy(10+i,{role:it.kind==='srv_rower'?'Rower':'Cyclist',lines:it.kind==='srv_rower'?S.rower:S.cyclist}),it.kind==='srv_rower'?SRV.rowP:SRV.pedal); });
    if(bp&&c.chance(.5+.4*B)){ const [x,z]=c.at(bp,0,.1); c.npc(gy(20,{role:'Lifter',x,z,yaw:bp.yaw,pose:'lie',dy:.53,poseFn:SRV.pressP,lines:S.lifter}));
      const p=SRV.near(c,...c.at(bp,0,-1.1),.25); if(p&&c.chance(.7)) c.npc(SRV.p(c,21,'trainer',{role:'Trainer',x:p[0],z:p[1],yaw:atan2(bp.x-p[0],bp.z-p[1]),poseFn:SRV.arms,lines:S.trainer,menu:SRV.GY.pt(c),verb:'Talk to'})); }
    if(!c.npcs.some(q=>q.role==='Trainer')&&c.chance(.75)){ const near=rack||wts[0]||mats||flat; const p=near?SRV.round(c,near,.55):VL.spot(c,G,[x0+.7,zt+.7,x1-.7,z1-1.6]); if(p&&SRV.clear(c,p[0],p[1],.8)) c.npc(SRV.p(c,21,'trainer',{role:'Trainer',x:p[0],z:p[1],yaw:near?atan2(near.x-p[0],near.z-p[1]):c.rr(-PI,PI),poseFn:SRV.arms,lines:S.trainer,menu:SRV.GY.pt(c),verb:'Talk to'})); }
    if(rack&&c.chance(.35+.4*B)) c.npc(gy(22,{role:'Lifter',x:rack.x,z:rack.z,yaw:rack.yaw,pose:'lie',dy:0,poseFn:SRV.squatP,lines:S.lifter}));   // inside the rack (a 'lie' so the floor stays the rack's)
    bags.forEach((it,i)=>{ if(!c.chance(.3+.5*B)) return; const p=SRV.near(c,...c.at(it,.15,.58),.25); if(p&&SRV.clear(c,p[0],p[1],.5)) c.npc(gy(25+i,{role:'Boxer',x:p[0],z:p[1],yaw:atan2(it.x-p[0],it.z-p[1]),poseFn:SRV.punchP,lines:S.boxer})); });
    if(flat&&c.chance(.4+.4*B)) SRV.sitAs(c,flat,0,gy(30,{role:'Gym-goer',lines:S.curler}),(P,q)=>{ const t=GAME.t*2.6+q.off*3; P.la=P.ra=-.1; P.lf=-.2-.95*(1+sin(t)); P.rf=-.2-.95*(1-sin(t)); P.las=P.ras=.15; });
    const m2=mirrors[1]||mirrors[0]; if(m2&&c.chance(.5*B)){ const p=SRV.near(c,...c.at(m2,0,.9),.25); if(p&&SRV.clear(c,p[0],p[1],.7)) c.npc(gy(31,{role:'Gym-goer',x:p[0],z:p[1],yaw:m2.yaw+PI,poseFn:SRV.curlP,lines:S.curler})); }
    if(c.chance(.5)){ const p=VL.spot(c,G,[x0+.7,zt+.7,x1-.7,z1-1.6]); if(p&&SRV.clear(c,p[0],p[1],.8)) c.npc(gy(32,{role:'Gym-goer',x:p[0],z:p[1],yaw:c.rr(-PI,PI),poseFn:SRV.toeP,lines:S.stretch})); }
    if(c.chance(.35)){ const p=VL.spot(c,G,[x0+.7,zt+.7,x1-.7,z1-1.6]); if(p&&SRV.clear(c,p[0],p[1],.8)) c.npc(SRV.p(c,33,'cleaner',{role:'Cleaner',x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'work',lines:S.cleaner})); }
    CR.forEach((id,i)=>{ if(!c.chance(.25+.4*B)) return; const p=VL.spot(c,id); if(p&&SRV.clear(c,p[0],p[1],.7)) c.npc(SRV.p(c,40+i,c.chance(.5)?'robe':'gym',{role:'Gym-goer',x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',lines:S.changing})); });
    // a class in the studio at seven, half past twelve and six; otherwise somebody stretching on their own
    const cls=h>=7&&h<8||h>=12.5&&h<13.5||h>=18&&h<19.5; if(Stu&&tmat&&cls){ c.npc(SRV.p(c,50,'trainer',{role:'Yoga teacher',x:tmat.x,z:tmat.z,yaw:0,poseFn:SRV.treeP,lines:S.yogi}));
      ymats.forEach((it,i)=>{ if(c.chance(.85)) c.npc(gy(51+i,{role:'Yoga student',x:it.x,z:it.z-.1,yaw:PI,...(i%3===2?{pose:'lie',dy:0,poseFn:SRV.lotusP}:{poseFn:i%3?SRV.warP:SRV.treeP}),lines:S.student})); }); }
    else if(Stu&&ymats[0]&&c.chance(.5)) c.npc(gy(51,{role:'Gym-goer',x:ymats[0].x,z:ymats[0].z,yaw:PI,pose:'lie',dy:0,poseFn:SRV.lotusP,lines:S.stretch})); }
  else if(!on&&c.chance(.4)){ const p=VL.spot(c,G,[x0+.7,zt+.7,x1-.7,z1-1.6]); if(p&&SRV.clear(c,p[0],p[1],.8)) c.npc(SRV.p(c,33,'cleaner',{role:'Cleaner',x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'work',lines:S.cleaner})); }
  VL.seats(c,c.items.filter(it=>it.kind==='bench'),1);
}};

// ================================================================ museum: the Button Museum. A foyer with the gift counter, the donation box, the button jar and the visitors’ book;
// a gallery of wall cases, table cases and placards round the Great Button; in the deeper units a back gallery (the pearly suit, the press, the drawers), the curator’s office and the toilets
// a button facing +z with its back at z: r the radius, o.n its sides, o.holes 2 or 4 (none on the smallest)
SRV.btn=(m,x,y,z,r,M,o={})=>{ const n=o.n||8,zf=z+max(.003,r*.22); m.tube([x,y,z],[x,y,zf],r,n,M);
  for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; m.tri([x,y,zf],[x+cos(a)*r,y+sin(a)*r,zf],[x+cos(b)*r,y+sin(b)*r,zf],M); }
  const k=o.holes??(r>.015?4:0),e=r*.27,s=max(.0016,r*.1); if(k) for(const [a,b] of k===4?[[-1,-1],[1,-1],[1,1],[-1,1]]:[[-1,0],[1,0]]) m.box(x+a*e,y+b*e-s,zf+.0004,s,s*2,.0003,FM.black,0,1); };
// a button lying flat on a surface at y
SRV.fbtn=(m,x,y,z,r,M,k=4)=>{ const h=max(.003,r*.2); m.cyl(x,y,z,r,r,h,8,M); if(k&&r>.012){ const e=r*.27,s=max(.0016,r*.1); for(const [a,b] of k===4?[[-1,-1],[1,-1],[1,1],[-1,1]]:[[-1,0],[1,0]]) m.box(x+a*e,y+h,z+b*e,s,.0005,s,FM.black,0,16); } };
SRV.MU={
  // the eight themes of the cases: the buttons' colours, the velvet behind them, what you press E for and what you read
  th:[[0xf2eee4,0xe6e0d2,0xd9d4c8,0xcfd6d8,0xf6f4ee],[0xc9a24a,0xb8913a,0xd9b45a,0xa8823a,0xe0c070],[0x23304a,0xf2efe6,0x2f5d8a,0xc9a24a,0x8fb3c9],[0x6b4630,0x8a8f92,0x2b2b2d,0xb98a6a,0x5d7a6a,0xe9dcc2],[0xc2452a,0xe0b13a,0x2f6f73,0x8a3f4a,0x5d7a4a,0x7a4a8a,0xd9795d],[0x1c1c1e,0xf2efe6,0xc9a24a,0x8a1f24,0x2b2b2d],[0x8fb3c9,0x5d9a8a,0xd9a54a,0xcfe3e8,0x3f6a8a,0x1c1c1e,0x9a5a8a],[0x6b4630,0x8a6646,0xb98a6a,0xe9dcc2,0x4a3a2a,0xd9c9a8]],
  vel:[0x23304a,0x6a2a3a,0xe9e0c8,0x2f4a3a,0x2b2b2d,0x4a3a5a,0x1f4a4a,0xb8a888],
  cases:[
    ['Look at the shell buttons',['SHELL AND PEARL. Buttons cut from oyster shell by hand, one at a time, by people with very good eyesight and, by the end, none.','A card: “Mother-of-pearl, c. 1890. From a fisherman’s Sunday waistcoat. Outlived the fisherman, the waistcoat and two floods.”']],
    ['Look at the brass buttons',['BRASS AND UNIFORM. The island militia, the harbour police and the ferry company, all in polished brass. The ferry company’s are the shiniest; they had the most time.','A card: “Harbour Watch, 1911. The Harbour Watch was disbanded in 1912 for watching the harbour too much.”']],
    ['Look at the sailors’ buttons',['BUTTONS OF THE SEA. Anchors, rope edges, little ships. A sailor’s button, says the card, “has seen more of the world than most people, and been sewn back on in all of it.”','A button shaped like a fish. The card calls it a herring. The herring would not.']],
    ['Look at the lost buttons',['LOST AND FOUND. Buttons recovered from down the backs of the island’s sofas, labelled by sofa. Sofa 12 has given up forty-seven.','A button found in a loaf at the Saltmarket bakery, 1958. The bakery says it was not theirs. The card says “disputed”.']],
    ['Look at the novelty buttons',['NOVELTY BUTTONS. A button shaped like a cat, a button shaped like a pear, and a button shaped like a button, which the card calls “bold”.','A glow-in-the-dark button, 1962. The card says it still works. In this light you have to take the card’s word for it.']],
    ['Look at the unlucky buttons',['BUTTONS THAT CAME OFF AT THE WORST POSSIBLE MOMENT. Each with a date and a short, painful note. The wedding of 1962 has a shelf to itself.','A card: “Waistcoat button. Mayor’s speech, 1987. Travelled four metres. Struck the deputy mayor. No further questions.”']],
    ['Look at the glass buttons',['GLASS BUTTONS. Pressed in moulds at the old glassworks on the point, two thousand a day, each one slightly different, which the card calls “character” and the glassworks called “Tuesdays”.','A card: “Black glass mourning buttons, 1901. Worn for a year, put away in a drawer, forgotten, and given to us by the drawer’s next owner.”']],
    ['Look at the wooden buttons',['WOOD, HORN AND BONE. Toggles off fishermen’s coats, carved on the long nights, mostly in the shape of fish. One is in the shape of a fisherman. It is not flattering.','A card: “Coconut-shell button. Nobody on the island has ever seen a coconut tree. The button has never said where it came from.”']]],
  table:['Under the glass, the smallest button in the collection. You can’t see it. The card says it’s there, and you decide to trust the card.','Half-made buttons and the tools that made them, laid out like a very small, very patient operation.','A button carved from the island’s own black rock. It weighs about the same as a teacup and would sink a cardigan.','Buttons from the old sweet factory, shaped like sweets. A card: “NOT SWEETS”. A second card, newer: “STILL NOT SWEETS”.'],
  plac:[['THE BUTTON is about five thousand years old. The buttonhole came along about four thousand years later. For four thousand years everybody was very well decorated and slightly cold.'],
    ['KOUMPOUNOPHOBIA is the fear of buttons. Visitors who have it are very welcome in the gift shop, which is mostly postcards.'],
    ['PLEASE DO NOT PRESS THE BUTTONS. They are not that kind of button. Nothing will happen, and it upsets the guard.'],
    ['Why do men’s shirts button on one side and women’s on the other? Nobody knows. The museum has three theories and is not on speaking terms with any of them.'],
    ['The average coat has five buttons. The average coat in Cinder Bay has four, and one in a jar on the windowsill, meaning well.'],
    ['A BUTTON, says the dictionary, is “a small disc fastened through a slit”. The museum finds this cold, and has written to the dictionary. Twice.'],
    ['THE BUTTONHOLE STITCH is the hardest-working stitch in the house. It is the only one pulled on every single morning, and nobody has ever thanked it.'],
    ['ZIPS. The museum acknowledges that zips exist. That is all the museum has to say about zips.'],
    ['CINDER BAY had eleven button makers in 1900 and has none now. The last of them retired in 1971 and sewed her sign to the inside of her door on the way out.']],
  big:['THE GREAT BUTTON. Sixty-one centimetres across, four holes, made of something nobody has identified. Washed up after the eruption of ’51. The coat has never been found.','People ask what sort of coat it came off. The museum’s official position is: a big one.','You stand in front of the Great Button for a while. It doesn’t do anything. Somehow that is the point.'],
  bigNight:['The Great Button, alone in its pool of light. They leave its lamp on all night. Nobody will say why.','In the dark the Great Button looks less like a button and more like it’s waiting to be done up.'],
  attendant:['Welcome to the Button Museum. Admission is free. Leaving is also free, though people seem to find it harder.','Galleries are through there. Mind the Great Button. Not physically, it’s behind a rope. Emotionally.','This desk is the gift shop, the ticket office, the information desk and, on Thursdays, lost property. Mostly buttons.','Somebody asked me once if we had any zips. I asked them to leave. Politely. All four buttons on my cardigan done up.','We get about forty visitors a week. Thirty-eight of them came in out of the rain, and they all stay till it stops.','If you lose a button in here, hand it in. If you find a button in here, also hand it in. We will know.'],
  early:['Ten till five. I’m giving the glass a wipe before the noses arrive.','Not open till ten. The buttons are still waking up.'],
  late:['We’re closed. The buttons need their rest; they’ve been looked at all day.','Ten till five. Come back tomorrow. The buttons will still be here. That’s rather the point of them.'],
  guide:['This way, please. Keep together, and if you see a button on the floor, it’s probably an exhibit. Don’t tread on it.','People say a button is just a button. Those people are not invited to the Christmas party.','Any questions? Yes, they’re all real. No, you can’t have one. Yes, people ask.','The Great Button washed up after the eruption of ’51. We never found the coat. We like to think it’s still out there, cold.','Nineteen years I’ve worked here. I could name every button in the building. I won’t, but I could.','A button holds two things together and asks for nothing. More of us could be like that. That’s usually where the tour gets a bit quiet.'],
  tourist:['We’re on the tour. It was meant to be twenty minutes. That was an hour ago and we’re on case two.','I came in to get out of the rain. Now I know what a shank is. I didn’t ask.','She’s very good, the guide. She cried at the horn buttons.'],
  guard:['Don’t touch the cases. I’ll know. I’ll be asleep, but I’ll know.','Nobody’s ever stolen a button from here. Nobody’s ever tried. It’s a very good job.','Twenty-two years guarding buttons. You get a feel for them. That case by the door is up to something.','Mm? No, I was resting my eyes. They’re very hardworking eyes.'],
  night:['Museum’s shut. I’m on nights. Just me and forty thousand buttons, and they’re not big talkers.','Every hour I walk round with the torch and count the big one. Still one.','Funny noises at night. That’s the cases cooling. Or the pearly suit. I don’t go in the back much.'],
  visitor:['My grandmother’s button is in one of these cases. I’ve come to visit it. It’s doing well.','I didn’t know you could have this many buttons. I’m not sure you should.','I’m not a button person. I’m here with my wife. She is very much a button person.','Read the little cards. They’re funnier than the buttons. Don’t tell the buttons.','It’s smaller than I expected. The museum, I mean. The Great Button is bigger.','I came for twenty minutes. That was this morning.'],
  old:['In my day you sewed your own buttons back on. Now it’s all poppers. Poppers! No character.','I gave them a button in 1974. They still have it. That’s more than my son can say.','I come every Tuesday. They know me here. The buttons, I mean.','That one’s from my mother’s good coat. I’d know it anywhere. I wouldn’t, but I like to think so.'],
  kid:['Miss, is the big button off a giant? Miss? Miss?','I’ve counted a hundred and four buttons. I’m starting again because Dylan pushed me.','Can I press it? Why’s it called a button if you can’t press it?','There’s a button shaped like a cat. That’s the best thing I’ve ever seen.'],
  teacher:['Stay together, please. Worksheets out. Question one: what is a button. Do not write “a button”.','Nobody is to lick anything. I can’t believe I have to say that here as well.','We are leaving in ten minutes. Yes, after the gift shop. Yes, I know about the badges.'],
  artist:['I’m drawing the Great Button. It’s harder than it looks. It looks like a circle.','Four holes. You’d be amazed how many people draw three.','I’ve drawn it every Wednesday for a year. It’s never once moved. Best model I’ve had.'],
  curator:['Shh. Cataloguing. This one is a Bakelite toggle from 1924 and it is having a very bad day.','We have forty-one thousand buttons, and somewhere in this office forty-one thousand and one. I put it down a minute ago.','A man brought in a jar from his mother’s sewing tin. Nine hundred buttons. Three were interesting. He cried at all of them.','Every button is a little story about a coat. Mostly the story is “it fell off”.','The public think buttons are dull. The public have not seen the Fenwick shell collection. The public are not ready.','Please don’t touch the trays. They’re sorted by colour, then by holes, then by mood.'],
  curatorG:['That crack? Eighteen-ninety. A sailor bit it to check it was real. It was. So was the dentist’s bill.','I’m the curator. Mostly that means I’m the one who notices when a button has moved half an inch, and minds.'],
  curatorLate:['Still here. A box came in from an attic in Millrow and I can’t sleep till it’s sorted. Nobody can know what’s in an attic.','Don’t mind me. The museum’s shut; I’m not. Buttons don’t catalogue themselves. I’ve asked.'],
  cleaner:['I dust the cases, not the buttons. Nobody dusts the buttons. Only the curator, with a little brush, on Sundays.','Forty thousand buttons and not one of them ever thanks you.'],
  shut:['A card on the desk: “CLOSED. OPEN TEN TILL FIVE. THE BUTTONS ARE RESTING.”','A card on the desk: “BACK TOMORROW. PLEASE DO NOT POST BUTTONS THROUGH THE LETTERBOX.”'],
  book:['“Came for the Great Button. Stayed for the Great Button. — R., Millrow”','“Not enough zips. — anonymous.” Underneath, in the attendant’s handwriting: “Correct.”','“My grandmother’s cardigan is in case four. She would like it back. — T.” Underneath: “No.”','“Lovely. Five stars. I lost a button somewhere in here; please return if found.” There is no address.'],
  cards:['Postcards of buttons, mostly close up. One says “Wish you were here” over a button that looks as if it means it.','A postcard of the Great Button at sunset. It has never been outside; somebody has drawn the sunset on.','Postcards of the island too, in case you came for the volcano. On the back of each, a small button, so you remember where you bought it.'],
  gifts:['Tea towels with buttons on, mugs with buttons on, and a jigsaw of a button: a thousand pieces, all of them round.','A shelf of the guidebook, “Buttons of Cinder Bay”. The cover is a button. The back cover is the back of the button.','Tins of loose buttons, a sewing kit called “EMERGENCY”, and a fridge magnet shaped like a button that will not stay on the fridge.'],
  plan:['YOU ARE HERE. THE BUTTONS ARE THERE. An arrow points at the Great Button with what looks like pride.','A floor plan of the museum, coloured in by theme. The toilets are marked with a small button too.'],
  suit:['The suit of the Pearly King of Saltmarket, 1934: thirty thousand pearl buttons, sewn on by hand. It weighs as much as a small child, and he wore it to church.','Up close the buttons make flowers, wheels, horseshoes and a little boat. On the back, says the card, is the word “HOPE”. It faces the wall. Hope usually does.','A card: “The Pearly King raised money for the island’s poor by rattling a tin and shining. See the donation box, which rattles but does not shine.”'],
  press:['You turn the handle. Something inside clunks, sighs, and presses nothing very hard. A sign: “PLEASE DO NOT TURN THE HANDLE”. You read the sign afterwards.','The Fairweather No. 3 button press, 1888. It made forty thousand buttons and one foreman’s thumb slightly flatter.'],
  drawer:['Drawer 41: “TOGGLES”. Very wooden. Very sure of themselves.','Drawer 112: “ODD ONES”. A note inside in pencil: “All of them, really.”','Drawer 6: empty, apart from a note. “On loan to the mainland. Coming back. Probably.”','Drawer 77: buttons sorted by size, smallest to largest, then back again, as if someone lost their nerve.'],
  notices:['ACQUISITIONS THIS MONTH: 1 button (green, cardigan). DISPOSALS: none. WE DO NOT DISPOSE OF BUTTONS.','A rota for dusting the Great Button. Every name on it is crossed out except the curator’s.'],
  dark:['In the dark the cases glow faintly, like a sky of very small, very tidy stars.','Forty thousand buttons in the dark, every one of them done up.'],
  jarNight:['The button jar, its card turned face down for the night. Somebody has guessed “a lot” on the back.'],
  tours:['Twenty minutes later you know the difference between a shank button and a sew-through, and you will never be able to un-know it','The tour ends at the Great Button, as they all do. The guide goes quiet for a moment, out of respect','You learn that the button is older than the buttonhole, and that the guide has opinions about the zip that are not for children'],
  bigAsk:['“Sixty-one centimetres across, four holes. A man from the mainland said it was a hatch cover. We had him shown out.”','“Nobody knows what it’s made of. Not wood, not bone, not metal. We put ‘mystery’ on the card. It’s our most popular card.”','“The coat? Never found. We like to think somebody very large is still walking about the island, slightly open at the front.”'],
};
SRV.MU.menu=c=>VL.menu(c.name||'Button Museum','Admission free. Gifts, guidebooks and tea at the desk.',[
  VL.buy('The guidebook',3,'“Buttons of Cinder Bay”, 212 pages',()=>'212 pages: eleven on the Great Button, and one, unexpectedly moving, on a toggle'),
  VL.buy('A bag of pick-and-mix buttons',1,'A scoop from the tub',()=>'A paper bag of loose buttons. They rattle when you run, like a very small tambourine'),
  VL.buy('A badge',2,'“I SAW THE GREAT BUTTON”',()=>'You pin it on. It is, of course, a button'),
  VL.buy('A postcard',1,'The Great Button at sunset',()=>'The Great Button at sunset. The sunset has been drawn on'),
  VL.food('A cup of tea',2,6,'Tea from the urn, in a cup with a button painted on it. You check: painted',{d:'+6 health'}),
  VL.info('Admission','Free. The box by the gallery takes coins, notes and guilt.')]);
SRV.MU.tour=(c,wc)=>VL.menu('The guide','“Tours on the hour, or whenever there are two of you.”',[
  VL.buy('A guided tour',4,'Twenty minutes. Every button has a story',()=>pick(SRV.MU.tours,R)),
  VL.free('Ask about the Great Button','Free',()=>pick(SRV.MU.bigAsk,R)),
  VL.free('Ask where the toilets are','Free',()=>wc?'“Through the gallery and through the door at the back. If you reach the pearly suit you’ve gone past them, but have a look while you’re there.”':'“We haven’t got any. It’s a small museum. People are in and out. Mostly out.”'),
  VL.info('Opening hours','Ten till five, every day. On Christmas Day the buttons rest, and so do I.')]);
SRV.MU.box=c=>VL.menu('The donation box','“ADMISSION FREE. THE BUTTONS ARE NOT. THANK YOU.”',[
  VL.buy('Put in a dollar',1,'A clink',()=>'It clinks onto the coins. Somewhere, a button is grateful'),
  VL.buy('Put in five dollars',5,'A flutter',()=>'The note flutters down onto the coins. Somebody at the desk nods, gravely, as if at a funeral'),
  VL.buy('Put in twenty dollars',20,'A sense of occasion',()=>{ const k=c.seed+':friend'; if(SRV.got[k]) return 'You get the look people keep for a very generous button'; SRV.got[k]=1; return 'You are given a badge: FRIEND OF THE BUTTON MUSEUM. It is, of course, a button'; })]);
SRV.MU.jar=c=>{ const right=SRV.sp(c,[0,1,2],11),k=c.seed+':jar',G=['About five hundred','About two thousand','About six thousand','Eleven'];
  return VL.menu('The button jar','A card: “GUESS HOW MANY BUTTONS. WIN A BUTTON.”',()=>G.map((t,i)=>VL.free(`“${t}”`,i===3?'A bold guess':'Write it on a slip',()=>{ if(SRV.got[k]) return 'You have already won the button. One per visitor; the museum isn’t made of buttons. Well. It is, but still';
    if(i===right){ SRV.got[k]=1; return 'The attendant checks a folded card, gasps quietly, and gives you a button: plain, brown, four holes. Yours to keep'; }
    return i===3?'The attendant writes down “eleven” and underlines it, gently, the way a nurse would':'The attendant writes your guess down and says “interesting”, the way a doctor does'; }))); };
SRV.U.attendant={top:[0xf2efe6,0xe9dcc2,0xdfe8ee],acc:[0x6a2a3a,0x2f4a3a,0x23304a,0x5a4a3a],bot:[0x2e3440,0x4a4136,0x3f3a36],shoe:0x1b1817,wear:P=>[P(['trouser','skirt']),'waist','sleeve',P(['bun','hairS','hairL'])]};   // the museum's waistcoat over a blouse or shirt
SRV.U.guide={top:[0xf2efe6,0xdfe8ee],acc:[0x6a2a3a,0x23304a,0x2f4a3a],bot:[0x2e3440,0x3f3a36],shoe:0x1b1817,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun'])]};
SRV.U.curator={old:true,top:[0xe9dcc2,0xdfe8ee,0xf2efe6],acc:[0x6b5a45,0x5a4a3a,0x4a5a3a,0x7a6a4a],bot:[0x4a4136,0x6b5a45,0x3f3a36],shoe:0x5a3d28,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun'])]};   // tweed
SRV.U.art={top:[0x2b2b2d,0x5a4a6a,0x8a3f4a,0x2f6f73],bot:[0x1f1f22,0x2e3440],shoe:[0x1b1817,0xe9e2d4],wear:P=>['trouser','sleeve',P(['hairL','bun','beanie','hairS'])]};
SRV.listen=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=P.ra=-.32; P.lf=P.rf=-1.15; P.las=-.22; P.ras=-.22; P.hx=.06; };   // hands together, listening
SRV.peer=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.tx=.42; P.hx=.25; P.la=P.ra=-.75; P.lf=P.rf=-.35; P.las=P.ras=.12; };     // nose to the glass
SRV.pointR=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*.9+q.off*3; P.ra=-.55+.12*sin(t); P.rf=-.25; P.ras=1.05; P.la=-.5; P.lf=-1.35; P.las=-.15; P.hyw=-.25+.2*sin(t*.7); };
SRV.pointL=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*.9+q.off*3; P.la=-.55+.12*sin(t); P.lf=-.25; P.las=1.05; P.ra=-.5; P.rf=-1.35; P.ras=-.15; P.hyw=.25+.2*sin(t*.7); };
SRV.knit=(P,q)=>{ poseSit(P); const t=GAME.t*7+q.off*4; P.la=P.ra=-.72; P.lf=-1.35+.07*sin(t); P.rf=-1.35-.07*sin(t+1.3); P.las=-.32; P.ras=-.32; P.hx=.32; };
SRV.sketch=(P,q)=>{ poseSit(P); const t=GAME.t*3+q.off*4; P.la=-.85; P.lf=-1.45; P.las=-.25; P.ra=-.75+.06*sin(t); P.rf=-1.2+.08*sin(t*1.7); P.ras=-.2; P.hx=sin(GAME.t*.35+q.off)>.6?.12:.3; };   // looks up at the button now and then
SRV.loupeP=(P,q)=>{ poseSit(P); P.la=P.ra=-.95; P.lf=P.rf=-1.2; P.las=-.2; P.ras=-.25; P.tx=.22; P.hx=.42+.03*sin(GAME.t*.5+q.off); };
SRV.dust=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*5+q.off*3; P.ra=-1.35+.12*sin(t); P.rf=-.4+.25*sin(t*1.3); P.ras=.15; P.la=-.3; P.lf=-.6; P.hx=-.05; };
SRV.torch=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.ra=-1.1; P.rf=-.15; P.ras=-.05; P.la=.05; P.lf=-.3; P.hyw=.3*sin(GAME.t*.3+q.off*3); };
// a tall wall case: a cupboard below, glass above, rosettes of buttons on velvet, a row from small to large, more on the floor of the case with their labels
FURN.srv_wallcase={w:1.4,d:.46,h:2.05,front:.55,col:o=>[[0,0,(o.w||1.4)/2,.23,2.05]],build(m,o,it,c){ const w=o.w||1.4,hw=w/2,r=rg(c),th=(o.theme||0)%8,Wd=fc(o.col||0x3a2a20,'PLANK'),V=fc(SRV.MU.vel[th],'CARPET'),B=SRV.MU.th[th].map(h=>fc(h,'GLOSS',{a:.55})),pk=()=>B[floor(r()*B.length)],Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); },z=-.2;
  m.box(0,0,0,hw,.86,.23,Wd); m.box(0,0,.231,hw-.02,.07,.003,FM.black,0,1); m.box(0,.24,.232,hw-.12,.46,.002,fc(mulc(Wd.c,.82),'PLANK'),0,1);
  for(const s of [-1,1]) m.box(s*(hw-.03),.86,0,.03,1.09,.23,Wd); m.box(0,1.95,0,hw,.1,.235,Wd,0,63); m.box(0,1.94,.05,hw-.07,.005,.12,{c:[1,.94,.82],m:MAT.GLOW,p:12},0,32);
  m.box(0,.86,-.215,hw-.06,1.08,.012,V,0,1); m.box(0,.86,0,hw-.06,.012,.21,V,0,16); for(const y of [.86,1.925]) m.box(0,y,.214,hw-.06,.018,.008,Wd,0,63);
  const n=max(1,round((w-.12)/.46)),sx=(w-.12)/n;
  for(let k=0;k<n;k++){ const cx=-hw+.06+sx*(k+.5),cy=1.38; SRV.btn(m,cx,cy,z,.032,pk(),{n:10});
    for(let i=0;i<8;i++){ const a=i/8*TAU; SRV.btn(m,cx+cos(a)*.08,cy+sin(a)*.08,z,.019,B[i%B.length],{n:7}); }
    for(let i=0;i<14;i++){ const a=i/14*TAU+.2; SRV.btn(m,cx+cos(a)*.15,cy+sin(a)*.15,z,.013,B[(i+2)%B.length],{n:6}); }
    m.box(cx,1.15,z+.002,.06,.028,.002,FM.paper,0,1); }
  for(let x=-hw+.12,i=0;x<hw-.1;x+=.12,i++) SRV.btn(m,x,1.75,z,.011+.003*(i%5),pk(),{n:7});
  for(let x=-hw+.15;x<hw-.12;x+=.17){ SRV.fbtn(m,x,.872,.07,.022,pk()); m.box(x,.872,.14,.028,.001,.012,FM.paper,0,16); }
  m.box(0,1.975,.236,min(.28,hw-.15),.04,.002,FM.brass,0,1); m.box(0,.878,.226,hw-.06,1.047,.003,FM.clear,0,3);
  for(const [a,b] of [[-.7,-.5],[-.15,.05],[.35,.55]]) q2([a*hw,.9,.226],[a*hw+.04,.9,.226],[b*hw+.04,1.9,.226],[b*hw,1.9,.226],Gs); }};
// a table case: legs, a velvet bed of buttons in rows with their labels, a brass-edged glass lid
FURN.srv_vitrine={w:1.3,d:.7,h:1.0,col:o=>[[0,0,(o.w||1.3)/2,.35,1.0]],build(m,o,it,c){ const w=o.w||1.3,hw=w/2,r=rg(c),th=(o.theme||0)%8,Wd=fc(o.col||0x3a2a20,'PLANK'),V=fc(SRV.MU.vel[th],'CARPET'),B=SRV.MU.th[th].map(h=>fc(h,'GLOSS',{a:.55})),Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); },y=.82;
  legs4(m,hw-.03,.32,.62,.03,Wd); m.box(0,.62,0,hw,.2,.35,Wd); for(const s of [-1,1]) m.box(0,.7,s*.351,hw-.1,.012,.002,FM.brass,0,s>0?1:2); m.box(0,y,0,hw-.03,.006,.32,V,0,16);
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*(hw-.012),y,b*.338,.012,.17,.012,FM.brass,0,15);
  for(const b of [-1,1]) m.box(0,.978,b*.338,hw,.012,.012,FM.brass,0,63); for(const a of [-1,1]) m.box(a*(hw-.012),.978,0,.012,.012,.326,FM.brass,0,63);
  m.box(0,.986,0,hw-.024,.003,.326,FM.clear,0,48); for(const b of [-1,1]) m.box(0,y+.006,b*.338,hw-.024,.172,.003,FM.clear,0,3); for(const a of [-1,1]) m.box(a*(hw-.012),y+.006,0,.003,.172,.326,FM.clear,0,12);
  for(let row=0;row<3;row++){ const z=-.2+row*.2; for(let x=-hw+.13;x<hw-.1;x+=.16){ SRV.fbtn(m,x,y+.006,z,.016+r()*.02,B[floor(r()*B.length)]); m.box(x,y+.006,z+.065,.024,.0008,.008,FM.paper,0,16); } }
  for(const [a,b] of [[-.6,-.35],[.1,.35]]) q2([a*hw,.99,.3],[a*hw+.05,.99,.3],[b*hw+.05,.99,-.3],[b*hw,.99,-.3],Gs);
  for(const s of [-1,1]) for(const x of [-.4,.25]) q2([x*hw,.84,s*.348],[x*hw+.03,.84,s*.348],[x*hw+.09,.96,s*.348],[x*hw+.06,.96,s*.348],Gs); }};
// the Great Button: a button a metre across standing on edge in a cradle on a plinth, lit from above
FURN.srv_bigbtn={w:.95,d:.66,h:1.42,col:[[0,0,.44,.31,1.42]],light:()=>[[0,.6,2.0,.32,'warm',1.6]],build(m,o){ const C=hex(o.col||0x7a4a2a),B=fc(C,'GLOSS',{a:.6}),B2=fc(mulc(C,.8),'GLOSS',{a:.6}),K=fc(0x121212),y=.87,R0=.5,t=.05,
    fan=(zz,r,M,cx,cy,n,back)=>{ for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU,p=[cx+cos(a)*r,cy+sin(a)*r,zz],q=[cx+cos(b)*r,cy+sin(b)*r,zz]; if(back) m.tri([cx,cy,zz],q,p,M); else m.tri([cx,cy,zz],p,q,M); } };
  m.box(0,0,0,.44,.33,.31,fc(o.pl||0x2b2e30)); m.box(0,.33,0,.46,.03,.33,FM.marble,0,63); m.box(0,.12,.311,.17,.1,.002,FM.brass,0,1); for(let k=0;k<3;k++) m.box(0,.19-k*.025,.3135,.13-k*.025,.007,.0008,FM.dark,0,1);
  for(const s of [-1,1]) m.box(s*.2,.36,0,.06,.07,.09,FM.dark,0,63);
  m.tube([0,y,-t],[0,y,t],R0,28,B); fan(t,R0,B,0,y,28); fan(-t,R0,B,0,y,28,true);
  m.tube([0,y,t],[0,y,t+.022],R0,28,B); fan(t+.003,.41,B2,0,y,24);
  for(let i=0;i<28;i++){ const a=i/28*TAU,b=(i+1)/28*TAU,z2=t+.022; m.q([cos(a)*.41,y+sin(a)*.41,z2],[cos(a)*R0,y+sin(a)*R0,z2],[cos(b)*R0,y+sin(b)*R0,z2],[cos(b)*.41,y+sin(b)*.41,z2],B); }
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ fan(t+.006,.055,K,a*.11,y+b*.11,12); fan(-t-.003,.055,K,a*.11,y+b*.11,12,true); } }};
// a placard on the wall: a coloured heading, lines of print, a little picture of a button
FURN.srv_placard={w:.46,d:.03,h:.6,col:false,build(m,o,it,c){ const w=o.w||.46,h=o.h||.6,hw=w/2,r=rg(c),I=fc(o.ink||0x6a2a3a),Tx=fc(0x403a36);
  m.box(0,0,0,hw,h,.012,fc(0x2b2420),0,63); m.box(0,.02,.013,hw-.02,h-.04,.001,FM.cream,0,1); m.box(0,h-.13,.0145,hw-.04,.075,.0005,I,0,1); m.box(-hw*.12,h-.105,.0152,hw*.55,.02,.0003,FM.cream,0,1);
  for(let y=h-.19;y>.19;y-=.032){ const l=(w-.1)*(.55+r()*.45); m.box(-hw+.05+l/2,y,.0145,l/2,.008,.0004,Tx,0,1); }
  for(let y=.15;y>.07;y-=.032){ const l=(w-.2)*(.5+r()*.4); m.box(-hw+.05+l/2,y,.0145,l/2,.008,.0004,Tx,0,1); }
  SRV.btn(m,hw-.085,.11,.014,.042,fc(o.bc||0xc9a24a,'GLOSS',{a:.5}),{n:10}); }};
// the donation box: a perspex box of coins and notes on a painted pillar with its card
FURN.srv_donation={w:.38,d:.38,h:1.3,col:[[0,0,.16,.16,1.3]],build(m,o,it,c){ const r=rg(c),P=fc(o.col||0x6a2a3a),Fr=fc(0xd8e0e2,'GLOSS',{a:.6}),Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); },y0=.96,s=.14;
  m.box(0,0,0,.17,.06,.17,FM.dark); m.box(0,.06,0,.13,.88,.13,P); m.box(0,.94,0,.16,.025,.16,FM.dark,0,63);
  m.box(0,.5,.131,.1,.27,.002,FM.cream,0,1); m.box(0,.71,.133,.085,.04,.001,P,0,1); for(let k=0;k<3;k++) m.box(0,.67-k*.026,.133,.08-k*.012,.007,.0006,FM.dgrey,0,1); SRV.btn(m,0,.57,.132,.035,fc(0xc9a24a,'GLOSS',{a:.5}),{n:10});
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*s,y0,b*s,.006,.3,.006,Fr,0,15);
  for(const b of [-1,1]){ m.box(0,y0,b*s,s,.008,.006,Fr,0,63); m.box(b*s,y0,0,.006,.008,s,Fr,0,63); }
  m.box(0,y0+.3,0,s+.008,.012,s+.008,Fr,0,63); m.box(0,y0+.312,0,.055,.001,.006,FM.black,0,16);
  for(const b of [-1,1]){ m.box(0,y0+.008,b*s,s-.006,.292,.003,FM.clear,0,3); m.box(b*s,y0+.008,0,.003,.292,s-.006,FM.clear,0,12); }
  const Co=[fc(0xc9a24a,'GLOSS',{a:.6}),fc(0xb8bcc0,'GLOSS',{a:.6}),fc(0xa8703a,'GLOSS',{a:.5})],No=[fc(0x6b8f6a),fc(0x5d7a9a),fc(0x9a8a5a)];
  for(let i=0;i<34;i++){ const x=(r()-.5)*.24,z=(r()-.5)*.24,hh=(1-max(abs(x),abs(z))/.13)*.035*r(); m.cyl(x,y0+.008+hh,z,.013,.013,.003,7,Co[i%3]); }
  for(let i=0;i<6;i++) m.box((r()-.5)*.18,y0+.03+r()*.04,(r()-.5)*.18,.045,.002,.022,No[i%3],r()*3,63);
  q2([-.1,y0+.02,s+.007],[-.07,y0+.02,s+.007],[-.01,y0+.28,s+.007],[-.04,y0+.28,s+.007],Gs); q2([.04,y0+.02,s+.007],[.055,y0+.02,s+.007],[.1,y0+.2,s+.007],[.085,y0+.2,s+.007],Gs);
  for(const b of [-1,1]) q2([b*(s+.007),y0+.02,-.06],[b*(s+.007),y0+.02,-.03],[b*(s+.007),y0+.28,.03],[b*(s+.007),y0+.28,0],Gs); }};
// a postcard spinner: four faces of postcards in wire pockets, a sign on top
FURN.srv_spinner={w:.46,d:.46,h:1.85,col:[[0,0,.19,.19,1.85]],build(m,o,it,c){ const r=rg(c),Ch=FM.chrome,Cd=FM.paper,Pc=[0x3f6a8a,0xd9c3a0,0x2f5a4e,0xc2452a,0xe0b13a,0x7a9ab0,0x5e3247,0xd9795d].map(h=>fc(h));
  m.cyl(0,0,0,.2,.18,.03,10,FM.dgrey); m.tube([0,.03,0],[0,1.7,0],.014,5,Ch);
  for(let f=0;f<4;f++){ const a=f*PI/2+.3,sa=sin(a),ca=cos(a);
    for(let j=0;j<4;j++){ const y=.72+j*.25; m.box(sa*.115,y-.012,ca*.115,.12,.012,.004,Ch,a,63);
      for(const lx of [-.058,.058]){ const X=sa*.11+ca*lx,Z=ca*.11-sa*lx; m.box(X,y,Z,.05,.15,.003,Cd,a,1|16); m.box(X+sa*.0035,y+.06,Z+ca*.0035,.042,.075,.001,Pc[floor(r()*Pc.length)],a,1); m.box(X+sa*.0035,y+.022,Z+ca*.0035,.042,.03,.001,Pc[floor(r()*Pc.length)],a,1); } } }
  m.box(0,1.7,0,.12,.13,.12,fc(o.col||0x6a2a3a),.3,31); for(let f=0;f<4;f++){ const a=f*PI/2+.3; m.box(sin(a)*.121,1.745,cos(a)*.121,.08,.025,.001,FM.cream,a,1); } }};
// the front desk: the museum's name and a big brass button on the front; the till, a tub of buttons, badges and the bell on top; guidebooks, tins and the tea urn behind; a stool
FURN.srv_giftdesk={w:1.8,d:1.2,h:1.2,front:.55,col:[[0,.4,.9,.2,1.04],[0,-.5,.9,.1,1.15],[-.88,-.05,.02,.55,1.04],[.88,-.05,.02,.55,1.04]],seats:[[0,-.1,0,.66]],build(m,o,it,c){ const r=rg(c),P=fc(o.col||0x6a2a3a),Tp=fc(o.top||0x553a28,'PLANK'),Br=fc(0xc9a24a,'GLOSS',{a:.55}),Cs=[0xc2452a,0xe0b13a,0x2f6f73,0xf2efe6,0x8a3f4a,0x5d7a4a,0x23304a].map(h=>fc(h,'GLOSS',{a:.5}));
  m.box(0,0,.4,.9,1.0,.2,P); m.box(0,1.0,.41,.93,.04,.22,Tp,0,63); m.box(0,0,.601,.89,.07,.003,FM.black,0,1);
  SRV.btn(m,-.5,.56,.601,.17,Br,{n:16}); m.box(.22,.64,.602,.4,.055,.002,FM.cream,0,1); m.box(.22,.53,.602,.32,.035,.002,FM.cream,0,1);
  for(const s of [-1,1]) m.box(s*.88,0,-.05,.02,1.0,.55,P); m.box(0,0,-.5,.9,1.1,.1,Tp); m.box(0,1.1,-.5,.9,.02,.11,Tp,0,63);
  for(let x=-.82;x<-.1;x+=.045){ const h=.16+r()*.06; m.box(x,1.12,-.52,.02,h,.07,fc(BOOKC[floor(r()*BOOKC.length)])); }
  for(const x of [.05,.22]){ const C=fc([0x2f5a4e,0x6a2a3a,0x23304a,0xc9a24a][floor(r()*4)],'GLOSS',{a:.4}); m.cyl(x,1.12,-.5,.07,.07,.1,10,C); m.cyl(x,1.22,-.5,.072,.072,.015,10,FM.chrome); }
  m.cyl(.6,1.12,-.5,.1,.1,.32,10,FM.chrome); m.cyl(.6,1.44,-.5,.06,.04,.04,8,FM.black); m.box(.6,1.18,-.39,.012,.025,.03,FM.black,0,63);
  m.box(.45,1.04,.36,.15,.1,.12,fc(0x3a3d40)); m.box(.45,1.14,.3,.1,.07,.012,fc(0x23262a),0,63); m.box(.45,1.16,.313,.08,.04,.001,{c:[.3,1,.45],m:MAT.SCREEN,s:2,q:2},0,1);
  m.cyl(-.12,1.04,.42,.1,.1,.09,10,fc(0xd8e6e8,'GLOSS',{a:.85})); m.cyl(-.12,1.04,.42,.092,.092,.093,10,Cs[0]); for(let i=0;i<7;i++){ const a=i/7*TAU; SRV.fbtn(m,-.12+cos(a)*.055,1.133,.42+sin(a)*.055,.018,Cs[(i+1)%Cs.length]); }
  m.box(-.62,1.04,.44,.11,.006,.08,FM.cream,0,63); for(let i=0;i<6;i++) SRV.fbtn(m,-.69+(i%3)*.07,1.046,.41+floor(i/3)*.06,.022,Cs[(i+3)%Cs.length],0);
  m.cyl(.78,1.04,.46,.045,.045,.012,10,FM.dark); m.blob(.78,1.052,.46,.04,.038,.04,FM.brass,1,0,1); }};
// the button jar on its little table, and the card leaning on it
FURN.srv_jar={w:.44,d:.44,h:1.27,col:[[0,0,.19,.19,1.27]],build(m,o,it,c){ const r=rg(c),Wd=fc(o.col||0x553a28,'PLANK'),Cs=[0xc2452a,0xe0b13a,0x2f6f73,0xf2efe6,0x8a3f4a,0x5d7a4a,0x23304a,0x6b4630,0xd9795d].map(h=>fc(h,'GLOSS',{a:.5})),Gl=fc(0xd8e6e8,'GLOSS',{a:.85}),Wt=fc(0xffffff,'GLOSS',{a:.9});
  m.cyl(0,0,0,.19,.16,.04,12,Wd); m.tube([0,.04,0],[0,.8,0],.03,6,Wd); m.cyl(0,.8,0,.21,.21,.03,14,Wd);
  for(let i=0;i<10;i++) m.cyl(0,.83+i*.03,0,.12,.12,.03,12,Cs[floor(r()*Cs.length)]);
  for(let i=0;i<46;i++){ const a=r()*TAU,y=.84+r()*.26; m.box(sin(a)*.1205,y,cos(a)*.1205,.011,.022,.002,Cs[floor(r()*Cs.length)],a,1); }
  m.cyl(0,.83,0,.127,.127,.3,14,FM.clear); m.cyl(0,1.13,0,.127,.074,.05,14,FM.clear); m.cyl(0,1.18,0,.074,.074,.03,12,FM.clear); m.cyl(0,1.21,0,.08,.08,.03,12,fc(0xa8322a,'GLOSS',{a:.4}));
  for(const a of [.3,.5]) m.box(sin(a)*.1235,.86,cos(a)*.1235,.006,.24,.001,Wt,a,1);
  m.box(.1,.83,.16,.075,.12,.003,FM.paper,-.35,31); for(let k=0;k<3;k++) m.box(.1+sin(-.35)*.0035,.92-k*.025,.16+cos(-.35)*.0035,.055-k*.01,.007,.0008,k?FM.dgrey:fc(0xa8322a),-.35,1); }};
// the pearly suit in its case: a dress form in a black suit covered in pearl buttons, the cap on top
FURN.srv_pearly={w:.95,d:.75,h:2.15,front:.5,col:[[0,0,.47,.37,2.15]],light:()=>[[0,.55,2.2,.28,'warm',1.4]],build(m,o,it,c){ const r=rg(c),Pl=fc(o.col||0x2b2420,'PLANK'),J=fc(o.suit||0x1c1c22),Pe=[fc(0xf4f1ea,'GLOSS',{a:.7}),fc(0xe6e0d2,'GLOSS',{a:.7}),fc(0xdfe3e4,'GLOSS',{a:.7})],Mq=fc(0xe6d6bc),Gs=fc(0xe8f2f4,'GLOSS',{a:.9}),q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); },pe=()=>Pe[floor(r()*3)];
  m.box(0,0,0,.47,.3,.37,Pl); m.box(0,.3,0,.475,.02,.375,FM.dark,0,63); m.box(0,.11,.371,.18,.09,.002,FM.brass,0,1);
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*.458,.32,b*.358,.012,1.73,.012,FM.brass,0,15); m.box(0,2.05,0,.475,.1,.375,Pl,0,63);
  for(const b of [-1,1]) m.box(0,.32,b*.358,.446,1.73,.003,FM.clear,0,3); for(const a of [-1,1]) m.box(a*.458,.32,0,.003,1.73,.346,FM.clear,0,12); m.box(0,2.04,.05,.38,.005,.25,{c:[1,.94,.82],m:MAT.GLOW,p:12},0,32);
  m.cyl(0,.32,0,.16,.14,.03,10,FM.dark);
  for(const s of [-1,1]) m.tube([s*.075,.35,0],[s*.07,1.0,0],.062,7,J);
  const cy=1.3,rx=.2,ry=.32,rz=.12; m.blob(0,cy,0,rx,ry,rz,J,3,0,1,1);
  for(const s of [-1,1]){ m.blob(s*.16,1.56,0,.085,.06,.09,J,3,0,1,1); m.tube([s*.2,1.56,0],[s*.25,1.06,.03],.052,7,J); m.blob(s*.25,1.03,.03,.03,.04,.03,Mq,2,0,1,1); }
  m.cyl(0,1.6,0,.045,.04,.12,8,Mq); m.blob(0,1.82,0,.085,.105,.095,Mq,2,0,1,1); m.cyl(0,1.88,-.01,.1,.105,.05,12,J); m.box(0,1.885,.085,.075,.012,.045,J,0,63);
  const on=(x,y,rr=.011)=>{ const k=1-(x/rx)**2-((y-cy)/ry)**2; if(k<.08) return; SRV.btn(m,x,y,rz*sqrt(k)+.002,rr,pe(),{n:6,holes:0}); };
  for(let y=1.06;y<1.52;y+=.05){ on(-.03,y); on(.03,y); }
  for(const s of [-1,1]) for(const fy of [1.4,1.17]){ on(s*.115,fy,.013); for(let i=0;i<7;i++){ const a=i/7*TAU; on(s*.115+cos(a)*.038,fy+sin(a)*.038,.009); } }
  for(let x=-.15;x<=.151;x+=.05) on(x,1.03);
  for(const s of [-1,1]) for(let y=.42;y<.97;y+=.06) SRV.btn(m,s*.075,y,.062,.01,pe(),{n:6,holes:0});
  for(const s of [-1,1]) for(let t2=.1;t2<.95;t2+=.12) SRV.btn(m,s*(.2+.05*t2),1.56-.5*t2,.03*t2+.052,.009,pe(),{n:6,holes:0});
  for(let a=-1.2;a<=1.21;a+=.3) SRV.btn(m,sin(a)*.104,1.9,cos(a)*.104,.008,pe(),{n:6,holes:0});
  for(const [a,b] of [[-.36,-.24],[.1,.2]]) q2([a,.36,.362],[a+.04,.36,.362],[b+.04,2.0,.362],[b,2.0,.362],Gs);
  for(const s of [-1,1]) q2([s*.462,.36,-.2],[s*.462,.36,-.15],[s*.462,2.0,.1],[s*.462,2.0,.05],Gs); }};
// the old button press on its bench: the iron frame, the screw and its handle, a tray of blanks, a red tag
FURN.srv_bpress={w:.74,d:.58,h:1.62,col:[[0,0,.37,.29,1.62]],build(m,o){ const Wd=fc(0x553a28,'PLANK'),Ir=fc(o.col||0x2f4a3a,'GLOSS',{a:.35}),Gd=fc(0xc9a24a,'GLOSS',{a:.5}),St=FM.steel;
  legs4(m,.35,.27,.66,.035,Wd); m.box(0,.66,0,.37,.06,.29,Wd,0,63); m.box(0,.2,0,.33,.03,.25,Wd,0,63);
  m.box(0,.72,-.02,.2,.05,.17,Ir,0,63); m.box(0,.77,-.15,.065,.5,.055,Ir,0,63); m.box(0,1.27,-.06,.065,.08,.15,Ir,0,63); m.box(0,.8,-.094,.045,.44,.001,Gd,0,1); m.box(0,.82,-.0935,.035,.4,.001,Ir,0,1);
  m.tube([0,1.0,.05],[0,1.27,.05],.03,8,St); m.tube([0,1.35,.05],[0,1.58,.05],.02,6,St); m.tube([-.3,1.58,.05],[.3,1.58,.05],.016,6,Ir); for(const s of [-1,1]) m.blob(s*.3,1.58,.05,.045,.045,.045,Ir,2,0,1,1);
  m.cyl(0,.77,.05,.055,.055,.06,10,St); m.cyl(0,.94,.05,.04,.04,.06,8,St);
  m.box(.25,.72,.12,.09,.025,.08,Wd,0,63); for(let i=0;i<9;i++) m.cyl(.19+(i%3)*.055,.745,.07+floor(i/3)*.045,.018,.018,.004,7,fc(0xe9e2d4));
  m.box(-.22,.72,.16,.08,.002,.05,FM.cream,0,16); m.box(.12,1.17,.115,.035,.05,.002,fc(0xa8322a),0,1); m.tube([.12,1.22,.115],[.06,1.28,.06],.003,3,FM.cream); }};
// the haberdasher’s button cabinet: rows of little drawers, each with a knob, a label and a sample button; one pulled out
FURN.srv_drawers={w:1.3,d:.5,h:1.45,front:.55,col:o=>[[0,0,(o.w||1.3)/2,.25,1.45]],build(m,o,it,c){ const w=o.w||1.3,hw=w/2,r=rg(c),C=hex(o.col||0x6b4630),Wd=fc(C,'PLANK'),Df=fc(mulc(C,1.15),'PLANK'),B=[0xc2452a,0xe0b13a,0x2f6f73,0xf2efe6,0x8a3f4a,0x5d7a4a,0x23304a,0x6b4630,0x1c1c1e].map(h=>fc(h,'GLOSS',{a:.5})),nc=max(3,round((w-.1)/.2)),nr=8,dw=(w-.08)/nc,dh=1.24/nr,op=floor(r()*nc*nr);
  m.box(0,0,0,hw,1.4,.25,Wd); m.box(0,1.4,0,hw+.02,.04,.27,Wd,0,63); m.box(0,0,.251,hw-.01,.08,.003,FM.black,0,1);
  for(let i=0;i<nc;i++) for(let j=0;j<nr;j++){ const x=-hw+.04+dw*(i+.5),y=.12+dh*j,out=i*nr+j===op?.16:0,zf=.252+out;
    if(out){ m.box(x,y+.01,.25+out/2,dw/2-.012,dh-.035,out/2,Df,0,4|8); m.box(x,y+.01,.25+out/2,dw/2-.02,.008,out/2-.01,fc(0x2a2018),0,16); for(let k=0;k<5;k++) SRV.fbtn(m,x+(r()-.5)*(dw-.08),y+.018,.25+out*(.25+r()*.5),.012+r()*.008,B[floor(r()*B.length)]); }
    m.box(x,y+.008,zf,dw/2-.008,dh-.016,.003,Df,0,1); m.box(x,y+dh*.42,zf+.004,.008,.012,.004,FM.brass,0,63); m.box(x,y+dh*.7,zf+.0035,.028,.013,.0008,FM.paper,0,1);
    SRV.btn(m,x+dw*.3,y+dh*.35,zf+.0035,.011,B[(i*3+j)%B.length],{n:6,holes:2}); }
  m.tube([-.3,1.445,.05],[-.17,1.445,.1],.008,4,FM.dark); m.tube([-.13,1.44,.1],[-.13,1.455,.1],.04,10,FM.brass); m.cyl(-.13,1.442,.1,.036,.036,.004,10,fc(0xe8f2f4,'GLOSS',{a:.9})); }};
// a padded gallery bench
FURN.srv_gbench={w:1.4,d:.48,h:.45,seats:o=>SEATS(max(1,floor((o.w||1.4)/.6)),o.w||1.4,0,.45),build(m,o){ const w=o.w||1.4,hw=w/2,Lt=fc(o.col||0x5a3524,'GLOSS',{a:.15}); legs4(m,hw-.04,.2,.36,.03,FM.dark); m.box(0,.36,0,hw,.03,.23,FM.dark,0,63); m.box(0,.39,0,hw-.02,.06,.22,Lt,0,63); for(let x=-hw+.2;x<hw-.1;x+=.2) m.box(x,.4505,0,.004,.0008,.2,fc(mulc(Lt.c,.8)),0,16); }};
// on the curator’s desk: a tray of sorted buttons, and a magnifying lamp
FURN.srv_btntray={w:.46,d:.32,h:.04,col:false,build(m,o,it,c){ const r=rg(c),Wd=fc(0x8a6646,'PLANK'),Cs=[0xc2452a,0xe0b13a,0x2f6f73,0xf2efe6,0x8a3f4a,0x5d7a4a,0x23304a,0x6b4630,0x1c1c1e,0xc9a24a,0xd9795d,0x9cb8b0].map(h=>fc(h,'GLOSS',{a:.5}));
  m.box(0,0,0,.23,.008,.16,Wd,0,63); for(const s of [-1,1]){ m.box(0,.008,s*.155,.23,.03,.005,Wd,0,63); m.box(s*.225,.008,0,.005,.03,.16,Wd,0,63); } for(const x of [-.077,.077]) m.box(x,.008,0,.003,.025,.15,Wd,0,63); m.box(0,.008,0,.22,.025,.003,Wd,0,63);
  for(let i=0;i<6;i++){ const cx=-.153+(i%3)*.153,cz=i<3?-.078:.078,C=Cs[(i*2+floor(r()*2))%Cs.length]; for(let k=0;k<7;k++) SRV.fbtn(m,cx+(r()-.5)*.1,.009+r()*.004,cz+(r()-.5)*.1,.008+r()*.008,C,0); } }};
FURN.srv_loupe={w:.3,d:.3,h:.5,col:false,build(m){ const A=fc(0xe9e2d4,'GLOSS',{a:.4}); m.cyl(0,0,0,.08,.08,.02,10,A); m.tube([0,.02,0],[0,.3,-.06],.01,4,A); m.tube([0,.3,-.06],[0,.36,.13],.01,4,A); m.tube([0,.32,.2],[0,.36,.2],.07,12,A); m.cyl(0,.335,.2,.062,.062,.006,12,{c:[1,.97,.88],m:MAT.GLOW,p:8}); }};

// the visitors’ book on its stand: a sloped top with a lip, the book open and half full of names, the pen on its chain, a card asking you to sign
FURN.srv_vbook={w:.5,d:.45,h:1.16,col:[[0,0,.2,.2,1.16]],build(m,o,it,c){ const r=rg(c),Wd=fc(o.col||0x3a2a20,'PLANK'),Cv=fc(o.cover||0x6a2a3a),Gt=fc(0xd8cfbf),Ik=[fc(0x23304a),fc(0x403a36),fc(0x2f4a6a),fc(0x6a2a3a)],
    q2=(a,b,e,d,M)=>{ m.q(a,b,e,d,M); m.q(d,e,b,a,M); },P=(u,v,d)=>[u,.98+.3457*v+.9383*d,.2-.9383*v+.3457*d],Q=(u0,v0,u1,v1,d,M)=>q2(P(u0,v0,d),P(u1,v0,d),P(u1,v1,d),P(u0,v1,d),M);
  m.box(0,0,-.02,.2,.04,.17,Wd,0,63); m.box(0,.04,-.02,.045,.86,.045,Wd,0,63); m.box(0,.9,0,.22,.08,.17,Wd,0,63);
  Q(-.25,0,.25,.405,0,Wd); for(const s of [-1,1]){ m.tri([s*.25,.98,.2],[s*.25,.98,-.18],[s*.25,1.12,-.18],Wd); m.tri([s*.25,1.12,-.18],[s*.25,.98,-.18],[s*.25,.98,.2],Wd); } q2([-.25,.98,-.18],[.25,.98,-.18],[.25,1.12,-.18],[-.25,1.12,-.18],Wd);
  m.box(0,.965,.205,.25,.035,.012,Wd,0,63); m.box(0,1.0,.218,.07,.022,.002,FM.cream,0,1); m.box(0,1.011,.2205,.05,.005,.0006,FM.dgrey,0,1);
  Q(-.215,.03,.215,.36,.005,Cv); Q(-.205,.04,-.006,.35,.013,FM.paper); Q(.006,.04,.205,.35,.013,FM.paper); Q(-.006,.04,.006,.35,.01,Gt);
  const top=.2+r()*.1; for(let v=.32;v>.06;v-=.024) for(const s of [-1,1]){ if(s>0&&v<top) continue; const l=.05+r()*.11,u0=s<0?-.19:.022; Q(u0,v,u0+l,v+.005,.0138,Ik[floor(r()*Ik.length)]); }
  m.tube(P(.11,top-.06,.02),P(.17,top+.03,.02),.005,5,FM.black); m.tube(P(.11,top-.06,.02),P(.235,.01,.006),.0018,3,FM.chrome); }};

VEN.museum={name:'Museum',door:'the museum',ex:.8,hours:VL.open(10,17),busy:h=>h<10||h>=17?.06:.25+.6*max(exp(-((h-11.3)**2)/1.6),exp(-((h-14.6)**2)/2.4)),build(c){
  const open=c.isOpen,h=c.hour,staff=!open&&(h>=9.4&&h<10||h>=17&&h<17.6),on=open||staff,late=!on&&ihash(c.seed,floor(h*2),1777)%10<3,S=SRV.MU,{x0,x1,z0,z1,W,D}=c,cx=(x0+x1)/2,lit=(a,b,d)=>open?a:staff?b:d;
  // L: the desk on the left (the street door is right of the middle); the arch into the gallery towards the door's side; the curator’s office at the back on the desk's side
  const {lx}=SRV.door(c),L=lx>c.cx+.05?true:lx<c.cx-.05?false:SRV.sp(c,[true,false],2),side=L?'left':'right',oside=L?'right':'left',g=L?-1:1;
  const wood=SRV.sp(c,[0x3a2a20,0x553a28,0x2b2420,0x6b4630],3),acc=SRV.sp(c,[0x6a2a3a,0x23304a,0x2f4a3a,0x4a3a5a],4),bcol=SRV.sp(c,[0x7a4a2a,0xa8322a,0x23304a,0xd9c9a8,0x1c1c1e,0x2f6f73],5);
  const fd=clamp(D*.26,2.8,3.5),zf=z1-fd,bk=D>=11.4?clamp(D*.25,2.8,3.4):0,zb=z0+bk,gd=zf-zb;
  const F=c.room(x0,zf,x1,z1,{name:'foyer',floor:SRV.sp(c,['checker','terrazzo','stone'],6),wall:SRV.sp(c,['cream','butter','plaster'],7),light:{kind:'pendant',col:'warm',k:lit(1.4,1.0,.12),n:SRV.lg(W,fd,3.0),shade:0x2f3a36}});
  const G=c.room(x0,zb,x1,zf,{name:'gallery',floor:SRV.sp(c,['oak','plank','dark'],8),wall:SRV.sp(c,['oxblood','green','navy','plum','sage','teal'],9),light:{kind:'spot',col:'warm',k:lit(1.35,.95,.1),n:SRV.lg(W,gd,2.3,4)}});
  const ax=L?x1-clamp(W*.3,1.5,2.3):x0+clamp(W*.3,1.5,2.3); c.link(F,G,{at:ax,w:1.5});
  let P=null,O=null,T=null,pa=0,pb=0;
  if(bk){ const ow=clamp(W*.34,2.2,2.8),tw=W>=7.2?1.5:0,oa=L?x0:x1-ow,ob=oa+ow,ta=L?x1-tw:x0,tb=ta+tw; pa=L?ob:tb; pb=L?ta:oa;
    P=c.room(pa,z0,pb,zb,{name:'back gallery',floor:SRV.sp(c,['carpet','bluecarpet','greencarpet'],12),wall:SRV.sp(c,['plum','navy','oxblood','green'],13),light:{kind:'spot',col:'warm',k:lit(1.3,.9,.1),n:SRV.lg(pb-pa,bk,2.3)}});
    O=c.room(oa,z0,ob,zb,{name:'curator’s office',floor:'lino',wall:'cream',light:{kind:'tube',col:'neutral',k:on?1.2:late?.95:.12,n:[1,1],rot:1}});   // (on when the curator is working late)
    if(tw) T=c.room(ta,z0,tb,zb,{name:'toilets',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:open?1.0:.15,n:[1,1]}});
    c.link(G,P,{at:(pa+pb)/2,w:1.3}); c.link(P,O,{at:z0+bk*.55,door:true,w:.8}); if(T) c.link(G,T,{at:(ta+tb)/2,door:true,w:.75}); }
  const tzG=(s,z)=>SRV.tz(c,G,s,z),tB=(R0,x)=>VL.tOf(c,R0,'back',x,0),put=(kind,pts,o={})=>SRV.first(pts,([x,z,y])=>c.tryPut(kind,x,z,y??0,{keep:true,...o}));
  // the foyer: the desk facing the street door beside the arch, its sign; the donation box by the arch; the button jar, the visitors’ book, the postcards, the gift shelf, the floor plan
  const desk=SRV.first([['back',L?x0+1.15:x1-1.15],['back',L?x0+1.45:x1-1.45],['back',L?x0+1.75:x1-1.75],[side,null],[oside,null]],([s,x])=>c.fit('srv_giftdesk',F,s,x==null?.5:tB(F,x),{col:acc,top:wood}));
  if(desk&&c.H>=2.8){ const s=VL.sideOf(desk); c.hang('sign',F,s,VL.tOf(c,F,s,desk.x,desk.z),min(2.15,c.H-.5),{w:1.3,h:.3,col:acc,ink:0xe9dcc2}); }
  const box=put('srv_donation',[[ax+g*1.08,zf+.3],[ax-g*1.08,zf+.3],[ax+g*1.1,zf+.62],[ax-g*1.1,zf+.62],[ax+g*1.3,zf+.9]],{col:acc});
  const jar=VL.corners(c,'srv_jar',F,{col:wood},L?['lf','rb','br','lb']:['rf','lb','bl','rb']);
  const book=VL.corners(c,'srv_vbook',F,{col:wood,cover:acc},L?['br','rb','lb','bl']:['bl','lb','rb','br'])||VL.wall(c,'srv_vbook',F,[oside,side,'back'],{col:wood,cover:acc},[.5,.3,.7,.15,.85])||put('srv_vbook',[[ax-g*1.15,zf+.45],[ax+g*1.25,zf+.5],[cx,z1-1.3],[ax-g*1.4,zf+.8]],{col:wood,cover:acc});
  const spin=VL.corners(c,'srv_spinner',F,{col:acc},L?['lf','rf','lb','rb']:['rf','lf','rb','lb'])||put('srv_spinner',[[L?x0+1.2:x1-1.2,z1-.8],[L?x0+1.6:x1-1.6,z1-.8],[L?x0+.95:x1-.95,z1-1.1],[cx,z1-.8]],{col:acc});
  const shelf=W>=6.4?VL.wall(c,'shelf',F,[side,oside],{w:1.0,d:.35,h:1.7,goods:'books',col:wood},[.3,.5,.7,.15]):null;
  SRV.hangLook(c,'board',F,[[oside,.5],[side,.5],[oside,.3],[side,.3],[oside,.7],[side,.7]],1.2,{w:.9,h:.62,kind:'map'},'Look at the floor plan',S.plan);
  // the gallery: the Great Button against the back wall of the small museums or in the middle of the big ones; wall cases down both sides; table cases down the middle; placards between
  let big=!bk?c.fit('srv_bigbtn',G,'back',.5,{col:bcol}):null;
  if(!big) for(const f of [.45,.55,.38,.62,.3]) if(!big) big=c.tryPut('srv_bigbtn',cx,zb+gd*f,0,{keep:true,col:bcol});
  const cases=[]; let th=SRV.sp(c,[0,1,2,3,4,5,6,7],10);
  for(const s of [oside,side]){ let z=zf-.2; while(z-1.5>zb){ let it=null; for(const e of [0,.15,.3,.45]){ const zc=z-.7-e; if(zc-.7<zb+.05) break; it=c.fit('srv_wallcase',G,s,tzG(s,zc),{w:1.4,theme:th%8,col:wood}); if(it) break; } if(it){ cases.push(it); th++; z=it.z-1.2; } else z-=.6; } }
  if(cases.length<4) for(const t of [.22,.78,.5]){ if(cases.length>=5) break; const it=c.fit('srv_wallcase',G,'back',t,{w:1.4,theme:th%8,col:wood}); if(it){ cases.push(it); th++; } }
  const vits=[],xs=W>=7.4?[cx-1.35,cx+1.35]:W>=6.8?[cx,cx-1.75,cx+1.75]:[cx];   // (a middling gallery with the Great Button in the middle: the cases either side of it)
  for(const s of [oside,side]) if(cases.filter(it=>VL.sideOf(it)===s).length<2){ const xw=s==='left'?x0+.48:x1-.48;   // a side wall of windows: table cases along it instead
    for(let z=zf-1.2;z>zb+.75&&vits.length<3;z-=1.6){ const it=c.tryPut('srv_vitrine',xw,z,s==='left'?PI/2:-PI/2,{keep:true,theme:(th+vits.length)%8,col:wood}); if(it) vits.push(it); } }
  for(let z=zf-1.55;z>zb+.75&&vits.length<4;z-=1.75) for(const x of xs){ if(vits.length>=4) continue; for(const dz of [0,-.3,.25]){ const zz=z+dz; if(big&&abs(x-big.x)<1.7&&zz+.65>big.z-.45&&zz-.65<big.z+1.55) continue;   // keep the floor in front of the Great Button open from both sides
      const it=c.tryPut('srv_vitrine',x,zz,PI/2,{keep:true,theme:(th+vits.length)%8,col:wood}); if(it){ vits.push(it); break; } } }
  let bench=null; if(big&&W>=6.0) for(const dz of [1.9,2.2,1.7]) if(!bench) bench=c.tryPut('srv_gbench',big.x,big.z+.33+dz,PI,{keep:true,w:1.3});
  if(!bench&&W>=6.4) for(const z of [zb+gd*.5,zb+gd*.35,zb+gd*.65]) if(!bench) bench=c.tryPut('srv_gbench',cx,z,PI/2,{keep:true,w:1.3});
  const gch=put('chair',[[x0+.45,zb+.55],[x1-.45,zb+.55],[x0+.45,zb+.85],[x1-.45,zb+.85],[L?x0+.45:x1-.45,zf-.55],[L?x1-.45:x0+.45,zf-.55]].map(([x,z])=>[x,z,atan2(cx-x,(zb+zf)/2-z)]),{col:wood});
  const plac=[]; for(const s of [oside,side]){ const L2=cases.filter(it=>VL.sideOf(it)===s).sort((a,b)=>b.z-a.z),zs=[]; for(let i=0;i+1<L2.length;i++) zs.push((L2[i].z+L2[i+1].z)/2); if(L2.length) zs.push(L2[L2.length-1].z-.98,L2[0].z+.98);
    for(const z of zs){ if(z<zb+.3||z>zf-.3) continue; const it=c.hang('srv_placard',G,s,tzG(s,z),1.2,{ink:acc,bc:bcol}); if(it) plac.push(it); } }
  if(plac.length<2) for(const [s,t] of [['front',L?.15:.85],['back',.5],['front',L?.4:.6],['back',.2],['back',.8]]){ if(plac.length>=3) break; const it=c.hang('srv_placard',G,s,t,1.2,{ink:acc,bc:bcol}); if(it) plac.push(it); }
  // the back gallery: the pearly suit facing the arch, the drawers and the press on the walls, a placard
  let suit=null,press=null,drw=null; if(P){ const pcx=(pa+pb)/2;
    suit=c.fit('srv_pearly',P,'back',.5,{})||SRV.first([[pcx,z0+.75],[pcx,z0+1.05],[pcx-.5,z0+.75],[pcx+.5,z0+.75]],([x,z])=>c.tryPut('srv_pearly',x,z,0,{keep:true}));
    drw=VL.wall(c,'srv_drawers',P,[oside,side,'back'],{col:wood},[.5,.3,.7,.15,.85]);
    press=VL.wall(c,'srv_bpress',P,[side,oside,'back'],{col:acc},[.5,.3,.7,.15,.85]);
    const pp=SRV.first([[oside,.5],[side,.5],[oside,.2],[side,.2],['front',.15],['front',.85]],([s,t])=>c.hang('srv_placard',P,s,t,1.2,{ink:acc,bc:0xf2eee4})); if(pp) plac.push(pp); }
  if(!P){ suit=SRV.first([['back',L?.88:.12],['back',L?.12:.88],[oside,tzG(oside,zb+.62)],[side,tzG(side,zb+.62)]],([s,t])=>c.fit('srv_pearly',G,s,t,{}));
    if(!suit){ const bc=cases.find(it=>VL.sideOf(it)==='back'); if(bc){ const [bx,bz]=[bc.x,bc.z]; c.drop(bc); cases.splice(cases.indexOf(bc),1); suit=c.fit('srv_pearly',G,'back',VL.tOf(c,G,'back',bx,bz),{}); } }
    if(!suit) suit=VL.corners(c,'srv_pearly',F,{},L?['rb','br','lb']:['lb','bl','rb']); }
  // the curator’s office: the desk with its trays and lamp, the archive shelves, the filing cabinet, the notices
  let cdesk=null,cchair=null; if(O){ for(const [s,t] of [['back',.5],[side,.5],['back',.3],['back',.7],[side,.3],['front',.5]]){ if(cdesk) break; const it=c.fit('desk',O,s,t,{w:1.2,d:.6,col:wood}); if(!it) continue; const ch=c.tryPut('officechair',...c.at(it,0,.62),it.yaw+PI,{keep:true,into:it}); if(ch){ cdesk=it; cchair=ch; SRV.on(c,it,'srv_btntray',-.12,.02,{}); SRV.on(c,it,'srv_loupe',.4,-.1,{}); } else c.drop(it); }
    VL.wall(c,'shelf',O,[side,'back',oside,'front'],{w:.9,d:.35,h:1.9,goods:'archive',col:0x8a8f92},[.5,.25,.75]);
    VL.wall(c,'filing',O,[oside,side,'back','front'],{},[.2,.8,.5]);
    SRV.hangLook(c,'noticeboard',O,[[side,.5],['back',.5],[oside,.5],['front',.5],[side,.25],['back',.25]],1.3,{},'Read the notices',S.notices);
    if(cdesk&&(on||c.chance(.3))) c.lamp(...c.at(cdesk,.4,.1),1.0,{k:.55,col:'warm',r:1.6,room:O}); }
  if(T) SRV.wc(c,T,SRV.wcl('museum'));
  // what you can press E at
  if(desk&&!open) SRV.lkAt(c,desk,'Read the card on the desk',S.shut,{d:.5});
  if(box) VL.on(c,box,'Make a donation',{d:.42,menu:S.box(c)});
  if(jar){ if(open) VL.on(c,jar,'Guess the buttons in the jar',{d:.42,menu:S.jar(c)}); else VL.lookAt(c,jar,'Look at the button jar',S.jarNight,{d:.42}); }
  if(book) VL.lookAt(c,book,'Read the visitors’ book',S.book,{d:.42});
  if(spin) VL.lookAt(c,spin,'Spin the postcards',S.cards,{d:.42,sfx:'click'});
  if(shelf) SRV.lookFree(c,shelf,'Browse the gift shelf',S.gifts,{d:.42,gap:.9});
  cases.forEach(it=>{ const [lab,lines]=S.cases[it.o.theme%8]; SRV.lk(c,...c.at(it,0,.23+.45),lab,lines,{it,r:1.15}); });
  vits.forEach((it,i)=>SRV.lk(c,...c.at(it,0,.35+.42),'Look in the table case',[S.table[(i+th)%S.table.length],S.table[(i+th+2)%S.table.length]],{it,r:1.15}));
  const wg=c.walkGrid(),wr=c.doors[0]&&wg.reach(c.doors[0].lx,z1-.85);   // (a placard in a corner the cases close off is only for show)
  plac.forEach((it,i)=>(!wr||wg.near(wr,...c.at(it,0,.5),.95))&&SRV.lk(c,...c.at(it,0,.5),'Read the placard',S.plac[(i+th)%S.plac.length],{it,r:1.1}));
  if(big) VL.lookAt(c,big,'Look at the Great Button',on?S.big:S.bigNight,{d:.45});
  if(suit) VL.lookAt(c,suit,'Look at the pearly suit',S.suit,{d:.45});
  if(press) VL.lookAt(c,press,'Turn the handle of the press',S.press,{d:.42,sfx:'clank'});
  if(drw){ const p=SRV.first([0,.35,-.35,.5,-.5],dx=>{ const [x,z]=c.at(drw,dx,.67); return c.roomAt(x,z)&&c.canStand(x,z,.25)&&SRV.clear(c,x,z,.62)&&!SRV.npcNear(c,x,z,.9)?[x,z]:null; }); if(p) SRV.lk(c,p[0],p[1],'Open a drawer',S.drawer,{it:drw,r:1.0}); }   // along the cabinet, clear of the suit’s spot
  if(!on){ const p=SRV.near(c,ax,zf-1.0); if(p&&SRV.clear(c,p[0],p[1],.9)) VL.look(c,p[0],p[1],'Look at the dark gallery',S.dark,{r:1.0}); }
  // people: the attendant at the desk, the guard asleep on the chair, the guide and the tour, visitors at the cases, a school party late morning and mid-afternoon, an art student on the bench, the curator
  const B=c.busy,vis=['civvy','old','tourist','civvy','old'],face=(it,x,z)=>atan2(it.x-x,it.z-z);
  if(desk&&on) SRV.sitAs(c,desk,0,SRV.p(c,1,'attendant',{role:'Attendant',lines:open?S.attendant:SRV.shutL(c,S),...(open?{menu:S.menu(c),verb:'Talk to'}:{})}),SRV.knit);
  if(on&&cchair) SRV.sitAs(c,cchair,0,SRV.p(c,2,'curator',{role:'Curator',lines:S.curator}),SRV.loupeP);
  else if(!on&&cchair&&(c.chance(.3),late)) SRV.sitAs(c,cchair,0,SRV.p(c,2,'curator',{role:'Curator',lines:S.curatorLate}),SRV.loupeP);
  if(on&&!cchair){ const ex2=[...cases,...vits].sort((a,b)=>a.z-b.z)[0]; let p=null; if(ex2){ const ew=(ex2.o.w??ex2.F.w??1)/2; p=SRV.first([[ew+.45,.55],[-ew-.45,.55],[ew+.45,.85],[-ew-.45,.85]],([a,b])=>{ const [x,z]=c.at(ex2,a,(ex2.o.d??ex2.F.d??.5)/2+b); return c.roomAt(x,z)&&c.canStand(x,z,.25)&&SRV.clear(c,x,z,.7)?[x,z]:null; }); }
    if(!p){ const q=VL.spot(c,G,[x0+.8,zb+.8,x1-.8,zf-.8]); if(q&&SRV.clear(c,q[0],q[1],.85)) p=q; }
    if(p) c.npc(SRV.p(c,2,'curator',{role:'Curator',x:p[0],z:p[1],yaw:ex2?atan2(ex2.x-p[0],ex2.z-p[1]):c.rr(-PI,PI),poseFn:SRV.look2,lines:open?S.curatorG:S.curatorLate})); }
  if(on&&gch&&c.chance(.85)) SRV.sitAs(c,gch,0,SRV.p(c,3,'guard',{role:'Guard',lines:S.guard}),SRV.doze);
  else if(on&&!gch&&c.chance(.85)){ const p=big?SRV.round(c,big,.6):VL.spot(c,G,[x0+.8,zb+.8,x1-.8,zf-.8]); if(p&&SRV.clear(c,p[0],p[1],.8)) c.npc(SRV.p(c,3,'guard',{role:'Guard',x:p[0],z:p[1],yaw:big?face(big,p[0],p[1])+PI:c.rr(-PI,PI),poseFn:SRV.arms,lines:S.guard})); }   // no chair for him: on his feet by the Great Button, back to it
  if(open){ const ex=big||cases[0]||vits[0]; if(ex&&c.chance(.5+.4*B)){ const ew=(ex.o.w??ex.F.w)/2,ed=(ex.o.d??ex.F.d)/2;
      for(const sx of [1,-1]){ const p=SRV.first([[ew+.32,ed+.3],[ew+.32,ed+.55],[ew+.5,ed+.4]],([dx,dz])=>{ const [x,z]=c.at(ex,sx*dx,dz); return c.roomAt(x,z)&&c.canStand(x,z,.25)&&SRV.clear(c,x,z,.55)?[x,z]:null; }); if(!p) continue;
        const gx=c.at(ex,0,ed+1.45); c.npc(SRV.p(c,5,'guide',{role:'Guide',x:p[0],z:p[1],yaw:atan2(gx[0]-p[0],gx[1]-p[1]),poseFn:sx>0?SRV.pointR:SRV.pointL,lines:S.guide,menu:S.tour(c,!!T),verb:'Talk to'}));
        const n=2+floor(c.rr(0,2.99)); for(let i=0;i<n;i++){ const [x,z]=c.at(ex,(i-(n-1)/2)*.62,ed+1.35+(i%2)*.28); if(!c.roomAt(x,z)||!c.canStand(x,z,.25)||!SRV.clear(c,x,z,.6)||SRV.npcNear(c,x,z,.55)) continue; c.npc(SRV.p(c,6+i,vis[(i+1)%5],{role:'Visitor',x,z,yaw:face(ex,x,z),poseFn:SRV.listen,lines:S.tourist})); }
        break; } }
    const share=.12+.45*B; let vn=20;
    for(const it of [...cases,...vits,...(suit?[suit]:[]),...(drw?[drw]:[])]){ if(!c.chance(share)) continue; const p=SRV.before(c,it,.5,[.45,-.45,.6,-.6],(x,z)=>SRV.clear(c,x,z,.42)&&!SRV.npcNear(c,x,z,.7)); if(!p) continue; const u=vis[vn%5]; c.npc(SRV.p(c,vn++,u,{role:'Visitor',x:p[0],z:p[1],yaw:face(it,p[0],p[1]),poseFn:SRV.look2,lines:u==='old'?S.old:S.visitor})); }
    if((h>=11&&h<12.2||h>=13.6&&h<14.6)&&c.chance(.6)){ let n=0; for(const it of [...vits,...cases]){ if(n>=4) break; const p=SRV.before(c,it,.42,[0,.35,-.35],(x,z)=>SRV.clear(c,x,z,.4)&&!SRV.npcNear(c,x,z,.6)); if(!p) continue; c.npc(SRV.p(c,40+n,'kid',{role:'Schoolchild',x:p[0],z:p[1],yaw:face(it,p[0],p[1]),poseFn:SRV.peer,lines:S.kid})); n++; }
      if(n){ const p=VL.spot(c,G,[x0+1,zb+.8,x1-1,zf-.8]); if(p&&SRV.clear(c,p[0],p[1],.7)&&!SRV.npcNear(c,p[0],p[1],.7)) c.npc(SRV.p(c,45,'civvy',{role:'Teacher',x:p[0],z:p[1],yaw:c.rr(-PI,PI),poseFn:SRV.arms,lines:S.teacher})); } }
    if(bench&&c.chance(.3+.4*B)) SRV.sitAs(c,bench,0,SRV.p(c,50,'art',{role:'Art student',lines:S.artist}),SRV.sketch);
    if(bench&&c.chance(.3*B)) SRV.sitAs(c,bench,1,SRV.p(c,51,'old',{role:'Visitor',lines:S.old}),SRV.sitArms); }
  else if(staff&&c.chance(.7)&&cases.length){ const it=cases[floor(c.rr(0,cases.length-.01))],p=SRV.before(c,it,.45,[.4,-.4],(x,z)=>SRV.clear(c,x,z,.42)); if(p) c.npc(SRV.p(c,60,'cleaner',{role:'Cleaner',x:p[0],z:p[1],yaw:face(it,p[0],p[1]),poseFn:SRV.dust,lines:S.cleaner})); }
  if(!on){ const p=big?SRV.round(c,big,.6):VL.spot(c,G,[x0+.8,zb+.8,x1-.8,zf-.8]); if(p){ const y=big?face(big,p[0],p[1]):c.rr(-PI,PI); c.npc(SRV.p(c,70,'guard',{role:'Night guard',x:p[0],z:p[1],yaw:y,poseFn:SRV.torch,lines:S.night})); c.lamp(p[0]+sin(y)*.9,p[1]+cos(y)*.9,.9,{k:.5,col:'cool',r:1.3,room:G}); } }
  VL.seats(c,bench?[bench]:[],1);
}};
