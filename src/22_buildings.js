// ============================================================ shop signs, adverts, buildings
const SIGNS=['SALT & LEMON','TWO EELS BAR','PUMICE BATHS','OLD NET CAFE','THE BOILER ROOM',"KNOTT'S KNOTS",'WARM BREAD','MOTH TAILORS','THE SIXTH BELL','LAVA LAUNDRY','HOT STONE PIZZA','DRIFTWOOD BOOKS','BRINE & BARREL','OCTAVE PIANOS','CANDLE DEPT.','FIG & FENNEL',
 'SLOW CLOCKS','SECOND ANCHOR','KELP!','TIN FISH CO.','MAGMA RECORDS','VELVET CRAB','BLUE KETTLE TEA','PAPER LANTERNS','GOOD KNIVES','UMBRELLA HOSPITAL','PEBBLE DENTAL','HARBOR CREDIT','LOUD SHOES','SPARE KEYS','WET PAINT CO.','CRUMB',
 'HUM RADIO REPAIR','GULL & DAUGHTER','LOST CARGO','SULFUR SPA','FERRY TICKETS','MIDNIGHT FRUIT','STEAM PRESS','COPPER PAN','BASALT GYM','ROPE WALK INN','SEA DOG VETS','CLAY & KILN','THE DAMP CELLAR','TIDE TABLES','LONG LUNCH','PICKLE EXCHANGE','BUTTON MUSEUM','NIGHT PHARMACY','BARNACLE BARBER','HARDER WARE'];
const SPECIAL_SIGNS=['TOLLIVER TOWING','SUDS CAR WASH','SPANNER & CO.','BAIT & TACKLE','SUNDAY NOODLES','POLICE DEPARTMENT','ST. ELMO HOSPITAL','VANE HOLDINGS','FUMAROLE FM','THE LOW DOOR','HOTEL MAREMOTO','NIGHT MARKET'];
const ATH=3072;                                  // the sign atlas is 2048 across and this many pixels high
const signUV=i=>{ if(i>=64) return MYS['pul_shop'+(i-64)]; const c=i%4,r=floor(i/4); return [c/8+.002,((r+1)*64-4)/ATH,(c+1)/8-.002,(r*64+4)/ATH]; };   // from 64 on: the island's shops (23r_island.js)
const adUV=i=>{ const c=i%2,r=floor(i/2); return [.5+c/4+.002,((r+1)*256-4)/ATH,.5+(c+1)/4-.002,(r*256+4)/ATH]; };
const SPEC_AT=n=>52+SPECIAL_SIGNS.indexOf(n);
function buildAtlas(){
  const c=document.createElement('canvas'); c.width=2048; c.height=ATH; const g=c.getContext('2d'); g.textAlign='center'; g.textBaseline='middle';
  const bg=['#1d3a3a','#7a2318','#e8dcc2','#23304a','#c98a1e','#3d2436','#f0e6d2','#2c4a2e','#141414','#b8452a'], fg=['#f6e7c1','#ffd9a0','#7a2318','#f2ead8','#1b1410','#ffc46b','#20403f','#f3e4b8','#ff8a4a','#fff3dc'];
  const F=['900 40px "Big Shoulders Stencil","Big Shoulders Stencil Display",Impact,sans-serif','700 34px Georgia,serif','italic 700 36px Georgia,serif','800 34px "Barlow Condensed","Arial Narrow",sans-serif','700 32px "Trebuchet MS",sans-serif'];
  const fit=(t,w,x,y)=>{ const m=g.measureText(t).width,k=min(1,w/m); g.save(); g.translate(x,y); g.scale(k,1); g.fillText(t,0,0); g.restore(); };
  [...SIGNS,...SPECIAL_SIGNS].forEach((t,i)=>{ const x=i%4*256,y=floor(i/4)*64,k=i<52?(i*7)%10:[4,1,3,0,9,2,6,8,5,7,0,9][i-52]; g.fillStyle=bg[k]; g.fillRect(x,y,256,64); g.strokeStyle=fg[k]; g.globalAlpha=.7; g.lineWidth=3; if(i%3) g.strokeRect(x+6,y+6,244,52); g.globalAlpha=1; g.fillStyle=fg[k]; g.font=F[i%5]; fit(t,222,x+128,y+34); });
  const ad=(i,f)=>{ g.save(); g.beginPath(); g.translate(1024+i%2*512,floor(i/2)*256); g.rect(0,0,512,256); g.clip(); f(); g.restore(); };
  const T=(t,s,x,y,col,al='center',ft='900')=>{ g.textAlign=al; g.fillStyle=col; g.font=`${ft} ${s}px "Big Shoulders Stencil","Big Shoulders Stencil Display",Impact,sans-serif`; g.fillText(t,x,y); g.textAlign='center'; }, S=(t,s,x,y,col,al='center')=>{ g.textAlign=al; g.fillStyle=col; g.font=`600 ${s}px "Barlow Condensed","Arial Narrow",sans-serif`; g.fillText(t,x,y); g.textAlign='center'; };
  const rect=(x,y,w,h,col)=>{ g.fillStyle=col; g.fillRect(x,y,w,h); }, circ=(x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }, poly=(p,col)=>{ g.fillStyle=col; g.beginPath(); p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.fill(); };
  ad(0,()=>{ rect(0,0,512,256,'#10191f'); for(let i=0;i<9;i++) rect(290+i*24,200-i*17,18,80+i*17,i%2?'#c9b27a':'#8e7c50'); T('VANE',92,34,92,'#f2e3b5','left'); S('We own the view.',34,38,160,'#cbbf98','left'); S('VANE HOLDINGS  /  COMING UP EVERYWHERE',17,38,222,'#8d8566','left'); });
  ad(1,()=>{ rect(0,0,512,256,'#b8371c'); for(let i=6;i>0;i--) circ(120,150,i*26,i%2?'#f5c04a':'#b8371c'); poly([[70,256],[104,120],[136,120],[170,256]],'#1b1210'); T('FUMAROLE FM',64,342,92,'#fff0cf'); S('88.8  LOUDER THAN THE MOUNTAIN',27,342,150,'#ffd98e'); });
  ad(2,()=>{ rect(0,0,512,256,'#f3dfae'); circ(128,138,86,'#b33a22'); circ(128,138,72,'#f7eed8'); g.strokeStyle='#e0a032'; g.lineWidth=8; for(let i=0;i<6;i++){ g.beginPath(); g.moveTo(74,110+i*13); g.bezierCurveTo(100,84+i*15,150,150+i*9,184,108+i*13); g.stroke(); } g.strokeStyle='#5a3420'; g.lineWidth=7; g.beginPath(); g.moveTo(170,40); g.lineTo(116,150); g.moveTo(196,48); g.lineTo(132,156); g.stroke(); T('SUNDAY NOODLES',54,352,96,'#7d2413'); S('Open until the lava comes.',30,352,152,'#5a3420'); });
  ad(3,()=>{ rect(0,0,512,256,'#1f5a4b'); for(let i=0;i<13;i++){ g.strokeStyle=i%2?'#7fc08a':'#3f8f6d'; g.lineWidth=12; g.beginPath(); g.moveTo(i*44,256); g.bezierCurveTo(i*44+30,190,i*44-30,140,i*44+10,90+i%3*26); g.stroke(); } T('KELP!',124,256,92,'#f8f1c9'); S('The snack that clings.',34,256,178,'#f8f1c9'); });
  ad(4,()=>{ rect(0,0,512,256,'#8fd3d6'); for(let i=0;i<26;i++) circ((i*97)%512,(i*53)%256,10+(i*7)%26,'rgba(255,255,255,.55)'); T('SUDS',128,256,100,'#12434a'); S('Get clean. No questions.',36,256,190,'#12434a'); });
  ad(5,()=>{ rect(0,0,512,256,'#e9a03c'); circ(400,90,52,'#fff1c8'); poly([[230,256],[330,96],[372,96],[470,256]],'#4a2a24'); poly([[318,116],[330,96],[372,96],[388,120],[352,134]],'#d8472a'); T('KETTLE HOT SPRINGS',42,20,60,'#3a1d18','left'); S('Now with 40% less sulfur.',28,22,108,'#3a1d18','left'); });
  ad(6,()=>{ rect(0,0,512,160,'#d8cbb0'); rect(0,160,512,96,'#215c6b'); poly([[90,172],[420,172],[390,204],[126,204]],'#f4ede0'); rect(170,128,170,44,'#f4ede0'); rect(220,92,26,40,'#c8472a'); for(let i=0;i<6;i++) rect(182+i*26,140,14,14,'#215c6b'); T('RING LINE',60,256,48,'#1d3a44'); S('Nowhere and back, hourly.',28,256,232,'#e9e0c9'); });
  ad(7,()=>{ rect(0,0,512,256,'#2c2a44'); g.fillStyle='#f0b93a'; g.beginPath(); g.roundRect(60,120,170,62,24); g.fill(); g.beginPath(); g.roundRect(92,76,104,60,22); g.fill(); circ(100,184,24,'#111'); circ(192,184,24,'#111'); circ(100,184,10,'#ccc'); circ(192,184,10,'#ccc'); T('PICO',110,372,92,'#f7efd8'); S('The car for one and a half.',29,372,172,'#f0b93a'); });
  mySigns(g);
  TEX.atlas=mkTex(2048,ATH,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,c,{mip:true,aniso:8});
}

