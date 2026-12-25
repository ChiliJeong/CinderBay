// ============================================================ keeping up: picks the picture this device can manage, and copes when the graphics card lets go of it
// What "Auto" may change: how fine the picture is (GFX.scale) and the setting itself (Low, Medium, High). It is told how long each frame took, and how
// much of that was the game's own thinking. Found settings are kept on this device, so the next visit starts right
const SPD={key:'cinder-bay-speed',half:false,W:[],wt:0,age:0,rest:.6,bad:0,good:0,wait:25,up:-1e9,best:2,cpu:4,kept:0,lock:false,try33:0,from33:null,ms:16.7,T:0,
  // a first guess from what the browser tells: a touch screen, little memory, few cores, a graphics chip known to be weak
  guess(){ const touch=matchMedia('(pointer:coarse)').matches,mem=navigator.deviceMemory||0,cores=navigator.hardwareConcurrency||0; let g=''; try{ const e=gl.getExtension('WEBGL_debug_renderer_info'); g=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||''); }catch(_){ }
    if(/swiftshader|llvmpipe|software|basic render/i.test(g)) return [0,.7];
    const weak=/adreno[^0-9]{0,8}([2-5]\d\d|6[01]\d)\b|mali-(4\d\d|t\d|g31|g5[12]|g57 mc1)|powervr|videocore|tegra [k2-4]/i.test(g); if(touch) return weak||mem&&mem<=3||cores&&cores<=3?[0,.95]:mem&&mem<=4?[1,.85]:[1,1];
    return weak||mem&&mem<=2||cores&&cores<=2?[0,1]:mem&&mem<=4||/intel.*(hd graphics|gma)/i.test(g)?[1,1]:[2,1]; },
  init(){ let s=null; try{ s=JSON.parse(localStorage.getItem(this.key)||'null'); }catch(_){ } const [q,k]=this.guess(); this.best=q; this.half=!!(s&&s.half); if(!GFX.auto) return; GFX.quality=q; GFX.scale=k; if(s&&s.q>=0&&s.q<=2&&s.k>=.5&&s.k<=1&&s.q<=q){ GFX.quality=s.q; GFX.scale=s.k; } if(SPB.n>1){ if(GFX.quality>0) GFX.quality--; else GFX.scale=min(GFX.scale,.7); } /* lost the picture more than once just now: likely short of memory */ },
  write(){ try{ localStorage.setItem(this.key,JSON.stringify({half:this.half,...(GFX.auto?{q:GFX.quality,k:round(GFX.scale*100)/100}:{})})); }catch(_){ } },
  // 30 pictures a second: leave out screen refreshes until about a thirtieth of a second has gone
  skip(now){ return this.half&&!SPT.on&&now-lastT<26&&now>=lastT; },
  calm(t=.6){ this.rest=max(this.rest,t); this.W.length=0; this.wt=0; },
  // called every frame with the seconds since the one before
  tick(raw){ this.T+=raw; if(document.hidden||SPT.on){ this.calm(1); return; } if(GAME.fadeIn>0||GAME.warm) this.calm(.5); if(this.rest>0){ this.rest-=raw; return; }
    const W=this.W; W.push(raw*1000); this.wt+=raw; this.age+=raw; const quick=this.age<12; if(this.wt<(quick?.8:1.6)||W.length<8) return;
    // the slowest tenth is left out: one hiccup is not a slow phone
    W.sort((a,b)=>a-b); const n=max(6,floor(W.length*.9)); let m=0; for(let i=0;i<n;i++) m+=W[i]; m/=n; const lo=W[floor(W.length*.1)],hi=W[n-1],span=this.wt; W.length=0; this.wt=0; this.ms=m; if(!GFX.auto) return;
    // some phones (saving battery, say) never show more than 30 pictures a second. Then every frame takes just that long whatever we do, and a coarser picture would be for nothing
    const flat=!this.half&&lo>31&&hi<36&&this.cpu<22; if(this.lock&&lo<28) this.lock=false; const slow=this.half||this.lock?39:24,fine=this.half||this.lock?35.5:17.8;
    if(m>slow){ this.good=0; if(flat){ if(!this.try33) this.from33=[GFX.quality,GFX.scale]; if(this.try33>1){ this.lock=true; this.try33=0; this.set(...this.from33); return; } this.try33++; this.set(GFX.quality,max(.5,GFX.scale*.78)); return; } this.try33=0; if(++this.bad>=(quick||m>slow*1.4?1:2)) this.down(m,slow); return; }
    this.bad=0; if(!flat) this.try33=0; this.good=m<fine?this.good+span:max(0,this.good-span*2); if(this.good>20&&this.T-this.kept>60){ this.kept=this.T; this.write(); }
    if(this.good>this.wait) this.higher(); },
  set(q,k){ if(q!==GFX.quality) setQuality(q); GFX.scale=clamp(k,.5,1); this.calm(q!==undefined?.7:.4); this.good=this.bad=0; },
  down(m,slow){ const q=GFX.quality,k=GFX.scale; if(this.T-this.up<45) this.wait=min(900,this.wait*3); /* the last step up was too much: wait longer before the next try */ else if(this.age>200) this.wait=max(this.wait,240); /* fine for minutes and now slow: the phone is getting warm, so leave it alone for a while */
    if(this.cpu>m*.55){ if(q>0) this.set(q-1,k); else if(GFX.crowd>.3){ GFX.crowd=.3; this.calm(); } return; } // the thinking takes too long, not the drawing: a coarser picture would not help, a smaller crowd does
    const f=sqrt(clamp(slow*.8/m,.45,.86)); if(k>.74) this.set(q,max(.7,k*f)); else if(q>0) this.set(q-1,m>slow*1.6?.8:.95); else if(k>.5) this.set(q,k*f); },
  higher(){ const q=GFX.quality,k=GFX.scale; this.good=0; if(k<.99) this.set(q,k*1.1>.97?1:k*1.1); else if(q<this.best&&this.T-this.up>this.wait){ if(this.wait<75){ this.wait=75; return; } this.set(q+1,.8); } else return; this.up=this.T; } };
