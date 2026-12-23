// ============================================================ the lake and the fountains: still water and moving water
// A pond is a flat sheet of water in a basin (the twin towers' lake, a fountain's pools), drawn after the sea with the pond
// shader (11_shaders.js), which looks through it at the floor and mirrors the city on it. A fount is a jet or a sheet of water
// in the air, drawn with the see-through effects by the flow shader. Where a fount comes down in a pond it stirs up rings and
// white water there and throws up spray. Everything here is only worked on, and drawn, near the camera.
const PONDS=[], FOUNTS=[], WG=9.8;
const POND_LOOK={                                   // tint: absorption per metre, roughness; deep: the colour of deep water, caustics
  lake:{tint:[.95,.32,.30,.5],deep:[.012,.056,.050,.22]},
  pool:{tint:[.40,.10,.085,.55],deep:[.030,.170,.180,1]},
};
// P: the outline as [x,z] points (or circle: [x,z,radius,sides] for a round pool), y: the water's height
function addPond(P,y,look,o={}){ const V=[],put=(x,z,e)=>V.push(x,y,z,e); let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
  if(o.circle){ const [cx,cz,R,n]=o.circle; P=myCircle(R,n).map(([a,b])=>[cx+a,cz+b]); for(let i=0;i<n;i++){ const a=P[i],b=P[(i+1)%n]; put(cx,cz,R); put(a[0],a[1],0); put(b[0],b[1],0); } }
  else for(const t of myEars(P)) for(const k of t) put(P[k][0],P[k][1],9);
  for(const [x,z] of P){ x0=min(x0,x); x1=max(x1,x); z0=min(z0,z); z1=max(z1,z); }
  const p={x:(x0+x1)/2,z:(z0+z1)/2,r:len2(x1-x0,z1-z0)/2,y,L:POND_LOOK[look],data:new Float32Array(V),n:V.length/4,vao:null,J:new Float32Array(64),nj:0,lite:[0,0,0],far:o.far||260};
  PONDS.push(p); return p; }
// a jet: from p0, launched at v0, for T seconds until it lands; o.r0/o.r1 its thickness at either end, o.brk where it breaks up
function addJet(p0,v0,T,o={}){ const f={shape:0,p0,v0,T,r0:o.r0??.035,r1:o.r1??.05,brk:o.brk??.72,seed:R()*9,light:[0,0,0],a:1,pond:o.pond||null,splash:o.splash??1,R:o.R??.22,spray:o.spray??1,anim:o.anim||null,i:o.i|0,far:o.far||120,top:o.top||0,lc:o.lc||null};
  FOUNTS.push(f); return f; }
// a sheet: water spilling all round the rim (radius r) of a bowl centred on p0, leaving it at vh outwards and vy upwards
function addSheet(p0,r,vh,vy,T,o={}){ const f=addJet(p0,[vh,vy,0],T,{brk:.6,R:.16,splash:.55,...o}); f.shape=1; f.r0=r; f.n=o.n||8; f.one=!!o.one; return f; }   // one: it lands as one patch, not a ring
const jetLand=f=>{ const T=f.T,v=f.v0,p=f.p0; return f.shape?[p[0],p[1]+v[1]*T-WG/2*T*T,p[2],f.r0+v[0]*T]:[p[0]+v[0]*T,p[1]+v[1]*T-WG/2*T*T,p[2]+v[2]*T,0]; };
// how long something launched upwards at vy takes to fall dh below where it started
const fallT=(vy,dh)=>(vy+sqrt(max(0,vy*vy+2*WG*dh)))/WG;

