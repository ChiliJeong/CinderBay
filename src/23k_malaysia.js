// ============================================================ Malaysian landmarks, a prototype: twin towers joined by a sky
// bridge on one shared mall, with a park and a lake behind them, a lantern market street
// under a green canopy, and a corner mamak with its tables out on the pavement; and round the towers a less boxy downtown, with
// a curved road, diagonal streets and towers that are not all boxes. Built right after the other landmarks and before the specials and the shops take their lots,
// so all of those keep clear of these.

const MY={};                                                                         // what went where (for the camera and checks)
const myR=(()=>{ let s=90210; return ()=>(s=s*16807%2147483647)/2147483647; })();  // its own dice: the city's own rolls are untouched
const myPick=a=>a[floor(myR()*a.length)];

// ---------------------------------------------------------------- sign art, in the lower half of the sign atlas
const MYS={};                                                                        // name -> [u0,v0,u1,v1]
function mySigns(g){
  const CJK='"Noto Sans CJK SC","Noto Sans SC","Source Han Sans SC","Microsoft YaHei","PingFang SC","Hiragino Sans GB","WenQuanYi Zen Hei","Heiti SC",sans-serif';
  const LAT='"Barlow Condensed","Arial Narrow",sans-serif',BIG='"Big Shoulders Stencil","Big Shoulders Stencil Display",Impact,sans-serif';
  const cell=(k,x,y,w,h,f)=>{ g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.translate(x,y); g.textAlign='center'; g.textBaseline='middle'; f(w,h); g.restore(); const e=2/2048,q=2/ATH; MYS[k]=[x/2048+e,(y+h)/ATH-q,(x+w)/2048-e,y/ATH+q]; };
  const txt=(t,font,col,x,y,maxW)=>{ g.font=font; g.fillStyle=col; const m=g.measureText(t).width,k=maxW?min(1,maxW/m):1; g.save(); g.translate(x,y); g.scale(k,1); g.fillText(t,0,0); g.restore(); };
  const box=(x,y,w,h,col)=>{ g.fillStyle=col; g.fillRect(x,y,w,h); },frame=(x,y,w,h,col,lw)=>{ g.strokeStyle=col; g.lineWidth=lw; g.strokeRect(x,y,w,h); };
  const lantern=(x,y,r)=>{ box(x-r*.45,y-r*1.12,r*.9,r*.24,'#e8b443'); box(x-r*.45,y+r*.88,r*.9,r*.24,'#e8b443'); g.fillStyle='#e0321c'; g.beginPath(); g.ellipse(x,y,r,r*.95,0,0,TAU); g.fill(); g.strokeStyle='rgba(110,8,0,.55)'; g.lineWidth=2; for(const k of [.35,.75]){ g.beginPath(); g.ellipse(x,y,r*k,r*.95,0,0,TAU); g.stroke(); } box(x-1.5,y+r*1.12,3,r*.75,'#e8b443'); };
  cell('gate',0,1024,1024,200,(w,h)=>{ box(0,0,w,h,'#8e140f'); frame(7,7,w-14,h-14,'#e8b443',6); frame(18,18,w-36,h-36,'#e8b443',2); lantern(100,96,44); lantern(w-100,96,44);
    txt('灯笼街',`900 108px ${CJK}`,'#f6c95c',w/2,84,560); txt('LANTERN STREET',`700 42px ${LAT}`,'#f6c95c',w/2,160,600); });
  cell('mamak',0,1224,1024,120,(w,h)=>{ box(0,0,w,h,'#f7c51e'); box(0,84,w,36,'#0f7a3c'); box(0,80,w,4,'#c3161c'); frame(3,3,w-6,h-6,'#c3161c',4);
    txt(MY_MAMAK.toUpperCase(),`900 68px ${BIG}`,'#c3161c',w/2,44,960); txt('ROTI CANAI  •  NASI LEMAK  •  TEH TARIK  •  OPEN 24 HOURS',`700 26px ${LAT}`,'#ffffff',w/2,103,980); });
  cell('menu',1024,1024,512,256,(w,h)=>{ box(0,0,w,h,'#1d3b2a'); frame(6,6,w-12,h-12,'#c9a45a',4); txt('MENU',`900 40px ${BIG}`,'#f6e7c1',w/2,34);
    MY_MENU.forEach((m,i)=>{ const x=i<4?24:268,y=84+(i%4)*42; g.textAlign='left'; txt(m.n.toUpperCase(),`600 28px ${LAT}`,'#f2ead8',x,y,180); g.textAlign='right'; txt(fmtMoney(m.p),`600 28px ${LAT}`,'#ffd98e',x+222,y); g.textAlign='center'; }); });   // the same dishes and prices as the waiter's menu (23m_mamak.js)
  cell('tv',1536,1024,256,144,(w,h)=>{ for(let i=0;i<8;i++) box(i*32,0,32,h,i%2?'#2f8f3a':'#38a043'); g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=2; g.strokeRect(10,10,w-20,h-20); g.beginPath(); g.moveTo(w/2,10); g.lineTo(w/2,h-10); g.stroke(); g.beginPath(); g.arc(w/2,h/2,20,0,TAU); g.stroke();
    for(let i=0;i<14;i++){ g.fillStyle=i%2?'#d8241c':'#f2f2f2'; g.beginPath(); g.arc(24+(i*67)%208,22+(i*41)%100,4,0,TAU); g.fill(); } box(8,8,74,20,'rgba(10,20,40,.85)'); txt('2 - 1',`700 16px ${LAT}`,'#fff',45,19); });
  ['茶室','金铺','药材','布庄','酒家','饼家','福','当铺'].forEach((t,i)=>cell('ban'+i,1024+i*64,1280,64,256,(w,h)=>{ box(0,0,w,h,'#b3171a'); frame(4,4,w-8,h-8,'#e8b443',3); const c=[...t]; c.forEach((ch,k)=>txt(ch,`900 ${c.length===1?54:46}px ${CJK}`,'#f6c95c',w/2,h/2+(k-(c.length-1)/2)*60,56)); }));
  cell('kembar',0,1384,512,96,(w,h)=>{ box(0,0,w,h,'#d9dde1'); frame(5,5,w-10,h-10,'#7d858c',3); txt('TWIN TOWERS',`800 52px ${LAT}`,'#2a3038',w/2,50,470); });
  // Greb's cabs (91_phone.js). The door decal is a mask, white where the lettering goes: the car's shader lays it over the paint.
  const rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
  cell('grebSide',...GREB.cell.side,(w,h)=>{ box(0,0,w,h,'#000'); g.fillStyle='#fff'; rr(10,14,132,132,30); g.fill(); fernLeaf(g,76,80,112,'#000'); txt('GREB',`800 158px ${LAT}`,'#fff',312,86,300); });
  cell('grebRoof',...GREB.cell.roof,(w,h)=>{ box(0,0,w,h,GREB.css); frame(2,2,w-4,h-4,'rgba(255,255,255,.55)',2); fernLeaf(g,34,32,54,'#fff'); txt('GREB',`800 56px ${LAT}`,'#fff',150,34,168); });
  myCivSigns(g,cell,txt,box,frame,LAT);                                          // the police station's and the hospitals' (23l_civic.js)
  mallSigns(g,cell,txt,box,frame,LAT);                                           // the twin towers' mall (79m_mall.js)
  herSigns(g,cell,txt,box,frame,LAT);                                            // the names in 23n_heritage.js
  pulSigns(g,cell,txt,box,frame,LAT);                                            // Hornbill Island (23r_island.js)
}

// ---------------------------------------------------------------- helpers
const MYF=3.7;                                                                       // a floor in the towers
// the shopping hall in the twin towers' mall (myKLCC, 79m_mall.js), in the slab's frame: x along the front, z out of the doors, the front
// wall at fz. MALL_SLAB: the colliders round the hall's box, [x0,x1,z0,z1], stepping in with the slab's rounded outline
const MALL_BOX={hx:24,z0:1.8,z1:35.8,fz:36};
const MALL_SLAB=[[-58,58,-22,1.8],[-46,46,-33,-22],[-30,30,-38.5,-33],[-20,20,-40,-38.5],[58,61.5,-12,12],[-61.5,-58,-12,12],
  [24,40,1.8,33.5],[24,32,33.5,34.9],[40,50,1.8,30],[40,45,30,32.1],[50,58,1.8,23],[50,54,23,27.4],
  [-40,-24,1.8,33.5],[-32,-24,33.5,34.9],[-50,-40,1.8,30],[-45,-40,30,32.1],[-58,-50,1.8,23],[-54,-50,23,27.4]];
