// ============================================================ phone apps: Weather, Music (see 91a_apps.js for what an app is made of)
// ---------------------------------------------------------------- the weather, rolled ahead of time
// Every spell of weather is [cloud, rain, fog, how many seconds it lasts], and the next day of them is kept in skyQ. updateWeather (12_render.js) takes the next one
// when the last runs out, so what the app shows is what comes. The chances and lengths are the ones the island always had.
//   sleeping, the hospital, the cells and a Greb you slept through jump the clock: skyClock sees the jump and runs the weather on by as much
//   with friends the host's weather rules. The host sends the list along with the clock (NET.now) and a friend keeps a copy in skyF, to look at only
//   the list is in the save (appBook('weather')), so a loaded game keeps its promises too
const SKY_AHEAD=26*40, skyQ=[];                                                       // a game hour is 40 seconds
let skyF=null, skyAt=null, skyNew=true, skyMemo=null;
const sky2=v=>round(v*100)/100, skyHost=()=>!NET.on||NET.me===0;
function skyRoll(){ const r=R(); return (r<.46?[.25+R()*.3,0,0,160+R()*200]:r<.64?[.62+R()*.14,0,.15,110+R()*120]:r<.88?[.95,.5+R()*.5,.22,90+R()*90]:[.55,0,.85,90+R()*60]).map((v,i)=>i<3?sky2(v):round(v)); }
function skyFill(s){ let n=WX.timer<1e6?max(0,WX.timer):0; for(const e of skyQ) n+=e[3]; while(n<s){ const e=skyRoll(); skyQ.push(e); n+=e[3]; } }
function skyNext(W){ skyFill(SKY_AHEAD); [W.tCloud,W.tRain,W.tFog,W.timer]=skyQ.shift(); skyFill(SKY_AHEAD); }
// the same sums as updateWeather, on a copy: this is how the app looks ahead, and how the weather catches up after a sleep
const skyCopy=()=>{ const {cloud,rain,wet,fog,tCloud,tRain,tFog,timer}=WX,f=NET.on&&NET.me!==0?skyF:null; if(!f) skyFill(SKY_AHEAD); return {cloud,rain,wet,fog,tCloud,tRain,tFog,timer:f?f.t:timer,q:f?f.q:skyQ,i:0}; };
function skyStep(s,dt){ s.timer-=dt; if(s.timer<0){ const e=s.q[s.i++]; if(e) [s.tCloud,s.tRain,s.tFog,s.timer]=e; else s.timer=1e9; }
  s.cloud=approach(s.cloud,s.tCloud,dt*.02); s.rain=approach(s.rain,s.cloud>.8?s.tRain:0,dt*.06); s.fog=approach(s.fog,s.tFog,dt*.02); s.wet=approach(s.wet,s.rain>.1?1:0,dt*(s.rain>.1?.05:.012)); }
function skyCatch(t){ if(!(t>0)) return; skyFill(t+SKY_AHEAD); const s=skyCopy(); for(let n=floor(t);n>0;n--) skyStep(s,1); skyStep(s,t%1); for(const k of ['cloud','rain','wet','fog','tCloud','tRain','tFog','timer']) WX[k]=s[k]; skyQ.splice(0,s.i); skyMemo=null; }
const skyGap=(a,b)=>((b-a)%24+24)%24;
// once a step, before the weather moves (updateWeather)
function skyClock(dt){ if(GAME.state==='title'||GAME.state==='boot'){ skyAt=null; return; }
  if(!skyHost()){ skyAt=null; skyNew=false; const f=skyF; if(f){ f.t-=dt; while(f.t<0&&f.q.length){ const e=f.q.shift(); [WX.tCloud,WX.tRain,WX.tFog]=e; f.t+=e[3]; } f.t=max(0,f.t); } return; } /* the host may be away for a while and say nothing: his list goes on by itself, as it does on his side when he is back */
  if(skyNew){ skyNew=false; skyLoad(); }
  const h=NET.on&&NET.hr!==undefined?NET.hr:GAME.hour; if(skyAt!==null){ const d=skyGap(skyAt,h); if(NET.on&&d>12&&d<23.9) return; /* already run on while the host's window was hidden (skyPack), and the clock is about to follow */ if(d>.05&&d<23.9) skyCatch(d*40); } skyAt=h; }
// ---- in the save: the weather as it is, the hour it was that, and the list
function skyKeep(){ const B=appBook('weather'); if(!skyHost()){ delete B.w; delete B.q; return; } if(skyAt===null) return; const W=WX; skyFill(SKY_AHEAD); B.w=[skyAt,W.cloud,W.rain,W.wet,W.fog,W.tCloud,W.tRain,W.tFog,W.timer].map(v=>round(v*1e3)/1e3); B.q=skyQ.flat(); }
function skyRead(q){ const L=[]; if(Array.isArray(q)) for(let i=0;i+3<q.length&&L.length<14;i+=4) L.push([nNum(q[i],0,1,.4),nNum(q[i+1],0,1),nNum(q[i+2],0,1),nNum(q[i+3],60,420,200)]); return L; }
function skyLoad(){ const B=appBook('weather'),w=B.w; if(!Array.isArray(w)||w.length!==9) return; const W=WX,n=w.map((v,i)=>nNum(v,0,i===0?24:i===8?600:1)); [,W.cloud,W.rain,W.wet,W.fog,W.tCloud,W.tRain,W.tFog,W.timer]=n; skyQ.length=0; skyQ.push(...skyRead(B.q)); const d=skyGap(n[0],GAME.hour); if(d<23.9) skyCatch(d*40); }
// ---- with friends. a: seconds the host's window has been hidden (his clock ran on, so must the weather)
function skyPack(a){ if(a>0&&skyAt!==null){ const h=(GAME.hour+a*.025)%24,d=skyGap(skyAt,h); if(d>.05&&d<23.9){ skyCatch(d*40); skyAt=h; } } skyFill(SKY_AHEAD); return [round(min(WX.timer,600)*10)/10,...skyQ.slice(0,14).flat()]; }
function skyHear(l){ skyF=Array.isArray(l)&&l.length>4&&l.length<60?{t:nNum(l[0],0,600),q:skyRead(l.slice(1))}:null; }
// the host is gone, or you have left: the weather is yours again, and it goes on as it was going to
function skyLone(){ if(WX.timer>1e6){ skyQ.length=0; if(skyF){ WX.timer=skyF.t; skyQ.push(...skyF.q); } else WX.timer=120; } skyF=null; skyMemo=null; }

