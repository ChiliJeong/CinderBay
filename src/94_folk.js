// ============================================================ people who remember you
// Nine regular characters. Eight walk about, Dov is only ever heard. This file: where they are at which hour, how well you know them, talking with them, and the app 'People'.
// What they say is in 94b_folklines.js, the favours they ask are in 94c_folkjobs.js.
// For other files: FOLK_IDS; folkDid(id,'mission'|'stall'|'visit'|'help') when something happened between you and one of them (unknown ids do nothing);
// flkBusy(id): a mission or a favour has them now; flkTake(id,true): you need them for your own scene. The one in the world goes, so there are never two; flkTake(id,false) gives them back.
const FOLK_IDS=['mags','sunday','dov','aida','wei','muthu','lenggang','rosa','pakdin'];
const FLK={P:{},peds:[],out:[],tk:{},on:true,k:'lion',ct:0,name:'People',x:0,z:0,y:0,use:null,J:null,ctx:null};

// ---------------------------------------------------------------- places. at gives x, z and which way they look. in: the kind of house they are inside of, dr where its door is
const flkBy=(k,x,z,a=0)=>()=>{ const o=herSite(k); return [...LW(o,x,(o.fz??o.hz)+z),o.yaw+a]; };
const FLK_PL={
  yard:{n:'the tow yard in Slagside',at:()=>[...LW(POI.yard.o,-3.4,4.2),POI.yard.o.yaw+.3]},
  bar:{n:'the door of Sunday Noodles',at:()=>{ const p=POI.noodle; return [p.x+cos(p.yaw)*1.45+sin(p.yaw)*.2,p.z-sin(p.yaw)*1.45+cos(p.yaw)*.2,p.yaw]; }},
  greens:{n:'the Old Quay Market, out in front',at:flkBy('wetmarket',4.6,5.2,.4)},
  stalls:{n:'the Old Quay Market, by the steps',at:flkBy('wetmarket',1.6,5.4,.7)},
  hatch:{n:'the Turtle Beach Hatchery',in:'turtle',dr:flkBy('turtle',0,1)},
  sand:{n:'the beach behind the hatchery',at:()=>[640,-1168,PI*.55]},
  crack:{n:'the Saltwind Cracker Works, out in front',at:flkBy('keropok',3.4,3,.3)},
  bench:{n:'the clock shop on Old Quay’s main street',in:'clocks',dr:()=>[-11.2,-1040.6]},
  tower:{n:'the foot of the clock tower',at:flkBy('townhall',5,3,PI)},
  kopi:{n:'Kopi & Toast Corner, top of the main street',in:'cafe',dr:()=>[-11.2,-914.4]},
  halt:{n:'Cloud Hill Halt',at:flkBy('hillhalt',3.7,1.5,.2)},
  teah:{n:'Cloud Hill Tea House, on the terrace side',at:flkBy('teahouse',4.4,3,-.4)},
  board:{n:'Hornbill Station, under the board',at:flkBy('railway',6,3,PI*.9)},
  long:{n:'the longhouse veranda',at:flkBy('longhouse',5,1.2)},
  path:{n:'the foot of the longhouse steps',at:flkBy('longhouse',3.4,7.2,.3)},
  ruai:{n:'the longhouse, inside',in:'longhouse',dr:flkBy('longhouse',0,1)},
  craft:{n:'the Bay Craft Market in the city',at:flkBy('craftmarket',-1.6,4.2,.2)},
  step:{n:'the moving stair outside Twin Towers Mall',at:()=>{ const e=flkStair(); return [...LW(e,-2.4,-3.2),e.yaw+.35]; }},
  ward:{n:'the island clinic, with St. Elmo Hospital on the sign',in:'clinic',dr:()=>[226,-1091]},
  food:{n:'the Quayside Hawker Centre, out in front',at:flkBy('hawker',4,3,.2)},
  field:{n:'the edge of the rice fields',at:()=>{ const S=SCN.S.fields; return S?[S.x+31,S.z+3,-PI/2]:flkBy('ricemill',4,3)(); }},
  mill:{n:'the Golden Sheaf Rice Mill, out in front',at:flkBy('ricemill',4,3,.2)},
  hall:{n:'the Village Hall',in:'commhall',dr:flkBy('commhall',0,1)}};
// the exact spot: worked out once, moved a step if something stands there
function flkSpot(k){ const L=FLK_PL[k]; if(L.p) return L.p; const [x,z,yaw]=(L.at||L.dr)(),y=groundAt(x,z).y; if(L.in) return L.p=[x,z,yaw||0,y]; for(let r=0;r<3.6;r+=.45) for(let i=0;i<(r?10:1);i++){ const a=i/10*TAU,X=x+sin(a)*r,Z=z+cos(a)*r,Y=groundAt(X,Z).y; if(abs(Y-y)<.5&&!flkHit(X,Z,Y,.5)) return L.p=[X,Z,yaw,Y]; } return L.p=[x,z,yaw,y]; }
function flkHit(x,z,y,r){ let b=false; COL.each(x-r,z-r,x+r,z+r,o=>{ if(!o.gone&&o.y1>y+.4&&o.y0<y+1.6&&(o.r!==undefined?len2(o.x-x,o.z-z)<o.r+r:circObb(x,z,r,o.x,o.z,o.hx,o.hz,o.c,o.s))) b=true; }); return b; }

