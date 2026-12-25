// ============================================================ jobs for two to four friends
// What every job with friends shares: asking the others, the ready screen, who does what, one shared state, joining late, leaving, pay. The jobs themselves: 92c_coop2.js.
//
// How it runs. One player (C.lead, whoever asked) keeps the state of the job, C.S, a flat object of numbers and lists of numbers, and tells everybody what it is a few
// times a second. The others tell the lead what they do ('ev') and where they push ('i'). When the lead goes, or looks away, the first of the others who is
// there takes over with the last state heard; C.e counts these changes, so an old lead who comes back can't argue. For each player the job is an ordinary side job
// (STORY.start), so marks, the box at the top, giving up, a knock-out, an arrest and the title all clean up as they always do.
//
// A job: {id, name, by, ico, mins, pay:[least,most], floor: seconds, d, how:[…], words:[…], hz: how often the state is told,
//   parts(n)   the parts for n players, the ones that can't be done without first (numbers into `role`); role:[[name, what you do],…]
//   plan(rnd)  the places, the same for everybody: made from one shared number, never sent
//   init(P,n)  the state at the start. Its shape is also what a state from somebody else is checked against
//   sim(C,dt)  the lead only: the clock, what goes wrong, when it is over (S.done 1 done, 2 lost, 3 stopped because the others left; S.qu how well, 0 to 100; S.why)
//   ev(C,slot,c,v)  the lead hears that somebody did something      me(J,C,role,dt)  your own part, every step      draw(C)  the scene, for everybody near
//   site(C,i) where the i-th player starts      off() your own things put away      bad:[…] why it was lost      say(C) one line about how far you are}
// Messages (all of them NET_APP.cop, so a game that doesn't know them does nothing): hi (version), s (state), x (called off), in, out, rd (ready), ro (part), ev, i, w (words)
const COP={v:1,C:null,J:null,act:null,cam:null,over:[],inv:null,fin:null,pg:null,room:'',tick:0,work:null,step:false}, COP_JOBS=[], COP_ID=/^\w{4,16}$/;
const copJob=id=>COP_JOBS.find(j=>j.id===id), copIn=(C,s=NET.me)=>!!C&&C.cr.includes(s), copLead=C=>!!C&&C.lead===NET.me, copMine=()=>copIn(COP.C)?COP.C:null;
const copNm=s=>s===NET.me?'You':NET.M[s]?NET.M[s].name:'A friend', copPost=(m,to,rel=true)=>{ if(NET.on) NET.post({k:'app',a:'cop',...m},rel,to); };
const copWhy=()=>!NET.on?'Only with friends in a room.':appWhy()||(INT.on?'Step outside first.':frd.r?'Finish the race first.':PL.pass?'Get out of the car first.':null);
const copRole=(C,s=NET.me)=>{ const n=C.ro[s]; return C.job.role[n]?n:C.job.parts(C.cr.length)[0]; }, copPart=(C,s)=>C.job.role[copRole(C,s)][0];
const copWho=(C,r)=>C.cr.find(s=>copRole(C,s)===r), copPlan=C=>C.P||(C.P=C.job.plan(mulberry(C.sd)));
const copBusy=()=>!!(COP.J&&STORY.cur===COP.J);

