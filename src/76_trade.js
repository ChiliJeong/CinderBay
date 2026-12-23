// ============================================================ trades and practical shops
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Shop units: one floor, the street door at the front.
// knives (a cutler's), umbrellas (the Umbrella Hospital), shoes, locksmith, paint, grocer (the Pickle Exchange, Midnight Fruit),
// hardware, pottery (a studio with a kiln), radiorepair, pharmacy (the Night Pharmacy).
// Shared by the recipes below: TRD.* helpers and lines, FURN.trd_* pieces, PEDLOOK.trd_* outfits.
const TRD={};
TRD.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+3)%list.length];          // the same pick on every visit
TRD.first=(L,f)=>{ for(const a of L){ const r=f(a); if(r) return r; } return null; };
TRD.got={};                                                                   // one-off things already given, by building
// goods for show (VL.goods), but handed over in the trade's own words rather than the island's stock ones
// (the shop's stock lines go round in turn from a random start, so two things bought one after the other never get the same one)
TRD.cycle=L=>{ let i=floor(R()*L.length); return ()=>L[i=(i+1)%L.length]; };
TRD.goods=(said,rows)=>{ const cy=new Map(),get=L=>{ if(!cy.has(L)) cy.set(L,TRD.cycle(L)); return cy.get(L); }; return rows.map(([t,p,d,f])=>VL.buy(t,p,d,Array.isArray(f)?get(f):f||get(said))); };   // (f: the row's own line, or its own list to go round)

// ---------------------------------------------------------------- the plan of a shop unit
// The shop floor at the front; a back room (the workshop or the stock) across the back behind a staff door at the end away
// from the street door; a WC off the back room when the unit is wide enough. o: {bd: depth of the back room, share: of the
// depth (.3), max, minF: the least the shop floor keeps (4.4), wc: false, front, back: room options}.
// Returns {F, B, wc, sd ('left'|'right': the staff end), e (+1 when the staff end is on the left), xs (that wall's x),
// zb (the partition), dx (the staff door), lx, dw (the street door), W, D}
TRD.plan=(c,o={})=>{ const {x0,x1,z0,z1,W,D}=c,d0=c.doors[0],lx=d0?d0.lx:(x0+x1)/2,dw=d0?d0.w:1.4,mid=(x0+x1)/2;
  const sd=o.sd||(lx>mid+.05?'left':lx<mid-.05?'right':TRD.sp(c,['left','right'],1)),e=sd==='left'?1:-1;
  let bd=o.bd??clamp(D*(o.share??.3),2.4,o.max??4.4); const mf=o.minF??4.4; if(D-bd<mf) bd=max(o.minB??2.0,D-mf);
  const zb=z0+bd,F=c.room(x0,zb,x1,z1,{name:'shop',floor:'plank',wall:'plaster',...(o.front||{})}),ww=1.5,hasWc=o.wc!==false&&W>=(o.wcW??4.8)&&bd>=2.2;
  const BO={name:'back room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.3},...(o.back||{})}; let B,wc=null;
  if(hasWc){ B=c.room(sd==='left'?x0:x0+ww,z0,sd==='left'?x1-ww:x1,zb,BO); wc=c.room(sd==='left'?x1-ww:x0,z0,sd==='left'?x1:x0+ww,zb,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:o.wcK??(BO.light&&BO.light.k<.5?TRD.OFF:1.0),n:[1,1]}}); c.link(B,wc,{door:true,w:.75}); }   // (its bulb off when the back room's lights are)
  else B=c.room(x0,z0,x1,zb,BO);
  const dx=sd==='left'?x0+.72:x1-.72; c.link(F,B,{at:dx,door:o.doorCol??true,w:.86});
  return {F,B,wc,sd,e,xs:sd==='left'?x0:x1,zb,dx,lx,dw,W,D}; };
// a run of counter pieces across the back of the shop floor, from the far wall towards the staff end, with the floor behind
// it for whoever serves (o.back) and a gap at the staff end (o.gap) to get round (o.from 'staff': from that gap outwards instead, which
// is what happens anyway when the run would leave more than 1.6 m open at the staff end; o.from 'wall' never). parts: [{kind, w, ...piece options}];
// a part that does not fit is left out. Returns the pieces placed, wall end first
TRD.run=(c,P,parts,o={})=>{ const R=c.R(P.F),gap=o.gap??1.05,d=o.d??.6,z=R.z0+WALL_T/2+(o.back??1.15)+d/2,fr=o.from==='staff',s=(P.sd==='left')!==fr?-1:1,out=[]; let x=fr?(P.sd==='left'?R.x0+gap:R.x1-gap):P.sd==='left'?R.x1-.05:R.x0+.05,room=R.x1-R.x0-gap-.1;
  if(!o.from){ let tot=0,rm=room; for(const p of parts) if(p.w<=rm+1e-6){ tot+=p.w; rm-=p.w; } if(room-tot>1.6) return TRD.run(c,P,parts,{...o,from:'staff'}); }
  for(const p of parts){ if(p.w>room+1e-6) continue; const {kind,...q}=p,it=c.tryPut(kind,x+s*p.w/2,z,0,{...q,d:p.d??d}); if(it){ out.push(it); x+=s*p.w; room-=p.w; } } return out; };
// where shelving down side wall s can start: from the back wall when the counter run (pieces) leaves that side clear, else (and always on the
// staff door's side, where the way to it runs) just in front of the counter (zf)
TRD.z0of=(c,P,run,s,zf)=>{ const F=c.R(P.F); if(s===P.sd) return zf+.1; if(!run.length) return F.z0+.1; const xa=min(...run.map(q=>q.x-q.o.w/2)),xb=max(...run.map(q=>q.x+q.o.w/2)); return (s==='left'?xa-F.x0:F.x1-xb)>1.7?F.z0+.1:zf+.1; };
// pieces along the shop's back wall beyond the far end of the counter run (gap metres clear of it for the customers at it)
TRD.backRest=(c,P,run,kind,o={},gap=1.0,n=3)=>{ if(!run.length) return []; const F=c.R(P.F),Lw=F.x1-F.x0,xa=min(...run.map(q=>q.x-q.o.w/2)),xb=max(...run.map(q=>q.x+q.o.w/2)),[fa,fb]=xa-F.x0>F.x1-xb?[0,(xa-gap-F.x0)/Lw]:[(xb+gap-F.x0)/Lw,1];
  return fb-fa>(o.w||1.2)/Lw?c.along(kind,P.F,'back',{gap:.05,from:fa,to:fb,max:n},o):[]; };
// a free place to stand in front of a piece (d metres out, nudged sideways), or null
// (apart: also clear of the uses by that much, see TRD.clear)
TRD.before=(c,it,d=.5,dxs=[0,.3,-.3,.55,-.55],apart=0,ok=null)=>{ if(!it) return null; for(const dd of [d,d+.2,d-.1]) for(const dx of dxs){ const [x,z]=c.at(it,dx,(it.o.d??it.F.d??.5)/2+dd); if(c.canStand(x,z,.26)&&(!apart||TRD.clear(c,x,z,apart))&&(!ok||ok(x,z))) return [x,z]; } return null; };
// someone browsing at a piece leaves room to get past behind them (else two of them back to back, or one in a narrow aisle, wall it off)
TRD.passable=(c,x,z,it)=>{ const sx=sin(it.yaw),sz=cos(it.yaw); return [.5,.62,.75].some(d=>c.canWalk(x+sx*d,z+sz*d,.22)); };
// clear of the things you can use: no use but a seat within d metres and nobody already standing there. Whoever stands on top of
// a use wins the prompt from it, so customers keep to the gaps between the uses (which are all made before the people)
TRD.clear=(c,x,z,d=.85)=>!c.uses.some(u=>!u.seat&&hypot(u.x-x,u.z-z)<d)&&!c.npcs.some(q=>hypot(q.x-x,q.z-z)<.6)&&TRD.talkable(c,x,z);
// and somewhere to talk to them from: floor you can get to from the door (the engine's walk grid, kept while no furniture comes or goes),
// 0.6 or 0.85 m from x,z, where facing them they beat every use in reach at the prompt (the engine's own pickScore; a use wins a tie).
// Else, in a pocket behind a counter or tucked behind a use, they are the audit's "can never be picked"
TRD.reach=c=>{ const k=c.items.length,l=c.items[k-1],q=c._trdR; if(q&&q.k===k&&q.l===l) return q; const {g,R}=c.reachAll(); return c._trdR={k,l,g,R}; };
TRD.talkable=(c,x,z)=>{ const {g,R}=TRD.reach(c),on=(px,pz)=>{ const i=floor((px-g.X0)/g.S),j=floor((pz-g.Z0)/g.S); return i>=0&&j>=0&&i<g.nx&&j<g.nz&&R[j*g.nx+i]; };
  for(const r of [.6,.85]) for(let k=0;k<12;k++){ const a=k*TAU/12,px=x+sin(a)*r,pz=z+cos(a)*r; if(!on(px,pz)||!c.canWalk(px,pz,.22)) continue; const fx=(x-px)/r,fz=(z-pz)/r,su=pickScore(r,x-px,z-pz,fx,fz,false);
    if(!c.uses.some(u=>{ if(u.seat) return false; const ex=u.x-px,ez=u.z-pz,e=hypot(ex,ez); return e<=(u.r||1.25)&&pickScore(e,ex,ez,fx,fz,false)<=su; })) return true; } return false; };
// customers browsing: standing in front of some of these pieces, facing them
// (in the gaps between the uses; still short, as in a narrow shop where every piece has its use in front of it, a step further back)
// (each customer opens with a line nobody else in the shop is already saying: their lines turned round to start at a fresh one)
TRD.fresh=(c,L)=>{ if(!Array.isArray(L)||L.length<2) return L; const used=new Set(c.npcs.map(q=>Array.isArray(q.lines)?q.lines[0]:null)),k0=floor(R()*L.length); for(let j=0;j<L.length;j++){ const k=(k0+j)%L.length,T=k?L.slice(k).concat(L.slice(0,k)):L; if(!used.has(T[0])) return T; } return L; };
// (and they say that line first, then go round in order: left to itself, talking starts each person at a random line, so two customers sharing a pool could still open alike)
TRD.say=p=>{ const L=p.lines; if(!L||!L.length) return; p.li=((p.li??-1)+1)%L.length; const s=typeof L[p.li]==='function'?L[p.li]():L[p.li]; UI.say(p.role||'',s,3400); };
TRD.who=(c,q)=>q&&Array.isArray(q.lines)&&q.lines.length>1&&!q.menu&&!q.talk?{...q,lines:TRD.fresh(c,q.lines),talk:TRD.say}:q;
TRD.browse=(c,items,n,o)=>{ const out=[],L=items.filter(Boolean),put=(it,p)=>{ const q=typeof o==='function'?o(out.length):o; out.push(c.npc({role:'Customer',pose:'stand',...TRD.who(c,q),x:p[0],z:p[1],yaw:atan2(it.x-p[0],it.z-p[1])+c.rr(-.25,.25)})); };
  for(let i=0;i<L.length&&out.length<n;i++){ const it=L[(i+c.ri(0,L.length-1))%L.length],w=it.o.w??it.F.w??1,ok=(x,z)=>TRD.passable(c,x,z,it),p=TRD.before(c,it,.48,[0,.3,-.3,.55,-.55,w/2,-w/2,w/2+.3,-w/2-.3],.85,ok); if(p) put(it,p); }
  for(let i=0;i<L.length&&out.length<n;i++){ const it=L[i],w=it.o.w??it.F.w??1,ok=(x,z)=>TRD.passable(c,x,z,it),p=TRD.before(c,it,.48,[w/2+.3,-w/2-.3,.55,-.55,w/2,-w/2],.62,ok)||TRD.before(c,it,.9,[.55,-.55,0,w/2,-w/2,.3,-.3],.62,ok); if(p) put(it,p); }
  return out; };
// a short queue at a counter (lx: the till along it), in the nearest lane along the counter that keeps clear of the uses on it;
// with none, waiting a step back from the till
TRD.queue=(c,it,lx,n,o)=>{ const out=[]; if(!it) return out; const hd=(it.o.d??.6)/2,w=it.o.w??1,ok=(x,z,d)=>c.canStand(x,z,.26)&&TRD.clear(c,x,z,d); let z0=hd+.55;
  let lane; for(const d of [.8,.62]){ lane=[0,.85,-.85,.6,-.6,1.1,-1.1].map(a=>lx+a).find(x=>abs(x)<=w/2+.4&&ok(...c.at(it,x,z0),d)); if(lane!==undefined) break; }
  if(lane===undefined&&ok(...c.at(it,lx,hd+1.05),.5)){ lane=lx; z0=hd+1.05; } if(lane===undefined) return out;
  for(let i=0;i<n;i++){ const [x,z]=c.at(it,lane+c.rr(-.04,.04),z0+i*.72); if(!ok(x,z,.5)) break; const q=typeof o==='function'?o(i):o; out.push(c.npc({role:'Customer',pose:'stand',...TRD.who(c,q),x,z,yaw:it.yaw+PI})); } return out; };
// something standing on top of a piece (a till, a machine, a radio): put at local px,pz on it, at its height
TRD.on=(c,it,kind,px,pz,o={})=>{ if(!it) return null; const [x,z]=c.at(it,px,pz); return c.put(kind,x,z,it.yaw+(o.turn||0),{...o,y:(it.o.h??it.F.h??1)+(o.dy||0)}); };
// a use on the customer's side of a counter piece, at local px along it
TRD.over=(c,it,px,label,lines,o={})=>{ if(!it) return null; const [x,z]=c.at(it,px,(it.o.d??.6)/2+.45); return VL.look(c,x,z,label,lines,{it,r:1.15,...o}); };
// hang a flat piece on the first wall spot that someone can stand in front of; with a label, a look use in front of it
// (uo.apart: not within that many metres of a use already there, so that it is never the one that loses at the prompt)
TRD.hangLook=(c,kind,room,tries,y,o,label,lines,uo={})=>{ const {apart,...lo}=uo; for(const [s,t] of tries){ const it=c.hang(kind,room,s,t,y,o); if(!it) continue; const p=[.55,.85].map(d=>VL.front(c,it,d)).find(([x,z])=>c.canWalk(x,z,.22));
  if(!p||apart&&c.uses.some(u=>hypot(u.x-p[0],u.z-p[1])<apart)){ c.drop(it); continue; } if(label) VL.look(c,p[0],p[1],label,lines,{it,r:1.3,...lo}); return it; } return null; };
// a look use at the first of these spots round a piece (its own [dx,dz]) that you can stand at, clear of the other uses and of the places
// in o.avoid (seats someone may sit in: a person there always wins the prompt); else the first you can stand at
TRD.lookSpot=(c,it,label,lines,offs,o={})=>{ if(!it) return null; const {avoid=[],...lo}=o,P=offs.map(([dx,dz])=>c.at(it,dx,dz)),walk=([x,z])=>c.canWalk(x,z,.22);
  const p=P.find(q=>walk(q)&&!c.uses.some(u=>hypot(u.x-q[0],u.z-q[1])<.8)&&!avoid.some(a=>hypot(a[0]-q[0],a[1]-q[1])<.75))||P.find(walk)||P[0]; return VL.look(c,p[0],p[1],label,lines,{it,...lo}); };
// a few pieces along the walls of a room from a list of [side, t] tries (stops at n)
TRD.walls=(c,kind,room,tries,o={},n=1)=>{ const out=[]; for(const [s,t] of tries){ if(out.length>=n) break; const it=c.fit(kind,room,s,t,typeof o==='function'?o(out.length):o); if(it) out.push(it); } return out; };
// shelving down a side wall of the shop floor, from just in front of the counter (za) to short of the street (zb)
TRD.sideRun=(c,room,side,za,zb,o)=>{ const out=[],w=o.w||1.2,R=c.R(room); for(let z=za+w/2;z<=zb-w/2+1e-6;z+=w+.04){ const t=VL.tOf(c,room,side,side==='left'?R.x0:R.x1,z),it=c.fit(o.kind||'shelf',room,side,t,o); if(it) out.push(it); } return out; };
// down a side wall ('left' / 'right') of a room from z=za towards z=zb (either way): pieces taken from a list in turn, each
// {kind, w, ...options, above:{kind, y, o}} (something hung on the wall over it), or {w, fn:(t,side)=>piece or null} for a bay that places
// itself; a piece that will not fit is skipped, and the run carries on past whatever was in the way (a window, a door, a piece
// already there) to the end of the wall.
// (No check that a piece cuts the room off unless o.keep: these stand against a side wall; the sweep audits every instance)
TRD.seq=(c,room,side,za,zb,list,o={})=>{ const out=[],R=c.R(room),dir=zb>za?1:-1,X=side==='left'?R.x0:R.x1,n=o.max??99; let z=za,i=o.i0||0,miss=0;
  while(out.length<n&&miss<(o.miss??64)){ const p=list[i%list.length],w=p.w||1; if((zb-(z+dir*w))*dir<-1e-6) break; i++;
    const {kind,above,fn,...q}=p,t=VL.tOf(c,room,side,X,z+dir*w/2),it=fn?fn(t,side):c.fit(kind,room,side,t,{keep:o.keep??false,...q}); if(it){ out.push(it); if(above) it.up=VL.above(c,it,above.kind,above.y,above.o||{}); z+=dir*(w+(o.gap??.08)); miss=0; } else { z+=dir*.25; miss++; } }
  return out; };
// a flat strip in the plane z (facing +z) from x0,y0 to x1,y1, w wide: a blade, a handle, a key on a board
TRD.slab=(m,x0,y0,x1,y1,w,z,M)=>{ let dx=x1-x0,dy=y1-y0; const L=hypot(dx,dy)||1; dx/=L; dy/=L; const px=-dy*w/2,py=dx*w/2; m.q([x0-px,y0-py,z],[x1-px,y1-py,z],[x1+px,y1+py,z],[x0+px,y0+py,z],M); };
// a ring in the plane z (scissor handles, key bows)
TRD.ring=(m,x,y,r,w,z,M,n=7)=>{ for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; TRD.slab(m,x+r*cos(a),y+r*sin(a),x+r*cos(b),y+r*sin(b),w,z,M); } };
// a low stand either side of the street door, under the shop window (it must stay below the sill)
TRD.window=(c,room,kind,o={},max=2)=>{ const out=[],d0=c.doors[0]; if(!d0) return out; const R=c.R(room),hw=d0.w/2+.35,w=o.w||1.0;
  for(const [a,b] of [[R.x0+.1,d0.lx-hw],[d0.lx+hw,R.x1-.1]]){ if(out.length>=max) break; const L=b-a; if(L<w*.8) continue; const ww=min(w,L),sg=a<d0.lx?-1:1; for(const k of [.6,-.6]){ const x=(a+b)/2+sg*(L-ww)/2*k,it=c.fit(kind,room,'front',VL.tOf(c,room,'front',x,R.z1),{...o,w:ww,keep:false}); if(it){ out.push(it); break; } } } return out; };
// low pieces under the side windows of the shop floor (P.F) from in front of the counter (zf) to the street: o.h is set from the sill (at most hmax;
// none where the sill is below what hmin allows), stepping along the wall so they go where the glass is
TRD.underWin=(c,P,zf,kind,o,hmax=.72,hmin=.44,n=3)=>{ const F=c.R(P.F),out=[],w=o.w||1,L=F.z1-F.z0; for(const s of ['left','right']){ const hs=c.holesOn(P.F,s).holes.filter(q=>q.v0>.1); if(!hs.length) continue;
  const h=min(hmax,min(...hs.map(q=>q.v0))+.2); if(h<hmin) continue; const X=s==='left'?F.x0:F.x1,ta=VL.tOf(c,P.F,s,X,zf+.1),tb=VL.tOf(c,P.F,s,X,F.z1-.3); let k=0;
  for(let t=min(ta,tb)+(w/2+.1)/L;t<=max(ta,tb)-(w/2+.1)/L&&k<n;t+=.25/L){ const it=c.fit(kind,P.F,s,t,{...o,h}); if(it){ out.push(it); k++; t+=(w+.2)/L; } } } return out; };
// the light in a room by the state of the shop: open, someone about (staff before or after hours), shut (switched off: only the
// glow of the street and a fridge or two, so that after dark a shut shop reads as shut)
TRD.OFF=.05;
TRD.k=(on,staff,k=1.35)=>on?k:staff?k*.6:TRD.OFF;
// out of hours the lights are on only where somebody is working: a room with nobody in it is dark (its WC with it)
TRD.lightsFollow=c=>{ if(c.isOpen) return; const who=new Set(c.npcs.map(q=>c.roomAt(q.x,q.z)?.id)); for(const r of c.rooms) if(r.light&&(r.light.k??1.5)>=.45&&!who.has(r.id)) r.light={...r.light,k:TRD.OFF}; };
// someone at work at a piece (standing in front of it, facing it); null when there is no floor there
TRD.worker=(c,it,o,d=.42,dxs=[0,.25,-.25])=>{ if(!it) return null; const p=TRD.before(c,it,d,dxs); if(!p) return null; return c.npc({pose:'work',...o,x:p[0],z:p[1],yaw:it.yaw+PI}); };
// a person somewhere free in a room (an area within it), facing yaw (or any way)
// one of each of these on the walls (VL.decor picks with replacement, and a small room with two clocks looks like a mistake); then perhaps a plant
TRD.hangs=(c,room,kinds,o={})=>{ for(const k of kinds) VL.decor(c,room,{n:1,hang:[k],plant:false}); if(o.plant) VL.decor(c,room,{n:0,plant:true,plantP:o.plantP}); };
TRD.someone=(c,room,o,area)=>{ const p=VL.spot(c,room,area); if(!p) return null; return c.npc({pose:'stand',yaw:c.rr(-PI,PI),...o,x:p[0],z:p[1]}); };
// a disc on a horizontal axis (along x, or along z with az): a grinding wheel, a dial, a reel
TRD.disc=(m,x,y,z,r,t,n,M,az=false)=>{ const P=(u,a)=>az?[x+r*cos(a),y+r*sin(a),z+u]:[x+u,y+r*cos(a),z+r*sin(a)]; m.tube(az?[x,y,z-t/2]:[x-t/2,y,z],az?[x,y,z+t/2]:[x+t/2,y,z],r,n,M);
  for(const s of [-1,1]){ const C=az?[x,y,z+s*t/2]:[x+s*t/2,y,z]; for(let i=0;i<n;i++){ const A=P(s*t/2,i/n*TAU),B=P(s*t/2,(i+1)/n*TAU); m.tri(A,B,C,M); m.tri(B,A,C,M); } } };
// a knife lying flat, the end of its handle at x,z, pointing along yaw (0: towards +z), the blade L long
TRD.knife=(m,x,y,z,yw,L,r)=>{ const s=sin(yw),k=cos(yw),H=fc([0x2a1a12,0x6b4630,0x1c1c1e,0xc9b28a][floor(r()*4)]);
  m.box(x+s*.05,y,z+k*.05,.011,.016,.05,H,yw,63); m.box(x+s*.103,y,z+k*.103,.014,.013,.004,FM.brass,yw,63); m.box(x+s*(.106+L/2),y,z+k*(.106+L/2),.015,.004,L/2,FM.chrome,yw,63); };
// the books on a counter after hours: a ledger, a pencil, a cold cup of tea (x,z on top of it, y its height)
TRD.books=(c,it,px=0)=>{ if(!it) return; const [x,z]=c.at(it,px,-.05),h=(it.o.h??it.F.h??1)+.004,y=it.yaw; c.build(m=>{ m.box(x,h,z,.15,.02,.11,fc(0x2a3a5a),y,63); m.box(x,h+.02,z,.14,.003,.1,FM.paper,y,16); m.box(x+.2,h,z+.02,.004,.004,.08,fc(0xd9a62e),y+.4,63); const [tx,tz]=c.at(it,px-.28,.05); m.cyl(tx,h,tz,.04,.035,.08,8,FM.white); }); };

// ---------------------------------------------------------------- what the trades wear
// the town's tops without the one the colour of skin, and its outfits without the ones that are only a hat and sunglasses
TRD.TOPS=[0xc9502f,0x2f6f73,0xe9dcc2,0x3d4d6a,0xd9a62e,0x6d7f4a,0x8a3f4a,0x2b2b2d,0xf2efe6,0x5a4a6a,0x9cb8b0];
TRD.WEAR=[['trouser','hairS','sleeve'],['trouser','hairL','sleeve'],['skirt','hairL','sleeve'],['trouser','cap','hairS','sleeve'],['skirt','bun','pack','sleeve'],['trouser','beanie','sleeve','jacket'],
  ['trouser','hairS','jacket','sleeve'],['trouser','bun','sleeve','jacket'],['trouser','hairS','pack','sleeve'],['skirt','hairS','jacket','sleeve'],['trouser','hairL','jacket','sleeve'],['skirt','bun','sleeve','jacket']];
Object.assign(PEDLOOK,{
  // customers: dressed for going to the shops (sleeves, something on the legs, a coat as often as not, in a sober colour)
  trd_civvy:()=>makeLook({top:pick(TRD.TOPS,R),acc:pick([0x2b2b2d,0x3d4d6a,0x4a4136,0x2f4a3a,0x5a4a6a,0x6b4a35,0x5a2f2a,0x8a7a63],R),wear:pick(TRD.WEAR,R)}),
  trd_cutler:()=>makeLook({top:0xe9e4d8,bot:0x2b2b2d,shoe:0x15130f,acc:pick([0x243a30,0x2a2a2e,0x3a2a24],R),wear:['trouser','jacket','sleeve',R()<.6?'hairS':'bun'],s:rr(.96,1.04,R)}),
  trd_apprentice:()=>makeLook({top:pick([0x6a6458,0x3f4a52,0x5a4a3a],R),bot:0x2e3440,shoe:0x1b1817,acc:0x4a3c30,wear:['trouser','waist','sleeve',R()<.5?'cap':'hairS']}),   // in a leather apron
  // tradesmen in for nails and timber: work jackets, a beanie or a cap (customers, so no apron)
  trd_trades:()=>makeLook({top:pick([0x5a6a4a,0x3f4a52,0x7a5a3a,0x8a3f2a,0x6a6458],R),bot:pick([0x3a3f46,0x4a4136,0x2e3440],R),shoe:0x2a2320,acc:pick([0x2b2b2d,0x3a3f46,0x4a3c30,0x2f4a3a],R),wear:pick([['trouser','sleeve','jacket','beanie'],['trouser','sleeve','cap'],['trouser','sleeve','jacket','hairS']],R)}),
});

// ================================================================ knives: a cutler's. Blades under glass, the big wheel, the grinding shop
FURN.trd_knifecase={w:1.3,d:.6,h:1.0,front:.6,build(m,o,it,c){ const w=o.w||1.3,d=o.d||.6,W=fc(o.col||FM.walnut),r=rg(c),G=fc(o.baize||0x1f4a38),y=.84,hw=w/2,hd=d/2;
  m.box(0,0,0,hw,y,hd,W,0,31); for(const s of [-1,1]) m.box(0,.1,s*(hd+.001),hw-.05,y-.2,.004,fc(mulc(W.c,.8)),0,s>0?1:2); m.box(0,y,0,hw-.015,.006,hd-.015,G,0,16);
  const n=max(2,floor((w-.12)/.16)); for(let i=0;i<n;i++) for(const z of [-.25,-.0]){ if(r()<.1) continue; TRD.knife(m,-hw+.06+(i+.5)*(w-.12)/n,y+.008,z,(r()-.5)*.2,.08+r()*.09,r); }
  // the glass: a clear lid, front, back and ends in a chrome frame
  for(const s of [-1,1]){ m.box(0,y+.13,s*(hd-.008),hw,.012,.008,FM.chrome,0,63); m.box(s*(hw-.008),y+.13,0,.008,.012,hd,FM.chrome,0,63); m.box(0,y,s*(hd-.006),hw,.012,.006,FM.chrome,0,63); }
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*(hw-.008),y,b*(hd-.008),.008,.142,.008,FM.chrome,0,15);
  m.box(0,y+.138,0,hw-.008,.004,hd-.008,FM.clear,0,63); for(const s of [-1,1]){ m.box(0,y+.012,s*(hd-.008),hw-.012,.118,.003,FM.clear,0,3); m.box(s*(hw-.008),y+.012,0,.003,.118,hd-.012,FM.clear,0,12); }
  if(o.card!==false){ m.q([-.07,y+.008,hd-.06],[.07,y+.008,hd-.06],[.07,y+.07,hd-.1],[-.07,y+.07,hd-.1],FM.paper); } },light:o=>o.on===false?[]:[[0,0,.98,.12,'cool',.7]]};
// a tall cabinet: knives standing in slotted racks on three shelves against green baize, behind a brass-framed glass door
FURN.trd_knifecab={w:.9,d:.4,h:1.9,front:.45,build(m,o,it,c){ const w=o.w||.9,W=fc(o.col||FM.walnut),r=rg(c),hw=w/2;
  m.box(0,0,0,hw,.8,.2,W); m.box(0,.8,-.17,hw,1.08,.03,W); for(const s of [-1,1]) m.box(s*(hw-.02),.8,0,.02,1.08,.2,W); m.box(0,1.88,0,hw,.02,.2,W,0,63); m.box(0,.82,-.139,hw-.04,1.04,.002,fc(0x1f4a38),0,1);
  for(let i=0;i<3;i++){ const y=.82+i*.35; m.box(0,y,0,hw-.04,.012,.18,FM.pale,0,16); m.box(0,y+.012,-.06,hw-.06,.05,.03,FM.dark);
    for(let x=-hw+.1;x<hw-.08;x+=.075+r()*.04){ if(r()<.1) continue; const L=.12+r()*.1; m.box(x,y+.062,-.06,.01,.05,.008,fc([0x2a1a12,0x6b4630,0x1c1c1e,0xc9b28a][floor(r()*4)])); m.box(x,y+.112,-.06,.013+r()*.006,L,.002,FM.chrome,0,15); } }
  const B=FM.brass; for(const [x,hx] of [[-hw+.03,.012],[hw-.03,.012]]) m.box(x,.82,.205,hx,1.04,.008,B,0,15); m.box(0,.82,.205,hw-.03,.012,.008,B,0,31); m.box(0,1.85,.205,hw-.03,.012,.008,B,0,31); m.box(0,.832,.205,hw-.042,1.018,.002,FM.clear,0,3);
  m.box(hw-.08,1.25,.215,.008,.12,.01,B,0,63); m.box(0,.1,.201,hw-.05,.62,.004,fc(mulc(W.c,.85)),0,1); m.box(0,.72,.202,.03,.02,.006,B,0,1); }};
// knives hanging on magnetic strips on a walnut board (hang it)
FURN.trd_knifewall={w:1.4,d:.05,h:.9,col:false,build(m,o,it,c){ const w=o.w||1.4,h=o.h||.9,r=rg(c),W=fc(o.col||FM.walnut); m.box(0,0,-.01,w/2,h,.014,W,0,63);
  for(let j=0;j<3;j++){ const y=h-.12-j*.3; m.box(0,y,.008,w/2-.06,.035,.008,FM.dgrey,0,63);
    for(let x=-w/2+.12;x<w/2-.08;x+=.075+r()*.05){ if(r()<.1) continue; const L=.08+r()*.1; m.box(x,y+.03,.022,.009,.07,.007,fc([0x2a1a12,0x6b4630,0x1c1c1e][floor(r()*3)]),0,63); m.box(x,y+.03-L,.02,.012+r()*.008,L,.002,FM.chrome,0,63); } } }};
// the sharpening wheel: a big stone turning through a trough of grey water on a cast-iron stand, the motor at its side
FURN.trd_whetstone={w:.9,d:.6,h:1.25,front:.6,build(m,o){ const I=FM.iron,S=fc(0x8d8f8a,'STONE'),Wt=fc(0x4a5a5a,'GLOSS',{a:.6});
  for(const s of [-1,1]){ m.tube([s*.34,0,-.22],[s*.28,.6,-.04],.03,5,I); m.tube([s*.34,0,.22],[s*.28,.6,.04],.03,5,I); }
  m.box(0,.55,0,.32,.08,.22,I); m.box(0,.63,0,.26,.14,.2,fc(0x5a4a3a)); m.box(0,.765,0,.24,.004,.18,Wt,0,16);
  TRD.disc(m,0,.93,0,.3,.13,18,S); m.tube([-.36,.93,0],[.36,.93,0],.025,6,FM.steel); TRD.disc(m,.27,.93,0,.11,.16,10,fc(0x2f5a4e,'GLOSS',{a:.3}));
  m.box(0,1.12,-.1,.09,.07,.16,I,0,63); m.box(-.2,.83,.24,.13,.02,.06,FM.pine,0,63); m.box(-.33,.6,.2,.03,.25,.03,I); }};
// a bench grinder on a pedestal: two wheels in their guards, a water pot, the wall behind it scorched
FURN.trd_grinder={w:.62,d:.5,h:1.3,front:.6,build(m,o){ const I=FM.iron,G=fc(0x2f5a4e,'GLOSS',{a:.3}); m.box(0,0,0,.2,.04,.2,I); m.box(0,.04,0,.07,.86,.07,I); m.box(0,.9,0,.12,.03,.12,I);
  m.tube([-.1,1.05,0],[.1,1.05,0],.09,10,G); for(const s of [-1,1]){ TRD.disc(m,s*.2,1.05,0,.1,.04,14,fc(s<0?0x9a9a92:0x6a6a64,'STONE')); m.box(s*.2,1.05,-.05,.035,.11,.06,I); }
  m.cyl(.22,.93,.12,.05,.05,.1,8,FM.steel,false); m.box(0,.93,-.24,.28,.35,.005,fc(0x1c1a18),0,1); }};
// a low stand for the window: knife blocks, a chopping board, a pair of scissors on a cloth
FURN.trd_knifewin={w:1.0,d:.5,h:.55,build(m,o,it,c){ const w=o.w||1.0,W=fc(o.col||FM.walnut),r=rg(c); m.box(0,0,0,w/2,.42,.24,W); m.box(0,.42,0,w/2-.02,.01,.22,fc(0x1f4a38),0,16);
  for(let x=-w/2+.18;x<w/2-.15;x+=.36){ m.box(x,.43,-.02,.09,.16,.07,fc(r()<.5?0x6b4630:0xb08355),-.25); for(let i=0;i<4;i++) m.box(x-.05+i*.033,.59,-.04,.006,.05,.012,fc(0x1c1c1e),-.25,63); }
  m.box(.05,.43,.12,.2,.02,.08,FM.pale,.15,63); TRD.knife(m,-.2,.45,.08,1.4,.12,r); }};
