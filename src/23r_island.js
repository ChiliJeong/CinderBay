// ============================================================ Hornbill Island: the land across the north strait
// A second island, reached by a bridge at the top of the downtown avenue. Everything north of z = PULZ belongs to it: its own shape,
// heights, colours, roads, lots and greenery, all worked out here with dice of its own, so the city to the south is not moved by an inch.
// Its five districts:
//   Old Quay        a harbour town of shophouses with covered walkways (five-foot ways), a clock tower, markets and jetties
//   Paddy Flats     rice fields, wooden houses on stilts, a palace of carved timber
//   Tea Hills       tea in rows along the slopes, a factory, a hill railway halt
//   The Rainforest  tall forest, limestone hills, a longhouse, a cave temple
//   Fisher Cove     a sandy bay: boatyard, crackers drying in the sun, a turtle hatchery, a fishing platform out at sea
// The big places are built exactly as those of 23n_heritage.js are: read the contract at the top of that file (the frame, HER_EXT.<key>, VEN.<key>
// and the helpers). PUL_DEF below is this island's list. What is new here:
//   mode 'pier'     the place stands over the sea on a deck of planks: o.yc = o.yg is the deck, there is no ground under it, only water (y 0) and
//                   the sea bed. D.neck: that many metres next to the road are only a gangway (|lx|<PUL_NECK) and not a full width deck
//   D.sw, D.porch   the width of the front steps and the depth of the porch, when not the usual
//   o.lot           what is yours to furnish outside, as always; the ground in it is level with the pavement
//   HER_GLYPH.<key>=[{d:'…'}]     a place's symbol on the map (else its first letter): set it at the top level of your own file
//   pulSign(mb,o,lx,y,lz,w,key)   herSign and herBoard work with these keys too
//   pulCell(n,fn)   one of four spare cells of the sign atlas (256 x 248 px): see the end of this file

const PULZ=-776, PUL_NECK=1.5;
const pulR=(()=>{ let s=40127; return ()=>(s=s*16807%2147483647)/2147483647; })();   // its own dice
const PUL={sites:[],homes:[],arc:[],paddy:null,lots:false,town:[]};
const pulDice=f=>(...a)=>{ const keep=rnd; rnd=pulR; try{ return f(...a); } finally{ rnd=keep; } };

// ---------------------------------------------------------------- the shape of the land
const PUL_COAST=[[-262,-872],[-180,-868],[-90,-867],[0,-867],[90,-867],[180,-868],[250,-874],[330,-900],[415,-936],[492,-985],[548,-1048],[606,-1085],[650,-1140],[668,-1215],[640,-1295],[575,-1348],[495,-1368],[438,-1412],[392,-1478],[318,-1528],[232,-1546],[140,-1532],[50,-1556],[-50,-1576],[-150,-1566],[-245,-1580],[-335,-1602],[-435,-1592],[-522,-1540],[-588,-1458],[-612,-1362],[-600,-1270],[-622,-1185],[-616,-1092],[-572,-1010],[-496,-952],[-410,-915],[-325,-888]];
let pulShore=null;
function pulD(x,z){ if(!pulShore){ const P=myLoop(PUL_COAST,3); pulShore={P,x0:-760,x1:760}; } if(x<-740||x>740||z>-800||z<-1690) return -80;
  const d=-myPolyD(pulShore.P,x,z); return d>70||d<-40?d:d+2.6*sin(x*.05+z*.021)+1.7*sin(z*.083-x*.031); }
const pulHump=(x,z,cx,cz,rx,rz,h)=>h*exp(-pow((x-cx)/rx,2)-pow((z-cz)/rz,2));
// the lie of the land, which the roads follow
function pulEl(x,z){ return 4.3+pulHump(x,z,0,-1100,330,75,3.6)+pulHump(x,z,45,-1425,165,105,36)+pulHump(x,z,235,-1440,115,80,17)+pulHump(x,z,-420,-1500,130,85,17)+pulHump(x,z,-250,-1470,95,80,13)-1.1*smooth(-255,-320,x)*smooth(-1290,-1230,z); }
// limestone hills, steep as walls, standing clear of the roads: x, z, radius, height
const PUL_KARST=[[-392,-1540,40,46],[-330,-1532,36,58],[-268,-1520,34,40],[-560,-1430,30,40],[-575,-1352,24,30],[-440,-1372,26,34],[-385,-1360,20,24],[-478,-1500,28,34],[-205,-1500,26,28]];
const pulTown=(x,z)=>abs(x)<268&&z>-1128;
function pulDistrict(x,z){ if(z>-866&&abs(x)<14) return 'Hornbill Bridge'; if(pulD(x,z)<-34) return 'Open water'; if(pulTown(x,z)) return 'Old Quay'; if(x<-190&&z<-1282+max(0,-(x+330))*.12) return 'The Rainforest'; if(x<-190) return 'Paddy Flats'; if(x>262&&z>-1330||x>330) return 'Fisher Cove'; return 'Tea Hills'; }
const PUL_LABELS=[[[0,-1003],0,'Old Quay',1],[[-420,-1150],0,'Paddy Flats',1],[[30,-1385],0,'Tea Hills',1],[[-410,-1490],0,'The Rainforest',1],[[410,-1160],0,'Fisher Cove',1]];
// how much of a harbour wall, a town and wild country a place is, 0 to 1, without a jump from one to the next
const pulQuay=(x,z)=>smooth(276,236,abs(x))*smooth(-930,-900,z), pulTownly=(x,z)=>smooth(-6,34,min(268-abs(x),z+1128)), pulWild=(x,z)=>smooth(-1262,-1345,z)*smooth(395,300,x);
function pulH(x,z){ const d=pulD(x,z),quay=pulQuay(x,z); if(d<=0) return max(-10,d*lerp(.3,.9,quay)-.35); pulPlan();
  const el=pulEl(x,z),rocky=pulWild(x,z); let h=lerp(-.35,el,lerp(pow(sat(d/lerp(36,17,rocky)),lerp(1.1,.8,rocky)),smooth(0,7,d),quay));
  const wild=smooth(5,30,d)*lerp(lerp(lerp(.16,.32,smooth(-200,240,x)),1,rocky),.12,pulTownly(x,z)); h+=(fbm(x*.021+13,z*.021+4,3)-.5)*8*wild;
  for(const [cx,cz,r,t] of PUL_KARST){ const q=len2(x-cx,z-cz); if(q<r*1.35){ const a=atan2(z-cz,x-cx),R_=r*(1+.13*sin(a*3+cx)+.08*sin(a*7+cz)); h+=t*smooth(R_,R_*.42,q)*(.8+.4*vnoise(x*.09,z*.09)); } }
  // the lots of the big places are level with the pavement, and so are the rice fields with each other
  for(const s of PUL.sites){ const dx=x-s.x,dz=z-s.z,q=max(abs(dx*s.c-dz*s.s)-s.hx,abs(dx*s.s+dz*s.c)-s.hz); if(q<13&&!s.pier) h=lerp(s.y,h,smooth(1.5,13,q)); }
  const p=pulPaddy(x,z); if(p) h=lerp(h,PUL_WET-.42,smooth(0,2.5,p.d)); return h; }

// ---------------------------------------------------------------- the ground's colours
function pulGround(x,z,h,sl){ const d=pulD(x,z),n=fbm(x*.02+50,z*.02+20,3),n2=vnoise(x*.11,z*.11),D=pulDistrict(x+(n2-.5)*22,z+(n-.5)*50);
  const town=smooth(-16,9,min(250-abs(x),z+1112)+(n-.5)*26),paved=d<13?mixc(hex(0x8d867a),hex(0x6f695f),n2):mixc(hex(0xb3a68e),hex(0x9a8d76),n2); if(town>=1) return paved;
  const rocky=D==='The Rainforest'||D==='Tea Hills',sand=mixc(hex(0xe2cf9f),hex(0xcdb685),n2),lime=mixc(hex(0xb9b4a4),hex(0x8d8a7c),vnoise(x*.2,h*.35+z*.2));
  if(h<.5) return rocky?mixc(hex(0x5d574c),hex(0x7a7263),n2):sand;
  let g=mixc(hex(0x4f7a34),hex(0x7f9a45),sat(n*1.6-.3+n2*.25)); if(D==='The Rainforest') g=mixc(hex(0x2f4a24),hex(0x56603a),sat(n2*.7+n*.4)); else if(D==='Tea Hills') g=mixc(hex(0x4c7a33),hex(0x8a7a4a),sat(n2*.9-.2)); else if(D==='Paddy Flats') g=mixc(hex(0x5f8a38),hex(0x8fa04c),n2);
  if(!rocky) g=mixc(sand,g,smooth(17,31,d+n2*9)); const p=D==='Paddy Flats'&&pulPaddy(x,z); if(p) g=mixc(g,hex(0x5a4a32),sat(p.d));
  if(town>0) g=mixc(g,paved,town); return mixc(g,D==='The Rainforest'?lime:mixc(hex(0x7a6248),hex(0x94785a),n2),smooth(D==='The Rainforest'?.62:.75,1.15,sl)); }

// ---------------------------------------------------------------- roads
// each run is a list of points; a point used twice is one crossing. kind 0 lane, 1 street, 2 avenue
const PUL_ROADS=[
 // town: from the bridge up the middle, and the streets across
 [2,[0,-890],[0,-952],[0,-1018],[0,-1086]],
 [1,[-200,-890],[-130,-890],[-62,-890],[0,-890],[62,-890],[130,-890],[200,-890]],[1,[-200,-952],[-130,-952],[-62,-952],[0,-952],[62,-952],[130,-952],[200,-952]],
 [1,[-200,-1018],[-130,-1018],[0,-1018],[62,-1018],[130,-1018],[200,-1018]],[1,[-200,-1086],[-130,-1086],[-62,-1086],[0,-1086],[62,-1086],[130,-1086],[200,-1086]],
 [1,[-200,-890],[-200,-952],[-200,-1018],[-200,-1086]],[1,[200,-890],[200,-952],[200,-1018],[200,-1086]],[1,[-130,-890],[-130,-952],[-130,-1018],[-130,-1086]],[1,[62,-890],[62,-952],[62,-1018],[62,-1086]],
 [0,[-62,-890],[-62,-952]],[0,[130,-890],[130,-952]],[0,[130,-1018],[130,-1086]],
 // the coast road west, round the rice fields
 [1,[-200,-952],[-256,-958],[-310,-982],[-364,-1006],[-420,-1016],[-474,-1036],[-516,-1078],[-534,-1134],[-520,-1190],[-476,-1236],[-420,-1260],[-362,-1268],[-306,-1254],[-262,-1214],[-242,-1160],[-200,-1086]],
 [0,[-364,-1006],[-374,-1068],[-384,-1132],[-392,-1196],[-420,-1260]],[0,[-242,-1160],[-314,-1140],[-384,-1132],[-460,-1128],[-534,-1134]],
 // through the forest
 [1,[-476,-1236],[-514,-1288],[-522,-1344],[-500,-1400],[-452,-1432],[-402,-1442],[-338,-1440],[-284,-1430],[-236,-1406],[-192,-1370],[-150,-1336]],
 // up the tea hill and down the other side
 [1,[0,-1086],[2,-1140],[12,-1190],[-8,-1240],[-52,-1276],[-102,-1302],[-150,-1336],[-164,-1390],[-138,-1440],[-90,-1466],[-34,-1470],[14,-1448],[48,-1410],[88,-1372],[136,-1366],[180,-1392],[222,-1424],[268,-1424],[310,-1392],[352,-1346],[390,-1296],[420,-1240]],
 [1,[12,-1190],[64,-1214],[118,-1230],[174,-1236],[230,-1230],[286,-1216],[336,-1186],[366,-1118]],
 // the cove
 [1,[200,-952],[256,-956],[312,-972],[364,-992],[412,-1018],[452,-1056],[478,-1104],[476,-1160],[454,-1206],[420,-1240]],[1,[200,-1086],[256,-1100],[312,-1112],[366,-1118],[422,-1112],[478,-1104]],
 [0,[478,-1104],[534,-1116],[584,-1148],[602,-1204],[580,-1258],[528,-1286],[470,-1280],[420,-1240]]];
