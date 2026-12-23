// ============================================================ where people work
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Whole buildings: every floor, stairs or a lift.
// office (Millrow, The Spires, Slagside), warehouse, factory and workshop (the sheds of Slagside), garage (Spanner & Co.),
// carwash (Suds), gunshop (Bait & Tackle: rods at the front, the gun counter at the back).
const WRK={};

// ---------------------------------------------------------------- shared bits
// the same pick on every floor of a building
WRK.sp=(c,list,salt=0)=>list[ihash(c.seed,salt*7+3)%list.length];
WRK.first=(L,f)=>{ for(const a of L){ const r=f(a); if(r) return r; } return null; };
// a grid of ceiling lights for a room, capped so a huge floor does not carry a hundred lamps
WRK.L=(x0,z0,x1,z1,o={})=>({kind:o.kind||'panel',col:o.col||'cool',k:(o.k??1.45)*(o.dim??1),n:[clamp(round((x1-x0)/(o.sp||3.4)),1,o.mx||5),clamp(round((z1-z0)/(o.sp||3.4)),1,o.mz||4)],...(o.x||{})});
// someone in a seat doing something with their hands (typing, phoning, reading): sits, then poses
WRK.sitAs=(c,it,i,o,fn)=>{ const s=it&&it.seats&&it.seats[i]; if(!s||(it.taken&&it.taken.has(i))) return null; const h=s[3]??.46; return c.sit(it,i,{...o,pose:'lie',dy:h-.46,poseFn:(P,q)=>{ poseSit(P); P.la=P.ra=-.4; if(fn) fn(P,q); }}); };
WRK.P={
  type:(P,q)=>{ const t=GAME.t*8+q.off*13; P.tx=.12; P.la=P.ra=-.7; P.lf=-1.25+.12*max(0,sin(t)); P.rf=-1.25+.12*max(0,sin(t*1.27+1)); P.hx=.1; },
  phone:(P,q)=>{ P.tx=.04; P.ra=-1.35; P.rf=-2.3; P.ras=-.25; P.la=-.6; P.lf=-1.25; P.hyw=.18*sin(GAME.t*.6+q.off*5); },
  read:(P,q)=>{ P.la=P.ra=-.95; P.lf=P.rf=-1.45; P.las=-.18; P.ras=-.18; P.hx=.35+.03*sin(GAME.t*.3+q.off*5); },
  listen:(P,q)=>{ P.la=P.ra=-.5; P.lf=P.rf=-1.1; P.hyw=.3*sin(GAME.t*.25+q.off*3); },
  write:(P,q)=>{ P.tx=.22; P.la=-.55; P.lf=-1.35; P.ra=-.75; P.rf=-1.25+.07*sin(GAME.t*7+q.off); P.hx=.32; },
  slump:(P,q)=>{ P.tx=.45; P.hx=.5; P.la=P.ra=-1.0; P.lf=P.rf=-1.4; P.hy+=.004*sin(GAME.t*1.1+q.off); },
};
// standing people doing something: sweeping, mopping, pointing at a screen, leaning over a bench
WRK.S={
  mop:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*2.2+q.off*5; P.tx=.25; P.la=-.85+.3*sin(t); P.ra=-.6+.3*sin(t); P.lf=P.rf=-.7; P.hyw=.2*sin(t*.5); },
  point:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const u=max(0,sin(GAME.t*.7+q.off*3)); P.ra=-1.3*u-.2; P.rf=-.25; P.ras=-.15*u; P.la=-.3; P.lf=-.9; },
  bench:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*3+q.off*7; P.tx=.35; P.hx=.35; P.ra=-.95-.15*sin(t); P.rf=-1.0+.25*sin(t*1.6); P.la=-.85; P.lf=-1.05; },
  hammer:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*4.5+q.off*7,u=max(0,sin(t))**2; P.tx=.3; P.hx=.3; P.ra=-1.5+1.0*u; P.rf=-1.3+.6*u; P.la=-.8; P.lf=-1.1; },
  carry:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=P.ra=-.75; P.lf=P.rf=-1.2; P.las=P.ras=-.25; },
  arms:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=P.ra=-.25; P.lf=P.rf=-2.0; P.las=P.ras=-.45; },
  clip:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.la=-.7; P.lf=-1.55; P.ra=-.65+.05*sin(GAME.t*5+q.off); P.rf=-1.45; P.hx=.25; },
};
// a little something you can have now and then (a cuppa, a drink of water). The healing goes through VL.freeHeal, the one clock for
// the whole island, so the next kettle along can't be chained; each spot also has its own short "you've only just had one" wait.
// Returns an act() for c.use / VL.on: a fresh one per spot.
WRK.treat=(hp,yes,no,wait=20)=>{ let last=-1e9; return ()=>{ const t=GAME.t||0; if(t>=last&&t-last<wait){ UI.say('',pick(no,R),2800); return; } last=t; sfx.click&&sfx.click();
  const h=VL.freeHeal(hp); if(h>0) UI.toast(`+${h} health`); UI.say('',pick(yes,R),3600); }; };
WRK.TEA={office:['You make a cup of something brown and hot in a mug from a conference nobody remembers going to.','The last clean mug says “I SURVIVED THE 2019 RESTRUCTURE”. You make tea in it anyway.','The milk is labelled “ACCOUNTS — DO NOT”. You use a splash. Accounts will never know.'],
  shed:['A brew in a mug that has never, in living memory, been washed. It adds body.','Tea, stewed, two sugars and a fleck of something off the floor. Proper shed tea.','The kettle takes as long to boil as a shift takes to end. Worth it, just.'],
  warehouse:['Tea in a mug from a box of mugs that fell off a lorry. Not this lorry. A different lorry.','The kettle lives on a shelf labelled “KETTLE”, in case it wanders off again.','Strong, sweet, drunk standing up between two forklifts. The proper way.'],
  factory:['Tea from the urn. It has been stewing since the six o’clock shift and has opinions now.','A brew in a mug with somebody else’s name on it. Everybody here drinks from somebody else’s mug.','Tea in a polystyrene cup from the stack by the urn. It squeaks every time you hold it.'],
  workshop:['Tea in a jam jar: the mugs are all full of screws. It tastes faintly of three-in-one oil.','Tea with a fine skin of dust on it. They call it seasoning.','Tea and a biscuit from a tin that used to hold drill bits. Mostly used to.'],
  carwash:['The kettle shares a socket with the pressure washer. You can hear them arguing about it.','Tea that tastes very faintly of cherry foam. Everything here does.','The milk lives in the cool box with the tyre shine. You read both labels twice.'],
  wait:['You’ve only just had one. The kettle hasn’t forgiven you yet.','The kettle is still ticking from the last one. Give it a minute.']};
WRK.tea=(k='office')=>WRK.treat(6,WRK.TEA[k]||WRK.TEA.shed,WRK.TEA.wait,25);
WRK.water=()=>WRK.treat(3,['You take a paper cone of water. It tastes faintly of the building.','The cooler glugs like a drain. You drink it standing up, looking thoughtful, the way everyone does at a cooler.'],['The cooler gurgles at you. You’ve had some.'],15);
// press E at a spot and get one of the lines (or a function's answer)
WRK.say=(c,x,z,label,lines,o={})=>VL.look(c,x,z,label,lines,o);
WRK.sayAt=(c,it,label,lines,o={})=>it?VL.lookAt(c,it,label,lines,o):null;
// the same lines started somewhere else, so two boards on one floor don't open with the same joke
WRK.rot=(L,k)=>{ const n=L.length,i=((floor(k)%n)+n)%n; return L.slice(i).concat(L.slice(0,i)); };
// a works loo: the basin gets the trade's own lines, office or shed
WRK.WASH={office:['The soap dispenser gives you one careful drop, as if it had been told about the budget.','A sign over the basin: “PLEASE LEAVE THIS AREA AS YOU WOULD WISH TO FIND IT.” Underneath, in biro: “empty”.','The tap is on a sensor. It takes three waves and a little pleading, and then it gives you cold.','You wash your hands and catch yourself in the mirror practising a face for the meeting.'],
  shed:['Orange gritty soap that takes the oil off, and a layer of you with it.','A roller towel that last went round sometime in the spring.','The mirror has a crack in it, and beside it a calendar from 2009, still on June.','The tap only runs cold. In winter, they say, it runs colder.'],
  loo:['A toilet, a hook on the door and a laminated notice about saving water. The cistern runs on regardless.','Somebody has wedged a spare roll behind the pipe, the way you would leave a lifebelt.']};
WRK.wc=(c,id)=>{ const g=VL.wc(c,id,{lines:false}),it=g.basin||g.toilet,k=c.seed+c.floor+(id|0); if(it) VL.lookAt(c,it,g.basin?'Wash your hands':'Look around',WRK.rot(g.basin?(c.venue==='office'||c.venue==='vane'?WRK.WASH.office:WRK.WASH.shed):WRK.WASH.loo,k)); return g; };
WRK.spotNear=(c,x,z,r=1.2)=>{ for(let k=0;k<24;k++){ const a=k*2.4,d=.45+r*(k/24),px=x+cos(a)*d,pz=z+sin(a)*d; if(c.roomAt(px,pz)&&c.canStand(px,pz)) return [px,pz]; } return null; };
// people in work clothes
Object.assign(PEDLOOK,{
  wrk_office:()=>makeLook({top:pick([0xdfe8ee,0xf2efe6,0xe9dcc2,0xc9d6dc,0xd8c4c4,0xb8c8b0,0x9cb0c8],R),bot:pick([0x2e3440,0x3f5568,0x4a4136,0x2b2b2d,0x5a5048],R),shoe:pick([0x1b1817,0x3a2a22],R),wear:[R()<.75?'trouser':'skirt','sleeve',pick(['hairS','bun','hairL','hairS'],R),...(R()<.3?['jacket']:[])]}),
  wrk_hivis:()=>makeLook({top:pick([0x3a3f46,0x2e3440,0x4a4c4d],R),bot:pick([0x2b2e31,0x3a3f46,0x23304a],R),shoe:0x1b1817,acc:pick([0xd9e03a,0xe8a02a],R),wear:['trouser','vest','sleeve',R()<.6?'cap':'hairS']}),
  wrk_overall:()=>{ const c=pick([0x2f4f7a,0x3a4a3a,0x23304a,0x5a4a3a],R); return makeLook({top:c,bot:c,shoe:0x1b1817,acc:pick([0x23272b,0x2e3440,0x7a2b26,0x3a3f46],R),wear:['trouser','sleeve',R()<.5?'cap':R()<.5?'beanie':'hairS']}); },
  wrk_welder:()=>makeLook({top:0x5a4a3a,bot:0x2b2e31,shoe:0x1b1817,acc:0x3a3633,wear:['trouser','sleeve','whelm']}),
  wrk_white:()=>makeLook({top:0xf2f2ee,bot:0xf2f2ee,shoe:0xf4f4f0,acc:0x2f6f9a,wear:['trouser','sleeve','cap']}),
  wrk_tackle:()=>makeLook({top:pick([0x3f5d3a,0x6b5a3a,0x2f4f5a],R),bot:pick([0x4a4136,0x3a3f46],R),shoe:0x3a2a1e,acc:0x6b6a3a,wear:['trouser','waist','sleeve',R()<.5?'beanie':'hairS']}),
});

// ---------------------------------------------------------------- furniture for work
// a glazed partition between an office and the open floor: frame, mullions, clear glass with a frosted band at eye level
// (the manifestation, so nobody walks into it). It stands on the line
// between two rooms that are openly linked (ctx.open), so its footprint takes a little of each.
FURN.wrk_glass={w:2,d:.3,h:2.7,col:o=>[[0,0,(o.w||2)/2,.15,o.h||2.7]],build(m,o){ const w=o.w||2,h=o.h||2.7,e=.07,sl=o.sill||0,F=fc(o.frame||0x3a3d40,'GLOSS',{a:.3}),G=FM.clear,n=max(1,round(w/1.25)),sh=FM.clear,g0=sl||.07;
  // the piece stands just off the line between the rooms (its middle must be inside one of them); the glass itself is on the line.
  // o.sill: a solid panel up to that height with a ledge on it (an office window onto a shop floor rather than a glass wall)
  m.box(0,0,e,w/2,.07,.035,F,0,63); m.box(0,h-.07,e,w/2,.07,.035,F,0,63); for(let i=0;i<=n;i++) m.box(-w/2+w*i/n,g0,e,.024,h-.07-g0,.035,F,0,63);
  if(sl){ m.box(0,.07,e,w/2,sl-.07,.05,fc(o.sc||0xcfc8b8),0,63); m.box(0,sl,e,w/2+.005,.035,.08,F,0,63); }
  m.box(0,g0,e,w/2-.02,h-.07-g0,.001,G,0,1); if(!sl) m.box(0,1.02,e,w/2-.03,.14,.006,fc(0xe4ecec,'GLOSS',{a:.35}),0,1|2);
  for(let i=0;i<n;i++){ const x=-w/2+w*(i+.3)/n; m.q([x,1.5,e+.006],[x+.1,1.5,e+.006],[x+.35,2.1,e+.006],[x+.25,2.1,e+.006],sh); } }};
// a rack of servers: a black cabinet with a column of blinking lights
FURN.wrk_server={w:.62,d:1.0,h:2.0,front:.6,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.31,2.0,.5,FM.black); m.box(0,.05,.501,.28,1.9,.004,fc(0x2a2c30,'GLOSS',{a:.5}),0,1);
  for(let i=0;i<14;i++){ const y=.12+i*.13; m.box(0,y,.506,.26,.1,.003,fc(0x3a3d42),0,1); for(let k=0;k<3;k++) if(r()<.7) m.box(-.2+k*.05,y+.04,.509,.012,.012,.002,{c:r()<.7?[.3,1,.45]:[1,.6,.2],m:MAT.GLOW,p:30},0,1); } },light:()=>[[0,.6,1.2,.12,[.4,.9,.6],1.1]]};
// a drawing board on a stand with a high stool in front of it
FURN.wrk_drafting={w:1.2,d:1.3,h:1.25,front:0,col:[[0,-.3,.6,.32,1.1]],seats:[[0,.38,PI,.72]],build(m,o,it,c){ const W=FM.pale,S=FM.steel; for(const s of [-1,1]){ m.tube([s*.5,0,-.55],[s*.5,.8,-.35],.02,4,S); m.tube([s*.5,0,-.05],[s*.5,.8,-.35],.02,4,S); }
  m.q([-.6,.82,-.05],[.6,.82,-.05],[.6,1.22,-.6],[-.6,1.22,-.6],fc(0xf2efe6)); m.box(0,.78,-.05,.6,.03,.03,W,0,63); m.box(0,.82,-.04,.55,.01,.012,FM.dark,0,63);
  m.q([-.45,.85,-.14],[.2,.85,-.14],[.2,1.12,-.5],[-.45,1.12,-.5],fc(0xe6eef2)); m.tube([-.3,.9,-.2],[.35,1.15,-.55],.006,3,FM.dark); m.cyl(-.55,.75,-.3,.02,.02,.5,4,S);
  m.cyl(0,0,.38,.18,.15,.03,8,FM.dgrey); m.tube([0,0,.38],[0,.7,.38],.02,4,S); m.cyl(0,.7,.38,.17,.17,.05,10,fc(o.seat||0x2a2c2e)); }};
// a plan chest: wide flat drawers for drawings
FURN.wrk_planchest={w:1.3,d:.9,h:.92,front:.6,build(m,o){ const W=fc(o.col||0x6b7a7a); m.box(0,0,0,.65,.9,.45,W); m.box(0,.9,0,.66,.02,.46,FM.lgrey,0,63); for(let i=0;i<5;i++){ m.box(0,.06+i*.17,.451,.6,.14,.004,fc(mulc(W.c,1.08)),0,1); m.box(0,.17+i*.17,.457,.2,.012,.008,FM.chrome,0,63); } m.box(.1,.92,0,.45,.01,.3,FM.paper,.1,16); }};
// a projector screen on a stand and a flipchart, for the training rooms
FURN.wrk_screen={w:1.9,d:.5,h:2.1,col:[[0,0,.9,.12,2.1]],build(m){ for(const s of [-1,1]){ m.tube([s*.85,0,0],[s*.85,2.05,0],.015,4,FM.dgrey); m.tube([s*.85,0,-.22],[s*.85,0,.22],.012,4,FM.dgrey); } m.box(0,.75,0,.88,1.25,.01,FM.white,0,63); m.box(0,.75,.011,.84,1.2,.001,{c:[.75,.85,1],m:MAT.SCREEN,s:17,q:1},0,1); m.cyl(0,2.0,0,.05,.05,.001,3,FM.dgrey,false); m.tube([-.9,2.02,0],[.9,2.02,0],.04,6,FM.dgrey); }};
FURN.wrk_flipchart={w:.7,d:.5,h:1.9,col:[[0,0,.3,.2,1.8]],build(m,o,it,c){ const r=rg(c); m.tube([-.3,0,.15],[0,1.8,0],.015,4,FM.dgrey); m.tube([.3,0,.15],[0,1.8,0],.015,4,FM.dgrey); m.tube([0,0,-.3],[0,1.8,0],.015,4,FM.dgrey); m.q([-.33,.85,.06],[.33,.85,.06],[.33,1.75,.02],[-.33,1.75,.02],FM.paper);
  for(let i=0;i<4;i++){ const y=1.6-i*.17,L=.12+r()*.35; m.q([-.25,y,.064],[-.25+L,y,.064],[-.25+L,y+.025,.063],[-.25,y+.025,.063],fc([0x2a3f7a,0x8a2a2a,0x2f6a3a][i%3])); } m.box(0,.84,.09,.33,.03,.04,FM.dgrey,0,63); }};

// ================================================================ the office
WRK.FIRM={spires:['Spire Street Securities','Ashfall Assurance','Harbour Light Finance','Magma Mutual Life','Obsidian Data Services','The Bay Assurance Society','Caldera Consulting','Cinder Bay Mutual'],
  slag:['Slagside Freight Co.','Clinker Logistics','Saltpan Shipping Lines','Basalt Property Management','Pumice & Partners','Brine Telecom','Tidewater Claims Ltd','Fumarole Holdings'],
  mill:['Kiln Lane Lettings','Embers & Lowe, Chartered Accountants','Tephra Telecommunications','The Gull & Anchor Group','Millrow Building Society','Pumice & Partners','Cinder Bay Mutual','Tidewater Claims Ltd']};
// the departments a floor can be, by the kind of layout they get
WRK.DEPTS=[['open','Accounts'],['open','Claims'],['open','Sales'],['open','Payroll'],['open','Underwriting'],['open','Lettings'],['open','Procurement'],['open','Freight Bookings'],
  ['call','Customer Services'],['call','Complaints'],['call','Debt Recovery'],['call','Telesales'],['cell','Legal'],['cell','Human Resources'],['cell','Compliance'],['cell','Audit'],
  ['records','Archives'],['it','IT'],['records','Records'],['studio','Drawing Office'],['studio','Marketing'],['studio','Planning'],['training','Training'],['training','Conference Suite']];
// the firms above the shops (73l_lobby's directory) and the layout each gets
WRK.LOBTYPE=['open','open','open','exec','cell','open','call','call','cell','open','studio','training','cell','open','cell','studio','open','studio','call','records'];
WRK.VANE=[['open','Acquisitions'],['cell','Legal'],['call','Investor Relations'],['open','Treasury'],['cell','Risk'],['records','Records'],['studio','Strategy'],['open','Property'],['training','Board Training'],['cell','Compliance'],['open','Trading'],['it','Systems']];
// what the people on a department's floor are called
WRK.ROLE={Accounts:'Accounts clerk',Claims:'Claims handler',Sales:'Sales rep',Payroll:'Payroll clerk',Underwriting:'Underwriter',Lettings:'Lettings agent',Procurement:'Buyer','Freight Bookings':'Booking clerk',
  'Customer Services':'Call handler',Complaints:'Complaints handler','Debt Recovery':'Debt collector',Telesales:'Telesales agent',Legal:'Solicitor','Human Resources':'HR officer',Compliance:'Compliance officer',Audit:'Auditor',
  Acquisitions:'Analyst','Investor Relations':'Investor relations officer',Treasury:'Treasury analyst',Risk:'Risk analyst',Property:'Surveyor',Trading:'Trader'};
WRK.lobFirm=(c,f)=>typeof LOB!=='undefined'&&LOB.firms?LOB.firms[(c.seed+f*7)%LOB.firms.length]:'Holt Temps';
WRK.firm=c=>c.venue==='vane'?'Vane Holdings':c.U&&c.U.lobby?WRK.lobFirm(c,c.floor):WRK.sp(c,WRK.FIRM[c.district==='The Spires'?'spires':c.district==='Slagside'?'slag':'mill'],1);
WRK.order=c=>{ const r=mulberry(ihash(c.seed,4242)),L=WRK.DEPTS.slice(); for(let i=L.length-1;i>0;i--){ const j=floor(r()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } return L; };
// which department is on floor f: {type, name, firm}
WRK.dept=(c,f=c.floor)=>{
  if(c.venue==='vane'){ const d=WRK.VANE[(f*5+c.seed%7)%WRK.VANE.length]; return {type:d[0],name:d[1],firm:'Vane Holdings'}; }
  if(c.U&&c.U.lobby){ const n=typeof LOB!=='undefined'&&LOB.firms?LOB.firms.length:20,i=(c.seed+f*7)%n,firm=WRK.lobFirm(c,f); return {type:WRK.LOBTYPE[i]||'open',name:firm,firm,lob:true}; }
  const firm=WRK.firm(c); if(f===0) return {type:'lobby',name:'Reception',firm};
  if(c.floors>=3&&f===c.floors-1) return {type:'exec',name:'Directors',firm};
  const d=WRK.order(c)[(f-1)%WRK.DEPTS.length]; return {type:d[0],name:d[1],firm}; };
// a building's colours, the same on every floor
WRK.scheme=c=>{ const r=mulberry(ihash(c.seed,9091)),P=a=>a[floor(r()*a.length)],posh=c.district==='The Spires'||c.venue==='vane',rough=c.district==='Slagside';
  return {carpet:posh?P(['bluecarpet','greycarpet','greycarpet']):rough?P(['lino','greycarpet','lino']):P(['greycarpet','bluecarpet','greencarpet','carpet','lino']),wall:P(['white','plaster','grey','sky','cream','white']),
    hall:posh?P(['terrazzo','bigtile','stone']):P(['tile','lino','bigtile']),part:P([0x6c7a80,0x3f5d7a,0x5d7a6a,0x7a6a5a,0x8a4a3a,0x4a5a6a,0x9a8a6a]),desk:P([FM.pale,FM.oak,FM.white,FM.lgrey,FM.pine]),
    chair:P([FM.black,FM.navy,FM.dgrey,FM.teal,FM.red,FM.black]),frame:P([0x3a3d40,0x2b2e31,0x8d9294,0xe6e2da]),sign:P([0x23304a,0x2f5a4e,0x6a2a28,0x2b2b2d,0x3f5d7a]),
    sofa:P([FM.navy,FM.leather,FM.green,FM.teal,FM.plum]),ink:P([0xf4efe6,0xd9b24a,0xe8e4d8]),posh,rough}; };

WRK.SAY={
  desk:['I’m not ignoring you. I’m ignoring everyone, and you happen to be in it.','The spreadsheet has a tab called “Final”. There is also a tab called “Final (2)”. Nobody trusts either.','We had a meeting about the meetings. It overran.',
    'If you’re from IT, it’s the same thing as last time. If you’re not, I don’t know you.','My out-of-office has been on since March. I’m in. I just like the peace.','They moved my desk nearer the window. I can see the volcano now. It looks busier than me.',
    'Someone keeps eating my yoghurt. I’ve started labelling it “evidence”.','I replied to all once. Once. They still bring it up at Christmas.','Lunch is at one. It has been at one for eleven years. It’s the only thing here that’s never been restructured.',
    'The chair goes down by itself. Very slowly. By four o’clock I’m typing with my chin.'],
  call:['Thank you for holding. — Sorry. Habit.','Your call is important to us. That’s what we’re told to say. I’ve never checked.','Forty calls today. Thirty-nine about the same thing. One about a goat.','The headset leaves a dent. I’ve had this dent since the spring.',
    'If anyone asks for a manager, I am suddenly a manager.','I’ve been on hold to our own switchboard for an hour. I’m calling it research.'],
  cell:['Everything you say may be minuted.','I’d love to help, but I’m not allowed an opinion until Thursday.','There’s a form for that. There’s a form for asking which form.','Confidentially? No. Not confidentially.','We’re not lawyers in here. Well, some of us are. The quiet ones.'],
  records:['Everything’s filed. Finding it is a separate service.','The boxes go back to 1952. So does the smell.','Don’t touch the blue ones. Nobody knows why. We just don’t.','I know where everything is. That’s why they can never let me retire.'],
  it:['Have you tried turning it off and leaving it off?','The servers are fine. They’re just warm. Like me.','Your password can’t be “password”. It can’t be “volcano” either. People have tried.','We’re not ignoring your ticket. We’re ignoring all of them, fairly.'],
  studio:['It’s not a drawing. It’s a proposal with lines.','Don’t breathe on the tracing paper. It remembers.','We’ve redrawn the harbour wall six times. The sea hasn’t noticed.','Mind the plan chest. It has a drawer that bites.'],
  training:['Today’s course is fire safety. The exit is behind you. Don’t look; it spoils the ending.','There’s a certificate at the end. It says you were here.','Break-out session in ten minutes. Nobody ever breaks out.','Please turn your phones off. And on again. Just to be sure they work.'],
  exec:['The directors are in conference. The conference is lunch.','Mr Vane? No. Wrong building. Thank goodness.','Do take a seat. The leather ones are for people we like.','The board meets on Tuesdays. The board is mostly golf.'],
  manager:['My door is always open. It’s glass. It doesn’t really have a choice.','I manage people. Mostly I manage their expectations, downwards.','Targets are up. Morale is “being looked at”.','Sit down. Not that chair — that’s the chair for bad news.','I’ve got five minutes. I’ve had five minutes since 2009.','Have you come about the stapler? Nobody’s owned up about the stapler.'],
  meeting:['Can everyone see my screen? Can anyone? Hello?','Let’s take this offline. Whatever it is. Ideally forever.','Action points: one. Everyone to think about it. Two. Biscuits.','I think we’re all saying the same thing, just louder.'],
  reception:['Good morning. How can I help? Within reason. And within these hours.','Sign in, please. Your name, the time, and what you want. Be honest about the last one.','They’re in a meeting. They’re always in a meeting. I think the meeting is in them.',
    'Lifts and stairs are on the right. Everything’s on the right. It’s that kind of building.','If you’re delivering, it’s round the back. The front is for show.','Take a seat. Someone will be with you shortly. “Shortly” is a company term.'],
  guard:['Building’s shut. I’m open, but I’m not much use to you.','I walk the floors every hour. The floors don’t do anything. That’s how I like them.','Lost? Everyone in here is lost. Most of them are paid for it.','If the alarm goes, follow me. I’ll be the one running.','Sign the book. Everyone signs the book. Nobody reads the book.'],
  cleaner:['Mind the floor, it’s wet. It’s always wet. That’s the job.','You learn a lot from a bin. Accounts eat crisps. Legal eat feelings.','I’ve cleaned this floor for twelve years. Nobody’s ever seen it dry.','They leave the computers on all night. The building hums like it’s thinking.'],
  late:['Go home? I can see my home from here. It’s fine where it is.','Just finishing one thing. I’ve been finishing it since Tuesday.','Don’t tell anyone I’m here. Officially I left at six.','The building’s nicer at night. Nobody asks me anything.'],
  visitor:['I’m here for an interview. I’ve been here for an interview since ten.','They said take a seat. I took two. No one’s noticed.','Is it always this quiet, or is everyone hiding?','I’m delivering a parcel. The parcel’s for someone called “Facilities”.'],
  fridge:['A carton of milk with a name on it, a date on it and a threat on it.','Somebody’s labelled a single grape. “Do not touch. — D.”','A cake with one slice gone and a note: “For the team.” The team is in a meeting.','The light comes on. The fridge, briefly, has hope.'],
  notices:['A washing-up rota. Nobody’s name is on it, in several handwritings.','“Your mother doesn’t work here.” Underneath, in pencil: “She does, actually. Fourth floor.”','A leaving collection for someone. The envelope is mostly buttons.','“The fire drill on Thursday is not optional. Neither is the fire.”'],
  copier:['You press the big green button. The copier thinks about it, then jams out of principle.','It copies one page beautifully and the rest at an angle, like a sulk.','Someone has left the original on the glass: a photocopy of a hand. Bold.','“Paper jam in tray 3.” There is no tray 3.'],
  board:['Three columns: “Now”, “Next”, “Never”. Most things are in “Next”.','A diagram of the company. Every arrow points at a box labelled “Gerald”.','“DO NOT WIPE.” It has been there since spring. Nobody knows what it protects.','Somebody has drawn the volcano and written “Q3” on it.'],
  server:['The racks hum and blink. Somewhere in there is everyone’s holiday photographs.','It’s cold as a cellar in here. The machines like it. The machines get what they want.','A label: “DO NOT UNPLUG”. A second label under it: “SERIOUSLY, DEREK”.'],
  files:['Box files, labelled by year. One just says “Don’t”.','A folder marked “Minutes”. It is hours thick.','A stack of invoices from a company that no longer exists, for a service nobody remembers.'],
};
// the vending machines: the offices', the sheds' (warehouse, factory, workshop) and the yards' (garage, car wash) stock different things
WRK.vendK={office:VL.menu('Vending machine','Exact change only. It means it.',[VL.food('Crisps',2,6,'Salt and vinegar. Mostly salt.'),VL.food('Chocolate bar',2,8,'Slightly bloomed. Still chocolate.'),VL.food('Cereal bar',2,7,'It claims to be good for you. It is not on oath.'),VL.food('Can of cola',2,4,'Cold, fizzing and very slightly dented.',{spice:15})]),
  shed:VL.menu('Vending machine','Somebody has written “KICK HERE” on the side, with an arrow.',[VL.food('Pork scratchings',2,6,'Hairier than advertised. Exactly as hairy as expected.'),VL.food('Chocolate bar',2,8,'It hangs on the spiral for a long moment, then makes up its mind.'),VL.food('Sausage roll',3,10,'From the chilled row: cold pastry, cold sausage, and flakes down your front till home time.'),VL.food('Energy drink',2,4,'It tastes of fizzy batteries. You can hear your own heartbeat for an hour.',{spice:30})]),
  yard:VL.menu('Vending machine','It takes coins slowly, after thinking about each one.',[VL.food('Crisps',2,6,'Ready salted. “Ready” is putting it strongly.'),VL.food('Extra strong mints',1,2,'Your eyes water, then your breath improves, in that order.'),VL.food('Chocolate bar',2,8,'Soft from the warmth of the machine. It bends, then gives up entirely.'),VL.food('Can of lemonade',2,4,'It drops with a bang that turns every head in the place. Open it slowly.',{spice:15})])};
WRK.vendFor=c=>c.venue==='garage'||c.venue==='carwash'?WRK.vendK.yard:c.venue==='warehouse'||c.venue==='factory'||c.venue==='workshop'?WRK.vendK.shed:WRK.vendK.office;

// the open floor: desks in pods, back to back with a screen between. area [x0,z0,x1,z1]; o: {w,d,m (desks a side), max (pods),
// people (share of seats taken), cap (most people), who (npc options), pose, ph (screen height), part, desk, chair colours}
WRK.pods=(c,area,o={})=>{ const w=o.w||1.4,d=o.d||.7,[ax0,az0,ax1,az1]=area,aw=ax1-ax0,ad=az1-az0,sets=[],pods=[],gx=o.gx??1.3,gz=o.gz??.95,pz=2*d+1.7;
  const m0=o.m||(aw>=11?3:aw>=4.6?2:1),px=m0*w; if(aw<w+.3||ad<pz-.3) return {sets,pods,free:[]};
  const nx=max(1,floor((aw+gx)/(px+gx))),nz=max(1,floor((ad+gz)/(pz+gz))),free=[];
  const xs=nx===1?[(ax0+ax1)/2]:Array.from({length:nx},(_,i)=>ax0+px/2+i*(aw-px)/(nx-1)),zs=nz===1?[(az0+az1)/2]:Array.from({length:nz},(_,j)=>az0+pz/2+j*(ad-pz)/(nz-1));
  for(const z of zs) for(const x of xs){ if(pods.length>=(o.max??10)){ free.push([x,z,px,pz]); continue; } let m=0;
    for(let k=m0;k>=1&&!m;k--) for(const dx of [0,.4,-.4]) if(c.fitsBox(x+dx,z,k*w/2+.05,d+.9,0)){ m=k; pods.push({x:x+dx,z,m}); break; }
    if(!m){ free.push([x,z,px,pz]); continue; } const P=pods[pods.length-1];
    for(let i=0;i<m;i++){ const xx=P.x+(i-(m-1)/2)*w;
      for(const s of [-1,1]){ const set=c.deskSet(xx,z+s*(d/2+.04),s<0?PI:0,{w,d,kind:o.kind,col:o.desk,chairCol:o.chair,pc:1,phone:c.chance(o.phone??.35),drawers:c.chance(.6),lamp:false}); set.s=s; sets.push(set); } }
    c.put('partition',P.x,z,0,{w:m*w,h:o.ph||1.12,col:o.part}); }
  // people at their desks, in no particular order
  const L=sets.slice(); for(let i=L.length-1;i>0;i--){ const j=floor(c.rng()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
  let n=min(o.cap??12,round(L.length*(o.people??.55)*c.busy)); const who=o.who||{};
  for(const s of L){ if(n<=0) break; const q=typeof who==='function'?who():who; if(WRK.sitAs(c,s.chair,0,{role:'Clerk',dress:'wrk_office',lines:WRK.SAY.desk,...q},q.fn||(c.chance(.25)?WRK.P.phone:WRK.P.type))) n--; }
  VL.seats(c,sets,.2); return {sets,pods,free}; };
// a desk against a wall with its chair, for small rooms: returns the set or null
WRK.wallDesk=(c,room,sides,o={},ts)=>{ const it=VL.wall(c,'desk',room,sides,{w:o.w||1.3,d:o.d||.7,col:o.col,pc:1,phone:o.phone,lamp:o.lamp,keep:o.keep,...(o.desk||{})},ts); if(!it) return null;
  const [x,z]=c.at(it,0,(o.d||.7)/2+.42),ch=c.tryPut('officechair',x,z,it.yaw+PI,{col:o.chair,into:it}); if(!ch){ c.drop(it); return null; } return {desk:it,chair:ch}; };
// a meeting table with chairs, as central in an area as it fits
WRK.meet=(c,room,o={})=>{ const r=c.R(room),rw=r.x1-r.x0,rd=r.z1-r.z0,along=rw>=rd,L=(along?rw:rd)-2.0,w=clamp(L,1.2,4.2),d=w>2.6?1.2:w>1.7?1.0:.85,n=w>=3.2?8:w>=2.2?6:4,yaw=along?0:PI/2;
  for(const ww of [w,w-.6,w-1.2,w-1.8,1.3]){ if(ww<1.1) continue; const nn=ww>=3.2?n:ww>=2.2?min(n,6):4,dd=ww<1.7?min(d,.9):d,hx=ww/2+(nn>4?.62:.15),hz=dd/2+.66,cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;
    for(const [a,b] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3],[.6,0],[-.6,0],[0,.45],[0,-.45],[.6,.3],[-.6,.3],[.6,-.3],[-.6,-.3],[.9,0],[-.9,0]]){ const x=cx+(along?a:b),z=cz+(along?b:a); if(c.fitsBox(x,z,hx,hz,yaw)) return c.tableSet(x,z,{w:ww,d:dd,n:nn,yaw,chair:o.chair||'officechair',chairCol:o.chairCol,col:o.col||FM.pale}); } } return null; };
// a glazed front between a cell and the floor in front of it (the line z=zl from xa to xb), with an open doorway at x=door
WRK.glass=(c,cell,O,zl,xa,xb,door,frame)=>{ c.open(cell,O,{pass:.9,at:door}); const H=c.H-.02; for(const [a,b] of [[xa+.07,door-.5],[door+.5,xb-.07]]) if(b-a>.3) c.put('wrk_glass',(a+b)/2,zl-.07,0,{w:b-a,h:H,frame}); };
// a row of cells along z0..zc (back band) from xa to xb, made from a wish list [[kind,min,pref],...]; returns the cells {k,x0,x1,id}
WRK.alloc=(B,want)=>{ const L=[]; let s=0; for(const w of want){ if(s+w[1]<=B+1e-6){ L.push({k:w[0],w:w[1],min:w[1],p:w[2]}); s+=w[1]; } } if(!L.length) return L;
  let rest=B-s; const room=L.reduce((a,q)=>a+max(0,q.p-q.w),0); if(room>0){ const f=min(1,rest/room); for(const q of L){ const e=max(0,q.p-q.w)*f; q.w+=e; rest-=e; } }
  if(rest>.01){ const big=L.filter(q=>q.k!=='wc'),T=big.reduce((a,q)=>a+q.w,0)||1; for(const q of big) q.w+=rest*q.w/T; } return L; };
WRK.ORD={office:0,meeting:1,boss:0,quiet:2,copy:3,server:4,store:5,post:5,security:2,kitchen:6,wc:7};
WRK.row=(c,xa,xb,want,za,zb)=>{ const L=WRK.alloc(xb-xa,want).sort((p,q)=>(WRK.ORD[p.k]??3)-(WRK.ORD[q.k]??3)); let x=xa; L.forEach((q,i)=>{ q.x0=x; x+=q.w; q.x1=i===L.length-1?xb:x; });
  for(let i=0;i<L.length-1;i++){ const v=L[i].x1,s=c.snapX(v,.55); if(s!==v&&s-L[i].x0>=L[i].min-.05&&L[i+1].x1-s>=L[i+1].min-.05){ L[i].x1=s; L[i+1].x0=s; } }
  for(const q of L){ q.za=za; q.zb=zb; } return L; };

// what goes in each little room off the floor
WRK.cellOpts=(k,S,lit)=>({wc:{name:'WC',floor:'tile',wall:'white',light:{kind:'bulb',col:'neutral',k:1.15*lit,n:[1,1]}},kitchen:{name:'kitchen',floor:'lino',wall:'mint',light:{kind:'panel',col:'neutral',k:1.3*lit,n:[1,1]}},
  meeting:{name:'meeting room',floor:S.carpet,wall:S.wall,light:{kind:'panel',col:'neutral',k:1.35*lit,n:[1,1]}},office:{name:'office',floor:S.carpet,wall:S.wall,light:{kind:'panel',col:'neutral',k:1.3*lit,n:[1,1]}},
  boss:{name:'office',floor:'oak',wall:S.wall,light:{kind:'pendant',col:'warm',k:1.25*lit,n:[1,1]}},quiet:{name:'quiet room',floor:S.carpet,wall:'sage',light:{kind:'globe',col:'warm',k:1.1*lit,n:[1,1]}},
  copy:{name:'print room',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.3*lit,n:[1,1]}},server:{name:'server room',floor:'rubber',wall:'grey',light:{kind:'tube',col:'cold',k:1.1*lit,n:[1,1]}},
  store:{name:'store room',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.1*lit,n:[1,1]}},post:{name:'post room',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.25*lit,n:[1,1]}},
  security:{name:'security office',floor:'lino',wall:'grey',light:{kind:'tube',col:'cool',k:1.2*lit,n:[1,1]}}}[k]||{name:k,floor:S.carpet,wall:S.wall});
