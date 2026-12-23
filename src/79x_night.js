// ============================================================ after dark: a nightclub, the pirate radio station and the grand hotel
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx).
// club  (the Velvet Crab, shop units): the street door and its bouncer, the cloakroom hatch, a lit dance floor before the
//       decks, the bar, booths, the loos and the manager's office. Open nine till four; by day the lights are up and the mop is out.
// radio (Fumarole FM, Millrow: four floors and stairs): reception and Studio 1 on air behind glass, the record library and
//       Studio 2, the newsroom, the transmitter room. Dov Perrault gives his jobs (shopMenu('radio')) from his office, or the studio at night.
// hotel (Hotel Maremoto, Blackstrand: seven floors and a lift): the lobby and its bar, the breakfast room, the guest floors,
//       and the Belvedere bar and the Admiral Suite on the top floor.
// Shared by the recipes below: NITE.* helpers and lines, FURN.nite_* pieces, PEDLOOK.nite_* outfits.
const NITE={};

// ---------------------------------------------------------------- shared bits
// the same pick on every visit and every floor of a building
NITE.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+5)%list.length];
NITE.vdisc=(m,x,y,z,r,n,mat)=>{ for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; m.tri([x,y,z],[x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z],mat); } };
NITE.first=(L,f)=>{ for(const a of L){ const r=f(a); if(r) return r; } return null; };
// keep a stretch of floor clear while the furniture goes down (drop it again before the people come)
NITE.hold=(c,x,z,hx,hz)=>c.put('crate',x,z,0,{w:hx*2,d:hz*2,nocol:true});
// a seated person in a pose of their own (the seat's height kept): fn(P,q) after the sitting pose
NITE.sitAs=(c,it,i,o,fn)=>{ const s=it&&it.seats[i]; if(!s||(it.taken&&it.taken.has(i))) return null; const h=s[3]??.46; return c.sit(it,i,{...o,pose:'lie',dy:h-.46,poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.4; fn(P,q); }}); };
NITE.sip=(P,q)=>{ const t=GAME.t*.55+q.off*7,u=max(0,sin(t))**6; P.ra=-.75-1.05*u; P.rf=-1.35-.4*u; P.hx=.02-.25*u; };
NITE.count=(P,q)=>{ const t=GAME.t*5+q.off*3; P.tx=.22; P.hx=.3; P.ra=-.95+.12*sin(t); P.rf=-1.25; P.la=-.85; P.lf=-1.2+.1*sin(t*.5); };
NITE.slump=(P,q)=>{ P.tx=.62; P.hx=.55; P.la=P.ra=-1.25; P.lf=P.rf=-1.6; P.hyw=.35*sin(q.off*9); P.hy+=.004*sin(GAME.t*1.1+q.off); };
// three ways to dance, and a nod for the DJ
NITE.DANCE=[
  (P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*4.2+q.off*7,b=max(0,sin(t)); P.hy=-.02-.05*b; P.lt=P.rt=-.12*b; P.ls=P.rs=.25*b; P.la=-2.3-.3*sin(t*.5); P.ra=-2.2-.3*cos(t*.5); P.lf=P.rf=-.4; P.las=P.ras=.3; P.ty=.15*sin(t*.5); },
  (P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*3.6+q.off*5,s=sin(t); P.hy=-.025-.02*abs(s); P.lt=-.25*max(0,s); P.rt=-.25*max(0,-s); P.ls=.35*max(0,s); P.rs=.35*max(0,-s); P.la=-.5+.35*s; P.ra=-.5-.35*s; P.lf=P.rf=-1.5; P.ty=.2*s; P.tx=.06; },
  (P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*4+q.off*3,s=sin(t); P.hy=-.02-.03*max(0,s); P.ra=-2.6+.25*s; P.rf=-.1; P.la=.2; P.las=.5; P.lf=-1.3; P.ty=-.15+.1*s; P.lt=-.1*max(0,s); P.ls=.2*max(0,s); },
];
NITE.nod=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*4.2; P.tx=.16+.06*max(0,sin(t)); P.hx=.12*sin(t); P.ra=-.8-.15*sin(t*.5); P.rf=-1.2; P.la=-.7; P.lf=-1.1+.25*sin(t*1.3); };
// someone leaning on a mop (drawn in their hands)
NITE.mopper=(c,x,z,yaw,o={})=>{ if(!c.canStand(x,z)) return null; const p=c.npc({role:'Cleaner',dress:'cleaner',pose:'lean',...o,x,z,yaw}),fx=sin(yaw),fz=cos(yaw);
  c.build(m=>{ m.tube([x+fx*.62,.04,z+fz*.62],[x+fx*.3,1.02,z+fz*.3],.014,4,FM.wood); m.box(x+fx*.64,0,z+fz*.64,.16,.05,.05,fc(0xd8d0c0,'BOX'),yaw,63); }); return p; };

// lettering in a 3×5 pixel font, on the plane z of a piece facing +z, centred on x with its bottom at y; px the size of a pixel
NITE.FONT={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',
  0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71222',8:'75757',9:'75716','.':'00002','-':'00700','&':'25253','’':'22000','>':'42124','<':'12421','/':'11244',' ':'00000'};
NITE.text=(m,s,x,y,z,px,mat)=>{ const n=s.length,x0=x-(n*4-1)*px/2; for(let i=0;i<n;i++){ const g=NITE.FONT[s[i]]||NITE.FONT[' '];
  for(let r=0;r<5;r++){ const v=+g[r]; let a=-1; for(let b=0;b<=3;b++){ const on=b<3&&(v>>(2-b))&1; if(on&&a<0) a=b; if(!on&&a>=0){ m.box(x0+(i*4+(a+b)/2)*px,y+(4-r)*px,z,(b-a)*px/2,px,.002,mat,0,1); a=-1; } } } } };
NITE.tw=(s,px)=>(s.length*4+3)*px;
// a lettered sign on a wall: o {px, h, col, ink, glow, rim}; returns the sign or null
NITE.sign=(c,room,side,t,y,text,o={})=>{ const px=o.px||.032,w=o.w||NITE.tw(text,px),h=o.h||px*5+.08; return c.hang('nite_sign',room,side,t,y,{...o,text,px,w,h}); };
// the same, over a doorway (u: the doorway's x or z along that wall)
NITE.over=(c,room,side,u,text,o={})=>{ const r=c.R(room),t=side==='back'||side==='front'?VL.tOf(c,room,side,u,side==='back'?r.z0:r.z1):VL.tOf(c,room,side,side==='left'?r.x0:r.x1,u); return NITE.sign(c,room,side,t,min(2.2,c.H-.42),text,{px:.026,...o}); };

// glazing on the line between two rooms, with the way through at `door` (o: {line:'x' (the panes run along z at x=at) or
// 'z' (along x at z=at), at, from, to, door, side: -1 if the panes belong to the room on the low side, sill, open (a hatch:
// a ledge on a half wall, no glass), pass, frame})
NITE.panes=(c,a,b,o)=>{ const D=o.door??null; c.open(a,b,D===null?{pass:0}:{pass:o.pass??.9,at:D}); const H=c.H-.02,sd=o.side||-1,e=.07,Z=o.line==='z';
  for(const [p,q] of D===null?[[o.from+e,o.to-e]]:[[o.from+e,D-.5],[D+.5,o.to-e]]){ const L=q-p; if(L<.3) continue; const n=max(1,round(L/2.4)),w=L/n;
    for(let i=0;i<n;i++){ const m=p+w*(i+.5),O={w:w-.005,h:o.open?o.sill:H,sill:o.sill,open:o.open,clear:o.clear,frame:o.frame,sc:o.sc,head:o.head,H};
      if(Z) c.put('nite_glass',m,o.at+sd*e,sd<0?0:PI,O); else c.put('nite_glass',o.at+sd*e,m,sd<0?PI/2:-PI/2,O); } }
  if(D===null) return;
  // the lintel over the way through, and (leaf) its glazed door, swung right back against the panes
  const L0=D-.5,L1=D+.5,lc=fc(o.lintel??0xe9e1d2); c.build(m=>{ if(Z) m.box(D,2.12,o.at,.5,H-2.12,.06,lc,0,63); else m.box(o.at,2.12,D,.06,H-2.12,.5,lc,0,63);
    if(!o.leaf) return; const F=fc(o.frame||0x2b2c2e,'GLOSS',{a:.3}),G=fc(0xa9c0c4,'GLOSS',{a:.92}),k=o.leaf<0?-1:1,hc=k>0?L1:L0,mid=hc+k*.47,off=o.at-sd*(e+.1);
    if(Z){ m.box(mid,0,off,.46,.05,.03,F,0,63); m.box(mid,2.04,off,.46,.05,.03,F,0,63); for(const s of [-1,1]) m.box(mid+s*.43,.05,off,.035,1.99,.03,F,0,63); m.box(mid,.05,off,.4,1.99,.006,o.clear?FM.clear:G,0,3); m.box(mid-k*.36,.95,off-sd*.05,.012,.012,.05,FM.chrome,0,63); }
    else { m.box(off,0,mid,.03,.05,.46,F,0,63); m.box(off,2.04,mid,.03,.05,.46,F,0,63); for(const s of [-1,1]) m.box(off,.05,mid+s*.43,.03,1.99,.035,F,0,63); m.box(off,.05,mid,.006,1.99,.4,o.clear?FM.clear:G,0,12); m.box(off-sd*.05,.95,mid-k*.36,.05,.012,.012,FM.chrome,0,63); } }); };

// one or two loos side by side across [x0..x1] x [z0..z1], their doors onto din (o: n, names, floor, wall, lines, door)
// velvet drapes, floor to rail, over every window of these rooms' outside walls (skip: sides left alone; half: drawn back to
// either side of the glass, as by day)
NITE.drape=(c,ids,col,skip=[],half=false)=>{ const P=[]; for(const id of ids){ if(id==null) continue; for(let s=0;s<4;s++){ const side=SIDEN[s]; if(skip.includes(side)||!c.ext[side]) continue; const g=c.holesOn(id,side); if(!g.bnd) continue;
    for(const q of g.holes) if(q.kind!=='door'&&!q.link) P.push([g,q,[0,-1,0,1][s],[1,0,-1,0][s]]); } }
  if(P.length) c.build(m=>{ const V=fc(col,'CARPET'); for(const [g,q,nx,nz] of P){ const u0=max(.03,q.u0-.08),u1=min(g.L-.03,q.u1+.08),y0=max(.03,q.v0-.08),y1=min(c.H-.08,q.v1+.12),n=max(2,round((u1-u0)/.16)),du=(u1-u0)/n,yaw=atan2(nx,nz),P2=(u,o)=>[g.ax+g.ux*u+nx*o,g.az+g.uz*u+nz*o];
    const [rx0,rz0]=P2(u0,.075),[rx1,rz1]=P2(u1,.075); m.tube([rx0,y1+.03,rz0],[rx1,y1+.03,rz1],.014,4,FM.brass);
    if(half){ const bw=min(.45,(u1-u0)*.24),k=3; for(const a of [u0,u1-bw]) for(let i=0;i<k;i++){ const [x,z]=P2(a+bw*(i+.5)/k,.075+(i%2?.03:-.03)); m.box(x,y0,z,bw/k/2+.015,y1-y0,.03,V,yaw,63); } continue; }
    for(let i=0;i<n;i++){ const [x,z]=P2(u0+du*(i+.5),.075+(i%2?.022:-.022)); m.box(x,y0,z,du/2+.012,y1-y0,.026,V,yaw,63); } } }); };
NITE.wc=(c,room,lines,label='Wash your hands')=>{ const g=VL.wc(c,room,{lines:false}),TS=[.62,.38,.58,.42,.66,.34,.7,.3,.75,.25,.8,.2,.92,.08],bas=()=>VL.wall(c,'basin',room,['left','right','front','back'],{},TS);
  if(g.toilet&&!g.basin){ const b=bas(); if(b){ g.basin=b; VL.above(c,b,'mirror',1.15,{w:.5,h:.6}); } }
  if(g.basin) VL.lookAt(c,g.basin,label,lines||VL.SAY.wc); else if(g.toilet) VL.lookAt(c,g.toilet,'Look around',VL.SAY.loo); return g; };

// ---------------------------------------------------------------- furniture
// a glazed partition standing on the line between two rooms (its middle just inside one of them; the glass on the line).
// o.sill: a solid panel to that height with a ledge on it; o.open: the ledge and no glass (a hatch); o.head: a bulkhead above
FURN.nite_glass={w:2,d:.3,h:2.7,col:o=>[[0,0,(o.w||2)/2,.15,o.h||2.7]],build(m,o){ const w=o.w||2,H=o.H||o.h||2.7,e=.07,sl=o.sill||0,F=fc(o.frame||0x2b2c2e,'GLOSS',{a:.3}),G=fc(0xa9c0c4,'GLOSS',{a:.92}),n=max(1,round(w/1.3)),g0=sl||.07;
  m.box(0,0,e,w/2,.07,.035,F,0,63);
  if(sl){ m.box(0,.07,e,w/2,sl-.07,.055,fc(o.sc||0x3a3532),0,63); m.box(0,sl,e,w/2+.005,.035,.13,o.open?fc(0x6b4630,'PLANK'):F,0,63); }
  if(o.open){ if(o.head) m.box(0,2.1,e,w/2,H-2.1,.06,fc(o.sc||0x3a3532),0,63); return; }
  m.box(0,H-.07,e,w/2,.07,.035,F,0,63); for(let i=0;i<=n;i++) m.box(-w/2+w*i/n,g0,e,.024,H-.07-g0,.035,F,0,63);
  if(!o.clear){ m.box(0,g0,e+.02,w/2-.02,H-.07-g0,.006,G,0,1|2); m.box(0,g0,e-.02,w/2-.02,H-.07-g0,.006,G,0,1|2); } else m.box(0,g0,e,w/2-.02,H-.07-g0,.004,FM.clear,0,1|2);
  const sh=fc(0xe8f2f4,'GLOSS',{a:.95}); for(let i=0;i<n;i++){ const x=-w/2+w*(i+.3)/n;
    if(o.clear){ for(const [dx,ww] of [[0,.05],[.14,.025]]){ const a=x+dx,b=a+ww,y0=max(g0+.2,1.35),y1=min(H-.25,2.05),k=(y1-y0)*.4; m.q([a,y0,e],[b,y0,e],[b+k,y1,e],[a+k,y1,e],sh); m.q([b,y0,e],[a,y0,e],[a+k,y1,e],[b+k,y1,e],sh); } }
    else m.q([x,1.5,e+.03],[x+.1,1.5,e+.03],[x+.35,2.1,e+.03],[x+.25,2.1,e+.03],sh); } }};
// a lettered sign (see NITE.sign): o {text, px, w, h, col, ink, glow, rim}
FURN.nite_sign={w:1.0,d:.05,h:.24,col:false,flat:true,build(m,o){ const t=o.text||'',px=o.px||.032,w=o.w||NITE.tw(t,px),h=o.h||px*5+.08;
  m.box(0,0,0,w/2,h,.02,fc(o.col??0x1c1c1e),0,63); if(o.rim) frame2(m,0,0,.0,w+.02,h+.02,fc(o.rim),.024);
  NITE.text(m,t,0,(h-5*px)/2,.0215,px,o.glow?{c:o.glow,m:MAT.GLOW,p:o.p||40}:fc(o.ink??0xf4efe6)); },
  light:o=>o.glow?[[0,.3,(o.h||.24)/2,.12,o.glow,1.1]]:[]};
// the light over a studio door: ON AIR, lit (o.live) or dark
FURN.nite_onair={w:.62,d:.08,h:.22,col:false,flat:true,build(m,o){ m.box(0,0,0,.31,.22,.04,FM.black,0,63); m.box(0,.02,.041,.28,.18,.002,o.live?{c:[.9,.08,.05],m:MAT.GLOW,p:30}:fc(0x3a1512),0,1);
  NITE.text(m,'ON AIR',0,.06,.044,.019,o.live?{c:[1,.92,.85],m:MAT.GLOW,p:60}:fc(0x6a3a36)); },light:o=>o.live?[[0,.3,.1,.25,[1,.12,.08],1.4]]:[]};
// a DJ's booth: a glowing front, two turntables and a mixer (o.w, o.glow; o.off: under a dust sheet)
FURN.nite_decks={w:1.6,d:.75,h:1.05,build(m,o){ const w=o.w||1.6,hw=w/2,G=o.glow||[.9,.2,.6];
  m.box(0,0,0,hw,.98,.37,FM.black); m.box(0,.98,0,hw+.02,.03,.39,FM.dgrey,0,63);
  m.box(0,.12,.371,hw-.06,.72,.002,o.off?fc(0x26232a):{c:G,m:MAT.GLOW,p:16},0,1); for(let x=-hw+.14;x<hw-.08;x+=.18) m.box(x,.12,.375,.022,.72,.004,FM.black,0,1);
  for(const s of [-1,1]){ const x=s*min(hw-.27,.5); m.box(x,1.01,-.05,.22,.05,.18,FM.dgrey); m.cyl(x-.02,1.06,-.05,.15,.15,.012,14,FM.black); m.cyl(x-.02,1.072,-.05,.03,.03,.004,8,fc(0xc2452a)); m.box(x+.16,1.06,-.13,.01,.015,.1,FM.chrome,.3,63); }
  m.box(0,1.01,-.05,.13,.07,.16,FM.black); for(let i=0;i<4;i++) m.box(-.08+i*.055,1.08,-.03,.008,.004,.05,FM.lgrey,0,16);
  if(o.off) m.box(0,1.0,-.02,hw,.13,.36,fc(0x4a4650,'BOX'),0,31); },light:o=>o.off?[]:[[0,.6,.7,.3,o.glow||[.9,.2,.6],2]]};
// a speaker cabinet on a wall bracket, for when the floor has no room for the big ones
FURN.nite_wspk={w:.4,d:.36,h:.58,col:false,flat:true,build(m){ m.box(0,.24,.05,.05,.08,.05,FM.dgrey,0,63); m.box(0,0,.19,.19,.58,.16,FM.black); m.box(0,.03,.351,.17,.52,.002,fc(0x232326),0,1);
  m.cyl(0,.37,.352,.11,.11,.006,12,FM.dgrey); m.cyl(0,.37,.358,.045,.045,.006,8,FM.black); m.cyl(0,.13,.352,.06,.06,.006,10,FM.dgrey); }};
// a crab in pink neon (the Velvet Crab's own)
FURN.nite_crab={w:1.0,d:.04,h:.62,col:false,flat:true,build(m,o){ const C={c:o.glow||[1,.25,.45],m:MAT.GLOW,p:70},T=(a,b)=>m.tube(a,b,.013,4,C),N=14;
  for(let i=0;i<N;i++){ const a=i/N*TAU,b=(i+1)/N*TAU; T([cos(a)*.25,.27+sin(a)*.13,0],[cos(b)*.25,.27+sin(b)*.13,0]); }
  for(const k of [-1,1]){ T([k*.2,.36,0],[k*.33,.48,0]); T([k*.33,.48,0],[k*.27,.58,0]); T([k*.33,.48,0],[k*.43,.56,0]); T([k*.06,.4,0],[k*.07,.47,0]);
    for(let j=0;j<3;j++){ const x=k*(.1+j*.08); T([x,.16,0],[x+k*.09,.03,0]); } } },light:o=>[[0,.3,.2,.4,o.glow||[1,.25,.45],2.6]]};
// a tall round table to stand a drink on
FURN.nite_poseur={w:.62,d:.62,h:1.08,col:[[0,0,.2,.2,1.08]],build(m,o){ m.cyl(0,0,0,.24,.22,.03,12,FM.iron); m.tube([0,0,0],[0,1.05,0],.03,6,FM.chrome); m.cyl(0,1.04,0,.31,.31,.035,14,fc(o.top||0x1c1c1e,'GLOSS',{a:.5})); }};
// gig posters, pasted on the wall
FURN.nite_posters={w:1.4,d:.02,h:.8,col:false,flat:true,build(m,o,it,c){ const r=rg(c),w=o.w||1.4,n=max(2,round(w/.46)),pw=w/n,P=[[0xd9a62e,0x1c1c1e],[0xc2452a,0xf4efe6],[0xe9e2d4,0x6a1f2e],[0x2f6f73,0xf4efe6],[0xe8b4b8,0x2a1838],[0x1c1c1e,0xe8b4b8]],T=['DJ MAGMA','LAVA LAMPS','SHANTY','88.8','CRAB NIGHT','DRY JULY','LOUDER','VELVET'];
  const k0=floor(r()*T.length),c0=floor(r()*P.length); // no two posters alike
  for(let i=0;i<n;i++){ const x=-w/2+pw*(i+.5),[bg,ink]=P[(c0+i)%P.length],t=T[(k0+i*3)%T.length],px=min(.012,(pw-.1)/(t.length*4)); m.box(x,0,0,pw/2-.02,.78,.004,fc(bg),(r()-.5)*.03,1);
    NITE.text(m,t,x,.56,.006,px,fc(ink)); m.box(x,.2,.006,pw/2-.08,.25,.001,fc(mulc(hex(bg),.75)),0,1); for(let k=0;k<3;k++) m.box(x,.07+k*.035,.006,pw/2-.1-k*.03,.008,.001,fc(ink),0,1); } }};
// stacked chairs (a closed bar's)
FURN.nite_stack={w:.5,d:.5,h:1.7,col:[[0,0,.23,.23,1.7]],build(m,o){ const W=fc(o.col||0x2b2b2d); for(let i=0;i<4;i++){ const y=i*.3; m.box(0,y+.4,0,.22,.04,.22,W); for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*.19,y,b*.19,.015,.42,.015,FM.chrome,0,15); m.box(0,y+.44,-.2,.21,.38,.02,W); } }};
// a mop bucket on wheels with a wringer
FURN.nite_bucket={w:.48,d:.38,h:.62,col:[[0,0,.22,.17,.62]],build(m){ const Y=fc(0xd9a62e,'GLOSS',{a:.3}); m.box(0,.06,0,.22,.36,.17,Y); m.box(0,.06,0,.19,.33,.14,fc(0x6a7a7a,'GLOSS',{a:.6}),0,16); m.box(.14,.42,0,.08,.16,.15,FM.dgrey); for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.18,0,b*.13,.03,.03,.06,6,FM.black); }};
// shelves of bottles on the wall behind a narrow bar, lit underneath
FURN.nite_shelf={w:1.4,d:.2,h:.9,col:false,flat:true,build(m,o,it,c){ const w=o.w||1.4; for(const y of [0,.45]){ m.box(0,y,.0,w/2,.025,.11,FM.glass,0,63); bottles(m,-w/2+.1,w/2-.1,y+.025,0,c); m.box(0,y-.012,.08,w/2-.04,.01,.01,{c:o.glow||[1,.7,.4],m:MAT.GLOW,p:30},0,63); } },light:o=>[[0,.1,.4,.25,o.glow||[1,.7,.4],1.6]]};
// a framed gold disc for the wall
FURN.nite_disc={w:.46,d:.03,h:.56,col:false,flat:true,build(m,o){ m.box(0,0,0,.23,.56,.015,FM.black,0,63); frame2(m,0,0,.0,.48,.58,FM.brass,.02); NITE.vdisc(m,0,.33,.017,.17,20,fc(o.col||0xd9b24a,'GLOSS',{a:.8})); NITE.vdisc(m,0,.33,.019,.055,12,fc(o.lab||0xc2452a)); NITE.vdisc(m,0,.33,.02,.008,6,FM.black); m.box(0,.06,.017,.16,.06,.001,FM.paper,0,1); }};
// the station's sign: the mountain glowing ember, FUMAROLE FM and 88.8 lit up
FURN.nite_logo={w:2.0,d:.06,h:.86,col:false,flat:true,build(m,o){ const w=o.w||2.0,h=.86,E={c:[1,.3,.08],m:MAT.GLOW,p:46},Yl={c:[1,.74,.22],m:MAT.GLOW,p:46},z=.031;
  m.box(0,0,0,w/2,h,.03,fc(0x1d1a18),0,63); frame2(m,0,0,.0,w+.02,h+.02,fc(0x3a3532),.034);
  const vx=-w/2+.42; m.q([vx-.32,.1,z],[vx+.32,.1,z],[vx+.08,.5,z],[vx-.08,.5,z],E); for(let i=0;i<4;i++) m.blob(vx+.02+i*.05,.58+i*.06,z,.05+i*.012,.035+i*.008,.008,fc(0x8a8680),i+2,.2,0);
  NITE.text(m,'FUMAROLE FM',vx+.42+(w-.92)/2-.02,.48,z,.034,E); NITE.text(m,'88.8',vx+.42+(w-.92)/2-.02,.12,z,.06,Yl); },
  light:()=>[[0,.3,.5,.35,[1,.45,.15],2.4]]};
// a rack of studio or transmitter equipment, lights winking (o.w: a cabinet every 0.6 m)
FURN.nite_rack={w:1.8,d:.8,h:2.0,build(m,o,it,c){ const w=o.w||1.8,n=max(1,round(w/.6)),cw=w/n,r=rg(c),hh=o.h||2.0;
  for(let i=0;i<n;i++){ const x=-w/2+cw*(i+.5); m.box(x,0,0,cw/2-.01,hh-.02,.4,fc(0x2a2d30,'GLOSS',{a:.25})); m.box(x,.06,.401,cw/2-.05,hh-.14,.003,FM.black,0,1);
    for(let k=0;k*.25<hh-.4;k++){ const y=.14+k*.25; m.box(x,y,.404,cw/2-.07,.2,.004,fc(k%3?0x3a3f44:0x50565c),0,1);
      for(let j=0;j<3;j++) if(r()<.6) m.box(x-cw/2+.12+j*.07,y+.14,.407,.013,.013,.002,{c:r()<.5?[.2,1,.3]:r()<.5?[1,.55,.1]:[1,.15,.1],m:MAT.GLOW,p:30},0,1);
      if(r()<.3) m.box(x+cw/4-.04,y+.06,.407,.07,.08,.002,{c:[.4,.9,.5],m:MAT.SCREEN,s:floor(r()*20),q:0},0,1); }
    m.box(x,hh-.02,0,cw/2,.02,.4,FM.dgrey,0,16); } },light:o=>[[0,.6,1.2,.22,[.4,1,.5],1.5]]};
// the transmitter: valves glowing behind a window, two meters, a hatch
FURN.nite_tx={w:2.2,d:.9,h:2.1,build(m,o){ const w=o.w||2.2,hw=w/2,G=fc(0x6c7a72,'GLOSS',{a:.3}),z=.451;
  m.box(0,0,0,hw,2.05,.45,G); m.box(0,2.05,0,hw+.02,.04,.47,FM.dgrey,0,63); m.box(0,0,.452,hw,.08,.004,FM.black,0,1);
  m.box(-hw/2,.95,z,hw/2-.12,.75,.003,FM.black,0,1); for(let i=0;i<4;i++){ const x=-hw+.28+i*(hw-.4)/3; m.cyl(x,1.02,.38,.05,.05,.42,8,fc(0xc0cccc,'GLOSS',{a:.85})); m.cyl(x,1.08,.38,.027,.027,.26,6,{c:[1,.45,.12],m:MAT.GLOW,p:70}); }
  for(let i=0;i<2;i++){ const x=hw*.25+i*hw*.42; m.box(x,1.32,z,.15,.24,.003,FM.white,0,1); m.box(x,1.32,z+.002,.15,.24,.001,fc(0x222222),0,1); m.box(x,1.34,z+.003,.13,.2,.001,FM.white,0,1); m.box(x+.04,1.38,z+.005,.004,.13,.001,FM.black,-.5-i*.4,1); m.cyl(x,1.15,z,.03,.03,.02,8,FM.black); }
  m.box(hw*.46,.18,z,hw*.4,.62,.003,fc(0x5d6a62),0,1); m.box(hw*.46+hw*.3,.45,z+.01,.02,.08,.02,FM.chrome,0,63);
  m.box(-hw/2,.25,z,hw/2-.12,.35,.003,fc(0x5d6a62),0,1); NITE.text(m,'DANGER 5KV',-hw/2,.36,z+.002,.018,fc(0xd9a62e)); },
  light:()=>[[-.55,.5,1.2,.45,[1,.5,.2],2.4]]};
// a wire printer on its stand, the day's paper spilling down to the floor
// the aerial tuning coil: thick copper wound on white insulators, its strap going up through the ceiling to the mast
FURN.nite_coil={w:1.0,d:1.0,h:1.6,col:[[0,0,.5,.5,1.4]],build(m,o,it,c){ const Cu=fc(0xc87a3a,'GLOSS',{a:.6}),H=(c&&c.H)||2.9; m.box(0,0,0,.5,.28,.5,fc(0x6b4630,'PLANK')); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.cyl(a*.32,.28,b*.32,.05,.04,.22,8,FM.porcelain);
  m.box(0,.5,0,.42,.03,.42,fc(0x3a3532)); const N=56; for(let i=0;i<N;i++){ const a=i/8*TAU,b=(i+1)/8*TAU,y=.56+i*.016,y2=y+.016; m.tube([cos(a)*.28,y,sin(a)*.28],[cos(b)*.28,y2,sin(b)*.28],.018,4,Cu); }
  m.tube([0,.56+N*.016,0],[0,H-.02,0],.03,5,Cu); m.box(0,.53,.43,.12,.18,.02,fc(0xd9a62e),0,63); }};
FURN.nite_wire={w:.72,d:.6,h:1.08,col:[[0,0,.36,.28,1.08]],build(m){ legs4(m,.34,.26,.64,.02,FM.dgrey); m.box(0,.6,0,.36,.06,.28,FM.dgrey); m.box(0,.66,-.02,.34,.24,.24,fc(0x8a8f86,'GLOSS',{a:.2})); m.box(0,.9,-.08,.3,.08,.16,fc(0x7a7f76));
  m.tube([-.22,.96,-.12],[.22,.96,-.12],.07,8,FM.paper); m.box(0,.9,.05,.2,.002,.12,FM.paper,0,16); m.box(0,.08,.27,.2,.82,.002,FM.paper,0,1|2); m.box(0,0,.42,.21,.04,.15,FM.paper); m.box(.02,.04,.4,.19,.03,.12,FM.paper,.3); }};
// a reel-to-reel tape machine on a stand
FURN.nite_reel={w:.62,d:.5,h:1.4,col:[[0,0,.3,.24,1.4]],build(m,o){ m.box(0,0,0,.3,.7,.24,FM.dgrey); m.box(0,.7,-.04,.3,.7,.18,fc(0x9a9d98,'GLOSS',{a:.3}),.0); m.box(0,.72,.141,.28,.66,.003,fc(0x7c807b),0,1);
  for(const y of [1.2,.92]){ NITE.vdisc(m,0,y,.142,.13,16,FM.black); NITE.vdisc(m,0,y,.145,.11,16,fc(0x6b4630)); NITE.vdisc(m,0,y,.148,.025,8,FM.chrome); } m.box(0,.75,.146,.18,.05,.004,FM.black,0,1); }};
// the station's first microphone, brass in its yoke, on a white plinth with a card on the front
FURN.nite_mic={w:.45,d:.45,h:1.5,col:[[0,0,.22,.22,1.0]],build(m){ m.box(0,0,0,.22,.97,.22,FM.white); m.box(0,.97,0,.235,.035,.235,FM.white,0,63); const y=1.005;
  m.cyl(0,y,0,.09,.07,.03,10,FM.brass); m.tube([0,y+.03,0],[0,y+.27,0],.012,5,FM.brass); m.tube([-.085,y+.38,0],[.085,y+.38,0],.009,4,FM.brass); for(const s of [-1,1]) m.tube([s*.085,y+.38,0],[s*.03,y+.27,0],.008,4,FM.brass);
  m.blob(0,y+.38,0,.07,.1,.07,FM.brass,2,0,0); m.box(0,y+.31,.068,.045,.14,.002,FM.black,0,1);
  m.box(0,.68,.221,.12,.09,.002,FM.paper,0,1); for(let k=0;k<3;k++) m.box(0,.7+k*.024,.2225,.09-k*.02,.007,.001,fc(0x2b2b2d),0,1); }};
// a glass case of the station's history: the first transmitter valve (still glowing), the bell off the boat the station
// started on, and the letter that took the licence away (the glass is only its brass edges and a shine)
FURN.nite_vit={w:1.2,d:.55,h:1.4,col:[[0,0,.6,.275,1.4]],build(m){ const W=fc(0x4a2a1c,'GLOSS',{a:.3}),B=FM.brass,sh=fc(0xe8f2f4,'GLOSS',{a:.95}),y0=.93,y1=1.37,z=.277;
  m.box(0,0,0,.6,.06,.275,FM.black); m.box(0,.06,0,.59,.84,.265,W); m.box(0,.9,0,.6,.03,.275,fc(0x6a1f2e,'CARPET'),0,63);
  for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*.592,y0,b*.268,.008,y1-y0,.008,B,0,63); for(const b of [-1,1]) m.box(0,y1-.012,b*.268,.6,.012,.008,B,0,63); for(const a of [-1,1]) m.box(a*.592,y1-.012,0,.008,.012,.268,B,0,63);
  m.box(0,y0,0,.586,y1-y0-.012,.264,FM.clear,0,31); for(const x of [-.46]){ const k=.12,p=[[x,y0+.08,z],[x+.035,y0+.08,z],[x+.035+k,y1-.06,z],[x+k,y1-.06,z]]; m.q(...p,sh); m.q(p[1],p[0],p[3],p[2],sh); }
  m.cyl(-.33,y0,.02,.075,.075,.03,10,FM.black); m.cyl(-.33,y0+.03,.02,.065,.055,.26,10,fc(0xc9d6d6,'GLOSS',{a:.85})); m.cyl(-.33,y0+.07,.02,.018,.018,.16,6,{c:[1,.5,.15],m:MAT.GLOW,p:20});
  m.cyl(.02,y0,0,.05,.05,.02,8,FM.dark); m.blob(.02,y0+.11,0,.09,.09,.09,B,2,0,1); m.tube([.02,y0+.2,0],[.02,y0+.27,0],.008,4,B);
  m.box(.36,y0+.003,.03,.13,.003,.17,FM.paper,.12,16); for(let k=0;k<5;k++) m.box(.36,y0+.007,-.07+k*.04,.09-(k%2)*.02,.001,.004,fc(0x2b2b2d),.12,16); },
  light:()=>[[0,.35,1.2,.3,'warm',1.2]]};