const myBig=(x,z)=>{ chunk(x,z).big=1; };                                            // drawn from anywhere in the bay, like a landmark should be
// outlines are lists of [dx,dz] around a centre, walked clockwise seen from above, so the walls face out
function myStar(R,rot){ const P=[],S=[[0,1],[14.5,.821],[18.5,.85],[22.5,.86],[26.5,.85],[30.5,.821]]; for(let k=0;k<8;k++) for(const [d,f] of S){ const a=rot+k*PI/4+d*D2R; P.push([cos(a)*R*f,sin(a)*R*f]); } return P.reverse(); }
function myCircle(R,n,rot=0){ const P=[]; for(let i=0;i<n;i++){ const a=rot-i/n*TAU; P.push([cos(a)*R,sin(a)*R]); } return P; }
function myWalls(mb,P,x,z,y0,y1,yb,st,col,fl,seed,shop=0,fh=MYF){ const bw=BWT[st]; let u=0; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length],L=len2(b[0]-a[0],b[1]-a[1]); mb.q([x+a[0],y0,z+a[1]],[x+b[0],y0,z+b[1]],[x+b[0],y1,z+b[1]],[x+a[0],y1,z+a[1]],{c:col,m:MAT.FACADE,s:seed,p:st,q:min(63,fl)<<2|shop},u,(y0-yb)/fh,u+L/bw,(y1-yb)/fh); u+=L/bw; } }
function myCap(mb,P,x,z,y,col){ const c={c:col}; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length]; mb.tri([x,y,z],[x+a[0],y,z+a[1]],[x+b[0],y,z+b[1]],c); } }
function myBoardW(mb,cx,y,cz,fx,fz,w,h,uv,glow=70){ const rx=fz,rz=-fx,a=[cx-rx*w/2,y,cz-rz*w/2],b=[cx+rx*w/2,y,cz+rz*w/2]; mb.q(a,b,[b[0],y+h,b[2]],[a[0],y+h,a[2]],{c:[1,1,1],m:MAT.SIGN,p:glow},...uv); }
// a painted board on box o at local (lx,lz): faces local +z (f=1) or -z (f=-1)
function myBoard(mb,o,lx,lz,y,w,h,uv,glow=70,f=1){ const p=LW(o,lx,lz); myBoardW(mb,p[0],y,p[1],f*o.s,f*o.c,w,h,uv,glow); }
function myTwoSided(mb,a,b,c,d,top,bot){ const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0; if(up){ mb.q(a,b,c,d,top); mb.q(d,c,b,a,bot); } else { mb.q(d,c,b,a,top); mb.q(a,b,c,d,bot); } }
// how far a point is from the nearest road's pavement edge
function myClear(x,z){ let m=1e9; EG.each(x-140,z-140,x+140,z+140,e=>{ const s=clamp((x-e.a.x)*e.dx+(z-e.a.z)*e.dz,0,e.len),d=len2(e.a.x+e.dx*s-x,e.a.z+e.dz*s-z)-(e.hw+e.sw); if(d<m) m=d; }); return m; }
function myFoot(x,z,r,h,round=true){ const o=mkObb(x,z,r,r,0); o.h=h; o.round=round; claim(o); BLD.push(o); return o; }

function buildMalaysia(){ if(!INST.palm) myPalmType(); myKLCC(); myConvention(); myCrescent(); myLanternStreet(); myMamak(); myPark(); myCityTowers(); }

// ================================================================ KLCC: the twin towers' block
// Both towers stand on one shared mall, one a little ahead of the other, with a park and a lake behind them and no street
// between them; a curved road runs down the block's east side, and diagonal streets cut across the grid nearby.
// The block's own frame: lx along the avenue (towards 260 degrees), lz out towards the coast, from the middle of the block.
const MYK={deg:250,r:515};
let MYKF=null;
function myKF(){ if(!MYKF){ const a=MYK.deg*D2R; MYKF={x:cos(a)*MYK.r,z:sin(a)*MYK.r,ux:-sin(a),uz:cos(a),rx:cos(a),rz:sin(a),yaw:atan2(cos(a),sin(a))}; } return MYKF; }
const KW=(lx,lz)=>{ const F=myKF(); return [F.x+lx*F.ux+lz*F.rx,F.z+lx*F.uz+lz*F.rz]; };

// ---------------------------------------------------------------- outline helpers
// smooth curves through control points: closed (myLoop) or open with its ends held (myRun), k points a span
const myCR=(a,b,c,d,t)=>{ const t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3); return [f(0),f(1)]; };
function myLoop(C,k){ const P=[],n=C.length; for(let i=0;i<n;i++) for(let j=0;j<k;j++) P.push(myCR(C[(i+n-1)%n],C[i],C[(i+1)%n],C[(i+2)%n],j/k)); return P; }
function myRun(C,k){ const P=[],n=C.length; for(let i=0;i<n-1;i++) for(let j=0;j<k;j++) P.push(myCR(C[max(0,i-1)],C[i],C[i+1],C[min(n-1,i+2)],j/k)); P.push(C[n-1].slice()); return P; }
const myArea=P=>{ let s=0; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length]; s+=a[0]*b[1]-b[0]*a[1]; } return s/2; };
const myCW=P=>myArea(P)>0?P.slice().reverse():P;                                 // the way round that myWalls faces outwards
// signed distance to a closed outline (below zero inside), and plain distance to an open run of points
function myPolyD(P,x,z){ let m=1e9,c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[j],b=P[i],ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1),0,1),d=len2(a[0]+ex*t-x,a[1]+ez*t-z); if(d<m) m=d; if((a[1]>z)!==(b[1]>z)&&x<ex*(z-a[1])/ez+a[0]) c=!c; } return c?-m:m; }
function myRunD(P,x,z){ let m=1e9; for(let i=1;i<P.length;i++){ const a=P[i-1],b=P[i],ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1),0,1),d=len2(a[0]+ex*t-x,a[1]+ez*t-z); if(d<m) m=d; } return m; }
// unit normals pointing out of a closed outline that goes round as myCW leaves it
function myNormals(P){ const n=P.length; return P.map((p,i)=>{ const a=P[(i+n-1)%n],b=P[(i+1)%n],ex=b[0]-a[0],ez=b[1]-a[1],L=len2(ex,ez)||1; return [-ez/L,ex/L]; }); }
// cut a simple outline into triangles (ear clipping), each wound to face up
function myEars(P){ const idx=P.map((_,i)=>i),T=[],sg=myArea(P)>0?1:-1,cr=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*sg;
  for(let guard=0;idx.length>3&&guard<4000;guard++){ let cut=false;
    for(let i=0;i<idx.length&&!cut;i++){ const ia=idx[(i+idx.length-1)%idx.length],ib=idx[i],ic=idx[(i+1)%idx.length],a=P[ia],b=P[ib],c=P[ic]; if(cr(a,b,c)<=1e-9) continue;
      if(idx.some(j=>j!==ia&&j!==ib&&j!==ic&&cr(a,b,P[j])>=0&&cr(b,c,P[j])>=0&&cr(c,a,P[j])>=0)) continue; T.push([ia,ib,ic]); idx.splice(i,1); cut=true; }
    if(!cut) break; }
  if(idx.length===3) T.push(idx.slice()); return T.map(t=>myArea(t.map(i=>P[i]))>0?[t[0],t[2],t[1]]:t); }
// a level outline facing up, each triangle in the chunk it sits in
function myFlat(P,y,o){ for(const [a,b,c] of myEars(P)){ const A=P[a],B=P[b],D=P[c]; mainAt((A[0]+B[0]+D[0])/3,(A[1]+B[1]+D[1])/3).tri([A[0],y,A[1]],[B[0],y,B[1]],[D[0],y,D[1]],o); } }
// a quad facing up, whichever way round its corners come
function myUp(mb,a,b,c,d,o,u0=0,v0=0,u1=1,v1=1){ if((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0) mb.q(a,b,c,d,o,u0,v0,u1,v1); else mb.q(b,a,d,c,o,u0,v0,u1,v1); }
// a strip w wide along a run of points, laid on the ground
function myStrip(R,w,o,lift=.1){ const n=R.length,N=R.map((p,i)=>{ const a=R[max(0,i-1)],b=R[min(n-1,i+1)],ex=b[0]-a[0],ez=b[1]-a[1],L=len2(ex,ez)||1; return [-ez/L*w/2,ex/L*w/2]; }); let v=0;
  const at=(p,s,k)=>{ const x=p[0]+s[0]*k,z=p[1]+s[1]*k; return [x,hmAt(x,z)+lift,z]; };
  for(let i=1;i<n;i++){ const a=R[i-1],b=R[i],L=len2(b[0]-a[0],b[1]-a[1]); myUp(mainAt(a[0],a[1]),at(a,N[i-1],1),at(a,N[i-1],-1),at(b,N[i],-1),at(b,N[i],1),o,0,v,w,v+L); v+=L; } }
// a pyramid on four base corners, each face turned outwards
function myPyr(mb,B,A,o){ const cx=(B[0][0]+B[1][0]+B[2][0]+B[3][0])/4,cz=(B[0][2]+B[1][2]+B[2][2]+B[3][2])/4; for(let i=0;i<4;i++){ const p=B[i],q=B[(i+1)%4],ex=q[0]-p[0],ez=q[2]-p[2],mx=(p[0]+q[0])/2-cx,mz=(p[2]+q[2])/2-cz; if(-ez*mx+ex*mz>0) mb.tri(p,q,A,o); else mb.tri(q,p,A,o); } }

// ---------------------------------------------------------------- the streets round the block
// out of the grid: ring 3 from 240 to 265 degrees, and the 250 and 260 degree streets between rings 2 and 4
const MYG={ring:{3:[47,48,49,50,51]},rad:{2:[24,25],3:[24,25]}};
function myNoRing(i,h){ const L=MYG.ring[i]; return !!(L&&L.includes(h)); }
function myNoRad(i,j){ const L=MYG.rad[i]; return !!(L&&L.includes(j)); }
// the block is kept for the towers and their park: no shop lots, and no trees or rocks scattered at random in it
MY.zone={poly:null,x0:0,z0:0,x1:0,z1:0}; RESV.push(MY.zone);
function myInPoly(x,z,q){ const P=q.poly; if(!P||x<q.x0||x>q.x1||z<q.z0||z>q.z1) return false; let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i],b=P[j]; if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; }
function myGraph(N){
  // the curved road down the block's west side (seen from the park, on the right, as on the map of the real one): from the
  // avenue at 240 degrees out through ring 3 at 235 and back in to the coast road at 240, in pieces long enough for a shop
  // lot each
  const A=N(2,48),C=N(3,47),B=N(4,48),curve=[];
  const half=(P,Q,f,iP,iQ)=>{ const dP=degOf(P.x,P.z),dQ=degOf(Q.x,Q.z),rP=len2(P.x,P.z),rQ=len2(Q.x,Q.z),n=4; let prev=P;
    for(let i=1;i<=n;i++){ let nd=Q; if(i<n){ const s=i/n,d=f(dP,dQ,s),[x,z]=pol(d,lerp(rP,rQ,s)); nd=mkNode(x,z,elev(d,lerp(RINGS[iP],RINGS[iQ],s))); curve.push(nd); } mkEdge(prev,nd,1,{deg:f(dP,dQ,(i-.5)/n),my:'curve'}); prev=nd; } };
  half(A,C,(a,b,s)=>a+(b-a)*sin(s*PI/2),2,3); curve.push(C); half(C,B,(a,b,s)=>b+(a-b)*cos(s*PI/2),3,4);
  // a diagonal street from the waterfront out to the 270 degree avenue, crossing ring 1 on its way (the hospital's block, east
  // of the park, is left whole)
  mkEdge(N(0,50),N(1,52),1,{deg:255,my:'diag'}); mkEdge(N(1,52),N(2,54),1,{deg:265,my:'diag'});
  const P=[]; for(let h=48;h<=52;h++) P.push(N(2,h)); P.push(N(3,52)); for(let h=52;h>=48;h--) P.push(N(4,h)); P.push(...curve.slice().reverse());
  myZone(MY.zone,P.map(n=>[n.x,n.z])); myReserve(); myCivGraph(N);              // the police station's and the hospitals' blocks (23l_civic.js)
}
function myZone(q,P){ q.poly=P; q.x0=q.z0=1e9; q.x1=q.z1=-1e9; for(const [x,z] of P){ q.x0=min(q.x0,x); q.x1=max(q.x1,x); q.z0=min(q.z0,z); q.z1=max(q.z1,z); } return q; }
// room kept for the two landmark towers by the park (myCityTowers), so that no shop lot takes it
const MY_RT=[{deg:233.3,r:478,h:17},{deg:244.5,r:400,h:16}];
MY.rt=MY_RT.map(()=>{ const q={poly:null,x0:0,z0:0,x1:0,z1:0}; RESV.push(q); return q; });
function myReserve(){ MY_RT.forEach((t,k)=>{ const [x,z]=pol(t.deg,t.r),a=t.deg*D2R,ux=-sin(a),uz=cos(a),rx=cos(a),rz=sin(a);
  myZone(MY.rt[k],[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(ux*u+rx*v)*t.h,z+(uz*u+rz*v)*t.h])); }); }