WRK.mkCells=(c,cells,O,S,lit,glassy=true)=>{ for(const q of cells){ q.id=c.room(q.x0,q.za,q.x1,q.zb,WRK.cellOpts(q.k,S,lit)); const zl=q.za<c.R(O).z0+.01&&q.zb>=c.R(O).z0-.01?q.zb:q.za,mx=(q.x0+q.x1)/2;
    if(glassy&&(q.k==='meeting'||q.k==='office'||q.k==='boss')&&q.x1-q.x0>=2.5){ const door=q.x1-q.x0>3.4?mx+c.rr(-.6,.6):mx; WRK.glass(c,q.id,O,zl,q.x0,q.x1,door,S.frame); q.door=door; q.glass=true; }
    else { const door=q.k==='kitchen'?false:true; q.door=mx; c.link(q.id,O,{door,w:q.k==='kitchen'?1.0:.85,at:mx}); } } return cells; };
// who has the private offices on a floor: the head of the department first, then the rest of the management
WRK.mgr=(c,D)=>{ const L=D&&!D.lob&&WRK.ROLE[D.name]?[`Head of ${D.name}`,'Manager','Deputy manager','Team leader','Senior manager']:['Manager','Office manager','Deputy manager','Team leader','Senior manager']; return L[(c.mgrN=(c.mgrN||0)+1)-1]||'Manager'; };
WRK.fitCell=(c,q,D,S,day)=>{ const id=q.id,r=c.R(id),w=r.x1-r.x0,dd=r.z1-r.z0;
  // the wall away from the doorway is the one to furnish against
  const away=q.za===c.z0?'back':'front',near=away==='back'?'front':'back',k=q.k;
  if(k==='wc'){ WRK.wc(c,id); return; }
  if(k==='kitchen'){ const kit=VL.kitchen(c,id,{small:true,table:false}),u=kit.units; if(u){ const [x,z]=c.at(u,u.o.w/2-.35,0); c.put('coffee',x,z,u.yaw,{y:.92}); VL.on(c,u,'Make a cup of tea',{act:WRK.tea()}); }
    if(kit.fridge) VL.lookAt(c,kit.fridge,'Look in the fridge',WRK.SAY.fridge);
    const v=VL.wall(c,'vending',id,['left','right',near,away],{col:c.pick([0x2f5d8a,0xc2452a,0x2f6f4b])},[.5,.25,.75]); if(v) VL.on(c,v,'Use the vending machine',{menu:WRK.vendFor(c)});
    if(dd*w>9){ const t=VL.table(c,id,{round:true,w:.8,n:2,chair:'cafechair',col:FM.white}); if(t&&day&&c.chance(.45)) VL.sitAt(c,t.chairs[0],{role:'Colleague',dress:'wrk_office',lines:['I’m not on a break. I’m between tasks. It’s a big between.','Don’t mind me. I’m hiding from a spreadsheet.','The good mugs went in 2014. We don’t talk about it.','Kettle’s just boiled. That’s the best news I’ve had all week.']}); if(t) VL.seats(c,t,1); }
    const nb=c.hang('noticeboard',id,'left',.5,1.3)||c.hang('noticeboard',id,'right',.5,1.3)||c.hang('noticeboard',id,near,.25,1.3); if(nb) VL.lookAt(c,nb,'Read the notices',WRK.SAY.notices,{d:.5});
    VL.wall(c,'watercooler',id,['left','right',near],{},[.2,.8]); return; }
  // the screen goes at the end of the table, where the whole table can see it: a side wall when the room (and so the table) runs
  // across, the far wall when it runs back; not behind the chairs down one side of a deep room
  if(k==='meeting'){ const t=WRK.meet(c,id,{chairCol:S.chair,col:S.desk}),ends=w>=dd?['left','right']:[away,'left','right'];
    const sc=WRK.first(ends,e=>c.hang('screenwall',id,e,.5,1.0,{w:min(1.8,(e==='left'||e==='right'?dd:w)-.6),h:1.0,text:1}))||c.hang('board',id,away,.5,1.0,{w:min(1.8,w-.6),h:1.0,kind:'white'});
    if(sc) WRK.sayAt(c,sc,sc.kind==='board'?'Read the whiteboard':'Look at the presentation',WRK.rot(sc.kind==='board'?WRK.SAY.board:['Slide 14 of 96: “Where We Are”. A picture of a ship. It is not clear whose.','A pie chart with one slice. The slice is labelled “Other”.','“Synergies (cont.)”','A graph going up and to the right. The axes have no labels. Nobody has asked.'],c.seed+c.floor+(c.wrkRot=(c.wrkRot||0)+1)),{d:.6,r:2.4});   // (a big screen: you can read it from across the table)
    // (and nobody sits with their back to the slides: where the screen is on a long wall, the chairs on its side stay empty)
    if(t&&day&&c.chance(.6)){ let n=0; for(const ch of t.chairs){ if(n>=c.ri(2,4)) break; if(sc&&sin(ch.yaw)*sin(sc.yaw)+cos(ch.yaw)*cos(sc.yaw)>.5) continue; if(c.chance(.65)&&WRK.sitAs(c,ch,0,{role:'Colleague',dress:'wrk_office',lines:WRK.SAY.meeting},c.chance(.5)?WRK.P.listen:WRK.P.write)) n++; }
      if(sc&&n){ const p=WRK.spotNear(c,...VL.front(c,sc,.55),.6); if(p) c.npc({x:p[0],z:p[1],yaw:atan2(r.x0+w/2-p[0],r.z0+dd/2-p[1]),role:'Presenter',dress:'wrk_office',poseFn:WRK.S.point,lines:WRK.SAY.meeting}); } }
    if(t) VL.seats(c,t,.5); VL.corners(c,'plant',id,{},['fl','fr','bl','br']); return; }
  if(k==='office'||k==='boss'){ const big=k==='boss',DO={w:big?1.7:1.4,d:.8,col:big?FM.walnut:S.desk,pc:1,phone:true,lamp:!day,turn:PI},dk=VL.wall(c,'desk',id,[away],{...DO,gap:.95},[.5,.4,.6])||WRK.byWall(c,'desk',id,away,[.5,.4,.6],DO,.95);
    let set=null; if(dk){ const [x,z]=c.at(dk,0,.4+.42),ch=c.tryPut('officechair',x,z,dk.yaw+PI,{col:big?FM.leather:S.chair,into:dk}); if(ch) set={desk:dk,chair:ch}; else c.drop(dk); }
    if(set){ for(const s of [-1,1]){ const [x,z]=c.at(set.desk,s*.38,-(.4+.42)); c.tryPut('chair',x,z,set.desk.yaw,{col:FM.dgrey}); }
      if(day&&c.chance(.75)) WRK.sitAs(c,set.chair,0,{role:big?'Director':WRK.mgr(c,D),dress:big?'suit':'wrk_office',lines:big?WRK.SAY.exec:WRK.SAY.manager},c.chance(.4)?WRK.P.phone:WRK.P.type); else VL.seats(c,set,1); }
    VL.wall(c,'filing',id,['left','right'],{},[.15,.85]); if(big) VL.wall(c,'bookcase',id,['left','right'],{w:1.0},[.5,.3,.7]); else VL.wall(c,c.chance(.5)?'bookcase':'filing',id,['right','left'],{},[.85,.15]);
    VL.corners(c,c.chance(.5)?'bigplant':'plant',id,{},['fl','fr','bl','br']); c.hang('picture',id,c.chance(.5)?'left':'right',.5,1.45,{w:.8,h:.55}); return; }
  if(k==='quiet'){ VL.corners(c,'armchair',id,{col:S.sofa},['bl','br']); VL.corners(c,'lamp',id,{},['br','bl']); VL.corners(c,'bigplant',id,{},['fl','fr']); const s=c.items.filter(it=>it.kind==='armchair'&&c.roomAt(it.x,it.z)===r); VL.seats(c,s,1); return; }
  if(k==='copy'){ const cp=VL.wall(c,'copier',id,[away,'left','right'],{},[.5,.3,.7]); if(cp) VL.lookAt(c,cp,'Use the photocopier',WRK.SAY.copier,{sfx:'beep'}); VL.wall(c,'shelf',id,['left','right'],{w:1.2,d:.45,h:1.8,col:FM.lgrey},[.5,.3,.7]); VL.wall(c,'filing',id,['right','left',away],{},[.2,.8]); c.hang('noticeboard',id,'left',.5,1.3); return; }
  if(k==='server'){ const L=c.along('wrk_server',id,away,{gap:.02,max:6},{}); if(dd>3) c.along('wrk_server',id,'left',{gap:.02,max:3,from:.25},{}); if(L.length) VL.lookAt(c,L[0],'Listen to the servers',WRK.SAY.server,{d:.5}); c.lamp((r.x0+r.x1)/2,(r.z0+r.z1)/2,1.2,{k:.25,col:[.4,.9,.6],r:2.2,room:id}); return; }
  if(k==='store'||k==='post'){ const sh=VL.store(c,id,{goods:k==='post'?'mixed':'books',max:3,crates:min(w,dd)>=2.7?1:0}); if(sh.length) VL.lookAt(c,sh[0],k==='post'?'Look through the post':'Look at the box files',k==='post'?['Parcels for people who left in the spring.','A sack marked “INTERNAL” containing one envelope and a sandwich.','A letter addressed to “The Person In Charge”. Nobody has opened it, for safety.']:WRK.SAY.files,{d:.5}); return; }
  if(k==='security'){ const set=WRK.wallDesk(c,id,[away,'left','right'],{w:1.4,chair:FM.black,desk:{col:FM.lgrey}}); const sc=c.hang('screenwall',id,away,.5,1.25,{w:min(2,w-.5),h:.85,tint:[.55,.75,.65],s:23,text:0})||c.hang('tvwall',id,'left',.5,1.3,{w:.9});
    if(sc) WRK.sayAt(c,sc,'Watch the cameras',['Twelve screens of empty corridor. One has a moth.','The car park, the bins, the back door, the bins again from another angle.','Somebody on floor three is dancing in the lift. Badly.'],{d:.7});
    if(set&&(c.night||!c.isOpen||c.chance(.5))) WRK.sitAs(c,set.chair,0,{role:'Security guard',dress:'guard',lines:WRK.SAY.guard},WRK.P.slump); VL.wall(c,'keyrack',id,['left','right'],{},[.5]); return; } };