// ---------------------------------------------------------------- who they are, what they wear, how they stand, and their day: [from, to, place, on which days]
const flkCity=d=>d%3===2, flkGreens=d=>d%2===0;
const flkArms=(P,la,lf,las,ra,rf,ras)=>{ P.la=la; P.lf=lf; P.las=las; P.ra=ra; P.rf=rf; P.ras=ras; };
const FLK_W={
  mags:{n:'Mags Tolliver',s:'Mags',col:'#b8860b',ini:'MT',hint:'Runs the tow yard in Slagside.',off:'under a car in the shed, or asleep above it',rows:[[8,12.5,'yard'],[13.5,20,'yard']],
    look:()=>({look:makeLook({skin:0xd9a06f,hair:0x8d8d8a,top:0x6d7f4a,bot:0x4a4136,acc:0xd9a62e,wear:['trouser','bun','sleeve','vest']})}),
    pose(P,p){ const t=GAME.t*.5+p.ph0; poseIdle(P,GAME.t); flkArms(P,-.55,-1.75,-.42,-.5,-1.8,-.45); P.pz=.05; P.hyw=.35*sin(t); P.lts=.14; P.lt=-.12; }},
  sunday:{n:'Auntie Sunday',s:'Auntie Sunday',col:'#c9502f',ini:'AS',hint:'Cooks at Sunday Noodles in Saltmarket.',off:'in her kitchen, or asleep with the radio on',rows:[[6.5,8.5,'greens',flkGreens],[10,11.5,'bar'],[15,17,'bar'],[21,22.5,'bar']],
    look:()=>({look:PEDLOOK.food_sunday()}),
    pose(P,p){ const t=GAME.t*1.1+p.ph0; poseIdle(P,GAME.t); flkArms(P,.25,-1.7,.62,-.75,-1.2+.25*sin(t*2)*max(0,sin(t*.3)),-.1); P.hyw=.3*sin(t*.4); P.tx=.03; }},
  dov:{n:'Dov Perrault',s:'Dov',col:'#5b4a8a',ini:'DP',hint:'A voice on Fumarole FM.',off:'on the air, from a place he will not name',rows:[]},
  aida:{n:'Aida',s:'Aida',col:'#1f8a7a',ini:'A',num:'4141',pitch:300,hint:'Somebody counts turtles at Fisher Cove, they say.',off:'at home, asleep, or counting something else',rows:[[8.5,12,'hatch'],[12.5,16,'sand'],[16.5,18,'crack'],[19.5,23,'sand']],
    look:()=>({look:makeLook({skin:0xb87a4a,hair:0x1c1512,top:0x2f7a6a,bot:0xa58d5f,shoe:0x5a4632,acc:0x3a3128,wear:['trouser','sleeve','waist'],s:.96}),hat:fesTudung(0xe8b86a)}),
    pose(P,p){ const t=GAME.t+p.ph0,k=max(0,sin(t*3.2))*(sin(t*.35)>-.3?1:0); poseIdle(P,GAME.t); flkArms(P,-.15,-.3,.1,-.8,-1.75-.08*k,-.18); P.hx=.12+.1*sin(t*.35); P.hyw=.5*sin(t*.5); P.tx=.05; }},
  wei:{n:'Uncle Wei',s:'Uncle Wei',col:'#7a4a2a',ini:'W',num:'1212',pitch:170,hint:'An old man mends clocks on the main street of Old Quay.',off:'at home, winding things',rows:[[9.2,12,'bench'],[12.2,13.4,'tower'],[13.6,17.2,'bench'],[17.6,19.9,'kopi']],
    look:()=>({look:makeLook({skin:0xd9a884,hair:0xdcdcd8,top:0xf2efe6,bot:0x3a3f4a,shoe:0x2a2420,acc:0x6a4a30,wear:['trouser','hairS','vest'],s:.92})}),
    pose(P,p){ const t=GAME.t*.6+p.ph0,k=smooth(-.2,.3,sin(t*.5)); poseIdle(P,GAME.t); flkArms(P,-.1,-.5,.05,lerp(-.3,-.95,k),lerp(-.6,-2.05,k),-.2); P.tx=.16; P.hx=lerp(.05,.22,k); P.pz=.04; }},
  muthu:{n:'Mr. Muthu',s:'Mr. Muthu',col:'#3f5f9a',ini:'M',num:'0606',pitch:150,hint:'An old engine driver sits at Cloud Hill Halt in the morning.',off:'at home, listening for a whistle',rows:[[6.5,11.5,'halt'],[12,14,'teah'],[14.6,17,'board'],[17.6,19.9,'kopi']],
    look:()=>({look:makeLook({skin:0x5a3826,hair:0xbdbab4,top:0xb9a678,bot:0x3a3a40,shoe:0x1b1614,acc:0x24344f,wear:['trouser','cap','hairS','sleeve'],s:.98})}),
    pose(P,p){ const t=GAME.t*.5+p.ph0,k=max(0,sin(t*.7)); poseIdle(P,GAME.t); flkArms(P,.42,-.75,-.3,.42,-.75,-.3); P.tx=-.06; P.hx=-.12*k; P.hyw=.3*sin(t*.35); }},
  lenggang:{n:'Lenggang',s:'Lenggang',col:'#3f7a3a',ini:'L',num:'2222',pitch:140,hint:'A guide in the Rainforest talks to hornbills. He is at the longhouse.',off:'somewhere between two trees, or asleep',rows:[[10,13,'craft',flkCity],[13.6,18,'step',flkCity],[8,12.5,'long',d=>!flkCity(d)],[13,17.6,'path',d=>!flkCity(d)],[18.4,21.6,'ruai']],
    look:()=>({look:makeLook({skin:0xa8683c,hair:0x17120f,top:0x46563a,bot:0x3a3a30,shoe:0x4a3626,acc:0x6a4a2a,wear:['hairL','pack']}),hat:fesHat.band(0xa8201a)}),
    pose(P,p){ const t=GAME.t*.4+p.ph0; poseIdle(P,GAME.t*.5); flkArms(P,-.7,-1.5,-.62,-.62,-1.55,-.6); P.lts=.1; P.rts=.05; P.pz=-.04; P.hyw=.6*smooth(-.4,.4,sin(t))-.3; }},
  rosa:{n:'Rosa',s:'Rosa',col:'#c2527a',ini:'R',num:'8080',pitch:310,hint:'The night nurse at the island clinic sings on the way to work.',off:'asleep. She works at night',rows:[[6.6,8,'stalls'],[16.5,19.4,'food'],[20,6,'ward']],
    look:()=>({look:makeLook({skin:0xc48a5c,hair:0x17110f,top:0x6fb0c0,bot:0x6fb0c0,shoe:0xf0eee8,acc:0xd96a8a,wear:['trouser','hairL','waist'],s:.97})}),
    pose(P,p){ const t=GAME.t*2+p.ph0; poseIdle(P,GAME.t); flkArms(P,.2,-1.6,.6,-.5+.12*sin(t),-1.3+.2*sin(t),-.05); P.pz=.07*sin(t*.5); P.hx=.04; P.py=.08*sin(t*.5); P.hyw=.15*sin(t*.5); }},
  pakdin:{n:'Pak Din',s:'Pak Din',col:'#6a7a2a',ini:'PD',num:'0004',pitch:135,hint:'A rice farmer in the Paddy Flats plays the big drum in the evening.',off:'at home, resting between two rests',rows:[[7,11.4,'field'],[12,14,'mill'],[16,18.4,'field'],[19.6,22.6,'hall']],
    look:k=>({look:makeLook({skin:0x8a5a38,hair:0x9a9690,top:k==='hall'?0x8a3f2a:0x7a8a55,bot:0x5a3a4a,shoe:0x3a2a20,acc:0xd9bd80,wear:['skirt','hairS','sleeve'],s:.95}),hat:k==='hall'?fesHat.songkok():fesHat.farmer()}),
    pose(P,p){ const t=GAME.t*.25+p.ph0; poseIdle(P,GAME.t*.6); flkArms(P,.15,-1.5,.5,.1,-1.45,.5); P.tx=-.05; P.hyw=.35*sin(t); P.hx=-.05; }}};
