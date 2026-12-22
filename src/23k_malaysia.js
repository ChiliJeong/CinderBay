// ============================================================ Malaysian landmarks, a prototype: twin towers joined by a sky
// bridge, a faceted supertall with a long spire, a lantern market street under a green canopy, and a corner mamak with its
// tables out on the pavement. Built right after the other landmarks and before the specials and the shops take their lots,
// so all of those keep clear of these.

const MY={};                                                                         // what went where (for the camera and checks)
const myR=(()=>{ let s=90210; return ()=>(s=s*16807%2147483647)/2147483647; })();  // its own dice: the city's own rolls are untouched
const myPick=a=>a[floor(myR()*a.length)];

// shop names as painted on the signs outside (by the same index as SIGNS; the shops keep their old names inside for now)
const MY_SIGN_NAMES=['RESTORAN SELERA','AH SENG BAR','SPA URUT TRADISI','KOPITIAM LAMA','BULAN BAR','KEDAI TALI LIM','ROTI PANAS','TUKANG JAHIT RAJU','THE SIXTH BELL','DOBI LAVA','PIZZA BATU PANAS','KEDAI BUKU PELITA','BRINE & BARREL','PIANO WONG','KEDAI LILIN','NASI KANDAR BESTARI',
 'KEDAI JAM TAN','BARANG LAMA','KOPI-O','IKAN SEGAR','MAGMA RECORDS','VELVET CRAB','TEH TARIK BIRU','TANGLUNG KERTAS','KEDAI PISAU','KEDAI PAYUNG','KLINIK GIGI','BANK PELABUHAN','KEDAI KASUT','KUNCI PENDUA','CAT BASAH','KUIH-MUIH',
 'BAIKI RADIO','NELAYAN JAYA','KEDAI LOAK','SPA BELERANG','TIKET FERI','DURIAN MALAM','DOBI WAP','KUALI TEMBAGA','GIM BASALT','RUMAH TUMPANGAN','KLINIK HAIWAN','TEMBIKAR','BAR BAWAH TANAH','TIDE TABLES','NASI LEMAK CORNER','KEDAI RUNCIT','MUZIUM BUTANG','FARMASI MALAM','KEDAI GUNTING','KEDAI PERKAKAS'];