// ---- the lead: the parts, and telling the others
function copDeal(C){ const P=C.job.parts(C.cr.length).slice(),want=C.cr.map(s=>[s,C.ro[s]]); C.ro={}; for(const [s,r] of want){ const i=P.indexOf(r); if(i>=0){ C.ro[s]=r; P.splice(i,1); } } for(const s of C.cr) if(C.ro[s]===undefined) C.ro[s]=P.shift()??0; C.dirty=true; }
function copPack(C){ return {t:'s',id:C.id,j:C.job.id,l:C.lead,e:C.e,q:++C.q,st:C.st,cr:C.cr,rd:C.cr.map(s=>C.rd[s]?1:0),ro:C.cr.map(s=>C.ro[s]|0),sd:C.sd,...(C.S?{S:C.S}:{})}; }
function copShow(C){ if(UI.modal&&UI.top&&UI.top.fn===copMenu) COP.re=true; }
function copAsk(job){ const w=copWhy(); if(w||!NET.live()){ sfx.dry(); UI.toast(w||'This needs a friend. Nobody else is in the room yet.'); return; } if(COP.C){ sfx.dry(); UI.toast('One job at a time in a room.'); return; } const me=NET.me; COP.C={id:nRnd(8),job,lead:me,e:0,q:0,st:0,cr:[me],rd:{},ro:{},sd:floor(Math.random()*1e9),S:null,P:null,heard:nNow(),t0:nNow()}; copDeal(COP.C); COP.pg=null; UI.refresh(); }
function copDrop(C,s,how){ const i=C.cr.indexOf(s); if(i<0) return; C.cr.splice(i,1); delete C.rd[s]; delete C.ro[s]; delete C.inp[s]; if(C.S&&C.job.gone) C.job.gone(C,s); if(C.cr.length) copDeal(C); if(how) copNote(`${copNm(s)} ${how}`); }
const copNote=t=>{ UI.toast(t); COP.re=true; };
// the job is over for the room: forgotten here, and never taken up again if a late message still speaks of it
function copEnd(C){ COP.over.push(C.id); if(COP.over.length>12) COP.over.shift(); if(COP.C===C) COP.C=null; if(COP.inv&&COP.inv.id===C.id) COP.inv=null; COP.re=true; }
function copCall(C,w){ copPost({t:'x',id:C.id}); copEnd(C); if(w) UI.toast(w); }
// you step out: of the ready screen, or of a job that is running
function copOut(C){ if(!copIn(C)) return; copPost({t:'out',id:C.id}); const L=copLead(C); C.cr=C.cr.filter(s=>s!==NET.me); if(!C.cr.length){ copCall(C); return; } if(L) copNext(C); COP.re=true; }
const copNext=C=>{ C.lead=C.cr.filter(s=>s!==C.lead&&NET.M[s]&&!NET.M[s].away).sort()[0]??C.cr[0]; C.heard=nNow(); };
function copReady(C,on){ const w=on?copWhy():null; if(w){ sfx.dry(); UI.toast(w); return; } if(copLead(C)){ C.rd[NET.me]=on; C.dirty=true; } else { C.rd[NET.me]=on; copPost({t:'rd',id:C.id,b:on?1:0},C.lead); } COP.re=true; }
function copWant(C,s,r){ const P=C.job.parts(C.cr.length); if(!P.includes(r)||C.st) return; const o=copWho(C,r),was=C.ro[s]; if(o!==undefined&&o!==s){ if(C.rd[o]) return; C.ro[o]=was; } C.ro[s]=r; C.dirty=true; COP.re=true; }
function copJoin(C){ const w=copWhy(); if(w){ sfx.dry(); UI.toast(w); return; } COP.inv=null; copPost({t:'in',id:C.id},C.lead); COP.join=nNow(); UI.toast(C.st?'Stepping in…':'You are in'); }
function copAdd(C,s){ if(C.cr.includes(s)||C.cr.length>=4) return; C.cr.push(s); C.cr.sort(); copDeal(C); if(C.S){ if(C.job.came) C.job.came(C,s); C.S.lone=0; } copNote(`${copNm(s)} ${C.st?'steps in':'is in'}`); }
function copGo(C){ C.st=1; C.P=null; C.S=C.job.init(copPlan(C),C.cr.length); Object.assign(C.S,{t:0,done:0,qu:100,why:0,lone:0}); C.T=C.job.init(copPlan(C),C.cr.length); C.inp={}; C.dirty=true; }

// ---- what others say. Every field is checked: it came from another machine
const copSlots=a=>Array.isArray(a)?[...new Set(a.slice(0,4).map(v=>floor(nNum(v,0,3))))].filter(s=>s===NET.me||NET.M[s]):[];
function copClean(T,s){ const o={}; if(!s||typeof s!=='object') return null; for(const k of [...Object.keys(T),'t','done','qu','why','lone']){ const d=T[k]; o[k]=Array.isArray(d)?d.map((v,i)=>nNum(Array.isArray(s[k])?s[k][i]:v,-1e7,1e7,v)):nNum(s[k],-1e7,1e7,d||0); } return o; }
NET_APP.cop=(M,m)=>{ const R_=M.copR||(M.copR=[]); if(frdMuch(R_,160,4)) return; const C=COP.C,s=M.slot,mine=C&&C.id===m.id,led=mine&&copLead(C); if(m.t!=='hi'&&(typeof m.id!=='string'||!COP_ID.test(m.id))) return;
  switch(m.t){
    case 'hi': M.cop=floor(nNum(m.v,1,99)); if(!m.r) copPost({t:'hi',v:COP.v,r:1},s); COP.re=true; break;
    case 's': copHear(M,m); break;
    case 'x': if(mine&&(s===C.lead||C.cr.length<2)){ if(copIn(C)&&!C.st) UI.toast(`${M.name} has called it off`); copEnd(C); } break;
    case 'in': if(led&&M.cop===COP.v&&!(C.S&&C.S.done)) copAdd(C,s); break;
    case 'out': if(mine&&C.cr.includes(s)){ const was=C.lead===s; if(led||was) copDrop(C,s,C.st?'has left the job. The parts are dealt again':'is out'); if(was){ copNext(C); if(copLead(C)){ C.e++; C.dirty=true; } } } break;
    case 'rd': if(led&&!C.st&&C.cr.includes(s)){ C.rd[s]=!!m.b; C.dirty=true; COP.re=true; } break;
    case 'ro': if(led&&!C.st&&C.cr.includes(s)&&!C.rd[s]) copWant(C,s,floor(nNum(m.r,0,9))); break;
    case 'ev': if(led&&C.S&&!C.S.done&&C.cr.includes(s)&&!(C.S.lone>0)) C.job.ev(C,s,floor(nNum(m.c,0,30)),copNums(m.v)); break;
    case 'i': if(mine&&C.S&&C.cr.includes(s)) C.inp[s]=copNums(m.v); break;
    case 'w': if(mine&&C.cr.includes(s)){ const w=C.job.words[floor(nNum(m.i,0,C.job.words.length-1))]; if(!w||frdMuch(M.copW||(M.copW=[]),6,8)) break; UI.bark(M,w); UI.toast(`${M.name}: ${w}`); sfx.move(); } break; } };
