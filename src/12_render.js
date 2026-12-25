// ============================================================ render pipeline
const GFX = {quality:2, scale:1, auto:true, w:0, h:0, samples:4, waterSteps:18, shadow0:2048, shadow1:2048, view:900, detail:190, exposure:.62, sat:1.1, hurt:0, fade:1, draws:0, tris:0};
const CAM = {x:0,y:60,z:400,tx:0,ty:10,tz:0,fov:62*D2R,near:.22,far:3200,V:M4.id(),P:M4.id(),VP:M4.id(),inv:M4.id(),rx:1,ry:0,rz:0,ux:0,uy:1,uz:0,fx:0,fy:0,fz:-1,shake:0};
const P_ = {};                                   // programs
function buildPrograms(){
  // OUTD: for the open air, without the light of rooms and without `discard` (with it a phone's graphics chip cannot skip what is hidden)
  P_.stO=prog(VS_STATIC,FS_STATIC,'#define OUTD'); P_.inO=prog(VS_STATIC,FS_STATIC,'#define INST\n#define OUTD'); P_.dyO=prog(VS_DYN,FS_DYN,'#define OUTD'); P_.hole=prog(VS_FULL,FS_VOID,'#define Z 1.'); P_.seaD=prog(VS_WATER,FS_VOID);
  P_.stD=prog(VS_STATIC,FS_VOID); P_.inD=prog(VS_STATIC,FS_VOID,'#define INST');
  P_.dy=prog(VS_DYN,FS_DYN); P_.dyD=prog(VS_DYN,FS_VOID); P_.sky=prog(VS_FULL,FS_SKY,'#define Z 1.'); P_.water=prog(VS_WATER,FS_WATER);
  P_.pond=prog(VS_POND,FS_POND); P_.flow=prog(VS_FLOW,FS_FLOW); P_.part=prog(VS_PART,FS_PART); P_.rain=prog(VS_RAIN,FS_RAIN); P_.fx=prog(VS_FX,FS_FX); P_.skid=prog(VS_SKID,FS_SKID);
  P_.down=prog(VS_FULL,FS_DOWN,'#define Z 0.'); P_.up=prog(VS_FULL,FS_UP,'#define Z 0.'); P_.fin=prog(VS_FULL,FS_FINAL,'#define Z 0.'); P_.fxaa=prog(VS_FULL,FS_FXAA,'#define Z 0.');
}

// ---------------------------------------------------------------- frame uniforms
const FR = new Float32Array(244), ubo = gl.createBuffer();
// the room the player is standing in: where it is, how it is lit (filled in by 71_interiors.js; hx=0 means outdoors)
const INV = {u:new Float32Array(16), tex:null, black:null};
gl.bindBuffer(gl.UNIFORM_BUFFER,ubo); gl.bufferData(gl.UNIFORM_BUFFER,FR.byteLength,gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER,0,ubo);
const SKY = {sun:[0,1,0],str:1,sunC:[3,2.8,2.4],night:0,ambU:[.6,.7,.9],ambD:[.2,.18,.15],hor:[.6,.7,.8],zen:[.2,.4,.7],glow:[.5,.4,.2],fog:.0011,cloud:.5,wet:0,rain:0,lamp:0,lit:.1,hour:17.6};
const LIGHTS = [];                               // {x,y,z,r, c:[r,g,b], dx,dy,dz, co,ci, pri}
function addLight(x,y,z,r,cr,cg,cb,dx=0,dy=-1,dz=0,co=-2,ci=-1.5,pri=0){ const d=len3(x-CAM.x,y-CAM.y,z-CAM.z); if(d>r+170) return; LIGHTS.push({x,y,z,r,cr,cg,cb,dx,dy,dz,co,ci,s:d-r*.5-pri*60}); }