// ---------------------------------------------------------------- sign art, in the lower half of the sign atlas
const MYS={};                                                                        // name -> [u0,v0,u1,v1]
function mySigns(g){
  const CJK='"Noto Sans CJK SC","Noto Sans SC","Source Han Sans SC","Microsoft YaHei","PingFang SC","Hiragino Sans GB","WenQuanYi Zen Hei","Heiti SC",sans-serif';
  const LAT='"Barlow Condensed","Arial Narrow",sans-serif',BIG='"Big Shoulders Stencil","Big Shoulders Stencil Display",Impact,sans-serif';
  const cell=(k,x,y,w,h,f)=>{ g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.translate(x,y); g.textAlign='center'; g.textBaseline='middle'; f(w,h); g.restore(); const e=2/2048; MYS[k]=[x/2048+e,(y+h)/2048-e,(x+w)/2048-e,y/2048+e]; };
  const txt=(t,font,col,x,y,maxW)=>{ g.font=font; g.fillStyle=col; const m=g.measureText(t).width,k=maxW?min(1,maxW/m):1; g.save(); g.translate(x,y); g.scale(k,1); g.fillText(t,0,0); g.restore(); };
  const box=(x,y,w,h,col)=>{ g.fillStyle=col; g.fillRect(x,y,w,h); },frame=(x,y,w,h,col,lw)=>{ g.strokeStyle=col; g.lineWidth=lw; g.strokeRect(x,y,w,h); };
  const lantern=(x,y,r)=>{ box(x-r*.45,y-r*1.12,r*.9,r*.24,'#e8b443'); box(x-r*.45,y+r*.88,r*.9,r*.24,'#e8b443'); g.fillStyle='#e0321c'; g.beginPath(); g.ellipse(x,y,r,r*.95,0,0,TAU); g.fill(); g.strokeStyle='rgba(110,8,0,.55)'; g.lineWidth=2; for(const k of [.35,.75]){ g.beginPath(); g.ellipse(x,y,r*k,r*.95,0,0,TAU); g.stroke(); } box(x-1.5,y+r*1.12,3,r*.75,'#e8b443'); };
  cell('gate',0,1024,1024,200,(w,h)=>{ box(0,0,w,h,'#8e140f'); frame(7,7,w-14,h-14,'#e8b443',6); frame(18,18,w-36,h-36,'#e8b443',2); lantern(100,96,44); lantern(w-100,96,44);
    txt('灯笼街',`900 108px ${CJK}`,'#f6c95c',w/2,84,560); txt('JALAN TANGLUNG',`700 42px ${LAT}`,'#f6c95c',w/2,160,600); });
  cell('mamak',0,1224,1024,120,(w,h)=>{ box(0,0,w,h,'#f7c51e'); box(0,84,w,36,'#0f7a3c'); box(0,80,w,4,'#c3161c'); frame(3,3,w-6,h-6,'#c3161c',4);
    txt('RESTORAN SINAR MAJU',`900 68px ${BIG}`,'#c3161c',w/2,44,960); txt('NASI KANDAR  •  ROTI CANAI  •  TEH TARIK  •  BUKA 24 JAM',`700 26px ${LAT}`,'#ffffff',w/2,103,980); });
  cell('menu',1024,1024,512,256,(w,h)=>{ box(0,0,w,h,'#1d3b2a'); frame(6,6,w-12,h-12,'#c9a45a',4); txt('MENU',`900 40px ${BIG}`,'#f6e7c1',w/2,34);
    [['ROTI CANAI','1.50'],['ROTI TELUR','2.50'],['NASI LEMAK','3.50'],['MEE GORENG','6.50'],['TEH TARIK','2.20'],['KOPI-O','1.80'],['MILO AIS','3.00'],['LIMAU AIS','2.50']].forEach(([n,p],i)=>{ const x=i<4?24:268,y=84+(i%4)*42; g.textAlign='left'; txt(n,`600 28px ${LAT}`,'#f2ead8',x,y); g.textAlign='right'; txt('RM '+p,`600 28px ${LAT}`,'#ffd98e',x+222,y); g.textAlign='center'; }); });
  cell('tv',1536,1024,256,144,(w,h)=>{ for(let i=0;i<8;i++) box(i*32,0,32,h,i%2?'#2f8f3a':'#38a043'); g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=2; g.strokeRect(10,10,w-20,h-20); g.beginPath(); g.moveTo(w/2,10); g.lineTo(w/2,h-10); g.stroke(); g.beginPath(); g.arc(w/2,h/2,20,0,TAU); g.stroke();
    for(let i=0;i<14;i++){ g.fillStyle=i%2?'#d8241c':'#f2f2f2'; g.beginPath(); g.arc(24+(i*67)%208,22+(i*41)%100,4,0,TAU); g.fill(); } box(8,8,74,20,'rgba(10,20,40,.85)'); txt('2 - 1',`700 16px ${LAT}`,'#fff',45,19); });
  ['茶室','金铺','药材','布庄','酒家','饼家','福','当铺'].forEach((t,i)=>cell('ban'+i,1024+i*64,1280,64,256,(w,h)=>{ box(0,0,w,h,'#b3171a'); frame(4,4,w-8,h-8,'#e8b443',3); const c=[...t]; c.forEach((ch,k)=>txt(ch,`900 ${c.length===1?54:46}px ${CJK}`,'#f6c95c',w/2,h/2+(k-(c.length-1)/2)*60,56)); }));
  cell('kembar',0,1384,512,96,(w,h)=>{ box(0,0,w,h,'#d9dde1'); frame(5,5,w-10,h-10,'#7d858c',3); txt('MENARA KEMBAR',`800 52px ${LAT}`,'#2a3038',w/2,50,470); });
  cell('puncak',512,1384,512,96,(w,h)=>{ box(0,0,w,h,'#1f2a33'); frame(5,5,w-10,h-10,'#9fb3c2',3); txt('MENARA PUNCAK',`800 52px ${LAT}`,'#e8eef2',w/2,50,470); });
}

