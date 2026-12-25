// ============================================================ the first day: Auntie Sunday's list, one small thing at a time, and a few hints that come once each
// The list is a card in the corner where the job box goes, so it gives way to a job, a chase, a fight, a tip and every menu. Everything it says (what is open, until
// when, how far) is asked of the game when it is shown. A thing you do in your own way, before or after its turn, counts as done.
//   kept in the save: appBook('guide') {s:'on'|'away'|'off'|'done', d:{step:1 done, 2 skipped}, b: what was there when the list began, hi: she has rung, h:{hint:1}}
//   kept on this device: guiRec {d, h, fin, off, paid, nh}. The thanks are paid once on a device, ever, so a new game or a new room does not pay again.
//   Another tab may have written there since this one looked (guiKeep): what is done stays done, and the switches (off; nh: 1 no hints, 0 hints, null never asked) go by the last one who turned them
const GUI_KEY='cinder-bay-guide', GUI_PAY=15, GUI_MOST=150;
const GUI_SOLO=['walk','car','eat','phone','route','ride','try','jobs','home'], GUI_ROOM=['car','eat','route','try','home'];
const guiRec={d:{},h:{},fin:0,off:0,paid:0,nh:null};
const GUI={ok:false,B:null,t:0,look:0,yaw:null,free:0,cur:null,was:null,wasT:0,small:0,tgt:null,tT:0,mk:null,X:null,on:false,html:'',hT:60,eat:false,nap:0,way:null,dev:'key',ring:0,end:0,told:'',near:'',note:'',rd:false};
const guiObj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
function guiRead(){ GUI.rd=true; try{ const s=guiObj(JSON.parse(localStorage.getItem(GUI_KEY)||'null')); for(const k of ['fin','paid']) if(s[k]) guiRec[k]=1; if('off' in s) guiRec.off=s.off?1:0; if(s.nh===0||s.nh===1) guiRec.nh=s.nh; Object.assign(guiRec.d,guiObj(s.d)); Object.assign(guiRec.h,guiObj(s.h)); }catch(_){ } }
function guiKeep(o){ guiRead(); Object.assign(guiRec,o); try{ localStorage.setItem(GUI_KEY,JSON.stringify(guiRec)); }catch(_){ } }
addEventListener('storage',e=>{ if(e.key===GUI_KEY) guiRead(); });

// ---- who gets the list
const guiSteps=()=>NET.mp?GUI_ROOM:GUI_SOLO, guiLive=()=>!!GUI.B&&(GUI.B.s==='on'||GUI.B.s==='away');
// has somebody played this save before there was a list? (a game that knows the list always has its book in the save)
const guiPlayed=(done,day,S)=>Object.keys(guiObj(done)).length>0||day>1||(+S.drove||0)>400||(+S.ran||0)>400||(+S.earned||0)>0;
function guiOther(){ let a=null,b=null; try{ a=JSON.parse(localStorage.getItem('cinder-bay-1')||'null'); }catch(_){ } try{ b=JSON.parse(localStorage.getItem('cinder-bay-mp-1')||'null'); }catch(_){ } return [a,b].some(s=>{ if(!s||s.v!==1) return false; const S=guiObj(s.stat); return !guiObj(S.app).guide&&guiPlayed(s.done,s.day||1,S); }); }
function guiBoot(){ const G=GUI,B=G.B=appBook('guide'); G.ok=true; guiRead(); G.yaw=CAMR.yaw; G.way=MAP.way;
  if(!['on','away','off','done'].includes(B.s)){ const old=guiPlayed(STORY.done,GAME.day,STAT); if(old||guiOther()) guiKeep({off:1,nh:guiRec.nh??1}); /* somebody who knows the island: a new game or a room does not start with it either, and no hints unless they are asked for */ B.s=guiRec.fin||guiRec.off?'off':'on'; B.d={}; if(B.s==='on') for(const k of guiSteps()) if(guiRec.d[k]===1) B.d[k]=1; B.b=guiBase(); if(B.s==='on'&&guiSteps().every(k=>B.d[k])) B.s='done'; /* all of it was done in the other kind of game */ }
  B.d=guiObj(B.d); B.h=guiObj(B.h); B.b=guiObj(B.b); }