// ---------------------------------------------------------------- the plan of the block, worked out before the ground is
// shaped and coloured so that both can follow it
function myPlan(){ if(MY.plan) return MY.plan; const W=p=>KW(p[0],p[1]);
  // the shared mall: a rounded slab under both towers, its back bowed out towards the lake
  const pod=[]; for(let i=0;i<72;i++){ const a=i/72*TAU,c=cos(a),s=sin(a); let lx=62*sign(c)*pow(abs(c),.57),lz=36*sign(s)*pow(abs(s),.57); if(s>0) lz+=5*max(0,1-(lx/60)**2)*s; pod.push(W([lx,lz-19])); }
  // the towers, 59 m apart: the front one to the west, the other further back to the east, corner to corner on the slab
  const tw=[W([-24.75,-36]),W([24.75,-3.9])];
  // the lake behind the mall, with an arm bending away west
  const lake=myLoop([[44,32],[25,29],[5,31],[-15,29],[-34,32],[-50,37],[-66,43],[-76,50],[-72,58],[-60,57],[-46,51],[-30,48],[-14,51],[4,53],[22,51],[38,48],[48,41]],6).map(W);
  // the walks: round the lake, and in from the streets on every side
  const walks=[[[54,22],[56,34],[54,47],[40,57],[20,60],[0,62],[-20,60],[-36,58],[-50,61],[-62,64],[-80,62],[-88,53],[-85,41],[-73,34],[-62,27],[-58,21]],
    [[93,62],[80,62],[68,61],[54,59],[40,57]],[[-10,74],[-8,67],[-4,62]],[[-121,20],[-110,26],[-97,33],[-85,41]],[[-58,21],[-70,10],[-90,6],[-110,5],[-121,4]]].map(R=>myRun(R,5).map(W));
  // the convention centre west of the mall, and the crescent hotel by the park
  const conv=mkObb(...W([-84,-18]),16,18,myKF().yaw);
  const cres={c:[28,34],r0:36,r1:50,a0:-25*D2R,a1:25*D2R},arc=(r,a,b)=>Array.from({length:13},(_,i)=>{ const t=lerp(a,b,i/12); return W([cres.c[0]+cos(t)*r,cres.c[1]+sin(t)*r]); });
  cres.out=arc(cres.r1,cres.a0,cres.a1); cres.in=arc(cres.r0,cres.a0,cres.a1); cres.P=myCW([...cres.out,...cres.in.slice().reverse()]);
  return MY.plan={pod:myCW(pod),tw,lake:myCW(lake),walks,conv,cres};
}

// ---------------------------------------------------------------- the ground: dig the lake and level its shore
function myTerrain(){ const K=myPlan(),L=K.lake; let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9; for(const [x,z] of L){ x0=min(x0,x); z0=min(z0,z); x1=max(x1,x); z1=max(z1,z); }
  const I0=max(0,floor((x0-14+HALF)/HC)),I1=min(HN-1,ceil((x1+14+HALF)/HC)),J0=max(0,floor((z0-14-ZMIN)/HC)),J1=min(HNZ-1,ceil((z1+14-ZMIN)/HC)),D=[];
  let lo=1e9; for(let j=J0;j<=J1;j++) for(let i=I0;i<=I1;i++){ const d=myPolyD(L,i*HC-HALF,j*HC+ZMIN); D.push(d); if(d>-1&&d<4) lo=min(lo,HM[j*HN+i]); }
  const yw=MY.yw=lo-.3; let k=0;                                                   // the water sits a little below the lowest shore
  for(let j=J0;j<=J1;j++) for(let i=I0;i<=I1;i++){ const d=D[k++],q=j*HN+i; if(d<-2.5) HM[q]=yw-1.6; else if(d<0) HM[q]=yw-.8; else if(d<11) HM[q]=lerp(yw+.3,HM[q],smooth(1.2,11,d)); }
  myCivTerrain();                                                                 // the police station's and the hospitals' blocks (23l_civic.js)
}
// lawn in the block and paving round the mall (21_streets.js colours the ground with this)
function myGround(x,z,n2){ const cv=myCivGround(x,z,n2); if(cv) return cv; const q=MY.zone,K=MY.plan; if(!K||!myInPoly(x,z,q)) return null; if(myPolyD(K.lake,x,z)<.4) return mixc(hex(0x3b4236),hex(0x4d5444),n2); const d=myPolyD(K.pod,x,z),grass=mixc(hex(0x4f7d35),hex(0x6d9443),n2),pave=mixc(hex(0xa9a497),hex(0xbab4a6),n2); return d<8?pave:d<12?mixc(pave,grass,smooth(8,12,d)):grass; }
// on the chart: the park, the lake, the walks and the mall (90_ui.js draws this under the buildings and streets)
function myChart(g){ myCivChart(g); const K=MY.plan,q=MY.zone; if(!K||!q.poly) return; const path=(P,close=true)=>{ g.beginPath(); P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); if(close) g.closePath(); };
  path(q.poly); g.fillStyle='#b7c794'; g.fill(); g.lineJoin='round'; g.lineCap='round';
  path(K.pod); g.strokeStyle='#dccfae'; g.lineWidth=16; g.stroke();
  g.strokeStyle='#e9dfc4'; g.lineWidth=3.2; for(const R of K.walks){ path(R,false); g.stroke(); }
  path(K.lake); g.fillStyle='#86bdb5'; g.fill();
  g.fillStyle='#c9b48a'; g.strokeStyle='#8d7a58'; g.lineWidth=.8; for(const P of [K.pod,K.cres.P]){ path(P); g.fill(); g.stroke(); }
}

// plain bands round an outline (cornices, collars)
function myBand(mb,P,x,z,y0,y1,o){ for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length]; mb.q([x+a[0],y0,z+a[1]],[x+b[0],y0,z+b[1]],[x+b[0],y1,z+b[1]],[x+a[0],y1,z+a[1]],o); } }

