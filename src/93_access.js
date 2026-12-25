// ============================================================ easier to use: text size, colours, contrast, captions, touch, keyboard and controller
// The choices are on Settings, Reading and touch (accMenu), kept on the device with the other settings (SET). With everything left as it was, the game looks
// and plays exactly as it did: each part below only does something once it is switched on, apart from the keys and buttons in menus, the map and the phone.
// The rest of the game asks ACC.cb (colours for the colour-blind) and ACC.k (how much bigger the words are) in the few places that draw their own words or colours.
const ACC={ts:0,cb:0,hc:false,cap:false,read:0,run:null,aim:null,big:0,left:false,   // what is saved
  k:1,rk:1,nav:false,C:[],lay:{},natK:'',runOn:false,aimOn:false,padAim:false,pp:[],rep:{},capT:0,thT:30,ink:null};
const ACC_K=[1,1.2,1.4],ACC_READ=[1,1.6,2.4];
const accTouch=()=>INP.touch||(navigator.maxTouchPoints|0)>0;
const accSide=t=>ACC.left?t.replace(/left thumb|on the right/gi,m=>/^l/i.test(m)?m.replace(/left/i,k=>k==='Left'?'Right':'right'):m.replace('right','left')):t;   // words about which side of the screen, for the left-handed
const accTapAim=()=>ACC.aim??INP.touch;   // left alone it stays as it was: the aim button is a tap, the mouse and the controller are held

// ---------------------------------------------------------------- colours. Each set was put through a sum of what people with that sight see (Machado 2009): the
// closest two in a set are at least 19 apart there (CIEDE2000), where the usual ones come as close as 4. Shapes, letters and numbers say the same thing again
const ACC_PAL=(()=>{ const copy=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[...v]])); return [
  {B:copy(BADGE),H:copy(HUE),N:[...NCOL],lamp:null,ring:null,cop:null},
  {B:{ember:['#a8631a','#ffffff'],sulfur:['#ffd000','#10262a'],lagoon:['#2f7fe0','#ffffff'],red:['#ffffff','#10262a']},H:{ember:[1,.42,.04],sulfur:[1,.86,.2],lagoon:[.12,.45,1],red:[1,1,1]},
    N:['#ffff3c','#5f98ec','#d96a00','#e3ffff'],lamp:[[3.2,.9,.05],[3,2.6,.7],[.5,1.7,3.2]],ring:[[2.4,1.5,.3],[.5,1.5,2.8]],cop:['#ffffff','#0a46c8']},
  {B:{ember:['#b83a00','#ffffff'],sulfur:['#ff8cf0','#10262a'],lagoon:['#0b9aa6','#ffffff'],red:['#ffffff','#10262a']},H:{ember:[1,.22,.05],sulfur:[1,.6,.95],lagoon:[.05,.8,.85],red:[1,1,1]},
    N:['#ffb1ff','#22ccd4','#ff5a45','#a3ad55'],lamp:[[3.2,.2,.1],[3,2.2,2.5],[.1,2.4,2.5]],ring:[[2.6,1,.8],[.2,2.4,2.4]],cop:['#ff2a1a','#ffffff']}]; })();
function accColours(){ const P=ACC_PAL[ACC.cb],D=ACC_PAL[0]; for(const k in D.B) if(BADGE[k]) BADGE[k]=[...(P.B[k]||D.B[k])]; for(const k in D.H) if(HUE[k]) HUE[k]=[...(P.H[k]||D.H[k])];
  P.N.forEach((c,i)=>{ NCOL[i]=c; const k='frd'+i; if(HUE[k]){ const q=parseInt(c.slice(1),16); HUE[k]=[(q>>16)/255,(q>>8&255)/255,(q&255)/255]; BADGE[k]=[c,'#10262a']; } }); for(const m of NET.M) if(m&&m.tag) m.tag.style.setProperty('--c',NCOL[m.slot]); MAP.dirty=true; PHONE.dirty=true; }
const accPoly=(g,x,y,r,P)=>{ g.beginPath(); P.forEach(([a,b],i)=>i?g.lineTo(x+a*r,y+b*r):g.moveTo(x+a*r,y+b*r)); g.closePath(); };
const ACC_SH={dia:[[0,-1.25],[1.25,0],[0,1.25],[-1.25,0]],sq:[[-1,-1],[1,-1],[1,1],[-1,1]],tri:[[0,-1.3],[1.3,1],[-1.3,1]],hex:[[-1.15,0],[-.58,-1],[.58,-1],[1.15,0],[.58,1],[-.58,1]]};
const accLetter=(g,ch,x,y,r,c)=>{ g.fillStyle=c; g.font=`800 ${r*1.5}px ${TEXT}`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,x,y+r*.08); };
// marks on both maps. Bigger with the words; for the colour-blind the ones that had only a colour get a shape: a foe is a triangle with a !, a pin a diamond, a goal a square
{ const old=MAP.badge; MAP.badge=function(g,x,y,r,ch,c,ring){ r*=ACC.k; if(!ACC.cb||ch) return old.call(this,g,x,y,r,ch,c,ring); const b=BADGE[c]||BADGE.bone,foe=c==='red'; if(foe) r*=1.35; accPoly(g,x,y,r,foe?ACC_SH.tri:c==='sulfur'?ACC_SH.dia:ACC_SH.sq); g.lineJoin='round'; g.lineWidth=r*.75; g.strokeStyle='#10262a'; g.stroke(); g.fillStyle=b[0]; g.fill(); if(foe) accLetter(g,'!',x,y+r*.15,r,b[1]); };
  // friends: yellow is round, then a square, a diamond, a six-sided one. The letter is there for everybody
  const dot=NET.dot; NET.dot=function(g,m,x,y,r){ r*=ACC.k; if(!ACC.cb||!(m.slot%4)) return dot.call(this,g,m,x,y,r); r*=1.12; accPoly(g,x,y,r,[0,ACC_SH.sq,ACC_SH.dia,ACC_SH.hex][m.slot%4]); g.fillStyle=NCOL[m.slot]; g.fill(); g.lineWidth=r*.26; g.strokeStyle='#10262a'; g.stroke(); accLetter(g,[...m.name][0].toUpperCase(),x,y,r*.95,'#10262a'); }; }
// a police car, officer or helicopter on the small map (90_ui.js): blinks in the set's two colours and says P
function accCop(g,x,y,on,d){ const [a,b]=ACC_PAL[ACC.cb].cop,r=5.6*d*ACC.k; accPoly(g,x,y,r,ACC_SH.sq); g.fillStyle=on?a:b; g.fill(); g.lineWidth=1.6*d; g.strokeStyle='#10262a'; g.stroke(); accLetter(g,'P',x,y,r,on===(ACC.cb===1)?'#10262a':'#fff'); }
// a traffic lamp (50_traffic.js): s 0 red, 1 amber, 2 green. Red is a cross, amber a bar lying down, green one big round lamp
function accLamp(x,y,z,lx,lz,s){ const c=ACC_PAL[ACC.cb].lamp[s],q=(a,b,n)=>sprite(1,x+lx*a,y+b,z+lz*a,n,c[0],c[1],c[2],1); if(s===2){ q(0,0,.52); return; } if(s===1){ for(const a of [-.2,0,.2]) q(a,0,.2); return; } q(0,0,.2); for(const a of [-.2,.2]) for(const b of [-.2,.2]) q(a,b,.2); }
// the rings of the small games: 'now' or 'just right' was only a change from yellow to green, so it gets a second ring inside. fesRing (23p_festival.js) asks here
function accRing(x,y,z,r,cr,cg,cb,a){ const ok=cg>cr*1.15; if(!ok&&!(cr>cg*2.5)) return; const m=FES.M.ring; if(!m) return; for(const k of ok?[.6,.3]:[.75]){ const o=fxMesh(m,1,cr,cg,cb,a); if(o) M4.trs(o.m,x,y+.004,z,0,0,0,r*k,1,r*k); } }
{ const put=CRF.put; CRF.put=function(c,mesh,x,y,z,yaw,s,o){ if(ACC.cb&&CRF.M.berry0&&y===.4) for(const k of [0,1]) if(CRF.M['berry'+k]?.mesh===mesh) accHear('berry',k?'Red berries':'Green berries',undefined,undefined,.3,true);
    if(ACC.cb) for(const k of ['ring1','plcring1','qmark1','cup1','cup3']) if(CRF.M[k]&&CRF.M[k].mesh===mesh) put(c,mesh,x,y+.003,z,yaw,(s??1)*.55,o); return put(c,mesh,x,y,z,yaw,s,o); };
  // over a foe's head: two arrows, one above the other
  const dm=drawMarks; drawMarks=function(){ dm(); if(!ACC.cb||SNAP.on) return; for(const k of MARKS) if(k.c==='red'&&k.ent&&!k.ent.gone&&!k.ent.dead&&len2(k.x-CAM.x,k.z-CAM.z)<220){ const c=HUE.red,m=fxMesh(FXM.arrow,2,c[0],c[1],c[2],.95); if(m) M4.trs(m.m,k.x,k.y+(k.ent.H||1.9)+1.5+(.5+.5*sin(GAME.t*3))*.25,k.z,GAME.t*2,PI,0,.62); } }; }