// a wooden box on a post, a slot in its lid: COMPLAINTS
FURN.nite_cbox={w:.4,d:.34,h:1.22,col:[[0,0,.16,.16,1.22]],build(m){ const W=fc(0x6b4630,'PLANK'); m.box(0,0,0,.16,.03,.16,FM.dgrey); m.box(0,.03,0,.025,.8,.025,FM.dgrey);
  m.box(0,.83,0,.19,.36,.16,W); m.box(0,1.19,0,.2,.03,.17,fc(0x4a2a1c),0,63); m.box(0,1.22,0,.09,.002,.01,FM.black,0,16);
  m.box(0,.9,.161,.17,.12,.002,FM.paper,0,1); NITE.text(m,'COMPLAINTS',0,.94,.164,.0075,fc(0x8a2f22)); }};
// a suitcase on a folding luggage rack
FURN.nite_case={w:.72,d:.46,h:.68,col:[[0,0,.36,.23,.68]],build(m,o){ const C=fc(o.col||0x23304a,'GLOSS',{a:.2}); for(const a of [-1,1]){ m.tube([a*.3,0,-.2],[a*.3,.45,.2],.012,4,FM.dark); m.tube([a*.3,0,.2],[a*.3,.45,-.2],.012,4,FM.dark); }
  m.box(0,.44,0,.33,.02,.21,fc(0x8a6646)); m.box(0,.46,0,.32,.2,.2,C); m.box(0,.66,0,.09,.02,.02,FM.black,0,63); m.box(0,.46,.201,.32,.2,.002,fc(mulc(hex(o.col||0x23304a),.8)),0,1); }};
// a breakfast buffet: a long table in a white cloth, chafing dishes, juice, cereal, a basket of bread
FURN.nite_buffet={w:2.2,d:.72,h:.95,build(m,o,it,c){ const w=o.w||2.2,hw=w/2; m.box(0,0,0,hw,.76,.36,FM.white); m.box(0,.76,0,hw+.02,.02,.38,FM.white,0,63);
  for(let i=0;i<3;i++){ const x=-hw+.45+i*.55; if(x>hw-.6) break; m.box(x,.78,-.02,.22,.06,.16,FM.chrome); m.cyl(x,.84,-.02,.2,.2,.08,10,FM.chrome); m.blob(x,.92,-.02,.17,.04,.13,FM.chrome,1,0,0); }
  const jx=hw-.42; for(const k of [0,1]){ m.cyl(jx+k*.2,.78,.08,.06,.05,.2,8,fc(k?0xe0a13a:0xc2452a,'GLOSS',{a:.7})); } m.cyl(jx+.1,.78,-.12,.12,.1,.08,10,fc(0xb08a5a,'BOX')); for(let k=0;k<4;k++) m.blob(jx+.05+k*.05,.86,-.12,.05,.03,.04,fc(0xc8843a),k,.2,0); }};
// a brass telescope on a tripod, pointing out to sea
FURN.nite_scope={w:.6,d:.6,h:1.5,col:[[0,0,.12,.12,1.4]],build(m){ for(let i=0;i<3;i++){ const a=i/3*TAU; m.tube([cos(a)*.26,0,sin(a)*.26],[0,1.15,0],.015,4,FM.dark); } m.cyl(0,1.12,0,.04,.04,.06,8,FM.brass); m.tube([0,1.2,-.32],[0,1.32,.36],.045,10,FM.brass); m.tube([0,1.32,.36],[0,1.34,.42],.055,10,FM.brass); m.tube([0,1.2,-.32],[0,1.19,-.4],.025,8,FM.black); }};
// pigeonholes for room keys and messages, behind a reception desk
FURN.nite_pigeons={w:1.3,d:.25,h:.9,col:false,flat:true,build(m,o,it,c){ const w=o.w||1.3,r=rg(c),W=fc(o.col||FM.walnut),nx=max(4,round(w/.16)),ny=5; m.box(0,0,.0,w/2,.9,.012,W,0,63);
  for(let i=0;i<=nx;i++) m.box(-w/2+w*i/nx,0,.1,.008,.9,.1,W,0,63); for(let j=0;j<=ny;j++) m.box(0,j*.9/ny-(j===ny?.016:0),.1,w/2,.016,.1,W,0,63);
  for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const x=-w/2+w*(i+.5)/nx,y=j*.9/ny+.02; if(r()<.55) m.box(x,y,.16,.012,.06,.004,FM.brass,0,63); else if(r()<.35) m.box(x,y,.12,w/nx/2-.02,.05,.06,FM.paper,0,31); } }};
// a little brass wall light for a corridor
FURN.nite_sconce={w:.18,d:.12,h:.3,col:false,flat:true,build(m,o){ m.box(0,.05,0,.05,.12,.012,FM.brass,0,63); m.tube([0,.1,.012],[0,.16,.1],.01,4,FM.brass); m.cyl(0,.12,.1,.08,.05,.12,10,fc(o.shade||0xefe2c0),false); m.box(0,.17,.1,.025,.03,.025,FM.bulb,0,63); },light:()=>[[0,.1,.15,.35,'warm',1.6]]};
// a marble column
FURN.nite_column={w:.6,d:.6,h:3.2,col:[[0,0,.28,.28,3.2]],build(m,o,it,c){ const H=(c&&c.H)||2.9; m.box(0,0,0,.3,.12,.3,fc(0x2b2724)); m.cyl(0,.12,0,.24,.24,H-.38,14,fc(o.col||0xe8e0d2,'GLOSS',{a:.3})); m.box(0,H-.26,0,.3,.26,.3,fc(o.col||0xe8e0d2,'GLOSS',{a:.25})); m.box(0,.12,0,.27,.04,.27,FM.brass,0,63); }};
// a round banquette round a great vase of flowers, the middle of a hotel lobby
FURN.nite_ottoman={w:2.0,d:2.0,h:1.9,col:[[0,0,.85,.85,.48]],seats:o=>Array.from({length:6},(_,i)=>{ const a=i/6*TAU+PI/6; return [sin(a)*.82,cos(a)*.82,a,.46]; }),build(m,o){ const U=fc(o.col||0x6a1f2e),N=16;
  m.cyl(0,0,0,.95,.95,.08,N,FM.dark); m.cyl(0,.08,0,.94,.92,.36,N,U); m.cyl(0,.44,0,.92,.92,.03,N,fc(mulc(U.c,1.1))); m.cyl(0,.44,0,.42,.38,.45,N,U); m.cyl(0,.89,0,.3,.3,.04,N,FM.brass);
  m.cyl(0,.93,0,.12,.2,.42,10,fc(0x2f4a6a,'GLOSS',{a:.4})); for(let i=0;i<9;i++){ const a=i*2.4,r=.12+.12*(i%3); m.blob(cos(a)*r,1.4+.12*(i%3),sin(a)*r,.13,.11,.13,i%2?FM.leaf:fc([0xe8b4b8,0xf4efe6,0xd9a62e,0xc2452a][i%4]),i,.3,1); } }};
// a room-service tray left on the floor outside a door
FURN.nite_tray={w:.5,d:.36,h:.12,col:[[0,0,.25,.18,.12]],build(m){ m.box(0,0,0,.25,.02,.18,FM.chrome); m.cyl(-.08,.02,0,.1,.1,.015,12,FM.porcelain); m.blob(-.08,.04,0,.08,.04,.08,FM.chrome,3,0,0); m.cyl(.13,.02,-.06,.03,.03,.09,8,fc(0xd8e4e4,'GLOSS',{a:.8})); m.box(.12,.02,.08,.07,.006,.05,FM.paper,.3,16); }};
// under a shower tray: keeps other fixtures from standing inside the glass (nothing to see)
FURN.nite_wet={w:.92,d:.92,h:.04,col:o=>[[0,0,(o.w??.92)/2,(o.d??.92)/2,.04]],build(){}};

// ---------------------------------------------------------------- what people wear
Object.assign(PEDLOOK,{
  nite_bouncer:()=>makeLook({top:0x1c1c1e,bot:0x1c1c1e,shoe:0x111111,acc:0x1c1c1e,wear:['trouser','jacket','sleeve',R()<.6?'hairS':'beanie'],s:rr(1.06,1.12,R)}),
  nite_barstaff:()=>makeLook({top:pick([0x1c1c1e,0xf2efe6,0x2b2b2d],R),bot:0x1c1c1e,shoe:0x111111,acc:pick([0x3a1f2a,0x6a1f2e,0x1c1c1e,0x2a2a4a],R),wear:[R()<.6?'trouser':'skirt','sleeve','waist',pick(['hairS','bun','hairL'],R)]}),
  nite_dj:()=>makeLook({top:pick([0x2b2b2d,0x1f2a3a,0x3a2a3a,0xe9e2d4],R),bot:pick([0x1f1f22,0x2e3440],R),shoe:pick([0xe9e2d4,0x1b1817],R),acc:0x1c1c1e,wear:['trouser',pick(['cap','beanie','hairS','shades'],R)]}),
  nite_out:()=>makeLook({top:pick([0x1c1c1e,0x6a1f2e,0x2a2a4a,0xd9c3a0,0x3a5a4a,0xa8404a,0xf2efe6,0x4a2a5a],R),bot:pick([0x1f1f22,0x2e3440,0x3a2a3a,0x6a1f2e],R),shoe:pick([0x111111,0x8a2f22,0xe9e2d4],R),acc:pick([0x1c1c1e,0x2a2f3a,0x3a2a24],R),
    wear:[R()<.5?'trouser':'skirt',pick(['hairS','hairL','bun','hairL'],R),...(R()<.3?['jacket']:[]),...(R()<.5?['sleeve']:[])]}),
  nite_manager:()=>makeLook({top:0xe9e2d4,bot:0x2b2b2d,shoe:0x15130f,acc:0x3a1f2a,wear:['trouser','jacket','sleeve','hairS'],s:rr(.98,1.05,R)}),
  nite_drayman:()=>makeLook({top:0x3a4a5a,bot:0x2e3440,shoe:0x1b1817,acc:0x2b2b2d,wear:['trouser','sleeve','cap']}),
});

// ---------------------------------------------------------------- what they say
NITE.SAY={};
NITE.SAY.club={
  bouncer:['Hands where I can see them. No, that’s fine. I just like to see hands.','Trainers are fine. Those are not trainers. Those are a cry for help.','I’ve been doing this door eleven years. The door’s been doing me longer.',
    'If you’re on the list, you’re in. There is no list. Go on in.','No fighting, no crying on the stairs, no volcano talk. People come here to forget the volcano.','Under this light everyone looks like trouble. You look like trouble in any light.',
    'Last week a man tried to get in dressed as a lobster. Wrong club. Wrong crustacean.'],
  cloak:['Ticket ninety-one. Don’t lose it. I won’t remember your face, I’ll remember your coat.','Every night somebody leaves a coat. Every morning nobody comes for it. I’m wearing three of them.','Bags, coats, umbrellas. Feelings you can take in with you.',
    'Somebody checked in a ferret once. He collected it at four. I miss that ferret.','Two dollars a hook. The hooks are worth it. The coats, I make no promises.','Lost property is behind me. It has its own postcode.'],
  bar:['What can I get you? Apart from home.','The house cocktail is pink. Nobody knows why. I make it and I don’t know why.','Tap water’s a dollar. You’re paying for the glass. The water tastes of the pipes, and the pipes taste of the mountain.',
    'Last orders are at four. First orders are whenever you’re ready.','I can hear you perfectly. I’m nodding because I can’t.','Shake or stir? Doesn’t matter, it all ends up on the floor.'],
  dj:['This next one goes out to whoever keeps requesting the shipping forecast. I see you.','I don’t take requests. I take suggestions, and then I ignore them.','Ninety-eight beats a minute. Same as the mountain’s, according to the radio.',
    'These records are older than you. Treat them like your grandmother. Gently, from a distance.','If the floor shakes, that’s the bass. Probably.','I played the Fumarole FM birthday party. Dov paid me in batteries.'],
  crowd:['I came for one drink. That was Thursday.','The floor’s sticky. That’s how you know it’s a good floor.','Is the music loud, or am I old?','Have you seen my friend? About this tall, and gone.',
    'I love this song. I don’t know this song. I love it.','The bouncer smiled at me once. I think about it a lot.','My shoes were white when I came in.'],
  dancer:['Can’t talk. Dancing.','Mind the elbows. They’re freelance.','I’m not drunk, I’m expressing.','This is my song. They’re all my song after midnight.','If I stop I fall over, so I don’t stop.'],
  vip:['This is the VIP area. The V stands for “very”. The rest is negotiable.','We paid for the rope. The rope is the whole service.','Don’t sit there. That’s where Mr. Vane’s people sit when they come. They never come.','The champagne’s warm and the sofa’s sticky, but it’s behind a rope.'],
  queue:['There’s a queue. There’s always a queue. I think it’s the same people as last week.','Somebody’s been in there twenty minutes. Either crying or redecorating.','The gents is quicker. I’m thinking about it.'],
  manager:['Four hundred and twelve, four hundred and thirteen… don’t talk to me, I’m counting the float.','We open at nine. You’re either very early or very late.','The float is short again. The float is always short. I think the float drinks.',
    'Tuesday was quiet. Tuesday is always quiet. I’ve stopped taking it personally.','If you’re here about the noise complaint, the noise has been complained to.','Sit anywhere. Not there, that’s wet.'],
  cleaner:['You don’t want to know what I find under the DJ booth. A shoe. Just the one. Every week.','Glitter. They say it comes off. It never comes off. I’ll be buried in glitter.','The floor needs three goes. The first for the drinks, the second for the glitter, the third for my nerves.',
    'Mind out, love, it’s wet. It’s always wet. That’s the job.','I’ve cleaned this floor twenty years. I’ve never once danced on it.'],
  prep:['We open at nine. Doors at nine, fun at eleven, regret at three.','Just polishing glasses. They come out of the machine dirtier than they went in.','Sound check. One, two. One, two. Is it loud enough to hear in the harbour? Then it’s not loud enough.',
    'Bouncer’s late. Bouncer’s always late. Nobody tells the bouncer.'],
  dawn:['Last ones out. Wipe, stack, sweep, go home.','We close at four and leave at six. The two hours between are mostly glitter.','Somebody always leaves a shoe. One shoe. How do you go home in one shoe?'],
  check:['Sound check. One, two. Is it loud enough to hear in the harbour? Then it’s not loud enough.','I’m warming up the needles. You can’t rush a needle.','Come back at eleven. Before eleven it’s just me and the lights.'],
  straggler:['Is it over? It can’t be over. I’ve only just found my shoe.','I’m resting. Tell them I’m resting.','What time is it? Don’t tell me. It’s morning, isn’t it. It’s always morning.'],
  drayman:['Six barrels, four crates and a box of something pink. Sign here.','I deliver at ten. Nobody’s ever awake at ten. I leave it on the step and the gulls guard it.','They go through more pink stuff than the hospital.'],
  posters:['TONIGHT: DJ MAGMA, BACK TO BACK WITH THE LAVA LAMPS. Dress code: “smart”. Smart has been crossed out and replaced with “dry”.','SUNDAY: SEA SHANTY NIGHT. “Not a theme night. A warning.”',
    'LADIES’ NIGHT, THURSDAYS. GENTLEMEN’S NIGHT, ALSO THURSDAYS. EVERYONE’S NIGHT, THURSDAYS. It is a small island.','A poster for Fumarole FM’s Big Night Out. The date is torn off. Every date is torn off.'],
  crab:['A crab in pink neon, a metre across, claw to claw. It flickers when the mountain rumbles. So, often.','The neon crab hums at a pitch only dogs and bar staff can hear.','One claw is slightly bigger than the other. Like a real crab. Like a real club.'],
  decks:['Two turntables and a mixer older than the DJ. A sticker: PROPERTY OF THE VELVET CRAB. DO NOT LEAN.','A crate of records beside the decks. The top one is the shipping forecast, on vinyl, in a sleeve that says “BANGER”.','The headphones are held together with tape and optimism.'],
  decksOff:['The decks are under a dust sheet. A note pinned to it: DO NOT TOUCH. THIS MEANS YOU, KEITH.','Under the sheet, the shape of two turntables, sleeping.'],
  dance:['You dance. A woman nearby nods, which on this island is a standing ovation.','You do the thing with your shoulders. It is not well received, but it is received.','You dance like nobody’s watching. Several people are watching.','The floor lights up under your feet, red, blue, red. You feel briefly important.'],
  danceOff:['You shuffle a few steps on the dead dance floor. The cleaner watches you do it.','Without the music the floor is just a lot of glass tiles and a smell of lemon.'],
  ball:['The mirror ball turns slowly, throwing little squares of light at everyone equally.','A mirror ball, a thousand tiny mirrors, each of them seeing you dance.'],
  wc:['You wash your hands. The tap runs hot, then cold, then stops to think. On the wall above it: VANE OUT. Under that, in another pen: VANE IN.','The soap is pink and smells of the house cocktail. In lipstick across the mirror: YOU LOOK GREAT. GO HOME.','You wash your hands. The hand dryer roars and achieves nothing, like a good night out.','You dry your hands on your trousers. A sticker on the useless dryer: LOUDER THAN THE MOUNTAIN — 88.8.'],
  cctv:['A small screen shows the door, the bar and the till, in grey. Nothing ever happens on it until it does.','On the screen, the bouncer is talking to a man dressed as a lobster.'],
  lost:['The lost property box: a single shoe, three umbrellas, a set of false teeth and a ventriloquist’s dummy nobody has come back for.','A tag on the dummy: “HE KNOWS WHAT HE DID.”'],
};

// ---------------------------------------------------------------- the dance floor: glass tiles lit from below, pools of colour moving over them
// a = [x0,z0,x1,z1]; on: lit and moving; G: the colours
NITE.floor=(c,a,on,G)=>{ const w=a[2]-a[0],d=a[3]-a[1],n=max(2,round(w/.75)),k=max(2,round(d/.75)),tw=w/n,td=d/k;
  c.build(m=>{ m.box((a[0]+a[2])/2,0,(a[1]+a[3])/2,w/2+.05,.014,d/2+.05,fc(0x18181b,'GLOSS',{a:.3}),0,63);
    for(let i=0;i<n;i++) for(let j=0;j<k;j++){ const x=a[0]+tw*(i+.5),z=a[1]+td*(j+.5),C=G[(i*3+j*5+i*j)%G.length]; m.box(x,.014,z,tw/2-.03,.004,td/2-.03,on?{c:C,m:MAT.GLOW,p:5}:fc(0x2c2a30,'GLOSS',{a:.7}),0,16); } });
  if(!on) return;
  const P=[]; for(let i=0;i<n;i++) for(let j=0;j<k;j++) P.push([a[0]+tw*(i+.5),a[1]+td*(j+.5),i,j]); const yaw=c.o.yaw,cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2;
  c.animate(t=>{ const ph=floor(t*2.1); for(const [x,z,i,j] of P){ if(P.length>18&&(i+j+ph)%2) continue; const C=G[(i*3+j*5+ph)%G.length],[X,Y,Z]=c.wp(x,z,.03),f=fxMesh(FXM.disc,4,C[0],C[1],C[2],.5); if(f) M4.trs(f.m,X,Y,Z,yaw,0,0,tw*.62,1,td*.62); }
    for(let q=0;q<2;q++){ const u=t*(.7+q*.23)+q*2,x=cx+cos(u)*w*.32,z=cz+sin(u*1.3)*d*.32,C=G[(q+floor(t*.5))%G.length],[X,Y,Z]=c.wp(x,z,c.H-.25); addLight(X,Y,Z,4.2,C[0]*2.6,C[1]*2.6,C[2]*2.6); } }); };
// a mirror ball over the floor
NITE.ball=(c,x,z)=>{ const H=c.H; c.build(m=>{ m.tube([x,H-.4,z],[x,H,z],.008,3,FM.dgrey); m.blob(x,H-.58,z,.18,.18,.18,FM.mirror,3,.05,1); }); };

// ---------------------------------------------------------------- the Velvet Crab: a nightclub in a shop unit
NITE.clubLook=c=>NITE.sp(c,[
  {velvet:0x6a1f2e,door:0x4a1520,wall:0x2a1a20,loo:0x8a2f3a,floor:{c:0x1a1517,m:'FLOOR',p:16,a:.4},wash:[1,.32,.5],glow:[1,.22,.5],neon:[1,.3,.55],tiles:[[1,.18,.45],[.45,.25,1],[1,.6,.2],[.2,.75,1]],bar:FM.dark,top:FM.granite,seat:0x6a1f2e},
  {velvet:0x3f2352,door:0x2a1838,wall:0x1d1826,loo:0x3a5a6a,floor:{c:0x141418,m:'FLOOR',p:16,a:.45},wash:[.55,.35,1],glow:[.5,.3,1],neon:[.4,.9,1],tiles:[[.55,.3,1],[.2,.9,.9],[1,.25,.6],[.3,.4,1]],bar:FM.black,top:FM.chrome,seat:0x3f2352},
  {velvet:0x1f4a4a,door:0x163636,wall:0x1a2224,loo:0x2a2a2e,floor:{c:0x171a1a,m:'FLOOR',p:16,a:.45},wash:[.3,.75,1],glow:[.2,.9,.8],neon:[1,.45,.3],tiles:[[.2,.9,.8],[1,.4,.25],[.3,.5,1],[1,.85,.3]],bar:FM.walnut,top:FM.brass,seat:0x1f4a4a}],1);
NITE.clubBar=c=>VL.menu(c.name||'Velvet Crab','The bar. Shout. Point. Hope.',[VL.food('Crab claw',8,10,'Rum, lime and something pink. The pink is a secret, even from the barman.',{spice:30,d:'The house cocktail: +10 health, and you sprint faster for a while'}),
  VL.food('Bottle of Cinder lager',5,6,'Cold, brown bottle, and a slice of lime somebody insisted on.'),VL.food('Lava lamp',4,3,'A shot that is orange at the bottom and on fire at the top. You blow it out first. Mostly.',{d:'A shot. +3 health, and a story'}),
  VL.food('Pint of tap water',1,5,'Tastes of the pipes. The pipes taste of the mountain.'),VL.food('Bowl of salted nuts',2,4,'Salted to keep you thirsty. It works.')]);
NITE.cloakMenu=c=>VL.menu('Cloakroom','Coats, bags and umbrellas. Two dollars a hook.',[VL.buy('Check your coat',2,'A pink ticket with a number on it',()=>pick(['Ticket ninety-one. Your coat is now in a better place than you are.','Ticket forty. The attendant hangs your coat next to a stranger’s. They seem to get on.'],R)),
  VL.buy('Pay the cover',5,'A crab stamped on the back of your hand',()=>'A pink crab on the back of your hand. It will be there till Tuesday.'),VL.info('Lost property','A single shoe, three umbrellas and a ventriloquist’s dummy. Ask at the hatch.')]);
// (deck: where you can only talk to him across the decks, a look at them as well)
NITE.djMenu=(c,deck)=>VL.menu('The DJ','He has headphones on one ear. You get the other.',()=>[VL.buy('Request something to dance to',3,'He nods',()=>'He nods, writes it on his hand, and plays the same record he was going to play anyway.'),
  VL.buy('Request the slow one',3,'For the end of the night',()=>'He looks at you for a long time, then puts it on his list for four in the morning.'),VL.buy('Request anything but the shipping forecast',3,'He makes no promises',()=>'He laughs. Then he stops laughing. Then he puts on the shipping forecast.'),
  ...(deck?[VL.info('The decks',pick(deck,R))]:[])]);

