// ============================================================ phone apps: Explore, Passport (see 91a_apps.js for what an app is made of)
// EXPLORE   the guide to the whole map. The list is put together once from the game's own data: the big places (HER_MAP), the street corners with
//           something going on (FES, SCN), the story's places (POI) and every shop door (DOORS), the small shops grouped by kind with the nearest one first.
//           Hours are asked of the same functions that open the doors, so they can't go stale. Only the words about a place are written here (EXP_T).
// PASSPORT  an ink stamp for each thing you finish. Rooms and scenes call appDid(id) when something is done: herMark's ids (once a day), and a few
//           'do_…', 'eat_…' and 'my_…' ids of our own where herMark says nothing or only speaks up when the thing is sold.
// In the save: explore {v:'mosque hawker …'} (where you have been), passport {s:{batik:3,…} (the day of each stamp), p:[pages already paid]}

// ---------------------------------------------------------------- Explore: the words. key: [kinds, what it is, what you can do there]
// kinds: f food, c culture, o outdoors, s shops, u useful. A key is a venue, a POI, a corner's map mark, or v:<kind of shop>
// A thing to do that has hours of its own is a pair [words, when]: 'any' any time, 'in' only while the shop inside is open, the id of a stamp in the Passport
// (which knows the hours, the rain and the days), or a function that gives the hours
const EXP_T={
  convention:['cf','A big hall by the lake where six states and peoples each have a stand, with a stage in the middle.',['Eat your way round the stands','Weave a pouch, spin a top, try the blowpipe','Join the joget, a lively dance, or drum along at the stage']],
  resort:['cf','A curved hotel on the lake shore. You can walk in even if you are not staying.',['Make your own plate of nasi lemak, coconut rice, at breakfast','Soak in the plunge pool','Try a glass of jamu, the herbal drink']],
  roundtower:['c','A round office tower that looks like a stack of drums.',['Strike the great drum in the lobby','Make noises for a film in the sound studio','Choose a roof for the architects’ model']],
  ovaltower:['cf','An oval tower of glass with a proper canteen half way up.',[['Pull a glass of teh tarik, frothy milk tea, in the canteen','tarik'],'Play carrom there, a board game of flicks',['Flip a roti canai, a thin flatbread, in the restaurant at the top','roti'],'Take calls with a headset on']],
  mosque:['c','The mosque by the bay, with a blue dome. Visitors are welcome outside prayer. Cover up and leave your shoes at the door.',['Borrow a robe or a scarf','Walk through the quiet prayer hall','Read about the star patterns']],
  cntemple:['c','A Chinese temple with red pillars, lanterns and incense coils. Visitors are welcome.',['See the courtyard and the great drum','Pour yourself some tea']],
  hindutemple:['c','A Hindu temple with a tall painted gate tower. Shoes off, and voices low.',['Look up at the gate tower','Help draw the kolam, the rice-flour pattern at the door']],
  kampung:['c','A wooden village house on stilts. The family will ask if you have eaten.',['Play congkak, a game with shells, with Nenek or Alya',['Help pound the sambal, the chilli paste','sambal'],'Help mend a net','Try on clothes from the old chest']],
  kopitiam:['f','An old corner coffee shop with marble tables. Kopi is coffee, tiam is shop.',['Order kopi, kaya toast and eggs',['Eat noodles from Mr Hock’s cart',()=>[kamNoodleH]],'Try the abacus or a game of chess','Sit in on mahjong upstairs']],
  craftmarket:['cs','A hall of makers. Everyone lets you have a go.',['Stamp and dye a batik cloth','Weave a strip of songket, silk with gold thread','Beat a pewter bowl','Build a wau, the big paper kite']],
  culture:['c','The house for music, dance and shadow plays.',['Work the shadow puppets','Play the gamelan, the bronze gongs and keys','Join the joget, a lively dance','Take a lesson in silat, the Malay art of self-defence','Try on a costume']],
  skydeck:['c','The bridge between the Twin Towers, high over the city. Take the lift from inside the mall.',['Look out over the whole bay','Have your picture taken']],
  clanhouse:['c','A family association’s hall, all carved beams and red lanterns.',['Write good luck with the big brush','Trace the family’s voyage on the map','Help light the lanterns']],
  peranakan:['cf','A blue mansion full of tiles, beads and good cooking.',['Cook a pot of laksa','Bead a slipper upstairs','Lay the long table']],
  clanjetty:['c','Wooden houses on stilts over the sea, all one family.',['Have tea with Grandmother','Mend a net, or try a dried shrimp','Walk the planks to the end']],
  hawker:['f','Nine food stalls under one roof. Save a table with tissues, then order.',['Order char kuey teow, laksa, nasi kandar and more',['Take a turn at the wok','wok'],['Build your own ABC, the mixed ice bowl','abc']]],
  wetmarket:['sf','The early market: fish, fruit, coconuts and one very well-fed cat.',['Choose a ripe jackfruit','Grate a coconut and squeeze it','Weigh things on the dacing, the old hand scale']],
  townhall:['c','The clock tower and the town museum below it.',['Pan for tin','Tap a rubber tree','Go up and wind the tower clock']],
  bananaleaf:['f','Rice and curries served on a banana leaf, eaten with your hand.',['Eat a banana leaf meal, and learn how to fold the leaf','Learn to spread a tosai, a thin crisp pancake',['String a flower garland upstairs','garland']]],
  bazaar:['sc','An arcade of saris, bangles, sweets and flowers.',['Have henna drawn on your hand','Haggle, politely','Play the dholak, the two-headed drum','Fill a box of sweets']],
  railway:['uc','The island’s station. The little green railcar goes up to the tea hills.',['Take the hill train','Work the signal levers','Help with left luggage']],
  ferryterm:['u','The old ferry terminal on the quay. The boats still run by hand signals.',['Take the boat to the city side','Learn a knot from the bosun','Try the lifejacket drill']],
  ricemill:['c','A working mill where the padi from the fields becomes rice.',['Run the mill','Winnow a tray of padi','Weave a ketupat, a little rice case, out of palm leaf']],
  commhall:['c','The village hall. There is nearly always a wedding coming up.',['Play badminton','Stir the big pot for the feast',['Sit in the row for dikir barat, singing with claps','dikir'],'Play bottle-cap draughts']],
  palace:['c','An old palace built of timber, without a single nail.',['Learn the greeting of the court','Carve a leaf panel','Play the rebab, a fiddle, or the serunai, a reed pipe',['Spin a gasing, a big top, in the yard','gasing']]],
  surau:['c','A small wooden prayer house by the fields. Visitors are welcome. Shoes off at the steps.',['Read about the building','Help serve a bowl of porridge']],
  kerissmith:['c','A forge for blades, and a bench for silver.',['Forge a blade with the smith','Clean an old keris and find its pattern','Tap a leaf pattern on a silver bowl']],
  teafactory:['cs','Tea from leaf to tin, in one long green building that smells wonderful.',['Make a batch of tea','Taste three cups and name them','Pack your own tin']],
  teahouse:['f','A tea house over the hills. Bring a jacket.',['Order scones and tea','Try the tasting flight','Play the piano']],
  strawberry:['of','A cool hill farm with rows of strawberries under cover.',['Pick strawberries','Make jam','Have a strawberry shake']],
  hillhalt:['u','The little station at the top of the hill line, with orchids.',['Take the train back down','Drive the model railcar','Mist the orchids']],
  longhouse:['c','One long house, many families, one long shared porch called the ruai.',['Learn a tune on the sape, a long wooden lute','Try the blowpipe','Dance between the bamboo poles','Tie a pua kumbu, the woven cloth']],
  cavetemple:['co','A Hindu temple in a cave, up a hundred painted steps. Mind the monkeys.',['Climb the steps with Muthu','See the light fall in from the roof of the cave']],
  orangasli:['c','The Orang Asli are the first people of the forest. Here they show their crafts.',['Weave with pandan leaf','Play the bamboo stamping tubes','Learn five plants']],
  ranger:['oc','The rangers look after the forest. They can always use another pair of eyes.',['Count the hornbills','Sort the camera pictures','Pot up a sapling']],
  keropok:['fs','Fish crackers, made the slow way. You can smell it from the road.',['Make a whole batch of crackers','Try a hot lekor, a fish sausage, from the pot']],
  boatyard:['c','Wooden boats, built by eye and without a plan.',['Bend a plank over the coals','Paint the bow','Finish a model boat and sail it']],
  turtle:['oc','A hatchery that keeps turtle eggs safe until they are ready for the sea.',[['Let the hatchlings go at dusk','turtle'],'Feed the young turtles','Adopt a turtle']],
  kelong:['co','A fishing house on poles, out in the sea.',['Lift the big net at night','Fish with a rod','Cook what you caught, and sleep over']],
  mall:['s','The shopping mall under the Twin Towers. The lift to the sky bridge is inside.',['Look round the shops','Use the cash machine','Take the lift to the sky bridge']],
  lake:['o','The park and lake in front of the Twin Towers, with fountains.',['Walk round the water','Rest on a bench']],
  mamak:['f','The corner mamak, an Indian Muslim eating place. It never closes.',['Sit down and raise your hand to order','Eat roti canai, a flatbread, or nasi lemak, coconut rice','Drink teh tarik, frothy milk tea','Watch the dough fly']],
  plaza:['o','The square in the middle of The Spires.',['Watch the city go by']],
  vane:['c','The tallest office tower in the city, and the proudest.',['Take the lift up','Study the model of the bay in the lobby']],
  hotel:['c','A big old seaside hotel with lilies in the lobby.',['Sign the guest book','See the rooms upstairs']],
  church:['c','An old church by the sea. The bell can be heard all over Saltmarket.',['Sit for a while','Hear the organ']],
  park:['o','The green heart of Millrow. Good for doing nothing.',['Walk under the trees']],
  market:['o','Rows of empty stalls and lamps behind the beach. Nothing is sold here. For snacks and games in the evening, go to the Night market in Old Quay.',['Walk between the stalls']],
  beach:['o','The long city beach, with huts and jetties.',['Swim in the sea','Walk out on the pier','Watch the sun go down']],
  ferry:['o','An old harbour dock on the inner shore. No boats take passengers here now. For Hornbill Island, go to the Island ferry landing.',['Walk out over the water']],
  noodle:['f','Auntie Sunday’s noodle bar. Hot soup, stools at the counter.',['Eat a bowl of noodles','Watch them being pulled upstairs']],
  radio:['c','The city’s own radio station, up all night.',['Play the jukebox','Listen to a record in the library upstairs']],
  fes_food:['f','A row of street stalls on Lantern Street. Each one has its own hours.',['Eat satay, cendol, apam balik and more','Try durian, if you dare']],
  fes_lion:['c','The lion dance troupe practises in the street, with drums.',['Play the drum for the lion','Hold up the greens for it to catch']],
  fes_ball:['o','A court for sepak takraw: volleyball with your feet and a rattan ball.',['Join a game']],
  fes_kite:['o','Pak Long flies his moon kite here when it is dry.',['Fly the wau yourself']],
  fes_batik:['co','A painter works on long cloths under the trees when it is dry.',['Sit down and paint a cloth']],
  trv_quay:['u','Where the little ferry leaves for Hornbill Island, all day and all night.',['Take the ferry to Hornbill Island']],
  scn_mural:['o','Old walls painted with people you can stand next to.',['Pose for a photo at the wall','Find them all over Old Quay']],
  scn_beca:['oc','Trishaws covered in flowers and lights.',[['Pedal a trishaw round the old town','beca'],['Listen to the buskers',()=>pasFolk('beca','Kak Sofi','Uncle Ah Hock')]]],
  scn_market:['fo','A night market: snacks, games and noise.',['Eat your way down the row','Knock down the cans']],
  scn_fest:['c','Four families keep open house on one corner. Everyone is invited.',['Visit all four open houses','Help each family get ready']],
  scn_fields:['o','Green rice fields, worked by hand in the cool of the day.',[['Plant a row of rice','plant'],['Cut the ripe padi, the rice in the field','reap'],['Wash the buffalo','any']]],
  scn_games:['o','Where the village children play the old games.',[['Play batu seremban, the five stones','stones'],['Win the upih race on a palm-leaf sledge','upih']]],
  scn_tea:['of','Tea bushes over the hills, right up in the clouds.',[['Pick tea with the pickers','tea'],['Look out over the hills','any']]],
  scn_fruit:['of','Fruit on a table and a tin for the money. Nobody watches.',[['Take some fruit and pay the tin',()=>expSpan(expClockAsk(scfFrOpen))]]],
  scn_scw_trail:['o','Rope bridges through the tree tops, with five posts to find.',['Get your trail card signed at every post','Watch the birds on the fig tree']],
  scn_scw_cove:['of','Boats come in at first light. At night there is a fire on the sand.',[['Help haul in the net','haul'],['Bid at the whispered fish auction','auction'],['Grill a fish at the fire','grill']]],
  scn_scw_mang:['o','A walkway through the mangroves, where the sea meets the trees.',[['Plant a mangrove sapling','sapling'],['See the fireflies blink together after dark','firefly']]],
  clinic:['u','Doctors, day and night.',['Get patched up']],
  garage:['u','Workshops for your car.',['Repair, respray or tune your car']],
  carwash:['u','A quick wash for a dirty car.',['Drive through the wash']],
  gunshop:['s','Fishing tackle in front, other things behind the counter.',[['Buy weapons, ammunition and a padded vest at the door','any'],['Buy bait and tackle inside','in'],['Practise on the range upstairs','in']]],
  'v:cafe':['f','Coffee, cake and a window seat.',['Order something at the counter']],
  'v:restaurant':['f','Proper dinners, with tablecloths.',['Sit down and order']],
  'v:diner':['f','Plain hot food, early till late.',['Order from the griddle','Pick a song']],
  'v:bakery':['f','Warm bread from early morning.',['Buy something fresh']],
  'v:pizza':['f','Stone-oven pizza.',['Buy a slice']],
  'v:bar':['f','A drink, a dartboard, somebody telling a long story.',['Order a drink','Throw some darts']],
  'v:club':['c','Loud, dark and late.',['Dance']],
  'v:secondhand':['s','Old things looking for a new home.',['Rummage through the crate','Wind the gramophone']],
  'v:records':['s','Racks of records, and somewhere to listen.',['Flick through the records','Listen to one']],
  'v:books':['s','New books, old books and a cat.',['Browse the shelves','Stroke the cat']],
  'v:lanterns':['s','Paper lanterns in every colour.',['Fold a paper crane']],
  'v:candles':['s','Candles, mostly.',['Smell them all']],
  'v:clocks':['s','Dozens of clocks. No two agree.',['Wind the longcase clock']],
  'v:pianos':['s','Pianos to buy, and to try.',['Play something']],
  'v:pottery':['sc','A potter’s studio with a spare wheel.',['Try the wheel']],
  'v:museum':['c','A whole museum about buttons.',['Guess the buttons in the jar','Turn the handle of the press']],
  'v:library':['c','Quiet rooms full of books.',['Browse the shelves','Return a book']],
  'v:grocer':['s','Fruit, pickles and everyday things.',['Buy food for later','Try a pickle']],
  'v:fishmonger':['s','Today’s catch on ice.',['Weigh a fish']],
  'v:tailor':['s','Clothes made to fit.',['Feel the cloth','Try the fitting room']],
  'v:shoes':['s','Shoes that get noticed.',['Measure your feet']],
  'v:umbrellas':['s','They mend umbrellas here. They take it seriously.',['Open one indoors']],
  'v:knives':['s','Kitchen knives, and a wheel to sharpen yours.',['Have something sharpened']],
  'v:rope':['s','Rope, tackle and things for boats.',['Study the knot board']],
  'v:hardware':['s','Timber, paint, nails and advice.',['Have a plank cut']],
  'v:paint':['s','Every colour, mixed while you wait.',['Have a colour mixed']],
  'v:radiorepair':['s','Old radios, made to talk again.',['Tune a radio']],
  'v:spa':['u','Hot water, steam and quiet.',['Get in the water','Lie down for a while']],
  'v:barber':['u','Sit back, mind your ears.',['Lean back at the basin']],
  'v:gym':['u','Weights, bags and a treadmill.',['Hit the punchbag','Lift some weights']],
  'v:pharmacy':['u','Medicine and plasters, all night.',['Weigh yourself','Check your blood pressure']],
  'v:dentist':['u','Be brave.',['Lie back in the chair']],
  'v:vet':['u','For animals. The dog at the desk is friendly.',['Pat the dog']],
  'v:bank':['u','Harbor Credit’s branches.',['Use the cash machine']],
  'v:laundry':['u','Machines, warm air and somewhere to sit.',['Do a load of washing']],
  'v:drycleaner':['u','Steam, hangers and paper tickets.',['Watch the press']],
  'v:locksmith':['u','Keys cut while you wait.',['Get a key cut','Try the practice lock']],
  'v:tickets':['u','Timetables and ferry tickets for the mainland boats.',['Take a timetable']],
  'v:inn':['u','A warm fire and a few rooms.',['Warm your hands by the fire']] };