function pulGraph(A){ const nn=NODES.length,ne=EDGES.length,at={},N=([x,z])=>{ const k=x+','+z; if(at[k]) return at[k];
    // the plan is drawn square; the streets themselves bend a little
    const wx=pulTown(x,z)?7*sin(z*.021)+4*sin(x*.03+z*.01):0,wz=pulTown(x,z)?6*sin(x*.017+1)-3:0,X=x+(x===0?0:wx),Z=z+(z===-890&&x===0?0:wz); return at[k]=mkNode(X,Z,pulEl(X,Z)); };
  const B=N([0,-890]); { const n=9; let p=A; for(let i=1;i<=n;i++){ const t=i/n,q=i===n?B:mkNode(lerp(A.x,B.x,t),lerp(A.z,B.z,t),lerp(A.y,B.y,t)+11*sin(t*PI)); mkEdge(p,q,3,{deg:270}); p=q; } PUL.bridge={A,B,n,e:EDGES.slice(ne)}; }
  for(const [k,...P] of PUL_ROADS) for(let i=1;i<P.length;i++){ const a=N(P[i-1]),b=N(P[i]); mkEdge(a,b,k,{deg:270,town:pulTown(...P[i-1])&&pulTown(...P[i])&&abs(P[i-1][0])<201&&abs(P[i][0])<201&&P[i][1]>-1090?1:0,quay:P[i][1]===-890&&P[i-1][1]===-890?1:0}); }
  const Ns=NODES.slice(nn),Es=EDGES.slice(ne); for(const n of Ns) n.far=true; for(const e of Es) e.far=true; PUL.N=Ns; PUL.E=Es; PUL.N0=nn;
  // no climb steeper than one in eight: the steep ones pull their ends together
  for(let k=0;k<60;k++) for(const e of Es){ if(e.br) continue; const m=e.len*(e.town?.06:.115),dy=e.b.y-e.a.y; if(abs(dy)>m){ const c=(abs(dy)-m)/2*sign(dy)*.6; if(e.a!==B) e.a.y+=c; if(e.b!==B) e.b.y-=c; } } }

// ---------------------------------------------------------------- the big places. at: [x,z] about where the middle of the lot should be; the rest as in HER_DEF
const PUL_DEF={
  // Old Quay
  clanhouse:{name:'HARMONY CLAN HOUSE',at:[-165,-985],w:18,d:22,side:2,back:1.5,front:9,mode:'court',rise:.45,st:3,fl:1,ifh:5.6,door:[2.2,2.8,'door'],col:0xb5402f,roof:0x3e6f5a},
  peranakan:{name:'THE JADE MANSION',at:[-165,-1052],w:16,d:24,side:2.2,back:1.5,front:7,mode:'court',rise:.45,st:0,fl:2,ifh:4,door:[1.8,2.6,'door'],col:0x4f9a86,roof:0xa34a2c},
  clanjetty:{name:'THE CLAN JETTY',at:[-96,-845],w:14,d:14,side:5,back:8,front:14,mode:'pier',neck:9,rise:0,st:6,fl:1,ifh:3.4,door:[1.5,2.3,'door'],col:0x8a6a48,roof:0x8f8a82},
  hawker:{name:'QUAYSIDE HAWKER CENTRE',at:[31,-918],w:24,d:20,side:2,back:1,front:5,mode:'court',rise:.3,st:3,fl:1,ifh:5,door:[2.8,2.7,'shop'],col:0xe8e0cc,roof:0x2f7a72},
  wetmarket:{name:'OLD QUAY MARKET',at:[131,-970],w:26,d:20,side:2,back:1.2,front:5.5,mode:'court',rise:.3,st:3,fl:1,ifh:5.4,door:[2.8,2.8,'shop'],col:0xd9b26a,roof:0x9a4a32},
  townhall:{name:'CLOCK TOWER HALL',at:[-32,-985],w:20,d:16,side:3,back:2,front:9,mode:'court',rise:.6,st:2,fl:2,ifh:4.6,door:[2.4,3,'door'],col:0xf1e7d2,roof:0x7a4a3a},
  bananaleaf:{name:'BANANA LEAF HOUSE',at:[31,-1032],w:11,d:15,side:.2,back:.5,front:.5,mode:'flush',rise:0,st:0,fl:2,ifh:3.6,door:[1.8,2.4,'shop'],col:0xe08a3c,roof:0x9a4a32},
  bazaar:{name:'JASMINE BAZAAR',at:[96,-1050],w:18,d:16,side:1.5,back:1,front:4.5,mode:'court',rise:.3,st:3,fl:1,ifh:5,door:[2.4,2.7,'shop'],col:0xc23f6a,roof:0xe0a63c},
  railway:{name:'HORNBILL STATION',at:[32,-1112],w:32,d:15,side:2,back:9,front:6,mode:'court',rise:.45,st:2,fl:1,ifh:6,door:[2.6,3,'shop'],col:0xf3e9d6,roof:0x7a4a3a},
  ferryterm:{name:'QUAY FERRY TERMINAL',at:[96,-848],w:20,d:13,side:3,back:9,front:6,mode:'pier',neck:0,rise:0,st:3,fl:1,ifh:4.4,door:[2.6,2.6,'shop'],col:0xe9e3d2,roof:0x2f6f8a},
  // Paddy Flats
  ricemill:{name:'GOLDEN SHEAF RICE MILL',at:[-330,-970],w:20,d:15,side:3,back:2,front:8,mode:'court',rise:.3,st:4,fl:1,ifh:6.4,door:[2.8,2.9,'shop'],col:0xa8583c,roof:0x8d8f8c},
  commhall:{name:'VILLAGE HALL',at:[-452,-1002],w:24,d:17,side:3,back:2,front:8,mode:'court',rise:.35,st:3,fl:1,ifh:7,door:[2.4,2.7,'shop'],col:0xe6dfa8,roof:0x2f6a4a},
  palace:{name:'THE TIMBER PALACE',at:[-420,-1046],w:26,d:18,side:5,back:4,front:15,mode:'grass',rise:1.7,sw:5,porch:3.4,st:6,fl:1,ifh:4.6,door:[2,2.7,'door'],col:0x5f3a22,roof:0x3a3634},
  surau:{name:'PADDY FLATS PRAYER HOUSE',at:[-548,-1168],w:10,d:12,side:3.5,back:3,front:8,mode:'grass',rise:1,sw:2.4,porch:2.2,st:6,fl:1,ifh:4,door:[1.5,2.3,'door'],col:0xe9e4d2,roof:0x2f7a62},
  kerissmith:{name:'BLADE AND SILVER',at:[-300,-1280],w:12,d:11,side:3,back:2.5,front:7,mode:'court',rise:.25,st:3,fl:1,ifh:4.6,door:[1.9,2.4,'shop'],col:0x8a6a4a,roof:0x6a4030},
  // Tea Hills
  teafactory:{name:'CLOUD HILL TEA FACTORY',at:[90,-1255],w:26,d:15,side:3,back:2,front:9,mode:'court',rise:.35,st:3,fl:2,ifh:4.4,door:[2.4,2.7,'shop'],col:0xf1ede0,roof:0x3f7a58},
  teahouse:{name:'CLOUD HILL TEA HOUSE',at:[112,-1346],w:15,d:12,side:4,back:3,front:7,mode:'court',rise:.35,st:6,fl:1,ifh:3.8,door:[1.9,2.5,'shop'],col:0xf4eee0,roof:0x2f3a34},
  strawberry:{name:'RED HILL STRAWBERRY FARM',at:[205,-1255],w:22,d:12,side:3,back:2,front:8,mode:'court',rise:.2,st:3,fl:1,ifh:4.4,door:[2,2.4,'shop'],col:0xe6efe8,roof:0xc9d8d4},
  hillhalt:{name:'CLOUD HILL HALT',at:[-70,-1310],w:15,d:8,side:3,back:8,front:6,mode:'court',rise:.35,st:3,fl:1,ifh:3.9,door:[1.7,2.4,'door'],col:0xf0e2bd,roof:0x7a3a2c},
  // The Rainforest
  longhouse:{name:'THE LONGHOUSE',at:[-312,-1408],w:38,d:14,side:3,back:3,front:9,mode:'grass',rise:2.1,sw:2.4,porch:3.6,st:6,fl:1,ifh:4,door:[1.5,2.3,'door'],col:0x7a5636,roof:0x8a7650},
  cavetemple:{name:'HUNDRED STEPS CAVE',at:[-368,-1478],w:18,d:20,side:3,back:1,front:23,mode:'court',rise:6.4,sw:6,porch:3,st:3,fl:1,ifh:9,door:[3.2,3.6,'shop'],col:0xa8a294,roof:0x8d8a7c},
  orangasli:{name:'FOREST CRAFT HOUSE',at:[-545,-1310],w:13,d:11,side:4,back:3,front:8,mode:'grass',rise:1.2,sw:2.2,porch:2.4,st:6,fl:1,ifh:3.8,door:[1.5,2.2,'door'],col:0x9a7c4e,roof:0x8f7a48},
  ranger:{name:'RAINFOREST RANGER STATION',at:[-484,-1382],w:14,d:11,side:3.5,back:3,front:7,mode:'court',rise:.6,st:6,fl:1,ifh:3.8,door:[1.6,2.4,'door'],col:0x5f7a4a,roof:0x3a4a34},
  // Fisher Cove
  keropok:{name:'SALTWIND CRACKER WORKS',at:[390,-1096],w:17,d:12,side:4,back:2.5,front:8,mode:'court',rise:.25,st:3,fl:1,ifh:4.6,door:[2.2,2.5,'shop'],col:0x5fa3ad,roof:0x9a8f80},
  boatyard:{name:'COVE BOATYARD',at:[448,-1002],w:22,d:16,side:3,back:8,front:7,mode:'court',rise:.2,st:4,fl:1,ifh:7,door:[3,3,'shop'],col:0x7a8f9a,roof:0x6f7a7f},
  turtle:{name:'TURTLE BEACH HATCHERY',at:[610,-1170],w:13,d:11,side:4,back:5,front:7,mode:'grass',rise:.6,sw:3,porch:2.4,st:6,fl:1,ifh:3.8,door:[1.8,2.4,'door'],col:0xe9d9a8,roof:0x8f7a48},
  kelong:{name:'THE KELONG',at:[690,-1240],w:14,d:12,side:7,back:8,front:86,mode:'pier',neck:78,rise:0,st:6,fl:1,ifh:3.4,door:[1.5,2.3,'door'],col:0x8a6a48,roof:0x8f8a82}};
