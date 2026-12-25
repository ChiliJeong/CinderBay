// ============================================================ looking after the saved game: one tab at a time, a spare copy, and a file to take along
// In the browser's storage, for the solo game (SAVE.key is 'cinder-bay-1') and the one with friends ('cinder-bay-mp-1'):
//   <key>             the save, as SAVE.data makes it, and with it: tab, the page that wrote it (NTAB) · n, which goes up by one with every save · at, the time of day
//   <key>-ok          the same text again, written after it. When the browser or the computer stops half way through one of them, the other is whole
//   cinder-bay-1-old  games that were set aside: {new, new2, new3: before "New game", file, file2, file3: before a file was loaded, tab: from an older version in another tab}
//   cinder-bay-own    whose turn it is to play the solo game: "<number> <NTAB>" (or - for the tab, when it has gone back to the
//                     title or was closed). Whoever starts to play takes the next number, and the highest one has the game
// So nothing is ever locked. A tab that crashed, was closed or sleeps on a phone holds nothing back: the next one simply takes the next number, and the old one sees
// that when it wakes, before it can save. Tabs tell each other at once (BroadcastChannel, else storage events, else a look every second and a half and before each
// save), and the tab that has to stop saves first and sends its save along. An older version of the game knows nothing of this: see TABS.clash.
// The game with friends keeps its own rule (SAVE.ours in 70_story.js), because its save also holds money that is on its way.
const svK='cinder-bay-1', svOwn='cinder-bay-own', svOldK='cinder-bay-1-old', svOut={};
const svGet=k=>{ try{ return localStorage.getItem(k); }catch(_){ return null; } }, svSet=(k,s)=>{ try{ localStorage.setItem(k,s); return true; }catch(_){ return false; } }, svCut=k=>{ try{ localStorage.removeItem(k); }catch(_){ } };
const svNum=Number.isFinite, svObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o), svHas=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const svOk=s=>svObj(s)&&s.v===1&&svNum(s.cash)&&svNum(s.x)&&svNum(s.z)&&svObj(s.done)&&Array.isArray(s.own);
// what is missing or broken beside that is given its usual value, so that one bad number can't stop the game from loading
function svFix(s){ const L=(a,d)=>Array.isArray(a)&&a.length===4&&a.every(v=>svNum(v)&&v>=0)?a:d; s.own=[true,!!s.own[1],!!s.own[2],!!s.own[3]]; s.mag=L(s.mag,[0,12,32,6]); s.ammo=L(s.ammo,[0,0,0,0]); if(!(Number.isInteger(s.wep)&&s.own[s.wep])) s.wep=0; if(!(Number.isInteger(s.outfit)&&OUTFITS[s.outfit])) s.outfit=0;
  if(!svNum(s.hp)) s.hp=100; if(!svNum(s.yaw)) s.yaw=0; s.hour=svNum(s.hour)?((s.hour%24)+24)%24:12; if(!(svNum(s.day)&&s.day>=1)) s.day=1; for(const k of ['got','wish','best','stat']) if(!svObj(s[k])) s[k]={};
  const r=s.ride; if(r&&!(Array.isArray(r)&&typeof r[0]==='string'&&svHas(VEH,r[0])&&Array.isArray(r[1])&&r[1].length===3&&r[1].every(svNum))) s.ride=null; return s; }
function svParse(t){ if(!t) return null; let s=null; try{ s=JSON.parse(t); }catch(_){ return null; } return svOk(s)?svFix(s):null; }

const svClk=s=>s.day*24+s.hour;
// ---- SAVE.read: the save, else the spare, else what this page remembers. S.hurt[key] says when the save itself was no good: 'spare', 'lost' or 'over'
function svRead(S){ const k=S.key,t=svGet(k),b=S.bad[k],m=S.mem; if(b&&b.t===t&&m) return JSON.parse(JSON.stringify(m)); let s=svParse(t); S.hurt[k]=null; if(s&&s.tab) return s;
  const u=svParse(svGet(k+'-ok')); if(s){ if(k===svK&&u&&u.tab&&svClk(u)>svClk(s)){ S.hurt[k]='over'; return u; } return s; }   /* written by an older version of the game, which has no spare: in a tab that was closed later than this one, with less in it */
  s=u&&!(m&&m.n>u.n)?u:m&&JSON.parse(JSON.stringify(m)); if(t||u) S.hurt[k]=s?'spare':'lost'; return s||null; }
