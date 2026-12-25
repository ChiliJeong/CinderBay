// ============================================================ a second chapter of story, on Hornbill Island: what its six jobs share (the jobs themselves: 70c_chapter2.js)
// CHP.ck   where a job goes on after it was lost (its last checkpoint). Not saved: a new game, a load or a win forgets it
// CHP.J    the chapter's job that is running. J.draws: drawn every frame; J.use: what the use key does here and now, on foot or at the wheel; J.ends: undone when the job ends, however it ends
const CHP={ck:{},d:null,J:null,G:{},t:0,told:14};
// the people who give the jobs: where they stand (only while they have one for you), what they look like, and what they say while you make up your mind
CHP.WHO={
 chp_muthu:{id:'muthu',ico:'M',name:'Mr. Muthu',at:[119,-1361.2],y:30,look:{skin:0x6b4226,hair:0xb9b5ac,top:0xe9dcc2,bot:0x4a4136,shoe:0x3a2a22,acc:0x7a5a34,wear:['trouser','hairS','sleeve','vest']},sub:'He drove the hill train for forty years. He is smelling the wind.'},
 chp_leng:{id:'lenggang',ico:'L',name:'Lenggang',at:[-309.4,-1429],y:18,look:{skin:0xa06a42,hair:0x15110f,top:0x3f4a34,bot:0x4a4136,shoe:0x2a241d,acc:0x8a2f24,wear:['trouser','hairS','pack']},sub:'Guide, from the longhouse behind him. He is looking at your shoes.'},
 chp_aida:{id:'aida',ico:'A',name:'Aida',at:[598.4,-1176],y:6,look:{skin:0xb27a4c,hair:0x17120f,top:0x1f7a7a,bot:0x3b4650,shoe:0x5a4630,acc:0xe9c46a,wear:['trouser','hairL','sleeve']},sub:'She runs the hatchery, and counts everything. You are number one today.'},
 chp_din:{id:'pakdin',ico:'P',name:'Pak Din',at:[-296.5,-1001.5],y:5,look:{skin:0x8f5c36,hair:0xc9c6c0,top:0x6d7f4a,bot:0x5a4a36,shoe:0x3a2a22,acc:0xd9c08a,wear:['trouser','hairS','sunhat','sleeve']},sub:'Rice farmer. He has all day, and so, it seems, have you.'},
 chp_wei:{id:'wei',ico:'W',name:'Uncle Wei',at:[31.4,-957],y:6,look:{skin:0xe0b088,hair:0xd9d6d0,top:0xf1ece0,bot:0x3a3f46,shoe:0x1f1a17,acc:0x2b3a4a,wear:['trouser','hairS','vest','shades']},sub:'Clocks and radios, mended since before you were born. All the clocks agree with him.'}
};
const chpLook=k=>{ const w=CHP.WHO[k]; return w.L||(w.L=makeLook(w.look)); };
const chpSpot=k=>{ const w=CHP.WHO[k]; return w.p||(w.p={x:w.at[0],z:w.at[1],y:groundAt(w.at[0],w.at[1],w.y).y,yaw:0}); };
for(const k in CHP.WHO){ const w=CHP.WHO[k]; SHOPS[k]={ico:w.ico,c:'ember',label:'Talk to '+w.name,menu:()=>({title:w.name,sub:w.sub,items:jobItems(k)})}; Object.defineProperty(POI,k,{configurable:true,enumerable:false,get(){ return !STORY.cur&&STORY.open(k).length?chpSpot(k):undefined; }}); }

