// ============================================================ the phone: texts, calls, Shoal (photos) and Greb (rides). The other apps: 91a_apps.js
// T, or the phone button on a touch screen, takes it out. The island keeps going while you use it, but you stand still.
// Greb is a made-up ride company: its cars are green with a white fern leaf and the name on the front doors.
// Shoal is a made-up photo app. Its pictures of the island are drawn by the game itself, from set spots, the first time you open it.
const GREB={name:'Greb',green:0x14a44f,css:'#14a44f',
  cell:{side:[0,1720,480,160],roof:[512,1720,256,64]}};                        // where its door decal and roof sign are painted in the sign atlas
// phone cases and home-screen pictures for sale at Gecko Gadgets (79m_mall.js); the first of each is what the phone comes with
const PCASE=[{name:'Plain black',bg:'#111416',rim:'#454c52',p:8,line:'Black, like the day you bought it. Very sensible.'},{name:'Coral',bg:'#e2603f',rim:'#f3a088',p:15,line:'Coral pink. Your phone looks like it has been on holiday.'},
  {name:'Sea glass',bg:'#3f9e8c',rim:'#8fd3c2',p:15,line:'Sea-glass green, frosted, a little bit precious.'},{name:'Gold',bg:'#b8913f',rim:'#ecd08a',p:22,line:'Gold. Nobody will believe it, and everybody will look.'},
  {name:'Lilac',bg:'#8f78c8',rim:'#c9b8f0',p:15,line:'Lilac, soft-touch. It feels like holding a cloud with buttons.'}];
const PWALL=[{name:'Sunset',p:3,line:'The old sunset is back. Some things you shouldn’t change.'},
  {name:'Lagoon',p:5,css:'radial-gradient(110% 70% at 50% 0%,#9ff0e2 0,#2bb3b1 30%,#137a8f 60%,#0b3d55 100%)',line:'Your home screen is a lagoon now. You can almost hear it.'},
  {name:'Night sky',p:5,css:'radial-gradient(1.5px 1.5px at 20% 18%,#fff 98%,#0000),radial-gradient(1.5px 1.5px at 70% 10%,#fff 98%,#0000),radial-gradient(2px 2px at 82% 30%,#fffbe0 98%,#0000),radial-gradient(1.5px 1.5px at 38% 36%,#fff 98%,#0000),radial-gradient(1.5px 1.5px at 58% 24%,#fff 98%,#0000),linear-gradient(#070b1f 0,#1b2350 55%,#5a3a6e 82%,#c86a5e 100%)',line:'Stars on your home screen. More than the city ever lets you see.'},
  {name:'Twin towers',p:5,css:'linear-gradient(90deg,#0000 34%,#dfe6ee 34% 42%,#0000 42% 58%,#dfe6ee 58% 66%,#0000 66%) 50% 100%/100% 64% no-repeat,linear-gradient(90deg,#0000 42%,#b9c3cc 42% 58%,#0000 58%) 50% 52%/100% 1.4% no-repeat,linear-gradient(90deg,#0000 37.6%,#dfe6ee 37.6% 38.4%,#0000 38.4% 61.6%,#dfe6ee 61.6% 62.4%,#0000 62.4%) 50% 18%/100% 22% no-repeat,linear-gradient(#0f1a3c 0,#2c4a86 50%,#f0a35e 88%,#f7c98a 100%)',line:'The towers, on your phone, in your pocket. Two landmarks for the price of one.'}];
const atlasUV=(x,y,w,h)=>{ const e=2/2048,q=2/ATH; return [x/2048+e,(y+h)/ATH-q,(x+w)/2048-e,y/ATH+q]; };   // the same corners mySigns' cells use

// The fern leaf as SVG path data: a stem with seven pairs of leaflets that shrink and turn upwards towards the tip.
// fernPath(k,o) draws it in a 100 by 100 box, scaled by k and moved by o; FERN_U is the same leaf in a map badge's units.
const fernPath=(k=1,o=0)=>{ const r=v=>+(v*k+o).toFixed(k<1?3:1), sx=y=>51+(95-y)*.028, out=[`M${r(49.4)} ${r(96)}Q${r(48.6)} ${r(52)} ${r(52.2)} ${r(5)}L${r(54.6)} ${r(5.4)}Q${r(51.6)} ${r(52)} ${r(52.8)} ${r(96)}Z`];
  const leaf=(bx,by,a,L)=>{ const dx=cos(a),dy=-sin(a),tx=bx+dx*L,ty=by+dy*L,mx=(bx+tx)/2,my=(by+ty)/2,h=L*.28,px=-dy*h,py=dx*h;
    out.push(`M${r(bx)} ${r(by)}Q${r(mx+px)} ${r(my+py)} ${r(tx)} ${r(ty)}Q${r(mx-px)} ${r(my-py)} ${r(bx)} ${r(by)}Z`); };
  for(let k=0;k<7;k++){ const y=84-k*10.6,L=31-k*3.7,a=(27+k*5)*D2R; leaf(sx(y)-.6,y,PI-a,L); leaf(sx(y)+.6,y,a,L); }
  leaf(sx(12),12,PI/2-.08,11); return out.join(''); };
const FERN_D=fernPath(), FERN_U=fernPath(.0145,-.725);
// paints the leaf on a 2D canvas, centred on (x,y) and s pixels tall
function fernLeaf(g,x,y,s,col){ const p=fernLeaf.p||(fernLeaf.p=new Path2D(FERN_D)); g.save(); g.translate(x-s/2,y-s/2); g.scale(s/100,s/100); g.fillStyle=col; g.fill(p); g.restore(); }
// the leaf is also a map symbol (the cab you booked, where it takes you) and a marker colour
GLYPHS.set('greb',[{d:FERN_U}]); BADGE.greb=['#14a44f','#f4fff7']; HUE.greb=[.12,.78,.38];

// ---- the phone's own sounds
const psfx={
  ping:ui_(o=>{ T_(o,{d:.1,f:1320,g:.08,type:'triangle'}); T_(o,{t:.11,d:.2,f:1760,g:.08,type:'triangle'}); }),
  sent:ui_(o=>N_(o,{d:.18,f:900,f2:2800,q:1.1,g:.09,a:.03})),
  key:ui_((o,d)=>{ const lo=[941,697,697,697,770,770,770,852,852,852][d]??941,hi=[1336,1209,1336,1477,1209,1336,1477,1209,1336,1477][d]??(d===10?1209:1477); T_(o,{d:.12,f:lo,g:.05}); T_(o,{d:.12,f:hi,g:.05}); }),
  ring:ui_(o=>{ for(const t of [0,.6]) T_(o,{t,d:.42,f:425,g:.06}); }),                     // the ringing you hear: two short bursts of 425 Hz
  shut:ui_(o=>{ N_(o,{d:.05,f:2600,q:.7,g:.3}); N_(o,{t:.08,d:.05,f:1700,q:.9,g:.2}); }),
  pop:ui_(o=>T_(o,{d:.1,f:780,f2:1500,g:.07,type:'triangle'})),
  dead:ui_(o=>{ [950,1400,1800].forEach((f,i)=>T_(o,{t:i*.34,d:.3,f,g:.05})); }),
  hiss:ui_(o=>N_(o,{d:.9,f:3200,q:.4,g:.12,a:.05})),
  babble:ui_((o,f,n)=>{ for(let i=0;i<n;i++) T_(o,{t:i*.085+R()*.02,d:.05,f:f*(.82+R()*.42),g:.028,type:'triangle'}); }) };

// ---- icons
const PIC={back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  tel:'<svg viewBox="0 0 24 24"><path d="M7 3l3.5 4.2-2.3 2.3c1.2 2.4 3.6 4.9 6.2 6.2l2.3-2.3L21 16.9 19.2 21C10.6 20.4 3.6 13.4 3 4.8z"/></svg>',
  bubble:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 4C6.5 4 3 7.4 3 11.2c0 2.2 1.2 4.1 3.1 5.4L5.3 20l3.9-2.1c.9.2 1.8.3 2.8.3 5.5 0 9-3.4 9-7.2S17.5 4 12 4z"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.4 3.3 4.2 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>',
  talk:'<svg viewBox="0 0 24 24"><path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 12z"/></svg>',
  send:'<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>', mark:'<svg viewBox="0 0 24 24"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg>',
  pin:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 22s-7-7.2-7-12.5a7 7 0 0 1 14 0C19 14.8 12 22 12 22zm0-9.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M3 11.5L12 4l9 7.5V20h-6v-5.5H9V20H3z"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
  person:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/></svg>',
  keys:'<svg viewBox="0 0 24 24"><g fill="currentColor" stroke="none"><circle cx="6" cy="4.5" r="1.8"/><circle cx="12" cy="4.5" r="1.8"/><circle cx="18" cy="4.5" r="1.8"/><circle cx="6" cy="10.5" r="1.8"/><circle cx="12" cy="10.5" r="1.8"/><circle cx="18" cy="10.5" r="1.8"/><circle cx="6" cy="16.5" r="1.8"/><circle cx="12" cy="16.5" r="1.8"/><circle cx="18" cy="16.5" r="1.8"/><circle cx="12" cy="22" r="1.5"/></g></svg>',
  car:'<svg viewBox="0 0 46 30"><path fill="#14a44f" d="M3 21v-5.5l5.5-1.3 5.6-6.4h15.6l7.6 6.4 6 1.6V21z"/><path fill="#d6efdf" d="M15.3 9.8h6.2v4.6H10.8zM23.6 9.8h5.4l5.4 4.6H23.6z"/><path fill="#fff" d="M26 16.5h7v1.4h-7z"/><circle cx="11.5" cy="21.5" r="3.9" fill="#1d2327"/><circle cx="35" cy="21.5" r="3.9" fill="#1d2327"/><circle cx="11.5" cy="21.5" r="1.5" fill="#aab"/><circle cx="35" cy="21.5" r="1.5" fill="#aab"/></svg>',
  leaf:`<svg viewBox="0 0 100 100"><path d="${FERN_D}"/></svg>`,
  fish:`<svg viewBox="-12 -12 24 24"><g fill="#fff">${[0,1,2,3,4].map(k=>`<path transform="rotate(${k*72}) translate(0 -6.4) scale(.74)" d="M-5 0C-3-2.6 2-3 4.5-.6L7.2-2.8V2.8L4.5.6C2 3-3 2.6-5 0Z"/>`).join('')}<circle r="2.3"/></g></svg>`};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const avH=(col,ini,cls='')=>`<div class="av ${cls}" style="--c:${col}">${ini==='leaf'?PIC.leaf:ini==='fish'?PIC.fish:esc(ini)}</div>`;

