// ============================================================ inside the buildings
// Every building on the island can be walked into. The doors are found once at boot (buildDoors). A room is built
// the moment you step through one, at the building's real place in the world, and taken down again when you leave,
// so the windows look out on the real street and everything outside carries on. Venue recipes (73_*.js and on)
// describe the rooms through the `ctx` object below; furniture comes from FURN (72_furniture.js).
//
// Coordinates in a recipe are local metres in the building's own frame: +x runs along the street front, +z points out
// of the front door toward the street, y is height above this floor. ctx.x0..x1 / z0..z1 is the space to fill
// (z1 is the street wall, z0 the back wall) and ctx.H the height of the ceiling. A yaw of 0 faces the street (+z),
// PI faces the back wall, PI/2 faces +x and -PI/2 faces -x.

const WALL_T=.12;                                  // inside walls
const INT={on:false,b:null,u:null,bc:null,door:null,fl:0,nfl:1,R:null,ch:null,mesh:null,glass:null,peds:[],uses:[],lamps:[],cols:[],plats:[],k:0,ex:.8,fs:1,amb:[.1,.1,.1],fade:null,yF:0,H:3,name:'',venue:null,seat:null,t:0,anim:[]};
const VEN={};                                      // venue recipes: key -> {name, ex, light, build(ctx)}
const DOORS=[], DGRID=new Grid(24);
const SIGN_VEN=['restaurant','bar','spa','cafe','bar','rope','bakery','tailor','bar','laundry','pizza','books','bar','pianos','candles','restaurant',
 'clocks','secondhand','cafe','fishmonger','records','club','cafe','lanterns','knives','umbrellas','dentist','bank','shoes','locksmith','paint','bakery',
 'radiorepair','fishmonger','secondhand','spa','tickets','grocer','drycleaner','diner','gym','inn','vet','pottery','bar','restaurant','diner','grocer','museum','pharmacy','barber','hardware'];
const SPEC_VEN={bell:'chapel',vane:'vane',yard:'towyard',noodle:'noodle',radio:'radio',tackle:'gunshop',tackle2:'gunshop',clinic:'clinic',clinic2:'clinic',wardens:'police',home:'home',hotel:'hotel',garage:'garage',garage2:'garage',wash:'carwash',wash2:'carwash',wash3:'carwash',mall:'mall'};
function inObb(x,z,o,m=0){ const dx=x-o.x,dz=z-o.z; return abs(dx*o.c-dz*o.s)<o.hx+m&&abs(dx*o.s+dz*o.c)<o.hz+m; }
function inRoom(x,z){ const R=INT.R; return R?inObb(x,z,R,.3):false; }
const ihash=(a,b=0,c=0)=>{ let h=imul((a|0)^0x9e3779b9,0x85ebca6b)^imul(b|0,0xc2b2ae35)^imul(c|0,0x27d4eb2f); h^=h>>>15; h=imul(h,0x2c1b3c6d); h^=h>>>12; return h>>>0; };

// ---------------------------------------------------------------- the shape of a building, floor by floor
function bldFront(o){ const st=o.pod?o.pod.st:o.st,nb=max(1,round(o.hx*2/BWT[st])); return {st,fh:FHT[st],nb,bw:o.hx*2/nb}; }
function floorInfo(o,f){
  if(o.pod){ const P=o.pod; if(f<P.fl) return {y:o.yg+f*FHT[P.st],fh:FHT[P.st],st:P.st,hx:o.hx,hz:o.hz,ox:0,oz:0,row:f,shop:P.sh,seed:o.seed};
    let k=f-P.fl; for(const t of o.tiers){ if(k<t.fl) return {y:t.y+k*FHT[o.st],fh:FHT[o.st],st:o.st,hx:t.hx,hz:t.hz,ox:t.ox,oz:t.oz,row:k,shop:0,seed:t.seed}; k-=t.fl; } f=o.fl-1; }
  const fh=o.ifh||FHT[o.st],B=o.ib;   // a landmark may give the box its rooms fill (ib), its floor height (ifh) and which real floor each lift stop is (stops)
  return {y:o.yg+(o.stops?o.stops[f]:f)*fh,fh,st:o.st,hx:B?B.hx:o.hx,hz:B?B.hz:o.hz,ox:B?B.ox:0,oz:B?B.oz:0,row:f,shop:o.shop,seed:o.seed};
}
// which faces of a building have a neighbour pressed against them (no windows there); a footprint round the building
// itself (the lot it claimed, with its yard or forecourt) is no neighbour
function partyFaces(o,F){ const out=[0,0,0,0],L=(x,z)=>LW(o,x+F.ox,z+F.oz); const tests=[[0,1],[1,0],[0,-1],[-1,0]];
  tests.forEach(([a,b],i)=>{ let n=0; for(const t of [-.7,0,.7]){ const lx=a?a*(F.hx+.9):t*F.hx,lz=b?b*(F.hz+.9):t*F.hz,[x,z]=L(lx,lz); if(FOOT.each(x-.1,z-.1,x+.1,z+.1,f=>f!==o&&!inObb(o.x,o.z,f)&&inObb(x,z,f))) n++; } out[i]=n>=2?1:0; }); return out; }

// ---------------------------------------------------------------- boot: find every door
function addDoor(o,u,lx,w,h,kind){ const p=LW(o,lx,(o.fz??o.hz)+.8),d={b:o,u,lx,w,h,kind,x:p[0],z:p[1],y:o.yg,yaw:o.yaw}; DOORS.push(d); DGRID.addPt(d,p[0],p[1]); o.U[u].doors.push(d); return d; }
function venueFor(o){ const D=o.D,st=o.st,h=ihash(o.seed,round(o.x),round(o.z))%100,area=o.hx*o.hz*4;
  if(st===6) return 'villa'; if(st===4) return h<40?'warehouse':h<72?'factory':'workshop';
  if(D==='Saltmarket'||D==='Old Quay') return o.fl<=2?'house':'flats';
  if(D==='Blackstrand') return st===5?'guesthouse':o.fl<=2?'house':'flats';
  if(D==='Millrow'){ if(area>190&&h<30) return 'school'; if(area>150&&h<46) return 'library'; return h<78?'office':'flats'; }
  if(D==='The Spires') return o.fl>8?(h<70?'office':'apartments'):h<45?'office':h<62?'school':'apartments';
  if(D==='Slagside') return h<55?'office':'flats';
  return 'flats'; }
// what fills the floors above a row of shops
function upVenue(o){ const D=o.D,h=ihash(o.seed,round(o.x),round(o.z))%100;
  if(D==='The Spires') return o.fl>8?(h<55?'apartments':'office'):h<50?'office':'apartments'; if(D==='Millrow') return h<55?'office':'flats'; if(D==='Slagside') return h<40?'office':'flats'; return 'flats'; }
function planDoors(o){
  const {st,fh,nb,bw}=bldFront(o),hx=o.hx,bay=b=>-hx+bw*(b+.5),spec=o.key?SPEC_VEN[o.key]:null; o.U=[];
  if(o.lm){ o.U.push({x0:-hx,x1:hx,venue:spec,name:o.name||null,doors:[],full:true}); addDoor(o,0,o.lm.lx,o.lm.w,o.lm.h,o.lm.kind); return; }   // a landmark (23_props.js) says where its door is
  if(o.shop&&o.st!==4&&o.st!==6&&o.units&&o.units.length){
    const us=o.units.map(u=>({a:u.a,b:u.b,id:u.id,x0:-hx+bw*u.a})); us[0].a=0; us[0].x0=-hx; us[us.length-1].b=nb;
    if(spec){ o.U.push({x0:-hx,x1:hx,venue:spec,name:o.name,doors:[],full:true}); for(const u of us) if(u.a+1<u.b) addDoor(o,0,bay(u.a+1),bw*.6,fh*.72,'shop'); return; }
    // the floors above have a street door of their own (lobbyBays in 22_buildings.js): a bay or two off the shop at one end
    const lob=o.lobby; if(lob){ if(lob[0]===0) us[0].x0=-hx+bw*lob[1]; else us[us.length-1].b=lob[0]; }
    for(const u of us){ const k=o.U.length; o.U.push({x0:u.x0,x1:-hx+bw*u.b,venue:SIGN_VEN[u.id]||'secondhand',name:SIGNS[u.id],id:u.id,doors:[],shopUnit:true}); if(u.a+1<u.b) addDoor(o,k,bay(u.a+1),bw*.6,fh*.72,'shop'); else addDoor(o,k,(o.U[k].x0+o.U[k].x1)/2,min(1.2,bw*.6),min(2.3,fh*.72),'portal'); }
    if(lob){ const k=o.U.length,x0=-hx+bw*lob[0],x1=-hx+bw*lob[1]; o.U.push({x0,x1,venue:upVenue(o),name:null,doors:[],full:true,lobby:true}); addDoor(o,k,(x0+x1)/2,min(1.15,(x1-x0)*.42),min(2.3,fh*.7),'portal').lobby=[x0,x1]; }
    return; }
  o.U.push({x0:-hx,x1:hx,venue:spec||venueFor(o),name:o.name||null,doors:[],full:true});
  const near=f=>{ let b=-1,bd=1e9; for(let i=0;i<nb;i++) if(f(i)&&abs(bay(i))<bd){ bd=abs(bay(i)); b=i; } return b; };
  if(st===4){ const b=near(i=>i%2===0); addDoor(o,0,bay(b),bw*.84,fh*.86,'roller'); return; }
  if((st===0||st===3)&&!o.shop){ const b=near(i=>(i+o.seed)%3===0); if(b>=0){ addDoor(o,0,bay(b),bw*.4,fh*.72,'door'); return; } }
  addDoor(o,0,bay(floor(nb/2)),min(1.3,bw*.56),min(2.35,fh*.74),'portal');
}
// a real door on the facades that have none painted on
function portalMesh(d){ const o=d.b,F=floorInfo(o,0),w=WR_[F.st],{bw}=bldFront(o),m=detAt(o.x,o.z),col=o.sp.col||[.8,.75,.7];
  const ww=d.lobby?d.lobby[1]-d.lobby[0]-.04:max(d.w+.5,bw*(w[1]-w[0])+.12),wh=d.lobby?F.fh*.77:max(d.h+.3,F.fh*w[3]+.06),lx=d.lobby?(d.lobby[0]+d.lobby[1])/2:d.lx,z=o.hz,leaf={c:hex([0x2c4a3e,0x6a2a22,0x23304a,0x3a2a22,0x1f3a3a][o.seed%5])};
  withM(m,frame(o.x,o.yg,o.z,o.yaw),q=>{ q.box(lx,-.4,z+.012,ww/2,wh+.4,.012,{c:mulc(col,.97)}); q.box(lx,-.02,z+.04,d.w/2+.11,d.h+.13,.035,{c:hex(0xe9e1d2)},0,63);
    q.box(lx,0,z+.075,d.w/2,d.h,.03,leaf); q.box(lx+d.w*.36,1.02,z+.12,.025,.12,.03,{c:hex(0xc9a640),m:MAT.GLOSS,a:.6},0,63);
    q.box(lx,d.h+.18,z+.36,d.w/2+.4,.07,.36,{c:hex(0x3a3633)},0,63); q.box(lx+d.w/2+.28,d.h-.3,z+.06,.07,.12,.05,{c:[1,.82,.55],m:MAT.GLOW,p:26},0,63);
    q.box(lx,-.25,z+.32,d.w/2+.25,.25,.32,{c:hex(0x8d857a)}); }); }
const WR_=[[.29,.71,.25,.80],[.04,.96,.10,.965],[.17,.83,.20,.86],[.27,.73,.24,.80],[.12,.88,.60,.84],[.12,.88,.06,.82],[.07,.93,.07,.84],[.02,.98,.36,.80]];
function buildDoors(){ herVenues(); for(const o of BLD){ if(o.st===undefined||o.yg===undefined) continue; planDoors(o); for(const u of o.U) for(const d of u.doors) if(d.kind==='portal') portalMesh(d); } herDoors(); }   // (HER: 23n_heritage.js)
// a door opens only onto rooms somebody has furnished: a venue with no recipe stays shut rather than opening on an empty box
function doorReady(d){ const U=d.b.U[d.u]; return !!VEN[U.venue]&&(!U.lobby||!!VEN.lobby); }
function nearDoor(x,z,y,r=1.7){ let best=null,bd=r; const l=DGRID.at(x,z); for(const g of [l,DGRID.at(x+12,z),DGRID.at(x-12,z),DGRID.at(x,z+12),DGRID.at(x,z-12)]) if(g) for(const d of g){ if(abs(d.y-y)>1.6||!doorReady(d)) continue; const e=len2(d.x-x,d.z-z); if(e<bd){ bd=e; best=d; } } return best; }

// ---------------------------------------------------------------- the recipe's toolbox
const FLOORS={ plank:{c:0x8a6646,m:'PLANK'}, oak:{c:0xa97c52,m:'PLANK'}, dark:{c:0x5a3f2c,m:'PLANK'}, tile:{c:0xd9d3c6,m:'FLOOR',p:6}, bigtile:{c:0xcfc8ba,m:'FLOOR',p:12,a:.25},
  checker:{c:0xe6e0d2,m:'FLOOR',p:6,q:1}, terrazzo:{c:0xc9c0b0,m:'FLOOR',p:20,a:.3}, lino:{c:0xb9c4b8,m:'FLOOR',p:40,a:.3}, ward:{c:0xc8d4cf,m:'FLOOR',p:40,a:.35},
  carpet:{c:0x7a3a34,m:'CARPET'}, bluecarpet:{c:0x3c4a62,m:'CARPET',p:2}, greycarpet:{c:0x6c6a66,m:'CARPET',p:2}, greencarpet:{c:0x41594a,m:'CARPET'},
  concrete:{c:0x8f8c86,m:'PLAIN'}, rubber:{c:0x2e2f31,m:'FLOOR',p:20,a:.05}, stone:{c:0xa79f90,m:'FLOOR',p:16,a:.12}, wet:{c:0xd8dcda,m:'FLOOR',p:3,a:.45} };
const WALLS={ plaster:0xe9e1d2, cream:0xefe4c8, white:0xf1efe9, clinic:0xe4ece8, sage:0xb9c7b0, teal:0x5f8f88, ochre:0xd9a85e, rose:0xd9a08a, navy:0x2f3d55,
  oxblood:0x6a2a28, brick:0x9a5440, wood:0x7a5638, grey:0xb8b4ac, mint:0xc9e0d2, sky:0xbfd3dc, butter:0xf0dc9a, plum:0x5a3646, slate:0x4d5658, green:0x3f5f4a };
const matOf=(spec,fb=0xe9e1d2)=>{ if(spec&&spec.m!==undefined&&typeof spec.m==='number') return spec; const s=typeof spec==='string'?FLOORS[spec]||{c:WALLS[spec]??fb}:typeof spec==='number'?{c:spec}:spec||{c:fb};
  return {c:Array.isArray(s.c)?s.c:hex(s.c??fb),m:s.m?MAT[s.m]:0,p:s.p||0,q:s.q||0,a:s.a||0}; };
const LIGHTC={warm:[1,.80,.58],soft:[1,.88,.72],neutral:[1,.94,.86],cool:[.86,.94,1],cold:[.80,.90,1]};

