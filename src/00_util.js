// ============================================================ util: math, noise, collision helpers
const {PI,sin,cos,abs,min,max,floor,ceil,round,sqrt,atan2,exp,pow,sign,hypot,tan,acos,asin,log2,imul} = Math;
const TAU = PI*2, D2R = PI/180;
const clamp = (v,a,b)=> v<a?a:v>b?b:v;
const sat = v=> v<0?0:v>1?1:v;
const lerp = (a,b,t)=> a+(b-a)*t;
const smooth = (a,b,x)=>{ const t=sat((x-a)/(b-a)); return t*t*(3-2*t); };
const damp = (a,b,k,dt)=> a+(b-a)*(1-exp(-k*dt));
const angN = a=>{ a=(a+PI)%TAU; if(a<0)a+=TAU; return a-PI; };
const dampA = (a,b,k,dt)=> a+angN(b-a)*(1-exp(-k*dt));
const len2 = (x,z)=> sqrt(x*x+z*z);
const len3 = (x,y,z)=> sqrt(x*x+y*y+z*z);
const approach = (v,t,d)=> v<t?min(v+d,t):max(v-d,t);

function mulberry(a){ return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=imul(a^a>>>15,1|a); t=t+imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
let rnd = mulberry(90210);                       // deterministic stream for world building
const R = Math.random;                           // free-running stream for gameplay
const rr = (a,b,f=rnd)=> a+(b-a)*f();
const ri = (a,b,f=rnd)=> floor(a+(b-a+1)*f());
const pick = (arr,f=rnd)=> arr[floor(f()*arr.length)];

const hash2 = (x,y)=>{ let h=imul(x,374761393)+imul(y,668265263)|0; h=imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967295; };
function vnoise(x,y){
  const xi=floor(x), yi=floor(y); let u=x-xi, v=y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v);
  const a=hash2(xi,yi), b=hash2(xi+1,yi), c=hash2(xi,yi+1), d=hash2(xi+1,yi+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,o=4){ let s=0,a=.5,n=0; for(let i=0;i<o;i++){ s+=a*vnoise(x,y); n+=a; a*=.5; x=x*2.03+17.1; y=y*2.03+9.7; } return s/n; }

const hex = h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const mixc = (a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const mulc = (a,k)=>[min(1,a[0]*k),min(1,a[1]*k),min(1,a[2]*k)];
const css = c=>`rgb(${c.map(v=>round(v*255)).join()})`;

// ---------------------------------------------------------------- 4x4 matrices (column major)
const M4 = {
  id(){ const m=new Float32Array(16); m[0]=m[5]=m[10]=m[15]=1; return m; },
  mul(o,a,b){
    const a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11],a12=a[12],a13=a[13],a14=a[14],a15=a[15];
    for(let i=0;i<16;i+=4){ const x=b[i],y=b[i+1],z=b[i+2],w=b[i+3];
      o[i]=a0*x+a4*y+a8*z+a12*w; o[i+1]=a1*x+a5*y+a9*z+a13*w; o[i+2]=a2*x+a6*y+a10*z+a14*w; o[i+3]=a3*x+a7*y+a11*z+a15*w; }
    return o;
  },
  persp(o,fy,asp,n,f){ const t=1/tan(fy/2); o.fill(0); o[0]=t/asp; o[5]=t; o[10]=(f+n)/(n-f); o[11]=-1; o[14]=2*f*n/(n-f); return o; },
  ortho(o,l,r,b,t,n,f){ o.fill(0); o[0]=2/(r-l); o[5]=2/(t-b); o[10]=-2/(f-n); o[12]=-(r+l)/(r-l); o[13]=-(t+b)/(t-b); o[14]=-(f+n)/(f-n); o[15]=1; return o; },
  look(o,ex,ey,ez,cx,cy,cz,ux=0,uy=1,uz=0){
    let zx=ex-cx,zy=ey-cy,zz=ez-cz; let l=1/(len3(zx,zy,zz)||1); zx*=l;zy*=l;zz*=l;
    let xx=uy*zz-uz*zy, xy=uz*zx-ux*zz, xz=ux*zy-uy*zx; l=1/(len3(xx,xy,xz)||1); xx*=l;xy*=l;xz*=l;
    const yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx;
    o[0]=xx;o[1]=yx;o[2]=zx;o[3]=0;o[4]=xy;o[5]=yy;o[6]=zy;o[7]=0;o[8]=xz;o[9]=yz;o[10]=zz;o[11]=0;
    o[12]=-(xx*ex+xy*ey+xz*ez);o[13]=-(yx*ex+yy*ey+yz*ez);o[14]=-(zx*ex+zy*ey+zz*ez);o[15]=1; return o;
  },
  inv(o,m){
    const a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5],g=m[6],h=m[7],i=m[8],j=m[9],k=m[10],l=m[11],n=m[12],p=m[13],q=m[14],r=m[15];
    const s=a*f-b*e,t=a*g-c*e,u=a*h-d*e,v=b*g-c*f,w=b*h-d*f,x=c*h-d*g,y=i*p-j*n,z=i*q-k*n,A=i*r-l*n,B=j*q-k*p,C=j*r-l*p,D=k*r-l*q;
    const E=1/(s*D-t*C+u*B+v*A-w*z+x*y);
    o[0]=(f*D-g*C+h*B)*E;o[1]=(c*C-b*D-d*B)*E;o[2]=(p*x-q*w+r*v)*E;o[3]=(k*w-j*x-l*v)*E;
    o[4]=(g*A-e*D-h*z)*E;o[5]=(a*D-c*A+d*z)*E;o[6]=(q*u-n*x-r*t)*E;o[7]=(i*x-k*u+l*t)*E;
    o[8]=(e*C-f*A+h*y)*E;o[9]=(b*A-a*C-d*y)*E;o[10]=(n*w-p*u+r*s)*E;o[11]=(j*u-i*w-l*s)*E;
    o[12]=(f*z-e*B-g*y)*E;o[13]=(a*B-b*z+c*y)*E;o[14]=(p*t-n*v-q*s)*E;o[15]=(i*v-j*t+k*s)*E; return o;
  },
  // translate * rotY * rotX(pitch) * rotZ(roll) * scale
  trs(o,x,y,z,yaw=0,pitch=0,roll=0,sx=1,sy=sx,sz=sx){
    const cy=cos(yaw),sy_=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
    o[0]=(cy*cr+sy_*sp*sr)*sx; o[1]=cp*sr*sx; o[2]=(-sy_*cr+cy*sp*sr)*sx; o[3]=0;
    o[4]=(-cy*sr+sy_*sp*cr)*sy; o[5]=cp*cr*sy; o[6]=(sy_*sr+cy*sp*cr)*sy; o[7]=0;
    o[8]=sy_*cp*sz; o[9]=-sp*sz; o[10]=cy*cp*sz; o[11]=0; o[12]=x;o[13]=y;o[14]=z;o[15]=1; return o;
  },
  fromQ(o,p,q){
    const x=q[0],y=q[1],z=q[2],w=q[3];
    o[0]=1-2*(y*y+z*z);o[1]=2*(x*y+w*z);o[2]=2*(x*z-w*y);o[3]=0;
    o[4]=2*(x*y-w*z);o[5]=1-2*(x*x+z*z);o[6]=2*(y*z+w*x);o[7]=0;
    o[8]=2*(x*z+w*y);o[9]=2*(y*z-w*x);o[10]=1-2*(x*x+y*y);o[11]=0;
    o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1; return o;
  }
};