const guiBase=()=>({ran:STAT.ran||0,rides:STAT.rides||0});
function guiStart(){ const B=GUI.B=appBook('guide'); B.s='on'; B.d={}; B.b=guiBase(); B.hi=1; GUI.cur=null; GUI.look=0; GUI.way=MAP.way; GUI.free=0; GUI.eat=false; guiKeep({off:0}); }
function guiReset(){ guiMark(null); Object.assign(GUI,{ok:false,B:null,t:0,look:0,yaw:null,free:0,cur:null,was:null,wasT:0,small:0,tgt:null,tT:0,X:null,hT:60,eat:false,nap:0,way:null,ring:0,end:0,told:'',near:'',note:''}); guiShow(false); }

// ---- the words. {E} use, {F} the car, {T} the phone: the key, the button or the thumb for what you are holding
const guiPhoneKey=()=>{ const r=PADK.find(q=>/^Phone/.test(q[0])); return r?`press <kbd>${esc(r[1])}</kbd>`:'press <kbd>T</kbd> on the keyboard'; };
const guiKeys=t=>{ const d=GUI.dev; return t.replace(/{(\w)}/g,(m,k)=>({E:{key:'press <kbd>E</kbd>',pad:'press <kbd>X</kbd>',touch:'tap the words that come up'},F:{key:'press <kbd>F</kbd>',pad:'press <kbd>Y</kbd>',touch:'tap the car button'},T:{key:'press <kbd>T</kbd>',pad:guiPhoneKey(),touch:'tap the phone button'}}[k][d])).replace(/^p/,'P').replace(/^t/,'T').replace(/\. (press|tap)/g,(m,w)=>'. '+w[0].toUpperCase()+w.slice(1)); };
const guiTill=(H,h=GAME.hour)=>{ if(!H) return 'always open'; const o=H.find(([a,b])=>a<b?h>=a&&h<b:h>=a||h<b); return o?`open until ${expEnd(o[1])}`:''; };
const guiSide=z=>z<PULZ, guiHere=()=>guiSide(expMe()[1]);
// still open when you get there, at a drive's pace, with some time left to do something. A game hour is 40 seconds
const guiLast=(H,m,x=.6)=>expIn(H,GAME.hour)&&expIn(H,(GAME.hour+(m/11+15)*.025+x)%24);

// ---- where to eat: the nearest place that serves you now, stalls and open shopfronts before doors
const GUI_EAT=['mamak','noodle','kopitiam','hawker','bananaleaf','scn_market','teahouse','v:diner','v:pizza','v:cafe','v:bakery','v:restaurant'];
const guiSay={mamak:n=>`At ${n}, {E} to take a chair. Do it again to call the waiter.`,noodle:n=>`Have a bowl at ${n}. The counter is on the street: {E} there.`,scn_market:()=>'Walk along the night market and stop at a stall you like. {E} to buy.'};
function guiFood(){ const L=[],here=guiHere(),me=expMe(),add=(k,n,x,z,H,x0,t)=>{ const m=len2(x-me[0],z-me[1]); if(guiSide(z)===here&&guiLast(H,m)) L.push({k,n,x,z,H,m,c:m+x0,t}); };
  for(const s of FES.stalls) if(PL.cash>=Math.min(...s.D.items.map(i=>i.p))) add('st:'+s.k,s.D.n,s.x,s.z,s.D.h,0,'Walk up to the stall on Lantern Street and {E}.');
  if(PL.cash>=12) for(const k of GUI_EAT){ if(k==='v:restaurant'&&PL.cash<40) continue; const p=expGet(k); if(!p) continue; expAim(p); if(!expOpen(p)) continue; const n=p.near?p.near.n:p.n; add(k,n,p.x,p.z,p.H,k==='mamak'||k==='noodle'||k==='scn_market'?0:140,(guiSay[k]||(q=>`{E} at the door of ${q}, go in and order something to eat.`))(n)); }
  // stay with the one already on the card, unless it shut or another is much nearer by now
  L.sort((a,b)=>a.c-b.c); const w=GUI.tgt&&L.find(q=>q.k===GUI.tgt.k); return w&&L[0]&&w.c<L[0].c+160?w:L[0]||null; }