// ---------------------------------------------------------------- generated textures
let TEX={};
function makeNoise(){
  const N=256, d=new Uint8Array(N*N*4);
  const lat=(per,seed)=>{ const g=new Float32Array(per*per); const f=mulberry(seed); for(let i=0;i<g.length;i++) g[i]=f(); return (x,y)=>{ const xi=floor(x),yi=floor(y); let u=x-xi,v=y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); const a=xi%per,b=(xi+1)%per,c=(yi%per)*per,e=((yi+1)%per)*per; return lerp(lerp(g[c+a],g[c+b],u),lerp(g[e+a],g[e+b],u),v); }; };
  const mk=(base,oct,seed)=>{ const L=[]; for(let i=0;i<oct;i++) L.push(lat(base<<i,seed+i*13)); const o=new Float32Array(N*N); let mn=9,mx=-9; for(let y=0;y<N;y++)for(let x=0;x<N;x++){ let s=0,a=.5; for(let i=0;i<oct;i++){ const p=(base<<i)/N; s+=a*L[i](x*p,y*p); a*=.5; } o[y*N+x]=s; if(s<mn)mn=s; if(s>mx)mx=s; } for(let i=0;i<o.length;i++) o[i]=(o[i]-mn)/(mx-mn); return o; };
  const r=mk(4,5,11), g=mk(8,4,97), f=mulberry(5);
  for(let i=0;i<N*N;i++){ d[i*4]=r[i]*255; d[i*4+1]=g[i]*255; d[i*4+2]=f()*255; d[i*4+3]=255; }
  TEX.noise=mkTex(N,N,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d,{rep:true,mip:true,aniso:4});
  TEX.far1=mkTex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]),{lin:false});   // 'nothing there': as far as the eye can see
  // water slopes from a sum of tiling sine waves
  const W=256, h=new Float32Array(W*W), q=mulberry(77), wv=[]; for(let i=0;i<46;i++){ const k=1+floor(pow(q(),1.6)*13), a=(q()-.5)*2.4+.6; wv.push([round(cos(a)*k),round(sin(a)*k),q()*TAU,1/pow(k,1.15)]); }
  const w=new Uint8Array(W*W*4);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){ let dx=0,dz=0; for(const s of wv){ const c=cos((s[0]*x+s[1]*y)/W*TAU+s[2])*s[3]; dx+=c*s[0]; dz+=c*s[1]; } const i=(y*W+x)*4; w[i]=clamp(128+dx*15,0,255); w[i+1]=clamp(128+dz*15,0,255); w[i+2]=128; w[i+3]=255; }
  TEX.wave=mkTex(W,W,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,w,{rep:true,mip:true,aniso:8});
}

// ---------------------------------------------------------------- targets
const RT = {}, CATT=[gl.COLOR_ATTACHMENT0];
function shadowTarget(s){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,s,s,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D,a,b);
  return {t,f:fbo(null,t),s}; }