// the floor of a department: cells along the back wall left of the stairs, the stair or lift hall, and the open floor
WRK.officeFloor=(c,D,S)=>{ const {x0,x1,z0,z1}=c,k=c.core,shut=!c.isOpen,night=c.night,day=c.isOpen&&c.busy>.2,lit=shut?(night?.45:.7):1,T=D.type;
  let bd=clamp(c.D*.3,3.2,5.6); if(k) bd=max(bd,k.z1-z0); const xb=k?k.x0:x1;
  if(c.D-bd<4.4||xb-x0<3.4) return WRK.smallFloor(c,D,S);
  const zc=z0+bd,OF={name:T==='exec'?'reception':'open plan',floor:T==='exec'?'oak':T==='records'||T==='it'?'lino':S.carpet,wall:S.wall,light:WRK.L(x0,zc,x1,z1,{col:T==='exec'?'warm':'cool',k:1.45,dim:lit,kind:T==='exec'?'pendant':'panel',sp:3.6})};
  // a band of offices along the front wall too for the legal floors and the directors
  let zf=z1; const front=(T==='cell'||T==='exec')&&z1-zc>=8.2; if(front) zf=z1-clamp((z1-zc)*.4,3.2,4.4);
  const O=c.room(x0,zc,x1,zf,OF); let hall=null;
  if(k){ hall=c.room(k.x0,z0,x1,zc,{name:k.lift?'lift lobby':'stairs',floor:S.hall,wall:S.wall,light:{kind:'panel',col:'neutral',k:1.3*lit,n:[1,1]}}); c.open(hall,O,{pass:1.2}); }
  c.way();
  const B=xb-x0,two=B>=13;
  const W0=[['wc',1.6,2.1],...(two?[['wc',1.6,2.0]]:[]),...(T==='exec'&&!front?[['boss',2.8,4.2]]:[]),['kitchen',2.2,3.2]];
  const want={open:[['meeting',3.0,4.6],['office',2.6,3.4],['copy',2.0,2.6],['office',2.6,3.4],['meeting',3.0,4.4],['store',2.0,2.6]],call:[['meeting',3.0,4.0],['office',2.6,3.2],['quiet',2.4,3.0],['store',2.0,2.8],['office',2.6,3.2]],
    cell:[['meeting',3.0,4.4],['store',2.0,2.6],['copy',2.0,2.6],['meeting',3.0,4.0]],records:[['office',2.6,3.2],['copy',2.0,2.6],['store',2.0,3.0],['meeting',3.0,4.0]],it:[['server',2.2,3.4],['office',2.6,3.2],['store',2.0,2.8],['server',2.2,3.0]],
    studio:[['meeting',3.0,4.4],['store',2.0,2.8],['office',2.6,3.2],['copy',2.0,2.6]],training:[['store',2.0,2.6],['meeting',3.0,4.2],['office',2.6,3.0],['quiet',2.4,3.0]],exec:front?[['store',2.0,2.6],['meeting',3.0,4.4],['copy',2.0,2.6]]:[['meeting',3.0,4.4],['boss',2.8,3.8],['store',2.0,2.6]]}[T]||[];
  const cells=WRK.mkCells(c,WRK.row(c,x0,xb,[...W0,...want],z0,zc),O,S,lit);
  if(two){ const w=cells.filter(q=>q.k==='wc'); if(w[1]){ VL.dress(c,w[0].id,{name:'ladies'}); VL.dress(c,w[1].id,{name:'gents'}); } }
  let fr=[]; if(front){ const ks=T==='exec'?['boss','meeting','boss','meeting']:['office','office','office','office','office','office','office','office']; const xs=VL.cuts(c,x0,x1,T==='exec'?max(4.6,c.W/3):3.4,'x',2.6);
    for(let i=0;i<xs.length-1;i++){ const kk=T==='exec'&&xs.length===2?'boss':ks[i%ks.length]; fr.push({k:kk,x0:xs[i],x1:xs[i+1],za:zf,zb:z1,min:2.6}); }
    if(T==='exec'&&fr.length>=2&&fr.length<=3){ fr.sort((p,q)=>(q.x1-q.x0)-(p.x1-p.x0)); fr[0].k='meeting'; fr[0].big=true; for(let i=1;i<fr.length;i++) fr[i].k='boss'; fr.sort((p,q)=>p.x0-q.x0); }
    WRK.mkCells(c,fr,O,S,lit); for(const q of fr) if(q.k==='boss'||q.big) VL.dress(c,q.id,{floor:T==='exec'?'oak':S.carpet,name:q.k==='boss'?'director’s office':'boardroom'}); }
  if(T==='exec') for(const q of cells) if(q.k==='boss'||q.k==='meeting') VL.dress(c,q.id,{name:q.k==='boss'?'director’s office':'boardroom'});
  for(const q of [...cells,...fr]) WRK.fitCell(c,q,D,S,day);
  if(!cells.some(q=>q.k==='kitchen')) WRK.teaPoint(c,O,['left','right','back']);
  WRK.openFloor(c,O,hall,D,S,{day,shut,night,zc,zf});
  WRK.night(c,O,D,S,{day,shut,night});
};
// what is on the open floor, by department
WRK.openFloor=(c,O,hall,D,S,f)=>{ const K={keep:false},r=c.R(O),T=D.type,ax=[r.x0+.55,r.z0+.75,r.x1-.55,r.z1-.6],aw=ax[2]-ax[0],ad=ax[3]-ax[1],lines=WRK.SAY[T==='open'?'desk':T]||WRK.SAY.desk,who={role:WRK.ROLE[D.name]||'Clerk',dress:'wrk_office',lines};
  // the sign for the department, by the way in
  let main=null;
  if(T==='open'||T==='cell'||T==='exec'&&r.z1-r.z0>4){ const ex=T==='exec'; if(!ex) main=WRK.pods(c,ax,{part:S.part,desk:S.desk,chair:S.chair,who,max:T==='cell'?4:10,cap:T==='cell'?6:12,people:f.day?.6:0});
    else { const PO={w:1.5,col:FM.walnut,chair:FM.leather,phone:true,keep:false},pa=WRK.wallDesk(c,O,['left','right'],PO,[.5,.3,.7])||WRK.first([['left',.5],['right',.5],['back',.3],['back',.7],['front',.3]],([s,t])=>WRK.deskAt(c,O,s,t,PO)); if(pa&&f.day) WRK.sitAs(c,pa.chair,0,{role:'Personal assistant',dress:'suit',lines:WRK.PA},WRK.P.type);
      const so=WRK.wallAny(c,'sofa',O,['front','left','right'],{n:3,col:S.sofa,keep:false},[.5,.3,.7]); if(so){ const [x,z]=c.at(so,0,1.0),ct=c.tryPut('coffeetable',x,z,so.yaw,{w:1.1,into:so,mag:1}); if(ct) WRK.mags(c,ct,D); VL.seats(c,so,1); if(f.day&&c.chance(.5)) VL.sitAt(c,so,{role:'Visitor',lines:WRK.SAY.visitor},1); }
      VL.rug(c,O,{w:min(4,aw-1),d:min(2.4,ad-1),col:0x6a2a28}); VL.corners(c,'bigplant',O,K,['fl','fr','bl']);
      c.hang('picture',O,'right',.5,1.4,{w:1.1,h:.7}); }
  } else if(T==='call'){ main=WRK.pods(c,ax,{w:1.2,m:aw>=10?4:aw>=5?3:2,ph:1.35,part:S.part,desk:FM.lgrey,chair:S.chair,who:{...who,role:WRK.ROLE[D.name]||'Call handler',lines:WRK.SAY.call,fn:WRK.P.phone},max:9,cap:13,people:f.day?.75:0,phone:1});
    const wb=WRK.first(['left','right'],s=>c.hang('screenwall',O,s,.5,1.55,{w:2.0,h:.9,text:1,tint:[.4,.9,.6],s:31}))||WRK.first([.3,.5,.7],t=>c.hang('screenwall',O,'back',t,1.6,{w:1.6,h:.8,text:1,tint:[.4,.9,.6],s:31}))
      ||WRK.first(['back','left','right','front'],s=>{ const it=WRK.byWall(c,'tvunit',O,s,[.5,.3,.7],{col:FM.dgrey},.05); if(!it) return null; const [x,z]=VL.front(c,it,1.0); if(c.canStand(x,z)) return it; c.drop(it); return null; });
    if(wb) VL.look(c,...VL.front(c,wb,1.0),'Read the wallboard',[()=>`Calls waiting: ${3+floor(R()*30)}. Longest wait: ${floor(R()*50)} minutes. A smiley face that has been switched off.`,()=>`Calls answered today: ${200+floor(R()*400)}. Calls about the volcano: ${floor(R()*60)}. Calls about a goat: 1.`,'“Average handling time” is in red. Somebody has drawn a sad face on the red.']);
    if(f.day){ const p=VL.spot(c,O); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Team leader',dress:'wrk_office',poseFn:WRK.S.clip,lines:['Keep them under four minutes. Unless they’re nice. Then also under four minutes.','We’re a family here. A family with targets.','I used to be on the phones. Now I’m on the phones about the phones.','Lunch is staggered. So is morale.']}); }
  } else if(T==='records'||T==='it'){ const it=T==='it',rw=it?.62:1.8,rd=it?1.0:.62,staff={role:it?'Technician':'Archivist',dress:'wrk_office',lines:WRK.SAY[T]};
    // whoever keeps them first: desks by the side walls (or, where the walls are glass, back to back at the near end)
    const ds=[]; for(const s of ['left','right']){ const set=WRK.wallDesk(c,O,[s],{w:1.4,col:S.desk,chair:S.chair,phone:true,keep:false},[.5,.3,.7,.15,.85]); if(set) ds.push(set); }
    if(!ds.length) ds.push(...WRK.island(c,[ax[0],ax[1],ax[0]+min(aw,3.6),ax[3]],2,{col:S.desk,chair:S.chair,part:S.part}));
    if(f.day) for(const set of ds) WRK.sitAs(c,set.chair,0,staff,WRK.P.type); VL.seats(c,ds,.5);
    // then rows of shelving (or racks) across the rest of the floor
    const zs=[]; for(let z=ax[1]+.7;z<ax[3]-.5;z+=rd+1.25) zs.push(z); let n=0,first=null;
    const run=it?6:3,x0r=ax[0]+(aw>8?2.8:.9);
    for(const z of zs){ let x=x0r,i=0; while(x+rw/2<ax[2]-.75&&n<(it?30:24)){ const p=it?c.tryPut('wrk_server',x,z,(zs.indexOf(z)%2?0:PI),{}):c.tryPut('shelf',x,z,0,{w:1.8,d:.62,h:2.1,double:true,goods:c.chance(.6)?'books':'mixed',col:FM.steel}); if(p){ n++; if(!first) first=p; } x+=rw+(it?.02:.04); if(++i%run===0) x+=1.3; } }
    if(first) VL.lookAt(c,first,it?'Listen to the servers':'Look along the shelves',it?WRK.SAY.server:WRK.SAY.files,{d:.5});
    const tr=VL.spot(c,O); if(tr) c.tryPut('trolley',tr[0],tr[1],c.rr(-.5,.5),{kind:'post'});
    if(f.day&&!ds.length){ const p=VL.spot(c,O); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),...staff,poseFn:WRK.S.clip}); }
    if(it) c.lamp((r.x0+r.x1)/2,(r.z0+r.z1)/2,1.4,{k:.3,col:[.4,.9,.6],r:4,room:O});
  } else if(T==='studio'){ const sets=[],big=ad>13&&aw>12,nz=max(1,floor(((big?min(ad*.5,10):ad)-.4)/2.4)),nx=max(1,min(big?10:7,floor((aw-.4)/1.75))),rows=min(nz,max(1,ceil((big?28:16)/nx))),lay=big||nz>rows;
    for(let j=0;j<rows;j++){ const z=ax[1]+1.2+j*2.4; for(let i=0;i<nx;i++){ const x=ax[0]+(aw-(nx-1)*1.75)/2+i*1.75; const p=c.tryPut('wrk_drafting',x,z,PI,{}); if(p) sets.push(p); } }
    if(lay){ const zt=ax[1]+1.2+rows*2.4+.4,t=c.tryPut('table',(ax[0]+ax[2])/2,zt,0,{w:2.6,d:1.2,col:FM.pale}); if(t){ c.build(m=>{ for(let k=0;k<3;k++) m.box(t.x-.8+k*.8,.77,t.z+(k%2?.15:-.2),.3,.004,.42,FM.paper,(k-1)*.12,16); });
      VL.lookAt(c,t,'Look at the plans',['A site plan for a car park, with the volcano marked “existing feature”.','Three versions of the same staircase. In one of them it goes nowhere. It is the one they chose.','A drawing of the harbour with a pier that has been rubbed out and drawn back in four times.'],{d:.5});
      if(f.day){ for(const s of [-1,1]){ const p=WRK.spotNear(c,...c.at(t,s*.8,1.0),.4); if(p) c.npc({x:p[0],z:p[1],yaw:t.yaw+PI,role:s<0?'Architect':'Engineer',dress:s<0?'suit':'wrk_office',poseFn:WRK.S.bench,lines:WRK.SAY.studio}); } } } }
    let n=f.day?min(8,round(sets.length*.6*c.busy)):0; for(const p of sets){ if(n<=0) break; if(c.chance(.7)&&WRK.sitAs(c,p,0,{role:'Draughtsman',dress:'wrk_office',lines:WRK.SAY.studio},WRK.P.write)) n--; }
    // a big floor: the rest of it is desks for the people who turn the drawings into letters
    if(big){ const zp=ax[1]+1.2+rows*2.4+2.2; if(ax[3]-zp>3.5) main=WRK.pods(c,[ax[0],zp,ax[2],ax[3]],{part:S.part,desk:S.desk,chair:S.chair,who,max:8,cap:10,people:f.day?.55:0}); }
    VL.seats(c,sets,.3); if(sets[0]) VL.lookAt(c,sets[0],'Look at the drawings',['A harbour wall, drawn very carefully, with a note: “sea to be confirmed”.','Elevation of a car park. Someone has added a dragon on the roof in pencil.','A plan of this floor. You are, apparently, a filing cabinet.'],{d:.9});
    for(const s of ['left','right']) VL.wall(c,'wrk_planchest',O,[s],K,[.5,.3,.7]); for(const s of ['left','right']) c.hang('board',O,s,.5,1.1,{w:min(2.4,(r.z1-r.z0)*.5),h:1.0,kind:'cork'});
  } else if(T==='training'){ const scr=c.tryPut('wrk_screen',r.x0+.75,(r.z0+r.z1)/2,PI/2,{})||c.tryPut('wrk_screen',r.x0+.75,(r.z0+r.z1)/2+1,PI/2,{}); const rows=[];
    if(scr){ const lec=c.tryPut('lectern',r.x0+1.7,scr.z+1.55,-PI/2,{})||c.tryPut('lectern',r.x0+1.7,scr.z-1.55,-PI/2,{}); WRK.sayAt(c,scr,'Watch the slides',['“Module 3: Lifting Correctly”. A man in a photograph lifts a box incorrectly, for contrast.','“Any Questions?” There is one, in very small type: “Why?”','A slide that just says “Fire”. Then, after a pause: “Exits”.'],{d:1.2});
      if(f.day&&lec){ const p=WRK.spotNear(c,...c.at(lec,0,.6),.5); if(p) c.npc({x:p[0],z:p[1],yaw:PI/2,role:'Trainer',dress:'suit',poseFn:WRK.S.point,lines:WRK.SAY.training}); } }
    for(let x=r.x0+2.8;x<r.x1-1.0;x+=2.0) for(let z=ax[1]+.9;z<ax[3]-.7;z+=1.9){ if(rows.length>=16) break; if(!c.fitsBox(x+.3,z,.66,.88,0)) continue; const t=c.put('table',x,z,PI/2,{w:1.6,d:.6,col:S.desk}); const ch=[]; for(const s of [-1,1]){ const p=c.put('officechair',x+.62,z+s*.4,-PI/2,{col:S.chair}); ch.push(p); } rows.push({table:t,chairs:ch}); }
    let n=f.day?min(12,round(rows.length*2*.55*c.busy)):0; for(const s of rows) for(const ch of s.chairs){ if(n<=0) break; if(c.chance(.6)&&WRK.sitAs(c,ch,0,{role:'Trainee',dress:'wrk_office',lines:['I’m only here for the certificate. And the biscuits. Mostly the biscuits.','We’ve done this course before. It’s the same course. We’ve changed.','Is there a test? There’s always a test. The test is staying awake.','I put my hand up an hour ago. Nobody’s noticed. I’m committed now.']},c.chance(.5)?WRK.P.listen:WRK.P.write)) n--; }
    VL.seats(c,rows,.3); VL.wall(c,'wrk_flipchart',O,['right'],K,[.3,.7]);
  }
  // around the edges: filing, the printer, plants, a board, a clock
  if(T==='open'||T==='call'||T==='cell'){ VL.wall(c,'filing',O,['right','left'],K,[.15,.85,.3]); VL.wall(c,'filing',O,['left','right'],K,[.2,.8]);
    const cp=VL.wall(c,'copier',O,['right','left','back'],K,[.5,.3,.7]); if(cp) VL.lookAt(c,cp,'Use the photocopier',WRK.SAY.copier,{sfx:'beep'});
    const bd=WRK.first([['left',.5],['right',.5],['left',.3],['right',.7]],([s,t])=>c.hang('board',O,s,t,1.0,{w:1.8,h:1.0,kind:'white'})); if(bd) VL.lookAt(c,bd,'Read the whiteboard',WRK.SAY.board,{d:.6}); }
  if(main&&main.free&&main.free.length){ let k=0; for(const [x,z] of main.free){ if(k++>3) break; if(k%2){ const so=c.tryPut('sofa',x,z-.45,0,{n:2,col:S.sofa}); if(so){ c.tryPut('coffeetable',x,z+.45,0,{w:.9,into:so,mag:1}); VL.seats(c,so,1); } } else { c.tryPut('bigplant',x-.6,z,0,{}); c.tryPut('bigplant',x+.6,z,0,{}); } } }
  VL.wall(c,'watercooler',O,['left','right'],K,[.08,.92]); const wc=c.items.find(it=>it.kind==='watercooler'&&c.roomAt(it.x,it.z)===r); if(wc) VL.on(c,wc,'Have a drink of water',{act:WRK.water()});
  VL.corners(c,'bigplant',O,K,['fl','fr']); VL.corners(c,'plant',O,K,['lb','rb','lf','rf']); c.hang('clock',O,'left',.5,2.05)||c.hang('clock',O,'right',.5,2.05);
  if(hall){ VL.corners(c,'plant',hall,{},['lb','fl']); }
  // the firm's sign (and on the directors' floor the founder's portrait) go up last, where nothing stands in front of them
  WRK.hangIn(c,[...[.08,.2,.35,.5,.65,.8,.92].map(t=>[O,'back',t]),[hall,'left',.5],[hall,'left',.25],[hall,'left',.88],[O,'left',.12],[O,'right',.12],[O,'left',.5],[O,'right',.5]],'sign',1.85,{w:1.4,h:.32,col:S.sign,ink:S.ink},'Read the sign',[D.lob||D.name===D.firm?`${D.firm}. Visitors by appointment. Appointments by appointment.`:`${D.firm} — ${D.name}. Please wait to be noticed.`],.6);
  if(T==='exec') WRK.hangIn(c,[[O,'left',.5],[O,'right',.5],[O,'left',.3],[O,'right',.7],[hall,'left',.5],[hall,'left',.88],[O,'back',.3],[O,'back',.7],[O,'left',.7],[O,'right',.3]],'picture',1.4,{w:1.1,h:.75},'Look at the portrait',WRK.PORTRAIT,.7);
};
// after hours: the cleaner, the one who never goes home, the guard on his round
WRK.night=(c,O,D,S,f)=>{ if(f.day) return; const r=c.R(O),dark=!c.isOpen; if(!dark&&c.busy>.2) return; const h=c.hour,clean=(c.seed+c.floor)%3!==0;
  if(clean&&(h>=17||h<7)){ const p=VL.spot(c,O); if(p){ for(const [dx,dz] of [[.8,0],[-.8,0],[0,.8],[0,-.8]]) if(c.tryPut('trolley',p[0]+dx,p[1]+dz,0,{kind:'clean',keep:true})) break;   /* never where it shuts off a doorway or a desk */ const q=c.canStand(p[0],p[1])?p:VL.spot(c,O); if(q) c.npc({x:q[0],z:q[1],yaw:c.rr(-PI,PI),role:'Cleaner',dress:'cleaner',poseFn:WRK.S.mop,lines:WRK.SAY.cleaner}); } }
  const chairs=c.items.filter(it=>it.kind==='officechair'&&!(it.taken&&it.taken.size)&&c.roomAt(it.x,it.z)===r);
  if(chairs.length&&h>=17&&(!clean||(c.seed+c.floor)%2===0)){ const ch=chairs[floor(c.rng()*chairs.length)]; const p=WRK.sitAs(c,ch,0,{role:'Late worker',dress:'wrk_office',lines:WRK.SAY.late},WRK.P.type); if(p){ const [x,z]=c.at(ch,0,.75); c.lamp(x,z,1.05,{k:.45,col:'warm',r:2.6,room:O}); } }
  else if(!clean){ const p=VL.spot(c,O); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Security guard',dress:'guard',pose:'stand',lines:WRK.SAY.guard}); } };
// a desk and its chair against a wall: fit first; on a wall of glass, where fit says no, straight up against the glass
WRK.deskAt=(c,room,side,t,o={})=>{ const w=o.w||1.3,P={w,d:.7,col:o.col,pc:1,phone:o.phone,lamp:o.lamp},dk=c.fit('desk',room,side,t,{...P,keep:o.keep})||WRK.byWall(c,'desk',room,side,[t],P,.04); if(!dk) return null;
  const [x,z]=c.at(dk,0,.35+.42),ch=c.tryPut('officechair',x,z,dk.yaw+PI,{col:o.chair,into:dk}); if(!ch){ c.drop(dk); return null; } return {desk:dk,chair:ch}; };
// two desks back to back standing free, a screen between them, somewhere in an area: for floors whose walls are glass or taken
WRK.island=(c,area,n=2,o={})=>{ const out=[],[ax0,az0,ax1,az1]=area,w=o.w||1.4,d=.7;
  for(let z=az0+1.62;z<=az1-1.62+1e-6&&out.length<n;z+=3.5) for(let x=ax0+w/2+.1;x<=ax1-w/2-.1+1e-6&&out.length<n;x+=.5){ if(!c.fitsBox(x,z,w/2+.08,1.62,0)) continue;
    for(const s of [-1,1]) if(out.length<n) out.push(c.deskSet(x,z+s*(d/2+.02),s<0?PI:0,{w,d,col:o.col,chairCol:o.chair,pc:1,phone:c.chance(.4),lamp:false})); c.put('partition',x,z,0,{w,h:1.1,col:o.part}); x+=w; } return out; };
// hang a thing on the first of several walls [room,side,t] that a person can stand before, and give it something to read
WRK.hangIn=(c,tries,kind,y,o,label,lines,d=.5)=>{ for(const [q,s,t] of tries){ if(q==null) continue; const it=c.hang(kind,q,s,t,y,o); if(!it) continue; const [x,z]=VL.front(c,it,d); if(!c.canStand(x,z)){ c.drop(it); continue; } if(label) VL.lookAt(c,it,label,lines,{d}); return it; } return null; };
WRK.PORTRAIT=['A portrait of the founder in oils, looking out over the bay as if he owned it. For a while, he did.','The founder again, younger, standing beside a ship. The ship looks more sure of itself than he does.','The past chairmen in gilt frames, each with the same moustache, handed down like the job.'];
// VL.wall, else straight up against the wall: in the glass towers every outside wall is window and fit says no to all of it
WRK.wallAny=(c,kind,room,sides,o={},ts=[.5,.3,.7,.15,.85])=>room==null?null:VL.wall(c,kind,room,sides,o,ts)||WRK.first(sides,s=>WRK.byWall(c,kind,room,s,ts,o,.04));
// a kitchenette on a wall of the office, where there was no room for a kitchen: the units and the kettle
WRK.teaPoint=(c,room,sides=['left','right','back','front'])=>{ let u=null; for(const w of [1.8,1.2]){ u=VL.wall(c,'kitchen',room,sides,{w,sink:true,upper:false},[.12,.88,.3,.7,.5]); if(u) break; }
  if(!u) for(const s of sides){ u=WRK.byWall(c,'kitchen',room,s,[.15,.85,.5],{w:1.2,sink:true,upper:false},.02); if(u) break; }
  if(!u) return null; const [x,z]=c.at(u,u.o.w/2-.3,0); c.put('coffee',x,z,u.yaw,{y:.92}); VL.on(c,u,'Make a cup of tea',{act:WRK.tea()}); return u; };
WRK.FLIP=['“WHAT IS A RISK?” in big letters, and underneath, smaller: “this course”.','A drawing of a fire exit. It is easily the best thing on the flip chart.','A column headed “PARKING LOT”, for questions nobody will ever come back to.'];
WRK.PA=['The directors are in a meeting about the next meeting. It’s going very well.','Do you have an appointment? Nobody has an appointment. That’s rather the point of me.','I can fit you in a week on Thursday. Not this Thursday. A theoretical one.','Tea? Coffee? A sense of perspective? We’re out of that one.'];
// a floor too shallow or too narrow for the full row of rooms: a band across the back (the stair or lift hall, the WC, a
// kitchen and, when it is deep and wide enough, an office and a meeting room) and one office across the whole front
WRK.smallFloor=(c,D,S)=>{ const {x0,x1,z0,z1}=c,k=c.core,shut=!c.isOpen,night=c.night,day=c.isOpen&&c.busy>.2,lit=shut?(night?.45:.7):1,T=D.type,DD=z1-z0,ex=T==='exec';
  const xa=k?k.x0:x1,kd=k?k.z1-z0:0,bd=max(kd,min(DD-2.8,clamp(DD*.34,2.0,3.4))),zb=z0+bd,BW=xa-x0,deep=bd>=2.9;
  const OO={name:ex?'reception':'office',floor:ex?'oak':T==='records'||T==='it'?'lino':S.carpet,wall:S.wall,light:WRK.L(x0,zb,x1,z1,{dim:lit,col:ex?'warm':'cool',kind:ex?'pendant':'panel'})},
    HO={name:k&&k.lift?'lift lobby':'stairs',floor:S.hall,wall:S.wall,light:{kind:'panel',col:'neutral',k:1.3*lit,n:[1,1]}};
  // the band along the back, worked out first so that a long floor knows what it still lacks for a glazed room across the front
  const dk=deep?({exec:[['boss',2.8,3.8]],cell:[['office',2.6,3.4]],open:[['office',2.6,3.2]],call:[['office',2.6,3.0]],it:[['server',1.9,2.6]]}[T]||[]):[],
    row=BW>=1.5?WRK.row(c,x0,xa,[['wc',1.5,1.9],...(ex?dk:[]),['kitchen',1.8,2.6],...(ex?[]:dk),...(deep?[['meeting',3.0,4.2]]:[]),['store',2.0,2.4]],z0,zb):[],inRow=kk=>row.some(q=>q.k===kk),
    fk=z1-zb>=9.5&&x1-x0>=2.8?(ex?(inRow('boss')?null:'boss'):!inRow('meeting')?'meeting':!inRow('office')&&T!=='records'&&T!=='it'?'office':null):null,zf=fk?z1-clamp((z1-zb)*.3,3.0,4.0):z1;
  let O,O2=null,hall=null,cells=[];
  if(BW>=1.5){ O=c.room(x0,zb,x1,zf,OO); if(k){ hall=c.room(xa,z0,x1,zb,HO); c.open(hall,O,{pass:1.1}); } cells=WRK.mkCells(c,row,O,S,lit); }
  else { // too narrow for a WC beside the stairs: the hall takes the back and the WC comes out of the office's back corner
    if(k) hall=c.room(x0,z0,x1,zb,HO); const ww=min(1.6,(x1-x0)*.5),cv=VL.carve(c,'bl',ww,1.9,OO,WRK.cellOpts('wc',S,lit),[x0,zb,x1,zf]);
    O=cv.rest; O2=cv.beside; c.link(cv.nook,O2,{door:true,w:.7,at:zb+.95}); if(hall!==null) c.open(hall,O2,{pass:.9}); cells=[{k:'wc',id:cv.nook,x0,x1:x0+ww,za:zb,zb:zb+1.9}]; }
  // the glazed room across the front: the director's office, or the meeting room or the manager's office the band had no width for
  if(fk){ const q=WRK.mkCells(c,[{k:fk,x0,x1,za:zf,zb:z1}],O,S,lit)[0]; if(fk==='boss') VL.dress(c,q.id,{name:'director’s office'}); cells.push(q); }
  c.way(); for(const q of cells) WRK.fitCell(c,q,D,S,day);
  const r=c.R(O),rw=r.x1-r.x0,rd=r.z1-r.z0,has=kk=>cells.some(q=>q.k===kk),lines=WRK.SAY[T==='open'?'desk':T]||WRK.SAY.desk,wide=rw>=rd;
  const who={role:{records:'Archivist',it:'Technician',studio:'Draughtsman'}[T]||WRK.ROLE[D.name]||(T==='call'?'Call handler':'Clerk'),dress:'wrk_office',lines};
  // what the department does, before the desks take the walls
  if(T==='records'){ const sh=[]; for(const s of wide?['back','left','right']:['left','right']) if(sh.length<4) sh.push(...c.along('shelf',O,s,{gap:.05,max:4-sh.length},{w:1.2,d:.45,h:min(2.1,c.H-.3),goods:c.chance(.5)?'books':'mixed',col:FM.steel}));
    if(!sh.length) for(let x=r.x0+1.3;x<r.x1-1.2&&sh.length<3;x+=2.3){ const p=c.tryPut('shelf',x,r.z0+rd*.4,PI/2,{w:1.8,d:.62,h:2.1,double:true,goods:'books',col:FM.steel}); if(p) sh.push(p); }
    if(sh[0]) VL.lookAt(c,sh[0],'Look along the shelves',WRK.SAY.files,{d:.5}); }
  else if(T==='it'&&!has('server')){ const L=WRK.first(['left','right','back'],s=>{ const a=c.along('wrk_server',O,s,{gap:.02,max:3},{}); return a.length?a:null; });
    if(L){ VL.lookAt(c,L[0],'Listen to the servers',WRK.SAY.server,{d:.5}); c.lamp(L[0].x,L[0].z,1.2,{k:.25,col:[.4,.9,.6],r:2.2,room:O}); } }
  else if(T==='studio'){ const dt=[]; for(let x=r.x0+.9;x<r.x1-.8&&dt.length<2;x+=.35){ const p=c.tryPut('wrk_drafting',x,r.z1-1.0,PI,{}); if(p){ dt.push(p); x+=1.4; } }
    if(dt[0]){ VL.lookAt(c,dt[0],'Look at the drawings',['A harbour wall, drawn very carefully, with a note: “sea to be confirmed”.','Elevation of a car park. Someone has added a dragon on the roof in pencil.','A plan of this floor. You are, apparently, a filing cabinet.'],{d:.9});
      if(day) WRK.sitAs(c,dt[0],0,{role:'Draughtsman',dress:'wrk_office',lines:WRK.SAY.studio},WRK.P.write); VL.seats(c,dt,.5); }
    WRK.wallAny(c,'wrk_planchest',O,['left','right','back'],{},[.5,.3,.7]); }
  // a training room: one long table, the flip chart and whoever is being trained
  let tr=null; if(T==='training'){ const L=(wide?rw:rd)-2.4,w=clamp(L,1.2,3.0); tr=VL.table(c,O,{w,d:1.0,n:w>=2.2?6:4,yaw:wide?0:PI/2,chair:'officechair',chairCol:S.chair,col:S.desk});
    const fl=VL.wall(c,'wrk_flipchart',O,wide?['left','right','front']:['front','back','left'],{},[.5,.3,.7]); if(fl) WRK.sayAt(c,fl,'Read the flip chart',WRK.FLIP,{d:.5});
    if(tr&&day){ let n=c.ri(2,4); for(const ch of tr.chairs){ if(n<=0) break; if(WRK.sitAs(c,ch,0,{role:'Trainee',dress:'wrk_office',lines:['I’m only here for the certificate. And the biscuits. Mostly the biscuits.','Is there a test? There’s always a test. The test is staying awake.']},c.chance(.5)?WRK.P.listen:WRK.P.write)) n--; }
      const p=fl&&WRK.spotNear(c,...VL.front(c,fl,.5),.5); if(p) c.npc({x:p[0],z:p[1],yaw:atan2(tr.table.x-p[0],tr.table.z-p[1]),role:'Trainer',dress:'suit',poseFn:WRK.S.point,lines:WRK.SAY.training}); }
    if(tr) VL.seats(c,tr,.5); }
  // the kettle, if there was no room for a kitchen, before the desks take the walls
  if(!has('kitchen')) WRK.teaPoint(c,O2??O,O2!==null?['right','front','back']:wide?['left','right','back']:['back','left','right'])||(O2!==null&&WRK.teaPoint(c,O,['left','right','back']));
  // the desks: against the long walls first, then wherever there is wall, then standing free; the directors' floor has only its assistant
  const sets=[],want=ex?(has('boss')?1:2):T==='training'?1:clamp(round(rw*rd/5.5),2,7);
  for(const s of wide?['front','back','left','right']:['left','right','front','back']){ const L=s==='back'||s==='front'?rw:rd,ts=L>6.5?[.15,.38,.62,.85]:L>4.2?[.25,.75,.5]:[.5,.3,.7];
    for(const t of ts){ if(sets.length>=want) break; const big=ex&&sets.length===1,set=WRK.deskAt(c,O,s,t,{w:big?1.6:1.3,col:ex?FM.walnut:S.desk,chair:ex?FM.leather:S.chair,phone:ex||c.chance(.4)}); if(set) sets.push(set); } }
  if(sets.length<min(2,want)&&rw>=3.2&&rd>=3.4) sets.push(...WRK.island(c,[r.x0+.3,r.z0+.3,r.x1-.3,r.z1-.3],2,{col:S.desk,chair:S.chair,part:S.part}));
  let n=ex?(c.chance(.75)?2:1):min(5,round(sets.length*.7*c.busy)),sat=0;
  for(const [i,s] of sets.entries()){ if(n<=0||!day) break; const q=ex?(i===0?{role:'Personal assistant',dress:'suit',lines:WRK.PA}:{role:'Director',dress:'suit',lines:WRK.SAY.exec}):who; if(WRK.sitAs(c,s.chair,0,q,T==='call'||c.chance(.25)?WRK.P.phone:WRK.P.type)){ n--; sat++; } }
  VL.seats(c,sets,.5);
  if(day&&!sat&&!tr){ const p=VL.spot(c,O); if(p) c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),...(ex?{role:'Personal assistant',dress:'suit',lines:WRK.PA}:who),poseFn:WRK.S.clip}); }
  // somewhere to wait on the directors' floor; a table by the window on the others, if there is floor for one
  if(ex){ const so=WRK.wallAny(c,'sofa',O,['left','right','front','back'],{n:2,col:S.sofa},[.5,.3,.7]); if(so){ const [x,z]=c.at(so,0,1.0),ct=c.tryPut('coffeetable',x,z,so.yaw,{w:.9,into:so,mag:1}); VL.seats(c,so,1); if(ct) WRK.mags(c,ct,D); if(day&&c.chance(.5)) VL.sitAt(c,so,{role:'Visitor',lines:WRK.SAY.visitor},1); }
    VL.corners(c,'bigplant',O,{},['fr','fl','bl'])||WRK.wallAny(c,'bigplant',O,['front'],{},[.06,.94]); }
  else if(!tr&&!has('meeting')&&rw>=4.4&&rd>=4.2) VL.table(c,O,{area:[r.x0+.5,r.z0+rd*.45,r.x1-.5,r.z1-.4],w:1.4,d:.9,n:4,chair:'officechair',chairCol:S.chair,col:S.desk});
  // the printer, the cabinets, the board, the cooler, the plants
  const cp=VL.wall(c,'copier',hall!==null&&O2===null?hall:O,['front','left'],{},[.5,.3,.7])||WRK.wallAny(c,'copier',O,['left','right','back'],{},[.5,.3,.7,.15,.85]); if(cp) VL.lookAt(c,cp,'Use the photocopier',WRK.SAY.copier,{sfx:'beep'});
  WRK.wallAny(c,'filing',O,['left','right','back'],{},[.15,.85]); if(!ex) WRK.wallAny(c,'filing',O,['right','left','back'],{},[.85,.15,.5]);
  const bd2=WRK.first(['left','right','back'],s=>c.hang('board',O,s,.5,1.0,{w:1.4,h:.9,kind:ex?'cork':'white'})); if(bd2) VL.lookAt(c,bd2,ex?'Read the notices':'Read the whiteboard',ex?WRK.SAY.notices:WRK.SAY.board,{d:.6});
  const wc=WRK.wallAny(c,'watercooler',O,['left','right','back'],{},[.08,.92,.5]); if(wc) VL.on(c,wc,'Have a drink of water',{act:WRK.water()});
  VL.corners(c,'plant',O,{},['fr','fl'])||WRK.wallAny(c,'plant',O,['front'],{},[.06,.94]); c.hang('clock',O,'left',.5,2.05)||c.hang('clock',O,'right',.5,2.05)||(hall!==null&&c.hang('clock',hall,'left',.5,2.05));
  // last, where nothing will stand in front of them: the firm's sign, the call centre's wallboard, the founder's portrait
  WRK.hangIn(c,[[O2,'left',.5],[O,'back',.5],[O,'back',.25],[O,'back',.75],[hall,'left',.5],[hall,'left',.25],[hall,'left',.88],[O,'left',.15],[O,'right',.15],[O,'left',.5],[O,'back',.1],[O,'back',.9],[O,'front',.5]],'sign',1.85,{w:1.2,h:.3,col:S.sign,ink:S.ink},'Read the sign',[`${D.firm}${D.lob||D.name===D.firm?'':' — '+D.name}. Small, but perfectly formed. Well. Formed.`],.6);
  if(T==='call'){ const wb=WRK.hangIn(c,[[O,'left',.5],[O,'right',.5],[O,'back',.5],[O,'left',.3],[O,'back',.25],[O,'back',.75],[hall,'left',.5],[O,'back',.1],[O,'back',.9],[O,'front',.5]],'screenwall',1.6,{w:1.4,h:.7,text:1,tint:[.4,.9,.6],s:31},null,null,1.0)
      ||WRK.first(['back','left','right','front'],s=>{ const it=WRK.byWall(c,'tvunit',O,s,[.5,.3,.7],{col:FM.dgrey},.05); if(!it) return null; const [x,z]=VL.front(c,it,1.0); if(c.canStand(x,z)) return it; c.drop(it); return null; });
    if(wb) VL.look(c,...VL.front(c,wb,1.0),'Read the wallboard',[()=>`Calls waiting: ${3+floor(R()*30)}. Longest wait: ${floor(R()*50)} minutes. A smiley face that has been switched off.`,'“Average handling time” is in red. Somebody has drawn a sad face on the red.']); }
  if(ex) WRK.hangIn(c,[[O,'left',.5],[O,'right',.5],[O,'back',.5],[O,'left',.3],[O,'right',.7],[hall,'left',.5],[hall,'left',.88],[O,'back',.25],[O,'back',.75]],'picture',1.4,{w:.9,h:.7},'Look at the portrait',WRK.PORTRAIT,.7);
  WRK.night(c,O,D,S,{day,shut,night}); };
// the magazines on a coffee table, by the trade of the firm upstairs
WRK.MAG=['A copy of “Insurance Monthly”. The cover story is “Volcanoes: Act of God, or Act of Negligence?”','A trade magazine about freight, open at a centrefold of a container ship.','“Office Furniture Today”, which has not been today for some years.','The company newsletter. Page one: a photograph of the directors holding a large cheque, looking surprised by it.'];
WRK.mags=(c,ct,D)=>VL.lookAt(c,ct,'Leaf through a magazine',WRK.MAG,{d:.4});

// the ground floor: the lobby with the reception desk, the company's name on the wall, somewhere to wait, the lifts
WRK.reception=(c,D,S)=>{ const {x0,x1,z0,z1}=c,k=c.core,shut=!c.isOpen,night=c.night,day=c.isOpen&&c.busy>.2,lit=shut?(night?.5:.75):1,dl=c.doors.length?c.doors[0].lx:c.cx;
  let bd=clamp(c.D*.28,3.0,5.0); if(k) bd=max(bd,k.z1-z0); const xb=k?k.x0:x1,LF={name:'reception',floor:S.hall,wall:S.wall,light:WRK.L(x0,z0,x1,z1,{col:'neutral',k:1.4,dim:lit,sp:3.4})};
  let lobby,hall=null,side=null,cells=[];
  if(c.D-bd<4.4||xb-x0<3.4){ lobby=c.room(x0,z0,x1,z1,LF); }
  else { const zc=z0+bd; let a=x0; if(c.W>=12){ a=c.snapX(clamp(dl-3.2,x0+3.0,x1-7.5),.5); if(a-x0<3.0||dl-a<1.6) a=x0; }
    lobby=c.room(a,zc,x1,z1,LF); if(a>x0){ side=c.room(x0,zc,a,z1,{name:'meeting room',floor:S.carpet,wall:S.wall,light:WRK.L(x0,zc,a,z1,{col:'neutral',k:1.35,dim:lit})}); c.link(side,lobby,{door:true,at:zc+(z1-zc)*.4}); }
    if(k){ hall=c.room(k.x0,z0,x1,zc,{name:k.lift?'lift lobby':'stairs',floor:S.hall,wall:S.wall,light:{kind:'panel',col:'neutral',k:1.3*lit,n:[1,1]}}); c.open(hall,lobby,{pass:1.3}); }
    cells=WRK.row(c,x0,xb,[['wc',1.6,2.0],['post',2.0,2.8],['security',2.4,3.0],['meeting',3.0,4.4],['store',2.0,2.6],['office',2.6,3.4]],z0,zc);
    for(const q of cells){ q.id=c.room(q.x0,q.za,q.x1,q.zb,WRK.cellOpts(q.k,S,lit)); const mx=(q.x0+q.x1)/2,fr=side!==null&&min(q.x1,c.R(side).x1)-max(q.x0,c.R(side).x0)>min(q.x1,x1)-max(q.x0,c.R(lobby).x0)?side:lobby,R2=c.R(fr),at=(max(q.x0,R2.x0)+min(q.x1,R2.x1))/2;
      if(min(q.x1,R2.x1)-max(q.x0,R2.x0)<1.1){ c.link(q.id,lobby,{door:true,w:.85,at:clamp(mx,c.R(lobby).x0+.6,q.x1-.6)}); q.door=mx; } else { c.link(q.id,fr,{door:true,w:.85,at}); q.door=at; } }
    for(const q of cells) WRK.fitCell(c,q,D,S,day); }
  c.way(); const r=c.R(lobby),lw=r.x1-r.x0,ld=r.z1-r.z0;
  // the reception desk, facing the door, the receptionist behind it and the firm's name on the wall behind
  let desk=null,staff=null; const zds=r.z0>z0+.01?[r.z0+2.3,r.z0+1.35,r.z0+3.0]:[r.z0+min(2.2,ld*.35),r.z0+1.4],cand=[];
  for(const zd of zds) for(const x of [dl-2.4,dl+2.4,dl-3.2,dl+3.2,r.x0+1.6,(r.x0+r.x1)/2,dl]) cand.push([x,zd,0]); cand.push([r.x0+.95,r.z0+ld*.45,PI/2],[r.x1-.95,r.z1-2.4,-PI/2]);
  for(const [x,z,y] of cand){ if(z>r.z1-2.2) continue;
    const w=min(2.4,max(1.6,lw*.28)); desk=c.tryPut('reception',x,z,y,{w,col:S.posh?FM.walnut:S.rough?FM.lgrey:FM.oak,top:S.posh?FM.marble:FM.granite,band:S.sign}); if(!desk) continue;
    { const [bx,bz]=c.at(desk,0,-(desk.o.d??.8)/2-.4); if(!c.canStand(bx,bz)){ c.drop(desk); desk=null; continue; } }
    const role=day?'Receptionist':'Night guard'; staff=VL.behind(c,desk,{role,dress:day?(S.posh?'suit':'wrk_office'):'guard',menu:day?VL.menu('Reception',D.firm,[VL.free('Sign in','A badge with someone else’s name on it',()=>'You are now “Visitor 7”. Visitor 6 never came back.'),VL.free('Ask who works here','',()=>`${D.firm}. All of it. All the floors. It feels like more on a Monday.`),VL.free('Ask for the toilets','',()=>'Through there. Or upstairs. Or hold on, honestly; it’s what everyone else does.'),VL.info('Leave a message','She is already writing “Someone called”')]):null,lines:day?null:WRK.SAY.guard,label:day?'Talk to the receptionist':undefined});
    if(staff) break; c.drop(desk); desk=null; }
  if(desk){ let bi=-1; const BL=day&&staff?['Yes, hello, I can see you. I’m looking right at you.','One moment. (It is several moments.)','She finishes her sentence, then her paragraph, then looks up as if you had only just arrived.']:['The bell rings. The building listens, and decides not to answer.','Ding. Somewhere upstairs a hoover stops, thinks about it, and starts again.'];
    VL.on(c,desk,'Ring the bell',{act(){ sfx.ping?.(); bi=(bi+1)%BL.length; UI.say(day&&staff?staff.role:'',BL[bi],3000); },d:.5});
    const sg=VL.above(c,desk,'sign',1.75,{w:min(2.6,lw*.5),h:.45,col:S.sign,ink:S.ink,glow:S.posh?[1,.92,.75]:null})||WRK.first([['back',.5],['back',.3],['back',.7],['left',.5],['right',.5],['left',.3],['right',.7],['back',.15],['back',.85]],([s,t])=>c.hang('sign',lobby,s,t,1.85,{w:1.8,h:.4,col:S.sign,ink:S.ink}));
    if(sg) WRK.sayAt(c,sg,'Read the sign',[`${D.firm.toUpperCase()}. In brushed steel letters that somebody polishes every morning, apparently out of love.`],{d:1.2}); }
  // somewhere to wait
  const so=VL.wall(c,'sofa',lobby,['left','front','right'],{n:lw>8?3:2,col:S.sofa,keep:false},[.5,.3,.7,.2,.8]); if(so){ const [x,z]=c.at(so,0,1.0),ct=c.tryPut('coffeetable',x,z,so.yaw,{w:.9,into:so,mag:1}); if(ct) WRK.mags(c,ct,D); if(day&&c.chance(.7)) VL.sitAt(c,so,{role:'Visitor',dress:c.chance(.5)?'suit':undefined,lines:WRK.SAY.visitor},0); VL.seats(c,so,1);
    for(const s of [1,-1]){ const [ax,az]=c.at(so,s*((so.o.n||3)*.31+.72),.9); if(c.tryPut('armchair',ax,az,so.yaw-s*1.25,{col:S.sofa})) break; } }
  VL.corners(c,'bigplant',lobby,{keep:false},['fl','fr','bl','br']); VL.corners(c,'plant',lobby,{keep:false},['lf','rf']);
  const v=VL.wall(c,S.posh?'watercooler':'vending',lobby,['left','right'],{col:0x2f5d8a,keep:false},[.3,.7,.5])||VL.wall(c,S.posh?'watercooler':'vending',lobby,['back','front','left','right'],{col:0x2f5d8a,keep:false},[.15,.85,.3,.7,.1,.9])||VL.wall(c,'watercooler',lobby,['back','left','right','front'],{keep:false},[.1,.9,.25,.75,.5]); if(v&&v.kind==='vending') VL.on(c,v,'Use the vending machine',{menu:WRK.vendFor(c)}); else if(v) VL.on(c,v,'Have a drink of water',{act:WRK.water()});
  // the directory of floors by the lifts
  const hangOK=(room,s,t)=>{ const b=c.hang('board',room,s,t,1.05,{w:.8,h:1.0,kind:'black'}); if(!b) return null; const [x,z]=VL.front(c,b,.6); if(c.canStand(x,z)) return b; c.drop(b); return null; };
  const dirRoom=hall??lobby,dr=WRK.first([['left',.5],['left',.75],['front',.2],['back',.5]],([s,t])=>hangOK(dirRoom,s,t))||WRK.first([['right',.15],['right',.85],['left',.3],['left',.7],['back',.2],['back',.8],['back',.4],['back',.6],['right',.5],['left',.5],['front',.12],['front',.88]],([s,t])=>hangOK(lobby,s,t))
    ||WRK.first([[.25,.35],[.75,.35],[.5,.25],[.3,.55],[.7,.55]],([fx,fz])=>{ const it=c.tryPut('aboard',r.x0+lw*fx,r.z0+ld*fz,0,{}); if(!it) return null; const [x,z]=VL.front(c,it,.5); if(c.canStand(x,z)) return it; c.drop(it); return null; });
  if(dr) VL.on(c,dr,'Read the directory',{d:.6,menu:VL.menu('Directory',D.firm,()=>Array.from({length:c.floors},(_,i)=>{ const d=WRK.dept(c,i); return VL.info(i===0?'Ground floor':`Floor ${i+1}`,i===0?'Reception':d.type==='exec'?'The Directors (by appointment)':d.name); }))});
  c.put('rug',dl,z1-1.05,0,{w:1.8,d:1.2,col:0x3a3633,inner:1.1});
  // people: someone dropping off a parcel, people crossing to the lifts, a guard by the lifts in a tall building, a cleaner at night
  if(day){ if(desk&&c.chance(.5)){ const [x,z]=VL.front(c,desk,.5); if(c.canStand(x,z)) c.npc({x,z,yaw:desk.yaw+PI,role:'Courier',dress:'worker',lines:['Parcel for “Accounts”. Just “Accounts”. I’ve been to four floors.','Sign here. And here. And there. That last one’s for me, I collect them.','I’ve been up and down this street six times. Every building is the same building.','They said it was urgent. It’s a box of pens.']}); }
    VL.walkers(c,lobby,min(3,VL.count(c,3)),{role:'Office worker',dress:'wrk_office',lines:WRK.SAY.desk,spd:.8}); }
  if(c.floors>=6&&hall&&(day||!desk)){ const p=VL.spot(c,hall); if(p) c.npc({x:p[0],z:p[1],yaw:0,role:'Security guard',dress:'guard',pose:'stand',lines:WRK.SAY.guard}); }
  if(!day&&(c.hour>=17||c.hour<7)&&c.seed%2===0){ const p=VL.spot(c,lobby); if(p){ c.npc({x:p[0],z:p[1],yaw:c.rr(-PI,PI),role:'Cleaner',dress:'cleaner',poseFn:WRK.S.mop,lines:WRK.SAY.cleaner}); } }
  if(side!==null){ WRK.meet(c,side,{chairCol:S.chair,col:S.desk}); const sb=WRK.first(['left','back','front'],s=>c.hang('board',side,s,.5,1.0,{w:1.4,h:.9,kind:'white'})); if(sb) VL.lookAt(c,sb,'Read the whiteboard',WRK.SAY.board,{d:.6}); VL.corners(c,'plant',side,{},['bl','fl']); }
};

