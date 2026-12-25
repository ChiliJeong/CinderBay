// ============================================================ more of Malaysia to walk into: the groundwork
// Seven new buildings on lots of their own, street doors for four big buildings that had none, and the sky bridge as a place
// you can stand in. This file finds the lots, shapes the ground, builds terraces, steps, colliders, doorways and name boards,
// puts the places on the map, and opens every door on a plain stand-in room. The real outsides and rooms come from other files:
//
//   function herExt_<key>(o,mb,db,yg){ ... }     the outside of a new building. A plain top-level function; it is called once at boot
//                                                in place of the stand-in box. mb is the mesh seen from afar, db the detail mesh for
//                                                things seen from near by, yg the floor's height (= o.yg).
//   VEN.<key>={name,ex,build(c){...}}            the rooms (71_interiors.js). Any file after this one simply defines it.
//
// THE FRAME. o is the building's box: LW(o,lx,lz) gives world x,z; +z points at the street, +x to the right of someone looking out
// of the door. The door is always at lx 0, on the front wall lz = o.fz. Heights are world heights: write yg+2.4, not 2.4.
//   o.hx,o.hz     half the size of the building on the ground (keep the walls on it: its solid box is exactly this)
//   o.yg          the floor inside and the porch before the door     o.ifh  floor to floor     o.fl  how many floors
//   o.ib          the box the rooms fill, half sizes and offset (walls inside are .25 m in from it)
//   o.fz          the front wall     o.lm  {lx,w,h,kind}: the doorway's middle, width and height
//   o.porch       how far the level porch runs out from the front wall; the steps go down from lz = o.fz+o.porch
//   o.yc          the terrace or forecourt (new buildings), o.yp the pavement at the gate (they are nearly level)
//   o.zp          lz of the pavement's edge, the end of the lot       o.lot  {hx,z0,z1}: the lot, |lx|<hx and z0<lz<z1
//   o.stepW       the width of the steps. Keep |lx|<1.8 clear from the door to o.zp: that is the way in.
//
// THE NEW BUILDINGS (sizes in metres, door in the middle of the front; y in world metres, the sea is 0)
//   key          where                     building W x D   floors x height   lot W x D   porch  floor yg  terrace yc  pavement
//   mosque      -130.4,540.6  Blackstrand 22 x 26         1 x 8            27 x 41.5    2.4    5.31      4.34        4.16   zp 27
//   cntemple    332.6,-443.6  Saltmarket  16 x 20         1 x 5.6          21 x 33.5    2.4    17.71     17.23       17.16   zp 22
//   hindutemple -333.1,-39.3  Slagside    16 x 20         1 x 5.4          21 x 33      2.4    4.04      3.56        3.54   zp 21.5
//   kampung     138.6,552.1  Blackstrand  9 x 11          1 x 3.6          18 x 23.5    2.2    5.82      -           4.16   zp 14
//   kopitiam    375.5,-422.8  Saltmarket  8 x 14          2 x 3.6          8.4 x 15     0.5    17.27     17.27       17.22   zp 7.5
//   craftmarket -181.9,-593.3  The Spires 22 x 18         1 x 6            25.2 x 25.2  2.4    9.52      9.2         9.16   zp 15
//   culture     -136.1,-606.3  The Spires 18 x 20         1 x 5.2          21.2 x 27.7  2.4    9.75      9.27        9.23   zp 16.5
// The kampung house stands on stilts over its own grass (no terrace, o.yc is null): the ground under and round it is the terrain, hmAt(x,z).
// The kopitiam's floor is level with the pavement, its front wall .5 m back from it.
//
// BUILDINGS THAT ALREADY STOOD (fronts are finished here: doorway, canopy, name, porch, steps and a path to the pavement)
//   key          where                     rooms W x D     floors
//   skydeck     -169.3,-465.2  The Spires 5 x 35.3        1 x 3.7     fz 17.66  floor yg 158.34  glass on both long sides
//   convention  -248.9,-438.3  The Spires 32 x 36         1 x 7.4     fz 18     floor yg 10.61   
//   resort      -123.3,-545.3  The Spires 22 x 12.1       5 x 3.4     fz 7      floor yg 9.08    stops 0,1,2,12,23
//   roundtower  -283.7,-379.2  Millrow    14.6 x 14.6     5 x 3.7     fz 12.49  floor yg 11.07   stops 0,1,3,18,35
//   ovaltower   -172.2,-363  The Spires   19.6 x 13.2     5 x 3.5     fz 10.64  floor yg 6.88    stops 0,1,2,14,28
// o.stops says which real floor each lift stop is, so a high stop looks out from its true height (floor n of the recipe is c.floor n).
// These have real openings on the city wherever the engine puts a window (o.st is a glass style). In BLD they are marked doorsOnly, as the
// mall is: their walls are drawn elsewhere, so the map and the shadow bake skip them.
//
// THE SKY BRIDGE is venue 'skydeck': it has no street door. A lift in the hall of the Twin Towers Mall (79m_mall.js; herMallLift below adds
// it to that recipe) goes up to it: herTravel('skydeck') from a use fades out and puts you on it, herTravel('mall') brings you back. Give the
// use at either end tag:'bridge' and you arrive in front of it:
//   c.use(x,z,{label:'Take the lift down to the mall',tag:'bridge',act:()=>herTravel('mall')})
// Leaving, saving, being knocked out and so on all work as in any building; "outside" is the mall's front door.
//
// HELPERS
//   herSite(key)                 the building object of any of the 12 keys, or of the mall (null if it found no lot); herSite('mosque').door is its street door
//   herTravel(key,{floor})       see above; true if it set off
//   herDone(id)                  has the player done this today (since midnight, game time)?
//   herMark(id)                  note that they have. Kept in the save under STAT.her; saves without it load as before
//   herOnce(id,fn)               runs fn() only the first time each day; gives back true if it ran.  if(!herOnce('gamelan',()=>PL.pay(20))) ...
//   herNote(freq,dur,voice,gain,{t,x,y,z})   one note through the game's own sound (its volume and mute apply; silent before the first click).
//                                voice: 'gamelan' (bronze keys), 'gong', 'kompang' (hand drum; freq ~200 a boom, ~420 a slap), 'bell', 'wood' (wood block),
//                                'flute'. gain 1 is a normal note. t: seconds from now. x,y,z: a place in the world it comes from.
//   herTune([[freq,beats],...],{voice,bpm,gain,t})   a run of notes (freq 0 is a rest); gives back how many seconds it lasts
//   HER_SCALE                    ten notes of a five-note gamelan tuning, low to high: herNote(HER_SCALE[3],1.6,'gamelan')
//   herSign(mb,o,lx,y,lz,w,key)  the name board of a key, w metres wide (it is w/6.9 high), bottom edge at height y, facing +z, lit after dark
//   herBoard(mb,o,lx,y,lz,w,key) the same on a dark backing board
//   herSteps(mb,o,lx,lz,y,w,{run,mat,cheek})   steps down from height y at lz to whatever ground is there, with the ramp to walk on;
//                                gives back {z,y,n}: where they end
//   herSlab(mb,o,x0,z0,x1,z1,y,{mat,down,hole})   a level slab to walk on, solid down to the ground (sides over .75 m can't be climbed);
//                                hole [x0,z0,x1,z1]: a part left undrawn, for a floor of the same height that lies there already
//   herSolid(o,lx,lz,hx,hz,y0,y1,yaw)          a collider that belongs to the building: it never gets in the way inside
//   herDoorway(mb,o,{w,h,leaves,frame,glass})  a glazed doorway proud of the front wall at o.fz
//   herSweep(o,x0,z0,x1,z1)      takes trees, lamps, bins and parked-car bays out of a rectangle (boot only)
//   herCell(k,x,y,w,h,fn)        paint a cell of the sign atlas (2048 square) from herSigns_<anything>: see herSigns at the end of this section.
//                                free: 1920,1168 to 2048,1808; 1792,1024 to 2048,1168; 1536,1680 to 1664,1792; 384,1880 to 768,2048 is full, as is the rest
// Boot calls these with the city's dice swapped for HER's own, so rnd() may be used freely in an outside without moving the rest of the city.