// ---------------------------------------------------------------- footprints
const BLD=[],FOOT=new Grid(24),POI={},FHT=[3.1,3.7,3.6,3.3,4.2,3.2,3.2,3.5],BWT=[2.7,2.1,2.8,2.6,4.2,3.2,3.4,3.6];
const mkObb=(x,z,hx,hz,yaw)=>({x,z,hx,hz,yaw,c:cos(yaw),s:sin(yaw)});
const LW=(o,lx,lz)=>[o.x+lx*o.c+lz*o.s,o.z-lx*o.s+lz*o.c];
const ext=o=>[abs(o.hx*o.c)+abs(o.hz*o.s),abs(o.hx*o.s)+abs(o.hz*o.c)];
function lotFree(o,own,zone){
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){ const [x,z]=LW(o,a*o.hx,b*o.hz); if(landD(x,z)<9||hmAt(x,z)<1.1) return false; for(const q of RESV) if(q!==zone&&inZone(x,z,q)) return false; const r=len2(x,z); if(r<285) return false; }
  const [ex,ez]=ext(o); if(FOOT.each(o.x-ex,o.z-ez,o.x+ex,o.z+ez,f=>obbHit(o.x,o.z,o.hx,o.hz,o.c,o.s,f.x,f.z,f.hx,f.hz,f.c,f.s,false))) return false;
  return !EG.each(o.x-ex-9,o.z-ez-9,o.x+ex+9,o.z+ez+9,e=>e!==own&&obbHit(o.x,o.z,o.hx,o.hz,o.c,o.s,e.mx,e.mz,e.hw+e.sw-.15,e.len/2+1,cos(e.yaw),sin(e.yaw),false));
}
function claim(o){ const [ex,ez]=ext(o); FOOT.add(o,o.x-ex,o.z-ez,o.x+ex,o.z+ez); }

