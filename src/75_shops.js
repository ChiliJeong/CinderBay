// ============================================================ the high-street shops
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Shop units: one floor, the street door at the front.
// rope (Knott's Knots, a chandlery), tailor (Moth Tailors), books (Driftwood Books), pianos (Octave Pianos), candles (Candle
// Dept.), clocks (Slow Clocks), secondhand (Second Anchor, Lost Cargo and any shop with no recipe of its own: junk shops),
// fishmonger (Gull & Daughter, Tin Fish Co.), records (Magma Records), lanterns (Paper Lanterns).
// Shared by them: SHP.* helpers and lines, FURN.shp_* pieces, PEDLOOK.shp_* outfits.
const SHP={};
SHP.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+11)%list.length];        // the same pick on every visit
SHP.lgrid=(w,d,sp=3.1,cap=3)=>[clamp(round(w/sp),1,cap),clamp(round(d/sp),1,cap)];
// the time of day for a shop open a..b: open, early (opening up), late (cashing up) or night; lit: how bright the lights are
// (lit: the front lights' share. Shut after dark the shop is lit only by the street, so its lamps go right down: the eye then keeps a shut room dark)
SHP.tod=(c,a,b,pre=1.5,post=2.5)=>{ const h=c.hour,open=c.isOpen,early=!open&&h>=a-pre&&h<a,late=!open&&h>=b&&h<b+post; return {open,early,late,night:!open&&!early&&!late,day:open||early||late,lit:open?1:early||late?.55:.1}; };
// the street door's end of the shop and the other end (where the staff door goes): sd 'left'|'right', e +1 when that is the left
SHP.ends=c=>{ const d=c.doors[0],lx=d?d.lx:c.cx,sd=lx>c.cx?'left':'right'; return {lx,dw:d?d.w:1.6,sd,e:sd==='left'?1:-1,xs:sd==='left'?c.x0:c.x1}; };
// a counter across the back of a room with the staff's way through at the `sd` end (where the staff door is): o: piece options plus
// max (longest), gap (the way through), back (floor left behind it for whoever serves). Returns the piece or null.
SHP.across=(c,room,sd,o={})=>{ const r=c.R(room),zs=r.z0+(r.z0>c.z0+.01?WALL_T/2:0),gap=o.gap??1.05,d=o.d??.6,cz=zs+(o.back??1.0)+d/2,L0=min(r.x1-r.x0-gap-.2,o.max??4.2);
  for(const L of [L0,L0-.4,L0-.8]){ if(L<(o.min??1.1)) break; const x=sd==='left'?r.x1-.1-L/2:r.x0+.1+L/2,it=c.tryPut(o.kind||'counter',x,cz,0,{...o,w:L,d}); if(it) return it; } return null; };
// the stretches of a room's street wall clear of the way in from the street doors: [[xa,xb],...] (each at least `min` long), widest first
SHP.win=(c,room,min=.9)=>{ const r=c.R(room); if(r.z1<c.z1-.01) return []; let segs=[[r.x0+.1,r.x1-.1]]; for(const d of c.doors){ const a=d.lx-d.w/2-.34,b=d.lx+d.w/2+.34; segs=segs.flatMap(([p,q])=>b<=p||a>=q?[[p,q]]:[[p,a],[b,q]]); }
  return segs.filter(([p,q])=>q-p>=min).sort((A,B)=>(B[1]-B[0])-(A[1]-A[0])); };
// t along a wall of a room for a point x (back/front) or z (left/right)
SHP.t=(c,room,side,v)=>{ const r=c.R(room); return side==='back'||side==='front'?VL.tOf(c,room,side,v,r.z0):VL.tOf(c,room,side,r.x0,v); };
// along a side wall between z=za and z=zb only (c.along's from/to worked out from them)
SHP.alongZ=(c,kind,room,side,za,zb,opts={},o={})=>{ const r=c.R(room),L=r.z1-r.z0,a=clamp(side==='left'?(r.z1-zb)/L:(za-r.z0)/L,0,1),b=clamp(side==='left'?(r.z1-za)/L:(zb-r.z0)/L,0,1); return b-a<.05?[]:c.along(kind,room,side,{...opts,from:a,to:b},o); };
// a low display bed in the shop window, the goods (o.show) facing the street: one in each stretch of window it fits, at most n
SHP.windows=(c,room,show,n=2,o={})=>{ const out=[]; for(const [a,b] of SHP.win(c,room,1.0)){ if(out.length>=n) break; const w0=min(o.w??2.2,b-a-.1);
    win: for(const w of [w0,w0-.45,w0-.9]){ if(w<.9) break; const s=b-a-w,xs=[(a+b)/2,a+w/2+.05,b-w/2-.05,a+w/2+s*.25,a+w/2+s*.75]; for(const x of xs){ const q={show,keep:false,...o,w,d:o.d??.62},t=SHP.t(c,room,'front',x);
      const it=c.fit('shp_window',room,'front',t,q)||SHP.off(c,'shp_window',room,'front',[t],q,.06); if(it){ out.push(it); break win; } } } } return out; };
// first of a list of [side,t] spots along the walls of a room where a piece fits
SHP.wallAny=(c,kind,room,spots,o={})=>{ for(const [s,t] of spots){ const it=c.fit(kind,room,s,t,o); if(it) return it; } return null; };
// hang a piece at the first [side,t] spot that takes it
SHP.hangAny=(c,kind,room,spots,y,o={})=>{ for(const [s,t] of spots){ const it=c.hang(kind,room,s,t,y,o); if(it) return it; } return null; };
// a piece standing a little off a wall (glass above the sill, or a radiator in the way): c.fit's place, pushed out by gap
SHP.off=(c,kind,room,side,ts,o={},gap=.12)=>{ for(const t of ts){ const [x,z,y]=c.wallPos(kind,room,side,t,{...o,gap}),it=c.tryPut(kind,x,z,y+(o.turn||0),o); if(it) return it; } return null; };
// hang as many of a kind as fit along the walls of a room at the heights ys, trying evenly spaced spots; o may be i=>options
SHP.hangRow=(c,kind,room,sides,ys,step,o={},lim=99)=>{ const out=[],r=c.R(room); for(const s of sides){ const L=s==='back'||s==='front'?r.x1-r.x0:r.z1-r.z0,n=max(1,floor(L/step));
    for(const y of ys) for(let i=0;i<n;i++){ if(out.length>=lim) return out; const q=typeof o==='function'?o(out.length):o,it=c.hang(kind,room,s,(i+.5)/n,y,q); if(it) out.push(it); } } return out; };
// someone in a seat of a piece doing something with their hands: fn(P,q) after the sitting pose
SHP.sitAs=(c,it,i,o,fn)=>{ const s=it&&it.seats&&it.seats[i]; if(!s||(it.taken&&it.taken.has(i))) return null; const h=s[3]??.46; return c.sit(it,i,{...o,pose:'lie',dy:h-.46,poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.4; if(fn) fn(P,q); }}); };
// customers looking at the goods: each stands in front of one of the pieces (else anywhere free), facing it
SHP.browse=(c,room,pieces,n,o={})=>{ const out=[],L=pieces.filter(Boolean).slice(); for(let i=L.length-1;i>0;i--){ const j=floor(c.rng()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
  const free=(x,z)=>c.roomAt(x,z)&&c.canStand(x,z,.26)&&!c.uses.some(u=>!u.seat&&!u.tag&&(u.x-x)**2+(u.z-z)**2<.49);
  for(let i=0;i<n;i++){ let p=null; while(L.length&&!p){ const it=L.pop(),hw=(it.o.w??it.F.w??1)/2; for(const d of [.6,.75,.5]){ for(const dx of [0,.55,-.55,.8,-.8]){ if(abs(dx)>hw+.15) continue; const [x,z]=c.at(it,dx,(it.o.d??it.F.d??.5)/2+d); if(free(x,z)){ p=[x,z,it.yaw+PI]; break; } } if(p) break; } }
    for(let k=0;k<6&&!p;k++){ const q=VL.spot(c,room); if(q&&free(q[0],q[1])) p=[q[0],q[1],c.rr(-PI,PI)]; } if(!p) break; const q=typeof o==='function'?o(i):o; out.push(c.npc({role:'Customer',dress:'shp_civvy',...q,x:p[0],z:p[1],yaw:p[2]})); } return out; };
// someone at work in front of a piece (a bench, a machine), facing it; null when there is no floor there
SHP.atWork=(c,it,o={},d=.42)=>{ if(!it) return null; for(const dx of [0,.3,-.3,.5,-.5]){ const [x,z]=c.at(it,(o.dx||0)+dx,(it.o.d??it.F.d??.6)/2+d); if(c.roomAt(x,z)&&c.canStand(x,z,.25)) return c.npc({pose:'work',...o,x,z,yaw:it.yaw+PI}); } return null; };
// a look at a piece from wherever in front of it can be stood on (a little to either side if the middle is taken)
SHP.spotAt=(c,it,o={})=>{ if(!it) return null; const w=(it.o.w??it.F.w??1)/2; for(const d of [o.d??.45,.3,.65,.85,1.05,1.25]) for(const dx of [0,.35,-.35,.55,-.55,.7,-.7]){ if(abs(dx)>w+.1) continue; const [x,z]=c.at(it,dx,(it.o.d??it.F.d??.5)/2+d); if(c.roomAt(x,z)&&c.canWalk(x,z,.2)) return [x,z]; } return null; };
// failing that, a spot beside it (or, out in the floor, behind it) in the same room, where a person can stand
SHP.ring=(c,it)=>{ if(!it) return null; const rm=c.roomAt(it.x,it.z),hw=(it.o.w??it.F.w??1)/2,hd=(it.o.d??it.F.d??.5)/2; if(!rm) return null;
  for(const d of [.35,.55,.8]) for(const a of [.7,-.7,1.2,-1.2,PI/2,-PI/2,2.2,-2.2,PI]){ const e=abs(sin(a))*hw+abs(cos(a))*hd+d,[x,z]=c.at(it,sin(a)*e,cos(a)*e); if(c.roomAt(x,z)===rm&&c.canWalk(x,z,.2)) return [x,z]; } return null; };
SHP.lookAt=(c,it,label,lines,o={})=>{ const p=SHP.spotAt(c,it,o)||SHP.ring(c,it); return p?VL.look(c,p[0],p[1],label,lines,{it,...o}):null; };
// flat shapes for the pieces below: a disc facing along an axis (ax 'x'|'y'|'z', s the side it faces), a drum (a short cylinder lying
// along an axis), a coil of rope seen face on (axis z) and one lying flat
SHP.disc=(m,x,y,z,r,n,mat,ax='z',s=1)=>{ const P=a=>{ const u=cos(a)*r,v=sin(a)*r; return ax==='z'?[x+u,y+v,z]:ax==='x'?[x,y+u,z+v]:[x+v,y,z+u]; };
  for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; if(s>0) m.tri([x,y,z],P(a),P(b),mat); else m.tri([x,y,z],P(b),P(a),mat); } };
SHP.drum=(m,x,y,z,r,len,ax,mat,end)=>{ const a=ax==='x'?[x-len/2,y,z]:ax==='z'?[x,y,z-len/2]:[x,y-len/2,z],b=ax==='x'?[x+len/2,y,z]:ax==='z'?[x,y,z+len/2]:[x,y+len/2,z];
  m.tube(a,b,r,10,mat); SHP.disc(m,...b,r,10,end||mat,ax,1); SHP.disc(m,...a,r,10,end||mat,ax,-1); };
SHP.coil=(m,x,y,z,r,t,mat)=>{ m.tube([x,y,z],[x,y,z+t],r,10,mat); SHP.disc(m,x,y,z+t,r,10,mat); SHP.disc(m,x,y,z+t+.002,r*.42,8,fc(mulc(mat.c,.45))); };
SHP.coilFlat=(m,x,y,z,r,t,mat)=>{ m.cyl(x,y,z,r,r,t,10,mat); m.cyl(x,y+t,z,r*.42,r*.42,.002,8,fc(mulc(mat.c,.45))); };
// the subtitle of a shopkeeper's menu: the next of their lines each time it opens (in quotes), starting somewhere different per shop
SHP.cyc=(c,lines)=>{ let i=ihash(c.seed,97)%lines.length; return ()=>`“${lines[i++%lines.length]}”`; };
// (each trade hands over what you buy in its own way: a row of goods without its own line gets one of its trade's, not the toolkit's;
// no he or she in them, since the same shop has a man behind the counter in one street and a woman in the next)
SHP.goods=(pool,rows)=>VL.goods(rows.map(r=>r[3]?r:[r[0],r[1],r[2],()=>pick(pool,R)]));
SHP.GOT={
  rope:['Brown paper, knotted shut with a knot you will never undo','Weighed on the old brass scales and rounded down','“Mind how you go,” as if you were putting to sea','Tied up in a length of its own string'],
  tailor:['Folded in tissue paper and slid into a flat box','A speck you could not see is brushed off it before it goes in the bag','Boxed, ribboned and handed over like a diploma','“Wear it in good health. And not with brown shoes.”'],
  books:['The price is pencilled inside the cover, then rubbed out','Into a paper bag, with a bookmark you didn’t ask for','The dust is blown off the top edge first, from habit','“Bring it back when you’ve read it. We’ll buy it off you for less.”'],
  pianos:['Wrapped in felt, as if it might catch cold','“Treat it gently. It has been treated gently all its life.”','A little scale of thanks, played on the nearest piano','Boxed, and then the box is dusted'],
  candles:['Wrapped in tissue so it won’t scuff','Sniffed once before it is wrapped, to be sure','Into a little box with straw in it','“Never leave it burning. It knows when you’ve gone out.”'],
  clocks:['Wound once and held to an ear before it is handed over','Boxed, with a slip of paper: GUARANTEED UNTIL IT STOPS','Set to the shop’s time, four minutes fast','It ticks in its box all the way to the door'],
  junk:['“No refunds, no questions, no idea where it came from.”','Wrapped in a page from an old tide table','Dusted off with a sleeve that is dustier than it was','“Good choice. That one’s been waiting for you since 1978.”'],
  fish:['Wrapped in white paper, then newspaper, then a bit more newspaper','Into a bag with a scoop of ice. Get it home before it notices','Slapped on the paper and folded up in one move','“Eat it tonight. Tomorrow it’s a different story.”'],
  records:['Into a carrier bag that has carried a great many records','Held up to the light for scratches. There is one, but it is a good one','“Play it loud. Then turn it over: the B side’s better.”','Handed over with both hands, like a cake'],
  lanterns:['Folded flat, with a promise it will open up again','Into a paper bag with a little dragon on it','Held up to the window first, to check it for tears','“Hang it high. Down low it frightens the cat.”']};
SHP.ROPE=[0xc9a66b,0xb08a56,0xe9e4d6,0x2f3f5a,0xa8402c,0x3f6a4a,0x3f6f9a,0xd9792e,0xd9b23a,0xdcd3bf];

// a low display bed inside the shop window, dressed with the shop's goods facing the street (o.show: a key of SHP.SHOW, which
// draws them: fn(m, w, d, y the top of the bed, r the random source, o); the goods face -z, the glass)
FURN.shp_window={w:1.6,d:.62,h:.6,col:o=>[[0,0,(o.w||1.6)/2,(o.d||.62)/2,.45]],light:o=>o.glow?[[0,0,.75,o.glow,'warm',2.0]]:[],build(m,o,it,c){ const w=o.w||1.6,d=o.d||.62,r=rg(c),W=fc(o.col||0x4a3a2c,'PLANK'),C=fc(o.cloth||0x7a2a28,'CARPET');
  m.box(0,0,0,w/2,.42,d/2,W); m.box(0,.42,0,w/2+.01,.03,d/2+.01,C,0,63); m.box(0,.05,d/2+.002,w/2-.03,.3,.004,fc(mulc(W.c,1.12)),0,1); const f=SHP.SHOW[o.show]; if(f) f(m,w,d,.45,r,o,c); }};
SHP.SHOW={};

// ---------------------------------------------------------------- what they wear
Object.assign(PEDLOOK,{
  // customers in the town's own clothes, but a coat in a sober colour
  shp_civvy:()=>makeLook({top:pick([0xe6e1d6,0x9aa3ad,0x6f7d6a,0x4f5d73,0x7a3a3a,0x5a5f66,0x3a5a4a,0xb8a04a,0x2f3f5a],R),bot:pick([0x2e3440,0x3a3b3f,0x4a4136,0x2b2b2d,0x5a5048],R),shoe:pick([0x1a1614,0x3a2a20,0x2a2a2e],R),
    acc:pick([0x2b2b2d,0x3d4d6a,0x4a4136,0x2f4a3a,0x5a4a6a,0x6b4a35,0x5a2f2a,0x8a7a63],R),wear:pick([['trouser','hairS','sleeve','jacket'],['trouser','hairL','sleeve'],['skirt','hairL','sleeve','jacket'],['trouser','bun','sleeve','jacket'],['trouser','beanie','sleeve','jacket'],['skirt','bun','sleeve'],['trouser','cap','hairS','sleeve']],R)}),
  // an old salt in a fisherman's jumper and a woolly hat
  shp_salt:()=>makeLook({hair:pick([0xd8d4cc,0xb8b2a8,0x8d8d8a],R),top:pick([0x23304a,0xe6dfcf,0x2f4a3a],R),bot:pick([0x2e3440,0x3a3a3a],R),shoe:0x2a2420,acc:pick([0x23304a,0x6a2a22],R),wear:['trouser','sleeve','waist',R()<.6?'beanie':'cap'],s:rr(.92,1.0,R)}),
  shp_rigger:()=>makeLook({top:pick([0x3f5d7a,0x4a4c4d,0x6b4a35],R),bot:0x2e3440,shoe:0x1b1817,acc:0x3a2a20,wear:['trouser','sleeve','jacket',R()<.5?'hairS':'beanie']}),
});

// ================================================================ the chandlery (Knott's Knots): rope on pegs and shelves, buoys, nets, the splicing bench
// a board of pegs with coils of rope hung on them (hang it, about 1.0 up)
FURN.shp_coils={w:1.2,d:.12,h:.95,col:false,build(m,o,it,c){ const w=o.w||1.2,h=o.h||.95,r=rg(c),n=max(2,round(w/.36)),rows=h>.8?2:1; m.box(0,0,-.005,w/2,h,.012,fc(0x5a4230,'PLANK'),0,63);
  for(let j=0;j<rows;j++) for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n,y=h-.1-j*(h/rows),col=fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]),rad=min(.15,.1+r()*.05,w/n/2-.02);
    m.tube([x,y,0],[x,y,.11],.012,4,FM.dark); SHP.coil(m,x,y-rad+.03,.012,rad,.06+r()*.03,col); if(r()<.45) m.tube([x+rad*.6,y-rad*1.7,.05],[x+rad*.7,y-rad*2.5,.06],.012,4,col); } }};
// open shelving stacked with coils of rope lying flat
FURN.shp_ropeshelf={w:1.2,d:.5,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.5,h=o.h||1.8,W=fc(o.col||FM.wood),r=rg(c),n=h>1.9?5:4,sp=(h-.08)/n;
  m.box(0,0,-d/2+.01,w/2,h,.01,W); for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,h,d/2,W); m.box(0,h-.02,0,w/2,.02,d/2,W,0,63);
  for(let i=0;i<n;i++){ const y=.06+i*sp,k=max(1,floor((w-.06)/.36)); m.box(0,y,0,w/2-.03,.02,d/2,W,0,63);
    for(let j=0;j<k;j++){ const x=-w/2+.03+(w-.06)*(j+.5)/k,rad=min(.16,(w-.06)/k/2-.015,d/2-.03),col=fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]),t=.06+r()*.04; let yy=y+.02;
      for(let q=0,st=1+floor(r()*2.4);q<st&&yy+t<y+sp-.05;q++,yy+=t) SHP.coilFlat(m,x,yy,.02,rad*(1-q*.08),t,col); } } }};
// rope sold by the metre: drums of rope on an axle between two iron frames, the free ends led to a brass measure on the front rail
FURN.shp_reels={w:1.5,d:.7,h:1.1,front:.5,col:o=>[[0,0,(o.w||1.5)/2,.33,1.1]],build(m,o,it,c){ const w=o.w||1.5,r=rg(c),I=FM.iron,n=max(1,round((w-.2)/.45)),dw=(w-.2)/n,Wd=fc(0x7a5638,'PLANK');
  for(const s of [-1,1]){ const x=s*(w/2-.04); m.tube([x,0,-.3],[x,.66,0],.025,5,I); m.tube([x,0,.3],[x,.66,0],.025,5,I); m.tube([x,.04,-.3],[x,.04,.3],.02,4,I); }
  m.tube([-w/2+.02,.66,0],[w/2-.02,.66,0],.025,6,FM.steel); m.tube([-w/2+.04,.5,.32],[w/2-.04,.5,.32],.02,5,FM.brass);
  for(let i=0;i<n;i++){ const x=-w/2+.1+dw*(i+.5),col=fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]); for(const s of [-1,1]) SHP.drum(m,x+s*(dw/2-.03),.66,0,.36,.025,'x',Wd);
    SHP.drum(m,x,.66,0,.24+r()*.06,dw-.08,'x',col); m.tube([x,.66-.15,.22],[x+.04,.5,.33],.014,4,col); m.tube([x+.04,.5,.33],[x+.06,.36,.36],.014,4,col); } }};
// a crate of buoys and fenders
FURN.shp_buoys={w:.8,d:.7,h:.95,build(m,o,it,c){ const r=rg(c),Wd=fc(0x6b5a45,'PLANK'); m.box(0,0,0,.4,.42,.35,Wd); for(const f of [1,2,4,8]) m.box(0,.34,0,.405,.06,.355,fc(0x4f4236),0,f);
  for(let i=0;i<5;i++){ const x=-.22+(i%3)*.22,z=i<3?-.12:.13,col=fc([0xc2452a,0xe0b13a,0xf2efe6,0x2f5d8a,0xd9792e][floor(r()*5)],'GLOSS',{a:.4}),tall=r()<.5; m.blob(x,tall?.62:.56,z,.13,tall?.26:.17,.13,col,i+3,.04,1); m.tube([x,tall?.86:.71,z],[x+.02,tall?.95:.8,z],.012,4,FM.cream); } }};
// a fishing net hung from two hooks with cork floats along the top (hang it)
FURN.shp_net={w:1.6,d:.08,h:1.1,col:false,build(m,o){ const w=o.w||1.6,h=o.h||1.1,N=fc(o.col||0x4f5d4c),sag=x=>.12*(1-(2*x/w)**2),bot=x=>.05+.25*(1-(2*x/w)**2);
  for(let i=-6;i<=6;i++){ const xa=i*w/12,xb=xa+w*.35,xc=xa-w*.35; for(const xe of [xb,xc]){ const a=[clamp(xa,-w/2,w/2),h-sag(xa),.01],x2=clamp(xe,-w/2,w/2),b=[x2,bot(x2)+(abs(xe)>w/2?(abs(xe)-w/2)*1.4:0),.03]; m.tube(a,b,.004,3,N); } }
  for(let i=0;i<7;i++){ const x=-w/2+w*(i+.5)/7; m.blob(x,h-sag(x)-.02,.03,.045,.03,.03,fc(0xb08a5a),i,.1,0); } for(const s of [-1,1]) m.box(s*w/2,h-.02,0,.02,.06,.03,FM.iron,0,63); }};
// a life ring, red and white (hang it)
FURN.shp_lifering={w:.62,d:.1,h:.62,col:false,build(m,o){ const R0=.26,n=12; for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; m.tube([sin(a)*R0,.31+cos(a)*R0,.05],[sin(b)*R0,.31+cos(b)*R0,.05],.05,6,fc(floor(i/3)%2?0xf2efe6:0xc2201a)); }
  for(let i=0;i<4;i++){ const a=i/4*TAU+PI/4; m.tube([sin(a)*.21,.31+cos(a)*.21,.1],[sin(a+.7)*.21,.31+cos(a+.7)*.21,.1],.008,3,FM.cream); } }};
// an anchor stood on its crown in a corner, leaning back against the wall
FURN.shp_anchor={w:.75,d:.4,h:1.35,col:[[0,-.05,.3,.15,1.2]],build(m){ const I=fc(0x2a2c2e,'GLOSS',{a:.15}); m.tube([0,.12,.08],[0,1.2,-.12],.04,6,I); m.tube([-.32,1.08,-.09],[.32,1.08,-.11],.025,5,I);
  for(const s of [-1,1]){ m.tube([0,.12,.08],[s*.2,.14,.1],.04,6,I); m.tube([s*.2,.14,.1],[s*.33,.42,.06],.035,6,I); m.box(s*.33,.36,.06,.06,.16,.03,I,s*.5,63); }
  for(let i=0;i<8;i++){ const a=i/8*TAU,b=(i+1)/8*TAU; m.tube([sin(a)*.08,1.3+cos(a)*.08,-.13],[sin(b)*.08,1.3+cos(b)*.08,-.13],.015,4,I); } }};
// the splicing bench: a heavy top, a vice, a coil being worked, a rope stretched along it, fids, a mallet, whipping twine
FURN.shp_splice={w:1.8,d:.7,h:.92,front:.7,build(m,o,it,c){ const w=o.w||1.8,r=rg(c),Wd=fc(0x9a7a52,'PLANK'),col=fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]);
  m.box(0,.84,0,w/2,.08,.35,Wd,0,63); legs4(m,w/2-.04,.31,.84,.045,fc(0x5a4230)); m.box(0,.16,0,w/2-.06,.025,.3,Wd,0,63);
  m.box(-w/2+.22,.92,.26,.12,.1,.08,FM.iron); m.box(-w/2+.22,1.0,.34,.12,.04,.02,FM.iron,0,63); m.tube([-w/2+.1,1.05,-.25],[w/2-.15,.97,-.2],.016,4,col);
  SHP.coilFlat(m,w/2-.35,.92,.05,.2,.08,col); SHP.coilFlat(m,-w/2+.5,.17,0,.22,.1,fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]));
  for(let i=0;i<3;i++) m.cyl(-.15+i*.14,.92,.18,.018,.004,.2,6,i?FM.wood:FM.steel); m.cyl(.25,.92,.2,.045,.045,.09,8,fc(0xe9e4d6)); m.box(.05,.92,-.05,.13,.06,.06,fc(0x6b4630,'PLANK'),.4); m.tube([.05,.95,-.05],[.3,.95,.1],.015,4,FM.wood); }};
// a board of knots, framed and labelled (hang it)
FURN.shp_knots={w:.9,d:.05,h:.65,col:false,build(m,o,it,c){ const r=rg(c),w=o.w||.9,h=o.h||.65,K=fc(0xc9a66b); m.box(0,0,0,w/2,h,.015,fc(0x2a3a4a),0,63); frame2(m,0,0,.0,w+.04,h+.04,FM.walnut,.025);
  for(let j=0;j<2;j++) for(let i=0;i<4;i++){ const x=-w/2+w*(i+.5)/4,y=.16+j*.27; m.blob(x,y+.06,.025,.035,.035,.02,K,i+j*4,.3,0); m.tube([x-.07,y+.06,.022],[x-.02,y+.06,.025],.007,3,K); m.tube([x+.02,y+.06,.025],[x+.07,y+.02,.022],.007,3,K); m.box(x,y-.04,.016,.05,.015,.001,FM.paper,0,1); } }};
// a heap of rope on the floor, waiting to be coiled
FURN.shp_heap={w:.9,d:.8,h:.35,build(m,o,it,c){ const r=rg(c),col=fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]); for(let i=0;i<4;i++) SHP.coilFlat(m,(r()-.5)*.3,i*.07,(r()-.5)*.25,.3-i*.05,.07,col); }};
// a small ship's bell on a bracket (stand it on a counter with y, or hang it)
FURN.shp_bell={w:.3,d:.25,h:.4,col:false,build(m){ m.box(0,0,-.1,.06,.36,.012,FM.dark,0,63); m.box(0,.32,-.05,.018,.018,.06,FM.iron,0,63); m.cyl(0,.08,0,.1,.055,.2,12,FM.brass,false); m.cyl(0,.28,0,.055,.03,.04,10,FM.brass); m.tube([0,.16,0],[0,.04,0],.008,3,FM.iron); m.tube([0,.04,0],[.05,-.12,.02],.006,3,FM.cream); }};

// a table of chandlery out in the floor: trays of brass cleats, shackles, wooden blocks and hanks of line; fenders underneath
FURN.shp_tackle={w:1.6,d:.8,h:.95,front:.45,build(m,o,it,c){ const w=o.w||1.6,d=o.d||.8,r=rg(c),Wd=fc(0x6b4a32,'PLANK'),Tr=fc(0x3a2e24),n=max(2,floor(w/.4));
  m.box(0,.78,0,w/2,.05,d/2,Wd,0,63); legs4(m,w/2-.05,d/2-.05,.78,.045,Wd); m.box(0,.14,0,w/2-.06,.02,d/2-.06,Wd,0,63);
  for(let j=0;j<2;j++) for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n,z=(j-.5)*d*.5,tw=w/n/2-.03,td=d/4-.03,k=(i+j*n)%4; m.box(x,.83,z,tw,.035,td,Tr,0,63);
    for(let q=0;q<4;q++){ const px=x+(q%2-.5)*tw,pz=z+(floor(q/2)-.5)*td;
      if(k===0) m.box(px,.865,pz,.05,.022,.014,FM.brass,r()*.6,63); else if(k===1) m.tube([px-.025,.875,pz],[px+.025,.875,pz+.01],.011,4,FM.steel);
      else if(k===2) m.blob(px,.89,pz,.033,.042,.024,fc(0x8a6646),q,.1,0); else m.cyl(px,.865,pz,.03,.03,.028,6,fc(SHP.ROPE[floor(r()*SHP.ROPE.length)])); } }
  for(let i=0;i<3;i++) m.blob(-w/3+i*w/3,.28,0,.09,.12,.09,fc([0xf2efe6,0x2f5d8a,0xc2452a][(i+floor(r()*3))%3],'GLOSS',{a:.4}),i,.04,1); }};
// a barrel of oars and boathooks
FURN.shp_oars={w:.62,d:.62,h:1.9,col:[[0,0,.27,.27,1.0]],build(m,o,it,c){ const r=rg(c),Wd=fc(0x7a5638,'PLANK'); m.cyl(0,0,0,.27,.3,.75,10,Wd); for(const y of [.1,.62]) m.cyl(0,y,0,.305,.305,.04,10,FM.iron,false);
  for(let i=0;i<6;i++){ const a=i/6*TAU+r(),x=cos(a)*.14,z=sin(a)*.14,tx=x*2.2+(r()-.5)*.1,tz=z*2.2,top=1.55+r()*.35,oar=i%2===0;
    m.tube([x,.2,z],[tx,top,tz],.022,5,oar?fc(0xc79a64):fc(0x8a6646)); if(oar) m.box(tx,top-.02,tz,.07,.42,.012,fc(0xc79a64),atan2(tx,tz),63); else m.tube([tx,top,tz],[tx+.06,top+.08,tz],.012,4,FM.brass); } }};
// the chandlery's window: coils of rope, a buoy, a ship's lantern and a brass bell
SHP.SHOW.rope=(m,w,d,y,r)=>{ const n=max(2,floor(w/.5)); for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n,col=fc(SHP.ROPE[floor(r()*SHP.ROPE.length)]);
    if(i%3===1){ m.box(x,y,0,.09,.22,.09,fc(0x2a4a3a,'GLOSS',{a:.3})); m.box(x,y+.06,0,.07,.12,.092,{c:[1,.78,.4],m:MAT.GLOW,p:20},0,1|2|4|8); m.cyl(x,y+.22,0,.1,.04,.06,8,FM.brass); m.tube([x,y+.28,0],[x,y+.34,0],.02,4,FM.brass); }
    else if(i%3===2) m.blob(x,y+.14,0,.12,.14,.12,fc([0xc2452a,0xe0b13a,0xf2efe6][i%3],'GLOSS',{a:.4}),i,.04,1);
    else { SHP.coilFlat(m,x,y,0,.18,.07,col); SHP.coilFlat(m,x,y+.07,0,.15,.07,col); } } };

Object.assign(SHP,{ROPESAY:{
  salt:['Rope’s like people. Cheap ones stretch, old ones snap, and the good ones cost more than you’d think.','Forty years at sea. Now I sell the bits that stop other people going in it.',
    'That’s a bowline. Learn it. It’ll hold a boat, a horse, or a husband who wanders.','You want it by the metre or by the fathom? Fathom’s six foot. It’s also a bigger number, if you’re keen.',
    'I don’t sell anchors to people who ask what they’re for.','Nylon stretches, polyester doesn’t, hemp rots and manila smells of the tropics. Choose your sorrow.',
    'The harbourmaster buys his rope here. He also argues about the price here. It’s tradition.','Everything on this island is held together with rope. Some of it’s mine. I sleep fine.'],
  saltEarly:['Not open yet. I’m counting the cleats. There are always more than yesterday. They breed.','Half seven. The rope doesn’t mind, but the till does.','You’re keen. Fishermen are keen. Are you a fisherman? You haven’t the hands.'],
  saltLate:['Shut. I’m doing the books. The books are doing me.','Come back in the morning. The rope’ll still be here. Rope’s patient. I’m not.','I’ve tied the till shut with a rolling hitch. Professional pride.'],
  rigger:['I’m splicing an eye into this. It’s like knitting, if knitting could hold up a mast.','Mind the fid. It’s pointy on purpose.','Twenty tucks and a whipping. Then it’ll outlive us both.','Don’t touch that coil. It’s been flaked. It’s in a mood now.','I learned on my grandad’s boat. Mostly I learned to duck.'],
  cust:['I need a rope for a thing. Don’t ask about the thing.','My boat’s held together with tape and optimism. I’m upgrading the optimism.','Twelve metres of blue braid. My wife chose blue. The boat’s red. It’s a statement.',
    'I came in for a shackle. I’ve been here an hour. I know a lot about shackles now.','He showed me a knot. I’ve forgotten it already. I nodded, though.','Is this the rope you use for mooring, or for hanging washing? Asking for a boat.'],
  rope:['Coils of hemp, manila, nylon and polyester, labelled by weight and by what they’ll hold. One label just says “A LOT”.','Braided rope in navy, red and a green the colour of a seasick passenger.','A coil of three-strand manila that smells of hot countries and old boats.','Thin line for flags, thick line for ships, and a middling one for those who aren’t sure.'],
  reels:['Drums of rope, sold by the metre off the brass measure. A notice: “WE CUT ONCE. MEASURE TWICE.”','You give a drum a turn. It is heavier than it looks and much more patient than you.','The ends of the rope hang off the front rail, waiting to be bought like dogs at a pound.'],
  knots:['Bowline, sheet bend, clove hitch, reef knot, rolling hitch, figure of eight, monkey’s fist, and one labelled “KNOT”.','A brass plate: “TIED BY E. KNOTT, 1961. DO NOT ATTEMPT AT HOME.”','You try to remember how a bowline goes. The rabbit comes out of the hole, and then gets lost.'],
  anchor:['A fisherman’s anchor, taller than a child and much heavier. The tag says “POA”. Price on application. Application by crane.','The anchor has been in this corner so long it’s holding the shop down.','Somebody has hung their hat on the anchor. It is the safest hat in town.'],
  splice:['An eye splice half done: the strands tucked over and under like a plait for a giant.','Fids, a mallet, whipping twine and a knife with a handle worn into the shape of one particular hand.','A rope stretched the length of the bench, being made into something that will outlive the boat.'],
  tackle:['Trays of brass cleats, galvanised shackles, wooden blocks and swivels. Everything a boat needs to stay a boat.','A wooden block with a brass sheave. You spin it. It purrs.','A tray of shackles marked “ODDS”. Nothing in it matches anything else. Very like a harbour.'],
  heap:['A heap of rope waiting to be coiled. It looks like a sleeping animal. It is, in a way.','Somebody has started flaking this down and then had a better idea.'],
  bell:['You ring the bell. From somewhere in the back: “Coming!” Nobody comes.','Ding. A ship’s bell, small enough for a cupboard, loud enough for a harbour.','You ring it again. The old salt doesn’t look up. “Once is the shop. Twice is a fire.”'],
  bellShut:['You ring the bell. The shop rings back, in the empty way shops do at night.','The bell is tied up with a reef knot so nobody rings it. You’ve rung it anyway, quietly.'],
  shut:['The shop is shut. The coils sit on their pegs in the half-dark like sleeping bats.','Closed. The rope smells stronger at night, of tar and somebody else’s holidays.'],
}});
SHP.ropeMenu=c=>VL.menu(c.name||'Chandlery',SHP.cyc(c,SHP.ROPESAY.salt),[
  ...SHP.goods(SHP.GOT.rope,[['Ten metres of three-strand',12,'Hemp, tarred. Smells like a harbour at dusk.',()=>'Coiled for you and tied off with a flourish'],['Blue braided line',9,'For the boat that has everything but rope',()=>'He coils it. You could never coil it like that'],
    ['Brass cleat',6,'Holds a boat, a rope, or a grudge'],['Galvanised shackle',4,'Undo it once and you’ll never do it up again'],['Fisherman’s jumper',38,'Itchy, warm and smelling faintly of herring',()=>'It will outlast you']]),
  VL.food('Ship’s biscuits',2,8,'Hard enough to patch a hull. You soften one with patience.'),VL.food('Tin of mint humbugs',3,10,'Clears your head, your nose and most of your teeth.')]);