function setQuality(q){
  GFX.quality=q; const Q=[{samples:0,waterSteps:0,shadow0:1024,shadow1:1024,view:620,detail:110,cap:1.0e6,crowd:.55},{samples:2,waterSteps:12,shadow0:1536,shadow1:1536,view:800,detail:150,cap:1.7e6,crowd:.8},{samples:4,waterSteps:20,shadow0:2048,shadow1:2048,view:1050,detail:200,cap:2.6e6,crowd:1}][q]; Object.assign(GFX,Q);
  for(const k of ['s0','s1']) if(RT[k]){ gl.deleteFramebuffer(RT[k].f); gl.deleteTexture(RT[k].t); }
  RT.s0=shadowTarget(GFX.shadow0); RT.s1=shadowTarget(GFX.shadow1); SH.far.age=99; RT.w=0;
}
function ensureTargets(){
  const dpr=min(window.devicePixelRatio||1,2), cw=max(2,round(canvas.clientWidth*dpr)), ch=max(2,round(canvas.clientHeight*dpr));
  let k=GFX.scale*min(1,sqrt(GFX.cap/(cw*ch))); const w=max(64,round(cw*k)), h=max(64,round(ch*k));
  if(canvas.width!==w||canvas.height!==h){ canvas.width=w; canvas.height=h; }
  if(RT.w===w&&RT.h===h) return;
  for(const k of ['mc','md']) if(RT[k]) RT.smp?gl.deleteRenderbuffer(RT[k]):gl.deleteTexture(RT[k]); for(const k of ['col','dep','ldr']) if(RT[k]) gl.deleteTexture(RT[k]); for(const k of ['ms','res','ldf']) if(RT[k]) gl.deleteFramebuffer(RT[k]);
  if(RT.bl) for(const b of RT.bl){ gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); }
  RT.w=w; RT.h=h; GFX.w=w; GFX.h=h;
  let smp=GFX.samples; if(smp){ const a=gl.getInternalformatParameter(gl.RENDERBUFFER,HDR[0],gl.SAMPLES), b=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES); smp=min(smp,a&&a.length?a[0]:0,b&&b.length?b[0]:0); }
  RT.smp=smp;
  if(!smp){ RT.mc=mkTex(w,h,...HDR); RT.md=mkTex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{lin:false}); RT.ms=fbo(RT.mc,RT.md); } else {   // no smoothing by samples: straight into a texture, which saves copying it out at the end
  RT.mc=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,RT.mc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,smp,HDR[0],w,h);
  RT.md=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,RT.md); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,smp,gl.DEPTH_COMPONENT24,w,h);
  RT.ms=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,RT.mc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,RT.md); }
  RT.col=mkTex(w,h,...HDR); RT.dep=mkTex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{lin:false}); RT.res=fbo(RT.col,RT.dep);
  RT.ldr=mkTex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE); RT.ldf=fbo(RT.ldr,null);
  RT.bl=[]; let bw=w>>1,bh=h>>1; for(let i=0;i<5&&bw>4&&bh>4;i++){ const t=mkTex(bw,bh,...HDR); RT.bl.push({t,f:fbo(t,null),w:bw,h:bh}); bw>>=1; bh>>=1; }
}

// ---------------------------------------------------------------- frustum helpers
const FRU = new Float32Array(24);
function setFrustum(m){ for(let i=0;i<3;i++) for(let s=0;s<2;s++){ const k=(i*2+s)*4,g=s?-1:1; const a=m[3]+g*m[i],b=m[7]+g*m[4+i],c=m[11]+g*m[8+i],d=m[15]+g*m[12+i],l=1/(len3(a,b,c)||1); FRU[k]=a*l;FRU[k+1]=b*l;FRU[k+2]=c*l;FRU[k+3]=d*l; } }
function boxVis(b){ for(let i=0;i<24;i+=4){ const x=FRU[i]>0?b[3]:b[0],y=FRU[i+1]>0?b[4]:b[1],z=FRU[i+2]>0?b[5]:b[2]; if(FRU[i]*x+FRU[i+1]*y+FRU[i+2]*z+FRU[i+3]<0) return false; } return true; }
function sphVis(x,y,z,r){ for(let i=0;i<24;i+=4) if(FRU[i]*x+FRU[i+1]*y+FRU[i+2]*z+FRU[i+3]<-r) return false; return true; }

// ---------------------------------------------------------------- scene lists filled by the world and the game
const CHUNKS = [];                               // {main, detail, b, cx, cz}
const INST = {};                                 // type -> {mesh, items:[{x,y,z,yaw,s,td,t,tint}], far, grid}
const DYN = [];                                  // per frame: {mesh,bones,nb,pal,lit,fx,dent,mask,flat,x,y,z,r,sh}
const FXL = [];                                  // per frame: {mesh,m,col,mode}