// ---- what to try: a page of the Passport that is open now. The ones anybody can finish at the first go come first; no places of worship, no table page (that is the step before)
const GUI_TRY=['batik','wau','gamelan','tarik','drum','songket','henna','garland','beca','sapling','wall','berry','roti','grill','ketupat','sambal','kompang','wayang'];
function guiTry(far){ const here=guiHere(),L=[]; for(const s of PAS_L){ if(s.pg==='table'||pasGot(s.id)||s.id==='train'||s.id==='ferry'||s.id==='feast') continue; const p=expGet(s.at); if(!p||guiSide(p.z)!==here) continue; const H=pasHours(s),m=expDist(p.x,p.z); if(s.no&&s.no()||p.no&&p.no()||!guiLast(H,m,.9)||pasWet(s,p)) continue; const e=GUI_TRY.indexOf(s.id); L.push({k:s.id,n:p.n,x:p.x,z:p.z,H,m,st:s,out:!!p.out,c:m+(e<0?700:e*12)+(far&&m<120?600:0)}); }
  L.sort((a,b)=>a.c-b.c); const w=GUI.X&&L.find(q=>q.k===GUI.X.k); return w||L[0]||null; }
const guiFirst=s=>{ const m=String(s).match(/^.*?[.!?](?= |$)/); return m?m[0]:s; };

// a car to get into: your own if it is about, or the nearest one parked with nobody in it
function guiCar(){ const r=PL.ride; if(r&&!r.gone&&!r.dead&&!r.boat&&len2(r.x-PL.x,r.z-PL.z)<250) return {k:'own',n:`Your ${r.V.name}`,x:r.x,z:r.z,car:r}; let b=null,bd=170; for(const q of PKD){ const c=q.car; if(!c||c.gone||c.dead||c.driver||c.locked||c.lawCar) continue; const d=len2(c.x-PL.x,c.z-PL.z); if(d<bd){ bd=d; b=c; } } const w=GUI.tgt&&GUI.tgt.car; if(w&&w!==b&&!w.gone&&!w.dead&&!w.driver&&len2(w.x-PL.x,w.z-PL.z)<bd+25) b=w; return b?{k:'car'+b.n,n:`Parked ${b.V.name}`,x:b.x,z:b.z,car:b}:null; }

// t the heading, x the one thing to do, at where, ok can it be done now, yes what she says when it is
const GUI_DO={
  walk:{t:'Stretch your legs',yes:'That is the way.',x:()=>({key:'Walk with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> and look round with the mouse. <kbd>Shift</kbd> to run.',pad:'Walk with the left stick and look round with the right one.',touch:accSide('Walk with your left thumb, and drag on the right to look round.')})[GUI.dev]},
  car:{t:'Get in a car',yes:'Mind the paint.',at:guiCar,x:T=>T?T.k==='own'?'Walk up to your car and {F}.':'Walk up to a parked car and {F}.':'Find a parked car, walk up to it and {F}.'},
  eat:{t:'Eat something',yes:'Good. Some colour in your face.',at:guiFood,ok:T=>!!T,x:T=>T.t},
  phone:{t:'Take out your phone',yes:'There. Everything is in it.',x:()=>'{T}, and have a look at what is on it.'},
  route:{t:'Pick a place to go',yes:'Follow the red line.',at:()=>guiTry(true),tag:T=>`For example ${T.n}`,idea:true,x:()=>'{T}, open Explore, pick a place and choose Set the route.'},
  ride:{t:'Let somebody else drive',yes:'And you did not have to park.',ok:()=>PL.cash>=12,x:()=>{ const c=PL.car&&!PL.pass; return `${c?'Get out of the car first. ':''}{T}, open Greb and choose where to go. The green car comes to you: {F} to get in.`; }},
  try:{t:'Try something new',yes:'See? Not so hard.',at:()=>guiTry(false),ok:T=>!!T,x:T=>INT.on&&!T.out&&T.m<70?`${T.st.n}: ${guiFirst(T.st.how).replace(/^./,c=>c.toLowerCase())}`:`${T.st.n}. ${T.out?'Walk up and {E}.':'{E} at the door, then look for it inside.'} Do it well for a stamp in your Passport.`},
  jobs:{t:'See who is hiring',yes:'Honest money. Mostly.',x:()=>'{T}, open Odd Jobs and read down the list.'},
  home:{t:'Go home and sleep',yes:'',at:()=>({k:'home',n:'The Low Door',x:POI.home.x,z:POI.home.z}),x:()=>'Your room is The Low Door. {E} at the door and choose a sleep. That also saves the game.'} };