// ---- the people in your phone. re: replies by topic (a function reply can look at the game); call: what they say when they pick up
const pinTo=k=>{ const p=POI[k]; if(p) MAP.set(p.x,p.z); };
const CONTACTS=[
 {id:'sunday',name:'Auntie Sunday',short:'Sunday',sub:'Sunday Noodles',num:'3131',col:'#c9502f',ini:'AS',job:'noodle',pitch:330,
  log:[['in','You found the island. Good. Now find my shop, by the steps. Noodles.'],['in','Bring an appetite. Not a bad mood.']],
  quick:['Any work, Auntie?','Are you open?','Where’s the shop?','Thank you!'],
  re:{hi:['Hello, dear. Have you eaten?','Ah, you remembered me. Come and eat.'],how:['My knees are old and my broth is young. Both fine.'],thanks:['Thank me by eating.','No need. Just eat.'],
   food:['Noodles in ten minutes if you come now.','Hungry? Come to the shop. Or Bright Star, if you must. Their roti is acceptable.'],
   job:[()=>STORY.open('noodle').length?'Yes. Come to the shop, I explain with food.':'Nothing today. Eat something anyway.'],money:['Money comes, money goes. Soup stays.'],
   cops:['Lie low. Police don’t eat at my shop. They know better.'],where:[()=>{ pinTo('noodle'); return 'Sunday Noodles. I put a pin on your map.'; }],love:['Aiyoh. Eat first, then love.'],
   sorry:['Forgiven. Mostly.'],bye:['Go. Drive slowly.','Bye bye. Eat.'],who:['Auntie Sunday. Who else feeds you?'],
   any:['Mm.','Okay, okay.','You type too much for someone so thin.','Tell me in person. Over noodles.']},
  jobText:m=>`I have something for you. “${m.name}”. Come to the shop.`,
  idle:['Did you eat today? Don’t lie to me.','The broth is good tonight. Just saying.','Somebody said you were driving on the pavement. I said, not my nephew.'],
  call:()=>STORY.open('noodle').length?['Hello? Ah, it’s you.','I have a job for you. Come to the shop, it is better said over soup.']:pick([['Sunday Noodles, we are open.','Oh, it’s you. You sound hungry.','Come by. I’ll keep a bowl warm.'],['Hello? I’m busy, the broth is at the important part.','Call me back. Or better, come.']],R)},
 {id:'mags',name:'Mags Tolliver',short:'Mags',sub:'Tolliver Towing',num:'2209',col:'#d9a62e',ini:'MT',job:'yardDoor',pitch:175,
  log:[['in','Car’s yours till it isn’t. Don’t make me tow you.'],['out','Noted.'],['in','You say that like it means something.']],
  quick:['Got any work?','Where’s the yard?','On my way'],
  re:{hi:['What.','Yeah?'],how:['Under a truck. Ask me later.'],thanks:['Don’t thank me. Pay me.','Mm.'],food:['Sunday feeds everyone. Go bother her.'],
   job:[()=>STORY.open('yardDoor').length?'Yes. Yard. Now.':'Nothing yet. I’ll text when something breaks.'],money:['Money’s for people who finish jobs.'],
   cops:['Lose them first. Then call me. Not the other way round.','Scanner says you’re popular. Wash the car, they look for the dirt.'],
   where:[()=>{ pinTo('yardDoor'); return 'Yard’s on your map now. Big fence, bigger dog.'; }],love:['Absolutely not.'],sorry:['Sorry doesn’t pay for a bumper.'],bye:['Yeah.','Bye.'],who:['The one who tows you.'],
   any:['Busy.','Use your words. Fewer of them.','I tow cars, not conversations.','Huh.']},
  jobText:m=>`Got a job. “${m.name}”. Yard. Bring yourself.`,
  idle:['Who parks a Vesper on a hydrant? Asking for a tow truck.','If you scratch it, you own it. That’s not the law, that’s me.','Dog says hi. Dog does not say hi.'],
  call:()=>STORY.open('yardDoor').length?['Tolliver.','Got work. Get to the yard.']:pick([['Tolliver Towing.','It’s you. Unless you’re upside down in the harbor, text me.'],['Yeah?','I’m elbow-deep in a gearbox. Talk later.']],R)},
 {id:'dov',name:'Dov',short:'Dov',sub:'Fumarole FM 88.8',num:'8888',col:'#2f6f73',ini:'88',job:'radio',pitch:240,vm:true,slow:true,
  log:[['in','…if you can read this, you’re already tuned in.'],['in','88.8. Nights.']],
  quick:['Who is this?','Any work?','Love the show'],
  re:{hi:['…the signal is strong tonight.'],how:['Steam’s up. Transmitter’s warm. I am fine.'],thanks:['Don’t thank the radio. Listen to it.'],food:['Auntie Sunday. Tell her the radio sent you.'],
   job:[()=>STORY.open('radio').length?'There is a job. Find the beam over the roofs. The roof knows.':'The airwaves are quiet. Wait for static.'],money:['Money is a frequency. You are not tuned to it.'],
   cops:['Every cop car has a radio. Every radio has my station on it.'],where:['Nobody knows where the station is. That is the point.'],love:['…the listeners love you back.'],
   sorry:['Apology broadcast. Static accepted.'],bye:['…off air.'],who:['A voice. On a roof. On 88.8.'],
   any:['…','Copy.','Tune in at midnight.','Hmm. Putting that on the air.']},
  jobText:m=>`…there’s a job on the air: “${m.name}”. Look for the beam over the roofs.`,
  idle:['…tonight’s show is about the sea. All of it.','If you hear a car alarm in my next track, that was you.'],
  call:()=>['Fumarole FM. You’ve reached a roof.','Leave a message after the—']},
 {id:'bright',name:'Bright Star Mamak',short:'Bright Star',sub:'Open all night',num:'2424',col:'#e2a40f',ini:'★',pitch:280,
  log:[['in','Bright Star Mamak! Roti canai, teh tarik, nasi lemak. Open all night. Come sit, boss!']],
  quick:['Are you open?','Where are you?','Thanks!'],
  re:{hi:['Hello boss! Table for one?'],thanks:['Thank you boss, come again!'],where:[()=>{ pinTo('mamak'); return 'Near the twin towers, boss. Pinned it for you.'; }],food:['Open all night, boss! Come and sit, the waiter will take your order.'],
   any:['Boss, we don’t take orders by text. Come and sit!','Open all night, boss! Come.']},
  idle:['Tonight special: teh tarik, pulled extra long. Come, boss!'],
  call:()=>['Bright Star, hello!','Take-away? Order on Rantang, boss, a rider brings it. Or come and sit, we cook fresh.']},
 {id:'greb',name:'Greb',short:'Greb',sub:'Rides',num:'4732',col:GREB.css,ini:'leaf',bot:true,
  log:[['in','Welcome to Greb! Book a green car to anywhere on the island in the Greb app.']],
  quick:['Help','Thanks'],
  re:{any:['This inbox isn’t watched. Book and manage your rides in the Greb app.']},
  call:()=>['Thank you for calling Greb.','Rides are booked in the Greb app. Have a green day!']}];