class Ctx{
  constructor(o,u,f,d){ const U=o.U[u],F=floorInfo(o,f); this.o=o; this.u=u; this.U=U; this.F=F; this.door=d; this.floor=f; this.fh=F.fh; this.H=round((F.fh-.32)*100)/100;
    this.venue=U.venue; this.kind=U.venue; this.name=U.name?titleCase(U.name):VEN[U.venue]?.name||''; this.sign=U.id; this.district=o.D; this.style=F.st; this.hour=GAME.hour; this.night=GAME.hour<6.5||GAME.hour>21.5;
    // the space: the shop unit on the ground floor, the whole floor (or tower tier) above
    let x0,x1,z0,z1; if(f===0&&(!U.full||U.lobby)){ x0=U.x0+(U.x0<=-o.hx+.01?.25:.1); x1=U.x1-(U.x1>=o.hx-.01?.25:.1); } else { x0=F.ox-F.hx+.25; x1=F.ox+F.hx-.25; } z0=F.oz-F.hz+.25; z1=F.oz+F.hz-.25;
    this.capped=false; if((U.shopUnit||U.lobby&&f===0)&&z1-z0>15.5){ z0=z1-14; this.capped=true; }
    if(o.wing){ if(o.wing.s>0) x1=min(x1,.8*o.hx-.15); else x0=max(x0,-.8*o.hx+.15); }
    Object.assign(this,{x0,x1,z0,z1,W:x1-x0,D:z1-z0,cx:(x0+x1)/2,cz:(z0+z1)/2});
    this.floors=U.full?o.fl:1; this.top=this.floors-1; this.doors=f===0?U.doors:[]; this.lifts=this.floors>4;
    const r=mulberry(ihash(o.seed*131+u,round(o.x*7),round(o.z*7)+f*977)); this.rng=r; this.rr=(a,b)=>a+(b-a)*r(); this.ri=(a,b)=>floor(a+(b-a+1)*r()); this.pick=a=>a[floor(r()*a.length)]; this.chance=p=>r()<p;
    this.seed=ihash(o.seed*131+u,round(o.x*7),round(o.z*7));                       // the same on every floor of the building
    // the stairs (or the lift lobby) take the back right corner on every floor
    this.core=this.floors>1?(this.lifts?{x0:max(x0,x1-2.6),z0,x1,z1:z0+1.7,lift:true}:{x0:max(x0,x1-2.2),z0,x1,z1:z0+3.7}):null; if(this.core){ const k=this.core; k.x=(k.x0+k.x1)/2; k.z=k.z1+.6; }
    this.rooms=[]; this.links=[]; this.items=[]; this.npcs=[]; this.uses=[]; this.lamps=[]; this.geo=[]; this.anims=[]; this.holes=[]; this.choles=[]; this.blank=[]; this.solid=[]; this.occ=[]; this.hung=[]; this.resv=[]; this.ver=0; this.light={kind:'panel',col:'neutral',k:1.5};
    const pf=partyFaces(o,F); this.ext={back:!this.capped&&!pf[2]&&z0<=F.oz-F.hz+.3,front:true,left:x0<=F.ox-F.hx+.3&&!pf[3],right:x1>=F.ox+F.hx-.3&&!pf[1]};
    if(o.ext) Object.assign(this.ext,o.ext);   // or says which of its sides have windows
    if(o.blind) for(const k in this.ext) this.ext[k]=false;   // a landmark whose walls have no painted windows (its recipe makes its own)
    const V=VEN[U.venue]; this.busy=V&&V.busy?V.busy(this.hour,this):1; this.isOpen=V&&V.hours?V.hours(this.hour,this):true;
  }
  // ---- rooms.  rect in local metres (clipped to the space); returns an id.  o: {floor, wall, ceil, light:{kind,col,k,n:[nx,nz],sp}, name}
  room(x0,z0,x1,z1,o={}){ this.ver++; const r={id:this.rooms.length,x0:max(min(x0,x1),this.x0),x1:min(max(x0,x1),this.x1),z0:max(min(z0,z1),this.z0),z1:min(max(z0,z1),this.z1),...o}; this.rooms.push(r); return r.id; }
  // a doorway between two rooms that share a wall: o {at: where along the wall (local x or z), w, h, door: true or a colour for a door leaf}
  link(a,b,o={}){ this.ver++; this.links.push({a:min(a,b),b:max(a,b),at:o.at,w:o.w??.95,h:o.h??2.12,door:o.door??false,open:false}); }
  // no wall at all between two rooms (open plan)
  // o: {pass: width of the walkway kept clear across the opening (default 1.1, 0 for none), at: where along it}
  open(a,b,o={}){ this.ver++; this.links.push({a:min(a,b),b:max(a,b),open:true,pass:o.pass??1.1,at:o.at}); }
  R(id){ return this.rooms[id]; }
  // is this spot clear of the stairs, lift lobby and the way in from the street?
  clear(x,z,r=.4){ const k=this.core; if(k&&x>k.x0-r&&x<k.x1+r&&z>k.z0-r&&z<k.z1+r+.9) return false; for(const d of this.doors) if(abs(x-d.lx)<d.w/2+r+.35&&z>this.z1-1.6-r) return false; return true; }
  // ---- things
  put(kind,x,z,yaw=0,o={}){ const F=FURN[kind]; if(!F){ console.warn('no furniture',kind); return null; } this.ver++; const it={kind,F,x,z,yaw,o,y:o.y||0}; it.seats=(typeof F.seats==='function'?F.seats(o):F.seats)||[]; it.lie=!!F.lie; this.items.push(it); if(it.y<.3){ this.occ.push(...this.obbs(it)); const fz=this.frontZone(it); if(fz) this.resv.push(fz); } return it; }
  // take a piece away again (with the floor it claimed and the uses on it), e.g. after trying a layout that did not work out
  drop(it){ const i=this.items.indexOf(it); if(i<0) return; this.ver++; this.items.splice(i,1); this.occ=this.occ.filter(b=>b.it!==it); this.resv=this.resv.filter(b=>b.it!==it); this.uses=this.uses.filter(u=>u.it!==it); this.hung=this.hung.filter(h=>h.it!==it); }
  // put it down only if it fits (see fits); returns the piece or null
  // o.keep: true to also refuse it if it makes its room less usable (see roomTrouble); fit() does that unless o.keep===false
  tryPut(kind,x,z,yaw=0,o={}){ if(!this.fits(kind,x,z,yaw,o)) return null; const r=o.keep===true?this.roomAt(x,z):null,n0=r?this.roomTrouble(r.id):0,it=this.put(kind,x,z,yaw,o);
    if(r&&this.roomTrouble(r.id)>n0){ this.drop(it); return null; } return it; }
  // ---- keeping things apart.  Every piece claims its footprint; fits() says whether a new piece would hit one already down,
  // block the street door, a doorway, the stairs or lift (and the floor in front of them), or cross a wall.
  foot(kind,o={}){ const F=FURN[kind]; if(!F||F.flat||o.nocc) return []; const cc=typeof F.col==='function'?F.col(o):Array.isArray(F.col)?F.col:null; if(cc&&cc.length) return cc.map(b=>[b[0],b[1],b[2],b[3]]);
    const w=o.w??F.w??.5,d=o.d??F.d??.5; if(F.col===false&&(d<=.09||(F.h??1)<=.05)) return []; return [[0,0,w/2,d/2]]; }
  obbs(it){ const c=cos(it.yaw),s=sin(it.yaw); return this.foot(it.kind,it.o).map(b=>({x:it.x+b[0]*c+b[1]*s,z:it.z-b[0]*s+b[1]*c,hx:b[2],hz:b[3],yaw:it.yaw,it})); }
  // Pieces with room in front of them (FURN front, or o.front: metres; 0 for none) keep that floor clear of later furniture
  // (people may still stand there): a sofa's legroom, the space before a wardrobe, a counter, a kitchen. A piece meant to go
  // in that space says whose it is with o.into (the coffee table before a sofa, stools at a counter).
  fits(kind,x,z,yaw=0,o={},gap=-.03){ if(!FURN[kind]) return false; const L=this.obbs({kind,x,z,yaw,o}); for(const A of L) if(!this.freeBox(A,gap,o.into||true)) return false;
    const fz=this.frontZone({kind,F:FURN[kind],x,z,yaw,o}); if(fz&&!this.freeBox(fz,-.02,null,true)) return false; return true; }
  // is there floor for a group of furniture (a table and its chairs, a pair of desks) in this box? o.into as for fits
  fitsBox(x,z,hx,hz,yaw=0,gap=-.03,into=true){ return this.freeBox({x,z,hx,hz,yaw},gap,into); }
  // can someone stand here (r: their half-width)? clear of furniture, doorways, the stairs and other people
  canStand(x,z,r=.3){ return this.freeBox({x,z,hx:r,hz:r,yaw:0},.04); }
  // a person could stand here (ignores the clear zones kept for placing furniture: doorways, the stairs, the street door)
  canWalk(x,z,r=.25){ return this.freeBox({x,z,hx:r,hz:r,yaw:0},.02,null,true); }
  // the floor kept clear in front of a piece, as a box (or null)
  frontZone(it){ const F=it.F||FURN[it.kind],f=it.o.front??F.front??0; if(!(f>0)) return null; const ft=this.foot(it.kind,it.o),c=cos(it.yaw),s=sin(it.yaw);
    const hx=ft.length?max(...ft.map(b=>abs(b[0])+b[2])):(it.o.w??F.w??1)/2,face=ft.length?max(...ft.map(b=>b[1]+b[3])):(it.o.d??F.d??.5)/2,q=face+f/2;
    return {x:it.x+q*s,z:it.z+q*c,hx,hz:f/2,yaw:it.yaw,it,face,why:'room in front of the '+it.kind}; }
  freeBox(A,gap=-.03,into=null,noKeep=false){ if(!this.inside(A)) return false; if(!noKeep) for(const K of this.keepouts()) if(boxHit(A,K,0)) return false; for(const B of this.occ) if(boxHit(A,B,gap)) return false;
    if(into) for(const B of this.resv) if(B.it!==into&&boxHit(A,B,-.02)) return false; return true; }
  // the room a point is in (inside its walls), or null
  roomAt(x,z){ const e=WALL_T/2; for(const r of this.rooms){ const x0=r.x0+(r.x0>this.x0+.01?e:0),x1=r.x1-(r.x1<this.x1-.01?e:0),z0=r.z0+(r.z0>this.z0+.01?e:0),z1=r.z1-(r.z1<this.z1-.01?e:0); if(x>=x0-.001&&x<=x1+.001&&z>=z0-.001&&z<=z1+.001) return r; } return null; }
  inside(A){ const r=this.roomAt(A.x,A.z); if(!r) return false; const ok=new Set([r.id]); for(const k of this.links) if(k.open&&(k.a===r.id||k.b===r.id)) ok.add(k.a===r.id?k.b:k.a); return obbCorners(A).every(([x,z])=>{ const q=this.roomAt(x,z); return q&&ok.has(q.id); }); }
  keepouts(){ const K=[],k=this.core; for(const d of this.doors) K.push({x:d.lx,z:this.z1-.85,hx:d.w/2+.3,hz:.85,yaw:0,why:'street door'});
    // (a margin round the stairs or lift, but none through a wall that already shuts them off)
    if(k){ const mz=(k.z0+k.z1)/2,wl=x=>this.roomAt(x-.08,mz)!==this.roomAt(x+.08,mz),mL=wl(k.x0)?0:.1,mR=wl(k.x1)?0:.1; K.push({x:(k.x0-mL+k.x1+mR)/2,z:(k.z0+k.z1+1.0)/2,hx:(k.x1+mR-k.x0+mL)/2,hz:(k.z1+1.0-k.z0)/2,yaw:0,why:k.lift?'lift':'stairs'}); } return K.concat(this.doorways(),this.passages()); }
  // where two linked rooms meet: {hor: the wall runs along x, L: its line, lo..hi: the stretch they share}, or null
  bound(k){ const a=this.rooms[k.a],b=this.rooms[k.b],e=.03; if(!a||!b) return null; let hor,L;
    if(abs(a.z0-b.z1)<e){ hor=true; L=a.z0; } else if(abs(a.z1-b.z0)<e){ hor=true; L=a.z1; } else if(abs(a.x0-b.x1)<e){ hor=false; L=a.x0; } else if(abs(a.x1-b.x0)<e){ hor=false; L=a.x1; } else return null;
    const lo=hor?max(a.x0,b.x0):max(a.z0,b.z0),hi=hor?min(a.x1,b.x1):min(a.z1,b.z1); return hi-lo<.3?null:{hor,L,lo,hi}; }
  // the walkway kept clear across each open boundary between two rooms (see open)
  passages(){ const out=[],e=.03; for(const k of this.links){ if(!k.open||!k.pass) continue; const a=this.rooms[k.a],b=this.rooms[k.b]; if(!a||!b) continue; let hor,L;
      if(abs(a.z0-b.z1)<e){ hor=true; L=a.z0; } else if(abs(a.z1-b.z0)<e){ hor=true; L=a.z1; } else if(abs(a.x0-b.x1)<e){ hor=false; L=a.x0; } else if(abs(a.x1-b.x0)<e){ hor=false; L=a.x1; } else continue;
      const lo=hor?max(a.x0,b.x0):max(a.z0,b.z0),hi=hor?min(a.x1,b.x1):min(a.z1,b.z1); if(hi-lo<.3) continue; const w=min(k.pass,hi-lo),at=k.at!==undefined?clamp(k.at,lo+w/2,hi-w/2):(lo+hi)/2;
      out.push(hor?{x:at,z:L,hx:w/2,hz:.55,yaw:0,why:'way between the rooms'}:{x:L,z:at,hx:.55,hz:w/2,yaw:0,why:'way between the rooms'}); } return out; }
  doorways(){ const out=[],e=.03; for(const k of this.links){ if(k.open) continue; const a=this.rooms[k.a],b=this.rooms[k.b]; if(!a||!b) continue; let hor,L;
      if(abs(a.z0-b.z1)<e){ hor=true; L=a.z0; } else if(abs(a.z1-b.z0)<e){ hor=true; L=a.z1; } else if(abs(a.x0-b.x1)<e){ hor=false; L=a.x0; } else if(abs(a.x1-b.x0)<e){ hor=false; L=a.x1; } else continue;
      const lo=hor?max(a.x0,b.x0):max(a.z0,b.z0),hi=hor?min(a.x1,b.x1):min(a.z1,b.z1); if(hi-lo<.3) continue; const at=k.at!==undefined?clamp(k.at,lo+k.w/2+.08,hi-k.w/2-.08):(lo+hi)/2;
      out.push(hor?{x:at,z:L,hx:k.w/2+.15,hz:.85,yaw:0,why:'doorway',k,hor,L,at}:{x:L,z:at,hx:.85,hz:k.w/2+.15,yaw:0,why:'doorway',k,hor,L,at}); } return out; }
  // where a piece pushed against a wall of a room would stand: [x,z,yaw]
  wallPos(kind,room,side,t=.5,o={}){ const F=FURN[kind],r=this.rooms[room],hz=(o.d??F.d??.5)/2+(o.gap??.02);
    const m=side==='back'?(r.z0>this.z0+.01?WALL_T/2:0):side==='front'?(r.z1<this.z1-.01?WALL_T/2:0):side==='left'?(r.x0>this.x0+.01?WALL_T/2:0):(r.x1<this.x1-.01?WALL_T/2:0);
    if(side==='back') return [lerp(r.x0,r.x1,t),r.z0+m+hz,0]; if(side==='front') return [lerp(r.x1,r.x0,t),r.z1-m-hz,PI]; if(side==='left') return [r.x0+m+hz,lerp(r.z1,r.z0,t),PI/2]; return [r.x1-m-hz,lerp(r.z0,r.z1,t),-PI/2]; }
  // against(), but only if it fits, and not in front of a door or a window it would cover
  fit(kind,room,side,t=.5,o={}){ const F=FURN[kind]; if(!F) return null; const [x,z,y]=this.wallPos(kind,room,side,t,o); if(!this.wallClear(room,side,x,z,o.w??F.w??1,o.h??F.h??1)) return null;
    if(o.keep===false||F.flat) return this.tryPut(kind,x,z,y+(o.turn||0),o); return this.tryPut(kind,x,z,y+(o.turn||0),{...o,keep:true}); }
  // the openings in a wall of a room: {holes:[{u0,u1,v0,v1,kind}], toU(x,z), L} with u in metres along the wall the way against()'s t runs
  holesOn(room,side){ return sideGeom(this,this.rooms[room],SIDEN.indexOf(side)); }
  // is the wall behind a piece w wide and h tall at x,z clear of doors, and of windows it would stand in front of?
  wallClear(room,side,x,z,w,h){ const g=this.holesOn(room,side),u=g.toU(x,z); return !g.holes.some(q=>q.u1>u-w/2-.04&&q.u0<u+w/2+.04&&q.v0<h-.25); }
  // hang a flat thing (picture, board, clock, mirror, sign, tvwall...) on a wall at height y where there is wall to hang it on; the piece or null
  hang(kind,room,side,t,y,o={}){ const F=FURN[kind]; if(!F) return null; const [x,z,yaw]=this.wallPos(kind,room,side,t,{...o,d:.02,gap:.01}),w=o.w??F.w??.6,h=o.h??F.h??.5,g=this.holesOn(room,side),u=g.toU(x,z);
    if(u-w/2<.08||u+w/2>g.L-.08||g.holes.some(q=>q.u1>u-w/2-.06&&q.u0<u+w/2+.06&&q.v0<y+h+.05&&q.v1>y-.05)) return null;
    // not over something already hung there, nor behind furniture that stands taller than its bottom edge
    if(this.hung.some(q=>q.room===room&&q.side===side&&q.u1>u-w/2-.05&&q.u0<u+w/2+.05&&q.v1>y-.05&&q.v0<y+h+.05)) return null;
    const P={x:x+sin(yaw)*.25,z:z+cos(yaw)*.25,hx:w/2,hz:.25,yaw}; for(const it of this.items){ if(it.y>.3||it.y+(it.o.h??(it.F.wallH?it.F.wallH(it.o):it.F.h)??1)<y+.02) continue; for(const A of this.obbs(it)) if(boxHit(A,P,0)) return null; }          // (wallH: what a piece carries up the wall, a kitchen's cupboards)
    const it=this.put(kind,x,z,yaw,{...o,y}); this.hung.push({room,side,u0:u-w/2,u1:u+w/2,v0:y,v1:y+h,it}); return it; }
  // as many as fit in a row along a wall (opts: from,to 0..1 of the wall, gap between pieces, max); o: the pieces' options (or i=>options)
  along(kind,room,side,opts={},o={}){ const F=FURN[kind]; if(!F) return []; const r=this.rooms[room],oi=i=>typeof o==='function'?o(i):o,w=oi(0).w??F.w??1,L=side==='back'||side==='front'?r.x1-r.x0:r.z1-r.z0,step=w+(opts.gap??.06),pad=opts.pad??.12;
    const a=L*(opts.from??0)+w/2+pad,b=L*(opts.to??1)-w/2-pad,out=[]; if(b<a-1e-3) return out; const n=min(opts.max??99,floor((b-a)/step+1e-6)+1),s0=a+(b-a-(n-1)*step)/2;
    for(let i=0;i<n;i++){ const it=this.fit(kind,room,side,(s0+i*step)/L,oi(i)); if(it) out.push(it); } return out; }
  // tables with chairs filling an area of a room, as many as fit (o: tableSet options, plus sx,sz spacing, margin, area:[x0,z0,x1,z1])
  tables(room,o={}){ const r=this.rooms[room],rd=!!o.round,sx=o.sx??(rd?1.9:(o.w||1.2)+1.1),sz=o.sz??(rd?1.9:(o.d||.8)+1.25),m=o.margin??.35,a=o.area||[r.x0+m,r.z0+m,r.x1-m,r.z1-m],out=[];
    const nx=max(1,floor((a[2]-a[0])/sx)),nz=max(1,floor((a[3]-a[1])/sz)),hb=rd?[(o.w||.84)/2+.62,(o.w||.84)/2+.62]:[(o.w||1.2)/2+(o.n>4?.62:.1),(o.d||.8)/2+.62];
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const x=a[0]+(a[2]-a[0])*(i+.5)/nx,z=a[1]+(a[3]-a[1])*(j+.5)/nz; if(!this.fitsBox(x,z,hb[0],hb[1],o.yaw||0)) continue; out.push(this.tableSet(x,z,o)); } return out; }
  // a piece pushed flat against a wall of a room. side: 'back'|'front'|'left'|'right', t: 0..1 along it (left to right as you face that wall)
  against(kind,room,side,t=.5,o={}){ if(!FURN[kind]) return null; const [x,z,y]=this.wallPos(kind,room,side,t,o); return this.put(kind,x,z,y+(o.turn||0),o); }
  // a table with chairs around it; returns {table, chairs}
  tableSet(x,z,o={}){ const round_=!!o.round,w=o.w||(round_?.84:1.2),d=o.d||(round_?.84:.8),t=this.put(round_?'roundtable':'table',x,z,o.yaw||0,round_?{r:w/2,col:o.col,cloth:o.cloth,candle:o.candle}:{w,d,col:o.col,cloth:o.cloth,set:o.set}),ch=[],k=o.chair||'chair',n=o.n??(round_?3:4),co={col:o.chairCol,seat:o.seat};
    const yaw=o.yaw||0,P=(lx,lz,a)=>{ const c=cos(yaw),s=sin(yaw); ch.push(this.put(k,x+lx*c+lz*s,z-lx*s+lz*c,yaw+a,co)); };
    if(round_){ for(let i=0;i<n;i++){ const a=(o.a0??PI/4)+i/n*TAU,r=w/2+.32; P(sin(a)*r,cos(a)*r,a+PI); } }
    else { const sides=n<=2?[[0,d/2+.3,PI],[0,-d/2-.3,0]]:n<=4?[[-w/4,d/2+.3,PI],[w/4,d/2+.3,PI],[-w/4,-d/2-.3,0],[w/4,-d/2-.3,0]]:[[-w/3,d/2+.3,PI],[0,d/2+.3,PI],[w/3,d/2+.3,PI],[-w/3,-d/2-.3,0],[0,-d/2-.3,0],[w/3,-d/2-.3,0],[-w/2-.3,0,-PI/2],[w/2+.3,0,PI/2]];
      sides.slice(0,n).forEach(([a,b,y])=>P(n<=2?0:a,b,y)); }
    return {table:t,chairs:ch}; }
  // a desk with a chair; the desk's front faces `yaw`, whoever works there sits facing the other way.  returns {desk, chair}
  deskSet(x,z,yaw=0,o={}){ const d=o.d||.7,desk=this.put(o.kind||'desk',x,z,yaw,{pc:1,...o}),c=cos(yaw),s=sin(yaw),q=d/2+.42,chair=o.chair===false?null:this.put(o.chair||'officechair',x+q*s,z+q*c,yaw+PI,{col:o.chairCol}); return {desk,chair}; }
  // world position of a point given in a piece's own frame
  at(it,px,pz){ const c=cos(it.yaw),s=sin(it.yaw); return [it.x+px*c+pz*s,it.z-px*s+pz*c]; }
  // ---- people. o: {x,z,yaw, role, pose:'stand'|'sit'|'work'|'lie'|'wander'|'lean', h, look (or dress:'nurse'|'doctor'|'warden'|'chef'|'suit'|'apron'|'kid'|'worker'), lines:[...], menu:()=>({..}), talk(p), verb, label, area:[x0,z0,x1,z1]}
  npc(o){ this.ver++; this.npcs.push(o); if(!o.pose||o.pose==='stand'||o.pose==='work'||o.pose==='lean') this.occ.push({x:o.x,z:o.z,hx:.24,hz:.24,yaw:0,it:{kind:'person'}}); return o; }
  sit(it,i=0,o={}){ const s=it&&it.seats[i]; if(!s) return null; (it.taken||(it.taken=new Set())).add(i); const [x,z]=this.at(it,s[0],s[1]); return this.npc({...o,x,z,yaw:it.yaw+s[2],pose:o.pose||(it.lie?'lie':'sit'),h:s[3]??.46}); }
  // fill some of the seats of the given pieces with people (how full depends on the hour; the venue's busy() decides).
  // Takes pieces, or what tableSet / deskSet / tables return; seats already taken are skipped
  fill(items,share=.5,o={}){ const L=[]; for(const q of [].concat(items)){ if(!q) continue; for(const it of q.chairs||(q.chair?[q.chair]:[q])) if(it&&it.seats) it.seats.forEach((s,i)=>{ if(!(it.taken&&it.taken.has(i))) L.push([it,i]); }); } const n=min(L.length,round(L.length*share*this.busy)),r=this.rng; for(let i=L.length-1;i>0;i--){ const j=floor(r()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
    const out=[]; for(const [it,i] of L.slice(0,n)) out.push(this.sit(it,i,{role:o.role||'Customer',lines:o.lines,dress:o.dress,look:o.look?o.look():undefined,...(o.extra||{})})); return out; }
  // ---- doing things.  o: {label, act(), menu:()=>({title,sub,items}), r, by: the role of the person it cannot be done without}
  use(x,z,o){ const u={x,z,r:1.25,...o}; this.ver++; this.uses.push(u); return u; }
  // the player can sit (or lie) here: a seat of a piece
  seatUse(it,i=0,label){ const s=it&&it.seats[i]; if(!s) return; const [x,z]=this.at(it,s[0],s[1]),yaw=it.yaw+s[2],h=s[3]??.46,lie=it.lie; return this.use(x,z,{label:label||(lie?'Lie down':'Sit down'),r:1.15,it,seat:{x,z,yaw,h,lie}}); }
  // a lamp that is not on the ceiling grid: x,z local, y height, k strength, col 'warm'|'soft'|'neutral'|'cool'|'cold' or [r,g,b]
  lamp(x,z,y,o={}){ this.lamps.push({x,z,y,k:o.k??1,col:o.col||'warm',r:o.r??3.2,room:o.room}); }
  // extra hand-built geometry in local coordinates (y up from this floor): fn(mb)
  build(fn){ this.geo.push(fn); }
  // something that moves every frame: fn(t, ctx) may call drawMesh / addLight with world coordinates (ctx.wp gives them)
  animate(fn){ this.anims.push(fn); }
  wp(x,z,y=0){ const [a,b]=LW(this.o,x,z); return [a,this.F.y+y,b]; }
  // ---- getting between floors: stairs up to four floors, a lift above that.  Lay the rooms out so that ctx.core sits in a hall.
  way(){ if(!this.core) return; return this.lifts?this.lift():this.stairs(); }
  stairs(){ const k=this.core,f=this.floor,up=f<this.top,dn=f>0,fh=this.fh,H=this.H,X1=k.x1,X0=k.x0,XM=(X0+X1)/2,Z0=k.z0,ZF=k.z1,ZL=Z0+1.1,n=max(6,round(fh/2/.18)),rise=fh/2/n,run=(ZF-ZL)/n;
    const step={c:hex(0x8a6a4c),m:MAT.GLOSS,a:.18},side={c:hex(0xe9e1d2)},rail=FM.dark,bal=FM.white,dark={c:hex(0x5a554e)};
    if(dn) this.holes.push({x0:X0,z0:Z0,x1:XM,z1:ZF}); if(up) this.choles.push({x0:X0,z0:Z0,x1:X1,z1:ZF});
    this.build(m=>{ const fl=(xa,xb,za,zb,y0,dir)=>{ for(let i=0;i<n;i++){ const zf=dir>0?zb-i*run:za+i*run,zr=dir>0?zf-run:zf+run,y=y0+(i+1)*rise; m.box((xa+xb)/2,y0-.04,(zf+zr)/2,(xb-xa)/2,y-y0+.04,run/2,step,0,31); } };
      if(up){ fl(XM+.02,X1,ZL,ZF,0,1); m.box((X0+X1)/2,fh/2-.2,(Z0+ZL)/2,(X1-X0)/2,.2,(ZL-Z0)/2,step,0,63); for(let i=0;i<n;i++){ const za=ZL+i*run,y=fh/2+(i+1)*rise; m.box((X0+XM)/2,y-.25,za+run/2,(XM-X0)/2-.01,.25,run/2,step,0,63); }
        // the handrail up the first flight, and the shaft above the ceiling
        for(let i=0;i<=n;i+=2){ const z=ZF-i*run-run/2,y=i*rise; m.box(XM+.04,y,z,.015,.92,.015,bal,0,15); } m.tube([XM+.04,.92,ZF-run/2],[XM+.04,fh/2+.92,ZL],.025,5,rail);
        const T=H+1.7; m.q([X0,H,ZF],[X0,H,Z0],[X0,T,Z0],[X0,T,ZF],side); m.q([X1,H,Z0],[X1,H,ZF],[X1,T,ZF],[X1,T,Z0],side); m.q([X0,H,Z0],[X1,H,Z0],[X1,T,Z0],[X0,T,Z0],side); m.q([X1,H,ZF],[X0,H,ZF],[X0,T,ZF],[X1,T,ZF],side); m.q([X0,T,Z0],[X1,T,Z0],[X1,T,ZF],[X0,T,ZF],{c:hex(0xf2efe8)}); }
      if(dn){ const B=-fh/2-.3; m.q([XM,B,Z0],[XM,B,ZF],[XM,0,ZF],[XM,0,Z0],side); m.q([X0,B,ZF],[X0,B,Z0],[X0,0,Z0],[X0,0,ZF],side); m.q([X0,B,Z0],[XM,B,Z0],[XM,0,Z0],[X0,0,Z0],side); m.q([XM,B,ZF],[X0,B,ZF],[X0,0,ZF],[XM,0,ZF],dark);
        for(let i=0;i<n;i++){ const zf=ZF-i*run,y=-(i+1)*rise; m.box((X0+XM)/2,y-.3,zf-run/2,(XM-X0)/2-.01,.3,run/2,step,0,31); } m.box((X0+XM)/2,-fh/2-.3,(Z0+ZL)/2,(XM-X0)/2,.3,(ZL-Z0)/2,step,0,16);
        // railings round the well
        for(const [ax,az,bx,bz] of [[X0+.04,Z0,X0+.04,ZF-.02],[XM-.04,Z0,XM-.04,up?ZL:ZF-.02]]){ const L=len2(bx-ax,bz-az),c=max(2,round(L/.14)); for(let i=0;i<=c;i++) m.box(lerp(ax,bx,i/c),0,lerp(az,bz,i/c),.012,.95,.012,bal,0,15); m.tube([ax,.98,az],[bx,.98,bz],.028,5,rail); } }
      m.box(XM,0,ZF+.004,(X1-X0)/2,.006,.006,FM.brass,0,1); });
    // you cannot walk into the stairwell; you take the stairs
    this.blank.push({x0:X0-.25,z0:Z0-.4,x1:X1+.4,z1:ZF+.25}); this.solid.push([ (X0+X1)/2,(Z0+ZF)/2,(X1-X0)/2,(ZF-Z0)/2,H ]);
    const lab=(t)=>t==='up'?`Go up to ${this.floorName(f+1)}`:`Go down to ${this.floorName(f-1)}`;
    if(up) this.use((XM+X1)/2,ZF+.55,{label:lab('up'),r:1.35,tag:'up',act:()=>INT.goFloor(f+1,'dn')});
    if(dn) this.use((X0+XM)/2,ZF+.55,{label:lab('dn'),r:1.35,tag:'dn',act:()=>INT.goFloor(f-1,'up')});
    this.put('stairsign',(X0+X1)/2,Z0+.02,0,{y:H-.5,nocol:true}); }
  lift(){ const k=this.core,f=this.floor,n=this.floors,x=k.x1-k.x0<2.15?k.x0+.8:k.x1-1.3,z=k.z0,H=this.H,ST=FM.steel,FR={c:hex(0x8d9294),m:MAT.GLOSS,a:.5};
    this.blank.push({x0:x-1.0,z0:z-.4,x1:x+1.0,z1:z+.5});
    this.build(m=>{ m.box(x,0,z+.05,.75,2.35,.05,FR,0,63); m.box(x-.27,0,z+.105,.26,2.15,.012,ST,0,1); m.box(x+.27,0,z+.105,.26,2.15,.012,ST,0,1); m.box(x,0,z+.11,.004,2.15,.004,FM.dgrey,0,1);
      m.box(x+.95,1.0,z+.02,.08,.18,.02,FR,0,63); m.box(x+.95,1.12,z+.045,.025,.025,.006,{c:[1,.8,.4],m:MAT.GLOW,p:30},0,1); m.box(x+.95,1.03,z+.045,.025,.025,.006,{c:[1,.8,.4],m:MAT.GLOW,p:12},0,1);
      m.box(x,2.2,z+.111,.18,.08,.003,{c:[1,.45,.2],m:MAT.GLOW,p:40},0,1); m.box(x-.75,2.35,z+.03,.76,.08,.08,FR,0,63); });
    this.solid.push([x,z+.05,.8,.06,H]);
    this.use(x,z+.95,{label:'Call the lift',r:1.4,tag:'lift',act:()=>UI.menu(()=>({title:'Lift',sub:`You are on ${this.floorName(f)}`,items:Array.from({length:n},(_,i)=>({t:this.floorName(i),d:i===f?'You are here':'',off:i===f,act(){ UI.close(); INT.goFloor(i,'lift'); }}))}))}); }
  // where the facade's window bays meet: x along the front and back, z along the sides (partitions here miss the windows)
  bayX(){ const F=this.F,nb=max(1,round(F.hx*2/BWT[F.st])),bw=F.hx*2/nb; return Array.from({length:nb+1},(_,i)=>F.ox-F.hx+i*bw); }
  bayZ(){ const F=this.F,nb=max(1,round(F.hz*2/BWT[F.st])),bw=F.hz*2/nb; return Array.from({length:nb+1},(_,i)=>F.oz+F.hz-i*bw); }
  snapX(x,tol=.9){ let b=x,bd=tol; for(const v of this.bayX()){ const e=abs(v-x); if(e<bd&&v>this.x0+1.5&&v<this.x1-1.5){ bd=e; b=v; } } return b; }
  snapZ(z,tol=.9){ let b=z,bd=tol; for(const v of this.bayZ()){ const e=abs(v-z); if(e<bd&&v>this.z0+1.5&&v<this.z1-1.5){ bd=e; b=v; } } return b; }
  floorName(i){ const V=VEN[this.venue],s=V&&V.floorName?V.floorName(i,this):''; return s||(i===0?'the ground floor':`floor ${i+1}`); }
  // the way out to the street (added for you on the ground floor at each door)
  exits(){ for(const d of this.doors) this.use(d.lx,this.z1-.5,{label:'Go outside',r:1.25,exit:true,act:()=>INT.exit(d)}); }
  // where you can walk to from the ways in (street doors, stairs, lifts): a walk grid and its reach (done for you after the recipe)
  reachAll(){ const g=this.walkGrid(),R=new Uint8Array(g.nx*g.nz),seeds=this.doors.map(d=>[d.lx,this.z1-.85]);
    // (with a street door only from the door: stairs you can't walk to are cut off, whatever could be reached from them)
    if(!this.doors.length) for(const u of this.uses) if(u.exit||u.tag==='dn'||u.tag==='up'||u.tag==='lift') seeds.push([u.x,u.z]); if(!seeds.length) seeds.push([this.cx,this.cz]);
    for(const s of seeds){ const r=g.reach(s[0],s[1]); if(r) for(let k=0;k<R.length;k++) if(r[k]) R[k]=1; } return {g,R}; }
  // what you should be able to get to but cannot, from a reach (see reachAll): [x,z] of each such use, person or seat
  lost(g,R){ const L=[]; for(const u of this.uses){ if(u.seat){ if(g.dist(R,u.x,u.z,1.9)==null) L.push([u.x,u.z]); continue; } const r=u.exit?.9:max(.5,(u.r||1.25)-.15); if(!g.near(R,u.x,u.z,r)) L.push([u.x,u.z]); }
    for(const n of this.npcs) if((n.lines||n.menu||n.talk)&&!g.near(R,n.x,n.z,1.45)) L.push([n.x,n.z]); return L; }
  // what can't be had from the prompt: a use, or someone to talk to, that from everywhere you can stand within its reach, whichever way you
  // face, loses to another (INT.spot: pickScore, and the earlier use wins a tie). Losing only to its own kind is fine (another seat, another
  // person, the same label), since pressing E again walks through those, or a person to a seat beside them (sit down and talk), and so is a
  // seat losing to anything: there are other seats, and it
  // comes up once you've used what's in front of it. [label, x, z, what wins]; uses nobody gets near are the reach checks' job
  shadowed(g,R){ const C=[],out=[],{nx,nz,S,X0,Z0}=g,F=[]; for(let k=0;k<16;k++) F.push([sin(k*TAU/16),cos(k*TAU/16)]);
    for(const u of this.uses) C.push({x:u.x,z:u.z,r:u.r,label:u.label,seat:!!u.seat,fx:u.seat?sin(u.seat.yaw):0,fz:u.seat?cos(u.seat.yaw):0});
    for(const n of this.npcs) if((n.lines||n.menu||n.talk)&&n.pose!=='wander') C.push({x:n.x,z:n.z,r:1.7,label:n.label||`Talk to the ${(n.role||'person').toLowerCase()}`,ped:true});
    const same=(u,v)=>u.label===v.label||u.ped&&v.ped||u.seat&&v.seat||u.ped&&v.seat&&len2(v.x-u.x,v.z-u.z)<SEAT_TALK-.05&&(u.x-v.x)*v.fx+(u.z-v.z)*v.fz>=-.05*len2(v.x-u.x,v.z-u.z);   // (sit there and talk: as the seated picker, beside you counts)
    const pick=(u,N)=>{ let any=false; const by=new Map(); const i0=max(0,floor((u.x-u.r-X0)/S)),i1=min(nx-1,floor((u.x+u.r-X0)/S)),j0=max(0,floor((u.z-u.r-Z0)/S)),j1=min(nz-1,floor((u.z+u.r-Z0)/S));
      for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ if(!R[j*nx+i]) continue; const px=X0+(i+.5)*S,pz=Z0+(j+.5)*S,dx=u.x-px,dz=u.z-pz,d=len2(dx,dz); if(d>u.r) continue; any=true;
        for(let q=-1;q<16;q++){ const [fx,fz]=q<0?(d?[dx/d,dz/d]:[0,1]):F[q],su=pickScore(d,dx,dz,fx,fz,u.seat); let win=true;
          for(const [v,first] of N){ const ex=v.x-px,ez=v.z-pz,e=len2(ex,ez); if(e>v.r) continue; const sv=pickScore(e,ex,ez,fx,fz,v.seat); if(first?sv<=su:sv<su){ win=false; by.set(v,(by.get(v)||0)+1); break; } }
          if(win) return [true,true,null]; } }
      let w=null,n=0; for(const [v,k] of by) if(k>n){ n=k; w=v; } return [false,any,w]; };   // (what wins most often)
    for(let a=0;a<C.length;a++){ const u=C[a],N=[]; if(u.seat) continue; for(let b=0;b<C.length;b++){ const v=C[b]; if(b!==a&&len2(v.x-u.x,v.z-u.z)<u.r+v.r) N.push([v,b<a]); } if(!N.length) continue;
      const [ok,any,by]=pick(u,N); if(ok||!any) continue; const N2=N.filter(([v])=>!same(u,v)); if(N2.length<N.length&&pick(u,N2)[0]) continue; out.push([u.label,u.x,u.z,by?by.label:'?']); }
    return out; }
  // spare furniture: the engine may take it away if it walls something off. {opt:true} marks a piece spare, {opt:false} never;
  // by default small loose pieces are spare (plants, lamps, coffee tables, armchairs, stools, crates...) unless someone sits on
  // them or you press E at them for something other than sitting
  spare(it){ if(it.o.opt===false||it.taken&&it.taken.size) return false; if(this.uses.some(u=>u.it===it&&!u.seat)) return false; return it.o.opt===true||OPT_KINDS.has(it.kind); }
  take(it){ this.drop(it); (this.cut||(this.cut=[])).push(it); }
  // after the recipe: take away spare pieces (nearest first) that wall off a use, a person to talk to or a seat; then let you
  // sit down from the nearest place you can stand (beside a double bed, behind the coffee table). Seats nobody can get near
  // are taken away and listed by the audit.
  settle(){ this.unseat=[]; let q=this.reachAll(),L=this.lost(q.g,q.R),n=0;
    // the walk with some pieces lifted out; they go back afterwards, each at its old place in the list
    const without=S=>{ const H=S.map(it=>[this.items.indexOf(it),it]).sort((a,b)=>b[0]-a[0]); for(const [i] of H) this.items.splice(i,1); n++;
      const q2=this.reachAll(),L2=this.lost(q2.g,q2.R); for(let j=H.length-1;j>=0;j--) this.items.splice(H[j][0],0,H[j][1]); return [q2,L2]; };
    const stuck=new Set(),key=p=>p[0].toFixed(2)+','+p[1].toFixed(2);
    for(let k=0;k<10&&n<24;k++){ const P=L.find(p=>!stuck.has(key(p))); if(!P) break; const [px,pz]=P,
        near=this.items.filter(it=>this.spare(it)&&len2(it.x-px,it.z-pz)<4).sort((a,b)=>len2(a.x-px,a.z-pz)-len2(b.x-px,b.z-pz)); let S=null,W=null;
      // one spare piece in the way: the nearest that frees something
      for(const it of near.slice(0,3)){ const r=without([it]); if(r[1].length<L.length){ S=[it]; W=r; break; } }
      // a pocket walled in by several (boxes round a window): lift the nearest out together until it opens, then put back those it didn't need
      if(!S) for(let m=2;m<=min(5,near.length)&&n<24;m++){ const r=without(near.slice(0,m)); if(r[1].length<L.length){ S=near.slice(0,m); W=r; break; } }
      if(S&&S.length>2) for(const it of [...S]){ const T=S.filter(x=>x!==it),r=without(T); if(r[1].length<=W[1].length){ S=T; W=r; } }
      if(S){ for(const it of S) this.take(it); q=W[0]; L=W[1]; } else stuck.add(key(P)); }
    // a good part of the floor still cut off (a tank across the only aisle, a sofa across a narrow room): lift out the piece, or the
    // two, standing between the floor you can walk and the floor you can't that gives the most back. Never one with somebody on it
    const noWay=()=>this.uses.some(u=>(u.tag||u.exit)&&!q.g.near(q.R,u.x,u.z,u.exit?.9:max(.5,(u.r||1.25)-.15)));
    for(let k=0;k<3&&(L.length>=3||L.length&&noWay())&&q.R;k++){ const g=q.g,edge=it=>{ let a=0,b=0; for(const A of this.obbs(it)){ const c=abs(cos(A.yaw)),s=abs(sin(A.yaw)),ex=c*A.hx+s*A.hz+.5,ez=s*A.hx+c*A.hz+.5;
          for(let z=A.z-ez;z<=A.z+ez+.01;z+=.2) for(let x=A.x-ex;x<=A.x+ex+.01;x+=.2){ const i=floor((x-g.X0)/g.S),j=floor((z-g.Z0)/g.S); if(i<0||j<0||i>=g.nx||j>=g.nz) continue; const m=j*g.nx+i; if(q.R[m]) a++; else if(g.ok[m]) b++; } } return a&&b; };
      const cost=it=>(this.spare(it)?0:2)+this.uses.filter(u=>u.it===it).length+(it.kind==='sofa'||it.kind==='bed'?3:0),
        C=this.items.filter(it=>!(it.y>.3)&&it.o.opt!==false&&!it.o.nocol&&!(it.taken&&it.taken.size)&&!this.npcs.some(p=>len2(p.x-it.x,p.z-it.z)<.3)&&!this.uses.some(u=>u.it===it&&u.tag)&&edge(it)).sort((a,b)=>cost(a)-cost(b)).slice(0,14);
      let S=null,W=null,bs=0; const tryS=T=>{ const r=without(T),v=(L.length-r[1].length)-.6*T.reduce((n,it)=>n+cost(it),0); if(L.length-r[1].length>=min(2,L.length)&&(!S||v>bs)){ S=T; W=r; bs=v; } };
      // (a table goes with its chairs)
      const grp=it=>/table/.test(it.kind)&&it.kind!=='coffeetable'?[it,...this.items.filter(q=>q!==it&&/^(dining|chair|stool)/.test(q.kind)&&len2(q.x-it.x,q.z-it.z)<(it.o.w||it.F.w||1)/2+.75)]:[it],free=T=>!T.some(q=>q.taken&&q.taken.size);
      for(const it of C){ const T=grp(it); if(free(T)) tryS(T); } if(!S) for(let i=0;i<C.length;i++) for(let j=i+1;j<C.length;j++) if(len2(C[i].x-C[j].x,C[i].z-C[j].z)<3) tryS([C[i],C[j]]);
      if(!S) break; for(const it of S) this.take(it); q=this.reachAll(); L=this.lost(q.g,q.R); }
    for(const u of [...this.uses]){ if(!u.seat) continue; const d=q.g.dist(q.R,u.x,u.z,1.9); if(d==null){ this.uses.splice(this.uses.indexOf(u),1); this.unseat.push(u); } else if(d>.7) u.r=max(u.r||1.15,d+.42); } this.walk=q; }
  // where to stand and which way to look on arriving near x,z (up the stairs, out of the lift): the spot close by with the
  // longest clear view into the floor and room behind for the camera, so nobody arrives with their nose to a wall
  view(x,z,yaw0=0,free){ const q=this.walk; if(!q) return [x,z,yaw0]; const g=q.g;
    // only the room you arrive in (the one the stairs or the lift open into) and the rooms open to it: never a spot, or a clear view, through a wall into the room next door
    let keep=null,CR=null; if(!free){ const r0=this.roomAt(x,z),from=r0?[r0]:[[0,-.3],[0,.3],[-.3,0],[.3,0]].map(([a,b])=>this.roomAt(x+a,z+b)).filter(Boolean);
      if(from.length){ keep=new Set(from.map(m=>m.id)); for(let more=true;more;){ more=false; for(const k of this.links) if(k.open&&keep.has(k.a)!==keep.has(k.b)){ keep.add(k.a); keep.add(k.b); more=true; } } CR=this.cellRooms(g.X0,g.Z0,g.nx,g.nz,g.S,.11); } }
    const ok=(px,pz)=>{ const i=floor((px-g.X0)/g.S),j=floor((pz-g.Z0)/g.S); if(!(i>=0&&j>=0&&i<g.nx&&j<g.nz&&g.ok[j*g.nx+i]&&q.R[j*g.nx+i])) return false; if(CR){ const ri=CR[j*g.nx+i]; if(ri>=0&&!keep.has(this.rooms[ri].id)) return false; } return true; };
    const ray=(px,pz,a,mx)=>{ const dx=sin(a)*.2,dz=cos(a)*.2; let d=0; while(d<mx&&ok(px+dx*(d/.2+1),pz+dz*(d/.2+1))) d+=.2; return d; };
    // the room the camera gets behind you: the camera's own ray (head height, its pitch on arrival), which also meets the walls over doorways
    const hy=this.F.y+min(1.52,this.H-.3),cam=(px,pz,a)=>{ let [wx,wz]=LW(this.o,px,pz); const W=this.o.yaw+a,sy=sin(W),cy=cos(W),cp=cos(.08),q=min(.3,rayStatic(wx,hy,wz,-cy,0,sy,.55)-.25); wx-=cy*q; wz+=sy*q;   // (over the shoulder, as updateCam does)
      return clamp(rayStatic(wx,hy,wz,-sy*cp,sin(.08),-cy*cp,2.75+.3)-.28,0,2.4); };
    const f=[sin(yaw0),cos(yaw0)],P=[[0,0],[.6,0],[1.2,0],[1.8,0],[2.4,0],[.6,-.6],[.6,.6],[0,-.6],[0,.6],[1.8,-.9],[1.8,.9],[2.4,-1.2],[2.4,1.2]].map(([a,b])=>[x+f[0]*a+f[1]*b,z+f[1]*a-f[0]*b,len2(a,b)]);
    // stand on the middle of a clear cell whose four neighbours are clear too, so the body never touches a wall and gets pushed
    const at=(px,pz)=>{ const S=g.S,i=floor((px-g.X0)/S),j=floor((pz-g.Z0)/S),cx=g.X0+(i+.5)*S,cz=g.Z0+(j+.5)*S; return ok(cx,cz)&&ok(cx+S,cz)&&ok(cx-S,cz)&&ok(cx,cz+S)&&ok(cx,cz-S)?[cx,cz]:null; };
    let best=null; for(const [qx,qz,m] of P){ const A=at(qx,qz); if(!A) continue; const [px,pz]=A; for(let k=0;k<16;k++){ const a=yaw0+k*PI/8,front=(ray(px,pz,a,7)+ray(px,pz,a-.17,7)+ray(px,pz,a+.17,7)+ray(px,pz,a-.35,7)+ray(px,pz,a+.35,7))/5,back=cam(px,pz,a),turn=min(k,16-k)/8;
        const sc=front+.7*min(back,2.4)-2*max(0,1.2-back)-.35*turn-.3*m; if(!best||sc>best[3]) best=[px,pz,a,sc]; } }
    return best?best.slice(0,3):keep&&!free?this.view(x,z,yaw0,true):[x,z,yaw0]; }
  // ---- a check of the finished layout: things in the way, people in the furniture, places you cannot reach. Returns a list of complaints.
  audit(start){ const W=[],L=[],f=v=>v.toFixed(1),K=this.keepouts(); for(const it of this.items){ if(it.y>.3) continue; for(const A of this.obbs(it)) L.push(A); }
    for(let i=0;i<L.length;i++){ const A=L[i],it=A.it; if(!this.inside(A)) W.push(`${it.kind} at ${f(it.x)},${f(it.z)} crosses a wall or sticks out of its room`);
      for(const k of K) if(boxHit(A,k,-.05)) W.push(`${it.kind} at ${f(it.x)},${f(it.z)} is in the way of the ${k.why}`);
      for(let j=i+1;j<L.length;j++){ const B=L[j]; if(B.it!==it&&boxHit(A,B,-.07)) W.push(`${it.kind} at ${f(it.x)},${f(it.z)} overlaps ${B.it.kind} at ${f(B.it.x)},${f(B.it.z)}`); } }
    for(const n of this.npcs){ if(n.pose==='sit'||n.pose==='lie') continue; const who=n.role||'someone'; if(!this.roomAt(n.x,n.z)) W.push(`${who} at ${f(n.x)},${f(n.z)} stands outside the rooms`); for(const A of L) if(ptInObb(n.x,n.z,A,-.1)) W.push(`${who} at ${f(n.x)},${f(n.z)} stands inside ${A.it.kind}`); if(n.pose!=='wander') for(const k of K) if(ptInObb(n.x,n.z,k,0)) W.push(`${who} at ${f(n.x)},${f(n.z)} stands in the ${k.why}`); }
    // walk the floor from the way in and see what can be reached
    const g=this.walkGrid(),s=start||(this.doors[0]?[this.doors[0].lx,this.z1-.85]:this.uses.find(u=>u.tag==='dn'||u.tag==='lift')?[this.uses.find(u=>u.tag==='dn'||u.tag==='lift').x,this.uses.find(u=>u.tag==='dn'||u.tag==='lift').z]:[this.cx,this.cz]),R=g.reach(s[0],s[1]);
    if(!R) W.push(`the way in at ${f(s[0])},${f(s[1])} is blocked`); else {
      for(const u of this.uses){ const r=u.seat?max(.75,(u.r||1.15)-.3):u.exit?.9:max(.5,(u.r||1.25)-.15); if(!g.near(R,u.x,u.z,r)) W.push(`"${u.label}" at ${f(u.x)},${f(u.z)} cannot be reached`); }
      for(const u of this.unseat||[]) W.push(`"${u.label}" at ${f(u.x)},${f(u.z)} cannot be reached (nobody can get within 1.9 m)`);
      for(const n of this.npcs) if((n.lines||n.menu||n.talk)&&!g.near(R,n.x,n.z,1.45)) W.push(`${n.role||'someone'} at ${f(n.x)},${f(n.z)} cannot be reached to talk to`);
      for(const u of this.uses) if(!(u.r>0)) W.push(`"${u.label}" at ${f(u.x)},${f(u.z)} has no reach (r)`);
      for(const [l,x,z,by] of this.shadowed(g,R)) W.push(`"${l}" at ${f(x)},${f(z)} can never be picked (it loses to "${by}")`);
      const fr=g.share(R); if(fr<.25&&this.rooms.length) W.push(`only ${round(fr*100)}% of the floor can be walked on`); }
    return W; }
  // a 0.2 m grid of where you can stand (inside the walls, clear of colliders, through doorways). o.area [x0,z0,x1,z1] limits it
  // to part of the floor; o.room to one room, the doorways out of it and a strip of any room it opens into
  // the room under every cell of a walk grid (roomAt for each cell), kept while the rooms stay exactly as they are: a big open
  // floor asks for its grid again after every piece it fits, and finding the rooms was most of that work
  cellRooms(X0,Z0,nx,nz,S,e){ const R=this.rooms,C=this._cr||(this._cr={rk:[],m:new Map()}),q=C.rk; let same=q.length===R.length*5;
    if(same) for(let i=0;i<R.length;i++){ const r=R[i]; if(q[i*5]!==r||q[i*5+1]!==r.x0||q[i*5+2]!==r.z0||q[i*5+3]!==r.x1||q[i*5+4]!==r.z1){ same=false; break; } }
    if(!same){ C.rk=[]; for(const r of R) C.rk.push(r,r.x0,r.z0,r.x1,r.z1); C.m.clear(); }
    const key=X0+','+Z0+','+nx+','+nz+','+(e??''); let g=C.m.get(key); if(g) return g; const ix=new Map(R.map((r,i)=>[r,i])); g=new Int16Array(nx*nz);
    // (with e: the room a cell is in, with each room kept e from its inside walls, so a wall is never thinner than a cell)
    const at=e==null?(x,z)=>this.roomAt(x,z):(x,z)=>{ for(const r of R){ const x0=r.x0+(r.x0>this.x0+.01?e:0),x1=r.x1-(r.x1<this.x1-.01?e:0),z0=r.z0+(r.z0>this.z0+.01?e:0),z1=r.z1-(r.z1<this.z1-.01?e:0); if(x>=x0-.001&&x<=x1+.001&&z>=z0-.001&&z<=z1+.001) return r; } return null; };
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const r=at(X0+(i+.5)*S,Z0+(j+.5)*S); g[j*nx+i]=r?ix.get(r):-1; }
    C.m.set(key,g); return g; }
  walkGrid(o={}){ const S=.2,pr=.22,A=o.area||[this.x0,this.z0,this.x1,this.z1],X0=A[0],Z0=A[1],nx=max(1,ceil((A[2]-A[0])/S)),nz=max(1,ceil((A[3]-A[1])/S)),ok=new Uint8Array(nx*nz),cols=[],rm=o.room;
    for(const it of this.items){ const F=it.F; if(it.o.nocol) continue; if(o.area&&(it.x<A[0]-3||it.x>A[2]+3||it.z<A[1]-3||it.z>A[3]+3)) continue; const cc=typeof F.col==='function'?F.col(it.o):F.col===false?[]:F.col||[[0,0,(it.o.w??F.w??1)/2,(it.o.d??F.d??.5)/2,it.o.h??F.h??1]]; for(const b of cc){ if(it.y+(b[5]||0)>1.6||it.y+b[4]<.25) continue; const [x,z]=this.at(it,b[0],b[1]); cols.push({x,z,hx:b[2]+pr,hz:b[3]+pr,yaw:it.yaw}); } }
    for(const q of this.solid) cols.push({x:q[0],z:q[1],hx:q[2]+pr,hz:q[3]+pr,yaw:0});
    const dw=this.doorways().filter(d=>rm==null||d.k.a===rm||d.k.b===rm),opens=this.links.filter(k=>k.open&&(rm==null||k.a===rm||k.b===rm)),R0=rm!=null?this.rooms[rm]:null;
    // mark the cells each piece covers (testing only the cells under its bounding box), so big floors with hundreds of pieces stay quick
    const blk=new Uint8Array(nx*nz); for(const b of cols){ const c=abs(cos(b.yaw)),s=abs(sin(b.yaw)),ex=c*b.hx+s*b.hz,ez=s*b.hx+c*b.hz,i0=max(0,floor((b.x-ex-X0)/S-.5)),i1=min(nx-1,ceil((b.x+ex-X0)/S-.5)),j0=max(0,floor((b.z-ez-Z0)/S-.5)),j1=min(nz-1,ceil((b.z+ez-Z0)/S-.5));
      for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const k=j*nx+i; if(!blk[k]&&ptInObb(X0+(i+.5)*S,Z0+(j+.5)*S,b,0)) blk[k]=1; } }
    // the whole floor (reach, the audit, where you arrive) keeps every inside wall a cell thick; one room's grid (roomTrouble, while laying out) keeps the old reckoning
    const CR=this.cellRooms(X0,Z0,nx,nz,S,rm==null?.11:undefined); for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const x=X0+(i+.5)*S,z=Z0+(j+.5)*S,ri=CR[j*nx+i]; let r=ri<0?null:this.rooms[ri];
      // in one-room mode another room counts only as the strip just past an opening into ours
      if(r&&R0&&r!==R0){ const near=x>R0.x0-.3&&x<R0.x1+.3&&z>R0.z0-.3&&z<R0.z1+.3; r=near&&opens.some(k=>k.a===r.id||k.b===r.id)?r:null; if(!r) continue; }
      if(!r){ for(const d of dw) if(d.hor?abs(z-d.L)<.2&&abs(x-d.at)<d.k.w/2-.12:abs(x-d.L)<.2&&abs(z-d.at)<d.k.w/2-.12){ r=1; break; }
        if(!r) for(const k of opens){ const a=this.rooms[k.a],b=this.rooms[k.b]; if(x>max(a.x0,b.x0)-.01&&x<min(a.x1,b.x1)+.01&&z>max(a.z0,b.z0)-.15&&z<min(a.z1,b.z1)+.15||z>max(a.z0,b.z0)-.01&&z<min(a.z1,b.z1)+.01&&x>max(a.x0,b.x0)-.15&&x<min(a.x1,b.x1)+.15){ r=1; break; } } }
      if(!r) continue; if(x<this.x0+pr||x>this.x1-pr||z<this.z0+pr||z>this.z1-pr) continue; if(!blk[j*nx+i]) ok[j*nx+i]=1; }
    const cell=(x,z)=>{ const i=floor((x-X0)/S),j=floor((z-Z0)/S); return i<0||j<0||i>=nx||j>=nz?-1:j*nx+i; },box=(x,z,r)=>[max(0,floor((x-r-X0)/S)),min(nx-1,floor((x+r-X0)/S)),max(0,floor((z-r-Z0)/S)),min(nz-1,floor((z+r-Z0)/S))];
    return {ok,nx,nz,S,X0,Z0,
      reach:(x,z)=>{ let c0=cell(x,z); if(c0<0||!ok[c0]){ let best=-1,bd=1e9; const [i0,i1,j0,j1]=box(x,z,.7); for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const k=j*nx+i; if(!ok[k]) continue; const d=(X0+(i+.5)*S-x)**2+(Z0+(j+.5)*S-z)**2; if(d<bd){ bd=d; best=k; } } if(bd>.36) return null; c0=best; }
        const R=new Uint8Array(nx*nz),q=[c0]; R[c0]=1; while(q.length){ const k=q.pop(),i=k%nx,j=(k-i)/nx; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const u=i+a,v=j+b; if(u<0||v<0||u>=nx||v>=nz) continue; const n=v*nx+u; if(ok[n]&&!R[n]){ R[n]=1; q.push(n); } } } return R; },
      dist:(R,x,z,r)=>{ let b=null; const [i0,i1,j0,j1]=box(x,z,r); for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ if(!R[j*nx+i]) continue; const d=len2(X0+(i+.5)*S-x,Z0+(j+.5)*S-z); if(d<=r&&(b==null||d<b)) b=d; } return b; },
      near:(R,x,z,r)=>{ const [i0,i1,j0,j1]=box(x,z,r); for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ if(R[j*nx+i]&&(X0+(i+.5)*S-x)**2+(Z0+(j+.5)*S-z)**2<=r*r) return true; } return false; },
      inBox:(R,B,m=0)=>{ const e=max(B.hx,B.hz)+m,[i0,i1,j0,j1]=box(B.x,B.z,e); for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ if(R[j*nx+i]&&ptInObb(X0+(i+.5)*S,Z0+(j+.5)*S,B,m)) return true; } return false; },
      share:R=>{ let a=0,b=0; for(let k=0;k<nx*nz;k++){ if(ok[k]) a++; if(R[k]) b++; } return a?b/a:0; } }; }
  // how much is wrong with a room (0: nothing)? From its doorways and openings: every way in should join up, the floor in front
  // of each piece that needs it should be reachable, and so should each use and each person to talk to in it.
  // Rooms with no way in yet count as fine. roomOK(room) is roomTrouble(room)===0.
  roomTrouble(room,why){ const r=this.rooms[room]; if(!r) return 0; if(!why&&this._rt&&this._rt.room===room&&this._rt.ver===this.ver) return this._rt.n; const W=why||[],f=v=>v.toFixed(1);
    const sn=(v,o)=>o+floor((v-o)/.2+1e-6)*.2,g=this.walkGrid({room,area:[max(this.x0,sn(r.x0-.6,this.x0)),max(this.z0,sn(r.z0-.6,this.z0)),min(this.x1,r.x1+.6),min(this.z1,r.z1+.6)]}),seeds=[];
    for(const d of this.doorways()) if(d.k.a===room||d.k.b===room) seeds.push(d.hor?[d.at,d.L]:[d.L,d.at]);
    // an opening is a way in if you can stand anywhere along it: try its middle first, then out towards its ends
    for(const k of this.links) if(k.open&&(k.a===room||k.b===room)){ const b=this.bound(k); if(!b) continue; const mid=(b.lo+b.hi)/2,P=a=>b.hor?[a,b.L]:[b.L,a],n=max(1,floor((b.hi-b.lo-.4)/.4)),A=[];
      for(let i=0;i<=n;i++) A.push(b.hi-b.lo>.4?b.lo+.2+(b.hi-b.lo-.4)*i/n:mid); A.sort((p,q)=>abs(p-mid)-abs(q-mid)); let s=null; for(const a of A){ const q=P(a); if(g.reach(q[0],q[1])){ s=q; break; } } seeds.push(s||P(mid)); }
    if(this.floor===0) for(const d of this.doors) if(d.lx>r.x0&&d.lx<r.x1&&r.z1>this.z1-.05) seeds.push([d.lx,this.z1-.5]);
    for(const u of this.uses) if((u.tag==='dn'||u.tag==='up'||u.tag==='lift')&&u.x>r.x0-.3&&u.x<r.x1+.3&&u.z>r.z0-.3&&u.z<r.z1+.3) seeds.push([u.x,u.z]);
    let n=0; if(seeds.length){ let R=null; for(const s of seeds){ const q=g.reach(s[0],s[1]); if(!q){ n++; W.push(`the way in at ${f(s[0])},${f(s[1])} is blocked`); continue; } if(!R) R=q; else if(!g.near(R,s[0],s[1],.45)){ n++; W.push(`the way in at ${f(s[0])},${f(s[1])} is cut off from the others`); } }
      if(R){ const inR=(x,z)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1;
        // (you have to be able to stand right in front of it: somewhere in the strip as wide as the piece and its front room + 0.3 m deep)
        for(const it of this.items){ if(it.y>.3||!inR(it.x,it.z)) continue; const fz=this.frontZone(it); if(!fz) continue; const q=fz.hz*2+.3,c=cos(it.yaw),sn=sin(it.yaw),k=fz.face+q/2;
          if(!g.inBox(R,{x:it.x+k*sn,z:it.z+k*c,hx:fz.hx,hz:q/2,yaw:it.yaw},0)){ n++; W.push(`nobody can get in front of the ${it.kind} at ${f(it.x)},${f(it.z)}`); } }
        for(const u of this.uses){ if(!inR(u.x,u.z)) continue; if(u.seat?g.dist(R,u.x,u.z,1.9)==null:!g.near(R,u.x,u.z,max(.5,(u.r||1.25)-.15))){ n++; W.push(`"${u.label}" at ${f(u.x)},${f(u.z)} cannot be reached`); } }
        for(const q of this.npcs) if((q.lines||q.menu||q.talk)&&inR(q.x,q.z)&&!g.near(R,q.x,q.z,1.45)){ n++; W.push(`${q.role||'someone'} at ${f(q.x)},${f(q.z)} cannot be reached`); } } }
    if(!why) this._rt={room,ver:this.ver,n}; return n; }
  roomOK(room){ return this.roomTrouble(room)===0; }
}
// loose pieces the engine may take away when they wall something off (see Ctx.spare)
const OPT_KINDS=new Set(['plant','bigplant','flowers','lamp','coffeetable','armchair','chair','cafechair','officechair','stool','barstool','bench','crate','barrel','pallet','tyres','luggage','coatrack','aboard','trolley','ivstand','globe','watercooler']);
// 2D boxes {x,z,hx,hz,yaw} in the building's frame (hx along its own x, hz along its own z)
function obbCorners(A){ const c=cos(A.yaw),s=sin(A.yaw); return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[A.x+a*A.hx*c+b*A.hz*s,A.z-a*A.hx*s+b*A.hz*c]); }
// do two yawed boxes overlap (by more than -gap)? Tested along the four face normals [cA,-sA], [sA,cA], [cB,-sB], [sB,cB]; it runs
// thousands of times per floor, so each sine and cosine is worked out once and no arrays are built
function boxHit(A,B,gap=0){ const cA=cos(A.yaw),sA=sin(A.yaw),cB=cos(B.yaw),sB=sin(B.yaw),dx=B.x-A.x,dz=B.z-A.z;
  for(let k=0;k<4;k++){ const nx=k===0?cA:k===1?sA:k===2?cB:sB,nz=k===0?-sA:k===1?cA:k===2?-sB:cB;
    const ra=A.hx*abs(nx*cA-nz*sA)+A.hz*abs(nx*sA+nz*cA),rb=B.hx*abs(nx*cB-nz*sB)+B.hz*abs(nx*sB+nz*cB); if(abs(dx*nx+dz*nz)>=ra+rb+gap) return false; } return true; }