// ---------------------------------------------------------------- the twin towers on their shared mall
function myKLCC(){ const K=myPlan(),F=myKF(),W=p=>KW(p[0],p[1]),R=14,FL=4,stone=hex(0xd6cfc0),steel=hex(0xbdc3ca),shine={c:hex(0xd9dee3),m:MAT.GLOSS,a:.45},glass={c:hex(0x9cc3cc),m:MAT.GLOSS,a:.6};
  // one floor level for the whole mall: the pavement at its front doors
  const [fx,fz]=W([0,-60]),yg=groundAt(fx,fz).y,y0=min(yg,...K.pod.map(p=>hmAt(p[0],p[1])))-1.5,yr=yg+FL*MYF,yr2=yr+.45,[cx,cz]=W([0,-19]),mb=mainAt(cx,cz),P=K.pod.map(p=>[p[0]-cx,p[1]-cz]);
  MY.kl={x:cx,z:cz,yg,yr:yr2}; myBig(cx,cz);
  myWalls(mb,P,cx,cz,y0,yr,yg,2,stone,FL,77,1);
  { const Q=P.map(p=>[p[0]*1.012,p[1]*1.012]); myBand(mb,Q,cx,cz,yr-.6,yr2,{c:hex(0xc4bdaf)}); myCap(mb,Q,cx,cz,yr2,hex(0x8c877e)); }
  // on the roof: skylights, a glass dome by the front doors and a garden at the back
  for(const [lx,lz,hx,hz] of [[-2,-30,3,9],[-40,-10,9,2.5],[40,-40,8,2.5],[0,4,7,2.2]]){ const [x,z]=W([lx,lz]); mb.box(x,yr2,z,hx+.3,.25,hz+.3,{c:hex(0x6f6b65)},F.yaw); mb.box(x,yr2+.25,z,hx,.7,hz,glass,F.yaw); }
  { const [x,z]=W([14,-44]); mb.cyl(x,yr2-.2,z,7.9,7.9,.55,20,{c:hex(0x8d939a)}); for(let i=0;i<5;i++){ const a0=i/5*PI/2,a1=(i+1)/5*PI/2; mb.cyl(x,yr2+.35+sin(a0)*5.5,z,cos(a0)*7.5,cos(a1)*7.5,(sin(a1)-sin(a0))*5.5,20,glass,false); } }
  for(let i=0;i<40;i++){ const lx=lerp(-40,8,myR()),lz=lerp(2,15,myR()),[x,z]=W([lx,lz]); if(myPolyD(K.pod,x,z)>-3||len2(lx-24.75,lz+3.9)<17||len2(lx,lz-4)<9) continue; prop('bush',x,z,myR()*TAU,lerp(.7,1.2,myR()),{y:yr2,tint:myR()}); }
  // the towers: each shaft rises from the mall's roof and steps in near the top; the windows count floors from each tier's foot
  MY.twins=[]; const seed=[31,57];
  K.tw.forEach(([x,z],k)=>{ const [ox,oz]=K.tw[1-k],phi=atan2(oz-z,ox-x),rot=phi-PI/8,mt=mainAt(x,z),sd=seed[k]; myBig(x,z); MY.twins.push({x,z,y:yg});
    for(const [f0,f1,s] of [[FL,50,1],[50,56,.9],[56,61,.8],[61,65,.7],[65,68,.58],[68,70,.46]]){ const S=myStar(R*s,rot); myWalls(mt,S,x,z,yg+f0*MYF,yg+f1*MYF,yg+f0*MYF,7,steel,f1-f0,sd+f0); myCap(mt,S,x,z,yg+f1*MYF,hex(0x9a9fa6)); }
    { const S=myStar(R*1.07,rot); myBand(mt,S,x,z,yr2-.2,yr2+1.5,{c:hex(0x8f959c),m:MAT.GLOSS,a:.3}); myCap(mt,S,x,z,yr2+1.5,hex(0x8f959c)); }
    // the round annex on the far side
    { const bx=x-cos(phi)*R*1.02,bz=z-sin(phi)*R*1.02; for(const [f0,f1,s] of [[FL,38,1],[38,41,.85],[41,44,.7]]){ const Q=myCircle(R*.42*s,18,rot); myWalls(mt,Q,bx,bz,yg+f0*MYF,yg+f1*MYF,yg+f0*MYF,7,steel,f1-f0,sd+90); myCap(mt,Q,bx,bz,yg+f1*MYF,hex(0x9a9fa6)); } }
    // the pinnacle: a stepped cone, a ball, rings and a needle
    const yt=yg+70*MYF; mt.cyl(x,yt,z,R*.4,R*.25,6,16,shine); mt.cyl(x,yt+6,z,R*.25,R*.13,7,16,shine); mt.blob(x,yt+15,z,1.5,1.5,1.5,shine,3,0,1,1);
    for(let i=0;i<4;i++) mt.cyl(x,yt+18+i*3.4,z,1.5-i*.22,1.5-i*.22,.35,14,shine); mt.tube([x,yt+12,z],[x,yt+52,z],.6,8,shine,.1); mt.box(x,yt+52,z,.25,.5,.25,{c:[1,.1,.05],m:MAT.BLINK,s:12+k});
    for(const yw of [rot+PI/4,rot]) addCol(x,z,R*.707,R*.707,yw,yr-1,yt,'b');
    const f=mkObb(x,z,R,R,0); f.h=70*MYF; f.round=true; BLD.push(f);
  });
  // the sky bridge on the 41st and 42nd floors, and the legs under it down to the 29th
  const [A,B]=K.tw,D=len2(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/D,uz=(B[1]-A[1])/D,a=[A[0]+ux*R*.84,A[1]+uz*R*.84],b=[B[0]-ux*R*.84,B[1]-uz*R*.84],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=len2(b[0]-a[0],b[1]-a[1]),yb=yg+41*MYF,mbb=mainAt(m[0],m[1]);
  myBig(m[0],m[1]); const o=mkObb(m[0],m[1],2.5,L/2,atan2(ux,uz)); MY.bridge={o,yb,yg,L}; walls(mbb,o,2.5,L/2,0,0,yb,yb+2*MYF,yb,7,steel,2,0,44); flatTop(mbb,o,2.5,L/2,0,0,yb+2*MYF,.3,hex(0x9a9fa6)); lbox(mbb,o,0,yb-.4,0,2.6,.4,L/2,{c:hex(0x8d939a)});
  for(const p of [a,b]) mbb.tube([m[0],yb-.2,m[1]],[p[0],yg+29*MYF,p[1]],.6,8,shine,.6);
  // the front doors under a canopy, and the name over them
  { const [x,z]=W([0,-57]),c=mkObb(x,z,13,2.6,F.yaw); lbox(mb,c,0,yg+5.4,0,13,.4,2.6,{c:hex(0xe9e4da)}); for(const s of [-1,1]) lbox(mb,c,s*12,yg,-2.2,.2,5.4,.2,{c:hex(0x8d939a)}); }
  { const [x,z]=W([0,-55.4]); myBoardW(mb,x,yg+8.2,z,-F.rx,-F.rz,16,2.8,MYS.kembar,80); }
  // the shop lots keep off the slab
  { const B=MALL_BOX,hz=(B.z1-B.z0)/2,oz=(B.z0+B.z1)/2; for(const [lz,hx,dz] of [[-19,58,22],[-19,46,31.5],[16,30,4],[-19-oz,B.hx,hz]]){ const [x,z]=W([0,lz]); claim(mkObb(x,z,hx,dz,F.yaw)); }
  // the way in (79m_mall.js): a shopping hall fills the front of the ground floor behind glass doors under the canopy. In its frame o, x runs
  // along the front and z out of the doors. The hall's own walls hold you in there, so the slab's colliders step round its box
  const o=mkObb(cx,cz,62,36,F.yaw+PI),L=(x,z)=>LW(o,x,z);
  Object.assign(o,{key:'mall',name:'TWIN TOWERS MALL',blind:true,st:2,fl:1,yg,seed:83,sp:{col:stone},D:districtAt(cx,cz),shop:0,ib:{hx:B.hx,hz,ox:0,oz},ifh:6.4,fz:B.fz,lm:{lx:0,w:3.2,h:3.2,kind:'shop'},doorsOnly:true});
  o.col=addCol(...L(0,oz),B.hx,hz,o.yaw,y0-1,yr2,'b'); BLD.push(o); MY.mall=o;
  for(const [x0,x1,z0,z1] of MALL_SLAB) addCol(...L((x0+x1)/2,(z0+z1)/2),(x1-x0)/2,(z1-z0)/2,o.yaw,y0-1,yr2,'b');
  { const [x,z]=L(0,B.fz+2.4); POI.mall={key:'mall',x,z,y:yg,yaw:o.yaw}; }
  // the doors: a stone frame round dark glass, two sliding leaves and a lit name over them, under the canopy
  { const st={c:hex(0xe3ddd1)},sl={c:hex(0x7d848b),m:MAT.GLOSS,a:.35},gl={c:hex(0x1f2d36),m:MAT.GLOSS,a:.75},f=B.fz;
    for(const s of [-1,1]) lbox(mb,o,s*4.15,yg-.3,f+.25,.42,4.7,.3,st); lbox(mb,o,0,yg+3.75,f+.25,4.57,.7,.3,st); lbox(mb,o,0,yg-.3,f+.03,3.73,4.05,.04,gl);
    lbox(mb,o,0,yg+.1,f+.075,3.68,3.0,.01,{c:hex(0x3b372f),m:MAT.LAMP});   // the hall seen through the doors: it never closes, so they glow after dark
    for(const x of [-3.68,-1.6,1.6,3.68]) lbox(mb,o,x,yg,f+.09,.05,3.2,.04,sl); lbox(mb,o,0,yg,f+.09,.025,3.1,.04,sl);
    lbox(mb,o,0,yg+3.1,f+.09,3.73,.1,.04,sl); lbox(mb,o,0,yg,f+.09,3.73,.1,.05,sl);
    for(const s of [-1,1]) lbox(mb,o,s*.2,yg+.9,f+.15,.018,.55,.03,sl);
    myBoard(mb,o,0,f+.56,yg+3.82,6.4,.7,MYS.mallEnt,70); } }
}

// ---------------------------------------------------------------- the convention centre beside the mall: a low glass hall
// under a roof of glass pyramids
function myConvention(){ const o=myPlan().conv,mb=mainAt(o.x,o.z); let lo=1e9,hi=-1e9; for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const p=LW(o,a*o.hx,b*o.hz),h=hmAt(p[0],p[1]); lo=min(lo,h); hi=max(hi,h); }
  const yg=hi+.1,H=3*FHT[1],y0=lo-1.2,yt=yg+H; walls(mb,o,o.hx,o.hz,0,0,y0,yt+.6,yg,1,hex(0x7d9aa3),3,0,61); flatTop(mb,o,o.hx,o.hz,0,0,yt,.6,hex(0x77736c),hex(0xc9c3b8));
  const gl={c:hex(0xa9cbd1),m:MAT.GLOSS,a:.6},n=5,m=6; for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const lx=-o.hx+o.hx*2*(i+.5)/n,lz=-o.hz+o.hz*2*(j+.5)/m,w=o.hx/n*.86,d=o.hz/m*.86,B=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>{ const p=LW(o,lx+a,lz+b); return [p[0],yt+.05,p[1]]; }),[ax,az]=LW(o,lx,lz); myPyr(mb,B,[ax,yt+min(w,d)*.9,az],gl); }
  claim(o); addCol(o.x,o.z,o.hx,o.hz,o.yaw,y0-1,yt+2,'b'); o.h=H; BLD.push(o); MY.conv={x:o.x,z:o.z,y:yg};
}