const CON=Object.fromEntries(CONTACTS.map(c=>[c.id,c]));
const TOPICS=[['how',/how (are|r) (you|u)|how’?'?s it going|\byou (ok|okay|good|alright)\b/i],['who',/\bwho (is|are) (this|you)\b/i],['thanks',/\b(thanks?|thank you|thx|ty|cheers|terima kasih)\b/i],['sorry',/\b(sorry|my bad|apologi[sz]e)\b/i],
  ['job',/\b(jobs?|work|gigs?|missions?|anything for me|need (me|help))\b/i],['money',/\b(money|cash|pay|paid|broke|loan|ringgit)\b|\$/i],['cops',/\b(cops?|police|polis|heat|wanted|chased?)\b/i],
  ['where',/\b(where|location|address|directions?)\b/i],['food',/\b(food|eat|eaten|hungry|noodles?|makan|lunch|dinner|breakfast|supper|open|order|roti|teh)\b/i],['love',/\b(love|miss you|xoxo)\b/i],
  ['bye',/\b(bye+|later|good ?night|gtg|ttyl|see (you|ya))\b/i],['hi',/^\W*(hi+|hey+|hello+|yo|hai|morning|evening|sup|oi)\b/i]];
const topicOf=t=>{ for(const [k,re] of TOPICS) if(re.test(t)) return k; return 'any'; };

// ---- pictures of the island: one is drawn, read off the canvas and put away again before the frame you see is drawn
const grabSquare=n=>{ const W=canvas.width,H=canvas.height,s=min(W,H),c=$h('canvas'); c.width=c.height=n; c.getContext('2d').drawImage(canvas,(W-s)/2,(H-s)/2,s,s,0,0,n,n); return c; };
const SNAP={q:[],on:false,
  take(spec,done){ this.q.push({spec,done}); },
  pre(){ if(!this.q.length||GAME.state!=='play'||INT.on||INT.fade) return; const {spec,done}=this.q.shift(); let out=null; const sv={h:GAME.hour,cut:CAMR.cut,fov:CAM.fov,roll:CAM.roll||0,hurt:GFX.hurt,fade:GFX.fade,wx:{...WX}};
    try{ const s=typeof spec==='function'?spec():spec; if(s){ if(s.hour!=null){ GAME.hour=s.hour; SH.far.age=99; } if(s.clear!==false){ WX.rain=0; WX.wet=0; WX.fog=0; WX.cloud=min(WX.cloud,.42); } GFX.hurt=0; GFX.fade=1;
      CAMR.cut=()=>{ CAM.x=s.cam[0]; CAM.y=s.cam[1]; CAM.z=s.cam[2]; CAM.tx=s.tgt[0]; CAM.ty=s.tgt[1]; CAM.tz=s.tgt[2]; CAM.fov=(s.fov||60)*D2R; CAM.roll=0; };
      this.on=true; this.f={x:s.cam[0],y:s.cam[1]-1.6,z:s.cam[2]}; present(0); out=grabSquare(s.n||540); } }
    catch(e){ console.warn('A photo could not be taken',e); }
    finally{ this.on=false; GAME.hour=sv.h; CAMR.cut=sv.cut; CAM.fov=sv.fov; CAM.roll=sv.roll; GFX.hurt=sv.hurt; GFX.fade=sv.fade; Object.assign(WX,sv.wx); if(sv.h!==GAME.hour||out) SH.far.age=99; }
    done(out); } };
// where Shoal's pictures were taken from
const eyeAt=(x,z,h)=>[x,groundAt(x,z).y+h,z];
const shopFront=(k,hour,o={})=>()=>{ const p=POI[k]; if(!p) return null; const e=nearestEdge(p.x,p.z,q=>!q.br); if(!e) return null; const s=nearestEdge.s,dx=e.a.x+e.dx*s-p.x,dz=e.a.z+e.dz*s-p.z,l=len2(dx,dz)||1,d=min(l+(o.back||4),o.max||16),c=[p.x+dx/l*d+(-dz/l)*(o.side||0),p.z+dz/l*d+(dx/l)*(o.side||0)];
  return {cam:eyeAt(c[0],c[1],o.h||1.7),tgt:[p.x,groundAt(p.x,p.z).y+(o.th||2.6),p.z],fov:o.fov||64,hour}; };
const SHOTS={
  towers(){ const t=MY.twins; if(!t||t.length<2) return null; const yw=MY.yw,[cx,cz]=KW(-6,78); return {cam:[cx,yw+3,cz],tgt:[(t[0].x+t[1].x)/2,yw+60,(t[0].z+t[1].z)/2],fov:78,hour:21.4}; },
  park(){ const t=MY.twins; if(!t||t.length<2) return null; const yw=MY.yw,[cx,cz]=KW(-6,84); return {cam:[cx,yw+1.8,cz],tgt:[(t[0].x+t[1].x)/2,yw+55,(t[0].z+t[1].z)/2],fov:72,hour:11}; },
  show(){ if(!MY.yw) return null; const yw=MY.yw,[cx,cz]=KW(-14,56),[tx,tz]=KW(-2,39); return {cam:[cx,yw+2,cz],tgt:[tx,yw+4.5,tz],fov:62,hour:21.7}; },
  fountain(){ const f=MY.civ&&MY.civ.clinicF; return f&&{cam:[f.x+4.6,f.y+1.9,f.z+3.1],tgt:[f.x,f.y+1.5,f.z],fov:60,hour:15.6}; },
  lantern(){ const e=MY.lane; if(!e) return null; const s0=e.sa+2,s1=e.len*.62,p=edgePt(e,s0,.6),q=edgePt(e,s1,0); return {cam:[p[0],edgeY(e,s0)+1.65,p[1]],tgt:[q[0],edgeY(e,s1)+3.4,q[1]],fov:66,hour:21.1}; },
  mamak:shopFront('mamak',22.2,{th:3}), noodle:shopFront('noodle',20.4),
  yard(){ const o=POI.yard&&POI.yard.o; if(!o) return null; const [x,z]=LW(o,-8,38),[tx,tz]=LW(o,4,0); return {cam:eyeAt(x,z,1.7),tgt:[tx,groundAt(tx,tz).y+2.5,tz],fov:70,hour:13.5}; },
  sunset(){ const b=POI.beach; if(!b) return null; updateSky(19.15); const S=SKY.sun,l=len2(S[0],S[2])||1,x=b.x-12,z=b.z+8,y=groundAt(x,z).y+2.4; return {cam:[x,y,z],tgt:[x+S[0]/l*100,y+6,z+S[2]/l*100],fov:62,hour:19.15}; },
  vane(){ const p=POI.plaza,v=POI.vane; return p&&v&&{cam:eyeAt(p.x,p.z,1.7),tgt:[v.x,groundAt(v.x,v.z).y+45,v.z],fov:72,hour:10.5}; },
  bridge(){ const E=EDGES.filter(e=>e.br); if(!E.length) return null; const e=E.reduce((a,b)=>b.len>a.len?b:a),p=edgePt(e,6,e.hw+1.2),q=edgePt(e,e.len*.7,0); return {cam:[p[0],edgeY(e,6)+1.7,p[1]],tgt:[q[0],edgeY(e,e.len*.7)+6,q[1]],fov:70,hour:6.6}; } };
const SH_ACC={daily:['cinderbay.daily','#0f7f76','CB'],dov:['fumarole.fm','#2f6f73','88'],sunday:['auntie.sunday','#c9502f','AS'],lan:['lantern.st.eats','#b8220c','LS'],greb:['greb.rides',GREB.css,'leaf'],
  bright:['brightstar.mamak','#e2a40f','★'],gull:['gullwatcher','#3f5568','GW'],kid:['kettle.kid','#7b5ea7','KK'],mags:['mags.tows','#d9a62e','MT'],run:['spires.runner','#1c3f42','SR'],me:['newintown','#e2471f','You']};
const SH_POSTS=()=>[
 {by:'daily',shot:'towers',where:'Twin Towers',cap:'Twin Towers after dark. Never gets old. #cinderbay #twintowers',likes:2431,com:48,ago:'3 hours ago'},
 {by:'dov',shot:'show',where:'Twin Towers lake',cap:'the lake does a light show every night. the music is ours. #889',likes:812,com:19,ago:'5 hours ago'},
 {by:'sunday',shot:'noodle',where:'Sunday Noodles',cap:'Broth on since five this morning. Come before it’s gone. #sundaynoodles',likes:356,com:22,ago:'7 hours ago'},
 {by:'lan',shot:'lantern',where:'Lantern Street',cap:'Lantern Street at nine. Follow the smell of satay. #lanternstreet #nightfood',likes:1204,com:31,ago:'9 hours ago'},
 {by:'greb',ad:true,where:'Sponsored',cap:'Ride green. Book a Greb to anywhere on the island, right from your phone.',likes:3010,com:12,ago:'Sponsored'},
 {by:'bright',shot:'mamak',where:'Bright Star Mamak',cap:'Roti canai at 2am hits different. Open all night, boss! #mamak #tehtarik',likes:978,com:64,ago:'11 hours ago'},
 {by:'gull',shot:'sunset',where:'The beach',cap:'Sun going down over the bay. The gulls were rude about it.',likes:640,com:9,ago:'13 hours ago'},
 {by:'daily',shot:'fountain',where:'St. Elmo Hospital',cap:'The new fountain outside St. Elmo. Very calming. Please don’t swim in it.',likes:1563,com:41,ago:'1 day ago'},
 {by:'kid',shot:'vane',where:'Kettle Square',cap:'Vane Tower from Kettle Square. Somebody tell him it’s too tall. #thespires',likes:287,com:17,ago:'1 day ago'},
 {by:'mags',shot:'yard',where:'Tolliver Towing',cap:'Another one for the yard. If it’s yours, bring cash and an apology.',likes:145,com:6,ago:'2 days ago'},
 {by:'run',shot:'bridge',where:'The Long Span',cap:'5k across the Long Span before the traffic wakes up. #morningrun',likes:421,com:8,ago:'2 days ago'},
 {by:'daily',shot:'park',where:'Twin Towers park',cap:'Lunch break in the park under the Twin Towers. Not a cloud in the sky. #twintowers',likes:1877,com:27,ago:'3 days ago'}];
// the advert is drawn, not photographed
function grebAd(){ const c=$h('canvas'); c.width=c.height=540; const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,540,540); gr.addColorStop(0,'#1dbb5f'); gr.addColorStop(1,'#0d7a39'); g.fillStyle=gr; g.fillRect(0,0,540,540);
  g.globalAlpha=.12; for(let i=0;i<5;i++) fernLeaf(g,80+i*110,470-i*60,260,'#fff'); g.globalAlpha=1; fernLeaf(g,270,170,190,'#fff');
  g.fillStyle='#fff'; g.textAlign='center'; g.font=`800 64px ${'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'}`; g.fillText('Ride green.',270,345); g.font='600 28px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; g.fillText('Book a Greb anywhere on the island',270,392);
  g.fillStyle='#fff'; const w=220,x=270-w/2,y=430; g.beginPath(); g.roundRect?g.roundRect(x,y,w,58,29):g.rect(x,y,w,58); g.fill(); g.fillStyle='#0f8c44'; g.font='800 26px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; g.fillText('Book now',270,468); return c; }

// ---- Greb: where it goes, what it costs, and the driver
const FDEST=[['home','The Low Door','Home'],['mall','Twin Towers Mall and sky bridge'],['lake','Twin Towers lake park',()=>MY.lake&&[MY.lake.x,MY.lake.z]],
  ['lane','Lantern Street',()=>MY.lane&&[MY.lane.mx,MY.lane.mz]],['mamak','Bright Star Mamak'],['plaza','Kettle Square'],['vane','Vane Tower'],['clinic','St. Elmo Hospital'],['clinic2','St. Elmo Hospital'],
  ['wardens','Police Department'],['hotel','Hotel Maremoto'],['church','The Sixth Bell'],['park','Cooper Green'],['market','Beach stalls'],['beach','The beach'],['ferry','Old harbour dock'],['noodle','Sunday Noodles'],
  ['yardDoor','Tolliver Towing'],['garage','Spanner & Co.'],['garage2','Spanner & Co.'],['wash','Suds car wash'],['wash2','Suds car wash'],['wash3','Suds car wash'],['tackle','Bait & Tackle'],['tackle2','Bait & Tackle']];
const fareFor=m=>max(5,round(4+m*.026));
const DRIVERS=['Azlan','Mei Ling','Ravi','Siti','Kumar','Jun Wei','Farah','Arun','Nadia','Hafiz','Priya','Daniel'];
const roadOK=q=>!q.ped&&!raised(q)&&!q.spur&&q.len>8;
// a cab driver who can be sent somewhere: along the streets to the kerb nearest a place, on the side of the street the place is on, and stops there
class Cabbie extends Driver{
  goTo(x,z){ const c=this.c; this.dest=[x,z]; this.off=0; this.offT=0; this.halt=false; this.stop=null;
    const e=nearestEdge(c.x,c.z,q=>roadOK(q)||q.br&&!raised(q)); if(!e) return false; const s=nearestEdge.s,dir=e.dx*c.fx+e.dz*c.fz>=0?1:-1,my=dir>0?s:e.len-s;
    const b=nearestEdge(x,z,q=>roadOK(q)&&q.len>14); if(!b) return false; const sb=nearestEdge.s,side=(x-b.a.x)*-b.dz+(z-b.a.z)*b.dx,n0=endN(e,dir),cs=[];
    for(const g of [1,-1]){ const lo=legIn(b,g)+5,hi=legOut(b,g)-5; if(hi<lo) continue; const tt=clamp(g>0?sb:b.len-sb,lo,hi); let r=null,len=0;
      if(b===e&&g===dir&&tt>my+14){ r=[]; len=tt-my; }
      else if(b===e&&g!==dir){ const q=route(n0,g>0?b.a:b.b,h=>h===e)||[]; r=q.concat([[b,g,1]]); len=legOut(e,dir)-my+q.reduce((a,h)=>a+h[0].len,0)+tt+(q.length?0:400); }
      else { const q=route(n0,g>0?b.a:b.b,h=>h===e||h===b)||route(n0,g>0?b.a:b.b); if(!q) continue; r=q.concat([[b,g,1]]); len=legOut(e,dir)-my+q.reduce((a,h)=>a+h[0].len,0)+tt; }
      // how sharply each turn bends, so the driver slows for it (route() leaves every turn marked straight)
      let pe=e,pd=dir; for(const h of r){ h[2]=(pe.dx*h[0].dx+pe.dz*h[0].dz)*pd*h[1]; pe=h[0]; pd=h[1]; }
      cs.push({g,r,len,tt,good:g*side>=0}); }
    if(!cs.length) return false; cs.sort((p,q)=>p.len*(p.good?1:1.6)-q.len*(q.good?1:1.6)); const B=cs[0];
    this.P.length=0; this.k=0; this.route=null; this.leg={e,dir,w:LANEW(e.kind)[0],li:0}; const t0=clamp(my+3,0,legOut(e,dir)-.5),p=lanePos(e,dir,t0,this.leg.w); this.P.push({x:c.x,z:c.z,v:9},{x:p[0],z:p[1],v:9});
    this.route=B.r.slice(); this.extend(); this.extend(); const kw=max(LANEW(b.kind)[0],b.hw-1.3),sp=lanePos(b,B.g,B.tt,kw); this.stop={x:sp[0],z:sp[1],e:b,g:B.g,kw}; this.len=B.len; return true; }
  replan(){ if(this.dest&&!this.halt) this.goTo(...this.dest); else super.replan(); }
  // let someone out soon: at the kerb a braking distance ahead on this street, or right here if the street ends first
  pullOver(){ const c=this.c,e=nearestEdge(c.x,c.z,roadOK); this.dest=null; if(!e||!(nearestEdge.d<e.hw+2)){ this.halt=true; return; } const s=nearestEdge.s,g=e.dx*c.fx+e.dz*c.fz>=0?1:-1,my=g>0?s:e.len-s,v=max(5,c.fwd),tt=my+v*v/6+8;
    if(abs(e.dx*c.fx+e.dz*c.fz)<.8||tt>legOut(e,g)-4){ this.halt=true; return; } const kw=max(LANEW(e.kind)[0],e.hw-1.3),sp=lanePos(e,g,tt,kw); this.stop={x:sp[0],z:sp[1],e,g,kw}; this.route=[]; }
  update(dt){ const c=this.c,S=this.stop; if(this.halt&&S&&!c.dead&&!(c.wetT>1)){ c.st=0; if(c.fwd>.8){ c.thr=-.75; c.hb=false; } else { c.thr=0; c.hb=true; } return; } super.update(dt); if(!S||c.dead||!c.ai) return; if(this.dest&&abs(c.fwd)<.5){ this.idle=(this.idle||0)+dt; if(this.idle>12){ this.idle=0; this.goTo(...this.dest); return; } } else this.idle=0;
    const ux=S.e.dx*S.g,uz=S.e.dz*S.g,dx=S.x-c.x,dz=S.z-c.z,f=dx*ux+dz*uz,l=abs(-dx*uz+dz*ux),last=!(this.route&&this.route.length);
    if(!last||c.fx*ux+c.fz*uz<.75||f>48||l>7||f<-6) return;
    // pull in to the kerb over the last stretch, slowing to a stop beside the place
    const A=this.P[this.k+1]||S,lane=((A.x-S.e.a.x)*-S.e.dz+(A.z-S.e.a.z)*S.e.dx)*S.g; this.off=-((jnKerb(c,S)?S.kw:lane)-lane)*sat((40-f)/22); this.offT=9;
    const v=c.fwd,vt=sqrt(max(0,f-.8)*3.6); if(v>vt+.4){ c.thr=max(-1,-(v-vt)*.45); c.hb=false; } else c.thr=min(c.thr,.45);
    if(f<1.3||f<5&&abs(v)<.6&&this.vo>4){ this.halt=true; c.thr=0; c.hb=true; } } }
// a cab on its way, or with you in it
const RIDE={st:null,cab:null,to:null,t:0,
  get busy(){ return !!this.st&&this.st!=='done'; },
  // places you can go, nearest road point and a rough fare from here
  places(){ const out=[],seen={}; if(MAP.way) out.push({k:'pin',name:'Your map pin',sub:'Set on the map',x:MAP.way.x,z:MAP.way.z,save:true});
    for(const [k,name,f] of FDEST){ let xz=typeof f==='function'?f():null; if(!xz){ const p=POI[k]; if(!p) continue; xz=[p.x,p.z]; } const D=districtAt(xz[0],xz[1]),key=name+D; if(seen[key]) continue; seen[key]=1;
      out.push({k,name,sub:f==='Home'?'Home':D,x:xz[0],z:xz[1],save:f==='Home'}); }
    return out.filter(p=>p.k==='pin'||len2(p.x-PL.x,p.z-PL.z)>60).map(p=>this.quote(p)); },
  // can a cab come here at all?
  why(){ if(PL.dead) return 'Not now.'; if(LAW.heat) return 'No Greb driver will stop for you while the cops are after you.'; if(INT.on) return 'No signal in here. Step outside to book a ride.'; if(PL.swim||PL.car&&PL.car.boat) return 'Greb cars don’t float. Get to dry land first.'; if(PL.car&&!PL.pass) return 'You’re already in a car. Get out first.';
    const e=nearestEdge(PL.x,PL.z,roadOK); if(!e||nearestEdge.d>150) return 'There’s no street near you. Walk to a road first.'; return null; },
  quote(p){ const r=roadPath(PL.x,PL.z,p.x,p.z),m=r?r.len:len2(p.x-PL.x,p.z-PL.z)*1.3,e=nearestEdge(PL.x,PL.z,roadOK),walk=e?nearestEdge.d:0; return {...p,route:r,m,walk,fare:fareFor(m),min:max(1,round(m/9/60*1.15+.4))}; },
  book(q){ const w=this.why(); if(w) return w; if(PL.cash<q.fare) return `This ride is ${fmtMoney(q.fare)}. You have ${fmtMoney(PL.cash)}.`;
    this.st='find'; this.to=q; this.t=rr(1.6,2.8,R); this.pick=[PL.x,PL.z]; this.who={name:pick(DRIVERS,R),rate:(4.7+R()*.3).toFixed(1),plate:`CB${'ADFGHJKLMNPRTW'[floor(R()*14)]} ${1000+floor(R()*9000)}`}; this.paid=0; return null; },
  spawn(){ const [px,pz]=this.pick,L=[]; EG.each(px-210,pz-210,px+210,pz+210,e=>{ if(!roadOK(e)||e.br||e.len<18||!e.kind) return; const d=len2(e.mx-px,e.mz-pz); if(d<85||d>210) return; L.push([e,d+(inView(e.mx,e.a.y,e.mz,12)?300:0)+R()*50]); });
    L.sort((a,b)=>a[1]-b[1]); for(const [e] of L.slice(0,14)){ const dir=R()<.5?1:-1,t=clamp(e.len/2,legIn(e,dir)+2,legOut(e,dir)-4),p=lanePos(e,dir,t,LANEW(e.kind)[0]); if(VG.each(p[0]-9,p[1]-9,p[0]+9,p[1]+9,q=>len2(q.x-p[0],q.z-p[1])<9)) continue;
      const c=new Car('taxi',p[0],p[1],e.yaw+(dir<0?PI:0)); c.asleep=false; c.fade=0; c.driver='npc'; c.keep=true; const v=VMAX[e.kind]*.6; c.vx=c.fx*v; c.vz=c.fz*v; const d=new Cabbie(c,e,dir,t,0); if(!d.goTo(px,pz)){ c.gone=true; continue; } c.fare=this; return c; } return null; },
  mark(m){ const i=MARKS.indexOf(this.mk); if(i>=0) MARKS.splice(i,1); this.mk=m; if(m) MARKS.push(m); },
  update(dt){ const st=this.st; if(!st||st==='done') return; this.t-=dt; this.age=(this.age||0)+dt; const c=this.cab;
    if(st==='find'){ if(this.t<=0){ const cab=this.spawn(); if(!cab){ this.end(); PHONE.note(CON.greb,'No drivers are free near you right now. Try again in a minute.'); return; } this.cab=cab; this.st='come'; this.age=0; this.eta=this.to.min; this.mark({ent:cab,x:cab.x,z:cab.z,y:cab.gy,c:'greb',ico:'greb',beam:false,route:false,r:1}); PHONE.note(CON.greb,`${this.who.name} is on the way in a green Greb Taxi, ${this.who.plate}.`); } PHONE.dirty=true; return; }
    if(!c||c.gone||c.dead||c.burn||c.wetT>1||!c.ai){ const was=st; this.end(); if(PL.pass&&PL.car===c) PL.leave(true,-1); PHONE.note(CON.greb,was==='ride'?'Your ride was cut short. You haven’t been charged.':'Your driver couldn’t make it. You haven’t been charged.'); return; }
    if(PL.dead){ this.cancel(true); return; }
    const S=c.ai&&c.ai.stop; this.rt=(this.rt||0)-dt; if(this.rt<0&&S){ this.rt=1.4; const r=roadPath(c.x,c.z,S.x,S.z); this.left=r?r.len:len2(S.x-c.x,S.z-c.z); this.path=r; this.eta=max(0,this.left/8.5); PHONE.dirty=true; }
    if(st==='come'){ if(c.ai&&c.ai.halt){ this.st='wait'; this.age=0; PHONE.note(CON.greb,`${this.who.name}: I’m here, green car with the leaf. Get in when you’re ready.`); PHONE.dirty=true; }
      else if(this.age>100&&S&&!inView(S.x,c.y,S.z,6)&&!inView(c.x,c.y,c.z,6)){ this.put(c,S); } }                                        // stuck somewhere out of sight: just be there
    else if(st==='wait'){ if(this.age>150){ this.cancel(false,`${this.who.name} waited for you and had to go. You haven’t been charged.`); return; } }
    else if(st==='ride'){ if(PL.car!==c){ this.stopHere(true); return; } if(c.ai&&c.ai.halt) this.arrive(); }
    else if(st==='stopping'){ if(PL.car!==c){ this.pay(this.part,true); return; } if(c.ai&&c.ai.halt&&abs(c.fwd)<.7||this.age>15){ PL.leave(true,-1); sfx.door(c.x,c.y,c.z); this.pay(this.part,true); } }
    else if(st==='skip'){ this.sk+=dt; GFX.fade=this.sk<.5?1-this.sk/.5:min(1,(this.sk-.75)/.6); if(this.sk>=.5&&!this.moved){ this.moved=true; if(!S){ this.st='ride'; GFX.fade=1; c.ai&&(c.ai.halt=true); return; } const h=GAME.hour+(this.eta||60)*.025; if(h>=24){ GAME.hour=h-24; GAME.day++; } else GAME.hour=h; this.put(c,S); CAMR.snap=true; GAME.warm=true; } if(this.sk>1.4){ GFX.fade=1; this.st='ride'; } } },
  // a cab put straight at a stop, facing along the street, stopped there
  put(c,S){ const y=S.e.yaw+(S.g<0?PI:0); c.x=S.x; c.z=S.z; c.y=groundAt(S.x,S.z).y+c.ch; c.setYaw(y); c.vx=c.vy=c.vz=c.wx=c.wy=c.wz=0; c.wake(); const d=c.ai; d.dest=null; Driver.prototype.replan.call(d); d.stop=S; d.halt=true; d.off=0; },
  board(c){ if(c!==this.cab) return false; if(this.st!=='wait'&&this.st!=='come') return true; if(c.speed>1.5){ UI.toast('Wait for it to stop'); return true; } if(c.ai){ c.ai.halt=false; } PL.board(c); this.st='ride'; this.age=0; this.rt=0; this.start=[c.x,c.z]; if(!c.ai||!c.ai.goTo(this.to.x,this.to.z)){ this.cancel(false,`Sorry, ${this.who.name} can’t find a way there. You haven’t been charged.`); return true; } this.total=c.ai.len||this.to.m; this.mark({x:this.to.x,z:this.to.z,y:groundAt(this.to.x,this.to.z).y,c:'greb',ico:'greb',beam:true,route:true,r:4}); PHONE.dirty=true; return true; },
  skip(){ if(this.st!=='ride') return; this.st='skip'; this.sk=0; this.moved=false; PHONE.close(); },
  // you get out before the end: pay for the part you rode
  stopHere(gone){ if(this.st!=='ride') return; const c=this.cab,k=this.total?clamp(1-(this.left??this.total)/this.total,0,1):.5; this.part=max(4,round(this.to.fare*k)); if(gone||!c||!c.ai){ this.pay(this.part,true); return; } c.ai.pullOver(); this.st='stopping'; this.age=0; UI.toast(`${this.who.name} is pulling over`); PHONE.dirty=true; },
  arrive(){ const c=this.cab; PL.leave(true,-1); sfx.door(c.x,c.y,c.z); this.pay(this.to.fare,false); },
  pay(fare,early){ this.paid=fare; this.early=early; PL.pay(-fare,'Greb ride'); STAT.rides=(STAT.rides||0)+1; this.release(); this.st='done'; this.rated=0; PHONE.note(CON.greb,`${early?'You got out early. ':''}You paid ${fmtMoney(fare)}. Thanks for riding with Greb! Rate ${this.who.name} in the app.`); PHONE.dirty=true; },
  cancel(quiet,msg){ if(!this.busy) return; if(PL.pass&&PL.car===this.cab) PL.leave(true,-1); this.end(); if(!quiet) PHONE.note(CON.greb,msg||'Your ride is cancelled. You haven’t been charged.'); },
  // the cab goes back to being ordinary traffic
  release(){ const c=this.cab; this.mark(null); if(c&&!c.gone){ c.fare=null; c.keep=false; if(c.ai){ c.ai.stop=null; c.ai.dest=null; c.ai.halt=false; c.ai.off=0; c.ai.offT=0; } c.traffic=true; if(!TR.cars.includes(c)) TR.cars.push(c); } this.cab=null; },
  end(){ this.release(); if(this.st==='skip') GFX.fade=1; this.st=null; this.to=null; PHONE.dirty=true; } };

// ---- the phone itself
const PHONE={on:false,app:'home',dirty:true,held:false,calm:0,th:{},told:{},clockT:0,tick:0,
  init(){ const r=this.$=el('phone'); this.$v=r.querySelector('.view'); this.$s=r.querySelector('.scr'); this.$clk=r.querySelector('.clk'); this.$note=el('pnote'); this.$badge=el('pbadge');
    r.querySelector('.scrim').addEventListener('click',()=>this.close()); r.querySelector('.hb').addEventListener('click',()=>{ sfx.click(); this.go('home'); });
    this.$v.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(!b||!this.$v.contains(b)) return; if(b.getAttribute('aria-disabled')==='true') return; this.act(b.dataset.act,b.dataset.v,b,e); });
    // a finger on the screen, or a list still gliding: the screen is not rebuilt under it (update), or the list would stop dead and the tap would miss what it was meant for
    const V=this.$v,up=()=>{ if(this.held){ this.held=false; this.calm=.2; } },left=e=>{ if(![...e.touches].some(t=>V.contains(t.target))) up(); };
    V.addEventListener('touchstart',e=>{ this.held=true; for(const k of ['touchend','touchcancel']) e.target.addEventListener(k,left); /* asked of what was touched, not of the screen: when a photo or a list has come in its place meanwhile, its last word would never get here */ },{passive:true});
    V.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch'&&!e.button) this.held=true; }); for(const k of ['pointerup','pointercancel']) addEventListener(k,e=>{ if(e.pointerType!=='touch') up(); }); addEventListener('blur',up);
    V.addEventListener('scroll',()=>{ this.calm=.2; },true);
    // a field you type in keeps every key. A slider only needs the ones that move it: the rest (T, M, Backspace) work as they do on any screen
    this.$v.addEventListener('keydown',e=>{ if(e.target.tagName!=='INPUT') return; if(e.target.type==='range'){ if(/^(Arrow|Home|End|Page|Tab)/.test(e.key)) e.stopPropagation(); return; } if(e.key==='Enter'){ e.preventDefault(); const s=this.$v.querySelector('[data-enter]'); if(s) s.click(); } else if(e.key==='Escape'){ e.preventDefault(); this.close(); } e.stopPropagation(); });
    this.$v.addEventListener('input',e=>{ const t=e.target; const A=APP[this.app]; if(A){ if(A.input) A.input(t.dataset.k,t.value,t); return; } if(t.dataset.k==='q'){ this.q=t.value; this.fill(); } else if(t.dataset.k==='msg'){ const s=this.$v.querySelector('.send'); if(s) s.setAttribute('aria-disabled',String(!t.value.trim())); } else if(t.dataset.k==='cap') this.cap=t.value; });
    this.$note.addEventListener('click',()=>{ if(GAME.state==='play'&&this.noteGo) this.open(); });
    addEventListener('resize',()=>{ if(!this.on) return; this.fit(); const A=APP[this.app]; if(A&&A.size) A.size(this.$v); }); appStyle(); this.reset(); },
  reset(){ if(this.on) this.away(); PL.pass=false; for(const p of [...(this.posts||[]),...(this.mine||[])]) if(p.url&&p.url.startsWith('blob:')) URL.revokeObjectURL(p.url); this.th={}; for(const c of CONTACTS) this.th[c.id]={c,m:c.log.map(([w,t])=>({me:w==='out',t})),un:0,typing:false,last:''}; this.told={}; this.posts=null; this.mine=[]; this.cl=null; this.app='home'; this.wake=0; this.jobT=25; this.idleT=rr(150,260,R); this.heatT=0; this.hurtT=0; RIDE.end(); appReset(); this.badge(); },
  get unread(){ let n=0; for(const k in this.th) n+=this.th[k].un; return n; },
  // the case and the home-screen picture bought at Gecko Gadgets in the twin towers' mall (79m_mall.js), kept in the save (STAT)
  skin(){ const c=PCASE[STAT.pcase|0]||PCASE[0],w=PWALL[STAT.pwall|0]||PWALL[0],s=this.$.style; s.setProperty('--case',c.bg); s.setProperty('--rim',c.rim); if(w.css) s.setProperty('--wall',w.css); else s.removeProperty('--wall'); },
  // the phone at the right size: drawn at 360 by 740, scaled to fit the window, or the whole screen on a small one
  fit(){ const k=min(1.15,(innerHeight-28)/744,(innerWidth*.92)/364); const full=k<.62; setC(this.$,'full',full); this.$.style.setProperty('--pk',full?1:k.toFixed(3)); },
  // while the phone is up it covers the game's own messages, so they come up on its screen instead
  lines(on){ (on?this.$s:el('hud')).append(UI.$feed,this.$note); },
  toggle(){ this.on?this.close():this.open(); },
  open(app){ if(GAME.state!=='play'||PL.dead||GAME.hold) return; const c=PL.car; if(c&&!PL.pass&&c.speed>3){ UI.toast('Pull over first. Eyes on the road.'); return; }
    if(!this.on){ this.on=true; this.$.hidden=false; this.lines(true); this.fit(); this.skin(); INP.fire=INP.aim=false; INP.k={}; try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(_){ } sfx.click(); }
    let fromNote=false; if(!app&&this.noteT>0&&this.noteGo){ app=this.noteGo; fromNote=true; setC(this.$note,'on',false); this.noteT=0; }
    if(app==='thread'){ if(fromNote&&this.noteTh) this.cur=this.noteTh; if(!this.cur) app='msgs'; }
    this.go(app||(RIDE.busy||RIDE.st==='done'&&!RIDE.rated?'greb':this.app==='call'&&!this.cl?'home':this.app)); },
  // put away; from a click or a key the pointer is locked to the game again
  close(){ if(!this.on) return; this.away(); if(GAME.state==='play') INP.grab&&INP.grab(); },
  away(){ if(!this.on) return; this.on=this.held=false; this.calm=0; this.lines(false); this.$.hidden=true; const a=document.activeElement; if(a&&this.$.contains(a)) a.blur(); if(this.cl) this.hang(); },
  back(){ const a=this.app; if(APP[a]){ if(APP[a].back&&APP[a].back()) this.render(); else this.go('home'); } else if(a==='thread') this.go('msgs'); else if(a==='call') this.hang(); else if(a==='post') this.go('shoal'); else if(a==='greb'&&this.fq&&!RIDE.st){ const f=this.fq.from; this.fq=null; this.go(APP[f]?f:'greb'); /* a fare asked for from another app (appCab): back to the page it was on */ } else if(a==='home') this.close(); else this.go('home'); },
  go(app){ this.app=app; if(app==='thread'&&this.cur) { this.cur.un=0; this.badge(); } if(app==='shoal') this.feed(); this.render(); },
  // a text or alert arriving: a banner if you are not already looking at it
  note(c,t,go){ const th=this.th[c.id]; if(th){ th.m.push({me:false,t}); th.last=t; } const looking=this.on&&this.app==='thread'&&this.cur===th; if(th&&!looking) th.un++; this.badge(); psfx.ping();
    if(!looking){ const n=this.$note; n.innerHTML=`${avH(c.col,c.ini)}<div><b>${esc(c.name)}</b><span>${esc(t)}</span></div>`; setC(n,'on',true); this.noteT=4.5; this.noteGo=go||(c.id==='greb'?'greb':'thread'); this.noteTh=th; }
    if(this.on&&(looking||this.app==='msgs'||this.app==='home'||c.id==='greb'&&this.app==='greb')) this.dirty=true; },
  badge(){ const n=this.unread,r=RIDE.busy; setC(this.$badge,'on',n>0||r); setC(this.$badge,'ride',r); setT(this.$badge.querySelector('b'),n?String(n):''); },
  // ---- once a frame while playing
  update(dt){ if(this.noteT>0&&(this.noteT-=dt)<=0) setC(this.$note,'on',false);
    if(this.on&&(PL.dead||GAME.hold||GAME.state!=='play')) this.away();
    this.tick-=dt; if(this.tick<0){ this.tick=4; this.life(4); }
    for(const k in this.th){ const t=this.th[k]; if(t.wait!=null){ t.wait-=dt; if(t.wait<=0){ if(!t.typing){ t.typing=true; t.wait=t.say.length*.03+rr(.9,1.8,R); } else { t.typing=false; t.wait=null; this.note(t.c,t.say); } if(this.on&&this.cur===t&&this.app==='thread') this.dirty=true; } } }
    if(this.cl) this.callStep(dt);
    if(!this.on) return; this.clockT-=dt; if(this.clockT<0){ this.clockT=.5; const t=this.time(); setT(this.$clk,t); if(this.app==='home'){ const w=this.$v.querySelector('.wid .tm'); if(w) setT(w,t); const r=RIDE.busy?this.rideLine():''; if(r!==this.rl){ this.rl=r; this.dirty=true; } } }
    this.calm=max(0,this.calm-dt); if(this.dirty&&!this.held&&!this.calm) this.render(); if(this.app==='greb') this.map(); },
  time(){ const h=floor(GAME.hour),m=floor(GAME.hour%1*60); return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; },
  // the island texting you: jobs as they open, the odd word when you are hurt or wanted, small talk now and then
  life(dt){ if(GAME.state!=='play') return; this.wake+=dt; RIDE.busy!==this.$badge._ride&&(this.$badge._ride=RIDE.busy,this.badge());
    if(this.wake<this.jobT) return;
    if(!STORY.cur) for(const c of CONTACTS){ if(!c.job) continue; const m=STORY.open(c.job)[0]; if(m&&!this.told[m.id]){ this.told[m.id]=1; this.note(c,c.jobText(m),'thread'); return; } }
    if(LAW.heat>=2&&GAME.t>this.heatT){ this.heatT=GAME.t+300; this.note(CON.mags,'Scanner says you’re popular. Lose them first, then call me.'); return; }
    if(PL.hp<30&&!PL.dead&&GAME.t>this.hurtT){ this.hurtT=GAME.t+360; this.note(CON.sunday,'Somebody said you were limping. Bright Star does a good dal. Go and eat something.'); return; }
    this.idleT-=dt; if(this.idleT<0&&!STORY.cur&&!LAW.heat){ this.idleT=rr(200,340,R); const c=pick(CONTACTS.filter(q=>q.idle),R); this.note(c,pick(c.idle,R)); } },
  // ---- screens
  render(){ this.dirty=false; const a=this.app,v=this.$v,A=APP[a]; if(A) this.sub=A.at?A.at():''; const h=A?`<div class="ap ${a}">${A.view()}</div>`:this['v_'+a]?this['v_'+a]():''; if(h===this.html&&v.firstChild) return; this.html=h; setC(this.$s,'dark',a==='home'||a==='call'||a==='greb'&&!RIDE.st&&!this.fq||!!A&&!!(typeof A.dark==='function'?A.dark():A.dark));
    const roll=a==='home'?'.hs,.pages':'.scroll',tops=[...v.querySelectorAll(roll)].map(s=>s.scrollTop),inp=v.querySelector('input'),val=inp?inp.value:'',foc=inp&&document.activeElement===inp;
    v.innerHTML=h; this.held=false; if(a==='greb') this.fill();
    v.querySelectorAll(roll).forEach((s,i)=>{ if(a==='thread'&&!this.keepTop) s.scrollTop=s.scrollHeight; else if(this.last===a+(this.sub||'')&&tops[i]) s.scrollTop=tops[i]; }); this.keepTop=false;
    const ni=v.querySelector('input'); if(ni&&this.last===a+(this.sub||'')&&val){ ni.value=val; if(foc) ni.focus({preventScroll:true}); } this.last=a+(this.sub||'');
    if(a==='shoal') this.pics(); if(a==='greb') this.map(true); if(A&&A.after) A.after(v); },
  v_home(){ const W=SKY.rain>.2?'Rain':WX.fog>.5?'Fog':WX.cloud>.62?'Cloudy':SKY.night>.5?'Clear night':'Sunny',T=round(26+5*max(0,sin((GAME.hour-7)/12*PI))-(SKY.rain>.2?2:0)),n=this.unread;
    const app=(id,name,cls,ico,badge,bg)=>`<button type="button" class="app" data-act="go" data-v="${id}"><i class="${cls}"${bg?` style="background:${bg}"`:''}>${ico}</i>${name}${badge?`<em>${badge}</em>`:''}</button>`;
    const wd=appWidgets(),wn=(RIDE.st&&RIDE.st!=='done'?1:0)+(wd.match(/wid line/g)||[]).length; return `<div class="home${wn?` w${min(2,wn)}`:''}"><div class="hs"><div class="wid"><div class="tm">${this.rl=RIDE.busy?this.rideLine():'',this.time()}</div><p>Day ${GAME.day} · ${W} · ${T}°</p></div>
      ${RIDE.st&&RIDE.st!=='done'?`<button type="button" class="wid" data-act="go" data-v="greb" style="text-align:left;display:flex;gap:12px;align-items:center">${avH(GREB.css,'leaf')}<div><b>Greb</b><p style="margin:0">${esc(this.rideLine())}</p></div></button>`:''}
      ${wd}<div class="pages"><div class="grid">${appGrid(app)}</div></div>
      <div class="dock"><div class="grid">${app('msgs','Messages','ic-msg',PIC.bubble,n)}${app('tel','Phone','ic-tel',PIC.tel.replace('<svg','<svg fill="#fff"'))}${app('shoal','Shoal','ic-shoal',PIC.fish)}${app('greb','Greb','ic-greb',PIC.leaf.replace('<svg','<svg fill="#fff"'))}</div></div></div></div>`; },
  // messages
  v_msgs(){ const rows=Object.values(this.th).sort((a,b)=>(b.un-a.un)||0).map(t=>{ const m=t.m[t.m.length-1]; return `<button type="button" class="rowl" data-act="thread" data-v="${t.c.id}">${avH(t.c.col,t.c.ini)}<div class="tx"><b>${esc(t.c.name)}<small>${t.typing?'typing…':''}</small></b><span>${m?esc((m.me?'You: ':'')+m.t):''}</span></div>${t.un?'<i class="dot"></i>':''}</button>`; }).join('');
    return `<div class="top"><h2>Messages</h2></div><div class="scroll">${rows}</div>`; },
  v_thread(){ const t=this.cur,c=t.c; const b=t.m.map(m=>`<div class="tb${m.me?' me':''}">${esc(m.t)}</div>`).join('')+(t.typing?'<div class="tb typing"><i></i><i></i><i></i></div>':'');
    return `<div class="top"><button type="button" class="back" data-act="back" aria-label="Back">${PIC.back}</button>${avH(c.col,c.ini)}<div class="nm"><b>${esc(c.name)}</b><small>${esc(c.sub)}</small></div><button type="button" class="callb" data-act="call" data-v="${c.id}" aria-label="Call ${esc(c.name)}">${PIC.tel}</button></div>
      <div class="scroll"><div class="msgs"><div class="day">Today</div>${b}</div></div>
      <div class="chips">${c.quick.map(q=>`<button type="button" data-act="say" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <div class="inp"><input data-k="msg" placeholder="Text message" maxlength="160" enterkeyhint="send" autocomplete="off" aria-label="Message to ${esc(c.name)}"><button type="button" class="send" data-act="send" data-enter aria-label="Send" aria-disabled="true">${PIC.up}</button></div>`; },
  send(t){ t=String(t||'').trim(); if(!t) return; const th=this.cur; th.m.push({me:true,t}); psfx.sent(); const c=th.c,k=topicOf(t); let pool=c.re[k]||c.re.any,say=pick(pool,R); if(typeof say==='function') say=say(); if(say===th.last&&pool.length>1){ say=pick(pool.filter(q=>q!==say),R); if(typeof say==='function') say=say(); }
    th.last=say; th.say=say; th.typing=false; th.wait=c.bot?.6:c.slow?rr(3,6,R):rr(.8,1.7,R); const i=this.$v.querySelector('input'); if(i) i.value=''; this.dirty=true; },
  // calls
  v_tel(){ const tab=this.sub||'con';
    const body=tab==='pad'?`<div class="num">${esc(this.dial||'')||'&nbsp;'}</div><div class="pad">${['1','2 ABC','3 DEF','4 GHI','5 JKL','6 MNO','7 PQRS','8 TUV','9 WXYZ','*','0 +','#'].map(k=>{ const [d,l]=k.split(' '); return `<button type="button" data-act="key" data-v="${d}" aria-label="${d}">${d}<small>${l||''}</small></button>`; }).join('')}</div><button type="button" class="dial" data-act="dial" aria-label="Call">${PIC.tel}</button>`
      :CONTACTS.map(c=>`<div class="rowl">${avH(c.col,c.ini)}<div class="tx"><b>${esc(c.name)}</b><span>${esc(c.sub)} · ${c.num}</span></div><button type="button" class="callb" data-act="call" data-v="${c.id}" aria-label="Call ${esc(c.name)}">${PIC.tel}</button></div>`).join('');
    return `<div class="top"><h2>Phone</h2></div><div class="scroll">${body}</div><div class="tabs"><button type="button" class="${tab==='con'?'on':''}" data-act="tab" data-v="con">${PIC.person}Contacts</button><button type="button" class="${tab==='pad'?'on':''}" data-act="tab" data-v="pad">${PIC.keys}Keypad</button></div>`; },
  v_call(){ const k=this.cl; if(!k) return ''; const c=k.c; return `<div class="call">${avH(c.col||'#5b6770',c.ini||'#')}<h3>${esc(c.name)}</h3><p class="st">${this.callSt()}</p><div class="say">${esc(k.said||'')}</div><button type="button" class="hang" data-act="hang" aria-label="End call">${PIC.tel}</button></div>`; },
  callSt(){ const k=this.cl; if(!k) return ''; if(k.st==='ring') return 'calling…'; if(k.st==='end') return 'Call ended'; const s=floor(k.talk||0); return `${floor(s/60)}:${String(s%60).padStart(2,'0')}`; },
  call(c){ if(this.cl) return; const no=typeof c==='string'; if(no){ const n=c.replace(/\D/g,''); c=CONTACTS.find(q=>q.num===n)||(n==='999'?{name:'Emergency',short:'Operator',ini:'999',col:'#b8220c',num:n,pitch:300,call:()=>['Cinder Bay emergency line.','All our operators are busy. Please hold.','Your call is important to us.']}:{name:c||'Unknown',ini:'#',col:'#5b6770',num:n,dead:true}); }
    this.cl={c,st:'ring',t:0,rings:c.dead?0:c.vm?3:1+floor(R()*2),rt:0,lines:null,li:0,lt:0,said:'',talk:0,from:this.app==='call'?'home':this.app}; this.go('call'); if(c.dead){ this.cl.st='talk'; this.cl.lines=['The number you have dialled is not in service.']; this.cl.who='Recording'; psfx.dead(); this.cl.lt=1.1; } },
  callStep(dt){ const k=this.cl; k.t+=dt; const up=()=>{ if(this.on&&this.app==='call'){ const s=this.$v.querySelector('.st'); if(s) setT(s,this.callSt()); } };
    if(k.st==='ring'){ k.rt-=dt; if(k.rt<=0){ if(k.rings-->0){ psfx.ring(); k.rt=3; } else { k.st='talk'; k.lines=k.c.call(); k.lt=.3; this.dirty=true; } } }
    else if(k.st==='talk'){ k.talk+=dt; k.lt-=dt; if(k.lt<=0){ if(k.li<k.lines.length){ const s=k.lines[k.li++],d=1.4+s.length*.055; UI.say(k.who||k.c.short||k.c.name,s,d*1000); if(!k.who) psfx.babble(k.c.pitch||220,min(40,round(s.length/3.2))); k.said=s; k.lt=d+.2; if(this.on&&this.app==='call'){ const e=this.$v.querySelector('.say'); if(e) e.textContent=s; } } else { if(k.c.vm) psfx.hiss(); this.hang(true); } } }
    else if(k.st==='end'){ k.lt-=dt; if(k.lt<=0){ const f=k.from; this.cl=null; if(this.on&&this.app==='call') this.go(f==='call'?'home':f); } } up(); },
  hang(){ const k=this.cl; if(!k) return; if(k.st!=='end'){ UI.hush(); k.st='end'; k.lt=1.1; sfx.click(); } if(!this.on){ this.cl=null; return; } this.dirty=true; },
  // Shoal
  feed(){ if(!this.posts){ this.posts=SH_POSTS(); this.posts.forEach(p=>{ p.liked=false; }); } },
  v_shoal(){ const P=[...this.mine,...this.posts];
    const post=(p,i)=>{ const [h,col,ini]=SH_ACC[p.by]; const cap=esc(p.cap).replace(/#[\w]+/g,m=>`<span class="tag">${m}</span>`),likes=p.likes+(p.liked?1:0);
      return `<article class="post"><header>${avH(col,ini)}<div><b>${h}</b><small>${esc(p.where)}</small></div></header><div class="pic" data-act="pic" data-v="${i}">${p.url?`<img src="${p.url}" alt="${esc(p.where)}, photo by ${h}">`:'<div class="wait"></div>'}<svg class="big" viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.4 3.3 4.2 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg></div>
        <div class="acts"><button type="button" class="lk${p.liked?' on':''}" data-act="like" data-v="${i}" aria-label="Like">${PIC.heart}</button><button type="button" aria-label="Comment">${PIC.talk}</button><button type="button" aria-label="Share">${PIC.send}</button><button type="button" class="sv${p.saved?' on':''}" data-act="save" data-v="${i}" aria-label="Save">${PIC.mark}</button></div>
        <p><b>${likes.toLocaleString('en-US')} like${likes===1?'':'s'}</b></p><p><b>${h}</b> ${cap}</p>${p.com?`<p class="meta">View all ${p.com} comments</p>`:''}<p class="meta">${esc(p.ago)}</p></article>`; };
    return `<div class="sh-top"><div class="logo"><i class="ic-shoal">${PIC.fish}</i>Shoal</div><button type="button" class="ico" data-act="snap" aria-label="Take a photo and post it">${PIC.plus}</button></div>
      <div class="scroll">${P.map(post).join('')}<div class="end"><b>You’re all caught up</b>You’ve seen all new posts from the last 3 days.</div></div>`; },
  // photos for the feed, one a frame, in the order they appear
  pics(){ const P=[...this.mine,...this.posts]; for(const p of P){ if(p.url||p.asked) continue; p.asked=true; const fin=c=>{ if(!c){ p.asked=false; return; } c.toBlob(b=>{ if(!b) return; p.url=URL.createObjectURL(b); if(this.on&&this.app==='shoal'){ const i=P.indexOf(p),el_=this.$v.querySelectorAll('.pic')[i]; if(el_){ const w=el_.querySelector('.wait'); if(w) w.outerHTML=`<img src="${p.url}" alt="">`; } } },'image/jpeg',.86); };
      if(p.ad) fin(grebAd()); else SNAP.take(SHOTS[p.shot],fin); } },
  like(i,dbl){ const P=[...this.mine,...this.posts],p=P[i]; if(!p) return; if(dbl&&p.liked){ this.heart(i); return; } p.liked=dbl?true:!p.liked; if(p.liked){ psfx.pop(); if(dbl) this.heart(i); } const art=this.$v.querySelectorAll('.post')[i]; if(art){ setC(art.querySelector('.lk'),'on',p.liked); const n=p.likes+(p.liked?1:0); art.querySelector('p b').textContent=`${n.toLocaleString('en-US')} like${n===1?'':'s'}`; } },
  heart(i){ const h=this.$v.querySelectorAll('.pic .big')[i]; if(h){ h.classList.remove('on'); void h.getBoundingClientRect(); h.classList.add('on'); } },
  // your own picture: what the game is showing right now, without the phone in front of it
  snap(){ this.$.style.visibility='hidden'; SNAP.take({cam:[CAM.x,CAM.y,CAM.z],tgt:[CAM.tx,CAM.ty,CAM.tz],fov:CAM.fov/D2R,clear:false},c=>{ this.$.style.visibility=''; if(!c) return; psfx.shut(); this.shot=c; this.cap=''; this.go('post'); const f=this.$v.querySelector('.shot'); if(f) f.classList.add('on'); }); },
  v_post(){ const u=this.shot?this.shot.toDataURL('image/jpeg',.85):''; this.shotURL=u; const where=districtAt(PL.x,PL.z),ideas=['New in town.','Not bad for a Tuesday.',`Somewhere in ${where}.`,'Golden hour, sort of.'];
    return `<div class="shot"></div><div class="top"><button type="button" class="back" data-act="back" aria-label="Back">${PIC.back}</button><div class="nm"><b>New post</b><small>${esc(where)}</small></div></div>
      <div class="scroll"><div class="newp"><div class="pic"><img src="${u}" alt="Your photo"></div><div class="inp" style="margin:0"><input data-k="cap" placeholder="Write a caption…" maxlength="120" autocomplete="off" aria-label="Caption"></div>
      <div class="chips" style="padding:0">${ideas.map(q=>`<button type="button" data-act="capi" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div><button type="button" class="btn" data-act="share" data-enter>Share</button></div></div>`; },
  share(){ const cap=(this.cap||'').trim()||'New in town.',p={by:'me',where:districtAt(PL.x,PL.z),cap,likes:0,com:0,ago:'Just now',url:this.shotURL,liked:false,mine:true,t0:GAME.t}; this.mine.unshift(p); this.shot=null; this.go('shoal'); psfx.sent();
    // the island likes it, slowly
    const who=['kettle.kid','auntie.sunday','gullwatcher','lantern.st.eats','spires.runner','mags.tows','brightstar.mamak'];
    let n=0; const tick=()=>{ if(!this.mine.includes(p)||n>=7) return; n++; p.likes+=1+floor(R()*(n<3?3:9)); if(this.on&&this.app==='shoal') this.dirty=true; if(n===2||n===5){ const w=pick(who,R); if(w==='auntie.sunday'&&!p.said){ p.said=1; p.com++; this.note(CON.sunday,'I saw your photo. You look thin.','shoal'); } else this.banner(SH_ACC.me[1],'fish','Shoal',`${w} liked your photo.`,'shoal'); } setTimeout(tick,rr(5000,14000,R)); }; setTimeout(tick,3000); },
  banner(col,ini,name,t,go){ const n=this.$note; n.innerHTML=`${avH(go==='shoal'?'#3a7bd5':col,ini)}<div><b>${esc(name)}</b><span>${esc(t)}</span></div>`; setC(n,'on',true); this.noteT=4; this.noteGo=go; psfx.ping(); },
  // Greb
  rideLine(){ const R_=RIDE,w=R_.who; switch(R_.st){ case 'find': return 'Finding you a driver…'; case 'come': return `${w.name} is ${R_.eta<45?'almost here':`${max(1,round(R_.eta/60))} min away`}`; case 'wait': return `${w.name} is here. Get in when you’re ready.`; case 'ride': case 'skip': return `On the way to ${R_.to.name}`; case 'stopping': return 'Pulling over…'; default: return ''; } },
  v_greb(){ const R_=RIDE,st=R_.st; this.sub=st||(this.fq?'q':'');
    if(!st&&!this.fq){ return `<div class="greb"><div class="f-head"><div class="logo">${PIC.leaf}Greb</div><h3>Where to?</h3><div class="srch">${PIC.search}<input data-k="q" placeholder="Search places" autocomplete="off" aria-label="Search places" value="${esc(this.q||'')}"></div></div><div class="scroll fl"></div></div>`; }
    const q=st?R_.to:this.fq,w=R_.who,km=(q.m/1000).toFixed(1); let card='';
    if(!st){ const why=RIDE.why(),poor=PL.cash<q.fare; card=`<div><h3>To ${esc(q.name)}</h3><div class="sub">${esc(q.sub)} · ${km} km · about ${q.min} min</div></div>
      <div class="opt">${PIC.car}<div class="tx"><b>Greb Taxi</b><small>Green car · 4 seats · ${q.walk>30?`pickup at the street, ${round(q.walk/5)*5} m away`:'pickup in about 2 min'}</small></div><div class="fare">${fmtMoney(q.fare)}</div></div>
      ${why||poor?`<div class="sub" style="color:#b8220c">${esc(why||`You need ${fmtMoney(q.fare)}. You have ${fmtMoney(PL.cash)}.`)}</div>`:''}<button type="button" class="btn g" data-act="book"${why||poor?' aria-disabled="true"':''}>Book Greb · ${fmtMoney(q.fare)}</button>`; }
    else if(st==='find') card=`<div style="text-align:center"><div class="spin"></div><h3>Finding you a driver…</h3><div class="sub">To ${esc(q.name)} · ${fmtMoney(q.fare)}</div></div><button type="button" class="btn ghost" data-act="cancel">Cancel</button>`;
    else if(st==='done') card=`<div style="text-align:center"><div class="sub">${R_.early?'You got out early':'You’ve arrived'}</div><div class="tot">${fmtMoney(R_.paid)}</div><div class="sub">Paid · ${esc(q.name)}</div></div>
      <div class="drv">${avH('#4d5b63',w.name.split(' ').map(s=>s[0]).join(''))}<div class="tx"><b>How was ${esc(w.name)}?</b><small>Greb Taxi · ${w.plate}</small></div></div>
      <div class="stars">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=R_.rated?'on':''}" data-act="rate" data-v="${i}" aria-label="${i} star${i>1?'s':''}">${PIC.star}</button>`).join('')}</div><button type="button" class="btn g" data-act="done">Done</button>`;
    else { const drv=`<div class="drv">${avH('#4d5b63',w.name.split(' ').map(s=>s[0]).join(''))}<div class="tx"><b>${esc(w.name)} · ★ ${w.rate}</b><small>Green Greb Taxi</small><br><span class="plate">${w.plate}</span></div><button type="button" class="callb" data-act="calld" aria-label="Call ${esc(w.name)}">${PIC.tel}</button></div>`;
      if(st==='come'||st==='wait') card=`<div><h3>${esc(this.rideLine())}</h3><div class="sub">${st==='wait'?(INP.touch?'Tap the car button next to it to get in.':'Look for the green car with the leaf. Get in with F.'):`Pick up near you · to ${esc(q.name)} · ${fmtMoney(q.fare)}`}</div></div>${drv}<button type="button" class="btn ghost" data-act="cancel">Cancel ride</button>`;
      else if(st==='stopping') card=`<div><h3>Pulling over…</h3><div class="sub">You’ll pay ${fmtMoney(R_.part||0)} for the part you rode.</div></div>${drv}`;
      else card=`<div><h3>On the way to ${esc(q.name)}</h3><div class="sub">${R_.eta<40?'Almost there':`About ${max(1,round(R_.eta/60))} min`} · ${fmtMoney(q.fare)}</div></div>${drv}<div class="two"><button type="button" class="btn ghost" data-act="stop">Stop here</button><button type="button" class="btn g" data-act="skip">Skip the ride</button></div>`; }
    return `<div class="greb"><div class="fmap"><canvas></canvas>${!st?`<button type="button" class="back" data-act="back" aria-label="Back">${PIC.back}</button>`:''}</div><div class="card">${card}</div></div>`; },
  // the list of places, filtered by what you type
  fill(){ const L=this.$v.querySelector('.fl'); if(!L) return; const q=(this.q||'').toLowerCase().trim(),P=this.pl||(this.pl=RIDE.places()),f=P.filter(p=>!q||(p.name+' '+p.sub).toLowerCase().includes(q)),sv=f.filter(p=>p.save),rest=f.filter(p=>!p.save).sort((a,b)=>a.name.localeCompare(b.name)||a.m-b.m);
    const row=p=>`<button type="button" class="plc" data-act="dest" data-v="${P.indexOf(p)}"><i class="pin">${p.k==='home'?PIC.home:PIC.pin}</i><div class="tx"><b>${esc(p.name)}</b><small>${esc(p.sub)} · ${(p.m/1000).toFixed(1)} km</small></div><span class="fare">${fmtMoney(p.fare)}</span></button>`;
    L.innerHTML=(sv.length?`<div class="sec">Saved</div>${sv.map(row).join('')}`:'')+(rest.length?`<div class="sec">Places</div>${rest.map(row).join('')}`:'')+(f.length?'':'<div class="end">No places match that.</div>'); },
  // the little map behind a booking: north up, fitted round you, the cab and where you are going
  map(fresh){ const cv=this.$v.querySelector('.fmap canvas'); if(!cv||!MAP.img) return; const W=cv.clientWidth,H=cv.clientHeight; if(!W||!H) return; const d=min(2,devicePixelRatio||1); if(cv.width!==round(W*d)||cv.height!==round(H*d)){ cv.width=round(W*d); cv.height=round(H*d); }
    const R_=RIDE,st=R_.st,q=st?R_.to:this.fq; if(!q) return; const c=R_.cab,me=[PL.x,PL.z],pts=[me,[q.x,q.z]],route=st==='done'?null:st?R_.path:q.route; if(c) pts.push([c.x,c.z]); if(route&&route.length<400) for(const p of route) pts.push(p);
    let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9; for(const p of pts){ x0=min(x0,p[0]); x1=max(x1,p[0]); z0=min(z0,p[1]); z1=max(z1,p[1]); } // room for the status bar above and the card's rounded top below
    const pt=min(56,H*.3),pb=min(36,H*.16),aw=W-44,ah=max(30,H-pt-pb),k=min(aw/max(x1-x0,140),ah/max(z1-z0,140))*d,cx=(x0+x1)/2,cz=(z0+z1)/2,ox=(22+aw/2)*d,oy=(pt+ah/2)*d;
    const g=cv.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.fillStyle='#68a8a3'; g.fillRect(0,0,cv.width,cv.height); g.setTransform(k,0,0,k,ox-cx*k,oy-cz*k); g.imageSmoothingQuality='high';
    const vx0=clamp(cx-ox/k,-HALF,HALF),vx1=clamp(cx+(cv.width-ox)/k,-HALF,HALF),vz0=clamp(cz-oy/k,ZMIN,HALF),vz1=clamp(cz+(cv.height-oy)/k,ZMIN,HALF),Q=MAP.q; if(vx1>vx0&&vz1>vz0) g.drawImage(MAP.img,(vx0+HALF)*Q,(vz0-ZMIN)*Q,(vx1-vx0)*Q,(vz1-vz0)*Q,vx0,vz0,vx1-vx0,vz1-vz0);
    const P=(x,z)=>[ox+(x-cx)*k,oy+(z-cz)*k]; g.setTransform(1,0,0,1,0,0); g.lineJoin='round'; g.lineCap='round';
    if(route&&route.length>1){ for(const [col,w] of [['#ffffff',9],['#14a44f',5.5]]){ g.strokeStyle=col; g.lineWidth=w*d; g.beginPath(); route.forEach((p,i)=>{ const s=P(p[0],p[1]); i?g.lineTo(...s):g.moveTo(...s); }); g.stroke(); } }
    const dot=(x,z,r,f,s)=>{ const [X,Y]=P(x,z); g.beginPath(); g.arc(X,Y,r*d,0,TAU); g.fillStyle=f; g.fill(); if(s){ g.lineWidth=3*d; g.strokeStyle=s; g.stroke(); } return [X,Y]; };
    { const [X,Y]=P(q.x,q.z); g.save(); g.translate(X,Y); g.scale(d,d); g.fillStyle='#10262a'; g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-3,-6,-11,-11,-11,-19); g.arc(0,-19,11,PI,0); g.bezierCurveTo(11,-11,3,-6,0,0); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(0,-19,4.2,0,TAU); g.fill(); g.restore(); }
    dot(me[0],me[1],9,'#2f7cf6','#fff');
    if(c&&!c.gone){ const [X,Y]=dot(c.x,c.z,12,'#14a44f','#fff'); fernLeaf(g,X,Y,15*d,'#fff'); } },
  // ---- taps
  act(a,v,b,e){ this.calm=0; const P=()=>[...this.mine,...(this.posts||[])];
    const A=APP[this.app]; if(A&&a!=='go'&&a!=='back'){ if(A.act) A.act(a,v,b,e); return; }
    switch(a){
      case 'go': sfx.click(); if(APP[v]&&APP[v].open) APP[v].open(); if(v==='greb'){ this.fq=null; this.q=''; this.pl=null; } if(v==='tel') this.sub='con'; this.go(v); if(v==='greb'&&!RIDE.st) this.fill(); break;
      case 'back': sfx.click(); this.back(); if(this.app==='greb'&&!RIDE.st) this.fill(); break;
      case 'thread': sfx.click(); this.cur=this.th[v]; this.go('thread'); break;
      case 'say': this.send(v); break;
      case 'send': { const i=this.$v.querySelector('input[data-k=msg]'); this.send(i&&i.value); break; }
      case 'call': sfx.click(); this.call(CON[v]||CONTACTS.find(c=>c.id===v)); break;
      case 'hang': this.hang(); break;
      case 'tab': sfx.click(); this.sub=v; this.render(); break;
      case 'key': { psfx.key(v==='*'?10:v==='#'?11:+v); this.dial=((this.dial||'')+v).slice(0,12); const n=this.$v.querySelector('.num'); if(n) n.textContent=this.dial; break; }
      case 'dial': if(this.dial){ const n=this.dial; this.dial=''; this.call(n); } break;
      case 'pic': { const now=performance.now(); if(this.lastPic===v&&now-this.lastT<340){ this.like(+v,true); this.lastPic=null; } else { this.lastPic=v; this.lastT=now; } const p=P()[+v]; if(p&&p.ad&&!(this.lastPic===null)) { this.adT=setTimeout(()=>{ if(this.lastPic===v){ this.lastPic=null; this.act('go','greb'); } },360); } break; }
      case 'like': this.like(+v,false); break;
      case 'save': { const p=P()[+v]; if(p){ p.saved=!p.saved; setC(b,'on',p.saved); sfx.click(); } break; }
      case 'snap': this.snap(); break;
      case 'capi': { const i=this.$v.querySelector('input[data-k=cap]'); if(i){ i.value=v; this.cap=v; } break; }
      case 'share': this.share(); break;
      case 'dest': { sfx.click(); const p=(this.pl||[])[+v]; if(!p) break; this.fq=RIDE.quote(p); this.go('greb'); break; }
      case 'book': { const w=RIDE.book(this.fq); if(w){ sfx.dry(); UI.toast(w); break; } sfx.pickup(); this.fq=null; this.badge(); this.go('greb'); break; }
      case 'cancel': RIDE.cancel(true); sfx.click(); this.fq=null; this.badge(); this.go('greb'); this.fill(); break;
      case 'stop': RIDE.stopHere(false); this.go('greb'); break;
      case 'skip': RIDE.skip(); break;
      case 'calld': { const w=RIDE.who; this.call({name:w.name,short:w.name,ini:w.name.split(' ').map(s=>s[0]).join(''),col:'#4d5b63',pitch:250,call:()=>RIDE.st==='wait'?['Hello? I’m here already, the green car. Take your time.']:['Hello! Yes, I’m coming, the traffic is moving.','See you soon!']}); break; }
      case 'rate': RIDE.rated=+v; psfx.pop(); this.render(); break;
      case 'done': sfx.click(); RIDE.st=null; this.fq=null; this.pl=null; this.badge(); this.go('greb'); this.fill(); break;
    } } };