function ptInObb(x,z,A,m=0){ const dx=x-A.x,dz=z-A.z,c=cos(A.yaw),s=sin(A.yaw); return abs(dx*c-dz*s)<A.hx+m&&abs(dx*s+dz*c)<A.hz+m; }
const titleCase=s=>s.toLowerCase().replace(/(^|[\s(&.-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\bSt\. /,'St. ').replace(/\bFm\b/g,'FM');

// ---------------------------------------------------------------- turning a recipe into a room
// where a wall is taken away (an open link) the wall left standing at either end of the gap has a cut end, WALL_T thick, which nothing else
// draws. For each open link: the line it lies on and the stretch that is really open, with the cut end at each end that has one
// (not at an outside wall, which runs on, nor where all four rooms round the spot are open to each other)
function openEnds(c,k){ const A=c.rooms[k.a],B=c.rooms[k.b],T=WALL_T,e=.02; if(!A||!B) return null; let hor,l; if(abs(A.z1-B.z0)<e||abs(A.z0-B.z1)<e){ hor=true; l=abs(A.z1-B.z0)<e?A.z1:A.z0; if(min(A.x1,B.x1)-max(A.x0,B.x0)<.3) hor=undefined; }
  if(hor===undefined){ if(abs(A.x1-B.x0)<e) l=A.x1; else if(abs(A.x0-B.x1)<e) l=A.x0; else return null; if(min(A.z1,B.z1)-max(A.z0,B.z0)<.3) return null; hor=false; }
  const lo=hor?max(A.x0,B.x0):max(A.z0,B.z0),hi=hor?min(A.x1,B.x1):min(A.z1,B.z1),at=(u,v)=>{ const x=hor?u:v,z=hor?v:u; return c.rooms.find(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1); },
    joined=(p,q)=>p&&q&&(p===q||c.links.some(n=>n.open&&(n.a===p.id&&n.b===q.id||n.a===q.id&&n.b===p.id))),d=.05,
    cut=u=>{ if(abs(u-(hor?c.x0:c.z0))<e||abs(u-(hor?c.x1:c.z1))<e) return false; const Q=[at(u-d,l-d),at(u+d,l-d),at(u+d,l+d),at(u-d,l+d)]; return !Q.every((q,i)=>joined(q,Q[(i+1)%4])); },c0=cut(lo),c1=cut(hi);
  return {hor,l,lo:c0?lo+T/2:lo,hi:c1?hi-T/2:hi,c0,c1}; }
function wallFace(m,ax,az,bx,bz,H,holes,mat,uo=0){
  const dx=bx-ax,dz=bz-az,L=len2(dx,dz); if(L<.01) return; const ux=dx/L,uz=dz/L,P=(u,v)=>[ax+ux*u,v,az+uz*u],xs=[0,L];
  for(const h of holes){ xs.push(clamp(h.u0,0,L),clamp(h.u1,0,L)); } xs.sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i++){ const a=xs[i],b=xs[i+1]; if(b-a<1e-4) continue; const mid=(a+b)/2,cut=holes.filter(h=>h.u0<mid&&h.u1>mid).map(h=>[max(0,h.v0),min(H,h.v1)]).sort((p,q)=>p[0]-q[0]); let v=0;
    for(const [c0,c1] of cut){ if(c0>v+1e-4) m.q(P(a,v),P(b,v),P(b,c0),P(a,c0),mat,a+uo,v,b+uo,c0); v=max(v,c1); } if(H>v+1e-4) m.q(P(a,v),P(b,v),P(b,H),P(a,H),mat,a+uo,v,b+uo,H); }
}
// the inside faces of an opening cut through a wall `t` thick (the wall face runs A->B with the room on its left)
function reveal(m,ax,az,bx,bz,h,t,mat){ const L=len2(bx-ax,bz-az)||1,ux=(bx-ax)/L,uz=(bz-az)/L,nx=-uz,nz=ux,Q=(u,v,w)=>[ax+ux*u-nx*w,v,az+uz*u-nz*w];
  m.q(Q(h.u0,h.v0,0),Q(h.u0,h.v0,t),Q(h.u0,h.v1,t),Q(h.u0,h.v1,0),mat); m.q(Q(h.u1,h.v0,t),Q(h.u1,h.v0,0),Q(h.u1,h.v1,0),Q(h.u1,h.v1,t),mat);
  if(h.v0>.01) m.q(Q(h.u0,h.v0,0),Q(h.u1,h.v0,0),Q(h.u1,h.v0,t),Q(h.u0,h.v0,t),mat); m.q(Q(h.u0,h.v1,t),Q(h.u1,h.v1,t),Q(h.u1,h.v1,0),Q(h.u0,h.v1,0),mat); }
// a box lying along a wall: u from A, sticking `d` out of the face (into the room when d>0), v0..v1 high
function wallBox(m,ax,az,bx,bz,u0,u1,v0,v1,d0,d1,mat,f=63){ const L=len2(bx-ax,bz-az)||1,ux=(bx-ax)/L,uz=(bz-az)/L,nx=-uz,nz=ux,u=(u0+u1)/2,d=(d0+d1)/2; m.box(ax+ux*u+nx*d,v0,az+uz*u+nz*d,(u1-u0)/2,v1-v0,abs(d1-d0)/2,mat,atan2(-uz,ux),f); }

function sideOf(r,s){ return s===0?[r.x0,r.z0,r.x1,r.z0]:s===1?[r.x1,r.z0,r.x1,r.z1]:s===2?[r.x1,r.z1,r.x0,r.z1]:[r.x0,r.z1,r.x0,r.z0]; }   // back, right, front, left (each runs with the room on its left)
const SIDEN=['back','right','front','left'];
const onBound=(c,r,s,e=.02)=>s===0?r.z0<=c.z0+e:s===1?r.x1>=c.x1-e:s===2?r.z1>=c.z1-e:r.x0<=c.x0+e;
const sideLine=(r,s)=>s===0?r.z0:s===1?r.x1:s===2?r.z1:r.x0;
// the facade's windows (and painted doors, shutters, shop doors) on an outside wall, in the wall's own u (metres from A)
function facWin(c,s,A,B){ const F=c.F,H=c.H,out=[],st=F.st,fh=F.fh,w=WR_[st],faceI=[2,1,0,3][s],L=faceI&1?F.hz*2:F.hx*2,nb=max(1,round(L/BWT[st])),bw=L/nb,g0=F.row===0,shop=(F.shop>>faceI&1)===1;
  const fu2loc=fu=>faceI===0?[F.ox-F.hx+fu,F.oz+F.hz]:faceI===1?[F.ox+F.hx,F.oz+F.hz-fu]:faceI===2?[F.ox+F.hx-fu,F.oz-F.hz]:[F.ox-F.hx,F.oz-F.hz+fu];
  const Lside=len2(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/Lside,uz=(B[1]-A[1])/Lside,toU=p=>(p[0]-A[0])*ux+(p[1]-A[1])*uz;
  for(let b=0;b<nb;b++){ let r=w,kind='win';
    if(g0&&shop){ if(b%3===1){ r=[.2,.8,.02,.74]; kind='sdoor'; } else r=[.045,.955,.13,.74]; }
    else if(g0&&st===4){ if(b%2===0){ r=[.08,.92,0,.86]; kind='roller'; } else continue; }
    else if(g0&&(st===0||st===3)&&(b+F.seed)%3===0){ r=[.3,.7,0,.72]; kind='pdoor'; }
    const pa=toU(fu2loc((b+r[0])*bw)),pb=toU(fu2loc((b+r[1])*bw)); let u0=min(pa,pb),u1=max(pa,pb); const v0=r[2]*fh,v1=min(r[3]*fh,H-.06); if(v1-v0<.3) continue;
    const w0=u1-u0; u0=max(u0,.06); u1=min(u1,Lside-.06); if(u1-u0<.3||u1-u0<w0*.72) continue; out.push({u0,u1,v0,v1,kind,mull:(st===0||st===3||st===6)&&kind==='win',st}); }
  return out; }
// one side of a room: where its wall face runs (A to B, the room on its left) and the openings in it (u from A, v up from the floor)
const NO_ROLLER=/canteen|kitchen|office|locker|changing|break|staff|first aid|reception|meeting|server|print|post room|security|quiet|consult|treatment|surgery|ward|bed|living|bath|dining|caf|lounge|class|library|chapel|waiting|^wc$|toilet|ladies|gents|shower|en-suite|kiosk|chemical|valet/i;
const rollerRoom=r=>!NO_ROLLER.test(r.name||'')&&min(r.x1-r.x0,r.z1-r.z0)>=3;
function sideGeom(c,r,s){ const T=WALL_T,eps=.02,bnd=onBound(c,r,s),H=c.H; let [ax,az,bx,bz]=sideOf(r,s);
  if(!bnd){ const ins=[0,1,2,3].map(q=>onBound(c,r,q)?0:T/2),ix0=r.x0+ins[3],ix1=r.x1-ins[1],iz0=r.z0+ins[0],iz1=r.z1-ins[2]; if(s===0){ az=bz=iz0; ax=ix0; bx=ix1; } else if(s===1){ ax=bx=ix1; az=iz0; bz=iz1; } else if(s===2){ az=bz=iz1; ax=ix1; bx=ix0; } else { ax=bx=ix0; az=iz1; bz=iz0; } }
  const L=len2(bx-ax,bz-az)||1e-6,ux=(bx-ax)/L,uz=(bz-az)/L,toU=(x,z)=>(x-ax)*ux+(z-az)*uz,holes=[],gaps=[];
  if(bnd){ const ext=c.ext[SIDEN[s]];
    if(s===2) for(const d of c.doors){ const u=toU(d.lx,r.z1); if(u<-.1||u>L+.1) continue; const hw=d.w/2; holes.push({u0:u-hw,u1:u+hw,v0:0,v1:min(d.h,H-.08),kind:'door',d}); }
    const bl=blankOn(c,ax,az,bx,bz),dh=holes.slice();
    if(ext) for(const h of facWin(c,s,[ax,az],[bx,bz])){ if(dh.some(q=>h.u1>q.u0-.1&&h.u0<q.u1+.1)||bl.some(q=>h.u1>q[0]&&h.u0<q[1])) continue; if(h.kind==='roller'&&!(r.roller??rollerRoom(r))) continue; holes.push(h); } }
  else for(const k of c.links){ if(k.a!==r.id&&k.b!==r.id) continue; const q=c.rooms[k.a===r.id?k.b:k.a]; if(!q||abs(sideLine(q,(s+2)%4)-sideLine(r,s))>eps) continue;
    let a0,a1; if(s===0||s===2){ a0=max(r.x0,q.x0); a1=min(r.x1,q.x1); } else { a0=max(r.z0,q.z0); a1=min(r.z1,q.z1); } if(a1-a0<.3) continue;
    let c0,c1; if(k.open){ c0=a0; c1=a1; } else { const at=k.at!==undefined?clamp(k.at,a0+k.w/2+.08,a1-k.w/2-.08):(a0+a1)/2; c0=at-k.w/2; c1=at+k.w/2; }
    const p0=s===0||s===2?toU(c0,az):toU(ax,c0),p1=s===0||s===2?toU(c1,az):toU(ax,c1); holes.push({u0:min(p0,p1),u1:max(p0,p1),v0:0,v1:k.open?H:min(k.h||2.12,H-.1),link:k}); gaps.push([min(p0,p1),max(p0,p1)]); }
  return {ax,az,bx,bz,L,ux,uz,toU,holes,gaps,bnd}; }
const FROST_ROOM=/^(wc|toilets?|bathroom|shower room|showers|changing rooms?|ladies|gents|en-suite|(downstairs )?loo|cloakroom)$/i,FROST_M={c:hex(0xdfe7ea),m:MAT.GLOSS,a:.3};
function buildRoom(c){
  const o=c.o,F=c.F,mb=new MB(30000),H=c.H,cols=[],eps=.02,T=WALL_T; mb.G=new MB(512);
  mb.M=frame(o.x,F.y,o.z,o.yaw);                    // the shell is built in the building's own frame
  const col=(x,z,hx,hz,yaw,h0=0,h1=H)=>{ const [wx,wz]=LW(o,x,z); cols.push([wx,wz,hx,hz,o.yaw+yaw,F.y+h0,F.y+h1]); };
  const colSeg=(ax,az,bx,bz,d0,d1,gaps)=>{ const L=len2(bx-ax,bz-az); if(L<.01) return; const ux=(bx-ax)/L,uz=(bz-az)/L,nx=-uz,nz=ux,yaw=atan2(-uz,ux); let a=0; const g=[...gaps].sort((p,q)=>p[0]-q[0]); g.push([L,L]);
    for(const [g0,g1] of g){ if(g0>a+.05){ const u=(a+g0)/2,d=(d0+d1)/2; col(ax+ux*u+nx*d,az+uz*u+nz*d,(g0-a)/2,abs(d1-d0)/2,yaw); } a=max(a,g1); } };
  const winMat={c:hex(0xe9e4da)},frameMat={c:hex(st2frame(F.st))},sillMat={c:hex(0xd8cfbe),m:MAT.GLOSS,a:.12};
  const extDepth=s=>{ const faceI=[2,1,0,3][s]; return faceI===0?F.oz+F.hz-c.z1:faceI===2?c.z0-(F.oz-F.hz):faceI===1?F.ox+F.hx-c.x1:c.x0-(F.ox-F.hx); };
  const ends=new Map(); for(const k of c.links) if(k.open){ const E=openEnds(c,k); if(!E) continue; ends.set(k,E); const t=T/2,l=E.l,wm=matOf(c.rooms[k.a].wall??'plaster'),sk={c:mulc(wm.c,.55)},
      cap=(ax,az,bx,bz,uo)=>{ wallFace(mb,ax,az,bx,bz,H,[],wm,uo); wallBox(mb,ax,az,bx,bz,0,T,0,.1,0,.014,sk,63); };
    if(E.c0) E.hor?cap(E.lo,l+t,E.lo,l-t,-l-t):cap(l-t,E.lo,l+t,E.lo,l-t); if(E.c1) E.hor?cap(E.hi,l-t,E.hi,l+t,l-t):cap(l+t,E.hi,l-t,E.hi,-l-t); }
  for(const r of c.rooms){
    const fm=matOf(r.floor||'plank'),wm=matOf(r.wall??'plaster'),cm=matOf(r.ceil??0xf2efe8),skirt={c:mulc(wm.c,.55)},frost=r.frost??FROST_ROOM.test(r.name||'');
    flatCut(mb,r.x0,r.z0,r.x1,r.z1,0,c.holes,fm,true); flatCut(mb,r.x0,r.z0,r.x1,r.z1,H,c.choles,cm,false);
    for(let s=0;s<4;s++){
      const {ax,az,bx,bz,L,holes,gaps,bnd}=sideGeom(c,r,s);
      for(const h of holes){ const E=h.link&&ends.get(h.link); if(E){ const p=s===0?E.lo-ax:s===2?ax-E.hi:s===1?E.lo-az:az-E.hi,q=s===0?E.hi-ax:s===2?ax-E.lo:s===1?E.hi-az:az-E.lo; h.u0=max(h.u0,p); h.u1=min(h.u1,q); } }
      if(bnd){ const dep=extDepth(s)+.02;
        for(const h of holes){ if(h.kind==='door'){ entranceDoor(mb,ax,az,bx,bz,h,dep); continue; } if(h.kind==='roller'||h.kind==='pdoor'){ fakeDoor(mb,ax,az,bx,bz,h,dep,h.kind,o.seed); continue; }
          reveal(mb,ax,az,bx,bz,h,dep,winMat); winFrame(mb,ax,az,bx,bz,h,dep,frameMat,sillMat); if(frost&&h.kind==='win'){ const k=dep-.06; wallBox(mb,ax,az,bx,bz,h.u0,h.u1,h.v0,h.v1,-k-.03,-k-.024,FROST_M); } }
        colSeg(ax,az,bx,bz,-max(.2,dep),0,[]);
      } else {
        for(const h of holes){ const k=h.link; if(r.id===k.a&&!k.open){ reveal(mb,ax,az,bx,bz,h,T,{c:mulc(wm.c,.96)}); doorFrame(mb,ax,az,bx,bz,h,T,k,c); } }
        // the collider sits on the shared line, once per pair; walls facing nothing get theirs too
        const shared=c.rooms.some(q=>q!==r&&q.id<r.id&&abs(sideLine(q,(s+2)%4)-sideLine(r,s))<eps&&(s===0||s===2?min(r.x1,q.x1)-max(r.x0,q.x0):min(r.z1,q.z1)-max(r.z0,q.z0))>.3);
        if(!shared) colSeg(ax,az,bx,bz,-T,0,gaps);
      }
      // open-plan links take the wall away completely
      if(holes.some(h=>h.link&&h.link.open&&h.u0<=.05&&h.u1>=L-.05)) continue;
      wallFace(mb,ax,az,bx,bz,H,holes,wm,s===0?ax:s===2?-ax:s===1?az:-az);
      // skirting
      const sk=holes.filter(h=>h.v0<.1).map(h=>[h.u0,h.u1]).sort((p,q)=>p[0]-q[0]); let a=0; sk.push([L,L]); for(const [g0,g1] of sk){ if(g0>a+.05) wallBox(mb,ax,az,bx,bz,a,g0,0,.1,0,.014,skirt,1|16); a=max(a,g1); }
    }
    // ceiling lights
    lightsFor(c,r,mb);
  }
  // furniture
  for(const it of c.items){ const [x,z]=LW(o,it.x,it.z); withM(mb,frame(x,F.y+it.y,z,o.yaw+it.yaw),m=>it.F.build(m,it.o,it,c));
    const cc=it.o.nocol?[]:typeof it.F.col==='function'?it.F.col(it.o):it.F.col===false?[]:it.F.col||[[0,0,(it.o.w??it.F.w??1)/2,(it.o.d??it.F.d??.5)/2,it.o.h??it.F.h??1]];
    for(const b of cc){ const [px,pz]=c.at(it,b[0],b[1]); col(px,pz,b[2],b[3],it.yaw,it.y+(b[5]||0),it.y+b[4]); }
    if(it.F.light){ for(const L of it.F.light(it.o)){ const [px,pz]=c.at(it,L[0],L[1]); c.lamps.push({x:px,z:pz,y:it.y+L[2],k:L[3],col:L[4]||'warm',r:L[5]||3}); } } }
  for(const g of c.geo){ withM(mb,frame(o.x,F.y,o.z,o.yaw),g); }
  for(const q of c.solid) col(q[0],q[1],q[2],q[3],0,0,q[4]);
  return {mb,cols};
}
// a floor or ceiling with the stairwells cut out of it (up: facing up)
function flatCut(m,x0,z0,x1,z1,y,holes,mat,up){ const hs=holes.filter(h=>h.x1>x0+1e-3&&h.x0<x1-1e-3&&h.z1>z0+1e-3&&h.z0<z1-1e-3),xs=[x0,x1],zs=[z0,z1];
  for(const h of hs){ xs.push(clamp(h.x0,x0,x1),clamp(h.x1,x0,x1)); zs.push(clamp(h.z0,z0,z1),clamp(h.z1,z0,z1)); }
  const U=a=>[...new Set(a.map(v=>round(v*1e4)/1e4))].sort((p,q)=>p-q),X=U(xs),Z=U(zs);
  for(let i=0;i<X.length-1;i++) for(let j=0;j<Z.length-1;j++){ const a=X[i],b=X[i+1],e=Z[j],f=Z[j+1],mx=(a+b)/2,mz=(e+f)/2; if(b-a<1e-3||f-e<1e-3||hs.some(h=>mx>h.x0&&mx<h.x1&&mz>h.z0&&mz<h.z1)) continue;
    if(up) m.q([a,y,f],[b,y,f],[b,y,e],[a,y,e],mat,a,f,b,e); else m.q([a,y,e],[b,y,e],[b,y,f],[a,y,f],mat,a,e,b,f); } }
// the stretches of a wall (u from A) kept free of windows by ctx.blank rects that reach it
function blankOn(c,ax,az,bx,bz){ const L=len2(bx-ax,bz-az)||1,ux=(bx-ax)/L,uz=(bz-az)/L,nx=-uz,nz=ux,out=[];
  for(const b of c.blank){ const P=[[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]],us=P.map(p=>(p[0]-ax)*ux+(p[1]-az)*uz),ns=P.map(p=>(p[0]-ax)*nx+(p[1]-az)*nz); if(min(...ns)>.5||max(...ns)<-.5) continue; out.push([min(...us),max(...us)]); } return out; }
const st2frame=st=>[0xe9e1d2,0x2b2e30,0xd8cfbe,0xe2d9c8,0x6b6f6c,0xf1ede4,0xf4f0e8,0x3a3d3e][st];
function winFrame(m,ax,az,bx,bz,h,dep,fr,sill){ const k=dep-.06,t=.035; wallBox(m,ax,az,bx,bz,h.u0,h.u1,h.v0,h.v0+t,-k-.05,-k,fr); wallBox(m,ax,az,bx,bz,h.u0,h.u1,h.v1-t,h.v1,-k-.05,-k,fr);
  wallBox(m,ax,az,bx,bz,h.u0,h.u0+t,h.v0,h.v1,-k-.05,-k,fr); wallBox(m,ax,az,bx,bz,h.u1-t,h.u1,h.v0,h.v1,-k-.05,-k,fr);
  if(h.mull){ const u=(h.u0+h.u1)/2; wallBox(m,ax,az,bx,bz,u-.025,u+.025,h.v0,h.v1,-k-.05,-k,fr); }
  if(h.st===1){ const n=max(1,round((h.u1-h.u0)/1.3)); for(let i=1;i<n;i++){ const u=lerp(h.u0,h.u1,i/n); wallBox(m,ax,az,bx,bz,u-.02,u+.02,h.v0,h.v1,-k-.05,-k,fr); } }
  if(h.v1-h.v0>1.6&&h.st!==1&&h.kind!=='sdoor'){ const v=h.v0+(h.v1-h.v0)*.72; wallBox(m,ax,az,bx,bz,h.u0,h.u1,v-.02,v+.02,-k-.05,-k,fr); }
  if(h.v0>.25) wallBox(m,ax,az,bx,bz,h.u0-.06,h.u1+.06,h.v0-.04,h.v0,-.02,.07,sill); }
function entranceDoor(m,ax,az,bx,bz,h,dep){ const d=h.d,fr={c:hex(0xe9e1d2)},k=dep-.05;
  reveal(m,ax,az,bx,bz,h,dep,{c:hex(0xd9d1c2)});
  if(d.kind==='shop'){ const g={c:hex(0x2a2c2e),m:MAT.GLOSS,a:.4}; wallBox(m,ax,az,bx,bz,h.u0,h.u1,0,.24,-k-.04,-k,g); wallBox(m,ax,az,bx,bz,h.u0,h.u1,h.v1-.08,h.v1,-k-.04,-k,g);
    wallBox(m,ax,az,bx,bz,h.u0,h.u0+.06,0,h.v1,-k-.04,-k,g); wallBox(m,ax,az,bx,bz,h.u1-.06,h.u1,0,h.v1,-k-.04,-k,g); wallBox(m,ax,az,bx,bz,h.u0+.1,h.u1-.1,1.0,1.05,-k+.02,-k+.06,{c:hex(0xc9c4bb),m:MAT.GLOSS,a:.7}); return; }
  if(d.kind==='roller'){ fakeDoor(m,ax,az,bx,bz,h,dep,'roller'); return; }
  doorLeaf(m,ax,az,bx,bz,h,k,d.b.seed); wallBox(m,ax,az,bx,bz,h.u0-.07,h.u0,0,h.v1+.07,-.01,.03,fr); wallBox(m,ax,az,bx,bz,h.u1,h.u1+.07,0,h.v1+.07,-.01,.03,fr); wallBox(m,ax,az,bx,bz,h.u0-.07,h.u1+.07,h.v1,h.v1+.07,-.01,.03,fr); }
function doorLeaf(m,ax,az,bx,bz,h,k,seed){ const leaf={c:hex([0x2c4a3e,0x6a2a22,0x23304a,0x3a2a22,0x1f3a3a][seed%5])}; wallBox(m,ax,az,bx,bz,h.u0,h.u1,0,h.v1,-k-.05,-k,leaf);
  for(const [a,b,c,e] of [[.12,.46,.12,.46],[.54,.88,.12,.46],[.12,.46,.56,.9],[.54,.88,.56,.9]]) wallBox(m,ax,az,bx,bz,lerp(h.u0,h.u1,a),lerp(h.u0,h.u1,b),h.v1*c,h.v1*e,-k,-k+.012,{c:mulc(leaf.c,1.15)});
  wallBox(m,ax,az,bx,bz,h.u1-.16,h.u1-.1,.98,1.06,-k,-k+.07,{c:hex(0xc9a640),m:MAT.GLOSS,a:.6}); }
function fakeDoor(m,ax,az,bx,bz,h,dep,kind,seed=0){ reveal(m,ax,az,bx,bz,h,dep,{c:hex(0xcfc7b8)}); const k=dep-.05;
  if(kind==='roller'){ wallBox(m,ax,az,bx,bz,h.u0,h.u1,0,h.v1,-k-.05,-k,{c:hex(0x8d918f),m:MAT.BOX}); wallBox(m,ax,az,bx,bz,h.u0,h.u1,h.v1-.3,h.v1,-k,-k+.25,{c:hex(0x5d605f)}); return; }
  doorLeaf(m,ax,az,bx,bz,h,k,seed+1); }
function doorFrame(m,ax,az,bx,bz,h,T,k,c){ const fr={c:hex(0xe7e0d2)},w=.06; wallBox(m,ax,az,bx,bz,h.u0-w,h.u0,0,h.v1+w,-T-.02,.02,fr); wallBox(m,ax,az,bx,bz,h.u1,h.u1+w,0,h.v1+w,-T-.02,.02,fr); wallBox(m,ax,az,bx,bz,h.u0-w,h.u1+w,h.v1,h.v1+w,-T-.02,.02,fr);
  // the door stands open into the room against its jamb (a wide doorway gets a pair, which also keeps them inside the space kept clear in
  // front of it), with four panels and a handle on each face so it reads as a door and not a stray bit of wall.
  // It swings against whichever jamb, into whichever room, keeps it clear of the furniture, the people standing about and the
  // things you use (it has no collider, so nothing else keeps them apart); where no way is clear the door is left off its hinges.
  if(k.door){ const leaf={c:hex(typeof k.door==='number'?k.door:0xd8cdb8)},pan={c:mulc(leaf.c,.9)},kn={c:hex(0xc9a640),m:MAT.GLOSS,a:.6},L=h.u1-h.u0,two=L>1.25,W=(two?L/2:L)-.04,H=h.v1-.02;
    // first choice: also clear of every other way in or out and of the whole drawn size of the pieces; failing that, of what they stand on.
    // It never reaches the far wall, and only swings into the room it is drawn from (often a corridor) where that leaves room to walk past.
    const WL=len2(bx-ax,bz-az)||1,ux=(bx-ax)/WL,uz=(bz-az)/WL,yw=atan2(-uz,ux),deep=q=>q?(abs(ux)>.5?q.z1-q.z0:q.x1-q.x0):9,
      others=c?[...c.doorways().filter(d=>d.k!==k),...c.passages()].map(d=>({...d,hx:min(d.hx,d.hor===false?.6:9),hz:min(d.hz,d.hor?.6:9)})):[],
      whole=it=>(it.y||0)<H&&!it.F.flat&&!/rug|strew/.test(it.kind)?[{x:it.x,z:it.z,hx:(it.o.w??it.F.w??.5)/2,hz:(it.o.d??it.F.d??.5)/2,yaw:it.yaw}]:[],
      clear=(us,sd,t)=>!c||deep(c.rooms[sd<0?k.b:k.a])>W+(sd<0?.2:1)&&us.every(u=>{ const dm=sd<0?-T-.04-W/2:.04+W/2,A={x:ax+ux*u-uz*dm,z:az+uz*u+ux*dm,hx:.05,hz:W/2,yaw:yw},P={...A,hx:.17,hz:W/2+.1};
        return !c.items.some(it=>[...c.obbs(it),...(t?[]:whole(it))].some(B=>boxHit(A,B,-.02)))&&!c.npcs.some(n=>n.pose!=='wander'&&boxHit(P,{x:n.x,z:n.z,hx:.08,hz:.08,yaw:0},0))&&!c.uses.some(q=>boxHit(P,{x:q.x,z:q.z,hx:.02,hz:.02,yaw:0},0))&&(t||!others.some(d=>boxHit(A,d,-.02))); }),
      ways=two?[[[h.u1,h.u0],-1],[[h.u1,h.u0],1]]:[[[h.u1],-1],[[h.u0],-1],[[h.u1],1],[[h.u0],1]]; let wi=-1; for(const t of [0,1]) if(wi<0) wi=ways.findIndex(([us,sd])=>clear(us,sd,t));
    k.swing=wi; if(wi<0) return; const [us,sd]=ways[wi],d0=sd<0?-T-.04:.04,d1=d0+sd*W;
    for(const u of us){ wallBox(m,ax,az,bx,bz,u-.02,u+.02,0,H,d0,d1,leaf);
      for(const s of [-1,1]){ const a=u+s*.02; for(const [p,q,v0,v1] of [[.12,.44,.1,.44],[.56,.88,.1,.44],[.12,.44,.54,.9],[.56,.88,.54,.9]]) wallBox(m,ax,az,bx,bz,min(a,a+s*.008),max(a,a+s*.008),H*v0,H*v1,d0+sd*W*p,d0+sd*W*q,pan);
        wallBox(m,ax,az,bx,bz,min(a,a+s*.05),max(a,a+s*.05),.97,1.03,d1-sd*.05,d1-sd*.14,kn); } } } }
function lightsFor(c,r,mb){ const L={...c.light,...(r.light||{})}; if(L.kind==='none') return; L.off=(L.k??1.5)<.45; const w=r.x1-r.x0,d=r.z1-r.z0,sp=L.sp||3.1,nx=L.n?(L.n[0]??(w>=d?L.n:1)):max(1,round(w/sp)),nz=L.n?(L.n[0]!==undefined?L.n[1]:w>=d?1:L.n):max(1,round(d/sp)),H=c.H,col=Array.isArray(L.col)?L.col:LIGHTC[L.col]||LIGHTC.neutral;
  const hole=(x,z)=>c.choles.some(h=>x>h.x0-.4&&x<h.x1+.4&&z>h.z0-.4&&z<h.z1+.4); let n=0,over=null;
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const x=r.x0+w*(i+.5)/nx,z=r.z0+d*(j+.5)/nz; if(hole(x,z)){ over||(over=[x,z]); continue; } FIX[L.kind]?.(mb,x,z,H,col,L); c.lamps.push({x,z,y:H-(L.kind==='pendant'?.7:.05),k:L.k??1.5,col,r:L.r??3.4,room:r.id}); n++; }
  // every fitting fell over the hole for the stairs up (a landing, or a room that is only a stairwell): one goes to the nearest clear bit of ceiling,
  // or, where the hole takes the whole ceiling, a light goes on the wall
  if(!n&&over){ let best=null,bd=1e9; for(let x=r.x0+.4;x<=r.x1-.4+1e-6;x+=.1) for(let z=r.z0+.4;z<=r.z1-.4+1e-6;z+=.1){ if(hole(x,z)) continue; const e=len2(x-over[0],z-over[1]); if(e<bd){ bd=e; best=[x,z]; } }
    if(best){ FIX[L.kind]?.(mb,best[0],best[1],H,col,L); c.lamps.push({x:best[0],z:best[1],y:H-(L.kind==='pendant'?.7:.05),k:L.k??1.5,col,r:L.r??3.4,room:r.id}); return; }
    // the middle of a wall with nothing in it at that height (no doorway, opening or window), an inside wall before an outside one, the longest first
    let q=null; for(let s=0;s<4;s++){ const g=sideGeom(c,r,s); if(g.L<1) continue; const u=g.L/2; if(g.holes.some(h=>u>h.u0-.3&&u<h.u1+.3&&h.v1>H-1.05)) continue;
      const sc=(g.bnd?0:10)+g.L; if(!q||sc>q.sc) q={sc,x:g.ax+g.ux*u-g.uz*.002,z:g.az+g.uz*u+g.ux*.002,nx:-g.uz,nz:g.ux}; }
    if(!q) return; FIX.sconce(mb,q.x,q.z,H,col,L,q.nx,q.nz); c.lamps.push({x:q.x+q.nx*.25,z:q.z+q.nz*.25,y:H-.8,k:L.k??1.5,col,r:L.r??3.4,room:r.id}); } }
// a fitting glows only while its room's lights are on; switched off, the diffuser is a plain pale shade
const glowM=(c,p,L)=>L&&L.off?{c:hex(0xcfccc4)}:{c,m:MAT.GLOW,p};
const FIX={
  panel(m,x,z,H,c,L){ m.box(x,H-.03,z,.34,.03,.34,{c:hex(0xdedbd4)},0,63); m.box(x,H-.035,z,.3,.006,.3,glowM(c,44,L),0,32); },
  tube(m,x,z,H,c,L){ const a=L.rot?PI/2:0; m.box(x,H-.07,z,.72,.05,.07,{c:hex(0xcfcfcb)},a,63); m.box(x,H-.075,z,.66,.006,.035,glowM(c,50,L),a,32); m.tube([x,H-.07,z],[x,H,z],.006,3,{c:hex(0x333333)}); },
  bulb(m,x,z,H,c,L){ m.tube([x,H-.42,z],[x,H,z],.006,3,{c:hex(0x222222)}); m.box(x,H-.48,z,.035,.07,.035,glowM(c,60,L),0,63); },
  pendant(m,x,z,H,c,L){ m.tube([x,H-.62,z],[x,H,z],.007,3,{c:hex(0x1c1c1c)}); m.cyl(x,H-.82,z,.24,.07,.22,10,{c:hex(L.shade??0x2c3a36)},false); m.blob(x,H-.75,z,.06,.06,.06,glowM(c,56,L),1,0,0,1); },
  spot(m,x,z,H,c,L){ m.cyl(x,H-.06,z,.07,.07,.06,8,{c:hex(0x1f1f1f)},false); m.cyl(x,H-.062,z,.045,.045,.003,8,glowM(c,70,L),false); },
  globe(m,x,z,H,c,L){ m.tube([x,H-.5,z],[x,H,z],.01,3,{c:hex(0x6b5a3a)}); m.blob(x,H-.62,z,.16,.16,.16,glowM(c,30,L),1,0,1,1); },
  strip(m,x,z,H,c,L){ m.box(x,H-.05,z,.04,.05,(L.len||1.6)/2,glowM(c,48,L),L.rot?PI/2:0,63); },
  // a light on the wall (a stairwell whose whole ceiling is the hole for the stairs up): a little plate and a frosted shade, .8 m under the ceiling; nx,nz point into the room
  sconce(m,x,z,H,c,L,nx,nz){ const y=H-.8,a=nx?.012:.075,b=nx?.075:.012; m.box(x+nx*.012,y-.1,z+nz*.012,a,.2,b,{c:hex(0x8a7a5a)},0,63); m.box(x+nx*.075,y-.07,z+nz*.075,nx?.055:.09,.14,nz?.055:.09,glowM(c,46,L),0,63); },
};
// ---------------------------------------------------------------- light across the floor, baked once per room
function bakeLight(c){ const N=128,d=new Uint8Array(N*N*4),W=c.W,D=c.D,rooms=c.rooms,lamps=c.lamps.map(l=>({...l,col:Array.isArray(l.col)?l.col:LIGHTC[l.col]||LIGHTC.warm})),wins=[];
  // windows and glass doors let the day in
  for(const r of rooms) for(let s=0;s<4;s++){ const ext=c.ext[SIDEN[s]]; const on=s===0?r.z0<=c.z0+.02:s===1?r.x1>=c.x1-.02:s===2?r.z1>=c.z1-.02:r.x0<=c.x0+.02; if(!ext||!on) continue; const [ax,az,bx,bz]=sideOf(r,s),L=len2(bx-ax,bz-az),n=max(1,round(L/1.5)); for(let i=0;i<n;i++) wins.push({x:lerp(ax,bx,(i+.5)/n),z:lerp(az,bz,(i+.5)/n),w:L/n,room:r.id}); }
  const roomAt=(x,z)=>{ for(const r of rooms) if(x>=r.x0-.01&&x<=r.x1+.01&&z>=r.z0-.01&&z<=r.z1+.01) return r.id; return -1; };
  const near=new Map(); for(const k of c.links){ near.set(k.a+','+k.b,k.open?1:.22); near.set(k.b+','+k.a,k.open?1:.22); }
  // which lamps and windows reach each room (its own, and those of rooms it opens into), worked out once rather than per texel
  const LF=new Map(),WF=new Map(),lr=lamps.map(l=>l.room??roomAt(l.x,l.z));
  for(const r of rooms){ const id=r.id,L=[],Wn=[]; lamps.forEach((l,n)=>{ const k=lr[n]===id?1:near.get(lr[n]+','+id)||0; if(k){ const h=max(.6,l.y-.75); L.push({x:l.x,z:l.z,h2:h*h,kk:l.k*k,inv:1/(l.r*l.r*3.2),c0:l.col[0],c1:l.col[1],c2:l.col[2]}); } });
    for(const w of wins){ const k=w.room===id?1:near.get(w.room+','+id)?.3:0; if(k) Wn.push({x:w.x,z:w.z,a:k*w.w*.42}); } LF.set(id,L); WF.set(id,Wn); }
  let sum=0,cnt=0,dsum=0;
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=c.x0+(i+.5)/N*W,z=c.z0+(j+.5)/N*D,rm=roomAt(x,z); let R=0,G=0,B=0,A=0;
    if(rm>=0){ for(const l of LF.get(rm)){ const q=(x-l.x)**2+(z-l.z)**2,t=l.h2/(q+l.h2),e=l.kk*t*sqrt(t)*exp(-q*l.inv); R+=e*l.c0; G+=e*l.c1; B+=e*l.c2; }
      for(const w of WF.get(rm)){ A+=w.a/(.7+((x-w.x)**2+(z-w.z)**2)*.55); } }
    A=min(1,A); const o=(j*N+i)*4; d[o]=min(255,sqrt(R/4)*255); d[o+1]=min(255,sqrt(G/4)*255); d[o+2]=min(255,sqrt(B/4)*255); d[o+3]=sqrt(A)*255; if(rm>=0){ sum+=(R+G+B)/3; dsum+=A; cnt++; } }
  if(INV.tex) gl.deleteTexture(INV.tex); INV.tex=mkTex(N,N,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d);
  return {avg:cnt?sum/cnt:0,day:cnt?dsum/cnt:0}; }

// ---------------------------------------------------------------- building it, taking it down
const PEDLOOK={staff:()=>makeLook({}),nurse:()=>makeLook({top:0xe8eef0,bot:0xe8eef0,shoe:0xf4f4f0,wear:['trouser','sleeve',R()<.5?'bun':'hairS']}),doctor:()=>makeLook({top:0xdfe8ee,bot:0x2f3338,shoe:0x1b1817,acc:0xf6f6f2,wear:['trouser','jacket','sleeve','hairS']}),
  warden:()=>LOOKW(),chef:()=>makeLook({top:0xf4f2ec,bot:0x2b2b2b,shoe:0x111111,wear:['trouser','sleeve','cap']}),suit:()=>{ const s=pick([0x2f3640,0x3b3f46,0x4a3c34,0x26313d],R); return makeLook({top:pick([0xf2efe6,0xdfe8ee,0xe9dcc2],R),bot:s,shoe:0x15130f,acc:s,wear:['trouser','jacket','sleeve',R()<.5?'hairS':'hairL']}); },
  apron:(c=0x2f5a4e)=>makeLook({top:0xe9dcc2,bot:0x2e3440,acc:c,wear:['trouser','waist','sleeve',R()<.5?'hairS':'bun']}),kid:()=>makeLook({s:rr(.72,.8,R)}),worker:()=>makeLook({top:pick([0xd9a62e,0xc2452a,0x2f6f73],R),bot:0x3a3f46,wear:['trouser','sleeve','cap']})};
function mkInt(d,f,via){
  const o=d.b,c=new Ctx(o,d.u,f,d),V=(c.U.lobby&&f===0?VEN.lobby:VEN[c.venue])||VEN.fallback; INT.ctx=c;
  try{ V.build(c); }catch(e){ console.error('room recipe failed',c.venue,e); c.rooms.length=0; c.links.length=0; c.items.length=0; c.npcs.length=0; c.uses.length=0; c.lamps.length=0; c.geo.length=0; c.anims.length=0; VEN.fallback.build(c); }
  if(!c.rooms.length) c.room(c.x0,c.z0,c.x1,c.z1,{});
  if(f===0) c.exits();
  c.settle();
  const {mb,cols}=buildRoom(c); const mesh=mkMesh(mb),glass=mb.G.n?mkMesh(mb.G):null; mb.G=null; const ch={main:mesh,detail:null,b:mesh.b,cx:o.x,cz:o.z,h:max(o.hx,o.hz)+2,big:true,ns:true}; CHUNKS.push(ch);
  const [cx,cz]=LW(o,c.cx,c.cz),R={x:cx,z:cz,c:o.c,s:o.s,hx:c.W/2,hz:c.D/2};
  const sw=c.core&&!c.lifts,v0=c.F.y-(sw&&f>0?c.fh/2+.7:.35),v1=c.F.y+c.H+(sw&&f<c.top?1.95:.3);
  Object.assign(INT,{on:true,b:o,u:d.u,bc:o.col,bo:o,door:d,fl:f,nfl:c.floors,R,ch,mesh,glass,yF:c.F.y,H:c.H,v0,v1,name:c.name,venue:c.venue,ex:V.ex??.82,fs:V.fs??1,anim:c.anims,t:0,peds:[],uses:[],cols:[],plats:[]});
  // the floor to stand on, then the walls and furniture to bump into
  INT.plats.push(addPlat(cx,cz,c.W/2+.2,c.D/2+.2,o.yaw,c.F.y,c.F.y,.4)); INT.plats[0].inn=true;
  // anything else solid outside that reaches into the room (a hospital's side wing, a tower's foot) stands aside until it is left
  INT.aside=outsideIn(c); for(const q of INT.aside) q.gone=true;
  for(const q of cols){ const k=addCol(q[0],q[1],q[2],q[3],q[4],q[5],q[6],'inn'); INT.cols.push(k); }
  const L=bakeLight(c); INT.lit=L; INT.amb=null;
  for(const u of c.uses){ const [x,z]=LW(o,u.x,u.z),w={...u,x,z,y:c.F.y}; if(u.seat){ const [sx,sz]=LW(o,u.seat.x,u.seat.z); w.seat={...u.seat,x:sx,z:sz,y:c.F.y,yaw:o.yaw+u.seat.yaw}; } INT.uses.push(w); }
  for(const n of c.npcs) spawnInside(c,n);
  return c;
}
// a jacket in the town's accessory colours can come out mustard or orange, which indoors reads as a road crew's hi-vis: make it brown or maroon
const JACKET_SOBER=[[0xd9a62e,0x6b4a2a],[0xc9502f,0x5c2c24]].map(([a,b])=>[lhex(a),lhex(b)]);
function soberJacket(L){ if(!L||!L.pal||!(L.mask&vm('jacket'))) return L; const p=L.pal; for(const [a,b] of JACKET_SOBER) if(abs(p[20]-a[0])<1e-4&&abs(p[21]-a[1])<1e-4&&abs(p[22]-a[2])<1e-4){ p.set(b,20); break; } return L; }
function spawnInside(c,n){ const o=c.o,[x,z]=LW(o,n.x,n.z),look=soberJacket(typeof n.look==='function'?n.look():n.look&&n.look.pal?n.look:n.look?makeLook(n.look):(PEDLOOK[n.dress]||PEDLOOK.staff)());
  const p=new Ped(x,z,look,{y:c.F.y,inn:true,fixed:true,fade:1,amb:false,hp:60,role:n.role||'',lines:n.lines||null,menu:n.menu||null,talkFn:n.talk||null,noCash:!!n.noCash}); p.x=p.x0=x; p.z=p.z0=z; p.y=c.F.y; p.vx=p.vz=0; p.yaw=p.yaw0=o.yaw+(n.yaw||0); p.home='idle'; p.ghost=true;
  const pose=n.pose||'stand'; if(pose==='sit'){ p.sit=true; p.dy=(n.h??.46)-.46; } else if(pose==='lie'){ p.lie=true; p.poseFn=P=>{ poseDown(P,1,-1); P.la=P.ra=-.15; P.lf=P.rf=-.3; }; p.dy=n.h??.55; }
  else if(pose==='work'){ p.poseFn=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*2.2+q.off*9; P.ra=-.75-.2*sin(t); P.rf=-1.15+.3*sin(t*1.7); P.la=-.65-.15*sin(t*.8+1); P.lf=-1.05; P.tx=.14; }; }
  else if(pose==='lean'){ p.poseFn=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.tx=.2; P.la=P.ra=-.55; P.lf=P.rf=-.85; }; }
  else if(pose==='wander'){ p.fixed=false; p.ghost=false; p.home='ai'; p.state='ai'; const a=n.area||[c.x0+.6,c.z0+.6,c.x1-.6,c.z1-.6]; p.think=wanderer(p,a,o,n.spd??1); p.yaw0=undefined; }
  if(n.dy!==undefined) p.dy=n.dy; if(n.poseFn) p.poseFn=n.poseFn; p.rest={sit:!!p.sit,poseFn:p.poseFn||null,dy:p.dy||0};
  if(n.lines||n.menu||n.talk){ INT.uses.push({ped:p,x,z,y:c.F.y,r:1.7,label:n.label||(n.menu?`${n.verb||'Talk to'} the ${(n.role||'staff').toLowerCase()}`:`Talk to the ${(n.role||'person').toLowerCase()}`),act:()=>talkTo(p)}); }
  INT.peds.push(p); return p; }