VEN.club={name:'Club',door:'the club',ex:.7,hours:VL.open(21,4),busy:VL.busy.night,build(c){
  const {x0,x1,z0,z1,W,D}=c,open=c.isOpen,h=c.hour,prep=!open&&h>=18,dawn=!open&&h>=4&&h<8,day=!open&&!prep&&!dawn,lit=open||prep,S=NITE.clubLook(c),Y=NITE.SAY.club;
  const d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2,dw=d0?d0.w:1.2;
  // the bar goes down a side wall without windows; the loos (and, when wide, the office) behind its far end; the decks in an alcove at the back of the other side
  const ok=['left','right'].filter(s=>!c.ext[s]),bs=ok.length===2?NITE.sp(c,['left','right'],3):ok[0]||NITE.sp(c,['left','right'],3),e=bs==='left'?1:-1,xw=bs==='left'?x0:x1,os=VL.opp[bs],xo=e>0?x1:x0;
  const X=(a,b)=>e>0?[x0+a,x0+b]:[x1-b,x1-a];
  const fe=clamp(D*.19,2.2,2.6),bb=clamp(D*.17,2.05,2.4),zf=z1-fe,zb=z0+bb,MD=zf-zb;
  const lw=W<4.4?1.65:3.0,ow=W-lw>=5.0?min(2.4,W-lw-2.6):0,aw=W-lw-ow,grid=sp=>[max(1,round(W/sp)),max(1,round(MD/sp))];
  const ML=lit?{kind:'spot',col:S.wash,k:open?.85:.7,n:grid(2.4)}:{kind:'tube',col:'cool',k:dawn?1.15:1.35,n:grid(3.2)};
  const main=c.room(x0,zb,x1,zf,{name:'club',floor:S.floor,wall:S.wall,ceil:0x17151a,light:ML});
  const [ax0,ax1]=X(lw+ow,W),alc=c.room(ax0,z0,ax1,zb,{name:'club',floor:S.floor,wall:S.wall,ceil:0x17151a,light:lit?{kind:'spot',col:S.glow,k:.7,n:[1,1]}:{...ML,n:[1,1]}}); c.open(alc,main,{pass:0});
  // the loos and the office along the back
  const [l0,l1]=X(0,lw),nl=lw>=3?2:1,loos=[];
  for(let i=0;i<nl;i++){ const a=l0+i*(l1-l0)/nl,b=a+(l1-l0)/nl,nm=nl>1?((i===0)===(e>0)?'ladies':'gents'):'toilet',id=c.room(a,z0,b,zb,{name:nm,floor:'tile',wall:S.loo,light:{kind:'bulb',col:'soft',k:1.0,n:[1,1]}});
    c.link(id,main,{door:S.door,w:.8,at:(a+b)/2}); loos.push([id,nm,(a+b)/2]); NITE.over(c,main,'back',(a+b)/2,nl>1?nm.toUpperCase():'TOILET',{col:S.velvet,glow:lit?S.neon:null}); }
  let office=null; if(ow){ const [o0,o1]=X(lw,lw+ow),at=e>0?o0+.55:o1-.55; office=c.room(o0,z0,o1,zb,{name:'office',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.1,n:[1,1]}}); c.link(office,main,{door:S.door,w:.8,at}); NITE.over(c,main,'back',at,'PRIVATE',{col:0x2b2b2d}); }
  // the way in: the street door, the bouncer, the cloakroom hatch to one side, and a padded door through to the club
  // (a hatch as narrow as 1.5 m still takes a rail of coats and someone behind it: any unit over 4.4 m with that much wall beside the door gets one)
  const sL=lx-dw/2-.3-x0,sR=x1-(lx+dw/2+.3),sM=max(sL,sR),cw=clamp(min(W*.3,sM-.45),1.5,2.1),ck=W>=4.4&&sM>=cw+.45?(sL>=sR?'left':'right'):null,EO={name:'entrance',floor:'carpet',wall:S.wall,ceil:0x17151a,light:{kind:'spot',col:'warm',k:lit?.95:1.2,n:[max(1,round(W/2.6)),1]}};
  let ent,cloak=null,xl=0; if(ck){ xl=ck==='left'?x0+cw:x1-cw; cloak=c.room(ck==='left'?x0:xl,zf,ck==='left'?xl:x1,z1,{name:'cloakroom',floor:'plank',wall:S.wall,ceil:0x17151a,light:{kind:'bulb',col:'warm',k:1.0,n:[1,1]}}); ent=c.room(ck==='left'?xl:x0,zf,ck==='left'?x1:xl,z1,EO);
    NITE.panes(c,cloak,ent,{line:'x',at:xl,from:zf,to:z1,door:zf+.55,side:ck==='left'?-1:1,sill:1.05,open:true,head:true,sc:S.door,lintel:S.wall}); }
  else ent=c.room(x0,zf,x1,z1,EO);
  const E=c.R(ent),xd=clamp(lx,E.x0+.75,E.x1-.75); c.link(ent,main,{at:xd,w:1.1,door:S.door}); NITE.over(c,ent,'back',xd,'VELVET CRAB',{px:.03,col:S.velvet,glow:lit?S.neon:null,ink:0xe8b4b8});
  // the shop window is curtained off
  c.build(m=>{ for(const [p,q] of [[x0+.05,lx-dw/2-.12],[lx+dw/2+.12,x1-.05]]) if(q-p>.3){ m.tube([p,c.H-.12,z1-.1],[q,c.H-.12,z1-.1],.015,4,FM.brass); const n=max(2,round((q-p)/.16)); for(let i=0;i<n;i++) m.box(p+(q-p)*(i+.5)/n,.04,z1-.1+(i%2?.025:-.025),(q-p)/n/2+.01,c.H-.17,.03,fc(S.velvet,'CARPET'),0,63); } });
  NITE.drape(c,[main,alc,ent],S.velvet,['front']);
  // the bouncer has the first claim on the floor inside the door
  // (where there is no cloakroom, the cover is paid to him)
  const dm=open&&!ck?VL.menu('The door',()=>pick(Y.bouncer,R),[VL.buy('Pay the cover',5,'A crab stamped on the back of your hand',()=>'He stamps a pink crab on the back of your hand without looking at it, or at you. It will be there till Tuesday.'),
    VL.info('Your coat','“There’s a rack. Hang it yourself. Nobody steals coats in here. Nobody would want them.”')]):null;
  let bouncer=null; if(open||prep){ const sides=ck==='right'?[-1,1]:[1,-1],BO={role:'Bouncer',look:PEDLOOK.nite_bouncer,lines:Y.bouncer,menu:dm,verb:'Talk to'}; find: for(const s of sides) for(const dz of [1.0,.8,1.25,.6,1.5]){ const x=s>0?min(lx+dw/2+.68,E.x1-.36):max(lx-dw/2-.68,E.x0+.36),z=z1-dz; if(s*(x-lx)<dw/2+.3||!c.canStand(x,z)) continue;
      bouncer=c.npc({...BO,x,z,yaw:-s*PI/2,pose:open?'stand':'lean'}); break find; }
    if(!bouncer){ const p=VL.spot(c,ent); if(p) bouncer=c.npc({...BO,x:p[0],z:p[1],yaw:0}); } }
  // the dance floor goes before the decks; the bar runs from near the entrance back towards it (in a narrow unit it stops where the floor begins)
  const wide=W>=5.2,dB=wide?.62:.55,off=wide?.42+.95+dB/2:.85+dB/2,zd0=max(zb+.05,z0+2.35);
  let zd1=min(zf-1.4,zd0+clamp(MD*.42,1.8,3.6)); const near=abs(xd-xw)<off+dB/2+.75+.8,zA=zf-(near?1.05:.35);
  let L=wide?clamp(min(MD*.55,zA-zb-1.25),1.6,4.4):min(4.2,zA-zd1-.3); if(!wide&&L<1.6){ L=1.6; zd1=zA-L-.3; }
  const zB=zA-L,bar=L>=1.5?c.tryPut('bar',xw+e*off,(zA+zB)/2,e*PI/2,{w:L,d:dB,col:S.bar,top:S.top,taps:L>3?4:3,tapx:L/2-.9}):null,stools=[];
  let back=null,crab=null;
  if(bar){ const tb=VL.tOf(c,main,bs,xw,(zA+zB)/2);
    if(wide) back=VL.wall(c,'backbar',main,bs,{w:min(L-.3,3.4),col:S.bar,keep:false},[tb,tb+.05,tb-.05])||VL.wall(c,'counter',main,bs,{w:min(L-.3,3.2),d:.42,h:.92,col:S.bar,top:S.top,keep:false},[tb,tb+.05,tb-.05]);
    if(!back) for(const y of [1.25,1.15]){ back=c.hang('nite_shelf',main,bs,tb,y,{w:min(1.6,L-.4),glow:S.neon}); if(back) break; }
    crab=NITE.first([(zA+zB)/2,zB+.65,zA-.65],z=>c.hang('nite_crab',main,bs,VL.tOf(c,main,bs,xw,z),min(c.H-.7,2.3),{glow:S.neon}));
    if(!day&&!dawn) for(let x=-L/2+.4;x<=L/2-.3;x+=.62){ const [sx,sz]=c.at(bar,x,dB/2+.32); const st=c.tryPut('barstool',sx,sz,bar.yaw+PI,{into:bar,col:S.seat}); if(st) stools.push(st); }
    if(lit){ const [gx,gz]=c.at(bar,0,dB/2+.006); c.build(m=>m.box(gx,.03,gz,L/2-.06,.025,.004,{c:S.neon,m:MAT.GLOW,p:26},bar.yaw,1)); }
    if(day||dawn){ const P=[]; for(let x=-L/2+.35;x<=L/2-.3;x+=.62) P.push(c.at(bar,x,0)); c.build(m=>{ for(const [sx,sz] of P){ m.cyl(sx,1.1,sz,.19,.19,.06,10,fc(S.seat)); m.tube([sx,1.16,sz],[sx,1.84,sz],.025,5,FM.chrome); m.cyl(sx,1.84,sz,.2,.18,.03,10,FM.chrome); } }); }
    VL.on(c,bar,open?'Order a drink':'Look at the bar',open?{menu:NITE.clubBar(c),d:.5}:{d:.5,act(){ UI.say('',pick(day||dawn?['The stools are up on the bar, legs in the air, like dead beetles.','The bar smells of lemon and last night.']:['Not open yet. The glasses are still warm from the machine.','Somebody is cutting limes as if they owe them money.'],R),3400); }}); }
  if(!crab) crab=NITE.first([.5,.3,.7],t=>c.hang('nite_crab',main,'front',t,min(c.H-.7,2.2),{glow:S.neon}));
  if(crab) VL.lookAt(c,crab,'Look at the neon crab',Y.crab,{d:1.1,r:1.3}); else NITE.first([.5,.3,.7],t=>c.hang('nite_crab',alc,'back',t,min(c.H-.75,1.95),{glow:S.neon})); // over the DJ it is just a sign
  // the decks in their alcove, the DJ behind them, a speaker each side when there is room
  const A=c.R(alc); let booth=null,deckIn=false; for(const w of [clamp(aw-1.45,1.1,1.8),clamp(aw-.5,1.2,1.8),1.2,1.0]){ booth=c.tryPut('nite_decks',(A.x0+A.x1)/2,z0+.95+.375,0,{w,glow:S.glow,off:day||dawn}); if(booth) break; }
  if(booth){ const aW=A.x1-A.x0; for(const s of [-1,1]) if(!c.tryPut('speaker',booth.x+s*(booth.o.w/2+.33),z0+.3,0,{h:1.5})){ // no floor for it: up on a bracket instead, in the back corner or, where a window or a painted door has the back wall, on the side wall over the end of the decks
        const u=min(.5,.3/aW),sd=s<0?'left':'right'; NITE.first([['back',s<0?u:1-u],['back',s<0?u+.08:.92-u],[sd,.55],[sd,.4],[sd,.7],[sd,.85],[sd,.25]],([w,t])=>c.hang('nite_wspk',alc,w,t,min(c.H-.75,2.05),{})); }
    // (where the decks leave no floor in front of them or beside them, you talk to the DJ across them and what there is to see of the decks comes with him:
    // a look at the decks of their own would always be nearer than he is, and he would never come up)
    deckIn=lit&&A.z1-(booth.z+(booth.o.d??booth.F.d??.75)/2)<.6&&(A.x1-A.x0)-booth.o.w<1.2;
    if(!deckIn) VL.lookAt(c,booth,'Look at the decks',day||dawn?Y.decksOff:Y.decks,{d:.4}); }
  // the dance floor: glass tiles lit from below, the mirror ball over it (the floor held clear while the rest goes down)
  const bx=bar&&zB<zd1?xw+e*(off+dB/2+.9):xw+e*.3,dx0=e>0?bx:x0+.3,dx1=e>0?x1-.3:bx;
  const DF=zd1-zd0>=1.5&&dx1-dx0>=1.4?[dx0,zd0,dx1,zd1]:null,hold=DF?NITE.hold(c,(DF[0]+DF[2])/2,(DF[1]+DF[3])/2,(DF[2]-DF[0])/2,(DF[3]-DF[1])/2):null;
  if(DF){ NITE.floor(c,DF,lit,S.tiles); NITE.ball(c,(DF[0]+DF[2])/2,(DF[1]+DF[3])/2); }
  // booths down the other wall, from the entrance back to the dance floor; the one by the door roped off for the important
  const booths=[]; let vip=null;
  // (each booth slides along the wall till it clears the windows and the painted doors, then the next starts a booth further on)
  // (and where the wall left between a window and a painted door is too short for a booth of four, a booth for two)
  if(W>=4.4){ const ze=(DF?DF[3]:zb)+.25; for(const [bw,tw,zs] of [[1.5,1.1,zf-1.0],[1.2,.8,zf-.7]]){ if(booths.length) break;
    for(let z=zs;z-bw/2>=ze;){ const b=c.fit('bench',main,os,VL.tOf(c,main,os,xo,z),{w:bw,back:true,col:S.seat,keep:false}); if(!b){ z-=.25; continue; }
      const [tx,tz]=c.at(b,0,.21+.06+.32),t=c.tryPut('table',tx,tz,b.yaw,{w:tw,d:.55,col:S.bar}); if(!t){ c.drop(b); z-=.25; continue; } const set={table:t,chairs:[b]};
      if(W>=5.8&&!day) for(const s of [-1,1]){ const [sx,sz]=c.at(t,s*.3,.275+.32); const st=c.tryPut('stool',sx,sz,b.yaw+PI,{col:S.seat,h:.5}); if(st) set.chairs.push(st); } booths.push(set); z-=bw+.25; } }
    // the rope runs across the first booth from one end and stops short of the other, where its people get in and out (the door end, unless the doorway wants that floor)
    if(booths.length&&W>=6.2&&lit){ const b=booths[0].chairs[0],s=c.at(b,1,0)[1]>b.z?1:-1; vip=NITE.first([[.35,1.62],[.45,1.7],[.3,1.55],[-.35,1.62],[-.45,1.7],[-.3,1.55]],([u,v])=>{ const [rx,rz]=c.at(b,s*u,v); return c.tryPut('rope',rx,rz,b.yaw,{w:1.0}); });
      if(vip) NITE.sign(c,main,os,VL.tOf(c,main,os,xo,b.z),min(c.H-.45,1.95),'VIP',{px:.04,col:S.velvet,glow:S.neon}); } }
  if(day) for(const s of booths){ const [x,z]=c.at(s.table,.75,0); c.tryPut('nite_stack',x,z,s.table.yaw,{col:S.seat}); }
  // a tall table or two to stand a drink on, between the bar and the booths
  const poseurs=[],pa=xw+e*(off+dB/2+.75),pb=xo-e*(booths.length?1.45:.4); if(W>=5.6&&abs(pb-pa)>=1.9) for(const z of [zf-1.5,zf-3.1]){ if(DF&&z<DF[3]+.7) break; const t=c.tryPut('nite_poseur',(pa+pb)/2,z,0,{top:S.bar}); if(t) poseurs.push(t); }
  // the entrance: posters on the wall, somewhere for coats, the lost property
  const pst=NITE.first([.25,.75,.5,.15,.85],t=>c.hang('nite_posters',ent,'back',t,1.05,{w:min(1.4,E.x1-E.x0-2.0)}))||NITE.first(['left','right'],s=>c.hang('nite_posters',ent,s,.5,1.05,{w:.9}));
  if(pst) VL.lookAt(c,pst,'Read the posters',Y.posters,{d:.55});
  if(cloak!==null){ const C=c.R(cloak); NITE.first([[ck,.45],['back',.35],[ck,.6]],([s,t])=>c.fit('rack',cloak,s,t,{w:min(1.5,C.z1-C.z0-.75),keep:false}));
    const bx2=ck==='left'?C.x0+.35:C.x1-.35,lp=c.tryPut('crate',bx2,C.z1-.45,0,{s:.55,col:0x6b4630}); if(lp) VL.lookAt(c,lp,'Look in the lost property box',Y.lost,{d:.45}); }
  else NITE.first([['left',.5],['right',.5],['left',.2],['right',.2],['back',.1],['back',.9]],([s,t])=>c.fit('coatrack',ent,s,t,{keep:false}));
  // the office: a desk facing the door, the safe, the little screen of the cameras
  if(office!==null){ const dk=NITE.first([['back',.62],['back',.4]],([s,t])=>c.fit('desk',office,s,t,{w:1.2,d:.6,pc:0,keep:false})); if(dk){ const [cx,cz]=c.at(dk,0,.72); c.tryPut('officechair',cx,cz,dk.yaw+PI,{into:dk}); }
    const sd=e>0?'right':'left',sf=VL.wall(c,'safe',office,[sd,'back'],{w:.6,d:.55,h:.9,keep:false},[.3,.5,.7]),tv=c.hang('tvwall',office,sd,.72,1.45,{w:.6,tint:[.6,.7,.65],s:3});
    if(tv) VL.lookAt(c,tv,'Watch the cameras',Y.cctv,{d:.6}); if(sf) VL.lookAt(c,sf,'Try the safe',['The safe is locked. The safe is always locked. The manager wears the key on a string round his neck, like a pope.','You give the dial a spin. It clicks politely and stays shut.'],{d:.45}); }
  for(const [id] of loos) NITE.wc(c,id,Y.wc);
  if(DF){ c.drop(hold); VL.look(c,(DF[0]+DF[2])/2,DF[3]-.45,open?'Dance':'Look at the dance floor',open?Y.dance:Y.danceOff,{r:1.3}); }
  // ---- people (two dozen at most)
  const room=()=>c.npcs.length<24;
  // (the attendant stands between the hatch and the rail; in a cloakroom of a metre and a half there is a hand's width to spare)
  const cs=cloak!==null&&lit?(C=>NITE.first([0,.2,-.2,.4].flatMap(dz=>[.62,.58,.54,.5,.66].map(dx=>[xl+(ck==='left'?-dx:dx),(zf+1.05+C.z1)/2+dz])),([x,z])=>z<C.z1-.32&&c.canStand(x,z)?[x,z]:null))(c.R(cloak)):null;
  if(cs){ const [x,z]=cs; c.npc({x,z,yaw:ck==='left'?PI/2:-PI/2,role:'Cloakroom attendant',look:PEDLOOK.nite_barstaff,menu:open?NITE.cloakMenu(c):null,lines:open?null:Y.cloak.slice(0,3),verb:'Talk to'}); }
  if(bar&&(lit||dawn)){ const n=open&&c.busy>.55&&L>3?2:1; for(let i=0;i<n;i++) VL.behind(c,bar,{dx:n>1?(i?-.8:.8):0,role:'Bartender',look:PEDLOOK.nite_barstaff,pose:open?'stand':'work',menu:open&&i===0?NITE.clubBar(c):null,lines:open?(i?Y.bar:null):dawn?Y.dawn:Y.prep,verb:'Order from'}); }
  if(booth&&lit) VL.behind(c,booth,{role:'DJ',label:'Talk to the DJ',look:PEDLOOK.nite_dj,poseFn:NITE.nod,menu:open?NITE.djMenu(c,deckIn?Y.decks:null):deckIn?VL.menu('The DJ',()=>pick(Y.check,R),()=>[VL.info('The decks',pick(Y.decks,R))]):null,lines:open||deckIn?null:Y.check,verb:'Talk to'});
  if(open){
    if(DF){ const n=min(9,VL.count(c,max(1,floor((DF[2]-DF[0])*(DF[3]-DF[1])/1.2)))); let k=0; for(let i=0;i<40&&k<n&&room();i++){ const x=c.rr(DF[0]+.35,DF[2]-.35),z=c.rr(DF[1]+.35,DF[3]-.35); if(!c.canStand(x,z,.32)) continue;
        c.npc({x,z,yaw:c.rr(-PI,PI),role:'Dancer',look:PEDLOOK.nite_out,lines:Y.dancer,poseFn:NITE.DANCE[k%3]}); k++; } }
    for(const st of stools) if(room()&&c.rng()<.55*c.busy+.1) NITE.sitAs(c,st,0,{role:'Drinker',look:PEDLOOK.nite_out,lines:Y.crowd},NITE.sip);
    booths.forEach((s,bi)=>{ const v=vip&&bi===0; for(const ch of s.chairs) for(let j=0;j<ch.seats.length;j++){ if(!room()||c.rng()>(v?.8:.5)*c.busy+.08) continue; NITE.sitAs(c,ch,j,{role:v?'VIP':'Clubber',look:PEDLOOK.nite_out,lines:v?Y.vip:Y.crowd},NITE.sip); } });
    for(const t of poseurs){ if(!room()||c.rng()>c.busy) continue; const s=c.chance(.5)?1:-1,[x,z]=c.at(t,s*.62,0); if(c.canStand(x,z)) c.npc({x,z,yaw:s>0?-PI/2:PI/2,role:'Clubber',look:PEDLOOK.nite_out,lines:Y.crowd,poseFn:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); NITE.sip(P,q); }}); }
    if(c.busy>.6&&loos.length&&room()){ const lq=loos[0][2],x=lq+e*.95,z=zb+1.05; if(c.canStand(x,z)) c.npc({x,z,yaw:PI,role:'Clubber',label:'Talk to the woman in the queue',look:()=>makeLook({top:pick([0x6a1f2e,0x4a2a5a,0xa8404a],R),bot:0x1c1c1e,shoe:0x111111,wear:['skirt','hairL']}),lines:Y.queue,pose:'lean'}); } }
  else if(day){ // the morning after: the cleaner, the manager counting the float, the drinks coming in
    if(DF){ const x=(DF[0]+DF[2])/2+c.rr(-.4,.4),z=(DF[1]+DF[3])/2,yw=c.rr(-PI,PI); NITE.mopper(c,x,z,yw,{lines:Y.cleaner}); c.tryPut('nite_bucket',x-cos(yw)*.75,z+sin(yw)*.75,yw,{}); }
    const bt=booths[booths.length-1]||null; if(bt){ const t=bt.table,hh=t.o.h||.76; c.build(m=>{ m.box(t.x,hh,t.z,.16,.07,.11,fc(0x3a6a4a),t.yaw,63); for(let i=0;i<4;i++) m.box(t.x+.22+i*.02,hh,t.z+.06-i*.03,.07,.01+i*.006,.035,fc(0x7a9a6a),t.yaw+.2*i,63); });
      NITE.sitAs(c,bt.chairs[0],0,{role:'Manager',look:PEDLOOK.nite_manager,lines:Y.manager},NITE.count); }
    else if(bar){ const [x,z]=c.at(bar,0,dB/2+.5); if(c.canStand(x,z)) c.npc({x,z,yaw:bar.yaw+PI,role:'Manager',look:PEDLOOK.nite_manager,lines:Y.manager,pose:'work'}); }
    if(h>=9&&h<13&&bar){ for(let i=0;i<3;i++){ const [x,z]=c.at(bar,-L/2+.5+i*.85,dB/2+1.25); c.tryPut('crate',x,z,c.rr(-.2,.2),{s:.6,col:0x3a5a3a}); } const [x,z]=c.at(bar,L/2-.2,dB/2+1.2); if(c.canStand(x,z)) c.npc({x,z,yaw:bar.yaw+PI/2,role:'Delivery driver',look:PEDLOOK.nite_drayman,lines:Y.drayman}); } }
  else if(dawn&&h<6&&booths.length) NITE.sitAs(c,booths[0].chairs[0],0,{role:'Straggler',look:PEDLOOK.nite_out,lines:Y.straggler},NITE.slump);
  VL.seats(c,[...stools,...booths]);
} };

// ======================================================================================================
// FUMAROLE FM — the island's radio station: four floors and a transmitter, run by Dov Perrault
// ======================================================================================================
Object.assign(PEDLOOK,{
  nite_dov:()=>makeLook({skin:0xc99a78,hair:0xb9b4aa,top:0x3a2f2a,bot:0x2e3440,shoe:0x3a2418,acc:0x5a3a24,wear:['trouser','jacket','sleeve','hairS'],s:1.03}),
  nite_recep:()=>makeLook({top:pick([0xd96a3a,0x2f6f73,0xe9e2d4,0x6a1f2e],R),bot:pick([0x2b2b2d,0x3a3f4a],R),shoe:0x1b1817,wear:[R()<.5?'skirt':'trouser','sleeve',pick(['bun','hairL','hairS'],R)]}),
  nite_porter:()=>makeLook({top:0x2f3d55,bot:0x2b3136,shoe:0x15130f,acc:0x2f3d55,wear:['trouser','jacket','sleeve','cap']}),
  nite_radio:()=>makeLook({top:pick([0x2b2b2d,0xd9a62e,0x3a5a4a,0xe9e2d4,0x6a3a5a,0x1f2a3a,0xc2452a],R),bot:pick([0x2e3440,0x1f1f22,0x5a4a3a],R),shoe:pick([0xe9e2d4,0x1b1817,0x8a2f22],R),acc:0x2b2b2d,wear:['trouser',pick(['hairS','hairL','bun','beanie','cap'],R),...(R()<.5?['sleeve']:[])]}),
  nite_eng:()=>makeLook({top:pick([0x5a6a5a,0x4a4f5a,0x7a5a3a],R),bot:0x3a3f46,shoe:0x2a2018,acc:pick([0x3a3f46,0x4a4136,0x2e3440],R),wear:['trouser','sleeve','jacket',R()<.5?'hairS':'beanie']}),
  nite_journo:()=>makeLook({top:pick([0xe9e2d4,0xbfd3dc,0xd9c3a0,0x9aa8b4,0xf2efe6],R),bot:pick([0x2b3136,0x3a3f4a,0x5a4a3a],R),shoe:0x1b1817,acc:pick([0x2f3d55,0x5a3a24,0x2b2b2d],R),wear:[R()<.6?'trouser':'skirt','sleeve',pick(['hairS','hairL','bun'],R),...(R()<.35?['jacket']:[])]}),
});
NITE.air=h=>h>=6&&h<20?'day':h>=20||h<2?'dov':'tape';      // who is on air: the day shows, Dov's late show, or the night reels
NITE.SAY.radio={
  recep:['Fumarole FM. If it’s about the volume, the answer is no, and the answer is also louder.','Dov’s in his office. He’s always in his office, unless he’s on air, or on a roof.','Sign the visitors’ book. Nobody reads it. It’s the principle.','You can watch the studio through the glass. Don’t tap it. Presenters are like fish.','The gold discs are real. The records aren’t ours, but the discs are real.','Mugs are six dollars. They say 88.8 on them, so you’ll always know where you are on the dial.','We had a complaint from the mountain once. Well, from the observatory. Same thing.'],
  porter:['Night desk. If you’re here for the late show, sit down and don’t touch the coffee.','Dov’s on air till two. Then it’s the reels, and me, and the building creaking.','I don’t answer the phone after midnight. It’s always the same man, and he wants the shipping forecast.','There’s a light on the top floor that never goes off. That’s the transmitter. It’s fine. It’s probably fine.'],
  presenter:['Quiet, please. I’m back on in forty seconds. Thirty-nine.','Traffic on the Long Span is backed up to the toll booth. Somebody tell the toll booth.','I’ve done the morning show for nine years. I wake up at four, even on holiday. Especially on holiday.','Today’s phone-in is “the worst thing you’ve found on the beach”. We’ve had a lot of calls about one particular boot.','Don’t lean on the desk. Every button does something, and a third of them do something you can’t undo.','I play the requests. I don’t judge the requests. I judge them a bit.'],
  engineer:['Levels are fine. Levels are always fine until they aren’t.','I can hear a buzz. You can’t hear it. I can hear it.','Studio One’s got a microphone that pops on every P. We call it Peter.','When the jamming starts, that needle goes into the red and stays there, and so do I.','No coffee near the desk. Coffee near the desk is how we lost the old desk.','Everything you hear on 88.8 comes through this board. Most of it on purpose.'],
  nightEng:['Shh. The reels are on. If I talk, the reels hear it.','Two till six it’s tape. Old shows, the shipping forecast, and a man reading poems about ferries.','If anything goes quiet, I wake up. That’s the job. Quiet is the emergency.'],
  waiting:['I’m on at eleven. I’m the man who grew the big marrow.','They said wait here. I’ve been waiting here since the marrow was smaller.','I’ve never been on the radio. Do I talk normally, or do I talk like the radio?','My wife’s listening. My wife has never listened to anything I’ve said, so this is a big day.'],
  complaint:['I’m here about the volume. 88.8 comes through my fillings.','“Louder than the mountain”, they say. The mountain doesn’t keep me up at night.','I’ve written eleven letters. Today I deliver the twelfth by hand.'],
  late:['I rang in so many times they said I might as well come down.','I can’t sleep, so I listen to Dov. Dov can’t sleep either. We get on.','He read out my dedication last week. It was for my ex-wife. She rang in too.'],
  tea:['There’s a rota for the washing-up. The rota is also in the sink.','Help yourself to a biscuit. Not the ginger ones. The ginger ones are Dov’s, and he counts them.','Everything in this building runs on that kettle and that transmitter. Mostly the kettle.','Milk’s in the fridge. The milk with a name on it is not your milk. All the milk has a name on it.'],
  librarian:['Forty thousand records, and every one of them in order. “Order” is a strong word. In an order.','Put it back in the right sleeve. People who don’t put things back in the right sleeve end up in the archive.','We still play vinyl at night. Dov says the crackle keeps the listeners company.','Somebody filed the sea shanties under “S” for “sea”. I found them under “S” for “sorrow”.','You can borrow anything but the jazz. The jazz doesn’t leave the room.','Duplicates are three dollars. We need the shelf more than we need two copies of the yodelling album.'],
  digger:['I’m pulling records for tonight. Dov wants “songs about lighthouses”. There are more than you’d think.','If it’s got a scratch on track two, it’s been played on air. Everything’s got a scratch on track two.','Don’t mind me. I’m just alphabetising my feelings.'],
  host2:['Welcome back to “The Fishing Hour”. We’ve had a lot of calls about the eel.','We’re recording. Well, we’re always recording. Sit down if you’re going to breathe.','My guests today have caught, between them, nine hundred fish and one bicycle.'],
  guest2:['The trick with mackerel is to want it less than it wants you.','I’ve fished off the Long Span forty years. The bridge was there first, before you ask.','Never trust a gull that looks pleased with itself.','The eel was this long. Well. It was this long when it got away.'],
  green:['Is the water free? It’s free? Then I’ll have two.','I’m on after the eel man. Nobody wants to follow the eel man.','They give you a badge that says GUEST. I’m keeping it.','I’ve been practising my laugh. My radio laugh. Ha. Ha. Too much?'],
  listen:['Shh — headphones. I’m checking a record for skips. It skips. It’s a favourite.','Some of these haven’t been played since the station was a fishing shed.','You can always tell a sea shanty. Everybody in it is shouting and nobody is happy.'],
  journo:['The ferry’s late again. That isn’t news, that’s weather.','Nothing’s happened since nine. I’ve written it up anyway.','Vane’s office says “no comment”. I’ve got eleven different no comments now. I could do a compilation.','We’re the only news on the island not owned by the man we report on.','Police scanner’s quiet. When it’s quiet, it’s Slagside.','Copy deadline’s ten to. It’s always ten to.','I phoned the council. The council phoned me back to ask who I was. That’s the story.'],
  editor:['Lead with the bridge. We always lead with the bridge.','If it bleeds, it leads. If it floats, it’s the ferry.','Get me a second source. A cousin doesn’t count. Two cousins, maybe.','Stand the story up or stand it down. Don’t lean it against a wall.','I’ve edited the news here for twenty years. It used to be shorter.','We broke the Solfatara story. Then the Solfatara broke the speed limit. Good week.'],
  reader:['News on the hour, every hour, whether there’s news or not.','Quiet — I’m reading in five. Four. Three.','I’ve read the word “Vane” on air six thousand times. I still say it like a weather vane, out of spite.','The trick is to sound calm about the end of the world and excited about the bin collection.'],
  nightDesk:['Night desk. Fires, fog and the ferry. Sometimes all three.','If the scanner says “goat” again I’m going down there myself.','Nothing happens on this island after two. Except everything.'],
  txEng:['Five kilowatts. Doesn’t sound like a lot until you lean on it.','The valves are older than me. They’re better looked after than me.','We’ve got repeaters on three high places. Gulls nest on two of them.','Hear that hum? That’s the island listening.','If the lights dim on Millrow, that’s us. We say good evening.','When Vane jams us I can see it on the meter before I hear it. It looks like a man shouting into a bucket.'],
  archivist:['Every broadcast since 1961, on tape. Some of it is even labelled.','Don’t play the box marked 1974. Nobody plays the box marked 1974.','Tape lasts fifty years if you’re kind to it. I’m kind to it. Nobody’s kind to me.','If you hear yourself on an old tape, you were young and you were wrong.'],
  tinker:['I’m rewinding a coil by hand. Four hundred turns. Don’t make me lose count. Three hundred and— oh.','Spare valves in the cabinet. Spare everything in the cabinet. Spare cabinet in the cabinet.','Solder smells like hot pennies. Hot pennies smell like work.'],
  cleaner:['I do the studios at night. You have to do them at night. In the day they’re full of people being clever.','Mind the cables. Dov says they’re all live. Dov says that about everything.','I’ve heard every show from the doorway. I could do the weather myself.'],
  // things
  glass:{day:['Through the glass, the presenter mouths along to a song, eyes shut, both hands on the faders.','The presenter holds up a sheet of card to the control room. It says MORE COFFEE.','The presenter waves at you without looking up, the way the bus driver does.'],
    dov:['Dov is hunched at the microphone, talking low, one hand flat on the desk as if it might float off.','Dov sees you through the glass, points at the ON AIR light, then at you, then at the door.','Dov laughs at something he said himself. You can’t hear it. You can tell it was about Vane.'],
    tape:['The studio is dark. In the control room a reel turns by itself, playing the night to nobody.','A small red lamp glows on the empty desk: the microphone is off, and the island is listening to an old show.']},
  discs:['GOLD: “Louder Than The Mountain”, the station jingle, 1987. It sold four hundred copies, all on the island.','A silver disc for “Shanties of the Bay, Volume Four”. Dov says it should have been gold. Dov says a lot of things.','A framed licence, 1961, and under it a framed letter revoking the licence, 1962. Both are hung with pride.'],
  oldmic:['The first microphone of Fumarole FM, 1961: brass, bulbous, and dented where somebody threw it at a councillor.','A card reads PLEASE DO NOT SPEAK INTO THE MICROPHONE. Someone has added underneath: IT CAN STILL HEAR YOU.'],
  vit:['The first transmitter valve, the size of a marrow, on a velvet cushion. It still glows. Nobody has worked out how. A card: 1961–1979. RETIRED, NOT DEAD.','A ship’s bell off the trawler the station started on. Dov rings it at New Year, and whenever Vane is fined.','The letter that took away the licence, 1962. Somebody has circled the spelling mistakes in red.'],
  cbox:['You write TOO LOUD on a card and post it. From inside the box, faintly, comes the sound of a radio.','The box is nearly full. The card on top is in green ink: WHY IS THE WEATHER ALWAYS SAD.','You post a complaint. Upstairs a kettle goes on. It is the only reply anybody has ever had.'],
  demo:['I’ve brought a demo tape. It’s me, a ukulele and the sea. Mostly the sea.','They say Dov listens to every tape that comes in. They say it the way people say the dentist is gentle.','I come every Thursday. The receptionist knows my name. She says it like a weather warning.'],
  reel:{day:['A reel-to-reel machine as big as a fridge, threaded and waiting. A label on it: THE NIGHT. DO NOT ERASE.','Spare reels in a stack, each one labelled in capitals: SHIPPING FORECAST (OLD), POEMS ABOUT FERRIES, DOV SNORING (DO NOT AIR).'],
    tape:['The reels turn by themselves, slow and steady, playing the night out to the island. The tape hisses like the sea.','Half a reel to go. When it runs out, somebody has to be awake to change it. You look at the engineer. The engineer does not look awake.']},
  notices:['COMMUNITY NOTICES: lost dog (answers to Kevin), found dog (does not answer to Kevin), and a choir that needs basses.','A flyer for the Saltmarket fish auction: EVERY TUESDAY. DO NOT BID WITH YOUR HAND IF YOU ARE WAVING AT SOMEBODY.','RAFFLE: first prize, a weekend in the lighthouse. Second prize, two weekends in the lighthouse.'],
  desk1:['A desk of faders, each one labelled in biro: MIC 1, MIC 2, PHONES, JINGLES, DO NOT.','The fader marked DO NOT has been pushed up and then taped down again.'],
  board:['The studio clock runs a second fast. Everyone here is one second early for everything.'],
  carts:['Three decks of tape carts, labelled: JINGLES, ADVERTS, APOLOGIES.','One cart is marked APOLOGY (LONG) and another APOLOGY (VERY LONG). Both are worn grey.'],
  rack:['A rack of humming boxes. One of them is labelled “?”, and nobody will touch it.','Patch bays, meters and a row of little lights that blink in an order nobody has ever worked out.'],
  records:['Rows and rows of sleeves: shanties, jazz, a whole shelf of brass bands, and one bay marked SOUNDS OF THE ISLAND (GULLS).','You pull out a record at random: “Songs to Dredge By”. It has been played a great deal.','A note on the shelf: IF YOU DROP IT, YOU BOUGHT IT.'],
  index:['A card index, drawer after drawer, in three different handwritings and one furious one.','Card: “Lighthouse Blues — see also: Ferry Blues, Bridge Blues, Fog (Instrumental).”'],
  turntable:['You put the headphones on. Crackle, a hiss like the sea, and then a brass band playing as if they were very far away and very sure of themselves.','A shanty about a whale who was owed money. You listen to all nine verses.','A jazz trio recorded in the back of a fishing boat. You can hear the boat.'],
  wire:['The wire printer chatters: FERRY DELAYED. FOG. PASSENGERS ADVISED TO REMAIN CALM AND ON BOARD.','The wire: SOLFATARA SIGHTED ON LONG SPAN AT 140 MPH. POLICE ADVISE: DON’T.','The wire: SALTMARKET FISH PRICES. HERRING UP. EELS, SEE ATTACHED.','The wire: VANE HOLDINGS ANNOUNCES TOWER EXTENSION. NO FURTHER DETAILS. NO FURTHER QUESTIONS.'],
  scanner:['The scanner crackles: “...unit four, a goat on the ring road, repeat, a goat...”','The scanner: “...anyone near the docks, there’s a man singing at the harbourmaster again...”','The scanner hisses, then very clearly says: “Who’s listening to this?” Then nothing.'],
  running:['The running order on the whiteboard: BRIDGE. FERRY. WEATHER. FISH. And, in red: VANE??','Someone has rubbed out SPORT and written MORE FERRY.'],
  clocks:['Three clocks: CINDER BAY, SALTMARKET and THE MOUNTAIN. They all say the same time, but the mountain one is bigger.'],
  tx:['Behind the little window the valves glow orange, like a row of tiny furnaces. The cabinet hums in B flat.','A brass plate: 5 KW. DO NOT OPEN WHILE LIVE. DO NOT OPEN WHILE DEAD EITHER.','The needle on the big meter twitches every time someone on Millrow switches on a kettle.'],
  txJam:['The needle jumps into the red and stays there. Somewhere up on the mountain, Vane is shouting into a bucket.'],
  hum:['You stand still and listen. The whole floor is humming, and under the hum, very faintly, you can hear Dov.'],
  logbook:['The logbook, in pencil: 02:14 GULL ON AERIAL. 02:20 GULL ON AERIAL AGAIN. 02:31 WON.','The logbook: JAMMING 21:00–21:40. RODE IT OUT. TELL DOV. DON’T TELL DOV HOW.'],
  archive:['Shelves of tape boxes, every one dated: the first broadcast, the great fog of ’79, the night the ferry sank (it didn’t).','A box labelled “DOV — DO NOT AIR (EVER)”. It is the most worn box on the shelf.'],
  bench:['A soldering iron, a coil of wire, and a valve the size of a pint glass, wrapped in a tea towel like a baby.'],
};
NITE.recepMenu=c=>VL.menu('Fumarole FM','Reception. Merchandise. Complaints, in writing, in the box.',VL.goods([['88.8 mug',6,'Holds tea, and a frequency',()=>'You buy a mug. 88.8, LOUDER THAN THE MOUNTAIN.'],['Fumarole FM T-shirt',15,'Black, with a small volcano',()=>'The T-shirt is a size too large. All the T-shirts are a size too large.'],['Car sticker',2,'LOUDER THAN THE MOUNTAIN',()=>'You buy a sticker. It is very nearly straight.']]));
NITE.recordMenu=c=>VL.menu('The record library','Duplicates for sale. Three dollars. No haggling, no jazz.',VL.goods([['Shanties of the Bay, Volume Four',3,'Nine verses each',()=>'Nine verses, all of them shouting.'],['Songs to Dredge By',3,'Well played',()=>'It has a scratch on track two. Everything here does.'],['The yodelling album',3,'Still sealed',()=>'The librarian looks relieved.'],['88.8 Christmas Special',5,'Unopened, 1987',()=>'“Louder Than The Mountain”, with sleigh bells.']]));
NITE.dovMenu=(c,where)=>{ const base=shopMenu('radio'); return ()=>{ const m=base(),D=STORY.done,live=where==='studio',lines=[];
    m.sub=live?'He covers the microphone with one hand. “We’re on. Whisper.”':where==='desk-late'?'Dov lifts his head off the blotter. “I’m not asleep. I’m listening.”':!D.tow?'“Mags says you’re new. New is fine. New is cheap.”':D.race?'“Live from a lighthouse. They’ll never top it, and they’ll never give us the licence.”':D.air?'“Saltmarket can hear me now. Saltmarket is furious.”':m.sub;
    if(!m.items.length) m.items.push(VL.info(D.race?'Nothing on tonight':!D.tow?'Come back when Mags vouches for you':'Nothing yet',D.race?'You’ve done enough. Listen, for once.':!D.tow?'Dov doesn’t give work to strangers. He gives it to Mags’s strangers.':'Dov is waiting on Vane to do something stupid.'));
    m.items.push(VL.buy('Dedicate a record',5,'Read out after the weather',()=>pick(['Dov takes the money and writes it on the back of his hand. “After the weather.” He doesn’t say which weather.','“This one goes out to you. You know who you are. Stop it.” Dov winks.','Dov reads your dedication back to you in his radio voice. It sounds much more important.'],R)));
    return m; }; };
NITE.SAY.radio.photos=['A photo of Dov, much younger, on a fishing boat with a transmitter lashed to the mast.','Dov shaking hands with a mayor. The mayor looks as if he is being robbed.','A framed front page: PIRATE STATION “NOT A PIRATE”, SAYS PIRATE.'];
NITE.SAY.radio.green2=['There’s fruit. Nobody eats the fruit. The fruit is for show, like the guests.','A sign on the kettle: GUESTS FIRST. Under it, in another hand: NO.'];
// a desk and its chair, both checked (into: the chair may stand in the desk's own clear zone)
NITE.desk=(c,x,z,yaw,o={})=>{ const d=c.tryPut(o.kind||'desk',x,z,yaw,{w:1.2,d:.7,pc:1,...o}); if(!d) return null; const dd=d.o.d??d.F.d??.7,[cx,cz]=c.at(d,0,dd/2+.42),ch=o.chair===false?null:c.tryPut(o.chair||'officechair',cx,cz,yaw+PI,{into:d}); return {desk:d,chair:ch}; };
// the floor plan every storey shares: a wide front room across the street side, a row of rooms behind it at the back, the stairs in the back right corner opening onto the front room
NITE.radRow=(c,front,cuts,rooms)=>{ const k=c.core,zr=c.snapZ(k.z1+1.25),xs=[c.x0,...cuts.map(x=>c.snapX(x)),k.x0],F=c.room(c.x0,zr,c.x1,c.z1,front),S=c.room(k.x0,c.z0,c.x1,zr,{name:'landing',floor:front.floor,wall:front.wall,light:{kind:'bulb',col:'warm',k:.9,n:[1,1]}});
  c.open(S,F); const B=rooms.map((o,i)=>c.room(xs[i],c.z0,xs[i+1],zr,o)); return {F,S,B,xs,zr}; };