// ---- looking ahead: what it will be like every 2 seconds (.05 of an hour) for the next 24 hours, or null when only the host knows
const SKY_DT=.05;
// the list a friend has ends where the host's last word ended. It only gets that short while the host is away from the game
const skyOut=()=>!!skyF&&!skyF.t&&!skyF.q.length, SKY_AWAY='The host is away from the game';
function skyAhead(){ if(!skyHost()&&(!skyF||skyOut())) return null; const m=skyMemo; if(m&&GAME.t-m.t<2&&GAME.t>=m.t&&m.me===NET.me&&m.on===NET.on) return m.L; const s=skyCopy(),L=[[s.cloud,s.rain,s.fog]],n=skyHost()?480:min(480,floor(skyF.q.reduce((a,e)=>a+e[3],skyF.t)/2)); for(let i=1;i<=n;i++){ skyStep(s,1); skyStep(s,1); L.push([s.cloud,s.rain,s.fog]); } skyMemo={t:GAME.t,me:NET.me,on:NET.on,L}; return L; }
// the words and the thermometer of the home screen (v_home in 91_phone.js), for any hour. SKY.night as in updateSky
const SKY_UP=5.6, SKY_DOWN=19.9, skyDark=h=>h<12?1-smooth(5,6.6,h):smooth(19.3,21,h);
const skyWord=(c,r,f,h)=>r>.2?'Rain':f>.5?'Fog':c>.62?'Cloudy':skyDark(h)>.5?'Clear night':'Sunny';
const skyTemp=(h,r)=>round(26+5*max(0,sin((h-7)/12*PI))-(r>.2?2:0));
const skyNow=()=>skyWord(WX.cloud,WX.rain,WX.fog,GAME.hour);
const skyTime=h=>appClock(round((h%24)*12)/12), skyLong=h=>{ const m=round(h*12)*5; return m<55?`${max(5,m)} minutes`:m<75?'an hour':m<105?'an hour and a half':`${round(m/30)/2} hours`; };
// when it next starts to rain, and when that stops, in hours from now (or null)
function skyRain(){ const L=skyAhead(); if(!L) return null; let a=L[0][1]>.2?0:L.findIndex(q=>q[1]>.2); if(a<0) return {none:true}; let b=L.findIndex((q,i)=>i>a&&q[1]<=.2); return {from:a*SKY_DT,to:b<0?null:b*SKY_DT}; }
function skySay(){ const q=skyRain(),h=GAME.hour; if(!q) return skyF?['No forecast right now',`${SKY_AWAY}. The forecast comes back when they do.`]:['No forecast','The host’s game is an older one and only tells us the weather as it is now. It sends no list of what comes next.']; const n=skyAhead().length-1; if(q.none) return n<480?[`No rain before ${skyTime(h+n*SKY_DT)}`,`${SKY_AWAY}, so the forecast ends there for now.`]:['No rain for a day','Not a drop in the next 24 hours. Hang the washing out.'];
  if(q.from===0) return ['Raining now',q.to===null?n<480?`${SKY_AWAY}. When it stops, nobody can say yet.`:'It will rain for a long time yet.':`It stops at about ${skyTime(h+q.to)}.`]; const e=q.to===null?'':` for about ${skyLong(q.to-q.from)}`; return q.from<.4?['Rain any minute',`It starts at about ${skyTime(h+q.from)} and stays${e||' a while'}.`]:[`Dry until about ${skyTime(h+q.from)}`,`Then rain${e}.`]; }

// ---------------------------------------------------------------- the tide. High water comes every 12 hours and 28 minutes: 06:12 and 18:40 on the first day, as the boatyard's wall has it, and nearly an hour later every day
const SKY_TIDE=6.2, SKY_TURN=12.4667, skyTide=(day=GAME.day,h=GAME.hour)=>cos(((day-1)*24+h-SKY_TIDE)/SKY_TURN*TAU);
// how long a fish or a crab makes you wait (the rod in 73w_cove.js, the trap in 73s_quay.js): .7 of the time at high water, 1.3 at low
const skyBite=()=>1-.3*skyTide();
// the turns of the tide from hour a to hour b of this day: [hour, high?]
function skyTurns(a,b){ const T=(GAME.day-1)*24-SKY_TIDE,L=[]; for(let n=ceil((T+a)/SKY_TURN*2);;n++){ const h=n*SKY_TURN/2-T; if(h>=b) return L; L.push([h,n%2===0]); } }

// ---------------------------------------------------------------- the best times today. Every hour here is read from the thing itself; a rule that is only a test (it is dark enough for fireflies) is tried minute by minute
const skyScans={};
function skyScan(k,f){ if(skyScans[k]) return skyScans[k]; const was=GAME.hour,L=[]; let a=-1; try{ for(let m=0;m<=1440;m++){ GAME.hour=m/60; const on=m<1440&&!!f(); if(on&&a<0) a=m; if(!on&&a>=0){ L.push([a/60,m/60]); a=-1; } } } finally{ GAME.hour=was; }
  if(L.length>1&&L[0][0]===0&&L[L.length-1][1]===24){ L[L.length-1][1]=L[0][1]; L.shift(); } return skyScans[k]=L.map(q=>q.map(v=>round(v*12)/12)); }
const skyDoor=k=>{ const s=herSite(k),d=s&&s.door; return d?[d.x,d.z]:null; }, skyScene=S=>S&&[S.x,S.z];
// n name, at where, h its hours [[from,to],...], col, ico, s what it is, wet: the rain that spoils it
const SKY_BEST=[
  {k:'market',n:'Night market',ico:'lamp',col:'#c8452f',at:()=>[SCN_MK.x,SCN_MK.z],h:()=>SCN_MK.h,s:()=>'Pasar malam: a street of stalls, and buskers too'},
  {k:'lion',n:'Lion dance',ico:'drum',col:'#d3342b',at:()=>skyScene(FES.S.lion),h:()=>FES_SHOWS.map(a=>[a,a+FES_LEN]),s:()=>`Shows at ${FES_SHOWS.map(skyTime).join(', ')}`},
  {k:'fly',n:'Fireflies',ico:'spark',col:'#2f7a4a',at:()=>{ const S=SCN.S.scw_mang,m=S&&SCN_MARK.find(q=>q.label===S.name); return m&&[m.x,m.z]; },h:()=>skyScan('fly',scwNight),s:()=>'The mangrove walk, when it is dark',wet:.3},
  {k:'hatch',n:'Baby turtles go to sea',ico:'turtle',col:'#1f8f8a',at:()=>skyDoor('turtle'),h:()=>skyScan('hatch',covDusk),s:()=>'Turtle beach. Help them down the sand',wet:.6},
  {k:'turtle',n:'Turtles come ashore',ico:'turtle',col:'#2a5f8f',at:()=>skyDoor('turtle'),h:()=>skyScan('turtle',covLate),s:()=>'Turtle beach. No torches, please'},
  {k:'fish',n:'Fishing',ico:'hook',col:'#2f7cf6',at:()=>skyDoor('kelong'),tide:true,s:()=>'The rod at the kelong, round high water. The crab trap at the Clan Jetty too'},
  {k:'lift',n:'The big lift net',ico:'hook',col:'#4a5f9f',at:()=>skyDoor('kelong'),h:()=>skyScan('lift',()=>covTide()===1),s:()=>'The kelong at night, when the lamps bring the most fish',wet:.75},
  {k:'wet',n:'Morning market',ico:'basket',col:'#3f8f3a',at:()=>skyDoor('wetmarket'),h:()=>skyScan('wet',()=>VEN.wetmarket.hours(GAME.hour)&&VEN.wetmarket.busy(GAME.hour)>=1),s:()=>{ const [a,b]=skyScan('wetall',()=>VEN.wetmarket.hours(GAME.hour))[0]; return `Old Quay Market at its busiest. Open ${skyTime(a)} to ${skyTime(b)}`; }},
  {k:'whisper',n:'Fish auction',ico:'basket',col:'#8a5a2a',at:()=>skyScene(SCN.S.scw_cove),h:()=>SCN.S.scw_cove.auc.h.map(([a,b])=>[a,min(b,8.6)]),s:()=>'Fisher Cove. Bids are whispered in one man’s ear'},
  {k:'fire',n:'Songs by the fire',ico:'flame',col:'#d9661f',at:()=>skyScene(SCN.S.scw_cove),h:()=>SCN.S.scw_cove.gtr.h,s:()=>'A guitar and a grill on the beach at Fisher Cove',wet:.35},
  {k:'kite',n:'Moon kites',ico:'kite',col:'#7a4fb0',at:()=>skyScene(FES.S.kite),h:()=>fesKiteHours,s:()=>'The wau bulan, a big moon kite, on the beach. Have a go',wet:.35}];