// ---------------------------------------------------------------- building parts
function walls(mb,o,hx,hz,ox,oz,y0,y1,yg,st,col,fl,shop,seed){
  const P=[[-hx,hz],[hx,hz],[hx,-hz],[-hx,-hz]].map(p=>LW(o,p[0]+ox,p[1]+oz)),fh=FHT[st];
  for(let i=0;i<4;i++){ const a=P[i],b=P[(i+1)%4],w=i&1?hz*2:hx*2,nb=max(1,round(w/BWT[st])),u=i*60; mb.q([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],{c:col,m:MAT.FACADE,s:seed,p:st,q:min(63,fl)<<2|(shop>>i&1)},u,(y0-yg)/fh,u+nb,(y1-yg)/fh); }
}
function flatTop(mb,o,hx,hz,ox,oz,y,par,col,rim){
  const t=.26,L=(x,z,yy)=>{ const p=LW(o,x+ox,z+oz); return [p[0],yy,p[1]]; },c={c:col},r={c:rim||mulc(col,1.15)};
  mb.q(L(-hx,hz,y),L(hx,hz,y),L(hx,-hz,y),L(-hx,-hz,y),c);
  if(par>0){ const a=hx-t,b=hz-t,Y=y+par; const O=[[-hx,hz],[hx,hz],[hx,-hz],[-hx,-hz]],I=[[-a,b],[a,b],[a,-b],[-a,-b]]; for(let i=0;i<4;i++){ const j=(i+1)%4; mb.q(L(...O[i],Y),L(...O[j],Y),L(...I[j],Y),L(...I[i],Y),r); mb.q(L(...I[j],y),L(...I[i],y),L(...I[i],Y),L(...I[j],Y),r); } }
}
function gable(mb,o,hx,hz,ox,oz,y,h,axis,col,wcol,seed,ov=.38){
  const L=axis?(x,z,yy)=>{ const p=LW(o,z+ox,-x+oz); return [p[0],yy,p[1]]; }:(x,z,yy)=>{ const p=LW(o,x+ox,z+oz); return [p[0],yy,p[1]]; }; if(axis){ const t=hx; hx=hz; hz=t; }
  const X=hx+ov*.7,Z=hz+ov,ye=y-ov*h/hz,yr=y+h,sl=len2(Z,yr-ye),t={c:col,m:MAT.TILE,s:seed},w={c:wcol},f={c:mulc(wcol,.7)};
  mb.q(L(-X,Z,ye),L(X,Z,ye),L(X,0,yr),L(-X,0,yr),t,0,0,X*2,sl); mb.q(L(X,-Z,ye),L(-X,-Z,ye),L(-X,0,yr),L(X,0,yr),t,0,0,X*2,sl);
  mb.tri(L(hx,hz,y),L(hx,-hz,y),L(hx,0,yr),w); mb.tri(L(-hx,-hz,y),L(-hx,hz,y),L(-hx,0,yr),w);
  const th=.16; mb.q(L(-X,Z,ye-th),L(X,Z,ye-th),L(X,Z,ye),L(-X,Z,ye),f); mb.q(L(X,-Z,ye-th),L(-X,-Z,ye-th),L(-X,-Z,ye),L(X,-Z,ye),f);
  mb.q(L(X,Z,ye-th),L(X,0,yr-th),L(X,0,yr),L(X,Z,ye),f); mb.q(L(X,0,yr-th),L(X,-Z,ye-th),L(X,-Z,ye),L(X,0,yr),f); mb.q(L(-X,-Z,ye-th),L(-X,0,yr-th),L(-X,0,yr),L(-X,-Z,ye),f); mb.q(L(-X,0,yr-th),L(-X,Z,ye-th),L(-X,Z,ye),L(-X,0,yr),f);
  mb.q(L(-X,0,yr-th),L(X,0,yr-th),L(X,Z,ye-th),L(-X,Z,ye-th),f); mb.q(L(X,0,yr-th),L(-X,0,yr-th),L(-X,-Z,ye-th),L(X,-Z,ye-th),f);
}
function hip(mb,o,hx,hz,ox,oz,y,h,col,seed,ov=.4){
  const L=(x,z,yy)=>{ const p=LW(o,x+ox,z+oz); return [p[0],yy,p[1]]; },X=hx+ov,Z=hz+ov,r=max(0,hx-hz),q=max(0,hz-hx),t={c:col,m:MAT.TILE,s:seed},yr=y+h,s=len2(min(X,Z),h);
  mb.q(L(-X,Z,y),L(X,Z,y),L(r,q,yr),L(-r,q,yr),t,0,0,X*2,s); mb.q(L(X,-Z,y),L(-X,-Z,y),L(-r,-q,yr),L(r,-q,yr),t,0,0,X*2,s); mb.q(L(X,Z,y),L(X,-Z,y),L(r,-q,yr),L(r,q,yr),t,0,0,Z*2,s); mb.q(L(-X,-Z,y),L(-X,Z,y),L(-r,q,yr),L(-r,-q,yr),t,0,0,Z*2,s);
  mb.q(L(-X,-Z,y),L(X,-Z,y),L(X,Z,y),L(-X,Z,y),{c:mulc(col,.6)});
}
function lbox(mb,o,lx,y,lz,hx,h,hz,m,f=31){ const [x,z]=LW(o,lx,lz); mb.box(x,y,z,hx,h,hz,m,o.yaw,f); }
function signOn(mb,o,lx,lz,y,w,h,uv,glow=70){ const a=LW(o,lx-w/2,lz),b=LW(o,lx+w/2,lz); mb.q([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],{c:[1,1,1],m:MAT.SIGN,p:glow},...uv); }
const AWN=[0xb8452a,0x1f5a56,0xc98a1e,0x2d3f5c,0x7a2a3a,0x4d6b3a].map(hex),BONE=hex(0xefe4cd);
function awning(mb,o,lx,y,lz,w,d,col){ const n=max(3,round(w/.55)); for(let i=0;i<n;i++){ const a=lx-w/2+w*i/n,b=lx-w/2+w*(i+1)/n,P=(x,z,yy)=>{ const p=LW(o,x,z); return [p[0],yy,p[1]]; },c={c:i&1?BONE:col}; mb.q(P(a,lz+d,y-.55),P(b,lz+d,y-.55),P(b,lz,y),P(a,lz,y),c); mb.q(P(b,lz+d,y-.57),P(a,lz+d,y-.57),P(a,lz,y-.03),P(b,lz,y-.03),{c:mulc(c.c,.6)}); mb.q(P(a,lz+d,y-.82),P(b,lz+d,y-.82),P(b,lz+d,y-.55),P(a,lz+d,y-.55),c); } }
function balcony(mb,o,lx,y,w,d=.95){ const s={c:hex(0xcfc3ad)},r={c:hex(0x24211f)}; lbox(mb,o,lx,y-.14,o.hz+d/2,w/2,.14,d/2,s,63); lbox(mb,o,lx,y+.92,o.hz+d-.03,w/2,.06,.03,r); lbox(mb,o,lx-w/2+.03,y+.92,o.hz+d/2,.03,.06,d/2,r); lbox(mb,o,lx+w/2-.03,y+.92,o.hz+d/2,.03,.06,d/2,r); const n=round(w/.32); for(let i=0;i<=n;i++) lbox(mb,o,lx-w/2+.03+(w-.06)*i/n,y,o.hz+d-.03,.016,.92,.016,r,15); }
const METAL={c:hex(0x8d8f8c)},DARK={c:hex(0x33302e)},RUST={c:hex(0x8a5a40)};
function roofKit(o,hx,hz,ox,oz,y,tall){
  const mb=detAt(o.x,o.z),n=ri(1,tall?4:3); for(let i=0;i<n;i++){ const lx=ox+rr(-.6,.6)*hx,lz=oz+rr(-.6,.6)*hz,k=rnd(); if(k<.55){ lbox(mb,o,lx,y,lz,rr(.6,1.2),rr(.7,1.3),rr(.5,.9),METAL); lbox(mb,o,lx,y+1.1,lz,.35,.25,.35,DARK); } else if(k<.75){ const [x,z]=LW(o,lx,lz); mb.cyl(x,y,z,.22,.22,rr(.8,1.8),6,METAL); mb.cyl(x,y+1.3,z,.36,.1,.35,6,DARK); } else lbox(mb,o,lx,y,lz,1.3,2.3,1.6,{c:hex(0x9c948a)}); }
  if(!tall&&rnd()<.4){ const [x,z]=LW(o,ox+hx*.5,oz-hz*.4),m=mainAt(o.x,o.z); m.tube([x,y,z],[x,y+4.2,z],.05,4,DARK); for(let i=0;i<3;i++){ const w=1-.25*i,p=LW(o,ox+hx*.5-w,oz-hz*.4),q=LW(o,ox+hx*.5+w,oz-hz*.4); m.tube([p[0],y+2.6+i*.6,p[1]],[q[0],y+2.6+i*.6,q[1]],.03,3,DARK); } }
}
function waterTank(o,lx,lz,y){ const mb=mainAt(o.x,o.z),[x,z]=LW(o,lx,lz); for(const [a,b] of [[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]]) mb.tube([x+a,y,z+b],[x+a*.9,y+2.4,z+b*.9],.1,4,DARK); mb.cyl(x,y+2.3,z,1.55,1.5,2.5,10,{c:hex(0x7a5638),m:MAT.PLANK}); mb.cyl(x,y+4.8,z,1.75,.05,1,10,{c:hex(0x4a3a30)}); }