// a seated person who just works there (pose kept, lines their own)
NITE.seat=(c,ch,o)=>ch?c.sit(ch,0,o):null;
NITE.radio0=c=>{ const {x0,x1,z0,z1}=c,h=c.hour,Y=NITE.SAY.radio,air=NITE.air(h),live=air!=='tape',late=h>=22||h<6;
  const P=NITE.radRow(c,{name:'reception',floor:'terrazzo',wall:'plaster',light:{kind:'pendant',col:'warm',k:late?.8:1.1,n:[4,2]}},[x0+2.25,x0+7.25,c.core.x0-2.5],[
      {name:'control room',floor:'greycarpet',wall:'slate',light:{kind:'spot',col:'neutral',k:.8,n:[1,2]}},
      {name:'Studio 1',floor:'bluecarpet',wall:'navy',light:{kind:'spot',col:'warm',k:live?.9:.45,n:[2,2]}},
      {name:'office',floor:'carpet',wall:'cream',light:{kind:'pendant',col:'warm',k:1.0,n:[1,1]}},
      {name:'kitchen',floor:'lino',wall:'butter',light:{kind:'tube',col:'neutral',k:1.1,n:[1,1]}}]);
  const {F:rec,xs,zr}=P,[ctl,s1,off,kit]=P.B,[,xa,xb,xc,xk]=xs;
  c.link(ctl,rec,{at:x0+.75,door:true}); c.link(off,rec,{at:xb+.6,door:true}); c.link(kit,rec,{at:xk-.65,door:true});
  NITE.panes(c,ctl,s1,{line:'x',at:xa,from:z0,to:zr,side:-1,sill:.95,clear:true});                            // the control room looks into the studio...
  NITE.panes(c,s1,rec,{line:'z',at:zr,from:xa,to:xb,door:xb-.62,side:-1,sill:.95,leaf:-1,clear:true});          // ...and so does reception: the goldfish bowl
  c.put('nite_onair',xb-.62,zr+.1,0,{y:2.3,live});
  NITE.drape(c,[s1,ctl],0x23262e);
  // ---- Studio 1: the presenter's desk faces the glass, a guest chair across it, monitors behind
  const S1=c.R(s1),cx=(S1.x0+S1.x1)/2,dk=c.tryPut('console',cx,S1.z0+2.15,PI,{w:2.0}); let pc=null,gc=[];
  if(dk){ const [px,pz]=c.at(dk,0,.82); pc=c.tryPut('officechair',px,pz,0,{into:dk,col:0x1c1c1e});
    for(const s of [-.55,.55]){ const [gx,gz]=c.at(dk,s,-.86); const g=c.tryPut('chair',gx,gz,PI,{col:0x2b2d33}); if(g) gc.push(g); }
    const A=gc.map(g=>c.at(dk,g===gc[0]?-.55:.55,-.32)); c.build(m=>{ for(const [ax,az] of A){ m.tube([ax,.88,az],[ax,1.22,az],.012,4,FM.dgrey); m.cyl(ax,1.22,az,.035,.035,.11,8,FM.black); } });
    VL.look(c,...c.at(dk,0,-1.35),'Look at the desk',Y.desk1,{r:1.0}); }
  for(const s of [-1,1]) c.tryPut('speaker',cx+s*1.55,S1.z0+.32,0,{h:1.2});
  c.hang('clock',s1,'right',.62,1.95,{}); c.hang('nite_onair',s1,'right',.62,2.42,{live}); for(const t of [.25,.85]) c.hang('board',s1,'right',t,.95,{kind:'foam',w:.9,h:1.1});
  // ---- the control room: a desk along the glass, the engineer facing the studio, a rack of carts
  const C=c.R(ctl),ce=c.tryPut('console',xa-.66,min(C.z1-1.0-.8,(C.z0+C.z1)/2+.8),-PI/2,{w:1.6,mic:false}); let ec=null;
  if(ce){ const [ex,ez]=c.at(ce,0,.82); ec=c.tryPut('officechair',ex,ez,PI/2,{into:ce,col:0x1c1c1e}); }
  const rk=NITE.first([.55,.5,.62,.45],t=>c.fit('nite_rack',ctl,'left',t,{w:.8,h:1.9}))||NITE.first([.2,.8],t=>c.fit('nite_rack',ctl,'back',t,{w:.6,h:1.9}));
  if(rk) VL.lookAt(c,rk,'Look at the tape carts',Y.carts,{d:.5});
  const rl=NITE.first([['back',.5],['back',.3],['back',.7],['front',.25],['front',.2],['front',.3],['left',.15],['left',.85]],([s,t])=>c.fit('nite_reel',ctl,s,t,{keep:false})); if(rl) VL.lookAt(c,rl,'Look at the tape machine',air==='tape'?Y.reel.tape:Y.reel.day,{d:.45});
  // ---- Dov's office: the desk faces the door, two chairs for the people he shouts at, a sofa for the nights
  const O=c.R(off),od=NITE.desk(c,(O.x0+O.x1)/2+.15,O.z0+1.8,PI,{w:1.4});
  if(od){ for(const s of [-.4,.4]){ const [vx,vz]=c.at(od.desk,s,-.9); c.tryPut('chair',vx,vz,PI,{col:0x6b4630}); } }
  NITE.first([.2,.35],t=>c.fit('filing',off,'left',t,{})); NITE.first([.42,.3],t=>c.fit('filing',off,'left',t,{}));
  NITE.first([.2,.3,.85,.75],t=>c.fit('bookcase',off,'right',t,{w:1.0,goods:'records'}));
  const ph=c.hang('picture',off,'left',.66,1.45,{w:.6,h:.45})||c.hang('picture',off,'right',.25,1.5,{w:.6,h:.45}); c.hang('board',off,'right',.5,1.45,{kind:'cork',w:1.0,h:.7});
  if(ph) VL.lookAt(c,ph,'Look at the photos',Y.photos,{d:.6});
  // ---- the kitchen
  const kc=NITE.first([.5,.45,.55],t=>c.fit('kitchen',kit,'back',t,{w:2.0,sink:true,upper:false}))||NITE.first([.3,.4],t=>c.fit('kitchen',kit,'right',t,{w:2.2,sink:true})); NITE.first([.55,.62,.48],t=>c.fit('fridge',kit,'right',t,{}));
  const K=c.R(kit),kt=c.tryPut('table',K.x0+.65,(K.z0+K.z1)/2+.25,0,{w:.8,d:.8}); const kch=[]; if(kt) for(const s of [-1,1]){ const [qx,qz]=c.at(kt,0,s*.62); const q=c.tryPut('chair',qx,qz,s>0?PI:0,{into:kt}); if(q) kch.push(q); }
  if(kc) VL.on(c,kc,'Make a cup of tea',{d:.5,act(){ const g=VL.freeHeal(12); UI.say('',g?pick(['You make a cup of tea in a mug that says WORLD’S OKAYEST DJ. It helps.','Tea, strong, in a mug that says 88.8. You feel better.'],R):pick(['You make another tea. The kettle looks at you as if you have a problem.','The milk with your name on it is not your milk. You have it black.'],R),3600); }});
  // ---- reception: the desk and the sign, the sofa facing the studio, gold discs and the old microphone
  const rd=c.tryPut('reception',xc,zr+1.5,0,{w:2.4,col:0x6b4630,top:0x2b2b2d,band:0xd9762e});
  c.hang('nite_logo',rec,'back',VL.tOf(c,rec,'back',xc,zr),1.38,{w:2.0});
  const wx=(xa+xb)/2-.2,sofa=c.tryPut('sofa',wx,zr+2.95,PI,{n:3,col:0xd9762e}),ct=c.tryPut('coffeetable',wx,zr+1.95,0,{into:sofa});
  const arm=[]; for(const s of [-1,1]){ const a=c.tryPut('armchair',wx+s*1.85,zr+2.3,PI+s*.55,{col:0x6a1f2e}); if(a) arm.push(a); }
  c.put('rug',wx,zr+2.4,0,{w:3.6,d:2.2,col:0x2f3d55});
  VL.look(c,(xa+xb)/2-.9,zr+.65,'Watch the studio',Y.glass[air],{r:1.1});
  const discs=[]; for(const z of [zr+2.25,zr+2.85]){ const q=c.hang('nite_disc',rec,'left',VL.tOf(c,rec,'left',x0,z),1.35,{col:discs.length%3===1?0xc9ccd0:0xd9b24a}); if(q) discs.push(q); }
  if(discs.length) VL.lookAt(c,discs[min(1,discs.length-1)],'Look at the gold discs',Y.discs,{d:.75});
  const pl=c.tryPut('nite_mic',x0+1.35,zr+3.9,PI/2,{}); if(pl) VL.lookAt(c,pl,'Look at the old microphone',Y.oldmic,{d:.45});
  const nb=c.hang('noticeboard',rec,'left',VL.tOf(c,rec,'left',x0,zr+5.2),1.25,{});
  const jb=c.fit('jukebox',rec,'right',VL.tOf(c,rec,'right',x1,zr+2.6),{keep:false}); if(jb) VL.on(c,jb,'Play the jukebox',{d:.45,menu:VL.menu('The jukebox','Every jingle the station has ever had. One dollar a go.',[VL.buy('Play “Louder Than The Mountain”',1,'1987',()=>'A choir, a brass band and a volcano sound effect. LOUDER THAN THE MOUNTAIN. 88.8.'),VL.buy('Play the shipping forecast theme',1,'Strings, mostly',()=>'Strings swell. Somewhere a trawler feels better.'),VL.buy('Play the one they banned',1,'1974',()=>'It lasts nine seconds. You understand why.')])}); if(nb) VL.lookAt(c,nb,'Read the notices',Y.notices,{d:.6});
  const mer=c.fit('shelf',rec,'right',VL.tOf(c,rec,'right',x1,zr+5.2),{w:1.2,d:.4,h:1.6,goods:'folded',col:0x2b2b2d});
  if(mer) VL.on(c,mer,'Look at the merchandise',{d:.45,menu:NITE.recepMenu(c)});
  for(const [x,z] of [[x1-.45,z1-.45],[x0+.45,z1-.45],[xa-.45,zr+.45]]) c.tryPut('bigplant',x,z,0,{});
  // the front of the room: mats at the doors, a bench under the window between them, the history case by the old microphone,
  // the complaints box by the desk, a water cooler for the people kept waiting
  for(const d of c.doors) c.put('rug',d.lx,z1-.5,0,{w:min(1.5,(d.w||1.2)+.3),d:.85,col:0x3a3532});
  const bx0=c.doors.length>1?(c.doors[0].lx+c.doors[1].lx)/2:(x0+x1)/2,bn=NITE.first([0,-.6,.6],dx=>c.tryPut('bench',bx0+dx,z1-.32,PI,{w:1.8,col:0x2b2b2d}));
  const vt=NITE.first([[x0+1.6,zr+5.6],[x0+1.6,zr+5.25],[x0+1.0,zr+5.6]],([x,z])=>c.tryPut('nite_vit',x,z,PI/2,{})); if(vt) VL.lookAt(c,vt,'Look in the display case',Y.vit,{d:.5});
  const cb=rd?NITE.first([[-1.55,.8],[1.65,.8],[-1.55,1.3]],([dx,dz])=>c.tryPut('nite_cbox',...c.at(rd,dx,dz),0,{})):null; if(cb) VL.lookAt(c,cb,'Post a complaint',Y.cbox,{d:.4});
  if(bn) NITE.first([1.45,-1.45,1.75],dx=>c.tryPut('watercooler',bn.x+dx,z1-.3,PI,{}));
  // ---- people
  if(rd){ if(h>=8&&h<18) VL.behind(c,rd,{role:'Receptionist',look:PEDLOOK.nite_recep,menu:NITE.recepMenu(c),verb:'Talk to'}); else VL.behind(c,rd,{role:'Night porter',look:PEDLOOK.nite_porter,lines:Y.porter}); }
  if(sofa){ if(h>=9&&h<17&&c.chance(.75)) c.sit(sofa,0,{role:'Guest',label:'Talk to the man with the marrow',look:()=>makeLook({top:0x5a6a3a,bot:0x4a4136,shoe:0x3a2a1f,acc:0x3a3f46,wear:['trouser','sleeve','cap']}),lines:Y.waiting});
    if((h>=20||h<2)&&c.chance(.7)) c.sit(sofa,2,{role:'Listener',look:PEDLOOK.nite_radio,lines:Y.late}); }
  if(bn&&h>=11&&h<18&&c.chance(.6)) c.sit(bn,c.ri(0,1),{role:'Visitor',label:'Talk to the woman with the demo tape',look:()=>makeLook({top:0xd96a3a,bot:0x2b2b2d,shoe:0x8a2f22,wear:['skirt','sleeve','hairL']}),lines:Y.demo});
  if(rd&&h>=10&&h<16&&c.chance(.5)){ const [vx,vz]=c.at(rd,.6,.95); if(c.canStand(vx,vz)) c.npc({x:vx,z:vz,yaw:PI,role:'Visitor',label:'Talk to the man with the letter',look:()=>makeLook({top:0x8a7a63,bot:0x2e3440,shoe:0x1b1817,acc:0x4a4136,wear:['trouser','jacket','sleeve','hairS']}),lines:Y.complaint}); }
  if(pc){ if(air==='day') NITE.seat(c,pc,{role:'Presenter',look:PEDLOOK.nite_radio,lines:Y.presenter}); else if(air==='dov') NITE.seat(c,pc,{role:'Dov Perrault',label:'Talk to Dov',look:PEDLOOK.nite_dov,menu:NITE.dovMenu(c,'studio')}); }
  if(gc.length&&air==='day'&&h>=10&&h<17&&c.chance(.6)) NITE.seat(c,gc[0],{role:'Guest',look:PEDLOOK.nite_radio,lines:Y.green});
  if(ec) NITE.seat(c,ec,air==='tape'?{role:'Engineer',look:PEDLOOK.nite_eng,lines:Y.nightEng,pose:'lie',dy:0,poseFn:(P,q)=>{ poseSit(P); NITE.slump(P,q); }}:{role:'Engineer',look:PEDLOOK.nite_eng,lines:Y.engineer});
  if(od&&od.chair&&air!=='dov') NITE.seat(c,od.chair,air==='tape'?{role:'Dov Perrault',label:'Talk to Dov',look:PEDLOOK.nite_dov,menu:NITE.dovMenu(c,'desk-late'),pose:'lie',dy:0,poseFn:(P,q)=>{ poseSit(P); NITE.slump(P,q); }}:{role:'Dov Perrault',label:'Talk to Dov',look:PEDLOOK.nite_dov,menu:NITE.dovMenu(c,'desk')});
  if(kc&&h>=7&&h<21&&c.chance(.7)){ const [tx,tz]=VL.front(c,kc,.5); if(c.canStand(tx,tz)) c.npc({x:tx,z:tz,yaw:kc.yaw+PI,role:'Producer',look:PEDLOOK.nite_radio,lines:Y.tea,pose:'work'}); }
  else if(kch.length&&(h>=21||h<2)) NITE.seat(c,kch[0],{role:'Producer',look:PEDLOOK.nite_radio,lines:Y.tea});
  VL.seats(c,[sofa,...arm,...kch,bn].filter(Boolean));
  c.way(); };
NITE.radio1=c=>{ const {x0,x1,z0,z1}=c,h=c.hour,Y=NITE.SAY.radio,day=h>=9&&h<18,eve=h>=18||h<2,night=h>=2&&h<9;
  const P=NITE.radRow(c,{name:'record library',floor:'oak',wall:'ochre',light:{kind:'pendant',col:'warm',k:1.05,n:[4,2]}},[x0+4.75,c.core.x0-2.5],[
      {name:'Studio 2',floor:'greencarpet',wall:'slate',light:{kind:'spot',col:'warm',k:.85,n:[2,2]}},
      {name:'green room',floor:'carpet',wall:'sage',light:{kind:'pendant',col:'warm',k:1.0,n:[2,1]}},
      {name:'listening room',floor:'greycarpet',wall:'cream',light:{kind:'bulb',col:'warm',k:.95,n:[1,1]}}]);
  const {F:lib,xs,zr}=P,[s2,grn,lst]=P.B,[,xa,xb,xk]=xs;
  NITE.panes(c,s2,lib,{line:'z',at:zr,from:x0,to:xa,door:xa-.62,side:-1,sill:.95,leaf:-1,clear:true}); c.put('nite_onair',xa-.62,zr+.1,0,{y:2.3,live:day&&h>=10&&h<17});
  c.link(grn,lib,{at:(xa+xb)/2,door:true}); c.link(lst,lib,{at:xb+.62,door:true}); NITE.drape(c,[s2,lst],0x23262e);
  // the stacks: double-sided rows of records standing out from the piers between the front windows
  const rows=[],bx=c.bayX?c.bayX():[]; for(const x of [-5,-2.5,0,2.5].map(v=>c.snapX(v))){ if(x<x0+1.2||x>xk-.8) continue; const r=c.tryPut('shelf',x,(zr+3.25+z1-.95)/2,PI/2,{w:z1-.95-(zr+3.25),d:.56,double:true,goods:'records',h:1.75,col:0x5a3f2c}); if(r) rows.push(r); }
  if(rows.length){ VL.on(c,rows[rows.length-1],'Browse the duplicates',{d:.4,menu:NITE.recordMenu(c)}); if(rows.length>1) VL.lookAt(c,rows[0],'Look at the records',Y.records,{d:.4}); }
  const sort=c.tryPut('table',(x0+xk)/2-1.6,zr+1.55,0,{w:1.8,d:.8,col:0x8a6646}); if(sort){ c.build(m=>{ for(let i=0;i<5;i++){ const [px,pz]=c.at(sort,-.7+i*.34,(i%2)*.1-.05),n=2+(i*7)%5; for(let j=0;j<n;j++) m.box(px,.76+j*.012,pz,.155,.006,.155,fc([0x2b2b2d,0xc2452a,0xe9e2d4,0x2f6f73,0xd9a62e][(i+j)%5]),j*.15,63); } }); VL.lookAt(c,sort,'Look through the returns',['Records waiting to go back on the shelves. On top, “Songs to Dredge By”, with a note: AGAIN?','A pile of returns, each one with a slip of paper: WHO PLAYED THIS AT 3AM. WHY.'],{d:.45}); }
  const ci=NITE.first([.62,.66,.58],t=>c.fit('filing',lib,'back',t,{})); if(ci) VL.lookAt(c,ci,'Look in the card index',Y.index,{d:.45});
  const L=c.R(lib),ld=NITE.desk(c,xk-.75,zr+2.6,-PI/2,{w:1.3,col:0x6b4630});
  c.tryPut('trolley',xk-.55,z1-1.2,PI/2,{});
  for(const z of [zr+2.3,zr+4.9]) c.hang('picture',lib,'left',VL.tOf(c,lib,'left',x0,z),1.35,{w:.6,h:.6}); c.hang('clock',lib,'right',VL.tOf(c,lib,'right',x1,zr+2.6),1.9,{});
  // Studio 2: the round table and its microphones
  const S2=c.R(s2),rt=c.tryPut('roundtable',(S2.x0+S2.x1)/2,(S2.z0+S2.z1)/2-.3,0,{r:.6}),rch=[];
  if(rt){ for(let i=0;i<4;i++){ const a=i/4*TAU+PI/4,q=c.tryPut('chair',rt.x+sin(a)*.95,rt.z+cos(a)*.95,a+PI,{col:0x2b2d33}); if(q) rch.push(q); }
    c.build(m=>{ for(let i=0;i<4;i++){ const a=i/4*TAU+PI/4,x=rt.x+sin(a)*.38,z=rt.z+cos(a)*.38; m.tube([x,.75,z],[x,1.08,z],.01,4,FM.dgrey); m.cyl(x,1.08,z,.03,.03,.1,8,FM.black); } }); }
  for(const s of [-1,1]) c.tryPut('speaker',(S2.x0+S2.x1)/2+s*1.6,S2.z0+.32,0,{h:1.2}); c.hang('board',s2,'right',.4,1.0,{kind:'foam',w:1.2,h:1.1});
  // the green room: somewhere soft to be nervous in
  const G=c.R(grn),gs=NITE.first([.5,.4],t=>c.fit('sofa',grn,'back',t,{n:3,col:0x41594a})),gt=gs?c.tryPut('coffeetable',...c.at(gs,0,.95),gs.yaw,{into:gs}):null,ga=c.tryPut('armchair',G.x1-.75,G.z1-1.25,PI*1.25,{col:0x7a3a34});
  const gk=NITE.first([.75,.7],t=>c.fit('counter',grn,'left',t,{w:1.2,d:.5,h:.92})); if(gk){ c.build(m=>{ const [x,z]=c.at(gk,-.3,0); m.cyl(x,.92,z,.08,.07,.22,10,FM.chrome); m.box(x+.06,1.0,z,.05,.03,.02,FM.black,0,63); const [fx,fz]=c.at(gk,.25,0); m.cyl(fx,.92,fz,.16,.13,.06,12,FM.porcelain); for(let i=0;i<5;i++) m.blob(fx+cos(i*1.3)*.07,.99,fz+sin(i*1.3)*.07,.04,.04,.04,fc([0xd9a62e,0xc2452a,0x8ab04a][i%3]),2,0,0); });
    VL.on(c,gk,'Help yourself to tea',{d:.45,act(){ const g=VL.freeHeal(10); UI.say('',g?'You make a cup of tea and take a biscuit from the plate marked GUESTS. It helps.':pick(Y.green2,R),3600); }}); }
  c.hang('tvwall',grn,'right',.5,1.4,{w:1.0,tint:[.9,.6,.4]});
  // the listening room: two carrels, a turntable and headphones on each
  const ls=[]; for(const t of [.3,.7]){ const q=c.fit('desk',lst,'left',t,{w:1.0,d:.6,pc:0}); if(q){ ls.push(q); const [cx2,cz2]=c.at(q,0,.72); const ch=c.tryPut('chair',cx2,cz2,q.yaw+PI,{into:q}); q.ch=ch; } }
  if(ls.length){ c.build(m=>{ for(const q of ls){ const [x,z]=c.at(q,-.1,-.05); m.box(x,.76,z,.2,.08,.17,FM.dgrey,q.yaw,63); m.cyl(x-.03,.84,z,.14,.14,.008,16,FM.black); m.cyl(x-.03,.848,z,.04,.04,.002,10,fc(0xc2452a)); const [hx,hz]=c.at(q,.3,.05); m.blob(hx,.8,hz,.08,.04,.08,FM.black,2,0,0); } }); VL.lookAt(c,ls[0],'Listen to a record',Y.turntable,{d:.3}); }
  // people
  if(ld&&ld.chair&&day) NITE.seat(c,ld.chair,{role:'Librarian',look:PEDLOOK.nite_journo,lines:Y.librarian});
  let digs=day?c.ri(1,2):eve?1:0; for(const r of rows){ if(digs<=0) break; const s=c.chance(.5)?1:-1,[dx,dz]=c.at(r,c.rr(-1,1),s*.85); if(!c.canStand(dx,dz)) continue; c.npc({x:dx,z:dz,yaw:r.yaw+(s>0?PI:0),role:eve?'Night producer':'Producer',look:PEDLOOK.nite_radio,lines:Y.digger,pose:'work'}); digs--; }
  if(rch.length>=3&&h>=10&&h<17){ NITE.seat(c,rch[0],{role:'Presenter',look:PEDLOOK.nite_radio,lines:Y.host2}); NITE.seat(c,rch[1],{role:'Guest',look:PEDLOOK.nite_eng,lines:Y.guest2}); if(c.chance(.7)) NITE.seat(c,rch[2],{role:'Guest',look:PEDLOOK.nite_eng,lines:Y.guest2}); }
  if(gs&&(day||h>=18&&h<22)&&c.chance(.8)) c.sit(gs,c.ri(0,2),{role:'Guest',look:PEDLOOK.nite_radio,lines:Y.green});
  if(ls[0]&&ls[0].ch&&!night&&c.chance(.7)) NITE.seat(c,ls[0].ch,{role:'Producer',look:PEDLOOK.nite_radio,lines:Y.listen});
  if(night){ const p=VL.spot(c,lib,[x0+.6,zr+.6,xk-.6,zr+2.6]); if(p) NITE.mopper(c,p[0],p[1],c.rr(-PI,PI),{lines:Y.cleaner}); }
  VL.seats(c,[gs,ga,...ls.map(q=>q.ch)].filter(Boolean));
  c.way(); };
NITE.radio2=c=>{ const {x0,x1,z0,z1}=c,h=c.hour,Y=NITE.SAY.radio,day=h>=7&&h<19,hourly=h>=6&&h<24;
  const P=NITE.radRow(c,{name:'newsroom',floor:'greycarpet',wall:'white',light:{kind:'tube',col:'neutral',k:day?1.2:.95,n:[4,2]}},[x0+2.25,x0+4.75,c.core.x0-2.5],[
      {name:'news booth',floor:'bluecarpet',wall:'navy',light:{kind:'spot',col:'warm',k:.85,n:[1,1]}},
      {name:'editor’s office',floor:'greycarpet',wall:'sky',light:{kind:'pendant',col:'warm',k:1.0,n:[1,1]}},
      {name:'meeting room',floor:'greycarpet',wall:'white',light:{kind:'panel',col:'neutral',k:1.0,n:[2,1]}},
      {name:'wire room',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.0,n:[1,1]}}]);
  const {F:nr,xs,zr}=P,[bo,ed,mt,wr]=P.B,[,xa,xb,xc,xk]=xs;
  NITE.panes(c,bo,nr,{line:'z',at:zr,from:x0,to:xa,door:xa-.55,side:-1,sill:.95,leaf:-1,clear:true}); c.put('nite_onair',xa-.55,zr+.1,0,{y:2.3,live:hourly});
  NITE.panes(c,ed,nr,{line:'z',at:zr,from:xa,to:xb,door:xb-.6,side:-1,sill:.95,leaf:-1,clear:true});
  c.link(mt,nr,{at:(xb+xc)/2,door:true}); c.link(wr,nr,{at:xc+.62,door:true}); NITE.drape(c,[bo],0x23262e);
  // the booth: a small desk, a microphone, a newsreader facing the room
  const Bo=c.R(bo),bd=c.tryPut('console',(Bo.x0+Bo.x1)/2,Bo.z0+1.9,PI,{w:1.4}); let bc=null; if(bd){ const [px,pz]=c.at(bd,0,.82); bc=c.tryPut('officechair',px,pz,0,{into:bd}); }
  // the editor's glass box
  const E=c.R(ed),edd=NITE.desk(c,(E.x0+E.x1)/2,E.z0+1.7,PI,{w:1.3}); NITE.first([.25,.75],t=>c.fit('filing',ed,'left',t,{})); c.hang('board',ed,'right',.45,1.1,{kind:'cork',w:1.2,h:.8});
  // the meeting room: a long table and the running order on the wall
  const M=c.R(mt),mtab=c.tryPut('longtable',(M.x0+M.x1)/2,(M.z0+M.z1)/2+.15,0,{w:min(2.6,M.x1-M.x0-1.6),d:.9}),mch=[];
  if(mtab){ const n=max(2,floor((mtab.o.w||2.2)/.7)); for(let i=0;i<n;i++) for(const s of [-1,1]){ const [qx,qz]=c.at(mtab,-(mtab.o.w||2.2)/2+.35+i*((mtab.o.w||2.2)-.7)/max(1,n-1),s*.82); const q=c.tryPut('chair',qx,qz,s>0?PI:0,{into:mtab}); if(q) mch.push(q); } }
  const ro=c.hang('board',mt,'right',.5,1.0,{w:1.6,h:1.0})||c.hang('board',mt,'left',.5,1.0,{w:1.6,h:1.0}); if(ro) VL.lookAt(c,ro,'Read the running order',Y.running,{d:.8});
  // the wire room: the printer chattering, the scanner on a desk
  const wp=NITE.first([.5,.35,.65],t=>c.fit('nite_wire',wr,'right',t,{})); if(wp) VL.lookAt(c,wp,'Read the wire',Y.wire,{d:.45});
  const W2=c.R(wr),sd=NITE.first([.3,.65],t=>c.fit('desk',wr,'left',t,{w:1.1,d:.6,pc:0})); if(sd){ const [qx,qz]=c.at(sd,0,.72); sd.ch=c.tryPut('chair',qx,qz,sd.yaw+PI,{into:sd}); c.build(m=>{ const [x,z]=c.at(sd,.1,-.05); m.box(x,.76,z,.17,.1,.11,FM.dgrey,sd.yaw,63); const [fx,fz]=c.at(sd,.1,.065); m.box(fx,.79,fz,.12,.035,.003,{c:[.4,.9,.5],m:MAT.GLOW,p:20},sd.yaw,63); const [ax,az]=c.at(sd,.22,-.05); m.tube([ax,.86,az],[ax,1.15,az],.006,4,FM.chrome); });
    VL.lookAt(c,sd,'Listen to the scanner',Y.scanner,{d:.45}); }
  // the newsroom: pods of desks, three clocks, the television, the stairs kept clear
  const pods=VL.desks(c,nr,{area:[x0+.5,zr+1.45,xk-.4,z1-.55],w:1.3,d:.7,share:day?.8:.15,lines:Y.journo,who:{role:'Reporter',look:PEDLOOK.nite_journo,dress:undefined}});
  const ck=[]; for(const [x,lab] of [[xb+.85,'CINDER BAY'],[xb+1.65,'SALTMARKET'],[xb+2.45,'THE MOUNTAIN']]){ const t=VL.tOf(c,nr,'back',x,zr),q=c.hang('clock',nr,'back',t,1.9,{}); if(q){ ck.push(q); NITE.sign(c,nr,'back',t,1.72,lab,{px:.0105,col:0xf1efe9,ink:0x2b2b2d}); } }
  if(ck.length) VL.lookAt(c,ck[0],'Look at the clocks',Y.clocks,{d:.9});
  c.hang('tvwall',nr,'right',VL.tOf(c,nr,'right',x1,zr+5.2),1.5,{w:1.0,tint:[.5,.6,.9]}); c.hang('tvwall',nr,'left',VL.tOf(c,nr,'left',x0,zr+2.6),1.5,{w:1.0,tint:[.9,.6,.4]});
  c.tryPut('watercooler',xk-.35,zr+.4,0,{});
  // people
  if(bc&&hourly) NITE.seat(c,bc,{role:'Newsreader',look:PEDLOOK.nite_journo,lines:Y.reader});
  if(edd&&edd.chair) NITE.seat(c,edd.chair,day?{role:'Editor',look:PEDLOOK.nite_journo,lines:Y.editor}:{role:'Night editor',look:PEDLOOK.nite_journo,lines:Y.nightDesk});
  if(h>=10&&h<12&&mch.length>=3) for(let i=0;i<min(4,mch.length);i++) NITE.seat(c,mch[i],{role:'Reporter',look:PEDLOOK.nite_journo,lines:Y.journo});
  if(wp&&day&&c.chance(.7)){ const [qx,qz]=VL.front(c,wp,.5); if(c.canStand(qx,qz)) c.npc({x:qx,z:qz,yaw:wp.yaw+PI,role:'Reporter',look:PEDLOOK.nite_journo,lines:Y.journo,pose:'work'}); }
  if(sd&&sd.ch&&!day) NITE.seat(c,sd.ch,{role:'Night reporter',look:PEDLOOK.nite_journo,lines:Y.nightDesk});
  if(h>=1&&h<6){ const p=VL.spot(c,nr,[x0+.6,zr+.5,xk-.6,zr+1.3]); if(p) NITE.mopper(c,p[0],p[1],c.rr(-PI,PI),{lines:Y.cleaner}); }
  VL.seats(c,[...mch].filter(Boolean),.5);
  c.way(); };
