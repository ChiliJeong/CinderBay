// ============================================================ the apps you add to the phone: what they share
// The phone itself, with Messages, Phone, Shoal and Greb, is 91_phone.js. Every other app is one entry in APP, in a file of its own:
//   91b_explore.js  Explore, Passport      91c_sky.js  Weather, Music      91d_food.js  Rantang (food delivery)
//   91e_work.js     Odd Jobs, Car Market   91f_money.js  Bay Bank, Friends
//
//   APP.<id>={name, bg, ico, ...}
//     name      under the icon. bg: the icon's CSS background. ico: an <svg> string, drawn in white
//     view()    gives back the screen as HTML. Same rules as the rest of the phone: a fixed .top, then one .scroll that takes the rest. esc() every name and
//               every word a player or a friend typed. What can be tapped is a <button type="button" data-act="…" data-v="…">
//     act(a,v,b,e)   a tap: a is data-act, v is data-v (always a string), b the button. Any word will do except 'go' (data-v: an app, opens it) and 'back'
//     back()    the back arrow, or Esc: go up one page inside the app and give back true; false (or no back at all) leaves for the home screen
//     at()      a short string naming the page you are on ('list', 'item:3'): while it stays the same, a redraw keeps the scroll and the text being typed
//     input(k,v,el)   something typed or slid in an <input data-k="…">. Don't redraw the input itself on every letter: fill the list below it instead
//     after(v)  the screen is in the page (v is its element): draw canvases, fill lists
//     size(v)   the phone has changed its shape (turned on its side) with the screen still there: draw the canvases again
//     dark      true (or a function) for white letters in the status bar, on a dark screen
//     live      redraw this many seconds apart while it is on the screen (nothing is touched when the HTML comes out the same, and it waits while a finger is down)
//     open()    you have just opened it from the home screen
//     badge()   a number for the red dot on the icon
//     widget()  {t,s} for a line on the home screen while something is going on (an order on its way), or null
//     tick(dt)  once a step of the game, phone in hand or not. Keep it cheap
//     reset()   a new game, a loaded one, or the title: forget everything that is not in the save. The save is not loaded yet when this runs
//     did(id)   the player has done something that counts once a day (herMark in 23n_heritage.js)
//     css       rules of its own, all of them starting with  #phone .<id>
//   PHONE.dirty=true asks for a redraw. PHONE.banner(col,ini,name,text,app) is a notification that opens the app when tapped.
const APP={}, APP_ORDER=['explore','passport','weather','music','food','gigs','bank','cars','friends','calendar','stall','people'];
const apps=()=>APP_ORDER.filter(k=>APP[k]).map(k=>APP[k]);
// ---- what an app keeps in the save (a plain object of numbers, strings and lists; keep it small). Saves without it load as before
const appBook=id=>{ const A=STAT.app&&typeof STAT.app==='object'?STAT.app:(STAT.app={}); return A[id]&&typeof A[id]==='object'?A[id]:(A[id]={}); };
// ---- side work offered in Odd Jobs: {id,name,where,pay:'about $40',d:'what you do',ico,col,why() a reason it can't be started now or null,go() starts it}
const GIGS=[];
// why nothing can be started from the phone right now, or null
const appWhy=()=>PL.dead?'Not now.':STORY.cur?'Finish or give up what you are doing first.':LAW.heat?'Not while the cops are after you.':RIDE.busy?'You have a Greb booked. Finish or cancel the ride first.':PL.swim?'Get out of the water first.':FES.act||CRF.A?'Finish what you are doing first.':null;
// start a side job (a STORY job with side:true) from the phone: puts the phone away. Gives back why not, or null
function appStart(job){ const w=appWhy()||(INT.on?'Step outside first.':null); if(w){ sfx.dry(); UI.toast(w); return w; } PHONE.close(); STORY.start(job); return null; }
const appFar=(x,z)=>len2(x-PL.x,z-PL.z), appKm=m=>m<950?`${max(10,round(m/10)*10)} m`:`${(m/1000).toFixed(1)} km`;
// a pin on the map with a route to it, and a Greb there (from: the app that asked, so that back returns to it)
function appPin(x,z,name){ MAP.set(x,z); UI.toast(`Route set to ${name}`); }
function appCab(x,z,name,sub){ PHONE.fq=RIDE.quote({k:'app',from:PHONE.app,name,sub:sub||districtAt(x,z),x,z}); PHONE.go('greb'); }
// 17.5 -> 17:30
const appClock=h=>{ const m=round(h*60)%1440; return `${String(floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`; };
// ---- the shared look. t: title, o: {back:true, sub, right: HTML at the right end}
const appTop=(t,o={})=>`<div class="top">${o.back?`<button type="button" class="back" data-act="back" aria-label="Back">${PIC.back}</button>`:''}${o.back?`<div class="nm"><b>${esc(t)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}</div>`:`<h2>${esc(t)}</h2>`}${o.right||''}</div>`;
// a row you can tap: {act,v,ico (HTML) or ini, col, t, s, r (HTML at the right end), off}
const appRow=o=>`<${o.act?`button type="button" data-act="${o.act}" data-v="${esc(o.v??'')}"${o.off?' aria-disabled="true"':''}`:'div'} class="rowl${o.off?' off':''}">${o.ico||o.ini?`<i class="ai" style="--c:${o.col||'#5b6770'}">${o.ico||esc(o.ini)}</i>`:''}<div class="tx"><b>${esc(o.t)}</b>${o.s?`<span>${esc(o.s)}</span>`:''}</div>${o.r||''}</${o.act?'button':'div'}>`;
const appBtn=(act,v,t,cls='',off=false)=>`<button type="button" class="btn ${cls}" data-act="${act}" data-v="${esc(v)}"${off?' aria-disabled="true"':''}>${esc(t)}</button>`;
const appChips=(act,L,on)=>`<div class="chips">${L.map(([v,t])=>`<button type="button" class="${v===on?'on':''}" data-act="${act}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
// a row of chips you pushed sideways stays there when the page is drawn again, and the chosen one is always seen whole
{ const draw=PHONE.render,id=c=>c&&c.firstElementChild?PHONE.app+c.firstElementChild.dataset.act:''; PHONE.render=function(){ const a=this.$v.querySelector('.chips'),k=a&&this.chApp===this.app?id(a):'',x=a?a.scrollLeft:0; draw.call(this); this.chApp=this.app; const c=this.$v.querySelector('.chips'); if(!c||c===a) return; if(k&&id(c)===k) c.scrollLeft=x; const on=c.querySelector('.on'); if(on){ const p=c.getBoundingClientRect(),q=on.getBoundingClientRect(); if(q.right>p.right-12) c.scrollLeft+=q.right-p.right+12; else if(q.left<p.left+12) c.scrollLeft+=q.left-p.left-12; } }; }
// ---- the calls the rest of the game makes
function appReset(){ guiReset(); for(const A of apps()) if(A.reset) A.reset(); }
function appTick(dt){ guiTick(dt); for(const A of apps()) if(A.tick) A.tick(dt); const A=PHONE.on&&APP[PHONE.app]; if(A&&A.live&&(PHONE.liveT=(PHONE.liveT||0)-dt)<0){ PHONE.liveT=A.live; PHONE.dirty=true; } }
function appDid(id){ guiDid(id); for(const A of apps()) if(A.did) A.did(id); }
function appStyle(){ const s=$h('style'); s.textContent=apps().map(A=>A.css||'').join('\n'); document.head.appendChild(s); }
const appGrid=f=>APP_ORDER.filter(k=>APP[k]).map(k=>f(k,APP[k].name,'',APP[k].ico,APP[k].badge?APP[k].badge():0,APP[k].bg)).join('');
const appWidgets=()=>apps().map((A,i)=>[A,A.widget&&A.widget()]).filter(q=>q[1]).slice(0,2).map(([A,w])=>`<button type="button" class="wid line" data-act="go" data-v="${APP_ORDER.find(k=>APP[k]===A)}"><i class="ai" style="--c:${A.bg}">${A.ico}</i><div><b>${esc(w.t)}</b><p>${esc(w.s||'')}</p></div></button>`).join('');
// ---- between friends: NET_APP.<app>=(mate,m)=>{…} hears what appPost('<app>',{…}) sent. Everything in m came from another machine: check every value (nNum,
// nName and friends in 92_net.js), never trust a sum, never put a word of it in the page without esc(). to: a friend's slot, or nothing for everyone
const NET_APP={};
const appPost=(a,m,to)=>{ if(NET.on) NET.post({k:'app',a,...m},true,to); };