const FLK_OUT=FOLK_IDS.filter(k=>k!=='dov');
// where somebody is at this hour of this day: {k, L the place, a, b} or null. Everybody in a room works it out alike
function flkAt(id,d=GAME.day,h=GAME.hour){ const g=floor(d); for(const [a,b,k,on] of FLK_W[id].rows) if(fesHours(h,[[a,b]])&&(!on||on(g))) return {k,L:FLK_PL[k],a,b}; return null; }
// the next place they will be at, looked for in the coming day
function flkNext(id){ for(let i=1;i<56;i++){ const h=GAME.hour+i*.5,s=flkAt(id,GAME.day+floor(h/24),h%24); if(s) return {...s,h:s.a,tom:GAME.day+floor(h/24)>floor(GAME.day)&&s.a<GAME.hour}; } return null; }

// ---------------------------------------------------------------- what is kept, STAT.flk={v,on,md,p:{id:{f,n,last,...}}}. A save can be old or edited: everything is looked at once when it comes in
function flkBook(){ let B=STAT.flk; if(FLK.ok&&FLK.ok===B) return B; if(!B||typeof B!=='object'||Array.isArray(B)) B=STAT.flk={}; const N=(v,a,b,d=0)=>typeof v==='number'&&v>=a&&v<=b?v:d,p={}; for(const id of FOLK_IDS){ const q=B.p&&typeof B.p==='object'&&B.p[id]||{},s=p[id]={f:N(q.f,0,999),n:floor(N(q.n,0,3)),last:N(q.last,0,1e6),td:N(q.td,0,1e6),fd:N(q.fd,0,1e6),gd:N(q.gd,0,1e6),ad:N(q.ad,0,1e6),kn:[],said:[],an:{}};
    for(const k of ['kn','said']) if(Array.isArray(q[k])) s[k]=q[k].filter(v=>Number.isInteger(v)&&v>=0&&v<400).slice(-44); if(q.cb&&typeof q.cb==='object') for(const [k] of flkQ(id)) if(q.cb[k]) (s.cb=s.cb||{})[k]=1; if(q.an&&typeof q.an==='object') for(const [k] of flkQ(id)) if(Number.isInteger(q.an[k])) s.an[k]=clamp(q.an[k],0,3); for(const k of ['miss','kept','crash','hit','rude']) if(q[k]) s[k]=1;
    const r=q.pr; if(r&&typeof r==='object'&&FLK_PL[r.k]&&r.d>=0&&r.a>=0&&r.b>=0) s.pr={d:+r.d,k:r.k,a:+r.a,b:+r.b}; }
  B.p=p; B.on=B.on===0?0:1; B.md=N(B.md,0,1e6); return FLK.ok=B; }
const flkS=id=>flkBook().p[id];
const flkSave=()=>{ if(!STORY.cur) SAVE.write(); };
// how well: 0 not met or hardly, 1 known, 2 friends, 3 close
const flkLv=id=>{ const s=flkS(id); return s.f>=12&&s.n>=2?3:s.f>=6&&s.n>=1?2:s.f>=2?1:0; };
const FLK_LV=['You have hardly met','You know each other','Friends','Close friends'];
const flkMet=id=>flkS(id).last>0;
function folkDid(id,what){ if(!FOLK_IDS.includes(id)) return; const s=flkS(id),k=what==='mission'?2:1; if(s.dd===floor(GAME.day)+what) return; s.dd=floor(GAME.day)+what; s.f+=k; }
const flkBusy=id=>!!FLK.tk[id]||!!STORY.cur&&!STORY.cur.m.side&&(id==='mags'||id==='sunday');
function flkTake(id,on){ if(!FOLK_IDS.includes(id)) return; if(on){ FLK.tk[id]=1; /* and whoever is still walking off from the last thing */ for(const q of FLK.out) if(q.flk===id) q.leaves=min(q.leaves,.4); const P=FLK.P[id]; if(P&&P.p) flkOff(id,true); } else delete FLK.tk[id]; }

// ---------------------------------------------------------------- is it true? The words a line can ask for
const flkRide=()=>{ const c=PL.car||PL.ride; return c&&!c.gone&&!c.dead&&!c.boat&&len2(c.x-PL.x,c.z-PL.z)<45?c:null; };
function flkIs(w,id){ if(w[0]==='!') return !flkIs(w.slice(1),id); const s=flkS(id),h=GAME.hour,[k,v]=w.split(':'),S=STAT; switch(k){
    case 'new': return !s.last; case 'gap0': return s.last>0&&s.last===floor(GAME.day); case 'gap1': { const g=floor(GAME.day)-s.last; return s.last>0&&g>=1&&g<=2; } case 'gap3': { const g=floor(GAME.day)-s.last; return s.last>0&&g>=3&&g<8; } case 'gap8': return s.last>0&&floor(GAME.day)-s.last>=8;
    case 'k1': return flkLv(id)>0; case 'k2': return flkLv(id)>1; case 'k3': return flkLv(id)>2; case 'miss': case 'kept': case 'crash': case 'hit': case 'rude': return !!s[k];
    case 'rain': return SKY.rain>.35; case 'dry': return SKY.rain<.1; case 'morn': return h>=5&&h<11; case 'noon': return h>=11&&h<14; case 'aft': return h>=14&&h<18; case 'eve': return h>=18&&h<22; case 'night': return h>=22||h<5; case 'hot': return h>=11&&h<16&&SKY.rain<.1;
    case 'heat': return LAW.heat>0; case 'hurt': return PL.hp<40; case 'armed': return PL.wep>0; case 'poor': return PL.cash<40; case 'rich': return PL.cash>=20000; case 'bust': return S.busts>0; case 'outs': return S.outs>0; case 'rides': case 'fares': case 'washes': case 'parcels': return S[k]>0;
    case 'ride': return !!flkRide(); case 'beat': { const c=flkRide(); return !!c&&c.hp<c.hp0*.55; } case 'm': return !!STORY.done[v]; case 'sea': return !!seaNow(); case 'sean': return !seaNow()&&seaNext().in<=2; case 'st': return !!S.stl&&typeof S.stl==='object'&&Object.keys(S.stl).length>0;
    case 'know': return flkLv(v)>0; case 'fv': { const [a,n]=v.split('.'); return flkS(a).n>=+n; } case 'fit': return PL.outfit===+v; case 'mp': return NET.on&&NET.M.some(m=>m&&m.here&&!m.away&&len2(m.x-PL.x,m.z-PL.z)<25);
    case 'city': case 'step': case 'clinic': case 'hall': case 'kopi': case 'field': case 'bench': { const a=flkAt(id); return !!a&&(k==='city'?a.k==='craft'||a.k==='step':a.k===(k==='clinic'?'ward':k)); } default: return k.startsWith('me')?s.n>=+k.slice(2):false; } }