// ---------------------------------------------------------------- the frame round a job
function chpJob(J){ J.draws=[]; J.ends=[]; J.use=null; J.n=CHP.ck[J.m.id]||0; const np=J.npc; J.npc=(x,z,l,o)=>{ chpOnly(l); return np.call(J,x,z,l,o); }; const e=J.end; J.end=()=>{ for(const c of J.cars) if(c.ai instanceof ChpLine){ c.ai=null; c.driver=null; c.thr=0; } for(const c of J.cars) c.locked=null; e.call(J); if(CHP.J===J) CHP.J=null; J.use=null; J.draws.length=0; for(const f of J.ends.splice(0)) f(); UI.bar(null); GFX.fade=1; if(J.wx) WX.timer=0; if(J.cam&&CAMR.cut===J.cam){ CAMR.cut=null; CAMR.snap=true; } }; CHP.J=J; return J; }
// nobody of the island stands on it twice
const chpOnly=l=>{ for(const k in CHP.WHO) if(CHP.WHO[k].L===l) for(const o of PEDS) if(o.look===l) o.gone=true; };
// from here on a lost job starts again at this point
const chpMark=(J,n)=>{ CHP.ck[J.m.id]=n; UI.toast('Checkpoint. If it goes wrong, you start again from here'); };
const chpSay=(J,L)=>{ for(const [w,t] of L) J.say(w,t,2200+t.length*42); };
const chpPut=(x,z,yaw,y)=>{ if(PL.car) PL.leave(true); PL.place(x,z,yaw,y??groundAt(x,z,60).y); PL.vx=PL.vz=0; CAMR.yaw=yaw; CAMR.snap=true; };
const chpYaw=(p,x,z)=>atan2(x-p.x,z-p.z);
// the weather of a job, held until it ends. now: it is like that already
const chpSky=(J,o,now)=>{ J.wx=true; WX.tCloud=o.cloud??.3; WX.tRain=o.rain||0; WX.tFog=o.fog||0; WX.timer=1e5; if(now){ WX.cloud=WX.tCloud; WX.rain=WX.tRain; WX.fog=WX.tFog; } };
// a dark moment, in which something happens
function* chpFade(J,f,t=.7){ GAME.hold=true; for(let q=0;q<t;q+=J.dt){ GFX.fade=1-q/t; yield; } GFX.fade=0; f(); yield* J.wait(.25); for(let q=0;q<t;q+=J.dt){ GFX.fade=q/t; yield; } GFX.fade=1; GAME.hold=false; }
// wait for the right time of day: only when it is not that already
function* chpHour(J,h,a,b,sky,f){ const t=GAME.hour,ok=a<b?t>=a&&t<b:t>=a||t<b; if(ok&&!f){ if(sky) chpSky(J,sky); return; } yield* chpFade(J,()=>{ if(!ok){ GAME.day+=GAME.hour>h?1:0; GAME.hour=h; } if(sky) chpSky(J,sky,true); if(f) f(); }); }
// stand by something and do it: on foot, close by, for so many seconds. Walking away starts it again
function* chpDo(J,x,z,label,busy,secs,o={}){ const r=o.r||2.4,y=o.y??groundAt(x,z,o.yr||60).y,k=o.quiet?null:J.mark(x,z,{r:1.2,y,c:o.c||'ember',route:o.route!==false}); if(o.text) J.obj(o.text); let go=false,q=0; while(q<secs){ const near=!PL.car&&!PL.swim&&!PL.air&&len2(PL.x-x,PL.z-z)<r&&abs(PL.y-y)<2.2; if(!near){ go=false; q=0; J.use=null; UI.bar(null); } else if(!go) J.use={label,act(){ go=true; }}; else { J.use=null; PL.vx=PL.vz=0; q+=J.dt; UI.bar(min(1,q/secs),busy); if(o.each) o.each(q); } if(o.tick) o.tick(); yield; } J.use=null; UI.bar(null); if(k) J.off(k); sfx.pickup(); }
// a kerb near a point, facing along the road: toward (tx,tz) if given
function chpBay(x,z,tx,tz){ const e=nearestEdge(x,z,q=>q.kind>0&&!q.br),s=clamp(nearestEdge.s,e.sa+4,e.sb-4),d=tx===undefined||(tx-x)*e.dx+(tz-z)*e.dz>0?1:-1,p=edgePt(e,s,(e.hw-1.35)*d); return {x:p[0],z:p[1],yaw:e.yaw+(d<0?PI:0)}; }
// where a line of points is after s metres: [x, z, dx, dz, the number of the piece]
function chpAlong(P,s){ for(let i=1;i<P.length;i++){ const a=P[i-1],b=P[i],l=len2(b[0]-a[0],b[1]-a[1])||.01; if(s<=l||i===P.length-1){ const k=min(1,s/l); return [lerp(a[0],b[0],k),lerp(a[1],b[1],k),(b[0]-a[0])/l,(b[1]-a[1])/l,i]; } s-=l; } }
const chpLen=P=>{ let s=0; for(let i=1;i<P.length;i++) s+=len2(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); return s; };
// the way along the streets through these points, in the right-hand lane: [x, z, fastest there]
function chpRoad(Q,v){ let P=[]; for(let i=1;i<Q.length;i++){ const p=roadPath(Q[i-1][0],Q[i-1][1],Q[i][0],Q[i][1])||Q.slice(i-1,i+1); for(const q of p){ const l=P[P.length-1]; if(!l||len2(q[0]-l[0],q[1]-l[1])>3) P.push([q[0],q[1]]); } } return P.map((q,i)=>{ const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],l=len2(b[0]-a[0],b[1]-a[1])||1; return [q[0]-(b[1]-a[1])/l*1.9,q[1]+(b[0]-a[0])/l*1.9,v]; }); }
// the matrix of a car's body, for what lies on it
const chpOn=(mesh,c,r)=>{ const d=drawMesh(mesh,c.x,c.y,c.z,0,1,{rad:r||3}); for(let i=0;i<16;i++) d.bones[i]=c.bones[i]; };
const chpNear=(x,z,r)=>len2(x-CAM.x,z-CAM.z)<r;

