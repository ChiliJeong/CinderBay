// ============================================================ chunks, street surfaces, decks, terrain mesh
const CH=112, CHM={};
function chunk(x,z){ const i=floor((x+HALF)/CH),j=floor((z+HALF)/CH),k=i+j*64; return CHM[k]||(CHM[k]={m:new MB(6000),d:new MB(3000),cx:(i+.5)*CH-HALF,cz:(j+.5)*CH-HALF}); }
const mainAt=(x,z)=>chunk(x,z).m, detAt=(x,z)=>chunk(x,z).d;
// The island is carved much finer than the city, so its main meshes are put in order of size: whatever hangs together (corners in the same spot)
// is one part, and the big parts come first. From afar drawStatic then draws only the front of the list. Returns how many corners the parts of
// A square metres and more take up, and those of B and more. The two longest sides count, so a long thin rail is small
function bySize(mb,A,B){ const n=mb.n,f=mb.f,ix=mb.ix,ni=mb.ni,P=new Int32Array(n),Q=new Int32Array(n*3),mask=(1<<32-Math.clz32(n*2))-1,H=new Int32Array(mask+1).fill(-1),b=new Float32Array(n*6),root=i=>{ while(P[i]!==i) i=P[i]=P[P[i]]; return i; };
  for(let i=0,q=0;i<n;i++,q+=3){ const x=Q[q]=round(f[i*8]*256),y=Q[q+1]=round(f[i*8+1]*256),z=Q[q+2]=round(f[i*8+2]*256); let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791),j; h=(h^h>>>15)&mask; while((j=H[h])>=0&&(Q[j*3]!==x||Q[j*3+1]!==y||Q[j*3+2]!==z)) h=h+1&mask; if(j<0){ H[h]=i; P[i]=i; } else P[i]=j; }
  for(let i=0;i<ni;i+=3){ const r=root(ix[i]); for(let k=1;k<3;k++){ const t=root(ix[i+k]); if(t!==r) P[t]=r; } }
  for(let i=0;i<n;i++) if(P[i]===i) for(let k=0;k<3;k++) b[i*6+k]=b[i*6+k+3]=f[i*8+k];
  for(let i=0;i<n;i++){ const r=root(i)*6,o=i*8; for(let k=0;k<3;k++){ const v=f[o+k]; if(v<b[r+k]) b[r+k]=v; else if(v>b[r+k+3]) b[r+k+3]=v; } }
  const K=new Uint8Array(n),at=[0,0,0]; for(let i=0;i<n;i++) if(P[i]===i){ const x=b[i*6+3]-b[i*6],y=b[i*6+4]-b[i*6+1],z=b[i*6+5]-b[i*6+2],a=max(x*y,y*z,x*z); K[i]=a>=A?0:a>=B?1:2; }
  for(let i=0;i<ni;i+=3) at[K[root(ix[i])]]+=3; const cut=[at[0],at[0]+at[1]],out=new Uint32Array(ni); at[2]=cut[1]; at[1]=cut[0]; at[0]=0;
  for(let i=0;i<ni;i+=3){ const k=K[root(ix[i])],w=at[k]; at[k]+=3; out[w]=ix[i]; out[w+1]=ix[i+1]; out[w+2]=ix[i+2]; } mb.ix=out; return cut; }
async function finishChunks(){ let t=performance.now(); const all=Object.keys(CHM).length; for(const k in CHM){ if(performance.now()-t>120){ bootPart(1-Object.keys(CHM).length/all); await wait(0); t=performance.now(); } const c=CHM[k]; if(!c.m.n&&!c.d.n) continue; const x0=c.cx-CH/2,z0=c.cz-CH/2,cut=c.cz<PULZ&&c.m.n?bySize(c.m,6,.8):null,mp=piecesOf(c.m,cut,x0,z0),dp=piecesOf(c.d,null,x0,z0),main=c.m.n?mkMesh(c.m):null,detail=c.d.n?mkMesh(c.d):null,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; for(const q of [main,detail]) if(q) for(let i=0;i<3;i++){ b[i]=min(b[i],q.b[i]); b[i+3]=max(b[i+3],q.b[i+3]); } if(main) main.pcs=mp; if(detail) detail.pcs=dp; CHUNKS.push({main,detail,b,cx:c.cx,cz:c.cz,h:CH/2,big:c.big}); delete CHM[k]; } }
const frame=(x,y,z,yaw=0,pitch=0,roll=0,s=1)=>M4.trs(new Float32Array(16),x,y,z,yaw,pitch,roll,s);
function withM(mb,M,fn){ const s=mb.M; mb.M=M; fn(mb); mb.M=s; }