const SH = {near:{m:M4.id(),vp:M4.id()},far:{m:M4.id(),vp:M4.id(),age:99,x:0,z:0},V:M4.id(),P:M4.id(),B:M4.id()};
SH.B.set([.5,0,0,0, 0,.5,0,0, 0,0,.5,0, .5,.5,.5-.00025,1]);
function fitShadow(o,cx,cy,cz,half,res,depth){
  const s=SKY.sun, V=SH.V; M4.look(V,cx+s[0]*depth,cy+s[1]*depth,cz+s[2]*depth,cx,cy,cz,0,abs(s[1])>.98?0:1,abs(s[1])>.98?1:0);
  const tx=2*half/res; V[12]=round(V[12]/tx)*tx; V[13]=round(V[13]/tx)*tx;
  M4.ortho(SH.P,-half,half,-half,half,1,depth*2); M4.mul(o.vp,SH.P,V); M4.mul(o.m,SH.B,o.vp);
}
const ZDENT=new Float32Array(16), ONEP=new Float32Array(32);
function drawDyn(p,vp,shadow,fade){   // fade: only what is part way to vanishing (true) or only what is not (false); undefined: all
  if(!DYN.length) return; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uPV,false,vp);
  for(const o of DYN){ if(fade!==undefined&&(o.fx[2]<1)!==fade||SEE.shut&&!inRoom(o.x,o.z)&&!inObb(o.x,o.z,INT.R,o.r)) continue; if(shadow){ if(o.noSh) continue; const dx=o.x-SH.near.x,dz=o.z-SH.near.z; if(dx*dx+dz*dz>(SH.near.h+o.r)**2) continue; } else if(!sphVis(o.x,o.y,o.z,o.r)) continue;
    gl.uniformMatrix4fv(p.u.uB,false,o.bones,0,o.nb*16); gl.uniform4fv(p.u.uDent,o.dent||ZDENT); gl.uniform1i(p.u.uMask,o.mask|0);
    if(!shadow){ gl.uniform4fv(p.u.uPal,o.pal); gl.uniform4f(p.u.uLit,o.lit[0],o.lit[1],o.lit[2],o.lit[3]); gl.uniform4f(p.u.uFx,o.fx[0],o.fx[1],o.fx[2],o.fx[3]); gl.uniform1i(p.u.uFlat,o.flat?1:0); }
    gl.bindVertexArray(o.mesh.vao); gl.drawElements(gl.TRIANGLES,o.mesh.n,gl.UNSIGNED_INT,0); GFX.draws++; GFX.tris+=o.mesh.n/3; }
}

// ---------------------------------------------------------------- particles + skids buffers
const PARTMAX=2200, partBuf=new Float32Array(PARTMAX*12); let partN=0;
const partVAO=gl.createVertexArray(), partVB=gl.createBuffer(); gl.bindVertexArray(partVAO); gl.bindBuffer(gl.ARRAY_BUFFER,partVB); gl.bufferData(gl.ARRAY_BUFFER,partBuf.byteLength,gl.DYNAMIC_DRAW);
for(let i=0;i<3;i++){ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16); gl.vertexAttribDivisor(i,1); }
const SKMAX=1400, skBuf=new Float32Array(SKMAX*24); let skI=0, skDirty=false, skSent=0, skTop=0;
const skVAO=gl.createVertexArray(), skVB=gl.createBuffer(); gl.bindVertexArray(skVAO); gl.bindBuffer(gl.ARRAY_BUFFER,skVB); gl.bufferData(gl.ARRAY_BUFFER,skBuf.byteLength,gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
// tyre marks: send the card only the new ones, draw only as many as there have ever been
function drawSkids(shut){ if(skDirty){ skDirty=false; gl.bindBuffer(gl.ARRAY_BUFFER,skVB); if(skI<skSent){ gl.bufferSubData(gl.ARRAY_BUFFER,skSent*96,skBuf,skSent*24); skTop=SKMAX; skSent=0; } if(skI>skSent) gl.bufferSubData(gl.ARRAY_BUFFER,skSent*96,skBuf,skSent*24,(skI-skSent)*24); skSent=skI; skTop=max(skTop,skI); }
  if(skTop&&!shut){ gl.useProgram(P_.skid.p); gl.bindVertexArray(skVAO); gl.drawArrays(gl.TRIANGLES,0,skTop*6); } }
const emptyVAO=gl.createVertexArray();
const waterVAO=gl.createVertexArray(); gl.bindVertexArray(waterVAO); { const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); const q=[],n=8,S=3000; for(let i=0;i<n;i++)for(let j=0;j<n;j++){ const a=i/n*2*S-S,c=j/n*2*S-S,d=2*S/n; q.push(a,c,a,c+d,a+d,c+d,a,c,a+d,c+d,a+d,c); } gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); waterVAO.n=n*n*6; }
gl.bindVertexArray(null);

