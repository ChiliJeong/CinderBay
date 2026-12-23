// ============================================================ the way up from the street to the floors above the shops
// A row of shops with floors above gives those floors a street door of their own (lobbyBays in 22_buildings.js, planDoors
// in 71_interiors.js): one or two bays at an end of the row. Its ground floor is this narrow hall; the floors above are the
// building's own recipe (flats, offices or apartments), reached by the stairs or the lift at the back.

const LOB={
  // the names on the brass plates and the doorbells
  surnames:['Abernathy','Pike','Halvard','Okafor','Marchetti','Szabo','Lindqvist','Duarte','Fennimore','Quayle','Barros','Nakamura','Holt','Ferreira','Moss','Varga','Achterberg','Kowalczyk','Dunmore','Salt'],
  firms:['Halvard & Pike, Loss Adjusters','Quayle Maritime Insurance','The Cinder Bay Gazette (Classifieds)','Dunmore Holdings','Moss & Moss, Solicitors','Okafor Accountancy','Salt Shipping Agents','Bay Area Debt Recovery','Fennimore Translation Services','Marchetti Import–Export','Lindqvist Dental Laboratory','The Harbour Board (Sub-Committee)','Achterberg Patents','Barros Travel','Varga Private Enquiries','Kowalczyk Architects','Holt Temps','Duarte Wedding Photography','Nakamura Logistics','Ferreira Pest Control'],
  notices:['“Whoever keeps taking the parcels: we know it’s you. We have always known.”','“Bins go out on Thursday. Not Wednesday. Not “when the mood takes you”. Thursday.”','“FOUND: a set of keys on a ring with a small plastic lobster. Ask at number 2.”','“The stairs are not a gym. Please stop running up them at six in the morning. Love, the second floor.”',
    '“Residents’ meeting Tuesday, 7pm, in the hall. Biscuits will be provided if somebody brings biscuits.”','“Will the owner of the bicycle in the hall please remove it. It has been here since spring. Spring of which year.”','“Damp in flat 3? Damp in flat 4? Damp everywhere? Yes. The landlord is aware.”','“Piano lessons, very reasonable rates. Ask for Marguerite. Do not ask the neighbours about Marguerite.”'],
  officeNotices:['“The lift is serviced every second Tuesday. It knows when it is Tuesday.”','“Deliveries for the third floor: leave them with the desk. Not ON the desk.”','“Fire drill on Friday. You will be told it is a drill. It will be a drill. Probably.”','“Lost property: one umbrella, one umbrella, one umbrella, a single brogue.”'],
  buzz:['A crackle. “If it’s about the bins, I’ve already spoken to the council.”','A long pause, then a sigh, then nothing at all.','“Not today, thank you.” Click.','A child’s voice: “Mum says she’s not in.”','“Is that the pizza? It’s not the pizza, is it.”','Somebody upstairs is clearly standing at the window, deciding about you.','A dog answers. You get the gist.','“Come up, come up — oh. No. Sorry. Wrong person.”'],
  officeBuzz:['“Reception. We don’t have a reception. Who is this?”','A tinny jingle plays for a while and then stops, as if embarrassed.','“If you are the courier, the third floor would like a word.”','“We are closed for a staff training day. The training is about doorbells.”'],
  post:['Number 3’s box has a dent in it the exact shape of a boot. Number 3 has feelings about the post.','One box has a sign: “NO JUNK MAIL. NO FREE PAPERS. NO.”','A postcard is wedged half out of a slot: “Weather lovely. Wish you were someone else.”','Somebody has taped over their slot entirely. Somebody is hiding.','Letters for a Mr Dunmore, who moved out years ago. Somebody stacks them neatly, in case he ever comes back for them.'],
  // the posher block over the shops: the same three things, said in a quieter voice
  poshNotices:['“Residents are reminded that the roof garden is for quiet enjoyment. Quiet. Enjoyment.”','“The management company thanks residents for their patience during the lift refurbishment, now in its second year.”','“Please do not leave parcels in the lobby. The lobby is not a shelf.”','“Window cleaning on Thursday. Please draw your curtains, Mr Varga.”'],
  poshBuzz:['A soft chime, then a little camera turns to look at you. Nobody says anything. The camera goes on looking.','“Just leave it downstairs, would you?” You aren’t delivering anything. It doesn’t seem to matter.','A chime plays the start of something classical, then thinks better of it.','“We don’t buy at the door.” A pause. “Or, to be honest, anywhere much.”'],
  poshPost:['Brass letterboxes with little windows. Through one you can see a magazine about sailing, still in its plastic.','Glossy brochures from estate agents, addressed to “The Homeowner”. Somebody has written “NO” across every one.','Every name plate is engraved but one, which is a sticky label in biro. The other boxes seem to have noticed.'],
  officePost:['The pigeonholes are full of envelopes marked “URGENT”, all from last month.','A parcel addressed to “Whoever deals with the parcels”.','Somebody’s pigeonhole holds a single, very old sandwich.'],
  bike:['A bicycle with a flat tyre, chained to the radiator. A note on the saddle: “NOT ABANDONED. RESTING.”','A child’s bicycle with stabilisers, locked up as if it might make a run for it.','The bicycle that has lived here since spring. Somebody has hung a coat on it. It is furniture now.'],
};
// each hall starts its lines somewhere different, so two lobbies don't open with the same joke
LOB.rot=(a,k)=>a.map((_,i)=>a[(i+(k>>>0))%a.length]);
// Arriving by the stairs or the lift, the engine stands you wherever its walk grid finds room, and that grid does not know about
// walls: it could put you through one into the room next door (up the stairs of a house and into its bathroom). Our floors keep
// that choice to the space the stairs open into: the room the stairs (or the lift) are reached from, and the rooms open to it.
// Called at the end of the hall's, the homes' and the work recipes.
LOB.arrive=c=>{ const v0=Object.getPrototypeOf(c).view; if(typeof v0!=='function'||Object.prototype.hasOwnProperty.call(c,'view')) return;
  c.view=function(x,z,yaw0=0,free){ const q=this.walk; let R0=null;
    try{ const w=this.uses.find(u=>(u.tag==='dn'||u.tag==='up'||u.tag==='lift')&&abs(u.x-x)<.01&&abs(u.z+.15-z)<.01),r=w&&this.roomAt(w.x,w.z),
        // (a use standing right on the line between two rooms, in an opening or a doorway, starts from the rooms either side)
        from=r?[r]:w?[[0,-.25],[0,.25],[-.25,0],[.25,0]].map(([a,b])=>this.roomAt(w.x+a,w.z+b)).filter(Boolean):[];
      if(from.length&&q&&q.g&&q.R){ const keep=new Set(from.map(m=>m.id)); for(let more=true;more;){ more=false; for(const k of this.links) if(k.open&&keep.has(k.a)!==keep.has(k.b)){ keep.add(k.a); keep.add(k.b); more=true; } }
        // a cell in no room is the strip through a doorway or an opening; one in another room is through a wall or a door
        const g=q.g,R=new Uint8Array(q.R.length); for(let j=0;j<g.nz;j++) for(let i=0;i<g.nx;i++){ const k=j*g.nx+i; if(!q.R[k]) continue; const m=this.roomAt(g.X0+(i+.5)*g.S,g.Z0+(j+.5)*g.S); if(!m||keep.has(m.id)) R[k]=1; }
        R0=q.R; q.R=R; } }catch(e){}
    try{ return v0.call(this,x,z,yaw0,free); } finally{ if(R0) q.R=R0; } }; };
