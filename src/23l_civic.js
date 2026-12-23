// ============================================================ the police station and the two hospitals, each alone on a whole
// block (a prototype, after the photos the user sent). Each keeps the block inside its pavements to itself: the ground is
// levelled under a lawn, a fence runs round it with gates in it, and there is a car park. The police station is a low glass
// front under a navy band with the name on it, a tall dark pillar at the corner with POLICE down it, and two flags on the
// lawn. The hospitals are a white block with a curved front rising over the door and wings set back at an angle, the name in
// blue, a glass canopy over the drop-off, and a fountain in the middle of the drive.

// key (as buildSpecials names them), the band of the grid between rings i and i+1, the block's sides at half steps h0 and
// h1, which side the front looks out on ('in' is ring i, 'out' ring i+1, 'h0' and 'h1' the streets out from the bay), and how
// far in from the fence the ground eases from the old level to the block's own
const MY_CIV=[{key:'wardens',kind:'police',i:1,h0:50,h1:52,front:'out',bank:5},
  {key:'clinic',kind:'hosp',big:1,i:2,h0:52,h1:54,front:'in',bank:8},
  {key:'clinic2',kind:'hosp',big:0,i:2,h0:12,h1:14,front:'h1',bank:16}];
MY_CIV.forEach(c=>{ c.q={poly:null,x0:0,z0:0,x1:0,z1:0}; RESV.push(c.q); });
// the hospitals' sizes (small, big): the main block W by D with FL floors, its front vf in from the front of the block, the
// wings Lw by Dw, the drive's legs at u=±lg, the fountain of radius Rf at depth fv
const MY_HSZ=[{W:22,D:16,FL:5,vf:19,Lw:11,Dw:10,lg:9.5,Rf:3.4,fv:5.6},{W:26,D:18,FL:7,vf:20,Lw:14,Dw:12,lg:11,Rf:4.2,fv:6.4}];
const myHospBack=z=>max(z.vf+z.D,z.vf+1.5+z.Lw/2+cos(PI/6)*z.Dw);          // how far back the main block and the wings reach   // no shop lots in them, and no trees or rocks at random
MY.civ={}; MY.civs=MY_CIV;                                                         // for the checks
const myX=(p,u,q,w)=>{ const s=((q[0]-p[0])*w[1]-(q[1]-p[1])*w[0])/(u[0]*w[1]-u[1]*w[0]); return [p[0]+u[0]*s,p[1]+u[1]*s]; };   // where two lines cross
const myCivIn=(x,z)=>MY_CIV.some(c=>c.P&&myInPoly(x,z,c.q));

// ---------------------------------------------------------------- the block, from the road graph (myGraph calls this)
// Each side of the block is pulled in to the back of its pavement, and the corners are where those lines cross. The block's
// own frame: u along the front, from one front corner to the other, and v in from the front.
function myCivGraph(N){ for(const c of MY_CIV){ const {i,h0,h1}=c,m=h1-h0,nd=[]; for(let h=h0;h<=h1;h++) nd.push(N(i,h)); for(let h=h1;h>=h0;h--) nd.push(N(i+1,h));
  const n=nd.length,sg=sign(myArea(nd.map(p=>[p.x,p.z])));
  const sides=off=>nd.map((a,k)=>{ const b=nd[(k+1)%n],e=EDGES.find(q=>q.a===a&&q.b===b||q.a===b&&q.b===a),L=len2(b.x-a.x,b.z-a.z),u=[(b.x-a.x)/L,(b.z-a.z)/L],nn=[-u[1]*sg,u[0]*sg],w=(e?e.hw+e.sw:8.4)+off;
      return {a:[a.x+nn[0]*w,a.z+nn[1]*w],u,n:nn,e,side:k<m?'in':k===m?'h1':k<=2*m?'out':'h0'}; }),
    corners=S=>S.map((s,k)=>{ const t=S[(k+n-1)%n]; return myX(t.a,t.u,s.a,s.u); });
  const S=sides(.5),P=corners(S),FP=corners(sides(.85));                          // the block's edge, and the fence's line
  S.forEach((s,k)=>{ s.p0=P[k]; s.p1=P[(k+1)%n]; s.f0=FP[k]; s.f1=FP[(k+1)%n]; if(!s.e) console.warn('no road along',c.key,s.side); });
  const F=S.filter(s=>s.side===c.front),A=F[0].p0,B=F[F.length-1].p1,L=len2(B[0]-A[0],B[1]-A[1]),U=[(B[0]-A[0])/L,(B[1]-A[1])/L];
  Object.assign(c,{S,P,F,U,V:[-U[1]*sg,U[0]*sg],O:[(A[0]+B[0])/2,(A[1]+B[1])/2],gates:[],K:{rect:[],run:[],circ:[],obb:[]},ch:{fill:[],runs:[],circ:[]}});
  c.PL=P.map(p=>myCivL(c,p[0],p[1])); myZone(c.q,P); } }
const myCivW=(c,u,v)=>[c.O[0]+c.U[0]*u+c.V[0]*v,c.O[1]+c.U[1]*u+c.V[1]*v];
const myCivL=(c,x,z)=>{ const dx=x-c.O[0],dz=z-c.O[1]; return [dx*c.U[0]+dz*c.U[1],dx*c.V[0]+dz*c.V[1]]; };
const myCivYaw=(c,fu,fv)=>atan2(c.U[0]*fu+c.V[0]*fv,c.U[1]*fu+c.V[1]*fv);       // the yaw of a thing that faces (fu,fv)
const myCivObb=(c,u,v,hx,hz,fu=0,fv=-1)=>{ const [x,z]=myCivW(c,u,v); return mkObb(x,z,hx,hz,myCivYaw(c,fu,fv)); };
const myCivPoly=(c,u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>myCivW(c,u,v));
// where a line across the block at depth v (or one in from the front at u) meets its edges
function myCivSpan(c,v){ let lo=1e9,hi=-1e9; const P=c.PL; for(let k=0;k<P.length;k++){ const a=P[k],b=P[(k+1)%P.length]; if((a[1]-v)*(b[1]-v)>0||a[1]===b[1]) continue; const u=a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1]); lo=min(lo,u); hi=max(hi,u); } return [lo,hi]; }
function myCivDepth(c,u){ let lo=1e9,hi=-1e9; const P=c.PL; for(let k=0;k<P.length;k++){ const a=P[k],b=P[(k+1)%P.length]; if((a[0]-u)*(b[0]-u)>0||a[0]===b[0]) continue; const v=a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]); lo=min(lo,v); hi=max(hi,v); } return [lo,hi]; }