// ---------------------------------------------------------------- whole buildings, one recipe per district
const PLASTER=[0xf1dcb8,0xe8b36a,0xd9795d,0xf4efe6,0xe3a18a,0xb9c7b0,0xd9c3a0,0x93b5ad,0xefd49a,0xc9604a,0xe9e1d2,0xc98f5e].map(hex),ROOFS=[0xb4552f,0xa34a2c,0xc4673a,0x8f4630,0xa95a38].map(hex),BRICK=[0x9a5440,0x8a4a3a,0xa8684a,0x7d4238,0xb08060,0x6f4a42].map(hex);
const STONE_=[0xb9ab96,0xa89c8c,0xc8bba4,0x8f8a82,0xa3938a,0x7f8786].map(hex),GLASSC=[0x3a3f40,0x2f3a3a,0x4a433a,0x30363c,0x57504a].map(hex),SHED=[0x8c5a45,0x5d6f78,0xb9ad93,0x5f7363,0x9a6d3e,0x77716a].map(hex),VILLA=[0xf2ece0,0xe6d8bf,0xd9c7a8,0xf7f3ea,0xcdb79a].map(hex);
let seedN=1;
function addBuilding(o,D,spec,e){
  const mb=mainAt(o.x,o.z),db=detAt(o.x,o.z),seed=(seedN=(seedN*73+41)%251)+1,f=LW(o,0,o.hz+.3); let yg=groundAt(f[0],f[1]).y,lo=1e9; for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const p=LW(o,a*o.hx,b*o.hz); const h=min(hmAt(p[0],p[1]),groundAt(p[0],p[1]).y); lo=min(lo,h); }
  if(spec.set) yg=max(yg,hmAt(f[0],f[1])+.12); o.yg=yg; o.y0=min(lo,yg)-.8; const st=spec.st,fh=FHT[st],H=spec.fl*fh; o.h=H; o.name=spec.sign; o.D=D; const {hx,hz}=o,col=spec.col,shop=spec.shop?1:0; let top=yg+H;
  o.seed=seed; o.st=st; o.fl=spec.fl; o.shop=shop; o.sp=spec;   // kept for the rooms inside (71_interiors.js); nothing here draws on rnd
  if(D==='The Spires'&&spec.fl>8){
    const pod=min(spec.fl,ri(2,3)),sh=shop?15:0; o.pod={fl:pod,st:st===1?2:st,sh}; o.tiers=[]; walls(mb,o,hx,hz,0,0,o.y0,yg+pod*fh+.5,yg,st===1?2:st,st===1?pick(STONE_):col,pod,sh,seed); flatTop(mb,o,hx,hz,0,0,yg+pod*fh,.5,hex(0x77736c));
    let x=hx*rr(.74,.88),z=hz*rr(.78,.92),y=yg+pod*fh,left=spec.fl-pod; const tiers=left>14&&rnd()<.6?ri(2,3):1,ox=rr(-1,1)*(hx-x)*.6,oz=rr(-1,.3)*(hz-z)*.8;
    // a tower may rise in another shape than a box (myShapeOf, in 23k_malaysia.js); its rooms then keep inside that shape
    for(let t=0;t<tiers;t++){ const n=t===tiers-1?left:round(left*(t?.5:.58)); left-=n; const y1=y+n*fh,sh=myShapeOf(o),ks=sh?.62:1; o.tiers.push({hx:x*MY_FIT[sh],hz:z*MY_FIT[sh],ox,oz,y,fl:n,seed:(seed+t*37)%256}); let SP=null; if(sh) SP=myTier(mb,o,sh,x,z,ox,oz,y,y1,st,col,n,(seed+t*37)%256); else { walls(mb,o,x,z,ox,oz,y,y1+.9,y,st,col,n,0,(seed+t*37)%256); flatTop(mb,o,x,z,ox,oz,y1,.9,hex(0x6d6a65),mulc(col,1.1)); } if(t<tiers-1){ roofKit(o,x*.9*ks,z*.9*ks,ox,oz,y1,true); } else { top=y1; }
      if(t===tiers-1){ const k=rnd(); if(k<.45){ lbox(mb,o,ox,y1,oz,x*.45,3.4,z*.45,{c:mulc(col,.8)}); const [px,pz]=LW(o,ox,oz),mh=rr(9,24); mb.tube([px,y1+3,pz],[px,y1+3+mh,pz],.28,5,METAL,.05); lbox(mb,o,ox,y1+3+mh,oz,.22,.4,.22,{c:[1,.1,.05],m:MAT.BLINK,s:seed}); top+=mh; } else if(k<.75){ const hh=rr(4,9); if(sh) myTierRoof(mb,o,sh,x,z,ox,oz,y1+.2,hh,hex(0x3f6f68)); else hip(mb,o,x*.8,z*.8,ox,oz,y1+.2,hh,hex(0x3f6f68),seed,.1); } else roofKit(o,x*ks,z*ks,ox,oz,y1,true); if(st===1&&rnd()<.5){ const c=pick([[1,.55,.2],[.2,.9,.85],[1,.85,.5]]); if(SP){ const [qx,qz]=LW(o,ox,oz); myTierGlow(mb,SP,qx,qz,y1+.5,c); } else for(const s of [-1,1]){ lbox(mb,o,ox,y1+.5,oz+s*(z+.06),x,.22,.05,{c,m:MAT.GLOW,p:40}); lbox(mb,o,ox+s*(x+.06),y1+.5,oz,.05,.22,z,{c,m:MAT.GLOW,p:40}); } } }
      y=y1; x*=rr(.72,.84); z*=rr(.72,.84); }
  } else if(st===4){ walls(mb,o,hx,hz,0,0,o.y0,yg+H,yg,4,col,spec.fl,0,seed); if(rnd()<.6) gable(mb,o,hx,hz,0,0,yg+H,hz*.28,hx>hz?0:1,pick([hex(0x7d8484),hex(0x8a5f4a),hex(0x9a978d)]),mulc(col,.95),seed,.3); else { const n=max(2,round(hx/5)); for(let i=0;i<n;i++){ const a=-hx+2*hx*i/n,b=-hx+2*hx*(i+1)/n,L=(x,z,y)=>{ const p=LW(o,x,z); return [p[0],y,p[1]]; },y=yg+H,r={c:hex(0x848985)},g={c:hex(0x5d7376),m:MAT.GLOSS,a:.35}; mb.q(L(a,hz,y),L(b,hz,y),L(b,-hz,y),L(a,-hz,y),r); mb.q(L(b,hz,y),L(b,-hz,y),L(b,-hz,y+2.6),L(b,hz,y+2.6),g); mb.q(L(a,-hz,y),L(a,hz,y),L(b,hz,y+2.6),L(b,-hz,y+2.6),r); mb.tri(L(a,hz,y),L(b,hz,y),L(b,hz,y+2.6),{c:col}); mb.tri(L(b,-hz,y),L(a,-hz,y),L(b,-hz,y+2.6),{c:col}); } } }
  else if(st===6){ // villa
    walls(mb,o,hx,hz,0,0,o.y0,yg+H+.4,yg,6,col,spec.fl,0,seed); if(spec.fl>1&&rnd()<.6){ flatTop(mb,o,hx,hz,0,0,yg+H,.4,hex(0x9d958a)); } else hip(mb,o,hx,hz,0,0,yg+H+.2,2.2,pick(ROOFS),seed,.7);
    const w2=hx*.5,s=rnd()<.5?-1:1; o.wing={s,w2}; walls(mb,o,w2,hz*.55,s*(hx+w2*.6),-hz*.3,o.y0,yg+3.5,yg,6,mulc(col,.94),1,0,seed+3); flatTop(mb,o,w2,hz*.55,s*(hx+w2*.6),-hz*.3,yg+3.2,.3,hex(0xa39a8d)); lbox(db,o,s*(hx+w2*.6),yg+.05,hz*.55+1,w2,.1,2,{c:hex(0xc9bda6)}); for(let i=-1;i<2;i++) lbox(db,o,i*hx*.6,yg+2.7,hz+1,.09,.12,1,DARK,63); lbox(db,o,0,yg+2.82,hz+1,hx*.8,.1,1.1,{c:mulc(col,.85)},63); }
  else { // terraces, brick blocks, guest houses, offices
    const par=spec.roof==='flat'?.75:.0; walls(mb,o,hx,hz,0,0,o.y0,yg+H+par,yg,st,col,spec.fl,shop|(spec.corner?10:0)*shop,seed); if(par){ flatTop(mb,o,hx,hz,0,0,yg+H,par,hex(D==='Saltmarket'?0xb08a66:0x7c766d),mulc(col,st===3?.8:1.08)); roofKit(o,hx,hz,0,0,yg+H,false); if(st===3&&rnd()<.5) waterTank(o,hx*rr(-.5,.5),hz*-.3,yg+H); } else { const ax=spec.roof==='gable2'?1:0; gable(mb,o,hx,hz,0,0,yg+H,(ax?hx:hz)*rr(.42,.62),ax,pick(ROOFS),col,seed); if(rnd()<.6) lbox(mb,o,hx*rr(-.6,.6),yg+H+1,hz*-.35,.35,rr(2.2,3.6),.35,{c:mulc(col,.8)}); } }
  if(shop&&st!==4&&st!==6){ const nb=max(1,round(hx*2/BWT[st===1?2:st])),bw=hx*2/nb,ns=ceil(nb/3),lob=spec.sign?null:lobbyBays(nb,bw,spec.fl); if(lob) o.lobby=lob;
    for(let i=0;i<ns;i++){ const a=i*3,b=min(nb,a+3),c=-hx+bw*(a+b)/2,w=bw*(b-a); if(w<3) continue; const id=spec.sign&&i===floor((ns-1)/2)?SPEC_AT(spec.sign):D==='Old Quay'?64+ri(0,PUL_SHOPS.length-1):ri(0,51); (o.units||(o.units=[])).push({a,b,c,w,id,nb,bw});
      // the sign and the awning keep to the shop, off the residents' door
      const sa=lob&&lob[0]===0&&a===0?lob[1]:a,sb=lob&&lob[0]>0?min(b,lob[0]):b,sc=-hx+bw*(sa+sb)/2,sw=bw*(sb-sa);
      signOn(mb,o,sc,hz+.07,yg+fh*.80,spec.sign&&i===floor((ns-1)/2)?min(hx*2-.4,6.4):min(sw-.5,4.6),.86,signUV(id),id>=52?110:rnd()<.6?60:12); if(D!=='Old Quay'&&rnd()<.55) awning(db,o,sc,yg+fh*.78,hz+.05,sw-.4,1.25,pick(AWN)); } if(rnd()<.35){ const bx=hx*.86,[px,pz]=LW(o,bx,hz+.55),id=ri(0,51); lbox(db,o,bx,yg+fh*1.15,hz+.55,.05,2.2,.5,{c:pick(AWN),m:MAT.GLOW,p:8},63); } }
  else if(spec.sign){ signOn(mb,o,0,hz+.09,yg+(st===4?H*.60:fh*.82),min(hx*2-1,st===4?11:6.6),st===4?1.7:1,signUV(SPEC_AT(spec.sign)),110); }
  if((st===0||st===5)&&spec.fl>1){ const nb=max(1,round(hx*2/BWT[st])),bw=hx*2/nb; for(let f=1;f<spec.fl;f++) for(let i=0;i<nb;i++) if(rnd()<(st===5?.0:.22)) balcony(db,o,-hx+bw*(i+.5),yg+f*fh+.08,min(bw*.8,2)); if(st===5) for(let f=1;f<spec.fl;f++){ lbox(db,o,0,yg+f*fh-.1,hz+.5,hx-.1,.14,.5,{c:mulc(col,.92)},63); lbox(db,o,0,yg+f*fh+.95,hz+.96,hx-.1,.05,.03,DARK,63); for(let i=0;i<=nb;i++) lbox(db,o,-hx+.12+(hx*2-.24)*i/nb,yg+f*fh,hz+.96,.03,.96,.03,DARK); } }
  o.top=top; o.col=addCol(o.x,o.z,hx,hz,o.yaw,o.y0-3,yg+H+(st===4?2:0)+(spec.fl>8?top-yg-H:0),'b'); if(st===6){ /* side wing */ const s=1; } BLD.push(o); return o;
}
// the floors above a row of shops get a street door of their own: a bay (two where the bays are narrow) off the shop at one
// end of the row, past that shop's door, for the stairs or the lift up (71_interiors.js plans the doors and builds it)
function lobbyBays(nb,bw,fl){ if(fl<2) return null; const G=[]; for(let i=0;i<ceil(nb/3);i++){ const a=i*3,b=min(nb,a+3); if(bw*(b-a)>=3) G.push([a,b]); } if(!G.length) return null;
  G[G.length-1][1]=nb; const k=ceil((fl>4?2.4:2.2)/bw-.02),L=G[0],R=G[G.length-1];   // room inside for a lift (2 m) or two flights of stairs (1.85)
  if(R[1]-(R[0]+2)>=k) return [nb-k,nb]; if(k===1&&(L[1]-1)*bw>=3) return [0,1]; return null; }