// ---------------------------------------------------------------- the crescent hotel on the park's east side, its curve held
// round the lake
function myCrescent(){ const C=myPlan().cres,P=C.P,F=myKF(),[cx,cz]=KW(...C.c),mid=C.out[6],mb=mainAt(mid[0],mid[1]); let lo=1e9,hi=-1e9; for(const p of P){ const h=hmAt(p[0],p[1]); lo=min(lo,h); hi=max(hi,h); }
  const fh=3.4,fl=24,yg=hi+.15,y0=lo-1.2,yt=yg+fl*fh,Q=P.map(p=>[p[0]-cx,p[1]-cz]),ro={c:hex(0x8d877d)},rim={c:hex(0xe9e1d0)};
  myWalls(mb,Q,cx,cz,y0,yg+2*fh,yg,2,hex(0xc9bca3),2,23,1,fh); myWalls(mb,Q,cx,cz,yg+2*fh,yt,yg+2*fh,7,hex(0xe3d9c6),fl-2,29,0,fh);
  for(let i=0;i<12;i++){ const a=C.out[i],b=C.out[i+1],c=C.in[i+1],d=C.in[i]; myUp(mb,[a[0],yt,a[1]],[b[0],yt,b[1]],[c[0],yt,c[1]],[d[0],yt,d[1]],ro);
    mb.q([a[0],yt,a[1]],[b[0],yt,b[1]],[b[0],yt+3,b[1]],[a[0],yt+3,a[1]],rim); mb.q([b[0],yt,b[1]],[a[0],yt,a[1]],[a[0],yt+3,a[1]],[b[0],yt+3,b[1]],rim); }
  for(let i=0;i<4;i++){ const a=lerp(C.a0,C.a1,(i+.5)/4),rm=(C.r0+C.r1)/2,[x,z]=KW(C.c[0]+cos(a)*rm,C.c[1]+sin(a)*rm),dx=cos(a)*F.ux+sin(a)*F.rx,dz=cos(a)*F.uz+sin(a)*F.rz,o=mkObb(x,z,rm*(C.a1-C.a0)/8+.6,(C.r1-C.r0)/2,atan2(dx,dz)); claim(o); addCol(x,z,o.hx,o.hz,o.yaw,y0-1,yt,'b'); }
  myBig(mid[0],mid[1]); MY.cres={x:mid[0],z:mid[1],y:yg};
}

// ---------------------------------------------------------------- palms, for the park and the front of the mall
function myPalmType(){ const trunk=C(0x8b7b66),fr=LEAF(0x4d7a31),fr2=LEAF(0x62903c),nut=C(0x5b4631);
  propType('palm',{far:700,col:.24,h:9},m=>{ const pts=[[0,-.3,0]]; for(let i=1;i<=5;i++){ const t=i/5; pts.push([.95*t*t,8.7*t,.3*t*t]); }
    for(let i=1;i<pts.length;i++) m.tube(pts[i-1],pts[i],.28-.025*i,6,trunk,.255-.025*i);
    const top=pts[5],[tx,ty,tz]=top;
    for(let k=0;k<11;k++){ const a=k/11*TAU+(k%2)*.25,L=k%2?3.3:3.9,dr=k%2?1.1:2,c=cos(a),s=sin(a),w=.6,mid=[tx+c*L*.5,ty+.45,tz+s*L*.5],tip=[tx+c*L,ty-dr,tz+s*L],o=k%2?fr:fr2;
      for(const p of [[mid[0]-s*w,mid[1],mid[2]+c*w],[mid[0]+s*w,mid[1],mid[2]-c*w]]){ m.tri(top,p,tip,o); m.tri(top,tip,p,o); } }
    for(let k=0;k<4;k++){ const a=k/4*TAU+.4; m.blob(tx+cos(a)*.38,ty-.4,tz+sin(a)*.38,.2,.23,.2,nut,k+5,.1,0); } });
}

// ---------------------------------------------------------------- the park: the lake and its fountains, walks, lawns and trees
// ---------------------------------------------------------------- the lake's show
// Four patterns in turn, 24 seconds each and each fading into the next: odd and even jets taking turns, a wave running along
// the row, a peak in the middle that breathes, and all of them together. Heights are in metres over the water.
const MY_SHOW={t:-1,H:new Float32Array(9),C:[]};
function myShow(t){ const S=MY_SHOW; if(S.t===t) return S; S.t=t; const c=t/24,k=floor(c),f=smooth(.78,1,c-k),pat=(n,i)=>{ switch((n%4+4)%4){
    case 0: return 4.8+3.4*sin(t*.5+(i&1)*PI);
    case 1: return 5+3.6*sin(t*1.05-i*.75);
    case 2: return (9.4-abs(i-4)*1.55)*(.72+.28*sin(t*.66));
    default: return 1.8+6.8*pow(.5+.5*sin(t*.42),1.4); } };
  for(let i=0;i<9;i++) S.H[i]=clamp(lerp(pat(k,i),pat(k+1,i),f)+.12*sin(t*3.1+i*2.3),1.2,9.8);
  // after dark each jet is lit from below, the colours drifting along the row
  const P=[[.25,.55,1],[.55,.3,1],[1,.35,.65],[1,.72,.3],[.3,1,.78]],n=SKY.night*1.6;
  for(let i=0;i<9;i++){ const u=(t*.035+i*.09)%1*P.length,a=floor(u),b=(a+1)%P.length,w=smooth(0,1,u-a); S.C[i]=[0,1,2].map(j=>lerp(P[a][j],P[b][j],w)*n); }
  return S; }
function myJetAnim(f,t){ const S=myShow(t),H=S.H[f.i],v=sqrt(2*WG*H); f.v0[1]=v; f.T=v/WG*.96; f.light=S.C[f.i]; }
function myCrownAnim(f,t){ const S=myShow(t),H=S.H[f.i]-.06; f.p0[1]=MY.yw+.03+H; f.T=fallT(f.v0[1],H); f.light=S.C[f.i]; }
function myPark(){ const K=myPlan(),q=MY.zone,yw=MY.yw,T=[],near=(x,z,r)=>T.some(t=>(t[0]-x)**2+(t[1]-z)**2<r*r);
  // the lake: water, a stone kerb round it (railed off with colliders), and a row of fountains in front of the mall
  { const L=K.lake,N=myNormals(L),n=L.length,ki={c:hex(0xc9c1b1),m:MAT.STONE},yt=yw+.45; let sx=0,sz=0;
    const pond=addPond(L.map((p,i)=>[p[0]+N[i][0]*.3,p[1]+N[i][1]*.3]),yw,'lake',{far:460});
    for(let i=0;i<n;i++){ const j=(i+1)%n,a=L[i],b=L[j],na=N[i],nb=N[j],ai=[a[0]-na[0]*.6,a[1]-na[1]*.6],bi=[b[0]-nb[0]*.6,b[1]-nb[1]*.6],ao=[a[0]+na[0]*.9,a[1]+na[1]*.9],bo=[b[0]+nb[0]*.9,b[1]+nb[1]*.9],mb=mainAt(a[0],a[1]); sx+=a[0]; sz+=a[1];
      myUp(mb,[ai[0],yt,ai[1]],[ao[0],yt,ao[1]],[bo[0],yt,bo[1]],[bi[0],yt,bi[1]],ki);
      mb.q([bi[0],yw-1.1,bi[1]],[ai[0],yw-1.1,ai[1]],[ai[0],yt,ai[1]],[bi[0],yt,bi[1]],ki);
      mb.q([ao[0],hmAt(...ao)-.4,ao[1]],[bo[0],hmAt(...bo)-.4,bo[1]],[bo[0],yt,bo[1]],[ao[0],yt,ao[1]],ki);
      const ex=b[0]-a[0],ez=b[1]-a[1]; addCol((a[0]+b[0])/2+(na[0]+nb[0])*.08,(a[1]+b[1])/2+(na[1]+nb[1])*.08,len2(ex,ez)/2+.2,.8,atan2(-ez,ex),yw-2,yw+1.1,'b'); }
    MY.lake={x:sx/n,z:sz/n,y:yw};
    // the show (36_water.js draws the water): nine jets in a row in front of the mall, each a column with its crown of water
    // falling back round it, rising and falling together in turns, and lit in slow colours after dark
    for(let i=0;i<9;i++){ const [x,z]=KW(-28+i*7,39); mainAt(x,z).cyl(x,yw-.3,z,.15,.11,.33,8,{c:hex(0x5f5a50),m:MAT.GLOSS,a:.4});
      addJet([x,yw+.03,z],[0,10,0],1,{r0:.07,r1:.12,brk:.62,splash:0,spray:0,top:1,anim:myJetAnim,i,far:240});
      addSheet([x,yw+5,z],.12,.85,.35,1,{pond,one:true,brk:.12,splash:1.3,R:.35,spray:1.6,anim:myCrownAnim,i,far:240}); }
  }
  // the walks, and a paved walk right round the mall
  for(const R of K.walks) myStrip(R,3.2,{c:hex(0xc2b8a3),m:MAT.PAVE});
  { const P=K.pod,N=myNormals(P),R=P.map((p,i)=>[p[0]+N[i][0]*2.5,p[1]+N[i][1]*2.5]); R.push(R[0]); myStrip(R,5,{c:hex(0xb4ad9f),m:MAT.PAVE}); }
  // lamps and benches along the walks
  for(const R of K.walks){ let acc=0,next=9,side=1; for(let i=1;i<R.length;i++){ const a=R[i-1],b=R[i],L=len2(b[0]-a[0],b[1]-a[1]); acc+=L; if(acc<next) continue; next+=24; side=-side;
    const nx=-(b[1]-a[1])/L*side,nz=(b[0]-a[0])/L*side,x=b[0]+nx*2.4,z=b[1]+nz*2.4,bx=b[0]-nx*2.5,bz=b[1]-nz*2.5;
    if(myInPoly(x,z,q)&&myClear(x,z)>1&&myPolyD(K.lake,x,z)>1.4){ lampOn('lampG',x,z,0,hmAt(x,z),13,LC.warm); T.push([x,z]); }
    if(myInPoly(bx,bz,q)&&myClear(bx,bz)>1&&myPolyD(K.lake,bx,bz)>1.6) prop('bench',bx,bz,atan2(nx,nz),1,{y:hmAt(bx,bz)}); } }
  // trees: palms round the lake and along the front of the mall, and the park's shade trees, thick as the real one's
  const free=(x,z,pad,wp)=>myInPoly(x,z,q)&&myClear(x,z)>pad+.4&&myPolyD(K.pod,x,z)>7+pad&&myPolyD(K.lake,x,z)>1.5+pad&&K.walks.every(R=>myRunD(R,x,z)>wp)&&myPolyD(K.cres.P,x,z)>3+pad&&!inObb(x,z,K.conv,3+pad),
    plant=(n,x,z,s)=>{ prop(n,x,z,myR()*TAU,s,{tint:myR()*.7}); T.push([x,z]); TREES_AO.push([x,z]); };
  { const L=K.lake,N=myNormals(L); for(let i=0;i<L.length;i+=3){ const d=lerp(3,5.5,myR()),x=L[i][0]+N[i][0]*d,z=L[i][1]+N[i][1]*d; if(free(x,z,.2,2.6)&&!near(x,z,4.2)) plant('palm',x,z,lerp(.85,1.2,myR())); } }
  for(let lx=-56;lx<=56;lx+=9.4){ if(abs(lx)<15) continue; const [x,z]=KW(lx,-60); if(myClear(x,z)>.6) plant('palm',x,z,lerp(.95,1.1,myR())); }
  for(let i=0;i<6000&&T.length<400;i++){ const x=lerp(q.x0,q.x1,myR()),z=lerp(q.z0,q.z1,myR()); if(!free(x,z,1.5,3.6)||near(x,z,4.7)) continue; const k=myR(); plant(k<.6?'plane':k<.78?'pine2':k<.9?'palm':'cyp',x,z,lerp(.95,1.45,myR())); }
  // bushes along the walks and the lake
  for(let i=0,n=0;i<1200&&n<90;i++){ const R=myPick(K.walks),p=R[floor(myR()*R.length)],a=myR()*TAU,d=lerp(2.7,4.4,myR()),x=p[0]+cos(a)*d,z=p[1]+sin(a)*d; if(!free(x,z,-.5,2.4)||near(x,z,2)) continue; prop('bush',x,z,myR()*TAU,lerp(.7,1.25,myR()),{tint:myR()}); n++; }
}