// ---------------------------------------------------------------- captions: what you would hear, and where it is
const ACC_DIR=['ahead','ahead, right','right','behind, right','behind','behind, left','left','ahead, left'];
const accAng=(x,z)=>{ const dx=x-PL.x,dz=z-PL.z; return atan2(dx*CAM.rx+dz*CAM.rz,dx*sin(CAMR.yaw)+dz*cos(CAMR.yaw)); }, accDir8=a=>ACC_DIR[(round(a/(PI/4))+8)%8];
function accHear(k,t,x,z,d=2,must){ if(!ACC.cap&&!must||GAME.state!=='play'&&!NET.on) return; let c=ACC.C.find(q=>q.k===k); if(!c){ if(ACC.C.length>(ACC.ts&&innerWidth<500?1:2)){ const o=ACC.C.reduce((a,b)=>b.d<a.d?b:a); o.e.remove(); ACC.C.splice(ACC.C.indexOf(o),1); } c={k}; ACC.C.push(c); const e=c.e=$h('div','capr'); c.a=$h('i','','➤'); c.b=$h('b','',t); c.s=$h('span'); e.append(c.a,c.b,c.s); el('cap').append(e); c.fresh=true; }
  c.x=x; c.z=z; c.d=max(c.d||0,d*min(1.6,ACC.rk)); setT(c.b,t); c.a.hidden=x===undefined; if(c.fresh){ c.fresh=false; if(PHONE.on) UI.toast(t+(x===undefined?'':': '+accDir8(accAng(x,z)))); /* the phone may be in front of the captions */ } }
function accCaps(dt){ for(let i=ACC.C.length-1;i>=0;i--){ const c=ACC.C[i]; c.d-=dt; if(c.d<=0){ c.e.remove(); ACC.C.splice(i,1); continue; } if(c.x===undefined) continue; const a=accAng(c.x,c.z); setS(c.a,'transform',`rotate(${round(a/D2R/5)*5-90}deg)`); setT(c.s,accDir8(a)); }
  if(!ACC.cap||(ACC.capT-=dt)>0) return; ACC.capT=.25; let b=null,bd=150; for(const q of FLEET) if(q.siren&&!q.block&&!q.dead&&q!==PL.car){ const d=len2(q.x-PL.x,q.z-PL.z); if(d<bd){ bd=d; b=q; } } if(b) accHear('siren',bd<35?'Siren, very close':'Siren',b.x,b.z,.9); const h=LAW.heli; if(h&&!h.dead&&len2(h.x-PL.x,h.z-PL.z)<160) accHear('heli','Police helicopter',h.x,h.z,.9); }
{ const w=(o,k,f)=>{ const old=o[k]; o[k]=function(...a){ if(ACC.cap) f(...a); return old.apply(this,a); }; },far=(x,z)=>len2(x-PL.x,z-PL.z);
  w(sfx,'horn',c=>{ if(c&&c!==PL.car&&far(c.x,c.z)<55) accHear('horn','Car horn',c.x,c.z,1.6); });
  w(sfx,'shot',(x,y,z)=>{ if(x!==undefined&&far(x,z)>2.6&&far(x,z)<160) accHear('shot','Gunfire',x,z,2); });
  w(sfx,'boom',(x,y,z)=>{ if(x!==undefined&&!(GAME.party>0)&&far(x,z)<260) accHear('boom','Explosion',x,z,2.4); });
  w(sfx,'phone',()=>accHear('phone','Phone ringing',undefined,undefined,2.4)); w(psfx,'ring',()=>accHear('phone','Phone ringing',undefined,undefined,2.4)); w(psfx,'ping',()=>accHear('phone','Phone buzz',undefined,undefined,2)); }
// thunder, now and then while it rains hard: far off, only a sound, never a flash
function accThunder(dt){ if(!(SKY.rain>.55)||GAME.state!=='play'){ ACC.thT=max(ACC.thT,8); return; } if((ACC.thT-=dt)>0) return; ACC.thT=rr(28,70,R); const a=R()*TAU,x=PL.x+cos(a)*400,z=PL.z+sin(a)*400,near=R(); accHear('thunder',near>.6?'Thunder':'Thunder, far away',x,z,3.4); if(!AUD.on) return;
  const g=(.16+.2*near)*(1-.55*INT.k),o=AUD.out(g,clamp(cos(a)*CAM.rx+sin(a)*CAM.rz,-.6,.6)); for(let i=0;i<4;i++) N_(o,{t:i*.45+R()*.3,d:1.6+R()*1.4,f:190-i*25,f2:48,q:.5,g:1-i*.2,type:'lowpass',a:.08+.1*i}); }

// ---------------------------------------------------------------- time to read. Slower while there is time for it: with more than two lines waiting they go at the usual speed, or the talk would trail behind what happens
{ const say=UI.toast,big=UI.big,bark=UI.bark,tip=UI.tip,tipAt=UI.tipAt,up=UI.update,call=PHONE.callStep,heat=UI.heat;
  UI.toast=function(t,ms=3200){ say.call(this,t,ms*ACC.rk); }; UI.big=function(t,s,c,ms=2600){ big.call(this,t,s,c,ms*min(1.6,ACC.rk)); }; UI.bark=function(e,s){ bark.call(this,e,s); const b=this.barks[this.barks.length-1]; if(b) b.t*=ACC.rk; };
  UI.tip=function(h,t){ tip.call(this,h,t&&accSide(t)); this.tipT*=ACC.rk; }; UI.tipAt=function(){ if(!ACC.laid) tipAt.call(this); };
  UI.heat=function(n){ heat.call(this,n); setT(ACC.$n,n?`${n} of 5`:''); if(ACC.hn!==n){ ACC.hn=n; this.$flags.setAttribute('aria-label',`How badly the cops want you: ${n} of 5`); } };
  UI.update=function(dt){ const l=this.lines[0]; if(ACC.rk>1&&l&&this.lines.length<3) l.d+=dt*(1-1/ACC.rk); up.call(this,dt); accTick(dt); };
  PHONE.callStep=function(dt){ const k=this.cl; if(ACC.rk>1&&k&&k.st==='talk'){ k.talk+=dt*(1-1/ACC.rk); call.call(this,dt/ACC.rk); } else call.call(this,dt); }; }
let accSlow=0;
function accTick(dt){ accCaps(dt); accThunder(dt); accLay(dt); if((accSlow-=dt)>0) return; accSlow=.5; const p=INP.pad&&ACC.last==='pad'; setT(UI.$ask.firstElementChild,p?'X':'E'); setT(UI.$ask2.firstElementChild,p?'Y':'F'); setT(ACC.$t,p?'▲':'T'); if(ACC.cb) for(const m of NET.M) if(m&&m.tag&&m.tag.dataset.s!==String(m.slot)) m.tag.dataset.s=m.slot; }