// ---- every frame: work the shows, gather where water lands in each pond, throw spray
let wSpr=0;
function updateWater(dt){ const t=GAME.t,cx=CAM.x,cz=CAM.z; for(const p of PONDS){ p.nj=0; p.nl=0; p.lite[0]=p.lite[1]=p.lite[2]=0; p.near=len2(p.x-cx,p.z-cz)<p.far+p.r; }
  wSpr-=dt; const spr=wSpr<=0; if(spr) wSpr=1/30;
  for(const f of FOUNTS){ const d=len2(f.p0[0]-cx,f.p0[2]-cz); f.vis=d<f.far; if(!f.vis) continue; if(f.anim) f.anim(f,t); else if(f.lc) for(let k=0;k<3;k++) f.light[k]=f.lc[k]*SKY.night; if(f.a<=.01) continue;
    const L=jetLand(f),P=f.pond;
    if(P&&P.near){ const add=(x,z,s,R_)=>{ if(P.nj<16){ const o=P.nj++*4; P.J[o]=x; P.J[o+1]=z; P.J[o+2]=s; P.J[o+3]=R_; } };
      if(f.shape&&f.one) add(L[0],L[2],f.splash*f.a,L[3]+f.R); else if(f.shape) for(let i=0;i<f.n;i++){ const a=(i+.5)/f.n*TAU+f.seed; add(L[0]+cos(a)*L[3],L[2]+sin(a)*L[3],f.splash*f.a,f.R); } else add(L[0],L[2],f.splash*f.a,f.R);
      for(let k=0;k<3;k++) P.lite[k]+=f.light[k]; P.nl++; }
    if(spr&&d<70&&GFX.quality>0){ const k=f.spray*f.a*(d<30?1:.5);           // spray where it lands, mist off the top of the tall ones
      if(R()<k*(f.shape?.9:.8)){ let x=L[0],z=L[2]; if(f.shape){ const a=R()*TAU; x+=cos(a)*L[3]; z+=sin(a)*L[3]; } const s=f.shape?.22:.28*(1+f.R);
        emit(0,x+rr(-.1,.1),L[1]+.05,z+rr(-.1,.1),rr(-.4,.4),rr(.5,1.4)*(1+f.R),rr(-.4,.4),s,s*1.2,1,1,1,.5,rr(.45,.8),3.5,.8); }
      if(f.top&&R()<k*.5){ const y=f.p0[1]+f.v0[1]*f.T-WG/2*f.T*f.T; emit(0,f.p0[0]+rr(-.4,.4),y+rr(-.3,.2),f.p0[2]+rr(-.4,.4),.45+rr(-.2,.2),rr(.1,.5),.15+rr(-.2,.2),.7*f.top,.9*f.top,.92,.94,.96,.10,rr(1.4,2.4),0,.5,1,rr(-.4,.4)); } }
    if(f.top&&d<120) jetDrops(f,t); }
}
// drops falling back round a tall jet: worked out from the time, so they cost nothing to keep
function jetDrops(f,t){ const T=f.T,h=f.v0[1]*T-WG/2*T*T,y0=f.p0[1]+h;
  for(let k=0;k<26;k++){ const q=hash01(k*7.31+f.seed),r2=hash01(k*3.17+f.seed*1.3),rate=.7+q*.5,u=(t*rate+q*5.7)%1,a=r2*TAU+k*.4,vh=.4+q*1.1,vy=.3+r2*.9,ft=fallT(vy,h),s=u*ft;
    const y=y0+vy*s-WG/2*s*s; if(y<f.p0[1]-.02) continue; sprite(5,f.p0[0]+cos(a)*vh*s,y,f.p0[2]+sin(a)*vh*s,.035+q*.02,.85,.9,.95,.7*f.a,0,2.4); } }

// ---- drawing
let tubeM=null, sheetM=null;
function unitMesh(nu,nv){ const v=[],ix=[]; for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) v.push(i/nu,j/nv); for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1; ix.push(a,b,d,a,d,c); }
  const vao=gl.createVertexArray(); gl.bindVertexArray(vao); const vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW); gl.bindVertexArray(null); return {vao,n:ix.length}; }
function drawPonds(){ const p=P_.pond; let on=false;
  for(const P of PONDS){ if(!P.near||!sphVis(P.x,P.y,P.z,P.r)) continue;
    if(!on){ on=true; gl.useProgram(p.p); gl.uniform1i(p.u.uSteps,min(GFX.waterSteps,16)); }
    if(!P.vao){ P.vao=gl.createVertexArray(); gl.bindVertexArray(P.vao); const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,P.data,gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0); }
    const L=P.L; gl.uniform4fv(p.u.uTint,L.tint); gl.uniform4fv(p.u.uDeep,L.deep); const k=1/max(1,P.nl); gl.uniform4f(p.u.uLite,P.lite[0]*k,P.lite[1]*k,P.lite[2]*k,0); gl.uniform1i(p.u.uNJ,P.nj); if(P.nj) gl.uniform4fv(p.u.uJ,P.J);
    gl.bindVertexArray(P.vao); gl.drawArrays(gl.TRIANGLES,0,P.n); GFX.draws++; } }
function drawFlows(){ const p=P_.flow; let on=false;
  for(const f of FOUNTS){ if(!f.vis||f.a<=.01) continue; const L=jetLand(f),top=f.p0[1]+max(0,f.v0[1])**2/(2*WG); if(!sphVis((f.p0[0]+L[0])/2,(f.p0[1]+top)/2,(f.p0[2]+L[2])/2,max(top-L[1],len2(L[0]-f.p0[0],L[2]-f.p0[2]))+L[3]+1)) continue;
    if(!on){ on=true; gl.useProgram(p.p); if(!tubeM){ tubeM=unitMesh(10,26); sheetM=unitMesh(64,12); } }
    const m=f.shape?sheetM:tubeM; gl.uniform4f(p.u.uA,f.p0[0],f.p0[1],f.p0[2],f.shape); gl.uniform4f(p.u.uB,f.v0[0],f.v0[1],f.v0[2],f.T); gl.uniform4f(p.u.uC,f.r0,f.r1,f.brk,f.seed); gl.uniform4f(p.u.uD,f.light[0],f.light[1],f.light[2],f.a);
    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0); GFX.draws++; } }