VEN.rope={name:'Chandlery',door:'the chandlery',ex:.84,hours:VL.open(8,17.5),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,8,17.5),E=SHP.ends(c),S=SHP.ROPESAY,{W,D}=c,lit=T.lit,ss=['left','right'],far=E.sd;
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.3,2.6,4.0),front:{name:'chandlery',floor:SHP.sp(c,['plank','dark','oak'],1),wall:SHP.sp(c,['sage','cream','sky','plaster'],2),light:{kind:'pendant',col:'warm',k:1.35*lit,shade:SHP.sp(c,[0x2c4a3e,0x23304a,0x6a2a22],3),n:SHP.lgrid(W,D*.7,3.2)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'rigging loft',floor:'plank',wall:'wood',light:{kind:'bulb',col:'warm',k:T.day?1.3:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back, the old salt behind it with coils of rope on the wall at his back; a ship's bell on the counter
  const counter=SHP.across(c,F,E.sd,{max:3.8,col:FM.dark,top:FM.oak,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  const coilB=SHP.hangRow(c,'shp_coils',F,['back'],[.98],1.3,{w:1.2});
  if(counter){ const [bx,bz]=c.at(counter,-(counter.o.w/2-.25),.05); c.put('shp_bell',bx,bz,counter.yaw,{y:1.02}); }
  // the shop window: rope, a buoy and a lantern on show; an anchor in the far corner
  const anchor=VL.corners(c,'shp_anchor',F,{},far==='left'?['lf','fl','rf','fr']:['rf','fr','lf','fl']); if(anchor) SHP.lookAt(c,anchor,'Look at the anchor',S.anchor,{d:.45});
  const wins=SHP.windows(c,F,'rope',2,{cloth:0x23304a});
  // the rope drums by the counter, against a solid wall if one is free, else standing out in the floor; a barrel of oars in a corner
  const zr=cz+1.5,sides=[far,VL.opp[far]].sort((p,q)=>(c.ext[p]?1:0)-(c.ext[q]?1:0));
  const reels=SHP.wallAny(c,'shp_reels',F,sides.flatMap(s=>[zr,zr+.6,zr+1.2].map(z=>[s,SHP.t(c,F,s,z)])),{w:1.5})||VL.mid(c,'shp_reels',F,PI/2,{w:1.2,dz:-.4})||VL.mid(c,'shp_reels',F,0,{w:1.2});
  if(reels) SHP.lookAt(c,reels,'Turn the rope drums',S.reels,{d:.5});
  VL.corners(c,'shp_oars',F,{},far==='left'?['lb','rb','lf','rf']:['rb','lb','rf','lf']);
  // a table of tackle out in the floor of a wide shop
  const tackle=W>=6.2?VL.mid(c,'shp_tackle',F,0,{w:min(1.8,W*.22),dz:.4}):null; if(tackle) SHP.lookAt(c,tackle,'Rummage through the tackle',S.tackle,{d:.5});
  // the walls: shelves of coils where there is no window (nets above them), low crates of buoys under the windows
  const shH=min(1.6,c.H-1.15),shelves=[],z0=cz+.75,zf=R.z1-.9;
  for(const s of ss){ if(c.ext[s]) continue; shelves.push(...SHP.alongZ(c,'shp_ropeshelf',F,s,z0,zf,{gap:.06,max:5},{w:1.2,h:shH})); }
  // a short unit wherever a wall is left, if the long runs found none (a shallow shop)
  if(!shelves.length){ const it=SHP.wallAny(c,'shp_ropeshelf',F,ss.flatMap(s=>[.5,.35,.65,.2,.8].map(f=>SHP.sf(s,f))),{w:.9,h:shH}); if(it) shelves.push(it); }
  const buoys=[]; for(const s of ss){ if(!c.ext[s]) continue; buoys.push(...SHP.alongZ(c,'shp_buoys',F,s,z0,zf,{gap:.25,max:3},{keep:true})); }
  if(!buoys.length){ let it=VL.corners(c,'shp_buoys',F,{},far==='left'?['lf','rf']:['rf','lf'])||SHP.wallAny(c,'shp_buoys',F,ss.flatMap(s=>[.7,.55,.4].map(f=>SHP.sf(s,f))),{});
    for(let k=0;k<12&&!it;k++){ const q=VL.spot(c,F,[R.x0+.6,max(cz+1.6,R.z1-3.0),R.x1-.6,R.z1-1.0]); if(q) it=c.tryPut('shp_buoys',q[0],q[1],c.rr(-.3,.3),{keep:true}); } if(it) buoys.push(it); }
  if(shelves.length) VL.lookAt(c,shelves[0],'Look at the rope',S.rope,{d:.5}); else if(coilB.length) SHP.lookAt(c,coilB[0],'Look at the rope',S.rope,{d:.9});
  for(const it of shelves.filter((_,i)=>i%2===0)){ const s=VL.sideOf(it); c.hang('shp_net',F,s,VL.tOf(c,F,s,it.x,it.z),shH+.1,{w:1.3,h:min(.8,c.H-shH-.3)}); }
  // the knot board and a life ring on whatever wall is left
  const kb=SHP.hangAny(c,'shp_knots',F,[[far,.3],[far,.55],[VL.opp[far],.3],[VL.opp[far],.55],[far,.75],[VL.opp[far],.75],['back',.5]],1.35,{});
  if(kb) SHP.lookAt(c,kb,'Study the knot board',S.knots,{d:.55});
  SHP.hangAny(c,'shp_lifering',F,[[VL.opp[far],.8],[far,.85],[VL.opp[far],.5],['front',.5]],1.55,{});
  // people
  const salt={role:'Old salt',dress:'shp_salt'},menu=SHP.ropeMenu(c);
  if(T.open){ const k=VL.behind(c,counter,{...salt,menu,verb:'Buy from'}); if(!k&&counter) VL.on(c,counter,'Buy rope',{menu});
    SHP.browse(c,F,[...shelves,reels,tackle,...wins],VL.count(c,3),{lines:S.cust}); }
  else if(T.early||T.late) VL.behind(c,counter,{...salt,pose:'work',lines:T.early?S.saltEarly:S.saltLate});
  if(!T.open&&counter){ const [bx,bz]=c.at(counter,-(counter.o.w/2-.3),.75); VL.look(c,bx,bz,'Ring the bell',T.night?S.bellShut:S.bell,{it:counter,r:1.1,sfx:'ping'}); }
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // the rigging loft: the splicing bench, coils on the walls, a heap of rope waiting, the rigger at work
  if(P.back!==null){ const B=c.R(P.back),bench=VL.wall(c,'shp_splice',P.back,['back','left','right'],{w:min(1.8,B.x1-B.x0-1.4)},[.5,.3,.7]);
    if(bench){ VL.above(c,bench,'shp_coils',1.25,{w:min(1.2,bench.o.w),h:.8}); SHP.lookAt(c,bench,'Look at the splicing bench',S.splice,{d:.5}); }
    for(const s of ss) c.along('shp_ropeshelf',P.back,s,{gap:.08,max:2},{w:1.0,h:min(1.9,c.H-.5)});
    if(B.x1-B.x0>4.2) c.along('shp_ropeshelf',P.back,'back',{gap:.1,max:2},{w:1.0,h:min(1.9,c.H-.5)});
    SHP.hangRow(c,'shp_coils',P.back,['back','left','right'],[1.0],1.4,{w:1.1,h:.85},3);
    let heap=null; for(let k=0;k<4&&!heap;k++){ const hp=VL.spot(c,P.back); if(hp) heap=c.tryPut('shp_heap',hp[0],hp[1],c.rr(-PI,PI)); } if(heap&&!bench) VL.lookAt(c,heap,'Look at the rope',S.heap);
    if(T.open&&bench&&c.chance(.75)) SHP.atWork(c,bench,{role:'Rigger',dress:'shp_rigger',lines:S.rigger}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the tailor (Moth Tailors): bolts of cloth, mannequins, a fitting room, the workroom
SHP.CLOTH=[0x2a3448,0x3a3b3f,0x6b6d70,0x5a4636,0x5a6248,0xb08f62,0x34363d,0x5e2a2a,0xd8cfb8,0x3d5577,0x4a4a52,0x7a6a52];
// a tailor's dummy on a tripod: a jacket with lapels, a shirt front and a tie (o.col the cloth), or o.bare a linen dress form with a
// tape measure round its shoulders
FURN.shp_mannequin={w:.55,d:.42,h:1.6,col:[[0,0,.2,.17,1.6]],build(m,o,it,c){ const r=rg(c),Wd=FM.walnut,J=fc(o.col??SHP.CLOTH[floor(r()*7)],'CARPET'),Sk=fc(0xd9cbb0,'CARPET');
  for(let i=0;i<3;i++){ const a=i/3*TAU+.5; m.tube([0,.03,0],[sin(a)*.2,.01,cos(a)*.2],.016,4,Wd); } m.tube([0,0,0],[0,.9,0],.018,5,Wd);
  if(o.bare){ m.blob(0,1.08,0,.16,.19,.115,Sk,3,.02,1); m.blob(0,1.31,0,.19,.13,.12,Sk,4,.02,1); m.cyl(0,1.42,0,.05,.045,.08,8,Sk); m.cyl(0,1.5,0,.055,.02,.03,8,Wd);
    const Y=fc(0xe0c43a); m.tube([-.15,1.42,.05],[.15,1.42,.06],.007,3,Y); m.tube([.15,1.42,.06],[.13,1.12,.12],.007,3,Y); m.tube([-.15,1.42,.05],[-.14,1.18,.12],.007,3,Y); return; }
  const Lp=fc(mulc(J.c,.75),'CARPET'),Sh=fc(0xf2efe6),Ti=fc([0x6a2a2a,0x2a3a5a,0x4a5a3a,0x8a6a2a][floor(r()*4)],'GLOSS',{a:.3});
  m.blob(0,1.08,0,.18,.24,.12,J,3,.02,1); m.blob(0,1.32,0,.21,.14,.125,J,4,.02,1); m.cyl(0,1.42,0,.05,.045,.08,8,Sk); m.cyl(0,1.5,0,.055,.02,.03,8,Wd);
  m.tri([-.07,1.44,.128],[0,1.2,.128],[.07,1.44,.128],Sh); m.tri([-.018,1.4,.131],[0,1.18,.131],[.018,1.4,.131],Ti);
  m.tri([-.08,1.45,.127],[-.12,1.3,.125],[-.01,1.18,.13],Lp); m.tri([.08,1.45,.127],[.01,1.18,.13],[.12,1.3,.125],Lp);
  for(const s of [-1,1]) m.tube([s*.2,1.4,0],[s*.23,.98,.03],.045,6,J); for(let i=0;i<2;i++) m.box(0,1.08-i*.1,.122,.012,.02,.004,FM.dark,0,1);
  if(o.flower) m.blob(-.11,1.33,.13,.02,.02,.015,fc(0xc2201a),1,.2,0); }};
// shelving stacked with flat bolts of suiting, a paper ticket on some
FURN.shp_bolts={w:1.2,d:.45,h:2.0,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.45,h=o.h||2.0,W=fc(o.col||0x4a3424,'PLANK'),r=rg(c),n=clamp(floor((h-.1)/.32),3,6),sp=(h-.08)/n,k=max(2,floor((w-.06)/.3)),bw=(w-.06)/k;
  m.box(0,0,-d/2+.01,w/2,h,.01,W); for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,h,d/2,W); m.box(0,h-.02,0,w/2,.02,d/2,W,0,63); m.box(0,0,0,w/2,.06,d/2,W,0,63);
  for(let i=0;i<n;i++){ const y=.06+i*sp; m.box(0,y,0,w/2-.03,.018,d/2,W,0,63);
    for(let j=0;j<k;j++){ const x=-w/2+.03+bw*(j+.5); let yy=y+.018; for(let q=0,st=1+floor(r()*3.5);q<st;q++){ const t=.05+r()*.035; if(yy+t>y+sp-.04) break;
      m.box(x,yy,0,bw/2-.02,t,d/2-.05,fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET'),0,63); yy+=t; } if(r()<.3) m.box(x,y+.03,d/2-.045,.04,.025,.002,FM.paper,0,1); } } }};
// the cutting table: cloth laid out with brown-paper pattern pieces on it, shears, a yardstick, tape, chalk, folded lengths at one end
FURN.shp_cutting={w:2.0,d:1.0,h:.9,front:.6,build(m,o,it,c){ const w=o.w||2.0,d=o.d||1.0,r=rg(c),Wd=fc(0x8a6a48,'PLANK'),Lg=fc(0x5a4230),Pa=fc(0xc8a878),cl=fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET');
  m.box(0,.82,0,w/2,.06,d/2,Wd,0,63); legs4(m,w/2-.05,d/2-.05,.82,.05,Lg); m.box(0,.15,0,w/2-.06,.02,d/2-.06,Lg,0,63);
  m.box(-.12,.88,0,w/2-.3,.005,d/2-.12,cl,0,63); m.box(-.35,.886,-.08,w*.15,.004,d*.22,Pa,.1,63); m.box(w*.12,.886,.1,w*.11,.004,d*.16,Pa,-.15,63);
  m.box(-.2,.885,d/2-.2,w*.18,.002,.004,FM.cream,.05,63); m.box(0,.886,d/2-.07,w/2-.1,.012,.016,fc(0xd8c070),0,63);
  m.box(w*.2,.886,-d*.25,.11,.012,.014,FM.steel,.4,63); m.box(w*.2-.08,.886,-d*.25+.035,.035,.016,.03,FM.dark,.4,63); SHP.coilFlat(m,-w/2+.35,.886,d*.25,.06,.02,fc(0xe0c43a)); m.box(.05,.886,d*.32,.03,.012,.012,FM.cream,.3,63);
  for(let i=0;i<3;i++) m.box(w/2-.17,.88+i*.055,-.1,.13,.055,.22,fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET'),(r()-.5)*.15,63); }};
// an old black treadle sewing machine with gold lining on its table: the cast-iron frame, the drive wheel, a sleeve under the foot
FURN.shp_sewing={w:1.0,d:.55,h:1.06,front:.6,build(m,o,it,c){ const w=o.w||1.0,d=o.d||.55,r=rg(c),Wd=fc(0x5a3a26,'PLANK'),I=fc(0x22211f),Bk=fc(0x141416,'GLOSS',{a:.5}),G=fc(0xc9a44a,'GLOSS',{a:.4}),cl=fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET');
  m.box(0,.72,0,w/2,.04,d/2,Wd,0,63); m.box(w/2-.14,.5,0,.12,.22,d/2-.03,Wd,0,63);
  for(const s of [-1,1]){ const x=s*(w/2-.07); m.tube([x,0,-d/2+.06],[x,.72,-.05],.02,4,I); m.tube([x,0,d/2-.06],[x,.72,.05],.02,4,I); m.tube([x,.02,-d/2+.06],[x,.02,d/2-.06],.018,4,I); }
  m.box(0,.06,.03,.22,.025,.13,I,0,63); SHP.drum(m,-w/2+.13,.3,0,.17,.03,'x',I); m.tube([-w/2+.13,.3,0],[0,.08,.03],.006,3,FM.dark);
  m.box(-.05,.76,0,.24,.045,.11,Bk,0,63); m.box(.15,.8,0,.05,.22,.06,Bk,0,63); m.box(-.03,.98,0,.23,.075,.055,Bk,0,63); m.box(-.23,.85,0,.04,.17,.05,Bk,0,63);
  SHP.drum(m,.23,1.0,0,.07,.03,'x',FM.chrome); m.box(-.03,1.0,.056,.17,.02,.001,G,0,1); m.box(-.05,.78,.111,.18,.015,.001,G,0,1);
  m.cyl(.05,1.055,0,.016,.016,.04,6,fc(0xc2452a)); m.tube([-.23,.85,0],[-.23,.79,0],.003,3,FM.steel); m.box(-.28,.762,.04,.16,.006,.12,cl,.25,63); m.tube([-.3,.77,.15],[-.38,.6,.3],.03,5,cl);
  m.blob(.36,.78,.12,.04,.03,.04,fc(0xa83a3a),1,.1,0); for(let i=0;i<3;i++) m.cyl(.3+i*.04,.76,-.15,.014,.014,.04,6,fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)])); }};
// the pressing table: a padded top, a sleeve board, a heavy iron on its rest, a steam bottle on a bracket, trousers waiting over the end
FURN.shp_press={w:1.4,d:.55,h:1.3,front:.6,build(m,o,it,c){ const w=o.w||1.4,r=rg(c),Wd=fc(0x6b4a32,'PLANK'),Pd=fc(0xd8d2c4,'CARPET'),cl=fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET');
  m.box(0,.84,0,w/2,.05,.27,Wd,0,63); legs4(m,w/2-.05,.22,.84,.04,Wd); m.box(0,.89,0,w/2-.02,.025,.25,Pd,0,63);
  m.box(-w/2+.3,.915,0,.22,.03,.06,Wd,0,63); m.box(-w/2+.3,.945,0,.2,.012,.055,Pd,0,63);
  m.box(.15,.915,.05,.11,.05,.06,FM.steel,.3,63); m.tube([.11,.98,.04],[.2,.98,.08],.012,4,FM.dark); m.box(.42,.915,.08,.08,.012,.08,FM.iron,0,63);
  m.tube([.4,.94,-.22],[.4,1.15,-.24],.012,4,FM.iron); m.cyl(.4,1.15,-.24,.07,.07,.16,8,FM.chrome); m.tube([.4,1.17,-.17],[.18,.99,.04],.008,4,FM.dark);
  m.box(w/2-.04,.5,0,.03,.42,.17,cl,0,63); m.box(w/2-.16,.915,0,.12,.02,.17,cl,0,63); }};
// a three-way mirror with a fitting box in front of it to stand on (the box claims no floor: someone stands on it)
FURN.shp_triple={w:1.4,d:1.0,h:2.0,front:.35,col:o=>{ const w=o.w||1.4,d=o.d||1.0; return [[0,-d/2+.05,w*.2,.05,2.0],[-w*.38,-d/2+.16,w*.13,.14,2.0],[w*.38,-d/2+.16,w*.13,.14,2.0]]; },build(m,o,it,c){ const w=o.w||1.4,d=o.d||1.0,Fr=fc(0x3a2a1e,'PLANK'),pw=w*.2;
  const panel=(x,z,a,hw)=>{ m.box(x,.12,z,hw,1.82,.03,Fr,a,63); m.box(x+sin(a)*.032,.2,z+cos(a)*.032,hw-.05,1.66,.002,FM.mirror,a,1); };
  panel(0,-d/2+.04,0,pw); for(const s of [-1,1]) panel(s*(pw+w*.13*cos(.6)),-d/2+.04+w*.13*sin(.6),-s*.6,w*.13); m.box(0,0,-d/2+.05,pw+.02,.12,.06,Fr,0,63);
  m.cyl(0,0,.1,.36,.36,.12,14,fc(0x4a3424,'PLANK')); m.cyl(0,.12,.1,.34,.34,.004,14,fc(0x5a2a2a,'CARPET')); }};
// a fitting room: a panelled booth against a wall with a mirror, a hook and a seat inside and a curtain drawn back across the front
FURN.shp_booth={w:1.25,d:1.25,h:2.15,front:.4,col:o=>{ const w=o.w||1.25,d=o.d||1.25; return [[-w/2+.03,0,.03,d/2,2.1],[w/2-.03,0,.03,d/2,2.1],[0,-d/2+.03,w/2,.03,2.1],[w/2-.22,-d/2+.22,.16,.16,.45]]; },build(m,o,it,c){ const w=o.w||1.25,d=o.d||1.25,h=2.1,r=rg(c),P=fc(o.col||0x5a4030,'PLANK'),Cu=fc(o.cloth||0x6a2a2a,'CARPET'),J=fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET');
  for(const s of [-1,1]) m.box(s*(w/2-.03),0,0,.03,h,d/2,P); m.box(0,0,-d/2+.03,w/2,h,.03,P); m.box(0,h-.06,d/2-.03,w/2,.06,.03,P,0,63);
  m.box(0,.35,-d/2+.062,.26,1.45,.004,FM.mirror,0,1); frame2(m,0,.35,-d/2+.064,.56,1.49,FM.brass,.015);
  m.tube([-w/2+.07,1.72,-d/2+.3],[-w/2+.17,1.72,-d/2+.3],.008,3,FM.brass); m.box(-w/2+.09,1.02,-d/2+.3,.03,.66,.2,J,0,63);
  m.box(w/2-.22,0,-d/2+.22,.16,.44,.16,fc(0x6b4a32,'PLANK')); m.box(w/2-.22,.44,-d/2+.22,.17,.04,.17,Cu,0,63);
  m.tube([-w/2+.03,h-.1,d/2-.08],[w/2-.03,h-.1,d/2-.08],.012,4,FM.brass); for(let i=0;i<6;i++) m.box(-w/2+.08+i*.06,.04,d/2-.08+(i%2?.02:-.02),.04,h-.16,.008,Cu,i%2?.35:-.35,1|2); }};
// brown-paper patterns hanging from hooks on a rail (hang it)
FURN.shp_patterns={w:1.0,d:.08,h:.95,col:false,build(m,o,it,c){ const w=o.w||1.0,r=rg(c),n=max(3,floor(w/.15)); m.tube([-w/2,.92,.03],[w/2,.92,.03],.01,4,FM.iron); for(const s of [-1,1]) m.box(s*w/2,.86,0,.015,.1,.03,FM.iron,0,63);
  for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n,L=.45+r()*.4; m.tube([x,.92,.03],[x,.88,.04],.004,3,FM.steel); m.box(x,.88-L,.045+i*.003,.06+r()*.03,L,.002,fc(i%3?0xc8a878:0xd6bd8e),(r()-.5)*.1,1|2); m.box(x,.8-L*.3,.05+i*.003,.03,.012,.001,FM.dark,0,1); } }};
// a rail of finished suits waiting to be collected, some in paper covers, a ticket on each
FURN.shp_suitrail={w:1.5,d:.55,h:1.75,front:.5,col:o=>[[0,0,(o.w||1.5)/2,.26,1.75]],build(m,o,it,c){ const w=o.w||1.5,r=rg(c);
  for(const s of [-1,1]){ m.tube([s*w/2,0,0],[s*w/2,1.7,0],.016,5,FM.brass); m.tube([s*w/2,.02,-.25],[s*w/2,.02,.25],.014,4,FM.brass); } m.tube([-w/2,1.7,0],[w/2,1.7,0],.014,5,FM.brass);
  for(let x=-w/2+.1;x<w/2-.06;x+=.12){ const bag=r()<.35,L=bag?1.05:.75; m.tube([x,1.7,0],[x,1.64,0],.004,3,FM.steel); m.box(x,1.63-L,0,.028,L,.23,bag?fc(0xd8d2c4,'GLOSS',{a:.15}):fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET'));
    m.box(x+.03,1.5-L*.3,.08,.001,.05,.035,FM.paper,0,63); } }};
// a table out in the floor of a wide shop: stacks of folded shirts, ties fanned in the middle, boxed collars on the shelf under it
FURN.shp_shirttable={w:1.4,d:.8,h:.95,front:.45,build(m,o,it,c){ const w=o.w||1.4,d=o.d||.8,r=rg(c),Wd=fc(0x4a3020,'PLANK'),y=.78,SH=[0xf2efe6,0xc9d6e3,0xe6d8c8,0xd8e4d0,0xe8d0d8,0x2a3448];
  m.box(0,y-.05,0,w/2,.05,d/2,Wd,0,63); legs4(m,w/2-.04,d/2-.04,y-.05,.035,Wd); m.box(0,.12,0,w/2-.07,.02,d/2-.07,Wd,0,63);
  for(const sx of [-1,1]) for(const z of [-d/4+.02,d/4-.02]) for(const k of [0,1]){ const x=sx*(w/2-.17-k*.27),n=2+floor(r()*4); for(let q=0;q<n;q++) m.box(x+(r()-.5)*.015,y+q*.034,z,.11,.034,.14,fc(SH[floor(r()*SH.length)],'CARPET'),(r()-.5)*.05,63); }
  for(let i=0;i<5;i++){ const a=-.5+i*.25; m.box(sin(a)*.08,y+.002,cos(a)*.06,.022,.004,.13,fc([0x6a2a2a,0x2a3a5a,0x4a5a3a,0x8a6a2a,0x3a2a4a][i],'GLOSS',{a:.3}),a,63); }
  for(let i=0;i<4;i++) m.box(-w/2+.25+i*(w-.5)/3,.14,0,.12,.07,.17,fc([0xe8e0cc,0x2a3448,0x5e2a2a][i%3]),(r()-.5)*.2,63); }};
// the tailor's window: folded shirts at the ends, ties fanned out at the front, a bolt of cloth unrolled along the glass
SHP.SHOW.tailor=(m,w,d,y,r)=>{ const cl=fc(SHP.CLOTH[floor(r()*SHP.CLOTH.length)],'CARPET'); m.box(0,y,-d/2+.1,w/2-.1,.006,.07,cl,0,63); SHP.drum(m,-w/2+.16,y+.05,-d/2+.1,.05,.14,'z',cl);
  for(const s of [-1,1]){ const x=s*(w/2-.2); for(let i=0;i<3;i++) m.box(x,y+i*.035,.08,.12,.035,.1,fc([0xf2efe6,0xc9d6e3,0xe6d8c8][i],'CARPET'),s*.1,63); }
  for(let i=0;i<5;i++){ const a=-.5+i*.25; m.box(sin(a)*.1,y+.002,-d/2+.2+cos(a)*.05,.022,.004,.11,fc([0x6a2a2a,0x2a3a5a,0x4a5a3a,0x8a6a2a,0x3a2a4a][i],'GLOSS',{a:.3}),a,63); } };

Object.assign(PEDLOOK,{
  // the tailor: shirt sleeves, a waistcoat and a tape measure's worth of patience
  shp_tailor:()=>makeLook({hair:pick([0xd8d4cc,0x8d8d8a,0x2a2420,0x4a3a2a],R),top:pick([0xf2efe6,0xe6e8ee],R),bot:pick([0x2e3138,0x3a3b3f],R),shoe:0x1a1614,acc:pick([0x3a3b3f,0x4a3a2c,0x2a3448],R),wear:['trouser','sleeve','waist','hairS']}),   // (the shop's lines call the tailor 'he')
  shp_machinist:()=>makeLook({top:pick([0x7a8a9a,0x9a7a6a,0x6a7a6a],R),bot:0x3a3a3c,shoe:0x2a2420,acc:0xb8b0a0,wear:['skirt','sleeve','jacket',R()<.6?'bun':'hairL']}),
  shp_cutter:()=>makeLook({hair:pick([0x2a2420,0x8d8d8a],R),top:0xf2efe6,bot:0x34363d,shoe:0x1a1614,acc:0x5a4636,wear:['trouser','sleeve','jacket','hairS']}),
});
SHP.TAILFIT={'Night driver':'The driving jacket. It says “I know the way”, even when you don’t.','Dock hand':'The dock hand’s jumper and a woolly hat. Honest, warm, and faintly of rope.',
  'Boardwalk':'Sun hat, shades and shorts. You look like a postcard nobody sent.','Black tie, no tie':'Black tie, no tie. You look like the best man after the speech went wrong.',
  'Sunday best':'Your Sunday best. Even the mirror sits up straighter.','Race crew':'Race colours and a cap. You look fast standing still.'};
SHP.TAILPRICE=[40,25,30,60,50,35];
Object.assign(SHP,{TAILSAY:{
  tailor:['A suit should fit like a good alibi: snug, and nobody asks questions.','Stand still. No, stiller. You breathe like someone with a lot on their mind.','I’ve dressed three mayors, two bishops and a man who said he was a duke. The duke paid cash.',
    'Off the peg is for coats and for people in a hurry. Which are you?','Your left shoulder sits lower than your right. Everybody’s does. I won’t tell anyone.','We don’t do zips. Buttons are a commitment.',
    'Moths? We don’t have moths. We have the name. It keeps them away, like a scarecrow.','Inside leg? Don’t be shy. I’ve measured worse. I’ve measured the harbourmaster.'],
  tailorEarly:['We open at nine. I’m chalking. Chalk waits for nobody.','Not yet. The shears are still waking up.','If it can’t wait, it’s a wedding or a funeral. Either way, come back at nine and stand up straight.'],
  tailorLate:['Closed. I’m pressing tomorrow’s trousers so tomorrow looks its best.','Come back in the morning. I can’t see a hem by lamplight, whatever my wife says.','Shut. The jackets are on the rail with their tickets on, like children waiting for a train.'],
  machinist:['Not while I’m on a buttonhole. … Go on, then. What?','This machine’s older than my mother. It runs better, too.','Forty stitches to the inch. Count them if you like. I did, once. Never again.',
    'I do the linings. Nobody sees the linings. That’s how you know they’re good.','The treadle keeps your legs young. My knees disagree.'],
  cutter:['Measure twice, cut once, apologise never.','The chalk line is a promise. The shears keep it.','This cloth came from a mill up north. It’s seen more weather than you have.','Don’t lean on the table. It’s a table, not a bar.'],
  fitted:['He says I’ve got a swimmer’s shoulders. I can’t swim.','I’m getting married on Saturday. Or the suit is. Depends how Friday goes.','Third fitting. I’m starting to think the suit is trying me on.','He put a pin in my leg just now. Not on purpose, he says.'],
  cust:['I need a jacket for a funeral. My own, by the look of the prices.','I came in for a button. I’m leaving with a waistcoat. Don’t ask me how.','This cloth feels like a cloud that went to university.',
    'My husband needs trousers. He won’t come in. I’m measuring him by guesswork and grudges.','Is that one tweed? It looks like a hillside in November.','He said I’m a forty-two long. I’ve never felt so seen.'],
  cloth:['Bolts of worsted, flannel, tweed and linen, stacked by weight. A ticket on each in neat copperplate.','You feel a corner of navy worsted. Soft, heavy, and worth more than your shoes.',
    'A herringbone tweed that smells faintly of sheep and of rain.','Pinstripe in charcoal, chalk-stripe in navy, and one bolt of mustard check nobody has ever dared.'],
  mirror:[()=>SHP.TAILFIT[OUTFITS[PL.outfit]?.name]||'You look like yourself, which is a start.','The three-way mirror shows you a side of yourself you’ve never met. It isn’t your good side.','You turn. The mirror turns. Neither of you is convinced.'],
  cheval:[()=>SHP.TAILFIT[OUTFITS[PL.outfit]?.name]||'Head to toe in one glass. It takes in everything, including the bits you’d rather it didn’t.','A long mirror on a stand, tilted to be kind. You tilt it back to be honest. It is less kind.','Over your shoulder in the glass, the tailor studies your hem the way a doctor reads an X-ray.'],
  booth:[()=>'The fitting-room mirror is very kind. '+(SHP.TAILFIT[OUTFITS[PL.outfit]?.name]||''),'A hook, a hanger, a stool and a curtain that doesn’t quite reach. Fitting rooms are the same the world over.','Someone has left a pin in the carpet. You find it with your foot.'],
  mann:['The dummies wear the window’s best suits and the expressions of men waiting for a bus.','A tag on a sleeve: “BESPOKE. ASK INSIDE. DON’T TOUCH THE DUMMY.”','One of the dummies has a carnation in its buttonhole. Somebody here is a romantic.'],
  table:['Brown-paper patterns on navy cloth, and chalk lines like a map of somewhere expensive.','Shears as long as your forearm, a yardstick worn pale at the six-inch mark, a lump of tailor’s chalk.','A pattern marked “MR D., HARBOUR VIEW, SECOND FITTING”. You don’t ask.'],
  sewing:['An old black treadle machine with gold lining, a half-made sleeve under the foot.','You rock the treadle. The needle dips twice and the machine sighs, as if it remembers better days.','A pin cushion like a tomato, bristling. The machine waits.'],
  patterns:['Paper patterns on hooks, each with a name: “ALDERMAN P.”, “REV. JOLLY”, “THE TALL ONE”.','Brown-paper ghosts of every customer, hung by the neck. Tailors are an odd lot.','A pattern for a very small waistcoat. A dog’s, possibly. You hope a dog’s.'],
  press:['A pressing table, a sleeve board and an iron as heavy as a brick. The steam has curled the wallpaper.','Trousers folded over the end, waiting for creases sharp enough to post letters through.'],
  rail:['Finished suits waiting for collection, each with a ticket: “PAID”, “HALF PAID”, “ASK HIM AGAIN”.','A garment bag with a wedding date pinned to it. The date was last month.','A morning coat with a note: “FOR THE MAYOR. DO NOT LET THE MAYOR SIT DOWN.”'],
  shirts:['Shirts folded round a sheet of card, collars up, like a choir that has been told to wait.','Ties rolled, never folded. A folded tie is a crease looking for a wedding.',
    'Every collar size from fourteen to eighteen. Somewhere in town is a neck for each of them, and he knows which.'],
  made:['He takes your measurements, mutters numbers, and twenty minutes later it fits as if it was waiting for you.','Measured, pinned, chalked, cut, stitched and pressed. You feel like a better-paid version of yourself.','It fits. The tailor looks at you the way a painter looks at a finished wall.'],
  pressed:['Pressed. The creases could cut bread.','Steamed and brushed. You feel two inches taller and a pound lighter.'],
  shut:['The shop is dark. The dummies in the window watch the street like doormen.','Shut. A rail of finished suits waits in the half-light, tickets on, for people who’ll come tomorrow.'],
}});
SHP.tailMenu=c=>{ const S=SHP.TAILSAY; return VL.menu(c.name||'Tailor',SHP.cyc(c,S.tailor),()=>[
  ...OUTFITS.map((o,i)=>[o,i]).filter(([o])=>!o.mall).map(([o,i])=>({...VL.buy(o.name,SHP.TAILPRICE[i]??40,PL.outfit===i?'You’re wearing it':'Made to measure while you wait',()=>{ PL.setOutfit(i); return pick(S.made,R); }),off:PL.outfit===i})),
  VL.buy('Press what you’re wearing',5,'Steamed, pressed and brushed',()=>pick(S.pressed,R)),
  ...SHP.goods(SHP.GOT.tailor,[['Silk tie',14,'Navy, with a very small fish on it. A discreet fish.'],['Pocket square',8,'Folded into three points, like a tiny mountain range'],['Braces',12,'Red. For holding up trousers and conversations'],['Collar stiffeners',2,'Brass. Your collar will never droop again']])]); };

VEN.tailor={name:'Tailor',door:'the tailor’s',ex:.84,hours:VL.open(9,17.5),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,9,17.5),E=SHP.ends(c),S=SHP.TAILSAY,{W,D}=c,lit=T.lit,far=E.sd,near=VL.opp[far],ss=['left','right'];
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.32,2.6,4.2),front:{name:'tailor’s',floor:SHP.sp(c,['oak','greycarpet','dark','bluecarpet'],1),wall:SHP.sp(c,['sage','navy','cream','oxblood','plaster'],2),light:{kind:'pendant',col:'warm',k:1.4*lit,shade:SHP.sp(c,[0x1f2a24,0x2a2a30,0x5a4a2a],3),n:SHP.lgrid(W,D*.7,3.0)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'workroom',floor:'plank',wall:'cream',light:{kind:'tube',col:'neutral',k:T.day?1.4:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back with bolts of cloth on the wall behind it
  const counter=SHP.across(c,F,E.sd,{max:3.2,back:1.2,col:0x3a2418,top:FM.walnut,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  const bolts=c.along('shp_bolts',F,'back',{gap:.04,max:3},{w:1.1,h:min(2.1,c.H-.6)});
  // the three-way mirror and its fitting box on a solid side wall; the fitting room against the other
  const sides=[near,far].sort((p,q)=>(c.ext[p]?1:0)-(c.ext[q]?1:0)),zs=[0,.6,1.2,1.8,2.4,3.0].map(z=>cz+1.0+z).filter(z=>z<R.z1-1.6);
  const booth=SHP.wallAny(c,'shp_booth',F,sides.flatMap(s=>zs.map(z=>[s,SHP.t(c,F,s,z)])),{});
  const ts=booth?[VL.opp[VL.sideOf(booth)],VL.sideOf(booth)]:sides,triple=SHP.wallAny(c,'shp_triple',F,ts.flatMap(s=>zs.map(z=>[s,SHP.t(c,F,s,z+.2)])),{w:1.4})||SHP.wallAny(c,'shp_triple',F,ts.flatMap(s=>zs.map(z=>[s,SHP.t(c,F,s,z+.2)])),{w:1.1});
  // a shop with no workroom: the sewing machine works in the shop itself, against a wall or just off the glass
  let shopMach=null; if(P.back===null){ const zz=[.6,1.1,1.6,2.1,2.6].map(z=>cz+z).filter(z=>z<R.z1-1.2);
    shopMach=SHP.wallAny(c,'shp_sewing',F,[['back',.1],['back',.9],...ss.flatMap(s=>zz.map(z=>[s,SHP.t(c,F,s,z)]))],{})||ss.reduce((a,s)=>a||SHP.off(c,'shp_sewing',F,s,zz.map(z=>SHP.t(c,F,s,z)),{},.1),null); }
  // no wall for the three-way mirror: a cheval glass instead, against a wall if there is one, else out in the floor
  const cheval=triple?null:SHP.wallAny(c,'shp_cheval',F,ts.flatMap(s=>zs.map(z=>[s,SHP.t(c,F,s,z)])),{col:0x3a2a1e})||VL.corners(c,'shp_cheval',F,{col:0x3a2a1e},['lb','rb','lf','rf'])||VL.mid(c,'shp_cheval',F,0,{col:0x3a2a1e,dz:.5});
  // the window: a low bed with shirts and ties, the dummies standing on it facing the street
  const wins=SHP.windows(c,F,'tailor',2,{cloth:0x2a2a30}),dums=[];
  for(const b of wins){ const n=b.o.w>=1.7?2:1; for(let i=0;i<n;i++){ const [x,z]=c.at(b,n===1?0:(i-.5)*b.o.w*.5,.05); dums.push(c.put('shp_mannequin',x,z,b.yaw+PI,{y:.45,col:SHP.CLOTH[(i*3+ihash(c.seed,i))%7],flower:i===0})); } }
  // more cloth and the suits waiting to be collected on the side walls, an armchair for whoever came along to watch
  const z0=cz+.75,zf=R.z1-.9,more=[];
  for(const s of ss){ if(c.ext[s]) continue; more.push(...SHP.alongZ(c,'shp_bolts',F,s,z0,zf,{gap:.06,max:2},{w:1.1,h:min(2.1,c.H-.6)})); }
  const rail=SHP.wallAny(c,'shp_suitrail',F,ss.flatMap(s=>[.35,.6,.8,.2,.9,.5].map(t=>[s,t])),{w:1.4})||SHP.wallAny(c,'shp_suitrail',F,ss.flatMap(s=>[.3,.7,.15,.85,.5].map(t=>[s,t])),{w:1.0});
  if(W>=5.2){ const ch=SHP.wallAny(c,'armchair',F,sides.flatMap(s=>[R.z1-1.4,R.z1-2.2].map(z=>[s,SHP.t(c,F,s,z)])),{col:0x5e2a2a}); if(ch) VL.seats(c,ch); }
  const mir=SHP.hangAny(c,'mirror',F,ss.flatMap(s=>[.5,.3,.7].map(t=>[s,t])),.35,{w:.6,h:1.6,frame:0x8a6a2a});
  // a wide shop: a table of shirts and ties out in the floor, between the door and the counter
  const shirts=W>=6.0?VL.mid(c,'shp_shirttable',F,0,{dz:.5})||VL.mid(c,'shp_shirttable',F,PI/2,{dz:.5,w:1.2}):null;
  // things to look at
  const cloth=bolts[0]||more[0]; if(cloth) SHP.lookAt(c,cloth,'Feel the cloth',S.cloth,{d:.5});
  if(booth) SHP.lookAt(c,booth,'Try the fitting room',S.booth,{d:-.35});
  if(rail) SHP.lookAt(c,rail,'Look at the suits on the rail',S.rail,{d:.5});
  if(shirts) SHP.lookAt(c,shirts,'Look at the shirts',S.shirts,{d:.35});
  if(dums.length&&wins.length) SHP.lookAt(c,wins[0],T.night?'Look around the shop':'Look at the dummies',T.night?S.shut:S.mann,{d:.55});
  // people: a customer on the fitting box with the tailor pinning the hem; else the tailor behind the counter
  const menu=SHP.tailMenu(c),tl={role:'Tailor',dress:'shp_tailor'}; let tailor=null,fitted=null;
  if(T.open&&triple&&c.chance(.8)){ const [x,z]=c.at(triple,0,.1); if(c.canStand(x,z,.25)){ fitted=c.npc({role:'Customer',dress:'shp_civvy',x,z,yaw:triple.yaw+PI,dy:.12,lines:S.fitted});
      for(const dx of [.62,-.62]){ const [tx,tz]=c.at(triple,dx,.45); if(c.canStand(tx,tz,.25)){ tailor=c.npc({...tl,pose:'work',x:tx,z:tz,yaw:atan2(x-tx,z-tz),menu,verb:'Talk to'}); break; } } } }
  if(!fitted&&triple) SHP.lookAt(c,triple,'Look in the three-way mirror',S.mirror,{d:.25});
  if(cheval) SHP.lookAt(c,cheval,'Look in the long mirror',S.cheval,{d:.45});
  if(T.open&&!tailor){ tailor=VL.behind(c,counter,{...tl,menu,verb:'Talk to'}); if(!tailor&&counter) VL.on(c,counter,'Ask about a suit',{menu}); }
  if(T.open) SHP.browse(c,F,[...more,rail,shirts,...bolts.slice(0,1)],VL.count(c,2),{lines:S.cust});
  else if(T.early||T.late) VL.behind(c,counter,{...tl,pose:'work',lines:T.early?S.tailorEarly:S.tailorLate});
  // the workroom: the cutting table, the sewing machine with its stool, the pressing table, a dress form, patterns on the wall
  if(P.back!==null){ const B=c.R(P.back),bw=B.x1-B.x0,bd=B.z1-B.z0;
    const mach=VL.wall(c,'shp_sewing',P.back,['back','left','right'],{},[.2,.8,.5]); let stool=null; if(mach){ const [x,z]=c.at(mach,0,.55); stool=c.tryPut('stool',x,z,mach.yaw+PI,{into:mach,h:.5}); }
    const press=VL.wall(c,'shp_press',P.back,['left','right','back'],{w:1.2},[.5,.3,.7])||VL.wall(c,'shp_press',P.back,['back','left','right'],{w:1.0},[.8,.2,.5,.35,.65]);
    let table=null; if(bd>=2.9&&bw>=3.4) for(const w of [2.0,1.7,1.4]){ table=VL.mid(c,'shp_cutting',P.back,0,{w:min(w,bw-1.6),d:.9}); if(table) break; }
    if(!table) table=VL.wall(c,'shp_cutting',P.back,['back','left','right'],{w:min(1.8,bw-1.2),d:.9},[.5,.35,.65])||VL.wall(c,'shp_cutting',P.back,['back','left','right'],{w:1.3,d:.8},[.5,.25,.75]);
    VL.corners(c,'shp_mannequin',P.back,{bare:true},['bl','br','lb','rb']);
    const pat=SHP.hangAny(c,'shp_patterns',P.back,[['back',.5],['left',.5],['right',.5],['back',.25],['back',.75]],1.05,{w:1.0})||SHP.hangAny(c,'shp_patterns',P.back,[['back',.5],['back',.2],['back',.8],['left',.3],['right',.7]],1.2,{w:.9,h:.85});
    if(table) SHP.lookAt(c,table,'Look at the cutting table',S.table,{d:.45});
    if(pat) SHP.lookAt(c,pat,'Look at the patterns',S.patterns,{d:.55});
    if(press) SHP.lookAt(c,press,'Look at the pressing table',S.press,{d:.45});
    const mc=T.open&&stool&&c.chance(.95)?c.sit(stool,0,{role:'Machinist',dress:'shp_machinist',lines:S.machinist}):null; if(!mc&&mach) SHP.lookAt(c,mach,'Look at the sewing machine',S.sewing,{d:.5});
    if(T.open&&table&&W>=5.5) SHP.atWork(c,table,{role:'Cutter',dress:'shp_cutter',lines:S.cutter},.4); }
  else if(shopMach){ const [x,z]=c.at(shopMach,0,.55),stool=c.tryPut('stool',x,z,shopMach.yaw+PI,{into:shopMach,h:.5});
    const mc=T.open&&stool?c.sit(stool,0,{role:'Machinist',dress:'shp_machinist',lines:S.machinist}):null; if(!mc) SHP.lookAt(c,shopMach,'Look at the sewing machine',S.sewing,{d:.5}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the bookshop (Driftwood Books): bookcases to the ceiling, a rolling ladder, a reading chair, the cat
// a cat asleep, curled up (put it on a counter or a chair with y)
FURN.shp_cat={w:.42,d:.34,h:.2,col:false,build(m,o){ const F=fc(o.col??0x3a3430,'CARPET'),L=fc(mulc(F.c,1.6),'CARPET');
  m.blob(0,.075,0,.17,.075,.12,F,2,.04,1); m.blob(.14,.09,.05,.065,.055,.06,F,5,.05,1); for(const s of [-1,1]) m.box(.16,.125,.05+s*.035,.014,.035,.012,F,0,63);
  m.tube([-.16,.04,-.05],[-.06,.03,.12],.024,5,F); m.tube([-.06,.03,.12],[.08,.03,.14],.02,5,F); m.blob(.195,.08,.06,.02,.015,.025,L,3,.1,0); }};
// a library ladder hooked over a brass rail, leaning against the books (stand it in front of a bookcase, into it); h its height
FURN.shp_ladder={w:.55,d:.6,h:2.4,col:o=>[[0,(o.d||.6)/2-.15,.26,.12,.4]],build(m,o){ const h=o.h||2.4,d=o.d||.6,W=fc(0x7a5638,'PLANK'),zb=d/2-.06,zt=-d/2+.04,n=max(4,floor((h-.3)/.3));
  for(const s of [-1,1]){ m.tube([s*.23,0,zb],[s*.21,h-.12,zt],.022,5,W); m.cyl(s*.23,0,zb,.03,.03,.03,6,FM.brass); m.tube([s*.21,h-.12,zt],[s*.21,h-.04,zt-.03],.012,4,FM.brass); }
  for(let i=1;i<=n;i++){ const k=i/(n+1); m.box(0,k*(h-.12)-.012,zb+(zt-zb)*k,.215,.025,.035,W,0,63); } m.tube([-.65,h-.04,-d/2+.005],[.65,h-.04,-d/2+.005],.012,5,FM.brass); }};
// a double-sided bookcase out in the floor, books on both faces and a card on its end
FURN.shp_stack={w:1.6,d:.6,h:1.5,front:0,build(m,o,it,c){ const w=o.w||1.6,h=o.h||1.5,W=fc(o.col||0x5a4030,'PLANK'),n=max(3,round((h-.1)/.36));
  m.box(0,0,0,w/2,h,.012,W); for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,h,.3,W); m.box(0,h-.02,0,w/2,.02,.3,W,0,63); m.box(0,0,0,w/2,.06,.3,W,0,63);
  for(let i=0;i<n;i++){ const y=.06+i*(h-.1)/n; m.box(0,y,0,w/2-.03,.02,.3,W,0,63); for(const zz of [-.28,.02]) stock(m,-w/2+.04,w/2-.04,y+.02,zz,zz+.26,(h-.1)/n-.04,'books',c); }
  for(const s of [-1,1]) m.box(s*(w/2+.001),1.0,0,.001,.14,.1,FM.paper,0,63); }};
// a table of new books laid face up in piles, with a handwritten card
FURN.shp_booktable={w:1.3,d:.8,h:.95,front:.45,build(m,o,it,c){ const w=o.w||1.3,d=o.d||.8,r=rg(c),Wd=fc(0x6b4a32,'PLANK'),nx=max(2,floor(w/.3));
  m.box(0,.72,0,w/2,.05,d/2,Wd,0,63); legs4(m,w/2-.05,d/2-.05,.72,.04,Wd);
  for(let i=0;i<nx;i++) for(let j=0;j<2;j++){ const x=-w/2+w*(i+.5)/nx,z=(j-.5)*d*.5; let y=.77; for(let q=0,k=1+floor(r()*4);q<k;q++){ const t=.025+r()*.02; m.box(x+(r()-.5)*.02,y,z+(r()-.5)*.02,.1,t,.075,fc(BOOKC[floor(r()*BOOKC.length)]),(r()-.5)*.25,63); y+=t; } }
  m.box(0,.77,d/2-.06,.08,.1,.004,FM.paper,-.15,63); }};
// piles of books on the floor, waiting for a shelf that will never come
FURN.shp_piles={w:.7,d:.45,h:.75,build(m,o,it,c){ const r=rg(c); for(let i=0;i<3;i++){ const x=-.22+i*.22; let y=0; for(let q=0,k=3+floor(r()*9);q<k;q++){ const t=.025+r()*.03; m.box(x+(r()-.5)*.03,y,(r()-.5)*.04,.08+r()*.025,t,.065+r()*.02,fc(BOOKC[floor(r()*BOOKC.length)]),(r()-.5)*.3,63); y+=t; } } }};
// the bookshop's window: books standing up on little stands, covers to the street, and piles between them
SHP.SHOW.books=(m,w,d,y,r)=>{ const n=max(2,floor(w/.3)); for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n;
    if(i%2===0){ m.box(x,y,-.03,.085,.25,.014,fc(BOOKC[floor(r()*BOOKC.length)]),(r()-.5)*.2,63); m.box(x,y,.04,.012,.12,.05,FM.wood,0,63); m.box(x,y+.17,-.046,.05,.03,.001,FM.paper,0,2); }
    else { let yy=y; for(let q=0;q<4;q++){ const t=.03+r()*.02; m.box(x,yy,0,.1,t,.07,fc(BOOKC[floor(r()*BOOKC.length)]),(r()-.5)*.3,63); yy+=t; } } } };

Object.assign(PEDLOOK,{
  // the bookseller: a cardigan the colour of old paper, spectacles optional
  shp_bookish:()=>makeLook({hair:pick([0xd8d4cc,0x8d8d8a,0x4a3a2a,0x2a2420,0xa0522d],R),top:pick([0xe6e1d6,0xc9b99a],R),bot:pick([0x4a4136,0x3a3b3f,0x5a5048],R),shoe:0x3a2a20,acc:pick([0x7a5a3a,0x5a6248,0x8a6a4a,0x6a3a3a],R),wear:['trouser','sleeve','waist',R()<.5?'hairS':R()<.5?'bun':'hairL']}),
});
Object.assign(SHP,{BOOKSAY:{
  seller:['We don’t have a computer. We have me. I’m slower, but I’ve read most of it.','Poetry’s upstairs. There is no upstairs. That’s poetry for you.',
    'If you’re looking for something in particular, you’re in the wrong shop. If you’re just looking, you’re in the right one.','The cat is not for sale. The cat has been offered for sale. Nobody took it.',
    'Somebody brought a book back because it had a sad ending. I sold them a different sad ending.','We buy books too. Not diet books. We have nine of those and they’re all still hungry.',
    'Mind the ladder. It rolls. So did the last man who stood on it.','Everything here has been read at least once. Some of them twice, by me, in winter.'],
  sellerEarly:['We open at ten. I’m reading. It’s a professional obligation.','Not yet. The cat hasn’t done its rounds.','Come back at ten. Or come in and don’t touch anything. No, come back at ten.'],
  sellerLate:['Shut. I’m pricing. Every book gets a pencil number and a sigh.','Closed. The books need their rest. So do I.','Come back tomorrow. We’ll still be here. Bookshops are good at that.'],
  clerk:['Forty boxes from a house clearance. Thirty-eight are cookery. The other two are also cookery.','I write the prices in pencil so they can be argued with.',
    'This one has a pressed flower in it from 1953. And a bus ticket. Somebody had a nice day.','A whole box of books about the sea. Nobody on this island buys them. They’ve seen it.'],
  reader:['Shh. I’m on the bit where the lighthouse keeper finds the letter.','Three weeks I’ve been reading this book in this chair. Nobody’s asked me to buy it yet.',
    'It’s a mystery. The mystery is why I’m still reading it.','Chapter twelve. It’s the butler. Butlers are always shifty in chapter twelve.'],
  cust:['Have you got the one with the blue cover? About a woman? Or a boat?','I’m looking for a present for someone who has every book. I’ll buy them this one again.','I came in to get out of the rain. That was an hour ago. It isn’t raining now.',
    'I always read the last page first. Saves a lot of worry.','This one’s signed. By someone. Not necessarily the author.','They’ve put the poetry next to the cookery. Either very clever or a mistake.'],
  browse:['You pull out “A Brief History of Fog” by A. Mist. Most of the pages are blank. It’s very thorough.','“Knots for the Nervous”, “The Gull Who Knew Too Much” and “Tide Tables 1974 (Annotated, Furiously)”.',
    '“Sixty Walks Around Cinder Bay”. Fifty-eight of them are the same walk, from different ends.','“The Lighthouse Keeper’s Cookbook”: every recipe begins “First, catch a fish”.','“Poems Written in the Rain”. The ink has run. It improves them.',
    '“A Field Guide to Gulls (With Grudges)”, illustrated. One gull is circled in red.','“Volcanoes and You: A Relationship Guide”. You put it back very carefully.'],
  ladder:['You climb two rungs. The top shelf is all dust and Victorian sermons. You climb back down.','The ladder rolls a foot along its rail with a squeak like a polite mouse.','A card tied to the ladder: “ONE AT A TIME. NO DANCING.”'],
  cat:['The cat opens one eye, decides you are not food, and closes it again.','You stroke the cat. It purrs like a very small outboard motor.','The cat is asleep on the receipts. It is the shop’s only reliable filing system.','A note taped to the counter: “HE IS CALLED DEWEY. HE DOES NOT DO TRICKS.”'],
  table:['New books, face up: a thriller set on a ferry, a cookbook set on a ferry, and a ferry captain’s memoirs.','A card in careful capitals: “STAFF PICKS. STAFF IS ONE PERSON. PICKS ARE FINAL.”','You leaf through a book of island photographs. You’re in one, in the background, eating chips.'],
  boxes:['Boxes from house clearances, labelled in marker: “SEA”, “MORE SEA”, “MURDER (COSY)”.','A box of paperbacks that smells of a holiday cottage and someone else’s suncream.','A crate marked “DO NOT SELL. MAYBE SELL. ASK.”'],
  shut:['The shop is dark and smells of paper and old radiators. Somewhere in the dark, the cat is watching you.','Shut. Ten thousand stories waiting quietly with the lights off.'],
}});
SHP.bookMenu=c=>VL.menu(c.name||'Bookshop',SHP.cyc(c,SHP.BOOKSAY.seller),[
  ...SHP.goods(SHP.GOT.books,[['The Lighthouse Keeper’s Cookbook',7,'Every recipe begins: “First, catch a fish”'],['Tide Tables, 1974',1,'Wrong about every tide since 1975'],['Sixty Walks Around Cinder Bay',9,'Most of them the same walk, from different ends'],
    ['Poems Written in the Rain',5,'Slim, damp, sincere'],['A Field Guide to Gulls (With Grudges)',8,'Illustrated. One of them is circled in red'],['Second-hand thriller',2,'Someone has pencilled the murderer’s name on page one. Helpfully']]),
  VL.food('Mug of tea from the back',1,6,'Strong, in a mug that says WORLD’S OKAYEST BOOKSELLER.')]);

VEN.books={name:'Bookshop',door:'the bookshop',ex:.84,hours:VL.open(10,18),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,10,18),E=SHP.ends(c),S=SHP.BOOKSAY,{W,D}=c,lit=T.lit,far=E.sd,ss=['left','right'],tall=min(c.H-.08,2.7),nT=round(tall/.38);
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.26,2.4,3.6),front:{name:'bookshop',floor:SHP.sp(c,['oak','dark','plank','greencarpet'],1),wall:SHP.sp(c,['cream','butter','sage','plum','plaster'],2),light:{kind:'pendant',col:'warm',k:1.3*lit,shade:SHP.sp(c,[0x2f4a3a,0x5a2a2a,0x1f2a3a],3),n:SHP.lgrid(W,D*.72,3.0)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'stockroom',floor:'plank',wall:'cream',light:{kind:'bulb',col:'warm',k:T.day?1.2:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back, the cat asleep on it, books to the ceiling on the wall behind
  const counter=SHP.across(c,F,E.sd,{max:W<3.6?1.4:2.6,min:1.0,back:1.1,col:0x4a3020,top:FM.walnut,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  let cat=null; if(counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.3),0); cat=c.put('shp_cat',x,z,counter.yaw+c.rr(-.5,.5),{y:1.02,col:SHP.sp(c,[0x3a3430,0xd9a066,0x1a1a1c,0x8a8580],5)}); }
  const backCases=c.along('bookcase',F,'back',{gap:.02,max:6},{w:1.0,h:tall,n:nT});
  // the window, then the reading chair by it at the far end from the door: in the corner if the window bed leaves it, else just
  // behind the bed against the side wall (standing off the glass of a side window), a plain chair where an armchair won't go
  const wins=SHP.windows(c,F,'books',2,{cloth:0x2f4a3a}),z0=cz+.7,zf=R.z1-.75,cases=[];
  const ac={col:SHP.sp(c,[0x5e2a2a,0x2f4a3a,0x6b4a35],6)},czs=[R.z1-.5,R.z1-1.15,R.z1-1.6,R.z1-2.1,R.z1-2.7].filter(z=>z>z0+.45);
  let chair=VL.corners(c,'armchair',F,ac,far==='left'?['lf','rf']:['rf','lf']);
  for(const s of [far,VL.opp[far]]) for(const z of czs){ if(chair) break; const t=SHP.t(c,F,s,z); chair=c.fit('armchair',F,s,t,ac)||SHP.off(c,'armchair',F,s,[t],{...ac,keep:true},.1); }
  for(const s of [far,VL.opp[far]]) for(const z of czs){ if(chair) break; const t=SHP.t(c,F,s,z); chair=c.fit('chair',F,s,t,{col:0x5a3a26})||SHP.off(c,'chair',F,s,[t],{col:0x5a3a26,keep:true},.08); }
  if(chair){ const hw=(chair.o.w??chair.F.w)/2+.22; for(const dx of [hw,-hw]){ const [x,z]=c.at(chair,dx,-.12); if(c.tryPut('lamp',x,z,0,{shade:0xe8d8b0})) break; } }
  // bookcases down the side walls (low ones under the glass of side windows), the ladder against a tall run
  for(const s of ss) cases.push(...(c.ext[s]?SHP.alongZ(c,'bookcase',F,s,z0,zf,{gap:.02,max:6},{w:1.0,h:.7,n:2}):SHP.alongZ(c,'bookcase',F,s,z0,zf,{gap:.02,max:9},{w:1.0,h:tall,n:nT})));
  const tallC=cases.filter(it=>it.o.h>2); let ladder=null; for(const b of [...tallC.slice(1),...tallC.slice(0,1)]){ const [x,z]=c.at(b,c.rr(-.15,.15),.16+.3); ladder=c.tryPut('shp_ladder',x,z,b.yaw,{into:b,h:b.o.h,d:.6}); if(ladder) break; }
  // a table of new books by the door, a double-sided stack out in a wide floor
  const stacks=[]; if(W>=5.6){ const L=min(2.4,(R.z1-R.z0)*.32),k=W>=8?2:1; for(let i=0;i<k;i++){ const it=VL.mid(c,'shp_stack',F,PI/2,{w:L,h:1.5,dx:k>1?(i-.5)*2.6:0,dz:-.2}); if(it) stacks.push(it); } }
  const table=W>=4.2?VL.mid(c,'shp_booktable',F,0,{w:min(1.3,W*.24),dz:(R.z1-R.z0)/2-2.0}):null;
  for(let i=0;i<(W>=5?2:1);i++){ const q=VL.spot(c,F,[R.x0+.4,cz+.8,R.x1-.4,R.z1-1.4]); if(q) c.tryPut('shp_piles',q[0],q[1],c.rr(-PI,PI),{opt:true}); }
  // things to look at
  const shelf=cases.find(it=>it.o.h>2)||cases[0]; if(shelf) SHP.lookAt(c,shelf,'Browse the shelves',S.browse,{d:.45});
  const shelf2=stacks[0]||cases[cases.length-1]; if(shelf2&&shelf2!==shelf) SHP.lookAt(c,shelf2,'Browse the shelves',S.browse.slice().reverse(),{d:.45});
  if(ladder) SHP.lookAt(c,ladder,'Climb the ladder',S.ladder,{d:.3});
  if(table) SHP.lookAt(c,table,'Leaf through the new books',S.table,{d:.4});
  if(cat&&counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.3),.75); VL.look(c,x,z,'Stroke the cat',S.cat,{it:counter,r:1.1}); }
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people: the bookseller behind the counter, browsers at the shelves, perhaps a reader in the chair
  const menu=SHP.bookMenu(c),bk={role:'Bookseller',dress:'shp_bookish'};
  if(T.open){ const k=VL.behind(c,counter,{...bk,menu,verb:'Talk to',dx:counter?.3:0}); if(!k&&counter) VL.on(c,counter,'Buy a book',{menu});
    SHP.browse(c,F,[...cases,...stacks,table],VL.count(c,3),{lines:S.cust});
    if(chair&&c.chance(.6)) SHP.sitAs(c,chair,0,{role:'Reader',dress:'shp_civvy',lines:S.reader},(P,q)=>{ P.la=P.ra=-1.05; P.lf=P.rf=-1.25; P.hx=.25+.03*sin(GAME.t*.7+q.off); }); }
  else if(T.early||T.late) VL.behind(c,counter,{...bk,pose:'work',lines:T.early?S.sellerEarly:S.sellerLate});
  if(chair) VL.seats(c,chair,1,'Sit and read');
  // the stockroom: shelves, boxes of books from house clearances, a desk where the prices are pencilled in
  if(P.back!==null){ const desk=VL.wall(c,'desk',P.back,['back','left','right'],{w:1.2,papers:true,lamp:true},[.5,.3,.7]); let dc=null; if(desk){ const [x,z]=c.at(desk,0,.6); dc=c.tryPut('chair',x,z,desk.yaw+PI,{into:desk}); }
    for(const s of ss) c.along('bookcase',P.back,s,{gap:.04,max:2},{w:1.0,h:min(2.2,c.H-.2),n:5});
    const boxes=[]; for(let i=0;i<3;i++){ const q=VL.spot(c,P.back); if(!q) break; const b=c.tryPut('crate',q[0],q[1],c.rr(-.3,.3),{s:.7,col:0xb89a6a,keep:true}); if(b) boxes.push(b); }
    if(boxes[0]) VL.lookAt(c,boxes[0],'Look in the boxes',S.boxes,{d:.3});
    if(T.open&&dc&&c.chance(.7)) c.sit(dc,0,{role:'Assistant',dress:'shp_bookish',lines:S.clerk}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the piano showroom (Octave Pianos): uprights along the walls, a grand, a tuner at work
// a real note or a phrase on the game's own sound (nothing when the sound is off)
SHP.note=(n,t=0,d=1.4,g=.08)=>{ try{ if(AUD.on&&AUD.fxG){ const f=440*2**((n-69)/12); AUD.tone(AUD.fxG,{t,d,f,g,type:'triangle'}); AUD.tone(AUD.fxG,{t,d:d*.5,f:f*2,g:g*.25,type:'sine'}); } }catch(e){} };
SHP.phrase=(ns,step=.25)=>ns.forEach((n,i)=>SHP.note(n,i*step,1.1));
// a piano case: near-black is lacquered ebony with a low sheen, anything else a polished wood
SHP.lac=col=>col===undefined||col<0x202020?fc(0x100e0d,'GLOSS',{a:.16}):fc(col,'PLANK');
// an upright piano: the case, the key bed and keys, the music desk, cheeks, toes, two brass pedals; o.old adds candle sconces
FURN.shp_upright={w:1.5,d:.62,h:1.3,col:[[0,0,.75,.3,1.3]],front:.6,build(m,o){ const W=SHP.lac(o.col),G=fc(0xc9a44a,'GLOSS',{a:.5});
  m.box(0,0,-.1,.75,1.28,.22,W); m.box(0,.68,.12,.75,.07,.22,W); m.box(0,.75,.2,.68,.022,.12,FM.white,0,63); for(let i=0;i<36;i++) if(i%7!==2&&i%7!==6) m.box(-.66+i*.038,.772,.15,.008,.014,.06,FM.black,0,63);
  for(const s of [-1,1]){ m.box(s*.715,.68,.2,.035,.12,.14,W,0,63); m.box(s*.64,0,.27,.035,.68,.035,W,0,15); m.cyl(s*.64,0,.27,.045,.045,.03,8,W); m.box(s*.07,.04,.3,.03,.015,.05,G,0,63); }
  m.box(0,.84,.125,.62,.3,.012,W,0,63); m.box(0,1.0,.14,.1,.012,.001,G,0,1); m.box(0,.92,.14,.28,.012,.02,W,0,63);
  if(o.old) for(const s of [-1,1]){ m.tube([s*.55,1.05,.13],[s*.62,1.0,.26],.008,3,G); m.cyl(s*.62,1.0,.26,.03,.025,.02,6,G); m.cyl(s*.62,1.02,.26,.012,.012,.1,6,FM.cream); } }};
// a grand piano, the lid propped open over a gold frame, three legs and the pedal lyre (keyboard at +z)
SHP.GRAND=[[-.75,.78],[.75,.78],[.75,.15],[.62,-.3],[.4,-.65],[.15,-.95],[-.2,-1.15],[-.55,-1.18],[-.75,-1.05]];
FURN.shp_grand={w:1.5,d:2.1,h:1.7,col:[[0,-.2,.75,.95,1.0]],front:.6,build(m,o){ const W=SHP.lac(o.col),G=fc(0xb8923a,'GLOSS',{a:.4}),P=SHP.GRAND,y0=.62,y1=.96,n=P.length,a=.5;
  const fan=(pts,mt)=>{ let cx=0,cy=0,cz=0; for(const q of pts){ cx+=q[0]; cy+=q[1]; cz+=q[2]; } cx/=pts.length; cy/=pts.length; cz/=pts.length; for(let i=0;i<pts.length;i++){ const A=pts[i],B=pts[(i+1)%pts.length]; m.tri([cx,cy,cz],A,B,mt); m.tri([cx,cy,cz],B,A,mt); } };
  for(let i=0;i<n;i++){ const A=P[i],B=P[(i+1)%n],dx=B[0]-A[0],dz=B[1]-A[1],L=hypot(dx,dz); m.box((A[0]+B[0])/2,y0,(A[1]+B[1])/2,L/2+.01,y1-y0,.02,W,atan2(-dz,dx),63); }
  fan(P.map(q=>[q[0]*.97,y0+.06,q[1]*.97]),W); fan(P.map(q=>[q[0]*.9,y1-.12,q[1]*.9-.03]),G); for(let i=0;i<14;i++) m.box(-.6+i*.08,y1-.115,-.3+i*.02,.004,.004,.5+(13-i)*.03,fc(0xd8c890,'GLOSS',{a:.5}),0,63);
  fan(P.map(q=>{ const r=q[0]+.75; return [-.75+r*cos(a),y1+.01+r*sin(a),q[1]]; }),W); m.tube([.68,y1,-.2],[-.75+1.42*cos(a),y1+1.42*sin(a),-.2],.012,4,W);
  m.box(0,.62,.88,.75,.1,.12,W,0,63); m.box(0,.72,.86,.68,.022,.11,FM.white,0,63); for(let i=0;i<36;i++) if(i%7!==2&&i%7!==6) m.box(-.66+i*.038,.742,.82,.008,.014,.055,FM.black,0,63); for(const s of [-1,1]) m.box(s*.715,.72,.86,.035,.06,.12,W,0,63);
  m.box(0,.96,.7,.3,.22,.012,W,-.0,63); for(const [x,z] of [[-.66,.68],[.66,.68],[-.4,-.95]]){ m.box(x,0,z,.055,y0,.055,W,0,15); m.cyl(x,0,z,.05,.05,.04,8,G); }
  m.box(0,.08,.6,.12,.5,.03,W,0,63); for(const s of [-1,0,1]) m.box(s*.05,.06,.64,.018,.012,.05,G,0,63); }};
// an upright with its front off for tuning: the strings and the rows of felt hammers showing, a tuning lever on top
FURN.shp_guts={w:1.5,d:.62,h:1.3,col:[[0,0,.75,.3,1.3]],front:.6,build(m,o){ const W=SHP.lac(o.col??0x3a2418),St=fc(0xc9a44a,'GLOSS',{a:.5}),Fe=fc(0xf2efe6,'CARPET');
  m.box(0,0,-.1,.75,.68,.22,W); for(const s of [-1,1]) m.box(s*.73,.68,-.1,.02,.6,.22,W,0,63); m.box(0,1.26,-.1,.75,.04,.22,W,0,63); m.box(0,.68,-.3,.72,.58,.02,fc(0x8a6a48,'PLANK'));
  for(let i=0;i<36;i++){ const x=-.66+i*.038; m.box(x,.7,-.27,.003,.54,.003,St,0,63); m.box(x,.95,-.13,.013,.035,.03,Fe,0,63); m.box(x,.78,-.13,.003,.17,.004,FM.wood,0,63); }
  m.box(0,.68,.12,.75,.08,.22,W); m.box(0,.76,.2,.68,.012,.12,FM.white,0,63); for(let i=0;i<36;i++) if(i%7!==2&&i%7!==6) m.box(-.66+i*.038,.775,.15,.008,.012,.06,FM.black,0,63);
  m.box(0,0,.25,.04,.68,.04,W,0,15); m.box(.5,1.3,-.1,.1,.025,.025,FM.steel,.4,63); m.box(-.4,1.3,-.05,.12,.02,.08,FM.paper,.2,63); }};
// a padded piano bench (the seat faces the piano it stands in front of)
FURN.shp_pbench={w:.8,d:.36,h:.5,seats:[[0,0,PI,.5]],build(m,o){ const W=SHP.lac(o.col); m.box(0,.4,0,.4,.08,.18,W,0,63); m.box(0,.48,0,.38,.025,.16,fc(0x2a2020,'CARPET'),0,63); for(const sx of [-1,1]) for(const sz of [-1,1]) m.box(sx*.35,0,sz*.13,.025,.4,.025,W,0,63); }};
// a keyboard and its action laid out on trestles in the workshop, with boxes of felts and a coil of wire
FURN.shp_keys={w:1.7,d:.7,h:.95,front:.6,build(m,o,it,c){ const r=rg(c),Wd=fc(0x8a6a48,'PLANK'); for(const s of [-1,1]){ m.tube([s*.7,0,-.25],[s*.7,.8,0],.025,4,Wd); m.tube([s*.7,0,.25],[s*.7,.8,0],.025,4,Wd); m.box(s*.7,.8,0,.04,.04,.3,Wd,0,63); }
  m.box(0,.84,0,.8,.04,.28,Wd,0,63); m.box(0,.88,.12,.72,.03,.1,FM.white,0,63); for(let i=0;i<38;i++) if(i%7!==2&&i%7!==6) m.box(-.7+i*.038,.91,.08,.008,.02,.06,FM.black,0,63);
  for(let i=0;i<38;i++){ const x=-.7+i*.038; m.box(x,.88,-.12,.005,.18,.005,FM.wood,0,63); m.box(x,1.06,-.12,.014,.03,.03,fc(0xf2efe6,'CARPET'),0,63); }
  m.box(.55,0,.0,.12,.18,.1,fc(0xb89a6a,'PLANK')); SHP.coilFlat(m,-.55,0,.05,.12,.05,FM.steel); }};
// the piano shop's window: a metronome, sheet music fanned out, a toy piano and a little marble bust
SHP.SHOW.pianos=(m,w,d,y,r)=>{ const x0=-w/2+.22; m.cyl(x0,y,0,.08,.025,.24,4,fc(0x4a2a1a,'GLOSS',{a:.4})); m.tube([x0,y+.05,-.06],[x0+.05,y+.22,-.06],.004,3,FM.brass);
  for(let i=0;i<4;i++) m.box(-.12+i*.11,y+.002+i*.002,-.05,.1,.003,.14,FM.paper,(i-1.5)*.25,63);
  m.box(w/2-.3,y,0,.16,.14,.1,fc(0xa82a2a,'GLOSS',{a:.4})); m.box(w/2-.3,y+.1,-.1,.14,.01,.03,FM.white,0,63);
  if(w>1.5){ m.box(-.5,y,.05,.07,.12,.07,fc(0x2a2420)); m.blob(-.5,y+.22,.05,.05,.07,.05,fc(0xe8e4da),1,.05,1); m.blob(-.5,y+.15,.05,.08,.04,.05,fc(0xe8e4da),2,.05,1); } };

Object.assign(PEDLOOK,{
  shp_salesman:()=>makeLook({hair:pick([0x2a2420,0x8d8d8a,0x4a3a2a],R),top:0xf2efe6,bot:0x1f1f22,shoe:0x15130f,acc:0x1f1f22,wear:['trouser','sleeve','waist','hairS']}),
  shp_tuner:()=>makeLook({hair:pick([0xd8d4cc,0x8d8d8a],R),top:pick([0x9aa3ad,0xc9b99a],R),bot:0x3a3b3f,shoe:0x2a2420,acc:0x4a4136,wear:['trouser','sleeve','jacket','hairS']}),
});
Object.assign(SHP,{PIANOSAY:{
  sales:['(whispering) The pianos don’t like loud voices. Neither do I.','(softly) That one belonged to a concert pianist. Then to his landlady. Then to us. It has stories.',
    '(quietly) We don’t say “cheap”. We say “an instrument for a beginner who’ll give up by Easter”.','(murmuring) The grand is not for leaning on. Nobody leans on a grand. Not twice.',
    '(hushed) Play anything you like. Please not “Chopsticks”.','(very quietly) Every piano here is in tune. Well. Every piano here was in tune.',
    '(sotto voce) Delivery is extra. Stairs are extra-extra. A third floor, I’d need a lie-down.','(barely audible) Shh. The tuner’s listening for something.'],
  salesEarly:['(whispering) We open at ten. I’m dusting the keys. Eighty-eight of them. Twice.','(softly) Not yet. The pianos are still waking up. So am I.'],
  salesLate:['(whispering) We’re closed. I’m putting the lids down. They sleep better with the lids down.','(softly) Come back tomorrow. Bring your hands.'],
  tuner:['Ping. Ping. Ping. … Ping. There. Hear that? No? Never mind.','A piano has two hundred and thirty strings. Each of them has an opinion.','Sea air. It gets into the felts. Everything on this island is half a tone flat.',
    'Don’t touch the keys while I’m working. I’ll know. I always know.','I tuned the church organ once. It took a week. The vicar still owes me a cake.'],
  restorer:['I’m re-felting the hammers. It’s like giving a piano new shoes.','This one came out of a pub. Beer in the action, and a darts score inside the lid.',
    'Ivory keys, from before people knew better. We don’t make them like that now, and quite right.','Mind the soundboard. It’s older than the pair of us put together.'],
  player:['I only know one piece. I’ll keep playing it until they let me buy something.','My teacher said I had a light touch. She meant I was barely there.','This one’s got a lovely bass. I can feel it in my teeth.','Don’t clap. I’m not finished. I’m never finished.'],
  cust:['I want a piano for the front room. The front room has opinions about that.','My daughter wants lessons. I want a quiet life. We’re looking at the small ones.','The black keys cost the same as the white ones. I asked.',
    'I can’t play. I just like the look of them, like big polite animals.','The grand costs more than my house. Then again, my house hasn’t got pedals.'],
  note:[()=>{ SHP.note(60); return 'Middle C. It rings out round and clean, and hangs about like it’s waiting for company.'; },()=>{ SHP.note(43); return 'A low G. You feel it in the floorboards.'; },
    ()=>{ SHP.note(84); return 'A high C, thin and bright, like a spoon on a glass.'; },()=>{ SHP.note(58); SHP.note(59,.02); return 'A B flat that is very slightly not a B flat. Somebody in the shop winces.'; }],
  play:[()=>{ SHP.phrase([60,64,67,72,76,72,67,64,60],.2); return 'An arpeggio up and down. It sounds expensive, because it is.'; },()=>{ SHP.phrase([67,67,67,67,67,67,65,64,62,60],.17); return 'The first line of “Chopsticks”. Somewhere in the shop, a salesman closes his eyes.'; },
    ()=>{ SHP.phrase([64,62,60,62,64,64,64],.3); return 'A nursery tune with one finger. The grand makes it sound like a confession.'; },()=>{ SHP.phrase([69,72,76,74,72,71,72,69],.3); return 'Eight bars of something sad in A minor. The ninth bar is where it all goes wrong.'; }],
  guts:['The front is off this upright: rows of felt hammers on their shanks, the strings behind like a harp in a cupboard.','A tuning lever rests on top, and a note in pencil: “A = 440. MOSTLY.”','You press a key. A hammer jumps forward and strikes. It is like watching a heart beat.'],
  tags:['Price tags on silk ribbons: “PRE-LOVED”, “MUCH LOVED”, “LOVED TOO HARD (SOUNDBOARD CRACKED)”.','A card on the lid: “PLEASE ASK BEFORE PLAYING”. Under it, smaller: “PLEASE ASK BEFORE ASKING”.','A tag in copperplate: “Broadwood, 1898. One careful owner, several careless ones.”'],
  bench:['A keyboard laid out on trestles like a very long patient, with boxes of felts, pins and wire.','Hammers in a row, half of them with new felt, white as sugar lumps.'],
  shut:[()=>{ SHP.note(55,0,2,.05); return 'Shut. You press a key out of habit. In the dark it sounds like a question.'; },'The lids are down and the pianos stand in the dark like sleeping cattle.'],
}});
SHP.pianoMenu=c=>VL.menu(c.name||'Piano shop',SHP.cyc(c,SHP.PIANOSAY.sales),[
  ...SHP.goods(SHP.GOT.pianos,[['Metronome',22,'Ticks like a conscience'],['Sheet music: Nocturnes for Insomniacs',6,'Grade four, if you believe the cover'],['Adjustable piano stool',45,'Up for Bach, down for the blues',()=>'Spun up and down twice to show you, then carried to the door for you'],
    ['Polish and a soft duster',4,'For instruments, and for the very vain']]),
  {t:'An upright, ex-church',d:'Smells of hymn books. Delivered only, and he’ll want to see your stairs first',p:-900,off:true},{t:'A grand piano',d:'By appointment. He looks at your shoes and doesn’t make one',p:-12500,off:true},
  VL.buy('Have your own piano tuned',30,'He’ll call round. He’ll stay for tea',()=>'Booked. The tuner writes your address on the back of his hand.')]);

VEN.pianos={name:'Piano shop',door:'the piano shop',ex:.84,hours:VL.open(10,17.5),busy:h=>VL.busy.shop(h)*.6,build(c){
  const T=SHP.tod(c,10,17.5),E=SHP.ends(c),S=SHP.PIANOSAY,{W,D}=c,lit=T.lit,far=E.sd,ss=['left','right'];
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.3,2.6,4.0),front:{name:'showroom',floor:SHP.sp(c,['oak','dark','greycarpet'],1),wall:SHP.sp(c,['cream','plaster','sage','navy'],2),light:{kind:'pendant',col:'warm',k:1.35*lit,shade:SHP.sp(c,[0x1a1a1c,0xd8c8a0,0x2a3a2a],3),n:SHP.lgrid(W,D*.7,3.0)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'workshop',floor:'plank',wall:'white',light:{kind:'tube',col:'neutral',k:T.day?1.4:.1}}}),F=P.front,R=c.R(F),nb=s=>!c.ext[s];
  // the grand out in the floor, side on to the window; the salesman's desk at the back
  let grand=null; if(W>=5.4&&R.z1-R.z0>=6.2) for(const [y,dz] of [[PI/2,.3],[-PI/2,.3],[PI/2,-.5],[0,.2]]){ grand=VL.mid(c,'shp_grand',F,y,{dz}); if(grand) break; }
  // a narrower showroom: a baby grand in the window at the far end from the door, its tail to the glass, the keys to the shop
  if(!grand&&W>=4.2&&R.z1-R.z0>=5.6){ const e=far==='left'?1:-1,xa=far==='left'?R.x0:R.x1; for(const z of [R.z1-1.9,R.z1-2.3,R.z1-2.8]){ for(const dx of [.4,.65,.9]){ grand=c.tryPut('shp_grand',xa+e*(.75+dx),z,PI,{}); if(grand) break; } if(grand) break; } }
  if(grand) c.put('rug',grand.x,grand.z,grand.yaw,{w:2.3,d:3.1,col:SHP.sp(c,[0x5a2a2a,0x2a3448,0x4a3a2a],9)});
  // a wide showroom: two more uprights back to back out in the floor
  if(W>=7.8){ const cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2; for(const dx of [-W*.3,W*.3,-W*.18,W*.18]){ const A=c.tryPut('shp_upright',cx+dx,cz-.33,PI,{col:0x111111}); if(!A) continue; const B=c.tryPut('shp_upright',cx+dx,cz+.33,0,{col:SHP.sp(c,[0x4a2a1a,0x5a3a26],8)}); if(B) break; c.drop(A); } }
  let gb=null; if(grand){ const [x,z]=c.at(grand,0,1.05+.25); gb=c.tryPut('shp_pbench',x,z,grand.yaw,{into:grand,w:.9}); }
  const desk=VL.wall(c,'desk',F,['back'],{w:1.2,col:0x2a1a12,papers:true,lamp:true},[E.sd==='left'?.75:.25,.5]);
  // uprights along the solid side walls with a bench at each; the one being tuned has its front off
  const ups=[],zs=(R.z1-R.z0>7?[.2,.35,.5,.65,.8]:[.25,.5,.75]);
  for(const s of ss){ if(!nb(s)) continue; for(const t of zs){ if(ups.length>=6) break; const it=c.fit(ups.length===1?'shp_guts':'shp_upright',F,s,t,{col:SHP.sp(c,[0x111111,0x4a2a1a,0x5a3a26,0x111111,0x3a2418],ups.length+7),old:ups.length%3===2}); if(it) ups.push(it); } }
  for(const s of ['back']) for(const t of [.3,.5,.7]){ if(ups.length>=6) break; const it=c.fit('shp_upright',F,s,t,{col:SHP.sp(c,[0x111111,0x4a2a1a,0x5a3a26],t*10)}); if(it) ups.push(it); }
  for(const it of c.items) if(it.kind==='shp_upright'&&!ups.includes(it)) ups.push(it);
  const benches=ups.map(u=>{ const [x,z]=c.at(u,0,.31+.3); return c.tryPut('shp_pbench',x,z,u.yaw,{into:u}); });
  const guts=ups.find(u=>u.kind==='shp_guts'),plain=ups.filter(u=>u.kind==='shp_upright');
  const wins=SHP.windows(c,F,'pianos',2,{cloth:0x1a1a1c});
  for(const u of plain.slice(0,3)) if(u) VL.above(c,u,'picture',1.55,{w:.5,h:.6,frame:0x8a6a2a});
  // things to press E at: a note on the uprights, something on the grand, the price tags, the tuner's piano
  const pu=plain.filter((u,i)=>benches[ups.indexOf(u)]);
  // people: the salesman, a customer playing an upright, one listening by the grand, the tuner at the open piano
  const menu=SHP.pianoMenu(c),sm={role:'Salesman',dress:'shp_salesman'}; let player=null,tuner=null,pb=null;
  if(T.open){ let sp=null; if(grand){ for(const dx of [1.05,-1.05]){ const [x,z]=c.at(grand,dx,.3); if(c.canStand(x,z,.25)){ sp=c.npc({...sm,x,z,yaw:atan2(c.at(grand,0,0)[0]-x,c.at(grand,0,0)[1]-z),menu,verb:'Talk to'}); break; } } }
    if(!sp&&desk) for(const [dx,dz] of [[.3,.75],[-.3,.75],[.6,.9],[-.6,.9]]){ const [x,z]=c.at(desk,dx,dz); if(c.canStand(x,z,.25)){ sp=c.npc({...sm,x,z,yaw:desk.yaw,menu,verb:'Talk to'}); break; } }
    if(!sp){ const q=VL.spot(c,F); if(q) sp=c.npc({...sm,x:q[0],z:q[1],yaw:c.rr(-PI,PI),menu,verb:'Talk to'}); }
    pb=pu.length?benches[ups.indexOf(pu[pu.length-1])]:null;
    if(pb&&c.chance(.75)) player=SHP.sitAs(c,pb,0,{role:'Customer',dress:'shp_civvy',lines:S.player},(P,q)=>{ const t=GAME.t*6+q.off*7; P.la=-1.0+.08*sin(t); P.ra=-1.0+.08*sin(t*1.3+1); P.lf=-1.0+.25*sin(t*2.1); P.rf=-1.0+.25*sin(t*1.7+.5); P.las=P.ras=.15; });
    SHP.browse(c,F,[grand,...plain],VL.count(c,2),{lines:S.cust});
    // the tuner on the bench at the open piano: one hand on the keys, the other up at the pins with the lever
    if(guts&&c.chance(.85)){ const tb=benches[ups.indexOf(guts)],tu={role:'Tuner',dress:'shp_tuner',lines:S.tuner};
      tuner=tb?SHP.sitAs(c,tb,0,tu,(P,q)=>{ const t=GAME.t*2.4+q.off*5; P.la=-1.0; P.lf=-1.05+.18*max(0,sin(t*2.7)); P.ra=-1.75+.05*sin(t*.6); P.rf=-.55; P.ras=.15; P.hx=-.12; }):SHP.atWork(c,guts,tu,.45); } }
  else if(T.early||T.late){ let q=null; if(desk) for(const [dx,dz] of [[.3,.75],[-.3,.75],[.6,.9],[-.6,.9],[0,1.1]]){ const p=c.at(desk,dx,dz); if(c.canStand(p[0],p[1],.25)){ q=p; break; } } if(!q) q=VL.spot(c,F);
    if(q) c.npc({...sm,x:q[0],z:q[1],yaw:desk?desk.yaw:c.rr(-PI,PI),pose:'work',lines:T.early?S.salesEarly:S.salesLate}); }
  const noted=pu.filter(u=>!player||benches[ups.indexOf(u)]!==pb).slice(0,2),placed=[];
  for(const u of noted) placed.push(SHP.lookAt(c,u,'Play a note',S.note,{d:.75}));
  if(grand) placed.push(SHP.lookAt(c,grand,'Play something',S.play,{d:.85}));
  if(guts&&!tuner) placed.push(SHP.lookAt(c,guts,'Look inside the piano',S.guts,{d:.75}));
  // the price tags on an upright of their own, well clear of the others (else the nearer piano always wins the prompt)
  let tag=null,best=1.9; for(const u of plain){ if(noted.includes(u)) continue; const p=SHP.spotAt(c,u,{d:.75}); if(!p) continue; const g=min(99,...placed.filter(Boolean).map(v=>len2(v.x-p[0],v.z-p[1]))); if(g>best){ best=g; tag=[u,p]; } }
  if(tag) VL.look(c,tag[1][0],tag[1][1],'Read the price tags',S.tags,{it:tag[0]});
  if(T.night) SHP.shutLook(c,wins,desk,S.shut);
  // the workshop: a keyboard on trestles, the workbench, a piano in pieces, the restorer
  if(P.back!==null){ const keys=VL.wall(c,'shp_keys',P.back,['back','left','right'],{},[.5,.3,.7]); const wb=VL.wall(c,'workbench',P.back,['left','right','back'],{w:1.6},[.5,.3,.7]);
    const old=VL.wall(c,'shp_guts',P.back,['back','left','right'],{col:0x5a3a26},[.2,.8,.5]);
    if(keys) SHP.lookAt(c,keys,'Look at the keyboard on the trestles',S.bench,{d:.45});
    if(T.open&&(keys||wb)&&c.chance(.8)) SHP.atWork(c,keys||wb,{role:'Restorer',dress:'shp_tuner',lines:S.restorer},.4); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the candle shop (Candle Dept.): lit by its own candles; the dipping vat and drying racks behind
SHP.WAX=[0xf2ead8,0xe9d9b0,0xd9a07a,0xb84a3a,0x7a2a3a,0x3a4a6a,0x6a8a6a,0xe8c860,0xc8b8d8,0xf0e0e8,0x5a3a2a,0xd8d0c0];
SHP.FLAME={c:[1,.72,.3],m:MAT.GLOW,p:26};
// a candle standing at x,y,z: a pillar of wax, a wick and, lit, a flame
SHP.candle=(m,x,y,z,r,h,col,lit)=>{ m.cyl(x,y,z,r,r,h,7,fc(col)); m.tube([x,y+h,z],[x,y+h+.012,z],.002,3,FM.black); if(lit) m.blob(x,y+h+.03,z,.008,.02,.008,SHP.FLAME,1,0,0); };
// shelving of candles for sale: pillars, jars and bundles of tapers, a few lit on top (o.lit false: none lit, no glow)
FURN.shp_candleshelf={w:1.2,d:.4,h:1.8,front:.45,light:o=>o.lit===false?[]:[[0,.1,(o.h||1.8)+.1,.3,[1,.62,.32],1.7]],build(m,o,it,c){ const w=o.w||1.2,d=o.d||.4,h=o.h||1.8,W=fc(o.col||0x4a3424,'PLANK'),r=rg(c),n=4,sp=(h-.08)/n,k=max(3,floor((w-.08)/.13));
  m.box(0,0,-d/2+.01,w/2,h,.01,W); for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,h,d/2,W); m.box(0,h-.02,0,w/2,.02,d/2,W,0,63); m.box(0,0,0,w/2,.06,d/2,W,0,63);
  for(let i=0;i<n;i++){ const y=.06+i*sp; m.box(0,y,0,w/2-.03,.018,d/2,W,0,63);
    for(let j=0;j<k;j++){ const x=-w/2+.06+(w-.12)*(j+.5)/k,t=r(),col=SHP.WAX[floor(r()*SHP.WAX.length)];
      if(t<.5) SHP.candle(m,x,y+.018,0,.03+r()*.02,.08+r()*.12,col,false); else if(t<.8){ m.cyl(x,y+.018,0,.04,.04,.09,8,fc(0xd8e4e4,'GLOSS',{a:.5})); m.cyl(x,y+.09,0,.036,.036,.002,8,fc(col)); }
      else for(let q=0;q<3;q++) m.cyl(x-.02+q*.02,y+.018,0,.009,.008,.22,5,fc(col)); } }
  for(let j=0;j<3;j++) SHP.candle(m,-w/3+j*w/3,h,.05,.035,.08+j*.04,SHP.WAX[(j*5+floor(r()*3))%SHP.WAX.length],o.lit!==false); }};
// a round table of candles of every height, most of them burning
FURN.shp_candletable={w:.9,d:.9,h:1.05,light:o=>o.lit===false?[]:[[0,0,1.05,.42,[1,.62,.32],2.0]],build(m,o,it,c){ const r=rg(c),Wd=fc(0x5a3a26,'PLANK'); m.cyl(0,.72,0,.44,.44,.04,14,Wd); m.cyl(0,0,0,.18,.12,.06,10,Wd); m.tube([0,.06,0],[0,.72,0],.05,6,Wd);
  for(let i=0;i<10;i++){ const a=i/10*TAU+r(),d=i===0?0:.12+r()*.24; SHP.candle(m,cos(a)*d,.76,sin(a)*d,.025+r()*.035,.06+r()*.24,SHP.WAX[floor(r()*SHP.WAX.length)],o.lit!==false&&r()<.7); } }};
// a tall brass candelabra with five candles
FURN.shp_candelabra={w:.5,d:.5,h:1.75,col:[[0,0,.15,.15,1.7]],light:o=>o.lit===false?[]:[[0,0,1.75,.55,[1,.62,.32],2.6]],build(m,o){ const B=FM.brass,L=o.lit!==false; m.cyl(0,0,0,.18,.1,.04,10,B); m.tube([0,.04,0],[0,1.45,0],.02,6,B);
  for(let a=0;a<4;a++){ const x=cos(a*PI/2)*.2,z=sin(a*PI/2)*.2; m.tube([0,1.3,0],[x,1.38,z],.012,4,B); m.tube([x,1.38,z],[x,1.45,z],.012,4,B); m.cyl(x,1.45,z,.03,.03,.015,6,B); SHP.candle(m,x,1.465,z,.014,.18,0xf2ead8,L); }
  m.cyl(0,1.45,0,.03,.03,.015,6,B); SHP.candle(m,0,1.465,0,.016,.22,0xf2ead8,L); }};
// a little cluster of lit candles on a brass tray (put it on a counter with y)
FURN.shp_cluster={w:.32,d:.26,h:.3,col:false,light:o=>o.lit===false?[]:[[0,0,.3,.3,[1,.62,.32],1.5]],build(m,o){ m.cyl(0,0,0,.15,.15,.012,10,FM.brass); for(let i=0;i<3;i++) SHP.candle(m,-.07+i*.07,.012,(i%2)*.04-.02,.03,.08+i*.05,[0xf2ead8,0xb84a3a,0xe9d9b0][i],o.lit!==false); }};
// the dipping vat: a steel pot of molten wax over a burner, and a frame of half-made tapers on a pulley above it
FURN.shp_vat={w:1.1,d:.8,h:1.85,front:.6,col:[[0,0,.5,.38,1.0]],light:o=>o.lit===false?[]:[[0,.4,.3,.25,[1,.45,.2],1.2]],build(m,o){ const S=FM.steel,I=FM.iron;
  m.cyl(0,0,0,.3,.3,.25,10,I); if(o.lit!==false) m.box(0,.08,.301,.1,.07,.002,{c:[1,.45,.15],m:MAT.GLOW,p:12},0,1); m.cyl(0,.25,0,.36,.36,.55,14,S); m.cyl(0,.8,0,.34,.34,.004,14,fc(0xeadbb0,'GLOSS',{a:.3}));
  for(const s of [-1,1]) m.tube([s*.48,0,-.32],[s*.48,1.8,-.32],.025,5,FM.wood); m.tube([-.48,1.8,-.32],[.48,1.8,-.32],.025,5,FM.wood); m.tube([0,1.8,-.32],[0,1.3,0],.006,3,FM.cream); m.box(0,1.26,0,.3,.04,.03,FM.wood,0,63);
  for(let i=0;i<8;i++){ const x=-.26+i*.074; m.tube([x,1.26,0],[x,1.21,0],.002,3,FM.cream); m.cyl(x,.92,0,.012,.01,.29,5,fc(0xf2ead8)); } }};
// a drying rack: pairs of tapers hung by their wicks over rods
FURN.shp_dryrack={w:1.4,d:.5,h:1.9,front:.5,col:o=>[[0,0,(o.w||1.4)/2,.2,1.9]],build(m,o,it,c){ const w=o.w||1.4,r=rg(c),Wd=fc(0x8a6a48,'PLANK');
  for(const s of [-1,1]){ m.box(s*(w/2-.03),0,0,.03,1.9,.03,Wd,0,15); m.box(s*(w/2-.03),0,0,.04,.04,.22,Wd,0,63); }
  for(const y of [1.85,1.3]){ m.tube([-w/2,y,0],[w/2,y,0],.015,5,Wd); const n=floor((w-.12)/.065); for(let i=0;i<n;i++){ const x=-w/2+.09+i*.065,col=fc(SHP.WAX[floor(r()*SHP.WAX.length)]),L=.3+r()*.05;
    m.tube([x,y+.016,-.026],[x,y+.016,.026],.002,3,FM.cream); for(const dz of [-.026,.026]) m.cyl(x,y-L,dz,.011,.009,L,5,col); } } }};
// the candle shop's window: lit candles on brass sticks at every height, and a cluster in a glass dome
SHP.SHOW.candles=(m,w,d,y,r,o)=>{ const n=max(3,floor(w/.2)),L=o.lit!==false; for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n,h=.1+r()*.35; m.cyl(x,y,-.05,.05,.03,.02,8,FM.brass); m.tube([x,y,-.05],[x,y+h*.4,-.05],.012,4,FM.brass); SHP.candle(m,x,y+h*.4,-.05,.018,h*.6,SHP.WAX[floor(r()*SHP.WAX.length)],L&&r()<.8); } };

Object.assign(PEDLOOK,{
  shp_chandler:()=>makeLook({hair:pick([0xd8d4cc,0x6a4a3a,0x2a2420,0xb08a5a],R),top:pick([0xe6e1d6,0x7a2a3a,0x3a4a6a],R),bot:pick([0x3a3b3f,0x4a4136],R),shoe:0x2a2420,acc:pick([0x6a3a2a,0x3a2a20,0x5a4a3a],R),wear:[R()<.5?'skirt':'trouser','sleeve','waist',R()<.5?'bun':'hairL']}),
  shp_dipper:()=>makeLook({top:0xe9d9b0,bot:0x3a3b3f,shoe:0x2a2420,acc:0x8a7a5a,wear:['trouser','sleeve','jacket',R()<.5?'hairS':'bun']}),
});
Object.assign(SHP,{CANDLESAY:{
  chandler:['Every candle in here is hand-dipped. By hand. My hands. Don’t look at my hands.','That one smells of a library at closing. That one smells of a library on fire. We don’t sell many of those.',
    'Electric light is very convenient. So is tinned soup.','We had a power cut last winter. Best week we’ve ever had.','Never leave a candle burning unattended. Or a husband.',
    'Beeswax for church, paraffin for parties, tallow for people who like their house to smell of chips.','Dip, cool, dip, cool. Forty times. Then you have a candle and no social life.','Blow them out, don’t pinch them. Pinching is for people who want blisters and a story.'],
  chandlerEarly:['We open at ten. I’m lighting them one by one. It takes a while. It’s meant to.','Not yet. The wicks are still being trimmed. So is my temper.'],
  chandlerLate:['Shut. I’m snuffing them out, one by one, like a very slow birthday.','Closed. Come back tomorrow. Bring matches. Everyone always forgets matches.'],
  dipper:['Dip, wait, dip, wait. Twenty years. I can count to forty in my sleep.','The wax wants to be at seventy-eight degrees. I want to be at home. One of us gets what it wants.',
    'Don’t touch the vat. It’s not hot enough to hurt you. Just hot enough to make you say a word.','A taper takes all morning. A birthday cake takes two seconds. Life is unfair.'],
  cust:['I came for a white candle. I’ve smelled forty-one. I don’t know what white smells of any more.','This one says “Sea Breeze”. It smells of my uncle.','I buy one a week for the power cuts. There haven’t been any. I’m ready, though.',
    'My flat smells of fish. I need something stronger than “Meadow”.','Is “Volcano” a scent or a warning?'],
  smell:['You sniff “Low Tide”. It is unpleasantly accurate.','“Grandmother’s Coat”: mothballs, lavender and disappointment.','“Library at Closing”: old paper, radiator dust and a hint of somebody shushing.',
    '“Burnt Toast (Mild)”. Somebody had to make it. Somebody did.','“Wet Dog After a Walk”. A bestseller, inexplicably.','“Volcano”: sulphur and pepper, with a sticker: DISCONTINUED BY REQUEST.'],
  table:['Candles of every height burning together, every flame leaning the same way, like a choir.','You warm your hands over the lit candles. The chandler watches, in case you’re a moth.'],
  candelabra:['A brass candelabra with five candles lit. Either very romantic or very haunted.','You blow out a candle on the candelabra. The chandler relights it without looking up.'],
  vat:['A steel pot of molten wax over a low flame. It smells of warm honey and hard work.','The dipping frame hangs over the vat: eight tapers, half made, waiting for their next coat.'],
  rack:['Pairs of tapers hung by their wicks over the rods, like rows of very thin bats.','Each pair still warm, each a little different, like handwriting.'],
  shut:['The candles are out. In the dark the shop smells of every scent at once, like a very confused garden.','Shut. Only the smell is still open.'],
  tableOff:['Candles of every height stand together on the table, wicks black and cold, like a choir that has gone home.','You touch a wick. Cold. A drip of the afternoon’s wax has set down one side like a frozen tear.'],
  candelabraOff:['A brass candelabra, its five candles out, each with a black wick and a collar of set wax.','You straighten a candle in the candelabra. In the dark it could be very romantic or very haunted. Mostly haunted.'],
  vatOff:['The vat has gone cold: a grey lid of set wax, the dipping frame hung up above it till the morning.','The burner under the vat is off. The wax inside has set as smooth as a skating rink.'],
  rackOff:['The tapers have cooled and hardened on the rods overnight, each pair a little different, like handwriting.'],
}});
SHP.candleMenu=c=>VL.menu(c.name||'Candle shop',SHP.cyc(c,SHP.CANDLESAY.chandler),[
  ...SHP.goods(SHP.GOT.candles,[['Hand-dipped tapers, a pair',4,'Still joined at the wick, like an old married couple'],['Beeswax pillar',9,'Smells of summer, burns for a fortnight'],['Candle: Library at Closing',7,'Old paper and radiator dust'],
    ['Candle: Low Tide',6,'Unpleasantly accurate'],['Candle: Wet Dog After a Walk',6,'A bestseller, inexplicably'],['Box of long matches',1,'For lighting candles at arm’s length, like a coward']])]);

VEN.candles={name:'Candle shop',door:'the candle shop',ex:.74,hours:VL.open(10,18),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,10,18),E=SHP.ends(c),S=SHP.CANDLESAY,{W,D}=c,far=E.sd,ss=['left','right'],L=!T.night;
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.3,2.6,4.0),front:{name:'candle shop',floor:SHP.sp(c,['dark','oak','plank'],1),wall:SHP.sp(c,['oxblood','plum','ochre','navy'],2),ceil:SHP.sp(c,[0x3a2a22,0x2e2420,0x4a3328],4),light:{kind:'pendant',col:'warm',k:(T.open?.5:T.night?.16:.36),shade:0x2a2018,n:SHP.lgrid(W,D*.7,3.6)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'dipping room',floor:'concrete',wall:'cream',light:{kind:'bulb',col:'warm',k:T.day?1.2:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back with a cluster of candles burning by the till, candle shelves on the wall behind
  const counter=SHP.across(c,F,E.sd,{max:2.8,back:1.15,col:0x3a2418,top:FM.walnut,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  if(counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.3),0); c.put('shp_cluster',x,z,0,{y:1.02,lit:L}); }
  const backS=c.along('shp_candleshelf',F,'back',{gap:.05,max:4},{w:1.1,h:min(1.9,c.H-.7),lit:L});
  // the window: candles burning on brass sticks; shelves down the solid side walls; a table of lit candles and a candelabra out in the floor
  const wins=SHP.windows(c,F,'candles',2,{cloth:0x2a1a12,lit:L,glow:L?.35:0}),z0=cz+.75,zf=R.z1-.9,shelves=[];
  for(const s of ss){ if(c.ext[s]) continue; shelves.push(...SHP.alongZ(c,'shp_candleshelf',F,s,z0,zf,{gap:.08,max:5},{w:1.1,h:min(1.9,c.H-.7),lit:L})); }
  for(const s of ss){ if(!c.ext[s]) continue; shelves.push(...SHP.alongZ(c,'shp_candleshelf',F,s,z0,zf,{gap:.1,max:3},{w:1.1,h:.95,lit:L})); }
  const table=W>=4.4?VL.mid(c,'shp_candletable',F,0,{lit:L,dz:.3}):null;
  let cand=VL.corners(c,'shp_candelabra',F,{lit:L},far==='left'?['lf','rf','lb','rb']:['rf','lf','rb','lb']);
  if(!cand&&table) for(const [dx,dz] of [[1.0,0],[-1.0,0],[0,-1.0],[.8,.8],[-.8,.8]]){ const [x,z]=c.at(table,dx,dz); cand=c.tryPut('shp_candelabra',x,z,0,{lit:L}); if(cand) break; }
  if(W>=7.5) VL.mid(c,'shp_candletable',F,0,{lit:L,dx:W*.25,dz:-.6});
  // things to look at and smell
  const sh=shelves[0]||backS[0]; if(sh) SHP.lookAt(c,sh,'Smell the candles',S.smell,{d:.45});
  // (after dark every candle in the place is out, and the lines say so)
  if(table) SHP.lookAt(c,table,L?'Warm your hands':'Look at the candle table',L?S.table:S.tableOff,{d:.3});
  if(cand) SHP.lookAt(c,cand,'Look at the candelabra',L?S.candelabra:S.candelabraOff,{d:.35});
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people
  const menu=SHP.candleMenu(c),ch={role:'Chandler',dress:'shp_chandler'};
  if(T.open){ const k=VL.behind(c,counter,{...ch,menu,verb:'Talk to'}); if(!k&&counter) VL.on(c,counter,'Buy candles',{menu}); SHP.browse(c,F,[...shelves,table],VL.count(c,3),{lines:S.cust}); }
  else if(T.early||T.late) VL.behind(c,counter,{...ch,pose:'work',lines:T.early?S.chandlerEarly:S.chandlerLate});
  // the dipping room: the vat, the drying racks, shelves of blocks of wax and reels of wick
  if(P.back!==null){ const hot=T.open||T.early,vat=VL.wall(c,'shp_vat',P.back,['back','left','right'],{lit:hot},[.5,.3,.7]); const racks=[];
    for(const w of [1.4,1.0]) for(const s of ['left','right','back','front']){ if(racks.length>=2) break; const it=VL.wall(c,'shp_dryrack',P.back,[s],{w:min(w,c.R(P.back).x1-c.R(P.back).x0-1.6)},[.5,.3,.7,.15,.85]); if(it) racks.push(it); }
    if(vat) SHP.lookAt(c,vat,'Look at the dipping vat',hot?S.vat:S.vatOff,{d:.45}); if(racks[0]) SHP.lookAt(c,racks[0],'Look at the drying tapers',hot?S.rack:[S.rack[0],...S.rackOff],{d:.45});
    for(let i=0;i<2;i++){ const q=VL.spot(c,P.back); if(q) c.tryPut('crate',q[0],q[1],c.rr(-.3,.3),{s:.6,col:0xb89a6a,opt:true}); }
    if(T.open&&vat&&c.chance(.85)) SHP.atWork(c,vat,{role:'Dipper',dress:'shp_dipper',lines:S.dipper},.45); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the clock shop (Slow Clocks): the walls covered in clocks, longcase clocks, the repair bench
SHP.CLOCKK=[[.38,.38],[.36,.36],[.34,.52],[.5,.5],[.32,.95]];
// hands on a dial at x,y,z (facing +z), radius R, at a time of their own
SHP.hands=(m,x,y,z,R,a,b)=>{ m.tube([x,y,z],[x+sin(a)*R*.5,y+cos(a)*R*.5,z],.006,3,FM.black); m.tube([x,y,z+.002],[x+sin(b)*R*.8,y+cos(b)*R*.8,z+.002],.004,3,FM.black); };
SHP.dial=(m,x,y,z,R,r)=>{ SHP.disc(m,x,y,z,R,14,fc(0xf2ead8),'z',1); for(let i=0;i<4;i++){ const a=i*PI/2; m.box(x+sin(a)*R*.82,y+cos(a)*R*.82-.012,z+.001,.006,.024,.001,FM.black,0,1); } SHP.hands(m,x,y,z+.003,R,r()*TAU,r()*TAU); };
// a clock for the wall (hang it): o.k 0 round, 1 square, 2 cuckoo, 3 sunburst, 4 a regulator with its pendulum; w,h from SHP.CLOCKK
FURN.shp_wallclock={w:.38,d:.08,h:.38,col:false,build(m,o,it,c){ const r=rg(c),k=o.k??0,[w,h]=SHP.CLOCKK[k],Wd=fc([0x6b4630,0x3a2418,0x8a6646,0x2a2a2a][floor(r()*4)],'PLANK'),B=FM.brass;
  if(k===0){ SHP.drum(m,0,h/2,.025,h/2,.05,'z',r()<.5?Wd:B); SHP.dial(m,0,h/2,.051,h/2-.03,r); }
  else if(k===1){ m.box(0,0,0,w/2,h,.025,Wd,0,63); SHP.dial(m,0,h/2,.026,w/2-.04,r); }
  else if(k===2){ m.box(0,.04,0,w/2-.03,h-.2,.06,Wd,0,63); m.box(0,h-.16,0,w/2,.04,.07,Wd,.0,63); m.box(0,h-.12,0,w/2-.06,.08,.065,fc(0x3a5a3a),0,63); SHP.dial(m,0,h-.33,.061,.07,r); m.box(0,h-.2,.061,.03,.04,.002,FM.black,0,1);
    for(const s of [-1,1]){ m.tube([s*.06,.04,.02],[s*.06,-.25,.02],.003,3,B); m.cyl(s*.06,-.36,.02,.025,.02,.11,6,fc(0x5a3a26)); } m.tube([0,.04,.02],[0,-.15,.02],.003,3,B); SHP.disc(m,0,-.17,.021,.035,8,B,'z',1); }
  else if(k===3){ SHP.dial(m,0,h/2,.03,.13,r); for(let i=0;i<12;i++){ const a=i/12*TAU; m.tube([sin(a)*.14,h/2+cos(a)*.14,.025],[sin(a)*.24,h/2+cos(a)*.24,.025],i%2?.008:.012,3,B); } SHP.drum(m,0,h/2,.012,.14,.025,'z',B); }
  else { m.box(0,0,0,w/2,h,.05,Wd,0,63); SHP.dial(m,0,h-.17,.051,.12,r); m.box(0,.08,.051,w/2-.05,h-.32,.001,fc(0x1a1a1a,'GLOSS',{a:.5}),0,1); m.tube([0,h-.3,.045],[0,.25,.045],.004,3,B); SHP.disc(m,0,.22,.047,.05,10,B,'z',1); } }};
// a longcase (grandfather) clock: plinth, trunk with the pendulum behind a glass door, hood with a painted dial and a moon
FURN.shp_longcase={w:.55,d:.32,h:2.15,col:[[0,0,.24,.15,2.1]],front:.35,build(m,o,it,c){ const r=rg(c),W=fc(o.col||[0x5a3a26,0x3a2418,0x7a5638][floor(r()*3)],'PLANK'),B=FM.brass;
  m.box(0,0,0,.27,.4,.16,W); m.box(0,.4,0,.21,1.15,.13,W); m.box(0,1.55,0,.26,.5,.16,W); m.box(0,2.05,0,.27,.06,.17,W,0,63);
  SHP.dial(m,0,1.78,.161,.17,r); m.box(0,1.96,.161,.13,.07,.002,fc(0x2a3a6a),0,1); m.blob(.05,1.99,.164,.025,.025,.004,fc(0xf2ead8),1,0,0);
  m.box(0,.55,.131,.12,.8,.002,fc(0x1a1a1a,'GLOSS',{a:.5}),0,1); m.tube([0,1.5,.12],[0,.85,.12],.004,3,B); SHP.disc(m,0,.82,.126,.06,10,B,'z',1); for(const s of [-1,0,1]) m.cyl(s*.2,2.11,0,.02,.005,.08,5,B); }};
// the repair bench: drawers of parts, an open movement, wheels, screwdrivers, a mantel clock with its back off and a lamp with a lens
FURN.shp_clockbench={w:1.3,d:.6,h:1.2,front:.6,light:()=>[[.3,.05,1.05,.3,'warm',1.3]],build(m,o,it,c){ const r=rg(c),Wd=fc(0x7a5638,'PLANK'),w=1.3,B=FM.brass;
  m.box(0,.86,0,w/2,.05,.3,Wd,0,63); for(const s of [-1,1]){ m.box(s*(w/2-.15),0,0,.13,.86,.28,Wd); for(let i=0;i<4;i++) m.box(s*(w/2-.15),.12+i*.19,.281,.09,.012,.002,B,0,1); }
  m.box(0,.91,0,.1,.1,.06,fc(0xc9a44a,'GLOSS',{a:.5})); for(let i=0;i<5;i++) SHP.disc(m,-.05+i*.025,.95+i*.01,.061,.02+i*.004,8,B,'z',1); for(let i=0;i<4;i++) m.box(-.42+i*.05,.91,.15,.004,.004,.06,FM.steel,0,63);
  m.box(-.25,.91,.17,.12,.002,.06,FM.paper,0,63); m.tube([.45,.91,-.2],[.45,1.25,-.15],.012,4,FM.dgrey); m.tube([.45,1.25,-.15],[.3,1.15,.05],.012,4,FM.dgrey); m.cyl(.3,1.08,.05,.07,.06,.06,10,FM.dgrey); m.box(.3,1.07,.05,.05,.008,.05,{c:[1,.95,.8],m:MAT.GLOW,p:10},0,63);
  m.box(-.3,.91,-.12,.12,.2,.07,fc(0x5a3a26,'PLANK'),.2); SHP.dial(m,-.3+.012,1.02,-.05,.07,r); }};
// a glass-topped case of pocket watches and carriage clocks (a counter for the clock shop)
FURN.shp_watchcase={w:1.6,d:.6,h:1.0,front:.6,light:()=>[[0,0,.98,.25,'warm',1.0]],build(m,o,it,c){ const w=o.w||1.6,r=rg(c),Wd=fc(0x3a2418,'PLANK'),n=max(3,floor((w-.2)/.2)),y0=.872,y1=.995,hw=w/2-.012,hd=.288;
  m.box(0,0,0,w/2,.86,.3,Wd); m.box(0,.86,0,w/2-.02,.012,.28,fc(0x5a2a2a,'CARPET'),0,63); m.box(0,.25,.301,w/2-.06,.5,.004,fc(mulc(Wd.c,1.15),'PLANK'),0,1);
  // the glass: a lid and four sides, so the watches show from every side; the staff side is two sliding panes
  m.box(0,y1-.005,0,hw,.005,hd,FM.clear,0,63); for(const z of [hd,-hd]) m.box(0,y0,z,hw,y1-y0-.005,.002,FM.clear,0,3); for(const s of [-1,1]) m.box(s*hw,y0,0,.002,y1-y0-.005,hd,FM.clear,0,12);
  for(const s of [-1,1]) for(const z of [hd,-hd]) m.box(s*hw,.86,z,.006,y1-.86,.006,FM.brass,0,15); m.box(0,y0,-hd-.003,.004,y1-y0-.01,.002,FM.brass,0,63);
  for(let i=0;i<n*2;i++){ const x=-w/2+.1+(i%n)*(w-.2)/(n-1||1),z=i<n?-.11:.1,metal=i%3?B0():FM.chrome; m.cyl(x,.872,z,.035,.035,.012,10,metal); m.cyl(x,.885,z,.03,.03,.001,10,FM.white); m.tube([x,.884,z-.035],[x+.03,.884,z-.075],.003,3,FM.brass); }
  if(w>1.1){ m.box(w/2-.18,.872,0,.06,.1,.045,FM.brass); SHP.dial(m,w/2-.18,.94,.046,.035,r); }
  for(const z of [-hd,hd]) m.box(0,y1,z,w/2,.008,.008,FM.brass,0,63); for(const s of [-1,1]) m.box(s*hw,y1,0,.008,.008,hd,FM.brass,0,63); function B0(){ return FM.brass; } }};
// a table of mantel and carriage clocks
FURN.shp_clocktable={w:1.2,d:.7,h:1.1,front:.4,build(m,o,it,c){ const w=o.w||1.2,r=rg(c),Wd=fc(0x5a3a26,'PLANK'); m.box(0,.72,0,w/2,.05,.35,Wd,0,63); legs4(m,w/2-.05,.3,.72,.04,Wd);
  for(let i=0;i<4;i++){ const x=-w/2+w*(i+.5)/4,z=(i%2-.5)*.25,mt=r()<.5; if(mt){ m.blob(x,.86,z,.11,.09,.06,fc([0x5a3a26,0x2a2420][i%2],'PLANK'),i,.02,1); SHP.dial(m,x,.86,z+.062,.055,r); }
    else { m.box(x,.77,z,.06,.15,.045,FM.brass); m.tube([x-.04,.92,z],[x+.04,.92,z],.006,3,FM.brass); SHP.dial(m,x,.86,z+.046,.04,r); } } }};

Object.assign(PEDLOOK,{
  shp_clockmaker:()=>makeLook({hair:pick([0xd8d4cc,0xb8b2a8,0x8d8d8a],R),top:0xf2efe6,bot:0x3a3b3f,shoe:0x1a1614,acc:pick([0x4a3a2c,0x2f4a3a,0x5a2a2a],R),wear:['trouser','sleeve','waist','hairS']}),
});
Object.assign(SHP,{CLOCKSAY:{
  maker:['Every clock in here is right twice a day. Some of them more often, if you’re generous.','I keep them all at different times. That way, whenever you come in, one of them’s right.',
    'A clock is a promise that tomorrow will come. I just fix the promises.','People say time flies. It doesn’t. It ticks. I should know.','That one’s been in the window since 1962. It’s still deciding what time it is.',
    'Don’t ask me the time. I’ll only ask you which one.','On the hour they all strike. It takes about four minutes. We call it a quarter past.','The island runs on ferry time. Which is to say, late.'],
  makerEarly:['We open at nine. I’m winding. There are a hundred and twelve of them. Come back at about ten past.','Not yet. The clocks are open. I’m not.'],
  makerLate:['Shut. The clocks keep going, mind. They don’t know how to stop. Neither do I, my wife says.','Closed. Come back tomorrow. It’ll be here before you know it. Trust me.'],
  apprentice:['I’ve been cleaning this escapement for a week. The escapement is winning.','If I sneeze I lose a screw the size of a flea. I’ve not sneezed since March.',
    'He says when I can hear a clock is poorly from across the room, I’ll be ready. I can hear my stomach.','Oil. Not too much. Ever. Anywhere. That’s the whole job.'],
  cust:['I’ve come for my watch. He says it’s ready. He said that last Tuesday as well.','My grandfather’s clock stopped when he died. Then it started again. We don’t talk about it.',
    'I can’t hear myself think in here. Which is a nice change.','Every clock says something different. I’m going with the one that says I’m early.'],
  listen:['Dozens of clocks ticking, none of them together, like rain on a tin roof.','Tick. Tock. Tick-tick. Tock. Somewhere at the back, a clock clears its throat.','A cuckoo pops out, looks at you, thinks better of it and goes back in.'],
  wind:[()=>{ SHP.phrase([68,66,64,59],.55); return 'You wind the longcase clock. It chimes the quarter, gravely, as if announcing a death in the family.'; },
    ()=>{ SHP.phrase([64,68,66,59],.55); return 'The pendulum swings. The clock considers the time and decides it is twenty past something.'; },
    ()=>{ SHP.phrase([59,66,68,64],.55); return 'A card on the hood: “PLEASE DO NOT WIND THE CLOCKS.” It is too late for that.'; }],
  loupe:['Through the loupe: a balance wheel no bigger than a lentil, breathing in and out.','Screws like grains of pepper, laid out in rows on white paper. Nobody breathes near them.','An open movement, all brass wheels and patience. One tiny wheel is missing. Everyone is looking for it.'],
  watches:['Pocket watches on velvet, engraved: “TO ARTHUR, 40 YEARS”, “FOR HENRY, WHO WAS ALWAYS LATE”.','A watch with no hands at all. The card says “For the man who has all the time in the world”.','A carriage clock from a ship. It still loses a minute in rough weather.'],
  shut:['The shop is shut, but the clocks aren’t. In the dark they tick on, arguing among themselves.','Somewhere in here, every hour is striking at once.'],
}});
SHP.clockMenu=c=>VL.menu(c.name||'Clock shop',SHP.cyc(c,SHP.CLOCKSAY.maker),[
  ...SHP.goods(SHP.GOT.clocks,[['Pocket watch, brass',35,'Engraved: “TO SOMEONE, FROM SOMEONE”'],['Alarm clock',9,'Two bells and a temper'],['Cuckoo clock',60,'The cuckoo is shy. You may never see it'],['Leather watch strap',6,'Smells like a saddle',()=>'Fitted for you, with a new hole punched with an awl'],['A spare second',1,'He writes you a receipt. It is blank',()=>'You fold the blank receipt into your wallet and feel slightly less late']]),
  VL.buy('Have your watch looked at',8,'He holds it to his ear and frowns',()=>'“Nothing wrong with it. You were impatient.”'),
  VL.free('Set your watch by his','Free, and four minutes fast, on purpose',()=>{ sfx.tick(); return 'He sets your watch. “Four minutes fast. You’ll never miss a ferry.”'; })]);

VEN.clocks={name:'Clock shop',door:'the clock shop',ex:.84,hours:VL.open(9,17.5),busy:h=>VL.busy.shop(h)*.75,build(c){
  const T=SHP.tod(c,9,17.5),E=SHP.ends(c),S=SHP.CLOCKSAY,{W,D}=c,lit=T.lit,far=E.sd,ss=['left','right'];
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.28,2.4,3.6),front:{name:'clock shop',floor:SHP.sp(c,['dark','oak','plank'],1),wall:SHP.sp(c,['sage','cream','navy','teal','butter'],2),light:{kind:'pendant',col:'warm',k:1.35*lit,shade:SHP.sp(c,[0x1a1a1c,0x2f4a3a,0xc9a44a],3),n:SHP.lgrid(W,D*.7,3.0)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'workshop',floor:'plank',wall:'white',light:{kind:'tube',col:'neutral',k:T.day?1.4:.1}}}),F=P.front,R=c.R(F),nb=s=>!c.ext[s];
  // the case of watches is the counter; longcase clocks down the solid walls; then every bit of wall left hung with clocks
  const counter=SHP.across(c,F,E.sd,{kind:'shp_watchcase',max:2.6,back:1.15}),cz=counter?counter.z+.3:R.z0+.2;
  const longs=[]; for(const s of ss){ if(!nb(s)) continue; longs.push(...SHP.alongZ(c,'shp_longcase',F,s,cz+.8,R.z1-1.0,{gap:.35,max:W>=6?3:2},{})); }
  const wins=SHP.windows(c,F,'clocks',2,{cloth:0x2a3448}),table=W>=5.2?VL.mid(c,'shp_clocktable',F,0,{dz:.4}):null;
  // a wide shop: two more tables of mantel clocks either side, and a pair of longcase clocks back to back between them
  if(W>=7.4){ for(const e of [-1,1]) VL.mid(c,'shp_clocktable',F,0,{dx:e*W*.26,dz:-.3});
    const cx=(R.x0+R.x1)/2,cz2=(R.z0+R.z1)/2-1.4; for(const dx of [0,.6,-.6]){ const A=c.tryPut('shp_longcase',cx+dx,cz2-.17,PI,{}); if(!A) continue; const B=c.tryPut('shp_longcase',cx+dx,cz2+.17,0,{}); if(B){ longs.push(A,B); break; } c.drop(A); } }
  const kk=i=>{ const k=[0,1,3,0,2,1,4,0,3,1][(i+ihash(c.seed,3))%10]; return {k,w:SHP.CLOCKK[k][0],h:SHP.CLOCKK[k][1]}; };
  const hung=[...SHP.hangRow(c,'shp_wallclock',F,['back'],[1.3,1.95],.55,kk,14),...SHP.hangRow(c,'shp_wallclock',F,ss.filter(nb),[1.25,1.9],.6,i=>kk(i+5),26)];
  for(const s of ss.filter(s=>c.ext[s])) hung.push(...SHP.hangRow(c,'shp_wallclock',F,[s],[2.05],.7,i=>kk(i+2),5));
  // things to press E at
  const lc=longs[0]; if(lc) SHP.lookAt(c,lc,'Wind the longcase clock',S.wind,{d:.35});
  if(counter) VL.look(c,...c.at(counter,-(counter.o.w/2-.35),.75),'Look at the watches',S.watches,{it:counter,r:1.1});
  // listening to them all: in front of a clock on a side wall (else the back, else the table, else wherever there is floor)
  let ls=null; for(const h of [...hung.filter(h=>VL.sideOf(h)!=='back'),...hung.filter(h=>VL.sideOf(h)==='back')].slice(0,10)){ ls=SHP.lookAt(c,h,'Listen to the clocks',S.listen,{d:.75,sfx:'tick'}); if(ls) break; }
  if(!ls&&table) ls=SHP.lookAt(c,table,'Listen to the clocks',S.listen,{d:.35,sfx:'tick'});
  if(!ls){ const q=VL.spot(c,F,[R.x0+.6,cz+1.0,R.x1-.6,R.z1-1.2]); if(q) VL.look(c,q[0],q[1],'Listen to the clocks',S.listen,{sfx:'tick',r:1.0}); }
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people
  const menu=SHP.clockMenu(c),cm={role:'Clockmaker',dress:'shp_clockmaker'};
  if(T.open){ const k=VL.behind(c,counter,{...cm,menu,verb:'Talk to',dx:counter?.25:0}); if(!k&&counter) VL.on(c,counter,'Ask about a clock',{menu}); SHP.browse(c,F,[...longs,table,...wins],VL.count(c,2),{lines:S.cust}); }
  else if(T.early||T.late) VL.behind(c,counter,{...cm,pose:'work',lines:T.early?S.makerEarly:S.makerLate});
  // the workshop: the repair bench with its lamp and stool, clocks waiting their turn on the wall
  if(P.back!==null){ const bench=VL.wall(c,'shp_clockbench',P.back,['back','left','right'],{},[.5,.3,.7]); let st=null; if(bench){ const [x,z]=c.at(bench,0,.5); st=c.tryPut('stool',x,z,bench.yaw+PI,{into:bench,h:.6}); }
    VL.wall(c,'shp_longcase',P.back,['back','left','right'],{col:0x7a5638},[.15,.85]);
    SHP.hangRow(c,'shp_wallclock',P.back,['back','left','right'],[1.45],.7,i=>kk(i+7),8);
    if(T.open&&st&&c.chance(.8)) SHP.sitAs(c,st,0,{role:'Apprentice',dress:'shp_clockmaker',lines:S.apprentice},(P,q)=>{ const t=GAME.t*1.6+q.off*5; P.la=P.ra=-1.1; P.lf=-1.3+.08*sin(t); P.rf=-1.35+.1*sin(t*1.3); P.hx=.3; });
    else if(bench) SHP.lookAt(c,bench,'Look through the loupe',S.loupe,{d:.45}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};
// the clock shop's window: a carriage clock, an alarm clock, a pocket watch open on a stand
SHP.SHOW.clocks=(m,w,d,y,r)=>{ const n=max(2,floor(w/.4)); for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n,k=i%3;
  if(k===0){ m.box(x,y,0,.06,.14,.045,FM.brass); m.tube([x-.04,y+.16,0],[x+.04,y+.16,0],.006,3,FM.brass); SHP.dial(m,x,y+.08,-.046,.04,r); }
  else if(k===1){ SHP.drum(m,x,y+.08,0,.07,.05,'z',fc(0xb84a3a,'GLOSS',{a:.3})); SHP.dial(m,x,y+.08,-.026,.055,r); for(const s of [-1,1]) m.cyl(x+s*.04,y+.15,0,.025,.012,.03,6,FM.brass); }
  else { m.box(x,y,.02,.012,.1,.03,FM.brass); SHP.drum(m,x,y+.14,0,.045,.012,'z',FM.brass); SHP.dial(m,x,y+.14,-.007,.04,r); } } };

// [side,t] for a side wall at fraction f of the way from the street wall to the back (left walls run front to back, right ones back to front)
SHP.sf=(s,f)=>[s,s==='left'?f:1-f];
// at night: a look round the dark shop from the window, else from in front of the counter
SHP.shutLook=(c,wins,counter,lines)=>wins.length?SHP.lookAt(c,wins[0],'Look around the shop',lines,{d:.6}):counter?SHP.lookAt(c,counter,'Look around the shop',lines,{d:.75}):null;

// ================================================================ the junk shops (Second Anchor, Lost Cargo, and any shop with no recipe of its own):
// shelves of everything, rails of other people's coats, crates to rummage in, furniture for sale, a stuffed gull called Bernard
// one odd thing standing on y at x,z (about .22 across, at most hm high): a teapot, plates, a vase, a diving helmet, books, bottles,
// a globe, a lamp, a model boat, a wireless or a bowl
SHP.junk=(m,x,y,z,r,hm=.3)=>{ const k=floor(r()*11),C=a=>fc(a[floor(r()*a.length)]),china=C([0xf2efe6,0xd9e4ea,0xe8d8c0,0x9ab8c8]),B=FM.brass,V=[0x2f5a7a,0x7a2a28,0x3f6a4a,0xc9a44a];
  if(k===0){ m.blob(x,y+.07,z,.07,.065,.06,china,3,.02,1); m.tube([x+.06,y+.06,z],[x+.12,y+.11,z],.012,4,china); m.cyl(x,y+.13,z,.025,.01,.02,6,china); m.tube([x-.06,y+.1,z],[x-.09,y+.05,z],.01,4,china); }
  else if(k===1){ for(let i=0;i<5;i++) m.cyl(x,y+i*.014,z,.1,.1,.012,12,china); }
  else if(k===2){ const h=min(hm,.18+r()*.12),col=C(V); m.cyl(x,y,z,.04,.06,h*.6,8,col); m.cyl(x,y+h*.6,z,.06,.025,h*.4,8,col); }
  else if(k===3&&hm>=.3){ m.cyl(x,y,z,.1,.11,.04,10,B); m.blob(x,y+.15,z,.12,.12,.12,fc(0xb8862e,'GLOSS',{a:.4}),5,.02,1); SHP.disc(m,x,y+.16,z+.121,.05,10,fc(0x3a4a50,'GLOSS',{a:.6}),'z',1); }
  else if(k===4){ for(let i=0;i<3;i++) m.box(x-.05+i*.045,y,z,.02,.14+r()*.06,.07,C(BOOKC),(r()-.5)*.3,63); }
  else if(k===5){ for(let i=0;i<3;i++){ const h=.14+r()*.1,cx=x-.06+i*.06,g=fc([0x2f5a3a,0x6a3a1a,0xc9c3a8,0x2a4a6a][i%4],'GLOSS',{a:.7}); m.cyl(cx,y,z,.025,.025,h*.7,6,g); m.cyl(cx,y+h*.7,z,.025,.01,h*.3,5,g); } }
  else if(k===6){ m.cyl(x,y,z,.05,.05,.02,8,FM.dark); m.tube([x,y,z],[x,y+.08,z],.006,4,B); m.blob(x,y+.17,z,.09,.09,.09,fc(0x3f6f9a),7,.02,1); m.blob(x+.03,y+.2,z+.06,.03,.03,.02,fc(0x6b8f3a),2,.1,0); }
  else if(k===7){ m.cyl(x,y,z,.05,.05,.03,8,B); m.tube([x,y,z],[x,y+.16,z],.008,4,B); m.cyl(x,y+.12,z,.09,.05,.1,8,C([0xefe2c0,0xc9a0a0,0x9ab89a]),false); }
  else if(k===8){ m.box(x,y,z,.11,.04,.035,C([0x7a2a28,0x23304a,0xf2efe6]),0,63); m.tube([x,y+.04,z],[x,y+.2,z],.004,3,FM.wood); m.tri([x+.005,y+.06,z],[x+.08,y+.07,z],[x+.005,y+.19,z],FM.paper); m.tri([x+.005,y+.06,z],[x+.005,y+.19,z],[x+.08,y+.07,z],FM.paper); }
  else if(k===9){ m.box(x,y,z,.1,.12,.06,C([0x6b4a35,0x3a3a3a,0xc9b99a]),0,63); SHP.disc(m,x-.04,y+.06,z+.061,.03,8,fc(0xe8d8b0),'z',1); for(let i=0;i<3;i++) m.box(x+.03+i*.02,y+.03,z+.061,.006,.06,.002,FM.dgrey,0,1); }
  else { m.cyl(x,y,z,.05,.06,.02,8,china); m.blob(x,y+.05,z,.09,.05,.09,china,9,.02,1); } };
// tall wooden shelves crammed with odd things
FURN.shp_junkshelf={w:1.2,d:.45,h:1.9,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=.45,h=o.h||1.9,r=rg(c),Wd=fc(o.col||[0x6b4a35,0x5a3f2c,0x8a6646,0x4a3a2c][floor(r()*4)],'PLANK'),n=max(2,round(h/.45));
  m.box(0,0,-d/2+.015,w/2,h,.015,Wd); for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,h,d/2,Wd);
  for(let i=0;i<=n;i++){ const y=.06+i*(h-.1)/n; m.box(0,y-.02,0,w/2-.02,.02,d/2-.01,Wd,0,63); if(i===n) break; const hm=(h-.1)/n-.06; let x=-w/2+.14; while(x<w/2-.12){ SHP.junk(m,x,y,(r()-.5)*.1,r,hm); x+=.2+r()*.08; } } }};
// an open crate of odds and ends to rummage in, something long sticking out of it (an umbrella, a rolled chart, a ship's wheel)
FURN.shp_junkcrate={w:.7,d:.55,h:.6,col:()=>[[0,0,.35,.275,.55]],build(m,o,it,c){ const r=rg(c),Wd=fc(o.col||0xa8865a,'PLANK');
  m.box(0,0,0,.35,.05,.275,Wd,0,63); for(const [x,z,hx,hz] of [[0,.265,.35,.012],[0,-.265,.35,.012],[.34,0,.012,.275],[-.34,0,.012,.275]]) for(let i=0;i<3;i++) m.box(x,.06+i*.165,z,hx,.13,hz,Wd,0,63);
  m.box(0,.05,0,.33,.38,.255,fc(0x3a3028),0,16); for(let i=0;i<5;i++) SHP.junk(m,-.22+i*.11,.43,(r()-.5)*.25,r,.25);
  const k=floor(r()*3); if(k===0){ m.cyl(.16,.42,-.1,.07,.01,.5,8,fc(0x2a2a3a),false); m.tube([.16,.42,-.1],[.16,1.02,-.1],.01,4,FM.dark); m.tube([.16,1.02,-.1],[.21,1.06,-.1],.012,4,fc(0x6b4a35)); }
  else if(k===1){ m.tube([-.15,.4,.1],[-.2,.98,.05],.04,8,fc(0xe8dcc0)); SHP.disc(m,-.2,.98,.05,.04,8,fc(0xd8c8a8),'y',1); }
  else { const cx=.08,cy=.78,cz=-.14,R0=.2; for(let i=0;i<10;i++){ const a=i/10*TAU,b=(i+1)/10*TAU; m.tube([cx+cos(a)*R0,cy+sin(a)*R0,cz],[cx+cos(b)*R0,cy+sin(b)*R0,cz],.015,4,fc(0x8a5a32)); }
    for(let i=0;i<8;i++){ const a=i/8*TAU; m.tube([cx,cy,cz],[cx+cos(a)*(R0+.07),cy+sin(a)*(R0+.07),cz],.011,4,fc(0x8a5a32)); } SHP.drum(m,cx,cy,cz,.035,.05,'z',FM.brass); } }};
// Bernard: a stuffed herring gull on a piece of driftwood, glaring (put it on something with y)
FURN.shp_gull={w:.45,d:.3,h:.5,col:false,build(m,o,it,c){ const Wt=fc(0xf2efe6),G=fc(0x9aa3ad),Bk=fc(0x1a1a1c),Y=fc(0xe0b13a);
  m.box(0,0,0,.2,.03,.13,fc(0x5a3f2c,'PLANK'),0,63); m.tube([-.17,.05,0],[.15,.09,.02],.025,5,fc(0x9a8a76)); for(const s of [-1,1]) m.tube([s*.03,.09,0],[s*.03,.18,0],.007,3,fc(0xd99a6a));
  m.blob(0,.26,0,.08,.08,.15,Wt,4,.02,1); m.blob(0,.36,.12,.055,.055,.06,Wt,5,.02,1); m.tube([0,.355,.17],[0,.34,.25],.012,3,Y); m.blob(0,.335,.235,.007,.009,.009,fc(0xc2452a),1,0,0);
  for(const s of [-1,1]){ m.blob(s*.045,.375,.15,.01,.01,.01,Bk,1,0,0); m.blob(s*.07,.27,-.02,.025,.06,.14,G,2,.02,1); m.blob(s*.06,.26,-.17,.02,.035,.06,Bk,3,.02,0); } m.blob(0,.24,-.17,.05,.02,.06,Wt,6,.02,0); }};
// a rail of second-hand coats and dresses (two-sided: browse it from either side), a tag on every third
FURN.shp_rail={w:1.5,d:.6,h:1.65,front:.5,col:o=>[[0,0,(o.w||1.5)/2,.28,1.6]],build(m,o,it,c){ const w=o.w||1.5,r=rg(c),CO=[0x6b4a35,0x3a4a5a,0x7a2a28,0x5a6248,0x8a7a63,0x2b2b2d,0xb89a6a,0x4f5d73,0x9a5440,0x5a3646,0xc9b99a];
  for(const s of [-1,1]){ m.tube([s*w/2,.06,0],[s*w/2,1.6,0],.016,5,FM.black); m.tube([s*w/2,.06,-.26],[s*w/2,.06,.26],.016,4,FM.black); for(const q of [-1,1]) m.cyl(s*w/2,0,q*.26,.025,.025,.05,6,FM.dgrey); }
  m.tube([-w/2,1.6,0],[w/2,1.6,0],.014,5,FM.black); let i=0;
  for(let x=-w/2+.1;x<w/2-.06;x+=.075+r()*.03,i++){ const col=fc(CO[floor(r()*CO.length)],r()<.25?'CARPET':'PLAIN'),L=.55+r()*.5,sh=.17+r()*.04;
    m.tube([x,1.6,0],[x,1.53,0],.004,3,FM.chrome); m.box(x,1.47,0,.013,.06,sh,col,0,63); m.box(x,1.53-L,0,.012,L-.06,sh-.03,col,0,31); if(i%3===1) m.box(x+.017,1.4,sh-.07,.002,.04,.025,FM.paper,0,63); } }};
// a wind-up gramophone with a brass horn, on a little cabinet of records
FURN.shp_gramo={w:.5,d:.5,h:1.35,front:.4,col:()=>[[0,0,.25,.25,.86]],build(m,o,it,c){ const Wd=fc(0x5a3a26,'PLANK'),B=FM.brass;
  m.box(0,0,0,.24,.7,.24,Wd); m.box(0,.7,0,.25,.02,.25,Wd,0,63); m.box(0,.72,0,.18,.12,.18,fc(0x3a2418,'PLANK')); m.cyl(0,.84,0,.14,.14,.012,14,FM.black); m.cyl(0,.852,0,.04,.04,.002,8,fc(0xc2452a));
  m.tube([.12,.86,-.12],[.1,.95,0],.012,4,B); m.tube([.1,.95,0],[.03,.88,.02],.008,4,B); m.tube([.14,.86,-.14],[.1,1.0,-.15],.018,5,B); m.cyl(.1,1.0,-.15,.03,.24,.35,12,B,false);
  m.tube([.18,.78,0],[.27,.78,0],.008,3,B); m.box(.27,.74,0,.005,.06,.012,B,0,63); m.box(0,.08,.241,.2,.5,.002,fc(0x2a2420),0,1); }};
// a cheval glass: a tall mirror on two posts with splayed feet and brass pivots (free-standing, for a shop with no wall to spare)
FURN.shp_cheval={w:.7,d:.45,h:1.75,front:.5,col:()=>[[0,0,.34,.2,1.7]],build(m,o){ const Wd=fc(o.col||0x6b4630,'PLANK');
  for(const s of [-1,1]){ m.box(s*.31,0,0,.022,1.6,.022,Wd,0,63); m.box(s*.31,0,0,.03,.035,.21,Wd,0,63); m.box(s*.285,.92,0,.02,.03,.03,FM.brass,0,63); }
  m.box(0,.28,0,.27,1.28,.022,Wd,0,63); m.box(0,.33,.023,.235,1.18,.002,FM.mirror,0,1); m.box(0,1.6,0,.33,.025,.025,Wd,0,63); }};
// the junk shop's window: odd things on the bed, facing the street
SHP.SHOW.junk=(m,w,d,y,r)=>{ const n=max(3,floor(w/.3)); for(let i=0;i<n;i++) SHP.junk(m,-w/2+w*(i+.5)/n,y,(r()-.5)*.2,r,.32); };

Object.assign(PEDLOOK,{
  shp_junkman:()=>makeLook({hair:pick([0xd8d4cc,0x8d8d8a,0x4a3a2a,0x2a2420],R),top:pick([0xe6e1d6,0xc9b99a,0x9aa3ad],R),bot:pick([0x4a4136,0x3a3b3f,0x5a5048],R),shoe:0x3a2a20,acc:pick([0x6b4a35,0x5a6248,0x7a2a28,0x8a7a63],R),wear:['trouser','sleeve','waist',R()<.5?'cap':R()<.5?'hairS':'hairL']}),
});
Object.assign(SHP,{JUNKSAY:{
  owner:['Everything’s got a story. Most of them end “and then the family brought it here”.','No refunds. Everything in here has been returned at least once already.',
    'That chair’s Georgian. Or George’s. One of the two.','If you find what you came in for, you can have it half price. Nobody ever has.',
    'Things wash up here. Off boats, out of attics, after divorces. I just put a price on the tide.','Don’t touch the gull. He doesn’t bite. He’s stuffed. But he looks like he would.',
    'People ask what the oldest thing in the shop is. It’s me. Not for sale. Make me an offer.','Half of this came off a ship that sank. The other half came off one that didn’t, which is somehow sadder.'],
  ownerEarly:['Not open. I’m pricing a box of other people’s keys. One of them is mine. I’ll know it when I see it.','Ten o’clock. Unless I’ve found something interesting, then about half past.'],
  ownerLate:['Shut. I’m counting the umbrellas. There are always more umbrellas than there were this morning.','Closed. Come back tomorrow. Everything will still be here. That’s rather the problem.'],
  sorter:['Somebody’s given us a box of left shoes. I’m waiting for the right ones. It’s a long game.','This drawer had forty years of rubber bands in it. I’ve made a ball. It has its own weather.',
    'A wedding dress, a fishing rod and a tin of buttons. That’s a whole life, that is.','If it smells of damp it goes in the window. Sunlight cures everything except the smell.'],
  cust:['I came in for a lamp. I’m leaving with a lamp, a hat and a painting of a stranger’s dog.','My mother sold this teapot in 1987. I’m buying it back. She’ll be livid.','Do you think this hat was lucky for whoever had it? It doesn’t look lucky.',
    'Every coat on that rail has a bus ticket in the pocket. I’m making a collection.','I always find something. Never what I want. Always something.','Is that gull looking at me? It’s looking at me.'],
  sitter:['I’m testing it. For comfort. I’ll be some time.','It’s very comfortable. I’m not going to buy it. I just wanted you to know.','My aunt had a chair just like this. She’s probably why it’s here.'],
  rummage:['Odd gloves, a doorknob, a harmonica with no D in it and a photograph of a man holding a very large fish.','A brass porthole, a teaspoon from a hotel that no longer exists and seven corks.',
    'You find a ship’s wheel. You turn it. The shop does not change course.','A tin of buttons. You find yours, the one you lost years ago. It isn’t, but it could be.','A rolled chart of the bay with “HERE” pencilled on it, nowhere in particular.'],
  gull:['A stuffed herring gull, glass-eyed and furious. A label: “BERNARD. NOT FOR SALE. DO NOT FEED.”','Bernard’s eyes follow you round the shop. They were put in slightly crooked, on purpose.',
    'Bernard came in with a house clearance in 1994 and never left. Neither did his expression.'],
  gramo:[()=>{ SHP.phrase([55,59,62,59,62,64],.42); return 'You wind the gramophone. A dance band plays from very far away, as if from inside a wardrobe.'; },
    ()=>{ SHP.phrase([60,64,67,72,67],.5); return 'A tenor sings something about the sea, very sincerely, through what sounds like a sock.'; },
    ()=>{ SHP.phrase([62,62,62,62],.3); return 'The record sticks. The same violin goes round and round, getting nowhere, like a ferry in fog.'; }],
  rail:['Coats, jackets and a dress for a wedding that was probably a mistake. Every pocket has a bus ticket in it.','A sailor’s pea coat that smells of the sixties and a tweed jacket with somebody’s initials sewn in.',
    'A dinner jacket with a dried carnation still in the buttonhole. It has seen some dancing.'],
  mirror:['You try on a captain’s hat in the mirror. You look like a man who has lost a ship.','The mirror is foxed at the edges, which makes you look like an old photograph of yourself.',
    'You try on a feathered hat. A customer behind you says “Oh, no,” quite kindly.'],
  boxes:['Boxes from house clearances: “KITCHEN”, “MORE KITCHEN”, “DAD’S”. Nobody has opened “DAD’S”.','A box marked “MISC.” inside a box marked “MISC.”, inside one marked “VERY MISC.”','A crate of picture frames with the pictures still in. Forty strangers, all smiling at something.'],
  shut:['In the dark the junk takes on shapes: a lamp like a heron, a coat like a man, a man like a coat.','Shut. Everything in here has been given up on once already. It doesn’t mind waiting.'],
}});
SHP.junkMenu=c=>VL.menu(c.name||'Junk shop',SHP.cyc(c,SHP.JUNKSAY.owner),[
  ...SHP.goods(SHP.GOT.junk,[['Ship in a bottle',4,'The ship left. The bottle stayed'],['A single oar',6,'For going round in circles'],['Diving helmet, used',45,'Smells faintly of somebody else’s breath'],
    ['Box of other people’s keys',2,'One of them opens something, somewhere'],['Portrait of a stranger',5,'He looks like an Ernest. Frame included, Ernest included'],['Jigsaw, 999 pieces',1,'The last piece is somewhere in the shop']]),
  VL.buy('A coat off the rail',15,'It fits. Mostly. There’s a bus ticket in the pocket',()=>{ const n=BASE_FITS; let i=floor(R()*n); if(i===PL.outfit) i=(i+1)%n; PL.setOutfit(i); return `He finds you something on the rail: “${OUTFITS[i].name}”. It smells faintly of somebody else’s holiday.`; }),
  {t:'Bernard the gull',d:'Not for sale. He’s family',off:true,act(){}}]);

VEN.secondhand={name:'Junk shop',door:'the junk shop',ex:.84,hours:VL.open(10,17.5),busy:h=>VL.busy.shop(h)*.85,build(c){
  const T=SHP.tod(c,10,17.5),E=SHP.ends(c),S=SHP.JUNKSAY,{W,D}=c,lit=T.lit,far=E.sd,ss=['left','right'],nb=s=>!c.ext[s];
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.26,2.4,3.4),front:{name:'junk shop',floor:SHP.sp(c,['plank','dark','oak','lino'],1),wall:SHP.sp(c,['plaster','sage','butter','rose','teal'],2),light:{kind:'bulb',col:'warm',k:1.4*lit,n:SHP.lgrid(W,D*.7,2.8)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'sorting room',floor:'concrete',wall:'plaster',light:{kind:'bulb',col:'warm',k:T.day?1.1:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back with Bernard the gull glaring from one end; shelves of everything on the wall behind
  const counter=SHP.across(c,F,E.sd,{max:W<3.6?1.5:2.4,min:1.0,back:1.1,col:0x5a3f2c,top:FM.oak,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  let gull=null; if(counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.28),0); gull=c.put('shp_gull',x,z,counter.yaw+c.rr(-.4,.4),{y:1.02}); }
  c.along('shp_junkshelf',F,'back',{gap:.04,max:5},{w:1.2,h:min(2.0,c.H-.5)});
  // the window of odds and ends; shelves down the solid walls, dressers for sale under the side windows
  const wins=SHP.windows(c,F,'junk',2,{cloth:SHP.sp(c,[0x5a2a2a,0x2f4a3a,0x3a3a5a],4)}),z0=cz+.7,zf=R.z1-.8,walls=[];
  const rails=[]; if(W<4.2){ const s=ss.find(nb); const it=s&&SHP.wallAny(c,'shp_rail',F,[[s,.5],[s,.35],[s,.65]],{w:1.4}); if(it) rails.push(it); }
  // an armchair for sale (try it) with a standard lamp, near the front where the light is
  const ac={col:SHP.sp(c,[0x6a3a3a,0x4a5a3a,0x8a6a3a,0x3a4a5a],6),opt:false},front=ss.flatMap(s=>[.2,.32,.45].map(f=>SHP.sf(s,f)));
  const chair=VL.corners(c,'armchair',F,ac,far==='left'?['lf','rf']:['rf','lf'])||SHP.wallAny(c,'armchair',F,front,ac);
  if(chair){ for(const dx of [.62,-.62]){ const [x,z]=c.at(chair,dx,-.12); if(c.tryPut('lamp',x,z,0,{shade:0xd9b8a0})) break; } }
  for(const s of ss) walls.push(...(nb(s)?SHP.alongZ(c,'shp_junkshelf',F,s,z0,zf,{gap:.3,max:W<4?4:3},{w:1.2,h:min(2.0,c.H-.5)}):SHP.alongZ(c,'dresser',F,s,z0,zf,{gap:.5,max:2},{w:1.0,stuff:true})));
  // more furniture for sale in the gaps: a wardrobe, a gramophone; a mirror on the wall
  const spots=[]; for(const s of ss.filter(nb)) for(const t of [.5,.3,.7,.15,.85]) spots.push([s,t]);
  const ward=W>=4.4?SHP.wallAny(c,'wardrobe',F,spots,{w:.9,col:SHP.sp(c,[0x6b4a35,0x4a3a2c,0x8a6646],5)}):null;
  const gramo=SHP.wallAny(c,'shp_gramo',F,[...spots,...ss.filter(s=>!nb(s)).map(s=>[s,.5])])||VL.corners(c,'shp_gramo',F,{},['lf','rf','lb','rb']);
  const mirror=SHP.hangAny(c,'mirror',F,ss.flatMap(s=>[[s,.4],[s,.6],[s,.25],[s,.75]]),.55,{w:.5,h:1.2,frame:0x8a6a3a})
    ||SHP.wallAny(c,'shp_cheval',F,[...spots,...ss.flatMap(s=>[.3,.5,.7].map(f=>SHP.sf(s,f)))],{})||VL.corners(c,'shp_cheval',F,{},['lb','rb','lf','rf','bl','br'])||VL.mid(c,'shp_cheval',F,0,{dz:.6});
  // rails of coats out in the floor, crates to rummage in wherever they'll go
  if(W>=4.2){ const L=min(1.8,(R.z1-R.z0)*.3),k=W>=7?2:1; for(let i=0;i<k;i++){ const it=VL.mid(c,'shp_rail',F,PI/2,{w:L,dx:k>1?(i-.5)*W*.4:0,dz:.2}); if(it) rails.push(it); } }
  const crates=[]; for(let i=0;i<(W>=5?3:2);i++){ const q=VL.spot(c,F,[R.x0+.5,cz+.9,R.x1-.5,R.z1-1.3]); if(!q) break; const it=c.tryPut('shp_junkcrate',q[0],q[1],c.rr(-.4,.4),{opt:true}); if(it) crates.push(it); }
  for(const s of ss) SHP.hangRow(c,'picture',F,[s],[min(2.1,c.H-.62)],.85,i=>({w:[.4,.5,.34][i%3],h:[.34,.42,.46][i%3],frame:[0x8a6a3a,0x2a2420,0xc9a44a][i%3]}),6);
  // things to press E at
  if(crates[0]) SHP.lookAt(c,crates[0],'Rummage through the crate',S.rummage,{d:.3});
  if(gull&&counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.28),.75); VL.look(c,x,z,'Look at the stuffed gull',S.gull,{it:counter,r:1.1}); }
  if(gramo) SHP.lookAt(c,gramo,'Wind the gramophone',S.gramo,{d:.35});
  if(rails[0]) SHP.lookAt(c,rails[0],'Look through the coats',S.rail,{d:.3});
  if(mirror) SHP.lookAt(c,mirror,'Look in the mirror',S.mirror,{d:.5});
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people: the owner behind the counter, browsers, perhaps someone testing the armchair
  const menu=SHP.junkMenu(c),ow={role:'Owner',dress:'shp_junkman'};
  if(T.open){ const k=VL.behind(c,counter,{...ow,menu,verb:'Talk to',dx:counter?.3:0}); if(!k&&counter) VL.on(c,counter,'Ask about something',{menu});
    SHP.browse(c,F,[...walls,...rails,...crates,ward],VL.count(c,3),{lines:S.cust});
    if(chair&&c.chance(.35)) SHP.sitAs(c,chair,0,{role:'Customer',dress:'shp_civvy',lines:S.sitter},(P,q)=>{ P.la=P.ra=-.3; P.lf=P.rf=-.3; P.hyw=.3*sin(GAME.t*.4+q.off); }); }
  else if(T.early||T.late) VL.behind(c,counter,{...ow,pose:'work',lines:T.early?S.ownerEarly:S.ownerLate});
  if(chair) VL.seats(c,chair,1,'Try the armchair');
  // the sorting room: a table of donations, shelves of things not yet priced, boxes from house clearances
  if(P.back!==null){ const tb=VL.wall(c,'table',P.back,['back','left','right'],{w:1.4,d:.75,col:0x8a6646},[.5,.3,.7]);
    if(tb){ const [x,z]=c.at(tb,.25,0); c.put('shp_junkcrate',x,z,tb.yaw+c.rr(-.3,.3),{y:.76,col:0xc9b48a}); }
    for(const s of ['back',...ss]) c.along('shp_junkshelf',P.back,s,{gap:.1,max:2},{w:1.2,h:min(2.0,c.H-.4)});
    c.along('rack',P.back,'front',{gap:.3,max:1},{w:1.2}); c.along('shp_junkcrate',P.back,'back',{gap:.4,max:2},{col:0xb89a6a});
    if(T.open&&tb&&c.chance(.85)) SHP.atWork(c,tb,{role:'Volunteer',dress:'shp_civvy',lines:S.sorter},.4);
    const boxes=[]; for(const k of ['bl','br','lb','rb','lf','rf']){ if(boxes.length>=3) break; const b=VL.corner(c,'crate',P.back,k,{s:.65,col:0xb89a6a}); if(b) boxes.push(b); }
    if(boxes[0]) SHP.lookAt(c,boxes[0],'Look in the boxes',S.boxes,{d:.3}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the fishmongers (Gull & Daughter, Tin Fish Co.): the iced counter, the scales, the filleting bench, the cold room
// a fish lying on its side along z, head towards +z: k 0 mackerel, 1 bass, 2 gurnard, 3 salmon, 4 bream; len its length
SHP.FISHC=[[0x6f8a9a,0x2a4a5a],[0xaab4b8,0x6a7a80],[0xc8503a,0x9a3a2a],[0xb8b8b0,0x7a8a90],[0xc9b8a0,0x8a7a6a]];
SHP.fish=(m,x,y,z,len,k=0)=>{ const [a,b]=SHP.FISHC[k%5],h=len*.11,wd=len*.09,L=len/2,t=z-L+.01;
  m.blob(x,y+h,z,wd,h,L,fc(a,'GLOSS',{a:.5}),k+3,.02,1); m.blob(x,y+h*1.6,z-L*.05,wd*.7,h*.45,L*.85,fc(b),k+5,.02,0);
  m.tri([x,y+h,t+.02],[x-wd*1.4,y+h,t-len*.16],[x+wd*1.4,y+h,t-len*.16],fc(b)); m.tri([x,y+h,t+.02],[x+wd*1.4,y+h,t-len*.16],[x-wd*1.4,y+h,t-len*.16],fc(b));
  for(const s of [-1,1]) m.blob(x+s*wd*.75,y+h*1.25,z+L*.72,len*.016,len*.016,len*.016,FM.black,1,0,0);
  if(k===0) for(let i=0;i<4;i++) m.box(x,y+h*1.9,z-L*.5+i*L*.3,wd*.55,.002,.006,fc(0x1a2a30),0,16); };
// the iced counter: steel and white tile, tiers of crushed ice under a glass guard, the day's catch on them (o.empty: 1 only ice, 2 bare steel), the scales at the +x end
FURN.shp_icecounter={w:2.2,d:.9,h:1.2,front:.7,col:o=>[[0,0,(o.w||2.2)/2,(o.d||.9)/2,1.0]],build(m,o,it,c){ const w=o.w||2.2,d=o.d||.9,r=rg(c),e=o.empty||0,sc=o.scales&&w>=1.5?.42:0,wi=w-sc,x0=-w/2,ice=FM.ice||fc(0xe8f0f2);
  m.box(0,0,0,w/2,.84,d/2,fc(0xf2efe6)); m.box(0,0,d/2+.001,w/2-.01,.1,.002,fc(0x2a2a2e),0,1); m.box(0,.52,d/2+.001,w/2-.01,.07,.002,fc(0x2f5a8a),0,1); for(let x=x0+.3;x<w/2-.1;x+=.3) m.box(x,.12,d/2+.001,.003,.38,.002,fc(0xc8ccd0),0,1);
  m.box(0,.84,0,w/2,.03,d/2,FM.steel,0,63); for(const z of [d/2-.01,-d/2+.01]) m.box(0,.87,z,w/2,.06,.01,FM.steel,0,63);
  if(e<2){ m.box(x0+wi/2,.87,d/4-.02,wi/2-.02,.05,d/4-.02,ice,0,31); m.box(x0+wi/2,.87,-d/4+.02,wi/2-.02,.12,d/4-.04,ice,0,31);
    for(let i=0;i<14;i++) m.blob(x0+.08+r()*(wi-.16),.92+(i%2)*.07,(i%2?-1:1)*d/4*(.3+r()*.6),.05,.02,.05,ice,i,.3,0); }
  if(e===0){ const n=max(2,floor(wi/.26)); for(let i=0;i<n;i++){ const x=x0+(i+.5)*wi/n,k=(i+ihash(it.x*10|0,it.z*10|0))%7;
      if(k<4) SHP.fish(m,x,.92,d/4-.02,.3+r()*.08,k); else if(k===4){ for(let q=0;q<3;q++) m.box(x,.92,d/4-.14+q*.12,.09,.025,.045,fc(q%2?0xe8865a:0xf0ebe0),(r()-.5)*.3,63); }
      else if(k===5){ for(let q=0;q<9;q++) m.blob(x+(r()-.5)*.14,.93+r()*.03,d/4+(r()-.5)*.2,.022,.016,.03,fc(0xe89a8a),q,.1,0); }
      else { for(let q=0;q<9;q++) m.blob(x+(r()-.5)*.14,.93+r()*.03,d/4+(r()-.5)*.2,.03,.016,.018,fc(0x1f2430,'GLOSS',{a:.5}),q,.1,0); }
      const y2=1.0,kk=(k+3)%5; if(i%2) SHP.fish(m,x,y2,-d/4+.02,.34,kk); else { m.blob(x,y2+.06,-d/4,.08,.05,.07,fc(0xc8502a),i,.08,1); for(const s of [-1,1]) for(let q=0;q<3;q++) m.tube([x+s*.06,y2+.05,-d/4-.04+q*.04],[x+s*.13,y2+.01,-d/4-.06+q*.05],.008,3,fc(0xc8502a)); }
      m.blob(x+.08,y2+.02,-d/4+.12,.03,.03,.03,fc(0xe8c83a),i,.05,0); m.blob(x-.09,.94,d/4+.12,.025,.018,.025,fc(0x4a7a3a),i,.2,0);
      m.tube([x+.05,.92,d/2-.17],[x+.05,1.02,d/2-.17],.003,3,FM.white); m.box(x+.05,1.0,d/2-.17,.035,.035,.002,FM.paper,0,3); } }
  else if(e===1){ for(let i=0;i<2;i++) SHP.fish(m,x0+wi*(.3+i*.4),.92,d/4-.02,.32,i); }
  { const gx=x0+wi/2,gw=wi/2-.012,zf=d/2-.025,zt=d/2-.3,zb=-d/2+.16,yb=.93,yt=1.24,Ch=FM.chrome;
    m.q([gx-gw,yb,zf],[gx+gw,yb,zf],[gx+gw,yt,zt],[gx-gw,yt,zt],FM.clear); m.box(gx,yt,(zt+zb)/2,gw,.005,(zt-zb)/2,FM.clear,0,63);
    for(const s of [-1,1]){ const x=gx+s*gw; m.q([x,yb,zf],[x,yt,zt],[x,yt,zb],[x,yb,zb],FM.clear); m.tube([x,yb,zf],[x,yt,zt],.007,4,Ch); m.tube([x,yt,zt],[x,yt,zb],.007,4,Ch); }
    m.tube([gx-gw,yt,zt],[gx+gw,yt,zt],.007,4,Ch); m.box(gx,yb-.01,zf,gw,.012,.01,Ch,0,63); }
  if(sc){ const sx=w/2-sc/2; m.box(sx,.87,0,sc/2-.01,.02,d/2-.02,FM.steel,0,63); m.box(sx,.89,-.04,.11,.09,.13,FM.white,0,63); m.cyl(sx,.98,.02,.12,.12,.015,12,FM.steel); m.box(sx,.98,-.16,.025,.12,.025,FM.white,0,63);
    SHP.drum(m,sx,1.17,-.16,.085,.05,'z',FM.white); SHP.disc(m,sx,1.17,-.134,.072,14,fc(0xf2ead8),'z',1); m.tube([sx,1.17,-.132],[sx+.04,1.22,-.132],.004,3,fc(0xc2452a)); } }};
// a live lobster on the floor of a tank at x,y,z facing yaw (dark blue, its claws banded) and a brown crab
SHP.lobster=(m,x,y,z,yaw,s=1)=>{ const P=(a,b,h=0)=>[x+a*cos(yaw)+b*sin(yaw),y+h,z-a*sin(yaw)+b*cos(yaw)],Sh=fc(0x1e2c48,'GLOSS',{a:.45}),Bd=fc(0xe0b13a),An=fc(0xb8502a);
  for(let i=0;i<6;i++){ const [px,py,pz]=P(0,(.07-i*.032)*s,.028*s),rd=(i<2?.03:.026-.003*(i-2))*s; m.blob(px,py,pz,rd,rd*.75,rd,Sh,i,.05,1); }
  { const [px,py,pz]=P(0,-.13*s,.018*s); m.blob(px,py,pz,.035*s,.01*s,.03*s,Sh,7,.1,0); }
  for(const e of [-1,1]){ const a=P(e*.025*s,.08*s,.025*s),b=P(e*.06*s,.13*s,.03*s),k=P(e*.075*s,.18*s,.03*s); m.tube(a,b,.009*s,4,Sh); m.tube(b,k,.012*s,4,Sh); m.blob(k[0],k[1],k[2],.024*s,.016*s,.024*s,Sh,e+3,.05,1);
    const q=P(e*.075*s,.16*s,.045*s); m.blob(q[0],q[1],q[2],.012*s,.008*s,.012*s,Bd,e+5,0,0); m.tube(P(e*.012*s,.1*s,.035*s),P(e*.1*s,.36*s,.09*s),.003*s,3,An);
    for(let l=0;l<3;l++) m.tube(P(e*.02*s,(.04-l*.025)*s,.02*s),P(e*.07*s,(.03-l*.03)*s,.002),.004*s,3,Sh); } };
SHP.crab=(m,x,y,z,yaw)=>{ const Br=fc(0x8a4a2a,'GLOSS',{a:.3}),Lg=fc(0x6a3420),P=(a,b,h=0)=>[x+a*cos(yaw)+b*sin(yaw),y+h,z-a*sin(yaw)+b*cos(yaw)];
  m.blob(x,y+.022,z,.065,.022,.05,Br,1,.08,1); for(const e of [-1,1]){ for(let l=0;l<4;l++) m.tube(P(e*.045,(-.025+l*.016),.018),P(e*.1,(-.035+l*.02),.002),.005,3,Lg); const k=P(e*.05,.075,.02); m.tube(P(e*.03,.04,.02),k,.008,3,Lg); m.blob(k[0],k[1],k[2],.018,.012,.016,fc(0x2a2420),e+4,0,0); } };
// the lobster tank: a glass tank of sea water on a steel stand, lobsters and a crab on the gravel, the air stone bubbling, a light in the hood
FURN.shp_lobtank={w:1.2,d:.5,h:1.48,front:.45,col:[[0,0,.6,.25,1.48]],light:()=>[[0,.05,1.2,.24,'cool',1.3]],build(m,o,it,c){ const w=1.2,hw=w/2,hd=.25,r=rg(c),y0=.8,y1=1.36,yw=1.29,ix=hw-.02,iz=hd-.02,Fr=fc(0x1a1c1e,'GLOSS',{a:.3}),
    Bk={c:[.3,.6,.64],m:MAT.GLOW,p:6},Sd=fc(0x2e6a72,'GLOSS',{a:.4});
  // the stand: a steel cabinet with a door, a hand net hung on its side
  m.box(0,0,0,hw,y0-.04,hd,fc(0x3a4048)); m.box(0,y0-.04,0,hw+.01,.04,hd+.01,FM.steel,0,63); m.box(0,.08,hd+.001,hw-.05,y0-.2,.002,fc(0x4a5260),0,1); m.box(hw-.12,.42,hd+.004,.012,.06,.004,FM.chrome,0,63);
  m.tube([hw+.012,.25,.05],[hw+.012,.7,.05],.008,4,FM.steel); m.cyl(hw+.012,.18,.05,.06,.06,.012,10,fc(0x4f5d4c),false);
  // inside: a lit back, sea-green ends, gravel, rocks, the hood's lamp
  m.box(0,y0,-iz,ix,y1-y0,.004,Bk,0,1); for(const s of [-1,1]) m.box(s*ix,y0,0,.004,y1-y0,iz,Sd,0,s<0?4:8); m.box(0,y0,0,ix,.04,iz,fc(0xb8a888,'FLOOR',{p:8}),0,16);
  for(let i=0;i<3;i++) m.blob(-ix+.15+i*.42,y0+.06,-iz+.06+r()*.05,.07+r()*.03,.05,.05,fc(0x5a5a58),i,.25,1);
  m.box(0,y1,0,hw+.01,.12,hd+.01,Fr,0,1|2|4|8|16); m.box(0,y1,0,ix,.002,iz,{c:[.9,.97,1],m:MAT.GLOW,p:12},0,32);
  // the lobsters, a crab, the bubbles
  const L=[[-.38,.02,.4],[-.08,-.07,-.5],[.24,.05,2.6],[.4,-.08,1.7]]; for(const [x,z,a] of L) SHP.lobster(m,x,y0+.04,z,a+(r()-.5)*.4,.95+r()*.15); SHP.crab(m,.05,y0+.04,.1,r()*TAU);
  m.cyl(ix-.08,y0+.04,-iz+.06,.025,.025,.03,8,fc(0x8a8a88)); for(let i=0;i<9;i++){ const t=i/9; m.blob(ix-.08+sin(i*2.1)*.015,y0+.1+t*(yw-y0-.12),-iz+.06+cos(i*1.7)*.012,.008+.006*t,.008+.006*t,.008+.006*t,fc(0xdff2f4,'GLOSS',{a:.9}),i,0,0); }
  // the water line, the glass and its black edges
  m.box(0,yw,0,ix,.002,iz,FM.clear,0,16); m.box(0,yw-.004,hd-.001,ix,.007,.001,fc(0xa8d8dc,'GLOSS',{a:.8}),0,1);
  m.box(0,y0,hd-.003,hw-.012,y1-y0,.003,FM.clear,0,3); for(const s of [-1,1]) m.box(s*(hw-.003),y0,0,.003,y1-y0,hd-.012,FM.clear,0,12);
  for(const s of [-1,1]){ m.box(s*(hw-.008),y0,hd-.008,.01,y1-y0,.01,Fr,0,63); m.box(s*(hw-.008),y0,-hd+.008,.01,y1-y0,.01,Fr,0,63); } m.box(0,y0,hd-.008,hw,.02,.01,Fr,0,63);
  m.box(-hw+.2,y1+.02,hd+.012,.14,.07,.003,FM.white,0,1); m.box(-hw+.2,y1+.045,hd+.016,.11,.012,.001,fc(0x2f5a8a),0,1); } };
// the filleting bench: steel, a chopping board with a fish half done, a knife, a sink with a tap, a bucket underneath
FURN.shp_fillet={w:1.4,d:.65,h:1.1,front:.7,build(m,o,it,c){ const w=o.w||1.4,d=.65,S=FM.steel;
  m.box(0,.86,0,w/2,.04,d/2,S,0,63); legs4(m,w/2-.03,d/2-.03,.86,.025,S); m.box(0,.18,0,w/2-.04,.02,d/2-.04,S,0,63); m.box(0,.9,-d/2+.02,w/2,.18,.02,S,0,63);
  m.box(-w/2+.3,.9,0,.26,.015,.2,FM.white,0,63); SHP.fish(m,-w/2+.25,.915,.0,.34,1); m.box(-w/2+.42,.915,-.05,.03,.012,.12,fc(0xf0ebe0),.2,63);
  m.box(-w/2+.5,.915,.13,.09,.004,.012,S,0,63); m.box(-w/2+.66,.915,.13,.06,.016,.014,FM.black,0,63);
  m.box(w/2-.3,.8,0,.22,.1,.2,fc(0x8a9094),0,16); m.tube([w/2-.3,.92,-d/2+.06],[w/2-.3,1.12,-d/2+.06],.015,5,FM.chrome); m.tube([w/2-.3,1.12,-d/2+.06],[w/2-.3,1.08,-d/2+.2],.012,5,FM.chrome);
  m.cyl(.1,.2,0,.14,.12,.26,10,fc(0xc8ccd0)); m.cyl(.1,.46,0,.14,.14,.01,10,fc(0x6a3a2a)); }};
// a stack of fish boxes on the cold room floor, the top one full of ice and fish
FURN.shp_fishbox={w:.62,d:.42,h:.5,col:o=>[[0,0,.31,.21,(o.n||2)*.22]],build(m,o,it,c){ const n=o.n||2,P=fc(0xf2f2ee); for(let i=0;i<n;i++){ m.box(0,i*.22,0,.31,.21,.21,P); m.box(0,i*.22+.2,0,.315,.012,.215,fc(0xd8dcdc),0,63); }
  const y=n*.22; m.box(0,y-.04,0,.28,.03,.18,FM.ice||fc(0xe8f0f2),0,16); for(let i=0;i<3;i++) SHP.fish(m,-.18+i*.18,y-.02,0,.3,(i+n)%5); }};
// a steel rail on the wall with big fish hanging from hooks: a tuna, a cod, a monkfish (fit it to a wall)
FURN.shp_hookrail={w:1.2,d:.36,h:2.0,col:o=>[[0,0,(o.w||1.2)/2,.18,2.0]],build(m,o,it,c){ const w=o.w||1.2,S=FM.steel;
  for(const s of [-1,1]) m.box(s*(w/2-.05),1.75,-.12,.02,.2,.06,S,0,63); m.tube([-w/2+.05,1.9,0],[w/2-.05,1.9,0],.018,5,S);
  // each hung by the tail: the fin spread at the top, the body thickening down to the head, an eye and a gaping mouth at the bottom
  [[0x3a4a5a,.62,.1],[0x8a8a70,.5,.08],[0x6a4a36,.4,.12]].forEach(([col,L,R0],i)=>{ const x=-w/2+w*(i+.5)/3,top=1.84,C=fc(col,'GLOSS',{a:.4}),y0=top-.08-L; m.tube([x,1.9,0],[x,top,0],.005,3,S);
    m.tri([x,top-.06,0],[x-.13,top+.04,0],[x-.02,top-.02,0],C); m.tri([x,top-.06,0],[x-.02,top-.02,0],[x-.13,top+.04,0],C); m.tri([x,top-.06,0],[x+.02,top-.02,0],[x+.13,top+.04,0],C); m.tri([x,top-.06,0],[x+.13,top+.04,0],[x+.02,top-.02,0],C);
    m.cyl(x,y0+L*.35,0,R0,.02,L*.65-.06,8,C); m.blob(x,y0+L*.3,0,R0*1.05,L*.3,R0*.85,C,i+2,.03,1); m.blob(x,y0+.02,0,R0*.95,R0*.9,R0*.8,fc(mulc(col,1.15)),i,.03,1);
    for(const s of [-1,1]){ m.blob(x+s*R0*.55,y0+R0*.55,R0*.45,.014,.014,.014,FM.black,1,0,0); m.tri([x+s*R0,y0+L*.3,0],[x+s*(R0+.08),y0+L*.18,0],[x+s*R0,y0+L*.42,0],C); m.tri([x+s*R0,y0+L*.3,0],[x+s*R0,y0+L*.42,0],[x+s*(R0+.08),y0+L*.18,0],C); }
    m.blob(x,y0-.04,R0*.2,R0*.5,.03,R0*.4,fc(0x5a3a3a),i,0,0); }); }};
// an iced display out in the floor: a steel tray of crushed ice on a timber stand, whole fish, crabs and mussels on it, paper flags
FURN.shp_icetable={w:1.6,d:.9,h:1.0,front:.45,build(m,o,it,c){ const w=o.w||1.6,d=o.d||.9,r=rg(c),Wd=fc(0x5a4a3a,'PLANK'),ice=FM.ice||fc(0xe8f0f2),n=max(2,floor(w/.3));
  legs4(m,w/2-.06,d/2-.06,.78,.05,Wd); m.box(0,.2,0,w/2-.08,.02,d/2-.08,Wd,0,63); m.box(0,.78,0,w/2,.06,d/2,FM.steel,0,63);
  // (o.empty: after hours the tray is scrubbed bare, a damp cloth folded on it and the paper flags stood in a jar)
  if(o.empty){ m.box(0,.84,0,w/2-.04,.004,d/2-.04,fc(0x9aa4a8,'GLOSS',{a:.6}),0,63); m.box(w/4,.844,-d/6,.14,.012,.1,fc(0xf2efe6),.2,63); m.box(w/4,.856,-d/6,.12,.008,.09,fc(0xe4e0d4),.25,63);
    m.cyl(-w/3,.844,d/6,.04,.04,.1,8,fc(0xd8e4e8,'GLOSS',{a:.5})); for(let i=0;i<4;i++){ const fx=-w/3+(i-1.5)*.03,fz=d/6+(i%2?.02:-.02); m.tube([-w/3+(i-1.5)*.008,.86,d/6],[fx,1.0,fz],.002,3,FM.white); m.box(fx+.02,.985,fz,.02,.012,.001,FM.paper,0,63); }
    return; }
  m.box(0,.84,0,w/2-.04,.05,d/2-.04,ice,0,31);
  for(let i=0;i<10;i++) m.blob(-w/2+.1+r()*(w-.2),.89,(r()-.5)*(d-.2),.05,.02,.05,ice,i,.3,0);
  for(let i=0;i<n;i++){ const x=-w/2+(i+.5)*w/n; for(const s of [-1,1]){ const k=(i*2+(s>0?1:0)+floor(r()*3))%6;
      if(k<4) SHP.fish(m,x,.89,s*d/4,.28+r()*.08,k); else if(k===4){ m.blob(x,.94,s*d/4,.08,.05,.07,fc(0xc8502a),i,.08,1); for(const e of [-1,1]) m.tube([x+e*.06,.93,s*d/4],[x+e*.13,.9,s*d/4+.04],.008,3,fc(0xc8502a)); }
      else for(let q=0;q<7;q++) m.blob(x+(r()-.5)*.14,.91,s*d/4+(r()-.5)*.14,.03,.016,.018,fc(0x1f2430,'GLOSS',{a:.5}),q,.1,0); }
    m.blob(x+.09,.91,0,.03,.03,.03,fc(0xe8c83a),i,.05,0); }
  for(const e of [-1,1]){ m.tube([e*(w/2-.15),.89,0],[e*(w/2-.15),1.02,0],.003,3,FM.white); m.box(e*(w/2-.15),.99,0,.04,.035,.002,FM.paper,0,3); } }};
// a puddle on the wet floor (nothing to bump into)
FURN.shp_puddle={w:.9,d:.6,h:.004,col:false,build(m,o,it,c){ const w=o.w||.9,d=o.d||.6,G=fc(0x8a969a,'GLOSS',{a:.5}); m.blob(0,.004,0,w/2,.002,d/2,G,3,.25,0); m.blob(w*.3,.004,d*.2,w*.18,.002,d*.2,G,5,.2,0); }};
// a yellow wet-floor sign, its little man slipping for ever
FURN.shp_wetsign={w:.32,d:.34,h:.62,col:()=>[[0,0,.15,.15,.6]],build(m,o,it,c){ const Y=fc(0xe8c02a),B=FM.black;
  for(const s of [-1,1]){ const a=[-.15,0,s*.16],b=[.15,0,s*.16],t1=[.15,.62,s*.02],t2=[-.15,.62,s*.02]; m.q(s>0?a:b,s>0?b:a,s>0?t1:t2,s>0?t2:t1,Y); m.q(s>0?b:a,s>0?a:b,s>0?t2:t1,s>0?t1:t2,Y);
    const z=s*.105,dz=s*.004; m.blob(.0,.42,z+dz,.025,.025,.004,B,1,0,0); m.tube([-.01,.39,z+dz],[.03,.29,z+dz],.012,3,B); m.tube([.03,.29,z+dz],[.08,.22,z+dz],.01,3,B); m.tube([.03,.29,z+dz],[-.05,.25,z+dz],.01,3,B); m.tube([-.01,.37,z+dz],[-.07,.43,z+dz],.009,3,B); m.box(0,.12,z+dz,.1,.012,.003,B,0,63); } }};
// the windows: fish on ice with lemons (Gull & Daughter), pyramids of tins (Tin Fish Co.)
SHP.SHOW.fish=(m,w,d,y,r)=>{ m.box(0,y,0,w/2-.05,.04,d/2-.06,FM.ice||fc(0xe8f0f2),0,31); const n=max(2,floor(w/.3)); for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n; SHP.fish(m,x,y+.04,0,.28+r()*.08,i%5); m.blob(x+.1,y+.06,-.15,.03,.03,.03,fc(0xe8c83a),i,.05,0); } };
SHP.TINC=[0xc2452a,0x2f5a8a,0xe0b13a,0x3f6a4a,0xe8e0cc];
SHP.SHOW.tins=(m,w,d,y,r)=>{ const n=max(1,floor(w/.55)); for(let p=0;p<n;p++){ const cx=-w/2+w*(p+.5)/n,col=SHP.TINC[(p+floor(r()*5))%5]; for(let row=0;row<3;row++) for(let i=0;i<3-row;i++){ const x=cx+(i-(2-row)/2)*.13,yy=y+row*.06;
  m.box(x,yy,0,.06,.055,.1,fc(col,'GLOSS',{a:.5}),0,63); m.box(x,yy+.015,-.101,.045,.025,.001,FM.paper,0,2); } } };

Object.assign(PEDLOOK,{
  // a white coat, a navy apron, wellies
  shp_monger:()=>makeLook({hair:pick([0x2a2420,0x4a3a2a,0xa0522d,0x8d8d8a,0x1a1614],R),top:0xf2efe6,bot:pick([0x2e3440,0x3a3b3f],R),shoe:0x1e2a26,acc:pick([0x2f4a6a,0x23304a,0x3a5a7a],R),wear:['trouser','sleeve','waist',pick(['cap','hairS','bun','hairL'],R)]}),
  // (the fishmonger herself, a widow by her own account, and at Gull & Daughter the daughter, younger: long hair, since a bun reads as short hair face-on)
  shp_mongerw:()=>makeLook({hair:pick([0x2a2420,0x4a3a2a,0xa0522d,0x8d8d8a,0xb8b2a8],R),top:0xf2efe6,bot:pick([0x2e3440,0x3a3b3f],R),shoe:0x1e2a26,acc:pick([0x2f4a6a,0x23304a,0x3a5a7a],R),wear:['trouser','sleeve','waist','hairL']}),
  shp_mongerd:()=>makeLook({hair:pick([0x2a2420,0x4a3a2a,0xa0522d,0x1a1614,0xc9a35a],R),top:0xf2efe6,bot:pick([0x2e3440,0x3a3b3f],R),shoe:0x1e2a26,acc:pick([0x2f4a6a,0x23304a,0x3a5a7a],R),wear:['trouser','sleeve','waist','hairL']}),
});
Object.assign(SHP,{FISHSAY:{
  monger:['Caught this morning. The fish, I mean. I was caught years ago.','Ask me anything about fish. Except where they go at night. Nobody knows that.',
    'That’s a gurnard. Ugly as sin, sweet as anything. Like my late husband.','Mind the floor. It’s always wet. It’s a fish shop. The fish were wetter.',
    'If a fish looks back at you, it’s fresh. If it winks, it’s been here too long.','We gut, scale, fillet and bone, free. The gossip costs extra.',
    'The gulls know when we open. They queue better than the customers.','Everything on the ice came in on the morning boats. Everything off the ice went out on the evening ones.'],
  tinMonger:['Tins keep for years. So do I, with salt.','A fish in a tin is a fish that’s stopped worrying.'],
  mongerEarly:['We open at eight. The ice is still being argued with.','Not yet. The fish are only just in, and they’re in a mood.'],
  mongerLate:['Shut. Everything’s gone on ice or gone to the gulls.','Closed. We’re hosing down. Stand still and you’ll get hosed down too.'],
  daughter:['Head off, tail off, spine out. Then the fish is a fillet and I’m a poet.','Mum says I’m the “& Daughter”. I say she’s the “Gull”. We’ve stopped discussing it.',
    'Sharpest knife on the island. I sharpen it every morning and nobody thanks me.','I can bone a herring in eight seconds. It’s not a party trick. I’ve tried.','The trick is a sharp knife and not thinking about its little face.'],
  filleter:['They want sardines in tins. I want sardines in peace. Neither of us is getting it.','Three hundred pilchards before lunch. I know some of them by sight now. Not to speak to.',
    'Salt, oil, lid, next. If I hum while I do it, it’s practically a song.','The tins come in empty and go out full. I’m the bit in the middle. Nobody writes about the bit in the middle.',
    'Head to tail, tail to head, like a very crowded bed. That’s the trick with sardines. That’s the only trick.'],
  display:['Crabs on the ice, claws folded like accountants who have been given bad news.','Paper flags on toothpicks: “CRAB”, “MUSSELS”, “WHATEVER THAT IS (ASK)”.','You touch the ice. It is colder than it looks, which is saying something, because it looks very cold.'],
  cust:['I want something that tastes of fish but doesn’t look at me.','Is the crab fresh? It just waved at me. I’ll take that as a yes.','I came in for cod. I’m leaving with an octopus. I don’t know how that happened.',
    'My cat sent me. He has very specific requirements.','Every Friday I buy fish. Every Friday I forget how to cook it.','The smell gets in your coat. My coat has never been happier.'],
  fish:['Mackerel striped like deckchairs, a bass with a disapproving eye and a red gurnard with fins like a fan, all on ice.','Crabs, cockles, a heap of mussels and a monkfish so ugly it has its own card: “UGLY BUT HONEST”.',
    'A whole salmon, silver as a new coin, lying on the ice as if it were sunbathing.','Little paper flags on toothpicks: “BASS”, “BREAM”, “ASK”.'],
  scales:['You weigh a mackerel. Half a kilo. The needle wobbles, unconvinced.','You press the pan with one finger. “Seventy grams,” says the needle. Light-fingered.','A brass seal on the scales says they were checked in 1979. The fish have never complained.'],
  sign:['A yellow sign: “CAUTION: WET FLOOR”. Underneath, in marker: “IT IS ALWAYS WET. IT IS A FISH SHOP.”','The little man on the sign is slipping over, for ever, with great dignity.'],
  tank:['Lobsters in a tank, bands on their claws, watching you with the calm of creatures who know the price list.','A crab climbs on another crab to get a better look at you. Then they both think better of it.'],
  board:['The chalkboard: “TODAY: MACKEREL, BASS, CRAB, COCKLES, SOMETHING WITH TEETH (ASK).”','In smaller chalk: “WE DO NOT SELL TO GULLS.” Underneath, in another hand: “WE KNOW WHO YOU ARE.”'],
  tins:['Tins of sardines, pilchards, mackerel and anchovies, stacked like brickwork. One label just says “FISH (MIXED)”.','A tin with a smiling sardine on the label. Nothing inside the tin is smiling.','“TIN FISH CO. EST. 1921. FISH IN TINS SINCE BEFORE TINS WERE FASHIONABLE.”'],
  cold:['The cold room: boxes of fish on ice, a tuna hanging from a hook, your breath going up like a ghost.','It is very cold and very quiet in here. A monkfish on a hook stares at you as if you owe it money.','You stay in the cold until you can’t feel your nose. The fish can’t either. You have that in common.'],
  bench:['A board, a knife and a bucket of heads. The filleting bench has seen things.','Fish scales on everything, glittering like sequins after a very wet party.'],
  shut:['The counter is scrubbed bare and the floor is still wet from the hose. The whole shop drips quietly, like a cave.','Shut. The fish have gone to bed on ice. The smell has stayed up.'],
  fishEarly:['The ice is down and the first two mackerel are lying on it. The rest of the catch is still coming up from the boats in boxes.','Fresh crushed ice, still squeaking, and two fish laid out on it like a promise.'],
  fishLate:['Two mackerel left on the ice, side by side, like the last guests at a party.','The ice is going to slush at the edges. The two fish nobody chose lie in it with great dignity.'],
  bare:['Bare steel, scrubbed till it squeaks. The ice went down the drain at closing and the fish went into the cold room.','An empty counter behind its glass guard. One fish scale glitters on the steel like a dropped sequin.'],
  scalesOff:['The scales stand empty, the needle at nought, waiting for the morning’s first mackerel.','You press the empty pan. The needle swings, thinks about it, and goes back to nought.'],
  displayOff:['The display table is scrubbed bare, a damp cloth folded on the steel. The crabs spend the night in the cold room.','The paper flags stand in a jar on the empty table: “CRAB”, “MUSSELS”, “ASK”. Tomorrow they will be true again.'],
}});
SHP.fishMenu=c=>{ const tin=/TIN/i.test(c.name||''),F=SHP.FISHSAY; return VL.menu(c.name||'Fishmonger',SHP.cyc(c,tin?[...F.monger,...F.tinMonger]:F.monger),[
  VL.food('Smoked mackerel, in paper',5,15,'Still warm from the smoker. You eat it standing up, like a gull.'),VL.food('Pot of whelks',3,8,'Chewy, vinegary and character-building.'),
  ...SHP.goods(SHP.GOT.fish,[['Whole mackerel',3,'Caught this morning. Still looks surprised'],['Dressed crab',9,'Dressed for dinner, not by choice'],['A pound of prawns',8,'Pink, plentiful, faintly embarrassed'],['Monkfish tail',14,'Ugly, delicious, unapologetic'],
    ...(tin?[['Tin of sardines',2,'Packed in oil, packed in tight, like the morning ferry'],['Tin with no label',1,'Fish, probably. A gamble, certainly']]:[['Sea bass, line-caught',11,'Caught by somebody very patient']])])]); };

VEN.fishmonger={name:'Fishmonger',door:'the fishmonger’s',ex:.82,hours:VL.open(8,16),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,8,16),E=SHP.ends(c),S=SHP.FISHSAY,{W,D}=c,lit=T.lit,far=E.sd,ss=['left','right'],nb=s=>!c.ext[s],tin=/TIN/i.test(c.name||'');
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.26,2.4,3.4),front:{name:'fishmonger',floor:SHP.sp(c,[{c:0x8a4636,m:'FLOOR',p:4,a:.42},{c:0x45525c,m:'FLOOR',p:4,a:.42},{c:0x7a3e32,m:'FLOOR',p:3,a:.42}],1),wall:SHP.sp(c,['teal','sky','green','mint','teal'],2),ceil:0xe2e8e6,light:{kind:'tube',col:'cool',k:1.3*lit,n:SHP.lgrid(W,D*.7,3.0)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'cold room',floor:'wet',wall:'white',light:{kind:'tube',col:'cold',k:T.day?1.3:.1}}}),F=P.front,R=c.R(F);
  // the iced counter across the back with the scales at one end; low shelves of jars (or tins) and the chalkboard behind
  const counter=SHP.across(c,F,E.sd,{kind:'shp_icecounter',max:W>=7?4.6:W>=5.2?3.8:3.2,min:1.4,back:1.15,d:.9,scales:true,empty:T.open?0:T.night?2:1}),cz=counter?counter.z+.45:R.z0+.2;
  c.along('shelf',F,'back',{gap:.05,max:3},{w:1.2,h:1.05,d:.4,n:2,goods:tin?'cans':'jars',col:FM.white});
  const board=SHP.hangAny(c,'board',F,[[ 'back',.5],['back',.3],['back',.7]],1.35,{kind:'black',w:1.3,h:.75});
  // windows; down the solid walls: tins to the ceiling (Tin Fish Co.) or the lobster tank and a case of smoked fish; the filleting bench by the counter
  const wins=SHP.windows(c,F,tin?'tins':'fish',2,{cloth:0x2f5a8a,col:0x2f4a6a}),z0=cz+.7,zf=R.z1-.9,side=ss.filter(nb),walls=[];
  const at=fs=>side.flatMap(s=>fs.map(f=>SHP.sf(s,f)));
  let bench=SHP.wallAny(c,'shp_fillet',F,at([.72,.64,.56]));
  const tank=tin?null:SHP.wallAny(c,'shp_lobtank',F,at([.42,.32,.52]));
  const smoked=SHP.wallAny(c,'display',F,at([.3,.45,.2,.55]),{goods:'fish',col:FM.white,w:1.2,empty:!T.open,off:!T.open});   // (cleared into the cold room for the night, like the counter)
  for(const s of ss) walls.push(...SHP.alongZ(c,'shelf',F,s,z0,zf,{gap:.1,max:tin?4:2},nb(s)?{w:1.1,h:1.8,d:.4,goods:'cans',col:tin?FM.white:FM.steel}:{w:1.1,h:.95,d:.4,n:2,goods:'cans',col:FM.white}));
  // a wide shop: an iced display out in the floor between the door and the counter (two in a very wide one)
  const ices=[]; if(W>=6.0){ const k=W>=8.6?2:1; for(let i=0;i<k;i++){ const it=VL.mid(c,'shp_icetable',F,0,{w:min(1.8,W*.22),dx:k>1?(i-.5)*W*.38:0,dz:.5,empty:!T.open}); if(it) ices.push(it); } }
  // the floor in front of the counter is wet, and says so
  let sign=null; if(counter){ for(const [dx,dz] of [[.25,1.0],[-.25,1.0],[.25,1.2],[-.25,1.2],[.6,1.1],[-.6,1.1]]){ const [x,z]=c.at(counter,(counter.o.w/2)*Math.sign(dx)-dx,.45+dz); sign=c.tryPut('shp_wetsign',x,z,counter.yaw+c.rr(-.4,.4),{opt:true}); if(sign) break; }
    for(let i=0;i<3;i++){ const [x,z]=c.at(counter,c.rr(-counter.o.w/2+.3,counter.o.w/2-.3),.45+c.rr(.4,1.3)); if(c.roomAt(x,z)) c.put('shp_puddle',x,z,c.rr(-PI,PI),{w:c.rr(.5,1.0),d:c.rr(.35,.6)}); } }
  // things to press E at
  // (what is on the counter goes with the hour: the catch while open, two fish on fresh ice or slush either side of it, bare steel after dark)
  if(counter){ SHP.lookAt(c,counter,T.night?'Look at the counter':'Look at the fish',T.open?S.fish:T.night?S.bare:T.early?S.fishEarly:S.fishLate,{d:.45});
    if(counter.o.w>=1.5) VL.look(c,...c.at(counter,counter.o.w/2-.21,.45+.45),T.night?'Look at the scales':'Weigh a fish',T.night?S.scalesOff:S.scales,{it:counter,r:1.1,sfx:'click'}); }
  if(sign) SHP.lookAt(c,sign,'Read the sign',S.sign,{d:.3});
  if(tank) SHP.lookAt(c,tank,'Look at the lobsters',S.tank,{d:.4});
  if(ices[0]) SHP.lookAt(c,ices[0],T.open?'Look at the crabs':'Look at the display table',T.open?S.display:S.displayOff,{d:.4});
  if(board) SHP.lookAt(c,board,'Read the chalkboard',S.board,{d:1.25});
  if(tin&&walls[0]) SHP.lookAt(c,walls[0],'Look at the tins',S.tins,{d:.45});
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people: the fishmonger behind the ice, the daughter at the bench, a queue
  const menu=SHP.fishMenu(c),mg={role:'Fishmonger',dress:'shp_mongerw'},fl={role:tin?'Filleter':'Daughter',dress:tin?'shp_monger':'shp_mongerd',lines:tin?S.filleter:S.daughter};
  // the cold room: big fish on hooks, boxes of fish on ice, steel shelves; the bench goes here if the shop had no wall for it
  let cold=null; if(P.back!==null){ const B=P.back; if(!bench) bench=VL.wall(c,'shp_fillet',B,['back','left','right'],{},[.5,.3,.7]);
    const hook=VL.wall(c,'shp_hookrail',B,['back','left','right'],{},[.3,.7,.5]),fbox=[]; for(const s of ['left','right','back']) fbox.push(...c.along('shp_fishbox',B,s,{gap:.15,max:2},i=>({n:2+((i+ihash(c.seed,9))%2)})));
    const sh=VL.wall(c,'shelf',B,['left','right','back'],{w:1.2,h:1.8,d:.45,goods:'fish',col:FM.steel},[.5,.3,.7]); cold=hook||sh||fbox[0]||null;
    if(cold){ SHP.lookAt(c,cold,'Feel the cold',S.cold,{d:.5}); const r=c.R(B); let next=0; c.animate(t=>{ if(t<next) return; next=t+.8; const [X,Y,Z]=c.wp(c.rr(r.x0+.4,r.x1-.4),c.rr(r.z0+.4,r.z1-.4),.15); fx.puff(X,Y,Z,.35,.95,.12,3.0,.06,0,0); }); } }
  if(bench&&!(T.open)) SHP.lookAt(c,bench,'Look at the filleting bench',S.bench,{d:.4});
  if(T.open){ const k=VL.behind(c,counter,{...mg,menu,verb:'Talk to',dx:counter?-.3:0}); if(!k&&counter) VL.on(c,counter,'Buy some fish',{menu,d:.55});
    if(bench) SHP.atWork(c,bench,fl,.42); SHP.browse(c,F,[counter,counter,smoked,tank,...ices,...walls],VL.count(c,3),{lines:S.cust}); }
  else if(T.early) VL.behind(c,counter,{...mg,pose:'work',lines:S.mongerEarly});
  else if(T.late){ VL.behind(c,counter,{...mg,pose:'work',lines:S.mongerLate}); if(bench) SHP.atWork(c,bench,{...fl,lines:S.mongerLate.slice().reverse()},.42); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the record shop (Magma Records): browser bins, racks of records, the listening booth, the turntable on the counter
SHP.RECC=[0x1a1a1c,0xe8e0cc,0xc2452a,0x2f5a8a,0xe0b13a,0x3f6a4a,0x6a3a6a,0xd9792e,0x8ab0c0,0xf2efe6];
// a record sleeve standing on y at x,z, facing +z (f 1) or -z (f -1): a colour and a design (a sun, stripes, a volcano, two halves)
SHP.cover=(m,x,y,z,r,f=1,s=.15)=>{ const C=SHP.RECC,a=fc(C[floor(r()*C.length)]),b=fc(C[floor(r()*C.length)]),k=floor(r()*4),zz=z+f*.0045,F=f>0?1:2;
  m.box(x,y,z,s,s*2,.004,a,0,63);
  if(k===0) SHP.disc(m,x,y+s,zz,s*.55,12,b,'z',f);
  else if(k===1){ for(let i=0;i<3;i++) m.box(x,y+s*(.45+i*.5),zz,s*.9,s*.12,.001,b,0,F); }
  else if(k===2){ const p=[x-s*.8,y+s*.2,zz],q=[x+s*.8,y+s*.2,zz],t=[x,y+s*1.5,zz]; if(f>0) m.tri(p,q,t,b); else m.tri(q,p,t,b); m.box(x,y+s*1.42,zz+f*.001,s*.12,s*.12,.001,fc(0xe8742a),0,F); }
  else m.box(x-s/2,y,zz,s/2,s*2,.001,b,0,F); };
// a browser bin: two rows of records standing in the trough with letter cards, more records on the shelf underneath (two-sided)
FURN.shp_recbin={w:1.2,d:.8,h:.95,front:.5,build(m,o,it,c){ const w=o.w||1.2,d=.8,r=rg(c),Wd=fc(o.col||[0x2a2420,0x5a3a26,0x3a3a3e][floor(r()*3)],'PLANK'),n=max(1,floor((w-.1)/.34));
  for(const s of [-1,1]) m.box(s*(w/2-.03),0,0,.03,.88,d/2,Wd); m.box(0,.05,0,w/2-.06,.02,d/2-.02,Wd,0,63); m.box(0,.52,0,w/2-.06,.03,d/2,Wd,0,63);
  for(const s of [-1,1]){ m.box(0,.55,s*(d/2-.015),w/2-.06,.14,.015,Wd,0,63); stock(m,-w/2+.08,w/2-.08,.07,s>0?.0:-d/2+.04,s>0?d/2-.04:0,.3,'records',c); }
  for(let i=0;i<n;i++){ const x=-w/2+.06+(i+.5)*(w-.12)/n; for(const f of [1,-1]){ const z0=f*.04;
      for(let q=0;q<9;q++) m.box(x,.55,z0+f*q*.035,.15,.29,.006,fc(SHP.RECC[floor(r()*10)]),0,63); SHP.cover(m,x,.55,z0+f*.32,r,f); m.box(x-.09,.55,z0+f*.02,.06,.36,.002,FM.paper,0,63); } } }};
// a plastic crate of records on the floor (o.n stacked)
FURN.shp_reccrate={w:.42,d:.36,h:.6,col:o=>[[0,0,.21,.18,(o.n||1)*.3]],build(m,o,it,c){ const n=o.n||1,r=rg(c),P=fc(o.col||[0xc2452a,0x2f5a8a,0xe0b13a,0x3a3a3e][floor(r()*4)]);
  for(let i=0;i<n;i++){ const y=i*.3; m.box(0,y,0,.21,.02,.18,P,0,63); for(const [x,z,hx,hz] of [[0,.17,.21,.01],[0,-.17,.21,.01],[.2,0,.01,.18],[-.2,0,.01,.18]]) m.box(x,y,z,hx,.29,hz,P,0,63); stock(m,-.18,.18,y+.02,-.15,.15,.3,'records',c); } }};
// a turntable (stand it on a counter or desk with y): plinth, platter, a record, the arm
FURN.shp_turntable={w:.46,d:.36,h:.14,col:false,build(m,o,it,c){ m.box(0,0,0,.23,.08,.18,fc(0x2a2420,'PLANK')); m.cyl(-.04,.08,0,.15,.15,.015,16,FM.dgrey); m.cyl(-.04,.095,0,.145,.145,.004,16,fc(0x141416,'GLOSS',{a:.4}));
  m.cyl(-.04,.099,0,.045,.045,.001,10,fc(0xc2452a)); m.cyl(.17,.08,-.1,.02,.02,.04,6,FM.chrome); m.tube([.17,.12,-.1],[.06,.115,.07],.005,4,FM.chrome); m.box(.06,.105,.075,.012,.012,.02,FM.black,0,63);
  for(const x of [.12,.18]) m.cyl(x,.08,.14,.012,.012,.015,6,FM.chrome); }};
// the listening booth: padded on three sides, a turntable on a little shelf, headphones on a hook, a seat facing out
FURN.shp_listen={w:1.1,d:1.0,h:2.15,front:.6,seats:[[0,-.08,0,.55]],col:()=>[[0,-.46,.55,.04,2.15],[-.51,0,.04,.5,2.15],[.51,0,.04,.5,2.15]],build(m,o,it,c){ const r=rg(c),Wd=fc(0x3a2418,'PLANK'),Fe=fc(o.col||[0x5a2a3a,0x2a3a4a,0x3a4a3a][floor(r()*3)],'CARPET'),dk=fc(mulc(Fe.c,.7),'CARPET');
  m.box(0,0,-.46,.55,2.15,.04,Wd); m.box(0,.05,-.415,.47,2.0,.005,Fe,0,1); for(const s of [-1,1]){ m.box(s*.51,0,0,.04,2.15,.5,Wd); m.box(s*.465,.05,-.02,.005,2.0,.44,Fe,0,s>0?8:4); }
  for(let i=0;i<3;i++) for(let j=0;j<5;j++) m.box(-.3+i*.3,.3+j*.38,-.409,.02,.02,.002,dk,0,1);
  m.box(0,2.1,0,.55,.05,.5,Wd,0,63); m.box(0,1.88,.5,.42,.2,.012,fc(0x1a1a1c),0,63); SHP.disc(m,-.05,1.95,.513,.035,8,fc(0xe0b13a),'z',1); m.box(-.02,1.95,.513,.008,.09,.002,fc(0xe0b13a),0,1); m.box(.02,2.03,.513,.04,.012,.002,fc(0xe0b13a),0,1);
  m.box(0,0,-.08,.16,.48,.16,Wd); m.box(0,.48,-.08,.19,.07,.19,fc(0x2a2420,'CARPET'),0,63);
  m.box(-.37,.92,-.15,.09,.03,.22,Wd,0,63); m.box(-.37,.95,-.15,.08,.05,.12,fc(0x2a2420)); m.cyl(-.37,1.0,-.15,.07,.07,.008,12,fc(0x141416));
  m.tube([.46,1.45,-.1],[.42,1.45,-.1],.008,4,FM.chrome); for(let i=0;i<4;i++){ const a=i/3*PI,b=(i+1)/3*PI; if(i<3) m.tube([.4,1.32+sin(a)*.1,-.1+cos(a)*.1],[.4,1.32+sin(b)*.1,-.1+cos(b)*.1],.01,4,FM.black); }
  for(const s of [-1,1]) SHP.drum(m,.4,1.3,-.1+s*.1,.045,.03,'z',FM.black); }};
// a pair of headphones resting on a little stand (put it on a counter with y)
FURN.shp_phones={w:.24,d:.16,h:.3,col:false,build(m){ m.box(0,0,0,.05,.02,.05,FM.dark,0,63); m.tube([0,.02,0],[0,.2,0],.008,4,FM.chrome);
  for(let i=0;i<6;i++){ const a=i/6*PI,b=(i+1)/6*PI; m.tube([cos(a)*.09,.2+sin(a)*.09,0],[cos(b)*.09,.2+sin(b)*.09,0],.008,4,FM.black); } for(const e of [-1,1]) SHP.drum(m,e*.09,.19,0,.045,.03,'x',FM.black); }};
// a ledge of record sleeves face out (hang it above a rack)
FURN.shp_covers={w:1.2,d:.06,h:.34,col:false,build(m,o,it,c){ const w=o.w||1.2,r=rg(c),n=max(1,floor(w/.36)); m.box(0,0,.02,w/2,.02,.04,fc(0x2a2420,'PLANK'),0,63); for(let i=0;i<n;i++) SHP.cover(m,-w/2+w*(i+.5)/n,.02,.0,r,1); }};
// a gig poster (hang it): a colour, a band name in blocks, a picture (a volcano, a sun, waves or a guitar)
FURN.shp_poster={w:.46,d:.02,h:.64,col:false,build(m,o,it,c){ const w=o.w||.46,h=o.h||.64,r=rg(c),C=SHP.RECC,bg=fc(C[(o.k??floor(r()*10))%10]),fg=fc(C[(3+(o.k??0)*7+floor(r()*3))%10]),k=floor(r()*4),z=.012;
  m.box(0,0,0,w/2,h,.006,bg,0,63); m.box(0,h-.12,z,w/2-.04,.06,.001,fg,0,1); m.box(-w/8,h-.18,z,w/2-.1,.025,.001,fg,0,1);
  if(k===0){ m.tri([-w*.35,.12,z],[w*.35,.12,z],[0,h*.55,z],fg); m.box(0,h*.52,z+.001,.04,.05,.001,fc(0xe8742a),0,1); }
  else if(k===1){ SHP.disc(m,0,h*.4,z,w*.22,12,fg,'z',1); for(let i=0;i<8;i++){ const a=i/8*TAU; m.box(sin(a)*w*.32,h*.4+cos(a)*w*.32-.01,z,.012,.02,.001,fg,a,1); } }
  else if(k===2){ for(let i=0;i<3;i++) for(let j=0;j<4;j++) m.box(-w*.3+j*w*.2,.12+i*.09+(j%2)*.02,z,w*.1,.02,.001,fg,0,1); }
  else { SHP.disc(m,0,h*.28,z,w*.16,10,fg,'z',1); m.box(0,h*.28,z,.015,h*.35,.001,fg,0,1); }
  m.box(0,.03,z,w/2-.06,.025,.001,fg,0,1); }};
// the rarities case: a glass-fronted cabinet of first pressings on little stands, a gold disc in a frame, a signed photograph; locked, a key in the till
FURN.shp_rarecase={w:1.0,d:.42,h:1.95,front:.45,col:o=>[[0,0,(o.w||1)/2,.21,1.95]],light:()=>[[0,.05,1.75,.3,'warm',1.1]],build(m,o,it,c){ const w=o.w||1.0,hw=w/2,hd=.21,r=rg(c),W=fc(o.col||0x2a2420,'PLANK'),In=fc(0x4a2030,'CARPET'),y0=.7,y1=1.86,e=.03;
  m.box(0,0,0,hw,y0,hd,W); m.box(0,.08,hd+.001,hw-.05,y0-.16,.002,fc(mulc(W.c,1.25),'PLANK'),0,1); m.box(0,y1,0,hw,1.95-y1,hd,W,0,63);
  for(const s of [-1,1]){ m.box(s*(hw-e/2),y0,0,e/2,y1-y0,hd,W,0,1|2|16|(s<0?8:4)); m.box(s*(hw-e-.001),y0,0,.001,y1-y0,hd-.01,In,0,s<0?4:8); }
  m.box(0,y0,-hd+.012,hw-e,y1-y0,.001,In,0,1); m.box(0,y1-.001,0,hw-e,.001,hd-.01,In,0,32);
  // two shelves, two sleeves on stands each level; a gold disc at the top
  const L=[y0+.012,y0+.4,y0+.79]; for(const y of L.slice(1)) m.box(0,y-.012,0,hw-e-.002,.012,hd-.02,W,0,17);
  for(let k=0;k<2;k++){ const y=L[k]; for(const x of [-hw*.45,hw*.45]){ SHP.cover(m,x,y+.035,-hd+.09,r,1,.14); m.box(x,y,-hd+.12,.06,.035,.03,FM.dark,0,63); m.box(x+.1,y,-hd+.17,.03,.002,.02,FM.paper,.3,16); } }
  { const y=L[2]+.02,x=-hw*.3; m.box(x,y,-hd+.03,.13,.3,.012,fc(0x2a2420),0,63); m.box(x,y+.02,-hd+.043,.11,.26,.001,fc(0x1a1a1c),0,1); SHP.disc(m,x,y+.15,-hd+.045,.085,16,{c:[1,.84,.4],m:MAT.GLOW,p:40},'z',1); SHP.disc(m,x,y+.15,-hd+.046,.025,10,fc(0xc2452a),'z',1);
    m.box(hw*.42,y,-hd+.05,.09,.22,.006,fc(0xf2efe6),-.15,63); m.box(hw*.42,y+.03,-hd+.057,.07,.15,.001,fc(0x6a6a6a),-.15,1); m.tube([hw*.36,y+.06,-hd+.06],[hw*.48,y+.1,-hd+.06],.002,3,FM.dark); }
  // the glass door in its frame, a little brass lock
  m.box(0,y0,hd-.004,hw-e,y1-y0,.003,FM.clear,0,3); m.box(0,y0,hd-.012,hw,.03,.012,W,0,63); m.box(0,y1-.03,hd-.012,hw,.03,.012,W,0,63); m.box(0,y0,hd-.012,.012,y1-y0,.012,W,0,63);
  m.box(.04,1.2,hd+.002,.012,.03,.004,FM.brass,0,63); } };
// the record shop's window: sleeves on stands facing the street, a turntable among them
SHP.SHOW.records=(m,w,d,y,r)=>{ const n=max(2,floor(w/.38)); for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n; SHP.cover(m,x,y+.02,-.04,r,-1); m.box(x,y,.06,.012,.2,.06,FM.dark,.0,63); } };

Object.assign(PEDLOOK,{
  // a band T-shirt from a band nobody else has heard of, a denim jacket
  shp_vinyl:()=>makeLook({hair:pick([0x1a1614,0x2a2420,0x8d8d8a,0xa0522d,0x4a3a2a],R),top:pick([0x1a1a1c,0x2b2b2d,0x5a2a3a],R),bot:pick([0x2b2b2d,0x3f5568],R),shoe:pick([0x1a1614,0xe9e2d4],R),acc:pick([0x3f5568,0x2a2a2e,0x5a4a3a],R),wear:['trouser','sleeve','waist',pick(['beanie','hairS','cap'],R)]}),   // (the owner is 'he' in the shop's lines)
});
Object.assign(SHP,{RECSAY:{
  owner:['If it’s in the charts, we haven’t got it. If it’s good, we’ve got two.','That’s a first pressing. You can tell by the crackle. Some of the crackle is the record. Some of it is me.',
    'Vinyl’s warmer. So is the shop. The heating’s stuck on.','Don’t ask me what’s good. I’ll tell you, and then we’ll both be here till closing.',
    'The volcano’s on side B of everything recorded on this island. Listen closely.','We file by mood, not by alphabet. That one’s under “Wednesday”.',
    'People come in for one record and leave with three. Or with none and an opinion.','I’ve been playing the same album since 1988. I’m still finding things in it.'],
  ownerEarly:['We open at eleven. Records don’t like mornings. Neither do I.','Not yet. I’m alphabetising. It’s going badly. I keep stopping to listen.'],
  ownerLate:['Shut. One more side, then home. It’s always one more side.','Closed. The needle’s up. Come back tomorrow and put it down again.'],
  assistant:['Pricing. This one’s ninety pence. This one’s ninety pounds. They look the same. That’s the job.','Somebody brought in four hundred records from a loft. Three hundred and ninety are the same brass band.',
    'I clean every record before it goes out. It’s like bathing very flat cats.','This box is all sea shanties. We’ll put it by the door. Visitors love a shanty.'],
  listener:['Shh. It’s the bit with the trumpet.','I’ve been in here an hour. It’s a double album. I’m committed.','They let you listen before you buy. I never buy. They know. They let me anyway.','This is the B-side. The B-side is always better. Nobody listens to the B-side.'],
  cust:['I’m after a record I heard in a café in 1994. It went “da-da-dum”. He knew which one. He actually knew.','I’ve got this on tape and on vinyl. I’m buying it again in case it comes out on something else.',
    'You can tell a lot about a person by their records. Mine say I can’t make decisions.','Everything in the bargain bin is a pound. It’s also mostly accordion.','I don’t own a record player. I just like the covers.','I came in to get out of the rain. I’ve found a whole new kind of music.'],
  bins:['Brass bands, sea shanties, “Whale Song (Remastered)” and a record called “Ssshhh” that is just the sea.','“Fumarole FM’s Greatest Static, Vol. 2”. Volume 1 is, apparently, unlistenable.',
    '“The Basalt Five: Live at the Damp Cellar”. On the cover, the Basalt Five look damp.','“Songs for Lonely Lighthouse Keepers”, and its sequel, “Songs for Slightly Less Lonely Lighthouse Keepers”.','“Volcano: The Musical (Original Island Cast)”. Someone has written “NO” on the sleeve.'],
  listen:[()=>{ SHP.phrase([60,63,67,70,67],.36); return 'Side A, track one: a saxophone that sounds as if it has been out in the rain all night and doesn’t regret it.'; },
    ()=>{ SHP.phrase([48,55,52,55,48],.42); return 'A bass line so slow you can hear the volcano breathing underneath it.'; },
    ()=>{ SHP.phrase([72,71,69,67,69],.4); return 'A woman sings about a ferry that never came. The ferry, to be fair, was always going to be late.'; },
    ()=>{ SHP.phrase([64,64,67,64,62,60],.3); return 'A brass band plays a shanty at the wrong speed. It might be the turntable. It might be the band.'; }],
  playing:[()=>{ SHP.phrase([57,60,64,62,60],.45); return 'On the counter, something with a trumpet, turned down low enough to talk over and not low enough to ignore.'; },
    'The owner flips the record without looking, like a man turning a pancake he has turned ten thousand times.','A sleeve propped by the turntable: “NOW PLAYING”. It has said that since 1988.'],
  posters:['Gig posters: “THE BASALT FIVE: ONE NIGHT ONLY (AGAIN)”, “BRASS BAND VERSUS FOGHORN”, “SILENT DISCO (NO HEADPHONES)”.','“THE LAVA LAMPS: FAREWELL TOUR 1987, 1991, 1996, 2004”.','A poster for a band called Pumice. Their logo floats.'],
  rare:['The rarities, behind glass. A first pressing of the Basalt Five with the label misprinted THE BASALT FIVF. Two hundred pounds. The F is the point.','A gold disc for “Whale Song”, presented to the whales. Nobody could find the whales to give it to them.',
    'A signed photograph of a trumpeter, inscribed “To the shop: sorry about the window. Both windows.”','Three test pressings with handwritten labels: “TOO LOUD”, “TOO QUIET” and “OK FINE”. The middle one is the one people want.'],
  crates:['Boxes of records from a loft clearance. They smell of loft. Some of them sound of loft.','A box marked “TO CLEAN”, a box marked “CLEANED”, and a much larger box marked “GIVE UP”.'],
  request:['He drops the needle. Something warm and crackly fills the shop, and three people stop flicking at once.','He plays you a song about a lighthouse. Somebody by the door has to step outside for a minute.','He plays you the B-side. It is better than the A-side. He knew it would be.'],
  recommend:['“If you liked that, you’ll hate this. Take it. Trust me.”','“The Basalt Five, second album. Not the first. Never the first.”','“Anything on the green label. Anything. Close your eyes and pick.”','“Whale Song, the remaster. The whales are less shrill.”'],
  shut:['The shop is dark. Ten thousand records in their sleeves, all silent at once.','Shut. The needle is up and the shop is holding its breath.'],
}});
SHP.recMenu=c=>VL.menu(c.name||'Record shop',SHP.cyc(c,SHP.RECSAY.owner),[
  ...SHP.goods(SHP.GOT.records,[['Fumarole FM’s Greatest Static, Vol. 2',8,'Volume 1 is unlistenable. This one is merely difficult'],['The Basalt Five: Live at the Damp Cellar',12,'The sleeve is warped. So is the band'],['Whale Song (Remastered)',9,'The whales sound better. They always did'],
    ['Songs for Lonely Lighthouse Keepers',7,'And one for the lighthouse'],['Bargain bin record',1,'Accordion, almost certainly'],['Record cleaning cloth',3,'Lint-free, like the owner’s jokes']]),
  VL.buy('Ask him to play something',1,'One side, his choice. No requests for the brass band',()=>{ SHP.phrase([67,71,74,72,71,67,69],.38); return pick(SHP.RECSAY.request,R); }),
  VL.free('Ask for a recommendation','He’ll tell you. At length',()=>pick(SHP.RECSAY.recommend,R))]);

VEN.records={name:'Record shop',door:'the record shop',ex:.84,hours:VL.open(11,19),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,11,19),E=SHP.ends(c),S=SHP.RECSAY,{W,D}=c,lit=T.lit,far=E.sd,ss=['left','right'],nb=s=>!c.ext[s],side=ss.filter(nb),rk=0x2a2420;
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.26,2.4,3.4),front:{name:'record shop',floor:SHP.sp(c,['checker','dark','lino','plank'],1),wall:SHP.sp(c,['oxblood','slate','teal','plum','navy'],2),light:{kind:'spot',col:'warm',k:1.4*lit,n:SHP.lgrid(W,D*.7,2.8)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'stockroom',floor:'lino',wall:'grey',light:{kind:'tube',col:'neutral',k:T.day?1.2:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back with the shop's turntable on it; racks of records behind, sleeves face out above them
  const counter=SHP.across(c,F,E.sd,{max:2.6,min:1.2,back:1.15,col:0x1a1a1c,top:FM.dark,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  let tt=null; if(counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.35),0); tt=c.put('shp_turntable',x,z,counter.yaw,{y:1.02}); }
  const backS=c.along('shelf',F,'back',{gap:.04,max:5},{w:1.2,h:1.5,d:.4,n:4,goods:'records',col:rk}); for(const it of backS) VL.above(c,it,'shp_covers',1.6,{w:1.1});
  // the window; the listening booth against a solid wall; racks down the walls (low under side windows), sleeves above them
  const wins=SHP.windows(c,F,'records',2,{cloth:0x1a1a1c,col:0x2a2420}),z0=cz+.7,zf=R.z1-.8,walls=[];
  const booth=SHP.wallAny(c,'shp_listen',F,side.flatMap(s=>[.5,.38,.62,.28,.72].map(f=>SHP.sf(s,f))))||VL.corners(c,'shp_listen',F,{},['lf','rf']);
  // the rarities case near the counter, on a solid wall
  const rare=SHP.wallAny(c,'shp_rarecase',F,side.flatMap(s=>[.74,.66,.82,.56].map(f=>SHP.sf(s,f))));
  // no room for a booth: a pair of headphones on the counter beside the shop's own deck, for trying a record there
  let post=false; if(!booth&&counter&&counter.o.w>=1.8){ const [x,z]=c.at(counter,-(counter.o.w/2-.85),.05); c.put('shp_phones',x,z,counter.yaw+PI,{y:1.02}); post=true; }
  for(const s of ss) walls.push(...SHP.alongZ(c,'shelf',F,s,z0,zf,{gap:.06,max:6},nb(s)?{w:1.2,h:1.5,d:.4,n:4,goods:'records',col:rk}:{w:1.2,h:.9,d:.4,n:2,goods:'records',col:rk}));
  for(const it of walls) if(it.o.h>1) VL.above(c,it,'shp_covers',1.6,{w:1.1});
  // browser bins down the middle (two rows in a wide shop), a crate of records at the end of each; gig posters up high
  const bins=[]; if(W>=4.2){ const L=min(2.4,(R.z1-R.z0)*.32),k=W>=9.5?3:W>=7.5?2:1; for(let i=0;i<k;i++){ const it=VL.mid(c,'shp_recbin',F,PI/2,{w:L,dx:k>1?(i-(k-1)/2)*W*(k>2?.28:.36):0,dz:.1}); if(it) bins.push(it); } }
  // no floor for them in the middle: one along a wall, standing off the glass of a side window if it must
  if(!bins.length){ const it=SHP.wallAny(c,'shp_recbin',F,ss.flatMap(s=>[.4,.55,.3,.65].map(f=>SHP.sf(s,f))),{w:1.2})||ss.reduce((a,s)=>a||SHP.off(c,'shp_recbin',F,s,[.35,.5,.65,.25].map(f=>SHP.sf(s,f)[1]),{w:1.0,keep:true},.1),null); if(it) bins.push(it); }
  for(const b of bins) for(const e of [1,-1]){ const [x,z]=c.at(b,e*(b.o.w/2+.26),0); if(c.tryPut('shp_reccrate',x,z,b.yaw+PI/2,{opt:true})) break; }
  const py=min(2.05,c.H-.62),posters=[]; for(const s of ['back',...ss]) posters.push(...SHP.hangRow(c,'shp_poster',F,[s],[py],.62,i=>({k:i+ihash(c.seed,5)%10,h:.55,w:.42}),s==='back'?4:6));
  // things to press E at
  if(bins[0]) SHP.lookAt(c,bins[0],'Flick through the records',S.bins,{d:.3}); if(bins[1]) SHP.lookAt(c,bins[1],'Flick through the records',S.bins.slice().reverse(),{d:.3});
  else if(walls[0]) SHP.lookAt(c,walls[0],'Flick through the records',S.bins.slice().reverse(),{d:.4});
  if(booth) SHP.lookAt(c,booth,'Listen to a record',S.listen,{d:.3});
  else if(post) VL.look(c,...c.at(counter,-(counter.o.w/2-.95),.75),'Put on the headphones',S.listen,{it:counter,r:1.1});
  if(tt&&counter&&T.open){ const [x,z]=c.at(counter,-(counter.o.w/2-.35),.75); VL.look(c,x,z,'Listen to what’s playing',S.playing,{it:counter,r:1.1}); }
  if(posters.length) SHP.lookAt(c,posters[0],'Read the posters',S.posters,{d:.6});
  if(rare) SHP.lookAt(c,rare,'Look at the rarities',S.rare,{d:.45});
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people: the owner behind the counter, people flicking through the bins, someone in the booth with the headphones on
  const menu=SHP.recMenu(c),ow={role:'Owner',dress:'shp_vinyl'};
  if(T.open){ const k=VL.behind(c,counter,{...ow,menu,verb:'Talk to',dx:counter?.3:0}); if(!k&&counter) VL.on(c,counter,'Buy a record',{menu});
    SHP.browse(c,F,[...bins,...bins,...walls],VL.count(c,3),{lines:S.cust,pose:'work'});
    if(booth&&c.chance(.55)) SHP.sitAs(c,booth,0,{role:'Listener',dress:'shp_civvy',lines:S.listener},(P,q)=>{ const t=GAME.t*2.2+q.off*7; P.la=P.ra=-.35; P.las=P.ras=.55; P.lf=P.rf=-2.1; P.hx=.08+.07*sin(t*2); P.hyw=.1*sin(t*.5); }); }
  else if(T.early||T.late) VL.behind(c,counter,{...ow,pose:'work',lines:T.early?S.ownerEarly:S.ownerLate});
  if(booth) VL.seats(c,booth,1,'Sit in the listening booth');
  // the stockroom: a desk with a turntable for checking, steel racks of records, crates from loft clearances
  if(P.back!==null){ const B=P.back,desk=VL.wall(c,'desk',B,['back','left','right'],{w:1.3,papers:true},[.5,.3,.7]); let dc=null;
    if(desk){ const [x,z]=c.at(desk,-.3,-.05); c.put('shp_turntable',x,z,desk.yaw,{y:.76}); const [x2,z2]=c.at(desk,0,.6); dc=c.tryPut('chair',x2,z2,desk.yaw+PI,{into:desk}); }
    for(const s of ss) c.along('shelf',B,s,{gap:.06,max:2},{w:1.2,h:min(2.0,c.H-.3),d:.4,n:5,goods:'records',col:FM.steel});
    if(T.open&&dc&&c.chance(.7)) c.sit(dc,0,{role:'Assistant',dress:'shp_vinyl',lines:S.assistant});
    const cr=[]; for(const k of ['bl','br','lb','rb','lf','rf']){ if(cr.length>=3) break; const it=VL.corner(c,'shp_reccrate',B,k,{n:2}); if(it) cr.push(it); }
    if(cr[0]) SHP.lookAt(c,cr[0],'Look through the new arrivals',S.crates,{d:.3}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};

// ================================================================ the lantern shop (Paper Lanterns): a ceiling of glowing paper lanterns, paper and fans for sale, the folding room
SHP.LANC=[[0xc2452a,0xd9792e,0xe0b13a,0xf2efe6,0xc84a6a],[0xc2452a,0xe0b13a,0x3f8a6a,0x3f6f9a,0xf2efe6],[0xd9792e,0xe8c06a,0xf2efe6,0xc2452a,0x8a4a9a]];
SHP.rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
// a lantern's body standing on y at x,z: k 0 round, 1 ribbed, 2 long, 3 square, 4 a fish; col its paper, s its size, glow lit from inside
SHP.lantern=(m,x,y,z,k,col,s,glow)=>{ const P=glow?{c:SHP.rgb(col).map(v=>min(1,v*.86+.1)),m:MAT.GLOW,p:17}:fc(mulc(col,.78)),Dk=fc(0x2a1a14),r=.17*s,h=(k===2?.5:k===4?.26:.36)*s;
  if(k===0||k===1){ m.blob(x,y+h/2,z,r,h/2,r,P,3,0,1); if(k===1) for(let i=1;i<6;i++){ const t=i/6,yy=y+h*t,rr=r*sqrt(max(0,1-(2*t-1)**2))+.004; m.cyl(x,yy,z,rr,rr,.006,12,Dk,false); } }
  else if(k===2){ m.cyl(x,y+.03,z,r*.72,r*.72,h-.06,10,P); for(const t of [.33,.66]) m.cyl(x,y+.03+(h-.06)*t,z,r*.72+.004,r*.72+.004,.006,10,Dk,false); }
  else if(k===3){ m.box(x,y+.03,z,r*.72,h-.06,r*.72,P,0,63); for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]) m.box(x+a*r*.72,y+.02,z+b*r*.72,.008,h-.04,.008,Dk,0,63); }
  else { m.blob(x,y+h/2,z,r*.7,h/2,r*1.3,P,5,0,1); m.tri([x,y+h/2,z-r*1.2],[x,y+h*.95,z-r*1.9],[x,y+h*.05,z-r*1.9],P); m.tri([x,y+h/2,z-r*1.2],[x,y+h*.05,z-r*1.9],[x,y+h*.95,z-r*1.9],P);
    for(const sd of [-1,1]) m.blob(x+sd*r*.62,y+h*.62,z+r*.8,.012,.012,.012,Dk,1,0,0); }
  m.cyl(x,y+h-.02,z,r*.32,r*.24,.04,8,Dk); m.cyl(x,y-.02,z,r*.24,r*.32,.04,8,Dk); return h; };
// a paper lantern hung from the ceiling on a cord (put it with y its bottom and top the cord's length), lit (o.lit) or not
FURN.shp_lantern={w:.4,d:.4,h:.5,col:false,light:o=>o.lit?[[0,0,.2*(o.s||1),o.lk??.3,SHP.rgb(o.col||0xc2452a).map(v=>min(1,v*.62+.38)),2.0]]:[],build(m,o,it,c){ const s=o.s||1,col=o.col||0xc2452a,k=o.k??0;
  if(o.stand){ m.box(0,0,0,.09*s,.03,.09*s,fc(0x2a1a14),0,63); SHP.lantern(m,0,.05,0,k,col,s,o.glow); return; }
  const h=SHP.lantern(m,0,0,0,k,col,s,o.glow); if(o.top>0) m.tube([0,h+.01,0],[0,h+o.top,0],.004,3,fc(0x2a1a14)); m.tube([0,-.02,0],[0,-.14*s,0],.006,3,fc(0xc2452a)); m.cyl(0,-.2*s,0,.02,.01,.06*s,5,fc(0xc2452a)); }};
// hang lanterns in a staggered grid over a room (nothing below them claims the floor): o.pal colours, o.glow lit paper, o.lights how many shed light
SHP.hangLanterns=(c,room,o={})=>{ const r=c.R(room),pal=o.pal||SHP.LANC[0],out=[],zA=r.z0+(o.back??.6),zB=r.z1-.5,mx=o.max||44,sx0=o.sx||.74,sz0=o.sz||.8,
    fill=q=>{ let t=0; for(let z=0,w=0;z<=zB-zA;z+=sz0*q,w++) t+=floor((r.x1-r.x0-.9-(w%2?sx0*q/2:0))/(sx0*q))+1; return t; };
  let sp=1; while(sp<2.5&&fill(sp)>mx) sp*=1.04;   // spaced out just enough to fill the whole ceiling, not only the back of it
  const sx=sx0*sp,sz=sz0*sp; let i=0,nl=0,row=0;
  for(let z=zA;z<=zB;z+=sz,row++) for(let x=r.x0+.45+(row%2?sx/2:0);x<=r.x1-.45;x+=sx){ if(out.length>=mx) return out; i++;
    const k=ihash(c.seed,i)%5,s=.75+(ihash(c.seed,i,3)%40)/100,h=(k===2?.5:k===4?.26:.36)*s,y=max(1.95,c.H-.35-h-(ihash(c.seed,i,7)%50)/100),lit=!!o.glow&&nl<(o.lights??12)&&i%3===1; if(lit) nl++;
    out.push(c.put('shp_lantern',x+c.rr(-.08,.08),z+c.rr(-.08,.08),c.rr(-PI,PI),{y,k,col:pal[ihash(c.seed,i,11)%pal.length],s,glow:o.glow,lit,lk:o.lk,top:c.H-y-h})); } return out; };
// a low table of small lanterns standing lit, flat-packed lanterns in their packets at one end
FURN.shp_lanterntable={w:1.2,d:.7,h:.76,front:.4,light:o=>o.lit?[[0,0,1.0,.22,[1,.62,.4],1.7]]:[],build(m,o,it,c){ const w=o.w||1.2,r=rg(c),Wd=fc(0x3a2418,'PLANK'),pal=SHP.LANC[(o.pal??0)%3];
  m.box(0,.72,0,w/2,.04,.35,Wd,0,63); legs4(m,w/2-.04,.31,.72,.03,Wd); m.box(0,.12,0,w/2-.06,.02,.29,Wd,0,63);
  for(let i=0;i<3;i++){ const x=-w/2+.2+i*.3; m.box(x,.76,(i%2-.5)*.18,.06,.02,.06,fc(0x2a1a14),0,63); SHP.lantern(m,x,.79,(i%2-.5)*.18,[0,3,2][i],pal[(i+floor(r()*5))%5],.55,o.lit); }
  for(let i=0;i<5;i++) m.box(w/2-.2,.76+i*.022,(r()-.5)*.08,.13,.02,.17,fc(pal[i%5]),(r()-.5)*.3,63); for(let i=0;i<4;i++) m.box(-w/2+.25+i*.25,.14,0,.1,.06+r()*.06,.2,fc(pal[(i+2)%5]),(r()-.5)*.2,63); }};
// pigeonholes of paper in every colour, rolls of rice paper along the bottom
FURN.shp_paperrack={w:1.2,d:.4,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.8,d=.4,r=rg(c),Wd=fc(0x5a3a26,'PLANK'),cols=4,rows=max(3,round((h-.4)/.3)),cw=(w-.04)/cols,rh=(h-.45)/rows,PC=[0xc2452a,0xd9792e,0xe0b13a,0x3f8a6a,0x3f6f9a,0x8a4a9a,0xf2efe6,0x9aa3ad,0xc84a6a,0x1a1a1c];
  m.box(0,0,-d/2+.01,w/2,h,.01,Wd); for(let i=0;i<=cols;i++) m.box(-w/2+.02+i*cw,0,0,.012,h,d/2,Wd,0,63); for(let j=0;j<=rows;j++) m.box(0,.4+j*rh-.012,0,w/2,.012,d/2,Wd,0,63); m.box(0,0,0,w/2,.02,d/2,Wd,0,63);
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ const x=-w/2+.02+(i+.5)*cw,y=.4+j*rh,n=2+floor(r()*4); for(let q=0;q<n;q++) m.box(x,y+q*.025,(r()-.5)*.02,cw/2-.03,.02,d/2-.04,fc(PC[floor(r()*PC.length)]),0,63); }
  for(let i=0;i<5;i++) SHP.drum(m,-w/2+.16+i*(w-.3)/4,.12+(i%2)*.15,0,.06,w*.18,'z',fc(PC[(i*3+floor(r()*3))%PC.length]),FM.paper); }};
// paper fans opened on the wall (hang it)
FURN.shp_fans={w:1.2,d:.04,h:.42,col:false,build(m,o,it,c){ const w=o.w||1.2,r=rg(c),n=max(1,floor(w/.42)),PC=[0xc2452a,0xe0b13a,0x3f6f9a,0x3f8a6a,0xf2efe6,0xc84a6a];
  for(let f=0;f<n;f++){ const x=-w/2+w*(f+.5)/n,R0=.19,a1=fc(PC[floor(r()*PC.length)]),a2=fc(mulc(a1.c,.8)),y=.05; for(let i=0;i<10;i++){ const a=i/10*PI,b=(i+1)/10*PI; m.tri([x,y,.01],[x+cos(a)*R0,y+sin(a)*R0,.01],[x+cos(b)*R0,y+sin(b)*R0,.01],i%2?a1:a2); }
    m.box(x,y-.06,.012,.012,.09,.006,fc(0x3a2418),0,63); if(r()<.5) m.tri([x-.08,y+.03,.012],[x+.08,y+.03,.012],[x,y+.13,.012],fc(0x2a2a2e)); } }};
// the folding table: sheets of paper, a half-made lantern (its bamboo skeleton), glue pots and brushes, scissors
FURN.shp_foldtable={w:1.6,d:.9,h:.95,col:o=>[[0,0,(o.w||1.6)/2,.45,.76]],build(m,o,it,c){ const w=o.w||1.6,r=rg(c),Wd=fc(0x8a6646,'PLANK'),Bb=fc(0xd8c08a),PC=[0xc2452a,0xe0b13a,0xf2efe6,0x3f6f9a];
  m.box(0,.72,0,w/2,.04,.45,Wd,0,63); legs4(m,w/2-.04,.41,.72,.03,Wd);
  for(let i=0;i<4;i++) m.box(-w/2+.3+i*.12,.76+i*.003,-.1+(r()-.5)*.1,.18,.002,.13,fc(PC[i%4]),(r()-.5)*.6,63);
  const cx=w/4,cy=.76; for(const t of [.05,.25,.45]){ const rr=.16*sqrt(1-((t-.25)/.3)**2); for(let i=0;i<10;i++){ const a=i/10*TAU,b=(i+1)/10*TAU; m.tube([cx+cos(a)*rr,cy+t,sin(a)*rr],[cx+cos(b)*rr,cy+t,sin(b)*rr],.004,3,Bb); } }
  for(let i=0;i<6;i++){ const a=i/6*TAU; m.tube([cx+cos(a)*.09,cy+.02,sin(a)*.09],[cx+cos(a)*.16,cy+.25,sin(a)*.16],.004,3,Bb); m.tube([cx+cos(a)*.16,cy+.25,sin(a)*.16],[cx+cos(a)*.09,cy+.48,sin(a)*.09],.004,3,Bb); }
  for(const [x,z] of [[-w/2+.2,.28],[-.05,.3]]){ m.cyl(x,.76,z,.045,.04,.08,8,FM.white); m.tube([x,.8,z],[x+.04,.95,z-.03],.006,3,fc(0xc8a060)); }
  m.box(.0,.762,.25,.05,.003,.008,FM.steel,.4,63); m.box(.04,.762,.27,.05,.003,.008,FM.steel,-.4,63); }};
// a line of bamboo skeletons drying under the ceiling (put it with y; top the cords' length to the ceiling)
FURN.shp_dryline={w:2.0,d:.3,h:.5,col:false,build(m,o,it,c){ const w=o.w||2.0,Bb=fc(0xd8c08a),Dk=fc(0x2a1a14),n=max(2,floor(w/.5));
  m.tube([-w/2,.5,0],[w/2,.5,0],.004,3,Dk); for(const s of [-1,1]) m.tube([s*w/2,.5,0],[s*w/2,.5+(o.top||.5),0],.004,3,Dk);
  for(let k=0;k<n;k++){ const x=-w/2+w*(k+.5)/n; m.tube([x,.5,0],[x,.42,0],.003,3,Dk); for(const t of [.05,.2,.35]){ const rr=.13*sqrt(1-((t-.2)/.26)**2); for(let i=0;i<8;i++){ const a=i/8*TAU,b=(i+1)/8*TAU; m.tube([x+cos(a)*rr,t,sin(a)*rr],[x+cos(b)*rr,t,sin(b)*rr],.004,3,Bb); } }
    for(let i=0;i<4;i++){ const a=i/4*TAU; m.tube([x+cos(a)*.07,0,sin(a)*.07],[x+cos(a)*.13,.2,sin(a)*.13],.004,3,Bb); m.tube([x+cos(a)*.13,.2,sin(a)*.13],[x+cos(a)*.07,.42,sin(a)*.07],.004,3,Bb); } } }};
// the lantern shop's window: small lanterns glowing on stands
SHP.SHOW.lanterns=(m,w,d,y,r,o)=>{ const n=max(2,floor(w/.34)),pal=SHP.LANC[(o.pal??0)%3]; for(let i=0;i<n;i++){ const x=-w/2+w*(i+.5)/n; m.box(x,y,0,.05,.02,.05,fc(0x2a1a14),0,63); m.tube([x,y,0],[x,y+.12*(i%2),0],.006,3,fc(0x2a1a14)); SHP.lantern(m,x,y+.02+.12*(i%2),0,i%4,pal[i%5],.6,o.lit); } };

Object.assign(PEDLOOK,{
  // a dark smock, sleeves rolled, paper dust
  shp_folder:()=>makeLook({hair:pick([0x1a1614,0x2a2420,0x8d8d8a,0x4a3a2a],R),top:pick([0xf2efe6,0xe6e1d6,0xc9b99a],R),bot:pick([0x2b2b2d,0x3a3b3f,0x4a4136],R),shoe:0x1a1614,acc:pick([0x3a2418,0x2a2a3a,0x6a2a22,0x2f4a3a],R),wear:[R()<.5?'skirt':'trouser','sleeve','waist','hairL']}),   // (the lantern maker is 'she' in the shop's lines; a bun reads as short hair face-on)
});
Object.assign(SHP,{LANSAY:{
  owner:['Paper, bamboo, a bit of glue and a lot of patience. Mostly patience. The glue is cheap.','Every lantern in here was folded by hand. Some by mine. Some by my mother’s, and she’s stricter.',
    'Red for luck, gold for money, white for weddings and blue for when you can’t decide.','Never put a candle in one. Paper and fire are old friends who shouldn’t be left alone together.',
    'People say they’re fragile. They are. That’s the point. You look after them and they look after the dark.','On festival nights we hang them all down the street. The gulls hate it. That’s a bonus.',
    'A fish lantern swims best in a draught. Leave a window open.','We sell the light. The lantern is just how it gets home.'],
  ownerEarly:['We open at ten. I light them from the back to the front, so the street sees the best bit last.','Not yet. The paper needs to wake up. So do I.'],
  ownerLate:['Shut. I put them out one at a time. The shop gets darker in steps, like going down a staircase.','Closed. Come back when it’s dark tomorrow. That’s when they look best anyway.'],
  folder:['Fold, crease, unfold, fold the other way. That’s the whole secret. The secret is very boring.','I’ve folded so many cranes I dream in right angles.',
    'Glue on the ribs, never on your fingers. I say that every morning. My fingers don’t listen.','This one’s a fish. Or it will be. At the moment it’s an argument.','If you can fold a lantern in a sea breeze, you can fold anything.'],
  cust:['I came in for one lantern. I’m now worried about the ceiling at home.','It’s like standing inside a sunset. A slightly flammable sunset.','My grandmother had one just like this. It caught fire. She still talks about it fondly.',
    'Which one says “sorry I forgot your birthday”? The big red one? I’ll take two.','I could stand under these all day. I nearly have.'],
  up:['Dozens of lanterns hang from the ceiling, red, gold, green and white, glowing like a crowd of small, polite suns.','A fish lantern turns slowly in the draught from the door, as if it’s looking for the sea.',
    'From underneath, the lanterns look like the inside of a jellyfish, if jellyfish took commissions.'],
  fold:['You fold a paper crane. It comes out as a paper hat. You decide it was always a hat.','You fold a boat. It floats, briefly, in somebody’s tea, before it is confiscated.','You fold a crane with eleven creases. It looks like a crane that has had some bad news.'],
  paper:['Sheets of paper in every colour: poppy, saffron, jade, ink, and one called “Gull” that is mostly grey.','Rolls of rice paper so thin you could read through them, if you had anything worth reading.'],
  fans:['Paper fans opened on the wall like peacocks who have been asked to keep it down.','A fan painted with the volcano, smoking politely. It is the bestseller.'],
  workshop:['Bamboo skeletons drying on a line, glue pots, brushes, stacks of tissue paper, and nobody breathing too hard.','A half-made lantern on the table: a bamboo skeleton waiting to be dressed, like a very thin guest at a party.'],
  fortune:['Red, then four, then a flap: “YOU WILL CROSS WATER.” Everybody on an island crosses water. It’s still nice to be told.','“A STRANGER WILL OFFER YOU A RIDE. CHECK THE BRAKES.”',
    '“SOMETHING YOU LOST IS IN THE LAST PLACE YOU LOOK.” This is true of everything.','“TODAY IS A GOOD DAY TO BUY A LANTERN.” She looks at the ceiling, innocently.'],
  upShut:['Overhead the lanterns hang unlit and pale as eggs, turning very slightly, waiting for tomorrow.','In the dark you can just make out the fish lantern, nose to the door, as if it’s heard the sea.'],
  shut:['In the dark the lanterns hang unlit and pale, like a crowd of moons that have taken the night off.','Shut. One lantern still glows by the till, left on for the cat. There is no cat.'],
}});
SHP.lanMenu=c=>VL.menu(c.name||'Lantern shop',SHP.cyc(c,SHP.LANSAY.owner),[
  ...SHP.goods(SHP.GOT.lanterns,[['Round red lantern',6,'For luck. Luck not included'],['Fish lantern',12,'Swims in the dark. Doesn’t need feeding'],['Paper fan with the volcano on it',3,'Smoking politely'],['Box of tealights',2,'Twelve little moons, for outside only'],['Lantern kit',8,'Paper, bamboo, glue and the start of a long evening']]),
  VL.buy('A paper fortune',1,'She folds it, you pick a colour and a number',()=>pick(SHP.LANSAY.fortune,R))]);

VEN.lanterns={name:'Lantern shop',door:'the lantern shop',ex:.8,hours:VL.open(10,19),busy:VL.busy.shop,build(c){
  const T=SHP.tod(c,10,19),E=SHP.ends(c),S=SHP.LANSAY,{W,D}=c,far=E.sd,ss=['left','right'],nb=s=>!c.ext[s],side=ss.filter(nb),L=T.open||T.early||T.late,pi=ihash(c.seed,13)%3,pal=SHP.LANC[pi];
  const P=VL.shop(c,{door:E.sd,back:clamp(D*.26,2.4,3.4),front:{name:'lantern shop',floor:SHP.sp(c,['dark','oak','plank'],1),wall:SHP.sp(c,['oxblood','navy','plum','green','slate'],2),light:{kind:'pendant',col:'warm',k:T.open?.55:L?.3:.12,shade:0x2a1a14,n:SHP.lgrid(W,D*.7,3.4)}},
    wcRoom:{light:{kind:'bulb',col:'soft',k:T.day?1.1:.1,n:[1,1]}},backRoom:{name:'folding room',floor:'plank',wall:'cream',light:{kind:'bulb',col:'warm',k:T.day?1.2:.1}}}),F=P.front,R=c.R(F);
  // the counter across the back, a lantern lit by the till; paper in pigeonholes behind it, fans above
  const counter=SHP.across(c,F,E.sd,{max:2.4,min:1.1,back:1.1,col:0x6a2a22,top:FM.dark,till:true,stuff:false}),cz=counter?counter.z+.3:R.z0+.2;
  if(counter){ const [x,z]=c.at(counter,-(counter.o.w/2-.3),0); c.put('shp_lantern',x,z,0,{y:1.02,stand:true,k:3,col:pal[0],glow:true,lit:true,lk:.25,s:.75}); }
  const backR=c.along('shp_paperrack',F,'back',{gap:.05,max:4},{h:min(1.75,c.H-.85)}); for(const it of backR) VL.above(c,it,'shp_fans',min(1.95,c.H-.6),{w:1.1});
  // the windows; paper racks down the solid walls with fans above; tables of standing lanterns out in the floor (or down a windowed wall)
  const wins=SHP.windows(c,F,'lanterns',2,{cloth:0x3a1a1a,col:0x2a1a14,glow:L?.3:0,lit:L,pal:pi}),z0=cz+.7,zf=R.z1-.8,racks=[];
  for(const s of side) racks.push(...SHP.alongZ(c,'shp_paperrack',F,s,z0,zf,{gap:.5,max:W<4?3:2},{h:min(1.75,c.H-.85)}));
  for(const it of racks) VL.above(c,it,'shp_fans',min(1.95,c.H-.6),{w:1.1});
  const tables=[]; if(W>=4.2){ const k=W>=7.2?2:1; for(let i=0;i<k;i++){ const it=VL.mid(c,'shp_lanterntable',F,0,{lit:L,pal:pi,dx:k>1?(i-.5)*W*.36:0,dz:.3}); if(it) tables.push(it); } }
  for(const s of ss.filter(s=>c.ext[s])) tables.push(...SHP.alongZ(c,'shp_lanterntable',F,s,z0,zf,{gap:.6,max:2},{lit:L,pal:pi}));
  if(!tables.length){ const it=SHP.wallAny(c,'shp_lanterntable',F,ss.flatMap(s=>[.35,.5,.25].map(f=>SHP.sf(s,f))),{lit:L,pal:pi,w:1.0}); if(it) tables.push(it); }
  // and overhead, the lanterns: lit while the shop is, pale and dark when it isn't
  const hung=SHP.hangLanterns(c,F,{pal,glow:L,lights:T.open?12:5,lk:T.open?.3:.18,back:1.2,max:W*D>90?56:W*D>60?48:36});
  // things to press E at
  const mid=VL.spot(c,F,[R.x0+.8,cz+1.2,R.x1-.8,R.z1-1.2]); if(mid&&hung.length) VL.look(c,mid[0],mid[1],L?'Look up at the lanterns':'Look up',L?S.up:S.upShut,{r:1.0});
  if(tables[0]) SHP.lookAt(c,tables[0],'Fold a paper crane',S.fold,{d:.35}); else if(counter) VL.look(c,...c.at(counter,counter.o.w/2-.6,.75),'Fold a paper crane',S.fold,{it:counter,r:1.1});
  const pr=racks[0]||backR[0]; if(pr) SHP.lookAt(c,pr,'Look at the paper',S.paper,{d:.45});
  const fan=racks[1]||racks[0]; if(fan&&fan!==pr) SHP.lookAt(c,fan,'Look at the fans',S.fans,{d:.6});
  if(T.night) SHP.shutLook(c,wins,counter,S.shut);
  // people: the owner behind the counter, customers gazing upward, the folders in the back
  const menu=SHP.lanMenu(c),ow={role:'Lantern maker',dress:'shp_folder'},up=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.hx=-.32; P.hyw=.35*sin(GAME.t*.3+q.off*3); };
  if(T.open){ const k=VL.behind(c,counter,{...ow,menu,verb:'Talk to',dx:counter?.3:0}); if(!k&&counter) VL.on(c,counter,'Buy a lantern',{menu});
    SHP.browse(c,F,[...tables,...racks],VL.count(c,3),i=>i%2?{lines:S.cust,poseFn:up}:{lines:S.cust}); }
  else if(T.early||T.late) VL.behind(c,counter,{...ow,pose:'work',lines:T.early?S.ownerEarly:S.ownerLate});
  // the folding room: the big table with a skeleton on it, chairs, a line of frames drying, paper racks
  if(P.back!==null){ const B=P.back,rb=c.R(B); const ft=VL.mid(c,'shp_foldtable',B,0,{w:min(1.6,rb.x1-rb.x0-2.0)})||VL.wall(c,'shp_foldtable',B,['back','left','right'],{w:1.3},[.5,.3,.7]); const chairs=[];
    if(ft) for(const [dx,dz,yw] of [[-.35,.75,PI],[.35,-.75,0],[.35,.75,PI]]){ const [x,z]=c.at(ft,dx,dz),ch=c.tryPut('chair',x,z,ft.yaw+yw,{into:ft}); if(ch) chairs.push(ch); }
    for(const s of ss) c.along('shp_paperrack',B,s,{gap:.1,max:1},{h:min(1.75,c.H-.6)});
    const cx=(rb.x0+rb.x1)/2,cz2=rb.z0+.6; c.put('shp_dryline',cx,cz2,0,{y:min(1.95,c.H-.85),w:min(2.4,rb.x1-rb.x0-1.0),top:c.H-min(1.95,c.H-.85)-.5});
    let n=0; for(const ch of chairs){ if(!T.open||n>=(W>=5?2:1)) break; if(SHP.sitAs(c,ch,0,{role:'Folder',dress:'shp_folder',lines:S.folder},(P,q)=>{ const t=GAME.t*1.3+q.off*4; P.la=P.ra=-1.05; P.lf=-1.25+.12*sin(t); P.rf=-1.3+.1*sin(t*1.4); P.hx=.3; })) n++; }
    if(ft) SHP.lookAt(c,ft,n?'Watch them fold':'Look at the folding table',S.workshop,{d:.35}); }
  if(P.wc!==null) VL.wc(c,P.wc);
}};