// somebody who drives (or rides, or steers a boat) along points of his own: [x, z, fastest there]
class ChpLine{ constructor(c,P,o={}){ this.c=c; this.P=P; this.i=1; this.fast=o.fast||1; this.stop=false; this.done=false; this.stuck=0; c.ai=this; c.driver='npc'; c.asleep=false; }
  onHarm(){} 
  update(dt){ const c=this.c,P=this.P,v=c.fwd; if(c.dead){ return; } if(this.stop||this.done){ c.thr=v>1?-1:0; c.hb=true; c.st=0; return; } c.hb=false;
    const lead=(c.boat?5:2.2)+abs(v)*(c.boat?.5:.34); let q=P[this.i]; while(len2(q[0]-c.x,q[1]-c.z)<lead){ if(this.i>=P.length-1){ if(this.loop){ this.i=0; } else { this.done=true; if(this.onEnd) this.onEnd(); return; } } this.i++; q=P[this.i]; this.at=this.i; }
    const al=angN(atan2(q[0]-c.x,q[1]-c.z)-c.yaw); let vt=(q[2]||12)*this.fast, d=len2(q[0]-c.x,q[1]-c.z); const n=P[this.i+1]; if(n&&!c.boat){ const t=abs(angN(atan2(n[0]-q[0],n[1]-q[1])-atan2(q[0]-c.x,q[1]-c.z))); if(t>.3) vt=min(vt,sqrt(pow(max(3.6,9.5-t*4.4),2)+7*max(0,d-lead))); } if(abs(al)>.9) vt=min(vt,4);
    c.st=clamp(al*2.1,-1,1); const e=vt-v; c.thr=e>0?min(1,.2+e*.4):e<-1.5?max(-1,e*.3):0;
    if(c.speed<.6){ this.stuck+=dt; if(this.stuck>2.2){ this.stuck=0; const g=chpNear(c.x,c.z,60)&&inView(c.x,c.y,c.z,1)?.35:1; c.x=lerp(c.x,q[0],g); c.z=lerp(c.z,q[1],g); c.y=(c.boat?0:groundAt(c.x,c.z,c.y+1).y)+c.ch+.05; c.setYaw(atan2(q[0]-c.x,q[1]-c.z)||c.yaw); } } else this.stuck=0; } }