const FLK_NUM=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
function flkFill(t,id){ return t.replace(/\{(\w+)\}/g,(m,k)=>{ const d=floor(GAME.day),s=flkS(id); switch(k){ case 'ago': { const n=d-s.last; return n===7?'A whole week':n<13?`${FLK_NUM[n]} day${n===1?'':'s'}`:`${n} days`; } case 'fest': { const q=seaNow(); return q?q.name:'A feast'; } case 'next': return seaNext().name; case 'nextin': { const n=seaNext().in; return n===1?'tomorrow':`in ${FLK_NUM[n].toLowerCase()} days`; }
    case 'car': { const c=flkRide(); return c?c.V.name:'car'; } case 'day9': return 3+d*7%40; case 'eggs': return 380+d*37%240; case 'bags': return 4+d%9; default: return m; } }); }
// the lines, taken apart once
const FLK_C={}; const flkPool=(id,k)=>FLK_C[id+k]||(FLK_C[id+k]=(FLK_L[id][k]||'').split('\n').filter(l=>l&&l[0]!=='>').map(l=>{ const a=l.split('|'); return {w:a[0]?a[0].split(' '):[],t:a.slice(1)}; }));
const flkQ=id=>FLK_C[id+'Q']||(FLK_C[id+'Q']=(()=>{ const L=[]; for(const l of FLK_L[id].Q.split('\n')){ const a=l.split('|'); if(l[0]==='>') L[L.length-1][2].push([a[0].slice(1),a[1],a[2]]); else L.push([a[0],a[1],[]]); } return L; })());
// one line out of a pool: true now, not said for the longest time, and rather one that fits this very moment than one that always does
function flkPick(id,pool,from,o={}){ const s=flkS(id); let b=null,bk=-1e9; pool.forEach((l,i)=>{ if(!l.w.every(w=>flkIs(w,id))) return; const n=s.said.lastIndexOf(from+i),k=(n<0?100:-n)+(o.flat?0:l.w.length*9)+R()*(n<0?14:3); if(k>bk){ bk=k; b=i; } }); if(b===null) return null; s.said=s.said.filter(v=>v!==from+b); s.said.push(from+b); if(s.said.length>44) s.said.shift(); return pool[b]; }
const flkHello=id=>{ const s=flkS(id),F=FLK_F[id]; for(const k of ['hit','miss','kept','crash','rude']) if(s[k]&&F&&F[k]&&!LAW.heat){ s[k]=0; return flkFill(F[k],id); } const G=flkPool(id,'G'),first=G.filter(l=>l.w[0]===(LAW.heat>0?'heat':s.last?'':'new')),L=first.length?first:G.filter(l=>l.w[0]!=='new'); return flkFill((flkPick(id,L.length?G.map(l=>L.includes(l)?l:FLK_NO):G,0)||G[G.length-1]).t[0],id); };
const FLK_NO={w:['never'],t:['']};
const flkChat=id=>{ const s=flkS(id); /* now and then they come back to what you told them */ const q=flkQ(id).filter(([k])=>s.an[k]!==undefined&&!(s.cb&&s.cb[k])&&s.ad<floor(GAME.day)); if(q.length&&R()<.5){ const [k,,A]=q[0]; (s.cb=s.cb||{})[k]=1; const a=A[s.an[k]]; if(a&&a[2]) return a[2]; } const l=flkPick(id,flkPool(id,'T'),100); return l?flkFill(l.t[0],id):'Hm.'; };
const flkTell=id=>{ const s=flkS(id),A=flkPool(id,'A'),lv=flkLv(id); return A.findIndex((l,i)=>!s.kn.includes(i)&&+l.w[0]<=lv&&l.w.slice(1).every(w=>flkIs(w,id))); };
const flkFacts=id=>{ const s=flkS(id),A=flkPool(id,'A'); return s.kn.filter(i=>A[i]).map(i=>s.n>2&&FLK_AFTER[id]&&FLK_AFTER[id][i]||A[i].t[0]).concat(s.n>2&&FLK_AFTER[id]?Object.entries(FLK_AFTER[id]).filter(([i])=>!s.kn.includes(+i)).map(q=>q[1]):[]); };

// ---------------------------------------------------------------- talking: one panel, their words on top, two or three things to say below. You can read as long as you like
const FLK_ASK=[['What is new?','How is the day?','And how are you?','Go on.','Tell me something.'],['Tell me about yourself','What should I know about you?','Where do you come from?','And you? Really?']];
const FLK_BYE=['See you','Take care','I have to go','Until next time'];
function flkTalk(id,p){ const W=FLK_W[id]; if(STORY.cur){ const t='You are in the middle of something. Finish it, I will be about.'; p?p.say(t):UI.toast(`${W.s}: ${t}`); return; } if(LAW.heat>0){ const t=flkFill(flkPick(id,flkPool(id,'G').map(l=>l.w[0]==='heat'?l:FLK_NO),0).t[0],id); p?(p.talkT=GAME.t+3,UI.say(W.s,t,3800)):UI.toast(`${W.s}: ${t}`,4200); return; }
  const s=flkS(id),d=floor(GAME.day),a=flkAt(id),T={id,p,n:0,q:null,ask:null,told:false}; if(s.pr&&a&&s.pr.d===d&&s.pr.k===a.k){ s.kept=1; s.pr=null; s.f+=2; } T.t=flkHello(id); if(p) p.talkT=GAME.t+3; if(s.last!==d){ s.f++; s.last=d; } PHONE.on&&PHONE.close(); flkThreads(); UI.menu(()=>flkMenu(T)); }
