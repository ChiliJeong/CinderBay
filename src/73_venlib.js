// ============================================================ the venue toolkit
// Shared by the room recipes after this file (74_*.js and on): floor plans, the rooms most buildings have, people and
// what they say, things to buy. Everything takes the room's ctx (c) first; ctx is in 71_interiors.js, furniture in 72.
// A recipe:  VEN.key={name, ex (exposure, ~.8), hours(h,c)->open?, busy(h,c)->0..1, floorName(i,c), build(c)}.
// build(c) runs once per floor visited (c.floor, c.floors); it lays out rooms, furniture, people and things to use.

// ---------------------------------------------------------------- what people wear: ctx.npc({dress:'waiter'})
Object.assign(PEDLOOK,{
  waiter:()=>makeLook({top:0xf4f2ec,bot:0x1f1f22,shoe:0x111111,acc:0x1f1f22,wear:['trouser','waist','sleeve',R()<.5?'hairS':'bun']}),
  cook:()=>makeLook({top:0xf4f2ec,bot:0x3a3a3a,shoe:0x111111,acc:0xf4f2ec,wear:['trouser','sleeve',R()<.6?'cap':'hairS']}),
  clerk:()=>makeLook({top:pick([0xdfe8ee,0xf2efe6,0xe9dcc2,0xc9d6dc,0xd8c4c4],R),bot:pick([0x2e3440,0x3f5568,0x4a4136,0x2b2b2d],R),shoe:0x1b1817,wear:['trouser','sleeve',pick(['hairS','bun','hairL'],R)]}),
  guard:()=>makeLook({top:0x2b3136,bot:0x2b3136,shoe:0x111111,acc:0x23272b,wear:['trouser','sleeve','cap']}),
  mechanic:()=>{ const c=pick([0x2f5d8a,0x3a4a3a,0xc2452a,0x4a4c4d],R); return makeLook({top:c,bot:c,shoe:0x1b1817,wear:['trouser','sleeve',R()<.5?'cap':'hairS']}); },
  scrubs:()=>{ const c=pick([0x6fa59a,0x5d86a8,0x8fb8b4],R); return makeLook({top:c,bot:c,shoe:0xf4f4f0,wear:['trouser',R()<.5?'bun':'hairS']}); },
  teacher:()=>makeLook({top:pick([0x8a5a3a,0x6d7f4a,0x5a4a6a,0xb98a6a],R),bot:pick([0x4a4136,0x2e3440,0x6b5a45],R),wear:['trouser','jacket','sleeve',R()<.5?'hairS':'bun']}),
  cleaner:()=>makeLook({top:0xe6e2d8,bot:0x2e3440,acc:0x2f6f73,wear:['trouser','waist','sleeve','bun']}),   // a teal tabard over a pale top, like CIV.U.cleaner (the mustard one read as hi-vis)
  robe:()=>makeLook({top:0xf6f4ee,bot:0xf6f4ee,shoe:0xf6f4ee,wear:['sleeve','skirt',R()<.5?'bun':'hairS']}),
  gym:()=>makeLook({top:pick([0xc2452a,0x2f6f73,0x2b2b2d,0xd9a62e,0xf2efe6],R),bot:pick([0x1f1f22,0x2e3440,0x3f5568],R),shoe:0xe9e2d4,wear:[R()<.5?'hairS':'bun',R()<.5?'trouser':'skirt']}),
  old:()=>makeLook({hair:pick([0xc9b79a,0x8d8d8a,0xe6e2da],R),top:pick([0x8a5a3a,0x6d7f4a,0x9cb8b0,0xb98a6a,0x5a4a6a],R),bot:pick([0x4a4136,0x6b5a45,0x2e3440],R),wear:['trouser','sleeve','jacket',R()<.5?'hairS':'bun'],s:rr(.9,.97,R)}),
  tourist:()=>makeLook({top:pick([0xf2efe6,0xd9a62e,0x9cb8b0,0xc9502f],R),wear:[R()<.5?'trouser':'skirt','sunhat','shades',R()<.6?'pack':'hairS']}),
  student:()=>makeLook({wear:['trouser',R()<.5?'hairS':'hairL','pack',R()<.4?'beanie':'sleeve']}),
  pyjamas:()=>{ const c=pick([0x9cb8b0,0xd9c3a0,0x8a9ab0,0xe8b4b8],R); return makeLook({top:c,bot:c,shoe:pick([0x8a2f22,0x3d4d6a],R),wear:['trouser','sleeve',R()<.5?'hairS':'hairL']}); },
  patient:()=>makeLook({top:0xa9c4cf,bot:0xa9c4cf,shoe:0xe9e2d4,wear:['skirt',R()<.5?'hairS':'hairL']}),
  inmate:()=>makeLook({top:0xd2642a,bot:0xd2642a,shoe:0xe9e2d4,wear:['trouser','sleeve','hairS']}),
  banker:()=>makeLook({top:0x2b2b2d,bot:0x2b2b2d,shoe:0x111111,wear:['trouser','jacket','sleeve',R()<.6?'hairS':'bun']}),
  oilskin:()=>makeLook({top:0xd9a62e,bot:0xd9a62e,shoe:0x2b2b2d,wear:['trouser','sleeve',R()<.5?'beanie':'cap']}),
});

const VL={};

// ---------------------------------------------------------------- buying things
// a menu row that costs p, then runs fn (whatever fn returns is toasted)
VL.buy=(t,p,d,fn)=>({t,d,p:-p,act(){ price(p,()=>{ const s=fn?fn():''; if(s) UI.toast(s); UI.refresh(); }); }});
// food and drink: heals hp (100 at most). o: {spice: seconds of faster sprinting, armor: points, d: the description}
VL.food=(t,p,hp,msg,o={})=>VL.buy(t,p,o.d??(hp>=100?'Full health':hp>0?`+${hp} health`:''),()=>{ PL.hp=min(100,PL.hp+hp); if(o.spice) GAME.spice=max(GAME.spice||0,o.spice); if(o.armor) PL.armor=min(100,PL.armor+o.armor); return msg; });
// a free sip or snack heals a little, now and then: one clock for the whole island, so the next cooler or kettle (or walking out and back in) doesn't
// start it again. Gives back what it healed: 0 when you're already well or it's too soon (wait: seconds since the last free heal)
VL.freeHeal=(hp,wait=40)=>{ const t=GAME.t||0; if(PL.hp>=100||VL._fh!==undefined&&t>=VL._fh&&t-VL._fh<wait) return 0; VL._fh=t; const was=PL.hp; PL.hp=min(100,PL.hp+hp); return PL.hp-was; };
// a row that does something for nothing, and one that only tells you something (greyed out)
VL.free=(t,d,fn)=>({t,d,act(){ const s=fn?fn():''; if(s) UI.toast(s); UI.refresh(); }});
VL.info=(t,d)=>({t,d,off:true});
// a menu for ctx.use({menu}) or ctx.npc({menu}); sub and items may be functions (asked each time it opens)
VL.menu=(title,sub,items)=>()=>({title,sub:typeof sub==='function'?sub():sub,items:typeof items==='function'?items():items.slice()});
// things for sale that are only for show: rows [name, price, description, fn?]
VL.goods=rows=>rows.map(([t,p,d,f])=>VL.buy(t,p,d,f||(()=>pick(VL.BOUGHT,R))));
VL.BOUGHT=['Wrapped in yesterday’s paper','Yours now','It goes in a pocket. Somehow.','A bargain, they tell you','No receipt. This isn’t the mainland','You feel like a local'];