const HER={sites:{},lots:[],ghosts:[],
  keys:['skydeck','convention','resort','roundtower','ovaltower','mosque','cntemple','hindutemple','kampung','kopitiam','craftmarket','culture']};
const herR=(()=>{ let s=71093; return ()=>(s=s*16807%2147483647)/2147483647; })();   // its own dice
const herSite=k=>(k==='mall'?MY.mall:HER.sites[k])||null;

// ---------------------------------------------------------------- the new buildings: where they would like to stand, and their size
// at: [degrees, radius] to look round for a lot; w,d the building; side,back,front the ground left round it (front: to the pavement);
// rise: the least height of the floor over the terrace; mode 'court' (a paved terrace), 'grass' (left as it is) or 'flush' (level with the pavement)
const HER_DEF={
  mosque:{name:'THE BAY MOSQUE',at:[103.6,562],w:22,d:26,side:2.5,back:1.5,front:14,mode:'court',rise:.5,st:6,fl:1,ifh:8,door:[2.4,3.2,'door'],col:0xf1ece0,roof:0x3f7f78},
  cntemple:{name:'HARBOR LANTERN TEMPLE',at:[307.4,554],w:16,d:20,side:2.5,back:1.5,front:12,mode:'court',rise:.48,st:3,fl:1,ifh:5.6,door:[2.2,2.9,'door'],col:0xa8382c,roof:0x3e7a52},
  hindutemple:{name:'LOTUS GATE TEMPLE',at:[186.7,343],w:16,d:20,side:2.5,back:1.5,front:11.5,mode:'court',rise:.48,st:3,fl:1,ifh:5.4,door:[2.2,2.9,'door'],col:0xe6c98a,roof:0xc4673a},
  kampung:{name:'THE KAMPUNG HOUSE',at:[75.9,571],w:9,d:11,side:4.5,back:4,front:8.5,mode:'grass',rise:1.05,st:6,fl:1,ifh:3.6,door:[1.3,2.2,'door'],col:0x9a7348,roof:0x7a4a36},
  kopitiam:{name:'SEVEN CUPS KOPITIAM',at:[311.6,566],w:8,d:14,side:.2,back:.5,front:.5,mode:'flush',rise:0,st:0,fl:2,ifh:3.6,door:[1.8,2.4,'shop'],col:0xd9c08a,roof:0xa34a2c},
  craftmarket:{name:'BAY CRAFT MARKET',at:[253,618],w:22,d:18,side:1.6,back:1.2,front:6,mode:'court',rise:.32,st:3,fl:1,ifh:6,door:[2.4,2.7,'shop'],col:0xcaa06a,roof:0x6a4030},
  culture:{name:'CULTURE HOUSE',at:[257.3,619],w:18,d:20,side:1.6,back:1.2,front:6.5,mode:'court',rise:.48,st:6,fl:1,ifh:5.2,door:[2.2,2.7,'shop'],col:0xe9dcc2,roof:0x8f4630}};
// what the map and the cabs call every place: [name, map symbol, badge colour]
const HER_MAP={convention:['Convention Centre','convention','bone'],resort:['Crescent Lake Resort','resort','bone'],roundtower:['Drum Tower','roundtower','bone'],ovaltower:['Ellipse Tower','ovaltower','bone'],
  mosque:['The Bay Mosque','mosque','bone'],cntemple:['Harbor Lantern Temple','cntemple','bone'],hindutemple:['Lotus Gate Temple','hindutemple','bone'],kampung:['The Kampung House','kampung','bone'],kopitiam:['Seven Cups Kopitiam','kopitiam','bone'],craftmarket:['Bay Craft Market','craftmarket','bone'],culture:['Culture House','culture','bone']};

// ---------------------------------------------------------------- finding the lots (after the shops, stations and garages of the
// story have taken theirs, before the ordinary buildings are put up)
function herLots(){ for(const key in HER_DEF){ const D=HER_DEF[key],lw=D.w/2+D.side,ld=D.d+D.back+D.front,[px,pz]=pol(...D.at); let best=null,bd=1e9;
    EG.each(px-80,pz-80,px+80,pz+80,e=>{ if(e.br||abs(e.ma)>.09) return; for(const sd of [1,-1]) for(let s=e.sa+lw+1;s<=e.sb-lw-1;s+=1){ const c=edgePt(e,s,sd*(e.hw+e.sw+ld/2)),d=len2(c[0]-px,c[1]-pz)+abs(edgeY(e,s-lw)-edgeY(e,s+lw))*30; if(d>=bd||d>70) continue;
      const o=mkObb(c[0],c[1],lw,ld/2,atan2(sd*e.dz,-sd*e.dx)); if(!lotFree(o,e)||HER.lots.some(l=>obbHit(o.x,o.z,o.hx+1,o.hz+1,o.c,o.s,l.x,l.z,l.hx,l.hz,l.c,l.s,false))||POI_NEAR(c[0],c[1],max(lw,ld/2)+4)) continue; bd=d; best={o,e,s,sd}; } });
    if(!best){ console.warn('no lot for',key); continue; } const l=best.o; l.key=key; l.e=best.e; l.es=best.s; l.sd=best.sd; HER.lots.push(l); } }
// An ordinary building whose lot is taken is still worked out, so that every building after it rolls the same dice and the rest of
// the city stays exactly as it was; but nothing of it is kept (22_buildings.js, placeLots). The ground it claimed is freed at the end.
const herTaken=o=>HER.lots.some(l=>obbHit(o.x,o.z,o.hx,o.hz,o.c,o.s,l.x,l.z,l.hx,l.hz,l.c,l.s,false));
function herGhost(q,o,D,sp,e){ const M=[mainAt(o.x,o.z),detAt(o.x,o.z)],n=M.map(m=>[m.n,m.ni]),nb=BLD.length,nl=LAMPS.length; addBuilding(o,D,sp,e); M.forEach((m,i)=>{ m.n=n[i][0]; m.ni=n[i][1]; }); BLD.length=nb; LAMPS.length=nl;
  const r=len2(o.hx,o.hz)+2; COL.drop(o.x-r,o.z-r,o.x+r,o.z+r,c=>c===o.col); HER.ghosts.push(q); }

