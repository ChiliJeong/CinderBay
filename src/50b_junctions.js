// ============================================================ junctions and getting unstuck: who goes first, who has room, who gives way, and what a driver does when nothing moves
// Every way across a junction is a "move" (from this lane to that one). A driver near the line asks for his move and is let in when he can also get OUT of the junction on the far side,
// nobody who is in there crosses his move, and nobody whose turn it is before him waits for the same bit of road. The order is the order of coming to the line, so there is always
// exactly one who is first, and no ring of cars can wait for each other. The lamps only say who may ask.
const JN={t:0,P:[]};                                         // seconds of driving; unlike GAME.t it never goes back and never jumps
// on another level (a road over or under ours)? On a slope the one ahead is lower or higher too, the more so the further off he is
const jnOther=(o,c)=>{ const h=abs(o.gy-c.gy); return h>2.5&&h>2.5+.17*len2(o.x-c.x,o.z-c.z); };
// the roads that end in nothing: only small cars go down there, seldom, and turn round at the end
function jnCuls(){ JN.cul=true; for(const n of NODES){ if(n.e.length!==1||n.e[0].spur) continue; let e=n.e[0],m=other(e,n); e.cul=1; while(m.e.length===2){ e=m.e[0]===e?m.e[1]:m.e[0]; if(e.br) break; e.cul=1; m=other(e,m); } } }
// the shape of a move: the points the middle of the car goes through, and where it comes out. The same for everybody, so it is worked out once
function jnMove(n,e,li,f,g,l2,P,i,cs){ const M=n.mv||(n.mv={}),k=`${e.id}_${li}_${f.id}_${l2}_${P.length-i}`; let m=M[k]; if(m) return m; const pts=[]; for(let q=i;q<P.length;q++) pts.push(P[q].x,P[q].z); const z=pts.length,ux=f.dx*g,uz=f.dz*g;
  return M[k]={i:n.mc=(n.mc||0)+1,e,li,f,l2,pts,ex:pts[z-2],ez:pts[z-1],ux,uz,cross:cs<.8}; }
function jnSeg(ax,az,bx,bz,cx,cz,dx,dz){ // how near two short straight pieces come
  const p=(x,z,ux,uz,vx,vz)=>{ const ex=vx-ux,ez=vz-uz,t=sat(((x-ux)*ex+(z-uz)*ez)/(ex*ex+ez*ez||1)); return len2(x-ux-ex*t,z-uz-ez*t); };
  const s=(x0,z0,x1,z1,x,z)=>(x1-x0)*(z-z0)-(z1-z0)*(x-x0); if(s(ax,az,bx,bz,cx,cz)*s(ax,az,bx,bz,dx,dz)<0&&s(cx,cz,dx,dz,ax,az)*s(cx,cz,dx,dz,bx,bz)<0) return 0;
  return min(p(ax,az,cx,cz,dx,dz),p(bx,bz,cx,cz,dx,dz),p(cx,cz,ax,az,bx,bz),p(dx,dz,ax,az,bx,bz)); }