// ---------------------------------------------------------------- things to press E at
// each press says the next of `lines` (strings, or functions returning one). o: {who, r, sfx, act, ms}
// (lines go round in order from the first; a pool every venue shares, VL.SAY's WC basin or bathroom, starts anywhere in it instead)
VL.look=(c,x,z,label,lines,o={})=>{ let i=-1; return c.use(x,z,{label,r:o.r??1.2,it:o.it,act(){ if(o.sfx) sfx[o.sfx]?.(); if(o.act) o.act(); if(!lines||!lines.length) return; i=i<0&&VL.shared(lines)?INT.firstLine(lines):(i+1)%lines.length; const s=typeof lines[i]==='function'?lines[i]():lines[i]; if(s){ if(typeof s==='string') INT.said().add(s); UI.say(o.who||'',s,o.ms||3600); } }}); };
VL.shared=L=>Object.values(VL.SAY).includes(L);
// where you stand to use a piece: d metres out from its front
VL.front=(c,it,d=.45)=>c.at(it,0,(it.o.d??it.F.d??.5)/2+d);
// press E at a piece: o as for ctx.use (label, act, menu, r); returns the use
VL.on=(c,it,label,o={})=>{ if(!it) return null; const [x,z]=VL.front(c,it,o.d??.45); return c.use(x,z,{label,it,...o}); };
VL.lookAt=(c,it,label,lines,o={})=>{ if(!it) return null; const [x,z]=VL.front(c,it,o.d??.45); return VL.look(c,x,z,label,lines,{it,...o}); };
// let the player sit in the free seats of these pieces (seats someone already has are left alone); share 0..1 of them.
// Takes pieces, or what ctx.tableSet / ctx.deskSet / ctx.tables return.
VL.seats=(c,items,share=1,label)=>{ const L=[],out=[]; for(const q of [].concat(items)){ if(!q) continue; if(q.chairs) L.push(...q.chairs); else if(q.chair) L.push(q.chair); else if(q.seats) L.push(q); }
  for(const it of L){ if(!it) continue; it.seats.forEach((s,i)=>{ if(it.taken&&it.taken.has(i)) return; if(share<1&&c.rng()>share) return; out.push(c.seatUse(it,i,label)); }); } return out; };

// ---------------------------------------------------------------- people
// a free place to stand in a room (clear of furniture, doorways, the way in and other people), or null when full
VL.spot=(c,room,area)=>{ const r=c.R(room); if(!r) return null; const a=area||[r.x0+.5,r.z0+.5,r.x1-.5,r.z1-.5]; for(let k=0;k<60;k++){ const x=c.rr(a[0],a[2]),z=c.rr(a[1],a[3]); if(c.canStand(x,z)) return [x,z]; } return null; };
// a head count that follows the venue's busy(): about `base` people at its busiest
VL.count=(c,base)=>max(0,round(base*c.busy*c.rr(.75,1.25)));
// people standing about a room. o: ctx.npc options (or i=>options); they face o.yaw, else any way
VL.standers=(c,room,n,o={})=>{ const out=[]; for(let i=0;i<n;i++){ const p=VL.spot(c,room); if(!p) break; const q=typeof o==='function'?o(i):o; out.push(c.npc({role:'Customer',pose:'stand',yaw:c.rr(-PI,PI),...q,x:p[0],z:p[1]})); } return out; };
// people walking about a room
VL.walkers=(c,room,n,o={})=>{ const r=c.R(room),out=[]; for(let i=0;i<n;i++){ const p=VL.spot(c,room); if(!p) break; const q=typeof o==='function'?o(i):o; out.push(c.npc({role:'Customer',area:[r.x0+.6,r.z0+.6,r.x1-.6,r.z1-.6],...q,pose:'wander',x:p[0],z:p[1]})); } return out; };
// someone working behind a counter, bar, reception desk or display: stands behind it, facing over it
VL.behind=(c,it,o={})=>{ if(!it) return null; const d=it.o.d??it.F.d??.6,[x,z]=c.at(it,o.dx??0,-(d/2+(o.gap??.4))); if(!c.roomAt(x,z)) return null; return c.npc({role:'Staff',pose:'stand',...o,x,z,yaw:it.yaw}); };
// someone in a seat of a piece (a desk set's chair, a sofa...): VL.sitAt(c,deskSet,{role,dress,lines})
VL.sitAt=(c,set,o={},i=0)=>{ const ch=set&&(set.chair||set); if(!ch||!ch.seats||!ch.seats[i]||(ch.taken&&ch.taken.has(i))) return null; return c.sit(ch,i,o); };

// a shut door in a wall that you can knock on (other flats, offices, staff only...). The answers come through it.
// o: {kind, col, num, w, label ('Knock'), lines, who}. Returns the door, or null when the wall has no room for one
VL.door=(c,room,side,t,o={})=>{ const it=c.hang('walldoor',room,side,t,0,{kind:o.kind,col:o.col,num:o.num,w:o.w}); if(!it) return null; const w=o.w||(o.kind==='double'?1.6:.92),[x,z]=c.at(it,0,.5); c.occ.push({x,z,hx:w/2,hz:.45,yaw:it.yaw,it});
  const L=o.lines||VL.SAY.door; let i=floor(R()*L.length); c.use(x,z,{label:o.label||'Knock',r:1.1,act(){ sfx.thump(undefined,0,0,.25); i=(i+1)%L.length; const s=typeof L[i]==='function'?L[i]():L[i]; if(s) UI.say(o.who??'',s,3400); }}); return it; };

