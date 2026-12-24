// ============================================================ Cinder Bay: terrain, road graph, ground queries
// The city sits on a crescent around a flooded crater ("the Kettle"). Polar layout: 0 deg = east, 90 = south, 180 = west, 270 = north.
const RINGS=[292,365,440,515,592], QR0=262, CURB=.16, GAP0=117, GAP1=147;
const ISL={x:96,z:6,r:74,lava:46.5};                       // the Cinder, the volcano in the lagoon
const HT=[ // degrees, then street level at each ring
  [0,2.6,10,20,28,30],[18,2.6,13,27,37,39],[35,2.6,12,26,39,42],[52,2.6,9,17,24,21],[66,2.6,5,8,7,4],[78,2.6,4.5,6.5,6,4],[95,2.6,4,5.5,5,4],[112,2.6,4.5,7.4,6,4],
  [118,2.6,4.5,7.6,6,4],[149,2.6,4,7.6,4.6,3],[165,2.6,3.2,4,3.4,3],[190,2.6,3.4,4.2,3.4,3],[201,2.6,4,5.6,5,3],[214,2.6,5.4,9,11,9],[230,2.6,6,10,12.5,11],
  [250,2.6,4.6,6.5,8,9],[285,2.6,4.6,6.5,9,9.5],[303,2.6,6,11,15,15],[328,2.6,9,18,25,26],[345,2.6,10,20,29,30]];
const degOf=(x,z)=>(atan2(z,x)/D2R+360)%360, angd=(a,b)=>{ const d=abs(a-b)%360; return d>180?360-d:d; };
const pol=(deg,r)=>[r*cos(deg*D2R),r*sin(deg*D2R)];
const smin=(a,b,k)=>{ const h=sat(.5+.5*(b-a)/k); return lerp(b,a,h)-k*h*(1-h); };
function elevRow(deg,k){ let i=0; while(i<HT.length-1&&HT[i+1][0]<=deg) i++; const a=HT[i],b=HT[(i+1)%HT.length],d=(i+1<HT.length?b[0]:360+b[0])-a[0]; return lerp(a[k],b[k],smooth(0,1,(deg-a[0])/d)); }
function elev(deg,r){ if(r<=RINGS[0]) return 2.6; let i=0; while(i<3&&r>RINGS[i+1]) i++; return lerp(elevRow(deg,i+1),elevRow(deg,i+2),smooth(RINGS[i],RINGS[i+1],r)); }
const isPort=deg=>deg>154&&deg<201, isBeach=deg=>deg>64&&deg<112, isQuay=deg=>deg<=110||deg>=150;
function outerR(deg){ const t=deg*D2R; let r=650+13*sin(t*3+1)+9*sin(t*7+2.3)+6*sin(t*13+.7); r+=84*exp(-pow(angd(deg,33)/9,2)); return lerp(r,651,smooth(150,155,deg)*(1-smooth(200,205,deg))); }
function landD(x,z){ if(z<PULZ) return pulD(x,z); const r=len2(x,z),d=degOf(x,z),a=r-QR0+1,b=outerR(d)-r; let g=(d>GAP0&&d<GAP1)?-min(d-GAP0,GAP1-d):min(angd(d,GAP0),angd(d,GAP1)); g=min(g*D2R*r,160)+5*sin(r*.06)+3*sin(r*.13+d); return smin(smin(a,b,20),g,34); }
function isletH(x,z){ const ix=x-ISL.x,iz=z-ISL.z,ir=len2(ix,iz); if(ir>130) return -99; const a=atan2(iz,ix),rad=ISL.r+7*sin(a*3)+4*sin(a*5+1),t=1-ir/rad; if(t<0) return t*26-.2;
  let h=pow(t,1.22)*80+(fbm(cos(a)*2.4+ir*.012+5,sin(a)*2.4+9,3)-.5)*26*t*(1-t)*3; const rim=56; if(ir<19){ const c=rim-(19-ir)*1.45; h=min(h,max(c,38)); } return h; }