const copNums=v=>Array.isArray(v)?v.slice(0,6).map(q=>nNum(q,-1e7,1e7)):[];
function copHear(M,m){ let C=COP.C; const s=M.slot,job=copJob(m.j),e=floor(nNum(m.e,0,1e6)),q=floor(nNum(m.q,0,1e9)),st=m.st===1?1:0; if(!job||floor(nNum(m.l,0,3))!==s||COP.over.includes(m.id)) return; const cr=copSlots(m.cr); if(!cr.length) return;
  if(C&&C.id!==m.id){ /* two at once: a job that is running stays, else the one the lower number asked for */ const dead=nNow()-C.heard>8&&!copLead(C); if(!dead&&(C.st>st||C.st===st&&C.lead<s)) return; const mine=copIn(C); if(copLead(C)) copPost({t:'x',id:C.id}); copEnd(C); C=null; if(mine) UI.toast(`${M.name} asked at the same moment. One job at a time in a room.`,5000); }
  if(!C){ if(frdMuch(M.copN||(M.copN=[]),5,60)) return; C=COP.C={id:m.id,job,lead:s,e,q:-1,st:0,cr:[],rd:{},ro:{},sd:floor(nNum(m.sd,0,1e9)),S:null,P:null,inp:{},heard:nNow(),t0:nNow()}; if(!st) copInvite(C,M); }
  else { if(e<C.e||e===C.e&&(C.lead===s?q<=C.q:C.lead<s&&C.lead!==NET.me||copLead(C)&&NET.me<s)) return; if(copLead(C)&&(e>C.e||s<NET.me)) C.dirty=false; }
  const was=C.st+','+C.cr.join()+','+JSON.stringify(C.ro)+JSON.stringify(C.rd),had=copIn(C); C.lead=s; C.e=e; C.q=q; C.cr=cr; C.heard=nNow(); C.st=st; const rd=Array.isArray(m.rd)?m.rd:[],ro=Array.isArray(m.ro)?m.ro:[],ids=Array.isArray(m.cr)?m.cr:[]; C.rd={}; C.ro={}; ids.slice(0,4).forEach((v,i)=>{ if(cr.includes(v)){ C.rd[v]=!!rd[i]; C.ro[v]=floor(nNum(ro[i],0,job.role.length-1)); } });
  if(st){ if(!C.T) C.T=job.init(copPlan(C),2); const S=copClean(C.T,m.S); if(S){ if(C.S&&job.keep) job.keep(C,C.S,S); C.S=S; } } if(!had&&copIn(C)) COP.join=0; if(was!==C.st+','+C.cr.join()+','+JSON.stringify(C.ro)+JSON.stringify(C.rd)) COP.re=true; }
function copInvite(C,M){ if(STORY.cur||UI.modal&&GAME.state==='menu'&&UI.top&&UI.top.fn===copMenu) { copNote(`${M.name} asks: ${C.job.name}`); COP.inv={id:C.id,s:M.slot,t:nNow()+60}; return; } COP.inv={id:C.id,s:M.slot,t:nNow()+60}; PHONE.banner('#c9502f',M.name.slice(0,1).toUpperCase(),`${M.name} asks for help`,`${C.job.name}. Open Odd Jobs, or press ${INP.touch?'the button below':'E'}.`,'gigs'); }

// ---- every step
function copEv(c,...v){ const C=copMine(); if(!C||!C.S||C.S.done||C.S.lone>0) return; if(copLead(C)) C.job.ev(C,NET.me,c,v); else copPost({t:'ev',id:C.id,c,v:v.map(q=>round(q*1000)/1000)},C.lead); }
// where you push, eight times a second while it changes, twice when it doesn't
function copPush(C,v,dt){ C.inp[NET.me]=v; if(copLead(C)) return; COP.inT=(COP.inT||0)-dt; const k=v.map(q=>round(q*50)).join(); if(COP.inT>0||k===COP.inK&&COP.inT>-.4) return; COP.inT=.12; COP.inK=k; copPost({t:'i',id:C.id,v:v.map(q=>round(q*100)/100)},C.lead,false); }
function copTick(dt){ if(!NET.on||NET.code!==COP.room){ if(COP.C||COP.inv) copReset(); COP.room=NET.on?NET.code:''; if(!NET.on) return; }
  for(const m of NET.mates()) if(!m.cop&&!m.away&&!((m.copT||0)>nNow())&&(m.copH||0)<6){ m.copH=(m.copH||0)+1; m.copT=nNow()+3; copPost({t:'hi',v:COP.v},m.slot); }
  const C=COP.C; if(COP.inv&&(COP.inv.t<nNow()||!C||C.id!==COP.inv.id||copIn(C))) COP.inv=null;
  // your own side job has ended some other way than the job itself: you have left it
  if(COP.J&&STORY.cur!==COP.J){ const J=COP.J; copOff(); if(C&&C.id===J.cop&&!(C.S&&C.S.done)) copOut(C); }
  if(COP.C) copRun(COP.C,dt); if(COP.re&&UI.modal&&UI.top&&UI.top.fn===copMenu&&(COP.reT=(COP.reT||0)-1)<0){ COP.re=false; COP.reT=6; UI.refresh(); } }