// do two moves need the same bit of road? (out of the same lane they follow each other, which is another matter)
function jnClash(n,a,b){ if(a===b||a.e===b.e&&a.li===b.li) return false; const T=n.cf||(n.cf={}),k=a.i<b.i?a.i*4096+b.i:b.i*4096+a.i; let r=T[k]; if(r!==undefined) return r; r=false; const A=a.pts,B=b.pts; if(a.f===b.f&&a.l2===b.l2) r=true; else for(let i=0;i<A.length-2&&!r;i+=2) for(let j=0;j<B.length-2;j+=2) if(jnSeg(A[i],A[i+1],A[i+2],A[i+3],B[j],B[j+1],B[j+2],B[j+3])<2.6){ r=true; break; } return T[k]=r; }
// room on the far side for a car of this length behind whoever stands there? 1 yes, 0 no, 2: something stands there that will not drive on. Those who are rolling make their own room
function jnRoom(c,m,q){ let need=c.hz*2+1.4,best=99,dead=99; if(q) for(const o of q) if(o.go&&o.c!==c&&o.m.f===m.f&&o.m.l2===m.l2&&(o.c.x-m.ex)*m.ux+(o.c.z-m.ez)*m.uz<0) need+=o.c.hz*2+1.6; const x=m.ex+m.ux*8,z=m.ez+m.uz*8;
  VG.each(x-13,z-13,x+13,z+13,o=>{ if(o===c||jnOther(o,c)) return; const at=o.fx*m.ux+o.fz*m.uz; if(at<-.5&&o.ai){ /* who comes towards us on our side is getting past something: let him finish */ const dx=o.x-m.ex,dz=o.z-m.ez,f=dx*m.ux+dz*m.uz; if(f>-2&&f<24&&abs(dx*m.uz-dz*m.ux)<1.5) best=min(best,0); return; } if(o.speed>2.5&&(o.ai||o.driver)) return; const lies=o.dead||!o.driver&&!o.ai||o.driver==='player'||o.driver==='mate'||o.ai&&o.ai.halt; if(!lies&&at<.35) return; const dx=o.x-m.ex,dz=o.z-m.ez,f=dx*m.ux+dz*m.uz; if(f<-2.5||f>20||abs(dx*m.uz-dz*m.ux)>(lies?o.hx*abs(at)+o.hz*sqrt(max(0,1-at*at))+c.hx:o.hx+.9)) return; /* what stands there askew takes more of the road, and a bus needs more of it */ if(lies) dead=min(dead,f-o.hz); else best=min(best,f-o.hz); }); return best<need?0:dead<need?2:1; }
const jnIn=(o,n)=>len2(o.c.x-n.x,o.c.z-n.z)<(n.jr||(n.jr=4+max(...n.e.map(e=>e.a===n?e.sa:e.len-e.sb))));
// throw out who is through, gone, or no longer coming this way
function jnSweep(n){ const q=n.q; n.qt=JN.t; for(let i=q.length-1;i>=0;i--){ const o=q[i],c=o.c,m=o.m,f=(c.x-m.ex)*m.ux+(c.z-m.ez)*m.uz; if(c.gone||c.dead||c.ai!==o.d||JN.t-o.d.at>.4||(o.go?f>c.hz-.4&&abs((c.x-m.ex)*m.uz-(c.z-m.ez)*m.ux)<7||JN.t-o.at>.4&&!jnIn(o,n):JN.t-o.at>.4)) q.splice(i,1); else if(o.go&&c.speed<.5) o.st+=JN.t-(o.sw||JN.t); else o.st=0; o.sw=JN.t; } }
// someone who has been standing inside for a while is only an obstacle: does he stand in the way of this move?
function jnBody(m,o,hx){ const P=m.pts,co=o.fz,si=o.fx; for(let i=0;i<P.length-2;i+=2) for(let k=0;k<4;k++){ const t=k/4,x=lerp(P[i],P[i+2],t)-o.x,z=lerp(P[i+1],P[i+3],t)-o.z; if(abs(x*si+z*co)<o.hz+hx&&abs(x*co-z*si)<o.hx+hx) return true; } return false; }
// A friend's cars have their turns in his game, and here we only see them drive: is this one before us? What is in there or on its way across goes first. And if it stands at its line
// just as we do only one of us may start: for a moment the lower number goes first, and he who turns off across a green light after the one who comes towards him
function jnFriend(n,o,b){ const c=o.c,m=o.m,P=m.pts,npc=b.driver==='npc'; if(!b.rem||!b.driver||jnOther(b,c)) return false; jnIn(o,n); const x=n.x-b.x,z=n.z-b.z,l=len2(x,z),a=x*b.fx+z*b.fz,k=b.fx*c.fx+b.fz*c.fz,T=JN.t-o.fr,ins=l<n.jr||a>0&&l-b.hz<n.jr+.4;
  if(b.speed<1.2) return npc&&(ins?T<20&&jnBody(m,b,c.hx+.3):T<2.5&&l<18&&a>l*.8&&(n.tl?m.cross&&k<-.7:b.nid<c.nid&&k<.7));
  if(b.fx*m.e.dx+b.fz*m.e.dz>.8===(c.fx*m.e.dx+c.fz*m.e.dz>.8)&&len2(b.x-c.x,b.z-c.z)<12) return false; if(npc&&ins&&k<.8){ const f=b.hz+3+b.speed*.8; for(let i=0;i<P.length-2;i+=2) if(jnSeg(P[i],P[i+1],P[i+2],P[i+3],b.x-b.fx*b.hz,b.z-b.fz*b.hz,b.x+b.fx*f,b.z+b.fz*f)<2.4) return true; }
  for(let q=0;q<4;q++){ const x=b.x+b.vx*q*.4,z=b.z+b.vz*q*.4; for(let i=0;i<P.length;i+=2) if(len2(P[i]-x,P[i+1]-z)<2.4) return true; } return false; }