// ---------------------------------------------------------------- hold or tap, for sprint and aim
function accHold(edge){ if(ACC.run){ const mv=K('KeyW')||K('KeyA')||K('KeyS')||K('KeyD')||K('ArrowUp')||K('ArrowDown')||K('ArrowLeft')||K('ArrowRight')||len2(INP.lx,INP.ly)>.35; if(HIT('ShiftLeft')||HIT('ShiftRight')||edge(10)) ACC.runOn=!ACC.runOn; ACC.still=mv?0:(ACC.still||0)+1; if(INP.tRun) ACC.runOn=true; if(ACC.still>12&&(!ACC.runOn||ACC.still>45)||PL.car||GAME.state!=='play') ACC.runOn=false; if(INP.touch) INP.tRun=ACC.runOn&&len2(INP.lx,INP.ly)>.35; else { INP.k.ShiftLeft=ACC.runOn; INP.k.ShiftRight=false; } if(INP.touch&&len2(INP.lx,INP.ly)<=.35) ACC.runOn=false; if(INP.pad) INP.pSprint=ACC.runOn||!PL.car&&!!(ACC.g&&ACC.g.buttons[0]&&ACC.g.buttons[0].pressed); }
  if(INP.pad&&!PL.car){ if(accTapAim()&&ACC.aim){ if(edge(6)) ACC.padAim=!ACC.padAim; if(GAME.state!=='play'||PL.wep===0) ACC.padAim=false; INP.aim=ACC.padAim; } } else ACC.padAim=false;
  if(ACC.aimOn&&(!INP.aim||PL.car)) ACC.aimOn=false; }
function accHoldInit(){ canvas.addEventListener('mousedown',e=>{ if(e.button!==2||INP.touch||!ACC.aim||!INP.aim) return; ACC.aimOn=!ACC.aimOn; INP.aim=ACC.aimOn; }); addEventListener('mouseup',e=>{ if(e.button===2&&ACC.aim&&!INP.touch) INP.aim=ACC.aimOn; });
  const b=UI.$touch.querySelector('[data-t=aim]'); if(!b) return; b.addEventListener('pointerdown',()=>{ if(!accTapAim()) INP.aim=true; }); const up=()=>{ if(!accTapAim()) INP.aim=false; }; b.addEventListener('pointerup',up); b.addEventListener('pointercancel',up); }