// ---------------------------------------------------------------- the ground: level at the height of the front, eased back
// to the old ground towards the fence, and left as it was for the first 2 m in so that the gates meet the pavement (myTerrain
// calls this), and a lawn over all of it (myGround)
function myCivTerrain(){ for(const c of MY_CIV){ if(!c.P) continue; let sy=0,sn=0;
  for(const s of c.F) for(let t=.06;t<.95;t+=.04){ const x=lerp(s.p0[0],s.p1[0],t)+s.n[0]*1.2,z=lerp(s.p0[1],s.p1[1],t)+s.n[1]*1.2; sy+=hmAt(x,z); sn++; }
  const yp=c.yp=sy/sn,q=c.q,I0=max(0,floor((q.x0+HALF)/HC)),I1=min(HN-1,ceil((q.x1+HALF)/HC)),J0=max(0,floor((q.z0-ZMIN)/HC)),J1=min(HNZ-1,ceil((q.z1-ZMIN)/HC));
  // a hospital's car park is at the back, in from the side street nearer the front's level: the ground rises (or falls)
  // evenly from the front to meet that street there
  c.slope=0; if(c.kind==='hosp'){ const va=myHospBack(MY_HSZ[c.big])+5.3,[sa,sb]=myCivSpan(c,va),hA=myCivRoadY(c,sa,va),hB=myCivRoadY(c,sb,va);
    c.gs=abs(hA-yp)<=abs(hB-yp)?-1:1; c.slope=clamp(((c.gs<0?hA:hB)-yp)/va,-.06,.06); }
  for(let j=J0;j<=J1;j++) for(let i=I0;i<=I1;i++){ const x=i*HC-HALF,z=j*HC+ZMIN,d=-myPolyD(c.P,x,z); if(d>0){ const k=j*HN+i,v=max(0,myCivL(c,x,z)[1]); HM[k]=lerp(HM[k],yp+c.slope*v,smooth(2,c.bank+2,d)); } } } }
// the height of the road beside the block nearest to (u,v)
function myCivRoadY(c,u,v){ const [x,z]=myCivW(c,u,v); let best=1e9,y=c.yp; for(const s of c.S){ const e=s.e; if(!e) continue; const t=(x-e.a.x)*e.dx+(z-e.a.z)*e.dz,w=abs((z-e.a.z)*e.dx-(x-e.a.x)*e.dz); if(t>=0&&t<=e.len&&w<best){ best=w; y=edgeY(e,t); } } return y; }
function myCivGround(x,z,n2){ for(const c of MY_CIV) if(c.P&&myInPoly(x,z,c.q)) return mixc(hex(0x5b8a3b),hex(0x79a24b),n2); return null; }
// on the chart: the lawn, the drives, walks and car parks, the fountain (the buildings come from BLD)
function myCivChart(g){ const path=(P,close=true)=>{ g.beginPath(); P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); if(close) g.closePath(); };
  for(const c of MY_CIV){ if(!c.P) continue; path(c.P); g.fillStyle='#b7c794'; g.fill(); g.fillStyle='#d8d1c1'; for(const P of c.ch.fill){ path(P); g.fill(); }
    g.strokeStyle='#d8d1c1'; g.lineJoin='round'; g.lineCap='round'; for(const [R,w] of c.ch.runs){ g.lineWidth=w; path(R,false); g.stroke(); }
    g.fillStyle='#86bdb5'; for(const [x,z,r] of c.ch.circ){ g.beginPath(); g.arc(x,z,r,0,TAU); g.fill(); } } }

// ---------------------------------------------------------------- drawing in the block's frame, laid on the ground
// the ground's height at (x,z), or higher where it rises within r round: a surface laid at it in small cells is not cut by it
const myCivY=(x,z,r=.9)=>max(hmAt(x,z),hmAt(x+r,z),hmAt(x-r,z),hmAt(x,z+r),hmAt(x,z-r));
// a rectangle u0..u1 by v0..v1, in cells up to 1.5 m across so that it keeps to the ground
function myCivRect(c,u0,v0,u1,v1,o,lift=.06){ const nu=max(1,ceil(abs(u1-u0)/1.5)),nv=max(1,ceil(abs(v1-v0)/1.5)),P=(a,b)=>{ const [x,z]=myCivW(c,a,b); return [x,myCivY(x,z)+lift,z]; };
  for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const a0=lerp(u0,u1,i/nu),a1=lerp(u0,u1,(i+1)/nu),b0=lerp(v0,v1,j/nv),b1=lerp(v0,v1,(j+1)/nv),p=P(a0,b0); myUp(mainAt(p[0],p[2]),p,P(a1,b0),P(a1,b1),P(a0,b1),o,a0,b0,a1,b1); } }
// a painted line from a to b (points in the block's frame)
function myCivLine(c,a,b,w=.13){ const L=len2(b[0]-a[0],b[1]-a[1]),nu=-(b[1]-a[1])/L*w/2,nv=(b[0]-a[0])/L*w/2,o={c:hex(0xe9e7df)},n=max(1,ceil(L/1.5)),P=(u,v)=>{ const [x,z]=myCivW(c,u,v); return [x,myCivY(x,z)+.12,z]; };
  for(let i=0;i<n;i++){ const p=[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)],q=[lerp(a[0],b[0],(i+1)/n),lerp(a[1],b[1],(i+1)/n)],s=P(p[0]+nu,p[1]+nv); myUp(detAt(s[0],s[2]),s,P(q[0]+nu,q[1]+nv),P(q[0]-nu,q[1]-nv),P(p[0]-nu,p[1]-nv),o); } }
// a ring from radius r0 to r1 round (u,v)
function myCivRing(c,u,v,r0,r1,o,lift=.06){ const n=32,P=(r,t)=>{ const [x,z]=myCivW(c,u+cos(t)*r,v+sin(t)*r); return [x,myCivY(x,z)+lift,z]; };
  for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU,p=P(r0,a); myUp(mainAt(p[0],p[2]),p,P(r1,a),P(r1,b),P(r0,b),o,0,a*r1,r1-r0,b*r1); } }
// a strip w wide along the run R (points in the block's frame), in cells up to 1.5 m long so that it keeps to the ground
function myCivStrip(c,R,w,o,lift=.08){ const S=[]; for(let i=0;i<R.length-1;i++){ const a=R[i],b=R[i+1],n=max(1,ceil(len2(b[0]-a[0],b[1]-a[1])/1.5)); for(let k=0;k<n;k++) S.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]); } S.push(R[R.length-1]);
  const m=max(1,ceil(w/1.6)),N=S.map((p,i)=>{ const a=S[max(0,i-1)],b=S[min(S.length-1,i+1)],L=len2(b[0]-a[0],b[1]-a[1])||1; return [-(b[1]-a[1])/L,(b[0]-a[0])/L]; }),
    P=(i,t)=>{ const q=S[i],n=N[i],k=(t/m-.5)*w,[x,z]=myCivW(c,q[0]+n[0]*k,q[1]+n[1]*k); return [x,myCivY(x,z)+lift,z]; };
  let acc=0; for(let i=0;i<S.length-1;i++){ const L=len2(S[i+1][0]-S[i][0],S[i+1][1]-S[i][1]); for(let t=0;t<m;t++){ const p=P(i,t); myUp(mainAt(p[0],p[2]),p,P(i,t+1),P(i+1,t+1),P(i+1,t),o,t/m*w,acc,(t+1)/m*w,acc+L); } acc+=L; } }