// may this driver go in? s: metres from his nose to the line
function jnAsk(d,S,s){ const c=d.c,n=S.n,m=S.m,q=n.q||(n.q=[]); if(n.qt!==JN.t) jnSweep(n); let o=null; for(const p of q) if(p.d===d){ o=p; break; }
  if(!o) q.push(o={d,c,m,t:JN.t+(n.tl&&m.cross?3:0)-(m.e.kind>1&&!n.tl?1.5:0),go:false,st:0,by:0}); else if(o.m!==m){ o.m=m; if(s>-1) o.go=false; } o.at=JN.t; o.s=s;
  if(o.go){ if(s>-1.5&&o.st>4){ o.go=false; o.st=0; o.t=JN.t; } else return true; } // let in, but something else keeps him from going: the next one, please
  if(s<-2.4) return o.go=true; if(o.ask>JN.t) return false; o.ask=JN.t+.1; const fr=o.fr; o.fr=0; /* since when nobody here is in his way */
  const r=jnRoom(c,m,q); o.shut=r===2; o.full=r===0&&!(jnSent(d)&&d.keep>16)||r===2&&d.keep<5; if(o.full) return false;
  let ok=true; for(const p of q){ if(p===o) continue; if(p.m.e===m.e&&p.m.li===m.li&&!p.go&&p.s<s){ return false; } if(!jnClash(n,p.m,m)) continue;
    if(p.go){ if(p.st>5&&jnIn(p,n)){ if(!jnBody(m,p.c,c.hx+.3)) continue; } ok=false; o.by=JN.t; }
    else if(!p.full&&(p.t<o.t||p.t===o.t&&p.c.n<c.n)&&!(JN.t-p.by<.3&&JN.t-p.t<7)) ok=false; }
  if(ok) o.fr=fr||JN.t; if(ok&&NET.nc) ok=!VG.each(n.x-22,n.z-22,n.x+22,n.z+22,b=>jnFriend(n,o,b));
  return o.go=ok; }