const PAVEC={'Old Quay':hex(0xb39a80),'Paddy Flats':hex(0xa9987a),'Tea Hills':hex(0x9a9080),'The Rainforest':hex(0x8d8672),'Fisher Cove':hex(0xbcab8a),'Hornbill Bridge':hex(0xa8a296),'The Shelf':hex(0xa59a86),'Blackstrand':hex(0xb0a48d),'The Long Span':hex(0x9c9689),'Slagside':hex(0x87837b),'Millrow':hex(0x9a8f80),'The Spires':hex(0x9f9c96),'Saltmarket':hex(0xa8967c)};
const sProj=(e,p)=>(p[0]-e.a.x)*e.dx+(p[1]-e.a.z)*e.dz;
function strip(mb,e,p0,s0,p1,s1,q0,t0,q1,t1,n,dy,o,u0,u1){
  for(let k=0;k<=n;k++){ const t=k/n,sl=lerp(s0,s1,t),sr=lerp(t0,t1,t); const yl=edgeY(e,sl)+dy,ml=edgeM,yr=edgeY(e,sr)+dy,mr=edgeM,a=1/sqrt(1+ml*ml),b=1/sqrt(1+mr*mr);
    const i=mb.v(lerp(p0[0],p1[0],t),yl,lerp(p0[1],p1[1],t),-ml*e.dx*a,a,-ml*e.dz*a,o,u0,sl-e.sa); mb.v(lerp(q0[0],q1[0],t),yr,lerp(q0[1],q1[1],t),-mr*e.dx*b,b,-mr*e.dz*b,o,u1,sr-e.sa); if(k){ mb.t(i-2,i-1,i+1); mb.t(i-2,i+1,i); } }
}
function wallStrip(mb,e,p0,s0,p1,s1,n,lo,hi,o,flip){ for(let k=0;k<n;k++){ const t=k/n,r=(k+1)/n,a=[lerp(p0[0],p1[0],t),0,lerp(p0[1],p1[1],t)],b=[lerp(p0[0],p1[0],r),0,lerp(p0[1],p1[1],r)],sa=lerp(s0,s1,t),sb=lerp(s0,s1,r),ya=edgeY(e,sa),yb=edgeY(e,sb);
    const A=[a[0],ya+lo,a[2]],B=[b[0],yb+lo,b[2]],C=[b[0],yb+hi,b[2]],D=[a[0],ya+hi,a[2]]; if(flip) mb.q(B,A,D,C,o,sb,0,sa,hi-lo); else mb.q(A,B,C,D,o,sa,0,sb,hi-lo); } }