const PUL_MAP={clanhouse:'Harmony Clan House',peranakan:'The Jade Mansion',clanjetty:'The Clan Jetty',hawker:'Quayside Hawker Centre',wetmarket:'Old Quay Market',townhall:'Clock Tower Hall',bananaleaf:'Banana Leaf House',bazaar:'Jasmine Bazaar',railway:'Hornbill Station',ferryterm:'Quay Ferry Terminal',
  ricemill:'Golden Sheaf Rice Mill',commhall:'Village Hall',palace:'The Timber Palace',surau:'Paddy Flats Prayer House',kerissmith:'Blade and Silver',teafactory:'Cloud Hill Tea Factory',teahouse:'Cloud Hill Tea House',strawberry:'Red Hill Strawberry Farm',hillhalt:'Cloud Hill Halt',
  longhouse:'The Longhouse',cavetemple:'Hundred Steps Cave',orangasli:'Forest Craft House',ranger:'Rainforest Ranger Station',keropok:'Saltwind Cracker Works',boatyard:'Cove Boatyard',turtle:'Turtle Beach Hatchery',kelong:'The Kelong'};
// lots for them, chosen from the road plan alone, before there is any ground to stand on: the ground is then made level there
function pulPlan(){ if(PUL.planned) return; PUL.planned=true; for(const key in PUL_DEF){ const D=PUL_DEF[key],lw=D.w/2+D.side,ld=D.d+D.back+D.front,[px,pz]=D.at,pier=D.mode==='pier'; let best=null,bd=1e9;
    for(const e of PUL.E){ if(e.br||len2(e.mx-px,e.mz-pz)>150) continue; for(const sd of [1,-1]) for(let s=e.sa+lw+1;s<=e.sb-lw-1;s+=1){ const c=edgePt(e,s,sd*(e.hw+e.sw+ld/2)),d=len2(c[0]-px,c[1]-pz)+abs(edgeY(e,s-lw)-edgeY(e,s+lw))*22; if(d>=bd||d>95) continue;
      const o=mkObb(c[0],c[1],lw,ld/2,atan2(sd*e.dz,-sd*e.dx)); if([[-1,-1],[1,-1],[1,1],[-1,1]].some(([a,b])=>{ const p=LW(o,a*o.hx,b*o.hz),q=pulD(...p); return pier?b<0&&q>-3:q<7; })) continue;
      if(PUL.sites.some(l=>obbHit(o.x,o.z,o.hx+1.5,o.hz+1.5,o.c,o.s,l.x,l.z,l.hx,l.hz,l.c,l.s,false))||PUL.E.some(f=>f!==e&&obbHit(o.x,o.z,o.hx,o.hz,o.c,o.s,f.mx,f.mz,f.hw+f.sw+.3,f.len/2+1,cos(f.yaw),sin(f.yaw),false))) continue; bd=d; best={o,e,s,sd}; } }
    if(!best){ console.warn('no lot for',key); continue; } const l=best.o,e=best.e; Object.assign(l,{key,e,es:best.s,sd:best.sd,pier}); l.y=min(edgeY(e,l.es-lw),edgeY(e,l.es),edgeY(e,l.es+lw))+CURB-.06; PUL.sites.push(l); } }

// ---------------------------------------------------------------- building on it. Boot runs these after the whole of the city has been put up
function pulLots(){ PUL.lots=true; Object.assign(HER_DEF,PUL_DEF); for(const l of PUL.sites){ HER.keys.push(l.key); HER.lots.push(l); claim(l); HER_MAP[l.key]=[PUL_MAP[l.key],HER_GLYPH[l.key]?l.key:PUL_MAP[l.key].replace(/^The /,'')[0],'bone']; }
  PUL_SHOPS.forEach(([n,v],i)=>{ SIGNS[64+i]=n; SIGN_VEN[64+i]=v; }); Object.assign(SPEC_VEN,{pulhome:'pulhome',clinic3:'clinic',wardens2:'police',garage3:'garage',tackle3:'gunshop'});
  Object.assign(MIXES,{'Old Quay':['pico','minnow','gannet','halyard','taxi','gannet','ringbus','longshore','pico'],'Paddy Flats':['gannet','pelican','breaker','gannet','longshore','minnow','bollard'],'Tea Hills':['minnow','breaker','pelican','ringbus','halyard','bollard'],'The Rainforest':['breaker','pelican','gannet','breaker','longshore'],'Fisher Cove':['pelican','gannet','minnow','longshore','pico','breaker']});
  // the services: a clinic, a police post, a garage, a bait shop
  for(const [k,x,z,sp] of [['clinic3',225,-1068,{w:20,d:14,fl:3,st:5,col:hex(0xe9e4d8),shop:1,roof:'flat',sign:'ST. ELMO HOSPITAL'}],['wardens2',-100,-1066,{w:18,d:14,fl:2,st:2,col:hex(0xdfe6ea),shop:1,roof:'flat',sign:'POLICE DEPARTMENT'}],['garage3',290,-945,{w:18,d:13,fl:2,st:4,col:hex(0x2f6a66),set:9,sign:'SPANNER & CO.'}],['tackle3',500,-1130,{w:12,d:11,fl:2,st:0,col:hex(0x3f6a5e),shop:1,roof:'gable',sign:'BAIT & TACKLE'}]]) specialAt(k,x,z,sp);
  pulTownLots(); pulHomes(); }
// rows of shophouses: narrow, deep, painted, all with their covered way over the pavement
const PUL_PAINT=[0xf0d6a0,0xe7b7a0,0xa8cfc6,0xe9e3d2,0xd98a6a,0x9fb8cf,0xd9c25f,0xc7a2b8,0x8fb58a,0xe3a94f,0x6fa3a0,0xf3ece0].map(hex);
function pulTownLots(){ for(const e of PUL.E){ if(!e.town||e.br) continue; for(const sd of [1,-1]){ if(e.quay&&LWside(e,sd)>e.mz) continue;
    const a=sd>0?max(e.A.sR,sProj(e,e.A.Ro)):max(e.A.sL,sProj(e,e.A.Lo)),b=sd>0?min(e.len-e.B.sL,sProj(e,e.B.Lo)):min(e.len-e.B.sR,sProj(e,e.B.Ro)); let s=max(a,0)+.4,end=b-.4,tries=0;
    while(s<end-6.5&&tries++<40){ const left=end-s,k=max(1,round(left/8.4)),w=left/k,d=rr(13,16.5); let ok=false,o; for(const q of [1,.8,.65]){ const D=d*q,c=edgePt(e,s+w/2,sd*(e.hw+e.sw+D/2+.02)); o=mkObb(c[0],c[1],w/2,D/2,atan2(sd*e.dz,-sd*e.dx)); if(lotFree(o,e)){ ok=true; break; } }
      if(!ok){ s+=3; continue; } claim(o); const fl=rnd()<.62?2:3; addBuilding(o,'Old Quay',{w,d,fl,st:0,col:pick(PUL_PAINT),shop:rnd()<.86,roof:'gable',gap:0},e); PUL.arc.push({o,e,sd}); s+=w+.02; } } } }
const LWside=(e,sd)=>edgePt(e,e.len/2,sd*20)[1];
// wooden houses on stilts along the country roads
const PUL_WOOD=[0x9a7348,0x7a5636,0xb08a5a,0x6f8f7a,0x5f86a0,0xc9a25a,0xa8644a,0xd9cfb4].map(hex);
function pulHomes(){ for(const e of PUL.E){ if(e.br||e.town||e.len<24) continue; for(const sd of [1,-1]){ const D=pulDistrict(e.mx,e.mz),gap={'Paddy Flats':[9,20],'Fisher Cove':[7,16],'The Rainforest':[34,60],'Tea Hills':[26,50],'Old Quay':[8,14]}[D]||[20,40]; let s=e.sa+rr(5,14);
    while(s<e.sb-6){ const w=rr(8.2,10.4),d=rr(8.4,10.6),set=rr(6,9),c=edgePt(e,s,sd*(e.hw+e.sw+set+d/2)),o=mkObb(c[0],c[1],w/2,d/2,atan2(sd*e.dz,-sd*e.dx)),full=mkObb(...edgePt(e,s,sd*(e.hw+e.sw+(set+d)/2+.6)),w/2+2,(set+d)/2+.9,o.yaw),p=pulPaddyNear(full),g=herGround(o,-w/2-1,-d/2-1,w/2+1,d/2+set);
      if(!p&&pulD(c[0],c[1])>16&&g[1]-g[0]<2.6&&abs(g[1]-edgeY(e,s))<3&&lotFree(full,e)){ claim(full); pulHouse(o,e,s,sd,set,D,g); s+=w+rr(...gap); } else s+=6; } } } }
