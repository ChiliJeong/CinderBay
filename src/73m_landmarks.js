// ============================================================ three landmarks: the bell house above Saltmarket, Conrad Vane's
// tower in the Spires and Mags Tolliver's tow yard in Slagside. Their doors and room boxes are set in 23_props.js (key, lm, ib);
// 71_interiors.js turns them into floors like any other building.

const LMK={
  verger:['The bell? Rung on the hour, by hand. My hand. It has views on the matter.','We had a choir once. They went to sea and came back a shanty group. Unforgivable.','Sit anywhere. The pews are all equally uncomfortable. It’s a point of principle.','If you’ve come to confess, I’m the wrong department. I do the bins and the bell.','Mind the brass plaques in the floor. Everyone under them minded nothing at all.'],
  vergerNight:['Mm? No, I’m not asleep. I’m listening to the building. It’s telling me nothing.','We never lock the door. Nobody steals from a bell house. Nobody can lift the bell.','Shh. The pews are sleeping.'],
  sitter:['Shh.','I come here for the quiet. Then the bell goes.','My grandfather’s on that board. Never could swim. Never would learn.','Lovely acoustics. You can hear a mint being unwrapped at forty paces.','I’m not praying. I’m sitting down somewhere free.'],
  memorial:['“The crew of the PATIENT GULL, 1931. Not, in the end, patient enough.”','“Augustine Fell, harbour pilot. Knew every rock in the bay. Eventually, personally.”','“The lifeboat MARGERY and all who sailed in her. Mostly Margery.”','“Captain E. Quayle, who said the fog would lift.”','“Remembered by the people of Saltmarket, who were busy at the time.”'],
  bell:['BONNNG. Every gull in Saltmarket takes off at once. You feel powerful and a little guilty.','You haul on the rope. A pause, then BONG — and a distant voice shouts “IT’S NOT THE HOUR!”','The rope bites your palms and the bell says one enormous word. The windows hum about it for a while.','BONG. Somewhere below, a dog begins a long and detailed reply.'],
  organ:['You press three keys. The organ wheezes out a chord like a walrus sitting down.','You play the first line of something you half remember. The building remembers it better and finishes it, mournfully.','A low note. The pews buzz. A hymn book falls over in sympathy.'],
  lectern:['The book on the lectern is open at the tide tables for 1953, annotated in pencil: “WRONG”.','“And the sea gave up what it had, and then asked for it back.” Somebody has underlined “asked”.','A bookmark from the Cinder Bay Lending Library, eleven years overdue.'],
  candle:['You light a candle. It is the calmest thing you have done all week.','The little flame leans towards the door, then thinks better of it.','You light one for whoever needs it. Statistically, in this town, everyone.'],
  box:['The coin drops a long way before it lands on, by the sound of it, one other coin.','“ROOF FUND”, says the box. The roof, overhead, says “drip”.','A small brass plate: “THANK YOU. NOW GO AWAY QUIETLY.”'],
  ladder:['Padlocked. A card pinned to the door: “BELLS. RINGERS ONLY. YOU ARE NOT A RINGER.”','Through the keyhole: a ladder going up into the dark, and the smell of two hundred years of pigeons.'],
  // Vane Holdings
  reception:['Welcome to Vane Holdings. Do you have an appointment? You don’t. I can tell from the shoes.','Mr Vane is in a meeting. He is always in a meeting. Some of the meetings are with himself.','Please don’t lean on the desk. It’s Carrara marble. It came from a quarry Mr Vane also owns.','The lifts are for staff and guests. You are… a third thing.'],
  receptionAfter:['We’re under new management. The cops. They keep asking where the shredder went.','Mr Vane is “assisting with enquiries”. Very assistive man, Mr Vane. Always was.','You can go up. Everybody can go up now. That’s rather the problem.'],
  staffer:['Twelve minutes for lunch. Mr Vane timed it once himself, with a stopwatch, eating one grape.','I work on twenty-six. I have never seen the top floor. People who go up there come back talking about the carpet.','The lifts play the company song. There’s a key change at floor twenty. Every single time.','Don’t stand on the V. Security will ask you, very calmly, to stand somewhere else.','I’m not late. I’m arriving at the start of my next meeting, which is a different thing.'],
  guard:['Lifts are for appointments. Stairs are for fire drills. You are for the door.','I’ve been told to watch you. I am watching you. It’s mostly very boring.','Mr Vane doesn’t like visitors. Or weather. Or the sea, much.'],
  wardenLobby:['Evidence is being boxed. Please do not stand on the evidence.','Forty floors of filing. I joined the police to chase people, not paper.','If you see a framed photograph of Mr Vane, it’s evidence. All of them. There are many.'],
  model:['Every building in Saltmarket wears a tiny gold flag. A little card on the table reads: “PHASE TWO”.','The model bay has no fishing boats, no market, and no Saltmarket. In their place: “LUXURY WATERFRONT LIVING (COMING SOON)”.','Somebody has added a tiny plastic seagull to the model and drawn a tiny moustache on it.'],
  portrait:['Conrad Vane, in oils, looking at something just out of frame that he intends to buy.','The painter has made him a little taller. And a little kinder. Mostly taller.','A brass plate: “OUR FOUNDER. OUR VISION. OUR VIEW.”'],
  portraitAfter:['The portrait has been turned to face the wall. Somebody has stuck a note on the back: “EXHIBIT 114”.'],
  bust:['Conrad Vane in bronze, chin raised, as if the sea had just apologised to him.','The bust is hollow. You tap it. It rings, a little smugly.'],
  monitors:['Camera 4: a gull, eating a pasty. Camera 5: the same gull, looking pleased with itself.','Camera 9: the car park, and somebody’s Vesper parked across three spaces with great confidence.','Camera 12: the lift, empty, going up for nobody.'],
  vane:['You rode forty floors to stand on my carpet. Bold. It’s very expensive carpet.','Everyone in this town works for me. Most of them just haven’t been told.','Mags Tolliver sends her regards, I suppose. She sends them to everyone. Like a cold.','Sit down. No — not that one. That chair costs more than your car. Most cars.','The view is the only thing on this island I didn’t have to buy. It came with the building.'],
  minder:['Mr Vane is not seeing anyone. You are anyone.','Move along. Slowly. With your hands where my hands can see them.','I’m paid to stand here. You’re not. Think about that.'],
  inspector:['Conrad Vane is helping us with our enquiries. Mostly by shouting.','Don’t touch anything. Everything in here is evidence, including, technically, you.','Forty-one boxes of forged deeds so far. And a photograph of himself, signed. To himself.'],
  globe:['You spin the globe. It stops on Cinder Bay. It always stops on Cinder Bay; there’s a magnet.','Every country on the globe has a little gold flag in it. Several have two.'],
  view:['The whole bay lies below you like something on a plate. Somebody in this room once thought it was his plate.','From up here the harbour is very small and the gulls are very far away. You can see why a man might get ideas.','You can see the Low Door from here. It looks like a crumb.'],
  safe:['The safe is locked. Of course it is. You give it a respectful knock.','You try 1-2-3-4. Then the year on the brass plate outside. Then you leave it alone.'],
  safeAfter:['The safe stands open and empty but for a single rubber band. The cops are very thorough.'],
  // Tolliver Towing
  mechanic:['Mind the pit. There isn’t a pit. Mind it anyway; it keeps you sharp.','Every car in this shed came here against its will. Mags says that’s the business.','If it’s rattling, it’s fine. If it’s stopped rattling, run.','Tea’s in the office. Strong enough to tow a lorry. Not literally. Once, literally.'],
  keys:['Forty sets of keys on hooks, each tagged with a name and a date. Most of the dates have “HA” written after them.','One tag just says “VANE — DO NOT RETURN”.','A spare key labelled “MAGS’ VAN”, under a sign reading “NOT THAT ONE”.'],
  notices:['“Jobs board: see Mags. Do NOT see Mags before her first tea.”','“Anybody who borrows the big hook returns the big hook. — M.”','“Lost: one Corvo, red. If found, it is ours. If found by you, it is still ours.”','“Fire exit: the big door. Also the little door. Also, frankly, any door.”'],
  photos:['Mags with a series of increasingly large fish, and a series of increasingly small men.','A framed newspaper: “LOCAL WOMAN TOWS BUS. BUS ‘NOT PARKED THAT BADLY’, SAYS DRIVER.”','A faded photo of the yard in the old days: the same shed, the same sign, a younger Mags with the same expression.'],
  tea:['Tolliver tea: stewed, brown, and strong enough to tow a car. You feel restored and slightly worried.','The mug says WORLD’S OKAYEST TOWER. You drink from it anyway.'],
  tools:['Spanners hung by size on the pegboard, each one drawn round in marker so you can see which is missing. The 13 is missing. The 13 is always missing.','A vice with a bent tyre lever still in it, as a warning to the tyre lever.','A tin of mixed bolts labelled “BOLTS (MIXED)”. Somebody has added “(LIES)”.'],
  radio:['The shed radio plays Fumarole FM, slightly off the station, which somehow makes it better.','A man on the radio insists the tide is a government invention. You turn it down.'],
};
const lmkSay=(c,lines,o={})=>()=>{ if(o.sfx&&sfx[o.sfx]) sfx[o.sfx](); UI.say('',typeof lines==='function'?lines():c.pick(lines)); };
const vaneDown=()=>!!(STORY.done&&STORY.done.glory);