function copRun(C,dt){ const me=NET.me,t=nNow(); C.inp=C.inp||{};
  // the lead has gone, or has looked away: the first one who is there takes over
  if(C.lead!==me){ const L=NET.M[C.lead],gone=!L||L.away&&C.st||t-C.heard>(C.st?5:7); if(gone){ if(!L) copDrop(C,C.lead,C.st&&copIn(C)?'has left the job':''); C.gone=(C.gone||0)+dt; const next=C.cr.filter(s=>s!==C.lead&&(s===me||NET.M[s]&&!NET.M[s].away)).sort()[0]; if(next===undefined){ if(C.gone>4) copEnd(C); return; } if(next===me&&C.gone>(L?1:.3)){ const o=C.lead; C.lead=me; C.e++; C.gone=0; if(L) copDrop(C,o,L.away?'has looked away. The parts are dealt again':'can’t be reached'); else copDeal(C); C.dirty=true; if(!C.st) copNote('You are asking now'); } } else C.gone=0; }
  if(C.lead===me){ C.heard=t; for(const s of C.cr.slice()) if(s!==me){ const m=NET.M[s]; if(!m){ copDrop(C,s,C.st?'has left the job. The parts are dealt again':'has left'); continue; } m.copA=m.away?(m.copA||0)+dt:0; if(m.copA>(C.st?8:30)) copDrop(C,s,'has looked away for too long'); }
    if(!C.st){ const on=C.cr.length>1&&C.cr.every(s=>C.rd[s]); C.cd=on?(C.cd??2.2)-dt:undefined; if(C.cd<=0) copGo(C); }
    else { const S=C.S; if(S.done){ C.endT=(C.endT||0)+dt; } else if(C.cr.length<2){ /* the last one waits a little for somebody to step in */ if(!S.lone) S.lone=30; S.lone-=dt; if(S.lone<=0||!NET.live()){ S.lone=.01; S.done=3; C.dirty=true; } } else { S.lone=0; S.t+=dt; C.job.sim(C,S,dt); if(S.done) C.dirty=true; } }
    C.tell=(C.tell||0)-dt; C.sure=(C.sure||0)-dt; if(C.dirty||C.sure<0){ C.dirty=false; C.sure=C.st?1.5:1; C.tell=C.st?1/(C.job.hz||4):1; copPost(copPack(C)); COP.re=true; } else if(C.st&&C.tell<0){ C.tell=1/(C.job.hz||4); copPost(copPack(C),undefined,false); }
    if(C.endT>3){ copEnd(C); return; } } else if(C.S&&!C.S.done&&!(C.S.lone>0)) C.S.t+=dt;
  if(C.st&&copIn(C)&&!COP.J&&!C.S.done&&C.S&&C.tried!==C.e+','+C.cr.length){ C.tried=C.e+','+C.cr.length; copBegin(C); }
  if(C.st&&C.S){ if(C.job.see&&C.S) C.job.see(C,C.S,dt); if(C.S.done&&!copLead(C)&&(C.endT=(C.endT||0)+dt)>3) copEnd(C); } }
function copReset(){ copOff(); COP.C=COP.inv=COP.fin=COP.pg=null; COP.over.length=0; COP.room=''; COP.re=false; }
// your own things put away: the place you were held in, the camera, a card on the screen
function copOff(){ const J=COP.J; COP.J=COP.act=COP.cam=COP.work=null; copStand(); if(J&&J.off_) J.off_(); if(UI.modal&&UI.top&&(UI.top.fn===copWords||UI.top.fn.cop)) UI.close(); }

// ---- your own side of it, as a side job
function copBegin(C){ const w=copWhy()||(C.S.done?'It is over.':null); if(w){ UI.toast(`You are not in: ${w}`,5000); sfx.dry(); copOut(C); return; } if(UI.modal) UI.close(); if(PHONE.on) PHONE.close(); STORY.start(copStory(C)); }
const copStory=C=>({side:true,id:'cop_'+C.job.id,name:C.job.name,by:C.job.by,*run(J){ const id=C.id,job=C.job; COP.J=J; J.cop=id; J.off_=job.off; LAW.on=false; if(LAW.heat) clearHeat(); const at=job.site(C,max(0,C.cr.indexOf(NET.me))); GAME.fadeIn=.9; if(PL.car) PL.leave(true); PL.place(at[0],at[1],at[2]??0); if(job.begin) job.begin(J,C); let role=-1,S=C.S;
  for(;;){ COP.act=null; const c=COP.C; if(!c||c.id!==id||!c.S) J.fail('The others have stopped'); S=c.S; if(S.done) break; if(!copIn(c)){ if((J.lost=(J.lost||0)+J.dt)>1.5){ COP.inv={id,s:c.lead,t:nNow()+30,back:true}; J.fail('The others went on. You can step in again'); } yield; continue; } J.lost=0;
    if(S.lone>0){ J.obj('You are on your own now. Waiting for a friend to step in'); UI.bar(S.lone/30,`${ceil(S.lone)} s`); COP.act=null; copStand(); COP.cam=null; J.alone=true; yield; continue; } if(J.alone){ J.alone=false; UI.bar(null); }
    const r=copRole(c); if(r!==role){ if(role>=0){ if(J.off_) J.off_(); UI.toast(`Your part now: ${job.role[r][0].toLowerCase()}`,5000); } role=r; J.role=r; J.fresh=true; J.clear(); if(job.part) job.part(J,c,r); UI.tip(`<b>${job.role[r][0]}.</b> ${job.role[r][1]}`,`<b>${job.role[r][0]}.</b> ${job.role[r][2]||job.role[r][1]}`); UI.tipT=11*ACC.rk; } job.me(J,c,r,J.dt); J.fresh=false; copWork(J); yield; }
  UI.timer(null); UI.bar(null); copStand(); COP.cam=null; if(S.done===2) J.fail((job.bad||[])[S.why]||'It went wrong'); const n=copPay(C,S,J.t); J.bonus=n.pay; J.note=n.note; if(job.after) job.after(C,S); if(S.done===1){ if(job.folk&&typeof folkDid==='function') folkDid(job.folk,'mission'); STAT.coops=(STAT.coops||0)+1; } }});