NITE.radio3=c=>{ const {x0,x1,z0,z1}=c,h=c.hour,Y=NITE.SAY.radio,day=h>=8&&h<18,jam=h>=21&&h<23;
  const P=NITE.radRow(c,{name:'transmitter room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:day?1.0:.7,n:[4,2]}},[x0+7.25],[
      {name:'tape archive',floor:'lino',wall:'cream',light:{kind:'tube',col:'neutral',k:1.0,n:[2,1]}},
      {name:'workshop',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.1,n:[2,1]}}]);
  const {F:tr,xs,zr}=P,[ar,ws]=P.B,[,xb,xk]=xs;
  c.link(ar,tr,{at:xb-.62,door:true}); c.link(ws,tr,{at:xb+.62,door:true});
  // the transmitter against the back wall, racks either side, cable trays overhead, a hazard line on the floor
  const T=c.R(tr),tx=c.fit('nite_tx',tr,'back',VL.tOf(c,tr,'back',(x0+xb)/2+.3,zr),{w:3.0});
  const racks=[]; for(const x of [x0+1.25,xb+2.05,xb+3.85]){ const q=c.fit('nite_rack',tr,'back',VL.tOf(c,tr,'back',x,zr),{w:1.7,h:2.0}); if(q) racks.push(q); }
  if(tx){ c.build(m=>{ const Yb=fc(0xd9a62e),Bk=fc(0x1c1c1e),w=1.6,[hx,hz]=c.at(tx,0,1.05); for(let i=0;i<10;i++) m.box(hx-w+i*.32+.08,.003,hz,.08,.002,.04,i%2?Bk:Yb,0,16); m.box(hx,.003,hz,w,.001,.05,Bk,0,16);
      const yT=c.H-.25; m.box(tx.x,yT,(zr+T.z0)/2+.6,max(3.5,(T.x1-T.x0)/2-1),.05,.15,FM.dgrey,0,63); });
    VL.lookAt(c,tx,'Look at the transmitter',jam?Y.txJam:Y.tx,{d:.7}); NITE.sign(c,tr,'back',VL.tOf(c,tr,'back',tx.x,zr),2.3,'DANGER  5 KV',{px:.028,col:0xd9a62e,ink:0x1c1c1e}); }
  if(racks.length) VL.lookAt(c,racks[racks.length-1],'Look at the racks',Y.rack,{d:.5});
  const ed=tx?NITE.desk(c,tx.x,zr+2.3,0,{w:1.4}):null; if(ed){ c.build(m=>{ const [x,z]=c.at(ed.desk,-.3,0); m.box(x,.76,z,.17,.015,.12,fc(0x2f4a3a),0,63); m.box(x,.775,z,.16,.004,.11,FM.paper,0,16); }); VL.look(c,...c.at(ed.desk,1.15,.1),'Read the logbook',Y.logbook,{r:1.0}); }
  const isl=[]; for(const [dz,yw] of [[-.42,PI],[.42,0]]){ const q=c.tryPut('nite_rack',xb+2.2,zr+3.6+dz,yw,{w:2.4,h:1.8}); if(q) isl.push(q); }
  const coil=c.tryPut('nite_coil',x0+1.6,zr+4.2,0,{}); if(coil) VL.lookAt(c,coil,'Look at the tuning coil',['The tuning coil: thick copper wound like a bedspring, on white insulators. A label says DO NOT TUNE.','A copper strap runs from the coil straight up through the ceiling to the mast. It is warm to stand near.'],{d:.5});
  VL.look(c,(x0+x1)/2+1.5,(zr+z1)/2+.8,'Listen to the hum',Y.hum,{r:1.2});
  const vc=NITE.first([.5,.45],t=>c.fit('cabinet',tr,'left',VL.tOf(c,tr,'left',x0,zr+(z1-zr)*t+.25),{w:.9,col:0x6c7a72})); c.tryPut('extinguisher',xk-.3,zr+.3,0,{});
  // the archive: shelves of tape boxes
  const A=c.R(ar),sh=[]; for(const x of [A.x0+1.9,A.x0+4.6]){ const q=c.tryPut('shelf',x,(A.z0+A.z1)/2-.1,0,{w:2.2,d:.56,double:true,goods:'records',h:1.95,col:FM.steel}); if(q) sh.push(q); }
  const ad=(()=>{ const q=NITE.first([.75,.5,.25],t=>c.fit('desk',ar,'left',t,{w:1.1,d:.6,pc:1})); if(!q) return null; const [cx2,cz2]=c.at(q,0,.72); return {desk:q,chair:c.tryPut('officechair',cx2,cz2,q.yaw+PI,{into:q})}; })();
  sh.push(...VL.store(c,ar,{goods:'records',max:2,crates:0}).filter(q=>q&&q.kind==='shelf'));
  if(sh.length) VL.lookAt(c,sh[0],'Browse the archive',Y.archive,{d:.45});
  // the workshop: a bench, the tools above it, spare valves in the cupboard
  const wb=NITE.first([.45,.55,.35],t=>c.fit('workbench',ws,'left',t,{})); if(wb){ c.hang('toolwall',ws,'left',VL.tOf(c,ws,'left',c.R(ws).x0,wb.z),1.3,{}); VL.lookAt(c,wb,'Look at the bench',Y.bench,{d:.5}); }
  NITE.first([.5,.35,.7],t=>c.fit('cabinet',ws,'right',t,{w:.9,col:0x6c7a72}));
  // people: an engineer always, more by day
  if(ed&&ed.chair) NITE.seat(c,ed.chair,{role:day?'Chief engineer':'Night engineer',look:PEDLOOK.nite_eng,lines:day?Y.txEng:[...Y.txEng.slice(2),...Y.nightEng.slice(0,1)]});
  if((day||jam)&&racks.length){ const q=racks[0],[px,pz]=c.at(q,.2,.8); if(c.canStand(px,pz)) c.npc({x:px,z:pz,yaw:q.yaw+PI,role:'Engineer',look:PEDLOOK.nite_eng,lines:Y.txEng,pose:'work'}); }
  if(wb&&(day||h>=18)){ const [px,pz]=VL.front(c,wb,.5); if(c.canStand(px,pz)) c.npc({x:px,z:pz,yaw:wb.yaw+PI,role:'Technician',look:PEDLOOK.nite_eng,lines:Y.tinker,pose:'work'}); }
  if(ad&&ad.chair&&day) NITE.seat(c,ad.chair,{role:'Archivist',look:PEDLOOK.nite_journo,lines:Y.archivist});
  c.way(); };
VEN.radio={name:'Radio station',door:'Fumarole FM',ex:.6,hours:()=>true,busy:h=>h>=7&&h<19?.85:h>=19||h<2?.5:.25,
  floorName:i=>['reception and Studio 1','the record library','the newsroom','the transmitter room'][i]||'the roof room',
  build(c){ const f=c.floor; (f===0?NITE.radio0:f===1?NITE.radio1:f===2?NITE.radio2:NITE.radio3)(c); } };

// ================================================================ HOTEL MAREMOTO, Blackstrand: seven floors and a lift
// the lobby, the dining room and the kitchen on the ground floor; guest rooms off a long corridor on floors 1-5; the
// Belvedere bar and the Admiral Suite on the top floor.
// ---------------------------------------------------------------- furniture
// a guest-room door with its number on a brass plate (and, o.dnd, a DO NOT DISTURB card on the handle)
FURN.nite_door={w:.92,d:.06,h:2.08,col:false,flat:true,build(m,o,it,c){ FURN.walldoor.build(m,{...o,num:0},it,c); const w=o.w||.92;
  if(o.num!=null){ const s=String(o.num),px=.011,pw=NITE.tw(s,px)+.01; m.box(0,1.575,.026,pw/2,.09,.003,FM.brass,0,63); NITE.text(m,s,0,1.592,.031,px,fc(0x2b2b2d)); }
  if(o.dnd){ m.box(w/2-.11,.74,.052,.045,.17,.003,fc(0xa8202a),0,63); m.box(w/2-.11,.86,.056,.028,.022,.002,FM.white,0,1); } }};
// a brass chandelier: put it with {y: c.H-1.05}; it lights the floor beneath
FURN.nite_chand={w:1.0,d:1.0,h:1.0,col:false,flat:true,build(m,o,it,c){ const B=FM.brass,G={c:[1,.86,.6],m:MAT.GLOW,p:60},r=o.r||.42,n=o.n||8,top=((c&&c.H)||2.9)-(o.y||1.85);
  m.tube([0,.5,0],[0,top,0],.008,3,FM.dark); m.blob(0,.46,0,.07,.12,.07,B,2,0,0); m.cyl(0,.3,0,r,r,.025,16,B,false); m.blob(0,.2,0,.06,.1,.06,B,2,0,0);
  for(let i=0;i<n;i++){ const a=i/n*TAU,x=sin(a)*r,z=cos(a)*r; m.tube([0,.44,0],[x,.32,z],.008,3,B); m.cyl(x,.32,z,.022,.022,.06,6,FM.cream); m.blob(x,.42,z,.024,.045,.024,G,1,0,0,1); }
  for(let i=0;i<12;i++){ const a=(i+.5)/12*TAU; m.blob(sin(a)*r*.75,.18,cos(a)*r*.75,.018,.04,.018,fc(0xf4f2ec,'GLOSS',{a:.9}),1,0,0); } },
  light:()=>[[0,0,.3,1.25,'warm',4.6]]};
// a room-service trolley in a white cloth: a silver dome, a rose in a glass, a folded napkin
FURN.nite_rs={w:.9,d:.55,h:1.0,col:[[0,0,.45,.27,.8]],build(m){ m.box(0,.08,0,.43,.66,.26,FM.white); m.box(0,.74,0,.45,.02,.28,FM.white,0,63); for(const a of [-1,1]) for(const b of [-1,1]) m.cyl(a*.38,0,b*.2,.035,.035,.08,6,FM.black);
  m.cyl(-.15,.76,0,.16,.16,.012,12,FM.chrome); m.blob(-.15,.77,0,.14,.11,.14,FM.chrome,2,0,0); m.blob(-.15,.89,0,.02,.02,.02,FM.chrome,1,0,0); m.cyl(.25,.76,-.08,.03,.025,.16,6,fc(0xd8e4e4,'GLOSS',{a:.8})); m.blob(.25,.95,-.08,.035,.03,.035,fc(0xa8202a),1,.2,0); m.box(.2,.76,.12,.08,.012,.05,FM.white,.3,16); }};
// a half-moon console table against a corridor wall, a vase of flowers on it
FURN.nite_hall={w:.9,d:.36,h:.8,build(m,o){ const W=fc(o.col||0x5a3a26,'GLOSS',{a:.3}),w=o.w||.9; m.box(0,.74,-.02,w/2,.04,.17,W,0,63); for(const s of [-1,1]) m.box(s*(w/2-.06),0,.08,.02,.74,.02,W,0,63); m.box(0,.12,-.02,w/2-.08,.02,.14,W,0,63);
  m.cyl(-.14,.78,-.02,.06,.08,.22,10,fc(o.vase||0x2f4a6a,'GLOSS',{a:.5})); for(let i=0;i<5;i++){ const a=i*1.3; m.blob(-.14+cos(a)*.07,1.04+.05*(i%2),-.02+sin(a)*.06,.05,.045,.05,fc([0xf4efe6,0xe8b4b8,0xd9a62e][i%3]),i,.3,1); } }};

// ---------------------------------------------------------------- what they wear (a jacket takes the acc colour: no gold or orange ones, they read as a road crew's vest)
Object.assign(PEDLOOK,{
  nite_desk:()=>makeLook({top:0x23304a,bot:0x23304a,shoe:0x111111,acc:0x23304a,wear:[R()<.5?'trouser':'skirt','jacket','sleeve',pick(['bun','hairS','hairL'],R)]}),
  nite_bell:()=>makeLook({top:0x8a2f22,bot:0x1f1f22,shoe:0x111111,acc:0x8a2f22,wear:['trouser','jacket','sleeve','cap'],s:rr(.94,1.0,R)}),
  nite_conc:()=>makeLook({top:0x1c1c1e,bot:0x1c1c1e,shoe:0x111111,acc:0x1c1c1e,wear:['trouser','jacket','sleeve','hairS'],s:rr(.98,1.04,R)}),
  nite_maid:()=>makeLook({top:0x7d93a8,bot:0x7d93a8,shoe:0x111111,acc:0xf4f2ec,wear:['skirt','sleeve','waist','bun']}),
  nite_guest:()=>makeLook({top:pick([0xe9e2d4,0x3d4d6a,0x8a7a63,0x2f4a3a,0x5a4a6a,0xd9c3a0,0x6a2a28],R),bot:pick([0x2e3440,0x4a4136,0xd9c3a0,0x1f1f22],R),shoe:pick([0x3a2a1f,0x111111,0x8a6a4a],R),acc:pick([0x2b2b2d,0x3d4d6a,0x6b4a35],R),wear:[R()<.6?'trouser':'skirt',pick(['hairS','hairL','bun'],R),...(R()<.5?['jacket']:[]),'sleeve']}),
  nite_gown:()=>{ const g=pick([0xf4f2ec,0xf4f2ec,0x7a2a28,0x3d4d6a],R); return makeLook({top:g,bot:g,shoe:0xf4f2ec,wear:['sleeve','skirt',R()<.5?'hairS':'bun']}); },
  nite_chef:()=>makeLook({top:0xf4f2ec,bot:0x2b2b2d,shoe:0x111111,acc:0xf4f2ec,wear:['trouser','sleeve','cap']}),
  nite_dresser:()=>makeLook({skin:0xd9b08c,hair:0x8a8278,top:0x5a4a6a,bot:0x2b2b2d,shoe:0x2b2b2d,acc:0x3d4d6a,wear:['skirt','sleeve','jacket','bun'],s:.95}),
  nite_waiter:()=>makeLook({top:0xf4f2ec,bot:0x1c1c1e,shoe:0x111111,acc:0x1c1c1e,wear:['trouser','waist','sleeve',R()<.5?'hairS':'bun']}),
  nite_barman:()=>makeLook({hair:0x2a2420,top:0xf4f2ec,bot:0x1c1c1e,shoe:0x111111,acc:0x6a1f2e,wear:['trouser','waist','sleeve','hairS'],s:1.02}),
  nite_soprano:()=>makeLook({skin:0xe9c4a4,hair:0xe6e2da,top:0x6a1f4a,bot:0x6a1f4a,shoe:0x2b2b2d,acc:0x4a1236,wear:['skirt','sleeve','bun','jacket'],s:.96}),
  nite_ferrante:()=>makeLook({skin:0xe6b58a,hair:0x1d1614,top:0xf2efe6,bot:0xe9dcc2,acc:0x8a3f4a,wear:['trouser','hairS','shades','jacket']}),
});

// ---------------------------------------------------------------- what they say
NITE.SAY.hotel={
  deskSub:['“Welcome to the Maremoto. Have you stayed with us before? You have the face of someone who hasn’t.”','“We have rooms with a view of the bay, and rooms with a view of the rooms with a view of the bay.”','“Checking in, checking out, or just checking? All three are very popular.”','“The lift is to your right. The stairs are a rumour.”'],
  porterSub:['The night porter puts down his crossword, marks the place with a pencil, and looks at you over his glasses.','“Rooms after midnight are the same price. The sleep is shorter, but the sheets don’t know that.”','“If it’s a room you want, I have a key. If it’s a sandwich you want, I have a key and a face.”'],
  recep2:['Checking in? Checking out? Just standing in the lobby? Everyone’s welcome to stand in the lobby. It’s a very good lobby.','The Maremoto opened in 1911. The lift went in in 1912, after the first guest walked up to the fifth floor and complained all the way down.','We don’t have rooms with a sea view. We have rooms with a view of the sea’s general direction.','Are you with the wedding? Nobody is with the wedding. The wedding is on Thursday and the wedding is a mystery.',
    'Room service runs until eleven. After eleven, room service is the night porter with a sandwich and an expression.',()=>STORY.done.tow?'Mr Ferrante takes taxis now. He makes the taxi wait while he looks at the spot where his car used to be.':'Mr Ferrante? I couldn’t possibly say. He’s outside, being handsome. He does it on the steps, where the light is better.','The Belvedere’s on the top floor. Dress code: smart. Smart enough. Any shoes.'],
  porter:['Night porter. I see everything that happens in this lobby after midnight, which is nothing, very clearly.','The lift talks to itself after two. It goes up to five, thinks about it, and comes back down.','Crossword. Seven letters: “a guest who never leaves”. I’ve put CELESTE. It nearly fits.','Breakfast is from seven. The kitchen starts burning the toast at half past six.','If you’re here for Room 412, he’s asleep. If you’re here for the lady in 412, she’s in the bar, and so is her husband.','I polish the bell at four. Nobody rings it after four. I like to think it appreciates the gesture.'],
  concSub:['“Concierge. Restaurants, taxis, tickets, the tide tables and who is not speaking to whom.”','“If it is on the island, I can get it for you. If it is not on the island, I can tell you why.”','“Good day. You look like a person who needs a recommendation. Everybody does, in that hat.”'],
  tips:['“The noodle bar on the quay is better than ours. Never tell the chef I said that. Never tell anyone.”','“Don’t buy a car from a man who calls it ‘she’. Don’t buy a boat from a man who calls it ‘it’.”','“The mountain smokes on Tuesdays. Nobody knows why. The mountain is not taking questions.”','“Fumarole FM plays requests after ten. Dov Perrault reads them out in a voice like warm gravel.”','“If you hear sirens, it’s the cops. If you hear bagpipes, it’s the police band. Run from both.”'],
  bell:['Bags? I can take your bags. I can take anybody’s bags. That’s the job, and also, sometimes, the trouble.','I’ve been up and down that lift four hundred times this week. I’m a quarter of the way to the moon.','Tips are not expected. Tips are hoped for, deeply, in silence.','Room 309 has seven suitcases and one shirt. I’ve carried all of them. It’s the same shirt.','The trolley’s older than me. It goes left on its own. So do I, after a double.','The hat stays on. It’s part of the uniform. It’s also hiding something I don’t want to talk about.'],
  guest:['We came for the volcano. Nobody told us you can’t go up it. We’ve been looking at it from the lobby.','The bed is very soft. I sank in at eleven and surfaced at nine.','I asked for a quiet room. They gave me one next to the lift. The lift is very quiet. The people in it are not.','Is the bar on the roof open? My husband says it opens at five. My husband says a lot of things at five.','Breakfast has kippers. I didn’t know I wanted kippers. Now I want nothing else.','I’m waiting for a taxi. I’ve been waiting since the taxis were horses.'],
  gown:['I’m looking for the ice machine. The second floor, they said, or the fifth. I’ve tried every floor in between, in this robe.','Locked myself out. In a robe. On the fourth floor. I live in this corridor now.','Is that your room? Is the television in it louder than ours? Ours is winning.','Can’t sleep. The sea’s too loud. Somebody should have a word with it.','(Whispering) Have you seen a small dog? He isn’t allowed. He isn’t here. Have you seen him?'],
  maid:['Housekeeping. I knock twice, count to three and come in. Nobody has ever got dressed in three.','DO NOT DISTURB is a request. The trolley is a promise.','Eleven rooms by noon. Two of them had parties. One had a goat. I don’t ask about the goat.','Take a soap if you want one. Everybody takes a soap. That’s the soap’s whole purpose.','Towels in the bath mean wash them. Towels on the rail mean don’t. Towels on the lampshade mean a wedding.','You fold the end of the toilet roll into a point. It means somebody was here. It means I was here.'],
  knock:['(A television, very loud: a quiz show. Somebody gets it wrong.)','Room service? I ordered the soup an hour ago. Is that the soup? You don’t sound like soup.','(Snoring, deep and even, like the tide coming in.)','If that’s housekeeping, come back at twelve. If it’s my wife, come back never.','Just a minute! (Two minutes pass. Then a third.)','(Two people stop arguing, listen, then carry on, more quietly.)','Wrong room. We’re all in the wrong room. It’s that kind of hotel.','(A trumpet plays three notes, badly, and stops.)','We didn’t order anything. Unless it’s champagne. Is it champagne?','(Somebody runs a bath. It goes on for a very long time.)'],
  staffDoor:['(A radio inside. Somebody turns it down, guiltily.)','Staff only! Unless you’re staff. Are you staff? You don’t look like staff.','(Clean towels, by the smell of it, and somebody eating a biscuit very quietly.)'],
  manager:['I manage the Maremoto. The Maremoto, in its quieter moments, manages me.','We are a hundred and ten years old. The plumbing is a hundred and twelve. Don’t ask me how.','Dame Celestine is on the top floor. She has been on the top floor since 1979. We don’t send her a bill. We send her flowers.','Every lamp in this building is brass. I polish one a day. I’ll be done in eleven years, and then I’ll start again.','We had a duke to stay once. He stole the towels and wrote to thank us for them.','If anybody asks about the incident in 1974: there was no incident, and the piano was insured.'],
  clerk:['Accounts. If you’re here about a bill, I have it. If you’re here about a refund, I’ve never heard of you.','The minibar on the third floor is either very popular or haunted.','Dame Celestine’s account is a ledger of its own. It has a ribbon.',()=>STORY.done.tow?'Mr Ferrante owes us for a year of parking. The car has gone. The bill, like me, remains.':'Mr Ferrante parks across the front every afternoon. We send him letters. He sends us his tailor’s card.'],
  staff:['Break. Fifteen minutes. I’ve spent ten of them taking my shoes off.','Don’t tell the manager I’m sitting down. Sitting down is for guests.','The rota’s up. I’m on nights again. I’ve forgotten what the sun looks like. Yellowish?','There’s cake. It’s from the wedding that didn’t happen. It’s very good cake.','Room 517 tipped me in foreign coins. I’m saving up for a foreign country.'],
  chef:['Out of my kitchen. Unless you’re carrying butter. Are you carrying butter?','Sole meunière for six, a lobster for the duke’s cousin, and soup for the man who sends everything back. The soup will go back.','Room service wants a club sandwich at four in the morning. I don’t do four in the morning. The night porter does, badly.','Dame Celestine has had the same supper every night since 1979: one egg, softly, and a glass of something loud.','This range was here before me. It will be here after me. It will say nothing at my funeral.','The fish came in at five this morning. I came in at five this morning. Only one of us still looks fresh.'],
  kp:['Plates. All day. Then pans. Then more plates. The plates are breeding.','Chef shouted at the soup. The soup did better after.','Three years I’ve worked here. Chef calls me “you”. It’s nice to be known.','The dishwasher’s broken. I’m the dishwasher now.'],
  waiter:['Table for one? We do have them. We just don’t like to talk about it.','The soup of the day is the soup of yesterday, improved.','Table seven sent the sole back. Chef sent it out again, louder.','If you want the lobster, I’ll need to warn the lobster.','Room service, the dining room, the Belvedere: one jacket, one tray, and a lift that takes its time over all three.','Please don’t ask for ketchup. The last man who asked is still in the kitchen.'],
  diner:['I’ve been coming here for thirty years. The waiter has been coming here for thirty-one.','The fish is lovely. It’s looking at me, but it’s lovely.','Our anniversary. Forty years. He’s asleep, but he’s here.','Do you think they’d mind if I took the bread rolls? They’re very good rolls. I have a big handbag.','The man at the next table has sent his soup back three times. I’m starting to root for the soup.'],
  maitre:['“Good evening. Do you have a reservation? No? Then you have me, which is better.”','“A table by the window? All our tables are by the window, if you lean.”','“Jacket preferred. Shoes required. Manners, on the whole, encouraged.”'],
  barSub:['The barman polishes a glass that is already perfectly clean, and waits.','“Good evening. The view is free. Everything else is on the card.”','“Something to drink? Up here, everybody needs something to drink. It’s the altitude.”'],
  barback:['We open at five. Until five, I polish. After five, I polish faster.','Two hundred glasses, and every one of them has to squeak.','The view’s better from up here in the daytime. Nobody comes up in the daytime. More view for me.','Teodor’s on tonight. He makes the Sling. He won’t tell me what’s in it. I’ve tasted it. I don’t want to know.'],
  pianist:['Requests? I know four hundred songs. I play eleven of them. Nobody has ever noticed.','The piano came up the outside of the building on a crane in 1958. It has never forgiven anybody.','When Dame Celestine sings, I play softly. When she stops, I play softly with relief.','Twenty-two years, every night, this bar. The bar has improved. So has the piano.','Play it again? I never stopped.'],
  soprano:['I sang Tosca in Milan in 1961. I jumped off the battlements eleven times. The twelfth time I stayed jumped, and came here.','I came for a week in 1979. The week has been very understanding.','Darling, if you’re here for an autograph, you’re forty years late and exactly on time.','The management send me flowers every morning. I send back a note. The note says “more”.','I can still reach a top C. I do it at four in the morning, to keep the night porter honest.','The sea outside that window has heard better voices than mine. It has not heard louder.','Supper at nine: one egg, softly, and the champagne loud.'],
  diva:['(Dame Celestine sleeps in an eye mask with DIVA on it in sequins.) Mm. Encore.','Not now, darling. I’m dreaming in Italian.','Is it the second act? Wake me for the second act.'],
  companion:['I’m Dame Celestine’s companion. I companion. It’s mostly carrying scarves.','She takes one egg at nine. Softly. If it isn’t soft, she sings at it.','Don’t touch the piano. It’s tuned to her. It goes flat if anybody else breathes near it.','Forty years I’ve been with her. She still calls me “the new girl”.'],
  ferrante:['Somebody took my Vesper. From outside this hotel. In daylight. While I was being admired.','Red, the Vesper. Hand-stitched seats. I had the horn tuned to an A.','The finance people say it was “repossessed”. I say it was kidnapped, and I am waiting for the note.','I take taxis now. The taxi man talks. In the Vesper, nobody talked. Only the engine. It had so much to say.','If you ever see her, tell her I forgive her. Tell her I haven’t paid, but I forgive her.'],
  drinker:['Best view on the island. On a clear night you can see the mainland. On a very clear night you can see it looking back.','I came up for one drink. It’s always one drink. It’s just a very long one, in several glasses.','That lady by the piano used to be very famous. She still is, she tells me, on Tuesdays.','The barman makes a Maremoto Sling. I don’t know what’s in it. I don’t think he does either.','We’re celebrating. We haven’t decided what yet.'],
  pigeons:['Pigeonholes for keys and letters. Room 214 has eleven letters, all in the same hand, none of them opened.','A brass key on a heavy tassel for every room, so that nobody walks off with one. Nobody could lift one.','A message waits in 503: “HE KNOWS. – M.” Under it, another: “KNOWS WHAT? – M.”'],
  clocks:['Three clocks: CINDER BAY, THE MAINLAND and ELSEWHERE. ELSEWHERE is twenty minutes fast.','The night porter winds the clocks on Sundays and sets them by the radio, which sets itself by guesswork.'],
  book:['The guest book: Mr and Mrs Smith, Mr and Mrs Smith, Mr and Mrs Smith, and a Mr Jones who seems to have been very lonely.','You sign the guest book. The pen is on a chain. The chain has seen things.','A page from 1956: a royal signature, and under it, in pencil, “rubbish tipper”.'],
  dnd:['DO NOT DISTURB! It’s on the handle! It’s been on the handle since Tuesday!','(Silence. Then, very quietly, through the door: “Can’t you read?”)','(The card on the handle swings a little. Nothing else moves.)'],
  ding:['Ting! Behind the desk, somebody looks up as if you’d fired a pistol.','Ting! “Yes, I can see you. I saw you before the bell. The bell is for my benefit.”','Ting! Somewhere upstairs, a small dog barks back.'],
  ship:['A model of the SS Maremoto in a glass case. The ship sank in 1909; the hotel was built with the insurance.','A tiny brass plate: SHE WENT DOWN SINGING. The hotel won’t say who she was.'],
  lilies:['A great vase of lilies in the middle of the lobby. They are changed every morning and they smell of money.','You smell the lilies. Lilies, and under them, very faintly, brass polish.'],
  chart:['The room chart: a board of little cards, one for every room. Room 307’s card just says NO.','Dame Celestine’s card is gold, and screwed to the board.'],
  tags:['A wall of left luggage, every bag tagged. One tag says BACK SOON and is dated 1987.','A hatbox, a cello case and a suitcase with an empty parrot cage strapped to it. Empty, you hope.'],
  rota:['The rota. Somebody has drawn a small crown on the manager’s name, and a smaller crown, upside down, on the night porter’s.','A notice: STAFF ARE REMINDED THAT THE GUESTS’ BISCUITS ARE THE GUESTS’ BISCUITS.'],
  pass:['The pass: plates under the heat lamps and tickets on the rail. TABLE 4: SOLE x2, ONE NO BUTTER (?!).','A room-service ticket: ONE EGG, SOFTLY. DAME C. Underlined three times, by three different people.'],
  cold:['The cold room door. A sign: CLOSE IT. Under it, in another hand: CLOSE IT PROPERLY.','Through the little window: a whole salmon, a crate of lemons and a cake under a dome, waiting for a wedding.'],
  tray:['A room-service tray left out: half a club sandwich, a pot of cold tea and a note: MORE KETCHUP.','A silver dome on the tray. Under the dome, one pea.','An empty bottle and two glasses, one with lipstick, one without.'],
  trolley:['The housekeeping trolley: towels, tiny soaps, tiny shampoos and a tiny sewing kit. The bin bag is not tiny.','You take a tiny soap. Everybody takes a tiny soap. Somewhere, a maid nods.'],
  cloche:['You lift the silver dome. Steak, chips and a sprig of something green that has given up. You put the dome back.','A note on the tray: “Room 4-something. NO MUSHROOMS.” Under the dome: mushrooms.','The dome is warm. Whoever ordered this is about to have a very good evening, or a very cold one.'],
  window:['From the end of the corridor: the roofs of Blackstrand, a crane, and the bay going silver.','Rain on the glass, and beyond it the ferry going out with all its lights on.'],
  phone:['You lift the receiver. “Reception. Is that the room? It isn’t your room, is it? Put the phone down, please.”','The telephone has a button for room service, one for reception and one with a little bell on it that does nothing at all.','“Room service. One egg, softly? No? Then I can’t help you.” Click.'],
  view:[()=>GAME.hour>=7&&GAME.hour<19?'Out of the window: the street, a delivery van on the pavement and the sea at the end of it, where every street here ends.':'Between the curtains: the street lamps, a taxi with its engine running and the sea at the end of it, black, where every street here ends.','Gulls on the ledge outside, looking in at the room as if they had booked it.',()=>STORY.done.tow?'Down in the street, a man in a white suit stands looking at an empty parking space.':'Down in the street, a red Vesper is parked across two spaces with great confidence.'],
  bath:['Little bottles of shampoo, conditioner and something called BODY MILK. You wash your face with the body milk.','The towels are folded into a swan. You haven’t the heart.','A card: PLEASE THINK OF THE ENVIRONMENT BEFORE ASKING FOR NEW TOWELS. Beside it, eight new towels.'],
  scope:['Through the telescope: the harbour, the ferry, and a man on a balcony in Saltmarket eating a sandwich.','You find the mountain. It’s smoking, thoughtfully, like somebody who has just been asked a hard question.',()=>STORY.done.tow?'Through the telescope: the street below, and a man in a white suit standing where a car used to be.':'Through the telescope: a red car far below, outside the hotel. Somebody is polishing it with a silk handkerchief.'],
  piano:['You touch a key. The pianist looks at you the way a cat looks at a dog that has learned to open doors.','Middle C. Up here it goes on for a long time, and it sounds expensive.'],
  portrait:['A portrait of Dame Celestine as Tosca, 1961, holding a knife and looking as if she would use it on a critic.','The portrait’s eyes follow you round the room. They follow you with disapproval.'],
  belview:['The whole bay from up here: the cranes, the lighthouse, and the top of the mountain glowing.','At night the island is a scatter of lights. The dark bits are where the money isn’t.'],
  linen:['Shelves of white towels, sheets and pillowcases, folded with a ruler. Somebody has labelled the shelves, then labelled the labels.','A basket of lost property: one glove, a hearing aid, a wedding ring and a whole set of false teeth.'],
  store:['Champagne in crates, lemons in nets, and a hundred little bowls for olives. Eleven olives each, no more.','A case of something from 1961 with a label: DAME C ONLY. DO NOT EVEN LOOK.'],
};
NITE.SAY.hotel.lay=['We lay for breakfast at midnight, so the tables have something to think about.','Knife, fork, kipper knife. Nobody knows what the kipper knife is for. It goes down anyway.','Table seven gets the chipped cup. Table seven always gets the chipped cup. Table seven knows why.'];
NITE.SAY.hotel.late=['We’ve been up in the Belvedere. My husband has been explaining the view to the barman.','Is the lift always this slow, or does it know we’ve been drinking?','Our room’s on the fourth. Or the fifth. One of the ones with a door.'];
NITE.SAY.hotel.sleepy=['Mm. Is it breakfast? Wake me when it’s breakfast.','DO NOT DISTURB. It’s on the handle. Weren’t you told about the handle?','Five more minutes. I paid for them.'];
Object.assign(NITE.SAY.hotel,{
  ice:['The machine thinks about it, rumbles, and drops four cubes and a great deal of noise into the bucket.','You fill the bucket. Down the corridor a door opens two inches to see who is making all that racket.','Ice in a plastic bucket with a lid. The lid is for show. The ice is for the miniature whisky.'],
  icegown:['Found it. I’ve been up and down this building in a robe and nobody said a word. That’s breeding.','Ice for the champagne. We haven’t got any champagne yet. The ice is a statement of intent.','It rumbles for ages before it gives you anything. I was married to a man like that.'],
  supplies:['Towels, sheets, a hundred tiny soaps and a box of shower caps nobody in history has ever worn.','Loo rolls stacked to the ceiling in a pyramid. Somebody here is very proud of the pyramid.','A clipboard: ROOM 214 – EXTRA PILLOWS (6). Under it: ROOM 214 – EXTRA PILLOWS (6 MORE). Under that: WHY?'],
  kid:['I pressed B4 and got shortbread. I wanted crisps. Shortbread is the sad one.','We’re on holiday. Dad says the sea’s cold. Mum says it’s bracing. It’s cold.','I’m allowed one thing from the machine. I’ve been choosing since breakfast.','The lift goes ding. I’ve made it go ding nineteen times. The man at the desk knows my name now.'],
  notepaper:['Hotel notepaper with the crest in gold. Somebody has written “Dear” and then thought better of it.','HOTEL MAREMOTO, BLACKSTRAND across the top, and on the pad, pressed through from the sheet above: “…never again, although the kippers…”','A postcard of the hotel with the lift drawn in by hand, because it went in a year after the picture was taken.'],
  cot:['A cot with a knitted rabbit in it. The rabbit has seen a great deal of ceiling.','A cot made up with tiny sheets. The hotel owns four cots and keeps a ledger of who has been in each.'],
  sleepy2:['(From the other bed:) Will you stop talking? Some of us are on holiday.','Mm. You’re in my bed. No, you’re in your bed. Night night.','(Snoring, in a different key from the other bed.)'],
  hkboard:['The housekeeping board: every room in chalk, CHECK OUT or STAYOVER, and one marked DO NOT GO IN. EVER.','A notice pinned up: THE GOAT IN 213 HAS GONE. PLEASE STOP ASKING ABOUT THE GOAT.','Who does which floor this week. The fifth floor has three names crossed out and a fourth in pencil.'],
  suite:['A card in the flowers: WITH THE COMPLIMENTS OF THE MANAGEMENT. Under it, in pencil: AND OF THE NIGHT PORTER.','Roses and freesias, and a card: WELCOME BACK. The guest has never been here before.','The card says CONGRATULATIONS. It does not say on what.'],
  suiteguest:['A suite: two rooms and a bath you could row across. I’m never going home.','We asked for a room with a view. They gave us two rooms with the same view.','Room service came on a trolley with a man in a white jacket. I nearly proposed.'],
  suitepair:['He booked the suite as a surprise. The surprise was the bill.','Don’t mind us. We’re pretending to be the sort of people who stay in suites.','The soup was cold, so he sent it back. In a suite you can do that. You can do anything in a suite.'],
  shoes:['A pair of brogues left outside a door to be polished, the way it used to be done. The night porter does them at four, with feeling.','Shoes out for polishing, and a note tucked into one: LEFT ONE PINCHES. PLEASE ADVISE.'],
  lug:['A brass luggage trolley by the lift: a trunk, two cases and a hatbox, every tag saying 117.','The bellboy left it here “for a minute”. That was at nine. The hatbox has started to look settled.'],
  plants:['A palm in a brass pot. The pot is polished every morning. The palm is watered when somebody remembers.','Somebody has stuck a chewing gum on a palm leaf. Somebody else has given it two eyes and a moustache.'],
  ship5:['A model of the SS Calma, the Maremoto’s sister ship, in a glass case. She never sank. The hotel never mentions her.','The brass plate says SS CALMA 1907–1938. She was broken up for razor blades, which is no way for a ship to go.'],
  art:{post:['Postcards of the island in one frame: the harbour, the lighthouse, the mountain smoking, and a beach nobody has ever found.','A postcard from 1952: a donkey on the quay, a bathing hut and somebody’s thumb.'],
    sea:['A seascape: a fishing boat in a gale, painted by somebody who was plainly on dry land at the time.','Grey sea, grey sky and a red sail. The red sail is doing a lot of work.'],
    opera:['A poster: TOSCA, 1961, and a young woman with a knife and Dame Celestine’s eyebrows.','A playbill with Dame Celestine’s name above the title and the tenor’s in very small type at the bottom, apologising.'],
    botany:['Pressed sea-pinks and samphire, labelled in brown ink by a Victorian lady with a lot of time and a very small brush.','A print of a seaweed with a long Latin name. Somebody has pencilled under it: TASTES OF FEET.'],
    chart:['An old chart of the bay, the depths in fathoms, and a sea monster drawn off the point where the ferry goes now.','A chart from 1890 with the reef marked HERE BE ROCKS. Under it, in another hand: AND HERE.']},
});