function wanderer(p,a,o,spd){ let tx=null,tz=null,wait=R()*3,stuck=0; return dt=>{ if(wait>0){ wait-=dt; return null; } if(tx===null){ const lx=rr(a[0],a[2],R),lz=rr(a[1],a[3],R); [tx,tz]=LW(o,lx,lz); stuck=0; }
  const dx=tx-p.x,dz=tz-p.z,l=len2(dx,dz); stuck+=dt; if(l<.5||stuck>9){ tx=null; wait=rr(1.5,6,R); return null; } return [dx/l,dz/l,1.1*spd]; }; }
// what has been said on this floor so far, and where to start in a pool of lines that several people (or every basin in town) share:
// from a random place in it, at the first line nobody here has said yet
INT.said=()=>INT.ctx?(INT.ctx._said||(INT.ctx._said=new Set())):new Set();
INT.firstLine=L=>{ const S=INT.said(),s0=floor(R()*L.length); for(let k=0;k<L.length;k++){ const i=(s0+k)%L.length; if(typeof L[i]!=='string'||!S.has(L[i])) return i; } return s0; };
function talkTo(p){ p.talkT=GAME.t+2.8; if(p.yaw0!==undefined&&!p.sit&&!p.lie) p.face=atan2(PL.x-p.x,PL.z-p.z); if(p.menu){ UI.menu(typeof p.menu==='function'?p.menu:()=>p.menu); return; } if(p.talkFn){ p.talkFn(p); return; }
  const L=p.lines; if(!L||!L.length) return; p.li=p.li==null?INT.firstLine(L):(p.li+1)%L.length; const s=typeof L[p.li]==='function'?L[p.li]():L[p.li]; if(typeof s==='string') INT.said().add(s); UI.say(p.role||'',s,3400); }
