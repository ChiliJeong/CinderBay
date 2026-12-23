// ============================================================ where people live
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Whole buildings: every floor, stairs or a lift.
// flats (blocks of flats), house (a family terrace), villa (the rich, up on The Shelf), guesthouse (a seaside B&B),
// apartments (the towers of The Spires), home (The Low Door: the player's own one-room flat, where the game is saved).

// ---------------------------------------------------------------- a block of flats: a hall on every floor, neighbours' doors, one or two flats open
VEN.flats={name:'Flats',ex:.84,build(c){
  const g=c.floor===0,P=VL.spine(c,{rects:true,bw:4.2,fw:4.8,hall:{name:g?'entrance hall':'landing',floor:g?c.pick(['checker','terrazzo','tile']):c.pick(['lino','greycarpet','plank']),wall:c.pick(['cream','sage','plaster','sky','butter']),light:{kind:c.pick(['globe','panel','bulb']),col:'warm',k:1.25}}});
  c.way();
  const rects=[...P.back,...P.front],area=r=>(r[2]-r[0])*(r[3]-r[1]),order=rects.slice().sort((a,b)=>area(b)-area(a)),open=new Set(order.slice(0,rects.length>3&&c.chance(.5)?2:1).filter(r=>area(r)>=11));
  // (in an open flat: the kettle on its worktop and the telly, to press E at)
  const inR=(it,r)=>it.x>r[0]&&it.x<r[2]&&it.z>r[1]&&it.z<r[3];
  rects.forEach((r,i)=>{ const num=`${c.floor+1}${'ABCDEFGH'[i]||'X'}`; if(!open.has(r)){ VL.shut(c,P.hall,r,{num,lines:VL.SAY.door}); return; } VL.flat(c,P.hall,r,c.night?{who:{},lines:HOM.rot(HOM.OWL,c.seed+i)}:{who:{lines:VL.lines('resident')}}); HOM.unclip(c); HOM.reKitchen(c,r,inR);
    if(!c.items.some(it=>it.kind==='kitchen'&&inR(it,r))) HOM.kitchenette(c,r,inR);
    // (the kettle from wherever along the worktop there is floor to stand on: a studio's bed or the resident may be in the way)
    const ku=c.items.find(it=>it.kind==='kitchen'&&inR(it,r)),kw=ku?(ku.o.w??ku.F.w??2.4)/2-.25:0;
    if(ku){ const RA=c.reachAll(); kettle: for(const pg of [1.6,1.1]) for(const [dx,d] of [[0,.45],[.5,.45],[-.5,.45],[.9,.45],[-.9,.45],[0,.7],[.6,.7],[-.6,.7]]){ if(abs(dx)>kw) continue; const [tx,tz]=HOM.at(c,ku,dx,d); if(HOM.clear(c,tx,tz,dx||d>.5?.75:0,true,pg)&&RA.g.near(RA.R,tx,tz,1.0)){ HOM.tea(c,tx,tz,{it:ku,lines:HOM.FSAY.tea,wait:HOM.FSAY.teaWait}); break kettle; } } }
    // (watched from wherever there is floor in front of it: across a coffee table, or past the end of a bed in a studio)
    const tv=c.items.find(it=>(it.kind==='tvunit'||it.kind==='tvwall')&&inR(it,r)); if(tv) look: for(const pg of [1.6,1.1]) for(const dx of [0,.5,-.5,.9,-.9]) for(const d of [.9,.6,1.2,1.5,1.8,2.1]){ const [x,z]=HOM.at(c,tv,dx,d); if(HOM.clear(c,x,z,dx?.75:0,true,pg)){ VL.look(c,x,z,'Watch the telly',HOM.rot(HOM.FSAY.telly,c.seed+c.floor*3+i),{it:tv}); break look; } }
    // (and the fridge door, and the bookshelf, where there is room in front of them)
    for(const [kind,label,lines] of [['fridge','Look at the fridge door',HOM.FSAY.fridge],['bookcase','Look at the books',HOM.FSAY.books]]){ const it=c.items.find(q=>q.kind===kind&&inR(q,r)); if(!it) continue; const [x,z]=HOM.at(c,it,0,.45); if(HOM.clear(c,x,z,.75,true,1.2)) VL.look(c,x,z,label,lines,{it}); }
    // (and the flat's own window, from its main room)
    const main=c.rooms.map((q,id)=>({q,id})).filter(({q})=>(q.x0+q.x1)/2>r[0]&&(q.x0+q.x1)/2<r[2]&&(q.z0+q.z1)/2>r[1]&&(q.z0+q.z1)/2<r[3]&&!/bath|shower/.test(q.name||'')).sort((a,b)=>(b.q.x1-b.q.x0)*(b.q.z1-b.q.z0)-(a.q.x1-a.q.x0)*(a.q.z1-a.q.z0))[0];
    if(main) HOM.winAny(c,main.id,['front','back','left','right'],'Look out of the window',HOM.FSAY.flatWin);
    // (the toolkit's 'Wash your face' talks about a shower curtain; the showers here are glass, so it says the flats' own lines)
    c.uses.forEach((u,k)=>{ if(u.label!=='Wash your face'||!(u.x>r[0]&&u.x<r[2]&&u.z>r[1]&&u.z<r[3])) return; const L=HOM.rot(HOM.WASH.flats,c.seed+i+k); let j=-1; u.act=()=>{ j=(j+1)%L.length; UI.say('',L[j],3600); }; });
    // (after dark the flat's rooms that nobody is up in have the lights off: the bedroom with somebody asleep in it too)
    if(c.night) c.rooms.forEach(q=>{ const mx=(q.x0+q.x1)/2,mz=(q.z0+q.z1)/2; if(mx<=r[0]||mx>=r[2]||mz<=r[1]||mz>=r[3]) return;
      if(!c.npcs.some(n=>n.pose!=='lie'&&n.x>q.x0&&n.x<q.x1&&n.z>q.z0&&n.z<q.z1)) q.light={...(q.light||{}),k:.3}; }); });
  // the hall: letterboxes and the notices by the door downstairs, a radiator and a plant on the landings
  const E=P.entry.length?P.entry[0]:P.hall;
  if(g){ VL.wall(c,'mailboxes',E,['left','right'],{w:min(1.5,.3*max(2,rects.length*c.floors/2))},[.4,.6,.25,.75]); const nb=c.hang('noticeboard',E,'right',.5,1.3)||c.hang('noticeboard',P.hall,'back',.3,1.3);
    if(nb) VL.lookAt(c,nb,'Read the notices',['“To the person in Flat 4 who parks across the bins: the bin men have your registration. So do we.”','“The communal hoover lives in the cupboard under the stairs. Put it back. It has a home. It misses it.”','“Found: one cat, ginger, extremely sure of itself. Currently in Flat 2. Not ours.”','“The lift is not a toilet. Signed, everyone.”']); }
  else HOM.notices(c,P.hall,HOM.FSAY.notices);
  HOM.winLook(c,P.hall,'left','Look out of the window',HOM.FSAY.window)||HOM.winLook(c,P.hall,'right','Look out of the window',HOM.FSAY.window);
  VL.wall(c,'radiator',P.hall,['back','front','left','right'],{w:.8,keep:false},[.15,.85,.5]); if(c.chance(.6)) VL.corners(c,'plant',P.hall,{},['fl','fr','bl']);
  if(c.chance(c.night?.15:.45)) VL.standers(c,P.hall,1,{role:'Neighbour',...(c.chance(.4)?{dress:'old'}:{look:HOM.look((c.seed|0)*31+c.floor*7+3)}),lines:['You’re not from this floor. I know everyone on this floor. I wish I didn’t.','The man in 2C plays the accordion at midnight. Badly. On purpose.','Mind the third step. It’s been loose since the flood. Which flood? Exactly.','Are you the new tenant? You look like you need a sit-down.']});
}};

// ================================================================ shared by the homes below: HOM
const HOM={};
// after dark in the flats the sleepers are sleepy, and whoever is still up on the sofa says why
HOM.OWL=['Can’t sleep. The telly’s showing a man selling knives, and I’ve very nearly bought four.','You know what time it is? No? Neither does the cooker. It’s been flashing since the power cut.','The door was open because I forgot to shut it, not because I wanted visitors. Shut it on your way out, would you.','Insomnia. I’ve tried warm milk and counting sheep. The sheep are fine. It’s me.'];
// a flat the toolkit left with no kitchen, every wall taken: the plant, the lamp and an empty armchair moved out of the way for a
// short run of units (a sink, two rings), a fridge beside it if it goes, and the rest put back wherever they still go
// a kitchen run nobody can walk up to (its fridge, or a studio's bed, shutting off the floor in front of it): the fridge tries the
// other end of the run or goes; failing that the run comes out, to be fitted again by HOM.kitchenette
HOM.reKitchen=(c,r,inR)=>{ const k=c.items.find(it=>it.kind==='kitchen'&&inR(it,r)); if(!k) return; const front=()=>{ const {g,R}=c.reachAll(),[x,z]=HOM.at(c,k,0,.45); return g.near(R,x,z,.6); }; if(front()) return;
  const w=k.o.w??k.F.w??2.4,mine=()=>c.items.filter(it=>it.kind==='fridge'&&inR(it,r)&&len2(it.x-k.x,it.z-k.z)<w/2+.9),fz=mine()[0];
  if(fz){ const [x0,z0]=[fz.x,fz.z]; c.drop(fz); if(front()){ for(const sd of [1,-1]){ const [x,z]=c.at(k,sd*(w/2+.34),.02); if(len2(x-x0,z-z0)<.1) continue; const f2=c.tryPut('fridge',x,z,k.yaw,{keep:true}); if(!f2) continue; if(front()) return; c.drop(f2); } return; } }
  for(const it of mine()) c.drop(it); c.drop(k); };
HOM.kitchenette=(c,r,inR)=>{ const ar=q=>(q.x1-q.x0)*(q.z1-q.z0),rooms=c.rooms.map((q,id)=>({q,id})).filter(({q})=>q.name==='living room'&&inR({x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2},r)).sort((a,b)=>ar(b.q)-ar(a.q));
  for(const {q,id} of rooms){ const inQ=it=>it.x>q.x0&&it.x<q.x1&&it.z>q.z0&&it.z<q.z1,soft=c.items.filter(it=>inQ(it)&&['bigplant','plant','lamp','armchair'].includes(it.kind)&&!(it.taken&&it.taken.size)),was=soft.map(it=>[it.kind,it.x,it.z,it.yaw,it.o]);
    for(const it of soft) c.drop(it); let k=null;
    // (a run whose front you can walk up to: a fridge that shuts off the floor in front of it, say between the run and a bed, goes the other side or not at all)
    const front=it=>{ const {g,R}=c.reachAll(),[x,z]=HOM.at(c,it,0,.45); return g.near(R,x,z,.6); };
    find: for(const w of [1.2,1.0]) for(const upper of [true,false]) for(const s of ['back','left','right','front']) for(const t of [.5,.3,.7,.15,.85,.05,.95]){ const q2=c.fit('kitchen',id,s,t,{w,sink:true,hob:true,upper}); if(!q2) continue;
      let fr=null; for(const sd of [1,-1]){ const [x,z]=c.at(q2,sd*(q2.o.w/2+.34),.02); fr=c.tryPut('fridge',x,z,q2.yaw,{keep:true}); if(!fr) continue; if(front(q2)) break; c.drop(fr); fr=null; }
      if(fr||front(q2)){ k=q2; break find; } c.drop(q2); }
    for(const [kind,x,z,yaw,o] of was) c.tryPut(kind,x,z,yaw,{...o,keep:true}); if(k) return k; }
  return null; };

// what the flats' landings and open flats say (VEN.flats, above)
HOM.FSAY={
  tea:['The kettle has a sticker on it: “PROPERTY OF 3B. YES, STILL.”','You make a cup of tea in a stranger’s kitchen. The mug says “Best Nan”. You are nobody’s nan; it is still a good mug.','A cup of tea, stewed, with the milk that was on the turn. It still counts.'],
  teaWait:['You’ve just had one. Somebody will notice the milk going down.'],
  telly:['A programme about people buying houses they cannot afford, watched by somebody who cannot afford this one.','The snooker, with the sound down. Somebody is losing very slowly.','A soap opera set in a block of flats exactly like this one, only with more weddings.'],
  notices:['“Please do not leave bikes on the landing.” Leaning on the notice: a bike.','“Recycling is collected FORTNIGHTLY.” The word has been underlined so hard the pen went through.','“Whoever keeps propping the fire door open with a brick: we have kept the brick.”','“Residents’ meeting, Thursday, 7pm.” Pinned under it, the same notice from last year. Nothing happened in between.'],
  window:['The car park, the bins and, between two other blocks, a slice of the bay about the width of a door.','The block opposite, where somebody is looking out of their landing window at this one.','Washing on the balconies opposite, and a gull on the railing keeping an eye on all of it.'],
  fridge:['Magnets from three takeaways, all of which have since shut. The fridge has outlived them all.','A note: “THIS SHELF IS MINE. K.” Somebody has eaten the yoghurt anyway, and left the pot as a statement.','A rota for the bins with every name crossed out but one. That one has been circled, twice.'],
  books:['Paperbacks swollen from a bath they were never meant to go in.','A guide to the island with the ferry times crossed out and corrected, then crossed out again.','Six cookery books, spines uncracked. The takeaway menus between them are well thumbed.'],
  flatWin:['Through the nets: the street, a skip, and a man looking into the skip as if it owes him money.','The window sticks two-thirds of the way up. It has done since 1987; the tenants breathe accordingly.','A spider plant on the sill, gazing out at the block opposite, where another spider plant gazes back.']
};

// ---------------------------------------------------------------- furniture
Object.assign(FURN,{
  // a fireplace with a mantelpiece (photos along it) and a gas fire glowing low. o: col (the surround), top (the mantel)
  hom_fire:{w:1.3,d:.36,h:1.15,front:.35,build(m,o,it,c){ const w=o.w||1.3,S=fc(o.col||FM.white),T=fc(o.top||FM.wood),r=rg(c); m.box(0,0,-.03,w/2,1.05,.15,S); m.box(0,1.05,0,w/2+.07,.05,.18,T,0,63);
    m.box(0,.08,.121,w/2-.22,.56,.004,FM.black,0,1); m.box(0,.1,.124,w/2-.3,.13,.004,{c:[1,.52,.2],m:MAT.GLOW,p:30},0,1); m.box(0,0,.26,w/2+.06,.02,.1,fc(0x3a3633),0,63);
    for(let i=0;i<3;i++){ const x=-w/2+.25+i*(w-.5)/2,h=.14+r()*.08; m.box(x,1.1,-.06,.065,h,.012,FM.dark,0,63); m.box(x,1.12,-.046,.05,h-.04,.002,fc(GOODS[floor(r()*GOODS.length)]),0,1); } },
    light:()=>[[0,.3,.25,.3,[1,.5,.22],2]]},
  // an electric kettle and a mug, to stand on a worktop ({y: the worktop's height})
  hom_kettle:{w:.36,d:.2,h:.26,col:false,build(m,o,it,c){ const r=rg(c),K=fc(o.col||[0xf3f1ec,0xc2452a,0x2f6f73,0x2b2b2d][floor(r()*4)],'GLOSS',{a:.35}); m.cyl(-.06,0,0,.085,.085,.015,10,FM.dgrey); m.cyl(-.06,.015,0,.078,.066,.19,10,K);
    m.cyl(-.06,.205,0,.045,.03,.025,8,FM.dgrey); m.box(-.15,.05,0,.016,.13,.022,K); m.box(.03,.14,0,.03,.016,.014,K); m.cyl(.12,0,.03,.038,.038,.09,8,fc(GOODS[floor(r()*GOODS.length)])); }},
  // a bicycle on its stand against a wall (o.col)
  hom_bike:{w:1.7,d:.5,h:1.05,col:[[0,0,.85,.16,1.05]],build(m,o){ const F=fc(o.col||0x2f5d8a,'GLOSS',{a:.3}),T=FM.rubber,S=FM.chrome,y=.34;
    for(const x of [-.55,.55]){ m.tube([x,y,-.025],[x,y,.025],.33,14,T); m.tube([x,y,.025],[x,y,-.025],.31,14,T); m.tube([x,y,-.03],[x,y,.03],.05,6,S); }
    const BB=[-.05,.3,0],ST=[-.22,.82,0],HT=[.4,.84,0];
    m.tube([-.55,y,0],BB,.016,4,F); m.tube([-.55,y,0],ST,.014,4,F); m.tube(BB,ST,.02,5,F); m.tube(BB,HT,.02,5,F); m.tube(ST,HT,.018,5,F); m.tube(HT,[.55,y,0],.016,4,S);
    m.tube(ST,[-.25,.92,0],.012,4,S); m.box(-.27,.92,0,.12,.04,.065,FM.black,0,63); m.tube(HT,[.38,1.0,0],.013,4,S); m.tube([.38,1.0,-.24],[.38,1.0,.24],.012,4,S); m.cyl(-.05,.27,0,.08,.08,.06,10,FM.dgrey); }},
  // a record player on a low cabinet, the records filed underneath
  hom_record:{w:.9,d:.42,h:.92,build(m,o,it,c){ const W=fc(o.col||FM.walnut); m.box(0,.08,0,.45,.54,.21,W,0,31); legs4(m,.43,.19,.08,.02,FM.dark); m.box(0,.1,.0,.43,.02,.19,W,0,16); stock(m,-.4,.4,.12,-.18,.17,.44,'records',c);
    m.box(0,.62,-.02,.24,.08,.18,FM.dgrey); m.cyl(-.05,.7,-.02,.14,.14,.012,14,FM.black); m.cyl(-.05,.712,-.02,.045,.045,.003,8,fc(0xc2452a)); m.cyl(.15,.7,-.14,.025,.025,.03,6,FM.chrome); m.tube([.15,.73,-.14],[.04,.725,.06],.006,3,FM.chrome);
    m.box(-.3,.62,.05,.155,.31,.012,fc(GOODS[3]),.1,63); }},
  // a suitcase stood on end (o.col)
  hom_case:{w:.46,d:.26,h:.7,build(m,o){ const C=fc(o.col||0x6b4630,'GLOSS',{a:.15}); m.box(0,.04,0,.22,.6,.12,C); m.box(0,.04,.121,.2,.56,.003,fc(mulc(C.c,.85)),0,1); for(const s of [-1,1]) m.cyl(s*.16,0,0,.03,.03,.04,6,FM.black); m.tube([-.06,.64,0],[-.06,.72,0],.01,3,FM.dgrey); m.tube([.06,.64,0],[.06,.72,0],.01,3,FM.dgrey); m.tube([-.06,.72,0],[.06,.72,0],.012,3,FM.dgrey); }},
  // a suitcase lying open on the floor, half unpacked
  hom_opencase:{w:.74,d:.62,h:.3,col:[[0,.08,.37,.24,.22]],build(m,o,it,c){ const r=rg(c),C=fc(o.col||0x23304a,'GLOSS',{a:.15}); m.box(0,0,.08,.37,.16,.24,C,0,1|2|4|8|16); m.box(0,.02,.08,.34,.13,.21,fc(0xd9d3c6),0,16);
    for(let i=0;i<4;i++) m.box(-.22+i*.15,.15,.08+(r()-.5)*.1,.065,.03+r()*.03,.17,fc(GOODS[floor(r()*GOODS.length)]),(r()-.5)*.4); m.q([-.37,.16,-.16],[.37,.16,-.16],[.37,.55,-.3],[-.37,.55,-.3],C); m.q([.37,.16,-.17],[-.37,.16,-.17],[-.37,.55,-.31],[.37,.55,-.31],fc(mulc(C.c,.8))); }},
  // a toy box with the toys spilling out
  hom_toys:{w:.7,d:.42,h:.5,build(m,o,it,c){ const r=rg(c),C=fc(o.col||[0xd9a62e,0xc2452a,0x2f6f73,0x5d7a4a][floor(r()*4)]); m.box(0,0,0,.35,.4,.21,C); m.box(0,.4,0,.35,.02,.21,fc(mulc(C.c,.8)),0,16);
    m.blob(-.18,.47,.02,.09,.09,.09,fc(0xc2452a,'GLOSS',{a:.4}),3,0,1); m.box(.05,.42,-.05,.07,.07,.07,fc(0x2f5d8a),.4); m.box(.2,.42,.05,.05,.14,.05,fc(0xe0b13a),-.3); m.blob(.12,.0,.32,.06,.06,.06,fc(0x6b8f3a),5,.2,1); m.box(-.28,0,.34,.05,.04,.05,fc(0xd9795d),.6); }},
  // a wooden train set laid out on the floor (you walk over it)
  hom_train:{w:1.4,d:.9,h:.06,col:false,build(m,o){ const T=fc(0xc79a64),n=14; for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU,x=cos(a)*.6,z=sin(a)*.36,x2=cos(b)*.6,z2=sin(b)*.36; m.box((x+x2)/2,0,(z+z2)/2,len2(x2-x,z2-z)/2+.01,.02,.04,T,-atan2(z2-z,x2-x),31); }
    m.box(.45,.02,-.2,.07,.07,.04,fc(0xc2452a),.6); m.box(.3,.02,-.3,.06,.05,.04,fc(0x2f5d8a),.3); m.box(.12,.02,-.35,.06,.05,.04,fc(0xe0b13a),.1); }},
  // a narrow hall table: a bowl for the keys and a telephone with a cord
  hom_console:{w:1.0,d:.34,h:.8,build(m,o,it,c){ const w=o.w||1,W=fc(o.col||FM.walnut); m.box(0,.76,0,w/2,.04,.17,W,0,63); legs4(m,w/2-.03,.15,.76,.018,W); m.box(0,.2,0,w/2-.04,.02,.14,W,0,16);
    m.cyl(-w/4,.8,0,.1,.06,.05,10,fc(0x3f6a8a,'GLOSS',{a:.4})); m.box(-w/4+.03,.82,.01,.03,.01,.012,FM.brass,.5,63); m.box(w/4,.8,-.02,.09,.05,.07,fc(0x2b2b2d)); m.box(w/4,.85,-.02,.08,.025,.025,fc(0x2b2b2d),0,63); m.box(0,.8,.04,.1,.004,.07,FM.paper,.2,16); }},
  // a low rack of shoes by the door
  hom_shoes:{w:.8,d:.3,h:.45,build(m,o,it,c){ const w=o.w||.8; for(const y of [.05,.25]){ m.box(0,y,0,w/2,.02,.14,FM.pale,0,63); stock(m,-w/2+.02,w/2-.02,y+.02,-.1,.1,.15,'shoes',c); } for(const s of [-1,1]) m.box(s*(w/2-.015),0,0,.015,.45,.14,FM.pale,0,15); }},
  // nothing to see: the floor of a shower kept clear (the shower itself is solid only along its two tiled sides)
  hom_wet:{w:.92,d:.92,h:.04,col:o=>[[0,0,(o.w??.92)/2,(o.d??.92)/2,.04]],build(){}},
  // a shower in the corner of a bathroom: tiled on its two wall sides, clear glass on the other two (the toolkit's own has frosted
  // panes) in a thin chrome frame, so what is inside shows through: the riser and the head, the mixer, a wire shelf of bottles,
  // the drain in the tray. HOM.cubicle is the same at 800 for the rooms too small for it
  hom_shower:{w:.92,d:.92,h:2.1,front:.45,col:[[0,-.43,.46,.03,2.1],[-.43,0,.03,.46,2.1]],build(m,o,it,c){ HOM.cubicle(m,.46,c); }},
  // an 800 shower cubicle, for the shower rooms too small for the ordinary one
  hom_cubicle:{w:.8,d:.8,h:2.1,col:[[0,-.37,.4,.03,2.1],[-.37,0,.03,.4,2.1]],build(m,o,it,c){ HOM.cubicle(m,.4,c); }},
  // a tall wine fridge: a glass door, the bottles lying in racks, a cool light
  hom_wine:{w:.6,d:.62,h:1.8,build(m,o,it,c){ const r=rg(c),K=fc(0x26282a,'GLOSS',{a:.4});
    // an open-fronted cabinet, so the bottles show through the door: back, sides, plinth and top
    m.box(0,0,-.29,.3,1.8,.02,K); m.box(-.285,0,.01,.015,1.8,.3,K); m.box(.285,0,.01,.015,1.8,.3,K); m.box(0,0,.01,.3,.12,.3,K); m.box(0,1.7,.01,.3,.1,.3,K);
    m.box(0,.12,-.268,.27,1.58,.003,{c:[.25,.32,.36],m:MAT.GLOW,p:6},0,1);
    for(let i=0;i<9;i++){ const y=.2+i*.165; m.box(0,y-.02,0,.27,.008,.25,FM.chrome,0,16); for(let k=0;k<4;k++){ const x=-.18+k*.12,B=fc([0x3a1f2a,0x2f5a3a,0x6a3a1a,0xc9c3a8][floor(r()*4)],'GLOSS',{a:.6}); m.tube([x,y+.035,.2],[x,y+.035,-.22],.032,6,B); m.tube([x,y+.035,.2],[x,y+.035,.27],.012,6,B); } }
    // the door: clear glass in a thin black frame, and a chrome handle
    m.box(0,.12,.3,.27,1.58,.002,FM.clear,0,1); m.box(-.285,.12,.3,.015,1.58,.012,K,0,63); m.box(.285,.12,.3,.015,1.58,.012,K,0,63); m.box(0,.12,.3,.3,.025,.012,K,0,63); m.box(0,1.675,.3,.3,.025,.012,K,0,63);
    m.box(.24,.6,.33,.012,.5,.015,FM.chrome,0,63); },light:()=>[[0,.4,1,.12,'cool',1.2]]},
  // a rack of leaflets hung on a wall: boat trips, the volcano, a museum of nets
  hom_leaflets:{w:.55,d:.06,h:.75,col:false,flat:true,build(m,o){ m.box(0,0,0,.275,.75,.015,FM.walnut,0,63); for(let i=0;i<3;i++) for(let k=0;k<3;k++){ const x=-.17+k*.17,y=.06+i*.24; m.box(x,y+.03,.03,.075,.15,.004,fc(GOODS[(i*3+k*5+2)%GOODS.length]),0,1); m.box(x,y,.03,.08,.08,.016,fc(0xbcd4d6,'GLOSS',{a:.6}),0,1|16); } }},
  // a tea tray: a little kettle, two cups, a saucer of biscuits (stands on a dresser: {y})
  hom_tray:{w:.42,d:.3,h:.22,col:false,build(m){ m.box(0,0,0,.21,.012,.15,FM.walnut,0,63); m.cyl(-.1,.012,-.03,.06,.05,.14,10,FM.white); m.box(-.17,.06,-.03,.012,.06,.015,FM.white); m.cyl(.07,.012,.05,.035,.032,.06,8,FM.white); m.cyl(.15,.012,-.05,.035,.032,.06,8,FM.white); m.cyl(.08,.012,-.07,.05,.05,.008,10,FM.porcelain); }},
  // a laundry airer hung with washing (o.col: the washing's colours shift)
  hom_airer:{w:.95,d:.55,h:1.05,col:[[0,0,.46,.26,1.05]],build(m,o,it,c){ const r=rg(c); for(const s of [-1,1]){ m.tube([s*.44,0,-.25],[s*.44,1.0,.15],.01,3,FM.lgrey); m.tube([s*.44,0,.25],[s*.44,1.0,-.15],.01,3,FM.lgrey); }
    for(const z of [-.12,0,.12]){ m.tube([-.45,.98,z],[.45,.98,z],.006,3,FM.lgrey); for(let i=0;i<3;i++) if(r()<.8) m.box(-.3+i*.3+(r()-.5)*.08,.6+r()*.1,z,.11+r()*.05,.36,.006,fc(GOODS[floor(r()*GOODS.length)])); } }},
  // a brass telescope on a tripod, for keeping an eye on the bay and the neighbours
  hom_scope:{w:.6,d:.6,h:1.45,col:[[0,0,.2,.2,1.4]],build(m){ for(let i=0;i<3;i++){ const a=i/3*TAU+.3; m.tube([0,1.05,0],[cos(a)*.28,0,sin(a)*.28],.014,4,FM.dark); } m.tube([0,1.1,-.35],[0,1.32,.35],.055,10,FM.brass,.045); m.tube([0,1.32,.35],[0,1.34,.42],.03,8,FM.black); m.cyl(0,1.03,0,.05,.05,.08,8,FM.dark); }},
  // a brass drinks trolley, decanters on top
  hom_barcart:{w:.8,d:.45,h:.9,build(m,o,it,c){ for(const a of [-1,1]) for(const b of [-1,1]){ m.box(a*.37,.08,b*.2,.012,.8,.012,FM.brass,0,15); m.cyl(a*.37,0,b*.2,.04,.04,.08,6,FM.black); } for(const y of [.25,.82]) m.box(0,y,0,.38,.02,.21,fc(0xbcd4d6,'GLOSS',{a:.7}),0,63);
    bottles(m,-.3,.3,.84,-.05,c); m.cyl(.2,.27,.05,.05,.05,.12,8,fc(0xbcd4d6,'GLOSS',{a:.7})); m.cyl(-.15,.27,.05,.08,.06,.1,8,FM.chrome); }},
  // an ironing board, left up (it is always left up), the iron on it and a shirt half done
  hom_ironing:{w:1.25,d:.4,h:.92,front:.5,build(m,o,it,c){ const C=fc(o.col||0x9fb8c9); m.box(-.06,.86,0,.55,.03,.15,C,0,63); m.box(.53,.86,0,.08,.03,.09,C,0,63);
    for(const s of [-1,1]){ m.tube([-.4,.86,s*.1],[.3,0,s*.12],.012,3,FM.lgrey); m.tube([.3,.86,s*.1],[-.4,0,s*.12],.012,3,FM.lgrey); }
    m.box(.3,.89,0,.09,.05,.05,FM.white); m.box(.28,.94,0,.05,.03,.012,fc(0x2f6f73)); m.box(-.3,.89,.02,.2,.012,.13,fc(GOODS[floor(rg(c)()*GOODS.length)])); }},
  // nothing at all: a marker that holds 'keep this floor reachable' uses while the furniture goes in (dropped again after)
  hom_mark:{w:.1,d:.1,h:.01,col:false,flat:true,build(){}},
  // a cot with bars, for the smallest
  hom_crib:{w:.7,d:1.3,h:.95,lie:true,seats:[[0,0,0,.45]],build(m,o){ const W=fc(o.col||FM.white); m.box(0,.3,0,.33,.06,.63,W); m.box(0,.36,0,.31,.1,.6,FM.white); m.box(0,.46,.2,.31,.03,.4,fc(o.cover||0x9fc9b5));
    for(const s of [-1,1]){ m.box(0,0,s*.64,.35,.95,.03,W); for(let i=0;i<9;i++) m.tube([s*.33,.3,-.6+i*.15],[s*.33,.95,-.6+i*.15],.012,3,W); m.tube([s*.33,.95,-.64],[s*.33,.95,.64],.02,4,W); } }},
});

// ---------------------------------------------------------------- what they say
// a notice board people can stand at to read: tried along both walls, never where its reader would stand on the stair flight
HOM.notices=(c,room,lines,T=[['left',.5],['right',.5],['left',.15],['right',.85],['left',.85],['right',.15]],label='Read the notices')=>{ const k=c.core&&!c.core.lift?c.core:null;
  for(const [s,t] of T){ const b=c.hang('noticeboard',room,s,t,1.3,{w:.8}); if(!b) continue; const [fx,fz]=VL.front(c,b,.45);
    if(c.canStand(fx,fz,.25)&&!(k&&fx>k.x0-.25&&fx<k.x1+.25&&fz>k.z0-.25&&fz<k.z1+.25)){ VL.lookAt(c,b,label,lines); return b; } c.drop(b); } return null; };
HOM.SAY={
  tea:['You make a cup of tea. It is exactly what you needed, which is rare.','Milk in first. Somewhere, somebody gasps.','You find the good biscuits. They were hidden behind the bad biscuits.','The kettle boils. The world is briefly in order.','A mug from a seaside town that is not this one. It holds tea admirably.'],
  teaWait:['You’ve only just had one. Pace yourself.','The kettle is still sulking from the last time.','Another cup and you’ll be able to hear the colour blue.'],
  photos:F=>[`The ${F.sur}s on a beach, squinting. Everyone is pointing at something out of shot.`,`A wedding: the ${F.sur}s, younger, in front of a church and a great deal of wind.`,
    F.kids.length?`${F.kids[0].first} in a school uniform two sizes too big. “Room to grow,” someone said.`:`A dog that died in 2009. Still the best-looking one in the family.`,
    F.gran?`${F.gran.first} on a motorbike in 1971. Nobody will say whose motorbike.`:`A certificate for coming third in a pickle competition. Framed. Lit.`,
    `Somebody’s graduation. They are holding the scroll like it might go off.`],
  fridge:['A crayon drawing of the house. The volcano behind it is doing something alarming.','A magnet from the mainland. Nobody remembers going.','A letter from school: “Nits.” Just that, underlined twice.','A shopping list: milk, bread, patience, more milk.',
    'A drawing of a horse. Or a very long dog. It has been given a gold star either way.','A calendar. Every Thursday says “BINS!!”. The exclamation marks increase towards the end of the month.'],
  telly:['The weather: warm, with a chance of ash.','A quiz show. Nobody has won anything since the bridge opened.','The news: a gull has stolen a bicycle. No arrests.','A cookery programme. It’s fish. It’s always fish.','A documentary about the volcano. The volcano is not consulted.','An advert for a car you could steal more cheaply.'],
  hallTable:['A bowl of keys. None of them open anything in this house.','Post for somebody who moved out in 1998. They keep it, in case he comes back for his catalogues.','A telephone with a cord. It has never rung. It is simply waiting.','A note: “GONE TO THE SHOP. DO NOT EAT THE TRIFLE. THE TRIFLE IS COUNTED.”'],
  toys:['A plastic dinosaur, a sock and one piece of a jigsaw of the volcano.','A wind-up crab. You wind it up. It walks sideways off the edge of the box, as crabs do.','A toy ferry with a name painted on: “UNSINKABLE II”. You don’t ask about the first one.','A football that has been signed by nobody in particular.'],
  drawings:['A drawing of the whole family. Everybody is the same size except the dog, who is enormous.','A painting of the volcano, mostly orange, partly on the desk.','Felt tips with their lids on the wrong pens, every one. It is clearly a system.'],
  homework:['Homework: “What I did in the holidays.” The answer, in full: “Nothing. It was brilliant.”','A volcano made of papier mâché. It has erupted onto the carpet.','A spelling test. “Necessary” has been spelt four different ways, all with confidence.'],
  bathMore:['A rubber duck regards you with suspicion.','Four toothbrushes, one of them suspiciously dry.','The bathroom cabinet: four kinds of plaster, none the right size, and a thermometer nobody trusts.'],
  sleepy:['Mm. If that’s one of the kids, back to bed. If it isn’t, also back to bed.','Lock the door on your way out. Wait. Who are you?','Not now. I’m dreaming about a quiet house.','Is it morning? It doesn’t feel like morning. It feels like Tuesday.'],
  kidAsleep:['Zzz… I’m not asleep.','Is it Christmas? Wake me if it’s Christmas.','Five more minutes. Five more years.','(A small voice mumbles something about dinosaurs.)'],
};

// ---------------------------------------------------------------- people who look the same on every visit
// every one of makeLook's choices made from a seed (makeLook alone would dress them differently each time you come in)
HOM.look=(seed,o={})=>{ const r=mulberry((seed>>>0)||7),P=a=>a[floor(r()*a.length)];
  return makeLook({skin:P([0xf0c9a4,0xd9a06f,0xb27a4e,0x8a5a3a,0x5f3c28,0xe6b58a]),hair:o.hair??(o.old?P([0xc9b79a,0x8d8d8a,0xe6e2da]):P([0x1d1614,0x3b261b,0x6d4527,0xa8793f,0x7a2f1d])),
    top:o.top??P([0xc9502f,0x2f6f73,0xe9dcc2,0x3d4d6a,0xd9a62e,0x6d7f4a,0x8a3f4a,0x2b2b2d,0xb98a6a,0xf2efe6,0x5a4a6a,0x9cb8b0]),bot:o.bot??P([0x2e3440,0x4a4136,0x6b5a45,0x1f1f22,0x3f5568,0x8a7a63]),
    shoe:o.shoe??P([0x1b1817,0x5a3d28,0xe9e2d4,0x8a2f22]),acc:o.acc??P([0xd9a62e,0xc9502f,0x2f6f73,0xe9dcc2,0x2b2b2d]),wear:o.wear||P(o.kid?[['trouser','hairS'],['skirt','hairL'],['trouser','cap','hairS'],['skirt','bun']]:[['trouser','hairS','sleeve'],['trouser','hairL','sleeve'],['skirt','hairL'],['trouser','bun','sleeve','jacket'],['trouser','hairS','jacket','sleeve'],['skirt','bun','sleeve']]),
    s:o.s??(o.kid?.7+r()*.12:.93+r()*.12)}); };

// ---------------------------------------------------------------- floor plans
// The floor of a whole building with stairs or a lift (c.core, back right): the core's room S, a hall H across the floor in
// front of it, a band of rooms behind the hall left of the core (back) and one in front of the hall (front). With o.door on
// the ground floor an entrance V runs from the street door to the hall, and the front band left and right of it becomes fl
// (reaching back to the hall) and fr. Too shallow for front rooms: the hall takes the front. S, H and V are rooms; back,
// front, fl and fr are rects [x0,z0,x1,z1] for the caller to cut up and name.
// o: {back: depth wanted behind the hall, ch: the hall's depth, hw: half the entrance's width, minF / minW: the shallowest /
// narrowest room, hall, stair, entry: room options}
// where the hall runs (zc..zf) and how deep the front band is (fd)
HOM.zs=(c,o={})=>{ const ch=o.ch??1.2,mf=o.minF??2.4,zc=max(c.core.z1,min(c.z0+(o.back??c.D*.42),c.z1-ch-mf)),zf=zc+ch; return {zc,zf,fd:c.z1-zf}; };
// the entrance's sides [a,b] for street door d (snapped to window bays; pushed to the wall when the room beside would be too narrow)
HOM.ab=(c,d,o={})=>{ const kx0=c.core.x0,mw=o.minW??2.4,hw=max(o.hw??.8,d.w/2+.35); let a=min(d.lx-hw,kx0),b=d.lx+hw; const sa=c.snapX(a,.6),sb=c.snapX(b,.6);
  if(sa<=d.lx-d.w/2-.3&&sa<=kx0) a=sa; if(sb>=d.lx+d.w/2+.3) b=sb; if(a-c.x0<mw) a=c.x0; if(c.x1-b<mw) b=c.x1; return [a,b]; };
HOM.plan=(c,o={})=>{ const k=c.core,{x0,x1,z0,z1}=c,mf=o.minF??2.4,mw=o.minW??2.4,kx0=k.x0,HO={name:'hall',floor:'plank',wall:'cream',...(o.hall||{})};
  const {zc,zf,fd}=HOM.zs(c,o),out={S:null,H:null,V:null,back:[],front:[],fl:null,fr:null,zc,zf,fd};
  out.S=c.room(kx0,z0,x1,zc,{...HO,name:k.lift?'lift lobby':'stairs',...(o.stair||{})});
  const d=o.door&&fd>=mf&&c.doors.length?c.doors[0]:null;
  if(d){ const [a,b]=HOM.ab(c,d,o);
    out.H=c.room(a,zc,x1,b>=x1?z1:zf,HO); if(b<x1){ out.V=c.room(a,zf,b,z1,{...HO,name:'entrance',...(o.entry||{})}); c.open(out.V,out.H); }
    if(a>x0) out.fl=[x0,zc,a,z1]; if(b<x1) out.fr=[b,zf,x1,z1]; }
  else { const deep=fd>=mf,hx=o.hx0??x0; out.H=c.room(hx,zc,x1,deep?zf:z1,HO); if(hx>x0) out.hrest=[x0,zc,hx,deep?zf:z1]; if(deep) out.front.push([x0,zf,x1,z1]); }
  c.open(out.S,out.H); if(kx0-x0>=mw) out.back.push([x0,z0,kx0,zc]);
  return out; };
// cut a rect into pieces along x at the given shares (cuts moved onto window bays when close)
HOM.cutX=(c,r,shares)=>{ const xs=VL.widths(r[0],r[2],shares).map((x,i,a)=>i&&i<a.length-1?c.snapX(x,.45):x),out=[]; for(let i=0;i<xs.length-1;i++) out.push([xs[i],r[1],xs[i+1],r[3]]); return out; };
HOM.cutZ=(c,r,shares)=>{ const zs=VL.widths(r[1],r[3],shares),out=[]; for(let i=0;i<zs.length-1;i++) out.push([r[0],zs[i],r[2],zs[i+1]]); return out; };
HOM.W=r=>r[2]-r[0]; HOM.D=r=>r[3]-r[1]; HOM.A=r=>(r[2]-r[0])*(r[3]-r[1]);
// how much wall two rooms share (0 when they do not touch)
HOM.share=(c,a,b)=>{ const A=c.R(a),B=c.R(b),e=.03; if(abs(A.z0-B.z1)<e||abs(A.z1-B.z0)<e) return max(0,min(A.x1,B.x1)-max(A.x0,B.x0)); if(abs(A.x0-B.x1)<e||abs(A.x1-B.x0)<e) return max(0,min(A.z1,B.z1)-max(A.z0,B.z0)); return 0; };
// where along the wall two rooms share a doorway w wide goes when pushed to one end of it ('lo': the smaller x or z, 'hi'
// the larger), so the rest of the wall stays whole for a bed or a sofa
HOM.endAt=(c,a,b,w,end)=>{ const A=c.R(a),B=c.R(b),e=.03,hor=abs(A.z0-B.z1)<e||abs(A.z1-B.z0)<e,lo=hor?max(A.x0,B.x0):max(A.z0,B.z0),hi=hor?min(A.x1,B.x1):min(A.z1,B.z1);
  return hi-lo<w+.5?undefined:end==='hi'?hi-w/2-.22:lo+w/2+.22; };
// give every room in `rooms` a door: onto one of the halls if it touches one (however long the wall it shares with a room
// next door: nobody reaches the bathroom through somebody's bedroom), else onto a room that already has its way out
// (o.at(room, other): where along the wall the door goes; undefined for the middle)
HOM.connect=(c,rooms,halls,o={})=>{ const done=new Set(halls.filter(h=>h!==null)),left=rooms.filter(r=>r!==null&&!done.has(r));
  for(let pass=0;pass<6&&left.length;pass++) for(let i=0;i<left.length;i++){ const r=left[i]; let best=null,bs=0;
    for(const q of done){ const s=HOM.share(c,r,q)+(halls.includes(q)?100:0); if(HOM.share(c,r,q)>=(o.w??.9)+.3&&s>bs){ bs=s; best=q; } }
    if(best!==null){ c.link(r,best,{door:o.door??true,w:o.w??.9,at:o.at?o.at(r,best):undefined}); done.add(r); left.splice(i--,1); } }
  return left; };
// a table and its chairs somewhere in a room: the size asked for, then smaller ones, each turned first to run along the room's
// longer side; a small round table last (unless o.round===false). o as VL.table. Returns the set or null
HOM.table=(c,room,o={})=>{ const r=c.R(room),Y=(r.z1-r.z0)>(r.x1-r.x0)+.2?[PI/2,0]:[0,PI/2],w=o.w||1.2,d=o.d||.8,n=o.n??4,RW=r.x1-r.x0,RD=r.z1-r.z0;
  const sizes=[[w,d,n],...(n>4?[[max(1.3,w-.4),d,min(n,6)]]:[]),...(w>1.5?[[1.4,.85,4]]:[]),...(w>1.1?[[1.1,.8,min(n,4)]]:[]),[.9,.75,2]];
  // (round the middle of the room first; then, in a long room whose middle is taken, towards either end)
  const parts=[undefined,...(RW>3.4?[[r.x0,r.z0,r.x0+min(RW/2,2.4),r.z1],[r.x1-min(RW/2,2.4),r.z0,r.x1,r.z1]]:[]),...(RD>3.4?[[r.x0,r.z0,r.x1,r.z0+min(RD/2,2.4)],[r.x0,r.z1-min(RD/2,2.4),r.x1,r.z1]]:[])];
  // (a chair straddling the line where two open rooms meet stands in neither: such a set is taken up again)
  const ok=t=>{ if(!t) return null; const L=[t.table,...t.chairs]; if(L.every(it=>c.obbs(it).every(A=>c.inside(A)))) return t; for(const it of L) c.drop(it); return null; };
  for(const area of parts) for(const [sw,sd,sn] of sizes) for(const yaw of Y){ const t=ok(VL.table(c,room,{...o,w:sw,d:sd,n:sn,yaw,area})); if(t) return t; }
  if(o.round===false) return null; for(const area of parts){ const t=ok(VL.table(c,room,{...o,round:true,w:.84,n:min(n,3),yaw:0,area})); if(t) return t; } return null; };

// ---------------------------------------------------------------- rooms of a home
// kitchen units along the longest wall that takes them (sink and hob placed properly), the fridge beside them, the kettle
// on the worktop, a table when the room has space. o: {w: longest run, table: false, n: chairs, col, top, small}. Returns
// {units, fridge, table, kettle}
HOM.kitchen=(c,room,o={})=>{ const r=c.R(room),rw=r.x1-r.x0,rd=r.z1-r.z0,walls=[['back',rw],['left',rd],['right',rd],['front',rw]].sort((a,b)=>b[1]-a[1]),col=o.col||FM.white,top=o.top||FM.granite; let k=null,fr=null;
  const run=(w,upper)=>({w,sink:-w/2+.42,hob:w>=1.9?w/2-.5:undefined,upper,h:upper?2.2:.92,col,top});
  for(const upper of [true,false]){ for(const [s,L] of walls){ const w=round(min(o.w??3.2,L-1.4)*5)/5; if(w<1.4) continue; k=VL.wall(c,'kitchen',room,[s],run(w,upper),o.ts||[.5,.35,.65,.2,.8]); if(k) break; } if(k) break; }
  if(!k) for(const w of [1.8,1.4]){ k=VL.wall(c,'kitchen',room,['back','left','right','front'],run(w,false),[.5,.3,.7,.15,.85,.05,.95]); if(k) break; }
  if(!k) return {units:null,fridge:null,table:null,kettle:null,kdx:0};
  const w=k.o.w; for(const sd of [1,-1]){ const [x,z]=c.at(k,sd*(w/2+.34),.02); fr=c.tryPut('fridge',x,z,k.yaw,{col:o.fridge}); if(fr) break; }
  if(!fr) fr=VL.wall(c,'fridge',room,['left','right','back','front'],{col:o.fridge},[.08,.92,.2,.8,.5,.35,.65]);
  // the island (o.islandA: the floor area it wants, default 17 m²), a smaller one when the big one will not go
  // (only where its stools go too, else it is just in the way: in front of the units, along them, else wherever it fits)
  let isl=null; if(o.island&&rw*rd>(o.islandA??17)) find: for(const [iw,id] of [[1.6,.85],[1.25,.75]]) for(const dx of [0,-.7,.7,-1.4,1.4,null]){ const [ix,iz]=c.at(k,dx??0,1.325+id/2),it=dx===null?VL.mid(c,'island',room,k.yaw,{w:iw,d:id,col,top}):c.tryPut('island',ix,iz,k.yaw,{w:iw,d:id,col,top}); if(!it) continue; let ns=0;
    for(const sd of [-1,1]){ const [x,z]=c.at(it,sd*min(.42,iw/2-.2),id/2+.32); if(c.tryPut('barstool',x,z,it.yaw+PI,{into:it})) ns++; } if(ns){ isl=it; break find; } c.drop(it); }
  const kdx=k.o.hob!==undefined?(k.o.sink+k.o.hob)/2:w/2-.3,[kx,kz]=c.at(k,kdx,-.1),kettle=c.put('hom_kettle',kx,kz,k.yaw,{y:.92});
  let t=null; if(o.table!==false&&rw*rd>(o.small?18:isl?22:9.5)) t=HOM.table(c,room,{w:o.tw||1.1,d:o.td||.8,n:o.n??(rw*rd>14?4:2),chair:'dining',col:o.tcol||FM.pale,seat:o.seat});
  // (o.bar: nowhere to sit and eat yet, a breakfast bar against a free wall)
  const bar=o.bar&&!t&&!isl?HOM.bar(c,room,{col,top}):null;
  return {units:k,fridge:fr,table:t,kettle,kdx,island:isl,bar}; };
// a breakfast bar: a counter at worktop height against a wall, two stools at it. Returns {bar, stools} or null
HOM.bar=(c,room,o={})=>{ for(const s of ['left','right','front','back']) for(const t of [.5,.3,.7,.15,.85]){ const b=c.fit('counter',room,s,t,{w:1.2,d:.45,col:o.col,top:o.top}); if(!b) continue; const st=[];
    for(const sd of [-1,1]){ const [x,z]=c.at(b,sd*.3,.6),q=c.tryPut('barstool',x,z,b.yaw+PI,{into:b}); if(q) st.push(q); } if(st.length) return {bar:b,stools:st}; c.drop(b); } return null; };
// a living room (VL.living without the people): the sofa against a wall, the television facing it (or a fireplace when the
// television will not go), the coffee table, a rug, an armchair, a bookcase, a lamp and a plant. Returns {sofa,tv,arm,fire,shelf}
HOM.living=(c,room,o={})=>{ const r=c.R(room),span=max(r.x1-r.x0,r.z1-r.z0),col=o.col||c.pick([FM.navy,FM.green,FM.mustard,FM.rose,FM.plum,FM.teal,FM.olive]); let tv=null,arm=null,sofa=null,first=null,fire=null,shelf=null;
  const tvOn=(s,t)=>c.fit('tvunit',room,s,t,{col:o.wood})||c.fit('tvunit',room,s,t+.18,{col:o.wood})||c.fit('tvunit',room,s,t-.18,{col:o.wood})||c.hang('tvwall',room,s,t,1.2,{w:o.big?1.5:1.0})||c.hang('tvwall',room,s,t+.2,1.2,{w:1.0})||c.hang('tvwall',room,s,t-.2,1.2,{w:1.0});
  find: for(const n of span>4.2?(o.big?[3]:[3,2]):[2]) for(const s of ['back','left','right','front']) for(const t of [.5,.4,.6,.3,.7,.2,.8]){ const so=c.fit('sofa',room,s,t,{n,col}); if(!so) continue;
    const tt=1-VL.tOf(c,room,s,so.x,so.z),tvp=tvOn(VL.opp[s],tt); if(tvp){ sofa=so; tv=tvp; break find; } if(!first) first=[n,s,t]; c.drop(so); }
  if(!sofa&&first) sofa=c.fit('sofa',room,first[1],first[2],{n:first[0],col});
  if(sofa){ const n=sofa.o.n||3,[tx,tz]=c.at(sofa,0,1.12); c.tryPut('coffeetable',tx,tz,sofa.yaw,{w:min(1.1,n*.42),into:sofa,col:o.wood});
    const [rx,rz]=c.at(sofa,0,1.05); c.put('rug',rx,rz,sofa.yaw,{w:min(2.6,n*.62+.8),d:1.7,col:o.rug}); }
  if(o.mid) o.mid(sofa);
  if(o.fire!==false){ for(const s of ['left','right','back','front']){ if(sofa&&VL.sideOf(sofa)===s) continue; fire=c.fit('hom_fire',room,s,.5,{col:o.fireCol,top:o.wood})||c.fit('hom_fire',room,s,.35,{col:o.fireCol,top:o.wood})||c.fit('hom_fire',room,s,.65,{col:o.fireCol,top:o.wood}); if(fire) break; } }
  if(sofa){ const n=sofa.o.n||3; for(const sd of [1,-1]){ const [ax,az]=c.at(sofa,sd*(n*.31+.72),.95); arm=c.tryPut('armchair',ax,az,sofa.yaw-sd*1.22,{col:o.armCol||c.pick([FM.green,FM.leather,FM.mustard,FM.navy])}); if(arm) break; } }
  if(!arm) arm=VL.corners(c,'armchair',room,{col:o.armCol||c.pick([FM.green,FM.leather,FM.mustard,FM.navy])},['bl','br','fl','fr']);
  if(o.shelf!==false) shelf=VL.wall(c,'bookcase',room,['left','right','back','front'],{col:o.wood},[.2,.8,.5]); VL.corners(c,'lamp',room,{},['br','bl','fr','fl']); if(c.chance(.7)) VL.corners(c,c.chance(.5)?'plant':'bigplant',room);
  return {sofa,tv,arm,fire,shelf}; };
// a bedroom without its sleeper: the bed (o.w 1.5 double, .95 single; o.bunk) with room to get in beside it (a corner when the
// room is narrow), a nightstand or two, a rug and a picture; then (unless o.store false: HOM.storage later) a wardrobe and maybe a
// dresser. Returns {bed, ward, dresser}
HOM.bedroom=(c,room,o={})=>{ const r=c.R(room),narrow=min(r.x1-r.x0,r.z1-r.z0)<2.7,w0=o.bunk?.95:o.w??(narrow?.95:1.5),kind=o.bunk?'bunk':'bed';
  let bed=null,w=w0;
  // the width asked for, then (a double that will not go anywhere) a smaller double
  // (head to a wall deep enough that the foot leaves a way round it; a bed across a shallow room would cut it in two, so there
  // it goes into a corner, its side to the wall, and only as a last resort anywhere else)
  const deep=s=>(s==='back'||s==='front'?r.z1-r.z0:r.x1-r.x0)>=2.08+.8,sides=o.sides||['back','left','right','front'],ord=[...sides.filter(deep),...sides.filter(s=>!deep(s))];
  for(const bw of o.bunk||w0<1.45?[w0]:[w0,1.35]){ w=bw; const bo=o.bunk?{col:o.frame||FM.pine,cover:o.cover}:{w,col:o.frame,cover:o.cover},aisle=b=>[-1,1].filter(s=>{ const [x,z]=c.at(b,s*(w/2+.36),.25); return c.canStand(x,z,.26); }).length; let one=null;
    for(const s of ord){ const L=s==='back'||s==='front'?r.x1-r.x0:r.z1-r.z0,tc=(w/2+.1)/L,dp=deep(s);
      for(const t of dp&&!(w<1.2&&min(r.x1-r.x0,r.z1-r.z0)<3.0)?[.5,.4,.6,.3,.7,tc,1-tc]:[tc,1-tc,.5,.4,.6,.3,.7]){ const b=c.fit(kind,room,s,t,bo); if(!b) continue; const a=aisle(b); if(dp&&(a===2||(a===1&&w<1.2))){ bed=b; break; } if(a>=1&&(!one||(!one[2]&&dp))) one=[s,t,dp]; c.drop(b); } if(bed) break; }
    if(!bed&&one) bed=c.fit(kind,room,one[0],one[1],bo); if(bed) break; }
  if(bed){ for(const s of [-1,1]){ if(o.bunk) break; const [x,z]=c.at(bed,s*(w/2+.3),-2.08/2+.22),ns=c.tryPut('nightstand',x,z,bed.yaw,{lamp:w<1.2||s<0,col:o.frame}); if(ns&&w<1.2) break; }
    if(!o.bunk) VL.above(c,bed,'picture',1.35,{w:min(1,w*.7),h:.5}); const [rx,rz]=c.at(bed,0,.6); c.put('rug',rx,rz,bed.yaw,{w:w+.8,d:1.5,col:o.rug}); }
  const S=o.store===false?{ward:null,dresser:null}:HOM.storage(c,room,o); return {bed,...S}; };
// a wardrobe and, in a room wide enough, maybe a dressing table
HOM.storage=(c,room,o={})=>{ const r=c.R(room),narrow=min(r.x1-r.x0,r.z1-r.z0)<2.7,ward=VL.wall(c,'wardrobe',room,['left','right','back','front'],{col:o.frame,w:o.wardW}); let dresser=null;
  if(!narrow&&o.dresser!==false&&c.chance(o.dresserP??.65)) dresser=VL.wall(c,'dresser',room,['left','right','front','back'],{mirror:true,col:o.frame}); return {ward,dresser}; };
// someone asleep in a bed (or the top bunk: o.top); dx moves them across a double bed. Returns them
HOM.sleeper=(c,bed,o={},dx=0)=>{ if(!bed) return null; const s=bed.seats[0]; if(!s) return null; if(!o.top) (bed.taken||(bed.taken=new Set())).add(0); const [x,z]=c.at(bed,s[0]+dx,s[1]);
  return c.npc({role:'Resident',...o,x,z,yaw:bed.yaw+s[2],pose:'lie',h:o.top?1.5:s[3]??.56}); };
// the next sleeper in a bed, on a side of it that can be reached (HOM.sleepDx); with no such side left (a double against a
// wall, the second of a couple), asleep on the far side and not to be woken
HOM.lie=(c,R,b,o)=>{ const L=R.lie||(R.lie=new Map()),got=L.get(b)||[],dx=HOM.sleepDx(c,b,got.length),d=dx!==null?dx:got.length?-got[0]:0; L.set(b,[...got,d]);
  return HOM.sleeper(c,b,dx!==null?o:{role:o.role,look:o.look},d); };
// a free place to stand in front of a piece (d metres out), facing it; null if somebody or something is there
HOM.stand=(c,it,d=.4,dx=0)=>{ if(!it) return null; const D=it.o.d??it.F.d??.5; for(const e of [0,.12]){ const [x,z]=c.at(it,dx,D/2+d+e); if(c.canStand(x,z,.25)) return [x,z,it.yaw+PI]; } return null; };
// where the k-th sleeper lies across a bed (dx) so that they can be reached from a free side of it; null when there is no such place
HOM.sleepDx=(c,bed,k)=>{ if(!bed) return null; const w=bed.o.w??bed.F.w??1,S=[-1,1].filter(s=>{ const [x,z]=c.at(bed,s*(w/2+.36),.25); return c.canStand(x,z,.26); });
  return w<=1.2?(k===0&&S.length?0:null):k<S.length?S[k]*.38:null; };
// hold floor that must stay reachable (beside the beds) while wardrobes and the rest go in: HOM.guard, then HOM.unguard
HOM.guard=(c,pts)=>{ if(!pts.length) return null; const m=c.put('hom_mark',pts[0][0],pts[0][1],0,{}); for(const [x,z] of pts) c.use(x,z,{label:'Keep clear',it:m,r:.65}); return m; };
HOM.unguard=(c,m)=>{ if(m) c.drop(m); };
HOM.bedSides=(c,bed)=>{ if(!bed) return []; const w=bed.o.w??bed.F.w??1,out=[]; for(const [px,pz] of [[-(w/2+.36),.25],[w/2+.36,.25],[0,2.08/2+.42]]){ const [x,z]=c.at(bed,px,pz); if(c.canStand(x,z,.26)) out.push([x,z]); } return out; };
// a spot for a look use: floor somebody can stand on, not on top of another thing to press E at or somebody to talk to (the
// prompt would never offer it: the audit's "can never be picked")
// (walk: floor kept clear for a doorway or the stairs counts too: you can stand there, only no furniture may go there)
// (pg: how far from anybody there is to talk to, so it does not stand in the only way up to them)
HOM.clear=(c,x,z,gap=.75,walk=false,pg=.9)=>(walk?c.canWalk(x,z,.25):c.canStand(x,z,.25))&&!c.uses.some(u=>!u.seat&&!(u.it&&u.it.kind==='hom_mark')&&len2(u.x-x,u.z-z)<gap)&&!c.npcs.some(n=>(n.lines||n.menu||n.talk)&&len2(n.x-x,n.z-z)<pg);
// a piece against a wall where there is floor to stand on in front of it (d out), trying the sides and places in turn
HOM.wallFree=(c,kind,room,sides,o,ts,d=.45)=>{ for(const s of sides) for(const t of ts){ const it=c.fit(kind,room,s,t,o); if(!it) continue; const [x,z]=HOM.at(c,it,0,d); if(HOM.clear(c,x,z)) return it; c.drop(it); } return null; };
// a use in front of a piece, dx along it (so two uses on one piece do not sit on the same spot)
HOM.at=(c,it,dx=0,d=.45)=>c.at(it,dx,(it.o.d??it.F.d??.5)/2+d);
// a second thing to press E at in a bathroom from VL.bath (B), clear of its own 'Wash your face' at the basin
HOM.bathLook=(c,B,label,lines)=>{ const it=B&&B.basin?(B.tub||B.toilet):null; return it?HOM.lookAt(c,it,0,label,lines):null; };
// the shower enclosures (hom_shower, hom_cubicle; e: half the width): a tray with its drain, tiles on the two wall sides, the
// clear panes on the other two in a thin chrome frame with a handle on the door, the head on its arm out of the corner, the
// mixer on the back wall and a wire shelf of bottles in the corner. The glass is one sheet each (drawn from both sides)
HOM.cubicle=(m,e,c)=>{ const C=FM.chrome,T=fc(0xe4ecec,'FLOOR',{p:3}),g=e-.02,r=rg(c),B=[0x2f6fa0,0xe8e2d0,0x7a3a5a,0x3f7a4a,0xd98a2a,0xf2f0ea];
  m.box(0,0,0,e,.06,e,FM.porcelain); m.cyl(.03,.06,.03,.045,.045,.004,8,FM.steel);
  m.box(0,.06,-e+.005,e,2.0,.006,T,0,1); m.box(-e+.005,.06,0,.006,2.0,e,T,0,4);
  m.box(g,.06,0,.003,1.9,g,FM.clear,0,4); m.box(0,.06,g,g,1.9,.003,FM.clear,0,1);
  m.box(g,.06,g,.012,1.95,.012,C,0,15); m.box(g,1.955,0,.01,.012,g,C,0,63); m.box(0,1.955,g,g,.012,.01,C,0,63); m.box(g,.06,0,.01,.02,g,C,0,63); m.box(0,.06,g,g,.02,.01,C,0,63);
  m.box(g*.45,.95,g+.012,.008,.34,.008,C,0,63); m.box(g*.45,.95,g-.012,.008,.34,.008,C,0,63);
  m.tube([-e+.11,1.95,-e+.06],[-e+.26,1.95,-e+.21],.012,4,C); m.cyl(-e+.26,1.9,-e+.21,.07,.06,.04,8,C);
  m.box(-e*.2,1.0,-e+.03,.07,.12,.02,C,0,63); m.tube([-e*.2,1.06,-e+.05],[-e*.2,1.06,-e+.09],.026,8,C); m.tube([-e*.2,1.0,-e+.03],[-e*.2,.94,-e+.03],.01,4,C);
  m.box(-e+.11,1.18,-e+.11,.09,.008,.09,C,0,63); for(let i=0;i<3;i++){ const h=.1+r()*.09; m.cyl(-e+.06+i*.045,1.188,-e+.15-i*.045,.022,.022,h,8,fc(B[floor(r()*B.length)],'GLOSS',{a:.5})); } };
// a shower in a corner, turned so both its tiled sides are against the walls (whichever corner), the corner's walls clear of
// doors and windows, and an unseen tray under it so the loo and the basin cannot be set inside its glass
// ('walls' in the order: against one wall instead, the screen standing free)
HOM.shower=(c,room,order=['bl','br','fl','fr','walls'],kind='hom_shower')=>{ const r=c.R(room),z2=FURN[kind].w,h=z2/2+WALL_T/2+.04,wet={w:z2,d:z2};
  const C={bl:[r.x0+h,r.z0+h,0,'back','left'],br:[r.x1-h,r.z0+h,-PI/2,'back','right'],fl:[r.x0+h,r.z1-h,PI/2,'front','left'],fr:[r.x1-h,r.z1-h,PI,'front','right']};
  for(const k of order){ if(k==='walls'){ for(const sd of ['left','right','back','front']) for(const t of [.25,.75,.5]){ const sw=c.fit(kind,room,sd,t,{keep:true}); if(sw){ c.put('hom_wet',sw.x,sw.z,sw.yaw,wet); return sw; } } continue; }
    const q=C[k]; if(!q) continue; const [x,z,yaw,s1,s2]=q; if(!c.wallClear(room,s1,x,z,z2,2.1)||!c.wallClear(room,s2,x,z,z2,2.1)) continue;
    const sw=c.tryPut(kind,x,z,yaw,{keep:true}); if(!sw) continue; c.put('hom_wet',x,z,yaw,wet); return sw; } return null; };
// a bathroom as VL.bath makes it (same return, same 'Wash your face'), but the bath or the shower first and set properly, then
// the loo and the basin round it; VL.bath's own way when the loo will not go in after it
// the bath or the shower (o.shower: a shower only) and then the loo and the basin round it, each place for the tub tried in turn
// until both go in; else the first that takes the loo. {tub,w:{toilet,basin},n0} or null; nothing else is added
HOM.layBath=(c,room,o={})=>{ const r=c.R(room),big=min(r.x1-r.x0,r.z1-r.z0)>=1.9&&max(r.x1-r.x0,r.z1-r.z0)>=2.5;
  const tries=[...(big&&!o.shower?[['bath','bl'],['bath','br'],['bath','fl'],['bath','fr'],['bath','lb'],['bath','rb']]:[]),...(o.corners||['bl','br','fl','fr','walls']).map(k=>['hom_shower',k]),...['bl','br','fl','fr','walls'].map(k=>['hom_cubicle',k])];
  let wcs=0; const lay=([kind,k])=>{ const n0=c.items.length,tub=kind==='bath'?VL.corner(c,'bath',room,k,{keep:true}):HOM.shower(c,room,[k],kind); if(!tub) return null; wcs++; const w=VL.wc(c,room,{lines:false});
    if(!w.toilet){ for(const it of c.items.slice(n0)) c.drop(it); return null; } return {tub,w,n0}; };
  // (the loo and the basin tried round at most eight of them: each try is a dear one)
  let second=null; for(const q of tries){ if(wcs>=8) break; const g=lay(q); if(!g) continue; if(g.w.basin) return g; if(!second) second=q; for(const it of c.items.slice(g.n0)) c.drop(it); }
  return second?lay(second):null; };
// a bathroom as VL.bath makes it (the same return, the same 'Wash your face'), laid out by HOM.layBath; VL.bath's own way (and
// then HOM.unclip) when even the loo will not go in
HOM.bath=(c,room,o={})=>{ const g=HOM.layBath(c,room,o);
  if(g){ const {tub,w}=g,b=w.basin||null; if(b) VL.above(c,b,'mirror',1.15,{w:.5,h:.6}); VL.wall(c,'radiator',room,['left','right','back','front'],{w:.5},[.5,.3,.7]);
    if(o.use!==false) VL.lookAt(c,b||tub||w.toilet,typeof o.use==='string'?o.use:b?'Wash your face':'Look around',o.lines||HOM.rot(HOM.WASH[c.venue]||HOM.WASH.house,c.seed+c.floor+(room|0))); return {tub,toilet:w.toilet,basin:b}; }
  const B=VL.bath(c,room,o),m=HOM.unclip(c); for(const k of ['toilet','basin','tub']) if(B[k]&&m.has(B[k])) B[k]=m.get(B[k]);
  // (the toolkit's 'Wash your face' talks about a shower curtain: this home's own lines instead)
  const L=o.lines||HOM.WASH[c.venue]||HOM.WASH.house; for(const u of c.uses) if(u.label==='Wash your face'&&B.basin&&u.it===B.basin){ let j=-1; u.act=()=>{ j=(j+1)%L.length; UI.say('',L[j],3600); }; } return B; };
// after the toolkit's own bathrooms (the flats'): a bathroom with a loo or a basin standing inside the shower's glass (the
// shower is solid only along its two tiled sides), or a shower room with no shower in it, is laid out again by HOM.layBath,
// its uses moved with the pieces; kept as it was when the loo and the basin will not both go back in. Returns old piece -> new
HOM.unclip=c=>{ const moved=new Map(),inR=(it,r)=>it.x>r.x0&&it.x<r.x1&&it.z>r.z0&&it.z<r.z1,FIX=['shower','hom_shower','hom_cubicle','bath','toilet','basin','hom_wet'],wet=it=>it.kind==='toilet'||it.kind==='basin',shw=it=>it.kind==='shower'||it.kind==='hom_shower'||it.kind==='hom_cubicle';
  const hit=(it,s)=>{ const cs=cos(s.yaw),sn=sin(s.yaw),e=s.F.w/2-.04; return c.obbs(it).some(b=>{ const cy=cos(b.yaw||0),sy=sin(b.yaw||0);
    return [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]].some(([a,e])=>{ const dx=b.x+a*b.hx*cy+e*b.hz*sy-s.x,dz=b.z-a*b.hx*sy+e*b.hz*cy-s.z; return abs(dx*cs-dz*sn)<e&&abs(dx*sn+dz*cs)<e; }); }); };
  const clips=s=>c.items.some(it=>wet(it)&&hit(it,s));
  c.rooms.forEach((r,room)=>{ const its=c.items.filter(it=>inR(it,r)&&FIX.includes(it.kind)),sh=its.filter(shw);
    const bad=sh.some(clips)||/shower|bath/.test(r.name||'')&&!its.some(it=>shw(it)||it.kind==='bath')&&its.some(it=>it.kind==='toilet')&&its.some(it=>it.kind==='basin');
    if(!bad) return; const keep=its.map(it=>[it,it.kind,it.x,it.z,it.yaw,it.o]),us=c.uses.filter(u=>its.includes(u.it)),mir=c.items.filter(m=>m.kind==='mirror'&&inR(m,r)); for(const it of [...its,...mir]) c.drop(it);
    // (dropping the pieces takes their uses with them; they go back afterwards, at wherever the pieces now are)
    const g=HOM.layBath(c,room,{shower:!its.some(it=>it.kind==='bath')}); c.uses.push(...us);
    if(!g||!g.w.basin){ if(g) for(const it of c.items.slice(g.n0)) c.drop(it); for(const [it,k,x,z,yaw,o] of keep){ const q=c.put(k,x,z,yaw,o); moved.set(it,q); for(const u of us) if(u.it===it) u.it=q; if(k==='basin'&&mir.length) VL.above(c,q,'mirror',1.15,{w:.5,h:.6}); } c.ver++;
      // nothing better goes in: the loo or the basin standing in the glass is moved on its own, along the walls, to the first place clear of it
      const S2=c.items.filter(q=>shw(q)&&inR(q,r));
      for(const it of c.items.filter(q=>wet(q)&&inR(q,r)&&S2.some(s=>hit(q,s)))){ const u2=c.uses.filter(u=>u.it===it),mi=it.kind==='basin'?c.items.filter(m=>m.kind==='mirror'&&inR(m,r)):[],[k,x,z,yaw,o]=[it.kind,it.x,it.z,it.yaw,it.o];
        for(const q of [it,...mi]) c.drop(q); let q=null;
        for(const sd of ['back','front','left','right']){ for(const t of [.15,.3,.5,.7,.85]){ const p=c.fit(k,room,sd,t,{...o}); if(p&&!S2.some(s=>hit(p,s))){ q=p; break; } if(p) c.drop(p); } if(q) break; }
        if(!q) q=c.put(k,x,z,yaw,o); for(const [a,b] of moved) if(b===it) moved.set(a,q); for(const u of u2){ if(q.x!==x||q.z!==z){ const [ux,uz]=VL.front(c,q,.45); u.x=ux; u.z=uz; } u.it=q; } c.uses.push(...u2);
        if(mi.length) VL.above(c,q,'mirror',1.15,{w:.5,h:.6}); c.ver++; }
      return; }
    const nw={shower:g.tub,hom_shower:g.tub,hom_cubicle:g.tub,bath:g.tub,toilet:g.w.toilet,basin:g.w.basin,hom_wet:g.tub}; VL.above(c,g.w.basin,'mirror',1.15,{w:.5,h:.6});
    for(const [it,k] of keep) moved.set(it,nw[k]); for(const u of us){ const q=nw[u.it.kind]||g.w.basin,[x,z]=VL.front(c,q,.45); u.x=x; u.z=z; u.it=q; } c.ver++; });
  return moved; };
// the same lines started at a different one (two flats on a floor should not open their fridges on the same joke)
HOM.rot=(a,k)=>a.map((_,i)=>a[(i+(k>>>0))%a.length]);
// what 'Wash your face' says, by kind of home (the toolkit's own lines are about a shower curtain, and every shower here is glass)
HOM.WASH={house:['You splash your face. Four toothbrushes in a mug, and a fifth, mysteriously, on the windowsill.','The mirror cabinet holds plasters in every size of knee.','You wash your face with soap shaped like a fish. The children chose it. The fish is losing.'],
  villa:['Two basins, his and hers. You use the one with fewer bottles round it.','The tap senses your hands and gives you water at exactly the temperature somebody rich decided on.','You dry your face on a towel so thick it could stop a bullet.'],
  apartments:['The tap is one sleek lever that does everything but tell you which way is hot.','A single toothbrush, an electric one, charging like a small important car.','You splash your face. The mirror lights up on its own and shows you more of yourself than you wanted.'],
  guesthouse:['Two little soaps in paper, a sign about towels and a tap marked “HOT” that has never once been hot.','You wash your face. The water arrives warm, then thinks better of it.','A notice above the basin: “Please do not wash shellfish in the basin.” Somebody once did.'],
  home:['Your own basin, your own toothbrush, your own crack in the mirror. Home.','The cold tap runs cold; the hot tap runs cold more slowly. You splash your face. Bracing.','You look at yourself in the mirror for a while. You’ve looked worse. Not recently.'],
  flats:['You splash your face. The mirror cabinet swings open on its own, as it has since about 1994.','A bar of soap with a crack running through it, like the bathroom ceiling.','The hot tap knocks twice before it commits. You splash your face anyway.']};
HOM.lookAt=(c,it,dx,label,lines,o={})=>{ if(!it) return null; const [x,z]=HOM.at(c,it,dx,o.d??.45); return VL.look(c,x,z,label,lines,{it,...o}); };
// the same from the farthest of these distances out where somebody can stand (a painting seen from across the room)
HOM.lookFree=(c,it,label,lines,ds=[1.2,.9,.6],o={})=>{ if(!it) return null; for(const d of ds){ const [x,z]=HOM.at(c,it,0,d); if(c.canStand(x,z,.25)) return VL.look(c,x,z,label,lines,{it,...o}); } return HOM.lookAt(c,it,0,label,lines,{...o,d:.45}); };
// a big picture on the first wall of these rooms that will take one, the larger size first. Returns it or null
HOM.art=(c,rooms,frame,sizes=[[1.3,.8],[1.0,.65]])=>{ for(const [w,h] of sizes) for(const r of rooms){ if(r===undefined||r===null) continue; for(const sd of ['back','left','right']) for(const t of [.5,.3,.7]){ const a=c.hang('picture',r,sd,t,1.45,{w,h,frame}); if(a) return a; } } return null; };
// make a cup of tea: a small heal, and not too often
HOM.tea=(c,x,z,o={})=>{ let last=-99; return c.use(x,z,{label:o.label||'Make a cup of tea',it:o.it,r:o.r??1.2,act(){ if(GAME.t-last<25){ UI.say('',pick(o.wait||HOM.SAY.teaWait,R),2800); return; } last=GAME.t; sfx.click(); const got=VL.freeHeal(o.hp??8); if(got>0) UI.toast(`+${got} health`); UI.say('',pick(o.lines||HOM.SAY.tea,R),3600); }}); };

// ================================================================ a family terrace: VEN.house (two floors, the stairs at the back)
HOM.SUR=['Pickering','Mossop','Threlfall','Ackroyd','Duckett','Pennock','Copley','Gristwood','Ormerod','Tranter','Bottomley','Fairhurst','Lumb','Sowerby','Clegg','Henshaw','Bramwell','Nuttall','Kettlewell','Haworth','Royle','Entwistle','Pilling','Scaife'];
HOM.MEN=['Dave','Gary','Keith','Neil','Martin','Steve','Graham','Phil','Colin','Ian','Trevor','Barry'];
HOM.WOMEN=['Sandra','Julie','Karen','Tracey','Debbie','Lorraine','Wendy','Joanne','Mandy','Lesley','Janet','Elaine'];
HOM.KID=[['Alfie',1],['Maisie',0],['Kyle',1],['Poppy',0],['Jack',1],['Ruby',0],['Liam',1],['Tilly',0],['Callum',1],['Freya',0],['Harvey',1],['Daisy',0],['Owen',1],['Megan',0],['Ellis',1],['Nell',0],['Dylan',1],['Courtney',0]];

// the family in a building, the same on every floor and every visit: one or two grown-ups, up to three children, maybe a
// baby, maybe a grandparent who comes round in the day, and what sort of household it is
HOM.fam=c=>{ const r=mulberry(((c.seed|0)^0x5eed1)>>>0),P=a=>a[floor(r()*a.length)],sur=P(HOM.SUR),k=r(),F={sur,ad:[],kids:[],baby:null,gran:null};
  const ads=k<.6?[['Mr',0],['Mrs',1]]:k<.72?[['Ms',1],['Mr',0,P(HOM.SUR)]]:k<.87?[['Mrs',1]]:[['Mr',0]];
  ads.forEach(([t,fem,s],i)=>F.ad.push({fem:!!fem,first:P(fem?HOM.WOMEN:HOM.MEN),role:`${t} ${s||sur}`,seed:(c.seed*31+i*977+1)>>>0}));
  const nk=F.ad.length>1?P([0,1,1,2,2,2,3]):P([0,1,1,2]),used=new Set();
  for(let i=0;i<nk;i++){ let q=P(HOM.KID); for(let j=0;j<8&&used.has(q[0]);j++) q=P(HOM.KID); used.add(q[0]); F.kids.push({kid:true,boy:!!q[1],first:q[0],role:q[0],age:4+floor(r()*12),seed:(c.seed*17+i*7919+3)>>>0}); }
  F.kids.sort((a,b)=>b.age-a.age);
  if(F.ad.length>1&&nk<3&&r()<.15) F.baby={baby:true,first:'the baby',role:'Baby',seed:(c.seed*13+5)>>>0};
  if(r()<.32){ const g=P(['Gran','Nana','Grandad','Grandpa']); F.gran={old:true,fem:g==='Gran'||g==='Nana',first:g,role:g,seed:(c.seed*7+11)>>>0}; }
  F.yrs=6+floor(r()*30); F.uni=P([0x2b3a67,0x6e1f2b,0x2f5a3a,0x4a4a52,0x7a5a2a]); F.shift=F.ad.length>1&&r()<.2; F.wfh=r()<.35; F.piano=r()<.3; F.best=r()<.35;
  F.ad.forEach((a,i)=>{ a.pt=F.ad[1-i]?.first; }); return F; };

// how somebody looks today: their own face and hair always; o.jamas (bed), o.uni (school uniform: its colour)
HOM.dress=(p,o={})=>{ const r=mulberry((p.seed^0x9e37)>>>0),P=a=>a[floor(r()*a.length)],hair=p.old?(p.fem?'bun':'hairS'):p.kid?(p.boy?'hairS':P(['hairL','bun'])):p.fem?P(['hairL','bun','hairL']):'hairS',
    s=p.baby?.4:p.kid?min(1,.6+p.age*.026):p.old?.9:.93+r()*.1,J=P([0x8a9ab0,0x9fc9b5,0xc99aa8,0x6a7a9a,0xd9c3a0]);
  if(p.baby) return HOM.look(p.seed,{s,top:0xf2efe6,bot:0xf2efe6,shoe:0xf2efe6,acc:0xf2efe6,wear:['trouser','sleeve','hairS']});
  if(o.jamas) return HOM.look(p.seed,{old:p.old,s,top:J,bot:J,shoe:0x3d4d6a,acc:J,wear:['trouser','sleeve',hair]});
  if(o.uni&&p.kid) return HOM.look(p.seed,{s,top:o.uni,bot:0x34363c,shoe:0x1b1817,acc:o.uni,wear:[p.boy?'trouser':P(['skirt','trouser']),'sleeve',hair]});
  const wear=p.kid?[p.boy?'trouser':P(['skirt','trouser']),hair]:p.old?[p.fem?'skirt':'trouser','sleeve',hair,...(p.fem?[]:['jacket'])]:[p.fem?P(['skirt','trouser']):'trouser','sleeve',hair,...(r()<.3?['jacket']:[])];
  return HOM.look(p.seed,{old:p.old,s,wear}); };

// the look of a house, the same on both floors: an era, its floors and walls, the wood, the kitchen, the sofa
HOM.style=c=>{ const r=mulberry(((c.seed|0)^0x5711e)>>>0),P=a=>a[floor(r()*a.length)],t=floor(r()*4);
  const S=t===0?{hallF:P(['checker','plank']),hallW:P(['oxblood','rose','butter']),liveF:P(['carpet','greencarpet','carpet']),liveW:P(['rose','butter','sage','ochre']),kitF:P(['lino','checker']),kitW:P(['butter','mint','cream']),dineW:P(['oxblood','sage','rose']),landF:'carpet',bedF:P(['carpet','greencarpet']),bedW:['rose','sky','butter','sage','mint'],wood:FM.dark,units:0xe8dcc0,top:FM.wood,sofa:P([FM.green,FM.rose,FM.mustard,FM.leather]),arm:P([FM.leather,FM.green]),fireCol:FM.white,rug:P([0x7a3f3a,0x4a5a3a,0x8a6a3a]),cloth:0xe9e2d4,seat:P([0x7a2f2a,0x4a5a3a])}
   :t===1?{hallF:P(['oak','bigtile']),hallW:P(['white','grey']),liveF:'oak',liveW:P(['white','grey','sky','sage']),kitF:P(['bigtile','tile']),kitW:'white',dineW:P(['grey','navy','sage']),landF:P(['greycarpet','oak']),bedF:P(['greycarpet','oak']),bedW:['white','grey','sky','sage','slate'],wood:FM.oak,units:P([FM.white,0x2f4a5a,0x6d7f4a,FM.dgrey]),top:P([FM.granite,FM.marble,FM.oak]),sofa:P([FM.grey,FM.navy,FM.teal,FM.mustard]),arm:P([FM.mustard,FM.teal,FM.grey]),fireCol:0x3a3633,rug:P([0xbfb6a6,0x8a8f96,0xd9d3c6]),seat:FM.grey}
   :t===2?{hallF:P(['plank','tile']),hallW:P(['cream','plaster','sage']),liveF:P(['plank','carpet']),liveW:P(['cream','ochre','sage','butter']),kitF:P(['tile','plank']),kitW:P(['cream','butter','sage']),dineW:P(['ochre','sage','cream']),landF:P(['carpet','plank']),bedF:P(['carpet','plank']),bedW:['cream','sage','butter','sky','rose'],wood:FM.pine,units:P([0xe9e2cf,FM.pine,0x9cb8b0]),top:P([FM.wood,FM.oak]),sofa:P([FM.navy,FM.olive,FM.plum,FM.rose]),arm:P([FM.green,FM.mustard]),fireCol:0xe9e2cf,rug:P([0x8a5a3a,0x5a6a7a,0x9a4a3a]),seat:P([0x5a6a7a,0x9a4a3a])}
   :{hallF:P(['tile','terrazzo']),hallW:P(['teal','mint','sky']),liveF:P(['bluecarpet','carpet']),liveW:P(['ochre','teal','plum','butter']),kitF:P(['lino','checker']),kitW:P(['mint','sky','butter']),dineW:P(['plum','teal','ochre']),landF:P(['bluecarpet','carpet']),bedF:P(['bluecarpet','carpet','greencarpet']),bedW:['plum','sky','mint','ochre','butter'],wood:FM.walnut,units:P([0xd9a62e,0x9cc9c0,0xe9e2cf,0xc2452a]),top:P([FM.wood,FM.white]),sofa:P([FM.orange,FM.mustard,FM.teal,FM.olive]),arm:P([FM.orange,FM.mustard,FM.leather]),fireCol:0xc9a27a,rug:P([0xc2752a,0x5a7a6a,0x8a3f4a]),seat:P([0xc2752a,0x2f6f73])};
  const kw=['sky','mint','butter','rose','teal','sage']; S.kidW=kw.map(w=>[w,r()]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]); S.cover=P([0x3f5d7a,0x8a3f4a,0x5d7a4a,0xc99a2e,0xd9c3a0,0x6a7f8a]); S.era=t; return S; };

// ---------------------------------------------------------------- what the family say
Object.assign(HOM.SAY,{
  adult:(F,p)=>{ const K=F.kids,k0=K[0]?.first,k1=K[1]?.first,pt=p.pt; return ['Shoes off. I don’t care who you are. I made the man from the council take his shoes off.','If you’re selling something, we’ve got one. If you’re collecting for something, we gave at the door.',
    `We’ve been in this house ${F.yrs} years. The stairs have creaked for every one of them.`,'The wallpaper was here when we came. We’ve decided it’s a feature.','Next door have had an extension. We’ve had an opinion about it.','The volcano rumbled at four this morning. The whole street put the kettle on.','You’ll have to excuse the mess. We’ve been excusing it since about 2011.',
    ...(pt?[`${pt} says the boiler is “fine”. ${pt} said that about the car.`,`${pt} is in charge of the bins. It’s been a difficult year.`]:K.length?['It’s just me and the kids. I’ve been outnumbered for years. I’ve made my peace with it.']:['It’s just me. I can put the toilet roll on whichever way I like. Some days I put it on both ways, just because I can.']),
    ...(k0?[`${k0} has drawn on the wall again. A very good likeness of the volcano. That is not the point.`,`If you see ${k0}’s other shoe, it’s been missing since Easter.`]:['No children. Just us and a fern. The fern is doing very well, thank you.']),
    ...(k1?[`${k0} and ${k1} aren’t speaking. Nobody knows why, least of all ${k0} and ${k1}.`]:[]),...(F.gran?[`${F.gran.first} comes round most days “to help”. ${F.gran.fem?'She':'He'} has helped us out of two packets of biscuits so far.`]:[])]; },
  morning:F=>[F.kids[0]?`Has anybody seen ${F.kids[0].first}’s PE kit? It’s Tuesday. It is always Tuesday when it goes missing.`:'Breakfast is coffee, then more coffee, then a sort of brave face.','Breakfast is cereal, toast or nothing. Nothing is very popular.','We leave at twenty past. We have left at twenty past once. It was beautiful.'],
  day:F=>[F.kids.length?'It’s ever so quiet with the kids at school. I can hear the fridge thinking.':'Quiet, isn’t it? We like quiet. We’ve had it framed.','I was going to clean the windows. Then I looked at the windows, and they looked at me.',F.wfh?'I’m working from home. Home is not working. We are working on it.':'I’m on a day off. I’ve spent it waiting in for a man who said “between eight and six”.'],
  after:F=>[F.kids[0]?`${F.kids[0].first}, homework! I say that every day. It works about as often as the volcano erupts.`:'The afternoon. Too late for lunch, too early for tea. The no man’s land of biscuits.','Tea will be at six. It’s fish fingers. It was going to be a lasagne. Life happened.'],
  dinner:['Sit down, sit down. There’s plenty. There’s always plenty, because nobody eats the peas.','Dinner’s at six. Dinner has been at six since nineteen eighty-something. Six is a way of life.','Elbows. Elbows! Thank you.'],
  evening:F=>{ const y=F.kids.filter(k=>k.age<10); return ['Something’s on the telly. Nobody knows what. We’re watching it anyway.',y.length?`Bed by eight for ${y[0].first}. Bed by whenever for us, which is half past nine.`:'We’re having a quiet night in. We have a lot of those. We’re very good at them.','The remote control is down the side of the sofa. It is always down the side of the sofa. The sofa wants it.']; },
  cook:['Don’t lift the lid. It’s at a delicate stage. It’s been at a delicate stage for an hour.','Stay for tea if you like. There’s plenty, because nobody eats the peas.','It’s fish. Everything on this island is fish. Even the custard tastes faintly of the sea.','Pass me the… no. The other one. The other other one. Never mind.'],
  insomnia:p=>['Can’t sleep. The house makes noises. I make noises back.',`Don’t tell ${p.pt||'anyone'} I’m eating the trifle. The trifle is counted.`,'Three in the morning and the gulls are already arguing.','Warm milk. It never works. I keep trying.','If you’re a burglar, the telly’s rented and the silver is plate. Mind the step on your way out.','I keep thinking I’ve left the gas on. We haven’t got gas.'],
  shift:['I work nights. This is my night. Please leave my night alone.','Is that the postman? Tell him we know about the parcel.','Unless the volcano is actually going, I am not getting up.','Draw the curtains on your way out. Then draw them again. Properly.'],
  kid:(F,p)=>{ const sib=F.kids.find(k=>k!==p)?.first; return ['Are you a burglar? Burglars don’t knock. Did you knock? I didn’t hear you knock.','I’m not allowed to talk to strangers. This is me not talking to you.','I’ve got a wobbly tooth. Do you want to see? You can’t. I swallowed it.','When I grow up I’m going to drive the ferry. Or be a volcano.',
    sib?`${sib} has got more chips than me. I counted. Twice.`:'I’m an only child. All the chips are mine. All of them.','I did a drawing of you. It’s going on the fridge. It’s mostly teeth.','Do you want to see my rock collection? It’s a rock.','What’s grey and goes boom? The volcano. That’s the joke. It’s funnier when the volcano tells it.']; },
  teen:['Can you knock? Oh. You did. Can you knock louder next time, so I can ignore it properly.','I’m not being moody. This is just my face.','Everyone at school has got a scooter. Everyone. Except me and a boy called Gordon.','I spend a normal amount of time in my room. My room agrees.','When I leave school I’m going to the mainland. Or Millrow. Somewhere with a bit of life.','I’m doing my homework. It just looks like lying down.'],
  sick:['I’m off school. I’m very ill. I could probably manage some ice cream.','I had a temperature this morning. Now I’ve got a temperature and nothing on the telly.','Is it home time yet? For everyone else, I mean.','I’m not allowed out of bed. I’m allowed a bucket. It’s not the same.'],
  kidDesk:['Do you know what seven eights are? Nobody in this house does.','It’s a project on the volcano. I’ve put that it’s big and hot. I’m waiting to see if that’s enough.','I’m nearly finished. I’ve done the date and underlined it.','Homework is when school follows you home and sits on your chest.'],
  kidBreakfast:['I’m having the cereal with the toy in. Eleven boxes and I’ve still not got the toy.','Can we have pancakes? It’s not Pancake Day. It could be, if we believed.','I’m not hungry. I’ll be hungry at exactly ten past nine, in maths.'],
  gran:F=>['I’ve come round to look after the house. The house is looking after me.','In my day the volcano was a proper volcano. Ash on your cornflakes every morning.','I’ve brought a cake. Don’t tell them it’s from the shop.','Sit down, you look peaky. Everybody looks peaky these days. It’s the sulphur.','I wasn’t asleep. I was listening with my eyes shut. It’s more efficient.',
    F.kids[0]?`${F.kids[0].first} is going to be a doctor. Or a dinosaur. It changes on a Wednesday.`:`They’ve no children, you know. I’ve stopped asking. I’ve started hinting.`],
  baby:['(The baby looks at you as if you owe it money.)','(A small fist waves. It may be a greeting. It may be a threat.)','(The baby says something that sounds a lot like “no”.)','(The baby is asleep, and snoring like a very small ferry.)'],
  books:['A row of thrillers with the endings folded down, so nobody has to sit through the middle.','A dictionary with the rude words underlined. In pencil, so they can be rubbed out before Gran visits.','“Tide Tables, 1994”. Still consulted. The tides have not been told.','A photo album labelled “HOLIDAYS”. Inside: one holiday, very thoroughly.'],
  china:['The good china. It has been used once, in 1987, for a vicar.','A cabinet of little china animals. A shepherdess has lost her sheep and, by the look of it, her head.','Six crystal glasses for “occasions”. The occasion has not yet arisen.','A gravy boat shaped like a swan. It has never seen gravy. It is saving itself.'],
  best:['Nobody sits in the front room. The front room is for best. Best has not happened yet.','The sofa still has the plastic on. It squeaks at you, disapprovingly.','A clock that chimes every quarter of an hour, so you never forget how long you’ve been in the front room.'],
  washer:['The washing machine is on spin. The whole house is on spin.','A sock has lived in the drum since the spring. It has become part of the machine.','A sign on the lid: “NO TRAINERS. YOU KNOW WHO YOU ARE.”'],
  loo:['A book of island facts, kept by the loo. Fact one: somebody is always waiting for the loo.','A calendar from 2014. Nobody has the heart to take it down; July was a lovely gull.','A spare toilet roll wearing a knitted lady in a crinoline. She has seen things.'],
  bills:['A pile of bills, sorted into “now”, “soon” and “never”. “Never” is the biggest.','A calculator, a pencil, and a sigh you can almost see.','A letter from the council about a wheelie bin. It is the fourth. They are escalating.'],
  train:['A wooden railway laid out in a loop. Somebody has parked the ferry on the line. Delays are expected.','The train has come off the rails onto the carpet. No injuries. It was only going round.'],
  piano:['You play “Chopsticks”. It is the only thing anybody in this house can play.','Middle C sticks. Somebody has been practising very hard on middle C.','You try a scale. The piano tries a different one.','The piano is out of tune in an interesting direction.'],
  darts:['Treble twenty! No: single one, the one next to the twenty, which is a cruel design.','Three darts. One hits the board, one hits the wall, and nobody will ever ask about the third.','The scores chalked beside the board go back to 1996. Grandad is still winning.'],
  pool:['The table slopes gently towards the window. The family call it “local knowledge”.','A cue with no tip, a cue with no end, and a cue that is mostly tape.','The black ball is a satsuma. The real one went down the drain in 2009.'],
  records:['You put a record on. It is brass bands. It is always brass bands.','The needle finds the groove, then the crackle, then, eventually, a trumpet.','“Sea Shanties for Lovers”. It is exactly as you fear.'],
  globe:['You spin the globe. It stops on the sea. It nearly always stops on the sea; there is a lot of it.','The island is on the globe as a speck. Somebody has ringed it in biro and written “US”.','Half the countries on this globe have changed their names. The globe has not been told.'],
  dresser:['A jewellery box that plays a tune when it opens. Half a tune. It gave up in about 1990.','Perfume called “Evening in Paris”. It has been evening in this bedroom for thirty years.','Hairbrushes, cufflinks, and a lighthouse made of shells.'],
  boxes:['Boxes marked “XMAS”, “XMAS 2” and “DO NOT THROW OUT (WHY?)”.','School reports going back to 1983. “Could try harder”, every year, in four different hands.','A foot spa in its box, a bread maker in its box, and the box the telly came in, kept in case the telly wants to go back.'],
});
// a person's lines for what they are doing now (the shared ones rotated so no two people open the same way)
HOM.lines=(F,p,act,c)=>{ const rot=(a,s)=>{ const k=a.length?(s>>>0)%a.length:0; return a.slice(k).concat(a.slice(0,k)); },h=c.hour,ph=h<6.5||h>=22.5?'night':h<8.75?'morning':h<15.5?'day':h<18.5?'after':h<19.5?'dinner':'evening',S=HOM.SAY;
  if(p.baby) return S.baby; if(p.old) return rot(S.gran(F),p.seed);
  if(p.kid){ if(act==='bed') return S.kidAsleep; if(act==='sick') return S.sick; return [...(act==='desk'?S.kidDesk:act==='table'&&ph==='morning'?S.kidBreakfast:[]),...rot(p.age>=13?S.teen:S.kid(F,p),p.seed)]; }
  if(act==='bed') return [...S.sleepy,p.pt?`${p.pt}? Is that you? It had better be you.`:'Whoever you are, there’s nothing worth taking. I’ve looked.'];
  if(act==='shift') return S.shift; if(act==='insomnia') return S.insomnia(p);
  return [...(act==='cook'?S.cook:[]),...(ph==='morning'?S.morning(F):ph==='day'?S.day(F):ph==='after'?S.after(F):ph==='dinner'?S.dinner:S.evening(F)),...rot(S.adult(F,p),p.seed)]; };

// ---------------------------------------------------------------- who is where, by the hour (the same answer on both floors)
// [{p, f: floor, act, uni, jamas}]: acts downstairs cook kettle table dine sofa arm toys hall insomnia; upstairs bed cot sick shift late lie desk iron basin dress
HOM.sched=(c,F)=>{ const h=c.hour,r=mulberry(((c.seed|0)*7+floor(h)*131+((GAME.day|0)*977))>>>0),A=F.ad,K=F.kids,out=[],add=(p,f,act,o={})=>out.push({p,f,act,...o}),uni=F.uni;
  if(h<6.5||h>=22.5){ const ins=r()<.4?A[floor(r()*A.length)]:null; A.forEach(a=>a===ins?add(a,0,'insomnia',{jamas:1}):add(a,1,'bed')); K.forEach(k=>add(k,1,'bed')); if(F.baby) add(F.baby,1,'cot'); return out; }
  if(F.baby) add(F.baby,1,'cot');
  if(h<8.75){ add(A[0],0,'cook'); if(A[1]){ const u=r(); add(A[1],u<.55?0:1,u<.55?'table':u<.8?'basin':'dress'); }
    K.forEach(k=>{ if(k.age>=13&&r()<.4) add(k,1,'late',{jamas:1}); else add(k,0,'table',{uni}); }); return out; }
  if(h<15.5){ const sick=K.length&&r()<.15?K[floor(r()*K.length)]:null; if(sick) add(sick,1,'sick',{jamas:1}); if(F.shift&&A[1]) add(A[1],1,'shift',{jamas:1});
    if(r()<.78){ const u=r(); add(A[0],u<.3?1:0,u<.3?(F.wfh?'desk':'iron'):u<.55?'cook':u<.8?'table':'sofa'); } if(F.gran) add(F.gran,0,'arm'); return out; }
  if(h<18.5){ add(A[0],0,'cook'); if(A[1]&&h>=17) add(A[1],0,h<17.6?'hall':'sofa'); else if(A[1]&&F.shift) add(A[1],1,'shift',{jamas:1});
    K.forEach(k=>{ const u=r(); if(k.age<9) add(k,0,u<.5?'toys':'sofa',{uni:h<17&&uni}); else if(u<.55) add(k,1,'desk',{uni:h<17&&uni}); else add(k,0,'sofa',{uni:h<17&&uni}); });
    if(F.gran&&h<17.5) add(F.gran,0,'arm'); return out; }
  if(h<19.5){ A.forEach(a=>add(a,0,'dine')); K.forEach(k=>add(k,0,'dine')); if(F.gran&&r()<.5) add(F.gran,0,'dine'); return out; }
  A.forEach((a,i)=>add(a,0,i===0||r()<.6?'sofa':'kettle'));
  K.forEach(k=>{ if(k.age<9&&h>=20) add(k,1,'bed',{jamas:1}); else if(k.age>=13) add(k,1,r()<.5?'lie':'desk'); else add(k,0,r()<.5?'sofa':'toys'); });
  return out; };

// a free place to stand in a room that you can surely get to: near one of its doorways first, else anywhere in it
HOM.spot=(c,room)=>{ const r=c.R(room); if(!r) return null; const e=.05;
  for(const d of c.doorways()){ if(d.k.a!==room&&d.k.b!==room) continue; const s=d.hor?(abs(r.z0-d.L)<e?1:-1):(abs(r.x0-d.L)<e?1:-1);
    for(const [a,b] of [[0,1.0],[.6,1.0],[-.6,1.0],[0,1.35],[.8,1.3],[-.8,1.3],[0,1.7]]){ const x=d.hor?d.at+a:d.L+s*b,z=d.hor?d.L+s*b:d.at+a;
      if(x>r.x0+.32&&x<r.x1-.32&&z>r.z0+.32&&z<r.z1-.32&&c.canStand(x,z)) return [x,z]; } }
  return VL.spot(c,room); };
// put one of the family where the hour says: R holds this floor's pieces (sofa, arm, tables, units, toys...; bedOf / deskOf for upstairs)
HOM.free=(it,i=0)=>!!(it&&it.seats&&it.seats[i]&&!(it.taken&&it.taken.has(i)));
HOM.seatIn=(c,list,o)=>{ for(const it of list) if(it&&it.seats) for(let i=0;i<it.seats.length;i++) if(HOM.free(it,i)) return c.sit(it,i,o); return null; };
HOM.put=(c,R,F,e)=>{ const p=e.p,act=e.act,asleep=act==='bed'||act==='shift'||act==='late',look=HOM.dress(p,{jamas:e.jamas||act==='bed',uni:e.uni}),
    o={role:p.role,label:p.baby?'Look at the baby':asleep&&!p.kid?`Wake ${p.role}`:`Talk to ${p.role}`,look,lines:HOM.lines(F,p,act==='late'?'bed':act,c)};
  const chairs=t=>t&&t.chairs||[],sit=list=>HOM.seatIn(c,list,o),stand=(it,d,dx,pose)=>{ const s=HOM.stand(c,it,d,dx); return s?c.npc({...o,x:s[0],z:s[1],yaw:s[2],pose:pose||'stand'}):null; };
  let n=null;
  switch(act){
    case 'cook': if(R.units) n=stand(R.units,.4,R.units.o.hob??0,'work')||stand(R.units,.4,(R.kdx||0)-.6,'work'); break;
    case 'kettle': if(R.units) n=stand(R.units,.4,(R.kdx||0)+.62)||stand(R.units,.4,(R.kdx||0)-.62); break;
    case 'insomnia': n=sit(chairs(R.ktable))||(R.units&&stand(R.units,.4,(R.kdx||0)+.62))||sit([R.sofa,R.arm]); break;
    case 'table': n=sit([...chairs(R.ktable),...chairs(R.dtable)])||sit([R.sofa,R.arm]); break;
    case 'dine': n=sit([...chairs(R.dtable),...chairs(R.ktable)])||sit([R.sofa,R.arm]); break;
    case 'sofa': n=sit([R.sofa,R.arm,R.sofa2]); break;
    case 'arm': n=sit([R.arm,R.sofa]); break;
    case 'toys': n=(R.toys&&(stand(R.toys,.42,0)||stand(R.toys,.42,.4)))||sit([R.sofa]); break;
    case 'hall': break;
    case 'bed': case 'shift': case 'late': case 'sick': case 'lie': { const b=R.bedOf&&R.bedOf(p); if(b&&b.top) n=HOM.sleeper(c,b.bed,{...o,top:true},0); else if(b&&(HOM.free(b.bed,0)||(b.bed.o.w??1)>1.2)) n=HOM.lie(c,R,b.bed,o); break; }
    case 'cot': if(HOM.free(R.crib,0)) n=c.sit(R.crib,0,o); break;
    case 'desk': { const d=R.deskOf&&R.deskOf(p); if(d&&HOM.free(d.chair,0)) n=c.sit(d.chair,0,o); break; }
    case 'iron': if(R.iron) n=stand(R.iron,.4,0,'work'); break;
    case 'basin': if(R.basin) n=stand(R.basin,.4,0,'work'); break;
    case 'dress': if(R.ward) n=stand(R.ward,.45,0); break;
  }
  if(!n&&act!=='cot'){ const room=R.roomFor?R.roomFor(act,p):R.main; const s=room!=null&&HOM.spot(c,room); if(s) n=c.npc({...o,x:s[0],z:s[1],yaw:c.rr(-PI,PI)}); }
  return n; };

// a desk with a chair pulled up to it, against a wall. Returns {desk, chair} or null
HOM.desk=(c,room,o={})=>{ const w=o.w||1.0,d=o.d||.55; for(const s of o.sides||['left','right','back','front']) for(const t of o.ts||[.5,.3,.7,.15,.85]){ const dk=c.fit('desk',room,s,t,{w,d,pc:o.pc||0,lamp:o.lamp??true,papers:o.papers??true,col:o.col,drawers:o.drawers,keep:o.keep});
    if(!dk) continue; const [x,z]=c.at(dk,0,d/2+.36),ch=c.tryPut(o.chair||'chair',x,z,dk.yaw+PI,{into:dk,col:o.chairCol}); if(ch) return {desk:dk,chair:ch}; c.drop(dk); } return null; };

// the other rooms downstairs, by what they are for. Returns the pieces people may sit on (and R.toys / R.piano when placed)
HOM.extra=(c,id,type,S,F,R)=>{ const r=c.R(id),area=(r.x1-r.x0)*(r.z1-r.z0),sit=[];
  const group=(n)=>{ const so=VL.wall(c,'sofa',id,['back','left','right','front'],{n,col:S.sofa},[.5,.35,.65]); if(!so) return null; const [tx,tz]=c.at(so,0,1.05); c.tryPut('coffeetable',tx,tz,so.yaw,{w:n*.38,into:so,col:S.wood}); c.put('rug',tx,tz,so.yaw,{w:n*.62+.9,d:1.8,col:S.rug});
    for(const sd of [1,-1]){ const [ax,az]=c.at(so,sd*(n*.31+.75),1.0),a=c.tryPut('armchair',ax,az,so.yaw-sd*1.25,{col:S.arm}); if(a){ sit.push(a); break; } } sit.push(so); return so; };
  if(type==='dining room'){ R.dtable=HOM.table(c,id,{w:area>13?1.6:1.3,d:.85,n:area>13?6:4,chair:'dining',col:S.wood,chairCol:S.wood,seat:S.seat,cloth:S.cloth}); }
  else if(type==='front room'){ R.sofa2=group(2); const fire=['left','right','back','front'].reduce((f,sd)=>f||(R.sofa2&&VL.sideOf(R.sofa2)===sd?null:c.fit('hom_fire',id,sd,.5,{col:S.fireCol,top:S.wood})),null);
    const ck=fire?null:c.hang('clock',id,'left',.5,1.9)||c.hang('clock',id,'right',.5,1.9); if(fire) HOM.lookAt(c,fire,0,'Look at the mantelpiece',HOM.SAY.best,{d:.4}); else if(ck) HOM.lookAt(c,ck,0,'Listen to the clock',HOM.SAY.best,{d:.5}); }
  else if(type==='playroom'){ R.toys=VL.wall(c,'hom_toys',id,['left','right','back','front'],{},[.2,.8,.5]); if(R.toys) HOM.lookAt(c,R.toys,0,'Look in the toy box',HOM.SAY.toys);
    const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2; if(c.fitsBox(cx,cz,.78,.52,0)){ c.put('hom_train',cx,cz,0,{}); VL.look(c,cx,cz+.62,'Look at the train set',HOM.SAY.train); }
    const t=area>9?VL.table(c,id,{w:.8,d:.6,n:2,chair:'stool',col:FM.pine,area:[r.x0,r.z0,(r.x0+r.x1)/2,r.z1]}):null; if(t) sit.push(...t.chairs); VL.corners(c,'armchair',id,{col:S.kidW?0x5d9a4a:S.arm},['bl','br']); }
  else if(type==='study'){ R.study=HOM.desk(c,id,{pc:1,w:1.3,d:.65,col:S.wood,chair:'officechair'}); if(R.study){ HOM.lookAt(c,R.study.desk,.35,'Look at the desk',HOM.SAY.bills,{d:.3}); sit.push(R.study.chair); }
    if(area>10){ const a=VL.corners(c,'armchair',id,{col:S.arm},['fl','fr','bl','br']); if(a) sit.push(a); const g=VL.corners(c,'globe',id,{opt:false},['br','bl','fr','fl']); if(g) HOM.lookAt(c,g,0,'Spin the globe',HOM.SAY.globe,{d:.3}); } }
  else if(type==='library'){ const bk=[]; for(const sd of ['back','left','right']) bk.push(...c.along('bookcase',id,sd,{gap:.04,max:3,pad:.3},{col:S.wood,goods:'books'})); if(bk.length) HOM.lookAt(c,bk[0],0,'Look at the books',HOM.SAY.books);
    for(const w of ['bl','br']){ const a=VL.corner(c,'armchair',id,w,{col:S.arm}); if(a) sit.push(a); } VL.rug(c,id,{col:S.rug}); }
  else if(type==='music room'){ const pi=VL.wall(c,'piano',id,['back','left','right','front'],{col:S.wood}); if(pi){ R.piano=pi; HOM.lookAt(c,pi,0,'Play the piano',HOM.SAY.piano,{sfx:'ping'}); }
    const rp=VL.wall(c,'hom_record',id,['left','right','back','front'],{col:S.wood},[.3,.7,.5]); if(rp) HOM.lookAt(c,rp,0,'Put a record on',HOM.SAY.records,{d:.35}); const a=VL.corners(c,'armchair',id,{col:S.arm},['fl','fr','bl','br']); if(a) sit.push(a); VL.rug(c,id,{col:S.rug}); }
  else if(type==='games room'){ const pt=VL.mid(c,'pooltable',id,r.x1-r.x0>=r.z1-r.z0?0:PI/2,{col:FM.felt}); if(pt) HOM.lookAt(c,pt,.6,'Look at the pool table',HOM.SAY.pool,{d:.35});
    const db=c.hang('dartboard',id,'left',.5,1.5)||c.hang('dartboard',id,'right',.5,1.5)||c.hang('dartboard',id,'back',.5,1.5); if(db) HOM.lookAt(c,db,0,'Throw some darts',HOM.SAY.darts,{d:1.6,sfx:'thump'});
    if(!pt) group(2); else { const a=VL.corners(c,'armchair',id,{col:S.arm},['fl','fr','bl','br']); if(a) sit.push(a); } }
  else { const so=group(2); if(so){ const tt=1-VL.tOf(c,id,VL.sideOf(so),so.x,so.z),tv=c.hang('tvwall',id,VL.opp[VL.sideOf(so)],tt,1.2,{w:1.0}); if(tv) HOM.lookAt(c,tv,0,'Watch the telly',HOM.SAY.telly); } VL.corners(c,'lamp',id); }
  return sit; };

// ---------------------------------------------------------------- the ground floor: the hall, the front room, the kitchen at the back
// In order: the rooms; the pieces people sit on; the family sitting where the hour puts them (so nothing after walls them off);
// the things to press E at; the rest of the furniture; the family standing.
HOM.SITS=new Set(['table','dine','sofa','arm','insomnia','desk','bed','shift','late','sick','lie','cot']);
HOM.house0=(c,F,S)=>{ const {x0,x1}=c,d=c.doors[0],E=HOM.sched(c,F).filter(e=>e.f===0),night=c.night,R={},ins=E.some(e=>e.act==='insomnia');
  // (after dark the rooms nobody is up in have the lights off, the hall keeping one on for whoever comes down)
  const lit=(kind,k,on)=>({kind,col:'warm',k:night&&!on?.3:k,sp:4.4});
  // does the street door get a hallway of its own (the rooms beside it wide enough), or open straight into the front room?
  const Z=HOM.zs(c,{ch:1.2,minF:2.4}); let entry=false;
  // (a room beside the hallway may be as narrow as 2 m, a box room: else the hallway swallows it and comes out as wide as a room)
  if(d&&Z.fd>=2.4){ const [a,b]=HOM.ab(c,d,{minW:2.0}),wl=a-x0,wr=x1-b; entry=wl>0&&wr>0?max(wl,wr)>=3.2:wl>0?wl>=3:wr>=3; }
  const P=HOM.plan(c,{door:entry,ch:1.2,minF:2.4,minW:2.0,hall:{name:'hall',floor:S.hallF,wall:S.hallW,light:{...lit('pendant',1.2,E.length),...(night&&!E.length?{k:.5}:{}),sp:5.5}},entry:{name:'hallway'}}); c.way();
  const mk=(r,name,o)=>c.room(r[0],r[1],r[2],r[3],{name,...o}),H=c.R(P.H);
  let kit=null,loo=null,util=null,dine=null,live=null; const rooms=[],X=[];
  // the rooms beyond kitchen, living room and dining room get a purpose: the front room kept for best, a playroom while the
  // children are small, a study; then (in the big houses) a library, a music room, a games room or a television snug
  const kidsY=F.kids.some(k=>k.age<11),cyc=['library','music room','games room','snug'],rot=(c.seed>>>0)%4,used=new Set(),ring=[...cyc.slice(rot),...cyc.slice(0,rot)];
  const XS={'dining room':[S.dineW,'pendant'],'playroom':[S.kidW[0],'panel'],'study':[S.liveW,'panel'],'library':[S.dineW,'pendant'],'music room':[S.liveW,'pendant'],'games room':[S.dineW,'panel'],'front room':[S.liveW,'pendant'],'snug':[S.liveW,'pendant']};
  const addX=(r,pref)=>{ let t='snug'; for(const q of [...(pref||[]),dine===null?'dining room':null,F.best?'front room':null,kidsY?'playroom':null,'study',...ring]) if(q&&!used.has(q)){ t=q; break; } used.add(t);
    const id=mk(r,t,{floor:S.liveF,wall:XS[t][0],light:lit(XS[t][1],1.2)}); if(t==='dining room') dine=id; X.push({id,t}); return id; };
  // the back: the kitchen; in a wide house a dining room and a playroom or study beside it; a loo (or a utility room) by the stairs
  for(const r of P.back){ const bw=HOM.W(r),wcw=bw>=5.4?1.75:0,rest=bw-wcw,n=rest<6.2?1:rest<10.2?2:3,xs=VL.widths(r[0],r[0]+rest,Array(n).fill(1)).map((x,i,a)=>i&&i<a.length-1?c.snapX(x,.45):x);
    kit=mk([xs[0],r[1],xs[1],r[3]],'kitchen',{floor:S.kitF,wall:S.kitW,light:lit('panel',1.35,ins)});
    if(n>1) addX([xs[1],r[1],xs[2],r[3]],['dining room']);
    if(n>2) addX([xs[2],r[1],xs[3],r[3]],[kidsY?'playroom':'study']);
    if(wcw){ const q=[r[0]+rest,r[1],r[2],r[3]],sh=min(q[2],H.x1)-max(q[0],H.x0);
      if(sh>=1.25&&HOM.D(q)>3.4){ const zz=q[3]-1.9; util=mk([q[0],q[1],q[2],zz],'utility room',{floor:'lino',wall:S.kitW,light:lit('tube',1.2)}); loo=mk([q[0],zz,q[2],q[3]],'downstairs loo',{floor:'tile',wall:'white',light:lit('bulb',1.15)}); }
      else if(sh>=1.25) loo=mk(q,'downstairs loo',{floor:'tile',wall:'white',light:lit('bulb',1.15)});
      else util=mk(q,'utility room',{floor:'lino',wall:S.kitW,light:lit('tube',1.2)}); } }
  // the front: the living room the biggest; a deep side room becomes a dining room and the room in front of it
  const fronts=[],addF=r=>{ if(HOM.W(r)>8.6) HOM.cutX(c,r,[.56,.44]).forEach(q=>fronts.push(q)); else fronts.push(r); };
  if(P.fl){ const fl=P.fl; if(HOM.D(fl)>=6.2&&HOM.W(fl)>=2.8&&dine===null){ const zz=fl[1]+HOM.D(fl)*.45; addX([fl[0],fl[1],fl[2],zz],['dining room']); addF([fl[0],zz,fl[2],fl[3]]); } else addF(fl); }
  if(P.fr) addF(P.fr); P.front.forEach(addF); fronts.sort((p,q)=>HOM.A(q)-HOM.A(p));
  if(fronts.length) live=mk(fronts[0],'living room',{floor:S.liveF,wall:S.liveW,light:lit('pendant',1.25)});
  else live=VL.dress(c,P.H,{name:'living room',floor:S.liveF,wall:S.liveW});
  for(const r of fronts.slice(1)) addX(r,HOM.W(r)<2.6?['study','library']:undefined);
  const best=X.find(x=>x.t==='front room')?.id??null,play=X.find(x=>x.t==='playroom')?.id??null,study=X.find(x=>x.t==='study')?.id??null,music=X.find(x=>x.t==='music room')?.id??null;
  rooms.push(kit,...X.map(x=>x.id),util,loo,live);
  const halls=[P.H,P.V].filter(x=>x!==null),left=HOM.connect(c,rooms,halls),all=[...halls,...rooms.filter(x=>x!==null)];
  for(const r of left){ const nb=all.find(q=>q!==r&&HOM.share(c,r,q)>=1.1); if(nb!==undefined) c.link(r,nb,{door:true,w:.8}); }
  R.main=live; R.roomFor=act=>act==='hall'?P.V??P.H:['cook','kettle','insomnia','table','dine'].includes(act)&&kit!==null?kit:live;
  // ---- the pieces people sit on: the kitchen and its table, the living room, the dining table, the front room's sofa, the study desk
  // (an island only where it leaves room for a table to eat at: a dining room, or a big kitchen)
  let K={units:null,fridge:null,table:null,kdx:0};
  if(kit!==null){ const kq=c.R(kit); K=HOM.kitchen(c,kit,{col:S.units,top:S.top,tcol:S.wood,n:dine!==null?2:min(4,max(2,F.ad.length+F.kids.length)),seat:S.seat,island:(S.era===1||S.era===2)&&(dine!==null||(kq.x1-kq.x0)*(kq.z1-kq.z0)>=24)}); R.units=K.units; R.ktable=K.table; R.kdx=K.kdx; }
  const L=HOM.living(c,live,{col:S.sofa,wood:S.wood,rug:S.rug,big:c.R(live).x1-c.R(live).x0>5,fireCol:S.fireCol,armCol:S.arm}); R.sofa=L.sofa; R.arm=L.arm;
  const sitX=[]; for(const x of X) sitX.push(...HOM.extra(c,x.id,x.t,S,F,R));
  // nowhere to eat yet (a galley kitchen, a dining room the table would not go in): a small table wherever it will go
  if(!R.ktable&&!R.dtable) for(const q of [kit,dine,live]) if(q!==null&&!R.ktable){ R.ktable=HOM.table(c,q,{w:1.0,d:.75,n:min(4,max(2,F.ad.length+F.kids.length)),chair:'dining',col:S.wood,seat:S.seat}); }
  // ---- the family, sitting
  for(const e of E) if(HOM.SITS.has(e.act)) HOM.put(c,R,F,e);
  VL.seats(c,[R.sofa,R.arm,...sitX,...(R.ktable?.chairs||[]),...(R.dtable?.chairs||[])]);
  // ---- things to press E at: the kettle, the fridge, the telly, the photos, the books, the toys, the good china, the piano...
  if(K.units){ const [tx,tz]=HOM.at(c,K.units,K.kdx,.45); HOM.tea(c,tx,tz,{it:K.units}); }
  if(K.fridge) HOM.lookAt(c,K.fridge,0,'Look at the fridge door',HOM.SAY.fridge);
  HOM.lookAt(c,L.tv,0,'Watch the telly',HOM.SAY.telly); if(L.fire) HOM.lookAt(c,L.fire,0,'Look at the photos',HOM.SAY.photos(F)); if(L.shelf) HOM.lookAt(c,L.shelf,0,'Look at the books',HOM.SAY.books);
  if(play===null&&F.kids.some(k=>k.age<10)){ R.toys=HOM.wallFree(c,'hom_toys',live,['left','right','back','front'],{},[.15,.85,.3,.7,.5]); if(R.toys) HOM.lookAt(c,R.toys,0,'Look in the toy box',HOM.SAY.toys); }
  const china=dine!==null?dine:best; if(china!==null){ const cab=VL.wall(c,'cabinet',china,['back','left','right','front'],{col:S.wood,goods:'jars'}); if(cab){ HOM.lookAt(c,cab,0,'Look at the good china',HOM.SAY.china); VL.above(c,cab,'picture',1.95,{w:.6,h:.4}); } }
  if(F.piano&&music===null){ const pr=best!==null?best:dine!==null?dine:live,pi=VL.wall(c,'piano',pr,['left','right','back','front'],{col:S.wood}); if(pi) HOM.lookAt(c,pi,0,'Play the piano',HOM.SAY.piano,{sfx:'ping'}); }
  if(loo!==null){ const w=VL.wc(c,loo,{lines:false}); if(w.toilet) HOM.lookAt(c,w.toilet,0,'Read the loo book',HOM.SAY.loo,{d:.25}); if(w.basin) HOM.lookAt(c,w.basin,0,'Wash your hands',HOM.rot(['A tiny basin, a tinier towel, and a soap shaped like a shell that nobody is allowed to use.','Guest towels folded into a fan. You dry your hands on your trousers rather than spoil it.','The tap is so close to the back of the basin that you wash one finger at a time.'],c.seed)); }
  let washer=null; if(util!==null) washer=VL.wall(c,'washer',util,['back','left','right','front'],{},[.5,.3,.7]); else if(K.units) for(const sd of [-1,1]){ const [x,z]=c.at(K.units,sd*(K.units.o.w/2+.33),0); washer=c.tryPut('washer',x,z,K.units.yaw,{}); if(washer) break; }
  if(washer) HOM.lookAt(c,washer,0,'Look at the washing machine',HOM.SAY.washer,{d:.35});
  // the hallway: the hall table and its mirror, coats and shoes by the door, a radiator, a runner
  const V=P.V!==null?P.V:entry?P.H:live,vr=c.R(V),corridor=V!==live;
  const ct=corridor?VL.wall(c,'hom_console',V,['left','right','back'],{w:vr.z1-vr.z0>3?1:.8},[.5,.4,.6,.3,.7]):null;
  if(ct){ HOM.lookAt(c,ct,0,'Look at the hall table',HOM.SAY.hallTable,{d:.35}); VL.above(c,ct,'mirror',1.15,{w:.5,h:.6}); }
  // (the photos where you can stand to look at them: not over the sofa, nor over somebody's chair)
  if(!L.fire) for(const [q,sd,t] of [[V,'left',.5],[V,'right',.5],[P.H,'back',.3],[P.H,'back',.7],[live,'left',.5],[live,'right',.5],[live,'left',.25],[live,'right',.75],[live,'back',.5],[live,'back',.2]]){
    const ph=c.hang('picture',q,sd,t,1.45,{w:q===live?.6:.5,h:q===live?.45:.4}); if(!ph) continue; const [x,z]=HOM.at(c,ph,0,.4);
    if(HOM.clear(c,x,z)){ HOM.lookAt(c,ph,0,'Look at the family photos',HOM.SAY.photos(F),{d:.4}); break; } c.drop(ph); }
  // ---- the rest of the furniture
  if(kit!==null){ VL.wall(c,'radiator',kit,['left','right','front','back'],{w:.7,keep:false},[.5,.3,.7]); c.hang('clock',kit,'left',.5,2.0)||c.hang('clock',kit,'right',.5,2.0); }
  if(dine!==null){ VL.wall(c,'radiator',dine,['left','right','back','front'],{w:.8,keep:false},[.5,.3,.7]); c.hang('picture',dine,'back',.5,1.45,{w:.8,h:.55}); }
  if(best!==null){ VL.corners(c,'plant',best,{},['fl','fr','bl','br']); VL.rug(c,best,{col:S.rug}); }
  if(play!==null) VL.wall(c,'bookcase',play,['left','right','back','front'],{col:FM.pine,goods:'books',w:.8,h:1.2},[.5,.25,.75]);
  if(study!==null){ VL.wall(c,'bookcase',study,['left','right','back','front'],{col:S.wood}); VL.wall(c,'filing',study,['left','right','back','front']); }
  for(const x of X){ if(x.t!=='dining room') VL.wall(c,'radiator',x.id,['left','right','back','front'],{w:.7,keep:false},[.5,.3,.7]);
    if(x.t==='snug'||x.t==='music room') VL.wall(c,'bookcase',x.id,['left','right','back','front'],{col:S.wood},[.5,.3,.7]);
    if(x.t==='games room') VL.wall(c,'hom_barcart',x.id,['left','right','back','front'],{},[.3,.7,.5]);
    if(x.t==='library'||x.t==='music room'||x.t==='snug') c.hang('picture',x.id,'front',.5,1.5,{w:.7,h:.5})||c.hang('picture',x.id,'left',.5,1.5,{w:.7,h:.5}); }
  if(util!==null){ VL.wall(c,'hom_airer',util,['left','right','back','front'],{},[.5,.3,.7]); VL.wall(c,'shelf',util,['left','right','back'],{w:.9,d:.35,h:1.6,goods:'cans'}); }
  if(corridor){ VL.corners(c,'coatrack',V,{},['fl','fr']); VL.wall(c,'hom_shoes',V,['left','right'],{keep:false},[.15,.85,.3,.7]); VL.wall(c,'radiator',V,['left','right'],{w:.7,keep:false},[.75,.25]);
    if(vr.x1-vr.x0<2.7) c.put('rug',(vr.x0+vr.x1)/2,(vr.z0+vr.z1)/2,0,{w:min(.9,vr.x1-vr.x0-.5),d:max(1,vr.z1-vr.z0-1.4),col:S.rug}); }
  else { VL.corners(c,'coatrack',live,{},['fl','fr']); VL.wall(c,'hom_shoes',live,['left','right'],{},[.12,.88]); }
  if(P.H!==live){ VL.wall(c,'radiator',P.H,['back','front'],{w:.7,keep:false},[.2,.4,.8]); c.hang('picture',P.H,'front',.75,1.5,{w:.5,h:.4}); }
  // ---- the family, standing
  for(const e of E) if(!HOM.SITS.has(e.act)) HOM.put(c,R,F,e);
};

// ---------------------------------------------------------------- upstairs: the landing, the bedrooms, the bathroom
HOM.house1=(c,F,S)=>{ const night=c.night,E=HOM.sched(c,F).filter(e=>e.f===1),R={};
  const P=HOM.plan(c,{door:false,ch:1.1,minF:2.0,hall:{name:'landing',floor:S.landF,wall:S.hallW,light:{kind:'bulb',col:'warm',k:night?.7:1.15,sp:5.5}},stair:{name:'stairs'}}); c.way();
  const beds=[],baths=[];
  for(const r of P.back){ const bw=HOM.W(r); if(bw<3.9) baths.push(r); else if(bw<7.6){ beds.push([r[0],r[1],r[2]-2.1,r[3]]); baths.push([r[2]-2.1,r[1],r[2],r[3]]); }
    else { const m=c.snapX(r[0]+(bw-2.3)/2,.45); beds.push([r[0],r[1],m,r[3]],[m,r[1],r[2]-2.3,r[3]]); baths.push([r[2]-2.3,r[1],r[2],r[3]]); } }
  for(const r of P.front){ const w=HOM.W(r),n=w<7.2?2:w<11.2?3:4; HOM.cutX(c,r,Array(n).fill(1)).forEach(q=>beds.push(q)); }
  const rs=beds.map(r=>({r,a:HOM.A(r)})).sort((p,q)=>q.a-p.a); if(!baths.length&&rs.length>1) baths.push(rs.pop().r);
  const K=F.kids,master=rs.shift(),avail=rs.length;
  const groups=K.length<=avail?K.map(k=>[k]):avail>0?[...K.slice(0,avail-1).map(k=>[k]),K.slice(avail-1)]:[]; groups.sort((p,q)=>q.length-p.length);
  const lit=()=>({kind:'pendant',col:'warm',k:night?.6:1.2,shade:0xe9dcc2,sp:4.4}),mk=(r,name,wall)=>c.room(r[0],r[1],r[2],r[3],{name,floor:S.bedF,wall,light:lit()});
  const mid=master?mk(master.r,'bedroom',S.bedW[0]):null,kidRooms=groups.map((g,i)=>mk(rs[i].r,g.length>1?'children’s room':`${g[0].first}’s room`,S.kidW[i%S.kidW.length]));
  // rooms nobody sleeps in every night: the study (working from home) or the spare room, then a guest room, then the box room
  const spare=rs.slice(groups.length).map((q,i)=>mk(q.r,[F.wfh?'study':'spare room','guest room','box room','spare room','box room'][i%5],S.bedW[(i+1)%S.bedW.length]));
  const bath=baths.map(r=>c.room(r[0],r[1],r[2],r[3],{name:'bathroom',floor:'tile',wall:'white',light:{kind:'panel',col:'neutral',k:night?.5:1.3,sp:4.4}}));
  const left=HOM.connect(c,[mid,...kidRooms,...spare,...bath],[P.H]),all=[P.H,mid,...kidRooms,...spare,...bath].filter(x=>x!==null);
  for(const r of left){ const nb=all.find(q=>q!==r&&HOM.share(c,r,q)>=1.1); if(nb!==undefined) c.link(r,nb,{door:true,w:.8}); }
  const bedOf=new Map(),deskOf=new Map(),roomOf=new Map(),freeBeds=[],desks=[],toyRooms=[];
  // ---- beds, desks, the cot, the bathroom
  if(mid!==null){ const B=HOM.bedroom(c,mid,{w:1.5,frame:S.wood,cover:S.cover,store:false}); F.ad.forEach((a,i)=>{ bedOf.set(a,{bed:B.bed,dx:F.ad.length>1?(i?.33:-.33):0}); roomOf.set(a,mid); }); freeBeds.push(B.bed);
    // (the cot clear of the way round the big bed: whoever sleeps on the far side must be reachable)
    if(F.baby){ const g=HOM.guard(c,HOM.bedSides(c,B.bed)); R.crib=VL.wall(c,'hom_crib',mid,['left','right','front','back'],{},[.3,.7,.5,.15,.85]); HOM.unguard(c,g); } }
  groups.forEach((g,i)=>{ const id=kidRooms[i],B=HOM.bedroom(c,id,{bunk:g.length>1,w:.95,frame:g.length>1?FM.pine:S.wood,cover:[0x3f7ab0,0xc2452a,0x5d9a4a,0xd9a62e,0x8a5ab0][(g[0].seed>>>3)%5],store:false});
    g.forEach((k,j)=>{ roomOf.set(k,id); if(j<2&&B.bed) bedOf.set(k,{bed:B.bed,top:j===1}); }); if(B.bed) freeBeds.push(B.bed);
    if(g.length>2){ const b2=VL.wall(c,'bed',id,['left','right','back','front'],{w:.9},[.5,.3,.7,.15,.85]); if(b2){ bedOf.set(g[2],{bed:b2}); freeBeds.push(b2); } }
    const ds=HOM.desk(c,id,{w:1.0,d:.55,col:FM.pine,chairCol:[0xc2452a,0x3f7ab0,0x5d9a4a][i%3]}); if(ds){ ds.kids=g; g.forEach(k=>deskOf.set(k,ds)); desks.push(ds); } if(g.some(k=>k.age<10)) toyRooms.push(id); });
  spare.forEach(id=>{ const r=c.R(id); if(r.name==='study'){ const ds=HOM.desk(c,id,{pc:1,w:1.3,d:.65,col:S.wood,chair:'officechair'}); if(ds){ F.ad.forEach(a=>deskOf.set(a,ds)); R.study=ds; } }
    else if((r.name==='spare room'||r.name==='guest room')&&min(r.x1-r.x0,r.z1-r.z0)>=(r.name==='guest room'?2.0:2.3)){ const B=HOM.bedroom(c,id,{w:r.name==='guest room'&&min(r.x1-r.x0,r.z1-r.z0)>=3.0?1.4:.95,frame:S.wood,cover:S.cover,store:false}); if(B.bed) freeBeds.push(B.bed); } });
  const tubs=[]; for(const b of bath){ const X=HOM.bath(c,b); if(!R.basin) R.basin=X.basin; if(X.tub&&X.tub.kind==='bath') tubs.push(X.tub); }
  R.main=P.H; R.bedOf=p=>bedOf.get(p); R.deskOf=p=>deskOf.get(p); R.roomFor=(act,p)=>roomOf.get(p)??P.H;
  // ---- the family lying and sitting, then the beds and chairs nobody is in
  for(const e of E) if(HOM.SITS.has(e.act)) HOM.put(c,R,F,e);
  VL.seats(c,[...freeBeds.filter(b=>b&&HOM.free(b,0)),...desks.map(d=>d.chair),R.study&&R.study.chair]);
  const guard=HOM.guard(c,freeBeds.concat([...bedOf.values()].map(b=>b.bed)).filter((b,i,a)=>b&&a.indexOf(b)===i).flatMap(b=>HOM.bedSides(c,b)));
  // ---- things to press E at: homework, toy boxes, the dressing table, the ironing, the bath
  desks.forEach((ds,i)=>{ const g=ds.kids||[],small=g.length&&g.every(k=>k.age<6),who=g.length===1?`${g[0].first}’s `:'the ';
    HOM.lookAt(c,ds.desk,-.3,small?`Look at ${who}drawings`:`Look at ${who}homework`,HOM.rot(small?HOM.SAY.drawings:HOM.SAY.homework,c.seed+i),{d:.25}); }); if(R.study) HOM.lookAt(c,R.study.desk,.35,'Look at the desk',HOM.SAY.bills,{d:.3});
  groups.forEach((g,i)=>{ const id=kidRooms[i]; HOM.storage(c,id,{dresser:false,frame:g.length>1?FM.pine:S.wood}); if(!toyRooms.includes(id)) c.hang('picture',id,'left',.5,1.3,{w:.6,h:.85})||c.hang('picture',id,'right',.5,1.3,{w:.6,h:.85}); });
  toyRooms.forEach(id=>{ const t=HOM.wallFree(c,'hom_toys',id,['left','right','front','back'],{},[.2,.8,.5,.35,.65]); if(t) HOM.lookAt(c,t,0,'Look in the toy box',HOM.SAY.toys); });
  if(mid!==null){ const st=HOM.storage(c,mid,{frame:S.wood}); R.ward=st.ward; if(st.dresser) HOM.lookAt(c,st.dresser,0,'Look at the dressing table',HOM.SAY.dresser,{d:.35}); }
  for(const id of [...spare,mid]){ if(id===null||R.iron) continue; R.iron=VL.wall(c,'hom_ironing',id,['left','right','back','front'],{},[.5,.3,.7]); if(R.iron){ F.ad.forEach(a=>{ if(!roomOf.has(a)) roomOf.set(a,id); });
    HOM.lookAt(c,R.iron,0,'Look at the ironing',['A basket of ironing the height of a small child. It is growing. Nobody watches it.','A shirt, half ironed. The other half will be done “later”, which is a place, like the mainland.'],{d:.35}); } }
  tubs.forEach(t=>HOM.lookAt(c,t,0,'Look at the bath',HOM.SAY.bathMore,{d:.3}));
  // ---- the rest: wardrobes, posters, the airer and the boxes, the landing
  spare.forEach(id=>{ const r=c.R(id); if(r.name==='study') VL.wall(c,'bookcase',id,['left','right','back','front'],{col:S.wood}); else if(r.name==='guest room'){ HOM.storage(c,id,{frame:S.wood,dresserP:.5}); c.hang('picture',id,'left',.5,1.45,{w:.6,h:.45})||c.hang('picture',id,'right',.5,1.45,{w:.6,h:.45}); }
    else { HOM.storage(c,id,{dresser:false,frame:S.wood}); VL.wall(c,'hom_airer',id,['left','right','back','front'],{},[.5,.2,.8]); if(r.name==='box room'){ const b=VL.corners(c,'crate',id,{s:.7},['bl','br','fl','fr']); VL.corners(c,'crate',id,{s:.55},['fr','fl','br']); if(b) HOM.lookAt(c,b,0,'Look in the boxes',HOM.SAY.boxes,{d:.35}); } } });
  VL.wall(c,'radiator',P.H,['back','front','left'],{w:.7,keep:false},[.25,.5,.75]); c.hang('picture',P.H,'front',.3,1.5,{w:.5,h:.4})||c.hang('picture',P.H,'back',.2,1.5,{w:.5,h:.4});
  HOM.unguard(c,guard);
  // ---- the family, standing
  for(const e of E) if(!HOM.SITS.has(e.act)) HOM.put(c,R,F,e);
  // ---- the lights: off in a room where everyone in it is asleep (a small child put down at eight, a shift worker by day) and,
  // in the evening and the night, in every room nobody is up in; the landing light stays on
  const Z=new Set(['bed','cot','shift','late']),up=new Set(),zz=new Set();
  for(const e of E){ const id=e.act==='cot'?mid:roomOf.get(e.p); if(id===undefined||id===null) continue; (Z.has(e.act)?zz:up).add(id); }
  for(const id of [mid,...kidRooms,...spare,...bath]) if(id!==null&&!up.has(id)&&(night||c.hour>=19.5||zz.has(id))) c.R(id).light={...c.R(id).light,k:.3};
};

VEN.house={name:'House',door:'the house',ex:.84,floorName:(i,c)=>['the hall','the landing'][i]||`floor ${i+1}`,build(c){
  const F=HOM.fam(c),S=HOM.style(c);
  if(!c.core){ const id=c.room(c.x0,c.z0,c.x1,c.z1,{name:'living room',floor:S.liveF,wall:S.liveW}); HOM.living(c,id,{col:S.sofa,wood:S.wood}); return; }
  if(c.floor===0) HOM.house0(c,F,S); else HOM.house1(c,F,S); }};

// ================================================================ the villa (The Shelf): open plan, oak and stone, art and the view
// The street wall is the only one with windows, so the living rooms take the front and the kitchen, study and cloakroom
// the back; a single-storey villa sleeps at the back, a two-storey one upstairs. A housekeeper by day; the owners mostly
// in the evening, in suits, then robes.
HOM.VSAY={
  keeper:['Shoes off, please. Not my rule. Mine would be stricter.','I’ve dusted that piano every day for six years. Nobody has played it once.','They’re out. The fish are in. I talk to the fish; they listen better than the guests.','There are eleven kinds of olive oil in that kitchen. I counted. I wish I hadn’t.','If it’s about the boat, he’s at the boat. He is always at the boat.','The white sofa is not for sitting on. It is for looking at, ideally from the doorway.','The kitchen was done twice. The first one was the wrong white.'],
  keeperUp:['I’m doing the beds. Eight pillows each. Nobody sleeps on seven of them.','Towels are folded into thirds here, then into a mood.','Mind the cases. Madam is either going somewhere or has just come back. It’s hard to tell.','The wardrobes are alphabetical. By designer. I didn’t ask.'],
  owner:['We bought it for the view. The view, it turns out, came with neighbours.','The boat? She’s in the marina. She costs more to moor than this place costs to heat, and this place is mostly glass.','On a clear day you can see the whole bay from the front window. On most days you can see fog, which we call atmospheric.','You’re not from the agency, are you? Nobody is ever from the agency.','I’d offer you a drink, but I don’t know who you are, and the drinks are rather good.','It’s a very quiet street. We pay a great deal for the quiet.'],
  ownerF:['Do mind the rug. It cost more than my first car, and I liked my first car.','He’s on the phone to Zurich. He’s always on the phone to Zurich. I have never been to Zurich.','The piano is mostly furniture. The children were meant to learn. The children were meant to do a great many things.','We’re thinking of putting in a lift. For the wine.','I find the sea very calming, as long as it stays where it is.','Everything in this room is a sort of oatmeal, and every oatmeal was argued over.'],
  robe:['I’m not dressed for visitors, and I don’t intend to become dressed for visitors.','The boat shows on the tide charts as “away”. So do I, officially. Do keep it to yourself.','There’s coffee. The machine cost what a small car costs. It makes coffee.','Sunday is the one day I don’t look at the markets. I look at the sea, which is also going up and down.'],
  night:['It’s the middle of the night. At this hour, in this house, one does not have visitors. One has burglars.','I couldn’t sleep. I came down for a glass of water. This is not water, but the principle stands.','The alarm goes straight to the station. Probably. The man seemed very sure.','If you’re here for the paintings, the good ones are in storage. These are the ones we pretend to like.'],
  sleep:['A long, expensive sort of snore.','Asleep under a duvet the weight of a small cloud. An eye mask says “DO NOT”.','Fast asleep. On the nightstand, a book about sailing, a glass of water and a sleep tracker that is having a lovely time.'],
  son:['I’m between things. The things are mostly my parents.','Dad says I can have the boat when I’m responsible. I’ve started saying “responsible” a lot.','I’m back for the summer. It’s November. It’s been a long summer.','Mum’s redoing my room as a yoga studio. I am still in it.'],
  guest:['Lovely house. I’ve no idea what they do, and I’m too polite to ask twice.','We were promised a view. We’ve had four courses and a talk about the boat.','I’m told the wine is from a hillside. They all are, aren’t they?','I’ve been here three hours and still can’t find the loo. It’s behind a panel. Everything here is behind a panel.'],
  art:['A large canvas, mostly grey, with one confident stripe. It is called “Harbour”. It is not obviously a harbour.','A painting of the bay, seen from roughly this window. They bought the view twice.','Blue, then a great deal more blue. The little card says it is about longing.','Somebody’s great-grandfather, in oils, looking disappointed in the furniture.'],
  fish:['Small bright fish, circling with the calm of creatures who have never seen a bill.','One fish is larger than the others and knows it.','The tank hums. The fish ignore you, in a very expensive way.'],
  wine:['Rows of bottles lying down as if they’ve had a long week. None of them is cheaper than your shoes.','A wine fridge with a temperature display, a humidity display and, apparently, opinions.','A note on the door: “Not the good ones. Ask first.”'],
  scope:['Through the telescope: the marina, a man asleep on a very large boat, and the Long Span beyond.','The whole bay. Somewhere down there is a man with binoculars looking back at you.','You find the lighthouse, then a gull, then the lens cap. It was on the whole time.'],
  landing:['The bay from up here: the marina, the Long Span and, very small, the chimneys of Slagside, still going.','Somebody has angled the glass so that Slagside is just out of the picture. Somebody was paid to do that.','The tide is out. From this height the mud looks almost deliberate.'],
  coffee:['The machine hisses, grinds and sighs as if doing you a favour. The coffee is superb.','Espresso, short and fierce. For a moment you feel like a person with a pension.','A small cup of extremely good coffee. You will never afford the machine.'],
  coffeeWait:['Another one and you’ll hear colours.','The machine is still recovering from the last one. So are you.'],
  grand:['You play one chord. The room plays it back, beautifully, and slightly better.','A grand piano, lid up, tuned to within an inch of its life. You play “Chopsticks”. The house forgives you.','The keys are cool and heavy. Somebody dusts these daily. Nobody plays them at all.'],
  cart:['Decanters with silver labels round their necks: whisky, brandy, and one that just says “No”.','A drinks trolley, gleaming. There is a fresh lime on it. Somebody is paid to replace the lime.','Crystal glasses, never used, waiting for an occasion grand enough.'],
  study:['A desk the size of a small boat. On it: one pen, one letter opener and a model of an actual boat.','Shipping papers, a fountain pen and a sticky note that says “SELL?” in red.','Polished so hard it reflects the ceiling. There is nothing on it to do.'],
  fridge:['Champagne, oat milk and a single, enormous lemon.','Everything is in glass jars with handwritten labels. One says “Do not”.','Nine kinds of water. You didn’t know there were nine kinds of water.'],
  bath:['A walk-in shower with more settings than a car. One of them is “rain”. Outside it is also raining, for free.','Two basins, side by side, so nobody has to share. Marriage, solved with plumbing.','Towels folded into a shape. Possibly a swan. Possibly a protest.'],
  dress:['Suits in navy, suits in charcoal, and one in a colour that must have been a dare.','Shoes in rows, by colour. One pair is out, and the gap looks like a missing tooth.','Garment bags labelled by occasion. One says “Never again”.'],
  film:['A screen the width of a small car. It is showing a film about yachts, for research.','The sound system is so good you can hear the actors thinking.','Reclining seats, a little fridge, and nobody here has finished a film in years.'],
  gym:['A running machine facing a wall. Somebody runs here every morning, getting nowhere, quite fast.','The weights are spotless, which tells you everything.','A towel folded on the bench, ready for exertion that is mostly theoretical.'],
  bust:['A marble bust of nobody in particular, looking noble about it.','A small bronze boat on a plinth. The real one is in the marina, being expensive.','A glass bowl the size of a bath, holding three pebbles and a great deal of meaning.']
};
HOM.POSH=['Fanshawe','Ashcombe','Wetherby','Carrington','Pemberton','Lockwood','Sinclair','Montague','Ravensworth','Delacourt','Ellery','Thursby','Hartigan','Villiers'];
// the household: one or two owners, sometimes a grown-up son or daughter back home, the housekeeper; and the house's tastes
HOM.vfam=c=>{ const r=mulberry(((c.seed|0)^0x7a11a)>>>0),sur=HOM.POSH[floor(r()*HOM.POSH.length)],k=r(),s=c.seed|0,F={sur,ad:[]};
  if(k<.72) F.ad.push({fem:false,role:`Mr ${sur}`,seed:(s*31+1)>>>0},{fem:true,role:`Mrs ${sur}`,seed:(s*31+2)>>>0});
  else F.ad.push(k<.88?{fem:true,role:`Ms ${sur}`,seed:(s*31+3)>>>0}:{fem:false,role:`Mr ${sur}`,seed:(s*31+4)>>>0});
  const fem=r()<.5; F.son=r()<.25?{fem,role:fem?'Daughter':'Son',seed:(s*31+5)>>>0,son:true}:null; F.keeper={fem:r()<.8,role:'Housekeeper',seed:(s*31+6)>>>0,keeper:true};
  F.party=r()<.4; F.grand=r()<.6; F.fish=r()<.5; F.x=['cinema room','gym','wine room'][floor(r()*3)]; return F; };
HOM.vstyle=c=>{ const r=mulberry(((c.seed|0)^0xb11a5)>>>0),P=a=>a[floor(r()*a.length)],t=floor(r()*3),M={c:0xebe7e0,m:'FLOOR',p:10,a:.35};
  const S=t===0?{floor:'oak',wall:P(['white','plaster']),kitF:M,sofa:P([0xe9e4da,0xcfc6b4,FM.grey]),arm:P([FM.leather,FM.mustard,FM.teal]),wood:FM.oak,units:P([FM.white,0x2b2d30,0x6d7f4a]),top:P([FM.marble,FM.oak]),rug:P([0xd9d3c6,0xbfb6a6,0x8a8f96]),bedF:P(['oak','greycarpet']),bedW:P(['white','grey','sage']),studyW:P(['navy','green','sage'])}
   :t===1?{floor:'stone',wall:P(['plaster','grey','white']),kitF:'stone',sofa:P([FM.grey,0x3a3f46,0xcfc6b4]),arm:P([FM.leather,0x8a3f2a]),wood:FM.walnut,units:P([0x3a3f46,FM.oak,FM.white]),top:P([FM.granite,FM.marble]),rug:P([0x6d6a63,0xbfb6a6,0x7a4a3a]),bedF:P(['greycarpet','oak']),bedW:P(['slate','grey','plaster']),studyW:P(['oxblood','slate','green'])}
   :{floor:M,wall:P(['white','cream']),kitF:M,sofa:P([FM.navy,0xe9e4da,FM.teal]),arm:P([FM.mustard,0xc2752a,FM.leather]),wood:FM.dark,units:P([FM.white,FM.navy,0x2b2d30]),top:P([FM.marble,FM.granite]),rug:P([0x8a8f96,0xd9d3c6,0x3d4d6a]),bedF:P(['greycarpet','bluecarpet']),bedW:P(['cream','sky','white']),studyW:P(['navy','oxblood','teal'])};
  S.fireCol=t===1?0x3a3633:FM.white; S.seat=S.arm; S.cover=P([0xe9e4da,0x8a8f96,0x3d4d6a,0xd9c3a0]); S.frame=P([0x1b1817,0xc9a24a,0xe9e2d4]); return S; };
// who is where at this hour: [{p, act, f, robe}]; f the floor (two-storey villas sleep upstairs)
HOM.vsched=(c,F)=>{ const h=c.hour,r=mulberry(((c.seed|0)*13+floor(h)*71+((GAME.day|0)*331))>>>0),A=F.ad,out=[],two=c.floors>1,add=(p,act,o={})=>out.push({p,act,f:two&&(act==='bed'||act==='dress'||act==='beds')?1:0,...o});
  if(h<6.5||h>=23.5){ const up=r()<.25?floor(r()*A.length):-1; A.forEach((p,i)=>add(p,i===up?'night':'bed')); if(F.son) add(F.son,'bed'); }
  else if(h<9){ A.forEach((p,i)=>add(p,i===0?'island':r()<.5?'dress':'sofa',{robe:true})); if(F.son) add(F.son,'bed'); if(h>=8) add(F.keeper,'kitchen'); }
  else if(h<17.5){ add(F.keeper,two&&r()<.35?'beds':r()<.5?'clean':'kitchen'); A.forEach(p=>{ if(r()<.32) add(p,r()<.5?'study':'sit'); }); if(F.son&&r()<.5) add(F.son,'sofa',{robe:r()<.4}); }
  else if(h<19.5){ A.forEach((p,i)=>add(p,i===0?'sofa':'island')); if(F.son&&r()<.6) add(F.son,'sofa'); if(h<18.5) add(F.keeper,'kitchen'); }
  else if(h<22){ const party=F.party&&r()<.65; A.forEach(p=>add(p,party?'dine':'sofa')); if(party){ const n=2+floor(r()*3); for(let i=0;i<n;i++) add({guest:true,fem:i%2===1,role:'Dinner guest',seed:((c.seed|0)*97+i*7+(GAME.day|0)*13)>>>0},'dine'); }
    if(F.son&&r()<.5) add(F.son,'sofa'); }
  else { A.forEach((p,i)=>add(p,i===0?'bed':'sofa',{robe:true})); if(F.son) add(F.son,'sofa'); }
  return out; };
HOM.vlook=(p,o={})=>{ const r=mulberry((p.seed^0x51ab)>>>0),P=a=>a[floor(r()*a.length)],hair=p.fem?P(['hairL','bun']):'hairS';
  if(p.keeper) return HOM.look(p.seed,{top:0x3d4d6a,bot:0x2e3440,acc:0xe9e2d4,shoe:0x1b1817,wear:['trouser','sleeve',p.fem?'bun':'hairS']});
  if(o.bed) return HOM.look(p.seed,{top:0xd9d3c6,bot:0xd9d3c6,shoe:0xe9e2d4,acc:0xd9d3c6,wear:['trouser','sleeve',hair]});
  if(o.robe) return HOM.look(p.seed,{top:0xf6f4ee,bot:0xf6f4ee,shoe:0xf6f4ee,acc:0xe9e2d4,wear:['sleeve','skirt',hair]});
  if(p.son) return HOM.look(p.seed,{top:P([0x8a8f96,0x2f6f73,0xe9e2d4]),bot:P([0x3f5568,0x2e3440]),wear:['trouser','sleeve',hair]});
  if(p.fem) return HOM.look(p.seed,{top:P([0xe9e2d4,0x1b1b1d,0x8a3f4a,0x3d4d6a,0xc9a24a]),bot:P([0x1b1b1d,0xe9e2d4,0x3d4d6a]),acc:0xc9a24a,wear:[P(['skirt','trouser']),'sleeve',hair,...(r()<.4?['jacket']:[])]});
  return HOM.look(p.seed,{top:P([0x2b2d33,0x3d4d6a,0x4a4136]),bot:P([0x2b2d33,0x3d4d6a]),acc:0xe9e2d4,shoe:0x1b1817,wear:['trouser','sleeve','jacket','hairS']}); };
HOM.vlines=(F,p,act,c)=>{ const V=F.say||HOM.VSAY; if(p.keeper) return act==='beds'?[...V.keeperUp,...V.keeper.slice(0,2)]:V.keeper; if(p.guest) return V.guest; if(p.son) return V.son;
  if(act==='bed') return V.sleep; if(act==='night') return V.night; const own=p.fem?V.ownerF:V.owner; return act==='island'&&c.hour<9||act==='dress'?[...V.robe,...own.slice(0,2)]:own; };
// put one of them where the act says (R: the floor's pieces); a fallback spot in a room when the piece is taken
HOM.vput=(c,R,F,e)=>{ const p=e.p,act=e.act,bed=act==='bed',look=HOM.vlook(p,{bed,robe:e.robe||act==='night'}),
    o={role:p.role,label:bed?`Wake ${p.keeper?'the housekeeper':p.role}`:`Talk to ${p.keeper?'the housekeeper':p.guest?'the dinner guest':p.son?(p.fem?'the daughter':'the son'):p.role}`,look,lines:HOM.vlines(F,p,act,c)};
  const sit=list=>HOM.seatIn(c,list.filter(Boolean),o),stand=(it,d,dx,pose)=>{ const s=HOM.stand(c,it,d,dx); return s?c.npc({...o,x:s[0],z:s[1],yaw:s[2],pose:pose||'stand'}):null; },ch=t=>t&&t.chairs||[];
  let n=null;
  switch(act){
    case 'bed': { const b=p.son?R.bed2:R.master; if(b&&(HOM.free(b,0)||(b.o.w??1)>1.2)) n=HOM.lie(c,R,b,o); break; }
    case 'island': n=sit(R.stools||[])||(R.island&&stand(R.island,.4,.5))||(R.units&&stand(R.units,.4,(R.kdx||0)+.62)); break;
    case 'kitchen': n=(R.units&&(stand(R.units,.4,R.units.o.sink??0,'work')||stand(R.units,.4,(R.kdx||0)-.6,'work')))||(R.island&&stand(R.island,.4,0,'work')); break;
    case 'clean': n=(R.dtable&&stand(R.dtable.table,.42,.3,'work'))||(R.shelf&&stand(R.shelf,.4,0,'work'))||(R.island&&stand(R.island,.4,0,'work')); break;
    case 'beds': n=(R.master&&(()=>{ const pts=HOM.bedSides(c,R.master); return pts.length?c.npc({...o,x:pts[0][0],z:pts[0][1],yaw:Math.atan2(R.master.x-pts[0][0],R.master.z-pts[0][1]),pose:'work'}):null; })())||null; break;
    case 'sofa': n=sit([R.sofa,R.arm,...(R.sits||[])]); break;
    case 'sit': n=sit([R.arm,...(R.sits||[]),R.sofa]); break;
    case 'study': n=(R.study&&HOM.free(R.study.chair,0)&&c.sit(R.study.chair,0,o))||sit([R.arm,...(R.sits||[])]); break;
    case 'dine': n=sit([...ch(R.dtable),...ch(R.ktable),...(R.stools||[])])||sit([R.sofa,R.arm]); break;
    case 'night': n=sit(R.stools||[])||(R.units&&stand(R.units,.4,(R.kdx||0)+.62))||sit([R.sofa,R.arm]); break;
    case 'dress': n=(R.ward&&stand(R.ward,.45,0))||(R.dresser&&stand(R.dresser,.42,0)); break;
  }
  if(!n&&act!=='bed'){ const room=R.roomFor(act); const s=room!=null&&HOM.spot(c,room); if(s) n=c.npc({...o,x:s[0],z:s[1],yaw:c.rr(-PI,PI)}); }
  return n; };
// a wine room: the bottles in glass-fronted fridges round the walls (the back wall first), an oak cask in a corner
HOM.wineRoom=(c,room,say)=>{ const ws=[]; for(const sd of ['back','left','right']){ const n=min(sd==='back'?3:2,4-ws.length); if(n<1) break; ws.push(...c.along('hom_wine',room,sd,{gap:.05,max:n,pad:.3},{})); }
  if(ws.length) HOM.lookAt(c,ws[0],0,'Look at the wine',say); VL.corners(c,'barrel',room,{col:0x7a5230,opt:true},['bl','br','fl','fr']); return ws; };
// the rooms of a villa, by kind: their look (and the light) and how they are furnished
HOM.vroom=(c,S,name,night)=>{ const on=name==='landing'||name==='stairs',L=(kind,k,o={})=>({kind,col:'warm',k:night?(on?k*.5:.3):k,sp:3.8,...o}),M={c:0xebe7e0,m:'FLOOR',p:10,a:.35};
  return {name,floor:S.floor,wall:S.wall,light:L('spot',1.3),...({kitchen:{floor:S.kitF,light:L('spot',1.35,{col:'neutral'})},cloakroom:{floor:M,wall:'white',light:L('spot',1.15)},'en-suite':{floor:M,wall:'white',light:L('spot',1.2)},'shower room':{floor:M,wall:'white',light:L('spot',1.2)},bathroom:{floor:M,wall:'white',light:L('spot',1.2)},
    study:{wall:S.studyW,light:L('pendant',1.15,{shade:0x2b2d33})},'master bedroom':{floor:S.bedF,wall:S.bedW,light:L('pendant',1.0,{sp:4.4})},bedroom:{floor:S.bedF,wall:S.bedW,light:L('pendant',1.0,{sp:4.4})},'dressing room':{floor:S.bedF,wall:S.bedW,light:L('spot',1.2)},
    'cinema room':{floor:'carpet',wall:'navy',light:L('spot',.75)},gym:{floor:'rubber',wall:'white',light:L('panel',1.35,{col:'neutral'})},'wine room':{floor:'stone',wall:'brick',light:L('spot',.9)},
    'dining room':{light:L('pendant',1.25,{shade:0xc9a24a,sp:4.4})},'sitting room':{light:L('spot',1.25)},landing:{light:L('spot',1.2,{sp:4.6})},stairs:{light:L('spot',1.1)}}[name]||{})}; };
// cut [x0,x1] into pieces of the given widths (the last one takes the rest); snap: move the cuts onto window bays
HOM.cuts=(c,a,b,ws,snap)=>{ const xs=[a]; let x=a; for(let i=0;i<ws.length-1;i++){ x+=ws[i]; xs.push(snap?c.snapX(x,.4):x); } xs.push(b); return xs; };
// the villa's sofa group, floating in the middle of the room facing the windows and the view: the sofa, a low table, a rug and
// an armchair either side. Returns {sofa, arms} or null when it will not go
HOM.float=(c,room,S,dir=1,at)=>{ const r=c.R(room),cx=at?at[0]:(r.x0+r.x1)/2,cz=at?at[1]:(r.z0+r.z1)/2,w=r.x1-r.x0,yaw=dir>0?0:PI,kp=min(w,r.z1-r.z0)<6||w*(r.z1-r.z0)<40; let sofa=null;
  for(const n of w>5.2?[3,2]:[2]){ for(const [dx,dz] of [[0,-.5],[0,-.9],[0,-.1],[-.7,-.5],[.7,-.5],[0,-1.3],[-1.2,-.7],[1.2,-.7],[0,.4],[0,.8],[-.8,.5],[.8,.5]]){ sofa=c.tryPut('sofa',cx+dx,cz+dz*dir,yaw,{n,col:S.sofa,keep:kp}); if(sofa) break; } if(sofa) break; }
  if(!sofa) return null; const n=sofa.o.n,[tx,tz]=c.at(sofa,0,1.1),[rx,rz]=c.at(sofa,0,.75),arms=[]; c.tryPut('coffeetable',tx,tz,yaw,{w:min(1.2,n*.42),col:S.wood,into:sofa,keep:kp}); c.put('rug',rx,rz,yaw,{w:n*.62+1.7,d:2.7,col:S.rug});
  for(const sd of [-1,1]){ const [ax,az]=c.at(sofa,sd*(n*.31+.95),1.2),a=c.tryPut('armchair',ax,az,yaw-sd*PI/2,{col:S.arm,keep:kp}); if(a) arms.push(a); }
  return {sofa,arms}; };
// something standing just inside the front windows (the villas' street wall is glass from the floor up), facing out
// (o.look: how far behind it, into the room, its look use goes; only where somebody can stand there, clear of other uses)
HOM.window=(c,room,kind,o={},ts=[.12,.88,.25,.75,.5],dir=1)=>{ const {look,...q}=o,r=c.R(room),d=(q.d??FURN[kind].d??.5)/2+.3; for(const t of ts){ const it=c.tryPut(kind,lerp(r.x0+.5,r.x1-.5,t),dir>0?r.z1-d:r.z0+d,dir>0?0:PI,{keep:true,...q}); if(!it) continue;
    if(look===undefined||HOM.clear(c,it.x,it.z-dir*look)) return it; c.drop(it); } return null; };
// two armchairs facing each other over a small table, a little in from the windows. Returns the chairs
HOM.pair=(c,room,S)=>{ const r=c.R(room),cx=(r.x0+r.x1)/2; for(const z of [r.z1-1.7,r.z1-2.3,(r.z0+r.z1)/2]){ if(!c.fitsBox(cx,z,1.3,.5,0)) continue; const a=c.tryPut('armchair',cx-.8,z,PI/2,{col:S.arm,keep:true}); if(!a) continue; const b=c.tryPut('armchair',cx+.8,z,-PI/2,{col:S.arm,keep:true});
    if(!b){ c.drop(a); continue; } c.tryPut('roundtable',cx,z,0,{r:.32,col:S.wood}); c.put('rug',cx,z,0,{w:2.6,d:1.8,col:S.rug}); return [a,b]; } return []; };
HOM.villa0=(c,F,S,E)=>{ const {x0,x1,z0,z1}=c,k=c.core,night=c.night&&!E.some(e=>e.f===0&&e.act!=='bed'),R={},W=x1-x0;
  const mk=(r,name)=>c.room(r[0],r[1],r[2],r[3],HOM.vroom(c,S,name,night)),kx0=k?k.x0:x1,zb=k?k.z1:z0+clamp(c.D*.45,3,4.6),fd=z1-zb,RM={};
  // ---- the rooms: the back (beside the stairs), then the front band, open plan, cut left to right
  const SR=k?mk([kx0,z0,x1,zb],'stairs'):null,bw=kx0-x0,B=[];
  if(k){ if(bw<4.4) B.push(['kitchen',bw]); else if(bw<7.4) B.push(['kitchen',bw-1.8],['cloakroom',1.8]); else if(bw<11) B.push(['kitchen',4.4],['cloakroom',1.8],['study',bw-6.2]); else B.push(['kitchen',4.6],['study',3.6],[F.x,bw-10],['cloakroom',1.8]); }
  else if(W<8.4) B.push(['master bedroom',W-1.9],['en-suite',1.9]); else if(W<12) B.push(['kitchen',W-5.7],['master bedroom',3.8],['en-suite',1.9]); else if(W<15.9) B.push(['kitchen',4.2],['master bedroom',3.8],['en-suite',1.9],['bedroom',W-9.9]);
  else B.push(['kitchen',4.2],['master bedroom',3.8],['en-suite',1.9],['bedroom',W-12.9],['study',3.0]);
  const bx=HOM.cuts(c,x0,kx0,B.map(b=>b[1]),false); B.forEach(([nm],i)=>{ RM[nm]=mk([bx[i],z0,bx[i+1],zb],nm); });
  // (no kitchen at the back, in the narrow single-storey villas: it takes the front, behind or beside the living room)
  const FR=[],noK=RM.kitchen===undefined; if(noK&&fd>=5.6){ const zm=zb+fd*.45; RM.kitchen=mk([x0,zb,x1,zm],'kitchen'); RM['living room']=mk([x0,zm,x1,z1],'living room'); c.open(RM.kitchen,RM['living room'],{pass:1.2}); FR.push(RM.kitchen,RM['living room']); }
  else if(noK&&W>=6.2){ const xs=HOM.cuts(c,x0,x1,[clamp(W*.4,2.8,3.4),0],true); RM.kitchen=mk([xs[0],zb,xs[1],z1],'kitchen'); RM['living room']=mk([xs[1],zb,xs[2],z1],'living room'); c.open(RM.kitchen,RM['living room'],{pass:1.2}); FR.push(RM.kitchen,RM['living room']); }
  else { const names=W<7||noK?['living room']:W<11?['dining room','living room']:['dining room','living room','sitting room'],xs=HOM.cuts(c,x0,x1,names.length===1?[W]:names.length===2?[W*.45,W*.55]:[W*.3,W*.42,W*.28],true);
    names.forEach((nm,i)=>{ RM[nm]=mk([xs[i],zb,xs[i+1],z1],nm); FR.push(RM[nm]); }); for(let i=1;i<FR.length;i++) c.open(FR[i-1],FR[i],{pass:1.2}); }
  const share=(a,b)=>HOM.share(c,a,b),best=r=>FR.reduce((q,f)=>share(r,f)>(q===null?0:share(r,q))?f:q,null);
  if(RM.kitchen!==undefined&&!FR.includes(RM.kitchen)){ const f=best(RM.kitchen); if(f!==null) c.open(RM.kitchen,f,{pass:1.1}); }
  if(SR!==null){ const f=best(SR); if(f!==null) c.open(SR,f,{pass:1.1}); c.way(); }
  // (the doors at the ends of the walls, so a bed's head and a sofa's back have a whole wall)
  const doors=Object.keys(RM).filter(nm=>!['kitchen','en-suite'].includes(nm)&&!FR.includes(RM[nm])).map(nm=>RM[nm]),left=HOM.connect(c,doors,FR,{w:.9,at:(r,q)=>HOM.endAt(c,r,q,.9,'lo')});
  for(const r of left){ const nb=[...FR,...Object.values(RM)].find(q=>q!==r&&share(r,q)>=1.1); if(nb!==undefined) c.link(r,nb,{door:true,w:.8}); }
  if(RM['en-suite']!==undefined) c.link(RM['en-suite'],RM['master bedroom'],{door:true,w:.8,at:HOM.endAt(c,RM['en-suite'],RM['master bedroom'],.8,'hi')});
  const live=RM['living room'],dineR=RM['dining room'],sitR=RM['sitting room'];
  R.roomFor=act=>['kitchen','island','night'].includes(act)&&RM.kitchen!==undefined?RM.kitchen:act==='study'&&RM.study!==undefined?RM.study:act==='dine'&&dineR!==undefined?dineR:live;
  // ---- the pieces people sit and lie on
  let K={units:null};
  if(RM.kitchen!==undefined){ K=HOM.kitchen(c,RM.kitchen,{col:S.units,top:S.top,island:true,islandA:12.5,table:dineR===undefined,small:true,n:4,tcol:S.wood,seat:S.seat,w:3.6,bar:true}); R.units=K.units; R.kdx=K.kdx; R.island=K.island; R.ktable=K.table;
    R.stools=K.bar?K.bar.stools:c.items.filter(it=>it.kind==='barstool'&&K.island&&Math.hypot(it.x-K.island.x,it.z-K.island.z)<1.4); }
  else { K=HOM.kitchen(c,live,{col:S.units,top:S.top,table:false,w:2.4}); R.units=K.units; R.kdx=K.kdx; }   // (the narrowest: a run of units along the living room's wall)
  const fl=HOM.float(c,live,S),Lv=fl?{sofa:fl.sofa,arm:fl.arms[0]||null,tv:null,fire:null}:HOM.living(c,live,{col:S.sofa,wood:S.wood,rug:S.rug,big:c.R(live).x1-c.R(live).x0>5,fireCol:S.fireCol,armCol:S.arm,shelf:false}); R.sofa=Lv.sofa; R.arm=Lv.arm; R.sits=fl?fl.arms.slice(1):[];
  if(dineR!==undefined){ const q=c.R(dineR),a=(q.x1-q.x0)*(q.z1-q.z0); R.dtable=HOM.table(c,dineR,{w:a>15?2.2:1.8,d:.95,n:a>15?8:6,chair:'dining',col:S.wood,chairCol:S.wood,seat:S.seat}); }
  if(!R.dtable&&!R.ktable&&!(R.stools&&R.stools.length)) for(const q of [live,RM.kitchen]) if(q!==undefined&&!R.dtable) R.dtable=HOM.table(c,q,{w:1.6,d:.9,n:4,chair:'dining',col:S.wood,chairCol:S.wood,seat:S.seat});
  if(sitR!==undefined){ const q=c.R(sitR); R.sits.push(...HOM.pair(c,sitR,S)); if(F.grand&&(q.x1-q.x0)*(q.z1-q.z0)>13) R.grand=VL.corners(c,'grandpiano',sitR,{},['bl','br','fl','fr','lb','rb'])||VL.wall(c,'grandpiano',sitR,['left','right','back'],{},[.5,.3,.7]);
    if(!R.sits.length) for(const w of ['fl','fr','bl','br']){ const a=VL.corner(c,'armchair',sitR,w,{col:S.arm}); if(a) R.sits.push(a); if(R.sits.length>=2) break; } }
  if(RM.study!==undefined){ R.study=HOM.desk(c,RM.study,{pc:1,w:1.5,d:.75,col:S.wood,chair:'officechair'}); const a=VL.corners(c,'armchair',RM.study,{col:S.arm},['fl','fr','bl','br']); if(a) R.sits.push(a); }
  if(RM['cinema room']!==undefined){ const so=VL.wall(c,'sofa',RM['cinema room'],['back','front','left','right'],{n:3,col:0x2b2d33},[.5]); if(so){ R.sits.push(so); R.film=c.hang('screenwall',RM['cinema room'],VL.opp[VL.sideOf(so)],.5,1.0,{w:2.0}); } }
  if(RM['wine room']!==undefined){ const t=VL.table(c,RM['wine room'],{w:.8,d:.8,n:2,chair:'barstool',col:S.wood}); if(t) R.sits.push(...t.chairs); }
  if(RM['master bedroom']!==undefined){ const b=HOM.bedroom(c,RM['master bedroom'],{w:1.8,frame:S.wood,cover:S.cover,rug:S.rug,store:false}); R.master=b.bed; }
  if(RM.bedroom!==undefined){ const b=HOM.bedroom(c,RM.bedroom,{frame:S.wood,cover:S.cover,store:false}); R.bed2=b.bed; }
  if(RM['en-suite']!==undefined) R.bath=HOM.bath(c,RM['en-suite'],{shower:true});
  // ---- the household, sitting and lying; the free seats for the player
  const SIT=new Set(['bed','island','sofa','sit','study','dine','night']);
  for(const e of E) if(e.f===0&&SIT.has(e.act)) HOM.vput(c,R,F,e);
  VL.seats(c,[R.sofa,R.arm,...R.sits,...(R.stools||[]),...(R.dtable?.chairs||[]),...(R.ktable?.chairs||[]),R.study&&R.study.chair,R.bed2]);
  const guard=HOM.guard(c,[...HOM.bedSides(c,R.master),...HOM.bedSides(c,R.bed2)]);
  // ---- things to press E at
  if(K.units){ const [kx,kz]=c.at(K.units,(K.units.o.sink??0)+.5,-.12),cm=c.put('coffee',kx,kz,K.units.yaw,{y:.92}),[tx,tz]=HOM.at(c,K.units,(K.units.o.sink??0)+.5,.45); HOM.tea(c,tx,tz,{it:cm||K.units,label:'Make an espresso',lines:HOM.VSAY.coffee,wait:HOM.VSAY.coffeeWait}); }
  if(K.fridge) HOM.lookAt(c,K.fridge,0,'Look in the fridge',HOM.VSAY.fridge);
  if(Lv.tv) HOM.lookAt(c,Lv.tv,0,'Watch the telly',HOM.SAY.telly); if(Lv.fire) HOM.lookAt(c,Lv.fire,0,'Look at the fire',['The fire is gas and the logs are ceramic. Everybody agrees to believe in it.','A fire with a remote control. It warms nothing, but it does so beautifully.','The mantelpiece holds one candle, one stone and a photograph of a boat.'],{d:.4});
  const art=(fl?['back','left','right'].reduce((a,sd)=>a||c.hang('picture',live,sd,.5,1.4,{w:1.5,h:.9,frame:S.frame})||c.hang('picture',live,sd,.3,1.4,{w:1.3,h:.8,frame:S.frame})||c.hang('picture',live,sd,.7,1.4,{w:1.3,h:.8,frame:S.frame}),null):Lv.sofa?VL.above(c,Lv.sofa,'picture',1.55,{w:1.5,h:.85,frame:S.frame}):null)||HOM.art(c,[live,sitR,dineR,SR??undefined,RM.study],S.frame);
  if(art) HOM.lookFree(c,art,'Look at the painting',HOM.VSAY.art);
  if(R.grand) HOM.lookAt(c,R.grand,0,'Play the piano',HOM.VSAY.grand,{sfx:'ping'});
  const view=sitR!==undefined?sitR:live,sc=HOM.window(c,view,'hom_scope',{keep:false,opt:true,look:.55},[.85,.15,.7,.3,.5]); if(sc) VL.look(c,sc.x,sc.z-.55,'Look through the telescope',HOM.VSAY.scope,{it:sc});
  if(F.fish||!R.grand){ const ft=VL.wall(c,'fishtank',sitR!==undefined?sitR:dineR!==undefined?dineR:live,['back','left','right'],{keep:false,opt:true},[.5,.3,.7]); if(ft) HOM.lookAt(c,ft,0,'Watch the fish',HOM.VSAY.fish); }
  if(dineR!==undefined){ const wf=VL.wall(c,'hom_wine',dineR,['back','left','right'],{keep:false,opt:true},[.15,.85,.3,.7]); if(wf) HOM.lookAt(c,wf,0,'Look at the wine',HOM.VSAY.wine); const sb=VL.wall(c,'dresser',dineR,['left','right','back'],{col:S.wood,w:1.6,keep:false,opt:true},[.5,.3,.7]); if(sb) VL.above(c,sb,'picture',1.45,{w:1.1,h:.7,frame:S.frame}); }
  if(R.study){ HOM.lookAt(c,R.study.desk,.35,'Look at the desk',HOM.VSAY.study,{d:.3}); c.along('bookcase',RM.study,'back',{gap:.04,max:3,pad:.3},{col:S.wood,goods:'books'}); }
  if(RM.cloakroom!==undefined){ const w=VL.wc(c,RM.cloakroom,{lines:false}); if(w.basin) HOM.lookAt(c,w.basin,0,'Wash your hands',['The soap is from a monastery. The towel is from a hotel. Neither was cheap, one way or another.','A hand towel so thick you feel you should apologise to it.','The tap is a single steel lever. It takes three goes to find warm.']); }
  if(R.film) HOM.lookAt(c,R.film,0,'Watch a film',HOM.VSAY.film,{d:1.6});
  if(RM.gym!==undefined){ const tm=VL.wall(c,'treadmill',RM.gym,['back','left','right'],{},[.3,.7,.5]); if(tm) HOM.lookAt(c,tm,0,'Look at the running machine',HOM.VSAY.gym,{d:.3}); VL.wall(c,'weights',RM.gym,['left','right','front','back'],{},[.5,.3,.7]); }
  if(RM['wine room']!==undefined) HOM.wineRoom(c,RM['wine room'],HOM.VSAY.wine);
  if(R.bath) HOM.bathLook(c,R.bath,'Look round the en-suite',HOM.VSAY.bath);
  // ---- the rest: bedroom storage, a drinks trolley, sculpture, plants, pictures
  if(RM['master bedroom']!==undefined){ const st=HOM.storage(c,RM['master bedroom'],{frame:S.wood,dresserP:.9}); R.ward=st.ward; R.dresser=st.dresser; if(st.ward) HOM.lookAt(c,st.ward,0,'Look in the wardrobe',HOM.VSAY.dress,{d:.4}); }
  if(RM.bedroom!==undefined) HOM.storage(c,RM.bedroom,{frame:S.wood,dresserP:.3});
  HOM.unguard(c,guard);
  const cart=[sitR,live,dineR].reduce((a,q)=>a||(q===undefined?null:HOM.wallFree(c,'hom_barcart',q,['left','right','back'],{keep:false,opt:true},[.2,.8,.5,.35,.65],.35)),null); if(cart) HOM.lookAt(c,cart,0,'Look at the drinks trolley',HOM.VSAY.cart,{d:.35});
  for(const r of [live,sitR,dineR]){ if(r===undefined) continue; VL.corners(c,'bigplant',r,{keep:false},['bl','br','fl','fr']); c.hang('picture',r,'left',.5,1.5,{w:1.0,h:.7,frame:S.frame})||c.hang('picture',r,'right',.5,1.5,{w:1.0,h:.7,frame:S.frame}); }
  const pl=HOM.window(c,sitR!==undefined?sitR:live,'plinth',{keep:false,opt:true,look:.6},[.5,.3,.7,0,1]); if(pl) VL.look(c,pl.x,pl.z-.6,'Look at the sculpture',HOM.VSAY.bust,{it:pl});
  for(const r of [live,dineR]) if(r!==undefined) HOM.window(c,r,'bigplant',{keep:false},[0,1]);
  if(RM.kitchen!==undefined){ VL.wall(c,'bigplant',RM.kitchen,['left','right'],{keep:false},[.15,.85]); c.hang('picture',RM.kitchen,'left',.5,1.5,{w:.7,h:.5,frame:S.frame}); }
  if(SR!==null) c.hang('picture',SR,'left',.6,1.5,{w:.6,h:.8,frame:S.frame});
  // ---- the household, standing
  for(const e of E) if(e.f===0&&!SIT.has(e.act)) HOM.vput(c,R,F,e);
};
// upstairs in a two-storey villa: the landing, the master bedroom with its en-suite (and a dressing room in the wide ones),
// guest bedrooms, a bathroom behind
HOM.villa1=(c,F,S,E)=>{ const night=c.night&&!E.some(e=>e.f===1&&e.act!=='bed'),R={},rooms=[];
  const P=HOM.plan(c,{door:false,ch:1.2,minF:2.4,hall:HOM.vroom(c,S,'landing',night),stair:HOM.vroom(c,S,'stairs',night)}); c.way();
  const front=P.front[0]||null,back=P.back[0]||null; let FB=[],BB=[];
  if(front){ const fw=HOM.W(front); if(fw<6.2) FB=[['master bedroom',fw-1.9],['en-suite',1.9]]; else if(fw<9.6) FB=fw-5.9>=2.6?[['master bedroom',4.0],['en-suite',1.9],['bedroom',fw-5.9]]:[['master bedroom',fw-1.9],['en-suite',1.9]];
    else { const mw=min(5.2,max(4.2,fw*.3)),dr=fw>=12,rest=fw-mw-2.0-(dr?1.8:0),n=rest<6.2?1:2; FB=[...(dr?[['dressing room',1.8]]:[]),['master bedroom',mw],['en-suite',2.0],...Array(n).fill(['bedroom',rest/n])]; } }
  if(back){ const bw=HOM.W(back); if(!front) BB=bw<4.1?[['master bedroom',bw]]:bw<5.6?[['master bedroom',bw-1.65],['en-suite',1.65]]:[['master bedroom',bw-1.9],['en-suite',1.9]]; else if(bw<3.6) BB=[['bathroom',bw]]; else if(bw<4.6) BB=[['bedroom',bw-1.55],['bathroom',1.55]]; else { const rest=bw-2.2,n=rest<6?1:rest<10?2:3; BB=[['bathroom',2.2],...Array(n).fill(['bedroom',rest/n])]; } }
  for(const [band,list,snap] of [[front,FB,true],[back,BB,false]]){ if(!band) continue; const xs=HOM.cuts(c,band[0],band[2],list.map(b=>b[1]),snap); list.forEach(([nm],i)=>rooms.push({nm,id:c.room(xs[i],band[1],xs[i+1],band[3],HOM.vroom(c,S,nm,night))})); }
  const get=nm=>rooms.find(r=>r.nm===nm)?.id??null,master=get('master bedroom'),hallRooms=rooms.filter(r=>!['en-suite','dressing room'].includes(r.nm)).map(r=>r.id);
  // the doors at the ends of the walls (the landing's at the left, the en-suite's by the windows), or a double bed will not go in
  const left=HOM.connect(c,hallRooms,[P.H],{w:.9,at:(r,q)=>HOM.endAt(c,r,q,.9,'lo')}); for(const r of left){ const nb=rooms.find(q=>q.id!==r&&HOM.share(c,r,q.id)>=1.1); if(nb) c.link(r,nb.id,{door:true,w:.8}); }
  // (the en-suite's door at the front end of the wall it shares: the bed's head goes against the back wall, front room or back)
  for(const nm of ['en-suite','dressing room']){ const id=get(nm); if(id!==null&&master!==null) c.link(id,master,{door:nm==='en-suite',w:.8,at:HOM.endAt(c,id,master,.8,'hi')}); }
  R.roomFor=act=>act==='beds'||act==='dress'?master??P.H:P.H;
  // ---- beds first, then whoever is in them, then everything that must not cut them off
  const beds=[]; if(master!==null){ const b=HOM.bedroom(c,master,{w:1.8,frame:S.wood,cover:S.cover,rug:S.rug,store:false}); R.master=b.bed; }
  for(const r of rooms.filter(q=>q.nm==='bedroom')){ const b=HOM.bedroom(c,r.id,{frame:S.wood,cover:S.cover,store:false}); if(b.bed) beds.push(b.bed); } R.bed2=beds[0]||null;
  for(const e of E) if(e.f===1&&e.act==='bed') HOM.vput(c,R,F,e);
  VL.seats(c,beds.slice(F.son?1:0));
  const guard=HOM.guard(c,[R.master,...beds].flatMap(b=>HOM.bedSides(c,b)));
  for(const r of rooms){ if(r.nm==='en-suite'||r.nm==='bathroom'){ const b=HOM.bath(c,r.id,{shower:r.nm==='en-suite'}); HOM.bathLook(c,b,r.nm==='en-suite'?'Look round the en-suite':'Look round the bathroom',HOM.VSAY.bath); } }
  const dr=get('dressing room'); if(dr!==null){ const ws=c.along('wardrobe',dr,'left',{gap:.02,max:3,pad:.15},{col:S.wood}); if(ws.length) HOM.lookAt(c,ws[0],0,'Look through the wardrobes',HOM.VSAY.dress,{d:.4}); }
  if(master!==null){ const st=HOM.storage(c,master,{frame:S.wood,dresserP:.9}); R.ward=st.ward; R.dresser=st.dresser; if(st.ward&&dr===null) HOM.lookAt(c,st.ward,0,'Look in the wardrobe',HOM.VSAY.dress,{d:.4}); }
  for(const b of beds) if(b) HOM.storage(c,rooms.find(r=>c.R(r.id).x0<=b.x&&c.R(r.id).x1>=b.x&&c.R(r.id).z0<=b.z&&c.R(r.id).z1>=b.z)?.id??master,{frame:S.wood,dresserP:.3});
  if(F.son&&R.bed2){ const sr=rooms.find(r=>r.nm==='bedroom'); if(sr){ const g=VL.wall(c,'desk',sr.id,['left','right','front','back'],{w:1.1,d:.55,pc:1,lamp:true},[.5,.3,.7]); if(g) HOM.lookAt(c,g,0,'Look at the desk',['A laptop with a sticker that says “Founder”. Founder of what is not specified.','Three unopened letters from a university and one very opened letter from a bank.','A business plan titled “Boats, but for everyone”.'],{d:.3}); } }
  HOM.unguard(c,guard);
  const ct=VL.wall(c,'hom_console',P.H,['back','left','front'],{w:1.0},[.3,.5,.7]); if(ct) VL.above(c,ct,'mirror',1.15,{w:.6,h:.7}); VL.corners(c,'bigplant',P.H,{keep:false},['fl','bl','fr']);
  HOM.winLook(c,P.H,'front','Look out over the bay',HOM.VSAY.landing)||HOM.winLook(c,P.H,'left','Look out of the window',HOM.VSAY.landing)||HOM.winLook(c,P.H,'right','Look out of the window',HOM.VSAY.landing); c.hang('picture',P.H,'front',.3,1.5,{w:.9,h:.6,frame:S.frame})||c.hang('picture',P.H,'back',.3,1.5,{w:.9,h:.6,frame:S.frame});
  for(const e of E) if(e.f===1&&e.act!=='bed') HOM.vput(c,R,F,e);
};
VEN.villa={name:'Villa',door:'the villa',ex:.84,floorName:(i,c)=>['the ground floor','the upper floor'][i]||`floor ${i+1}`,build(c){
  const F=HOM.vfam(c),S=HOM.vstyle(c),E=HOM.vsched(c,F); if(c.floor===0) HOM.villa0(c,F,S,E); else HOM.villa1(c,F,S,E); }};

// ================================================================ the guest house (Blackstrand): a seaside bed and breakfast
// Downstairs the hall with the landlady's desk and the keys, the breakfast room, the residents' lounge and the kitchen;
// upstairs numbered rooms off the landing (most shut, with guests behind the doors; one or two open) and a shared bathroom.
HOM.GSAY={
  landlady:['Breakfast is seven till half nine. Half nine means half nine. It does not mean twenty to ten.','Rooms are thirty a night. The view of the bins is included.','We’ve had this place thirty-one years. Thirty-one years of people asking if the sea is always this colour.','No baths after eleven. The boiler has strong views.','Sign the book, please. Real names. We had a Mr Smith last week, and there were three of him.','If you hear singing in room four, that’s Mr Ollerenshaw. He came for a week in the spring. Which spring, he won’t say.','Towels are on the bed. The good towels are in the cupboard. You are not the good towels.'],
  landlord:['We’re open. I’m asleep, but we’re open. Those are different things.','A room, at this hour? Go on, then. Don’t wake the wife; she has the opinions.','I do nights. Nights are quiet. Mostly it’s me, the clock and a man from room six who sleepwalks to the fridge.','Breakfast’s at seven. I wouldn’t get your hopes up. I’d get up, mind. She doesn’t do late.'],
  cook:['Full English, coming up. Well, a Full Cinder Bay: the same, but greyer.','Eggs any way you like, as long as you like them fried.','The black pudding’s from the butcher on Saltmarket. Don’t ask what’s in it. He won’t tell me either.','We’ve run out of beans. In thirty years we have never run out of beans. Today, beans.'],
  waitress:['Tea or coffee? The coffee’s instant. The tea is also fairly instant, if I’m honest.','Toast is coming. Toast is always coming. It’s practically a philosophy.','Table four wants more marmalade. Table four always wants more marmalade.','My mum owns the place. I’m “helping”. It’s in the will, apparently.'],
  guest:['We come every year. It rained last year. It rained the year before. We like to be sure.','The brochure said “sea view”. If I stand on the bed, it’s accurate.','We’re here for the walking. We walked to the pier. We will now sit down for a week.','Lovely room. The shower has two settings: lava and glacier.','She’s very strict about breakfast, the landlady. I respect it. I fear it slightly.','We were meant to go somewhere hot. Then we looked at the prices. Then we came here.'],
  resident:['I’ve lived in room two for twelve years. They still call me “the new chap”.','The jigsaw’s missing a piece. It’s been missing a piece since the last century. We know which one. We don’t talk about it.','I was in shipping. Well, I was on a ship. It comes to the same thing after a few sherries.','Dinner is at six. There isn’t any dinner. I just like to know when it is.'],
  door:['“Occupied! And no, we don’t want more towels!”','A muffled radio, then: “Who is it? If it’s about the singing, it wasn’t me.”','“Five more minutes!” It is three in the afternoon.','Two voices arguing about whose turn it was to bring the map.','“We’ve paid! We definitely paid! Haven’t we, Derek?”','Silence, then the sound of somebody trying very hard to be silent.','“Room service? Is there room service? Derek, is there room service?”'],
  doorNight:['A snore that rattles the door in its frame.','“It’s the middle of the night!” A pause. “Whoever you are.”','The creak of a bed and a whisper: “Ignore it. They’ll go away.”','Nothing but a clock ticking and somebody dreaming about fish, by the sound of it.'],
  book:['The visitors’ book: “Lovely stay, lovely breakfast, lovely landlady (she is watching us write this).”','“Rained all week. Would come again.” Underneath: “So would we.” “And us.” Nobody seems to have minded.','“Room 4 sang all night. Ten out of ten.”','A page of signatures. One just says “Derek”, underlined twice.'],
  keys:['A board of brass keys on numbered hooks, each fob the size of a brick. Nobody is losing these.','Three hooks are empty. One has a note: “Room 6 – lost AGAIN”.','The keys hang in a row like a very small choir.'],
  rules:['HOUSE RULES. No sand in the rooms. No fish in the rooms. No guests in the rooms who are not guests.','“Breakfast 7–9.30. Doors locked at midnight. Ring the bell. Ring it ONCE.”','A laminated sign about the shower, with a diagram. The diagram has made things worse.'],
  leaflets:['Boat trips round the bay, weather permitting. A note in biro: “it never permits”.','The lighthouse: open Tuesdays. A museum of fishing: one man, one net, very knowledgeable.','A leaflet for a dinner dance up on The Shelf: three courses, a band, and a dress code that rules you out.'],
  jigsaw:['A jigsaw of a lighthouse, nearly done, guarded by a card: “DO NOT TOUCH. MAJOR’S.”','Nine hundred and ninety-nine pieces. The thousandth is in somebody’s turn-up, years ago.','Somebody has sorted the sky pieces by shade of grey. There are many shades of grey.'],
  cereal:['Little boxes of cereal in a row. The good ones go by eight; you get the bran.','A jug of orange juice, a basket of sauces, and a tray of marmalades in tiny pots.','The toaster has a sign: “ONE AT A TIME. IT KNOWS.”'],
  basin:['A little basin in the corner, with two taps that disagree about everything.','A tiny wrapped soap sits on the basin like a guest of honour.','You run the hot tap. It thinks about it.'],
  tray:['The tea tray: a kettle, two cups, sachets of coffee and a packet of biscuits somebody has already opened.','Two biscuits, individually wrapped, like valuables.','Six sugars, one sweetener and a tea bag that has seen things.'],
  bath:['The shared bathroom. A rota on the door, a rubber mat in the bath and a stern sign about the plughole.','“Please do not run a bath after ten. The pipes are louder than you are.”','A shelf of other people’s shampoo, each bottle labelled with a room number and a threat.'],
  unpack:['We’ve brought too much. Three jumpers each, and it’s supposed to be summer.','I’m unpacking. My husband is “resting his eyes”. He has been resting them since Tuesday.','The wardrobe has four hangers. Four. Who owns four things?','Do you know if the pier’s open? Or the café? Or anything at all?'],
  sleeper:['Asleep, with a guidebook open on their chest at the page about the lighthouse.','Snoring in a steady, seaside sort of rhythm.','Fast asleep under a candlewick bedspread, one sock on.'],
  ensuite:['The en-suite: a shower in what used to be a wardrobe, and still feels like one.','A shower curtain printed with lighthouses. The water comes out in the same spirit: on, off, on.','A sliver of soap, a small towel and a sign: “PLEASE DO NOT CLEAN YOUR SHOES WITH THE TOWELS.”'],
  fire:['“IN THE EVENT OF FIRE: leave by the stairs, do not stop for your bucket and spade, assemble by the bins.”','“This fire door is to be kept SHUT.” It is propped open with the fire extinguisher.','A fire drill is held on the first Monday of every month. The last one was in 1997. Everybody did very well.','“Quiet after ten, please. This means you, Room 4.” Underneath, in a different pen: “and Room 6”.'],
  landing:['The sea, a strip of grey between two chimneys. The brochure says sea view, and the brochure is technically right.','A gull on the sill outside looks in at you as if you are the one on holiday from somewhere.','The promenade, the shelter, and a man in a cagoule eating chips with tremendous dignity in the rain.'],
  maid:['Mind the trolley. It goes left, whatever you tell it.','Rooms are done by eleven. Unless room six is in. Room six is always in.','I found a set of false teeth in room three. Nobody has claimed them. Nobody wants to.','Fresh towels on the trolley. Take one and I’ll have to count them all again.']
};
HOM.gstyle=c=>{ const r=mulberry(((c.seed|0)^0x6e57)>>>0),P=a=>a[floor(r()*a.length)];
  return {hallF:P(['checker','tile','carpet','checker']),hallW:P(['rose','butter','sage','sky']),carpet:P(['carpet','bluecarpet','greencarpet','carpet']),wall:P(['butter','rose','sage','cream','sky']),wood:P([FM.dark,FM.pine,FM.oak]),cloth:P([0xe9e2d4,0xf2d7d0,0xd9e8e2]),
    sofa:P([FM.rose,FM.green,FM.mustard,FM.plum]),arm:P([FM.leather,FM.green,FM.rose,FM.mustard]),room:P(['sky','butter','rose','mint','sage']),cover:P([0xc9a0b0,0x9fc9b5,0xd9c3a0,0x8a9ab0]),
    name:P(['Sea Breeze','Bella Vista','The Anchorage','Dunroamin','Seaview','The Laurels','Rockpool House','Mon Repos','Bay View','The Gables']),lady:P(['Mrs Pilling','Mrs Haworth','Mrs Scaife','Mrs Royle','Mrs Clegg','Mrs Nuttall'])}; };
HOM.glook=(seed,k)=>{ const P=(a,s)=>a[(s>>>0)%a.length];
  if(k==='lady') return HOM.look(seed,{old:true,top:P([0xc9502f,0x8a3f4a,0x5a4a6a,0x2f6f73],seed),bot:0x4a4136,acc:0xe9e2d4,wear:['skirt','sleeve','bun','jacket'],s:.95});
  if(k==='lord') return HOM.look(seed,{old:true,top:0x8a5a3a,bot:0x4a4136,shoe:0x5a3d28,acc:0x8a5a3a,wear:['trouser','sleeve','jacket','hairS']});
  if(k==='maid') return HOM.look(seed,{top:0x9fc9b5,bot:0x9fc9b5,acc:0xe9e2d4,shoe:0x1b1817,wear:['skirt','waist','sleeve','bun']});
  if(k==='cook') return HOM.look(seed,{top:0xf2efe6,bot:0x2e3440,acc:0xf2efe6,wear:['trouser','sleeve','hairS']});
  if(k==='jamas') return HOM.look(seed,{top:0x8a9ab0,bot:0x8a9ab0,shoe:0x3d4d6a,acc:0x8a9ab0,wear:['trouser','sleeve','hairS']});
  if(k==='old') return HOM.look(seed,{old:true,top:P([0x6b5a45,0x4a5a3a,0x3d4d6a],seed),bot:0x4a4136,wear:['trouser','sleeve','jacket','hairS'],s:.92});
  return HOM.look(seed,{top:P([0xc9502f,0x2f6f73,0xe9dcc2,0x3d4d6a,0xd9a62e,0x6d7f4a,0x9cb8b0],seed),wear:P([['trouser','hairS','sleeve'],['trouser','hairL','sleeve'],['skirt','hairL'],['trouser','bun','sleeve','jacket'],['trouser','hairS','jacket','sleeve']],seed>>>3)}); };
// the landlady's menu: a room for the night (sleep till seven: it saves), breakfast in the morning, a pot of tea
HOM.gmenu=(S,who,sub)=>VL.menu(S.name,sub,()=>{ const hr=GAME.hour,bf=hr>=7&&hr<9.5;
  return [VL.buy('A room for the night',30,'Sleep till seven. It saves your game.',()=>{ UI.close(); nap(7); return ''; }),
    bf?VL.food('Full breakfast',9,100,'Two eggs, bacon, sausage, beans, a tomato nobody asked for and a lot of toast.'):{t:'Full breakfast',d:'Served seven till half nine. Not twenty to ten.',p:-9,off:true},
    VL.food('A pot of tea',3,12,'Tea in a pot with a knitted cosy. It tastes faintly of the cosy.'),
    VL.info('Doors locked at midnight','Ring the bell. Once.')]; });
// little tables for two packed into a room from its back corner, chairs front and back of each (else left and right), added
// to T until it holds want. Each takes a box: the table, its chairs and a walkway round them that no other table's box may
// take (a seaside breakfast room is not generous with its aisles, but you can get to every chair)
HOM.moreTables=(c,room,o,T,want)=>{ const r=c.R(room),w=o.w||.8,d=o.d||.8,box=(tw,td)=>[tw/2+.5,td/2+.62+.36];
  const B=T.map(t=>{ const q=t.table,rd=q.kind==='roundtable',[bx,bz]=rd?[(q.o.r||.42)+.86,(q.o.r||.42)+.86]:box(q.o.w||w,q.o.d||d),sw=abs(sin(q.yaw))>.7; return [q.x,q.z,sw?bz:bx,sw?bx:bz]; });
  const clear=(x,z,hx,hz)=>B.every(([px,pz,phx,phz])=>abs(x-px)>=hx+phx-.05||abs(z-pz)>=hz+phz-.05);
  for(const yaw of [0,PI/2]){ const [mx,mz]=box(w,d),[hx,hz]=yaw?[mz,mx]:[mx,mz],[ax,az]=yaw?[d/2+.3,0]:[0,d/2+.3];
    for(let z=r.z0+hz;z<=r.z1-hz+1e-6&&T.length<want;z+=.2) for(let x=r.x0+hx;x<=r.x1-hx+1e-6&&T.length<want;x+=.2)
      if(clear(x,z,hx,hz)&&c.fitsBox(x,z,hx,hz,0)&&c.canStand(x+ax,z+az,.3)&&c.canStand(x-ax,z-az,.3)){ T.push(c.tableSet(x,z,{...o,yaw})); B.push([x,z,hx,hz]); } }
  return T; };
// downstairs: the landlady at her desk (the landlord, dozing, at night), the cook and the waitress at breakfast, guests
// eating, guests in the lounge in the evening, the permanent resident
HOM.guest0=(c,S)=>{ const {x0,x1}=c,h=c.hour,night=h<6.5||h>=23,bf=h>=7&&h<9.5,eve=h>=17&&h<23,r=mulberry(((c.seed|0)*17+floor(h)*59+((GAME.day|0)*7))>>>0),R={};
  const lit=(kind,k,o={})=>({kind,col:'warm',k:night?k*.45:k,sp:3.6,...o}),dim=(kind,k,o={})=>({...lit(kind,k,o),k:night?.3:k});
  const P=HOM.plan(c,{door:true,ch:2.4,minF:2.8,hw:1.0,hall:{name:'entrance hall',floor:S.hallF,wall:S.hallW,light:lit('pendant',1.25,{sp:4.2})},entry:{name:'porch'},stair:{floor:'carpet'}}); c.way();
  const H=P.H,hr=c.R(H),rects=[];
  for(const q of P.back){ const bw=HOM.W(q),n=bw<5.6?1:bw<10.5?2:3; HOM.cutX(c,q,Array(n).fill(1)).forEach(x=>rects.push({r:x,back:true})); }
  for(const q of [P.fl,P.fr,...P.front]) if(q){ if(HOM.W(q)>7.5) HOM.cutX(c,q,[1,1]).forEach(x=>rects.push({r:x,back:false})); else rects.push({r:q,back:false}); }
  rects.sort((a,b)=>HOM.A(b.r)-HOM.A(a.r));
  const take=f=>{ const i=rects.findIndex(f); return i<0?null:rects.splice(i,1)[0]; },mk=(q,name,o)=>c.room(q.r[0],q.r[1],q.r[2],q.r[3],{name,...o});
  const bq=take(()=>true),lq=take(q=>HOM.A(q.r)>=7),kq=take(q=>q.back&&HOM.W(q.r)>=2.4&&HOM.A(q.r)>=6),oq=rects.splice(0);
  const BR=bq?mk(bq,'breakfast room',{floor:S.carpet,wall:S.wall,light:dim('pendant',1.25,{sp:3.4})}):null,LO=lq?mk(lq,'residents’ lounge',{floor:S.carpet,wall:S.wall==='sage'?'rose':'sage',light:lit('pendant',1.15)}):null;
  const KI=kq?mk(kq,'kitchen',{floor:'lino',wall:'cream',light:dim('tube',1.3,{col:'neutral'})}):null,OF=oq.map((q,i)=>mk(q,i===1?'laundry':'office',{floor:i===1?'lino':'carpet',wall:'cream',light:dim(i===1?'tube':'bulb',1.1)}));
  const rooms=[BR,LO,KI,...OF].filter(x=>x!==null),halls=[H,P.V].filter(x=>x!==null);
  if(KI!==null&&BR!==null&&HOM.share(c,KI,BR)>=1.2) c.link(KI,BR,{door:true,w:.9});
  const left=HOM.connect(c,rooms.filter(x=>x!==KI||HOM.share(c,KI,BR??-1)<1.2),halls,{w:.95}); for(const q of left){ const nb=rooms.find(o=>o!==q&&HOM.share(c,q,o)>=1.2); if(nb!==undefined) c.link(q,nb,{door:true,w:.85}); }
  R.roomFor=()=>LO??BR??H;
  // ---- the desk, free-standing in the hall: the landlady's place behind it, room in front to sign the book. Across the back
  // of the hall facing the door; else side-on, a little way out from a wall; a plain writing desk when the counter will not go
  let desk=null; const kx=c.core?c.core.x0:hr.x1;
  const tryDesk=(kind,x,z,yaw,w)=>{ const d=c.tryPut(kind,x,z,yaw,kind==='reception'?{w,d:.66,bell:true,col:S.wood,keep:true}:{w,d:.6,col:S.wood,papers:true,lamp:true,keep:true}); if(!d) return null;
    const [bx,bz]=c.at(d,0,-.64),[fx,fz]=c.at(d,0,.83); if(c.canStand(bx,bz,.25)&&c.canStand(fx,fz,.25)) return d; c.drop(d); return null; };
  for(const [kind,w] of [['reception',1.6],['reception',1.2],['desk',1.1]]){
    for(const t of [.85,.7,.55,.4,.25,.1,0,1]){ desk=tryDesk(kind,lerp(hr.x0+w/2+.35,max(hr.x0+w/2+.35,kx-w/2-.35),t),hr.z0+1.02,0,w); if(desk) break; }
    if(!desk&&hr.z1-hr.z0>=w+.5) for(const t of [.5,.3,.7]){ const z=lerp(hr.z0+w/2+.25,hr.z1-w/2-.25,t); desk=tryDesk(kind,hr.x0+1.02,z,PI/2,w)||tryDesk(kind,hr.x1-1.02,z,-PI/2,w); if(desk) break; }
    if(desk) break; }
  // ---- the breakfast room: little tables with cloths (and, with no kitchen, the cooking done at a counter in the corner), the
  // sideboard with the cereal; the lounge: sofa, armchairs, telly, jigsaw
  const KB=KI===null&&BR!==null?HOM.kitchen(c,BR,{col:0xe8dcc0,top:FM.wood,table:false,w:2.0}):null;
  // (packed from the corner first; laid out on an even grid instead when that gets as many in)
  let T=[]; if(BR!==null){ const q=c.R(BR),to={w:.8,d:.8,n:2,chair:'chair',col:S.wood,cloth:S.cloth},want=max(2,floor((q.x1-q.x0)*(q.z1-q.z0)/5.5)),drop=L=>L.forEach(t=>{ (t.chairs||[]).forEach(x=>c.drop(x)); c.drop(t.table); });
    const G=c.tables(BR,{...to,sx:1.8,sz:2.8,margin:.45})||[]; if(G.length<want){ drop(G); T=HOM.moreTables(c,BR,to,[],want); if(T.length<=G.length){ drop(T); T=HOM.moreTables(c,BR,to,c.tables(BR,{...to,sx:1.8,sz:2.8,margin:.45})||[],want); } } else T=G;
    // (a small breakfast room, the cooking done in it too: one table for four rather than one for two)
    if(T.length<2){ const n0=T.reduce((a,t)=>a+t.chairs.length,0); drop(T); const t4=HOM.table(c,BR,{w:1.2,d:.8,n:4,chair:'chair',col:S.wood,cloth:S.cloth,round:false}),T4=HOM.moreTables(c,BR,to,t4?[t4]:[],want);
      if(T4.reduce((a,t)=>a+t.chairs.length,0)>n0) T=T4; else { drop(T4); T=HOM.moreTables(c,BR,to,[],want); } }
    if(!T.length){ const t=HOM.table(c,BR,{w:.9,d:.8,n:2,chair:'chair',col:S.wood,cloth:S.cloth}); if(t) T=[t]; } }
  // (a front hall as big as a room, the breakfast room small: a couple of tables in the hall's window as well; a hall that is
  // the whole front of the house, a pair of armchairs in it too)
  const bigH=(hr.x1-hr.x0)*(hr.z1-hr.z0)>=22&&hr.z1-hr.z0>=2.7,wholeH=bigH&&P.V===null&&hr.x1-hr.x0>=c.W-.1;
  if(bigH&&(T.length<2||wholeH&&T.length<3)) HOM.moreTables(c,H,{w:.8,d:.8,n:2,chair:'chair',col:S.wood,cloth:S.cloth},T,T.length+2);
  let L=null; if(LO!==null) L=HOM.living(c,LO,{col:S.sofa,wood:S.wood,rug:0x8a5a3a,fireCol:FM.white,armCol:S.arm,fire:true});
  const K=KI!==null?HOM.kitchen(c,KI,{col:0xe8dcc0,top:FM.wood,table:false,w:2.8}):KB||{units:null};
  // ---- people sitting: breakfast, the lounge, the landlord asleep at night (in his chair behind the desk, else the lounge's armchair)
  if(night){ const lord={role:'Landlord',look:HOM.glook((c.seed|0)*3+1,'lord'),menu:HOM.gmenu(S,'The landlord',`The landlord wakes with a start. “${S.name}. We’re full. Unless we aren’t.”`),verb:'Wake',lines:HOM.GSAY.landlord};
    let ch=null; if(desk){ const [cx,cz]=c.at(desk,0,-.62); if(c.canStand(cx,cz,.25)) ch=c.put('chair',cx,cz,desk.yaw,{col:S.wood}); }
    if(ch) c.sit(ch,0,lord); else if(L&&L.arm&&HOM.free(L.arm,0)) c.sit(L.arm,0,lord); else { const s=VL.spot(c,H); if(s) c.npc({...lord,verb:undefined,x:s[0],z:s[1],yaw:0,pose:'stand'}); } }
  const chairs=T.flatMap(t=>t.chairs||[]);
  if(bf){ const n=min(chairs.length,1+floor(r()*min(6,chairs.length))); for(let i=0;i<n;i++){ const ch=chairs[floor(r()*chairs.length)]; if(!HOM.free(ch,0)) continue; c.sit(ch,0,{role:'Guest',look:HOM.glook((c.seed|0)*31+i*7+(GAME.day|0),'guest'),lines:HOM.GSAY.guest}); } }
  else if(!night&&r()<.25&&chairs.length){ const ch=chairs[0]; c.sit(ch,0,{role:'Guest',look:HOM.glook((c.seed|0)*31+5,'guest'),lines:HOM.GSAY.guest}); }
  if(L&&!night){ const res=r()<(eve?.8:.45); if(res&&L.arm&&HOM.free(L.arm,0)) c.sit(L.arm,0,{role:'Resident',label:'Talk to the resident',look:HOM.glook((c.seed|0)*5+3,'old'),lines:HOM.GSAY.resident});
    const n=eve?1+floor(r()*2):r()<.3?1:0; for(let i=0;i<n;i++) HOM.seatIn(c,[L.sofa],{role:'Guest',look:HOM.glook((c.seed|0)*41+i*3+(GAME.day|0),'guest'),lines:HOM.GSAY.guest}); }
  VL.seats(c,[...chairs,L&&L.sofa,L&&L.arm]);
  // ---- things to press E at
  // the visitors' book on the desk (on a hall table when there is no desk); the keys on the wall behind the desk, else the
  // nearest wall of the hall that takes them
  const book=desk||VL.wall(c,'hom_console',H,['left','right','back','front'],{w:.9,col:S.wood},[.5,.3,.7]); if(book){ const [bx,bz]=c.at(book,desk?.3:0,(book.o.d??.5)/2+.45); VL.look(c,bx,bz,'Read the visitors’ book',HOM.GSAY.book,{it:book,r:.9}); }
  const dsd=desk?(abs(desk.yaw)<.1?'back':desk.yaw>0?'left':'right'):null; let kr=dsd?c.hang('keyrack',H,dsd,VL.tOf(c,H,dsd,desk.x,desk.z),1.45):null;
  for(const [sd,t] of [['back',.2],['back',.8],['left',.3],['right',.3],['left',.7],['right',.7],['back',.5]]){ if(kr) break; kr=c.hang('keyrack',H,sd,t,1.45); }
  if(kr) VL.lookAt(c,kr,'Look at the keys',HOM.GSAY.keys);
  const nb=c.hang('noticeboard',H,'left',.5,1.3,{w:.7})||c.hang('noticeboard',H,'right',.5,1.3,{w:.7})||c.hang('noticeboard',H,'front',.25,1.3,{w:.7}); if(nb) VL.lookAt(c,nb,'Read the house rules',HOM.GSAY.rules);
  const lf=(P.V!==null?c.hang('hom_leaflets',P.V,'left',.5,.75)||c.hang('hom_leaflets',P.V,'right',.5,.75):null)||c.hang('hom_leaflets',H,'front',.75,.75)||c.hang('hom_leaflets',H,'left',.3,.75); if(lf) VL.lookAt(c,lf,'Take a leaflet',HOM.GSAY.leaflets);
  if(BR!==null){ const sb=VL.wall(c,'dresser',BR,['back','left','right','front'],{col:S.wood,w:1.3,stuff:true},[.5,.3,.7]); if(sb) VL.lookAt(c,sb,'Look at the sideboard',HOM.GSAY.cereal); }
  if(L){ if(L.tv) HOM.lookAt(c,L.tv,0,'Watch the telly',['A quiz show. Nobody in the lounge has got one right in years, and they shout every answer.','The weather: rain, then more rain, then a brighter spell for the people in the hills.','A programme about antiques. The resident says he has one of those. He does not.']);
    const jt=c.tryPut('table',...(()=>{ const q=c.R(LO); return [(q.x0+q.x1)/2,(q.z0+q.z1)/2]; })(),0,{w:1.0,d:.7,col:S.wood,keep:true}); if(jt) HOM.lookAt(c,jt,0,'Look at the jigsaw',HOM.GSAY.jigsaw,{d:.35}); if(L.shelf) HOM.lookAt(c,L.shelf,0,'Look at the books',['Paperbacks left behind by guests: thrillers with the last page torn out, and a guide to a town a long way from here.','A row of seaside romances, all set in a guest house exactly like this one.','A birdwatching book with every gull ticked off and a note: “too many”.']); }
  if(K.units){ const [tx,tz]=HOM.at(c,K.units,K.kdx,.45); HOM.tea(c,tx,tz,{it:K.units,label:'Make a cup of tea'}); }
  // ---- the rest
  VL.wall(c,'radiator',H,['left','right','front'],{w:.8,keep:false},[.5,.3,.7]); VL.corners(c,'plant',H,{},['fl','fr','bl']);
  if(min(hr.x1-hr.x0,hr.z1-hr.z0)>=1.9){ const bn=VL.wall(c,'bench',H,['left','right'],{w:1.2,col:S.wood},[.3,.7]); if(bn) VL.seats(c,[bn]); } for(const [sd2,t] of [['left',.25],['right',.75],['left',.75],['right',.25]]) c.hang('picture',H,sd2,t,1.5,{w:.5,h:.4}); if(P.V!==null){ VL.corners(c,'coatrack',P.V,{},['bl','br']); c.hang('picture',P.V,'left',.3,1.5,{w:.5,h:.4}); } else VL.corners(c,'coatrack',H,{},['fr','fl']);
  if(wholeH&&hr.x1-hr.x0>=12){ const pr=HOM.pair(c,H,S); if(pr.length) VL.seats(c,pr); }
  c.hang('clock',H,'back',.15,2.0)||c.hang('clock',H,'left',.8,2.0); if(BR!==null){ c.hang('picture',BR,'left',.5,1.5,{w:.7,h:.5})||c.hang('picture',BR,'right',.5,1.5,{w:.7,h:.5}); VL.wall(c,'radiator',BR,['left','right','back'],{w:.8,keep:false},[.5,.3,.7]); }
  if(LO!==null){ VL.wall(c,'radiator',LO,['left','right','back'],{w:.8,keep:false},[.5,.3,.7]); c.hang('picture',LO,'left',.5,1.5,{w:.8,h:.55}); }
  OF.forEach((o,i)=>{ if(i===1){ const w=VL.wall(c,'washer',o,['back','left','right'],{},[.3,.7,.5]); if(w) HOM.lookAt(c,w,0,'Look at the washing machines',['A washing machine on its fourth sheet-load of the day, walking slowly across the floor.','Piles of folded sheets, sorted by room number and, it seems, by grudge.','A notice: “Guests may NOT use the machine. Especially room six.”'],{d:.35}); VL.wall(c,'hom_airer',o,['left','right','front','back'],{},[.5,.3,.7]); VL.wall(c,'shelf',o,['left','right','back'],{w:1.0,d:.4,h:1.7,goods:'cans'},[.5,.3,.7]); return; }
    const dk=HOM.desk(c,o,{w:1.1,d:.6,col:S.wood,chair:'officechair'}); if(dk) HOM.lookAt(c,dk.desk,.35,'Look at the ledger',['The bookings ledger, in three colours of ink. Red means “paid”. Nobody knows what green means.','A calendar with “INSPECTOR??” written on next Thursday and then crossed out, hard.','A stack of postcards from former guests, all of the same lighthouse.'],{d:.3}); VL.wall(c,'filing',o,['left','right','back'],{},[.5,.3,.7]); });
  // ---- people standing: the landlady behind her desk; the cook and the daughter at breakfast
  if(!night){ const lady={role:'Landlady',label:`Talk to ${S.lady}`,look:HOM.glook((c.seed|0)*3+2,'lady'),menu:HOM.gmenu(S,S.lady,`Welcome to ${S.name}. ${S.lady} has a pen ready and a look that says you will be signing the book.`),lines:HOM.GSAY.landlady};
    const [lx,lz]=desk?c.at(desk,0,-.64):[0,0],n=desk&&c.canStand(lx,lz,.25)?c.npc({...lady,x:lx,z:lz,yaw:desk.yaw}):null;
    if(!n){ const s=(book&&HOM.stand(c,book,.4,.5))||HOM.spot(c,H); if(s) c.npc({...lady,x:s[0],z:s[1],yaw:s[2]??0}); } }
  if(bf&&K.units){ const s=HOM.stand(c,K.units,.4,K.units.o.hob??0)||HOM.stand(c,K.units,.4,0); if(s) c.npc({x:s[0],z:s[1],yaw:s[2],pose:'work',role:'Cook',look:HOM.glook((c.seed|0)*3+4,'cook'),lines:HOM.GSAY.cook}); }
  if(bf&&BR!==null){ const s=VL.spot(c,BR); if(s) c.npc({x:s[0],z:s[1],yaw:c.rr(-PI,PI),role:'Waitress',look:HOM.glook((c.seed|0)*3+5,'maid'),lines:HOM.GSAY.waitress}); }
};
// upstairs: the landing and its numbered rooms. Most are shut (knock, and the guest answers through the door); one or two
// stand open, a guest unpacking or asleep; one at the back is the shared bathroom. The maid's trolley by day
HOM.groom=(c,id,S,o={})=>{ const r=c.R(id),twin=o.twin&&r.x1-r.x0>=3.0&&r.z1-r.z0>=2.6; let beds=[];
  if(twin){ for(const t of [.22,.78]){ const b=c.fit('bed',id,'back',t,{w:.92,col:S.wood,cover:S.cover}); if(b) beds.push(b); } if(beds.length<2){ beds.forEach(b=>c.drop(b)); beds=[]; } }
  if(!beds.length){ const b=HOM.bedroom(c,id,{w:min(r.x1-r.x0,r.z1-r.z0)<3.0?.95:1.4,frame:S.wood,cover:S.cover,store:false}).bed; if(b) beds.push(b); }
  return beds; };
HOM.guestUp=(c,S)=>{ const h=c.hour,night=h<6.5||h>=23,r=mulberry(((c.seed|0)*23+c.floor*101+((GAME.day|0)*13))>>>0);
  const P=VL.spine(c,{rects:true,bw:3.1,fw:3.4,hall:{name:'landing',floor:S.carpet,wall:S.hallW,light:{kind:'bulb',col:'warm',k:night?.7:1.15,sp:4.2}}}); c.way();
  const H=P.hall,rects=[...P.front.map(q=>({q,front:true})),...P.back.map(q=>({q,front:false}))],n=rects.length,base=(c.floor-1)*n;
  // the shared bathroom: the smallest back room (when there are three rooms or more)
  let bath=null; if(n>=3){ const bs=rects.filter(x=>!x.front).sort((a,b)=>HOM.A(a.q)-HOM.A(b.q)); if(bs.length) bath=bs[0]; }
  // one room always stands open (the biggest), sometimes a second; with no bathroom on the floor the open one has a shower room
  const guestRooms=rects.filter(x=>x!==bath),opens=new Set(); const want=guestRooms.length>=4&&r()<.5?2:1;
  for(const x of guestRooms.slice().sort((a,b)=>HOM.A(b.q)-HOM.A(a.q))) if(opens.size<want&&HOM.A(x.q)>=(opens.size?7.5:5.5)&&(!opens.size||r()<.8)) opens.add(x);
  let shown=0;
  rects.forEach((x,i)=>{ const num=base+i+1,q=x.q;
    if(x===bath){ const id=VL.unit(c,H,q,{name:'bathroom',floor:'tile',wall:'white',light:{kind:'bulb',col:'warm',k:1.1}}); const b=HOM.bath(c,id,{}); HOM.bathLook(c,b,'Look round the bathroom',HOM.GSAY.bath); return; }
    if(!opens.has(x)){ VL.shut(c,H,q,{num:String(num),lines:night?HOM.GSAY.doorNight:HOM.GSAY.door}); return; }
    const es=bath===null&&HOM.W(q)>=4.2,id=VL.unit(c,H,es?[q[0]+1.6,q[1],q[2],q[3]]:q,{name:`room ${num}`,floor:S.carpet,wall:S.room,light:{kind:'pendant',col:'warm',k:night?.4:1.05,sp:4.4}});
    if(es){ const sr=c.room(q[0],q[1],q[0]+1.6,q[3],{name:'shower room',floor:'tile',wall:'white',light:{kind:'bulb',col:'warm',k:1.1}}); c.link(sr,id,{door:true,w:.75,at:HOM.endAt(c,sr,id,.75,x.front?'hi':'lo')}); HOM.bathLook(c,HOM.bath(c,sr,{shower:true}),'Look round the shower room',HOM.GSAY.ensuite); }
    const beds=HOM.groom(c,id,S,{twin:r()<.4});
    const g={role:'Guest',look:HOM.glook((c.seed|0)*59+num*7+(GAME.day|0),night?'jamas':'guest')};
    if(night&&beds[0]){ HOM.sleeper(c,beds[0],{...g,label:'Wake the guest',lines:HOM.GSAY.sleeper}); shown++; }
    VL.seats(c,beds);
    const guard=HOM.guard(c,beds.flatMap(b=>HOM.bedSides(c,b)));
    const bs=VL.wall(c,'basin',id,['left','right','front','back'],{},[.15,.85,.3,.7,.5]); if(bs){ VL.above(c,bs,'mirror',1.15,{w:.45,h:.55}); HOM.lookAt(c,bs,0,'Wash your face',HOM.GSAY.basin); }
    const dr=VL.wall(c,'dresser',id,['left','right','front','back'],{col:S.wood,w:.9},[.5,.3,.7]); if(dr){ const [tx,tz]=c.at(dr,-.2,0),tr=c.put('hom_tray',tx,tz,dr.yaw,{y:.84}); HOM.lookAt(c,dr,0,'Look at the tea tray',HOM.GSAY.tray,{it:tr}); }
    VL.wall(c,'wardrobe',id,['left','right','front','back'],{col:S.wood,w:.9},[.15,.85,.3,.7]);
    let cs=null; if(!night){ const b=beds[0]; if(b){ for(const [px,pz] of [[0,1.45],[.9,1.35],[-.9,1.35]]){ const [ox,oz]=c.at(b,px,pz); cs=c.tryPut('hom_opencase',ox,oz,b.yaw+PI,{keep:true}); if(cs) break; } } }
    if(!cs) VL.corners(c,'hom_case',id,{},['fl','fr','bl','br']);
    HOM.unguard(c,guard);
    VL.wall(c,'radiator',id,['left','right','front'],{w:.7},[.5,.3,.7]); c.hang('picture',id,'left',.5,1.5,{w:.5,h:.4})||c.hang('picture',id,'right',.5,1.5,{w:.5,h:.4});
    if(!night&&r()<.75){ const s=cs?HOM.stand(c,cs,.35,0):null,p=s||VL.spot(c,id); if(p){ c.npc({...g,x:p[0],z:p[1],yaw:s?s[2]:c.rr(-PI,PI),pose:s?'work':'stand',lines:HOM.GSAY.unpack}); shown++; } } });
  // the landing: a radiator, a picture, a fire extinguisher; the maid and her trolley mid-morning
  VL.wall(c,'radiator',H,['left','right','back','front'],{w:.8,keep:false},[.1,.9,.5]); c.hang('picture',H,'back',.15,1.5,{w:.5,h:.4})||c.hang('picture',H,'front',.15,1.5,{w:.5,h:.4}); VL.wall(c,'extinguisher',H,['left','right'],{keep:false},[.5]);
  HOM.notices(c,H,HOM.GSAY.fire,[['left',.5],['right',.5],['back',.1],['front',.1],['back',.9],['front',.9],...[.3,.7,.5,.2,.8,.4,.6].flatMap(t=>[['back',t],['front',t]])],'Read the fire notice'); HOM.winLook(c,H,'left','Look out of the window',HOM.GSAY.landing)||HOM.winLook(c,H,'right','Look out of the window',HOM.GSAY.landing);
  if(h>=9.5&&h<13&&r()<.7){ const t=VL.wall(c,'trolley',H,['back','front'],{kind:'clean'},[.3,.7,.5,.15,.85]); const s=t?HOM.stand(c,t,.35,0):null,p=s||VL.spot(c,H); if(p) c.npc({x:p[0],z:p[1],yaw:s?s[2]:0,role:'Maid',pose:s?'work':'stand',label:'Talk to the maid',look:HOM.glook((c.seed|0)*3+6+c.floor,'maid'),lines:HOM.GSAY.maid}); }
};
VEN.guesthouse={name:'Guest house',door:'the guest house',ex:.84,busy:h=>h<6.5||h>=23?.15:.35+.65*max(exp(-((h-8.2)**2)/1.5),exp(-((h-20)**2)/6)),
  floorName:(i,c)=>i===0?'the hall':i===c.top&&i>1?'the top floor':['the hall','the first floor','the second floor','the third floor'][i]||`floor ${i+1}`,
  build(c){ const S=HOM.gstyle(c); if(!c.core){ const id=c.room(c.x0,c.z0,c.x1,c.z1,{name:'hall',floor:S.hallF,wall:S.hallW}); VL.wall(c,'reception',id,['back'],{w:1.6,bell:true}); return; } if(c.floor===0) HOM.guest0(c,S); else HOM.guestUp(c,S); }};

// ================================================================ the apartments (The Spires): a downtown tower with a concierge
// The lobby with the concierge's desk, the post, sofas and a great deal of potted plant; the residents' gym and lounge behind.
// Upstairs a carpeted corridor of numbered doors, one or two standing open on a sleek flat; the penthouse at the top.
HOM.ASAY={
  flatArt:['A big print of the city at night, from a shop that sells big prints of the city at night.','A framed poster for an exhibition nobody who lives here went to.','An abstract in the same three colours as the cushions. Possibly the cushions came second.'],
  sculpt:['A bronze of a gull, three times life size, standing on one leg in the middle of the lobby. Children are not allowed to sit on it. Children sit on it.','A steel spiral called “Ascent”. The lift is out of order about once a month, which residents find a bit pointed.'],
  concierge:['Good evening. Are you expected? You don’t look expected.','Residents only beyond the plants. The plants are very clear about it.','The penthouse never comes down. Its shopping comes up, on its own, in the lift.','I know everyone’s name, their dog’s name and which of them owes the other money.','If you’re here for 1402, she’s at her pilates. If you’re here for 1403, he’s hiding from 1402.','Sign in, please. Not with a smiley face. We’ve had words about the smiley faces.','The lift is serviced on Thursdays. On Fridays it has opinions.'],
  porter:['Night porter. I watch the door, the door watches me. Neither of us blinks.','After midnight the lift only goes to floors that have paid their service charge.','Quiet as anything. A fox came in at two last week and asked for 1105.','You’ll want to be quick. The cleaners polish this floor at four and they take no prisoners.'],
  resident:['The service charge went up again. They’ve added a “wellness” to the gym. It’s a chair.','We moved here for the view. The view is of the other tower. They moved there for the view of us.','I haven’t met my neighbours. I know their deliveries, though. Lots of soup.','The lift plays music now. Nobody asked for it. Everybody hums it.','I’m on the eleventh floor. I take the stairs. I have never once taken the stairs.'],
  courier:['Signature for 1204. Nobody is ever in at 1204. I think 1204 is a myth.','I’ve been up and down that lift six times. It’s quicker to climb the outside.','Parcel for the penthouse. It’s a lamp. It’s the fourth lamp this month.'],
  door:['“Not today, thank you!” A dog barks agreement.','The muffled sound of a cello being played very seriously.','“If that’s about the parking, it isn’t my car. It is my car, but it isn’t.”','A voice on a phone call: “No, I can’t talk, someone’s at the door.” Nobody opens it.','“Leave it with the concierge!” You are not holding anything.','A long silence, then the clink of a lot of ice going into a glass.','“Is that the cleaner? You’re early. You’re a day early.”'],
  doorNight:['Through the door, a television asks if you are still watching.','A snore, then a smart speaker announcing the weather to nobody.','“Do you know what time it is?” A pause. “Neither do I. Go away.”','The hum of a very expensive fridge and nothing else.'],
  post:['A wall of steel letterboxes. Yours is not one of them, which is the best kind of post.','Most of the boxes are stuffed with takeaway menus. One is stuffed with a single, enormous catalogue.','A box labelled “PENTHOUSE” has its own little lock. It has never once had anything in it.'],
  art:['A canvas three metres wide, entirely white except for one dot. A plaque says the dot is the city.','Something tall in bronze. It might be a heron. It might be a feeling.','A neon sign that says “HOME” in lower case, so it doesn’t seem pushy.'],
  water:['A long, still pool of water with three pebbles in it. It is called a water feature, and it features water.','The fountain trickles. It has been tuned to the exact pitch of “you can’t afford this”.'],
  view:['Floor-to-ceiling glass and the whole of Cinder Bay below: the docks, the ferries, your own street, very small.','The tower opposite, close enough to see somebody in a towel making toast.','Clouds at eye level. The bay glitters. The air conditioning hums like it knows.'],
  island:['A kitchen island in white stone, so clean it may never have met a vegetable.','The hob is a sheet of black glass. The only thing it has heated is a teaspoon, once, by accident.','A fruit bowl with exactly three lemons in it, for display purposes only.'],
  gym:['The running machines face a mirror, so you can watch yourself get nowhere.','Spotless weights and a towel folded into a perfect square. Nobody has sweated here since the opening.','A sign: “Please wipe down the equipment.” The equipment has never needed it.'],
  sleeper:['Asleep under a duvet like a cloud, an eye mask on, a phone still glowing on the pillow.','Fast asleep. A smart speaker on the nightstand is playing whale noises to nobody.'],
  home:['You’re in my flat. I mean, the door was open. I mean, close it on your way out.','We got the corner unit for the light. It turns out light is mostly glare.','The island’s Italian. The fridge is Swedish. The bills are local.','I work from home. Home works from me. It’s a whole arrangement.','I’d offer you something, but the kitchen’s for show. We eat on the sofa like everybody else.'],
};
HOM.astyle=c=>{ const r=mulberry(((c.seed|0)^0xa9a7)>>>0),P=a=>a[floor(r()*a.length)],M={c:0xebe7e0,m:'FLOOR',p:10,a:.35};
  return {lobbyF:P([M,'terrazzo','stone',M]),lobbyW:P(['wood','slate','plaster','wood']),carpet:P(['greycarpet','bluecarpet','greycarpet']),corrW:P(['white','grey','plaster','sky']),floor:P(['oak',M,'oak','bigtile']),wall:P(['white','plaster','grey']),
    sofa:P([FM.mustard,FM.teal,0xc2452a,FM.navy,0xe9e4da]),arm:P([FM.leather,FM.grey,0x2b2d33]),wood:P([FM.oak,FM.walnut,FM.white]),units:P([FM.white,0x2b2d30,0x3a3f46]),top:P([FM.marble,FM.granite]),rug:P([0xd9d3c6,0x8a8f96,0x3d4d6a]),
    bedF:P(['greycarpet','oak']),bedW:P(['white','grey','slate']),cover:P([0xe9e4da,0x8a8f96,0x3d4d6a]),frame:P([0x1b1817,0xc9a24a,0xe9e2d4]),seat:FM.grey,fireCol:0x3a3633,lsofa:P([FM.leather,FM.navy,0x2b2d33,FM.teal,0x8a3f2a]),runner:P([0x7a2f2a,0x23304a,0x3a3633]),name:P(['Meridian','The Beacon','Harbour Point','Sapphire Court','Quayside One','The Lantern'])}; };
Object.assign(HOM.ASAY,{
  manager:['I manage the building. Mostly I manage how people feel about the building.','Every complaint goes in the folder. The folder has its own folder now.','The penthouse wants the lift held for him at seven every morning. The lift has views on that.','If it’s about the bins, it is always about the bins.'],
  cleaner:['I do this floor, the one above and the one below. This one’s the tidiest. Nobody lives here, really. They just sleep.','They leave me a note every week: “Please don’t move anything.” I have to move things. That is cleaning.','Mind the floor, it’s wet. It is always wet. I am very thorough.','The hoover is louder than the view is nice. I’ll be ten minutes.'],
  moving:['Moving in. Every box says “KITCHEN”. Every single one.','The removal men put the sofa in the shower room “for now”. That was Tuesday.','Mind the box marked “FRAGILE”. It isn’t. It’s shoes.','We downsized from a house. It turns out we owned eleven colanders.'],
  worker:['I come down here to work so I can tell people I’ve left the flat.','This is my office. My commute is the lift. Some days the lift is late.','I’m on a call. I am always on a call. I no longer know who with.','The internet is faster down here. Nobody knows why. Nobody asks.'],
  gymgoer:['Forty minutes on the bike and I’ve gone nowhere, which was the plan.','I don’t really use the gym. I like knowing it’s there. Like a will.','Somebody keeps putting the weights back in the wrong order. I have my suspicions. It’s 802.','It’s free with the service charge. Free in the sense of costing a fortune.'],
  lounger:['I sit down here because the flat is too quiet. Down here it’s also quiet, but with company.','There’s a book club on Thursdays. Nobody reads the book. We read each other’s post.','The pool table has never been used. The cue is still in its plastic.','People say you can hear the sea from this room. You can’t. People say it anyway.'],
  bikes:['Bicycles in rows, most of them carbon, all of them locked twice.','One bike has a child seat on the back and a lock the size of an anchor.','A bicycle with flat tyres and a cobweb. It was here before the building.'],
  parcels:['Shelves of parcels with flat numbers on them in marker pen. 1204 has seven.','A box the size of a fridge, addressed to the penthouse, marked “LAMP”.','Parcels, parcels, parcels. Somewhere in here is somebody’s birthday.'],
  rota:['The rota: who’s on the desk, who’s on nights and who’s on holiday, in a very small font.','A whiteboard: “LIFT 2: ENGINEER THURS”. Underneath, in a different hand: “AGAIN”.','A list of residents who have asked for the lift to be held. It is a long list. It is all the same name.'],
  notices:['“To whoever keeps leaving a bicycle on this landing: it has been noticed. It has been photographed.”','“The roof terrace is closed for the winter.” Underneath, in biro: “It was closed for the summer.”','“Lost: grey cat, answers to Mr Fitzgerald.” In pencil: “He doesn’t answer to anything.”','“Residents are reminded that the lift is not a changing room. You know who you are.”'],
  party:['Come in, come in. Shoes off. Not that it matters, the floor is heated.','We’re celebrating. I forget what. Something about the service charge.','Try the little things on sticks. Nobody knows what’s in them. That’s the fun.','It’s a housewarming. The flat was already warm. It’s the underfloor heating.'],
  keys:['My key is in my other coat. My other coat is inside.','I’ve been standing here ten minutes. The door has a code. The code is in my phone. My phone is inside, with the coat.','Don’t mind me. I’m just admiring my own front door. It’s a nice door.'],
  pool:['The balls are racked in a perfect triangle and have never once been broken.','A pool table in excellent order. One cue has been chalked. Nobody admits to it.'],
  coffee:['A pod machine. You choose a pod the colour of “intense”. It tastes, broadly, of colour.','The machine pierces a capsule with a noise like a small, polite crime. The coffee is fine.','You make a coffee. The machine asks to be descaled. Nobody who lives here knows what that means either.'],
  pcoffee:['The coffee machine is built into the wall like a safe. It asks how you take it, then makes a flat white regardless.','A bean-to-cup machine with a touch screen. You touch the screen. It shows you a picture of a bean.','Very good coffee with the whole bay underneath it. You drink it standing at the glass, like an advert for something.'],
  coffeeWait:['The machine is heating up again. It takes its time, and its pods, very seriously.'],
  cooler:['A paper cone of water, very cold. It tastes faintly of the gym.','The cooler gulps loudly, as if it is the one who is thirsty.'],
  coolerWait:['You’ve had a cone. The cones are rationed. Nobody knows by whom.'],
  fridge:['A fridge with a water dispenser, an ice dispenser and, inside, one lemon and a bottle of champagne.','Oat milk, almond milk and a green juice with a date on it from last month.','A fridge so quiet you check that it’s on. It is on. It is judging you.'],
  shower:['A rainfall shower head the size of a dinner plate. It takes four minutes to agree on a temperature.','Soap that comes out as foam, shaped like a small cloud.','Towels the colour of wet slate, folded by a very tidy person or a machine.'],
  ward:['Suits on wooden hangers spaced exactly two fingers apart.','Gym clothes with the tags still on. Hope springs eternal.','Shoes in their boxes, each box with a photograph of the shoe on the end.'],
  desk:['Two monitors, one plant and a sticky note that says “BREATHE”.','A standing desk, set to sitting. It has always been set to sitting.'],
  washer:['A washer-dryer that tells you, by text message, when it has finished.','A drying rack of gym clothes and one very good shirt.'],
  globe:['An old globe in a brass stand. The island isn’t on it, which the owner says is half the appeal.','A globe with countries on it that have since changed their names, and one that has changed its mind.'],
  books:['Books bought by the metre in matching spines. One has been opened, at the middle, and left.','Coffee-table books about other people’s coffee tables.'],
  lift:['The lift arrives with a soft chime and a smell of somebody else’s perfume.','A brass panel of buttons. The top one is a key slot. You do not have the key.'],
  powner:['The lift opens straight into the flat. You would think that would bother people. It bothers people.','We bought the top floor so nobody could live above us. Now it’s the gulls, and they don’t pay a service charge either.','The bath faces the window and the bay. The window cleaner has seen everything and charges accordingly.','Mind the piano. It came in by crane. It is not leaving the same way.','The building manager calls me “the top floor”. Not by name. Just “the top floor”, as if I were weather.','There’s a roof terrace. We sat on it once, in June. It was very windy and a gull took my olive.'],
  pownerF:['The terrace is lovely in summer. In winter it is a very expensive wind.','We’re so high up the window cleaner comes on a rope and waves. I have stopped waving back.','The concierge rings up before anybody comes. Somebody, I see, was not rung up about.','From up here the bay looks like a model of itself. I keep expecting a hand to come down and move a boat.','We had the walls done in a colour called “Fog”. Then the real fog came in and we couldn’t see the walls.','The flat below complained about the piano. Nobody plays the piano. They complained about it in principle.'],
  pkeeper:['The concierge sends the post up at ten. The concierge sends the gossip up at ten past.','If the lift pings, look busy. It’s usually him.','I do the windows on the inside. A man on a rope does the outside. We nod to each other through the glass, like colleagues.','Four bathrooms, and one of them has never been used. I clean it anyway. It is the cleanest room on the island.','Shoes off at the lift, please. The floor is heated, and the floor has feelings.','I move the cushions an inch to the left. He moves them back. It’s the only conversation we have, and it’s a good one.'],
  pnight:['The concierge is supposed to ring up first. The concierge is going to have a very interesting morning.','Two in the morning, the whole town lit up underneath us like a dropped tray of jewellery, and you are standing in my kitchen.','I came out for a glass of water and found you. Neither of us is having the night we planned.','There’s a panic button by the bed. I’m deciding whether you count.'],
  pguest:['Lovely flat. You can see our house from here. Well, our roof. It needs doing.','We came up in the lift with a man and a very small dog. The dog lives here. I think the man is staff.','They put the wine out on the terrace to cool, which is to say it blew over.','I asked for the loo and was shown a door that is also a wall. Everything here opens if you lean on it.']
});
// a long, still pool in a stone trough with three pebbles in it: the lobby's water feature
Object.assign(FURN,{hom_pool:{w:2.4,d:.8,h:.42,build(m,o){ const w=o.w||2.4,d=o.d||.8,S=fc(o.col||0x6d6a63,'GLOSS',{a:.25}),e=.08; m.box(0,0,0,w/2,.3,d/2,S);
  for(const s of [-1,1]){ m.box(0,.3,s*(d/2-e/2),w/2,.12,e/2,S,0,63); m.box(s*(w/2-e/2),.3,0,e/2,.12,d/2-e,S,0,63); } m.box(0,.3,0,w/2-e,.06,d/2-e,{c:[.1,.32,.36],m:MAT.GLOSS,a:.95},0,16);
  for(const [x,z,s] of [[-.32,.08,.07],[.12,-.12,.05],[.36,.1,.06]]) m.blob(x*w,.36,z*d,s,s*.55,s,fc(0xe9e4da),4,0,1); }}});
// the concierge's menu (the night porter's at night)
HOM.amenu=(S,who)=>VL.menu(S.name,who,()=>[VL.food('A bottle of water',2,6,'Still water in a glass bottle with the building’s name etched on it. It tastes of money.'),
  VL.buy('Today’s paper',1,'The Cinder Bay Courier, ironed. Somebody has done the crossword in pencil and rubbed it out.',()=>pick(['A planning row about a bin store runs to four pages. You read all four.','The horoscopes promise a tall stranger. The concierge is quite tall.','A letter about the price of parking in The Spires, signed “Disgusted, Penthouse”.'],R)),
  VL.info('Parcels','Signed for and kept behind the desk. Unopened. Largely unopened.'),VL.info('Residents only','Beyond the plants. The plants are very firm about it.')]);
// who is in an open flat at this hour: [{seed, act}]
HOM.awho=(seed,h)=>{ const r=mulberry((seed*7+floor(h)*131+((GAME.day|0)*17))>>>0),n=r()<.45?2:1,out=[];
  for(let i=0;i<n;i++) out.push({seed:(seed*31+i*7+1)>>>0,act:h<7||h>=23.5?'bed':h<9?(i?'sofa':'island'):h<18?(r()<.5?'island':'sofa'):(i&&r()<.5?'island':'sofa')});
  return out; };
// a flat in a spine rect beside the corridor. Down one side the shower room (by the corridor) and the bedroom (at the windows),
// a box room between them when the flat is deep; the rest open plan: the kitchen and its island at the corridor end, the living
// room at the windows. A studio when narrow. o: {left: the side the bedrooms take, night, kind: 'home' | 'clean' | 'moving' |
// 'party', who: the residents [{seed, act}], seed}. Returns the rooms and pieces
HOM.apt=(c,hall,rect,S,o={})=>{ const [X0,Z0,X1,Z1]=rect,W=X1-X0,D=Z1-Z0,front=Z0>=c.R(hall).z1-.01,dir=front?1:-1,left=o.left??true,night=o.night,kind=o.kind||'home',A=HOM.ASAY,sd=(o.seed>>>0)||7;
  const zr=(v0,v1)=>front?[Z0+v0,Z0+v1]:[Z1-v1,Z1-v0],ux=u=>left?X0+u:X1-u,mk=(u0,v0,u1,v1,name,ro)=>{ const a=ux(u0),b=ux(u1),[za,zb]=zr(v0,v1); return c.room(min(a,b),za,max(a,b),zb,{name,...ro}); };
  const dark=night&&kind==='home'&&(o.who||[]).every(w=>w.act==='bed'),L=(k,o2={})=>({kind:'spot',col:'neutral',k:dark?.3:night?k*.45:k,sp:3.4,...o2}),R={front,dir,arms:[],stools:[]},studio=W<5.8,bd=min(2.3,D*.3),LV={floor:S.floor,wall:S.wall},wet={floor:'bigtile',wall:'white',light:L(1.15)};
  const door=(a,b,w)=>{ if(a!==undefined&&b!==undefined&&HOM.share(c,a,b)>=w+.25){ c.link(a,b,{door:true,w}); return true; } return false; };
  if(studio){ R.bath=mk(0,0,2.0,bd,'shower room',wet); R.kit=mk(2.0,0,W,bd,'kitchen',{...LV,light:L(1.2)}); R.liv=mk(0,bd,W,D,'studio',{...LV,light:L(1.25)});
    c.open(R.kit,R.liv,{pass:1.0}); c.link(R.kit,hall,{door:true,w:.95,at:ux(2.0+min(.75,(W-2.0)/2))}); door(R.bath,R.kit,.75)||door(R.bath,R.liv,.75); }
  else { const wb=clamp(W*.38,3.0,4.0),kd=D>=8?clamp(D*.36,3.6,4.4):0,bx=D-bd>5.8?4.4:0;
    R.bath=mk(0,0,wb,bd,'shower room',wet);
    if(bx){ R.boxKind=D-bx-bd>=2.6?'study':'utility'; R.box=mk(0,bd,wb,D-bx,R.boxKind,{floor:R.boxKind==='study'?S.bedF:'bigtile',wall:S.bedW,light:L(1.0,{kind:'pendant',sp:4.4})}); }
    R.bed=mk(0,bx?D-bx:bd,wb,D,'bedroom',{floor:S.bedF,wall:S.bedW,light:L(.95,{kind:'pendant',sp:4.4})});
    if(kd){ R.kit=mk(wb,0,W,kd,'kitchen',{...LV,light:L(1.25)}); R.liv=mk(wb,kd,W,D,'living room',{...LV,light:L(1.25)}); c.open(R.kit,R.liv,{pass:1.2}); }
    else R.liv=mk(wb,0,W,D,'living room',{...LV,light:L(1.25)});
    const ent=R.kit??R.liv; c.link(ent,hall,{door:true,w:.95,at:ux(wb+.75)}); door(R.bath,ent,.8)||door(R.bath,R.box,.75);
    door(R.bed,R.liv,.85)||door(R.bed,R.box,.85); if(R.box!==undefined) door(R.box,R.liv,.85)||door(R.box,ent,.85)||door(R.box,R.bath,.75); }
  // ---- the kitchen (an island when there is room), the sofa facing the windows, the bed
  // (an island only in a kitchen of its own or a big living room: sharing a small one, it would take the sofa's place)
  const lq=c.R(R.liv),K=HOM.kitchen(c,R.kit??R.liv,{col:S.units,top:S.top,island:!studio&&(R.kit!==undefined||(lq.x1-lq.x0)*(lq.z1-lq.z0)>=34),table:false,w:studio?1.8:2.8}); R.units=K.units; R.kdx=K.kdx; R.island=K.island;
  if(K.island) R.stools=c.items.filter(it=>it.kind==='barstool'&&Math.hypot(it.x-K.island.x,it.z-K.island.z)<1.4);
  if(studio){ R.bedP=HOM.bedroom(c,R.liv,{w:1.4,frame:S.wood,cover:S.cover,rug:S.rug,store:false,sides:['left','right',front?'front':'back']}).bed; R.sofa=VL.wall(c,'sofa',R.liv,['left','right',front?'front':'back'],{n:2,col:S.sofa},[.5,.3,.7,.2,.8]);
    if(!R.sofa){ const a=VL.corners(c,'armchair',R.liv,{col:S.arm},['fl','fr','bl','br']); if(a) R.arms=[a]; } }
  else { const f=HOM.float(c,R.liv,S,dir); R.sofa=f?f.sofa:VL.wall(c,'sofa',R.liv,['left','right',front?'back':'front'],{n:2,col:S.sofa},[.5,.3,.7]); R.arms=f?f.arms:[]; R.bedP=HOM.bedroom(c,R.bed,{w:1.6,frame:S.wood,cover:S.cover,rug:S.rug,store:false}).bed;
    if(!K.island) R.dt=VL.table(c,R.liv,{round:true,w:.9,n:2,chair:'chair',col:S.wood,chairCol:S.wood}); }
  // ---- whoever is in: the residents (asleep, at the island, on the sofa), the cleaner, the new people and their boxes, a party
  const P=[],res={role:'Resident',label:'Talk to the resident'}; let nbd=0;
  if(kind==='home') (o.who||[]).forEach((w,i)=>{ const base={...res,look:HOM.look(w.seed,{}),lines:A.home}; let q=null;
      if(w.act==='bed'){ const dx=HOM.sleepDx(c,R.bedP,nbd); if(dx!==null){ nbd++; HOM.sleeper(c,R.bedP,{...res,label:'Wake the resident',look:HOM.look(w.seed,{top:0xd9d3c6,bot:0xd9d3c6,acc:0xd9d3c6,shoe:0xe9e2d4,wear:['trouser','sleeve','hairS']}),lines:A.sleeper},dx); return; } }
      q=w.act==='island'?HOM.seatIn(c,R.stools,base)||HOM.seatIn(c,[R.sofa,...R.arms],base):HOM.seatIn(c,[R.sofa,...R.arms],base)||HOM.seatIn(c,R.stools,base); if(!q) P.push(base); });
  else if(kind==='party'){ HOM.seatIn(c,[R.sofa,...R.arms],{...res,label:'Talk to the host',look:HOM.look(sd,{}),lines:A.party}); for(let i=0;i<3+sd%3;i++) P.push({role:'Guest',label:'Talk to the guest',look:HOM.look(sd*13+i*7,{}),lines:[A.party[(i+1)%4],A.party[(i+2)%4],...A.home.slice(1,3)]}); }
  else if(kind==='moving'){ for(let i=0;i<4;i++){ const s=VL.spot(c,R.liv); if(s) c.tryPut('crate',s[0],s[1],c.rr(-.4,.4),{s:.55+.1*(i%3),col:0xb08a5a,opt:true}); } const lg=VL.spot(c,R.bed??R.liv); if(lg) c.tryPut('luggage',lg[0],lg[1],c.rr(-PI,PI),{opt:true});
    P.push({...res,label:'Talk to the new resident',look:HOM.look(sd*3+1,{}),lines:A.moving}); }
  else if(kind==='clean'){ const s=VL.spot(c,R.liv),t=s?c.tryPut('trolley',s[0],s[1],c.rr(-PI,PI),{kind:'clean',opt:true}):null; P.push({role:'Cleaner',label:'Talk to the cleaner',pose:'work',at:t,look:HOM.look(sd*3+2,{top:0x9cb8b0,bot:0x2e3440,acc:0x2f6f73,wear:['trouser','waist','sleeve','bun']}),lines:A.cleaner}); }
  VL.seats(c,[R.sofa,...R.arms,...R.stools,...(R.dt?R.dt.chairs:[])]);
  const guard=HOM.guard(c,HOM.bedSides(c,R.bedP));
  // ---- things to press E at: the coffee machine, the fridge, the island, the view, the shower room, the wardrobe, the box room
  if(K.units){ const sx=(K.units.o.sink??0)+.5,[kx,kz]=c.at(K.units,sx,-.12),cm=c.put('coffee',kx,kz,K.units.yaw,{y:.92}),[tx,tz]=HOM.at(c,K.units,sx,.45); HOM.tea(c,tx,tz,{it:cm||K.units,label:'Make a coffee',lines:HOM.rot(A.coffee,sd),wait:A.coffeeWait}); }
  if(K.fridge) HOM.lookAt(c,K.fridge,0,'Look in the fridge',HOM.rot(A.fridge,sd+1));
  if(K.island){ const [ix,iz]=c.at(K.island,0,-(.425+.4)); if(c.canStand(ix,iz,.25)) VL.look(c,ix,iz,'Look at the kitchen island',A.island,{it:K.island,r:1.0}); }
  { const q=c.R(R.liv); for(const t of [.72,.5,.88,.3]){ const vx=lerp(q.x0,q.x1,left?t:1-t),vz=front?q.z1-.7:q.z0+.7; if(c.canStand(vx,vz,.28)){ VL.look(c,vx,vz,'Look at the view',HOM.rot(A.view,sd+2),{r:.9}); break; } } }
  HOM.bathLook(c,HOM.bath(c,R.bath,{shower:true}),'Look round the shower room',HOM.rot(A.shower,sd+3));
  if(R.bed!==undefined){ const st=HOM.storage(c,R.bed,{frame:S.wood,dresserP:.5}); if(st.ward) HOM.lookAt(c,st.ward,0,'Look in the wardrobe',HOM.rot(A.ward,sd),{d:.4}); }
  if(R.box!==undefined){ if(R.boxKind==='study'){ const dk=HOM.desk(c,R.box,{pc:1,w:1.2,d:.65,col:S.wood,chair:'officechair'}); if(dk) HOM.lookAt(c,dk.desk,.35,'Look at the desk',A.desk,{d:.3}); VL.wall(c,'bookcase',R.box,['left','right','back','front'],{col:S.wood,keep:false,opt:true},[.5,.3,.7]); }
    else { const wm=VL.wall(c,'washer',R.box,['back','left','right','front'],{},[.5,.3,.7]); if(wm) HOM.lookAt(c,wm,0,'Look at the washing machine',A.washer,{d:.35}); VL.wall(c,'hom_airer',R.box,['left','right','front','back'],{keep:false,opt:true},[.5,.3,.7]); } }
  HOM.unguard(c,guard);
  // ---- the rest: a painting, a plant at the window, a lamp; then whoever is standing about
  const side=left?'right':'left',art=c.hang('picture',R.liv,side,.5,1.4,{w:1.4,h:.9,frame:S.frame})||c.hang('picture',R.liv,side,.3,1.4,{w:1.1,h:.75,frame:S.frame})||c.hang('picture',R.liv,side,.7,1.4,{w:1.1,h:.75,frame:S.frame}); if(art) HOM.lookAt(c,art,0,'Look at the painting',HOM.ASAY.flatArt,{d:1.2});
  HOM.window(c,R.liv,'bigplant',{keep:false},left?[.92,.08]:[.08,.92],dir); VL.corners(c,'lamp',R.liv,{keep:false},['bl','br','fl','fr']);
  for(const p of P){ const st=p.at?HOM.stand(c,p.at,.3,0):null,s=st||VL.spot(c,R.liv)||VL.spot(c,R.kit??R.liv); if(s){ const {at,...q}=p; c.npc({pose:'stand',yaw:c.rr(-PI,PI),...q,...(st?{yaw:st[2]}:{pose:'stand'}),x:s[0],z:s[1]}); } }
  return R; };

// ---------------------------------------------------------------- the lobby
// The lobby across the front, a lounge or two to its left in the wide towers; behind it the lift lobby and the residents' rooms
// (the gym, the post room, the cycle store, the building office). The concierge at the desk by day, the night porter at night
HOM.apt0=(c,S)=>{ const {x0,x1,z0,z1}=c,k=c.core,W=x1-x0,D=z1-z0,h=c.hour,night=h<7||h>=23,d=c.doors[0],dl=d?d.lx:(x0+x1)/2,A=HOM.ASAY,sd=c.seed|0;
  const r=mulberry((sd*29+floor(h)*61+((GAME.day|0)*17))>>>0),lit=(kind,kk,o={})=>({kind,col:'warm',k:night?kk*.6:kk,sp:3.8,...o}),LO={floor:S.lobbyF,wall:S.lobbyW};
  const zb=c.snapZ(z0+clamp(D*.4,4.6,8.4),.5),bw=k.x0-x0;
  const lift=c.room(bw>=2.6?k.x0:x0,z0,x1,zb,{name:'lift lobby',...LO,light:lit('spot',1.15,{sp:3.0})});
  let la=x0; if(W>=15){ la=c.snapX(min(dl-3.2,x1-clamp(W*.55,8.5,16)),.6); if(la-x0<4.6) la=x0; }
  const lob=c.room(la,zb,x1,z1,{name:'lobby',...LO,light:lit('spot',1.35,{sp:4.2})}); c.open(lift,lob);
  const RO={gym:{name:'residents’ gym',floor:'rubber',wall:'white',light:lit('panel',1.35,{col:'neutral'})},post:{name:'post room',floor:'lino',wall:'grey',light:lit('tube',1.2,{col:'neutral'})},
    bikes:{name:'cycle store',floor:'concrete',wall:'grey',light:lit('tube',1.1,{col:'neutral'})},office:{name:'building office',floor:'greycarpet',wall:'white',light:lit('panel',1.2,{col:'neutral'})},
    games:{name:'games room',floor:S.carpet,wall:'navy',light:lit('pendant',1.1,{shade:0x2b2d33,sp:4.4})},lounge:{name:'residents’ lounge',floor:'oak',wall:'sage',light:lit('pendant',1.2,{sp:4.2})},work:{name:'work lounge',floor:'oak',wall:'white',light:lit('pendant',1.25,{sp:4.2})}},RM={};
  if(la>x0){ const lw=la-x0; if(lw>=10.5){ const xm=c.snapX(x0+lw*.45,.6); RM.work=c.room(x0,zb,xm,z1,RO.work); RM.lounge=c.room(xm,zb,la,z1,RO.lounge); } else RM.lounge=c.room(x0,zb,la,z1,RO.lounge); }
  if(bw>=2.6){ const B=bw>=24?[['gym',7.5],['post',3.4],['bikes',4.2],['office',3.4],['games',0]]:bw>=15?[['gym',6],['post',3.4],['bikes',3.8],['office',0]]:bw>=9.5?[['gym',4.8],['post',3.0],['bikes',0]]:bw>=6?[['gym',bw-3.0],['post',0]]:[['post',0]];
    const xs=HOM.cuts(c,x0,k.x0,B.map(b=>b[1]),true); B.forEach(([n],i)=>{ RM[n]=c.room(xs[i],z0,xs[i+1],zb,RO[n]); }); }
  if(RM.lounge!==undefined) c.link(RM.lounge,lob,{w:2.0});
  HOM.connect(c,Object.keys(RM).filter(n=>n!=='lounge').map(n=>RM[n]),[lob,lift,...(RM.lounge!==undefined?[RM.lounge]:[])],{w:.95});
  c.way();
  // ---- the concierge's desk, facing the door, the building's name on the wall behind
  let desk=null;
  for(const z of [zb+1.7,zb+2.4]){ for(const x of [(la+k.x0)/2,(la+dl)/2,dl-2.6,dl+2.6]){ if(x-1.3<la+.4||x+1.3>x1-.4) continue; const dk=c.tryPut('reception',x,z,0,{w:2.2,col:S.wood,top:S.top,keep:true}); if(!dk) continue;
      const [bx,bz]=c.at(dk,0,-.72); if(c.canStand(bx,bz,.25)){ desk=dk; break; } c.drop(dk); } if(desk) break; }
  if(desk){ const [bx,bz]=c.at(desk,0,-.72); if(night){ const ch=c.put('officechair',bx,bz,desk.yaw,{col:0x2b2d33}); c.sit(ch,0,{role:'Night porter',label:'Talk to the night porter',verb:'Wake',look:HOM.look(sd*7+3,{top:0x3a3f46,bot:0x2e3440,acc:0xe9e2d4,shoe:0x1b1817,wear:['trouser','sleeve','jacket','hairS']}),menu:HOM.amenu(S,'The night porter looks up from a crossword.'),lines:A.porter}); }
    else c.npc({x:bx,z:bz,yaw:desk.yaw,pose:'stand',role:'Concierge',label:'Talk to the concierge',look:HOM.look(sd*7+1,{top:0x23304a,bot:0x23304a,acc:0xc9a24a,shoe:0x1b1817,wear:['trouser','sleeve','jacket',sd&1?'hairS':'bun']}),menu:HOM.amenu(S,'The concierge smiles the smile of someone who knows your flat number already.'),lines:A.concierge});
    const sg=c.hang('sign',lob,'back',VL.tOf(c,lob,'back',desk.x,desk.z),2.2,{w:2.0,h:.36,col:0x1b1b1d,ink:0xc9a24a,glow:[1,.8,.45]}); if(sg) VL.look(c,desk.x+1.5,desk.z+.95,'Sign the visitors’ book',[`You sign the visitors’ book. The ${night?'night porter':'concierge'} reads it upside down, without appearing to.`,'“Purpose of visit.” You write “visiting”. It seems to satisfy everybody.'],{it:desk,r:.9}); }
  // ---- seats for waiting: two sofas facing over a low table, either side of the way in
  const group=(x,z)=>{ if(!c.fitsBox(x,z,1.35,1.75,0)) return null; const a=c.tryPut('sofa',x,z-1.05,0,{n:2,col:S.lsofa,opt:true}); if(!a) return null; const b=c.tryPut('sofa',x,z+1.05,PI,{n:2,col:S.lsofa,opt:true});
    c.tryPut('coffeetable',x,z,0,{w:1.0,col:S.wood,mag:true}); c.put('rug',x,z,0,{w:2.6,d:2.6,col:S.rug}); return [a,b].filter(Boolean); };
  const seats=[],gx=[]; for(let x=la+1.9;x<=x1-1.9;x+=.5) if(abs(x-dl)>2.4) gx.push(x); gx.sort((a,b)=>abs(b-dl)-abs(a-dl));
  for(const z of [lerp(zb,z1,.62),lerp(zb,z1,.4)]) for(const x of gx){ if(seats.length>=(W>=15?6:2)) break; const g=group(x,z); if(g) seats.push(...g); }
  // a runner from the door, sculpture on plinths, a screen of plants along the walls of the wide lobbies
  if(d) c.put('rug',dl,(z1-.25+lerp(zb,z1,.42))/2,0,{w:1.9,d:z1-.25-lerp(zb,z1,.42),col:S.runner,inner:.8});
  if(W>=15){ let sh=null; for(const x of [lerp(la,dl,.5),lerp(dl,x1,.35)]){ const pl=c.tryPut('plinth',x,lerp(zb,z1,.2),0,{opt:true}); if(pl&&!sh){ sh=pl; HOM.lookAt(c,pl,0,'Look at the sculpture',HOM.ASAY.sculpt,{d:.35}); } }
    for(const sd2 of ['left','right']) c.along('bigplant',lob,sd2,{gap:1.4,max:4,pad:1.2},{opt:true,keep:false}); }
  if(!seats.length){ const a=VL.wall(c,'sofa',lob,['left','right'],{n:2,col:S.sofa},[.6,.4]); if(a) seats.push(a); }
  VL.seats(c,seats);
  // ---- the post, a painting, the water feature, plants
  const mb=c.fit('mailboxes',lob,'left',.35,{w:1.8})||c.fit('mailboxes',lob,'right',.35,{w:1.8})||c.fit('mailboxes',lob,'left',.65,{w:1.8})||c.fit('mailboxes',lob,'right',.65,{w:1.8})||VL.wall(c,'mailboxes',lift,['left','right'],{w:1.2},[.5,.3,.7]);
  if(mb) HOM.lookAt(c,mb,0,'Check the post',A.post);
  const art=(()=>{ for(const [rm,sd2,t,w] of [[lob,'right',.4,2.4],[lob,'left',.6,2.4],[lob,'back',.12,1.6],[lob,'back',.3,1.6],[lob,'back',.5,1.6],[lob,'back',.08,1.1],[lob,'back',.2,1.1],[lob,'back',.4,1.1],[lob,'back',.6,1.1],[lift,'left',.5,1.4],[lift,'left',.25,1.1],[lift,'left',.75,1.1],[lift,'right',.5,1.4],[lob,'front',.1,1.1],[lob,'front',.9,1.1]]){ const a=c.hang('picture',rm,sd2,t,1.55,{w,h:w*.6,frame:S.frame}); if(a) return a; } return null; })(); if(art) HOM.lookAt(c,art,0,'Look at the art',A.art,{d:1.4});
  for(const x of [lerp(la,dl,.55),lerp(dl,x1,.45)]){ const pz=lerp(zb,z1,.3),pl=c.tryPut('hom_pool',x,pz,0,{w:2.4,opt:true}); if(pl){ HOM.lookAt(c,pl,0,'Look at the water feature',A.water,{d:.4}); break; } }
  VL.corners(c,'bigplant',lob,{keep:false},['fl','fr','bl','br']); if(d) for(const sx of [-1,1]) c.tryPut('bigplant',dl+sx*(d.w/2+1.0),z1-.55,0,{opt:true});
  VL.corners(c,'bigplant',lift,{keep:false},['fl','fr']); HOM.notices(c,lift,A.notices,[['left',.45],['right',.45],['left',.15],['right',.85]]);
  // ---- the residents' rooms
  if(RM.gym!==undefined){ const g=RM.gym; const tm=VL.wall(c,'treadmill',g,['back','left','right'],{},[.3,.7,.5]); if(tm) HOM.lookAt(c,tm,0,'Look at the running machines',A.gym,{d:.3}); VL.wall(c,'treadmill',g,['back','left','right'],{keep:false,opt:true},[.7,.5,.3]);
    c.hang('mirror',g,'right',.5,1.0,{w:1.6,h:1.2})||c.hang('mirror',g,'left',.5,1.0,{w:1.6,h:1.2}); const wt=VL.wall(c,'weights',g,['left','right','front'],{},[.5,.3,.7]); VL.corners(c,'punchbag',g,{keep:false},['fl','fr']);
    const wc=VL.corners(c,'watercooler',g,{},['fr','fl','br','bl']); if(wc){ const [wx,wz]=HOM.at(c,wc,0,.4); HOM.tea(c,wx,wz,{it:wc,label:'Have a cup of water',hp:4,lines:A.cooler,wait:A.coolerWait}); }
    if(!night&&(h<9.5||(h>=17&&h<21.5))&&r()<.75){ const s=(wt&&HOM.stand(c,wt,.45,0))||VL.spot(c,g); if(s) c.npc({x:s[0],z:s[1],yaw:s[2]??c.rr(-PI,PI),pose:'stand',role:'Resident',label:'Talk to the resident',look:HOM.look((sd*11+floor(h))>>>0,{top:0x2b2b2d,bot:0x2b2b2d,wear:['trouser','sleeve','hairS']}),lines:A.gymgoer}); } }
  if(RM.post!==undefined){ const q=RM.post,sh=VL.wall(c,'shelf',q,['back','left','right'],{w:1.6,d:.45,h:1.8,col:0x8a8f96},[.5,.3,.7]); if(sh) HOM.lookAt(c,sh,0,'Look at the parcels',A.parcels); VL.wall(c,'shelf',q,['left','right','back'],{w:1.2,d:.45,h:1.8,col:0x8a8f96,keep:false,opt:true},[.6,.4]);
    const s=VL.spot(c,q); if(s) c.tryPut('trolley',s[0],s[1],c.rr(-PI,PI),{kind:'post',opt:true}); }
  if(RM.bikes!==undefined){ const q=RM.bikes,bk=c.along('hom_bike',q,'back',{gap:.05,max:4,pad:.15},i=>({col:[0x2f5d8a,0xc2452a,0x2b2b2d,0x6d7f4a][i%4]})); c.along('hom_bike',q,'left',{gap:.05,max:2,pad:.3},{col:0x8a8f96}); if(bk.length) HOM.lookAt(c,bk[0],0,'Look at the bikes',A.bikes,{d:.4}); }
  if(RM.office!==undefined){ const q=RM.office,dk=HOM.desk(c,q,{w:1.3,d:.7,col:S.wood,chair:'officechair',pc:1}); VL.wall(c,'filing',q,['left','right','back','front'],{},[.5,.3,.7]); const rb=c.hang('board',q,'left',.5,1.1,{w:1.4,h:.9})||c.hang('board',q,'right',.5,1.1,{w:1.4,h:.9}); if(rb) VL.lookAt(c,rb,'Read the rota',A.rota);
    if(dk&&!night&&h>=9&&h<17.5) c.sit(dk.chair,0,{role:'Building manager',label:'Talk to the building manager',look:HOM.look(sd*7+5,{top:0xe9e2d4,bot:0x2e3440,wear:['trouser','sleeve','hairS']}),lines:A.manager}); }
  if(RM.games!==undefined){ const q=RM.games,pt=VL.mid(c,'pooltable',q,0,{col:0x2f5d3a}); if(pt) HOM.lookAt(c,pt,0,'Look at the pool table',A.pool,{d:.4}); c.hang('dartboard',q,'left',.5,1.6)||c.hang('dartboard',q,'right',.5,1.6); const so=VL.wall(c,'sofa',q,['back','left','right'],{n:2,col:0x2b2d33},[.5,.3,.7]); if(so) seats.push(so); VL.seats(c,[so]); }
  if(RM.lounge!==undefined){ const q=RM.lounge,f=HOM.float(c,q,S,1),bc=c.along('bookcase',q,'left',{gap:.04,max:3,pad:.4},{col:S.wood,goods:'books'}); if(bc.length) HOM.lookAt(c,bc[0],0,'Look at the books',A.books,{d:.4});
    const kk=VL.wall(c,'kitchen',q,['back','right'],{w:2.0,sink:-.6,col:S.units,top:S.top},[.5,.3,.7]); if(kk){ const [kx,kz]=c.at(kk,.2,-.12),cm=c.put('coffee',kx,kz,kk.yaw,{y:.92}),[tx,tz]=HOM.at(c,kk,.2,.45); HOM.tea(c,tx,tz,{it:cm,label:'Make a coffee',lines:A.coffee,wait:A.coffeeWait}); }
    const ls=f?[f.sofa,...f.arms]:[]; VL.seats(c,ls); VL.corners(c,'bigplant',q,{keep:false},['fl','fr']);
    if(!night&&h>=9&&h<22.5&&r()<.7) HOM.seatIn(c,ls,{role:'Resident',label:'Talk to the resident',look:HOM.look((sd*13+3)>>>0,{old:true}),lines:A.lounger}); }
  if(RM.work!==undefined){ const q=RM.work,T=[]; for(const t of [.2,.5,.8]){ const dk=HOM.desk(c,q,{w:1.2,d:.65,col:S.wood,chair:'officechair',pc:1,sides:['back','left'],ts:[t],keep:false}); if(dk) T.push(dk.chair); }
    const tb=c.tables(q,{w:1.6,d:.9,n:4,chair:'chair',col:S.wood,chairCol:0x2b2d33,sx:3.0,sz:2.9,margin:1.1})||[]; for(const t of tb) T.push(...(t.chairs||[]));
    VL.corners(c,'bigplant',q,{keep:false},['br','bl','fr']); const wt=VL.wall(c,'watercooler',q,['right','front','back'],{},[.15,.85,.5]); if(wt){ const [wx,wz]=HOM.at(c,wt,0,.4); HOM.tea(c,wx,wz,{it:wt,label:'Have a cup of water',hp:4,lines:A.cooler,wait:A.coolerWait}); }
    if(!night&&h>=8&&h<19.5){ const n=min(T.length,2+floor(r()*3)); for(let i=0,k=0;i<T.length&&k<n;i++){ const ch=T[(i*5+sd)%T.length]; if(!HOM.free(ch,0)) continue; k++; c.sit(ch,0,{role:'Resident',label:'Talk to the resident',look:HOM.look((sd*17+i*5)>>>0,{}),lines:A.worker}); if(ch.kind==='chair'){ const [lx,lz]=c.at(ch,0,.42); c.put('computer',lx,lz,ch.yaw+PI,{lap:true,y:.76}); } } }
    VL.seats(c,T); }
  // ---- people about: residents coming and going, a courier at the desk
  if(!night){ const n=floor(c.busy*2.4+r()); VL.walkers(c,lob,n,i=>({role:'Resident',label:'Talk to the resident',look:HOM.look((sd*19+i*7+floor(h))>>>0,{}),lines:A.resident})); }
  else if(r()<.3) VL.walkers(c,lob,1,()=>({role:'Resident',label:'Talk to the resident',look:HOM.look((sd*23+floor(h))>>>0,{}),lines:A.keys}));
  if(desk&&!night&&h>=9&&h<18&&r()<.55){ const [cx,cz]=c.at(desk,-.7,1.05); if(c.canStand(cx,cz,.26)){ c.npc({x:cx,z:cz,yaw:desk.yaw+PI,pose:'stand',role:'Courier',label:'Talk to the courier',look:HOM.look((sd*31+floor(h))>>>0,{top:0xd9a62e,bot:0x2e3440,wear:['trouser','sleeve','cap','pack']}),lines:A.courier}); const [tx,tz]=c.at(desk,-1.55,1.15); c.tryPut('trolley',tx,tz,PI/2,{kind:'post',opt:true}); } }
};

// ---------------------------------------------------------------- the floors of flats
// A carpeted corridor of numbered doors (knock, and the residents answer through them); one or two flats stand open
HOM.aptUp=(c,S)=>{ const h=c.hour,night=h<7||h>=23,f=c.floor,A=HOM.ASAY,sd=c.seed|0,r=mulberry((sd*37+f*113+floor(h)*7+((GAME.day|0)*19))>>>0),rf=mulberry((sd*41+f*131+((GAME.day|0)*23))>>>0);
  const P=VL.spine(c,{rects:true,bw:7.2,fw:7.2,hall:{name:'corridor',floor:S.carpet,wall:S.corrW,light:{kind:'spot',col:'warm',k:night?.75:1.1,sp:3.0}}}); c.way();
  const rects=[...P.back.map(q=>({q})),...P.front.map(q=>({q}))]; rects.forEach((e,i)=>{ e.num=`${f}${String(i+1).padStart(2,'0')}`; });
  const cand=rects.filter(e=>HOM.W(e.q)>=4.4&&HOM.D(e.q)>=5),nOpen=min(cand.length,cand.length>=6?2:1),open=new Set(); while(open.size<nOpen) open.add(cand[floor(rf()*cand.length)]);
  const kindAt=()=>{ if(night||h<9) return 'home'; if(h<17) return ['clean','moving','home','clean','home'][floor(rf()*5)]; if(h>=19.5&&rf()<.3) return 'party'; return 'home'; };
  rects.forEach((e,i)=>{ if(open.has(e)){ const fs=(sd*53+f*17+i*5)>>>0; HOM.apt(c,P.hall,e.q,S,{left:rf()<.5,night,kind:kindAt(),who:HOM.awho(fs,h),seed:fs}); } else VL.shut(c,P.hall,e.q,{num:e.num,lines:night?A.doorNight:A.door}); });
  // ---- the corridor: pictures between the doors, the notices by the lift, a plant, the extinguisher
  const H=P.hall,SR=P.stair;
  if(SR!==null){ VL.corners(c,'bigplant',SR,{keep:false},['fl','fr']); HOM.notices(c,SR,A.notices); VL.wall(c,'bench',SR,['left','right'],{w:1.2,keep:false,opt:true},[.65,.35]); }
  for(const t of [.15,.5,.85]) c.hang('picture',H,'back',t,1.5,{w:.8,h:.55,frame:S.frame})||c.hang('picture',H,'front',t,1.5,{w:.8,h:.55,frame:S.frame});
  VL.wall(c,'extinguisher',H,['left','right'],{keep:false},[.5]);
  // ---- people: the cleaner and her trolley in the morning, a resident passing, somebody locked out late at night
  if(!night&&h>=9.5&&h<13&&r()<.4){ const s=VL.spot(c,H); if(s){ const t=c.tryPut('trolley',s[0],s[1],c.rr(-.3,.3)+(r()<.5?0:PI),{kind:'clean',opt:true}),s2=(t&&HOM.stand(c,t,.3,0))||VL.spot(c,H); if(s2) c.npc({x:s2[0],z:s2[1],yaw:s2[2]??c.rr(-PI,PI),pose:s2.length>2?'work':'stand',role:'Cleaner',label:'Talk to the cleaner',look:HOM.look(sd*3+2,{top:0x9cb8b0,bot:0x2e3440,acc:0x2f6f73,wear:['trouser','waist','sleeve','bun']}),lines:A.cleaner}); } }
  if(!night&&r()<.45) VL.walkers(c,H,1,()=>({role:'Resident',label:'Talk to the resident',look:HOM.look((sd*7+f*13+floor(h))>>>0,{}),lines:A.resident}));
  if((h>=22.5||h<1.5)&&r()<.3){ const s=VL.spot(c,H); if(s) c.npc({x:s[0],z:s[1],yaw:c.rr(-PI,PI),pose:'stand',role:'Resident',label:'Talk to the resident',look:HOM.look((sd*5+f*3)>>>0,{}),lines:A.keys}); }
};

// ---------------------------------------------------------------- the penthouse
// The top floor of the taller towers: the lift opens on a gallery; the living spaces run along the glass, open end to end;
// the bedrooms, a study and the rest behind. The household lives as a villa's does, with its own lines
// the penthouse's own things to say (its pieces are the villa's; what they say is not)
HOM.PSAY={
  fridge:['A fridge with a screen in the door that shows you the inside of the fridge. Inside: champagne and one yoghurt.','Cut fruit in labelled tubs, delivered on Mondays. It is Thursday. The pineapple has views.','Sparkling water from three different mountains, lined up like suspects.'],
  art:['A photograph of a wave, printed the size of a wave. The card says it is “a meditation”.','A neon sign in a gallery frame that says “ENOUGH”. It is plugged in and switched on.','A white canvas with a white square on it. The square is slightly whiter. It cost about what the flat below did.'],
  scope:['Straight down the telescope: the street, a great deal of air and a man selling chestnuts nobody up here will ever buy.','The marina, the Long Span and the offices opposite, where somebody is also looking through a telescope.','Fog, and the top of the Vane Holdings tower poking out of it like a pencil out of a pillow.'],
  fish:['One slow, enormous fish in a tank the size of a wall, as if it came with the flat.','The fish have the best view in the building and spend all day facing the other way.'],
  wine:['A row of wine fridges humming at slightly different temperatures, like a committee that cannot agree on anything but price.','Each bottle has a tag with a date and one word: “Engagement”. “Deal”. “Never”.'],
  grand:['A white grand piano. It came up by crane; the crane is in several of the photographs.','You press one key. This high up the note seems to take a while to get anywhere.','Music on the stand, open at the easy bit.'],
  study:['A glass desk with nothing on it but a phone lying face down, which tells you plenty.','Three screens of numbers going up, then down, then sideways.','A leather chair that tips so far back the desk becomes a ceiling.'],
  film:['A screen that comes down from the ceiling in front of a sofa that goes back into the floor. Tonight: a film about a heist.','The projector hums. The last thing anybody watched was the weather, in great detail.'],
  gym:['A running machine facing the glass, so you can run towards the sea for an hour and never get there.','Weights in a row by size. The smallest pair is a little more worn than the rest.'],
  shower:['A shower room the size of the lift, and better lit. The towels match the tiles, which match nothing else.','A rainfall shower over a floor that slopes, by design, very slightly towards your socks.','Three bottles on the shelf, each one a different kind of nearly the same soap.'],
  bath:['A bath standing free in front of the glass. The offices across the street have stopped looking. Mostly.','Two showers: one of them is for after the gym, which apparently needs a different, sterner water.','Towels warming on a heated rail all day for nobody.'],
  dress:['A walk-in wardrobe lit like a jeweller’s window, the shoes on shelves at eye level like books.','Shirts in colour order, then a gap, then the one that actually gets worn.','Dresses in bags, each labelled with a city. None of them is this one.'],
  cart:['Heavy bottles and an ice bucket that is somehow always full.','A trolley of spirits with brass corners. One of the whiskies is older than the building.'],
  bust:['A marble head of nobody in particular, wearing sunglasses somebody left on it at a party.','A sculpture of a hand holding nothing at all, lit from underneath.']
};
HOM.pent=(c,S)=>{ const A=HOM.ASAY,F={...HOM.vfam(c)},V=HOM.vstyle(c),E=HOM.vsched(c,F),{x0,x1}=c,W=x1-x0,night=c.night&&!E.some(e=>e.act!=='bed'),R={},RM={};
  F.say={...HOM.VSAY,owner:A.powner,ownerF:A.pownerF,keeper:A.pkeeper,night:A.pnight,guest:A.pguest};
  const mk=(q,name)=>c.room(q[0],q[1],q[2],q[3],HOM.vroom(c,V,name,night));
  // (a back band too small to split for an en-suite: the bedroom keeps it all, and a shower room takes the end of the gallery)
  const tinyB=c.core.x0-x0>=2.4&&c.core.x0-x0<6.6&&HOM.zs(c,{ch:1.8,minF:3.2}).zc-c.z0<4.8;
  const P=HOM.plan(c,{door:false,ch:tinyB?2.4:1.8,minF:3.2,hx0:tinyB?x0+2.0:undefined,hall:{...HOM.vroom(c,V,'landing',night),name:'gallery'},stair:{...HOM.vroom(c,V,'stairs',night),name:'lift lobby'}}); c.way();
  const bq=P.back[0],fq=P.front[0],FR=[];
  // (a back band too narrow for the en-suite beside the bedroom: the en-suite across the back of it, the bed in front)
  if(P.hrest) RM['shower room']=mk(P.hrest,'shower room');
  if(bq&&HOM.W(bq)<6.6&&!tinyB){ const eD=clamp(HOM.D(bq)*.35,1.7,2.4); RM['en-suite']=mk([bq[0],bq[1],bq[2],bq[1]+eD],'en-suite'); RM['master bedroom']=mk([bq[0],bq[1]+eD,bq[2],bq[3]],'master bedroom'); }
  else if(bq){ const bw=HOM.W(bq),B=bw>=26?[['dressing room',3.0],['master bedroom',6.0],['en-suite',2.8],['study',4.6],['bedroom',5.0],['bathroom',2.6],[F.x,0]]:bw>=18?[['dressing room',2.8],['master bedroom',5.6],['en-suite',2.8],['study',3.8],['bedroom',0]]:bw>=11?[['master bedroom',5.0],['en-suite',2.6],['bedroom',0]]:bw>=6.6?[['master bedroom',bw-2.4],['en-suite',0]]:[['master bedroom',0]];
    const xs=HOM.cuts(c,bq[0],bq[2],B.map(b=>b[1]),true); B.forEach(([n],i)=>{ RM[n]=mk([xs[i],bq[1],xs[i+1],bq[3]],n); }); }
  // (beside the shower room the bedroom keeps only a short stretch of the gallery: its door goes there, a narrow one; the
  // shower room's door is at the back end of its wall to the gallery)
  if(tinyB&&RM['master bedroom']!==undefined){ const a=c.R(P.H).x0,b=bq[2]; c.link(RM['master bedroom'],P.H,{door:true,w:min(.8,b-a-.24),at:(a+b)/2}); }
  if(RM['shower room']!==undefined) c.link(RM['shower room'],P.H,{door:true,w:.75,at:HOM.endAt(c,RM['shower room'],P.H,.75,'lo')});
  if(fq){ const N=W>=30?[['kitchen',6.2],['dining room',6.0],['living room',9.6],['sitting room',5.8],['library',0]]:W>=24?[['kitchen',6.0],['dining room',5.6],['living room',7.4],['sitting room',0]]:W>=18?[['kitchen',5.6],['dining room',5.4],['living room',0]]:W>=10?[['kitchen',min(5.2,W*.42)],['living room',0]]:[['living room',0]];
    const xs=HOM.cuts(c,x0,x1,N.map(n=>n[1]),true); N.forEach(([n],i)=>{ RM[n]=mk([xs[i],fq[1],xs[i+1],fq[3]],n); FR.push(RM[n]); }); for(let i=1;i<FR.length;i++) c.open(FR[i-1],FR[i],{pass:1.4}); }
  const live=RM['living room'],dineR=RM['dining room'],sitR=RM['sitting room'],libR=RM.library; if(live!==undefined){ const q=c.R(live); c.link(live,P.H,{w:2.4,at:q.x1-1.9}); }
  const bk=Object.keys(RM).filter(n=>!FR.includes(RM[n])&&n!=='en-suite'&&n!=='dressing room'&&n!=='shower room'&&!(tinyB&&n==='master bedroom')).map(n=>RM[n]),left=HOM.connect(c,bk,[P.H],{w:.9});
  for(const q of left){ const nb=Object.values(RM).find(o=>o!==q&&HOM.share(c,q,o)>=1.2); if(nb!==undefined) c.link(q,nb,{door:true,w:.85}); }
  for(const n of ['en-suite','dressing room']) if(RM[n]!==undefined&&RM['master bedroom']!==undefined&&HOM.share(c,RM[n],RM['master bedroom'])>=1.1) c.link(RM[n],RM['master bedroom'],{door:true,w:.8});
  R.roomFor=act=>['kitchen','island','night'].includes(act)&&RM.kitchen!==undefined?RM.kitchen:act==='study'&&RM.study!==undefined?RM.study:act==='dine'&&dineR!==undefined?dineR:['bed','beds','dress'].includes(act)&&RM['master bedroom']!==undefined?RM['master bedroom']:live??P.H;
  // ---- the pieces people sit and lie on
  // (the kitchen first when it has a room of its own; sharing the living room, the sofa first: an island is no use without one)
  const KR=RM.kitchen??live; let K={units:null},fl=null;
  const kit=()=>{ if(KR===undefined) return; K=HOM.kitchen(c,KR,{col:V.units,top:V.top,island:true,table:dineR===undefined&&RM.kitchen!==undefined,small:true,n:4,tcol:V.wood,seat:V.seat,w:3.6}); R.units=K.units; R.kdx=K.kdx; R.island=K.island; R.ktable=K.table;
    R.stools=K.island?c.items.filter(it=>it.kind==='barstool'&&Math.hypot(it.x-K.island.x,it.z-K.island.z)<1.4):[]; };
  const sit=()=>{ fl=live!==undefined?HOM.float(c,live,V,1):null; R.sofa=fl?fl.sofa:null; R.arm=fl?fl.arms[0]||null:null; R.sits=fl?fl.arms.slice(1):[];
    if(!fl&&live!==undefined){ const Lv=HOM.living(c,live,{col:V.sofa,wood:V.wood,rug:V.rug,big:true,fireCol:V.fireCol,armCol:V.arm,shelf:false,fire:false}); R.sofa=Lv.sofa; R.arm=Lv.arm; } };
  if(RM.kitchen===undefined){ sit(); kit(); } else { kit(); sit(); }
  if(dineR!==undefined){ const q=c.R(dineR),a=(q.x1-q.x0)*(q.z1-q.z0); R.dtable=VL.table(c,dineR,{w:a>30?2.4:1.9,d:1.0,n:a>30?8:6,chair:'dining',col:V.wood,chairCol:V.wood,seat:V.seat}); }
  else if(!R.ktable&&live!==undefined) R.dtable=VL.table(c,live,{w:1.6,d:.9,n:4,chair:'dining',col:V.wood,chairCol:V.wood,seat:V.seat});
  if(sitR!==undefined){ R.sits.push(...HOM.pair(c,sitR,V)); if(F.grand) R.grand=VL.corners(c,'grandpiano',sitR,{},['bl','br','fl','fr','lb','rb'])||VL.wall(c,'grandpiano',sitR,['left','right','back'],{},[.5,.3,.7]); }
  if(libR!==undefined){ const bc=c.along('bookcase',libR,'back',{gap:.04,max:5,pad:.3},{col:V.wood,goods:'books'}); if(bc.length) HOM.lookAt(c,bc[0],0,'Look at the books',A.books,{d:.4}); R.sits.push(...HOM.pair(c,libR,V)); const g=VL.corners(c,'globe',libR,{keep:false},['fl','fr','bl','br']); if(g) HOM.lookAt(c,g,0,'Spin the globe',A.globe,{d:.35}); }
  if(RM.study!==undefined){ R.study=HOM.desk(c,RM.study,{pc:1,w:1.5,d:.75,col:V.wood,chair:'officechair'}); const a=VL.corners(c,'armchair',RM.study,{col:V.arm},['fl','fr','bl','br']); if(a) R.sits.push(a); }
  if(RM['cinema room']!==undefined){ const so=VL.wall(c,'sofa',RM['cinema room'],['back','front','left','right'],{n:3,col:0x2b2d33},[.5]); if(so){ R.sits.push(so); R.film=c.hang('screenwall',RM['cinema room'],VL.opp[VL.sideOf(so)],.5,1.0,{w:2.0}); } }
  if(RM['wine room']!==undefined){ const t=VL.table(c,RM['wine room'],{w:.8,d:.8,n:2,chair:'barstool',col:V.wood}); if(t) R.sits.push(...t.chairs); }
  if(RM['master bedroom']!==undefined) R.master=HOM.bedroom(c,RM['master bedroom'],{w:1.8,frame:V.wood,cover:V.cover,rug:V.rug,store:false}).bed;
  if(RM.bedroom!==undefined) R.bed2=HOM.bedroom(c,RM.bedroom,{frame:V.wood,cover:V.cover,store:false}).bed;
  if(RM['en-suite']!==undefined) R.bath=HOM.bath(c,RM['en-suite'],{});
  if(RM.bathroom!==undefined) HOM.bath(c,RM.bathroom,{shower:true});
  // (the shower first in the front corner by the gallery, then the loo and the basin)
  if(RM['shower room']!==undefined) R.shower=HOM.bath(c,RM['shower room'],{shower:true,corners:['fr','br','fl','bl','walls'],lines:HOM.PSAY.shower});
  // ---- the household, sitting and lying; the free seats for the player
  const SIT=new Set(['bed','island','sofa','sit','study','dine','night']);
  for(const e of E) if(SIT.has(e.act)) HOM.vput(c,R,F,e);
  VL.seats(c,[R.sofa,R.arm,...R.sits,...(R.stools||[]),...(R.dtable?.chairs||[]),...(R.ktable?.chairs||[]),R.study&&R.study.chair,R.bed2]);
  const guard=HOM.guard(c,[...HOM.bedSides(c,R.master),...HOM.bedSides(c,R.bed2)]);
  // ---- things to press E at
  if(K.units){ const sx=(K.units.o.sink??0)+.5,[kx,kz]=c.at(K.units,sx,-.12),cm=c.put('coffee',kx,kz,K.units.yaw,{y:.92}),[tx,tz]=HOM.at(c,K.units,sx,.45); HOM.tea(c,tx,tz,{it:cm||K.units,label:'Make an espresso',lines:A.pcoffee,wait:A.coffeeWait}); }
  if(K.fridge) HOM.lookAt(c,K.fridge,0,'Look in the fridge',HOM.PSAY.fridge);
  if(R.grand) HOM.lookAt(c,R.grand,0,'Play the piano',HOM.PSAY.grand,{sfx:'ping'});
  const view=sitR??live; if(view!==undefined){ const sc=HOM.window(c,view,'hom_scope',{keep:false,opt:true,look:.55},[.85,.15,.7,.3,.5]); if(sc) VL.look(c,sc.x,sc.z-.55,'Look through the telescope',HOM.PSAY.scope,{it:sc}); }
  const ft=VL.wall(c,'fishtank',P.H,['back','front'],{keep:false,opt:true},[.3,.7,.5]); if(ft) HOM.lookAt(c,ft,0,'Watch the fish',HOM.PSAY.fish);
  if(dineR!==undefined){ const wf=VL.wall(c,'hom_wine',dineR,['back','left','right'],{keep:false,opt:true},[.15,.85,.3,.7]); if(wf) HOM.lookAt(c,wf,0,'Look at the wine',HOM.PSAY.wine); const sb=VL.wall(c,'dresser',dineR,['back','left','right'],{col:V.wood,w:1.6,keep:false,opt:true},[.5,.3,.7]); if(sb) VL.above(c,sb,'picture',1.45,{w:1.1,h:.7,frame:V.frame}); }
  if(R.study){ HOM.lookAt(c,R.study.desk,.35,'Look at the desk',HOM.PSAY.study,{d:.3}); c.along('bookcase',RM.study,'back',{gap:.04,max:3,pad:.3},{col:V.wood,goods:'books'}); }
  if(R.film) HOM.lookAt(c,R.film,0,'Watch a film',HOM.PSAY.film,{d:1.6});
  if(RM.gym!==undefined){ const tm=VL.wall(c,'treadmill',RM.gym,['back','left','right'],{},[.3,.7,.5]); if(tm) HOM.lookAt(c,tm,0,'Look at the running machine',HOM.PSAY.gym,{d:.3}); VL.wall(c,'weights',RM.gym,['left','right','front','back'],{},[.5,.3,.7]); }
  if(RM['wine room']!==undefined) HOM.wineRoom(c,RM['wine room'],HOM.PSAY.wine);
  if(R.bath) HOM.bathLook(c,R.bath,'Look round the en-suite',HOM.PSAY.bath); if(R.shower) HOM.bathLook(c,R.shower,'Look round the shower room',HOM.PSAY.shower);
  if(RM['master bedroom']!==undefined){ const st=HOM.storage(c,RM['master bedroom'],{frame:V.wood,dresserP:.9}); R.ward=st.ward; R.dresser=st.dresser; if(st.ward&&RM['dressing room']===undefined) HOM.lookAt(c,st.ward,0,'Look in the wardrobe',HOM.PSAY.dress,{d:.4}); }
  if(RM['dressing room']!==undefined){ const dr=RM['dressing room'],w1=VL.wall(c,'wardrobe',dr,['left','right','back'],{col:V.wood,w:1.6},[.5,.25,.75]); VL.wall(c,'wardrobe',dr,['right','left','back'],{col:V.wood,w:1.6,keep:false,opt:true},[.5,.25,.75]); if(w1){ R.ward=R.ward||w1; HOM.lookAt(c,w1,0,'Look in the wardrobes',HOM.PSAY.dress,{d:.4}); } c.hang('mirror',dr,'front',.5,.4,{w:.8,h:1.6}); }
  if(RM.bedroom!==undefined) HOM.storage(c,RM.bedroom,{frame:V.wood,dresserP:.3});
  HOM.unguard(c,guard);
  // ---- the rest: the drinks trolley, sculpture, plants, pictures along the gallery
  const cart=[sitR,live,dineR].reduce((a,q)=>a||(q===undefined?null:HOM.wallFree(c,'hom_barcart',q,['left','right','back'],{keep:false,opt:true},[.2,.8,.5,.35,.65],.35)),null); if(cart) HOM.lookAt(c,cart,0,'Look at the drinks trolley',HOM.PSAY.cart,{d:.35});
  for(const r of [live,sitR,dineR,libR]){ if(r===undefined) continue; VL.corners(c,'bigplant',r,{keep:false},['fl','fr','bl','br']); c.hang('picture',r,'left',.5,1.5,{w:1.0,h:.7,frame:V.frame})||c.hang('picture',r,'right',.5,1.5,{w:1.0,h:.7,frame:V.frame}); }
  const art=(()=>{ for(const t of [.2,.45,.7]){ const a=c.hang('picture',P.H,'back',t,1.45,{w:1.6,h:1.0,frame:V.frame}); if(a) return a; } return null; })(); if(art) HOM.lookAt(c,art,0,'Look at the painting',HOM.PSAY.art,{d:1.0});
  for(const t of [.85,.6]) c.hang('picture',P.H,'back',t,1.45,{w:1.0,h:.7,frame:V.frame});
  const pl=view===undefined?null:HOM.window(c,view,'plinth',{keep:false,opt:true,look:.6},[.5,.3,.7,0,1]); if(pl) VL.look(c,pl.x,pl.z-.6,'Look at the sculpture',HOM.PSAY.bust,{it:pl});
  for(const r of [live,dineR]) if(r!==undefined) HOM.window(c,r,'bigplant',{keep:false},[0,1]);
  VL.corners(c,'bigplant',P.S,{keep:false},['fl','fr']); if(c.core.lift){ const k=c.core; VL.look(c,k.x1-k.x0<2.15?k.x0+.8:k.x1-1.3,k.z0+1.55,'Look at the lift',A.lift,{r:.8}); }   // (where the lift's doors are; a stair core has none)
  // ---- the household, standing
  for(const e of E) if(!SIT.has(e.act)) HOM.vput(c,R,F,e);
};

VEN.apartments={name:'Apartments',door:'the apartments',ex:.84,busy:h=>h<6.5?.12:.3+.7*max(exp(-((h-8.3)**2)/1.2),exp(-((h-18.5)**2)/3)),
  floorName:(i,c)=>i===0?'the lobby':i===c.top&&c.floors>3?'the penthouse':`floor ${i}`,
  build(c){ const S=HOM.astyle(c); if(!c.core){ const id=c.room(c.x0,c.z0,c.x1,c.z1,{name:'lobby',floor:S.lobbyF,wall:S.lobbyW}); const dk=VL.wall(c,'reception',id,['back'],{w:2.2}); if(dk) VL.behind(c,dk,{role:'Concierge',lines:HOM.ASAY.concierge,menu:HOM.amenu(S,'The concierge')}); return; }
    if(c.floor===0) HOM.apt0(c,S); else if(c.floor===c.top&&c.floors>3&&c.D>=7) HOM.pent(c,S); else HOM.aptUp(c,S); }};

// ================================================================ the Low Door: home
// A narrow Saltmarket house cut into bedsits. The street door opens on a tiled hallway (the letterboxes, the doors of flats 1
// and 2) and the stair hall behind it (a bicycle, the meter cupboard, the landlord's notices); the first-floor landing has two
// more doors, one of them always arguing; at the top, your own place: one room, one window, one very good lock. The bed and
// the wardrobe open the home menu (sleep, which saves; a change of clothes); the kettle, the corkboard, the records, the telly
Object.assign(FURN,{
  // a portable television on a low table, a coat hanger for an aerial (low enough to stand under a window)
  hom_telly:{w:.64,d:.44,h:.98,build(m,o,it,c){ const W=fc(o.col||FM.pine),T=fc(0x2b2b2d); m.box(0,.44,0,.32,.04,.22,W,0,63); legs4(m,.31,.21,.44,.02,W); m.box(0,.12,0,.3,.02,.2,W,0,16); stock(m,-.27,.27,.14,-.16,.16,.24,'books',c);
    m.box(0,.48,-.02,.2,.3,.17,T); m.box(0,.52,.151,.155,.22,.002,{c:[.7,.8,1],m:MAT.SCREEN,s:21},0,1); m.box(.17,.54,.152,.012,.012,.002,FM.chrome,0,1);
    m.tube([0,.78,-.05],[-.13,.95,-.07],.005,3,FM.chrome); m.tube([0,.78,-.05],[.13,.95,-.07],.005,3,FM.chrome); m.tube([-.13,.95,-.07],[.13,.95,-.07],.005,3,FM.chrome); },
    light:()=>[[0,.35,.64,.1,[.6,.7,1],.9]]},
  // the coin telephone on the landing wall that the whole house shares (hung at the height of its bottom edge)
  hom_payphone:{w:.32,d:.16,h:.46,col:false,flat:true,build(m,o){ const B=fc(o.col||0x6a1f1c,'GLOSS',{a:.3}); m.box(.03,0,0,.12,.42,.07,B); m.box(.03,.3,.071,.08,.07,.004,FM.chrome,0,1); m.box(.09,.21,.071,.022,.004,.004,FM.black,0,1);
    for(let i=0;i<3;i++) for(let k=0;k<3;k++) m.box(-.01+k*.04,.06+i*.045,.072,.012,.012,.006,FM.chrome,0,1); m.box(-.12,.1,.03,.03,.24,.04,FM.black); m.tube([-.12,.1,.05],[-.05,.02,.07],.006,3,FM.black); }},
  // a light switch on a timer: one round button that glows orange in the dark
  hom_switch:{w:.12,d:.04,h:.12,col:false,flat:true,build(m){ m.box(0,0,0,.05,.1,.01,FM.white); m.box(0,.035,.011,.022,.045,.006,{c:[1,.55,.2],m:MAT.GLOW,p:20},0,1); }}
});
HOM.LSAY={
  flat1:['“Parcel? Leave it on the stairs. Everybody does.”','A radio playing the shipping forecast, very loudly, to somebody who has never been on a ship.','“Not today!” It is not clear what is not happening today, only that it is not.','A dog barks once, thinks better of it and goes back to sleep.'],
  flat2:['A baby cries, somebody sings it a lullaby very badly, and the baby cries again, reviewing the lullaby.','“Who is it?” You say who it is. “Never heard of you.”','The smell of frying onions comes under the door and answers no questions.','“If it’s about the rent, he’s at his sister’s. I’m also at his sister’s.”'],
  argue:['“You said you’d fix it.” “I said I’d look at it.” “You’ve been looking at it since March.”','“Whose turn is it to take the bins out?” “It’s always my turn.” “Then why are they always full?”','“Don’t answer that.” “It might be important.” “Nobody important knocks.”','“Your mother rang.” “What did she want?” “To know why you never ring.”','A door slams inside, opens again, and slams with more feeling.','“We are not getting a dog.” A pause. “We are not getting a second dog.”'],
  argueNight:['Through the door, in a furious whisper: “You’ll wake the whole building.” “Good. Then they can decide.”','A long, two-person silence. It is somehow louder than the shouting.'],
  dace3:['“If that’s her, tell her I’m not in.”','“I know it’s you. I can hear you not saying anything.”','A man’s voice, very reasonable: “I am not opening this door until somebody apologises, and it is not going to be me.”'],
  dace:['I’ve come out for some air. There isn’t any out here either, but it’s the principle.','Thirty-one years. He still puts the milk back with a teaspoonful left in it.','If you hear shouting, it’s nothing. If you hear nothing at all, knock.','He’s not a bad man. He’s just wrong. Constantly, and about everything.'],
  oldman:['“If you’re selling something, I’ve already got one.”','“Is that the one from upstairs? I like your music. Turn it up.”','“The cat’s not in. The cat is never in. I talk to it anyway.”','A long shuffle towards the door, then away from it. He has decided you are the man about the meter.'],
  pinnockOut:['No answer. Mr Pinnock watches you knock on his door from the other end of the landing, with great interest.','Nobody in. The man who is not in clears his throat behind you.'],
  pinnock:['You’re the one in number five. Quiet. I like quiet. I was in the merchant navy. Not quiet.','The landlord says he’ll fix the light on the stairs. He said that in the spring. Which spring, he didn’t say.','Those two in number three. Thirty-odd years married, thirty-odd years arguing. It keeps them young, apparently.','If a parcel comes for me, it’s walking sticks. I collect them. Don’t ask me why. Everyone asks me why.'],
  neighbour:['You’re the one on the top floor. You keep odd hours. I keep a note of them.','The boiler in this building has three settings: off, on and Tuesday.','If a man in a suit asks about the rent, I’ve gone to my sister’s.','Lovely day. Well. It’s a day.'],
  postman:['Number five? That’s you. A bill, another bill, and something that is a bill dressed as a letter.','Nobody in this building has ever signed for anything. I find it quite moving.','Mind the dog in number one. There isn’t a dog. He does the barking himself, to put people off.','That postcard of the lighthouse came without a stamp. I delivered it anyway. I’m a soft touch.'],
  phone:['You lift the receiver. Somebody has left ten pence in it, as a kindness or as a trap.','A dialling tone, then the pips, then a woman who thinks you are her nephew and is very disappointed in you.','Taped above the phone: TAXI, and a number crossed out and corrected four times, each time more angrily.','It rings the moment you touch it. It is for Mr Pinnock. It is always for Mr Pinnock.'],
  timer:['You press the timer switch. The light comes on, considers its position, and goes off again before you reach the top step.','Click. Forty seconds of light, by the landlord’s reckoning. Twenty-two, by everybody else’s.','The switch glows orange in the dark so you can find it. It is the only thing on this landing that works as intended.'],
  late:['Don’t mind me. I’m looking for my keys, and after that, the keyhole.','You didn’t see me. I wasn’t here. I’ve been in all evening.','Is it Tuesday? It felt like a Tuesday.','The night bus driver knows my name now. That is never a good sign.'],
  post:['Five letterboxes. Yours holds a takeaway menu, a bill and a postcard of a lighthouse with nothing written on it.','Number four’s box is full of catalogues for walking sticks. Number three’s has a note on it: “STOP PUTTING YOUR POST IN OUR BOX.”','A brown envelope with your name on it and “FINAL” in red. You put it back. It will keep.','Pizza menus, a free newspaper and a card from a man who will clear your gutters whether or not you have any.'],
  bike:['A bicycle chained to the gas pipe, and the gas pipe, you notice, padlocked to the wall. Trust is low in this building.','Nobody has ridden it in living memory. It is kept here as a warning, or possibly as a monument.'],
  meter:['The meter cupboard: five meters, two mops and a single roller skate.','The electricity meter for number five spins as though it is trying to get away. That one is yours.'],
  notices:['A notice from the landlord: “RENT IS DUE ON THE FIRST. THE FIRST IS NOT A SUGGESTION.”','“THE LIGHT ON THE STAIRS IS BEING SEEN TO.” The notice has faded to the colour of weak tea. The light has not been seen to.','“WHOEVER IS TAKING MY MILK: I KNOW.” It is signed by number two. Underneath, somebody has written “No you don’t.”'],
  boxes:['Somebody’s boxes, marked “KITCHEN”, “KITCHEN 2” and “MISC: DO NOT OPEN”. They were here before you moved in.','A box of paperbacks with a sign: “FREE, PLEASE TAKE”. Nobody has taken one. Everybody has added one.'],
  shoes:['Outside number four: slippers, wellingtons and a pair of patent dancing shoes polished to a shine.','A shoe rack with a sign: “THESE ARE NOT FREE”. Somebody has tried on a wellington anyway.'],
  yard:['The back yards: washing lines, a shed with a padlock bigger than the shed, and a cat inspecting all of it.','Somebody in the next street is practising the trumpet. They have been practising for years. It has not helped.'],
  door:['Your own front door: a brass number five, a spyhole and the very good lock.','The paint is a colour the landlord calls “heritage”. Heritage, it turns out, is brown.'],
  lock:['You check the lock. It is locked. You check it again. It is still locked. It is a very good lock.','Three bolts, a chain and a lock the locksmith called “excessive”. You tipped him.','The lock shuts like a safe. Nobody gets in here who has not been invited, and nobody has been invited.'],
  window:['Saltmarket from the top floor: chimney pots, a cat on a wall, and the bay behind it all like a sheet of tin.','Down in the street a man is arguing with a parking meter. The parking meter is winning.','The lighthouse out on the point turns and turns. It is very calming. It is meant to be a warning.'],
  record:['You put on a record. It is jazz, the kind that sounds like a staircase falling down another staircase.','A crackle, a hiss, then a woman singing about the sea as though it owes her money.','The record sticks on the same bar. You let it. It is the best bit anyway.','The needle settles. The room seems a size bigger.'],
  fridge:['Half a pint of milk, a lemon of uncertain age and a pork pie you are saving for an occasion.','A fridge that hums one note all day, slightly flat.','Margarine, three eggs and a jar of pickled onions that came with the flat.'],
  cupboard:['The boiler, which clanks; a mop, which doesn’t; and a box marked “SORT OUT” that never will be.','The boiler’s pilot light, blue and steady. It is the most reliable thing in the building.','Your suitcase, still half packed. You have been meaning to unpack it since the day you arrived.'],
  shower:['A shower over a tray, a curtain with fish on it and water pressure best described as thoughtful.','The bathroom cabinet: plasters, a comb and a bottle of something that expired before you moved in.','A towel on the rail, drying at the speed of geology.'],
  books:['Paperbacks with cracked spines, a road atlas of somewhere else and last year’s ferry timetable.','A book on knots, a book on boats and a book on how to stop buying books.'],
  telly:['A portable telly with a coat hanger for an aerial. It gets three channels and an opinion.','The weather: rain over Cinder Bay, then more rain, then a brighter spell for people who live somewhere else.','A quiz show. You get one right and tell nobody.'],
  photo:['A photograph of the bay, taken from the ferry the day you arrived. It is slightly out of focus, which is how you remember it.','The frame is the only new thing in the flat. You bought it before you had anything to put in it.']
};
// the corkboard over the desk: what is next, how far you have got, the days, the clippings, the takings (read when you look)
HOM.board=[
  ()=>{ const m=MISSIONS.find(q=>!STORY.done[q.id]&&(q.req||[]).every(x=>STORY.done[x])); return m?`Pinned dead centre, a card in your own handwriting: “${m.name}”, and underneath, “${m.by}”.`:'Every card on the board has a line through it. There is nothing left but pins and a quiet sense of a job done.'; },
  ()=>{ const n=MISSIONS.filter(q=>STORY.done[q.id]).length,t=MISSIONS.length; return `A list headed “JOBS”: ${n} of ${t} crossed off. `+(n===0?'The pen is still in its wrapper.':n>=t?'All of them. You allow yourself a small nod.':'The rest are underlined, which is a kind of progress.'); },
  ()=>{ const d=GAME.day|0; return d>1?`A calendar from the ferry company. ${d-1} ${d-1===1?'day is':'days are'} crossed off, in a hand that gets more confident as it goes.`:'A calendar from the ferry company with nothing crossed off yet. This month’s picture is a very determined puffin.'; },
  ()=>{ const f=STAT.fares|0,j=STAT.jacked|0; return f?`A taxi receipt book: ${f} ${f===1?'fare':'fares'}, all of them taken in roughly the right direction.`:j?`A newspaper clipping: “${j} ${j===1?'CAR':'CARS'} BORROWED, POLICE BAFFLED”. You circled it, then thought better of circling it.`:'A clipping about a gull that took a whole pasty off a man on the seafront. You have no idea why you kept it. You will never throw it away.'; },
  ()=>`Your takings so far, totted up on the back of an envelope: ${fmtMoney(STAT.earned||0)}. The envelope is a gas bill, which seems about right.`
];
// a look out of the first window on a wall of a room (stood .6 in front of it), or nothing when the wall has none
// a look out of any window on these sides of a room, from wherever in front of one there is floor clear of other uses
HOM.winAny=(c,room,sides,label,lines)=>{ const r=c.R(room); for(const side of sides){ for(const w of c.holesOn(room,side).holes){ if(w.kind!=='win') continue; const u=(w.u0+w.u1)/2;
    // (and only where it can be got to: a spot boxed in behind the bed does not count)
    for(const d of [.6,.9]){ const [x,z]=side==='back'?[r.x0+u,r.z0+d]:side==='front'?[r.x1-u,r.z1-d]:side==='left'?[r.x0+d,r.z1-u]:[r.x1-d,r.z0+u]; if(!HOM.clear(c,x,z,.75,true,1.2)) continue;
      const n0=c.roomTrouble(room),q=VL.look(c,x,z,label,lines,{r:.9}); if(c.roomTrouble(room)<=n0) return q; c.uses.splice(c.uses.indexOf(q),1); c.ver++; } } } return null; };
HOM.winLook=(c,room,side,label,lines)=>{ const r=c.R(room),g=c.holesOn(room,side),w=g.holes.find(q=>q.kind==='win'); if(!w) return null; const u=(w.u0+w.u1)/2;
  const [x,z]=side==='back'?[r.x0+u,r.z0+.6]:side==='front'?[r.x1-u,r.z1-.6]:side==='left'?[r.x0+.6,r.z1-u]:[r.x1-.6,r.z0+u]; return c.canStand(x,z,.25)?VL.look(c,x,z,label,lines,{r:.9}):null; };
// the landing upstairs: the stairs and a strip beside them (lx0: its left wall), out to lz1 (the room or the flats in front)
HOM.lowLanding=c=>{ const {x0,z1}=c,k=c.core; return {lx0:max(x0+2.4,k.x0-1.45),lz1:min(z1-2.8,k.z1+1.4)}; };
// the ground floor: the hallway from the street door and the stair hall behind it; flats 1 and 2 either side
HOM.low0=c=>{ const {x0,x1,z0,z1}=c,k=c.core,d=c.doors[0],dl=d?d.lx:(x0+x1)/2,h=c.hour,night=h<7||h>=23,L=HOM.LSAY,sd=c.seed|0,r=mulberry((sd*43+floor(h)*17+((GAME.day|0)*29))>>>0);
  const lit={kind:'bulb',col:'warm',k:night?.7:1.0,sp:4.0},TL={c:0x9a5a44,m:'FLOOR',p:6,q:1,a:.15},zm=min(z1-3.0,k.z1+1.3),hw=max(1.15,(d?d.w/2:.9)+.3),ha=max(x0+2.4,dl-hw),hb=min(x1-2.4,dl+hw),sa=min(ha,k.x0-1.5);
  const SH=c.room(sa,z0,x1,zm,{name:'stair hall',floor:TL,wall:'ochre',light:lit}),HW=c.room(ha,zm,hb,z1,{name:'hallway',floor:TL,wall:'ochre',light:{...lit,k:lit.k*.9}}); c.open(SH,HW,{pass:1.2}); c.way();
  // ---- the doors of flats 1 and 2, the letterboxes, the bicycle under the landlord's notices, the meter cupboard, the boxes
  VL.door(c,HW,'left',.6,{num:'1',lines:L.flat1,col:0x2b3a2e}); VL.door(c,HW,'right',.3,{num:'2',lines:L.flat2,col:0x6a2a28});
  const MB={w:1.2,col:0x8a6a4c},mb=c.fit('mailboxes',HW,'right',.62,MB)||c.fit('mailboxes',HW,'right',.56,MB)||c.fit('mailboxes',HW,'left',.36,MB)||VL.wall(c,'mailboxes',SH,['left','back'],MB,[.2,.8,.5]); if(mb) HOM.lookAt(c,mb,0,'Check your post',L.post);
  const bk=c.fit('hom_bike',SH,'left',.55,{col:0x6d7f4a})||c.fit('hom_bike',SH,'left',.45,{col:0x6d7f4a})||VL.wall(c,'hom_bike',SH,['left','back'],{col:0x6d7f4a},[.65,.35,.5]); if(bk) HOM.lookAt(c,bk,-.45,'Look at the bicycle',L.bike,{d:.35});
  const nb=(bk&&VL.above(c,bk,'noticeboard',1.4,{w:.9}))||c.hang('noticeboard',SH,'left',.5,1.4,{w:.9})||c.hang('noticeboard',SH,'back',.5,1.4,{w:.9}); if(nb) VL.lookAt(c,nb,'Read the landlord’s notices',L.notices,{d:.85});
  const mc=c.fit('cabinet',SH,'left',.17,{col:0x6b5a45,w:.8})||c.fit('cabinet',SH,'left',.9,{col:0x6b5a45,w:.8})||VL.wall(c,'cabinet',SH,['back','left'],{col:0x6b5a45,w:.8},[.1,.3,.85]); if(mc) HOM.lookAt(c,mc,0,'Open the meter cupboard',L.meter,{d:.4});
  const bx=VL.corners(c,'crate',SH,{s:.6,col:0x9a7a52},['bl','lb']); if(bx){ const [cx,cz]=c.at(bx,.05,0); c.put('crate',cx,cz,bx.yaw+.3,{s:.45,col:0xb08d5e,y:.42}); HOM.lookAt(c,bx,0,'Look at the boxes',L.boxes,{d:.35}); }
  VL.wall(c,'radiator',SH,['back','left'],{w:.9,keep:false},[.6,.4,.75]); c.hang('clock',SH,'back',.55,2.05); c.hang('picture',HW,'left',.82,1.5,{w:.45,h:.6}); c.hang('mirror',HW,'right',.15,1.2,{w:.5,h:.7});
  c.put('rug',dl,z1-.55,0,{w:1.0,d:.6,col:0x5a4a3a,inner:.85}); VL.corners(c,'plant',SH,{keep:false},['bl','lb']);
  // ---- the people: a neighbour at the notices by day, the postman of a morning, somebody coming home very late
  const P=(lk,role,lines,s,yaw)=>s?c.npc({x:s[0],z:s[1],yaw:yaw??s[2]??c.rr(-PI,PI),pose:'stand',role,label:`Talk to the ${role.toLowerCase()}`,look:lk,lines}):null;
  if(h>=7.5&&h<22&&r()<.6) P(HOM.look(sd*7+11,{}),'Neighbour',L.neighbour,(nb&&HOM.stand(c,nb,.85,.75))||VL.spot(c,SH));
  if(h>=7.5&&h<11&&r()<.5) P(HOM.look(sd*7+17,{top:0x3c4a62,bot:0x23304a}),'Postman',L.postman,(mb&&HOM.stand(c,mb,.5,.6))||VL.spot(c,HW));
  if((h>=22.5||h<4)&&r()<.45) P(HOM.look(sd*7+(GAME.day|0)*3+23,{}),'Neighbour',L.late,VL.spot(c,HW)||VL.spot(c,SH));
};
// somewhere to stand on a small landing that is out of everybody's way: of a few tries, the one furthest from the doors, the shoes,
// the telephone and the switch, so a neighbour stopping for a chat does not stand on the spot where you would use one of them
HOM.awaySpot=(c,room,n=24)=>{ let best=null,bd=-1; for(let k=0;k<n;k++){ const s=VL.spot(c,room); if(!s) continue; const d=min(9,...c.uses.filter(u=>!u.tag).map(u=>Math.hypot(u.x-s[0],u.z-s[1]))); if(d>bd){ bd=d; best=s; } } return best; };
// the first-floor landing: the doors of flats 3 and 4, the shoes; Mr Pinnock of a morning, Mrs Dace of an evening
HOM.low1=c=>{ const {x1,z0}=c,h=c.hour,night=h<7||h>=23,L=HOM.LSAY,sd=c.seed|0,r=mulberry((sd*47+floor(h)*13+((GAME.day|0)*31))>>>0),{lx0,lz1}=HOM.lowLanding(c);
  const LD=c.room(lx0,z0,x1,lz1,{name:'landing',floor:'carpet',wall:'butter',light:{kind:'bulb',col:'warm',k:night?.65:.95,sp:4.0}}); c.way();
  const out=h>=9&&h<17&&r()<.55,dace=h>=17&&h<22.5&&r()<.5;
  VL.door(c,LD,'front',VL.tOf(c,LD,'front',lx0+.7,lz1),{num:'3',col:0x23304a,lines:dace?L.dace3:night?[...L.argueNight,...L.argue.slice(0,2)]:L.argue}); VL.door(c,LD,'left',.55,{num:'4',col:0x5a3646,lines:out?L.pinnockOut:L.oldman});
  const sh=c.fit('hom_shoes',LD,'left',.2,{})||c.fit('hom_shoes',LD,'left',.85,{}); if(sh) HOM.lookAt(c,sh,0,'Look at the shoes',L.shoes,{d:.35});
  // the telephone everybody shares (not right over the shoes, where you could never get at one for the other), and the light switch
  // on its stingy timer at the top of the stairs
  const clear=([sd,t])=>{ if(!sh) return 1; const [x,z]=c.wallPos('hom_payphone',LD,sd,t,{d:.02,gap:.01}); return Math.hypot(x-sh.x,z-sh.z)>.7?1:0; },
    ph=[['left',.85],['left',.25],['back',.3],['front',.8]].sort((a,b)=>clear(b)-clear(a)).reduce((p,[sd,t])=>p||c.hang('hom_payphone',LD,sd,t,1.05),null); if(ph) HOM.lookFree(c,ph,'Use the telephone',L.phone,[.5,.7,.9],{sfx:'click'});
  const sw=c.hang('hom_switch',LD,'back',.1,1.2)||c.hang('hom_switch',LD,'left',.06,1.2)||c.hang('hom_switch',LD,'front',.95,1.2)||c.hang('hom_switch',LD,'left',.95,1.2); if(sw) HOM.lookFree(c,sw,'Press the light switch',L.timer,[.45,.6,.8],{sfx:'click'});
  VL.corners(c,'plant',LD,{keep:false},['bl','lb']); c.hang('picture',LD,'back',.2,1.5,{w:.5,h:.4})||c.hang('picture',LD,'left',.3,1.5,{w:.5,h:.4}); HOM.winLook(c,LD,'back','Look out of the back window',L.yard)||HOM.winLook(c,LD,'right','Look out of the window',L.yard);
  if(out){ const s=HOM.awaySpot(c,LD); if(s) c.npc({x:s[0],z:s[1],yaw:c.rr(-PI,PI),pose:'stand',role:'Mr Pinnock',label:'Talk to Mr Pinnock',look:HOM.look(sd*7+13,{old:true,top:0x6b5a45,bot:0x4a4136}),lines:L.pinnock}); }
  if(dace){ const s=HOM.awaySpot(c,LD); if(s) c.npc({x:s[0],z:s[1],yaw:c.rr(-PI,PI),pose:'stand',role:'Mrs Dace',label:'Talk to Mrs Dace',look:HOM.look(sd*7+19,{old:true,top:0x8a3f4a,bot:0x3a3633}),lines:L.dace}); }
};
// your floor: the top landing and your door, the boiler cupboard off the landing; inside, one room with a kitchen along the
// back and the shower room behind it
HOM.low2=c=>{ const {x0,x1,z0,z1}=c,h=c.hour,night=h<7||h>=21.5,L=HOM.LSAY,{lx0,lz1}=HOM.lowLanding(c),zs=min(lz1-1.8,z0+2.6),wb=clamp((lx0-x0)*.5,1.6,2.5);
  const LD=c.room(lx0,z0,x1,lz1,{name:'top landing',floor:'carpet',wall:'butter',light:{kind:'bulb',col:'warm',k:night?.6:.9,sp:4.0}});
  const SR=c.room(x0,z0,x0+wb,zs,{name:'shower room',floor:'checker',wall:'mint',light:{kind:'bulb',col:'warm',k:1.0}}),BX=c.room(x0+wb,z0,lx0,zs,{name:'boiler cupboard',floor:'plank',wall:'cream',light:{kind:'bulb',col:'warm',k:.8}});
  const KC=c.room(x0,zs,lx0,lz1,{name:'kitchen',floor:'lino',wall:'cream',light:{kind:'pendant',col:'warm',k:night?.9:1.05,sp:4.0}}),RM=c.room(x0,lz1,x1,z1,{name:'your room',floor:'plank',wall:'sage',light:{kind:'pendant',col:'warm',k:night?.85:1.05,sp:4.4,shade:0xc9a24a}});
  const dx=min(x1-1.0,lx0+.6); c.open(KC,RM,{pass:1.2}); c.link(LD,RM,{door:true,w:.9,at:dx}); c.link(SR,KC,{door:true,w:.75,at:x0+.62}); c.link(BX,LD,{door:true,w:.75}); c.way();
  // ---- the bed (sleep: it saves) and the wardrobe (a change of clothes)
  const bed=HOM.bedroom(c,RM,{w:1.4,frame:FM.walnut,cover:0x8a3f4a,rug:0x6d7f4a,store:false,sides:['left','right','back']}).bed,sides=HOM.bedSides(c,bed);
  if(bed){ const p=sides[0]||HOM.at(c,bed,0,.42); c.use(p[0],p[1],{label:'Sleep',r:1.2,it:bed,menu:shopMenu('home')}); }
  const guard=HOM.guard(c,sides.slice(1));
  const ward=c.fit('wardrobe',RM,'right',.52,{col:FM.walnut,w:1.0})||VL.wall(c,'wardrobe',RM,['right','left','back'],{col:FM.walnut,w:1.0},[.5,.3,.7,.15,.85])||VL.wall(c,'wardrobe',KC,['right','left'],{col:FM.walnut,w:.9},[.5]);
  if(ward){ const [wx,wz]=HOM.at(c,ward,0,.45); c.use(wx,wz,{label:'Change clothes',r:1.1,it:ward,menu:shopMenu('home')}); }
  // ---- the desk under the corkboard and the bookcase beside it, right of the door; the record player and the telly
  const tR=x=>(x-x0)/(x1-x0),dk=HOM.desk(c,RM,{w:1.15,d:.58,sides:['back'],ts:[tR(dx+1.25),tR(dx+1.45),tR(dx+1.05)],lamp:true,papers:true,col:FM.pine});
  const cb=(dk&&VL.above(c,dk.desk,'board',1.2,{w:1.1,h:.8,kind:'cork'}))||c.hang('board',RM,'back',tR(dx+1.3),1.25,{w:1.0,h:.75,kind:'cork'})||c.hang('board',KC,'right',.5,1.3,{w:1.0,h:.75,kind:'cork'});
  if(cb) VL.lookAt(c,cb,'Read the corkboard',HOM.board,{d:dk?1.35:.6});
  const bc=c.fit('bookcase',RM,'back',tR(x1-.55),{col:FM.walnut,w:.8,h:1.7,empty:true})||VL.wall(c,'bookcase',RM,['back','right','left'],{col:FM.walnut,w:.8,h:1.7,empty:true},[.92,.85,.5]); if(bc) HOM.lookAt(c,bc,0,'Look at the books',L.books,{d:.4});
  const rp=c.fit('hom_record',RM,'right',.26,{})||VL.wall(c,'hom_record',RM,['right','left','front'],{},[.2,.5,.8,.3,.7]); if(rp) HOM.lookAt(c,rp,0,'Play a record',L.record,{sfx:'click',d:.4});
  const tv=c.fit('hom_telly',RM,'right',.8,{})||VL.wall(c,'hom_telly',RM,['right','front','left'],{},[.8,.7,.2,.5]); if(tv) HOM.lookAt(c,tv,0,'Watch the telly',L.telly,{d:.5});
  // ---- the armchair by the window, facing the telly; the table for two by the other window
  let arm=null; if(tv){ const [ax,az]=c.at(tv,0,1.55); arm=c.tryPut('armchair',ax,az,tv.yaw+PI,{col:0x6d7f4a}); }
  if(!arm) for(const [t,yw] of [[.8,PI+.45],[.2,PI-.45],[.7,PI+.3]]){ const q=c.R(RM); arm=c.tryPut('armchair',lerp(q.x0+.7,q.x1-.7,t),q.z1-.85,yw,{col:0x6d7f4a}); if(arm) break; }
  if(arm){ const [lx,lz]=c.at(arm,.62,-.25); c.tryPut('lamp',lx,lz,0,{}); }
  const q=c.R(RM),tb=VL.table(c,RM,{round:true,w:.8,n:2,chair:'chair',col:FM.pine,chairCol:FM.pine,area:[q.x0+.15,q.z1-2.0,q.x0+2.9,q.z1-.1]})||VL.table(c,RM,{round:true,w:.8,n:2,chair:'chair',col:FM.pine,chairCol:FM.pine});
  VL.seats(c,[arm,dk&&dk.chair,...(tb?tb.chairs:[])]);
  VL.look(c,(q.x0+q.x1)/2,q.z1-.6,'Look out of the window',L.window,{r:.9});
  VL.look(c,dx,q.z0+.55,'Check the lock',L.lock,{r:.75,sfx:'click'});
  // ---- the kitchen along the back: the kettle (tea, a small heal), the fridge; the photograph; the shower room; the cupboard
  const K=HOM.kitchen(c,KC,{col:0xd9c9a0,top:FM.wood,table:false,w:2.0,ts:[.75,.7,.8,.5,.3]}); if(K.kettle){ const [tx,tz]=HOM.at(c,K.units,K.kdx,.45); HOM.tea(c,tx,tz,{it:K.kettle,label:'Make a cup of tea',hp:10}); }
  const fr=K.fridge||VL.wall(c,'fridge',KC,['right','back','left'],{},[.2,.8,.5]); if(fr) HOM.lookAt(c,fr,0,'Look in the fridge',L.fridge);
  const ph=c.hang('picture',KC,'right',.5,1.45,{w:.5,h:.4,frame:0x1b1817})||c.hang('picture',RM,'back',tR(x1-.5),1.9,{w:.45,h:.35,frame:0x1b1817}); if(ph) VL.lookAt(c,ph,'Look at the photograph',L.photo,{d:.6});
  HOM.bathLook(c,HOM.bath(c,SR,{shower:true}),'Look round the shower room',L.shower);
  const sh=VL.wall(c,'shelf',BX,['left','back','right'],{w:.9,d:.4,h:1.7},[.5,.3,.7]); if(sh) HOM.lookAt(c,sh,0,'Look in the cupboard',L.cupboard,{d:.35}); VL.wall(c,'hom_case',BX,['back','left','front'],{col:0x6b4630},[.8,.2,.5]); VL.wall(c,'hom_ironing',BX,['front','back','left'],{},[.5,.3,.7]);
  HOM.unguard(c,guard);
  // ---- the rest: a rug, a picture, a radiator under the window, plants; the coat hooks and the look at your door outside
  const [rx,rz]=[(q.x0+q.x1)/2+.3,(q.z0+q.z1)/2]; c.put('rug',rx,rz,0,{w:2.0,d:1.4,col:0x8a5a3a,inner:.8}); VL.wall(c,'radiator',RM,['front'],{w:.9,keep:false},[.5,.3,.7]);
  VL.corners(c,'plant',RM,{keep:false},['fl','fr']); c.hang('clock',KC,'left',.15,1.9); VL.corners(c,'coatrack',LD,{keep:false},['fl','lf','bl']);
  VL.look(c,dx,lz1-.65,'Look at your door',L.door,{r:.75});
};
VEN.home={name:'The Low Door',door:'the Low Door',ex:.84,busy:h=>h<7||h>=23?.15:.4,
  floorName:(i,c)=>i===0?'the stair hall':i===c.top?'your room':i===1?'the first-floor landing':`floor ${i+1}`,
  build(c){ if(!c.core){ const id=c.room(c.x0,c.z0,c.x1,c.z1,{name:'your room',floor:'plank',wall:'sage'}); const b=VL.wall(c,'bed',id,['back','left','right'],{w:1.4},[.5,.3,.7]); if(b){ const [x,z]=HOM.at(c,b,0,.42); c.use(x,z,{label:'Sleep',menu:shopMenu('home'),it:b}); } return; }
    if(c.floor===0) HOM.low0(c); else if(c.floor===c.top) HOM.low2(c); else HOM.low1(c); }};
// after dark in the villas, the guest houses and the apartment blocks: the lights off in every room nobody is up in (somebody
// asleep does not count), on in the halls, on the landings and the stairs, in the corridors and the lift lobbies
HOM.nightLights=c=>{ for(const q of c.rooms){ if(/stair|landing|hall|gallery|lift|lobby|corridor|porch/.test(q.name||'')) continue;
  if(!c.npcs.some(n=>n.pose!=='lie'&&n.x>q.x0&&n.x<q.x1&&n.z>q.z0&&n.z<q.z1)) q.light={...(q.light||{}),k:min(.3,q.light?.k??.3)}; } };
// the engine leaves out a ceiling light that would hang over a stairwell, so a small landing whose one fitting falls there has
// none at all: where that happens to every fitting of a room, the grid moves until one of them clears the hole
HOM.lampClear=c=>{ if(!c.choles.length) return; const hole=(x,z)=>c.choles.some(h=>x>h.x0-.4&&x<h.x1+.4&&z>h.z0-.4&&z<h.z1+.4);
  for(const r of c.rooms){ const L={...c.light,...(r.light||{})}; if(L.kind==='none') continue; const w=r.x1-r.x0,d=r.z1-r.z0,sp=L.sp||3.1,
      clear=([nx,nz])=>{ for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) if(!hole(r.x0+w*(i+.5)/nx,r.z0+d*(j+.5)/nz)) return true; return false; };
    if(clear(L.n||[max(1,round(w/sp)),max(1,round(d/sp))])) continue; const n=[[2,1],[1,2],[2,2],[3,1],[1,3],[3,2],[2,3],[3,3],[1,4],[4,1],[2,4],[4,2],[1,5],[5,1]].find(clear); if(n) r.light={...(r.light||{}),n}; } };
// the toolkit's showers (the flats' bathrooms, and VL.bath where HOM.bath falls back on it) have frosted panes: once a home is
// built, each is swapped for hom_shower, the same size with the same solid sides, so every shower in a home has clear glass.
// LOB.arrive (73l_lobby.js) keeps you, arriving by the stairs, on the landing and out of the bathroom next to it
for(const k of ['flats','house','villa','guesthouse','apartments','home']){ const V=VEN[k],b=V.build;
  V.build=function(c){ b.call(this,c); for(const it of c.items) if(it.kind==='shower'){ it.kind='hom_shower'; it.F=FURN.hom_shower; }
    if(c.night&&(k==='villa'||k==='guesthouse'||k==='apartments')) HOM.nightLights(c); HOM.lampClear(c); LOB.arrive(c); }; }
