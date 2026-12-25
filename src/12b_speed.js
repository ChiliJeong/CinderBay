// ============================================================ speed: the same picture for less work
// ---- the world's chunks (112 m) are drawn in pieces of 28 m: only pieces in view, and far ones only down to a certain size.
// piecesOf puts a mesh's triangles in order: first by size class (bySize, 21_streets.js), within that by piece. The pieces are numbered
// so that neighbours follow one another, and what is in view then comes out as a few long runs. {n, b: boxes, at: where each piece starts in each class, k: classes}
const PIECE=28, PCS=4, MORT=[0,1,4,5,2,3,6,7,8,9,12,13,10,11,14,15], RUNGAP=900;
const MULTI=(e=>e&&e.multiDrawElementsWEBGL?e:null)(gl.getExtension('WEBGL_multi_draw')), runN=new Int32Array(96), runO=new Int32Array(96); let runs=0;
function piecesOf(mb,cut,x0,z0){ const ni=mb.ni,ix=mb.ix,f=mb.f; if(ni<1800) return null; const C=PCS*PCS,E=cut?[0,cut[0],cut[1],ni]:[0,ni],K=E.length-1,at=new Int32Array(K*C+1),b=new Float32Array(C*6),id=new Uint8Array(ni/3),out=new Uint32Array(ni);
  for(let c=0;c<C;c++) for(let i=0;i<3;i++){ b[c*6+i]=1e9; b[c*6+i+3]=-1e9; }
  for(let i=0;i<ni;i+=3){ const p=ix[i]*8,q=ix[i+1]*8,r=ix[i+2]*8,c=MORT[clamp(floor(((f[p+2]+f[q+2]+f[r+2])/3-z0)/PIECE),0,PCS-1)*PCS+clamp(floor(((f[p]+f[q]+f[r])/3-x0)/PIECE),0,PCS-1)],o=c*6; id[i/3]=c;
    for(let k=0;k<3;k++){ const u=f[p+k],v=f[q+k],w=f[r+k],lo=u<v?(u<w?u:w):v<w?v:w,hi=u>v?(u>w?u:w):v>w?v:w; if(lo<b[o+k]) b[o+k]=lo; if(hi>b[o+k+3]) b[o+k+3]=hi; } }
  let n=0; const w=new Int32Array(C); for(let k=0;k<K;k++){ w.fill(0); for(let i=E[k];i<E[k+1];i+=3) w[id[i/3]]+=3; for(let c=0;c<C;c++){ const m=w[c]; at[k*C+c]=n; w[c]=n; n+=m; } for(let i=E[k];i<E[k+1];i+=3){ const c=id[i/3],q=w[c]; w[c]+=3; out[q]=ix[i]; out[q+1]=ix[i+1]; out[q+2]=ix[i+2]; } }
  at[K*C]=n; mb.ix=out; return {n:C,k:K,b,at,lv:new Uint8Array(C)}; }
// one mesh: pieces nearer than d2 whole, nearer than d1 without the smallest parts, the rest only the big parts; nothing beyond dMax
function drawPieces(m,d2,d1,dMax){ const P=m.pcs; if(!P){ gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES,m.n,m.it,0); GFX.draws++; GFX.tris+=m.n/3; return; }
  const C=P.n,K=P.k,b=P.b,at=P.at,lv=P.lv,x=CAM.x,z=CAM.z; let any=false;
  for(let c=0,o=0;c<C;c++,o+=6){ lv[c]=0; if(b[o]>b[o+3]) continue; const dx=max(0,b[o]-x,x-b[o+3]),dz=max(0,b[o+2]-z,z-b[o+5]),d=dx*dx+dz*dz; if(d>dMax*dMax||!pieceVis(b,o)) continue; lv[c]=d<d2*d2?3:d<d1*d1?2:1; any=true; }
  if(!any) return; runs=0; let e=-1; for(let k=0;k<K;k++) for(let c=0;c<C;c++){ if(lv[c]<=k) continue; const s=at[k*C+c],t=at[k*C+c+1]; if(t<=s) continue; if(e>=0&&s-e<=RUNGAP&&s>=e) runN[runs-1]+=t-e; else if(runs<96){ runO[runs]=s*m.is; runN[runs++]=t-s; } else continue; e=t; }
  if(!runs) return; gl.bindVertexArray(m.vao); GFX.draws++; for(let i=0;i<runs;i++) GFX.tris+=runN[i]/3;
  if(MULTI&&runs>1) MULTI.multiDrawElementsWEBGL(gl.TRIANGLES,runN,0,m.it,runO,0,runs); else for(let i=0;i<runs;i++) gl.drawElements(gl.TRIANGLES,runN[i],m.it,runO[i]); }