Object.assign(PEDLOOK,{ trd_cutlerA:()=>PEDLOOK.trd_cutler() });
TRD.KN={
  bought:['He wraps it in the sports pages, blade folded inside the football, and tells you to mind your fingers.', 'He sights down the blade like a rifle, nods to it, and only then lets it go.', 'Brown paper, string, and “SHARP” written on the parcel in case you forget.'],
  cutler:['A blunt knife is the dangerous one. It slips. A sharp knife does exactly what you tell it, which is a different problem.','I sell knives for onions, bread, fish and string. If you want one for anything else, the door is behind you.',
    'That one’s from the mainland. That one’s island steel, made from an old ferry. You can taste the ferry.','Don’t run your thumb along the edge. Everyone does. Everyone then goes next door for a plaster.',
    'Forty years at the wheel. I still have all my fingers. Two of them are a bit sideways, but they report for work.','A good knife will outlive you, if you never put it in the dishwasher. Nobody ever has a good knife for long.',
    'Hold it like a pen. Unless you hold a pen like a villain in a play. Then hold it like a spoon.'],
  shut:['We’re shut. I’m only oiling the blades. They sulk if they go dry.','Come back at nine. Everything sharp will still be here. So will I, sharpish.','I don’t sell knives after dark. It isn’t a rule. It’s manners.','The till’s counted. Mostly coins and a button somebody tried to pay with.'],
  cust:['I need a knife for a fish. The fish is very big and very determined.','He let me hold the cleaver. I feel I’ve been given a responsibility.','My husband sharpens our knives on the back step. That’s why I’m here.',
    'I came in for a bread knife. He’s been explaining steel to me for twenty minutes. I’ve learned so much. I would like to leave.','They all look the same to me. He says that’s the trouble with me.','I’m a chef. These are my tools. That one is my favourite child.'],
  appr:['Three years I’ve been here. Last week he let me sharpen a spoon.','Mind the sparks. They’re hotter than they look, and they look very hot.','He says I’ll be ready to sell a knife when I can hear the edge. So far I can hear the radio.','Every blade goes past the wheel, the stone, the strop and him, in that order. He’s the hardest.'],
  cases:['Knives laid out on green baize like guests at a very quiet wedding.','A filleting knife so thin you can almost see the baize through it.','A card under a cleaver: “FOR BONES. NOT FOR ARGUMENTS.”','Price tags tied on with string, written in a hand that has never once been in a hurry.'],
  cab:['Knives stand in slotted racks, every edge facing the same way, like a choir waiting for the note.','A pair of tailor’s shears, a pair of kitchen scissors and a pair of something nobody can explain.','On the bottom shelf, a whetstone worn into a saddle by somebody who knew exactly what they were doing.'],
  wall:['A wall of blades on magnetic strips, sorted by size, then by temper, then by how they look at you.','Every knife on the wall points the same way. Nobody has ever seen them move.','Up at the top, out of reach: a cleaver the size of a door sign, tagged “NOT FOR SALE. NOT FOR YOU.”'],
  sign:['A sign by the till: “WE DO NOT SELL KNIVES FOR FIGHTING. WE SELL KNIVES FOR ONIONS.”','Underneath, smaller: “If you are buying a knife for a duel, buy a better friend.”','“Sharpening while you wait. Waiting while you sharpen: extra.”'],
  paper:['You draw the test blade through a sheet of newspaper. It parts without a sound, headline and all.','The knife goes through the paper like gossip through a ferry queue.','A sheet of tissue hung from a clip. The knife cuts it in the air. You feel very slightly dangerous.'],
  sharpen:['You haven’t got a knife on you, so he sharpens your pencil on the big wheel. It is now the best pencil on the island.','You hand over your door key. He sharpens it anyway. It now opens doors very decisively.',
    'He takes your penknife, gives it twenty seconds on the wheel and a long look of disappointment. It comes back sharper than you deserve.','Sparks fly. He hands it back wrapped in newspaper, as if it might get ideas.'],
  wheel:['The big wheel stands in its trough of grey water. It turns one way only, and only for him.','A drip runs off the stone into the trough. Even at rest, it sounds like it is concentrating.'],
  grinder:['A grinding wheel with a groove worn in it the exact shape of forty years.','Sparks have scorched a black fan on the wall behind it. Nobody has painted over it. It’s part of the business now.','A pot of water stands by the grinder for the blades. And, judging by the plasters, the occasional finger.'],
  blocks:['Knife blocks with every slot filled, which is how you know nobody has used them yet.','A jar of sharpening steels standing to attention.','A stack of chopping boards, end grain, heavier than a small dog and better behaved.'],
  drawer:['Whetstones wrapped in brown paper, graded coarse to fine and labelled in pencil: “ROUGH”, “LESS ROUGH”, “POLITE”.','A drawer of corks for knife points. Hundreds of them. He must have drunk none of the wine.','A drawer of oyster knives, all short, all blunt at the tip, all waiting for October.','Brown paper, string and a ledger of every blade sold since nineteen fifty-two.'],
  wait:['He said twenty minutes. That was the first knife. I brought six.','I’m waiting for my cleaver. It’s been in the family longer than I have.','You can hear it from here: the stone, the water and him humming the same three notes.'],
  handles:['Rough handles of oak, horn and something that used to be a piano key, waiting for their blades.','A bucket of blanks with chalk marks: “CHEF”, “FISH”, “BREAD” and, on one, “DON’T”.'],
};
TRD.knSharpen=(c,it)=>()=>{ if(it){ const [x,z]=c.at(it,0,.2),[wx,wy,wz]=c.wp(x,z,.95); fx.sparks(wx,wy,wz,14); } sfx.clank?.(undefined,0,0,.3); UI.say('',pick(TRD.KN.sharpen,R),4400); };
TRD.knMenu=(c,wheel)=>VL.menu(c.name||'Good Knives','Kitchen knives, tools and sharpening. Nothing for fighting. Ask somewhere else, then don’t.',[
  VL.buy('Have something sharpened',4,'While you wait. The sparks are free.',()=>{ TRD.knSharpen(c,wheel)(); return ''; }),
  ...TRD.goods(TRD.KN.bought,[['Paring knife',14,'Small, sharp and short-tempered',()=>'Wrapped in brown paper and handed over handle first, as is proper'],['Cook’s knife',48,'Twenty centimetres of good intentions',()=>'He makes you promise to dry it by hand. You promise. He does not believe you.'],
    ['Bread knife',22,'Saws through a loaf, never through an argument'],['Filleting knife',30,'Bends so the fish doesn’t have to'],['Oyster knife',11,'Short, blunt at the tip and very persuasive'],['Pocket whetstone',9,'For keeping an edge between visits',()=>'A little grey stone in a tin. It is heavier than it has any right to be.']])]);
// a low chest of shallow drawers (a plan chest): what the drawers hold is anybody's guess. Knife block, boards and spoons on top
FURN.trd_chest={w:1.2,d:.5,h:.95,front:.5,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.5,W=fc(o.col||FM.walnut),r=rg(c),hw=w/2;
  m.box(0,0,0,hw,.92,d/2,W); m.box(0,.92,0,hw+.01,.03,d/2+.01,FM.dark,0,63); const D=fc(mulc(W.c,1.12));
  for(let j=0;j<4;j++){ const y=.08+j*.21; for(const s of [-1,1]){ m.box(s*hw/2,y,d/2+.004,hw/2-.025,.18,.006,D,0,63); m.box(s*hw/2,y+.08,d/2+.012,.05,.018,.01,FM.brass,0,63); } }
  if(o.top===false) return; const y=.95; m.box(-hw+.2,y,-.04,.09,.17,.07,fc(r()<.5?0x6b4630:0xb08355),-.2); for(let i=0;i<4;i++) m.box(-hw+.15+i*.034,y+.17,-.07,.007,.055,.013,fc(0x1c1c1e),-.2,63);
  for(let k=0;k<3;k++) m.box(.05,y+k*.022,0,.16-k*.02,.02,.11-k*.01,fc([0xc79a64,0xb08355,0x8a6646][k]),k*.12,63); m.cyl(hw-.14,y,.0,.05,.05,.14,8,fc(0xe8e0d0,'GLOSS',{a:.3}));
  for(let i=0;i<4;i++) m.box(hw-.14+(i-1.5)*.02,y+.1,(i%2-.5)*.02,.008,.14,.008,FM.pale,i*.4,63); }};
// a pegboard of scissors and shears (hang it)
FURN.trd_shears={w:1.0,d:.04,h:.7,col:false,build(m,o,it,c){ const w=o.w||1.0,h=o.h||.7,r=rg(c); m.box(0,0,-.012,w/2,h,.012,fc(0xd8cdb4),0,63); frame2(m,0,0,.002,w+.02,h+.02,FM.dark,.016);
  for(let j=0;j<2;j++) for(let x=-w/2+.13;x<w/2-.1;x+=.16+r()*.05){ if(r()<.12) continue; const y=.14+j*.33,s=.8+r()*.5,col=fc([0x1c1c1e,0xa8402c,0xd2642a,0x2f5d8a][floor(r()*4)]),z=.006;
    TRD.slab(m,x-.022*s,y,x+.012*s,y+.2*s,.014,z+.002,FM.chrome); TRD.slab(m,x+.022*s,y,x-.012*s,y+.2*s,.014,z+.004,FM.chrome); TRD.ring(m,x-.032*s,y-.035,.022*s,.01,z+.006,col); TRD.ring(m,x+.032*s,y-.035,.022*s,.01,z+.006,col); } }};
// a display table: knife blocks, chopping boards, a jar of sharpening steels, a whetstone in its box, a card
FURN.trd_blocks={w:1.2,d:.7,h:.85,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.7,W=fc(o.col||FM.oak),r=rg(c),hw=w/2,y=.78;
  legs4(m,hw,d/2,y,.03,W); m.box(0,y,0,hw,.04,d/2,W,0,63); m.box(0,.12,0,hw-.04,.02,d/2-.04,W,0,63); for(let k=0;k<3;k++) m.box(-hw*.4,.14+k*.03,0,.2,.028,.14,fc([0xc79a64,0xb08355,0x8a6646][k]),k*.2,63);
  for(const [x,z,yw] of [[-hw+.22,-.12,.3],[.0,-.15,-.2]]){ m.box(x,y+.04,z,.1,.2,.075,fc(r()<.5?0x6b4630:0x2a2a2e),yw); for(let i=0;i<5;i++) m.box(x-.06+i*.03,y+.24,z-.02,.007,.06,.014,fc(i%2?0x1c1c1e:0x6b4630),yw,63); }
  for(let k=0;k<4;k++) m.box(hw-.2,y+.04+k*.02,.1,.18-k*.02,.018,.12-k*.012,fc([0xc79a64,0xd2b48a,0xb08355,0x8a6646][k]),.15*k,63);
  m.cyl(hw-.16,y+.04,-.2,.05,.05,.12,8,fc(0x3a3d3f,'GLOSS',{a:.3})); for(let i=0;i<4;i++) m.box(hw-.16+(i-1.5)*.018,y+.12,-.2+(i%2-.5)*.02,.006,.2,.006,FM.steel,i,63);
  m.box(.25,y+.04,.15,.11,.03,.045,fc(0x7a5638),0,63); m.box(.25,y+.07,.15,.09,.02,.03,fc(0x8d8f8a,'STONE'),0,63); m.q([-.08,y+.04,.3],[.08,y+.04,.3],[.08,y+.13,.26],[-.08,y+.13,.26],FM.paper); }};
VEN.knives={name:'Good Knives',door:'the cutler’s',ex:.8,hours:VL.open(9,18),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=18&&h<21,early=!open&&h>=8&&h<9,staff=late||early,{W,D}=c;
  const wall=TRD.sp(c,['green','oxblood','navy','cream'],2),P=TRD.plan(c,{share:.28,max:4.0,front:{name:'shop',floor:TRD.sp(c,['dark','oak','plank'],3),wall,light:{kind:'spot',col:'warm',k:TRD.k(open,staff,1.45),n:[clamp(round(W/2.2),1,4),clamp(round((D*.72)/2.4),2,4)]}},
    back:{name:'grinding shop',floor:'concrete',wall:TRD.sp(c,['brick','grey','slate'],5),light:{kind:'tube',col:'cool',k:open?1.4:early?.8:TRD.OFF}}}),F=c.R(P.F),wood=TRD.sp(c,[FM.walnut,FM.dark,FM.oak],4);
  // the counter: glass cases of blades from the far wall, the till at the staff end
  const room=W-1.05-.1,nc=clamp(floor((room-1.1)/1.3),1,4),parts=W>=3.7?[...Array(nc)].map(()=>({kind:'trd_knifecase',w:1.3,col:wood,on:open||staff})).concat([{kind:'counter',w:1.1,col:wood,top:FM.dark,till:0,stuff:false}])
    :[{kind:'trd_knifecase',w:clamp(room-.72,.8,1.3),col:wood,on:open||staff},{kind:'counter',w:.7,col:wood,top:FM.dark,till:0,stuff:false}];
  const run=TRD.run(c,P,parts,{back:1.2}),till=run.find(q=>q.kind==='counter')||null,cases=run.filter(q=>q.kind==='trd_knifecase'),cz=run.length?run[0].z:F.z0+1.6,zf=cz+.3+.75;
  // behind it: knives on the wall
  const wb=[]; for(const t of P.sd==='left'?[.62,.88,.38,.15]:[.38,.12,.62,.85]){ if(wb.length>=clamp(floor(W/3),1,3)) break; const it=c.hang(wb.length%2?'trd_shears':'trd_knifewall',P.F,'back',t,1.15,{w:min(1.3,W*.3),col:wood}); if(it) wb.push(it); }
  // the wheel on the shop floor against the wall at the counter's far end (else the other side), clear of the counter
  const fs=P.sd==='left'?'right':'left',os=P.sd;
  let wheel=TRD.first([[fs,zf+.6],[fs,zf+1.4],[os,zf+.6],[os,zf+1.4]],([s,z])=>c.fit('trd_whetstone',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z),{}));
  // down the side walls, cabinets and chests in turn (a chest with knives or shears on the wall over it), a shelf of boxed sets
  const zfr=F.z1-.45,ws=wheel?VL.sideOf(wheel):null,cabs=[],chests=[];
  const A=[{kind:'trd_knifecab',w:.9,col:wood},{kind:'trd_chest',w:1.2,col:wood,above:{kind:'trd_knifewall',y:1.2,o:{w:1.0,col:wood}}},{kind:'shelf',w:1.0,d:.4,h:1.8,goods:'boxes',col:wood},{kind:'trd_chest',w:1.2,col:wood,above:{kind:'trd_shears',y:1.2,o:{w:1.0}}}];
  for(const s of W>=3.7?[fs,os]:[fs]){ const got=TRD.seq(c,P.F,s,s===ws?zf+1.15:zf+.15,zfr,A,{i0:s===fs?0:1,max:W<3.7?3:5}); for(const it of got) (it.kind==='trd_chest'?chests:cabs).push(it); }
  if(W<3.7&&!cabs.length&&!chests.length){ const got=TRD.seq(c,P.F,os,os===ws?zf+1.15:zf+.15,zfr,A,{max:3}); for(const it of got) (it.kind==='trd_chest'?chests:cabs).push(it); }   // that wall was all glass: the cabinet and chests go on the other
  // a narrow shop keeps its staff side clear to walk down, so the blades go up on that wall instead: boards of knives and shears
  const uw=TRD.underWin(c,P,zf,'trd_knifewin',{w:1.0,col:wood},.6,.44,2);                                        // low cases of blades under side windows
  const sw=[]; if(W<3.7){ const X=os==='left'?F.x0:F.x1; for(let z=zf+.7;z<zfr-.6&&sw.length<3;z+=.35){ const it=c.hang(sw.length%2?'trd_shears':'trd_knifewall',P.F,os,VL.tOf(c,P.F,os,X,z),1.2,{w:1.0,col:wood}); if(it){ sw.push(it); z+=1.0; } } }
  // islands in a wider shop: a case of the good knives, a table of blocks and boards; a bench to wait on by the wheel
  const isl=[],mz=(zf+F.z1-1.6)/2+.2,cx=(F.x0+F.x1)/2;
  if(W>=5.4&&F.z1-zf>4.2){ if(W>=7.2){ isl.push(c.tryPut('trd_knifecase',cx-1.0,mz,0,{w:1.3,col:wood,keep:true,on:open||staff})); isl.push(c.tryPut('trd_blocks',cx+1.0,mz,0,{w:1.2,col:wood,keep:true})); }
    else isl.push(c.tryPut(TRD.sp(c,['trd_knifecase','trd_blocks'],6),cx,mz,0,{w:1.25,col:wood,keep:true,on:open||staff})); }
  const bench=wheel&&W>=4.4?TRD.first([[ws,zf+1.55],[ws,zf+2.0]],([s,z])=>c.fit('bench',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z+.6),{w:1.2,col:wood})):null;
  const wins=TRD.window(c,P.F,'trd_knifewin',{w:1.1,col:wood},2);
  if(!wheel) wheel=VL.wall(c,'trd_whetstone',P.F,[fs,os],{},[.5,.3,.7]);
  // what you can press E at
  const isle=isl.find(q=>q&&q.kind==='trd_knifecase'),tab=isl.find(q=>q&&q.kind==='trd_blocks');
  if(cases.length) TRD.over(c,cases[0],0,'Look at the knives',TRD.KN.cases); if(isle) VL.lookAt(c,isle,'Look in the display case',TRD.KN.cases.slice().reverse(),{d:.5});
  if(cabs.length) VL.lookAt(c,cabs[0],'Look in the cabinet',TRD.KN.cab,{d:.5}); if(tab) VL.lookAt(c,tab,'Look at the knife blocks',TRD.KN.blocks,{d:.45});
  if(chests.length) VL.lookAt(c,chests[0],'Open a drawer',TRD.KN.drawer,{d:.45,sfx:'click'});
  if(wheel) VL.on(c,wheel,open?'Have something sharpened · $4':'Look at the wheel',open?{act:()=>price(4,TRD.knSharpen(c,wheel))}:{act:()=>UI.say('',pick(TRD.KN.wheel,R),3800)});
  if(till){ TRD.over(c,till,0,'Read the sign by the till',TRD.KN.sign); TRD.on(c,till,'trd_papertest',P.sd==='left'?.14:-.14,-.05,{}); TRD.over(c,till,P.sd==='left'?.34:-.34,'Test an edge on the paper',TRD.KN.paper,{sfx:'click'}); }
  if(wb.length&&cases.length>1) TRD.over(c,cases[1],0,'Look at the knives on the wall',TRD.KN.wall); else if(sw.length) VL.lookAt(c,sw[0],'Look at the knives on the wall',TRD.KN.wall,{d:.5});
  TRD.hangs(c,P.F,W>=5?['clock','picture']:[c.pick(['clock','picture'])]);
  // the grinding shop: a bench under a tool wall, the grinder, shelves of boxes, a bucket of handles
  const B=P.B,RB=c.R(B),bw=min(2,RB.x1-RB.x0-1.7),bench2=bw>=1.0?VL.wall(c,'workbench',B,['back','left','right'],{w:bw},[.5,.3,.7]):null; if(bench2) VL.above(c,bench2,'toolwall',1.05,{w:min(1.6,bench2.o.w-.2)});
  const grind=VL.wall(c,'trd_grinder',B,['left','right','back','front'],{},[.5,.3,.7,.15,.85]); if(grind) VL.lookAt(c,grind,'Look at the grinder',TRD.KN.grinder,{d:.5});
  VL.wall(c,'shelf',B,['right','left','back','front'],{w:1.0,d:.4,h:min(1.9,c.H-.4),goods:'boxes',col:FM.steel},[.5,.25,.75]);
  const bk=VL.corners(c,'barrel',B,{col:0x6b4630},['fl','fr','bl','br']); if(bk) VL.lookAt(c,bk,'Look in the bucket of handles',TRD.KN.handles,{d:.35});
  if(P.wc!==null) VL.wc(c,P.wc);
  // people
  const cutler={role:'Cutler',dress:'trd_cutler'};
  if(open){ const ct=till||cases[0]; const p=ct?VL.behind(c,ct,{...cutler,menu:TRD.knMenu(c,wheel),verb:'Buy from',lines:TRD.KN.cutler}):null; if(!p&&ct) VL.on(c,ct,'Buy a knife',{menu:TRD.knMenu(c,wheel)});
    const n=VL.count(c,W>=6?4:3); TRD.browse(c,[...cases,...isl,...cabs,...chests,...wins,...uw],n,i=>({dress:'trd_civvy',lines:i%2?TRD.KN.cust:TRD.KN.cust.slice().reverse()}));
    if(c.busy>.5&&till) TRD.queue(c,till,0,1,{dress:'trd_civvy',lines:TRD.KN.cust});
    if(bench&&c.chance(.6)) c.sit(bench,0,{role:'Customer',dress:'trd_civvy',lines:TRD.KN.wait});
    if(h>=9.5&&h<17.5) TRD.worker(c,grind||bench2,{role:'Apprentice',dress:'trd_apprentice',lines:TRD.KN.appr,poseFn:TRD.grindPose}); }
  else if(staff){ const ct=till||cases[0]; if(ct){ VL.behind(c,ct,{...cutler,pose:'work',lines:TRD.KN.shut}); if(late&&till) TRD.books(c,till,P.sd==='left'?-.1:.1); } }
  TRD.lightsFollow(c);
}};
// hands held forward to a wheel, the head down over the work
TRD.grindPose=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=P.ra=-1.0; P.lf=P.rf=-1.0+.08*sin(GAME.t*7+q.off); P.las=P.ras=.25; P.hx=.25; P.tx=.12; };
// a block with a sheet of paper in a clip, for testing an edge (stands on a counter)
FURN.trd_papertest={w:.2,d:.15,h:.3,col:false,build(m){ m.box(0,0,0,.08,.03,.06,FM.dark); m.tube([0,.03,-.03],[0,.28,-.03],.006,4,FM.chrome); m.box(0,.27,-.03,.03,.02,.01,FM.chrome,0,63); m.box(0,.08,-.028,.075,.19,.002,FM.paper,0,3); }};

// ================================================================ umbrellas: the Umbrella Hospital. Admissions, waiting, theatre, a ward of tucked-in patients
TRD.UMB=[0x1c1c1e,0x27344d,0xa8402c,0x2f5a4e,0xc99a2e,0x5e3247,0x2f5d8a,0xd2642a,0x6b6a3a,0xe8e0d0,0x8a3f4a,0x3f5d7a];
// an umbrella's canopy: apex A, axis u (unit, apex outwards), r across, dep deep, n panels coloured from cols in turn; seen from both sides.
// o.skip: a panel left out (a tear)
TRD.canopy=(m,A,u,r,dep,n,cols,o={})=>{ const C=[A[0]-u[0]*dep,A[1]-u[1]*dep,A[2]-u[2]*dep],t=abs(u[1])<.9?[0,1,0]:[1,0,0];
  let e1=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]]; const l1=hypot(...e1); e1=e1.map(v=>v/l1); const e2=[u[1]*e1[2]-u[2]*e1[1],u[2]*e1[0]-u[0]*e1[2],u[0]*e1[1]-u[1]*e1[0]];
  const P=(a,k,lift)=>[C[0]+k*(e1[0]*cos(a)+e2[0]*sin(a))+u[0]*lift,C[1]+k*(e1[1]*cos(a)+e2[1]*sin(a))+u[1]*lift,C[2]+k*(e1[2]*cos(a)+e2[2]*sin(a))+u[2]*lift];
  for(let i=0;i<n;i++){ if(o.skip===i) continue; const a=i/n*TAU,b=(i+1)/n*TAU,M=fc(cols[i%cols.length]),p=P(a,r,0),q=P(b,r,0),h=P((a+b)/2,r*.93,dep*.12);
    m.tri(A,p,h,M); m.tri(p,A,h,M); m.tri(A,h,q,M); m.tri(h,A,q,M); } return C; };
// a furled umbrella: the tip at x,y,z, L long, leaning by lx,lz over its length; a crook handle on top (o.straight: a straight one)
TRD.furled=(m,x,y,z,L,col,hcol,lx=0,lz=0,o={})=>{ const T=[x+lx,y+L,z+lz],S=[x+lx*1.12,y+L*1.12,z+lz*1.12]; m.tube([x,y,z],[x+lx*.06,y+L*.06,z+lz*.06],.006,4,FM.steel);
  m.tube([x+lx*.06,y+L*.06,z+lz*.06],T,.012,6,fc(col),.034); m.tube(T,S,.007,4,FM.steel); const H=fc(hcol);
  if(o.straight){ m.tube(S,[S[0],S[1]+.12,S[2]],.016,5,H); return; } const a=o.a??0,ca=cos(a),sa=sin(a),R2=.04; let p=S;
  for(let i=0;i<=5;i++){ const t=i/5*PI,q=[S[0]+ca*R2*(1-cos(t)),S[1]+.05+R2*sin(t),S[2]+sa*R2*(1-cos(t))]; if(i===0) q[1]=S[1]+.05; m.tube(p,q,.012,5,H); p=q; } };
// a stand of furled umbrellas in a tall pot
FURN.trd_umbstand={w:.5,d:.5,h:1.05,front:.3,build(m,o,it,c){ const r=rg(c),P=fc(o.col||[0x2f5d8a,0xe8e0d0,0x3a3d3f,0xc9a24a][floor(r()*4)],'GLOSS',{a:.4});
  m.cyl(0,0,0,.2,.23,.5,14,P,false); m.cyl(0,.5,0,.235,.235,.03,14,fc(mulc(P.c,.8)),false); m.cyl(0,.04,0,.2,.2,.0,10,FM.dgrey);
  for(let i=0;i<9;i++){ const a=i/9*TAU+r()*.3,k=i<6?.12:.04; TRD.furled(m,cos(a)*k,.05,sin(a)*k,.78+r()*.14,TRD.UMB[floor(r()*TRD.UMB.length)],[0x3a2a1e,0x6b4630,0x1c1c1e,0xc79a64][floor(r()*4)],cos(a)*.1,sin(a)*.1,{a:a+r()-.5,straight:r()<.25}); } }};
// a wall rack: umbrellas hanging by their crooks from a rail over a drip tray (front +z)
FURN.trd_umbrack={w:1.4,d:.32,h:1.75,front:.45,build(m,o,it,c){ const w=o.w||1.4,r=rg(c),W=fc(o.col||FM.dark),hw=w/2;
  for(const s of [-1,1]){ m.box(s*(hw-.04),.1,-.13,.03,1.6,.03,W); m.box(s*(hw-.04),1.55,-.05,.03,.04,.12,W,0,63); } m.tube([-hw+.02,1.58,.06],[hw-.02,1.58,.06],.018,6,FM.brass);
  m.box(0,0,0,hw,.08,.15,FM.steel,0,31); m.box(0,.075,0,hw-.02,.004,.13,fc(0x4a5a5a,'GLOSS',{a:.6}),0,16);
  for(let x=-hw+.12;x<hw-.08;x+=.13+r()*.04){ if(r()<.08) continue; const L=.85+r()*.18,col=TRD.UMB[floor(r()*TRD.UMB.length)],H=fc([0x3a2a1e,0x6b4630,0x1c1c1e,0xc79a64][floor(r()*4)]);
    m.tube([x,1.5-L,.04],[x,1.5-L+.05,.04],.006,4,FM.steel); m.tube([x,1.5-L+.05,.04],[x,1.43,.04],.032,6,fc(col),.012); m.tube([x,1.43,.04],[x,1.52,.04],.007,4,FM.steel);
    let p=[x,1.52,.04]; for(let i=1;i<=5;i++){ const t=i/5*PI,q=[x,1.52+.035*sin(t)+.02*i/5,.04+.035*(1-cos(t))]; m.tube(p,q,.012,5,H); p=q; } }
  m.box(0,1.62,-.1,hw*.5,.08,.01,FM.paper,0,1); }};
// an open umbrella hanging from the ceiling by a thread (put it at y: the ceiling minus .8)
FURN.trd_umbopen={w:1.0,d:1.0,h:.8,col:false,build(m,o,it,c){ const r=rg(c),R=o.r||.48,k=TRD.UMB,a=k[floor(r()*k.length)],b=r()<.5?a:k[floor(r()*k.length)];
  m.tube([0,.66,0],[0,.82,0],.003,3,FM.lgrey); TRD.canopy(m,[0,.68,0],[0,1,0],R,.24,8,[a,b]); m.tube([0,.12,0],[0,.68,0],.008,4,FM.steel);
  let p=[0,.12,0]; for(let i=1;i<=5;i++){ const t=i/5*PI,q=[.04*(1-cos(t)),.12-.05*sin(t)-.0,0]; m.tube(p,q,.012,5,fc(0x3a2a1e)); p=q; } }};
// the operating table: a padded table, a patient (an umbrella lying open, one panel torn), the lamp overhead on its arm, the tools
FURN.trd_theatre={w:1.6,d:.8,h:.92,front:.6,build(m,o,it,c){ const w=o.w||1.6,r=rg(c),hw=w/2,G=fc(0x2f6f6b,'GLOSS',{a:.2}),y=.88;
  m.box(0,0,0,.25,.06,.2,FM.steel); m.box(0,.06,0,.1,.7,.1,FM.chrome); m.box(0,.76,0,hw,.08,.38,FM.steel); m.box(0,.84,0,hw-.02,.04,.36,G,0,63); m.box(0,y,0,hw-.06,.004,.34,FM.white,0,16);
  const col=TRD.UMB[floor(r()*TRD.UMB.length)]; TRD.canopy(m,[.32,y+.38,0],[.903,.429,0],.32,.22,8,[col],{skip:2});
  m.tube([-.48,y+.02,0],[.32,y+.38,0],.008,4,FM.steel); m.tube([-.48,y+.02,0],[-.52,y+.06,0],.013,5,fc(0x3a2a1e)); m.tube([-.52,y+.06,0],[-.5,y+.11,0],.013,5,fc(0x3a2a1e));
  m.tube([.12,y+.3,.1],[.02,y+.48,.22],.004,3,FM.steel); m.tube([.15,y+.25,-.12],[.3,y+.1,-.3],.004,3,FM.steel);
  m.box(-hw+.2,y,.22,.12,.01,.08,FM.steel,0,63); for(let i=0;i<3;i++) m.box(-hw+.14+i*.05,y+.01,.22,.008,.006,.06,FM.chrome,i*.3,63); m.cyl(-hw+.4,y,.25,.03,.03,.04,8,fc(0xa8402c));
  m.box(hw-.05,0,-.3,.04,1.9,.04,FM.chrome); m.box(hw-.3,1.9,-.3,.27,.03,.025,FM.chrome,0,63); m.box(hw-.28,1.9,-.15,.025,.03,.16,FM.chrome,0,63);
  m.cyl(hw-.3,1.62,0,.2,.08,.22,12,FM.lgrey,false); m.cyl(hw-.3,1.62,0,.19,.19,.0,12,o.on===false?fc(0xd8d6cf):{c:[1,.98,.9],m:MAT.GLOW,p:30}); m.box(hw-.3,1.84,0,.02,.06,.02,FM.chrome); },
  light:o=>o.on===false?[]:[[(o.w||1.6)/2-.3,0,1.6,.5,'cold',1.6]]};
// a little iron cot for one patient: an umbrella tucked in under a blanket, its handle on the pillow, its chart on the foot rail.
// Its head goes to the wall (back), the foot (front) faces the ward
FURN.trd_umbcot={w:.6,d:1.15,h:.62,front:.4,build(m,o,it,c){ const r=rg(c),I=fc(0xe8e4dc,'GLOSS',{a:.3}),hd=.575,col=TRD.UMB[floor(r()*TRD.UMB.length)];
  for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*.27,0,b*(hd-.03),.015,b<0?.75:.55,.015,I,0,15);
  for(const [z,h] of [[-hd+.03,.75],[hd-.03,.55]]){ m.box(0,h-.03,z,.27,.03,.012,I,0,63); for(let x=-.2;x<.21;x+=.1) m.box(x,.3,z,.006,h-.33,.006,I,0,15); }
  m.box(0,.28,0,.28,.04,hd-.03,I); m.box(0,.32,0,.27,.07,hd-.04,fc(0xf3f1ec)); m.box(0,.39,-hd+.16,.16,.06,.09,FM.white,0,31);
  const bl=fc([0x9fb7b3,0xc4c6c4,0xd9c9a8,0xa9c4cf][floor(r()*4)]),z0=-hd+.2; let p=[0,.47,z0];
  const hc=fc([0x3a2a1e,0x6b4630,0xc79a64][floor(r()*3)]); for(let i=1;i<=6;i++){ const t=i/6*PI,q=[0,.47+.055*sin(t),z0-.06*(1-cos(t))]; m.tube(p,q,.015,5,hc); p=q; }
  m.tube([0,.45,z0],[0,.43,z0+.08],.009,4,FM.steel); m.tube([0,.43,z0+.08],[0,.43,-.14],.026,6,fc(col),.034); m.blob(0,.4,.12,.1,.045,.32,bl,floor(r()*99),.06,0);
  m.box(0,.39,.12,.275,.025,.36,bl,0,31); m.box(0,.39,-.22,.27,.012,.06,FM.white,0,31);
  m.box(0,.35,hd-.012,.08,.12,.006,fc(0x6b4630),0,1); m.box(0,.36,hd-.006,.065,.09,.002,FM.paper,0,1); }};
// a jar of lollies (it stands on a counter)
FURN.trd_lollies={w:.16,d:.16,h:.22,col:false,build(m,o,it,c){ const r=rg(c); m.cyl(0,0,0,.07,.07,.16,10,fc(0xdfe8e8,'GLOSS',{a:.8})); m.cyl(0,.16,0,.05,.05,.03,10,fc(0xa8402c));
  for(let i=0;i<10;i++){ const a=r()*TAU,k=r()*.05; m.blob(cos(a)*k,.02+r()*.11,sin(a)*k,.022,.022,.022,fc(GOODS[floor(r()*GOODS.length)]),i,.1,0); } for(let i=0;i<3;i++) m.tube([(i-1)*.02,.1,0],[(i-1)*.03,.26,.01],.003,3,FM.white); }};
TRD.UH={
  bought:['The nurse ties a label to the handle: your name, and “DISCHARGED”.', 'It goes home in a paper bag with a get-well-soon sticker on it, just in case.', 'The nurse shows you how to furl it. Twice. You will still do it wrong.'],
  nurse:['Name of the patient? And what seems to be the trouble? Inside out, is it? Wind off the harbour?','We see a lot of these on a Tuesday. The wind gets up and the umbrellas go down.','Please take a seat. Doctor will see your umbrella shortly.',
    'No, you can’t go through. It’s in theatre.','Visiting hours are two till four. They don’t know you’re there, but it helps.','We had a parasol in last week. Sunstroke. Touch and go.','You’ve not shaken it, have you? Not on the lino. Not in front of the others.'],
  surgeon:['Pass me the small pliers. No, the smaller ones. Thank you.','Three broken ribs and a torn canopy. He’ll be walked again.','I’ve been doing this thirty years. The umbrella has been doing it for two days and complains more.',
    'We lost one this morning. A gale on the ferry. There was nothing anybody could have done.','Stitches out in a week. Keep it furled and out of the wind.','Some of them come back every winter. You get attached. You mustn’t.'],
  wait:['It turned inside out on the quay. I heard it scream.','It was my mother’s. It has been to two weddings, three funerals and a riot.','I don’t need it back today. I just need to know it’s comfortable.',
    'They said it was only a sprain, but they’re keeping it in overnight.','I’ve brought a get-well card. Is that strange? The nurse says it isn’t strange.','My husband sat on it. It isn’t his first offence.'],
  browse:['I came in for a new one. I feel I’m being disloyal.','This one’s a golf umbrella. I don’t golf. It’s for my dignity.','On this island you don’t buy an umbrella. You commission one.','They say the frog one is for children. They haven’t seen me in the rain.'],
  ward:['Shh. They’re resting.','Ward round. Mostly I check none of them have opened in the night.','Bed four is doing much better. Bed six is a lost cause, but don’t tell it.','Mind the drip. It isn’t water. Well, it is. It’s a long story.'],
  night:['We’re closed. The patients aren’t, but we are.','I do the evening round, then I lock up. They sleep better with the light off, I find.','If yours is in, it’s in good hands. Mine, mostly.'],
  orderly:['I’m the porter. I carry them from the desk to the ward. Furled. Always furled.','Bed three wants turning. You turn them, or the canopy sets in one shape.'],
  chart:['CHART: “Gentleman’s black, forty years. Inverted in a gale. Ribs reset. Comfortable.”','CHART: “Child’s frog. Eyes loose. Very brave.”','CHART: “Golf, two-tone. Lost on a fairway, found in a hedge. Under observation.”',
    'CHART: “Folding, red. Will not fold. Will not unfold. Under review.”','CHART: “Lace parasol. Sunstroke. Keep in the shade.”'],
  ceiling:['Open umbrellas hang from the ceiling like a weather forecast that has made up its mind.','Indoors, under twenty open umbrellas, you have never been so dry.','One of them is hung upside down. The staff swear it’s deliberate.'],
  open:['You open an umbrella indoors. The nurse looks up, writes something down, and you feel your luck drain into your shoes.','It opens with a snap. Somewhere on the island a cat falls off a wall.','You open it, admire it and close it again quickly, before anyone tells your grandmother.'],
  theatre:['On the table, an umbrella lies open under the lamp, one panel torn, two ribs splinted with matchsticks.','A drip stand beside the table feeds something clear into the handle. Nobody will say what.','The patient is in a bad way: canopy torn, spokes bent, and still, somehow, dignified.'],
  board:['A notice: “VISITING HOURS 2–4. PLEASE DO NOT OPEN THE PATIENTS.”','“NO SHAKING OF UMBRELLAS ON THE WARD.”','“IF YOUR UMBRELLA HAS BEEN DISCHARGED, PLEASE COLLECT IT FROM THE DESK. IT MISSES YOU.”'],
  stand:['Umbrellas stand in a pot by the door, handles up, like a crowd waiting for weather.','Every umbrella in the stand has a label: name, ward, and how it took the news.','A walking stick has got into the stand and is trying very hard to fit in.'],
  parts:['Boxes of spare ribs, runners, ferrules and springs, and a drawer marked “FINGERS. DO NOT ASK.”','Bolts of canopy cloth: black, navy, red and one tartan that has been on the shelf since the war.'],
  booked:['They take your name and give you a ticket. You don’t have an umbrella with you. They book it in anyway, as a precaution.','The nurse writes “WIND DAMAGE?” on a form, then underlines the question mark.','A ticket, a leaflet on furling and a lolly. The whole service.'],
};
TRD.umbMenu=VL.menu('Admissions','Repairs, re-covers and new umbrellas. Please do not shake your umbrella on the ward.',[
  VL.buy('Book an umbrella in for surgery',8,'Ribs, runners, canopies, springs',()=>pick(TRD.UH.booked,R)),
  ...TRD.goods(TRD.UH.bought,[['Gentleman’s black umbrella',25,'Hickory crook. Will outlive you, if you let it'],['Golf umbrella',30,'Big enough for two, if one of you is a golfer',()=>'It comes in a long paper bag, like a baguette that keeps you dry.'],['Folding umbrella',12,'Fits a pocket, mostly'],
    ['Child’s frog umbrella',10,'With eyes',()=>'It looks up at you with its little eyes. You are now responsible for it.'],['Lace parasol',18,'For the other kind of weather'],['A get-well card',2,'For a patient',()=>'You sign it “From a well-wisher”. The nurse puts it on the ward.']])]);