// ---------------------------------------------------------------- putting things where they go
// which wall a piece placed by against()/fit() stands against, and how far along it (t) a point is
VL.sideOf=it=>{ const y=angN(it.yaw); return abs(y)<.2?'back':abs(abs(y)-PI)<.2?'front':y>0?'left':'right'; };
VL.tOf=(c,room,side,x,z)=>{ const r=c.R(room); return side==='back'?(x-r.x0)/(r.x1-r.x0):side==='front'?(r.x1-x)/(r.x1-r.x0):side==='left'?(r.z1-z)/(r.z1-r.z0):(z-r.z0)/(r.z1-r.z0); };
VL.opp={back:'front',front:'back',left:'right',right:'left'};
// hang a flat piece on the wall behind a piece (a mirror over a basin, a picture over a bed, a board over a desk)
VL.above=(c,it,kind,y,o={})=>{ if(!it) return null; const r=c.roomAt(it.x,it.z); if(!r) return null; const s=VL.sideOf(it); return c.hang(kind,r.id,s,VL.tOf(c,r.id,s,it.x,it.z),y,o); };
// against the first wall spot where it fits: walls in order, and the t's to try along each (the middle first)
VL.wall=(c,kind,room,sides=['back','left','right','front'],o={},ts=[.5,.32,.68,.18,.82,.08,.92])=>{ for(const s of [].concat(sides)) for(const t of ts){ const it=c.fit(kind,room,s,t,o); if(it) return it; } return null; };
// into a corner. which: 'bl' = against the back wall at its left end, 'br', 'fl', 'fr'; or 'lb','lf','rb','rf' against a side wall
VL.corner=(c,kind,room,which='bl',o={})=>{ const F=FURN[kind]; if(!F) return null; const r=c.R(room),w=o.w??F.w??.5,e=WALL_T/2+.04,M={bl:['back',0],br:['back',1],fl:['front',1],fr:['front',0],lb:['left',1],lf:['left',0],rb:['right',0],rf:['right',1]}[which]; if(!M) return null;
  const L=M[0]==='back'||M[0]==='front'?r.x1-r.x0:r.z1-r.z0,t=(w/2+e)/L; return c.fit(kind,room,M[0],M[1]?1-t:t,o); };
VL.corners=(c,kind,room,o={},order=['bl','br','fl','fr','lb','rb','lf','rf'])=>{ for(const w of order){ const it=VL.corner(c,kind,room,w,o); if(it) return it; } return null; };
// the middle of a room for a piece facing yaw, nudged about if the middle is taken. o.dx/o.dz move the aim
VL.mid=(c,kind,room,yaw=0,o={})=>{ const r=c.R(room),cx=(r.x0+r.x1)/2+(o.dx||0),cz=(r.z0+r.z1)/2+(o.dz||0); for(const [a,b] of [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4],[.8,0],[-.8,0],[0,.8],[0,-.8],[.8,.8],[-.8,-.8]]){ const it=c.tryPut(kind,cx+a,cz+b,yaw,o); if(it) return it; } return null; };
// one table with its chairs as near the middle of a room (or o.area [x0,z0,x1,z1]) as it fits; o as for ctx.tableSet
VL.table=(c,room,o={})=>{ const r=c.R(room),a=o.area||[r.x0,r.z0,r.x1,r.z1],cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2,rd=!!o.round,w=o.w||(rd?.84:1.2),d=o.d||(rd?.84:.8),n=o.n??(rd?3:4),hx=rd?w/2+.62:w/2+(n>4?.62:.12),hz=rd?w/2+.62:d/2+.62;
  for(const [p,q] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3],[.6,0],[-.6,0],[0,.6],[0,-.6],[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6],[1,0],[-1,0],[0,1],[0,-1]]){ const x=cx+p,z=cz+q; if(c.fitsBox(x,z,hx,hz,o.yaw||0)) return c.tableSet(x,z,o); }
  // o.wide: then anywhere in the area, nearest its middle first (a long room whose middle is taken by a servery)
  if(o.wide){ const sw=abs(sin(o.yaw||0))>.5,ex=sw?hz:hx,ez=sw?hx:hz,P=[]; for(let x=a[0]+ex;x<=a[2]-ex+1e-6;x+=.2) for(let z=a[1]+ez;z<=a[3]-ez+1e-6;z+=.2) P.push([x,z]);
    P.sort((u,v)=>len2(u[0]-cx,u[1]-cz)-len2(v[0]-cx,v[1]-cz)); for(const [x,z] of P) if(c.fitsBox(x,z,hx,hz,o.yaw||0)) return c.tableSet(x,z,o); }
  return null; };
// a rug under the middle of a room (flat: nothing bumps into it)
VL.rug=(c,room,o={})=>{ const r=c.R(room),w=o.w??min(3,r.x1-r.x0-1.2),d=o.d??min(2.2,r.z1-r.z0-1.2); if(w<1||d<.8) return null; return c.put('rug',(r.x0+r.x1)/2+(o.dx||0),(r.z0+r.z1)/2+(o.dz||0),0,{w,d,col:o.col,p:o.p}); };

// ---------------------------------------------------------------- floor plans
// cut a..b into pieces of about `want` metres, moving each cut onto a facade bay line nearby (so partitions meet the
// outside wall between windows); no piece narrower than `min`. axis 'x' or 'z'. Returns the cuts, both ends included.
VL.cuts=(c,a,b,want,axis='x',min=2.3)=>{ const L=b-a; if(L<min*2) return [a,b]; let n=max(1,round(L/want)); while(n>1&&L/n<min) n--; const out=[a];
  for(let i=1;i<n;i++){ let v=a+L*i/n; const s=axis==='x'?c.snapX(v,.8):c.snapZ(v,.8); if(s-out[out.length-1]>=min&&b-s>=min) v=s; if(v-out[out.length-1]<min||b-v<min) continue; out.push(v); } out.push(b); return out; };
// a..b cut in proportion to a list of widths
VL.widths=(a,b,list)=>{ const S=list.reduce((p,q)=>p+q,0),out=[a]; let acc=0; for(let i=0;i<list.length-1;i++){ acc+=list[i]; out.push(a+(b-a)*acc/S); } out.push(b); return out; };
// change a room's looks after making it: VL.dress(c,id,{floor:'carpet',wall:'sage',name:'bedroom'})
VL.dress=(c,id,o)=>{ Object.assign(c.R(id),o); return id; };