// the next time for one of them: {on, a and b in hours from now}
function skyWhen(o){ const h=GAME.hour; const L=o.tide?skyTurns(h-1.5,h+26).filter(q=>q[1]).map(q=>[q[0]-1.5-h,q[0]+1.5-h]):o.h().map(([a,b])=>{ const n=skyGap(a,b)||24,g=skyGap(a,h); return g<n?[-g,n-g]:[24-g,24-g+n]; }); const q=L.filter(w=>w[1]>0).sort((a,b)=>a[0]-b[0])[0]; return q?{on:q[0]<=0,a:max(0,q[0]),b:q[1]}:null; }
function skyBest(){ const L=[],P=skyAhead(); for(const o of SKY_BEST){ let at=null,w=null; try{ at=o.at(); w=at&&skyWhen(o); }catch(_){ } if(!at||!w) continue; const wet=!!P&&o.wet!==undefined&&P.some((q,i)=>i*SKY_DT>=w.a&&i*SKY_DT<w.b&&q[1]>o.wet); L.push({o,at,w,wet}); } return L.sort((a,b)=>a.w.a-b.w.a||a.w.b-b.w.b); }

// ---------------------------------------------------------------- drawing
const skyCol=c=>{ const e=GFX.exposure*3.2; return `rgb(${c.map(v=>round(pow(1-exp(-v*e),1/2.2)*42)*6).join(',')})`; };
const SKY_ICO={sun:'<circle cx="12" cy="12" r="4.6" fill="#ffb21f"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M18.6 5.4l-1.8 1.8M7.2 16.8l-1.8 1.8" stroke="#ffb21f"/>',
  moon:'<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" fill="#8fa3d9"/>',
  cloud:'<path d="M7 18.5h10a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8-.6A4.4 4.4 0 0 0 7 18.5z" fill="#a9b7c2"/>',
  rain:'<path d="M7 14.5h10a4 4 0 0 0 .4-8A5.6 5.6 0 0 0 6.6 6 4.3 4.3 0 0 0 7 14.5z" fill="#8c9caa"/><path d="M8 17.5l-1 3M12.4 17.5l-1 3M16.8 17.5l-1 3" stroke="#2f7cf6"/>',
  fog:'<path d="M4 8h13M7 12h13M4 16h11M18 16h2" stroke="#93a1aa"/>',
  up:'<path d="M3 18.5h18M6.5 14.5a5.5 5.5 0 0 1 11 0z" fill="#ffb21f" stroke="#ff9326"/><path d="M12 6.4V2.6M9.8 4.6L12 2.4l2.2 2.2" stroke="#ff9326"/>', down:'<path d="M3 18.5h18M6.5 14.5a5.5 5.5 0 0 1 11 0z" fill="#ff8a4c" stroke="#e8612f"/><path d="M12 2.6v3.8M9.8 4.4L12 6.6l2.2-2.2" stroke="#e8612f"/>',
  lamp:'<path d="M12 3v2M8 5h8M8 17h8M12 17v4"/><ellipse cx="12" cy="11" rx="6" ry="6" fill="#fff"/>', drum:'<ellipse cx="12" cy="8" rx="8" ry="3.4" fill="#fff"/><path d="M4 8v7c0 2 3.6 3.6 8 3.6s8-1.6 8-3.6V8M15 3l-2.6 4"/>',
  spark:'<circle cx="8" cy="9" r="2.4" fill="#fff"/><circle cx="16.4" cy="14" r="3" fill="#fff"/><path d="M8 4.4v.2M4 9h.2M16.4 8.6v.2M21 14h.1M6 18h.1"/>', turtle:'<path d="M5 14a7 6 0 0 1 14 0z" fill="#fff"/><path d="M19 13.4c1.6-1.4 3.4-.4 2.6 1.2-.4.7-1.6.8-2.6.4M7.4 14.4L5.6 18M16.6 14.4L18.4 18"/>',
  hook:'<path d="M14 3v11.5a4.2 4.2 0 0 1-8.4 0V12l2.6 2"/><circle cx="14" cy="4" r="1.4" fill="#fff"/>', basket:'<path d="M3.5 10h17l-2 9.5h-13z" fill="#fff"/><path d="M8 10l3-6M16 10l-3-6"/>', flame:'<path d="M12 2.8c1 3.6 5.6 5.4 5.6 10.4a5.6 5.6 0 0 1-11.2 0c0-2.4 1.3-3.6 2-5.2.9.8 1.5 1.6 1.7 2.6C11.7 8.6 12.6 6 12 2.800z" fill="#fff"/>',
  kite:'<path d="M12 2.6l6 7.4-6 6.4L6 10z" fill="#fff"/><path d="M12 16.400c2 1.6-2 2.6 0 5"/>'};
const skyIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SKY_ICO[k]}</svg>`;
const skyKind=(w,h)=>w==='Rain'?'rain':w==='Fog'?'fog':w==='Cloudy'?'cloud':w==='Clear night'?'moon':'sun';
// the picture: the island from the water, in the colours the sky has right now (SKY, from updateSky)
function skyPic(){ const S=SKY,h=GAME.hour,el=(h-SKY_UP)/(SKY_DOWN-SKY_UP),day=el>0&&el<1,m=skyGap(SKY_DOWN,h)/(24-SKY_DOWN+SKY_UP),k=round((day?el:m)*40)/40,x=round(40+280*k),y=round(150-112*sin(k*PI)),ov=sat((WX.cloud-.6)/.4),nt=S.night,H=hash01; let s='';
  if(nt>.3) for(let i=0;i<46;i++) s+=`<circle cx="${round(H(i*3.7)*360)}" cy="${round(H(i*7.1+2)*126)}" r="${(.5+H(i*1.9)*.9).toFixed(1)}" fill="#fff" opacity="${((.35+.6*H(i*5.3))*sat(nt*1.4-.4)*(1-ov*.95)*(1-sat(WX.fog))).toFixed(1)}"/>`;
  const veil=(1-ov*.8)*(1-WX.fog*.6); s+=day?`<circle cx="${x}" cy="${y}" r="52" fill="url(#skyg)" opacity="${veil.toFixed(1)}"/><circle cx="${x}" cy="${y}" r="17" fill="${el<.09||el>.91?'#ffb45e':'#fff3c9'}" opacity="${(.15+.85*veil).toFixed(1)}"/>`:`<circle cx="${x}" cy="${y}" r="13" fill="#eef1ff" opacity="${(.1+.85*veil).toFixed(1)}"/><circle cx="${x-4}" cy="${y-3}" r="2.6" fill="#c9d2ee" opacity="${(.5*veil).toFixed(1)}"/><circle cx="${x+4}" cy="${y+4}" r="1.8" fill="#c9d2ee" opacity="${(.5*veil).toFixed(1)}"/>`;
  // clouds: a few when it is fair, the whole sky when it is shut
  const n=WX.cloud<.3?2:WX.cloud<.45?3:WX.cloud<.62?5:WX.cloud<.8?8:12,lit=lerp(1,.2,nt)*lerp(1,.62,ov),cc=c=>`rgb(${c.map(v=>round(v*lit/8)*8).join(',')})`,warm=day&&(el<.1||el>.9)?[255,214,186]:[255,255,255],dk=[196,206,216]; let cl=''; for(let i=0;i<n;i++){ const a=H(i*9.1+1)*400-20,b=18+H(i*4.3+5)*(ov>.4?64:84),z=.7+H(i*2.9)*.8+(ov>.4?.6:0); cl+=`<g transform="translate(${round(a)} ${round(b)}) scale(${z.toFixed(1)})" opacity="${(.62+.3*ov).toFixed(1)}"><path d="M-34 10a11 11 0 0 1 4-21 17 17 0 0 1 32-6 13 13 0 0 1 21 7 10 10 0 0 1 6 20z" fill="${cc(ov>.4?dk:warm)}"/></g>`; }
  s+=`<g class="cl">${cl}</g>`;
  const land=skyCol(mixc(S.hor.map(v=>v*.42),S.zen,.5)),near=`rgb(${[14,44,42].map(v=>round(v*lerp(1.5,.5,nt)/6)*6).join(',')})`,sea=skyCol(mixc(S.zen,S.hor,.45).map(v=>v*.62)),win=S.lamp>.4;
  s+=`<path d="M0 158Q40 146 78 150Q112 128 140 116Q150 112 158 118Q190 142 236 148Q290 142 360 150V176H0z" fill="${land}"/>`;
  // the twin towers, the big drum of a tower beside them, the kelong on its poles and a palm
  s+=`<g fill="${land}"><path d="M206 160V96l3-7 2-17 2 17 3 7v64zM224 160V96l3-7 2-17 2 17 3 7v64zM214 116h12v3h-12zM252 160v-40a9 4 0 0 1 18 0v40zM188 160v-26h13v26zM276 160v-18h17v18z"/></g>`;
  if(win){ let w=''; for(let i=0;i<40;i++){ const c=[208,226,254,262,190,278,284][i%7]; w+=`<rect x="${c+(i%3)*2.5}" y="${round(100+H(i*3.3)*(c>270?6:c>250||c<200?18:46))+(c>270?46:c>250?26:c<200?38:0)}" width="1.6" height="2.2" fill="#ffd98a" opacity="${(.5+.5*H(i)).toFixed(1)}"/>`; } s+=w; }
  s+=`<rect y="158" width="360" height="84" fill="${sea}"/><g class="wv" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="${(.34*(1-nt*.6)).toFixed(1)}">${Array.from({length:16},(_,i)=>{ const u=round(H(i*6.1)*380-10),v=166+round(H(i*2.3+1)*66); return `<path d="M${u} ${v}h${round(8+H(i)*22)}"/>`; }).join('')}</g>`;
  if(veil>.4) s+=`<g fill="${day?'#fff0c4':'#dfe6ff'}" opacity="${(.4*veil).toFixed(1)}">${[0,1,2,3,4,5].map(i=>`<rect x="${x-14+i*2}" y="${163+i*8}" width="${28-i*4}" height="2" rx="1"/>`).join('')}</g>`;
  s+=`<g stroke="${near}" stroke-width="2.2" fill="${near}"><path d="M42 226V190M56 226V190M70 226V190M84 226V190M34 191H92"/><path d="M46 190v-13h34v13zM41 178l22-11 22 11z"/>${win?'<rect x="58" y="181" width="7" height="6" fill="#ffd98a" stroke="none"/>':''}<path d="M330 242q-4-34 4-62" fill="none" stroke-width="4"/><path d="M334 180q-22-10-32 8 14-9 32-8zM334 180q-10-20-28-16 18 3 28 16zM334 180q6-20 24-18-16 4-24 18zM334 180q20-6 28 12-12-11-28-12z" stroke="none"/></g>`;
  if(WX.fog>.2) s+=[0,1,2].map(i=>`<rect class="fg f${i}" x="-60" y="${86+i*36}" width="480" height="44" rx="22" fill="${skyCol(S.hor)}" opacity="${(WX.fog*.62).toFixed(1)}"/>`).join('');
  if(WX.rain>.05){ let r=''; for(let i=0;i<round(14+WX.rain*46);i++){ const a=round(H(i*3.1)*400),b=round(H(i*8.7+3)*242); r+=`M${a} ${b}l-4 15M${a} ${b-242}l-4 15`; } s+=`<path class="rn" d="${r}" stroke="#e8f2ff" stroke-width="1.3" opacity=".55"/>`; }
  return `<svg class="pc" viewBox="0 0 360 242" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="skyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyCol(S.zen)}"/><stop offset=".66" stop-color="${skyCol(S.hor)}"/></linearGradient><radialGradient id="skyg"><stop offset=".2" stop-color="${el<.12||el>.88?'#ff9a4a':'#fff1bf'}" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs><rect width="360" height="170" fill="url(#skyv)"/>${s}</svg>`; }
// the next 24 hours, an hour at a time, with the sun coming up and going down in its place
function skyHours(){ const P=skyAhead(),h=GAME.hour,cell=(t,i,b,x='')=>`<div class="hr${x}"><small>${t}</small>${skyIco(i)}<b>${b}</b></div>`; let s=cell('Now',skyKind(skyNow()),skyTemp(h,WX.rain)+'°',' on'); if(!P) return s;
  const sun=[[SKY_UP,'up','Sunrise'],[SKY_DOWN,'down','Sunset']].map(q=>[skyGap(h,q[0]),...q]); for(let n=1;n<=23;n++){ const a=floor(h)+n-h; for(const q of sun) if(q[0]>=a-1&&q[0]<a&&q[0]>0) s+=cell(appClock(q[1]),q[2],q[3],' sn'); const L=P.slice(round(a/SKY_DT),round((a+1)/SKY_DT)); if(!L.length) break; const part=f=>L.filter(f).length/L.length,H=(floor(h)+n)%24,r=part(q=>q[1]>.2)>=.25,w=r?'Rain':part(q=>q[2]>.5)>=.5?'Fog':part(q=>q[0]>.62)>=.5?'Cloudy':skyDark(H+.5)>.5?'Clear night':'Sunny'; s+=cell(String(H).padStart(2,'0'),skyKind(w),skyTemp(H+.5,r?1:0)+'°'); } return s; }
function skyCurve(){ const w=320,X=h=>round(h/24*w*10)/10,Y=h=>round((54-22*skyTide(GAME.day,h))*10)/10,h=round(GAME.hour*8)/8; let d=''; for(let i=0;i<=48;i++) d+=(i?'L':'M')+X(i/2)+' '+Y(i/2);
  const L=skyTurns(0,24).map(([t,hi])=>`<circle cx="${X(t)}" cy="${Y(t)}" r="3" fill="#1f6fd0"/><text x="${clamp(X(t),23,w-23)}" y="${Y(t)+(hi?-9:20)}">${appClock(t)}</text>`).join('');
  return `<svg class="td" viewBox="0 0 320 124" role="img" aria-label="The tide today"><path d="${d}L320 108L0 108z" fill="#2f7cf6" opacity=".16"/><path d="${d}" fill="none" stroke="#2f7cf6" stroke-width="2.5"/>${L}<path d="M${X(h)} ${Y(h)}V108" stroke="#e5483b" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="${X(h)}" cy="${Y(h)}" r="5.5" fill="#e5483b" stroke="#fff" stroke-width="2"/>${[0,6,12,18].map(q=>`<text class="ax" x="${clamp(X(q),12,300)}" y="121">${String(q).padStart(2,'0')}</text>`).join('')}</svg>`; }
function skyTideSay(){ const h=GAME.hour,[t,hi]=skyTurns(h,h+13)[0],p=round((1-skyBite())*100); return `${hi?'Coming in':'Going out'}. ${hi?'High':'Low'} water at ${appClock(t)}. Fish and crabs bite ${abs(p)<4?'as quickly as usual':p>0?`about ${p}% sooner than usual`:`about ${-p}% slower than usual`} right now.`; }

// ---------------------------------------------------------------- rain on its way: one banner about an hour before, never twice for the same rain, never two in the same few hours
const skyWarn={t:0,last:-1e9,told:false};
function skyAlert(){ const B=appBook('weather'); if(WX.rain>.2){ skyWarn.told=true; return; } const s=!skyHost()&&!skyF?null:skyCopy(); if(!s) return; let n=0; for(;n<48;n++){ skyStep(s,1); if(s.rain>.2) break; } if(n===48){ skyWarn.told=false; return; }
  if(skyWarn.told||B.off||n<8||GAME.t-skyWarn.last<200) return; if(PL.dead||GAME.hold||LAW.heat||PHONE.cl||PHONE.noteT>0||GAME.state!=='play') return; skyWarn.told=true; if(PHONE.on&&PHONE.app==='weather') return; skyWarn.last=GAME.t; PHONE.banner('#2a6fc4','W','Weather',`Rain at about ${skyTime(GAME.hour+n*.025)}.${INT.on?'':' Find a roof, or enjoy it.'}`,'weather'); }

APP.weather={name:'Weather',bg:'linear-gradient(160deg,#6fb8f2,#2a6fc4)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.6" fill="#fff"/><path d="M8 18.5h8.6a3.4 3.4 0 0 0 .3-6.8 4.7 4.7 0 0 0-9-.4A3.7 3.7 0 0 0 8 18.5z" fill="#fff" stroke="#4a93da"/></svg>',
  live:3,sl:0,
  view(){ const P=skyAhead(),h=GAME.hour,[a,b]=skySay(),off=!!appBook('weather').off; let hi=skyTemp(h,WX.rain),lo=hi; if(P) for(let i=0;i<P.length;i+=10){ const t=skyTemp((h+i*SKY_DT)%24,P[i][1]); hi=max(hi,t); lo=min(lo,t); }
    const best=skyBest().map(({o,at,w,wet})=>`<button type="button" class="bt" data-act="pin" data-v="${o.k}"><i class="ai" style="--c:${o.col}">${skyIco(o.ico)}</i><div><b>${esc(o.n)}<small>${appKm(appFar(...at))}</small></b><em class="${w.on?'on':''}">${w.on?`Now, until ${appClock(h+w.b)}`:`${h+w.a>=24?'Tomorrow, ':''}${appClock(h+w.a)} to ${appClock(h+w.b)}`}</em><span>${esc(o.s())}${wet?'. <u>Rain for some of it</u>':''}</span></div></button>`).join('');
    return appTop(this.name)+`<div class="scroll"><div class="in"><div class="hero">${skyPic()}<div class="hd"><strong>${skyTemp(h,WX.rain)}°</strong><p>${skyNow()}</p><small>Day ${GAME.day}${P?` · High ${hi}° Low ${lo}°`:''}</small></div></div>
      <div class="box"><h3>${esc(a)}</h3><p>${esc(b)}</p><div class="strip">${skyHours()}</div></div>
      <div class="two"><div class="box">${skyIco('up')}<p>Sunrise</p><b>${appClock(SKY_UP)}</b></div><div class="box">${skyIco('down')}<p>Sunset</p><b>${appClock(SKY_DOWN)}</b></div></div>
      <div class="box"><h3>Tide today</h3>${skyCurve()}<p>${esc(skyTideSay())}</p></div>
      <div class="box bl"><h3>Best times today</h3><p>Tap one to set your route there.</p>${best}</div>
      <button type="button" class="box sw${off?'':' on'}" data-act="warn" role="switch" aria-checked="${!off}"><span><b>Tell me before it rains</b><small>One message about an hour ahead</small></span><i></i></button></div></div>`; },
  act(a,v){ if(a==='pin'){ const o=SKY_BEST.find(q=>q.k===v),at=o&&o.at(); if(at){ sfx.click(); appPin(at[0],at[1],o.n); } } else if(a==='warn'){ const B=appBook('weather'); if(B.off) delete B.off; else B.off=1; sfx.click(); PHONE.dirty=true; } },
  open(){ this.sl=0; }, after(v){ const s=v.querySelector('.strip'); if(s){ s.scrollLeft=this.sl; s.onscroll=()=>{ this.sl=s.scrollLeft; }; } const t=-(performance.now()/1000%600); for(const e of v.querySelectorAll('.cl,.rn,.fg,.wv')) if(e.style) e.style.animationDelay=t+'s'; },
  tick(dt){ if((skyWarn.t-=dt)>0) return; skyWarn.t=2; skyKeep(); skyAlert(); },
  reset(){ skyQ.length=0; skyF=null; skyAt=null; skyNew=true; skyMemo=null; Object.assign(skyWarn,{t:0,last:-1e9,told:false}); this.sl=0; },
  css:`#phone .weather .in{padding:2px 14px 20px;display:flex;flex-direction:column;gap:12px}