TRD.lolly=()=>{ if(PL.hp>=100){ UI.say('Nurse','Go on, have one. Lemon. You’re very well, but it’s lemon.',3200); return; } const g=VL.freeHeal(3); UI.say('Nurse',g?'There you are. For being brave.':'One each, and you’ve had yours. I saw.',3200); if(g) sfx.pickup(); };
VEN.umbrellas={name:'Umbrella Hospital',door:'the Umbrella Hospital',ex:.8,hours:VL.open(9,17.5),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=17.5&&h<21,early=!open&&h>=8.5&&h<9,staff=late||early,{W,D,H}=c;
  const P=TRD.plan(c,{share:.34,max:4.6,minB:2.4,minF:4.2,front:{name:'admissions',floor:TRD.sp(c,['lino','checker','tile'],2),wall:TRD.sp(c,['clinic','mint','sky'],3),light:{kind:'panel',col:'neutral',k:TRD.k(open,staff,1.5)}},
    back:{name:'ward',floor:'ward',wall:'clinic',light:{kind:'panel',col:'soft',k:open?1.2:late?.75:TRD.OFF}}}),F=c.R(P.F),RB=c.R(P.B);
  // the admissions desk across the back, the lollies on it, ADMISSIONS over it
  const dw=clamp(W*.42,1.2,2.2),wide=W-1.05-dw>=1.9,run=TRD.run(c,P,[{kind:'counter',w:dw,col:FM.white,top:FM.lgrey,panels:true,till:P.sd==='left'?dw/2-.4:.4-dw/2,stuff:false}],{back:1.15,from:wide?'staff':''}),desk=run[0]||null;
  if(desk){ VL.above(c,desk,'sign',1.95,{w:min(1.4,desk.o.w),h:.3,col:0x2f6f6b,ink:0xf4efe6}); TRD.on(c,desk,'trd_lollies',P.sd==='left'?.3-desk.o.w/2+.2:desk.o.w/2-.3,-.05,{}); }
  const zf=(desk?desk.z:F.z0+1.5)+.3+.7,fs=P.sd==='left'?'right':'left',os=P.sd;
  // the theatre: against a side wall near the back, or in the ward if the shop floor is too narrow
  let th=wide&&desk?TRD.first(P.sd==='left'?[.75,.85,.65]:[.25,.15,.35],t=>c.fit('trd_theatre',P.F,'back',t,{on:open})):null;
  if(!th) th=W>=4.6?TRD.first([[fs,zf+.15],[os,zf+.15],[fs,zf+1.0]],([s,z])=>c.fit('trd_theatre',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z+.8),{on:open})):null; const thIn=th?P.F:P.B;
  if(!th) th=VL.wall(c,'trd_theatre',P.B,['back','left','right'],{on:open},[.5,.3,.7]);
  let iv=null; if(th){ for(const dx of [1.0,-1.0]){ const [x,z]=c.at(th,dx,-.05); if(c.fits('ivstand',x,z,0,{})){ iv=c.put('ivstand',x,z,0,{}); break; } } }
  // racks of umbrellas for sale down the walls; a waiting row; stands of furled umbrellas by the window and on the floor
  const ths=th&&thIn===P.F?VL.sideOf(th):null,racks=[],waits=[];
  for(const s of [fs,os]){ const za=s===ths?zf+1.9:zf+.1; const got=TRD.seq(c,P.F,s,za,F.z1-.4,s===os?[{kind:'waiting',w:min(2.24,max(1.1,(F.z1-za-.6)*.5)),n:W>=4.6?3:2,col:FM.teal},{kind:'trd_umbrack',w:1.4}]:[{kind:'trd_umbrack',w:1.4}],{max:W<4?2:4});
    for(const it of got) (it.kind==='waiting'?waits:racks).push(it); }
  if(!waits.length&&desk){ const n=W>=5.5?4:3,ww=n*.56; for(const dz of [2.3,2.8,3.3]){ const [x,z]=c.at(desk,0,dz),xx=clamp(x,F.x0+ww/2+.9,F.x1-ww/2-.9),it=c.tryPut('waiting',xx,z,PI,{n,col:FM.teal,keep:true}); if(it){ waits.push(it); break; } } }
  const stands=[...TRD.window(c,P.F,'trd_umbstand',{w:.5},2)]; for(const s of [fs,os]) stands.push(...TRD.seq(c,P.F,s,F.z1-.5,zf+1.2,[{kind:'trd_umbstand',w:.5}],{max:W<4.6?2:1,gap:.5})); if(W>=5.2){ const s=c.tryPut('trd_umbstand',(F.x0+F.x1)/2+c.rr(-.4,.4),(zf+F.z1)/2+.6,0,{keep:true}); if(s) stands.push(s); }
  if(!stands.length){ const s=TRD.first([[fs,F.z1-.9],[os,F.z1-.9],[fs,zf+.5],[os,zf+.5],[fs,(zf+F.z1)/2],[os,(zf+F.z1)/2]],([s,z])=>c.fit('trd_umbstand',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z),{keep:true}))
      ||(c.doors[0]?TRD.first([-1,1,-1.4,1.4],k=>c.tryPut('trd_umbstand',c.doors[0].lx+k*(c.doors[0].w/2+.45),F.z1-.42,PI,{keep:true})):null); if(s) stands.push(s); }   // by a wall, else just inside the door
  const bd=VL.wall(c,'noticeboard',P.F,[os,fs],{},[.5,.3,.7]); if(bd) VL.lookAt(c,bd,'Read the notices',TRD.UH.board,{d:.5});
  // open umbrellas hanging from the ceiling over the shop floor
  const nx=max(1,floor((F.x1-F.x0)/1.5)),nz=max(2,floor((F.z1-zf)/1.6)),y0=H-.82;
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ if(c.chance(.15)) continue; const x=F.x0+(F.x1-F.x0)*(i+.5)/nx+c.rr(-.2,.2),z=zf+(F.z1-zf)*(j+.5)/nz+c.rr(-.2,.2); c.put('trd_umbopen',x,z,c.rr(0,TAU),{y:y0+c.rr(-.08,.08),r:c.rr(.38,.5)}); }
  // the ward: cots along the walls, heads to the wall; a cupboard of spare parts; a chair for the night sister
  const cots=[]; for(const s of ['back','left','right']) cots.push(...c.along('trd_umbcot',P.B,s,{gap:.25,max:6},{}));
  const parts=VL.wall(c,'cabinet',P.B,['front','left','right','back'],{goods:'boxes',col:FM.white},P.sd==='left'?[.2,.5,.8]:[.8,.5,.2]);
  const chair=VL.corners(c,'chair',P.B,{},['bl','br','fl','fr']); if(!open&&late) c.lamp((RB.x0+RB.x1)/2,(RB.z0+RB.z1)/2,H-.4,{k:.5,col:'warm',r:3,room:P.B});
  if(cots.length>1){ const cb=cots[1],[x,z]=c.at(cb,.48,-.2); if(c.fits('ivstand',x,z,0,{})) c.put('ivstand',x,z,0,{}); } if(cots.length>2){ const [x,z]=c.at(cots[2],-.55,-.35); if(c.fits('nightstand',x,z,cots[2].yaw,{})){ c.put('nightstand',x,z,cots[2].yaw,{lamp:false}); c.put('flowers',x,z,cots[2].yaw,{y:.56}); } }
  TRD.hangs(c,P.B,['clock','picture']);
  if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  if(parts&&!(late&&chair&&hypot(chair.x-parts.x,chair.z-parts.z)<2.2)) VL.lookAt(c,parts,'Look in the spare-parts cupboard',TRD.UH.parts,{d:.45});
  if(th) VL.lookAt(c,th,'Look at the patient on the table',TRD.UH.theatre,{d:.55});
  if(cots.length) VL.lookAt(c,cots[0],'Read the patient’s chart',TRD.UH.chart,{d:.35}); if(cots.length>3) VL.lookAt(c,cots[cots.length-1],'Read the patient’s chart',TRD.UH.chart.slice().reverse(),{d:.35});
  const mid=VL.spot(c,P.F,[F.x0+.6,zf+.4,F.x1-.6,F.z1-1.4]); if(mid) VL.look(c,mid[0],mid[1],'Look up at the umbrellas',TRD.UH.ceiling,{r:1.4});
  if(racks.length) VL.lookAt(c,racks[0],'Open an umbrella indoors',open&&desk?TRD.UH.open:TRD.UH.open.slice(1),{d:.5,sfx:'click'}); if(stands.length) VL.lookAt(c,stands[0],'Look at the umbrella stand',TRD.UH.stand,{d:.45});
  VL.decor(c,P.F,{n:1,hang:['clock'],plant:false});
  // people
  let atDesk=null;
  if(open){ const nurse=atDesk=desk?VL.behind(c,desk,{role:'Nurse',dress:'nurse',menu:TRD.umbMenu,verb:'Talk to',lines:TRD.UH.nurse}):null; if(!nurse&&desk) VL.on(c,desk,'Admissions',{menu:TRD.umbMenu});
    if(th) TRD.worker(c,th,{role:'Surgeon',dress:'doctor',lines:TRD.UH.surgeon},.42,[-.5,-.3,.5,0]);
    const nw=VL.count(c,3); let k=0; for(const wt of waits) for(let i=0;i<(wt.seats||[]).length&&k<nw;i++,k++) if(c.chance(.75)) c.sit(wt,i,TRD.who(c,{role:'Customer',dress:'trd_civvy',lines:TRD.UH.wait}));
    TRD.browse(c,[...racks,...stands],VL.count(c,2),i=>({dress:'trd_civvy',lines:i%2?TRD.UH.browse:TRD.UH.browse.slice().reverse()}));
    if(cots.length&&c.chance(.7)) TRD.someone(c,P.B,{role:'Porter',dress:'scrubs',lines:TRD.UH.orderly,pose:'wander',area:[RB.x0+.6,RB.z0+.6,RB.x1-.6,RB.z1-.6]}); }
  else if(late){ if(chair&&cots.length) c.sit(chair,0,{role:'Night sister',dress:'nurse',lines:TRD.UH.ward}); else if(desk) atDesk=VL.behind(c,desk,{role:'Nurse',dress:'nurse',lines:TRD.UH.night}); }   // (when the night sister sits up in the ward, TRD.lightsFollow leaves admissions dark, the ward's lamp showing through the door)
  else if(early&&desk) atDesk=VL.behind(c,desk,{role:'Nurse',dress:'nurse',pose:'work',lines:TRD.UH.night});
  // the lollies are the nurse's to give: only with somebody at the desk
  if(desk&&atDesk) TRD.over(c,desk,P.sd==='left'?.3-desk.o.w/2+.2:desk.o.w/2-.3,'Take a lolly from the jar',null,{act:TRD.lolly});
  TRD.lightsFollow(c);
}};

// ================================================================ shoes: Loud Shoes. Sloping shelves of single shoes, fitting benches, floor mirrors, a stockroom of boxes
TRD.LOUD=[0xe0407a,0x9ad03a,0xf07a1a,0x2a6ae0,0xf2d23a,0x8a3ac0,0x2fb5a8,0xc2452a,0x1c1c1e,0x6b4630,0xb08355,0xf3f1ec];
// one shoe, its heel at x,z on y and its toe pointing along yaw (0: +z). kind: trainer, brogue, boot, heel, slipper
TRD.shoe=(m,x,y,z,yw,col,kind='brogue',s=1)=>{ const c=cos(yw),n=sin(yw),P=(a)=>[x+n*a*s,z+c*a*s],C=fc(col),D=fc(mulc(C.c,.7)),L=.27*s;
  const B=(a,y0,hx,h,hz,M,f=63)=>{ const [px,pz]=P(a); m.box(px,y0,pz,hx*s,h*s,hz*s,M,yw,f); };
  if(kind==='heel'){ B(.03,y,.018,.075,.02,C); B(.06,y+.07*s,.036,.012,.06,D); B(.17,y,.034,.012,.06,D); B(.115,y+.035*s,.035,.012,.04,D); B(.06,y+.082*s,.037,.04,.06,C); B(.17,y+.012*s,.034,.032,.07,C); B(.25,y+.012*s,.022,.02,.025,C); return; }
  if(kind==='trainer'){ B(L/2,y,.046,.03,L/2,FM.white); B(.1,y+.03*s,.044,.07,.1,C); B(.22,y+.03*s,.042,.04,.05,C); B(.1,y+.06*s,.0455,.012,.08,FM.white,12); B(.24,y+.03*s,.04,.02,.025,FM.white); return; }
  if(kind==='boot'){ B(L/2,y,.045,.02,L/2,FM.black); B(.08,y+.02*s,.043,.2,.08,C); B(.2,y+.02*s,.042,.06,.07,C); return; }
  if(kind==='slipper'){ B(L/2,y,.05,.025,L/2,fc(0xe8e0d0)); B(.16,y+.025*s,.048,.05,.1,C); B(.22,y+.075*s,.03,.03,.03,fc(mulc(C.c,1.2))); return; }
  B(L/2,y,.044,.015,L/2,fc(0x2a1a12)); B(.03,y,.04,.03,.03,fc(0x2a1a12)); B(.1,y+.015*s,.042,.06,.1,C); B(.215,y+.015*s,.04,.04,.055,C); B(.15,y+.07*s,.02,.004,.04,D,16); };
TRD.shoeKind=r=>['trainer','brogue','boot','heel','slipper','trainer','brogue','heel'][floor(r()*8)];
// sloping wall shelves of single shoes (the left ones; the right ones are in boxes in the back)
FURN.trd_shoewall={w:1.2,d:.35,h:2.0,front:.45,build(m,o,it,c){ const w=o.w||1.2,r=rg(c),hw=w/2,B=fc(o.col||0xf3f1ec),S=fc(o.shelf||0xf3f1ec);
  m.box(0,0,-.16,hw,1.98,.015,B); for(const s of [-1,1]) m.box(s*(hw-.015),0,-.02,.015,1.98,.15,S); m.box(0,1.94,-.02,hw,.04,.16,S,0,63); m.box(0,0,-.02,hw,.12,.16,S);
  for(let j=0;j<6;j++){ const y=.3+j*.28; m.q([-hw+.03,y,.14],[hw-.03,y,.14],[hw-.03,y+.06,-.14],[-hw+.03,y+.06,-.14],S); m.q([-hw+.03,y+.06,-.14],[hw-.03,y+.06,-.14],[hw-.03,y,.14],[-hw+.03,y,.14],S); m.box(0,y-.01,.14,hw-.03,.035,.006,S,0,63);
    for(let x=-hw+.15;x<hw-.1;x+=.24+r()*.06){ if(r()<.1) continue; const k=TRD.shoeKind(r),col=TRD.LOUD[floor(r()*TRD.LOUD.length)]; TRD.shoe(m,x,y+.035,-.1,(r()-.5)*.5,col,k,.85); } } }};
// a wall of shoe boxes, ends out, each with its sticker
FURN.trd_boxwall={w:1.2,d:.42,h:2.2,front:.5,build(m,o,it,c){ const w=o.w||1.2,h=min(o.h||2.2,2.6),r=rg(c),hw=w/2,S=FM.steel,BX=[0xd2642a,0xf3f1ec,0x1c1c1e,0x2f5d8a,0x5d7a4a,0xe0407a,0xb08a5a,0xc2452a];
  for(const s of [-1,1]) m.box(s*(hw-.015),0,0,.015,h,.2,S); const nr=floor((h-.1)/.27);
  for(let j=0;j<nr;j++){ const y=.06+j*.27; m.box(0,y-.02,0,hw,.02,.2,S,0,63); let x=-hw+.04; while(x<hw-.33){ const bw=.29+r()*.04,col=fc(BX[floor(r()*BX.length)],'BOX'); if(r()<.06){ x+=bw+.01; continue; }
      const n=r()<.5?2:1; for(let k=0;k<n;k++){ m.box(x+bw/2,y+k*.12,-.01,bw/2,.115,.19,col); m.box(x+bw/2,y+k*.12+.03,.181,.05,.035,.002,FM.paper,0,1); } x+=bw+.01; } } }};
// a padded fitting bench (seats), a foot gauge on the floor in front of it, a shoe box open at its end
FURN.trd_fitbench={w:1.6,d:.45,h:.48,front:.75,seats:o=>SEATS(max(1,floor((o.w||1.6)/.6)),o.w||1.6,0,.48),build(m,o,it,c){ const w=o.w||1.6,hw=w/2,U=fc(o.col||0xe0407a),r=rg(c);
  m.box(0,0,0,hw,.06,.21,FM.dark); for(const s of [-1,1]) m.box(s*(hw-.06),.06,0,.04,.3,.18,FM.chrome,0,15); m.box(0,.36,0,hw,.12,.22,U); m.box(0,.47,0,hw-.02,.012,.2,fc(mulc(U.c,1.1)),0,16);
  if(o.gauge!==false){ m.box(-.15,0,.55,.07,.02,.16,FM.black,0,31); m.box(-.15,.02,.55,.06,.002,.15,FM.steel,0,16); m.box(-.15,.02,.43,.065,.03,.012,FM.black,0,63); m.box(-.15,.02,.6,.07,.025,.01,FM.dgrey,0,63); }
  const bx=hw-.25; m.box(bx,0,.36,.17,.11,.1,fc(TRD.LOUD[floor(r()*6)],'BOX')); m.box(bx,.11,.36,.165,.004,.095,fc(0xf4efe6),0,16); m.box(bx+.03,0,.5,.18,.12,.004,fc(0xb08a5a,'BOX'),.3,3); TRD.shoe(m,bx-.08,.115,.3,.4,TRD.LOUD[floor(r()*TRD.LOUD.length)],TRD.shoeKind(r),.9); }};
// the neon over the till, on stand-offs (hang it): a zigzag of tube that glows while the shop is open and is plain glass when it is shut
FURN.trd_neon={w:1.2,d:.06,h:.34,col:false,build(m,o){ const w=o.w||1.2,C=o.on===false?fc(0xc4bcc0,'GLOSS',{a:.5}):{c:o.glow||[1,.3,.5],m:MAT.GLOW,p:70};
  for(const x of [-w/2+.06,w/2-.06]) m.tube([x,.16,-.03],[x,.16,0],.006,4,FM.chrome); const P=[[-w/2,.15],[-w/4,.28],[0,.05],[w/4,.28],[w/2,.15]]; for(let i=0;i<4;i++) m.tube([P[i][0],P[i][1],0],[P[i+1][0],P[i+1][1],0],.012,4,C); },
  light:o=>o.on===false?[]:[[0,.4,.2,.25,o.glow||[1,.3,.5],2]]};
// a low mirror tilted back on the floor, for looking at your feet
FURN.trd_floormirror={w:.45,d:.22,h:.6,front:.45,build(m,o){ m.box(0,0,-.03,.2,.03,.09,FM.dgrey); m.q([-.19,.04,.02],[.19,.04,.02],[.19,.58,-.08],[-.19,.58,-.08],FM.mirror); m.q([.19,.04,.015],[-.19,.04,.015],[-.19,.58,-.085],[.19,.58,-.085],FM.dgrey);
  for(const s of [-1,1]) m.tube([s*.2,.03,.03],[s*.2,.6,-.08],.012,4,FM.chrome); m.tube([-.2,.6,-.08],[.2,.6,-.08],.012,4,FM.chrome); }};
// a display table with white risers and shoes on them at different heights
FURN.trd_shoetable={w:1.2,d:.7,h:.75,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.7,r=rg(c),hw=w/2,W=fc(o.col||FM.pale); legs4(m,hw,d/2,.5,.03,W); m.box(0,.5,0,hw,.04,d/2,W,0,63);
  for(const [x,z,hh] of [[-hw+.2,-.12,.25],[-.05,.1,.12],[hw-.25,-.1,.2],[.15,-.18,.05]]){ m.box(x,.54,z,.12,hh,.1,FM.white,0,31); TRD.shoe(m,x-.03,.54+hh,z-.1,(r()-.5)*.8,TRD.LOUD[floor(r()*TRD.LOUD.length)],TRD.shoeKind(r),.9); } }};
// the window: shoes on risers below the glass
FURN.trd_shoewin={w:1.0,d:.5,h:.5,build(m,o,it,c){ const w=o.w||1.0,r=rg(c),hw=w/2,W=fc(o.col||0xf3f1ec); m.box(0,0,0,hw,.18,.24,W); m.box(0,.18,0,hw-.01,.004,.23,fc(o.top||0x1c1c1e),0,16);
  for(let i=0,x=-hw+.18;x<hw-.12;i++,x+=.3){ const hh=[.14,.26,.08][i%3]; m.box(x,.18,0,.08,hh,.08,FM.white,0,31); TRD.shoe(m,x-.02,.18+hh,-.1,(r()-.5)*1.2,TRD.LOUD[floor(r()*TRD.LOUD.length)],TRD.shoeKind(r),.9); } }};
// the museum piece: one shoe on a riser under a glass case on a plinth, a brass plate on the front, lit inside while the shop is lit (o.on)
FURN.trd_shoecase={w:.5,d:.5,h:1.4,front:.45,build(m,o,it,c){ const r=rg(c),P=fc(o.col||0xf3f1ec),y=.96,g=.4,e=.196;
  m.box(0,0,0,.22,.06,.22,FM.dgrey,0,63); m.box(0,.06,0,.2,y-.08,.2,P,0,63); m.box(0,y-.02,0,.22,.02,.22,P,0,63); m.box(0,y,0,e,.008,e,fc(o.felt||0x5a1f3a),0,16); m.box(0,.78,.201,.07,.035,.002,FM.brass,0,1); m.box(0,.792,.204,.045,.004,.001,FM.dark,0,1);
  m.box(.02,y+.008,-.01,.075,.05,.075,FM.white,0,31); TRD.shoe(m,-.04,y+.058,-.1,.55,o.shoe??TRD.LOUD[floor(r()*6)],o.kind||(r()<.6?'heel':'brogue'),1.05);
  m.box(0,y+g,0,e,.004,e,FM.clear,0,48); for(const s of [-1,1]){ m.box(0,y+.008,s*e,e,g-.008,.003,FM.clear,0,3); m.box(s*e,y+.008,0,.003,g-.008,e,FM.clear,0,12); }
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*e,y+.008,b*e,.005,g,.005,FM.chrome,0,15); for(const s of [-1,1]){ m.box(0,y+g,s*e,e,.008,.005,FM.chrome,0,63); m.box(s*e,y+g,0,.005,.008,e,FM.chrome,0,63); } },
  light:o=>o.on===false?[]:[[0,0,1.3,.12,'cool',.6]]};
// a stepladder (closed or open)
FURN.trd_ladder={w:.5,d:.45,h:1.6,front:.3,build(m,o){ const h=o.h||1.6,W=fc(o.col||FM.pale); for(const s of [-1,1]){ m.tube([s*.2,0,.18],[s*.17,h,0],.02,4,W); m.tube([s*.2,0,-.18],[s*.17,h-.05,-.01],.018,4,W); }
  for(let i=1;i<5;i++){ const k=i/5; m.box(0,h*k-.015,.18*(1-k),.19-.03*k,.03,.05,W,0,63); } m.box(0,h-.02,0,.19,.03,.06,W,0,63); }};
Object.assign(PEDLOOK,{ trd_shoes:()=>makeLook({top:pick([0xe0407a,0xf2d23a,0x2fb5a8,0x8a3ac0,0xf07a1a],R),bot:pick([0x1c1c1e,0x2a2f6a],R),shoe:pick([0xf07a1a,0x9ad03a,0xe0407a,0x2a6ae0],R),acc:pick([0x2fb5a8,0xf2d23a,0xe0407a],R),wear:['trouser','waist','sleeve',R()<.5?'hairL':'hairS']}) });
TRD.SH={
  bought:['They come in a box with tissue paper, which you will keep for no reason.', 'The fitter makes you walk to the door and back in them, watching your feet the way a vet watches a horse.', 'Your old shoes go in the box. They look relieved.'],
  fitter:['What size are you? No, what size are you really?','These are our loudest. You’ll hear them before you see them.','Walk up and down. No, properly. Like you mean to go somewhere.','Press there. That’s a thumb’s width of room in the toe. That’s your future, that is.',
    'They’ll give a little. Leather does. People less so.','Lime green is a neutral on this island. Ask anyone in Saltmarket.','We do quiet shoes as well. They’re in the back. Nobody has asked in eleven years.'],
  cust:['I came in for black shoes. I’m leaving in orange. I don’t know what happened.','They pinch, but they pinch in a way that suits me.','My feet are two different sizes. She says that’s normal. I say it’s a betrayal.',
    'I’ve walked up and down this shop nine times. I think I’m in love.','The box is nicer than my flat.','I’m a ten, a nine and a half and, in these, an eleven. Shoes are a mystery.'],
  stock:['If it’s not on the shelf, it’s in the back. If it’s not in the back, it’s already on someone’s feet.','Every box has a sticker. Every sticker has lied to me at least once.','That’s my ladder. Nobody touches the ladder.'],
  shut:['We’re shut. I’m pairing up the strays. There are always strays.','Every evening there’s one more left shoe than right. Nobody can explain it.','Come back tomorrow. Bring your feet.'],
  measure:['You put your foot on the gauge. Size nine and a half, wide fitting, and the left foot is a little more ambitious than the right.','The slider comes up to your toe with a click. “Lovely,” says nobody, but you feel it.',
    'The gauge says you’ve grown half a size since you last checked. Your feet have been busy.'],
  mirror:['You look at your feet in the low mirror. Your feet look back, slightly embarrassed.','In the mirror your shoes look marvellous. Above the knee, it’s the usual.','The mirror is angled for feet only. Your face is not invited.'],
  window:['The best shoes in the shop, set out in a row and lit like museum pieces.','A pair of brogues in the window, angled as if mid-conversation.','A card in the window: “LOUD SHOES. QUIET PRICES. QUITE QUIET.”'],
  wall:['Single shoes on sloping shelves: the left ones. The right ones live in the back, in boxes, in the dark.','A pair of boots in electric blue. Somebody ordered them specially, then lost their nerve.','Slippers with faces, priced like a serious decision.'],
  boxes:['Shoe boxes floor to ceiling, ends out, each with a sticker: size, colour and, in pencil, “ASK”.','One box is missing from the middle of the stack. The whole wall holds its breath.','The boxes smell of new leather and cardboard, which is to say of optimism.'],
  sign:['A sign by the till: “PLEASE DO NOT WALK OUT IN THE NEW ONES. WE HAVE SEEN IT ALL.”','“TRY BEFORE YOU BUY. THEN BUY.”','“SHOE HORNS ARE FOR SHOES.”'],
  table:['Shoes on white blocks, each lit as if it had won something.','A trainer so bright it seems to hum.','A sandal in raffia, here for the summer and not shy about it.'],
  case:['Under the glass, one shoe on a velvet block. The brass plate says: “OUR FIRST PAIR. HE BROUGHT ONE BACK.”','The glass has nose prints on it at exactly the height of a nine-year-old, and one at the height of the fitter.',
    'A shoe under glass, lit from above, polished until it has opinions. A card underneath: “NOT FOR SALE. NOT FOR WALKING IN.”'],
};
TRD.shMenu=VL.menu('Loud Shoes','Shoes for every occasion, as long as the occasion is loud.',[
  VL.buy('Running shoes',45,'You sprint faster for a while',()=>{ GAME.spice=max(GAME.spice||0,150); return 'You lace them up in the shop. Your feet have already left.'; }),
  VL.buy('Gel insoles',8,'A spring in your step, briefly',()=>{ GAME.spice=max(GAME.spice||0,45); return 'Like walking on custard. Fast custard.'; }),
  ...TRD.goods(TRD.SH.bought,[['Tan brogues',38,'For weddings, funerals and court'],['Neon trainers',30,'Visible from the ferry'],['Patent heels in tangerine',42,'A colour, a statement, a blister'],['Wellington boots',18,'The island’s formal footwear'],
    ['Slippers with faces',12,'They look up at you',()=>'They look up at you with stitched eyes. You will never be alone in the hall again.'],['Laces, assorted',2,'Long, short and liquorice',()=>'In a twist of paper. While you pay, the fitter re-laces one of your shoes, properly, without asking.'],['Tin of polish',3,'Black, brown or “oxblood”',()=>'A flat little tin with a lion on the lid. The fitter looks at your shoes, then at the tin, then at you.']])]);
VEN.shoes={name:'Loud Shoes',door:'the shoe shop',ex:.8,hours:VL.open(9.5,18),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=18&&h<20,early=!open&&h>=8.5&&h<9.5,staff=late||early,{W,D,H}=c;
  const wall=TRD.sp(c,['butter','rose','mint','sky','ochre'],2),wallc=TRD.sp(c,[0xf3f1ec,0x1c1c1e,0xe0407a,0x2fb5a8],7);
  const P=TRD.plan(c,{share:.28,max:4.0,minB:2.0,front:{name:'shop',floor:TRD.sp(c,['checker','oak','bigtile'],3),wall,light:{kind:'spot',col:'neutral',k:TRD.k(open,staff,1.5),n:[clamp(round(W/2),1,5),clamp(round((D*.72)/2.2),2,5)]}},
    back:{name:'stockroom',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:open||staff?1.3:TRD.OFF}}}),F=c.R(P.F),RB=c.R(P.B);
  // the till at the staff end, the box wall behind it on the partition, LOUD SHOES in neon over it
  const cw=clamp(W*.3,1.1,1.8),run=TRD.run(c,P,[{kind:'counter',w:cw,col:TRD.sp(c,[FM.white,FM.black,fc(0xe0407a)],8),top:FM.white,till:.4-cw/2,stuff:false}],{back:1.1,from:W>=5.6?'staff':''}),till=run[0]||null;
  if(till){ VL.above(c,till,'trd_neon',2.0,{w:1.2,glow:TRD.sp(c,[[1,.3,.55],[.3,1,.6],[1,.7,.2],[.3,.7,1]],9),on:open||staff}); TRD.on(c,till,'flowers',till.o.w/2-.18,-.08,{vase:0xe0407a}); }
  // along the partition: boxes behind the till (the staff side), more shelves of shoes beyond it
  const behind=[],walls=[]; if(till){ const sx=P.sd==='left'?F.x0:F.x1,lo=min(sx,till.x-till.o.w/2-.3),hi=max(sx,till.x+till.o.w/2+.3);
    for(let x=F.x0+.68;x<F.x1-.6;x+=1.26){ const inS=x>lo&&x<hi,it=c.fit(inS?'trd_boxwall':'trd_shoewall',P.F,'back',VL.tOf(c,P.F,'back',x,F.z0),inS?{w:1.2,h:min(2.3,H-.4),keep:false}:{w:1.2,col:wallc,keep:false}); if(it) (inS?behind:walls).push(it); } }
  const zf=(till?till.z:F.z0+1.4)+.3+.75,fs=P.sd==='left'?'right':'left',os=P.sd;
  // down the walls: sloping shelves of single shoes, a floor mirror between them
  const mirrors=[]; for(const s of [fs,os]){ for(const it of TRD.seq(c,P.F,s,zf+.1,F.z1-.45,[{kind:'trd_shoewall',w:1.2,col:wallc},{kind:'trd_shoewall',w:1.2,col:wallc},{kind:'trd_floormirror',w:.45}],{max:W<4.6?4:6,i0:s===fs?0:1})) (it.kind==='trd_floormirror'?mirrors:walls).push(it); }
  // fitting benches down the middle (back to back in a wide shop), a display table, the window
  const benches=[],cx=(F.x0+F.x1)/2,col=TRD.sp(c,[0xe0407a,0x2fb5a8,0xf2d23a,0x8a3ac0],10),zm=(zf+F.z1)/2;
  if(W>=4.2){ const bw=W>=6.5?1.8:1.2; for(const [dx,dz,yw] of W>=6.5?[[-.0,-.5,PI],[0,.5,0]]:[[0,0,PI/2*(P.sd==='left'?1:-1)]]){ const it=c.tryPut('trd_fitbench',cx+dx,zm+dz-.3,yw,{w:bw,col,keep:true}); if(it) benches.push(it); } }
  if(!benches.length) for(const s of [os,fs]){ const it=TRD.first([zf+.3,zm,F.z1-1.6],z=>c.fit('trd_fitbench',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z),{w:1.2,col,gauge:true})); if(it){ benches.push(it); break; } }
  const tab=W>=7.2?c.tryPut('trd_shoetable',cx,F.z1-2.1,0,{keep:true}):null; const wins=TRD.window(c,P.F,'trd_shoewin',{w:1.1},2);
  if(!mirrors.length){ for(const b of benches){ const [x,z]=c.at(b,b.o.w/2+.4,.15); const m=c.tryPut('trd_floormirror',x,z,b.yaw,{keep:true}); if(m){ mirrors.push(m); break; } } }
  const CS={col:TRD.sp(c,[0xf3f1ec,0x1c1c1e],11),on:open||staff},offWin=it=>{ if(it&&wins[0]&&hypot(it.x-wins[0].x,it.z-wins[0].z)<1.9){ c.drop(it); return null; } return it; },   /* (not so near the window display that it takes over its prompt) */
    vit=TRD.first([os,fs],s=>TRD.first([.12,.2,.28,.36,.44,.52,.6,.68,.76,.84],t=>{ const z=F.z1-.7-(F.z1-.7-zf-.4)*t; return offWin(c.fit('trd_shoecase',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z),{...CS,keep:true})); }))
    ||(W>=5.4?TRD.first([[cx,F.z1-2.2],[cx-.8,F.z1-2.2],[cx+.8,F.z1-2.2],[cx-1.7,F.z1-2.2],[cx+1.7,F.z1-2.2],[cx,zm+1.3],[cx-1.2,zm+1.3],[cx+1.2,zm+1.3]],([x,z])=>offWin(c.tryPut('trd_shoecase',x,z,0,{...CS,keep:true}))):null);
  // the stockroom: walls of boxes, a stepladder, a table for tissue paper
  const RBw=RB.x1-RB.x0; for(const s of ['back','left','right']) behind.push(...c.along('trd_boxwall',P.B,s,{gap:.04,max:5},{w:1.2,h:min(2.4,H-.3)}));
  const lad=VL.wall(c,'trd_ladder',P.B,['front','left','right'],{},[.3,.7,.5]); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  for(const b of benches){ const [x,z]=c.at(b,-.15,.55); VL.look(c,x,z,'Measure your feet',TRD.SH.measure,{it:b,r:.9,sfx:'click'}); break; }
  if(mirrors.length) VL.lookAt(c,mirrors[0],'Look at your feet in the mirror',TRD.SH.mirror,{d:.5});
  if(wins.length) VL.lookAt(c,wins[0],'Look at the window display',TRD.SH.window,{d:.55}); else if(tab) VL.lookAt(c,tab,'Look at the display',TRD.SH.table,{d:.5});
  if(walls.length) VL.lookAt(c,walls[0],'Look at the shoes',TRD.SH.wall,{d:.5}); if(tab&&wins.length) VL.lookAt(c,tab,'Look at the display',TRD.SH.table,{d:.5}); if(vit) VL.lookAt(c,vit,'Look in the glass case',TRD.SH.case,{d:.45});
  if(till) TRD.over(c,till,till.o.w/2-.25,'Read the sign by the till',TRD.SH.sign);
  const bx=behind.find(q=>c.roomAt(q.x,q.z)?.id===P.B); if(bx) VL.lookAt(c,bx,'Look at the boxes',TRD.SH.boxes,{d:.5});
  TRD.hangs(c,P.F,W>=5?['mirror',c.pick(['clock','picture'])]:[c.pick(['mirror','clock','picture'])],{plant:true,plantP:.5});
  // people
  if(open){ const f=till?VL.behind(c,till,{role:'Fitter',dress:'trd_shoes',menu:TRD.shMenu,verb:'Talk to',lines:TRD.SH.fitter}):null; if(!f&&till) VL.on(c,till,'Buy shoes',{menu:TRD.shMenu});
    let k=0; const nb=VL.count(c,3); for(const b of benches) for(let i=0;i<b.seats.length&&k<nb;i++,k++) if(c.chance(.7)) c.sit(b,i,TRD.who(c,{role:'Customer',dress:'trd_civvy',lines:TRD.SH.cust}));
    if(benches.length&&c.chance(.6)){ const b=benches[0],[x,z]=c.at(b,.3,.62); if(c.canStand(x,z,.26)) c.npc({role:'Fitter',dress:'trd_shoes',pose:'work',x,z,yaw:b.yaw+PI,lines:TRD.SH.fitter.slice(2)}); }
    TRD.browse(c,[...walls,...mirrors,tab,vit,...wins],VL.count(c,2),i=>({dress:'trd_civvy',lines:i%2?TRD.SH.cust:TRD.SH.cust.slice().reverse()}));
    if(lad&&c.chance(.6)) TRD.worker(c,bx||lad,{role:'Stock boy',dress:'trd_apprentice',lines:TRD.SH.stock,pose:'stand'},.45); }
  else if(staff){ const it=bx||walls[0]; if(it) TRD.worker(c,it,{role:'Fitter',dress:'trd_shoes',lines:TRD.SH.shut},.45); }
  TRD.lightsFollow(c);
}};

// ================================================================ locksmith: Spare Keys. The key machine on the counter, walls of blanks, padlocks, safes, a practice door
// a key-cutting machine (it stands on a counter): two clamps, the cutting wheel, the tracer, a tray of brass filings
FURN.trd_keycutter={w:.46,d:.32,h:.32,col:false,build(m,o){ const G=fc(o.col||0x3f5d7a,'GLOSS',{a:.3}); m.box(0,0,0,.22,.08,.15,G); m.box(0,.08,-.06,.2,.12,.05,G); m.box(0,.02,.12,.12,.02,.04,FM.brass,0,63);
  for(const s of [-1,1]){ m.box(s*.09,.08,.04,.055,.05,.05,FM.chrome); m.box(s*.09,.13,.04,.012,.02,.03,FM.brass,0,63); m.tube([s*.09,.11,.09],[s*.09,.11,.15],.006,4,FM.black); }
  TRD.disc(m,-.09,.21,-.02,.045,.012,12,FM.steel); m.box(.09,.16,-.02,.008,.06,.008,FM.chrome); m.box(0,.2,-.06,.22,.05,.05,G); m.box(.15,.25,-.06,.03,.02,.03,FM.red,0,63); m.box(-.19,.08,.05,.02,.06,.02,FM.black); }};