// ---------------------------------------------------------------- where the boxes of the HUD go once the words, or the buttons, are not where the drawing board had them.
// The bars, the money, the little map and the buttons stay put. Every other box is put as near as can be to its usual place where it covers none of them, the ones that matter most first.
// The card of the first day (93_guide.js) is one of them: when a message finds no room because of it, it shrinks to its heading, and if that isn't enough it goes away until the message has been
const ACC_BOX=['low','flags','job','guide','feed','tip','place'], ACC_SOFT=new Set(['guide','feed','tip','place']);
function accFree(){ for(const id of ACC_BOX){ const e=el(id); if(!e) continue; const s=e.style; for(const p of ['left','right','top','bottom','width','maxWidth','visibility','fontSize']) s[p]=''; e.classList.remove('one'); } ACC.laid=false; ACC.natK=''; ACC.lay={}; }
function accLay(dt){ const on=ACC.ts>0||INP.touch||innerHeight<520||innerWidth<620; if(!on){ if(ACC.laid) accFree(); return; } let lay=ACC.lay;
  if(lay.tip&&lay.tip.hid) UI.tipT+=dt; if(lay.feed&&(lay.feed.hid||lay.feed.one)) for(let i=UI.feed.length-(lay.feed.hid?1:2);i>=0;i--) UI.feed[i].t+=dt;   // what has no room now waits for it, nothing is lost
  const W=innerWidth,H=innerHeight,k=UI.$touch,mode=[W,H,ACC.ts,ACC.big,ACC.left,INP.touch,!!GUI.$].join(),big=UI.$big.classList.contains('on'),c_=e=>e.className+(e._t||''),sig=[mode,UI.lines[0]&&UI.lines[0].t,ACC.C.map(c=>c.k).join(),UI.feed.length,UI.$asks_||(UI.$asks_=el('asks')).textContent,c_(UI.$ask),c_(UI.$ask2),c_(UI.$job),c_(UI.$jobn),c_(UI.$jobt),UI.$clock.className,UI.$meter.className,c_(UI.$tip),UI.$flags.className,UI.$hide.className,!!PL.car,k.className,PHONE.on,c_(UI.$place),UI.$arm.className,UI.$gain.className,FES.act&&FES.rg?FES.act.k+FES.rg.L.length:'',GUI.on&&GUI.$.className+GUI.html,big].join('|'); ACC.layT=(ACC.layT||0)-dt; if(sig===ACC.sig&&ACC.layT>0) return; ACC.sig=sig; ACC.layT=.7; NET.tbx=null;
  if(ACC.natK!==mode){ accFree(); lay=ACC.lay; ACC.natK=mode; ACC.laid=true; ACC.pad=parseFloat(getComputedStyle(UI.$mini).left)||10; for(const id of ACC_BOX){ if(id==='feed'&&PHONE.on){ ACC.natK=''; continue; } const e=el(id); if(!e) continue; const c=getComputedStyle(e); ACC.lay[id]={nx:id==='flags'||id==='low'?null:e.offsetLeft,ny:id==='low'?null:e.offsetTop,nb:id==='low'?parseFloat(c.bottom)||0:0,r:id==='feed'&&!(parseFloat(c.left)<W*.3)}; } }
  const G=ACC.pad,O=[],add=(r,q=1)=>{ if(r.width>1&&r.height>1) O.push([r.left,r.top,r.right,r.bottom,q]); },see=(e,q)=>{ if(getComputedStyle(e).visibility!=='hidden') add(e.getBoundingClientRect(),q); }; for(const id of ['vitals','purse','mini','pbadge','arm','ride']) see(el(id)); if(INP.touch&&UI.$gain.classList.contains('on')) see(UI.$gain); if(INP.touch) for(const b of k.querySelectorAll('button')) see(b,12); if(big) for(const e of [UI.$bigt,UI.$bigs]){ const q=document.createRange(); q.selectNodeContents(e); add(q.getBoundingClientRect()); }
  // a ring that closes is worth a longer way, but never more than being covered altogether
  if(FES.act&&FES.rg&&FES.rg.a===FES.act) for(const q of FES.rg.L){ const p=project(q[0],q[1],q[2]); if(!p) continue; const r=q[3]*1.7/(p[2]*Math.tan(CAM.fov/2))*H/2,x=p[0]*W,y=p[1]*H; O.push([x-r,y-r*.7,x+r,y+r*.7,.04]); }
  const live={low:true,flags:UI.$flags.classList.contains('on'),job:/\b(on|bar)\b/.test(UI.$job.className),guide:GUI.on&&!big,feed:UI.feed.length>0&&!PHONE.on,tip:UI.$tip.classList.contains('on'),place:UI.$place.classList.contains('on')};
  // the best spot for a box w by h: [cost, x, y]. Anything over 4000 covers something
  const spot=(L,id,w,h)=>{ const nx=L.nx===null?(W-w)/2:L.r?W-G-w:L.nx,ny=L.ny===null?H-L.nb-h:L.ny,X=[nx,G,W-w-G,(W-w)/2],Y=[ny,G,H-h-G]; let best=[1e18,clamp(nx,4,max(4,W-w-4)),clamp(ny,4,max(4,H-h-4))]; if(L.x!==undefined){ X.push(L.x); Y.push(L.y); } for(const o of O){ X.push(o[2]+8,o[0]-w-8); Y.push(o[3]+6,o[1]-h-6); }
    for(const x of X){ if(x<4||x+w>W-4) continue; for(const y of Y){ if(y<4||y+h>H-4) continue; let c=abs(x-nx)+abs(y-ny)*1.3; if(x===L.x&&y===L.y) c-=30; for(const o of O){ if(c>=best[0]) break; const a=min(x+w,o[2])-max(x,o[0]),b=min(y+h,o[3])-max(y,o[1]); if(a>1&&b>1) c+=(4000+a*b*4)*o[4]; } if(c<best[0]) best=[c,x,y]; } } return best; };
  if(GUI.on&&big) GUI.$.style.visibility='hidden';
  const top_=ACC.C.length?el('cap'):UI.$line.classList.contains('on')?UI.$line:UI.$ask.classList.contains('on')||UI.$ask2.classList.contains('on')?UI.$asks_:null;   // the uppermost thing in 'low': only from there down is it in the way
  const O0=O.length; let g=0; for(let k_=0;k_<3;){ let bad=false; O.length=O0; for(const id of ACC_BOX){ if(!live[id]) continue; const e=el(id),L=lay[id],s=e.style,wp=id==='low'?'width':'maxWidth'; if(!L) continue; const f0=k_&&(id==='flags'||id==='low'||id==='job')?ACC.ts>1&&k_>1?'.69em':'.8em':''; s.width=s.maxWidth=''; if(id!=='low'){ s.left='0px'; s.right='auto'; /* how wide a box wants to be must not hang on where it was */ } s.fontSize=f0; e.classList.remove('one'); let w=e.offsetWidth,h=e.offsetHeight; if(!w||!h) continue; let B=[...spot(L,id,w,h),w,h,'',false,f0]; const w0=w;
    if(id==='guide'){ if(g||B[0]>90) for(const [one,q] of [[false,''],[false,round(w0*.8)+'px'],[true,'']]){ if(g&&!one) continue; if(!one&&!q) continue; if(one&&g) B[0]=1e18; e.classList.toggle('one',one); s.maxWidth=q; w=e.offsetWidth; h=e.offsetHeight; const c=spot(L,id,w,h); c[0]+=one?300:60; if(c[0]<B[0]) B=[...c,w,h,q,one,'']; } }
    else if(B[0]>=4000&&id!=='flags') for(const [one,f] of id==='feed'?[[false,''],[true,'']]:id==='job'||id==='low'?[[false,f0],[false,f0||'.8em']]:[[false,'']]){ e.classList.toggle('one',one); s.fontSize=f; for(const v of [w0*.82,w0*.66,max(140,w0*.52),W-2*G]){ if(v<140) continue; const q=round(v)+'px'; s[wp]=q; w=e.offsetWidth; h=e.offsetHeight; const c=spot(L,id,w,h); c[0]+=f?300:60; if(c[0]<B[0]) B=[...c,w,h,q,one,f]; if(B[0]<4000) break; } if(B[0]<4000) break; }
    const [c,x,y]=B; if(c>=4000&&!ACC_SOFT.has(id)&&(id!=='low'||top_)) bad=true; w=B[3]; h=B[4]; s[wp]=B[5]; s.fontSize=B[7]; e.classList.toggle('one',B[6]); L.x=x; L.y=y; L.one=B[6]; L.hid=c>=4000&&ACC_SOFT.has(id); s.visibility=L.hid?'hidden':''; if(L.hid) continue; if(id!=='low') O.push([x,y,x+w,y+h,1]);
    if(id==='low'){ s.left=x+w/2+'px'; s.bottom=H-y-h+'px'; if(top_) O.push([x,y+top_.offsetTop,x+w,y+h,1]); } else if(id==='flags'){ s.left=x+w/2+'px'; s.top=y+'px'; } else if(id==='feed'&&x+w/2>W/2){ s.left='auto'; s.right=W-x-w+'px'; s.top=y+'px'; } else { s.left=x+'px'; s.right='auto'; s.bottom='auto'; s.top=y+'px'; } }
    const off=id=>{ live[id]=false; lay[id].hid=true; el(id).style.visibility='hidden'; };
    if(bad){ k_++; for(const id of ACC_SOFT) if(live[id]) off(id); } else if(live.guide&&!lay.guide.hid&&(live.feed&&lay.feed.hid||live.tip&&lay.tip.hid)){ if(++g>1) off('guide'); } else break; } }
{ const lines=PHONE.lines; PHONE.lines=function(on){ for(const p of ['left','right','top','bottom']) UI.$feed.style[p]=''; UI.$feed.style.maxWidth=UI.$feed.style.visibility=''; UI.$feed.classList.remove('one'); ACC.lay.feed&&(ACC.lay.feed.hid=ACC.lay.feed.one=false); ACC.sig=''; lines.call(this,on); };
  // the phone with bigger words is a bigger phone: its whole screen grows, and it gets wider where the window has room, so that every app keeps the width it was drawn for. On a narrow window it takes the whole screen
  PHONE.fit=function(){ const W=innerWidth,H=innerHeight,k=min(1.15,(H-28)/744,W*(W<=430?.97:.92)/364),T=ACC.k; let full=k<.62,z=1,w=360; if(T>1){ if(W<560) full=true; if(full) z=min(T,max(1,W/288),max(1.15,H/300)); else { w=min(22+338*T,W*.92/k); z=min(T,(w-22)/300); } }
    const s=this.$.style; setC(this.$,'full',full); const in_=(full?min(440*z,W):w-22)/z; setC(this.$,'short',T>1&&(full?H:718)/z<640); setC(this.$,'wide',in_>=400); setC(this.$,'nar',in_<324); s.setProperty('--pk',full?1:k.toFixed(3)); s.setProperty('--pz',z.toFixed(3)); s.setProperty('--pw',round(w)+'px'); }; }