// ---------------------------------------------------------------- towers that are not boxes
// About half the tall towers downtown rise from their podium as octagons, rounded slabs, ellipses, slabs with a corner cut
// away, or slabs with pointed ends (22_buildings.js asks here, tier by tier)
const MY_SHAPES=[0,1,0,2,0,3,0,4,0,5],MY_FIT=[1,.84,.86,.7,.72,.8];               // the rooms inside keep within the shape
function myShapeOf(o){ if(o.myShape===undefined) o.myShape=o.D==='The Spires'&&o.fl>=14?MY_SHAPES[o.seed%10]:0; return o.myShape; }
function myTierShape(k,x,z){ const m=min(x,z),P=[];
  if(k===1){ const c=m*.3; P.push([x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c],[-x+c,z]); }
  else if(k===2){ const r=m*.45; for(let q=0;q<4;q++){ const sx=q===0||q===3?1:-1,sz=q<2?1:-1; for(let i=0;i<=4;i++){ const a=(q+i/4)*PI/2; P.push([sx*(x-r)+cos(a)*r,sz*(z-r)+sin(a)*r]); } } }
  else if(k===3){ for(let i=0;i<28;i++){ const a=i/28*TAU; P.push([cos(a)*x,sin(a)*z]); } }
  else if(k===4){ const c=m*.55; P.push([x-c,z],[x,z-c],[x,-z],[-x,-z],[-x,z]); }
  else { const d=m*.42; if(x>=z) P.push([x,0],[x-d,-z],[-x+d,-z],[-x,0],[-x+d,z],[x-d,z]); else P.push([0,z],[x,z-d],[x,-z+d],[0,-z],[-x,-z+d],[-x,z-d]); }
  return P; }
// the roof sits at y1, where the building's collider stops, inside a parapet up to y1+.9, as flatTop builds it for a box
function myTier(mb,o,k,x,z,ox,oz,y0,y1,st,col,fl,seed){ const [cx,cz]=LW(o,ox,oz),P=myCW(myTierShape(k,x,z).map(p=>{ const q=LW(o,ox+p[0],oz+p[1]); return [q[0]-cx,q[1]-cz]; })),I=P.map(p=>[p[0]*.97,p[1]*.97]),yp=y1+.9,rim={c:mulc(col,1.1)};
  myWalls(mb,P,cx,cz,y0,yp,y0,st,col,fl,seed,0,FHT[st]); myCap(mb,I,cx,cz,y1,hex(0x6d6a65));
  for(let i=0;i<P.length;i++){ const j=(i+1)%P.length,a=I[i],b=I[j],A=P[i],B=P[j];
    mb.q([cx+b[0],y1,cz+b[1]],[cx+a[0],y1,cz+a[1]],[cx+a[0],yp,cz+a[1]],[cx+b[0],yp,cz+b[1]],rim);                    // the parapet's inner face
    myUp(mb,[cx+A[0],yp,cz+A[1]],[cx+B[0],yp,cz+B[1]],[cx+b[0],yp,cz+b[1]],[cx+a[0],yp,cz+a[1]],rim); }               // and its top
  return P; }
function myTierRoof(mb,o,k,x,z,ox,oz,y,h,col){ const [cx,cz]=LW(o,ox,oz),m=min(x,z); if(k===2||k===3){ mb.cyl(cx,y,cz,m*.8,m*.5,h*.35,20,{c:col},false); mb.cyl(cx,y+h*.35,cz,m*.5,m*.06,h*.45,20,{c:col}); } else mb.cyl(cx,y,cz,m*.76,m*.08,h*.7,8,{c:col}); }
function myTierGlow(mb,P,cx,cz,y,c){ const n=P.length,s=1.014; for(let i=0;i<n;i++){ const a=P[i],b=P[(i+1)%n]; mb.q([cx+a[0]*s,y,cz+a[1]*s],[cx+b[0]*s,y,cz+b[1]*s],[cx+b[0]*s,y+.22,cz+b[1]*s],[cx+a[0]*s,y+.22,cz+a[1]*s],{c,m:MAT.GLOW,p:40}); } }

// ---------------------------------------------------------------- two landmark towers by the park, in the room myReserve kept
// for them: a round glass one across the curved road, and an elliptical one across the avenue
function myOpenF(deg,r,search,rad){ const [cx,cz]=pol(deg,r); let best=null; for(let dx=-search;dx<=search;dx+=2) for(let dz=-search;dz<=search;dz+=2){ const x=cx+dx,z=cz+dz,c=myClear(x,z); if(c<rad+1.5||myInPoly(x,z,MY.zone)) continue;
  if(FOOT.each(x-rad-3,z-rad-3,x+rad+3,z+rad+3,f=>circObb(x,z,rad+2,f.x,f.z,f.hx,f.hz,f.c,f.s))) continue; const sc=c-len2(dx,dz)*.05; if(!best||sc>best[2]) best=[x,z,sc]; } return best; }
function myCityTowers(){
  { const p=myOpenF(MY_RT[0].deg,MY_RT[0].r,14,12); if(!p) console.warn('no spot for the round tower'); else { const [x,z]=p,mb=mainAt(x,z),yg=hmAt(x,z),y0=yg-2,R=10.5,fl=36,fh=FHT[1],yt=yg+fl*fh,dome={c:hex(0xd9dee3),m:MAT.GLOSS,a:.5}; myBig(x,z);
    myWalls(mb,myCircle(R*1.2,24),x,z,y0,yg+2*fh,yg,2,hex(0xb9b2a4),2,101,1,fh); myCap(mb,myCircle(R*1.2,24),x,z,yg+2*fh,hex(0x77736c));
    myWalls(mb,myCircle(R,24),x,z,yg+2*fh,yt,yg+2*fh,1,hex(0x5d8796),fl-2,103,0,fh); myCap(mb,myCircle(R,24),x,z,yt,hex(0x6d6a65));
    mb.cyl(x,yt,z,R*1.03,R*1.03,1.2,24,{c:hex(0xcfd5d8),m:MAT.GLOSS,a:.4},false); for(let i=0;i<4;i++){ const a0=i/4*PI/2,a1=(i+1)/4*PI/2; mb.cyl(x,yt+1.2+sin(a0)*R*.55,z,cos(a0)*R*.9,cos(a1)*R*.9,(sin(a1)-sin(a0))*R*.55,20,dome,false); }
    mb.tube([x,yt+1.2+R*.55,z],[x,yt+R*.55+15,z],.25,5,dome); mb.box(x,yt+R*.55+15,z,.2,.4,.2,{c:[1,.1,.05],m:MAT.BLINK,s:21});
    for(const yw of [0,PI/4]) addCol(x,z,R*1.2*.93,R*1.2*.93,yw,y0-1,yt,'b'); myFoot(x,z,R*1.2,fl*fh); MY.round={x,z,y:yg}; } }
  { const p=myOpenF(MY_RT[1].deg,MY_RT[1].r,14,14); if(!p) console.warn('no spot for the elliptical tower'); else { const [x,z]=p,mb=mainAt(x,z),yg=hmAt(x,z),y0=yg-2,fh=FHT[7],col=hex(0xc7ccd2),yaw=atan2(x,z),
    ell=(a,b)=>myCW(Array.from({length:28},(_,i)=>{ const t=i/28*TAU,lx=cos(t)*a,lz=sin(t)*b; return [lx*cos(yaw)+lz*sin(yaw),-lx*sin(yaw)+lz*cos(yaw)]; })); myBig(x,z);
    let f=0; for(const [n,s] of [[3,1.12],[26,1],[5,.88],[3,.74]]){ const P=ell(14*s,9.5*s),a=yg+f*fh; myWalls(mb,P,x,z,f?a:y0,a+n*fh,a,f?7:2,f?col:hex(0xbdb6a8),n,111+f,f?0:1,fh); myCap(mb,P,x,z,a+n*fh,hex(0x6d6a65)); f+=n; }
    const yt=yg+f*fh; mb.tube([x,yt,z],[x,yt+22,z],.3,5,{c:hex(0xd9dee3)}); mb.box(x,yt+22,z,.2,.4,.2,{c:[1,.1,.05],m:MAT.BLINK,s:23});
    const o=mkObb(x,z,15.7,10.7,yaw); claim(o); addCol(x,z,14*.8,9.5*.8,yaw,y0-1,yt,'b'); addCol(x,z,15.7,10.7,yaw,y0-1,yg+3*fh,'b'); o.h=f*fh; BLD.push(o); MY.ell={x,z,y:yg}; } }
}