function flkMenu(T){ const id=T.id,W=FLK_W[id],s=flkS(id),lv=flkLv(id),d=floor(GAME.day),I=[],say=(t,then)=>()=>{ T.t=t; T.q=T.ask=null; if(then) then(); if(T.p) T.p.talkT=GAME.t+3; UI.refresh(); }; const m={title:W.n,sub:`“${T.t}”`,items:I};
  if(T.q){ const [k,,A]=T.q; A.forEach(([t,r],i)=>I.push({t,act(){ s.an[k]=i; s.ad=d; s.f++; say(r)(); }})); return m; }
  if(T.ask){ const f=T.ask; I.push({t:f.yes||'I will do it',d:f.d,p:f.i>=s.n&&f.pay?f.pay:undefined,act(){ flkBegin(id,f.i); }},{t:'Not today',act:say(f.no||'No hurry. Ask me again.')}); return m; }
  if(T.n<3) I.push({t:FLK_ASK[0][(d+T.n*2)%5],act:()=>{ T.n++; const q=flkQ(id).find(([k])=>s.an[k]===undefined); if(q&&T.n===2&&s.ad!==d){ T.q=q; T.t=q[1]; if(T.p) T.p.talkT=GAME.t+3; UI.refresh(); } else say(flkChat(id))(); }});
  const k=flkTell(id); if(k>=0&&!T.told) I.push({t:FLK_ASK[1][(k+d)%4],act(){ T.told=true; s.kn.push(k); say(flkPool(id,'A')[k].t[1])(); }});
  const F=FLK_FAV[id],f=F&&F[min(s.n,2)]; if(f&&(s.n>2?T.n>1:lv>=min(s.n+1,2))&&s.fd!==d){ const all=s.n>2,g=all?F[d%3]:f; I.push({t:all?`Shall we do that again? (${g.t})`:'Can I help you with something?',d:all?'for the fun of it, no pay':undefined,act(){ if(g.h&&!fesHours(GAME.hour,g.h)) say(g.late)(); else { T.ask={...g,i:all?d%3:s.n}; T.t=all?g.again||g.ask:g.ask; UI.refresh(); } }}); }
  const G=FLK_GIFT[id]; if(G&&s.n>1&&s.gd!==d&&(!G.when||G.when())) I.push({t:G.t,d:G.d,act(){ s.gd=d; const r=G.act(); if(r===false) return; say(G.say)(); flkSave(); }});
  if(id!=='dov'&&lv>0&&!s.pr&&T.n>0&&I.length<4){ const r=flkPlan(id); if(r) I.push({t:'Shall I come by tomorrow?',act:say(`Tomorrow, then. ${flkUp(r.L.n)}, from ${appClock(r.a)} to ${appClock(r.b)}. ${FLK_F[id].pl}`,()=>{ s.pr={d:d+1,k:r.k,a:r.a,b:r.b}; })}); }
  I.push({t:FLK_BYE[(d+T.n)%4],act(){ UI.close(); if(T.n<1&&s.last&&R()<.3&&lv>0&&!T.told) s.rude=1; if(T.p&&fesUp(T.p)) T.p.say(pick(['Go well.','Mind how you go.','See you.','Come again.'],R)); flkSave(); }}); return m; }
const flkUp=t=>t[0].toUpperCase()+t.slice(1);
function flkPlan(id){ const d=floor(GAME.day)+1,L=FLK_W[id].rows.filter(([a,b,,on])=>(!on||on(d))&&a<b); if(!L.length) return null; const [a,b,k]=L.reduce((x,y)=>y[1]-y[0]>x[1]-x[0]?y:x); return {a,b,k,L:FLK_PL[k]}; }

// ---------------------------------------------------------------- the ones you see out of doors. Only made when you are near; they come from round a corner and go round one
function flkMake(id,x,z,yaw,y,k){ const W=FLK_W[id],f=W.look(k),p=fesPerson(FLK,x,z,yaw,f,W.pose,{any:true,yr:y+1.2,set:{flk:id,keep:true,noCash:true,hp:120}}); p.hit=function(...a){ if(a[3]==='player') flkS(id).hit=1; Ped.prototype.hit.apply(this,a); }; return p; }
function flkOff(id,quick){ const P=FLK.P[id],p=P.p; P.p=null; if(!p||p.gone) return; const seen=inView(p.x,p.y+1,p.z,1.4)&&len2(p.x-CAM.x,p.z-CAM.z)<70; if(!seen||p.down||p.hp<=0){ p.gone=true; return; } const q=quick?null:fesFrom({x:p.x,z:p.z,y:p.y,gate:[p.x,p.z],clear:1},true); p.leaves=quick?.4:30; if(q){ p.home=null; p.path=[q]; p.wv=1.7; } else p.leaves=.4; FLK.out.push(p); }
function flkOne(id,first){ const P=FLK.P[id]||(FLK.P[id]={p:null,wait:0}),a=flkAt(id); if(P.p&&(P.p.gone||P.p.hp<=0||!PEDS.includes(P.p))){ if(P.p.hp<=0) P.wait=GAME.t+60; P.p=null; } let w=null,d=1e9; if(a&&!a.L.in){ const q=flkSpot(a.k); d=len2(q[0]-PL.x,q[1]-PL.z); if(d<(P.p?110:78)&&!flkBusy(id)) w=a.k; }
  if(P.p&&P.k!==w) flkOff(id,flkBusy(id)); if(P.p||!w||P.wait>GAME.t||FLK.out.some(p=>p.flk===id)) return; const q=flkSpot(w); P.k=w; if(first||d>52||!inView(q[0],q[3]+1,q[1],1.6)){ P.p=flkMake(id,...q,w); return; }
  const f=fesFrom({x:q[0],z:q[1],y:q[3],gate:[q[0],q[1]],clear:1},(P.tr=(P.tr||0)+1)>8); if(!f){ /* no level way in, as up on a veranda: after a while they are simply out of the door */ if(P.tr>9&&d>3){ P.tr=0; P.p=flkMake(id,...q,w); } else P.wait=GAME.t+.8; return; } P.tr=0; const p=P.p=flkMake(id,f[0],f[1],atan2(q[0]-f[0],q[1]-f[1]),groundAt(f[0],f[1]).y,w); p.home=q; p.path=[[q[0],q[1]]]; }