// A shop unit: the shop floor at the front, a back room behind a staff door, and a WC off the back room when the unit is
// wide enough. o: {back: depth of the back room (about .28 of the depth), wc: false for none, door: 'left'|'right' (the
// staff door's end of the back wall), front, backRoom, wcRoom: room options}. Returns {front, back, wc} (back and wc are
// null in a unit too shallow for them). The staff door is ctx.links' last-but-one entry: VL.shop keeps it free.
VL.shop=(c,o={})=>{ const D=c.D,W=c.W,{x0,x1,z0,z1}=c; let bd=o.back??clamp(D*.28,2.4,4.2); if(D-bd<4.4) bd=0;
  const front=c.room(x0,bd?z0+bd:z0,x1,z1,{name:'shop',floor:'plank',wall:'plaster',...(o.front||{})}); if(!bd) return {front,back:null,wc:null,door:null};
  const zb=z0+bd,side=o.door||(c.chance(.5)?'left':'right'),ww=1.55,hasWc=o.wc!==false&&W>=4.6,BO={name:'back room',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.3},...(o.backRoom||{})};
  let wc=null,back; if(hasWc){ back=c.room(side==='left'?x0:x0+ww,z0,side==='left'?x1-ww:x1,zb,BO); wc=c.room(side==='left'?x1-ww:x0,z0,side==='left'?x1:x0+ww,zb,{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'soft',k:1.1,n:[1,1]},...(o.wcRoom||{})}); c.link(back,wc,{door:true,w:.8}); }
  else back=c.room(x0,z0,x1,zb,BO);
  const B=c.R(back),at=side==='left'?B.x0+.7:B.x1-.7; c.link(front,back,{at,door:true,w:.9}); return {front,back,wc,door:{x:at,z:zb,side}}; };

// The floor of a bigger building: a corridor across it in front of the stairs (or lift), rooms behind it left of the
// stairs, rooms in front of it, and on the ground floor an entrance from each street door to the corridor. Each room gets
// a door onto the corridor. o: {cw: corridor width (1.5), at: where it runs, as a share of the depth (.42), bw / fw:
// room widths wanted behind / in front (3.6 / 4.2), hall, room, entry: room options, doors: false for no door leaves,
// noBack / noFront: no rooms there (the corridor takes the space), rects: true to get the room rectangles back instead
// of rooms (make them yourself with VL.unit, or leave them shut with VL.shut)}.
// Returns {hall, stair, back:[ids or rects], front:[...], entry:[ids], zc, zf}: zc..zf is the corridor; stair is the
// stair (or lift) hall, null in a building with one floor.
VL.spine=(c,o={})=>{ const k=c.core,cw=o.cw??1.5,MIN=2.3,{x0,x1,z0,z1}=c,H={name:'hall',floor:'tile',wall:'plaster',...(o.hall||{})},RO=o.room||{},EO={...H,name:'entrance',...(o.entry||{})},dl=o.doors!==false;
  let zc=z0+c.D*(o.at??.42); if(!o.noFront) zc=min(zc,z1-cw-MIN); if(k) zc=max(zc,k.z1); if(!k&&(o.noBack||zc-z0<MIN)) zc=z0;
  let zf=zc+cw; const front=!o.noFront&&z1-zf>=MIN; if(!front) zf=z1;
  const out={hall:null,stair:null,back:[],front:[],entry:[],zc,zf},xb=k?k.x0:x1,backOK=!o.noBack&&zc-z0>=MIN&&xb-x0>=MIN;
  const mk=(a,b,za,zb,row)=>{ if(o.rects){ out[row].push([a,za,b,zb]); return; } const id=c.room(a,za,b,zb,{...RO}); out[row].push(id); c.link(id,out.hall,{door:dl}); };
  if(k) out.stair=c.room(backOK?k.x0:x0,z0,x1,zc,{...H,name:k.lift?'lift lobby':'stairs'});
  out.hall=c.room(x0,zc,x1,zf,H); if(out.stair!==null) c.open(out.stair,out.hall);
  if(backOK){ const xs=o.back?VL.widths(x0,xb,o.back):VL.cuts(c,x0,xb,o.bw??3.6,'x',MIN); for(let i=0;i<xs.length-1;i++) mk(xs[i],xs[i+1],z0,zc,'back'); }
  if(front){ let segs=[[x0,x1]]; const E=[];
    if(c.doors.length){ for(const d of [...c.doors].sort((p,q)=>p.lx-q.lx)){ const half=max(1.2,d.w/2+.65); let a=d.lx-half,b=d.lx+half; const sa=c.snapX(a,.7),sb=c.snapX(b,.7); if(d.lx-sa>=d.w/2+.45) a=sa; if(sb-d.lx>=d.w/2+.45) b=sb;
        a=max(x0,a); b=min(x1,b); if(a-x0<MIN) a=x0; if(x1-b<MIN) b=x1; const L=E[E.length-1]; if(L&&a-L[1]<MIN) L[1]=max(L[1],b); else E.push([a,b]); }
      segs=[]; let a=x0; for(const e of E){ if(e[0]-a>.01) segs.push([a,e[0]]); a=e[1]; } if(x1-a>.01) segs.push([a,x1]);
      for(const e of E){ const id=c.room(e[0],zf,e[1],z1,EO); out.entry.push(id); c.open(id,out.hall); } }
    for(const [a,b] of segs){ const xs=o.front&&!E.length?VL.widths(a,b,o.front):VL.cuts(c,a,b,o.fw??4.2,'x',MIN); for(let i=0;i<xs.length-1;i++) mk(xs[i],xs[i+1],zf,z1,'front'); } }
  return out; };
// make a room of a rect from spine({rects:true}) with a door onto the hall (o: room options, plus door: false, at)
VL.unit=(c,hall,rect,o={})=>{ const {door,at,...ro}=o,id=c.room(rect[0],rect[1],rect[2],rect[3],ro); c.link(id,hall,{door:door!==false,at}); return id; };
// leave a rect from spine({rects:true}) shut: a door onto the hall at its middle that you can knock on (o as for VL.door)
VL.shut=(c,hall,rect,o={})=>{ const h=c.R(hall),side=rect[1]>=h.z1-.01?'front':'back',x=(rect[0]+rect[2])/2+(o.dx||0); let it=VL.door(c,hall,side,VL.tOf(c,hall,side,x,side==='back'?h.z0:h.z1),o);
  for(const dx of [.6,-.6,1.2,-1.2]) if(!it&&rect[2]-rect[0]>2.6) it=VL.door(c,hall,side,VL.tOf(c,hall,side,x+dx,side==='back'?h.z0:h.z1),o); return it; };