VEN.office={name:'Offices',door:'the offices',ex:.82,hours:VL.open(7.5,19),busy:VL.busy.office,
  floorName:(i,c)=>{ if(c.U&&c.U.lobby||c.venue==='vane') return ''; if(i===0) return 'reception'; const d=WRK.dept(c,i); return d.type==='exec'?'the directors’ floor':`the ${d.name} floor`; },
  build(c){ // Vane's tower borrows these floors but keeps no hours of its own (it would be full all night): office hours, a little longer
    if(c.venue==='vane'){ c.isOpen=VL.open(7,21)(c.hour); c.busy=c.isOpen?max(.3,VL.busy.office(c.hour)):.05; }
    const D=WRK.dept(c),S=WRK.scheme(c); if(D.type==='lobby') WRK.reception(c,D,S); else WRK.officeFloor(c,D,S); }};

// ================================================================ sheds: warehouses, factories, workshops
// Slagside, mostly: brick, high windows, a roller door to the street, concrete floors and strip lights.

// ---------------------------------------------------------------- furniture for sheds
// a forklift with a seat at the wheel (the driver faces the forks)
FURN.wrk_forklift={w:1.2,d:2.6,h:2.2,col:[[0,-.5,.58,.8,2.2],[0,.85,.38,.45,.2]],seats:[[0,-.62,0,.92]],build(m,o){ const Y=fc(o.col||0xe8b82a,'GLOSS',{a:.3}),K=FM.dgrey;
  m.box(0,.22,-.45,.56,.62,.78,Y); m.box(0,.22,-1.2,.58,.8,.1,K); m.box(0,.84,-.62,.24,.07,.2,FM.black); m.box(0,.9,-.82,.24,.42,.04,FM.black);
  m.tube([0,.84,-.12],[0,1.22,-.28],.025,4,K); m.tube([-.16,1.22,-.3],[.16,1.22,-.26],.02,4,FM.black);
  for(const [a,b] of [[-.52,-1.05],[.52,-1.05],[-.52,.22],[.52,.22]]) m.box(a,.84,b,.03,1.3,.03,K,0,15); m.box(0,2.12,-.42,.56,.04,.68,K,0,63);
  for(const s of [-1,1]){ m.box(s*.33,.05,.35,.05,2.1,.05,K); m.box(s*.26,.04,.86,.06,.04,.44,K,0,31); m.tube([s*.62,.27,-.98],[s*.48,.27,-.98],.22,10,FM.rubber); m.tube([s*.62,.3,.12],[s*.46,.3,.12],.28,10,FM.rubber); }
  m.box(0,.1,.42,.36,.55,.03,K); m.box(0,.08,.5,.3,.08,.02,fc(0xc2452a),0,1); }};
// a hand pallet truck: forks and a long handle
FURN.wrk_pallettruck={w:.6,d:1.65,h:1.2,col:[[0,.15,.3,.68,.3]],build(m){ const R=fc(0xc2452a,'GLOSS',{a:.3}); for(const s of [-1,1]) m.box(s*.2,.03,.3,.08,.07,.58,R); m.box(0,.03,-.4,.28,.16,.13,R); m.tube([0,.2,-.45],[0,1.1,-.72],.025,5,FM.dgrey); m.tube([-.13,1.12,-.74],[.13,1.12,-.74],.022,5,FM.black); m.cyl(0,0,-.42,.07,.07,.08,8,FM.rubber); }};
// a metal lathe on its stand, a bar in the chuck
FURN.wrk_lathe={w:1.8,d:.7,h:1.35,front:.7,build(m,o){ const G=fc(o.col||0x4a6a5a,'GLOSS',{a:.25}); for(const s of [-1,1]) m.box(s*.68,0,0,.2,.82,.28,G); m.box(0,.62,0,.66,.06,.22,fc(0x3a3d3a)); m.box(0,.82,0,.88,.08,.16,FM.steel);
  m.box(-.62,.9,0,.24,.36,.2,G); m.tube([-.38,1.08,0],[-.3,1.08,0],.1,10,FM.chrome); m.tube([-.3,1.08,0],[.28,1.08,0],.028,8,fc(0x9a9fa2)); m.box(.52,.9,0,.12,.24,.12,G); m.tube([.4,1.08,0],[.28,1.08,0],.02,6,FM.chrome);
  m.box(.05,.9,.06,.14,.1,.12,fc(0x5a5f5c)); m.box(.05,1.0,.06,.06,.06,.06,FM.dgrey); m.box(-.62,1.0,.205,.08,.06,.004,fc(0xd9a62e),0,1); }};
// a table saw: steel top, a blade showing through it, the fence
FURN.wrk_saw={w:1.4,d:1.0,h:1.05,front:.7,build(m){ for(const a of [-1,1]) for(const b of [-1,1]) m.box(a*.6,0,b*.4,.04,.86,.04,FM.dgrey); m.box(0,.25,0,.38,.5,.3,fc(0x6a7a6a)); m.box(0,.86,0,.7,.04,.5,fc(0x9a9a92,'GLOSS',{a:.3}));
  m.tube([-.003,.86,0],[.003,.86,0],.16,14,FM.chrome); m.box(.32,.9,0,.02,.06,.48,FM.steel); m.box(0,.9,-.24,.012,.16,.05,fc(0xc2452a)); m.box(-.5,.9,.3,.12,.03,.1,fc(0xc9a46a)); }};
// timber on wall arms, and steel bar and tube on a rack
FURN.wrk_timber={w:2.4,d:.6,h:1.9,front:.5,build(m,o,it,c){ const r=rg(c); for(const x of [-1.05,0,1.05]) m.box(x,0,-.26,.04,1.9,.04,FM.dgrey);
  for(const y of [.3,.8,1.3]){ for(const x of [-1.05,0,1.05]) m.box(x,y,0,.03,.03,.29,FM.dgrey,0,63); let z=-.22; while(z<.18){ const t=.04+r()*.06,wd=.08+r()*.1; m.box((r()-.5)*.15,y+.03,z+wd/2,1.16+r()*.05,t,wd/2,fc(pick([0xc9a46a,0xb88a52,0xd9b98a,0xa0784a],r),'PLANK'),0,63); z+=wd+.012; } } }};
FURN.wrk_steel={w:2.4,d:.6,h:1.25,front:.5,build(m,o,it,c){ const r=rg(c); for(const x of [-1.1,-.37,.37,1.1]) m.box(x,0,0,.04,1.2,.26,FM.dgrey,0,15);
  for(const y of [.05,.45,.85]){ m.box(0,y,0,1.18,.03,.27,FM.dgrey,0,63); for(let i=0;i<7;i++){ const z=-.2+i*.066; if(r()<.8) m.tube([-1.15,y+.07,z],[1.15,y+.07,z],.022+r()*.018,6,fc(pick([0x6a6e72,0x8a8f92,0x5a5550,0x8a5a3a],r))); } } }};
// a roll cab of drawers, an air compressor
FURN.wrk_toolchest={w:.75,d:.48,h:1.05,front:.5,build(m,o){ const C=fc(o.col||0xa8322a,'GLOSS',{a:.35}); m.box(0,.08,0,.37,.95,.23,C); for(let i=0;i<6;i++){ m.box(0,.14+i*.15,.231,.34,.12,.004,fc(mulc(C.c,.82)),0,1); m.box(0,.25+i*.15,.236,.16,.012,.006,FM.chrome,0,63); }
  for(const s of [-1,1]) for(const t of [-1,1]) m.cyl(s*.3,0,t*.17,.04,.04,.08,6,FM.black); m.box(.1,1.03,0,.13,.05,.08,fc(0xd9a62e),0,63); }};
FURN.wrk_compressor={w:1.0,d:.45,h:.85,build(m){ const R=fc(0xc2452a,'GLOSS',{a:.4}); m.tube([-.42,.3,0],[.42,.3,0],.2,12,R); m.box(.12,.5,0,.24,.26,.15,FM.dgrey); m.cyl(-.25,.5,0,.08,.08,.18,10,FM.dgrey); m.cyl(-.22,.68,.06,.05,.05,.04,8,FM.chrome); for(const s of [-1,1]) m.cyl(s*.36,0,0,.06,.06,.1,6,FM.black); }};
// on the walls: a calendar, a safety sign (o.k warn, ppe, aid, fire, ear), a clocking-in machine with its rack of cards
FURN.wrk_calendar={w:.42,d:.02,h:.62,col:false,build(m,o,it,c){ const r=rg(c); m.box(0,0,0,.21,.62,.008,FM.paper,0,63); m.box(0,.33,.009,.19,.26,.001,fc(pick([0x4a7a9a,0xc9502f,0x6a8a4a,0xd9a62e,0x8a6a9a],r)),0,1);
  m.box(.05,.4,.0105,.08,.1,.001,fc(pick([0xf2efe6,0x2a3a4a,0xe8c02a],r)),0,1); for(let i=0;i<5;i++) for(let j=0;j<7;j++) if(r()<.92) m.box(-.165+j*.055,.05+i*.05,.009,.02,.03,.001,fc(r()<.12?0xc2452a:0x8a8a8a),0,1); m.box(0,.6,0,.03,.03,.012,FM.dgrey,0,63); }};
FURN.wrk_safety={w:.4,d:.02,h:.5,col:false,build(m,o){ const k=o.k||'warn',z=.007,BK=FM.black,WH=FM.white; m.box(0,0,0,.2,.5,.006,WH,0,63);
  if(k==='warn'){ m.tri([-.15,.2,z],[.15,.2,z],[0,.46,z],fc(0xe8c02a)); m.box(0,.29,z+.001,.012,.08,.001,BK,0,1); m.box(0,.24,z+.001,.012,.012,.001,BK,0,1); }
  else if(k==='ppe'||k==='ear'){ m.tube([0,.34,z],[0,.34,z+.002],.13,14,fc(0x2a5aa8)); if(k==='ear'){ for(const s of [-1,1]) m.box(s*.06,.3,z+.003,.025,.06,.001,WH,0,1); m.box(0,.37,z+.003,.07,.012,.001,WH,0,1); } else { m.box(0,.29,z+.003,.07,.04,.001,WH,0,1); m.box(0,.33,z+.003,.04,.05,.001,WH,0,1); } }
  else if(k==='aid'){ m.box(0,.2,z,.16,.26,.001,fc(0x2a8a4a),0,1); m.box(0,.27,z+.001,.025,.12,.001,WH,0,1); m.box(0,.31,z+.001,.08,.025,.001,WH,0,1); }
  else { m.box(0,.2,z,.16,.26,.001,fc(0xc2302a),0,1); m.box(0,.25,z+.001,.045,.14,.001,WH,0,1); m.box(0,.4,z+.001,.02,.02,.001,WH,0,1); }
  for(let i=0;i<2;i++) m.box(0,.05+i*.06,z,.15-.04*i,.014,.001,FM.dgrey,0,1); }};
// a pallet wrapper: a turntable with a mast and the film carriage (the pallet on it is put separately)
FURN.wrk_wrapper={w:2.0,d:1.9,h:2.4,col:[[0,0,.95,.9,2.4]],build(m){ const G=fc(0x3f5d7a,'GLOSS',{a:.3}),Y=fc(0xe8c02a); m.cyl(0,0,0,.8,.8,.12,20,FM.steel); m.cyl(0,.12,0,.78,.78,.004,20,fc(0x2a2a2a));
  m.box(-.92,0,-.62,.24,.1,.24,G); m.box(-.92,.1,-.62,.09,2.3,.09,G); m.box(-.92,1.1,-.45,.12,.34,.1,Y); m.cyl(-.92,1.12,-.33,.07,.07,.3,10,fc(0xdfe8ee,'GLOSS',{a:.5})); m.box(-.92,1.6,-.85,.3,.5,.06,G); m.box(-.92,1.85,-.79,.18,.12,.002,fc(0x6ad06a),0,1); }};
FURN.wrk_timeclock={w:.75,d:.12,h:.85,col:false,build(m,o,it,c){ const r=rg(c); m.box(-.22,.3,.05,.13,.32,.07,fc(0x6a7a72,'GLOSS',{a:.3}),0,63); m.tube([-.22,.5,.12],[-.22,.5,.124],.075,12,FM.white); m.box(-.22,.52,.125,.004,.05,.002,FM.black,0,63); m.box(-.22,.36,.121,.05,.012,.004,FM.black,0,63);
  for(const s of [0,1]){ const x=.07+s*.19; m.box(x,0,.03,.08,.85,.025,FM.dgrey,0,63); for(let i=0;i<8;i++) if(r()<.85) m.box(x,.06+i*.1,.05,.055,.08+r()*.02,.003,FM.card,0,63); } }};

// ---------------------------------------------------------------- who works in the sheds, the garage, the car wash and the tackle shop
WRK.T={
  foreman:['If it’s not on the sheet, it didn’t come in. If it is on the sheet, it probably still didn’t come in.','Forty pallets of tinned peaches and not one tin opener. That’s logistics.','Hi-vis is for being seen. Mostly by me, when you’re not working.',
    'The lorry from the mainland was due at nine. It’s now more of a philosophical question.','Don’t lean on the racking. The racking has been leaned on enough.','Eleven years I’ve run this floor. The floor’s run me for ten of them.','Damaged stock’s in my office. Dented isn’t broken. I tell myself that daily.'],
  picker:['Aisle six, bay four, level two. I could find it blindfold. I’ve had to, when the bulbs went.','Scanner says it’s here. Scanner’s an optimist.','I lift with my knees. My knees have opinions about it.',
    'Somebody’s labelled a whole pallet “MISC”. Somebody is going to hear from me.','A pigeon lived in the top racking for a month. Kept better stock than the manager.','Fifteen thousand steps a shift and I still haven’t got anywhere.'],
  driver:['Beep beep. That’s not the reversing alarm, that’s me. The alarm’s broken.','Twenty years on the forks. Never dropped a pallet I didn’t mean to.','Mind your toes. I mind them, but I can’t see them from up here.',
    'She pulls a bit to the left. So do I. We get on.','Licence? I’ve got a certificate. It’s laminated.','Gas bottle’s nearly out. So am I.'],
  lorry:['Been waiting forty minutes to be told where to wait.','I’ve driven this load round the island twice. It’s seen more of Cinder Bay than I have.','They want a signature. I want a cup of tea. One of us will be disappointed.','Ferry was late, the tide was wrong and the cab smells of fish. A normal Tuesday.'],
  watch:['Quiet as the grave. I’d know; I did graves before this.','I walk round every hour. Between the hours I think about walking round.','The roof creaks at two. That’s it cooling down. I tell myself that.',
    'Nobody comes in. Nobody wants to. It’s a shed.','Flask of soup, the radio, the crossword. The night has everything.','If you’re a burglar you’re very bad at it. If you’re not, you’re very lost.','Dogs would be better. Dogs don’t do overtime.'],
  dispatch:['Order in at four, out on the six o’clock ferry. Provided the six o’clock ferry exists.','I’ve got a driver in Slagside, a load in Saltmarket and a lorry in the harbour. Not that harbour.','Nine years I’ve answered that phone “dispatch”. Nobody has ever said “thank you, dispatch”.',
    '“Fragile” means stack it on top, apparently.','Our tracking system is a whiteboard and Dennis. Dennis is off today.','Every parcel on this island comes through here. Most of them come back again.'],
  breaks:['Fifteen minutes. I spend ten of them walking here.','Someone’s had my yoghurt. There’ll be a meeting.','Don’t sit there, that’s Pat’s chair. Pat retired in ’09. It’s still Pat’s chair.','The microwave takes four minutes to heat anything and eleven to clean.',
    'I’m not on a break. I’m resting my eyes between pallets.','Tea’s stewed. Tea’s been stewed since the morning shift.'],
  boss:['Line speed’s up three per cent. Morale’s down four. Net gain.','Hair nets on, rings off, mind the guards. Then you can do what you like. Within reason. Mine.','If the bell goes twice it’s a stoppage. Three times, it’s the tea trolley.',
    'Health and safety came round last week. Very impressed. Haven’t been back since.','I started on the line at sixteen. I’m still on the line. I just have a clipboard now.','Seconds are as good as firsts. Better, some of them. Ask me nicely.'],
  line:['Same twelve movements for eight hours. I dream in them.','Can’t hear you. Can’t hear anything. Haven’t since the summer.','If one goes past wrong I knock it off. If two go past wrong I pretend I didn’t see.',
    'Clocked in at six. Clock says it’s still six. Clock’s been at six all week.','Union rep’s on holiday, so we’re all very calm.','Don’t touch that. Nobody knows what it does, but it does it very well.'],
  canteen:['Bacon roll, tea, sit down. That’s the menu. That’s life.','Brown sauce or red. There is no third sauce.','I’ve fed this factory for twenty-two years. Nobody’s died. Of the food.','The urn’s older than the building. Treat her gently.',
    'Pudding on Fridays. Don’t ask what kind. It’s pudding.','You’re not on the payroll. I can tell. You look rested.'],
  visitor:['I’m from the mainland. I’m inspecting. Don’t ask me what.','I’ve been told to wear the hat. Nobody’s told me why.','Very loud, very hot, very busy. I shall write “satisfactory”.','My grandfather worked here. Said it was hell. Also said it was the best job he ever had.'],
  packer:['Six to a box, forty boxes to a pallet, one pallet to a lorry, one lorry to the ferry.','I can tape a box shut in two seconds. Anything else, I’ll need a minute.','“This way up.” Every time. As if there’s another way.',
    'Bubble wrap’s for the fragile stuff. I pop it on my break. Don’t tell.','We sent a cat to the mainland in a box once. It came back on the ferry, very cross.','Packing’s an art. A loud art, with tape.'],
  joiner:['Measure twice, cut once. Measure a third time if the boss is watching.','That’s oak. Proper oak, from before the ash. You don’t see that any more.','Mind the saw. The saw won’t mind you.','A chair is four legs and a promise. I make the promise.',
    'Sawdust gets everywhere. I found some in a letter I hadn’t opened.','Commissions are on the board. I’ll get to them. Wood’s patient. So should you be.'],
  smith:['Don’t look at the arc. Not even a peek. Peeks are how you get a fortnight of seeing spots.','Everything on this island rusts. Good for business. Bad for railings.','I can weld anything except a broken heart and an aluminium kettle.','Hot metal looks exactly like cold metal. You learn that once.',
    'Gates, railings, boat fittings, and a bed frame for a man in the Spires who will not say why.','Steel’s honest. It tells you when it’s going to break. People don’t.'],
  appr:['I’ve been sent for a long weight. I’ve been waiting an hour.','Second year. I’m allowed to sweep AND hold things now.','Boss says I’ve got good hands. Says it about the broom, mostly.','I made a stool. It wobbles. Boss says that’s character.',
    'Tea’s my job. Tea’s the most important job. That’s what they tell me.','I’ve still got all my fingers. Ask me again in a year.'],
  client:['I’ve brought a chair leg. The rest of the chair is at home, sulking.','They said Thursday. They didn’t say which Thursday.','I want a gate. Something that says “go away”, but politely.','My grandfather’s table. Three legs left. I’m very sentimental about the fourth.'],
  plan:['The plan says Tuesday. The machine says Thursday. The machine has never lost an argument.','I plan the week on Monday and re-plan it every hour after that.','Raw materials in on the ferry, finished goods out on the ferry, and in between, me, worrying.'],
  buyer:['I buy everything we use and some things we don’t. The things we don’t are the bargains.','The supplier on the mainland says “next week”. He has said it every week since the spring.','Cheap, quick or good. Pick two. Then the ferry picks one for you.'],
  sales:['Every order is urgent. The urgent ones are very urgent. I have a stamp for each.','We ship to the mainland, the islands and one man in Ashfall who orders a single crate a month and will not say why.','The customer is always right. The customer is also on hold.'],
  quote:['Timber’s up, steel’s up, patience is down. It all goes on the quote.','A quote is a promise with a little room in it. I leave the room for the volcano.','Materials, labour, and a line called “sundries”. Sundries is where the biscuits go.'],
  svc:['I write down what you say the noise is. Then I write down what the noise is. They are never the same noise.','Booked in: a service, a clutch and “that thing it does on hills”. Every car on this island does a thing on hills.','The estimate is a guess with a stamp on it. The stamp is the expensive part.'],
  books:['Invoices in, invoices out. The money goes somewhere in the middle.','I do the books, the wages and the tea money. The tea money is the hardest.','Every job’s “cash, mate”. I write “cash, mate” in the ledger. It’s a long ledger.','The boss prices by squinting. I price by sighing. Between us we nearly make a living.'],
  late:['Just finishing this. I’ve been “just finishing this” since six.','Nobody to bother me but the radio. The radio doesn’t ask when it’ll be ready.','Shut, technically. The work isn’t.','One more coat and I’ll go home. That was three coats ago.'],
};
WRK.SAFETY=['“Hard hats beyond this point.” The point has moved twice this year.','“Report all accidents.” Underneath, in pen: “and near misses, Gary”.','“Days since the last accident: 4.” The 4 is written over a 3, over a 2, over a 51.','“Ear protection must be worn.” Someone has drawn a little ear on it, looking pleased.','“Fire exit. Keep clear.” A pallet of toilet roll is keeping it company.'];
WRK.WHITE=['The whiteboard: a sum rubbed out and done again four times. The answer is still circled in red.','“TARGETS”, in capitals, and a graph going up. Beside it a little drawing of the volcano, going up faster.','Holidays: a grid of names and crosses. August is solid crosses. Somebody is going to be disappointed.','“WHO OWES THE TEA FUND”, and a list of names. Every name has been rubbed out and written back in.'];
WRK.WHITE_K={factory:['Output by the hour. Eleven o’clock is ringed in red, with a sad face beside it.','“QUALITY IS EVERYBODY’S JOB.” Underneath, in another pen: “so whose job is the jam on line two?”','Rejects this week, by reason. “Off-spec” is winning comfortably, with “Dropped” a gallant second.','The shift pattern: earlies, lates, nights, and one column headed simply “Dave”.'],
  workshop:['This week: “Orr — finish”, “Harbour job — chase money”, “Ring the merchant BEFORE Friday”. Friday is underlined twice.','Quotes out and quotes back, in two columns. The “back” column is short and looks hopeful.','A sum in feet and inches, done again in millimetres, then back in feet and inches. Under it: “just measure it”.','A phone number with no name, boxed in red. Nobody knows whose it is, and nobody will be the one to rub it out.'],
  garage:['Bookings: a grid of days and number plates. Thursday just says “MOTs, God help us”.','Parts on order, with dates. The dates have been rubbed out and made later, twice.','“CUSTOMER CARS ARE NOT FOR LUNCH”, in capitals. Underneath, smaller: “Dean”.','A tally of punctures this month. The pothole on the harbour road is credited by name.']};
WRK.BOARD=['The board: lorries in, lorries out, “WHERE IS THE MAINLAND LOAD???” underlined three times.','A rota. Somebody has swapped every Sunday to “Dennis”. Dennis has not been told.','The board: “STOCKTAKE FRIDAY”. Under it, smaller: “sorry”.','A map of the island with pins in it. Most of the pins are in the sea.'];
WRK.CALV={warehouse:'A calendar from a pallet company: twelve months of pallets, each one lit like a film star.',factory:'A calendar of the firm’s own products, one a month. March is the good month.',workshop:'A calendar from the merchant down the road. Every month is a different lorry, parked very proudly.'};
WRK.CAL=['A calendar from a tyre company, three years out of date. Nobody has turned the page since a very good August.','The calendar has a photograph of the volcano at sunset and every Friday circled.','This month: a lighthouse. Underneath, someone has written “holiday?” and then crossed it out.'];
WRK.dented=VL.menu('Damaged stock','Dented, torn, mislabelled. Priced to go before anybody counts it.',[VL.food('Dented tin of peaches',2,10,'You open it with a pallet nail. Syrup everywhere. Worth it.'),VL.food('Crushed box of biscuits',3,14,'Mostly crumbs. Excellent crumbs.'),
  VL.food('Tin with no label',1,8,'It was custard. You’re fairly sure it was meant to be custard.'),...VL.goods([['A roll of parcel tape',2,'Sticks to everything except parcels',()=>'You find the end on the first go. The foreman looks at you with new respect.'],['Hi-vis vest, one careful owner',6,'You feel instantly authorised',()=>'You put it on. Two people immediately ask you where things go.']])]);
WRK.canteen=VL.menu('Canteen','Hot, brown and on a tray.',[VL.food('Mug of tea',1,6,'From the urn, the colour of a brick, in a mug somebody’s nan gave the canteen in 1987.'),VL.food('Bacon roll',3,22,'Brown sauce. There was never a question.'),VL.food('Pie and chips',5,40,'The pie is mostly gravy. The gravy is mostly pie.'),VL.food('Jam roly-poly',2,15,'With custard thick enough to tile with.')]);

// ---------------------------------------------------------------- the plan of a shed
// the hour: open and busy, open and quiet, or shut (and how far the strip lights are turned down)
WRK.tod=c=>{ const shut=!c.isOpen; return {shut,day:c.isOpen&&c.busy>.2,night:c.night,lit:shut?(c.night?.4:.68):1}; };
WRK.firmOf=(c,list)=>c.U&&c.U.name?c.name:WRK.sp(c,list,5);
// glazing on the line between a room and the floor it looks onto, with a gap for the way in at `door`.
// o: {line:'x' (the panes run along z at x=at) or 'z' (along x at z=at), at, from, to, door, side: -1 if the room is on the low side, sill, frame}
WRK.panes=(c,a,b,o)=>{ c.open(a,b,{pass:.9,at:o.door}); const H=c.H-.02,sd=o.side||-1,e=.07;
  for(const [p,q] of [[o.from+e,o.door-.5],[o.door+.5,o.to-e]]){ const L=q-p; if(L<.3) continue; const n=max(1,round(L/2.6)),w=L/n;
    for(let i=0;i<n;i++){ const m=p+w*(i+.5),O={w:w-.005,h:H,frame:o.frame,sill:o.sill,sc:o.sc};
      if(o.line==='z') c.put('wrk_glass',m,o.at+sd*e,sd<0?0:PI,O); else c.put('wrk_glass',o.at+sd*e,m,sd<0?PI/2:-PI/2,O); } } };
// what the little rooms of a shed are like
WRK.SROOM=(k,lit)=>({dispatch:{name:'dispatch office',floor:'lino',wall:'cream'},break:{name:'break room',floor:'lino',wall:'mint'},wc:{name:'WC',floor:'tile',wall:'white'},store:{name:'store room',floor:'concrete',wall:'grey'},
  lockers:{name:'locker room',floor:'rubber',wall:'grey'},canteen:{name:'canteen',floor:'lino',wall:'butter'},aid:{name:'first aid room',floor:'lino',wall:'white'},office:{name:'office',floor:'greycarpet',wall:'cream'},
  manager:{name:'manager’s office',floor:'greycarpet',wall:'sage'},parts:{name:'parts store',floor:'concrete',wall:'grey'},staff:{name:'staff room',floor:'lino',wall:'mint'},chem:{name:'chemical store',floor:'concrete',wall:'grey'}}[k]||{name:k,floor:'lino',wall:'grey'});
WRK.cellRoom=(c,q,lit)=>{ const O=WRK.SROOM(q.k,lit),small=(q.x1-q.x0)*(q.zb-q.za)<9; return c.room(q.x0,q.za,q.x1,q.zb,{...O,light:{kind:q.k==='wc'?'bulb':small?'panel':'tube',col:q.k==='wc'||q.k==='break'||q.k==='canteen'?'neutral':'cool',k:(q.k==='wc'?1.15:1.3)*max(lit,.55),n:[small?1:2,1]}}); };
// the ground floor of a shed: the hall; an office in a front corner away from the roller door with a window onto the floor;
// optionally a band of staff rooms along the back (the caller fills it) with the stairs on a landing at its right end.
// returns {M: the hall, S: the strip of hall behind the office, B: the office, side 'l'|'r'|null, zh: where the hall starts, band:[x0,z0,x1,z1]}
WRK.shed=(c,o={})=>{ const {x0,x1,z0,z1}=c,k=c.core,d=c.doors[0],dl=d?d.lx:(x0+x1)/2,dw=d?d.w:0,lit=o.lit??1,wall=o.wall||'brick',
    HL=(a,b,p,q,f=1)=>({name:o.hall||'shop floor',floor:'concrete',wall,light:WRK.L(a,b,p,q,{kind:'tube',col:'cool',k:1.5*lit*f,sp:4.4})});
  const bd=o.band?max(o.band,k?k.z1-z0:0):0,zh=z0+bd,bw=o.bw||3.4,bh=o.bh||3.2,P={zh,side:null,band:bd?[x0,z0,k?k.x0:x1,zh]:null,B:null,S:null,M:null,land:null};
  if(o.booth&&z1-zh-bh>=2.8&&x1-x0>=bw+5){ const L=(dl-dw/2)-x0,Rt=x1-(dl+dw/2),rOK=Rt>=bw+1&&(!k||bd>0||z1-bh>=k.z1+1.2); P.side=L>=bw+1&&(L>=Rt||!rOK)?'l':rOK?'r':null; }
  if(P.side){ const bx0=P.side==='l'?x0:x1-bw,bx1=bx0+bw,mx0=P.side==='l'?bx1:x0,mx1=P.side==='l'?x1:bx0;
    P.M=c.room(mx0,zh,mx1,z1,HL(mx0,zh,mx1,z1)); P.S=c.room(bx0,zh,bx1,z1-bh,HL(bx0,zh,bx1,z1-bh,.95)); c.open(P.S,P.M,{pass:1.4,at:(zh+z1-bh)/2});
    P.B=c.room(bx0,z1-bh,bx1,z1,{name:o.boothName||'office',floor:'lino',wall:o.boothWall||'cream',light:{kind:'tube',col:'neutral',k:1.3*max(lit,.6),n:[1,1]}});
    WRK.panes(c,P.B,P.M,{line:'x',at:P.side==='l'?bx1:bx0,side:P.side==='l'?-1:1,from:z1-bh,to:z1,door:z1-bh+.62,sill:1.0,frame:0x3a3d40}); }
  else P.M=c.room(x0,zh,x1,z1,HL(x0,zh,x1,z1));
  if(bd&&k){ P.land=c.room(k.x0,z0,x1,zh,{name:'stairs',floor:'concrete',wall,light:{kind:'bulb',col:'neutral',k:1.15*max(lit,.6),n:[1,1]}}); c.open(P.land,P.side==='r'?P.S:P.M,{pass:1.2,at:(k.x0+x1)/2}); }
  if(c.core) c.way(); return P; };