// has he been sent somewhere, so that he may not just go another way?
const jnSent=d=>!!(d.dest||d.goal||d.route&&d.route.length);
// Something blocks one side of the road and there is no end to those who come the other way: after a while they let the ones who wait go by, and then it is their turn again
function jnPlease(d,b){ const c=d.c; let p=null; for(let i=JN.P.length-1;i>=0;i--){ const q=JN.P[i]; if(JN.t>q.cool||q.b.gone) JN.P.splice(i,1); else if(q.b===b) p=q; } if(p) return; const e=nearestEdge(c.x,c.z,q=>q.len>6); if(!e) return; const g=e.dx*c.fx+e.dz*c.fz>=0?1:-1; JN.P.push({b,x:b.x,z:b.z,ux:e.dx*g,uz:e.dz*g,l:(b.hz||.5)+c.hz+4.5,t:JN.t+9,cool:JN.t+20}); }
function jnYield(d,v){ const c=d.c; let r=99; for(const p of JN.P){ if(JN.t>p.t||c.fx*p.ux+c.fz*p.uz>-.7||d.off) continue; const x=c.x-p.x,z=c.z-p.z,f=x*p.ux+z*p.uz,s=f-p.l-c.hz; if(s<-1||s>32||s<v*v/11||abs(x*p.uz-z*p.ux)>8) continue; r=min(r,s); } return r; }
// nose to nose: each on the other's side of the road, with room between them: then they go by each other as they stand. Else who is further out of his lane goes back, if he can, and otherwise the other one
function jnFace(d,b){ const c=d.c,q=b.ai; if(!q||!q.P||q.U||q.rev>0||q.sit>0) return; const a=abs(d.lat),z=abs(q.lat||0),dx=b.x-c.x,dz=b.z-c.z; if(max(a,z)<1.2) return;
  if(min(a,z)>1.2&&min(abs(dx*c.lx+dz*c.lz),abs(dx*b.lx+dz*b.lz))>c.hx+b.hx+.4){ for(const [o,x] of [[q,c],[d,b]]){ o.off=o.lat; o.ign=x; o.offT=6; o.offN=4; o.wait=0; } return; }
  for(const [o,x] of z>=a?[[q,b],[d,c]]:[[d,c],[q,b]]){ if(o.noBack>JN.t||!jnBack(x,3)) continue; o.noBack=JN.t+5; o.off=0; o.ign=null; o.rev=2; o.sit=7; return; } }
// ---- getting past, backing up, turning round
// is there anything within `dist` behind us?
function jnBack(c,dist){ const x=c.x-c.fx*(c.hz+dist*.5),z=c.z-c.fz*(c.hz+dist*.5),r=dist*.5+5,hit=(ox,oz,hx,hz)=>{ const dx=ox-c.x,dz=oz-c.z,f=-(dx*c.fx+dz*c.fz); return f>0&&f<c.hz+dist+hz&&abs(dx*c.lx+dz*c.lz)<c.hx+hx+.2; };
  if(VG.each(x-r,z-r,x+r,z+r,b=>{ if(b===c||jnOther(b,c)) return; const k=abs(b.fx*c.fx+b.fz*c.fz); return hit(b.x,b.z,b.hx*k+b.hz*(1-k),b.hz*k+b.hx*(1-k)); })) return false; if(!PL.car&&hit(PL.x,PL.z,.5,.5)) return false; for(const p of PEDS) if(abs(p.x-x)<r&&abs(p.z-z)<r&&!p.down&&hit(p.x,p.z,.4,.4)) return false; return rayStatic(c.x-c.fx*c.hz*.8,c.y+.5,c.z-c.fz*c.hz*.8,-c.fx,0,-c.fz,dist+c.hz*.2+.3)>dist+c.hz*.2; }