// ---------------------------------------------------------------- 2D oriented boxes.  axes: U=(c,-s) local x, V=(s,c) local z
const SAT = {d:0,nx:0,nz:0,px:0,pz:0};
function obbHit(ax,az,ahx,ahz,ac,as, bx,bz,bhx,bhz,bc,bs, wantPoint=true){
  const dx=ax-bx, dz=az-bz, C=abs(ac*bc+as*bs), S=abs(ac*bs-as*bc);
  let p=dx*ac-dz*as, o=ahx+bhx*C+bhz*S-abs(p); if(o<=0) return false;
  let best=o, nx=ac*(p<0?-1:1), nz=-as*(p<0?-1:1);
  p=dx*as+dz*ac; o=ahz+bhx*S+bhz*C-abs(p); if(o<=0) return false;
  if(o<best){ best=o; const g=p<0?-1:1; nx=as*g; nz=ac*g; }
  p=dx*bc-dz*bs; o=ahx*C+ahz*S+bhx-abs(p); if(o<=0) return false;
  if(o<best){ best=o; const g=p<0?-1:1; nx=bc*g; nz=-bs*g; }
  p=dx*bs+dz*bc; o=ahx*S+ahz*C+bhz-abs(p); if(o<=0) return false;
  if(o<best){ best=o; const g=p<0?-1:1; nx=bs*g; nz=bc*g; }
  SAT.d=best; SAT.nx=nx; SAT.nz=nz;
  if(wantPoint){
    let n=0,sx=0,sz=0;
    for(let i=0;i<4;i++){ const lx=i&1?ahx:-ahx, lz=i&2?ahz:-ahz, wx=ax+lx*ac+lz*as, wz=az-lx*as+lz*ac, ex=wx-bx, ez=wz-bz;
      if(abs(ex*bc-ez*bs)<=bhx+.02&&abs(ex*bs+ez*bc)<=bhz+.02){ sx+=wx;sz+=wz;n++; } }
    for(let i=0;i<4;i++){ const lx=i&1?bhx:-bhx, lz=i&2?bhz:-bhz, wx=bx+lx*bc+lz*bs, wz=bz-lx*bs+lz*bc, ex=wx-ax, ez=wz-az;
      if(abs(ex*ac-ez*as)<=ahx+.02&&abs(ex*as+ez*ac)<=ahz+.02){ sx+=wx;sz+=wz;n++; } }
    if(n){ SAT.px=sx/n; SAT.pz=sz/n; } else { SAT.px=ax-nx*min(ahx,ahz); SAT.pz=az-nz*min(ahx,ahz); }
  }
  return true;
}
// circle against box: pushes the circle out, result in SAT (normal points box -> circle)
function circObb(x,z,r,bx,bz,bhx,bhz,bc,bs){
  const dx=x-bx,dz=z-bz, lx=dx*bc-dz*bs, lz=dx*bs+dz*bc, qx=clamp(lx,-bhx,bhx), qz=clamp(lz,-bhz,bhz);
  let ex=lx-qx, ez=lz-qz, d2=ex*ex+ez*ez;
  if(d2>r*r) return false;
  if(d2>1e-9){ const d=sqrt(d2); ex/=d; ez/=d; SAT.d=r-d; }
  else { const px=bhx-abs(lx), pz=bhz-abs(lz); if(px<pz){ ex=lx<0?-1:1; ez=0; SAT.d=px+r; } else { ex=0; ez=lz<0?-1:1; SAT.d=pz+r; } }
  SAT.nx=ex*bc+ez*bs; SAT.nz=-ex*bs+ez*bc; SAT.px=x-SAT.nx*r; SAT.pz=z-SAT.nz*r; return true;
}
// ray against box footprint, returns distance or -1 ; dir must be unit length in xz
function rayObb(ox,oz,dx,dz,bx,bz,bhx,bhz,bc,bs){
  const px=ox-bx,pz=oz-bz, lx=px*bc-pz*bs, lz=px*bs+pz*bc, vx=dx*bc-dz*bs, vz=dx*bs+dz*bc;
  let t0=-1e9,t1=1e9;
  if(abs(vx)<1e-7){ if(abs(lx)>bhx) return -1; } else { let a=(-bhx-lx)/vx,b=(bhx-lx)/vx; if(a>b){const t=a;a=b;b=t;} t0=max(t0,a); t1=min(t1,b); }
  if(abs(vz)<1e-7){ if(abs(lz)>bhz) return -1; } else { let a=(-bhz-lz)/vz,b=(bhz-lz)/vz; if(a>b){const t=a;a=b;b=t;} t0=max(t0,a); t1=min(t1,b); }
  if(t0>t1||t1<0) return -1; return t0>0?t0:0;
}