// rows of pallet racking, back to back, down an area, the aisles between them running toward the front; returns the racks
WRK.racks=(c,A,o={})=>{ const [ax0,az0,ax1,az1]=A,h=o.h||min(3.2,c.H-.45),aisle=o.aisle||2.4,out=[],L=az1-az0,mx=o.max??36; if(L<2.8||ax1-ax0<2.3) return out;
  const per=floor((L+.05)/2.75),zs=[]; for(let i=0;i<per;i++) zs.push(az0+(L-per*2.75)/2+1.375+i*2.75); const cross=per>=5?floor(per/2):-1;
  for(let xc=ax0+1.12;xc+1.12<=ax1+1e-6;xc+=2.24+aisle) zs.forEach((z,i)=>{ if(i===cross||out.length>=mx||!c.fitsBox(xc,z,1.14,1.37,0)) return;
    for(const s of [-1,1]){ const it=c.tryPut('rackshelf',xc+s*.56,z,s*PI/2,{h}); if(it) out.push(it); } });
  return out; };
// pallets of stock standing on the floor in a block
WRK.pallets=(c,A,o={})=>{ const [ax0,az0,ax1,az1]=A,out=[]; for(let z=az0+.55;z+.5<=az1+1e-6;z+=1.12) for(let x=ax0+.65;x+.6<=ax1+1e-6;x+=1.3){ if(out.length>=(o.max??12)) return out; if(o.p&&!c.chance(o.p)) continue;
  const it=c.tryPut('pallet',x,z,0,{h:c.rr(.7,1.5),wrap:c.chance(.6),col:o.col}); if(it) out.push(it); } return out; };
// bulk stock: single lines of pallets running back from the front, with aisles between
WRK.bulk=(c,A,o={})=>{ const [ax0,az0,ax1,az1]=A,out=[]; if(ax1-ax0<1.3||az1-az0<2.3) return out; for(let x=ax0+.62;x+.6<=ax1+1e-6;x+=2.7) for(let z=az0+.52;z+.5<=az1+1e-6;z+=1.1){ if(out.length>=(o.max??18)) return out;
  const it=c.tryPut('pallet',x,z,0,{h:c.rr(.8,1.6),wrap:c.chance(.5),opt:false}); if(it) out.push(it); } return out; };
// hang a thing where a person can walk up to it, and give it something to read
WRK.hangUse=(c,kind,room,tries,y,o,label,lines,uo={})=>{ for(const [s,t] of tries){ const it=c.hang(kind,room,s,t,y,o); if(!it) continue; const [x,z]=VL.front(c,it,.5); if(!c.canStand(x,z)){ c.drop(it); continue; } if(label) VL.lookAt(c,it,label,lines,{d:.5,...uo}); return it; } return null; };
// safety signs on bare wall, and something to read on one of them
WRK.SAFETY_K={warn:['“Caution: moving machinery.” The picture is of a hand having a very bad day.','“Days since the last accident: 4.” The 4 is written over a 3, over a 2, over a 51.','“Report all accidents.” Underneath, in pen: “and near misses, Gary”.'],
  ppe:['“Hard hats beyond this point.” The point has moved twice this year.','“Eye protection must be worn.” Somebody has drawn glasses on the man in the picture, and a moustache, to be safe.','“Safety boots in this area.” A pair of slippers sits under it in open defiance.'],
  ear:['“Ear protection must be worn.” Someone has drawn a little ear on it, looking pleased.','“Hearing protection zone.” Underneath, in pen: “WHAT?”','“Noise hazard.” The radio on the bench has never read it.'],
  fire:['“Fire exit. Keep clear.” A pallet of toilet roll is keeping it company.','“Assembly point: the car park.” The car park is also where everybody goes to smoke.','“Fire door. Keep shut.” It is wedged open with the fire extinguisher.'],
  aid:['“First aider on this shift:” and a gap where the name should be. The gap has been there since March.','“First aid: see the supervisor.” The supervisor says see the box. The box says tell Sandra.'],
  chem:['“Corrosive. Wear gloves.” The gloves hang on a hook, inside out, as if they had tried to leave.','“Store acids away from alkalis.” They are on the same shelf, not speaking.','“Danger: wheel acid.” Underneath, in pen: “not for drinking, LEE”.']};
WRK.signs=(c,room,n,kinds=['warn','ppe','fire','aid'],lines)=>{ let k=0,read=null; for(const [s,t] of [['back',.3],['left',.45],['right',.55],['back',.7],['left',.2],['right',.8],['front',.12],['front',.88],['back',.5]]){ if(k>=n) break;
  const kd=kinds[k%kinds.length],it=c.hang('wrk_safety',room,s,t,1.5,{k:kd}); if(!it) continue; k++; if(!read){ const [x,z]=VL.front(c,it,.5); if(c.canStand(x,z)){ read=it; VL.lookAt(c,it,'Read the safety sign',WRK.rot(lines||WRK.SAFETY_K[kd]||WRK.SAFETY,c.seed+c.floor+k),{d:.5}); } } } return read; };
// yellow lines painted on the floor: strips [x0,z0,x1,z1]
WRK.paint=(c,L,col=0xe8c02a)=>{ if(L.length) c.build(m=>{ const Y=fc(col); for(const [a,b,p,q] of L) m.box((a+p)/2,.003,(b+q)/2,max(.03,(p-a)/2),.003,max(.03,(q-b)/2),Y,0,16); }); };
// the night watchman: at a desk if there is one, else on his feet with a torch
WRK.watchman=(c,room,o={})=>{ const p=o.at||VL.spot(c,room); if(!p) return null; c.lamp(p[0],p[1],1.1,{k:.55,col:'warm',r:2.4}); return c.npc({role:'Night watchman',dress:'guard',lines:WRK.T.watch,x:p[0],z:p[1],yaw:o.yaw??c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.torch}); };
WRK.S.torch=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.ra=-1.2; P.rf=-.35; P.hyw=.5*sin(GAME.t*.35+q.off*4); };
WRK.S.up=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const t=GAME.t*2+q.off*5; P.ra=-2.55+.12*sin(t); P.la=-2.3; P.rf=-.35; P.lf=-.25; P.hx=-.45; };
WRK.S.weld=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.tx=.38; P.hx=.45; P.ra=-1.0+.04*sin(GAME.t*20+q.off); P.rf=-1.2; P.la=-.9; P.lf=-1.3; };
WRK.S.saw=(P,q)=>{ poseIdle(P,GAME.t+q.off*20); const u=.5+.5*sin(GAME.t*.9+q.off*3); P.tx=.3; P.hx=.35; P.la=P.ra=-1.05-.25*u; P.lf=P.rf=-.7+.3*u; };
// sparks from a welder or a grinder now and then, with a blue-white flicker
WRK.sparks=(c,x,z,y=.95,o={})=>{ let next=0; c.animate(t=>{ if(t<next) return; const r=(t*7.31)%1; next=t+(o.gap||.22)+r*.55; const [X,Y,Z]=c.wp(x,z,y); fx.sparks(X,Y,Z,o.n||5); if(!o.grind&&r<.6) flash(X,Y+.15,Z,2.6,[2.2,2.6,4],.1); }); };
WRK.CLOCK=['You put a card in the clock. It isn’t your card. The clock doesn’t mind; it bangs a time on it anyway.','The clock says 06:00. It has said 06:00 for a week. Overtime is going to be a conversation.','Cards in the left rack: in. Cards in the right rack: out. One card has been in since 1997.'];
WRK.NOTICE_K={factory:['“Overtime this Saturday. Volunteers to Brenda.” Two names so far, and one of them is Brenda’s.','A raffle for a hamper of the firm’s own products. Nobody has bought a ticket; everybody has had the hamper.','The canteen menu for the week. Every day says “chips”. Friday says “chips (fish)”.','“LOST: one ear defender, yellow. If found, shout.”'],
  carwash:['A rota for emptying the grit trap. The same name every week, in four different pens.','“DO NOT USE THE GOOD SPONGES ON THE WHEELS.” The good sponges are already grey.','A postcard of a beach with no cars on it at all. Somebody has written “HEAVEN” across the sky.','Tips this month, divided by five and rounded down, in very small numbers.']};
WRK.NOTICE=['The notices: a raffle, a lost glove, “WHO HAS TAKEN THE GOOD MUG”.','A notice: “Please wash up your own cup. This means YOU.” The YOU has been underlined until the paper tore.','“Christmas do: the Anchor, the 19th. Bring a bottle. Bring two.”','A postcard from somebody who retired to the mainland. It says “It rains here too”.'];
// the first aid box heals properly, so it is bought: an honesty tin for the plasters
WRK.aidMenu=VL.menu('First aid box','A green box on the wall, a tin for the plaster money and a note: “TELL SANDRA”.',[VL.food('Patch yourself up',4,20,'Plasters, antiseptic and a bandage wound round twice. You put $4 in the tin. Sandra will be told.'),VL.info('Read the note','“If you use the last of anything, TELL SANDRA.” Underneath, in another hand: “Sandra knows.”')]);
// a canteen's servery: a counter out in front of the kitchen run with the hot plate on it under a glass guard, the cook
// behind its far end selling, and the hot plate to look at over its near end (sold there instead when no cook fits); with
// no floor for the counter the cook works the hob end of the run. Shut, nobody serves: the hot plate is off, a note on it.
WRK.HOT=['Under the lamps: pie, chips, beans and a tray labelled “STEW (BEEF?)”. The question mark is official.','Bacon rolls sweating gently under foil. They have been waiting for you all morning.','Today’s special, in chalk: “SAME AS YESTERDAY”. It is, too.'];
WRK.SHUT=['The hot plate is off and wiped down. A note: “KITCHEN CLOSED. THE URN IS NOT FOR YOU.”','A tea towel over the bain-marie and a sign: “BACK AT SIX. DON’T TOUCH THE CUSTARD.”','The servery is dark. Somebody has left a single chip on the counter, like a warning.'];
WRK.serve=(c,id,u,day)=>{ const ud=u.o.d??u.F.d??.62,uw=u.o.w??u.F.w??2.4,r=c.R(id),across=abs(sin(u.yaw))<.5?r.x1-r.x0:r.z1-r.z0,w=min(2.4,max(1.8,uw),across-1.9),sell={label:'Buy something hot',menu:WRK.canteen};
  let ctr=null; if(w>=1.8) for(const g of [.95,1.1]){ const [x,z]=c.at(u,0,ud/2+g+.3); ctr=c.tryPut('counter',x,z,u.yaw,{w,d:.6,col:0xd9d6cf,top:FM.steel,keep:true}); if(ctr) break; }
  if(ctr){ const e=w/2-.42,P=(px,pz)=>c.at(ctr,px,pz),yw=ctr.yaw,Y=1.02;
    // the hot plate: a steel well of trays under a guard of clear glass, toward the cook's end
    c.build(m=>{ let [x,z]=P(e*.3,-.04); m.box(x,Y,z,.52,.05,.2,FM.steel,yw,63);
      for(let i=0;i<3;i++){ [x,z]=P(e*.3-.34+i*.34,-.04); m.box(x,Y+.05,z,.15,.02,.16,fc([0xa8581c,0xd9b44a,0x7a4a22][i],'GLOSS',{a:.35}),yw,16); }
      [x,z]=P(e*.3,.2); m.box(x,Y+.05,z,.53,.32,.004,FM.clear,yw,1); [x,z]=P(e*.3,.04); m.box(x,Y+.37,z,.53,.004,.16,FM.clear,yw,16);
      for(const s of [-1,1]){ [x,z]=P(e*.3+s*.53,.2); m.box(x,Y+.05,z,.008,.33,.008,FM.chrome,yw,63); } });
    const [sx,sz]=P(-e,.3+.45),ck=day?VL.behind(c,ctr,{dx:e,role:'Canteen cook',dress:'cook',lines:WRK.T.canteen,menu:WRK.canteen,pose:'work'}):null;
    if(day&&!ck) c.use(sx,sz,{...sell,it:ctr}); else VL.look(c,sx,sz,'Look at the hot plate',day?WRK.HOT:WRK.SHUT,{it:ctr});
    return ctr; }
  // no floor for a counter: the cook at the hob end of the run, the food sold at the other
  const e=max(.3,uw/2-.35),[sx,sz]=c.at(u,-e,ud/2+.45);
  if(!day){ VL.look(c,sx,sz,'Look at the hot plate',WRK.SHUT,{it:u}); return null; }
  let ck=null; for(const dx of [e,e+.3,uw/2+.35]){ const [x,z]=c.at(u,dx,ud/2+.45); if(len2(x-sx,z-sz)>=1.0&&c.canStand(x,z)){ ck=c.npc({role:'Canteen cook',dress:'cook',lines:WRK.T.canteen,menu:WRK.canteen,x,z,yaw:u.yaw+PI,pose:'work'}); break; } }
  if(!ck) c.use(sx,sz,{...sell,it:u});
  return null; };
// the small rooms of a shed: a break room or canteen, the locker room, a WC, a store, an office
// off the floor (a break room, the lockers) the hi-vis comes off: the same work clothes without the vest
WRK.offVest=()=>makeLook({top:pick([0x3a3f46,0x2e3440,0x4a4c4d,0x5a4a3a,0x3f5568],R),bot:pick([0x2b2e31,0x3a3f46,0x23304a],R),shoe:0x1b1817,wear:['trouser','sleeve',R()<.5?'cap':'hairS']});
WRK.offFloor=d=>d&&d!=='wrk_hivis'?{dress:d}:{look:WRK.offVest};
WRK.shedCell=(c,q,T,o={})=>{ const id=q.id,r=c.R(id),w=r.x1-r.x0,dd=r.z1-r.z0,area=w*dd,day=T.day;
  if(q.k==='wc'){ WRK.wc(c,id); return; }
  if(q.k==='store'||q.k==='parts'||q.k==='chem'){ VL.store(c,id,{max:3,goods:q.k==='chem'?'jars':q.k==='parts'?'tools':undefined,crates:min(w,dd)>=2.7?c.ri(1,2):0}); if(q.k==='chem') WRK.signs(c,id,1,['warn'],WRK.SAFETY_K.chem); return; }
  if(q.k==='lockers'){ for(const s of ['back','left','right','front']) c.along('lockers',id,s,{gap:.04,max:2},{n:3,col:0x5d7a8a}); const b=VL.mid(c,'bench',id,w>=dd?0:PI/2,{w:clamp(max(w,dd)-1.8,.9,1.6)}); if(b) VL.seats(c,[b],1);
    WRK.hangUse(c,'wrk_timeclock',id,[['front',.3],['front',.7],['left',.5],['right',.5],['back',.5],['back',.2]],1.0,{},'Clock in',WRK.rot(WRK.CLOCK,c.seed+c.floor));
    if(day&&c.chance(.6)){ const p=VL.spot(c,id); if(p) c.npc({role:o.locker||'Line worker',...WRK.offFloor(o.lockerDress||o.dress),lines:o.lockerLines||WRK.T.line,x:p[0],z:p[1],yaw:c.rr(-PI,PI)}); } return; }
  if(q.k==='aid'){ const bed=VL.wall(c,'exam',id,['back','left','right'],{},[.5,.3,.7]); const cab=VL.wall(c,'cabinet',id,['left','right','front','back'],{w:.8,goods:'jars'}); if(cab) VL.on(c,cab,'Open the first aid box',{menu:WRK.aidMenu}); WRK.signs(c,id,1,['aid']); return; }
  if(q.k==='break'||q.k==='canteen'||q.k==='staff'){ const big=area>=14,K=VL.kitchen(c,id,{small:!big,table:false}),cant=q.k==='canteen';
    if(K.units&&!cant) VL.on(c,K.units,'Make a cup of tea',{act:WRK.tea(c.venue)});
    if(cant&&K.units) WRK.serve(c,id,K.units,day);
    // a table: the biggest that goes, anywhere in the room (a long canteen's servery can take its middle); a big room gets a
    // second one, but only once the vending machine and the notices have their walls
    const SZ=area>16?[[1.6,6],[1.2,4],[1.0,4]]:area>8?[[1.0,4],[1.0,2]]:[[1.0,2]],tab=()=>{ for(const [tw,tn] of SZ) for(const yaw of [0,PI/2]){ const t=VL.table(c,id,{w:tw,d:.8,n:tn,chair:'dining',col:FM.pale,yaw,wide:true}); if(t) return t; } return null; };
    const sets=[],t1=tab(); if(t1) sets.push(t1);
    const vm=q.k==='staff'?null:WRK.first([['right',.5],['left',.5],['front',.25],['front',.75],['back',.85]],([s,t])=>c.fit('vending',id,s,t,{col:c.pick([0xc2452a,0x2f5d8a,0x3a6a4a])})); if(vm) VL.on(c,vm,'Use the vending machine',{menu:WRK.vendFor(c)});
    WRK.hangUse(c,'noticeboard',id,[['back',.5],['left',.5],['right',.5],['front',.5],['back',.25]],1.2,{w:.9},'Read the notices',WRK.rot(WRK.NOTICE_K[c.venue]||WRK.NOTICE,c.seed+c.floor));
    if(area>24&&t1){ const t2=tab(); if(t2) sets.push(t2); }
    let n=day?VL.count(c,cant?4:2):0; for(const s of sets) for(const ch of s.chairs||[]){ if(n<=0) break; if(WRK.sitAs(c,ch,0,{role:o.worker||'Worker on a break',...WRK.offFloor(o.dress),lines:WRK.T.breaks},c.chance(.5)?WRK.P.read:WRK.P.listen)) n--; }
    VL.seats(c,sets,.5); return; }
  if(q.k==='dispatch'||q.k==='office'||q.k==='manager'){ const boss=q.k==='manager',sets=[]; for(let i=0;i<(boss?1:area>34?4:area>14?3:2);i++){ const s=WRK.wallDesk(c,id,['back','left','right','front'],{w:boss?1.5:1.3,col:boss?FM.walnut:FM.pale,phone:true}); if(s) sets.push(s); else break; }
    c.fit('filing',id,'front',.2)||c.fit('filing',id,'left',.2)||c.fit('filing',id,'right',.8);
    WRK.hangUse(c,'board',id,[['back',.5],['left',.5],['right',.5],['front',.6]],1.0,{w:min(1.6,w-1),kind:'white'},q.k==='dispatch'?'Read the dispatch board':'Read the whiteboard',WRK.rot(q.k==='dispatch'?WRK.BOARD:WRK.WHITE_K[c.venue]||WRK.WHITE,c.seed+c.floor+(c.wrkRot=(c.wrkRot||0)+1)));
    const who={role:boss?o.boss||'Manager':q.k==='dispatch'?'Dispatcher':o.clerk||'Clerk',dress:boss?'suit':'wrk_office',lines:boss?o.bossLines||WRK.T.boss:q.k==='dispatch'?WRK.T.dispatch:o.clerkLines||WRK.T.dispatch,menu:boss?o.menu:undefined};
    let n=day?(boss?1:min(o.clerkMax??9,max(1,VL.count(c,sets.length)))):0,j=0; for(const s of sets){ if(n<=0) break; const L=!boss&&q.k!=='dispatch'&&o.clerks&&j>0?o.clerks[(j-1)%o.clerks.length]:null; if(WRK.sitAs(c,s.chair,0,L?{...who,role:L[0],lines:L[1]}:who,c.chance(.4)?WRK.P.phone:WRK.P.type)){ n--; j++; } }
    if(!boss&&area>26){ VL.wall(c,'copier',id,['front','left','right'],{keep:false}); WRK.first([['front',.85],['left',.8],['right',.2]],([sd,t])=>c.fit('watercooler',id,sd,t,{keep:false})); }
    if(T.shut&&c.hour>=17&&!boss&&sets[0]&&(c.seed+c.floor)%3===0){ const s=sets[0]; WRK.sitAs(c,s.chair,0,{role:'Clerk working late',dress:'wrk_office',lines:WRK.T.late},WRK.P.slump); const [x,z]=c.at(s.desk,0,0); c.lamp(x,z,1.0,{k:.8,col:'warm',r:2.6}); }
    VL.seats(c,sets,.5); VL.decor(c,id,{n:1,hang:['clock','picture'],plantP:.4}); return; }
};
// a shed's office: the desk looking out through the window onto the floor, a filing cabinet, the kettle, the calendar.
// By day the boss sits at the desk (o: role, dress, lines, menu); when the place is shut, the night watchman does
WRK.booth=(c,B,P,o={})=>{ const out={}; if(B==null) return out; const r=c.R(B),T=WRK.tod(c),inSide=P.side==='l'?'left':'right'; let set=null;
  if(P.side){ const sx=P.side==='l'?-1:1,gx=P.side==='l'?r.x1:r.x0,yaw=P.side==='l'?-PI/2:PI/2,x=gx+sx*(.24+.36);
    for(const f of [.66,.78,.55]){ const z=r.z0+(r.z1-r.z0)*f; if(c.fitsBox(x+sx*.37,z,.73,.66,0)){ set=c.deskSet(x,z,yaw,{w:1.25,d:.7,col:FM.wood,phone:true,papers:true,mug:true,pc:o.pc?1:0}); break; } } }
  if(!set) set=WRK.wallDesk(c,B,['front','back',inSide],{w:1.2,d:.65,col:FM.wood,phone:true,desk:{papers:true,mug:true,pc:0}});
  out.set=set; c.fit('filing',B,'back',.82)||c.fit('filing',B,'back',.18)||c.fit('filing',B,inSide,.35);
  const kt=WRK.first([['back',.45],['back',.6],['front',.3],[inSide,.6],['front',.7]],([s,t])=>c.fit('table',B,s,t,{w:.7,d:.45,col:FM.pale}));
  if(kt){ c.build(m=>{ const [x,z]=c.at(kt,-.15,0),[a,b]=c.at(kt,.16,.05); m.cyl(x,.76,z,.08,.07,.2,10,FM.chrome); m.cyl(a,.76,b,.045,.045,.1,8,FM.white); }); if(!o.noTea) VL.on(c,kt,'Make a cup of tea',{act:WRK.tea(c.venue)}); }
  WRK.hangUse(c,'wrk_calendar',B,[['back',.3],['back',.7],[inSide,.5],['front',.75],['front',.25]],1.35,{},'Look at the calendar',WRK.CALV[c.venue]?[WRK.CALV[c.venue],...WRK.CAL.slice(1)]:WRK.CAL);
  const ch=set&&set.chair; if(ch){ if(T.day&&o.role) out.boss=WRK.sitAs(c,ch,0,{role:o.role,dress:o.dress||'wrk_hivis',lines:o.lines,menu:o.menu},o.fn||WRK.P.write);
    else if(T.shut){ out.watch=WRK.sitAs(c,ch,0,{role:'Night watchman',dress:'guard',lines:WRK.T.watch},WRK.P.read); const [x,z]=c.at(set.desk,0,0); c.lamp(x,z,1.0,{k:.75,col:'warm',r:2.6}); }
    if(!out.boss&&!out.watch) VL.seats(c,[ch],1,'Sit at the desk'); }
  return out; };
// ---------------------------------------------------------------- the warehouse
WRK.SHED={warehouse:['Slagside Storage','Bayline Haulage','Cinder Freight','Harbour Bonded Stores','Hobb & Daughters','Pumice Cold Store','Ferry Road Distribution','Kettle Lane Depot']};
WRK.STOCK=['Pallets of tinned mackerel, shrink-wrapped, labelled “PEACHES”. Somebody is in for a surprise.','Boxes of light bulbs for the whole island, stacked where nobody can reach them without a forklift and a prayer.','Forty crates marked “MACHINE PARTS (MISC)”. Rattling ones, quiet ones, one that ticks.',
  'Toilet roll. A wall of it. Enough for a siege, which is how the island buys it.','Rope, tarpaulin and sandbags, for the storm season, which is every season.','Bottled water from the mainland, more expensive than the bottled beer from the mainland.'];
WRK.whGround=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),d=c.doors[0],dl=d?d.lx:(x0+x1)/2,dw=d?d.w:3,firm=WRK.firmOf(c,WRK.SHED.warehouse);
  const P=WRK.shed(c,{booth:true,hall:'warehouse floor',lit:T.lit,boothName:'foreman’s office'}),M=P.M,r=c.R(M),ld=clamp((z1-P.zh)*.28,3.6,5.2),lz=z1-ld,lx0=dl-dw/2-.45,lx1=dl+dw/2+.45;
  // the racking runs back from the loading area; the loading area inside the roller door stays clear, with pallets waiting either side
  const racks=WRK.racks(c,[r.x0+1.2,r.z0+.45,r.x1-1.1,lz-.35],{max:36});
  if(racks.length) VL.lookAt(c,c.pick(racks),'Look at the stock',WRK.STOCK,{d:.5});
  // the forklift waits at the edge of the loading area with its forks to the racks, before the pallets take the floor
  let fl=null; for(const z of [lz+.6,lz+1.0,lz+.3,lz+1.4]){ for(const x of [lx1+.9,lx0-.9,lx1+2.3,lx0-2.3,lx1+3.7,lx0-3.7]){ fl=c.tryPut('wrk_forklift',x,z,PI); if(fl) break; } if(fl) break; }
  if(!fl) for(const [x,y] of [[lx1+2.0,PI/2],[lx0-2.0,-PI/2],[lx1+3.4,PI/2],[lx0-3.4,-PI/2]]){ fl=c.tryPut('wrk_forklift',x,z1-1.0,y); if(fl) break; }
  if(!fl) for(let z=lz-.2;z>r.z0+1.4&&!fl;z-=.7) for(let x=r.x1-1.0;x>r.x0+1.0&&!fl;x-=.7) for(const y of [PI,PI/2]){ fl=c.tryPut('wrk_forklift',x,z,y); if(fl) break; }
  const xr=racks.reduce((m,it)=>max(m,it.x),-1e9),k=c.core; if(racks.length&&r.x1-xr>3.4) WRK.bulk(c,[xr+2.06,r.z0+(k&&k.x0<r.x1&&k.x0>xr?k.z1-r.z0+1.4:.6),r.x1-.35,lz-.6]);
  for(const [a,b] of [[r.x0+.3,lx0-.15],[lx1+.15,r.x1-.3]]) if(b-a>=1.35) WRK.pallets(c,[a,z1-2.4,b,z1-.12],{max:4,p:.85});
  if(P.S!=null){ const s=c.R(P.S); WRK.pallets(c,[s.x0+.3,s.z0+.4,s.x1-.3,s.z1-.4],{max:4,p:.7}); }
  WRK.paint(c,[[lx0,lz,lx0+.06,z1-.3],[lx1-.06,lz,lx1,z1-.3],[lx0,lz,lx1,lz+.06]]);
  WRK.first([[lx1+.6,z1-3.2,0],[lx0-.6,z1-3.2,0],[lx1+.6,lz-.2,PI/2]],([x,z,y])=>c.tryPut('wrk_pallettruck',x,z,y));
  // the office: the foreman sells off the damaged stock
  const bo=WRK.booth(c,P.B,P,{role:'Foreman',dress:'wrk_hivis',lines:[...WRK.T.foreman,`${firm}. If we haven’t got it, it’s on the ferry. If it’s on the ferry, it’s in the sea.`],menu:WRK.dented});
  WRK.hangUse(c,'board',P.S!=null?P.S:M,[['front',.5],['left',.4],['right',.6],['back',.5],['left',.75],['right',.25]],1.0,{w:1.6,kind:'white'},'Read the board',WRK.BOARD);
  WRK.signs(c,M,3,['warn','ppe','fire']); WRK.hangUse(c,'clock',M,[['back',.15],['left',.85],['right',.15],['front',.9]],2.3,{},'');
  // people: the forklift driver at the wheel, pickers in the aisles, a loader and a lorry driver at the door; at night the watchman
  if(fl){ if(T.day) c.sit(fl,0,{role:'Forklift driver',dress:'wrk_hivis',lines:WRK.T.driver}); else VL.seats(c,[fl],1,'Sit on the forklift'); }
  if(T.day){ const A=[r.x0+.8,r.z0+.6,r.x1-.8,lz-.4]; for(let i=VL.count(c,3);i>0;i--){ const p=VL.spot(c,M,A); if(!p) break; c.npc({role:'Picker',dress:'wrk_hivis',lines:WRK.T.picker,x:p[0],z:p[1],yaw:c.pick([PI/2,-PI/2,PI]),pose:'stand',poseFn:c.pick([WRK.S.carry,WRK.S.clip])}); }
    const L=[lx0-1.6,lz+.4,lx1+1.6,z1-1.2]; let p=VL.spot(c,M,L); if(p) c.npc({role:'Loader',dress:'wrk_hivis',lines:WRK.T.picker,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'work'});
    if(c.busy>.5){ p=VL.spot(c,M,L); if(p) c.npc({role:'Lorry driver',dress:'worker',lines:WRK.T.lorry,x:p[0],z:p[1],yaw:PI,pose:'stand',poseFn:WRK.S.arms}); } }
  else if(!bo.watch) WRK.watchman(c,M,{at:VL.spot(c,M,[lx0-1,lz-1,lx1+1,z1-1.2])});
};
// an upper floor of a shed: one big room in front, a band of small rooms along the back (want: [[kind,min,preferred],...]),
// the stairs on a landing at the band's right end. Returns {S, cells}; the small rooms are furnished, the big one is the caller's
WRK.upper=(c,want,name,T,co={})=>{ const {x0,x1,z0,z1}=c,k=c.core,lit=T.lit,D=z1-z0,bd=max(k?k.z1-z0:0,clamp(D*.3,3.6,4.6)),bx1=k?k.x0:x1;
  // a long back wall gets more little rooms rather than one office thirty metres long
  const W=[...want]; let sp=W.reduce((a,w)=>a+w[2],0); for(const e of co.extra||[['store',2.4,4.0]]){ if(bx1-x0-sp<3.2) break; W.push(e); sp+=e[2]; }
  const cells=D-bd>=5?WRK.row(c,x0,bx1,W,z0,z0+bd):[],SO={name,floor:co.floor||'concrete',wall:co.wall||'brick'},LO={kind:co.kind||'tube',col:co.col||'cool',k:1.45*lit,sp:co.sp||4.4};
  let S; if(cells.length){ S=c.room(x0,z0+bd,x1,z1,{...SO,light:WRK.L(x0,z0+bd,x1,z1,LO)}); if(k){ const land=c.room(k.x0,z0,x1,z0+bd,{name:'landing',floor:'concrete',wall:co.wall||'brick',light:{kind:'bulb',col:'neutral',k:1.15*max(lit,.6),n:[1,1]}}); c.open(land,S,{pass:1.2,at:(k.x0+x1)/2}); } }
  else S=c.room(x0,z0,x1,z1,{...SO,light:WRK.L(x0,z0,x1,z1,LO)});
  for(const q of cells){ q.id=WRK.cellRoom(c,q,lit); c.link(q.id,S,{door:true,at:(q.x0+q.x1)/2,w:.9}); }
  if(k) c.way(); for(const q of cells) WRK.shedCell(c,q,T,co.cell||{}); return {S,cells}; };
// upstairs in a warehouse: stores in front; along the back the dispatch office, the break room and a WC (lower floors: the break room, a store, a WC)
WRK.whUpper=c=>{ const T=WRK.tod(c),top=c.floor===c.top,U=WRK.upper(c,top?[['dispatch',3.2,6.5],['break',3.0,4.6],['wc',1.6,1.9]]:[['break',3.0,4.6],['wc',1.6,1.9],['store',2.4,4.2]],top?'stores':'mezzanine stores',T,
    {extra:top?[['lockers',2.4,3.4],['office',3.0,4.4],['store',2.4,4.2]]:[['lockers',2.4,3.4],['store',2.4,4.2],['store',2.4,4.2]],cell:{locker:'Picker',lockerDress:'wrk_hivis',lockerLines:WRK.T.picker,clerk:'Stock clerk',clerkLines:WRK.T.dispatch}}),S=U.S,r=c.R(S);
  const racks=WRK.racks(c,[r.x0+1.1,r.z0+(U.cells.length?1.0:.45),r.x1-1.0,r.z1-1.6],{h:min(2.6,c.H-.6),max:20});
  if(racks.length) VL.lookAt(c,c.pick(racks),'Look at the stock',WRK.STOCK,{d:.5});
  const pb=WRK.packing(c,S,T); WRK.pallets(c,[r.x0+.4,r.z1-2.3,r.x1-.4,r.z1-.15],{max:5,p:.5}); WRK.signs(c,S,2,['warn','fire']);
  if(T.day) for(let i=VL.count(c,2);i>0;i--){ const p=VL.spot(c,S); if(!p) break; c.npc({role:'Picker',dress:'wrk_hivis',lines:WRK.T.picker,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:c.pick([WRK.S.carry,WRK.S.clip])}); }
  else if(T.shut&&(c.seed+c.floor)%2===0) WRK.watchman(c,S); };