// one big space with a small room carved out of a corner: which 'bl','br','fl','fr' (back-left...), w x d metres. The rest
// is two rooms with no wall between them, so it reads as one L-shaped room. area: [x0,z0,x1,z1] (the whole floor).
// Returns {nook, beside, rest} — the nook has no doorway yet: ctx.link it to beside or rest.
VL.carve=(c,which,w,d,mo={},no={},area)=>{ const [X0,Z0,X1,Z1]=area||[c.x0,c.z0,c.x1,c.z1],L=which[1]==='l',B=which[0]==='b',nx0=L?X0:X1-w,nx1=L?X0+w:X1,nz0=B?Z0:Z1-d,nz1=B?Z0+d:Z1;
  const nook=c.room(nx0,nz0,nx1,nz1,no),beside=c.room(L?nx1:X0,nz0,L?X1:nx0,nz1,mo),rest=c.room(X0,B?nz1:Z0,X1,B?Z1:nz0,mo); c.open(beside,rest); return {nook,beside,rest}; };

// A home in a rect that touches the hall on its front or back side (from spine({rects:true})): a living room with a
// kitchen corner, a bathroom and, when there is room, a bedroom; its front door opens off the hall. Furnished, with the
// people who live there. o: {who: ctx.npc options for the residents, n: how many live there, lines, kid}.
// Returns {living, bed, bath} (bed is null in a studio, where the bed goes in the living room).
VL.flat=(c,hall,rect,o={})=>{ const h=c.R(hall),[X0,Z0,X1,Z1]=rect,W=X1-X0,D=Z1-Z0,front=Z0>=h.z1-.01,wr=clamp(W*.42,2.5,3.6),bd=min(2.2,D*.45),flr=o.floor||c.pick(['plank','oak','plank','dark']),wl=o.wall||c.pick(['plaster','cream','sage','sky','butter','rose','white']);
  let living,bed=null,bath=null,door; const RL={name:'living room',floor:flr,wall:wl,light:{kind:c.pick(['pendant','globe','bulb']),col:'warm',k:1.3}};
  if(W>=5.2&&D>=4.4){ // a column for the bathroom (by the hall) and the bedroom; the living room takes the rest
    const right=c.chance(.5),cx0=right?X1-wr:X0,cx1=right?X1:X0+wr,lx0=right?X0:X0+wr,lx1=right?X1-wr:X1;
    living=c.room(lx0,Z0,lx1,Z1,RL);
    bath=c.room(cx0,front?Z0:Z1-bd,cx1,front?Z0+bd:Z1,{name:'bathroom',floor:'tile',wall:c.pick(['white','mint','sky']),light:{kind:'bulb',col:'neutral',k:1.2,n:[1,1]}});
    bed=c.room(cx0,front?Z0+bd:Z0,cx1,front?Z1:Z1-bd,{name:'bedroom',floor:flr,wall:c.pick(['plaster','cream','sky','rose','sage']),light:{kind:'pendant',col:'warm',k:1.1,n:[1,1]}});
    c.link(living,bath,{door:true,w:.8,at:front?Z0:Z1}); c.link(living,bed,{door:true,w:.85,at:front?Z1:Z0}); door=living; }
  else if(D>=4.8&&W>=3.4){ // a studio with a shower room in the corner by the hall (the hall side of a front rect is its back)
    const right=c.chance(.5),wh=front?(right?'br':'bl'):(right?'fr':'fl'),cv=VL.carve(c,wh,1.7,2.0,RL,{name:'shower room',floor:'tile',wall:'white',light:{kind:'bulb',col:'neutral',k:1.1,n:[1,1]}},rect);
    bath=cv.nook; living=cv.rest; door=cv.beside; c.link(bath,cv.beside,{door:true,w:.75,at:wh[0]==='b'?Z0+2.0:Z1-2.0}); } // its door at the end away from the hall
  else door=living=c.room(X0,Z0,X1,Z1,RL);
  c.link(door,hall,{door:true});
  // furnish
  // the bed (in a studio) and the sofa want the longest clear walls; the kitchen corner makes do with what is left (it can shrink)
  if(bed!==null) VL.bedroom(c,bed,{who:o.who&&{...o.who,lines:o.who.sleepLines||(o.kid?VL.SAY.sleepyKid:VL.SAY.sleepy)},kid:o.kid}); else VL.wall(c,'bed',living,['back','left','right','front'],{w:1.3},[.15,.85,.5]);
  VL.living(c,living,{who:o.who,lines:o.lines,mid:()=>{ if(!VL.kitchen(c,living,{small:true}).units&&door!==living) VL.kitchen(c,door,{small:true,table:false}); }});
  if(bath!==null) VL.bath(c,bath,{shower:c.chance(.5)}); VL.decor(c,living,{n:c.ri(1,3)});
  return {living,bed,bath}; };

// ---------------------------------------------------------------- the rooms most buildings have
// a WC: toilet, basin and a mirror over it
// fixtures for a small room, trying the pieces in several orders and keeping the fullest layout (each piece scores its
// weight). P: {name: [weight, ()=>piece or null]}, orders: lists of names. Returns {name: piece}
VL.fixtures=(c,P,orders)=>{ let best=null,top=0; for(const k in P) top+=P[k][0];
  for(const ord of orders){ const got={}; for(const k of ord){ const it=P[k][1](); if(it) got[k]=it; } const sc=Object.keys(got).reduce((a,k)=>a+P[k][0],0);
    if(!best||sc>best.sc) best={sc,specs:Object.entries(got).map(([k,it])=>[k,it.kind,it.x,it.z,it.yaw,it.o])}; for(const it of Object.values(got).reverse()) c.drop(it); if(sc>=top) break; }
  const got={}; if(best) for(const [k,kind,x,z,yaw,o] of best.specs) got[k]=c.put(kind,x,z,yaw,o); return got; };
VL.wc=(c,room,o={})=>{ const P={toilet:[8,()=>VL.wall(c,'toilet',room,['back','right','left','front'],{},[.5,.3,.7,.15,.85])],basin:[4,()=>VL.wall(c,'basin',room,['left','right','front','back'],{},[.5,.3,.7,.15,.85])]};
  const g=VL.fixtures(c,P,[['toilet','basin'],['basin','toilet']]);
  // no wall for the basin: try it at finer spots, then the toilet into a corner to make room, else the toilet goes back where it was
  if(g.toilet&&!g.basin){ const TS=[.62,.38,.58,.42,.66,.34,.7,.3,.75,.25,.8,.2,.92,.08],bas=()=>VL.wall(c,'basin',room,['left','right','front','back'],{},TS); let b=bas();
    if(!b){ const t0=g.toilet,keep=[t0.x,t0.z,t0.yaw,t0.o]; c.drop(t0); g.toilet=null;
      for(const s of ['back','left','right']){ for(const t of [.8,.2,.75,.25]){ const t1=c.fit('toilet',room,s,t,{}); if(!t1) continue; b=bas(); if(b){ g.toilet=t1; break; } c.drop(t1); } if(b) break; }
      if(!g.toilet) g.toilet=c.put('toilet',keep[0],keep[1],keep[2],keep[3]); }
    if(b) g.basin=b; }
  const t=g.toilet||null,b=g.basin||null; if(b) VL.above(c,b,'mirror',1.15,{w:.5,h:.6});
  if(o.lines!==false) VL.lookAt(c,b||t,b?'Wash your hands':'Look around',b?VL.SAY.wc:VL.SAY.loo); return {toilet:t,basin:b}; };