// 23_props.js gives these landmarks a solid box (tag 'b') but never stores it on the building as o.col, so INT.bc stays empty and
// the player and the people inside are pushed out through the walls. Find that box (centred on the building) and hand it over.
// a marble-clad column, floor to ceiling, on a dark plinth with a brass collar (the Vane lobby)
FURN.lmk_column={w:.8,d:.8,h:3.4,build(m,o){ const h=o.h||3.4; m.box(0,0,0,.4,.14,.4,FM.dark,0,31); m.box(0,.14,0,.36,h-.14,.36,FM.marble,0,15); m.box(0,.14,0,.375,.05,.375,FM.brass,0,31); m.box(0,h-.28,0,.39,.28,.39,FM.marble,0,47); }};
function lmkOwnCol(c){ const o=c.o; if(!o||o.col||typeof COL==='undefined') return; let best=null,ba=0;
  COL.each(o.x-.5,o.z-.5,o.x+.5,o.z+.5,q=>{ if(q.tag!=='b'||q.r!==undefined||q.gone||abs(q.x-o.x)>.05||abs(q.z-o.z)>.05) return; const a=q.hx*q.hz; if(a>ba){ ba=a; best=q; } });
  if(best) o.col=best; }

// ---------------------------------------------------------------- the bell house: a whitewashed hall of pews under four tall
// windows a side, the bell rope let down into the porch, a memorial to the drowned, and a verger who rings the hours
// (after dark there is no day behind the glass: the panes go dull and the light they let in goes out)
function lmkGlass(c,x,s,z,y0,y1,night){ const pal=[[.95,.62,.25],[.78,.22,.18],[.27,.42,.82],[.32,.66,.42],[.96,.86,.42]],rows=4,cols=3,hw=.66,ph=(y1-y0)/rows,pw=2*hw/cols,face=s>0?4:8;
  c.build(m=>{ m.box(x+s*.025,y0-.08,z,.025,y1-y0+.16,hw+.1,FM.cream,0,63);
    for(let i=0;i<rows;i++) for(let j=0;j<cols;j++){ const col=pal[((i*2+j*3+round(z*3))%pal.length+pal.length)%pal.length]; m.box(x+s*.055,y0+i*ph+.025,z-hw+(j+.5)*pw,.006,ph-.05,pw/2-.025,night?{c:col.map(v=>v*.3+.04)}:{c:col,m:MAT.GLOW,p:11},0,face); } });
  if(!night) c.lamp(x+s*.9,z,y0+.4,{k:.45,col:[1,.78,.55],r:3}); }