function flkTick(dt){ if(GAME.t<FLK.gt-.5||GAME.t-FLK.gt>5||FLK.gt===undefined){ FLK.ct=0; FLK.first=true; } FLK.gt=GAME.t; if(FLK.J&&STORY.cur!==FLK.J) flkOver(); flkStairTick(dt);
  for(let i=FLK.out.length-1;i>=0;i--){ const p=FLK.out[i]; p.leaves-=dt; if(p.leaves<.4) p.fade=max(0,p.leaves/.4-.1); if(p.gone||p.leaves<=0||p.leaves<29&&(!inView(p.x,p.y+1,p.z,1.4)||len2(p.x-CAM.x,p.z-CAM.z)>75)||!PEDS.includes(p)){ p.gone=true; FLK.out.splice(i,1); } }
  fesFolkTick(FLK,dt); flkIn(); if(INT.on){ for(const id of FLK_OUT){ const P=FLK.P[id]; if(P&&P.p){ P.p.gone=true; P.p=null; } } for(const p of FLK.out) p.gone=true; FLK.first=true; } else { FLK.ct-=dt; if(FLK.ct<=0){ FLK.ct=.4; const f=FLK.first; FLK.first=false; for(const id of FLK_OUT) flkOne(id,f); } }
  { const c=PL.car,v=c?c.speed:0; /* driving into something right outside somebody's place */ if(c&&c===FLK.c&&FLK.v-v>5.5&&FLK.v>8) for(const id of FLK_OUT){ const P=FLK.P[id]; if(P&&P.p&&len2(P.p.x-c.x,P.p.z-c.z)<19){ flkS(id).crash=1; P.p.say(pick(['Hey! That was standing there!','Aiyoh! The brake is the other one!','I saw that. Everybody saw that.'],R)); } } FLK.c=c; FLK.v=v; }
  if((FLK.st=(FLK.st||0)-dt)<0){ FLK.st=2; flkSlow(); } if(FLK.tick2) FLK.tick2(dt); }
// ---- inside: when you come through a door and the hour says they are here
function flkFree(c){ let b=null,bk=1e9; const D=INT.door,X=D.lx??0; for(let x=c.x0+.8;x<c.x1-.7;x+=.5) for(let z=c.z1-1.6;z>c.z0+.8;z-=.5){ if(!c.canStand(x,z,.45)) continue; const [wx,wz]=LW(c.o,x,z); if(INT.peds.some(p=>len2(p.x-wx,p.z-wz)<1.5)||INT.uses.some(u=>len2(u.x-wx,u.z-wz)<1)) continue; const q=abs(len2(x-X,z-c.z1)-4.2)+(abs(x-X)<1.1?2:0); if(q<bk){ bk=q; b=[x,z]; } } return b; }
function flkIn(){ const c=INT.on?INT.ctx:null; if(c===FLK.ctx) return; FLK.ctx=c; if(!c||c.floor||!INT.door) return; const v=INT.venue,D=INT.door;
  for(const id of FLK_OUT){ const a=flkAt(id); if(!a||a.L.in!==v||flkBusy(id)||!c.isOpen) continue; const q=flkSpot(a.k); if(len2(q[0]-D.x,q[1]-D.z)>16) continue; const s=flkFree(c); if(!s) continue; const W=FLK_W[id],f=W.look(a.k),yaw=atan2((D.lx??0)-s[0],c.z1-s[1]); const p=spawnInside(c,{x:s[0],z:s[1],yaw,look:f.look,role:W.n,label:`Talk to ${W.s}`,talk:p=>flkTalk(id,p),poseFn:W.pose}); p.ph0=1; p.flk=id; if(f.hat){ p.hat=f.hat; p.draw=fesPedDraw; } }
  // the two who have a shop of their own are at the counter anyway: they get one line more in their list
  for(const [id,r] of [['mags','Mags Tolliver'],['sunday','Auntie Sunday']]) for(const p of INT.peds) if(p.role===r&&p.menu&&!p.flk){ const m=p.menu; p.flk=id; p.menu=()=>{ const q=typeof m==='function'?m():m; return {...q,items:[...q.items,{t:`Sit down with ${FLK_W[id].s} a minute`,d:'just to talk',act(){ UI.close(); flkTalk(id,p); }}]}; }; } }
// ---- what E does next to one of them
function flkUse(bd){ if(FES.act||PL.dead||PL.down||INT.on||INT.fade) return null; const u=FLK.use; if(u&&(u.car||!PL.car)&&!PL.swim&&!PL.climb&&!PL.seat&&len2(u.x-PL.x,u.z-PL.z)<u.r) return {label:u.label,go(){ u.hit=true; }}; if(PL.car||PL.seat||PL.swim||PL.climb||PL.air) return null; let b=null,k=min(bd-.1,2); for(const id of FLK_OUT){ const P=FLK.P[id],p=P&&P.p; if(!p||!fesUp(p)||p.path.length||abs(p.y-PL.y)>1.6) continue; const d=len2(p.x-PL.x,p.z-PL.z); if(d<k){ k=d; b=p; } } if(b){ b.home&&(b.yaw=dampA(b.yaw,atan2(PL.x-b.x,PL.z-b.z),6,GAME.dt)); return {label:`Talk to ${FLK_W[b.flk].s}`,go:()=>flkTalk(b.flk,b)}; } return null; }
{ const s=myDineSpot; myDineSpot=bd=>flkUse(bd)||s(bd); const u=myDineUpdate; myDineUpdate=dt=>{ u(dt); flkTick(dt); }; const w=myDineDraw; myDineDraw=()=>{ w(); flkDraw(); }; const b=buildHeritage; buildHeritage=()=>{ b(); flkBuild(); }; }

