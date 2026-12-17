// ============================================================ particles, skid marks, effect meshes
const LIN=c=>[pow(c[0],2.2),pow(c[1],2.2),pow(c[2],2.2)], lhex=h=>LIN(hex(h));
const PN=1400,PD=20,PB=new Float32Array(PN*PD); let pHead=0;
// 0-2 pos 3-5 vel 6 size 7 grow 8-11 rgba 12 life 13 max 14 rot 15 spin 16 stretch or floor 17 type 18 gravity 19 drag
function emit(type,x,y,z,vx,vy,vz,size,grow,r,g,b,a,life,grav=0,drag=0,st=1,spin=0){ const i=pHead*PD; pHead=(pHead+1)%PN; PB[i]=x;PB[i+1]=y;PB[i+2]=z;PB[i+3]=vx;PB[i+4]=vy;PB[i+5]=vz;PB[i+6]=size;PB[i+7]=grow;PB[i+8]=r;PB[i+9]=g;PB[i+10]=b;PB[i+11]=a;PB[i+12]=life;PB[i+13]=life;PB[i+14]=R()*TAU;PB[i+15]=spin;PB[i+16]=st;PB[i+17]=type;PB[i+18]=grav;PB[i+19]=drag; }
function updateParticles(dt){
  partN=0; for(let k=0;k<PN;k++){ const i=k*PD; let l=PB[i+12]; if(l<=0) continue; l-=dt; PB[i+12]=l; if(l<=0) continue; const t=PB[i+17],d=1-PB[i+19]*dt; PB[i+3]*=d; PB[i+5]*=d; PB[i+4]=PB[i+4]*d-PB[i+18]*dt; PB[i]+=PB[i+3]*dt; PB[i+1]+=PB[i+4]*dt; PB[i+2]+=PB[i+5]*dt; PB[i+6]+=PB[i+7]*dt; PB[i+14]+=PB[i+15]*dt;
    if(t>=5&&PB[i+1]<PB[i+16]+.03){ PB[i+1]=PB[i+16]+.03; PB[i+4]=abs(PB[i+4])*.35; PB[i+3]*=.6; PB[i+5]*=.6; PB[i+15]*=.5; }
    if(partN>=PARTMAX-500) continue; const f=l/PB[i+13],a=t===0?min(1,f*1.7)*min(1,(1-f)*8+.15):t===4?f:min(1,f*2); const o=partN++*12; partBuf[o]=PB[i];partBuf[o+1]=PB[i+1];partBuf[o+2]=PB[i+2];partBuf[o+3]=PB[i+6];partBuf[o+4]=PB[i+8];partBuf[o+5]=PB[i+9];partBuf[o+6]=PB[i+10];partBuf[o+7]=PB[i+11]*a;partBuf[o+8]=PB[i+14];partBuf[o+9]=t>=5?1:PB[i+16];partBuf[o+10]=t;partBuf[o+11]=0; }
}
function sprite(type,x,y,z,size,r,g,b,a,rot=0,st=1){ if(partN>=PARTMAX) return; const o=partN++*12; partBuf[o]=x;partBuf[o+1]=y;partBuf[o+2]=z;partBuf[o+3]=size;partBuf[o+4]=r;partBuf[o+5]=g;partBuf[o+6]=b;partBuf[o+7]=a;partBuf[o+8]=rot;partBuf[o+9]=st;partBuf[o+10]=type;partBuf[o+11]=0; }
const FLASH=[]; // short-lived lights {x,y,z,r,c,t,m}
function flash(x,y,z,r,c,t){ if(FLASH.length<12) FLASH.push({x,y,z,r,c,t,m:t}); }
const fx={
  sparks(x,y,z,n=8,vx=0,vz=0){ const g=groundAt(x,z,y+1).y; for(let i=0;i<n;i++) emit(5,x,y,z,vx*.4+rr(-4,4,R),rr(1,5,R),vz*.4+rr(-4,4,R),rr(.02,.045,R),0,9,4.5,1.2,1,rr(.25,.7,R),12,.5,g,9); },
  chips(x,y,z,n,c,s=.07){ const g=groundAt(x,z,y+1).y; for(let i=0;i<n;i++){ const k=rr(.6,1.2,R); emit(5,x,y,z,rr(-3.2,3.2,R),rr(1.5,5,R),rr(-3.2,3.2,R),rr(s*.5,s,R),0,c[0]*k,c[1]*k,c[2]*k,1,rr(.8,1.8,R),14,.6,g,rr(-9,9,R)); } },
  puff(x,y,z,s=.5,c=.6,a=.5,life=1.1,vy=.8,vx=0,vz=0){ emit(0,x,y,z,vx+rr(-.4,.4,R),vy,vz+rr(-.4,.4,R),s,s*1.5,c,c*.97,c*.93,a,life,0,1.2,1,rr(-.6,.6,R)); },
  dust(x,y,z,s,k){ emit(0,x,y,z,rr(-.7,.7,R),rr(.3,1,R),rr(-.7,.7,R),s,s*1.6,k[0],k[1],k[2],.42,rr(.6,1.1,R),0,1.4,1,rr(-.6,.6,R)); },
  splash(x,z,s=1){ for(let i=0;i<10*s;i++){ const a=R()*TAU,v=rr(1,3.2,R)*s; emit(0,x+cos(a)*.4*s,.1,z+sin(a)*.4*s,cos(a)*v,rr(2,5.5,R)*s**.5,sin(a)*v,rr(.18,.4,R)*s,.5*s,1,1,1,.6,rr(.5,.9,R),11,.6,1.4); } emit(4,x,.06,z,0,0,0,.5*s,3.2*s,.5,.6,.6,.5,1.1); },
  boom(x,y,z,s=1){ for(let i=0;i<22;i++){ const a=R()*TAU,e=rr(.1,1,R),v=rr(2,9,R)*s; emit(2,x,y+.6,z,cos(a)*v*e,rr(1,7,R)*s,sin(a)*v*e,rr(.9,1.9,R)*s,rr(1.5,3.4,R)*s,rr(6,10,R),rr(2,3.4,R),.5,1,rr(.35,.85,R),-2,2.6,1,rr(-2,2,R)); } for(let i=0;i<16;i++){ const a=R()*TAU,v=rr(1,5,R)*s; emit(0,x,y+1,z,cos(a)*v,rr(2.5,7,R),sin(a)*v,rr(1.2,2.2,R)*s,rr(1.6,2.8,R)*s,.05,.045,.04,.85,rr(1.6,3.4,R),-.6,1.1,1,rr(-.8,.8,R)); } fx.chips(x,y+1,z,22,[.05,.05,.05],.2); fx.sparks(x,y+.8,z,20); emit(4,x,y+.15,z,0,0,0,1,26*s,3,1.6,.6,.9,.45); flash(x,y+2.5,z,34*s,[26,12,4],.6); },
  muzzle(x,y,z,dx,dy,dz,s=1){ emit(2,x+dx*.12,y+dy*.12,z+dz*.12,dx*3,dy*3,dz*3,.16*s,.9,12,7,2,1,.06); sprite(1,x,y,z,.5*s,6,3.4,1,1); flash(x,y,z,11*s,[7,4,1.6],.06); fx.puff(x+dx*.3,y,z+dz*.3,.08,.5,.25,.5,.4,dx*2,dz*2); },
  star(x,y,z,n=5){ for(let i=0;i<n;i++){ const a=R()*TAU; emit(3,x,y,z,cos(a)*rr(.8,2.2,R),rr(1.4,3.2,R),sin(a)*rr(.8,2.2,R),rr(.09,.17,R),0,3,2,.35,1,rr(.4,.8,R),5,.5,1,rr(-7,7,R)); } },
  coin(x,y,z,n=8){ for(let i=0;i<n;i++){ const a=R()*TAU; emit(1,x,y,z,cos(a)*2,rr(1,4,R),sin(a)*2,.12,-.05,2.6,1.9,.5,1,rr(.4,.8,R),5); } },
  ring(x,y,z,r,g,b,s=14){ emit(4,x,y,z,0,0,0,.3,s,r,g,b,.8,.5); }
};
const FXM={}, fxPool=[]; let fxI=0;
function buildFx(){
  const W={c:WHT}; let m=new MB(128); for(let i=0;i<24;i++){ const a=i/24*TAU,b=(i+1)/24*TAU; m.q([cos(a),0,sin(a)],[cos(b),0,sin(b)],[cos(b),1,sin(b)],[cos(a),1,sin(a)],W,0,0,1,1); } FXM.beam=mkMesh(m);
  m=new MB(128); for(let i=0;i<18;i++){ const a=i/18*TAU,b=(i+1)/18*TAU; m.q([cos(a)*.06,sin(a)*.04,0],[cos(b)*.06,sin(b)*.04,0],[cos(b),sin(b)*.42,1],[cos(a),sin(a)*.42,1],W,0,0,1,1); } FXM.cone=mkMesh(m);
  m=new MB(8); m.q([-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],W,0,0,1,1); FXM.disc=mkMesh(m);
  m=new MB(64); m.tri([0,0,-.5],[.75,0,-.05],[0,.6,0],W); m.tri([.75,0,-.05],[0,0,.75],[0,.6,0],{c:[.8,.8,.8]}); m.tri([0,0,.75],[-.75,0,-.05],[0,.6,0],{c:[.65,.65,.65]}); m.tri([-.75,0,-.05],[0,0,-.5],[0,.6,0],{c:[.85,.85,.85]}); m.q([0,0,.75],[.75,0,-.05],[0,0,-.5],[-.75,0,-.05],{c:[.5,.5,.5]}); FXM.arrow=mkMesh(m);
  for(let i=0;i<60;i++) fxPool.push({mesh:null,m:M4.id(),col:[1,1,1,1],mode:0});
}
function fxMesh(mesh,mode,r,g,b,a){ if(fxI>=fxPool.length) return null; const o=fxPool[fxI++]; o.mesh=mesh; o.mode=mode; o.col[0]=r;o.col[1]=g;o.col[2]=b;o.col[3]=a; FXL.push(o); return o; }
// tyre marks: one quad per wheel per stretch of sliding
function skidQuad(ax,ay,az,bx,by,bz,w,a0,a1){ const dx=bx-ax,dz=bz-az,l=len2(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,i=skI*24; skI=(skI+1)%SKMAX; const V=[[ax+nx,ay,az+nz,a0],[ax-nx,ay,az-nz,a0],[bx+nx,by,bz+nz,a1],[bx+nx,by,bz+nz,a1],[ax-nx,ay,az-nz,a0],[bx-nx,by,bz-nz,a1]]; for(let k=0;k<6;k++){ skBuf[i+k*4]=V[k][0]; skBuf[i+k*4+1]=V[k][1]+.025; skBuf[i+k*4+2]=V[k][2]; skBuf[i+k*4+3]=V[k][3]; } skDirty=true; }
// steam vents, cooling towers and the volcano
function updateVents(dt,wind=.6){ for(const v of VENTS){ const d=len2(v.x-CAM.x,v.z-CAM.z); if(d>(v.big?1400:85)) continue; v.t=(v.t||R()*2)-dt; if(v.t>0) continue; if(v.big){ v.t=.62; emit(0,v.x+rr(-v.r,v.r,R)*.5,v.y,v.z+rr(-v.r,v.r,R)*.5,wind*2+rr(-.5,.5,R),rr(3.6,5.2,R),wind,v.r*.9,v.s*.8,v.lava?.30:.78,v.lava?.25:.78,v.lava?.24:.80,v.lava?.5:.42,rr(8,11,R),0,.07,1,rr(-.12,.12,R)); } else { v.t=.28; emit(0,v.x,v.y,v.z,wind*.4+rr(-.15,.15,R),rr(.8,1.5,R),rr(-.15,.15,R),v.r*.6,v.s,.8,.8,.82,.2,rr(1.3,2.2,R),0,.4,1,rr(-.5,.5,R)); } } }