// ---------------------------------------------------------------- clearing the ground
const herIn=(o,x,z,x0,z0,x1,z1)=>{ const dx=x-o.x,dz=z-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c; return lx>x0&&lx<x1&&lz>z0&&lz<z1; };
function herSweep(o,x0,z0,x1,z1){ const hit=q=>herIn(o,q.x,q.z,x0,z0,x1,z1),gone=new Set();
  for(const k in INST){ if(k==='tl'||k==='float') continue; const T=INST[k],keep=[]; for(const it of T.items){ if(!hit(it)){ keep.push(it); continue; } gone.add(it.x+','+it.z); T.grid.drop(it.x-1,it.z-1,it.x+1,it.z+1,q=>q===it); if(it.col) COL.drop(it.x-3,it.z-3,it.x+3,it.z+3,q=>q===it.col); if(it.lamp){ const i=LAMPS.indexOf(it.lamp); if(i>=0) LAMPS.splice(i,1); } } if(keep.length<T.items.length){ T.items.length=0; for(const it of keep) T.items.push(it); } }
  for(let i=TREES_AO.length-1;i>=0;i--) if(gone.has(TREES_AO[i][0]+','+TREES_AO[i][1])) TREES_AO.splice(i,1);
  for(let i=PARK.length-1;i>=0;i--) if(hit(PARK[i])) PARK.splice(i,1); }
// the highest and lowest ground in a rectangle of the building's frame
function herGround(o,x0,z0,x1,z1){ let lo=1e9,hi=-1e9; const n=max(2,ceil((x1-x0)/1.3)),m=max(2,ceil((z1-z0)/1.3)); for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){ const p=LW(o,lerp(x0,x1,i/n),lerp(z0,z1,j/m)),h=hmAt(p[0],p[1]); lo=min(lo,h); hi=max(hi,h); } return [lo,hi]; }

// ---------------------------------------------------------------- pieces to build with
const HER_STONE={c:hex(0xb9b0a0),m:MAT.PAVE},HER_STEP={c:hex(0xc9c0af)},HER_FRAME={c:hex(0x3a3f44),m:MAT.GLOSS,a:.3},HER_GLASS={c:hex(0x8fb3ba),m:MAT.GLOSS,a:.65};
function herSolid(o,lx,lz,hx,hz,y0,y1,yaw=0){ const [x,z]=LW(o,lx,lz),q=addCol(x,z,hx,hz,o.yaw+yaw,y0,y1,'b'); q.of=o; return q; }
function herSlab(mb,o,x0,z0,x1,z1,y,p={}){ const cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2,hz=(z1-z0)/2,y0=(p.down??herGround(o,x0,z0,x1,z1)[0])-1; const bx=(a,c,b,d)=>{ if(b-a>.02&&d-c>.02) lbox(mb,o,(a+b)/2,y0,(c+d)/2,(b-a)/2,y-y0,(d-c)/2,p.mat||HER_STONE); },H=p.hole; if(H){ bx(x0,z0,x1,H[1]); bx(x0,H[3],x1,z1); bx(x0,H[1],H[0],H[3]); bx(H[2],H[1],x1,H[3]); } else bx(x0,z0,x1,z1); const [x,z]=LW(o,cx,cz); addPlat(x,z,hx,hz,o.yaw,y); herSolid(o,cx,cz,hx,hz,y0,y-.4); }
function herSteps(mb,o,lx,lz,y,w,p={}){ const run=p.run||.32,m=p.mat||HER_STEP,G=z=>{ const [a,b]=LW(o,lx,z); return groundAt(a,b,y+.5).y; }; let n=1,g=G(lz+run*1.2); while(n<60&&(y-g)/n>.175){ n++; g=G(lz+run*(n+.2)); } if(y-g<.06) return {z:lz,y,n:0};
  const rise=(y-g)/n,L=n*run; for(let i=0;i<n-1;i++) lbox(mb,o,lx,g-.6,lz+(i+.5)*run,w/2,y-(i+1)*rise-g+.6,run/2,m);
  if(p.cheek??n>4) for(const s of [-1,1]){ for(let i=0;i<n;i++) lbox(mb,o,lx+s*(w/2+.16),g-.6,lz+(i+.5)*run,.16,y-(i+1)*rise-g+.6+rise+.12,run/2,m); herSolid(o,lx+s*(w/2+.16),lz+L/2,.16,L/2,g-1,y+.1); }
  const [x,z]=LW(o,lx,lz+L/2); addPlat(x,z,w/2,L/2,o.yaw,y-rise/2,g-rise/2); return {z:lz+L,y:g,n}; }
const HER_AR=6.9;   // how many times wider than high the name boards are
function herSign(mb,o,lx,y,lz,w,key){ signOn(mb,o,lx,lz,y,w,w/HER_AR,MYS['her_'+key],80); }
function herBoard(mb,o,lx,y,lz,w,key){ lbox(mb,o,lx,y-.1,lz-.06,w/2+.12,w/HER_AR+.2,.05,{c:hex(0x20343a)},63); herSign(mb,o,lx,y,lz,w,key); }
// glazed doors in a dark frame, standing a little proud of the wall
function herDoorway(mb,o,p={}){ const lm=o.lm,w=p.w||lm.w+1.6,h=p.h||lm.h+.1,z=o.fz,fr=p.frame||HER_FRAME,gl=p.glass||HER_GLASS,n=p.leaves||max(2,2*round(w/2.2)),y=o.yg;
  lbox(mb,o,lm.lx,y-.3,z+.08,w/2+.16,h+.5,.12,fr); for(let i=0;i<n;i++){ const a=w/n,lx=lm.lx-w/2+a*(i+.5); lbox(mb,o,lx,y+.1,z+.215,a/2-.05,h-.16,.02,gl,15); lbox(mb,o,lx+(i&1?-1:1)*(a/2-.14),y+.9,z+.27,.02,.5,.03,{c:hex(0xd9dee3),m:MAT.GLOSS,a:.6}); }
  lbox(mb,o,lm.lx,y+h-.02,z+.225,w/2,.05,.02,{c:[1,.84,.6],m:MAT.GLOW,p:26},15); }
// a flat canopy on two posts, with a light under it
function herCanopy(mb,o,w,d,h,p={}){ const y=o.yg+h,lx=o.lm.lx,m=p.mat||{c:hex(0xe9e4da)}; lbox(mb,o,lx,y,o.fz+d/2,w/2,.28,d/2,m,63); lbox(mb,o,lx,y-.05,o.fz+d/2,w/2-.5,.05,d/2-.4,{c:[1,.86,.62],m:MAT.GLOW,p:20},32);
  for(const s of [-1,1]){ const [x,z]=LW(o,lx+s*(w/2-.3),o.fz+d-.35); mb.cyl(x,o.yg-.2,z,.13,.13,h+.2,10,p.post||HER_FRAME,false); addCirc(x,z,.16,o.yg-1,y); }
  const [x,z]=LW(o,lx,o.fz+d/2); LAMPS.push({x,z,y:o.yg+h-.3,r:9,c:LC.white}); }