VEN.chapel={name:'The Bell House',door:'the bell house',ex:.88,
  busy:h=>h<7||h>21?.05:.25+.6*exp(-((h-11)**2)/5),
  build(c){ lmkOwnCol(c); const {x0,x1,z0,z1,H}=c,TX=-4.4,TZ=6.4,night=c.night;   // the foot of the bell tower fills the front left corner
    const nave=c.room(x0,z0,x1,TZ,{name:'nave',floor:'stone',wall:'white',light:{kind:'pendant',col:'warm',k:night?.22:.85,n:[2,4],shade:0x2d2a26}});   // turned low after dark: the candles do the rest
    const porch=c.room(TX,TZ,x1,z1,{name:'porch',floor:'stone',wall:'white',light:{kind:'bulb',col:'warm',k:night?.32:.9}});
    // the foot of the tower (x0..TX, TZ..z1) is solid masonry in 23_props.js, so it is not a room: its door stays locked
    c.open(nave,porch,{pass:1.5,at:0});
    // four tall windows of coloured glass a side, where the outside shows them glowing
    for(const z of [-9,-4.4,.2,4.8]){ lmkGlass(c,x0,1,z,3.9,min(H-.2,6.3),night); lmkGlass(c,x1,-1,z,3.9,min(H-.2,6.3),night); }
    // the altar end: a table under a cloth, candles, flowers, the lectern and the organ
    const altar=c.tryPut('table',0,z0+1.35,0,{w:2.2,d:.85,cloth:0xf1ece0,col:FM.dark});
    if(altar) c.build(m=>{ for(const s of [-1,1]){ m.cyl(s*.75,.79,z0+1.3,.06,.05,.05,8,FM.brass); m.cyl(s*.75,.84,z0+1.3,.022,.022,.34,6,FM.cream); m.blob(s*.75,1.22,z0+1.3,.025,.05,.025,{c:[1,.8,.4],m:MAT.GLOW,p:30},2,0,0); } });
    if(altar){ c.lamp(0,z0+1.35,1.3,{k:.7,col:[1,.75,.45],r:3.2}); VL.lookAt(c,altar,'Look at the altar',['A white cloth, two candles, and a jam jar of sea-pinks somebody brought this morning.','Under the cloth, if you lift the corner, the table is an old ship’s hatch cover. Of course it is.']); }
    for(const s of [-1,1]) c.tryPut('plinth',s*2.1,z0+.75,0,{show:'vase'});
    const lect=c.tryPut('lectern',-2.6,z0+3.1,0); if(lect) VL.lookAt(c,lect,'Read the lectern',LMK.lectern);
    const organ=c.fit('piano',nave,'right',.13,{col:FM.dark}); if(organ) VL.lookAt(c,organ,'Play the organ',LMK.organ,{sfx:'tick'});
    const mem=c.hang('board',nave,'left',.84,1.15,{w:1.5,h:1.05,kind:'black'})||c.hang('board',nave,'left',.7,1.15,{w:1.5,h:1.05,kind:'black'}); if(mem) VL.lookAt(c,mem,'Read the memorial',LMK.memorial);
    // two blocks of pews facing the altar, with an aisle up the middle and one along each wall
    const pews=[]; for(let z=-6.1;z<=4.0;z+=1.26) for(const s of [-1,1]){ const p=c.tryPut('pew',s*3.05,z,PI,{w:4.5,col:FM.dark}); if(p) pews.push(p); }
    // at the back: the candle stand and the collection box
    const stand=c.tryPut('table',x1-.75,4.9,-PI/2,{w:1.2,d:.5,col:FM.iron});
    if(stand){ c.build(m=>{ for(let i=0;i<7;i++){ const zz=4.45+i*.15,h=.12+((i*5)%3)*.05; m.cyl(x1-.75,.77,zz,.018,.018,h,5,FM.cream); if(i%2===0) m.blob(x1-.75,.79+h,zz,.016,.03,.016,{c:[1,.8,.4],m:MAT.GLOW,p:26},2,0,0); } }); c.lamp(x1-.75,4.9,1.1,{k:.55,col:[1,.72,.4],r:2.4});
      VL.on(c,stand,'Light a candle (\u00241)',{act:()=>price(1,()=>{ sfx.click&&sfx.click(); UI.say('',c.pick(LMK.candle)); })}); }
    const tbl=c.fit('table',porch,'right',.5,{w:.9,d:.5,col:FM.dark});
    if(tbl){ c.build(m=>{ const [x,z]=c.at(tbl,0,0); m.box(x,.77,z,.14,.2,.12,FM.walnut); m.box(x,.97,z,.04,.004,.01,FM.black,0,16); }); VL.on(c,tbl,'Put a coin in the box (\u00242)',{act:()=>price(2,()=>{ sfx.cash&&sfx.cash(); UI.say('',c.pick(LMK.box)); })}); }
    // by the tower wall: the locked door to the ringing loft, and the bell rope let down through the porch ceiling for the verger
    const dz=TZ+.72,rx=TX+.42,rz=z1-.5,DW={c:hex(0x5a3420)};
    c.build(m=>{ m.box(TX+.035,0,dz,.035,2.08,.46,DW); for(const s of [-1,1]) m.box(TX+.05,0,dz+s*.52,.05,2.16,.06,FM.dark); m.box(TX+.05,2.08,dz,.05,.1,.58,FM.dark);
      for(const y of [.42,1.66]) m.box(TX+.08,y,dz,.012,.05,.44,FM.iron); m.box(TX+.09,1.02,dz-.33,.014,.16,.05,FM.iron); m.box(TX+.11,.9,dz-.33,.025,.09,.035,FM.brass);
      m.box(TX+.075,1.3,dz+.05,.004,.16,.12,FM.cream,0,4);
      m.cyl(rx,H-.05,rz,.11,.11,.05,12,FM.brass); m.box(rx,.95,rz,.012,H-1,.012,{c:hex(0xc8b48a)}); m.box(rx,1.3,rz,.035,.5,.035,{c:hex(0xa8402c)}); m.box(rx,1.5,rz,.037,.1,.037,{c:hex(0xf1ece0)}); m.box(rx,1.6,rz,.037,.08,.037,{c:hex(0x2f5d8a)}); });
    c.use(rx+.3,rz,{label:'Ring the bell',r:1.1,act:lmkSay(c,LMK.bell,{sfx:'ping'})});
    c.use(TX+.25,dz,{label:'Try the tower door',r:1,act:lmkSay(c,LMK.ladder)});
    VL.seats(c,pews,1,'Sit in a pew');
    // people: the verger, and a few sitting quietly by day
    if(night){ if(pews.length) c.sit(pews[pews.length-1],0,{role:'Verger',dress:'old',lines:LMK.vergerNight}); }
    else { const p=VL.spot(c,nave,[-1.2,z0+2.2,1.2,z0+3.6]); if(p) c.npc({x:p[0],z:p[1],yaw:0,role:'Verger',dress:'old',pose:'work',lines:LMK.verger});
      const ns=pews.reduce((a,q)=>a+(q&&q.seats?q.seats.length:0),0); c.fill(pews,min(.35,9/max(1,ns)),{role:'Visitor',lines:LMK.sitter}); }
  }};

