// ============================================================ the island's public buildings
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Whole buildings: every floor, stairs or a lift.
// St. Elmo Clinic (the island's hospital), Warden House (the wardens), the schools and the libraries.
// Shared by the recipes below: CIV.* helpers, lines (CIV.SAY) and outfits (CIV.U), FURN.civ_* pieces.
const CIV={};
// a big plant's leaves spread well past its pot: stood tight in a corner they come through the wall into the room next door
// (or out through the window), so it stands far enough out of the corner that they stay this side of it
CIV.bigPlant=(c,room,order=['bl','br','fl','fr'],o={})=>{ const r=c.R(room),g=.62; for(const k of order){ const b=k.includes('b'),l=k.includes('l'),it=c.tryPut('bigplant',l?r.x0+g:r.x1-g,b?r.z0+g:r.z1-g,0,o); if(it) return it; } return null; };

// ---------------------------------------------------------------- helpers
CIV.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+3)%list.length];          // the same pick on every visit and floor
CIV.lg=(w,d,sp=3.2,cap=3)=>[clamp(round(w/sp),1,cap),clamp(round(d/sp),1,cap)];
// a room from a rect [x0,z0,x1,z1]; a ceiling light with no grid gets one to suit the room's size
CIV.rm=(c,r,o={})=>{ const L=o.light; return c.room(r[0],r[1],r[2],r[3],L&&!L.n&&L.kind!=='none'?{...o,light:{...L,n:CIV.lg(r[2]-r[0],r[3]-r[1],L.sp,L.cap)}}:o); };
CIV.hexw=v=>typeof v==='string'?(WALLS[v]??0xe9e1d2):v??0xe9e1d2;
CIV.left=(c,cap=24)=>max(0,cap-(CIV.res||0)-c.npcs.length);               // how many more people this floor can take (CIV.res: kept for later)
// people who look the same on every visit (makeLook alone would dress them differently each time you come in)
CIV.SKIN=[0xf0c9a4,0xd9a06f,0xb27a4e,0x8a5a3a,0x5f3c28,0xe6b58a];
CIV.look=(seed,o={})=>{ const r=mulberry((seed>>>0)||7),P=a=>a[floor(r()*a.length)];
  return makeLook({skin:o.skin??P(CIV.SKIN),hair:o.hair??(o.old?P([0xc9b79a,0x8d8d8a,0xe6e2da]):P([0x1d1614,0x3b261b,0x6d4527,0xa8793f,0x7a2f1d,0x2a1d17])),
    top:o.top??P([0xc9502f,0x2f6f73,0xe9dcc2,0x3d4d6a,0xd9a62e,0x6d7f4a,0x8a3f4a,0x2b2b2d,0xb98a6a,0xf2efe6,0x5a4a6a,0x9cb8b0]),bot:o.bot??P([0x2e3440,0x4a4136,0x6b5a45,0x1f1f22,0x3f5568,0x8a7a63]),
    shoe:o.shoe??P([0x1b1817,0x5a3d28,0xe9e2d4,0x8a2f22]),acc:o.acc??P([0x8a3f4a,0xc9502f,0x2f6f73,0xe9dcc2,0x2b2b2d]),
    wear:typeof o.wear==='function'?o.wear(P):o.wear||P(o.kid?[['trouser','hairS'],['skirt','hairL'],['trouser','cap','hairS'],['skirt','bun'],['trouser','hairL']]:o.old?[['trouser','hairS','sleeve','jacket'],['skirt','bun','sleeve'],['trouser','sleeve','hairS']]:[['trouser','hairS','sleeve'],['trouser','hairL','sleeve'],['skirt','hairL'],['trouser','bun','sleeve','jacket'],['trouser','hairS','jacket','sleeve'],['skirt','bun','sleeve']]),
    s:o.s??(o.kid?.68+r()*.12:o.old?.9+r()*.07:.93+r()*.12)}); };
CIV.who=(c,n,o={})=>CIV.look(ihash(c.seed,n*131+7,c.floor*977+3),o);   // n tells people on one floor apart
CIV.crowd=(c,salt,o={})=>{ let i=0; return ()=>{ i++; return CIV.who(c,salt*50+i,typeof o==='function'?o(i):o); }; };
// uniforms and clothes for CIV.look / CIV.who
CIV.U={
  gown:{top:0xa9c4cf,bot:0xa9c4cf,shoe:0xe9e2d4,wear:P=>['skirt',P(['hairS','hairL','bun'])]},
  robe:{top:0x8a3f4a,bot:0x8a7a63,shoe:0x5a3d28,acc:0x6b3a3a,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun'])]},
  nurse:{top:0x7fa7c9,bot:0x2e3440,shoe:0x1b1817,wear:P=>['trouser',P(['bun','hairS','bun'])]},
  sister:{top:0x27344d,bot:0x27344d,shoe:0x1b1817,wear:P=>['trouser','sleeve',P(['bun','hairS'])]},
  hca:{top:0x9fc9b5,bot:0x2e3440,shoe:0xf4f4f0,wear:P=>['trouser',P(['bun','hairS','hairL'])]},
  midwife:{top:0x5e3247,bot:0x5e3247,shoe:0x1b1817,wear:P=>['trouser',P(['bun','hairS'])]},
  doctor:{top:0xdfe8ee,bot:0x2f3338,shoe:0x1b1817,acc:0xf6f6f2,wear:P=>['trouser','jacket','sleeve',P(['hairS','bun','hairL'])]},
  scrubs:{top:0x5d86a8,bot:0x5d86a8,shoe:0xf4f4f0,acc:0x5d86a8,wear:P=>['trouser',P(['hairS','bun'])]},
  theatre:{top:0x6fa59a,bot:0x6fa59a,shoe:0xf4f4f0,acc:0x6fa59a,wear:['trouser','beanie','mask']},
  porter:{top:0x3d4d6a,bot:0x2b2b2d,shoe:0x1b1817,wear:P=>['trouser','sleeve',P(['hairS','cap'])]},
  guard:{top:0x2b3136,bot:0x2b3136,shoe:0x111111,acc:0x2b3136,wear:['trouser','sleeve','cap']},
  clerk:{top:0xf2efe6,bot:0x2e3440,shoe:0x1b1817,wear:P=>['trouser','sleeve',P(['hairS','bun','hairL'])]},
  cleaner:{top:0xe6e2d8,bot:0x2e3440,shoe:0x1b1817,acc:0x2f6f73,wear:['trouser','waist','sleeve','bun']},
  pharm:{top:0xf2efe6,bot:0x3f5568,shoe:0x1b1817,acc:0xf6f6f2,wear:P=>['trouser','jacket',P(['hairS','bun'])]},
  volunteer:{top:0xe6e2d8,bot:0x4a4136,shoe:0x1b1817,acc:0x7c2f48,wear:['skirt','waist','sleeve','bun']},   // a maroon tabard over a pale blouse (the old pink read as bare skin)
};
// where things are and where to stand to use them
CIV.at=(c,it,dx=0,d=.45)=>c.at(it,dx,(it.o.d??it.F.d??.5)/2+d);
CIV.stand=(c,it,d=.4,dx=0,r=.25)=>{ if(!it) return null; const D=it.o.d??it.F.d??.5; for(const e of [0,.12,.25]){ const [x,z]=c.at(it,dx,D/2+d+e); if(c.canStand(x,z,r)) return [x,z]; } return null; };
CIV.lookAt=(c,it,label,lines,o={})=>{ if(!it) return null; const [x,z]=CIV.at(c,it,o.dx||0,o.d??.45); return VL.look(c,x,z,label,lines,{it,...o}); };
CIV.on=(c,it,label,o={})=>{ if(!it) return null; const [x,z]=CIV.at(c,it,o.dx||0,o.d??.45); return c.use(x,z,{label,it,...o}); };
// staff behind a counter or desk, only where there is floor to stand on
CIV.behind=(c,it,o={},gap=.42)=>{ if(!it) return null; const d=it.o.d??it.F.d??.6; for(const e of [0,.1,-.06,.2]){ const [x,z]=c.at(it,o.dx??0,-(d/2+gap+e)); if(c.roomAt(x,z)&&c.canStand(x,z,.24)) return c.npc({role:'Staff',pose:'stand',...o,x,z,yaw:it.yaw}); } return null; };
// someone standing in front of a piece, facing it
CIV.facing=(c,it,o={},d=.42,dx=0)=>{ const p=CIV.stand(c,it,d,dx); return p?c.npc({role:'Visitor',...o,x:p[0],z:p[1],yaw:it.yaw+PI}):null; };
// a person at a free spot of a room (or an area), or null
CIV.spot=(c,room,o,area)=>{ const p=VL.spot(c,room,area); return p?c.npc({yaw:c.rr(-PI,PI),...o,x:p[0],z:p[1]}):null; };
// a seat taken by someone with their own way of sitting (fn changes the sitting pose)
CIV.sitAs=(c,it,i,o,fn)=>{ const s=it&&it.seats[i]; if(!s||(it.taken&&it.taken.has(i))) return null; const h=s[3]??.46; return c.sit(it,i,{...o,pose:'lie',dy:h-.46,poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.4; fn(P,q); }}); };
CIV.arm=(P,q)=>{ P.ra=-.95; P.rf=-1.9; P.ras=-.25; P.la=-.55; P.lf=-1.5; P.las=-.35; P.tx=.12; P.hx=.15; };      // nursing a sore arm
CIV.read=(P,q)=>{ P.la=P.ra=-.95; P.lf=P.rf=-1.45; P.las=-.18; P.ras=-.18; P.hx=.35+.03*sin(GAME.t*.3+q.off*5); };  // a book in the lap
CIV.slump=(P,q)=>{ P.tx=.5; P.hx=.55; P.la=P.ra=-1.1; P.lf=P.rf=-1.5; P.hyw=.3*sin(q.off*9); P.hy+=.004*sin(GAME.t*1.1+q.off); };
CIV.write=(P,q)=>{ const t=GAME.t*3+q.off*7; P.tx=.28; P.hx=.42; P.ra=-1.05+.04*sin(t); P.rf=-1.25+.12*sin(t*2.3); P.la=-.85; P.lf=-1.35; };
CIV.hands=(P,q)=>{ P.ra=-.9; P.rf=-1.2; P.la=-.9; P.lf=-1.2; P.las=-.3; P.ras=-.3; P.tx=.15; };           // hands held in the lap
CIV.raise=(P,q)=>{ const u=max(0,sin(GAME.t*.6+q.off*9)); P.ra=-2.5-.25*u; P.rf=-.25; P.ras=-.12; };    // a hand up
// a use that heals a little, not too often (a cup of tea in the staff room)
CIV.tea=(c,x,z,o={})=>{ let last=-99; return c.use(x,z,{label:o.label||'Make a cup of tea',it:o.it,r:o.r??1.2,act(){ if(GAME.t-last<30){ UI.say('',pick(o.wait||CIV.SAY.teaWait,R),2800); return; } last=GAME.t; sfx.click(); const h=VL.freeHeal(o.hp??8,30); if(h) UI.toast(`+${h} health`); UI.say(o.who||'',pick(o.lines||CIV.SAY.tea,R),3600); }}); };
// hang a flat thing on the first wall of a room that has wall for it and floor in front to stand and look at it from;
// with lines, a use to read it. o: options for the piece plus ts (the t's to try); lo: options for the use
CIV.hangRead=(c,kind,room,sides,y,o={},label,lines,lo={})=>{ for(const s of [].concat(sides)) for(const t of (o.ts||[.5,.35,.65,.2,.8])){ const it=c.hang(kind,room,s,t,y,o); if(!it) continue; const p=CIV.stand(c,it,.5);
    if(!p){ c.drop(it); continue; } if(lines) VL.look(c,p[0],p[1],label,lines,{it,r:1.2,...lo}); return it; } return null; };
// the edge two rooms share: {hor, L, lo, hi, yaw (facing from inn toward out)} or null
CIV.edge=(c,inn,out)=>{ const A=c.R(inn),B=c.R(out),e=.01; let hor,L,yaw;
  if(abs(A.z1-B.z0)<e){ hor=1; L=A.z1; yaw=0; } else if(abs(A.z0-B.z1)<e){ hor=1; L=A.z0; yaw=PI; } else if(abs(A.x1-B.x0)<e){ hor=0; L=A.x1; yaw=PI/2; } else if(abs(A.x0-B.x1)<e){ hor=0; L=A.x0; yaw=-PI/2; } else return null;
  const lo=hor?max(A.x0,B.x0):max(A.z0,B.z0),hi=hor?min(A.x1,B.x1):min(A.z1,B.z1); return hi-lo>.5?{hor,L,lo,hi,yaw}:null; };
// A counter right across the opening between a staff room (inn) and a public room (out) that share an edge: no wall there,
// a bulkhead above and an open glazed frame on the counter. The counter stands in the staff room with its front at the
// opening (the public lean on it from their side). Returns the counter (its front faces the public room) or null.
// o: {d, h, col, top, stuff, till, panels, sign (a colour: a sign on the bulkhead), sill (a low sill: a viewing window),
// frame, mesh (a wire cage over the counter in place of the glass), glass (clear panes in the frame: down to the sill, or to a slot
// over the counter to pass things through), gap: a way through for the staff at one end (gapAt 'lo'|'hi': the low or high x/z end), y0: the bulkhead's underside}
CIV.hatch=(c,inn,out,o={})=>{ const E=CIV.edge(c,inn,out); if(!E) return null; const {hor,L,lo,hi,yaw}=E,A=c.R(inn),B=c.R(out),g=o.gap||0;
  const m0=lo>(hor?c.x0:c.z0)+.01?WALL_T/2:0,m1=hi<(hor?c.x1:c.z1)-.01?WALL_T/2:0; let a=lo+m0+.012,b=hi-m1-.012; if(g){ if(o.gapAt==='lo') a+=g; else b-=g; }
  const w=b-a,mid=(a+b)/2,sill=!!o.sill,h=o.h||(sill?.95:1.05),D=sill?.3:o.d||.62; if(w<.8) return null;
  const dn=hor?(yaw===0?1:-1):(yaw>0?1:-1),Q=(u,d)=>hor?[u,L+d*dn]:[L+d*dn,u],[px,pz]=Q(mid,-(D/2+.075));
  if(!c.fitsBox(px,pz,hor?w/2:D/2,hor?D/2:w/2,0)) return null;
  c.open(inn,out,g?{pass:min(.9,g-.1),at:o.gapAt==='lo'?lo+m0+g/2:hi-m1-g/2}:{pass:0});
  const ct=c.put(sill?'civ_sill':'counter',px,pz,yaw,sill?{w,d:D,h,col:o.col||CIV.hexw(B.wall),opt:false,front:o.front??.5}:{w,d:D,h,col:o.col||FM.white,top:o.top||FM.lgrey,stuff:o.stuff,till:o.till,panels:o.panels,opt:false,front:o.front});
  const H=c.H,y0=min(o.y0||2.12,H-.3),T=WALL_T/2,ry=hor?0:PI/2,F=fc(o.frame||0x9aa3a6,'GLOSS',{a:.4}),cu=(lo+hi)/2,W2=(hi-lo)/2,f0=-.1;
  c.build(m=>{ const [bx,bz]=Q(cu,T/2),[ax,az]=Q(cu,-T/2); m.box(bx,y0,bz,W2,H-y0,T/2,fc(CIV.hexw(B.wall)),ry,63); m.box(ax,y0,az,W2,H-y0,T/2,fc(CIV.hexw(A.wall)),ry,63);
    if(o.mesh){ const M=fc(0x8d9294),wy=h+.48,W1=.42; for(let u=a+.05;u<b;u+=.1){ const [qx,qz]=Q(u,f0),inW=abs(u-mid)<W1; m.box(qx,inW?wy:h,qz,.005,y0-(inW?wy:h),.005,M,ry,63); }   // a cage: wire mesh down to the counter, a window to hand things through
      for(let y=h+.06;y<y0;y+=.1){ const segs=y<wy?[[a,mid-W1],[mid+W1,b]]:[[a,b]]; for(const [u0,u1] of segs){ const [qx,qz]=Q((u0+u1)/2,f0); m.box(qx,y,qz,(u1-u0)/2,.006,.006,M,ry,63); } }
      for(const u of [a,b,mid-W1,mid+W1]){ const [qx,qz]=Q(u,f0); m.box(qx,h,qz,.02,y0-h,.02,M,ry,63); } const [wx,wz]=Q(mid,f0); m.box(wx,wy,wz,W1,.02,.02,M,ry,63); }
    else { const n=max(1,round(w/1.25)); for(let i=0;i<=n;i++){ const [qx,qz]=Q(a+w*i/n,f0); m.box(qx,h,qz,.025,y0-h,.03,F,ry,63); }
      if(o.glass){ const yb=sill?h+.005:h+.13,[gx,gz]=Q(mid,f0); m.box(gx,yb,gz,w/2-.02,y0-.1-yb,.003,FM.clear,ry,3); if(!sill) m.box(gx,yb-.014,gz,w/2,.014,.034,F,ry,63); } }
    const [rx,rz]=Q(mid,f0); m.box(rx,y0-.05,rz,w/2,.05,.035,F,ry,63); if(o.speak) m.box(rx,h+.3,rz,w/2,.03,.03,F,ry,63);
    if(o.sign){ const [sx,sz]=Q(mid,T+.012),[tx,tz]=Q(mid,T+.026); m.box(sx,y0+.1,sz,min(.9,w/2-.1),.24,.012,fc(o.sign),ry,63); m.box(tx,y0+.17,tz,min(.7,w/2-.25),.09,.002,fc(0xf4efe6),ry,1|2); } });
  return ct; };

// ---------------------------------------------------------------- plans
// keep a box of floor free while other things go down; c.drop it afterwards (it claims the floor from other pieces but is
// no obstacle to the walking checks, and nothing of it is drawn once it is dropped)
CIV.hold=(c,x,z,hx,hz)=>c.put('crate',x,z,0,{w:hx*2,d:hz*2,nocol:true});
// cut a..b (along x) into pieces of the given widths; one width null (or 0) takes what is left. Cuts move onto a window bay
// line nearby, so that partitions meet the outside walls between windows. Returns the cuts, both ends included.
CIV.split=(c,a,b,ws,tol=.45)=>{ const fixed=ws.reduce((s,w)=>s+(w||0),0),nr=max(1,ws.filter(w=>!w).length),rest=max(0,b-a-fixed)/nr,xs=[a]; let x=a;
  for(let i=0;i<ws.length-1;i++){ x+=ws[i]||rest; const s=c.snapX(x,tol); x=s>xs[xs.length-1]+1.2&&s<b-1.2?s:x; xs.push(x); } xs.push(b); return xs; };
// is this side of a room an outside wall with windows?
CIV.outer=(c,id,s)=>{ const r=c.R(id),e=.02,on=s==='back'?r.z0<=c.z0+e:s==='front'?r.z1>=c.z1-e:s==='left'?r.x0<=c.x0+e:r.x1>=c.x1-e; return on&&!!c.ext[s]; };
CIV.span=(c,id,s)=>{ const r=c.R(id); return s==='back'||s==='front'?r.x1-r.x0:r.z1-r.z0; };
// a room from a rect with a door onto a hall it shares an edge with. o: room options plus door (true/colour/false), dw (its
// width), at (where along the shared wall: a local x for a wall running along x, a z for one along z)
CIV.unit=(c,r,hall,o={})=>{ const {door,dw,at,...ro}=o,id=CIV.rm(c,r,ro); if(hall!=null&&CIV.edge(c,id,hall)) c.link(id,hall,{door:door??true,w:dw??.95,at}); return id; };
// The floor of one of these buildings: the stair or lift hall S round c.core (back right), a corridor H right across the
// floor in front of it (zc..zf), the band behind it left of the core (back) and the band in front (front), as rects
// [x0,z0,x1,z1]. o: {at: share of the depth behind the corridor (.45), cw: its width (1.8), minF: the shallowest front band,
// hall, stair: room options}
CIV.plan=(c,o={})=>{ const k=c.core,{x0,x1,z0,z1}=c,cw=o.cw??1.8; let zc=z0+c.D*(o.at??.45); if(k) zc=max(zc,k.z1+(o.kz??.2)); zc=min(zc,z1-cw-(o.minF??3.2));
  const zf=zc+cw,HO={name:'corridor',floor:'lino',wall:'plaster',light:{kind:'panel',col:'neutral',k:1.35},...(o.hall||{})};
  const S=k?CIV.rm(c,[k.x0,z0,x1,zc],{...HO,...(o.stair||{}),name:k.lift?'lift lobby':'stairs'}):null,H=CIV.rm(c,[x0,zc,x1,zf],HO); if(S!==null) c.open(S,H);
  return {S,H,zc,zf,back:[x0,z0,k?k.x0:x1,zc],front:[x0,zf,x1,z1]}; };
// rects from cutting a band [x0,z0,x1,z1] at the cuts xs
CIV.rects=(r,xs)=>{ const out=[]; for(let i=0;i<xs.length-1;i++) out.push([xs[i],r[1],xs[i+1],r[3]]); return out; };

// ---------------------------------------------------------------- placing
// pieces in a grid over an area [x0,z0,x1,z1], all facing yaw, sx/sz apart (centre to centre); o: options or (i,j)=>options
// (null to leave that place empty). Returns the pieces placed.
CIV.grid=(c,kind,a,yaw,sx,sz,o={})=>{ const out=[],nx=max(1,floor((a[2]-a[0])/sx+1e-6)),nz=max(1,floor((a[3]-a[1])/sz+1e-6)),ox=(a[0]+a[2])/2-(nx-1)*sx/2,oz=(a[1]+a[3])/2-(nz-1)*sz/2;
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const q=typeof o==='function'?o(i,j):o; if(q===null) continue; const it=c.tryPut(kind,ox+i*sx,oz+j*sz,yaw,q); if(it) out.push(it); } return out; };
// hang a flat piece on the wall behind a piece, dx along it (VL.above with an offset)
CIV.above=(c,it,kind,y,o={},dx=0)=>{ if(!it) return null; const r=c.roomAt(it.x,it.z); if(!r) return null; const s=VL.sideOf(it),[x,z]=c.at(it,dx,0); return c.hang(kind,r.id,s,VL.tOf(c,r.id,s,x,z),y,o); };
// the first place along a room's walls where a piece fits: sides in order, t's to try
CIV.wall=(c,kind,room,sides,o={},ts=[.5,.3,.7,.15,.85,.4,.6])=>VL.wall(c,kind,room,sides,{keep:false,...o},ts);
// Pieces in a row against a wall, like c.along but without its keep check (which costs a walk-grid flood per piece): the
// recipes keep their aisles free by design and the sweep's audit checks them. Skips wall with a door, or a window the piece
// would stand up in front of. q: {gap, pad, max, from, to}; o: options or i=>options
CIV.row=(c,kind,id,side,q={},o={})=>{ const F=FURN[kind]; if(!F) return []; const r=c.R(id),oi=i=>typeof o==='function'?o(i):o,w=oi(0).w??F.w??1,h=oi(0).h??F.h??1,L=side==='back'||side==='front'?r.x1-r.x0:r.z1-r.z0,step=w+(q.gap??.06),pad=q.pad??.12,g=c.holesOn(id,side);
  const a=L*(q.from??0)+w/2+pad,b=L*(q.to??1)-w/2-pad,out=[]; if(b<a-1e-3) return out; const n=min(q.max??99,floor((b-a)/step+1e-6)+1),s0=a+(b-a-(n-1)*step)/2;
  for(let i=0;i<n;i++){ const O=oi(i),[x,z,y]=c.wallPos(kind,id,side,(s0+i*step)/L,O),u=g.toU(x,z); if(g.holes.some(H=>H.u1>u-w/2-.04&&H.u0<u+w/2+.04&&H.v0<h-.25)) continue;
    const it=c.tryPut(kind,x,z,y+(O.turn||0),O); if(it) out.push(it); } return out; };
// a WC: the toilet, a basin with a mirror over it
CIV.wc=(c,id)=>{ const t=CIV.wall(c,'toilet',id,['back','right','left','front'],{},[.5,.3,.7,.15,.85]),b=CIV.wall(c,'basin',id,['left','right','front','back'],{},[.5,.3,.7,.15,.85]);
  if(b){ VL.above(c,b,'mirror',1.15,{w:.5,h:.6}); VL.lookAt(c,b,'Wash your hands',VL.SAY.wc); } else if(t) VL.lookAt(c,t,'Look around',VL.SAY.wc); return {toilet:t,basin:b}; };
// a storeroom: shelves round the walls, a crate or two
CIV.store=(c,id,o={})=>{ const out=[]; for(const s of ['back','left','right','front']) out.push(...CIV.row(c,'shelf',id,s,{gap:.05,max:o.max??4},{w:1.2,d:.45,h:min(2.1,c.H-.3),goods:o.goods,col:o.col||FM.steel}));
  for(let i=0;i<(o.crates??1);i++){ const p=VL.spot(c,id); if(!p) break; c.tryPut('crate',p[0],p[1],c.rr(-.3,.3),{s:c.rr(.6,.85)}); } return out; };
// pieces along the inside walls of a room that are not outside walls (tall things: bookcases, lockers, cabinets)
CIV.inner=(c,id,sides=['back','left','right','front'])=>sides.filter(s=>!CIV.outer(c,id,s));
// a sign hung over a door or a hatch: on room's side at x (or z), text-less plate in a colour
CIV.sign=(c,room,side,u,o={})=>{ const r=c.R(room),t=side==='back'||side==='front'?VL.tOf(c,room,side,u,side==='back'?r.z0:r.z1):VL.tOf(c,room,side,side==='left'?r.x0:r.x1,u); return c.hang('sign',room,side,clamp(t,.05,.95),min(2.25,c.H-.4),{w:o.w||.62,h:o.h||.16,col:o.col||0x2f5d8a,ink:o.ink||0xf4efe6}); };
// hand gel by a door: hung beside where the link meets the wall (room side), and a use to clean your hands
CIV.gel=(c,room,side,t,o={})=>{ const it=c.hang('civ_gel',room,side,t,1.15); if(!it) return null; if(o.use!==false){ const p=CIV.stand(c,it,.35); if(p) c.use(p[0],p[1],{label:'Use the hand gel',it,r:1.1,act(){ sfx.click(); UI.say('',pick(CIV.SAY.gel,R),2800); }}); } return it; };
// a use on a water cooler: a paper cup of water (a little health, not too often)
CIV.cooler=(c,it,lines)=>it?CIV.on(c,it,'Have a cup of water',{r:1.1,act(){ sfx.click(); const h=VL.freeHeal(2); if(h) UI.toast(`+${h} health`); UI.say('',pick(lines,R),2800); }}):null;
// a free spot near a point (for people), or null
CIV.near=(c,x,z,r=.26)=>{ for(const [a,b] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25],[.4,.3],[-.4,.3],[.4,-.3],[-.4,-.3],[.6,0],[-.6,0],[0,.6],[0,-.6]]) if(c.roomAt(x+a,z+b)&&c.canStand(x+a,z+b,r)) return [x+a,z+b]; return null; };
// someone standing near a point facing a direction (or a piece), if there is floor for them
CIV.at2=(c,x,z,o)=>{ const p=CIV.near(c,x,z); if(!p) return null; const y=o.face?atan2(o.face.x-p[0],o.face.z-p[1]):o.yaw??0; return c.npc({role:'Staff',pose:'stand',...o,x:p[0],z:p[1],yaw:y}); };
// A sitting corner: a low table with armchairs round it (four, three or two facing), at the place in area a [x0,z0,x1,z1]
// nearest (px,pz) where the whole group has floor and the room stays usable; failing that, two armchairs side by side
// against a wall (o.sides) with the table between them. o: {col (a colour or i=>colour), w, d (the table), n (most chairs),
// front (the armchairs' legroom), step}. Returns {ct, ac:[the armchairs]}; ac is empty when nothing fitted.
CIV.LAY=[[[0,-1.02,0],[0,1.02,PI],[-1.27,0,PI/2],[1.27,0,-PI/2]],[[0,-1.02,0],[-1.27,0,PI/2],[1.27,0,-PI/2]],[[0,1.02,PI],[-1.27,0,PI/2],[1.27,0,-PI/2]],
  [[-1.27,0,PI/2],[1.27,0,-PI/2]],[[0,-1.02,0],[0,1.02,PI]]].map(ch=>{ const b=[-.55,-.35,.55,.35]; for(const [x,z,y] of ch){ const hx=abs(sin(y))>.5?.42:.43,hz=abs(sin(y))>.5?.43:.42; b[0]=min(b[0],x-hx); b[1]=min(b[1],z-hz); b[2]=max(b[2],x+hx); b[3]=max(b[3],z+hz); } return {ch,b}; });
CIV.lounge=(c,id,a,px,pz,o={})=>{ const col=i=>typeof o.col==='function'?o.col(i):o.col,n0=c.roomTrouble(id),P=[],st=o.step??.3,tw=o.w??1.0,td=o.d??.6;
  for(let x=a[0];x<=a[2]+1e-6;x+=st) for(let z=a[1];z<=a[3]+1e-6;z+=st) P.push([x,z]); P.sort((p,q)=>hypot(p[0]-px,p[1]-pz)-hypot(q[0]-px,q[1]-pz));
  // (each layout gets a few goes at the walk check, which floods the room: places that fit but wall something off come in clusters)
  for(const {ch,b} of CIV.LAY){ if(ch.length>(o.n??4)) continue; let goes=0;
    for(const [x,z] of P){ if(!c.fitsBox(x+(b[0]+b[2])/2,z+(b[1]+b[3])/2,(b[2]-b[0])/2+.02,(b[3]-b[1])/2+.02)) continue; const ct=c.tryPut('coffeetable',x,z,0,{w:tw,d:td,mag:true}); if(!ct) continue; const ac=[];
      for(const [i,[dx,dz,y]] of ch.entries()){ const it=c.tryPut('armchair',x+dx,z+dz,y,{col:col(i),front:o.front}); if(it) ac.push(it); }
      if(ac.length===ch.length&&c.roomTrouble(id)<=n0) return {ct,ac}; for(const it of ac) c.drop(it); c.drop(ct); if(ac.length===ch.length&&++goes>=4) break; } }
  let goes=0; for(const sd of o.sides||['back','left','right','front']) for(const t of [.5,.3,.7,.15,.85]){ const ct=c.fit('coffeetable',id,sd,t,{w:.6,d:.6,mag:true,keep:false}); if(!ct) continue; const ac=[];
    for(const e of [-1,1]){ const it=c.tryPut('armchair',...c.at(ct,e*.79,.12),ct.yaw,{col:col(ac.length),front:o.front}); if(it) ac.push(it); }
    if(ac.length===2&&c.roomTrouble(id)<=n0) return {ct,ac}; for(const it of ac) c.drop(it); c.drop(ct); if(ac.length===2&&++goes>=6) return {ct:null,ac:[]}; }
  return {ct:null,ac:[]}; };
// how many people are on this floor already, and so how many more it can take
CIV.room4=(c,n)=>min(n,CIV.left(c));
// the floor guide by the lift or the stairs: a board, and a use that reads out the floors
CIV.guide=(c,S,o={})=>{ if(S===null) return null; const it=c.hang('board',S,'left',.5,1.15,{w:.6,h:.75,kind:'white'})||c.hang('board',S,'front',.5,1.15,{w:.6,h:.75,kind:'white'})||c.hang('board',S,'back',.2,1.15,{w:.6,h:.75,kind:'white'}); if(!it) return null;
  const p=CIV.stand(c,it,.45); if(!p){ c.drop(it); return null; } const L=Array.from({length:c.floors},(_,i)=>i);
  return c.use(p[0],p[1],{label:o.label||'Read the floor guide',it,r:1.2,act(){ UI.say('',L.map(i=>`${i===0?'G':i}: ${c.floorName(i).replace(/^the /,'')}`).reverse().join(' · ')+(o.tail?' — '+o.tail:''),5200); }}); };
// ---------------------------------------------------------------- furniture
// a low wall with a sill under a viewing window (CIV.hatch with sill:true)
FURN.civ_sill={w:2,d:.3,h:.95,build(m,o){ const w=o.w||2,h=o.h||.95; m.box(0,0,0,w/2,h-.04,.15,fc(o.col||0xe4ece8)); m.box(0,h-.04,0,w/2,.04,.18,FM.white,0,63); }};
// the operating table: a padded top on a column, a green drape
FURN.civ_optable={w:.62,d:2.05,h:.95,lie:true,seats:[[0,-.1,0,.98]],col:[[0,0,.31,1.0,.95]],build(m,o){ const S=FM.steel,P=fc(0x2a3438,'GLOSS',{a:.2});
  m.box(0,0,.25,.3,.05,.45,FM.dgrey); m.box(0,.05,.25,.1,.68,.13,S); m.box(0,.73,0,.31,.05,1.0,S,0,63); m.box(0,.78,.08,.29,.07,.9,P); m.box(0,.78,-.92,.2,.1,.1,P);
  for(const s of [-1,1]) m.box(s*.42,.8,-.3,.12,.025,.07,P,0,63); if(o.drape!==false) m.box(0,.86,.35,.33,.015,.62,fc(0x4f8f7a),0,63); }};
// the theatre light: two heads on an arm from the ceiling
FURN.civ_oplamp={w:.4,d:.4,h:.2,col:false,flat:true,build(m,o,it,c){ const H=c&&c.H||2.9,W=FM.white,G={c:[1,1,.96],m:MAT.GLOW,p:60};
  m.cyl(0,H-.06,0,.14,.14,.06,10,W); m.tube([0,H-.06,0],[0,H-.52,0],.035,6,W);
  for(const [a,b,r] of [[.34,.14,.34],[-.36,-.2,.27]]){ const y=H-.98; m.tube([0,H-.52,0],[a*.8,y+.22,b*.8],.025,6,W); m.cyl(a,y,b,r,r*.55,.17,14,W); m.blob(a,y,b,r*.8,.02,r*.8,G,3,0,1); }
},light:()=>[[0,0,1.85,1.25,'cold',3.2]]};
// an anaesthetic machine: a cabinet, a tower with a screen and flowmeters, two gas bottles
FURN.civ_anaes={w:.8,d:.65,h:1.6,front:.5,build(m){ const B=fc(0xdfe3e4),D=FM.dgrey; m.box(0,.08,0,.38,.8,.3,B); for(let i=0;i<3;i++) m.box(.12,.2+i*.22,.301,.2,.012,.004,D,0,1);
  for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.32,0,b*.24,.04,.04,.08,6,FM.black); m.box(0,.88,0,.4,.03,.32,FM.steel,0,63);
  m.box(-.1,.91,-.18,.25,.6,.1,B); m.box(-.1,1.15,-.08,.2,.28,.012,FM.black,0,1); m.box(-.1,1.17,-.067,.17,.23,.001,{c:[.3,.9,.6],m:MAT.SCREEN,s:21,q:1},0,1);
  for(let i=0;i<3;i++) m.cyl(.25+i*.04,.95,-.12,.012,.012,.3,6,fc(0xbfe0e8,'GLOSS',{a:.8})); m.cyl(.3,.91,.12,.07,.07,.18,10,fc(0xbfd8d4,'GLOSS',{a:.6}));
  m.cyl(-.42,0,-.2,.07,.07,.95,8,fc(0x2f5d8a)); m.cyl(-.42,.95,-.2,.07,.02,.08,8,FM.white); m.cyl(-.42,0,.08,.07,.07,.95,8,FM.white); m.cyl(-.42,.95,.08,.07,.02,.08,8,fc(0x2f5d8a)); }};
// a patient monitor on a wall bracket (hung)
FURN.civ_monitor={w:.42,d:.12,h:.34,col:false,flat:true,build(m){ m.box(0,.1,-.04,.05,.12,.04,FM.lgrey); m.box(0,0,.02,.21,.32,.045,FM.dgrey,0,63); m.box(0,.03,.066,.18,.26,.001,fc(0x0c1412),0,1);
  for(const [y,col] of [[.22,[.3,1,.45]],[.14,[1,.85,.3]],[.07,[.4,.8,1]]]){ for(let i=0;i<5;i++) m.box(-.14+i*.05,y+(i%2?.012:-.006),.068,.024,.006,.001,{c:col,m:MAT.GLOW,p:26},(i%2?.5:-.5),1); m.box(.15,y-.01,.068,.022,.03,.001,{c:col,m:MAT.GLOW,p:26},0,1); } }};
// services along the wall over a bed: oxygen, suction and sockets on a rail (hung)
FURN.civ_bedhead={w:1.0,d:.1,h:.22,col:false,flat:true,build(m,o){ const w=o.w||1.0; m.box(0,0,0,w/2,.22,.05,fc(0xe8ece9),0,63); m.box(0,.16,.051,w/2,.012,.002,fc(0x6fa59a),0,1);
  for(const [x,col] of [[-.3,0xf4f4f0],[-.18,0x2f5a4e],[0,0xf4f4f0],[.2,0x1c1c1e],[.32,0xc2452a]]) m.box(x*w,.05,.052,.025,.05,.012,fc(col),0,63); m.box(.42*w,.04,.055,.04,.06,.012,FM.white,0,63); }};
// a hand-gel dispenser (hung)
FURN.civ_gel={w:.14,d:.1,h:.26,col:false,flat:true,build(m){ m.box(0,0,0,.07,.26,.05,FM.white,0,63); m.box(0,.08,.051,.05,.1,.002,fc(0x6fb0d0,'GLOSS',{a:.6}),0,1); m.box(0,-.01,.03,.03,.02,.03,FM.dgrey,0,63); }};
// a wall rack of leaflets (hung)
FURN.civ_leaflets={w:.8,d:.1,h:.9,col:false,flat:true,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.4,.9,.02,FM.lgrey,0,63);
  for(let j=0;j<3;j++){ const y=.06+j*.28; m.box(0,y,.06,.38,.012,.05,fc(0xbfd8d4,'GLOSS',{a:.6}),0,63); m.box(0,y,.1,.38,.12,.006,fc(0xbfd8d4,'GLOSS',{a:.6}),0,1); for(let i=0;i<4;i++) m.box(-.29+i*.19,y+.012,.06,.075,.2,.008,fc(GOODS[floor(r()*GOODS.length)]),-.12,1|2|16); } }};
// a poster on a wall (hung). o.kind: 'hands' 'body' 'eye' (a sight chart) 'wanted' 'safety' 'kids' 'map' 'table' (the elements) or anything else
FURN.civ_poster={w:.6,d:.03,h:.8,col:false,flat:true,build(m,o,it,c){ const w=o.w||.6,h=o.h||.8,k=o.kind||'hands',r=rg(c),bg=fc(o.bg||(k==='wanted'?0xe9dcc2:0xf3f1ec));
  m.box(0,0,0,w/2,h,.008,bg,0,63); const ink=fc(o.ink||(k==='wanted'?0x2a2018:0x2f5d8a)),F=(x,y,a,b,col)=>m.box(x,y,.009,a,b,.001,col,0,1);
  if(k==='wanted'){ F(0,h-.16,w/2-.05,.1,ink); m.blob(0,h*.5,.012,w*.16,h*.13,.004,fc(0x3a2f26),floor(r()*50),.15,1); F(0,h*.2,w*.28,h*.12,fc(0x3a2f26)); for(let i=0;i<3;i++) F(0,.05+i*.035,w/2-.1,.008,ink); return; }
  if(k==='eye'){ const L=[.06,.045,.034,.026,.02,.015,.012]; L.forEach((s,i)=>{ const n=i+1,y=h-.14-i*(h-.22)/L.length; for(let j=0;j<n;j++) F((j-(n-1)/2)*s*2.4,y,s*.8,s*1.6,fc(0x1c1c1e)); }); return; }
  if(k==='table'){ const C=[0xd9795d,0xe0b13a,0x9fc9b5,0x8fb8d4,0xc9a9d0,0xb9c7b0]; for(let j=0;j<7;j++) for(let i=0;i<18;i++){ if(j===0&&i>0&&i<17||j<3&&i>1&&i<12) continue; F(-w/2+.04+(i+.5)*(w-.08)/18,h-.1-j*(h-.16)/7,(w-.08)/38,(h-.16)/16,fc(C[(i+j*3)%C.length])); } return; }
  if(k==='map'){ F(0,.04,w/2-.03,h-.08,fc(0x8fb8b4)); m.blob(0,h*.5,.012,w*.3,h*.32,.004,fc(0xc9b48a),7,.25,1); m.blob(w*.06,h*.55,.014,w*.07,h*.08,.004,fc(0x6a4a3a),3,.2,1); return; }
  if(k==='kids'){ for(let i=0;i<3;i++) m.blob(-w/4+i*w/4,h*(.35+.25*r()),.012,w*.1,h*.1,.004,fc(GOODS[floor(r()*GOODS.length)]),i,.4,1); F(0,h*.12,w*.3,.015,fc(0x2f6f73)); m.blob(w*.3,h*.82,.012,w*.08,w*.08,.004,fc(0xe0b13a),2,.1,1); return; }
  F(0,h-.12,w/2-.04,.07,ink); m.blob(0,h*.52,.012,w*.24,h*.2,.004,fc(o.pic||(k==='hands'?0x9fc9c4:k==='body'?0xd9a08a:k==='safety'?0xd9a62e:GOODS[floor(r()*GOODS.length)])),5,.2,1);
  for(let i=0;i<4;i++) F(0,.08+i*.045,w/2-.07-((i*37)%5)*.01,.008,fc(0x6c6a66)); }};
// an X-ray table with the tube on a column over it
FURN.civ_xray={w:2.2,d:1.0,h:2.0,col:[[0,.08,1.05,.38,.8],[.65,-.38,.12,.11,2.0]],front:.5,lie:true,seats:[[0,.08,0,.8]],build(m){ const B=fc(0xe8ebe9),G=FM.lgrey;
  m.box(0,0,.08,.5,.65,.3,G); m.box(0,.65,.08,1.05,.12,.38,B,0,63); m.box(0,.77,.08,1.0,.02,.34,fc(0x2a3438,'GLOSS',{a:.2}),0,63);
  m.box(.65,0,-.38,.11,2.0,.09,B); m.box(.65,1.88,-.12,.08,.08,.32,B,0,63); m.box(.65,1.45,.12,.16,.4,.14,B,0,63); m.cyl(.65,1.3,.12,.1,.13,.15,10,G); m.box(.65,1.66,.27,.1,.06,.004,{c:[1,.8,.3],m:MAT.GLOW,p:20},0,1); }};
// a light box on the wall with films clipped to it (hung)
FURN.civ_lightbox={w:1.4,d:.06,h:.55,col:false,flat:true,build(m,o,it,c){ const w=o.w||1.4,n=max(2,round(w/.45)),r=rg(c); m.box(0,0,0,w/2,.55,.03,FM.dgrey,0,63); m.box(0,.04,.031,w/2-.04,.47,.001,{c:[.86,.93,1],m:MAT.GLOW,p:26},0,1);
  for(let i=0;i<n;i++){ const x=-w/2+(i+.5)*w/n,B=fc(0xc9d3d8); m.box(x,.06,.033,w/n/2-.05,.43,.001,fc(0x1a1f24),0,1); const k=floor(r()*3);
    if(k===0){ for(let j=0;j<6;j++) m.box(x,.14+j*.05,.034,.11-abs(j-2.5)*.01,.008,.001,B,(j%2?.12:-.12),1); m.box(x,.12,.034,.008,.3,.001,B,0,1); }
    else if(k===1){ m.box(x,.1,.034,.012,.26,.001,B,0,1); m.box(x+.03,.1,.034,.01,.24,.001,B,0,1); for(let j=0;j<5;j++) m.box(x-.06+j*.03,.37,.034,.007,.09,.001,B,(j-2)*.12,1); }
    else { m.blob(x,.3,.034,.07,.09,.001,B,i,.1,1); m.box(x,.12,.034,.025,.1,.001,B,0,1); } } },light:()=>[[0,.25,.3,.18,'cool',1.3]]};
// a wheelchair (seats one)
FURN.civ_wheelchair={w:.64,d:.9,h:.95,seats:[[0,.02,0,.5]],col:[[0,0,.3,.42,.55]],build(m){ const F=FM.chrome,K=FM.black;
  for(const s of [-1,1]){ const P=[]; for(let i=0;i<=12;i++){ const a=i/12*TAU; P.push([s*.3,.3+sin(a)*.3,-.08+cos(a)*.3]); } for(let i=0;i<12;i++) m.tube(P[i],P[i+1],.018,4,K); m.cyl(s*.24,0,.33,.04,.04,.08,6,K); m.tube([s*.24,.5,-.32],[s*.24,.95,-.36],.014,4,F); m.tube([s*.24,.5,.3],[s*.24,.12,.36],.012,4,F); }
  m.box(0,.46,0,.23,.04,.22,K); m.box(0,.52,-.24,.23,.38,.02,K); m.box(0,.1,.38,.2,.02,.08,FM.dgrey); for(const s of [-1,1]) m.box(s*.25,.68,.02,.03,.025,.2,K,0,63); }};
// a hospital cot for a newborn: a clear tub on a trolley
FURN.civ_bassinet={w:.5,d:.8,h:.95,build(m,o,it,c){ const S=FM.steel; for(const a of [-1,1]) for(const b of [-1,1]){ m.box(a*.2,.06,b*.34,.012,.58,.012,S,0,15); m.cyl(a*.2,0,b*.34,.03,.03,.06,6,FM.black); }
  m.box(0,.62,0,.22,.02,.36,S,0,63); m.box(0,.64,0,.21,.26,.35,FM.clear,0,15); m.box(0,.64,0,.205,.07,.345,fc(0xf6f6f2),0,31); const RIM=fc(0xe9eef0); for(const b of [-1,1]) m.box(0,.89,b*.35,.215,.014,.008,RIM,0,63); for(const a of [-1,1]) m.box(a*.21,.89,0,.008,.014,.35,RIM,0,63);
  const BL=fc(o.blanket||[0x9fc9e0,0xe8b4b8,0xf0e2b8][floor(rg(c)()*3)]); m.box(0,.71,.06,.18,.025,.24,BL,0,63); if(o.baby!==false) m.blob(0,.735,-.02,.075,.04,.13,BL,3,.08,1);
  if(o.baby!==false) m.blob(0,.765,-.2,.06,.055,.065,fc(0xe6b58a),2,.05,1); }};
// a cardboard box of lost property: a scrawled label, a clog and a scarf over the edge
FURN.civ_lostbox={w:.6,d:.42,h:.46,build(m){ const K=fc(0xb08a5a); m.box(0,0,0,.3,.38,.21,K); m.box(0,.37,0,.29,.01,.2,fc(0x5a4632),0,16); m.box(0,.17,.211,.17,.08,.002,FM.paper,0,1); m.box(-.04,.2,.213,.12,.014,.001,FM.black,0,1);
  m.blob(.1,.4,-.04,.11,.07,.07,fc(0x6f9a92),3,.15,0); m.blob(-.12,.39,.05,.12,.05,.08,fc(0xc2452a),5,.2,0); m.box(-.22,.1,.215,.05,.3,.006,fc(0xc2452a),0,1); }};
// a long scrub sink with knee taps
FURN.civ_scrubsink={w:1.8,d:.6,h:1.1,front:.6,build(m,o){ const w=o.w||1.8,S=FM.steel; m.box(0,.58,0,w/2,.3,.3,S); m.box(0,.86,0,w/2-.04,.02,.26,FM.dgrey,0,16); m.box(0,.88,-.28,w/2,.7,.02,S,0,63);
  for(let i=0;i<3;i++){ const x=-w/3+i*w/3; m.tube([x,1.3,-.26],[x,1.32,-.05],.015,5,FM.chrome); m.box(x,.4,.31,.05,.08,.03,FM.dgrey,0,63); m.box(x+.25,1.22,-.25,.05,.14,.04,FM.white,0,63); } m.box(0,0,0,w/2-.1,.58,.26,FM.lgrey); }};
// a privacy screen on castors: three panels on a frame
FURN.civ_screen={w:1.6,d:.4,h:1.8,build(m,o){ const w=o.w||1.6,C=fc(o.col||0xbfd8d4),F=FM.chrome,n=3; for(let i=0;i<n;i++){ const x=-w/2+(i+.5)*w/n,a=(i-1)*.35; m.box(x,.18,0,w/n/2-.03,1.5,.008,C,a,3); m.tube([x-w/n/2+.02,.08,0],[x-w/n/2+.02,1.75,0],.012,4,F); } m.tube([w/2-.02,.08,0],[w/2-.02,1.75,0],.012,4,F); for(const s of [-1,1]) m.cyl(s*(w/2-.05),0,0,.03,.03,.08,6,FM.black); }};
// medical scales with a height rod
FURN.civ_scales={w:.45,d:.5,h:2.0,col:[[0,0,.22,.24,1.3]],build(m){ const W=FM.white; m.box(0,0,.02,.22,.07,.22,W); m.box(0,.07,.02,.2,.005,.2,FM.dgrey,0,16); m.box(0,.07,-.2,.04,1.9,.03,W); m.box(0,1.2,-.16,.1,.14,.03,W,0,63); m.box(0,1.24,-.128,.07,.06,.001,{c:[.4,.9,.7],m:MAT.SCREEN,s:9,q:1},0,1); m.box(0,1.75,-.1,.12,.012,.08,FM.lgrey,0,63); }};
// parallel bars for walking practice
FURN.civ_pbars={w:3.0,d:.9,h:1.0,col:o=>[[0,-.38,(o.w||3)/2,.05,1.0],[0,.38,(o.w||3)/2,.05,1.0]],build(m,o){ const w=o.w||3,F=FM.chrome; m.box(0,0,0,w/2,.04,.44,fc(0x2f5d8a)); for(const s of [-1,1]){ m.tube([-w/2+.05,.95,s*.38],[w/2-.05,.95,s*.38],.022,6,F); for(const a of [-1,0,1]) m.tube([a*(w/2-.1),.04,s*.38],[a*(w/2-.1),.95,s*.38],.02,5,F); } }};
// a hospital bedside locker: a white cabinet on castors, a water jug and a cup on top (o.grapes: a bunch of grapes too)
FURN.civ_locker={w:.46,d:.44,h:.82,build(m,o,it,c){ const W=fc(0xeef0ee); m.box(0,.06,0,.22,.74,.21,W); m.box(0,.8,0,.23,.02,.22,fc(0xb9c9c4),0,63); m.box(0,.46,.211,.18,.26,.004,fc(0xdfe6e4),0,1); m.box(.12,.56,.216,.035,.012,.008,FM.dgrey,0,63);
  for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.18,0,b*.17,.025,.025,.06,6,FM.black); m.cyl(-.1,.82,-.05,.05,.045,.18,8,fc(0xd8e6ea,'GLOSS',{a:.6})); m.cyl(.04,.82,.06,.035,.03,.08,8,FM.white);
  if(o.grapes) for(let i=0;i<7;i++) m.blob(.12+(i%3)*.03-.03,.86+floor(i/3)*.03,-.06+(i%2)*.02,.022,.022,.022,fc(0x6b2a4a),i,.05,0); }};
// a crash trolley: red, drawers, a defibrillator on top
FURN.civ_crash={w:.7,d:.55,h:1.15,build(m){ const Rd=fc(0xb8322a,'GLOSS',{a:.3}); m.box(0,.08,0,.33,.86,.26,Rd); for(let i=0;i<4;i++){ m.box(0,.14+i*.2,.261,.3,.17,.004,fc(0xc94a3e,'GLOSS',{a:.3}),0,1); m.box(0,.25+i*.2,.266,.08,.012,.008,FM.chrome,0,63); }
  for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.28,0,b*.21,.035,.035,.08,6,FM.black); m.box(0,.94,0,.34,.02,.27,FM.lgrey,0,63); m.box(-.06,.96,-.02,.18,.12,.14,fc(0x3a3d3f)); m.box(-.06,1.0,.121,.1,.06,.002,{c:[.3,1,.5],m:MAT.SCREEN,s:13,q:1},0,1);
  m.box(.22,.96,.05,.07,.04,.1,fc(0xe0b13a)); m.tube([-.33,.9,-.2],[-.33,.9,.2],.012,4,FM.chrome); }};
// a baby warmer: a cot on a column with a heater head over it and a little screen
FURN.civ_warmer={w:.9,d:.75,h:1.9,col:[[0,0,.44,.36,1.0]],build(m){ const W=fc(0xeceeec); m.box(0,0,-.1,.32,.1,.25,FM.dgrey); m.box(0,.1,-.28,.08,1.75,.06,W); m.box(0,.75,.0,.44,.06,.35,W); m.box(0,.81,0,.4,.04,.31,fc(0x9fc9e0));
  for(const s of [-1,1]){ m.box(s*.43,.85,0,.004,.14,.34,FM.clear,0,12); m.box(0,.85,s*.34,.43,.14,.004,FM.clear,0,3); } m.box(0,1.75,.0,.3,.08,.25,W); m.box(0,1.745,.0,.26,.004,.21,{c:[1,.45,.2],m:MAT.GLOW,p:30},0,32); m.box(0,1.2,-.215,.14,.1,.012,FM.dgrey,0,63); m.box(0,1.22,-.2,.11,.07,.001,{c:[.3,.9,.6],m:MAT.SCREEN,s:21,q:1},0,1); },
  light:()=>[[0,0,1.6,.35,[1,.6,.4],1.3]]};
// a toy box with toys spilling out, for the corner of a waiting room
FURN.civ_toys={w:.7,d:.42,h:.5,build(m,o,it,c){ const r=rg(c),C=fc([0xd9a62e,0xc2452a,0x2f6f73,0x5d7a4a][floor(r()*4)]); m.box(0,0,0,.35,.4,.21,C); m.box(0,.4,0,.35,.02,.21,fc(mulc(C.c,.8)),0,16);
  m.blob(-.18,.47,.02,.09,.09,.09,fc(0xc2452a,'GLOSS',{a:.4}),3,0,1); m.box(.05,.42,-.05,.07,.07,.07,fc(0x2f5d8a),.4); m.box(.2,.42,.05,.05,.14,.05,fc(0xe0b13a),-.3); m.blob(.12,0,.32,.06,.06,.06,fc(0x6b8f3a),5,.2,1); m.box(-.28,0,.34,.05,.04,.05,fc(0xd9795d),.6); }};
// a notes trolley: a wheeled rack of patients' folders
FURN.civ_notes={w:.8,d:.45,h:1.15,build(m,o,it,c){ const r=rg(c); for(const a of [-1,1]) for(const b of [-1,1]){ m.box(a*.37,.08,b*.19,.015,1.0,.015,FM.chrome,0,15); m.cyl(a*.37,0,b*.19,.035,.035,.08,6,FM.black); }
  for(const y of [.2,.62]){ m.box(0,y,0,.39,.02,.21,FM.lgrey,0,63); for(let x=-.33;x<.34;x+=.045) m.box(x,y+.02,0,.018,.3,.17,fc([0x2f5d8a,0xc2452a,0xd9a62e,0x5d7a4a,0xe9dcc2][floor(r()*5)]),(r()-.5)*.15,31); } }};
// a curtain on a ceiling track, for drawing round a bed: o.w, o.h, o.col; o.open: bunched to one side
FURN.civ_drape={w:2.0,d:.08,h:2.2,col:false,flat:true,build(m,o,it,c){ const w=o.w||2,H=c&&c.H||2.8,top=min(2.3,H-.1),C=fc(o.col||0x9fc9c4),n=max(2,round(w/.16)),k=o.open?max(2,round(n*.25)):n,cw=o.open?.08:w/n;
  m.box(0,top,0,w/2,.025,.02,FM.lgrey,0,63); if(H-top>.05){ m.box(-w/2+.05,top,0,.01,H-top,.01,FM.lgrey,0,63); m.box(w/2-.05,top,0,.01,H-top,.01,FM.lgrey,0,63); }
  for(let i=0;i<k;i++){ const x=-w/2+(i+.5)*(o.open?cw:w/n); m.box(x,.3,i%2?.025:-.025,(o.open?cw:w/n)/2+.012,top-.32,.01,C,i%2?.35:-.35,1|2|4|8); } }};

// ---------------------------------------------------------------- lines (the shared ones first, then each building's)
CIV.SAY={
  tea:['The kettle takes its time. So does everyone here.','Tea. Strong enough to stand a spoon in. Somebody has.','You find a clean mug. It says “WORLD’S OKAYEST COLLEAGUE”.','Milk from the fridge, sniffed first. Island rules.','It’s hot and brown and it helps. That’s all anyone asks of tea.'],
  teaWait:['You’ve only just had one.','The kettle is still recovering.','Another one already? Pace yourself.'],
  gel:['Cold, sticky, smells of a distillery. Your hands are cleaner than they’ve been all week.','The dispenser coughs out a dollop the size of a fried egg.','You rub it in. The sign says thirty seconds. You manage nine.','Empty. Then, after a thump, very much not empty.'],

  // ---- St. Elmo Clinic
  recep:['Name? Date of birth? And what seems to be the problem — in a word, if you can.','Take a seat. Any seat. Not that one, it bites.','The wait is about four hours. Less if you faint. Please don’t faint on purpose.','We see people in order of how bad they are, not how loud.','If it’s the ash cough again, there’s a leaflet. There’s always a leaflet.','Fish hooks go to the left window. You’d be amazed how often I say that.','No, I can’t tell you what number you are. You’re a person. With a number.'],
  recepShut:['We never shut. We just get quieter and more tired.','Night desk. Same questions, slower answers.'],
  waitP:['I’ve been here so long my sprain’s healed. I’m staying out of spite.','They asked me to rate my pain out of ten. I said “Tuesday”. They wrote it down.','I swallowed a key. Not a big one. It was the shed.','Fish hook. I’ve named him Gerald. We’ve been through a lot.','Fell off the harbour wall. Twice. The second time was to prove a point.','The doctor said my wrist was “complicated”. I said so’s my life.','That vending machine hums when nobody’s looking.','Wasp. In the ear. Don’t ask which way round.','I came in with a cough and now I know everyone’s business.'],
  arm:['Don’t shake it. I mean my hand. Don’t shake my hand.','I fell off a ladder. Well. I fell off the bit of the ladder that wasn’t there.','It bends where it shouldn’t. They say that’s “the main finding”.','I’m holding it like this because it’s the only way it’ll be held.'],
  kid:['I put a bean up my nose. A baked one. It was an experiment.','Mum says I have to be brave. I’m being brave in my tummy.','Will I get a sticker? Jamie got a sticker and he only had a splinter.','I’m not crying. My face is leaking because of the lights.'],
  parent:['He’s fine. He’s been fine for an hour. We’re here on principle.','Third time this month. They know us by our first names now.','I told her the volcano isn’t a slide. She checked anyway.','We’re only here because his gran said so, and nobody argues with his gran.'],
  old:['I come every Thursday. They know my chair. That’s my chair.','In my day you set your own arm and went back to the boats.','I’ve outlived three of the doctors here. Lovely men. Terrible handwriting.','Is it still Thursday? It feels like it’s been Thursday for a week.'],
  nurse:['Name, date of birth, and what did you do? No, what did you actually do.','You’re limping on the wrong leg. I notice these things.','Twelve-hour shift. I’m on hour fifteen.','Gel your hands. Both of them. Even the one you don’t trust.','Full moon tonight. Three fish hooks, two harbour walls, one man with a pan on his head. Every time.','Nil by mouth means no crisps either. Especially crisps.'],
  doctor:['It’s either nothing or something. We’ll know which once I’ve had a coffee.','Please stop climbing the harbour wall. Collectively. As a town.','I’ve been awake thirty hours. I’m very good at it now.','Good news: you’ve got bones. The rest is detail.','On the mainland they have a machine for this. Here we have me.','Rest, fluids, and don’t do it again. That covers most things.'],
  triageNurse:['Pain out of ten? Ten is being eaten by a shark. Take your time.','Bay three, please. It’s the one with the curtain that nearly closes.','Next! No, not you, you’ve been. Sit down and admire your bandage.','We triage here. It’s French for “wait”.'],
  pharm:['Two of these with food. Food means food, not more of these.','Don’t take them with grog. Or after grog. Or instead of grog.','Painkillers for the pain, plasters for the holes, cream for the rest.','I can read any doctor’s handwriting. It’s the only reason they keep me.','The energy tablets are for emergencies. Running away counts.','No, I can’t give you something “for the ash”. Close your mouth more.'],
  pharmShut:['The pharmacy hatch is shut. The pills are asleep.'],
  porter:['Mind your backs. And your fronts. And your sides.','I’ve pushed this chair further than most people have driven.','Lift’s slow but it gets there. Like me.','Theatre, X-ray, ward, morgue. I know where everything is. Mostly where it shouldn’t be.','They call me if it’s heavy, awkward or dead. Today it’s just heavy.'],
  guard:['Nobody goes past the double doors without a wristband or a good reason.','I’ve seen a man walk in with an anchor stuck to him. You’re fine.','Night shift. It’s all fish hooks and arguments after midnight.','Shout at the staff and you’re outside with me. I’m not as nice outside.'],
  cleaner:['The wet-floor sign has been out so long it’s on the fire plan. Step round it. Everybody does.','People drop all sorts in here. Teeth. Keys. Dignity.','I clean this floor three times a night and it’s still the floor.','The vending machine owes me forty cents and an apology.'],
  plaster:['Hold still. No, stiller. Like a statue of someone who holds still.','Pink, blue or plain? The pink goes with everything.','It’ll itch for six weeks. Don’t use a knitting needle. Everyone uses a knitting needle.','Bring it back if it gets wet, smells, or starts talking.'],
  cast:['Want to sign it? Everyone else has. Even the doctor. He drew a fish.','Six weeks in this. I’m going to learn to write left-handed. Or not write.','I was fine until I tried to help.'],
  resus:['Don’t worry — this is what it looks like when we’re bored.','If the red trolley moves, get out of its way.','Quiet night. Don’t say quiet. I just said quiet. Now we’re all doomed.','Everyone in this room has done this a thousand times. That’s the comforting bit.'],
  board:['Approximate wait: 4 hours. “Approximate” is doing a lot of work there.','Patients are seen in order of need, not order of arrival or volume.','The board says the wait is “—”. Nobody knows what that means. Not even the board.','PLEASE DO NOT FEED THE VENDING MACHINE BUTTONS. It doesn’t say why.'],
  leaflets:['“Ash and Your Lungs”. “Fish Hooks: A Practical Guide”. “Is It a Sprain?” (It’s a sprain.)','“So You’ve Fallen Off the Harbour Wall” — a surprisingly thick leaflet.','“Wash Your Hands”. Illustrated, in case reading isn’t your thing.','“Gout: Not Just For Admirals”.'],
  curtain:['A voice behind the curtain: “I can see you, you know. Curtains aren’t walls.”','Behind the curtain, someone is very calmly explaining how they got a crab stuck to them.','“Still here,” says the curtain. “Still waiting. Still got a crab on me.”','You hear a snore, then a nurse saying “That’s not how we treat a concussion, Derek.”'],
  chart:['The chart says: “Obs stable. Patient asks for chips. Hourly.”','A line climbing politely, then a note: “Grapes confiscated”.','Temperature normal. Blood pressure normal. Handwriting abnormal.','“Pt. comfortable. Pt. complains of being comfortable.”'],
  call:['A light comes on somewhere. Nobody comes. This is normal.','Somewhere down the corridor, a bell rings and a nurse sighs.','“Two minutes!” calls a voice. It means twenty.'],
  grapes:['You take one grape. The patient watches it go like a lost friend.','Seedless. The patient says they’re the good ones and you’re not to take another.','The grapes are for the patient. The patient doesn’t like grapes. Nobody knows who brought them.'],
  ward:['The food here is fine. Fine is the strongest word I’ll use.','They wake you at six to ask if you slept. I was asleep. I was asleep!','I’ve read every magazine on this ward. Twice. I know a lot about yachts now.','The man in the next bed snores like a foghorn with a grievance.','I’m going home Friday. They said that last Friday.','The nurses are angels. Tired angels. Angels who want their tea.'],
  asleep:['Zzz…','They’re fast asleep. Best not.','A small snore, and a word that sounds like “chips”.','Asleep, clutching the TV remote that doesn’t work.'],
  visitor:['I brought grapes. Everyone brings grapes. It’s the law.','Visiting ends at eight. I’m leaving at eight. I said I would.','He says he’s fine. He said that with an arm in a sling, so.','I brought flowers but they’re not allowed. I’m holding them. Forever.'],
  sister:['This is my ward. You’re a guest on my ward. Act like it.','Visiting until eight. Not eight-oh-five. Eight.','Hands. Gel. Now. Thank you.','I’ve run this ward for nineteen years. The beds know me.','Bed six is asking for chips again. Bed six is not getting chips.','If you see a doctor, tell them I want them. They’ll know which.'],
  nightNurse:['Shh. They’re all asleep. Mostly.','Night shift is quiet. Quiet and full of beeping.','Two in the morning is when everyone wants a cup of tea and a chat about their life.','I do the rounds every hour. Bed four pretends to be asleep. I let him.'],
  surgeon:['We’re just taking something out that shouldn’t be in. A small thing. Probably.','Scalpel. No, the other one. The sharp one.','I’ve done this on a boat in a storm. This is a holiday.','Measure twice, cut once, stitch neatly. Same as sailmaking.'],
  anaes:['Count back from ten. Everybody gets to seven. Nobody gets to six.','I keep them asleep and the surgeon keeps them interesting.','The machine beeps. Beeping is good. Silence is a conversation.','Best seat in the house. I have a stool.'],
  scrubN:['Don’t touch anything blue. Or green. Or anything.','I count every swab in and every swab out. Twice.','Gloves on, hands up, no scratching your nose for three hours.','If you’re not scrubbed, you’re not here.'],
  theatreShut:['Theatre’s closed for the night. Only the on-call team, and they’re praying for a dull night.','Spotless. Clean down done. Don’t breathe on anything.'],
  midwife:['Babies come when they like. Mostly at four in the morning.','Breathe. No — slower. That’s it. Like a big slow wave.','Forty years. Nearly two thousand babies. Half the island owes me a card.','Dads, the sandwiches are for the mums. Put it back.'],
  mum:['She’s got her dad’s nose. Poor thing.','I haven’t slept since Tuesday. Is it Tuesday?','They say the first week is the hardest. They said that about the last nine months.','We still haven’t picked a name. My mother says Ethel. We’re not saying Ethel.'],
  dad:['I fainted. Only a bit. Nobody’s mentioning it.','I’m in charge of the bag. I don’t know what’s in the bag.','I’ve been awake for two days and I’ve never been happier. Or more confused.','Eight pounds four. That’s a lot of baby.'],
  babies:['A row of tiny cots. One baby is very cross about something. The rest are asleep about it.','A baby yawns with its whole face.','One of them has a full head of black hair. It looks like it’s going to sell you a boat.','Name cards on the cots: Baby Okafor, Baby Lund, Baby “Storm” Petrie.'],
  radio:['Stand still, breathe in, and hold it. Not your face. Your breath.','Lead apron on. It weighs a ton. That’s how you know it works.','I can see straight through people. It’s less interesting than you’d think.','That shadow? That’s your lunch.'],
  opFilms:['Today’s films, clipped up the right way round. Someone has written “LEFT” on the left one. Twice. In capitals.','A shoulder that has clearly lost an argument with a winch.','A hip, a pin and a screw. Very neat joinery. The joiner is in there now, scrubbing up.'],
  xrays:['A hand, a foot, and a chest with a very obvious coin in it.','A skull. On the back, in pencil: “Smiling?”','A knee with a fish hook in it. You’d know Gerald anywhere.','Someone’s ribs, labelled “Very good ribs. Keep.”'],
  physio:['Again. Ten more. Then ten more. Then we’ll talk.','The bars are for holding. Not leaning. Not swinging. Holding.','Pain is information. Some information we can do without.','Walk to me. Good. Walk away. Good. You’re free.'],
  physioP:['Three weeks ago I couldn’t do this. Now I can do it badly.','She’s nice but she counts very slowly.','I fell off a roof putting up a weathervane. It points at me now.'],
  consult:['Have a seat. Shirt on, for now.','And how long has it been doing that? And how long have you been ignoring it?','Breathe in. And out. And in. And keep doing that, generally.','Take these, and if it’s no better in a week, take them more seriously.','It’s viral. It’s always viral.','I’m going to write you a letter for the mainland. Don’t open it.'],
  consultP:['I came in for my knee. Now they’re interested in my ear.','The doctor said “hmm”. I don’t like “hmm”.','I’ve been waiting since nine for a five-minute chat. I’ve made friends.','I’m here for my results. I’m not nervous. My leg is nervous.'],
  eye:['Top line: E. Second line: F P. Third line: a smudge, a ferry and a gull.','You read the chart down to the third line. The fourth line might be in another language.','The bottom line says “IF YOU CAN READ THIS YOU’RE TOO CLOSE”.'],
  scales:['You stand on the scales. The scales don’t say anything. Kindly.','It reads in stones. Of course it reads in stones.','The height rod comes down on your head with a clonk. You’re exactly as tall as you were.'],
  clerkO:['Take a ticket and wait for your name. Or your number. Or a vague wave.','Clinic runs till half five. Appointments run late. That’s not a contradiction, that’s medicine.','Your letter says Tuesday. It’s Thursday. Sit down, I’ll squeeze you in.','Results? Different window. There isn’t a different window. Wait here.'],
  outpShut:['Outpatients shuts at half five. The chairs stay. The chairs always stay.','Clinic’s done for the day. Come back tomorrow with your letter.'],
  volunteer:['Tea? Biscuit? A little jelly? It’s raspberry. Probably.','Forty years of tea trolleys. I’ve outlasted six matrons.','Milk and two? I can tell. You look like a milk and two.','No, it’s not free, love. Neither am I.'],
  dayroom:['The jigsaw is a picture of the harbour. It’s missing the harbour.','Day room TV gets one channel. It’s the weather. Always the weather.','I come in here to get away from the beeping. Now I miss the beeping.'],
  rota:['The rota: everyone is on nights, forever. Someone has drawn a skull.','A note on the rota: “Swaps must be agreed with Sister. Sister does not agree.”','Bank holiday cover, in red: “Good luck”.'],
  whiteboard:['Bed numbers, names, a column headed “Chips?” and every box says no.','Bay B: 6 in, 0 out. Side room 2: “DO NOT DISTURB (tired)”.','Someone has written “Who took my sandwich” and someone else has written “Doctor”.'],
  vend:['The machine takes your coin, thinks about it, and gives it back with a clunk of disapproval.','Out of everything but the orange drink nobody likes.'],
  scrub:['You scrub up to the elbows for a full three minutes. Your hands have never been this clean. You touch your face.','Knee taps. You press one with your knee and soak your trousers.','The brushes are stiff. The soap is pink. The routine is sacred.'],
  sling:['“Hold still,” says nobody, because nobody is here. It’s a sling. You put it back.'],
  toys:['A one-eyed bear, a fire engine with no wheels and a jigsaw of a lighthouse. The good toys.','You find a toy stethoscope. It works about as well as the real ones, says a nurse in passing.'],
  locker:['Inside: slippers, a hairbrush, three paperbacks and a stash of hospital jelly.','A get-well card: “Sorry about the harbour wall. Love, everyone who watched.”'],
  bassinet:['The baby looks at you with the deep suspicion of the very new.','A tiny hand grips nothing in particular, very firmly.','The baby is asleep. Keep it that way.'],
  crash:['A red trolley with a defibrillator on top. Drawers labelled in a hurry.','The defibrillator has a sticker: “DON’T”.'],
  floor:['A wet floor sign, as permanent as the floor.'],
};

// ---------------------------------------------------------------- rooms in bands, desks, beds (shared by the buildings below)
// a band of rooms side by side along a corridor: list of [type, width (null: the rest), q]. q: {opt (dropped, last first,
// when the band is too narrow), many (cut the piece into rooms about this wide), min}. Returns [{type,r,q,n}] left to right.
CIV.band=(c,rect,list,minRest=3)=>{ let L=list.slice(); const W=rect[2]-rect[0],fixed=l=>l.reduce((s,e)=>s+(e[1]||0),0);
  while(W-fixed(L)<minRest*max(1,L.filter(e=>!e[1]).length)){ let k=-1; for(let i=L.length-1;i>=0;i--) if(L[i][2]&&L[i][2].opt){ k=i; break; } if(k<0) break; L.splice(k,1); }
  const xs=CIV.split(c,rect[0],rect[2],L.map(e=>e[1])),out=[];
  L.forEach((e,i)=>{ const q=e[2]||{},a=xs[i],b=xs[i+1],cuts=q.many?VL.cuts(c,a,b,q.many,'x',q.min||3.0):[a,b];
    for(let j=0;j<cuts.length-1;j++) out.push({type:e[0],r:[cuts[j],rect[1],cuts[j+1],rect[3]],q,n:j}); });
  return out; };
// make the rooms of a band and join them to the hall: q.open (no wall), q.hatch (left to the furnisher), q.door false (a bare
// doorway), q.at 'lo'|'hi' (the door near the low or high x end), q.dw (door width). RT: type → room options.
CIV.rooms=(c,band,hall,RT)=>{ for(const p of band){ const q=p.q,ro=typeof RT[p.type]==='function'?RT[p.type](c,p):RT[p.type]||{}; p.id=CIV.rm(c,p.r,ro);
    if(q.open) c.open(p.id,hall,{pass:q.pass??1.1}); else if(!q.hatch&&!q.inner){ const at=q.at==='lo'?p.r[0]+.8:q.at==='hi'?p.r[2]-.8:undefined; c.link(p.id,hall,{door:q.door??true,w:q.dw??.95,at}); } }
  return band; };
// a desk against a wall with its chair in front (the sitter faces the wall). o: desk options, chair: the chair's kind
CIV.desk=(c,id,sides,o={},ts=[.3,.7,.5,.15,.85])=>{ for(const s of [].concat(sides)) for(const t of ts){ const desk=c.fit('desk',id,s,t,{w:1.3,d:.65,pc:1,keep:false,...o}); if(!desk) continue;
    const d=desk.o.d??.65,[x,z]=c.at(desk,0,d/2+.42),chair=c.tryPut(o.chair||'officechair',x,z,desk.yaw+PI,{into:desk,col:o.chairCol}); if(chair) return {desk,chair}; c.drop(desk); } return null; };
// walls of a room, inside walls first, longest first
CIV.sides=(c,id)=>['back','front','left','right'].sort((a,b)=>(CIV.outer(c,id,a)-CIV.outer(c,id,b))||(CIV.span(c,id,b)-CIV.span(c,id,a)));
// beds in a row along the wall that takes the most (heads to the wall)
CIV.bedRow=(c,id,o={})=>{ const kind=o.kind||'hbed'; let best=null;
  for(const s of o.sides||CIV.sides(c,id)){ const L=CIV.row(c,kind,id,s,{gap:o.gap??1.35,pad:o.pad??.3,max:o.max??8},o.bo||{}); if(L.length&&(!best||L.length>best.n)) best={n:L.length,specs:L.map(b=>[b.x,b.z,b.yaw,b.o])}; for(const b of L) c.drop(b); }
  return best?best.specs.map(([x,z,y,q])=>c.put(kind,x,z,y,q)):[]; };
// curtains on ceiling tracks between neighbouring beds (bunched at the wall unless o.shut(i) says drawn)
CIV.drapes=(c,beds,o={})=>{ const out=[]; for(let i=0;i+1<beds.length;i++){ const a=beds[i],b=beds[i+1]; if(abs(angN(a.yaw-b.yaw))>.1||hypot(a.x-b.x,a.z-b.z)>3.4) continue;
    out.push(c.put('civ_drape',(a.x+b.x)/2,(a.z+b.z)/2,a.yaw-PI/2,{w:o.len??2.05,open:!(o.shut&&o.shut(i)),col:o.col})); } return out; };
// what goes round a hospital bed: the services rail and maybe a monitor on the wall over it, a locker at the head, a drip
// stand, a chair for visitors (o.cot: a newborn's cot instead of the drip; o.mon: a monitor over every bed)
CIV.dressBeds=(c,beds,o={})=>{ for(const b of beds){ CIV.above(c,b,'civ_bedhead',1.2,{w:1.0}); if(o.mon||c.chance(o.monP??.3)) CIV.above(c,b,'civ_monitor',1.55,{},.3); }
  for(const b of beds){ const w=b.o.w??b.F.w,d=b.o.d??b.F.d; b.civ={};
    b.civ.locker=c.tryPut('civ_locker',...c.at(b,-(w/2+.3),-d/2+.3),b.yaw,{grapes:c.chance(.3)});
    if(o.cot) b.civ.cot=c.tryPut('civ_bassinet',...c.at(b,w/2+.36,-.3),b.yaw,{baby:c.chance(.85)});
    else if(c.chance(o.drip??.4)) b.civ.iv=c.tryPut('ivstand',...c.at(b,w/2+.3,-d/2+.42),0);
    if(o.chair!==false) b.civ.chair=c.tryPut('chair',...c.at(b,w/2+.4,o.cot?.5:.25),b.yaw-PI/2,{col:0xb9c0c2,seat:o.seat||0x2f6f73}); } };
// patients in the beds (asleep late at night), visitors in the chairs in the afternoon and evening
CIV.inBeds=(c,beds,o={})=>{ const night=CIV.asleep(c),out=[]; let n=0;
  for(const b of beds){ if(CIV.left(c)<3) break; if(!c.chance(o.full??.8)) continue; n++;
    const p=c.sit(b,0,{role:o.role||'Patient',look:CIV.who(c,(o.salt||20)+n,{...(o.U||CIV.U.gown),old:c.chance(o.old??.35)}),lines:night?CIV.SAY.asleep:o.lines||CIV.SAY.ward}); if(!p) continue; out.push(b);
    if(!night&&o.visit&&b.civ&&b.civ.chair&&c.chance(o.visit)) c.sit(b.civ.chair,0,{role:o.vrole||'Visitor',look:CIV.who(c,(o.salt||20)+60+n,o.vU||{}),lines:o.vlines||CIV.SAY.visitor}); }
  return out; };
// things to press E at round the beds: a chart at the foot of one, the call button of another, grapes on a locker
CIV.bedUses=(c,beds,occ=[])=>{ const B=occ.length?occ:beds; if(!B.length) return; const b=B[floor(c.rng()*B.length)],d=b.o.d??b.F.d,[x,z]=c.at(b,0,d/2+.42); VL.look(c,x,z,'Read the chart',CIV.SAY.chart,{it:b,r:1.1});
  const b2=B[(B.indexOf(b)+1)%B.length]; if(b2!==b){ const [x2,z2]=c.at(b2,0,d/2+.42); VL.look(c,x2,z2,'Press the call button',CIV.SAY.call,{it:b2,r:1.1,sfx:'ping'}); }
  const L=beds.map(q=>q.civ&&q.civ.locker).filter(Boolean),G=L.find(l=>l.o.grapes);
  if(G) CIV.on(c,G,'Take a grape',{r:1.1,act(){ sfx.click(); const h=VL.freeHeal(1); if(h) UI.toast(`+${h} health`); UI.say('',pick(CIV.SAY.grapes,R),3200); }}); else if(L.length) CIV.lookAt(c,L[0],'Look in the locker',CIV.SAY.locker,{r:1.1}); };
CIV.asleep=c=>c.hour<6.5||c.hour>=22.5;
CIV.daytime=c=>c.hour>=8&&c.hour<20;
// somebody on their feet somewhere in a room (an area inside it if given), facing somewhere sensible
CIV.up=(c,id,o,area)=>CIV.left(c)>0?CIV.spot(c,id,{pose:'stand',...o},area):null;
// somebody walking up and down a room
CIV.walk=(c,id,o)=>{ if(CIV.left(c)<1) return null; const r=c.R(id),p=VL.spot(c,id); return p?c.npc({pose:'wander',spd:.8,area:[r.x0+.5,r.z0+.5,r.x1-.5,r.z1-.5],...o,x:p[0],z:p[1]}):null; };

// ================================================================ St. Elmo Clinic: the island's hospital
// Ground floor, Emergency: a waiting hall off the street with rows of chairs facing the reception window, the reception
// office and the pharmacy behind their hatches, triage cubicles with curtains, resus, the plaster room and a WC; the lift
// or stairs in an alcove. Upper floors round a corridor: Outpatients (consulting rooms, physio, X-ray, a waiting area),
// Surgery (theatres, scrub room, recovery, day-surgery beds, staff room and changing room), the wards (bays of beds,
// side rooms, the nurses' station, a day room), Maternity (delivery rooms, the nursery behind a viewing window).
CIV.CL={};
CIV.U.physio={top:0xf2efe6,bot:0x27344d,shoe:0xf4f4f0,wear:P=>['trouser',P(['hairS','bun','hairL'])]};
CIV.U.mum={top:0xe8b4b8,bot:0xe8b4b8,shoe:0xe9e2d4,wear:P=>['trouser','sleeve',P(['hairL','bun'])]};
CIV.U.techn={top:0x9fc9b5,bot:0x3f5568,shoe:0x1b1817,wear:P=>['trouser',P(['hairS','bun'])]};
CIV.U.cleaner={top:0xe6e2d8,bot:0x2e3440,shoe:0x1b1817,acc:0x2f6f73,wear:['trouser','waist','sleeve','bun']};   // a teal tabard over a pale top
CIV.SAY.recov=['Is it over? Did they find my watch?','I feel like a cloud. A cloud with stitches.','I dreamt I was a lighthouse. I’m not, am I?','Can I have toast? They said I could have toast.'];
CIV.SAY.daycase=['Nil by mouth since midnight. I could eat a gull.','I’m third on the list. They said that at nine. I’m still third.','It’s only a small op. Everyone keeps saying small. I’d like it to be smaller.','They drew an arrow on my knee in marker pen. Comforting, in a way.'];
CIV.SAY.labour=['Breathe? I AM breathing. I’ve been breathing for nine hours!','Is it nearly — no. Don’t tell me. Tell me.','If he says “nearly there” again I’m naming the baby after the midwife.'];
CIV.SAY.cleanerT=['Theatre’s got to be spotless between cases. Spotless. I could eat off this floor. I wouldn’t.','Every corner. Twice. Then the bits that aren’t corners.'];
CIV.SAY.staffroom=['Five minutes off my feet. I’ve been on them since Tuesday.','Someone ate my yoghurt. I labelled it. I labelled it “POISON”.','If my pager goes, tell it I died heroically.','Staff room rule: you finish the milk, you buy the milk. Nobody buys the milk.'];
CIV.SAY.changing=['Lockers, scrubs, clogs. Clogs are the only shoes that understand theatre.','Someone’s taken my clogs again. I’ve written my name in them. Inside. In blood. Not my blood.'];

// the rooms of a floor (names, floors, walls, lights), by type
CIV.CL.RT={
  ward:c=>({name:'ward bay',floor:'ward',wall:'clinic',light:{kind:'panel',col:CIV.asleep(c)?'warm':'neutral',k:CIV.asleep(c)?.5:1.3}}),
  side:c=>({name:'side room',floor:'ward',wall:'mint',light:{kind:'panel',col:CIV.asleep(c)?'warm':'neutral',k:CIV.asleep(c)?.45:1.2}}),
  station:{name:'nurses’ station',floor:'lino',wall:'mint',light:{kind:'panel',col:'neutral',k:1.35}},
  day:{name:'day room',floor:'carpet',wall:'butter',light:{kind:'pendant',col:'warm',k:1.2,shade:0xd9c3a0}},
  linen:{name:'linen store',floor:'lino',wall:'clinic',light:{kind:'tube',col:'cool',k:1.2}},
  wc:{name:'WC',floor:'tile',wall:'white',light:{kind:'panel',col:'cool',k:1.3}},
  consult:c=>({name:'consulting room',floor:'lino',wall:c.pick(['clinic','mint','sky']),light:{kind:'panel',col:'neutral',k:CIV.outpOpen(c)?1.35:.45}}),
  physio:c=>({name:'physiotherapy',floor:'rubber',wall:'sky',light:{kind:'panel',col:'neutral',k:CIV.outpOpen(c)?1.4:.45}}),
  xray:c=>({name:'X-ray',floor:'lino',wall:'slate',light:{kind:'spot',col:'cool',k:CIV.outpOpen(c)?1.2:.4}}),
  wait:c=>({name:'outpatients waiting',floor:'lino',wall:'clinic',light:{kind:'panel',col:'neutral',k:CIV.outpOpen(c)?1.4:.6}}),
  store:{name:'store',floor:'lino',wall:'clinic',light:{kind:'tube',col:'cool',k:1.1}},
  theatre:c=>({name:'operating theatre',floor:{c:0x6f9a92,m:'FLOOR',p:0},wall:0xd8e6e2,light:{kind:'panel',col:'cold',k:CIV.opOn(c)?1.5:.5}}),
  scrub:{name:'scrub room',floor:{c:0x6f9a92,m:'FLOOR',p:0},wall:0xd8e6e2,light:{kind:'panel',col:'cold',k:1.3}},
  recovery:c=>({name:'recovery',floor:'ward',wall:'mint',light:{kind:'panel',col:'neutral',k:CIV.asleep(c)?.6:1.3}}),
  daycase:c=>({name:'day surgery',floor:'ward',wall:'clinic',light:{kind:'panel',col:'neutral',k:CIV.asleep(c)?.45:1.3}}),
  staff:{name:'staff room',floor:'carpet',wall:'butter',light:{kind:'pendant',col:'warm',k:1.2,shade:0xc9b79a}},
  changing:{name:'changing room',floor:'tile',wall:'clinic',light:{kind:'tube',col:'cool',k:1.2}},
  delivery:c=>({name:'delivery room',floor:'ward',wall:'rose',light:{kind:'panel',col:'warm',k:1.15}}),
  nursery:{name:'nursery',floor:'ward',wall:'sky',light:{kind:'panel',col:'warm',k:1.1}},
  mat:c=>({name:'maternity bay',floor:'ward',wall:'rose',light:{kind:'panel',col:CIV.asleep(c)?'warm':'neutral',k:CIV.asleep(c)?.45:1.25}}),
};
CIV.outpOpen=c=>c.hour>=8.5&&c.hour<17.5;
CIV.opOn=c=>c.hour>=8&&c.hour<18;

// ---- ground floor rooms
// triage cubicles: trolley beds with curtains between them, one bay drawn; the triage nurse's desk, a whiteboard
CIV.CL.triage=(c,id)=>{ const beds=CIV.bedRow(c,id,{gap:1.4});
  for(const b of beds){ CIV.above(c,b,'civ_bedhead',1.2,{w:1.0}); CIV.above(c,b,'civ_monitor',1.55,{},.3); }
  const dr=beds.length>1?1+floor(c.rng()*(beds.length-1)):-1;
  CIV.drapes(c,beds,{shut:i=>i===dr||i===dr-1});
  if(dr>=0){ const B=beds[dr],d=B.o.d??B.F.d,[fx,fz]=c.at(B,0,d/2+.3); c.put('civ_drape',fx,fz,B.yaw,{w:2.3}); const [ux,uz]=c.at(B,0,d/2+.85); if(c.canStand(ux,uz,.25)) VL.look(c,ux,uz,'Peek behind the curtain',CIV.SAY.curtain,{r:1.1}); }
  for(const b of beds){ const w=b.o.w??b.F.w,d=b.o.d??b.F.d; if(c.chance(.5)) c.tryPut('ivstand',...c.at(b,w/2+.3,-d/2+.42),0); b.civ={}; }
  const dk=CIV.desk(c,id,CIV.sides(c,id),{w:1.2,d:.6}); const wb=CIV.hangRead(c,'board',id,CIV.sides(c,id),1.1,{w:1.6,h:.9,kind:'white'},'Read the whiteboard',CIV.SAY.whiteboard);
  CIV.wall(c,'trolley',id,CIV.sides(c,id),{kind:'meds'});
  const free=beds.filter((b,i)=>i!==dr); CIV.inBeds(c,free,{full:.55+.3*c.busy,lines:CIV.SAY.waitP,salt:30});
  if(dk) c.sit(dk.chair,0,{role:'Triage nurse',look:CIV.who(c,2,CIV.U.nurse),lines:CIV.SAY.triageNurse,pose:'sit'});
  CIV.up(c,id,{role:'Doctor',look:CIV.who(c,3,CIV.U.doctor),lines:CIV.SAY.doctor});
  if(c.busy>.5) CIV.up(c,id,{role:'Nurse',look:CIV.who(c,4,CIV.U.hca),lines:CIV.SAY.nurse});
  return beds; };
// resus: two beds far apart under monitors, the red crash trolley, drips; quiet until it isn't
CIV.CL.resus=(c,id)=>{ const beds=CIV.bedRow(c,id,{gap:1.9,max:2});
  for(const b of beds){ const w=b.o.w??b.F.w,d=b.o.d??b.F.d; CIV.above(c,b,'civ_bedhead',1.2,{w:1.0}); CIV.above(c,b,'civ_monitor',1.55,{},.32); c.tryPut('ivstand',...c.at(b,w/2+.32,-d/2+.42),0); }
  const cr=CIV.wall(c,'civ_crash',id,CIV.sides(c,id)); if(cr) CIV.lookAt(c,cr,'Look at the crash trolley',CIV.SAY.crash,{r:1.1});
  CIV.wall(c,'civ_anaes',id,CIV.sides(c,id)); CIV.wall(c,'cabinet',id,CIV.sides(c,id),{goods:'jars'});
  if(beds.length&&c.chance(.6)) c.sit(beds[0],0,{role:'Patient',look:CIV.who(c,40,{...CIV.U.gown,old:true}),lines:CIV.SAY.asleep});
  CIV.up(c,id,{role:'Resus nurse',look:CIV.who(c,41,CIV.U.scrubs),lines:CIV.SAY.resus});
  if(c.chance(.6)) CIV.up(c,id,{role:'Registrar',look:CIV.who(c,42,CIV.U.scrubs),lines:CIV.SAY.doctor}); };
// the plaster room: a couch, rolls of plaster on shelves, a sink, a patient waiting to be set in plaster
CIV.CL.plaster=(c,id)=>{ const S=CIV.sides(c,id),ex=CIV.wall(c,'exam',id,S); const sh=CIV.wall(c,'shelf',id,S,{w:1.2,d:.45,h:1.8,goods:'folded',col:FM.white});
  if(sh) CIV.lookAt(c,sh,'Look at the plaster rolls',['Rolls of plaster of Paris, bandages, slings in three sizes and a box marked “GOOD SCISSORS — NOT FOR PAPER”.','Pink, blue, green or white. The pink has been very popular this year.'],{r:1.1});
  const bs=CIV.wall(c,'basin',id,S); if(bs) VL.above(c,bs,'mirror',1.15,{w:.45,h:.55}); CIV.wall(c,'trolley',id,S,{kind:'meds'});
  const ch=CIV.wall(c,'chair',id,S,{col:0xb9c0c2,seat:0x2f6f73}); if(ch) CIV.sitAs(c,ch,0,{role:'Patient',look:CIV.who(c,45,{}),lines:CIV.SAY.cast},CIV.arm);
  CIV.up(c,id,{role:'Plaster technician',look:CIV.who(c,46,CIV.U.techn),lines:CIV.SAY.plaster,pose:'work'});
  CIV.hangRead(c,'civ_poster',id,S,1.3,{kind:'body',w:.55,h:.75},'Read the poster',['“Your Skeleton: 206 Bones and Counting”. Somebody has added a 207th in biro.','“RICE: Rest, Ice, Compression, Elevation.” Someone has added “and Chips”.']); };
CIV.CL.wc=(c,id)=>{ CIV.wc(c,id); };
// a counter office behind a hatch onto the hall: reception or the pharmacy
CIV.CL.hatchRoom=(c,id,hall,o)=>{ const ct=CIV.hatch(c,id,hall,{h:1.08,d:.62,col:o.col||0xdfe8e6,top:FM.lgrey,stuff:true,y0:2.18,sign:o.sign,speak:true,glass:true});
  if(!ct) c.link(id,hall,{door:false,w:1.1});
  return ct; };

// ---- the ground floor
CIV.CL.emerg=c=>{ const {x0,x1,z0,z1}=c,k=c.core,D=c.D; let zc=max(z0+.42*D,(k?k.z1:z0)+.3); zc=min(zc,z1-6.2);
  const S=k?CIV.rm(c,[k.x0,z0,x1,zc],{name:k.lift?'lift lobby':'stairs',floor:'lino',wall:'clinic',light:{kind:'panel',col:'neutral',k:1.3}}):null;
  const hall=CIV.rm(c,[x0,zc,x1,z1],{name:'waiting hall',floor:'lino',wall:'clinic',light:{kind:'panel',col:'neutral',k:1.45}}); if(S!==null) c.open(S,hall);
  const bx1=k?k.x0:x1,BW=bx1-x0;
  const list=BW>=20?[['triage',null],['resus',4.2],['recep',3.2],['plaster',3.4],['wc',1.9],['pharm',3.2]]:BW>=14?[['triage',null],['recep',3.0],['plaster',3.2],['wc',1.9],['pharm',3.0]]:[['triage',null],['recep',3.0],['wc',1.9],['pharm',2.8]];
  const band=CIV.band(c,[x0,z0,bx1,zc],list),RM={}; for(const p of band){ p.id=CIV.rm(c,p.r,{
      triage:{name:'triage',floor:'ward',wall:'clinic',light:{kind:'panel',col:'neutral',k:1.45}},resus:{name:'resus',floor:'ward',wall:'mint',light:{kind:'panel',col:'cold',k:1.55}},
      recep:{name:'reception office',floor:'lino',wall:'sky',light:{kind:'panel',col:'neutral',k:1.3}},plaster:{name:'plaster room',floor:'lino',wall:'mint',light:{kind:'panel',col:'neutral',k:1.35}},
      wc:CIV.CL.RT.wc,pharm:{name:'pharmacy',floor:'lino',wall:'white',light:{kind:'panel',col:'cool',k:1.4}}}[p.type]); RM[p.type]=p; }
  const lk=(p,side,w=1.25,door=true)=>{ if(!p) return; c.link(p.id,hall,{door,w,at:side==='lo'?p.r[0]+w/2+.35:p.r[2]-w/2-.35}); };
  // doors: the cubicles' double doors near the reception, resus beside them, the others at their far ends
  lk(RM.triage,'hi',1.4); lk(RM.resus,'lo',1.4); if(RM.resus) c.link(RM.resus.id,RM.triage.id,{w:1.2}); lk(RM.plaster,'hi',.95); lk(RM.wc,'lo',.9);
  const rc=RM.recep?CIV.CL.hatchRoom(c,RM.recep.id,hall,{sign:0x2f5d8a}):null,ph=RM.pharm?CIV.CL.hatchRoom(c,RM.pharm.id,hall,{sign:0x3f8a5a,col:0xe4efe6}):null;
  // staff doors into the offices from the rooms beside them
  if(RM.recep){ const nb=band[band.indexOf(RM.recep)-1]||band[band.indexOf(RM.recep)+1]; if(nb) c.link(RM.recep.id,nb.id,{w:.9,door:true}); }
  if(RM.pharm){ if(S!==null&&CIV.edge(c,RM.pharm.id,S)) c.link(RM.pharm.id,S,{w:.9,door:true,at:max(z0+2.6,zc-2.4)}); else { const nb=band[band.indexOf(RM.pharm)-1]; if(nb) c.link(RM.pharm.id,nb.id,{w:.9,door:true}); } }
  // the hall: keep the ways in from the street doors free, rows of chairs facing the reception window
  const holds=[]; for(const d of c.doors) holds.push(CIV.hold(c,d.lx,(zc+2.3+z1)/2,.85,(z1-zc-2.3)/2));
  if(k) holds.push(CIV.hold(c,(k.x0+x1)/2,zc+1.6,(x1-k.x0)/2+.2,1.3));
  // blocks of rows with aisles between them (the aisles and the bands behind and in front of the rows stay free, so every row
  // can be reached without the slow keep check)
  const rows=[],fx=rc?rc.x:(x0+x1)/2; for(let j=0;j<4;j++){ const z=zc+2.75+j*1.3; if(z>z1-2.6) break; for(let x=x0+1.55;x<x1-1.3;x+=3.15){ const it=c.tryPut('waiting',x,z,PI,{n:4,col:0x2f6f73}); if(it) rows.push(it); } }
  rows.sort((a,b)=>abs(a.x-fx)+abs(a.z-zc)*.5-abs(b.x-fx)-abs(b.z-zc)*.5);
  for(const h of holds) c.drop(h);
  // along the walls: the vending machine and the water cooler, the screen with the waiting time, leaflets, posters, toys
  const vm=VL.wall(c,'vending',hall,['back','left','right'],{col:0xb8322a,keep:false},[.1,.9,.05,.95,.5,.3,.7])||(S!==null?VL.wall(c,'vending',S,['left','right'],{col:0xb8322a,keep:false},[.7,.5,.85]):null);
  if(vm){ const [x,z]=VL.front(c,vm,.45); c.use(x,z,{label:'Use the vending machine',it:vm,r:1.15,menu:VL.menu('Vending machine','Exact change only. It has never once had change.',[VL.food('Orange fizz',2,5,'It fizzes, then it doesn’t.'),VL.food('Crisps',2,4,'Cheese and onion. The onion has the upper hand.'),VL.food('Chocolate bar',3,8,'Slightly melted from the machine’s own warmth.'),VL.info('B4','Empty since the spring')])}); }
  const wc_=VL.wall(c,'watercooler',hall,['back','left','right'],{keep:false},[.15,.85,.3,.7]); if(wc_) CIV.on(c,wc_,'Have a cup of water',{r:1.1,act(){ sfx.click(); const h=VL.freeHeal(2); if(h) UI.toast(`+${h} health`); UI.say('',pick(['A paper cone of cold water. You can’t put it down, so you drink it.','The cooler glugs like it’s been waiting all day to do that.','Lukewarm. The cooler stopped cooling in 2009.'],R),3000); }});
  const tv=CIV.hangRead(c,'screenwall',hall,['back','left','right'],1.7,{w:1.4,h:.75,text:1,tint:[.55,.85,1],ts:[.45,.55,.35,.65,.25,.75]},'Read the waiting-time board',CIV.SAY.board);
  CIV.hangRead(c,'civ_leaflets',hall,['back','left','right'],1.0,{ts:[.2,.8,.35,.65]},'Read the leaflets',CIV.SAY.leaflets);
  for(const kind of ['hands','body','safety']) CIV.hangRead(c,'civ_poster',hall,['back','left','right'],1.35,{kind,w:.55,h:.75,ts:[.12,.88,.3,.7,.42,.58]});
  CIV.gel(c,hall,'back',RM.triage?clamp(VL.tOf(c,hall,'back',RM.triage.r[2]-2.1,zc),.03,.97):.3);
  const ty=VL.corners(c,'civ_toys',hall,{keep:false},['fl','fr','bl','br']); if(ty){ CIV.lookAt(c,ty,'Look in the toy box',CIV.SAY.toys,{r:1.1});
    const [kx,kz]=c.at(ty,.2,1.05),rg_=c.tryPut('rug',kx,kz,ty.yaw,{w:2.2,d:1.4,col:0x4f8f7a,p:2}); for(const dx of [-.55,.55]){ const [sx,sz]=c.at(ty,.2+dx,1.1); c.tryPut('stool',sx,sz,0,{h:.32,col:[0xd9a62e,0xc2452a][dx>0?1:0]}); } }
  const tvw=CIV.hangRead(c,'tvwall',hall,['left','right'],1.45,{w:1.2,ts:[.75,.5,.25]},'Watch the television',['A cookery programme. The chef is chopping an onion very quickly. Everyone winces.','The local news: a gull has stolen a whole pie from the harbour café. Footage follows.','Daytime quiz show. Nobody in the room knows the capital of anywhere.']);
  CIV.bigPlant(c,hall,['fr','fl'],{keep:false}); for(const t of [.5,.4,.6,.3,.7]) if(c.hang('clock',hall,'back',t,min(2.3,c.H-.7))) break;
  // the lift alcove: the floor guide, a parked wheelchair, a porter
  let wch=null; if(S!==null){ CIV.guide(c,S,{tail:'A&E is this floor. Please don’t take the lift to faint on another one.'}); wch=VL.wall(c,'civ_wheelchair',S,['left','right','front'],{keep:false},[.6,.4,.75]); }
  // people: the receptionist and the pharmacist at their windows, patients in the rows (some nursing an arm), a child and a
  // parent, an old regular; nurses and a porter about; at night a guard and a cleaner
  const open=true,night=c.hour<6.5||c.hour>=22;
  const menu=()=>{ const M=shopMenu('clinic')(); M.items=[...M.items,VL.info('Waiting time',night?'About an hour. It’s the fish-hook hour.':'About four hours. Less if you faint.')]; return M; },RO={role:'Receptionist',verb:'Check in with',look:CIV.who(c,1,CIV.U.clerk),menu,pose:'work'};
  if(!rc){ const x=RM.recep?(RM.recep.r[0]+RM.recep.r[2])/2:(x0+x1)/2,dk=c.tryPut('reception',x,zc+1.45,0,{w:2.2,band:0x2f5d8a})||c.tryPut('reception',x+1,zc+1.45,0,{w:2.2,band:0x2f5d8a}); if(!(dk&&CIV.behind(c,dk,RO))) CIV.up(c,hall,{...RO,pose:'stand'},[x0+1,zc+.8,x1-1,zc+2.2]); }
  if(rc){ CIV.behind(c,rc,RO);
    const [bx,bz]=VL.front(c,rc,.45); VL.look(c,bx+.6,bz,'Ring the bell',['Ding. “Yes, I can see you,” says the receptionist, without looking up.','Ding. “It doesn’t make it faster,” says a voice. “It makes it louder.”','Ding. Somebody in the rows tuts.'],{sfx:'ping',r:1.1}); }
  if(RM.recep){ const rid=RM.recep.id,dk=CIV.desk(c,rid,['back','left','right'],{w:1.2,d:.6}); for(let i=0;i<2;i++) CIV.wall(c,'filing',rid,['left','right','back']); CIV.wall(c,'copier',rid,['back','left','right']);
    CIV.wall(c,'shelf',rid,['left','right'],{w:1.2,d:.4,h:1.9,goods:'books',col:FM.white},[.3,.5,.2,.7]); CIV.hangRead(c,'noticeboard',rid,['left','right','back'],1.15,{w:1.0},'Read the noticeboard',['A rota, a lost-property list (one false tooth, one prosthetic hope) and a postcard from a doctor who left.','“Please do not tell patients the waiting time is ‘a while’. Say ‘approximately a while’.”']); CIV.wall(c,'coatrack',rid,['left','right']);
    if(dk&&c.busy>.45) c.sit(dk.chair,0,{role:'Clerk',look:CIV.who(c,5,CIV.U.clerk),lines:['I file things. That’s it. That’s the joke.','We’ve gone paperless. This is the paper from going paperless.','Your notes are in the system. The system is in that cabinet.','Hold, please. I’m on hold with the mainland.'],pose:'sit'}); }
  if(RM.pharm){ const pid=RM.pharm.id,S2=['back','left','right']; CIV.row(c,'shelf',pid,'back',{gap:.05,max:3},{w:1.0,d:.4,h:1.95,goods:'jars',col:FM.white}); for(const s of ['left','right']) CIV.row(c,'shelf',pid,s,{gap:.05,max:2,from:.0,to:.75},{w:1.0,d:.4,h:1.95,goods:'bottles',col:FM.white});
    if(ph&&(night?c.chance(.6):true)) CIV.behind(c,ph,{role:'Pharmacist',verb:'Buy from',look:CIV.who(c,6,CIV.U.pharm),pose:'work',menu:VL.menu('Pharmacy','“Two with food. Food means food.”',[VL.food('Plasters',3,8,'A box of plasters, mostly the shapes nobody needs.'),VL.food('Antiseptic cream',5,12,'It stings. That means it’s working, apparently.'),VL.food('Painkillers',10,30,'Take two. Not ten. Two.'),VL.food('Energy tablets',6,0,'Glucose and something cheerful. You feel quicker.',{spice:30,d:'Faster sprinting for a while'}),VL.info('Anything stronger','Doctor’s note, please')])});
    else if(ph) VL.lookAt(c,ph,'Read the hatch',CIV.SAY.pharmShut);
    // the technician works at the hatch beside the pharmacist (near enough to talk to over it), else wherever there is floor
    if(c.chance(.6)){ const TO={role:'Pharmacy technician',look:CIV.who(c,7,CIV.U.techn),lines:['I count pills all day. I dream in twenty-eights.','The fridge is for insulin. The other fridge is for my lunch. Never confuse the fridges.','Labels, labels, labels. Every box gets a name and a warning.','Take one three times a day. Not three once a day. People get creative.'],pose:'work'},hw=ph?(ph.o.w??ph.F.w??1.6)/2:0;
      if(CIV.left(c)>0) (ph&&hw>.6&&(CIV.behind(c,ph,{...TO,dx:hw-.35},.5)||CIV.behind(c,ph,{...TO,dx:.35-hw},.5)))||CIV.up(c,pid,TO); } }
  const hallN=round(3+7*c.busy); CIV.res=hallN;
  if(RM.triage) CIV.CL.triage(c,RM.triage.id); if(RM.resus) CIV.CL.resus(c,RM.resus.id); if(RM.plaster) CIV.CL.plaster(c,RM.plaster.id); if(RM.wc) CIV.CL.wc(c,RM.wc.id);
  CIV.res=0;
  // people in the rows, nearest the window first
  const seats=[]; for(const it of rows) for(let i=0;i<it.seats.length;i++) seats.push([it,i]);
  let n=0; const want=min(CIV.left(c)-4,hallN+2);
  for(const [it,i] of seats){ if(n>=want) break; if(c.rng()>.4) continue; n++; const kind=n%7;
    if(kind===1) CIV.sitAs(c,it,i,{role:'Patient',look:CIV.who(c,100+n,{}),lines:CIV.SAY.arm},CIV.arm);
    else if(kind===3&&!night&&i+1<it.seats.length&&!(it.taken&&it.taken.has(i+1))){ c.sit(it,i,{role:'Parent',look:CIV.who(c,100+n,{}),lines:CIV.SAY.parent}); c.sit(it,i+1,{role:'Child',look:CIV.who(c,150+n,{kid:true}),lines:CIV.SAY.kid}); n++; }
    else if(kind===5) CIV.sitAs(c,it,i,{role:'Old regular',look:CIV.who(c,100+n,{old:true}),lines:CIV.SAY.old},CIV.hands);
    else if(kind===6) CIV.sitAs(c,it,i,{role:'Patient',look:CIV.who(c,100+n,{}),lines:CIV.SAY.waitP},CIV.slump);
    else c.sit(it,i,{role:'Patient',look:CIV.who(c,100+n,{}),lines:CIV.SAY.waitP}); }
  VL.seats(c,rows,.5);
  CIV.at2(c,RM.triage?RM.triage.r[2]-1.2:x0+3,zc+1.5,{role:'Nurse',look:CIV.who(c,8,CIV.U.nurse),lines:['Mr… Ellis? Anyone? Mr Ellis? He was here a minute ago.',...CIV.SAY.nurse],face:{x:fx,z:zc+4}});
  const po={role:'Porter',look:CIV.who(c,9,CIV.U.porter),lines:CIV.SAY.porter}; let pp=null; if(wch){ const [px,pz]=c.at(wch,0,-.78); if(c.canStand(px,pz,.25)) pp=c.npc({...po,x:px,z:pz,yaw:wch.yaw}); }
  if(!pp&&S!==null) CIV.up(c,S,po);
  if(night){ CIV.at2(c,c.doors.length?c.doors[0].lx+1.4:x0+2,z1-1.4,{role:'Security guard',look:CIV.who(c,10,CIV.U.guard),lines:CIV.SAY.guard,yaw:PI});
    const cl=CIV.up(c,hall,{role:'Cleaner',look:CIV.who(c,11,CIV.U.cleaner),lines:CIV.SAY.cleaner,pose:'work'}); if(cl){ const p=CIV.near(c,cl.x+.8,cl.z); if(p) c.tryPut('trolley',p[0],p[1],c.rr(-PI,PI),{kind:'clean'}); } }
  else if(c.busy>.6) CIV.walk(c,hall,{role:'Nurse',look:CIV.who(c,12,CIV.U.hca),lines:CIV.SAY.nurse,area:[x0+1,zc+1.6,x1-1,zc+2.4]});
};

// ---- upper floor rooms (each (c, room, floor plan P, band piece p))
CIV.CL.F={
  // a bay of beds: one row or two facing each other, curtains, lockers, patients, visitors in the afternoon, a nurse
  ward(c,id,P,p,o={}){ const r=c.R(id),beds=CIV.bedRow(c,id,{gap:1.35}); let all=beds;
    if(beds.length){ const s=VL.sideOf(beds[0]),deep=s==='back'||s==='front'?r.z1-r.z0:r.x1-r.x0; if(deep>=6.5&&o.two!==false) all=beds.concat(CIV.bedRow(c,id,{sides:[VL.opp[s]],gap:1.35})); }
    CIV.dressBeds(c,all,o); CIV.drapes(c,all.filter(b=>VL.sideOf(b)===VL.sideOf(all[0]))); CIV.drapes(c,all.filter(b=>VL.sideOf(b)!==VL.sideOf(all[0])));
    const occ=CIV.inBeds(c,all,{visit:c.hour>=14&&c.hour<20?.5:0,lines:o.lines,U:o.U,old:o.old,salt:20+p.n*20+(p.side==='back'?0:200),vlines:o.vlines,vrole:o.vrole,vU:o.vU});
    CIV.bedUses(c,all,occ); return all; },
  side(c,id,P,p){ const b=CIV.bedRow(c,id,{max:1,gap:1}); CIV.dressBeds(c,b,{drip:.6}); const bs=CIV.wall(c,'basin',id,CIV.sides(c,id)); if(bs) VL.above(c,bs,'mirror',1.15,{w:.45,h:.55});
    const occ=CIV.inBeds(c,b,{full:.7,visit:c.hour>=14&&c.hour<20?.6:0,salt:400+p.n*7,old:.6}); CIV.bedUses(c,b,occ); VL.decor(c,id,{n:1,hang:['picture'],plant:false}); },
  station(c,id,P,p){ const ct=CIV.hatch(c,id,P.H,{gap:1.0,gapAt:p.r[0]<=c.x0+.1?'hi':'lo',h:1.05,d:.6,col:0xdfe8e6,top:FM.lgrey,stuff:true,y0:2.2,sign:0x2f6f73});
    if(!ct) c.link(id,P.H,{w:1.0});
    const S=['back','left','right'],dk=CIV.desk(c,id,S,{w:1.2,d:.6,lamp:true}); CIV.wall(c,'cabinet',id,S,{goods:'jars'}); CIV.wall(c,'civ_notes',id,S); CIV.hangRead(c,'board',id,S,1.05,{w:1.5,h:.9,kind:'white'},'Read the whiteboard',CIV.SAY.whiteboard);
    const night=CIV.asleep(c); if(dk) c.sit(dk.chair,0,{role:night?'Night nurse':'Staff nurse',look:CIV.who(c,60+c.floor,CIV.U.nurse),lines:night?CIV.SAY.nightNurse:CIV.SAY.nurse,pose:'sit'});
    if(dk&&night) c.lamp(dk.desk.x,dk.desk.z,1.0,{k:.7,col:'warm',r:2.2,room:id});
    if(ct) CIV.behind(c,ct,{role:night?'Night sister':'Ward sister',look:CIV.who(c,61+c.floor,CIV.U.sister),lines:night?CIV.SAY.nightNurse:CIV.SAY.sister,pose:'work'}); },
  day(c,id,P,p){ const S=CIV.sides(c,id),tv=CIV.hangRead(c,'tvwall',id,S,1.3,{w:1.1},'Watch the television',['The weather. Then the weather again, with a different man.','A programme about lighthouses. Everybody in the room is riveted.','The shipping forecast, with subtitles nobody asked for.']);
    const sof=CIV.wall(c,'sofa',id,S,{n:2,col:0x5d7a7a}); const a1=CIV.wall(c,'armchair',id,S,{col:0x8a6a4a}),a2=CIV.wall(c,'armchair',id,S,{col:0x8a6a4a});
    const tb=VL.table(c,id,{n:2}); if(tb&&tb.table){ c.build(m=>{ const t=tb.table; for(let i=0;i<9;i++){ const [x,z]=c.at(t,-.3+(i%3)*.22,-.15+floor(i/3)*.15); m.box(x,.765,z,.09,.006,.06,fc([0x2f6f9a,0x6b8f3a,0xd9c3a0,0x9fc9e0][i%4]),i*.4,16|1|2|4|8); } }); VL.lookAt(c,tb.table,'Do a bit of the jigsaw',CIV.SAY.dayroom,{r:1.2}); }
    CIV.wall(c,'bookcase',id,S,{w:1.0,n:4}); VL.decor(c,id,{n:2});
    if(!CIV.asleep(c)){ for(const it of [sof,a1,a2]) if(it&&c.chance(.5)&&CIV.left(c)>2) c.sit(it,0,{role:'Patient',look:CIV.who(c,500+p.n*5+(it===sof?1:it===a1?2:3),{...CIV.U.robe,old:c.chance(.6)}),lines:CIV.SAY.dayroom}); }
    VL.seats(c,[sof,a1,a2].filter(Boolean),1); },
  linen(c,id){ CIV.store(c,id,{goods:'folded',crates:0}); },
  wc(c,id){ CIV.wc(c,id); },
  store(c,id){ CIV.store(c,id,{goods:'jars',crates:1}); },
  consult(c,id,P,p){ const open=CIV.outpOpen(c),S=CIV.sides(c,id),inner=S.filter(s=>!CIV.outer(c,id,s));
    const dk=CIV.desk(c,id,inner.concat(S),{w:1.3,d:.65,lamp:open,phone:true}); let pc=null;
    if(dk){ const D=dk.desk,w=D.o.w??1.3,[x,z]=c.at(D,w/2+.32,.6); pc=c.tryPut('chair',x,z,D.yaw-PI/2,{col:0xb9c0c2,seat:0x3f5568,into:D}); }
    const ex=CIV.wall(c,'exam',id,inner.length?inner:S); if(ex){ const [x,z]=c.at(ex,.35+.45,0); c.put('civ_drape',x,z,ex.yaw-PI/2,{w:2.0,open:true,col:0xbfd8d4}); CIV.above(c,ex,'civ_poster',1.25,{kind:'body',w:.5,h:.7}); }
    const bs=CIV.wall(c,'basin',id,S); if(bs){ VL.above(c,bs,'mirror',1.15,{w:.4,h:.5}); const g=c.hang('civ_gel',id,VL.sideOf(bs),clamp(VL.tOf(c,id,VL.sideOf(bs),...c.at(bs,.45,0))+0,.05,.95),1.15); }
    const kind=p.n%3; if(kind===0) CIV.hangRead(c,'civ_poster',id,S,1.15,{kind:'eye',w:.45,h:.75},'Read the eye chart',CIV.SAY.eye);
    else if(kind===1){ const sc=CIV.wall(c,'civ_scales',id,S); if(sc) CIV.lookAt(c,sc,'Weigh yourself',CIV.SAY.scales,{r:1.1}); }
    else CIV.hangRead(c,'civ_poster',id,S,1.2,{kind:'hands',w:.5,h:.7},'Read the poster',['“Catch it, bin it, kill it.” The poster means a sneeze. You hope.','“Have you had your jab?” A cartoon arm looks delighted about it.']);
    if(open&&dk&&c.chance(.85)){ c.sit(dk.chair,0,{role:'Doctor',look:CIV.who(c,70+p.n,CIV.U.doctor),lines:CIV.SAY.consult,pose:'sit'}); if(pc&&c.chance(.75)) c.sit(pc,0,{role:'Patient',look:CIV.who(c,80+p.n,{old:c.chance(.3)}),lines:CIV.SAY.consultP}); }
    else if(!open&&c.chance(.25)) CIV.up(c,id,{role:'Cleaner',look:CIV.who(c,90+p.n,CIV.U.cleaner),lines:CIV.SAY.cleaner,pose:'work'});
    if(pc) VL.seats(c,[pc],1); },
  physio(c,id,P,p){ const open=CIV.outpOpen(c),S=CIV.sides(c,id),r=c.R(id);
    const pb=VL.mid(c,'civ_pbars',id,r.x1-r.x0>=r.z1-r.z0?0:PI/2,{w:3.0}); const e1=CIV.wall(c,'exam',id,S),e2=CIV.wall(c,'exam',id,S);
    CIV.wall(c,'shelf',id,S,{w:1.2,d:.4,h:1.6,goods:'boxes',col:FM.white}); const mir=CIV.hangRead(c,'mirror',id,S,.4,{w:1.4,h:1.6},'Look in the long mirror',['You stand up straight. You look taller. The mirror is being kind.','A physio walking past corrects your posture with one finger.']);
    VL.corners(c,'plant',id,{keep:false}); if(pb) VL.lookAt(c,pb,'Try the parallel bars',['You walk the length of the bars with great dignity. Nobody claps. You clap.','Up and back. Your knees have opinions.'],{r:1.2,d:.6});
    if(open){ if(pb&&c.chance(.8)){ const [x,z]=c.at(pb,0,0); if(c.canStand(x,z,.24)) c.npc({role:'Patient',look:CIV.who(c,95,{old:true}),lines:CIV.SAY.physioP,x,z,yaw:pb.yaw+PI/2,pose:'stand'}); const [fx,fz]=c.at(pb,0,.95); if(c.canStand(fx,fz,.25)) c.npc({role:'Physiotherapist',look:CIV.who(c,96,CIV.U.physio),lines:CIV.SAY.physio,x:fx,z:fz,yaw:pb.yaw+PI}); else CIV.up(c,id,{role:'Physiotherapist',look:CIV.who(c,96,CIV.U.physio),lines:CIV.SAY.physio}); }
      if(e1&&c.chance(.5)) c.sit(e1,0,{role:'Patient',look:CIV.who(c,97,{}),lines:CIV.SAY.physioP}); } },
  xray(c,id,P,p){ const open=CIV.outpOpen(c)||c.chance(.3),S=CIV.sides(c,id),inner=S.filter(s=>!CIV.outer(c,id,s));
    const xr=CIV.wall(c,'civ_xray',id,inner.concat(S),{},[.45,.55,.35,.65,.25,.75]); const lb=CIV.hangRead(c,'civ_lightbox',id,S,1.2,{w:1.3},'Look at the X-rays',CIV.SAY.xrays);
    const dk=CIV.desk(c,id,S,{w:1.1,d:.6}); if(dk){ const [x,z]=c.at(dk.desk,(dk.desk.o.w??1.1)/2+.45,.1); c.tryPut('partition',x,z,dk.desk.yaw+PI/2,{w:1.1,h:1.9,col:0x8d9294}); }
    CIV.wall(c,'coatrack',id,S); CIV.wall(c,'cabinet',id,S,{goods:'boxes'});
    if(open){ if(dk) c.sit(dk.chair,0,{role:'Radiographer',look:CIV.who(c,98,CIV.U.scrubs),lines:CIV.SAY.radio,pose:'sit'}); if(xr&&c.chance(.7)) c.sit(xr,0,{role:'Patient',look:CIV.who(c,99,{...CIV.U.gown,old:c.chance(.5)}),lines:['They said lie still. I’ve never been so still. I’m a statue of myself.','Is it on? Is it done? Was that it? I didn’t feel anything. Should I?']}); } },
  wait(c,id,P,p){ const open=CIV.outpOpen(c),r=c.R(id);
    const dk=VL.wall(c,'reception',id,['back'],{w:2.0,gap:1.0,band:0x2f6f73,keep:false},[.5,.35,.65,.2,.8]); const tm=dk?null:VL.wall(c,'reception',id,['left','right'],{w:2.0,gap:1.0,band:0x2f6f73,keep:false});
    const desk=dk||tm,tk=CIV.wall(c,'ticketmachine',id,['left','right','back'],{},[.8,.2,.65,.35]);
    if(tk){ let num=12+floor(c.rng()*30); CIV.on(c,tk,'Take a ticket',{r:1.1,act(){ sfx.click(); num++; UI.say('',`Ticket ${num+31}. Now serving: ${num}. You do the sum and sit down.`,3400); }}); }
    const rows=[]; const a=[r.x0+.6,r.z0+(desk?2.6:1.0),r.x1-.6,r.z1-.9]; for(let z=a[1]+.3;z<a[3];z+=1.3) for(let x=a[0]+1.2;x<a[2]-1.0;x+=2.9){ const it=c.tryPut('waiting',x,z,PI,{n:4,col:0x3f6a8a}); if(it) rows.push(it); }
    CIV.hangRead(c,'screenwall',id,['back','left','right'],1.75,{w:1.2,h:.65,text:1,tint:[.6,1,.8],ts:[.2,.8,.5]},'Read the screen',['NOW SEEING: 47 — ROOM 3. Nobody is 47. Everyone looks around for 47.','Please let reception know if you have been waiting more than two hours. (Everyone stands up.)','CLINIC RUNNING 40 MINUTES LATE. Someone has added “ish”.']);
    CIV.hangRead(c,'civ_leaflets',id,['left','right','back'],1.0,{ts:[.3,.7,.5]},'Read the leaflets',CIV.SAY.leaflets); CIV.bigPlant(c,id,['bl','br'],{keep:false});
    if(open){ if(desk) CIV.behind(c,desk,{role:'Clinic clerk',look:CIV.who(c,101,CIV.U.clerk),lines:CIV.SAY.clerkO,pose:'work'},.45);
      let n=0; const want=round(4+8*c.busy); for(const it of rows) for(let i=0;i<it.seats.length;i++){ if(n>=want||CIV.left(c)<4) break; if(c.rng()<.5) continue; n++; c.sit(it,i,{role:'Patient',look:CIV.who(c,110+n,{old:c.chance(.35)}),lines:CIV.SAY.consultP}); } }
    else { if(desk) VL.lookAt(c,desk,'Read the sign on the desk',CIV.SAY.outpShut); }
    VL.seats(c,rows,.5); },
  theatre(c,id,P,p){ const on=CIV.opOn(c)&&(p.n===0||c.chance(.5)),r=c.R(id),S=CIV.sides(c,id);
    const tb=VL.mid(c,'civ_optable',id,r.x1-r.x0>r.z1-r.z0?PI/2:0,{drape:on}); if(tb) c.put('civ_oplamp',tb.x,tb.z,tb.yaw,{});
    // the anaesthetic machine beside the head of the table, facing across it: the anaesthetist works between the two
    let an=null; if(tb) for(const [dx,dz] of [[-.85,-1.45],[.85,-1.45],[-.85,-1.15],[.85,-1.15]]){ an=c.tryPut('civ_anaes',...c.at(tb,dx,dz),tb.yaw+(dx<0?PI/2:-PI/2),{front:.3}); if(an) break; }
    if(!an) an=CIV.wall(c,'civ_anaes',id,S); for(const s of S.slice(0,2)) CIV.wall(c,'cabinet',id,[s],{goods:'boxes'});
    for(let i=0;i<2;i++) if(tb){ const [x,z]=c.at(tb,i?.9:-.9,.55); c.tryPut('trolley',x,z,tb.yaw+PI/2,{kind:'meds'}); }
    for(const s of S) if(c.hang('civ_monitor',id,s,.5,1.55,{w:.42})) break; CIV.hangRead(c,'civ_lightbox',id,S,1.25,{w:.9},'Look at the X-rays',CIV.SAY.opFilms); c.hang('clock',id,S[0],.8,min(2.2,c.H-.6));
    if(on&&tb){ c.sit(tb,0,{role:'Patient',look:CIV.who(c,120+p.n,CIV.U.gown),lines:['Under. Very much under.','The patient is somewhere nice and warm, says the anaesthetist.']});
      const T=CIV.U.theatre; CIV.at2(c,...c.at(tb,.75,.1),{role:'Surgeon',look:CIV.who(c,121+p.n,T),lines:CIV.SAY.surgeon,pose:'work',face:tb});
      CIV.at2(c,...c.at(tb,-.75,-.2),{role:'Scrub nurse',look:CIV.who(c,122+p.n,T),lines:CIV.SAY.scrubN,pose:'work',face:tb});
      if(an) CIV.at2(c,...c.at(tb,0,-1.5),{role:'Anaesthetist',look:CIV.who(c,123+p.n,T),lines:CIV.SAY.anaes,pose:'work',face:tb}); }
    else if(CIV.opOn(c)&&tb) CIV.at2(c,...c.at(tb,.9,.6),{role:'Theatre cleaner',look:CIV.who(c,124+p.n,CIV.U.cleaner),lines:CIV.SAY.cleanerT,pose:'work',face:tb});
    else if(tb) VL.lookAt(c,tb,'Look at the table',CIV.SAY.theatreShut,{r:1.3,d:.5}); },
  scrub(c,id,P,p){ const S=CIV.sides(c,id),sk=CIV.wall(c,'civ_scrubsink',id,S,{w:min(1.8,CIV.span(c,id,S[0])-.6)}); if(sk) CIV.lookAt(c,sk,'Scrub up',CIV.SAY.scrub,{r:1.1});
    CIV.wall(c,'shelf',id,S,{w:1.0,d:.4,h:1.8,goods:'folded',col:FM.steel}); CIV.wall(c,'coatrack',id,S);
    if(sk&&CIV.opOn(c)&&c.chance(.7)){ const p2=CIV.stand(c,sk,.3); if(p2) c.npc({role:'Surgeon',look:CIV.who(c,130,{...CIV.U.theatre,wear:['trouser','beanie']}),lines:CIV.SAY.surgeon,x:p2[0],z:p2[1],yaw:sk.yaw+PI,pose:'work'}); } },
  recovery(c,id,P,p){ const b=CIV.F_ward(c,id,P,p,{mon:true,two:false,lines:CIV.SAY.recov,old:.5}); CIV.up(c,id,{role:'Recovery nurse',look:CIV.who(c,140,CIV.U.scrubs),lines:['Small sips. Small sips! That’s a gulp.','You’re in recovery. You’ve been very brave and very asleep.','Wiggle your toes for me. Lovely. Now the other foot.','Everyone wakes up and asks if it’s over. Then they ask for toast. Then they ask if it’s over again.']}); },
  daycase(c,id,P,p){ CIV.F_ward(c,id,P,p,{lines:CIV.SAY.daycase,old:.3}); if(!CIV.asleep(c)) CIV.up(c,id,{role:'Nurse',look:CIV.who(c,141,CIV.U.nurse),lines:CIV.SAY.nurse}); },
  staff(c,id,P,p){ const S=CIV.sides(c,id),kt=CIV.wall(c,'kitchen',id,S,{w:1.8,sink:true,hob:false,upper:true}); if(kt) CIV.tea(c,...VL.front(c,kt,.45),{it:kt});
    CIV.wall(c,'fridge',id,S); const sf=CIV.wall(c,'sofa',id,S,{n:2,col:0x5d6a7a}); if(sf){ const [x,z]=c.at(sf,0,.85); c.tryPut('coffeetable',x,z,sf.yaw,{into:sf,mag:true}); }
    const tb=VL.table(c,id,{n:4}); CIV.hangRead(c,'noticeboard',id,S,1.1,{w:1.0},'Read the rota',CIV.SAY.rota); CIV.wall(c,'lockers',id,S,{n:4,col:0x5d7a7a});
    if(sf&&c.chance(.7)&&CIV.left(c)>1) CIV.sitAs(c,sf,0,{role:'Junior doctor',look:CIV.who(c,150,CIV.U.scrubs),lines:CIV.SAY.staffroom},CIV.slump);
    if(tb&&tb.chairs&&tb.chairs[0]&&c.chance(.6)&&CIV.left(c)>1) c.sit(tb.chairs[0],0,{role:'Nurse',look:CIV.who(c,151,CIV.U.nurse),lines:CIV.SAY.staffroom});
    VL.seats(c,[sf,tb].filter(Boolean),1); },
  // lockers down an inner wall (both long walls where the room is wide enough), a bench along them, the lost-property box
  changing(c,id,P,p){ const r=c.R(id),S=CIV.sides(c,id),inn=S.filter(s=>!CIV.outer(c,id,s)),two=min(r.x1-r.x0,r.z1-r.z0)>=4.2,lk=[];
    for(const s of inn.slice(0,two?2:1)) lk.push(...CIV.row(c,'lockers',id,s,{gap:.05,max:3},{n:4,col:0x6f9a92}));
    if(!lk.length) for(const s of S){ lk.push(...CIV.row(c,'lockers',id,s,{gap:.05,max:3},{n:4,col:0x6f9a92})); if(lk.length) break; }
    let bn=null; for(const L of [lk[floor(lk.length/2)],...lk]){ if(!L) continue; bn=c.tryPut('bench',...c.at(L,0,.25+.63+.21),L.yaw+PI,{w:min(1.4,lk.length*1.45),keep:true}); if(bn) break; }
    if(bn) VL.seats(c,[bn],1);
    const lb=CIV.wall(c,'civ_lostbox',id,[...S].reverse(),{keep:true},[.15,.85,.3,.7,.5]); if(lb) CIV.lookAt(c,lb,'Look in the lost-property box',['Six left clogs, a stethoscope, a single earring and a sandwich from another era.','A note: “IF THESE ARE YOUR CLOGS PLEASE COME AND GET THEM. THEY ARE BECOMING SENTIENT.”','A pager with a flat battery, still somehow beeping. Nobody will claim it.'],{r:1.1});
    if(CIV.opOn(c)&&c.chance(.6)) CIV.up(c,id,{role:'Theatre nurse',look:CIV.who(c,152,CIV.U.theatre),lines:CIV.SAY.changing}); },
  delivery(c,id,P,p){ const S=CIV.sides(c,id),b=CIV.bedRow(c,id,{max:1,gap:1}); CIV.dressBeds(c,b,{mon:true,drip:.7});
    const wm=CIV.wall(c,'civ_warmer',id,S); if(wm) CIV.lookAt(c,wm,'Look at the baby warmer',['A little cot under a heater, all ready. The heater hums like it’s rehearsing.','A label: “BABY GOES HERE. NOT COATS.”'],{r:1.1});
    CIV.wall(c,'cabinet',id,S,{goods:'boxes'}); VL.decor(c,id,{n:1,hang:['picture']});
    if(b.length&&c.chance(.6)&&CIV.left(c)>1){ c.sit(b[0],0,{role:'Mother-to-be',look:CIV.who(c,160+p.n,CIV.U.mum),lines:CIV.SAY.labour}); CIV.up(c,id,{role:'Midwife',look:CIV.who(c,161+p.n,CIV.U.midwife),lines:CIV.SAY.midwife});
      if(b[0].civ&&b[0].civ.chair&&CIV.left(c)>0) c.sit(b[0].civ.chair,0,{role:'Father-to-be',look:CIV.who(c,162+p.n,{}),lines:CIV.SAY.dad}); } },
  nursery(c,id,P,p){ const r0=c.R(id),ct=CIV.hatch(c,id,P.H,{sill:true,h:.95,col:0xe8b4b8,y0:2.15,glass:true,...(p.viaSt?{}:{gap:1.0,gapAt:(r0.x0+r0.x1)/2<(c.x0+c.x1)/2?'hi':'lo'})}); if(ct) VL.lookAt(c,ct,'Look at the babies',CIV.SAY.babies,{r:1.3,d:.55}); else c.link(id,P.H,{door:true});
    const r=c.R(id),a=[r.x0+.5,r.z0+.5,r.x1-.5,r.z1-(ct?1.3:.6)],cots=CIV.grid(c,'civ_bassinet',a,PI,.95,1.25,{}); if(cots[0]) CIV.lookAt(c,cots[0],'Look at the baby',CIV.SAY.bassinet,{r:1.1});
    CIV.wall(c,'civ_warmer',id,['back','left','right']); CIV.up(c,id,{role:'Nursery nurse',look:CIV.who(c,170,CIV.U.midwife),lines:['Feeding time is every three hours. Theirs, not mine.','I can tell them apart by their cries. The one in the corner cries in a minor key.','No tapping on the glass. They’re babies, not fish.','Name tags on both ankles. We’ve never mixed one up. We check three times so we never have to say that.']}); },
  mat(c,id,P,p){ CIV.F_ward(c,id,P,p,{cot:true,lines:CIV.SAY.mum,U:CIV.U.mum,old:0,vlines:CIV.SAY.dad,vrole:'New father'}); if(!CIV.asleep(c)&&CIV.left(c)>0) CIV.up(c,id,{role:'Midwife',look:CIV.who(c,171+p.n,CIV.U.midwife),lines:CIV.SAY.midwife}); },
};
CIV.F_ward=(c,id,P,p,o)=>CIV.CL.F.ward(c,id,P,p,o);
// what each floor holds: rooms behind the corridor (back) and in front of it (front), left to right
CIV.CL.PLAN={
  outp:{back:[['wait',null],['xray',4.6],['wc',2.0,{opt:1}],['store',2.4,{opt:1}]],front:[['physio',6.2,{opt:1}],['consult',null,{many:3.6,min:3.0}]],back_q:{wait:{open:1}}},
  surg:{back:[['theatre',6.2],['scrub',2.6],['theatre',6.0,{opt:1}],['recovery',null]],front:[['daycase',null,{many:8,min:5.5}],['staff',4.2],['changing',3.2,{opt:1}]]},
  ward:{back:[['side',3.3,{opt:1}],['ward',null],['station',3.2],['wc',2.1],['day',3.8,{opt:1}],['linen',2.2,{opt:1}]],front:[['ward',null,{many:7.5,min:5.5}],['side',3.4,{opt:1}]]},
  mat:{back:[['delivery',4.6],['delivery',4.6,{opt:1}],['nursery',3.8],['station',3.0],['wc',2.1,{opt:1}],['day',null]],front:[['mat',null,{many:7.5,min:5.5}],['side',3.4,{opt:1}]]},
  wardop:{back:[['theatre',6.0],['scrub',2.4],['station',3.0],['recovery',null]],front:[['ward',null,{many:7.5,min:5.5}],['wc',2.0],['staff',3.6,{opt:1}]]},
};
CIV.CL.PLAN.ward2=CIV.CL.PLAN.ward; CIV.CL.PLAN.ward3=CIV.CL.PLAN.ward;
CIV.CL.prog=c=>{ const n=c.floors; return n<=1?['emerg']:n===2?['emerg','ward']:n===3?['emerg','outp','wardop']:n===4?['emerg','outp','surg','ward']:n===5?['emerg','outp','surg','ward','mat']:['emerg','outp','surg','ward','mat','ward2',...Array(max(0,n-6)).fill('ward3')]; };
CIV.CL.NAME={emerg:'Emergency',outp:'Outpatients & X-ray',surg:'Surgery',ward:'Gull Ward',mat:'Maternity',ward2:'Heron Ward',ward3:'Tern Ward',wardop:'Wards & theatre'};
// order to furnish in: the rooms that need walls most first
CIV.CL.ORDER=['station','nursery','delivery','theatre','scrub','xray','ward','mat','recovery','daycase','side','consult','physio','wait','staff','day','changing','wc','linen','store'];
CIV.CL.upper=(c,kind)=>{ const PL_=CIV.CL.PLAN[kind],P=CIV.plan(c,{at:.45,cw:1.8,hall:{name:'corridor',floor:'lino',wall:'clinic',light:{kind:'panel',col:'neutral',k:CIV.asleep(c)?.8:1.35}}});
  const qb=(e,side)=>({...(e[2]||{}),...(side==='back'&&PL_.back_q&&PL_.back_q[e[0]]||{}),...(e[0]==='station'||e[0]==='nursery'?{hatch:1}:{})});
  const back=CIV.band(c,P.back,PL_.back.map(e=>[e[0],e[1],qb(e,'back')])).map(q=>({...q,side:'back'})),front=CIV.band(c,P.front,PL_.front.map(e=>[e[0],e[1],qb(e,'front')])).map(q=>({...q,side:'front'}));
  // doors: by the end of a room nearest the middle of the floor, so rows of beds keep the long walls
  const all=[...back,...front],mid=(c.x0+c.x1)/2; for(const p of all){ if(p.q.at==null&&!p.q.open) p.q={...p.q,at:(p.r[0]+p.r[2])/2<mid?'hi':'lo'}; if(['ward','mat','daycase','recovery'].includes(p.type)) p.q={...p.q,dw:1.4}; if(p.type==='theatre') p.q={...p.q,dw:1.5,door:0x6f9a92}; }
  CIV.rooms(c,back,P.H,CIV.CL.RT); CIV.rooms(c,front,P.H,CIV.CL.RT);
  // theatres open into their scrub room too
  for(const p of back) if(p.type==='scrub'){ for(const q of back) if(q.type==='theatre'&&CIV.edge(c,p.id,q.id)) c.link(p.id,q.id,{w:1.2,door:0x6f9a92}); }
  // the nursery's viewing window takes all of its wall to the corridor: the way in is a door from the nurses' station next door
  // (with no station beside it the window keeps a way through at one end)
  for(const p of back) if(p.type==='nursery'){ const st=back.find(q=>q.type==='station'&&CIV.edge(c,p.id,q.id)),E=st&&CIV.edge(c,p.id,st.id),r=c.R(p.id),hr=c.R(P.H);
    if(E&&!E.hor){ c.link(p.id,st.id,{door:true,w:.95,at:abs(r.z1-hr.z0)<.05?r.z1-1.05:r.z0+1.05}); p.viaSt=1; } }
  const order=all.slice().sort((a,b)=>CIV.CL.ORDER.indexOf(a.type)-CIV.CL.ORDER.indexOf(b.type));
  // the corridor and the lift lobby: the floor guide, hand gel, a parked trolley, posters
  if(P.S!==null){ CIV.guide(c,P.S); const sb=CIV.wall(c,'waiting',P.S,['left','right'],{n:3,col:0x2f6f73},[.6,.4,.75]); if(sb) VL.seats(c,[sb],1); VL.corners(c,'plant',P.S,{keep:false},['fl','fr']); }
  for(const p of order){ const f=CIV.CL.F[p.type]; if(f) f(c,p.id,P,p); }
  const hr=c.R(P.H); for(let i=0;i<3;i++){ if(!CIV.hangRead(c,'civ_poster',P.H,['back','front'],1.35,{kind:c.pick(['hands','body','safety']),w:.5,h:.7,ts:[.1+.3*i,.25+.3*i,.18+.3*i]})) break; }
  CIV.gel(c,P.H,'back',.5); CIV.gel(c,P.H,'front',.35,{use:false});
  if(c.chance(.5)) VL.wall(c,'trolley',P.H,['back','front'],{kind:c.pick(['meds','clean','food']),keep:false},[.2,.8,.35,.65]);
  // people about the corridor: a porter, a doctor on the move; at night a nurse doing the rounds
  // the tea trolley: along the corridor with the tea lady at its handle end, else parked against a corridor wall, her in front
  if(!CIV.asleep(c)&&['ward','ward2','ward3','wardop','mat'].includes(kind)&&c.hour>=9&&c.hour<17){ let tr=null,q=null;
    for(let k=0;k<8&&!q;k++){ const p=VL.spot(c,P.H); if(!p) break; for(const y of [0,PI]){ tr=c.tryPut('trolley',p[0],p[1],y,{kind:'food'}); if(!tr) continue; for(const e of [1,-1]){ const [x,z]=c.at(tr,e*.75,0); if(c.canStand(x,z,.25)){ q=[x,z]; break; } } if(q) break; c.drop(tr); tr=null; } }
    if(!q){ tr=VL.wall(c,'trolley',P.H,['back','front'],{kind:'food',keep:false},[.3,.7,.5,.15,.85]); q=tr&&CIV.stand(c,tr,.35); }
    if(q) c.npc({role:'Tea lady',look:CIV.who(c,183,CIV.U.volunteer),x:q[0],z:q[1],yaw:atan2(tr.x-q[0],tr.z-q[1]),verb:'Buy from',menu:VL.menu('Tea trolley','“Tea? Biscuit? A little jelly?”',[VL.food('Cup of tea',1,6,'Stewed to perfection. Well — stewed.'),VL.food('Biscuit',1,4,'A custard cream. The ward’s currency.'),VL.food('Pot of jelly',2,10,'Raspberry. Allegedly.'),VL.info('Grapes','Bring your own, love')])}); }
  if(CIV.asleep(c)) CIV.walk(c,P.H,{role:'Night nurse',look:CIV.who(c,180,CIV.U.nurse),lines:CIV.SAY.nightNurse,spd:.6});
  else { CIV.walk(c,P.H,{role:'Porter',look:CIV.who(c,181,CIV.U.porter),lines:CIV.SAY.porter}); if(c.busy>.5) CIV.walk(c,P.H,{role:'Doctor',look:CIV.who(c,182,CIV.U.doctor),lines:CIV.SAY.doctor,spd:1.0}); }
  c.way(); };

VEN.clinic={name:'St. Elmo Hospital',door:'St. Elmo Hospital',ex:.86,hours:()=>true,
  busy:h=>.35+.65*max(exp(-(hrD(h,11)**2)/8),exp(-(hrD(h,21)**2)/6)),
  floorName:(i,c)=>CIV.CL.NAME[CIV.CL.prog(c)[i]]||'Ward',
  build(c){ CIV.res=0; const kind=CIV.CL.prog(c)[c.floor]||'ward'; if(kind==='emerg'){ CIV.CL.emerg(c); if(c.floors>1) c.way(); } else CIV.CL.upper(c,kind); }};

// ================================================================ Warden House: the wardens' station
// Ground floor: the public front office (benches, the wanted board, the desk sergeant behind the counter), the custody suite
// behind it (the custody desk, a row of barred cells, interview room with its mirror and the room behind the mirror), the
// property store. Upstairs round a corridor: Investigations (the detectives' open-plan office, case boards, the evidence
// store), Briefing (rows of chairs facing the board, the locker room, the armoury cage), the Chief Warden's floor (the
// Chief's office and outer office, the meeting room, records, the radio room) and the canteen at the top with the gym.
CIV.PO={};
CIV.U.wardenD={top:0xf3eee2,bot:0x2b3136,shoe:0x15130f,acc:0x22282c,wear:P=>['trouser','sleeve',P(['hairS','bun','hairS'])]};   // shirt sleeves, no helmet
CIV.U.warden={top:0xf3eee2,bot:0x2b3136,shoe:0x15130f,acc:0x22282c,wear:['trouser','vest','whelm','sleeve']};
CIV.U.sgt={top:0xf3eee2,bot:0x2b3136,shoe:0x15130f,acc:0x22282c,wear:P=>['trouser','sleeve','cap',P(['hairS','bun'])]};
CIV.U.det={top:0x4a4a52,bot:0x2e3440,shoe:0x1b1817,acc:0x3a3a40,wear:P=>['trouser','sleeve','jacket',P(['hairS','hairL','bun'])]};
CIV.U.chief={top:0x1f2a3a,bot:0x1f2a3a,shoe:0x111111,acc:0x1f2a3a,wear:['trouser','sleeve','jacket','cap']};
CIV.U.inmate={top:0xe8742a,bot:0xe8742a,shoe:0xe9e2d4,wear:P=>['trouser','sleeve',P(['hairS','hairL'])]};
CIV.U.cook={top:0xf4f4f0,bot:0x3f4a52,shoe:0x1b1817,acc:0xf4f4f0,wear:['trouser','beanie']};
CIV.U.gym={top:0x6a7f8a,bot:0x2b2b2d,shoe:0xe9e2d4,wear:P=>['trouser',P(['hairS','bun'])]};
Object.assign(CIV.SAY,{
  desk:['Front desk. What’s been stolen, lost, broken or said?','If it’s about the gulls, there’s a form. There’s always a form about the gulls.','Take a seat. The seats are bolted down. That should tell you something.','I’ve worked this desk twenty years. I’ve heard every excuse twice and believed one.','No, we can’t arrest the volcano. People ask.','If you’ve come to hand yourself in, there’s a queue. Unbelievably.','Lost property? We’ve got a drawer of single gloves the size of a lifeboat.'],
  deskShut:['Front counter’s on the night bell. Ring it and wait. Wait longer than that.','Night desk. Same questions, fewer answers.'],
  complain:['My neighbour’s cockerel crows at three in the morning. Three! That’s not dawn, that’s an accusation.','Someone stole my bicycle. Then they brought it back with a basket on it. I want to report… something.','I’m here to report a smell. They said take a seat. The smell came with me.','My boat’s been painted. Not by me. It’s a lovely blue. I’m furious.','I found a wallet. I’ve been waiting two hours to give it back. Honesty is exhausting.','Third time this week the gulls have had my chips. I want it on record.'],
  wait:['They said “five minutes” an hour ago. I’ve read every poster twice.','I’m a witness. I didn’t see much, but I saw it clearly.','My brother’s in the back. He’s not a criminal, he’s just an idiot near crimes.','I came about a parking ticket. I now know a lot about the man next to me.'],
  inmate:['I want my phone call. I’ve thought about who to call. Nobody. I just want the call.','I didn’t do it. Well. I did some of it.','The food’s alright. Don’t tell anyone I said that.','Drunk and disorderly. I was mostly orderly. They focus on the negatives.','It was self-defence. The window started it.','I’m innocent. Ish. Innocent-adjacent.'],
  asleepI:['Snoring, with real commitment.','Sleeping it off. Whatever “it” was, it was a lot of it.','Asleep, one shoe on, smiling about something.'],
  custody:['Empty your pockets. All of them. Yes, that one too.','Name? Address? And I’ll need the real ones this time, Kevin.','You have the right to remain silent. I recommend it. Everyone sounds worse talking.','Laces, belt, the lot. You’ll get them back. Probably not the gum.','Cell three’s got a view. Of cell four.','Every one of them says they want a lawyer. We’ve got one lawyer. He’s at lunch.'],
  booked:['I’ve been arrested before but never this politely.','I only went in for a pasty. Then I saw the till open and — no, I’ll stop talking.','Can I keep my hat? It’s my thinking hat.'],
  escort:['Stand there. Don’t lean on the desk. Don’t touch the bell.','He came quietly. Then he talked the whole way.','Shoelaces and belt in the tray, please. Yes, both shoelaces.','Custody’s full of philosophers tonight. Everybody wants to know “why me”.'],
  interview:['Interview commencing. Present: me, him, and his very long silence.','Where were you on the night of the eleventh? Think carefully. We have a gull that saw everything.','You’re not under arrest. You’re just in a small room with a mirror. Totally different.','Mm-hm. And the fish just fell into your bag?'],
  suspect:['No comment. No comment. Is that a biscuit? No comment.','I want a lawyer. Or a sandwich. A lawyer with a sandwich.','I’ve never seen that crate of lobsters before in my life. Lovely lobsters, though.'],
  obs:['They always fix their hair in the mirror. Always. Even the guilty ones. Especially the guilty ones.','I’m behind the mirror. I can see everything. Mostly I see people picking their noses.','We take turns in here. It’s the warmest room in the building.','The tape recorder’s older than the suspect. It works better than the suspect, too.'],
  warden:['Move along. Not you. Well — yes, you.','Paperwork’s the real job. The rest is walking about in a helmet.','I joined the police for the adventure. Mostly it’s gulls.','Whatever it is, I didn’t see it, and if I did I’ve written it down.','The helmet stays on. Regulations. Also, falling ash.','If you’re lost, this is the police station. If you’re very lost, this is still the police station.'],
  det:['Every case is a puzzle. Most of them are the easy kind with a picture of a boat.','The string on the board means something. I put it there, so it must.','The coffee here is a crime. Nobody’s investigating.','Motive, means, opportunity. And the gull. There’s always a gull.','I’ve got three suspects, two alibis and one very confused goat.','Don’t touch anything on my desk. Especially not the sandwich. That’s evidence.'],
  di:['My door is always open. Shut it on your way out.','I want that report on my desk by five. I want it under the other reports so I don’t have to read it.','Thirty years in this job and I still can’t work the printer.','Good work. Now do it again with less glitter.'],
  briefing:['Right, settle down. Today: the market, the harbour and somebody’s loose pig.','Questions? No? Good. Questions are how meetings become lunches.','Eyes front. That map isn’t going to read itself. Well, it is a map, so it might.','Remember: helmets on, radios charged, notebooks full of nouns.'],
  armourer:['Sign here, here, and here. Then I’ll think about it.','Everything in this cage is counted twice a day. I count it three times. I like counting.','Batons, torches, whistles, radios. The rest is for very bad days.','No, you can’t “just borrow” anything. This isn’t a library. Libraries trust people.'],
  chief:['Sit. Don’t sit there. That chair is for people I like.','The island has thirty cops and three hundred opinions about how to do their jobs.','I read every report. Then I read between the lines. Then I read the lines again, crossly.','My predecessor kept a parrot in here. The parrot knew more than he did.','We keep the peace. Peace is mostly keeping quiet.','If you’re here about the overtime, the answer is the same as last time, and the time before.'],
  pa:['The Chief is busy. The Chief is always busy. Take a seat and look patient.','I schedule the Chief’s day. Down to the biscuit.','Appointments are Tuesdays. It’s not Tuesday. Make it Tuesday.','Please don’t touch the plant. It belongs to the Chief. It’s the only thing she’s never shouted at.'],
  poRadio:['Control to Unit Four, are you receiving? Unit Four is never receiving.','Reports of a goat on the ring road. Again. It’s the same goat.','I know every voice on this island by its static.','“Copy that” means I heard you. It doesn’t mean I like it.'],
  records:['Every file since the island was founded. Some of them in pencil. Some of them in crayon.','The alphabet is a suggestion in here. A strong one, but a suggestion.','If it isn’t written down, it didn’t happen. If it’s written down twice, it happened twice.','Somebody wanted a file from 1952 this morning. It was exactly where I said. Nobody ever believes me.'],
  cook:['Bacon roll? Tea? Both? It’s always both.','I’ve fed every cop on this island. They’re all exactly as fussy as each other.','Full breakfast, nine dollars. It’ll keep you going till the next crisis.','Cake of the day is lemon. It was lemon yesterday too. It’s a very consistent day.','Wash your mug. There’s a sign. I wrote the sign.','No, I don’t do “a little bit of everything”. I do portions.'],
  canteen:['Night shift breakfast at seven in the evening. Body clock’s in the harbour somewhere.','Best food on the island and it’s in a police canteen. Don’t tell the cafés.','I come up here to get away from the radio. Now I can hear the radio from here.','The bacon roll is the only thing on this island everybody agrees on.','Full breakfast every day for eleven years. My doctor’s had words. The cook had louder ones.'],
  gym:['Fitness test next month. I’ve started training. I’ve started thinking about training.','Sixty push-ups a day. Not all at once. Not all on the same day.','The punchbag’s called Derek. Don’t ask why. Ask Derek.','They put the treadmill facing the wall so you can’t see how far you haven’t gone.'],
  cleanerP:['I clean the cells too. You find all sorts. Mostly regret.','Mind the floor, it’s wet. The cells I do with a hose.','Thirty years cleaning here and I’ve never once been arrested. I’ve come close.','The interview rooms are the worst. Everybody sweats in there. Even the table.'],
  wanted:['WANTED: “The Gull”, for theft of chips (forty-three counts). Description: a gull.','WANTED: Man in a yellow oilskin. Every man on the island owns a yellow oilskin.','MISSING: one goat, answers to “Barbara”. Last seen eating a parking ticket.','WANTED FOR QUESTIONING: whoever keeps parking on the lifeboat ramp.','REWARD: for the return of the Harbourmaster’s hat. No questions asked. Several questions thought.'],
  notices:['A list of local bylaws, including one about “excessive whistling near livestock”.','“Have you seen this bicycle?” A photo of a bicycle. It could be any bicycle.','Neighbourhood Watch meeting: Thursday. Bring biscuits. Bring a neighbour. Watch them.'],
  caseboard:['Photos, a map of the harbour, red string, a gull feather in a plastic bag. Someone has written “WHO?” and underlined it three times.','Three suspects, one timeline, and a note: “ASK BARBARA (GOAT)”.','A pinned receipt for forty-three portions of chips. It’s been circled.'],
  evidence:['Bagged and labelled: a crowbar, a lobster pot, a single wellington and a very large cheese.','Evidence bag 0412: “one (1) stolen garden gnome, smug”.','Shelves of brown envelopes. Everything in here was once someone’s bad idea.'],
  lockers:['Locker doors covered in stickers. One says “MY OTHER HELMET IS ALSO A HELMET”.','Someone’s locker smells of fish. It’s always the same locker.'],
  map:['A big map of the island with pins: red for incidents, yellow for “ongoing”, green for “we gave up”.','Somebody has stuck a pin in the volcano labelled “DO NOT”.'],
  trophy:['Cups for the inter-island tug of war, 1988 to 1991. Then nothing. Nobody talks about 1992.','A framed photograph of every Police Chief. They all have the same moustache, including two of the women.'],
  portrait:['A portrait of the first Police Chief, glaring at a gull just out of frame.'],
});
// the rooms of the station, by type
CIV.PO.RT={
  public:{name:'front office',floor:'terrazzo',wall:'sky',light:{kind:'panel',col:'neutral',k:1.45}},
  office:{name:'front desk',floor:'lino',wall:'cream',light:{kind:'panel',col:'neutral',k:1.35}},
  custody:{name:'custody suite',floor:'lino',wall:'grey',light:{kind:'panel',col:'cool',k:1.45}},
  cell:{name:'cell',floor:'concrete',wall:'grey',light:{kind:'bulb',col:'cool',k:1.0,n:[1,1]}},
  interview:{name:'interview room',floor:'lino',wall:'slate',light:{kind:'panel',col:'neutral',k:1.25,n:[1,1]}},
  obs:{name:'observation room',floor:'lino',wall:'slate',light:{kind:'bulb',col:'warm',k:.7,n:[1,1]}},
  property:{name:'property store',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.2}},
  wc:{name:'WC',floor:'tile',wall:'white',light:{kind:'panel',col:'cool',k:1.3}},
  wardens:{name:'squad room',floor:'lino',wall:'cream',light:{kind:'panel',col:'neutral',k:1.3}},
  cid:{name:'investigations',floor:'greycarpet',wall:'cream',light:{kind:'panel',col:'neutral',k:1.4}},
  di:{name:'inspector’s office',floor:'greycarpet',wall:'sage',light:{kind:'panel',col:'neutral',k:1.3}},
  evidence:{name:'evidence store',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.15}},
  kitchen:{name:'kitchenette',floor:'lino',wall:'butter',light:{kind:'panel',col:'warm',k:1.25}},
  briefing:{name:'briefing room',floor:'bluecarpet',wall:'cream',light:{kind:'panel',col:'neutral',k:1.4}},
  locker:{name:'locker room',floor:'tile',wall:'grey',light:{kind:'tube',col:'cool',k:1.25}},
  armoury:{name:'armoury',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.3}},
  chief:{name:'Police Chief’s office',floor:'carpet',wall:'navy',light:{kind:'pendant',col:'warm',k:1.25,shade:0xd9c3a0}},
  pa:{name:'outer office',floor:'carpet',wall:'cream',light:{kind:'panel',col:'warm',k:1.25}},
  meeting:{name:'meeting room',floor:'carpet',wall:'sage',light:{kind:'pendant',col:'warm',k:1.25,shade:0x2b3136}},
  records:{name:'records',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.2}},
  radio:{name:'radio room',floor:'greycarpet',wall:'slate',light:{kind:'spot',col:'cool',k:1.0}},
  canteen:{name:'canteen',floor:'checker',wall:'butter',light:{kind:'panel',col:'warm',k:1.4}},
  ckitchen:{name:'canteen kitchen',floor:'tile',wall:'white',light:{kind:'tube',col:'cool',k:1.4}},
  gym:{name:'gym',floor:'rubber',wall:'sky',light:{kind:'tube',col:'cool',k:1.35}},
  rest:{name:'rest room',floor:'carpet',wall:'butter',light:{kind:'pendant',col:'warm',k:1.15,shade:0xc9b79a}},
};
// a warden or two somewhere in a room
CIV.PO.wardens=(c,id,n,salt,o={})=>{ for(let i=0;i<n;i++) CIV.up(c,id,{role:'Police officer',look:CIV.who(c,salt+i,i%2?CIV.U.wardenD:CIV.U.warden),lines:CIV.SAY.warden,...o}); };
// a cell: the front onto the corridor is a row of bars with the door slid open; a bunk, a steel toilet, maybe somebody in it
CIV.PO.cell=(c,id,hall,n)=>{ const E=CIV.edge(c,id,hall); if(!E){ c.link(id,hall,{door:0x8d9294}); return; } const {hor,L,lo,hi,yaw}=E,dn=hor?(yaw===0?1:-1):(yaw>0?1:-1),m=WALL_T/2+.02,a=lo+m,b=hi-m,dw=.85,g0=b-dw-.1,g1=b-.1;
  c.open(id,hall,{pass:.8,at:(g0+g1)/2}); const Q=(u,d)=>hor?[u,L+d*dn]:[L+d*dn,u],w1=g0-a;
  if(w1>.3){ const [x,z]=Q((a+g0)/2,-(WALL_T/2+.075)); c.put('bars',x,z,yaw,{w:w1,h:min(2.4,c.H-.1),door:false,opt:false}); }   // wholly inside the cell
  const [dx,dz]=Q(a+w1-dw/2-.05,.01); c.put('civ_bardoor',dx,dz,yaw,{w:dw,h:min(2.4,c.H-.1)});
  if(c.H>2.5) c.build(m_=>{ const [x,z]=Q((a+b)/2,-.06); m_.box(x,min(2.4,c.H-.1),z,(b-a)/2,c.H-min(2.4,c.H-.1),.08,fc(0x8d9294),hor?0:PI/2,63); });
  const ct=CIV.wall(c,'cot',id,['back','left','right','front'].filter(s=>CIV.span(c,id,s)>2.1),{col:FM.iron,cover:0x6b6f72},[.5,.4,.6]),tl=CIV.wall(c,'toilet',id,['left','right','back'],{lid:0x8d9294},[.85,.15,.75,.25]);
  return ct; };
FURN.civ_bardoor={w:.85,d:.08,h:2.4,col:false,flat:true,build(m,o){ const w=o.w||.85,h=o.h||2.4,S=FM.iron; for(const y of [.05,h/2,h-.06]) m.box(0,y,0,w/2,.05,.025,S,0,63); for(let x=-w/2+.05;x<=w/2-.04;x+=.13) m.tube([x,0,0],[x,h,0],.012,5,S); m.box(w/2-.12,.95,.03,.05,.14,.03,FM.dgrey,0,63); m.box(w/2-.06,1.0,.06,.04,.02,.05,FM.steel,0,63); }};
// a wall camera for the custody suite (hung) and a height chart for mugshots (hung)
FURN.civ_cctv={w:.3,d:.25,h:.2,col:false,flat:true,build(m){ m.box(0,.12,-.06,.04,.08,.04,FM.lgrey,0,63); m.box(0,.02,.04,.07,.1,.13,FM.white,0,63); m.cyl(0,.07,.17,.04,.04,.02,8,FM.black); }};
FURN.civ_height={w:.9,d:.03,h:2.0,col:false,flat:true,build(m){ m.box(0,0,0,.45,2.0,.008,fc(0xe9e6df),0,63); for(let i=0;i<=20;i++){ const y=.2+i*.09,big=i%2===0; m.box(-.45+(big?.18:.1),y,.009,big?.18:.1,.008,.001,FM.dgrey,0,1); m.box(.45-(big?.18:.1),y,.009,big?.18:.1,.008,.001,FM.dgrey,0,1); } }};
// the armoury rack: a steel cabinet of rifles and batons behind its own mesh
FURN.civ_gunrack={w:1.6,d:.45,h:1.9,front:.6,build(m,o){ const w=o.w||1.6,S=fc(0x5b6266),B=FM.black; m.box(0,0,-.2,w/2,1.9,.025,S); for(const s of [-1,1]) m.box(s*(w/2-.02),0,0,.02,1.9,.22,S); m.box(0,0,0,w/2,.1,.22,S); m.box(0,1.86,0,w/2,.04,.22,S,0,63);
  const n=max(3,floor(w/.22)); for(let i=0;i<n;i++){ const x=-w/2+.15+i*(w-.3)/(n-1); m.box(x,.12,-.05,.025,1.05,.03,B,0,31); m.box(x,.75,-.03,.035,.3,.04,fc(0x4a3a2a),0,31); } m.box(0,1.3,-.05,w/2-.08,.03,.12,S,0,63);
  for(let i=0;i<5;i++) m.cyl(-w/2+.25+i*.25,1.33,-.05,.025,.025,.45,6,B); for(let x=-w/2+.03;x<w/2;x+=.1) m.box(x,.1,.215,.006,1.76,.006,FM.steel,0,63); for(const y of [.1,.6,1.1,1.6]) m.box(0,y,.215,w/2,.006,.006,FM.steel,0,63); }};
// a microphone on a stand for the briefing room lectern side, a flag on a pole for the Chief
FURN.civ_flag={w:.5,d:.5,h:2.3,col:[[0,0,.12,.12,2.3]],build(m,o){ m.cyl(0,0,0,.16,.14,.05,10,FM.brass); m.tube([0,0,0],[0,2.25,0],.018,6,FM.brass); m.blob(0,2.28,0,.035,.035,.035,FM.brass,1,0,0);
  const C=fc(o.col||0x1f2a3a),G=fc(0xd9a62e); for(let i=0;i<6;i++){ const x=.05+i*.12,dz=.05*sin(i*1.3); m.box(x,1.4,dz,.06,.8,.008,C,.25*cos(i*1.3),3); } m.box(.38,1.75,.03,.1,.1,.009,G,0,3); }};
// the side of room a's walls that it shares with room b
CIV.sideTo=(c,a,b)=>{ const E=CIV.edge(c,a,b); return !E?null:E.hor?(E.yaw===0?'front':'back'):(E.yaw>0?'right':'left'); };
// an interview room: a table and two chairs, the mirror on the wall to the room behind it (ob), a camera in the corner
CIV.PO.interview=(c,id,ob,night)=>{ const tb=VL.mid(c,'table',id,0,{w:1.2,d:.8,col:0x6c6a66}); const chs=[]; if(tb) for(const s of [-1,1]){ const [x,z]=c.at(tb,0,s*.72); const ch=c.tryPut('chair',x,z,s>0?PI:0,{into:tb,col:0x2b3136,seat:0x3f4a52}); if(ch) chs.push(ch); }
  const ms=[ob!==null&&CIV.sideTo(c,id,ob),'back','left','right','front'].filter(Boolean); CIV.hangRead(c,'mirror',id,ms,1.0,{w:1.4,h:.8,frame:0x2b3136,ts:[.5,.35,.65]},'Look in the mirror',['You look at yourself. Somebody, somewhere, is looking back. Probably eating a biscuit.','You wave. Behind the glass, nobody waves back. Then, faintly, somebody does.']);
  CIV.wall(c,'filing',id,['left','right','back']); for(const s of ['front','back','left']) if(c.hang('civ_cctv',id,s,.1,min(2.6,c.H-.45))) break;
  if(!night&&chs.length===2&&c.chance(.75)&&CIV.left(c)>2){ c.sit(chs[0],0,{role:'Suspect',look:CIV.who(c,7+id,{}),lines:CIV.SAY.suspect}); c.sit(chs[1],0,{role:'Detective',look:CIV.who(c,8+id,CIV.U.det),lines:CIV.SAY.interview}); } else VL.seats(c,chs,1); };
// ---- the ground floor
CIV.PO.ground=c=>{ const {x0,x1,z0,z1}=c,k=c.core,D=c.D,night=c.hour<7||c.hour>=22; const zp=z1-min(5.2,max(4.2,D*.31)),zm=zp-min(4.4,max(3.6,D*.27)),zcB=zm-1.8;
  const A=CIV.rm(c,[x0,zp,x1,z1],CIV.PO.RT.public),C=CIV.rm(c,[x0,zcB,x1,zm],{name:'corridor',floor:'lino',wall:'grey',light:{kind:'panel',col:'neutral',k:1.3}});
  const S=k?CIV.rm(c,[k.x0,z0,x1,zcB],{name:k.lift?'lift lobby':'stairs',floor:'lino',wall:'grey',light:{kind:'panel',col:'neutral',k:1.25}}):null; if(S!==null) c.open(S,C);
  const mid=CIV.band(c,[x0,zm,x1,zp],[['interview',3.3],['obs',2.2,{opt:1}],['custody',null],['office',6.2],['interview',3.3,{opt:1}],['wc',2.2,{opt:1}]]);
  const back=CIV.band(c,[x0,z0,k?k.x0:x1,zcB],[['cell',null,{many:2.8,min:2.4}],['property',2.8],['wardens',3.6,{opt:1}]]);
  const RM={},all=[...mid,...back]; for(const p of all){ p.id=CIV.rm(c,p.r,CIV.PO.RT[p.type]); (RM[p.type]||(RM[p.type]=[])).push(p); }
  for(const p of all){ if(p.type==='cell') continue; if(p.type==='office'){ c.link(p.id,C,{door:true,w:.95}); continue; } if(p.type==='wc'&&p.r[1]>=zm-.01){ c.link(p.id,A,{door:true,w:.9}); continue; }
    c.link(p.id,C,{door:p.type==='custody'?false:true,w:p.type==='custody'?1.6:.95,at:p.type==='custody'?undefined:(p.r[0]+p.r[2])/2<(x0+x1)/2?p.r[2]-.75:p.r[0]+.75}); }
  // the staff door from the front office through to custody, at the front desk end: the only way on foot to the corridor, the lift and upstairs
  { const cu=RM.custody&&RM.custody[0],of0=RM.office&&RM.office[0]; if(cu) c.link(cu.id,A,{door:true,w:.95,at:of0?(of0.r[0]>=cu.r[2]-.01?cu.r[2]-.75:cu.r[0]+.75):(cu.r[0]+cu.r[2])/2}); }
  // the observation room looks into the interview room beside it through the mirror
  const iv=RM.interview?RM.interview[0]:null,ob=RM.obs?RM.obs[0]:null; if(iv&&ob&&CIV.edge(c,ob.id,iv.id)) c.link(ob.id,iv.id,{door:true,w:.85,at:(zm+zp)/2-.9});
  // the front counter: the desk sergeant behind glass, benches facing it, the wanted board
  const of=RM.office[0],ct=CIV.hatch(c,of.id,A,{h:1.08,d:.62,col:0x2b3136,top:FM.lgrey,stuff:true,y0:2.2,sign:0x23304a,speak:true,frame:0x6c7378,glass:true}); if(!ct) c.link(of.id,A,{door:true});
  const holds=[]; for(const d of c.doors) holds.push(CIV.hold(c,d.lx,(zp+z1)/2+.6,d.w/2+.45,(z1-zp)/2));
  const benches=[]; for(const s of ['back','left','right']) benches.push(...CIV.row(c,'bench',A,s,{gap:.9,pad:.6,max:s==='back'?6:2},{w:1.8,col:0x2b3136}));
  // rows of seats facing the counter between the doors, a ticket machine by the counter
  const wz=min(zp+2.0,z1-2.2); for(const [fx,fz] of [[.33,0],[.67,0],[.33,1.15]]){ const x=lerp(x0,x1,fx),z=wz+fz; if(z>z1-1.9) continue; const w_=c.tryPut('waiting',x,z,PI,{n:4,col:0x23304a}); if(w_) benches.push(w_); }
  for(const h of holds) c.drop(h);
  const wb=CIV.hangRead(c,'noticeboard',A,['back','left','right'],1.1,{w:1.6,ts:[.2,.8,.35,.65]},'Read the wanted posters',CIV.SAY.wanted); if(wb){ for(const dx of [-.5,0,.5]) CIV.above(c,wb,'civ_poster',1.2,{kind:'wanted',w:.3,h:.42},dx); }
  CIV.hangRead(c,'civ_leaflets',A,['back','left','right'],1.0,{ts:[.4,.6,.15,.85]},'Read the leaflets',CIV.SAY.notices);
  for(const kind of ['safety','map']) CIV.hangRead(c,'civ_poster',A,['left','right','back'],1.3,{kind,w:.55,h:.75,ts:[.5,.3,.7]});
  for(const t of [.5,.45,.55,.35,.65]) if(c.hang('clock',A,'back',t,min(2.6,c.H-.6))) break; CIV.bigPlant(c,A,['bl','br'],{keep:false});
  const sg=night?'Night sergeant':'Desk sergeant',menu=VL.menu('Front desk',()=>'“'+pick(night?CIV.SAY.deskShut:CIV.SAY.desk,R)+'”',[VL.free('Report a crime','A form, a pen on a chain',()=>{ UI.say(sg,pick(['Name of the culprit? “A man.” Description? “Manly.” Lovely. We’ll be in touch.','A crime, you say. Was it the gulls? It’s usually the gulls.','I’ve written it down. In pen. That means we’re serious.'],R),4200); return ''; }),
    VL.free('Ask about lost property','The drawer of single gloves',()=>{ UI.say(sg,pick(['We’ve got umbrellas, odd gloves, one false leg and a very old cheese. Any of those yours? No? Nobody’s ever claimed the cheese.','Describe it. Mm. Mm. No. We’ve got one like it but it’s purple and it’s a hat.','Lost property is in the basement. We haven’t got a basement. That’s how lost it is.'],R),4600); return ''; }),
    VL.free('Ask for directions','Pointed out with a biro',()=>{ UI.say(sg,pick(['Down the hill, left at the harbour, and if you reach the sea you’ve gone too far.','The hospital’s up in the Spires. Follow anybody limping.','Everything’s ten minutes from here. Except the volcano. Don’t go to the volcano.'],R),4200); return ''; }),
    VL.info('Hand yourself in','Not today, you’ve got things to do')]);
  if(ct){ const [tx,tz]=c.at(ct,-(ct.o.w||2)/2-.5,.75),tk=c.tryPut('ticketmachine',tx,tz,ct.yaw); let num=40+c.ri(0,30);
    if(tk) c.use(...c.at(tk,0,.55),{label:'Take a number',it:tk,r:1.0,act(){ sfx.click(); num++; UI.say('',`Ticket ${num}. The little screen says NOW SERVING: ${num-17}. Somebody behind you sighs on principle.`,3600); }});
    CIV.hangRead(c,'tvwall',A,['right','left'],1.55,{w:1.2,ts:[.5,.35,.65]},'Watch the appeals screen',['“HAVE YOU SEEN THIS GULL?” A photo of a gull. It could be any gull.','“Crimestoppers: call anonymously.” Then the number, then a picture of a man in a balaclava holding a lobster.','A slideshow of lost property. Slide 6 is a whole rowing boat.']);
    const ds=CIV.behind(c,ct,{role:sg,verb:'Speak to',look:CIV.who(c,1,CIV.U.sgt),menu,pose:'work'});
    const [bx,bz]=VL.front(c,ct,.45); VL.look(c,bx-.8,bz,'Ring the bell',['Ding. “I see you,” says the sergeant, writing something that isn’t about you.','Ding. A cop somewhere sighs on your behalf.'],{sfx:'ping',r:1.1}); }
  // the front desk office: desks, the radio, filing, the kettle
  const oid=of.id,OS=['back','left','right']; const d1=CIV.desk(c,oid,OS,{w:1.3,d:.65,phone:true}); CIV.wall(c,'filing',oid,OS); CIV.wall(c,'filing',oid,OS); const kt=CIV.wall(c,'kitchen',oid,OS,{w:1.2,sink:false,hob:false,upper:false}); if(kt) CIV.tea(c,...VL.front(c,kt,.45),{it:kt,who:''});
  CIV.hangRead(c,'board',oid,OS,1.15,{w:1.4,h:.9,kind:'cork'},'Read the duty roster',['Earlies, lates, nights. Someone’s name is on all three. Someone has drawn a little coffin next to it.','“SWAP REQUESTS TO THE SERGEANT IN WRITING.” Underneath, in writing: “No.”']);
  if(d1&&!night) c.sit(d1.chair,0,{role:'Clerk',look:CIV.who(c,2,CIV.U.clerk),lines:['I type up the statements. You would not believe what people say happened.','Forms, forms, forms. The forms have forms.','Lost property log: four umbrellas, one parrot. The parrot is not lost, he’s ours.','I’ve typed “the suspect was seen leaving with a lobster” three times this year. Different lobsters.'],pose:'sit'});
  // the custody suite: the custody desk facing the door, a bench for the arrested, the height chart and camera
  const cu=RM.custody?RM.custody[0]:null; if(cu){ const cid=cu.id,cr=c.R(cid),CS=['back','left','right','front'];
    const desk=VL.wall(c,'reception',cid,['front','back'],{w:min(3,cr.x1-cr.x0-1.6),gap:1.05,col:0x3f4a52,band:0x23304a,keep:false},[.5,.4,.6]);
    const bn=CIV.wall(c,'bench',cid,['left','right'],{w:1.6,col:0x2b3136},[.5,.3,.7]); const hc=CIV.hangRead(c,'civ_height',cid,['left','right','back'],0,{ts:[.25,.75,.5]},'Stand against the height chart',['You stand against the chart. One seventy-something. The camera flashes out of habit.','“Look straight at the camera. Don’t smile. You’re not on holiday.”']);
    for(const s of ['back','front','left']) if(c.hang('civ_cctv',cid,s,.08,min(2.6,c.H-.45))) break; CIV.hangRead(c,'noticeboard',cid,CS,1.15,{w:1.0},'Read the custody rules',['RULES OF CUSTODY: 1. No shouting. 2. No singing. 3. Especially no singing.','“Detainees will be offered a meal, a drink and a blanket. Not the good blanket.”']);
    if(desk){ CIV.behind(c,desk,{role:'Custody sergeant',look:CIV.who(c,3,CIV.U.sgt),lines:CIV.SAY.custody,pose:'work'},.45);
      if(c.chance(.7)&&!night){ const p=CIV.stand(c,desk,.4,-.4); if(p){ c.npc({role:'Detainee',look:CIV.who(c,4,{}),lines:CIV.SAY.booked,x:p[0],z:p[1],yaw:desk.yaw+PI}); const q=CIV.near(c,p[0]+.9,p[1]+.3); if(q) c.npc({role:'Police officer',look:CIV.who(c,5,CIV.U.warden),lines:CIV.SAY.escort,x:q[0],z:q[1],yaw:desk.yaw+PI}); } } }
    if(bn&&c.chance(.5)) CIV.sitAs(c,bn,0,{role:'Detainee',look:CIV.who(c,6,{}),lines:CIV.SAY.booked},CIV.hands); }
  // the interview room: a table, two chairs, the mirror; the room behind the mirror
  if(iv) CIV.PO.interview(c,iv.id,ob?ob.id:null,night);
  if(ob){ const dk=CIV.desk(c,ob.id,['left','right','back','front'],{w:1.0,d:.6,pc:1}); c.hang('screenwall',ob.id,'back',.5,1.4,{w:.9,h:.55,tint:[.6,.75,.8]}); if(dk&&!night&&c.chance(.7)) c.sit(dk.chair,0,{role:'Police officer',look:CIV.who(c,9,CIV.U.wardenD),lines:CIV.SAY.obs,pose:'sit'}); }
  // the cells: bars onto the corridor, an occupant or two
  const cells=RM.cell||[]; let ni=0; cells.forEach((p,i)=>{ const cot=CIV.PO.cell(c,p.id,C,i); if(cot&&c.chance(i===0?.85:.45)&&CIV.left(c)>2){ ni++; if(night||c.chance(.4)) c.sit(cot,0,{role:'Detainee',look:CIV.who(c,20+i,CIV.U.inmate),lines:night?CIV.SAY.asleepI:CIV.SAY.inmate}); else CIV.up(c,p.id,{role:'Detainee',look:CIV.who(c,20+i,CIV.U.inmate),lines:CIV.SAY.inmate}); } });
  const pr=RM.property?RM.property[0]:null; if(pr){ CIV.store(c,pr.id,{goods:'boxes',crates:2,max:3}); VL.look(c,...(VL.spot(c,pr.id)||[c.R(pr.id).x0+1,c.R(pr.id).z1-1]),'Look through the property bags',['Sealed bags: keys, a wallet, one shoe, a harmonica and a live crab (labelled “DO NOT OPEN”).','Each bag has a name. One just says “THE NOISY ONE”.'],{r:1.2}); }
  const wr=RM.wardens?RM.wardens[0]:null; if(wr){ const tb=VL.table(c,wr.id,{n:4}); CIV.row(c,'lockers',wr.id,'back',{gap:.05,max:2},{n:4,col:0x3f4a52}); const kt2=CIV.wall(c,'kitchen',wr.id,['left','right'],{w:1.2,sink:true,hob:false}); if(kt2) CIV.tea(c,...VL.front(c,kt2,.45),{it:kt2});
    if(tb&&tb.chairs) for(let i=0;i<min(2,tb.chairs.length);i++) if(c.chance(.6)&&CIV.left(c)>2) c.sit(tb.chairs[i],0,{role:'Police officer',look:CIV.who(c,30+i,CIV.U.wardenD),lines:CIV.SAY.warden}); if(tb) VL.seats(c,[tb],1); }
  for(const p of RM.wc||[]) CIV.wc(c,p.id);
  // people in the front office: complainants on the benches, witnesses waiting; wardens about; the lift lobby
  if(S!==null){ CIV.guide(c,S); VL.corners(c,'plant',S,{keep:false},['fl','fr']); }
  const seats=[]; for(const b of benches) for(let i=0;i<b.seats.length;i++) seats.push([b,i]); let n=0; const want=night?c.ri(0,2):round(2+6*c.busy);
  for(const [b,i] of seats){ if(n>=want||CIV.left(c)<3) break; if(c.rng()<.45) continue; n++; c.sit(b,i,{role:n%2?'Member of the public':'Witness',look:CIV.who(c,40+n,{old:c.chance(.3)}),lines:n%2?CIV.SAY.complain:CIV.SAY.wait}); }
  VL.seats(c,benches,.6);
  if(!night&&CIV.left(c)>1) CIV.up(c,A,{role:'Member of the public',look:CIV.who(c,60,{}),lines:CIV.SAY.complain},[x0+2,zp+1.6,x1-2,z1-1.2]);
  CIV.walk(c,C,{role:'Police officer',look:CIV.who(c,61,CIV.U.warden),lines:CIV.SAY.warden,spd:.8});
  if(night) CIV.up(c,C,{role:'Cleaner',look:CIV.who(c,62,CIV.U.cleaner),lines:CIV.SAY.cleanerP,pose:'work'});
  c.way(); };
// ---- Warden House upstairs
Object.assign(CIV.SAY,{
  whiteP:['“OPEN CASES: 14. SOLVED THIS WEEK: 1 (the goat).”','A list of suspects in three colours of marker. The green one ran out halfway through a name.','“REMINDER: the evidence fridge is NOT the lunch fridge.” Underlined twice. Then a third time, angrily.'],
  diBoard:['Photos of three men in yellow oilskins. Under each: “NO”.','A team photo from the inter-island tug of war. Everyone in it is falling over.','A postcard from the mainland: “Wish you were here. Not really. — Brenda (retired)”.'],
  incident:['OPERATION LIGHTHOUSE. Photos of the harbour at night, a tide table, a map with a pin in every pub.','A timeline in string: 21:04 the chips are bought. 21:06 the chips are gone. 21:07 the gull is seen “looking pleased”.','A list headed WITNESSES. Most of them are “a man”. One is “the man’s dog”.'],
  cctvP:['Grainy pictures of the harbour. A gull lands on a bin, looks straight at the camera, and walks off with a sandwich.','The ring road, the ferry ramp, the market. Nothing happens, very clearly, from six angles.','A man in a yellow oilskin crosses the square. Then another. Then four more. Nobody can tell them apart.'],
  analyst:['I’ve put every incident on the island into a spreadsheet. The spreadsheet thinks it’s the gulls.','Phone records, bank records, ferry tickets. Everyone on this island is very boring, which is suspicious.','I don’t do the chasing. I do the bit before the chasing where we know where to chase.'],
  evOff:['Everything in, everything signed, everything labelled. Even the cheese.','No, you can’t “just have a look”. Nobody just has a look.','That bag has been in here so long it has its own case number.','If it isn’t on the form, it isn’t in the room. If it’s on the form and not in the room, I start crying.'],
  kitchenP:['“WHOEVER IS TAKING THE MILK: WE KNOW. WE ARE DETECTIVES.”','A sign-up sheet for the pub quiz. The team name is “The Usual Suspects”. Of course it is.','“The kettle is not evidence. Stop bagging the kettle.”'],
  tissue:['A box of tissues, half used. This room has heard a lot of stories.','You take a tissue. You don’t need it. You feel better anyway.'],
  witness:['I only saw the back of him. It was a very guilty back.','I’ll tell you everything. It might take a while. I’ll start with my childhood.','Is this being recorded? Then I’d like to start again in a nicer voice.'],
  softDet:['Take your time. There’s tea. There’s always tea.','In your own words. Not mine. I already know my words.','The sofa is to make you comfortable. The camera is to make me comfortable.','I’m not here to judge. The judge is here to judge. I’m here to listen.'],
  showers:['Three showers, two working, one that just makes a noise like a sad horn.','A sign: “THIS IS NOT A LAUNDRY, SERGEANT.”'],
  kit:['Shelves of folded uniform shirts, helmets in sizes from “small” to “volcano”, hi-vis vests by the dozen.','Boxes of whistles, notebooks and the special pencils that write in the rain.','A shelf labelled LOST KIT: one boot, a helmet with a gull’s nest in it, a radio that only plays jazz.'],
  kitW:['Name? Size? Head size? Your head is a size, everybody’s head is a size.','New boots. Wear them in at home. Not on a raid.','We’ve run out of medium helmets. Everyone’s a large now. Lucky you.','Sign here for the torch. Sign here for the batteries. Sign here to say you signed.'],
  gymBoard:['FITNESS TEST: the bleep test, next Tuesday. Bring trainers. Bring dignity.','A chart of who’s run furthest on the treadmill this month. Somebody’s written “DEREK (punchbag)” at the top.','“Please wipe down the equipment. It’s a gym, not a sauna. The sauna is the radio room.”'],
  punch:['Thud. The bag sways a polite few centimetres.','You hit it. It hits you back, in the sense that your wrist hurts.','A cop in the corner says “keep your thumb outside your fist”. Too late.','Left, right, left. Derek the punchbag says nothing. Derek has seen it all.'],
  tread:['You run for a minute. The little screen says you’ve gone nowhere, very quickly.','Beep. You’ve burned four calories. About a third of a biscuit.'],
  weights:['You lift the bar once, put it down gently, and decide that counts.','The weights are labelled in kilos, pounds and, for one of them, “HEAVY”.'],
  diary:['The Chief’s diary: 9:00 budget. 10:00 budget. 11:00 shout about the budget. 12:00 lunch (not optional).','Thursday: “Mayor. Be polite.” Friday: “Mayor again. Try harder.”'],
  waitChief:['I’ve been summoned. Nobody gets summoned for good news.','I’m here for my review. I’ve practised my face. This is the face.','She said “pop in”. Nobody pops in. You enter, and then you wait to be told you can leave.','Third time this month. The chair outside her door has my shape in it now.'],
  photos:['The Chief shaking hands with three mayors, two ferry captains and a goat wearing a rosette.','Cinder Bay Police, 1962. Every one of them has a moustache, a helmet and a bicycle.'],
  slides:['Slide 14 of 90: “Gull Incidents, Year on Year”. The graph only goes up.','“Community Engagement”, with clip-art of a handshake. Two of the people in the photo are cops. One is a goat.','“BUDGET” in red, then a slide that just says “NO”.'],
  meeting:['This meeting could have been a notice on the board.','We’re on item two of forty. Item one was “apologies”.','I’ve drawn a very good boat in my notebook.','Any other business? Please say no. Please, somebody, say no.'],
  backdrop:['A navy backdrop covered in little gold shields: CINDER BAY POLICE, again and again, for the cameras.','The crest: a lighthouse, a gull and the motto “WE SAW THAT”.'],
  lectern:['You step up to the microphone. “No comment,” you say, to nobody. It feels great.','You tap the microphone. Somewhere in the building a cop flinches.','“We are following several lines of enquiry,” you tell the empty chairs. The chairs seem convinced.'],
  reporter:['Cinder Bay Gazette. Front page is either the gulls or the ferry. I’m hoping for a third thing.','They always say “no comment”. I write it down anyway. It’s still a comment, technically.','Is it true about the goat? Just nod.'],
  pressO:['Press conference at eleven. The statement is two lines long. I’ve rewritten it nine times.','Rule one of talking to the Gazette: never say “gull”. They’ll make it the headline.','The Gazette rang. They want a quote about the stolen anchor. I said “no comment”. That’s the headline now.','I write the appeals. “Have you seen this gull?” got four hundred calls. All of them had.'],
  radioOut:['Static, then: “…goat on the ring road, again, over.”','“Unit Two, what is your location?” “Lost.” “Copy that.”','A crackle, a seagull, and a man swearing gently at a hatchback.','“Control, suspicious package at the ferry terminal.” A pause. “It’s a sandwich. Stand down.”'],
  files:['A file marked “MISC” that is thicker than the island’s phone book.','“The Case of the Missing Lighthouse Keeper”. Solved: he was in the pub.','Every parking ticket since 1974, in boxes, in order of annoyance.'],
  menuBoard:['TODAY: Bacon roll. Full breakfast. Cake of the day (lemon). Tea (strong). Coffee (stronger).','“NO FRIED BREAD AFTER 11. THIS MEANS YOU, SERGEANT.”','“Salad available on request.” Nobody has ever requested it.'],
  cookShut:['Kitchen’s shut. There’s toast in the rest room if you’re desperate. You’re not that desperate.','We open at half six. Bacon by quarter to seven. That’s a promise and a threat.'],
  porterK:['Washing up. It’s all washing up. The food is just the bit before the washing up.','Don’t tell the cook I said so, but the cake’s from the shop.','Forty mugs a shift. Thirty-nine say “WORLD’S BEST COP”. Somebody’s lying.','The big pan soaks overnight. The big pan has been soaking since Easter.'],
  darts:['Thunk. Double top! No — the wall next to it. The wall is covered in little holes.','Treble twenty, single one, and one in the cork. Somewhere, a cop applauds sarcastically.','You throw. It bounces off the wire and rolls under the sofa. Tradition.'],
  pool:['You break. One ball goes in. Then the white. Then, somehow, the cue.','The cushions are dead and the table slopes towards the window. Home advantage.','A cop chalks your cue for you and says “go on then” in a way that means you won’t.'],
  tvP:['The football. Someone has a bet on. Everyone else has opinions.','A police drama. The cops shout at every mistake, and cheer when the detective gets the wrong man.','The news: the ferry is late. The weather: ash, then sun, then ash.'],
  team:['The Police Department five-a-side team, 1998 to now. Under it, a medal shaped like a gull.','“Cops vs Firefighters, charity football. Final score: undisclosed.”'],
  quiet:['A quiet room: two armchairs, a rug, a plant and a sign asking you to leave your radio outside.','It’s so quiet in here you can hear the clock. Then you can hear yourself thinking about the clock.'],
  rest:['Night shift. Back in an hour. Don’t wake me unless it’s on fire. Or the Chief.','Ten minutes’ kip. It’s been ten minutes since nine o’clock.','I’m not asleep. I’m resting my eyes in a professional capacity.','If the radio goes, I’m up like a shot. If it goes quietly, I’m not.'],
  club:['Off duty. That means I can say what I really think about the overtime rota. I won’t, though. Walls have ears. Cops have more.','The pool table’s been here longer than I have. So has the dent in it.','Last one to the canteen buys the teas. That’s the rule. Nobody remembers who made the rule.','Darts league tonight. We lost to the fire station last year. We don’t talk about the fire station.','I’ve been on nights all week. This sofa knows me better than my family does.'],
  lockerW:['Helmet, vest, radio, notebook, pencil, spare pencil. Ready.','Somebody’s nicked my left boot. Just the left one. Who wants one boot?','My locker’s got a photo of my cat in it. The cat outranks me at home.','Locker inspection Friday. I’ve hidden the biscuits in a boot. Not the missing boot.'],
  armSign:['A sign on the cage: “NOTHING LEAVES WITHOUT A SIGNATURE. NOT EVEN YOU, DEREK.”','Behind the mesh: batons, torches, radios on charge, a few rifles locked to the rack. All counted, all signed for.'],
});
// the rooms upstairs
Object.assign(CIV.PO.RT,{
  incident:{name:'incident room',floor:'greycarpet',wall:'sky',light:{kind:'panel',col:'neutral',k:1.4}},
  witness:{name:'witness suite',floor:'carpet',wall:'butter',light:{kind:'pendant',col:'warm',k:1.1,shade:0xc9b79a,n:[1,1]}},
  showers:{name:'showers',floor:'tile',wall:'white',light:{kind:'panel',col:'cool',k:1.3}},
  locker:(c,p)=>({name:p.n%2?'locker room (women)':'locker room',floor:'tile',wall:'grey',light:{kind:'tube',col:'cool',k:1.25}}),
  kit:{name:'kit store',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.2}},
  press:{name:'press room',floor:'bluecarpet',wall:'cream',light:{kind:'spot',col:'warm',k:1.25}},
  club:{name:'officers’ club',floor:'carpet',wall:'sage',light:{kind:'pendant',col:'warm',k:1.15,shade:0x2f5a4e}},
  quiet:{name:'quiet room',floor:'carpet',wall:'butter',light:{kind:'pendant',col:'warm',k:.9,shade:0xd9c3a0,n:[1,1]}},
  store:{name:'store',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.1}},
});
// pairs of desks back to back over an area (like VL.desks, the people left to the caller); returns the {desk,chair} sets
CIV.desks=(c,a,o={})=>{ const w=o.w||1.4,d=o.d||.7,bx=w/2+.08,bz=d+.9,sx=w+(o.gx??1.1),sz=2*d+(o.gz??2.0),out=[];
  const nx=max(1,floor((a[2]-a[0]+(o.gx??1.1))/sx)),nz=max(1,floor((a[3]-a[1]+.3)/sz));
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const x=a[0]+(a[2]-a[0])*(i+.5)/nx,z=a[1]+(a[3]-a[1])*(j+.5)/nz; if(!c.fitsBox(x,z,bx,bz,0)) continue;
    out.push(c.deskSet(x,z-d/2,PI,{w,d,...(o.desk||{})}),c.deskSet(x,z+d/2,0,{w,d,...(o.desk||{})})); } return out; };
// a desk out from a wall facing into the room: its chair between it and the wall, chairs for visitors in front (a boss's
// desk). o: {w, d, desk: desk options, vis: visitors' chairs (2)}. Returns {desk, chair, vis} or null
CIV.boss=(c,id,sides,o={},ts=[.5,.42,.58,.3,.7])=>{ const w=o.w||1.6,d=o.d||.8,nv=o.vis??2,D=d+(nv?1.9:1.1);
  for(const s of [].concat(sides)) for(const t of ts){ const [x,z,y]=c.wallPos('desk',id,s,t,{d:D}); if(!c.fitsBox(x,z,w/2+.12,D/2,y)) continue;
    const S=sin(y),C=cos(y),P=(k,e=0)=>[x+S*k+C*e,z+C*k-S*e],[dx,dz]=P(-D/2+1.05+d/2),set=c.deskSet(dx,dz,y+PI,{w,d,...(o.desk||{})}),vis=[];
    if(nv) for(const e of nv===1?[0]:[-.45,.45]){ const [vx,vz]=P(-D/2+1.05+d+.5,e); vis.push(c.put('chair',vx,vz,y+PI,{col:o.visCol??0x6b4630,seat:o.seat??0x6a2a22})); }
    return {...set,vis}; } return null; };
// throwing punches at a bag
CIV.punch=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*4+q.off*9,a=max(0,sin(t)),b=max(0,sin(t+PI)); P.ra=-1.0-.5*a; P.rf=-1.8+1.6*a; P.la=-1.0-.5*b; P.lf=-1.8+1.6*b; P.tx=.12; P.ty=.15*(a-b); };
// rows of chairs facing a board (or another flat piece) on an inside wall: the briefing room, the press room.
// o: {piece, kind, bw, bh, y, label, lines, col, seat, front: metres kept clear before the board}. Returns {board, chairs, side}
CIV.PO.rows=(c,id,o={})=>{ const r=c.R(id),S=[...CIV.inner(c,id,['left','right']),...CIV.inner(c,id,['back','front'])]; let bd=null,side=null;
  for(const s of S){ bd=CIV.hangRead(c,o.piece||'board',id,s,o.y??1.0,{w:o.bw||2.4,h:o.bh||1.2,kind:o.kind||'map',ts:[.5,.42,.58]},o.label,o.lines); if(bd){ side=s; break; } }
  if(!bd) return {board:null,chairs:[],side:null};
  const yaw={back:PI,front:0,left:-PI/2,right:PI/2}[side],alongX=side==='back'||side==='front',sx=alongX?.62:1.05,sz=alongX?1.05:.62,f=o.front??2.6;
  const a=side==='back'?[r.x0+.7,r.z0+f,r.x1-.7,r.z1-.8]:side==='front'?[r.x0+.7,r.z0+.8,r.x1-.7,r.z1-f]:side==='left'?[r.x0+f,r.z0+.7,r.x1-.8,r.z1-.7]:[r.x0+.8,r.z0+.7,r.x1-f,r.z1-.7];
  const n=alongX?max(1,floor((a[2]-a[0])/sx+1e-6)):max(1,floor((a[3]-a[1])/sz+1e-6));
  const chairs=CIV.grid(c,'chair',a,yaw,sx,sz,(i,j)=>{ const k=alongX?i:j; return n>=7&&k===floor(n/2)?null:{col:o.col||0x3f4a52,seat:o.seat||0x23304a}; });
  return {board:bd,chairs,side}; };
// a lectern before a board, off to one side (dx) or in the middle; whoever speaks stands between it and the board
CIV.PO.lectern=(c,bd,dxs=[1.75,-1.75])=>{ for(const dx of [].concat(dxs)){ const [x,z]=c.at(bd,dx,1.25),ln=c.tryPut('lectern',x,z,bd.yaw+PI); if(ln) return ln; } return null; };
// a crest backdrop for the press room: navy, covered in little gold shields
FURN.civ_backdrop={w:3,d:.04,h:1.6,col:false,flat:true,build(m,o){ const w=o.w||3,h=o.h||1.6,B=fc(o.col||0x1f2a3a),G=fc(0xd9a62e); m.box(0,0,0,w/2,h,.015,B,0,63);
  for(let i=0,y=.22;y<h-.18;y+=.36,i++) for(let x=-w/2+.24+(i%2?.18:0);x<w/2-.16;x+=.36){ m.box(x,y,.016,.06,.08,.002,G,0,1); m.box(x,y-.035,.016,.035,.035,.002,G,0,1); } }};
CIV.PO.F={
  // the detectives' open-plan office: case boards on the inside walls, desks back to back down the middle
  cid(c,id){ const r=c.R(id),S=CIV.sides(c,id),day=c.hour>=7.5&&c.hour<20;
    for(const t of [.18,.5,.82]) CIV.hangRead(c,'board',id,S,1.0,{w:2.0,h:1.1,kind:'cork',ts:[t,t+.07,t-.07]},'Study the case board',CIV.SAY.caseboard);
    CIV.hangRead(c,'board',id,S,1.0,{w:1.6,h:1.0,kind:'white',ts:[.34,.66,.5]},'Read the whiteboard',CIV.SAY.whiteP);
    for(let i=0;i<3;i++) CIV.wall(c,'filing',id,S,{},[.04,.96,.1,.9,.16,.84]); CIV.wall(c,'copier',id,S,{},[.9,.1,.8,.2]);
    const wt=CIV.wall(c,'watercooler',id,S,{},[.95,.05,.88,.12]); if(wt) CIV.on(c,wt,'Have a cup of water',{r:1.1,act(){ sfx.click(); const h=VL.freeHeal(2); if(h) UI.toast(`+${h} health`); UI.say('',pick(['Cold, and it tastes faintly of the bottle.','You drink it standing up, like a detective.'],R),2600); }});
    const sets=CIV.desks(c,[r.x0+.9,r.z0+1.0,r.x1-.9,r.z1-1.0],{w:1.3,d:.7,desk:{papers:true}}); let n=0;
    for(const s of sets){ if(!s.chair) continue; if(c.rng()<(day?.5:.12)&&CIV.left(c)>4){ n++; c.sit(s.chair,0,{role:'Detective',look:CIV.who(c,100+n,CIV.U.det),lines:CIV.SAY.det}); } }
    VL.seats(c,sets,.35); VL.corners(c,'plant',id,{keep:false}); if(day) CIV.up(c,id,{role:'Detective sergeant',look:CIV.who(c,99,CIV.U.det),lines:CIV.SAY.det}); },
  // the inspector's office: a desk facing the door, bookcase, board
  di(c,id){ const S=CIV.sides(c,id),inn=CIV.inner(c,id),day=c.hour>=8&&c.hour<19;
    CIV.hangRead(c,'board',id,inn.length?inn:S,1.1,{w:1.2,h:.8,kind:'cork'},'Look at the inspector’s board',CIV.SAY.diBoard); CIV.hangRead(c,'picture',id,S,1.4,{w:.6,h:.45,ts:[.2,.8]});
    const b=CIV.boss(c,id,['front','left','right','back'],{w:1.5,d:.75,desk:{lamp:true,phone:true,col:0x6b4630}});
    CIV.wall(c,'bookcase',id,inn.length?inn:S,{w:1.0,n:5},[.85,.15,.7,.3]); CIV.wall(c,'filing',id,inn.length?inn:S,{},[.1,.9,.2,.8]); VL.corners(c,'plant',id,{keep:false});
    if(b&&day&&c.chance(.85)) c.sit(b.chair,0,{role:'Detective inspector',look:CIV.who(c,130,{...CIV.U.det,top:0x5a4a3a}),lines:CIV.SAY.di}); if(b) VL.seats(c,[b.chair,...b.vis],1); },
  // the major incident room: the big board, a long table
  incident(c,id){ const r=c.R(id),S=CIV.sides(c,id),day=c.hour>=8&&c.hour<21;
    CIV.hangRead(c,'board',id,S,1.0,{w:2.4,h:1.2,kind:'cork',ts:[.5,.3,.7]},'Study the incident board',CIV.SAY.incident);
    CIV.hangRead(c,'board',id,S,1.0,{w:1.6,h:1.1,kind:'map',ts:[.5,.25,.75]},'Look at the map',CIV.SAY.map);
    CIV.hangRead(c,'screenwall',id,S,1.15,{w:1.5,h:.85,text:1,ts:[.5,.3,.7]},'Watch the screen',CIV.SAY.cctvP);
    CIV.wall(c,'filing',id,S,{},[.06,.94,.12,.88]); CIV.wall(c,'copier',id,S,{},[.9,.1,.8,.2]);
    const w=min(4.2,r.x1-r.x0-3.0),tb=w>=2.4?VL.mid(c,'longtable',id,0,{w,col:0x8a7a63}):VL.table(c,id,{n:4});
    if(tb&&tb.seats){ let n=0; tb.seats.forEach((s,i)=>{ if(day&&c.rng()<.35&&CIV.left(c)>3){ n++; c.sit(tb,i,{role:n%2?'Detective':'Analyst',look:CIV.who(c,140+n,n%2?CIV.U.det:CIV.U.clerk),lines:n%2?CIV.SAY.det:CIV.SAY.analyst}); } }); VL.seats(c,[tb],.5); }
    else if(tb) VL.seats(c,[tb],.6); },
  // the evidence store: shelves of bagged and boxed things, the officer's desk
  evidence(c,id){ const day=c.hour>=8&&c.hour<18,dk=CIV.desk(c,id,['back','left','right','front'],{w:1.1,d:.6}),sh=CIV.store(c,id,{goods:'boxes',crates:2,max:3});
    if(sh[0]) CIV.lookAt(c,sh[0],'Look at the evidence',CIV.SAY.evidence,{r:1.2}); if(dk&&day) c.sit(dk.chair,0,{role:'Evidence officer',look:CIV.who(c,131,CIV.U.wardenD),lines:CIV.SAY.evOff}); },
  kitchen(c,id){ const S=CIV.sides(c,id); CIV.hangRead(c,'noticeboard',id,S,1.15,{w:.9},'Read the notices',CIV.SAY.kitchenP);
    const kt=CIV.wall(c,'kitchen',id,S,{w:min(2.2,CIV.span(c,id,S[0])-.6),sink:true,hob:false,upper:!CIV.outer(c,id,S[0])}); if(kt) CIV.tea(c,...CIV.at(c,kt,0,.45),{it:kt});
    CIV.wall(c,'fridge',id,S,{},[.9,.1,.8,.2]); const tb=VL.table(c,id,{n:2,w:.8,d:.7}); if(tb) VL.seats(c,[tb],1);
    if(c.chance(.5)&&CIV.left(c)>2) CIV.up(c,id,{role:'Detective',look:CIV.who(c,132,CIV.U.det),lines:CIV.SAY.det}); },
  interview(c,id){ CIV.PO.interview(c,id,null,c.hour<7||c.hour>=22); },
  // the soft interview room for witnesses: a sofa, an armchair, tissues, a camera in the corner
  witness(c,id){ const S=CIV.sides(c,id),day=c.hour>=8&&c.hour<20; CIV.hangRead(c,'picture',id,S,1.35,{w:.8,h:.55}); for(const s of ['front','back','left']) if(c.hang('civ_cctv',id,s,.1,min(2.6,c.H-.45))) break;
    // sofa, coffee table and armchair facing it make a set 2.9 m deep: in a narrow room it goes on a short wall and runs down the room,
    // so there is a way past it on both sides
    const r=c.R(id),across=s=>s==='left'||s==='right'?r.x1-r.x0:r.z1-r.z0,S2=[...S.filter(s=>across(s)>=3.85),...S.filter(s=>across(s)<3.85)];
    const sf=CIV.wall(c,'sofa',id,S2,{n:2,col:0x6a7f8a},[.5,.4,.6]),ct=sf?c.tryPut('coffeetable',...c.at(sf,0,.88),sf.yaw,{into:sf,w:.9,d:.5,mag:true}):null;
    // the armchair across the table from the sofa, unless that leaves no way past the set: then beside the sofa's end, turned to the table
    let ac=null; if(sf){ const fx=sin(sf.yaw),fz=cos(sf.yaw),deep=abs(fx)>.5?(fx>0?r.x1-sf.x:sf.x-r.x0):(fz>0?r.z1-sf.z:sf.z-r.z0);
      if(deep-2.4>=.95) ac=c.tryPut('armchair',...c.at(sf,0,1.98),sf.yaw+PI,{col:0x8a6a4a}); if(!ac) ac=c.tryPut('armchair',...c.at(sf,-1.34,.6),sf.yaw+PI/2,{col:0x8a6a4a}); }
    if(ct) VL.look(c,...c.at(ct,.85,0),'Take a tissue',CIV.SAY.tissue,{it:ct,r:1.1}); VL.corners(c,'plant',id,{keep:false});
    if(sf&&ac&&day&&c.chance(.5)&&CIV.left(c)>2){ CIV.sitAs(c,sf,0,{role:'Witness',look:CIV.who(c,133,{}),lines:CIV.SAY.witness},CIV.hands); c.sit(ac,0,{role:'Detective',look:CIV.who(c,134,CIV.U.det),lines:CIV.SAY.softDet}); }
    VL.seats(c,[sf,ac].filter(Boolean),1); },
  wc(c,id){ CIV.wc(c,id); },
  showers(c,id){ const S=CIV.sides(c,id); let sh=[]; for(const s of S){ sh=CIV.row(c,'shower',id,s,{gap:.08,max:3}); if(sh.length) break; }
    const b=CIV.wall(c,'basin',id,S,{},[.5,.3,.7]); if(b) VL.above(c,b,'mirror',1.15,{w:.5,h:.6}); const bn=VL.mid(c,'bench',id,0,{w:1.4})||VL.mid(c,'bench',id,PI/2,{w:1.4}); if(bn) VL.seats(c,[bn],1);
    if(sh[0]) VL.lookAt(c,sh[0],'Look in the showers',CIV.SAY.showers); },
  locker(c,id){ const S=CIV.sides(c,id),inn=CIV.inner(c,id),lc=CIV.sp(c,[0x3f4a52,0x5d7a7a,0x6b5a45],id);
    CIV.hangRead(c,'mirror',id,S,1.0,{w:.6,h:.9,ts:[.5,.3,.7]}); const L=[]; for(const s of inn.length?inn:S) L.push(...CIV.row(c,'lockers',id,s,{gap:.04,max:5},{n:4,col:lc}));
    const bs=[]; for(const dz of [-.75,.75]){ const b=VL.mid(c,'bench',id,dz<0?PI:0,{w:1.8,dz,back:false}); if(b) bs.push(b); }
    if(L[0]) CIV.lookAt(c,L[0],'Look at the lockers',CIV.SAY.lockers,{r:1.2});
    if(bs[0]&&c.chance(.55)&&CIV.left(c)>2) c.sit(bs[0],0,{role:'Police officer',look:CIV.who(c,150+id,CIV.U.wardenD),lines:CIV.SAY.lockerW}); if(c.chance(.6)) CIV.up(c,id,{role:'Police officer',look:CIV.who(c,151+id,CIV.U.warden),lines:CIV.SAY.lockerW});
    VL.seats(c,bs,1); },
  // the armoury: a wire cage over a counter onto the corridor, racks behind it, the armourer
  armoury(c,id,P){ const ct=CIV.hatch(c,id,P.H,{h:1.05,d:.6,col:0x5b6266,top:FM.steel,y0:2.15,sign:0x8a2f22,mesh:true}); if(!ct) c.link(id,P.H,{door:0x8d9294,w:.95});
    for(const s of ['back','left','right']) for(const [f,t] of [[0,.46],[.54,1]]) CIV.row(c,'civ_gunrack',id,s,{gap:.15,max:2,from:f,to:t},{w:1.3});
    CIV.wall(c,'shelf',id,['left','right','back'],{w:1.0,d:.45,h:1.9,goods:'boxes',col:FM.steel}); CIV.wall(c,'workbench',id,['left','right','back'],{w:1.6},[.5,.3,.7]); VL.corners(c,'safe',id,{keep:false},['bl','br','lb','rb']);
    if(ct){ CIV.behind(c,ct,{role:'Armourer',look:CIV.who(c,160,CIV.U.wardenD),lines:CIV.SAY.armourer,pose:'work'}); CIV.lookAt(c,ct,'Look into the armoury',CIV.SAY.armSign,{r:1.2,dx:.6}); } },
  kit(c,id){ const day=c.hour>=7&&c.hour<19,sh=CIV.store(c,id,{goods:'folded',crates:1,max:3}); VL.mid(c,'rack',id,PI/2,{w:1.4})||VL.mid(c,'rack',id,0,{w:1.4});
    if(sh[0]) CIV.lookAt(c,sh[0],'Look at the kit',CIV.SAY.kit,{r:1.2}); if(day&&c.chance(.6)) CIV.up(c,id,{role:'Stores officer',look:CIV.who(c,162,CIV.U.wardenD),lines:CIV.SAY.kitW}); },
  gym(c,id){ const r=c.R(id),S=CIV.sides(c,id),inn=CIV.inner(c,id),W=inn.length?inn:S;
    CIV.hangRead(c,'mirror',id,W,.3,{w:2.4,h:1.7,ts:[.5,.3,.7]}); CIV.hangRead(c,'noticeboard',id,S,1.25,{w:.9,ts:[.15,.85,.3,.7]},'Read the fitness notices',CIV.SAY.gymBoard);
    VL.rug(c,id,{w:min(3.6,r.x1-r.x0-4),d:min(2.6,r.z1-r.z0-3),col:0x2f4f7a});
    const tm=[]; for(let i=0;i<2;i++){ const t=CIV.wall(c,'treadmill',id,W,{},[.1,.9,.2,.8]); if(t) tm.push(t); }
    const bp=CIV.wall(c,'benchpress',id,S,{},[.5,.35,.65,.2,.8]),wt=CIV.wall(c,'weights',id,S,{},[.3,.7,.5,.15,.85]); CIV.wall(c,'weights',id,S,{},[.7,.3,.85,.15]); CIV.wall(c,'benchpress',id,S,{},[.2,.8,.35,.65]);
    const gb=CIV.wall(c,'bench',id,S,{w:1.6,col:0x2b3136},[.5,.3,.7]); CIV.cooler(c,CIV.wall(c,'watercooler',id,S,{},[.95,.05,.9,.1]),['You drain the cup in one go, like the cops do between sets. Then you crush it, like the cops do.','The cooler glugs. Somebody on the treadmill grunts at it, encouragingly.']); if(gb) VL.seats(c,[gb],1);
    const pb=[]; for(const dx of [-2.4,2.4,-1.2,1.2]){ if(pb.length>=2) break; const p=c.tryPut('punchbag',(r.x0+r.x1)/2+dx,(r.z0+r.z1)/2,0,{col:0x8a2f22}); if(p) pb.push(p); }
    for(const p of pb) c.use(...c.at(p,0,.75),{label:'Hit the punchbag',it:p,r:1.0,act(){ sfx.punch(); UI.say('',pick(CIV.SAY.punch,R),2800); }});
    if(tm[0]) VL.lookAt(c,tm[0],'Run on the treadmill',CIV.SAY.tread,{d:.3}); if(wt) VL.lookAt(c,wt,'Lift the weights',CIV.SAY.weights);
    if(pb[0]&&CIV.left(c)>1&&c.chance(c.hour>=6&&c.hour<23?.75:.2)){ const [x,z]=c.at(pb[0],0,-.62); if(c.canStand(x,z,.24)) c.npc({role:'Police officer',look:CIV.who(c,161,CIV.U.gym),lines:CIV.SAY.gym,x,z,yaw:pb[0].yaw,pose:'stand',poseFn:CIV.punch}); }
    if(bp&&CIV.left(c)>1&&c.chance(.5)) CIV.facing(c,bp,{role:'Police officer',look:CIV.who(c,163,CIV.U.gym),lines:CIV.SAY.gym,pose:'work'},.5); },
  pa(c,id){ const S=CIV.sides(c,id),day=c.hour>=8&&c.hour<18; CIV.hangRead(c,'picture',id,S,1.4,{w:.7,h:.5}); CIV.hangRead(c,'board',id,S,1.15,{w:1.0,h:.7,kind:'white'},'Read the Chief’s diary',CIV.SAY.diary);
    const dk=CIV.desk(c,id,S,{w:1.3,d:.65,phone:true,lamp:true}); CIV.wall(c,'filing',id,S,{},[.9,.1,.8,.2]); const wt=CIV.wall(c,'waiting',id,S,{n:2,col:0x23304a},[.5,.3,.7]);
    VL.corners(c,'plant',id,{keep:false}); if(dk&&day) c.sit(dk.chair,0,{role:'Chief’s secretary',look:CIV.who(c,170,CIV.U.clerk),lines:CIV.SAY.pa});
    if(wt){ if(day&&c.chance(.45)&&CIV.left(c)>2) c.sit(wt,0,{role:'Police officer',look:CIV.who(c,172,CIV.U.wardenD),lines:CIV.SAY.waitChief}); VL.seats(c,[wt],1); } },
  // the Chief Warden's office: the big desk facing the door with the flags behind it, the portrait, the trophies, a sofa
  chief(c,id){ const S=CIV.sides(c,id),inn=CIV.inner(c,id),W=inn.length?inn:S,day=c.hour>=8&&c.hour<19;
    CIV.hangRead(c,'picture',id,W,1.25,{w:.9,h:1.15,frame:0xb08a3a},'Look at the portrait',CIV.SAY.portrait); CIV.hangRead(c,'picture',id,S,1.4,{w:.7,h:.5,ts:[.2,.8,.3,.7]},'Look at the photographs',CIV.SAY.photos);
    const b=CIV.boss(c,id,['front','back','left','right'],{w:1.8,d:.85,desk:{lamp:true,phone:true,col:0x6b4630,pc:0,papers:true}});
    if(b) for(const s of [-1,1]){ const [x,z]=c.at(b.desk,s*1.3,.75); c.tryPut('civ_flag',x,z,b.desk.yaw,{col:s<0?0x1f2a3a:0x8a2f22}); }
    const tc=CIV.wall(c,'cabinet',id,W,{goods:'jewels',col:0x6b4630,w:1.0},[.5,.3,.7]); if(tc) CIV.lookAt(c,tc,'Look at the trophy cabinet',CIV.SAY.trophy,{r:1.2});
    CIV.wall(c,'bookcase',id,W,{w:1.0,n:5},[.2,.8,.35,.65]); const sf=CIV.wall(c,'sofa',id,S,{n:2,col:0x6a2a22},[.5,.35,.65]);
    if(sf){ c.tryPut('coffeetable',...c.at(sf,0,.88),sf.yaw,{into:sf,w:.9,d:.5,mag:true}); VL.seats(c,[sf],1); } VL.rug(c,id,{col:0x6a2a22}); CIV.bigPlant(c,id,undefined,{keep:false});
    if(b&&day&&c.chance(.85)) c.sit(b.chair,0,{role:'Police Chief',look:CIV.who(c,171,CIV.U.chief),lines:CIV.SAY.chief}); if(b) VL.seats(c,[b.chair,...b.vis],1); },
  meeting(c,id){ const r=c.R(id),S=CIV.sides(c,id),day=c.hour>=9&&c.hour<17;
    CIV.hangRead(c,'screenwall',id,S,1.1,{w:1.8,h:1.0,text:1,ts:[.5,.4,.6]},'Read the presentation',CIV.SAY.slides); CIV.hangRead(c,'picture',id,S,1.4,{w:.8,h:.55,ts:[.2,.8]});
    for(const s of S) if(c.hang('clock',id,s,.5,min(2.3,c.H-.6))) break;
    const w=clamp(r.x1-r.x0-3.2,2.4,4.8),tb=VL.mid(c,'longtable',id,0,{w,col:0x6b4630})||VL.mid(c,'longtable',id,PI/2,{w:clamp(r.z1-r.z0-3.2,2.4,4.8),col:0x6b4630});
    if(tb){ const on=day&&c.chance(.6); let n=0; tb.seats.forEach((s,i)=>{ if(on&&c.rng()<.55&&n<6&&CIV.left(c)>3){ n++; c.sit(tb,i,{role:n===1?'Superintendent':'Police officer',look:CIV.who(c,180+n,n===1?CIV.U.chief:n%2?CIV.U.wardenD:CIV.U.det),lines:CIV.SAY.meeting}); } }); VL.seats(c,[tb],.6); }
    VL.corners(c,'plant',id,{keep:false}); },
  // the press room: the crest backdrop, a lectern between two flags, rows of chairs for the Gazette
  press(c,id){ const B=CIV.PO.rows(c,id,{piece:'civ_backdrop',bw:3.0,bh:1.6,y:.75,label:'Look at the backdrop',lines:CIV.SAY.backdrop,col:0x23304a,seat:0x8a2f22,front:2.9}),bd=B.board;
    if(bd){ for(const s of [-1,1]){ const [x,z]=c.at(bd,s*1.85,.45); c.tryPut('civ_flag',x,z,bd.yaw,{col:s<0?0x1f2a3a:0x8a2f22}); }
      const ln=CIV.PO.lectern(c,bd,[0,.5,-.5]); if(ln) c.use(...c.at(ln,0,.6),{label:'Speak at the lectern',it:ln,r:1.0,act(){ sfx.click(); UI.say('',pick(CIV.SAY.lectern,R),3600); }}); }
    const on=(c.hour>=10.5&&c.hour<12)||(c.hour>=15.5&&c.hour<16.5),day=c.hour>=8&&c.hour<19,k=on?.3:day?.06:0; let n=0; for(const ch of B.chairs){ if(CIV.left(c)<6||n>=(on?9:2)) break; if(c.rng()<k){ n++; c.sit(ch,0,{role:'Reporter',look:CIV.who(c,190+n,{}),lines:CIV.SAY.reporter}); } }
    if((on||day&&c.chance(.25))&&bd){ const p=CIV.near(c,...c.at(bd,-2.6,1.4)); if(p) c.npc({role:'Press officer',look:CIV.who(c,189,CIV.U.clerk),lines:CIV.SAY.pressO,x:p[0],z:p[1],yaw:bd.yaw,pose:'stand'}); }
    VL.seats(c,B.chairs,.4); },
  // the control room: the map, the camera screens, the radio desks
  radio(c,id){ const S=CIV.sides(c,id),inn=CIV.inner(c,id),W=inn.length?inn:S;
    CIV.hangRead(c,'board',id,W,1.0,{w:2.4,h:1.2,kind:'map',ts:[.5,.3,.7]},'Look at the map',CIV.SAY.map);
    for(let i=0;i<2;i++) CIV.hangRead(c,'screenwall',id,S,1.5,{w:1.2,h:.7,tint:[.5,1,.7],ts:[.2,.8,.35,.65]},'Watch the cameras',CIV.SAY.cctvP);
    const sets=[]; for(let i=0;i<3;i++){ const d=CIV.desk(c,id,S,{w:1.3,d:.7,phone:true},[.2,.8,.5,.35,.65]); if(d) sets.push(d); }
    sets.forEach((s,i)=>{ if((i<2||c.chance(.5))&&CIV.left(c)>2) c.sit(s.chair,0,{role:'Radio operator',look:CIV.who(c,195+i,CIV.U.wardenD),lines:CIV.SAY.poRadio}); });
    if(sets[0]) VL.look(c,...c.at(sets[0].desk,.95,1.1),'Listen to the radio',CIV.SAY.radioOut,{r:1.2,sfx:'tick'}); VL.seats(c,sets,1); },
  // records: filing round the walls, rows of shelving full of archive boxes
  records(c,id,P){ const r=c.R(id),day=c.hour>=8&&c.hour<18,cor=r.z1<=P.zc+.01?'front':'back';
    for(const s of ['left','right']) CIV.row(c,'filing',id,s,{gap:.03,max:8,pad:.5});
    const dk=CIV.desk(c,id,[VL.opp[cor],cor],{w:1.3,d:.65},[.25,.75,.5]);
    const a=cor==='front'?[r.x0+1.4,r.z0+.9,r.x1-1.4,r.z1-2.1]:[r.x0+1.4,r.z0+2.1,r.x1-1.4,r.z1-.9],rows=CIV.grid(c,'shelf',a,PI/2,1.75,1.95,{w:1.8,d:.6,h:min(2.2,c.H-.4),double:true,goods:'boxes',col:FM.steel});
    if(rows[0]) VL.lookAt(c,rows[0],'Look through the files',CIV.SAY.files,{r:1.2}); if(dk&&day) c.sit(dk.chair,0,{role:'Records clerk',look:CIV.who(c,198,CIV.U.clerk),lines:CIV.SAY.records}); },
  store(c,id){ CIV.store(c,id,{goods:'boxes',crates:2}); },
  // the canteen kitchen: the servery counter onto the canteen next door, the cooking line behind
  ckitchen(c,id,P,p,all){ const r=c.R(id),can=all.find(q=>q.type==='canteen'&&CIV.edge(c,id,q.id)),open=c.hour>=6.5&&c.hour<22;
    const ct=can?CIV.hatch(c,id,can.id,{h:1.0,d:.66,col:FM.steel,top:FM.steel,stuff:true,till:true,y0:2.2,sign:0x2f6f73,frame:0x8d9294,gap:1.0,gapAt:'lo'}):null; P.serv=ct;
    const E=can?CIV.edge(c,id,can.id):null; c.link(id,P.H,{door:true,w:.95,at:E&&E.L>r.x0+.1?r.x0+.8:r.x1-.8});
    const S=CIV.sides(c,id).filter(s=>!can||CIV.sideTo(c,id,can.id)!==s); CIV.hangRead(c,'noticeboard',id,S,1.3,{w:.8},'Read the hygiene notices',['“WASH YOUR HANDS. THEN WASH THEM AGAIN. THEN THE OTHER ONE.”','The fridge temperatures, written down every morning in a different handwriting. The last one just says “cold”.']);
    const k1=CIV.wall(c,'kitchen',id,S,{w:2.4,hob:true,sink:false,upper:false}); CIV.wall(c,'kitchen',id,S,{w:1.6,hob:false,sink:true,upper:false}); CIV.wall(c,'range',id,S,{w:1.4}); CIV.wall(c,'fridge',id,S,{},[.9,.1,.8,.2]); CIV.wall(c,'shelf',id,S,{w:1.0,d:.45,h:1.8,goods:'cans',col:FM.steel},[.1,.9]);
    const menu=VL.menu('Canteen',()=>open?'“Tea? Bacon roll? It’s always both.”':'“'+pick(CIV.SAY.cookShut,R)+'”',()=>open?[VL.food('Mug of tea',1,6,'Strong enough to stand a truncheon in.'),VL.food('Bacon roll',4,25,'Brown sauce, unless you say otherwise. Nobody says otherwise.'),VL.food('Full breakfast',9,60,'Eggs, beans, bacon, sausage, fried bread. Ready for anything.'),VL.food('Cake of the day',3,15,'Lemon. It is always lemon.'),VL.info('Salad','Available on request. Request denied.')]:[VL.info('Kitchen shut','Back at half six')]);
    if(ct){ if(open) CIV.behind(c,ct,{role:'Cook',verb:'Order from',look:CIV.who(c,210,CIV.U.cook),lines:CIV.SAY.cook,menu,pose:'work'}); else VL.on(c,ct,'Look at the servery',{r:1.2,act(){ UI.say('',pick(CIV.SAY.cookShut,R),3200); }}); }
    if(open&&k1&&c.chance(.6)&&CIV.left(c)>1){ const q=CIV.stand(c,k1,.38); if(q) c.npc({role:'Kitchen porter',look:CIV.who(c,211,CIV.U.cook),lines:CIV.SAY.porterK,x:q[0],z:q[1],yaw:k1.yaw+PI,pose:'work'}); } },
  canteen(c,id,P){ const S=CIV.sides(c,id),meal=VL.busy.meals(c.hour),open=c.hour>=6.5&&c.hour<22;
    CIV.hangRead(c,'board',id,S,1.45,{w:1.2,h:.8,kind:'black',ts:[.1,.9,.2,.8]},'Read the menu board',CIV.SAY.menuBoard); for(const s of S) if(c.hang('clock',id,s,.5,min(2.4,c.H-.6))) break;
    CIV.hangRead(c,'noticeboard',id,S,1.2,{w:1.0,ts:[.65,.35]},'Read the noticeboard',CIV.SAY.notices);
    const tbs=c.tables(id,{n:4,w:1.2,d:.8,sx:2.5,sz:2.3,margin:.9,col:0xd9c3a0,chairCol:0x2f6f73}); VL.corners(c,'plant',id,{keep:false},['fl','fr','bl','br']);
    let n=0; for(const t of tbs) for(const ch of t.chairs){ if(CIV.left(c)<5) break; if(c.rng()<(open?.32*meal:.04)){ n++; c.sit(ch,0,{role:'Police officer',look:CIV.who(c,200+n,n%3?CIV.U.wardenD:CIV.U.warden),lines:CIV.SAY.canteen}); } }
    if(P.serv&&open) [-.6,.5].forEach((dx,i)=>{ if(CIV.left(c)>2&&c.chance(.5*meal+.2)){ const q=CIV.stand(c,P.serv,.45,dx); if(q) c.npc({role:'Police officer',look:CIV.who(c,230+i,CIV.U.warden),lines:CIV.SAY.canteen,x:q[0],z:q[1],yaw:P.serv.yaw+PI}); } });
    VL.seats(c,tbs,.6); },
  rest(c,id){ const S=CIV.sides(c,id),night=c.hour<6.5||c.hour>=21; CIV.hangRead(c,'tvwall',id,S,1.35,{w:1.2},'Watch the television',CIV.SAY.tvP);
    const sf=CIV.wall(c,'sofa',id,S,{n:2,col:0x3f4a52}),a1=CIV.wall(c,'armchair',id,S,{col:0x6a4a3a}); if(sf) c.tryPut('coffeetable',...c.at(sf,0,.88),sf.yaw,{into:sf,mag:true});
    CIV.wall(c,'bookcase',id,S,{w:1.0,n:4}); VL.corners(c,'plant',id,{keep:false});
    if(sf&&CIV.left(c)>1&&c.chance(night?.8:.4)) CIV.sitAs(c,sf,0,{role:'Police officer',look:CIV.who(c,220,CIV.U.wardenD),lines:CIV.SAY.rest},CIV.slump); VL.seats(c,[sf,a1].filter(Boolean),1); },
  club(c,id){ const r=c.R(id),S=CIV.sides(c,id),inn=CIV.inner(c,id),off=c.hour>=17||c.hour<1;
    CIV.hangRead(c,'dartboard',id,inn.length?inn:S,1.5,{ts:[.5,.3,.7]},'Throw some darts',CIV.SAY.darts,{act(){ sfx.thump(undefined,0,0,.25); }}); CIV.hangRead(c,'tvwall',id,S,1.4,{w:1.2,ts:[.25,.75]},'Watch the television',CIV.SAY.tvP);
    CIV.hangRead(c,'picture',id,S,1.4,{w:.9,h:.6,ts:[.6,.4]},'Look at the team photo',CIV.SAY.team);
    const pt=VL.mid(c,'pooltable',id,0,{col:0x6b4630}); if(pt) VL.look(c,...c.at(pt,1.7,0),'Play a frame of pool',CIV.SAY.pool,{it:pt,r:1.2,act(){ sfx.clank(undefined,0,0,.4); }});
    const sf=CIV.wall(c,'sofa',id,S,{n:3,col:0x6a4a3a},[.2,.8,.5]),ac=CIV.wall(c,'armchair',id,S,{col:0x8a6a4a},[.8,.2]),fr=CIV.wall(c,'drinksfridge',id,S,{col:0x2f5d8a},[.92,.08,.85]);
    if(fr) VL.on(c,fr,'Get something from the fridge',{r:1.2,menu:VL.menu('Officers’ fridge','An honesty box, with an IOU in it from 2009.',[VL.food('Can of pop',1,5,'Fizzy, orange, and not quite cold.'),VL.food('Chocolate bar',1,8,'Slightly bent. Still counts.')])});
    const tb=VL.table(c,id,{n:4,area:[r.x0+.8,r.z0+.8,(r.x0+r.x1)/2-1.8,r.z1-.8]}); let n=0;
    if(pt&&CIV.left(c)>2&&c.chance(off?.8:.3)) for(const s of [-1,1]){ const [x,z]=c.at(pt,s*1.65,.3); if(c.canStand(x,z,.24)){ n++; c.npc({role:'Police officer',look:CIV.who(c,240+n,CIV.U.wardenD),lines:CIV.SAY.club,x,z,yaw:pt.yaw-s*PI/2,pose:'stand'}); } }
    if(sf&&CIV.left(c)>1&&c.chance(off?.7:.25)) c.sit(sf,1,{role:'Police officer',look:CIV.who(c,245,{}),lines:CIV.SAY.club}); VL.seats(c,[sf,ac,tb].filter(Boolean),.8); },
  quiet(c,id){ const S=CIV.sides(c,id); CIV.hangRead(c,'picture',id,S,1.4,{w:.8,h:.55},'Look at the picture',['A watercolour of the bay at dawn, the volcano asleep behind it. Somebody has signed it “D”.']);
    const a=CIV.wall(c,'armchair',id,S,{col:0x8a6a4a},[.3,.7]),b=CIV.wall(c,'armchair',id,S,{col:0x6a7f8a},[.7,.3]); VL.rug(c,id,{w:1.6,d:1.2,col:0x8a5a3a}); VL.corners(c,'plant',id,{keep:false});
    const p=VL.spot(c,id); if(p) VL.look(c,p[0],p[1],'Sit a moment',CIV.SAY.quiet,{r:1.2}); VL.seats(c,[a,b].filter(Boolean),1); },
};
// the briefing room: rows of chairs facing the map, the lectern, the sergeant at briefing times
CIV.PO.F.briefing=(c,id)=>{ const B=CIV.PO.rows(c,id,{kind:'map',label:'Look at the briefing map',lines:CIV.SAY.map}),bd=B.board,brief=(c.hour>=6.5&&c.hour<7.5)||(c.hour>=13.5&&c.hour<14.5)||(c.hour>=21.5&&c.hour<22.5);
  if(bd){ CIV.hangRead(c,'board',id,B.side,1.0,{w:1.2,h:1.0,kind:'white',ts:[.12,.88,.2,.8]},'Read the whiteboard',['“TODAY: market day (pickpockets), ferry at 4 (drunks), goat (still at large).”','A drawing of the harbour with arrows. One arrow just says “GULLS??”.']); CIV.PO.lectern(c,bd); }
  let n=0; for(const ch of B.chairs){ if(CIV.left(c)<4) break; if(c.rng()<(brief?.45:.05)){ n++; c.sit(ch,0,{role:'Police officer',look:CIV.who(c,140+n,n%3?CIV.U.warden:CIV.U.wardenD),lines:CIV.SAY.warden}); } }
  if(bd&&(brief||c.chance(.25))){ const p=CIV.near(c,...c.at(bd,-.9,.75)); if(p) c.npc({role:'Sergeant',look:CIV.who(c,139,CIV.U.sgt),lines:CIV.SAY.briefing,x:p[0],z:p[1],yaw:bd.yaw,pose:'stand'}); }
  for(const s of CIV.sides(c,id)) if(c.hang('clock',id,s,.5,min(2.4,c.H-.6))) break; VL.corners(c,'plant',id,{keep:false}); VL.seats(c,B.chairs,.5); };
CIV.PO.PLAN={
  cid:{back:[['interview',3.3],['witness',3.3,{opt:1}],['kitchen',2.8],['wc',2.2],['evidence',4.2],['incident',null]],front:[['cid',null],['di',3.8]]},
  brief:{back:[['armoury',4.4],['kit',3.2],['wc',2.2,{opt:1}],['gym',null]],front:[['briefing',10.5],['locker',null,{many:5.5,min:4.2}],['showers',3.4,{opt:1}]]},
  chief:{back:[['radio',6.0],['records',null],['wc',2.2],['store',2.8,{opt:1}]],front:[['meeting',7.0,{opt:1}],['pa',3.6],['chief',6.6],['press',null]]},
  canteen:{back:[['store',2.8,{opt:1}],['wc',2.2],['wc',2.2,{opt:1}],['quiet',3.4,{opt:1}],['club',null]],front:[['ckitchen',5.0],['canteen',null,{open:1}],['rest',5.8,{opt:1}]]},
};
CIV.PO.prog=c=>{ const n=c.floors; return n<=1?['ground']:n===2?['ground','cid']:n===3?['ground','cid','canteen']:n===4?['ground','cid','brief','canteen']:['ground','cid','brief','chief',...Array(max(0,n-5)).fill('cid'),'canteen']; };
CIV.PO.NAME={ground:'Front desk & custody',cid:'Investigations',brief:'Briefing & armoury',chief:'Police Chief',canteen:'Canteen & club'};
CIV.PO.ORDER=['armoury','ckitchen','canteen','briefing','press','radio','chief','pa','di','cid','incident','records','meeting','locker','showers','evidence','gym','club','rest','quiet','kitchen','interview','witness','kit','store','wc'];
CIV.PO.upper=(c,kind)=>{ const PL_=CIV.PO.PLAN[kind]||CIV.PO.PLAN.cid,night=c.hour<7||c.hour>=22,P=CIV.plan(c,{at:.45,cw:1.8,hall:{name:'corridor',floor:'lino',wall:'grey',light:{kind:'panel',col:'neutral',k:night?.95:1.3}}});
  const qb=e=>({...(e[2]||{}),...(e[0]==='armoury'||e[0]==='ckitchen'?{hatch:1}:{}),...(e[0]==='chief'?{inner:1}:{})});
  const back=CIV.band(c,P.back,PL_.back.map(e=>[e[0],e[1],qb(e)])),front=CIV.band(c,P.front,PL_.front.map(e=>[e[0],e[1],qb(e)])),all=[...back,...front],mid=(c.x0+c.x1)/2;
  for(const p of all) if(p.q.at==null&&!p.q.open) p.q={...p.q,at:(p.r[0]+p.r[2])/2<mid?'hi':'lo'};
  CIV.rooms(c,back,P.H,CIV.PO.RT); CIV.rooms(c,front,P.H,CIV.PO.RT);
  // the Chief is reached through the outer office; the armoury has a door from the store beside it
  const by=t=>all.filter(p=>p.type===t); for(const ch of by('chief')){ const pa=by('pa').find(q=>CIV.edge(c,q.id,ch.id)); if(pa) c.link(pa.id,ch.id,{door:0x3a2a22,w:.95}); else c.link(ch.id,P.H,{door:true,w:.95}); }
  for(const a of by('armoury')){ const i=back.indexOf(a),nb=back[i+1]||back[i-1]; if(nb&&CIV.edge(c,a.id,nb.id)) c.link(a.id,nb.id,{door:0x8d9294,w:.9}); }
  if(P.S!==null){ CIV.guide(c,P.S); VL.corners(c,'plant',P.S,{keep:false},['fl','fr']); }
  // the corridor walls first (nothing stands in front of them yet)
  for(let i=0;i<2;i++) CIV.hangRead(c,'civ_poster',P.H,['back','front'],1.35,{kind:['safety','wanted','map'][(i+c.floor)%3],w:.5,h:.7,ts:[.12+.45*i,.3+.4*i,.2+.5*i]});
  CIV.hangRead(c,'noticeboard',P.H,['front','back'],1.15,{w:1.0,ts:[.5,.4,.6,.3,.7]},'Read the noticeboard',CIV.SAY.notices);
  const order=all.slice().sort((a,b)=>CIV.PO.ORDER.indexOf(a.type)-CIV.PO.ORDER.indexOf(b.type)); for(const p of order){ const f=CIV.PO.F[p.type]; if(f) f(c,p.id,P,p,all); }
  if(CIV.left(c)>0) CIV.walk(c,P.H,{role:'Police officer',look:CIV.who(c,250,CIV.U.warden),lines:CIV.SAY.warden,spd:.8});
  if(night&&CIV.left(c)>0) CIV.up(c,P.H,{role:'Cleaner',look:CIV.who(c,251,CIV.U.cleaner),lines:CIV.SAY.cleanerP,pose:'work'});
  c.way(); };
VEN.police={name:'Police Department',door:'the Police Department',ex:.84,hours:()=>true,
  busy:h=>.4+.6*exp(-(hrD(h,13)**2)/18),
  floorName:(i,c)=>CIV.PO.NAME[CIV.PO.prog(c)[i]]||'Offices',
  build(c){ CIV.res=0; const kind=CIV.PO.prog(c)[c.floor]||'cid'; if(kind==='ground') CIV.PO.ground(c); else CIV.PO.upper(c,kind); }};
// ================================================================ the schools
// Ground floor: the entrance lobby with the office hatch beside the street door, the head's office, the sick bay, and
// behind the corridor the hall (assembly hall and dinner hall in one: long tables, the stage, the kitchen's serving
// hatch). Upstairs round a corridor of lockers and coat pegs: classrooms (rows of desks facing the board, the teacher's
// desk at the front) and one special room a floor: the staffroom, the science lab, the art room, the computer room, the
// music room. Pupils and teachers in school hours, dinner in the hall at midday, the caretaker and cleaners after.
CIV.SC={};
CIV.U.head={top:0x2b2e35,bot:0x2b2e35,shoe:0x1b1817,acc:0x8a2f22,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun'])]};
CIV.U.dinner={top:0xf2efe6,bot:0x3f4a52,shoe:0xf4f4f0,acc:0x9fc9b5,wear:['trouser','sleeve','waist','beanie']};   // a mint tabard over white
CIV.U.caretaker={top:0x6b5a45,bot:0x3f4a52,shoe:0x5a3d28,acc:0x6b5a45,wear:['trouser','sleeve','jacket','cap']};
CIV.U.labcoat={top:0xf2efe6,bot:0x3f5568,shoe:0x1b1817,acc:0xf6f6f2,wear:P=>['trouser','jacket','sleeve',P(['hairS','bun','hairL'])]};
Object.assign(CIV.SAY,{
  pupil:['I’ve finished. I haven’t started, but I’ve finished.','Miss, can I go to the toilet? Miss? Miss. Miss. Miss.','My dog ate my homework. Then my dad ate the dog’s dinner. It’s been a weird week.','When I grow up I want to be a volcano.','Is it break yet? Is it break now? What about now?','Did you know a gull can eat a whole sandwich in one go? I tested it. With my sandwich.','I’m not talking, I’m explaining to Jamie what the teacher said.','We did the volcano project. Mine erupted on the bus.','Are you a new teacher? You look like a new teacher. You look scared.','I know the answer but I’m not saying it in case it’s wrong.','Seven eights are fifty-six. I learned it by saying it in a pirate voice.','My nan says the ferry used to be on time. I don’t believe her.'],
  teacher:['Eyes this way, please. This way. My way. Thank you.','I’ll wait. I’ve got all day. Well — until quarter past three.','Who can tell me why the volcano is still there? Yes — because it’s a volcano. Good.','If you’re talking, you’re not listening, and if you’re not listening I’m talking to myself.','Name and date at the top. Underlined. With a ruler. Not with a crisp.','Twelve years teaching on this island and I’ve never once had all the glue sticks back.','Hands up, not shouting out. Hands up. Hands — thank you, Tyler, one hand is plenty.','Can I help you? Are you a parent? An inspector? Please don’t be an inspector.'],
  marking:['Thirty books to mark. I’ve marked one. It took an hour. It was very creative.','Parents’ evening tomorrow. I’ve practised saying “he’s very energetic” nine different ways.','The children have gone. Listen to that silence. Don’t you dare break it.','I’m laminating. Don’t talk to me when I’m laminating.'],
  head:['My door is always open. That’s why I can hear everything.','Walk, don’t run. That includes you. And me, mostly.','Thirty years in education and I still get nervous before assembly.','We are a small school with big ambitions and a leaky roof.','If you’re here about the gull that got into the hall: we’ve dealt with it. It’s been excluded.','Everyone on this island has sat in that chair outside my office. Some of them are on the council now.'],
  secretary:['Sign in, lanyard on, smile for the camera. Not that one, that one’s broken.','Lost property? We’ve got four hundred jumpers and not one has a name in it.','If you’re a parent: yes, they’ve got PE today, and no, they haven’t got their kit.','Nits letter, trip letter, nits letter again. It’s a big week for letters.','The head is in a meeting. The head is always in a meeting. Sometimes it’s with a biscuit.','I run this school. The head just signs things.'],
  officeShut:['The office is shut. Leave a message with the gull on the gate.','Office hours are eight till four. It’s not eight till four. It’s me, going home.'],
  dinner:['Fish on Friday, chips on Friday, pudding every day. It’s the law.','Eat your greens. They won’t eat themselves. Well — the gulls might.','No, you can’t have two puddings. Well. Go on then. Don’t tell anyone.','I’ve served three generations of this island. Same jam sponge. Same custard. Same complaints.','Hands washed? Show me. Both sides. Lovely.'],
  dinnerShut:['Kitchen’s closed, love. Dinner’s at twelve. It’s always at twelve.','The custard’s gone home. So should you.'],
  caretaker:['Locked, checked, double-checked. The hall windows are a nightmare, mind.','Somebody’s put a whole pasty behind the radiator. Again.','I know every squeak in this building. That one’s the third stair. That one’s my knees.','The boiler’s older than the head, and it works harder.','Out by six. That means you. Unless you want to help me stack chairs.'],
  cleanerS:['You would not believe what ends up under the desks. Gum, crisps, a whole recorder.','Mind the floor, it’s wet. It’s always wet. It’s a school.','I do the toilets last. It’s best for everyone.','Somebody’s written their name on every chair in Class 3. Brave. Very traceable.'],
  staffT:['Don’t touch that mug. That mug has been Mr Hale’s since 1987.','Five minutes of break. Four and a half now. Pass the biscuits.','Who’s on playground duty? Not me. I did it in the rain on Tuesday.','The laminator isn’t lost. It’s being repaired. Again.','I’ve had Class 6 all morning. I need a sit down in a dark room.'],
  labT:['Goggles on. Hair tied back. Sense switched on.','We’re making a volcano today. A small one. Please don’t tell the real one.','That smell? That’s science. Mostly sulphur. A little bit of Kevin’s lunch.','No, you can’t take the skeleton home. He lives here.'],
  artT:['There are no mistakes in art. Only happy spillages.','Aprons on. Yes, even you. Especially you.','That’s a lovely gull. Oh — it’s me? Well. It’s still lovely.','Wash your brushes. If you leave them they go hard, and so do I.'],
  ictT:['Have you tried turning it off and on again? Have you tried turning yourself off and on again?','No games. That’s not a game, that’s a spreadsheet. It only looks fun.','Someone has set every desktop to a picture of the head. I’m impressed and appalled.','The printer is out of ink. The printer has always been out of ink. It was delivered out of ink.'],
  musicT:['From the top. With feeling. Any feeling. I’ll take boredom at this point.','The recorder is a real instrument. Stop laughing.','Christmas concert in six weeks. We’ve learned four notes. They’re very good notes.','A tambourine is not a weapon. Put it down. Gently. Gently!'],
  duty:['Sit down while you eat. Sitting is part of eating.','One more “food fight” joke and you’re on the bench by the door.','Who left a yoghurt on the stage? Nobody? A ghost, then. A yoghurt ghost.','Walk, don’t run. Sit, don’t lie. Eat, don’t throw. It’s not complicated.'],
  sick:['I feel sick. I felt better at break. Then I felt sick again when it was maths.','My mum’s coming. She said she’s coming. She’s been coming for an hour.','I banged my head on a gull. Well. A gull banged its head on me.','Miss said lie down and wait. I’ve been lying down so long I’m better now. Don’t tell her.'],
  told:['It wasn’t me. Well. It was me, but it wasn’t my idea.','I’m only here because Jamie threw the rubber. I just threw it back. Harder.','I said sorry. I said it twice. The second one was sarcastic, apparently.','Mrs Pike sent me. I don’t know why. I’m sure she’ll tell me. At length.'],
  boardMaths:['7 × 8 = 56. Underneath, smaller: “ask Ms Rowe why”.','FRACTIONS: half the class + half the class = the whole class (not including Tyler, who is at the dentist).'],
  boardEng:['SPELLING: necessary, separate, definitely, volcano, gull.','“Write a story that begins: ‘The ferry was late again, and this time…’”'],
  boardHist:['THE GREAT ERUPTION, 1902: causes, effects, and what happened to the goats.','A timeline of the island: the lighthouse, the harbour, the ferry, the chip shop.'],
  boardGeo:['A chalk map of the island, arrows labelled “prevailing wind” and “prevailing gulls”.','Rivers: source, mouth, meander. Somebody has drawn a fish in a hat.'],
  boardSci:['Photosynthesis: sun + water + air = plant. Somebody has added “+ love”.','THE ROCK CYCLE, with a volcano at the top, drawn with real enthusiasm.'],
  display:['A wall of paintings called “My Island”: twelve volcanoes, three gulls and one very big chip.','Self-portraits. Most have the same smile. One has a moustache; she is delighted with it.','“OUR TRIP TO THE LIGHTHOUSE”: photos, a ticket, and a drawing of somebody being sick on the boat.'],
  honours:['The honours board: head pupils since 1921, in gold. Someone has added “BARBARA (GOAT)” in felt tip; it’s been half rubbed out.','Sports Day winners: Lighthouse house, nine years running. Everyone else has opinions about this.'],
  trophyS:['Little silver cups from the inter-island spelling bee, and a plastic gull on a plinth labelled “Most Improved”.'],
  lostS:['A box of jumpers, one shoe, a recorder, a lunchbox that should not be opened and one swimming float.','LOST PROPERTY. Everything in it has the same name tag: “NOT MINE”.'],
  lockersS:['Lockers covered in stickers. One has a padlock; three are held shut with shoelaces.','A locker door that won’t close because of a trumpet case.'],
  pegs:['Coats on pegs, book bags, and a PE kit that has been here since September.'],
  skeleton:['The skeleton. A label round his neck: “MR BONES — DO NOT DRESS”. He is wearing a scarf.','You shake his hand. It comes off. You put it back and say nothing.'],
  periodic:['The periodic table. Somebody has circled Sulphur and written “the volcano smells of this”.'],
  jars:['Jars of things in liquid: a frog, a seahorse, something nobody has dared to label.','Bottles of copper sulphate, a very satisfying blue.'],
  easel:['You add a gull to somebody’s painting. It improves it enormously.','A painting of the volcano, unfinished. Pencilled underneath: “not finished, don’t touch, I mean it”.'],
  brushes:['The sink is every colour at once, and always will be.','You rinse a brush. The water goes blue, then green, then the colour of regret.'],
  computers:['You log in as “guest”. It asks for a password. You try “guest”. It works. It always works.','A half-finished spreadsheet: “Gull Survey Results”. Column A: gulls. Column B: “loads”.'],
  piano:['You play a few notes. The piano is out of tune, in a friendly way.','Chopsticks. Everybody plays chopsticks. The piano sighs.'],
  drums:['You hit the snare once. Somewhere in the building, a teacher closes their eyes.','Ba-dum-tss. Nobody laughs. The cymbal wobbles on its own for a while.'],
  pigeon:['Pigeonholes full of letters, worksheets and a single sock.','A note in one: “WHO HAS MY STAPLER. I KNOW YOU KNOW.”'],
  staffNotices:['PLAYGROUND DUTY ROTA. Someone has crossed out their name and written “A Volunteer” with a smiley face.','“Please wash your mugs. The mould in the sink has been awarded a certificate.”'],
  timetable:['The timetable: Maths, English, Science, “Topic”, and on Friday afternoon just “GOLDEN TIME”.'],
  medical:['The sick bay: a bed, a blanket, a bucket, and a poster about washing your hands.','A list of who is allergic to what. Someone is allergic to “Mondays”.'],
  stage:['The stage: curtains, a piano and a smell of old costumes. Every nativity on the island happened here.','A banner left over from the summer play: “THE GULL WHO STOLE CHRISTMAS”.'],
  menuS:['TODAY: fish fingers, chips, peas. PUDDING: jam sponge and custard.','“Monday: pasta. Tuesday: pasta bake. Wednesday: pasta (different).”'],
  newsletter:['The newsletter: Sports Day on the 14th, nits in Class 2, and a reminder that gulls are not pets.','“Well done to Class 4 for raising $43 for the lifeboat with their cake sale.”'],
  bookcorner:['Picture books with chewed corners, and a very well-loved copy of “Barbara the Goat Goes to Sea”.','You read a page. The dragon is sad because nobody shares their crisps. Relatable.'],
});
// a clear glass case with brass corners over whatever stands on a plinth (the ship model in local history)
CIV.vitrine=(c,p,h=.52)=>c.build(m=>{ const Br=FM.brass,y=.99; m.box(p.x,y,p.z,.27,h,.27,FM.clear,p.yaw,31); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const [x,z]=c.at(p,a*.265,b*.265); m.box(x,y,z,.008,h,.008,Br,p.yaw,15); }
  for(const b of [-1,1]){ const [x,z]=c.at(p,0,b*.265); m.box(x,y+h-.008,z,.27,.008,.008,Br,p.yaw,63); const [u,v]=c.at(p,b*.265,0); m.box(u,y+h-.008,v,.008,.008,.27,Br,p.yaw,63); } });
// a skeleton on a stand for the lab, an easel, pigeonholes, an honours board, a beanbag, a drum kit, coat pegs
FURN.civ_skeleton={w:.5,d:.5,h:1.75,col:[[0,0,.2,.2,1.75]],build(m){ const B=fc(0xefe8d6),S=FM.steel; m.cyl(0,0,0,.2,.2,.03,10,FM.dgrey); m.tube([0,.03,-.06],[0,1.5,-.06],.012,4,S);
  m.blob(0,1.62,0,.09,.11,.1,B,3,.05,0); m.box(0,1.5,.03,.05,.04,.04,B); m.tube([0,1.5,-.02],[0,.95,-.03],.018,5,B); for(let i=0;i<6;i++) m.box(0,1.42-i*.065,0,.14-i*.008,.014,.07,B,0,63);
  m.box(0,.88,0,.12,.08,.06,B); for(const s of [-1,1]){ m.tube([s*.16,1.44,0],[s*.2,1.12,.02],.016,4,B); m.tube([s*.2,1.12,.02],[s*.22,.86,.06],.013,4,B); m.blob(s*.22,.82,.07,.03,.04,.02,B,1,.1,0);
    m.tube([s*.08,.9,0],[s*.09,.48,.02],.02,4,B); m.tube([s*.09,.48,.02],[s*.09,.06,0],.016,4,B); m.box(s*.09,.0,.04,.03,.025,.07,B); } }};
FURN.civ_easel={w:.65,d:.6,h:1.7,col:[[0,0,.3,.25,1.7]],build(m,o,it,c){ const W=fc(0xb08355),r=rg(c); m.tube([-.28,0,.18],[0,1.65,0],.018,4,W); m.tube([.28,0,.18],[0,1.65,0],.018,4,W); m.tube([0,0,-.32],[0,1.55,-.02],.018,4,W);
  m.box(0,.78,.08,.32,.03,.05,W,0,63); m.box(0,.81,.06,.3,.62,.012,fc(0xf6f2e8),0,63); for(let i=0;i<5;i++) m.blob((r()-.5)*.4,1.0+r()*.35,.075,.05+r()*.05,.04+r()*.05,.004,fc(GOODS[floor(r()*GOODS.length)]),i,.3,1); }};
FURN.civ_pigeon={w:1.2,d:.35,h:1.6,build(m,o,it,c){ const w=o.w||1.2,W=fc(o.col||0xb08355),r=rg(c),n=5,k=5; m.box(0,0,-.16,w/2,1.6,.015,W); for(const s of [-1,1]) m.box(s*(w/2-.012),0,0,.012,1.6,.175,W); m.box(0,0,0,w/2,.6,.175,W);
  for(let i=0;i<=k;i++) m.box(0,.6+i*.2-.012,0,w/2,.012,.175,W,0,63); for(let j=1;j<n;j++) m.box(-w/2+j*w/n,.6,0,.008,1.0,.175,W,0,63);
  for(let i=0;i<k;i++) for(let j=0;j<n;j++) if(r()<.6) m.box(-w/2+(j+.5)*w/n,.6+i*.2,0,w/n/2-.03,.02+r()*.06,.13,FM.paper,0,31); }};
FURN.civ_honours={w:1.4,d:.04,h:1.0,col:false,flat:true,build(m,o){ const w=o.w||1.4,h=o.h||1.0,W=fc(0x4a2e1e),G=fc(0xd9a62e); m.box(0,0,0,w/2,h,.015,W,0,63); m.box(0,h-.16,.016,w/2-.12,.05,.002,G,0,1);
  for(let i=0;i<8;i++){ m.box(-w/4,.1+i*.085,.016,w/5-((i*7)%3)*.02,.012,.002,G,0,1); m.box(w/4,.1+i*.085,.016,.06,.012,.002,G,0,1); } }};
FURN.civ_beanbag={w:.8,d:.8,h:.55,seats:[[0,.05,0,.32]],build(m,o){ const C=fc(o.col||0xc9502f); m.blob(0,.18,0,.38,.2,.38,C,3,.12,0); m.blob(0,.36,-.2,.3,.2,.15,C,5,.12,0); }};
FURN.civ_drums={w:1.4,d:1.1,h:1.2,build(m,o){ const Rd=fc(o.col||0x8a2f22),C=FM.chrome,Y=fc(0xc9a24a,'GLOSS',{a:.6}),Wh=fc(0xf3f1ec); m.blob(0,.3,-.1,.3,.29,.17,Rd,1,0,0); m.blob(0,.3,.06,.26,.25,.01,Wh,2,0,0);
  for(const [x,z,r,y] of [[-.42,.12,.16,.55],[.42,.15,.18,.45],[-.16,-.22,.12,.72],[.18,-.24,.12,.72]]){ m.tube([x,0,z],[x,y,z],.01,4,C); m.cyl(x,y,z,r,r,.14,12,Rd); m.cyl(x,y+.14,z,r,r,.004,12,Wh); }
  for(const [x,z,y] of [[-.6,-.1,1.05],[.6,-.15,1.0]]){ m.tube([x,0,z],[x,y,z],.01,4,C); m.cyl(x,y,z,.22,.01,.02,14,Y); } m.cyl(0,0,.45,.16,.16,.5,10,FM.dark); }};
FURN.civ_pegs={w:1.6,d:.25,h:.9,col:false,flat:true,build(m,o,it,c){ const w=o.w||1.6,r=rg(c),n=max(2,floor(w/.22)); m.box(0,.75,0,w/2,.08,.015,fc(0xb08355),0,63);
  for(let i=0;i<n;i++){ const x=-w/2+(i+.5)*w/n; m.box(x,.77,.03,.012,.012,.04,FM.chrome,0,63); if(r()<.65){ const col=fc(GOODS[floor(r()*GOODS.length)]); if(r()<.5) m.blob(x,.55,.07,.09,.2,.06,col,i,.15,0); else m.box(x,.42,.07,.08,.3,.05,col); } } }};
// the school day
CIV.SC.state=c=>{ const h=c.hour,open=h>=8&&h<18,lunch=h>=12&&h<13.25,lesson=(h>=8.75&&h<12)||(h>=13.25&&h<15.5),brk=(h>=10.5&&h<10.75)||lunch; return {h,open,lunch,lesson,brk,after:h>=15.5&&h<18,evening:h>=18&&h<22,arrive:h>=8&&h<8.75}; };
CIV.SC.col=c=>CIV.sp(c,[0x23304a,0x8a2f22,0x2f5a4e,0x5e3247,0x3f5d7a],11);                  // this school's colour: jumpers, lockers, the sign
CIV.SC.wall=c=>CIV.sp(c,['butter','sky','sage','cream','mint'],12);
CIV.SC.kid=(c,n)=>CIV.who(c,n,{kid:true,top:CIV.SC.col(c),bot:CIV.sp(c,[0x4a4c4d,0x2e3440],13),shoe:0x1b1817});
CIV.SC.adult=(c,n,o={})=>CIV.who(c,n,{wear:P=>[P(['trouser','trouser','skirt']),'sleeve',P(['hairS','hairL','bun','hairS']),...(P([0,1])?['jacket']:[])],...o});
// rooms: lights low when the school is shut but the caretaker and the cleaners are about, off from ten at night to half six
CIV.SC.lit=c=>{ const st=CIV.SC.state(c); return st.open?1:st.h>=6.5&&st.h<22?.45:.26; };
CIV.SC.RT=(()=>{ const L=(kind,col,k,o={})=>c=>({light:{kind,col,k:k*CIV.SC.lit(c),...o}}),Q=(name,floor,wall,l)=>(c,p)=>({name,floor,wall:typeof wall==='function'?wall(c):wall,...l(c)});
  return { corridor:Q('corridor','lino',c=>CIV.SC.wall(c),L('panel','neutral',1.3)), lobby:Q('entrance','terrazzo',c=>CIV.SC.wall(c),L('panel','warm',1.35)), office:Q('school office','greycarpet','cream',L('panel','neutral',1.3)),
    head:Q('head’s office','carpet','sage',L('pendant','warm',1.2,{shade:0xd9c3a0})), medical:Q('sick bay','lino','mint',L('panel','cool',1.25)), wc:Q('toilets','tile','white',L('panel','cool',1.25)),
    hall:Q('hall','oak','cream',L('panel','neutral',1.45)), kitchen:Q('school kitchen','tile','white',L('tube','cool',1.35)), class:(c,p)=>({name:'classroom',floor:'lino',wall:CIV.sp(c,['butter','sky','sage','cream','mint'],20+p.n),...L('panel','neutral',1.4)(c)}),
    staff:Q('staffroom','carpet','sage',L('pendant','warm',1.2,{shade:0xd9c3a0})), lab:Q('science lab','lino','sky',L('tube','cool',1.4)), art:Q('art room','lino','cream',L('panel','neutral',1.45)),
    ict:Q('computer room','greycarpet','grey',L('panel','neutral',1.35)), music:Q('music room','oak','butter',L('panel','warm',1.3)), store:Q('cupboard','lino','grey',L('tube','cool',1.0)), stairs:Q('stairs','lino',c=>CIV.SC.wall(c),L('panel','neutral',1.25)) }; })();
// the board at the front of a classroom: what is on it depends on the room
CIV.SC.lesson=(c,n)=>CIV.sp(c,['boardMaths','boardEng','boardHist','boardGeo','boardSci'],30+n+c.floor*7);
// how many pupils a lesson may have: the floor's room shared out between the lessons still to be furnished
CIV.SC.cap=(c,P)=>{ const n=max(1,P.liveLeft||1); P.liveLeft=max(0,(P.liveLeft||1)-1); return max(0,floor((CIV.left(c)-3)/n)); };
CIV.SC.fill=(c,P,seats,k,mk,fn)=>{ const cap=CIV.SC.cap(c,P); let n=0; for(const s of seats){ if(n>=cap||CIV.left(c)<2) break; if(c.rng()<k){ n++; const o=mk(n); if(fn&&c.rng()<.18) CIV.sitAs(c,s,0,o,fn); else c.sit(s,0,o); } } return n; };
CIV.SC.play=(P,q)=>{ const t=GAME.t*5+q.off*7; P.ra=-1.25+.06*sin(t); P.rf=-.9+.15*sin(t*1.3); P.la=-1.25+.06*sin(t+1.7); P.lf=-.9+.15*sin(t*1.1+2); P.tx=.1; };
// a classroom: rows of desks facing the board on a side wall (p.bs), the teacher's desk at the front by the windows
CIV.SC.F={
  class(c,id,P,p){ const r=c.R(id),st=CIV.SC.state(c),bs=p.bs,yk=bs==='left'?-PI/2:PI/2,dw=bs==='left'?r.x0:r.x1,sgn=bs==='left'?1:-1,win=r.z0<=c.z0+.01?'back':'front',back=bs==='left'?'right':'left';
    const bd=c.hang('board',id,bs,.5,.95,{w:min(3.0,r.z1-r.z0-1.6),h:1.15,kind:CIV.sp(c,['white','black','white'],40+p.n)}); if(bd){ const q=CIV.stand(c,bd,.6); if(q) VL.look(c,q[0],q[1],'Read the board',CIV.SAY[CIV.SC.lesson(c,p.n)],{it:bd,r:1.2}); }
    CIV.hangRead(c,'civ_poster',id,[back],1.2,{kind:'kids',w:.9,h:.7,ts:[.3,.7,.5]},'Look at the class display',CIV.SAY.display); CIV.hangRead(c,'civ_poster',id,[back],1.2,{kind:'kids',w:.8,h:.6,ts:[.7,.3]});
    CIV.hangRead(c,'civ_poster',id,[win==='back'?'front':'back'],1.3,{kind:CIV.sp(c,['map','table','kids'],50+p.n),w:.7,h:.55,ts:[.3,.7]}); for(const t of [.5,.4,.6]) if(c.hang('clock',id,back,t,min(2.25,c.H-.6))) break;
    // the teacher's desk: at the front by the windows, facing the class
    const tz=win==='front'?r.z1-1.15:r.z0+1.15,tx=dw+sgn*1.35,tdk=c.fitsBox(tx-sgn*.33,tz,.68,.66,0)?c.deskSet(tx,tz,yk,{w:1.2,d:.65,pc:0,papers:true,mug:true}):null;
    // the pupils' desks: rows across the room, in pairs with aisles between
    const rows=[],x0_=dw+sgn*2.25,x1_=(bs==='left'?r.x1:r.x0)-sgn*.75,nr=max(1,floor((abs(x1_-x0_)+.05)/1.2)),zA=r.z0+.55,zB=r.z1-.55,pw=1.36,ai=.78,np=max(1,floor((zB-zA+ai)/(pw+ai))),z0_=(zA+zB)/2-(np*pw+(np-1)*ai)/2;
    for(let i=0;i<nr;i++){ const x=x0_+sgn*(i*1.2+.52); for(let j=0;j<np;j++) for(const e of [.34,1.02]){ const dk=c.tryPut('schooldesk',x,z0_+j*(pw+ai)+e,yk+PI,{col:0xc79a64}); if(dk) rows.push(dk); } }
    CIV.wall(c,'bookcase',id,[back],{w:1.0,n:4,col:0xc79a64},[.15,.85]); CIV.wall(c,'cabinet',id,[back],{w:.9,col:0xc79a64,goods:'books'},[.85,.15]);
    const tch=CIV.SC.adult(c,300+p.n*7);
    if(st.lesson&&p.live){ CIV.SC.fill(c,P,rows,.8,n=>({role:'Pupil',look:CIV.SC.kid(c,310+p.n*40+n),lines:CIV.SAY.pupil}),CIV.raise);
      const q=bd&&CIV.stand(c,bd,.85,c.rng()<.5?-.6:.6); if(q&&CIV.left(c)>0) c.npc({role:'Teacher',look:tch,lines:CIV.SAY.teacher,x:q[0],z:q[1],yaw:bd.yaw,pose:'stand'}); }
    else if(tdk&&(st.after||(st.lesson&&c.rng()<.4)||(st.lunch&&c.rng()<.3))&&CIV.left(c)>0) CIV.sitAs(c,tdk.chair,0,{role:'Teacher',look:tch,lines:CIV.SAY.marking},CIV.write);
    if(st.evening&&p.n===0&&CIV.left(c)>0) CIV.up(c,id,{role:'Cleaner',look:CIV.who(c,390,CIV.U.cleaner),lines:CIV.SAY.cleanerS,pose:'work'});
    VL.seats(c,rows,.25); if(tdk) VL.seats(c,[tdk],1); },
  staff(c,id,P,p){ const r=c.R(id),S=CIV.sides(c,id),inn=CIV.inner(c,id),W=inn.length?inn:S,st=CIV.SC.state(c);
    CIV.hangRead(c,'noticeboard',id,W,1.15,{w:1.2},'Read the staff notices',CIV.SAY.staffNotices); CIV.hangRead(c,'board',id,W,1.1,{w:1.2,h:.8,kind:'white'},'Read the timetable',CIV.SAY.timetable);
    const pg=CIV.wall(c,'civ_pigeon',id,W,{w:1.2},[.15,.85,.3,.7]); if(pg) CIV.lookAt(c,pg,'Check the pigeonholes',CIV.SAY.pigeon,{r:1.1});
    const kt=CIV.wall(c,'kitchen',id,S,{w:2.0,sink:true,hob:false,upper:false},[.85,.15,.7]); if(kt) CIV.tea(c,...CIV.at(c,kt,0,.45),{it:kt}); CIV.wall(c,'fridge',id,S,{},[.95,.05,.9]);
    // the marking table in one half, the easy chairs round a low table in what is left
    const tb=VL.table(c,id,{n:4,w:1.4,d:.9,area:[(r.x0+r.x1)/2,r.z0+.5,r.x1-.5,r.z1-.5]}),acol=CIV.sp(c,[0x6a7f8a,0x8a6a4a,0x6a2a22],14);
    const ac=CIV.lounge(c,id,[r.x0+.9,r.z0+.9,r.x1-.9,r.z1-.9],r.x0+(r.x1-r.x0)*.32,(r.z0+r.z1)/2,{col:acol,sides:S}).ac; VL.corners(c,'plant',id,{keep:false});
    const k=st.brk?.85:st.lesson?.2:st.after?.5:st.open?.3:0; let n=0; for(const a of ac){ if(CIV.left(c)<2) break; if(c.rng()<k){ n++; c.sit(a,0,{role:'Teacher',look:CIV.SC.adult(c,360+n),lines:CIV.SAY.staffT}); } }
    if(tb&&tb.chairs&&c.rng()<(st.after?.8:st.open?.4:0)&&CIV.left(c)>0) CIV.sitAs(c,tb.chairs[0],0,{role:'Teacher',look:CIV.SC.adult(c,369),lines:CIV.SAY.marking},CIV.write);
    VL.seats(c,[...ac,tb].filter(Boolean),1); },
  lab(c,id,P,p){ const r=c.R(id),S=CIV.sides(c,id),st=CIV.SC.state(c),bs=p.bs,yk=bs==='left'?-PI/2:PI/2,sgn=bs==='left'?1:-1,dw=bs==='left'?r.x0:r.x1,mz=(r.z0+r.z1)/2;
    const bd=c.hang('board',id,bs,.5,.95,{w:min(2.6,r.z1-r.z0-1.8),h:1.1,kind:'white'}); if(bd){ const q=CIV.stand(c,bd,.6,1.0); if(q) VL.look(c,q[0],q[1],'Read the board',CIV.SAY.boardSci,{it:bd,r:1.2}); }
    CIV.hangRead(c,'civ_poster',id,S,1.25,{kind:'table',w:1.1,h:.75,ts:[.5,.3,.7]},'Read the periodic table',CIV.SAY.periodic); CIV.hangRead(c,'civ_poster',id,S,1.3,{kind:'safety',w:.5,h:.7,ts:[.2,.8]});
    const sk=VL.corners(c,'civ_skeleton',id,{keep:false},bs==='left'?['br','fr','rb','rf']:['bl','fl','lb','lf']); if(sk) VL.look(c,...c.at(sk,0,.6),'Look at the skeleton',CIV.SAY.skeleton,{it:sk,r:1.1});
    const jr=CIV.wall(c,'cabinet',id,S,{w:1.0,goods:'jars',col:FM.white},[.85,.15,.7,.3]); if(jr) CIV.lookAt(c,jr,'Look at the jars',CIV.SAY.jars,{r:1.2}); CIV.wall(c,'shelf',id,S,{w:1.2,d:.4,h:1.8,goods:'jars',col:FM.white},[.15,.85,.3]);
    const dm=c.tryPut('island',dw+sgn*1.55,mz,yk+PI,{w:1.8,d:.8,col:FM.white,top:FM.granite});   // the teacher's bench, between the board and the class
    const stools=[]; for(let x=dw+sgn*3.2;sgn*((bs==='left'?r.x1:r.x0)-sgn*1.3-x)>=0;x+=sgn*2.3) for(const z of [mz-1.3,mz+1.3]){ if(!c.fitsBox(x+sgn*.25,z,.68,1.0,0)) continue; c.put('island',x,z,PI/2,{w:1.8,d:.8,col:FM.white,top:FM.granite});
      for(const e of [-.6,0,.6]){ const t=c.tryPut('stool',x+sgn*.66,z+e,yk,{col:0x2f5d8a}); if(t) stools.push(t); } }
    const on=st.lesson&&p.live; if(on) CIV.SC.fill(c,P,stools,.75,n=>({role:'Pupil',look:CIV.SC.kid(c,400+n),lines:CIV.SAY.pupil}),CIV.raise);
    if(st.open&&dm&&CIV.left(c)>0) CIV.behind(c,dm,{role:on?'Science teacher':'Lab technician',look:CIV.who(c,420,CIV.U.labcoat),lines:CIV.SAY.labT,pose:'work'},.4);
    VL.seats(c,stools,.3); },
  art(c,id,P,p){ const r=c.R(id),S=CIV.sides(c,id),inn=CIV.inner(c,id),W=inn.length?inn:S,st=CIV.SC.state(c),win=r.z0<=c.z0+.01?'back':'front';
    for(let i=0;i<4;i++) CIV.hangRead(c,'civ_poster',id,W,1.25,{kind:'kids',w:.75,h:.6,ts:[.15+.23*i,.2+.2*i]},i===0?'Look at the paintings':undefined,i===0?CIV.SAY.display:undefined);
    const sk=CIV.wall(c,'basin',id,W,{},[.9,.1,.8]); if(sk) VL.lookAt(c,sk,'Wash the brushes',CIV.SAY.brushes); CIV.wall(c,'shelf',id,W,{w:1.4,d:.4,h:1.6,goods:'jars',col:0xc79a64},[.5,.3,.7]); CIV.wall(c,'rack',id,S,{w:1.2},[.1,.9]);
    const ez=[],zl=win==='front'?r.z1-1.1:r.z0+1.1; for(let x=r.x0+1.1;x<=r.x1-1.1;x+=1.5){ const e=c.tryPut('civ_easel',x,zl,win==='front'?PI:0); if(e) ez.push(e); }
    if(ez[0]) VL.look(c,...c.at(ez[0],0,.75),'Paint at the easel',CIV.SAY.easel,{it:ez[0],r:1.1});
    const a=win==='front'?[r.x0+.6,r.z0+.6,r.x1-.6,r.z1-2.3]:[r.x0+.6,r.z0+2.3,r.x1-.6,r.z1-.6],tbs=c.tables(id,{area:a,n:4,w:1.6,d:.9,sx:2.3,sz:2.2,chair:'stool',col:0xd9c3a0,chairCol:0x2f6f73});
    const on=st.lesson&&p.live; if(on) CIV.SC.fill(c,P,tbs.flatMap(t=>t.chairs),.7,n=>({role:'Pupil',look:CIV.SC.kid(c,430+n),lines:CIV.SAY.pupil}));
    if(st.open&&CIV.left(c)>0) CIV.up(c,id,{role:'Art teacher',look:CIV.SC.adult(c,440,{top:0xc9502f}),lines:CIV.SAY.artT}); VL.seats(c,tbs,.4); },
  ict(c,id,P,p){ const r=c.R(id),S=CIV.sides(c,id),st=CIV.SC.state(c); CIV.hangRead(c,'screenwall',id,CIV.inner(c,id),1.0,{w:1.8,h:1.0,text:1,ts:[.5,.35,.65]},'Look at the big screen',['“LESSON 4: SPREADSHEETS ARE FUN.” Underneath, smaller: “(they are not fun)”.','A slide called “STAYING SAFE ONLINE”. Rule 1: never tell a gull your password.']);
    const sets=[]; for(let i=0;i<4;i++){ const d=CIV.desk(c,id,S,{w:1.2,d:.65},[.2,.8,.35,.65,.5]); if(d) sets.push(d); } sets.push(...CIV.desks(c,[r.x0+1.5,r.z0+1.5,r.x1-1.5,r.z1-1.5],{w:1.2,d:.65,gx:1.3}));
    CIV.wall(c,'copier',id,S,{},[.95,.05]); if(sets[0]) CIV.lookAt(c,sets[0].desk,'Use a computer',CIV.SAY.computers,{d:.6,dx:.55,r:1.1});
    const on=st.lesson&&p.live; if(on) CIV.SC.fill(c,P,sets.map(s=>s.chair).filter(Boolean),.75,n=>({role:'Pupil',look:CIV.SC.kid(c,450+n),lines:CIV.SAY.pupil}));
    if(st.open&&CIV.left(c)>0) CIV.up(c,id,{role:'Computing teacher',look:CIV.SC.adult(c,460),lines:CIV.SAY.ictT}); VL.seats(c,sets,.4); },
  music(c,id,P,p){ const r=c.R(id),S=CIV.sides(c,id),inn=CIV.inner(c,id),W=inn.length?inn:S,st=CIV.SC.state(c);
    CIV.hangRead(c,'board',id,W,1.0,{w:1.6,h:1.0,kind:'white'},'Read the board',['Five lines and some notes. Somebody has drawn a gull sitting on the top line.','“CONCERT SONGS: 1. Sailing. 2. Sailing (louder). 3. The Gull Song.”']);
    const pn=CIV.wall(c,'piano',id,W,{col:0x2b2421},[.3,.7,.5]); if(pn) VL.lookAt(c,pn,'Play the piano',CIV.SAY.piano,{dx:.55,act(){ sfx.ping(); }});
    const dr=VL.corners(c,'civ_drums',id,{keep:false},['bl','br','fl','fr','lb','lf','rb','rf'])||VL.mid(c,'civ_drums',id,0,{dz:-.6}); if(dr) VL.look(c,...c.at(dr,0,.95),'Hit the drums',CIV.SAY.drums,{it:dr,r:1.1,act(){ sfx.thump(undefined,0,0,.35); }});
    CIV.wall(c,'shelf',id,S,{w:1.4,d:.4,h:1.6,goods:'tools',col:0xc79a64},[.85,.15]); CIV.wall(c,'speaker',id,S,{},[.08,.92]);
    const ps=pn?c.tryPut('stool',...CIV.at(c,pn,0,.12),pn.yaw+PI,{col:0x2b2421}):null,chs=[];
    if(pn) for(let i=0;i<7;i++){ const a=pn.yaw+(-.95+i*1.9/6),[x,z]=c.at(pn,0,0),q=2.5; const ch=c.tryPut('chair',x+sin(a)*q,z+cos(a)*q,a+PI,{col:0x2f5d8a,seat:0x2f5d8a}); if(ch) chs.push(ch); }
    const on=st.lesson&&p.live; if(on){ CIV.SC.fill(c,P,chs,.75,n=>({role:'Pupil',look:CIV.SC.kid(c,470+n),lines:CIV.SAY.pupil})); if(ps&&CIV.left(c)>0) CIV.sitAs(c,ps,0,{role:'Music teacher',look:CIV.SC.adult(c,480),lines:CIV.SAY.musicT},CIV.SC.play); }
    else if(st.after&&ps&&c.rng()<.5&&CIV.left(c)>0) CIV.sitAs(c,ps,0,{role:'Pupil',look:CIV.SC.kid(c,489),lines:['I’m practising. I’ve been practising since Tuesday. It’s still “Chopsticks”.','Mum says I can stop when I can play it with my eyes shut. I can play it with my eyes shut. It’s the other bits.','Miss says the black notes aren’t optional.']},CIV.SC.play);
    VL.seats(c,chs,.5); },
  wc(c,id){ CIV.SC.wc(c,id); },
  store(c,id){ CIV.store(c,id,{goods:'boxes',crates:1,max:3}); },
};
// upstairs: classrooms round the corridor, one special room a floor
CIV.SC.prog=c=>{ const n=c.floors,sp=n<=3?['staff','lab']:['staff','lab','art','ict','music']; return ['ground',...Array.from({length:n-1},(_,i)=>sp[i]||'class')]; };
CIV.SC.NAME={ground:'Hall & office',staff:'Staffroom & classrooms',lab:'Science & classrooms',art:'Art & classrooms',ict:'Computers & classrooms',music:'Music & classrooms',class:'Classrooms'};
CIV.SC.SPW={staff:5.6,lab:7.2,art:6.6,ict:6.4,music:5.8,class:6.4};
// lockers along the back of a corridor, coat pegs and the children's paintings on the front, a noticeboard
CIV.SC.corridor=(c,H,salt)=>{ const col=CIV.SC.col(c);
  CIV.hangRead(c,'noticeboard',H,['front','back'],1.2,{w:1.0,ts:[.5,.35,.65]},'Read the newsletter',CIV.SAY.newsletter);
  for(let i=0;i<3;i++) CIV.hangRead(c,'civ_poster',H,['front'],1.3,{kind:'kids',w:.7,h:.55,ts:[.12+.3*i,.25+.3*i]});
  const pg=CIV.hangRead(c,'civ_pegs',H,['front'],.85,{w:1.8,ts:[.85,.6,.4,.15]},'Look at the coat pegs',CIV.SAY.pegs);
  const L=CIV.row(c,'lockers',H,'back',{gap:.04,max:10,pad:.4},{n:4,col}); if(L[0]) CIV.lookAt(c,L[0],'Look at the lockers',CIV.SAY.lockersS,{r:1.1}); };
CIV.SC.upper=(c,kind)=>{ const st=CIV.SC.state(c),P=CIV.plan(c,{at:.5,cw:2.0,minF:4.6,hall:CIV.SC.RT.corridor(c),stair:CIV.SC.RT.stairs(c)}),BW=P.back[2]-P.back[0],Ws=CIV.SC.SPW[kind]||6.4;
  const back=CIV.band(c,P.back,BW>=2.2+Ws+5.4?[['wc',2.2],[kind,Ws],['class',null,{many:6.6,min:5.4}]]:[['wc',2.2],[kind,null]]),front=CIV.band(c,P.front,[['class',null,{many:6.8,min:5.4}]]),all=[...back,...front];
  // the board goes on a side wall that is not an outside wall with windows; the door at the other end
  let ci=0; for(const p of all){ const lft=p.r[0]>c.x0+.01||!c.ext.left; p.bs=lft?'left':'right'; p.q={...p.q,at:p.type==='wc'?((p.r[0]+p.r[2])/2<(c.x0+c.x1)/2?'hi':'lo'):(lft?'hi':'lo')}; if(p.type==='class'||p.type===kind) p.n=ci++; }
  // only some classes are in lessons (the rest are at PE, swimming, the library...)
  const cls=all.filter(p=>p.type==='class'||(p.type===kind&&kind!=='staff')),live=new Set(cls.slice().sort((a,b)=>ihash(c.seed,a.n*13+c.floor*71+floor(c.hour))-ihash(c.seed,b.n*13+c.floor*71+floor(c.hour))).slice(0,2)); for(const p of all) p.live=live.has(p); P.liveLeft=st.lesson?live.size:0;
  CIV.rooms(c,back,P.H,CIV.SC.RT); CIV.rooms(c,front,P.H,CIV.SC.RT);
  if(P.S!==null){ CIV.guide(c,P.S); VL.corners(c,'plant',P.S,{keep:false},['fl','fr']); }
  CIV.SC.corridor(c,P.H,c.floor);
  const order=all.slice().sort((a,b)=>(a.type==='class')-(b.type==='class')); for(const p of order){ const f=CIV.SC.F[p.type]; if(f) f(c,p.id,P,p); }
  if((st.brk||st.arrive||(st.h>=15.5&&st.h<15.75))&&CIV.left(c)>1) for(let i=0;i<3;i++) CIV.walk(c,P.H,{role:'Pupil',look:CIV.SC.kid(c,500+i),lines:CIV.SAY.pupil,spd:1.0});
  if(st.open&&CIV.left(c)>0) CIV.walk(c,P.H,{role:'Teacher',look:CIV.SC.adult(c,510),lines:CIV.SAY.teacher,spd:.8});
  if(st.evening&&CIV.left(c)>0) CIV.up(c,P.H,{role:'Caretaker',look:CIV.who(c,520,CIV.U.caretaker),lines:CIV.SAY.caretaker,pose:'work'});
  c.way(); };
// ---------------------------------------------------------------- the school: the ground floor
Object.assign(CIV.SAY,{
  peT:['Warm up! Star jumps! Star jumps are not optional!','If the ball goes on the stage again, whoever kicked it is the new ball.','Bibs on. Reds against blues. Greens, you’re blues today.','Running is just walking with enthusiasm. More enthusiasm, please.'],
  kidPE:['I’m not doing PE, I’ve got a note. It’s from me.','I scored! In the wrong goal, but I scored.','Sir, Tyler’s pretending to be a crab again.','I came third in the egg and spoon. There were three of us.'],
  assembly:['Good morning, everyone. “GOOD MOR-NING MIS-SUS HAR-PER.”','This week’s value is kindness. Kindness to each other, and to the gulls, within reason.','Whoever is humming, I can hear you. I can always hear you.','Sports Day is on Friday. Yes, even if it rains. Especially if it rains.'],
  kidAssembly:['Is it nearly over? It feels nearly over.','I’m on the end so I get the hymn sheet first. It’s a position of power.','Shh. If you talk in assembly the head looks at you. Like that. Exactly like that.','We’re singing the one about the boats. Everybody does the actions. Nobody knows why.'],
  scClub:['We’re rehearsing for the harbour festival. It’s a song about fish. All of it.','I’m a soprano. That means I’m loud.','Miss says I sing like a gull. I think it was a compliment.','We’ve got a solo. It’s me. It’s one line. I’ve practised it a hundred times.'],
  clubT:['Lovely. Now again, and this time all at the same speed.','Breathe from your tummy. Not your nose. Not your — oh, never mind.','Choir is not a punishment. Detention is a punishment. Choir is a gift. Sing the gift.'],
  scParent:['I’m here to pick up Jamie. He’s got the dentist. He doesn’t know yet.','I’ve been waiting for the head for twenty minutes. I sat in this same chair in 1989.','They’ve lost his jumper again. That’s four jumpers. I’m knitting them now, out of spite.','Parents’ evening. They say she’s “a natural leader”. She bosses the dog about.'],
  nurseS:['A wet paper towel cures most things here. The rest get a sticker.','Bumped heads, grazed knees and one child allergic to spelling tests.','Ice pack, sit down, sip of water. Works on the staff, too.','Nobody is too ill for spelling. Mysteriously, everybody is too ill for spelling.'],
  kidHall:['I’m swapping my peas for her pudding. It’s called business.','The custard has a skin. I eat the skin first. It’s the best bit.','Don’t sit there, that’s Tyler’s seat. Tyler’s not here. It’s still his seat.','Is it chips? Please say it’s chips. It’s chips!'],
  queue:['I’m in the queue. I’ve been in the queue since break.','Can I have the crispy bit? The corner bit? The corner of the corner?','Is it fish? It smells like fish. It’s Thursday. It’s always fish on Thursday.','I’m saving a place for my friend. And her friend. And their cousin.'],
  cookS:['Three hundred fish fingers, counted twice. Don’t touch.','The gravy has been going since 1994. We just keep topping it up.','Hairnet on or out you go. That goes for the head as well.','Jam sponge Tuesday, chocolate sponge Thursday. There are riots if it’s the other way round.'],
  wallbars:['You climb three rungs. That’s high enough. That’s plenty high enough.','You hang off the top rung like it’s your first PE lesson. Your shoulders file a complaint.'],
  servery:['A steel counter, still warm. A tray of something that might have been crumble.','The hatch is down. A note on it: “NO SECONDS. THIS MEANS YOU, MR HALE.”'],
  signIn:['You write your name in the visitors’ book. The pen is on a chain, and the chain is on a bigger chain.','A sticker: VISITOR. You wear it with pride, then forget, and wear it all week.'],
  officeT:['If it’s about dinner money, it’s Tuesday. If it’s about the trip, it’s too late.','I’ve put the kettle on. I always put the kettle on. It’s how I survive.','Forty-one absences today. Thirty-eight of them are “a cold”. The surf is very good this week.','The photocopier jams if you look at it. I don’t look at it. I photocopy by feel.'],
  certs:['“OUTSTANDING” — the last inspection, framed. The date has been carefully trimmed off.','A certificate for the Inter-Island Tidy School Award, runner-up, 1998.'],
  photo:['The whole school in rows, squinting into the sun. The back row are all pulling faces, including two teachers.','A school photo from 1974. The head is in it, aged six, already looking disappointed in somebody.'],
  stack:['Stacking chairs. Eleven, twelve… somebody always steals chair thirteen.','Mind the floor. I’ve polished it. I polish it every night and every morning it’s got a crisp on it.','I lock up at ten. I’ve found a child in the hall at half nine twice. Once it was a teacher.','Thirty years caretaker. I know which radiator bangs and which one sulks.'],
  hygiene:['“HAIRNETS. HAIRNETS. HAIRNETS.” Somebody has drawn a gull wearing one.','The allergy list: nuts, gluten, dairy, and Tyler, who is allergic to “anything green”.'],
  officeBoard:['Dinner money, trip money, nits letters, and a photo of the head on a donkey.','“ABSENCES: please ring before 9. Not at 9.01. Not from the beach.”'],
});
CIV.SC.RT.reading=(c,p)=>({name:'book corner',floor:'carpet',wall:'butter',light:{kind:'panel',col:'warm',k:1.3*CIV.SC.lit(c)}});
// a school stage: the platform, red curtains drawn back at the ends, a pelmet with a gold trim, a dark backcloth
FURN.civ_stage={w:4,d:2.2,h:2.3,col:o=>[[0,0,(o.w||4)/2,(o.d||2.2)/2,.45]],build(m,o){ const w=o.w||4,d=o.d||2.2,H=o.H||2.3,W=fc(o.col||0x6b4630,'PLANK'),C=fc(o.cur||0x7a1e22),G=fc(0xd9a62e);
  m.box(0,0,0,w/2,.45,d/2,W); m.box(0,0,d/2+.002,w/2,.43,.004,FM.black,0,1); m.box(0,.45,-d/2+.05,w/2-.35,H-.77,.02,fc(0x2b2420),0,1);
  for(const s of [-1,1]) for(let i=0;i<4;i++) m.box(s*(w/2-.1-i*.1),.45,d/2-.12-(i%2)*.05,.055,H-.45,.05,C,0,63);
  m.box(0,H-.32,d/2-.1,w/2,.32,.05,C,0,63); m.box(0,H-.34,d/2-.045,w/2,.025,.008,G,0,63); }};
// wall bars for PE
FURN.civ_wallbars={w:.9,d:.16,h:2.4,build(m,o){ const w=o.w||.9,h=o.h||2.4,W=fc(0xc79a64); for(const s of [-1,1]) m.box(s*(w/2-.03),0,-.02,.03,h,.05,W); for(let y=.2;y<h-.05;y+=.2) m.box(0,y,-.02,w/2-.06,.028,.016,W,0,63); }};
// a toilet cubicle: side panels off the floor, the door folded back, the WC inside (sit on it from the open front)
FURN.civ_cubicle={w:.9,d:1.3,h:2.0,seats:o=>[[0,-(o.d||1.3)/2+.38,0,.42]],col:o=>{ const w=o.w||.9,d=o.d||1.3; return [[-w/2+.02,0,.02,d/2,2.0],[w/2-.02,0,.02,d/2,2.0],[0,-d/2+.3,.2,.28,.45]]; },
  build(m,o){ const w=o.w||.9,d=o.d||1.3,Pn=fc(o.col||0x3f5d7a),Wt=FM.porcelain; for(const s of [-1,1]){ m.box(s*(w/2-.015),.12,0,.015,1.88,d/2,Pn,0,63); m.box(s*(w/2-.015),0,d/2-.05,.02,.12,.02,FM.chrome); }
    m.box(-w/2+.06,.12,d/2-.42,.015,1.75,.37,Pn,0,63); m.box(0,0,-d/2+.3,.16,.4,.2,Wt); m.box(0,.4,-d/2+.32,.19,.03,.23,fc(0xf3f1ec)); m.box(0,.3,-d/2+.06,.2,.45,.07,Wt); m.box(0,.12,d/2-.02,w/2-.03,.02,.02,Pn,0,63); }};
// school toilets: a row of cubicles down one side, basins at the far end (CIV.wc in a room too small for that)
CIV.SC.wc=(c,id)=>{ const r=c.R(id),L=r.z1-r.z0,cz1=r.z0<=c.z0+.01,col=CIV.SC.col(c); if(r.x1-r.x0<1.95||L<3.0) return CIV.wc(c,id);
  const far=cz1?r.z0:r.z1,near=cz1?r.z1:r.z0,sg=cz1?-1:1,tz=(s,z)=>s==='left'?(r.z1-z)/L:(z-r.z0)/L,span=(s,a,b)=>[min(tz(s,a),tz(s,b)),max(tz(s,a),tz(s,b))];
  let row=[],side=null; for(const s of ['left','right']){ const [f,t]=span(s,near,far-sg*1.15),got=CIV.row(c,'civ_cubicle',id,s,{gap:0,pad:.04,from:f,to:t,max:5},{w:.9,d:1.3,col});
    if(got.length>row.length){ for(const it of row) c.drop(it); row=got; side=s; } else for(const it of got) c.drop(it); if(row.length>=3) break; }
  if(!row.length) return CIV.wc(c,id); const os=side==='left'?'right':'left',bs=[];
  for(const [S,ts] of [[os,[tz(os,far-sg*.5),tz(os,far-sg*.8)]],[cz1?'back':'front',[.5,.3,.7]]]){ const b=CIV.wall(c,'basin',id,[S],{},ts); if(b){ bs.push(b); VL.above(c,b,'mirror',1.15,{w:.5,h:.6}); } }
  if(bs[0]) VL.lookAt(c,bs[0],'Wash your hands',VL.SAY.wc); CIV.lookAt(c,row[0],'Use the toilet',['The lock doesn’t lock. You hold the door shut with one foot, like everyone has since 1971.','Somebody has written “MR HALE IS A ROBOT” on the door, in very neat handwriting.','The toilet roll is the shiny kind. Nobody knows why. Nobody has ever known why.'],{d:.35,r:1.0}); return {row,basins:bs}; };
CIV.SC.G={};
// the hall: the stage at the end away from the dinner hatch, wall bars, long tables at dinner time and benches the rest of the day
CIV.SC.G.hall=(c,P,hall,kit,sv)=>{ const st=CIV.SC.state(c),col=CIV.SC.col(c),hid=hall.id,hr=c.R(hid),kS=kit?CIV.sideTo(c,hid,kit.id):null,sS=kS==='right'?'left':'right',sgn=sS==='right'?1:-1,depth=hr.z1-hr.z0,hw=hr.x1-hr.x0;
  const stH=min(2.3,c.H-.6),sd=clamp(hw*.2,1.6,2.3),sw=min(5.6,depth-1.9),sz=hr.z0+.25+sw/2,wx=sgn>0?hr.x1:hr.x0,m_=(sgn>0?hr.x1<c.x1-.01:hr.x0>c.x0+.01)?WALL_T/2:0,sx=wx-sgn*(m_+.03+sd/2);
  // the walls first: the banner over the stage, the clock, the dinner menu by the hatch
  c.hang('sign',hid,sS,clamp(VL.tOf(c,hid,sS,wx,sz),.1,.9),stH+.08,{w:min(3.0,sw-.8),h:.3,col,ink:0xf4efe6});
  for(const t of [.5,.35,.65]) if(c.hang('clock',hid,'front',t,min(2.5,c.H-.5))) break;
  CIV.hangRead(c,'board',hid,['front'],1.35,{w:.9,h:.65,kind:'black',ts:kS==='left'?[.88,.78]:[.12,.22]},'Read the dinner menu',CIV.SAY.menuS);
  CIV.hangRead(c,'picture',hid,['front'],1.45,{w:1.1,h:.5,ts:sgn>0?[.3,.2]:[.7,.8]},'Look at the school photo',CIV.SAY.photo);
  const stg=c.tryPut('civ_stage',sx,sz,sgn>0?-PI/2:PI/2,{w:sw,d:sd,H:stH}); if(stg) VL.look(c,...c.at(stg,1.0,sd/2+.55),'Look at the stage',CIV.SAY.stage,{it:stg,r:1.3});
  const wb=CIV.row(c,'civ_wallbars',hid,'front',{gap:.2,pad:.45,max:3,from:sgn>0?0:.55,to:sgn>0?.45:1},{w:.9}); if(wb[0]) CIV.lookAt(c,wb[0],'Climb the wall bars',CIV.SAY.wallbars,{r:1.1});
  // the piano in front of the stage, at its end by the corridor
  const pn=stg?c.tryPut('piano',sx-sgn*(sd/2+.36),sz+sw/2-1.0,stg.yaw,{col:0x2b2421}):null,ps=pn?c.tryPut('stool',...CIV.at(c,pn,0,.12),pn.yaw+PI,{col:0x2b2421}):null; if(pn) VL.lookAt(c,pn,'Play the piano',CIV.SAY.piano,{dx:-.5,act(){ sfx.ping(); }});
  // the free floor: clear of the queue at the hatch and of the stage
  const ax0=sgn>0?hr.x0+(kS==='left'?1.35:.7):(stg?sx+sd/2+.9:hr.x0+.7),ax1=sgn>0?(stg?sx-sd/2-.9:hr.x1-.7):hr.x1-(kS==='right'?1.35:.7),az0=hr.z0+.55,az1=hr.z1-1.3,seats=[];
  const dinner=st.h>=11.5&&st.h<14;
  if(dinner){ const fit2=(tw,td,gx,gz)=>[max(0,floor((ax1-ax0-tw)/(tw+gx)+1e-6)+1),max(0,floor((az1-az0-td)/(td+gz)+1e-6)+1)],A=fit2(2.4,1.5,.7,.85),B=fit2(1.5,2.4,.85,.7),al=A[0]*A[1]>=B[0]*B[1];
    const [nx,nz]=al?A:B,tw=al?2.4:1.5,td=al?1.5:2.4,gx=al?.7:.85,gz=al?.85:.7,ox=(ax0+ax1)/2-(nx-1)*(tw+gx)/2,oz=(az0+az1)/2-(nz-1)*(td+gz)/2;
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const t=c.tryPut('longtable',ox+i*(tw+gx),oz+j*(td+gz),al?0:PI/2,{w:2.4,col:0xd9c3a0,bench:0x2f6f73}); if(t) seats.push(t); } }
  else { const by=sgn>0?PI/2:-PI/2,nzB=max(1,floor((az1-az0+.2)/1.8)),oz=(az0+az1)/2-(nzB-1)*.9;
    for(let k=0;k<4;k++){ const x=sgn>0?ax1-.25-k*1.05:ax0+.25+k*1.05; if(sgn>0?x<ax0+.3:x>ax1-.3) break; for(let j=0;j<nzB;j++){ const b=c.tryPut('bench',x,oz+j*1.8,by,{w:1.6,col:0x9a6d3e}); if(b) seats.push(b); } } }
  // who is in the hall
  const assem=st.h>=8.75&&st.h<9.3,pe=st.lesson&&ihash(c.seed,floor(st.h*2)+71)%3===0,club=st.after&&st.h<17&&ihash(c.seed,floor(st.h)+29)%2===0;
  if(dinner&&st.open){ const serving=st.h>=11.75&&st.h<13.5;
    if(serving&&sv) [-1.2,-.45,.3].forEach((dx,i)=>{ if(CIV.left(c)>2){ const q=CIV.stand(c,sv,.45,dx); if(q) c.npc({role:'Pupil',look:CIV.SC.kid(c,30+i),lines:CIV.SAY.queue,x:q[0],z:q[1],yaw:sv.yaw+PI}); } });
    const k=serving?.62:.25; let n=0; for(const t of seats) for(let i=0;i<t.seats.length;i++){ if(CIV.left(c)<2) break; if(c.rng()<k){ n++; c.sit(t,i,{role:'Pupil',look:CIV.SC.kid(c,40+n),lines:CIV.SAY.kidHall}); } }
    if(CIV.left(c)>0) CIV.walk(c,hid,{role:'Teacher on duty',look:CIV.SC.adult(c,60),lines:CIV.SAY.duty,spd:.6}); }
  else if(assem){ let n=0; for(const b of seats) for(let i=0;i<b.seats.length;i++){ if(CIV.left(c)<2) break; if(c.rng()<.85){ n++; c.sit(b,i,{role:'Pupil',look:CIV.SC.kid(c,40+n),lines:CIV.SAY.kidAssembly}); } }
    if(stg&&CIV.left(c)>0){ const q=CIV.near(c,...c.at(stg,-.6,sd/2+.5)); if(q) c.npc({role:'Head teacher',look:CIV.who(c,3,CIV.U.head),lines:CIV.SAY.assembly,x:q[0],z:q[1],yaw:stg.yaw,pose:'stand'}); }
    if(ps&&CIV.left(c)>0) CIV.sitAs(c,ps,0,{role:'Teacher',look:CIV.SC.adult(c,61),lines:CIV.SAY.musicT},CIV.SC.play); }
  else if(pe){ const cx=(ax0+ax1)/2,cz=(az0+az1)/2+.2; c.put('rug',sgn>0?ax0+1.6:ax1-1.6,cz,0,{w:2.6,d:min(2.0,az1-az0-.6),col:0x3f5d7a});
    for(let i=0;i<8;i++){ if(CIV.left(c)<2) break; const a=i/8*TAU,q=CIV.near(c,(sgn>0?ax0+1.6:ax1-1.6)+sin(a)*1.6,cz+cos(a)*1.25); if(q) c.npc({role:'Pupil',look:CIV.SC.kid(c,40+i),lines:CIV.SAY.kidPE,x:q[0],z:q[1],yaw:a+PI,pose:'stand'}); }
    if(CIV.left(c)>0){ const q=CIV.near(c,sgn>0?ax0+1.6:ax1-1.6,cz); if(q) c.npc({role:'PE teacher',look:CIV.SC.adult(c,62,{top:0x2f6f73,bot:0x23304a}),lines:CIV.SAY.peT,x:q[0],z:q[1],yaw:-sgn*PI/2,pose:'stand'}); } }
  else if(club&&pn){ for(let i=0;i<5;i++){ if(CIV.left(c)<2) break; const q=CIV.near(c,...c.at(pn,(i-2)*.55,1.6+(i%2)*.35)); if(q) c.npc({role:'Pupil',look:CIV.SC.kid(c,40+i),lines:CIV.SAY.scClub,x:q[0],z:q[1],yaw:pn.yaw+PI,pose:'stand'}); }
    if(ps&&CIV.left(c)>0) CIV.sitAs(c,ps,0,{role:'Choir teacher',look:CIV.SC.adult(c,63),lines:CIV.SAY.clubT},CIV.SC.play); }
  if((st.h>=17&&st.h<22)&&CIV.left(c)>0) CIV.up(c,hid,{role:'Caretaker',look:CIV.who(c,64,CIV.U.caretaker),lines:CIV.SAY.stack,pose:'work'});
  VL.seats(c,seats,dinner?.3:.35); };
// the kitchen behind the dinner hatch
CIV.SC.G.kitchen=(c,kit,hall,sv)=>{ const st=CIV.SC.state(c),kid=kit.id,KS=CIV.sides(c,kid).filter(s=>!hall||s!==CIV.sideTo(c,kid,hall.id)),cook=st.h>=8.5&&st.h<14.5&&st.open,serving=st.h>=11.75&&st.h<13.5;
  CIV.hangRead(c,'noticeboard',kid,KS,1.3,{w:.8},'Read the hygiene notices',CIV.SAY.hygiene);
  const sL=sv&&CIV.sideTo(c,kid,hall.id)==='right'?-1:1,rg_=VL.mid(c,'range',kid,PI/2,{w:1.4,dx:-sL*.36}); CIV.wall(c,'kitchen',kid,KS,{w:1.8,hob:false,sink:true,upper:false}); CIV.wall(c,'kitchen',kid,KS,{w:1.2,hob:false,sink:false,upper:false}); CIV.wall(c,'fridge',kid,KS,{},[.9,.1,.8,.2]); CIV.wall(c,'shelf',kid,KS,{w:1.0,d:.45,h:1.8,goods:'cans',col:FM.steel},[.1,.9,.2,.8]); const k1=rg_;
  const menu=VL.menu('School dinners',()=>'“'+pick(CIV.SAY.dinner,R)+'”',[VL.food('School dinner',3,35,'Fish fingers, chips and peas. The peas are optional. The chips are not.'),VL.food('Jam sponge & custard',1,12,'The custard has a skin. The skin has a skin.'),VL.food('Carton of milk',1,4,'Slightly warm, as is traditional. The straw goes in on the fourth try.'),VL.info('Seconds','Only if you’ve finished your peas')]);
  if(sv){ if(serving&&CIV.left(c)>0){ CIV.behind(c,sv,{role:'Dinner lady',verb:'Order from',look:CIV.who(c,20,CIV.U.dinner),lines:CIV.SAY.dinner,menu,pose:'work',dx:-.5}); if(CIV.left(c)>0) CIV.behind(c,sv,{role:'Dinner lady',look:CIV.who(c,21,CIV.U.dinner),lines:CIV.SAY.dinner,pose:'work',dx:.8}); }
    else VL.on(c,sv,'Look at the servery',{r:1.2,act(){ UI.say('',pick(cook?CIV.SAY.dinnerShut:CIV.SAY.servery,R),3400); }}); }
  if(cook&&k1&&CIV.left(c)>0){ const q=CIV.stand(c,k1,.38); if(q) c.npc({role:'Cook',look:CIV.who(c,22,CIV.U.dinner),lines:CIV.SAY.cookS,x:q[0],z:q[1],yaw:k1.yaw+PI,pose:'work'}); } };
CIV.SC.G.office=(c,of,lob,ct)=>{ const st=CIV.SC.state(c),oid=of.id,OS=CIV.sides(c,oid).filter(s=>s!==CIV.sideTo(c,oid,lob));
  CIV.hangRead(c,'board',oid,OS,1.15,{w:1.2,h:.8,kind:'cork'},'Read the office board',CIV.SAY.officeBoard);
  const d1=CIV.desk(c,oid,OS,{w:1.3,d:.65,phone:true}); CIV.wall(c,'filing',oid,OS,{},[.9,.1,.8]); CIV.wall(c,'copier',oid,OS,{},[.15,.85,.3]);
  const kt=CIV.wall(c,'kitchen',oid,OS,{w:1.2,sink:false,hob:false,upper:false},[.7,.3,.5]); if(kt) CIV.tea(c,...CIV.at(c,kt,0,.45),{it:kt});
  const menu=VL.menu('School office',()=>'“'+pick(CIV.SAY.secretary,R)+'”',[
    VL.free('Sign in as a visitor','A lanyard and a sticker',()=>{ UI.say('School secretary',pick(CIV.SAY.signIn,R),4200); return ''; }),
    VL.free('Ask about lost property','The box by the door',()=>{ UI.say('School secretary',pick(['Have a look in the box. If it’s a jumper, it’s yours. They’re all yours now.','A coat? Blue? With a name in it? Ha! A name. That’s a good one.'],R),4200); return ''; }),
    VL.free('Ask to see the head','“Have you got an appointment?”',()=>{ UI.say('School secretary',pick(['The head’s door is always open. Not to you, though. Not without an appointment.','I’ll see if she’s free. She’s not. She’s eating a biscuit and pretending to read a report.'],R),4200); return ''; }),
    VL.info('Enrol a child','Forms in triplicate, from the council')]);
  if(ct){ const [bx,bz]=VL.front(c,ct,.45);
    if(st.open&&CIV.left(c)>0){ CIV.behind(c,ct,{role:'School secretary',verb:'Speak to',look:CIV.SC.adult(c,1,{top:0x8a3f4a}),menu,pose:'work'},.42); VL.look(c,...c.at(ct,1.0,(ct.o.d||.55)/2+.45),'Sign the visitors’ book',CIV.SAY.signIn,{it:ct,r:1.0}); }
    else VL.look(c,bx,bz,'Ring the office bell',CIV.SAY.officeShut,{it:ct,sfx:'ping',r:1.1}); }
  if(d1&&st.open&&c.rng()<.7&&CIV.left(c)>0) c.sit(d1.chair,0,{role:'Office assistant',look:CIV.SC.adult(c,2),lines:CIV.SAY.officeT}); };
CIV.SC.G.head=(c,hd)=>{ const st=CIV.SC.state(c),hid=hd.id,HS=CIV.sides(c,hid);
  CIV.hangRead(c,'picture',hid,HS,1.4,{w:.55,h:.42,ts:[.3,.7]},'Read the certificates',CIV.SAY.certs);
  const bx=CIV.boss(c,hid,HS,{w:1.4,d:.75,desk:{pc:1,papers:true,mug:true,lamp:true}}); CIV.wall(c,'bookcase',hid,CIV.inner(c,hid),{w:1.0,col:0x6b4630},[.15,.85]); CIV.wall(c,'filing',hid,CIV.inner(c,hid),{},[.9,.1]); VL.corners(c,'plant',hid,{keep:false});
  if(bx&&st.open&&!(st.h>=8.75&&st.h<9.3)&&CIV.left(c)>0) c.sit(bx.chair,0,{role:'Head teacher',verb:'Speak to',look:CIV.who(c,3,CIV.U.head),lines:CIV.SAY.head});
  if(bx&&bx.vis[0]&&st.lesson&&c.rng()<.4&&CIV.left(c)>0) c.sit(bx.vis[0],0,{role:'Pupil',look:CIV.SC.kid(c,4),lines:CIV.SAY.told});
  if(bx) VL.seats(c,bx.vis,1); };
CIV.SC.G.medical=(c,md)=>{ const st=CIV.SC.state(c),mid=md.id,MS=CIV.sides(c,mid);
  CIV.hangRead(c,'civ_poster',mid,MS,1.3,{kind:'hands',w:.5,h:.7},'Read the poster',['“CATCH IT. BIN IT. KILL IT.” A tissue looks heroic.','“HAVE YOU WASHED YOUR HANDS?” Underneath, in pencil: “yes (once)”.']);
  const cb=CIV.wall(c,'cabinet',mid,CIV.inner(c,mid),{w:.8,goods:'jars',col:FM.white},[.15,.85,.3]); if(cb) CIV.lookAt(c,cb,'Look in the first-aid cupboard',CIV.SAY.medical,{r:1.1});
  let cot=null; for(const s of MS){ for(const t of [.5,.35,.65]){ const [x,z,y]=c.wallPos('cot',mid,s,t,{d:.8}); cot=c.tryPut('cot',x,z,y+PI/2,{col:0xe9e2d4,cover:0x9fc9e0}); if(cot) break; } if(cot) break; } const bs=CIV.wall(c,'basin',mid,MS,{},[.85,.15,.7]); if(bs) VL.lookAt(c,bs,'Wash your hands',VL.SAY.wc); const ch=CIV.wall(c,'chair',mid,MS,{col:0x3f5d7a},[.3,.7]);
  if(cot&&st.lesson&&c.rng()<.6&&CIV.left(c)>0) c.sit(cot,0,{role:'Pupil',look:CIV.SC.kid(c,5),lines:CIV.SAY.sick});
  if(st.open&&c.rng()<.6&&CIV.left(c)>0) CIV.up(c,mid,{role:'First aider',look:CIV.who(c,6,CIV.U.nurse),lines:CIV.SAY.nurseS});
  VL.seats(c,[cot,ch].filter(Boolean),1); };
CIV.SC.G.reading=(c,rd)=>{ const st=CIV.SC.state(c),rid=rd.id,r=c.R(rid),RS=CIV.sides(c,rid),inn=CIV.inner(c,rid);
  CIV.hangRead(c,'civ_poster',rid,RS,1.25,{kind:'kids',w:.8,h:.6},'Look at the posters',['“READING IS MAGIC”, with a wizard who looks a lot like the caretaker.','A chart of gold stars. One child has more stars than there are books.']);
  const bc=[]; for(const t of [.25,.75,.5]){ const b=CIV.wall(c,'bookcase',rid,inn.length?inn:RS,{w:1.0,h:1.4,col:0xd9a62e,n:3},[t,.15,.85]); if(b) bc.push(b); } if(bc[0]) CIV.lookAt(c,bc[0],'Read a picture book',CIV.SAY.bookcorner,{r:1.1});
  c.put('rug',(r.x0+r.x1)/2,(r.z0+r.z1)/2,0,{w:min(2.4,r.x1-r.x0-1.0),d:min(2.0,r.z1-r.z0-1.4),col:0x5d7a4a});
  const bb=[]; for(const [fx,fz] of [[.3,.4],[.7,.4],[.5,.68],[.3,.68]]){ const b=c.tryPut('civ_beanbag',lerp(r.x0,r.x1,fx),lerp(r.z0,r.z1,fz),c.rr(-PI,PI),{col:[0xc9502f,0x2f6f73,0xd9a62e,0x8a3f4a][bb.length%4]}); if(b) bb.push(b); }
  if(st.lesson||st.after){ let n=0; for(const b of bb){ if(CIV.left(c)<2||n>=2) break; if(c.rng()<.55){ n++; CIV.sitAs(c,b,0,{role:'Pupil',look:CIV.SC.kid(c,7+n),lines:CIV.SAY.pupil},CIV.read); } } }
  VL.seats(c,bb,1); };
CIV.SC.ground=c=>{ const {x0,x1,z0,z1}=c,D=c.D,st=CIV.SC.state(c),col=CIV.SC.col(c),RT=CIV.SC.RT,cw=2.2,Fd=clamp(D*.38,4.6,6.0);
  const P=CIV.plan(c,{at:(D-cw-Fd)/D,cw,minF:4.4,hall:RT.corridor(c),stair:RT.stairs(c)}),H=P.H,zf=P.zf;
  // the front: the entrance lobby round the street door; the office beside it on the wider side, with its window onto the lobby
  const dr=c.doors[0]||{lx:(x0+x1)/2,w:1.2},lw=clamp(c.W*.24,3.6,4.4); let la=min(c.snapX(dr.lx-lw/2,.5),dr.lx-dr.w/2-.6),lb=max(c.snapX(dr.lx+lw/2,.5),dr.lx+dr.w/2+.6); if(la<x0+2.4) la=x0; if(lb>x1-2.4) lb=x1;
  const lob=CIV.rm(c,[la,zf,lb,z1],RT.lobby(c)); c.open(lob,H,{pass:1.4});
  const A=la-x0,B=x1-lb,offL=A>=B,AW=offL?A:B,BW=offL?B:A;
  // rooms either side of the lobby, listed from the lobby outward: [type, width (null: the rest), optional, door]
  const lay=(a,b,list,hiSide)=>{ let L=list.slice(); const W=b-a,fx=l=>l.reduce((s,e)=>s+(e[1]||0),0),nn=l=>max(1,l.filter(e=>!e[1]).length);
    while(W-fx(L)<2.6*nn(L)&&L.some(e=>e[2])) L.splice(L.map(e=>!!e[2]).lastIndexOf(true),1);
    if(hiSide) L.reverse(); const xs=CIV.split(c,a,b,L.map(e=>e[1])); return L.map((e,i)=>({type:e[0],r:[xs[i],zf,xs[i+1],z1],q:{...(e[3]||{})},n:0})); };
  const OL=AW>=6.0?[['office',3.3,0,{at:offL?'lo':'hi'}],['head',null],['wc',2.3,1],['medical',2.8,1]]:[['office',null,0,{at:offL?'lo':'hi'}]],front=[];   // (when room runs short the sick bay goes before the toilets)
  if(AW>0) front.push(...(offL?lay(x0,la,OL,true):lay(lb,x1,OL,false)));
  const used=new Set(front.map(p=>p.type)),want=['head','wc','medical','reading'].filter(t=>!used.has(t)),WD={head:3.4,medical:2.8,wc:2.3,reading:3.2},OT=want.map((t,i)=>[t,i?WD[t]:null,i?1:0]);
  if(BW>0) front.push(...(offL?lay(lb,x1,OT,false):lay(x0,la,OT,true)));
  // behind the corridor: the kitchen, the hall, and in the widest schools a classroom for the youngest
  const BK=P.back[2]-P.back[0],back=CIV.band(c,P.back,BK>=18?[['kitchen',3.6,{at:'lo'}],['hall',null,{dw:1.2}],['class',min(6.8,BK-13.1)]]:[['kitchen',3.6,{at:'lo'}],['hall',null,{dw:1.2}]]);
  for(const p of back) if(p.type==='class'){ p.bs='left'; p.q={at:'hi'}; p.n=0; p.live=st.lesson&&ihash(c.seed,floor(st.h)+5)%4>0; }
  P.liveLeft=back.some(p=>p.live)?1:0;
  CIV.rooms(c,front,H,RT); CIV.rooms(c,back,H,RT);
  const all=[...front,...back],T=t=>all.find(p=>p.type===t),of=T('office'),kit=T('kitchen'),hall=T('hall');
  // the office window and the dinner hatch go in before anything else
  const ct=of?CIV.hatch(c,of.id,lob,{h:1.05,d:.55,col:0xc79a64,top:FM.lgrey,stuff:true,y0:2.1,sign:col,frame:0x9aa3a6,glass:true}):null; if(of&&!ct) c.link(of.id,lob,{door:true,w:.95});
  const sv=kit&&hall?CIV.hatch(c,kit.id,hall.id,{h:.95,d:.66,col:FM.steel,top:FM.steel,stuff:true,y0:2.15,sign:col,frame:0x8d9294}):null; if(kit&&hall&&!sv) c.link(kit.id,hall.id,{door:true,w:.95});
  // the lobby: the honours board, chairs for visitors, the trophy cabinet, lost property
  const oS=offL?'right':'left',T_=f=>oS==='right'?f:1-f,holds=c.doors.map(d=>CIV.hold(c,d.lx,z1-1.15,d.w/2+.4,1.1));
  // (the honours board hangs over the visitors' chairs and is read from a step back: in front of the chairs is for talking to whoever waits there)
  const hb=CIV.hangRead(c,'civ_honours',lob,[oS],1.2,{w:1.3,h:.9,ts:[T_(.5),T_(.4),T_(.6)]});
  CIV.hangRead(c,'noticeboard',lob,[oS,'front'],1.15,{w:.9,ts:[T_(.12),T_(.88),.2,.8]},'Read the newsletter',CIV.SAY.newsletter);
  const vc=CIV.wall(c,'waiting',lob,[oS],{n:3,col},[T_(.5),T_(.4),T_(.6),T_(.3)]);
  const tc=CIV.wall(c,'cabinet',lob,[oS],{w:.9,goods:'jewels',col:0xc79a64},[T_(.9),T_(.84)]); if(tc) CIV.lookAt(c,tc,'Look at the trophies',CIV.SAY.trophyS,{r:1.1});
  const lp=CIV.wall(c,'crate',lob,[oS],{s:.6,col:0x3f5d7a},[T_(.74),T_(.26),T_(.78),T_(.22),T_(.1)]); if(lp) CIV.lookAt(c,lp,'Rummage in lost property',CIV.SAY.lostS,{r:1.1});
  for(const h of holds) c.drop(h); CIV.bigPlant(c,lob,['fl','fr','lf','rf'],{keep:false});
  if(hb){ const p=(vc&&hypot(vc.x-hb.x,vc.z-hb.z)<1.5&&CIV.stand(c,hb,1.1))||CIV.stand(c,hb,.5); if(p) VL.look(c,p[0],p[1],'Read the honours board',CIV.SAY.honours,{it:hb,r:1.2}); }
  if(vc&&st.open){ const k=(st.arrive||(st.h>=15.25&&st.h<15.75))?.7:.3; for(let i=0;i<vc.seats.length;i++){ if(CIV.left(c)<1) break; if(c.rng()<k) c.sit(vc,i,i===0&&st.lesson?{role:'Pupil',look:CIV.SC.kid(c,8),lines:CIV.SAY.told}:{role:'Parent',look:CIV.SC.adult(c,9+i),lines:CIV.SAY.scParent}); } }
  if((st.arrive||(st.h>=15.25&&st.h<15.75))&&CIV.left(c)>1) for(let i=0;i<2;i++) CIV.up(c,lob,{role:'Parent',look:CIV.SC.adult(c,12+i),lines:CIV.SAY.scParent});
  if(vc) VL.seats(c,[vc],1);
  // the rooms
  if(of) CIV.SC.G.office(c,of,lob,ct); const hd=T('head'),md=T('medical'),rd=T('reading'); if(hd) CIV.SC.G.head(c,hd); if(md) CIV.SC.G.medical(c,md); if(rd) CIV.SC.G.reading(c,rd);
  for(const p of all) if(p.type==='wc') CIV.SC.wc(c,p.id);
  if(kit) CIV.SC.G.kitchen(c,kit,hall,sv); if(hall) CIV.SC.G.hall(c,P,hall,kit,sv); for(const p of back) if(p.type==='class') CIV.SC.F.class(c,p.id,P,p);
  // the corridor: coat pegs, children's paintings, the guide by the stairs
  for(let i=0;i<2;i++) CIV.hangRead(c,'civ_pegs',H,['back','front'],.55,{w:1.6,ts:[.15,.85,.3,.7]},i?undefined:'Look at the coat pegs',i?undefined:CIV.SAY.pegs);
  for(let i=0;i<3;i++) CIV.hangRead(c,'civ_poster',H,['back','front'],1.3,{kind:'kids',w:.7,h:.55,ts:[.42,.58,.25,.75]},i?undefined:'Look at the paintings',i?undefined:CIV.SAY.display);
  if(P.S!==null){ CIV.guide(c,P.S); VL.corners(c,'plant',P.S,{keep:false},['fl','fr']); }
  if((st.brk||st.arrive||(st.h>=15.5&&st.h<15.75))&&!(st.h>=11.5&&st.h<13.25)&&CIV.left(c)>1) for(let i=0;i<3;i++) CIV.walk(c,H,{role:'Pupil',look:CIV.SC.kid(c,90+i),lines:CIV.SAY.pupil,spd:1.0});
  if(st.h>=17.5&&st.h<21&&CIV.left(c)>0) CIV.up(c,H,{role:'Cleaner',look:CIV.who(c,95,CIV.U.cleaner),lines:CIV.SAY.cleanerS,pose:'work'});
  c.way(); };
VEN.school={name:'School',door:'the school',ex:.84,hours:VL.open(8,18),
  busy:h=>h<7.5||h>=18.5?0:h<9?.7:h<15.5?.9:.35,
  floorName:(i,c)=>CIV.SC.NAME[CIV.SC.prog(c)[i]]||'Classrooms',
  build(c){ CIV.res=0; const kind=CIV.SC.prog(c)[c.floor]||'class'; if(kind==='ground') CIV.SC.ground(c); else CIV.SC.upper(c,kind); }};
// ================================================================ the libraries
// Open floors with a band of small rooms along the back wall (toilets, the workroom, a craft room, the archive store...) and
// the stairs or the lift at the back right, open onto the floor. Ground floor: the lending library (the issue desk and the
// returns box by the street door, new books, the news corner by the windows, computers, the stacks). Upstairs, as many as
// the building has: the children's library (the story corner), study & computers (the enquiry desk, the card catalogue),
// the reading room (green lamps), local history (maps, models, the archive), non-fiction. Open 9 to 8: librarians, readers,
// browsers, students, children at story time. After closing a librarian finishes the returns, a cleaner, then nobody.
CIV.LB={H:[]};
CIV.U.librarian={top:0x5a4a6a,bot:0x2e3440,shoe:0x1b1817,acc:0x8a3f4a,wear:P=>[P(['skirt','trouser','trouser']),'sleeve',P(['bun','hairS','hairL']),...(P([0,1])?['jacket']:[])]};
CIV.U.archivist={top:0x6b5a45,bot:0x3f4a52,shoe:0x5a3d28,acc:0x6b5a45,wear:P=>['trouser','sleeve','jacket',P(['hairS','bun'])]};
CIV.U.kidsLib={top:0xd9a62e,bot:0x2f6f73,shoe:0xc9502f,acc:0xc9502f,wear:P=>[P(['skirt','trouser']),'sleeve',P(['hairL','bun','hairS'])]};
CIV.LB.BOOKS=['Gulls: A Complaint','The Ferry Timetable (Annotated, With Swearing)','Knitting for Lighthouse Keepers','So You’ve Moved Next to a Volcano','101 Uses for Driftwood','Low Tide: A Thriller','Cinder Bay: A History (Abridged)','Crabs and How to Avoid Them','The Chip Shop at the End of the World','Teach Yourself Gull','Murder at the Regatta','Fifty Shades of Fog','The Goat Who Went to Sea'];
Object.assign(CIV.SAY,{
  librarian:['Shh. Oh — it’s you. Still: shh.','That book is forty years overdue. I’m not angry. I’m keeping a list.','The Dewey Decimal System is the closest thing this island has to law and order.','Yes, we have the internet. No, you can’t eat crisps near it.','Somebody keeps shelving “Gulls: A Complaint” under Horror. I’ve stopped arguing.','We close at eight. That’s not a suggestion. That’s a prophecy.','Quiet, please. There’s a quiet floor upstairs, and a quieter one above that.'],
  libShut:['We’re closed. I’m only here because the returns box was full of somebody’s whole shed.','Opening hours are on the door. The door is behind you. Goodnight.','The library opens at nine. The books will still be here. They don’t go anywhere. Mostly.'],
  join:['There. Your library card. We’ve spelt your name the island way.','Welcome. Three books at a time, three weeks each, and no reading in the bath.','You’re a member now. You get a card, a bookmark and a lifetime of being shushed.'],
  fine:['Fine paid. The book was “Punctuality for Beginners”. The irony is noted.','Two dollars. That book was due back in 1997. It was not you. It is now you.','Thank you. The fines fund the new books. You have just bought a third of a thriller.'],
  reader:['Shh. I’m at the good bit.','I come here for the warm. The books are a bonus.','Third time I’ve read this. The butler did it every time.','Don’t tell me how it ends. I can see that you know how it ends.','I’ve been on page forty for a week. It’s a very long page forty.'],
  browser:['I’m looking for a book. It’s blue. It’s about a man. Or a boat.','Everything I want is on the bottom shelf. Every single time.','Is there a section for books about sections?','I’ve taken out “Teach Yourself Gull” three times. I still can’t.','I only came in to use the toilet. That was two hours ago.'],
  borrower:['Just these six. And these four. Is ten too many? It’s a long winter.','I’m returning this. It’s a bit wet. The bath was a bit wet.','Have you got the one about the lighthouse? Not that one. The other one. Yes. No.','I’ve come to renew it. Again. I’ve had it since the spring. I’m on page nine.','They said it was a thriller. It’s about tax. Thrilling tax, mind.'],
  student:['Exams on Monday. I’ve made a revision timetable. That counts as revision.','If I sit near the books some of it goes in. It’s called osmosis.','I’m not asleep. I’m resting my eyes on the important page.','I’ve highlighted the whole chapter. It’s all important. It’s all yellow.'],
  pcUser:['I’m applying for a job on the mainland. Third time this year.','It’s loading. It’s been loading since lunchtime.','I’m not on social media, I’m doing research. About my ex.','Forty minutes a go, they give you. I’ve spent thirty-eight of them logging in.'],
  napper:['Zzz… mmh. Not asleep. Just… reading… with my eyes shut…','Zzz. The newspaper rises and falls, gently.','Zzz… overdue… zzz… I’ll bring it back… zzz.','Zzz. A small, polite, library snore.'],
  storyteller:['“…and the little gull said: that’s MY chip.” Everybody together!','Sit down, everybody. Bottoms on beanbags. Story time.','This one’s about a goat who goes to sea. Yes, again. It’s the favourite.','Who can make the noise a ferry makes? Not that loud, Tyler.','Hands up who’s been to the volcano. Hands down who touched it. Good.','“The end.” No, that’s the end. Books end. It’s what they do.'],
  kidLib:['Can I take out ten books? Mum says three. I say ten.','I’ve read every dinosaur book. Every one. Even the boring one.','Story time! Is it story time? It’s story time!','The beanbag ate my shoe.','I’m drawing a gull. It’s eating a chip. It’s the best gull.'],
  parentLib:['If he picks the volcano book again I’m hiding it.','It’s free, it’s warm and they don’t mind the noise. Much.','I came for one book. I’ve got eleven, a toddler, and no bag.','Story time is the only half hour of the week I sit down.'],
  kidsLib:['Story time is at ten and half past three. Beanbags first come, first served. No pushing. I mean it, Tyler.','We lend books to anyone under twelve, and to grown-ups who promise to do the voices.','Picture books go back in the boxes. Any box. I’ve given up on order.','Yes, the dinosaur book is out. It’s always out. There’s a waiting list. It has forty names on it.','Rhyme time is Wednesdays. Bring a toddler. Or just come and clap, nobody checks.','Somebody has drawn a moustache on every princess in this book. Somebody very thorough.'],
  refLib:['Reference desk. If it’s a fact, it’s in a book. If it’s a rumour, it’s in the café.','The answer is in the 500s. Most answers are in the 500s.','We found a man’s lost cat in a book once. Don’t ask. It was a big book.','The encyclopaedia is from 1981, but the volcano hasn’t changed much.','You can book a computer for forty minutes. The fast one is number three. The one with the sticky R key.','Shh. That’s not me being rude. It’s the job description.'],
  attendant:['Pencils only in the reading room. Pens make the old books nervous.','Silence, please. Whispering is a sort of silence. Coughing is not.','The green lamps were put in in 1931. So was I, apparently.','That gentleman has been asleep since Tuesday. We let him. He’s a regular.','No food, no drink, no phones, no humming. Especially no humming.','The portraits watch you read. It keeps standards up.'],
  headLib:['Budget meeting. They want to cut the newspapers. I want to cut the council.','My office. Mind the boxes. They’re donations. Mostly cookery books from 1974.','Forty years I’ve run this library. We’ve had one fire, two floods and a goat.','The mobile library van broke down again. It’s in a hedge near Hollow Point.','I am the head librarian. That means I get the chair with arms.','If you’re here about the overdue fines, the amnesty ended in 1998.'],
  archivist:['Gloves on, please. That paper is older than the harbour.','Everything this island ever argued about is in a box somewhere down here. Mostly boundaries. And goats.','That map? 1871. The man who drew it was seasick. You can tell.','Looking for your family? Every family on this island turns up in the parish rolls sooner or later.','We have every Courier since 1888. The headline in 1888 was “FERRY LATE”.','People think archives are dusty. They are. That’s not the point.'],
  historyV:['My great-grandad’s in this photo. Third from the left. The one holding the fish.','The old harbour used to be twice as big. Then the volcano had opinions.','I’m researching the 1902 eruption. Apparently the goats knew first.','I came in for a map. I’ve been here since lunch. There are so many maps.'],
  shelver:['Returns: forty-two books, one sandwich and a live crab. Thursday, then.','I like it after closing. The books don’t talk back.','You can’t stay, we’re shut. Well… two minutes. Don’t touch the returns.','Every book back on its shelf. Every night. It’s like tucking in four thousand children.','Somebody returned a book about patience nine months late. Fair enough.','The trolley’s got a wonky wheel. It always goes left. Like the politics here.'],
  workL:['Book repairs. Somebody used a kipper as a bookmark. A real kipper.','Twelve new books in, twelve old ones out. It’s the circle of life, with stamps.','Sticky-back plastic. Miles of it. Every new book gets a coat.','We’re getting new books in on the ferry. If the ferry ever comes.','I’m mending “Low Tide: A Thriller”. Somebody tore out the last page. Again.','Tea break. Don’t tell the head librarian. She knows. She lets us.'],
  cleanerL:['Mind the floor, it’s wet. It’s a library. Even the floor is quiet.','You would not believe what people leave in books. Bus tickets, recipes, a whole kipper.','I hoover round the sleeping ones. They don’t mind.','I dust the top shelves on Tuesdays. Nobody’s read a top shelf since 1964.'],
  titles:['You pull out “Gulls: A Complaint”. It is mostly a complaint.','“The Ferry Timetable (Annotated, With Swearing)”. Someone has done a lot of annotating.','“Knitting for Lighthouse Keepers”. Chapter one: the very long scarf.','“So You’ve Moved Next to a Volcano”. Somebody has underlined “don’t”.','“101 Uses for Driftwood”. Use 102, pencilled in the back: “more driftwood”.','“Low Tide: A Thriller”. The last page has been torn out. Of course it has.','“Cinder Bay: A History (Abridged)”. It is nine hundred pages.','“Crabs and How to Avoid Them”. Well-thumbed.','“The Chip Shop at the End of the World”. A romance. The cod is a metaphor.'],
  nonfic:['“A Short History of Rain”. It is not short.','“Volcanoes: An Owner’s Manual”. The index says “running, see p. 1”.','“The Island Book of Knots”. Somebody has tied a knot in the bookmark.','“Seaweed and You”. It has recipes. You put it back.','“Accountancy for Fishermen”. It falls open at a page about crying.'],
  news:['The Cinder Bay Courier: “FERRY LATE AGAIN”, “GULL STEALS PASTY FROM MAYOR”, and the tide tables.','Yesterday’s paper. Somebody has done the crossword in pen, wrongly, with great confidence.','The mainland papers, two days old. The news is still bad, just older.'],
  newBooks:['NEW THIS WEEK: three cookbooks, a thriller about a lighthouse and a book about gulls by a man who hates gulls.','A little sign: “STAFF PICK!” on a book about tea. The staff has picked tea.'],
  cards:['The card catalogue. You pull a drawer: GOAT, GOATS, GOATS (STORIES OF), GOATS AT SEA.','Card after card in tiny handwriting. Somebody has filed “Volcano” under “Things That Are Fine”.','A drawer labelled “MISC”. It is the fullest drawer.'],
  noticesL:['LIBRARY NOTICES: knitting club Tuesdays, rhyme time Wednesdays, “please do not feed the reading group”.','LOST: one pair of reading glasses. If found, please read this notice aloud to their owner.','“Help us! Volunteers wanted to shelve, mend and shush.”'],
  quietSign:['A sign: QUIET PLEASE. Somebody has written underneath, very small: “sorry”.','A sign: PLEASE DO NOT REARRANGE THE BOOKS BY COLOUR. Somebody has, a bit.'],
  mapchest:['You slide out a drawer: a sea chart of the bay, 1911, with a sea monster drawn in one corner. Probably decoration.','Plans of the old harbour, a lighthouse elevation and a map with the volcano labelled “DO NOT”.'],
  oldmap:['An old map of the island, coloured by hand. The coast is roughly right. The volcano is very large.','A chart of the bay with soundings in fathoms and a note: “here be gulls”.','A street plan from 1920. Half the streets have different names now. One is just called “Mud”.'],
  microfilm:['The Cinder Bay Gazette, 1911, on microfilm. Page four: a goat elected to the harbour board.','You turn the handle and a hundred years of newspapers slide past in a blur.','Births, deaths, and a very long letter about the price of herring.','The reader hums. Somewhere on this reel is a wedding, a shipwreck and a very cross mayor.'],
  lbPhotos:['Old photographs: the harbour full of sail, a brass band, a man holding a very large crab.','The 1902 eruption, photographed from a boat. The photographer was clearly rowing away.'],
  ship:['A model of the old ferry, the Marigold, in a glass case. It was late for its own launch.','A ship in a bottle. A label says it took the lighthouse keeper eleven years.'],
  bust:['A marble bust of the island’s first librarian. She looks about to say “shh”.','The first librarian again, in marble. Somebody has given her a paper hat. Nobody has taken it off.'],
  lbDisplay:['A glass case: a fisherman’s knife, three old coins and a ferry ticket from 1938 (still valid, says a note).','Old photographs of the harbour, buttons, a brass compass and a very old rock bun.','A case of things found on the beach: a bottle with a message (“HELLO”), a boot, a bit of a figurehead.'],
  globe:['You spin the globe. Cinder Bay isn’t on it. Somebody has drawn it on in biro, a bit too big.','The globe is so old half the countries have changed names. The sea is still the sea.'],
  lbPortrait:['A portrait of a stern man with sideburns: “The Founder”. Nobody remembers what he founded.','A painting of the library in 1890. The gulls were already there.','A portrait of a woman holding a book and a cat. The cat looks like it runs the place.'],
  dictionary:['The big dictionary. You look up “library”: “a place where you are shushed”. Somebody has added that in pencil.','You look up “gull”. Someone has written “BIN THIEF” in the margin.','The dictionary falls open at “quiet”. Of course it does.'],
  returnsBox:['You post a book through the returns slot. It lands with a thump on a lot of other books.','RETURNS. A note taped on: “NOT FOR POST. NOT FOR CRABS.”'],
  kidsBooks:['A picture book about a lighthouse that was scared of the dark. You read the whole thing. It ends well.','“Where’s the Gull?” On every page the gull is eating something.','“The Very Hungry Goat”. It eats a boat. It is very well-loved, and a bit sticky.','“Ten Little Crabs”. By the end there are none. Very honest, for a picture book.'],
  craftL:['Glue, glitter and paper plates. Somebody has made a gull out of everything.','A sign: “CRAFT CLUB SATURDAYS. PARENTS: WEAR OLD CLOTHES.”'],
  meetingL:['The whiteboard still says “BOOK GROUP: WHO KILLED THE BUTLER?” and, underneath, eleven different names.','The whiteboard: “KNITTING CLUB — NEEDLES ARE NOT WEAPONS (AGAIN)”.'],
  carrel:['A study carrel. Someone has carved “E=MC²” and “I WAS BORED” into it, side by side.','Somebody has left a note in the carrel: “I’ll be back. Don’t take my seat. — K”. The note is from 2009.'],
  libLamp:['You click the green lamp on. At once you feel twelve per cent cleverer.','Click. Green light. Somewhere a pen is being chewed thoughtfully.'],
  pcSearch:['You search the catalogue for “gull”. 214 results. You search “not gull”. Three results, all about gulls.','The screen says SESSION TIME LEFT 0:59. You panic slightly and close everything.','You look up the bus times. There is one bus. It has already gone.'],
  lbRota:['The shelving rota: Monday Pat, Tuesday Pat, Wednesday Pat. Pat has written “HELP” across Thursday.','A note on the board: “WHOEVER KEEPS TAKING THE GOOD STAPLER — WE KNOW.”'],
  bookTrolley:['A trolley of returns waiting to go back. Somebody has put the cookbooks in order of how hungry they make you.','The returns trolley. One wheel squeaks. It is the most famous wheel in the library.'],
});
// a low newspaper rack; a green banker's lamp (for a table top); a plan chest; a box of picture books; the returns box;
// a stand of new books face out; the card catalogue; a map table; a book trolley
FURN.civ_papers={w:.9,d:.4,h:1.0,build(m,o,it,c){ const W=fc(o.col||0x6b4630),r=rg(c); for(const s of [-1,1]) m.box(s*.435,0,0,.015,1.0,.2,W); m.box(0,0,-.19,.45,1.0,.012,W);
  for(let i=0;i<3;i++){ const y=.1+i*.3,z=.08-i*.07; m.box(0,y,z,.42,.015,.09,W,0,63); m.box(0,y,z+.085,.42,.05,.008,W,0,63); for(let j=0;j<3;j++){ const x=-.28+j*.28; m.box(x,y+.015,z-.01,.12,.25,.006,FM.paper,0,63); m.box(x,y+.215,z-.003,.1,.025,.002,fc(0x2b2b2d),0,1); m.box(x,y+.1,z-.003,.09,.07,.002,fc(GOODS[floor(r()*GOODS.length)]),0,1); for(let k=0;k<3;k++) m.box(x,y+.045+k*.015,z-.003,.09,.003,.001,fc(0x8a8a86),0,1); } } }};
FURN.civ_banker={w:.3,d:.2,h:.36,col:false,light:()=>[[0,0,.3,.32,'warm',1.8]],build(m){ const Br=FM.brass; m.cyl(0,0,0,.07,.08,.02,8,Br); m.tube([0,.02,.02],[0,.27,.02],.01,4,Br); m.box(0,.25,0,.14,.06,.07,fc(0x1f6b45,'GLOSS',{a:.5}),0,63); m.box(0,.245,0,.12,.006,.05,FM.bulb,0,63); }};
FURN.civ_mapchest={w:1.4,d:.95,h:.94,build(m,o){ const W=fc(o.col||0x6b4630),Br=FM.brass; m.box(0,0,0,.7,.9,.47,W); for(let i=0;i<6;i++){ const y=.06+i*.135; m.box(0,y,.472,.66,.115,.006,fc(0x7a5235),0,1); m.box(0,y+.05,.48,.12,.018,.012,Br,0,63); m.box(-.45,y+.05,.476,.05,.025,.003,FM.paper,0,1); }
  m.box(0,.9,0,.72,.02,.49,W,0,63); m.box(-.1,.92,.05,.45,.003,.32,fc(0xe8dcbc),0,63); m.blob(-.15,.923,.05,.26,.002,.18,fc(0xa9c4a0),4,.35,0); m.cyl(.45,.92,-.2,.05,.05,.03,8,FM.iron); }};
FURN.civ_bookbox={w:.8,d:.6,h:.6,build(m,o,it,c){ const r=rg(c),C=fc(o.col||0xd9a62e); m.box(0,.08,0,.4,.36,.3,C); m.box(0,.08,.301,.36,.3,.004,fc(0xf4efe6),0,1); m.blob(-.1,.24,.306,.08,.08,.004,fc(0xc9502f),3,.3,1); m.blob(.12,.2,.306,.07,.06,.004,fc(0x2f6f73),5,.3,1);
  for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.33,0,b*.23,.04,.04,.08,6,FM.black); for(let i=0;i<9;i++) m.box(-.33+i*.083,.2,0,.035,.3+r()*.08,.21,fc(GOODS[floor(r()*GOODS.length)]),(r()-.5)*.15,63); }};
FURN.civ_returns={w:.6,d:.5,h:1.05,build(m,o){ const W=fc(o.col||0x2f5d8a); m.box(0,0,0,.3,1.0,.25,W); m.box(0,1.0,0,.32,.05,.27,fc(0x23304a),0,63); m.box(0,.8,.252,.2,.03,.004,FM.black,0,1); m.box(0,.88,.252,.22,.06,.002,fc(0xf4efe6),0,1); m.box(0,.89,.254,.15,.012,.001,fc(0x23304a),0,1); }};
FURN.civ_newbooks={w:1.2,d:.7,h:1.3,build(m,o,it,c){ const r=rg(c),W=fc(o.col||0xc79a64); m.box(0,0,0,.56,1.3,.012,W); for(const s of [-1,1]) m.box(s*.58,0,0,.02,1.3,.33,W);
  for(const f of [-1,1]) for(let i=0;i<3;i++){ const y=.22+i*.36,z=f*(.29-i*.08); m.box(0,y,z,.56,.02,.06,W,0,63); m.box(0,y,z+f*.055,.56,.05,.008,W,0,63); for(let j=0;j<4;j++) m.box(-.42+j*.28,y+.02,z-f*.02,.1,.25,.012,fc(GOODS[floor(r()*GOODS.length)]),0,63); }
  m.box(0,1.3,0,.6,.02,.34,W,0,63); m.box(0,1.33,.0,.3,.08,.01,fc(0xc9502f),0,63); }};
FURN.civ_cards={w:1.0,d:.5,h:1.2,build(m,o){ const W=fc(o.col||0x6b4630),Br=FM.brass; m.box(0,0,0,.48,.14,.22,fc(0x3a2a1e)); m.box(0,.14,0,.5,1.02,.25,W); m.box(0,1.16,0,.52,.03,.26,W,0,63);
  for(let i=0;i<6;i++) for(let j=0;j<5;j++){ const x=-.4+j*.2,y=.2+i*.155; m.box(x,y,.252,.088,.13,.006,fc(0x7a5235),0,1); m.box(x,y+.03,.26,.03,.015,.008,Br,0,63); m.box(x,y+.085,.258,.04,.02,.002,FM.paper,0,1); } }};
FURN.civ_maptable={w:1.8,d:1.1,h:.92,build(m,o){ const W=fc(o.col||0x6b4630); m.box(0,.86,0,.9,.06,.55,W,0,63); for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*.82,0,b*.47,.04,.86,.04,W,0,15); m.box(0,.3,0,.82,.02,.47,W,0,63);
  m.box(0,.923,0,.72,.003,.42,fc(0xe8dcbc),0,63); m.blob(-.1,.926,.02,.38,.002,.22,fc(0x8fb08a),3,.4,0); m.blob(.12,.929,-.05,.12,.003,.1,fc(0x9a6d3e),5,.4,0); for(const [x,z] of [[-.66,-.36],[.66,-.36],[-.66,.36],[.66,.36]]) m.cyl(x,.926,z,.04,.04,.03,6,FM.iron); m.cyl(.3,.926,.2,.06,.06,.01,10,FM.glass); }};
FURN.civ_booktrolley={w:.9,d:.45,h:.95,build(m,o,it,c){ const W=fc(o.col||0x8a6a4a),r=rg(c); for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.38,0,b*.17,.04,.04,.08,6,FM.black); for(const a of [-1,1]) m.box(a*.43,.08,0,.015,.86,.21,W);
  for(const [y,z] of [[.12,0],[.5,-.05]]){ m.box(0,y,z,.42,.015,.17,W,0,63); let x=-.4; while(x<.38){ const t=.03+r()*.03; m.box(x+t/2,y+.015,z,t/2,.18+r()*.08,.1,fc(GOODS[floor(r()*GOODS.length)]),(r()-.5)*.2,31); x+=t+.004; } } m.tube([-.43,.94,.2],[.43,.94,.2],.012,5,FM.chrome); }};

CIV.LB.state=c=>{ const h=c.hour,open=h>=9&&h<20; return {h,open,story:open&&((h>=10&&h<11)||(h>=15.5&&h<16.5)),late:h>=20&&h<21.5}; };
CIV.LB.k=c=>clamp((c.busy??.6)*1.3,.3,1);                                   // how full the seats are
// rooms (their lights down to a glow out of hours: on the ground floor while the cleaner is in, off after that)
CIV.LB.lit=c=>{ const s=CIV.LB.state(c); return s.open?1:s.late?.7:c.floor===0&&s.h>=20&&s.h<23?.42:.25; };
CIV.LB.RT=(()=>{ const T=(name,floor,wall,kind,col,k,o={})=>c=>({name,floor,wall,light:{kind,col,k:k*CIV.LB.lit(c),...o}});
  return { lend:T('lending library','oak','cream','panel','warm',1.35), kids:T('children’s library','carpet','butter','panel','warm',1.4), study:T('study area','greycarpet','sage','panel','neutral',1.35),
    reading:T('reading room','dark','sage','pendant','warm',1.3,{shade:0x2f4a3a}), history:T('local history','oak','cream','panel','warm',1.3), stacks:T('non-fiction','greycarpet','cream','panel','neutral',1.3),
    wc:T('toilets','tile','white','panel','cool',1.25), work:T('workroom','lino','grey','tube','cool',1.2), store:T('book store','lino','grey','tube','cool',1.0), craft:T('craft room','lino','butter','panel','neutral',1.35),
    quiet:T('quiet study','carpet','sage','panel','warm',1.2), meeting:T('meeting room','greycarpet','cream','panel','neutral',1.3), office:T('librarian’s office','carpet','sage','pendant','warm',1.2,{shade:0xd9c3a0}),
    archive:T('archive store','lino','grey','tube','cool',1.1), localh:T('local history room','oak','cream','panel','warm',1.25), stairs:T('stairs','oak','cream','panel','warm',1.2) }; })();
CIV.LB.prog=c=>{ const n=c.floors; return ['lend',...(n<=3?['kids','study']:n===4?['kids','study','history']:n===5?['kids','study','reading','history']:['kids','study','reading','history','stacks']).slice(0,max(0,n-1))]; };
CIV.LB.NAME={lend:'Lending library',kids:'Children’s library',study:'Study & computers',reading:'Reading room',history:'Local history',stacks:'Non-fiction'};
CIV.LB.BACK=(c,kind)=>({lend:[['wc',2.3],['work',null],['store',2.6,{opt:1}]],kids:[['wc',2.3],['craft',null],['store',2.6,{opt:1}]],
  study:c.floors<=3?[['wc',2.3],['localh',null],['meeting',4.0,{opt:1}]]:[['wc',2.3],['quiet',null],['meeting',4.0,{opt:1}]],
  reading:[['wc',2.3],['office',null],['store',2.6,{opt:1}]],history:[['wc',2.3],['archive',null],['work',3.4,{opt:1}]],stacks:[['wc',2.3],['quiet',null],['store',2.6,{opt:1}]]})[kind];
// the floor: the open library in front, the stairs or the lift hall at the back right open onto it, small rooms along the back
CIV.LB.plan=(c,kind)=>{ const k=c.core,{x0,x1,z0,z1}=c; let zc=z0+3.6; if(k) zc=max(zc,k.z1+.2); zc=min(zc,z1-6.5);
  const M=CIV.rm(c,[x0,zc,x1,z1],CIV.LB.RT[kind](c)),S=k?CIV.rm(c,[k.x0,z0,x1,zc],{...CIV.LB.RT.stairs(c),name:k.lift?'lift lobby':'stairs'}):null; if(S!==null) c.open(S,M,{pass:1.2});
  const back=CIV.band(c,[x0,z0,k?k.x0:x1,zc],CIV.LB.BACK(c,kind)); for(const p of back) p.q={...p.q,at:(p.r[0]+p.r[2])/2<(x0+x1)/2?'hi':'lo'}; CIV.rooms(c,back,M,CIV.LB.RT);
  return {M,S,zc,back}; };

// ---------------------------------------------------------------- placing
// the first of some places [x,z,yaw] where a piece fits with floor in front of it to use it from (d false: no need)
CIV.LB.put=(c,kind,cands,o={},d=.45)=>{ for(const [x,z,y] of cands){ const it=c.tryPut(kind,x,z,y,o); if(!it) continue; if(d===false||CIV.stand(c,it,d)) return it; c.drop(it); } return null; };
// a flat thing on a wall with a use in front of it, the floor there kept clear until the room is furnished (CIV.LB.H)
CIV.LB.hang=(c,kind,room,sides,y,o,label,lines,lo)=>{ const it=CIV.hangRead(c,kind,room,sides,y,o,label,lines,lo); if(it&&lines){ const p=CIV.stand(c,it,.5); if(p) CIV.LB.H.push(CIV.hold(c,p[0],p[1],.3,.3)); } return it; };
CIV.LB.keep=(c,x,z,h=.3)=>{ CIV.LB.H.push(CIV.hold(c,x,z,h,h)); };
// places along a wall about every 0.3 m, those nearest t0 first; and the first of them on these walls where a piece fits
CIV.LB.ts=(c,room,side,t0=.5)=>{ const n=max(4,floor(CIV.span(c,room,side)/.3)),out=[]; for(let i=1;i<n;i++) out.push(i/n); return out.sort((a,b)=>abs(a-t0)-abs(b-t0)); };
CIV.LB.onWall=(c,kind,room,sides,o={},t0=.5)=>{ for(const s of [].concat(sides)){ const it=VL.wall(c,kind,room,[s],{keep:false,...o},CIV.LB.ts(c,room,s,t0)); if(it) return it; } return null; };
CIV.LB.T=[.5,.38,.62,.26,.74,.15,.85,.44,.56,.32,.68,.2,.8,.1,.9];
// desks against a side wall between distances v0 and v1 from the front wall, gap apart, where the wall has room for them
CIV.LB.wallDesks=(c,M,side,v0,v1,n,o={},gap=.2)=>{ const r=c.R(M),w=o.w||1.0,out=[]; let last=-99; for(let v=v0;v<=v1+1e-6&&out.length<n;v+=.25){ if(v-last<w+gap-1e-6) continue; const d=CIV.desk(c,M,side,{w,d:.6,pc:1,...o},[VL.tOf(c,M,side,0,r.z1-v)]); if(d){ out.push(d); last=v; } } return out; };
// double-sided stacks in runs from back to front over an area (shorter runs where it is less than a run deep), aisles between,
// a cross aisle after every `per` units.
// Returns the shelves placed.
CIV.LB.stacks=(c,a,o={})=>{ const u=min(1.8,a[3]-a[1]),d=.62,pitch=o.pitch||1.95,per=o.per||2,out=[]; if(a[2]-a[0]<d||u<1.2) return out; const nx=floor((a[2]-a[0]-d)/pitch+1e-6)+1,ox=(a[0]+a[2])/2-(nx-1)*pitch/2,zs=[]; let z=a[1]+u/2,k=0;
  while(z+u/2<=a[3]+1e-6){ zs.push(z); k++; z+=u+(k%per===0?1.1:0); } const dz=(a[3]-(zs[zs.length-1]+u/2))/2;
  for(let i=0;i<nx;i++) for(const zz of zs){ const it=c.tryPut('shelf',ox+i*pitch,zz+dz,PI/2,{w:u,d,h:o.h||min(1.95,c.H-.9),n:o.n||5,double:true,goods:'books',col:o.col||0x8a6a4a,lab:o.lab||0xf4efe6}); if(it) out.push(it); }
  return out; };
// uses to browse a few of the shelves (in the aisles beside them), and people browsing (not on a use); returns the use spots
CIV.LB.browse=(c,st,list,n,o={})=>{ const pts=[],L=list.length; if(!L) return pts; const step=max(1,floor(L/3));
  for(let i=0;i<L&&pts.length<3;i+=step){ const it=list[i]; for(const sd of i%2?[1,-1]:[-1,1]){ const [x,z]=c.at(it,0,sd*.7); if(!c.roomAt(x,z)||!c.canStand(x,z,.25)) continue; VL.look(c,x,z,o.label||'Browse the shelves',o.lines||CIV.SAY.titles,{it,r:1.0}); pts.push([x,z]); break; } }
  if(st.open) for(let m=0,t=0;m<n&&t<14&&CIV.left(c)>1;t++){ const it=list[floor(c.rng()*L)],sd=c.rng()<.5?1:-1,[x,z]=c.at(it,c.rr(-.55,.55),sd*.72); if(pts.some(p=>hypot(p[0]-x,p[1]-z)<.8)||!c.roomAt(x,z)||!c.canStand(x,z,.24)) continue;
    m++; pts.push([x,z]); c.npc({role:o.role||'Reader',look:CIV.who(c,(o.salt||700)+m,o.dress),lines:o.who||CIV.SAY.browser,x,z,yaw:it.yaw+(sd>0?PI:0),pose:'stand'}); }
  return pts; };
// people in some of the seats, each with their own way of sitting. o: {max, role, lines, salt, dress, fn (pose), q(n): more options}
CIV.LB.sit=(c,seats,k,o={})=>{ let n=0; for(const s of seats){ if(n>=(o.max??99)||CIV.left(c)<2) break; if(!s||!s.seats||!s.seats.length||c.rng()>k) continue; n++; const q=o.q?o.q(n):{},{fn,...qq}=q;
    CIV.sitAs(c,s,0,{role:o.role||'Reader',look:CIV.who(c,(o.salt||760)+n,o.dress),lines:o.lines||CIV.SAY.reader,...qq},fn||o.fn||CIV.read); } return n; };
// the walls of the open floor: notices, the clock, quiet please, posters
CIV.LB.walls=(c,M,kind)=>{ CIV.LB.hang(c,'noticeboard',M,['back','left','right'],1.15,{w:1.2,ts:[.3,.55,.7,.15,.85,.42]},'Read the notices',CIV.SAY.noticesL); for(const s of ['back','left','right']) if(c.hang('clock',M,s,.5,min(2.45,c.H-.55))) break;
  CIV.hangRead(c,'sign',M,['back','left','right'],min(2.2,c.H-.6),{w:1.1,h:.22,col:0x2f4a3a,ink:0xf4efe6,ts:[.62,.4,.78,.22]},'Read the sign',CIV.SAY.quietSign);
  for(let i=0;i<2;i++) CIV.LB.hang(c,'civ_poster',M,['left','right','back'],1.3,{kind:kind==='kids'?'kids':kind==='history'?'map':i?'map':'read',w:.6,h:.8,ts:[.25,.75,.4,.6]}); };
// the desk menus
CIV.LB.deskMenu=VL.menu('Library desk',()=>'“'+pick(CIV.SAY.librarian,R)+'”',[
  VL.free('Join the library','A card, with your name spelt the island way',()=>{ UI.say('Librarian',pick(CIV.SAY.join,R),4200); return ''; }),
  VL.free('Borrow a book','Stamped in purple, due back in three weeks',()=>{ UI.say('Librarian',`“${pick(CIV.LB.BOOKS,R)}”. Due back in three weeks. Don’t read it in the bath.`,4600); return ''; }),
  VL.buy('Pay a fine',2,'For a book you swear you brought back',()=>pick(CIV.SAY.fine,R)),
  VL.buy('Library tote bag',6,'Canvas, with a gull on it',()=>'A tote bag. You are now a person with a tote bag.'),
  VL.info('Renew a book online','The website is a man called Derek')]);
CIV.LB.refMenu=VL.menu('Enquiries',()=>'“'+pick(CIV.SAY.refLib,R)+'”',[
  VL.free('Ask a question','Any question at all',()=>{ UI.say('Librarian',pick(['Good question. Second floor, the green spines, about halfway along. If it’s not there, it’s out, and it’s overdue.','I’ll write it down for you: a shelf number, a floor and a little map. People keep the little maps.','Somebody asked that last week. The answer hasn’t changed. Whoever asked it has.','That’s a good question. That’s three floors and a stepladder of a question.'],R),4600); return ''; }),
  VL.free('Book a computer','Forty minutes',()=>{ UI.say('Librarian',pick(['Number three. Forty minutes. Mind the R key, it sticks.','Number one. It’s slow but it’s honest.'],R),3800); return ''; }),
  VL.buy('Print a page',1,'Black and white, slightly grey',()=>'The printer thinks about it, groans and gives you a page with a stripe down it.'),
  VL.buy('Photocopy an old map',2,'A3, from the local history files',()=>'A slightly crooked copy of the old harbour map. Very suitable for framing.')]);
CIV.LB.kidsMenu=VL.menu('Children’s library',()=>'“'+pick(CIV.SAY.kidsLib,R)+'”',[
  VL.free('Borrow a picture book','For a small friend',()=>{ UI.say('Children’s librarian',pick(['“The Very Hungry Goat”. Wipe it before you bring it back. Everyone says they will. Nobody does.','“Where’s the Gull?” The answer is: eating your chips.'],R),4200); return ''; }),
  VL.free('Ask about story time','Ten o’clock and half past three',()=>{ UI.say('Children’s librarian','Story time is at ten and at half past three. Grown-ups can come too. You have to sit on a beanbag. Those are the rules.',4600); return ''; }),
  VL.buy('Reading challenge stickers',1,'A sheet of gulls',()=>'A sheet of gull stickers. You put one on your hand, just to see.')]);
CIV.LB.histMenu=VL.menu('Local history',()=>'“'+pick(CIV.SAY.archivist,R)+'”',[
  VL.free('Look up your family','The parish rolls, 1790 on',()=>{ UI.say('Archivist',pick(['Here you are: “fisherman, fined for shouting at a gull, 1904”. Definitely family.','Found them. The 1911 census. “Occupation: complaining.” That’s a family trait.'],R),4600); return ''; }),
  VL.buy('Postcards of old Cinder Bay',3,'A pack of six',()=>'Six old postcards: the harbour, the pier, the volcano, the volcano again, a goat, the harbour.'),
  VL.buy('Copy of an old map',4,'The island in 1871, on good paper',()=>'A copy of the 1871 map, rolled up. The volcano is enormous on it.')]);

// ---------------------------------------------------------------- the back rooms
CIV.LB.F={
  wc(c,id){ CIV.SC.wc(c,id); },
  store(c,id){ CIV.store(c,id,{goods:'books',crates:1,max:3,col:0x8a6a4a}); },
  work(c,id){ const st=CIV.LB.state(c),S=CIV.sides(c,id); CIV.hangRead(c,'board',id,S,1.15,{w:1.0,h:.7,kind:'cork'},'Read the rota',CIV.SAY.lbRota);
    const d=CIV.desk(c,id,S,{w:1.3,d:.65,pc:1,papers:true,mug:true}); CIV.wall(c,'shelf',id,S,{w:1.2,d:.45,h:1.8,goods:'books',col:0x8a6a4a},[.85,.15,.5]); const tr=VL.spot(c,id); if(tr) c.tryPut('civ_booktrolley',tr[0],tr[1],c.rr(-.4,.4));
    if(d&&(st.open||st.late)&&CIV.left(c)>0) CIV.sitAs(c,d.chair,0,{role:'Library assistant',look:CIV.who(c,720,CIV.U.librarian),lines:CIV.SAY.workL},CIV.write); },
  craft(c,id){ const st=CIV.LB.state(c),S=CIV.sides(c,id); CIV.hangRead(c,'civ_poster',id,S,1.25,{kind:'kids',w:.7,h:.55},'Look at the crafts',CIV.SAY.craftL); CIV.hangRead(c,'civ_poster',id,S,1.25,{kind:'kids',w:.7,h:.55,ts:[.2,.8]});
    CIV.wall(c,'basin',id,S,{},[.9,.1]); CIV.wall(c,'shelf',id,S,{w:1.2,d:.4,h:1.4,goods:'jars',col:0xc79a64},[.15,.85]); const tb=VL.table(c,id,{n:4,w:1.4,d:.8,chair:'stool',col:0xd9c3a0,chairCol:0xc9502f});
    if(tb&&st.open&&CIV.left(c)>2) for(const [i,ch] of tb.chairs.entries()){ if(i>1||c.rng()<.35) continue; c.sit(ch,0,{role:'Child',look:CIV.who(c,730+i,{kid:true}),lines:CIV.SAY.kidLib}); } if(tb) VL.seats(c,[tb],1); },
  quiet(c,id){ const st=CIV.LB.state(c),S=CIV.sides(c,id),ds=[]; for(let i=0;i<4;i++){ const d=CIV.desk(c,id,S,{w:1.0,d:.6,pc:0,lamp:true},[.2,.8,.5,.35,.65]); if(d) ds.push(d); }
    if(ds[0]) CIV.lookAt(c,ds[0].desk,'Look at the carrel',CIV.SAY.carrel,{d:.5,dx:.5,r:1.0}); if(st.open) CIV.LB.sit(c,ds.map(d=>d.chair),.5*CIV.LB.k(c),{role:'Student',lines:CIV.SAY.student,q:n=>({fn:n%2?CIV.write:CIV.read}),salt:740,max:3}); VL.seats(c,ds,1); },
  meeting(c,id){ CIV.hangRead(c,'board',id,CIV.sides(c,id),1.0,{w:1.4,h:.9,kind:'white'},'Read the whiteboard',CIV.SAY.meetingL); const tb=VL.table(c,id,{n:6,w:1.8,d:.9,col:0x6b4630}); if(tb) VL.seats(c,[tb],1); },
  office(c,id){ const st=CIV.LB.state(c),S=CIV.sides(c,id); CIV.hangRead(c,'picture',id,S,1.4,{w:.6,h:.45},'Look at the picture',CIV.SAY.lbPortrait); const bx=CIV.boss(c,id,S,{w:1.4,d:.75,desk:{pc:1,papers:true,lamp:true}});
    CIV.wall(c,'bookcase',id,CIV.inner(c,id),{w:1.0,col:0x4a2e1e},[.15,.85]); VL.corners(c,'plant',id,{keep:false}); for(let i=0;i<2;i++){ const p=VL.spot(c,id); if(p) c.tryPut('crate',p[0],p[1],c.rr(-.3,.3),{s:.55}); }
    if(bx&&st.open&&CIV.left(c)>0) c.sit(bx.chair,0,{role:'Head librarian',look:CIV.who(c,750,CIV.U.librarian),lines:CIV.SAY.headLib}); if(bx) VL.seats(c,bx.vis,1); },
  archive(c,id){ const st=CIV.LB.state(c); const mc=VL.mid(c,'civ_mapchest',id,0); CIV.store(c,id,{goods:'boxes',crates:0,max:4,col:FM.steel}); if(mc) CIV.lookAt(c,mc,'Open the plan chest',CIV.SAY.mapchest,{r:1.1});
    if(mc&&st.open&&CIV.left(c)>0){ const q=CIV.stand(c,mc,.42); if(q) c.npc({role:'Archive assistant',look:CIV.who(c,755,CIV.U.archivist),lines:CIV.SAY.archivist,x:q[0],z:q[1],yaw:mc.yaw+PI,pose:'work'}); } },
  localh(c,id){ const st=CIV.LB.state(c),S=CIV.sides(c,id); CIV.hangRead(c,'civ_poster',id,S,1.3,{kind:'map',w:.95,h:.7},'Study the old map',CIV.SAY.oldmap); CIV.hangRead(c,'picture',id,S,1.45,{w:.6,h:.45,ts:[.2,.8]},'Look at the old photographs',CIV.SAY.lbPhotos);
    const mc=CIV.wall(c,'civ_mapchest',id,S,{},[.5,.25,.75]); if(mc) CIV.lookAt(c,mc,'Open the plan chest',CIV.SAY.mapchest,{r:1.1}); const dc=CIV.wall(c,'display',id,S,{w:1.2,d:.6,col:0x6b4630,goods:'jewels'},[.8,.2,.5]); if(dc) CIV.lookAt(c,dc,'Look in the display case',CIV.SAY.lbDisplay,{r:1.1});
    const d=CIV.desk(c,id,S,{w:1.2,d:.65,pc:1,lamp:true}); if(d&&st.open&&CIV.left(c)>0) CIV.sitAs(c,d.chair,0,{role:'Archivist',verb:'Speak to',look:CIV.who(c,756,CIV.U.archivist),menu:CIV.LB.histMenu},CIV.write); },
};

// ---------------------------------------------------------------- the open floors
// (r: the room; W, Dm its width and depth; X(u), Z(v): u metres from its left wall, v metres back from its front wall)
CIV.LB.M={
  lend(c,P){ const st=CIV.LB.state(c),K=CIV.LB.k(c),M=P.M,r=c.R(M),W=r.x1-r.x0,Dm=r.z1-r.z0,X=u=>r.x0+u,Z=v=>r.z1-v,dr=c.doors[0]||{lx:(r.x0+r.x1)/2,w:1.2},s=(r.x1-dr.lx)>=(dr.lx-r.x0)?1:-1;
    for(const d of c.doors) CIV.LB.H.push(CIV.hold(c,d.lx,Z(1.35),d.w/2+.45,1.35));
    // the issue desk beside the door with its counter to the way in; the returns box at its front end
    const dk=CIV.LB.put(c,'reception',[2.7,3.1,2.4,3.5].map(e=>[dr.lx+s*e,Z(2.5),s>0?-PI/2:PI/2]),{w:2.4,d:.8,col:0x6b4630,top:0x2f4a3a,bell:true},.42);
    if(dk){ const rb=c.tryPut('civ_returns',...c.at(dk,s*1.62,-.12),dk.yaw); if(rb) CIV.lookAt(c,rb,'Return a book',CIV.SAY.returnsBox,{r:1.0,act(){ sfx.thump(undefined,0,0,.2); }});
      if(st.open&&CIV.left(c)>0){ CIV.behind(c,dk,{role:'Librarian',verb:'Speak to',look:CIV.who(c,701,CIV.U.librarian),menu:CIV.LB.deskMenu},.45); if(c.rng()<.5+.4*K) CIV.facing(c,dk,{role:'Borrower',look:CIV.who(c,702),lines:CIV.SAY.borrower},.42,c.rr(-.5,.4)); }
      else { VL.on(c,dk,'Ring the bell on the desk',{r:1.2,act(){ sfx.ping(); UI.say('',pick(CIV.SAY.libShut,R),3400); }}); if(st.late) CIV.behind(c,dk,{role:'Librarian',look:CIV.who(c,701,CIV.U.librarian),lines:CIV.SAY.shelver,pose:'work'},.45); } }
    // the news corner on the other side of the door, by the windows
    // (easy chairs round a low table wherever the front of the room has floor for them, nearest the far side of the door)
    const nx=clamp(dr.lx-s*3.7,r.x0+2.15,r.x1-2.15),NC=CIV.lounge(c,M,[X(1.75),Z(3.0),X(W-1.75),Z(1.5)],nx,Z(2.0),{n:3,col:0x6a2a22,front:0,sides:['back','front']}),ac=NC.ac,nt=NC.ct; let pr=null;
    if(nt){ const e=nt.x<dr.lx?-1:1; c.tryPut('lamp',nt.x+e*1.2,nt.z-1.1,0,{keep:true});
      pr=CIV.LB.put(c,'civ_papers',[[nt.x-e*2.0,nt.z+.3,e<0?PI/2:-PI/2],[nt.x-e*2.0,nt.z-1.0,e<0?PI/2:-PI/2],[nt.x,nt.z-1.9,0],[nt.x+e*2.0,nt.z+.3,e<0?-PI/2:PI/2]]); }
    if(!pr) pr=CIV.wall(c,'civ_papers',M,['front'],{},[.2,.8,.35,.65]); if(pr) CIV.lookAt(c,pr,'Read a newspaper',CIV.SAY.news,{r:1.0});
    const nb=CIV.LB.put(c,'civ_newbooks',[[dr.lx,Z(3.5),0],[dr.lx-s*.9,Z(3.5),0],[dr.lx+s*.9,Z(3.6),0],[dr.lx,Z(3.9),0]]); if(nb) VL.lookAt(c,nb,'Look at the new books',CIV.SAY.newBooks,{r:1.0});
    CIV.bigPlant(c,M,s>0?['fr','fl']:['fl','fr'],{keep:false}); c.tryPut('coatrack',dr.lx-s*(dr.w/2+.75),Z(.45),0,{});
    // the card catalogue on the back wall, computers along the desk's side wall, the stacks between
    const cc=CIV.LB.onWall(c,'civ_cards',M,['back'],{},.4); if(cc){ CIV.lookAt(c,cc,'Look in the card catalogue',CIV.SAY.cards,{r:1.0}); CIV.LB.keep(c,...CIV.at(c,cc,0,.45)); }
    const sd=s>0?'right':'left',pcs=CIV.LB.wallDesks(c,M,sd,4.9,Dm-1.3,3); if(pcs[0]) CIV.lookAt(c,pcs[0].desk,'Use a computer',CIV.SAY.pcSearch,{d:.6,dx:.5,r:1.0});
    const stx=CIV.LB.stacks(c,[X(s<0?2.5:1.4),Z(Dm-1.5),X(W-(s>0?2.5:1.4)),Z(4.5)],{h:1.62,n:4}); CIV.LB.browse(c,st,stx,1+round(2*K));
    if(st.open){ CIV.LB.sit(c,ac,.75*K,{max:3,salt:770,q:n=>n===2&&c.rng()<.6?{fn:CIV.slump,role:'Sleeping reader',label:'Nudge the sleeping reader',lines:CIV.SAY.napper}:{}}); CIV.LB.sit(c,pcs.map(p=>p.chair),.6*K,{role:'Library user',lines:CIV.SAY.pcUser,fn:CIV.write,salt:780,max:2});
      if(c.rng()<.6) CIV.walk(c,M,{role:'Reader',look:CIV.who(c,790),lines:CIV.SAY.browser}); }
    VL.seats(c,[...ac,...pcs],1); },
  kids(c,P){ const st=CIV.LB.state(c),K=CIV.LB.k(c),M=P.M,r=c.R(M),W=r.x1-r.x0,Dm=r.z1-r.z0,X=u=>r.x0+u,Z=v=>r.z1-v,cu=clamp(W*.27,2.9,4.4),ax=X(cu),az=Z(.95);
    // the story corner: a rug, the storyteller's chair with its back to the windows, beanbags round it, picture-book boxes
    c.put('rug',ax,Z(2.3),0,{w:3.6,d:2.8,col:0x5d7a4a,p:1}); const ch=c.tryPut('armchair',ax,az,PI,{col:0xc9502f}),bb=[],cols=[0xc9502f,0x2f6f73,0xd9a62e,0x8a3f4a,0x5d86a8];
    for(let i=0;i<5;i++){ const a=-1.0+i*.5,b=c.tryPut('civ_beanbag',ax+sin(a)*1.6,az-cos(a)*1.6,-a,{col:cols[i]}); if(b) bb.push(b); }
    const bxs=[]; for(const [ox,oz] of [[2.45,1.9],[-2.45,1.9],[2.45,3.0]]){ const b=c.tryPut('civ_bookbox',ax+ox,Z(oz),ox>0?-PI/2:PI/2,{col:[0xd9a62e,0x2f6f73,0xc9502f][bxs.length]}); if(b) bxs.push(b); } if(bxs[0]) CIV.lookAt(c,bxs[0],'Read a picture book',CIV.SAY.kidsBooks,{r:1.0});
    CIV.LB.keep(c,ax,Z(3.4),.5);
    // low bookcases round the walls, little tables, the children's librarian's desk, low stacks at the back
    CIV.row(c,'bookcase',M,'front',{gap:.1,max:9,pad:.4},{w:1.0,h:.95,n:2,col:0xd9a62e}); CIV.row(c,'bookcase',M,'left',{gap:.1,max:4,pad:.4,to:.5},{w:1.0,h:1.1,n:3,col:0xd9a62e});
    const ds=CIV.LB.wallDesks(c,M,'right',Dm-2.6,Dm-2.0,1,{w:1.3,d:.65,pc:1,mug:true})[0]||CIV.LB.wallDesks(c,M,'right',4.6,Dm-1.6,1,{w:1.3,d:.65,pc:1})[0];
    const tbs=c.tables(M,{area:[X(max(cu+2.9,W*.55)),Z(4.4),X(W-.5),Z(.5)],n:4,w:1.0,d:.7,sx:2.3,sz:2.1,chair:'stool',col:0xd9a62e,chairCol:0x2f6f73});
    const stx=CIV.LB.stacks(c,[X(1.5),Z(Dm-1.5),X(W-2.6),Z(4.9)],{h:1.3,n:3,col:0xd9a62e,lab:0xc9502f}); CIV.LB.browse(c,st,stx,1,{role:'Parent',who:CIV.SAY.parentLib,salt:20,lines:CIV.SAY.kidsBooks,label:'Browse the children’s books'});
    if(ds&&(st.open||st.late)&&CIV.left(c)>0) CIV.sitAs(c,ds.chair,0,st.open?{role:'Children’s librarian',verb:'Speak to',look:CIV.who(c,810,CIV.U.kidsLib),menu:CIV.LB.kidsMenu}:{role:'Children’s librarian',look:CIV.who(c,810,CIV.U.kidsLib),lines:CIV.SAY.kidsLib},CIV.write);
    if(st.story){ if(ch&&CIV.left(c)>0) CIV.sitAs(c,ch,0,{role:'Storyteller',look:CIV.who(c,811,CIV.U.librarian),lines:CIV.SAY.storyteller},CIV.read); for(const [i,b] of bb.entries()){ if(CIV.left(c)<3) break; c.sit(b,0,{role:'Child',look:CIV.who(c,791+i,{kid:true}),lines:CIV.SAY.kidLib}); }
      for(let i=0;i<2;i++) CIV.up(c,M,{role:'Parent',look:CIV.who(c,800+i),lines:CIV.SAY.parentLib,yaw:0},[ax-2.0,Z(4.4),ax+2.0,Z(3.7)]); }
    else if(st.open){ let n=0; for(const t of tbs) for(const s of t.chairs){ if(n>=3||CIV.left(c)<2) break; if(c.rng()<.4*K){ n++; c.sit(s,0,{role:'Child',look:CIV.who(c,805+n,{kid:true}),lines:CIV.SAY.kidLib}); } }
      if(c.rng()<.5) CIV.walk(c,M,{role:'Child',look:CIV.who(c,809,{kid:true}),lines:CIV.SAY.kidLib,spd:.6}); if(bb[2]&&c.rng()<.5) CIV.sitAs(c,bb[2],0,{role:'Child',look:CIV.who(c,808,{kid:true}),lines:CIV.SAY.kidLib},CIV.read); }
    VL.seats(c,[...bb,...tbs,ch].filter(Boolean),.6); },
  study(c,P){ const st=CIV.LB.state(c),K=CIV.LB.k(c),M=P.M,r=c.R(M),W=r.x1-r.x0,Dm=r.z1-r.z0,X=u=>r.x0+u,Z=v=>r.z1-v;
    // the enquiry desk at the back by the stairs, facing into the room; the card catalogue and the big dictionary on the back wall
    const ed=CIV.LB.put(c,'reception',[[X(W-2.3),Z(Dm-2.5),-PI/2],[X(W-2.3),Z(Dm-3.1),-PI/2],[X(W-2.7),Z(Dm-2.6),-PI/2]],{w:1.8,d:.75,col:0x6b4630,top:0x2f4a3a,bell:true},.42);
    if(ed){ if(st.open&&CIV.left(c)>0){ CIV.behind(c,ed,{role:'Reference librarian',verb:'Speak to',look:CIV.who(c,820,CIV.U.librarian),menu:CIV.LB.refMenu},.45); if(c.rng()<.4+.4*K) CIV.facing(c,ed,{role:'Reader',look:CIV.who(c,821),lines:CIV.SAY.browser},.42,c.rr(-.3,.3)); }
      else { VL.on(c,ed,'Ring the bell on the desk',{r:1.2,act(){ sfx.ping(); UI.say('',pick(CIV.SAY.libShut,R),3400); }}); if(st.late&&CIV.left(c)>0) CIV.behind(c,ed,{role:'Reference librarian',look:CIV.who(c,820,CIV.U.librarian),lines:CIV.SAY.shelver,pose:'work'},.45); } }
    const cc=CIV.LB.onWall(c,'civ_cards',M,['back'],{},.35); if(cc){ CIV.lookAt(c,cc,'Look in the card catalogue',CIV.SAY.cards,{r:1.0}); CIV.LB.keep(c,...CIV.at(c,cc,0,.45)); }
    const lc=CIV.LB.onWall(c,'lectern',M,['back','left'],{},.6); if(lc){ CIV.lookAt(c,lc,'Look something up in the big dictionary',CIV.SAY.dictionary,{r:1.0}); CIV.LB.keep(c,...CIV.at(c,lc,0,.45)); }
    CIV.cooler(c,VL.corners(c,'watercooler',M,{keep:false},['bl','fl','fr']),['A paper cone of water, sipped as quietly as water can be sipped.','The cooler glugs. Four people look up and frown, first at it, then at you.']);
    // study desks back to back in front, computers down the left wall, reference stacks behind
    const ds=CIV.desks(c,[X(1.7),Z(4.9),X(W-1.7),Z(.9)],{w:1.2,d:.65,gx:1.0,gz:1.6,desk:{pc:0,lamp:true,papers:true}}); if(ds[0]) CIV.lookAt(c,ds[0].desk,'Switch on a desk lamp',CIV.SAY.libLamp,{d:.6,dx:.5,r:1.0});
    const pcs=CIV.LB.wallDesks(c,M,'left',5.4,Dm-1.3,3); if(pcs[0]) CIV.lookAt(c,pcs[0].desk,'Use a computer',CIV.SAY.pcSearch,{d:.6,dx:.5,r:1.0});
    const stx=CIV.LB.stacks(c,[X(2.6),Z(Dm-1.6),X(W-3.3),Z(5.4)],{h:1.62,n:4}); CIV.LB.browse(c,st,stx,1+round(K),{lines:CIV.SAY.nonfic,label:'Browse the reference books'});
    if(st.open){ CIV.LB.sit(c,ds.map(d=>d.chair),.5*K,{role:'Student',lines:CIV.SAY.student,q:n=>({fn:n%3===0?CIV.slump:CIV.write}),salt:830,max:6}); CIV.LB.sit(c,pcs.map(p=>p.chair),.6*K,{role:'Library user',lines:CIV.SAY.pcUser,fn:CIV.write,salt:840,max:2}); }
    VL.seats(c,[...ds,...pcs],.5); },
  reading(c,P){ const st=CIV.LB.state(c),K=CIV.LB.k(c),M=P.M,r=c.R(M),W=r.x1-r.x0,Dm=r.z1-r.z0,X=u=>r.x0+u,Z=v=>r.z1-v;
    // portraits on the back wall, bookcases between the windows, the attendant's desk, long tables with green lamps
    for(let i=0;i<2;i++) CIV.LB.hang(c,'picture',M,['back'],1.4,{w:.8,h:1.0,ts:[.22,.55,.4,.1]},'Look at the portrait',CIV.SAY.lbPortrait);
    for(const sd of ['left','right']) CIV.row(c,'bookcase',M,sd,{gap:.04,max:6,pad:.35},{w:1.0,col:0x4a2e1e});
    const at=CIV.LB.wallDesks(c,M,'right',Dm-2.7,Dm-2.0,1,{w:1.2,d:.65,pc:0,lamp:true,papers:true})[0]||CIV.LB.wallDesks(c,M,'left',Dm-2.7,Dm-1.6,1,{w:1.2,d:.65,pc:0,lamp:true})[0];
    const gl=VL.corners(c,'globe',M,{keep:false},['fl','fr','bl']); if(gl) VL.look(c,...c.at(gl,0,.62),'Spin the globe',CIV.SAY.globe,{it:gl,r:1.0});
    const lc=CIV.LB.onWall(c,'lectern',M,['back'],{},.7); if(lc){ CIV.lookAt(c,lc,'Look something up in the big dictionary',CIV.SAY.dictionary,{r:1.0}); CIV.LB.keep(c,...CIV.at(c,lc,0,.45)); }
    const ac=[]; for(const t of [.25,.75]){ const a=c.fit('armchair',M,'front',t,{col:0x2f4a3a,keep:false}); if(a) ac.push(a); }
    const tbs=c.tables(M,{area:[X(1.7),Z(Dm-1.6),X(W-1.7),Z(1.6)],n:6,w:2.2,d:1.0,sx:3.5,sz:2.7,col:0x4a2e1e,chairCol:0x4a2e1e,seat:0x2f4a3a});
    for(const t of tbs) for(const e of [-.55,.55]) c.put('civ_banker',...c.at(t.table,e,0),t.table.yaw,{y:.76}); if(tbs[0]) CIV.lookAt(c,tbs[0].table,'Switch on a reading lamp',CIV.SAY.libLamp,{d:.95,r:1.1});
    if(at&&(st.open||st.late)&&CIV.left(c)>0) CIV.sitAs(c,at.chair,0,{role:'Reading room attendant',look:CIV.who(c,860,CIV.U.librarian),lines:CIV.SAY.attendant},CIV.write);
    if(st.open){ CIV.LB.sit(c,tbs.flatMap(t=>t.chairs),.32*K,{q:n=>({fn:n%2?CIV.read:CIV.write}),salt:850,max:7}); CIV.LB.sit(c,ac,.7,{lines:CIV.SAY.napper,fn:CIV.slump,role:'Sleeping reader',q:()=>({label:'Nudge the sleeping reader'}),salt:870,max:1}); }
    VL.seats(c,[...tbs,...ac],.5); },
  history(c,P){ const st=CIV.LB.state(c),K=CIV.LB.k(c),M=P.M,r=c.R(M),W=r.x1-r.x0,Dm=r.z1-r.z0,X=u=>r.x0+u,Z=v=>r.z1-v,cx=(r.x0+r.x1)/2;
    // old maps and photographs on the walls, the plan chest at the back, the map table, cases and models by the windows
    for(let i=0;i<3;i++) CIV.LB.hang(c,'civ_poster',M,['back','left','right'],1.3,{kind:'map',w:.95,h:.7,ts:CIV.LB.T},i?undefined:'Study the old maps',i?undefined:CIV.SAY.oldmap);
    CIV.LB.hang(c,'picture',M,['left','right','back'],1.45,{w:.6,h:.45,ts:CIV.LB.T},'Look at the old photographs',CIV.SAY.lbPhotos);
    const mc=CIV.LB.onWall(c,'civ_mapchest',M,['back','left'],{},.45); if(mc){ CIV.lookAt(c,mc,'Open the plan chest',CIV.SAY.mapchest,{r:1.1}); CIV.LB.keep(c,...CIV.at(c,mc,0,.45)); }
    const mt=CIV.LB.put(c,'civ_maptable',[[cx,Z(3.0),0],[cx+.8,Z(3.0),0],[cx-.8,Z(3.0),0],[cx,Z(3.5),0]],{},.5); if(mt) CIV.lookAt(c,mt,'Look at the map on the table',CIV.SAY.oldmap,{r:1.2});
    const cs=[]; for(const fx of [.2,.8]){ const d=CIV.LB.put(c,'display',[[X(W*fx),Z(1.3),PI],[X(W*fx),Z(1.6),PI]],{w:1.4,d:.65,col:0x6b4630,goods:'jewels'},.45); if(d) cs.push(d); } if(cs[0]) CIV.lookAt(c,cs[0],'Look in the display case',CIV.SAY.lbDisplay,{r:1.1}); if(cs[1]) CIV.lookAt(c,cs[1],'Look in the display case',CIV.SAY.lbDisplay.slice(1),{r:1.1});
    for(const [e,show] of [[-1.55,'ship'],[1.55,'bust']]){ const p=CIV.LB.put(c,'plinth',[[cx+e,Z(.95),PI],[cx+e*1.3,Z(.95),PI],[cx+e,Z(1.4),PI]],{show}); if(p&&show==='ship') CIV.vitrine(c,p); if(p) VL.lookAt(c,p,show==='ship'?'Look at the ship model':'Look at the bust',show==='ship'?CIV.SAY.ship:CIV.SAY.bust,{r:1.0}); }
    // desks for the archivist and researchers down the left wall, the archive shelves behind
    const ds=CIV.LB.wallDesks(c,M,'left',4.9,Dm-1.4,3,{w:1.2,d:.65,lamp:true});
    // the microfilm readers down the right wall (old newspapers on reels)
    const mf=CIV.LB.wallDesks(c,M,'right',2.0,Dm-1.3,2,{w:1.1}); if(mf[0]) CIV.lookAt(c,mf[0].desk,'Use the microfilm reader',CIV.SAY.microfilm,{r:1.0});
    const stx=CIV.LB.stacks(c,[X(2.7),Z(Dm-1.6),X(W-1.5),Z(5.0)],{per:3,col:0x5a3d28}); CIV.LB.browse(c,st,stx,1,{label:'Browse the local history shelves',role:'Researcher',who:CIV.SAY.historyV,salt:40});
    if(st.open){ if(ds[0]&&CIV.left(c)>0) CIV.sitAs(c,ds[0].chair,0,{role:'Archivist',verb:'Speak to',look:CIV.who(c,880,CIV.U.archivist),menu:CIV.LB.histMenu},CIV.write); CIV.LB.sit(c,ds.slice(1).map(d=>d.chair),.6*K,{role:'Researcher',lines:CIV.SAY.historyV,fn:CIV.write,salt:885,max:2});
      CIV.LB.sit(c,mf.map(d=>d.chair),.4+.5*K,{role:'Researcher',lines:CIV.SAY.microfilm,fn:CIV.write,salt:887,max:2});
      for(const [i,it] of [mt,...cs].entries()) if(it&&CIV.left(c)>1&&(i===0||c.rng()<.5*K+.2)) CIV.facing(c,it,{role:'Visitor',look:CIV.who(c,890+i),lines:CIV.SAY.historyV},.45,c.rr(-.35,.35)); }
    else if(st.late&&ds[0]&&CIV.left(c)>0) CIV.sitAs(c,ds[0].chair,0,{role:'Archivist',look:CIV.who(c,880,CIV.U.archivist),lines:CIV.SAY.archivist},CIV.write);
    VL.seats(c,[...ds,...mf],.5); },
  stacks(c,P){ const st=CIV.LB.state(c),K=CIV.LB.k(c),M=P.M,r=c.R(M),W=r.x1-r.x0,Dm=r.z1-r.z0,X=u=>r.x0+u,Z=v=>r.z1-v;
    const tbs=c.tables(M,{area:[X(1.2),Z(3.1),X(W-1.2),Z(.6)],n:4,w:1.4,d:.8,sx:2.9,sz:2.5,col:0x8a6a4a,chairCol:0x2f4a3a}); for(const t of tbs) c.put('civ_banker',...c.at(t.table,0,0),t.table.yaw,{y:.76}); if(tbs[0]) CIV.lookAt(c,tbs[0].table,'Switch on a reading lamp',CIV.SAY.libLamp,{d:.95,r:1.1});
    const stx=CIV.LB.stacks(c,[X(1.5),Z(Dm-1.5),X(W-1.5),Z(4.0)],{per:3}); CIV.LB.browse(c,st,stx,2+round(2*K),{label:'Browse the non-fiction',lines:CIV.SAY.nonfic});
    let tr=CIV.LB.put(c,'civ_booktrolley',[[X(1.0),Z(Dm-.8),PI/2],[X(W-3.4),Z(Dm-.8),0],...[.3,.5,.7,.4,.6].map(f=>[X(W*f),Z(Dm-.7),0]),[X(.7),Z(Dm*.45),PI/2],[X(W-.7),Z(Dm*.45),-PI/2]],{},.4);
    // a shallow floor where the stacks' fronts reach the back wall: park the trolley against a side or back wall instead
    if(!tr) for(const s of ['left','right','back']){ for(const t of [.5,.3,.7,.15,.85]){ const it=c.fit('civ_booktrolley',M,s,t,{}); if(it&&CIV.stand(c,it,.4)){ tr=it; break; } if(it) c.drop(it); } if(tr) break; }
    if(tr) CIV.lookAt(c,tr,'Look at the returns trolley',CIV.SAY.bookTrolley,{r:1.0});
    if(st.open||st.late){ if(tr&&CIV.left(c)>0) CIV.facing(c,tr,{role:'Library assistant',look:CIV.who(c,910,CIV.U.librarian),lines:CIV.SAY.shelver,pose:'work'},.4,.2); }
    if(st.open) CIV.LB.sit(c,tbs.flatMap(t=>t.chairs),.35*K,{role:'Student',lines:CIV.SAY.student,q:n=>({fn:n%2?CIV.write:CIV.read}),salt:900,max:4}); VL.seats(c,tbs,.5); },
};
CIV.LB.build=c=>{ CIV.LB.H=[]; const kind=CIV.LB.prog(c)[c.floor]||'stacks',st=CIV.LB.state(c),P=CIV.LB.plan(c,kind);
  CIV.LB.walls(c,P.M,kind); if(P.S!==null){ CIV.guide(c,P.S); VL.corners(c,'plant',P.S,{keep:false},['fl','fr']); }
  for(const p of P.back){ const f=CIV.LB.F[p.type]; if(f) f(c,p.id); }
  CIV.LB.M[kind](c,P);
  if(c.floor===0&&!st.open&&c.hour>=20.5&&c.hour<23) CIV.up(c,P.M,{role:'Cleaner',look:CIV.who(c,950,CIV.U.cleaner),lines:CIV.SAY.cleanerL,pose:'work'});
  for(const h of CIV.LB.H) c.drop(h); CIV.LB.H=[]; c.way(); };
VEN.library={name:'Library',door:'the library',ex:.84,hours:VL.open(9,20),
  busy:h=>h<9||h>=20?0:.35+.65*max(exp(-(hrD(h,11)**2)/3),exp(-(hrD(h,16)**2)/4)),
  floorName:(i,c)=>CIV.LB.NAME[CIV.LB.prog(c)[i]]||'Non-fiction',
  build(c){ CIV.res=0; CIV.LB.build(c); }};