// a run of points moved sideways by d (the same side as myStrip's normals)
const myOff=(R,d)=>R.map((p,i)=>{ const a=R[max(0,i-1)],b=R[min(R.length-1,i+1)],ex=b[0]-a[0],ez=b[1]-a[1],L=len2(ex,ez)||1; return [p[0]-ez/L*d,p[1]+ex/L*d]; });
// a clipped hedge from (u0,v0) to (u1,v1)
function myCivHedge(c,u0,v0,u1,v1,h=.85){ const L=len2(u1-u0,v1-v0); if(L<.5) return; const n=max(1,ceil(L/3)),o={c:hex(0x3d6a31),m:MAT.LEAF},yaw=myCivYaw(c,-(v1-v0)/L,(u1-u0)/L);
  for(let i=0;i<n;i++){ const [x,z]=myCivW(c,lerp(u0,u1,(i+.5)/n),lerp(v0,v1,(i+.5)/n)),y=hmAt(x,z); mainAt(x,z).box(x,y-.25,z,L/n/2+.04,h+.25,.42,o,yaw); }
  c.K.rect.push([min(u0,u1)-.5,min(v0,v1)-.5,max(u0,u1)+.5,max(v0,v1)+.5]); }
// a hedge just inside the front fence from u0 to u1, following the fence
function myCivFrontHedge(c,u0,u1,inset=1.5){ const n=max(1,ceil(abs(u1-u0)/6)); for(let i=0;i<n;i++){ const a=lerp(u0,u1,i/n),b=lerp(u0,u1,(i+1)/n); myCivHedge(c,a,myCivDepth(c,a)[0]+inset,b,myCivDepth(c,b)[0]+inset); } }
// room left for a tree or a bush at (u,v), pad metres round it
function myCivFree(c,u,v,pad){ const K=c.K; if(myPolyD(c.PL,u,v)>-(pad+1.4)) return false;
  for(const r of K.rect) if(u>r[0]-pad&&u<r[2]+pad&&v>r[1]-pad&&v<r[3]+pad) return false;
  for(const [R,w] of K.run) if(myRunD(R,u,v)<w+pad) return false;
  for(const [a,b,r] of K.circ) if(len2(u-a,v-b)<r+pad) return false;
  if(K.obb.length){ const [x,z]=myCivW(c,u,v); for(const o of K.obb) if(inObb(x,z,o,pad)) return false; }
  return true; }
function myCivPlant(c,u,v,name,s){ const [x,z]=myCivW(c,u,v),y=hmAt(x,z); if(name==='bush') prop('bush',x,z,myR()*TAU,s,{tint:myR(),y}); else tree(name,x,z,s,y); c.K.circ.push([u,v,name==='bush'?.6:2]); }
// n trees (or bushes) at random between depths v0 and v1, wherever there is room
function myCivGreen(c,v0,v1,n,kinds,pad=2.6){ for(let i=0,k=0;i<n*40&&k<n;i++){ const v=lerp(v0,v1,myR()),[a,b]=myCivSpan(c,v),u=lerp(a,b,myR()); if(!myCivFree(c,u,v,pad)) continue; const name=kinds[floor(myR()*kinds.length)]; myCivPlant(c,u,v,name,name==='bush'?lerp(.7,1.2,myR()):lerp(.85,1.2,myR())); k++; } }
function myCivLamp(c,u,v){ const [x,z]=myCivW(c,u,v); lampOn('lampG',x,z,0,hmAt(x,z),13,LC.warm); c.K.circ.push([u,v,1]); }
// a gap in the fence at (u,v), w either side, kept clear of street lamps, trees and parked cars outside (POI_NEAR)
function myCivGate(c,u,v,w){ const [x,z]=myCivW(c,u,v),k=c.key+'Gate'+c.gates.length; c.gates.push({x,z,w}); POI[k]={key:k,x,z,y:hmAt(x,z)}; }
// a parking bay at (u,v), the car facing (fu,fv) (50_traffic.js parks a car in it now and then)
function myCivBay(c,u,v,fu,fv,o){ const [x,z]=myCivW(c,u,v); PARK.push(Object.assign({x,z,y:hmAt(x,z),yaw:myCivYaw(c,fu,fv)},o||{})); }
// a flagpole at (u,v) with its flag out along the front (dir +1 or -1), the same flag seen from both sides
function myFlag(c,u,v,H,uv,dir){ const [x,z]=myCivW(c,u,v),y=hmAt(x,z),mb=mainAt(x,z),db=detAt(x,z),dx=c.U[0]*dir,dz=c.U[1]*dir,w=2.3,h=1.15,yt=y+H-.3,o={c:[1,1,1],m:MAT.SIGN,p:5};
  mb.cyl(x,y-.3,z,.08,.05,H+.3,6,{c:hex(0xe9ecef),m:MAT.GLOSS,a:.4}); mb.cyl(x,y-.1,z,.36,.3,.25,8,{c:hex(0xcfc9bd),m:MAT.STONE}); db.blob(x,y+H+.06,z,.11,.11,.11,{c:hex(0xd9b44a),m:MAT.GLOSS,a:.5},3,0,0,1);
  const a=[x+dx*.1,yt-h,z+dz*.1],b=[x+dx*(w+.1),yt-h,z+dz*(w+.1)],A=[a[0],yt,a[2]],B=[b[0],yt,b[2]]; db.q(a,b,B,A,o,uv[0],uv[1],uv[2],uv[3]); db.q(b,a,A,B,o,uv[2],uv[1],uv[0],uv[3]);
  addCol(x,z,.12,.12,0,y-1,y+H,'b'); c.K.circ.push([u,v,1.2]); }

// the fence on its line round the block: a low wall with railings on it, stepping with the ground, a pillar at each corner
// and at each side of a gate
function myCivFence(c,st){ const wall={c:st.wall,m:MAT.STONE},cap={c:st.cap},rail={c:st.rail,m:MAT.GLOSS,a:.3},H=st.h,yw=.55;
  for(const s of c.S){ const A=s.f0,B=s.f1,L=len2(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],yaw=atan2(-d[1],d[0]),at=t=>[A[0]+d[0]*t,A[1]+d[1]*t],cut=[];
    for(const g of c.gates){ const t=(g.x-A[0])*d[0]+(g.z-A[1])*d[1],off=abs(-(g.x-A[0])*d[1]+(g.z-A[1])*d[0]); if(off<2&&t>-g.w&&t<L+g.w) cut.push([t-g.w,t+g.w]); }
    cut.sort((p,q)=>p[0]-q[0]); const pieces=[]; let t0=0; for(const [a,b] of cut){ if(a>t0+.4) pieces.push([t0,a]); t0=max(t0,b); } if(L>t0+.4) pieces.push([t0,L]);
    for(const [ta,tb] of pieces){ const n=max(1,ceil((tb-ta)/2.5)); let lo=1e9,hi=-1e9;
      for(let k=0;k<n;k++){ const t1=lerp(ta,tb,k/n),t2=lerp(ta,tb,(k+1)/n),a=at(t1),b=at(t2),m=at((t1+t2)/2),ya=hmAt(a[0],a[1]),yb=hmAt(b[0],b[1]),y0=min(ya,yb),y1=max(ya,yb),mb=mainAt(m[0],m[1]),db=detAt(m[0],m[1]),hl=(t2-t1)/2,yr=y1+yw+.07;
        lo=min(lo,y0); hi=max(hi,y1);
        mb.box(m[0],y0-.45,m[1],hl+.02,y1-y0+.45+yw,.17,wall,yaw); mb.box(m[0],y1+yw,m[1],hl+.04,.07,.21,cap,yaw);
        db.box(m[0],yr+H-yw-.2,m[1],hl,.035,.035,rail,yaw); db.box(m[0],yr+.1,m[1],hl,.03,.03,rail,yaw);
        const nb=max(2,round((t2-t1)/.3)); for(let j=1;j<nb;j++){ const p=at(lerp(t1,t2,j/nb)); db.box(p[0],yr,p[1],.016,H-yw-.15,.016,rail,yaw,15); } }
      const pm=at((ta+tb)/2); addCol(pm[0],pm[1],(tb-ta)/2,.25,yaw,lo-1,hi+H+.2,'b');
      for(const t of tb<L-.01?[ta,tb]:[ta]){ const p=at(t),y=hmAt(p[0],p[1]),m=mainAt(p[0],p[1]); m.box(p[0],y-.4,p[1],.3,H+.75,.3,wall,yaw); m.box(p[0],y+H+.35,p[1],.36,.1,.36,cap,yaw); addCol(p[0],p[1],.32,.32,yaw,y-1,y+H+.45,'b'); } } } }