// ---- SAVE.write
const svCan=()=>GAME.state!=='title'&&GAME.state!=='boot'&&!STORY.cur&&!PL.dead&&!!PL.look;
// the game as it is now, as text and as an object; null when something in it is not a number any more: the last good save is worth more than that one
function svMake(S){ const d=S.data(); d.tab=NTAB; d.n=svNext(S.key); d.at=Date.now(); const s=JSON.stringify(d),m=JSON.parse(s); if(svOk(m)) return [s,m]; if(!svOut.odd) console.error('not saved: something in the game is not a number any more'); svOut.odd=true; return null; }
function svWrite(S){ if(!svCan()) return false;
  if(S.key===svK){ if(!TABS.may()) return false; }
  else if(!S.mine&&!S.ours()){ if(nNow()-(S.told??-999)>120){ S.told=nNow(); UI.toast('This game is open in a newer tab, and only that one is saved. To play here, close it, go to the title and join again.',9000); } return false; }
  const q=svMake(S); if(!q) return false;
  // the first save of a new game: the old one is set aside before it is written over. If it doesn't fit (it did when the new game began), it stays where it is, and the new one is only remembered
  if(TABS.first&&S.key===svK){ const o=TABS.first===true?svRead(S):null; TABS.first=false; if(!TABS.owe&&svWorth(o)) TABS.owe=o; }
  if(TABS.owe&&S.key===svK){ if(!svAsideAll('new',TABS.owe)){ if(!S.bad[svK]) UI.toast('This new game isn’t saved: your browser has no room for it beside your old one. You can save it to a file in Settings.',9000); S.mem=q[1]; S.bad[svK]={t:svGet(svK)}; return false; } TABS.owe=null; }
  svPut(S,...q); return true; }
const svN={}, svNext=k=>svN[k]=(svN[k]||0)+1, svSaw=(k,s)=>{ if(s&&s.n>(svN[k]||0)) svN[k]=s.n; return s; };
// the text first, then its copy. A browser that is full gives up the copy before the save
function svPut(S,s,m){ const k=S.key,c=k+'-ok'; S.mem=m; let ok=svSet(k,s); if(!ok&&svGet(c)!==null){ svCut(c); ok=svSet(k,s); } if(k===svK) TABS.seen=ok?s:svGet(k); S.bad[k]=ok?null:{t:svGet(k)}; if(ok&&!svSet(c,s)) svCut(c); if(ok) S.hurt[k]=null; return ok; }

// ---- games set aside
const svWorth=s=>!!s&&(Object.keys(s.done).length>0||Object.keys(s.got).length>0||s.day>1||s.stat.earned>0);
function svOld(){ let o=null; try{ o=JSON.parse(svGet(svOldK)||'null'); }catch(_){ } const L=[]; if(svObj(o)) for(const k in o){ const m=/^(new|file|tab)[23]?$/.exec(k); if(m&&svObj(o[k])&&svOk(o[k].s)) L.push({k:m[1],at:svNum(o[k].at)?o[k].at:0,s:svFix(o[k].s)}); } return L.sort((a,b)=>b.at-a.at); }
function svKeep(L){ if(!L.length){ svCut(svOldK); return true; } const c={}; return svSet(svOldK,JSON.stringify(Object.fromEntries(L.sort((a,b)=>b.at-a.at).map(q=>{ const n=c[q.k]=(c[q.k]||0)+1; return [q.k+(n>1?n:''),{at:q.at,s:q.s}]; })))); }
// The game that is set aside now is always kept. Of the ones before it, of the same kind, the biggest two stay (more jobs, else more money), so a small game never pushes out a big one.
// out: the one that is being gone back to, which needn't be kept any more
const svSize=s=>MISSIONS.filter(m=>s.done[m.id]).length*1e13+max(s.cash,svNum(s.stat.earned)?s.stat.earned:0), svSame=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function svAside(k,s,out){ const L=svOld().filter(q=>!svSame(q.s,s)&&!(out&&svSame(q.s,out))),was=L.filter(q=>q.k===k).sort((a,b)=>svSize(b.s)-svSize(a.s)).slice(0,k==='tab'?0:2); return svKeep([{k,at:Date.now(),s},...L.filter(q=>q.k!==k),...was]); }
// the same, and in a browser that is full the spare copy makes room
function svAsideAll(k,s,out){ if(svAside(k,s,out)) return true; const c=svGet(svK+'-ok'); if(c===null) return false; svCut(svK+'-ok'); if(svAside(k,s,out)) return true; svSet(svK+'-ok',c); return false; }
// is there room for that? Tried out, and put back as it was
const svShot=()=>[svK,svK+'-ok',svOldK].map(k=>[k,svGet(k)]), svUndo=L=>{ for(const [k,v] of L) if(v===null||(svGet(k)||'').length>v.length) svCut(k); for(const [k,v] of L) if(v!==null&&svGet(k)!==v) svSet(k,v); };
function svRoom(s){ const L=svShot(),ok=svAsideAll('new',s); svUndo(L); return ok; }