function outsideIn(c){ const o=c.o,L=[],r=len2(c.W,c.D)/2,[mx,mz]=LW(o,c.cx,c.cz),y0=c.F.y+.36,y1=c.F.y+min(c.H,1.8),nx=ceil(c.W/.7),nz=ceil(c.D/.7);
  COL.each(mx-r,mz-r,mx+r,mz+r,q=>{ if(q.gone||q.prop||q===o.col||q.of&&q.of===o||q.tag!=='b'||q.r!==undefined||q.y1<y0||q.y0>y1) return;
    for(let i=0;i<=nx;i++) for(let j=0;j<=nz;j++){ const [x,z]=LW(o,lerp(c.x0+.3,c.x1-.3,i/nx),lerp(c.z0+.3,c.z1-.3,j/nz)),dx=x-q.x,dz=z-q.z; if(abs(dx*q.c-dz*q.s)<q.hx&&abs(dx*q.s+dz*q.c)<q.hz){ L.push(q); return; } } });
  return L; }
function dropInt(){ if(!INT.on) return; UI.bar(null); for(const q of INT.aside||[]) q.gone=false; INT.aside=null; const i=CHUNKS.indexOf(INT.ch); if(i>=0) CHUNKS.splice(i,1); freeMesh(INT.mesh); if(INT.glass) freeMesh(INT.glass); INT.mesh=INT.ch=INT.glass=null;
  const o=INT.b,r=len2(o.hx,o.hz)+3; COL.drop(o.x-r,o.z-r,o.x+r,o.z+r,q=>q.tag==='inn'); PLAT.drop(o.x-r,o.z-r,o.x+r,o.z+r,q=>!!q.inn);
  for(const p of INT.peds){ p.gone=true; const k=PEDS.indexOf(p); if(k>=0) PEDS.splice(k,1); } INT.peds=[]; INT.uses=[]; INT.anim=[]; INT.cols=[]; INT.plats=[];
  INT.on=false; INT.R=null; INT.bc=INT.bo=null; INT.seat=null; PL.seat=null; CAMR.cut=null; INV.u.fill(0); if(INV.tex){ gl.deleteTexture(INV.tex); INV.tex=null; } }