function natH(x,z){
  const r=len2(x,z),deg=degOf(x,z),d=landD(x,z); let h; const isl=isletH(x,z);
  if(d<=0) h=max(-10,d*.34-.35); else {
    const el=elev(deg,r), out=r>560; let W=26;
    if(out){ if(isBeach(deg)) W=62; else if(angd(deg,15)<48||deg>318) W=15; }
    h=lerp(-.35,el,out&&isBeach(deg)?pow(sat(d/W),1.15):smooth(0,W,d));
    const wild=out?1:.35; h+=(fbm(x*.022+3,z*.022+8,3)-.5)*(el>14?9:2.6)*wild*smooth(4,26,d)*(r>606||el>12?1:.3);
  }
  if(isQuay(deg)&&r<289) h=lerp(-7,1.35,smooth(255,271,r));
  if(isPort(deg)&&r>598) h=lerp(1.4,-8,smooth(639,652,r));
  if(isBeach(deg)&&r>598&&r<615) h=min(h,3.1);
  return max(h,isl);
}

// ---------------------------------------------------------------- road graph
const RK=[{hw:4.1,sw:2},{hw:5.4,sw:3},{hw:8,sw:4},{hw:8,sw:2.2}];        // lane, street, avenue, bridge
const NODES=[],EDGES=[],EG=new Grid(40),BRIDGE={angle:0,target:0,e:[]};
function mkNode(x,z,y){ const n={id:NODES.length,x,z,y,e:[],sig:0}; NODES.push(n); return n; }
function mkEdge(a,b,kind,o){ const dx=b.x-a.x,dz=b.z-a.z,len=len2(dx,dz),e={id:EDGES.length,a,b,kind,hw:RK[kind].hw,sw:RK[kind].sw,dx:dx/len,dz:dz/len,len,ring:-1,br:kind===3,...o}; a.e.push(e); b.e.push(e); EDGES.push(e); return e; }
const other=(e,n)=>e.a===n?e.b:e.a;
const rwob=(i,deg)=>{ const t=deg*D2R; return i===0?0:i===2?3*sin(t*5+1):i===4?6*sin(t*4+3)*(isPort(deg)||isBeach(deg)?0:1):5*sin(t*4+i*2)+3*sin(t*9+i); };
function buildGraph(){
  const map={}, N=(i,h)=>{ h=(h+72)%72; const k=i+'_'+h; if(map[k]) return map[k]; const deg=h*5,[x,z]=pol(deg,RINGS[i]+rwob(i,deg)); return map[k]=mkNode(x,z,elev(deg,RINGS[i])); };
  const old=j=>j>=31&&j<=35, js=[]; for(let j=15;j<47;j++) js.push(j%36);                                  // 150 deg round to 110 deg
  const noRing=[[],[1,2,3],[],[8,9,21,22],[]];
  for(let i=0;i<5;i++) for(const j of js){ if(j===11) continue; if(noRing[i].includes(j)) continue; const k=i===2?2:(i===1||i===3)&&old(j)&&j<35?0:1; if(!myNoRing(i,j*2)) mkEdge(N(i,j*2),N(i,j*2+1),k,{ring:i,deg:j*10+2.5}); if(!myNoRing(i,j*2+1)) mkEdge(N(i,j*2+1),N(i,j*2+2),k,{ring:i,deg:j*10+7.5}); }
  const noRad=[[2,3,8,16,18,19,24],[2,3,7,16,18],[2,9,16,17,19,22],[2,9,16,18,22]];
  for(let i=0;i<4;i++) for(const j of js){ if(noRad[i].includes(j)||myNoRad(i,j)) continue; const main=(j===27)||(j===10&&i<2)||(j===20&&i<2); mkEdge(N(i,j*2),N(i+1,j*2),main?2:old(j)&&j>31?0:1,{rad:i,deg:j*10}); }
  for(const h of [63,65,67,69]) for(const i of [1,2]) mkEdge(N(i,h),N(i+1,h),0,{rad:i,deg:h*5});           // saltmarket alleys
  // the Corkscrew: serpentine up the Shelf
  { const A=N(0,5),B=N(2,5),pts=[]; let acc=0,last=null; for(let t=0;t<=1.0001;t+=.0025){ const p=pol(25+4.1*sin(t*TAU*1.5),RINGS[0]+(RINGS[2]+rwob(2,25)-RINGS[0])*t); if(last) acc+=len2(p[0]-last[0],p[1]-last[1]); pts.push([p[0],p[1],t,acc]); last=p; }
    const n=round(acc/8); let prev=A,q=0; for(let i=1;i<n;i++){ while(pts[q][3]<acc*i/n) q++; const nd=mkNode(pts[q][0],pts[q][1],lerp(A.y,B.y,smooth(0,1,i/n)*.35+i/n*.65)); mkEdge(prev,nd,0,{spur:1,deg:25}); prev=nd; } mkEdge(prev,B,0,{spur:1,deg:25}); }
  // lighthouse spur and its turning loop
  { let p=N(4,6); for(const [d,r] of [[30.6,618],[31.6,644],[32.4,668]]){ const [x,z]=pol(d,r); const n=mkNode(x,z,p.y); mkEdge(p,n,0,{spur:1,deg:30}); p=n; } const LY=p.y;
    const [cx,cz]=pol(33,694),a0=atan2(p.z-cz,p.x-cx),L=[]; LIGHTHOUSE.x=cx; LIGHTHOUSE.z=cz; const n0=mkNode(cx+cos(a0)*16,cz+sin(a0)*16,LY); mkEdge(p,n0,0,{spur:1,deg:30}); L.push(n0); for(let i=1;i<10;i++){ const a=a0+i/10*TAU; L.push(mkNode(cx+cos(a)*16,cz+sin(a)*16,LY)); } for(let i=0;i<10;i++) mkEdge(L[i],L[(i+1)%10],0,{spur:1,deg:30}); LIGHTHOUSE.y=LY; }
  // the Long Span across the gap
  { const A=N(2,22),B=N(2,30),n=10; let p=A; for(let i=1;i<=n;i++){ const t=i/n,q=i===n?B:mkNode(lerp(A.x,B.x,t),lerp(A.z,B.z,t),lerp(A.y,B.y,t)+10.5*sin(t*PI)); const e=mkEdge(p,q,3,{deg:130,seg:i-1}); BRIDGE.e.push(e); p=q; } BRIDGE.a=A; BRIDGE.b=B; }
  myGraph(N);                                                                     // the downtown changes around the twin towers (23k_malaysia.js)
  pulGraph(N(4,54));                                                              // the bridge north and the island's roads (23r_island.js)
  for(const n of NODES){ n.e.sort((p,q)=>outA(p,n)-outA(q,n)); n.deg=n.e.length; if(n.deg>=3&&n.e.some(e=>e.kind===2||e.kind===3)&&n.e.some(e=>e.kind>=1)) n.sig=1; }
  for(const n of NODES) corners(n);
  for(const e of EDGES){ const A=e.A,B=e.B; e.sa=max(0,A.sR,A.sL); e.sb=min(e.len,e.len-B.sR,e.len-B.sL); e.ma=e.a.deg===2?slopeAt(e.a,e):0; e.mb=e.b.deg===2?-slopeAt(e.b,e):0;
    e.flat=abs(e.a.y-e.b.y)<.03&&abs(e.ma)<.002&&abs(e.mb)<.002; e.yaw=atan2(e.dx,e.dz); e.mx=(e.a.x+e.b.x)/2; e.mz=(e.a.z+e.b.z)/2; const w=e.hw+e.sw+3; EG.add(e,min(e.a.x,e.b.x)-w,min(e.a.z,e.b.z)-w,max(e.a.x,e.b.x)+w,max(e.a.z,e.b.z)+w); }
}
const LIGHTHOUSE={x:0,y:0,z:0};
const outA=(e,n)=>e.a===n?atan2(e.dz,e.dx):atan2(-e.dz,-e.dx);
function slopeAt(n,e){ const f=n.e[0]===e?n.e[1]:n.e[0]; return (other(e,n).y-other(f,n).y)/(e.len+f.len); }       // slope leaving n along e
function corners(n){
  const K=n.e.length, dir=e=>e.a===n?[e.dx,e.dz]:[-e.dx,-e.dz];
  const put=(e,side,inner,outer,t)=>{ const k=e.a===n?'A':'B',o=e[k]||(e[k]={}); o[side]=inner; o[side+'o']=outer; o['s'+side]=t; };
  if(K===1){ const e=n.e[0],[x,z]=dir(e),h=e.hw,w=e.hw+e.sw; put(e,'R',[n.x-z*h,n.z+x*h],[n.x-z*w,n.z+x*w],0); put(e,'L',[n.x+z*h,n.z-x*h],[n.x+z*w,n.z-x*w],0); n.poly=[]; return; }
  n.poly=[];
  const X=(d,g,h,k)=>{ const c=d[0]*g[0]+d[1]*g[1],s=d[0]*g[1]-d[1]*g[0]; let t,w=h; if(abs(s)<.09&&c<0){ t=0; w=(h+k)/2; } else t=clamp((k+h*c)/s,-h*2.4,h*4.5); return [[n.x-d[1]*w+d[0]*t,n.z+d[0]*w+d[1]*t],t]; };
  for(let i=0;i<K;i++){ const e=n.e[i],f=n.e[(i+1)%K],d=dir(e),g=dir(f),a=X(d,g,e.hw,f.hw),b=X(d,g,e.hw+e.sw,f.hw+f.sw); const tf=(a[0][0]-n.x)*g[0]+(a[0][1]-n.z)*g[1];
    put(e,'R',a[0],b[0],a[1]); put(f,'L',a[0],b[0],tf); n.poly.push(a[0]); }
}
// height of the roadway at distance s from node a (and slope in edgeM)
let edgeM=0;
function edgeY(e,s){
  if(e.seg===4||e.seg===5){ const t=tan(BRIDGE.angle); if(e.seg===4){ const q=clamp(s,0,e.len); edgeM=(e.b.y-e.a.y)/e.len+t; return e.a.y+(e.b.y-e.a.y)*q/e.len+t*q; } const q=clamp(e.len-s,0,e.len); edgeM=(e.b.y-e.a.y)/e.len-t; return e.b.y+(e.a.y-e.b.y)*q/e.len+t*q; }
  const a=e.a.y,b=e.b.y; if(s<=e.sa){ edgeM=0; return a; } if(s>=e.sb){ edgeM=0; return b; } if(e.flat){ edgeM=0; return a; }
  const L=e.sb-e.sa,t=(s-e.sa)/L,t2=t*t,t3=t2*t,p=e.ma*L,q=e.mb*L; edgeM=((6*t2-6*t)*(a-b)+(3*t2-4*t+1)*p+(3*t2-2*t)*q)/L;
  return (2*t3-3*t2+1)*a+(t3-2*t2+t)*p+(3*t2-2*t3)*b+(t3-t2)*q;
}
const edgePt=(e,s,w)=>[e.a.x+e.dx*s-e.dz*w,e.a.z+e.dz*s+e.dx*w];         // w = metres to the right of travel a->b