// ---- whose turn it is
const TABS={no:0,hi:0,t0:-99,n0:0,askAt:0,mine:false,seen:null,first:false,owe:null,far:null,got:null,out:null,busy:false,ch:null,
  // first: a new game that has not been saved yet ('sure': the old one needn't be kept) · owe: the old game, when there was no room to set it aside
  // far: {id}, another tab that plays the solo game now · got: the save it sent when it stopped · out: this tab has to stop: {id, closed: the other one has gone too, fork: a save to choose}
  own(){ const m=/^(\d{1,12}) (\w{1,12}|-)$/.exec(svGet(svOwn)||''); return m?{no:+m[1],id:m[2]}:null; },
  on(){ return GAME.state!=='title'&&GAME.state!=='boot'&&!NET.mp; },
  lost(){ const o=this.own(); return !!o&&o.id!==NTAB&&(o.no>this.no||o.no===this.no&&o.id!=='-'&&o.id>NTAB); },
  say(m){ if(!this.ch) return; try{ this.ch.postMessage({...m,id:NTAB}); }catch(_){ } },
  // from now on the game is played here
  claim(){ const o=this.own(); this.no=max(o?o.no:0,this.no,this.hi)+1; this.mine=true; this.hide(); svSet(svOwn,`${this.no} ${NTAB}`); this.say({k:'take',no:this.no}); this.far=null; },
  // done playing: the next one needn't wait for an answer
  quit(){ const o=this.own(); if(o&&o.id===NTAB) svSet(svOwn,`${o.no} -`); this.say({k:'gone'}); },
  // is there, or may there be, a tab that has to be asked first?
  busyTab(){ return !!this.ch&&this.other(); }, other(){ const o=this.own(); return !!this.far||!!o&&o.id!==NTAB&&o.id!=='-'; },
  // may this tab save? (a tab that plays without having asked, or finds its number gone with the rest of the storage, asks now)
  may(){ if(this.out) return false; if(!this.mine) this.claim(); else if(this.lost()){ this.stop(); setTimeout(()=>this.show(),0); return false; } else { const o=this.own(); if(!o||o.no<this.no||o.no===this.no&&o.id!==NTAB&&o.id!=='-') svSet(svOwn,`${this.no} ${NTAB}`); } return !this.clash(); },
  // our turn is over. What is newer here than in the save goes to the tab that plays now
  stop(o={},kept=false){ this.mine=false; this.got=null; const u=this.out={id:(this.own()||{}).id,...o}; if(u.fork) return; const q=!kept&&svCan()&&svMake(SAVE),s=q?q[1]:SAVE.mem; this.say({k:'bye',to:u.id,s:s&&s.n===svN[svK]?JSON.stringify(s):null}); },
  // Another save than ours, although it is our turn. One of the new tabs, a moment late: ours goes over it. Or a tab with an older version of the game, that writes
  // whenever it likes. When that is behind us it is only an old tab being closed. When it is ahead somebody has played on there: whoever is looking at this page
  // plays here, and that one is set aside; and if nobody is looking, it stays, ours is set aside, and the player chooses when they are back
  clash(){ const t=svGet(svK); if(t===null||t===this.seen) return false; const f=svParse(t); if(!f||f.tab||svClk(f)<GAME.day*24+GAME.hour+.02){ return false; }
    if(!document.hidden){ svAside('tab',f); return false; } const m=SAVE.mem; if(m) svAside('tab',m); this.stop({fork:f}); return true; },
  // look round: after a message, on waking up, and now and then. (What a tab says while it is being closed doesn't always arrive, but its "-" does: off)
  look(){ if(GAME.state==='boot') return; if(this.out){ const o=this.own(),c=!!o&&o.id==='-',u=this.out; if(!u.fork&&c!==!!u.off){ u.off=u.closed=c; if(c) this.far=null; this.redraw(); } if(this.on()) this.show(); if(!document.hidden&&nNow()-this.askAt>8) this.ask(); return; } if(!this.on()||!this.mine) return; if(this.lost()) this.stop(); else if(svGet(svK)!==this.seen) SAVE.write(); if(this.out) this.show(); },
  // the other tabs. Everything in m was sent by this game, but maybe by another version of it
  hear(m){ if(!svObj(m)||typeof m.id!=='string'||m.id===NTAB) return; const no=svNum(m.no)?m.no:0,me=this.on()&&this.mine; this.hi=max(this.hi,min(no,1e11));
    if(m.k==='who'){ if(me) this.here(); }
    else if(m.k==='here'){ this.heard=true; this.far={id:m.id}; if(m.s) this.keep(m); if(this.out){ this.out.id=m.id; this.out.closed=false; } }
    else if(m.k==='take'){ this.heard=true; if(me){ if(no>this.no||no===this.no&&m.id>NTAB){ const w=SAVE.write(); if(!this.out) this.stop({id:m.id},w); this.show(); } else this.say({k:'mine',no:this.no}); } this.far={id:m.id}; if(this.out){ this.out.id=m.id; this.out.closed=false; } }
    else if(m.k==='mine'){ if(me&&no>=this.no) this.claim(); }
    else if(m.k==='bye'){ if(m.to!==NTAB) return; this.keep(m); if(this.far&&this.far.id===m.id) this.far=null; if(this.go) this.go();
      // it was slow to answer, and what it had is newer than what we have started with a moment ago: start again with that. Too late for that: it is set aside
      else if(me&&this.got&&this.got.n>this.n0){ if(nNow()-this.t0<12&&svN[svK]===this.n0) svPlay(this.got); else if(svWorth(this.got)&&nNow()-this.t0<600&&svAside('tab',this.got)){ this.got=null; UI.toast('The other tab had played on a little longer. That game is in Settings, under Earlier games.',9000); } } }
    else if(m.k==='gone'){ if(this.far&&this.far.id===m.id) this.far=null; if(this.out&&this.out.id===m.id) this.out.closed=true; if(this.go&&!this.far) this.go(); }
    this.redraw(); },
  // storage that doesn't work can't show the others our save, so it goes along
  here(){ this.say({k:'here',no:this.no,s:(SAVE.bad[svK]||svGet(svK)===null)&&SAVE.mem&&!NET.mp?JSON.stringify(SAVE.mem):null}); },
  keep(m){ const s=typeof m.s==='string'&&m.s.length<2e6?svParse(m.s):null; if(s&&!(this.got&&this.got.n>s.n)){ this.got=s; if(!this.on()&&!NET.mp&&svGet(svK)===null) SAVE.mem=s; } },
  // the newest save there is: in the storage, or sent by the tab that stopped (what it wrote can be a moment on its way)
  best(){ const s=SAVE.solo(),g=this.got; return g&&(!s||g.n>(s.n||0))?g:s; },
  // ask the other tab to save and stop, wait for its answer, but not for long: it may have crashed, or be asleep (one that has just been heard gets a little longer).
  // The menus go on working meanwhile: who has gone to another one, or to a room, doesn't want this any more
  hand(f){ if(this.busy||NET.mp||NET.st) return; if(!this.busyTab()){ f(); return; } this.busy=true; const at=UI.top; this.goT=setTimeout(()=>this.go&&this.go(),this.far?3000:1000); this.go=()=>{ this.drop(); this.far=null; if(UI.top===at&&!NET.mp&&!NET.st) f(); else this.redraw(); }; const o=this.own(); this.say({k:'take',no:max(o?o.no:0,this.no,this.hi)+1}); UI.refresh(); },
  drop(){ clearTimeout(this.goT); this.go=null; this.busy=false; },
  // ---- the screen of a tab that has stopped
  show(){ if(!this.out||!this.on()||GAME.state==='away') return; this.was={st:GAME.state,stack:UI.stack,modal:UI.modal}; try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(_){ } INP.fire=INP.aim=false; INP.k={}; GAME.state='away'; UI.modal=true; this.$.hidden=false; UI.stack=[{fn:svAway,root:this.$.querySelector('nav'),sel:0}]; UI.draw(true); this.ask(); },
  hide(){ this.out=null; this.was=null; if(this.$) this.$.hidden=true; },
  // is the other tab still there?
  ask(){ if(!this.ch||this.out&&this.out.fork) return; const o=this.out; this.heard=false; this.askAt=nNow(); this.say({k:'who'}); clearTimeout(this.askT); this.askT=setTimeout(()=>{ if(!this.heard&&!this.busy){ this.far=null; if(o) o.closed=true; } this.redraw(); },700); },
  // draw again what this could change: the title, or the screen above
  redraw(){ if(this.busy) return; if(GAME.state==='title'&&UI.top&&UI.top.fn===titleMenu||this.out&&GAME.state==='away') UI.refresh(); },
  // "Play here instead": the newest save. If the other tab has saved nothing since, that is the game that is still here, just as it was left
  back(){ this.hand(()=>{ const t=svGet(svK),w=this.was; if(this.got||t!==null&&t!==this.seen||!w||GAME.state!=='away'){ svPlay(this.best()); return; } this.claim(); GAME.state=w.st; UI.stack=w.stack; UI.modal=w.modal; INP.hit={}; if(w.st!=='play'&&w.st!=='map') UI.draw(true); SAVE.write(); }); },
  // from two games to one: the save of the older version, or the game that is still here. The other one has been set aside, or is now
  pick(there){ const f=this.out.fork; this.out.fork=null; if(there){ svPlay(f); return; } svAside('tab',f); const w=this.was; this.claim(); this.seen=svGet(svK); GAME.state=w.st; UI.stack=w.stack; UI.modal=w.modal; INP.hit={}; if(w.st!=='play'&&w.st!=='map') UI.draw(true); SAVE.write(); },
  // the line under Continue on the title
  note(){ const h=SAVE.hurt[svK]; return this.busy?'One moment':this.far?'You are playing in another tab. That one stops, and you go on here':h==='spare'?'Your last save was damaged. This is the spare copy':h==='over'?'A tab with an older version saved over your game. This is the spare copy':h==='lost'?'Your saved game is damaged and can’t be read. This starts a new one':''; } };