// ---------------------------------------------------------------- camera matrices
function camUpdate(){
  const C=CAM; M4.look(C.V,C.x,C.y,C.z,C.tx,C.ty,C.tz,C.roll?sin(C.roll):0,1,0); { const asp=GFX.w/GFX.h||1.6; M4.persp(C.P,asp<1?2*Math.atan(Math.tan(C.fov/2)*(.5+.5/asp)):C.fov,asp,C.near,C.far); } M4.mul(C.VP,C.P,C.V); M4.inv(C.inv,C.VP);
  C.rx=C.V[0];C.ry=C.V[4];C.rz=C.V[8];C.ux=C.V[1];C.uy=C.V[5];C.uz=C.V[9];C.fx=-C.V[2];C.fy=-C.V[6];C.fz=-C.V[10];
}
function project(x,y,z){ const m=CAM.VP,w=m[3]*x+m[7]*y+m[11]*z+m[15]; if(w<=.1) return null; return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5,w]; }

let frameNo=0;
function renderFrame(time,focus){
  frameNo++; GFX.draws=0; GFX.tris=0; ensureTargets(); camUpdate(); seeStart(); const shut=SEE.shut;   // shut: in a room with nothing of the outside in the picture
  const S=SKY,w=RT.w,h=RT.h;
  LIGHTS.sort((a,b)=>a.s-b.s); const nl=min(LIGHTS.length,GFX.quality===0?4:GFX.quality===1?7:MAXL);
  // --- shadows
  const nh=SH.near.h=GFX.quality?44:38; const fx=focus.x+CAM.fx*nh*.45, fz=focus.z+CAM.fz*nh*.45; SH.near.x=fx; SH.near.z=fz;
  fitShadow(SH.near,fx,focus.y,fz,nh,GFX.shadow0,130);
  const far=SH.far; far.age++; const cfx=CAM.x+CAM.fx*90, cfz=CAM.z+CAM.fz*90;
  if(shut) far.age=99; const doFar=!shut&&(far.age>30||len2(far.x-cfx,far.z-cfz)>38);
  if(doFar){ far.age=0; far.x=cfx; far.z=cfz; fitShadow(far,cfx,focus.y*.6,cfz,230,GFX.shadow1,420); }
  FR.set(CAM.VP,0); FR.set(CAM.inv,16); FR.set(SH.near.m,32); FR.set(far.m,48);
  FR.set([CAM.x,CAM.y,CAM.z,time, S.sun[0],S.sun[1],S.sun[2],S.str, ...S.sunC,S.night, ...S.ambU,S.wet, ...S.ambD,S.rain, ...S.hor,S.fog, ...S.zen,S.cloud, ...S.glow,S.lit, S.lamp,S.hour,CAM.near,CAM.far, w,h,1/w,1/h, nl,0,0,2e-5],64);
  for(let i=0;i<nl;i++){ const l=LIGHTS[i]; FR.set([l.x,l.y,l.z,l.r],108+i*4); FR.set([l.cr,l.cg,l.cb,l.co],148+i*4); FR.set([l.dx,l.dy,l.dz,l.ci],188+i*4); }
  LIGHTS.length=0; FR.set(INV.u,228);
  gl.bindBuffer(gl.UNIFORM_BUFFER,ubo); gl.bufferSubData(gl.UNIFORM_BUFFER,0,FR);
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
  bindTex(0,null); bindTex(1,null); bindTex(6,null); bindTex(7,null); bindTex(9,null); bindTex(2,TEX.lamp); bindTex(3,TEX.noise); bindTex(4,TEX.atlas); bindTex(5,TEX.ao); bindTex(8,TEX.wave); if(!INV.black) INV.black=mkTex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4),{lin:false}); bindTex(10,INV.tex||INV.black);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.2,4);
  instStart(); let i0=0,i1=0,i2=0; if(!shut){ if(doFar){ setFrustum(far.vp); instGather(true,GFX.quality===2?230:120,far.x,far.z); } i0=IQ.m; setFrustum(SH.near.vp); instGather(true,64,fx,fz); i1=IQ.m; setFrustum(CAM.VP); instGather(false,9e9,CAM.x,CAM.z); i2=IQ.m; instSend(); }
  if(doFar){ gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s1.f); gl.viewport(0,0,RT.s1.s,RT.s1.s); gl.clear(gl.DEPTH_BUFFER_BIT); setFrustum(far.vp); drawStatic(P_.stD,far.vp,true,9e9,0,0); instDraw(P_.inD,far.vp,0,i0); }
  if(!shut){ gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s0.f); gl.viewport(0,0,RT.s0.s,RT.s0.s); gl.clear(gl.DEPTH_BUFFER_BIT); setFrustum(SH.near.vp); drawStatic(P_.stD,SH.near.vp,true,9e9,[16,40,90][GFX.quality],80); instDraw(P_.inD,SH.near.vp,i0,i1); drawDyn(P_.dyD,SH.near.vp,true); }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // --- opaque (colour is cleared as well: a phone's chip would otherwise fetch the old picture first)
  bindTex(0,RT.s0.t); bindTex(1,RT.s1.t);
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms); gl.viewport(0,0,w,h); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); setFrustum(CAM.VP);
  if(INT.on) roomProgs(); if(INT.on){ drawDyn(P_.dy,CAM.VP,false); gl.useProgram(P_.st.p); gl.uniformMatrix4fv(P_.st.u.uPV,false,CAM.VP); if(INT.ch&&INT.ch.main.n) drawPieces(INT.ch.main); askHole(); } else { drawDyn(P_.dyO,CAM.VP,false,false); drawDyn(P_.dy,CAM.VP,false,true); }
  if(!shut){ drawStatic(INT.on?P_.st:P_.stO,CAM.VP,false,GFX.view,GFX.detail,GFX.detail,INT.on?INT.ch:null); instDraw(INT.on?P_.in:P_.inO,CAM.VP,i1,i2); }
  gl.disable(gl.CULL_FACE); gl.depthMask(false); if(!shut){ gl.useProgram(P_.sky.p); gl.bindVertexArray(emptyVAO); gl.drawArrays(gl.TRIANGLES,0,3); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); drawSkids(shut);
  gl.disable(gl.BLEND);
  // --- the sea, if any of it can be seen, with a copy of the picture so far for it to look through; ponds and smoke close by need the copy too
  const copy=bits=>{ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.res); gl.blitFramebuffer(0,0,w,h,0,0,w,h,bits,gl.NEAREST); };
  const sea=!shut&&SEE.sea.none<3,pond=!shut&&pondInView(),smoke=smokeNear(); GFX.sea=sea; if(sea||pond||smoke){ copy(sea||pond?gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT:gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms); }
  bindTex(6,RT.col); bindTex(7,sea||pond||smoke?RT.dep:TEX.far1);
  if(sea){ gl.depthMask(true); gl.useProgram(P_.water.p); gl.uniform1i(P_.water.u.uSteps,GFX.waterSteps); ask(SEE.sea,seaPlane); } else if(!shut){ gl.colorMask(false,false,false,false); gl.useProgram(P_.seaD.p); ask(SEE.sea,seaPlane); gl.colorMask(true,true,true,true); }
  if(pond){ gl.depthMask(true); drawPonds(); }
  // --- blended effects
  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  if(FXL.length){ const p=P_.fx; gl.useProgram(p.p); for(const f of FXL){ gl.uniformMatrix4fv(p.u.uM,false,f.m); gl.uniform4f(p.u.uCol,f.col[0],f.col[1],f.col[2],f.col[3]); gl.uniform1i(p.u.uMode,f.mode); gl.bindVertexArray(f.mesh.vao); gl.drawElements(gl.TRIANGLES,f.mesh.n,gl.UNSIGNED_INT,0); GFX.draws++; } }
  drawFlows();
  if(partN){ gl.bindBuffer(gl.ARRAY_BUFFER,partVB); gl.bufferSubData(gl.ARRAY_BUFFER,0,partBuf,0,partN*12); const p=P_.part; gl.useProgram(p.p); gl.uniform3f(p.u.uCR,CAM.rx,CAM.ry,CAM.rz); gl.uniform3f(p.u.uCU,CAM.ux,CAM.uy,CAM.uz); gl.bindVertexArray(partVAO); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,partN); }
  if(S.rain>.02){ gl.useProgram(P_.rain.p); gl.uniform3f(P_.rain.u.uCR,CAM.rx,CAM.ry,CAM.rz); gl.bindVertexArray(emptyVAO); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,round(2600*min(1,S.rain)*(GFX.quality*.35+.3))); }
  // --- resolve + bloom + final
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); bindTex(6,null); bindTex(7,null); const pic=RT.smp?RT.col:RT.mc; if(RT.smp) copy(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms); gl.invalidateFramebuffer(gl.FRAMEBUFFER,RT.smp?[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]:[gl.DEPTH_ATTACHMENT]); gl.bindVertexArray(emptyVAO);   // done with the big buffers: they need not be kept
  let src=pic,sw=w,sh=h; gl.useProgram(P_.down.p);
  RT.bl.forEach((b,i)=>{ bindTex(6,src); gl.bindFramebuffer(gl.FRAMEBUFFER,b.f); gl.invalidateFramebuffer(gl.FRAMEBUFFER,CATT); gl.viewport(0,0,b.w,b.h); gl.uniform3f(P_.down.u.uK,1/sw,1/sh,i?0:1.35/GFX.exposure*.62); gl.drawArrays(gl.TRIANGLES,0,3); src=b.t; sw=b.w; sh=b.h; });
  gl.useProgram(P_.up.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE);
  for(let i=RT.bl.length-1;i>0;i--){ const a=RT.bl[i],b=RT.bl[i-1]; bindTex(6,a.t); gl.bindFramebuffer(gl.FRAMEBUFFER,b.f); gl.viewport(0,0,b.w,b.h); gl.uniform3f(P_.up.u.uK,1/a.w,1/a.h,.82); gl.drawArrays(gl.TRIANGLES,0,3); }
  gl.disable(gl.BLEND); const aa=RT.smp===0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,aa?RT.ldf:null); if(aa) gl.invalidateFramebuffer(gl.FRAMEBUFFER,CATT); gl.viewport(0,0,w,h); bindTex(6,pic); bindTex(9,RT.bl[0].t); gl.useProgram(P_.fin.p); gl.uniform4f(P_.fin.u.uP,GFX.exposure,.085,GFX.sat,time%10); gl.uniform4f(P_.fin.u.uQ,GFX.hurt,GFX.fade,0,0); gl.drawArrays(gl.TRIANGLES,0,3);
  if(aa){ gl.bindFramebuffer(gl.FRAMEBUFFER,null); bindTex(6,RT.ldr); gl.useProgram(P_.fxaa.p); gl.uniform3f(P_.fxaa.u.uK,1/w,1/h,0); gl.drawArrays(gl.TRIANGLES,0,3); }
  DYN.length=0; FXL.length=0;
}