function pulHouse(o,e,s,sd,set,D,g){ const mb=mainAt(o.x,o.z),db=detAt(o.x,o.z),hx=o.hx,hz=o.hz,col=pick(PUL_WOOD),roof=pick([0x8a4a32,0x7a7f7f,0x6a5a44,0x5f6f6a].map(hex)),seed=(PUL.homes.length*37+11)%251+1,yg=max(g[1],edgeY(e,s))+rr(.95,1.35),beam={c:mulc(col,.55),m:MAT.PLANK},cream={c:hex(0xefe6d0)},deck={c:hex(0x9a7a55),m:MAT.PLANK},pd=2.1,H=3.2;
  Object.assign(o,{key:'pulhome',st:6,fl:1,yg,seed,sp:{col},D,shop:0,h:H,fz:hz,lm:{lx:0,w:1.2,h:2.15,kind:'door'},ifh:3.2,porch:pd,zp:hz+set}); BLD.push(o); PUL.homes.push(o); o.col=herSolid(o,0,0,hx,hz,yg-.4,yg+H+2);
  walls(mb,o,hx,hz,0,0,yg-.32,yg+H,yg,6,col,1,0,seed); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) lbox(mb,o,a*hx,yg-.32,b*hz,.1,H+.32,.1,beam); lbox(mb,o,0,yg-.4,0,hx+.05,.2,hz+.05,beam,63);
  const nx=3,nz=3; for(let i=0;i<=nx;i++) for(let j=0;j<=nz+1;j++){ const lx=lerp(-hx+.2,hx-.2,i/nx),lz=j>nz?hz+pd-.2:lerp(-hz+.2,hz-.2,j/nz),q=LW(o,lx,lz),y=hmAt(q[0],q[1]); lbox(mb,o,lx,y-.4,lz,.11,yg-.35-y+.4,.11,beam); lbox(db,o,lx,y-.15,lz,.2,.32,.2,HER_STONE); if(i%3===0&&j%2===0) addCirc(q[0],q[1],.16,y-1,yg-.3).of=o; }
  // the veranda, its posts, rail and steps
  lbox(mb,o,0,yg-.22,hz+pd/2,hx,.22,pd/2,deck,63); { const [x,z]=LW(o,0,hz+pd/2); addPlat(x,z,hx,pd/2,o.yaw,yg); } for(const x of [-hx+.12,-1,1,hx-.12]) lbox(mb,o,x,yg,hz+pd-.12,.07,2.5,.07,beam); for(const k of [-1,1]){ const w=(hx-1.1)/2; lbox(db,o,k*(1+w),yg+.82,hz+pd-.12,w,.06,.05,beam,63); lbox(db,o,k*(1+w),yg+.14,hz+pd-.12,w,.05,.04,beam,63); for(let i=0;i<=8;i++) lbox(db,o,k*(1+w*2*i/8),yg+.16,hz+pd-.12,.02,.68,.02,cream,15); herSolid(o,k*(1+w),hz+pd-.12,w,.07,yg-.5,yg+.9); lbox(db,o,k*(hx-.06),yg+.82,hz+pd/2,.05,.06,pd/2,beam,63); herSolid(o,k*(hx-.06),hz+pd/2,.07,pd/2,yg-.5,yg+.9); }
  const q=herSteps(mb,o,0,hz+pd,yg,1.8,{mat:deck,cheek:false}); if(hz+set-q.z>.6) myStrip(Array.from({length:4},(_,i)=>LW(o,0,lerp(q.z,hz+set+.1,i/3))),1.4,{c:hex(0xcdbb95)},.06);
  // roofs: a steep one over the house, its gable to the road or along it, and a low one over the veranda
  const L=(x,z,y)=>{ const p=LW(o,x,z); return [p[0],y,p[1]]; },T={c:roof,m:MAT.TILE,s:seed},ax=PUL.homes.length%3?1:0; gable(mb,o,hx,hz,0,0,yg+H,(ax?hx:hz)*rr(.62,.8),ax,roof,mulc(col,.9),seed,.6); { const a=yg+H+.02,b=yg+2.55; mb.q(L(-hx-.3,hz+pd+.35,b),L(hx+.3,hz+pd+.35,b),L(hx+.3,hz,a),L(-hx-.3,hz,a),T,0,0,hx*2+.6,2.4); mb.q(L(hx+.3,hz+pd+.35,b-.05),L(-hx-.3,hz+pd+.35,b-.05),L(-hx-.3,hz,a-.05),L(hx+.3,hz,a-.05),beam); }
  // the front door, shutters, a lamp, and things under the floor
  lbox(db,o,0,yg,hz+.05,.72,2.4,.05,beam); for(const k of [-1,1]) lbox(db,o,k*.31,yg+.03,hz+.12,.29,2.1,.03,{c:mulc(pick(PUL_PAINT),.8)}); lbox(db,o,.9,yg+1.9,hz+.1,.08,.2,.08,{c:[1,.76,.42],m:MAT.LAMP}); { const [x,z]=LW(o,.9,hz+1); LAMPS.push({x,z,y:yg+2,r:8,c:LC.warm}); }
  const r=rnd(); if(r<.4) for(let i=0;i<7;i++) lbox(db,o,-hx+.8+i*.2,hmAt(...LW(o,-hx+.8,0))+.02,-.6,.08,.16+.12*(i%3),.5,{c:hex(0x7a5a3c),m:MAT.PLANK}); else if(r<.7){ const [x,z]=LW(o,hx*.4,0); prop('barrel',x,z,0,.8,{y:hmAt(x,z)}); } }

// ---------------------------------------------------------------- rice fields: rectangles between the lanes, cut into plots by low banks
const PUL_WET=3.35, PUL_FIELDS=[[-318,-1062,46,54,.06],[-442,-1090,40,30,-.05],[-326,-1196,46,38,.05],[-456,-1186,44,40,-.05]];
function pulFields(){ return PUL.paddy||(PUL.paddy=PUL_FIELDS.map(([x,z,hx,hz,yaw])=>mkObb(x,z,hx,hz,yaw))); }
function pulPaddy(x,z){ if(x>-250||x<-520||z<-1250||z>-1000) return null; for(const f of pulFields()){ const dx=x-f.x,dz=z-f.z,d=min(f.hx-abs(dx*f.c-dz*f.s),f.hz-abs(dx*f.s+dz*f.c)); if(d<=0) continue; let e=1e9; for(const q of PUL.sites){ const a=x-q.x,b=z-q.z; e=min(e,max(abs(a*q.c-b*q.s)-q.hx,abs(a*q.s+b*q.c)-q.hz)-4); } for(const r of EG.at(x,z)||[]){ const px=x-r.a.x,pz=z-r.a.z,s=clamp(px*r.dx+pz*r.dz,0,r.len); e=min(e,len2(px-r.dx*s,pz-r.dz*s)-r.hw-r.sw-12); } if(min(d,e)>0) return {f,d:min(d,e)}; } return null; }
function pulPaddyNear(o){ for(const a of [-1,0,1]) for(const b of [-1,0,1]) if(pulPaddy(...LW(o,a*o.hx,b*o.hz))) return true; return false; }
function pulRice(){ const bank={c:hex(0x7f9a45)},soil={c:hex(0x6a5638)}; for(const f of pulFields()){ const nx=round(f.hx/9),nz=round(f.hz/9),sx=f.hx*2/nx,sz=f.hz*2/nz; for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const cx=-f.hx+(i+.5)*sx,cz=-f.hz+(j+.5)*sz,C4=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>LW(f,cx+a*sx/2,cz+b*sz/2)); if(C4.some(p=>!(pulPaddy(...p)?.d>=0))&&C4.filter(p=>pulPaddy(...p)).length<4&&!pulPaddy(...LW(f,cx,cz))) continue; const ins=[[-1,-1],[1,-1],[1,1],[-1,1]].every(([a,b])=>pulPaddy(...LW(f,cx+a*(sx/2-1.2),cz+b*(sz/2-1.2)))); if(!ins) continue;
      const y=PUL_WET-.05,ripe=vnoise(cx*.05+f.x,cz*.05+f.z),mb=mainAt(...LW(f,cx,cz)),L=(a,b,h)=>{ const p=LW(f,cx+a,cz+b); return [p[0],h,p[1]]; },hx=sx/2-.45,hz=sz/2-.45; mb.q(L(-hx,hz,y),L(hx,hz,y),L(hx,-hz,y),L(-hx,-hz,y),{c:mixc(hex(0x2f4a3c),hex(0x476a5c),ripe),m:MAT.GLOSS,a:.45});
      for(const [a,b,p,q] of [[0,-sz/2,sx/2,.45],[0,sz/2,sx/2,.45],[-sx/2,0,.45,sz/2],[sx/2,0,.45,sz/2]]) lbox(mb,f,cx+a,y-.5,cz+b,p,.78,q,ripe>.5?bank:mulcO(bank,.92)); if(ripe<.24) continue;
      for(let u=-hx+1.5;u<hx-1;u+=2.6) for(let v=-hz+1.5;v<hz-1;v+=2.6){ const p=LW(f,cx+u,cz+v); prop('padi',p[0],p[1],floor(rnd()*4)*PI/2+f.yaw,rr(1.05,1.35),{y:y-.03,tint:ripe}); } } } }
const mulcO=(o,k)=>({...o,c:mulc(o.c,k)});

// ---------------------------------------------------------------- the bridge: piers, two white arches over the ship's way, railings
function pulBridge(){ const {A,B,e:E}=PUL.bridge,L=len2(B.x-A.x,B.z-A.z),ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,lat=RK[3].hw+RK[3].sw+.55,yaw=atan2(ux,uz),W=C(0xf4efe2),R_=C(0xb8402c),G_={c:hex(0xd9a62e),m:MAT.GLOSS,a:.15},conc=C(0xb3aa9c),at=(t,w,y)=>[A.x+ux*L*t-uz*w,y,A.z+uz*L*t+ux*w],dY=t=>{ const k=min(E.length-1,floor(t*E.length)),e=E[k]; return edgeY(e,(t*E.length-k)*e.len); };
  E.forEach((e,i)=>{ if(i&&![4,5,6].includes(i)){ const [x,z]=[e.a.x,e.a.z],mb=mainAt(x,z); for(const s of [-1,1]){ const p=edgePt(e,0,s*6); mb.cyl(p[0],-10,p[1],1.5,1.3,e.a.y+8.4,12,conc,false); addCirc(p[0],p[1],1.5,-10,e.a.y-1.6); } mb.box(x,e.a.y-2.5,z,lat,1.1,1.6,conc,yaw,63); }
    const mb=mainAt(e.mx,e.mz); { const w=lat,p=(s,k,y)=>{ const q=edgePt(e,s,k); return [q[0],edgeY(e,s)+y,q[1]]; }; mb.q(p(e.len,-w,-2.3),p(0,-w,-2.3),p(0,w,-2.3),p(e.len,w,-2.3),conc); }
    // the railing stops short of the street along the shore at either end: road and pavement of that one stay open
    const end=n=>n.deg>2?max(...n.e.filter(f=>abs(f.dx*e.dx+f.dz*e.dz)<.7).map(f=>f.hw+f.sw))+.2:0,r0=end(e.a),r1=e.len-end(e.b);
    for(const s of [-1,1]){ const w=e.hw+e.sw-.15,c=edgePt(e,(r0+r1)/2,s*w); addCol(c[0],c[1],.16,(r1-r0)/2,e.yaw,min(e.a.y,e.b.y)-1.5,max(e.a.y,e.b.y)+1.9,'rail'); const p=edgePt(e,r0,s*w),q=edgePt(e,r1,s*w); for(const h of [.55,1.15]) mb.tube([p[0],edgeY(e,r0)+h+CURB,p[1]],[q[0],edgeY(e,r1)+h+CURB,q[1]],.06,4,W); for(let k=0;k<10;k++){ const t=lerp(r0,r1,(k+.5)/10),r=edgePt(e,t,s*w); mb.box(r[0],edgeY(e,t)+CURB,r[1],.05,1.15,.05,W,e.yaw); }
      const m=edgePt(e,e.len/2,s*(e.hw+.7)); lampOn('lampA',m[0],m[1],atan2(s*e.dz,-s*e.dx),edgeY(e,e.len/2)+CURB,20,LC.warm,1.9); } });
  // the arches spring from the piers on either side of the ship's way (nodes 3 and 7) and lean in on each other
  const t0=3/9,t1=7/9,rise=27,N=28,ar=(k,s)=>{ const t=lerp(t0,t1,k),h=4*k*(1-k); return at(t,s*(lat+.5-h*2.6),dY(t)-1+rise*h); }; for(const s of [-1,1]) for(let i=0;i<N;i++){ const p=ar(i/N,s),q=ar((i+1)/N,s),mb=mainAt(p[0],p[2]); mb.tube(p,q,.62,8,W); if(i%2===0&&i>2&&i<N-1){ const y=dY(lerp(t0,t1,i/N))+.4,b=at(lerp(t0,t1,i/N),s*lat,y); if(p[1]-y>2) mb.tube(b,p,.07,4,G_); mb.box(p[0],p[1]+.6,p[2],.18,.25,.18,{c:[1,.78,.45],m:MAT.GLOW,p:60}); } }
  for(const k of [.24,.38,.5,.62,.76]){ const p=ar(k,-1),q=ar(k,1); mainAt(p[0],p[2]).tube(p,q,.32,6,W); } lampTop(...ar(.5,1).map((v,i)=>i===1?v+.7:v));
  // a gate at the island's end: two posts and a carved beam with a hornbill's casque on it
  { const e=E[E.length-1],y=e.b.y,mb=mainAt(e.b.x,e.b.z+9),p=s=>edgePt(e,e.len-9,s*(lat+.7)); for(const s of [-1,1]){ const [x,z]=p(s); mb.box(x,y-9,z,.7,16.5,.7,C(0x6a3f28),yaw); mb.box(x,y+7.5,z,.95,.4,.95,G_,yaw); addCol(x,z,.7,.7,yaw,y-9,y+8,'b'); } const [cx,cz]=edgePt(e,e.len-9,0); mb.box(cx,y+6.2,cz,lat+2.2,.8,.4,C(0x6a3f28),yaw,63); mb.box(cx,y+7,cz,lat+.6,.18,.5,G_,yaw,63); withM(mb,frame(cx,y+7.2,cz,yaw+PI),m=>{ m.blob(0,.9,0,1.5,.75,.5,C(0x1d1c1b),3,.05,1,1); m.blob(-1.35,1.5,0,.55,.5,.42,C(0xf1ead8),5,.04,1,1); m.tube([-1.7,1.5,0],[-3.1,1.05,0],.24,7,C(0xe9b03c),.05); m.tube([-1.55,1.85,0],[-2.3,2.05,0],.2,7,C(0xd2542a),.06); m.tube([1.2,.8,0],[3,.5,0],.34,6,C(0xf1ead8),.2); }); } }