// ---- noticing. Everything is watched all the time, so the order does not matter
const guiGot=k=>GUI.B.d[k]>0;
function guiTick1(k){ const B=GUI.B; if(!guiLive()||guiGot(k)||!guiSteps().includes(k)) return; B.d[k]=1; guiRec.d[k]=1; guiKeep(); if(GUI.cur===k){ GUI.was=k; GUI.wasT=2.6; if(GUI.on) sfx.pickup(); GUI.cur=null; } }
function guiWatch(dt){ const G=GUI,B=G.B; if(G.yaw!==null) G.look+=abs(((CAMR.yaw-G.yaw+PI*3)%TAU+TAU)%TAU-PI); G.yaw=CAMR.yaw;
  if((STAT.ran||0)-(B.b.ran||0)>30&&G.look>.7) guiTick1('walk'); if(PL.car&&!PL.pass&&!PL.car.boat) guiTick1('car'); if(PHONE.on) guiTick1('phone'); if(PHONE.on&&PHONE.app==='gigs') guiTick1('jobs');
  if(MAP.way&&MAP.way!==G.way) guiTick1('route'); if((STAT.rides||0)>(B.b.rides||0)) guiTick1('ride');
  const n=RAN.nib; if(n&&n.left<.25) G.eat=true; if(G.eat){ G.eat=false; guiTick1('eat'); }
  if(GAME.napped) G.nap=1; else if(G.nap&&!GAME.napping&&!GAME.hold){ G.nap=0; guiTick1('home'); if(guiLive()) SAVE.write(); } }
// things done and eaten, from the places themselves (appDid)
function guiDid(id){ if(!GUI.B||!guiLive()) return; if(/^(eat|my)_/.test(id)) GUI.eat=true; if(id==='do_ferry'||id==='do_train') guiTick1('ride'); if((PAS_BY[id]||[]).some(s=>s.pg!=='table')) guiTick1('try'); if(GUI.eat){ GUI.eat=false; guiTick1('eat'); } }
// a counter that feeds you on the spot says so to nobody, so the bill is what counts: a row of a menu that sold food
const guiBite=i=>{ const a=i&&i.act; if(!a) return i; i.act=function(){ const c=PL.cash,r=a.apply(this,arguments); if(PL.cash<c) GUI.eat=true; return r; }; return i; };
{ const f=VL.food; VL.food=(t,p,hp,msg,o)=>hp>=5?guiBite(f(t,p,hp,msg,o)):f(t,p,hp,msg,o); const s=SHOPS.noodle,m=s.menu; s.menu=()=>{ const q=m(); for(const i of q.items) if(i.p<0) guiBite(i); return q; }; }

// ---- the end: a small thank you, once ever
function guiEnd(){ const G=GUI,B=G.B,L=guiSteps(); if(!L.every(k=>B.d[k]>0)) return false; guiRead(); const n=L.filter(k=>B.d[k]===1).length; B.s='done'; if(!NET.mp) guiRec.fin=1; const pay=n&&!guiRec.paid&&!B.paid?min(GUI_MOST,n*GUI_PAY):0; if(pay){ guiRec.paid=1; B.paid=1; } guiKeep(); guiMark(null); G.cur=null; if(!n) return true;
  UI.say('Sunday','That was your first day, and you are still here. Good.',3400); if(pay){ PL.pay(pay,'from Auntie Sunday'); UI.say('Sunday','A little something from me. The rest of the island is yours to find.',4200); } else UI.say('Sunday','The rest of the island is yours to find.',3400); GUI.end=4; SAVE.write(); return true; }