// ---- pay. Everybody works out their own, from their own table: nobody can send you a sum. Once for every job, and less and less in a day
function copBook(){ const b=STAT.cop&&typeof STAT.cop==='object'&&!Array.isArray(STAT.cop)?STAT.cop:(STAT.cop={}); if(!(b.d===GAME.day)||!b.p||typeof b.p!=='object'){ b.d=GAME.day; b.n=0; b.p={}; } b.n=floor(nNum(b.n,0,99)); if(!b.b||typeof b.b!=='object'||Array.isArray(b.b)) b.b={}; if(!Array.isArray(b.x)) b.x=[]; return b; }
const copShare=id=>{ const b=copBook(); return min([1,1,1,.5,.5][b.n]??.1,[1,.6,.3][nNum(b.p[id],0,99)|0]??.1); };
function copPay(C,S,t){ const b=copBook(),job=C.job,id=job.id; if(b.x.includes(C.id)) return {pay:0,note:'Paid already'}; const k=copShare(id),qu=nNum(S.qu,0,100,0)/100; let n=(job.pay[0]+(job.pay[1]-job.pay[0])*qu)*k,note=S.done===3?'Stopped halfway, paid for half':qu>.85?'Beautiful work':qu>.6?'Good work':qu>.3?'It got done':'Done, somehow'; if(S.done===3) n*=.5*sat(job.far?job.far(C,S):S.t/job.floor); if(t<min(45,job.floor*.5)){ n*=.5; note='You came right at the end, half pay'; } let first=0; if(S.done===1){ const was=nNum(b.b[id],0,100); if(!was) first=80; b.b[id]=max(1,was,round(qu*100)); }
  b.n++; b.p[id]=(b.p[id]|0)+1; b.x.push(C.id); if(b.x.length>8) b.x.shift(); n=max(S.done===3?0:5,round(n/5)*5); return {pay:n+first,note:`${note}. ${fmtMoney(n)}${first?`, and ${fmtMoney(first)} for the first time`:''}${k<1?'. Less today, you have done a lot':''}`}; }

// ---- held in a place that moves (under a house, on a bench of a boat): on foot, so that everybody sees you there. pose: how you look
function copSit(x,y,z,yaw,pose){ if(PL.dead||PL.down||PL.car) return false; let s=PL.seat; if(!s||!s.my||s.my.kind!=='cop'){ if(s) return false; s=PL.seat={back:[PL.x,PL.z],my:{kind:'cop'},h:.46}; } s.x=x; s.y=y; s.z=z; s.yaw=yaw; s.hold=true; s.my.x=x; s.my.z=z; s.my.y=y; s.my.pose=pose; PL.x=x; PL.y=y; PL.z=z; return true; }
function copStand(){ const s=PL.seat; if(s&&s.my&&s.my.kind==='cop'){ PL.seat=null; const g=groundAt(PL.x,PL.z,PL.y+1.5); if(g.y>PL.y-3) PL.y=g.y; PL.vx=PL.vy=PL.vz=0; } }
// a friend who is held the same way is drawn where the thing is, not where the last message said
function copPin(s,x,y,z,yaw,r=14){ const M=NET.M[s]; if(!M||M.away||M.car||len2(M.x-x,M.z-z)>r) return; M.x=x; M.y=y; M.z=z; M.yaw=yaw; }
// the stick or the keys, as a direction in the world
function copStick(){ if(PL.dead||GAME.hold||PHONE.on||UI.modal&&!NET.on) return [0,0]; let x=(K('KeyD')||K('ArrowRight')?1:0)-(K('KeyA')||K('ArrowLeft')?1:0)+INP.lx,y=(K('KeyW')||K('ArrowUp')?1:0)-(K('KeyS')||K('ArrowDown')?1:0)+INP.ly; const l=len2(x,y); if(l>1){ x/=l; y/=l; } if(l<.12) return [0,0]; const s=sin(CAMR.yaw),c=cos(CAMR.yaw); return [s*y-c*x,c*y+s*x]; }
const copSide=()=>GAME.hold||PHONE.on?0:clamp((K('KeyD')||K('ArrowRight')?1:0)-(K('KeyA')||K('ArrowLeft')?1:0)+INP.lx,-1,1);
// something that takes a moment, done on the spot: a bar, a pose, and then f
function copDo(text,secs,pose,f){ if(COP.work) return; COP.work={text,t:0,s:secs,f,x:PL.x,z:PL.z,y:PL.y,yaw:PL.yaw,pose}; }
function copWork(J){ const w=COP.work; if(!w) return; if(PL.down||PL.dead||PL.car){ COP.work=null; UI.bar(null); copStand(); return; } copSit(w.x,w.y,w.z,w.yaw,w.pose); w.t+=J.dt; UI.bar(sat(w.t/w.s),w.text); COP.act=null; if(w.t>=w.s){ COP.work=null; UI.bar(null); copStand(); w.f(); } }
// a beat everybody shares: the clock of the room. Gives back how far you were from it, in seconds, when you press
const copHit=()=>{ if(GAME.hold||PHONE.on||PL.dead) return false; if(HIT('KeyE')|HIT('Space')||INP.tUse||INP.tap){ INP.tUse=INP.tap=false; return true; } return false; };