// ---------------------------------------------------------------- sky through the day.  hour: zenith, horizon, sun, ambient up, ambient down, glow, exposure
const DAY=[
 [0,  [.010,.017,.040],[.030,.040,.070],[.16,.22,.36],[.055,.075,.130],[.030,.030,.040],[.02,.03,.05],1.18],
 [4.6,[.014,.024,.055],[.055,.060,.095],[.14,.19,.32],[.060,.080,.135],[.034,.032,.042],[.03,.03,.05],1.12],
 [5.8,[.07,.13,.26],[.62,.36,.26],[1.2,.55,.22],[.22,.24,.34],[.12,.09,.09],[.9,.35,.10],.86],
 [7.2,[.13,.28,.50],[.74,.62,.48],[3.0,2.0,1.15],[.42,.50,.64],[.24,.19,.15],[.7,.40,.16],.66],
 [10, [.13,.34,.64],[.58,.70,.76],[3.9,3.4,2.7],[.56,.72,.92],[.34,.29,.23],[.35,.28,.18],.54],
 [13, [.11,.33,.66],[.56,.70,.78],[4.2,3.8,3.1],[.60,.77,.98],[.37,.32,.25],[.25,.22,.16],.51],
 [16.4,[.13,.33,.60],[.72,.68,.60],[4.1,3.1,2.0],[.56,.66,.82],[.35,.28,.21],[.65,.42,.18],.55],
 [18.4,[.15,.27,.46],[1.02,.60,.32],[3.7,1.9,.78],[.48,.48,.60],[.30,.21,.16],[1.35,.60,.18],.62],
 [19.6,[.12,.17,.34],[1.00,.40,.22],[1.5,.55,.20],[.30,.28,.42],[.17,.11,.11],[1.4,.42,.10],.80],
 [20.5,[.045,.075,.18],[.34,.18,.20],[.12,.10,.16],[.13,.15,.27],[.07,.055,.075],[.30,.10,.08],1.02],
 [21.6,[.014,.024,.058],[.050,.055,.095],[.14,.19,.32],[.062,.082,.145],[.034,.033,.044],[.03,.03,.05],1.14],
 [24, [.010,.017,.040],[.030,.040,.070],[.16,.22,.36],[.055,.075,.130],[.030,.030,.040],[.02,.03,.05],1.18]];