// a bathroom: a bath in a corner if there is room (else a shower), toilet, basin and mirror, a radiator
VL.bath=(c,room,o={})=>{ const r=c.R(room),big=min(r.x1-r.x0,r.z1-r.z0)>=1.9&&max(r.x1-r.x0,r.z1-r.z0)>=2.5,tubs=big&&!o.shower;
  const P={toilet:[8,()=>VL.wall(c,'toilet',room,['back','right','left','front'],{},[.5,.3,.7,.15,.85])],basin:[4,()=>VL.wall(c,'basin',room,['left','right','front','back'],{},[.5,.3,.7,.15,.85])],
    tub:[3,()=>(tubs&&VL.corners(c,'bath',room,{keep:true},['bl','br','fl','fr','lb','rb']))||VL.corners(c,'shower',room,{keep:true},['bl','br','fl','fr'])]};
  const g=VL.fixtures(c,P,[['tub','toilet','basin'],['toilet','tub','basin'],['toilet','basin','tub']]),tub=g.tub||null,t=g.toilet||null,b=g.basin||null; if(b) VL.above(c,b,'mirror',1.15,{w:.5,h:.6});
  VL.wall(c,'radiator',room,['left','right','back','front'],{w:.5},[.5,.3,.7]); if(o.use!==false) VL.lookAt(c,b||tub||t,typeof o.use==='string'?o.use:b?'Wash your face':'Look around',o.lines||VL.SAY.bath); return {tub,toilet:t,basin:b}; };
// a bedroom: a bed with its head to a wall and a nightstand each side, a wardrobe, maybe a dresser, a rug, a picture,
// and at night (sometimes) someone asleep. o: {single, sleeper: chance (0..1), who: ctx.npc options for them, kid}
VL.bedroom=(c,room,o={})=>{ const r=c.R(room),narrow=min(r.x1-r.x0,r.z1-r.z0)<2.7,w=o.single||o.kid||narrow?.95:1.5,bed=VL.wall(c,'bed',room,['back','left','right','front'],{w},[.5,.4,.6,.3,.7,.2,.8]);
  if(bed){ for(const s of [-1,1]){ const [x,z]=c.at(bed,s*(w/2+.3),-2.08/2+.22); c.tryPut('nightstand',x,z,bed.yaw,{lamp:s<0||w>1}); } VL.above(c,bed,'picture',1.35,{w:min(1,w*.7),h:.5}); const [rx,rz]=c.at(bed,0,.6); c.put('rug',rx,rz,bed.yaw,{w:w+.8,d:1.5});
    if(c.night&&c.chance(o.sleeper??.65)) c.sit(bed,0,{role:o.kid?'Kid':'Resident',dress:o.kid?'kid':'pyjamas',lines:o.kid?VL.SAY.sleepyKid:VL.SAY.sleepy,...(o.who||{}),pose:'lie'}); else VL.seats(c,bed,1,'Lie down'); }
  VL.wall(c,'wardrobe',room,['left','right','back','front']); if(!narrow&&c.chance(.6)) VL.wall(c,'dresser',room,['left','right','front','back'],{mirror:true}); if(c.chance(.4)) VL.corners(c,'plant',room);
  return {bed}; };
// a living room: a sofa against a wall with a coffee table before it, the television facing it, an armchair, a rug,
// a bookcase or plant, a lamp, and whoever is in. o: {people: how many sit about, who: their ctx.npc options, lines,
// mid: a function run once the sofa and television are down, before the armchair, shelves and lamps (a kitchen corner, say)}
VL.living=(c,room,o={})=>{ const r=c.R(room),span=max(r.x1-r.x0,r.z1-r.z0),col=c.pick([FM.navy,FM.green,FM.mustard,FM.rose,FM.plum,FM.teal,FM.olive]); let tv=null,arm=null,sofa=null,first=null;
  // the sofa against a wall and the television on the wall it faces: try the pairs in turn; failing that, the first sofa that fitted
  const tvOn=(s,t)=>c.fit('tvunit',room,s,t)||c.fit('tvunit',room,s,t+.18)||c.fit('tvunit',room,s,t-.18)||c.hang('tvwall',room,s,t,1.2,{w:1.0})||c.hang('tvwall',room,s,t+.2,1.2,{w:1.0})||c.hang('tvwall',room,s,t-.2,1.2,{w:1.0});
  find: for(const n of span>4.2?[3,2]:[2]) for(const s of ['back','left','right','front']) for(const t of [.5,.4,.6,.3,.7,.2,.8]){ const so=c.fit('sofa',room,s,t,{n,col}); if(!so) continue;
    const tt=1-VL.tOf(c,room,s,so.x,so.z),tvp=tvOn(VL.opp[s],tt); if(tvp){ sofa=so; tv=tvp; break find; } if(!first) first=[n,s,t]; c.drop(so); }
  if(!sofa&&first) sofa=c.fit('sofa',room,first[1],first[2],{n:first[0],col});
  if(sofa){ const n=sofa.o.n||3,[tx,tz]=c.at(sofa,0,1.12); c.tryPut('coffeetable',tx,tz,sofa.yaw,{w:min(1.1,n*.42),into:sofa});
    const [rx,rz]=c.at(sofa,0,1.05); c.put('rug',rx,rz,sofa.yaw,{w:min(2.6,n*.62+.8),d:1.7}); }
  if(o.mid) o.mid(); // e.g. a kitchen corner: before the armchair, shelves and lamps take the walls
  if(sofa){ const n=sofa.o.n||3; for(const sd of [1,-1]){ const [ax,az]=c.at(sofa,sd*(n*.31+.72),.95); arm=c.tryPut('armchair',ax,az,sofa.yaw-sd*1.22,{col:c.pick([FM.green,FM.leather,FM.mustard,FM.navy])}); if(arm) break; } }
  if(!arm&&c.chance(.6)) arm=VL.corner(c,'armchair',room,c.pick(['bl','br','fl','fr']),{col:c.pick([FM.green,FM.leather,FM.mustard,FM.navy])});
  if(c.chance(.6)) VL.wall(c,'bookcase',room,['left','right','back','front'],{},[.2,.8,.5]); VL.corners(c,'lamp',room,{},['br','bl','fr','fl']); if(c.chance(.6)) VL.corners(c,c.chance(.5)?'plant':'bigplant',room);
  const n=o.people??(c.night?(c.chance(.3)?1:0):c.ri(0,2)),seats=[sofa,arm].filter(Boolean); let sat=0; for(const it of seats) for(let i=0;i<it.seats.length&&sat<n;i++){ if(c.chance(.5)&&it===sofa&&i===0) continue; if(VL.sitAt(c,it,{role:'Resident',lines:o.lines||VL.SAY.resident,...(o.who||{})},i)) sat++; }
  VL.seats(c,seats); return {sofa,tv,arm}; };