// ---------------------------------------------------------------- promises, messages, and who is in the phone. Every two seconds is enough
const flkCon=id=>CON[id]||FLK.C&&FLK.C[id];
function flkThreads(){ FLK.C=FLK.C||{}; for(const id of FOLK_IDS){ if(CON[id]) continue; const W=FLK_W[id],i=CONTACTS.findIndex(c=>c.id==='flk_'+id),want=flkMet(id)&&flkLv(id)>0; if(want&&i<0){ const c=FLK.C[id]||(FLK.C[id]={id:'flk_'+id,name:W.n,short:W.s,sub:W.hint&&flkUp(FLK_SUB[id]),num:W.num,col:W.col,ini:W.ini,pitch:W.pitch,log:[],...flkVoice(id)}); CONTACTS.push(c); } else if(!want&&i>=0) CONTACTS.splice(i,1); const c=FLK.C[id]; if(want&&c&&PHONE.th&&!PHONE.th[c.id]) PHONE.th[c.id]={c,m:[],un:0,typing:false,last:''}; } }
const FLK_SUB={aida:'turtle hatchery',wei:'clocks and radios',muthu:'hill train, retired',lenggang:'forest guide',rosa:'night nurse',pakdin:'rice and drum'};
// is this an hour to ring them? Then what they say, short; otherwise a machine
const flkAwake=id=>{ const h=GAME.hour; return id==='dov'?!(h>=11&&h<15):id==='rosa'?!(h>=8.2&&h<15.5):h>=6.5&&h<(id==='aida'?23.5:id==='sunday'?26:22.5)||id==='sunday'&&h<2; };
const flkWhere=id=>{ if(flkBusy(id)) return 'busy with something, I will tell you later'; const a=flkAt(id); if(a) return `at ${a.L.n.replace(/, inside$/,'')}, until ${appClock(a.b)}`; const n=flkNext(id); return n?`on my way. You find me at ${n.L.n} from ${appClock(n.h)}`:'about'; };
function flkCall(id){ const W=FLK_W[id]; if(!flkAwake(id)) return [`This is the telephone of ${W.n}.`,id==='rosa'?'I am asleep. If it is bleeding, call the clinic. If it is not, call me tonight.':'I cannot come to the telephone. Say it slowly after the noise.']; const s=flkS(id),L=[flkFill(flkPick(id,flkPool(id,'T').map(l=>/\b(here|there|this|that|look)\b/i.test(l.t[0])||l.w.some(w=>/^(ride|beat|fit|armed|hurt|mp|clinic|hall|kopi|step|city|field|bench)/.test(w))?FLK_NO:l),100)?.t[0]||'Hm.',id),`I am ${flkWhere(id)}.`]; if(s.pr) L.push(floor(GAME.day)===s.pr.d?'And you said you would come today. I have not forgotten.':'And tomorrow you come by. Good.'); if(s.last!==floor(GAME.day)) s.last=floor(GAME.day); return [FLK_F[id]&&FLK_F[id].tel||'Hello?',...L]; }
function flkVoice(id){ const F=FLK_F[id]; return {quick:['Where are you?','How are you?','Thank you!'],call:()=>flkCall(id),re:{hi:[F.tel],how:[()=>flkChat(id)],where:[()=>`I am ${flkWhere(id)}.`],thanks:[F.ty],any:F.any,bye:['Bye.'],who:[`${FLK_W[id].n}. Who else has this number?`],job:[()=>flkS(id).n>2?'Nothing now. Come anyway.':'Come and see me. I ask such things to a face.']}}; }
function flkSlow(){ const B=flkBook(),d=floor(GAME.day),h=GAME.hour; flkThreads(); for(const id of FOLK_IDS){ const s=B.p[id]; if(s.pr&&(d>s.pr.d||d===s.pr.d&&h>s.pr.b)){ s.pr=null; s.miss=1; s.f=max(0,s.f-1); PHONE.dirty=true; } }
  if(!B.on||B.md===d||STORY.cur||LAW.heat||PL.dead||GAME.napping||UI.talking()||h<8||h>21.5||(FLK.mt=(FLK.mt??40)-2)>0) return; const L=FOLK_IDS.filter(id=>id!=='dov'&&flkMet(id)&&flkLv(id)>0&&flkAwake(id)); if(!L.length) return;
  const due=L.find(id=>B.p[id].pr&&B.p[id].pr.d===d&&h<B.p[id].pr.b); if(due){ const p=B.p[due].pr; flkMsg(due,`You said you would come today. ${flkUp(FLK_PL[p.k].n)}, until ${appClock(p.b)}.`); return; } if(R()<.995) return; const id=pick(L,R),s=B.p[id],F=FLK_FAV[id]; flkMsg(id,s.n<3&&s.fd!==d&&flkLv(id)>=min(s.n+1,2)&&R()<.5?FLK_F[id].job:seaNow()&&R()<.7?`${seaNow().name} today! Eat something for me.`:pick(FLK_F[id].msg,R)); }
function flkMsg(id,t){ const c=flkCon(id); if(!c) return; flkBook().md=floor(GAME.day); FLK.mt=60; PHONE.note(c,t,'thread'); }