function pieceVis(b,o){ for(let i=0;i<24;i+=4){ if(FRU[i]*(FRU[i]>0?b[o+3]:b[o])+FRU[i+1]*(FRU[i+1]>0?b[o+4]:b[o+1])+FRU[i+2]*(FRU[i+2]>0?b[o+5]:b[o+2])+FRU[i+3]<0) return false; } return true; }
// the chunks in view, near ones first: what stands in front then hides what is behind before that is worked out. room: the chunk drawn already
const CHV=[], byNear=(a,b)=>a._d-b._d;
function drawStatic(p,vp,shadow,maxD,detD,fullD,room){ gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uPV,false,vp); CHV.length=0;
  for(const c of CHUNKS){ if(shadow&&c.ns||c===room) continue; const dx=max(0,abs(c.cx-CAM.x)-c.h),dz=max(0,abs(c.cz-CAM.z)-c.h),d=len2(dx,dz); if(!shadow&&d>maxD&&!c.big||!boxVis(c.b)) continue; c._d=d; CHV.push(c); }
  if(!shadow) CHV.sort(byNear);
  for(const c of CHV){ if(c.main&&c.main.n) drawPieces(c.main,fullD,GFX.detail*2.2,1e9); if(c.detail&&c.detail.n&&c._d<detD) drawPieces(c.detail,detD,detD,detD); } }

// ---- lamp posts, trees, plants: what the frame's two or three passes need is gathered first and sent to the graphics card once
const IQ={buf:new Float32Array(8*4000),n:0,T:[],o:[],c:[],m:0,vb:[],vi:0,cap:0};
function instStart(){ IQ.n=IQ.m=0; }
// the squares of a kind's own grid that have something in them, with the heights in each
function instCells(T){ if(T.cl&&T.cln===T.items.length&&T.clg===T.grid.a) return T.cl; const G=T.grid,L=[]; let s=0; for(const o of T.items) if(o.s>s) s=o.s; T.smax=max(1,s);
  for(let k=0;k<G.a.length;k++){ const l=G.a[k]; if(!l||!l.length) continue; let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const o of l){ if(o.s===undefined) continue; if(o.y<y0) y0=o.y; if(o.y>y1) y1=o.y; if(o.x<x0) x0=o.x; if(o.x>x1) x1=o.x; if(o.z<z0) z0=o.z; if(o.z>z1) z1=o.z; } if(y0>y1) continue; const r=T.r*T.smax; L.push({l,x:(x0+x1)/2,y:(y0+y1)/2+T.hy*T.smax/2,z:(z0+z1)/2,f:len2(x1-x0,z1-z0)/2+1,r:len3(x1-x0,y1-y0,z1-z0)/2+r+abs(T.hy*T.smax)+1}); }
  T.cl=L; T.cln=T.items.length; T.clg=G.a; return L; }