// a packing bench against a wall with boxes on it, and a packer at it by day
WRK.packing=(c,S,T,o={})=>{ const pb=WRK.first([['front',.5],['front',.25],['front',.75],['left',.5],['right',.5]],([s,t])=>c.fit('workbench',S,s,t,{w:2.0}));
  if(!pb) return null; c.build(m=>{ for(const [a,b,h] of [[-.6,0,.25],[-.2,.05,.18],[.5,-.05,.3]]){ const [x,z]=c.at(pb,a,b); m.box(x,.92,z,.18,h,.14,fc(0xb08a5a,'BOX'),pb.yaw); } }); VL.on(c,pb,'Look at the packing bench',{act:()=>UI.say('',c.pick(WRK.T.packer),3200)});
  if(T.day){ const [x,z]=VL.front(c,pb,.42); if(c.canStand(x,z)) c.npc({role:'Packer',dress:o.dress||'wrk_hivis',lines:WRK.T.packer,x,z,yaw:pb.yaw+PI,pose:'work'}); } return pb; };
VEN.warehouse={name:'Warehouse',door:'the warehouse',ex:.85,hours:VL.open(6,22),busy:h=>h>=7&&h<17?.9:h>=6&&h<22?.45:.05,
  floorName:(i,c)=>i===0?'the loading floor':i===c.top?'dispatch and stores':'the mezzanine stores',
  build(c){ if(c.floor===0) WRK.whGround(c); else WRK.whUpper(c); }};

// ---------------------------------------------------------------- the factory
WRK.SHED.factory=[['Bay Canning Co.','tins'],['Slagside Rope Works','rope'],['Ashfall Soap Works','soap'],['Cinder Glass & Bottling','bottles'],['Pumice Block & Brick','blocks'],['Vesuvio Match Company','matches'],['Harbour Cable & Wire','cable'],['Ember Biscuit Works','biscuits']];
WRK.PROD={
  tins:{tank:0xb8b8b0,mach:0x5d7a6a,seconds:()=>[VL.food('Dented tin of mackerel',2,14,'Oily, salty, excellent. The dent was the best part.'),VL.food('Unlabelled tin',1,9,'Pilchards. Probably pilchards.')],line:'Mackerel in, tins out. The gulls know to the minute when the shift changes.'},
  rope:{tank:0x8a7a5a,mach:0x7a5a3a,seconds:()=>VL.goods([['A coil of seconds rope',4,'Strong enough for anything but the job it was meant for',()=>'Forty feet of rope with one knot in it nobody can undo. The knot is why it’s a second.'],['Mooring line, slightly frayed',8,'The boats won’t mind',()=>'You coil it over your shoulder like a sailor. It gets away from you twice.']]),line:'Rope. Every boat on this island is tied up with something we made. Most of them still float.'},
  soap:{tank:0xd8c8e8,mach:0x6a8aa8,seconds:()=>VL.goods([['Misshapen bar of soap',1,'Smells of lavender and, faintly, of the volcano',()=>'Shaped, roughly, like the island. You will be washing with the island.'],['Box of soap ends',3,'Enough to wash a small ferry',()=>'A shoebox of slivers in every colour. Pressed together they make one bar and a mood.']]),line:'Soap. The whole building smells of lavender and lye. My wife says I smell like a clean accident.'},
  bottles:{tank:0x6a9a8a,mach:0x3a6a7a,seconds:()=>[VL.food('Bottle of seconds pop',1,8,'Slightly flat. Very orange.'),...VL.goods([['Wonky glass bottle',2,'Holds water. Mostly',()=>'Stood up, it leans to the left like a regular at closing time.']])],line:'Bottles. Six hundred a minute, and every one of them clinks.'},
  blocks:{tank:0x9a9a92,mach:0x8a7a5a,seconds:()=>VL.goods([['A cracked pumice block',2,'Light as a loaf, rough as a Monday',()=>'It weighs nothing at all. You keep checking you are still holding it.'],['Garden edging, chipped',3,'For the garden you’ll have one day',()=>'Four lengths of edging, tied with string. The garden can start any time it likes.']]),line:'Pumice blocks. The island’s made of the stuff; we just cut it square.'},
  matches:{tank:0xa8322a,mach:0x8a5a3a,seconds:()=>VL.goods([['A brick of seconds matches',2,'Some strike. Some think about it',()=>'Twelve boxes in brown paper. Somebody has written “MOSTLY” on the wrapper in biro.'],['Souvenir match tin',3,'“Vesuvio: Strike Anywhere (Not In Here)”',()=>'A little tin with a volcano on the lid. It rattles as if it knows something.']]),line:'Matches. No smoking on the floor. Obviously. You’d be amazed how often I have to say “obviously”.'},
  cable:{tank:0xb87a4a,mach:0x4a5a6a,seconds:()=>VL.goods([['Offcut of copper cable',3,'Heavier than it looks, like most things here',()=>'The man from the mainland weighs it, writes it down and looks at you as if he will remember.'],['Spool of seconds wire',5,'Mostly continuous',()=>'You find one end. The other end is a matter for later.']]),line:'Cable. Copper in, cable out, and a man from the mainland who counts the copper twice.'},
  biscuits:{tank:0xd9c3a0,mach:0x9a6a4a,seconds:()=>[VL.food('Bag of broken biscuits',2,16,'The best biscuits are the broken ones. Everyone knows this.'),VL.food('Misshapen ginger nuts',2,14,'Each one a little volcano.')],line:'Biscuits. The smell gets in your clothes. Dogs follow me home.'},
};
WRK.prod=c=>{ const f=WRK.sp(c,WRK.SHED.factory,6); return {firm:c.U&&c.U.name?c.name:f[0],...WRK.PROD[f[1]],k:f[1]}; };
WRK.WATCHLINE=['You watch the line for a while. Things go along it, things happen to them, they go away changed. It is oddly calming.','The line clanks, hisses and does it again. Somebody at the end catches every one.','A red light comes on. Everybody ignores it with great confidence. It goes off.'];
// a production line from a to b along an axis ('x': at z=at; 'z': at x=at): conveyor, machines behind it, tanks at the head,
// finished pallets at the tail, a painted walkway; returns {conv, mach, stations (where the workers stand, and which way they face)}
WRK.line=(c,a,b,at,P,ax='x')=>{ const out={conv:[],mach:[],stations:[]},n=floor((b-a+.02)/4.02); if(n<1) return out; const u0=a+(b-a-n*4.02)/2,X=ax==='x',
    pt=(u,v)=>X?[u,at+v]:[at+v,u],yaw0=X?0:PI/2,face=X?PI:-PI/2;
  for(let i=0;i<n;i++){ const u=u0+2.01+i*4.02,[cx,cz]=pt(u,0),cv=c.tryPut('conveyor',cx,cz,yaw0,{w:4}); if(!cv) continue; out.conv.push(cv);
    for(const du of [-1,1]){ const [mx,mz]=pt(u+du,-.95),m=c.tryPut('machine',mx,mz,yaw0,{col:P.mach,front:0}); if(m) out.mach.push(m); const [sx,sz]=pt(u+du,.82); if(c.canStand(sx,sz)) out.stations.push([sx,sz,face]); } }
  if(!out.conv.length) return out; const ua=(X?out.conv[0].x:out.conv[0].z)-2.01,ub=(X?out.conv[out.conv.length-1].x:out.conv[out.conv.length-1].z)+2.01;
  // the tanks at the head of the line stand square to it (a tank turned at an angle takes up a wider square of floor, and on a
  // shut night, when the dice fall differently, one could close the way to the back rooms), and never where they would cut a room off
  for(const [u,v] of [[ua-.95,-.5],[ua-.95,-2.2],[ua-2.6,-.5]]){ const [x,z]=pt(u,v); c.tryPut('tankdrum',x,z,c.pick([0,PI/2,PI,-PI/2]),{col:P.tank,keep:true}); }
  for(const [u,v] of [[ub+.8,-.2],[ub+.8,1.0],[ub+2.1,-.2]]){ const [x,z]=pt(u,v); c.tryPut('pallet',x,z,yaw0,{h:c.rr(1,1.5),wrap:true}); }
  const L=[[ua-.3,-1.62,ub+.3,-1.56],[ua-.3,1.35,ub+.3,1.41]].map(([p,q,r_,t])=>{ const [x0_,z0_]=pt(p,q),[x1_,z1_]=pt(r_,t); return [min(x0_,x1_),min(z0_,z1_),max(x0_,x1_),max(z0_,z1_)]; }); WRK.paint(c,L);
  return out; };
WRK.facGround=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),P=WRK.prod(c),D=z1-z0,k=c.core,band=D>=13.5?clamp(D*.26,3.7,4.6):0;
  const S=WRK.shed(c,{band,booth:true,hall:'factory floor',lit:T.lit,boothName:'supervisor’s office',boothWall:'mint'}),M=S.M,r=c.R(M);
  // the back: canteen, locker room, first aid, a WC
  if(S.band){ const [bx0,bz0,bx1,bz1]=S.band,cells=WRK.row(c,bx0,bx1,[['canteen',3.4,6.5],['lockers',2.6,3.8],['wc',1.6,1.9],['aid',2.2,2.8]],bz0,bz1);
    for(const q of cells){ q.id=WRK.cellRoom(c,q,T.lit); const mx=(q.x0+q.x1)/2,under=S.S!=null&&mx>=c.R(S.S).x0&&mx<=c.R(S.S).x1?S.S:M; c.link(q.id,under,{door:true,at:mx,w:.95}); }
    for(const q of cells) WRK.shedCell(c,q,T,{dress:'wrk_overall'}); }
  // the line (two if the hall is deep), workers at their stations
  const lines=[],zlo=r.z0+2.0,zhi=z1-4.0,hw=r.x1-r.x0;
  if(hw<11&&z1-r.z0>=11){ const xl=r.x0+min(2.0,(hw-1.6)/2)+.5,hit=k&&!band&&xl+1.5>k.x0; lines.push(WRK.line(c,r.z0+(hit?k.z1-r.z0+1.2:0)+3.2,z1-3.0,xl,P,'z')); }
  else if(zhi>=zlo){ const nl=zhi-zlo>=4.4?2:1; for(let i=0;i<nl;i++){ const zl=nl===1?(zlo+zhi)/2:zlo+i*(zhi-zlo),hit=k&&!band&&zl-1.7<k.z1+1.0; lines.push(WRK.line(c,r.x0+3.0,(hit?min(r.x1,k.x0):r.x1)-2.0,zl,P)); } }
  if(S.S!=null){ const q=c.R(S.S); WRK.pallets(c,[q.x0+.35,q.z0+.5,q.x1-.35,q.z1-.5],{max:6,p:.75}); }
  const conv=lines.flatMap(L=>L.conv),stations=lines.flatMap(L=>L.stations);
  if(conv.length) VL.lookAt(c,conv[floor(conv.length/2)],'Watch the line',WRK.WATCHLINE,{d:.6});
  WRK.signs(c,M,4,['warn','ear','ppe','fire']); if(S.S!=null) WRK.signs(c,S.S,1,['aid']);
  WRK.hangUse(c,'clock',M,[['back',.5],['left',.5],['right',.5],['front',.7]],2.4,{},'');
  // the supervisor sells the seconds from the office
  const seconds=VL.menu(`${P.firm} · seconds`,'Not quite right, not quite wrong, half the price.',()=>P.seconds());
  const bo=WRK.booth(c,S.B,S,{role:'Supervisor',dress:'wrk_white',lines:[...WRK.T.boss,P.line],menu:seconds});
  if(T.day){ let n=min(stations.length,max(2,round(stations.length*.8*c.busy))); const L=stations.slice(); for(let i=L.length-1;i>0;i--){ const j=floor(c.rng()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
    for(const [x,z,yw] of L){ if(n--<=0) break; if(c.canStand(x,z)) c.npc({role:'Line worker',dress:c.chance(.5)?'wrk_overall':'wrk_white',lines:[...WRK.T.line,P.line],x,z,yaw:yw,pose:'work'}); }
    if(!bo.boss){ const p=VL.spot(c,M); if(p) c.npc({role:'Supervisor',dress:'wrk_white',lines:[...WRK.T.boss,P.line],menu:seconds,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.clip}); }
    if(c.chance(.35)){ const p=VL.spot(c,M); if(p) c.npc({role:'Visitor from the mainland',dress:'suit',lines:WRK.T.visitor,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.clip}); }
    // steam off the tanks while the line runs
    const tanks=c.items.filter(it=>it.kind==='tankdrum'); if(tanks.length){ let next=0,i=0; c.animate(t=>{ if(t<next) return; next=t+.55; const tk=tanks[i++%tanks.length],[X,Y,Z]=c.wp(tk.x,tk.z,3.0); fx.puff(X,Y,Z,.25,.96,.2,1.6,.5,0,0); }); } }
  else if(!bo.watch) WRK.watchman(c,M); };
// upstairs in a factory: packing (the floors between) or the offices (the top of a tall one)
WRK.facUpper=c=>{ const T=WRK.tod(c),P=WRK.prod(c),office=c.floor===c.top&&c.floors>=3;
  if(office){ const U=WRK.upper(c,[['manager',3.0,4.4],['office',3.0,4.4],['wc',1.6,1.9]],'general office',T,{floor:'greycarpet',wall:'cream',kind:'panel',col:'neutral',sp:3.4,extra:[['office',3.0,4.4],['store',2.4,3.6]],cell:{boss:'Works manager',bossLines:[...WRK.T.boss,P.line]}}),r=c.R(U.S);
    const pods=WRK.pods(c,[r.x0+.6,r.z0+1.2,r.x1-.6,r.z1-.9],{max:clamp(round((r.x1-r.x0)*(r.z1-r.z0)/45),4,6),people:T.day?.6:0,cap:10,who:()=>{ const [role,lines]=c.pick([['Clerk',WRK.T.dispatch],['Production planner',WRK.T.plan],['Buyer',WRK.T.buyer],['Wages clerk',WRK.T.books],['Sales clerk',WRK.T.sales]]); return {role,lines}; }}); for(const [x,z] of pods.free.slice(0,1)) if(c.fitsBox(x,z,1.75,1.45,0)){ const t=c.tableSet(x,z,{w:2.2,d:1.0,n:6,yaw:0,chair:'officechair',col:FM.pale}); if(t&&t.table){ VL.seats(c,t,.5); VL.lookAt(c,t.table,'Look at the order book',['The order book, open at next month. Next month is mostly blank and slightly frightening.','Samples of the product in a neat row, each one labelled “SAMPLE — DO NOT EAT”, including the ones that are not food.','A price list with every price crossed out and written in again, a little higher.'],{d:.7}); } } WRK.hangUse(c,'board',U.S,[['left',.5],['right',.5],['front',.3],['front',.7]],1.0,{w:1.6,kind:'cork'},'Read the noticeboard',WRK.NOTICE);
    VL.wall(c,'copier',U.S,['left','right','front'],{keep:false}); VL.decor(c,U.S,{n:2,hang:['picture','clock'],plantP:.7}); if(T.shut&&(c.seed%2)===0) WRK.watchman(c,U.S); return; }
  const up=c.floor===1&&c.D<13.5,U=WRK.upper(c,up?[['canteen',3.4,6.0],['lockers',2.4,3.4],['wc',1.6,1.9],['aid',2.2,2.6]]:[['break',3.0,4.6],['wc',1.6,1.9],['store',2.4,4]],'packing floor',T,{extra:up?[['store',2.4,4.0]]:[['lockers',2.4,3.4],['aid',2.2,2.6],['store',2.4,4.0]],cell:{dress:'wrk_overall'}}),S=U.S,r=c.R(S);
  // packing tables in rows across the floor, a packer at each by day, cartons and pallets
  // on a big floor the packing takes the back and the front is goods-out: pallets waiting, the wrapper, a pallet truck
  const DD=r.z1-r.z0,big=DD>=11&&r.x1-r.x0>=12,zEnd=big?r.z0+DD*.56:r.z1-2.0,cand=[],tabs=[];
  for(let z=r.z0+(U.cells.length?1.7:1.2);z+1.0<=zEnd;z+=2.7) for(let x=r.x0+1.8;x+1.2<=r.x1-1.2;x+=3.2) cand.push([x,z]);
  const cap=clamp(round((r.x1-r.x0)*(zEnd-r.z0)/26),4,16),stp=max(1,cand.length/cap);
  for(let j=0;j<cand.length&&tabs.length<cap;j+=stp){ const [x,z]=cand[floor(j)]; if(!c.fitsBox(x,z+.3,1.12,1.0,0)) continue; const t=c.tryPut('workbench',x,z,0,{w:2.0,front:.7}); if(!t) continue; tabs.push(t);
    c.build(m=>{ m.box(x-.5,.92,z,.2,.22,.15,fc(0xb08a5a,'BOX')); m.box(x+.35,.92,z-.05,.32,.03,.22,fc(0xc9a46a,'BOX')); }); }
  if(tabs.length) VL.on(c,tabs[0],'Look at the packing',{act:()=>UI.say('',c.pick(WRK.T.packer),3200)});
  if(big){ const gz=zEnd+1.0,gx=r.x0+(r.x1-r.x0)*.5; WRK.paint(c,[[r.x0+.3,gz-.4,r.x1-.3,gz-.34]]); WRK.bulk(c,[r.x0+.5,gz+.2,gx-1.0,r.z1-.5],{max:16});
    const wr=c.tryPut('wrk_wrapper',gx+1.8,gz+1.5,0,{}); if(wr){ c.put('pallet',wr.x,wr.z,0,{y:.12,h:1.25,wrap:true,nocol:true,nocc:true}); VL.lookAt(c,wr,'Watch the pallet wrapper',['The pallet goes round and round, and the film goes on, and on, until it looks like a very large boiled sweet.','The wrapper stops halfway with a sigh. Someone kicks it. It carries on, offended.','Thirty times round a pallet of '+({tins:'tinned mackerel',blocks:'pumice blocks'}[P.k]||P.k)+'. Nothing on this island has ever been so well protected.'],{d:1.2}); }
    WRK.first([[gx+4.2,gz+1.4,0],[gx+1.8,r.z1-1.6,PI/2],[r.x1-1.6,gz+1.6,0]],([x,z,y])=>c.tryPut('wrk_pallettruck',x,z,y));
    WRK.pallets(c,[gx+3.2,r.z1-2.4,r.x1-.4,r.z1-.15],{max:5,p:.7});
    if(T.day&&c.busy>.4){ const p=VL.spot(c,S,[gx-.5,gz+.4,r.x1-.6,r.z1-.6]); if(p) c.npc({role:'Goods-out loader',dress:'wrk_hivis',lines:WRK.T.picker,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.carry}); } }
  else WRK.pallets(c,[r.x0+.4,r.z1-2.3,r.x1-.4,r.z1-.15],{max:6,p:.6});
  WRK.signs(c,S,2,['warn','fire']);
  if(T.day){ let n=max(1,round(tabs.length*.85*c.busy)); for(const t of tabs){ if(n--<=0) break; const [x,z]=VL.front(c,t,.42); if(c.canStand(x,z)) c.npc({role:'Packer',dress:c.chance(.5)?'wrk_overall':'wrk_white',lines:WRK.T.packer,x,z,yaw:PI,pose:'work'}); } }
  else if(T.shut&&(c.seed+c.floor)%2===0) WRK.watchman(c,S); };
VEN.factory={name:'Factory',door:'the factory',ex:.85,hours:VL.open(6,22),busy:h=>h>=6&&h<22?(h>=12.5&&h<13.5?.6:.9):.06,
  floorName:(i,c)=>i===0?'the factory floor':i===c.top&&c.floors>=3?'the offices':'the packing floor',
  build(c){ if(c.floor===0) WRK.facGround(c); else WRK.facUpper(c); }};

// ---------------------------------------------------------------- the workshop: a joiner's or a metalworker's
WRK.SHED.workshop=[['Kettle & Sons Joinery','wood'],['Slag Iron Fabrications','metal'],['Bay Sheet Metal','metal'],['Driftwood Cabinet Makers','wood'],['Hobb Welding & Repair','metal'],['Salt Street Joinery','wood'],['Ashfall Forge','metal'],['Pumice Lane Furniture','wood']];
WRK.WS={wood:{who:'Joiner',lines:WRK.T.joiner,stock:'wrk_timber',dress:'apron',stockLines:['Oak, ash and one plank of something nobody can name, being kept for a special occasion.','Boards stacked to season, each with a pencilled date. Some of the dates are in the last century.','A length of mahogany off a wrecked ship, with a note: “NOBODY TOUCHES THIS. — DAD”.'],board:['The commissions board: “Bookcase (tall, but not too tall)”, “Coffin, no rush”, “Boat seat — URGENT”.','A drawing of a staircase with “why is it spiral??” written across it in a different hand.','Pinned up: a photograph of a chair, and underneath, “LIKE THIS BUT LESS”.'],
    plans:['A setting-out rod for a sash window, drawn full size along a plank. Every line is pencil and every line is final.','A bar front for the Anchor, with a note: “brass rail — Mr Teague will supply (he will not)”.','A child’s bed shaped like a boat, drawn by the child, then drawn again properly with the funnel left off.'],
    work:['A drawer front, half dovetailed, the pencil lines still on it.','A chair with three legs and a lot of clamps, waiting for the fourth.','Shavings curled like ribbons. It smells of pine and of somebody’s whole afternoon.'],
    menu:()=>VL.goods([['A hand-turned bowl',12,'Smells of oak and patience',()=>'Still warm from the lathe, with a curl of shaving left in it for luck.'],['A chopping board',8,'Already has a knife mark. Character',()=>'The joiner oils it while you wait and tells you never to put it in the sink. Never.'],['A carved key fob',3,'A little fish. Or a big tadpole',()=>'The apprentice carved it, and watches you put it in your pocket as if you were taking a baby.']])},
  metal:{who:'Metalworker',lines:WRK.T.smith,stock:'wrk_steel',dress:'wrk_welder',stockLines:['Box section, flat bar, angle iron and one length of brass rod, kept for best.','Steel offcuts sorted by length, then sorted again by somebody else, by colour.','Lengths of rusty bar with a chalked “GATE?” on them. The question mark is doing a lot of work.'],board:['The jobs board: “Railings, 40 m”, “Gate (dragon on it?)”, “Anchor — straighten”.','A sketch of a weathervane shaped like a fish shaped like a weathervane.','Pinned up: an invoice marked “PAID” in a hand that does not sound convinced.'],
    plans:['A balcony for the seafront hotel, drawn three times. The third has a note: “they want it CHEAPER and MORE ORNATE”.','A fire escape on tracing paper, stamped by the council in three places and ringed by coffee in four.','A gate with a sea serpent across it. The serpent has been redrawn smaller after a meeting with the client’s wife.'],
    work:['A gate hinge, still blue at the weld. Don’t touch it. No, really.','Railings laid out in chalk on the bench, a fish on every fourth upright.','A ship’s cleat, ground smooth. You can see your face in it, slightly cross.'],
    menu:()=>VL.goods([['A key cut',3,'It almost fits. You’ll make it fit',()=>'The blank screams on the wheel and comes off hot. “Try it. If it sticks, jiggle it.”'],['A boot scraper shaped like a gull',10,'Rude, heavy, perfect',()=>'Welded from old horseshoes. The gull has the exact look of the ones on the quay.'],['Your knife sharpened',4,'You could shave a peach with it',()=>'Ten seconds on the wheel, a shower of sparks, then a strop on an old belt. It goes through paper like gossip.']])}};
WRK.RADIO=['The radio: the shipping forecast. “Cinder: south-westerly five or six, occasionally ash.”','The radio: somebody phoning in about the gulls. The presenter agrees with them at length.','The radio: a brass band. The whole shed seems to approve.','The radio: the football. Cinder Bay are losing, bravely.'];
WRK.wsGround=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),k=c.core,f=WRK.sp(c,WRK.SHED.workshop,7),K=WRK.WS[f[1]],firm=c.U&&c.U.name?c.name:f[0],metal=f[1]==='metal',W=x1-x0;
  const S=WRK.shed(c,{booth:W>=13,hall:'workshop',lit:T.lit,boothName:'office',bw:3.0,bh:2.8,wall:metal?'brick':'wood'}),M=S.M,r=c.R(M);
  // the stock on its rack first, while the walls are free: on a wall, else up against the glass, else standing free in the shop
  const stock=WRK.first([['back',.3],['back',.7],['left',.75],['right',.25],['left',.25],['right',.75]],([s,t])=>c.fit(K.stock,M,s,t,{keep:false}))
    ||WRK.first(['back','left','right'],s=>WRK.byWall(c,K.stock,M,s,[.3,.7,.5,.15,.85],{},.05))
    ||WRK.first([[.25,.4],[.75,.4],[.5,.3],[.25,.6],[.75,.6]],([fx,fz])=>c.tryPut(K.stock,r.x0+(r.x1-r.x0)*fx,r.z0+(r.z1-r.z0)*fz,fx<.5?PI/2:-PI/2,{}));
  if(stock) VL.lookAt(c,stock,metal?'Look at the steel':'Look at the timber',K.stockLines,{d:.5});
  // benches along the walls with the tools hung above them
  const benches=[]; for(const sd of ['left','right','back']) for(const t of [.5,.2,.8,.35,.65,.1,.9]){ if(benches.filter(b=>b._sd===sd).length>=(sd==='back'?1:2)) break; const it=c.fit('workbench',M,sd,t,{w:2.0,keep:false}); if(it){ it._sd=sd; benches.push(it); VL.above(c,it,'toolwall',1.05,{w:1.8}); } }
  if(S.S!=null) for(const it of c.along('workbench',S.S,S.side==='l'?'left':'right',{gap:.5,max:1,pad:.4},{w:1.8})){ benches.push(it); VL.above(c,it,'toolwall',1.05,{w:1.6}); }
  // the machines down the middle, facing the aisles
  const mid=(r.x0+r.x1)/2,free=(r.x1-r.x0)-2*1.5,machines=[]; const list=metal?[['wrk_lathe',{col:0x4a6a5a}],['machine',{col:0x3f5d7a}],['wrk_compressor',{}],['machine',{col:0x6a4a3a}],['wrk_lathe',{col:0x5a5a6a}],['wrk_toolchest',{}]]:[['wrk_saw',{}],['wrk_lathe',{col:0x7a5a3a}],['machine',{col:0x4a6a4a}],['wrk_saw',{}],['machine',{col:0x7a6a4a}],['wrk_toolchest',{col:0x2f5d8a}]];
  if(free>=2.4){ let z=r.z0+(k&&k.x0<mid+1.2?k.z1-r.z0+1.4:1.8)+.9,i=0; while(z+.9<=z1-2.6&&i<list.length){ const [kind,o]=list[i],yw=i%2?-PI/2:PI/2,it=c.tryPut(kind,mid,z,yw,{...o}); if(it){ machines.push(it); i++; z+=(FURN[kind].w||1.4)+1.3; } else z+=.4; } }
  // a wide shop floor gets benches standing free either side of the machines, with work on them
  const isl=[],cand=[]; if(r.x1-r.x0>=10.5) for(let z=r.z0+2.2;z+1.2<=z1-3.2;z+=3.4) for(let x=r.x0+2.4;x<=r.x1-2.4;x+=4.2) if(!(abs(x-mid)<2.6&&machines.length)) cand.push([x,z]);
  const cap=clamp(round((r.x1-r.x0)*(r.z1-r.z0)/40),6,18),stp=max(1,cand.length/cap);
  for(let j=0;j<cand.length&&isl.length<cap;j+=stp){ const [x,z]=cand[floor(j)]; if(!c.fitsBox(x,z+.25,1.15,1.05,0)) continue;
    const it=c.tryPut(metal&&isl.length%2?'table':'workbench',x,z,0,metal&&isl.length%2?{w:2.2,d:1.1,col:FM.steel,front:.7}:{w:2.0}); if(!it) continue; isl.push(it);
    c.build(m=>{ if(metal) for(let i=0;i<5;i++) m.tube([x-.8+i*.4,.95,z-.3],[x-.8+i*.4,.95,z+.3],.02,4,FM.iron); else { m.box(x-.3,.92,z,.5,.05,.12,fc(0xc9a46a,'PLANK')); m.box(x+.5,.92,z+.1,.12,.18,.12,fc(0xb88a52,'PLANK')); } }); }
  // the tea corner: the kettle and the radio on a table, two stools
  const tea=WRK.first([['bl'],['br'],['fl'],['fr']],([w])=>VL.corner(c,'table',M,w,{w:.9,d:.55,col:FM.pale}));
  if(tea){ c.build(m=>{ const [x,z]=c.at(tea,-.2,0),[a,b]=c.at(tea,.2,0),[p,q]=c.at(tea,0,.12); m.cyl(x,.76,z,.08,.07,.2,10,FM.chrome); m.box(a,.76,b,.15,.14,.07,fc(0x6a2a22),tea.yaw); m.cyl(p,.76,q,.045,.045,.1,8,FM.white); });
    VL.on(c,tea,'Make a brew',{act:WRK.tea('workshop')}); const [sx,sz]=c.at(tea,.62,.35); c.tryPut('stool',sx,sz,0,{}); const rad=c.at(tea,-.62,.4); c.use(rad[0],rad[1],{label:'Turn the radio on',act:(()=>{ let i=-1; return ()=>{ i=(i+1)%WRK.RADIO.length; sfx.click&&sfx.click(); UI.say('',WRK.RADIO[i],3600); }; })()}); }
  WRK.hangUse(c,'board',M,[['back',.5],['front',.3],['front',.7],['left',.5],['right',.5]],1.1,{w:1.3,kind:'cork'},metal?'Read the jobs board':'Read the commissions board',K.board);
  WRK.signs(c,M,2,metal?['ppe','warn']:['ear','warn']); if(metal) for(const s of ['left','right','back']){ if(c.fit('curtain',M,s,.92,{w:1.6,h:1.9,col:0x8a2a22,keep:false})) break; }
  if(benches.length) VL.lookAt(c,benches[0],'Look at the work on the bench',K.work,{d:.5});
  // people: the maker at the bench, the apprentice with the broom, now and then a customer; late at night, sometimes the boss alone
  const menu=VL.menu(`${firm} · small jobs`,'Big jobs go on the board. Little ones, while you wait.',()=>K.menu()),who={role:K.who,dress:K.dress,lines:[...K.lines,`${firm}. Been here since before the ash. The building has, anyway.`],menu};
  const atBench=(b,o)=>{ const [x,z]=VL.front(c,b,.42); return c.canStand(x,z)?c.npc({...o,x,z,yaw:b.yaw+PI,pose:'stand'}):null; };
  if(T.day){ const B=[...benches,...isl],b0=B[0],b1=B[1]; let boss=b0?atBench(b0,{...who,poseFn:metal?WRK.S.weld:WRK.S.bench}):null; if(boss&&metal){ const [x,z]=c.at(b0,0,.1); WRK.sparks(c,x,z,1.0); }
    if(!boss){ const p=VL.spot(c,M); if(p) boss=c.npc({...who,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'work'}); }
    for(const b of B.slice(1,1+max(1,round((B.length-1)*.6*c.busy)))) if(c.busy>.5) atBench(b,{role:metal?'Fabricator':'Cabinet maker',dress:metal?'wrk_overall':'apron',lines:K.lines,poseFn:metal?WRK.S.hammer:WRK.S.saw});
    const p=VL.spot(c,M); if(p) c.npc({role:'Apprentice',dress:metal?'wrk_overall':'apron',lines:WRK.T.appr,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.mop});
    if(c.chance(.4*c.busy)){ const q=VL.spot(c,M); if(q) c.npc({role:'Customer',dress:'old',lines:WRK.T.client,x:q[0],z:q[1],yaw:c.rr(-PI,PI)}); }
    if(!metal&&machines[0]&&machines[0].kind==='wrk_saw'){ const sw=machines[0]; let next=0; c.animate(t=>{ if(t<next) return; next=t+.8+((t*3.7)%1); const [X,Y,Z]=c.wp(sw.x,sw.z,1.0); fx.puff(X,Y,Z,.12,.85,.75,1.2,.4,0,0); }); } }
  else if(T.shut&&c.hour>=17&&c.seed%2===0&&benches[0]){ atBench(benches[0],{role:'The boss, working late',dress:K.dress,lines:WRK.T.late,poseFn:WRK.S.bench}); const [x,z]=c.at(benches[0],0,0); c.lamp(x,z,1.5,{k:.9,col:'warm',r:3}); }
  const bo=WRK.booth(c,S.B,S,{noTea:!!tea}); };