// a board of key blanks on hooks (hang it): rows of brass, nickel and steel, every head a different shape, tags under the rows
FURN.trd_blanks={w:1.6,d:.04,h:1.1,col:false,build(m,o,it,c){ const w=o.w||1.6,h=o.h||1.1,r=rg(c),hw=w/2,B=fc(o.col||0x2f4a3a); m.box(0,0,-.012,hw,h,.012,B,0,63); frame2(m,0,0,.002,w+.02,h+.02,FM.dark,.016);
  const K=[FM.brass,FM.brass,FM.steel,FM.chrome,fc(0xb87333,'GLOSS',{a:.5})]; for(let y=h-.08;y>.12;y-=.135){ m.box(0,y-.115,.003,hw-.05,.012,.002,FM.paper,0,1);
    for(let x=-hw+.07;x<hw-.05;x+=.055){ m.box(x,y,.002,.003,.003,.012,FM.chrome,0,63); if(r()<.1) continue; const M=K[floor(r()*K.length)],n=1+floor(r()*2); for(let k=0;k<n;k++){ const z=.006+k*.003,dx=k*.006,bw=.018+r()*.012;
      TRD.slab(m,x+dx,y-.005,x+dx,y-.035,bw,z,M); TRD.slab(m,x+dx,y-.035,x+dx,y-.095,.009,z,M); } } } }};
// a board of padlocks hanging on hooks (hang it)
FURN.trd_lockboard={w:1.0,d:.06,h:.8,col:false,build(m,o,it,c){ const w=o.w||1.0,h=o.h||.8,r=rg(c),hw=w/2; m.box(0,0,-.012,hw,h,.012,fc(o.col||0xd8cdb4),0,63); frame2(m,0,0,.002,w+.02,h+.02,FM.dark,.016);
  for(let y=h-.08;y>.15;y-=.2) for(let x=-hw+.1;x<hw-.08;x+=.14+r()*.03){ if(r()<.1) continue; const s=.7+r()*.6,M=[FM.brass,FM.steel,fc(0xa8402c),fc(0x2f5d8a),FM.black][floor(r()*5)];
    m.box(x,y,.003,.003,.003,.012,FM.chrome,0,63); let p=[x-.018*s,y-.04*s,.02]; for(let i=1;i<=5;i++){ const t=i/5*PI,q=[x-.018*s*cos(t),y-.04*s+.03*s*sin(t),.02]; m.tube(p,q,.004*s+.002,4,FM.chrome); p=q; }
    m.box(x,y-.1*s,.02,.028*s,.06*s,.012,M,0,63); m.box(x,y-.085*s,.033,.006,.012,.001,FM.black,0,1); } }};
// a door in its frame on two feet, with three locks and a chain: the practice door
FURN.trd_practicedoor={w:1.0,d:.5,h:2.05,front:.6,build(m,o){ const W=fc(o.col||0x2f5a4e),F=FM.pale; for(const s of [-1,1]){ m.box(s*.47,0,0,.04,2.02,.05,F); m.box(s*.47,0,0,.06,.04,.24,F,0,31); } m.box(0,1.98,0,.51,.06,.05,F);
  m.box(0,.02,0,.42,1.95,.02,W,0,63); m.box(0,.3,.021,.36,.6,.002,fc(mulc(W.c,1.15)),0,1); m.box(0,1.15,.021,.36,.65,.002,fc(mulc(W.c,1.15)),0,1);
  for(const [y,k] of [[.95,0],[1.25,1],[1.55,2]]){ m.box(.3,y,.03,.05,.08,.012,k===1?FM.chrome:FM.brass,0,63); m.cyl(.3,y+.02,.045,.015,.015,.0,8,FM.dgrey); }
  m.box(.33,.98,.05,.07,.015,.02,FM.brass,0,63); for(let i=0;i<5;i++) m.box(.38-i*.03,1.38-(i%2)*.01,.04,.012,.008,.008,FM.chrome,0,63); m.box(0,1.75,.023,.12,.06,.001,FM.paper,0,1); }};
// an old safe, taller than a man's chest: dark green, gold lines, a dial and a wheel
FURN.trd_bigsafe={w:1.0,d:.8,h:1.6,front:.7,build(m,o){ const G=fc(o.col||0x24332c,'GLOSS',{a:.3}),Gd=FM.brass; m.box(0,0,0,.5,.1,.4,FM.black); m.box(0,.1,0,.5,1.5,.4,G);
  m.box(0,.25,.401,.4,1.25,.004,fc(mulc(G.c,1.25),'GLOSS',{a:.3}),0,1); frame2(m,0,.25,.405,.8,1.25,Gd,.004); TRD.disc(m,.0,1.1,.43,.09,.04,16,FM.chrome,true); TRD.disc(m,0,1.1,.455,.03,.02,10,FM.black,true);
  for(let i=0;i<4;i++){ const a=i/4*TAU; m.tube([0,.7,.43],[sin(a)*.14,.7+cos(a)*.14,.45],.012,4,FM.chrome); } TRD.disc(m,0,.7,.43,.03,.04,8,FM.chrome,true); for(const y of [.4,1.35]) m.box(-.42,y,.41,.03,.12,.02,FM.chrome,0,63); }};
// a glass case of locks at the counter: padlocks along the front on navy felt, door cylinders and lever handles behind them, a glass shelf of
// small padlocks above, a mirror at the back; clear glass lid, front and ends
FURN.trd_lockcase={w:1.2,d:.6,h:1.0,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.6,hw=w/2,hd=d/2,W=fc(o.col||FM.white),r=rg(c),Fe=fc(0x27344d),LK=[FM.brass,FM.brass,FM.steel,fc(0xa8402c),fc(0x2f5d8a),FM.black];
  const lock=(x,y,z,s,M)=>{ m.box(x,y,z,.026*s,.05*s,.011*s,M,0,63); let p=[x-.017*s,y+.05*s,z]; for(let i=1;i<=5;i++){ const t=PI-i/5*PI,q=[x+.017*s*cos(t),y+.05*s+.028*s*sin(t),z]; m.tube(p,q,.0035*s+.001,4,FM.chrome); p=q; } m.box(x,y+.012*s,z+.0115*s,.007*s,.007*s,.001,FM.dgrey,0,1); };
  m.box(0,0,0,hw,.45,hd,W); m.box(0,.45,0,hw,.02,hd,Fe,0,16); m.box(0,.45,-hd+.005,hw,.52,.005,FM.mirror,0,1);
  for(let x=-hw+.1;x<hw-.08;x+=.12+r()*.04) lock(x,.47,hd-.12,.8+r()*.6,LK[floor(r()*LK.length)]);
  for(let x=-hw+.12;x<hw-.1;x+=.16+r()*.05){ if(r()<.5){ m.box(x,.47,-.05,.009,.016,.034,FM.brass,0,63); m.box(x+.03,.47,-.05,.009,.016,.034,r()<.5?FM.brass:FM.chrome,0,63); }
    else { m.box(x,.47,-.06,.022,.006,.075,FM.chrome,0,63); m.box(x+.045,.476,-.11,.055,.012,.011,FM.chrome,0,63); } m.box(x+.015,.471,.02,.022,.001,.012,FM.paper,0,16); }
  m.box(0,.72,-.06,hw-.03,.008,hd-.12,FM.clear,0,63); for(const s of [-1,1]) m.box(s*(hw-.03),.62,-.06,.006,.1,.006,FM.chrome,0,63);
  for(let x=-hw+.12;x<hw-.1;x+=.1+r()*.04) lock(x,.728,-.08,.6+r()*.35,LK[floor(r()*LK.length)]);
  m.box(0,.97,0,hw,.012,hd,FM.clear,0,63); m.box(0,.47,hd-.012,hw-.012,.5,.004,FM.clear,0,3); for(const s of [-1,1]) m.box(s*(hw-.012),.47,0,.004,.5,hd-.012,FM.clear,0,12);
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(a*(hw-.01),.45,b*(hd-.01),.012,.52,.012,FM.chrome,0,15); },light:o=>o.on===false?[]:[[0,0,.8,.12,'cool',.9]]};
// a spinning stand of key rings: brass fish, plastic lighthouses, tags with names nobody has
FURN.trd_keyspin={w:.55,d:.55,h:1.7,front:.3,build(m,o,it,c){ const r=rg(c); m.cyl(0,0,0,.25,.25,.04,12,FM.dgrey); m.tube([0,.04,0],[0,1.65,0],.02,6,FM.chrome); m.box(0,1.6,0,.1,.1,.1,fc(0xc2452a),0,31);
  for(const y of [.6,1.0,1.4]) for(let i=0;i<8;i++){ const a=i/8*TAU+y,x=cos(a)*.17,z=sin(a)*.17; m.tube([0,y,0],[x,y,z],.004,3,FM.chrome); if(r()<.12) continue;
    const C=fc(GOODS[floor(r()*GOODS.length)]); m.tube([x,y,z],[x,y-.05,z],.003,3,FM.chrome); m.box(x,y-.12,z,.022,.06,.022,C,a,63); m.box(x,y-.06,z,.012,.008,.012,FM.brass,a,63); } }};
Object.assign(PEDLOOK,{ trd_lock:()=>makeLook({top:pick([0xd8d0c0,0xc4c6c4],R),bot:0x2e3440,shoe:0x1b1817,acc:pick([0x27344d,0x3a3d3f,0x4a3c30],R),wear:['trouser','waist','sleeve',R()<.6?'hairS':'cap']}) });
TRD.LK={
  bought:['Into a paper bag, with his card on top: “LOCKED OUT? DAY OR NIGHT.”', 'He writes the date on the box in pencil. That is the guarantee: him, and the pencil.', 'He shows you how it locks. Then, briefly and worryingly, how it doesn’t.'],
  smith:['Keys cut while you wait. Locks fitted while you worry.','Every key on that wall is a door somewhere, waiting.','I don’t ask what it’s for. I ask if it’s yours. Then I watch your face.',
    'People lose keys in three places: the sofa, the harbour and the pub. In that order of hope.','A lock is a promise. A good lock is a promise with a lawyer.','Locked out? Sit down. I’ve got a kettle, a chair and a long list.'],
  cust:['I’ve lost my keys. Not the door. I know where the door is.','I need a spare. My cat keeps the other one.','He cut me a key in two minutes. It took me ten years to find somebody to give it to.',
    'It’s for my mother’s. She changed the locks. I’m getting a copy of the new one. Don’t tell her.','I locked myself out of my own lock-up. The irony is not lost on me.'],
  shut:['We’re shut. If you’re locked out, the number’s on the door. It’s my number. I’ll be in the bath.','I’m in my own workshop with the door locked. The door’s fine. I’m enjoying it.','Mind the step. And the alarm. Mostly the alarm.'],
  appr:['I’m learning safes. So far the safes are learning me.','Every lock has a voice. This one only swears.','Pin by pin. You can’t rush a pin. Pins can tell.'],
  cut:['The machine screams for ten seconds. A brass key drops into your palm, warm, exact and slightly smug.','He copies a key off his own ring “to keep his hand in” and gives it to you. It fits nothing. It’s beautiful.',
    'Brass filings fly. He blows on the new key, files the burr and hands it over like a medal.'],
  practice:['You fiddle with the practice lock for a minute. It wins.','Click. Click. Click. Nothing. A small card on the door says “NOT TODAY”.','You get the top lock, then the middle one. The bottom one laughs at you.','It opens. You feel briefly like a burglar, then at once like a suspect.'],
  case:['Under the glass: padlocks in a row like a choir, door cylinders in pairs, and a lever handle so heavy it has its own price tag.','A padlock the size of a fist, labelled “FOR THE BOATHOUSE. OR THE BOAT. OR THE HOUSE.”',
    'Locks on navy felt, lit like jewellery. The cheapest one, he says, is the one he’d buy.'],
  blanks:['Hundreds of key blanks on hooks: brass, nickel and steel, every head a different shape, like a crowd of tiny faces.','Blanks for doors, cars, padlocks, letterboxes, and one row marked “PIRATE”.','Tags under the rows: “YALE”, “CHUBB”, “UNION”, “ISLAND OLD”, “DO NOT”.'],
  safes:['A safe, door shut, keeping its bolts to itself like a man hiding his muscles.','A card on the safe: “ASK ABOUT FINANCE.” On a safe.','The dial clicks under your fingers. Each click sounds expensive.'],
  big:['An old safe nobody has opened since the nineteen forties. He says he could. He says he doesn’t want to spoil it.','Somebody has chalked a tally on its side: attempts, years and cups of tea.'],
  sign:['A notice by the till: “WE DO NOT OPEN DOORS THAT ARE NOT YOURS. WE WILL ASK. WE WILL CHECK.”','“LOST KEYS HANDED IN HERE. NO REWARD, BUT A WARM FEELING.”','“CALL-OUTS DAY AND NIGHT. MOSTLY NIGHT.”'],
  locks:['Padlocks hang in rows, from a tiny brass one for a diary to a steel brute for a boat.','Every padlock on the board is locked. The keys are somewhere. Probably.'],
  spin:['The stand squeaks round once: brass fish, plastic lighthouses and a tag that says “GRANDAD”.','You spin it. A key ring shaped like a tiny safe goes past, which seems a bit on the nose.','It turns, slows, and stops on a lobster. The lobster seems pleased.'],
  drawer:['A shallow drawer of blanks sorted by head: round, square, bow-tie and one like a little church.','Each drawer is labelled in pencil, then in pen, then, when it mattered, in paint.'],
  out:['I’m locked out. My keys are on the kitchen table. I can see them through the window. They look very relaxed.','He says twenty minutes. I’ve been locked out for two hours. Twenty minutes is nothing.','I shut the door and heard it. You know the sound. The sound of the keys staying in.'],
  bench:['A lock in pieces on a cloth: springs, pins, a cylinder and a screw nobody can place.','A vice, a set of picks laid out like a dentist’s, and a mug that says “OPEN 24 HOURS”.'],
};
TRD.lkCut=(c,cut)=>()=>{ if(cut){ const [wx,wy,wz]=c.wp(cut.x,cut.z,1.25); fx.sparks(wx,wy,wz,8); } sfx.clank(undefined,0,0,.4); UI.say('',pick(TRD.LK.cut,R),4200); };
TRD.lkMenu=(c,cut)=>VL.menu(c.name||'Spare Keys','Keys cut, locks fitted, safes opened (yours).',[VL.buy('Get a key cut',3,'While you wait',()=>{ TRD.lkCut(c,cut)(); return ''; }),
  ...TRD.goods(TRD.LK.bought,[['Padlock',8,'Brass, with two keys',()=>'Handed over with two keys and a word about the third person who will ask you for a copy.'],['Deadbolt',25,'For the door you mean to keep',()=>'In a paper bag, the screws taped to the receipt.'],['Door chain',6,'For conversations through a gap'],['Key ring',2,'A brass fish',()=>'A brass fish on a ring. Your keys will never be lost at sea.'],['Practice lock set',12,'For the curious. Legally.'],
    ['Floor safe',350,'Fitted under a floorboard of your choosing',()=>'He writes down your address and says he’ll forget it on the way home. He sounds as if he means it.']]),VL.info('Locked out?','The number is on the door. Day or night.')]);
VEN.locksmith={name:'Spare Keys',door:'the locksmith’s',ex:.8,hours:VL.open(8.5,17.5),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=17.5&&h<20,early=!open&&h>=8&&h<8.5,staff=late||early,{W,D,H}=c;
  const P=TRD.plan(c,{share:.3,max:4.2,front:{name:'shop',floor:TRD.sp(c,['lino','plank','rubber'],2),wall:TRD.sp(c,['sage','cream','sky','grey'],3),light:{kind:'tube',col:'neutral',k:TRD.k(open,staff,1.45)}},
    back:{name:'workshop',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:open||late?1.3:TRD.OFF}}}),F=c.R(P.F);
  // the counter: the key machine on it, a glass case of locks beside it in a wider shop
  const lw=W>=4.4?min(1.6,W-1.05-.1-1.2):min(1.5,W-1.15),ltx=(P.sd==='left'?-1:1)*(lw/2-(lw>=1.2?.4:.2)),parts=W>=4.4?[{kind:'trd_lockcase',w:1.2,col:FM.white,on:open||staff},{kind:'counter',w:lw,col:FM.dark,top:FM.steel,till:ltx,stuff:false}]:[{kind:'counter',w:lw,col:FM.dark,top:FM.steel,till:ltx,stuff:false}];
  const run=TRD.run(c,P,parts,{back:1.15}),ctr=run.find(q=>q.kind==='counter')||null,glass=run.find(q=>q.kind==='trd_lockcase')||null;
  const cut=ctr?TRD.on(c,ctr,'trd_keycutter',P.sd==='left'?ctr.o.w/2-.35:-ctr.o.w/2+.35,-.06,{}):null;
  // behind it, the walls of blanks
  const bl=[]; for(const t of P.sd==='left'?[.6,.85,.35,.12]:[.4,.15,.65,.88]){ if(bl.length>=clamp(floor(W/2.4),1,3)) break; const it=c.hang('trd_blanks',P.F,'back',t,.95,{w:min(1.6,W*.36),h:min(1.15,H-1.4)}); if(it) bl.push(it); }
  const zf=(ctr?ctr.z:F.z0+1.4)+.3+.75,fs=P.sd==='left'?'right':'left',os=P.sd;
  // down the walls: safes with padlock boards over them, shelves of locks and chains, the practice door, more blanks
  const L=[{kind:'safe',w:.8,above:{kind:'trd_lockboard',y:1.3,o:{w:.9,h:min(.8,H-1.6)}}},{kind:'shelf',w:1.0,d:.4,h:min(1.9,H-.5),goods:'tools',col:FM.steel},{kind:'trd_practicedoor',w:1.0},{kind:'trd_chest',w:1.2,col:FM.dark,top:false,above:{kind:'trd_blanks',y:1.15,o:{w:1.1,h:min(.9,H-1.5)}}},{kind:'safe',w:.8,above:{kind:'trd_blanks',y:1.3,o:{w:.9,h:min(.9,H-1.6)}}},{kind:'bench',w:1.3,col:FM.dark,back:true}];
  const got=[]; let pdone=false; for(const s of [fs,os]){ const list=L.filter(q=>q.kind!=='trd_practicedoor'||!pdone); const g=TRD.seq(c,P.F,s,zf+.1,F.z1-.45,list,{max:W<3.6?3:6,i0:s===fs?0:2}); if(g.some(q=>q.kind==='trd_practicedoor')) pdone=true; got.push(...g); }
  let pd=got.find(q=>q.kind==='trd_practicedoor'); const safes=got.filter(q=>q.kind==='safe'),shelves=got.filter(q=>q.kind==='shelf');
  // no safe took its board of padlocks: hang one on a bare stretch of wall (the staff side first, where nothing stands on the floor in a narrow shop)
  const lb=safes.some(q=>q.up&&q.up.kind==='trd_lockboard')?null:TRD.hangLook(c,'trd_lockboard',P.F,[...[os,fs].flatMap(s=>[...Array(12)].map((_,k)=>zf+.6+k*.5).filter(z=>z<F.z1-.6).map(z=>[s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z)])),...[.1,.9,.25,.75].map(t=>['back',t])],1.3,{w:.9,h:min(.8,H-1.6)},'Look at the padlocks',TRD.LK.locks);
  if(!pd&&W>=4.4) pd=c.tryPut('trd_practicedoor',(F.x0+F.x1)/2,(zf+F.z1)/2+.4,0,{keep:true});
  const spin=W>=5.2?TRD.first([F.z1-2.4,F.z1-3.2,(zf+F.z1)/2],z=>c.tryPut('trd_keyspin',(F.x0+F.x1)/2+(pd&&abs(pd.x-(F.x0+F.x1)/2)<1?1.3:0),z,0,{keep:true})):null,wb=got.filter(q=>q.kind==='bench'),chests=got.filter(q=>q.kind==='trd_chest');
  // the workshop: a bench with a lock in pieces under a tool wall, the old safe, shelves of locks in boxes
  const B=P.B,RB=c.R(B),bw=min(2,RB.x1-RB.x0-1.7),bench=bw>=1.0?VL.wall(c,'workbench',B,['back','left','right'],{w:bw},[.5,.3,.7]):null; if(bench) VL.above(c,bench,'toolwall',1.05,{w:min(1.6,bench.o.w-.2)});
  const big=VL.wall(c,'trd_bigsafe',B,['left','right','back','front'],{},[.5,.25,.75]); VL.wall(c,'shelf',B,['right','left','front','back'],{w:1.0,d:.4,h:min(1.9,H-.4),goods:'boxes',col:FM.steel},[.5,.25,.75]);
  if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  if(ctr){ const dx=P.sd==='left'?ctr.o.w/2-.35:-ctr.o.w/2+.35; TRD.over(c,ctr,dx,open?'Get a key cut · $3':'Look at the key machine',null,open?{act:()=>price(3,TRD.lkCut(c,cut))}:{act:()=>UI.say('','The key machine sits under a dust cover shaped exactly like a key machine.',3600)});
    TRD.over(c,ctr,abs(ltx-dx)>=.7?ltx:-dx*.2,'Read the notice by the till',TRD.LK.sign); }   // (at the till, the far end from the machine)
  const bs=safes.find(q=>q.up&&q.up.kind==='trd_blanks'); if(glass) TRD.over(c,glass,0,'Look in the glass case',TRD.LK.case); if(bs) VL.lookAt(c,bs,'Look at the key blanks',TRD.LK.blanks,{d:.5});
  if(pd) VL.lookAt(c,pd,'Try the practice lock',TRD.LK.practice,{d:.5,sfx:'click'});
  const isLb=q=>q.up?.kind==='trd_lockboard',sfs=safes.filter(q=>q!==bs);   // one of each kind to look at: two alike would only say the same again
  for(const sf of [sfs.find(isLb),sfs.find(q=>!isLb(q))]) if(sf) VL.lookAt(c,sf,sf.up?.kind==='trd_lockboard'?'Look at the padlocks':'Look at the safe',sf.up?.kind==='trd_lockboard'?TRD.LK.locks:TRD.LK.safes,{d:.5});
  if(spin) VL.lookAt(c,spin,'Spin the key-ring stand',TRD.LK.spin,{d:.45,sfx:'tick'}); if(chests.length&&!bs) VL.lookAt(c,chests[0],'Open a drawer of blanks',TRD.LK.drawer,{d:.45,sfx:'click'}); if(big) VL.lookAt(c,big,'Look at the old safe',TRD.LK.big,{d:.6}); if(bench) VL.lookAt(c,bench,'Look at the bench',TRD.LK.bench,{d:.5});
  VL.decor(c,P.F,{n:1,hang:['clock'],plant:false});
  // people
  if(open){ const p=ctr?VL.behind(c,ctr,{role:'Locksmith',dress:'trd_lock',menu:TRD.lkMenu(c,cut),verb:'Talk to',lines:TRD.LK.smith,dx:P.sd==='left'?ctr.o.w/2-.35:-ctr.o.w/2+.35}):null; if(!p&&ctr) VL.on(c,ctr,'Get a key cut',{menu:TRD.lkMenu(c,cut)});
    if(ctr&&c.busy>.4) TRD.queue(c,ctr,P.sd==='left'?ctr.o.w/2-.35:-ctr.o.w/2+.35,c.busy>.8?2:1,i=>({dress:'trd_civvy',lines:i?TRD.LK.cust.slice().reverse():TRD.LK.cust}));
    TRD.browse(c,[pd,...safes,...shelves,glass,spin,lb],VL.count(c,1.5),{dress:'trd_civvy',lines:TRD.LK.cust.slice().reverse()});
    for(const b of wb) if(c.chance(.6)) c.sit(b,0,TRD.who(c,{role:'Customer',dress:'trd_civvy',lines:TRD.LK.out}));
    if(bench&&h>=9&&h<17) TRD.worker(c,bench,{role:'Apprentice',dress:'trd_apprentice',lines:TRD.LK.appr}); }
  else if(staff){ const it=late?bench||ctr:ctr; if(it) TRD.worker(c,it,{role:'Locksmith',dress:'trd_lock',lines:TRD.LK.shut},.42); }
  TRD.lightsFollow(c);
}};

// ================================================================ paint: Wet Paint Co. Tins by colour, the chart wall, the tinting machine and shaker, ladders and dust sheets
TRD.hsl=(h,s,l)=>{ const k=n=>(n+h*12)%12,a=s*min(l,1-l),f=n=>l-a*max(-1,min(k(n)-3,9-k(n),1)); return [f(0),f(8),f(4)]; };
// a paint tin: steel body, its colour on the label, the lid, a wire handle on the big ones
TRD.tin=(m,x,y,z,r,h,col,lid=true)=>{ m.cyl(x,y,z,r,r,h,7,FM.steel,false); m.cyl(x,y+h*.16,z,r+.002,r+.002,h*.68,7,fc(0xf1ede4),false); m.cyl(x,y+h*.36,z,r+.004,r+.004,h*.3,7,fc(col),false); if(lid){ m.cyl(x,y+h,z,r*.98,r*.98,.008,7,FM.dgrey); if(r>.075) m.tube([x-r,y+h*.8,z],[x,y+h+.04,z],.003,3,FM.steel); } };
// a paint colour as the trade sells it: a third of everything is a white of some sort, the rest by hue h at middling strength
TRD.paintCol=(r,h)=>r()<.33?TRD.hsl(.08+r()*.08,.15+r()*.2,.84+r()*.1):TRD.hsl((h+1)%1,.3+r()*.3,.32+r()*.4);
// steel shelving of tins arranged by colour, the hue running along the shelf (o.double: both faces)
FURN.trd_tins={w:1.2,d:.45,h:1.9,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.45,h=o.h||1.9,r=rg(c),hw=w/2,two=!!o.double,S=FM.steel,h0=o.hue??r(),n=5;
  if(!two) m.box(0,0,-d/2+.012,hw,h,.012,FM.lgrey); for(const s of [-1,1]) for(const b of [-1,1]) m.box(s*(hw-.02),0,b*(d/2-.02),.02,h,.02,S,0,15);
  for(let i=0;i<n;i++){ const y=.08+i*(h-.1)/n,big=i<2,rad=big?.085:.06,ht=big?.19:.13; m.box(0,y-.02,0,hw,.02,d/2,S,0,63); m.box(0,y-.05,d/2,hw-.02,.03,.004,fc(0xf4efe6),0,1);
    for(const side of two?[1,-1]:[1]) for(let x=-hw+.04+rad,k=0;x<hw-rad-.02;x+=rad*2+.015,k++){ if(r()<.06) continue; const t=(x+hw)/w,col=TRD.paintCol(r,h0+t*.3+(side<0?.5:0));
      TRD.tin(m,x,y,side*(d/4-.0),rad,ht,col); } }
  if(o.top!==false) m.box(0,h,0,hw,.02,d/2,S,0,63); }};
// a grid of colour chips w x h from its bottom-left corner x0,y0 in the plane z, hues across and light to dark down (f: face, 1 +z or 2 -z)
TRD.chips=(m,x0,y0,w,h,z,f=1)=>{ const nx=max(6,floor(w/.085)),ny=max(4,floor(h/.085)),cw=w/nx,ch=h/ny,sz=f===1?1:-1;
  for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const g=.3+j*.6/ny,col=i===nx-1?[g,g,g]:TRD.hsl(i/(nx-1),.6,.86-j*.72/ny); m.box(x0+(i+.5)*cw,y0+(ny-1-j)*ch+ch*.1,z+sz*.002,cw*.42,ch*.8,.002,fc(col),0,f); } };
// a board of colour chips (hang it)
FURN.trd_swatches={w:2.0,d:.04,h:1.2,col:false,build(m,o){ const w=o.w||2.0,h=o.h||1.2,hw=w/2; m.box(0,0,-.012,hw,h,.012,FM.white,0,63); frame2(m,0,0,.002,w+.02,h+.02,FM.dgrey,.016);
  m.box(0,h-.1,.002,hw-.05,.06,.002,fc(0x2f3d55),0,1); TRD.chips(m,-hw+.05,.05,w-.1,h-.2,.002); }};
// a low cabinet of colour cards in stepped tiers, fan decks on top: the colour counter's lower half
FURN.trd_cardrack={w:1.6,d:.45,h:.95,front:.5,build(m,o,it,c){ const w=o.w||1.6,hw=w/2,r=rg(c),Wt=fc(0xf2efe8,'GLOSS',{a:.15}); m.box(0,0,0,hw,.62,.22,Wt); m.box(0,0,.221,hw-.02,.08,.002,FM.dgrey,0,1);
  for(let j=0;j<3;j++){ const y=.62+j*.1,z=.16-j*.14; m.box(0,0,z-.08+.015,hw,y,.065,Wt,0,31); m.box(0,y,z+.06,hw,.001,.003,FM.dgrey,0,1);
    for(let x=-hw+.04,k=0;x<hw-.03;x+=.055,k++) m.box(x,y,z+.02,.022,.07+r()*.02,.003,fc(TRD.hsl(((x+hw)/w*.95+j*.02)%1,.55+r()*.2,.32+j*.17)),0,31); }
  for(const x of [-hw*.6,0,hw*.6]){ for(let i=0;i<7;i++) m.box(x,.95,-.12,.025,.13,.004,fc(TRD.hsl((i/7+x)%1,.6,.5)),(i-3)*.22,31); } }};
// a free-standing stand of colour charts, both faces (the middle of the floor when the walls will not take one)
FURN.trd_cardstand={w:1.0,d:.5,h:1.8,front:.5,build(m,o){ const w=o.w||1.0,hw=w/2,G=FM.dgrey; m.box(0,0,0,hw,.06,.25,G); for(const s of [-1,1]) m.box(s*(hw-.03),.06,0,.025,1.7,.03,G);
  m.box(0,.55,0,hw-.06,1.2,.025,FM.white); for(const f of [1,2]) TRD.chips(m,-hw+.1,.62,w-.2,1.0,f===1?.026:-.026,f); m.box(0,1.62,0,hw-.06,.12,.03,fc(0x2f3d55)); }};
// the tinting machine: a carousel of colourants over the nozzle, a tin waiting under it, the screen on its arm
FURN.trd_tinter={w:.9,d:.6,h:1.6,front:.6,build(m,o,it,c){ const r=rg(c),W=fc(0xeeeae2,'GLOSS',{a:.2}); m.box(0,0,0,.45,.95,.3,W); m.box(0,.25,.301,.35,.35,.004,fc(0xd8d3c8),0,1);
  m.box(0,.95,0,.45,.03,.3,FM.dgrey,0,63); m.cyl(0,.98,-.02,.36,.36,.06,16,W); const cols=[0xd9a62e,0xc2452a,0x2f5d8a,0x1c1c1e,0xf3f1ec,0x5d7a4a,0x8a3f4a,0xd2642a,0x6b4630,0x2fb5a8,0x7a4a8a,0xe8c84a];
  for(let i=0;i<12;i++){ const a=i/12*TAU,x=cos(a)*.28,z=-.02+sin(a)*.28; m.cyl(x,1.04,z,.045,.045,.26,8,fc(0xe8e6e0,'GLOSS',{a:.5})); m.cyl(x,1.3,z,.046,.03,.04,8,fc(cols[i])); m.cyl(x,1.06,z,.047,.047,.1,8,fc(cols[i]),false); }
  m.cyl(0,1.04,-.02,.12,.08,.38,10,FM.lgrey); m.box(0,.72,.12,.1,.08,.08,FM.dgrey); TRD.tin(m,0,.5,.12,.085,.19,[.9,.9,.88],false); m.box(0,.48,.12,.2,.02,.15,FM.steel,0,63);
  m.tube([.4,.95,-.25],[.48,1.5,-.25],.015,4,FM.dgrey); m.box(.48,1.42,-.2,.16,.2,.02,FM.black,-.3); m.box(.48,1.45,-.18,.14,.15,.001,o.on===false?FM.black:FM.screen,-.3,1); },light:o=>o.on===false?[]:[[0,.2,1.5,.2,'cool',.6]]};   // (o.on false: switched off for the night)
// the shaker: a grey box with a window, a tin clamped inside it
FURN.trd_shaker={w:.7,d:.6,h:1.0,front:.5,build(m,o){ const G=fc(0x8d8f8f,'GLOSS',{a:.25}); m.box(0,0,0,.35,1.0,.3,G); m.box(0,.35,.301,.26,.42,.004,FM.screen,0,1); m.box(0,.4,.2,.22,.02,.08,FM.chrome,0,63);
  TRD.tin(m,0,.42,.2,.08,.18,TRD.hsl(.08,.6,.5)); m.box(0,.64,.2,.22,.02,.08,FM.chrome,0,63); for(const [x,col] of [[-.2,0x2f8a4a],[-.12,0xc2452a]]) m.cyl(x,.86,.3,.025,.025,.0,8,fc(col)); m.box(.15,.84,.301,.08,.05,.002,FM.black,0,1); }};
// tins stacked in a pyramid on a low plinth (a window display)
FURN.trd_pyramid={w:1.0,d:.45,h:.6,build(m,o,it,c){ const w=o.w||1.0,r=rg(c),rows=o.rows||3,rad=.07,ht=.14,h0=r(); m.box(0,0,0,w/2,.08,.22,fc(o.col||FM.white),0,31);
  for(let j=0;j<rows;j++){ const n=max(1,floor((w-.06)/(rad*2+.01))-j*1),x0=-(n-1)*(rad*2+.01)/2; for(let i=0;i<n;i++) TRD.tin(m,x0+i*(rad*2+.01),.08+j*(ht+.01),0,rad,ht,TRD.hsl((h0+i*.07+j*.2)%1,.5,.5)); } }};
// a pegboard of brushes and rollers (hang it)
FURN.trd_brushes={w:1.0,d:.06,h:.9,col:false,build(m,o,it,c){ const w=o.w||1.0,h=o.h||.9,r=rg(c),hw=w/2; m.box(0,0,-.012,hw,h,.012,fc(0xb08a5a,'BOX'),0,63); frame2(m,0,0,.002,w+.02,h+.02,FM.dark,.016);
  for(let x=-hw+.1;x<hw-.08;x+=.11+r()*.03){ const bw=.025+r()*.04,y=h-.12; m.box(x,y,.003,.003,.003,.012,FM.chrome,0,63); m.box(x,y-.16,.02,.008,.15,.008,fc(r()<.5?0xc2452a:FM.pine.c),0,63); m.box(x,y-.21,.02,bw/2+.004,.05,.012,FM.chrome,0,63); m.box(x,y-.3,.02,bw/2,.09,.01,fc(0x6b4630),0,63); }
  for(let x=-hw+.18;x<hw-.15;x+=.3){ const y=.32; m.tube([x-.11,y,.05],[x+.11,y,.05],.035,8,fc(r()<.5?0xf3f1ec:0xd9c9a8)); m.tube([x+.11,y,.05],[x+.14,y-.08,.03],.006,4,FM.steel); m.tube([x+.14,y-.08,.03],[x+.14,y-.22,.03],.012,5,fc(0xc2452a)); } }};
// a table of tester pots in rows by colour, a test board propped at the back covered in dabs
FURN.trd_testers={w:1.4,d:.7,h:.9,front:.55,build(m,o,it,c){ const r=rg(c),T=fc(0xf2efe8); m.box(0,.84,0,.7,.06,.35,T); legs4(m,.66,.31,.84,.025,FM.steel);
  for(let i=0;i<12;i++) for(let j=0;j<4;j++){ const x=-.6+i*.11,z=.25-j*.1; m.cyl(x,.9,z,.028,.028,.07,6,fc(0xf1ede4)); m.cyl(x,.97,z,.03,.03,.012,6,fc(TRD.hsl((i/12+j*.04)%1,.45+j*.05,.62-j*.09))); }
  m.box(0,.9,-.3,.62,.55,.012,FM.white); for(let k=0;k<26;k++) m.box(-.55+r()*1.1,.95+r()*.45,-.287,.03+r()*.04,.04+r()*.03,.002,fc(TRD.hsl(r(),.5,.35+r()*.4)),0,1); }};
// a pallet of tins from the wholesaler, all one colour, three layers high
FURN.trd_tinpallet={w:1.2,d:1.0,h:.75,build(m,o,it,c){ const r=rg(c),col=TRD.paintCol(r,r()); m.box(0,0,0,.6,.12,.5,FM.pine); m.box(0,.12,0,.6,.02,.5,fc(0x9a8a72),0,16);
  for(let k=0;k<3;k++) for(let i=0;i<6;i++) for(let j=0;j<5;j++) if(k<2||r()<.7) TRD.tin(m,-.5+i*.2,.14+k*.2,-.4+j*.2,.09,.19,col); }};
// a heap of folded and crumpled dust sheets, spotted with old paint
FURN.trd_dustsheet={w:.8,d:.6,h:.35,build(m,o,it,c){ const r=rg(c),C=fc(o.col||0xe6dcc6); m.blob(0,.12,0,.38,.13,.28,C,floor(r()*99),.18,0); m.box(.05,0,-.05,.34,.12,.24,C,.2,31);
  for(let i=0;i<7;i++){ const a=r()*TAU,k=r()*.22; m.box(cos(a)*k,.2+r()*.05,sin(a)*k*.8,.02+r()*.03,.012,.02+r()*.02,fc(TRD.hsl(r(),.6,.5)),r()*3,16); } }};
// a patch of wall just painted (hang it): glossy fresh colour with a roller line still in it
FURN.trd_fresh={w:1.2,d:.02,h:1.0,col:false,build(m,o){ const w=o.w||1.2,h=o.h||1.0,col=o.col||[.2,.45,.6]; m.box(0,0,-.004,w/2,h,.004,fc(col,'GLOSS',{a:.75}),0,1); m.box(w/2-.08,.1,.0,.04,h-.15,.002,fc(mulc(col,1.15),'GLOSS',{a:.75}),0,1); }};
Object.assign(PEDLOOK,{ trd_paint:()=>makeLook({top:0xefece4,bot:0xe8e4da,shoe:0x3a3530,acc:pick([0x2f5d8a,0xc2452a,0x5d7a4a],R),wear:['trouser','sleeve',R()<.6?'cap':'hairS']}),   // decorators in their whites (customers)
  trd_paintshop:()=>makeLook({top:pick([0xf2efe6,0xdfe8ee],R),bot:0x2e3440,shoe:0x2a2320,acc:pick([0x2f5d8a,0xc2452a,0x5d7a4a],R),wear:['trouser','waist','sleeve',R()<.6?'hairS':'bun']}) });   // the shop's own, in a tabard