// in the middle of a junction, going more or less straight on: the road we come out on tells where the sides are, not the one that happens to be nearest
function jnOut(d){ const c=d.c,P=d.P; for(let i=d.k+1;i<P.length;i++){ const q=P[i]; if(q.rel) return q.f&&abs(q.f.dx*c.fx+q.f.dz*c.fz)>.8?q.f:null; if(q.out) return null; } return null; }
// which way round b, measured from the middle of our lane (+ is towards the other side of the road)? 0: no way with room to spare
function jnRound(d,b){ const c=d.c,on=jnOut(d),e=on||nearestEdge(c.x,c.z,q=>q.len>6); if(!e||!on&&nearestEdge.d>e.hw+3) return 0; const tt=d.wait>9,mg=tt?.12:.25; /* who has waited for long squeezes by, slowly */ const g=e.dx*c.fx+e.dz*c.fz>=0?1:-1,ux=e.dx*g,uz=e.dz*g,lx=uz,lz=-ux,w=(c.x-e.a.x)*lx+(c.z-e.a.z)*lz,W=d.lat||0; /* w: where we are across the road, 0 the middle, minus our side */
  const wid=o=>{ if(o.hx===undefined) return [.5,.5]; const k=abs(o.fx*ux+o.fz*uz),s=sqrt(max(0,1-k*k)); return [o.hx*k+o.hz*s,o.hz*k+o.hx*s]; },[bx,bz]=wid(b),f0=(b.x-c.x)*ux+(b.z-c.z)*uz,l0=(b.x-c.x)*lx+(b.z-c.z)*lz,far=f0+bz+c.hz+2,m=bx+c.hx+mg+.1;
  const T=far/4.5+1.6,L=[]; for(const s of [l0+m,l0-m]){ const at=w+s; if(at>e.hw-c.hx-mg||at<-e.hw+c.hx+mg) continue; L.push([s,abs(s+W)+(at+c.hx>.1?1.2:0),at+c.hx>.1]); } L.sort((p,q)=>p[1]-q[1]);
  for(const [s,,over] of L){ const x=c.x+ux*far*.5+(over?ux*18:0),z=c.z+uz*far*.5+(over?uz*18:0),r=far*.5+8+(over?24:0); const nx=g>0?e.b:e.a,nl=(nx.x-c.x)*ux+(nx.z-c.z)*uz; if(over&&nl<far+22&&nx.q&&nx.q.some(o=>o.go&&o.m.f===e&&JN.t-o.at<.3&&o.c!==c)) continue; /* somebody is just turning in here: after him */ const bad=VG.each(x-r,z-r,x+r,z+r,o=>{ if(o===c||o===b||jnOther(o,c)) return; const dx=o.x-c.x,dz=o.z-c.z,f=dx*ux+dz*uz,l=dx*lx+dz*lz,[ox,oz]=wid(o),v=o.ai||o.driver?o.vx*ux+o.vz*uz:0; if(f+oz<-c.hz) return v>2&&f+oz>-c.hz-v*1.5&&abs(l-s)<ox+c.hx+.1; if(abs(l-s)>ox+c.hx+mg) return; return f-oz+min(0,v)*T<far+1&&f+oz>0; });
    if(bad||!PL.car&&b!==PL&&jnAt(PL,c,ux,uz,lx,lz,s,far)) continue; let p=false; for(const q of PEDS) if(q!==b&&!q.down&&abs(q.x-c.x)<far+3&&abs(q.z-c.z)<far+3&&jnAt(q,c,ux,uz,lx,lz,s,far)){ p=true; break; } if(p) continue; d.tight=tt; return s+W||.01; }
  return 0; }
const jnAt=(p,c,ux,uz,lx,lz,s,far)=>{ const dx=p.x-c.x,dz=p.z-c.z,f=dx*ux+dz*uz; return f>0&&f<far&&abs(dx*lx+dz*lz-s)<c.hx+.8; };
// a ring of cars that all wait for the next one: who of them backs up? The one who is furthest out of his lane, and of those the one with the highest number, so there is always exactly one
function jnRing(d){ const c=d.c; let b=d.blk,L=[c]; for(let i=0;i<6;i++){ if(!b||!b.ai||!b.ai.P||b.dead) return null; if(b===c){ let w=c; for(const q of L){ const a=(q.ai.lat||0)*(q.ai.lat||0)>1.4?1:0,z=(w.ai.lat||0)*(w.ai.lat||0)>1.4?1:0; if(q.ai.noBack>JN.t) continue; if(w.ai.noBack>JN.t||a>z||a===z&&q.n>w.n) w=q; } return w; } if(L.includes(b)||b.ai.vo>1) return null; L.push(b); b=b.ai.blk; } return null; }
// A friend's car stands across our way, or across the way of the one we wait for. Its turns are in his game and ours are here, so neither game sees the whole ring: after a while
// take it over, and jnRing can sort it out. The lower number does that sooner, or both games would do it at once and only change places
function jnGhost(d){ let p=d.c,b=d.blk; for(let i=0;i<6;i++){ if(!(b instanceof Car)||b.dead) return false; if(b.rem) break; if(b===d.c||!b.ai||!b.ai.P||b.ai.vo>1) return false; p=b; b=b.ai.blk; }
  if(!b||!b.rem||b.driver!=='npc'||b.speed>.3||p.fx*b.fx+p.fz*b.fz>.7) return false; if(d.far!==b){ d.far=b; d.farT=JN.t; } if(JN.t-d.farT<(p.nid<b.nid?8:14)||!NET.claim(b)) return false; d.far=null; return true; }