// ---------------------------------------------------------------- the new buildings go up (after the trees, so that nothing before
// them notices). Lots first: terrace, porch, steps and name board; then the outside from its own file, or the stand-in
function herRaise(l){ const key=l.key,D=HER_DEF[key],e=l.e,sd=l.sd,lw=l.hx,hx=D.w/2,hz=D.d/2,c=edgePt(e,l.es,sd*(e.hw+e.sw+D.front+hz)),o=mkObb(c[0],c[1],hx,hz,l.yaw),zp=hz+D.front,z0=-hz-D.back;
  const pv=[-1,-.5,0,.5,1].map(k=>edgeY(e,l.es+k*lw)+CURB),yp=pv[2],court=D.mode==='court',flush=D.mode==='flush',mb=mainAt(o.x,o.z),db=detAt(o.x,o.z),pier=D.mode==='pier',SW=min(D.w-2,D.sw||(key==='mosque'?9:key==='kampung'?2:6)),porch=flush||pier?min(D.front,D.porch||2.4):D.porch||(key==='kampung'?2.2:2.4);
  // the ground: a terrace no lower than the pavement or the land in front, and the floor above that and above the land under the building
  const front=herGround(o,-lw,hz,lw,zp-.5)[1],under=herGround(o,-hx,-hz,hx,hz)[1],yc=court?max(max(...pv)+.02,front+.05):flush?max(...pv)+.03:pier?max(...pv)+.02:null;
  const yg=court?max(yc+D.rise,under+.1):flush||pier?yc:under+D.rise;
  Object.assign(o,{key,name:D.name,blind:true,st:D.st,fl:D.fl,yg,seed:(31+HER.keys.indexOf(key)*13)%251,sp:{col:hex(D.col)},D:districtAt(o.x,o.z),shop:0,ib:{hx,hz,ox:0,oz:0},ifh:D.ifh,fz:hz,lm:{lx:0,w:D.door[0],h:D.door[1],kind:D.door[2]},h:D.fl*D.ifh,porch,yc,yp,zp,stepW:SW,lot:{hx:lw,z0,z1:zp},roofCol:hex(D.roof),e,road:edgePt(e,l.es,sd*(e.hw-1.6))});
  HER.sites[key]=o; herSweep(o,-lw-1,z0-1,lw+1,zp); herSweep(o,-2.6,zp,2.6,zp+e.sw+.8); herSweep(o,-5.5,zp+e.sw,5.5,zp+e.sw+3);
  claim(mkObb(l.x,l.z,l.hx,l.hz,l.yaw)); BLD.push(o); o.col=herSolid(o,0,0,hx,hz,yg-4,yg+o.h);
  if(pier) pulDeck(o,D,mb,zp,z0,yc);   // over the sea (23r_island.js)
  else if(court||flush){ // the terrace; where the pavement is lower than it, steps the whole way along its front
    const nS=yc-min(...pv)>.14?ceil((yc-min(...pv))/.17)*.32:0; const in_=[-hx+.3,-hz+.3,hx-.3,hz-.12]; herSlab(mb,o,-lw,z0,lw,zp-nS,yc,{hole:in_}); if(nS){ const lo=min(...pv),k=round(nS/.32); for(let i=0;i<k;i++) lbox(mb,o,0,lo-1,zp-nS+(i+.5)*.32,lw,yc-(i+1)*(yc-lo)/k-lo+1.02,.16,HER_STEP); const [x,z]=LW(o,0,zp-nS/2); addPlat(x,z,lw,nS/2,o.yaw,yc-.08,lo+.02); }
    if(court){ herSlab(mb,o,-hx-.8,-hz-.5,hx+.8,hz+porch,yg,{mat:HER_STEP,hole:in_}); herSteps(mb,o,0,hz+porch,yg,SW); } }
  else { // on its stilts: a porch at floor level, steps down to the grass and a sandy path out to the pavement
    const [x,z]=LW(o,0,hz+porch/2); addPlat(x,z,hx,porch/2,o.yaw,yg); herSolid(o,0,hz+porch/2,hx,porch/2,yg-4,yg-.4); const q=herSteps(mb,o,0,hz+porch,yg,SW,{mat:{c:hex(0x8a6646),m:MAT.PLANK}}); o.stepEnd=q.z; myStrip(Array.from({length:6},(_,i)=>LW(o,0,lerp(q.z,zp+.1,i/5))),1.8,{c:hex(0xcdbb95)},.06); }
  // the name board by the pavement, on the left as you come in, and a lamp at each corner of the lot
  if(!flush){ const lx=D.neck?-PUL_NECK-2.3:-lw+2.6,lz=zp-(D.neck?.3:1.5),[bx,bz]=LW(o,lx,lz),y=groundAt(bx,bz).y; for(const s of [-1,1]) lbox(mb,o,lx+s*1.7,y-.3,lz,.07,1.95,.07,HER_FRAME); herBoard(mb,o,lx,y+1.05,lz+.06,3.5,key); addCol(bx,bz,1.85,.1,o.yaw,y-1,y+1.6); o.board={lx,lz};
    if(!D.neck) for(const s of [-1,1]){ const [x,z]=LW(o,s*(lw-.7),zp-.8); if(s>0||key!=='kampung') lampOn('lampG',x,z,o.yaw,groundAt(x,z).y,12,LC.warm); } }
  const f=herExtOf(key); if(f) try{ f(o,mb,db,yg); return; }catch(err){ console.error('herExt_'+key,err); } herStandIn(o,mb,db,yg); }
// the outside another file has written for this building, if it has (typeof never throws, however the files are ordered)
function herExtOf(k){ const F={mosque:typeof herExt_mosque!=='undefined'&&herExt_mosque,cntemple:typeof herExt_cntemple!=='undefined'&&herExt_cntemple,hindutemple:typeof herExt_hindutemple!=='undefined'&&herExt_hindutemple,kampung:typeof herExt_kampung!=='undefined'&&herExt_kampung,
  kopitiam:typeof herExt_kopitiam!=='undefined'&&herExt_kopitiam,craftmarket:typeof herExt_craftmarket!=='undefined'&&herExt_craftmarket,culture:typeof herExt_culture!=='undefined'&&herExt_culture}; return F[k]||HER_EXT[k]||null; }