#phone .weather .hero{position:relative;height:236px;border-radius:22px;overflow:hidden;color:#fff;flex:none}
#phone .weather .pc{position:absolute;inset:0;width:100%;height:100%;display:block}
#phone .weather .hd{position:absolute;left:0;top:0;right:0;padding:14px 18px 40px;text-shadow:0 1px 8px #0c1a2499,0 0 2px #0c1a2466;background:linear-gradient(#0c1a2459,#0c1a2400)}
#phone .weather .hd strong{display:block;font:800 60px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:-.03em}
#phone .weather .hd p{font-weight:700;font-size:19px;margin-top:2px}#phone .weather .hd small{font-size:14px;font-weight:600}
#phone .weather .cl{animation:skycl 60s ease-in-out infinite alternate}#phone .weather .wv{animation:skycl 9s ease-in-out infinite alternate}
#phone .weather .rn{animation:skyrn .7s linear infinite}#phone .weather .fg{animation:skycl 34s ease-in-out infinite alternate}#phone .weather .fg.f1{animation-direction:alternate-reverse}
@keyframes skycl{from{transform:translateX(-14px)}to{transform:translateX(16px)}}@keyframes skyrn{to{transform:translate(-64px,242px)}}
@media(prefers-reduced-motion:reduce){#phone .weather .cl,#phone .weather .wv,#phone .weather .rn,#phone .weather .fg{animation:none}}
#phone .weather .box h3{font-size:18px}
#phone .weather .strip{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;margin:10px -16px -4px;padding:0 10px}#phone .weather .strip::-webkit-scrollbar{display:none}
#phone .weather .hr{flex:none;width:50px;padding:7px 0;display:grid;justify-items:center;gap:3px;border-radius:14px}#phone .weather .hr.on{background:#e6f0fb}#phone .weather .hr.sn{width:62px}
#phone .weather .hr svg{width:30px;height:30px}#phone .weather .hr small{font-size:13px;color:#6b747a;font-weight:600}#phone .weather .hr b{font-size:15px}#phone .weather .hr.sn b{font-size:13px;line-height:20px;color:#5d666c}
#phone .weather .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}#phone .weather .two .box{display:grid;grid-template-columns:36px 1fr;column-gap:10px;align-items:center;padding:12px 14px}#phone .weather .two svg{width:36px;height:36px;grid-row:span 2}#phone .weather .two b{font-size:20px;line-height:1.1}
#phone .weather .td{display:block;width:100%;height:auto;margin:2px 0 6px}#phone .weather .td text{font:700 15.5px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;fill:#1d2327;text-anchor:middle}#phone .weather .td .ax{fill:#6b747a;font-weight:600}
#phone .weather .bl{padding-bottom:6px}#phone .weather .bt{display:flex;gap:12px;align-items:flex-start;width:calc(100% + 16px);margin:0 -8px;padding:10px 8px;text-align:left;border-radius:12px}#phone .weather .bt+.bt{box-shadow:0 -1px 0 #0000000d}#phone .weather .bt:hover,#phone .weather .bt:active{background:#0000000a}
#phone .weather .bt>div{flex:1;min-width:0}#phone .weather .bt b{display:flex;justify-content:space-between;gap:8px;font-size:16px}#phone .weather .bt em{display:block;font-style:normal;font-weight:700;font-size:14.5px;color:#1f6fd0}#phone .weather .bt em.on{color:#0f8a40}
#phone .weather .bt span{display:block;font-size:14px;color:#5d666c}#phone .weather .bt u{text-decoration:none;color:#b4511a;font-weight:600}#phone .weather .bt small{font-size:13px;font-weight:500;color:#6b747a;white-space:nowrap;padding-top:2px}
#phone .weather .sw.box{display:flex;align-items:center;gap:12px;width:100%;text-align:left}#phone .weather .sw.box span{flex:1}#phone .weather .sw.box b{display:block;font-size:16px}#phone .weather .sw.box small{font-size:14px;color:#5d666c}
#phone .weather .sw.box i{flex:none;width:52px;height:32px;border-radius:16px;background:#c5ccc8;position:relative;transition:background .2s}#phone .weather .sw.box i::after{content:"";position:absolute;left:3px;top:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:transform .2s}#phone .weather .sw.box.on i{background:#14a44f}#phone .weather .sw.box.on i::after{transform:translateX(20px)}` };
// ============================================================ Music: the car radio's stations (ST and RADIO in 80_audio.js) in your pocket
// There is one radio in the game and this is it: RADIO.station asks musOn() first and plays what that gives back; when it gives null everything is as it was without
// the app. So nothing of ours can play over a car's radio, a police chase or the title. RADIO.mix asks musMix() how loud.
const mus={on:false,hold:'',k:null,ear:0,d:1,nt:0,key:'',slid:0,page:''};
const musBook=()=>appBook('music'), musAt=()=>{ const n=musBook().st; return n>=0&&n<ST.length?floor(n):musFav()??0; }, musFav=()=>{ const n=musBook().fav; return n>=0&&n<ST.length?floor(n):null; }, musVol=()=>{ const v=musBook().vol; return typeof v==='number'?clamp(v,0,100):80; };
// what the vehicle you are in says: a car's radio is in charge even when it is switched off; a motorbike or a boat only while its own radio is on
const musCar=()=>{ const c=PL.car; return !!c&&!((c.V.bike||c.boat)&&!ST[RADIO.st]); };
// why the phone is silent although you pressed play, or ''
const musHold=()=>LAW.heat>=2?'cops':PHONE.cl?'call':musCar()?'car':'';
function musOn(){ return mus.on&&GAME.state!=='title'&&!PL.dead&&!ENDING.k&&!musHold()?ST[musAt()]:null; }
const musMix=()=>mus.on&&musOn()?musVol()/100*mus.d:1;
// the station comes back where you left it, not at the start of another song
function musBack(s){ const k=mus.k; if(!k||k.s!==s||!musOn()) return false; RADIO.song=k.song; RADIO.i=k.i; RADIO.rng=k.rng; if(AUD.dl) AUD.dl.delayTime.value=min(1.1,60/k.song.bpm*.75); return true; }
// every note played somewhere in the world comes past here (herNote in 23n_heritage.js): a band in the room makes the phone turn itself down
const musEar=(g,d)=>{ if(mus.on&&d>.15) mus.ear=min(3,mus.ear+g); };
function musLive(){ if(mus.ear>.55) return true; if(INT.on) return false; const L=FES.S.lion,B=SCN.S.market,C=SCN.S.scw_cove; return !!(L&&L.on&&L.L&&L.L.on&&appFar(L.x,L.z)<48||B&&B.on&&B.bk&&B.bk.play&&appFar(B.bk.x,B.bk.z)<30||C&&C.on&&C.fire>.3&&appFar(C.x,C.z)<34); }
function musPlay(on){ mus.on=on; if(on) mus.key=''; PHONE.dirty=true; }
function musTurn(n){ const B=musBook(); B.st=(n%ST.length+ST.length)%ST.length; mus.on=true; if(mus.k&&mus.k.s!==ST[B.st]) mus.k=null; mus.key=''; PHONE.dirty=true; }
const musSong=()=>mus.k&&mus.k.s===ST[musAt()]?mus.k.song:null;

const MUS_COL=[['#1f6f5c','#0d2f33'],['#f08a3c','#c23a4a'],['#3a5fb0','#1a2350'],['#f0b429','#c8401c'],['#6f8fa3','#2c4658']];
// a cover for each station: the speaker on the roof, the marimba, the last boat, the horn, the mast in the harbour
const MUS_ART=['<rect x="28" y="18" width="44" height="64" rx="6" fill="none" stroke-width="4"/><circle cx="50" cy="60" r="13" fill="none" stroke-width="4"/><circle cx="50" cy="60" r="5"/><circle cx="50" cy="33" r="6"/>',
  '<path d="M18 38h9v38h-9zM31 35h9v36h-9zM44 32h9v34h-9zM57 29h9v32h-9zM70 26h9v28h-9z"/><path d="M34 90L62 58M74 88L50 62" fill="none" stroke-width="3.5"/><circle cx="64" cy="56" r="5"/><circle cx="48" cy="60" r="5"/>',
  '<circle cx="70" cy="28" r="11"/><path d="M20 58h60l-9 14H29zM34 56V42h26v14zM46 40V30h6v10z"/><path d="M12 82q8-6 16 0t16 0 16 0 16 0 14 0" fill="none" stroke-width="3.5"/>',
  '<path d="M22 42h14l30-18v52L36 58H22z"/><path d="M74 38q8 12 0 24M82 30q14 20 0 40M28 58l5 18h9l-5-18" fill="none" stroke-width="4"/>',
  '<path d="M50 34L34 84M50 34l16 50M41 62h18M38 74h24" fill="none" stroke-width="4"/><circle cx="50" cy="30" r="5.5"/><path d="M36 42a18 18 0 0 1 0-24M64 42a18 18 0 0 0 0-24M27 50a30 30 0 0 1 0-40M73 50a30 30 0 0 0 0-40" fill="none" stroke-width="3.5"/>'];
const musArt=i=>`<svg viewBox="0 0 100 100" fill="#fff" stroke="#fff" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${MUS_ART[i]||MUS_ART[0]}</svg>`, musBg=i=>{ const [a,b]=MUS_COL[i%MUS_COL.length]; return `linear-gradient(155deg,${a},${b})`; };
const MUS_ICO={play:'<path d="M7.5 4.500v15l12-7.500z" fill="currentColor"/>',pause:'<path d="M7 5h3.200v14H7zM13.8 5H17v14h-3.200z" fill="currentColor"/>',next:'<path d="M5 5.500v13l9.5-6.500zM17 5.500h2v13h-2z" fill="currentColor"/>',prev:'<path d="M19 5.500v13l-9.5-6.500zM5 5.500h2v13H5z" fill="currentColor"/>',low:'<path d="M4 9.500h3.500L12 5.500v13l-4.5-4H4z" fill="currentColor"/>',high:'<path d="M2.5 9.500H6l4.5-4v13l-4.5-4H2.500z" fill="currentColor"/><path d="M14 9q2 3 0 6M17 6.500q4 5.5 0 11"/>'};
const musIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${MUS_ICO[k]}</svg>`;
const musHeart=on=>PIC.heart.replace('<svg',`<svg fill="${on?'#e0325f':'none'}" stroke="${on?'#e0325f':'currentColor'}" stroke-width="1.9"`);
function musSay(){ const h=musHold(),s=ST[RADIO.st]; if(!mus.on) return ''; if(h==='cops') return 'Not while the police are after you. Your music comes back when you lose them.'; if(h==='call') return 'Waiting for your call to end.';
  if(h==='car') return `${s?`The radio in here is on ${s.name}.`:'The radio in here is switched off.'} Your music comes back when you get out.`; return musLive()?'Turned down a little: there is live music near you.':''; }
function musLoud(){ const n=round(AUD.mus*10); return AUD.vol<=0?'Sound is off in the game’s Settings, so there is nothing to hear.':n<=0?'Radio is at 0 in the game’s Settings, so there is nothing to hear.':`Your phone only. Radio in the game’s Settings is at ${n} of 10, and this works on top of it.`; }

APP.music={name:'Music',bg:'linear-gradient(160deg,#f2637e,#c22a62)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V6l9.5-2v11.3"/><circle cx="6.6" cy="17.5" r="2.4" fill="#fff"/><circle cx="16.1" cy="15.3" r="2.4" fill="#fff"/></svg>',
  view(){ const i=musAt(),s=ST[i],q=musSong(),fav=musFav(),going=!!musOn(),say=musSay();
    const L=ST.map((t,n)=>n).sort((a,b)=>(b===fav)-(a===fav)||a-b).map(n=>{ const t=ST[n]; return `<div class="st${n===i?' on':''}"><button type="button" class="pk" data-act="st" data-v="${n}"><i class="ai" style="--c:${musBg(n)}">${musArt(n)}</i><div><b>${esc(t.name)}</b><span>${esc(t.tag)}</span><small>${esc(t.by)}: ${esc(t.songs.map(o=>o.name).join(', '))}</small></div></button><button type="button" class="hrt" data-act="fav" data-v="${n}" aria-pressed="${n===fav}" aria-label="${n===fav?'Not my favourite any more':`Make ${esc(t.name)} my favourite`}">${musHeart(n===fav)}</button></div>`; }).join('');
    return appTop(this.name)+`<div class="scroll"><div class="in"><div class="np" style="background:${musBg(i)}"><div class="art">${musArt(i)}<div class="eq${going?' go':''}">${'<i></i>'.repeat(9)}</div></div>
      <div class="ti"><small>${esc(s.name)}</small><h3>${esc(q?q.name:mus.on&&going?'Tuning in…':s.tag)}</h3><p>${esc(s.by)}</p></div>
      <div class="ct"><button type="button" data-act="step" data-v="-1" aria-label="Previous station">${musIco('prev')}</button><button type="button" class="pp" data-act="play" aria-label="${mus.on?'Pause':'Play'}">${musIco(mus.on?'pause':'play')}</button><button type="button" data-act="step" data-v="1" aria-label="Next station">${musIco('next')}</button></div>
      <label class="vo">${musIco('low')}<input type="range" min="0" max="100" step="1" data-k="vol" aria-label="Volume of the phone’s music">${musIco('high')}</label></div>
      ${say?`<div class="box nt">${esc(say)}</div>`:''}<p class="hint">${esc(musLoud())}</p>
      <div class="box ls"><h3>Stations</h3><p>The heart is your favourite. It comes first.</p>${L}</div></div></div>`; },
  act(a,v){ if(a==='play'){ sfx.click(); musPlay(!mus.on); } else if(a==='step'){ sfx.click(); musTurn(musAt()+(v==='-1'?-1:1)); } else if(a==='st'){ const n=+v; if(!ST[n]) return; sfx.click(); if(n===musAt()) musPlay(!mus.on); else musTurn(n); }
    else if(a==='fav'){ const n=+v,B=musBook(); if(!ST[n]) return; sfx.click(); B.st=musAt(); if(B.fav===n) delete B.fav; else B.fav=n; PHONE.dirty=true; } },
  input(k,v,e){ if(k!=='vol') return; musBook().vol=clamp(round(+v)||0,0,100); mus.slid=GAME.t; this.fill(e); },
  fill(e){ e.style.setProperty('--v',musVol()+'%'); }, after(v){ const e=v.querySelector('input[data-k=vol]'); if(e){ e.value=musVol(); this.fill(e); } },
  widget(){ if(!mus.on) return null; const h=musHold(),q=musSong(),s=ST[musAt()]; return h?{t:s.name,s:h==='car'?'Waits until you get out':h==='call'?'Waits for your call':'Waits until you lose the cops'}:{t:q?q.name:s.name,s:q?s.name:s.tag}; },
  tick(dt){ if(!mus.on&&!PHONE.on) return; if(mus.on&&(PL.dead||ENDING.k)){ mus.on=false; PHONE.dirty=true; }
    const s=musOn(); if(s&&RADIO.cur===s&&RADIO.song) mus.k={s,song:RADIO.song,i:RADIO.i,rng:RADIO.rng};
    mus.ear*=exp(-dt*.9); mus.d=approach(mus.d,s&&musLive()?.3:1,dt*.5);
    if((mus.nt-=dt)<0){ mus.nt=.4; const q=musSong(),key=[mus.on,!!s,musAt(),q?q.name:'',musSay(),AUD.mus,AUD.vol].join('|'); if(key!==mus.key&&PHONE.on&&(PHONE.app==='music'||PHONE.app==='home')&&(GAME.t-mus.slid>1.2||GAME.t<mus.slid)){ mus.key=key; PHONE.dirty=true; } } },
  reset(){ Object.assign(mus,{on:false,k:null,ear:0,d:1,nt:0,key:'',slid:0}); },
  css:`#phone .music .in{padding:2px 14px 20px;display:flex;flex-direction:column;gap:10px}
#phone .music .np{border-radius:24px;color:#fff;padding:18px 18px 16px;display:grid;gap:12px;justify-items:center;text-align:center;flex:none}
#phone .music .art{position:relative;width:148px;height:148px;border-radius:26px;background:#ffffff24;display:grid;place-items:center;overflow:hidden}#phone .music .art>svg{width:104px;height:98px;margin-top:-34px}
#phone .music .eq{position:absolute;left:18px;right:18px;bottom:12px;height:26px;display:flex;gap:4px;align-items:flex-end}#phone .music .eq i{flex:1;height:100%;border-radius:2px;background:#fff;transform:scaleY(.14);transform-origin:50% 100%}
#phone .music .eq.go i{animation:museq .9s ease-in-out infinite alternate}#phone .music .eq i:nth-child(2){animation-duration:.62s!important}#phone .music .eq i:nth-child(3){animation-duration:.78s!important;animation-delay:-.3s!important}#phone .music .eq i:nth-child(4){animation-duration:.5s!important;animation-delay:-.2s!important}#phone .music .eq i:nth-child(5){animation-duration:.7s!important;animation-delay:-.6s!important}#phone .music .eq i:nth-child(6){animation-duration:.56s!important}#phone .music .eq i:nth-child(7){animation-duration:.84s!important;animation-delay:-.4s!important}#phone .music .eq i:nth-child(8){animation-duration:.6s!important;animation-delay:-.1s!important}
@keyframes museq{from{transform:scaleY(.16)}to{transform:scaleY(1)}}@media(prefers-reduced-motion:reduce){#phone .music .eq.go i{animation:none;transform:scaleY(.55)}}
#phone .music .ti{min-width:0;width:100%}#phone .music .ti small{font-size:14px;font-weight:700;opacity:.9}#phone .music .ti h3{font:800 23px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:2px 0}#phone .music .ti p{font-size:15px;opacity:.92}
#phone .music .ct{display:flex;align-items:center;gap:22px}#phone .music .ct button{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:#fff}#phone .music .ct svg{width:32px;height:32px}#phone .music .ct .pp{width:68px;height:68px;background:#fff;color:#1d2327}#phone .music .ct .pp svg{width:36px;height:36px}
#phone .music .vo{display:flex;align-items:center;gap:8px;width:100%}#phone .music .vo svg{width:24px;height:24px;flex:none}#phone .music .vo input{flex:1;height:40px;-webkit-appearance:none;appearance:none;cursor:pointer}
#phone .music .vo input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#fff var(--v,80%),#ffffff55 var(--v,80%))}#phone .music .vo input::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#fff var(--v,80%),#ffffff55 var(--v,80%))}
#phone .music .vo input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-9px;border-radius:50%;background:#fff;box-shadow:0 1px 5px #0005}#phone .music .vo input::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 5px #0005}#phone .music .vo input:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:8px}
#phone .music .nt{font-size:15px;font-weight:600;background:#fdebef;color:#8a1f45}#phone .music .hint{font-size:13.500px;color:#5d666c;padding:0 6px}
#phone .music .ls{padding-bottom:8px}#phone .music .st{display:flex;align-items:center;margin:0 -10px;border-radius:14px}#phone .music .st.on{background:#fdebef}
#phone .music .pk{flex:1;min-width:0;display:flex;gap:12px;align-items:flex-start;text-align:left;padding:10px 4px 10px 10px}#phone .music .pk .ai{width:48px;height:48px}#phone .music .pk .ai svg{width:38px;height:38px}#phone .music .pk>div{min-width:0}#phone .music .pk b{display:block;font-size:16px}#phone .music .pk span{display:block;font-size:14px;color:#5d666c}#phone .music .pk small{display:block;font-size:13px;color:#6b747a}
#phone .music .hrt{flex:none;width:46px;height:46px;display:grid;place-items:center;color:#8a9298}#phone .music .hrt svg{width:25px;height:25px}
@media(max-height:620px){#phone.full .music .np{grid-template-columns:132px 1fr;text-align:left;justify-items:start;column-gap:18px;align-items:center}#phone.full .music .art{width:132px;height:132px;grid-row:span 2}#phone.full .music .art>svg{width:90px;height:90px;margin-top:-28px}#phone.full .music .ct{margin-left:-10px}#phone.full .music .vo{grid-column:span 2}}` };