const svSum=s=>`${MISSIONS.filter(m=>s.done[m.id]).length} of ${MISSIONS.length} jobs, ${fmtMoney(s.cash)}, day ${s.day}`;
function svAway(){ const o=TABS.out||{},f=o.fork,T=(h,p)=>{ setT(TABS.$.querySelector('h2'),h); setT(TABS.$.querySelector('p'),p); };
  if(f){ T('Two games','You have played on in a tab with an older version of the game. Close that tab first. Then choose which game to go on with. The other one is kept in Settings, under Earlier games.'); return {title:'',items:[{t:'The game from the other tab',d:svSum(f),act(){ TABS.pick(true); }},{t:'The game from this tab',d:`${MISSIONS.filter(m=>STORY.done[m.id]).length} of ${MISSIONS.length} jobs, ${fmtMoney(PL.cash)}, day ${GAME.day}`,act(){ TABS.pick(false); }}]}; }
  const job=STORY.cur?'Your game is saved, but not the job you were in the middle of here.':'';   /* a job is only saved when it is done */
  if(o.closed) T('Welcome back','You played on in another tab, and that one has stopped now. '+(job||'Your game is saved.')); else T('You are playing in another tab','Your game runs in one tab at a time, so this one has stopped. '+(job||'Nothing is lost.'));
  return {title:'',items:[{t:TABS.busy?'One moment':o.closed?'Play here':'Play here instead',act(){ TABS.back(); }}]}; }
{ const e=TABS.$=$h('div'); e.id='taken'; e.hidden=true; e.setAttribute('role','alertdialog'); e.setAttribute('aria-labelledby','takenh'); e.innerHTML='<section><h2 id="takenh"></h2><p></p><nav></nav></section>'; document.body.appendChild(e);
  e.addEventListener('click',q=>{ const b=q.target.closest('[data-i]'); if(b&&GAME.state==='away'){ UI.top.sel=+b.dataset.i; UI.choose(); } });
  const s=$h('style'); s.textContent=`#taken{position:fixed;inset:0;z-index:8;display:flex;overflow:auto;padding:clamp(18px,5vmin,64px);background:#17343a;background:linear-gradient(160deg,#1c4a4d,#10262a 70%);color:var(--bone)}
#taken section{margin:auto;width:min(34rem,100%)}#taken h2{font:900 clamp(2.6rem,9vmin,4.6rem)/.95 var(--disp);color:var(--sulfur);text-wrap:balance}#taken p{margin:.8em 0 1.3em;font-size:1.3rem;font-weight:600;text-wrap:pretty}
#taken nav{display:grid;gap:12px}#taken .row{min-height:58px;padding:10px 22px;border:0;background:var(--bone);color:var(--ink)}#taken .row .t{font:800 1.6rem/1.1 var(--disp)}#taken .row .d{font-size:1.1rem}#taken .row.sel{background:var(--ember);color:#fff}#taken .row.sel .d{color:#fff}`; document.head.appendChild(s);
  const mix=RADIO.mix; RADIO.mix=function(t){ if(GAME.state==='away') AUD.musG.gain.setTargetAtTime(0,t,.1); else mix.call(this,t); };   // two tabs, one radio
  const back=UI.back; UI.back=function(){ if(GAME.state!=='away') back.call(this); };          // there is nothing behind this screen to go back to
  try{ if(typeof BroadcastChannel==='function'){ TABS.ch=new BroadcastChannel('cinder-bay'); TABS.ch.onmessage=e=>TABS.hear(e.data); } }catch(_){ TABS.ch=null; }
  const see=()=>{ if(GAME.state==='boot') return; TABS.look(); if(TABS.out||GAME.state==='title') TABS.ask(); };
  addEventListener('storage',e=>{ if(e.key===null||e.key===svOwn||e.key===svK) TABS.look(); }); addEventListener('focus',see); addEventListener('pageshow',e=>{ if(e.persisted){ see(); if(TABS.on()&&TABS.mine){ svSet(svOwn,`${TABS.no} ${NTAB}`); TABS.here(); } } });
  // A page that is hidden may never be seen again (a phone puts it to sleep, then throws it away), so it saves now, whatever is open on the screen
  const keep=()=>{ if(GAME.state!=='boot') SAVE.write(); }; document.addEventListener('visibilitychange',()=>{ if(document.hidden) keep(); else see(); }); document.addEventListener('freeze',keep); canvas.addEventListener('webglcontextlost',keep);
  addEventListener('pagehide',()=>{ if(TABS.on()&&TABS.mine){ keep(); TABS.quit(); } }); setInterval(()=>TABS.look(),1500); }