function instGather(shadow,rad,cx,cz){ const from=IQ.m,k0=GFX.detail/200;
  for(const k in INST){ const T=INST[k]; if(shadow&&T.noShadow) continue; const far=min(rad,T.far*k0),far2=far*far,lim=T.mesh.cap,hy=T.hy,r=T.r,start=IQ.n; let n=0; if(IQ.buf.length<(start+lim)*8){ const b=new Float32Array(max(IQ.buf.length*2,(start+lim)*8)); b.set(IQ.buf); IQ.buf=b; } const B=IQ.buf;
    for(const c of instCells(T)){ const X=c.x-cx,Z=c.z-cz,R=far+c.f; if(X*X+Z*Z>R*R) continue; let ins=true,out=false; for(let i=0;i<24;i+=4){ const q=FRU[i]*c.x+FRU[i+1]*c.y+FRU[i+2]*c.z+FRU[i+3]; if(q<-c.r){ out=true; break; } if(q<c.r) ins=false; } if(out) continue;
      const l=c.l; for(let j=0;j<l.length;j++){ const o=l[j],dx=o.x-cx,dz=o.z-cz; if(o.gone||dx*dx+dz*dz>far2||n>=lim||!ins&&!sphVis(o.x,o.y+hy*o.s,o.z,r*o.s)) continue; const i=(start+n)*8; B[i]=o.x;B[i+1]=o.y;B[i+2]=o.z;B[i+3]=o.yaw;B[i+4]=o.s;B[i+5]=o.td||0;B[i+6]=o.t||0;B[i+7]=o.tint||0; n++; } }
    if(n){ const m=IQ.m++; IQ.T[m]=T; IQ.o[m]=start; IQ.c[m]=n; IQ.n+=n; } }
  return from; }
function instSend(){ if(!IQ.n) return; if(IQ.cap<IQ.n){ IQ.cap=max(2000,IQ.cap*2,IQ.n); for(let i=0;i<3;i++){ if(!IQ.vb[i]) IQ.vb[i]=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,IQ.vb[i]); gl.bufferData(gl.ARRAY_BUFFER,IQ.cap*32,gl.DYNAMIC_DRAW); } } /* three in turn: never write to one the card may still be drawing from */
  IQ.vi=(IQ.vi+1)%3; gl.bindBuffer(gl.ARRAY_BUFFER,IQ.vb[IQ.vi]); gl.bufferSubData(gl.ARRAY_BUFFER,0,IQ.buf,0,IQ.n*8); }
function instDraw(p,vp,a,b){ if(b<=a) return; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uPV,false,vp); for(let m=a;m<b;m++){ const M=IQ.T[m].mesh,o=IQ.o[m]*32,n=IQ.c[m]; gl.bindVertexArray(M.vao); gl.bindBuffer(gl.ARRAY_BUFFER,IQ.vb[IQ.vi]); gl.vertexAttribPointer(5,4,gl.FLOAT,false,32,o); gl.vertexAttribPointer(6,4,gl.FLOAT,false,32,o+16); gl.drawElementsInstanced(gl.TRIANGLES,M.n,M.it,0,n); GFX.draws++; GFX.tris+=M.n/3*n; } }

// ---- is there any of it in the picture at all? The card is asked (it answers a frame or two later), and what cannot be seen is left out:
// SEE.sea: the sea, and with it the copy of the whole picture the water looks through; SEE.hole: from inside a room, any gap or window to the outside
const askQ=()=>({q:null,wait:false,none:0});
const SEE={sea:askQ(),hole:askQ(),fx:0,fy:0,fz:-1,x:0,y:0,z:0,ch:null};
function askRead(Q){ if(!Q.wait||!Q.q) return; if(gl.getQueryParameter(Q.q,gl.QUERY_RESULT_AVAILABLE)){ Q.wait=false; Q.none=gl.getQueryParameter(Q.q,gl.QUERY_RESULT)?0:Q.none+1; } }
function ask(Q,draw){ if(Q.wait) return draw(); if(!Q.q) Q.q=gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE,Q.q); draw(); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); Q.wait=true; }
function seeStart(){ askRead(SEE.sea); askRead(SEE.hole); const C=CAM,turn=SEE.fx*C.fx+SEE.fy*C.fy+SEE.fz*C.fz,jump=len3(C.x-SEE.x,C.y-SEE.y,C.z-SEE.z); SEE.fx=C.fx; SEE.fy=C.fy; SEE.fz=C.fz; SEE.x=C.x; SEE.y=C.y; SEE.z=C.z;
  if(jump>3||turn<.9999) SEE.sea.none=0; /* turning round, it is drawn anyway: it may be about to come into view, and the answer is two frames old */ if(!INT.on||SEE.ch!==INT.ch||jump>1.5){ SEE.hole.none=0; SEE.ch=INT.on?INT.ch:null; }
  SEE.shut=INT.on&&SEE.hole.none>4&&turn>.9997; }   // and so is the outside: a window may be next