// upstairs in a workshop: the stock and the drawings
WRK.wsUpper=c=>{ const T=WRK.tod(c),f=WRK.sp(c,WRK.SHED.workshop,7),K=WRK.WS[f[1]],U=WRK.upper(c,[['office',3.0,4.4],['wc',1.6,1.9]],'store',T,{extra:[['store',2.4,4.0],['store',2.4,4.0]],cell:{clerk:'Bookkeeper',clerkLines:WRK.T.books,clerks:[['Estimator',WRK.T.quote]],clerkMax:2}}),S=U.S,r=c.R(S);
  // the plan chest first, while there is wall for it (else in the office), then the stock along the walls and racks down the middle
  const off=U.cells.find(q=>q.k==='office'&&q.id!=null),pc=WRK.first([['back',.5],['left',.5],['right',.5],['back',.25],['back',.75],['left',.25],['right',.75],['front',.3],['front',.7]],([s,t])=>c.fit('wrk_planchest',S,s,t,{keep:false}))||(off?VL.wall(c,'wrk_planchest',off.id,['left','right','front','back'],{},[.5,.3,.7,.15,.85]):null);
  if(pc) VL.lookAt(c,pc,'Look through the drawings',WRK.rot(K.plans,c.seed),{d:.5});
  for(const s of ['left','right','front']) c.along(K.stock,S,s,{gap:.3,max:2,pad:.3},{keep:false});
  // a wide floor: racks down the left, and on the right the finished work waiting to go out, with the finishing bench
  const RW=r.x1-r.x0,wide=RW>=12,metal=f[1]==='metal',xs=wide?r.x0+RW*.55:r.x1-1.4;
  const racks=WRK.racks(c,[r.x0+1.4,r.z0+1.2,xs,r.z1-1.4],{h:min(2.4,c.H-.6),max:wide?clamp(round(RW*.6),12,18):8});
  if(racks.length) VL.lookAt(c,racks[0],'Look at the stock',['Offcuts, odds and ends, a box marked “USEFUL” and another marked “ALSO USEFUL”.','Spare parts for machines nobody has owned since the war.','Things that might come in handy, kept for thirty years in case they do.'],{d:.5});
  let fb=null; if(wide){ const A=[xs+.9,r.z0+1.4,r.x1-1.5,r.z1-1.6],done=[];
    fb=WRK.first([[.5,.3],[.3,.3],[.7,.3],[.5,.55]],([fx,fz])=>c.tryPut('workbench',A[0]+(A[2]-A[0])*fx,A[1]+(A[3]-A[1])*fz,0,{w:2.0}));
    if(fb) c.build(m=>{ const [x,z]=c.at(fb,0,0); if(metal) m.box(x,.92,z,.9,.05,.3,FM.iron); else { m.box(x-.2,.92,z,.7,.06,.35,fc(0xa0703a,'PLANK')); m.box(x+.6,.92,z+.1,.1,.2,.1,fc(0x6a4a2a)); } });
    const kinds=metal?[['pallet',{h:1.1,wrap:true}],['pallet',{h:.8,wrap:true}],['crate',{}],['pallet',{h:1.3,wrap:true}],['crate',{}]]:[['dresser',{}],['wardrobe',{}],['table',{w:1.6,d:.9,col:0x8a5a32}],['dresser',{col:0xc9a46a}],['chair',{col:0x8a5a32}]];
    let x=A[0]+.6,z=A[3]-.8; for(const [kd,o] of kinds){ const w=(o.w||FURN[kd].w||1)+.4; if(x+w>A[2]){ x=A[0]+.6; z-=1.8; if(z<A[1]+2.6) break; } const it=c.tryPut(kd,x+w/2,z,0,{...o}); if(it) done.push(it); x+=w; }
    if(done.length) VL.lookAt(c,done[0],'Look at the finished work',metal?['A pair of gates wrapped in sacking, labelled “HARBOUR MASTER — DO NOT SCRATCH”. Somebody has scratched it.','Railings in bundles of ten, a fish welded to every one. Somebody counted the fish twice.','A spiral staircase in kit form, numbered in chalk. Step fourteen is missing. Step fourteen is always missing.']:['A dresser with a ticket tied to the knob: “PAID. MRS ORR. AT LAST.”','A wardrobe waiting for its doors, and a pair of doors waiting for a different wardrobe.','A dining table under a dust sheet, four legs sticking out like a ghost that has given up.'],{d:.6}); }
  if(T.day&&(fb||c.chance(.5))){ const [bx,bz]=fb?VL.front(c,fb,.42):[0,0],at=fb&&c.canStand(bx,bz),p=at?[bx,bz]:VL.spot(c,S); if(p) c.npc({role:'Apprentice',dress:metal?'wrk_overall':'apron',lines:WRK.T.appr,x:p[0],z:p[1],yaw:at?fb.yaw+PI:c.rr(-PI,PI),pose:'stand',poseFn:at?(metal?WRK.S.hammer:WRK.S.bench):WRK.S.carry}); } };
VEN.workshop={name:'Workshop',door:'the workshop',ex:.85,hours:VL.open(7.5,18),busy:h=>h>=8&&h<17?.85:h>=7.5&&h<18?.4:.05,
  floorName:(i,c)=>i===0?'the workshop':'the store and office',
  build(c){ if(c.floor===0) WRK.wsGround(c); else WRK.wsUpper(c); }};

// ================================================================ Spanner & Co. (the garage), Suds (the car wash), Bait & Tackle (the gun shop)
Object.assign(WRK.T,{
  gboss:['Bring it round to the roller door and drive in. I can’t fix a car you’ve left in your pocket.','Spanner & Co. Spanner was my grandfather. “Co.” is everyone who’s quit since.','It’s the alternator. It’s always the alternator. Unless it’s the clutch.',
    'Repairs, resprays, no questions. Well, a few questions. Mostly about payment.','Wait in here, have a coffee, read a magazine from before you were born.','We don’t do boats. We did a boat once. Never again.'],
  mech:['Who put this bolt in with a hammer? Never mind. I know who.','Pass me the ten. No, the other ten.','Your car’s fine. Your driving isn’t, but that’s not my department.',
    'Oil change, brake pads, and a sandwich in the glovebox from the spring.','If you hear a knocking it’s either the big end or the ghost of the last owner.','Under the lift is the only quiet place on the island.'],
  waiting:['They said an hour. That was a magazine and a half ago.','I came in for a tyre. Apparently I need a new car to go round it.','There’s a Gazette here from 1994. Nothing’s changed.','The coffee’s from a machine. The machine’s from a skip.'],
  parts:['Every part for every car on the island. Finding it is extra.','That’s a gasket. Or a sandwich wrapper. I’ll check the catalogue.','Tyres on the left, exhausts on the right, mystery boxes in the middle.','If it rattles, it’s ours. If it doesn’t, it’s probably still ours.'],
  attend:['Wash is twenty-five. Drive in off the street, stay in the car, windows up. Especially the windows.','We do cars. We don’t do people. A man asked. Once.','Soap, rinse, wax, dry. Like a spa, if the spa were louder and full of brushes.',
    'If your aerial comes off, that’s the brushes being friendly.','Air fresheners on the counter: pine, ocean or “new car”, which smells of nothing like a new car.','Rain tomorrow. Busiest day of the week. Nobody can explain it.'],
  washer:['I hose things down. Mostly cars. Occasionally Kev.','Every car on this island is grey underneath. Ash. You can’t win.','Mind your feet, it’s wet. It’s always wet. That’s the job.','The brushes needed changing in spring. They’re very experienced brushes now.'],
  cwstaff:['Fifteen minutes off. My hands have been wet since nine.','The foam machine sneezed on me this morning. I’ve been pink ever since.','Somebody came through with the sunroof open. We don’t talk about it.','Kettle’s the only dry thing in the building.'],
  tackle:['Maggots in the fridge, worms in the other fridge. Don’t open the wrong one.','Mackerel are running off the breakwater. So are the anglers, when it rains.','That rod’s carbon. That one’s cane. That one’s a stick somebody left.',
    'Licence? On this island? You need a rod and a good excuse.','Best bait’s patience. We don’t stock it.','Hooks, weights, line, flask. That’s fishing. The fish are optional.'],
  gunsmith:['Guns at the back, bait at the front. It’s the natural order.','Everything in the cabinets is locked. So am I, mostly.','Clean it after every use. You wouldn’t believe what salt air does to a barrel.','I sell for sport. What you do with it is between you and the tide.','Ear defenders upstairs. Use them. I’ve got a cousin who says “what?” for a living.','Don’t point it at the shop. The shop’s been through enough.'],
  angler:['Caught a conger this long. Well, this long. It was getting away.','I’m here for one float. I’ve been here an hour.','Best fishing’s at dawn. I come here at dawn to talk about it.','My wife thinks I’m at work. Work thinks I’m at the dentist.'],
  club:['Ten rounds every Thursday. My wife thinks it’s bridge.','I aim for the middle. The middle moves.','My father shot here. He was terrible too. It runs in the family.','The paper never fights back. That’s what I like about it.'],
  gappr:['I’ve been sent for a tin of tartan paint. Twice.','I’m allowed to do tyres now. Not the important tyres.','Boss says one day I’ll strip an engine. Today I’m stripping the floor.','There’s a bolt in my pocket I can’t account for. I’m keeping quiet about it.'],
  sappr:['I clean the barrels. That’s the whole job. They are very clean barrels.','I’m not allowed to touch the cabinets. I’m allowed to look at them, respectfully.','Third year. I can strip a shotgun blindfold. Nobody has ever asked me to.','Oil, rag, rod, repeat. He says it builds character. Mine’s mostly oil.'],
  valet:['I hoover out the insides. You would not believe what lives under a car seat.','Found a set of false teeth in a glovebox once. Still unclaimed.','Leather, vinyl and dog hair. Mostly dog hair.'],
  cwwait:['They said ten minutes. The brushes are doing my car very slowly, like they mean it.','I only washed it because it’s going to rain. That’s how you make it rain.','You can watch it through the window. I am watching it. It is oddly calming.'],
  range:['Ears on, eyes on, muzzle down the range. Then we can be friends.','Nobody has shot the ceiling this week. I’m very proud of everyone.','Take your time. The paper isn’t going anywhere. That’s the point of paper.','Eight out of ten’s good. Ten out of ten and I’ll want to know where you learned.'],
});
WRK.CWMAGS=['A car magazine with a twelve-page feature on wax. Somebody has underlined the good bits.','A loyalty card: “TEN WASHES, ONE FREE”. Nobody on the island has ever got to ten.','A puzzle book with every word search done and every crossword given up at seven across.'];
WRK.MAGS=['A motoring magazine from 1994: “The Corvo: The Car Of The Future?” It was not.','A caravan magazine with the crossword done in three different hands.','A tyre catalogue, much thumbed at the calendar page, where the calendar girl is a tyre.','The Cinder Bay Gazette: “ASH CLOUD: FERRIES DELAYED”. It could be any year.'];
WRK.CARS=['A Corvo up on the lift with its exhaust hanging off like a loose tooth.','The underneath of a car is mostly rust held together by optimism.','A note on the windscreen: “BRAKES — DO NOT TEST ON THE HILL”.','An estate car up on the lift, wheels off, its boot still full of somebody’s shopping.'];
WRK.TOOLS=['Spanners in size order, all except the ten, which is never there.','A painted outline for every tool. The big hammer’s outline is empty and somebody has written “WHO” in it.','Sockets, ratchets, a torque wrench and a fork. Nobody asks about the fork.'];
WRK.gmenu=VL.menu('Spanner & Co.','Repairs and resprays happen in the workshop: bring the car round to the roller door. In here, the little things.',()=>[VL.info('Repairs and resprays','Drive the car in off the street. We can’t fix it from in here.'),...VL.goods([['Pine air freshener',2,'Smells of a forest that has never met a forest',()=>'You hang it from your thumb. The office now smells like a lay-by.'],['Can of engine oil',6,'For the car. Not the salad',()=>'Mr Spanner wipes the can before he hands it over. It is the cleanest thing in the building.'],['Wiper blades',8,'Squeak-free, it says on the packet',()=>'In a cardboard sleeve with a picture of a much happier car.'],['Fuzzy dice',5,'Essential safety equipment',()=>'Mr Spanner nods slowly, the way a tailor nods at a good suit. “A man of taste.”']])]);
// a tyre changer (or, with k:'bal', a wheel balancer); an engine out of its car, on a stand over a drip tray
FURN.wrk_tyremc={w:.9,d:.8,h:1.5,front:.6,build(m,o){ const Rd=fc(o.col||0xc2452a,'GLOSS',{a:.4}),G=FM.dgrey,T=fc(0x1a1a1a);
  if(o.k==='bal'){ m.box(0,0,-.08,.32,.82,.26,Rd); m.box(0,.82,-.08,.34,.04,.28,G); m.tube([0,1.2,-.1],[0,1.2,.38],.025,8,FM.chrome); m.tube([0,1.2,.12],[0,1.2,.33],.31,14,T); m.tube([0,1.2,.14],[0,1.2,.31],.2,12,FM.steel); m.box(0,.95,-.35,.2,.22,.02,fc(0x2a2a2a)); return; }
  m.box(0,0,0,.4,.75,.34,Rd); m.cyl(0,.75,.05,.3,.3,.04,16,FM.steel); m.box(0,.75,-.3,.07,.8,.07,Rd); m.box(0,1.5,-.15,.05,.06,.2,Rd); m.box(0,1.12,.03,.025,.38,.025,FM.chrome);
  m.tube([0,.79,.05],[0,.99,.05],.32,16,T); m.tube([.25,.03,.36],[.36,.03,.55],.02,4,G); }};
FURN.wrk_engine={w:.9,d:.7,h:1.0,col:[[0,0,.42,.32,1.0]],build(m){ const S=fc(0x2f5d8a,'GLOSS',{a:.3}),B=fc(0x6a6e70,'GLOSS',{a:.35}),K=fc(0x2a2a2a);
  m.box(0,0,0,.4,.05,.04,S); for(const s of [-1,1]) m.box(-.36,0,s*.26,.05,.05,.05,K); m.box(-.36,0,0,.04,.05,.3,S); m.box(-.36,.05,0,.04,.62,.04,S); m.box(-.31,.58,0,.03,.16,.12,S);
  m.box(.05,.4,0,.24,.34,.2,B); m.box(.05,.74,0,.21,.07,.16,fc(0xa8402c,'GLOSS',{a:.4})); for(let i=0;i<4;i++) m.cyl(-.1+i*.1,.81,.06,.015,.015,.05,6,FM.white);
  m.box(.05,.3,0,.2,.1,.15,K); m.tube([.3,.55,0],[.36,.55,0],.12,12,K); m.box(.05,.002,0,.34,.012,.28,fc(0x141414)); }};
// low things can stand in front of a disused shutter: put a piece by a wall without asking the wall
WRK.byWall=(c,kind,room,side,ts,o={},gap=.1)=>{ if(room==null) return null; for(const t of ts){ const [x,z,y]=c.wallPos(kind,room,side,t,{...o,gap}),it=c.tryPut(kind,x,z,y+(o.turn||0),o); if(it) return it; } return null; };
WRK.KEYS=['Car keys on hooks, each with a brown tag: “BRAKES”, “CLUTCH”, “NOISE”, “NOISE (OTHER)”.','A key on a fob shaped like a fish. The tag says “ASK HIM ABOUT THE BILL FIRST”.','One hook has a whole bunch on it and a tag that just says “NO”.'];
// a car up on a lift (raised) or standing on one; returns {lift, car}
WRK.bay=(c,x,z,up,col)=>{ const lift=c.tryPut('carlift',x,z,0); if(!lift) return null; const car=up?c.put('carbody',x,z,0,{y:1.75,col}):c.tryPut('carbody',x,z,0,{col}); if(up) c.put('hoist',x,z,0,{y:c.H-.05,nocol:true}); return {lift,car,up}; };
WRK.garGround=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),k=c.core,d=c.doors[0],dl=d?d.lx:(x0+x1)/2,W=x1-x0,D=z1-z0,cols=[0x8a3f4a,0x2f6a73,0xd19a2c,0x3f5d7a,0x5d7a4a,0xe8e2d4];
  const P=WRK.shed(c,{booth:true,bw:clamp(W*.3,3.6,5.2),bh:clamp(D*.36,3.4,4.6),hall:'workshop',lit:T.lit,boothName:'reception',boothWall:'butter'}),M=P.M,r=c.R(M),R=P.B;
  // two repair bays in line with the roller door: one car up on its lift, one standing on the other
  const zb=r.z0+2.45,bays=[]; for(const [x,up] of [[dl,true],[dl-4.2,false],[dl+4.2,false],[dl-3.5,false],[dl+3.5,false]]){ if(bays.length>=2) break; if(bays.some(b=>abs(b.lift.x-x)<3.2)) continue; const b=WRK.bay(c,x,zb,up&&!bays.length,c.pick(cols)); if(b) bays.push(b); }
  for(const b of bays) if(b.car) VL.lookAt(c,b.lift,b.up?'Look at the car up on the lift':'Look at the car in the bay',WRK.rot(b.up?WRK.CARS:['A car on the lift waiting its turn to go up, bonnet open, radio still on.','A hatchback with a dent the exact shape of a bollard, and a note: “WAS LIKE THAT”.','Somebody’s pride and joy, with a sticker that says “MY OTHER CAR IS ALSO BROKEN”.'],c.seed+bays.indexOf(b)),{d:2.7});
  const dw=d?d.w:3.4; let wait=null; for(const x of [dl+dw/2+1.45,dl-dw/2-1.45]){ if(x-.95<r.x0+.25||x+.95>r.x1-.25) continue; wait=c.tryPut('carbody',x,z1-2.65,PI,{col:c.pick(cols)}); if(wait) break; }
  if(wait) VL.lookAt(c,wait,'Look at the car waiting for parts',WRK.rot(['A note under the wiper: “WAITING FOR PARTS”. The note has faded. So has the car.','Somebody’s runabout, dusty, its owner on the ferry and its keys on the board in reception.','It has been here so long the mechanics put their tea on the roof.'],c.seed),{d:2.4});
  // benches and tools along the walls, tyres, oil, the compressor
  let tw=null; for(const [id,s,t] of [[P.S??M,P.side==='l'?'left':'right',.5],[M,'back',.25],[M,'back',.6],[M,'left',.4],[M,'right',.55],[P.S??M,'back',.5]]){ if(id==null) continue; const b=c.fit('workbench',id,s,t,{w:2.2,keep:false}); if(!b) continue; const w=VL.above(c,b,'toolwall',1.05,{w:2.0}); if(w&&!tw){ tw=w; VL.lookAt(c,b,'Look at the tools',WRK.rot(WRK.TOOLS,c.seed),{d:.5}); } if(tw) break; }
  for(const [id,s,t,kind,o] of [[M,'right',.45,'wrk_toolchest',{}],[M,'right',.7,'tyres',{n:5}],[M,'right',.82,'tyres',{n:4}],[P.S??M,'back',.2,'tyres',{n:5}],[P.S??M,'back',.8,'shelf',{w:1.4,goods:'tools',h:2.0}],[M,'back',.45,'wrk_compressor',{}],[M,'left',.7,'machine',{col:0x3f5d7a}],[M,'front',.88,'barrel',{col:0x2f5d8a}],[M,'right',.25,'extinguisher',{}]]) if(id!=null) c.fit(kind,id,s,t,{...o,keep:false});
  // the tyre machines, more tyres in front of the old shutters, an engine out on its stand, a car waiting for parts inside the door
  const tm=WRK.first([[M,'right',[.12,.3,.88,.7]],[M,'back',[.1,.92]],[M,'left',[.25,.75]]],([id,s,ts])=>WRK.byWall(c,'wrk_tyremc',id,s,ts,{}));
  if(tm){ VL.lookAt(c,tm,'Look at the tyre machine',WRK.rot(['A tyre changer: you put a wheel on, it takes the tyre off, and somebody swears.','The machine that fits new tyres. Beside it, a heap of old ones waiting to become a swing.','It says “DO NOT STAND ON TURNTABLE”. There is a boot print on the turntable.'],c.seed+1),{d:.6});
    for(const dx of [1.05,-1.05]){ const [x,z]=c.at(tm,dx,0); if(c.tryPut('wrk_tyremc',x,z,tm.yaw,{k:'bal',col:0x2f5d8a})) break; } }
  for(const [id,s,ts] of [[M,'right',[.62,.75,.9]],[M,'front',[.1,.2]],[P.S,P.side==='l'?'left':'right',[.15,.85]]]) WRK.byWall(c,'tyres',id,s,ts,{n:c.ri(4,6)});
  const en=WRK.byWall(c,'wrk_engine',P.S??M,P.side==='l'?'left':'right',[.45,.62,.3],{},.55)||WRK.byWall(c,'wrk_engine',M,'back',[.15,.85],{},.55);
  if(en) VL.lookAt(c,en,'Look at the engine',WRK.rot(['An engine out of its car, on a stand, like a patient sitting up in bed.','Four cylinders, one of them with an opinion.','A label tied on with string: “GASKET — AGAIN”.'],c.seed+2),{d:.55});
  WRK.signs(c,M,2,['warn','ppe']); WRK.paint(c,bays.map(b=>[b.lift.x-1.6,b.lift.z+2.45,b.lift.x+1.6,b.lift.z+2.51]));
  // reception: the counter, the waiting seats and the magazines, the vending machine
  let boss=null; if(R!=null){ const rr=c.R(R),inS=P.side==='l'?'left':'right';
    const ct=WRK.first([['back',.4],['back',.6],[inS,.4]],([s,t])=>c.fit('counter',R,s,t,{w:1.8,till:true,gap:.9,keep:false}));
    if(ct&&T.day){ const [x,z]=c.at(ct,0,-.7); if(c.canStand(x,z)) boss=c.npc({role:'Mr Spanner',dress:'mechanic',menu:WRK.gmenu,x,z,yaw:ct.yaw,pose:'stand',label:'Talk to Mr Spanner'}); }
    if(ct&&!boss) VL.on(c,ct,'Look at the price list',{act:()=>UI.say('','Labour: “depends”. Parts: “also depends”. Resprays: “come and talk to me”. Bring the car round to the roller door.',4200)});
    const ws=WRK.first([['front',.55],[inS,.6],['front',.3],[inS,.35]],([s,t])=>c.fit('waiting',R,s,t,{n:3,col:FM.red,keep:false}))||WRK.byWall(c,'waiting',R,'front',[.5,.38,.62],{n:3,col:FM.red},.12);
    WRK.hangUse(c,'keyrack',R,[['back',.12],['back',.88],[inS,.5]],1.45,{},'Look at the key board',WRK.rot(WRK.KEYS,c.seed));
    if(ws){ const tb=c.tryPut('coffeetable',...c.at(ws,0,.75),ws.yaw,{w:.9,d:.45,mag:true,into:ws}); if(tb) VL.on(c,tb,'Read an old magazine',{act:(()=>{ let i=(c.seed>>>0)%WRK.MAGS.length-1; return ()=>{ i=(i+1)%WRK.MAGS.length; UI.say('',WRK.MAGS[i],4200); }; })()}); VL.seats(c,[ws],1);
      if(T.day&&c.busy>.3) WRK.sitAs(c,ws,0,{role:'Customer',lines:WRK.T.waiting},WRK.P.read); }
    const vm=WRK.first([[inS,.85],['back',.85],['back',.15],[inS,.15]],([s,t])=>c.fit('vending',R,s,t,{col:0xc2452a,keep:false})); if(vm) VL.on(c,vm,'Use the vending machine',{menu:WRK.vendFor(c)});
    WRK.hangUse(c,'wrk_calendar',R,[['back',.85],['back',.15],[inS,.5]],1.35,{},'Look at the calendar',WRK.CAL); }
  // the mechanics: one under the car on the lift, one at the other car or the bench
  if(T.day){ const up=bays.find(b=>b.up); if(up&&c.canStand(up.lift.x+.3,up.lift.z+.3)) c.npc({role:'Mechanic',dress:'mechanic',lines:WRK.T.mech,x:up.lift.x+.3,z:up.lift.z+.3,yaw:PI,pose:'stand',poseFn:WRK.S.up});
    const lo=bays.find(b=>!b.up&&b.car); if(lo){ const [x,z]=c.at(lo.car,0,2.55); if(c.canStand(x,z)) c.npc({role:'Mechanic',dress:'mechanic',lines:WRK.T.mech,x,z,yaw:PI,pose:'stand',poseFn:WRK.S.bench}); }
    if(c.busy>.5){ const p=VL.spot(c,M); if(p) c.npc({role:'Apprentice mechanic',dress:'mechanic',lines:WRK.T.gappr,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.carry}); } }
  else if(T.shut&&c.hour>=17&&c.seed%2===0){ const up=bays.find(b=>b.up); if(up&&c.canStand(up.lift.x-.3,up.lift.z-.3)){ c.npc({role:'Mechanic, working late',dress:'mechanic',lines:WRK.T.late,x:up.lift.x-.3,z:up.lift.z-.3,yaw:0,pose:'stand',poseFn:WRK.S.up}); c.lamp(up.lift.x,up.lift.z,1.2,{k:1,col:'neutral',r:3}); } } };
WRK.garUpper=c=>{ const T=WRK.tod(c),U=WRK.upper(c,[['office',3.2,5.0],['wc',1.6,1.9]],'parts store',T,{extra:[['parts',2.4,4.0],['store',2.4,3.6]],cell:{clerk:'Bookkeeper',clerkLines:WRK.T.books,clerks:[['Service adviser',WRK.T.svc]],clerkMax:2}}),S=U.S,r=c.R(S);
  const racks=WRK.racks(c,[r.x0+1.2,r.z0+(U.cells.length?1.0:.5),r.x1-1.1,r.z1-1.4],{h:min(2.4,c.H-.6),max:10}); if(racks.length) VL.lookAt(c,racks[0],'Look at the parts',['Boxes of filters, gaskets, bulbs and fuses, each labelled in a different hand.','A whole shelf of exhaust pipes, like a church organ for cars.','Brake pads for every car on the island, and one for a car that has never been on the island.'],{d:.5});
  for(const [s,t] of [['front',.2],['front',.8],['left',.85],['right',.2]]) c.fit('tyres',S,s,t,{n:5,keep:false});
  if(T.day){ const p=VL.spot(c,S); if(p) c.npc({role:'Parts man',dress:'mechanic',lines:WRK.T.parts,x:p[0],z:p[1],yaw:c.rr(-PI,PI),pose:'stand',poseFn:WRK.S.clip}); } };
VEN.garage={name:'Spanner & Co.',door:'Spanner & Co.',ex:.85,hours:VL.open(8,18),busy:h=>h>=8.5&&h<17.5?.85:h>=8&&h<18?.45:.05,
  floorName:(i,c)=>i===0?'the workshop':'the office and parts store',
  build(c){ if(c.floor===0) WRK.garGround(c); else WRK.garUpper(c); }};
