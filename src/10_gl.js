// ============================================================ WebGL2 core: context, meshes, programs
const canvas = el('gl');
const gl = canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});
if(!gl){ el('boot').classList.add('dead'); el('bootmsg').textContent='This game needs WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari with hardware acceleration switched on.'; throw new Error('no webgl2'); }
const extF = gl.getExtension('EXT_color_buffer_float'), extH = extF||gl.getExtension('EXT_color_buffer_half_float');
const extAniso = gl.getExtension('EXT_texture_filter_anisotropic');
const HDR = extF ? [gl.R11F_G11F_B10F,gl.RGB,gl.HALF_FLOAT] : extH ? [gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT] : [gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];

// material ids shared with the shaders
const MAT = {PLAIN:0,FACADE:1,SIGN:2,ROAD:3,PAVE:4,LAMP:5,LEAF:6,GROUND:7,GLOSS:8,TILE:9,MOSAIC:10,GLOW:11,BOX:12,JUNC:13,BLINK:14,STONE:15,PLANK:16,LAVA:17,POOL:18,WINDOW:19,SCREEN:20,CARPET:21,FLOOR:22,
  PAINT:64,PAINT2:65,GLASS:66,HEAD:67,TAIL:68,BEACA:69,BEACB:70,CHROME:71,RUBBER:72,NEON:73,DECAL:74,PAL:80};