// ---- hooks into the rest of the game: what E does, the camera, the picture, a new game (all of them wrapped here, so the other files stay as they are)
{ const u=updatePlaces; updatePlaces=dt=>{ const a=copBusy()&&COP.act; if(!a||PL.dead||GAME.hold){ u(dt); return; } SPOT=null; UI.prompt(a.label); if(a.beat?copHit():HIT('KeyE')||INP.tUse){ INP.tUse=false; a.go(); } };
  const s=myDineSpot; myDineSpot=bd=>{ if(PL.seat&&PL.seat.my&&PL.seat.my.kind==='cop') return null; const q=s(bd); if(q||!NET.on||STORY.cur||LAW.heat) return q; if(!PL.car&&!PL.swim){ const b=copBoard(2.6); if(b&&b.d<bd-.1) return {label:'Read the notice board: jobs with friends',go:copOpen}; } const i=COP.inv; return i&&COP.C&&bd>1e8&&!PL.pass?i.back?{label:`Step in again: ${COP.C.job.name}`,go(){ copJoin(COP.C); },quiet:true}:{label:`${copNm(i.s)} asks: ${copJob(COP.C.job.id).name}`,go:copOpen,quiet:true}:q; };
  const p=mySeatPose; mySeatPose=Q=>{ const m=PL.seat.my; if(m.kind==='cop'){ if(m.pose) m.pose(Q); return; } p(Q); };
  const w=myDineUpdate; myDineUpdate=dt=>{ w(dt); copTick(dt); }; const d=myDineDraw; myDineDraw=()=>{ d(); copDraw(); }; const z=wipe; wipe=()=>{ z(); copReset(); };
  const y=sayMenu; sayMenu=()=>copBusy()?copWords():y(); const i=herIcons; herIcons=()=>NET.on?[...i(),...COP_AT.map(b=>({x:b.x,z:b.z,ch:'copnote',c:'ember',label:'Notice board: jobs with friends'}))]:i();
  const c=updateCam; updateCam=dt=>{ c(dt); const k=COP.cam,C=CAMR; if(!k||C.cut||PL.car||PL.dead||!copBusy()) return; const p=clamp(C.pitch,k.lo??.08,1.25),D=k.d*(.75+.25*C.zoom),sy=sin(C.yaw),cy=cos(C.yaw),cp=cos(p),sp=sin(p); C.pitch=p; k.k=min(1,(k.k||0)+dt*1.2); const e=smooth(0,1,k.k),x=k.x-sy*cp*D,z=k.z-cy*cp*D,Y=max(k.y+sp*D,groundAt(x,z).y+.4,.5); CAM.x=lerp(CAM.x,x,e); CAM.y=lerp(CAM.y,Y,e); CAM.z=lerp(CAM.z,z,e); CAM.tx=CAM.x+sy*cp*10; CAM.ty=CAM.y-sp*10; CAM.tz=CAM.z+cy*cp*10; C.real=D; }; }