// ---- every way into the game and out of it comes by here
let svPlay;   // play a save as it is, with nobody to wait for. If it can't be loaded: undo, back to the title, and say so
{ const go=play,end=toTitle; const tell=(k,h)=>{ if(h) UI.toast(h==='over'?'A tab with an older version of the game saved over yours, so this is the spare copy. Close that tab.':h==='spare'?'Your last save was damaged, so this is the spare copy.':'Your saved game was damaged and can’t be read. This is a new one.',9000); SAVE.hurt[k]=null; };
  svPlay=(s,sure,undo)=>{ if(NET.mp) return false; const h=SAVE.hurt[svK]; TABS.claim(); { const a=svParse(svGet(svK)),b=a&&!a.tab&&svParse(svGet(svK+'-ok')); if(b&&b.tab){ const o=s&&s.n===b.n?a:b; if(svWorth(o)) svAside('tab',o); } } TABS.got=null; TABS.seen=svGet(svK); svSaw(svK,SAVE.solo()); svSaw(svK,s); TABS.first=!s&&(sure?'sure':true); TABS.t0=s?nNow():-99; TABS.n0=svN[svK]||0;
    try{ go(s); }catch(e){ console.error('this save does not load',e); GAME.state='title'; TABS.quit(); toTitle(); if(undo) undo(); const L=svOld(); svSay('This game can’t be loaded',`Something in it is damaged. ${undo?'Your own game is still as it was.':L.length?'You can go back to an earlier one, or start a new game.':'You can start a new one.'}`,!undo&&L.length?[{t:'Earlier games',d:'Games that were set aside',act(){ UI.push(svOldMenu); }}]:[]); return false; }
    tell(svK,h); return true; };
  const full=()=>svSay('No room to keep your old game','Your browser has no room for a new game beside it. You can save your game to a file first.',[{t:'Save my game to a file',act:svSaveFile},{t:'Start a new game anyway',d:'The game you have now is lost',act(){ play(null,false,true); }}]);
  // sure: a new game, even if the old one can't be kept
  play=(s,mp,sure)=>{ if(mp){ const h=SAVE.hurt[SAVE.key]; svSaw(SAVE.key,s); go(s,mp); tell(SAVE.key,h); return; } if(!s&&!sure){ const o=TABS.best(); if(svWorth(o)&&!svRoom(o)){ full(); return; } } if(TABS.busyTab()) TABS.hand(()=>svPlay(s?TABS.best()||s:s,sure)); else svPlay(s,sure); };
  toTitle=()=>{ const on=TABS.on()&&TABS.mine; end(); TABS.hide(); TABS.mine=false; TABS.first=false; if(on) TABS.quit(); TABS.ask(); }; }