// ---------------------------------------------------------------- mesh builder (32 byte vertices)
class MB{
  constructor(cap=1024){ this.n=0; this.ni=0; this.ix=new Uint32Array(cap*2); this.M=null; this.bone=0; this._a(cap); }
  _a(c){ const b=new ArrayBuffer(c*32), u=new Uint8Array(b); if(this.u8) u.set(this.u8); this.u8=u; this.i8=new Int8Array(b); this.f=new Float32Array(b); this.cap=c; }
  v(x,y,z,nx,ny,nz,o,u=0,w=0){
    if(this.n>=this.cap) this._a(this.cap*2);
    const M=this.M;
    if(M){ const X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],Z=M[2]*x+M[6]*y+M[10]*z+M[14];
      const A=M[0]*nx+M[4]*ny+M[8]*nz,B=M[1]*nx+M[5]*ny+M[9]*nz,C=M[2]*nx+M[6]*ny+M[10]*nz,l=1/(len3(A,B,C)||1); x=X;y=Y;z=Z;nx=A*l;ny=B*l;nz=C*l; }
    const i=this.n*8,b=i*4,f=this.f,c=o.c,u8=this.u8,i8=this.i8;
    f[i]=x;f[i+1]=y;f[i+2]=z;f[i+5]=u;f[i+6]=w;
    i8[b+12]=nx*127;i8[b+13]=ny*127;i8[b+14]=nz*127;i8[b+15]=this.bone;
    u8[b+16]=c[0]*255;u8[b+17]=c[1]*255;u8[b+18]=c[2]*255;u8[b+19]=(o.a||0)*255;
    u8[b+28]=o.m|0;u8[b+29]=o.s|0;u8[b+30]=o.p|0;u8[b+31]=o.q|0;
    return this.n++;
  }
  t(a,b,c){ if(this.ni+3>this.ix.length){ const n=new Uint32Array(this.ix.length*2); n.set(this.ix); this.ix=n; } this.ix[this.ni++]=a;this.ix[this.ni++]=b;this.ix[this.ni++]=c; }
  // quad: bottom-left, bottom-right, top-right, top-left seen from outside
  q(a,b,c,d,o,u0=0,v0=0,u1=1,v1=1){ if(this.G&&o.t){ const G=this.G; G.M=this.M; G.bone=this.bone; return G.q(a,b,c,d,o,u0,v0,u1,v1); }
    const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2]; let fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2];
    let nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx,l=len3(nx,ny,nz);
    if(l<1e-9){ fx=d[0]-a[0];fy=d[1]-a[1];fz=d[2]-a[2]; nx=ey*fz-ez*fy;ny=ez*fx-ex*fz;nz=ex*fy-ey*fx;l=len3(nx,ny,nz)||1; }
    nx/=l;ny/=l;nz/=l;
    const i=this.v(a[0],a[1],a[2],nx,ny,nz,o,u0,v0); this.v(b[0],b[1],b[2],nx,ny,nz,o,u1,v0); this.v(c[0],c[1],c[2],nx,ny,nz,o,u1,v1); this.v(d[0],d[1],d[2],nx,ny,nz,o,u0,v1);
    this.t(i,i+1,i+2); this.t(i,i+2,i+3);
  }
  tri(a,b,c,o,ua=[0,0],ub=[1,0],uc=[0,1]){ if(this.G&&o.t){ const G=this.G; G.M=this.M; G.bone=this.bone; return G.tri(a,b,c,o,ua,ub,uc); }
    const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2];
    let nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx; const l=len3(nx,ny,nz)||1; nx/=l;ny/=l;nz/=l;
    const i=this.v(a[0],a[1],a[2],nx,ny,nz,o,ua[0],ua[1]); this.v(b[0],b[1],b[2],nx,ny,nz,o,ub[0],ub[1]); this.v(c[0],c[1],c[2],nx,ny,nz,o,uc[0],uc[1]); this.t(i,i+1,i+2);
  }
  // box by centre x/z and y range. faces bitmask: 1 +z, 2 -z, 4 +x, 8 -x, 16 top, 32 bottom
  box(x,y0,z,hx,h,hz,o,yaw=0,faces=31,top=null){ if(this.G&&o.t){ const G=this.G; G.M=this.M; G.bone=this.bone; return G.box(x,y0,z,hx,h,hz,o,yaw,faces,top); }
    const c=cos(yaw),s=sin(yaw),y1=y0+h, P=(lx,y,lz)=>[x+lx*c+lz*s,y,z-lx*s+lz*c];
    const a=P(-hx,y0,hz),b=P(hx,y0,hz),d=P(hx,y0,-hz),e=P(-hx,y0,-hz), A=P(-hx,y1,hz),B=P(hx,y1,hz),D=P(hx,y1,-hz),E=P(-hx,y1,-hz);
    const w=hx*2,l=hz*2;
    if(faces&1) this.q(a,b,B,A,o,0,0,w,h); if(faces&2) this.q(d,e,E,D,o,0,0,w,h);
    if(faces&4) this.q(b,d,D,B,o,0,0,l,h); if(faces&8) this.q(e,a,A,E,o,0,0,l,h);
    if(faces&16) this.q(A,B,D,E,top||o,0,0,w,l); if(faces&32) this.q(e,d,b,a,o,0,0,w,l);
  }
  // vertical (tapered) cylinder
  cyl(x,y0,z,r0,r1,h,n,o,cap=true,capO=null){ if(this.G&&o.t){ const G=this.G; G.M=this.M; G.bone=this.bone; return G.cyl(x,y0,z,r0,r1,h,n,o,cap,capO); }
    let i0=-1; const y1=y0+h, sl=(r0-r1)/(h||1);
    for(let i=0;i<=n;i++){ const a=i/n*TAU,c=cos(a),s=sin(a),l=1/sqrt(1+sl*sl); const k=this.v(x+c*r0,y0,z+s*r0,c*l,sl*l,s*l,o,i/n*TAU*max(r0,r1),0); this.v(x+c*r1,y1,z+s*r1,c*l,sl*l,s*l,o,i/n*TAU*max(r0,r1),h); if(i>0){ this.t(k-2,k-1,k+1); this.t(k-2,k+1,k); } if(i===0)i0=k; }
    if(cap&&r1>.001){ const q=capO||o,m=this.v(x,y1,z,0,1,0,q); let p=-1; for(let i=0;i<=n;i++){ const a=i/n*TAU; const k=this.v(x+cos(a)*r1,y1,z+sin(a)*r1,0,1,0,q); if(p>=0) this.t(m,k,p); p=k; } }
  }
  // tube between two points
  tube(a,b,r,n,o,r1=r){ if(this.G&&o.t){ const G=this.G; G.M=this.M; G.bone=this.bone; return G.tube(a,b,r,n,o,r1); }
    let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]; const L=len3(dx,dy,dz)||1; dx/=L;dy/=L;dz/=L;
    let ux=abs(dy)<.9?0:1,uy=abs(dy)<.9?1:0,uz=0; let px=uy*dz-uz*dy,py=uz*dx-ux*dz,pz=ux*dy-uy*dx; const l=1/len3(px,py,pz); px*=l;py*=l;pz*=l;
    const qx=dy*pz-dz*py,qy=dz*px-dx*pz,qz=dx*py-dy*px;
    for(let i=0;i<=n;i++){ const t=i/n*TAU,c=cos(t),s=sin(t),nx=px*c+qx*s,ny=py*c+qy*s,nz=pz*c+qz*s;
      const k=this.v(a[0]+nx*r,a[1]+ny*r,a[2]+nz*r,nx,ny,nz,o,i/n,0); this.v(b[0]+nx*r1,b[1]+ny*r1,b[2]+nz*r1,nx,ny,nz,o,i/n,L); if(i>0){ this.t(k-2,k,k+1); this.t(k-2,k+1,k-1); } }
  }
  // lumpy ellipsoid for leaves and rocks
  blob(x,y,z,rx,ry,rz,o,seed=1,rough=.25,det=1,soft=.7){ if(this.G&&o.t){ const G=this.G; G.M=this.M; G.bone=this.bone; return G.blob(x,y,z,rx,ry,rz,o,seed,rough,det,soft); }
    const g=ICO[det], base=[];
    for(const p of g.v){ const k=1+rough*(hash2(round(p[0]*50)+seed*7,round(p[1]*50)*3+round(p[2]*50)*5+seed)*2-1); base.push([x+p[0]*rx*k,y+p[1]*ry*k,z+p[2]*rz*k]); }
    for(const f of g.f){ const a=base[f[0]],b=base[f[1]],c=base[f[2]];
      const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2]; let nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx; const l=len3(nx,ny,nz)||1; nx/=l;ny/=l;nz/=l;
      let i=0; for(const q of f){ const p=g.v[q],P=base[q]; const X=lerp(nx,p[0],soft),Y=lerp(ny,p[1],soft),Z=lerp(nz,p[2],soft),m=1/(len3(X,Y,Z)||1); i=this.v(P[0],P[1],P[2],X*m,Y*m,Z*m,o,0,(p[1]+1)*.5); } this.t(i-2,i-1,i); }
  }
  add(mb,M){ const s=this.M; this.M=M; const b=this.n; for(let i=0;i<mb.n;i++){ const j=i*8,k=j*4,u=mb.u8; const c=[u[k+16]/255,u[k+17]/255,u[k+18]/255];
      this.v(mb.f[j],mb.f[j+1],mb.f[j+2],mb.i8[k+12]/127,mb.i8[k+13]/127,mb.i8[k+14]/127,{c,a:u[k+19]/255,m:u[k+28],s:u[k+29],p:u[k+30],q:u[k+31]},mb.f[j+5],mb.f[j+6]); }
    for(let i=0;i<mb.ni;i+=3) this.t(b+mb.ix[i],b+mb.ix[i+1],b+mb.ix[i+2]); this.M=s; }
}
const ICO = (()=>{ const t=(1+sqrt(5))/2, nrm=p=>{const l=1/len3(...p);return p.map(v=>v*l);};
  let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nrm);
  let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const out=[{v,f}];
  for(let k=0;k<2;k++){ v=v.slice(); const mid={}, g=[]; const m=(a,b)=>{const q=a<b?a+'_'+b:b+'_'+a; if(mid[q]===undefined){ mid[q]=v.length; v.push(nrm([(v[a][0]+v[b][0])/2,(v[a][1]+v[b][1])/2,(v[a][2]+v[b][2])/2])); } return mid[q];};
    for(const [a,b,c] of f){ const x=m(a,b),y=m(b,c),z=m(c,a); g.push([a,x,z],[b,y,x],[c,z,y],[x,y,z]); } f=g; out.push({v,f}); }
  return out; })();