// ---------------------------------------------------------------- keys and controller: in menus, on the map and on the phone
const accSee=b=>{ const r=b.getBoundingClientRect(); return r.width>0&&r.height>0&&!b.closest('[hidden]'); };
const accAll=()=>PHONE.on?[...PHONE.$s.querySelectorAll('button,input')].filter(accSee):GAME.state==='map'?[...UI.$map.querySelectorAll('button')].filter(accSee):[];
const accNow=()=>{ const a=document.activeElement; return a&&a.classList&&(PHONE.on?PHONE.$s.contains(a):UI.$map.contains(a))?a:null; };
function accFocus(b){ for(const o of document.querySelectorAll('.accf')) o.classList.remove('accf'); if(!b){ const a=accNow(); if(a) a.blur(); accCross(); return; } ACC.nav=true; b.classList.add('accf'); b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest',inline:'nearest'}); accCross(); }
const accFirst=()=>{ const L=accAll(); return L.find(b=>b.tagName==='BUTTON'&&!b.classList.contains('back')&&!b.classList.contains('hb'))||L[0]; };
function accSeq(d){ const L=accAll(); if(!L.length) return; const i=L.indexOf(accNow()); if(GAME.state==='map'){ const n=i+d; accFocus(n<0&&i<0?L[L.length-1]:n<0||n>=L.length?null:L[n]); sfx.move(); return; } accFocus(i<0?accFirst():L[(i+d+L.length)%L.length]); sfx.move(); }
// the nearest thing that way; where there is none, the page moves on
function accGo(dx,dy){ const a=accNow(); if(!a){ accFocus(accFirst()); return; } const p=a.getBoundingClientRect(),cx=(p.left+p.right)/2,cy=(p.top+p.bottom)/2; let best=null,bc=1e9; for(const b of accAll()){ if(b===a) continue; const r=b.getBoundingClientRect(),x=(r.left+r.right)/2-cx,y=(r.top+r.bottom)/2-cy,f=x*dx+y*dy; if(f<4) continue; const gap=dx?max(0,max(r.top-p.bottom,p.top-r.bottom)):max(0,max(r.left-p.right,p.left-r.right)),off=dx?abs(y):abs(x); if(dx&&gap>6) continue; const c=f+gap*3+off*.25; if(c<bc){ bc=c; best=b; } }
  const s=a.closest('.scroll,.pages,.hs')||PHONE.$v.querySelector('.scroll'); if(best&&dy&&s&&s.contains(a)){ const q=best.getBoundingClientRect(),R_=s.getBoundingClientRect(),more=dy>0?s.scrollTop<s.scrollHeight-s.clientHeight-2:s.scrollTop>2; if(more&&(!s.contains(best)||abs(q.top-p.top)>R_.height)) best=null; }   // words before the next button, or before the tabs below: read them first
  if(best){ accFocus(best); sfx.move(); } else if(dy&&s) s.scrollTop+=dy*140; }
function accPress(){ const a=accNow(); if(!a){ if(GAME.state==='map') accPick(); else accFocus(accFirst()); return; } if(a.tagName==='INPUT') return; if(a.getAttribute('aria-disabled')==='true') sfx.dry(); const i=accAll().indexOf(a); a.click(); if(GAME.state==='map'&&!UI.$map.contains(document.activeElement)){ const L=accAll(); accFocus(L[min(i,L.length-1)]); } }
// a redraw of the phone's page puts new buttons there: the frame goes back round the same one
const accSig=b=>b.dataset.act?b.dataset.act+'|'+(b.dataset.v||''):b.className+'|'+(b.getAttribute('aria-label')||'');
{ const draw=PHONE.render; PHONE.render=function(){ const a=ACC.nav&&this.on?accNow():null,in_=a&&this.$v.contains(a)&&a.tagName!=='INPUT',at=this.app+(this.sub||''),sg=in_?accSig(a):'',i=in_?accAll().indexOf(a):-1; draw.call(this); if(!ACC.nav||!this.on||a&&!in_||a&&a.isConnected&&document.activeElement===a) return; if(document.activeElement&&document.activeElement.tagName==='INPUT') return; const L=accAll(); if(!L.length) return;
    let b=in_?L.find(q=>accSig(q)===sg):null; if(!b&&at===ACC.at&&i>=0) b=L[min(i,L.length-1)]; ACC.at=this.app+(this.sub||''); if(!b||a&&a.classList.contains('back')&&!L.includes(b)) b=b||accFirst(); if(b){ b.classList.add('accf'); b.focus({preventScroll:true}); if(at!==ACC.at0) b.scrollIntoView({block:'nearest'}); ACC.at0=at; } }; }
// the middle of the map is where the keys and the controller point
function accCross(){ const x=ACC.$x; if(!x) return; const on=GAME.state==='map'&&ACC.nav&&!accNow(); setC(x,'on',on); if(on){ const c=UI.$mapc; x.style.left=c.clientWidth/2+'px'; x.style.top=c.clientHeight/2+'px'; } if(GAME.state==='map'&&ACC.nav) setT(UI.$map.querySelector('.how'),ACC.last==='pad'?'Left stick moves the map, A sets a waypoint in the middle. D-pad for the list, triggers to zoom.':'Arrows move the map, Enter sets a waypoint in the middle. Tab for the list, + and − to zoom.'); }
function accPick(){ const near=p=>len2(p.x-MAP.x,p.z-MAP.z)*MAP.k<18; if(MAP.way&&near(MAP.way)) MAP.clear(); else { const h=[...MAP.icons(),...herIcons()].find(near); h?MAP.set(h.x,h.z):MAP.set(MAP.x,MAP.z); } UI.list(); }
// menus: up and down the list. Words too long for the window come past first, and a field to type in is above the first line
const accLong=()=>[...document.querySelectorAll('#panel .chit,#panel .keys,#panel .prose')].find(e=>e.scrollHeight>e.clientHeight+3&&/auto|scroll/.test(getComputedStyle(e).overflowY));
function accMove(d){ const t=UI.top,n=t&&t.m?t.m.items.length:0; if(!n) return; const s=t.root===UI.$panel?accLong():null,end=d<0?t.sel===0:t.sel===n-1; if(s&&end&&(d<0?s.scrollTop>2:s.scrollTop<s.scrollHeight-s.clientHeight-2)){ s.scrollTop+=d*110; return; } if(d<0&&t.sel===0){ const f=t.root.querySelector('.fld input'); if(f&&document.activeElement!==f){ f.focus(); f.scrollIntoView({block:'nearest'}); return; } } if(n>1) UI.move(d); }
{ const draw=UI.draw,q=()=>document.querySelector('#panel .chit'); UI.draw=function(fresh){ const c=q(),r=c&&c.querySelector('.rows'),y=c?[c.scrollTop,r?r.scrollTop:0]:[0,0]; draw.call(this,fresh); const n=q(); if(!n||this.top.root!==this.$panel) return; if(fresh){ if(this.top.sel===0) n.scrollTop=0; return; } n.scrollTop=y[0]; const R_=n.querySelector('.rows'); if(R_) R_.scrollTop=y[1]; const b=n.querySelector('.row.sel'); if(b) b.scrollIntoView({block:'nearest'}); }; }
function accKey(e){ const c=e.code,s=GAME.state,I=e.target&&e.target.tagName==='INPUT',word=I&&e.target.type!=='range',ar={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[c]; ACC.last='key'; if(e.ctrlKey||e.altKey||e.metaKey) return false; const go=/^(Enter|NumpadEnter|Space)$/.test(c);
  if(s==='play'&&PHONE.on){ if(c==='Tab'){ accSeq(e.shiftKey?-1:1); return true; } if(ar){ if(I&&ar[0]) return false; accGo(...ar); return true; } if(go&&!word){ if(!e.repeat) accPress(); return true; } if(/^Page(Up|Down)$/.test(c)){ const q=PHONE.$v.querySelector('.scroll,.hs'); if(q) q.scrollTop+=(c==='PageUp'?-1:1)*q.clientHeight*.8; return true; } return false; }
  if(s==='map'){ ACC.nav=true; if(c==='Tab'){ accSeq(e.shiftKey?-1:1); return true; } if(ar&&accNow()){ if(ar[1]) accSeq(ar[1]); else accFocus(null); return true; } if(go||c==='KeyE'){ if(!e.repeat) accPress(); return true; } setTimeout(accCross,0); return false; }
  if(!UI.stack.length||s==='play'||s==='boot') return false; if(c==='Tab'){ if(I) UI.select(e.shiftKey?UI.top.m.items.length-1:0); else accMove(e.shiftKey?-1:1); return true; } if(I) return false; if(c==='ArrowUp'||c==='ArrowDown'||c==='KeyW'||c==='KeyS'){ accMove(c==='ArrowUp'||c==='KeyW'?-1:1); return true; }
  if(/^(PageUp|PageDown|Home|End)$/.test(c)){ const q=accLong(); if(q) q.scrollTop+=(c==='PageUp'?-.8:c==='PageDown'?.8:c==='Home'?-99:99)*q.clientHeight; else if(c==='Home'||c==='PageUp') UI.select(0); else UI.select(UI.top.m.items.length-1); return true; } return false; }
// the controller. What it does while you play is in 60_player.js (pollPad); this looks at the same buttons, and takes the ones meant for a menu, the map or the phone
const ACC_PAD={0:'Space',1:'KeyR',2:'KeyE',3:'KeyF',4:'KeyQ',8:'KeyM',9:'KeyP',11:'KeyH',12:'KeyX',13:'KeyZ',14:'KeyQ',15:'KeyC'};
function accPad(dt){ let g=null; if(INP.pad){ try{ for(const p of navigator.getGamepads?.()||[]) if(p&&p.connected&&p.axes.length>=4){ g=p; break; } }catch(_){ } } ACC.g=g; const b=i=>!!g&&(i===6||i===7?(g.buttons[i]?.value||0)>.4:!!g.buttons[i]?.pressed),pp=ACC.pp,edge=i=>b(i)&&!pp[i]; accHold(edge);
  if(g){ const s=GAME.state,ph=s==='play'&&PHONE.on,mp=s==='map',mn=!ph&&!mp&&s!=='play'&&s!=='boot'&&UI.stack.length>0,dz=v=>abs(v)<.3?0:v; if(g.buttons.some((q,i)=>b(i))||g.axes.slice(0,4).some(v=>abs(v)>.5)) ACC.last='pad';
    if(s==='play'&&!ph&&edge(12)&&(!PL.car||PL.pass)&&!PL.dead&&!GAME.hold&&!FES.act&&!CRF.A){ INP.hit.KeyX=false; INP.hit.KeyT=true; ACC.nav=true; }
    else if(ph||mp||mn){ for(const i in ACC_PAD) if(edge(+i)) INP.hit[ACC_PAD[i]]=false; const X=dz(g.axes[0]),Y=dz(g.axes[1]),D=[b(14)||!mp&&X<-.6,b(15)||!mp&&X>.6,b(12)||!mp&&Y<-.6,b(13)||!mp&&Y>.6],go=i=>{ const q=ACC.rep; if(!D[i]){ q[i]=0; return false; } if(!q[i]){ q[i]=.42; return true; } q[i]-=dt; if(q[i]<=0){ q[i]=.13; return true; } return false; },L=go(0),R_=go(1),U=go(2),N=go(3),ry=dz(g.axes[3]);
      if(ph){ INP.mx=INP.my=0; const a=accNow(),sl=a&&a.type==='range'; if(sl&&(L||R_)){ const st=+a.step||1; a.value=+a.value+(R_?1:-1)*max(st,((+a.max||100)-(+a.min||0))/20); a.dispatchEvent(new Event('input',{bubbles:true})); a.dispatchEvent(new Event('change',{bubbles:true})); } else if(L) accGo(-1,0); else if(R_) accGo(1,0); if(U) accGo(0,-1); else if(N) accGo(0,1); if(ry){ const q=PHONE.$v.querySelector('.scroll,.hs'); if(q) q.scrollTop+=ry*dt*900; } if(edge(0)) accPress(); else if(edge(1)) PHONE.back(); else if(edge(3)||edge(9)) PHONE.close(); }
      else if(mp){ const v=dt*560/MAP.k; if(X||Y){ if(accNow()) accFocus(null); MAP.x+=X*v; MAP.z+=Y*v; MAP.dirty=true; ACC.nav=true; accCross(); } const zz=(b(7)?1:0)-(b(6)?1:0); if(zz) UI.zoom(1+zz*dt*1.8); if(U) accSeq(-1); else if(N) accSeq(1); if(edge(0)||edge(2)){ ACC.nav=true; accPress(); accCross(); } else if(edge(1)||edge(8)||edge(9)) UI.closeMap(); }
      else { if(U) accMove(-1); else if(N) accMove(1); else if(L||R_){ const i=UI.top.m.items[UI.top.sel]; if(i&&i.adj&&!i.off){ i.adj(L?-1:1); sfx.move(); UI.draw(); } } const q=ry&&accLong(); if(q) q.scrollTop+=ry*dt*900; if(edge(0)||edge(2)) UI.choose(); else if(edge(1)||edge(9)&&s==='pause') UI.back(); } } else ACC.rep={}; ACC.pp=g.buttons.map((q,i)=>b(i)); } else ACC.pp=[]; }
{ const poll=pollPad; pollPad=function(dt){ poll(dt); accPad(dt); }; KEYS.push(['In menus, on the map and the phone','Arrows, Tab and Enter']); PADK.push(['Phone, on foot','D-pad up'],['In menus, on the map and the phone','D-pad or stick, A and B']); }

// ---------------------------------------------------------------- the page in Settings
const accRow=()=>[{t:'Reading and touch',d:'Text size, colours, captions, buttons',act(){ UI.push(accMenu); }}];   // the one line in setMenu (90_ui.js)
function accMenu(){ const on=b=>b?'On':'Off',go=(k,n)=>d=>{ ACC[k]=(ACC[k]+d+n)%n; accApply(); SET.write(); },flip=k=>()=>{ ACC[k]=!ACC[k]; accApply(); SET.write(); },T=accTouch(); return {title:'Reading and touch',sub:'Saved on this device.',items:[
  {t:'Text size',v:['Normal','Large','Largest'][ACC.ts],adj:go('ts',3)},
  {t:'Strong contrast',d:'Dark plates behind words',v:on(ACC.hc),adj:flip('hc')},
  {t:'Colour-blind help',d:ACC.cb?'Other colours, with shapes and numbers':'For maps, bars, lights and games',v:['Off','Red-green','Blue-yellow'][ACC.cb],adj:go('cb',3)},
  {t:'Captions for sounds',d:'Sirens, horns, shots, thunder, the phone',v:on(ACC.cap),adj:flip('cap')},
  {t:'Time to read',d:'How long talk and messages stay',v:['Normal','Longer','Longest'][ACC.read],adj:go('read',3)},
  {t:'Sprint',d:INP.touch?ACC.run?'Push the stick far once and keep running':'Keep the stick pushed far':ACC.run?'Press once, and again to stop':'Keep the button down',v:ACC.run?'Tap':'Hold',adj(){ ACC.run=!ACC.run; accApply(); SET.write(); }},
  {t:'Aim',d:accTapAim()?'Press once, and again to stop':'Keep the button down',v:accTapAim()?'Tap':'Hold',adj(){ ACC.aim=!accTapAim(); accApply(); SET.write(); }},
  ...(T?[{t:'Touch buttons',v:['Normal','Bigger'][ACC.big],adj:go('big',2)},{t:'Left-handed',d:'Stick on the right, buttons on the left',v:on(ACC.left),adj:flip('left')}]:[]),
  {t:'Back to normal',d:'Puts everything on this page back',act(){ accLoad({}); accApply(); SET.write(); UI.draw(); }}]}; }

// ---------------------------------------------------------------- how it all looks. .tx is bigger words (tx1, tx2), .cbx colour help, .hc strong contrast, .bigt bigger buttons, .lefty left-handed
const ACC_CSS=`
#cap{display:flex;flex-direction:column;align-items:center;gap:.25em}
.capr{display:flex;align-items:center;gap:.5em;background:#10262ae6;padding:.2em .7em .26em;font-weight:600}.capr i{font-style:normal;color:var(--sulfur);line-height:1}
.accn{display:none}.cbx #flags .accn{display:block;margin-top:.1em;text-shadow:0 1px 2px #10262a,0 0 6px #10262a}
.accx{position:absolute;display:none;width:34px;height:34px;margin:-17px;pointer-events:none;background:linear-gradient(#10262a,#10262a) 50% 0/4px 12px no-repeat,linear-gradient(#10262a,#10262a) 50% 100%/4px 12px no-repeat,linear-gradient(#10262a,#10262a) 0 50%/12px 4px no-repeat,linear-gradient(#10262a,#10262a) 100% 50%/12px 4px no-repeat;filter:drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff)}.accx.on{display:block}
#phone .accf{outline:3px solid #fff;outline-offset:1px;box-shadow:0 0 0 2px #10262a,0 0 0 7px #10262a}#phone button:is(.rowl,.plc,.app).accf,#phone :is(.tabs,.chips) button.accf{outline-offset:-5px;box-shadow:inset 0 0 0 2px #10262a,inset 0 0 0 8px #10262a}
#phone .hb.accf{border-radius:14px;outline-offset:-4px;box-shadow:none}
#map .accf,#mapbar button.accf:focus-visible{outline:3px solid #b8220c;outline-offset:-3px}#mapbar button.accf{outline-color:var(--sulfur)}
#panel .fld input:focus{outline:3px solid #b8860b}

.tx{--u:calc(clamp(15px,.62vw + .72vh,21px)*var(--ts))}
html.tx,html.tx body{font-size:calc(17px*var(--ts))}
.tx h1{font-size:clamp(72px,15vmin,196px)}
.tx #big b{font-size:clamp(52px,9.2vw,126px)}
.tx #tmenu .row .t{font-size:1.4rem}
.tx .chit h2,.tx #mapside h2{font-size:clamp(34px,1.9rem,46px);overflow-wrap:anywhere}
.tx .chit header strong{font-size:1.25rem}
.tx #panel{align-items:flex-start}.tx .chit{margin:auto 0;width:min(calc(30rem - 60px),100%);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#10262a80 transparent}.tx .chit>*{flex:none}.tx .rows,.tx .keys{overflow:visible}
.tx .row .v b{width:44px}
.tx .bd{width:calc(27px*var(--ts));height:calc(27px*var(--ts))}
.tx #map{grid-template-columns:1fr min(19rem,42vw)}
.tx #job,.tx #tip{max-width:min(19em,56vw)}.tx #line{max-width:100%}
.tx #vitals{width:min(16em,51vw)}.tx #cash{font-size:1.8em}.tx #tod{font-size:.86em}
.tx .touch #job,.tx .touch #tip{max-width:min(19em,74vw)}
.tx #feed{max-width:min(20em,62vw)}
.tx #tune{display:none}
#guide.one :is(.gx,.gm,.gw){display:none}
.touch #gain{position:absolute;top:100%;right:58px;height:auto;width:max-content;max-width:calc(100vw - 2*var(--pad) - 180px);white-space:normal}.touch #gain.on{background:#10262a;padding:.12em .5em .2em}.hc .touch #gain.on{background:#081416}.bigt .touch #gain{right:68px;max-width:calc(100vw - 2*var(--pad) - 190px)}
#feed.one .toast:not(:last-child){display:none}
.tx #phone .rowl .tx span,.tx #phone .plc .tx b{white-space:normal}.tx #phone .rowl .tx span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.tx #phone.short .call{padding-top:44px;padding-bottom:52px}.tx #phone.short.wide .top:has(~.scroll .pad){display:none}.tx #phone.short.wide .fmap{min-height:60px}.tx #phone.short.wide .fmap .back{top:36px}.tx #phone.short.wide .fmap~.card{gap:7px;padding:10px 16px 4px;margin-top:-18px}.tx #phone.short.wide .opt{padding:6px 12px}.tx #phone.nar .dock .app{font-size:12px}#phone .explore .inp input,#phone .friends .fldb input{height:44px}#phone .explore .chips button,#phone .gigs .chips button{min-height:44px}.tx #phone.nar .home{padding-left:14px;padding-right:14px}.tx #phone.nar .pages .grid{grid-template-columns:repeat(3,1fr)}.tx #phone.nar .dock{padding:12px 4px}.tx #phone.nar .dock .grid{gap:0;grid-template-columns:repeat(4,minmax(0,1fr))}.tx #phone.nar .dock .app i{width:48px;height:48px}.tx #phone.nar .dock .app{letter-spacing:-.02em}
.tx #asks,.touch #asks{min-height:0}.tx #asks button{max-width:100%}.tx #phone .weather .two{grid-template-columns:repeat(2,minmax(0,1fr))}.tx #phone.nar .weather .two .box{column-gap:6px;padding:12px 10px}
.tx .fld input.code{font-size:1.5rem}
.tx #phone .scr{zoom:var(--pz,1)}
.tx #phone:not(.full) .dev{width:var(--pw,360px)}
.tx #pnote{font-size:.95em}
.tx #place{white-space:normal;text-wrap:balance;font-size:1.4em;max-width:60vw}
@media(max-width:640px){:is(.tx,.bigt) .touch #big{right:62px}.bigt .touch #big{right:76px}.tx .vit{grid-template-columns:2.7em 1fr auto;padding:0 .4em 0 .5em}.tx .vit span{letter-spacing:0;font-size:.76em}.tx #map{grid-template-columns:1fr;grid-template-rows:1fr minmax(150px,46%)}.tx .chit header,.tx .row,.tx .fld,.tx .keys,.tx .prose{padding-left:18px;padding-right:14px}
  .tx .row:has(.v){grid-template-columns:1fr}.tx .row .v{grid-column:1;grid-row:auto;justify-self:start;margin-left:-12px}.tx .row .v em{min-width:4em}.tx .row .t:not(:has(+.d)){grid-row:auto}.tx .row .p{grid-row:1/span 2}
  .tx .keys table:not(:has(td+td)) tr{display:grid}.tx .keys table:not(:has(td+td)) td{text-align:left}}
@media(max-height:480px){.tx .touch #vitals{width:min(14em,40vw)}.touch #dash{right:122px}.tx .touch #dash{top:calc(var(--pad) + 3.6em)}.tx #touch [data-t=pause]{top:80px}.tx #touch [data-t=map],.tx #touch [data-t=phone]{top:134px}.tx h1{font-size:52px}.tx #tmenu{width:min(34rem,94vw)}.tx #tmenu .row .t{font-size:1.2rem}.tx .chit{width:min(34rem,100%)}.tx #title{overflow:auto}}

.cbx #varm .fill{background-image:repeating-linear-gradient(115deg,#0000 0 5px,#10262a99 5px 8px)}
.cbx .up .cloth{stroke-width:2.6}.cbx .cloth{stroke-dasharray:3 2.4}.cbx .up .cloth{stroke-dasharray:none}
.cb1{--ember:#a8631a;--hot:#ffb04a;--sulfur:#ffe14a;--lagoon:#1f62b8}.cb1 #vhp .fill{background-color:#ff9a1f}.cb1 #varm .fill{background-color:#4da3ff}.cb1 .up .cloth{fill:#ff9a1f}.cb1 #big.lagoon b{color:#8cc4ff}
.cb2{--ember:#b83a00;--hot:#ff8a6a;--sulfur:#ffb8f2;--lagoon:#0b747d}.cb2 #vhp .fill{background-color:#ff5038}.cb2 #varm .fill{background-color:#2fd4d0}
.cbx .bd.ember{background:var(--ember)}.cb1 .bd.sulfur{background:#ffd000}.cb2 .bd.sulfur{background:#ff8cf0}
.cbx .tag b::before{margin-right:.35em;color:var(--c)}.cbx .tag[data-s="0"] b::before{content:"●"}.cbx .tag[data-s="1"] b::before{content:"■"}.cbx .tag[data-s="2"] b::before{content:"◆"}.cbx .tag[data-s="3"] b::before{content:"⬢"}
.cbx #hitm.kill{width:34px;height:34px;margin:-17px}

.hc #purse,.hc #ride.on,.hc #arm.on,.hc #grab,.hc #hide,.hc #big b:not(:empty),.hc #big span:not(:empty){background:#081416;text-shadow:none}
.hc #purse{padding:.3em .55em;margin:calc(var(--u)*-.3) calc(var(--u)*-.4) 0 0}.hc #gain:not(.on){display:none}.hc #gain.on{animation-name:accg}@keyframes accg{0%,85%{opacity:1}100%{opacity:0}}
.hc #ride.on,.hc #arm.on{padding:.3em .55em}.hc #hide{padding:.25em .5em .35em}.hc #grab{padding:.35em .6em .5em}
.hc #big b,.hc #big span{width:fit-content;margin-inline:auto;padding:.06em .22em .1em}.hc #big span{padding:.2em .6em}
.hc #place{text-shadow:none;background:#081416;padding:.2em .4em}
.hc :is(.vit,#job,#line,#asks button,.toast,.tag b,#pbadge,.capr){background:#081416}.hc #phone .toast{background:#081416}
.hc :is(#tip,.bub){background:#fff;color:#000}.hc .bub{box-shadow:0 0 0 2px #000}.hc .bub::after{border-top-color:#fff}
.hc .trk{background:#ffffff30;box-shadow:inset 0 0 0 1px #fff}
.hc #flags .cloth{stroke:#fff;stroke-width:2.4}.hc .cloth{fill:#081416}.hc .up .cloth{fill:var(--ember)}.hc .row5{filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000)}
.hc #flags .accn{background:#081416;width:fit-content;margin-inline:auto;padding:.05em .5em}
.hc #title{background:#081416d9}.hc #tmenu .row{text-shadow:none;border-top-color:#fff}.hc #tmenu .row:not(.sel) .d{color:#fff}
.hc #panel{background:#081416c0}.hc .chit,.hc #mapside{--bone:#fff}.hc :is(.chit header p,.row .d,#mapside .how){color:#10262a}.hc .row{border-top:1px solid #10262a}.hc #panel .row.sel .d,.hc #tmenu .row .d{color:#fff}.hc #tmenu .row.sel .d{color:#10262a}
.hc .row[aria-disabled]{opacity:1}.hc .row[aria-disabled] .t{text-decoration:line-through}.hc .leg{border-top:1px solid #10262a}
.hc #touch button{background:#081416e6;border-color:#fff}.hc #touch button.dn{background:#fff}.hc #touch.aimed [data-t=aim]{background:var(--ember)}.hc #stick{background:#08141699;border-color:#fff}
.hc #cross i{box-shadow:0 0 0 1.5px #000}
.hc #phone .btn.g,.hc #phone .f-head{--g:#0b5f30}.hc #phone .btn[aria-disabled=true]{opacity:.7}.hc #phone .rowl.off{opacity:.75}.hc #phone .wid,.hc #phone .dock{background:#081416c0}

.touch #dash{z-index:1}.touch #purse{z-index:2}
.bigt .touch #dash{right:82px}.bigt #touch{zoom:1.25}.bigt #stick{zoom:.8}
.lefty #touch :is([data-t=fire],[data-t=aim],[data-t=jump],[data-t=wep],[data-t=car],[data-t=gas],[data-t=brake],[data-t=hb],[data-t=horn],[data-t=radio]){right:auto}
.lefty [data-t=fire]{left:22px}.lefty [data-t=aim],.lefty [data-t=wep]{left:104px}.lefty [data-t=jump],.lefty [data-t=car],.lefty [data-t=hb]{left:30px}.lefty [data-t=gas]{left:20px}.lefty [data-t=brake],.lefty [data-t=radio]{left:108px}.lefty [data-t=horn]{left:184px}
.lefty .touch #phone:not(.full) .dev{right:auto;left:max(5vw,24px);transform-origin:0 50%}
.lefty .touch #panel{justify-content:flex-start}
@media(max-height:480px){.lefty #touch [data-t=car]{right:auto;left:184px}
  .touch #gain{max-width:37vw}.bigt .touch #gain{right:0;max-width:150px}
  .touch #dash{right:122px}.bigt .touch #dash{right:var(--pad)}.bigt #touch [data-t=pause]{top:8px;right:136px}.bigt #touch [data-t=map]{top:8px;right:190px}.bigt #touch [data-t=phone]{top:8px;right:244px}
  .lefty.bigt .touch #mini{width:88px;height:88px}.tx.lefty.bigt .touch #mini{left:calc(var(--pad)*2 + min(calc(var(--u)*14),40vw));top:var(--pad)}}
@media(max-width:640px){.lefty .touch #panel{justify-content:center}}
@media(forced-colors:active){.trk i,#meter i,.row.sel,#touch button.dn{forced-color-adjust:none}}
`;

// ---------------------------------------------------------------- keeping it, and switching it on
const accData=()=>({ts:ACC.ts,cb:ACC.cb,hc:ACC.hc,cap:ACC.cap,read:ACC.read,run:ACC.run,aim:ACC.aim,big:ACC.big,left:ACC.left});
function accLoad(s){ const n=(v,m)=>Number.isInteger(v)&&v>=0&&v<m?v:0,b=v=>typeof v==='boolean'?v:null; s=s&&typeof s==='object'?s:{}; Object.assign(ACC,{ts:n(s.ts,3),cb:n(s.cb,3),hc:s.hc===true,cap:s.cap===true,read:n(s.read,3),run:b(s.run),aim:b(s.aim),big:n(s.big,2),left:s.left===true}); }
// the very first time: what the device itself asks for. (Fewer movements: boot, in 99_main.js, turns the steady camera on, and style.css stills the menus)
function accSystem(){ const m=q=>{ try{ return !!matchMedia(q).matches; }catch(_){ return false; } }; const w={hc:m('(prefers-contrast:more)')||m('(forced-colors:active)')}; try{ const p=$h('span'); p.style.cssText='position:absolute;font:medium serif'; document.body.append(p); const f=parseFloat(getComputedStyle(p).fontSize); p.remove(); w.ts=f>=23?2:f>=19?1:0; }catch(_){ } accLoad(w); }
{ const data=SET.data,apply=SET.apply,read=SET.read; SET.data=()=>({...data(),acc:accData()}); SET.apply=function(s){ apply.call(this,s); if(s.acc&&typeof s.acc==='object') accLoad(s.acc); };
  SET.read=function(){ accSystem(); read.call(this); accInit(); accApply(); }; }
// grey words of the phone, darker with strong contrast
function accInk(){ if(!ACC.ink){ if(!ACC.hc) return; const G=new Set(['rgb(107, 116, 122)','rgb(98, 107, 113)','rgb(93, 102, 108)','rgb(138, 146, 152)','rgb(93, 102, 128)','rgb(77, 85, 91)']); ACC.ink=[]; for(const s of document.styleSheets||[]){ let L=null; try{ L=s.cssRules; }catch(_){ } for(const r of L||[]) if(r.selectorText&&r.selectorText.includes('#phone')&&r.style&&G.has(r.style.color)) ACC.ink.push([r.style,r.style.color]); } } for(const [s,c] of ACC.ink) s.color=ACC.hc?'#1d2529':c; }
function accApply(){ ACC.k=ACC_K[ACC.ts]; ACC.rk=ACC_READ[ACC.read]; const h=document.documentElement,c=h.classList; c.toggle('tx',ACC.ts>0); c.toggle('tx1',ACC.ts===1); c.toggle('tx2',ACC.ts===2); c.toggle('cbx',ACC.cb>0); c.toggle('cb1',ACC.cb===1); c.toggle('cb2',ACC.cb===2); c.toggle('hc',ACC.hc); c.toggle('bigt',ACC.big>0); c.toggle('lefty',ACC.left); h.style.setProperty('--ts',ACC.k);
  accColours(); try{ accInk(); }catch(_){ } if(!ACC.run) ACC.runOn=false; INP.k.ShiftLeft=false; UI.sizeMini(); if(PHONE.on) PHONE.fit(); accFree(); ACC.sig=''; }
// the phone's rules for a low window (max-height in the style sheets) hold for the class 'short' too: bigger words make the same screen a lower one
function accShort(){ let t=''; for(const s of document.styleSheets||[]){ let L=null; try{ L=s.cssRules; }catch(_){ } for(const r of L||[]) if(r.media&&/max-height/.test(r.media.mediaText)) for(const q of r.cssRules) if(q.selectorText&&/#phone/.test(q.selectorText)) t+=q.cssText.replace(/#phone(\.full)?/g,/\.music|\.food/.test(q.selectorText)?'#phone.short.wide':'#phone.short')+'\n'; } const s=$h('style'); s.textContent=t; document.head.appendChild(s); }
function accInit(){ if(ACC.ready) return; ACC.ready=true; const s=$h('style'); s.textContent=ACC_CSS; document.head.appendChild(s); accShort(); const cap=$h('div'); cap.id='cap'; cap.setAttribute('role','status'); const low=el('low'); low.insertBefore(cap,low.firstChild); UI.$line.setAttribute('aria-live','polite'); ACC.$n=$h('b','accn'); UI.$flags.insertBefore(ACC.$n,UI.$hide); ACC.$t=PHONE.$badge.querySelector('kbd')||$h('kbd'); ACC.$x=$h('div','accx'); UI.$map.append(ACC.$x);
  addEventListener('keydown',e=>{ if(!accKey(e)) return; e.preventDefault(); e.stopImmediatePropagation(); AUD.wake(); },true); addEventListener('pointerdown',()=>{ ACC.last='mouse'; if(ACC.nav){ ACC.nav=false; for(const o of document.querySelectorAll('.accf')) o.classList.remove('accf'); accCross(); } },true); accHoldInit(); }