const seaPlane=()=>{ gl.bindVertexArray(waterVAO); gl.drawArrays(gl.TRIANGLES,0,waterVAO.n); }, fullTri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
function askHole(){ gl.colorMask(false,false,false,false); gl.depthMask(false); gl.useProgram(P_.hole.p); gl.bindVertexArray(emptyVAO); ask(SEE.hole,fullTri); gl.colorMask(true,true,true,true); gl.depthMask(true); }
const pondInView=()=>{ for(const P of PONDS) if(P.near&&sphVis(P.x,P.y,P.z,P.r)) return true; return false; };
// smoke fades out where it touches things, for which it needs the picture's depth: only worth it close by
function smokeNear(){ const R=[14,36,60][GFX.quality]**2; for(let i=0,o=0;i<partN;i++,o+=12){ const t=partBuf[o+10]; if(t!==0&&t!==2) continue; const x=partBuf[o]-CAM.x,y=partBuf[o+1]-CAM.y,z=partBuf[o+2]-CAM.z; if(x*x+y*y+z*z<R&&CAM.fx*x+CAM.fy*y+CAM.fz*z>-1) return true; } return false; }

// ---- shaders: all are handed to the graphics driver at once and it works on them while the island is built; then we wait for the rest
const PARC=gl.getExtension('KHR_parallel_shader_compile'), PROGQ=[];
const progReady=P=>!PARC||P.done||gl.getProgramParameter(P.p,PARC.COMPLETION_STATUS_KHR)!==false;
function progsLeft(){ let n=0; for(const P of PROGQ) if(!progReady(P)) n++; return n; }
async function awaitPrograms(){ const all=PROGQ.length||1,t0=performance.now(); for(let n=progsLeft();n&&performance.now()-t0<60000;n=progsLeft()){ setT(el('bootmsg'),`Mixing the paint, ${all-n} of ${all}`); await wait(40); } for(let P;P=PROGQ.shift();){ progDone(P); if(performance.now()-t0>200) await wait(0); } }
// the two that light rooms are left until the title is up (99_main.js), or until you go through a door, whichever comes first
function roomLater(){ if(P_.st) return; P_.st=prog(VS_STATIC,FS_STATIC); P_.in=prog(VS_STATIC,FS_STATIC,'#define INST'); PROGQ.length=0; }
function roomProgs(){ roomLater(); if(!P_.st.done) progDone(P_.st); if(!P_.in.done) progDone(P_.in); }
function roomWarm(){ roomLater(); const t=setInterval(()=>{ if(progReady(P_.st)&&progReady(P_.in)){ clearInterval(t); if(!gl.isContextLost()) roomProgs(); } },300); }

// ---- how finely a car's springs and tyres are worked out: 110 times a second near you; half that is enough for plain traffic that is not close by, for what is far away,
// and for the street while you are in a room (a little under 60, so that at 60 pictures a second it is one step a picture, not two)
function carSteps(c,dt){ const d=len2(c.x-CAM.x,c.z-CAM.z),plain=c.traffic&&c.ai&&!c.lawCar; return max(1,ceil(dt*(c.driver==='player'||d<130&&!(plain&&(d>38||INT.on))?110:58)-.02)); }