function mkMesh(mb,instCap=0){
  const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,mb.u8.subarray(0,mb.n*32),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,32,16);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,20);
  gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4,4,gl.UNSIGNED_BYTE,32,28);
  const ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); const small=mb.n<65535,ix=mb.ix.subarray(0,mb.ni); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,small?new Uint16Array(ix):ix,gl.STATIC_DRAW);   // it: how the indices are stored (two bytes each if that will do), is: bytes each
  let inst=null;
  if(instCap){ inst=gl.createBuffer(); /* where the instances are read from is set when they are drawn (instDraw, 12b_speed.js) */ gl.bindBuffer(gl.ARRAY_BUFFER,inst); gl.bufferData(gl.ARRAY_BUFFER,32,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5,4,gl.FLOAT,false,32,0); gl.vertexAttribDivisor(5,1);
    gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6,4,gl.FLOAT,false,32,16); gl.vertexAttribDivisor(6,1); }
  gl.bindVertexArray(null);
  const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; for(let i=0;i<mb.n;i++) for(let k=0;k<3;k++){ const q=mb.f[i*8+k]; if(q<b[k])b[k]=q; if(q>b[k+3])b[k+3]=q; }
  return {vao,n:mb.ni,it:small?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,is:small?2:4,inst,cap:instCap,b,verts:mb.n,vb,ib};
}
function freeMesh(m){ if(!m) return; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); if(m.inst) gl.deleteBuffer(m.inst); m.n=0; }