// the door's spot (the place on the map, the respawn, the menu), and the road out front
function myCivPOI(c,o,out,ug){ const [x,z]=LW(o,0,o.hz+out),[gx,gz]=myCivW(c,ug,myCivDepth(c,ug)[0]); let best=null,bd=1e9;
  for(const s of c.F){ const e=s.e; if(!e) continue; const t=clamp((gx-e.a.x)*e.dx+(gz-e.a.z)*e.dz,0,e.len),d=len2(e.a.x+e.dx*t-gx,e.a.z+e.dz*t-gz); if(d<bd){ bd=d; best=[e,t]; } }
  const [e,t]=best,s=clamp(t,e.sa+4,e.sb-4),sd=sign((gx-e.a.x)*-e.dz+(gz-e.a.z)*e.dx)||1;
  POI[c.key]={key:c.key,x,z,y:groundAt(x,z).y,yaw:o.yaw,road:edgePt(e,s,sd*(e.hw-1.6)),e,s,b:o,name:o.name}; MY.civ[c.key]={x,z,y:o.yg,o,yaw:o.yaw}; }

// buildSpecials asks here first: a police station or a hospital that has a block of its own is built here instead
function myCivic(key,sp){ const c=MY_CIV.find(q=>q.key===key); if(!c||!c.P||c.yp===undefined) return false; const keep=rnd; rnd=myR;
  try{ if(c.kind==='police') myPolice(c,sp); else myHosp(c,sp); } finally{ rnd=keep; } return true; }