// ---------------------------------------------------------------- walking in and out
// you can step inside during a job, but not to hide from a fight or the wardens
function trouble(){ return PEDS.some(p=>p.foe&&!p.down&&!p.gone&&p.hp>0&&len2(p.x-PL.x,p.z-PL.z)<4900); }
function canEnter(d){ if(LAW.heat){ UI.toast('Not with the cops on your tail'); sfx.dry(); return false; } if(trouble()){ UI.toast('Not with trouble this close'); sfx.dry(); return false; } return true; }
INT.enter=d=>{ if(INT.fade||!canEnter(d)) return; GAME.hold=true; INT.fade={t:0,go(){ mkInt(d,0); const c=INT.ctx,q=c.walk,g=q&&q.g,deep=z=>{ if(!g) return false; const i=floor((d.lx-g.X0)/g.S),j=floor((z-g.Z0)/g.S); return i>=0&&j>=0&&i<g.nx&&j<g.nz&&!!g.ok[j*g.nx+i]; };
    placeIn(c,d.lx,deep(c.z1-1.35)?c.z1-1.35:c.z1-.85,PI); }}; };   // a step inside the door, so the camera has room behind you
// (a place with no street door of its own, the sky bridge, lets you out at its home: d.home)
INT.exit=(d,then)=>{ if(INT.fade) return; d=d||INT.door; d=d.home||d; GAME.hold=true; INT.fade={t:0,then,go(){ dropInt(); const o=d.b,[x,z]=LW(o,d.lx,(o.fz??o.hz)+1.45); PL.x=x; PL.z=z; PL.y=groundAt(x,z,o.yg+1.5).y; PL.vx=PL.vz=PL.vy=0; PL.yaw=o.yaw; CAMR.yaw=o.yaw; CAMR.pitch=.12; CAMR.snap=true; INT.k=0; }}; };
INT.goFloor=(f,via)=>{ if(INT.fade||!INT.on) return; const d=INT.door; GAME.hold=true; INT.fade={t:0,go(){ dropInt(); mkInt(d,f,via); const c=INT.ctx,u=c.uses.find(q=>q.tag===via),[vx,vz,vy]=u?c.view(u.x,u.z+.15,0):c.view(c.core?c.core.x-.9:c.cx,c.core?c.core.z+1.6:c.cz,0); placeIn(c,vx,vz,vy); }}; };
function placeIn(c,lx,lz,yaw){ const o=c.o,[x,z]=LW(o,lx,lz); PL.x=x; PL.z=z; PL.y=c.F.y; PL.vx=PL.vy=PL.vz=0; PL.air=false; PL.swim=false; PL.climb=null; PL.yaw=o.yaw+yaw; CAMR.yaw=PL.yaw; CAMR.pitch=.08; CAMR.snap=true; CAMR.dist=1.5; UI.prompt(null); UI.hint(null); }
INT.leave=()=>{ dropInt(); if(INT.fade){ GAME.hold=false; GFX.fade=1; } INT.fade=null; INT.k=0; };      // dropped without moving anyone (PL.place does the moving)
INT.reset=()=>{ dropInt(); INT.fade=null; INT.k=0; GFX.fade=1; };
INT.update=dt=>{ const F=INT.fade; if(F){ F.t+=dt; if(F.t<.32) GFX.fade=1-F.t/.32; else if(!F.done){ F.done=true; GFX.fade=0; try{ F.go(); }catch(e){ console.error(e); dropInt(); } sfx.door(); } else { GFX.fade=min(1,(F.t-.42)/.32); if(F.t>.74){ GFX.fade=1; INT.fade=null; GAME.hold=false; if(F.then) F.then(); } } }
  if(!INT.on) return; INT.t+=dt;
  // somebody inside got hurt or frightened: everyone else ducks
  if(PL.seat&&(K('KeyW')||K('KeyA')||K('KeyS')||K('KeyD')||K('ArrowUp')||K('ArrowDown')||K('ArrowLeft')||K('ArrowRight')||abs(INP.lx)+abs(INP.ly)>.3||HIT('Space'))) standUp();
  if(PL.gunOut&&PL.aiming){ INT.scT=(INT.scT||0)-dt; if(INT.scT<0){ INT.scT=1.2; for(const p of INT.peds) if(p.state!=='cower'&&!p.down&&len2(p.x-PL.x,p.z-PL.z)<30) p.scare(PL.x,PL.z,2); } }
  for(const p of INT.peds){ if(p.yaw0===undefined||p.down||p.state==='cower'||p.sit||p.lie) continue; const t=p.talkT>GAME.t?p.face:p.yaw0; if(t!==undefined) p.yaw=dampA(p.yaw,t,5,dt); }
  if(PL.y+1.86>INT.yF+INT.H&&PL.vy>0) PL.vy=0;
};
INT.out=()=>{ const d=INT.door.home||INT.door,o=d.b; return LW(o,d.lx,(o.fz??o.hz)+.9); };
function standUp(){ const s=PL.seat; if(!s) return; const u=INT.uses.find(q=>q.seat===INT.seat); if(u) u.usedT=GAME.t; PL.seat=null; INT.seat=null; if(s.back){ PL.x=s.back[0]; PL.z=s.back[1]; } PL.y=INT.yF; PL.vx=PL.vz=0; }
// the next thing to do, for the E prompt
// what E does here: the use in reach with the lowest score, its distance less .45 × how squarely you face it (pickScore). A seat counts
// SEAT_LAG further off, so a free seat beside someone doesn't hide them; whatever you've just used counts USED_LAG further off for
// USED_T seconds, so pressing E again offers the next thing in reach (a booth's inner seat, the second person at a table). Seated, you can
// talk to anyone at the table with you: within SEAT_TALK, in front of you or beside you (not the next booth behind your back)
// (what you face squarely, within about 15 degrees, gets a head start: walk at the fish and you get the fish, even with a customer at your elbow)
const SEAT_LAG=.35,USED_LAG=.9,USED_T=6,SEAT_TALK=1.25,AIM_COS=.966,AIM_BONUS=.3,pickScore=(d,dx,dz,fx,fz,seat)=>{ const k=(dx*fx+dz*fz)/(d||1); return d-.45*k-(k>AIM_COS?AIM_BONUS:0)+(seat?SEAT_LAG:0); };
// who in this room goes by that name ('Farid' is also 'Farid, the guide'): false if they are out cold or gone; nobody of that name here at all is fine.
// UI.say keeps quiet for them, and a use with by:'Name' (a stall, an opponent) is not offered until they are up, or have stopped hiding
INT.up=(who,calm)=>{ let n=0; for(const p of INT.peds) if(p.role===who||p.role&&p.role.startsWith(who+',')){ if(!p.gone&&!p.down&&!(calm&&p.state==='cower')) return true; n++; } return !n; };
INT.spot=()=>{ if(!INT.on) return null; let best=null,bs=1e9; const fx=sin(PL.yaw),fz=cos(PL.yaw),t=GAME.t,fresh=u=>u.usedT!==undefined&&t>=u.usedT&&t-u.usedT<USED_T;
  // sitting down: E talks to whoever is at the table with you (once each, then it offers to get up; any step gets you up anyway)
  if(PL.seat){ for(const u of INT.uses){ const p=u.ped; if(!p||p.gone||p.down||p.state==='cower'||fresh(u)) continue; const dx=p.x-PL.x,dz=p.z-PL.z,d=len2(dx,dz); if(d>SEAT_TALK||dx*fx+dz*fz<-.1*d||abs(u.y-PL.y)>1.6) continue;
      const s=pickScore(d,dx,dz,fx,fz); if(s<bs){ bs=s; best=u; } } return best||{label:'Stand up',act:standUp}; }
  const calm=GAME.t>=CRF.endT&&GAME.t<CRF.endT+.6;   // the last press of an activity must not start it, and charge for it, a second time
  for(const u of INT.uses){ if(calm&&!u.ped&&!u.exit||u.by&&!INT.up(u.by,true)||(u.sits?NET.sat(u):u.seat&&NET.sat(u.seat))) continue; let x=u.x,z=u.z; if(u.ped){ if(u.ped.gone||u.ped.down||u.ped.state==='cower') continue; x=u.ped.x; z=u.ped.z; } const dx=x-PL.x,dz=z-PL.z,d=len2(dx,dz); if(d>u.r||abs(u.y-PL.y)>1.6) continue;
    const s=pickScore(d,dx,dz,fx,fz,u.seat)+(fresh(u)?USED_LAG:0); if(s<bs){ bs=s; best=u; } } return best; };