// ---------------------------------------------------------------- uniform grid over the world
// The world is WORLD metres across. The city fills a square of that size round 0,0; NORTH more metres of sea and land lie beyond its
// northern edge (Hornbill Island, 23r_island.js), so z runs from ZMIN to HALF. NORTH is a whole number of chunks and of height-map cells.
const WORLD = 1600, HALF = WORLD/2, NORTH = 896, ZMIN = -HALF-NORTH, WZ = WORLD+NORTH;
// the baked maps of lamplight and contact shadow (21_streets.js): texels across, rows, and the row where z = -HALF falls
const BAKE_W = 2048, BAKE_H = 3196, BAKE_O = 1148;
class Grid{
  constructor(cell){ this.c=cell; this.n=ceil(WORLD/cell); this.o=ceil(NORTH/cell); this.m=this.n+this.o; this.a=new Array(this.n*this.m); this.stamp=1; }   // o rows of cells north of the city's own
  clear(){ const a=this.a; for(let i=0;i<a.length;i++) if(a[i]) a[i].length=0; }
  ix(v){ return clamp(floor((v+HALF)/this.c),0,this.n-1); }
  iz(v){ return clamp(floor((v+HALF)/this.c)+this.o,0,this.m-1); }
  add(o,x0,z0,x1,z1){ const a=this.ix(x0),b=this.ix(x1),c=this.iz(z0),d=this.iz(z1); for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){ const k=j*this.n+i; (this.a[k]||(this.a[k]=[])).push(o); } }
  addPt(o,x,z){ const k=this.iz(z)*this.n+this.ix(x); (this.a[k]||(this.a[k]=[])).push(o); }
  at(x,z){ return this.a[this.iz(z)*this.n+this.ix(x)]; }
  // take out everything in a rectangle that `fn` picks (interiors put their walls and floors in and take them out again)
  drop(x0,z0,x1,z1,fn){ const a=this.ix(x0),b=this.ix(x1),c=this.iz(z0),d=this.iz(z1); for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){ const l=this.a[j*this.n+i]; if(!l) continue; let w=0; for(let q=0;q<l.length;q++) if(!fn(l[q])) l[w++]=l[q]; l.length=w; } }
  each(x0,z0,x1,z1,fn){ const a=this.ix(x0),b=this.ix(x1),c=this.iz(z0),d=this.iz(z1), st=++this.stamp;
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){ const l=this.a[j*this.n+i]; if(l) for(let q=0;q<l.length;q++){ const o=l[q]; if(o._gs!==st){ o._gs=st; if(fn(o)===true) return true; } } } return false; }
}
const el = id=>document.getElementById(id);
const fmtMoney = n=>'$'+round(n).toLocaleString('en-US');