const HER_EXT={};   // the outsides of the places on Hornbill Island: HER_EXT.<key>=(o,mb,db,yg)=>{...}
function herStandIn(o,mb,db,yg){ const H=o.h,col=o.sp.col,stilts=o.yc===null; walls(mb,o,o.hx,o.hz,0,0,stilts?yg-.35:yg-.3,yg+H,yg,o.st,col,o.fl,0,o.seed); hip(mb,o,o.hx,o.hz,0,0,yg+H,min(o.hx,o.hz)*.45,o.roofCol,o.seed,stilts?1.1:.6);
  if(stilts){ const wood={c:hex(0x6a4b36),m:MAT.PLANK}; lbox(mb,o,0,yg-.35,o.hz+o.porch/2,o.hx,.33,o.porch/2,wood,63); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const lx=lerp(-o.hx+.25,o.hx-.25,i/3),lz=lerp(-o.hz+.25,o.hz+o.porch-.25,j/3),[x,z]=LW(o,lx,lz),g=hmAt(x,z); lbox(mb,o,lx,g-.5,lz,.13,yg-.3-g+.5,.13,wood); } }
  herDoorway(mb,o,{w:o.lm.w+.2,h:o.lm.h}); if(o.yc===null||o.zp-o.hz<2) herSign(mb,o,0,yg+o.lm.h+.42,o.hz+.09,min(o.hx*1.7,6),o.key); }

// ---------------------------------------------------------------- doors for buildings that already stand
// The colliders of the hotel and the rest are several overlapping boxes: each is told which building it belongs to, so that
// the engine can leave all of them aside while you are inside it (INT.bo in 71_interiors.js)
function herOwn(o,r,test){ COL.each(o.x-r,o.z-r,o.x+r,o.z+r,q=>{ if(q.tag==='b'&&q.r===undefined&&!q.of&&test(q)) q.of=o; }); }
function herStand(key,x,z,hx,hz,yaw,p){ const o=mkObb(x,z,hx,hz,yaw); Object.assign(o,{key,seed:31+HER.keys.indexOf(key)*13,sp:{col:hex(0xd6cfc0)},D:districtAt(x,z),shop:0,lm:{lx:0,w:2.4,h:2.6,kind:'shop'},fz:hz,porch:2.6,yc:null},p); HER.sites[key]=o; if(o.lm){ o.doorsOnly=true; BLD.push(o); } return o; }
// from the front door out to the pavement: a porch level with the floor, steps where the ground is lower, then a paved path
function herApproach(mb,o,w,path=3.4){ const find=k=>{ for(let z=o.fz+1;z<o.fz+60;z+=.25){ const [x,q]=LW(o,0,z),n=groundAt(x,q).kind; if(n===1||n===2) if(n>=k) return z; } return o.fz+12; },end=find(1),kerb=find(2); o.zp=end;
  // (the floor goes up a little if the ground at the door is higher than the building's own zero; a hill further in does not matter, the engine
  // leaves out the ground inside a room)
  o.yg=max(o.yg,herGround(o,-w/2,o.fz-.4,w/2,min(o.fz+o.porch,end))[1]+.03); { const [x,z]=LW(o,0,end+.3); o.yp=groundAt(x,z).y; }
  herSweep(o,-w/2-1.2,o.fz-.5,w/2+1.2,o.fz+o.porch+2); herSweep(o,-path/2-1.3,o.fz,path/2+1.3,kerb+1); herSweep(o,-5,kerb-.5,5,kerb+2.5); const z1=min(o.porch+o.fz,end); herSlab(mb,o,-w/2,o.fz-.4,w/2,z1,o.yg,{mat:HER_STEP}); if(z1>=end-.1) return o; const q=herSteps(mb,o,0,z1,o.yg,w); o.stepW=w; o.stepEnd=q.z; o.zp=end;
  if(end-q.z>1.2){ const n=max(2,ceil((end-q.z)/2)); myStrip(Array.from({length:n+1},(_,i)=>LW(o,0,lerp(q.z-.1,end+.15,i/n))),path,{c:hex(0xc2b8a3),m:MAT.PAVE},.09); for(const s of [-1,1]) if(end-q.z>9){ const [x,z]=LW(o,s*(path/2+.7),lerp(q.z,end,.5)); lampOn('lampG',x,z,o.yaw,hmAt(x,z),12,LC.warm); } }
  return o; }
const HER_CA=7.5*D2R;
function herStanding(){ const K=myPlan(),F=myKF();
  // the convention center: the short side towards the avenue
  if(MY.conv){ const v=K.conv,mb=mainAt(v.x,v.z),o=herStand('convention',v.x,v.z,16,18,v.yaw+PI,{name:'CONVENTION CENTRE',st:1,fl:1,yg:MY.conv.y,ifh:7.4,lm:{lx:0,w:3,h:2.8,kind:'shop'},ext:{front:true,back:true,left:true,right:true}}); herOwn(o,8,q=>abs(q.x-v.x)<.1&&abs(q.z-v.z)<.1);
    herApproach(mb,o,8,3.6); herDoorway(mb,o,{w:5.4,h:3,leaves:4}); herCanopy(mb,o,9,3.4,3.7); herSign(mb,o,0,o.yg+4.35,o.fz+.1,9,'convention'); }
  // the crescent hotel: from its outer curve towards the street, a little to one side of the middle to be clear of the big billboard
  if(MY.cres){ const C=K.cres,rm=43,ca=cos(HER_CA),sa=sin(HER_CA),[x,z]=KW(C.c[0]+ca*rm,C.c[1]+sa*rm),mb=mainAt(x,z),o=herStand('resort',x,z,11,7,atan2(ca*F.ux+sa*F.rx,ca*F.uz+sa*F.rz),{name:'CRESCENT LAKE RESORT',st:7,fl:5,stops:[0,1,2,12,23],yg:MY.cres.y,ifh:3.4,ib:{hx:11,hz:6.05,ox:0,oz:-.6},lm:{lx:0,w:2.6,h:2.6,kind:'shop'},ext:{front:true,back:true,left:false,right:false}}),[cx,cz]=KW(...C.c); herOwn(o,34,q=>{ const r=len2(q.x-cx,q.z-cz); return r>39&&r<47&&abs(q.hz-7)<.1; });
    herApproach(mb,o,7,4.2); herDoorway(mb,o,{w:4.6,h:2.9,leaves:4}); herCanopy(mb,o,8,4,3.3,{mat:{c:hex(0x8a5f3c),m:MAT.PLANK}}); herBoard(mb,o,0,o.yg+3.7,o.fz+3.95,6.4,'resort'); }
  // the round tower: the flat of its podium that faces the nearest street
  if(MY.round){ const {x,z,y}=MY.round,R=12.6,mb=mainAt(x,z); let ba=0,bd=1e9; for(let k=0;k<24;k++){ const a=(k+.5)/24*TAU; for(let r=R+1;r<R+40;r+=.5) if(groundAt(x+cos(a)*r,z+sin(a)*r).kind===2){ if(r<bd){ bd=r; ba=a; } break; } }
    const o=herStand('roundtower',x,z,R,R,atan2(cos(ba),sin(ba)),{name:'DRUM TOWER',st:1,fl:5,stops:[0,1,3,18,35],yg:y+.06,ifh:FHT[1],ib:{hx:7.3,hz:7.3,ox:0,oz:0},fz:R*cos(PI/24),lm:{lx:0,w:1.9,h:2.6,kind:'shop'},ext:{front:true,back:true,left:true,right:true}});
    // its two square colliders stick out at the corners past the round wall, right where the door is: round ones instead
    COL.drop(x-20,z-20,x+20,z+20,q=>q.tag==='b'&&abs(q.x-x)<.1&&abs(q.z-z)<.1); for(const [r,h] of [[R,2],[10.5,36]]) addCirc(x,z,r,y-3,y+h*FHT[1]).of=o;
    herApproach(mb,o,5); herDoorway(mb,o,{w:2.9,h:2.9,leaves:2}); herCanopy(mb,o,5.4,3,3.4); herBoard(mb,o,0,o.yg+3.8,o.fz+2.95,4.6,'roundtower'); }
  // the elliptical tower: the long side towards the avenue
  if(MY.ell){ const {x,z,y}=MY.ell,mb=mainAt(x,z),o=herStand('ovaltower',x,z,15.7,10.7,atan2(x,z),{name:'ELLIPSE TOWER',st:7,fl:5,stops:[0,1,2,14,28],yg:y+.06,ifh:FHT[7],ib:{hx:9.8,hz:6.6,ox:0,oz:0},fz:10.64,lm:{lx:0,w:2.2,h:2.5,kind:'shop'},ext:{front:true,back:true,left:true,right:true}}); herOwn(o,4,q=>abs(q.x-x)<.1&&abs(q.z-z)<.1);
    herApproach(mb,o,6); herDoorway(mb,o,{w:3.4,h:2.8,leaves:2}); herCanopy(mb,o,6.4,3.2,3.3); herBoard(mb,o,0,o.yg+3.7,o.fz+3.15,5.4,'ovaltower'); }
  // the sky bridge, between the towers on their 41st floor
  // 8 cm short at each end: the round of each tower reaches that little bit further in than the bridge's own ends, and showed through the room's end walls
  if(MY.bridge){ const {o:b,yb}=MY.bridge,o=herStand('skydeck',b.x,b.z,b.hx,b.hz-.08,b.yaw,{name:'THE SKY BRIDGE',st:1,fl:1,yg:yb+.05,ifh:MYF,lm:null,ext:{front:false,back:false,left:true,right:true}}); herOwn(o,48,q=>q.y0>MY.kl.yr-2&&q.y1>yb+20); } }