// ---------------------------------------------------------------- plants and small things of its own
function pulPropTypes(){ const L=LEAF,bark=C(0x7a6a58),bark2=C(0x5f5042);
  propType('padi',{far:230,noShadow:true},m=>{ for(let i=0;i<34;i++){ const x=(i%6-2.5)*.44+.1*sin(i*7),z=(floor(i/6)-2.5)*.44+.1*cos(i*5),a=i*2.4,h=.5+.14*sin(i*3); m.tri([x-cos(a)*.14,0,z-sin(a)*.14],[x+cos(a)*.14,0,z+sin(a)*.14],[x+sin(a)*.16,h,z-cos(a)*.16],L(i%4?0x7fae3a:0xa8b84a)); m.tri([x+cos(a)*.14,0,z+sin(a)*.14],[x-cos(a)*.14,0,z-sin(a)*.14],[x+sin(a)*.16,h,z-cos(a)*.16],L(i%4?0x7fae3a:0xa8b84a)); } });
  propType('teabush',{far:430,noShadow:true,cap:2600},m=>{ /* one length of hedge: a clipped top, sloping sides */ const S=[[-2,.5,.7],[-.7,.62,.86],[.7,.58,.8],[2,.5,.72]],lo=L(0x3f7429),up=L(0x74ab3e); for(let i=0;i<3;i++){ const [a,w,h]=S[i],[b,v,k]=S[i+1]; m.q([a,-.35,w+.12],[b,-.35,v+.12],[b,k,v-.1],[a,h,w-.1],lo); m.q([b,-.35,-v-.12],[a,-.35,-w-.12],[a,h,-w+.1],[b,k,-v+.1],lo); m.q([a,h,w-.1],[b,k,v-.1],[b,k,-v+.1],[a,h,-w+.1],up); } for(const [i,d] of [[0,-1],[3,1]]){ const [a,w,h]=S[i],P=[[a,-.35,-d*(w+.12)],[a,-.35,d*(w+.12)],[a,h,d*(w-.1)],[a,h,-d*(w-.1)]]; d>0?m.q(P[1],P[0],P[3],P[2],lo):m.q(P[1],P[0],P[3],P[2],lo); } });
  propType('raintree',{far:900,col:.5,h:7},m=>{ m.tube([0,-.5,0],[.2,4.4,.1],.55,8,bark,.4); for(let i=0;i<5;i++){ const a=i*1.26; m.tube([.2,4.2,.1],[cos(a)*3.6,7.4,sin(a)*3.6],.24,5,bark,.1); } m.blob(0,8.6,0,6.4,1.7,6.2,L(0x4a7a34),3,.2,1); m.blob(3,8,1.6,3,1.2,3,L(0x5c8a3a),5,.2,1); m.blob(-3,8.1,-1.4,3,1.2,3,L(0x3f6c2e),8,.2,1); });
  propType('meranti',{far:900,col:.55,h:16},m=>{ m.tube([0,-.6,0],[.1,15.5,.1],.5,8,bark2,.3); for(let i=0;i<4;i++){ const a=i*1.57+.4,c=cos(a),s=sin(a); m.tri([c*.3,2.6,s*.3],[c*1.7,-.4,s*1.7],[c*.2,-.4,s*.2],bark2); m.tri([c*.3,2.6,s*.3],[c*.2,-.4,s*.2],[c*1.7,-.4,s*1.7],bark2); } m.blob(0,17.4,0,4.6,2.6,4.4,L(0x2f5a2a),11,.24,1); m.blob(2.2,16,1.2,2.8,1.7,2.6,L(0x3d6c30),13,.24,1); m.blob(-2.3,15.6,-.9,2.6,1.6,2.6,L(0x28502a),15,.24,1); m.tube([.4,15,.3],[1.2,3,.9],.04,3,L(0x4a6a34)); });
  propType('jungle',{far:700,col:.3,h:7},m=>{ m.tube([0,-.4,0],[.3,6.4,.2],.26,6,bark2,.16); m.blob(.3,8,.2,2.9,2.4,2.8,L(0x35642c),17,.24,1); m.blob(1.6,6.8,.8,1.7,1.3,1.7,L(0x4a7a34),19,.24,0); m.blob(-1.2,6.9,-.6,1.7,1.3,1.7,L(0x2c5526),23,.24,0); });
  const leafy=(m,x,y,z,a,l,w,dr,o)=>{ const c=cos(a),s=sin(a),A=[x,y,z],M=[x+c*l*.5,y+l*.22,z+s*l*.5],T=[x+c*l,y-dr,z+s*l],p=[M[0]-s*w,M[1]-.04,M[2]+c*w],q=[M[0]+s*w,M[1]-.04,M[2]-c*w]; m.tri(A,p,M,o); m.tri(p,T,M,o); m.tri(M,q,A,o); m.tri(M,T,q,o); m.tri(A,M,p,o); m.tri(p,M,T,o); m.tri(M,A,q,o); m.tri(M,q,T,o); };
  propType('banana',{far:320,col:.18,h:2.5},m=>{ for(const [x,z,h] of [[0,0,2.4],[.7,.5,1.7],[-.5,.6,1.3]]){ m.cyl(x,-.2,z,.15,.1,h+.2,7,C(0x8a9a4a),false); for(let i=0;i<7;i++) leafy(m,x,h,z,i*.9+x*3,1.9*(h/2.4+.2),.3,.5,L(i%2?0x6fae3a:0x5a9632)); } m.blob(.25,1.75,.1,.16,.3,.16,C(0xd9c23a),3,.1,0); });
  propType('fern',{far:140,noShadow:true},m=>{ for(let i=0;i<11;i++) leafy(m,0,.12,0,i*.571,.75+.3*(i%3)/2,.13,.12,L(i%2?0x4f8a34:0x3d7030)); });
  propType('bamboo',{far:420,col:.4,h:6},m=>{ for(let i=0;i<9;i++){ const a=i*2.4,r=.18+.07*i,x=cos(a)*r,z=sin(a)*r,h=5+((i*37)%30)/12,tx=x*3.4,tz=z*3.4; m.tube([x,-.2,z],[x*1.4,h*.6,z*1.4],.055,5,C(i%3?0x8fae4a:0xb0b45a)); m.tube([x*1.4,h*.6,z*1.4],[tx,h,tz],.045,4,C(0x8fae4a),.02); m.blob(tx*.85,h*.92,tz*.85,.85,.6,.85,L(i%2?0x7fae44:0x6a9a3a),i,.3,0); } });
  propType('lalang',{far:130,noShadow:true},m=>{ for(let i=0;i<22;i++){ const a=i*2.4,r=.09*sqrt(i),x=cos(a)*r,z=sin(a)*r,h=.55+.3*((i*7)%5)/5,o=L(i%3?0x8aa04a:0xb3a860); m.tri([x-.04,0,z],[x+.04,0,z],[x+cos(a)*.3,h,z+sin(a)*.3],o); m.tri([x+.04,0,z],[x-.04,0,z],[x+cos(a)*.3,h,z+sin(a)*.3],o); } });
  propType('mangrove',{far:500,col:.3,h:3},m=>{ for(let i=0;i<7;i++){ const a=i*.9; m.tube([cos(a)*1,-1.6,sin(a)*1],[cos(a)*.1,1.5,sin(a)*.1],.07,4,bark2,.09); } m.tube([0,1.3,0],[.1,3,0],.16,5,bark2,.1); m.blob(0,3.9,0,2.1,1.3,2,L(0x4a7238),5,.25,1); m.blob(1,3.4,.7,1.2,.8,1.2,L(0x5a8240),7,.25,0); });
  // a small wooden fishing boat with painted eyes, drawn up on the sand
  propType('sampan',{far:420,col:.9,h:.9},m=>{ const S=[[-2.6,.25,.62],[-1.7,.62,.4],[0,.8,.3],[1.7,.6,.42],[2.8,.08,.86]],c=[C(0x2f7a8a),C(0xe9dcc2),C(0xc2452a)]; for(let i=0;i<4;i++){ const [z0,w0,h0]=S[i],[z1,w1,h1]=S[i+1]; for(const s of [-1,1]) for(const [a,b,o] of [[0,.45,c[0]],[.45,.62,c[1]],[.62,.74,c[2]]]){ const P=(z,w,h,k)=>[s*w*(.45+.55*min(1,k*1.4)),h*k*1.2+(k>.6?0:0),z],q=[P(z0,w0,h0+.4,a),P(z1,w1,h1+.4,a),P(z1,w1,h1+.4,b),P(z0,w0,h0+.4,b)]; m.q(...q,o); m.q(q[1],q[0],q[3],q[2],o); } m.q([-w0*.75,.24,z0],[w0*.75,.24,z0],[w1*.75,.24,z1],[-w1*.75,.24,z1],{c:hex(0x9a7a55),m:MAT.PLANK}); m.q([w0*.75,.24,z0],[-w0*.75,.24,z0],[-w1*.75,.24,z1],[w1*.75,.24,z1],{c:hex(0x9a7a55),m:MAT.PLANK}); } for(const z of [-1.4,.2,1.3]) m.box(0,.5,z,.55,.05,.14,{c:hex(0x8a6646),m:MAT.PLANK},0,63); for(const s of [-1,1]) m.blob(s*.34,.86,2.05,.03,.09,.13,C(0xffffff),1,0,1,1); });
  propType('rack',{far:260,col:.8,h:1},m=>{ const w={c:hex(0x9a7a55),m:MAT.PLANK}; for(const x of [-1.4,1.4]) for(const z of [-.6,.6]) m.box(x,0,z,.05,.95,.05,w); m.box(0,.92,0,1.6,.05,.75,{c:hex(0xb39a6a)},0,63); for(let i=0;i<40;i++) m.box(-1.45+(i%10)*.32,.975,-.56+floor(i/10)*.36,.12,.015,.14,C(i%3?0xe9d3a8:0xd9b27c),i,31); }); }