function buildStreets(){
  const curb={c:hex(0xb9b1a2)};
  for(const e of EDGES){
    if(e.seg===4||e.seg===5) continue;                      // the lifting leaves are drawn as moving parts
    const mb=mainAt(e.mx,e.mz),A=e.A,B=e.B,n=e.flat?1:max(1,ceil((e.sb-e.sa)/5.5)),cm=round(max(.01,e.sb-e.sa)*100),big=e.kind>=1;
    const road={c:[floor(cm/256)/255,(cm%256)/255,0],m:MAT.ROAD,p:round(e.hw*10),q:e.kind|(big&&e.a.deg>=3?4:0)|(big&&e.b.deg>=3?8:0)};
    const sRA=A.sR,sLA=A.sL,sRB=e.len-B.sL,sLB=e.len-B.sR; strip(mb,e,A.L,sLA,B.R,sLB,A.R,sRA,B.L,sRB,n,0,road,-e.hw,e.hw);
    const pv={c:PAVEC[districtAt(e.mx,e.mz)]||PAVEC.Millrow,m:MAT.PAVE,p:1},sk={c:mulc(pv.c,.72),m:MAT.STONE},oR=[sProj(e,A.Ro),sProj(e,B.Lo)],oL=[sProj(e,A.Lo),sProj(e,B.Ro)];
    strip(mb,e,A.R,sRA,B.L,sRB,A.Ro,oR[0],B.Lo,oR[1],n,CURB,pv,0,e.sw); strip(mb,e,A.Lo,oL[0],B.Ro,oL[1],A.L,sLA,B.R,sLB,n,CURB,pv,e.sw,0);
    wallStrip(mb,e,A.R,sRA,B.L,sRB,n,0,CURB,curb,true); wallStrip(mb,e,A.L,sLA,B.R,sLB,n,0,CURB,curb,false);
    const dn=e.br?-2.3:-1.7; if(e.br){ sk.c=hex(0xc9962b); sk.m=0; } wallStrip(mb,e,A.Ro,oR[0],B.Lo,oR[1],n,dn,CURB,sk,false); wallStrip(mb,e,A.Lo,oL[0],B.Ro,oL[1],n,dn,CURB,sk,true);
  }
  for(const n of NODES) if(n.deg>=3){ const mb=mainAt(n.x,n.z),o={c:[0,0,0],m:MAT.JUNC,q:n.e.some(e=>e.kind>0)?1:0},K=n.poly.length,c=mb.v(n.x,n.y,n.z,0,1,0,o); const id=n.poly.map(p=>mb.v(p[0],n.y,p[1],0,1,0,o)); for(let i=0;i<K;i++) mb.t(c,id[(i+1)%K],id[i]); }
}
function buildDecks(){
  const st={c:hex(0x8b7f70),m:MAT.STONE}, mo={c:[1,1,1],m:MAT.MOSAIC}, wh={c:hex(0x8f8b83),m:MAT.PAVE}, wd={c:hex(0x9a7a55),m:MAT.PLANK};
  for(const e of EDGES){
    const d0=e.ring>=0?degOf(e.a.x,e.a.z):0,d1=e.ring>=0?degOf(e.b.x,e.b.z):0; const D0=round(d0/5)*5%360,D1=round(d1/5)*5%360;
    if(e.ring===0){ const mb=mainAt(e.mx,e.mz),p0=e.A.Ro,p1=e.B.Lo,q0=pol(D0,QR0),q1=pol(D1,QR0),y=2.6+CURB,v=D0*D2R*QR0,w=v+5*D2R*QR0,h=y+6.5;
      const i=mb.v(p0[0],y,p0[1],0,1,0,mo,21.4,v); mb.v(q0[0],y,q0[1],0,1,0,mo,0,v); mb.v(q1[0],y,q1[1],0,1,0,mo,0,w); mb.v(p1[0],y,p1[1],0,1,0,mo,21.4,w); mb.t(i,i+1,i+2); mb.t(i,i+2,i+3);
      mb.q([q0[0],y-h,q0[1]],[q1[0],y-h,q1[1]],[q1[0],y,q1[1]],[q0[0],y,q0[1]],st,v,y-h,w,y);
      if(D1===110||D0===150){ const a=D1===110?q1:p0,b=D1===110?p1:q0; mb.q([a[0],y-h,a[1]],[b[0],y-h,b[1]],[b[0],y,b[1]],[a[0],y,a[1]],st,0,y-h,21,y); } }
    const deck=(r1,y,o,lo,wo)=>{ const mb=mainAt(e.mx,e.mz),p0=e.A.Lo,p1=e.B.Ro,q0=pol(D0,r1),q1=pol(D1,r1),v=D0*D2R*r1,w=v+5*D2R*r1,W=r1-600.5;
      const i=mb.v(q0[0],y,q0[1],0,1,0,o,v,W); mb.v(p0[0],y,p0[1],0,1,0,o,v,0); mb.v(p1[0],y,p1[1],0,1,0,o,w,0); mb.v(q1[0],y,q1[1],0,1,0,o,w,W); mb.t(i,i+1,i+2); mb.t(i,i+2,i+3);
      mb.q([q1[0],lo,q1[1]],[q0[0],lo,q0[1]],[q0[0],y,q0[1]],[q1[0],y,q1[1]],wo,w,lo,v,y); return [p0,p1,q0,q1]; };
    if(e.ring===4&&D0>=155&&D0<200){ const [p0,p1,q0,q1]=deck(650,3+CURB,wh,-7,st); const mb=mainAt(e.mx,e.mz); if(D0===155) mb.q([q0[0],-7,q0[1]],[p0[0],-7,p0[1]],[p0[0],3+CURB,p0[1]],[q0[0],3+CURB,q0[1]],st,0,-7,50,3); if(D1===200) mb.q([p1[0],-7,p1[1]],[q1[0],-7,q1[1]],[q1[0],3+CURB,q1[1]],[p1[0],3+CURB,p1[1]],st,0,-7,50,3); }
    if(e.ring===4&&D0>=65&&D0<110){ const [p0,p1,q0,q1]=deck(612,4+CURB,wd,1.2,{c:hex(0x6b5238),m:MAT.PLANK}); const mb=mainAt(e.mx,e.mz),o={c:hex(0x6b5238),m:MAT.PLANK}; if(D0===65) mb.q([q0[0],1.2,q0[1]],[p0[0],1.2,p0[1]],[p0[0],4+CURB,p0[1]],[q0[0],4+CURB,q0[1]],o,0,0,12,3); if(D1===110) mb.q([p1[0],1.2,p1[1]],[q1[0],1.2,q1[1]],[q1[0],4+CURB,q1[1]],[p1[0],4+CURB,p1[1]],o,0,0,12,3); }
  }
}