function buildHeritage(){ for(const q of HER.ghosts){ const r=len2(q.hx,q.hz)+1; FOOT.drop(q.x-r,q.z-r,q.x+r,q.z+r,f=>f===q); }
  const keep=rnd; rnd=herR; try{ herStanding(); for(const l of HER.lots) herRaise(l); } finally{ rnd=keep; } }

// ---------------------------------------------------------------- opening the doors (buildDoors in 71_interiors.js calls this first)
function herVenues(){ for(const k of HER.keys){ SPEC_VEN[k]=k; if(!VEN[k]) VEN[k]=herPlain(k); } if(!VEN.pulhome) VEN.pulhome=VEN.house;
  const M=VEN.mall,b=M&&M.build; if(b&&herSite('skydeck')) M.build=function(c){ b.call(this,c); herMallLift(c); };
  for(const k in HER_GLYPH) if(!GLYPHS.has(k)) GLYPHS.set(k,HER_GLYPH[k]);
  for(const k in HER_MAP) if(HER.sites[k]) FDEST.push([k,HER_MAP[k][0],()=>{ const d=herSite(k)?.door; return d&&[d.x,d.z]; }]); }
// (and this last) every place's own door is noted on it, and the sky bridge gets one that nobody can walk up to: it stands for the mall's
function herDoors(){ for(const k in HER.sites){ const o=HER.sites[k]; if(k!=='skydeck'&&o.U) o.door=o.U[0].doors[0]; }
  const o=herSite('skydeck'),m=herSite('mall')?.U?.[0].doors[0]; if(m) MY.mall.door=m; if(o&&m){ o.U=[{x0:-o.hx,x1:o.hx,venue:'skydeck',name:o.name,doors:[],full:true}]; o.door={b:o,u:0,lx:0,w:1.2,h:2.2,kind:'door',x:o.x,z:o.z,y:o.yg,yaw:m.yaw,home:m}; DOORS.push(o.door); } }
// one lit room and a board to read, until the real rooms are written
const HER_PLAIN={skydeck:['The sky bridge joins the two towers on their 41st floor.','greycarpet','white'],convention:['Convention Centre. The next fair is being set up.','bluecarpet','white'],resort:['Crescent Lake Resort. The rooms are being made up.','oak','cream'],roundtower:['Drum Tower. Offices to let.','stone','white'],ovaltower:['Ellipse Tower. Offices to let.','stone','white'],
  mosque:['The Bay Mosque. Visitors are welcome outside prayer times.','greencarpet','white'],cntemple:['Harbor Lantern Temple. Visitors are welcome.','stone','oxblood'],hindutemple:['Lotus Gate Temple. Visitors are welcome.','stone','butter'],kampung:['A kampung is a village; this is how its houses are built.','plank','wood'],kopitiam:['A kopitiam is an old-style coffee shop. Opening soon.','checker','mint'],craftmarket:['Bay Craft Market. The stallholders are moving in.','concrete','cream'],culture:['Culture House. Music, puppets and dance, coming soon.','oak','cream']};
function herPlain(k){ const [text,fl,wl]=HER_PLAIN[k]||[HER_MAP[k][0]+'. Opening soon.','oak','cream']; return {name:k==='skydeck'?'The Sky Bridge':HER_MAP[k][0],stand:true,build(c){ c.room(c.x0,c.z0,c.x1,c.z1,{floor:fl,wall:wl,light:{kind:'panel',col:'soft',k:1.3}}); if(c.floors>1) c.way(); const x=(c.x0+(c.core?c.core.x0-.6:c.x1))/2,z=c.z0,w=min(3.6,(c.core?c.core.x0-.6:c.x1)-c.x0-.6);
    c.blank.push({x0:x-w/2-.2,z0:z-.3,x1:x+w/2+.2,z1:z+.3}); c.build(m=>{ m.box(x,1.35,z+.03,w/2+.06,w/HER_AR+.12,.03,{c:hex(0x20343a)},0,63); const uv=MYS['her_'+k]; if(uv) m.q([x-w/2,1.41,z+.065],[x+w/2,1.41,z+.065],[x+w/2,1.41+w/HER_AR,z+.065],[x-w/2,1.41+w/HER_AR,z+.065],{c:[1,1,1],m:MAT.SIGN,p:30},...uv); });
    c.use(x,z+.9,{label:'Read the sign',act:()=>UI.say('',text)});
    if(k==='skydeck') c.use(0,c.z0+2.4,{label:'Take the lift down to the mall',tag:'bridge',act:()=>herTravel('mall')}); }}; }