// (a recipe's action that throws must not take the rest of the game with it)
const useAct=u=>{ try{ u.act(); }catch(e){ console.error('use',u.label,e); } };
INT.busy=()=>!!(CRF.A||INT.ctx&&INT.ctx._act&&!INT.ctx._act.o.hwkT); // an activity of your own is on (a shared table in the hawker centre is not one)
INT.use=u=>{ if(!INT.busy()) INT.did=u; /* what the activity that may follow was started from: friends are told (NET.tick) */ if(!u.seat) u.usedT=GAME.t; if(u.seat){ const s=u.seat; PL.seat={...s,back:[PL.x,PL.z]}; PL.x=s.x; PL.z=s.z; PL.yaw=s.yaw; PL.vx=PL.vz=0; INT.seat=s; if(u.act) useAct(u); return; } if(u.menu){ UI.menu(u.menu); return; } if(u.act) useAct(u); };
// once a frame before drawing: tell the shaders about the room and let the eye adjust
const GLASS_M=M4.id();
INT.frame=dt=>{ const u=INV.u; if(!INT.on){ INT.k=0; return; } INT.k=min(1,INT.k+dt*1.6); const R=INT.R,S=SKY,L=INT.lit||{avg:1,day:.2},dl=(1-S.night*.92),day=[(S.ambU[0]*.85+S.sunC[0]*.10)*dl,(S.ambU[1]*.85+S.sunC[1]*.10)*dl,(S.ambU[2]*.85+S.sunC[2]*.10)*dl],fs=INT.fs;
  const a=.016+L.avg*fs*.10,amb=[a+day[0]*L.day*.16,a*.96+day[1]*L.day*.16,a*.9+day[2]*L.day*.16];
  u[0]=R.x; u[1]=R.z; u[2]=R.c; u[3]=R.s; u[4]=R.hx; u[5]=R.hz; u[6]=INT.v0; u[7]=INT.v1; u[8]=amb[0]; u[9]=amb[1]; u[10]=amb[2]; u[11]=fs; u[12]=day[0]*1.6; u[13]=day[1]*1.6; u[14]=day[2]*1.6; u[15]=INT.yF;
  // the eye adapts: a room flooded by lamps and daylight is exposed down (never up) towards the same brightness as a softly lit one
  // and after dark a room with its lights off stays dark: no night lift, and the eye is kept down (a shut shop is lit by the street, not by day)
  const lum=L.avg*fs+(day[0]*.3+day[1]*.59+day[2]*.11)*2.25*L.day,norm=clamp(1.3/max(.05,lum),.38,1),off=S.night*sat((.5-lum)/.3); INT.norm=norm; INT.off=off;
  GFX.exposure=lerp(GFX.exposure,INT.ex*norm*(1+.25*S.night*(1-off))*(1-.35*off),INT.k);
  // see-through glass: a faint tint over what lies behind it, as bright as the room around it (both faces of a pane draw)
  if(INT.glass){ const g=clamp(.18+lum*.3,.1,.85),q=fxMesh(INT.glass,2,.82*g,.92*g,.95*g,.12); if(q) q.m.set(GLASS_M); }
  for(const f of INT.anim) try{ f(GAME.t,INT.ctx); }catch(e){ console.error(e); INT.anim=[]; break; } };