// ---------------------------------------------------------------- what can slip off a load. g: how hard the bend, the brake or the bump throws it, 1 is when something goes
function chpSway(J,c,lim){ const v=c.fwd,a=(v-(J.v0??v))/max(J.dt,.001); J.v0=v; const g=max(abs(v*c.wy)/lim,abs(a)<40?max(0,abs(a)-4.5)/lim:1.4,c.bumped?c.bumped/2.2:0); c.bumped=0; J.sw=damp(J.sw||0,min(1.5,g),g>(J.sw||0)?4.5:2.2,J.dt); if(J.slipT>0) J.slipT-=J.dt; else if(J.sw>1){ J.slipT=1.5; J.sw=.55; return true; } return false; }

// ---------------------------------------------------------------- every step: the people with a job for you, and the word that they have one
CHP.tick=dt=>{ if(STORY.done!==CHP.d){ CHP.d=STORY.done; CHP.ck={}; CHP.told=14; CHP.wire(); } if(CHP.J&&CHP.J!==STORY.cur) CHP.J=null;
  if((CHP.t-=dt)<0){ CHP.t=.25; for(const k in CHP.WHO){ const w=CHP.WHO[k],C_=STORY.cur,d=len2(w.at[0]-PL.x,w.at[1]-PL.z); let p=CHP.G[k]; if(p&&(p.gone||!PEDS.includes(p))){ delete CHP.G[k]; p=null; }
      const want=d<95&&(C_?!!p&&C_.m.at===k&&!C_.gave:STORY.open(k).length>0);
      if(p&&!want){ if(d>45||!inView(p.x,p.y+1,p.z,1)) p.gone=true; else { p.fixed=false; p.amb=true; p.resume(); } delete CHP.G[k]; if(typeof flkTake==='function') flkTake(w.id,false); }
      else if(!p&&want&&d<80){ if(typeof flkTake==='function') flkTake(w.id,true); const s=chpSpot(k); chpOnly(chpLook(k)); const q=CHP.G[k]=new Ped(s.x+.9,s.z+.5,chpLook(k),{fixed:true,noCash:true,hp:200,y:s.y}); q.yaw=chpYaw(q,PL.x,PL.z); }
      else if(p&&d<14&&!p.down) p.yaw=dampA(p.yaw,chpYaw(p,PL.x,PL.z),4,.25); } 
    if(!NET.mp&&!STORY.cur&&!LAW.heat&&(CHP.told-=.25)<0){ CHP.told=6; for(const m of MISSIONS) if(m.word&&!PHONE.told[m.id]&&!STORY.done[m.id]&&STORY.open(m.at).includes(m)){ PHONE.told[m.id]=1; const c=CON[m.word[0]]; PHONE.note(c,m.word[1],'thread'); break; } } }
  if(CHP.on()) chpLightTick(dt); };
// asked for work on the phone, the three of the first chapter know who on the island needs a hand
CHP.isle=()=>MISSIONS.find(m=>m.word&&!STORY.done[m.id]&&STORY.open(m.at).includes(m));
CHP.wire=()=>{ if(CHP.wired) return; CHP.wired=true; const T={mags:m=>`Nothing in the yard. ${CHP.WHO[m.at].name} on Hornbill Island is asking for a driver. Pin’s on your map.`,sunday:m=>`Not here. But ${CHP.WHO[m.at].name}, on the island, needs somebody quick. I put the pin.`,dov:m=>`…nothing on the roof. On the island, though: ${CHP.WHO[m.at].name}. Pinned.`}; for(const id in T){ const c=CON[id],f=c.re.job[0]; c.re.job[0]=()=>{ const m=!STORY.open(c.job).length&&!STORY.cur&&CHP.isle(); if(!m) return f(); const p=chpSpot(m.at); MAP.set(p.x,p.z); return T[id](m); }; } };