TRD.COLS=['Harbour at Dusk','Ferry Queue Grey','Underside of a Gull','Lighthouse Keeper’s Tea','Volcanic Afternoon','Saltmarket Brick','Fog, Lifting','Damp Postcard','Fumarole Yellow','Wet Basalt','Second Coat','Landlord’s Magnolia','Not Quite White','Rather Too Orange','Seafoam Whisper','Bus Shelter Green','Old Ferry Ticket','Midnight Before Payday'];
TRD.PT={
  bought:['In a carrier bag that will be paint-coloured by the time you get home.', 'Rung up on a till with a fingerprint in every colour the shop has ever sold.', 'Handed over with a free stirring stick, whatever it was you bought.'],
  tin:['The lid goes on with a mallet and a dab of the colour on top, so you know which tin is which.', 'Handed over with a stirring stick: “Stir. Then stir again. Then you think you’ve stirred.”'],
  cons:['What room is it for? No, what mood is it for?','Everybody wants white. There are forty-one whites. Choose carefully.','That’s a very brave green. I respect it. I wouldn’t live in it.','Two coats. Always two coats. The first coat is only a rumour.',
    'Magnolia? Are you a landlord? You look like a landlord.','Bring me a chip of anything — a door, a shoe, a boat — and I’ll match it.','We named that one after the sea at six in the evening. It sold out by seven.'],
  cust:['I’ve painted this flat four times. Every landlord says “neutral”. None of them says which neutral.','Six tins of white and a ladder. And the patience of a saint, which they don’t stock.','I wanted a blue like the harbour. She asked “which day?”',
    'I’ve got paint in my hair, my ear and, somehow, my wallet.','The chart says “Seafoam Whisper”. I say green. We’re both right.'],
  shut:['We’re shut. The wet paint sign is just a sign. Probably.','Stock-take. Three hundred tins, four hundred lids. Every year.','Come back in the morning. The colours look different by daylight. So do I.'],
  mixer:['Stand back from the nozzle. It’s never squirted anyone. It’s been thinking about it.','Six drops of oxide red, two of black, a whisper of yellow. That’s “Harbour at Dusk”. Don’t tell anyone.',
    'Lighter, I add white. Darker, I add black. Cheaper, I add nothing and you go home.','A hundred thousand colours in that machine and every one of them is somebody’s kitchen.'],
  store:['Lids on, labels out, heaviest at the bottom. It’s not a job, it’s a philosophy.','If you hear a bang from the back, it’s a lid. It’s always a lid.'],
  charts:['A wall of colour chips, hundreds of shades in rows, each named by somebody at the end of a very long day.',()=>`You find a chip called “${pick(TRD.COLS,R)}”. It is, unmistakably, beige.`,'The chips run from white to almost black in every colour there is, and a few there isn’t.'],
  wet:['You touch it. It’s wet. The sign was right. Signs usually are.','There is now a fingerprint on the wall, and a wall on your fingerprint.','Nearly dry. You’ve made it worse.'],
  shake:['You press the button. The shaker grabs the tin and rattles it like a dog with a secret.','The whole counter hums. Somewhere in the back, a ladder joins in.','Ninety seconds of violent shaking. The tin comes out calm. You don’t.'],
  brush:['Brushes from a sable for window frames to a broom-wide one for the side of a ferry.','Rollers in plastic, trays in stacks, and a jar of stirring sticks, free to anyone who asks nicely.'],
  pyr:['A pyramid of tins in the window. Nobody dares buy from the bottom.','The tins in the window are arranged from sunrise to sunset. Somebody took a whole morning over it.'],
  test:[()=>`You dab “${pick(TRD.COLS,R)}” on the test board. It dries a completely different colour, as promised.`,'You add a stripe to the test board, among a hundred others. It is, briefly, the best one.',
    'Forty tester pots in rows. One of them has been opened by every customer since spring. It is “Not Quite White”.'],
  lad:['Stepladders, folded and leaning, every one of them speckled like a bird’s egg.','A ladder with a card on it: “FOR SALE. NOT FOR CLIMBING. WELL, YES, FOR CLIMBING. BUT AFTER.”'],
  sheets:['Dust sheets, folded and not, each one a map of every room it has ever saved.','A dust sheet with a perfect outline of a sofa in old blue paint.'],
};
TRD.mix=(c,tin)=>()=>{ const n=pick(TRD.COLS,R); if(tin){ const [wx,wy,wz]=c.wp(tin.x,tin.z,1.1); fx.puff(wx,wy,wz,.18,.9,.35,.9,.4); } sfx.beep(); UI.say('',`The machine thinks, whirrs and squirts six colourants into a tin. “${n},” says the consultant, writing it on the lid, and dabs some on a card for you.`,5200); };
TRD.ptMenu=(c,tin)=>VL.menu(c.name||'Wet Paint Co.','Paints, brushes, rollers and advice, some of it about paint.',[VL.buy('Have a colour mixed',6,'Any colour you can describe',()=>{ TRD.mix(c,tin)(); return ''; }),
  ...TRD.goods(TRD.PT.bought,[['Tin of emulsion',12,'Two and a half litres of “Not Quite White”',TRD.PT.tin],['Tin of gloss',14,'For doors, boats and regrets',TRD.PT.tin],['Tester pot',3,'For being wrong cheaply',()=>'You paint a square of it on the back of your hand. Bold.'],['Brush set',8,'Three sizes, one handle that will snap'],
    ['Roller and tray',10,'For walls, not ceilings, whatever they tell you'],['Dust sheet',5,'Pre-stained, for authenticity'],['Masking tape',2,'Beige. The great betrayer.']])]);
VEN.paint={name:'Wet Paint Co.',door:'the paint shop',ex:.8,hours:VL.open(8,17.5),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=17.5&&h<19.5,early=!open&&h>=7.5&&h<8,staff=late||early,{W,D,H}=c;
  const P=TRD.plan(c,{share:.3,max:4.2,front:{name:'shop',floor:TRD.sp(c,['lino','concrete','plank'],2),wall:TRD.sp(c,['white','plaster','grey'],3),light:{kind:'tube',col:'neutral',k:TRD.k(open,staff,1.5)}},
    back:{name:'stockroom',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:open||staff?1.2:TRD.OFF}}}),F=c.R(P.F);
  const run=TRD.run(c,P,[{kind:'counter',w:clamp(W*.3,1.1,1.8),col:FM.dgrey,top:FM.lgrey,till:true,stuff:false}],{back:1.15}),ctr=run[0]||null,zf=(ctr?ctr.z:F.z0+1.4)+.3+.75,fs=P.sd==='left'?'right':'left',os=P.sd;
  // the tinting machine and the shaker at the back wall beyond the counter (or behind it, served over it)
  const far=ctr?(P.sd==='left'?[(ctr.x+ctr.o.w/2+.6-F.x0)/(F.x1-F.x0),.85,.7]:[(ctr.x-ctr.o.w/2-.6-F.x0)/(F.x1-F.x0),.15,.3]):[.5];
  const TO={on:open||staff}; let tin=TRD.first(far.filter(t=>t>0&&t<1),t=>c.fit('trd_tinter',P.F,'back',t,TO));
  if(!tin&&ctr){ const [x,z]=c.at(ctr,0,-.95); if(c.fits('trd_tinter',x,z,0,TO)) tin=c.put('trd_tinter',x,z,0,TO); }
  // a narrow shop has no room for it at the back: it stands against a side wall just in front of the counter
  if(!tin) tin=TRD.first([[fs,zf+.55],[os,zf+.55],[fs,zf+1.4],[os,zf+1.4],[fs,zf+2.3]],([s,z])=>c.fit('trd_tinter',P.F,s,VL.tOf(c,P.F,s,s==='left'?F.x0:F.x1,z),TO));
  const behindTin=!!tin&&!!ctr&&VL.sideOf(tin)==='back'&&abs(tin.x-ctr.x)<ctr.o.w/2+.2;
  const shk=tin?TRD.first([.7,-.7,1.2,-1.2],dx=>{ const [x,z]=c.at(tin,dx+(dx>0?.1:-.1),.05); return c.tryPut('trd_shaker',x,z,tin.yaw,{keep:true}); }):null;
  // ladders and dust sheets in a front corner; down the side walls a colour counter (cards below, the chip board above) and tins,
  // the brushes, and a bay painted this morning with its sign; a gondola of tins in a wide shop; tins stacked in the window
  const lad=TRD.first([os,fs],s=>VL.corner(c,'trd_ladder',P.F,s==='left'?'lf':'rf',{})),ds=lad?TRD.first([[.75,.1],[-.75,.1],[.95,.12],[-.95,.12],[0,.8],[.6,.75],[-.6,.75]],([dx,dz])=>{ const [x,z]=c.at(lad,dx,dz); return c.tryPut('trd_dustsheet',x,z,lad.yaw+c.rr(-.3,.3),{keep:true}); }):null;
  let charts=null,fresh=null,brush=null; const hue=c.rr(0,1),T=k=>({kind:'trd_tins',w:1.2,hue:(hue+k*.17)%1});
  const chartBay={w:1.6,fn:(t,s)=>{ if(charts) return null; const it=c.fit('trd_cardrack',P.F,s,t,{keep:false,w:1.6}); if(!it) return null; it.up=VL.above(c,it,'trd_swatches',1.12,{w:1.6,h:min(1.1,H-1.4)}); return charts=it; }};
  const freshBay={w:1.1,fn:(t,s)=>{ if(fresh) return null; const up=c.hang('trd_fresh',P.F,s,t,.3,{w:1.1,h:min(1.4,H-.7),col:TRD.hsl(c.rr(0,1),.55,.45)}); if(!up) return null;
    const [x,z]=c.at(up,0,.3),a=c.tryPut('aboard',x,z,up.yaw,{col:FM.white}); if(!a){ c.drop(up); return null; } a.up=up; return fresh=a; }};
  const brushBay={w:1.0,fn:(t,s)=>{ if(brush) return null; const it=c.fit('shelf',P.F,s,t,{keep:false,w:1.0,d:.4,h:.9,n:2,goods:'boxes'}); if(!it) return null; it.up=VL.above(c,it,'trd_brushes',1.1,{w:1.0,h:min(.85,H-1.5)}); return brush=it; }};
  const shelves=[]; for(const s of [fs,os]){ const L=!charts?[chartBay,T(0),T(1),freshBay,T(2),T(3),T(4),T(5)]:[T(6),brushBay,T(7),freshBay,T(8),T(9),T(10),T(11)]; shelves.push(...TRD.seq(c,P.F,s,zf+.1,F.z1-.45,L,{max:6})); }
  if(!charts) for(const [x,z] of [[(F.x0+F.x1)/2,zf+.7],[(F.x0+F.x1)/2,zf+1.5],[F.x0+W*.3,zf+.9],[F.x1-W*.3,zf+.9]]){ charts=c.tryPut('trd_cardstand',x,z,0,{keep:true}); if(charts) break; }
  const gond=[]; if(W>=5.0){ const nx=W>=8?2:1; for(let i=0;i<nx;i++){ const x=F.x0+(F.x1-F.x0)*(i+.5)/nx; for(const z of [(zf+F.z1)/2+.2,(zf+F.z1)/2-.4]){ const it=c.tryPut('trd_tins',x,z,PI/2,{w:min(2.4,F.z1-zf-3.4),d:.6,h:1.5,double:true,hue:c.rr(0,1),keep:true}); if(it){ gond.push(it); break; } } } }
  const wins=TRD.window(c,P.F,'trd_pyramid',{w:1.0},2);
  const mx=(F.x0+F.x1)/2,tst=W>=7?TRD.first([[mx,(zf+F.z1)/2-.6],[mx,zf+1.2],[mx,(zf+F.z1)/2+.6]],([x,z])=>c.tryPut('trd_testers',x,z,0,{keep:true})):null;
  // the stockroom: racks of tins, a sink for the brushes, more dust sheets, a ladder
  const racks=[]; for(const s of ['back','left','right']) racks.push(...c.along('trd_tins',P.B,s,{gap:.05,max:4},{w:1.2,h:min(2.1,H-.4),hue:c.rr(0,1)}));
  const RB=c.R(P.B),pal=[]; if(RB.z1-RB.z0>=3.1&&RB.x1-RB.x0>=4.9) for(let k=0,n=RB.x1-RB.x0>=7?2:1;k<n;k++){ const it=c.tryPut('trd_tinpallet',RB.x0+(RB.x1-RB.x0)*(k+.5)/n,(RB.z0+RB.z1)/2+.1,c.rr(-.08,.08),{keep:true}); if(it) pal.push(it); }
  racks.push(...c.along('trd_tins',P.B,'front',{gap:.05,max:3},{w:1.2,h:min(2.1,H-.4),hue:c.rr(0,1)}));
  VL.wall(c,'basin',P.B,['right','left','front'],{},[.3,.7,.5]);
  // the dust sheets: a heap in a corner, else one thrown over the tins on the pallet, else wherever a wall has room
  let sheets=VL.corners(c,'trd_dustsheet',P.B,{},['bl','br','fl','fr','lb','rb','lf','rf']); if(!sheets&&pal[0]) sheets=c.put('trd_dustsheet',pal[0].x+.12,pal[0].z,pal[0].yaw+.35,{y:.74});
  if(!sheets) sheets=VL.wall(c,'trd_dustsheet',P.B,['front','left','right','back'],{},[.5,.25,.75,.1,.9]); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  if(tin&&!behindTin) VL.on(c,tin,open?'Have a colour mixed · $6':'Look at the tinting machine',open?{act:()=>price(6,TRD.mix(c,tin))}:{act:()=>UI.say('','Twelve canisters of colourant stand round the nozzle like a council waiting to be asked.',3800)});
  else if(ctr) TRD.over(c,ctr,0,open?'Have a colour mixed · $6':'Look at the tinting machine',null,open?{act:()=>price(6,TRD.mix(c,tin))}:{act:()=>UI.say('','Twelve canisters of colourant stand round the nozzle like a council waiting to be asked.',3800)});
  if(shk&&!behindTin) VL.lookAt(c,shk,'Shake a tin',TRD.PT.shake,{d:.45,act:()=>sfx.clank(undefined,0,0,.4)});
  if(charts) VL.lookAt(c,charts,'Look at the colour charts',TRD.PT.charts,{d:.5}); if(fresh) VL.lookAt(c,fresh,'Touch the wet paint',TRD.PT.wet,{d:.35,r:1.2});
  if(brush) VL.lookAt(c,brush,'Look at the brushes',TRD.PT.brush,{d:.5}); if(wins.length) VL.lookAt(c,wins[0],'Look at the window',TRD.PT.pyr,{d:.55});
  if(tst) VL.lookAt(c,tst,open?'Try a tester':'Look at the tester pots',TRD.PT.test,{d:.5});
  if(lad) VL.lookAt(c,lad,'Look at the ladders',TRD.PT.lad,{d:.45}); if((ds||sheets)&&!(lad&&hypot((ds||sheets).x-lad.x,(ds||sheets).z-lad.z)<1.2)) VL.lookAt(c,ds||sheets,'Look at the dust sheets',TRD.PT.sheets,{d:.45});
  VL.decor(c,P.F,{n:1,hang:['clock'],plant:false});
  // people
  if(open){ const p=ctr?VL.behind(c,ctr,{role:'Colour consultant',dress:'trd_paintshop',menu:TRD.ptMenu(c,tin),verb:'Talk to',lines:TRD.PT.cons}):null; if(!p&&ctr) VL.on(c,ctr,'Buy paint',{menu:TRD.ptMenu(c,tin)});
    if(tin&&!behindTin&&(c.busy>.45||c.chance(.6))) TRD.worker(c,tin,{role:'Mixer',dress:'trd_paintshop',lines:TRD.PT.mixer},.42,[.3,-.3,0]);
    TRD.browse(c,[...shelves,...gond,charts,...wins],VL.count(c,3),i=>({dress:i%2?'trd_paint':'trd_civvy',lines:i%2?TRD.PT.cust:TRD.PT.cust.slice().reverse()}));
    if(racks.length&&c.chance(.5)) TRD.worker(c,racks[0],{role:'Stockman',dress:'trd_apprentice',lines:TRD.PT.store,pose:'stand'},.45); }
  else if(staff){ const o={role:'Colour consultant',dress:'trd_paintshop',lines:TRD.PT.shut}; if(!(ctr&&VL.behind(c,ctr,o))) TRD.worker(c,racks[0],o,.45); if(ctr) TRD.books(c,ctr,.35-ctr.o.w/2); }
  TRD.lightsFollow(c);
}};

// ================================================================ grocer: the Pickle Exchange (a deli-grocer: walls of jars, the pickle barrel, a counter at the back) and
// Midnight Fruit (open until two: fruit and veg on stands, chillers, the till by the door when there is room)
TRD.isMF=c=>/MIDNIGHT/i.test(c?.name||'');
// produce: [radius, colours, height and length factors]
TRD.CROP={apple:[.04,[0xc2452a,0xa83a2a,0x8fae3a],1,1],orange:[.042,[0xe0832a],1,1],lemon:[.035,[0xe8cf3a],.85,1.2],lime:[.032,[0x6a9a2a],.9,1],tomato:[.036,[0xd0382a],.85,1],pear:[.038,[0xb8c04a],1.3,1],
  potato:[.042,[0xb08a5a],.7,1.2],onion:[.04,[0xc8955a,0x8a3f4a],.9,1],cabbage:[.085,[0x6b8f3a,0x8aa85a],.9,1],aubergine:[.036,[0x3a1f3a],.9,2.2],pepper:[.04,[0xc2302a,0x3a8a2a,0xe0b02a],1,1],
  melon:[.09,[0xc8c86a,0x6a8a3a],.9,1.1],grapes:[.024,[0x5a2a4a,0x9ab84a],1,1],carrot:[.02,[0xe0702a],1,4.5],banana:[.028,[0xe8cf3a],.8,4.2],plum:[.03,[0x5a2a4a],1,1]};
TRD.CROPK=Object.keys(TRD.CROP);
// one kind of produce heaped in an area hx by hz about x,z on a floor at y: a layer and a mound on it
TRD.crop=(m,x,y,z,hx,hz,kind,r)=>{ const [rad,cols,sy,sz]=TRD.CROP[kind]||TRD.CROP.apple,sp=rad*2.1,spz=sp*sz,nx=max(1,floor(hx*2/sp)),nz=max(1,floor(hz*2/spz)),ox=(hx*2-nx*sp)/2,oz=(hz*2-nz*spz)/2;
  for(let k=0;k<2;k++) for(let i=0;i<nx-k;i++) for(let j=0;j<nz-k;j++){ if(k&&r()<.3) continue; m.blob(x-hx+ox+sp*(i+.5+k*.5),y+rad*sy*(1+k*1.5),z-hz+oz+spz*(j+.5+k*.5),rad,rad*sy,rad*sz,fc(cols[floor(r()*cols.length)]),floor(r()*99),.12,0); } };
// an open wooden crate of one kind of produce
TRD.crate=(m,x,y,z,hx,hz,kind,r,h=.09)=>{ const W=FM.pine; m.box(x,y,z,hx,.015,hz,W,0,63); for(const s of [-1,1]){ m.box(x+s*(hx-.008),y,z,.008,h,hz,W,0,63); m.box(x,y,z+s*(hz-.008),hx,h,.008,W,0,63); } TRD.crop(m,x,y+.015,z,hx-.02,hz-.02,kind,r); };
// a greengrocer's stand: steps under green cloth, a crate of something on every step, price cards on the front row (o.double: both faces; o.kinds: what goes in them)
FURN.trd_produce={w:1.2,d:.9,h:.95,front:.5,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.9,two=!!o.double,r=rg(c),hw=w/2,G=fc(0x4f7a32),n=o.n??(two?2:3),y0=o.y0??.38,st=o.step??.2,td=(two?d/2:d)/n,nc=max(1,round(w/.42)),cw=w/nc,K=o.kinds||TRD.CROPK,k0=floor(r()*K.length);
  for(const sd of two?[1,-1]:[1]) for(let j=0;j<n;j++){ const y=y0+j*st,z0=sd*(d/2-j*td),zc=z0-sd*td/2; m.box(0,0,zc,hw,y,td/2,G,0,31);
    for(let i=0;i<nc;i++){ const x=-hw+cw*(i+.5); TRD.crate(m,x,y,zc,cw/2-.015,td/2-.02,K[(k0+i+j*nc+(sd<0?3:0))%K.length],r); if(j===0) m.box(x,y-.06,z0+sd*.002,.045,.035,.002,FM.white,0,sd>0?1:2); } }
  if(!two) m.box(0,0,-d/2+.01,hw,y0+(n-1)*st+.12,.01,G); }};
// a dresser of jars: gherkins, beetroot, onions, lemons, chillies, sauerkraut, eggs; the big jars at the bottom
TRD.PICK=[0x4d5a22,0x6a1f3a,0xe6dcc0,0xd8b83a,0xb8362a,0xd8cf9a,0xefe6cf,0xb85a2a,0x7a8a3a];
TRD.jar=(m,x,y,z,r,h,col)=>{ m.cyl(x,y,z,r,r,h*.84,8,fc(col,'GLOSS',{a:.55}),false); m.cyl(x,y+h*.84,z,r,r*.82,h*.06,8,fc(col,'GLOSS',{a:.8}),false); m.cyl(x,y+h*.9,z,r*.84,r*.84,h*.1,8,fc(r>.08?0xb8362a:0xc8a24a)); m.cyl(x,y+h*.3,z,r+.002,r+.002,h*.26,8,fc(0xf2ead6),false); };
FURN.trd_jars={w:1.2,d:.4,h:1.9,front:.45,build(m,o,it,c){ const w=o.w||1.2,d=o.d||.4,h=o.h||1.9,hw=w/2,r=rg(c),Wd=fc(o.col||0x6b4a2e),n=4; m.box(0,0,-d/2+.01,hw,h,.01,Wd); for(const s of [-1,1]) m.box(s*(hw-.015),0,0,.015,h,d/2,Wd);
  for(let i=0;i<n;i++){ const y=.06+i*(h-.1)/n,jr=i===0?.1:i===1?.075:.058,jh=i===0?.32:i===1?.25:.18; m.box(0,y-.02,0,hw,.02,d/2,Wd,0,63);
    for(let x=-hw+.03+jr;x<hw-jr-.02;x+=jr*2+.02) TRD.jar(m,x,y,.01,jr,jh,TRD.PICK[floor(r()*TRD.PICK.length)]); }
  m.box(0,h,0,hw+.02,.03,d/2+.01,Wd,0,63); }};
// the pickle barrel: oak, iron hoops, brine to the brim, pickles bobbing, the tongs across it
FURN.trd_pbarrel={w:.62,d:.62,h:.9,build(m,o,it,c){ const r=rg(c),Wd=fc(0x8a5a2a); m.cyl(0,0,0,.27,.3,.45,12,Wd,false); m.cyl(0,.45,0,.3,.28,.43,12,Wd,false); for(const y of [.1,.42,.78]) m.cyl(0,y,0,.305,.305,.035,12,FM.iron,false);
  m.cyl(0,.87,0,.28,.28,.01,12,fc(0x7a7a3a,'GLOSS',{a:.85})); for(let i=0;i<8;i++){ const a=r()*TAU,k=r()*.19; m.blob(cos(a)*k,.885,sin(a)*k,.022,.016,.055,fc(0x4d5a22),floor(r()*99),.15,0); }
  m.tube([-.3,.9,.05],[.3,.9,-.02],.008,4,FM.chrome); }};
// a shop scale with a red body, a dial and a steel pan
FURN.trd_scale={w:.36,d:.3,h:.45,build(m){ const B=fc(0xb8362a,'GLOSS',{a:.4}); m.box(0,0,0,.16,.08,.13,B); m.box(0,.08,-.07,.08,.24,.05,B); TRD.disc(m,0,.25,-.02,.085,.012,14,FM.white,true); m.box(0,.24,-.006,.004,.06,.002,FM.black,.6,1);
  m.cyl(0,.08,.04,.02,.02,.24,6,FM.chrome); m.cyl(0,.32,.04,.15,.13,.03,12,FM.steel); }};
// crates of produce three high in the storeroom, and sacks of potatoes and onions
FURN.trd_cratestack={w:.9,d:.6,h:.85,build(m,o,it,c){ const r=rg(c); for(let i=0;i<2;i++) for(let k=0;k<3;k++){ if(k===2&&r()<.4) continue; const x=-.22+i*.45; if(k<2){ m.box(x,k*.28,0,.21,.27,.28,FM.pine,0,31); m.box(x,k*.28+.27,0,.2,.003,.27,fc(0x3a3020),0,16); } else TRD.crate(m,x,k*.28,0,.21,.28,TRD.CROPK[floor(r()*TRD.CROPK.length)],r,.2); } }};
FURN.trd_sacks={w:1.0,d:.6,h:.6,build(m,o,it,c){ const r=rg(c),S=fc(0xa8906a); for(let i=0;i<3;i++){ const x=-.32+i*.32; m.blob(x,.27,0,.15,.27,.17,S,floor(r()*99),.12,1); m.cyl(x,.52,0,.05,.03,.06,6,S); TRD.crop(m,x,.5,.0,.06,.06,r()<.5?'potato':'onion',r); } }};
Object.assign(PEDLOOK,{ trd_grocer:()=>makeLook({top:0x3d5a3a,bot:0x2e3440,shoe:0x2a2320,acc:0xefe8d8,wear:['trouser','waist','sleeve',R()<.5?'hairS':'cap']}),
  trd_deli:()=>makeLook({top:0xf2efe6,bot:0x2b2b2d,shoe:0x1b1817,acc:0x6a1f3a,wear:['trouser','waist','sleeve','hairS']}) });
TRD.GR={
  bought:['Into a brown paper bag, the top folded over twice.', 'Into a string bag, heavy things at the bottom, as is the law.', 'Added up in pencil on the back of a paper bag, twice, with the same answer both times, to everyone’s surprise.'],
  px:['Everything’s better pickled. Eggs. Onions. Opinions.','That jar’s older than you. It’s at its best. So, I hope, are you.','The Exchange part? Bring the jar back and I fill it. The only market on the island that never crashes.',
    'Gherkins on the left, cornichons on the right. Don’t call them the same thing in here.','Brine is just the sea after a good education.','We had a run on beetroot in the spring. Nobody knows why. Nobody asked.','A sandwich? Cheese and pickle. There is no other sandwich.'],
  mf:['Fruit doesn’t sleep, so neither do I. We get on.','Two in the morning, you get two kinds of customer: the hungry and the honest. You look hungry.','Bananas are cheaper after midnight. They know what they’ve done.',
    'The melons come in on the four o’clock ferry. Don’t ask me what they do on the crossing.','I once sold a lemon to the mayor at three in the morning. I didn’t ask. He didn’t say.','Lights on, door open, kettle on. That’s the whole business plan.','If it’s round and it’s here, it’s fruit. Mostly.'],
  cust:['I came in for milk. I’m leaving with a pineapple. Every time.','Is that avocado ripe? It’s been “nearly ripe” since Tuesday.','Three lemons, two limes and whatever that knobbly thing is.','My gran swore by the pickled onions here. Swore at them too, now and then.','They’ve put the biscuits by the till again. It’s a trap and I walk into it.',
    'Every week I ask him what the purple one is. Every week he tells me. Every week I forget.','The bag always splits on the hill. I’ve started buying sturdier fruit.','I’m only here for the pickled eggs. Don’t look at me like that. You’re here too.'],
  night:['Just finished a shift. I want an orange and I want it now.','Taxi’s outside. One banana. Don’t judge me.','I couldn’t sleep. I thought: grapes.','Is it too late for a melon? It feels too late for a melon.','My ship sails at six. I’m not getting scurvy, not again.','I’ve been dancing since nine. I need something that grew on a tree.','Baby’s asleep at last. I’m celebrating with a pineapple, if you’ve got one.'],
  boy:['Tins label-out, fruit stalk-up. That’s the whole job. That and the ladder.','If you squeeze it, you buy it. That’s not the rule. It should be.','A coconut fell on a man in here once. He bought it. Fair’s fair.'],
  shut:['We’re shut. The fruit is resting.','Closed. Come back when the bread does.','Counting tins. If you’re not a tin, I can’t help you.'],
  squeeze:['You squeeze an avocado. Not ripe. You squeeze another. Too ripe. There is no middle.','You knock on a melon. Something inside knocks back. Probably the melon.','Apples polished to a shine you could do your hair in.','A pyramid of oranges. You take one from the bottom, in your mind only.'],
  weigh:['You put an apple on the scale. The needle thinks about it and settles on “apple”.','The scale says a pound and a bit. It has said a pound and a bit since about 1971.','You weigh a lemon. Lighter than it looks. Most things are, round here.'],
  chill:['The chiller hums a low note, like a fridge doing an impression of a ship.','Milk, juice, fizzy water and one bottle of something nobody has ever bought.','Cold air rolls out over your shoes. The yoghurts look at you.'],
  cards:['A card in biro: “LODGER WANTED. MUST LIKE GULLS.”','“LOST: GREY CAT. ANSWERS TO NOTHING.”','“FOR SALE: ROWING BOAT, ONE OAR. OFFERS.”','“PIANO LESSONS. NEIGHBOURS PLEASE NOTE.”','“FOUND: A KEY. IT IS NOW MY KEY.”'],
  jars:['Jars of everything that keeps: gherkins, beetroot, onions, lemons, eggs, and a few things that are keeping a secret.','A jar labelled “1998 VINTAGE”. The gherkins inside look wise.','The jars run by colour, lemon to beetroot. Somebody here loves this.'],
};
TRD.pickle=()=>{ if(PL.hp>=100){ UI.say('','You fish out a pickle with the tongs and eat it on the spot. Sharp, cold and not remotely needed. The pickler nods anyway.',3800); return; } const g=VL.freeHeal(2,60); UI.say('',g?'You fish a pickle out of the barrel with the tongs. Sharp, cold and, somehow, cheering.':'You lift the tongs. The pickles look up at you. You put the tongs down. Later.',3800); };
TRD.grape=()=>{ if(PL.hp>=100){ UI.say('','You pop a grape, for tasting. Sweet and cold, and you weren’t even hungry. Nobody saw. Everybody saw.',3800); return; } const g=VL.freeHeal(2,60); UI.say('',g?'One grape, for tasting. Sweet. You’d buy a bunch, if you were the sort of person who buys a bunch.':'You eye the grapes. They eye you back. Not now.',3800); };
TRD.grMenu=(c,mf)=>mf?VL.menu(c.name||'Midnight Fruit','Fruit, vegetables and the basics until two in the morning.',[VL.food('An orange',1,4,'You peel it in one go. A small triumph at an odd hour.'),VL.food('A banana',1,4,'Perfectly ripe, for about another hour.'),
    VL.food('Bunch of grapes',3,8,'You eat them one at a time, like a Roman with a bus to catch.'),VL.food('Half a melon',4,12,'Cold, sweet, and all down your sleeve.'),VL.food('Egg and cress sandwich',4,15,'Made at six. It is now well after six. Still good.'),
    ...TRD.goods(TRD.GR.bought,[['Pint of milk',1,'For the morning, which is coming'],['Loaf of bread',2,'Yesterday’s, priced as such'],['Tin of beans',1,'The island’s favourite emergency'],['Box of matches',1,'For candles, or the stove'],['Pineapple',3,'For an occasion you haven’t thought of yet']])])
  :VL.menu(c.name||'Pickle Exchange','Pickles, preserves, fruit, vegetables and opinions.',[VL.food('A pickled egg',1,3,'You eat a pickled egg. It is a commitment.'),VL.food('Cheese and pickle sandwich',4,15,'Thick bread, sharp cheese, a pickle with ambitions.'),
    VL.food('An apple',1,4,'Crisp. It squeaks.'),VL.food('Bag of cherries',3,8,'You spit the stones politely into your hand. All nine.'),
    ...TRD.goods(TRD.GR.bought,[['Jar of gherkins',5,'Dill, garlic and a grudge',()=>'The jar goes in a sheet of newspaper so it won’t clink. It clinks.'],['Pickled onions',4,'Eyes water on opening',()=>'Wrapped in newspaper, then in more newspaper. The smell gets out anyway, politely.'],['Pickled beetroot',4,'Stains everything it loves',()=>'The pickler wipes a purple ring off the counter where the jar stood. It does not come off. Nothing does.'],['Loaf of bread',2,'Baked this morning, the baker says'],['Pint of milk',1,'From a cow on the far side of the island']])]);