// ---- the mark, in the street, on the radar and on the map. It only draws the red line when nothing else wants it
function guiMark(T){ const G=GUI; if(G.mk&&(!T||G.mk.k!==T.k||!MARKS.includes(G.mk))){ const i=MARKS.indexOf(G.mk); if(i>=0) MARKS.splice(i,1); G.mk=null; MAP.dirty=true; } if(!T) return; if(!G.mk){ const p=expGet(T.st?T.st.at:T.k),ch=T.k==='home'?'H':T.k==='noodle'?'S':p&&p.ch; G.mk={k:T.k,x:T.x,z:T.z,y:groundAt(T.x,T.z).y,r:T.car?1.9:1.3,c:'lagoon',ico:ch&&(GLYPHS.has(ch)||ch.length===1)?ch:'',beam:true,route:false,...(T.car?{ent:T.car}:{})}; MARKS.push(G.mk); MAP.dirty=true; } G.mk.route=!MAP.way&&!MARKS.some(k=>k!==G.mk&&k.route); }

// ---- the card
function guiCss(){ const s=$h('style'); s.textContent=`#guide{position:absolute;left:var(--pad);top:calc(var(--pad) + var(--vit));width:min(18.5em,44vw);padding:.6em .8em .7em;background:#f6efe0f2;color:var(--ink);border-radius:3px;box-shadow:0 2px 0 #10262a40;transform:translateX(-115%);transition:transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s .35s;visibility:hidden}
#guide.on{transform:none;visibility:visible;transition-delay:0s}#guide .gh{display:flex;align-items:center;gap:.5em;font-size:.82em;font-weight:700;color:#6b4a1c}#guide .gh i{font-style:normal;margin-left:auto;font-variant-numeric:tabular-nums}
#guide h3{font:800 1.22em/1.1 var(--disp);margin:.12em 0 0;color:#a83413}#guide p{margin:.25em 0 0;font-weight:600;line-height:1.28;text-wrap:pretty}#guide .gw{font-size:.92em;color:#0d625b;margin-top:.35em}#guide .gm{font-size:.82em;color:#5a5140;margin-top:.45em;font-weight:500}
#guide kbd{background:var(--ink);color:var(--bone);box-shadow:none;padding:.12em .4em}#guide.sm .gx,#guide.sm .gm{display:none}#guide.ok h3{color:#0d625b}#guide button{display:none}
.touch #guide{left:calc(var(--pad) + 118px);width:min(17em,50vw);font-size:max(.92em,13.5px);pointer-events:auto}.touch #guide .gh,.touch #guide h3{padding-right:36px}.touch #guide .gm{display:none}.touch #guide button{display:grid;place-items:center;position:absolute;right:0;top:0;width:44px;height:44px;color:#5a5140}.touch #guide button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
@media(max-width:640px){#guide{width:min(18.5em,62vw)}.touch #guide{left:var(--pad);top:calc(var(--pad) + var(--vit) + 116px);width:min(17em,68vw)}}`; document.head.appendChild(s); }
function guiCard(){ if(GUI.$) return GUI.$; guiCss(); const c=$h('div'); c.id='guide'; c.innerHTML='<div class="gh"><b>Your first day</b><i></i></div><h3></h3><p class="gx" aria-live="polite"></p><p class="gw"></p><p class="gm"></p><button type="button" aria-label="Put the list away"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'; el('hud').appendChild(c); const q=s=>c.querySelector(s); Object.assign(GUI,{$:c,$n:q('.gh i'),$t:q('h3'),$x:q('.gx'),$w:q('.gw'),$m:q('.gm')}); q('button').addEventListener('click',e=>{ e.stopPropagation(); guiAway(); }); c.addEventListener('click',()=>{ GUI.small=GUI.small>0?0:20; guiDraw(); }); return c; }
function guiShow(on){ if(GUI.on===on) return; GUI.on=on; if(on) guiCard(); if(GUI.$) setC(GUI.$,'on',on); }
function guiAway(){ if(!guiLive()) return; GUI.B.s='away'; guiMark(null); guiShow(false); sfx.move(); UI.toast('List put away. It is in the pause menu when you want it'); }
const guiBusy=()=>GAME.state!=='play'||STORY.cur||LAW.heat||PL.dead||PL.down||GAME.hold||GAME.napping||UI.modal||SNAP.on||CRF.A||FES.act||INT.fade||UI.tipT>0||UI.$job.classList.contains('on')||UI.$job.classList.contains('bar')||trouble();
function guiDraw(){ const G=GUI,k=G.cur,D=GUI_DO[k||G.was]; if(!G.on||!D) return; const L=guiSteps(),n=L.filter(q=>G.B.d[q]>0).length,done=!k,T=G.tgt; setC(G.$,'ok',done); setC(G.$,'sm',!done&&G.small<=0);
  setT(G.$n,done?`${n} of ${L.length}`:`${n+1} of ${L.length}`); setT(G.$t,done?'Done':D.t); const h=done?esc(D.yes):guiKeys(D.x(T)).replace(/&(?!\w+;)/g,'&amp;'); if(h!==G.html){ G.html=h; G.$x.innerHTML=h; } setS(G.$x,'display',done&&!h?'none':'');
  const w=done||!T?'':[D.tag?D.tag(T):T.n,D.idea?'':T.H!==undefined?guiTill(T.H):'',appKm(expDist(T.x,T.z))].filter(Boolean).join(' · '); setT(G.$w,w); setS(G.$w,'display',w?'':'none'); if(!INP.touch){ const m=done?'':GUI.dev==='pad'?'<kbd>Menu</kbd>, then Your first day, to put this away':'<kbd>P</kbd>, then Your first day, to put this away'; if(G.$m._h!==m) G.$m.innerHTML=G.$m._h=m; } }