// ---------------------------------------------------------------- terrain mesh
const inZone=(x,z,q)=>{ if(q.poly) return myInPoly(x,z,q); const r=len2(x,z),d=degOf(x,z); return r>q.r0&&r<q.r1&&inDeg(d,q.d0,q.d1); };
const ZONES={park:{d0:210,d1:230,r0:450,r1:583},plaza:{d0:270,d1:280,r0:372,r1:432},fair:{d0:80,d1:100,r0:450,r1:583},yard:{d0:186,d1:198.5,r0:450,r1:505},church:{d0:335.6,d1:339.4,r0:450,r1:506},cool:{d0:201.2,d1:208.8,r0:524,r1:583},port:{d0:151,d1:199.2,r0:524,r1:583},wharf:{d0:151,d1:201,r0:600,r1:655},vane:{d0:270.6,d1:279.4,r0:450,r1:505},mast:{d0:12,d1:24,r0:532,r1:576},head:{d0:20,d1:46,r0:602,r1:760},beach:{d0:60,d1:114,r0:600,r1:700}};
const RESV=Object.values(ZONES);
function groundCol(x,z,h,sl){ if(z<PULZ) return pulGround(x,z,h,sl);
  const r=len2(x,z),d=degOf(x,z),n=fbm(x*.02+50,z*.02+20,3),n2=vnoise(x*.11,z*.11); let c;
  const rock=mixc(hex(0x4a3f39),hex(0x6d5a4b),n2), grass=mixc(hex(0x5f7338),hex(0x978f4e),sat(n*1.6-.35+n2*.25));
  if(len2(x-ISL.x,z-ISL.z)<100){ c=mixc(hex(0x342d2b),hex(0x57463b),n2); if(h>40) c=mixc(c,hex(0x7a3a22),smooth(40,56,h)*.8); if(n>.56&&h>8) c=mixc(c,hex(0xb59a3a),smooth(.56,.7,n)*.6); if(h>3&&h<24&&n<.47) c=mixc(c,hex(0x4f5f34),.55); return c; }
  if(isBeach(d)&&r>596) return mixc(hex(0x544b43),hex(0x6b5f52),n2*.7);
  if(h<1.3||r<286) return mixc(hex(0x4c443d),rock,.5);
  const my=myGround(x,z,n2); if(my) c=my; else if(inZone(x,z,ZONES.park)) c=mixc(hex(0x5f7f38),hex(0x84974a),n2); else if(inZone(x,z,ZONES.fair)) c=mixc(hex(0x7f8a48),hex(0xb3a069),n);
  else if(r>603) c=mixc(grass,hex(0x8d7a55),sat(n2*.8)); else { const D=districtAt(x,z); c=D==='The Shelf'?mixc(grass,hex(0x9c8a5a),n2*.5):D==='Slagside'?mixc(hex(0x7d776d),hex(0x645f58),n2):D==='The Spires'?hex(0x949089):D==='Saltmarket'?mixc(hex(0x9d8c74),hex(0x87795f),n2):D==='Millrow'?mixc(hex(0x8c8272),grass,smooth(.45,.6,n)):mixc(hex(0xa2957c),grass,smooth(.5,.65,n)); }
  return mixc(c,rock,smooth(.42,.78,sl));
}
function buildTerrainMesh(){
  const S=CH/HC;
  for(let cj=0;cj*S<HNZ-1;cj++) for(let ci=0;ci*S<HN-1;ci++){
    const i0=ci*S,j0=cj*S,i1=min(HN-1,i0+S),j1=min(HNZ-1,j0+S); let any=false; for(let j=j0;j<=j1&&!any;j++) for(let i=i0;i<=i1;i++) if(HM[j*HN+i]>-9){ any=true; break; } if(!any) continue;
    const mb=mainAt(i0*HC-HALF+1,j0*HC+ZMIN+1),id={};
    const V=(i,j)=>{ const k=j*HN+i; if(id[k]!==undefined) return id[k]; const x=i*HC-HALF,z=j*HC+ZMIN,h=HM[k]; const l=HM[j*HN+max(0,i-1)],r=HM[j*HN+min(HN-1,i+1)],u=HM[max(0,j-1)*HN+i],d=HM[min(HNZ-1,j+1)*HN+i]; const gx=(r-l)/(2*HC),gz=(d-u)/(2*HC),q=1/sqrt(1+gx*gx+gz*gz),sl=sqrt(gx*gx+gz*gz),R_=len2(x,z); return id[k]=mb.v(x,h,z,-gx*q,q,-gz*q,{c:groundCol(x,z,h,sl),m:MAT.GROUND,p:isBeach(degOf(x,z))&&R_>596?1:0},0,0); };
    for(let j=j0;j<j1;j++) for(let i=i0;i<i1;i++){ if(max(HM[j*HN+i],HM[j*HN+i+1],HM[(j+1)*HN+i],HM[(j+1)*HN+i+1])<-9) continue; const a=V(i,j),b=V(i+1,j),c=V(i,j+1),d=V(i+1,j+1); mb.t(a,c,b); mb.t(b,c,d); }
  }
}