// ---------------------------------------------------------------- Vane Holdings: a glass lobby with a marble desk, a model of the
// bay as Vane would like it, his portrait and his bust; office floors above; at the very top, the man himself and the view
// a big plant's leaves spread well past its pot: out of the corner far enough that they do not come through the wall or the glass
const lmkBigPlant=(c,room,k,o={})=>{ const r=c.R(room),g=.62,b=k.includes('b'),l=k.includes('l'); return c.tryPut('bigplant',l?r.x0+g:r.x1-g,b?r.z0+g:r.z1-g,0,{keep:true,...o}); };
const LMK_GUARD={top:0x2b3136,bot:0x2b3136,shoe:0x111111,acc:0x23272b,wear:['trouser','sleeve','cap']};   // dark peaked cap
const lmkGlassLobby=c=>{ const {x0,x1,z0,z1}=c,bd=z0+5,after=vaneDown();
  const lobby=c.room(x0,bd,x1,z1,{name:'lobby',floor:'terrazzo',wall:'slate',light:{kind:'spot',col:'warm',k:1.7,sp:4.6}});
  const sec=c.room(x0,z0,x0+9,bd,{name:'security',floor:'greycarpet',wall:'grey',light:{kind:'panel',col:'cool',k:1.2}});
  const post=c.room(x0+9,z0,x1-8,bd,{name:'post room',floor:'lino',wall:'white',light:{kind:'tube',col:'cool',k:1.2}});
  const hall=c.room(x1-8,z0,x1,bd,{name:'lift hall',floor:'terrazzo',wall:'slate',light:{kind:'spot',col:'warm',k:1.3}});
  c.open(hall,lobby,{pass:1.6,at:x1-4}); c.link(sec,lobby,{at:x0+4.5,door:0x3a3d3f}); c.link(post,lobby,{at:(x0+9+x1-8)/2,door:true});
  c.way();
  // the desk faces the door, a few metres in
  const door=c.doors[0],dx=door?door.lx:c.cx,desk=c.tryPut('reception',dx,bd+3.4,0,{w:4.2,col:FM.walnut,top:FM.marble,band:0xc9a24a});
  if(desk) VL.behind(c,desk,{role:after?'Receptionist':'Receptionist',dress:'suit',lines:after?LMK.receptionAfter:LMK.reception});
  const scr=[.36,.66,.5,.8].reduce((q,t)=>q||c.hang('screenwall',lobby,'back',t,1.05,{w:3.2,h:1.4,tint:[1,.78,.38],text:1}),null); if(scr) VL.lookAt(c,scr,'Watch the screen',['VANE HOLDINGS — WE OWN THE VIEW. Below it, slowly, the share price climbs a mountain of its own.','The screen loops a film of the bay from a helicopter. Saltmarket is in it for under a second, blurred.']);
  const por=c.hang('picture',lobby,'back',.2,1.25,{w:1.2,h:1.6,frame:0xc9a24a})||c.hang('picture',lobby,'back',.8,1.25,{w:1.2,h:1.6,frame:0xc9a24a}); if(por) VL.lookAt(c,por,'Look at the portrait',after?LMK.portraitAfter:LMK.portrait);
  // the model of the bay, the bust, somewhere to wait
  const mx=dx<c.cx?c.cx+6:c.cx-6,model=c.tryPut('table',mx,bd+8.5,0,{w:3.4,d:2.2,col:FM.walnut});
  if(model){ const r=mulberry(c.seed); c.build(m=>{ m.box(mx,.76,bd+8.5,1.6,.02,1.0,{c:hex(0x3d6f7a),m:MAT.GLOSS,a:.5}); for(let i=0;i<38;i++){ const px=mx-1.5+r()*3,pz=bd+8.5-.9+r()*1.8*(.4+.6*r()),h=.04+r()*r()*.5; m.box(px,.78,pz,.05+r()*.05,h,.05+r()*.05,{c:hex(r()<.5?0xeee3c8:0xd9cdb5)}); if(r()<.45){ m.box(px,.78+h,pz,.004,.09,.004,FM.dark,0,15); m.box(px+.022,.78+h+.065,pz,.02,.02,.002,FM.brass,0,3); } } }); VL.lookAt(c,model,'Study the model of the bay',LMK.model); }
  const bust=c.tryPut('plinth',dx<c.cx?x0+3:x1-3,bd+2.2,0,{show:'bust'}); if(bust) VL.lookAt(c,bust,'Look at the bust',LMK.bust);
  const sx=dx<c.cx?c.cx+7.5:c.cx-7.5,sofa=c.tryPut('sofa',sx,z1-4.2,PI,{col:FM.leather}),ct=sofa&&c.tryPut('coffeetable',sx,z1-5.3,0,{into:sofa,col:FM.granite});
  const a1=c.tryPut('armchair',sx-2,z1-5.4,PI/2,{col:FM.leather}),a2=c.tryPut('armchair',sx+2,z1-5.4,-PI/2,{col:FM.leather});
  VL.seats(c,[sofa,a1,a2].filter(Boolean),1); for(const k of ['fl','fr','bl','br']) lmkBigPlant(c,lobby,k,{pot:0x2a2f31});
  // a hall this deep stands on columns; Vane's V is set in brass into the floor between the door and the desk, where everyone walks round it
  for(const x of [c.cx-7.4,c.cx+7.4]) for(const z of [bd+6.2,z1-6.4]) c.tryPut('lmk_column',x,z,0,{h:c.H});
  { const vz=(bd+4.3+z1)/2; c.build(m=>{ m.cyl(dx,.002,vz,1.6,1.6,.006,40,FM.granite); m.cyl(dx,.004,vz,1.5,1.5,.006,40,FM.brass); m.cyl(dx,.006,vz,1.44,1.44,.006,40,FM.granite);
    for(const s of [-1,1]) m.box(dx+s*.26,.008,vz,.06,.006,.66,FM.brass,-s*.4,16); }); }
  if(!c.night&&!after){ const A=[x0+2.5,bd+4.8,x1-2.5,z1-2.6],n=c.ri(3,5); for(let i=0;i<n;i++){ const p=VL.spot(c,lobby,A); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Office worker',dress:i%2?'suit':'clerk',pose:'wander',spd:.9,area:A,lines:LMK.staffer}); } }
  // security: the monitors and a man watching them; the post room
  const mon=c.hang('screenwall',sec,'right',.5,1.0,{w:3.2,h:1.2,tint:[.6,.8,.9]}); const sd=c.deskSet(x0+4.5,z0+2.4,PI,{w:2.0,d:.7,phone:true,papers:true}); if(sd&&sd.desk) VL.sitAt(c,sd,{role:after?'Police officer':'Security guard',dress:after?'warden':undefined,look:after?undefined:LMK_GUARD,lines:after?LMK.wardenLobby:LMK.guard});
  if(mon) VL.lookAt(c,mon,'Watch the monitors',LMK.monitors); c.fit('lockers',sec,'front',.2,{n:3}); c.fit('watercooler',sec,'front',.85);
  c.along('shelf',post,'back',{max:3},{w:1.6,goods:'folded',label:1}); c.fit('trolley',post,'front',.3,{kind:'post'}); const pc=VL.spot(c,post); if(pc&&!c.night) c.npc({x:pc[0],z:pc[1],yaw:PI,role:'Post clerk',dress:'clerk',pose:'work',lines:['Every letter in this building is either a threat or a cheque. Sometimes both.','Mr Vane gets more post than the rest of Cinder Bay put together. Most of it is about Mr Vane.']});
  // a guard by the lifts, or a warden after the fall
  const gp=VL.spot(c,hall,[x1-7.5,z0+2.5,x1-3,bd-.3]); if(gp) c.npc({x:gp[0],z:gp[1],yaw:PI/2,role:after?'Police officer':'Lobby guard',dress:after?'warden':undefined,look:after?undefined:LMK_GUARD,lines:after?LMK.wardenLobby:LMK.guard});
  if(!c.night){ const vs=VL.spot(c,lobby,[x0+2,bd+5,x1-2,z1-2]); if(vs) c.npc({x:vs[0],z:vs[1],yaw:c.rr(-PI,PI),role:'Visitor',lines:['I have an appointment at four. It is now six. The receptionist says this is “normal for Mr Vane”.','They took my umbrella at the door. For security. It was a small umbrella.']}); }
};
const lmkPenthouse=c=>{ const {x0,x1,z0,z1}=c,after=vaneDown();
  const r=c.room(x0,z0,x1,z1,{name:'office',floor:'dark',wall:'oxblood',light:{kind:'pendant',col:'warm',k:1.25,shade:0x1c1c1e}});
  c.way();
  VL.rug(c,r,{w:5,d:3.6,col:0x5e3247});
  const set=c.deskSet(c.cx-1,c.cz-1.2,0,{w:2.4,d:1.0,col:FM.walnut,chair:'armchair',chairCol:FM.leather,phone:true,lamp:true,papers:true});
  const v1=c.tryPut('chair',c.cx-1.6,c.cz+.3,PI,{col:FM.leather}),v2=c.tryPut('chair',c.cx-.4,c.cz+.3,PI,{col:FM.leather});
  if(set&&set.desk){ if(after){ c.npc({x:c.cx+1.2,z:c.cz-1.2,yaw:-PI/2,role:'Police inspector',dress:'warden',pose:'work',lines:LMK.inspector}); VL.seats(c,[set.chair],1,'Sit in Vane’s chair'); }
    else VL.sitAt(c,set,{role:'Conrad Vane',dress:'suit',lines:LMK.vane,label:'Talk to Conrad Vane'}); }
  VL.seats(c,[v1,v2].filter(Boolean),1);
  const bar=c.tryPut('backbar',x0+.5+.21,c.cz,PI/2,{w:2.4,col:FM.walnut}); if(bar) VL.on(c,bar,'Pour a drink',{act:()=>{ const h=VL.freeHeal(5); sfx.click&&sfx.click(); UI.say('','You pour a finger of something older than you are. It tastes of money'+(h?` and leaves you +${h} health.`:'.')); }});
  const sofa=c.tryPut('sofa',c.cx+2.6,z1-2.2,PI,{col:FM.leather}); if(sofa){ c.tryPut('coffeetable',c.cx+2.6,z1-3.2,0,{into:sofa,col:FM.granite,mag:1}); VL.seats(c,[sofa],1); }
  const gl=c.tryPut('globe',c.cx-4,z1-2.5,0); if(gl) VL.lookAt(c,gl,'Spin the globe',LMK.globe,{sfx:'whoosh'});
  const safe=c.tryPut('safe',x1-3.3,z0+.6,0); if(safe) VL.lookAt(c,safe,'Try the safe',after?LMK.safeAfter:LMK.safe,{sfx:'clank'});
  const ship=c.tryPut('plinth',c.cx+3.5,c.cz-2.5,0,{show:'ship'}); if(ship) c.build(m=>{ const Br=FM.brass,y=.99,h=.52; m.box(ship.x,y,ship.z,.27,h,.27,FM.clear,0,31); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) m.box(ship.x+a*.265,y,ship.z+b*.265,.008,h,.008,Br,0,15); for(const b of [-1,1]){ m.box(ship.x,y+h-.008,ship.z+b*.265,.27,.008,.008,Br,0,63); m.box(ship.x+b*.265,y+h-.008,ship.z,.008,.008,.27,Br,0,63); } });   // its glass case
  if(ship) VL.lookAt(c,ship,'Look at the model ship',['The VANE ASCENDANT, a yacht, in a glass case. A brass plate notes it has never left harbour. It gets seasick.']);
  c.use(c.cx,z1-.7,{label:'Look at the view',r:1.2,act:lmkSay(c,LMK.view)});
  for(const k of ['fl','fr','bl']) lmkBigPlant(c,r,k,{pot:0x1c1c1e});
  if(!after){ for(const [mx,mz] of [[x1-4.2,z0+2.6],[x1-1.2,z0+3.2]]){ if(c.canStand(mx,mz)) c.npc({x:mx,z:mz,yaw:PI*.75,role:'Minder',dress:'suit',lines:LMK.minder}); } }
};
VEN.vane={name:'Vane Holdings',door:'Vane Holdings',ex:.8,
  floorName:(i,c)=>i===0?'the lobby':i===c.top?'the top floor':`floor ${i+1}`,
  build(c){ lmkOwnCol(c); if(c.floor===0) return lmkGlassLobby(c); if(c.floor===c.top) return lmkPenthouse(c);
    if(VEN.office&&VEN.office!==VEN.vane) return VEN.office.build(c);
    const r=c.room(c.x0,c.z0,c.x1,c.z1,{name:'open plan',floor:'greycarpet',wall:'white',light:{kind:'panel',col:'cool',k:1.4}}); c.way(); VL.desks(c,r,{}); }};

// ---------------------------------------------------------------- Tolliver Towing: the shed where the impounded cars wait, a car
// up on the lift, Mags under another one, and an office full of tea and grudges
VEN.towyard={name:'Tolliver Towing',door:'Tolliver Towing',ex:.85,
  build(c){ lmkOwnCol(c); const {x0,x1,z0,z1}=c,OX=x0+6.2,OZ=z0+4.8,night=c.night;
    const first=(L,f)=>{ for(const a of L){ const r=f(a); if(r) return r; } return null; };   // the shed has roller doors in every wall: try a few spots
    const shop=c.room(OX,z0,x1,z1,{name:'workshop',floor:'concrete',wall:'brick',light:{kind:'tube',col:'cool',k:1.45,n:[3,2]}});
    const bay=c.room(x0,OZ,OX,z1,{name:'bay',floor:'concrete',wall:'brick',light:{kind:'tube',col:'cool',k:1.4}});
    const off=c.room(x0,z0,OX,OZ,{name:'office',floor:'lino',wall:'mint',light:{kind:'bulb',col:'warm',k:1.2}});
    c.open(shop,bay,{pass:1.3}); c.link(off,bay,{at:x0+4.4,door:0x6a2a22});
    // a car up on the lift under the hoist, another on axle stands in the bay with Mags underneath it
    const lift=c.tryPut('carlift',0,z0+3.4,0); if(lift){ c.put('carbody',0,z0+3.4,0,{y:1.75,col:c.pick([0x8a3f4a,0x2f6a73,0xd19a2c,0x3f5d7a])}); c.put('hoist',0,z0+3.4,0,{y:c.H-.05,nocol:true}); }
    const car=first([[-7.6,2.7],[-7.4,3.3],[-7.7,2.1],[-7.2,1.6]],([x,z])=>c.tryPut('carbody',x,z,PI/2,{col:0x5d7a4a,y0:.3}));
    const job={role:'Mags Tolliver',look:()=>FLK_W.mags.look().look,menu:shopMenu('yardDoor'),label:'Talk to Mags'};
    let mags=car&&c.canStand(car.x+.4,car.z+1.3)?c.npc({...job,x:car.x+.4,z:car.z+1.3,yaw:0,pose:'lie',h:.12}):null;
    if(!mags){ const p=VL.spot(c,bay)||VL.spot(c,shop); if(p) mags=c.npc({...job,x:p[0],z:p[1],yaw:0,pose:'work'}); }
    if(car) VL.lookAt(c,car,'Look at the car',['An impounded Corvo with a parking ticket on every window, including one on the inside.','The bonnet is up. Inside, somebody has written “WHY” in the grime.']);
    // the bench and the tools, with the mechanic at them by day
    let bt=.5; const bench=first([.5,.44,.56,.62,.38],t=>{ const it=c.fit('workbench',shop,'right',t,{w:2.4}); if(it) bt=t; return it; });
    if(bench){ const tw=c.hang('toolwall',shop,'right',bt,1.05,{w:2.2}); VL.lookAt(c,tw||bench,'Look at the tools',LMK.tools);
      if(!night){ const [bx,bz]=VL.front(c,bench,.45); if(c.canStand(bx,bz)) c.npc({x:bx,z:bz,yaw:bench.yaw+PI,role:'Mechanic',dress:'mechanic',pose:'work',lines:LMK.mechanic}); }
      first([bt+.15,bt-.15,bt+.21],t=>c.fit('cabinet',shop,'right',t,{col:0xa8322a,w:.8})); }
    // tyres, oil drums, a pallet of parts, the tyre machine and the extinguisher by the door
    first([[2.5,z0+.45],[-3.9,z1-.5],[4.8,z0+.45]],([x,z])=>c.tryPut('tyres',x,z,0,{n:4}));
    first([[x0+.45,OZ+.45],[OX-.5,z1-.45]],([x,z])=>c.tryPut('tyres',x,z,0,{n:3}));
    for(const [x,z] of [[6.45,z0+.42],[5.8,z0+.45]]) c.tryPut('barrel',x,z,c.rr(0,3));
    first([[3.8,z0+.6],[OX-1.1,z1-.6]],([x,z])=>c.tryPut('pallet',x,z,0,{}));
    first([.42,.36,.5],t=>c.fit('machine',shop,'front',t,{col:0x3f5d7a}));
    first([['front',.33],['right',.3],['back',.4]],([s,t])=>c.fit('extinguisher',shop,s,t));
    const rad=c.tryPut('table',OX+1.2,z0+.45,0,{w:.9,d:.5,col:FM.wood}); if(rad){ c.build(m=>{ m.box(OX+1.2,.77,z0+.45,.18,.11,.07,{c:hex(0x6a2a22)}); m.cyl(OX+1.3,.83,z0+.52,.035,.035,.004,8,FM.dgrey); }); VL.on(c,rad,'Turn the radio up',{act:lmkSay(c,LMK.radio,{sfx:'click'})}); }
    // the office: Mags' desk, the files, the kettle, the keys and the photographs
    const od=c.deskSet(x0+2.2,z0+2.1,0,{w:1.5,d:.75,col:FM.wood,phone:true,papers:true,mug:true}); if(od&&od.chair) VL.seats(c,[od.chair],1,'Sit at Mags’ desk');
    c.fit('filing',off,'back',.75); c.fit('filing',off,'back',.88); c.fit('sofa',off,'front',.7,{n:2,col:FM.olive});
    const kettle=first([.55,.62,.45],t=>c.fit('table',off,'right',t,{w:.8,d:.5,col:FM.wood}));
    if(kettle){ c.build(m=>{ const [x,z]=c.at(kettle,0,0); m.cyl(x,.77,z,.08,.07,.18,10,FM.chrome); m.cyl(x+.2,.77,z+.05,.04,.04,.1,8,FM.white); }); VL.on(c,kettle,'Make a cup of tea',{act:()=>{ const h=VL.freeHeal(5); sfx.pickup&&sfx.pickup(); UI.say('',c.pick(LMK.tea)+(h?` (+${h} health)`:'')); }}); }
    const keys=first([['right',.85],['right',.15],['front',.35]],([s,t])=>c.hang('keyrack',off,s,t,1.3,{})); if(keys) VL.lookAt(c,keys,'Look at the keys',LMK.keys);
    const nb=first([['front',.8],['front',.6],['right',.25]],([s,t])=>c.hang('noticeboard',off,s,t,1.25,{w:1.2})); if(nb) VL.lookAt(c,nb,'Read the noticeboard',LMK.notices);
    const ph=first([['back',.85],['back',.78],['right',.3]],([s,t])=>c.hang('picture',off,s,t,1.45,{w:.9,h:.6})); if(ph) VL.lookAt(c,ph,'Look at the photographs',LMK.photos);
  }};