// ---------------------------------------------------------------- the police station
// Low and wide: glass all along the ground floor, the floor above in a navy band that juts out over the front with the name
// on it, a tall dark pillar at one corner with POLICE down it, blue light along the band. Two flags on the lawn in front, a
// hedge along the fence, and at the other end of the block the car park, in past a guard hut and a barrier, with police cars.
function myPolice(c,sp){ const W=26,D=15,vf=14,K=c.K,vF=u=>myCivDepth(c,u)[0];
  const ub=myCivSpan(c,vf+D)[1]-4.6-W/2,o=myCivObb(c,ub,vf+D/2,W/2,D/2),spec={w:W,d:D,fl:2,st:1,col:hex(0xdfe5ea),shop:0,roof:'flat'};
  claim(o); addBuilding(o,districtAt(o.x,o.z),spec,null); Object.assign(o,{key:c.key,name:sp.sign,lm:{lx:0,w:2.4,h:2.6,kind:'portal'}}); K.obb.push(o);
  const yg=o.yg,fh=FHT[1],hx=o.hx,hz=o.hz,mb=mainAt(o.x,o.z),db=detAt(o.x,o.z),H1=yg+fh,H2=yg+2*fh,xs=c.U[0]*o.c-c.U[1]*o.s>0?1:-1;   // xs: which end of the building is the +u end
  const navy={c:hex(0x1b2640)},blue={c:[.25,.55,1],m:MAT.GLOW,p:55},pane={c:hex(0xdfe5ea),m:MAT.FACADE,s:(o.seed+5)&255,p:1,q:1<<2};
  // the navy band: a slab over the ground floor and a deep crown over the roof, both 1.8 m out over the front, the glass of
  // the floor between them brought out to their edge, and the name on the crown
  lbox(mb,o,0,H1-.3,.75,hx+.35,.6,hz+1.05,navy,63); lbox(mb,o,0,H2-.3,.75,hx+.35,1.95,hz+1.05,navy);
  { const z=hz+1.8,y0=H1+.3,y1=H2-.3,L=(x,y)=>{ const p=LW(o,x,z); return [p[0],y,p[1]]; }; mb.q(L(-hx,y0),L(hx,y0),L(hx,y1),L(-hx,y1),pane,0,(y0-H1)/fh,2*hx/BWT[1],(y1-H1)/fh); }
  for(const s of [-1,1]) lbox(mb,o,s*(hx+.2),H1+.3,hz+.9,.15,fh-.6,.9,navy);
  lbox(db,o,0,H1-.37,hz+1.81,hx+.3,.07,.04,blue,63); lbox(db,o,0,H2+1.48,hz+1.81,hx+.3,.06,.04,blue,63);
  for(let i=0;i<7;i++) lbox(db,o,-hx+hx*2*(i+.5)/7,H1-.33,hz+1.05,.3,.03,.1,{c:[1,.96,.86],m:MAT.GLOW,p:60},32);
  for(const lx of [-hx*.5,hx*.5]){ const p=LW(o,lx,hz+1); LAMPS.push({x:p[0],z:p[1],y:H1-.6,r:9,c:LC.white}); }
  myBoard(mb,o,-xs*1.6,hz+1.82,H2-.1,11.6,1.45,MYS.police,90,1);
  // the pillar at the corner, POLICE down its front and its side, blue light up its edges
  { const px=xs*(hx+.1),pz=hz+1.2,top=yg+12.8,[x,z]=LW(o,px,pz),f=mkObb(x,z,1.3,1.3,o.yaw); lbox(mb,o,px,o.y0,pz,1.3,top-o.y0,1.3,{c:hex(0x151c2c)});
    myBoard(mb,o,px,pz+1.32,yg+2.7,2.05,8.3,MYS.policeV,95,1); myBoard(mb,mkObb(x,z,1.3,1.3,o.yaw+xs*PI/2),0,1.32,yg+2.7,2.05,8.3,MYS.policeV,95,1);
    for(const e of [-1,1]) lbox(db,o,px+e*1.24,yg+.5,pz+1.33,.05,top-yg-1,.03,blue,63);
    claim(f); K.obb.push(f); addCol(x,z,1.3,1.3,o.yaw,o.y0-1,top,'b'); f.h=top-yg; BLD.push(f); }
  // the walk in from the gate to the door, and paving along the front
  const pave={c:hex(0xbcb6a9),m:MAT.PAVE}; myCivRect(c,ub-hx-1.5,vf-4.2,ub+hx+2.8,vf,pave); myCivRect(c,ub-1.7,vF(ub)-.5,ub+1.7,vf-4.2,pave);
  K.rect.push([ub-hx-1.5,vf-4.2,ub+hx+2.8,vf+.5],[ub-1.7,vF(ub)-1,ub+1.7,vf-4.2]); c.ch.fill.push(myCivPoly(c,ub-1.7,vF(ub),ub+1.7,vf),myCivPoly(c,ub-hx-1.5,vf-4.2,ub+hx+2.8,vf));
  myCivGate(c,ub,vF(ub)+.35,1.8);
  { const [x,z]=myCivW(c,ub+2.5,vF(ub+2.5)+1.1),y=hmAt(x,z),m=mainAt(x,z); m.cyl(x,y,z,.07,.07,2.5,6,{c:hex(0x2b2f36)}); m.box(x,y+2.5,z,.2,.36,.2,{c:[.2,.45,1],m:MAT.GLOW,p:70},myCivYaw(c,0,-1)); m.box(x,y+2.86,z,.24,.06,.24,{c:hex(0x2b2f36)},myCivYaw(c,0,-1)); LAMPS.push({x,z,y:y+2.7,r:6,c:[.35,.55,1]}); }
  // two flags on the lawn: the city's and the police's
  [[MYS.flagCB,9.6],[MYS.flagPol,9.6]].forEach(([uv,H],k)=>myFlag(c,ub+5.9+k*3.6,6.2,H,uv,1));
  // the car park: the drive in from the avenue past the hut and the barrier, bays down one side or both
  const back=min(...[4,10,16].map(u=>myCivDepth(c,ub-W/2-u)[1]).filter(v=>v>0&&v<1e8)),v0=2.6,v1=back-c.bank-.8,s0=max(myCivSpan(c,v0)[0],myCivSpan(c,v1)[0])+1.1,lim=ub-hx-1.4,two=lim-s0>=16.5,ua=two?(s0+lim)/2:s0+8.25,asph={c:hex(0x555555),m:MAT.JUNC},vb=v0+5.2;
  myCivRect(c,ua-3.4,vF(ua)-.6,ua+3.4,v1+.4,asph,.07); myCivRect(c,ua-8.5,vb-1.4,ua-3.4,v1+.4,asph,.07); if(two) myCivRect(c,ua+3.4,vb-1.4,ua+8.5,v1+.4,asph,.07);
  K.rect.push([ua-9,vF(ua)-1,two?ua+9:ua+3.9,v1+1]); c.ch.fill.push(myCivPoly(c,ua-3.4,vF(ua),ua+3.4,v1+.4),myCivPoly(c,ua-8.5,vb-1.4,two?ua+8.5:ua+3.4,v1+.4));
  myCivGate(c,ua,vF(ua)+.35,3.7);
  { const n=floor((v1-vb)/2.7); for(const sd of two?[-1,1]:[-1]){ for(let k=0;k<n;k++){ const v=vb+2.7*(k+.5); myCivBay(c,ua+sd*5.75,v,sd,0,{id:k%4===3?'wardenvan':'warden',locked:'Locked: a police car'}); }
    for(let k=0;k<=n;k++){ const v=vb+2.7*k; myCivLine(c,[ua+sd*3.5,v],[ua+sd*8.3,v]); } myCivLine(c,[ua+sd*3.42,vb],[ua+sd*3.42,vb+2.7*n]); } }
  // the guard hut by the gate, and the barrier, up
  { const h=myCivObb(c,ua+5.1,3.9,1.3,1.55,-1,0),y=hmAt(h.x,h.z),m=mainAt(h.x,h.z),d=detAt(h.x,h.z); lbox(m,h,0,y-.3,0,1.3,2.9,1.55,{c:hex(0xeef0f0)}); lbox(m,h,0,y+2.6,0,1.55,.32,1.8,navy);
    lbox(d,h,0,y+1.1,1.56,1.05,.9,.02,{c:[.75,.85,1],m:MAT.GLOW,p:22},63); lbox(d,h,0,y+2.62,1.81,1.5,.07,.03,blue,63); addCol(h.x,h.z,1.3,1.55,h.yaw,y-1,y+3,'b'); claim(h); K.obb.push(h); LAMPS.push({x:h.x,z:h.z,y:y+3.4,r:7,c:LC.white}); }
  { const [x,z]=myCivW(c,ua+3.75,6.4),y=hmAt(x,z),d=detAt(x,z),ax=-c.U[0],az=-c.U[1],red={c:hex(0xc8302a)},wh={c:hex(0xf2f0ea)}; mainAt(x,z).box(x,y,z,.22,1.05,.22,{c:hex(0xe0b43a)},myCivYaw(c,0,-1));
    for(let i=0;i<6;i++){ const p=[x+ax*1.05*i/6,y+1+5.8*i/6,z+az*1.05*i/6],q=[x+ax*1.05*(i+1)/6,y+1+5.8*(i+1)/6,z+az*1.05*(i+1)/6]; d.tube(p,q,.06,4,i&1?wh:red); } addCol(x,z,.25,.25,0,y-1,y+1.1,'b'); }
  // a hedge along the front, and either side of the walk
  myCivFrontHedge(c,ua+3.7+1.2,ub-1.8-.9); myCivFrontHedge(c,ub+1.8+.9,myCivSpan(c,3)[1]-2.4); for(const s of [-1,1]) myCivHedge(c,ub+s*2.5,vF(ub)+2.6,ub+s*2.5,vf-5,.7);
  // lamps by the car park, floodlights on the building's flank, trees round the back and down the side
  for(const v of [vb+4,(vb+v1)/2,v1-2]) myCivLamp(c,two?ua+8.95:ua+4.1,v);
  for(const k of [-.5,.5]){ const p=LW(o,-xs*(hx+.2),k*hz); LAMPS.push({x:p[0],z:p[1],y:H1+1.5,r:14,c:LC.white}); }
  myCivGreen(c,vf+D+3,back,14,['plane','plane','pine2','palm']); myCivGreen(c,2,vf+D+3,6,['palm','plane'],2.2); myCivGreen(c,1.5,vf,10,['bush'],.4);
  myCivFence(c,{wall:hex(0x9a9e9f),cap:hex(0xb9bcbc),rail:hex(0x1c2944),h:1.9});
  myCivPOI(c,o,3.4,ub);
}