// ---------------------------------------------------------------- helpers
const MYF=3.7;                                                                       // a floor in the towers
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
function myOpen(deg,r,search){ const [cx,cz]=pol(deg,r); let best=null; for(let dx=-search;dx<=search;dx+=2) for(let dz=-search;dz<=search;dz+=2){ const x=cx+dx,z=cz+dz,c=myClear(x,z)-len2(dx,dz)*.02; if(!best||c>best[2]) best=[x,z,c]; } return best; }
function myFoot(x,z,r,h,round=true){ const o=mkObb(x,z,r,r,0); o.h=h; o.round=round; claim(o); BLD.push(o); return o; }

function buildMalaysia(){ myTwins(); mySupertall(); myLanternStreet(); myMamak(); }

// ---------------------------------------------------------------- the twin towers, either side of the 250 degree street
function myTwins(){
  const e=EDGES.find(q=>q.rad===2&&abs(q.deg-250)<.1); if(!e){ console.warn('no street for the twin towers'); return; }
  const R=14,D=29.5,px=-e.dz,pz=e.dx,T=[[e.mx+px*D,e.mz+pz*D],[e.mx-px*D,e.mz-pz*D]],steel=hex(0xbdc3ca),seed=[31,57];
  const shine={c:hex(0xd9dee3),m:MAT.GLOSS,a:.45},stone=hex(0xd6cfc0);
  const yg=min(hmAt(...T[0]),hmAt(...T[1]));                                       // one datum for both, so the bridge sits level
  MY.twins=[];
  T.forEach(([x,z],k)=>{ const [ox,oz]=T[1-k],phi=atan2(oz-z,ox-x),rot=phi-PI/8,mb=mainAt(x,z),y0=yg-1.5,sd=seed[k];
    myBig(x,z); MY.twins.push({x,z,y:yg});
    // podium: three floors of shops and a stone skirt
    const Pp=myCircle(R*1.18,28,rot); myWalls(mb,Pp,x,z,y0,yg+3*MYF,yg,2,stone,3,sd,1); myCap(mb,Pp,x,z,yg+3*MYF,hex(0x8c877e));
    // the shaft and its setbacks, each a smaller star; the windows count floors from each tier's foot
    const tiers=[[0,50,1],[50,56,.9],[56,61,.8],[61,65,.7],[65,68,.58],[68,70,.46]];
    for(const [f0,f1,s] of tiers){ const P=myStar(R*s,rot),a=f0?yg+f0*MYF:yg+3*MYF; myWalls(mb,P,x,z,a,yg+f1*MYF,f0?yg+f0*MYF:yg+3*MYF,7,steel,f1-(f0||3),sd+f0); myCap(mb,P,x,z,yg+f1*MYF,hex(0x9a9fa6)); }
    // the round annex on the far side
    { const bx=x-cos(phi)*R*1.02,bz=z-sin(phi)*R*1.02; for(const [f0,f1,s] of [[3,38,1],[38,41,.85],[41,44,.7]]){ const P=myCircle(R*.42*s,18,rot); myWalls(mb,P,bx,bz,yg+f0*MYF,yg+f1*MYF,yg+f0*MYF,7,steel,f1-f0,sd+90); myCap(mb,P,bx,bz,yg+f1*MYF,hex(0x9a9fa6)); } }
    // the pinnacle: a stepped cone, a ball, rings and a needle
    const yt=yg+70*MYF; mb.cyl(x,yt,z,R*.4,R*.25,6,16,shine); mb.cyl(x,yt+6,z,R*.25,R*.13,7,16,shine); mb.blob(x,yt+15,z,1.5,1.5,1.5,shine,3,0,1,1);
    for(let i=0;i<4;i++) mb.cyl(x,yt+18+i*3.4,z,1.5-i*.22,1.5-i*.22,.35,14,shine); mb.tube([x,yt+12,z],[x,yt+52,z],.6,8,shine,.1); mb.box(x,yt+52,z,.25,.5,.25,{c:[1,.1,.05],m:MAT.BLINK,s:12+k});
    // the sign on the podium, facing the street between the towers
    myBoardW(mb,x+cos(phi)*R*1.19,yg+4.4,z+sin(phi)*R*1.19,cos(phi),sin(phi),9,1.7,MYS.kembar,80);
    for(const yw of [rot+PI/4,rot]) addCol(x,z,R*.707,R*.707,yw,y0-1,yt,'b');
    for(const yw of [0,PI/4]) addCol(x,z,R*1.18*.93,R*1.18*.93,yw,y0-1,yg+3*MYF,'b');
    myFoot(x,z,R*1.18,70*MYF);
  });
  // the sky bridge on the 41st and 42nd floors, and the legs under it down to the 29th
  const [A,B]=T,ux=(B[0]-A[0])/(2*D),uz=(B[1]-A[1])/(2*D),a=[A[0]+ux*R*.84,A[1]+uz*R*.84],b=[B[0]-ux*R*.84,B[1]-uz*R*.84],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=len2(b[0]-a[0],b[1]-a[1]),yb=yg+41*MYF,mb=mainAt(m[0],m[1]);
  myBig(m[0],m[1]); const o=mkObb(m[0],m[1],2.5,L/2,atan2(ux,uz)); walls(mb,o,2.5,L/2,0,0,yb,yb+2*MYF,yb,7,steel,2,0,44); flatTop(mb,o,2.5,L/2,0,0,yb+2*MYF,.3,hex(0x9a9fa6)); lbox(mb,o,0,yb-.4,0,2.6,.4,L/2,{c:hex(0x8d939a)});
  for(const p of [a,b]) mb.tube([m[0],yb-.2,m[1]],[p[0],yg+29*MYF,p[1]],.6,8,shine,.6);
}