function lotSpec(D,e,side,s){
  const deg=degOf(e.mx,e.mz),r=len2(e.mx,e.mz),ring=e.ring;
  if(D==='Saltmarket'){ const fl=ri(2,4); return {w:rr(7,11.5),d:rr(10,13),fl,st:0,col:pick(PLASTER),shop:rnd()<(ring===2||ring===0?.8:ring>=0?.45:.2),roof:rnd()<.62?'gable':rnd()<.4?'gable2':'flat',gap:rnd()<.12?rr(1.4,3):0}; }
  if(D==='The Spires'){ const c=len2(e.mx-20,e.mz+430),fl=clamp(round(34-c*.125+rr(-7,7)),4,38); const st=fl>8?pick([1,1,2,2,7]):pick([2,3,7]); return {w:rr(21,30),d:rr(19,25),fl,st,col:st===1?pick(GLASSC):st===3?pick(BRICK):pick(STONE_),shop:rnd()<.8,roof:'flat',gap:rr(1,4)}; }
  if(D==='Millrow'){ const st=rnd()<.78?3:7; return {w:rr(12,20),d:rr(12.5,16),fl:ri(3,6),st,col:st===3?pick(BRICK):pick(STONE_),shop:rnd()<(ring===2?.75:.3),roof:rnd()<.8?'flat':'gable',gap:rnd()<.3?rr(2,5):0}; }
  if(D==='Slagside'){ if(rnd()<.74) return {w:rr(22,36),d:rr(16,24),fl:ri(1,2)+1,st:4,col:pick(SHED),gap:rr(3,9)}; return {w:rr(11,17),d:rr(11,14),fl:ri(2,3),st:3,col:pick(BRICK),shop:rnd()<.4,roof:'flat',gap:rr(2,7)}; }
  if(D==='Blackstrand'){ const st=rnd()<.6?5:0; return {w:rr(10,17),d:rr(11,14),fl:ri(2,ring===4?5:4),st,col:st===5?pick([hex(0xf4efe4),hex(0xe9dcc2),hex(0xd8e0d6),hex(0xf0d9b8)]):pick(PLASTER),shop:rnd()<(ring===4||ring===2?.8:.35),roof:st===5?'flat':rnd()<.7?'gable':'flat',gap:rnd()<.4?rr(2,6):0}; }
  return {w:rr(11,15),d:rr(9,12),fl:ri(1,2),st:6,col:pick(VILLA),set:rr(4,7.5),gap:rr(9,17)};
}
function buildSpecials(){
  const L=[ // key, degrees, radius, footprint, style..., sign
   ['noodle',330,440,{w:13,d:12,fl:3,st:0,col:hex(0xc9472f),shop:1,roof:'gable',sign:'SUNDAY NOODLES'}],['radio',219,440,{w:15,d:13,fl:4,st:3,col:hex(0x8a4a3a),shop:1,roof:'flat',sign:'FUMAROLE FM'}],
   ['garage',72,440,{w:18,d:13,fl:2,st:4,col:hex(0x2f6a66),set:9,sign:'SPANNER & CO.'}],['garage2',233,515,{w:18,d:13,fl:2,st:4,col:hex(0x2f6a66),set:9,sign:'SPANNER & CO.'}],
   ['wash',291,515,{w:15,d:12,fl:1,st:4,col:hex(0x8fc7c9),set:9,sign:'SUDS CAR WASH'}],['wash2',171,440,{w:15,d:12,fl:1,st:4,col:hex(0x8fc7c9),set:9,sign:'SUDS CAR WASH'}],['wash3',104,515,{w:15,d:12,fl:1,st:4,col:hex(0x8fc7c9),set:9,sign:'SUDS CAR WASH'}],
   ['tackle',312,365,{w:10,d:11,fl:2,st:0,col:hex(0x3f6a5e),shop:1,roof:'gable',sign:'BAIT & TACKLE'}],['tackle2',87,365,{w:12,d:11,fl:2,st:5,col:hex(0x3f6a5e),shop:1,roof:'flat',sign:'BAIT & TACKLE'}],
   ['clinic',263,440,{w:26,d:18,fl:6,st:7,col:hex(0xd9d4c8),shop:1,roof:'flat',sign:'ST. ELMO HOSPITAL'}],['clinic2',62,440,{w:20,d:14,fl:3,st:5,col:hex(0xe9e4d8),shop:1,roof:'flat',sign:'ST. ELMO HOSPITAL'}],
   ['wardens',247,440,{w:26,d:17,fl:5,st:2,col:hex(0x8f8a82),shop:1,roof:'flat',sign:'POLICE DEPARTMENT'}],['home',343,365,{w:9,d:11,fl:3,st:0,col:hex(0x93b5ad),shop:1,roof:'gable',sign:'THE LOW DOOR'}],['hotel',74,592,{w:30,d:15,fl:7,st:5,col:hex(0xf4efe4),shop:1,roof:'flat',sign:'HOTEL MAREMOTO'}]];
  for(const [key,deg,r,sp] of L){ if(myCivic(key,sp)) continue; /* the police station and the hospitals may have a block of their own (23l_civic.js) */ specialAt(key,...pol(deg,r),sp); }
}
// one of them on the free lot nearest to px,pz
function specialAt(key,px,pz,sp){
  { let best=null,bd=1e9; const set=sp.set||0,hd=sp.d/2,hw=sp.w/2;
    EG.each(px-110,pz-110,px+110,pz+110,e=>{ if(e.br||e.kind===0&&key!=='home'||abs(e.ma)>.09) return; for(const sd of [1,-1]) for(let s=e.sa+hw+2;s<=e.sb-hw-2;s+=2){ const c=edgePt(e,s,sd*(e.hw+e.sw+set+hd)),d=len2(c[0]-px,c[1]-pz)+(abs(edgeY(e,s-hw)-edgeY(e,s+hw)))*30; if(d>=bd) continue; const o=mkObb(c[0],c[1],hw,hd,atan2(sd*e.dz,-sd*e.dx)); if(!lotFree(o,e)) continue; bd=d; best={o,e,s,sd}; } });
    if(!best){ console.warn('no lot for',key); return; } const {o,e,s,sd}=best,full=mkObb(...edgePt(e,s,sd*(e.hw+e.sw+(set+sp.d)/2)),hw,(set+sp.d)/2,o.yaw); claim(full); o.name=sp.sign; addBuilding(o,districtAt(o.x,o.z),sp,e); o.key=key;
    const f=set?edgePt(e,s,sd*(e.hw+e.sw+set*.45)):edgePt(e,s,sd*(e.hw+e.sw*.5)),road=edgePt(e,s,sd*(e.hw-1.6)); if(set){ const a=mkObb(...edgePt(e,s,sd*(e.hw+e.sw+set/2)),hw,set/2+.1,o.yaw),y=edgeY(e,s)+CURB+.02; mainAt(a.x,a.z).box(a.x,y-1.5,a.z,a.hx,1.5,a.hz,{c:hex(0x6f6b66),m:MAT.PAVE},a.yaw); addPlat(a.x,a.z,a.hx,a.hz,a.yaw,y); }
    const gy=groundAt(f[0],f[1]).y; POI[key]={key,x:f[0],z:f[1],y:gy,yaw:o.yaw,road,e,s,b:o,name:sp.sign}; }
}
const PARK=[];                                   // kerbside parking bays {x,z,y,yaw}
function placeLots(){
  const ord=[2,0,4,1,3],es=EDGES.filter(e=>!e.br&&!e.far).sort((a,b)=>(a.ring<0?9:ord.indexOf(a.ring))-(b.ring<0?9:ord.indexOf(b.ring)));
  for(const e of es){ const D=districtAt(e.mx,e.mz); for(const sd of [1,-1]){
    if(e.ring===0&&sd===1) continue; if(e.ring===4&&sd===-1&&(D==='The Spires'||isBeach(degOf(e.mx,e.mz))||isPort(degOf(e.mx,e.mz)))) continue; if(e.spur&&D!=='The Shelf') continue;
    const a=sd>0?max(e.A.sR,sProj(e,e.A.Ro)):max(e.A.sL,sProj(e,e.A.Lo)),b=sd>0?min(e.len-e.B.sL,sProj(e,e.B.Lo)):min(e.len-e.B.sR,sProj(e,e.B.Ro)); let s=max(a,0)+(e.a.deg>=3?.3:.05)+(D==='The Shelf'?rr(0,9):0),end=b-(e.b.deg>=3?.3:.05),tries=0;
    while(s<end-6&&tries++<40){ const sp=lotSpec(D,e,sd,s); let w=min(sp.w,end-s); if(end-s-w<6.5&&end-s<sp.w*1.45) w=end-s; if(w<6.2) break; const set=sp.set||(D==='The Spires'?.6:0); const c=edgePt(e,s+w/2,sd*(e.hw+e.sw+set+sp.d/2+.02)),o=mkObb(c[0],c[1],w/2,sp.d/2,atan2(sd*e.dz,-sd*e.dx));
      let ok=lotFree(o,e); if(!ok&&sp.d>11){ for(const k of [.8,.62]){ const d=sp.d*k,q=edgePt(e,s+w/2,sd*(e.hw+e.sw+set+d/2+.02)),p=mkObb(q[0],q[1],w/2,d/2,o.yaw); if(lotFree(p,e)){ Object.assign(o,p); ok=true; break; } } }
      if(ok){ const y0=edgeY(e,s),y1=edgeY(e,s+w); if(abs(y1-y0)>3.2&&w>9){ ok=false; } } if(ok){ sp.corner=false; const q=sp.set?mkObb(c[0],c[1],w/2+3,sp.d/2+3,o.yaw):o; claim(q); if(herTaken(o)) herGhost(q,o,D,sp,e); else addBuilding(o,D,sp,e); s+=w+(sp.gap||0)+.02; } else s+=D==='The Shelf'?6:3; } } }
}