const WX = {cloud:.34,rain:0,wet:0,fog:0,tCloud:.34,tRain:0,tFog:0,timer:300};
function updateSky(hour){
  const S=SKY; S.hour=hour; let i=0; while(i<DAY.length-2&&DAY[i+1][0]<=hour) i++; const a=DAY[i],b=DAY[i+1],t=sat((hour-a[0])/(b[0]-a[0])); const mx=k=>mixc(a[k],b[k],t);
  const el=(hour-5.6)/(19.9-5.6), day=el>0&&el<1;
  if(day){ const g=round(el*PI*260)/260, e=sin(g); const x=cos(g),y=max(.045,e*.92),z=.42,l=1/len3(x,y,z); S.sun=[x*l,y*l,z*l]; } else { const m=((hour+24-19.9)%24)/(9.7), g=round(clamp(m,.02,.98)*PI*200)/200; const x=cos(g),y=sin(g)*.8+.25,z=-.38,l=1/len3(x,y,z); S.sun=[x*l,y*l,z*l]; }
  const gate=day?smooth(0,.035,min(el,1-el)):smooth(0,.6,min((hour+24-19.9)%24,(5.6-hour+24)%24)); const ov=WX.cloud>.6?(WX.cloud-.6)/.4:0, cl=1-ov*.86;
  S.night=hour<12?1-smooth(5,6.6,hour):smooth(19.3,21,hour); const gray=c=>{ const l=c[0]*.3+c[1]*.5+c[2]*.2; return mixc(c,[l*.92,l*.98,l*1.02],ov*.85); };
  S.zen=mulc(gray(mx(1)),1-ov*.35); S.hor=gray(mx(2)).map(v=>v*(1-ov*.28)); S.sunC=mx(3).map(v=>v*gate*cl); S.ambU=gray(mx(4)).map(v=>v*(1-ov*.12)); S.ambD=mx(5); S.glow=mx(6).map(v=>v*cl);
  S.cloud=WX.cloud; S.rain=WX.rain; S.wet=WX.wet; S.fog=.00105+WX.fog*.0052+ov*.0006; S.str=1-ov*.6;
  S.lamp=hour<12?1-smooth(5.6,6.8,hour):smooth(18.6,19.7,hour); if(ov>.6) S.lamp=max(S.lamp,(ov-.6)*1.5);
  S.lit=hour<12?lerp(.17,.07,smooth(0,4,hour))*(1-smooth(6,8,hour))+.03:smooth(17.6,20.4,hour)*.44-smooth(22,24,hour)*.27+.03;
  GFX.exposure=lerp(a[7],b[7],t)*(1+ov*.22);
}
function updateWeather(dt){
  const W=WX; skyClock(dt); W.timer-=dt; if(W.timer<0) skyNext(W); // what comes is rolled a day ahead, so the Weather app can tell you (91c_sky.js)
  W.cloud=approach(W.cloud,W.tCloud,dt*.02); W.rain=approach(W.rain,W.cloud>.8?W.tRain:0,dt*.06); W.fog=approach(W.fog,W.tFog,dt*.02); W.wet=approach(W.wet,W.rain>.1?1:0,dt*(W.rain>.1?.05:.012));
}