// ---------------------------------------------------------------- height map
const HC=4, HN=WORLD/HC+1, HNZ=WZ/HC+1, HM=new Float32Array(HN*HNZ);   // HN across, HNZ rows from ZMIN down
const SLABS=[]; // annular decks {d0,d1,r0,r1,y,mat}
const inDeg=(d,a,b)=>a<=b?d>=a&&d<=b:d>=a||d<=b;
function buildTerrain(){
  SLABS.push({d0:150,d1:110,r0:QR0,r1:292,y:2.6+CURB,in:true},{d0:155,d1:200,r0:592,r1:650,y:3+CURB},{d0:65,d1:110,r0:592,r1:612,y:4+CURB,wood:true});
  for(let j=0;j<HNZ;j++) for(let i=0;i<HN;i++){
    const x=i*HC-HALF,z=j*HC+ZMIN,r=len2(x,z),far=z<PULZ; let h; if(!far&&r>775){ h=-10; HM[j*HN+i]=h; continue; }
    h=far?pulH(x,z):natH(x,z); let best=1e9,by=0; const l=EG.at(x,z);
    if(l) for(const e of l){ if(e.br) continue; const px=x-e.a.x,pz=z-e.a.z,s=clamp(px*e.dx+pz*e.dz,0,e.len),d=len2(px-e.dx*s,pz-e.dz*s)-e.hw-e.sw; if(d<best){ best=d; by=edgeY(e,s); } }
    if(best<.3) h=by-.35; else if(best<20){ const dg=degOf(x,z),sl=SLABS.some(q=>r>q.r0-1&&r<q.r1&&inDeg(dg,q.d0,q.d1)); if(!sl) h=lerp(by+.08,h,smooth(.3,19,best)); else h=min(h,by-.5); }
    if(x===-168&&z===-1364) h-=1;   // the fork of the forest road: held up by the higher road, the ground came through the pavement of the lower one
    // Old Quay climbs to the north: behind the houses on a street the ground keeps to that street's height, not to bury their back doors
    if(far&&z<-1024&&z>-1080&&pulTown(x,z)) for(const e of PUL.E) if(e.town&&abs(e.dx)>.7){ const s=(x-e.a.x)*e.dx+(z-e.a.z)*e.dz,d=abs((x-e.a.x)*e.dz-(z-e.a.z)*e.dx)-e.hw-e.sw; if(s>=0&&s<e.len&&d<30) h=min(h,lerp(h,lerp(edgeY(e,s)+.08,h,smooth(16,30,d)),smooth(1,9,best))); }
    HM[j*HN+i]=h;
  }
  myTerrain();                                                                    // level the twin towers' site and dig their lake
}
const TN=[0,1,0];
function hmAt(x,z){ const fx=clamp((x+HALF)/HC,0,HN-1.001),fz=clamp((z-ZMIN)/HC,0,HNZ-1.001),i=floor(fx),j=floor(fz),u=fx-i,v=fz-j,k=j*HN+i; const a=HM[k],b=HM[k+1],c=HM[k+HN],d=HM[k+HN+1]; let gx,gz,y; if(u+v<1){ gx=b-a; gz=c-a; y=a+gx*u+gz*v; } else { gx=d-c; gz=d-b; y=d-gx*(1-u)-gz*(1-v); } const l=1/sqrt(gx*gx+gz*gz+HC*HC); TN[0]=-gx*l; TN[1]=HC*l; TN[2]=-gz*l; return y; }