// ---------------------------------------------------------------- the lantern street: the Saltmarket lane at 315 degrees
const LANT={c:[.95,.13,.07],m:MAT.LAMP},LGOLD={c:hex(0xe0b040)},LDARK={c:hex(0x2a2522)};
function myLantern(mb,x,y,z,top,s=1){ const R=[.15,.27,.33,.33,.27,.15],H=[-.27,-.18,-.07,.07,.18,.27]; for(let i=0;i<5;i++) mb.cyl(x,y+H[i]*s,z,R[i]*s,R[i+1]*s,(H[i+1]-H[i])*s,10,LANT,false);
  mb.cyl(x,y+.27*s,z,.13*s,.11*s,.07*s,8,LGOLD); mb.cyl(x,y-.34*s,z,.11*s,.13*s,.07*s,8,LGOLD); mb.box(x,y-.72*s,z,.025,.38*s,.025,LANT); if(top>y+.34*s) mb.box(x,y+.34*s,z,.012,top-y-.34*s,.012,LDARK); }
function myGate(e,s){ const y=edgeY(e,s)+CURB,[cx,cz]=edgePt(e,s,0),G=mkObb(cx,cz,e.hw+e.sw,.6,atan2(-e.dx,-e.dz)),mb=mainAt(cx,cz),Wp=e.hw+e.sw-.5;
  const red={c:hex(0xa8231b)},gold={c:hex(0xe0ac3a),m:MAT.GLOSS,a:.3},stone={c:hex(0x77716a),m:MAT.STONE},tile=hex(0x2e6e4e);
  for(const sd of [-1,1]){ const [x,z]=LW(G,sd*Wp,0); mb.cyl(x,y-.3,z,.55,.55,.6,10,stone); mb.cyl(x,y+.3,z,.32,.28,6.9,10,red); mb.cyl(x,y+6.25,z,.4,.4,.18,10,gold); addCol(x,z,.4,.4,0,y-1,y+7.2,'b'); }
  lbox(mb,G,0,y+5.05,0,Wp+.3,.4,.24,red); lbox(mb,G,0,y+5.0,0,Wp+.35,.06,.26,gold); lbox(mb,G,0,y+5.45,0,3.85,1.52,.1,{c:hex(0x3a0d0a)});
  myBoard(mb,G,0,.11,y+5.5,7.5,1.45,MYS.gate,90,1); myBoard(mb,G,0,-.11,y+5.5,7.5,1.45,MYS.gate,90,-1);
  lbox(mb,G,0,y+7.0,0,Wp+.3,.42,.32,red); lbox(mb,G,0,y+7.38,0,Wp+.35,.06,.36,gold);
  hip(mb,G,Wp+.15,.7,0,0,y+7.44,1.05,tile,7,.3); lbox(mb,G,0,y+8.42,0,.45,.3,.16,gold); for(const sd of [-1,1]) lbox(mb,G,sd*(Wp+.3),y+7.36,0,.22,.42,.75,{c:tile});
}
function myLanternStreet(){
  const e=EDGES.find(q=>q.kind===0&&q.rad===1&&abs(q.deg-315)<.1); if(!e){ console.warn('no lane for the lantern street'); return; }
  e.ped=1; MY.lane=e;
  const s0=e.sa+.6,s1=e.sb-.6,W=e.hw+e.sw,RW=W-.2,H0=8.4,H1=9.6,P=(s,w,dy=0)=>{ const p=edgePt(e,s,w); return [p[0],edgeY(e,s)+dy,p[1]]; };
  const mid=edgePt(e,(s0+s1)/2,0),mb=mainAt(mid[0],mid[1]),db=detAt(mid[0],mid[1]);
  const roof={c:hex(0x2f7f55),m:MAT.GLOSS,a:.2},under={c:hex(0x9cc7a8)},steel={c:hex(0x1d4a39)};
  // the canopy: two shallow slopes on green steel posts, open at the sides
  const n=max(2,ceil((s1-s0)/4.5));
  for(let i=0;i<n;i++){ const sa=s0+(s1-s0)*i/n,sb=s0+(s1-s0)*(i+1)/n; for(const sd of [-1,1]){ myTwoSided(mb,P(sa,sd*RW,H0),P(sb,sd*RW,H0),P(sb,0,H1),P(sa,0,H1),roof,under); mb.tube(P(sa,sd*RW,H0-.05),P(sb,sd*RW,H0-.05),.12,5,steel); } mb.tube(P(sa,0,H1-.1),P(sb,0,H1-.1),.12,5,steel); }
  const np=max(1,round((s1-s0-5)/9));
  for(let k=0;k<=np;k++){ const s=s0+2.5+(s1-s0-5)*k/np; for(const sd of [-1,1]){ const p=P(s,sd*(W-.45),CURB),q=P(s,sd*(W-.45),H0); mb.tube(p,q,.13,6,steel); addCol(p[0],p[2],.16,.16,0,p[1]-1,q[1],'b');
      // a red banner on each post, facing the street
      const fx=-sd*-e.dz,fz=-sd*e.dx,c=P(s,sd*(W-.45-.16)); myBoardW(db,c[0],c[1]+3.1,c[2],fx,fz,.62,2.5,MYS['ban'+((k*2+(sd>0?1:0))%8)],60); myBoardW(db,c[0]-fx*.02,c[1]+3.1,c[2]-fz*.02,-fx,-fz,.62,2.5,MYS['ban'+((k*2+(sd>0?1:0))%8)],60); }
    mb.tube(P(s,-RW,H0-.1),P(s,0,H1-.15),.09,5,steel); mb.tube(P(s,0,H1-.15),P(s,RW,H0-.1),.09,5,steel); }
  // rows of red lanterns on wires under the canopy
  for(let s=s0+1.6;s<=s1-1.6;s+=3){ const wy=w=>7.25+.3*abs(w)/RW,ws=[-RW+.25,-1.8,1.8,RW-.25]; for(let i=0;i<3;i++) db.tube(P(s,ws[i],wy(ws[i])),P(s,ws[i+1],wy(ws[i+1])),.02,3,LDARK);
    for(const w of [-4.2,-2.1,0,2.1,4.2]){ if(abs(w)>RW-.6) continue; const p=P(s,w+(myR()-.5)*.3,0),t=wy(w); myLantern(db,p[0],p[1]+t-.62-myR()*.18,p[2],p[1]+t); } }
  // warm red light along it, for the night
  for(let s=s0+4;s<s1-2;s+=9){ const p=P(s,0,5.6); LAMPS.push({x:p[0],z:p[2],y:p[1],r:13,c:[1,.42,.24]}); }
  // stalls down both sides of the lane, leaving a walk in the middle
  for(const sd of [-1,1]) for(let s=s0+5;s<=s1-5;s+=3.6){ const p=P(s,sd*3.1); prop('stall',p[0],p[2],atan2(sd*e.dz,-sd*e.dx),1,{y:p[1]}); }
  // a gateway at each end
  myGate(e,s0+.3); myGate(e,s1-.3);
}