// the small shops by kind: the heading for all the branches together
const EXP_V={cafe:'Cafes',restaurant:'Restaurants',diner:'Diners',bakery:'Bakeries',pizza:'Pizza',bar:'Bars',club:'Night clubs',secondhand:'Second-hand shops',records:'Record shops',books:'Bookshops',lanterns:'Lantern shops',candles:'Candle shops',clocks:'Clock shops',pianos:'Piano shops',pottery:'Potteries',museum:'Button museums',library:'Libraries',grocer:'Grocers',fishmonger:'Fishmongers',tailor:'Tailors',shoes:'Shoe shops',umbrellas:'Umbrella menders',knives:'Knife shops',rope:'Rope and boat shops',hardware:'Hardware shops',paint:'Paint shops',radiorepair:'Radio menders',spa:'Spas',barber:'Barbers',gym:'Gyms',pharmacy:'Pharmacies',dentist:'Dentists',vet:'Vets',bank:'Banks',laundry:'Launderettes',drycleaner:'Dry cleaners',locksmith:'Key cutters',tickets:'Ferry offices',inn:'Inns',clinic:'Hospitals',garage:'Garages',carwash:'Car washes',gunshop:'Tackle shops'};
// how close counts as having been somewhere out of doors, in metres
const EXP_R={lake:55,park:45,plaza:32,market:45,beach:45,ferry:25,mamak:14,fes_food:30,fes_lion:24,fes_ball:20,fes_kite:26,fes_batik:18,trv_quay:20,scn_mural:16,scn_beca:20,scn_market:30,scn_fest:26,scn_fields:32,scn_games:24,scn_tea:26,scn_fruit:14,scn_scw_trail:22,scn_scw_cove:30,scn_scw_mang:26};
// a shop with no name over the door goes by what it is
const EXP_ONE={library:'Library'};
// open air, or nobody needed: nothing there to close. The people who work there may still go home, and what they offer has its own hours
const EXP_ANY=/^(lake|plaza|park|market|beach|ferry|scn_mural|scn_fruit|scn_tea|scn_scw_trail|scn_scw_mang)$/;
// what is sold at the street door at any hour (SHOPS, the cash machine), and the word for the part that does close
const EXP_DOOR={garage:['Service at the door','Inside'],carwash:['The wash','Inside'],gunshop:['Service at the door','Inside'],bank:['Cash machine','Counter']};
const EXP_CH=[['all','All'],['open','Open now'],['new','Not visited'],['f','Food'],['c','Culture'],['o','Outdoors'],['s','Shops'],['u','Useful']];
const EXP_KIND={f:'Food',c:'Culture',o:'Outdoors',s:'Shops',u:'Useful'},EXP_COL={f:'#e0662f',c:'#8a4fb0',o:'#3c9a4e',s:'#2f79c4',u:'#5b6770'};
const EXP_PIC={f:'<path d="M7 3v7M4.500 3v5a2.500 2.500 0 0 0 5 0V3M7 10v11M17 21v-8M17 13c-2 0-2.800-2-2.800-5S15.500 3 17 3z"/>',c:'<path d="M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18"/>',o:'<path d="M12 3c4 0 7 3 7 6.500S16 15 12 15s-7-2-7-5.500S8 3 12 3zM12 10v11M8 21h8"/>',s:'<path d="M5 8h14l1 13H4zM8.500 8V6.500a3.500 3.500 0 0 1 7 0V8"/>',u:'<path d="M12 4v16M4 12h16"/>'};
const expSvg=(d,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EXP_TICK='<svg viewBox="0 0 24 24" aria-label="Visited" role="img"><circle cx="12" cy="12" r="10" fill="#17936f"/><path d="M7.500 12.500l3 3 6-6.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// L: the places, by: the same by key, ven: which place a room belongs to; seen: the keys you have been to; q, f: the search and the chip; p: the page that is open
const EXP_S={L:null,by:{},ven:{},outs:[],seen:null,q:'',f:'all',p:null,t:0};

// a page opened from a list: the list is where you left it when you come back
const expKeep=()=>{ const s=PHONE.$v&&PHONE.$v.querySelector('.scroll'); return s?s.scrollTop:0; }, expPut=(v,y)=>{ const s=v.querySelector('.scroll'); if(s) s.scrollTop=y; };

// ---------------------------------------------------------------- Explore: hours
// [[9,21]] from anything that can say whether it is open at an hour, asked every three minutes of the clock. null: always open
function expSpan(f){ const N=480,on=[]; for(let i=0;i<N;i++){ let v=false; try{ v=!!f(i/20); }catch(_){ } on.push(v); } if(on.every(v=>v)) return null; const L=[]; for(let i=0;i<N;i++) if(on[i]&&!on[(i+N-1)%N]){ let j=i; while(on[j%N]) j++; L.push([i/20,j/20%24]); } return L; }
// for the few rules that only look at the game's clock: the clock is turned for the length of the question and put straight back
const expClockAsk=f=>h=>{ const k=GAME.hour; GAME.hour=h; try{ return f(); } finally{ GAME.hour=k; } };
const expIn=(H,h)=>!H||H.some(([a,b])=>a<b?h>=a&&h<b:h>=a||h<b);
const expEnd=b=>b%24===0?'midnight':appClock(b), expText=H=>!H?'Open all day and all night':H.length?H.map(([a,b])=>`${appClock(a)} to ${expEnd(b)}`).join(', and '):'Closed';
// 'Open until 21:00', 'Closed, opens 09:00'
function expNow(H,h=GAME.hour){ if(!H) return 'Always open'; if(!H.length) return 'Closed'; const o=H.find(([a,b])=>a<b?h>=a&&h<b:h>=a||h<b); if(o) return `Open until ${expEnd(o[1])}`; const n=H.map(([a])=>[(a-h+24)%24,a]).sort((a,b)=>a[0]-b[0])[0]; return `Closed, opens ${appClock(n[1])}`; }

// ---------------------------------------------------------------- Explore: the places
function expBuild(){ const E=EXP_S,L=[]; E.by={}; E.ven={}; E.outs=[]; const add=(k,n,x,z,o)=>{ const T=EXP_T[k]; if(!T||E.by[k]||!isFinite(x)||!isFinite(z)) return null; const p={k,n,cat:T[0],d:T[1],todo:T[2].map(t=>Array.isArray(t)?t:[t]),x,z,any:EXP_ANY.test(k),A:districtAt(x,z),hf:expNil,...o,get H(){ return this.hf(); }}; L.push(p); E.by[k]=p; return p; };
  const HM={},hrs=(v,name='')=>{ const V=VEN[v],k=v+'|'+name; return !V||!V.hours?expNil:HM[k]||(HM[k]=expLate(()=>expSpan(h=>V.hours(h,{name})))); };
  for(const k in HER_MAP){ const o=herSite(k),d=o&&o.door; if(!d) continue; const [n,ch]=HER_MAP[k]; if(add(k,n,d.x,d.z,{ch,hf:hrs(k),...EXP_MORE[k]})) E.ven[k]=k; }
  { const m=herSite('mall'),d=m&&m.door||POI.mall; if(d&&VEN.skydeck&&add('skydeck','The Sky Bridge',d.x,d.z,{hf:hrs('skydeck'),in:'Inside the mall'})) E.ven.skydeck='skydeck'; }
  const out=(k,n,x,z,o)=>{ const p=add(k,n,x,z,{out:EXP_R[k]||20,...o}); if(p) E.outs.push(p); };
  for(const S of FES.L){ const k='fes_'+S.k,m=FDEST.find(q=>q[0]===k),h={food:q=>FES.stalls.some(s=>fesHours(q,s.D.h)),lion:q=>fesHours(q,fesLionHours),ball:q=>fesHours(q,fesBallHours),kite:q=>fesHours(q,fesKiteHours),batik:q=>fesHours(q,fesBatikHours)}[S.k]; if(m&&h){ const a=m[2](); out(k,m[1],a[0],a[1],{ch:k,hf:expLate(()=>expSpan(h)),rain:S.k==='ball'||S.k==='kite'||S.k==='batik'}); } }
  // a corner is as open as the people you can do something with there (or everybody, where the list has no hours of its own)
  for(const M of FDEST) if(M[0].startsWith('scn_')){ const S=Object.values(SCN.S).find(s=>s.k===M[0]),a=M[2](),c=S&&S.cast.filter(q=>q.h),mk=SCN_MARK.find(q=>q.label===M[1]); if(S) out(M[0],M[1],a[0],a[1],{ch:mk&&mk.ch,hf:EXP_ANY.test(M[0])||!c.length?expNil:expLate(()=>{ const W=EXP_S.by[M[0]].todo.filter(t=>t[1]&&t[1]!=='any').map(t=>expWhen(t[1]).H); return expSpan(h=>S.h?fesHours(h,S.h):W.length?W.some(H=>expIn(H,h)):c.some(q=>fesHours(h,q.h))); }),...EXP_MORE[M[0]],rain:/beca|fields|games|tea|cove|mang/.test(M[0])}); }
  const D=Object.fromEntries(FDEST.map(q=>[q[0],q])),at=k=>{ const q=D[k]; if(q&&typeof q[2]==='function') return q[2](); const p=POI[k]; return p?[p.x,p.z]:null; };
  for(const k of ['lake','mamak','plaza','park','market','beach','ferry','trv_quay']){ const a=at(k); if(a) out(k,k==='mamak'?POI.mamak.name:D[k]?D[k][1]:k,a[0],a[1],EXP_MORE[k]); }
  for(const [k,v] of [['mall','mall'],['vane','vane'],['hotel','hotel'],['church','chapel'],['noodle','noodle'],['radio','radio']]){ const a=at(k); if(a&&add(k,k==='radio'?'Fumarole FM':D[k][1],a[0],a[1],{ch:k==='mall'?'bag':'',hf:hrs(v)})) E.ven[v]=k; }
  // the shops: every street door of a kind, one row for the lot
  const G={}; for(const d of DOORS){ const U=d.b.U&&d.b.U[d.u],v=U&&U.venue; if(!v||!EXP_V[v]) continue; const g=G[v]||(G[v]=[]); if(!g.some(q=>q.U===U)) g.push({U,x:d.x,z:d.z,n:d.b.key&&POI[d.b.key]&&D[d.b.key]?D[d.b.key][1]:U.name?expCase(U.name):`${EXP_ONE[v]||EXP_V[v]}, ${districtAt(d.x,d.z)}`,own:!U.name,A:districtAt(d.x,d.z),get H(){ return this.hf(); }}); }
  for(const v in G){ const k=EXP_T[v]?v:'v:'+v; for(const b of G[v]){ b.hin=hrs(v,b.U.name); b.hf=EXP_DOOR[v]?expNil:b.hin; } if(add(k,EXP_V[v],G[v][0].x,G[v][0].z,{ch:{garage:'spanner',carwash:'wash',gunshop:'gun'}[v],B:G[v],hf:G[v][0].hf,hin:G[v][0].hin,at:EXP_DOOR[v]})) E.ven[v]=k; }
  E.L=L; return L; }
// hours are worked out the first time somebody looks at them, and kept: they are the same every day
const expNil=()=>null, expLate=f=>{ let on=false,v; return ()=>on?v:(on=true,v=f()); };
// a few places need a word more. nt: a line under the hours; no: why now is a bad time although the door is open, in a few words, or null
const EXP_MORE={ mosque:{no:()=>{ const i=worPraySoon(GAME.hour),t=WOR_TIMES[i]; return !t?null:worPrayAt(GAME.hour)>=0?`Prayer time until ${appClock(t[3])}`:`Prayer from ${appClock(t[2])} to ${appClock(t[3])}`; },nt:()=>worPraySoon(GAME.hour)>=0?'Please visit after the prayer':'Outside the five prayers'},
  scn_scw_trail:{nt:()=>{ const H=pasFolk('scw_trail','Kak Suri'); return H.length?`The guide is there ${expText(H)}`:''; }},market:{nt:()=>'There are no sellers'},ferry:{ch:'ferryterm'},trv_quay:{ch:'ferryterm'} };
// 'GULL & DAUGHTER' as it would be written in a guide
const expCase=s=>String(s).toLowerCase().replace(/(^|[\s&.-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const expPlaces=()=>EXP_S.L||expBuild(), expGet=k=>(expPlaces(),EXP_S.by[k]||null);
// where you are, seen from the street
const expMe=()=>INT.on&&INT.out?INT.out():[PL.x,PL.z], expDist=(x,z)=>{ const m=expMe(); return len2(x-m[0],z-m[1]); };
// the shops of one kind go by their nearest branch
function expAim(p){ if(p.B){ let b=null,bd=1e9; for(const q of p.B){ const d=expDist(q.x,q.z); if(d<bd){ bd=d; b=q; } } p.x=b.x; p.z=b.z; p.A=b.A; p.hf=b.hf; p.hin=b.hin; p.near=b; p.m=bd; } else p.m=expDist(p.x,p.z); return p; }
const expRain=()=>SKY.rain>.35, expWet=p=>!p.any&&p.rain&&expRain(), expOpen=p=>expIn(p.H,GAME.hour)&&!expWet(p)&&!(p.no&&p.no());
const expSays=p=>expIn(p.H,GAME.hour)?p.no&&p.no()||(expWet(p)?'Waiting for the rain to stop':p.any?'Any time':expNow(p.H)):expNow(p.H);
// the hours in full
const expHours=p=>{ const n=p.nt&&p.nt(),I=p.at&&p.hin(); return (I?`${p.at[0]}: day and night. ${p.at[1]}: ${expText(I)}`:p.any?'Out in the open, day and night':expText(p.H))+(p.rain&&!p.any?'. Not in the rain':'')+(n?`. ${n}`:''); };
// when one of the things to do can be done: {H its hours, no why not today, wet it has to wait for the rain}
function expWhen(w,p){ const s=typeof w==='string'&&PAS_ID[w]; return s?{H:pasHours(s),no:s.no?s.no():null,wet:pasWet(s,p)}:{H:w==='in'?p.hin():typeof w==='function'?w():null,no:null,wet:false}; }
function expWhenSays(q){ const h=GAME.hour,H=q.H,o=expIn(H,h); if(q.no) return [q.no,false]; if(o&&q.wet) return ['When the rain stops',false]; if(!H) return ['Any time',true]; if(!H.length) return ['Closed',false]; if(o) return [`Now, until ${expEnd(H.find(([a,b])=>a<b?h>=a&&h<b:h>=a||h<b)[1])}`,true]; return [`From ${expNow(H).slice(-5)}`,false]; }
// the nearest street a Greb can stop on, in metres; past EXP_WALK there is no point in sending one
const EXP_WALK=130, expStop=(x,z)=>nearestEdge(x,z,q=>roadOK(q)&&q.len>14)?nearestEdge.d:1e9;
// ---- where you have been
const expSeen=()=>{ const E=EXP_S; if(!E.seen){ const v=appBook('explore').v; E.seen=new Set(typeof v==='string'?v.split(' ').filter(Boolean):[]); } return E.seen; };
const expCount=()=>{ const S=expSeen(); return expPlaces().reduce((n,p)=>n+(S.has(p.k)?1:0),0); };
function expVisit(k){ const S=expSeen(); if(!EXP_S.by[k]||S.has(k)) return; S.add(k); appBook('explore').v=[...S].join(' '); const n=expCount(),N=EXP_S.L.length; if(n===N||n===10||n%25===0) PHONE.banner('#17936f','E','Explore',n===N?`You have been everywhere on the map. All ${N} places.`:`${n} places visited, ${N-n} to go.`,'explore'); pasVisit(k); if(PHONE.on&&PHONE.app==='explore') PHONE.dirty=true; SAVE.write(); }
function expWatch(){ if(GAME.state!=='play'||PL.dead||INT.fade||!PL.look) return; expPlaces(); if(INT.on){ const k=EXP_S.ven[INT.venue]; if(k) expVisit(k); return; } if(TRV.sail||PL.down||PL.car&&abs(PL.car.speed||0)>5) return; const S=expSeen(); for(const p of EXP_S.outs) if(!S.has(p.k)&&len2(p.x-PL.x,p.z-PL.z)<p.out) expVisit(p.k); }

// ---------------------------------------------------------------- Explore: the screens
const expIco=(p,s='')=>p.ch&&GLYPHS.has(p.ch)?glyphSvg(p.ch,EXP_COL[p.cat[0]]):expSvg(EXP_PIC[p.cat[0]]);
const expHit=(p,q)=>!q||`${p.n} ${p.A} ${p.d} ${p.todo.map(t=>t[0]).join(' ')} ${[...p.cat].map(c=>EXP_KIND[c]).join(' ')} ${p.near?p.near.n:''}`.toLowerCase().includes(q);
function expRows(){ const E=EXP_S,S=expSeen(),q=E.q.toLowerCase().trim(),f=E.f; const L=expPlaces().map(expAim).filter(p=>expHit(p,q)&&(f==='all'||(f==='open'?expOpen(p):f==='new'?!S.has(p.k):p.cat.includes(f))));
  if(!L.length) return `<div class="x-no">${q?`Nothing matches “${esc(E.q.trim())}”${f==='all'?'':' here'}.`:f==='new'?'You have been everywhere. Well done.':'Nothing here right now.'}${f!=='all'?appBtn('chip','all','Look in all places','ghost'):''}</div>`;
  // the everyday shops come after the sights, unless shops, food or a search is what you asked for
  const G=new Map(),mix=q||f==='f'||f==='s'||f==='u',ev='Everyday places, the nearest one'; L.sort((a,b)=>(mix?0:!!a.B-!!b.B)||a.m-b.m); for(const p of L){ const A=!mix&&p.B?ev:p.A; if(!G.has(A)) G.set(A,[]); G.get(A).push(p); }
  return [...G].map(([A,P])=>`<div class="sec">${esc(A)}</div>${P.map(p=>appRow({act:'place',v:p.k,ico:expIco(p),col:EXP_COL[p.cat[0]],t:p.n,s:`${appKm(p.m)} · ${expSays(p)}`,r:S.has(p.k)?`<i class="x-t">${EXP_TICK}</i>`:''})).join('')}`).join(''); }
const expBar=()=>{ const n=expCount(),N=expPlaces().length; return `<div class="x-p"><p><b>${n}</b> of ${N} places visited</p><div class="bar"><i style="width:${n/N*100}%"></i></div></div>`; };
const expList=()=>`${appTop('Explore')}<div class="inp x-s"><i>${PIC.search}</i><input data-k="q" placeholder="Search places, food, things to do" autocomplete="off" maxlength="40" enterkeyhint="search" aria-label="Search places"></div><div class="scroll">${appChips('chip',EXP_CH,EXP_S.f)}${expBar()}<div class="x-l">${expRows()}</div></div>`;
function expPage(p){ expAim(p); const S=expSeen(),b=p.near,name=b?b.n:p.n,road=expStop(p.x,p.z),here=p.m<45,h=expSays(p),open=expOpen(p);
  const more=p.B&&p.B.length>1?[...p.B].filter(q=>q!==b).sort((u,v)=>expDist(u.x,u.z)-expDist(v.x,v.z)).slice(0,6):[];
  return `${appTop(p.n,{back:true,sub:p.in||p.A})}<div class="scroll"><div class="x-h"><canvas></canvas><i class="ai" style="--c:${EXP_COL[p.cat[0]]}">${expIco(p)}</i></div><div class="x-w">
    <div class="box">${b?`<h3>${esc(`Nearest: ${name}`)}</h3>`:''}<p>${esc(p.d)}</p><p class="x-g">${[...p.cat].map(c=>`<span style="--c:${EXP_COL[c]}">${EXP_KIND[c]}</span>`).join('')}</p></div>
    <div class="box x-f"><div><small>${b?'This one':'Hours'}</small><b class="${open?'x-o':'x-c'}">${esc(h)}</b><span>${esc(expHours(p))}</span></div><div><small>From you</small><b>${here?'You are here':appKm(p.m)}</b><span>${S.has(p.k)?'Visited':'Not visited yet'}</span></div></div>
    <div class="box"><h3>What you can do</h3><ul>${p.todo.map(([t,w])=>{ const q=w&&expWhenSays(expWhen(w,p)); return `<li>${esc(t)}${q?`<small class="${q[1]?'x-o':'x-c'}">${esc(q[0])}</small>`:''}</li>`; }).join('')}</ul></div>
    ${here?'':`${appBtn('route',p.k,'Set the route','x-b')}${road<=EXP_WALK?`${appBtn('cab',p.k,'Book a Greb','g')}${road>35?`<p class="x-n">The car stops on the road about ${appKm(road)} away. You walk the rest.</p>`:''}`:'<p class="x-n">No road goes there, so a Greb can’t take you. Go by boat, or swim.</p>'}`}
    ${more.length?`<div class="box x-m"><h3>${p.B.length} in all</h3>${more.map(q=>appRow({act:'branch',v:p.B.indexOf(q),t:q.n,s:[appKm(expDist(q.x,q.z)),q.own?'':q.A,q.own||expText(q.H)!==expText(p.H)?expNow(q.H):''].filter(Boolean).join(' · '),r:`<em>Route</em>`})).join('')}</div>`:''}</div></div>`; }
// the map behind the heading: the place in the middle, north up, and you if you are close enough to be on it
function expMap(cv,x,z){ const W=cv.clientWidth,H=cv.clientHeight; if(!W||!H||!MAP.img) return; const d=min(2,devicePixelRatio||1),k=W/300*d,Q=MAP.q; cv.width=round(W*d); cv.height=round(H*d); const g=cv.getContext('2d'),ox=cv.width/2,oy=cv.height*.6; g.fillStyle='#68a8a3'; g.fillRect(0,0,cv.width,cv.height); g.setTransform(k,0,0,k,ox-x*k,oy-z*k); g.imageSmoothingQuality='high';
  const x0=clamp(x-ox/k,-HALF,HALF),x1=clamp(x+ox/k,-HALF,HALF),z0=clamp(z-oy/k,ZMIN,HALF),z1=clamp(z+(cv.height-oy)/k,ZMIN,HALF); if(x1>x0&&z1>z0) g.drawImage(MAP.img,(x0+HALF)*Q,(z0-ZMIN)*Q,(x1-x0)*Q,(z1-z0)*Q,x0,z0,x1-x0,z1-z0); g.setTransform(1,0,0,1,0,0);
  const m=expMe(),mx=ox+(m[0]-x)*k,my=oy+(m[1]-z)*k; if(mx>0&&mx<cv.width&&my>0&&my<cv.height){ g.beginPath(); g.arc(mx,my,8*d,0,TAU); g.fillStyle='#2f7cf6'; g.fill(); g.lineWidth=3*d; g.strokeStyle='#fff'; g.stroke(); }
  g.translate(ox,oy); g.scale(d,d); g.fillStyle='#10262a'; g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-3,-6,-11,-11,-11,-19); g.arc(0,-19,11,PI,0); g.bezierCurveTo(11,-11,3,-6,0,0); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(0,-19,4.2,0,TAU); g.fill(); }
const expCab=(x,z,n)=>{ const w=RIDE.why()||(RIDE.busy?'You have a Greb booked already.':null); if(w){ sfx.dry(); UI.toast(w); return; } sfx.click(); appCab(x,z,n); };

APP.explore={name:'Explore',bg:'linear-gradient(160deg,#2fb39a,#12706a)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z" fill="#fff"/></svg>',
  // the distances move while you walk, but the list stays put while somebody is typing in the box above it
  get live(){ const a=document.activeElement; return a&&a.dataset&&a.dataset.k==='q'?0:2; },
  view(){ const p=EXP_S.p&&expGet(EXP_S.p); return p?expPage(p):expList(); },
  at(){ return EXP_S.p?'p:'+EXP_S.p:'list:'+EXP_S.f; },
  open(){ EXP_S.p=null; EXP_S.back=0; },
  back(){ if(!EXP_S.p) return false; EXP_S.p=null; EXP_S.back=EXP_S.y; return true; },
  after(v){ const i=v.querySelector('input'); if(i&&i.value!==EXP_S.q) i.value=EXP_S.q; const on=v.querySelector('.chips .on'); if(on) on.parentNode.scrollLeft=max(0,on.offsetLeft-on.parentNode.clientWidth/2+on.offsetWidth/2); this.size(v); if(EXP_S.back&&!EXP_S.p) expPut(v,EXP_S.back); EXP_S.back=0; },
  size(v){ const c=v.querySelector('.x-h canvas'),p=EXP_S.p&&expGet(EXP_S.p); if(c&&p) expMap(c,p.x,p.z); },
  input(k,v,el){ if(k!=='q') return; EXP_S.q=String(v).slice(0,40); const L=PHONE.$v.querySelector('.x-l'); if(L) L.innerHTML=expRows(); const s=PHONE.$v.querySelector('.scroll'); if(s) s.scrollTop=0; },
  act(a,v){ const p=EXP_S.p&&expGet(EXP_S.p);
    if(a==='chip'){ EXP_S.f=EXP_CH.some(c=>c[0]===v)?v:'all'; sfx.click(); }
    else if(a==='place'){ if(!expGet(v)) return; EXP_S.y=expKeep(); EXP_S.p=v; sfx.click(); }
    else if(a==='route'&&p){ expAim(p); appPin(p.x,p.z,p.near?p.near.n:p.n); }
    else if(a==='cab'&&p){ expAim(p); expCab(p.x,p.z,p.near?p.near.n:p.n); return; }
    else if(a==='branch'&&p&&p.B&&p.B[+v]) appPin(p.B[+v].x,p.B[+v].z,p.B[+v].n);
    PHONE.dirty=true; },
  tick(dt){ EXP_S.t-=dt; if(EXP_S.t<0){ EXP_S.t=.6; expWatch(); } },
  reset(){ Object.assign(EXP_S,{seen:null,q:'',f:'all',p:null,t:1,y:0,back:0}); },
  css:`#phone .explore .x-w{padding:4px 16px 18px;display:flex;flex-direction:column;gap:12px}#phone .explore .bar i{background:#17936f}#phone .explore .x-s i{width:22px;height:22px;color:#6b747a;margin-left:-6px}#phone .explore .x-s svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}#phone .explore .inp input{height:34px;min-width:0}
#phone .explore .chips button{min-height:40px;border-color:#cfd6d2;color:#1d2327;border-radius:20px;padding:7px 15px}
#phone .explore .x-p{margin:6px 14px 2px;padding:12px 16px 14px;background:#fff;border-radius:18px;box-shadow:0 1px 3px #0000000f}#phone .explore .x-p p{font-size:14.500px;color:#5d666c;margin-bottom:8px}#phone .explore .x-p b{color:#1d2327;font-size:20px}
#phone .explore .ai svg{width:27px;height:27px}#phone .explore .x-t{width:22px;height:22px;flex:none}#phone .explore .x-t svg{width:22px;height:22px;display:block}
#phone .explore .x-no{padding:36px 24px;text-align:center;color:#6b747a;font-size:15px}#phone .explore .x-no .btn{margin-top:16px}
#phone .explore .x-h{position:relative;height:168px;margin:0 16px 26px}#phone .explore .x-h canvas{width:100%;height:100%;border-radius:18px;display:block;background:#68a8a3}#phone .explore .x-h .ai{position:absolute;left:16px;bottom:-16px;width:56px;height:56px;border-radius:17px;box-shadow:0 0 0 4px #f4f5f2}#phone .explore .x-h .ai svg{width:36px;height:36px}
#phone .explore .x-g{display:flex;gap:6px;margin-top:10px}#phone .explore .x-g span{font-size:13px;font-weight:700;color:var(--c);background:color-mix(in srgb,var(--c) 13%,#fff);border-radius:9px;padding:3px 10px}
#phone .explore .x-f{display:grid;grid-template-columns:1.45fr 1fr;gap:14px}#phone .explore .x-f small{display:block;font-size:13px;color:#6b747a}#phone .explore .x-f b{display:block;font-size:15.500px;line-height:1.25;margin:2px 0}#phone .explore .x-f span{font-size:13px;color:#5d666c;display:block;line-height:1.35}#phone .explore .x-o{color:#12795b}#phone .explore .x-c{color:#b5432e}
#phone .explore ul{margin:4px 0 0;padding:0;list-style:none}#phone .explore li{position:relative;padding:5px 0 5px 18px;font-size:15px;line-height:1.35}#phone .explore li::before{content:"";position:absolute;left:2px;top:12px;width:7px;height:7px;border-radius:50%;background:#17936f}
#phone .explore li small{display:block;font-size:13px;font-weight:600}
#phone .explore .x-b{background:#1d2327}#phone .explore .x-n{font-size:13.500px;color:#5d666c;text-align:center;padding:0 8px}
#phone .explore .x-m{padding:14px 0 6px}#phone .explore .x-m h3{padding:0 16px}#phone .explore .x-m em{font-style:normal;font-weight:700;font-size:14px;color:#12795b}` };

// ---------------------------------------------------------------- Passport: the stamps
// '@x,y,r ' in a drawing is a circle
const pasPath=d=>d.replace(/@([\d.]+),([\d.]+),([\d.]+) ?/g,(m,x,y,r)=>`M${+x-+r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`);
// the hours of one person at a street corner, and of one food stall
const pasFolk=(k,...N)=>{ const S=Object.values(SCN.S).find(s=>s.k==='scn_'+k),L=S?S.cast.filter(q=>N.includes(q.n)&&q.h):[]; return L.length<2?L.length?L[0].h:[]:expSpan(h=>L.some(q=>fesHours(h,q.h))); }, pasCast=(k,n)=>()=>pasFolk(k,n), pasStall=k=>()=>FES_FOOD[k]?FES_FOOD[k].h:null, pasHawk=k=>()=>HWK_BYK[k]?[HWK_BYK[k].h]:null;
// the rice in the field is ripe every third day (scfHarvest), and cut by the evening: what to say when there is none to cut, or null
const pasRipe=()=>{ const k=(1-scfHarvest()+3)%3; return k?`Not ripe today. Come ${k===1?'tomorrow':'in two days'}`:GAME.hour>=max(...scfFarm.map(q=>q[1]))?'Cut for today. Ripe again in three days':null; };
// a page: [id, title, ink, stamps]; a stamp: [id, name, place in Explore, ids that earn it, how to get it, drawing, its own hours where they are shorter than the door's,
// {no() why not today, ex a word before the hours, wet whether rain stops it, where that is not the same as for the whole place}]
const PAS_P=[
 ['hand','Made by hand','#9c2f45',[
  ['batik','Batik cloth','craftmarket','do_batik fes_batik','Stamp the wax, dye the cloth and boil it out. The painter in the lake park will let you paint one too.','M5 4h14v16H5zM12 8v8M8 12h8M9.200 9.200l5.600 5.600M14.800 9.200l-5.600 5.600'],
  ['songket','Songket','craftmarket','do_songket','Weave gold thread into a strip of silk, right to the end of the pattern.','M4 3v18M20 3v18M4 6h16M4 18h16M8 6v12M12 6v12M16 6v12M10 9l2 3-2 3M14 9l-2 3 2 3'],
  ['pewter','Pewter bowl','craftmarket','crf_pewter','Beat a bowl over the anvil and keep good time. It has to be good work.','M4 9h16c0 6-3 10-8 10S4 15 4 9zM9 21h6M8 12.500v.6M12 14.500v.6M16 12.500v.6M12 6V3M8 6L7 4M16 6l1-2'],
  ['wau','Built a wau','craftmarket','do_wau','Tie the frame, glue the paper and lift your own moon kite.','M12 2v20M12 4C6 5 3 8 2.500 11c4-1 7-.5 9.500 1.500 2.500-2 5.500-2.500 9.500-1.500C21 8 18 5 12 4zM12 13c-3 2-4 4-4 7 1.500-1 2.700-1.300 4-1.300s2.500.3 4 1.300c0-3-1-5-4-7z'],
  ['slipper','Beaded slipper','peranakan','do_slipper','Sew the beads on, row by row, in the room upstairs.','M3 17c0-3 2-4 5-4.500S13 9 15 8s6 0 6 4-1 6-4 6H5c-1 0-2-.3-2-1zM14 9c0 3 2 5 6 5M6 15.500h.6M9 14.500h.6M9 16.500h.6M12 13.500h.6'],
  ['forge','At the forge','kerissmith','plc_d_forge','Heat, hammer and quench a blade with the smith. He has to be pleased with it.','M3 11h11l5 2v2h-6l-1 3H7v-3c-2 0-4-1.500-4-4zM6 21h8M15 3l5 3M17.500 4.500L12 9'],
  ['pua','Pua kumbu','longhouse','for_pua','Tie the threads for the pattern before the dye goes on. Take your time.','M4 4h16v16H4zM12 6l4 6-4 6-4-6zM12 10l1.500 2-1.500 2-1.500-2zM4 8l2 4-2 4M20 8l-2 4 2 4'],
  ['pandan','Pandan weaving','orangasli','for_pandan','Weave a strip of pandan leaf, over and under.','M4 5h16v14H4zM4 9.500h16M4 14.500h16M9 5v14M15 5v14M9 9.500l6 5M15 9.500l-6 5']]],
 ['games','Games','#1f6b8f',[
  ['congkak','Congkak','kampung','kam_congkak','Win a game against Nenek or Alya. Count your shells first.','M2.500 12c0-4 4-5.500 9.500-5.500s9.500 1.500 9.500 5.500-4 5.500-9.500 5.500S2.500 16 2.500 12z@8,10,1.200 @12,9.500,1.200 @16,10,1.200 @8,14,1.200 @12,14.500,1.200 @16,14,1.200 @5,12,1 @19,12,1 '],
  ['takraw','Sepak takraw','fes_ball','fes_ball','Win a game on the court. Feet, knees and head only.','@12,12,8.500 M4.500 8c6 1 10 5 11.500 11.500M8 4.500C14 6 18 10 19.500 16M4 14.500c5 0 7 2 8.500 6M13 3.500c4 2 6.500 5 7.300 8.500'],
  ['kite','Kite in the wind','fes_kite','fes_kite','Keep Pak Long’s moon kite up in the wind until he is happy.','M14 3l6 6-8 7-4-4zM14 3l-2 13M8 12l12-3M12 16c-1 2-4 1-5 3s-2 2-3 2'],
  ['stones','Batu seremban','scn_games','scf_stones','Five stones. Throw, pick up, catch, and keep going.','@6.500,17,2.500 @12.500,18,2.200 @18,16.500,2.500 @9.500,12.500,2 @15,5.500,2.200 M15 9.500v2M12.500 8.500l-1 1.500',pasCast('games','Aina')],
  ['upih','Upih race','scn_games','scf_upih','Win the race on a palm-leaf sledge. Pull, or sit and be pulled.','M3 18c5 2.500 11 2.500 14-1l4-9M8 18.500c1-5 5-9 12-13M12 13.500l3.500 1.500M14.500 10.500l4 1.500M17 7.500l3 1',pasCast('games','Nina')],
  ['gasing','Gasing','palace','plc_d_top','Spin a top on the clay ring in the palace yard. The last one standing wins. Not in the rain.','M4 10c0-2 3.500-3 8-3s8 1 8 3-4 5-8 8c-4-3-8-6-8-8zM12 7V3M12 18v3M4.500 11c3 2 12 2 15 0',()=>PLC.topsH,{wet:true}],
  ['carrom','Carrom','ovaltower','hal_carrom','Flick at least three pieces into the corners. The board is in the canteen on the second floor.','M4 4h16v16H4z@12,12,3 @6.500,6.500,1 @17.500,6.500,1 @6.500,17.500,1 @17.500,17.500,1 M9 17.500h6',()=>null],
  ['badminton','Badminton','commhall','pad_badminton','Win a game in the village hall.','M9 14L5 4l4 1.500 3-2 3 2L19 4l-4 10zM9 14h6v2a3 3 0 0 1-6 0zM12 4v10']]],
 ['music','Music and dance','#6a3b8f',[
  ['drum','Lion dance drum','fes_lion','fes_drum','Drum for the lion and stay with the beat.','M4 8c0-2 4-3 8-3s8 1 8 3-4 3-8 3-8-1-8-3zM4 8v8c0 2 4 3 8 3s8-1 8-3V8M14 7l6-5M10 7L5 2'],
  ['wayang','Shadow play','culture','crf_wayang','Work the puppets behind the cloth to the end of a story.','M9 3c4 0 6 2 6 4.500l3 1-3 1c0 2-1 3-3 3V15l4 6H7l2-6v-2.500C7 11.500 6 9.500 6 7.500L4 4.500C6 4.500 7 3 9 3zM12 15.500l7-3.500M11 7v.6'],
  ['gamelan','Gamelan','culture','crf_gamelan','Play your part with the bronze keys and gongs.','M3 11h18l-2 7H5zM6 11V8M10 11V8M14 11V8M18 11V8M4.500 8h15M8 18v3M16 18v3M9 3l3 3 3-3'],
  ['kompang','Kompang','culture','crf_kompang','Sit in with the hand drums and keep the pattern.','@11,11,8 @11,11,5 M17 16.500l4 4.500M8 11h.6M11 14h.6M14 11h.6'],
  ['joget','Joget','culture','crf_joget','A lively dance. Stay in the line to the end of the song, and keep up.','@12,4.500,2 M12 7v6M12 9l-6-2M12 9l6-3M12 13l-4 8M12 13l5 3-1 5'],
  ['silat','Silat','culture','crf_silat','The Malay art of self-defence. Follow the teacher through the lesson.','@9,4.500,2 M9 7l1 7M9.500 9l7-1 3-3M9.500 9.500L5 13M10 14l6 1 3 6M10 14l-4 7'],
  ['sape','Sape','longhouse','for_sape','Learn a tune on the long wooden lute.','M4 17c0-3 2-4 5-5l8-8 3 3-8 8c-1 3-2 5-5 5s-3-1-3-3zM15.500 2.500l6 6M8 16l9.500-9.500'],
  ['dikir','Dikir barat','commhall','pad_dikir','Singing in a row, with claps. Sit in, and come in on time.','@6,8,2 @12,6,2 @18,8,2 M3 18c0-4 1-6 3-6s3 2 3 6M9 17c0-4 1-7 3-7s3 3 3 7M15 18c0-4 1-6 3-6s3 2 3 6',()=>expSpan(h=>VEN.commhall.hours(h,{name:''})&&h>=padSingFrom)]]],
 ['land','Fields and forest','#3b7a35',[
  ['plant','Rice planting','scn_fields','scn_scf_plant','Set out a row of seedlings with the planters.','M3 18h18M7 18c0-5-1-7-3-9M7 18c0-5 1-7 3-9M7 18V8M17 18c0-5-1-7-3-9M17 18c0-5 1-7 3-9M17 18V8M4 21.500h4M11 21.500h4M18 21.500h2',pasCast('fields','Pak Harun')],
  ['reap','Rice harvest','scn_fields','scn_scf_reap','Cut the ripe padi with the small sickle, next to Pak Hamid. The rice is ripe every third day.','M6 21C3 12 8 4 16 3c-5 3-7 8-6 13M6 21l4-5M19 8v13M19 11l-2-2M19 11l2-2M19 15l-2-2M19 15l2-2',pasCast('fields','Pak Hamid'),{no:pasRipe,ex:'Every third day, '}],
  ['tea','Tea picking','scn_tea','scn_scf_tea','Two leaves and a bud. Fill the basket with the pickers.','M12 21v-8M12 14c-2.500-4-2.500-7.500 0-11 2.500 3.500 2.500 7 0 11zM12 16c-4 0-7-2-8-6.500 4 0 7 2 8 6.500zM12 16c4 0 7-2 8-6.500-4 0-7 2-8 6.500z',pasCast('tea','Kak Rani')],
  ['teatin','Leaf to tin','teafactory','cov_batch','Make a whole batch of tea in the factory.','M6 8h12v13H6zM8 8V5h8v3M12 18c-3-1.500-3-5 0-7 3 2 3 5.500 0 7zM12 12v6'],
  ['berry','Strawberries','strawberry','cov_pick','Pick a row. Red ones only, and be gentle.','M12 7c5-2 8 1 7 5s-4 8-7 9c-3-1-6-5-7-9s2-7 7-5zM12 7C10 6 9 5 8 3M12 7c2-1 3-2 4-4M9 12v.6M15 12v.6M12 15v.6'],
  ['rubber','Rubber tapping','townhall','trv_rub','Cut the bark at the right slant, and watch the white run.','M7 3v18M14 3v18M7 8l7 4M7 12l7 4M15 16h5l-1 4h-3zM14 14l3 2'],
  ['trail','Canopy trail','scn_scw_trail','scw_trailP','Find all five posts on the trail and sign for the day.','M3 4v16M21 4v16M3 7c6 5 12 5 18 0M3 14c6 4 12 4 18 0M8 10v6M12 11v6M16 10v6'],
  ['hornbill','Hornbill count','ranger','for_count','Count the hornbills as they fly past. One out is still fine.','M2 10c3-5 8-6 12-4 4 1.500 7 5 8 9-4-2.500-7-3-9-2-1 4-4 7-9 7 2-2 3-4 2-7-2 0-3-1-4-3zM9 5c2-3 6-3 8-1M10 9.500v.6']]],
 ['sea','By the sea','#1a5f7a',[
  ['haul','Haul the net','scn_scw_cove','scw_haulP','Pull on the rope with the whole beach, early, before the auction ends.','M3 5h18l-2 11a7 7 0 0 1-14 0zM4 9h16M5 14h14M9 5l1 17M15 5l-1 17',()=>expSpan(h=>h<scwHaulTo&&scwAshore(1,h)>.97&&fesHours(h,pasFolk('scw_cove','Awang')))],
  ['auction','Whispered auction','scn_scw_cove','scw_bid','Whisper your price for the morning’s fish.','M2 13c3-5 9-6 14-1l3-3v8l-3-3c-5 5-11 4-14-1zM6 12v.6M10 10c1 2 1 4 0 6M18 6c1-1 1-2 0-3M21 7c1.500-1.500 1.500-4 0-5.500',()=>expSpan(h=>h<scwBidTo&&fesHours(h,pasFolk('scw_cove','Pak Su Mat')))],
  ['grill','Beach fire','scn_scw_cove','scw_grill','Grill a fish over the fire on the sand.','M3 11h18l-2 5H5zM8 16l-2 5M16 16l2 5M8 8c-1.500-2 1-3 0-5M12 8c-1.500-2 1-3 0-5M16 8c-1.500-2 1-3 0-5',pasCast('scw_cove','Jonah')],
  ['sapling','Mangrove sapling','scn_scw_mang','scw_sap','Plant a young mangrove in the mud. It holds the shore together.','M12 13V5M12 9C9 9 7 8 6 4c3.500 0 5.500 1.500 6 5zM12 9c3 0 5-1 6-5-3.500 0-5.500 1.500-6 5zM12 13l-5 6M12 13l5 6M12 13v6M3 21h18',null,{wet:false}],
  ['firefly','Fireflies','scn_scw_mang','scw_blink','Blink your torch in time until the whole tree answers.','@6,8,1.300 @17,6,1.300 @12,13,1.500 @19,15,1.300 @7,18,1.300 M6 4.500v.6M17 2.500v.6M3 8h.6M9 8h.6M14 6h.6M20 6h.6M8.500 13h.6M15 13h.6M12 9v.6M12 17v.6',()=>expSpan(expClockAsk(scwNight))],
  ['turtle','Turtle hatchlings','turtle','cov_release','Walk the baby turtles down to the sea at dusk.','M5 13c0-4 3-7 7-7s7 3 7 7c-4 2-10 2-14 0zM19 12c2-1 3 0 3 1s-2 2-3.500 1.500M7 15l-2 4M17 15l2 4M9 7l1.500 7M15 7l-1.500 7',()=>expSpan(expClockAsk(covDusk))],
  ['kelong','Kelong net','kelong','cov_net','Lift the big net with a good catch in it. Night is best.','M5 10h14v5H5zM3 10l9-6 9 6M6 15v6M10 15v6M14 15v6M18 15v6M2 21.500h20'],
  ['keropok','Fish crackers','keropok','do_crackers mkt_batch','Make a whole batch, from the dough to the hot oil.','@9,9.500,5.500 @16,16,4.500 M7 8.500v.6M11 7.500v.6M9 12v.6M15 15v.6M17.500 17.500v.6']]],
 ['kitchen','In the kitchen','#b0521f',[
  ['sambal','Sambal','kampung','kam_sambal','Pound the chillies in time with Puan Rohana.','M4 11h16c0 5-3 9-8 9s-8-4-8-9zM8 22h8M13 11l5-9',()=>kamCookH],
  ['wok','Breath of the wok','hawker','hwk_wok','Take a turn at Uncle Wah’s wok. He has to want to sell the plate.','M2.500 11h15.500c0 5-3 8-7.500 8s-8-3-8-8zM18 12l4-2M7 7c-1.500-2 1-2.500 0-4.500M11 7c-1.500-2 1-2.500 0-4.500M15 7c-1.500-2 1-2.500 0-4.500',pasHawk('ckt')],
  ['tosai','Tosai','bananaleaf','hwk_tosai','Spread the batter thin, in one spiral, and fold it.','M4 18c3-6 9-12 16-14-1 7-6 13-12 16-2 .5-4-.5-4-2zM8 19c3-5 7-10 12-15'],
  ['roti','Flying roti','ovaltower','do_roti','Throw the dough until you can see through it, in the restaurant at the top of the tower.','M3 9c2-5 8-6 13-4s6 6 2 8-5 1-8 2-9-1-7-6zM8 21c0-2 1-3 2-3M16 21c0-2-1-3-1-4M7 9c2-2 5-2 8-1',()=>HAL.eatH.dine],
  ['tarik','Teh tarik','ovaltower','do_tarik','Pull the tea from jug to glass, three long pulls. The canteen is on the second floor.','M14 3h6l-1 5h-4zM15 8c-5 1-7 3-7 7M5 15h7l-1 6H6zM19.500 4.500c2 0 2 2.500-.3 2.500',()=>HAL.eatH.canteen],
  ['laksa','A pot of laksa','peranakan','do_laksa','Cook it from the paste up in the mansion’s kitchen.','M3 11h18c0 5-4 9-9 9s-9-4-9-9zM7 11c0-2 2-3 3-1s3 1 3-1M14 8l6-6M17 9l5-5'],
  ['ketupat','Ketupat','ricemill','pad_ketupat','Weave the little palm-leaf case for the rice.','M12 3.500l8 8.500-8 8.500L4 12zM8 7.700l8 8.600M16 7.700l-8 8.600M12 3.500V1'],
  ['pansuh','Pansuh','longhouse','for_pansuh','Turn the bamboo on the fire until the chicken inside is done.','M3 16L17 4l4 4L7 20zM8 12l4 4M13 7.500l4 4M5 23c-1-1 1-1.500 0-3M11 23c-1-1 1-1.500 0-3']]],
 ['table','Have you eaten?','#8a6a12',[
  ['lemak','Nasi lemak','mamak','my_rice','Sit down at the mamak, order nasi lemak and finish it.','M2.500 17c4 4 15 4 19 0M6 16c0-6 3-9 6-9s6 3 6 9zM2.500 17l3.500-1h12l3.500 1M15 12v.6M11 10v.6M9 13v.6'],
  ['satay','Satay','fes_food','eat_satay','From Pak Mat’s charcoal on Lantern Street. Eat every stick.','M2 22L9 15M7 23l6-6M8 13l6-9 6 6-9 6zM11 9l5 5M13 6l5 5',pasStall('satay')],
  ['cendol','Cendol','fes_food','eat_cendol','Shaved ice, coconut milk, palm sugar. Finish the bowl.','M4 12h16c0 5-3 8-8 8s-8-3-8-8zM6 12c1-5 3-7 6-7s5 2 6 7M9 9c2 1 2 2 4 2M13 7c1 1 2 1 2 3M9 22h6',pasStall('cendol')],
  ['durian','Durian','fes_food','eat_durian','All of it. Everyone will know.','M12 5l2-2.500.5 3.500 3.500-1-1 3.500 3.500.5-2 3 2 3-3.500.5 1 3.500-3.500-1L14 21l-2-2-2 2-.5-3.500L6 18.500 7 15l-3.500-.5 2-3-2-3L7 8 6 4.500l3.500 1L10 2.500z',pasStall('durian')],
  ['leaf','Banana leaf rice','bananaleaf','eat_leaf','Eat with your right hand, then fold the leaf.','M1.500 13C5 5 19 5 22.500 13 19 20 5 20 1.500 13zM1.500 13h21@8.500,10,1.400 @13.500,10,1.400 M9 16h6'],
  ['abc','ABC','hawker','eat_abc','Build your own bowl of mixed ice with Jeeva, and finish it.','M4 13h16l-3 8H7zM6.500 13c0-6 3-10 5.500-10s5.500 4 5.500 10M10 9v.6M13.500 7.500v.6M12.500 10.500v.6',pasHawk('abc')],
  ['toast','Kopi and toast','kopitiam','eat_toast','Kaya toast at a marble table. Dip it in the egg.','M5 10C3 7 5 4 8 4h8c3 0 5 3 3 6v10H5zM8 10h8M8 13.500h8M8 17h5'],
  ['kandar','Nasi kandar','hawker','eat_kandar','Rice from Malik’s stall with every curry poured over.','M3 7c6-4 12-4 18 0M5 6v5M19 6v5M2 11h6v6H2zM16 11h6v6h-6zM10 20h4',pasHawk('kandar')]]],
 ['town','Round the town','#b03a6a',[
  ['beca','Trishaw round','scn_beca','scn_beca','Pedal a full round of the old town with somebody on the seat.','@6,17.500,3.500 @18,17.500,3.500 M6 17.500l3-8h5l4 8M13 9.500l2-4h3M3 9.500h6M3 9.500V5',pasCast('beca','Pak Din')],
  ['train','The hill train','railway','do_train','Buy a ticket at the station and ride the green railcar.','M6 3h12v13H6zM6 9.500h12M9 13h.6M15 13h.6M8 16l-3 6M16 16l3 6M6.500 19h11'],
  ['ferry','The island ferry','trv_quay','do_ferry','Take the little boat across, all the way to the other side.','M3 14h18l-3 5H6zM6 14V9h12v5M10 9V4h4v5M2 22c2-1 4-1 6 0s4 1 6 0 4-1 6 0'],
  ['wall','Painted walls','scn_mural','do_wall','Have your photo taken at one of the painted walls of Old Quay.','M3 4h18v16H3zM3 9h4M17 9h4M3 15h4M17 15h4@12,9.500,2.200 M8 20c0-4 1-6 4-6s4 2 4 6'],
  ['henna','Henna','bazaar','do_henna mkt_henna','Hold still while she draws a pattern on your hand.','M8 22v-5l-4-5c-1-2 1-3 2-1.500L8.500 13V5c0-2 2.200-2 2.200 0v5V3.500c0-2 2.200-2 2.200 0V10V5c0-2 2.200-2 2.200 0v6V7.500c0-1.800 2-1.800 2 0V16l-1.500 3v3M12.500 15v.6M11 17h.6M14 17h.6'],
  ['garland','Flower garland','bananaleaf','do_garland mkt_garland','Thread the whole garland, flower by flower, in the room upstairs.','@12,4.500,2 @17.300,7,2 @19.500,12.300,2 @17,17.500,2 @12,20,2 @7,17.500,2 @4.500,12.300,2 @6.700,7,2 ',()=>hwkFlowerH],
  ['haggle','A fair price','bazaar','mkt_haggle','Bring a price down by a third, with a smile.','M3 13L13 3h8v8L11 21z@17,7,1.500 M8 13l3 3M11 10l3 3'],
  ['feast','Four open houses','scn_fest','scn_feast4','Help all four families at the corner on the same day.','M3 11l9-7 9 7M5.500 10v11h13V10M10 21v-6h4v6M12 4V1.500M8 12h.6M16 12h.6']]]];
// places of worship: a note of the visit and nothing else. No prize, and they don't count towards the book
const PAS_Q=['mosque','surau','cntemple','hindutemple','cavetemple','church'], PAS_QI='#4b5a63';
const PAS_PAY=60, PAS_ALL=250;
const PAS_L=PAS_P.flatMap(([pg,,ink,L],n)=>L.map((s,i)=>({id:s[0],n:s[1],at:s[2],by:s[3].split(' '),how:s[4],d:pasPath(s[5]),hf:s[6],...s[7],pg,ink,i,sq:(n+i)%3===1,r:[-9,6,-4,10,-7,4,8,-5][(i+n*3)%8]}))), PAS_ID=Object.fromEntries(PAS_L.map(s=>[s.id,s])), PAS_BY={}; for(const s of PAS_L) for(const m of s.by) (PAS_BY[m]=PAS_BY[m]||[]).push(s);
const PAS_S={p:null,s:null,ok:false,t:0};
// ---- the book in the save, checked on the way in
function pasBook(){ const B=appBook('passport'); if(!B.s||typeof B.s!=='object'||Array.isArray(B.s)) B.s={}; if(!Array.isArray(B.p)) B.p=[]; return B; }
const pasGot=id=>{ const d=pasBook().s[id]; return typeof d==='number'&&d>0?d:0; }, pasNum=pg=>PAS_L.reduce((n,s)=>n+((!pg||s.pg===pg)&&pasGot(s.id)?1:0),0);
// the rain stops this one just now
const pasWet=(s,p)=>!!(s.wet??(p&&p.rain))&&expRain();
const pasHours=s=>s.hf?s.hf():(p=>p?p.H:null)(expGet(s.at));
function pasStamp(s,day,quiet){ const B=pasBook(); if(pasGot(s.id)) return false; B.s[s.id]=max(1,floor(day)||1); if(PHONE.on&&PHONE.app==='passport') PHONE.dirty=true; if(!quiet){ const n=pasNum(s.pg); PHONE.banner(s.ink,'P','Passport',`New stamp: ${s.n}. ${n} of 8 on this page.`,'passport'); PAS_S.t=5; SAVE.write(); } return true; }
const pasVisit=k=>{ if(!PAS_Q.includes(k)) return; const B=pasBook(); if(!B.s['q_'+k]) B.s['q_'+k]=GAME.day; };
// a save from before the Passport: herMark has kept the last day of everything it ever heard of
function pasSync(){ PAS_S.ok=true; const H=STAT.her; if(!H||typeof H!=='object') return; let n=0; for(const m in H) if(PAS_BY[m]) for(const s of PAS_BY[m]) if(pasStamp(s,typeof H[m]==='number'?H[m]:GAME.day,true)) n++; if(n){ PHONE.banner('#a8324a','P','Passport',`${n} ${n===1?'stamp':'stamps'} for what you have done before.`,'passport'); PAS_S.t=5; } }
// a full page pays once, ever, and so does the full book. Never in the middle of a job: nothing is saved then
function pasPay(){ const B=pasBook(); for(const [pg,t] of PAS_P) if(!B.p.includes(pg)&&pasNum(pg)===8){ B.p.push(pg); PL.pay(PAS_PAY,`a full page in your passport`); sfx.win(); PHONE.banner('#a8324a','P','Passport',`The page “${t}” is full. ${fmtMoney(PAS_PAY)} for you.`,'passport'); SAVE.write(); return true; }
  if(!B.p.includes('book')&&PAS_L.every(s=>pasGot(s.id))){ B.p.push('book'); PL.pay(PAS_ALL,'a full passport'); sfx.win(); PHONE.banner('#a8324a','P','Passport',`Every stamp in the book! ${fmtMoney(PAS_ALL)}, and a handshake.`,'passport'); SAVE.write(); return true; } return false; }

// ---------------------------------------------------------------- Passport: the drawings and the screens
// an ink stamp: a round or square double ring, the drawing, the day along the foot. Not there yet: only a thin dashed outline
function pasInk(d,ink,o={}){ const day=o.day,W=day?`DAY ${day}`:'',ring=o.sq?`<rect x="9" y="9" width="102" height="102" rx="13"/>${day?'<rect x="16" y="16" width="88" height="88" rx="8" stroke-width="1.500"/>':''}`:`<circle cx="60" cy="60" r="52"/>${day?'<circle cx="60" cy="60" r="45" stroke-width="1.500"/>':''}`;
  return `<svg class="p-k${o.on?' on':''}" viewBox="0 0 120 120" style="color:${o.on?ink:'#9aa3a8'}${o.on?`;transform:rotate(${o.r||0}deg)`:''}" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="${o.on?3.5:2}"${o.on?'':' stroke-dasharray="5 6"'}>${ring}</g><g fill="none" stroke="currentColor" stroke-width="${o.on?1.7:1.3}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${day?'33 22) scale(2.250':'27 27) scale(2.750'})">${d}</g>${day?`<text x="60" y="93" text-anchor="middle" fill="currentColor" font-size="${W.length>7?13:15}" font-weight="800" letter-spacing=".5">${W}</text>`:''}</svg>`; }
const pasInkOf=s=>pasInk(`<path d="${s.d}"/>`,s.ink,{on:!!pasGot(s.id),day:pasGot(s.id),sq:s.sq,r:s.r});
const pasWhere=s=>{ const p=expGet(s.at); return p?p.n:''; };
function pasCard(s){ const d=pasGot(s.id); return `<div class="p-c"><button type="button" class="p-s" data-act="stamp" data-v="${s.id}" aria-label="${esc(s.n)}">${pasInkOf(s)}<b>${esc(s.n)}</b><span>${esc(pasWhere(s))}</span>${d?'':`<span class="p-h">${esc(s.no&&s.no()||(s.ex||'')+expText(pasHours(s)))}</span>`}</button>${d?'':`<button type="button" class="p-r" data-act="route" data-v="${s.id}">Set the route</button>`}</div>`; }
function pasCover(){ const n=pasNum(),B=pasBook(),q=PAS_Q.filter(k=>expSeen().has(k)).length; return `${appTop('Passport')}<div class="scroll"><div class="p-d"><div class="p-v"><div><small>Cinder Bay</small><b>${n} of ${PAS_L.length}</b><span>stamps</span></div>${pasInk('<path d="'+pasPath('@12,12,9 M3 12h18M12 3c-6 5-6 13 0 18M12 3c6 5 6 13 0 18')+'"/>','#f3d9a8',{on:true,r:-8})}</div>
  ${PAS_P.map(([id,t,ink,L])=>{ const k=pasNum(id),paid=B.p.includes(id); return `<button type="button" class="box p-g" data-act="page" data-v="${id}" style="--c:${ink}"><div><h3>${esc(t)}</h3><p>${paid?`Full. ${fmtMoney(PAS_PAY)} paid`:`${k} of ${L.length} · ${fmtMoney(PAS_PAY)} when it is full`}</p></div><i>${L.map(s=>`<u class="${pasGot(s[0])?'on':''}"></u>`).join('')}</i></button>`; }).join('')}
  <button type="button" class="box p-g" data-act="page" data-v="quiet" style="--c:${PAS_QI}"><div><h3>Quiet visits</h3><p>${q?`${q} of ${PAS_Q.length} places of worship seen`:'Places of worship that welcome visitors'}</p></div></button>
  <p class="p-n">${B.p.includes('book')?`Your book is full, and the ${fmtMoney(PAS_ALL)} is paid.`:`Fill the whole book for ${fmtMoney(PAS_ALL)} more.`} You get a stamp the first time you finish something.</p></div></div>`; }
function pasPage(pg){ if(pg==='quiet') return `${appTop('Quiet visits',{back:true})}<div class="scroll"><div class="p-d"><p class="p-n">Places of worship are glad to have visitors. Dress neatly, take your shoes off where you are asked to, and keep your voice low. This is only a note of the day you came.</p><div class="p-w">${PAS_Q.map(k=>{ const p=expGet(k); if(!p) return ''; const on=expSeen().has(k),d=pasGot('q_'+k),g=p.ch&&GLYPHS.has(p.ch)?`<g transform="translate(12 12) scale(11)" stroke="none">${GLYPHS.get(p.ch).map(l=>`<path fill="currentColor"${l.evenodd?' fill-rule="evenodd"':''} d="${l.d}"/>`).join('')}</g>`:EXP_PIC.c; return `<div class="p-c"><button type="button" class="p-s" data-act="see" data-v="${k}">${pasInk(g,PAS_QI,{on,day:on?d:0})}<b>${esc(p.n)}</b><span>${on?'Visited':esc(p.A)}</span>${on?'':`<span class="p-h">${esc(p.no?`${expText(p.H)}, outside prayer`:expText(p.H))}</span>`}</button>${on?'':`<button type="button" class="p-r" data-act="to" data-v="${k}">Set the route</button>`}</div>`; }).join('')}</div></div></div>`;
  const P=PAS_P.find(q=>q[0]===pg),B=pasBook(),n=pasNum(pg); return `${appTop(P[1],{back:true,sub:`${n} of ${P[3].length} stamps`})}<div class="scroll"><div class="p-d"><p class="p-n">${B.p.includes(pg)?`This page is full, and the ${fmtMoney(PAS_PAY)} is paid.`:`Fill the page for ${fmtMoney(PAS_PAY)}, once.`}</p><div class="p-w">${PAS_L.filter(s=>s.pg===pg).map(pasCard).join('')}</div></div></div>`; }
function pasOne(s){ const d=pasGot(s.id),p=expGet(s.at),H=pasHours(s),m=p?expAim(p).m:0,no=s.no&&s.no()||(s.hf===undefined&&p&&p.no?p.no():null),in_=expIn(H,GAME.hour),wet=pasWet(s,p)&&in_,rn=s.wet??(p&&p.rain); return `${appTop(s.n,{back:true,sub:PAS_P.find(q=>q[0]===s.pg)[1]})}<div class="scroll"><div class="p-d"><div class="box p-o">${pasInkOf(s)}<p>${d?`You got this stamp on day ${d}.`:'Not stamped yet.'}</p></div>
  <div class="box"><h3>How to get it</h3><p>${esc(s.how)}</p></div>${p?`<div class="box"><h3>${esc(p.n)}</h3><p>${esc(p.A)} · ${m<45?'you are here':appKm(m)}</p><p class="${in_&&!wet&&!no?'p-y':'p-x'}">${esc(no||(wet?'Waiting for the rain to stop':H||!p.any?expNow(H):'Any time'))}</p><p>${esc((s.ex||'')+expText(H))}${rn?'. Not in the rain':''}</p></div>
  ${m<45?'':appBtn('route',s.id,'Set the route')}${appBtn('see',p.k,'About the place','ghost')}`:''}</div></div>`; }

APP.passport={name:'Passport',bg:'linear-gradient(160deg,#a8324a,#6b1d33)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="3.4"/><path d="M9 17.3h6"/></svg>',
  live:4,
  view(){ const s=PAS_S.s&&PAS_ID[PAS_S.s]; return s?pasOne(s):PAS_S.p?pasPage(PAS_S.p):pasCover(); },
  at(){ return PAS_S.s?'s:'+PAS_S.s:PAS_S.p?'p:'+PAS_S.p:'cover'; },
  open(){ PAS_S.p=PAS_S.s=null; },
  after(v){ if(PAS_S.back&&!PAS_S.s) expPut(v,PAS_S.back); PAS_S.back=0; },
  back(){ if(PAS_S.s){ PAS_S.s=null; PAS_S.back=PAS_S.y; return true; } if(PAS_S.p){ PAS_S.p=null; return true; } return false; },
  act(a,v){ const go=k=>{ const p=expGet(k); if(p){ expAim(p); appPin(p.x,p.z,p.near?p.near.n:p.n); } };
    if(a==='page'&&(v==='quiet'||PAS_P.some(q=>q[0]===v))){ PAS_S.p=v; sfx.click(); } else if(a==='stamp'&&PAS_ID[v]){ PAS_S.y=expKeep(); PAS_S.s=v; sfx.click(); }
    else if(a==='route'&&PAS_ID[v]) go(PAS_ID[v].at); else if(a==='to') go(v); else if(a==='see'&&expGet(v)){ sfx.click(); EXP_S.p=v; EXP_S.y=0; PHONE.go('explore'); return; } PHONE.dirty=true; },
  did(id){ const L=PAS_BY[id]; if(L) for(const s of L) pasStamp(s,GAME.day); },
  tick(dt){ if(GAME.state!=='play'||PL.dead||!PL.look) return; if(!PAS_S.ok) pasSync(); PAS_S.t-=dt; if(PAS_S.t<0){ PAS_S.t=1.5; if(!STORY.cur&&pasPay()) PAS_S.t=5; } },
  reset(){ Object.assign(PAS_S,{p:null,s:null,ok:false,t:4}); },
  css:`#phone .passport .p-d{padding:4px 16px 18px;display:flex;flex-direction:column;gap:12px}#phone .passport .p-v{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(150deg,#8f2a40,#5a182b);color:#f7e6c8;border-radius:20px;padding:16px 20px}#phone .passport .p-v small{display:block;font-size:14px;letter-spacing:.04em;opacity:.85}#phone .passport .p-v b{display:block;font-size:34px;line-height:1.1;letter-spacing:-.02em}#phone .passport .p-v span{font-size:15px;opacity:.85}#phone .passport .p-v svg{width:92px;height:92px}
#phone .passport .p-g{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border-left:6px solid var(--c)}#phone .passport .p-g div{flex:1;min-width:0}#phone .passport .p-g i{display:grid;grid-template-columns:repeat(4,12px);gap:5px;flex:none}#phone .passport .p-g u{width:12px;height:12px;border-radius:50%;border:2px solid var(--c);opacity:.4}#phone .passport .p-g u.on{background:var(--c);opacity:1}
#phone .passport .p-n{font-size:14px;color:#5d666c;padding:0 4px;line-height:1.4}
#phone .passport .p-w{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}#phone .passport .p-c{background:#fffdf7;border-radius:18px;padding:12px 8px 10px;display:flex;flex-direction:column;box-shadow:0 1px 3px #0000000f}#phone .passport .p-s{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:1px;width:100%}#phone .passport .p-s b{font-size:15px;line-height:1.25;margin-top:6px}#phone .passport .p-s span{font-size:13px;color:#5d666c;line-height:1.3}
#phone .passport .p-k{width:112px;height:112px;display:block}#phone .passport .p-k.on{opacity:.88}#phone .passport .p-r{margin-top:8px;min-height:40px;border-radius:12px;background:#f3e4e7;color:#8f2a40;font-weight:700;font-size:14px;text-align:center}
#phone .passport .p-o{display:grid;justify-items:center;gap:8px;text-align:center}#phone .passport .p-o svg{width:168px;height:168px}#phone .passport .btn:not(.ghost){background:#8f2a40}#phone .passport .p-y{color:#12795b!important;font-weight:700}#phone .passport .p-x{color:#b5432e!important;font-weight:700}` };