// ---------------------------------------------------------------- for testing: walk straight into any venue and look about
// INT.visit('cafe',{i:2,hour:13,floor:0,fl:3}) builds the i-th door of that venue (with at least fl floors) and puts you inside.
const visitDoors=(v,o)=>DOORS.filter(d=>{ const U=d.b.U[d.u]; return (v==='*'||U.venue===v)&&(U.full?d.b.fl:1)>=(o.fl||1)&&(!o.key||d.b.key===o.key)&&(o.lobby===undefined||!!U.lobby===!!o.lobby); });
// a fixed camera out in the street in front of a door, looking at the building (tests): o {i, dist, h, dx, th, fov, hour}
INT.front=(v,o={})=>{ const L=visitDoors(v,o); if(!L.length) return null; const d=L[((o.i||0)%L.length+L.length)%L.length],b=d.b; if(INT.on) dropInt(); if(o.hour!==undefined){ GAME.hour=o.hour; updateSky(GAME.hour); }
  const P=(a,h,z)=>{ const [wx,wz]=LW(b,a,z); return [wx,b.yg+h,wz]; },e=P(d.lx+(o.dx||0),o.h??1.7,b.hz+(o.dist??7)),t=P(d.lx,o.th??2.0,b.hz); PL.x=d.x; PL.z=d.z; PL.y=b.yg; PL.vx=PL.vz=0;
  CAMR.cut=()=>{ CAM.x=e[0]; CAM.y=e[1]; CAM.z=e[2]; CAM.tx=t[0]; CAM.ty=t[1]; CAM.tz=t[2]; CAM.fov=(o.fov||60)*D2R; CAM.roll=0; }; return {n:L.length,i:L.indexOf(d),kind:d.kind,name:doorName(d),D:b.D,fl:b.fl}; };
INT.visit=(v,o={})=>{ const L=visitDoors(v,o); if(!L.length) return null; const d=L[((o.i||0)%L.length+L.length)%L.length];
  if(o.hour!==undefined){ GAME.hour=o.hour; updateSky(GAME.hour); } INT.fade=null; GAME.hold=false; GFX.fade=1; CAMR.cut=null; if(INT.on) dropInt(); const nf=d.b.U[d.u].full?d.b.fl:1,f=clamp(o.floor||0,0,nf-1); mkInt(d,f); const c=INT.ctx;
  const u=f?c.uses.find(q=>q.tag==='dn'||q.tag==='lift'):null; if(u) placeIn(c,u.x,u.z+.15,0); else placeIn(c,d.lx,c.z1-.85,PI); INT.k=1;
  const r2=v=>+v.toFixed(2); return {n:L.length,i:L.indexOf(d),venue:c.venue,name:c.name,district:c.district,floor:f,floors:c.floors,W:r2(c.W),D:r2(c.D),x0:r2(c.x0),x1:r2(c.x1),z0:r2(c.z0),z1:r2(c.z1),H:c.H,core:c.core,ext:c.ext,doors:c.doors.map(q=>r2(q.lx)),
    rooms:c.rooms.map(r=>({id:r.id,name:r.name||'',x0:r2(r.x0),z0:r2(r.z0),x1:r2(r.x1),z1:r2(r.z1)})),items:c.items.length,npcs:c.npcs.length,uses:c.uses.map(q=>q.label),people:INT.peds.length,audit:c.audit(u?[u.x,u.z]:null)}; };
// a fixed camera at local (x,y,z) looking at local (tx,ty,tz); INT.shot() hands the camera back
INT.shot=(x,y,z,tx,ty,tz,fov=72)=>{ if(x===undefined||!INT.on){ CAMR.cut=null; CAMR.snap=true; return; } const c=INT.ctx,o=c.o,P=(a,h,b)=>{ const [wx,wz]=LW(o,a,b); return [wx,c.F.y+h,wz]; },e=P(x,y,z),t=P(tx,ty,tz);
  const L=len2(tx-x,tz-z)||1,[px,pz]=LW(o,x-(tx-x)/L*.6,z-(tz-z)/L*.6); PL.x=px; PL.z=pz; PL.y=c.F.y; PL.vx=PL.vz=0;
  CAMR.cut=()=>{ CAM.x=e[0]; CAM.y=e[1]; CAM.z=e[2]; CAM.tx=t[0]; CAM.ty=t[1]; CAM.tz=t[2]; CAM.fov=fov*D2R; CAM.roll=0; }; };
INT.audit=()=>INT.on&&INT.ctx?INT.ctx.audit():null;
// a text plan of the floor you are on, for tests. Back wall at the top, the street at the bottom, x grows to the right; one
// character per 0.2 m: ' ' wall, '.' floor you can walk to, ':' floor you cannot get to, '_' too near something to stand,
// a letter for a piece (the key is printed below), 'o' someone standing, 's' someone sitting or lying, '*' a use, '^' a seat
INT.plan=()=>{ if(!INT.on||!INT.ctx) return ''; const c=INT.ctx,{g,R}=c.reachAll(),S=g.S,rows=[],key=[],ch='abcdefghijkmnpqrtuvwxyzABCDEFGHJKLMNPQRTUVWXYZ0123456789',P=[];
  for(const it of c.items){ if(it.y>1.2) continue; const A=c.obbs(it); if(!A.length) continue; const l=ch[P.length%ch.length]; P.push({l,A}); key.push(`${l}=${it.kind} ${it.x.toFixed(1)},${it.z.toFixed(1)}`); }
  for(let j=0;j<g.nz;j++){ let row=''; for(let i=0;i<g.nx;i++){ const x=c.x0+(i+.5)*S,z=c.z0+(j+.5)*S,k=j*g.nx+i; let q=R[k]?'.':g.ok[k]?':':c.roomAt(x,z)?'_':' '; for(const p of P) if(p.A.some(A=>ptInObb(x,z,A,0))){ q=p.l; break; } row+=q; } rows.push(row); }
  const put=(x,z,s)=>{ const i=floor((x-c.x0)/S),j=floor((z-c.z0)/S); if(i<0||j<0||i>=g.nx||j>=g.nz) return; rows[j]=rows[j].slice(0,i)+s+rows[j].slice(i+1); };
  for(const u of c.uses) put(u.x,u.z,u.seat?'^':'*'); for(const n of c.npcs) put(n.x,n.z,n.pose==='sit'||n.pose==='lie'?'s':'o');
  return rows.join('\n')+'\n'+key.join('  ')+(c.cut&&c.cut.length?'\ntaken away to clear the way: '+c.cut.map(it=>`${it.kind} ${it.x.toFixed(1)},${it.z.toFixed(1)}`).join(', '):''); };

// a shop's own menu from the street (70_story.js), offered inside; a job taken indoors walks you out first
function shopMenu(k){ return ()=>{ const m=SHOPS[k].menu(); m.items=m.items.map(i=>i.job?{...i,act(){ UI.close(); const name=i.t; INT.exit(null,()=>{ const q=STORY.open(k).find(j=>j.name===name); if(q) STORY.start(q); }); }}:i); return m; }; }
function doorName(d){ const U=d.b.U[d.u],V=VEN[U.venue]; if(U.name) return titleCase(U.name); if(U.lobby&&VEN.lobby) return VEN.lobby.door(U); return V&&V.door||'the building'; }
// ---------------------------------------------------------------- a plain room for anything without a recipe
VEN.fallback={name:'',build(c){ const r=c.room(c.x0,c.z0,c.x1,c.z1,{floor:'plank',wall:'plaster'}); if(c.floors>1) c.way(); }};
