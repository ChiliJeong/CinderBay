// ============================================================ Hornbill Island out of doors: trishaws, the night market, the rice fields, the forest walk, the cove, the lights
// Each place is one entry in SCN.S: its people come when you are near and go when you leave, its spots are in PUL.spots, its frame work in PUL.live. pulRaise calls
// pulScenes() once, before the island is planted, so the ground claimed here stays free of trees. The dice are our own: nothing that is rolled later moves.
const SCN={S:{},L:[],ride:null,bal:null,job:null};
const scnR=mulberry(88213);
const scnM=(k,f)=>fesMesh('scn_'+k,f);
const scnLerp3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
const scnDark=()=>SKY.lamp>.1;
const scnWet=()=>SKY.rain>.35;
// ---- a place. r: how far away it wakes up. S has what fesPerson and fesBegin need of a place (peds, on, y), so both work on ours
function scnPlace(k,name,x,z,r,o={}){ const S={k:'scn_'+k,name,x,z,r1:r,on:false,peds:[],cast:[],walk:[],y:hmAt(x,z),...o}; SCN.S[k]=S; SCN.L.push(S); PUL.live.push({x,z,r,update:dt=>scnTick(S,dt),draw:()=>scnDraw(S),off:()=>scnOff(S)}); return S; }
function scnOff(S){ if(FES.act&&FES.act.S===S) fesStop('left'); for(const p of S.peds) p.gone=true; S.peds.length=0; for(const c of S.cast) c.p=null; for(const w of S.walk) w.p=null; if(SCN.job&&SCN.job.S===S) scnRefund(); if(S.leave) S.leave(S); S.on=false; }
function scnTick(S,dt){ if(S.on&&(GAME.t<S.gt-.5||GAME.t-S.gt>5||S.peds.length&&!PEDS.includes(S.peds[0])&&!S.peds[0].gone)) scnOff(S); S.gt=GAME.t; const first=!S.on; if(first){ S.on=true; S.peds.length=0; S.ct=0; for(const c of S.cast){ c.p=null; c.hold=0; } if(S.enter) S.enter(S); }
  S.ct-=dt; if(S.ct<=0||first){ S.ct=.4; for(const c of S.cast) scnRole(S,c,first); if(S.walk.length) scnStroll(S,first); } if(S.tick) S.tick(S,dt,len2(S.x-PL.x,S.z-PL.z)); fesFolkTick(S,dt); }
function scnDraw(S){ if(!S.on) return; const d=len2(S.x-CAM.x,S.z-CAM.z); if(S.draw) S.draw(S,d); if(FES.act&&FES.act.S===S&&FES.act.draw) FES.act.draw(); }
// ---- the people. A role: n who, at [x,z,yaw], look, pose, say (what they tell you), h (their hours), hold (a thing in the hand), bye, roof (out of the rain), sit (seat height)
const scnUmb=c=>scnM('umb'+c,m=>{ m.tube([0,-.08,0],[0,.78,0],.011,5,FES_DK); const n=10; for(let i=0;i<n;i++){ const a=i/n*TAU,b=(i+1)/n*TAU,A=[cos(a)*.62,.62,sin(a)*.62],B=[cos(b)*.62,.62,sin(b)*.62],T=[0,.84,0],o=C(c); m.tri(B,A,T,o); m.tri(A,B,T,{c:mulc(o.c,.6)}); } });
const SCN_UMB=[0x2c4a6a,0x8a2f3a,0x3f6f5a,0xc9902a,0x4a4a52];
const scnPose=c=>(P,p)=>{ (typeof c.pose==='function'?c.pose:fesStand)(P,p); if(p.umb){ P.ra=-.95; P.rf=-1.5; P.ras=.02; } };
function scnJoin(S,c,x,z,yaw,any){ const f=c.look(),p=fesPerson(S,x,z,yaw,f,scnPose(c),{any,yr:c.y??S.y+1.2,set:{role:c,keep:true,...(c.dy?{dy:c.dy}:{})}}); p.hold=c.hold?c.hold(p):null; return p; }
function scnRole(S,c,first){ let p=c.p; if(p&&(p.gone||p.hp<=0||p.fes!==S)){ c.p=p=null; c.hold2=GAME.t+25; } const want=fesHours(GAME.hour,c.h||[[0,24]])&&(!c.when||c.when());
  if(want&&!p){ if(!first&&c.hold2>GAME.t) return; const [x,z,yaw]=c.at,y=(c.y??S.y)+1; if(first||c.now||!inView(x,y,z,1.6)||len2(x-CAM.x,z-CAM.z)>90) c.p=scnJoin(S,c,x,z,yaw,true); else { const q=fesFrom({x:S.x,z:S.z,y:S.y,gate:[x,z],clear:1},(c.tries=(c.tries||0)+1)>14); if(!q){ c.hold2=GAME.t+.8; return; } c.tries=0; p=c.p=scnJoin(S,c,q[0],q[1],atan2(x-q[0],z-q[1])); p.home=c.at; p.path=[[x,z]]; p.wv=rr(1.35,1.9,R); } }
  else if(!want&&p&&fesUp(p)&&!(FES.act&&FES.act.S===S&&FES.act.who===c)){ if(c.bye) p.say(pick(c.bye,R)); c.p=null; p.keep=false; p.dy=0; p.umb=false; fesFree(p); }
  else if(p&&!c.roof){ const w=scnWet()&&!c.sit; if(w!==!!p.umb){ p.umb=w; p.hold=w?{m:scnUmb(SCN_UMB[floor(p.ph0*3)%5]),u:.02}:c.hold?c.hold(p):null; } } }