// ---------------------------------------------------------------- menus
NITE.deskMenu=(c,porter)=>VL.menu('Hotel Maremoto',()=>pick(porter?NITE.SAY.hotel.porterSub:NITE.SAY.hotel.deskSub,R),()=>[
  VL.buy('A room for the night',60,'Sleep till seven. It saves your game.',()=>{ UI.close(); nap(7); return ''; }),
  GAME.hour>=8&&GAME.hour<17?VL.buy('A day room',35,'Sleep till evening. It saves your game.',()=>{ UI.close(); nap(20.5); return ''; }):VL.info('A day room','“Day rooms are let from eight till five. After that it’s just a room, and a room is sixty.”'),
  VL.food('Room service: a club sandwich',14,60,'It comes on a silver tray, with a frill. You eat it standing up in the lobby, which is not done.'),
  VL.buy('A postcard of the hotel',1,'The Maremoto in 1911, hand-tinted',()=>'A postcard: the hotel in 1911, with a very pink sea.'),
  STORY.done.tow?VL.info('Mr Ferrante','“He takes taxis now. He tips like a man who has lost something.”'):VL.info('Mr Ferrante?','“Not a guest. He stands outside. We have asked him not to.”')]);
NITE.concMenu=c=>VL.menu('The concierge',()=>pick(NITE.SAY.hotel.concSub,R),[
  VL.free('Ask about the island','He knows everything',()=>pick(NITE.SAY.hotel.tips,R)),
  VL.buy('A map of Cinder Bay',3,'Folded the wrong way',()=>'A map of the island, with the hotel drawn three times larger than it is.'),
  VL.free('Ask for a taxi','A Greb, the green cars',()=>'“I’ll call you a Greb. One will be along. On this island, ‘along’ is a long word, so next time book it on your phone.”'),
  VL.free('Book a table in the Belvedere','Top floor, from five',()=>'“Seven o’clock, by the window. Ask for Teodor. Don’t mention the piano.”'),
  VL.info('Theatre tickets','“There is no theatre. There is a man with a guitar on Tuesdays.”')]);
NITE.meal=h=>h>=7&&h<10.5?'breakfast':h>=22.5||h<7?null:'table';
NITE.dineMenu=c=>VL.menu('The dining room',()=>{ const m=NITE.meal(GAME.hour); return m==='breakfast'?'Breakfast until half past ten. The kippers are not optional.':m?pick(NITE.SAY.hotel.maitre,R):'The kitchen has closed. The bread rolls are still available, in principle.'; },()=>{ const m=NITE.meal(GAME.hour);
  if(!m) return [VL.food('A bread roll and butter',2,8,'A bread roll on a plate the size of a hubcap.'),VL.info('The kitchen','Closed until breakfast at seven')];
  return m==='breakfast'?[VL.food('Full breakfast',15,100,'Eggs, bacon, a sausage, a tomato cut into a crown and a kipper looking up at you.'),VL.food('Kippers and toast',11,70,'Two kippers, buttered, and a rack of toast going cold in the approved manner.'),VL.food('Porridge',6,35,'Porridge with salt, not sugar, as the island prefers.'),VL.food('A pot of coffee',4,10,'Coffee in a silver pot: enough for three, poured for one.')]
    :[VL.food('Crab bisque',9,40,'Bisque the colour of a sunset, and a spoon the weight of a small anchor.'),VL.food('Grilled sardines',16,80,'Six sardines in a row, like a choir.'),VL.food('Sole meunière',24,100,'A sole in brown butter, boned at the table by a waiter with very steady hands.'),VL.food('Lobster thermidor',34,100,'A whole lobster with cheese on top, as if it had dressed for dinner.',{spice:40}),VL.food('Treacle tart',7,25,'Treacle tart and a jug of custard with a skin you could walk across.')]; });
NITE.belMenu=c=>VL.menu('The Belvedere',()=>pick(NITE.SAY.hotel.barSub,R),[VL.food('Maremoto Sling',9,12,'Rum, pineapple and something blue. The something blue is the secret.',{spice:25}),VL.food('Belvedere martini',11,10,'Dry enough to make your eyes water. It comes with an olive and a view.'),VL.food('Single malt',12,10,'From an island further north, with even more weather.'),VL.food('A glass of champagne',14,10,'It fizzes all the way up to the top floor and keeps going.'),VL.food('Half a dozen oysters',16,45,'Six oysters on ice, a lemon in muslin and a little bottle of something hot.'),VL.food('A bowl of olives',4,8,'Green ones. Eleven of them. There are always eleven.'),VL.food('A pot of tea',4,10,'Tea, in the Belvedere, after dark. The barman looks at you with new respect.')]);
NITE.miniMenu=c=>VL.menu('The minibar','Everything in it is very small and very expensive. Leave the money on the tray.',[VL.food('Miniature whisky',8,5,'A whisky the size of your thumb. It tastes of a much bigger bottle.'),VL.food('Salted almonds',6,10,'Eleven almonds in a tin. You eat them one at a time to make it last.'),VL.food('Bar of chocolate',5,12,'Hotel chocolate with the Maremoto crest on it. You eat the crest first.'),VL.food('Bottle of water',4,8,'Island spring water, from a spring nobody has ever found.')]);

// ---------------------------------------------------------------- what each guest floor is like
// carpet and walls, the runner, the pictures in the corridor (NITE.art kinds), the bedspreads and curtains, what the two open
// rooms are (back row ob, front row of: 'double' 'twin' 'single' 'family'), the last back bay (svc: the linen room or the ice and
// vending alcove), whether the front row is suites (two bays each), one thing in the corridor that is that floor's own, the room walls
NITE.HF=[
  {floor:'carpet',wall:'cream',run:0x6a1f2e,art:'post',cover:0x3f5d7a,curtain:0x6a1f2e,ob:'twin',of:'double',svc:'linen',extra:'luggage',rw:['cream','plaster']},
  {floor:'bluecarpet',wall:'sky',run:0x8a3f4a,art:'sea',cover:0x8a3f4a,curtain:0x2f3d55,ob:'double',of:'single',svc:'ice',extra:'shoes',rw:['sky','white']},
  {floor:'greencarpet',wall:'sage',run:0x9a7a3a,art:'opera',cover:0x9a7a3a,curtain:0x2f4a3a,ob:'double',of:'suite',svc:'linen',suites:true,extra:'settee',rw:['sage','cream']},
  {floor:{c:0x5a3646,m:'CARPET'},wall:'rose',run:0x2f4a3a,art:'botany',cover:0x5d7a4a,curtain:0x5a3646,ob:'family',of:'twin',svc:'linen',extra:'plants',rw:['rose','plaster']},
  {floor:'greycarpet',wall:'butter',run:0x23304a,art:'chart',cover:0x8a3f4a,curtain:0x23304a,ob:'single',of:'double',svc:'ice',extra:'ship',rw:['butter','cream']},
];
// a corridor picture, by floor: o.k 'post' (island postcards in one frame), 'sea' (a seascape), 'opera' (a poster from Dame
// Celestine's career, o.n which), 'botany' (a pressed-flower print) or 'chart' (an old sea chart)
FURN.nite_art={w:.62,d:.04,h:.46,col:false,flat:true,build(m,o,it,c){ const w=o.w||.62,h=o.h||.46,k=o.k||'sea',r=rg(c),z=.021,iw=w/2-.035,ih=h-.07,y0=.035,P=fc;
  m.box(0,0,0,w/2,h,.02,fc(k==='opera'?0x1c1c1e:k==='chart'?0x3a2418:k==='botany'?0x5a3a26:0xb08a3a,'GLOSS',{a:.3}),0,63);
  if(k==='post'){ m.box(0,y0,z,iw,ih,.001,P(0x2a3a2e),0,1); for(let i=0;i<6;i++){ const cx=-iw+iw*(2*(i%3)+1)/3,cy=y0+ih*(i<3?.73:.27),pw=iw/3-.02,ph=ih/4-.025,cc=[0x7aa8c8,0xe8c87a,0xc8705a,0x8ab87a,0xd8a8c0,0x9ab0c0][(i+floor(r()*6))%6];
      m.box(cx,cy-ph,z+.001,pw,ph*2,.001,FM.paper,0,1); m.box(cx,cy-ph+.01,z+.002,pw-.012,ph*1.15,.001,P(cc),0,1); m.box(cx,cy+ph*.2,z+.002,pw-.012,ph*.6,.001,P(0x5a8ab0),0,1); } }
  else if(k==='sea'){ m.box(0,y0,z,iw,ih,.001,P(0x9ab4c4),0,1); m.box(0,y0,z+.001,iw,ih*.45,.001,P(0x2f5a7a),0,1); m.box(0,y0+ih*.445,z+.002,iw,.005,.001,P(0xe8f0f0),0,1);
    const bx=(r()-.5)*iw; m.tri([bx-.05,y0+ih*.47,z+.003],[bx+.05,y0+ih*.47,z+.003],[bx,y0+ih*.78,z+.003],FM.white); m.box(bx,y0+ih*.43,z+.003,.06,.018,.001,P(0x6a2a22),0,1); m.blob(iw*.6,y0+ih*.8,z+.002,.04,.04,.002,P(0xf0e0b0),3,.1,0); }
  else if(k==='opera'){ const t=[['TOSCA','1961'],['NORMA','1964'],['AIDA','1967'],['CARMEN','1970'],['LA BOHEME','1958']][(o.n??floor(r()*5))%5]; m.box(0,y0,z,iw,ih,.001,P([0x6a1f2e,0x1c2a44,0x2f4a3a,0x5a3646][floor(r()*4)]),0,1);
    m.blob(0,y0+ih*.52,z+.002,iw*.3,ih*.2,.002,P(0xe9c4a4),2,.15,0); m.box(0,y0+ih*.26,z+.002,iw*.5,ih*.12,.001,P(0xd9b24a),0,1); NITE.text(m,t[0],0,y0+ih*.8,z+.003,.0075,P(0xf2efe6)); NITE.text(m,t[1],0,y0+.025,z+.003,.0055,P(0xd9b24a)); }
  else if(k==='botany'){ m.box(0,y0,z,iw,ih,.001,P(0xefe6d0),0,1); m.box(0,y0+.04,z+.001,.004,ih*.62,.001,P(0x3f6a3a),0,1); for(let i=0;i<5;i++){ const s=i%2?1:-1; m.blob(s*.045,y0+.08+i*ih*.12,z+.002,.04,.014,.002,P(0x5a8a4a),i,.1,0); }
    m.blob(0,y0+ih*.78,z+.002,.04,.04,.002,P([0xc84a6a,0xd9a62e,0x8a4a9a][floor(r()*3)]),5,.2,0); m.box(0,y0+.012,z+.002,iw*.6,.008,.001,P(0x6a5a4a),0,1); }
  else { m.box(0,y0,z,iw,ih,.001,P(0xe6dcc0),0,1); m.blob(-iw*.25,y0+ih*.45,z+.001,iw*.5,ih*.3,.002,P(0xc8b48a),4,.35,0); for(let i=1;i<4;i++) m.box(0,y0+ih*i/4,z+.002,iw,.002,.001,P(0xa89878),0,1); for(let i=1;i<4;i++) m.box(-iw+2*iw*i/4,y0,z+.002,.002,ih,.001,P(0xa89878),0,1);
    m.blob(iw*.6,y0+ih*.25,z+.003,.035,.035,.002,P(0x8a3a2a),6,0,0); m.box(iw*.6,y0+ih*.25-.045,z+.004,.003,.09,.001,P(0x2a2420),0,1); } }};
// an ice machine: steel, a hopper door, a scoop on a chain, ICE on the front, a green light that means it is thinking
FURN.nite_ice={w:.7,d:.65,h:1.6,front:.55,col:[[0,0,.35,.32,1.6]],light:()=>[[0,.4,1.45,.15,'cool',1.0]],build(m){ const S=FM.steel;
  m.box(0,0,0,.35,.08,.32,fc(0x2a2e34)); m.box(0,.08,0,.35,1.5,.32,S,0,63); m.box(0,.62,.322,.28,.32,.004,fc(0xc9ccd0,'GLOSS',{a:.4}),0,1); m.box(0,.95,.326,.18,.018,.01,FM.chrome,0,63);
  m.box(0,1.12,.322,.2,.16,.002,fc(0x2f5d8a),0,1); NITE.text(m,'ICE',0,1.16,.325,.018,FM.white); m.box(.24,1.42,.322,.03,.03,.003,{c:[.4,1,.6],m:MAT.GLOW,p:20},0,1);
  m.tube([.3,.98,.33],[.32,.72,.35],.003,3,FM.chrome); m.box(.32,.6,.35,.035,.1,.03,fc(0xd8dcdc,'GLOSS',{a:.6}),0,63); for(let i=0;i<5;i++) m.box(0,.2+i*.06,.323,.26,.008,.002,FM.dgrey,0,1); }};
// a snack machine: the glass front onto spiral rows of crisps, chocolate and biscuits (finished inside, so the glass shows them), the keypad, the flap
FURN.nite_vend={w:.9,d:.8,h:1.85,front:.6,col:[[0,0,.45,.4,1.85]],light:()=>[[-.08,.42,1.3,.3,'cool',1.3]],build(m,o,it,c){ const r=rg(c),B=fc(o.col||0x6a1f2e,'GLOSS',{a:.3}),In=fc(0x2a2e34),hw=.45,hd=.4,gx=-.08,gw=.31,y0=.5,y1=1.7,zi=-hd+.08;
  m.box(0,0,0,hw,1.85,hd,B,0,2|4|8|16); m.box(0,0,hd-.01,hw,y0,.01,B,0,1); m.box(0,y1,hd-.01,hw,1.85-y1,.01,B,0,1); m.box(-hw+(hw+gx-gw)/2,y0,hd-.01,(hw+gx-gw)/2,y1-y0,.01,B,0,1); m.box((gx+gw+hw)/2,y0,hd-.01,(hw-gx-gw)/2,y1-y0,.01,B,0,1);
  m.box(gx,y0,zi,gw,y1-y0,.002,In,0,1); for(const s of [-1,1]) m.box(gx+s*gw,y0,(zi+hd)/2,.002,y1-y0,(hd-zi)/2,In,0,s<0?4:8); m.box(gx,y1,(zi+hd)/2,gw,.002,(hd-zi)/2,{c:[.9,.95,1],m:MAT.GLOW,p:14},0,32); m.box(gx,y0,(zi+hd)/2,gw,.002,(hd-zi)/2,In,0,16);
  const PC=[0xc2452a,0x2f5a8a,0xe0b13a,0x3f8a4a,0x7a2a6a,0xf2efe6,0xd9792e]; for(let row=0;row<5;row++){ const y=y0+.06+row*.23; m.box(gx,y-.012,(zi+hd)/2,gw-.003,.012,(hd-zi)/2-.02,fc(0x8a9094),0,17);
    for(let i=0;i<5;i++){ const x=gx-gw+.07+i*(2*gw-.14)/4,col=fc(PC[(row*3+i+floor(r()*2))%PC.length]); for(let q=0;q<3;q++) m.box(x,y,hd-.08-q*.1,.045,.12+.03*(row%2),.016,col,(r()-.5)*.1,63); m.tube([x-.04,y+.04,zi+.04],[x-.04,y+.04,hd-.05],.004,3,FM.chrome); } }
  m.box(gx,y0,hd-.012,gw,y1-y0,.003,FM.clear,0,3); m.box(gx,.16,hd+.001,gw-.04,.18,.004,fc(0x1a1c1e),0,1); m.box(gx,.34,hd+.004,gw-.06,.02,.004,FM.chrome,0,63);
  const kx=(gx+gw+hw)/2; m.box(kx,1.3,hd+.001,.07,.2,.002,fc(0x1a1c1e),0,1); for(let i=0;i<9;i++) m.box(kx-.035+(i%3)*.035,1.34+floor(i/3)*.045,hd+.004,.012,.03,.003,FM.chrome,0,63); m.box(kx,1.18,hd+.002,.03,.05,.003,FM.chrome,0,63); m.box(kx,1.55,hd+.002,.06,.06,.002,{c:[.4,1,.6],m:MAT.GLOW,p:14},0,1); }};
// a baby's cot: white bars, a blanket, a knitted rabbit
FURN.nite_crib={w:.66,d:1.25,h:.95,col:[[0,0,.33,.62,.95]],build(m){ const W=fc(0xf2efe6,'GLOSS',{a:.2}),Bl=fc(0xa8c8e0,'CARPET');
  for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*.31,0,b*.6,.02,.95,.02,W,0,15); for(const b of [-1,1]){ m.box(0,.88,b*.6,.31,.05,.015,W,0,63); m.box(0,.25,b*.6,.31,.05,.015,W,0,63); for(let i=0;i<8;i++) m.box(-.26+i*.075,.3,b*.6,.008,.58,.008,W,0,15); }
  for(const a of [-1,1]){ m.box(a*.31,.88,0,.015,.05,.6,W,0,63); m.box(a*.31,.25,0,.015,.05,.6,W,0,63); for(let i=0;i<15;i++) m.box(a*.31,.3,-.54+i*.077,.008,.58,.008,W,0,15); }
  m.box(0,.25,0,.3,.07,.59,fc(0xf6f4ee)); m.box(0,.32,.15,.3,.03,.42,Bl,0,31); m.blob(.1,.37,-.35,.05,.06,.04,fc(0xe8d8c8,'CARPET'),3,.2,1); for(const s of [-1,1]) m.blob(.1+s*.025,.45,-.35,.012,.035,.01,fc(0xe8d8c8,'CARPET'),s+2,.1,0); }};
// a shower in a clear glass screen: the tiles, the shower head and the soap behind it show through
FURN.nite_shower={w:.92,d:.92,h:2.1,col:[[0,-.43,.46,.03,2.1],[-.43,0,.03,.46,2.1]],build(m){ const T=fc(0xe4ecec,'FLOOR',{p:3});
  m.box(0,0,0,.46,.06,.46,FM.porcelain); m.box(.44,.06,0,.004,1.9,.46,FM.clear,0,12); m.box(0,.06,.44,.46,1.9,.004,FM.clear,0,3); m.box(.44,.06,.44,.012,1.95,.012,FM.chrome,0,15);
  m.box(0,1.96,.44,.46,.012,.012,FM.chrome,0,63); m.box(.44,1.96,0,.012,.012,.46,FM.chrome,0,63); m.tube([-.35,1.95,-.4],[-.2,1.95,-.25],.012,4,FM.chrome);
  // (a chrome rail along the foot of each pane and a pull on the door, so you see the glass is there even head-on)
  m.box(0,.075,.44,.46,.01,.01,FM.chrome,0,63); m.box(.44,.075,0,.01,.01,.46,FM.chrome,0,63); m.box(.2,1.0,.455,.008,.16,.012,FM.chrome,0,63); m.cyl(-.2,1.9,-.25,.07,.06,.04,8,FM.chrome);
  m.cyl(-.42,1.05,-.42,.025,.025,.1,6,FM.chrome); m.box(-.25,1.25,-.445,.07,.012,.04,FM.chrome,0,63); m.box(-.28,1.262,-.445,.025,.02,.018,fc(0xe8b4b8),0,63); m.cyl(0,.061,0,.04,.04,.002,8,FM.chrome);
  m.box(0,.06,-.455,.46,2.0,.006,T,0,1); m.box(-.455,.06,0,.006,2.0,.46,T,0,4); }};

// a pair of brogues left outside a door to be polished, a note tucked into one
FURN.nite_shoes={w:.3,d:.32,h:.1,col:false,build(m,o){ const L=fc(o.col||0x4a2a1c,'GLOSS',{a:.5}),So=fc(0x1c1410); for(const s of [-1,1]){ const x=s*.068; m.box(x,0,.0,.044,.014,.13,So,0,63); m.blob(x,.045,.03,.046,.034,.1,L,s+3,.05,1); m.blob(x,.065,-.075,.042,.03,.05,L,s+5,.05,0); m.box(x,.09,-.06,.03,.004,.035,fc(0x2a1a12),0,16); }
  m.box(.068,.09,-.1,.025,.05,.002,FM.paper,.2,3); }};
// the drinks cabinet in a suite
NITE.cabMenu=c=>VL.menu('The drinks cabinet','Cut glass on a silver tray, and a little card with the prices written very small so as not to spoil the evening.',[VL.food('A glass of port',9,8,'Old, tawny and slow. It tastes of a library with the fire lit.'),VL.food('Brandy in a balloon glass',10,8,'You warm it in your hand the way they do in films. It takes longer than in films.'),
  VL.food('Half a bottle of champagne',24,14,'The cork goes off like a starting pistol and hits the ceiling rose, which has seen worse.'),VL.food('A box of violet creams',7,14,'Chocolates with sugared violets on top. They taste of a great-aunt’s handbag, in a good way.')]);
NITE.vendMenu=c=>VL.menu('Snack machine','It takes coins, refuses notes and keeps its own counsel.',[VL.food('Crisps, salt and vinegar',2,10,'The bag drops, hangs on the spiral for one terrible moment, then falls.'),VL.food('Chocolate bar',2,12,'Slightly bent by the drop. It tastes the same bent.'),
  VL.food('Shortbread fingers',2,10,'A packet that will not open, and then opens everywhere.'),VL.food('Can of lemonade',2,8,'Cold, with a dent in it from the machine’s enthusiasm.'),VL.buy('Travel toothbrush',3,'Brush, paste and a comb nobody uses',()=>'A travel toothbrush in a small plastic coffin.')]);