// a kitchen: units along the longest free wall (sink, hob, wall cupboards), the fridge beside them, a table if there is
// room. o: {small: a kitchen corner in a bigger room (no table unless roomy), table: false, n: chairs}
VL.kitchen=(c,room,o={})=>{ const r=c.R(room),rw=r.x1-r.x0,rd=r.z1-r.z0; let k=null,fr=null;
  for(const [s,L] of [['back',rw],['left',rd],['right',rd],['front',rw]].sort((a,b)=>b[1]-a[1])){ const w=round(min(o.small?2.4:3.2,L-1.5)*5)/5; if(w<1.2) continue; k=VL.wall(c,'kitchen',room,[s],{w,sink:true,hob:true,upper:true,h:2.2},[.5,.35,.65,.2,.8]); if(k) break; }
  // no wall clear of windows for the cupboards: units without them; then shorter runs anywhere they go
  if(!k) for(const [s,L] of [['back',rw],['left',rd],['right',rd],['front',rw]].sort((a,b)=>b[1]-a[1])){ const w=round(min(o.small?2.4:3.2,L-1.5)*5)/5; if(w<1.2) continue; k=VL.wall(c,'kitchen',room,[s],{w,sink:true,hob:true},[.5,.35,.65,.2,.8]); if(k) break; }
  if(!k) for(const w of [1.8,1.2]){ k=VL.wall(c,'kitchen',room,['back','left','right','front'],{w,sink:true,hob:true},[.5,.3,.7,.15,.85,.05,.95]); if(k) break; }
  if(k){ const w=k.o.w; for(const sd of [1,-1]){ const [x,z]=c.at(k,sd*(w/2+.34),.02); fr=c.tryPut('fridge',x,z,k.yaw); if(fr) break; } }
  let t=null; if(o.table!==false&&(!o.small||rw*rd>18)) t=VL.table(c,room,{w:.9,d:.75,n:o.n??(rw*rd>14?4:2),chair:'dining',col:FM.pale});
  return {units:k,fridge:fr,table:t}; };
// desks in back-to-back pairs filling a room (or o.area), each with its chair; some taken by people at work.
// o: {share of desks with someone at them (.6), who: ctx.npc options (default a clerk), lines, w,d: desk size, single: rows not pairs}
VL.desks=(c,room,o={})=>{ const r=c.R(room),a=o.area||[r.x0+.4,r.z0+.4,r.x1-.4,r.z1-.4],w=o.w||1.4,d=o.d||.7,pair=!o.single,bx=w/2+.08,bz=pair?d+.88:d/2+.88,sx=w+1.2,sz=pair?2*d+2.0:d+1.5,out=[];
  const nx=max(1,floor((a[2]-a[0]+1.1)/sx)),nz=max(1,floor((a[3]-a[1]+.3)/sz));
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const x=a[0]+(a[2]-a[0])*(i+.5)/nx,z=a[1]+(a[3]-a[1])*(j+.5)/nz; if(!c.fitsBox(x,z,bx,bz,0)) continue;
    const sets=pair?[c.deskSet(x,z-d/2,PI,{w,d,...(o.desk||{})}),c.deskSet(x,z+d/2,0,{w,d,...(o.desk||{})})]:[c.deskSet(x,z,PI,{w,d,...(o.desk||{})})];
    for(const s of sets){ out.push(s); if(c.rng()<(o.share??.6)*c.busy) VL.sitAt(c,s,{role:'Clerk',dress:'clerk',lines:o.lines||VL.SAY.worker,...(o.who||{})}); } }
  VL.seats(c,out,.5); return out; };
// a storeroom: shelving along the walls, boxes and crates on the floor. o: {goods: what is on the shelves, crates: how many}
VL.store=(c,room,o={})=>{ const out=[]; for(const s of ['back','left','right','front']) out.push(...c.along('shelf',room,s,{gap:.05,max:o.max??4},{w:1.2,d:.45,h:min(2.1,c.H-.3),goods:o.goods,col:o.col||FM.steel}));
  const n=o.crates??c.ri(1,3); for(let i=0;i<n;i++){ const p=VL.spot(c,room); if(!p) break; c.tryPut(c.chance(.7)?'crate':'barrel',p[0],p[1],c.rr(-.3,.3),{s:c.rr(.7,1)}); } return out; };
// a few things on the walls (pictures, a clock) and a plant in a free corner. o: {n, hang: kinds to hang, plant: false, opts}
VL.decor=(c,room,o={})=>{ const kinds=o.hang||['picture','picture','picture','clock'],S=['back','left','right','front']; let n=o.n??c.ri(1,3),k=0;
  while(n>0&&k++<18){ const kind=c.pick(kinds),h=(o.opts&&o.opts.h)||FURN[kind].h||.5,y=kind==='clock'?min(2.05,c.H-h-.3):c.rr(1.35,1.6); if(c.hang(kind,room,c.pick(S),c.rr(.12,.88),min(y,c.H-h-.25),o.opts||{})) n--; }
  if(o.plant!==false&&c.chance(o.plantP??.6)) VL.corners(c,c.chance(.5)?'plant':'bigplant',room); };

// ---------------------------------------------------------------- opening hours and crowds
// VEN.hours: VL.open(8,18) is open 8:00 to 18:00; VL.open(18,3) runs past midnight
VL.open=(a,b)=>h=>a<b?h>=a&&h<b:h>=a||h<b;
// VEN.busy curves, 0..1 by the hour
const hrD=(h,p)=>{ const d=abs(h-p)%24; return min(d,24-d); };
VL.busy={ meals:h=>.2+.8*max(exp(-(hrD(h,13)**2)/2.2),exp(-(hrD(h,20)**2)/3)), cafe:h=>h<6.5||h>21?.1:.35+.65*max(exp(-(hrD(h,8.5)**2)/2),exp(-(hrD(h,15.5)**2)/5)),
  night:h=>.12+.9*exp(-(hrD(h,23)**2)/9), shop:h=>h>=9&&h<18?.9:h>=8&&h<20?.45:.1, office:h=>h>=9&&h<17.5?1:h>=7.5&&h<19?.35:.05, always:()=>1 };