// ---------------------------------------------------------------- what stays: the harbour light at the end of the kelong's deck, red and hooded so that hatchlings are not led astray, and the Cahaya afloat beside it
CHP.on=()=>!!STORY.done.chpLight||!!(CHP.J&&CHP.J.lit);
CHP.lamp=()=>{ if(CHP.L) return CHP.L; const o=herSite('kelong'),[x,z]=LW(o,-13.4,-11.4),[u,v]=LW(o,-20.6,-3); return CHP.L={o,x,z,y:o.yg,u,v,yaw:o.yaw+PI,r:0}; };
const chpLampMesh=()=>HAL.mesh('chp_lamp',m=>{ const W=fc(0xf2ecdc,'PLANK'),R_=fc(0x9c2f22),D=fc(0x23282b); m.cyl(0,0,0,.62,.5,.5,8,fc(0x8f867a)); m.cyl(0,.5,0,.42,.3,2.3,8,W); m.cyl(0,1.35,0,.385,.36,.42,8,R_); m.cyl(0,2.8,0,.5,.5,.07,10,D); for(let i=0;i<6;i++){ const a=i/6*TAU; m.cyl(cos(a)*.3,2.87,sin(a)*.3,.02,.02,.5,4,D); } m.cyl(0,3.37,0,.5,.1,.34,10,R_); /* the hood keeps the light off the beach */ m.box(0,2.86,.34,.36,.54,.02,D,0,63); m.box(0,1.95,-.36,.3,.26,.02,fc(0xc79a4a,'GLOSS',{a:.5}),0,63); });
const chpGlass=()=>HAL.mesh('chp_glass',m=>{ m.cyl(0,2.89,0,.22,.22,.46,8,{c:[1,.1,.04],m:MAT.LAMP,p:1}); });
const chpGlassOff=()=>HAL.mesh('chp_glass0',m=>{ m.cyl(0,2.89,0,.22,.22,.46,8,fc(0x5a1f18,'GLOSS',{a:.6})); });
const chpBoat=(name='CAHAYA',hull=0x1f7a7a,rim=0xc9502f)=>HAL.mesh('chp_boat'+name,m=>{ const B=fc(hull,'PLANK'),T=fc(0xf2ecdc,'PLANK'),O=fc(rim,'PLANK'),I=fc(0x9a7a55,'PLANK'),L=3.6,S=[[-L,.62,.72],[-L*.45,.95,.6],[.3,1.0,.58],[L*.5,.78,.72],[L*.86,.3,.98],[L*1.02,.03,1.12]]; for(let i=1;i<S.length;i++) for(const s of [-1,1]){ const [a,w,h]=S[i-1],[b,q,k]=S[i],P=(x,y,z)=>[s*x,y,z],f=(p,c,d,e,o)=>s<0?m.q(p,c,d,e,o):m.q(c,p,e,d,o); f(P(w*.6,-.25,a),P(q*.6,-.25,b),P(q*.94,k*.55,b),P(w*.94,h*.55,a),B); f(P(w*.94,h*.55,a),P(q*.94,k*.55,b),P(q,k,b),P(w,h,a),T); f(P(w*1.02,h,a),P(q*1.02,k,b),P(q*1.02,k+.08,b),P(w*1.02,h+.08,a),O); f(P(q*.92,k,b),P(w*.92,h,a),P(w*.55,.02,a),P(q*.55,.02,b),I); if(s>0) m.q([-w*.56,.02,a],[-q*.56,.02,b],[q*.56,.02,b],[w*.56,.02,a],I); } m.q([.62,-.25,-L],[-.62*.6,-.25,-L],[-.62,.72,-L],[.62,.72,-L],T); for(const z of [-1.9,-.2,1.5]) m.box(0,.34,z,.86,.05,.16,I,0,63); m.box(0,.0,-2.9,.3,.72,.3,fc(0x4a4f52),0,31); m.cyl(0,.05,2.3,.05,.05,1.6,6,I); for(const s of [-1,1]) HAL.text(m,name,s*.985,.45,-.66,s*PI/2,.2,fc(0x1d2023),{w:1.5}); });
function chpLightTick(dt){ if(!CHP.sp){ const L=CHP.lamp(),[x,z]=LW(L.o,-12,-10.4); CHP.sp=true; PUL.spots.push({x,z,y:L.y,r:1.9,label:'Read the brass plate',when:()=>!!STORY.done.chpLight&&!STORY.cur,act(){ UI.say('','CAHAYA. It is Malay for light. She sailed from here for twenty-two years.',5200); UI.say('','Put out by Dov Perrault, the keeper’s boy. Lit again by Dov Perrault, who is old enough to know better.',6400); }}); } }
CHP.draw=()=>{ const J=CHP.J; if(J&&J===STORY.cur) for(const f of J.draws) f(); if(!CHP.on()) return; const L=CHP.lamp(); if(!chpNear(L.x,L.z,420)) return; const J_=CHP.J,nt=smooth(.05,.3,1-CRF.dayL(GAME.hour))*(J_&&J_.lit!==undefined?J_.lit:1),b=nt*(.35+.65*smooth(0,.12,GAME.t*.22%1)*(1-smooth(.62,.74,GAME.t*.22%1))); const d=len2(L.x-CAM.x,L.z-CAM.z);
  if(nt>.02){ sprite(1,L.x,L.y+3.12,L.z,1.2+min(3.2,d*.012),3.4*b,.35*b,.12*b,.85); if(d<120) addLight(L.x-.6*L.o.s,L.y+3.1,L.z-.6*L.o.c,15,3.2*b,.4*b,.14*b); } if(d>170) return; if(inView(L.x,L.y+2,L.z,3)){ drawMesh(chpLampMesh(),L.x,L.y,L.z,L.o.yaw,1,{rad:4}); drawMesh(nt>.02?chpGlass():chpGlassOff(),L.x,L.y,L.z,L.o.yaw,1,{rad:4,noSh:true}); }
  if(!(J_&&J_.boatOff)&&inView(L.u,0,L.v,4.5)) drawMesh(chpBoat(),L.u,waveH(L.u,L.v,GAME.t)-.12,L.v,L.yaw+.03*sin(GAME.t*.31),1,{rad:4.5,p:.025*sin(GAME.t*.9),r:.05*sin(GAME.t*.73)}); };