// the ice and vending alcove: a back-row bay open to the corridor for its first 1.75 m, the housekeeping store behind it (a door from the alcove)
NITE.alcove=(c,hall,rect,o={})=>{ const Y=NITE.SAY.hotel,[X0,Z0,X1,Z1]=rect,fr=Z0>=c.R(hall).z1-.01,ad=1.75,a0=fr?Z0:Z1-ad,a1=fr?Z0+ad:Z1,h=c.hour,staff=h>=7&&h<21;
  const al=c.room(X0,a0,X1,a1,{name:'ice and vending',floor:'bigtile',wall:o.wall||'cream',light:{kind:'tube',col:'cool',k:1.05,n:[1,1]}}); c.open(al,hall);
  const st=c.room(X0,fr?a1:Z0,X1,fr?Z1:a0,{name:'housekeeping store',floor:'lino',wall:'grey',light:{kind:'tube',col:'neutral',k:staff?1.0:.25,n:[1,1]}}),dX=X1-.62; c.link(st,al,{door:true,at:dX,w:.85});
  const bw=fr?'front':'back',zw=fr?a1:a0,tA=x=>VL.tOf(c,al,bw,x,zw),ice=c.fit('nite_ice',al,bw,tA(X0+.6),{}),vend=c.fit('nite_vend',al,bw,tA(X0+1.55),{});
  if(ice) VL.lookAt(c,ice,'Fill the ice bucket',Y.ice,{d:.4,sfx:'clank'}); if(vend) VL.on(c,vend,'Use the snack machine',{d:.45,menu:NITE.vendMenu(c)});
  NITE.sign(c,al,bw,tA(X0+1.05),min(2.15,c.H-.5),'ICE & SNACKS',{px:.018,col:0x1c1c1e,ink:0xd9b24a});
  // the store: shelves of towels and loo rolls, a laundry trolley
  const sh=VL.store(c,st,{goods:'folded',max:2,crates:0}),S=c.R(st); c.tryPut('trolley',(S.x0+S.x1)/2-.3,(S.z0+S.z1)/2,PI/2,{kind:'clean'}); if(sh.length) VL.lookAt(c,sh[0],'Look at the supplies',Y.supplies,{d:.45});
  if(staff&&c.chance(.45)){ const p=VL.spot(c,st); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Chambermaid',look:PEDLOOK.nite_maid,lines:Y.maid,pose:'work'}); }
  // who is at the machines: at night somebody in a robe after ice; in the day, now and then, a child at the snack machine
  const sp=it=>{ if(!it) return null; const [x,z]=VL.front(c,it,.55),[x2,z2]=c.at(it,.5,(it.o.d??it.F.d)/2+.5); return c.canStand(x2,z2)?[x2,z2]:c.canStand(x,z)?[x,z]:null; };
  if((h>=20||h<2)&&ice&&c.chance(.5)){ const hz=fr?a0-.55:a1+.55; for(const x of [X0+2.45,X0+2.75,X0+2.15,X0+3.05]){ if(c.canStand(x,hz)){ c.npc({x,z:hz,yaw:atan2(ice.x-x,ice.z-hz),role:'Guest',look:PEDLOOK.nite_gown,lines:Y.icegown}); break; } } }
  else if(h>=9&&h<19&&c.chance(.35)){ const p=sp(vend); if(p) c.npc({x:p[0],z:p[1],yaw:vend.yaw+PI,role:'Kid',dress:'kid',lines:Y.kid}); }
  return {al,st}; };

// ---------------------------------------------------------------- the plan every guest floor shares
// the corridor's two walls, on the facade's bay lines either side of the middle of the depth
NITE.hz=c=>{ const m=(c.z0+c.z1)/2; return [c.snapZ(m-1.5),c.snapZ(m+1.5)]; };
// a..b cut at the facade's bay lines (rooms one bay wide), no piece narrower than min
NITE.bays=(c,a,b,min=2.3)=>{ const out=[a]; for(const x of (c.bayX?c.bayX():[]).slice().sort((p,q)=>p-q)) if(x-out[out.length-1]>=min&&b-x>=min) out.push(x); out.push(b); return out; };
// a numbered door off the corridor that you can knock on (side: the corridor's wall it is in)
NITE.door=(c,hall,side,x,num,lines,o={})=>{ const r=c.R(hall),it=c.hang('nite_door',hall,side,VL.tOf(c,hall,side,x,side==='back'?r.z0:r.z1),0,{num,col:o.col??0x5a3a26,dnd:o.dnd}); if(!it) return null;
  const [px,pz]=c.at(it,0,.5); c.occ.push({x:px,z:pz,hx:.46,hz:.45,yaw:it.yaw,it}); const L=o.dnd&&o.dndLines?o.dndLines:lines; let i=c.ri(0,L.length-1);
  c.use(px,pz,{label:o.label||'Knock on '+num,r:1.1,it,act(){ sfx.thump(undefined,0,0,.25); i=(i+1)%L.length; const s=L[i]; UI.say('',typeof s==='function'?s():s,3400); }}); return it; };
// a shower in a corner of a bathroom, turned so its glass faces the room, with the wet floor kept clear of other fixtures
NITE.shower=(c,id,cor)=>{ const r=c.R(id),e=WALL_T/2+.04,x=cor[1]==='l'?r.x0+.46+e:r.x1-.46-e,z=cor[0]==='b'?r.z0+.46+e:r.z1-.46-e,yaw={bl:0,br:-PI/2,fl:PI/2,fr:PI}[cor];
  const s=c.tryPut('nite_shower',x,z,yaw); if(s) c.put('nite_wet',x,z,0,{}); return s; };
// a guest room off the corridor: a little hall inside the door with the bathroom beside it, then the bedroom and its window.
// rect [x0,z0,x1,z1] touches the corridor. o: {num, type: 'double'|'twin'|'single'|'family', right (the bathroom's side), wall, floor,
// cover, curtain, who: 'maid'|'guest'|'sleeper'}
NITE.hroom=(c,hall,rect,o={})=>{ const Y=NITE.SAY.hotel,[X0,Z0,X1,Z1]=rect,W=X1-X0,fr=Z0>=c.R(hall).z1-.01,rt=!!o.right,nw=min(1.8,W-1.5),nd=2.3,cor=(fr?'b':'f')+(rt?'r':'l'),T=o.type||'double';
  // (the lights are on while somebody is up in the room; asleep, or out, they are off; the telly is on of an evening and first thing, for a guest who is in)
  const up=o.who==='guest'||o.who==='maid',tv=o.who==='guest'&&(c.hour>=18||c.hour<10);
  const RO={name:'Room '+o.num,floor:o.floor||'carpet',wall:o.wall||'cream',light:{kind:'pendant',col:'warm',k:up?.95:.1,n:[1,1],shade:0xd9c3a0}};
  const cv=VL.carve(c,cor,nw,nd,RO,{name:'bathroom',floor:'tile',wall:'white',light:{kind:'bulb',col:'neutral',k:up?1.1:.1,n:[1,1]}},rect),B=c.R(cv.beside),N=c.R(cv.nook),Rm=c.R(cv.rest),dx=(B.x0+B.x1)/2,hr=c.R(hall),hs=fr?'front':'back';
  c.link(cv.beside,hall,{door:true,at:dx,w:.9}); c.link(cv.nook,cv.beside,{door:true,w:.72,at:fr?N.z0+.62:N.z1-.62});
  NITE.sign(c,hall,hs,VL.tOf(c,hall,hs,dx+(rt?.76:-.76),fr?hr.z1:hr.z0),1.5,String(o.num),{px:.012,col:0xb08a3a,ink:0x2b2b2d});
  // the bathroom: a shower in the far corner, the toilet and basin where they go
  NITE.shower(c,cv.nook,(fr?'f':'b')+(rt?'r':'l')); NITE.wc(c,cv.nook,Y.bath,'Wash your face');
  // the beds, heads against the party wall on the bathroom's side (the other wall when that one will not take them): a double (a double
  // or a family room), two singles with a nightstand between them (a twin) or one single (a single room); lamps either side
  const bw=T==='twin'||T==='single'?.95:1.5,bo={w:bw,cover:o.cover??0x8a3f4a,sheet:0xf6f4ee},bs=rt?'right':'left',os=rt?'left':'right',ts=T==='twin'?[.25,.75]:T==='single'?[.62]:[.5]; let beds=[];
  for(const s of [bs,os]){ beds=ts.map(t=>c.fit('bed',cv.rest,s,t,bo)).filter(Boolean); if(beds.length===ts.length) break; for(const b of beds) c.drop(b); beds=[]; }
  if(!beds.length){ const b=c.fit('bed',cv.rest,bs,.5,bo)||c.fit('bed',cv.rest,os,.5,bo); if(b) beds.push(b); }
  const bed=beds[0]||null; let ns=null,dr=null,arm=null,dch=null,crib=null;
  if(bed){ const ez=fr?Z1:Z0,keep=q=>{ if(q&&(!ns||abs(q.z-ez)>abs(ns.z-ez))) ns=q; };
    if(beds.length>1){ const [hx,hz]=c.at(beds[0],0,-2.08/2+.22),mx=(beds[0].x+beds[1].x)/2+hx-beds[0].x,mz=(beds[0].z+beds[1].z)/2+hz-beds[0].z; keep(c.tryPut('nightstand',mx,mz,bed.yaw,{lamp:true})); for(const b of beds) VL.above(c,b,'picture',1.3,{w:.55,h:.42}); }
    else { for(const s of [-1,1]){ const [x,z]=c.at(bed,s*(bw/2+.3),-2.08/2+.22); keep(c.tryPut('nightstand',x,z,bed.yaw,{lamp:s<0||bw>1})); } VL.above(c,bed,'picture',1.3,{w:bw>1?.9:.6,h:.5}); }
    const bz=beds.reduce((a,b)=>a+b.z,0)/beds.length,oside=VL.sideOf(bed)==='left'?'right':'left',t=VL.tOf(c,cv.rest,oside,0,bz); dr=W>=3.2?c.fit('dresser',cv.rest,oside,t,{w:1.0}):null; c.hang('tvwall',cv.rest,oside,t,dr?1.15:1.2,{w:.9,tint:[.75,.85,1],off:!tv});
    if(dr){ const [qx,qz]=c.at(dr,0,.52); dch=c.tryPut('chair',qx,qz,dr.yaw+PI,{into:dr,col:0x6b4630}); VL.on(c,dr,'Open the minibar',{d:.45,menu:NITE.miniMenu(c)}); }
    const xo=oside==='left'?X0+.62:X1-.62,ze=fr?Z1-.66:Z0+.66,fa=atan2((X0+X1)/2-xo,(Rm.z0+Rm.z1)/2-ze);
    // the window corner: an armchair; in a single room a writing table there instead; in a family room the baby's cot by the bed
    if(T==='single'){ const dk=c.tryPut('desk',xo+(oside==='left'?.1:-.1),fr?Z1-.42:Z0+.42,fr?PI:0,{w:.95,d:.5,col:0x5a3a26,drawers:false}); if(dk){ const [qx,qz]=c.at(dk,0,.55); arm=c.tryPut('chair',qx,qz,dk.yaw+PI,{into:dk,col:0x6b4630});
        c.build(m=>{ const [px,pz]=c.at(dk,-.2,0); m.box(px,.76,pz,.13,.006,.09,FM.paper,dk.yaw+.2,63); m.box(px+.02,.766,pz,.1,.004,.07,fc(0xe8e0cc),dk.yaw+.1,16); }); VL.lookAt(c,dk,'Read the hotel notepaper',Y.notepaper,{d:.5}); } }
    else arm=c.tryPut('armchair',xo,ze,fa,{col:o.arm??0x41594a});
    if(T==='family'){ for(const [lx,lz] of [[bw/2+.45,.35],[-(bw/2+.45),.35],[bw/2+.45,.75],[-(bw/2+.45),.75]]){ const [x,z]=c.at(bed,lx,lz); crib=c.tryPut('nite_crib',x,z,bed.yaw,{}); if(crib) break; }
      if(crib) VL.lookAt(c,crib,'Look in the cot',Y.cot,{d:.4}); }
    c.tryPut('nite_case',VL.sideOf(bed)==='left'?X0+1.6:X1-1.6,fr?Z1-.42:Z0+.42,fr?PI:0,{col:c.pick([0x23304a,0x6a2a28,0x2f4a3a,0x8a6646])});
    if(ns&&abs(ns.z-ez)>1.5&&o.who!=='sleeper') VL.lookAt(c,ns,'Pick up the telephone',Y.phone,{d:.4}); }
  // the wardrobe in the little hall, clear of both doorways; the window; the curtains
  c.fit('wardrobe',cv.beside,rt?'left':'right',VL.tOf(c,cv.beside,rt?'left':'right',0,fr?Z0+1.3:Z1-1.3),{w:.8});
  VL.look(c,(X0+X1)/2,fr?Z1-1.0:Z0+1.0,'Look out of the window',Y.view,{r:1.0}); NITE.drape(c,[cv.rest],o.curtain??0x6a2a28,[],!c.night);
  // who is in
  if(bed&&o.who==='maid'){ for(const s of [1,-1]){ const [x,z]=c.at(bed,s*(bw/2+.47),.25); if(!c.canStand(x,z)) continue; c.npc({x,z,yaw:atan2(bed.x-x,bed.z-z),role:'Chambermaid',look:PEDLOOK.nite_maid,lines:Y.maid,pose:'work'}); break; } }
  else if(bed&&o.who==='sleeper'){ c.sit(bed,0,{role:'Guest',dress:'pyjamas',lines:Y.sleepy,pose:'lie'}); if(beds[1]&&c.chance(.6)) c.sit(beds[1],0,{role:'Guest',dress:'pyjamas',lines:Y.sleepy2,pose:'lie'}); }
  else if(o.who==='guest'){ if(arm||dch) c.sit(arm||dch,0,{role:'Guest',look:PEDLOOK.nite_gown,lines:Y.guest});
    if(T==='family'&&bed){ for(const s of [1,-1]){ const [x,z]=c.at(bed,s*(bw/2+.45),1.35); if(c.canStand(x,z)){ c.npc({x,z,yaw:atan2(bed.x-x,bed.z-z),role:'Kid',dress:'kid',lines:Y.kid}); break; } } } }
  VL.seats(c,[...beds,arm,dch].filter(Boolean));
  return {bed,dr,arm,beside:cv.beside,rest:cv.rest,door:dx}; };
// a suite two bays wide (the third floor's front row): a sitting room off the corridor and, through a door in the party wall, a
// dressing hall with the wardrobe and the bedroom beyond it, with its bathroom (a bath) off the bedroom. rect [x0,z0,x1,z1] touches
// the corridor. o: {num, name, mid (the bay line between the two halves), right (the bedroom's side, default true), floor, wall,
// cover, curtain, who: 'maid'|'guest'|'sleeper'}
NITE.hsuite=(c,hall,rect,o={})=>{ const Y=NITE.SAY.hotel,[X0,Z0,X1,Z1]=rect,D=Z1-Z0,hr=c.R(hall),fr=Z0>=hr.z1-.01,rt=o.right!==false,xm=o.mid??(X0+X1)/2,h=c.hour,hs=fr?'front':'back';
  // u runs across the sitting room from its outer wall, v from the corridor wall towards the window
  const zc=fr?Z0:Z1,iv=fr?1:-1,V=v=>zc+iv*v,sx0=rt?X0:xm,sx1=rt?xm:X1,W=sx1-sx0,BW=rt?X1-xm:xm-X0,U=u=>rt?sx0+u:sx1-u,yU=rt?PI/2:-PI/2,yV=fr?0:PI,ow=rt?'left':'right',pw=rt?'right':'left',fl=o.floor||'greencarpet';
  const nm=o.name?o.name[0]+o.name.slice(1).toLowerCase()+' Suite':'Suite '+o.num;
  const up=o.who==='guest'||o.who==='maid',tv=o.who==='guest'&&(h>=18||h<10);
  const sit=c.room(sx0,Z0,sx1,Z1,{name:nm,floor:fl,wall:o.wall||'cream',light:{kind:'pendant',col:'warm',k:up?.95:.1,n:[1,2],shade:0xd9c3a0}}),dx=U(.8);
  c.link(sit,hall,{door:true,at:dx,w:1.0}); NITE.sign(c,hall,hs,VL.tOf(c,hall,hs,dx+(rt?1.05:-1.05),fr?hr.z1:hr.z0),1.5,(o.name?o.name+' ':'')+'SUITE',{px:.011,col:0xb08a3a,ink:0x2b2b2d});
  const nw=min(2.1,BW-1.15),cv=VL.carve(c,(fr?'b':'f')+(rt?'r':'l'),nw,2.5,{name:'bedroom',floor:fl,wall:o.bwall||'rose',light:{kind:'pendant',col:'warm',k:up?.9:.1,n:[1,1],shade:0xd9c3a0}},
    {name:'bathroom',floor:'checker',wall:'white',light:{kind:'bulb',col:'neutral',k:up?1.1:.1,n:[1,1]}},[rt?xm:X0,Z0,rt?X1:xm,Z1]),N=c.R(cv.nook);
  c.link(cv.beside,sit,{door:true,w:.9,at:V(1.4)}); c.link(cv.nook,cv.rest,{door:true,w:.75,at:rt?N.x0+.45:N.x1-.45});
  // the bathroom: the bath across the corridor end with its taps on the far wall (stepped into from its side, so no room kept at its
  // foot), the toilet along the far wall from it and the basin opposite, by the door; a shower in the corner instead when that will not
  // go; a mat and a towel; the dressing hall's wardrobe
  const nk=cv.nook,far=rt?'right':'left',near=rt?'left':'right',m1=fr===rt; let bt=null,to=null,ba=null;
  for(const t of m1?[.18,.2,.22]:[.82,.8,.78]){ bt=c.fit('bath',nk,far,t,{front:0}); if(bt) break; }
  if(bt){ for(const t of m1?[.53,.56,.6,.5,.64]:[.47,.44,.4,.5,.36]){ to=c.fit('toilet',nk,far,t,{}); if(to) break; }
    for(const t of [.5,.47,.53,.44,.56]){ ba=c.fit('basin',nk,near,t,{}); if(ba) break; } }
  if(!bt||!to||!ba){ for(const q of [ba,to,bt]) if(q) c.drop(q); bt=null; NITE.shower(c,nk,(fr?'f':'b')+(rt?'r':'l')); const g=VL.wc(c,nk,{lines:false}); to=g.toilet||null; ba=g.basin||null; }
  else { VL.above(c,ba,'mirror',1.15,{w:.5,h:.6}); const mx=bt.x-(rt?.25:-.25),mz=bt.z+iv*.6; c.put('rug',mx,mz,0,{w:.7,d:.4,col:0xf4f2ec});
    c.build(m=>{ const T=fc(0xf4f2ec,'CARPET'),tx=bt.x+(rt?.3:-.3),rz=bt.z+iv*.39; m.box(tx,.36,rz+iv*.02,.15,.22,.012,T,0,63); m.box(tx,.585,rz-iv*.04,.15,.012,.07,T,0,63); }); }
  if(ba) VL.lookAt(c,ba,'Wash your face',Y.bath); else if(to) VL.lookAt(c,to,'Look around',VL.SAY.loo);
  c.fit('wardrobe',cv.beside,fr?'back':'front',.5,{w:.9,col:0xe9e1d2});
  // the bedroom: a big bed with its head to the outside wall (the party wall if that will not take it), a lamp either side, the dressing
  // table on the party wall when the room is wide enough, the window
  const bs=rt?'right':'left',bp=rt?'left':'right',bo={w:1.6,cover:o.cover??0x9a7a3a,sheet:0xf6f4ee},bed=c.fit('bed',cv.rest,bs,fr?.55:.45,bo)||c.fit('bed',cv.rest,bp,fr?.55:.45,bo);
  if(bed){ for(const s of [-1,1]) c.tryPut('nightstand',...c.at(bed,s*1.1,-2.08/2+.22),bed.yaw,{lamp:true}); VL.above(c,bed,'picture',1.3,{w:1.0,h:.55}); }
  const dt=BW>=3.25&&bed&&VL.sideOf(bed)===bs?c.fit('dresser',cv.rest,bp,VL.tOf(c,cv.rest,bp,xm,V(3.72)),{w:1.0,mirror:true,stuff:false}):null;
  if(dt){ c.put('flowers',...c.at(dt,.3,0),0,{y:.84}); c.build(m=>{ const [x,z]=c.at(dt,-.25,.02); m.cyl(x,.845,z,.05,.05,.05,10,fc(0xe8b4b8,'GLOSS',{a:.5})); m.box(x+.02,.845,z,.07,.004,.05,FM.paper,dt.yaw+.3,16); }); }
  VL.look(c,rt?xm+.7:xm-.7,V(D-.7),'Look out of the window',Y.view,{r:1.0}); NITE.drape(c,[sit,cv.rest],o.curtain??0x2f4a3a,[],!c.night);
  // the sitting room: the drinks cabinet by the door, the sofa facing the television across a low table (on the outside wall, or the
  // party wall when the outside wall is all window), an armchair at the end of the table, the telephone on a side table, a table for
  // two in the window, a standard lamp
  const cab=c.fit('dresser',sit,fr?'back':'front',VL.tOf(c,sit,fr?'back':'front',U(2.25),zc),{w:1.1,col:0x4a2a1c,stuff:false});
  if(cab){ c.build(m=>{ const [x,z]=c.at(cab,-.2,-.02); m.box(x,.845,z,.24,.012,.13,FM.brass,cab.yaw,63); for(let i=0;i<3;i++){ const [bx,bz]=c.at(cab,-.36+i*.12,-.02); m.cyl(bx,.857,bz,.04,.032,.17,8,fc([0x6a2a28,0xd9a23a,0x5a2a1a][i],'GLOSS',{a:.75})); m.blob(bx,1.05,bz,.024,.024,.024,fc(0xd8e4e4,'GLOSS',{a:.8}),1,0,0); }
      for(const s of [.2,.33]){ const [gx,gz]=c.at(cab,s,.02); m.cyl(gx,.845,gz,.026,.032,.085,8,fc(0xd8e4e4,'GLOSS',{a:.8})); } });
    VL.on(c,cab,'Open the drinks cabinet',{d:.45,menu:NITE.cabMenu(c)}); }
  let so=c.fit('sofa',sit,ow,VL.tOf(c,sit,ow,rt?sx0:sx1,V(3.35)),{n:3,col:0x41594a}),onP=false,tb=null,arm=null,st=null;
  if(!so){ for(const v of [3.5,3.12]){ so=c.fit('sofa',sit,pw,VL.tOf(c,sit,pw,rt?sx1:sx0,V(v)),{n:3,col:0x41594a}); if(so) break; } onP=!!so; }
  if(so){ tb=c.tryPut('coffeetable',...c.at(so,0,.95),so.yaw,{into:so,w:1.1}); c.put('rug',...c.at(so,0,1.25),so.yaw,{w:2.6,d:2.3,col:0x6a1f2e});
    const tx=tb?tb.x:so.x,tz=tb?tb.z:so.z,ax=U(onP?W-1.45:1.45),az=V(1.8); arm=c.tryPut('armchair',ax,az,atan2(tx-ax,tz-az),{col:0x8a6646});
    // (the television goes on the wall the sofa faces, on the pier between the windows when that wall is mostly glass)
    const tw=onP?ow:pw,P=NITE.pier(c,sit,tw,so.x,so.z,1.0); if(P) c.hang('tvwall',sit,tw,VL.tOf(c,sit,tw,P.x,P.z),1.2,{w:P.w,tint:[.75,.85,1],off:!tv}); if(tb) c.put('flowers',...c.at(tb,.3,0),0,{y:.42});
    const so2={lamp:false,col:0x4a2a1c}; st=onP?(c.tryPut('nightstand',...c.at(so,1.36,-.25),so.yaw,so2)||c.tryPut('nightstand',...c.at(so,-1.36,-.25),so.yaw,so2)):c.tryPut('nightstand',U(.3),V(1.81),so.yaw,so2);
    if(st){ c.build(m=>{ const [px,pz]=c.at(st,0,.02); m.box(px,.56,pz,.08,.05,.06,fc(0x1c1c1e,'GLOSS',{a:.4}),st.yaw,63); m.box(px,.61,pz,.095,.025,.03,fc(0x1c1c1e,'GLOSS',{a:.4}),st.yaw,63); }); VL.lookAt(c,st,'Pick up the telephone',Y.phone,{d:.4}); } }
  if(tb) VL.lookAt(c,tb,'Read the card in the flowers',Y.suite,{d:.5});
  const dtb=c.tryPut('roundtable',U(onP?1.5:1.9),V(D-.7),0,{r:.4,cloth:0xf4f2ec,candle:h>=18||h<1}),dc=[];
  if(dtb) for(const s of [-1,1]){ const q=c.tryPut('dining',dtb.x+s*.78*(rt?1:-1),dtb.z,s<0?yU:yU+PI,{into:dtb,col:0x5a3a26,seat:0x6a1f2e}); if(q) dc.push(q); }
  c.tryPut('lamp',U(.35),V(D-.35),0,{shade:0xe9d8b8})||c.tryPut('lamp',U(W-.3),V(D-.3),0,{shade:0xe9d8b8});
  // who is in: the bed being made; a guest on the sofa; at dinner time the two of them at the table, room service beside them; asleep
  if(bed&&o.who==='maid'){ for(const s of [1,-1]){ const [x,z]=c.at(bed,s*1.27,.25); if(c.canStand(x,z)){ c.npc({x,z,yaw:atan2(bed.x-x,bed.z-z),role:'Chambermaid',look:PEDLOOK.nite_maid,lines:Y.maid,pose:'work'}); break; } } }
  else if(bed&&o.who==='sleeper') c.sit(bed,0,{role:'Guest',dress:'pyjamas',lines:Y.sleepy,pose:'lie'});
  else if(o.who==='guest'){ if(h>=18&&h<23&&dc.length===2){ c.sit(dc[0],0,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.suiteguest}); c.sit(dc[1],0,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.suitepair});
      const rs=c.tryPut('nite_rs',U(onP?.6:.75),V(D-1.75),yV,{}); if(rs) VL.lookAt(c,rs,'Lift the silver dome',Y.cloche,{d:.4}); }
    else if(so) c.sit(so,1,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.suiteguest}); }
  VL.seats(c,[so,arm,...dc,bed].filter(Boolean),.8);
  return {bed,sit,beside:cv.beside,rest:cv.rest,door:dx}; };

// where on a wall of a room something up to w wide can hang nearest to the point x,z (between its doors and windows, clear of them by the
// margins hang() wants): {x,z,w} on the wall's line, or null
NITE.pier=(c,room,side,x,z,w=1.0)=>{ const g=c.holesOn(room,side),vt=side==='left'||side==='right',f=q=>vt?g.toU(0,q):g.toU(q,0),u1=f(0),s=f(1)-u1,u0=g.toU(x,z);
  const H=g.holes.filter(q=>q.v0<1.95&&q.v1>1.15).sort((a,b)=>a.u0-b.u0); let a=.08,best=null;
  for(const q of [...H,{u0:g.L-.02,u1:g.L}]){ const b=q.u0-.06; if(b-a>=.5){ const ww=min(w,b-a-.02),m=min(max(u0,a+ww/2),b-ww/2); if(!best||abs(m-u0)<abs(best.m-u0)) best={m,w:ww}; } a=max(a,q.u1+.06); }
  if(!best) return null; const p=(best.m-u1)/s; return {x:vt?x:p,z:vt?p:z,w:best.w}; };
// club chairs round a low table (n: 2 facing across it, 3 with one at the end), set back for the knees; returns {table, chairs}
NITE.club=(c,x,z,r,col,n=2)=>{ const t=c.tryPut('coffeetable',x,z,r,{w:.8,d:.55,col:0x5a3a26}); if(!t) return null; const ch=[];
  for(const [lx,lz,a] of [[1.2,0,-PI/2],[-1.2,0,PI/2],[0,1.05,PI]].slice(0,n)){ const [ax,az]=c.at(t,lx,lz),q=c.tryPut('armchair',ax,az,r+a,{col,into:t}); if(q) ch.push(q); }
  if(!ch.length){ c.drop(t); return null; } return {table:t,chairs:ch}; };
// the linen room on a guest floor: shelves of folded sheets, the folding table, the washer, a laundry trolley and the housekeeping
// board; the strip light goes off when the last chambermaid does
NITE.linen=(c,hall,rect)=>{ const Y=NITE.SAY.hotel,h=c.hour,staff=h>=7&&h<21,id=VL.unit(c,hall,rect,{name:'linen room',floor:'lino',wall:'grey',light:{kind:'tube',col:'neutral',k:staff?1.0:.25,n:[1,1]}}),r=c.R(id);
  let hb=null; for(const [s,t] of [['left',.5],['right',.5],['back',.3],['back',.7],['front',.2],['front',.8]]){ hb=c.hang('noticeboard',id,s,t,1.2,{w:.9}); if(hb) break; }
  const sh=VL.store(c,id,{goods:'folded',max:2,crates:0}); c.tryPut('washer',r.x1-.45,(r.z0+r.z1)/2,-PI/2,{}); const t=c.tryPut('table',(r.x0+r.x1)/2,(r.z0+r.z1)/2+.1,0,{w:1.2,d:.7,col:0xe9e1d2});
  if(t) c.build(m=>{ for(let i=0;i<3;i++){ const [x,z]=c.at(t,-.35+i*.06,0); m.box(x,.76+i*.045,z,.2,.045,.15,fc(i%2?0xe8eef0:0xf6f4ee,'CARPET'),.05*i,63); } });
  for(const [x,z] of [[r.x0+.55,(r.z0+r.z1)/2+.95],[r.x0+.55,(r.z0+r.z1)/2-.95],[(r.x0+r.x1)/2-.9,(r.z0+r.z1)/2+1.1]]) if(c.tryPut('trolley',x,z,PI/2,{kind:'clean'})) break;
  if(sh.length) VL.lookAt(c,sh[0],'Look at the linen',Y.linen,{d:.45}); if(hb) VL.lookAt(c,hb,'Read the housekeeping board',Y.hkboard,{d:.6}); return {id,table:t}; };
// floors 1-5: a long carpeted corridor, the lift at one end and a window at the other, numbered doors either side. Each floor is its
// own (NITE.HF): the carpet, walls, runner and pictures, which kinds of room are open, a linen room or an ice and vending alcove in the
// last bay by the lift, and one thing in the corridor no other floor has. The third floor's front row is suites, two bays each.
NITE.hfloor=c=>{ const {x0,x1,z0,z1}=c,f=c.floor,h=c.hour,Y=NITE.SAY.hotel,k=c.core,[za,zb]=NITE.hz(c),day=h>=8&&h<20,night=h>=23||h<6,cap=()=>c.npcs.length<20,Q=NITE.HF[(f-1)%5];
  const hall=c.room(x0,za,x1,zb,{name:'corridor',floor:Q.floor,wall:Q.wall,light:{kind:'globe',col:'warm',k:night?.75:.95,n:[8,1]}});
  const S=c.room(k.x0,z0,x1,za,{name:'lift lobby',floor:Q.floor,wall:Q.wall,light:{kind:'globe',col:'warm',k:.9,n:[1,2]}}); c.open(S,hall);
  const bx=NITE.bays(c,x0,k.x0),fx=NITE.bays(c,x0,x1),nb=bx.length-1,nf=fx.length-1,svc=Q.svc&&nb>2?nb-1:-1,mk=f%2?'b':'f',mt=h>=9&&h<15,SN=['TOSCA','NORMA','AIDA','CARMEN','BOHEME'];
  // the front row's units: a bay each, or on the suite floor two bays each (an odd bay left at the lift end is an ordinary room)
  const fu=[]; if(Q.suites&&nf>=3){ let i=0; for(;i+2<=nf;i+=2) fu.push([fx[i],fx[i+2],fx[i+1]]); if(i<nf) fu.push([fx[i],fx[nf],null]); } else for(let i=0;i<nf;i++) fu.push([fx[i],fx[i+1],null]);
  const su=fu.map((u,i)=>u[2]!=null?i:-1).filter(i=>i>=0),ob0=[3,5,1,6,2][(f-1)%5]%nb,ob=ob0===svc?(ob0+2)%nb:ob0,of=su.length?su[(f+1)%su.length]:[5,2,6,1,4][(f-1)%5]%fu.length;
  const doors=[],rooms=[],art=[]; let tray=null;
  const who=side=>{ const made=mk===(side==='back'?'b':'f')&&mt; return [made,made?'maid':night?(c.chance(.6)?'sleeper':null):c.chance(.55)?'guest':null]; };
  const picture=(x,side)=>{ const a=c.hang('nite_art',hall,side,VL.tOf(c,hall,side,x,side==='back'?za:zb),1.35,{k:Q.art,n:art.length+f}); if(a) art.push(a); };
  const knock=(x,side,n)=>{ const d=NITE.door(c,hall,side,x,n,Y.knock,{dnd:c.chance(.22),dndLines:Y.dnd}); if(!d) return null; doors.push({d,x,side});
    if(!tray&&(h<11||h>=20)&&c.chance(.3)){ const hr=c.R(hall),tz=side==='back'?hr.z0+.28:hr.z1-.28; tray=c.tryPut('nite_tray',x+.78,tz,side==='back'?0:PI,{}); } return d; };
  const room=(r,side,n,i,type)=>{ const [made,w]=who(side),q=NITE.hroom(c,hall,r,{num:n,type,right:i%2===0,who:w,floor:Q.floor,wall:c.pick(Q.rw),cover:Q.cover,curtain:Q.curtain}); rooms.push({x:q.door,made,side}); };
  // the back row (odd numbers): the open room, the service bay by the lift, the other doors with a picture between each pair
  for(let i=0;i<nb;i++){ const r=[bx[i],z0,bx[i+1],za],n=f*100+2*i+1,xc=(bx[i]+bx[i+1])/2;
    if(i===svc){ if(Q.svc==='ice') NITE.alcove(c,hall,r,{wall:Q.wall}); else { const L=NITE.linen(c,hall,r); if(L.table&&mt) c.npc({x:L.table.x,z:L.table.z+.75,yaw:PI,role:'Chambermaid',look:PEDLOOK.nite_maid,lines:Y.maid,pose:'work'}); } continue; }
    if(i===ob){ room(r,'back',n,i,Q.ob); continue; }
    if(knock(xc+(i%2?-.55:.55),'back',n)) picture(xc+(i%2?.85:-.85),'back'); }
  // the front row (even numbers); on the suite floor each suite has its name by the door
  fu.forEach((u,i)=>{ const r=[u[0],zb,u[1],z1],n=f*100+2*fx.indexOf(u[0])+2,xc=(u[0]+u[1])/2;
    if(u[2]!=null){ const rt=i%2===0,nm=SN[i%SN.length];
      if(i===of){ const [made,w]=who('front'),q=NITE.hsuite(c,hall,r,{num:n,name:nm,mid:u[2],right:rt,who:w,floor:Q.floor,wall:c.pick(Q.rw),cover:Q.cover,curtain:Q.curtain}); rooms.push({x:q.door,made,side:'front'}); picture(u[2]+(rt?.95:-.95),'front'); return; }
      const x=rt?u[0]+.8:u[1]-.8; if(knock(x,'front',n)){ NITE.sign(c,hall,'front',VL.tOf(c,hall,'front',x+(rt?1.05:-1.05),zb),1.5,nm+' SUITE',{px:.011,col:0xb08a3a,ink:0x2b2b2d}); picture(u[2]+(rt?.95:-.95),'front'); } return; }
    if(i===of){ room(r,'front',n,i,Q.of); return; }
    if(knock(xc+(i%2?-.55:.55),'front',n)) picture(xc+(i%2?.85:-.85),'front'); });
  // the corridor: the floor's runner, little brass lights on the bay lines, two console tables with mirrors, the window seat at the end
  c.put('rug',(x0+x1)/2,(za+zb)/2,0,{w:x1-x0-1.4,d:1.3,col:Q.run}); const cx=[fx[2],fx[nf-2]].filter(x=>x!==undefined&&x>x0&&x<x1);
  for(const x of bx.slice(1,-1)) c.hang('nite_sconce',hall,'back',VL.tOf(c,hall,'back',x,za),1.62,{});
  for(const x of fx.slice(1,-1)) if(!cx.includes(x)) c.hang('nite_sconce',hall,'front',VL.tOf(c,hall,'front',x,zb),1.62,{});
  for(const x of cx){ const q=c.fit('nite_hall',hall,'front',VL.tOf(c,hall,'front',x,zb),{vase:Q.cover}); if(q) VL.above(c,q,'mirror',1.1,{w:.6,h:.75}); }
  const zm=(za+zb)/2,lz=(k.z1+za)/2,wa=[]; c.tryPut('roundtable',x0+1.0,zm,0,{r:.25,col:0x5a3a26}); for(const s of [-1,1]){ const q=c.tryPut('armchair',x0+.95,zm+s*.76,-PI/2+s*.12,{col:Q.run}); if(q) wa.push(q); }
  VL.look(c,x0+1.75,zm,'Look out of the window',Y.window,{r:1.0}); c.tryPut('bigplant',x1-.45,zb-.45,0,{}); c.tryPut('extinguisher',k.x0+.3,za-.25,0,{});
  NITE.sign(c,S,'left',.55,1.7,'ROOMS '+(f*100+1)+'-'+(f*100+2*nf),{px:.02,col:0x1c1c1e,ink:0xd9b24a});
  if(tray) VL.lookAt(c,tray,'Look at the tray',Y.tray,{d:.4}); if(art.length) VL.lookAt(c,art[(f*3)%art.length],'Look at the picture',Y.art[Q.art],{d:.55});
  // the thing this floor has that the others don't
  if(Q.extra==='luggage'){ const t=c.tryPut('luggage',x1-.4,lz,0,{}); if(t) VL.look(c,t.x-.85,t.z,'Look at the luggage trolley',Y.lug,{r:.85,it:t}); }
  else if(Q.extra==='shoes'){ const hr=c.R(hall); for(const D of doors){ const b=D.side==='back',sz=b?hr.z0+.16:hr.z1-.16,sx=D.x+.3,s=c.tryPut('nite_shoes',sx,sz,b?0:PI,{}); if(s){ VL.look(c,sx,b?sz+.6:sz-.6,'Look at the shoes',Y.shoes,{r:.8,it:s}); break; } } }
  else if(Q.extra==='settee'){ const t=c.tryPut('sofa',x1-.44,lz,-PI/2,{n:2,col:0x4a2a3a}); if(t){ wa.push(t); c.hang('nite_art',S,'right',VL.tOf(c,S,'right',x1,lz),1.4,{k:'opera',n:f+3,w:.7,h:.55}); } }
  else if(Q.extra==='plants'){ const p=[]; for(const [x,z] of [[x1-.42,lz+1.0],[x1-.42,lz-1.0],[k.x0+.42,lz+.9]]){ const q=c.tryPut('bigplant',x,z,0,{}); if(q) p.push(q); } if(p.length) VL.look(c,p[0].x-.75,p[0].z,'Look at the palms',Y.plants,{r:.85,it:p[0]}); }
  else if(Q.extra==='ship'){ const sh=c.tryPut('plinth',x1-.45,lz,-PI/2,{show:'ship'}); if(sh){ c.build(m=>{ const Br=FM.brass,y=.99,hh=.52; m.box(sh.x,y,sh.z,.27,hh,.27,FM.clear,0,31); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(sh.x+a*.265,y,sh.z+b*.265,.008,hh,.008,Br,0,15);
      for(const b of [-1,1]){ m.box(sh.x,y+hh-.008,sh.z+b*.265,.27,.008,.008,Br,0,63); m.box(sh.x+b*.265,y+hh-.008,sh.z,.008,.008,.27,Br,0,63); } }); VL.look(c,sh.x-.8,sh.z,'Look at the model ship',Y.ship5,{r:.85,it:sh}); } }
  // the housekeeping trolley outside the room being made up
  for(const R0 of rooms) if(R0.made){ const hr=c.R(hall),tz=R0.side==='back'?hr.z0+.36:hr.z1-.36; for(const dx of [1.25,-1.25,1.6,-1.6]){ const t=c.tryPut('trolley',R0.x+dx,tz,0,{kind:'clean'}); if(t){ VL.lookAt(c,t,'Take a tiny soap',Y.trolley,{d:.4}); break; } } }
  // people in the corridor
  const nw=h>=7&&h<23?1+(c.chance(c.busy)?1:0):0; for(let i=0;i<nw&&cap();i++){ const sp=VL.spot(c,hall,[x0+2,za+.5,k.x0-1,zb-.5]); if(sp) c.npc({x:sp[0],z:sp[1],role:'Guest',look:PEDLOOK.nite_guest,lines:Y.guest,pose:'wander',area:[x0+2,za+.45,x1-1,zb-.45]}); }
  if(h>=18&&h<21.5&&c.chance(.6)) for(const dx of [.75,1.5]){ const x=k.x0+dx,z=za-.55; if(c.canStand(x,z)) c.npc({x,z,yaw:PI,role:'Guest',look:PEDLOOK.nite_guest,lines:['We’re going up to the Belvedere. He says it’s for the view. It is not for the view.','Dinner at eight. It’s ten to. The lift is on the ground floor, thinking.','Do I look all right? Don’t answer. The lift has a mirror. The lift will tell me.']}); }
  if(h>=18&&h<23&&doors.length&&c.chance(.75)){ const D=doors[(f*3)%doors.length],hr=c.R(hall),tz=D.side==='back'?hr.z0+.4:hr.z1-.4,t=c.tryPut('nite_rs',D.x-1.2,tz,0,{})||c.tryPut('nite_rs',D.x+1.2,tz,0,{});
    if(t){ VL.lookAt(c,t,'Lift the silver dome',Y.cloche,{d:.4}); const sx=t.x<D.x?-1:1; for(const [u,v] of [[.8,.05],[.85,.2],[.8,.35]]){ const wx=t.x+sx*u,wz=D.side==='back'?tz+v:tz-v; if(c.canStand(wx,wz)){ c.npc({x:wx,z:wz,yaw:-sx*PI/2,role:'Waiter',label:'Talk to the room-service waiter',look:PEDLOOK.nite_waiter,lines:Y.waiter}); break; } } } }
  if(night&&c.chance(.7)&&cap()){ const sp=VL.spot(c,hall,[x0+2,za+.5,k.x0-1,zb-.5]); if(sp) c.npc({x:sp[0],z:sp[1],yaw:c.rr(-PI,PI),role:'Guest',look:PEDLOOK.nite_gown,lines:Y.gown}); }
  if(h>=14&&h<19&&c.chance(.45)){ const [bx2,bz2]=[k.x0-.9,za+.6]; if(c.canStand(bx2,bz2)) c.npc({x:bx2,z:bz2,yaw:PI/2,role:'Bellboy',look:PEDLOOK.nite_bell,lines:Y.bell}); }
  if(wa.length&&day&&c.chance(.35)) c.sit(wa[0],0,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.guest});
  VL.seats(c,wa);
  c.way(); };