// ---------------------------------------------------------------- what people say (venue recipes add their own)
VL.SAY={
  customer:['I’m only looking. I’ve been only looking for an hour.','Is it always this quiet, or did someone die?','They had it in blue last week. I should have bought it in blue.','Don’t mind me. I’m waiting for the rain to make up its mind.',
    'Prices on this island go up like the tide. At least the tide comes back down.','I come here for the chairs, mostly.','If you find the cheap ones, don’t tell anyone. Tell me.','I’m told the owner is lovely. I’ve only met the owner’s dog.',
    'My cousin says this place used to be a chandlery. My cousin says a lot of things.','Excuse me, do you work here? No? Then you’re in my light.'],
  staff:['Be right with you. Define “right”.','If it’s not on the shelf, we haven’t got it. If it is on the shelf, we might still not have it.','The card machine’s been down since the war. Which war, I couldn’t say.',
    'I’m on my break. It’s a long break. It’s my whole shift.','We close at six. Or when the boss’s ferry goes. Whichever’s first.','Anything you break, you’ve bought. Anything you buy, I’d rather you didn’t break.',
    'Can I help you, or are you just being near me?','The till sticks. Hit it gently. No, gently.'],
  resident:['If you’re here about the noise, it’s the pipes. The pipes play the trombone.','The landlord said he’d fix the lift in spring. He didn’t say which spring.','I’ve lived here thirty years. The wallpaper’s lived here forty.',
    'Shoes off. That’s not a rule, I just don’t trust yours.','Kettle’s on. It’s always on. It’s that kind of kettle.','If you see my cat, no you didn’t.','The view’s lovely. Of the building opposite. Their view is of me.',
    'Wrong flat, love. Unless you’ve brought biscuits.'],
  sleepy:['Mm. Five more minutes. Or hours.','Whoever you are, you’re a dream. Go away, dream.','Is it morning? Don’t answer that.','No, I’m awake. I’m resting my eyes. Loudly.','If that’s the landlord, I’ve paid. In spirit.'],
  sleepyKid:['Mmf. Is it Christmas?','Not school. Not yet. Not ever.','(The child turns over and mumbles something about dinosaurs.)','I wasn’t asleep. I was guarding.','Is it the morning? Has the volcano gone off? Can I see?'],
  kid:['Are you a pirate? You look like a pirate. A tired one.','Mum says not to talk to strangers. You’re very strange.','I can whistle. Don’t ask me to, I’ll never stop.','I’m not bored. I’m resting my fun.','Have you got a car? Is it fast? Is it stolen?'],
  waiting:['I’ve been waiting so long I’ve made friends with the plant.','They called forty. I’m ninety-one. I’ve brought a sandwich.','Don’t sit there. That chair bites.','The magazines are from before the bridge was built.','If they call “Hollis”, that’s me. If they call anyone else, wake me.'],
  worker:['I’m in a meeting. This is the meeting.','The printer jammed again. I think it does it on purpose now.','We’re paperless. That’s why there’s all this paper.','If you’re from accounts, I’m not here.',
    'Synergy. Don’t ask me what it means, it’s on the poster.','The coffee here is a crime. Don’t tell the wardens.','My manager said “circle back”. I’ve been circling for a week.'],
  old:['In my day the ferry was a rowing boat and you rowed it yourself.','Speak up, dear. Not that loud.','I’ve outlived three of these chairs.','Young people. Always walking about. Indoors!'],
  tourist:['Is this the way to the lighthouse? Everyone keeps pointing up.','We came for the volcano. Nobody said it would be so warm.','Excuse me, which one of these is the famous one?'],
  door:['Nobody’s home! …That was a recording.','Go away, I’m in the bath.','If you’re the plumber, you’re late. If you’re not, also late.','(A dog barks. Then, quieter, a man barks.)','We gave at the office.','Is that you, Dennis? It had better not be you, Dennis.',
    '(Someone turns the radio up.)','Leave it on the mat!','I can see you through the peephole. You need a haircut.','(Footsteps come to the door, think about it, and go away again.)'],
  loo:['A toilet, a cistern and a hook on the door. That is the whole room, and the room knows it.','There is no basin in here. There is, however, a framed instruction to use one.','The cistern refills with the patience of the sea.',
    'The flush wants a firm hand and a little faith.','A spare roll sits on the cistern, wearing a knitted lady.','Someone has left a newspaper in here, folded at the crossword. Seven across is still blank.'],
  wc:['You wash your hands. Somebody has to.','The soap has a hair on it. It is not your hair.','The mirror is honest. Too honest.','The hand dryer roars, achieves nothing, and stops.',
    'The tap runs hot, then cold, then makes a noise like a ferry horn.','The soap dispenser gives you one drop and a sigh.','The paper towels have run out. There is a note to say the paper towels have run out.',
    'A sign over the basin says “Now wash your hands”. Somebody has added “and your conscience” in biro.','The cleaning rota on the back of the door was last signed in March. It doesn’t say which year.',
    'The air freshener is called “Ocean Breeze”. It has never met an ocean.','You dry your hands on your trousers, the way your father taught you.','The extractor fan hums the same three notes over and over. You will be humming them all day.',
    'The plug has gone and the overflow gurgles at you. You make it quick.','Cold water only. Bracing, the sign says. The sign is lying.'],
  bath:['You splash some water on your face. Bracing.','Three toothbrushes, four people. Don’t think about it.',
    'The hot tap says C. The cold tap also says C. Good luck.','A rubber duck on the edge of the bath, watching. Always watching.','The bath mat is damp. It has always been damp. It will be damp when the sea runs dry.',
    'Someone has squeezed the toothpaste from the middle. There will be words about this.','Every bottle on the shelf is nearly empty, and nobody will be the one to throw it out.',
    'The towel on the rail is dry on one side. Which side is anyone’s guess.','The mirror steams up as you look in it, which is kind of it.',
    'A spider lives in the corner by the bath. It has been given a name. The name is Norman.','The radiator is either stone cold or the surface of the sun. There is nothing in between.',
    'The plug is on a little chain, and the chain is shorter than the way to the plughole.','A cup on the basin holds the toothbrushes, a comb and, for some reason, a fork.'],
};
VL.lines=(...keys)=>keys.flatMap(k=>VL.SAY[k]||[]);