// ---------------------------------------------------------------- baked night-light and contact-shadow maps
const LAMPS=[];                                  // {x,z,y,r,c:[r,g,b]}
function bakeMaps(){
  const N=BAKE_W,NZ=BAKE_H,K=N/WORLD,acc=new Float32Array(N*NZ*3),px=new Uint8Array(N*NZ*4);
  const hgt=new Float32Array(N*NZ).fill(-1e3);
  for(const l of LAMPS){ const R_=l.r*K,cx=(l.x+HALF)*K,cz=(l.z+HALF)*K+BAKE_O; for(let j=max(0,floor(cz-R_));j<=min(NZ-1,cz+R_);j++) for(let i=max(0,floor(cx-R_));i<=min(N-1,cx+R_);i++){ const d=len2(i+.5-cx,j+.5-cz)/R_; if(d>=1) continue; let a=1-d; a=a*a*(.55+.45*a); const k=j*N+i; acc[k*3]+=l.c[0]*a; acc[k*3+1]+=l.c[1]*a; acc[k*3+2]+=l.c[2]*a; if(hgt[k]<l.y) hgt[k]=l.y; } }
  for(let k=0;k<N*NZ;k++){ let y=hgt[k]; if(y<-500) y=0; px[k*4]=min(255,sqrt(acc[k*3]/1.6)*255); px[k*4+1]=min(255,sqrt(acc[k*3+1]/1.6)*255); px[k*4+2]=min(255,sqrt(acc[k*3+2]/1.6)*255); px[k*4+3]=clamp((y+10)/80*255,0,255); }
  // spread lamp heights outwards a little so bilinear edges stay sane
  TEX.lamp=mkTex(N,NZ,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,px);
  const M=BAKE_W/2,MZ=BAKE_H/2,MO=BAKE_O/2,Q=M/WORLD; let a=new Float32Array(M*MZ),b=new Float32Array(M*MZ);
  for(const f of BLD){ if(f.doorsOnly) continue; const e=len2(f.hx,f.hz); for(let j=max(0,floor((f.z-e+HALF)*Q+MO));j<=min(MZ-1,(f.z+e+HALF)*Q+MO);j++) for(let i=max(0,floor((f.x-e+HALF)*Q));i<=min(M-1,(f.x+e+HALF)*Q);i++){ const dx=(i+.5)/Q-HALF-f.x,dz=(j-MO+.5)/Q-HALF-f.z; if(abs(dx*f.c-dz*f.s)<f.hx&&abs(dx*f.s+dz*f.c)<f.hz) a[j*M+i]=min(1,.35+(f.h||6)*.035); } }
  for(const t of TREES_AO){ const i=floor((t[0]+HALF)*Q),j=floor((t[1]+HALF)*Q)+MO; for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){ const k=clamp((j+q)*M+i+p,0,M*MZ-1); a[k]=max(a[k],p||q?.28:.5); } }
  for(const rad of [2,2,1]){ for(let j=0;j<MZ;j++){ let s=0; for(let i=-rad;i<M;i++){ if(i+rad<M) s+=a[j*M+i+rad]; if(i-rad-1>=0) s-=a[j*M+i-rad-1]; if(i>=0) b[j*M+i]=s/(2*rad+1); } } for(let i=0;i<M;i++){ let s=0; for(let j=-rad;j<MZ;j++){ if(j+rad<MZ) s+=b[(j+rad)*M+i]; if(j-rad-1>=0) s-=b[(j-rad-1)*M+i]; if(j>=0) a[j*M+i]=s/(2*rad+1); } } }
  const o=new Uint8Array(M*MZ); for(let k=0;k<M*MZ;k++) o[k]=min(255,a[k]*255); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); TEX.ao=mkTex(M,MZ,gl.R8,gl.RED,gl.UNSIGNED_BYTE,o); gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
}
const TREES_AO=[];