// ---------------------------------------------------------------- the ground floor
// the lobby across the middle and right (reception facing the main door, a ring of columns round the lilies, the concierge
// and the bell trolley by the far door, the lift at the back), the dining room and its own street door on the left with the
// kitchen behind it, and a strip of back rooms: the cloakrooms, the office behind reception, left luggage and the staff room
NITE.hotel0=c=>{ const {x0,x1,z0,z1}=c,h=c.hour,Y=NITE.SAY.hotel,k=c.core,cap=()=>c.npcs.length<24,late=h>=23||h<6,day=h>=7&&h<23,meal=NITE.meal(h);
  const xR=c.snapX(x0+9.75),xL=c.snapX(xR+3.33),xO=c.snapX(xL+6.67),xG=c.snapX(xO+3.33),zb=c.snapZ(z0+2.75),zk=c.snapZ(z0+5.75),xW=(xR+xL)/2,xc=(xL+xO)/2,za=(zk+z1)/2-.4;
  const lob=c.room(xR,zb,x1,z1,{name:'lobby',floor:'terrazzo',wall:'cream',light:{kind:'spot',col:'warm',k:late?.8:1.05,n:[7,4]}});
  const res=c.room(x0,zk,xR,z1,{name:'dining room',floor:'oak',wall:'sage',light:{kind:'pendant',col:'warm',k:1.0,n:[3,3],shade:0x2f4a3a}});
  const kit=c.room(x0,z0,xR,zk,{name:'kitchen',floor:'tile',wall:'white',light:{kind:'tube',col:'neutral',k:late?.7:1.25,n:[4,2]}});
  const lad=c.room(xR,z0,xW,zb,{name:'Ladies',floor:'checker',wall:'rose',light:{kind:'bulb',col:'warm',k:1.0,n:[1,1]}}),gen=c.room(xW,z0,xL,zb,{name:'Gentlemen',floor:'checker',wall:'sky',light:{kind:'bulb',col:'warm',k:1.0,n:[1,1]}});
  const off=c.room(xL,z0,xO,zb,{name:'office',floor:'greycarpet',wall:'cream',light:{kind:'pendant',col:'warm',k:1.0,n:[2,1]}});
  const lug=c.room(xO,z0,xG,zb,{name:'luggage room',floor:'lino',wall:'grey',light:{kind:'bulb',col:'neutral',k:1.0,n:[1,1]}});
  const stf=c.room(xG,z0,k.x0,zb,{name:'staff room',floor:'lino',wall:'butter',light:{kind:'tube',col:'neutral',k:1.0,n:[1,1]}});
  const S=c.room(k.x0,z0,x1,zb,{name:'lift lobby',floor:'terrazzo',wall:'cream',light:{kind:'globe',col:'warm',k:.9,n:[1,1]}}); c.open(S,lob);
  c.link(res,lob,{at:za,w:1.6}); c.link(kit,res,{at:xR-1.5,door:true,w:1.0}); c.link(lad,lob,{door:true,w:.8}); c.link(gen,lob,{door:true,w:.8});
  c.link(off,lob,{at:xO-.62,door:true}); c.link(lug,lob,{at:(xO+xG)/2,door:true}); c.link(stf,lob,{at:xG+.62,door:true});
  const SG={px:.02,col:0x1c1c1e,ink:0xd9b24a}; NITE.over(c,lob,'back',(xR+xW)/2,'LADIES',SG); NITE.over(c,lob,'back',(xW+xL)/2,'GENTLEMEN',SG); NITE.over(c,lob,'left',za,'DINING ROOM',SG); NITE.over(c,res,'right',za,'LOBBY',SG);
  NITE.drape(c,[lob,res],0x6a1f2e,[],true);
  // ---- reception: a long desk facing the main door, the pigeonholes, three clocks and the name behind it
  const zr=zb+1.45,rA=c.tryPut('reception',xc-1.3,zr,0,{w:2.6,col:0x4a2a1c,bell:false}),rB=c.tryPut('reception',xc+1.3,zr,0,{w:2.6,col:0x4a2a1c});
  const pg=c.hang('nite_pigeons',lob,'back',VL.tOf(c,lob,'back',xc-1.25,zb),1.0,{w:1.8}); if(pg) VL.look(c,xc-1.25,zr+.9,'Look at the pigeonholes',Y.pigeons,{r:1.0});
  const ck=[]; for(const [x,lab] of [[xc+.35,'CINDER BAY'],[xc+1.05,'THE MAINLAND'],[xc+1.75,'ELSEWHERE']]){ const t=VL.tOf(c,lob,'back',x,zb),q=c.hang('clock',lob,'back',t,1.8,{}); if(q){ ck.push(q); NITE.sign(c,lob,'back',t,1.6,lab,{px:.0085,col:0xf1efe9,ink:0x2b2b2d}); } }
  if(ck.length) VL.look(c,xc+1.05,zr+.9,'Look at the clocks',Y.clocks,{r:1.0});
  NITE.sign(c,lob,'back',VL.tOf(c,lob,'back',xc,zb),2.2,'HOTEL MAREMOTO',{px:.03,col:0x1c1c1e,ink:0xd9b24a,rim:0xd9b24a});
  if(rA){ c.build(m=>{ const [bx,bz]=c.at(rA,-.85,.2); m.box(bx,1.13,bz,.17,.012,.12,fc(0x6a1f2e),.15,63); m.box(bx-.08,1.142,bz,.075,.004,.1,FM.paper,.15,16); m.box(bx+.08,1.142,bz,.075,.004,.1,FM.paper,.15,16); }); VL.look(c,...c.at(rA,-.85,.95),'Sign the guest book',Y.book,{r:.9}); }
  if(rB) VL.look(c,...c.at(rB,1.0,.95),'Ring the bell',Y.ding,{r:.9,sfx:'ping'});
  // ---- the colonnade round the lilies, two chandeliers
  const xm=(xO+xG)/2,zm=(zk+c.snapZ(zk+6))/2; for(const x of [xL,xO,xG]) for(const z of [zk,c.snapZ(zk+6)]) c.tryPut('nite_column',x,z,0,{});
  const ot=c.tryPut('nite_ottoman',xm,zm,0,{col:0x6a1f2e}); if(ot) VL.look(c,xm,zm-1.35,'Smell the lilies',Y.lilies,{r:.9});
  c.put('nite_chand',xm,zm,0,{y:c.H-1.05}); c.put('nite_chand',xc,zm,0,{y:c.H-1.05,n:10,r:.5});
  // ---- the lounge on the left: a sofa and chairs by the dining-room wall, two chairs by the window
  const sofa=c.fit('sofa',lob,'left',VL.tOf(c,lob,'left',xR,zk+.9),{n:3,col:0x6a1f2e}); let lt=null; const la=[];
  if(sofa){ c.tryPut('coffeetable',...c.at(sofa,0,.95),sofa.yaw,{into:sofa,w:1.1}); c.put('rug',...c.at(sofa,0,1.2),sofa.yaw,{w:2.6,d:2.2,col:0x2f3d55});
    for(const s of [-.62,.62]){ const [ax,az]=c.at(sofa,s,2.0),q=c.tryPut('armchair',ax,az,sofa.yaw+PI,{col:0x41594a}); if(q) la.push(q); } lt=c.tryPut('lamp',...c.at(sofa,-1.5,-.05),0,{}); }
  const gw=NITE.club(c,xR+1.8,z1-1.45,0,0x6a1f2e,2); if(gw) la.push(...gw.chairs);
  // ---- a writing desk at the front window, the model ship, palms
  const wd=NITE.desk(c,xc+1.65,z1-.72,PI,{w:1.2,col:0x5a3a26,pc:0,chair:'chair'});
  const sh=c.tryPut('plinth',x1-.5,zb+.75,-PI/2,{show:'ship'}); if(sh){ c.build(m=>{ const Br=FM.brass,y=.99,hh=.52; m.box(sh.x,y,sh.z,.27,hh,.27,FM.clear,0,31); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(sh.x+a*.265,y,sh.z+b*.265,.008,hh,.008,Br,0,15);
    for(const b of [-1,1]){ m.box(sh.x,y+hh-.008,sh.z+b*.265,.27,.008,.008,Br,0,63); m.box(sh.x+b*.265,y+hh-.008,sh.z,.008,.008,.27,Br,0,63); } }); VL.lookAt(c,sh,'Look at the model ship',Y.ship,{d:.45}); }   // in its glass case
  for(const [x,z] of [[xL+.4,zb+.45],[xO+.45,zb+.45],[xR+.45,z1-.45],[xL-.5,z1-.45],[x1-.45,z1-.45]]) c.tryPut('bigplant',x,z,0,{});
  // ---- the concierge and the bell trolley by the far door
  const zq=c.snapZ((zb+z1)/2+.1),cd=c.tryPut('reception',x1-1.55,zq,-PI/2,{w:1.4,col:0x4a2a1c,bell:false}); if(cd){ const [px,pz]=c.at(cd,0,.425); c.put('nite_sign',px,pz,cd.yaw,{y:.68,text:'CONCIERGE',px:.02,col:0x1c1c1e,ink:0xd9b24a}); }
  const tr=c.tryPut('luggage',x1-1.6,c.snapZ(zq+3)+.8,0,{});
  // ---- the dining room: round tables in white, the maître d’ at his lectern by the arch, the buffet on the kitchen wall
  const lec=c.tryPut('lectern',xR-1.0,za+1.35,PI/2,{}); const buf=c.fit('nite_buffet',res,'back',VL.tOf(c,res,'back',x0+3.0,zk),{w:2.4});
  if(buf) VL.lookAt(c,buf,'Look at the buffet',meal==='breakfast'?['Kedgeree, kippers, eggs three ways and a ham the size of a small dog.','A silver dish of bacon with a lid that squeaks when you lift it.']:['The breakfast buffet, cleared, the silver dishes polished and waiting for seven o’clock.','A note on the cloth: KIPPERS FROM 7. NOT BEFORE. NOT FOR ANYBODY.'],{d:.45});
  const tabs=c.tables(res,{area:[x0+.45,zk+.55,xR-1.9,z1-.55],round:true,w:.9,n:4,cloth:0xf4f2ec,candle:h>=18||h<2,chair:'dining',chairCol:0x5a3a26,seat:0x6a1f2e,sx:2.35,sz:2.25});
  c.hang('picture',res,'back',VL.tOf(c,res,'back',x0+6.2,zk),1.3,{w:1.2,h:.8}); c.hang('mirror',res,'right',VL.tOf(c,res,'right',xR,zk+1.3),1.1,{w:.8,h:1.0});
  // ---- the kitchen: ranges and units along the dining-room wall, the pass by the door, an island in the middle
  const kr=c.fit('range',kit,'front',VL.tOf(c,kit,'front',x0+4.6,zk),{w:2.0}),ku=c.fit('kitchen',kit,'front',VL.tOf(c,kit,'front',x0+1.6,zk),{w:2.4,sink:true});
  const ps=c.fit('counter',kit,'front',VL.tOf(c,kit,'front',xR-2.85,zk),{w:1.4,d:.6}); if(ps){ c.build(m=>{ for(const s of [-.4,0,.4]){ const [x,z]=c.at(ps,s,0); m.cyl(x,1.02,z,.13,.13,.012,12,FM.porcelain); m.blob(x,1.04,z,.08,.03,.08,fc([0xd9a65e,0xc2452a,0xe9e2d4][(s*5+2)%3|0]),1,.2,0); m.tube([x,c.H,z],[x,1.75,z],.006,3,FM.dgrey); m.cyl(x,1.62,z,.1,.05,.13,8,FM.steel,false); m.blob(x,1.62,z,.05,.03,.05,{c:[1,.45,.2],m:MAT.GLOW,p:50},1,0,0,1); } }); VL.lookAt(c,ps,'Look at the pass',Y.pass,{d:.5}); }
  const isl=c.tryPut('island',(x0+xR)/2-.6,(z0+zk)/2-.2,0,{w:2.4,d:.9,col:0xc9ccd0}); const fr=c.fit('drinksfridge',kit,'right',VL.tOf(c,kit,'right',xR,zk-1.0),{}); if(fr) VL.lookAt(c,fr,'Open the fridge',Y.cold,{d:.5});
  c.fit('shelf',kit,'right',VL.tOf(c,kit,'right',xR,z0+1.4),{w:1.2,d:.45,goods:'jars',col:FM.steel}); c.tryPut('nite_rs',xR-.6,zk-2.4,PI/2,{});
  // ---- the cloakrooms, the office, left luggage, the staff room
  NITE.wc(c,lad); NITE.wc(c,gen);
  const md=NITE.desk(c,xL+1.8,z0+1.6,PI,{w:1.4,col:0x5a3a26}),ad=NITE.desk(c,xL+4.3,z0+1.6,PI,{w:1.2}); NITE.first([.5,.3,.7],t=>c.fit('safe',off,'left',t,{}));
  NITE.first([.3,.5],t=>c.fit('filing',off,'right',t,{})); const bd=c.hang('board',off,'front',VL.tOf(c,off,'front',xL+1.8,zb),1.0,{kind:'cork',w:1.6,h:1.0}); if(bd) VL.lookAt(c,bd,'Look at the room chart',Y.chart,{d:.6});
  const Lg=c.R(lug); for(const s of ['left','right']) c.fit('shelf',lug,s,.5,{w:1.6,d:.45,goods:'folded',col:FM.steel}); const cs=[]; for(const [dx,dz] of [[-.5,.0],[.25,.05],[-.1,-.5],[.55,-.45]]){ const q=c.tryPut('nite_case',(Lg.x0+Lg.x1)/2+dx,(Lg.z0+Lg.z1)/2+dz-.2,c.rr(-.4,.4),{col:c.pick([0x23304a,0x6a2a28,0x2f4a3a,0x8a6646,0x2b2b2d])}); if(q) cs.push(q); }
  if(cs.length) VL.lookAt(c,cs[0],'Read the luggage tags',Y.tags,{d:.5});
  const Sf=c.R(stf); NITE.first([.5,.35],t=>c.fit('lockers',stf,'left',t,{n:4})); const kk=NITE.first([.5,.35],t=>c.fit('counter',stf,'right',t,{w:1.0,d:.55,h:.92})); const st=c.tryPut('table',(Sf.x0+Sf.x1)/2+.1,(Sf.z0+Sf.z1)/2-.15,0,{w:.9,d:.7,col:0xe9e1d2}),sc=[];
  if(st) for(const s of [-1,1]){ const q=c.tryPut('chair',...c.at(st,s*.72,0),-s*PI/2,{into:st}); if(q) sc.push(q); }
  if(kk){ c.build(m=>{ const [x,z]=c.at(kk,-.2,0); m.cyl(x,.92,z,.08,.07,.22,10,FM.chrome); }); VL.on(c,kk,'Make a cup of tea',{d:.45,act(){ const g=VL.freeHeal(10); UI.say('',g?'You make a cup of tea in a mug that says WORLD’S OKAYEST BELLBOY. It helps.':'The kettle is still warm. Somebody has had the last of the milk and left the bottle in the fridge, empty, as a statement.',3600); }}); }
  const rb=c.hang('noticeboard',stf,'front',VL.tOf(c,stf,'front',(Sf.x0+Sf.x1)/2+.6,zb),1.25,{}); if(rb) VL.lookAt(c,rb,'Read the rota',Y.rota,{d:.6});
  // ---- people
  if(rA) VL.behind(c,rA,day?{dx:.35,role:'Receptionist',look:PEDLOOK.nite_desk,menu:NITE.deskMenu(c,false)}:{dx:.35,role:'Night porter',look:PEDLOOK.nite_conc,menu:NITE.deskMenu(c,true)});
  if(rB&&h>=8&&h<20) VL.behind(c,rB,{dx:-.3,role:'Receptionist',look:PEDLOOK.nite_desk,lines:Y.recep2});
  if(rB&&h>=9&&h<21&&c.chance(.7)){ const [gx,gz]=c.at(rB,-.45,1.0); if(c.canStand(gx,gz)){ c.npc({x:gx,z:gz,yaw:rB.yaw+PI,role:'Guest',look:PEDLOOK.nite_guest,lines:Y.guest}); c.tryPut('nite_case',...c.at(rB,-1.15,1.05),rB.yaw+PI/2,{into:rB}); } }
  if(cd&&h>=7&&h<23) VL.behind(c,cd,{role:'Concierge',look:PEDLOOK.nite_conc,menu:NITE.concMenu(c)});
  if(tr){ VL.lookAt(c,tr,'Look at the luggage trolley',['A brass luggage trolley, polished to a mirror. Two suitcases on it, and a hatbox the size of a drum.','The bellboy has written TROLLEY 1 on it. There is no trolley 2. There has never been a trolley 2.'],{d:.45}); if(h>=7&&cap()){ const [bx,bz]=c.at(tr,.85,-.35); if(c.canStand(bx,bz)) c.npc({x:bx,z:bz,yaw:-PI/2,role:'Bellboy',look:PEDLOOK.nite_bell,lines:Y.bell}); } }
  const n=late?0:VL.count(c,4); let sat=0; for(const q of [sofa,...la].filter(Boolean)) for(let i=0;i<q.seats.length&&sat<n;i++){ if(c.chance(.45)) continue; if(c.sit(q,i,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.guest})) sat++; }
  if(ot&&day&&c.chance(.6)) c.sit(ot,c.ri(0,5),{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.guest});
  if(wd&&wd.chair&&h>=9&&h<19&&c.chance(.4)) c.sit(wd.chair,0,{role:'Guest',label:'Talk to the man writing postcards',look:()=>makeLook({top:0xe9e2d4,bot:0x4a4136,shoe:0x3a2a1f,acc:0x3d4d6a,wear:['trouser','jacket','sleeve','hairS']}),lines:['Postcards. I write the same one to everybody: “Weather here. Wish you were.” They never notice.','Is there a word for the colour of the sea here? I’ve tried “grey”. It isn’t grey. It’s grey with opinions.','Dear Mother. The hotel is very grand. The lift is very slow. I have met a lady who was Tosca.']});
  if(STORY.done.tow&&h>=10&&h<18&&la.length){ const q=la.find(a=>!(a.taken&&a.taken.size)); if(q) c.sit(q,0,{role:'Mr Ferrante',label:'Talk to Mr Ferrante',look:PEDLOOK.nite_ferrante,lines:Y.ferrante}); }
  if(h>=1&&h<5){ const p=VL.spot(c,lob,[xL+.6,zk+.6,xG-.6,z1-1.8]); if(p) NITE.mopper(c,p[0],p[1],c.rr(-PI,PI),{lines:['Four o’clock, the floor. Five o’clock, the brass. Six o’clock, the guests come down and walk on all of it.','Mind the wet. It’s wet. That’s what the sign means. The sign is very clear.','I’ve polished this floor every night for nine years. I can see my face in it. It looks tired.']}); }
  if(lec&&h>=7&&h<22.5) VL.behind(c,lec,{role:'Maître d’',look:PEDLOOK.nite_conc,menu:NITE.dineMenu(c)});
  if(meal){ const w=meal==='breakfast'?1:2; for(let i=0;i<w;i++){ const p=VL.spot(c,res,[x0+.6,zk+.6,xR-.8,z1-.8]); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Waiter',look:PEDLOOK.nite_waiter,lines:Y.waiter}); }
    let d=min(8,VL.count(c,meal==='breakfast'?6:9)); for(const t of tabs){ if(d<=0||!cap()) break; if(c.chance(.4)) continue; const k2=min(d,c.ri(1,3)); for(let i=0;i<k2;i++) if(t.chairs[i]&&c.sit(t.chairs[i],0,{role:'Diner',look:PEDLOOK.nite_guest,lines:Y.diner})) d--; } }
  // late: the dining room laid for the morning, a couple back from the Belvedere waiting for the lift
  if(h>=22.5||h<1){ const p=VL.spot(c,res,[x0+.6,zk+.6,xR-.8,z1-.8]); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Waiter',look:PEDLOOK.nite_waiter,lines:Y.lay,pose:'work'}); }
  if((h>=22||h<1)&&cap()){ let k2=0; for(const [x,z] of [[k.x0+.75,k.z1+1.5],[k.x1-.75,k.z1+1.5],[k.x0+.75,k.z1+1.9],[k.x1-.75,k.z1+1.9]]){ if(k2<2&&c.canStand(x,z)&&cap()){ c.npc({x,z,yaw:PI+(x<(k.x0+k.x1)/2?-.35:.35),role:'Guest',look:PEDLOOK.nite_guest,lines:Y.late}); k2++; } } }
  if(h>=6&&h<7){ const p=VL.spot(c,res,[x0+.6,zk+.6,xR-.8,z1-.8]); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Waiter',look:PEDLOOK.nite_waiter,lines:Y.waiter,pose:'work'}); }
  if(isl&&h>=6&&h<23){ const [x,z]=c.at(isl,.3,.85); if(c.canStand(x,z)) c.npc({x,z,yaw:PI,role:'Chef',look:PEDLOOK.nite_chef,lines:Y.chef,pose:'work'}); }
  if(kr&&(h>=11&&h<14.5||h>=17&&h<22.5)){ const [x,z]=VL.front(c,kr,.45); if(c.canStand(x,z)) c.npc({x,z,yaw:kr.yaw+PI,role:'Cook',look:PEDLOOK.nite_chef,lines:Y.chef.slice(1,4),pose:'work'}); }
  if(ku&&h>=7&&h<23){ const [x,z]=VL.front(c,ku,.45); if(c.canStand(x,z)) c.npc({x,z,yaw:ku.yaw+PI,role:'Kitchen porter',look:PEDLOOK.nite_chef,lines:Y.kp,pose:'work'}); }
  if(md&&md.chair&&h>=9&&h<18) NITE.seat(c,md.chair,{role:'Manager',look:PEDLOOK.nite_conc,lines:Y.manager});
  if(ad&&ad.chair&&h>=9&&h<17) NITE.seat(c,ad.chair,{role:'Accounts clerk',look:PEDLOOK.nite_desk,lines:Y.clerk});
  if(sc.length&&c.chance(.75)) NITE.seat(c,sc[0],c.chance(.5)?{role:'Bellboy',look:PEDLOOK.nite_bell,lines:Y.staff}:{role:'Chambermaid',look:PEDLOOK.nite_maid,lines:Y.staff});
  VL.seats(c,[sofa,...la,ot,...sc,wd&&wd.chair].filter(Boolean),.8); VL.seats(c,tabs,.6);
  c.way(); };

// ---------------------------------------------------------------- the top floor
// the Belvedere across the left of the floor (glass on three sides, the bar against the inner wall, the piano, the
// telescope), the corridor to the lift, and the Admiral Suite, where Dame Celestine has lived since 1979
NITE.hotel6=c=>{ const {x0,x1,z0,z1}=c,f=c.floor,h=c.hour,Y=NITE.SAY.hotel,k=c.core,[za,zb]=NITE.hz(c),open=h>=17||h<2,late=h>=2&&h<7,sing=h>=20&&h<23,cap=()=>c.npcs.length<24;
  const xb=c.snapX(x0+13.08),xs=c.snapX(xb+3.33),xm=c.snapX(xs+6.67);
  const bel=c.room(x0,z0,xb,z1,{name:'the Belvedere',floor:'carpet',wall:'navy',light:{kind:'globe',col:'warm',k:open?.8:1.0,n:[4,4]}});
  const hall=c.room(xb,za,x1,zb,{name:'corridor',floor:'carpet',wall:'cream',light:{kind:'globe',col:'warm',k:.9,n:[6,1]}}); c.open(bel,hall);
  const S=c.room(k.x0,z0,x1,za,{name:'lift lobby',floor:'carpet',wall:'cream',light:{kind:'globe',col:'warm',k:.9,n:[1,2]}}); c.open(S,hall);
  const st=c.room(xb,z0,xs,za,{name:'bar store',floor:'lino',wall:'grey',light:{kind:'tube',col:'neutral',k:1.0,n:[1,1]}}); c.link(st,bel,{door:true,at:za-.75});
  const bx=NITE.bays(c,xs,k.x0); for(let i=0;i<bx.length-1;i++) NITE.door(c,hall,'back',(bx[i]+bx[i+1])/2+(i%2?-.5:.5),f*100+2*i+1,Y.knock,{dnd:c.chance(.25),dndLines:Y.dnd});
  NITE.door(c,hall,'front',(xb+xs)/2,f*100+2,Y.knock,{});
  c.put('rug',(xb+x1)/2,(za+zb)/2,0,{w:x1-xb-1.2,d:1.3,col:0x6a1f2e}); for(const x of bx.slice(1,-1)) c.hang('nite_sconce',hall,'back',VL.tOf(c,hall,'back',x,za),1.62,{});
  NITE.sign(c,S,'left',.55,1.7,'THE BELVEDERE',{px:.022,col:0x1c1c1e,ink:0xd9b24a});
  // ---- the Belvedere: the bar against the inner wall, a backbar of bottles behind it, stools
  NITE.drape(c,[bel],0x6a1f2e,[],true); const zB=(zb+z1)/2+.3;
  const bb=c.fit('backbar',bel,'right',VL.tOf(c,bel,'right',xb,zB),{w:3.0}),bar=c.tryPut('bar',xb-1.8,zB,-PI/2,{w:3.2,col:0x3a2418}),stools=[];
  if(bar) for(const lx of [-1.2,-.4,.4,1.2]){ const [sx,sz]=c.at(bar,lx,.7),q=c.tryPut('barstool',sx,sz,bar.yaw+PI,{into:bar}); if(q) stools.push(q); }
  // the piano in the far corner, its bench; the telescope at the window; club chairs about the floor; tables for two by the glass
  const pn=c.tryPut('grandpiano',x0+3.1,z0+2.9,PI/4,{}),pb=pn?c.tryPut('bench',...c.at(pn,0,1.1),PI/4+PI,{w:.8,into:pn}):null;
  if(pn) VL.look(c,...c.at(pn,-1.0,.9),'Play a note',Y.piano,{r:.9});
  const sc=c.tryPut('nite_scope',x0+.75,c.snapZ(z1-1.5)+.6,-PI/2,{}); if(sc) VL.look(c,...c.at(sc,0,-.62),'Look through the telescope',Y.scope,{r:.9});
  const grp=[]; for(const [x,z,r] of [[x0+6.95,z0+2.05,0],[x0+10.15,z0+3.25,PI/2],[x0+3.15,z0+7.85,PI/2],[x0+6.95,z0+6.65,0],[x0+3.55,z1-2.65,0],[x0+6.95,z1-2.85,-.2]]){ const g=NITE.club(c,x,z,r,c.pick([0x6a1f2e,0x41594a,0x2f3d55,0x8a6646]),c.chance(.5)?3:2); if(g){ grp.push(g); c.put('rug',x,z+(g.chairs.length>2?.3:0),r,{w:3.2,d:2.3,col:0x23304a}); } }
  const t2=[]; for(const [x,z] of [[x0+9.2,z1-.85],[x0+11.4,z0+.85]]){ const t=c.tryPut('roundtable',x,z,0,{r:.38,cloth:0xf4f2ec,candle:open}); if(!t) continue; const ch=[]; for(const s of [-1,1]){ const q=c.tryPut('chair',x+s*.72,z,-s*PI/2,{into:t,col:0x5a3a26}); if(q) ch.push(q); } t2.push({table:t,chairs:ch}); }
  for(const [x,z] of [[x0+.45,z0+.45],[xb-.5,z0+.45],[x0+.45,z0+5.0],[xb-.5,z1-.45]]) c.tryPut('bigplant',x,z,0,{});
  c.put('nite_chand',(x0+xb)/2,(z0+z1)/2,0,{y:c.H-1.05,n:10,r:.5});
  VL.look(c,(x0+xb)/2+.6,z0+.95,'Look at the view',Y.belview,{r:1.0});
  // the bar store
  const ss=VL.store(c,st,{goods:'bottles',max:2,crates:2}); if(ss.length) VL.lookAt(c,ss[0],'Look at the stock',Y.store,{d:.45});
  // ---- the Admiral Suite: a sitting room with the piano she brought, the bedroom with a dressing room and a bathroom
  const sit=c.room(xs,zb,xm,z1,{name:'the Admiral Suite',floor:'carpet',wall:'sage',light:{kind:'pendant',col:'warm',k:1.0,n:[2,1],shade:0xd9c3a0}}); c.link(sit,hall,{door:true,at:xs+1.0,w:1.3});
  NITE.sign(c,hall,'front',VL.tOf(c,hall,'front',xs+2.05,zb),1.55,'ADMIRAL SUITE',{px:.011,col:0xb08a3a,ink:0x2b2b2d});
  const cv=VL.carve(c,'br',2.6,2.4,{name:'bedroom',floor:'carpet',wall:'rose',light:{kind:'pendant',col:'warm',k:.9,n:[1,1],shade:0xd9c3a0}},{name:'bathroom',floor:'tile',wall:'white',light:{kind:'bulb',col:'neutral',k:1.1,n:[1,1]}},[xm,zb,x1,z1]);
  c.link(sit,cv.beside,{door:true,at:zb+1.4,w:.9}); c.link(cv.nook,cv.beside,{door:true,w:.8,at:zb+1.55}); NITE.drape(c,[sit,cv.rest],0x6a1f4a,[],!c.night);
  const Si=c.R(sit),sp=c.tryPut('grandpiano',xm-1.45,z1-1.55,-PI*.75,{}),sb=sp?c.tryPut('bench',...c.at(sp,0,1.1),-PI*.75+PI,{w:.8,into:sp}):null;
  const so=c.fit('sofa',sit,'left',.5,{n:3,col:0x41594a}),sa=[]; if(so){ c.tryPut('coffeetable',...c.at(so,0,.95),so.yaw,{into:so}); c.put('rug',...c.at(so,0,1.3),so.yaw,{w:2.8,d:2.4,col:0x6a1f2e}); for(const s of [-.62,.62]){ const q=c.tryPut('armchair',...c.at(so,s,2.05),so.yaw+PI,{col:0x8a6646}); if(q) sa.push(q); } }
  const pt=c.hang('picture',sit,'back',VL.tOf(c,sit,'back',xs+4.3,zb),1.15,{w:.9,h:1.1}); if(pt) VL.lookAt(c,pt,'Look at the portrait',Y.portrait,{d:.9});
  const dt=c.tryPut('roundtable',xs+1.1,z1-.95,0,{r:.42,cloth:0xf4f2ec,candle:true}); if(dt) for(const s of [-1,1]) c.tryPut('dining',xs+1.1+s*.78,z1-.95,-s*PI/2,{into:dt,col:0x5a3a26});
  const rs=c.tryPut('nite_rs',xs+2.6,z1-.55,0,{}); if(rs) VL.lookAt(c,rs,'Lift the silver dome',['Under the dome: one egg, softly, in a silver cup. It has been kept warm for an hour and does not mind.','Under the dome: a single oyster and a note in violet ink: FOR LATER.'],{d:.45});
  c.tryPut('lamp',xs+.4,z1-.4,0,{}); c.tryPut('bigplant',xm-.45,zb+.45,0,{});
  // the dressing room and bedroom
  const B=c.R(cv.beside); for(const x of [B.x0+1.4,B.x0+2.5]) c.fit('wardrobe',cv.beside,'back',VL.tOf(c,cv.beside,'back',x,B.z0),{w:1.0,col:0xe9e1d2});
  const bed=c.fit('bed',cv.rest,'left',.5,{w:1.6,cover:0x6a1f4a,sheet:0xf6f4ee}); if(bed){ for(const s of [-1,1]) c.tryPut('nightstand',...c.at(bed,s*1.1,-2.08/2+.22),bed.yaw,{lamp:true}); VL.above(c,bed,'picture',1.3,{w:1.0,h:.6}); c.tryPut('nite_case',...c.at(bed,0,1.5),bed.yaw,{col:0x6a1f2e}); }
  const dr=c.fit('dresser',cv.rest,'back',VL.tOf(c,cv.rest,'back',x1-1.35,c.R(cv.rest).z0),{w:1.0,mirror:true}); if(dr){ c.tryPut('stool',...c.at(dr,0,.55),0,{into:dr}); c.put('flowers',...c.at(dr,.3,0),0,{y:.84}); VL.lookAt(c,dr,'Look at the dressing table',['Pots of cream, a powder puff the size of a cat and forty years of opening-night telegrams in a ribbon.','A photograph in a silver frame: a young woman in a crown, bowing, and a theatre standing to cheer.'],{d:.5}); }
  const ch2=c.tryPut('sofa',x1-1.6,z1-.95,PI,{n:2,col:0x6a1f4a}); VL.bath(c,cv.nook,{shower:false,lines:Y.bath});
  // ---- people
  const ST=STORY.done;
  if(bar&&open) VL.behind(c,bar,{role:'Barman',label:'Talk to Teodor',look:PEDLOOK.nite_barman,menu:NITE.belMenu(c)}); else if(bar&&h>=11&&h<17) VL.behind(c,bar,{role:'Barman',look:PEDLOOK.nite_waiter,lines:Y.barback,pose:'work'});
  if(pb&&h>=19&&h<24) c.sit(pb,0,{role:'Pianist',look:PEDLOOK.nite_conc,lines:Y.pianist,poseFn:(P,q)=>{ poseSit(P); NITE.count(P,q); }});
  if(sing&&pn){ const [x,z]=c.at(pn,1.25,-.2); if(c.canStand(x,z)) c.npc({x,z,yaw:pn.yaw+PI/2,role:'Dame Celestine',label:'Talk to Dame Celestine',look:PEDLOOK.nite_soprano,lines:Y.soprano}); }
  if(open&&h>=18||h<1){ const p=VL.spot(c,bel,[x0+4,z0+1,xb-3,z1-1]); if(p&&cap()) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Waiter',look:PEDLOOK.nite_waiter,lines:Y.waiter}); }
  if(open){ let n=min(9,VL.count(c,10)); const seats=[...grp.flatMap(g=>g.chairs),...t2.flatMap(t=>t.chairs)]; for(const q of seats){ if(n<=0||!cap()) break; if(c.chance(.35)) continue; if(c.sit(q,0,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.drinker})) n--; }
    for(let i=0;i<stools.length&&n>0&&cap();i++){ if(c.chance(.5)) continue; if(c.sit(stools[i],0,{role:'Guest',look:PEDLOOK.nite_guest,lines:Y.drinker})) n--; }
    if(ST.tow&&(h>=20||h<2)){ const q=stools.find(s=>!(s.taken&&s.taken.size)); if(q) c.sit(q,0,{role:'Mr Ferrante',label:'Talk to Mr Ferrante',look:PEDLOOK.nite_ferrante,lines:Y.ferrante}); } }
  else if(sc&&h>=9&&h<17&&c.chance(.6)){ const [x,z]=c.at(sc,0,-.62); if(c.canStand(x,z)) c.npc({x,z,yaw:-PI/2,role:'Tourist',dress:'tourist',lines:VL.SAY.tourist}); }
  if(late&&h>=3&&h<6){ const p=VL.spot(c,bel,[x0+4,z0+1,xb-3,z1-1]); if(p) NITE.mopper(c,p[0],p[1],c.rr(-PI,PI),{lines:['The Belvedere at four in the morning: me, a mop and the whole bay. Best job in the building.','They leave olives everywhere. Eleven at a time.','The piano gets a dust and a word. It likes a word.']}); }
  // Dame Celestine: at her piano or on the sofa by day, asleep by night; her companion while the sun is up
  if(!sing){ if(h>=23||h<9){ if(bed) c.sit(bed,0,{role:'Dame Celestine',label:'Talk to Dame Celestine',look:PEDLOOK.nite_soprano,lines:Y.diva,pose:'lie'}); }
    else if(h>=17&&sb) c.sit(sb,0,{role:'Dame Celestine',label:'Talk to Dame Celestine',look:PEDLOOK.nite_soprano,lines:Y.soprano});
    else if(so) c.sit(so,1,{role:'Dame Celestine',label:'Talk to Dame Celestine',look:PEDLOOK.nite_soprano,lines:Y.soprano}); }
  if(h>=9&&h<21&&sa.length) c.sit(sa[0],0,{role:'Companion',label:'Talk to Dame Celestine’s companion',look:PEDLOOK.nite_dresser,lines:Y.companion});
  if(h>=7&&h<11){ const p=VL.spot(c,st); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Barman',look:PEDLOOK.nite_waiter,lines:Y.barback,pose:'work'}); }
  VL.seats(c,[...grp.flatMap(g=>g.chairs),...t2.flatMap(t=>t.chairs),...stools,so,...sa,ch2,bed].filter(Boolean),.7);
  c.way(); };

VEN.hotel={name:'Hotel',door:'the Hotel Maremoto',ex:.75,hours:()=>true,busy:h=>h<6?.15:h<7?.35:.45+.55*max(exp(-(hrD(h,8.5)**2)/2.5),exp(-(hrD(h,20)**2)/5)),
  floorName:(i,c)=>i===0?'the lobby':i===((c&&c.floors)||7)-1?'the Belvedere':['the first floor','the second floor','the third floor','the fourth floor','the fifth floor','the sixth floor','the seventh floor'][i-1]||'floor '+i,
  build(c){ const f=c.floor; (f===0?NITE.hotel0:f===c.floors-1&&f>1?NITE.hotel6:NITE.hfloor)(c); } };