const scnHere=c=>c.p&&fesUp(c.p)&&!c.p.path.length;
// what somebody has to say, one thing after another; the first time today they greet you with the first line again
function scnTalk(c){ const p=c.p; if(!p) return; const L=typeof c.say==='function'?c.say():c.say,i=c.i=((c.i??-1)+1)%L.length; p.talkT=GAME.t+3; UI.say(c.n,L[i],4600); }
function scnFolk(S,c){ S.cast.push(c); if(c.say) scnSpot(S,c.at[0],c.at[1],()=>`Talk to ${c.n}`,()=>scnTalk(c),{r:c.r||1.55,when:()=>scnHere(c),y:c.y??groundAt(c.at[0],c.at[1],S.y+1.5).y}); return c; }
// people walking about: S.lane is where they walk, a list of points they pick from
function scnStroll(S,first){ const h=GAME.hour,n=round((S.walkN?S.walkN(h):S.walk.length)*(GFX.crowd<.5?.5:1)*(scnWet()?.4:1)); S.walk.forEach((w,i)=>{ let p=w.p; if(p&&(p.gone||p.hp<=0||p.fes!==S)) w.p=p=null; if(i>=n){ if(p&&fesUp(p)){ w.p=null; p.keep=false; fesFree(p); } return; }
  if(!p){ const q=first?S.lane(R):fesFrom({x:S.x,z:S.z,y:S.y,gate:S.lane(R),clear:1},true); if(!q||!first&&inView(q[0],S.y+1,q[1],1)&&len2(q[0]-CAM.x,q[1]-CAM.z)<35) return; p=w.p=fesPerson(S,q[0],q[1],R()*TAU,fesFolk(),S.walkPose||fesWatch,{any:first,yr:S.y+1.2,set:{keep:true}}); p.wv=rr(.9,1.35,R); if(S.carry) p.hold=S.carry(p); p.go=GAME.t+(first?R()*6:0); p.home=[p.x,p.z,p.yaw]; }
  if(!p.path.length&&GAME.t>p.go&&fesUp(p)){ const [x,z,yaw]=S.lane(R); if(S.walk.some(o=>o.p&&o.p!==p&&len2(o.p.home[0]-x,o.p.home[1]-z)<.9)||len2(x-PL.x,z-PL.z)<1) return; p.home=[x,z,yaw??R()*TAU]; p.path=[[x,z]]; p.go=GAME.t+rr(6,18,R); if(S.murmur&&R()<.3) p.say(pick(S.murmur,R)); } }); }