// ---------------------------------------------------------------- the corner mamak, on the avenue facing the twin towers
function myMamak(){
  const e=EDGES.find(q=>q.rad===1&&abs(q.deg-250)<.1); if(!e){ console.warn('no corner for the mamak'); return; }
  const HX=6.5,HZ=7.5,yaw=atan2(e.dx,e.dz); let o=null,ax=0;                       // local +z looks out over the avenue at the street's far end
  for(const sd of [1,-1]){ for(let k=0;k<6&&!o;k++){ const sc=e.sb-.4-HZ-k*.8,[cx,cz]=edgePt(e,sc,sd*(e.hw+e.sw+HX+.2)),q=mkObb(cx,cz,HX,HZ,yaw); if(lotFree(q,e)){ o=q; ax=sd; } } if(o) break; }
  if(!o){ console.warn('no lot for the mamak'); return; }
  const f=LW(o,0,HZ+.3),yg=groundAt(f[0],f[1]).y,mb=mainAt(o.x,o.z),db=detAt(o.x,o.z),seed=13,col=hex(0xf0e2b8);
  let lo=1e9,hi=-1e9; for(let a=-1;a<=1.001;a+=.25) for(let b=-1;b<=1.001;b+=.25){ const p=LW(o,a*HX,b*HZ),h=hmAt(p[0],p[1]); lo=min(lo,h,groundAt(p[0],p[1]).y); hi=max(hi,h); }
  const yf=max(yg,hi+.06),y0=min(lo,yg)-.8,FL=yf+4.0;                               // the shop floor sits clear of any bump in the ground
  MY.mamak={o,yg,yf,ax,tables:[],urns:[]}; o.h=11.6; claim(o); BLD.push(o);
  { const fp=LW(o,0,HZ+3),sp=LW(o,ax*(HX+2),0); POI.mamak={key:'mamak',x:fp[0],z:fp[1],y:yg,yaw:o.yaw,b:o,name:MY_MAMAK}; POI.mamak2={key:'mamak2',x:sp[0],z:sp[1],y:yg,yaw:o.yaw}; }   // keeps street trees and lamps off the tables and the signs
  const wall={c:hex(0xf4efe4)},tiles={c:hex(0xd6e9dc),m:MAT.TILE},post={c:hex(0xe8dcc0)},steel={c:hex(0xb8bcc0),m:MAT.GLOSS,a:.5},dark={c:hex(0x2b2b2d)},gy=(x,z)=>groundAt(x,z).y;
  // the shophouse above: a sign band, then two floors of windows and a parapet roof
  lbox(mb,o,0,FL,0,HX,1.4,HZ,{c:col}); walls(mb,o,HX,HZ,0,0,FL+1.4,FL+1.4+2*3.1+.75,FL+1.4-3.1,0,col,3,0,seed); flatTop(mb,o,HX,HZ,0,0,FL+1.4+2*3.1,.75,hex(0x9d958a)); roofKit(o,HX,HZ,0,0,FL+1.4+2*3.1,false);
  // the shop floor: a tiled slab, open on the two street sides, tiled walls at the back and on the party wall
  { const L=(x,z,y)=>{ const p=LW(o,x,z); return [p[0],y,p[1]]; }; lbox(mb,o,0,y0,0,HX,yf-y0,HZ,{c:hex(0x8f8a82)}); mb.q(L(-HX,HZ,yf+.01),L(HX,HZ,yf+.01),L(HX,-HZ,yf+.01),L(-HX,-HZ,yf+.01),{c:hex(0xcfc8bc),m:MAT.TILE}); mb.q(L(-HX,-HZ,FL-.01),L(HX,-HZ,FL-.01),L(HX,HZ,FL-.01),L(-HX,HZ,FL-.01),{c:hex(0xf2f0ea)}); addPlat(o.x,o.z,HX,HZ,o.yaw,yf+.01); }
  if(yf-yg>.08){ const n=ceil((yf-yg)/.18); for(let i=0;i<n;i++) lbox(mb,o,0,y0,HZ+.3*(n-i)-.15,HX,yg+(yf-yg)*(i+1)/(n+1)-y0,.15,{c:hex(0xbdb6a8)}); }   // steps down to the avenue
  lbox(mb,o,0,yf,-HZ+.15,HX,4.0,.15,wall); lbox(mb,o,-ax*(HX-.15),yf,0,.15,4.0,HZ,wall); lbox(db,o,0,yf,-HZ+.31,HX-.3,1.5,.01,tiles); lbox(db,o,-ax*(HX-.31),yf,0,.01,1.5,HZ-.3,tiles);
  addCol(...LW(o,0,-HZ+.15),HX,.2,o.yaw,y0,FL,'b'); addCol(...LW(o,-ax*(HX-.15),0),.2,HZ,o.yaw,y0,FL,'b');
  for(const [lx,lz] of [[ax*(HX-.22),HZ-.22],[ax*(HX-.22),HZ-5.2],[ax*(HX-.22),-HZ+2.6],[ax*(HX-4.6),HZ-.22],[-ax*(HX-1.8),HZ-.22]]){ lbox(mb,o,lx,yf,lz,.22,4.0,.22,post); const p=LW(o,lx,lz); addCol(p[0],p[1],.24,.24,o.yaw,y0,FL,'b'); }
  // the counter along the back: steel, a glass case of curries, the tea urns, the menu over it
  lbox(db,o,-ax*1.0,yf,-HZ+.75,4.2,.95,.42,steel); lbox(db,o,-ax*1.6,yf+.95,-HZ+.72,2.6,.5,.36,{c:hex(0xcfe6ee),m:MAT.GLOSS,a:.85});
  [0xc9762b,0x8a3b1f,0xe0b13a,0x5d7a2a,0xb8452a,0xf2e6c9,0x9a5a2a,0xd9a62e].forEach((c,i)=>lbox(db,o,-ax*(3.6-i*.62),yf+.97,-HZ+.72,.26,.06,.22,{c:hex(c)}));
  for(let i=0;i<3;i++){ const p=LW(o,ax*(1.6+i*.62),-HZ+.72); db.cyl(p[0],yf+.95,p[1],.24,.22,.55,12,steel); db.cyl(p[0],yf+1.5,p[1],.1,.1,.08,8,dark); MY.mamak.urns.push([p[0],yf+1.6,p[1]]); }
  myBoard(db,o,-ax*1.0,-HZ+.32,yf+2.25,2.6,1.3,MYS.menu,40,1);
  // the telly on the party wall, the football on
  { const p=LW(o,-ax*(HX-.34),-1.5),fx=ax*o.c,fz=-ax*o.s; db.box(p[0],yf+2.55,p[1],.06,.95,.85,dark,o.yaw); myBoardW(db,p[0]+fx*.07,yf+2.62,p[1]+fz*.07,fx,fz,1.6,.82,MYS.tv,70); }
  // strip lights and fans on the ceiling
  for(const lx of [-3,0,3]) for(const lz of [-3.5,0,3.5]){ lbox(db,o,lx,FL-.12,lz,.05,.06,.62,{c:hex(0xe8e8e8)}); lbox(db,o,lx,FL-.16,lz,.035,.04,.58,{c:[1,1,.96],m:MAT.GLOW,p:70}); }
  for(const [lx,lz] of [[-1.5,-1.8],[1.5,-1.8],[-1.5,2.2],[1.5,2.2]]){ const p=LW(o,lx,lz); db.cyl(p[0],FL-.55,p[1],.02,.02,.55,4,dark); db.cyl(p[0],FL-.65,p[1],.14,.12,.12,10,{c:hex(0xe9e6df)}); for(let i=0;i<3;i++) db.box(p[0],FL-.6,p[1],.62,.012,.06,{c:hex(0xe9e6df)},o.yaw+i*TAU/3+.4+lx); }
  for(const lz of [-2.5,3]){ const p=LW(o,0,lz); LAMPS.push({x:p[0],z:p[1],y:FL-.5,r:10,c:LC.white}); }
  // the roti stall at the corner, out front: the griddle, a tray of dough balls waiting in their oil and a stack of finished roti
  // (the roti man and his spinning dough are in 23m_mamak.js)
  { const p=LW(o,ax*(HX-1.3),HZ+1.1),y=gy(p[0],p[1]),L=(u,v)=>LW(o,ax*(HX-1.3+u),HZ+1.1+v); db.box(p[0],y,p[1],.75,.9,.5,steel,o.yaw); db.cyl(p[0],y+.9,p[1],.46,.46,.05,16,dark); db.box(p[0],y+.9,p[1],.7,.02,.5,{c:hex(0xcfc6b4)},o.yaw);
    { const [x,z]=L(-.6,0); db.box(x,y+.92,z,.11,.03,.36,steel,o.yaw); for(let i=0;i<6;i++){ const [bx,bz]=L(-.6+(i%2-.5)*.1,-.27+floor(i/2)*.27); db.cyl(bx,y+.94,bz,.042,.026,.045,8,{c:hex(0xf1e6cf)}); } }
    const [sx,sz]=L(.6,.05); db.cyl(sx,y+.92,sz,.12,.13,.012,12,steel); for(let i=0;i<4;i++) db.box(sx,y+.932+i*.02,sz,.09,.018,.09,{c:hex(i%2?0xd9a95a:0xe3b76a)},o.yaw+i*.4);
    MY.mamak.stall={x:p[0],z:p[1],y:y+.9,sx,sz}; }
  // the signboard, on both street faces
  myBoard(mb,o,0,HZ+.05,FL+.05,2*HX-.3,1.3,MYS.mamak,80,1);
  { const s=mkObb(o.x,o.z,HZ,HX,o.yaw+ax*PI/2); myBoard(mb,s,0,HX+.05,FL+.05,2*HZ-.3,1.3,MYS.mamak,80,1); awning(db,s,1.5,FL-.05,HX+.05,2*HZ-5,1.6,hex(0x1f6b3a)); }
  awning(db,o,0,FL-.05,HZ+.05,2*HX-.6,2.6,hex(0x1f6b3a));
  // tables and plastic chairs: packed inside, and a row out on the avenue pavement under the awning
  const CH=[0xc8352b,0x2f5fa8,0x3c8a4e,0xe08a2c,0xe8e4da,0xc8352b,0x2f5fa8].map(hex);
  const chair=(x,y,z,yw,c)=>{ const m={c}; db.box(x,y+.42,z,.21,.035,.21,m,yw); for(const [a,b] of [[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]]){ const q=[x+a*cos(yw)+b*sin(yw),z-a*sin(yw)+b*cos(yw)]; db.box(q[0],y,q[1],.018,.43,.018,m,yw); } const bq=[x-.2*sin(yw),z-.2*cos(yw)]; db.box(bq[0],y+.45,bq[1],.21,.4,.018,m,yw); };
  const table=(lx,lz,out)=>{ const p=LW(o,lx,lz),y=out?gy(p[0],p[1]):yf,yw=o.yaw+(myR()-.5)*.25,T={x:p[0],z:p[1],y,out,ch:[]}; MY.mamak.tables.push(T); db.box(p[0],y+.72,p[1],.4,.035,.4,{c:hex(0xdcd8cf),m:MAT.GLOSS,a:.3},yw); db.cyl(p[0],y,p[1],.04,.04,.72,6,steel); db.cyl(p[0],y,p[1],.25,.22,.04,10,steel);
    for(let i=0;i<4;i++){ if(myR()<.12) continue; const a=yw+i*PI/2,d=.62+myR()*.08,x=p[0]+sin(a)*d,z=p[1]+cos(a)*d,cy=a+PI+(myR()-.5)*.5; chair(x,y,z,cy,myPick(CH)); T.ch.push({x,z,y,yaw:cy,h:.455,T,kind:'chair'}); }   // each chair a seat (23m_mamak.js)
    if(myR()<.7){ const g=[p[0]+(myR()-.5)*.4,p[1]+(myR()-.5)*.4]; db.cyl(g[0],y+.755,g[1],.04,.045,.13,8,{c:hex(myR()<.5?0xb87a3a:0xe9dcc2),m:MAT.GLOSS,a:.4}); } };
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) table(ax*(HX-1.5-i*2.25),HZ-1.5-j*2.4,false);
  for(let i=0;i<4;i++) table(ax*(HX-1.6-i*2.7)-(i===0?ax*.6:0),HZ+1.6+(i===0?.4:0)+(yf-yg>.08?.3*ceil((yf-yg)/.18):0),true);
}