// ---- two notice boards, one in the city and one on the island. They are only there in a room; nothing in the city's own plan knows about them, so an older game stays the same city
const COP_AT=[{x:51,z:-386,yaw:-2.5},{x:-24,z:-884,yaw:0}], copBoard=r=>{ let b=null; for(const q of COP_AT){ const d=len2(q.x-PL.x,q.z-PL.z); if(d<r&&(!b||d<b.d)) b={q,d}; } return b; };
GLYPHS.set('copnote',[{evenodd:true,d:'M-.5-.5H.5V.3H.34V.6H.24V.3H-.24V.6H-.34V.3H-.5ZM-.36-.36V-.08H-.06V-.36ZM.06-.36V-.08H.36V-.36ZM-.36.04V.16H.36V.04Z'}]);
function copDraw(){ if(INT.on&&!INT.see) return; if(NET.on) for(const b of COP_AT) if(len2(b.x-CAM.x,b.z-CAM.z)<120) drawMesh(gigMesh('copbd',m=>{ const w=C(0x6b4a2c),d=C(0x4a3320),p=[C(0xf6efe0),C(0xf2d98a),C(0xa8d8c8),C(0xf0b0a0)]; for(const s of [-1,1]) m.box(s*.95,0,0,.06,2.35,.06,d,0,63); m.box(0,.85,0,.95,1.15,.04,C(0xb98d5a),0,63); m.box(0,2.02,.02,1.08,.08,.09,w,0,63); m.box(0,.8,.02,1.02,.06,.07,w,0,63); m.q([-1.3,2.3,.42],[1.3,2.3,.42],[1.3,2.62,0],[-1.3,2.62,0],C(0xa8452c)); m.q([1.3,2.3,-.42],[-1.3,2.3,-.42],[-1.3,2.62,0],[1.3,2.62,0],C(0x8f3a26)); m.q([1.3,2.29,.42],[-1.3,2.29,.42],[-1.3,2.29,-.42],[1.3,2.29,-.42],d); [[-.62,1.45],[-.12,1.52],[.42,1.42],[-.5,1],[.08,.98],[.62,1.02]].forEach(([x,y],i)=>{ m.box(x,y,.05,.19,.36,.008,p[i%4],0,63); for(let k=0;k<3;k++) m.box(x-.02*k,y+.26-k*.08,.062,.13-.02*k,.02,.003,C(0x4a5358),0,63); m.blob(x,y+.34,.065,.02,.02,.02,C(0xc2452a),1,0,0,1); }); }),b.x,b.y??(b.y=groundAt(b.x,b.z).y),b.z,b.yaw,1,{rad:2.4});
  const C_=COP.C; if(C_&&C_.st&&C_.S&&C_.job.draw){ const P=copPlan(C_); if(len2(P.x-CAM.x,P.z-CAM.z)<(P.far||150)) C_.job.draw(C_,C_.S,P); } }

// ---- the screens. One menu for all of it: what there is to do, how it goes, who is in, what everybody does
function copOpen(){ COP.pg=null; const w=!NET.on?'Only with friends in a room.':null; if(w){ sfx.dry(); UI.toast(w); return; } if(PHONE.on) PHONE.close(); UI.menu(copMenu); }
function copFolk(C){ const t=[]; for(const s of [NET.me,...NET.mates().map(m=>m.slot)]){ const m=NET.M[s],n=s===NET.me?'You':nEsc(m.name),i=copIn(C,s); const say=i?`${copPart(C,s)}${C.st?'':C.rd[s]?', <b>ready</b>':', not ready yet'}`:s===NET.me?'not in':m.away?'away from the game':!m.cop?'has an older version of the game. They can join after reloading the page':m.cop!==COP.v?'has a different version of the game. Reload both pages':'has not said yes yet'; t.push(`<tr><th scope="row"><i class="copd" style="background:${NCOL[s]}"></i>${n}</th><td>${say}</td></tr>`); } return `<div class="keys one"><table>${t.join('')}</table></div>`; }
const copHow=job=>`<div class="prose"><p>${job.d}</p>${job.how.map(h=>`<p>${h}</p>`).join('')}</div>`;
function copMenu(){ const C=COP.C,alone=!NET.live(); if(!NET.on) return {title:'Jobs with friends',money:false,sub:'Only in a room with friends.',items:[]};
  if(C&&C.st) return copIn(C)?{title:C.job.name,money:false,sub:C.S&&C.job.say?C.job.say(C):'',html:copFolk(C),items:[{t:'Say something',act(){ UI.push(copWords); }},{t:'Leave this job',d:'The others carry on without you',act(){ UI.close(); copBusy()?STORY.fail('You left the others to it'):copOut(C); }}]}
    :{title:C.job.name,money:false,sub:'They have started already.',html:copFolk(C),items:[...(C.cr.length<4&&NET.M[C.lead]&&NET.M[C.lead].cop===COP.v?[{t:'Step in and help',d:'You get a part of your own',act(){ copJoin(C); UI.close(); }}]:[]),{t:'Go and watch',act(){ const M=NET.M[C.lead]; if(M) NET.go(M); }}]};
  if(C){ const me=copIn(C),L=copLead(C),P=C.job.parts(C.cr.length),r=copRole(C),rd=!!C.rd[NET.me],n=C.cr.filter(s=>C.rd[s]).length; return {title:C.job.name,money:false,sub:me?C.cr.length<2?'Waiting for a friend to say yes.':C.cr.every(s=>C.rd[s])?'Everybody is ready. Here we go!':`${n} of ${C.cr.length} ready. It starts when all are.`:`${nEsc(copNm(C.lead))} asks for help.`,html:copFolk(C),items:me?[{t:rd?'Ready. Tap to wait a little':'I am ready',job:!rd,act(){ copReady(C,!rd); }},{t:'Your part',d:C.job.role[r][1],v:C.job.role[r][0],off:rd||P.length<2,adj(d){ if(rd) return; const i=P.indexOf(r),q=P[(i+d+P.length)%P.length]; if(L) copWant(C,NET.me,q); else copPost({t:'ro',id:C.id,r:q},C.lead); }},...(L&&n>1&&n<C.cr.length?[{t:'Start with those who are ready',act(){ for(const s of C.cr.slice()) if(!C.rd[s]){ if(s===NET.me) return; copDrop(C,s,'is not in this time'); } }}]:[]),{t:'What to do',act(){ UI.push(()=>({title:C.job.name,money:false,sub:'',html:copHow(C.job),items:[]})); }},{t:L?'Call it off':'I am out',act(){ L?copCall(C):copOut(C); }}]:[{t:'Count me in',job:true,d:`${C.job.mins}, up to ${fmtMoney(C.job.pay[1])} each`,off:C.cr.length>=4,act(){ copJoin(C); }},{t:'What to do',act(){ UI.push(()=>({title:C.job.name,money:false,sub:'',html:copHow(C.job),items:[]})); }}]}; }
  const J=COP.pg&&copJob(COP.pg); if(J){ const k=copShare(J.id); return {title:J.name,money:false,sub:`${J.mins}. Pays ${fmtMoney(round(J.pay[0]*k/5)*5)} to ${fmtMoney(round(J.pay[1]*k/5)*5)} each${k<1?', less because you have done a lot today':''}.`,html:copHow(J),onBack(){ COP.pg=null; },items:[{t:alone?'Needs a friend':'Ask the others',job:!alone,off:alone,d:alone?`Nobody else is here yet. The room code is ${NET.code}`:'They get a message, wherever they are',act(){ copAsk(J); }},{t:'Other jobs',act(){ COP.pg=null; UI.refresh(); }}]}; }
  const b=copBook(); return {title:'Jobs with friends',money:false,sub:alone?`Every job here needs a friend, and you are alone in the room. Give somebody the code ${NET.code}.`:'For two to four. Everybody is paid the same.',items:COP_JOBS.map(j=>({t:j.name,d:`${j.d}${b.b[j.id]?` Best so far: ${b.b[j.id]|0} of 100.`:''}`,act(){ COP.pg=j.id; UI.refresh(); }}))}; }