// ---------------------------------------------------------------- the hospitals
// White, a block and two wings set back at 30 degrees from its ends; over the door a curved front rises from the second floor
// to a floor above the roof, the name in blue along a band under it, and a glass canopy fans out over the drop-off. The drive
// comes in at one gate, round under the canopy past a fountain and out at the other. Flags on one lawn, the sign with the
// H on the other, and the car park behind, in from a side street.
function myHosp(c,sp){ const big=!!c.big,{W,D,FL,vf,Lw,Dw,lg,Rf,fv}=MY_HSZ[c.big],FLw=FL-1,K=c.K,white=hex(0xf1f1ec),vF=u=>myCivDepth(c,u)[0];
  const o=myCivObb(c,0,vf+D/2,W/2,D/2),spec={w:W,d:D,fl:FL,st:7,col:white,shop:0,roof:'flat'};
  claim(o); addBuilding(o,districtAt(o.x,o.z),spec,null); Object.assign(o,{key:c.key,name:sp.sign,lm:{lx:0,w:2.6,h:2.7,kind:'portal'}}); K.obb.push(o);
  const yg=o.yg,fh=FHT[7],hx=o.hx,hz=o.hz,mb=mainAt(o.x,o.z),roof=hex(0x8d8a84);
  // the wings
  let vb=vf+D; for(const s of [-1,1]){ const r=30*D2R,du=s*cos(r),dv=sin(r),fu=s*sin(r),fv2=-cos(r),Su=s*(hx-1),Sv=vf+1.5,w=myCivObb(c,Su+du*Lw/2-fu*Dw/2,Sv+dv*Lw/2-fv2*Dw/2,Lw/2,Dw/2,fu,fv2),yt=yg+FLw*fh,m=mainAt(w.x,w.z);
    walls(m,w,w.hx,w.hz,0,0,yg-1.5,yt+.75,yg,7,white,FLw,0,(o.seed+40+s*7)&255); flatTop(m,w,w.hx,w.hz,0,0,yt,.75,roof,hex(0xf7f7f2)); roofKit(w,w.hx,w.hz,0,0,yt,false);
    addCol(w.x,w.z,w.hx,w.hz,w.yaw,yg-2.5,yt+.75,'b'); claim(w); w.h=FLw*fh; BLD.push(w); K.obb.push(w);
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const p=LW(w,a*w.hx,b*w.hz); vb=max(vb,myCivL(c,p[0],p[1])[1]); } }
  // the curved front: an arc of a circle bowed out 4 m over the door, a floor higher than the roof
  const R=big?9:8,ch=big?7.5:6.5,zc=hz-sqrt(R*R-ch*ch),Ph=asin(ch/R),yb0=yg+2*fh,yt=yg+(FL+1)*fh+.6,yS=yg+5.3,[cx,cz]=LW(o,0,hz),n=16,arc=[];
  for(let i=0;i<=n;i++){ const a=-Ph+2*Ph*i/n; arc.push([R*sin(a),zc+R*cos(a)]); }
  const Pw=myCW([...arc,[ch,hz-.3],[-ch,hz-.3]].map(([x,z])=>{ const p=LW(o,x,z); return [p[0]-cx,p[1]-cz]; }));
  myWalls(mb,Pw,cx,cz,yb0,yt,yb0,7,white,FL-1,(o.seed+3)&255,0,fh); myCap(mb,Pw,cx,cz,yt,roof);
  { const band={c:hex(0xf7f7f3)},bot={c:hex(0xd9dbd8)},C=[cx,yS,cz]; for(let i=0;i<n;i++){ const A=LW(o,...arc[i]),B=LW(o,...arc[i+1]);
      mb.q([A[0],yS,A[1]],[B[0],yS,B[1]],[B[0],yb0,B[1]],[A[0],yb0,A[1]],band); mb.tri(C,[A[0],yS,A[1]],[B[0],yS,B[1]],bot); mb.tri(C,[B[0],yS,B[1]],[A[0],yS,A[1]],bot); } }
  { const uv=MYS.hosp,sw=big?11.4:9.8,sh=sw*112/1024,a0=-sw/2/R,m=14,r=R+.05,yb=yb0-sh-.12; for(let i=0;i<m;i++){ const p=a0+sw/R*i/m,q=a0+sw/R*(i+1)/m,A=LW(o,r*sin(p),zc+r*cos(p)),B=LW(o,r*sin(q),zc+r*cos(q));
      mb.q([A[0],yb,A[1]],[B[0],yb,B[1]],[B[0],yb+sh,B[1]],[A[0],yb+sh,A[1]],{c:[1,1,1],m:MAT.SIGN,p:80},lerp(uv[0],uv[2],i/m),uv[1],lerp(uv[0],uv[2],(i+1)/m),uv[3]); } }
  // the canopy: glass fanned out from the door on white ribs, hung from the curved front
  { const glass={c:hex(0x63b9b6),m:MAT.GLOSS,a:.55},under={c:hex(0x4c9c99)},steel={c:hex(0xe6e8e8),m:MAT.GLOSS,a:.3},Rc=big?10:8.5,r0=1.2,A0=70*D2R,na=12,nr=3,z0=hz-1,cy=r=>yg+4.2+.15*(r-r0)/(Rc-r0);
    const CP=(r,a)=>{ const p=LW(o,r*sin(a),z0+r*cos(a)); return [p[0],cy(r),p[1]]; };
    for(let i=0;i<na;i++) for(let j=0;j<nr;j++){ const a=-A0+2*A0*i/na,b=-A0+2*A0*(i+1)/na,ra=lerp(r0,Rc,j/nr),rb=lerp(r0,Rc,(j+1)/nr); myTwoSided(mb,CP(ra,a),CP(ra,b),CP(rb,b),CP(rb,a),glass,under); }
    for(let i=0;i<=na;i++){ const a=-A0+2*A0*i/na; mb.tube(CP(r0,a),CP(Rc+.12,a),.07,5,steel); if(i<na) mb.tube(CP(Rc+.12,a),CP(Rc+.12,a+2*A0/na),.09,5,steel); }
    for(const k of [-.62,0,.62]){ const a=A0*k,p=CP(Rc,a),t=clamp(atan2(Rc*sin(a),z0+Rc*cos(a)-zc),-Ph*.85,Ph*.85),q=LW(o,R*sin(t),zc+R*cos(t)); mb.tube(p,[q[0],yb0+1.6,q[1]],.05,4,steel); }
    for(const k of [-.5,.5]){ const p=CP(Rc*.6,A0*k*.5); LAMPS.push({x:p[0],z:p[2],y:p[1]-.6,r:10,c:LC.white}); } }
  // the fountain: a round pool, two bowls above it, and its water (36_water.js): a jet out of the top bowl opening into an
  // umbrella, both bowls spilling over their rims, and a ring of jets arcing in from the pool's edge. The pool and the bowls
  // are lined inside, a tiled floor and stone walls, for the clear water to show.
  { const [x,z]=myCivW(c,0,fv),y=hmAt(x,z),m=mainAt(x,z),stone={c:hex(0xe4dfd3),m:MAT.STONE},rim={c:hex(0xd8d2c4),m:MAT.STONE},tile={c:hex(0x9ccfd2),m:MAT.FLOOR,p:4},lc=[.10,.24,.42];
    const P=(r,t,yy)=>[x+cos(t)*r,yy,z+sin(t)*r],ring=(r0,r1,yy,n,o)=>{ for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; myUp(m,P(r0,a,yy),P(r1,a,yy),P(r1,b,yy),P(r0,b,yy),o); } },
      floor=(r,yy,n,o)=>{ for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; m.tri([x,yy,z],P(r,b,yy),P(r,a,yy),o,[0,0],[cos(b)*r,sin(b)*r],[cos(a)*r,sin(a)*r]); } },
      inner=(rb,yb,rt,yt,n,o)=>{ for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU; m.q(P(rb,a,yb),P(rb,b,yb),P(rt,b,yt),P(rt,a,yt),o,a*rt,0,b*rt,len2(rt-rb,yt-yb)); } };
    let gm=-9; for(let a=-Rf;a<=Rf;a+=.3) for(let b=-Rf;b<=Rf;b+=.3) if(a*a+b*b<Rf*Rf) gm=max(gm,hmAt(x+a,z+b)-y); const yf=y+max(.08,gm+.05);   // the floor clears the ground everywhere
    m.cyl(x,y-.5,z,Rf,Rf,1.15,32,stone,false); ring(Rf-.35,Rf+.05,y+.65,32,rim); inner(Rf-.35,yf,Rf-.35,y+.65,32,stone); floor(Rf-.35,yf,32,tile);
    m.cyl(x,yf,z,.58,.45,y+1.8-yf,12,stone);                                                      // the pedestal, standing on the pool's floor
    m.cyl(x,y+1.75,z,.45,1.9,.42,20,stone,false); ring(1.8,1.9,y+2.17,20,rim); inner(.5,y+1.93,1.8,y+2.17,20,stone); floor(.5,y+1.93,10,stone);
    m.cyl(x,y+1.93,z,.28,.22,.87,10,stone); m.cyl(x,y+2.75,z,.22,.8,.26,14,stone,false); ring(.72,.8,y+3.01,14,rim); inner(.18,y+2.88,.72,y+3.01,14,stone); floor(.18,y+2.88,8,stone);
    m.cyl(x,y+2.88,z,.055,.045,.13,8,{c:hex(0x8a7b5c),m:MAT.GLOSS,a:.5});                       // the brass nozzle
    const pool=addPond(null,y+.52,'pool',{circle:[x,z,Rf-.33,32],far:150}),mid=addPond(null,y+2.1,'pool',{circle:[x,z,1.81,20],far:150}),top=addPond(null,y+2.97,'pool',{circle:[x,z,.73,14],far:150});
    const H=1.1,vy=sqrt(2*WG*H); addJet([x,y+3,z],[0,vy,0],vy/WG*.97,{r0:.03,r1:.045,brk:.82,pond:top,splash:.6,R:.12,spray:0,lc});
    addSheet([x,y+3+H,z],.04,1.3,.15,fallT(.15,y+3+H-(y+2.97)),{pond:top,n:6,brk:.5,splash:.45,R:.1,spray:.3,lc});        // the umbrella
    addSheet([x,y+3.01,z],.8,.32,0,fallT(0,.91),{pond:mid,n:6,brk:.68,splash:.4,R:.12,spray:.25,lc});                  // over the top bowl's rim
    addSheet([x,y+2.17,z],1.9,.4,0,fallT(0,1.65),{pond:pool,n:9,brk:.62,splash:.6,R:.16,spray:.5,lc});                 // and the lower one's
    { const rn=Rf-.55,D=rn-2.3,hA=.55+.35*D,v=sqrt(2*WG*hA),T=2*v/WG,vh=D/T; for(let i=0;i<8;i++){ const a=i/8*TAU; addJet([x+cos(a)*rn,y+.53,z+sin(a)*rn],[-cos(a)*vh,v,-sin(a)*vh],T,{r0:.022,r1:.03,brk:.86,pond:pool,splash:.75,R:.14,spray:.55,lc}); } }
    LAMPS.push({x,z,y:y+1.2,r:8,c:[.6,.85,1]});
    for(const yw of [0,PI/4]) addCol(x,z,Rf*.93,Rf*.93,yw,y-1,y+.8,'b'); K.circ.push([0,fv,Rf+.4]); c.ch.circ.push([x,z,Rf]); MY.civ[c.key+'F']={x,z,y}; }
  // the drive, with kerbs, in at one gate, round under the canopy and out at the other
  const top=vf-5.6,Rd=myRun([[-lg,vF(-lg)-.6],[-lg,top-6.6],[-lg+1.7,top-2.6],[-lg*.46,top-.4],[0,top],[lg*.46,top-.4],[lg-1.7,top-2.6],[lg,top-6.6],[lg,vF(lg)-.6]],5),Rw=Rd.map(p=>myCivW(c,p[0],p[1]));
  myCivStrip(c,Rd,6.5,{c:hex(0x555555),m:MAT.JUNC},.08); for(const sd of [-1,1]) myCivStrip(c,myOff(Rd,sd*3.4),.32,{c:hex(0xd9d4c8),m:MAT.PAVE},.14);
  K.run.push([Rd,3.6]); c.ch.runs.push([Rw,6.5]); for(const u of [-lg,lg]) myCivGate(c,u,vF(u)+.35,3.7);
  { let acc=0,next=5; for(let i=1;i<Rd.length;i++){ const a=Rd[i-1],b=Rd[i],L=len2(b[0]-a[0],b[1]-a[1]); acc+=L; if(acc<next) continue; next+=12; if(b[1]>top-6) continue; const nu=-(b[1]-a[1])/L,nv=(b[0]-a[0])/L; myCivLamp(c,b[0]+nu*4.3,b[1]+nv*4.3); } }
  // paving under the canopy, a walk in from the middle gate and round the fountain
  const pave={c:hex(0xc4bdb0),m:MAT.PAVE}; myCivRect(c,-hx+1,top+3.3,hx-1,vf,pave,.07); myCivRing(c,0,fv,Rf+.25,Rf+2.1,pave); myCivRect(c,-1.2,vF(0)-.5,1.2,fv-Rf-.3,pave); myCivRect(c,-1.2,fv+Rf+.3,1.2,top-3.2,pave);
  K.rect.push([-hx+1,top+3,hx-1,vf+.5],[-1.3,vF(0)-1,1.3,top]); K.circ.push([0,fv,Rf+2.2]); c.ch.fill.push(myCivPoly(c,-hx+1,top+3.3,hx-1,vf),myCivPoly(c,-1.2,vF(0),1.2,top)); myCivGate(c,0,vF(0)+.35,1.6);
  // flags on one lawn, the sign with the H on the other
  [[MYS.flagCB,9.6],[MYS.flagH,9.6]].forEach(([uv,H],k)=>myFlag(c,-(lg+6.7+k*3.6),fv+1.4,H,uv,-1));
  { const g=myCivObb(c,lg+6.4,vF(lg+6.4)+3.4,1.2,.3),y=hmAt(g.x,g.z),m=mainAt(g.x,g.z); lbox(m,g,0,y-.3,0,1.2,3.3,.3,{c:hex(0x1d4fa3)}); lbox(m,g,0,y-.3,0,1.35,.5,.4,{c:hex(0xd8d2c4),m:MAT.STONE});
    myBoard(m,g,0,.31,y+.45,2,2.5,MYS.hsign,80,1); myBoard(m,g,0,-.31,y+.45,2,2.5,MYS.hsign,80,-1); addCol(g.x,g.z,1.2,.3,g.yaw,y-1,y+3,'b'); K.obb.push(g); }
  // the car park behind: an aisle in from the side street whose road is nearest the block's own level, bays along the back
  { const a0=vb+2.2,a1=a0+6.2,b1=a1+4.9,va=(a0+a1)/2,[sa,sb]=myCivSpan(c,va),gs=c.gs,ug=gs<0?sa:sb,
      far=gs<0?min(myCivSpan(c,a0)[1],myCivSpan(c,b1)[1])-1.6:max(myCivSpan(c,a0)[0],myCivSpan(c,b1)[0])+1.6,asph={c:hex(0x555555),m:MAT.JUNC};
    const uA=min(ug+gs,far),uB=max(ug+gs,far),u0=gs<0?ug+7.5:far,u1=gs<0?far:ug-7.5;
    myCivRect(c,uA,a0,uB,a1,asph,.07); myCivRect(c,u0,a1,u1,b1,asph,.07); myCivGate(c,ug-gs*.35,va,3.7);
    K.rect.push([uA,a0-.6,uB,b1+.6]); c.ch.fill.push(myCivPoly(c,uA,a0,uB,a1),myCivPoly(c,u0,a1,u1,b1));
    const nB=floor((u1-u0)/2.7),off=(u1-u0-nB*2.7)/2; for(let k=0;k<nB;k++){ const u=u0+off+2.7*(k+.5); if(myCivDepth(c,u-1.35)[1]-.7<b1||myCivDepth(c,u+1.35)[1]-.7<b1) continue; myCivBay(c,u,a1+2.45,0,1); }
    for(let k=0;k<=nB;k++){ const u=u0+off+2.7*k; myCivLine(c,[u,a1+.1],[u,b1-.1]); } myCivLine(c,[u0+off,a1+.08],[u1-off,a1+.08]);
    myCivLamp(c,gs<0?far+.9:far-.9,va); for(const k of [-.5,.5]){ const p=LW(o,k*hx,-hz-.2); LAMPS.push({x:p[0],z:p[1],y:yg+5,r:15,c:LC.white}); }
    myCivGreen(c,b1+2,max(...c.PL.map(p=>p[1])),big?5:9,['plane','pine2','plane','palm'],2.4); }                          // a garden behind it
  // palms along the front fence, a hedge between the gates, trees and bushes on the lawns
  for(let u=myCivSpan(c,3)[0]+3;u<myCivSpan(c,3)[1]-3;u+=6.6){ const v=vF(u)+2.9; if(myCivFree(c,u,v,1.4)) myCivPlant(c,u,v,'palm',lerp(.9,1.15,myR())); }
  { const [lo,hi]=myCivSpan(c,2.5); myCivFrontHedge(c,lo+2.2,-lg-4.6); myCivFrontHedge(c,-lg+4.6,-2.4); myCivFrontHedge(c,2.4,lg-4.6); myCivFrontHedge(c,lg+4.6,hi-2.2); }
  myCivGreen(c,8,vb+1,big?14:10,['plane','plane','pine2','palm']); myCivGreen(c,1.5,vb,14,['bush'],.5);
  myCivFence(c,{wall:hex(0xe9e6de),cap:hex(0xf4f2ec),rail:hex(0x2f4a3f),h:1.6});
  myCivPOI(c,o,3.2,0);
}