VEN.grocer={name:'Grocer',door:'the grocer’s',ex:.82,hours:(h,c)=>TRD.isMF(c)?VL.open(10,2)(h):VL.open(8,19)(h),busy:(h,c)=>TRD.isMF(c)?(h>=2&&h<10?.08:h<2?.55:h<17?.5:.9):VL.busy.shop(h),build(c){
  const mf=TRD.isMF(c),open=c.isOpen,h=c.hour,late=!open&&(mf?h>=2&&h<3:h>=19&&h<20.5),early=!open&&(mf?h>=9.5&&h<10:h>=7.5&&h<8),staff=late||early,{W,D,H}=c,G=TRD.GR,lines=mf?G.mf:G.px;
  const P=TRD.plan(c,{share:.28,max:4.0,front:{name:'shop',floor:mf?TRD.sp(c,['lino','terrazzo','bigtile'],2):TRD.sp(c,['checker','tile','plank'],2),wall:mf?TRD.sp(c,['white','mint','sky'],3):TRD.sp(c,['cream','sage','butter'],3),
    light:{kind:'tube',col:mf?'cool':'warm',k:TRD.k(open,staff,mf?1.6:1.4)}},back:{name:'storeroom',floor:'concrete',wall:'grey',light:{kind:'tube',col:'warm',k:open||staff?1.1:TRD.OFF}}}),F=c.R(P.F),d0=c.doors[0];
  const K=mf?['apple','orange','banana','grapes','melon','plum','lemon','pear','lime']:['potato','onion','carrot','cabbage','tomato','apple','pepper','aubergine','lemon'];
  // the window: produce stands either side of the door
  const wins=TRD.window(c,P.F,'trd_produce',{w:1.2,d:.7,n:2,y0:.2,step:.16,h:.6,kinds:K},2);
  // the counter: Midnight Fruit's till by the door when there is room, otherwise across the back (the Pickle Exchange's deli counter always)
  let ctr=null,deli=null; const CT={col:mf?FM.white:fc(0x3d5a3a),top:mf?FM.lgrey:FM.oak,till:true,stuff:false};
  if(mf&&W>=4.4&&d0){ const gl=d0.lx-d0.w/2-F.x0,gr=F.x1-(d0.lx+d0.w/2),sl=gl>=gr?'left':'right',e=sl==='left'?1:-1,X=sl==='left'?F.x0:F.x1;
    if(max(gl,gr)>=1.9) for(const dz of [2.0,2.6,3.2]){ ctr=c.tryPut('counter',X+e*1.15,F.z1-dz,e*PI/2,{...CT,w:1.5,keep:true}); if(ctr) break; } }
  if(!ctr){ const run=TRD.run(c,P,[...(!mf&&W>=4.2?[{kind:'glasscounter',w:1.3,goods:'jars',col:FM.white,off:!open&&!staff}]:[]),{kind:'counter',...CT,w:clamp(W*.28,1.0,1.6)}],{back:1.15}); ctr=run.find(q=>q.kind==='counter')||null; deli=run.find(q=>q.kind==='glasscounter')||null; }
  const back=ctr&&!VL.sideOf(ctr).match(/left|right/),zf=back?ctr.z+.3+.75:F.z0+.6;
  // behind the counter, jars (or for Midnight Fruit the small things: matches, tea, batteries); the back wall beyond its end, more shelves
  if(back){ const run=[deli,ctr].filter(Boolean),xa=min(...run.map(q=>q.x-q.o.w/2)),xb=max(...run.map(q=>q.x+q.o.w/2)),Lw=F.x1-F.x0,hh=min(1.9,H-.5);
    if(mf) c.along('shelf',P.F,'back',{gap:.04,from:max(0,(xa-F.x0)/Lw),to:min(1,(xb-F.x0)/Lw),pad:.05,max:3},{w:1.0,d:.35,h:hh,n:6,goods:'boxes'}); else c.along('trd_jars',P.F,'back',{gap:.04,from:max(0,(xa-F.x0)/Lw),to:min(1,(xb-F.x0)/Lw),pad:.05},{w:1.0,h:hh});
    const [fa,fb]=P.sd==='left'?[(xb+1.0-F.x0)/Lw,1]:[0,(xa-1.0-F.x0)/Lw]; if(fb-fa>1.3/Lw) c.along('shelf',P.F,'back',{gap:.04,from:fa,to:fb,max:3},{w:1.2,d:.42,h:hh,n:5,goods:mf?'bottles':'jars'}); }
  else c.along('shelf',P.F,'back',{gap:.06,max:4},i=>({w:1.2,d:.42,h:min(1.9,H-.5),n:5,goods:['bread','boxes','bottles','cans'][i%4]}));
  const scale=ctr?TRD.on(c,ctr,'trd_scale',ctr.o.w/2-.32,-.02,{}):null;
  // the pickle barrel by the counter; chillers at the back of a side wall; down the walls produce at the front, then jars and tins
  const brl=!mf&&ctr?TRD.first([1,-1],s=>{ const [x,z]=c.at(ctr,s*(ctr.o.w/2+.55),.25); return c.tryPut('trd_pbarrel',x,z,0,{keep:true}); }):null;
  const fs=P.sd==='left'?'right':'left',os=P.sd,cs=ctr&&!back?VL.sideOf(ctr):null,fside=cs===fs?os:fs;
  const FR=[{kind:'drinksfridge',w:.8,col:mf?0x2f5d8a:0xc2452a}]; let fr=TRD.seq(c,P.F,fside,zf+.1,F.z1-.45,FR,{max:W>=5.5?3:2,gap:.02,keep:true});
  if(!fr.length) fr=TRD.seq(c,P.F,fside===fs?os:fs,zf+.1,F.z1-.45,FR,{max:2,gap:.02,keep:true});          // that wall is all window: the other one
  const PR={kind:'trd_produce',w:1.2,d:.8,kinds:K},J={kind:'trd_jars',w:1.0,h:min(1.9,H-.5)},S=g=>({kind:'shelf',w:1.2,d:.42,h:min(1.9,H-.5),n:5,goods:g});
  const shelves=[]; for(const s of [fs,os]){ const L=mf?[PR,PR,S('cans'),PR,S('jars'),S('bottles'),S('boxes')]:[PR,J,S('cans'),J,S('jars'),S('bottles')]; shelves.push(...TRD.seq(c,P.F,s,F.z1-.45,zf+.1,L,{max:6})); }
  // the middle: a stand of fruit near the front of a wide shop, gondolas of tins behind it
  const mid=[],mx=(F.x0+F.x1)/2; if(W>=5.2){ const nx=W>=8.4?2:1; for(let i=0;i<nx;i++){ const x=nx>1?F.x0+(F.x1-F.x0)*(i+.5)/nx:mx,zz=(zf+F.z1)/2,L=F.z1-zf-3.2;
    if(L>=1.4) for(const z of [zz-.3,zz-.9,zz+.3]){ const it=c.tryPut('shelf',x,z,PI/2,{w:min(2.4,L),d:.6,h:1.5,n:4,double:true,goods:i?'jars':'cans',keep:true}); if(it){ mid.push(it); break; } } }
    if(W>=6.4){ const z=F.z1-2.4,it=c.tryPut('trd_produce',mx,z,0,{w:1.2,d:1.1,double:true,kinds:K,keep:true}); if(it) mid.push(it); } }
  // the storeroom: crates, sacks, a pallet of tins, the fridge for the milk, the sink
  c.along('trd_cratestack',P.B,'back',{gap:.08,max:4}); VL.corners(c,'trd_sacks',P.B,{},['bl','br','lb','rb']); VL.wall(c,'fridge',P.B,['left','right'],{},[.5,.3,.7]); VL.wall(c,'basin',P.B,['right','left','front'],{},[.5,.3,.7]);
  if(c.R(P.B).z1-c.R(P.B).z0>=3) c.tryPut('pallet',(c.R(P.B).x0+c.R(P.B).x1)/2,(c.R(P.B).z0+c.R(P.B).z1)/2+.15,0,{h:1.1,keep:true}); c.along('shelf',P.B,'front',{gap:.1,max:3},{w:1.2,d:.45,h:min(2,H-.5),n:4,goods:'boxes'}); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  const prod=[...wins,...shelves.filter(q=>q.kind==='trd_produce'),...mid.filter(q=>q.kind==='trd_produce')];
  if(prod[0]) VL.lookAt(c,prod[0],'Squeeze the fruit',G.squeeze,{d:.45}); if(mf&&prod[1]&&open) prod[1].o={...prod[1].o,kinds:['grapes','apple','orange','banana','plum','pear']}, VL.lookAt(c,prod[1],'Try a grape',null,{d:.45,act:TRD.grape});
  if(scale&&ctr) TRD.over(c,ctr,scale?ctr.o.w/2-.32:0,'Weigh something',G.weigh); if(fr[0]) VL.lookAt(c,fr[0],'Look in the chiller',G.chill,{d:.45});
  const jr=shelves.find(q=>q.kind==='trd_jars'); if(jr) VL.lookAt(c,jr,'Look at the jars',G.jars,{d:.5}); if(brl) VL.lookAt(c,brl,open?'Try a pickle':'Look in the pickle barrel',open?null:['The brine is still. The pickles are asleep, or pickled, or both.'],{d:.35,act:open?TRD.pickle:undefined});
  TRD.hangLook(c,'noticeboard',P.F,[[fs,.15],[os,.15],[fs,.85],[os,.85],['front',.12],['front',.88],[fs,.35],[os,.35],[fs,.6],[os,.6]].map(([s,t])=>[s,s==='left'?t:s==='right'?1-t:t]),1.35,{w:.8},'Read the noticeboard',G.cards,{apart:1.6});
  // people
  const menu=TRD.grMenu(c,mf),boss={role:mf?(h>=20||h<6?'Night grocer':'Grocer'):'Pickler',dress:mf?'trd_grocer':'trd_deli',lines};
  if(open){ const p=ctr?VL.behind(c,ctr,{...boss,menu,verb:'Talk to'}):null; if(!p&&ctr) VL.on(c,ctr,'Buy something',{menu});
    const night=mf&&(h>=21||h<2),GC=mf?G.cust.filter(t=>!/pickl/i.test(t)):G.cust,cl=i=>({dress:'trd_civvy',lines:night?G.night:i%2?GC:GC.slice().reverse()});   // (Midnight Fruit sells no pickles)
    TRD.queue(c,ctr,0,min(2,VL.count(c,2)),cl); TRD.browse(c,[...prod,...shelves,...mid,...fr],VL.count(c,mf?3:4),cl);
    if(!night&&h>=9&&h<17&&shelves.length){ const k0=c.ri(0,shelves.length-1); TRD.first(shelves.map((_,k)=>shelves[(k+k0)%shelves.length]),it=>TRD.worker(c,it,{role:'Shop boy',dress:'trd_apprentice',lines:G.boy},.42)); } }
  else if(staff&&ctr){ VL.behind(c,ctr,{...boss,lines:G.shut}); if(late) TRD.books(c,ctr,-ctr.o.w/2+.4); }
  TRD.lightsFollow(c);
}};

// ================================================================ hardware: Harder Ware. Aisles of tools, timber and pipe racks, walls of little drawers, and an old hand who knows where everything is
// a wall of small-parts drawers in coloured plastic, a sample taped to every front
FURN.trd_bins={w:1.2,d:.35,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.8,hw=w/2,d=.35,r=rg(c),nx=max(4,floor(w/.14)),ny=max(6,floor((h-.1)/.15)),cw=(w-.06)/nx,ch=(h-.08)/ny;
  m.box(0,0,-d/2+.01,hw,h,.01,FM.dgrey); for(const s of [-1,1]) m.box(s*(hw-.015),0,0,.015,h,d/2,FM.dgrey); m.box(0,h-.02,0,hw,.02,d/2,FM.dgrey,0,63);
  const cols=[0x2f5d8a,0xc2452a,0xd9a62e,0x3a7a5a]; for(let j=0;j<ny;j++){ const col=fc(cols[(j+floor(r()*2))%4]); for(let i=0;i<nx;i++){ const x=-hw+.03+cw*(i+.5),y=.04+ch*j; m.box(x,y,0,cw/2-.006,ch-.012,d/2-.02,col,0,31); m.box(x,y+ch*.55,d/2-.019,cw*.35,ch*.2,.002,FM.white,0,1); m.box(x+cw*.2,y+ch*.6,d/2-.016,.008,.008,.006,FM.steel,0,1); } } }};
// a cantilever rack of timber: planks and battens on iron arms, sorted by length
FURN.trd_timber={w:2.4,d:.6,h:1.7,front:.5,build(m,o,it,c){ const w=o.w||2.4,h=o.h||1.7,hw=w/2,r=rg(c),I=FM.iron,n=4; for(const x of [-hw+.08,0,hw-.08]){ m.box(x,0,-.24,.04,h,.04,I); m.box(x,0,0,.04,.04,.28,I,0,63); for(let j=0;j<n;j++) m.box(x,.25+j*(h-.3)/(n-1)*.95,.02,.03,.03,.26,I,0,63); }
  for(let j=0;j<n;j++){ const y0=.28+j*(h-.3)/(n-1)*.95; let z=-.21; while(z<.24){ const t=.022+r()*.025,wd=.05+r()*.1,L=w*(.78+r()*.2),k=1+floor(r()*3),col=fc(r()<.7?FM.pine.c:0xa07a4a),x=(r()-.5)*(w-L); if(z+wd>.27) break;
    for(let q=0;q<k;q++) m.box(x+(r()-.5)*.06,y0+q*t,z+wd/2,L/2,t-.002,wd/2,col,0,63); z+=wd+.008; } } }};
// a rack of pipe in pigeonholes: copper, grey plastic, galvanised steel
FURN.trd_pipes={w:1.8,d:.5,h:1.3,front:.45,build(m,o,it,c){ const w=o.w||1.8,h=o.h||1.3,hw=w/2,r=rg(c),Wd=fc(0x8a6a4a); for(let j=0;j<=3;j++) m.box(0,j*(h-.03)/3,0,hw,.03,.25,Wd,0,63); for(const x of [-hw+.02,-hw/3,hw/3,hw-.02]) m.box(x,0,0,.02,h,.25,Wd,0,15);
  const M=[fc(0xb8733a,'GLOSS',{a:.6}),fc(0x9a9e9f),fc(0xe8e6e0),FM.steel]; for(let j=0;j<3;j++){ const mt=M[(j+floor(r()*4))%4],y0=j*(h-.03)/3+.03,pr=.008+r()*.02; for(let k=0;k<7;k++){ const y=y0+pr+(k%3)*pr*2.2,z=-.2+floor(k/3)*.15+r()*.04; if(y>y0+(h-.03)/3-pr-.02) continue; m.tube([-hw+.01,y,z],[hw-.01,y,z],pr,6,mt); } } }};
// brooms, mops, rakes and one scythe, standing in a rack
FURN.trd_brooms={w:.8,d:.4,h:1.7,front:.4,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.4,.25,.2,fc(0x3a5a3a)); m.box(0,.25,.0,.38,.004,.18,FM.black,0,16); m.box(0,1.1,-.17,.4,.04,.03,fc(0x3a5a3a));
  for(let i=0;i<6;i++){ const x=-.3+i*.12,z=(r()-.5)*.2,k=i%4,top=1.45+r()*.2,H=fc([0xc8a46a,0xc2452a,0x2f5d8a,0x9a9e9f][floor(r()*4)]); m.tube([x,.26,z],[x+(r()-.5)*.06,top,-.15],.012,5,H);
    if(k===0){ m.box(x,top,-.15,.13,.06,.04,fc(0x6b4630)); m.box(x,top+.06,-.15,.12,.08,.035,fc(0xd8c070),0,31); } else if(k===1) m.blob(x,top+.05,-.15,.08,.1,.06,fc(0xe8e2d4),i,.3,0); else if(k===2){ m.box(x,top,-.15,.15,.015,.02,FM.iron); for(let t=-3;t<=3;t++) m.box(x+t*.045,top-.06,-.15,.004,.06,.004,FM.iron,0,63); } else m.box(x,top,-.15,.09,.07,.05,fc(0xc2452a)); } }};
// a wheelbarrow with a ribbon on it, for the window
FURN.trd_barrow={w:1.4,d:.65,h:.7,build(m){ const G=fc(0x3a7a4a,'GLOSS',{a:.35}); m.q([-.45,.28,-.25],[.3,.28,-.25],[.3,.28,.25],[-.45,.28,.25],G); for(const s of [-1,1]){ m.q([-.45,.28,s*.25],[.3,.28,s*.25],[.42,.62,s*.32],[-.55,.62,s*.32],G); m.q([.3,.28,s*.25],[-.45,.28,s*.25],[-.55,.62,s*.32],[.42,.62,s*.32],G); }
  m.q([.3,.28,-.25],[.3,.28,.25],[.42,.62,.32],[.42,.62,-.32],G); m.q([.3,.28,.25],[.3,.28,-.25],[.42,.62,-.32],[.42,.62,.32],G); m.q([-.45,.28,.25],[-.45,.28,-.25],[-.55,.62,-.32],[-.55,.62,.32],G); m.q([-.45,.28,-.25],[-.45,.28,.25],[-.55,.62,.32],[-.55,.62,-.32],G);
  TRD.disc(m,.55,.18,0,.18,.08,12,FM.black,true); TRD.disc(m,.55,.18,0,.08,.09,8,FM.steel,true); for(const s of [-1,1]){ m.tube([.55,.18,s*.05],[-.7,.5,s*.22],.018,5,FM.steel); m.tube([-.25,.28,s*.2],[-.32,0,s*.22],.015,4,FM.steel); m.tube([-.7,.5,s*.22],[-.85,.52,s*.23],.022,5,FM.black); }
  m.box(-.05,.62,.31,.05,.05,.012,fc(0xc2452a),0,63); m.tube([-.05,.64,.32],[.05,.5,.36],.012,3,fc(0xc2452a)); m.tube([-.05,.64,.32],[-.15,.5,.36],.012,3,fc(0xc2452a)); }};
// drums of rope, chain and cable on a stand, sold by the metre
FURN.trd_reels={w:1.0,d:.5,h:1.15,front:.45,build(m){ const I=FM.iron; for(const s of [-1,1]){ m.box(s*.47,0,0,.025,1.0,.025,I); m.box(s*.47,0,0,.03,.03,.22,I,0,63); } m.tube([-.5,.95,0],[.5,.95,0],.02,6,FM.steel); m.tube([-.5,.5,0],[.5,.5,0],.02,6,FM.steel);
  const D=[[0xd8c49a,.95,-.27],[0x6a6e70,.95,.0],[0xd2642a,.95,.27],[0xd8c49a,.5,-.2],[0x2f5d8a,.5,.2]]; for(const [col,y,x] of D){ TRD.disc(m,x-.11,y,0,.17,.015,12,FM.pine,false); TRD.disc(m,x+.11,y,0,.17,.015,12,FM.pine,false); m.tube([x-.1,y,0],[x+.1,y,0],.13,10,fc(col)); }
  m.box(0,1.0,.15,.5,.01,.012,fc(0xd9a62e),0,63); for(let i=0;i<10;i++) m.box(-.45+i*.1,1.0,.162,.002,.012,.002,FM.black,0,1); }};
// the cutting bench in the timber store: a chop saw, a tape along the edge, offcuts
FURN.trd_chopsaw={w:2.0,d:.65,h:1.25,front:.6,build(m,o,it,c){ const r=rg(c),w=o.w||2.0; m.box(0,.84,0,w/2,.06,.32,FM.pine,0,63); legs4(m,w/2-.03,.29,.84,.04,FM.iron); m.box(0,.9,.3,w/2,.01,.015,fc(0xd9a62e),0,63);
  const Y=fc(0xd9a62e,'GLOSS',{a:.3}); m.box(0,.9,-.05,.22,.06,.2,FM.dgrey); m.box(0,.96,-.18,.04,.22,.04,FM.dgrey); m.box(0,1.12,-.06,.05,.05,.16,Y,0,63); TRD.disc(m,0,1.02,.04,.15,.03,16,Y,false); TRD.disc(m,0,1.02,.04,.13,.035,16,FM.chrome,false); m.box(0,1.12,.12,.02,.04,.07,FM.black,0,63);
  for(let i=0;i<4;i++){ const x=(r()<.5?-1:1)*(.4+r()*.5); m.box(x,.9,(r()-.5)*.4,.05+r()*.2,.025,.04,FM.pine,r()*.6,63); } m.blob(.3,.88,.1,.15,.02,.1,fc(0xe0c890),5,.3,0); }};
Object.assign(PEDLOOK,{ trd_oldhand:()=>makeLook({hair:0xc9c6bd,top:0x7a5a3a,bot:0x3a3a40,shoe:0x2a2320,acc:0x7a5a3a,wear:['trouser','sleeve','hairS','jacket']}),
  trd_hwboy:()=>makeLook({top:0xd8d0c0,bot:0x2e3440,shoe:0x1b1817,acc:0x7a5a3a,wear:['trouser','waist','sleeve',R()<.5?'cap':'hairS']}) });
TRD.HW={
  bought:['Rung up, bagged, and written in the ledger with a pencil kept behind an ear.', 'Wrapped in a page of an old catalogue, the prices from before you were born.', 'The old hand tells you the right way to use it. Then the way everybody actually does.'],
  old:['Aisle three, bottom shelf, behind the thing that looks like the thing you want.','Forty years I’ve worked here. I know where every screw is. I don’t know where my glasses are.','You don’t need a new one. You need the little rubber washer. Everyone needs the little rubber washer.',
    'Measure twice, cut once, come back here for a plaster.','A left-handed screwdriver? Ha. Aisle two.','That’s a nine-millimetre. You want a ten. Trust me, you want a ten.','Nails by the pound, screws by the hundred, advice by the hour. The advice is free.'],
  cust:['I came in for one hinge. One.','He found the exact bolt in four seconds. I’ve been looking since March.','My wife says I don’t need another drill. My wife has never needed a drill urgently.','It’s for a shelf. It’s always for a shelf.','Do they do the long screws? Not that long. Longer than that.'],
  boy:['A year I’ve been here. I know where the hammers are. That’s it so far.','Ask him. He knows. He always knows. It’s unsettling.','Mind the timber. It doesn’t mind you.'],
  shut:['Shut. Come back at eight. The nails will still be here.','Stock-take. Nine thousand screws. I’ve counted six.','The shop’s shut, but the kettle isn’t. Don’t tell anyone.'],
  bins:['Little drawers of screws, washers, wall plugs, and one labelled “MISC. (DO NOT ASK.)”','You open a drawer at random. Exactly the bolt you didn’t know you needed.','A sample taped to every drawer. One has a tooth taped to it. You don’t ask.'],
  timber:['Planks of pine and oak sorted by length and, apparently, by mood.','You sniff the timber. Everybody does.','A batten with “NOT FOR HITTING” pencilled on it, which suggests a history.'],
  pipes:['Copper, plastic and galvanised, in lengths. A card: “WE DO NOT DO PLUMBING. WE DO PIPES.”','Pipe in every bore, stacked like a church organ that has given up music.'],
  barrow:['A wheelbarrow with a ribbon on it, as if it has won something.','You give the wheelbarrow a test push. It wants to go left. All wheelbarrows want to go left.'],
  brooms:['Brooms, mops, rakes, and a single scythe nobody admits to ordering.','A broom with a price tag and a reputation.'],
  reels:['Rope by the metre off a drum, chain off another. You measure yourself a metre, for fun. It’s a metre.','The chain drum clanks when you touch it, like it’s been waiting.'],
  tools:['Hammers by weight, screwdrivers by size, spanners by a system only one man fully understands.','A spirit level, left on the shelf, perfectly level. Of course it is.'],
};
TRD.hwCut=(c,saw)=>()=>{ if(saw){ const [x,y,z]=c.wp(saw.x,saw.z,1.05); fx.dust(x,y,z,.22,[.85,.74,.52]); } sfx.clank(undefined,0,0,.6); UI.say('','The saw screams for two seconds. Your plank is now exactly the length you said, which may not be the length you need.',4600); };
TRD.hwMenu=(c,saw)=>VL.menu(c.name||'Harder Ware','Tools, fixings, timber cut to size and the right washer.',[VL.buy('Have a plank cut to size',2,'While you wait',()=>{ TRD.hwCut(c,saw)(); return ''; }),
  VL.food('Hard hat',20,0,'Bright yellow, rated for falling gulls. You feel sturdier already.',{armor:10,d:'+10 armour'}),
  ...TRD.goods(TRD.HW.bought,[['Claw hammer',9,'Sixteen ounces of argument'],['Box of nails',2,'A hundred, give or take a bent one'],['Screws, assorted',2,'Long, short, and the one you need',()=>'In a paper bag with the top screwed shut, which is how the screws feel too.'],['Tape measure',6,'Five metres, yellow, retracts with a snap'],
    ['Spirit level',12,'The bubble never lies'],['Rope, ten metres',5,'Off the drum, cut while you watch'],['Tin of machine oil',4,'For the squeak'],['Light bulb',2,'For the dark']])]);
VEN.hardware={name:'Harder Ware',door:'the hardware shop',ex:.8,hours:VL.open(8,17.5),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=17.5&&h<19,early=!open&&h>=7.5&&h<8,staff=late||early,{W,D,H}=c,L=TRD.HW;
  const P=TRD.plan(c,{share:.3,max:4.4,front:{name:'shop',floor:TRD.sp(c,['concrete','plank','lino'],2),wall:TRD.sp(c,['plaster','cream','sage'],3),light:{kind:'tube',col:'neutral',k:TRD.k(open,staff,1.45)}},
    back:{name:'timber store',floor:'concrete',wall:'brick',light:{kind:'tube',col:'cool',k:open||staff?1.2:TRD.OFF}}}),F=c.R(P.F),B=c.R(P.B);
  // the counter across the back, the till on it; behind it, walls of little drawers; the rope and chain drums at its end
  const run=TRD.run(c,P,[{kind:'counter',w:clamp(W*.32,1.1,2.0),col:fc(0x6b4a2e),top:FM.oak,till:true,stuff:false}],{back:1.15}),ctr=run[0]||null,zf=(ctr?ctr.z:F.z0+1.4)+.3+.75;
  const bins=[]; if(ctr){ const Lw=F.x1-F.x0,xa=ctr.x-ctr.o.w/2,xb=ctr.x+ctr.o.w/2; bins.push(...c.along('trd_bins',P.F,'back',{gap:.03,from:max(0,(xa-F.x0)/Lw),to:min(1,(xb-F.x0)/Lw),pad:.05},{w:1.2,h:min(1.9,H-.5)})); }
  const reels=ctr?TRD.first([1,-1],s=>{ const [x,z]=c.at(ctr,s*(ctr.o.w/2+.65),.1); return c.tryPut('trd_reels',x,z,0,{keep:true}); }):null;
  // the walls: tools, pipe and timber racks, brooms, more drawers; a gondola or two of tools down the middle; a wheelbarrow and a ladder in the window
  const fs=P.sd==='left'?'right':'left',os=P.sd,T=(g,k)=>({kind:'shelf',w:1.2,d:.45,h:min(1.9,H-.5),n:5,goods:g,col:k?FM.lgrey:0x8a8f93});
  const PEG={kind:'shelf',w:1.2,d:.45,h:.9,n:2,goods:'tools',col:0x8a8f93,above:{kind:'toolwall',y:1.05,o:{w:1.2,h:min(1.1,H-1.5)}}};
  const side=[]; for(const s of [fs,os]){ const Lst=s===fs?[T('tools',0),{kind:'trd_timber',w:2.4,h:min(1.7,H-.7)},PEG,{kind:'trd_brooms',w:.8},T('boxes',0),T('tools',1)]:[{kind:'trd_pipes',w:1.8},T('tools',0),{kind:'trd_bins',w:1.2,h:min(1.9,H-.5)},T('tools',1),PEG,T('tools',0)];
    side.push(...TRD.seq(c,P.F,s,TRD.z0of(c,P,run,s,zf),F.z1-.45,Lst,{max:6})); }
  for(const s of [fs,os]) side.push(...TRD.seq(c,P.F,s,TRD.z0of(c,P,run,s,zf),F.z1-.45,[{kind:'shelf',w:1.2,d:.45,h:.6,n:2,goods:'tools',col:0x8a8f93}],{max:4}));   // low shelving under the windows and in what gaps are left
  if(!side.some(q=>q.kind==='trd_pipes')) side.push(...TRD.backRest(c,P,run,'trd_pipes',{w:1.8},1.0,1));
  side.push(...TRD.backRest(c,P,run,'shelf',{w:1.2,d:.45,h:min(1.9,H-.5),n:5,goods:'tools',col:0x8a8f93}));
  const mid=[]; if(W>=5.0){ const nx=W>=8.2?2:1; for(let i=0;i<nx;i++){ const x=nx>1?F.x0+(F.x1-F.x0)*(i+.5)/nx:(F.x0+F.x1)/2,Lz=F.z1-zf-3.4; if(Lz<1.2) continue; for(const z of [(zf+F.z1)/2-.2,(zf+F.z1)/2-.8,(zf+F.z1)/2+.4]){ const it=c.tryPut('shelf',x,z,PI/2,{w:min(2.6,Lz),d:.6,h:1.55,n:4,double:true,goods:'tools',col:0x8a8f93,keep:true}); if(it){ mid.push(it); break; } } } }
  for(const g of mid){ const [x,z]=c.at(g,-g.o.w/2-.004,0); c.put('toolwall',x,z,0,{y:.32,w:.54,h:1.12}); }   // (the end facing the door: a board of tools, not a blank panel)
  const wins=TRD.window(c,P.F,'trd_barrow',{w:1.4},1); const lad=TRD.first([fs,os],s=>VL.corner(c,'trd_ladder',P.F,s==='left'?'lf':'rf',{}));
  // the timber store: racks along the walls, the cutting bench, a barrel of offcuts, the sink
  const st=[]; st.push(...c.along('trd_timber',P.B,'back',{gap:.1,max:3},{w:2.4,h:min(1.8,H-.6)}));
  const saw=VL.wall(c,'trd_chopsaw',P.B,['left','right','front','back'],{w:2.0},[.5,.35,.65])||VL.wall(c,'trd_chopsaw',P.B,['left','right','front','back'],{w:1.5},[.5,.3,.7,.15,.85]);
  if(!st.length) for(const w of [2.4,1.8,1.3]){ const it=VL.wall(c,'trd_timber',P.B,['left','right','front','back'],{w,h:min(1.8,H-.6)},[.5,.3,.7,.15,.85]); if(it){ st.push(it); break; } }   // a back wall of windows, or a shallow store
  // the pipe rack lives in the store when the shop had no wall for it
  const pst=side.some(q=>q.kind==='trd_pipes')?null:VL.wall(c,'trd_pipes',P.B,['left','right','front','back'],{},[.5,.25,.75])||VL.wall(c,'trd_pipes',P.B,['left','right','front','back'],{w:1.2},[.5,.25,.75]);
  VL.corners(c,'barrel',P.B,{col:0x6b4a2e},['fl','fr','lf','rf']); VL.wall(c,'basin',P.B,['right','left','front'],{},[.2,.8,.5]); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  const rs=reels?Math.sign(c.at(ctr,1,0)[0]-ctr.x)*Math.sign(reels.x-ctr.x)||1:1;   // the counter end away from the rope drums
  if(ctr) TRD.over(c,ctr,-rs*(ctr.o.w/2-.2),open?'Have a plank cut · $2':'Ring the bell on the counter',null,open?{act:()=>price(2,TRD.hwCut(c,saw))}:{act:()=>{ sfx.beep(); UI.say('','Ding. Somewhere in the back, nobody comes. It’s after hours.',3400); }});
  const binU=side.find(q=>q.kind==='trd_bins'); if(binU) VL.lookAt(c,binU,'Open a little drawer',L.bins,{d:.5,sfx:'click'}); else if(bins[0]&&ctr) TRD.over(c,ctr,ctr.o.w/2-.3,'Look at the little drawers',L.bins);
  const tb=side.find(q=>q.kind==='trd_timber')||st[0]; if(tb) VL.lookAt(c,tb,'Sniff the timber',L.timber,{d:.5}); const pp=side.find(q=>q.kind==='trd_pipes')||pst; if(pp) VL.lookAt(c,pp,'Look at the pipes',L.pipes,{d:.5});
  const bm=side.find(q=>q.kind==='trd_brooms')||VL.corners(c,'trd_brooms',P.F,{},[os==='left'?'lf':'rf',fs==='left'?'lf':'rf'])||VL.corners(c,'trd_brooms',P.B,{},['bl','br','lf','rf','lb','rb','fl','fr'])
    ||VL.wall(c,'trd_brooms',P.F,[fs,os],{},[.2,.35,.5,.65,.8])||VL.wall(c,'trd_brooms',P.B,['left','right','back','front'],{},[.3,.7,.5,.15,.85,.23,.77,.4,.6]);   // a corner, else any free stretch of wall in the shop or the store
  if(bm) VL.lookAt(c,bm,'Look at the brooms',L.brooms,{d:.45}); if(reels) VL.lookAt(c,reels,'Measure out some rope',L.reels,{d:.45,act:()=>sfx.clank(undefined,0,0,.4)});
  if(wins[0]) VL.lookAt(c,wins[0],'Push the wheelbarrow',L.barrow,{d:.5}); const tl=mid[0]||side.find(q=>q.kind==='shelf'); if(tl) VL.lookAt(c,tl,'Look at the tools',L.tools,{d:.5});
  // people
  if(open){ const p=ctr?VL.behind(c,ctr,{role:'Old hand',dress:'trd_oldhand',menu:TRD.hwMenu(c,saw),verb:'Talk to',lines:L.old,dx:rs*min(.3,ctr.o.w/2-.3)}):null; if(!p&&ctr) VL.on(c,ctr,'Buy something',{menu:TRD.hwMenu(c,saw)});
    TRD.queue(c,ctr,ctr?.4:0,min(2,VL.count(c,1.6)),i=>({dress:'trd_civvy',lines:i?L.cust.slice().reverse():L.cust}));
    TRD.browse(c,[...side,...mid,...wins],VL.count(c,3),i=>({dress:i%2?'trd_trades':'trd_civvy',lines:i%2?L.cust:L.cust.slice().reverse()}));
    if(h>=8.5&&h<17&&saw) TRD.worker(c,saw,{role:'Shop boy',dress:'trd_hwboy',lines:L.boy},.42,[.3,-.3,0]); }
  else if(staff&&ctr){ VL.behind(c,ctr,{role:'Old hand',dress:'trd_oldhand',lines:L.shut}); if(late) TRD.books(c,ctr,-ctr.o.w/2+.45); }
  TRD.lightsFollow(c);
}};

// ================================================================ pottery: Clay & Kiln. Pots for sale at the front; at the back the studio, its wheels, the kiln, the class table and the drying racks
TRD.GLAZE=[0x8fae9a,0x5a3a2a,0x2f4a8a,0xe8e2d4,0xc8b89a,0xb85a2a,0x3a6a5a,0x8a2a2a,0x6a7a8a];
// a pot of a shape at a scale (s 1: a mug a hand high), glazed col (or matt clay when raw)
TRD.pot=(m,x,y,z,s,shape,col,raw)=>{ const M=raw?fc(col):fc(col,'GLOSS',{a:.45}),n=10;
  if(shape==='vase'){ m.cyl(x,y,z,.045*s,.075*s,.08*s,n,M,false); m.cyl(x,y+.08*s,z,.075*s,.05*s,.07*s,n,M,false); m.cyl(x,y+.15*s,z,.05*s,.028*s,.06*s,n,M,false); m.cyl(x,y+.21*s,z,.028*s,.04*s,.03*s,n,M); }
  else if(shape==='bowl'){ m.cyl(x,y,z,.04*s,.1*s,.055*s,n,M); m.cyl(x,y+.055*s,z,.1*s,.104*s,.008*s,n,fc(mulc(TRD.c3(col),.85)),false); }
  else if(shape==='jug'){ m.cyl(x,y,z,.055*s,.06*s,.1*s,n,M,false); m.cyl(x,y+.1*s,z,.06*s,.045*s,.04*s,n,M); m.tube([x+.05*s,y+.12*s,z],[x+.085*s,y+.04*s,z],.012*s,4,M); m.box(x-.06*s,y+.12*s,z,.012*s,.012*s,.014*s,M,0,63); }
  else if(shape==='plate'){ m.cyl(x,y,z,.08*s,.12*s,.018*s,n,M); }
  else { m.cyl(x,y,z,.04*s,.042*s,.09*s,n,M); m.tube([x+.04*s,y+.075*s,z],[x+.065*s,y+.045*s,z],.01*s,4,M); m.tube([x+.065*s,y+.045*s,z],[x+.04*s,y+.02*s,z],.01*s,4,M); } };
TRD.c3=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
TRD.POTS=['mug','bowl','vase','jug','plate','mug','bowl'];
// wooden shelves of finished pots for sale
FURN.trd_potshelf={w:1.2,d:.4,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.8,hw=w/2,r=rg(c),Wd=fc(o.col||0x8a6a4a),n=4; m.box(0,0,-.19,hw,h,.01,Wd); for(const s of [-1,1]) m.box(s*(hw-.015),0,0,.015,h,.2,Wd);
  for(let i=0;i<n;i++){ const y=.05+i*(h-.08)/n; m.box(0,y-.02,0,hw,.02,.2,Wd,0,63); const sh=TRD.POTS[floor(r()*TRD.POTS.length)],col=TRD.GLAZE[floor(r()*TRD.GLAZE.length)],sc=i===0?1.6:1.15;
    for(let x=-hw+.12;x<hw-.08;x+=sh==='plate'?.3:sh==='vase'?.2:.17) TRD.pot(m,x+(r()-.5)*.03,y,(r()-.5)*.06,sc*(.9+r()*.2),sh,r()<.75?col:TRD.GLAZE[floor(r()*TRD.GLAZE.length)]); }
  m.box(0,h,0,hw+.01,.025,.2,Wd,0,63); }};
// the drying rack in the studio: steel shelves of unfired pots on boards, pale as biscuits
FURN.trd_greenware={w:1.2,d:.5,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.8,hw=w/2,r=rg(c),n=5; for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*(hw-.02),0,b*.22,.015,h,.015,FM.steel,0,15);
  for(let i=0;i<n;i++){ const y=.1+i*(h-.15)/n; m.box(0,y-.02,0,hw,.02,.24,FM.steel,0,63); m.box(0,y,0,hw-.03,.015,.2,FM.pine,0,63); const sh=TRD.POTS[floor(r()*TRD.POTS.length)];
    for(let x=-hw+.12;x<hw-.08;x+=.17) if(r()<.85) TRD.pot(m,x,y+.015,(r()-.5)*.1,.9+r()*.3,sh,r()<.5?0xd8ccb4:0xb8a890,true); } }};
// a potter's wheel: the splash pan, the wheelhead with a pot rising on it, the pedal, and the low stool the potter sits on (its seat)
FURN.trd_wheel={w:.75,d:1.1,h:.75,front:.4,seats:()=>[[0,.32,PI,.44]],build(m,o,it,c){ const B=fc(0x4a5a6a,'GLOSS',{a:.3}),C=fc(0x9a6a4a,'GLOSS',{a:.6}),z=-.22; m.box(0,0,z,.28,.42,.26,B); m.cyl(0,.42,z,.34,.36,.1,16,B,false); m.cyl(0,.42,z,.34,.34,.005,16,fc(0x8a6a50));
  m.cyl(0,.47,z,.17,.17,.03,14,FM.steel); if(o.raw!==false){ if(o.shape==='lump') m.blob(0,.56,z,.1,.07,.1,C,3,.2,1); else { m.cyl(0,.5,z,.085,.095,.06,12,C,false); m.cyl(0,.56,z,.095,.07,.08,12,C,false); m.cyl(0,.64,z,.07,.075,.02,12,C); } }
  m.box(.22,0,.08,.08,.04,.12,FM.dgrey); m.box(-.25,.42,z+.2,.08,.03,.1,FM.dgrey,0,63); m.cyl(-.25,.45,z+.2,.06,.06,.1,8,fc(0x6a8a9a,'GLOSS',{a:.5}),false);
  const S=fc(0x6b4a2e); m.cyl(0,.4,.32,.17,.17,.04,10,S); for(let i=0;i<3;i++){ const a=i/3*TAU+.5; m.tube([cos(a)*.15,0,.32+sin(a)*.15],[cos(a)*.1,.4,.32+sin(a)*.1],.016,4,S); } }};
// the kiln: an eight-sided top-loader on its stand, steel bands, a control box, a peephole that glows when it is firing (o.on)
FURN.trd_kiln={w:1.0,d:1.0,h:1.25,front:.6,build(m,o){ const S=FM.steel,G=fc(0x9a9e9f,'GLOSS',{a:.35}); legs4(m,.33,.33,.3,.025,FM.iron); m.cyl(0,.3,0,.45,.45,.85,8,G); for(const y of [.4,.7,1.0]) m.cyl(0,y,0,.455,.455,.04,8,S,false);
  m.cyl(0,1.15,0,.45,.42,.06,8,fc(0x7a7e7f)); m.box(0,1.21,.2,.12,.02,.02,FM.black,0,63); m.box(.45,.55,0,.06,.25,.15,FM.dgrey); m.box(.511,.62,0,.001,.08,.1,o.on?{c:[1,.35,.1],m:MAT.GLOW,p:30}:FM.black,0,4);
  m.box(0,.6,.43,.03,.03,.02,o.on?{c:[1,.55,.15],m:MAT.GLOW,p:60}:FM.black,0,1); },light:o=>o.on?[[0,.5,.7,.4,'warm',.8]]:[]};