// ---------------------------------------------------------------- Suds: the car wash
WRK.BRUSH=['Big blue and red brushes, taller than you, smelling of cherry foam and road.','A sign on the brush gantry: “DO NOT ENTER TUNNEL ON FOOT”. You are on foot, in the tunnel.','The brushes are resting. They look like they’re thinking about a car.'];
WRK.CHEM=['Drums of foam, wax and wheel acid. The wheel acid has a skull on it, which is honest of it.','“CHERRY BLAST”, “ULTRA GLOSS”, “HOT WAX (NOT HOT)”.','A barrel labelled “DO NOT MIX WITH THE OTHER BARREL”. Neither barrel says which is the other.'];
WRK.cwmenu=VL.menu('Suds car wash','A wash is $25: drive in through the roller door from the street, stay in the car, windows up. In here, the extras.',()=>[VL.info('Car wash · $25','Drive in off the street. You can’t wash a car you’ve parked outside.'),...VL.goods([['Air freshener (“New Car”)',3,'Smells nothing like a new car. Smells like a new air freshener',()=>'You sniff it. It smells of a showroom on a hot day in some other country.'],['Chamois leather',6,'Soft, yellow, faintly judgemental',()=>'It goes stiff as a biscuit the minute it dries. Wet it and it forgives you.'],['Tyre shine',8,'Your tyres will be the envy of other tyres',()=>'An aerosol of pure vanity. It says “WET LOOK” down the side, in case you forget.'],['Screen wash',4,'Blue. It’s always blue',()=>'Five litres, with a handle that will cut into your fingers all the way home.']]),VL.food('Coffee from the machine',2,5,'Hot, brown and not unlike coffee.')]);
WRK.cwBuild=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),d=c.doors[0],dl=d?d.lx:(x0+x1)/2,dw=d?d.w:3.1,W=x1-x0,D=z1-z0,tw=max(4.6,dw+1.5),ta=clamp(dl-tw/2,x0+2.6,x1-tw-(W>=13?2.4:0)),tb=ta+tw,lit=T.lit,kz=z1-clamp(D*.36,3.4,4.4);
  // the tunnel straight in from the roller door, wet and tiled; the kiosk glazed onto it; the plant and chemical store behind; the staff room across
  const tun=c.room(ta,z0,tb,z1,{name:'wash tunnel',floor:'wet',wall:'white',light:WRK.L(ta,z0,tb,z1,{kind:'tube',col:'cold',k:1.5*lit,sp:3.6,x:{rot:true}})});
  const kio=c.room(x0,kz,ta,z1,{name:'kiosk',floor:'lino',wall:'sky',light:{kind:'panel',col:'neutral',k:1.35*max(lit,.55),n:[2,1]}}),pl=c.room(x0,z0,ta,kz,{name:'chemical store',floor:'concrete',wall:'grey',light:{kind:'tube',col:'cool',k:1.2*max(lit,.55),n:[1,2]}});
  WRK.panes(c,kio,tun,{line:'x',at:ta,side:-1,from:kz,to:z1,door:z1-.75,sill:1.0,frame:0x2f5d8a}); c.link(pl,tun,{door:true,at:(z0+kz)/2,w:.95});
  let st=null,vb=null; if(x1-tb>=2.2){ const sz=x1-tb>=2.2&&D>=9?z0+min(5.0,D*.46):z1; st=c.room(tb,z0,x1,sz,{name:'staff room',floor:'lino',wall:'mint',light:{kind:'panel',col:'neutral',k:1.25*max(lit,.55),n:[1,1]}}); c.link(st,tun,{door:true,at:z0+1.2,w:.9});
    if(sz<z1){ vb=c.room(tb,sz,x1,z1,{name:'valeting store',floor:'concrete',wall:'white',light:{kind:'tube',col:'cool',k:1.2*max(lit,.55),n:[1,1]}}); c.link(vb,tun,{door:true,at:min(z1-1.3,(sz+z1)/2+1.0),w:.95}); } }
  // in the tunnel: a car at the far end being dried, two pairs of brushes on their gantries, puddles
  const mid=(ta+tb)/2,car=c.tryPut('carbody',mid,z0+2.5,PI,{col:c.pick([0x8a3f4a,0x2f6a73,0xd19a2c,0x3f5d7a,0xe8e2d4])}),brushes=[];
  for(const f of [.5,.68]){ const z=z0+D*f; for(const s of [-1,1]){ const b=c.tryPut('washbrush',s<0?ta+.66:tb-.66,z,0,{col:s<0?0x2f5d8a:0xc2452a}); if(b) brushes.push(b); }
    c.build(m=>{ const G=FM.steel; m.box(ta+.1,0,z,.05,c.H-.1,.05,G); m.box(tb-.1,0,z,.05,c.H-.1,.05,G); m.box(mid,c.H-.35,z,tw/2-.1,.12,.08,G,0,63); for(let i=0;i<5;i++) m.cyl(mid-1.2+i*.6,c.H-.42,z,.03,.05,.08,6,FM.dgrey); }); }
  if(car) c.build(m=>{ const G=FM.dgrey; m.box(ta+.1,0,car.z,.06,c.H-.1,.06,G); m.box(tb-.1,0,car.z,.06,c.H-.1,.06,G); m.box(mid,c.H-.5,car.z,tw/2-.1,.2,.25,fc(0xd9a62e),0,63); });
  if(brushes.length) VL.lookAt(c,brushes[0],'Look at the brushes',WRK.BRUSH,{d:.6});
  c.build(m=>{ const Wt=fc(0x8aa4b0,'GLOSS',{a:.9}); for(const [a,b,w,dd] of [[mid-.8,z0+D*.6,.7,.4],[mid+.6,z0+D*.78,.5,.3],[mid,z0+D*.35,.9,.5]]) m.box(a,.004,b,w,.002,dd,Wt,.3,16); });
  if(T.day){ let next=0,i=0; c.animate(t=>{ if(t<next||!brushes.length) return; next=t+.28; const b=brushes[i++%brushes.length],[X,Y,Z]=c.wp(b.x+(b.x<mid?.5:-.5),b.z,1.0+((t*3.3)%1)*1.4); fx.puff(X,Y,Z,.16,.92,.95,1.0,.35,0,0); }); }
  // the kiosk: the counter and the attendant, somewhere to wait, the price board
  const ct=WRK.first([['back',.5],['back',.3],['left',.5],['back',.7]],([s,t])=>c.fit('counter',kio,s,t,{w:1.8,till:true,gap:.9,col:0x2f5d8a,top:FM.white,keep:false}));
  let att=null; if(ct&&T.day){ const [x,z]=c.at(ct,0,-.7); if(c.canStand(x,z)) att=c.npc({role:'Attendant',dress:'wrk_overall',lines:WRK.T.attend,x,z,yaw:ct.yaw,pose:'stand',menu:WRK.cwmenu,label:'Talk to the attendant'}); }
  if(ct) VL.on(c,ct,'Look at the price board',{act:()=>UI.say('','WASH $25 · drive in from the street · stay in your car · windows UP. Underneath, smaller: “we mean it about the windows”.',4400)});
  const vm=WRK.first([['left',.8],['left',.3],['front',.3],['back',.9]],([s,t])=>c.fit('vending',kio,s,t,{col:0x2f6a73,keep:false})); if(vm) VL.on(c,vm,'Use the vending machine',{menu:WRK.vendFor(c)});
  const ws=WRK.first([['front',.45],['left',.55],['front',.7]],([s,t])=>c.fit('waiting',kio,s,t,{n:3,col:FM.teal,keep:false}))||WRK.byWall(c,'waiting',kio,'front',[.55,.4,.7],{n:3,col:FM.teal},.12)||WRK.byWall(c,'waiting',kio,'left',[.5,.3],{n:3,col:FM.teal},.12);
  if(ws){ VL.seats(c,[ws],1); if(T.day&&c.busy>.4) WRK.sitAs(c,ws,1,{role:'Customer',lines:WRK.T.cwwait},WRK.P.read);
    const tb=c.tryPut('coffeetable',...c.at(ws,0,.75),ws.yaw,{w:.9,d:.45,mag:true,into:ws}); if(tb) VL.on(c,tb,'Read an old magazine',{act:(()=>{ let i=(c.seed>>>0)%WRK.CWMAGS.length-1; return ()=>{ i=(i+1)%WRK.CWMAGS.length; UI.say('',WRK.CWMAGS[i],4200); }; })()}); }
  const dp=WRK.first([['left',.3],['left',.7],['back',.15],['back',.85]],([s,t])=>c.fit('display',kio,s,t,{w:1.2,goods:'jars',keep:false}))||WRK.byWall(c,'display',kio,'left',[.35,.65],{w:1.2,goods:'jars'},.1);
  if(dp) VL.lookAt(c,dp,'Look at the car care shelf',['Air fresheners shaped like pine trees, strawberries and, for some reason, a lighthouse.','Tyre shine, dash polish, a sponge the size of a loaf.','“NEW CAR SMELL”: smells of a car that has never been near the sea. Nobody on this island has smelt one.'],{d:.5});
  const cm=WRK.first([['back',.88],['back',.12],['left',.15],['left',.85]],([s,t])=>c.fit('table',kio,s,t,{w:.7,d:.5,col:FM.pale,keep:false})); if(cm){ c.put('coffee',...c.at(cm,0,0),cm.yaw,{y:.76}); VL.on(c,cm,'Get a coffee from the machine',{menu:VL.menu('Coffee machine','It hums. It has views about the coffee.',()=>[VL.food('Coffee',2,5,'Hot, brown and not unlike coffee.'),VL.food('Hot chocolate',2,6,'Mostly hot. A little chocolate.')])}); }
  WRK.hangUse(c,'sign',kio,[['back',.5],['back',.3]],c.H-.55,{w:1.6,h:.4,col:0x2f5d8a,ink:0xf2efe6},''); WRK.hangUse(c,'clock',kio,[['back',.75],['left',.5],['back',.2]],2.1,{},'');
  // the chemical store: tanks, drums, shelves of bottles
  WRK.first([['back',.3],['back',.7],['left',.5]],([s,t])=>c.fit('tankdrum',pl,s,t,{col:0xd86a9a,keep:false})); for(const [s,t] of [['back',.8],['left',.2],['left',.8]]) c.fit('barrel',pl,s,t,{col:c.pick([0x2f5d8a,0xd9a62e,0x3a6a4a]),keep:false});
  const sh=WRK.first([['right',.25],['left',.45],['front',.3]],([s,t])=>c.fit('shelf',pl,s,t,{w:1.4,goods:'jars',col:FM.steel,keep:false})); if(sh) VL.lookAt(c,sh,'Read the labels',WRK.CHEM,{d:.5}); WRK.signs(c,pl,1,['warn'],WRK.SAFETY_K.chem);
  // the staff room and the valeting store
  if(st!=null){ const sq={id:st,k:'staff'}; WRK.shedCell(c,sq,T,{worker:'Car washer on a break',dress:'wrk_overall'}); c.fit('lockers',st,'right',.7,{n:2,keep:false})||WRK.scan(c,'lockers',st,'back',{n:2},1); }
  if(vb!=null){ const sh=WRK.scan(c,'shelf',vb,'left',{w:1.0,goods:'folded',h:1.8},1)[0]||WRK.byWall(c,'shelf',vb,'right',[.2,.8],{w:1.0,goods:'folded',h:1.8},.08);
    if(sh) VL.lookAt(c,sh,'Look at the valeting kit',['Stacks of yellow cloths, folded with more care than anything else in the building.','Hoover bags, wax, and a box marked “THINGS FOUND IN CARS”: a sock, a ferry ticket, a single false tooth.','A bucket of sponges and a sign: “THE GOOD SPONGE IS MINE — MO”.'],{d:.5});
    const tr=WRK.byWall(c,'trolley',vb,'right',[.55,.75,.35],{kind:'clean'},.15); WRK.byWall(c,'barrel',vb,'back',[.2,.8],{col:0xd9a62e},.08);
    if(T.day&&tr&&c.chance(.5)){ const [x,z]=VL.front(c,tr,.5); if(c.canStand(x,z)) c.npc({role:'Valeter',dress:'wrk_overall',lines:WRK.T.valet,x,z,yaw:tr.yaw+PI,pose:'work'}); } }
  // the washer with the jet hose by the car; at night the owner counting the takings, some nights
  if(T.day&&car){ const [x,z]=c.at(car,1.45,.4); if(c.canStand(x,z)) c.npc({role:'Car washer',dress:'wrk_overall',lines:WRK.T.washer,x,z,yaw:car.yaw-PI/2,pose:'stand',poseFn:WRK.S.mop}); }
  else if(T.shut&&ct&&c.seed%2===0){ const [x,z]=c.at(ct,0,-.7); if(c.canStand(x,z)){ c.npc({role:'The owner, counting the takings',dress:'clerk',lines:['Twenty-five, fifty… and a button. Who pays for a car wash with a button?','Shut. Unless it’s an emergency. No car wash is an emergency.','I count it twice. It comes out different twice.','The brushes cost more than the building. Don’t tell the brushes.'],x,z,yaw:ct.yaw,pose:'work'}); const [a,b]=c.at(ct,0,0); c.lamp(a,b,1.2,{k:.8,col:'warm',r:2.6}); } }
};
VEN.carwash={name:'Suds',door:'Suds car wash',ex:.85,hours:VL.open(8,20),busy:h=>h>=10&&h<18?.8:h>=8&&h<20?.45:.05,floorName:()=>'',build(c){ WRK.cwBuild(c); }};
// ---------------------------------------------------------------- Bait & Tackle: rods at the front, the gun counter at the back, the range upstairs
// a rack of fishing rods standing upright: butts in a rail at the bottom, tips held under a bar at the top
FURN.wrk_rodrack={w:1.2,d:.35,h:2.1,front:.5,build(m,o,it,c){ const r=rg(c),w=o.w||1.2,Wd=fc(o.col||0x6b4a2e); m.box(0,0,-.05,w/2,.12,.12,Wd); m.box(0,1.62,-.13,w/2,.06,.04,Wd,0,63); m.box(0,.12,-.165,w/2,1.56,.012,fc(0x8a6a4a),0,1|16);
  const n=max(3,round(w/.11)); for(let i=0;i<n;i++){ const x=-w/2+.06+i*(w-.12)/(n-1); if(r()<.12) continue; const top=1.9+r()*.2,col=pick([0x2a2a2e,0x3a5a3a,0x6a3a2a,0x8a8a8a,0x2a3f6a],r);
    m.tube([x,.12,-.02],[x+(r()-.5)*.04,top,-.1],.008,4,fc(col)); m.tube([x,.12,-.02],[x,.48,-.04],.016,5,fc(0x3a2a1e)); if(r()<.6) m.cyl(x,.52,.01,.035,.035,.06,8,FM.chrome); } }};
// a steel gun cabinet with a glass door, long guns standing in a row
FURN.wrk_guncab={w:1.2,d:.45,h:2.0,front:.6,build(m,o,it,c){ const r=rg(c),w=o.w||1.2,S=fc(0x3a3f3a,'GLOSS',{a:.3}),hw=w/2;
  // a steel carcass open at the front behind a barred glass door: back panel, sides, top and plinth, then the frame of the door
  m.box(0,0,-.2,hw,2.0,.02,S); for(const s of [-1,1]) m.box(s*(hw-.02),0,0,.02,2.0,.22,S); m.box(0,1.92,0,hw,.08,.22,S); m.box(0,0,0,hw,.12,.22,S); m.box(0,.12,-.17,hw-.04,1.8,.004,fc(0x6a1f1f),0,1);
  const n=max(3,round(w/.17)); for(let i=0;i<n;i++){ const x=-hw+.14+i*(w-.28)/(n-1),L=1.1+r()*.3; m.box(x,.42,-.06,.016,L,.02,fc(pick([0x2a2a2a,0x3a3a3c,0x26282a],r))); m.box(x,.12,-.06,.03,.36,.045,fc(pick([0x5a3a22,0x6b4a2e,0x7a5030,0x2a2a2a],r))); m.box(x,.85,-.06,.035,.05,.05,fc(0x7a6a3a)); }
  m.box(0,.9,-.02,hw-.04,.012,.012,FM.chrome); for(const s of [-1,1]) m.box(s*(hw-.03),.12,.215,.03,1.8,.012,FM.dgrey,0,63); m.box(0,1.89,.215,hw,.03,.012,FM.dgrey,0,63); m.box(0,.12,.215,hw,.03,.012,FM.dgrey,0,63);
  for(let k=1;k<4;k++) m.box(-hw+k*w/4,.12,.217,.006,1.8,.006,FM.dgrey,0,63); m.box(0,.15,.209,hw-.05,1.74,.002,FM.clear,0,1); m.box(hw-.1,.9,.232,.02,.14,.012,FM.chrome,0,63); m.box(hw-.1,.82,.232,.035,.035,.015,FM.brass,0,63); }};
// a fishing net with floats, hung on a wall; a paper target on a stand
FURN.wrk_net={w:1.4,d:.06,h:1.0,col:false,build(m,o,it,c){ const r=rg(c),N=fc(0x6a7a5a); for(let i=0;i<=7;i++){ const x=-.7+i*.2; m.tube([x,.02,.02],[x+(r()-.5)*.08,.98,.02],.006,3,N); } for(let j=0;j<=5;j++){ const y=.02+j*.19; m.tube([-.7,y,.02],[.7,y+(r()-.5)*.05,.02],.006,3,N); }
  for(let k=0;k<4;k++) m.blob(-.55+k*.37,.95,.045,.06,.05,.05,fc(pick([0xe8a02a,0xc2452a,0xf2efe6],r)),k,.1); }};
FURN.wrk_target={w:.7,d:.3,h:1.8,col:[[0,0,.35,.12,1.8]],build(m){ for(const s of [-1,1]){ m.box(s*.32,0,0,.025,1.8,.025,FM.pine); m.box(s*.32,0,0,.04,.03,.14,FM.pine,0,63); } m.box(0,.9,0,.3,.82,.004,FM.card,0,3);
  [[.25,0x2a2a2a],[.19,0xf2efe6],[.13,0x2a2a2a],[.07,0xf2efe6],[.03,0xc2452a]].forEach(([rad,col],i)=>m.box(0,1.31-rad,.005+i*.0015,rad,rad*2,.0007,fc(col),0,1)); }};
WRK.BAIT=['The bait fridge: maggots in tubs, lugworm in newspaper, frozen squid in a bag marked “NOT FOR SUSHI”.','A tub of maggots is making a slow, determined escape. You put the lid back on.','Mackerel strips, sandeels and a sandwich someone will be looking for.'];
WRK.TIDE=['The tide table: high water 06:12 and 18:40. Somebody has written “BEST FOR BASS” and somebody else “LIAR”.','A chart of the bay with the good marks circled. Half of the circles have been rubbed out and redrawn somewhere else.','The noticeboard: “BOAT FOR SALE (NEEDS WORK)”, “BOAT FOR SALE (NEEDS BOAT)”.'];
WRK.FISH=['A conger eel, stuffed, in a glass case, with an expression of lasting offence.','A bass, “caught off the breakwater 1971”. The brass plate has been polished more than the bass.','A mackerel, stuffed. Nobody stuffs a mackerel. Somebody did.'];
WRK.tmenu=VL.menu('Bait & Tackle','Everything for the breakwater, the boat and the long wait in between.',()=>[...VL.goods([['A tub of maggots',3,'They wriggle. That’s how you know they’re good',()=>'The lid has holes in it, for the maggots’ comfort. Keep them out of the fridge at home. Ask anyone why.'],['Mackerel feathers',4,'Six hooks and some shiny bits. The mackerel are very stupid',()=>'Bright as a fairground on their card. They will be snagged on the breakwater by teatime.'],['A spool of line',5,'Twelve-pound breaking strain. Your patience, rather less',()=>'It comes with a free tangle, already started for you.'],['Lead weights',2,'Heavy, grey, sold by the handful',()=>'A paper bag of weights, heavier than the bag was expecting.']]),VL.food('Flask of tea',2,10,'Stewed, sweet and still hot. Proper fishing tea.')]);
// pieces against a wall wherever there is a pier of bare wall for them (between windows, round doors): scans along the wall
WRK.scan=(c,kind,room,side,o={},max=3,step=.04)=>{ const out=[]; if(room==null) return out; for(let t=.04;t<=.96&&out.length<max;t+=step){ const it=c.fit(kind,room,side,t,{keep:false,...o}); if(it) out.push(it); } return out; };
WRK.RODS=['Beach casters, spinning rods, a fly rod nobody on the island knows how to use.','A cane rod with a price tag that says “ASK”. You don’t ask.','Rods in every length, the tips trembling whenever the door opens.'];
WRK.GUNS=['Rifles and shotguns standing in a row behind glass, chained through the trigger guards, each with a price tag on a string.','A cabinet of air rifles for “pest control”. The pests on this island are mostly people.','Everything locked twice. The keys are on the gunsmith, and the gunsmith is not going anywhere.'];
WRK.gsGround=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),k=c.core,lit=T.lit,bd=max(k?k.z1-z0+.6:0,4.3),bx1=k?k.x0:x1;
  const shop=c.room(x0,z0+bd,x1,z1,{name:'tackle shop',floor:'plank',wall:'sage',light:WRK.L(x0,z0+bd,x1,z1,{kind:'pendant',col:'warm',k:1.35*lit,sp:3.0,x:{shade:0x2f4a3a}})});
  const gr=c.room(x0,z0,bx1,z0+bd,{name:'gun counter',floor:'oak',wall:'oxblood',light:{kind:'spot',col:'warm',k:1.35*lit,n:[2,1]}});
  const land=k?c.room(k.x0,z0,x1,z0+bd,{name:'stairs',floor:'plank',wall:'sage',light:{kind:'bulb',col:'warm',k:1.1*max(lit,.6),n:[1,1]}}):null;
  const gx=(x0+bx1)/2-.4; c.link(gr,shop,{at:gx,w:1.3}); if(land!=null) c.open(land,shop,{pass:1.1,at:(k.x0+x1)/2}); if(k) c.way();
  // the gun counter: glass counters across the room with a flap at the end, the locked cabinets behind, the gunsmith between them
  const cabs=[...(k?c.along('wrk_guncab',gr,'right',{gap:.1,max:3,pad:.2},{w:1.0}):[]),...WRK.scan(c,'wrk_guncab',gr,'back',{w:1.0},4)];
  if(cabs.length<2) VL.store(c,gr,{max:2,goods:'boxes',crates:0});
  const cz=z0+1.95+.3,cts=[]; for(let x=x0+.45+.8;x+.8<=bx1-1.35;x+=1.62){ const it=c.tryPut('glasscounter',x,cz,0,{w:1.6,goods:'tools'}); if(it) cts.push(it); }
  if(cabs.length) VL.lookAt(c,cabs[0],'Look at the gun cabinets',WRK.rot(WRK.GUNS,c.seed),{d:.55});
  const smithMenu=()=>{ const m=shopMenu('tackle')(); m.sub=(pick(WRK.T.gunsmith,R)+' '+(m.sub||'')).trim(); return m; };
  let smith=null; if(T.day&&cts.length){ const it=cts[floor(cts.length/2)],[x,z]=c.at(it,0,-.75); if(c.canStand(x,z)) smith=c.npc({role:'Gunsmith',dress:'wrk_tackle',menu:smithMenu,label:'Talk to the gunsmith',x,z,yaw:0,pose:'stand',poseFn:WRK.S.arms}); }
  if(cts.length) VL.lookAt(c,cts[0],'Look in the glass counter',WRK.rot(['Cartridges in boxes, cleaning kits, a telescopic sight laid on velvet like a wedding ring.','Knives, a compass, and a hip flask engraved “FOR EMERGENCIES”, which on this island is Tuesdays.','A tray of brass casings sold as “keepsakes”. Nobody asks for what.'],c.seed+1),{d:.5});
  if(!smith&&cts.length>1) VL.on(c,cts[cts.length-1],'Ring the bell on the counter',{act:()=>UI.say('',T.shut?'Nobody comes. The cabinets look back at you, locked.':'A voice from upstairs: “Two minutes!” It is never two minutes.',3400)});
  WRK.hangUse(c,'sign',gr,[['back',.5],['left',.5]],c.H-.45,{w:1.4,h:.3,col:0x2a3a2a,ink:0xe8d9a8},'');
  WRK.hangUse(c,'noticeboard',gr,[['left',.3],['left',.6],['front',.2],['front',.8]],1.2,{w:.8},'Read the licence notice',WRK.rot(['“All firearms sales subject to the gunsmith’s opinion of you.”','“No loaded weapons in the shop. Or unloaded ones pointed at people. Or at the fish.”','A photocopied certificate, very official, with a coffee ring through the seal.'],c.seed));
  // the tackle shop: the bait fridge, rods along the inside wall and in a stand in the middle, nets and a stuffed fish on the walls, the counter by the window
  const fr=WRK.first([['back',.06],['back',.94],['back',.2],['left',.85],['right',.85]],([s,t])=>c.fit('drinksfridge',shop,s,t,{w:.8,keep:false})); if(fr) VL.lookAt(c,fr,'Look in the bait fridge',WRK.rot(WRK.BAIT,c.seed),{d:.5});
  const ct=WRK.first([['right',.75],['left',.75],['right',.6],['left',.6],['front',.15],['front',.85]],([s,t])=>c.fit('counter',shop,s,t,{w:1.5,till:true,gap:.85,col:0x5a4a32,top:FM.oak,keep:false}))||WRK.byWall(c,'counter',shop,'right',[.75,.6,.88],{w:1.5,till:true,col:0x5a4a32,top:FM.oak},.85)||WRK.byWall(c,'counter',shop,'left',[.75,.6],{w:1.5,till:true,col:0x5a4a32,top:FM.oak},.85);
  let asst=null; if(ct&&T.day){ const [x,z]=c.at(ct,0,-.7); if(c.canStand(x,z)) asst=c.npc({role:'Shop assistant',dress:'wrk_tackle',lines:WRK.T.tackle,x,z,yaw:ct.yaw,pose:'stand'}); }
  if(ct) VL.on(c,ct,T.shut?'Look at the till':'Buy bait and tackle',T.shut?{act:()=>UI.say('','A card propped on the till: “GONE FISHING. BACK AT SEVEN.” It is in the same handwriting as everything else.',3800)}:{menu:WRK.tmenu});
  const rods=[...c.along('wrk_rodrack',shop,'back',{gap:.06,max:4,pad:.2},{w:1.2}),...WRK.scan(c,'wrk_rodrack',shop,'left',{w:1.2},2),...WRK.scan(c,'wrk_rodrack',shop,'right',{w:1.2},1)];
  const r=c.R(shop),W=r.x1-r.x0,mz=(r.z0+r.z1)/2; for(const x of [r.x0+W*.3,r.x0+W*.7]){ const a=c.tryPut('wrk_rodrack',x,mz-.19,PI,{w:1.2}); if(!a) continue; rods.push(a); const b=c.tryPut('wrk_rodrack',x,mz+.19,0,{w:1.2}); if(b) rods.push(b); break; }
  if(rods.length) VL.lookAt(c,rods[0],'Look at the rods',WRK.rot(WRK.RODS,c.seed),{d:.55});
  if(W>=6.5){ const g=WRK.first([[r.x0+W*.62,mz,PI/2],[r.x0+W*.4,mz,PI/2],[r.x0+W*.5,mz+.8,0]],([x,z,y])=>c.tryPut('shelf',x,z,y,{w:1.6,d:.8,h:1.45,double:true,goods:'tools',col:0x3a4a3e}));
    if(g) VL.lookAt(c,g,'Look at the tackle',WRK.rot(['Hooks, swivels, spinners and a lure shaped like a very surprised fish.','Floats in every colour a fish cannot see.','Boxes of weights labelled by somebody who did not believe in labels.'],c.seed+2),{d:.55}); }
  for(const [s,t] of [['left',.12],['right',.15],['back',.5],['front',.5]]) c.hang('wrk_net',shop,s,t,1.6,{});
  WRK.hangUse(c,'noticeboard',shop,[['back',.4],['back',.6],['left',.88],['right',.9]],1.25,{w:.9},'Read the tide table',WRK.TIDE);
  WRK.hangUse(c,'picture',shop,[['back',.3],['back',.7],['left',.5],['right',.5],['back',.85],['back',.15]],1.75,{w:.9,h:.4},'Look at the stuffed fish',WRK.rot(WRK.FISH,c.seed));
  if(T.day) for(let i=VL.count(c,2);i>0;i--){ const p=VL.spot(c,shop); if(!p) break; c.npc({role:'Angler',dress:c.chance(.5)?'oilskin':'old',lines:WRK.T.angler,x:p[0],z:p[1],yaw:c.rr(-PI,PI)}); }
};
WRK.gsUpper=c=>{ const {x0,x1,z0,z1}=c,T=WRK.tod(c),k=c.core,lit=T.lit,sw=k?x1-k.x0+1.0:3.2,rx=x1-sw,lz=k?k.z1+1.0:z0+4.6;
  // the range down the left, the landing and the cleaning workshop on the right
  const rg_=c.room(x0,z0,rx,z1,{name:'range',floor:'rubber',wall:'grey',light:{kind:'tube',col:'cool',k:1.3*max(lit,.5),n:[1,3]}});
  const land=c.room(rx,z0,x1,lz,{name:'landing',floor:'plank',wall:'sage',light:{kind:'bulb',col:'warm',k:1.1*max(lit,.6),n:[1,1]}});
  const ws=c.room(rx,lz,x1,z1,{name:'cleaning workshop',floor:'lino',wall:'cream',light:{kind:'tube',col:'neutral',k:1.3*max(lit,.55),n:[1,1]}});
  c.link(land,ws,{door:true,at:(rx+x1)/2+.3,w:.9}); c.link(ws,rg_,{door:0x4a4a4a,at:z1-1.1,w:.95}); if(k) c.way();
  // targets at the back; at the firing line, a shelf for each lane with screens between; behind it, a bench to wait on
  const r=c.R(rg_),fz=z1-2.7,nl=max(1,floor((r.x1-r.x0-.4)/1.55)),lw=(r.x1-r.x0)/nl,lanes=[];
  for(let i=0;i<nl;i++){ const x=r.x0+lw*(i+.5); c.tryPut('wrk_target',x,r.z0+.7,0,{}); if(i>0) c.tryPut('partition',r.x0+lw*i,fz-.62,PI/2,{w:1.2,h:1.6,col:0x5a5f62});
    const b=c.tryPut('counter',x,fz-.24,0,{w:lw-.4,d:.42,h:.95,col:0x5a5f62,top:FM.dark}); if(b) lanes.push(b); }
  WRK.paint(c,[[r.x0+.1,fz,r.x1-.1,fz+.06]],0xc2452a);
  // the backstop: rubber sheet over the back wall, windows and all, and a bank of sand at its foot
  c.build(m=>{ const cx=(r.x0+r.x1)/2,hx=(r.x1-r.x0)/2-.02; m.box(cx,0,r.z0+.06,hx,c.H-.04,.05,fc(0x34302c)); m.box(cx,0,r.z0+.2,hx,.26,.09,fc(0xa8906a)); });
  const shoot=()=>price(10,()=>{ const n=5+floor(R()*6); UI.say('Range officer',n>=9?`${n} out of ten. The paper looks worried.`:n>=7?`${n} out of ten. Respectable. The paper agrees.`:`${n} out of ten. The paper will recover.`,3600); });
  if(lanes.length) VL.on(c,lanes[0],T.shut?'Look down the range':'Shoot a few rounds · $10',T.shut?{act:()=>UI.say('','The range is shut. The targets hang at the far end, full of holes, like a row of very patient witnesses.',3800)}:{act:shoot});
  if(lanes.length>1) VL.lookAt(c,lanes[lanes.length-1],'Look at the targets',['Paper targets at the far end, most of the holes in the black, some in the ceiling tile above.','A target with a single hole dead centre and a note: “FLUKE. — DAVE”.','The backstop is sand and rubber and a great deal of lead.'],{d:.5});
  const wb_=WRK.byWall(c,'bench',rg_,'front',[.3,.55,.75],{w:1.6},.08); if(wb_) VL.seats(c,[wb_],1);
  WRK.hangUse(c,'wrk_safety',rg_,[['left',.12],['front',.85],['front',.15],['right',.88],['left',.2],['right',.8],['front',.95],['front',.05],['left',.05],['right',.95]],1.5,{k:'ear'},'Read the range rules',WRK.T.range);
  if(T.day){ const p=VL.spot(c,rg_,[r.x0+.6,fz+.9,r.x1-.6,z1-.6]); if(p) c.npc({role:'Range officer',dress:'wrk_tackle',lines:WRK.T.range,x:p[0],z:p[1],yaw:PI,pose:'stand',poseFn:WRK.S.arms});
    if(c.busy>.4) for(const b of lanes.slice(1).filter((_,i)=>i%2===0).slice(0,2)){ const [x,z]=WRK.first([.6,.75,.9],d=>{ const p=c.at(b,0,d); return c.canStand(p[0],p[1])?p:null; })||[]; if(x!=null) c.npc({role:'Club member',dress:'old',lines:WRK.T.club,x,z,yaw:PI,pose:'stand',poseFn:(P,q)=>{ poseIdle(P,GAME.t+q.off*20); P.ra=P.la=-1.45; P.rf=P.lf=-.2; P.las=.2; P.hx=.1; }}); } }
  // the cleaning workshop: a bench with a gun in pieces, a cabinet, shelves of boxes
  const wb=WRK.first([['left',.62],['right',.5],['front',.5],['left',.3]],([s,t])=>c.fit('workbench',ws,s,t,{w:1.6,keep:false})); if(wb){ VL.above(c,wb,'toolwall',1.05,{w:1.4}); VL.lookAt(c,wb,'Look at the bench',['A shotgun stripped down on a cloth, every part laid out in order like a surgeon’s tray.','Oil, rods, brushes and a smell you will remember for a week.','A rifle in the vice with a tag on it: “STOCK CRACKED — HIS FAULT”.'],{d:.5}); }
  const gc=WRK.scan(c,'wrk_guncab',ws,'right',{w:.9},1)[0]||WRK.scan(c,'wrk_guncab',ws,'front',{w:.9},1)[0]; if(gc) VL.lookAt(c,gc,'Look at the guns waiting for repair',['Guns with brown tags: “TRIGGER”, “SIGHTS”, “DROPPED IN HARBOUR”.','A shotgun so old it might have been fired at Napoleon. It might have hit him.','Locked. The tag on the key says “DON’T”.'],{d:.55});
  WRK.scan(c,'shelf',ws,'front',{w:1.0,goods:'boxes',h:1.9},1);
  if(T.day&&wb&&c.chance(.65)){ const [x,z]=VL.front(c,wb,.42); if(c.canStand(x,z)) c.npc({role:'Apprentice gunsmith',dress:'wrk_tackle',lines:WRK.T.sappr,x,z,yaw:wb.yaw+PI,pose:'stand',poseFn:WRK.S.bench}); } };
VEN.gunshop={name:'Bait & Tackle',door:'Bait & Tackle',ex:.85,hours:VL.open(7,18),busy:h=>h>=7&&h<10?.8:h>=10&&h<17?.55:h>=17&&h<18?.35:.05,
  floorName:(i,c)=>i===0?'the shop':'the range',
  build(c){ if(c.floor===0) WRK.gsGround(c); else WRK.gsUpper(c); }};

// shut, in the evening and the night, every room with nobody in it has the lights off (k under .45 draws the fittings switched off): they stay on
// where the cleaner, the late worker, the guard or the boss working late is, on the stairs and in the lift lobby. The night watchman
// does his round in the dark: his room keeps only the pool of his torch or his desk lamp, so a whole shed floor is not lit for one man.
// The glow a switched-off room keeps is shared out between its fittings, so a hall with twenty of them is as dark as a room with two
WRK.dark=c=>{ for(const q of c.rooms){ if(/lift|stair/.test(q.name||'')) continue; const hs=c.npcs.filter(n=>n.x>q.x0&&n.x<q.x1&&n.z>q.z0&&n.z<q.z1);
  if(hs.length&&!hs.every(n=>n.role==='Night watchman')) continue; const L={...c.light,...(q.light||{})},sp=L.sp||3.1,n=L.n?L.n[0]*L.n[1]:max(1,round((q.x1-q.x0)/sp))*max(1,round((q.z1-q.z0)/sp));
  q.light={...(q.light||{}),k:min((hs.length?.38:.3)*min(1,2.5/n),q.light?.k??.3)}; } };
// the engine leaves out a ceiling light that would hang over a stairwell, so a landing at the top of the stairs whose one fitting
// falls there has none at all: where that happens to every fitting of a room, the grid moves until one of them clears the hole
WRK.lampClear=c=>{ if(!c.choles.length) return; const hole=(x,z)=>c.choles.some(h=>x>h.x0-.4&&x<h.x1+.4&&z>h.z0-.4&&z<h.z1+.4);
  for(const r of c.rooms){ const L={...c.light,...(r.light||{})}; if(L.kind==='none') continue; const w=r.x1-r.x0,d=r.z1-r.z0,sp=L.sp||3.1,
      clear=([nx,nz])=>{ for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) if(!hole(r.x0+w*(i+.5)/nx,r.z0+d*(j+.5)/nz)) return true; return false; };
    if(clear(L.n||[max(1,round(w/sp)),max(1,round(d/sp))])) continue; const n=[[2,1],[1,2],[2,2],[3,1],[1,3],[3,2],[2,3],[3,3],[1,4],[4,1],[2,4],[4,2],[1,5],[5,1]].find(clear); if(n) r.light={...(r.light||{}),n}; } };
for(const k of ['office','warehouse','factory','workshop','garage','carwash','gunshop']){ const V=VEN[k],b=V.build; V.build=function(c){ b.call(this,c); if(!c.isOpen&&(c.night||c.hour>=19.5)) WRK.dark(c); WRK.lampClear(c); LOB.arrive(c); }; }