function adapt(raw){ SPD.tick(raw); }
const spdRow=k=>!k?[{t:'Battery saver',d:'Cooler, less smooth',v:SPD.half?'On':'Off',adj(){ SPD.half=!SPD.half; SPD.calm(); SPD.write(); }}]:NET.on||NET.mp?[]:[{t:'Speed test',d:STORY.cur?'Finish the job first':INT.on?'Go outside first':LAW.heat?'Lose the cops first':GAME.state==='title'?'How well the game runs here, in about 25 seconds':'About 25 seconds. You then carry on from your save',off:!!(STORY.cur||INT.on&&GAME.state!=='title'||LAW.heat||PL.dead),act(){ SPT.start(); }}];

// ---- phones may take the graphics card away while you are in another app. Everything on it is gone then: save, load the game again and carry on
const SPB={key:'cinder-bay-back',n:0,was:null,
  read(){ let s=null; try{ s=JSON.parse(sessionStorage.getItem(this.key)||'null'); }catch(_){ } if(s&&Date.now()-s.t<180000){ this.n=s.n; if(s.go) this.was=s; try{ sessionStorage.setItem(this.key,JSON.stringify({t:s.t,n:s.n})); }catch(_){ } } },
  lost(){ if(this.over) return; this.over=true; const st=GAME.state,w=st==='boot'?this.was:null,test=SPT.on&&SPT.play,play=test||st!=='boot'&&st!=='title'&&st!=='away',mp=NET.mp,host=mp&&NET.me===0,room=mp?NET.code:'',job=!mp&&STORY.cur&&STORY.cur.m?STORY.cur.m.id:null;
    // what there is to come back to: this game, the last save, or nothing yet (a new game before its first save: an older game that is still there is not this one)
    const now=play&&(test||SAVE.write()),mem=play&&!!SAVE.bad[SAVE.key],fresh=w?w.fresh:play&&!mp&&(TABS.first||!!TABS.owe),some=!fresh&&(now||play&&!!SAVE.read()); if(TABS.on()&&TABS.mine) TABS.quit(); if(mp) NET.quit(); GAME.state='boot'; UI.stack=[]; try{ AUD.ctx&&AUD.ctx.suspend().catch(()=>{}); }catch(_){ }
    // (lost once more while loading after the last time: then it is still that game)
    let ok=false; const s={t:Date.now(),n:this.n+1,go:w?w.go:play&&!!(mp||some||fresh),fresh,job:w?w.job:job,room:w?w.room:host?'':room,host:w?w.host:host}; try{ sessionStorage.setItem(this.key,JSON.stringify(s)); ok=!!sessionStorage.getItem(this.key); }catch(_){ } const auto=ok&&!mem&&s.n<4,go=()=>{ if(this.gone) return; this.gone=true; location.reload(); };
    const why=mem?'Your browser can’t keep a save, so loading again starts from the beginning.':!play?'':!some?'This game had no save yet, so it starts from the beginning.':host?'Your things are saved, but your room has closed.':job?'Your save from before this job is kept.':now?'Your game is saved.':'Your last save is kept.', text=`The device let go of the game’s picture. ${why?why+' ':''}${auto?'Loading it again.':'Load it again to carry on.'}`;
    if(st==='boot'){ const end=()=>new Promise(()=>{}); BUILD.push([]); for(const b of BUILD){ b[0]=text; b[1]=end; } } // what is still loading stops here, and the words stay
    const old=el('boot'); if(old) old.remove(); document.body.insertAdjacentHTML('beforeend',`<div id="boot" class="dead"><h1><span>Cinder</span> <span>Bay</span></h1><p id="bootmsg" role="alert">${text}</p><button type="button" id="bootgo">Load again</button></div>`); const B=el('bootgo'); B.addEventListener('click',go); B.focus();
    // the game stands still, so the keys and the controller are looked at here
    addEventListener('keydown',e=>{ if(/^(Enter|NumpadEnter|Space)$/.test(e.code)&&!e.repeat) go(); else if(e.code==='Tab') B.focus(); }); let held=true; setInterval(()=>{ let a=false; try{ for(const p of navigator.getGamepads?.()||[]) if(p&&p.connected&&p.buttons[0]?.pressed) a=true; }catch(_){ } if(a&&!held) go(); held=a; },60);
    // wait until the player is looking: a page loaded behind another app may lose the picture straight away
    if(auto){ const t=()=>{ if(!document.hidden) setTimeout(()=>{ if(!document.hidden) go(); },900); }; t(); document.addEventListener('visibilitychange',t); } },
  // after loading: back to where you were, paused, or to the room's door
  back(){ const s=this.was; this.was=null; if(!s) return; if(s.room){ NET.typed=s.room; NET.err=''; UI.push(netMenu); UI.push(joinMenu); return; }
    if(s.host){ UI.push(netMenu); UI.push(()=>({title:'Your room has closed',sub:'The device let go of the game’s picture. Your money and things are saved. Make a new room to go on with them.',items:[{t:'Make a room',act(){ NET.err=''; UI.push(makeMenu); }}]})); return; }
    /* fresh: a new game that had no save yet begins again, and the older one that is still there is not touched ('sure' as in TABS.first). Another tab may have begun while this one was away, and then it keeps the game */
    const d=s.fresh?null:SAVE.read(); if(!d&&!s.fresh||TABS.other()||!svPlay(d,s.fresh==='sure')) return; /* not play(): that may wait for another tab, and what follows needs the game to be on */ GAME.fadeIn=0; GFX.fade=1; GAME.warm=false; warm(); simulate(1/30,1/30); const m=s.job&&!s.fresh&&MISSIONS.find(m=>m.id===s.job); if(m) STORY.retry={m,t:600}; UI.pause(true); } };
canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); SPB.lost(); });

// ---- the loading bar goes by how long each step takes (hundredths of the whole, measured), not by how many there are, so it moves evenly
const BOOTW=[0,2,1,1,1,1,1,1,11,8,1,1,2,1,1,6,1,2,1,1,7,5,2,1,11,4,1,2,8,13,7,1,1,1]; let bootI=0;
function bootPart(k){ let a=0,t=0; BUILD.forEach((_,i)=>{ const w=BOOTW[i]??1; t+=w; if(i<bootI) a+=w; }); a+=(BOOTW[bootI]??1)*k; const b=el('bar'); if(b) b.firstElementChild.style.transform=`scaleX(${max(.02,a/t)})`; }