PUL.live.push({x:0,z:-900,r:1e9,update:dt=>CHP.tick(dt),draw:()=>CHP.draw()});
{ const s=myDineSpot; myDineSpot=bd=>{ const J=CHP.J,u=J&&J===STORY.cur&&J.use; return u&&!FES.act?{label:u.label,go(){ const q=J.use; if(q) q.act(); }}:s(bd); }; }

// ---------------------------------------------------------------- the banks between the rice plots that carry a motorbike: a firm top nearly two metres wide with a slope down to the mud on both sides
CHP.BUND=[[27.6,54],[27.6,18],[-9.2,18],[-9.2,-18],[27.6,-18],[27.6,-36],[46,-36]];
function chpBunds(){ const f=pulFields()[0],P=CHP.BUND,top=3.6,low=2.86,w=.92,sl=1.05,G_={c:hex(0x8aa04c)},S={c:hex(0x7a6a42)}; CHP.bw=P.map(([a,b])=>LW(f,a,b)); for(let i=1;i<P.length;i++){ const [ax,az]=P[i-1],[bx,bz]=P[i],h=len2(bx-ax,bz-az)/2,cx=(ax+bx)/2,cz=(az+bz)/2,yaw=f.yaw+(ax===bx?0:PI/2),[x,z]=LW(f,cx,cz),mb=mainAt(x,z),o=mkObb(x,z,w,h,yaw),e0=i===1?-1.5:w,e1=i===P.length-1?-1.5:w; addPlat(x,z,w,h+w,yaw,top,top,.62); 
    for(const s of [-1,1]){ const [u,v]=LW(o,s*(w+sl/2),0); addPlat(u,v,h,sl/2,yaw+s*PI/2,top,low,.62); const Q=(a,b,y)=>{ const q=LW(o,a,b); return [q[0],y,q[1]]; },A=Q(s*w,-h,top),B=Q(s*w,h,top),C_=Q(s*(w+sl),h,low),D=Q(s*(w+sl),-h,low); s>0?mb.q(A,B,C_,D,S):mb.q(B,A,D,C_,S); }
    const Q=(a,b,y=top)=>{ const q=LW(o,a,b); return [q[0],y,q[1]]; }; mb.q(Q(w,-h-w*.98),Q(-w,-h-w*.98),Q(-w,h+w*.98),Q(w,h+w*.98),G_); } }
{ const r=pulRice; pulRice=()=>{ r(); chpBunds(); }; }