// turn round in the road: forward with the wheel hard over, back with it the other way, as often as it takes
function jnTurn(d,end){ const c=d.c,e=nearestEdge(c.x,c.z,q=>q.len>6&&!q.br&&!q.ped); if(!e||c.hz>2.75||e.br||c.speed>4) return false; const s=nearestEdge.s,g=end&&end.L.e===e?end.L.dir:e.dx*c.fx+e.dz*c.fz>=0?1:-1; if(!end&&abs(e.dx*c.fx+e.dz*c.fz)<.7||e.hw<4) return false; const x=c.x,z=c.z,r=9;
  if(VG.each(x-60,z-60,x+60,z+60,o=>{ if(o===c||jnOther(o,c)) return; const dx=o.x-x,dz=o.z-z,f=(dx*e.dx+dz*e.dz)*g,l=(o.x-e.a.x)*e.dz*g-(o.z-e.a.z)*e.dx*g; if(abs(f)<c.hz+o.hz+(l>0?1.6:.7)&&(l>-1.2||!o.parked)&&!(o.parked&&l>e.hw-2.2)) return true; const v=(o.vx*e.dx+o.vz*e.dz)*g; return v<-1.5&&f>0&&f<c.hz+6-v*4.5||v>1.5&&f<0&&-f<c.hz+6+v*3.5; })||!PL.car&&len2(PL.x-x,PL.z-z)<7||PEDS.some(p=>!p.down&&len2(p.x-x,p.z-z)<4.5)) return false;
  d.U={e,g,ph:1,t:0,n:0,k:0}; d.off=0; d.ign=null; d.wait=0; return true; }