// a neighbour in the hall, dressed for the corner shop and not for a party: quiet colours, from the hall's own dice
LOB.look=c=>makeLook({skin:c.pick([0xf0c9a4,0xd9a06f,0xb27a4e,0x8a5a3a,0x5f3c28,0xe6b58a]),hair:c.pick([0x1d1614,0x3b261b,0x6d4527,0xa8793f,0x8d8d8a]),
  top:c.pick([0x3d4d6a,0x6d7f4a,0x8a3f4a,0x2b2b2d,0xb98a6a,0xe9dcc2,0x5a4a6a,0x9cb8b0,0x7a6a58]),bot:c.pick([0x2e3440,0x4a4136,0x6b5a45,0x1f1f22,0x3f5568]),shoe:c.pick([0x1b1817,0x5a3d28,0x3a3a3c]),
  acc:c.pick([0x2b2b2d,0xe9dcc2,0x6d4527,0x3d4d6a]),wear:c.pick([['trouser','hairS','sleeve','jacket'],['trouser','hairL','sleeve'],['skirt','bun','sleeve'],['trouser','bun','sleeve','jacket'],['trouser','hairS','sleeve']])});

// what the floor of each kind of block looks like downstairs
VEN.lobby={name:'',ex:.7,
  door(U){ return U.venue==='office'?'the offices upstairs':U.venue==='apartments'?'the apartments':'the flats upstairs'; },
  build(c){ const kind=c.venue,office=kind==='office',posh=kind==='apartments',tall=c.floors>4,narrow=c.W<2.9;
    c.name=office?'Offices':posh?'Apartments':'Flats';
    const floor=posh?c.pick(['terrazzo','stone']):office?c.pick(['bigtile','terrazzo','tile']):c.pick(['checker','terrazzo','tile','lino']),
      wall=posh?c.pick(['cream','white','slate']):office?c.pick(['grey','white','plaster']):c.pick(['cream','sage','plaster','butter','sky']),
      light=posh?{kind:'spot',col:'warm',k:1.3}:office?{kind:'panel',col:'cool',k:1.4}:{kind:c.pick(['globe','bulb','pendant']),col:'warm',k:1.2};
    const r=c.room(c.x0,c.z0,c.x1,c.z1,{name:'entrance hall',floor,wall,light});
    c.way();
    const R=c.R(r),door=c.doors[0],dx=door?door.lx:c.cx;
    // a mat by the door
    c.put('rug',dx,c.z1-.55,0,{w:min(1.3,c.W-.5),d:.7,col:posh?0x27344d:office?0x3a3d3f:0x6a4a34});
    c.use(dx,c.z1-.95,{label:'Wipe your feet',r:.9,act:()=>{ sfx.step&&sfx.step(1,.45); UI.say('',c.pick(['You wipe your feet. Somewhere, somebody’s mother approves.','The mat says WELCOME in letters worn down to ELC.','There is more of the street on this mat than on the street.'])); }});
    // things on the side walls keep to the front part of the hall, clear of the stairs or the lift at the back
    const zs=[.3,.45,.22,.6,.72].map(f=>c.z1-c.D*f).filter(z=>z>(c.core?c.core.z1+1.3:c.z0+.8)&&z<c.z1-.9),tAt=(s,z)=>VL.tOf(c,r,s,s==='left'?c.x0:c.x1,z),
      onWall=(how,sides)=>{ for(const s of sides) for(const z of zs){ const it=how(s,tAt(s,z)); if(it) return it; } return null; };
    // the letterboxes (or the pigeonholes in an office) on a side wall near the front
    const units=max(2,round((c.floors-1)*(office?1.5:posh?2:2.5))),mb=onWall((s,t)=>c.fit('mailboxes',r,s,t,{w:clamp(.3*ceil(units/4),.6,1.5),col:posh?0x8a6a3a:office?0x59606a:undefined}),['left','right']);
    if(mb) VL.lookAt(c,mb,office?'Look at the pigeonholes':'Check the letterboxes',LOB.rot(office?LOB.officePost:posh?LOB.poshPost:LOB.post,c.seed));
    // the doorbells and the entryphone by the door
    const side=door&&door.lx>c.cx?'right':'left',bz=c.z1-1.25;
    const bx=side==='right'?c.x1-.02:c.x0+.02,sgn=side==='right'?-1:1;
    c.build(m=>{ m.box(bx+sgn*.012,1.15,bz,.012,.3,.11,FM.steel,0,63); for(let i=0;i<min(8,units);i++){ const yy=1.2+(i>>1)*.12,zz=bz-.045+(i&1)*.09; m.box(bx+sgn*.026,yy,zz,.006,.025,.025,FM.brass,0,63); } m.box(bx+sgn*.03,1.35,bz,.012,.04,.06,FM.dgrey,0,63); });
    c.use(bx+sgn*.55,bz,{label:office?'Press a buzzer':'Ring a doorbell',r:1.0,act:()=>{ sfx.beep&&sfx.beep(); UI.say('',c.pick(office?LOB.officeBuzz:posh?LOB.poshBuzz:LOB.buzz)); }});
    // the notices, and the directory of firms in an office block
    const far=side==='right'?'left':'right',nb=onWall((s,t)=>c.hang('noticeboard',r,s,t,1.25),[far,side]);
    if(nb) VL.lookAt(c,nb,'Read the notices',LOB.rot(office?LOB.officeNotices:posh?LOB.poshNotices:LOB.notices,c.seed+1));
    if(office||posh&&c.chance(.5)){ const names=[],h=c.seed; for(let f=1;f<c.floors;f++) names.push(office?LOB.firms[(h+f*7)%LOB.firms.length]:`Flat ${f}0–${f}${3+((h+f)%4)}`);
      const dir=onWall((s,t)=>c.hang('board',r,s,t,1.05,{w:.7,h:.9,kind:'black'}),[far,side]);
      if(dir) c.use(...VL.front(c,dir,.45),{label:'Read the directory',it:dir,act:()=>UI.say('',names.map((n,i)=>`${c.floorName(i+1)}: ${n}`).join(' · '))}); }
    // a radiator, a plant, perhaps the bicycle that has lived here since spring
    VL.wall(c,'radiator',r,['left','right'],{w:.8},[.6,.75,.45]);
    if(!narrow||c.D>9) VL.corners(c,posh?'bigplant':'plant',r,{},['fl','fr','bl']);
    if(!office&&!posh&&c.chance(.4)){ const bk=onWall((s,t)=>c.fit('hom_bike',r,s,t,{col:c.pick([0x2f5d8a,0xc2452a,0x2b2b2d,0x6d7f4a])}),[far,side]); if(bk) VL.lookAt(c,bk,'Look at the bicycle',LOB.rot(LOB.bike,c.seed),{d:.4}); }
    // in a tall block somebody sits at a desk by the lift and looks at you
    let host=null;
    if((tall||posh)&&c.W>=2.75&&!(c.night&&!posh&&!office)){ const s=side==='right'?1:-1,yaw=side==='right'?-PI/2:PI/2,wx=side==='right'?c.x0:c.x1,x=wx+s*1.08,bx0=wx+s*.69;
      for(const z of [c.cz+c.D*.12,c.cz,c.cz-c.D*.12,c.cz+c.D*.22]){ if(!c.fitsBox(bx0,z,.68,.62,0,.02)) continue; const set=c.deskSet(x,z,yaw,{w:1.1,d:.6,phone:true,papers:true,lamp:!office});
        if(set&&set.desk){ host=VL.sitAt(c,set,{role:office?'Security guard':'Concierge',dress:office?'guard':'suit',lines:office?['Sign in, please. No, the other book. No, the other — just write your name anywhere.','The lift takes its time. It has been here longer than any of us.',()=>`You want ${c.pick(LOB.firms)}? ${c.floorName(1+c.ri(0,c.floors-2))}. Knock loudly; they pretend not to hear.`,'I’m not a receptionist. I’m Security. The difference is the hat.']:['Good evening. Or morning. I lose track down here.','Residents only beyond this point, unless you’re very polite.','Parcels? Under the desk. I am not a post office, but I am, apparently, a post office.','The penthouse lot are away. They are always away. Lovely for them.']}); break; } } }
    // people coming and going
    if(!host&&c.chance(c.night?.2:.55)){ const p=VL.spot(c,r,[c.x0+.5,c.z0+(c.core?c.core.z1-c.z0+1.1:1),c.x1-.5,c.z1-1.4]);
      if(p) c.npc({x:p[0],z:p[1],yaw:c.pick([0,PI/2,-PI/2,PI]),role:office?'Courier':'Neighbour',...(office?{dress:'worker'}:c.chance(.3)?{dress:'old'}:{look:LOB.look(c)}),lines:office?['Third floor, it says. Third floor doesn’t answer. Third floor never answers.','Sign here. And here. And — no, that’s my sandwich.','If you see a man called Pike, he owes me a signature.']:posh?['You’re not from this building. I’d know. We have a newsletter.','Lovely building. Thin walls, mind. I know far too much about the fourth floor.','Are you the new people on the third floor? No? Pity. They sound fun through the ceiling.','The lift is the only thing here that goes up without a letter from the management company.']:['You’re not from this building. I know everyone in this building. I wish I didn’t.','The lift? Ha. The stairs build character. Ask my knees.','Somebody keeps leaving a bicycle in the hall. Not naming names. Gordon.','Mind the third step up. It has opinions.']}); }
    if(!c.night&&c.chance(.18)){ const p=VL.spot(c,r); if(p) c.npc({x:p[0],z:p[1],yaw:c.pick([0,PI]),role:'Cleaner',dress:'cleaner',pose:'work',lines:['Mind, it’s wet. It’s always wet. I don’t know where it comes from.','I do this floor, then the stairs, then this floor again because somebody walked on it.','Don’t tread on the clean bit. Yes, that bit. All of it is the clean bit.']}); }
  }};
// the hall at the foot of the stairs: arriving from upstairs, you land in it (LOB.arrive)
{ const b=VEN.lobby.build; VEN.lobby.build=function(c){ b.call(this,c); LOB.arrive(c); }; }