function copWords(){ const C=copMine(); return {title:'Tell the others',money:false,items:C?C.job.words.map((w,i)=>({t:w,act(){ UI.close(); if(frdMuch(COP.wr||(COP.wr=[]),5,7)){ UI.toast('Let them answer first'); return; } copPost({t:'w',id:C.id,i}); UI.bark({get x(){ return PL.x; },get y(){ return PL.y; },get z(){ return PL.z; }},w); }})):[]}; }
// the pause menu (90_ui.js): in a room only
const copPause=()=>NET.on?[{t:'Jobs with friends',d:copMine()?`${COP.C.job.name}${COP.C.st?': who does what':': the ready screen'}`:COP.C?`${copNm(COP.C.lead)}: ${COP.C.job.name}`:NET.live()?'Six jobs that take two to four':'Needs a friend in the room',act(){ COP.pg=null; UI.push(copMenu); }},...(copBusy()?[{t:'Tell the others something',act(){ UI.push(copWords); }}]:[])]:[];
GIGS.push({id:'cop',name:'Jobs with friends',where:'In a room, for two to four',pay:'$90 to $260 each',mins:'2 to 5 minutes',d:'Carry a whole house, cook for a village, row a dragon boat, look for people at sea. Jobs nobody can do alone.',ico:gigSvg('<circle cx="8" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.500"/><path d="M2.500 19.500c0-4 2.400-6.500 5.500-6.500s5.500 2.500 5.500 6.500M15 13.600c3.600-.800 6.500 1.700 6.500 5.900"/>'),col:'#c9502f',how:['Somebody asks, the others say yes on their own screens, and it starts when all are ready.','Everybody gets a part of their own, and everybody is paid the same.','You can step in after it has started, and if somebody leaves the parts are dealt again.'],why:()=>!NET.on?'Only in a room with friends':!NET.live()?'Needs a friend. You are alone in the room':null,go:copOpen});
// a button for the words on a touch screen, only while a job runs
{ const b=$h('button','copw'); b.type='button'; b.setAttribute('aria-label','Tell the others something'); b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4zM8 9.500h8M8 12.500h5"/></svg>'; b.addEventListener('pointerdown',e=>{ e.preventDefault(); if(copBusy()&&GAME.state==='play') UI.menu(copWords); }); b.addEventListener('touchend',e=>{ if(e.cancelable) e.preventDefault(); }); el('touch').append(b);
  const s=$h('style'); s.textContent=`#touch .copw{display:none;width:48px;height:48px;right:10px;top:260px}.copon #touch .copw{display:grid}@media(max-height:480px){#touch .copw{top:62px;right:66px}}.copd{display:inline-block;width:.7em;height:.7em;border-radius:50%;margin-right:.45em}#copc{position:relative;width:100%;margin:.2em 0 .5em}#copc canvas{display:block;width:100%;background:#cfe3df;border-radius:4px;touch-action:none}.copk{display:flex;gap:.5em;flex-wrap:wrap;margin:.2em 0 .6em}.copk>div{flex:1 1 7.5em;background:#fffaf0;color:#10262a;border-radius:4px;padding:.5em .6em;font-weight:600}.copk svg{width:3.6em;height:4.6em;display:block;margin:0 auto .2em}.copk .ok{opacity:.45}`; document.head.append(s);
  const o=copTick; copTick=dt=>{ o(dt); setC(document.body,'copon',copBusy()); }; }