// ---------------------------------------------------------------- textures, targets, programs
function mkTex(w,h,ifmt,fmt,type,data=null,{lin=true,rep=false,mip=false,aniso=0}={}){
  const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
  if(data instanceof HTMLCanvasElement) gl.texImage2D(gl.TEXTURE_2D,0,ifmt,fmt,type,data); else gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:lin?gl.LINEAR:gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);
  if(mip) gl.generateMipmap(gl.TEXTURE_2D);
  if(aniso&&extAniso) gl.texParameterf(gl.TEXTURE_2D,extAniso.TEXTURE_MAX_ANISOTROPY_EXT,aniso);
  return t;
}
const UNITS = {uT0:0,uT1:1,uLampT:2,uNoiseT:3,uAtlas:4,uAoT:5,uSceneT:6,uDepthT:7,uWaveT:8,uBloomT:9,uInT:10};
const SAMPLER_FIX = [];
// hands a program to the driver; it is only looked at (progDone) when all of them are there, or when it is first needed
function prog(vs,fs,defs=''){ const src=[vs,fs].map(t=>'#version 300 es\n'+defs+'\n'+t), mk=(ty,t)=>{ const s=gl.createShader(ty); gl.shaderSource(s,t); gl.compileShader(s); return s; };
  const p=gl.createProgram(), sh=[mk(gl.VERTEX_SHADER,src[0]),mk(gl.FRAGMENT_SHADER,src[1])]; for(const s of sh) gl.attachShader(p,s); gl.linkProgram(p); const P={p,u:null,sh,src,done:false}; PROGQ.push(P); return P; }
function progDone(P){ if(P.done) return P; P.done=true; const p=P.p;
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()){ P.sh.forEach((s,i)=>{ if(gl.getShaderParameter(s,gl.COMPILE_STATUS)) return; const log=gl.getShaderInfoLog(s)||'', m=/ERROR: \d+:(\d+)/.exec(log), L=P.src[i].split('\n'), k=m?+m[1]:1;
      console.error('SHADER '+log+'\n'+L.slice(max(0,k-4),k+3).map((t,i)=>(max(0,k-4)+i+1)+': '+t).join('\n')); throw new Error('shader: '+log.slice(0,300)); });
    console.error('LINK',gl.getProgramInfoLog(p)); throw new Error('link: '+gl.getProgramInfoLog(p)); }
  for(const s of P.sh){ gl.detachShader(p,s); gl.deleteShader(s); } P.sh=P.src=null;
  const ub=gl.getUniformBlockIndex(p,'Frame'); if(ub!==gl.INVALID_INDEX) gl.uniformBlockBinding(p,ub,0);
  gl.useProgram(p); const u=P.u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){ const a=gl.getActiveUniform(p,i), nm=a.name.replace('[0]',''); const l=gl.getUniformLocation(p,a.name); if(l){ u[nm]=l; if(nm in UNITS) gl.uniform1i(l,UNITS[nm]); } }
  return P;
}
function bindTex(unit,t){ gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t); }
function fbo(color,depth){ const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  if(color) gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  if(depth) gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0); return f; }