// ---------------------------------------------------------------- between the mall and the sky bridge
// The mall's end of it: a lift in the hall's right wall, in the clear stretch between the food court and the first store, with its name over it
function herMallLift(c){ const P=MALL.plan(),x=P.hw-WALL_T/2,z=P.zF+2.05,ST=FM.steel,FR={c:hex(0x8d9294),m:MAT.GLOSS,a:.5},uv=MYS.her_skydeck;
  c.build(m=>{ const b=(d,y,dz,w,h,t,mt)=>m.box(x-d,y,z+dz,t,h,w,mt,0,63); b(.05,0,0,.85,2.4,.05,FR); for(const s of [-1,1]) b(.112,0,s*.335,.325,2.2,.012,ST); b(.12,0,0,.004,2.2,.006,FM.dgrey);
    b(.02,1.0,1.08,.08,.2,.02,FR); b(.045,1.09,1.08,.025,.025,.008,{c:[1,.8,.4],m:MAT.GLOW,p:30}); b(.115,2.26,0,.2,.08,.004,{c:[1,.45,.2],m:MAT.GLOW,p:40});
    b(.05,2.62,0,1.55,3/HER_AR+.12,.04,{c:hex(0x2b3034)}); myBoardW(m,x-.095,2.68,z,-1,0,3,3/HER_AR,uv,60); });
  c.solid.push([x-.06,z,.07,.9,2.4]); c.use(x-.95,z,{label:'Take the lift to the sky bridge',r:1.4,tag:'bridge',act:()=>herTravel('skydeck')}); }
function herTravel(key,p={}){ const o=herSite(key),d=o&&o.door; if(!d||INT.fade||!INT.on) return false; UI.close(); GAME.hold=true;
  INT.fade={t:0,go(){ const home=INT.door; dropInt(); try{ mkInt(d,clamp(p.floor??0,0,o.fl-1)); const c=INT.ctx,u=c.uses.find(q=>q.tag==='bridge')||c.uses.find(q=>q.tag==='lift')||c.uses.find(q=>q.tag==='dn'||q.tag==='up'),[x,z,yaw]=u?c.view(u.x,u.z+.15,0):c.view(c.doors.length?c.doors[0].lx:c.cx,c.doors.length?c.z1-.9:c.cz,PI); placeIn(c,x,z,yaw); }
    catch(e){ console.error('herTravel',key,e); dropInt(); const h=(home.home||home),[x,z]=LW(h.b,h.lx,(h.b.fz??h.b.hz)+1.45); PL.x=x; PL.z=z; PL.y=groundAt(x,z,h.y+1.5).y; } }}; return true; }

// ---------------------------------------------------------------- once a day
const herBook=()=>STAT.her&&typeof STAT.her==='object'?STAT.her:(STAT.her={});
const herDone=id=>!!STAT.her&&STAT.her[id]===GAME.day;
const herMark=id=>{ herBook()[id]=GAME.day; appDid(id); };
const herOnce=(id,fn)=>{ if(herDone(id)) return false; herMark(id); if(fn) fn(); return true; };

// ---------------------------------------------------------------- notes
const HER_SCALE=[146.8,169.6,195.5,223.6,258.4,293.7,339.1,391,447.1,516.8];
const HER_VOICE={
  // bronze: overtones that are not in tune with the note, dying away sooner the higher they are, and a twin a hair off pitch that makes it shimmer
  gamelan(to,f,d,g,t){ for(const [k,a,l] of [[1,.5,1],[1.004,.34,1],[2.01,.12,.6],[2.76,.16,.4],[5.4,.07,.16]]) AUD.tone(to,{t,d:d*l,f:f*k,g:g*a,a:.002}); AUD.noise(to,{t,d:.025,f:f*6,q:2,g:g*.1}); },
  gong(to,f,d,g,t){ for(const [k,a,l,at] of [[1,.6,1,.03],[1.007,.42,1,.05],[1.52,.2,.7,.02],[2.02,.2,.5,.01],[2.73,.1,.35,.01],[3.9,.05,.2,.005]]) AUD.tone(to,{t,d:d*l,f:f*k,g:g*a,a:at}); AUD.noise(to,{t,d:.12,f:f*3,q:.7,g:g*.12,type:'lowpass',a:.004}); },
  kompang(to,f,d,g,t){ const slap=f>300; AUD.tone(to,{t,d:slap?.09:.24,f:f*(slap?1:1.35),f2:f*(slap?.8:.72),g:g*(slap?.35:.8)}); AUD.noise(to,{t,d:slap?.09:.05,f:slap?2300:700,q:.9,g:g*(slap?.8:.45)}); },
  bell(to,f,d,g,t){ for(const [k,a,l] of [[.5,.18,1],[1,.42,.9],[1.19,.2,.7],[2,.24,.5],[2.74,.12,.35],[4.1,.07,.2]]) AUD.tone(to,{t,d:d*l,f:f*k,g:g*a,a:.002}); },
  wood(to,f,d,g,t){ AUD.tone(to,{t,d:.07,f,f2:f*.92,g:g*.6,type:'triangle',a:.001}); AUD.tone(to,{t,d:.04,f:f*2.6,g:g*.2,a:.001}); AUD.noise(to,{t,d:.03,f:f*2,q:4,g:g*.4,a:.001}); },
  flute(to,f,d,g,t){ AUD.tone(to,{t,d,f,g:g*.4,a:.06}); AUD.tone(to,{t,d:d*.9,f:f*2,g:g*.07,a:.08,type:'triangle'}); AUD.noise(to,{t,d:d*.8,f:f*2,q:3,g:g*.05,a:.05}); } };
function herNote(freq,dur=1,voice='gamelan',gain=1,p={}){ if(!AUD.on||!(freq>0)) return; let to=AUD.fxG,g=.32*gain; if(p.x!==undefined){ const q=AUD.at(p.x,p.y??PL.y,p.z,16); if(q.g<.006) return; musEar(q.g*gain,dur); to=AUD.out(q.g,q.p); } (HER_VOICE[voice]||HER_VOICE.gamelan)(to,freq,dur,g,p.t||0); }
function herTune(L,{voice='gamelan',bpm=96,gain=1,t=0,...p}={}){ const b=60/bpm; let at=t; for(const [f,n] of L){ if(f) herNote(f,max(.25,n*b*1.6),voice,gain,{...p,t:at}); at+=n*b; } return at; }

// ---------------------------------------------------------------- name boards, painted into the free foot of the sign atlas (mySigns calls this)
let herCell=null;
function herSigns(g,cell,txt,box,frame,LAT){ herCell=cell; const names={convention:'CONVENTION CENTRE',resort:'CRESCENT LAKE RESORT',roundtower:'DRUM TOWER',ovaltower:'ELLIPSE TOWER',skydeck:'THE SKY BRIDGE',...Object.fromEntries(Object.entries(HER_DEF).map(([k,d])=>[k,d.name]))};
  const tint={skydeck:['#d9dde1','#2a3038'],mosque:['#0f5a52','#f4efe0'],cntemple:['#8e140f','#f6c95c'],hindutemple:['#b8541c','#fff1c9'],kampung:['#5a3c22','#f6e7c1'],kopitiam:['#f4efe0','#1f5a46'],craftmarket:['#274a6a','#f6e7c1'],culture:['#5a2348','#f6d9a0'],resort:['#1f4a4a','#f3e6c4']};
  // where there was room for them: the longest names get the widest cells (all much the same shape, so the boards are too)
  const big=['convention','cntemple','resort','kopitiam'],at=k=>{ const i=big.indexOf(k); if(i===0) return [512,1402,512,74]; if(i>0) return [384,1880+(i-1)*56,384,56]; const j=Object.keys(names).filter(q=>!big.includes(q)).indexOf(k); return [1408+j%2*320,1812+floor(j/2)*46,320,46]; };
  Object.entries(names).forEach(([k,t])=>cell('her_'+k,...at(k),(w,h)=>{ const [bg,ink]=tint[k]||['#20343a','#f4efe0']; box(0,0,w,h,bg); frame(3,3,w-6,h-6,ink,2); txt(t,`800 ${round(h*.74)}px ${LAT}`,ink,w/2,h/2+h*.05,w-26); })); }