// ---- once a step while playing
function guiTick(dt){ const G=GUI; if(!G.ok) guiBoot(); if(INP.touch) G.dev='touch'; else if(INP.pad&&(INP.lx||INP.ly||INP.gas>.2||INP.brk>.2)) G.dev='pad'; else if(!INP.pad||Object.values(INP.k).some(Boolean)) G.dev='key';
  if(guiLive()) guiWatch(dt); if((G.t-=dt)>0){ if(G.on&&(UI.tipT>0||LAW.heat)) guiShow(false); return; } G.t=.25; const busy=guiBusy(); guiHints(.25); if(G.end>0) G.end-=.25; const B=G.B;
  if(!guiLive()){ guiShow(false); guiMark(null); return; }
  if(B.s==='away'){ guiShow(false); guiMark(null); if(!busy) guiEnd(); return; }
  if(busy){ guiShow(false); guiMark(null); if(G.was) G.wasT=min(G.wasT,1.4); return; } G.free+=.25; if(G.free<5.5) return;
  // she rings once, before the first line of the list
  if(!B.hi){ if(!G.ring){ if(UI.talking()||PHONE.noteT>0||PHONE.cl) return; G.ring=1; psfx.ring(); return; } if((G.ring+=.25)<2.4) return; B.hi=1; psfx.babble(330,26); if(NET.mp) UI.say('Sunday','This is Auntie Sunday, from the noodle shop. You brought friends! Good. Here is a short list for you.',4600); else { UI.say('Sunday','New driver? This is Auntie Sunday, from the noodle shop. First day, so I made you a list.',4600); UI.say('Sunday','One thing at a time. No hurry, and no marks.',3000); } }
  if(G.was){ if((G.wasT-=.25)>0){ guiMark(null); guiShow(true); guiDraw(); return; } G.was=null; if(guiEnd()){ guiShow(false); return; } }
  if(G.cur&&B.d[G.cur]>0) G.cur=null; const c=G.cur,D=c&&GUI_DO[c]; if((G.tT-=.25)<=0||!c){ G.tT=1.5; if(c){ G.tgt=D.at?D.at():null; if(D.ok&&!D.ok(G.tgt)) G.cur=null; } if(!G.cur){ G.tgt=null; for(const k of guiSteps()){ if(B.d[k]>0) continue; const q=GUI_DO[k],T=q.at?q.at():null; if(q.ok&&!q.ok(T)) continue; if(k!==c||G.told!==k){ G.small=24; G.told=k; } G.cur=k; G.tgt=T; break; } if(!G.cur&&guiEnd()){ guiShow(false); return; } } if((G.cur==='route'||G.cur==='try')&&G.tgt) G.X=G.tgt; }
  if(!G.cur){ guiShow(false); guiMark(null); return; } if(G.small>0) G.small-=.25; const T=G.tgt,m=T?expDist(T.x,T.z):1e9; { const w=G.cur+(INT.on?'in':''); if(m<26&&G.near!==w){ G.near=w; G.small=max(G.small,14); } }
  if(PHONE.on&&/route|ride|jobs/.test(G.cur)){ G.small=max(G.small,3); /* on a small screen the phone is over the card, so the words come up on the phone */ if(INP.touch&&G.note!==G.cur&&!(PHONE.noteT>0)){ G.note=G.cur; PHONE.banner('#c9502f','AS','Your first day',{route:'Open Explore, tap a place, then Set the route.',ride:'Open Greb and choose where to go.',jobs:'Open Odd Jobs and read down the list.'}[G.cur],G.cur==='route'?'explore':G.cur==='ride'?'greb':'gigs'); } }
  guiMark(T&&!GUI_DO[G.cur].idea&&!INT.on?T:null); guiShow(true); guiDraw(); }