// ---- a thing to do. Hidden while its place sleeps
function scnSpot(S,x,z,label,act,o={}){ PUL.spots.push({x,z,y:o.y??groundAt(x,z,S.y+1.5).y,r:o.r||1.7,label,act,when:()=>S.on&&(!o.when||o.when()),...(o.sits?{sits:true}:{})}); }
// games wait for the end of a job, a chase or the rain, and say so
const scnPlay=f=>()=>{ if(!fesFree1()) UI.toast(STORY.cur?'Finish the job you are on first':'Not with all this going on'); else if(SKY.rain>.4) UI.toast('Wait for the rain to pass'); else f(); };
const scnPrize=(id,n,why)=>herOnce('scn_'+id,()=>{ PL.pay(n,why); sfx.cash(); });
const scnBook=(k,d)=>herBook()['scn_'+k]??d, scnKeep=(k,v)=>{ herBook()['scn_'+k]=v; };
const scnAsk=(n,sub,items,leave='Never mind')=>UI.menu(()=>({title:n,sub,items,leave}));
// ---- press when the ring closes: the beat behind most of the small jobs. a: name, n beats, beat(i) seconds, mark(i) where the ring is, R its size, win how many
// seconds early or late still count, hit(i,ok) after each, pose(Q,A) with A.k how far through the beat and A.hit since the last press, over(good,n) at the end
function scnBeat(S,a){ const A={i:0,k:0,t:0,hitT:9,ok:false,good:0,rest:.7}; const next=()=>{ A.i++; A.t=0; A.rest=a.gap??.35; if(A.i>=a.n) A.end=.7; }; const land=ok=>{ A.ok=ok; A.hitT=0; if(ok) A.good++; if(a.hit) a.hit(A.i,ok,A); if(!ok&&!a.quiet) sfx.dry(); next(); };
  const g={k:a.k||'scn_beat',S,seat:a.seat,cam:a.cam,cy:a.cy,cp:a.cp,back:a.back,sit:a.sit,who:a.who,A,tick(dt){ A.hitT+=dt; if(a.tick) a.tick(dt,A); if(A.end!==undefined){ A.end-=dt; if(A.end<0) fesStop('done'); return; } if(A.rest>0){ A.rest-=dt; A.k=0; return; } const T=a.beat(A.i); A.t+=dt; A.k=A.t/T; UI.bar(A.i/a.n,`${a.name} · ${A.good} of ${a.n}`); if(A.t>T+(a.win||.2)) land(false); },
    press(){ if(A.end!==undefined||A.rest>0) return; const T=a.beat(A.i); land(abs(A.t-T)<(a.win||.2)); },spot(){ return {label:a.word||'Now',go:()=>this.press()}; },pose(Q){ poseIdle(Q,GAME.t); a.pose(Q,A); },
    draw(){ if(a.draw) a.draw(A); if(A.end!==undefined||A.rest>0) return; const m=a.mark(min(A.i,a.n-1),A),r=a.R||.3,late=A.k>1; fesRing(m[0],m[1],m[2],r,.4,1.6,.5,.75); fesRing(m[0],m[1]+.004,m[2],r*(1+2.4*max(0,1-A.k)),late?1.8:1.7,late?.4:1.5,.3,.9); },
    end(w){ if(a.stop) a.stop(w,A); if(w==='done') a.over(A.good,a.n); else if(w==='left'&&!a.hush) UI.toast(a.left||`You left it at ${A.good} of ${a.n}`); }}; fesBegin(g); UI.tip(a.tip||'Press <kbd>E</kbd> or click as the ring closes. Step away to stop',a.tip2||'Tap the prompt as the ring closes. Move to stop'); return g; }
// ---- the ground: a piece of it cleared and kept free of trees, and a flat floor on it
function scnClear(o,pad=.6){ herSweep(o,-o.hx-pad,-o.hz-pad,o.hx+pad,o.hz+pad); claim(o); }
const scnBox=(x,z,hx,hz,yaw,h=1)=>addCol(x,z,hx,hz,yaw,hmAt(x,z)-1,groundAt(x,z).y+h,'b');
const scnG=(x,z,y)=>groundAt(x,z,y===undefined?1e9:y+1.2).y;
// a board on two legs, readable from both sides
function scnSign(x,z,yaw,w,h,y,bg,ink,t,sub,o={}){ const g=scnG(x,z),m=detAt(x,z); withM(m,frame(x,g,z,yaw),m=>{ for(const s of [-1,1]) m.box(s*(w/2-.08),-.3,0,.045,y+h/2+.35,.045,FES_W2); }); for(const s of [0,PI]) withM(m,frame(x,g,z,yaw+s),q=>fesBoard(q,0,y,.05,w,h,bg,ink,t,sub)); if(o.col!==false) addCol(x,z,w/2,.08,yaw,g-1,g+y+h/2,'b'); }
// marks on the map and places a cab goes to
const SCN_GLYPH={}, SCN_MARK=[];
const scnMark=(S,ch,at)=>{ SCN_MARK.push({x:(at||[S.x])[0],z:(at||[0,S.z])[1],ch,c:'bone',label:S.name,her:true}); FDEST.push([S.k,S.name,()=>at||[S.x,S.z]]); };
// ---- everything is set up here, once. The scenes themselves: Old Quay below, the farms and hills in 23t_scnfields.js, the forest and the cove in 23u_scnwild.js
function pulScenes(){ for(const [k,g] of Object.entries(SCN_GLYPH)) if(!GLYPHS.has(k)) GLYPHS.set(k,g); const i=herIcons; herIcons=()=>[...i(),...SCN_MARK];
  scnQuay(); if(typeof scnFields==='function') scnFields(); if(typeof scnWild==='function') scnWild(); }
function scnQuay(){}