// what grows and stands where
function pulGreen(){ const free=(x,z,p)=>pulD(x,z)>2.5&&!pulPaddy(x,z)&&openAt(x,z,p)&&!PUL.sites.some(s=>inObb(x,z,s,1)),near=(n,x,z,r)=>INST[n].grid.each(x-r,z-r,x+r,z+r,q=>len2(q.x-x,q.z-z)<r);
  for(let i=0;i<13500;i++){ const w=i>9000,x=w?rr(-615,-190):rr(-640,690),z=w?rr(-1600,-1275):rr(-1610,-868),d=pulD(x,z); if(d<2.5) continue; const D=pulDistrict(x,z),k=rnd(); if(w&&D!=='The Rainforest') continue; if(!free(x,z,D==='Old Quay'?2.4:1.7)) continue; const h=hmAt(x,z),sl=1-TN[1]; if(h<.7) continue;
    if(D==='The Rainforest'){ if(sl>.3){ if(k<.55) prop('bush',x,z,rnd()*TAU,rr(.8,2.1),{tint:rnd()*.4}); else if(k<.63) prop('rock2',x,z,rnd()*TAU,rr(.6,1.6)); continue; } if(k<.24&&!near('meranti',x,z,8)) tree('meranti',x,z,rr(.7,1.35)); else if(k<.55&&!near('jungle',x,z,4.6)) tree('jungle',x,z,rr(.7,1.25)); else if(k<.6&&!near('bamboo',x,z,8)) tree('bamboo',x,z,rr(.8,1.3)); else if(k<.8) prop('fern',x,z,rnd()*TAU,rr(.9,1.9)); else prop('bush',x,z,rnd()*TAU,rr(.6,1.4),{tint:rnd()*.5}); continue; }
    if(D==='Tea Hills'){ if(k<.05&&!near('cyp',x,z,14)) tree('cyp',x,z,rr(.7,1.1)); else if(k<.1&&!near('jungle',x,z,16)) tree('jungle',x,z,rr(.6,.95)); else if(k<.17) prop('lalang',x,z,rnd()*TAU,rr(.8,1.4)); continue; }
    if(D==='Paddy Flats'){ if(d<30){ if(k<.25&&!near('palm',x,z,5)) tree('palm',x,z,rr(.8,1.2)); continue; } if(k<.13&&!near('palm',x,z,7)) tree('palm',x,z,rr(.8,1.25)); else if(k<.3&&!near('banana',x,z,3)) tree('banana',x,z,rr(.8,1.25)); else if(k<.35&&!near('raintree',x,z,17)) tree('raintree',x,z,rr(.6,1)); else if(k<.39&&!near('bamboo',x,z,14)) tree('bamboo',x,z,rr(.8,1.1)); else if(k<.6) prop('lalang',x,z,rnd()*TAU,rr(.8,1.5)); continue; }
    if(D==='Fisher Cove'){ if(k<(d<34?.3:.15)&&!near('palm',x,z,d<34?4.5:7)) tree('palm',x,z,rr(.85,1.3)); else if(d>34&&k<.26&&!near('banana',x,z,4)) tree('banana',x,z,rr(.8,1.1)); else if(d>34&&k<.3&&!near('raintree',x,z,18)) tree('raintree',x,z,rr(.6,.95)); else if(d>30&&k<.5) prop('lalang',x,z,rnd()*TAU,rr(.8,1.4)); continue; }
    if(d>14&&k<.3&&!near('plane',x,z,7)&&!near('palm',x,z,7)) tree(k<.15?'plane':'palm',x,z,rr(.7,1)); else if(k<.42) prop('bush',x,z,rnd()*TAU,rr(.6,1.1),{tint:rnd()}); }
  // tea: fields of hedges, each row following the slope round at one height. A field is laid out from its foot: straight up the slope a
  // stride at a time, and from every stop along the hillside both ways
  { const G=new Grid(8); let n=0; const slope=(x,z)=>{ const h=hmAt(x,z),gx=-TN[0]/TN[1],gz=-TN[2]/TN[1],g=len2(gx,gz)||1e-6; return [h,gx/g,gz/g,g]; },clear=(x,z)=>!EG.each(x-9,z-9,x+9,z+9,e=>{ const s=clamp((x-e.a.x)*e.dx+(z-e.a.z)*e.dz,0,e.len); return len2(x-e.a.x-e.dx*s,z-e.a.z-e.dz*s)<e.hw+e.sw+2.6; });
    const put=(x,z)=>{ const [h,gx,gz,g]=slope(x,z); if(g<.045||g>.8||pulD(x,z)<20||pulDistrict(x,z)!=='Tea Hills'||!free(x,z,1.7)||!clear(x,z)) return false; if(G.each(x-4,z-4,x+4,z+4,p=>{ const dx=x-p.x,dz=z-p.z; return abs(dx*p.gx+dz*p.gz)<1.75&&abs(-dx*p.gz+dz*p.gx)<3.3; })) return false;
      prop('teabush',x,z,atan2(-gx,-gz),rr(.95,1.05),{y:h-.1,tint:rnd()*.6}); G.add({x,z,gx,gz},x,z,x,z); n++; return true; };
    for(let cx=-170;cx<=300;cx+=42) for(let cz=-1505;cz<=-1200;cz+=38){ let x=cx+rr(-6,6),z=cz+rr(-6,6); if(n>5200||vnoise(cx*.02+3,cz*.02)<.27) continue; for(let k=0;k<17;k++){ const [,ux,uz,g]=slope(x,z); if(g<.045) break; if(k===0){ x-=ux*17; z-=uz*17; continue; } for(const d of [1,-1]){ let a=x,b=z; for(let i=0;i<6;i++){ if(i||d>0) put(a,b); const [,p,q]=slope(a,b); a+=-q*3.75*d; b+=p*3.75*d; } } x+=ux*2.15; z+=uz*2.15; } } PUL.tea=n; }
  // the shore: mangroves in the west, rocks under the hills, boats and drying racks in the cove
  for(let i=0;i<9000;i++){ const x=rr(-700,-430),z=rr(-1260,-900),d=pulD(x,z); if(d<1.5&&d>-8&&pulDistrict(x,z)==='Paddy Flats'&&!near('mangrove',x,z,2.9)&&!PUL.sites.some(s=>inObb(x,z,s,4))) prop('mangrove',x,z,rnd()*TAU,rr(.8,1.4),{y:max(-1.1,hmAt(x,z))+1.1}); }
  for(let i=0;i<900;i++){ const x=rr(-650,700),z=rr(-1620,-870),d=pulD(x,z); if(abs(d)>9) continue; const D=pulDistrict(x,z); if(D==='Paddy Flats'&&x<-440&&d<1&&d>-7&&!near('mangrove',x,z,3.4)&&!PUL.sites.some(s=>inObb(x,z,s,4))) prop('mangrove',x,z,rnd()*TAU,rr(.8,1.4),{y:max(-1.1,hmAt(x,z))+1.1}); else if((D==='The Rainforest'||D==='Tea Hills')&&rnd()<.8) prop(rnd()<.5?'rock':'rock2',x,z,rnd()*TAU,rr(.8,2.6),{y:hmAt(x,z)-.2}); }
  for(let i=0,n=0;i<900&&n<16;i++){ const x=rr(300,690),z=rr(-1370,-900),d=pulD(x,z); if(d<7||d>15||!free(x,z,2.5)||near('sampan',x,z,16)) continue; const e=2,gx=pulD(x+e,z)-pulD(x-e,z),gz=pulD(x,z+e)-pulD(x,z-e); prop('sampan',x,z,atan2(-gx,-gz)+rr(-.3,.3),1,{y:hmAt(x,z)-.05}); n++; }
  for(let i=0,n=0;i<700&&n<14;i++){ const x=rr(380,660),z=rr(-1330,-980),d=pulD(x,z); if(d<17||d>40||!free(x,z,2.2)||near('rack',x,z,4)) continue; prop('rack',x,z,rnd()*TAU,1); n++; } }

// ---------------------------------------------------------------- along the streets
function pulStreets(){ let alt=0; for(const e of PUL.E){ if(e.br) continue; const L=e.sb-e.sa; if(L<9) continue; const D=pulDistrict(e.mx,e.mz),side=sd=>atan2(sd*e.dz,-sd*e.dx),town=e.town,built=(s,sd)=>{ const p=edgePt(e,s,sd*(e.hw+e.sw+2)); return FOOT.each(p[0]-.5,p[1]-.5,p[0]+.5,p[1]+.5,f=>circObb(p[0],p[1],.4,f.x,f.z,f.hx,f.hz,f.c,f.s)); };
    const put=(type,s,sd,r,c,re)=>{ const p=edgePt(e,s,sd*(e.hw+.45)); if(!POI_NEAR(p[0],p[1],5)) lampOn(type,p[0],p[1],side(sd),edgeY(e,s)+CURB,r,c,re); };
    if(e.kind===2){ const n=max(1,round(L/30)); for(let i=0;i<n;i++) for(const sd of [1,-1]) put('lampA',e.sa+L*(i+.5)/n,sd,21,LC.white,1.9); }
    else { const n=max(1,round(L/(town?22:30))); for(let i=0;i<n;i++){ const s=e.sa+L*(i+.5)/n,sd=(alt++&1)?1:-1; if(!town) put(e.kind?'lampA':'lampB',s,sd,e.kind?18:13,LC.sod,e.kind?1.9:0); else if(!built(s,sd)) put('lampG',s,sd,14,LC.warm,0); else if(!built(s,-sd)) put('lampG',s,-sd,14,LC.warm,0); } }
    // the quay: a promenade with bollards, benches and palms on the water side
    if(e.quay){ const sd=LWside(e,1)>e.mz?1:-1; for(let s=e.sa+4;s<e.sb-3;s+=8){ const p=edgePt(e,s,sd*(e.hw+e.sw+1.8)); if(!openAt(p[0],p[1],1)||PUL.sites.some(q=>inObb(p[0],p[1],q,2.5))) continue; const k=round(s/8)%3; if(k===0) tree('palm',p[0],p[1],rr(.7,.95)); else if(k===1) prop('bench',p[0],p[1],atan2(sd*-e.dz,sd*e.dx),1); else prop('lampG',p[0],p[1],0,1); } }
    for(const sd of [1,-1]){ const n=floor(L/20); for(let i=0;i<n;i++){ const s=e.sa+rr(4,L-3),r=rnd(),y=edgeY(e,s)+CURB,p=edgePt(e,s,sd*(e.hw+.5)); if(POI_NEAR(p[0],p[1],6)) continue; if(town){ if(r<.14) prop('bin',p[0],p[1],0,1,{y}); else if(r<.2) prop('post',p[0],p[1],side(sd),1,{y}); else if(r<.4&&e.kind<2) prop('aloe',p[0],p[1],rnd()*TAU,rr(.5,.7),{y}); } else if(r<.06) prop('bin',p[0],p[1],0,1,{y}); } }
    if(e.kind===1&&(town||D==='Fisher Cove')) for(const sd of [1,-1]) for(let s=e.sa+8.5;s<e.sb-8.5;s+=6.3) if(rnd()<(town?.42:.12)){ const p=edgePt(e,s,sd*(e.hw-1.02)); if(!POI_NEAR(p[0],p[1],15)) PARK.push({x:p[0],z:p[1],y:edgeY(e,s),yaw:sd>0?e.yaw:e.yaw+PI}); } }
  for(const n of PUL.N) if(n.sig) placeSignals(n); pulWays(); }