// ---- hints: a text from Mags or a call from Auntie Sunday the first time one is of use, each one once, and at least three minutes apart
const GUI_GAP=180;
const guiAsk=()=>!(guiRec.nh??(GUI.B?0:guiOther()));   // at the title nobody has looked yet whether you know the island
function guiTell(who,t,go){ if(who==='mags'){ PHONE.note(CON.mags,t,go); return; } psfx.ring(); UI.say('Sunday',t,4200); const th=PHONE.th.sunday; if(th){ th.m.push({me:false,t}); th.last=t; } }
const guiShop=()=>{ let b=null; for(const k of ['garage','garage2']){ const p=POI[k],m=p&&len2(p.x-PL.x,p.z-PL.z); if(p&&(!b||m<b.m)) b={p,m}; } return b; };
// when: is it of use now; say: who, the words, the app a tap opens. q: also while the list is still on
const GUI_HINT={
  heat:{q:1,when:()=>LAW.heat>0,say(){ PHONE.heatT=GAME.t+300; return ['mags','Cops! Get out of their sight and stay hidden till the flags are gone.']; }},
  hurt:{q:1,when:()=>PL.hp<35&&!LAW.heat&&!trouble()&&!!guiFood(),say(){ PHONE.hurtT=GAME.t+360; const f=guiFood(); return ['sunday',`You are limping. Eat! ${f.n} is ${guiTill(f.H)}, ${appKm(f.m)} from you.`]; }},
  car:{q:1,when:()=>{ const c=PL.car; return !!c&&!PL.pass&&!c.boat&&!c.dead&&!c.burn&&c.hp<c.hp0*.55&&!LAW.heat&&!!guiShop()&&!guiHere(); },say:()=>['mags',`That car sounds ill. Spanner & Co. can fix it, ${appKm(guiShop().m)} from you.`]},
  broke:{when:()=>PL.cash<10&&!LAW.heat,say:()=>['mags','Short of cash? Odd Jobs on your phone has small work that pays today.','gigs']},
  rain:{when:()=>WX.rain>.3&&!LAW.heat&&!INT.on,say(){ const q=skyRain(); return ['mags',`Rain! Roads get slippery. ${q&&q.to>.15?`Weather app says it stops at about ${skyTime(GAME.hour+q.to)}.`:'Your Weather app knows when it stops.'}`,'weather']; }},
  isle:{when:()=>PL.z<PULZ-40&&!LAW.heat,say:()=>['sunday','You are on Hornbill Island! Old streets by the water, tea up in the hills. Explore on your phone knows what is open.']},
  lion:{when(){ const n=guiLion(); return n!==null&&!guiHere()&&!LAW.heat; },say:()=>['sunday',`There is a lion dance on Lantern Street at ${appClock(guiLion())}. It is loud, and it is worth it.`]},
  night:{when:()=>!LAW.heat&&!guiHere()&&guiLast(SCN_MK.h,900,1),say:()=>['sunday',`The night market is on, in Old Quay on Hornbill Island. It goes on until ${expEnd(SCN_MK.h[0][1])}. Come hungry.`]} };