// bags of clay stacked in a corner
FURN.trd_claybags={w:.8,d:.55,h:.55,build(m,o,it,c){ const r=rg(c),B=fc(0x3a5a8a,'GLOSS',{a:.4}); for(let k=0;k<3;k++){ const y=k*.17; for(const x of k===2?[0]:[-.19,.19]){ m.blob(x,y+.085,(r()-.5)*.05,.18,.085,.25,B,floor(r()*99),.06,1); } } }};
// a plinth with one big pot on it, for the window
FURN.trd_potplinth={w:.6,d:.5,h:.55,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.28,.18,.22,FM.white); TRD.pot(m,0,.18,0,1.5,r()<.6?'vase':'jug',TRD.GLAZE[floor(r()*TRD.GLAZE.length)]); }};
Object.assign(PEDLOOK,{ trd_potter:()=>makeLook({top:0x8a7a6a,bot:0x4a4a50,shoe:0x3a3530,acc:0x9a6a4a,wear:['trouser','waist','sleeve',R()<.5?'bun':'hairS']}) });
TRD.PO={
  bought:['Wrapped in three sheets of newspaper and a warning.', 'The potter turns it over to show you the thumbprint on the base. Signed, in a way.', 'In a box of shredded paper, like a very fragile hamster.'],
  boss:['Centre the clay. Centre yourself. One of those is easier.','Every pot has a crack somewhere. That’s where the tea gets out.','It’s not wonky. It’s hand-made. The difference is the price.','The kiln’s at twelve hundred degrees. Don’t lean on it. People lean on it.',
    'Clay remembers everything you do to it. Like a cat, but slower.','Glazes come out of the kiln a different colour every time. I tell people it’s on purpose.','Thursday class is full. Tuesday class is full of Thursday’s overflow.'],
  cust:['I’m after a mug for my sister. She’ll keep paintbrushes in it. She keeps paintbrushes in everything.','No two are the same. That’s the point, he says. I keep trying to find two the same.',
    'I broke the bowl I bought here last spring. I’ve come for its twin. There isn’t one. There never is.','Is this a vase or a jug? The label says “vessel”. That isn’t helping.','I turn every one over for the price. Then I put it down very, very gently.'],
  cls:['Elbows on your knees, thumbs in the middle. Your own knees, please.','Shop’s shut, so the pots can’t hear what we say about them.','If it collapses, ball it up and start again. That isn’t failing. That’s Tuesday.',
    'Slow wheel, wet hands, and nobody look at anybody else’s.','The kiln goes on after class. Name on the bottom of your pot, or it becomes mine.'],
  stud:['I’ve made eleven ashtrays. I was trying to make a vase.','My mug has three handles. It was meant to have one. I like it more now.','It looked like a bowl until it didn’t.','I came for the class. I stay for the mud.','Look, a jug. Well. A jug-adjacent object.'],
  throw:['Don’t talk to me. It’s nearly centred. It’s… not any more.','Wet hands, slow wheel, steady breathing. And then it flies off.','If I get this one right I’ll name it. If not, I’ll call it practice.'],
  shut:['We’re shut. The kiln isn’t. It’s firing till morning.','Closed. The clay is drying, and so am I.','Come to the evening class. Bring old clothes. Bring older clothes than that.'],
  wcls:['The wheels hum. On the potter’s, a cylinder rises as if it has somewhere to be; on the students’, things are happening that will later be called “organic”.','Wet hands, slow wheels, nobody talking, then somebody’s bowl folds in on itself with a sound like a sigh.'],
  kiln:['The kiln ticks and creaks as it cools, like an old ship settling.','A peephole in the side shows a glow the colour of a sunset in a furnace.','A sign on the kiln: “HOT. NO, HOTTER THAN THAT.”'],
  pots:['Bowls, jugs, mugs and vases in glazes the colour of the sea, the cliffs and strong tea.','Every mug has a thumbprint in the clay where the potter held it. A signature, of sorts.','A vase so thin you can see the light through it. Price on application, and courage.'],
  green:['Rows of unfired pots drying, pale as biscuits and just as easy to break.','A shelf labelled “CLASS: DO NOT TOUCH”. Several have been touched.'],
  clay:['Bags of clay, cold and heavy as wet sand. One has a thumbprint in it from somebody impatient.'],
  table:['The class table: lumps of clay, sponges, a wire, a bucket of slip and a mug of cold tea that may also be slip.','Half-finished pinch pots in a row, each with a name on a scrap of paper. One just says “NO”.'],
  wheel:['You sit at the wheel and press the pedal. The clay wobbles, rises and, briefly, is a cylinder. Then it isn’t.','You make a bowl. It is very nearly a bowl. The potter calls it “a good start”, with feeling.','The clay flies off the wheel and lands on the floor with a noise like applause.','You throw a pot. It’s small, lopsided and entirely yours. It will be ready, fired, on Thursday.'],
};
TRD.poTry=()=>{ sfx.whoosh?.(); UI.say('',pick(TRD.PO.wheel,R),5200); };
TRD.poMenu=c=>VL.menu(c.name||'Clay & Kiln','Pots, mugs, classes and patience.',[VL.buy('A go on the wheel',5,'Ten minutes, an apron, no promises',()=>{ TRD.poTry(); return ''; }),
  ...TRD.goods(TRD.PO.bought,[['A mug',12,'Thumbprint included'],['A bowl',15,'For soup, or keys'],['A vase',35,'Flowers sold separately'],['A jug',22,'Pours, mostly'],['A bag of clay',8,'Ten kilos of potential',()=>'Ten kilos in a plastic sack, handed over like a sleeping child. Your arms will remember it.'],['Thursday class',30,'Full, but there’s a list',()=>'Paid up, and your name goes on the list under eleven others and a drawing of a cat. They’ll ring you.']])]);
VEN.pottery={name:'Clay & Kiln',door:'the pottery',ex:.82,hours:VL.open(10,18),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,cls=!open&&h>=18&&h<21,early=!open&&h>=9.5&&h<10,staff=cls||early,{W,D,H}=c,L=TRD.PO,firing=!open&&!staff;
  const P=TRD.plan(c,{share:.5,max:6.2,minF:3.4,minB:2.6,front:{name:'shop',floor:TRD.sp(c,['plank','oak','terrazzo'],2),wall:TRD.sp(c,['white','cream','plaster'],3),light:{kind:'spot',col:'warm',k:TRD.k(open,staff,1.35)}},
    back:{name:'studio',floor:'concrete',wall:'white',light:{kind:'tube',col:'neutral',k:open||staff?1.35:TRD.OFF}}}),F=c.R(P.F),B=c.R(P.B);
  // the shop: a counter with the till, shelves of pots down the walls, a table of them in the middle, one big pot either side of the door
  const run=TRD.run(c,P,[{kind:'counter',w:clamp(W*.28,1.0,1.6),col:fc(0x8a6a4a),top:FM.pale,till:true,stuff:false}],{back:1.1}),ctr=run[0]||null,zf=(ctr?ctr.z:F.z0+1.2)+.3+.75,fs=P.sd==='left'?'right':'left',os=P.sd;
  const shelves=[]; for(const s of [fs,os]) shelves.push(...TRD.seq(c,P.F,s,TRD.z0of(c,P,run,s,zf),F.z1-.45,[{kind:'trd_potshelf',w:1.2,h:min(1.8,H-.6)}],{max:5}));
  for(const s of [fs,os]) shelves.push(...TRD.seq(c,P.F,s,TRD.z0of(c,P,run,s,zf),F.z1-.45,[{kind:'trd_potshelf',w:1.0,h:.62}],{max:3}));
  shelves.push(...TRD.backRest(c,P,run,'trd_potshelf',{w:1.2,h:min(1.8,H-.6)}));
  const mx=(F.x0+F.x1)/2,tab=W>=4.6&&F.z1-zf>=3.2?TRD.first([[mx,(zf+F.z1)/2],[mx,zf+1.1]],([x,z])=>c.tryPut('table',x,z,0,{w:min(1.6,W-3.2),d:.8,col:fc(0x6b4a2e),keep:true})):null;
  if(tab){ const r=rg(c); c.build(m=>{ for(let i=0;i<7;i++){ const [x,z]=c.at(tab,-tab.o.w/2+.15+i*(tab.o.w-.3)/6,(r()-.5)*.4); TRD.pot(m,x,.76,z,1.2+r()*.5,TRD.POTS[i%TRD.POTS.length],TRD.GLAZE[floor(r()*TRD.GLAZE.length)]); } }); }
  const wins=TRD.window(c,P.F,'trd_potplinth',{w:.6},2);
  // the studio: wheels along the back wall, the kiln in a corner, drying racks down the sides, the class table in the middle, clay, the sink
  const nW=clamp(floor((B.x1-B.x0-1.2)/1.15),1,4),wo=i=>({shape:i%3===1?'lump':'pot'}),wheels=c.along('trd_wheel',P.B,'back',{gap:.4,max:nW,pad:.3},wo);
  if(!wheels.length) for(const s of ['left','right']){ wheels.push(...c.along('trd_wheel',P.B,s,{gap:.4,max:2,pad:.3},wo)); if(wheels.length) break; }   // a back wall of windows
  if(!wheels.length) for(const z of [(B.z0+B.z1)/2,(B.z0+B.z1)/2-.6]){ const it=c.tryPut('trd_wheel',(B.x0+B.x1)/2,z,PI,{keep:true}); if(it){ wheels.push(it); break; } }
  const kiln=VL.corners(c,'trd_kiln',P.B,{on:firing||cls},['lf','rf','fl','fr','lb','rb']);
  const racks=[]; for(const s of ['left','right']) racks.push(...c.along('trd_greenware',P.B,s,{gap:.08,max:2},{w:1.2,h:min(1.8,H-.5)}));
  if(!racks.length){ const it=VL.wall(c,'trd_greenware',P.B,['front','back','left','right'],{w:1.0,h:min(1.8,H-.5)},[.5,.25,.75,.1,.9]); if(it) racks.push(it); }   // side walls of windows or wheels
  // the class table: a long one with its benches in the middle of a big studio; in a smaller one, a table against a wall with stools along its open side
  const bx=(B.x0+B.x1)/2,bz=(B.z0+B.z1)/2,bW=B.x1-B.x0,bD=B.z1-B.z0,TC={col:fc(0x8a7a6a),keep:true};
  let bt=bD>=4.2&&bW>=3.6?TRD.first([[bx,bz+.5],[bx,bz+.9],[bx,bz],[bx,bz+1.4]],([x,z])=>c.tryPut('longtable',x,z,0,{...TC,w:min(2.4,bW-2.2)})):null;
  if(!bt&&bD>=4.6&&bW>=2.9) bt=TRD.first([[bx,bz],[bx,bz+.5],[bx,bz-.5]],([x,z])=>c.tryPut('longtable',x,z,PI/2,{...TC,w:min(2.4,bD-2.4)}));
  const stools=[]; if(!bt){ bt=TRD.first([['left',.5],['right',.5],['left',.3],['right',.3],['left',.7],['right',.7],['back',.5],['front',.5],['back',.25],['back',.75]],([s,t])=>c.fit('table',P.B,s,t,{w:1.4,d:.7,col:0x8a7a6a,keep:true}))
      ||TRD.first([B.x1-.95,B.x0+.95,bx].flatMap(x=>[bz,bz-.7,bz+.7,bz-1.4].map(z=>[x,z])),([x,z])=>c.tryPut('table',x,z,PI/2,{w:1.2,d:.6,col:0x8a7a6a,keep:true}));   // walls of windows: one standing free, end on
    if(bt) for(const sg of [1,-1]){ if(stools.length) break; for(const dx of [-.35,.35]){ const [x,z]=c.at(bt,dx,sg*((bt.o.d||.7)/2+.27)),st=c.tryPut('stool',x,z,bt.yaw+(sg>0?PI:0),{col:0x6b4a2e,keep:true}); if(st) stools.push(st); } } }
  const cls_=bt?(bt.seats?.length?bt.seats.map((_,i)=>[bt,i]):stools.map(q=>[q,0])):[];    // where the students sit: the table's benches, or the stools
  if(bt){ const r=rg(c),tw=bt.o.w||1.4; c.build(m=>{ for(let i=0;i<5;i++){ const [x,z]=c.at(bt,-tw/2+.3+i*(tw-.6)/4,(r()-.5)*(bt.kind==='longtable'?.5:.3)); if(i%2) TRD.pot(m,x,.76,z,1.2,'bowl',0xb8a890,true); else m.blob(x,.8,z,.08,.05,.07,fc(0x9a6a4a,'GLOSS',{a:.5}),i,.25,1); } }); }
  VL.corners(c,'trd_claybags',P.B,{},['bl','br','lb','rb','fl','fr']); VL.wall(c,'basin',P.B,['front','left','right'],{},[.5,.3,.7]); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  const ww=wheels.find(q=>!(q.taken&&q.taken.size))||wheels[wheels.length-1];
  if(ww) VL.lookAt(c,ww,open?'Try the wheel · $5':cls?'Watch the wheels':'Look at the wheel',open?null:cls?L.wcls:['A wheel, cleaned and still. Somebody has left a perfect cylinder on it, drying, to make a point.'],{d:.75,act:open?()=>price(5,TRD.poTry):undefined});
  if(kiln) VL.lookAt(c,kiln,firing||cls?'Look through the kiln’s peephole':'Look at the kiln',firing||cls?[L.kiln[1],L.kiln[2]]:[L.kiln[0],L.kiln[2]],{d:.5}); if(racks[0]) VL.lookAt(c,racks[0],'Look at the drying racks',L.green,{d:.5});   // (the kiln glowing while it fires, ticking as it cools)
  if(shelves[0]) VL.lookAt(c,shelves[0],'Look at the pots',L.pots,{d:.5}); if(bt&&bt.kind==='longtable') VL.lookAt(c,bt,'Look at the class table',L.table,{d:VL.sideOf(bt)==='back'?.95:.25});
  else if(bt){ const hd=(bt.o.d||.7)/2,hw=(bt.o.w||1.4)/2; TRD.lookSpot(c,bt,'Look at the class table',L.table,[[0,hd+.55],[0,-hd-.5],[.35,-hd-.5],[-.35,-hd-.5],[hw+.45,0],[-hw-.45,0],[.45,hd+.55],[-.45,hd+.55]],{avoid:cls_.map(([p,i])=>c.at(p,p.seats[i][0],p.seats[i][1]))}); }   // off the students' side
  else if(tab) VL.lookAt(c,tab,'Look at the pots on the table',L.pots,{d:.5});
  // people
  if(open){ const p=ctr?VL.behind(c,ctr,{role:'Potter',dress:'trd_potter',menu:TRD.poMenu(c),verb:'Talk to',lines:L.boss}):null; if(!p&&ctr) VL.on(c,ctr,'Buy a pot',{menu:TRD.poMenu(c)});
    if(wheels[0]&&wheels.length>1) c.sit(wheels[0],0,{role:'Apprentice potter',dress:'trd_potter',lines:L.throw});
    if(bt&&h<13) for(let i=0;i<cls_.length&&i<VL.count(c,4);i+=bt.kind==='longtable'?2:1) c.sit(cls_[i][0],cls_[i][1],TRD.who(c,{role:'Student',dress:'trd_civvy',lines:i%4?L.stud:L.stud.slice().reverse()}));
    TRD.browse(c,[...shelves,...wins,tab],VL.count(c,3),i=>({dress:'trd_civvy',lines:i%2?L.cust:L.cust.slice().reverse()})); }
  else if(cls){ if(wheels[0]) c.sit(wheels[0],0,{role:'Potter',dress:'trd_potter',lines:L.cls}); for(let i=1;i<wheels.length&&i<3;i++) c.sit(wheels[i],0,TRD.who(c,{role:'Student',dress:'trd_civvy',lines:L.stud}));
    if(bt) for(let i=0;i<cls_.length&&i<3;i+=bt.kind==='longtable'?2:1) c.sit(cls_[i][0],cls_[i][1],TRD.who(c,{role:'Student',dress:'trd_civvy',lines:L.stud.slice().reverse()})); if(!wheels.length&&ctr) VL.behind(c,ctr,{role:'Potter',dress:'trd_potter',lines:L.cls}); }
  else if(early&&ctr) VL.behind(c,ctr,{role:'Potter',dress:'trd_potter',lines:L.shut});
  TRD.lightsFollow(c);
}};

// ================================================================ radiorepair: Hum Radio Repair. Benches of radios in pieces, shelves of valves and sets, a test bench humming with the island's stations
// a rod with its ends capped (m.tube leaves them open), any direction
TRD.rod=(m,a,b,r,n,M)=>{ m.tube(a,b,r,n,M); const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=hypot(...d)||1; for(let k=0;k<3;k++) d[k]/=L; const u=abs(d[1])<.9?[0,1,0]:[1,0,0],p=[u[1]*d[2]-u[2]*d[1],u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]],l=hypot(...p)||1;
  for(let k=0;k<3;k++) p[k]/=l; const q=[d[1]*p[2]-d[2]*p[1],d[2]*p[0]-d[0]*p[2],d[0]*p[1]-d[1]*p[0]]; for(const C of [a,b]){ const Q=t=>[0,1,2].map(k=>C[k]+r*(p[k]*cos(t)+q[k]*sin(t))); for(let i=0;i<n;i++){ const A=Q(i/n*TAU),B=Q((i+1)/n*TAU); m.tri(A,B,C,M); m.tri(B,A,C,M); } } };
// a radio set (s 1: a mantel set 40 cm wide), its front towards yaw: 'cab' a wooden set with a rounded top, fretwork over the speaker cloth, a dial and two knobs;
// 'tranny' a transistor in coloured plastic with a chrome handle; 'chassis' one with its case off, valves standing on the tray. on: dial and valves lit
TRD.radio=(m,x,y,z,s,kind,col,on,yaw=0)=>{ const cy=cos(yaw),sy=sin(yaw),R=(a,b)=>[x+a*cy+b*sy,z-a*sy+b*cy],P3=(a,v,b)=>{ const [p,q]=R(a,b); return [p,v,q]; },B=(a,v,b,hx,h,hz,M,f)=>{ const [p,q]=R(a,b); m.box(p,v,q,hx,h,hz,M,yaw,f); },
    D=on?{c:[1,.7,.3],m:MAT.GLOW,p:30}:fc(0xd8c89a);
  if(kind==='tranny'){ B(0,y,0,.1*s,.13*s,.035*s,fc(col||0xc2452a,'GLOSS',{a:.4})); B(-.03*s,y+.02*s,.036*s,.055*s,.07*s,.002,FM.chrome,1); B(.055*s,y+.08*s,.036*s,.03*s,.03*s,.002,D,1);
    for(const k of [-1,1]) m.tube(P3(k*.07*s,y+.13*s,0),P3(k*.07*s,y+.165*s,0),.005*s,4,FM.chrome); m.tube(P3(-.072*s,y+.165*s,0),P3(.072*s,y+.165*s,0),.006*s,4,FM.chrome); return; }
  if(kind==='chassis'){ B(0,y,0,.2*s,.04*s,.12*s,FM.steel); for(let i=0;i<4;i++){ const [p,q]=R((-.14+i*.08)*s,-.04*s); m.cyl(p,y+.04*s,q,.018*s,.018*s,.08*s,6,on?{c:[1,.55,.25],m:MAT.GLOW,p:8}:fc(0x9aa0a0,'GLOSS',{a:.7})); }
    B(.12*s,y+.04*s,.05*s,.05*s,.06*s,.04*s,FM.dgrey); B(-.05*s,y+.04*s,.12*s,.12*s,.05*s,.003,D,1); return; }
  const hw=.2*s,h=.2*s,hd=.1*s,Wd=fc(col||0x6b4430,'GLOSS',{a:.35}); B(0,y,0,hw,h,hd,Wd); TRD.rod(m,P3(-hw,y+h,0),P3(hw,y+h,0),hd,10,Wd);
  B(-.07*s,y+.03*s,hd+.001,.1*s,.15*s,.002,fc(0xc8b48a,'BOX'),1); for(const k of [-1,0,1]) B(-.07*s+k*.045*s,y+.03*s,hd+.004,.008*s,.15*s,.004,Wd,63);
  B(.12*s,y+.1*s,hd+.001,.06*s,.075*s,.002,D,1); B(.135*s,y+.105*s,hd+.004,.003*s,.065*s,.001,fc(0xb02a1a),1); for(const k of [-1,1]) TRD.rod(m,P3(.12*s+k*.035*s,y+.05*s,hd),P3(.12*s+k*.035*s,y+.05*s,hd+.02*s),.016*s,8,FM.dark); };
// a repair bench: a set with its back off, the chassis out, the iron in its coil, a lamp with a magnifier, a meter, trays of parts, a shelf of drawers above
FURN.trd_radiobench={w:1.8,d:.7,h:1.5,front:.55,build(m,o,it,c){ const w=o.w||1.8,hw=w/2,r=rg(c),on=!!o.on; m.box(0,.84,0,hw,.05,.35,FM.oak,0,63); legs4(m,hw-.04,.31,.84,.03,FM.iron); m.box(0,.89,-.3,hw,.45,.05,FM.oak); for(let i=0;i<6;i++) m.box(-hw+.15+i*(w-.3)/5,1.0,-.249,.1,.06,.002,fc(0x8a6a4a),0,1);
  TRD.radio(m,-hw+.35,.89,-.08,1.3,'cab',[0x6b4430,0x3a2a20,0x8a5a3a][floor(r()*3)],false,.3); TRD.radio(m,0,.89,.05,1.4,'chassis',0,on); m.tube([.35,.89,.15],[.42,.95,.05],.012,4,FM.dark); m.tube([.42,.95,.05],[.45,1.02,-.02],.004,3,FM.chrome); m.cyl(.36,.89,.15,.03,.02,.05,6,FM.steel,false);
  m.tube([hw-.15,.89,-.2],[hw-.25,1.3,-.1],.012,4,FM.dgrey); m.tube([hw-.25,1.3,-.1],[hw-.45,1.25,.05],.012,4,FM.dgrey); TRD.disc(m,hw-.45,1.22,.05,.08,.02,12,FM.dgrey,false); m.box(.65-hw*.0,.89,.2,.05,.08,.03,fc(0xd9a62e)); m.box(.65,.94,.231,.035,.025,.002,FM.screen,0,1);
  for(let i=0;i<3;i++) m.box(-.3+i*.12,.89,.25,.05,.015,.04,fc([0xc2452a,0x2f5d8a,0x3a7a5a][i]),0,63); },light:o=>o.on?[[0,.1,1.2,.15,'warm',.7]]:[]};
// the test bench: an oscilloscope with its green trace, a signal generator, a big set playing with its dial lit, a speaker
FURN.trd_testbench={w:1.8,d:.75,h:1.5,front:.6,build(m,o,it,c){ const w=o.w||1.8,hw=w/2,on=o.on!==false; m.box(0,.84,0,hw,.05,.37,FM.dark,0,63); legs4(m,hw-.04,.33,.84,.03,FM.iron); m.box(0,.89,-.32,hw,.5,.05,FM.dark);
  m.box(-hw+.35,.89,-.05,.22,.3,.22,fc(0x9a9e9f)); m.box(-hw+.3,.98,.171,.13,.12,.002,on?{c:[.2,1,.45],m:MAT.GLOW,p:10}:FM.black,0,1); m.box(-hw+.3,1.04,.173,.12,.006,.002,on?{c:[.75,1,.8],m:MAT.GLOW,p:30}:FM.dgrey,0,1);
  for(let i=0;i<3;i++) TRD.disc(m,-hw+.52,.94+i*.07,.172,.015,.012,8,FM.black,true); m.box(.05,.89,0,.2,.14,.18,fc(0x3a5a7a)); for(let i=0;i<4;i++) TRD.disc(m,-.08+i*.07,.95,.181,.016,.012,8,FM.chrome,true);
  TRD.radio(m,hw-.35,.89,-.05,1.6,'cab',0x5a3a28,on); m.box(hw-.12,.89,.2,.08,.18,.06,FM.black); TRD.disc(m,hw-.12,.98,.262,.05,.004,10,fc(0x3a3a3a),true); },light:o=>o.on!==false?[[-.6,.1,1.1,.2,'cool',.5],[.5,0,1.1,.2,'warm',.6]]:[]};
// shelves of valves in their boxes, a few bare ones, sets on the bottom shelf
FURN.trd_valveshelf={w:1.2,d:.35,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.8,hw=w/2,r=rg(c),Wd=fc(0x6b4a2e),n=5; m.box(0,0,-.165,hw,h,.01,Wd); for(const s of [-1,1]) m.box(s*(hw-.015),0,0,.015,h,.175,Wd);
  for(let i=0;i<n;i++){ const y=.04+i*(h-.06)/n; m.box(0,y-.02,0,hw,.02,.175,Wd,0,63); if(i===0){ for(let x=-hw+.25;x<hw-.2;x+=.48) TRD.radio(m,x,y,0,1.0,r()<.5?'cab':'tranny',[0x6b4430,0x3a2a20,0xc2452a,0x2f5d8a][floor(r()*4)],false); continue; }
    for(let x=-hw+.05;x<hw-.05;x+=.055){ if(r()<.12) continue; const bh=.07+r()*.04; m.box(x,y,(r()-.5)*.08,.024,bh,.024,fc([0xf2ead6,0xe0832a,0xd8c49a,0x2f5d8a][floor((i+x*7+r()*2)%4)]),0,31); if(r()<.15) m.cyl(x,y+bh,.0,.012,.016,.05,6,fc(0xb8bcbc,'GLOSS',{a:.8})); } }
  m.box(0,h,0,hw+.01,.025,.175,Wd,0,63); }};
// shelves of whole sets, waiting for collection, a ticket on every knob
FURN.trd_setshelf={w:1.2,d:.4,h:1.8,front:.45,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.8,hw=w/2,r=rg(c),Wd=fc(0x6b4a2e),n=4; m.box(0,0,-.19,hw,h,.01,Wd); for(const s of [-1,1]) m.box(s*(hw-.015),0,0,.015,h,.2,Wd);
  for(let i=0;i<n;i++){ const y=.04+i*(h-.06)/n; m.box(0,y-.02,0,hw,.02,.2,Wd,0,63); for(let x=-hw+.26;x<hw-.2;x+=.52){ const k=r()<.75?'cab':'tranny'; TRD.radio(m,x,y,0,k==='cab'?(i===0?1.2:1.0):1.3,k,[0x6b4430,0x3a2a20,0x8a5a3a,0xc2452a,0xe8e2d4][floor(r()*5)],false); m.box(x+.05,y+.04,.15,.025,.035,.002,FM.white,0,1); } }
  m.box(0,h,0,hw+.01,.025,.2,Wd,0,63); }};
// a radiogram: a sideboard of a radio, the dial lit along the top (o.on), cloth front, legs
FURN.trd_radiogram={w:1.1,d:.45,h:.85,front:.5,build(m,o){ const W=fc(0x5a3a28,'GLOSS',{a:.4}); m.box(0,.18,0,.55,.67,.22,W); legs4(m,.5,.18,.18,.02,FM.dark); m.box(-.22,.3,.221,.28,.4,.002,fc(0xc8b48a,'BOX'),0,1); m.box(.27,.66,.221,.22,.1,.002,o.on?{c:[1,.72,.35],m:MAT.GLOW,p:24}:fc(0xd8c89a),0,1);
  for(const x of [.15,.39]) TRD.disc(m,x,.42,.23,.035,.02,10,FM.dark,true); },light:o=>o.on?[[0,.25,.9,.2,'warm',.5]]:[]};
// a pile of dead sets in the workshop, waiting for their parts to be needed
FURN.trd_radiopile={w:1.3,d:.6,h:.95,build(m,o,it,c){ const r=rg(c); for(let k=0;k<3;k++) for(let i=0;i<(3-k);i++) TRD.radio(m,-.42+i*.42+k*.21,k*.31,(r()-.5)*.12,1.0,r()<.8?'cab':'chassis',[0x6b4430,0x3a2a20,0x8a5a3a][floor(r()*3)],false,(r()-.5)*.4); }};
// a wall ledge of sets waiting for collection, a ticket on each (hung: y is its bottom, the brackets)
FURN.trd_radioledge={w:1.2,d:.28,h:.47,col:false,build(m,o,it,c){ const w=o.w||1.2,hw=w/2,r=rg(c),Wd=fc(0x6b4a2e); m.box(0,.12,.11,hw,.025,.13,Wd,0,63); for(const s of [-1,1]){ m.box(s*(hw-.12),0,0,.012,.12,.02,FM.iron); m.tube([s*(hw-.12),.01,.0],[s*(hw-.12),.12,.2],.01,4,FM.iron); }
  const n=w>=1.1?2:1; for(let i=0;i<n;i++){ const x=n===1?0:(i?hw*.45:-hw*.45),k=r()<.75?'cab':'tranny'; TRD.radio(m,x,.145,.1,1.0,k,[0x6b4430,0x3a2a20,0x8a5a3a,0xc2452a,0xe8e2d4][floor(r()*5)],false); m.box(x+.07,.2,.2+(k==='cab'?.005:-.06),.025,.035,.002,FM.white,0,1); } }};
FURN.trd_radiowin={w:1.0,d:.45,h:.6,build(m,o,it,c){ const r=rg(c),ph=max(.06,(o.h||.6)-.38); m.box(0,0,0,.48,ph,.2,fc(0x2f3d55)); TRD.radio(m,-.22,ph,0,1.1,'cab',0x6b4430,!!o.on); TRD.radio(m,.25,ph,.02,1.2,'tranny',[0xc2452a,0x2f5d8a,0xe8e2d4][floor(r()*3)],!!o.on); }};
Object.assign(PEDLOOK,{ trd_radioman:()=>makeLook({top:0x6a5a3a,bot:0x3a3a40,shoe:0x2a2320,acc:0x4a3c30,wear:['trouser','sleeve','hairS','jacket']}) });
TRD.RR={
  bought:['Wrapped in the radio page of last week’s paper, his pencil ticks beside the programmes worth hearing.', 'In a paper bag, the receipt taped on: “NO REFUNDS ON VALVES. THEY KNOW WHAT THEY DID.”', 'He blows the dust off first. Most of the dust.'],
  boss:['Valves. Warm, honest, glowing. Transistors are just valves that have stopped trying.','It hums because it’s happy. Or because the capacitor’s gone. We’ll find out which.','Everybody wants Klaxon out of their set. I can’t do miracles. I can do a new tuning knob.',
    'Leave it with me. Thursday. Or the Thursday after. Radios don’t like to be rushed.','That set was made before the harbour wall. It’ll outlast it, too.','I can fix anything with a valve in it. Toasters are a grey area.','The weather service comes in clearest at three in the morning. Nobody’s up to hear it. That’s the tragedy.'],
  cust:['It only gets Klaxon. Day and night. I’ve started shouting back.','It was my grandad’s. It still smells of his pipe. Please don’t fix that part.','It works if you hit it. I’d like it to work if I don’t hit it.','I want it to get the weather service. My wife insists. My wife is the weather service.','Is it the valves? It’s always the valves, isn’t it?'],
  appr:['Hot end of the iron goes on the joint, not on your thumb. I learned that on Tuesday.','He can hear a dry joint from across the room. I can’t hear one from inside the radio.','Don’t touch the back. Never touch the back. Some things in there remember being switched on.'],
  shut:['Shut. Sets in for repair stay in. They’re safe here. Safer than at home, frankly.','Closed. I’m listening to the night stations. Professionally.','Come back in the morning. Bring the radio. Bring the cat that broke it, if you like.'],
  tune:['“…that’s Fumarole FM, eighty-eight point eight, coming to you from an undisclosed roof. This one goes out to everybody stuck at work…”','Marimba, brass, then a woman on Radio Saltmarket explaining exactly who was seen leaving whose boat.',
    'Deepwater: a slow bass line, the hiss of tyres on a wet road, and a voice saying “Night Ferry”.','KLAXON. Somebody shouting the time. It is the wrong time. They apologise. Loudly.','“…Harbor Weather Service. Fog, possibly. Rain, conceivably. Sun, we couldn’t say…”','Static, a whistle, half a song and static again. The needle settles nowhere in particular.'],
  scope:['A green line wobbles across the oscilloscope, steady as a heartbeat. The set on the bench is alive.','The trace jumps when you lean in. Everything in here reacts to people.'],
  valves:['Valves in boxes, hundreds of them, each in its little cardboard house, like a street of tiny lit windows.','A bare valve on the shelf, silvered at the top like a bulb that has seen things.'],
  bench:['A radio with its back off and its insides out: valves, wires and a smell of warm dust.','A soldering iron rests in its coil, still faintly smoking, like a man pretending he hasn’t been running.'],
  tickets:['A repair ticket: “ONLY GETS KLAXON. PLEASE HELP.”','A ticket: “HUMS. NOT IN TUNE. THE RADIO, NOT ME.”','A ticket: “WORKED UNTIL THE CAT.”','A ticket: “NEEDS TO GET THE WEATHER. URGENT. (WIFE.)”'],
  sets:['Old sets in walnut and Bakelite, each with a ticket tied to the knob and a name in pencil.','A radio the size of a wardrobe, with a dial that names cities nobody on the island has heard of.'],
  fix:['He listens to your radio the way a doctor listens to a cough, says “Ah,” and writes you a ticket.','He taps the case twice. The set coughs, and Radio Saltmarket comes through clear as a bell. “Ten dollars for the tap,” he says. “Knowing where is the expensive bit.”'],
};
TRD.rrMenu=c=>VL.menu(c.name||'Hum Radio Repair','Radios, valves, aerials and patience.',[VL.buy('Have a radio looked at',10,'Diagnosis while you wait, cure by Thursday',()=>{ UI.say('',pick(TRD.RR.fix,R),5200); return ''; }),
  ...TRD.goods(TRD.RR.bought,[['A valve',3,'Glows warm, hums softly'],['Secondhand set',25,'Walnut case, gets four stations and a rumour',()=>'Tested on the counter first: a hiss, a whistle, then the shipping forecast.'],['Transistor radio',12,'Pocket-sized, Klaxon-proof (not really)',()=>'He puts the batteries in for you, turns it on, and Klaxon comes out of your pocket for the rest of the day.'],['Batteries',2,'Fresh, as far as anyone knows'],['Aerial wire',4,'Ten metres, for the roof'],['A fuse',1,'For next time']])]);
VEN.radiorepair={name:'Hum Radio Repair',door:'the radio repair shop',ex:.82,hours:VL.open(9.5,17.5),busy:VL.busy.shop,build(c){
  const open=c.isOpen,h=c.hour,late=!open&&h>=17.5&&h<20,early=!open&&h>=9&&h<9.5,staff=late||early,{W,D,H}=c,L=TRD.RR,on=open||staff;
  const P=TRD.plan(c,{share:.34,max:4.4,front:{name:'shop',floor:TRD.sp(c,['lino','plank','greycarpet'],2),wall:TRD.sp(c,['sage','cream','teal'],3),light:{kind:'bulb',col:'warm',k:TRD.k(open,staff,1.3)}},
    back:{name:'workshop',floor:'lino',wall:'cream',light:{kind:'tube',col:'neutral',k:on?1.25:TRD.OFF}}}),F=c.R(P.F);
  // the counter, sets waiting on it; valves behind it; the test bench by it, humming; sets and valves down the walls, a bench in the shop if there is room
  const run=TRD.run(c,P,[{kind:'counter',w:clamp(W*.3,1.1,1.8),col:fc(0x5a3a28),top:FM.oak,till:true,stuff:false}],{back:1.15}),ctr=run[0]||null,zf=(ctr?ctr.z:F.z0+1.4)+.3+.75,fs=P.sd==='left'?'right':'left',os=P.sd;
  if(ctr){ const r=rg(c),[x1,z1]=c.at(ctr,-ctr.o.w/2+.3,-.05); c.build(m=>{ TRD.radio(m,x1,1.02,z1,1.2,'cab',0x6b4430,false,ctr.yaw); m.box(x1+.08,1.06,z1+.14,.03,.04,.002,FM.white,0,1); }); const Lw=F.x1-F.x0;
    TRD.first([1.1,.8],w=>c.along('trd_valveshelf',P.F,'back',{gap:.04,from:max(0,(ctr.x-ctr.o.w/2-F.x0)/Lw),to:min(1,(ctr.x+ctr.o.w/2-F.x0)/Lw),pad:.05},{w,h:min(1.9,H-.5)}).length); }
  const T=k=>({kind:k?'trd_valveshelf':'trd_setshelf',w:1.2,h:min(1.8,H-.6)}),tb={kind:'trd_testbench',w:1.8,on},bn={kind:'trd_radiobench',w:1.8,on};
  // one test bench in the shop, on the first side wall that takes it; the other side gets the repair bench if the first did not
  const side=TRD.seq(c,P.F,fs,TRD.z0of(c,P,run,fs,zf),F.z1-.45,[tb,T(0),T(1),bn,T(0)],{max:5}),has=k=>side.some(q=>q.kind===k);
  side.push(...TRD.seq(c,P.F,os,TRD.z0of(c,P,run,os,zf),F.z1-.45,[T(1),T(0),has('trd_testbench')?(has('trd_radiobench')?T(0):bn):tb,T(1),T(0)],{max:5}));
  side.push(...TRD.backRest(c,P,run,'trd_setshelf',{w:1.2,h:min(1.8,H-.6)}));
  // under a side wall of windows, low stands of sets on show
  side.push(...TRD.underWin(c,P,zf,'trd_radiowin',{w:1.0,on:open},.6,.44,3));
  // sets waiting on ledges over the benches and along bare wall, tickets on their knobs
  const ledges=[]; for(const it of side) if(it.kind==='trd_testbench'||it.kind==='trd_radiobench'){ const q=VL.above(c,it,'trd_radioledge',1.52,{w:1.2}); if(q) ledges.push(q); }
  for(const s of [os,fs]) for(const t of [.3,.55,.8]){ if(ledges.length>=3) break; const q=c.hang('trd_radioledge',P.F,s,t,1.52,{w:1.0}); if(q) ledges.push(q); }
  const test=side.find(q=>q.kind==='trd_testbench'),mx=(F.x0+F.x1)/2,rg2=W>=5.2&&F.z1-zf>=3.0?TRD.first([[mx,(zf+F.z1)/2],[mx,zf+1.2]],([x,z])=>c.tryPut('trd_radiogram',x,z,0,{on,keep:true})):null;
  const wins=TRD.window(c,P.F,'trd_radiowin',{w:1.0,on:open},2);
  // the workshop: repair benches, shelves of chassis and sets, the pile of dead ones, the sink
  const B=c.R(P.B),bo={w:1.8,on},benches=c.along('trd_radiobench',P.B,'back',{gap:.15,max:3},bo);
  if(!benches.length) for(const s of ['left','right']) benches.push(...c.along('trd_radiobench',P.B,s,{gap:.15,max:1},bo));            // a back wall of windows
  if(!benches.length) for(const w of [1.8,1.4]){ const it=c.tryPut('trd_radiobench',(B.x0+B.x1)/2,(B.z0+B.z1)/2,PI,{...bo,w,keep:true}); if(it){ benches.push(it); break; } }
  const wsh=[]; for(const s of ['left','right','front']) wsh.push(...c.along('trd_setshelf',P.B,s,{gap:.06,max:s==='front'?1:2},{w:1.2,h:min(1.9,H-.5)}));
  if(!wsh.length&&!side.some(q=>q.kind==='trd_setshelf')){ const it=VL.wall(c,'trd_setshelf',P.B,['left','right','front','back'],{w:.9,h:min(1.9,H-.5)},[.5,.25,.75,.1,.9])||VL.wall(c,'trd_setshelf',P.F,[fs,os],{w:.9,h:min(1.8,H-.6)},[.5,.3,.7]); if(it) wsh.push(it); }
  VL.corners(c,'trd_radiopile',P.B,{},['fl','fr','lf','rf']); VL.wall(c,'basin',P.B,['front','left','right'],{},[.5,.3,.7]); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  const tune=L.tune.map((_,i,a)=>a[(i+c.ri(0,a.length-1))%a.length]);                                   // where the dial was left differs by shop
  if(test){ VL.lookAt(c,test,'Tune a radio',tune,{d:.5,sfx:'tick'}); }
  else if(rg2) VL.lookAt(c,rg2,'Tune the radiogram',tune,{d:.5,sfx:'tick'});
  if(test&&rg2) VL.lookAt(c,rg2,'Look at the radiogram',L.sets.slice(1),{d:.5});
  const vs=side.find(q=>q.kind==='trd_valveshelf'); if(vs) VL.lookAt(c,vs,'Look at the valves',L.valves,{d:.5}); const ss=side.find(q=>q.kind==='trd_setshelf')||wsh[0]; if(ss) VL.lookAt(c,ss,'Look at the sets waiting',L.sets,{d:.5});
  const sb=side.find(q=>q.kind==='trd_radiobench')||benches[0]; if(sb) VL.lookAt(c,sb,'Look at the repair bench',L.bench,{d:.55});
  if(ctr) TRD.over(c,ctr,-ctr.o.w/2+.3,'Read the repair tickets',L.tickets);
  // people
  if(open){ const p=ctr?VL.behind(c,ctr,{role:'Repairman',dress:'trd_radioman',menu:TRD.rrMenu(c),verb:'Talk to',lines:L.boss,dx:ctr.o.w/2-.35}):null; if(!p&&ctr) VL.on(c,ctr,'Buy something',{menu:TRD.rrMenu(c)});
    if(h<17&&(benches[0]||sb)) TRD.worker(c,benches[0]||sb,{role:'Apprentice',dress:'trd_apprentice',lines:L.appr},.42,[0,.3,-.3]);
    TRD.queue(c,ctr,ctr?ctr.o.w/2-.35:0,min(1,VL.count(c,1.4)),{dress:'trd_civvy',lines:L.cust}); TRD.browse(c,[test,...side,...wins,rg2],VL.count(c,2.5),i=>({dress:'trd_civvy',lines:i%2?L.cust:L.cust.slice().reverse()})); }
  else if(staff){ const o={role:'Repairman',dress:'trd_radioman',lines:L.shut}; if(!(test&&TRD.worker(c,test,{...o,pose:'stand'},.45))&&ctr) VL.behind(c,ctr,o); if(late&&ctr) TRD.books(c,ctr,ctr.o.w/2-.4); }
  TRD.lightsFollow(c);
}};