// ---------------------------------------------------------------- the app: who you know, what you know, where they are
const flkMeter=lv=>`<span class="lv" aria-hidden="true">${[1,2,3].map(i=>`<i class="${lv>=i?'on':''}"></i>`).join('')}</span>`;
function flkNowRow(id){ const a=flkAt(id); if(flkBusy(id)) return ['With somebody just now','',null]; if(a) return [flkUp(a.L.n),`until ${appClock(a.b)}`,flkSpot(a.k)]; if(id==='dov') return ['On the air','from a place he will not name',null]; const n=flkNext(id); return [flkUp(FLK_W[id].off),n?`next: ${n.L.n}, ${n.tom?'tomorrow ':''}from ${appClock(n.h)}`:'',n?flkSpot(n.k):null]; }
APP.people={name:'People',bg:'linear-gradient(160deg,#f2a65a,#d9534f)',cur:null,ico:'<svg viewBox="0 0 24 24" fill="#fff"><circle cx="8.6" cy="8.2" r="3.4"/><path d="M2.4 19c0-3.6 2.7-6 6.2-6s6.2 2.4 6.2 6z"/><circle cx="16.8" cy="9.4" r="2.6"/><path d="M16.6 13.4c3 0 5.1 2 5.1 5.6h-5.1c0-2.2-.6-4-1.9-5.2.6-.3 1.2-.4 1.9-.4z"/></svg>',live:3,
  at(){ return this.cur||'list'; },back(){ if(!this.cur) return false; this.cur=null; return true; },reset(){ this.cur=null; flkReset(); },
  view(){ const B=flkBook(); if(this.cur) return this.one(this.cur); const met=FOLK_IDS.filter(flkMet),no=FOLK_IDS.filter(k=>!flkMet(k)),row=id=>{ const W=FLK_W[id],lv=flkLv(id),s=flkS(id); return appRow({act:'who',v:id,ini:W.ini,col:W.col,t:W.n,s:s.pr?(s.pr.d===floor(GAME.day)?'You promised to come by today':'You promised to come by tomorrow'):`${FLK_LV[lv]} · ${flkBusy(id)?'busy':flkAt(id)?flkAt(id).L.n:id==='dov'?'on the air':'not about just now'}`,r:flkMeter(lv)}); };
    return appTop('People')+`<div class="scroll people">${met.length?`<div class="sec">You know</div><div class="card">${met.map(row).join('')}</div>`:''}${no.length?`<div class="sec">${met.length?'Not yet':'Somebody to meet'}</div><div class="card">${no.map(id=>appRow({act:'who',v:id,ini:'?',col:'#8a8f98',t:CON[id]?FLK_W[id].n:'Somebody',s:FLK_W[id].hint})).join('')}</div>`:''}<div class="card"><button type="button" class="rowl sw" data-act="msg" data-v="" role="switch" aria-checked="${!!B.on}"><div class="tx"><b>Messages from them</b><span>Now and then, never more than one a day</span></div><i class="tog${B.on?' on':''}"></i></button></div></div>`; },
  one(id){ const W=FLK_W[id],s=flkS(id),lv=flkLv(id),met=flkMet(id),[t,u,at]=flkNowRow(id),K=flkFacts(id),nm=met||CON[id]?W.n:'Somebody',keep=s.n>2&&FLK_KEEP[id]; return appTop(nm,{back:true,sub:met?FLK_LV[lv]:'You have not met'})+`<div class="scroll people"><div class="hero">${avH(W.col,met||CON[id]?W.ini:'?')}<div><b>${esc(nm)}</b><span>${met?FLK_LV[lv]:esc(W.hint)}</span>${met?flkMeter(lv):''}</div></div>
      <div class="sec">${flkAt(id)?'Now':'Where'}</div><div class="card pd"><b class="big">${esc(t)}</b>${u?`<p>${esc(u)}</p>`:''}${at?`<div class="two">${appBtn('route',id,'Show the way')}${appBtn('cab',id,'Get a Greb','ghost')}</div>`:''}</div>
      ${met||CON[id]?`<div class="two pdx">${id==='dov'?appBtn('talk',id,flkAwake(id)?'Call and talk':'Call'):appBtn('call',id,'Call')}</div>`:''}${s.pr?`<div class="sec">You promised</div><div class="card pd"><b>${s.pr.d===floor(GAME.day)?'Today':'Tomorrow'}, ${appClock(s.pr.a)} to ${appClock(s.pr.b)}</b><p>${esc(flkUp(FLK_PL[s.pr.k].n))}</p></div>`:''}
      ${met?`<div class="sec">What you know</div><div class="card pd">${K.length?`<ul>${K.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`:'<p>Nothing yet. Ask them about themselves.</p>'}</div><div class="sec">Between you</div><div class="card pd"><p>${s.n?`You helped out ${['','once','twice','three times'][s.n]}: ${FLK_FAV[id].slice(0,s.n).map(f=>esc(f.t)).join(', ')}.`:'You have not helped them with anything yet.'}</p>${s.n<3?`<p>${lv>=min(s.n+1,2)?(s.fd===floor(GAME.day)?'Enough for today. Come again tomorrow.':'They might have something to ask you.'):'Get to know them a little better first.'}</p>`:''}${keep?`<p>${esc(keep.s)}</p>`:''}</div>`:''}</div>`; },
  act(a,v){ if(a==='who'){ this.cur=v; PHONE.dirty=true; } else if(a==='msg'){ const B=flkBook(); B.on=B.on?0:1; flkSave(); PHONE.dirty=true; } else if(a==='route'||a==='cab'){ const at=flkNowRow(v)[2]; if(!at) return; const n=flkMet(v)||CON[v]?FLK_W[v].s:'somebody'; a==='route'?appPin(at[0],at[1],n):appCab(at[0],at[1],n); } else if(a==='call') PHONE.call(flkCon(v)||{id:'x',name:FLK_W[v].n,short:FLK_W[v].s,ini:FLK_W[v].ini,col:FLK_W[v].col,num:FLK_W[v].num,pitch:FLK_W[v].pitch,call:()=>flkCall(v)}); else if(a==='talk'){ if(!flkAwake(v)) PHONE.call({...CON.dov,vm:true,call:()=>['This is Fumarole FM. It is noon, so I am asleep.','Leave a message, or hum.']}); else flkTalk(v,null); } },
  badge(){ const d=floor(GAME.day); return FOLK_IDS.filter(id=>{ const r=flkS(id).pr; return r&&r.d===d; }).length; },
  css:`#phone .people .rowl .tx span{white-space:normal}#phone .people .lv{display:inline-flex;gap:4px;flex:none}#phone .people .lv i{width:9px;height:9px;border-radius:50%;border:2px solid #b0572f;box-sizing:border-box}#phone .people .lv i.on{background:#d9534f;border-color:#d9534f}
#phone .people .card{display:block;padding:4px 0;background:#fff;border-radius:16px;margin:0 12px 12px;overflow:hidden}#phone .people .card.pd{padding:14px 16px}#phone .people .card p{margin:4px 0 0;font-size:15px;line-height:1.4;color:#4a4f57}#phone .people .big{font-size:17px;line-height:1.3;display:block}
#phone .people .two{display:flex;gap:8px;margin-top:12px}#phone .people .two .btn{flex:1;min-height:44px;margin:0}#phone .people .two .btn.ghost{background:#eceef1;color:#1c1f24}#phone .people .two.pdx{margin:0 12px 12px}
#phone .people ul{margin:0;padding-left:20px}#phone .people li{font-size:15px;line-height:1.4;margin:5px 0;color:#2a2e35}#phone .people .hero{display:flex;gap:14px;align-items:center;padding:14px 18px 6px}#phone .people .hero .av{flex:none}#phone .people .hero b{font-size:22px;display:block;line-height:1.15}#phone .people .hero span{font-size:15px;color:#5b6068;display:block}#phone .people .hero .lv{display:inline-flex;margin-top:6px}
#phone .people .sw{width:100%}#phone .people .tog{flex:none;width:50px;height:30px;border-radius:15px;background:#8d939c;position:relative}#phone .people .tog:after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff}#phone .people .tog.on{background:#2a8a4a}#phone .people .tog.on:after{left:23px}`};
function flkReset(){ FLK.draw=FLK.tick2=FLK.cur=FLK.tt=null; FLK.ok=null; FLK.tk={}; FLK.use=null; FLK.J=null; FLK.ctx=null; FLK.out.length=0; FLK.peds.length=0; FLK.first=true; FLK.mt=40; for(const id in FLK.P) FLK.P[id]={p:null,wait:0}; for(let i=CONTACTS.length-1;i>=0;i--) if(CONTACTS[i].id.startsWith('flk_')) CONTACTS.splice(i,1); }