// ---------------------------------------------------------------- on the map: the full map and its list only, so the little one stays clear
function herIcons(){ const L=[]; for(const k in HER_MAP){ const o=herSite(k),d=o&&o.door; if(!d) continue; const [label,ch,c]=HER_MAP[k]; L.push({x:d.x,z:d.z,ch,c,label,her:true}); } return L; }
// the marks and, once you are close enough for them not to run into each other, the names
// each name goes below its mark, or above, right or left of it where that would print over another mark or name (two of the sites are 25 m apart)
function herMapDraw(g,P){ const L=herIcons(),B=L.map(i=>P(i.x,i.z)); if(MAP.k>=1.15){ g.font=`700 ${14*ACC.k}px ${TEXT}`; g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; g.lineWidth=4; const N=[...L,...MAP.icons().filter(q=>q.ch==='bag')],M=[...B,...MAP.icons().map(i=>P(i.x,i.z))],T=[];
    N.forEach(i=>{ const [x,y]=P(i.x,i.z),w=(i.label.length*3.9+2)*ACC.k; const free=([a,b])=>!M.some(([u,v])=>(abs(u-x)>1||abs(v-y)>1)&&abs(u-a)<w+10&&abs(v-b)<17*ACC.k)&&!T.some(q=>abs(q[0]-a)<w+q[2]&&abs(q[1]-b)<16*ACC.k); const at=[[x,y+19*ACC.k],[x,y-19*ACC.k],[x+w+14,y],[x-w-14,y]],p=at.find(free)||at[0]; T.push([p[0],p[1],w]);
      g.strokeStyle='rgba(246,239,224,.9)'; g.strokeText(i.label,p[0],p[1]); g.fillStyle='#17343a'; g.fillText(i.label,p[0],p[1]); }); }
  L.forEach((i,n)=>MAP.badge(g,...B[n],9.5,i.ch,i.c)); }
// symbols in the style of GLYPHS (90_ui.js): SVG paths in units of the badge's radius
const HER_GLYPH={
  convention:[{d:'M-.66.12L-.36-.34L-.06.12ZM.06.12L.36-.34L.66.12ZM-.62.2H.62V.5H.12V.3H-.12V.5H-.62Z'}],
  resort:[{d:'M-.6-.35H-.5V.12H.6V.48H.5V.3H-.5V.48H-.6ZM-.42.04V-.1Q-.42-.2-.3-.2Q-.16-.2-.16-.1V.04ZM-.08.04V-.2H.44Q.6-.2.6-.04V.04Z'}],
  roundtower:[{evenodd:true,d:'M-.28.6V-.3A.28.2 0 0 1 .28-.3V.6ZM-.16-.2V-.08H.16V-.2ZM-.16.04V.16H.16V.04ZM-.16.28V.4H.16V.28Z'},{d:'M-.04-.7H.04V-.5H-.04Z'}],
  ovaltower:[{evenodd:true,d:'M-.34.6V-.36H.34V.6ZM-.22-.24V-.14H.22V-.24ZM-.22-.02V.08H.22V-.02ZM-.22.2V.3H.22V.2Z'},{d:'M-.22-.44H.22V-.56H-.22ZM-.03-.56H.03V-.76H-.03Z'}],
  mosque:[{d:'M-.3.02Q-.42-.28-.02-.52L0-.66L.02-.52Q.42-.28.3.02ZM-.4.08H.4V.54H.12V.34A.12.14 0 0 0-.12.34V.54H-.4Z'},{d:'M.5.54V-.3L.57-.5L.64-.3V.54ZM-.64.54V-.3L-.57-.5L-.5-.3V.54Z'}],
  cntemple:[{d:'M-.7-.2Q-.4-.18-.2-.46H.2Q.4-.18.7-.2Q.62-.02.46-.02H-.46Q-.62-.02-.7-.2ZM-.44.04H-.32V.42H-.44ZM.32.04H.44V.42H.32ZM-.14.04H.14V.42H-.14ZM-.56.46H.56V.56H-.56Z'}],
  hindutemple:[{d:'M-.12-.64H.12L.16-.5H-.16ZM-.22-.46H.22L.27-.28H-.27ZM-.32-.24H.32L.38-.02H-.38ZM-.44.02H.44L.5.24H-.5Z'},{evenodd:true,d:'M-.54.28H.54V.58H-.54ZM-.12.58V.38H.12V.58Z'}],
  kampung:[{d:'M-.68-.06L-.3-.5H.3L.68-.06ZM-.5 0H.5V.28H-.5ZM-.46.28H-.36V.58H-.46ZM.36.28H.46V.58H.36ZM-.06.28H.2L.3.58H.18L.12.4H-.06Z'}],
  kopitiam:[{evenodd:true,d:'M-.46-.16H.34V-.06H.42A.2.2 0 0 1 .42.3H.3Q.2.44.06.44H-.18Q-.46.44-.46.12ZM.34.04V.12Q.34.18.33.2H.4A.08.08 0 0 0 .4.04Z'},{d:'M-.56.5H.46V.58H-.56ZM-.26-.24Q-.36-.36-.26-.46T-.26-.66H-.18Q-.1-.54-.18-.44T-.18-.24ZM.04-.24Q-.06-.36.04-.46T.04-.66H.12Q.2-.54.12-.44T.12-.24Z'}],
  craftmarket:[{evenodd:true,d:'M-.62-.22Q-.3-.5 0-.3Q.3-.5.62-.22Q.3-.16.08-.04V.14Q.34.14.5.36Q.2.6 0 .6Q-.2.6-.5.36Q-.34.14-.08.14V-.04Q-.3-.16-.62-.22ZM-.24.36Q0 .5.24.36Q0 .24-.24.36Z'}],
  culture:[{evenodd:true,d:'M-.6-.5H.6V-.4H.54V.5H.46V-.4H-.46V.5H-.54V-.4H-.6ZM0-.24A.32.32 0 1 0 0 .4A.32.32 0 1 0 0-.24ZM0-.04A.12.12 0 1 1 0 .2A.12.12 0 1 1 0-.04Z'},{d:'M-.2-.42H-.14L-.1-.2H-.16ZM.14-.42H.2L.16-.2H.1Z'}]};