// ---------------------------------------------------------------- the supertall at the head of the lantern street: faceted glass, a long spire
function mySupertall(){
  const at=myOpen(315,553,18); if(!at){ console.warn('no room for the supertall'); return; }
  const [x,z,clr]=at,P=min(23,clr-1.5),R0=min(18.5,P-3.5),yaw=atan2(x,z),yg=hmAt(x,z),y0=yg-1.5,mb=mainAt(x,z),seed=77,glass=hex(0x7d93a6),shine={c:hex(0xdfe5ea),m:MAT.GLOSS,a:.45};
  myBig(x,z); MY.tall={x,z,y:yg,P,R0};
  // the podium: a mall of four floors
  const face=1.5*PI-yaw,Pp=myCircle(P,8,face+PI/8); myWalls(mb,Pp,x,z,y0,yg+4*MYF+.5,yg,1,hex(0x3a4a52),4,seed,1); myCap(mb,Pp,x,z,yg+4*MYF+.5,hex(0x6d6a65));
  myBoardW(mb,x+cos(face)*(P*cos(PI/8)+.06),yg+5.2,z+sin(face)*(P*cos(PI/8)+.06),cos(face),sin(face),10,1.9,MYS.puncak,90);
  // the tower: twelve sides, every other corner set back, flipping each band, so the glass breaks into diamonds
  const N=12,K=10,H=315,yB=yg+4*MYF,rad=t=>R0*(1-.42*pow(t,1.35)),U=5;
  const ring=(i,y,r)=>{ const out=[]; for(let j=0;j<=N;j++){ const a=yaw-j*TAU/N,f=((i+j)&1)?.9:1; out.push([x+cos(a)*r*f,y,z+sin(a)*r*f]); } return out; };
  const rings=[]; for(let i=0;i<=K;i++) rings.push({y:yB+H*i/K,P:ring(i,yB+H*i/K,rad(i/K))});
  const top=rad(1); for(const [dy,f] of [[9,.72],[17,.44],[24,.2]]){ const i=rings.length; rings.push({y:yB+H+dy,P:ring(i,yB+H+dy,top*f)}); }
  for(let i=0;i<rings.length-1;i++){ const lo=rings[i],hi=rings[i+1],vb=i<K/2?yB:yB+H/2,mat={c:glass,m:MAT.FACADE,s:seed+i,p:1,q:63<<2},V=y=>(y-vb)/MYF;
    for(let j=0;j<N;j++){ const A=lo.P[j],B=lo.P[j+1],C=hi.P[j+1],Dd=hi.P[j],ua=[j*U,V(A[1])],ub=[(j+1)*U,V(B[1])],uc=[(j+1)*U,V(C[1])],ud=[j*U,V(Dd[1])];
      if(((i+j)&1)===0){ mb.tri(A,B,C,mat,ua,ub,uc); mb.tri(A,C,Dd,mat,ua,uc,ud); } else { mb.tri(A,B,Dd,mat,ua,ub,ud); mb.tri(B,C,Dd,mat,ub,uc,ud); } } }
  const last=rings[rings.length-1]; for(let j=0;j<N;j++) mb.tri([x,last.y,z],last.P[j],last.P[j+1],{c:hex(0x9aa4ad)});
  const ys=last.y; mb.tube([x,ys-3,z],[x,ys+95,z],top*.2*.95,8,shine,.18); for(const [dy,r] of [[8,1.6],[22,1.2],[40,.8]]) mb.cyl(x,ys+dy,z,r,r,.4,10,shine); mb.box(x,ys+95,z,.25,.5,.25,{c:[1,.1,.05],m:MAT.BLINK,s:21});
  for(const yw of [0,PI/4]) addCol(x,z,P*.92,P*.92,yaw+yw,y0-1,yB,'b'); addCol(x,z,R0*.8,R0*.8,yaw,yB,ys,'b');
  myFoot(x,z,P,(ys-yg));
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
  MY.mamak={o,yg,yf,ax}; o.h=11.6; claim(o); BLD.push(o);
  { const fp=LW(o,0,HZ+3),sp=LW(o,ax*(HX+2),0); POI.mamak={key:'mamak',x:fp[0],z:fp[1],y:yg,yaw:o.yaw,b:o,name:'RESTORAN SINAR MAJU'}; POI.mamak2={key:'mamak2',x:sp[0],z:sp[1],y:yg,yaw:o.yaw}; }   // keeps street trees and lamps off the tables and the signs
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
  for(let i=0;i<3;i++){ const p=LW(o,ax*(1.6+i*.62),-HZ+.72); db.cyl(p[0],yf+.95,p[1],.24,.22,.55,12,steel); db.cyl(p[0],yf+1.5,p[1],.1,.1,.08,8,dark); }
  myBoard(db,o,-ax*1.0,-HZ+.32,yf+2.25,2.6,1.3,MYS.menu,40,1);
  // the telly on the party wall, the football on
  { const p=LW(o,-ax*(HX-.34),-1.5),fx=ax*o.c,fz=-ax*o.s; db.box(p[0],yf+2.55,p[1],.06,.95,.85,dark,o.yaw); myBoardW(db,p[0]+fx*.07,yf+2.62,p[1]+fz*.07,fx,fz,1.6,.82,MYS.tv,70); }
  // strip lights and fans on the ceiling
  for(const lx of [-3,0,3]) for(const lz of [-3.5,0,3.5]){ lbox(db,o,lx,FL-.12,lz,.05,.06,.62,{c:hex(0xe8e8e8)}); lbox(db,o,lx,FL-.16,lz,.035,.04,.58,{c:[1,1,.96],m:MAT.GLOW,p:70}); }
  for(const [lx,lz] of [[-1.5,-1.8],[1.5,-1.8],[-1.5,2.2],[1.5,2.2]]){ const p=LW(o,lx,lz); db.cyl(p[0],FL-.55,p[1],.02,.02,.55,4,dark); db.cyl(p[0],FL-.65,p[1],.14,.12,.12,10,{c:hex(0xe9e6df)}); for(let i=0;i<3;i++) db.box(p[0],FL-.6,p[1],.62,.012,.06,{c:hex(0xe9e6df)},o.yaw+i*TAU/3+.4+lx); }
  for(const lz of [-2.5,3]){ const p=LW(o,0,lz); LAMPS.push({x:p[0],z:p[1],y:FL-.5,r:10,c:LC.white}); }
  // the roti stall at the corner, out front
  { const p=LW(o,ax*(HX-1.3),HZ+1.1),y=gy(p[0],p[1]); db.box(p[0],y,p[1],.75,.9,.5,steel,o.yaw); db.cyl(p[0],y+.9,p[1],.46,.46,.05,16,dark); db.box(p[0],y+.9,p[1],.7,.02,.5,{c:hex(0xcfc6b4)},o.yaw); }
  // the signboard, on both street faces
  myBoard(mb,o,0,HZ+.05,FL+.05,2*HX-.3,1.3,MYS.mamak,80,1);
  { const s=mkObb(o.x,o.z,HZ,HX,o.yaw+ax*PI/2); myBoard(mb,s,0,HX+.05,FL+.05,2*HZ-.3,1.3,MYS.mamak,80,1); awning(db,s,1.5,FL-.05,HX+.05,2*HZ-5,1.6,hex(0x1f6b3a)); }
  awning(db,o,0,FL-.05,HZ+.05,2*HX-.6,2.6,hex(0x1f6b3a));
  // tables and plastic chairs: packed inside, and a row out on the avenue pavement under the awning
  const CH=[0xc8352b,0x2f5fa8,0x3c8a4e,0xe08a2c,0xe8e4da,0xc8352b,0x2f5fa8].map(hex);
  const chair=(x,y,z,yw,c)=>{ const m={c}; db.box(x,y+.42,z,.21,.035,.21,m,yw); for(const [a,b] of [[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]]){ const q=[x+a*cos(yw)+b*sin(yw),z-a*sin(yw)+b*cos(yw)]; db.box(q[0],y,q[1],.018,.43,.018,m,yw); } const bq=[x-.2*sin(yw),z-.2*cos(yw)]; db.box(bq[0],y+.45,bq[1],.21,.4,.018,m,yw); };
  const table=(lx,lz,out)=>{ const p=LW(o,lx,lz),y=out?gy(p[0],p[1]):yf,yw=o.yaw+(myR()-.5)*.25; db.box(p[0],y+.72,p[1],.4,.035,.4,{c:hex(0xdcd8cf),m:MAT.GLOSS,a:.3},yw); db.cyl(p[0],y,p[1],.04,.04,.72,6,steel); db.cyl(p[0],y,p[1],.25,.22,.04,10,steel);
    for(let i=0;i<4;i++){ if(myR()<.12) continue; const a=yw+i*PI/2,d=.62+myR()*.08; chair(p[0]+sin(a)*d,y,p[1]+cos(a)*d,a+PI+(myR()-.5)*.5,myPick(CH)); }
    if(myR()<.7){ const g=[p[0]+(myR()-.5)*.4,p[1]+(myR()-.5)*.4]; db.cyl(g[0],y+.755,g[1],.04,.045,.13,8,{c:hex(myR()<.5?0xb87a3a:0xe9dcc2),m:MAT.GLOSS,a:.4}); } };
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) table(ax*(HX-1.5-i*2.25),HZ-1.5-j*2.4,false);
  for(let i=0;i<4;i++) table(ax*(HX-1.6-i*2.7)-(i===0?ax*.6:0),HZ+1.6+(i===0?.4:0)+(yf-yg>.08?.3*ceil((yf-yg)/.18):0),true);
}