// five-foot ways: every shophouse carries a tiled roof on columns out over the pavement, so that the whole street can be walked in the shade
function pulWays(){ const lan=C(0xc2301c); for(const {o,e,sd} of PUL.arc){ const mb=mainAt(o.x,o.z),db=detAt(o.x,o.z),hx=o.hx,z0=o.hz,z1=o.hz+2.5,y=o.yg,col=o.sp.col,trim={c:mulc(col,1.12)},cr={c:hex(0xf4eee0)},L=(x,z,h)=>{ const p=LW(o,x,z); return [p[0],h,p[1]]; },a=y+3.86,b=y+3.36,T={c:hex(0xa0492e),m:MAT.TILE,s:o.seed},g=x=>{ const p=LW(o,x,z1); return groundAt(p[0],p[1],y+1).y; };
    mb.q(L(-hx,z1+.3,b),L(hx,z1+.3,b),L(hx,z0,a),L(-hx,z0,a),T,0,0,hx*2,2.9); mb.q(L(hx,z1+.3,b-.06),L(-hx,z1+.3,b-.06),L(-hx,z0,a-.3),L(hx,z0,a-.3),cr); lbox(mb,o,0,y+2.86,z1,hx,.46,.11,trim,63);
    for(const x of [-hx+.17,hx-.17]){ const f=g(x); lbox(mb,o,x,f-.3,z1,.17,y+2.9-f+.3,.17,trim); lbox(db,o,x,f,z1,.23,.35,.23,cr); lbox(db,o,x,y+2.62,z1,.24,.12,.24,cr,63); herSolid(o,x,z1,.17,.17,y-2,y+3); }
    // a curved bracket each side, the shop's name on the beam, a lantern under it
    for(const s of [-1,1]) for(let i=0;i<4;i++) lbox(db,o,s*(hx-.34-i*.16),y+2.62+i*.07,z1,.08,.26-i*.05,.09,trim,63); const u=o.units&&o.units.find(q=>q.id!==undefined); if(u) signOn(mb,o,(u.a+u.b)/2*u.bw-hx,z1+.12,y+2.89,min(hx*2-.8,3.4),.42,signUV(u.id),60);
    const lx=hx*.45; lbox(db,o,lx,y+2.58,z0+1.3,.012,.5,.012,DARK,15); { const [x,z]=LW(o,lx,z0+1.3); db.blob(x,y+2.42,z,.19,.21,.19,{c:[1,.3,.12],m:MAT.LAMP,p:30},1,0,1,1); db.cyl(x,y+2.6,z,.09,.09,.05,8,C(0xd9a62e)); LAMPS.push({x,z,y:y+2.4,r:8,c:LC.lan}); }
    // louvred shutters beside the upper windows, and a painted wall at the open end of a row
    for(let f=1;f<o.fl;f++){ const nb=max(1,round(hx*2/BWT[0])),bw=hx*2/nb; for(let i=0;i<nb;i++) for(const s of [-1,1]) lbox(db,o,-hx+bw*(i+.5)+s*bw*.29,y+f*3.1+.78,z0+.05,bw*.075,1.7,.03,{c:mulc(PUL_PAINT[(o.seed+f)%12],.62)}); } }
  let n=0; const M=[]; for(const {o} of PUL.arc) for(const s of [-1,1]){ if(n>=12) break; if(M.some(q=>len2(q.x-o.x,q.z-o.z)<62)) continue; const p=LW(o,s*(o.hx+1.5),0),q=LW(o,s*(o.hx+4),0); if(FOOT.each(p[0]-.2,p[1]-.2,p[0]+.2,p[1]+.2,f=>f!==o&&inObb(p[0],p[1],f))||FOOT.each(q[0]-.2,q[1]-.2,q[0]+.2,q[1]+.2,f=>f!==o&&inObb(q[0],q[1],f))) continue; const h=min(4.6,o.h-1.2),w=h*1.03,A=LW(o,s*(o.hx+.04),s*w/2),B=LW(o,s*(o.hx+.04),-s*w/2),y=o.yg+.7; mainAt(o.x,o.z).q([A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+h,B[1]],[A[0],y+h,A[1]],{c:[1,1,1],m:MAT.SIGN,p:3},...MYS['pul_mural'+n%4]); M.push(o); n++; } PUL.murals=n; }

// ---------------------------------------------------------------- the big places go up, then what belongs to no lot
function pulRaise(){ for(const l of PUL.sites) herRaise(l); for(const [k,q] of [['clinic3','clinic'],['garage3','garage'],['tackle3','tackle']]) if(POI[k]) SHOPS[k]={...SHOPS[q]}; FDEST.push(['clinic3','St. Elmo Hospital'],['wardens2','Police Department'],['garage3','Spanner & Co.'],['tackle3','Bait & Tackle']);
  if(typeof pulScenes==='function') pulScenes(); }
// the deck of a place that stands in the sea (herRaise, for mode 'pier')
function pulDeck(o,D,mb,zp,z0,y){ const lw=o.lot.hx,pl={c:hex(0xa07f58),m:MAT.PLANK},bm={c:hex(0x6b5238),m:MAT.PLANK},pc=C(0x54483a),nk=D.neck||0,hole=[-o.hx+.3,-o.hz+.3,o.hx-.3,o.hz-.12],part=(x0,a,x1,b)=>{ const cx=(x0+x1)/2,cz=(a+b)/2,hx=(x1-x0)/2,hz=(b-a)/2; if(hx<=0||hz<=0) return; const [x,z]=LW(o,cx,cz); addPlat(x,z,hx,hz,o.yaw,y); lbox(mb,o,cx,y-.42,cz,hx,.3,hz,bm,63);
      const bx=(p,q,r,s)=>{ if(r-p>.02&&s-q>.02) lbox(mb,o,(p+r)/2,y-.13,(q+s)/2,(r-p)/2,.13,(s-q)/2,pl); }; if(x0<hole[0]&&x1>hole[2]&&a<hole[1]&&b>hole[3]){ bx(x0,a,x1,hole[1]); bx(x0,hole[3],x1,b); bx(x0,hole[1],hole[0],hole[3]); bx(hole[2],hole[1],x1,hole[3]); } else bx(x0,a,x1,b);
      const nx=max(1,round(hx/2.6)),nz=max(1,round(hz/2.6)); for(let i=0;i<=nx;i++) for(let j=0;j<=nz;j++){ const [px,pz]=LW(o,lerp(x0+.25,x1-.25,i/nx),lerp(a+.25,b-.25,j/nz)),g=hmAt(px,pz); if(g<y-.8) mb.cyl(px,g-1,pz,.17,.15,y-.3-g+1,6,pc,false); } };
  part(-lw,z0,lw,zp-nk); if(nk) part(-PUL_NECK,zp-nk-.05,PUL_NECK,zp+.15);
  // rails along the gangway, with a lamp every so often
  if(nk>12) for(const s of [-1,1]){ const L=nk-1; lbox(mb,o,s*(PUL_NECK-.06),y+.9,zp-nk/2,.04,.06,L/2,bm,63); for(let i=0;i<=L/3;i++) lbox(mb,o,s*(PUL_NECK-.06),y,zp-nk+.5+i*3,.05,.95,.05,bm); herSolid(o,s*(PUL_NECK-.06),zp-nk/2,.06,L/2,y-1,y+1); } if(nk) for(let q=zp-nk+6;q<zp-2;q+=18){ const [x,z]=LW(o,PUL_NECK-.2,q); lampOn('lampB',x,z,0,y,12,LC.lan); } }
// a wash of green over the woods and the tea on the chart
const pulTint=(x,z)=>{ if(z>PULZ||pulD(x,z)<8) return null; const w=smooth(-180,-225,x)*smooth(-1262,-1330,z),t=smooth(-250,-185,x)*smooth(-1126,-1200,z)*smooth(370,285,x); return w>t?[[150,178,128],.62*w]:t>.02?[[196,208,142],.5*t]:null; };
function pulChart(g){ g.fillStyle='#b9cf94'; g.beginPath(); for(const f of pulFields()){ g.save(); g.translate(f.x,f.z); g.rotate(-f.yaw); g.rect(-f.hx,-f.hz,f.hx*2,f.hz*2); g.restore(); } g.fill(); g.fillStyle='#d8b98a'; g.beginPath(); for(const s of PUL.sites){ if(!s.pier) continue; const D=PUL_DEF[s.key],n=D.neck||0; g.save(); g.translate(s.x,s.z); g.rotate(-s.yaw); g.rect(-s.hx,-s.hz,s.hx*2,s.hz*2-n); if(n) g.rect(-1.8,s.hz-n,3.6,n); g.restore(); } g.fill(); }

// how many cars the roads near the player can carry: one to 50 m, so that a country lane is not as full as a high street
let pulCarN=20,pulCarT=-9; function pulCars(){ if(abs(GAME.t-pulCarT)>2){ pulCarT=GAME.t; let l=0; EG.each(PL.x-190,PL.z-190,PL.x+190,PL.z+190,e=>{ if(!e.spur&&!e.ped&&!e.br&&len2(e.mx-PL.x,e.mz-PL.z)<190) l+=e.len; }); pulCarN=clamp(l/50,8,34); } return pulCarN; }

// ---------------------------------------------------------------- the people who walk here
function pulPed(q){ if(q.z>PULZ||typeof fesFolk!=='function') return q; const f=fesFolk(); if(f&&f.look){ q.look=f.look; if(f.hat){ q.hat=f.hat; q.draw=fesPedDraw; } } return q; }