// ---------------------------------------------------------------- what is under this point?   kind: 0 ground 1 pavement 2 road 3 deck 4 platform
const G={y:0,nx:0,ny:1,nz:0,kind:0,e:null,s:0,w:0}, PLAT=new Grid(24);
function groundAt(x,z,yr=1e9){
  let best=0,by=0,bm=0,be=null,bs=0,bw=0; const l=EG.at(x,z);
  if(l) for(let i=0;i<l.length;i++){ const e=l[i],px=x-e.a.x,pz=z-e.a.z,s=px*e.dx+pz*e.dz,w=pz*e.dx-px*e.dz,aw=w<0?-w:w; let rd=0;
    if(s>=-.02&&s<=e.len+.02&&aw<=e.hw+e.sw) rd=aw<=e.hw?4:2;                  // on the edge itself beats the disc round a node
    else { const f=s<0?e.a:e.b,q=s<0?px*px+pz*pz:(x-f.x)**2+(z-f.z)**2; if(f.deg>1){ if(q<=e.hw*e.hw) rd=3; else if(q<=(e.hw+e.sw)**2) rd=1; } }
    if(rd>best){ const y=edgeY(e,s); if(e.br&&y>yr+1.6) continue; best=rd; by=y; bm=edgeM; be=e; bs=s; bw=w; if(rd===4&&!e.br) break; } }
  G.e=be; G.s=bs; G.w=bw;
  if(best){ best=best>2?2:1; G.y=by+(best===1?CURB:0); G.kind=best; const q=1/sqrt(1+bm*bm); G.nx=-bm*be.dx*q; G.ny=q; G.nz=-bm*be.dz*q; if(!be.br) { plats(x,z,yr); return G; } }
  else { G.y=hmIn(x,z); G.nx=TN[0]; G.ny=TN[1]; G.nz=TN[2]; G.kind=0; const r2=x*x+z*z; if(r2>68600&&r2<422600){ const r=sqrt(r2),d=degOf(x,z); for(const q of SLABS) if(r>=q.r0&&r<=q.r1&&inDeg(d,q.d0,q.d1)&&q.y<yr+1.6){ G.y=q.y; G.nx=G.nz=0; G.ny=1; G.kind=3; } } }
  plats(x,z,yr); return G;
}
// the hill under a building you are standing inside is not there: the room has its own floor
function hmIn(x,z){ return INT.on&&inRoom(x,z)?-60:hmAt(x,z); }
function plats(x,z,yr){ const l=PLAT.at(x,z); if(l) for(let i=0;i<l.length;i++){ const p=l[i],dx=x-p.x,dz=z-p.z,lx=dx*p.c-dz*p.s,lz=dx*p.s+dz*p.c; if(abs(lx)>p.hx||abs(lz)>p.hz) continue; const m=(p.y1-p.y0)/(2*p.hz),y=p.y0+m*(lz+p.hz); if(y>G.y&&y<yr+(p.step||.75)){ G.y=y; const q=1/sqrt(1+m*m); G.nx=-m*p.s*q; G.ny=q; G.nz=-m*p.c*q; G.kind=4; G.e=null; } } }
function addPlat(x,z,hx,hz,yaw,y0,y1=y0,step){ const p={x,z,hx,hz,c:cos(yaw),s:sin(yaw),yaw,y0,y1,step}; const r=len2(hx,hz); PLAT.add(p,x-r,z-r,x+r,z+r); return p; }