// out of our lane, unable to go on, and somebody waits for us to get out of his way: back a little
function jnClear(d){ const c=d.c; if(abs(d.lat)<1.2||d.noBack>JN.t||!VG.each(c.x-9,c.z-9,c.x+9,c.z+9,o=>o!==c&&o!==d.blk&&!!o.ai&&o.ai.blk===c&&o.ai.wait>3)||!jnBack(c,3)) return false; d.noBack=JN.t+6; d.off=0; d.ign=null; d.rev=2; d.sit=6; return true; }
// standing across the road, with no way on: turn away from what blocks us, and if that does not work the other way
function jnAskew(d){ const c=d.c; if(d.askT>JN.t||c.hz>2.75) return false; const e=nearestEdge(c.x,c.z,q=>q.len>6&&!q.br&&!q.ped); if(!e||e.hw<4) return false; const s=nearestEdge.s,k=e.dx*c.fx+e.dz*c.fz; if(abs(k)>.75||s<e.sa+3||s>e.sb-3||nearestEdge.d>e.hw) return false; d.askT=JN.t+40; d.askN=(d.askN||0)+1; d.U={e,g:(k>=0?1:-1)*(d.askN&1?1:-1),ph:1,t:0,n:0,k:0}; d.off=0; d.ign=null; d.wait=0; return true; }
function jnTurning(d,dt){ const U=d.U,c=d.c,e=U.e,h=(c.fx*e.dx+c.fz*e.dz)*U.g,v=c.fwd,lx=e.dz*U.g,lz=-e.dx*U.g,w=(c.x-e.a.x)*lx+(c.z-e.a.z)*lz,sg=U.ph; U.t+=dt; U.k+=dt; const out=()=>{ d.U=null; d.replan(e,h<.5?-U.g:U.g); }; /* also when it did not quite work out: on in the new direction if he is past half way */ if(h<-.86||U.t>34) return out();
  // how far the end that leads is from the kerb on the side it moves to
  const ex=(c.fx*lx+c.fz*lz)*sg,nose=abs(w)>e.hw+2?9:(ex>0?e.hw+.5-(w+ex*c.hz+abs(c.lx*lx+c.lz*lz)*c.hx*.5):e.hw+.5+(w+ex*c.hz-abs(c.lx*lx+c.lz*lz)*c.hx*.5)),fx=c.fx*sg,fz=c.fz*sg; let near=nose; const x=c.x+fx*(c.hz+1.5),z=c.z+fz*(c.hz+1.5);
  VG.each(x-6,z-6,x+6,z+6,o=>{ if(o===c||jnOther(o,c)) return; const dx=o.x-c.x,dz=o.z-c.z,f=dx*fx+dz*fz,k=abs(o.fx*c.fx+o.fz*c.fz); if(f>0&&abs(dx*c.lx+dz*c.lz)<c.hx+o.hx*k+o.hz*(1-k)+.15) near=min(near,f-c.hz-o.hz*k-o.hx*(1-k)); }); const see=p=>{ const dx=p.x-c.x,dz=p.z-c.z,f=dx*fx+dz*fz; if(f>0&&f<c.hz+4&&abs(dx*c.lx+dz*c.lz)<c.hx+.8) near=min(near,f-c.hz-1); }; for(const p of PEDS) if(!p.down&&abs(p.x-c.x)<8&&abs(p.z-c.z)<8) see(p); if(!PL.car) see(PL);
  if(rayStatic(c.x+fx*c.hz*.8,c.y+.5,c.z+fz*c.hz*.8,fx,0,fz,2.2)<1.2) near=min(near,0);
  const vt=clamp(sqrt(max(0,near-.35)*4),0,3); c.st=sg; c.hb=false; if(near<.6&&abs(v)<.35&&U.k>.7||U.k>6){ U.ph=-sg; U.k=0; U.n++; if(U.n>9) out(); return; } const er=vt-v*sg; c.thr=vt<.3?(abs(v)>.8?-sg*.7*sign(v*sg||1):0):er>0?sg*min(.6,er*.4+.1):er<-.6?-sg*.6:0; if(vt<.3&&abs(v)<=.8) c.hb=true; }
// is the kerb free from here to where a cab wants to stop? If something is parked there it stops beside it, in the lane, and does not wait behind it for ever
function jnKerb(c,S){ if(S.kt>JN.t) return S.kf; S.kt=JN.t+.25; const ux=S.e.dx*S.g,uz=S.e.dz*S.g,x=(c.x+S.x)/2,z=(c.z+S.z)/2,r=len2(c.x-S.x,c.z-S.z)/2+7,me=(c.x-S.x)*ux+(c.z-S.z)*uz; return S.kf=!VG.each(x-r,z-r,x+r,z+r,o=>{ if(o===c||o.ai&&!o.ai.halt||o.rem&&o.driver||jnOther(o,c)) return; const dx=o.x-S.x,dz=o.z-S.z,f=dx*ux+dz*uz; return f>me&&f<o.hz+c.hz+1&&abs(dx*uz-dz*ux)<c.hx+o.hx+.2; }); }
// people wait at the kerb for a gap they can cross in, and do not count on a car that is already turning in
function pedGo(p,n,e){ if(n.sig&&n.tl&&sigState(n,e)!==0) return false; if(!(JN.t-p.gl<1)) p.gw=JN.t; p.gl=JN.t; const far=JN.t-p.gw>12?1.3:2.4; /* who has stood there for long goes as soon as the cars can still stop */ return !VG.each(p.x-30,p.z-30,p.x+30,p.z+30,c=>{ if(c.speed<1.5||c.asleep||abs(c.gy-p.y)>3) return; const v=c.speed,ax=p.x-c.x,az=p.z-c.z,f=(ax*c.vx+az*c.vz)/v; if(f<-2||f>v*far+3) return; if(abs(ax*c.vz-az*c.vx)/v<e.hw*2+1&&!(c.ai&&c.ai.hold)) return true; }); }