// ---------------------------------------------------------------- signs: name boards, 32 shops, four murals, and spare cells (mySigns calls this)
const PUL_SHOPS=[['KOPI & TOAST CORNER','cafe'],['SILK & SONGKET','tailor'],['EVERLASTING MEDICINE HALL','pharmacy'],['GOLDEN ABACUS PAWN','secondhand'],['JOSS STICKS & CANDLES','candles'],['RATTAN & ROPE','rope'],['TIN AND PEWTER','hardware'],['NASI KANDAR ALL NIGHT','restaurant'],
  ['DURIAN KING','grocer'],['SPICE MERCHANT','grocer'],['FIVE-FOOT WAY BARBER','barber'],['LAKSA HOUSE','diner'],['ROTI BAKERY','bakery'],['LANTERN MAKER','lanterns'],['SAREE PALACE','tailor'],['NETS & TACKLE','rope'],
  ['TUKANG JAM CLOCKS','clocks'],['BATIK SECONDS','secondhand'],['COCONUT ICE CAFE','cafe'],['CLAY POT KITCHEN','restaurant'],['OLD QUAY BOOKS','books'],['BEADED SHOES','shoes'],['BIRD CAGE & CURIOS','secondhand'],['MONSOON UMBRELLAS','umbrellas'],
  ['SATAY SMOKE','bar'],['TEH TARIK HOUSE','cafe'],['MOONCAKE BAKERY','bakery'],['QUAY FISHMONGER','fishmonger'],['PARANG & KNIVES','knives'],['WASH & FOLD DOBI','laundry'],['KAMPUNG POTTERY','pottery'],['OLD TUNES RECORDS','records']];
function pulSigns(g,cell,txt,box,frame,LAT){ const tint=[['#5a3c22','#f6e7c1'],['#0f5a52','#f4efe0'],['#8e140f','#f6c95c'],['#274a6a','#f6e7c1'],['#5a2348','#f6d9a0'],['#1f4a2a','#f3e6c4'],['#b8541c','#fff1c9']],own={clanhouse:2,peranakan:1,bazaar:4,bananaleaf:5,railway:0,hawker:1,ferryterm:3,surau:5,palace:0,teafactory:5,teahouse:5,kelong:3,turtle:3};
  Object.keys(PUL_DEF).forEach((k,i)=>cell('her_'+k,i%4*512,2048+floor(i/4)*74,512,74,(w,h)=>{ const [bg,ink]=tint[own[k]??i%7]; box(0,0,w,h,bg); frame(4,4,w-8,h-8,ink,3); txt(PUL_DEF[k].name,`800 ${round(h*.72)}px ${LAT}`,ink,w/2,h/2+h*.05,w-40); }));
  const F=['900 38px "Big Shoulders Stencil","Big Shoulders Stencil Display",Impact,sans-serif','700 33px Georgia,serif',`800 36px ${LAT}`]; PUL_SHOPS.forEach(([n],i)=>cell('pul_shop'+i,i%8*256,2568+floor(i/8)*64,256,64,(w,h)=>{ const [bg,ink]=tint[(i*3+floor(i/7))%7]; box(0,0,w,h,i%3===1?ink:bg); frame(5,5,w-10,h-10,i%3===1?bg:ink,3); txt(n,F[i%3],i%3===1?bg:ink,w/2,h/2+2,w-26); }));
  const circ=(x,y,r,c)=>{ g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); },poly=(P,c)=>{ g.fillStyle=c; g.beginPath(); P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)); g.fill(); },line=(P,c,w)=>{ g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)); g.stroke(); };
  const wall=(w,h,c)=>{ box(0,0,w,h,c); for(let i=0;i<60;i++){ g.globalAlpha=.08; circ((i*83)%w,(i*47)%h,6+(i*13)%22,i%2?'#ffffff':'#4a3a2a'); } g.globalAlpha=1; };
  const M=[(w,h)=>{ wall(w,h,'#dcc9a2'); /* a boy and a girl on one bicycle */ for(const x of [78,178]){ g.strokeStyle='#2b2a28'; g.lineWidth=7; g.beginPath(); g.arc(x,186,38,0,TAU); g.stroke(); circ(x,186,5,'#2b2a28'); } line([[78,186],[112,128],[166,128],[178,186]],'#b8301f',7); line([[112,128],[126,186],[166,128]],'#b8301f',7); line([[166,128],[172,104],[190,100]],'#2b2a28',6); circ(122,54,18,'#a8683c'); poly([[104,50],[122,30],[142,50]],'#1c1512'); poly([[106,72],[142,72],[136,122],[104,122]],'#2f7a8a'); line([[138,82],[178,104]],'#a8683c',9); line([[118,122],[136,150],[126,182]],'#3a3f5a',13); circ(76,72,16,'#b87a4a'); poly([[58,72],[64,50],[90,52],[94,72],[92,94],[60,92]],'#1c1512'); circ(79,74,13,'#b87a4a'); poly([[62,88],[94,88],[100,130],[54,130]],'#e0a83c'); line([[90,96],[112,92]],'#b87a4a',8); },
    (w,h)=>{ wall(w,h,'#a9c7bd'); /* a hornbill among leaves */ for(let i=0;i<12;i++){ const a=i*.55; poly([[128,140],[128+cos(a)*150,130+sin(a)*140],[128+cos(a+.16)*120,130+sin(a+.16)*120]],i%2?'#3f7a4a':'#5a9a55'); } g.fillStyle='#1b1a1a'; g.beginPath(); g.ellipse(134,150,44,66,.35,0,TAU); g.fill(); poly([[150,196],[190,246],[150,248],[128,210]],'#f3eee0'); line([[162,214],[176,240]],'#1b1a1a',8); circ(108,82,26,'#f3eee0'); circ(100,78,5,'#8a1f14'); poly([[92,72],[20,96],[24,106],[94,96]],'#eeb23a'); poly([[104,58],[52,54],[44,68],[92,74]],'#d9542a'); },
    (w,h)=>{ wall(w,h,'#e6b98a'); /* an uncle pulling tea */ circ(128,52,22,'#8a5a3a'); poly([[104,48],[110,28],[146,28],[152,48]],'#f3eee0'); poly([[92,78],[164,78],[172,190],[84,190]],'#f3eee0'); poly([[100,118],[156,118],[160,236],[96,236]],'#2f5a8a'); line([[98,88],[56,60],[60,28]],'#8a5a3a',14); line([[158,88],[200,140],[190,176]],'#8a5a3a',14); poly([[46,14],[76,14],[72,40],[50,40]],'#b9bec2'); poly([[174,172],[206,172],[202,198],[178,198]],'#b9bec2'); g.strokeStyle='#b5713a'; g.lineWidth=7; g.beginPath(); g.moveTo(72,34); g.quadraticCurveTo(196,40,190,174); g.stroke(); },
    (w,h)=>{ wall(w,h,'#cfd8dc'); /* cats asleep on a windowsill, and a moon kite */ poly([[128,16],[214,66],[128,96],[42,66]],'#c2301c'); poly([[128,28],[190,64],[128,84],[66,64]],'#e9b03c'); g.fillStyle='#c2301c'; g.beginPath(); g.arc(128,120,30,PI,0); g.fill(); line([[128,96],[128,150]],'#5a3c22',4); box(24,190,208,16,'#7a5636'); for(const [x,c,k] of [[84,'#e08a3c',1],[168,'#4a4a4e',-1]]){ g.fillStyle=c; g.beginPath(); g.ellipse(x,174,36,20,0,0,TAU); g.fill(); circ(x-k*32,164,14,c); poly([[x-k*42,158],[x-k*40,142],[x-k*32,152]],c); poly([[x-k*30,152],[x-k*22,143],[x-k*20,158]],c); line([[x+k*32,182],[x+k*44,204],[x+k*36,220]],c,8); } }];
  M.forEach((f,i)=>cell('pul_mural'+i,i*256,2824,256,248,f)); const spare=typeof PUL_CELLS==='object'?PUL_CELLS:{}; for(const k in spare) if(spare[k]) cell('pul_cell'+k,1024+k*256,2824,256,248,(w,h)=>spare[k](g,w,h,txt,box)); }
const PUL_CELLS={0:null,1:null,2:null,3:null};
function pulCell(n,fn){ PUL_CELLS[n]=fn; }       // fn(g,w,h,txt,box) paints it; drawn with MYS['pul_cell'+n]. 0: food, 1: craft, 2: hills, 3: sea

// ---------------------------------------------------------------- life out of doors, for the files of the single places
// PUL.spots.push({x,z,y,r,label,act,when})   something to use out of doors with E. r: how near (metres, default 1.7); y: its height, when it is not on
//                                            the ground; label: a text or a function; when: optional, false hides it. Never offered from a car, a
//                                            seat, the water or a building.
// PUL.live.push({x,z,r,update(dt),draw(),off()})   people, animals and machines out of doors. update and draw run each frame only while the player
//                                            (draw: the camera) is within r metres; off, if there, runs once when the player goes further away.
//                                            Draw with drawMesh and drawPerson, as fesDraw in 23p_festival.js does.
// pulVoyage(x,z,yaw,{then,y})                fade out, put the player down out of doors at x,z, and fade in again: a boat or a train that goes to a
//                                            place without a door. Works from inside a building and from outside. herTravel(key) is for building to building.
// Fill the two lists at boot from HER_EXT.<key> (the place's o is at hand there), or from pulScenes().
PUL.spots=[]; PUL.live=[];
function pulSpot(bd){ if(PL.seat||PL.car||PL.swim||PL.climb||PL.air||PL.down||INT.on||INT.fade||!PUL.spots.length) return null; let b=null,k=bd-.1; for(const s of PUL.spots){ const d=len2(s.x-PL.x,s.z-PL.z); if(d>(s.r||1.7)||d>=k||s.y!==undefined&&abs(s.y-PL.y)>1.6||s.when&&!s.when()||s.sits&&NET.sat(s)) continue; k=d; b=s; } return b&&{label:typeof b.label==='function'?b.label():b.label,go:b.act}; }
function pulLive(dt){ for(const q of PUL.live){ const on=!INT.on&&len2(q.x-PL.x,q.z-PL.z)<q.r; if(on) q.update&&q.update(dt); else if(q.on&&q.off) q.off(); q.on=on; } }
function pulLiveDraw(){ for(const q of PUL.live) if(q.on&&q.draw&&len2(q.x-CAM.x,q.z-CAM.z)<q.r+30) q.draw(); }
function pulVoyage(x,z,yaw,p={}){ if(INT.fade) return false; UI.close(); GAME.hold=true; INT.fade={t:0,then:p.then,go(){ if(INT.on) dropInt(); if(PL.car) PL.leave(true); PL.seat=null; PL.x=x; PL.z=z; PL.y=p.y??groundAt(x,z).y; PL.vx=PL.vy=PL.vz=0; PL.air=PL.swim=false; PL.climb=null; PL.yaw=yaw; CAMR.yaw=yaw; CAMR.pitch=.12; CAMR.snap=true; INT.k=0; }}; return true; }
{ const s=myDineSpot; myDineSpot=bd=>FES.act?s(bd):pulSpot(bd)||s(bd); const u=myDineUpdate; myDineUpdate=dt=>{ u(dt); pulLive(dt); }; const w=myDineDraw; myDineDraw=()=>{ w(); pulLiveDraw(); }; }