// ---------------------------------------------------------------- static colliders
const COL=new Grid(16);
function addCol(x,z,hx,hz,yaw,y0,y1,tag){ const o={x,z,hx,hz,c:cos(yaw),s:sin(yaw),y0,y1,tag}; const ex=abs(hx*o.c)+abs(hz*o.s),ez=abs(hx*o.s)+abs(hz*o.c); COL.add(o,x-ex,z-ez,x+ex,z+ez); return o; }
function addCirc(x,z,r,y0,y1,prop){ const o={x,z,r,y0,y1,prop}; COL.add(o,x-r,z-r,x+r,z+r); return o; }
// nearest hit along a ray (dir normalised in 3D); returns distance
const RAY={t:0,o:null,nx:0,ny:0,nz:0};
function rayStatic(ox,oy,oz,dx,dy,dz,maxT){
  const h=len2(dx,dz),sk=INT.on&&INT.bc&&inObb(ox,oz,INT.bc,.2)?INT.bc:null,bo=INT.on?INT.bo:null; RAY.o=null; RAY.t=maxT; if(h>1e-4){ const ux=dx/h,uz=dz/h,L=maxT*h,st=12; let best=maxT; COL.stamp++; const seen=COL.stamp;
    for(let d=0;d<=L+st;d+=st){ const px=ox+ux*min(d,L),pz=oz+uz*min(d,L); if(d*1>best*h+st*2) break;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){ const l=COL.at(px+a*8,pz+b*8); if(!l) continue; for(const o of l){ if(o._gs===seen) continue; o._gs=seen; if(o.gone||o===sk||o.of&&o.of===bo) continue; let t;
        if(o.r!==undefined){ const ex=o.x-ox,ez=o.z-oz,k=ex*ux+ez*uz,q=ex*ex+ez*ez-k*k; if(q>o.r*o.r||k<0) continue; t=k-sqrt(o.r*o.r-q); } else { t=rayObb(ox,oz,ux,uz,o.x,o.z,o.hx,o.hz,o.c,o.s); if(t<0) continue; }
        const T=t/h; if(T<0||T>=best) continue; const y=oy+dy*T; if(y<o.y0||y>o.y1){ if(y>o.y1&&dy<0){ const T2=(o.y1-oy)/dy; if(T2>0&&T2<best){ const qx=ox+dx*T2,qz=oz+dz*T2; if(o.r!==undefined?len2(qx-o.x,qz-o.z)<o.r:(abs((qx-o.x)*o.c-(qz-o.z)*o.s)<o.hx&&abs((qx-o.x)*o.s+(qz-o.z)*o.c)<o.hz)){ best=T2; RAY.o=o; } } } continue; } best=T; RAY.o=o; } } }
    RAY.t=best; }
  const n=ceil(RAY.t/6); for(let i=1;i<=n;i++){ const t=min(RAY.t,i*6),x=ox+dx*t,y=oy+dy*t,z=oz+dz*t; const g=max(hmIn(x,z),groundAt(x,z,y+3).y); if(y<g){ let a=(i-1)*6,b=t; for(let k=0;k<7;k++){ const m=(a+b)/2; if(oy+dy*m<groundAt(ox+dx*m,oz+dz*m,oy+dy*m+3).y) b=m; else a=m; } if(a<RAY.t){ RAY.t=a; RAY.o=null; RAY.ground=true; return a; } } }
  RAY.ground=false; return RAY.t;
}
const DISTRICTS=[[355,58,'The Shelf'],[58,115,'Blackstrand'],[115,149,'The Long Span'],[149,203,'Slagside'],[203,238,'Millrow'],[238,304,'The Spires'],[304,355,'Saltmarket']];
function districtAt(x,z){ if(z<PULZ) return pulDistrict(x,z); const r=len2(x,z),d=degOf(x,z); if(len2(x-ISL.x,z-ISL.z)<88) return 'The Cinder'; if(r<255) return 'The Kettle'; if(r>760) return 'Open water'; for(const q of DISTRICTS) if(inDeg(d,q[0],q[1])) return q[2]; return 'Cinder Bay'; }
function nearestEdge(x,z,filter){ let b=null,bd=1e9; for(let rad=60;rad<=400&&!b;rad*=2) EG.each(x-rad,z-rad,x+rad,z+rad,e=>{ if(filter&&!filter(e)) return; const s=clamp((x-e.a.x)*e.dx+(z-e.a.z)*e.dz,0,e.len),d=len2(e.a.x+e.dx*s-x,e.a.z+e.dz*s-z); if(d<bd){ bd=d; b=e; nearestEdge.s=s; nearestEdge.d=d; } }); return b; }
