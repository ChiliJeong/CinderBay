// ============================================================ the way up from the street to the floors above the shops
// A row of shops with floors above gives those floors a street door of their own (lobbyBays in 22_buildings.js, planDoors
// in 71_interiors.js): one or two bays at an end of the row. Its ground floor is this narrow hall; the floors above are the
// building's own recipe (flats, offices or apartments), reached by the stairs or the lift at the back.

const LOB={
  // the names on the brass plates and the doorbells
  surnames:['Abernathy','Pike','Halvard','Okafor','Marchetti','Szabo','Lindqvist','Duarte','Fennimore','Quayle','Barros','Nakamura','Holt','Ferreira','Moss','Varga','Achterberg','Kowalczyk','Dunmore','Salt'],
  firms:['Halvard & Pike, Loss Adjusters','Quayle Maritime Insurance','The Cinder Bay Gazette (Classifieds)','Dunmore Holdings','Moss & Moss, Solicitors','Okafor Accountancy','Salt Shipping Agents','Bay Area Debt Recovery','Fennimore Translation Services','Marchetti Import–Export','Lindqvist Dental Laboratory','The Harbour Board (Sub-Committee)','Achterberg Patents','Barros Travel','Varga Private Enquiries','Kowalczyk Architects','Holt Temps','Duarte Wedding Photography','Nakamura Logistics','Ferreira Pest Control'],
  notices:['“Whoever keeps taking the parcels: we know it’s you. We have always known.”','“Bins go out on Thursday. Not Wednesday. Not “when the mood takes you”. Thursday.”','“Lost: one cat, grey, answers to nothing. Reward: also nothing.”','“The stairs are not a gym. Please stop running up them at six in the morning. Love, the second floor.”',
    '“Residents’ meeting Tuesday, 7pm, in the hall. Biscuits will be provided if somebody brings biscuits.”','“Will the owner of the bicycle in the hall please remove it. It has been here since spring. Spring of which year.”','“Damp in flat 3? Damp in flat 4? Damp everywhere? Yes. The landlord is aware.”','“Piano lessons, very reasonable rates. Ask for Marguerite. Do not ask the neighbours about Marguerite.”'],
  officeNotices:['“The lift is serviced every second Tuesday. It knows when it is Tuesday.”','“Deliveries for the third floor: leave them with the desk. Not ON the desk.”','“Fire drill on Friday. You will be told it is a drill. It will be a drill. Probably.”','“Lost property: one umbrella, one umbrella, one umbrella, a single brogue.”'],
  buzz:['A crackle. “If it’s about the bins, I’ve already spoken to the council.”','A long pause, then a sigh, then nothing at all.','“Not today, thank you.” Click.','A child’s voice: “Mum says she’s not in.”','“Is that the pizza? It’s not the pizza, is it.”','Somebody upstairs is clearly standing at the window, deciding about you.','A dog answers. You get the gist.','“Come up, come up — oh. No. Sorry. Wrong person.”'],
  officeBuzz:['“Reception. We don’t have a reception. Who is this?”','A tinny jingle plays for a while and then stops, as if embarrassed.','“If you are the courier, the third floor would like a word.”','“We are closed for a staff training day. The training is about doorbells.”'],
  post:['Number 3’s box is stuffed with takeaway menus nobody ever moves.','One box has a sign: “NO JUNK MAIL. NO FREE PAPERS. NO.”','A postcard is wedged half out of a slot: “Weather lovely. Wish you were someone else.”','Somebody has taped over their slot entirely. Somebody is hiding.','A final demand in red. It looks like it has seen several finals.'],
  officePost:['The pigeonholes are full of envelopes marked “URGENT”, all from last month.','A parcel addressed to “Whoever deals with the parcels”.','Somebody’s pigeonhole holds a single, very old sandwich.'],
};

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
    if(mb) VL.lookAt(c,mb,office?'Look at the pigeonholes':'Check the letterboxes',office?LOB.officePost:LOB.post);
    // the doorbells and the entryphone by the door
    const side=door&&door.lx>c.cx?'right':'left',bz=c.z1-1.25;
    const bx=side==='right'?c.x1-.02:c.x0+.02,sgn=side==='right'?-1:1;
    c.build(m=>{ m.box(bx+sgn*.012,1.15,bz,.012,.3,.11,FM.steel,0,63); for(let i=0;i<min(8,units);i++){ const yy=1.2+(i>>1)*.12,zz=bz-.045+(i&1)*.09; m.box(bx+sgn*.026,yy,zz,.006,.025,.025,FM.brass,0,63); } m.box(bx+sgn*.03,1.35,bz,.012,.04,.06,FM.dgrey,0,63); });
    c.use(bx+sgn*.55,bz,{label:office?'Press a buzzer':'Ring a doorbell',r:1.0,act:()=>{ sfx.beep&&sfx.beep(); UI.say('',c.pick(office?LOB.officeBuzz:LOB.buzz)); }});
    // the notices, and the directory of firms in an office block
    const far=side==='right'?'left':'right',nb=onWall((s,t)=>c.hang('noticeboard',r,s,t,1.25),[far,side]);
    if(nb) VL.lookAt(c,nb,'Read the notices',office?LOB.officeNotices:LOB.notices);
    if(office||posh&&c.chance(.5)){ const names=[],h=c.seed; for(let f=1;f<c.floors;f++) names.push(office?LOB.firms[(h+f*7)%LOB.firms.length]:`Flat ${f}0–${f}${3+((h+f)%4)}`);
      const dir=onWall((s,t)=>c.hang('board',r,s,t,1.05,{w:.7,h:.9,kind:'black'}),[far,side]);
      if(dir) c.use(...VL.front(c,dir,.45),{label:'Read the directory',it:dir,act:()=>UI.say('',names.map((n,i)=>`${c.floorName(i+1)}: ${n}`).join(' · '))}); }
    // a radiator, a plant, perhaps the bicycle that has lived here since spring
    VL.wall(c,'radiator',r,['left','right'],{w:.8},[.6,.75,.45]);
    if(!narrow||c.D>9) VL.corners(c,posh?'bigplant':'plant',r,{},['fl','fr','bl']);
    // in a tall block somebody sits at a desk by the lift and looks at you
    let host=null;
    if((tall||posh)&&c.W>=2.75&&!(c.night&&!posh&&!office)){ const s=side==='right'?1:-1,yaw=side==='right'?-PI/2:PI/2,wx=side==='right'?c.x0:c.x1,x=wx+s*1.08,bx0=wx+s*.69;
      for(const z of [c.cz+c.D*.12,c.cz,c.cz-c.D*.12,c.cz+c.D*.22]){ if(!c.fitsBox(bx0,z,.68,.62,0,.02)) continue; const set=c.deskSet(x,z,yaw,{w:1.1,d:.6,phone:true,papers:true,lamp:!office});
        if(set&&set.desk){ host=VL.sitAt(c,set,{role:office?'Security':'Concierge',dress:office?'guard':'suit',lines:office?['Sign in, please. No, the other book. No, the other — just write your name anywhere.','The lift takes its time. It has been here longer than any of us.',()=>`You want ${c.pick(LOB.firms)}? ${c.floorName(1+c.ri(0,c.floors-2))}. Knock loudly; they pretend not to hear.`,'I’m not a receptionist. I’m Security. The difference is the hat.']:['Good evening. Or morning. I lose track down here.','Residents only beyond this point, unless you’re very polite.','Parcels? Under the desk. I am not a post office, but I am, apparently, a post office.','The penthouse lot are away. They are always away. Lovely for them.']}); break; } } }
    // people coming and going
    if(!host&&c.chance(c.night?.2:.55)){ const p=VL.spot(c,r,[c.x0+.5,c.z0+(c.core?c.core.z1-c.z0+1.1:1),c.x1-.5,c.z1-1.4]);
      if(p) c.npc({x:p[0],z:p[1],yaw:c.pick([0,PI/2,-PI/2,PI]),role:office?'Courier':'Neighbour',dress:office?'worker':c.chance(.3)?'old':undefined,lines:office?['Third floor, it says. Third floor doesn’t answer. Third floor never answers.','Sign here. And here. And — no, that’s my sandwich.','If you see a man called Pike, he owes me a signature.']:['You’re not from this building. I know everyone in this building. I wish I didn’t.','The lift? Ha. The stairs build character. Ask my knees.','Somebody keeps leaving a bicycle in the hall. Not naming names. Gordon.','Mind the third step up. It has opinions.']}); }
    if(!c.night&&c.chance(.18)){ const p=VL.spot(c,r); if(p) c.npc({x:p[0],z:p[1],yaw:c.pick([0,PI]),role:'Cleaner',dress:'cleaner',pose:'work',lines:['Mind, it’s wet. It’s always wet. I don’t know where it comes from.','I do this floor, then the stairs, then this floor again because somebody walked on it.','Don’t tread on the clean bit. Yes, that bit. All of it is the clean bit.']}); }
  }};