// the next lion dance, if it is far enough off to get there and near enough to be worth saying
const guiLion=()=>{ const h=GAME.hour,n=FES_SHOWS.find(a=>a-h>.8&&a-h<2.6); return n===undefined?null:n; };
function guiHints(dt){ const G=GUI,B=G.B; if(G.hT>0){ G.hT-=dt; return; } if(!guiAsk()||STORY.cur||PL.dead||PL.down||GAME.hold||GAME.napping||UI.modal||CRF.A||FES.act||SNAP.on||UI.talking()||UI.tipT>0||PHONE.cl||PHONE.noteT>0||G.end>0||G.was||!B.hi&&guiLive()) return; const live=B.s==='on'&&GAME.day<2;
  for(const k in GUI_HINT){ const H=GUI_HINT[k]; if(B.h[k]||guiRec.h[k]||live&&!H.q) continue; let w=null; try{ if(H.when()) w=H.say(); }catch(_){ } if(!w) continue; B.h[k]=1; guiRec.h[k]=1; guiKeep(); G.hT=GUI_GAP; guiTell(...w); return; } G.hT=1; }

// ---- the menus: a row in the pause menu while there is a list, and the switch in Settings
const guiName=()=>{ const k=GUI.cur||guiSteps().find(q=>!guiGot(q)); return k?GUI_DO[k].t:''; };
const guiPause=()=>GUI.ok&&guiLive()?[{t:'Your first day',d:GUI.B.s==='away'?'The list is put away':`Next: ${guiName()}`,act(){ UI.push(guiMenu); }}]:[];
function guiMenu(){ const B=GUI.B,L=guiSteps(),n=L.filter(guiGot).length,k=GUI.cur||L.find(q=>!guiGot(q)); if(!guiLive()) return {title:'Your first day',sub:'The list is gone. Settings can bring it back.',items:[]}; return {title:'Your first day',sub:`Auntie Sunday’s list. ${n} of ${L.length} done.`,html:`<div class="keys one"><table>${L.map(q=>`<tr><th scope="row">${GUI_DO[q].t}</th><td>${B.d[q]===1?'Done':B.d[q]===2?'Skipped':q===k?'Next':''}</td></tr>`).join('')}</table></div>`,items:[
  B.s==='away'?{t:'Show the list',act(){ B.s='on'; GUI.free=5; GUI.small=24; UI.close(); }}:{t:'Put the list away',d:'Bring it back here any time',act(){ UI.close(); guiAway(); }},
  ...(k?[{t:'Skip the next one',d:GUI_DO[k].t,act(){ B.d[k]=2; GUI.cur=null; GUI.was=null; if(guiEnd()) UI.close(); else UI.refresh(); }}]:[]),
  {t:'I don’t need the list',d:'It goes for good',act(){ B.s='off'; guiKeep({off:1}); guiMark(null); guiShow(false); UI.close(); SAVE.write(); }}]}; }
function guiSet(){ if(!GUI.rd) guiRead(); const on=guiAsk(),play=GUI.ok&&GAME.state!=='title'&&!!GUI.B; return [{t:'Hints',d:'Now and then a text from a friend, each one once',v:on?'On':'Off',adj(){ guiKeep({nh:on?1:0}); }},...(play&&!guiLive()&&!STORY.cur?[{t:'Show me around',d:'Your first day: a short list of things to try',act(){ guiStart(); UI.close(); }}]:[])]; }