// ---------------------------------------------------------------- sign art (mySigns calls this with its own helpers)
function myCivSigns(g,cell,txt,box,frame,LAT){ const BLUE='#1d4fa3';
  const star=(x,y,ro,ri,k,col)=>{ g.fillStyle=col; g.beginPath(); for(let i=0;i<k*2;i++){ const a=-PI/2+i*PI/k,r=i%2?ri:ro; i?g.lineTo(x+cos(a)*r,y+sin(a)*r):g.moveTo(x+cos(a)*r,y+sin(a)*r); } g.closePath(); g.fill(); };
  cell('police',0,1480,1024,128,(w,h)=>{ box(0,0,w,h,'#22345a'); frame(4,4,w-8,h-8,'#7fa6e0',3); txt('POLICE DEPARTMENT',`800 74px ${LAT}`,'#ffffff',w/2,66,940); });
  cell('policeV',1536,1168,128,512,(w,h)=>{ box(0,0,w,h,'#161d2e'); [...'POLICE'].forEach((ch,i)=>txt(ch,`800 76px ${LAT}`,'#f4f7ff',w/2,52+i*82,110)); });
  cell('hosp',0,1608,1024,112,(w,h)=>{ box(0,0,w,h,'#f6f6f2'); txt('ST. ELMO HOSPITAL',`800 88px ${LAT}`,BLUE,w/2,60,990); });
  cell('hsign',1664,1168,256,320,(w,h)=>{ box(0,0,w,h,BLUE); frame(5,5,w-10,h-10,'#ffffff',3); g.fillStyle='#ffffff'; g.beginPath(); g.roundRect(68,22,120,120,16); g.fill(); txt('H',`900 104px ${LAT}`,BLUE,w/2,86);
    txt('ST. ELMO',`800 40px ${LAT}`,'#ffffff',w/2,180,220); txt('HOSPITAL',`800 40px ${LAT}`,'#ffffff',w/2,222,220); box(14,256,w-28,48,'#f2c230'); txt('EMERGENCY 24 HOURS',`700 26px ${LAT}`,'#13306b',w/2,281,214); });
  // the city's own flag (made up): a volcano over a white wave on teal
  cell('flagCB',1280,1536,256,128,(w,h)=>{ box(0,0,w,h,'#1f6f73'); g.fillStyle='#e8893a'; g.beginPath(); g.moveTo(60,104); g.lineTo(112,40); g.lineTo(144,40); g.lineTo(196,104); g.fill();
    g.fillStyle='#c8352b'; g.beginPath(); g.moveTo(112,40); g.lineTo(144,40); g.lineTo(137,53); g.lineTo(128,46); g.lineTo(119,54); g.fill(); box(0,104,w,24,'#f4efe4'); g.strokeStyle='#1f6f73'; g.lineWidth=5; g.beginPath(); for(let x=0;x<=w;x+=4) x?g.lineTo(x,116+4*sin(x/14)):g.moveTo(x,116); g.stroke(); });
  // the police flag (made up): navy, a gold star in a ring, POLICE under it
  cell('flagPol',1024,1664,256,128,(w,h)=>{ box(0,0,w,h,'#14213d'); box(0,0,w,10,'#4f86d9'); box(0,h-10,w,10,'#4f86d9'); g.strokeStyle='#f2c230'; g.lineWidth=4; g.beginPath(); g.arc(w/2,50,28,0,TAU); g.stroke(); star(w/2,52,20,8,5,'#f2c230'); txt('POLICE',`800 26px ${LAT}`,'#ffffff',w/2,100,200); });
  cell('flagH',1280,1664,256,128,(w,h)=>{ box(0,0,w,h,'#ffffff'); g.fillStyle=BLUE; g.beginPath(); g.arc(w/2,52,36,0,TAU); g.fill(); txt('H',`900 56px ${LAT}`,'#ffffff',w/2,54); txt('ST. ELMO',`800 24px ${LAT}`,BLUE,w/2,108,200); });
}