// ============================================================ a save in a file, to carry to another device
// The solo game only. The one with friends holds money and a bank book that other games know by name: two copies of it would be the same money twice.
// What is loaded comes from anywhere, so nothing of it is used as it is: only what the game knows is copied, number by number, and every word is stripped of what
// could mean something in a page (it can end up in one: the name of a jar, a colour, a line in a list)
const SVF={max:1e6,nodes:40000,num:['air','bought','busts','drift','drove','earned','evaded','fares','fits','hawker','heli','hits','jacked','jobs','maxHeat','outs','parcels','pcase','pwall','ran','rides','shots','smash','washes'],obj:['app','her','crf','mkt','qua','hal','hwk','chp','cop','sea','stl','flk']};
const svWord=s=>s.slice(0,12000).replace(/[\p{C}]/gu,' ').replace(/</g,'‹').replace(/>/g,'›').replace(/["`]/g,'”').replace(/&(?=[#\w])/g,'＆').replace(/(url|image|image-set|expression|javascript)\s*(?=[(:])/gi,'');
function svTidy(v,c,d=0){ if(++c.n>SVF.nodes||d>9) throw new Error('big'); if(typeof v==='number') return svNum(v)?clamp(v,-1e12,1e12):0; if(typeof v==='boolean') return v; if(typeof v==='string') return svWord(v); if(Array.isArray(v)) return v.map(q=>svTidy(q,c,d+1)); if(!svObj(v)) return null;
  const o={}; for(const k of Object.keys(v)) if(/^[^<>"'`&\\\p{C}]{1,80}$/u.test(k)&&!(k in Object.prototype)&&k!=='prototype') o[k]=svTidy(v[k],c,d+1); return o; }
// the text of a file -> {s: a save that is safe to play, made} or {why}
function svFile(t){ let o; try{ o=JSON.parse(String(t).replace(/^\uFEFF/,'')); }catch(_){ return {why:/^\s*\{\s*"game"\s*:\s*"Cinder Bay"/.test(t)?'The end of this file is missing, or it was damaged on the way. Save it again on the other device.':'This is not a saved game from Cinder Bay.'}; }
  if(!svObj(o)||o.game!=='Cinder Bay'||!svHas(o,'save')) return {why:'This is not a saved game from Cinder Bay.'}; if(o.file!==1||svObj(o.save)&&svNum(o.save.v)&&o.save.v>1) return {why:'This file comes from a newer version of the game. Reload this page, then try again.'};
  const q=o.save,bad={why:'This saved game is damaged, so it can’t be loaded.'}; if(!svOk(q)) return bad;
  const some=(m,ok,f)=>{ const r={}; if(svObj(m)) for(const k of Object.keys(m)) if(m[k]&&ok(k)&&f(m[k])) r[k]=f(m[k]); return r; }, yes=()=>true, wf=q.outfit|0, n4=(a,L)=>Array.isArray(a)&&a.length===4?a.map((v,i)=>svNum(v)?clamp(floor(v),0,L[i]):0):null; let stat; try{ stat=svTidy(svObj(q.stat)?q.stat:{},{n:0}); }catch(_){ return bad; }
  for(const k of SVF.num) if(svHas(stat,k)&&!(typeof stat[k]==='number'&&stat[k]>=0)) delete stat[k]; for(const k of SVF.obj) if(svHas(stat,k)&&!svObj(stat[k])) delete stat[k]; if(stat.app) for(const k of Object.keys(stat.app)) if(!svObj(stat.app[k])) delete stat.app[k];
  const s={v:1,done:some(q.done,k=>MISSIONS.some(m=>m.id===k),yes),got:some(q.got,k=>/^\d+$/.test(k)&&+k<FL.length,()=>1),wish:some(q.wish,k=>WISH.some(w=>w[0]===k),yes),best:some(q.best,k=>TRIALS.some(m=>m.id===k),v=>svNum(v)&&v>=1&&v<1e5?v:0),
    cash:clamp(round(q.cash),0,1e9),hp:svNum(q.hp)?clamp(q.hp,1,100):100,own:q.own,mag:n4(q.mag,WEP.map(w=>w.mag||0)),ammo:n4(q.ammo,[0,999,999,999]),wep:q.wep,outfit:wf>=0&&OUTFITS[wf]&&(!OUTFITS[wf].mall||(stat.fits|0)>>wf&1)?wf:0,hour:q.hour,day:svNum(q.day)?clamp(floor(q.day),1,1e6):1,x:clamp(q.x,-HALF+20,HALF-20),z:clamp(q.z,ZMIN+20,HALF-20),yaw:svNum(q.yaw)?q.yaw%TAU:0,ride:null,stat};
  { const r=q.ride; if(Array.isArray(r)&&typeof r[0]==='string'&&svHas(VEH,r[0])&&!VEH[r[0]].boat&&Array.isArray(r[1])) s.ride=[r[0],[0,1,2].map(i=>svNum(r[1][i])?clamp(r[1][i],0,1):.5),r[2]>1?min(r[2],1.12):0,r[3]?1:0,svNum(r[4])?clamp(r[4],.3,1):1]; }
  // a place in the middle of a house (the file may be from a version where it stood elsewhere) becomes the pavement in front of it
  let in_=false; COL.each(s.x-.3,s.z-.3,s.x+.3,s.z+.3,b=>{ if(!b.gone&&b.r===undefined&&circObb(s.x,s.z,.2,b.x,b.z,b.hx,b.hz,b.c,b.s)) in_=true; }); if(in_){ const e=nearestEdge(s.x,s.z,k=>!k.br&&k.kind>0); if(e){ const p=edgePt(e,clamp(nearestEdge.s,e.sa+1,e.sb-1),e.hw+e.sw*.55); s.x=p[0]; s.z=p[1]; } }
  const at=typeof o.made==='string'?Date.parse(o.made):NaN; return {s:svFix(s),at:svNum(at)?at:0}; }

const svDay=at=>at?new Date(at).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}):'';
const svSay=(title,sub,items=[])=>UI.push(()=>({title,sub,money:false,items}));
// ---- out
function svSaveFile(){ if(TABS.on()) SAVE.write(); const s=SAVE.solo(); if(!s){ svSay('Nothing to save yet','Finish the first job, then there is a game to keep.'); return; } const {tab,n,at,...q}=s,d=new Date(),p=v=>String(v).padStart(2,'0'),name=`cinder-bay-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`,text=JSON.stringify({game:'Cinder Bay',file:1,made:d.toISOString(),save:q});
  let f=null; try{ const b=new Blob([text],{type:'application/json'}),u=URL.createObjectURL(b),a=$h('a'); a.href=u; a.download=name; a.style.display='none'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); f=new File([b],name,{type:'application/json'}); }catch(_){ if(!f){ svSay('That didn’t work','This browser doesn’t let a page save a file. Try another browser.'); return; } }
  let send=false; try{ send=INP.touch&&!!navigator.canShare&&navigator.canShare({files:[f]}); }catch(_){ }
  svSay('Saved to a file',`Look for ${name} in your downloads. On the other device, open Settings and choose “Load from a file”.${STORY.cur?' The job you are doing now is not in it.':''}`,send?[{t:'Send it to somebody, or to yourself',act(){ navigator.share({files:[f],title:'Cinder Bay'}).catch(()=>{}); }}]:[]); }
// ---- in
function svPickFile(){ const a=navigator.userActivation; if(a&&!a.isActive){ svSay('Use a key or a tap','Your browser only opens files for a click, a tap or a key, not for a controller.'); return; } const i=$h('input'); i.type='file'; i.accept='.json,application/json,text/plain'; i.style.display='none'; document.body.appendChild(i);
  i.addEventListener('cancel',()=>i.remove()); i.addEventListener('change',()=>{ const f=i.files&&i.files[0]; i.remove(); if(!f) return; if(f.size>SVF.max){ svNo('This file is far too big to be a saved game.'); return; } const r=new FileReader(); r.onload=()=>svGot(String(r.result)); r.onerror=()=>svNo('The file could not be read.'); r.readAsText(f); }); i.click(); }
const svNo=w=>{ if(UI.stack.length) svSay('That file can’t be used',`${w} Your own game is still as it was.`); };
function svGot(t){ if(!UI.stack.length||GAME.state==='away') return; const q=svFile(t); if(q.why){ svNo(q.why); return; } svAsk(q.s,'file',`The file${q.at?` is from ${svDay(q.at)}`:' has no date'}.`); }
// is that what you want? The two games side by side; the one that has to go is set aside
function svAsk(s,k,sub){ if(TABS.on()) SAVE.write(); const c=SAVE.solo(),J=q=>MISSIONS.filter(m=>q.done[m.id]).length,row=(n,f)=>`<tr><th scope="row">${n}</th>${c?`<td>${f(c)}</td>`:''}<td>${f(s)}</td></tr>`;
  UI.push(()=>({title:c?'Replace your game?':'Load this game?',money:false,sub:`${sub} ${c?`Your game here is set aside: you can get it back in Settings, under Earlier games.${STORY.cur&&TABS.on()?' The job you are doing now is lost.':''}`:''}`,
    html:`<div class="keys one"><table><tr><th></th>${c?'<td>Now</td>':''}<td>${k==='file'?'File':'Earlier'}</td></tr>${row('Story jobs',J)}${row('Money',q=>fmtMoney(q.cash))}${row('Day',q=>q.day)}${row('Glass floats',q=>Object.keys(q.got).length)}</table></div>`,
    items:[{t:c?'Keep the game I have':'Not now',back:true,act(){ UI.back(); }},{t:TABS.busy?'One moment':c?'Replace it':'Load it',act(){ svSwap(s,k); }}]})); }
function svSwap(s,k,sure){ if(TABS.busy) return; if(TABS.on()) SAVE.write(); TABS.hand(()=>svSwap2(s,k,sure)); }
function svSwap2(s,k,sure){ const old=svGet(svOldK),c=TABS.best(); if(c&&!sure&&!svAsideAll(k,c,s)){ svSay('No room to keep your old game','The browser’s storage is full. You can save your game to a file first.',[{t:'Save my game to a file',act:svSaveFile},{t:'Replace it anyway',d:'The game you have now is lost',act(){ svSwap(s,k,true); }}]); return; }
  if(TABS.on()) toTitle(); const L=svShot(),m=SAVE.mem,b=SAVE.bad[svK]; L[2][1]=old; svSaw(svK,c); TABS.claim(); const q={...s,tab:NTAB,n:svNext(svK),at:Date.now()}; svPut(SAVE,JSON.stringify(q),q); if(svPlay(JSON.parse(JSON.stringify(q)),false,()=>{ svUndo(L); SAVE.mem=m; SAVE.bad[svK]=b; })) UI.toast(k==='file'?'Your game is loaded':'Here you are again'); }
function svOldMenu(){ const L=svOld(),W={new:'From before you started a new game',file:'From before you loaded a file',tab:'From another tab'}; return {title:'Earlier games',money:false,sub:L.length?`Go back to one of these, and the game you have now is set aside in its place.${L.length>2?' If there are many, the newest and the biggest two stay.':''}`:'There are none any more.',items:L.map(q=>({t:svSum(q.s),d:`${W[q.k]}${q.at?', '+svDay(q.at):''}`,act(){ svAsk(q.s,q.k,'You go back to an earlier game.'); }}))}; }
// ---- in Settings
{ const m=setMenu; setMenu=()=>{ const q=m(),away=NET.mp; q.items.push(...(away?[{t:'Save to a file, load from a file',d:'For your solo game. Leave the room first',off:true}]:[{t:'Save to a file',d:'To keep your solo game, or move it to another device',act:svSaveFile},{t:'Load from a file',d:'A game you saved before, here or elsewhere',act:svPickFile},...(svOld().length?[{t:'Earlier games',d:'Games that were set aside',act(){ UI.push(svOldMenu); }}]:[])])); return q; }; }