// ================================================================ pharmacy: the Night Pharmacy. Shelves of remedies, the prescription counter at the back with the pharmacist and the
// dispensary behind, a consultation nook, the chemist's weighing scale, carboys of coloured water in the window. Open all night: a night pharmacist,
// the night's customers, a cleaner before dawn
TRD.PHC=[0x2f9a5a,0x2f6db5,0xc83a3a,0x7a4a9a,0xe08a2a,0x2a9a9a,0xd86a9a,0x1f3a6a];
// a plus sign in the plane z, facing +z (f -1: facing -z)
TRD.cross=(m,x,y,z,s,M,f=1)=>{ const F=f>0?1:2; m.box(x,y-s,z,s*.34,s*2,.001,M,0,F); m.box(x,y-s*.34,z,s,s*.68,.001,M,0,F); };
// one shelf of remedies along x0..x1 at height y, their fronts at z facing +z (f -1: -z), no taller than hm: a few facings of each product side by side
TRD.meds=(m,x0,x1,y,z,hm,r,f=1)=>{ let x=x0; const FB=f>0?29:30,FF=f>0?1:2; while(x<x1-.05){ const k=r(),col=TRD.PHC[floor(r()*TRD.PHC.length)],n=2+floor(r()*3);
    if(k<.55){ const w=.035+r()*.035,h=min(hm,.08+r()*.09),d=.05+r()*.03,pale=r()<.7; for(let i=0;i<n&&x+w*2<x1;i++){ m.box(x+w,y,z-f*d,w-.003,h,d,pale?FM.white:fc(col),0,FB); if(pale) m.box(x+w,y+h*.55,z+f*.001,w-.004,h*.2,.001,fc(col),0,FF); x+=w*2; } }
    else if(k<.8){ const q=.022+r()*.012,h=min(hm,.07+r()*.07),amb=r()<.5,M=amb?fc(0x8a4a1a,'GLOSS',{a:.7}):fc(0xf2f0ea); for(let i=0;i<n&&x+q*2<x1;i++){ m.cyl(x+q,y,z-f*q,q,q,h,6,M); m.cyl(x+q,y+h,z-f*q,q*.7,q*.7,.018,6,amb?FM.white:fc(col)); x+=q*2+.006; } }
    else { const w=.05,h=min(hm,.13),M=fc(col); for(let i=0;i<n&&x+w*2<x1;i++){ m.box(x+w,y,z-f*.03,w-.004,h,.03,M,0,FB); m.box(x+w,y+h*.6,z+f*.001,w-.006,h*.25,.001,FM.white,0,FF); x+=w*2; } }
    x+=.012; } };
// white shop shelving of remedies, a coloured header for the aisle (o.cat), price strips; o.double: both faces (an island)
FURN.trd_medshelf={w:1.2,d:.45,h:1.95,front:.5,build(m,o,it,c){ const w=o.w||1.2,h=o.h||1.95,hw=w/2,dbl=!!o.double,d=o.d||(dbl?.8:.45),hd=d/2,r=rg(c),Wt=fc(0xf2f2ee),hb=h<1?.1:.2,top=h-hb-.02,n=h>1.7?5:h>1.2?4:2,cat=fc(o.cat??TRD.PHC[floor(r()*TRD.PHC.length)]);
  m.box(0,0,0,hw,.1,hd,fc(0xb8bcbc),0,63); for(let k=0;k<=ceil(w/1.25);k++){ const x=-hw+.012+k*(w-.024)/ceil(w/1.25); m.box(x,0,0,.012,top,hd,Wt,0,63); }
  if(!dbl) m.box(0,.1,-hd+.01,hw,top-.1,.01,fc(0xe4e6e2),0,1); else m.box(0,.1,0,hw-.02,top-.1,.012,fc(0xe4e6e2),0,3);
  for(const f of dbl?[1,-1]:[1]){ const zc=dbl?f*hd/2:0,sh=dbl?hd/2:hd,zf=f*hd; for(let i=0;i<n;i++){ const y=.1+i*(top-.12)/n; if(i) m.box(0,y-.015,zc,hw-.02,.015,sh,Wt,0,63); m.box(0,y-.035,zf+f*.004,hw-.02,.035,.004,fc(0xf4ecb0),0,f>0?1:2);
      TRD.meds(m,-hw+.03,hw-.03,y,zf-f*.02,(top-.12)/n-.05,r,f); }
    m.box(0,top,zf-f*.02,hw,hb,.02,cat,0,63); m.box(-hw*.3,top+hb*.375,zf+f*.001,hw*.5,hb*.25,.001,FM.white,0,f>0?1:2); TRD.cross(m,f*(hw-.15),top+hb/2,zf+f*.002,hb*.3,FM.white,f); } }};
// the dispensary behind the counter: a cabinet of little labelled drawers, the worktop (the counting tray, the label printer, the bags waiting), stock above
FURN.trd_dispwall={w:1.2,d:.44,h:2.1,front:.6,build(m,o,it,c){ const w=o.w||1.2,h=o.h||2.1,hw=w/2,r=rg(c),Wt=fc(0xf2f2ee),D=.21,nx=max(3,round(w/.2));
  m.box(0,0,0,hw,.86,D,Wt,0,63); for(let i=0;i<nx;i++) for(let j=0;j<4;j++){ const x=-hw+(i+.5)*w/nx,y=.06+j*.195; m.box(x,y,D+.001,w/nx/2-.012,.17,.001,fc(0xe6e8e4),0,1); m.box(x,y+.12,D+.003,.035,.025,.001,fc(0xf4ecb0),0,1); m.box(x,y+.06,D+.006,.012,.012,.006,FM.chrome,0,63); }
  m.box(0,.86,0,hw+.01,.04,D+.01,fc(0x9aa4a6),0,63); m.box(0,.9,-D+.01,hw,h-.9,.01,Wt,0,1); for(const s of [-1,1]) m.box(s*(hw-.012),.9,-.05,.012,h-.9,.16,Wt,0,63);
  for(let i=0;i<3;i++){ const y=1.2+i*.3; m.box(0,y-.015,-.05,hw-.02,.015,.16,Wt,0,63); TRD.meds(m,-hw+.03,hw-.03,y,.1,.24,r,1); } m.box(0,h-.02,-.05,hw,.02,.17,Wt,0,63);
  m.box(-hw*.45,.9,.06,.1,.012,.07,fc(0x2f8a5a)); m.box(hw*.4,.9,0,.08,.07,.08,FM.dgrey,0,63); m.box(hw*.4,.97,.081,.05,.012,.001,FM.white,0,1); for(let k=0;k<3;k++) m.box(-.06+k*.05,.9,.1,.024,.15+r()*.05,.07,FM.paper,(k-1)*.15,63); }};
// "PRESCRIPTIONS", on chains from the ceiling (put it at o.y; o.ch: the chain up to the ceiling)
FURN.trd_rxsign={w:1.3,d:.06,h:.4,col:false,build(m,o){ const w=o.w||1.3,hw=w/2,ch=o.ch??.4; m.box(0,0,0,hw,.36,.025,fc(0x1f8a5a),0,63); for(const f of [1,-1]){ m.box(.12,.15,f*.026,hw-.3,.07,.001,FM.white,0,f>0?1:2); TRD.cross(m,f*(-hw+.2),.18,f*.027,.09,FM.white,f); }
  if(ch>.02) for(const s of [-1,1]) m.tube([s*(hw-.1),.36,0],[s*(hw-.1),.36+ch,0],.005,3,FM.chrome); }};
// the chemist's weighing scale: a platform, a column, a big round dial with a red rim and a brass coin plate
FURN.trd_weighscale={w:.5,d:.55,h:1.5,front:.45,build(m){ const E=fc(0xe8dcc0,'GLOSS',{a:.5}),Rd=fc(0xa8322a,'GLOSS',{a:.4}); m.box(0,0,.05,.22,.07,.22,E,0,63); m.box(0,.07,.07,.19,.012,.18,FM.rubber,0,16); m.box(0,0,-.2,.07,1.12,.06,E,0,63);
  TRD.disc(m,0,1.3,-.18,.19,.07,16,Rd,true); TRD.disc(m,0,1.3,-.14,.16,.012,16,fc(0xf4f0e2),true); for(let i=0;i<12;i++){ const a=i/12*TAU; TRD.slab(m,sin(a)*.12,1.3+cos(a)*.12,sin(a)*.145,1.3+cos(a)*.145,.008,-.132,FM.dark); }
  TRD.slab(m,0,1.3,.07,1.41,.012,-.13,fc(0x1a1a1a)); m.box(0,1.295,-.129,.014,.014,.004,FM.chrome,0,63); m.box(0,.9,-.139,.05,.08,.002,FM.brass,0,1); m.box(0,.95,-.136,.02,.004,.002,FM.dark,0,1); }};
// a carboy: a great glass bottle of coloured water on a low plinth, the chemist's old sign (o.on: lit from behind; o.h: keep it under the sill)
FURN.trd_carboy={w:.5,d:.5,h:.7,build(m,o,it,c){ const r=rg(c),ph=max(.05,(o.h||.7)-.62),col=o.col??[0xb0203a,0x1f8a4a,0x2a4ab0,0x6a2a8a][floor(r()*4)],L=o.on?{c:TRD.c3(col).map(v=>min(1,v*1.7+.08)),m:MAT.GLOW,p:12}:fc(col,'GLOSS',{a:.85});
  m.box(0,0,0,.21,ph,.21,fc(0x3a2a20,'GLOSS',{a:.4}),0,63); m.blob(0,ph+.24,0,.19,.24,.19,L,3,.02,1,.9); m.cyl(0,ph+.42,0,.06,.045,.12,10,fc(col,'GLOSS',{a:.85})); m.blob(0,ph+.565,0,.05,.05,.05,fc(0xd8e4e4,'GLOSS',{a:.9}),5,.05,0); }};
// "take a number": a red ticket dispenser on a pole
FURN.trd_qticket={w:.34,d:.34,h:1.32,build(m){ m.cyl(0,0,0,.16,.16,.03,12,FM.dgrey); m.cyl(0,.03,0,.022,.022,1.03,6,FM.chrome); m.box(0,1.06,0,.09,.24,.07,fc(0xc8322a,'GLOSS',{a:.5}),0,63); m.box(0,1.2,.071,.05,.05,.001,FM.white,0,1); m.box(0,1.12,.08,.03,.002,.02,FM.white,0,63); }};
// a chair drawn into a piece: at x,z facing yaw
TRD.chair=(m,x,z,yw,M)=>{ const cy=cos(yw),sy=sin(yw),P=(a,b)=>[x+a*cy+b*sy,z-a*sy+b*cy]; for(const [a,b] of [[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]]){ const [p,q]=P(a,b); m.box(p,0,q,.015,.44,.015,FM.iron,0,15); }
  const [s0,s1]=P(0,0); m.box(s0,.44,s1,.22,.04,.22,M,yw,63); const [b0,b1]=P(0,-.2); m.box(b0,.48,b1,.21,.4,.02,M,yw,63); };
// the consultation nook: a booth of frosted panels against a wall, open on one side, a little table with the blood pressure machine, the
// pharmacist's chair and yours facing it, a sign along the top. Only its walls and table collide: you can walk in and sit down
FURN.trd_consult={w:1.7,d:1.5,h:2.15,front:.6,col:o=>{ const hw=(o.w||1.7)/2,hd=(o.d||1.5)/2,sw=min(.58,hw*.68); return [[-hw+.03,0,.03,hd,1.95],[hw-.03,0,.03,hd,1.95],[-hw+sw/2,hd-.03,sw/2,.03,1.95],[-.05,-hd+.17,min(.32,hw*.38),.17,.76]]; },
  seats:o=>{ const hw=(o.w||1.7)/2,hd=(o.d||1.5)/2; return [[-hw+.35,-hd+.45,PI/2,.46],[hw-.43,-hd+.45,-PI/2,.46]]; },
  build(m,o){ const hw=(o.w||1.7)/2,hd=(o.d||1.5)/2,sw=min(.58,hw*.68),tw=min(.32,hw*.38),Fr=fc(0xb4babc,'GLOSS',{a:.6}),Pn=fc(0xbcd2d4,'GLOSS',{a:.7}),Lo=fc(0xe9ecea),G=fc(0x1f8a5a);
  for(const s of [-1,1]){ const x=s*(hw-.03); m.box(x,0,0,.03,.88,hd,Lo,0,63); m.box(x,.9,0,.022,1.0,hd-.02,Pn,0,63); m.box(x,.88,0,.035,.03,hd,Fr,0,63); m.box(x,1.9,0,.035,.05,hd,Fr,0,63);
    for(const z of [-hd+.02,0,hd-.02]) m.box(x,0,z,.036,1.95,.02,Fr,0,63); m.box(x,1.95,0,.04,.18,hd,G,0,63); for(const f of [1,-1]){ m.box(x+f*.041,2.0,0,.001,.08,hd*.55,FM.white,0,f>0?4:8); } }
  const sx=-hw+sw/2,sz=hd-.03; m.box(sx,0,sz,sw/2,.88,.03,Lo,0,63); m.box(sx,.9,sz,sw/2-.02,1.0,.022,Pn,0,63); m.box(sx,.88,sz,sw/2,.03,.035,Fr,0,63); m.box(sx,1.9,sz,sw/2+.01,.05,.035,Fr,0,63); m.box(-hw+sw,0,sz,.02,1.95,.036,Fr,0,63);
  m.box(0,1.95,hd-.015,hw,.18,.02,G,0,63); m.box(-.08,2.01,hd+.006,hw*.58,.07,.001,FM.white,0,1); TRD.cross(m,hw-.23,2.04,hd+.007,.05,FM.white,1);
  const tz=-hd+.17; m.box(-.05,.72,tz,tw,.03,.17,Lo,0,63); m.box(-.05,0,tz-.04,.035,.72,.035,FM.chrome,0,15); m.box(-.05-tw*.6,.75,tz-.04,.08,.07,.06,FM.white,0,63); m.box(-.05-tw*.6,.79,tz+.021,.05,.025,.001,FM.screen,0,1);
  m.blob(-.02,.77,tz-.02,.1,.025,.06,FM.navy,7,.2,0); m.box(-.05+tw*.7,.75,tz-.08,.045,.1,.04,fc(0xe8c82a),0,63);
  TRD.chair(m,-hw+.35,-hd+.45,PI/2,fc(0x2f6a5a)); TRD.chair(m,hw-.43,-hd+.45,-PI/2,fc(0x2f6a5a)); }};
Object.assign(PEDLOOK,{ trd_pharm:()=>makeLook({top:pick([0x9ab8d0,0xd8c8e0,0xe8e4d8],R),bot:pick([0x2e3440,0x3a3a40],R),shoe:0x2a2320,acc:0xf4f4f0,wear:[R()<.5?'trouser':'skirt','sleeve','jacket',R()<.5?'bun':'hairS']}),
  trd_pharmN:()=>makeLook({top:pick([0x3a3a4a,0x4a3a3a,0x2f4a3a],R),bot:0x2e3440,shoe:0x2a2320,acc:0xf4f4f0,wear:['trouser','sleeve','jacket','hairS']}),
  trd_pharmA:()=>makeLook({top:0xf2f2ee,bot:0x2e3440,shoe:0x1b1817,acc:0x2f8a6a,wear:['trouser','waist','sleeve',R()<.5?'hairL':'bun']}),
  trd_cleaner:()=>makeLook({top:0x3a5a8a,bot:0x3a5a8a,shoe:0x1b1817,acc:0xa8c4dc,wear:['trouser','waist','sleeve',R()<.5?'hairS':'beanie']}) });
TRD.PH={
  bought:['In a white paper bag, folded and stapled, as if it were a secret.', 'The receipt is longer than your arm, and most of it is advice.', 'Rung up, bagged, and: “If it gets worse, come back.”'],
  boss:['Prescription? Lovely. I can read it. Don’t ask me how. It’s a gift and a curse.','Have you tried drinking water? Have you tried drinking water that isn’t from the harbour?',
    'One in the morning and one at night. If you work nights, the other way round. If you work both, come and talk to me.','The cough mixture is cherry flavour. It has never been near a cherry. Neither has anyone who made it.',
    'Factor fifty. The ash does not block the sun, whatever your uncle says.','Seasickness tablets: ferry or fishing? Fishing’s the stronger box.',
    'We’re open all night. Somebody on this island is always ill, and they’re mostly ill at four in the morning.'],
  night:['It’s the middle of the night. Whatever it is, it’s not as bad as it feels. Probably.','Night shift. I know everyone on the island who can’t sleep. It’s a club. There are no meetings.',
    'Can’t sleep? Warm milk, a dull book and Deepwater on the radio. Then these, if you must. Try the milk first.','A hangover? Water, salt, sugar and regret. I can sell you three of those.',
    'You don’t need to ring twice. I heard you the first time. I was finding my glasses.','The ferry crews come in at five for the seasickness tablets. The fishermen at six, for their hands.',
    'I like nights. Nobody wants to talk about their feet at four in the morning. Well. Fewer people.'],
  asst:['Plasters are on the end, by the sun cream. Everything’s by the sun cream, really.','Have you got a number? Take a number. Even if there’s nobody else. It’s the system.',
    'If the box says “ask your pharmacist”, ask the pharmacist. Not me. I do the shelves.','We’re out of the blue throat sweets. Everyone wants the blue ones. Nobody can say why.'],
  cust:['I’ve been waiting for my prescription since the ferry came in. Which ferry, I couldn’t tell you.','It’s for my mother. She says it isn’t for her. It’s for her.',
    'Something for my back. And my knee. And my brother-in-law, but they don’t sell that.','Is it the green box or the blue box? The man said the green box. The man was very tired.',
    'I came in for plasters. I’m leaving with plasters, vitamins and a hot water bottle. Every time.'],
  ncust:['The baby’s got a temperature. Don’t mind me, I haven’t slept since Tuesday.','Cut my hand on a fish crate. Night shift at the market. It’s a lot of blood but it’s fine.',
    'I never sleep. I come in for the company and buy a toothbrush. I have forty toothbrushes.','Something for a hangover, please. Quietly, please.','Ferry’s at six. My stomach already knows.'],
  clean:['Mind the floor. It’s wet. That’s what the little yellow sign is about.','I do here, the bank and the ferry office. This is the only one that smells clean before I start.','Four o’clock is when the odd ones come in. Not you. Well. You’re here at four.'],
  patient:['I’m waiting for the pharmacist. It’s about a rash. I won’t be showing you.','They’re doing my blood pressure. It goes up when they do my blood pressure.','It’s private in here. Well. It’s a booth. It’s private-ish.'],
  waits:['They called forty-one. I’m forty-six. I’ve read every leaflet twice.','I always sit here. You hear everybody’s ailments. Better than the radio.','My name’s on a bag back there somewhere. I can see it. I’m not allowed to touch it.'],
  boxes:['FERRY-CALM: “For crossings of all kinds. Look at the horizon. If there is no horizon, look at the floor.”','ASH-AWAY throat pastilles: menthol, eucalyptus and something that tastes faintly of the fumaroles.',
    'SLUMBERWELL: “May cause drowsiness.” That is rather the point of it.','NETTER’S HAND CREAM, for fishing hands. Smells of lanolin and determination.','A box that says MAXIMUM STRENGTH. The rest of the label has been sold separately.'],
  carboys:['Great glass bottles of coloured water in the window, the old sign of the chemist. Nobody knows what’s in them. Nobody is allowed to find out.','At night the lamps behind them light them up, and every sailor on the island knows where to find a plaster.'],
  fridge:['The medicine fridge: insulin, vaccines, eye drops, and a pint of milk marked “NIGHT SHIFT. HANDS OFF.”','It hums at exactly the temperature written on the clipboard. Somebody checks it every hour and initials it.'],
  safe:['The controlled drugs cabinet. Locked, bolted to the floor, and signed in and out in a big black book.','You try the handle. It doesn’t move. Somewhere, you feel, an alarm is thinking about you.'],
  desk:['The pharmacist’s desk: order forms, a calculator, a mug of cold tea and the island’s worst handwriting, pinned up for reference.','A rota on the desk: three names for the nights, each with a little drawing of a moon.'],
};
TRD.phScale=()=>pick([()=>`The needle swings round and settles on ${floor(58+R()*38)} kilos. A card under the dial says “HAVE YOU CONSIDERED WALKING?”`,
  ()=>`It clanks, wobbles and points at ${floor(58+R()*38)}. You decide that is in pounds, and that you are a child.`,()=>'You step on. The needle thinks about it, swings, and stops politely just short of the number you were dreading.'],R)();
TRD.phBP=()=>R()<.25?'The cuff squeezes your arm like an aunt, hums, thinks, and shows three dashes. It would like you to try again, more calmly.':
  `The cuff squeezes your arm like an aunt. ${108+floor(R()*34)} over ${68+floor(R()*18)}. A card on the machine says: “Normal, for someone who lives here.”`;
TRD.phMenu=c=>VL.menu(c.name||'Night Pharmacy','Remedies, prescriptions and advice, all night.',[VL.food('Plasters',3,8,'A strip of plasters, assorted. One of them is shaped like a fish.'),
  VL.food('Painkillers',10,30,'Two now, with water. Two more in four hours, and not before.'),VL.food('Antiseptic cream',5,12,'It stings. That means it’s working, everybody says.'),VL.food('Cough sweets',1,3,'Menthol strong enough to clear your sinuses and your conscience.'),
  VL.food('First-aid kit',25,100,'A green box: bandages, gauze, tape and the little scissors. You patch yourself up properly.'),
  ...TRD.goods(TRD.PH.bought,[['Seasickness tablets',4,'For the ferry, or the fishing',()=>'The pharmacist reads you the label aloud, slowly, the way you’d read a bedtime story.'],['Sun cream',6,'Factor fifty; the ash doesn’t count',()=>'The pharmacist taps the box: “Every two hours. And after swimming. And after the ferry. Every two hours.”'],['Toothbrush',2,'Medium. Everybody is medium'],['Hot water bottle',5,'Knitted cover, slightly hairy'],['Earplugs',2,'Klaxon-grade, allegedly'],['Reading glasses',8,'Plus two, with a little scratch']])]);
VEN.pharmacy={name:'Night Pharmacy',door:'the night pharmacy',ex:.82,hours:()=>true,busy:h=>h>=8&&h<20?.85:h>=20&&h<23?.5:h>=7&&h<8?.4:.14,build(c){
  const h=c.hour,night=h>=22||h<8,dark=h>=19||h<7,dawn=h>=1&&h<5,{W,D,H}=c,L=TRD.PH;
  const P=TRD.plan(c,{share:.3,max:4.0,front:{name:'pharmacy',floor:TRD.sp(c,['terrazzo','lino','tile'],2),wall:TRD.sp(c,['clinic','white','cream'],3),light:{kind:'panel',col:'neutral',k:night?1.2:1.4}},
    back:{name:'stockroom',floor:'lino',wall:'white',light:{kind:'tube',col:'cool',k:1.2}}}),F=c.R(P.F),B=c.R(P.B);
  // the prescription counter across the back, the dispensary behind it, the sign over it; the ticket machine
  const run=TRD.run(c,P,[{kind:'counter',w:clamp(W*.42,1.4,2.6),col:fc(0xeef2ee),top:fc(0x2f8a6a,'GLOSS',{a:.3}),till:true,stuff:false}],{back:1.2}),ctr=run[0]||null,zf=(ctr?ctr.z:F.z0+1.5)+.3+.75,fs=P.sd==='left'?'right':'left',os=P.sd;
  if(ctr){ const Lw=F.x1-F.x0,y=ctr.o.h??1.02,r=rg(c); TRD.first([1.2,.9,.7],w=>c.along('trd_dispwall',P.F,'back',{gap:.04,from:max(0,(ctr.x-ctr.o.w/2-F.x0)/Lw),to:min(1,(ctr.x+ctr.o.w/2-F.x0)/Lw),pad:.05},{w,h:min(2.1,H-.5)}).length);
    const sy=min(2.32,H-.62); c.put('trd_rxsign',ctr.x,ctr.z,0,{y:sy,ch:H-sy-.36,w:min(1.3,ctr.o.w-.1)});
    c.build(m=>{ const [bx,bz]=c.at(ctr,-ctr.o.w/2+.35,-.05); m.box(bx,y,bz,.16,.1,.12,fc(0x9aa4a6,'GLOSS',{a:.4}),0,47); for(let k=0;k<4;k++){ m.box(bx-.1+k*.065,y+.02,bz+(r()-.5)*.06,.028,.15+r()*.06,.09,FM.paper,(r()-.5)*.3,63); } });
    // the screen along the front of the counter: clear glass on chrome posts, with a slot under it to pass the bags through
    c.build(m=>{ const hw=ctr.o.w/2-.08,d=(ctr.o.d??.6)/2-.03,[gx,gz]=c.at(ctr,0,d); m.box(gx,y+.07,gz,hw,.56,.003,FM.clear,ctr.yaw,3); m.box(gx,y+.63,gz,hw+.01,.012,.008,FM.chrome,ctr.yaw,63);
      for(const k of [-1,0,1]){ const [px,pz]=c.at(ctr,k*hw,d); m.box(px,y,pz,.01,.64,.01,FM.chrome,ctr.yaw,15); m.box(px,y,pz,.03,.01,.05,FM.chrome,ctr.yaw,63); } }); }
  const qx=ctr?ctr.o.w/2-.4:0;
  // the walls: the consultation nook beside the counter, chairs to wait on, the scale, shelves of remedies to the front
  const M=k=>({kind:'trd_medshelf',w:1.2,h:min(1.95,H-.5),cat:TRD.PHC[(k+ihash(c.seed,5))%5]}),C={w:1.7,fn:(t,s)=>c.fit('trd_consult',P.F,s,t,{w:1.7,d:1.5,keep:true})||c.fit('trd_consult',P.F,s,t,{w:1.4,d:1.25,keep:true})},Wc={kind:'waiting',n:3,w:1.68},S={kind:'trd_weighscale',w:.5};
  // (a narrow shop has one solid wall at most: remedies first, then the nook and the scale; nobody waits sitting down)
  const narrow=W<4.4,side=TRD.seq(c,P.F,fs,TRD.z0of(c,P,run,fs,zf),F.z1-.45,narrow?[M(0),M(1),M(2),M(3)]:[C,M(0),M(1),M(2),M(3),M(4)],{max:6}),nook0=side.find(q=>q.kind==='trd_consult');
  side.push(...TRD.seq(c,P.F,os,TRD.z0of(c,P,run,os,zf),F.z1-.45,narrow?[M(2),...(nook0?[]:[C]),S,M(4),M(1)]:[...(nook0?[]:[C]),Wc,S,M(2),M(4),M(1),M(3)],{max:6}));
  side.push(...TRD.backRest(c,P,run,'trd_medshelf',{w:1.2,h:min(1.95,H-.5),cat:TRD.PHC[ihash(c.seed,7)%5]}));
  let nook=side.find(q=>q.kind==='trd_consult'),wait=side.find(q=>q.kind==='waiting'),scale=side.find(q=>q.kind==='trd_weighscale');
  if(!scale) scale=VL.wall(c,'trd_weighscale',P.F,[fs,os,'front'],{},[.85,.15,.7,.3,.5]);
  if(!wait&&!narrow) wait=TRD.first([fs,os],s=>TRD.seq(c,P.F,s,F.z1-.5,zf,[{kind:'waiting',n:2,w:1.12}],{max:1})[0]);
  // an island of shelves in a wider shop; carboys in the window
  const gond=[]; if(W>=5.6){ const nx=W>=8?2:1; for(let i=0;i<nx;i++){ const x=F.x0+(F.x1-F.x0)*(i+.5)/nx,L2=F.z1-zf-3.2; if(L2<1.2) break; for(const z of [(zf+F.z1)/2-.3,(zf+F.z1)/2+.3,(zf+F.z1)/2-.8]){ const it=c.tryPut('trd_medshelf',x,z,PI/2,{w:min(2.4,L2),h:1.6,double:true,cat:TRD.PHC[(i+3)%5],keep:true}); if(it){ gond.push(it); break; } } } }
  let wins=TRD.window(c,P.F,'trd_carboy',{w:.5,h:.7,on:dark},2); if(!wins.length) wins=TRD.window(c,P.F,'trd_carboy',{w:.5,h:.56,on:dark},2);
  const low=TRD.underWin(c,P,zf,'trd_medshelf',{w:1.2,d:.4,cat:TRD.PHC[(ihash(c.seed,9))%5]},.72,.5,3);
  const tk=ctr?TRD.first([[qx+.75,1.05],[qx-.75,1.1],[-ctr.o.w/2-.25,.9],[qx+.55,.85],[qx-.55,.85],[qx+1.1,1.4],[qx,1.55]],([a,b])=>{ const [x,z]=c.at(ctr,a,b); return c.tryPut('trd_qticket',x,z,ctr.yaw,{keep:true}); }):null;
  // the stockroom: racks of boxes, the medicine fridge, the controlled drugs cabinet, the desk with the orders, the trolley, the sink
  c.along('shelf',P.B,'back',{gap:.06,max:3},{w:1.2,h:min(2.0,H-.5),goods:'boxes',col:fc(0xc4c8c8)}); const fr=VL.wall(c,'fridge',P.B,['left','right','back'],{col:fc(0xf2f2ee)},[.3,.7,.5]),sf=VL.wall(c,'safe',P.B,['right','left','back'],{},[.6,.4,.8,.2]);
  const dk=VL.wall(c,'desk',P.B,['left','right','front'],{w:1.1,d:.6,papers:true,phone:true,lamp:true,drawers:true},[.5,.75,.25]); if(dk){ const [x,z]=c.at(dk,0,.3+.38); c.tryPut('officechair',x,z,dk.yaw+PI,{into:dk}); }
  VL.wall(c,'basin',P.B,['front','left','right'],{},[.5,.3,.7]); VL.corners(c,'trolley',P.B,{kind:'meds'},['lf','rf','fl','fr']); if(P.wc!==null) VL.wc(c,P.wc);
  // what you can press E at
  let tn=40+c.ri(0,50); if(tk) VL.lookAt(c,tk,'Take a ticket',[()=>{ tn++; return `Ticket ${tn}. The little red display says NOW SERVING ${max(1,tn-1-floor(R()*(night?1:4)))}.`; }],{d:.4,sfx:'click'});
  if(scale) VL.lookAt(c,scale,'Weigh yourself',[TRD.phScale],{d:.42,sfx:'tick'});
  const ms=side.find(q=>q.kind==='trd_medshelf')||gond[0]; if(ms) VL.lookAt(c,ms,'Read the boxes',L.boxes,{d:.5});
  if(nook){ const [x,z]=c.at(nook,-.05,(nook.o.d||1.5)/2-.6); VL.look(c,x,z,'Check your blood pressure',[TRD.phBP],{it:nook,r:.9,sfx:'beep'}); }
  if(wins[0]) VL.lookAt(c,wins[0],'Look at the carboys',L.carboys,{d:.5,...(wait&&hypot(wait.x-wins[0].x,wait.z-wins[0].z)<2.2?{r:.7}:{})}); if(fr) VL.lookAt(c,fr,'Look in the medicine fridge',L.fridge,{d:.5}); if(sf) VL.lookAt(c,sf,'Try the drugs cabinet',L.safe,{d:.5}); if(dk) VL.lookAt(c,dk,'Look at the desk',L.desk,{d:.75});
  // people: the pharmacist (by night the night pharmacist), the assistant by day, people waiting, people browsing; the cleaner before dawn
  const ph=ctr?VL.behind(c,ctr,{role:night?'Night pharmacist':'Pharmacist',dress:night?'trd_pharmN':'trd_pharm',menu:TRD.phMenu(c),verb:'Talk to',lines:night?L.night:L.boss,dx:qx}):null; if(!ph&&ctr) VL.on(c,ctr,'Buy something',{menu:TRD.phMenu(c)});
  if(h>=8&&h<20){ const sh=side.filter(q=>q.kind==='trd_medshelf'); if(sh.length){ const k0=c.ri(0,sh.length-1); TRD.first([...sh.map((_,k)=>sh[(k+k0)%sh.length]),...gond],it=>TRD.worker(c,it,{role:'Pharmacy assistant',dress:'trd_pharmA',lines:L.asst},.42)); } }   // (a shelf with room to stand at: not the one by the street door)
  const cl=night?L.ncust:L.cust; TRD.queue(c,ctr,qx,night?c.ri(0,1):min(2,VL.count(c,1.6)),{dress:'trd_civvy',lines:cl});
  if(wait&&!night) for(let i=0,n=min(wait.seats.length,VL.count(c,1.8));i<n;i++) c.sit(wait,(i*2)%wait.seats.length,TRD.who(c,{role:'Customer',dress:'trd_civvy',lines:i%2?L.waits.slice().reverse():L.waits}));
  if(nook&&!night&&h>=9&&h<19&&c.chance(.5)) c.sit(nook,0,{role:'Customer',dress:'trd_civvy',lines:L.patient});
  TRD.browse(c,[...side.filter(q=>q.kind==='trd_medshelf'),...gond,...low,scale],night?c.ri(0,1):VL.count(c,2.2),i=>({dress:'trd_civvy',lines:i%2?cl.slice().reverse():cl}));
  if(dawn){ const o={role:'Cleaner',dress:'trd_cleaner',lines:L.clean}; let cl=null; for(let k=0;k<4&&!cl;k++){ const p=VL.spot(c,P.F); if(!p) break; const it=c.tryPut('trolley',p[0],p[1],c.rr(-PI,PI),{kind:'clean',keep:true}); if(!it) continue; cl=TRD.worker(c,it,o,.4,[.3,-.3,0]); if(!cl) c.drop(it); }
    if(!cl) TRD.someone(c,P.F,{...o,pose:'work'}); }
  if(nook) VL.seats(c,[nook],1,'Sit in the consultation nook'); if(wait) VL.seats(c,[wait],1,'Sit and wait');
}};
