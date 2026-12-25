// ============================================================ GLSL
const MAXL = 10;
const G_HEAD = `precision highp float; precision highp int; precision highp sampler2DShadow;
${Object.entries(MAT).map(([k,v])=>`#define M_${k} ${v}`).join('\n')}
#define WORLD ${WORLD}.
#define WMAP(p) vec2((p).x/WORLD+.5,((p).y+${HALF}.)*${(BAKE_W/WORLD/BAKE_H).toFixed(9)}+${(BAKE_O/BAKE_H).toFixed(9)})
#define WMAPV vec2(1./WORLD,${(BAKE_W/WORLD/BAKE_H).toFixed(9)})
layout(std140) uniform Frame{
 mat4 uVP,uInv,uS0,uS1;
 vec4 uCam,uSun,uSunC,uAmbU,uAmbD,uHor,uZen,uGlow,uMisc,uRes,uNum;
 vec4 uLP[${MAXL}],uLC[${MAXL}],uLD[${MAXL}];
 vec4 uIn0,uIn1,uIn2,uIn3;
};
`;
const G_LIB = `
uniform sampler2DShadow uT0,uT1; uniform sampler2D uLampT,uNoiseT,uAoT,uInT;
// indoors: uIn0 = room centre x,z and cos,sin of its yaw; uIn1 = half size, floor and ceiling heights (x=0 outdoors);
// uIn2 = bounce light, fixture strength; uIn3 = daylight through the windows, floor height. uInT = baked light across the floor
#ifdef OUTD
#define gIn 0.
#else
float gIn=0.;
#endif
vec2 inLoc(vec3 p){ vec2 d=p.xz-uIn0.xy; return vec2(d.x*uIn0.z-d.y*uIn0.w,d.x*uIn0.w+d.y*uIn0.z); }
float inVol(vec3 p){ if(uIn1.x<=0.) return 0.; vec2 l=inLoc(p); return step(abs(l.x),uIn1.x+.05)*step(abs(l.y),uIn1.y+.05)*step(uIn1.z,p.y)*step(p.y,uIn1.w); }
vec3 inLight(vec3 p,vec3 n,float ao){
  vec2 l=inLoc(p); vec4 L=textureLod(uInT,clamp(l/(uIn1.xy*2.)+.5,0.,1.),0.); float up=n.y*.5+.5,hy=p.y-uIn3.w;
  float wall=1.-abs(n.y); ao*=mix(1.,.62+.38*smoothstep(0.,.55,hy),wall);       // corners between wall and floor stay darker
  vec3 fix=L.rgb*L.rgb*4.*uIn2.w*(n.y>.5?1.:n.y<-.5?.30:.62+.12*smoothstep(.4,2.2,hy));
  vec3 day=uIn3.rgb*L.a*L.a*(.55+.45*up);
  return uIn2.rgb*mix(.55,1.,up)*ao+(fix+day)*ao;
}
float h21(vec2 p){ uvec2 q=uvec2(ivec2(floor(p))+ivec2(32768)); uint n=q.x*1597334677u^q.y*3812015801u; n=(n^(n>>15u))*2246822519u; n^=n>>13u; return float(n>>8u)*(1./16777216.); }
vec3 skyGrad(vec3 d){
  float y=clamp(d.y,0.,1.); vec3 c=mix(uHor.rgb,uZen.rgb,1.-pow(1.-y,3.4));
  float s=max(dot(d,uSun.xyz),0.); return c+uGlow.rgb*(pow(s,5.)*.30+pow(s,40.)*.55)*(1.-y*.5);
}
vec3 env(vec3 r){ if(gIn>.5) return uIn2.rgb*mix(.7,2.2,clamp(r.y*.5+.5,0.,1.))+uIn2.w*.05; vec3 c=skyGrad(r); return mix(c,uAmbD.rgb*.55+uHor.rgb*.12,smoothstep(.04,-.22,r.y)); }
float shadowAt(vec3 p,vec3 n){
  vec3 q=(uS0*vec4(p+n*.05,1.)).xyz; vec2 d=abs(q.xy-.5); float m=max(d.x,d.y);
  if(m<.485){ vec2 t=1.1/vec2(textureSize(uT0,0));
    float s=texture(uT0,q)*.28+(texture(uT0,q+vec3(t.x,t.y*.4,0))+texture(uT0,q+vec3(-t.x,-t.y*.4,0))+texture(uT0,q+vec3(t.x*.4,-t.y,0))+texture(uT0,q+vec3(-t.x*.4,t.y,0)))*.18;
    if(m>.43){ vec3 r=(uS1*vec4(p+n*.25,1.)).xyz; s=mix(s,texture(uT1,r),(m-.43)/.055); } return s; }
  q=(uS1*vec4(p+n*.25,1.)).xyz; d=abs(q.xy-.5); m=max(d.x,d.y); if(m>.495||q.z>1.) return 1.;
  vec2 t=.8/vec2(textureSize(uT1,0)); float s=(texture(uT1,q+vec3(t.x,t.y,0))+texture(uT1,q+vec3(-t.x,t.y,0))+texture(uT1,q+vec3(t.x,-t.y,0))+texture(uT1,q-vec3(t.x,t.y,0)))*.25;
  return mix(s,1.,smoothstep(.40,.49,m));
}
vec3 lampAt(vec3 p,vec3 n){
  if(uMisc.x<.01) return vec3(0.);
  vec4 L=textureLod(uLampT,WMAP(p.xz+n.xz*1.4),0.); float h=p.y-(L.a*80.-10.);
  return L.rgb*L.rgb*(smoothstep(11.,.5,h)*smoothstep(-4.,-1.,h)*uMisc.x*2.6*(.62+.38*n.y));
}
vec3 dynLit(vec3 p,vec3 n){
  vec3 s=vec3(0.); int c=int(uNum.x);
  for(int i=0;i<c;i++){ vec3 d=uLP[i].xyz-p; float r=uLP[i].w,l2=dot(d,d); if(l2>r*r) continue; float l=sqrt(l2); d/=l; float a=1.-l/r; a*=a;
    a*=smoothstep(uLC[i].w,uLD[i].w,dot(-d,uLD[i].xyz)); s+=uLC[i].rgb*a*(max(dot(n,d),0.)*.8+.2); }
  return s;
}
vec3 lightAll(vec3 p,vec3 n,float ao,float wrap){
  if(gIn>.5) return inLight(p,n,ao)+dynLit(p,n)*(.5+.5*ao);
  float k=dot(n,uSun.xyz),nl=max((k+wrap)/(1.+wrap),0.); float sh=nl>0.?mix(1.,shadowAt(p,n),uSun.w):0.;
  vec3 amb=mix(uAmbD.rgb,uAmbU.rgb,n.y*.5+.5)*ao; return amb+uSunC.rgb*nl*sh+(lampAt(p,n)+dynLit(p,n))*(.5+.5*ao);
}
vec3 fogged(vec3 c,vec3 p,vec3 V,float dist){
  float f=1.-exp(-pow(dist*uHor.w,1.25)); f*=mix(1.,.5,clamp(p.y/140.,0.,1.));
  vec3 d=-V; d.y=max(d.y,.015); return mix(c,skyGrad(normalize(d)),f);
}
`;

// ---------------------------------------------------------------- static world
const VS_STATIC = G_HEAD+`
layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec2 aT; layout(location=4) in uvec4 aM;
#ifdef INST
layout(location=5) in vec4 iA; layout(location=6) in vec4 iB;
#endif
uniform mat4 uPV;
out vec3 vP; out vec3 vN; out vec4 vC; out vec2 vT; flat out uvec4 vM; flat out float vI;
void main(){
  vec3 p=aP,n=aN.xyz; vI=0.;
#ifdef INST
  p*=iB.x; float c=cos(iA.w),s=sin(iA.w); p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s); n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
  if(iB.z!=0.){ float ca=cos(iB.z),sa=sin(iB.z); vec2 ax=vec2(cos(iB.y),sin(iB.y)); float d=dot(p.xz,ax),e=d*ca+p.y*sa; p.y=p.y*ca-d*sa; p.xz+=ax*(e-d); d=dot(n.xz,ax); e=d*ca+n.y*sa; n.y=n.y*ca-d*sa; n.xz+=ax*(e-d); }
  p+=iA.xyz; vI=iB.w;
#endif
  if(aM.x==uint(M_LEAF)){ float w=sin(uCam.w*1.4+p.x*.31+p.z*.23)+.5*sin(uCam.w*2.9+p.x*.9); p.xz+=vec2(w,w*.6)*.045*(1.+uAmbD.w); }
  vP=p; vN=n; vC=aC; if(aM.x!=uint(M_ROAD)) vC.rgb=pow(vC.rgb,vec3(2.2)); vT=aT; vM=aM;
  gl_Position=uPV*vec4(p,1.);
}`;
const FS_STATIC = G_HEAD+G_LIB+`
in vec3 vP; in vec3 vN; in vec4 vC; in vec2 vT; flat in uvec4 vM; flat in float vI;
uniform sampler2D uAtlas;
layout(location=0) out vec4 oC;
const vec4 WR[8]=vec4[8](vec4(.29,.71,.25,.80),vec4(.04,.96,.10,.965),vec4(.17,.83,.20,.86),vec4(.27,.73,.24,.80),vec4(.12,.88,.60,.84),vec4(.12,.88,.06,.82),vec4(.07,.93,.07,.84),vec4(.02,.98,.36,.80));
const vec3 BRND[6]=vec3[6](vec3(.55,.10,.05),vec3(.03,.20,.20),vec3(.60,.36,.06),vec3(.05,.09,.18),vec3(.30,.04,.09),vec3(.09,.17,.08));
float box1(float x,float a,float b,float f){ return clamp((x-a)/f+.5,0.,1.)*clamp((b-x)/f+.5,0.,1.); }
vec3 room(vec2 f,vec3 d,float r,float lit){
  vec3 iv=1./d; float tx=((d.x>0.?1.:0.)-f.x)*iv.x,ty=((d.y>0.?1.:0.)-f.y)*iv.y,tz=iv.z; float t=min(min(tx,ty),tz); vec3 h=vec3(f,0.)+d*t;
  vec3 a=mix(vec3(.62,.46,.30),vec3(.34,.44,.46),step(.5,fract(r*7.3))); a=mix(a,vec3(.66,.60,.52),step(.7,r));
  vec3 c; if(t==tz){ c=a; float q=floor(h.x*5.+r*9.); if(h.y<.22+.38*fract(r*31.+q*.37)) c=a*(.22+.35*fract(q*.71+r*3.)); } else if(t==ty) c=d.y>0.?a*1.15:a*.38; else c=a*.72;
  return c*(1.-.5*h.z)*lit;
}
void facade(vec3 n,vec3 V,float dist,vec2 fw0,inout vec3 alb,inout vec3 emi,out float gls,out vec3 gn){
  gls=0.; gn=n; int st=int(vM.z&7u); float sd=float(vM.y),nf=float(vM.w>>2u); bool shops=(vM.w&1u)!=0u; vec2 uv=vT; vec3 T=normalize(cross(vec3(0.,1.,0.),n)); float al=dot(vP,T);
  alb*=.86+.26*textureLod(uNoiseT,vec2(al,vP.y*.55)*.045,0.).r;
  float near=clamp(1.6-dist*.018,0.,1.);
  if(st==3){ vec2 b=vec2(al*4.1,vP.y*12.5); b.x+=.5*mod(floor(b.y),2.); vec2 g=fract(b); float e=min(min(g.x,1.-g.x)*2.6,min(g.y,1.-g.y)); alb*=mix(1.,(.78+.34*h21(floor(b)))*mix(.72,1.,smoothstep(.03,.16,e)),near); }
  if(st==4) alb*=mix(1.,.84+.22*abs(sin(al*9.)),near);
  if(uv.y<0.){ alb=mix(alb*.5,vec3(.085,.078,.076),.6)*(.8+.4*h21(vec2(al*1.1,vP.y*2.2))); return; }
  if(uv.y>nf) return;
  if(st==2||st==5||st==0){ float g=fract(uv.y); if(g<.045&&uv.y>1.) alb*=st==0?.9:1.16; }
  float k=exp2(max(0.,ceil(log2(max(fw0.x,fw0.y)*2.4)))); vec2 q=uv/k,id=floor(q),f=q-id,fw=fw0/k; vec4 w=WR[st];
  bool g0=uv.y<1.&&k<1.5; float r1=h21(id+vec2(sd*3.,sd*7.)),r2=h21(id.yx+vec2(sd*5.+9.,sd)); float shopLit=0.; bool door=false; vec3 frame=alb*.55;
  if(g0&&shops){ float si=floor(uv.x/3.),sr=h21(vec2(si,sd+3.)); w=vec4(.045,.955,.13,.74); vec3 bc=BRND[int(sr*5.99)]; if(f.y>.78||f.y<.1) alb=mix(alb,bc,.92); else alb=mix(alb,bc*.6,.85); frame=bc*.7; shopLit=step(.22,sr); if(mod(id.x,3.)==1.){ door=true; w.z=.02; w.x=.2; w.y=.8; } }
  else if(g0&&st==4){ if(mod(id.x,2.)<1.){ float m=box1(f.x,.08,.92,fw.x)*box1(f.y,.0,.86,fw.y); vec3 dc=BRND[int(h21(vec2(id.x,sd))*5.99)]*1.3+.05; alb=mix(alb,dc*(.75+.35*smoothstep(.2,.5,abs(fract(f.y*11.)-.5))),m); return; } else return; }
  else if(g0&&(st==0||st==3)&&mod(id.x+sd,3.)<1.){ float m=box1(f.x,.3,.7,fw.x)*box1(f.y,.0,.72,fw.y); alb=mix(alb,BRND[int(h21(vec2(sd,id.x))*5.99)]*.9,m); if(box1(f.x,.26,.74,fw.x)*box1(f.y,0.,.77,fw.y)>.5&&m<.5) alb*=1.2; return; }
  if(st==0&&k<1.5&&!shops){ vec3 sc=BRND[int(h21(vec2(sd,4.))*5.99)]*1.25+.02; float m=(box1(f.x,w.x-.17,w.x-.01,fw.x)+box1(f.x,w.y+.01,w.y+.17,fw.x))*box1(f.y,w.z,w.w,fw.y); alb=mix(alb,sc*(.7+.4*smoothstep(.1,.4,abs(fract(f.y*16.)-.5))),m*step(.25,r2)); }
  else if(st==0&&k<1.5&&uv.y>1.){ vec3 sc=BRND[int(h21(vec2(sd,4.))*5.99)]*1.25+.02; float m=(box1(f.x,w.x-.17,w.x-.01,fw.x)+box1(f.x,w.y+.01,w.y+.17,fw.x))*box1(f.y,w.z,w.w,fw.y); alb=mix(alb,sc*(.7+.4*smoothstep(.1,.4,abs(fract(f.y*16.)-.5))),m); }
  float m=box1(f.x,w.x,w.y,fw.x)*box1(f.y,w.z,w.w,fw.y);
  vec2 bd=vec2(.035,.045); float mi=box1(f.x,w.x+bd.x,w.y-bd.x,fw.x)*box1(f.y,w.z+bd.y,w.w-bd.y,fw.y);
  if(st==0||st==3||st==6){ float mu=1.-box1(f.x,(w.x+w.y)*.5-.012,(w.x+w.y)*.5+.012,fw.x); mi*=mu; }
  if(st==5&&k<1.5&&uv.y>1.){ float rl=box1(f.y,.0,.30,fw.y); alb=mix(alb,alb*.82,rl*.6); if(f.y<.30){ float b=step(.5,fract(uv.x*9.)); mi*=mix(1.,b,.8); } }
  vec3 fr=st==1?vec3(.05,.055,.06):st==0||st==5||st==6?vec3(.62,.58,.5):frame; alb=mix(alb,fr,m);
  if(mi<=.001) return;
  float F=.06+.94*pow(1.-max(dot(n,V),0.),5.); gn=normalize(n+(T*(r1-.5)+vec3(0.,r2-.5,0.))*(st==1?.035:.02));
  vec3 tint=st==1?mix(vec3(.10,.17,.18),vec3(.17,.12,.08),step(.5,fract(sd*.137))):vec3(.05,.065,.07);
  float on=step(r1,uGlow.w); vec3 lc=mix(vec3(1.,.66,.32),vec3(.72,.88,1.),step(.78,r2)); if(g0&&shops){ on=shopLit*max(smoothstep(.15,.5,uSunC.w),.12); lc=vec3(1.,.78,.5); }
  vec3 inside=tint*(uAmbU.rgb+uAmbD.rgb)*.35;
  if(k<1.5&&dist<85.){ vec3 d=-V; vec3 td=vec3(dot(d,T),d.y,max(-dot(d,n),.08)); vec3 cell=vec3(2.6,3.3,g0?4.2:3.4); vec2 wf=vec2((f.x-w.x)/(w.y-w.x),(f.y-w.z)/(w.w-w.z)); vec3 rm=room(wf,td/cell*vec3(1./(w.y-w.x),1./(w.w-w.z),1.),r2,1.);
    vec3 amb=(uAmbU.rgb*.16+vec3(.004)); if(g0&&shops) amb+=vec3(.16,.12,.07)*shopLit; vec3 rr=rm*amb; emi=rm*lc*on*(1.1+.9*r2); inside=mix(inside,rr,.85); }
  else emi=lc*on*(.42+.75*r2);
  if(r2>.6&&!(g0&&shops)&&st!=1) emi*=mix(1.,.25,step(f.y,.8)*step(w.z+(w.w-w.z)*(1.-r1),f.y));
  emi*=mi*(1.-F*.6); alb=mix(alb,vec3(0.),mi); emi+=inside*mi; gls=mi*F*(st==1?1.35:1.)+mi*(st==1?.24:.07);
  emi*=1.-.45*mi*smoothstep(w.w-.14,w.w,f.y);
}
void road(vec2 fw,inout vec3 alb,inout float gls,inout float wetk){
  float L=floor(vC.r*255.+.5)*2.56+floor(vC.g*255.+.5)*.01, hw=float(vM.z)*.1,u=vT.x,v=vT.y; uint kd=vM.w&3u; bool zA=(vM.w&4u)!=0u,zB=(vM.w&8u)!=0u; vec2 w=vP.xz;
  float a=texture(uNoiseT,w*.023).r,b=texture(uNoiseT,w*.21).g,g=texture(uNoiseT,w*1.7).b; float au=fw.x*.75+.003,av=fw.y*.75+.003,mk=0.;
  if(kd==0u){ vec2 c=w*vec2(4.6,6.4); c.x+=.5*mod(floor(c.y),2.); vec2 e=fract(c); float ed=min(min(e.x,1.-e.x)*1.3,min(e.y,1.-e.y)); float nr=clamp(1.4-max(fw.x,fw.y)*9.,0.,1.); alb=mix(vec3(.115,.100,.092),vec3(.17,.145,.125),a)*mix(1.,(.7+.5*h21(floor(c)))*mix(.55,1.,smoothstep(.02,.16,ed)),nr); alb*=1.-.18*smoothstep(.35,0.,abs(abs(u)-hw+.25)); gls=.05; return; }
  alb=vec3(.070,.068,.073)*(.72+.6*a)*(.84+.32*g); alb*=1.-.20*smoothstep(.60,.63,texture(uNoiseT,w*.012+.37).g);
  float lane=kd==2u||kd==3u?3.5:3.4; float tr=abs(abs(fract(abs(u)/lane)-.5)*lane-.75); alb*=.88+.12*smoothstep(.0,.5,tr);
  float a0=zA?5.4:0.,b0=zB?5.4:0.; float mid=box1(v,a0,L-b0,av);
  if(kd==1u){ mk=box1(abs(u),-1.,.075,au)*step(fract(v/7.),.45)*mid; mk=max(mk,box1(abs(u),hw-2.05,hw-1.97,au)*step(fract(v/6.),.16)*mid*.8); }
  else { mk=box1(abs(u),.12,.24,au)*mid; mk=max(mk,box1(abs(u),3.72,3.86,au)*step(fract(v/9.),.36)*mid); mk=max(mk,box1(abs(u),hw-.42,hw-.30,au)*mid); }
  float ze=0.; if(zA) ze=max(ze,box1(v,.9,3.7,av)); if(zB) ze=max(ze,box1(L-v,.9,3.7,av)); ze*=box1(fract(u/1.15+.25),.0,.5,au/1.15)*step(abs(u),hw-.35);
  float sb=0.; if(zA&&u<0.) sb=box1(v,4.5,4.95,av); if(zB&&u>0.) sb=max(sb,box1(L-v,4.5,4.95,av)); sb*=step(abs(u),hw-.2); mk=max(mk,max(ze,sb));
  mk*=.5+.5*smoothstep(.28,.55,b+g*.15); vec3 col=kd==1u||mk==ze||mk==sb?vec3(.52,.50,.45):abs(u)<1.?vec3(.60,.34,.05):vec3(.52,.50,.45); alb=mix(alb,col,mk*.92); gls=.04; wetk=smoothstep(.40,.62,a)*.7+.3;
}
void main(){
  int m=int(vM.x);
#ifndef OUTD
 gIn=inVol(vP); if(gIn>.5&&m==M_GROUND) discard;
#endif
 vec3 n=normalize(vN),V=uCam.xyz-vP; float dist=length(V); V/=dist; vec3 alb=vC.rgb,emi=vec3(0.),gn=n; float gls=0.,ao=1.,wetk=.25,wrap=0.; vec2 fw=max(abs(dFdx(vT))+abs(dFdy(vT)),vec2(1e-5));
  vec2 wuv=WMAP(vP.xz);
  if(m==M_GROUND) n=normalize(mix(normalize(cross(dFdx(vP),dFdy(vP))),n,.4));
  if(m==M_FACADE){ facade(n,V,dist,fw,alb,emi,gls,gn); ao=1.-.55*textureLod(uAoT,wuv+n.xz*2.2*WMAPV,0.).r*clamp(1.-vT.y*.22,0.,1.); ao*=.72+.28*clamp(vT.y*.7+.2,0.,1.); }
  else if(m==M_ROAD){ road(fw,alb,gls,wetk); ao=1.-.35*textureLod(uAoT,wuv,0.).r; }
  else if(m==M_JUNC){ float a=texture(uNoiseT,vP.xz*.023).r,g=texture(uNoiseT,vP.xz*1.7).b; alb=vM.w==0u?mix(vec3(.115,.100,.092),vec3(.17,.145,.125),a)*(.8+.3*g):vec3(.070,.068,.073)*(.72+.6*a)*(.84+.32*g); gls=.04; wetk=smoothstep(.40,.62,a)*.7+.3; }
  else if(m==M_PAVE){ float a=texture(uNoiseT,vP.xz*.05).r; vec2 c=vP.xz*vec2(.9); float nr=clamp(1.3-dist*.02,0.,1.); vec2 e=abs(fract(vec2(vT.x*1.1,vT.y*.8))-.5); alb*=.84+.28*a; alb*=1.-.22*nr*smoothstep(.455,.485,max(e.x,e.y)); alb*=.93+.14*nr*(h21(floor(vec2(vT.x*1.1,vT.y*.8)))-.5); if(vM.z==1u) alb=mix(alb*1.25,alb,smoothstep(.22,.26,vT.x)); ao=1.-.5*textureLod(uAoT,wuv,0.).r; gls=.03; wetk=.4; }
  else if(m==M_MOSAIC){ float wv=sin(vT.y*.42)*1.25+sin(vT.y*.21+1.)*.5,s=(vT.x+wv)*1.55; float aa=fw.x*1.6+fw.y*.8+.02; float k=smoothstep(-aa,aa,sin(s)); float tn=h21(vP.xz*7.); float nr=clamp(1.2-dist*.03,0.,1.); alb=mix(vec3(.070,.066,.068),vec3(.60,.55,.47),k)*(1.-nr*.22*(tn-.3)); alb*=.86+.26*texture(uNoiseT,vP.xz*.04).r; ao=1.-.4*textureLod(uAoT,wuv,0.).r; gls=.05; wetk=.5; }
  else if(m==M_GROUND){ float a=texture(uNoiseT,vP.xz*.031).r,b=texture(uNoiseT,vP.xz*.33).g; alb*=(.70+.42*a)*(.80+.34*b); if(vM.z==1u) alb*=.97+.12*sin(vP.x*2.1+vP.z*1.4+a*9.)*clamp(1.-dist*.02,0.,1.); alb*=mix(.45,1.,smoothstep(.05,.9,vP.y)); ao=1.-.45*textureLod(uAoT,wuv,0.).r; gls=.02*smoothstep(1.,.1,vP.y); wetk=.15; }
  else if(m==M_LEAF){ float b=texture(uNoiseT,(vP.xz+vP.y*.7)*.55).g; alb=mix(alb,vec3(dot(alb,vec3(.3,.5,.2))),.22)*(.46+.5*b)*(.62+.5*vT.y); alb=mix(alb,alb*vec3(1.30,1.0,.62),vI*.7); wrap=.4; }
  else if(m==M_TILE){ float nr=clamp(1.4-dist*.014,0.,1.); float r=fract(vT.y*2.9); alb*=1.+nr*(.16*sin(vT.x*TAU2)-.30*smoothstep(.72,1.,r)); alb*=.78+.44*h21(floor(vec2(vT.x,vT.y*2.9))+vec2(float(vM.y)))*nr+.22*(1.-nr); }
  else if(m==M_STONE){ vec2 b=vec2(vT.x*.75,vT.y*1.5); b.x+=.5*mod(floor(b.y),2.); vec2 e=abs(fract(b)-.5); float nr=clamp(1.4-dist*.012,0.,1.); alb*=(.72+.5*mix(.5,h21(floor(b)),nr))*(1.-.4*nr*smoothstep(.42,.49,max(e.x*.96,e.y))); alb*=mix(.35,1.,smoothstep(-.2,1.4,vP.y)); }
  else if(m==M_PLANK){ float p=floor(vT.x*4.5); alb*=.72+.42*h21(vec2(p,floor(vT.y*.28+h21(vec2(p,3.))*4.))); alb*=1.-.45*smoothstep(.40,.48,abs(fract(vT.x*4.5)-.5))*clamp(1.3-dist*.03,0.,1.); ao=1.-.4*textureLod(uAoT,wuv,0.).r; }
  else if(m==M_BOX){ float s=sin(vT.x*TAU2*1.8); alb*=mix(.92,.74+.34*smoothstep(-.4,.5,s),clamp(1.5-dist*.012,0.,1.)); alb*=.82+.3*texture(uNoiseT,vT*.07+float(vM.y)*.13).r; gls=.04; }
  else if(m==M_SIGN){ vec4 t=texture(uAtlas,vT); alb=t.rgb; emi=t.rgb*(float(vM.z)/64.)*smoothstep(.1,.6,uSunC.w); gls=.03; }
  else if(m==M_LAMP){ emi=alb*(.25+8.*uMisc.x*(1.-step(1.5,vI))); }
  else if(m==M_GLOW){ emi=alb*float(vM.z)/16.*mix(.25,1.,max(smoothstep(.05,.5,uSunC.w),gIn)); }
  else if(m==M_LAVA){ float a=texture(uNoiseT,vP.xz*.05+uCam.w*.008).r,b=texture(uNoiseT,vP.xz*.13-uCam.w*.013).g; float q=smoothstep(.42,.66,a*.6+b*.5); emi=mix(vec3(.05,.01,.004),vec3(5.2,1.25,.14),q*q); alb=vec3(.02); }
  else if(m==M_BLINK){ emi=alb*(.15+7.*smoothstep(.55,.9,sin(uCam.w*2.4+float(vM.y)))*smoothstep(.1,.4,uSunC.w)); }
  else if(m==M_POOL){ float a=texture(uWaveT2,vP.xz*.16+uCam.w*.02).r; alb=mix(vec3(.02,.30,.34),vec3(.12,.62,.62),a); gls=.18+.5*pow(1.-max(V.y,0.),4.); gn=normalize(n+vec3(a-.5,0.,.5-a)*.12); }
  else if(m==M_GLOSS){ gls=vC.a; alb*=.94+.12*texture(uNoiseT,vP.xz*.2).r; }
  else if(m==M_WINDOW){ // frosted glass: glows with whatever daylight or lamplight is behind it
    float a=texture(uNoiseT,vT*1.7).r; emi=(uIn3.rgb*.9+uIn2.rgb*1.6+vC.rgb*float(vM.z)/32.)*(.75+.25*a); alb=vC.rgb*.25; gls=.25+.5*pow(1.-max(dot(n,V),0.),4.); }
  else if(m==M_SCREEN){ float t=uCam.w,sc=.82+.18*sin(vT.y*220.+t*11.); vec3 img=vC.rgb*(.55+.45*sin(t*.6+vec3(0.,2.1,4.2)+vT.x*2.5+float(vM.y)));
    if(vM.z==1u) img=mix(vC.rgb*.25,vC.rgb*1.4,step(.45,fract(vT.y*9.))*step(fract(vT.x*2.3+floor(vT.y*9.)*.61+floor(t*.5)*.13),.72));
    emi=img*sc*1.5; alb=vec3(.01); gls=.18; }
  else if(m==M_CARPET){ float a=texture(uNoiseT,vT*.5).r,b=texture(uNoiseT,vT*6.).g; alb*=.80+.2*a+.12*b; if(vM.z>0u){ vec2 f=abs(fract(vT*float(vM.z)*.25)-.5); alb*=1.-.2*step(.43,max(f.x,f.y)); } }
  else if(m==M_FLOOR){ float sz=vM.z>0u?float(vM.z)*.05:.5; vec2 q=vT/sz,id=floor(q),f=fract(q); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),nr=clamp(1.6-dist*.05,0.,1.);
    if((vM.w&1u)!=0u&&mod(id.x+id.y,2.)>.5) alb=mix(alb*.18,vec3(.10,.10,.11),.5); alb*=.93+.12*h21(id+float(vM.y))*nr; alb*=mix(1.,.6,(1.-smoothstep(.015,.045,e))*nr); gls=vC.a>0.?vC.a:.1; }
  else { alb*=.90+.2*texture(uNoiseT,(vP.xz+vP.yy)*.18).r; ao=1.-.35*textureLod(uAoT,wuv,0.).r*smoothstep(6.,0.,vP.y-2.); }
  if(gIn>.5) ao=1.;
  float wet=uAmbU.w*max(n.y,0.)*(1.-gIn); if(wet>.01&&m!=M_LEAF){ alb*=1.-.42*wet*(.5+.5*wetk); float F=.03+.97*pow(1.-max(dot(n,V),0.),5.); gls=max(gls,wet*wetk*(F*1.5+.05)); gn=normalize(gn+(texture(uNoiseT,vP.xz*.8+uCam.w*vec2(.5,.3)).rgb-.5)*.05*uAmbD.w); }
  vec3 c=alb*lightAll(vP,n,ao,wrap);
  if(gls>.004){ vec3 r=reflect(-V,gn); c+=env(r)*gls; float sp=pow(max(dot(r,uSun.xyz),0.),180.)*(1.-gIn); if(sp>.001) c+=uSunC.rgb*sp*gls*9.*shadowAt(vP,n);
    if(uMisc.x>.01&&wet>.05&&n.y>.6){ vec3 q=vP+vec3(r.x,0.,r.z)*3.5; c+=(lampAt(q,n)+lampAt(q+vec3(r.x,0.,r.z)*6.,n))*gls*.55; } }
  c+=emi; oC=vec4(fogged(c,vP,V,dist),1.);
}`.replace(/TAU2/g,'6.2831853').replace('uWaveT2','uNoiseT');
const FS_VOID = `precision mediump float; void main(){}`;

// ---------------------------------------------------------------- moving things (cars, people, boats)
const VS_DYN = G_HEAD+`
layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec2 aT; layout(location=4) in uvec4 aM;
uniform mat4 uPV; uniform mat4 uB[16]; uniform vec4 uDent[4]; uniform int uMask;
out vec3 vP; out vec3 vN; out vec4 vC; out vec2 vT; flat out uvec4 vM; out vec3 vL;
void main(){
  int b=int(aN.w*127.+.5); vec3 p=aP; vL=aP;
  if(aM.w!=0u&&((uMask>>int(aM.w-1u))&1)==0) p=vec3(0.);
  if(b==0) for(int i=0;i<4;i++){ float a=uDent[i].w; if(a>0.){ vec3 d=p-uDent[i].xyz; float k=max(0.,1.-dot(d,d)/(1.1+a*1.2)); vec3 dir=-normalize(vec3(uDent[i].x,uDent[i].y*.3,uDent[i].z)); p+=dir*k*k*a*(.75+.5*fract(sin(dot(aP,vec3(12.9,78.2,37.7)))*437.5)); } }
  vec4 w=uB[b]*vec4(p,1.); vP=w.xyz; vN=mat3(uB[b])*aN.xyz; vC=aC; vC.rgb=pow(vC.rgb,vec3(2.2)); vT=aT; vM=aM; gl_Position=uPV*w;
}`;
const FS_DYN = G_HEAD+G_LIB+`
in vec3 vP; in vec3 vN; in vec4 vC; in vec2 vT; flat in uvec4 vM; in vec3 vL;
uniform vec4 uPal[8]; uniform vec4 uLit,uFx; uniform int uFlat; uniform sampler2D uAtlas;
layout(location=0) out vec4 oC;
void main(){
#ifndef OUTD
  if(uFx.z<1.){ ivec2 g=ivec2(gl_FragCoord.xy)&3; float d=(float((g.x^g.y)*2+(g.x&1))+.5*float(g.y&1)+.25)/8.; if(d>uFx.z) discard; }
  gIn=inVol(vP);
#endif
  int m=int(vM.x); vec3 V=uCam.xyz-vP; float dist=length(V); V/=dist;
  vec3 n=uFlat==1?normalize(cross(dFdx(vP),dFdy(vP))):normalize(vN); if(dot(n,V)<-.2) n=-n;
  vec3 alb=vC.rgb,emi=vec3(0.); float gls=0.,ao=1.;
  if(m==M_PAINT||m==M_PAINT2||m==M_DECAL){ vec3 b=uPal[m==M_DECAL?int(vM.z):m-M_PAINT].rgb; alb=m==M_DECAL?mix(b,vC.rgb,pow(texture(uAtlas,vT).r,.4545)):b*vC.rgb; gls=.05+.75*pow(1.-max(dot(n,V),0.),4.)+uPal[0].a*.16; float dirt=uFx.w*smoothstep(.75,.2,vL.y)*(.4+.8*texture(uNoiseT,vL.xz*.35+vL.y*.4).r); alb=mix(alb,vec3(.10,.085,.07),clamp(dirt,0.,.8)); gls*=1.-dirt*.7; }
  else if(m==M_GLASS){ alb=vec3(.012,.016,.018); gls=.10+.85*pow(1.-max(dot(n,V),0.),4.); }
  else if(m==M_HEAD){ alb=vec3(.75); emi=vec3(1.,.90,.70)*(uLit.x*6.); gls=.1; }
  else if(m==M_TAIL){ alb=vec3(.30,.012,.008); emi=vec3(1.,.05,.02)*uLit.y*3.2; gls=.08; }
  else if(m==M_BEACA){ alb=vec3(.5,.16,.02); emi=vec3(1.,.36,.04)*uLit.z*9.; }
  else if(m==M_BEACB){ alb=vec3(.02,.35,.33); emi=vec3(.05,.95,.85)*uLit.w*9.; }
  else if(m==M_CHROME){ alb=vC.rgb*.4; gls=.55; }
  else if(m==M_RUBBER){ alb=vec3(.018,.017,.017)*(.7+.6*vC.r); }
  else if(m==M_NEON){ emi=uPal[2].rgb*(.4+2.4*smoothstep(.1,.5,uSunC.w)); }
  else if(m==M_SIGN){ vec4 t=texture(uAtlas,vT); alb=t.rgb; emi=t.rgb*(float(vM.z)/64.)*(.15+smoothstep(.1,.6,uSunC.w)); }
  else if(m==M_LAMP){ emi=alb*(.3+5.*uMisc.x); }
  else if(m>=M_PAL){ alb=uPal[m-M_PAL].rgb*(.82+.3*vC.r); }
  else if(m==M_GLOSS) gls=vC.a;
  alb=mix(alb,vec3(.016,.014,.013)*(.6+texture(uNoiseT,vL.xz*.7+vL.yy*.5).r),uFx.x); gls*=1.-uFx.x*.9; emi*=1.-uFx.x;
  float wet=uAmbU.w*.5*(1.-gIn); alb*=1.-.25*wet; gls+=wet*.10*max(n.y,0.);
  ao=mix(.55,1.,clamp(vL.y*1.6+.12,0.,1.)); if(uFlat==0) ao=.9;
  vec3 c=alb*lightAll(vP,n,ao,uFlat==0?.25:0.);
  if(gls>.004){ vec3 r=reflect(-V,n); vec3 e=env(r); float bl=h21(vec2(atan(r.z,r.x)*5.+vP.x*.05,3.))*.42; if(r.y>-.02) e*=mix(.42,1.,smoothstep(bl-.03,bl+.03,r.y)); e+=lampAt(vP+vec3(r.x,0.,r.z)*4.,vec3(0.,1.,0.))*.35*(1.-gIn); c+=e*gls; float sp=pow(max(dot(r,uSun.xyz),0.),90.)*(1.-gIn); if(sp>.002) c+=uSunC.rgb*sp*min(gls*6.,1.6)*shadowAt(vP,n); }
  c+=emi; c=mix(c,vec3(3.,2.6,2.),uFx.y); oC=vec4(fogged(c,vP,V,dist),1.);
}`;

// ---------------------------------------------------------------- sky
const VS_FULL = `out vec2 vUV; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUV=p; gl_Position=vec4(p*2.-1.,Z,1.); }`;
const FS_SKY = G_HEAD+G_LIB+`
in vec2 vUV; layout(location=0) out vec4 oC;
void main(){
  vec4 a=uInv*vec4(vUV*2.-1.,1.,1.); vec3 d=normalize(a.xyz/a.w-uCam.xyz); vec3 c=skyGrad(d); float night=uSunC.w;
  if(d.y>0.){
    if(night>.05){ vec3 q=d*140.; vec3 i=floor(q); float h=h21(i.xy+i.z*57.); if(h>.985){ vec3 f=fract(q)-.5; float s=smoothstep(.30,.0,length(f)); c+=vec3(.8,.88,1.)*s*night*(h-.985)*70.*(.6+.4*sin(uCam.w*3.+h*900.))*smoothstep(0.,.2,d.y); } }
    float sd=dot(d,uSun.xyz); if(night<.5) c+=uSunC.rgb*(smoothstep(.99925,.99965,sd)*9.+pow(max(sd,0.),900.)*1.5); else { float md=smoothstep(.99935,.9995,sd); vec2 mu=vec2(dot(d,normalize(cross(uSun.xyz,vec3(0.,1.,0.)))),d.y-uSun.y); c=mix(c,vec3(1.5,1.6,1.75)*(.62+.6*textureLod(uNoiseT,mu*9.,0.).r),md*night); c+=vec3(.30,.40,.55)*pow(max(sd,0.),300.)*.45*night; }
    vec2 q=d.xz/(d.y+.10); vec2 w=uCam.w*vec2(.0016,.0007); float n=texture(uNoiseT,q*.055+w).r*.62+texture(uNoiseT,q*.17+w*2.1).g*.28+texture(uNoiseT,q*.5+w*3.).r*.10;
    vec2 sv=normalize(uSun.xz+1e-4)*.35; float n2=texture(uNoiseT,(q+sv)*.055+w).r*.62+texture(uNoiseT,(q+sv)*.17+w*2.1).g*.28+.05;
    float cv=uZen.w,k=smoothstep(.70-cv*.48,.80-cv*.36,n); float lit=clamp((n-n2)*3.6+.52,0.,1.);
    vec3 cl=mix(uAmbU.rgb*.55+uHor.rgb*.30,uAmbU.rgb*.65+uHor.rgb*.45+uSunC.rgb*.24+uGlow.rgb*.4*pow(max(sd,0.),3.),lit); c=mix(c,cl,k*.92*smoothstep(.015,.16,d.y));
  }
  oC=vec4(c,1.);
}`;

// ---------------------------------------------------------------- water
const VS_WATER = G_HEAD+`layout(location=0) in vec2 aQ; out vec3 vP; void main(){ vec3 p=vec3(uCam.x+aQ.x,0.,uCam.z+aQ.y); vP=p; gl_Position=uVP*vec4(p,1.); }`;
const FS_WATER = G_HEAD+G_LIB+`
in vec3 vP; layout(location=0) out vec4 oC; uniform sampler2D uSceneT,uDepthT,uWaveT; uniform int uSteps;
float lin(float z){ return 2.*uMisc.z*uMisc.w/(uMisc.w+uMisc.z-(z*2.-1.)*(uMisc.w-uMisc.z)); }
void main(){
  vec3 V=uCam.xyz-vP; float dist=length(V); V/=dist; vec2 uv=gl_FragCoord.xy*uRes.zw,p=vP.xz; float t=uCam.w;
  float lag=1.-smoothstep(225.,300.,length(p)); float amp=mix(1.,.55,lag);
  vec2 a=texture(uWaveT,p*.011+t*vec2(.006,.004)).rg*2.-1.,b=texture(uWaveT,p*.047+t*vec2(-.013,.017)).rg*2.-1.,d=texture(uWaveT,p*.19+t*vec2(.04,-.03)).rg*2.-1.;
  float at=1./(1.+dist*.010); vec2 nn=(a*.55+b*.50*at+d*.42*at*at)*amp*(1.+uAmbD.w*.6); vec3 N=normalize(vec3(nn.x*.30,1.,nn.y*.30));
  float zw=lin(gl_FragCoord.z),zs=lin(texture(uDepthT,uv).r); float th=max(zs-zw,0.)*dist/zw; vec2 ruv=uv+N.xz*.06*min(th*.35,1.)/(1.+dist*.02); float zr=lin(texture(uDepthT,ruv).r); if(zr<zw){ ruv=uv; zr=zs; } th=max(zr-zw,0.)*dist/zw;
  float wd=th*max(V.y,.12); vec3 under=texture(uSceneT,ruv).rgb; vec3 sunl=uAmbU.rgb*.9+uSunC.rgb*max(uSun.y,0.)*.55;
  vec3 deep=mix(vec3(.006,.060,.082),vec3(.010,.115,.118),lag)*sunl; vec3 shal=vec3(.05,.34,.31)*sunl; vec3 ab=exp(-vec3(.62,.16,.14)*(th*.55+wd*.6)); vec3 refr=under*ab+mix(deep,shal,exp(-wd*.42))*(1.-ab);
  vec3 r=reflect(-V,N); r.y=abs(r.y)+.004; r=normalize(r); vec3 rf=skyGrad(r);
  if(uSteps>0){ float st=1.6+dist*.02,tt=st*(.5+h21(gl_FragCoord.xy)); vec3 rr=normalize(vec3(r.x,max(r.y,.01),r.z)); for(int i=0;i<uSteps;i++){ vec3 q=vP+rr*tt; vec4 c=uVP*vec4(q,1.); if(c.w<=0.) break; vec2 s=c.xy/c.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) break; float zd=lin(textureLod(uDepthT,s,0.).r),df=c.w-zd; if(df>0.){ if(df<st*3.5+c.w*.05&&zd<uMisc.w*.9){ vec2 e=smoothstep(vec2(0.),vec2(.08),s)*smoothstep(vec2(0.),vec2(.08),1.-s); rf=mix(rf,textureLod(uSceneT,s,0.).rgb,e.x*e.y*.92); } break; } st*=1.22; tt+=st; } }
  float F=.025+.975*pow(1.-clamp(dot(N,V),0.,1.),5.); F=min(F,.82); vec3 c=mix(refr,rf,F);
  vec3 N2=normalize(vec3(nn.x*.5,1.,nn.y*.5)); float sp=pow(max(dot(reflect(-V,N2),uSun.xyz),0.),260.); c+=uSunC.rgb*sp*(uSunC.w>.5?1.6:3.4)*shadowAt(vP,vec3(0.,1.,0.));
  float fo=texture(uNoiseT,p*.11+t*vec2(.015,-.01)).g,fl=texture(uNoiseT,p*.5-t*.03).r; float ed=smoothstep(1.15,.0,wd+.45*sin(t*.9+fo*9.+p.x*.06)*.45); float foam=ed*smoothstep(.38,.62,fo*.55+fl*.5+ed*.22); foam+=.20*(1.-lag)*smoothstep(.62,.80,texture(uNoiseT,p*.0105+t*.004).r*.62+fo*.22+fl*.16)*smoothstep(.0,.5,b.x+.2)*at;
  vec3 fc=vec3(.82,.86,.84)*(uAmbU.rgb+uSunC.rgb*max(uSun.y,0.)*.7+lampAt(vP+vec3(0.,2.,0.),vec3(0.,1.,0.))); c=mix(c,fc,clamp(foam,0.,.85)); c+=lampAt(vec3(vP.x,2.6,vP.z),vec3(0.,1.,0.))*vec3(.05,.09,.08)+dynLit(vP,N)*vec3(.05,.10,.10);
  oC=vec4(fogged(c,vP,V,dist),1.);
}`;

// ---------------------------------------------------------------- ponds: the twin towers' lake and the fountains' pools (36_water.js)
// Still water in a basin. Fine ripples that gusts of wind sweep across; rings running out from wherever a jet falls in, with
// churned white water right where it lands; through the surface the floor, lit by wavering caustics and fading into the
// water's own colour with depth; the sky and the buildings mirrored on top, more strongly the flatter you look across it.
// aP.w is how far the point is from the shore. uTint: absorption per metre (rgb) and how rough the surface is; uDeep: the
// colour the water turns when deep, and how strong the caustics are; uLite: light shining up from under the jets at night.
const VS_POND = G_HEAD+`layout(location=0) in vec4 aP; out vec3 vP; out float vE; void main(){ vP=aP.xyz; vE=aP.w; gl_Position=uVP*vec4(aP.xyz,1.); }`;
const FS_POND = G_HEAD+G_LIB+`
in vec3 vP; in float vE; layout(location=0) out vec4 oC; uniform sampler2D uSceneT,uDepthT,uWaveT; uniform int uSteps,uNJ; uniform vec4 uJ[16],uTint,uDeep,uLite;
float lin(float z){ return 2.*uMisc.z*uMisc.w/(uMisc.w+uMisc.z-(z*2.-1.)*(uMisc.w-uMisc.z)); }
float caus(vec2 q,float t){ float a=texture(uNoiseT,q*.61+t*vec2(.043,.027)).r,b=texture(uNoiseT,q*.83+vec2(.37,.11)-t*vec2(.031,.046)).r,c=texture(uNoiseT,q*1.9+t*vec2(-.05,.06)).g;
  return pow(smoothstep(.11,0.,abs(a-b)+(c-.5)*.05),2.)*1.4+smoothstep(.07,0.,abs(a-c))*.5; }
void main(){
  vec3 V=uCam.xyz-vP; float dist=length(V); V/=dist; vec2 uv=gl_FragCoord.xy*uRes.zw,p=vP.xz; float t=uCam.w,night=uSunC.w;
  float gust=smoothstep(.3,.85,texture(uNoiseT,p*.017+t*vec2(.012,.008)).r);
  vec2 a=texture(uWaveT,p*.23+t*vec2(.031,.022)).rg*2.-1.,b=texture(uWaveT,mat2(.8,-.6,.6,.8)*p*.57+t*vec2(-.05,.043)).rg*2.-1.,c=texture(uWaveT,mat2(.28,.96,-.96,.28)*p*1.43+t*vec2(.09,-.07)).rg*2.-1.;
  float at=1./(1.+dist*.025); vec2 nn=(a*.34+b*.30*at+c*.24*at*at)*(.2+.55*gust)*uTint.w;
  float foam=0.,glow=0.;
  for(int i=0;i<16;i++){ if(i>=uNJ) break; vec4 j=uJ[i]; vec2 d=p-j.xy; float r=length(d)+1e-3,s=j.z,R=j.w,k=r/R; if(k>9.) continue;
    float f=float(i)*1.7; nn+=d/r*(cos(r*14.-t*8.5+f)*.55+cos(r*23.-t*11.+f*2.3)*.3)*s*.12*exp(-max(r-R,0.)*.9)*smoothstep(0.,R*.7,r)*at;
    float ch=s*exp(-k*k*1.4); nn+=(texture(uNoiseT,p*2.9+t*vec2(.7,-.5)+f).rg-.5)*ch*.8;
    foam+=ch*smoothstep(.40,.72,texture(uNoiseT,p*2.1-t*vec2(.35,.55)+f*.37).g*.8+ch*.35); glow+=s*exp(-k*k*.35); }
  vec3 N=normalize(vec3(nn.x,1.,nn.y));
  // what's under the surface, bent by the ripples; th is how far the eye sees through water, wd roughly how deep it is
  float zw=lin(gl_FragCoord.z),zs=lin(texture(uDepthT,uv).r); float th=max(zs-zw,0.)*dist/zw; vec2 ruv=uv+N.xz*.035*min(th*.7,1.)/(1.+dist*.04);
  // only bend the view onto what is really under the water, not onto the ground beyond the basin's rim
  float dr=texture(uDepthT,ruv).r; vec4 hp=uInv*vec4(ruv*2.-1.,dr*2.-1.,1.); float zr=lin(dr); if(hp.y/hp.w>vP.y-.01||zr<zw){ ruv=uv; zr=zs; } th=max(zr-zw,0.)*dist/zw;
  float wd=th*max(V.y,.1); vec3 under=texture(uSceneT,ruv).rgb; vec3 pf=vP-V*th;
  float sun=max(uSun.y,0.)*(1.-night); if(sun>.01&&uDeep.w>0.) under*=1.+caus(pf.xz,t)*uDeep.w*sun*shadowAt(vec3(pf.x,vP.y,pf.z),vec3(0.,1.,0.))*exp(-wd*.9)*1.05;
  vec3 sunl=uAmbU.rgb*.9+uSunC.rgb*sun*.6; vec3 ab=exp(-uTint.rgb*(th*.45+wd*.9)); vec3 refr=under*ab+uDeep.rgb*sunl*(1.-ab);
  // reflection: march the scene's depth along the mirrored ray, the sky where it finds nothing
  vec3 r=reflect(-V,N); r.y=abs(r.y)+.004; r=normalize(r); vec3 rf=env(r);
  if(uSteps>0){ float st=.5+dist*.012,tt=st*(.8+.2*h21(gl_FragCoord.xy)); vec3 rr=normalize(vec3(r.x,max(r.y,.01),r.z)); for(int i=0;i<uSteps;i++){ vec3 q=vP+rr*tt; vec4 h=uVP*vec4(q,1.); if(h.w<=0.) break; vec2 s=h.xy/h.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) break; float zd=lin(textureLod(uDepthT,s,0.).r),df=h.w-zd; if(df>0.){ vec3 hp=uCam.xyz+(q-uCam.xyz)*(zd/h.w); if(df<st*3.5+h.w*.05&&zd<uMisc.w*.9&&hp.y>vP.y+.02){ vec2 e=smoothstep(vec2(0.),vec2(.08),s)*smoothstep(vec2(0.),vec2(.08),1.-s); rf=mix(rf,textureLod(uSceneT,s,0.).rgb,e.x*e.y*.95); } break; } st*=1.2; tt+=st; } }
  float F=.02+.98*pow(1.-clamp(dot(N,V),0.,1.),5.); F=min(F,.9); vec3 col=mix(refr,rf,F);
  float sp=pow(max(dot(reflect(-V,N),uSun.xyz),0.),420.); col+=uSunC.rgb*sp*5.*(1.-night)*shadowAt(vP,vec3(0.,1.,0.));
  col+=lampAt(vec3(vP.x,vP.y+2.,vP.z),vec3(0.,1.,0.))*vec3(.06,.09,.09)+dynLit(vP,N)*vec3(.05,.08,.08);
  vec3 fc=vec3(.86,.9,.9)*(uAmbU.rgb+uSunC.rgb*sun*.75+lampAt(vP+vec3(0.,1.,0.),vec3(0.,1.,0.))+uLite.rgb*night*.5); col=mix(col,fc,clamp(foam,0.,.85));
  col+=uLite.rgb*night*min(glow,1.)*.3*(.35+.65*ab.g);
  col*=mix(1.,.82,smoothstep(.35,0.,vE)*(1.-F));                                // a little darker where it meets the stone
  oC=vec4(fogged(col,vP,V,dist),1.);
}`;
// ---------------------------------------------------------------- moving water: jets, and sheets falling off a rim (36_water.js)
// Each is drawn from a unit mesh whose shape is worked out here from the launch: aQ.x goes round the stream and aQ.y along
// it, from launch (0) to landing (1). uA: launch point, and 0 for a jet (a tube along its arc) or 1 for a sheet (a ring falling
// off a rim of radius uC.x centred on uA); uB: launch velocity (a sheet's is outward and up) and how long the flight lasts;
// uC: the tube's radius at launch and landing, where along it the water starts to break up, a seed; uD: light from below, alpha.
const VS_FLOW = G_HEAD+`layout(location=0) in vec2 aQ; uniform vec4 uA,uB,uC,uD; out vec3 vP; out vec3 vN; out vec2 vQ; out float vS;
void main(){ float s=aQ.y*uB.w,a=aQ.x*6.2831853; vec3 g=vec3(0.,-9.8,0.),p,n;
  if(uA.w<.5){ vec3 c=uA.xyz+uB.xyz*s+.5*g*s*s,tg=normalize(uB.xyz+g*s+vec3(1e-4,0.,0.)),ax=abs(tg.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),b1=normalize(cross(tg,ax)),b2=cross(tg,b1);
    n=b1*cos(a)+b2*sin(a); p=c+n*mix(uC.x,uC.y,aQ.y); }
  else { vec3 d=vec3(cos(a),0.,sin(a)),e=vec3(-d.z,0.,d.x); p=uA.xyz+d*(uC.x+uB.x*s)+vec3(0.,uB.y*s-4.9*s*s,0.); n=normalize(cross(e,normalize(d*uB.x+vec3(0.,uB.y-9.8*s,0.)))); }
  vP=p; vN=n; vQ=aQ; vS=s; gl_Position=uVP*vec4(p,1.); }`;
const FS_FLOW = G_HEAD+G_LIB+`in vec3 vP; in vec3 vN; in vec2 vQ; in float vS; uniform vec4 uA,uB,uC,uD; layout(location=0) out vec4 oC;
void main(){ vec3 V=uCam.xyz-vP; float dist=length(V); V/=dist; vec3 N=normalize(vN); float nv=dot(N,V); if(nv<0.){ N=-N; nv=-nv; }
  float t=uCam.w,L=t-vS,v=vQ.y,sh=step(.5,uA.w),night=uSunC.w;
  // strands about 8 cm across (counted round the rim, for a sheet), long along the stream, and carried along with the water:
  // L is when this bit of it set off. Towards the end, and soon after a rim, it comes apart into strands and drops.
  vec2 q=vec2(vQ.x*mix(1.6,max(uC.x,.5)*12.5,sh)+uC.w,L*mix(.55,.38,sh)); float n=texture(uNoiseT,q).g*.62+texture(uNoiseT,q*vec2(2.3,1.7)+.31).r*.38;
  float br=smoothstep(uC.z,1.,v),cut=sh>.5?.22*smoothstep(0.,.14,v)+.24*br:mix(-.12,.64,br); if(n<cut) discard;
  float edge=smoothstep(cut,cut+.1,n),aer=clamp(.14+.8*br+(n-.5)*.7,0.,1.)*mix(1.,.5,sh);   // how white (full of air) it is
  vec3 r=reflect(-V,N); vec3 e=env(normalize(vec3(r.x,abs(r.y)+.05,r.z)));
  vec3 lit=uAmbU.rgb*.8+uAmbD.rgb*.3+uSunC.rgb*max(uSun.y,0.)*(1.-night)*.85+lampAt(vP,N)*.7+dynLit(vP,N)*.6+uD.rgb;
  float F=.05+.95*pow(1.-nv,3.);
  vec3 c=mix(e*(.5+F),lit*.95,aer)+uSunC.rgb*pow(max(dot(r,uSun.xyz),0.),70.)*2.2*(1.-night);
  float a=clamp(F*mix(.8,.42,sh)+aer*mix(.65,.5,sh)+mix(.1,.05,sh),0.,1.)*edge*uD.w*smoothstep(0.,.03,v)*(.55+.8*n);
  c+=uSunC.rgb*step(.982,texture(uNoiseT,q*vec2(6.,3.)).b)*1.6*(1.-night)*br;   // drops catching the sun
  oC=vec4(fogged(c,vP,V,dist)*a,a); }`;

// ---------------------------------------------------------------- particles, rain, beams, decals
const VS_PART = G_HEAD+`layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; uniform vec3 uCR,uCU; out vec2 vQ; out vec4 vCol; flat out float vK,vS; out vec3 vP;
void main(){ vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.; vQ=q; float c=cos(iC.x),s=sin(iC.x); vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c); r.y*=iC.y; vec3 p=iA.xyz+(uCR*r.x+uCU*r.y)*iA.w; if(iC.z>3.5&&iC.z<4.5) p=iA.xyz+vec3(q.x,0.,q.y)*iA.w; vP=p; vCol=iB; vK=iC.z; vS=iA.w; gl_Position=uVP*vec4(p,1.); }`;
const FS_PART = G_HEAD+G_LIB+`in vec2 vQ; in vec4 vCol; flat in float vK,vS; in vec3 vP; layout(location=0) out vec4 oC; uniform sampler2D uDepthT; float linP(float z){ return 2.*uMisc.z*uMisc.w/(uMisc.w+uMisc.z-(z*2.-1.)*(uMisc.w-uMisc.z)); }
void main(){ float r=length(vQ),a; vec3 c=vCol.rgb; int k=int(vK+.5); vec3 V=uCam.xyz-vP; float ds=length(V);
  float sf=k==0||k==2?clamp((linP(texture(uDepthT,gl_FragCoord.xy*uRes.zw).r)-linP(gl_FragCoord.z))/(.12+vS*1.5),0.,1.):1.; sf*=sf*(3.-2.*sf);
  if(k==0){ a=sf*smoothstep(1.,.15,r+.45*(texture(uNoiseT,vQ*.14+vP.xz*.02).r-.5)); c*=uAmbU.rgb*.8+uAmbD.rgb*.2+uSunC.rgb*.38+lampAt(vP,vec3(0.,1.,0.))*.4+dynLit(vP,vec3(0.,1.,0.))*.5; a*=vCol.a; c=fogged(c,vP,V/ds,ds); oC=vec4(c*a,a); return; }
  if(k==1){ a=smoothstep(1.,0.,r); a*=a; oC=vec4(c*a*vCol.a,0.); return; }
  if(k==2){ a=sf*smoothstep(1.,.0,r+.6*(texture(uNoiseT,vQ*.22+vP.xy*.13).g-.5)); oC=vec4(c*a*vCol.a,a*vCol.a*.35); return; }
  if(k==3){ float s=atan(vQ.y,vQ.x),q=.45+.25*cos(s*5.); a=smoothstep(q+.06,q-.02,r); oC=vec4(c*a*vCol.a*1.6,a*vCol.a); return; }
  if(k==4){ a=smoothstep(1.,.86,r)*smoothstep(.62,.9,r); oC=vec4(c*a*vCol.a,0.); return; }
  a=step(max(abs(vQ.x),abs(vQ.y)),.7)*vCol.a; c*=uAmbU.rgb+uSunC.rgb*.5+lampAt(vP,vec3(0.,1.,0.)); oC=vec4(c*a,a); }`;
const VS_RAIN = G_HEAD+`uniform vec3 uCR; out float vA; float h(float n){ return fract(sin(n)*43758.5453); }
void main(){ float i=float(gl_InstanceID); vec3 b=vec3(h(i*1.13),h(i*2.71),h(i*3.97)); vec3 sz=vec3(46.,26.,46.); vec3 p=b*sz; p.y-=uCam.w*(21.+b.x*6.); p.x+=uCam.w*3.; vec3 o=uCam.xyz; p=mod(p-o,sz)-sz*.5+o; if(uIn1.x>0.){ vec2 d=p.xz-uIn0.xy; vec2 l=vec2(d.x*uIn0.z-d.y*uIn0.w,d.x*uIn0.w+d.y*uIn0.z); if(abs(l.x)<uIn1.x+.35&&abs(l.y)<uIn1.y+.35) p.y-=1e4; } float q=float(gl_VertexID&1)*2.-1.,v=float(gl_VertexID>>1); vA=v*.8+.2; p+=uCR*q*.009+vec3(.10,.75,0.)*v; gl_Position=uVP*vec4(p,1.); }`;
const FS_RAIN = G_HEAD+`in float vA; layout(location=0) out vec4 oC; void main(){ vec3 c=uAmbU.rgb*.7+uHor.rgb*.4+vec3(.35,.26,.16)*uMisc.x*.35; oC=vec4(c*.34*vA*uAmbD.w,0.12*vA*uAmbD.w); }`;
const VS_FX = G_HEAD+`layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec2 aT; layout(location=4) in uvec4 aM; uniform mat4 uM; out vec2 vT; out vec3 vP; out vec4 vC; void main(){ vec4 w=uM*vec4(aP,1.); vP=w.xyz; vT=aT; vC=aC; gl_Position=uVP*w; gl_Position.z-=uNum.w*gl_Position.w; }`;
const FS_FX = G_HEAD+`in vec2 vT; in vec3 vP; in vec4 vC; uniform vec4 uCol; uniform int uMode; layout(location=0) out vec4 oC;
void main(){ float a=uCol.a; vec3 c=uCol.rgb;
  if(uMode==0){ float v=vT.y; a*=pow(clamp(1.-v,0.,1.),1.6)*(.55+.45*sin(v*26.-uCam.w*4.)); oC=vec4(c*a,0.); }
  else if(uMode==1){ a*=pow(max(1.-vT.y,0.),2.2); oC=vec4(c*a,0.); }
  else if(uMode==2){ vec3 n=normalize(cross(dFdx(vP),dFdy(vP))),V=normalize(uCam.xyz-vP); float f=pow(1.-abs(dot(n,V)),4.); if(a<.6){ a=min(.55,a*(1.+3.5*f)); c*=1.+.4*f; } oC=vec4(c*a*(.75+.25*vC.r),a); }
  else { vec2 q=vT*2.-1.; float r=length(q); a*=smoothstep(1.,.2,r); oC=vec4(c*a,uMode==3?a:0.); } }`;
const VS_SKID = G_HEAD+`layout(location=0) in vec4 aP; out float vA; out vec3 vP; void main(){ vP=aP.xyz; vA=aP.w; gl_Position=uVP*vec4(aP.xyz,1.); gl_Position.z-=6e-5*gl_Position.w; }`;
const FS_SKID = G_HEAD+`in float vA; in vec3 vP; layout(location=0) out vec4 oC; void main(){ float d=length(uCam.xyz-vP); oC=vec4(vec3(.004),clamp(vA,0.,1.)*.62*smoothstep(150.,60.,d)); }`;

// ---------------------------------------------------------------- post
const FS_DOWN = `precision highp float; in vec2 vUV; uniform sampler2D uSceneT; uniform vec3 uK; out vec4 o; void main(){ vec2 t=uK.xy; vec3 c=texture(uSceneT,vUV+t*vec2(-.5,-.5)).rgb+texture(uSceneT,vUV+t*vec2(.5,-.5)).rgb+texture(uSceneT,vUV+t*vec2(-.5,.5)).rgb+texture(uSceneT,vUV+t*vec2(.5,.5)).rgb; c*=.25; if(uK.z>0.){ c=min(c,vec3(24.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uK.z*.7,uK.z*1.9,l); } o=vec4(c,1.); }`;
const FS_UP = `precision highp float; in vec2 vUV; uniform sampler2D uSceneT; uniform vec3 uK; out vec4 o; void main(){ vec2 t=uK.xy; vec3 c=texture(uSceneT,vUV).rgb*4.; c+=(texture(uSceneT,vUV+vec2(t.x,0)).rgb+texture(uSceneT,vUV-vec2(t.x,0)).rgb+texture(uSceneT,vUV+vec2(0,t.y)).rgb+texture(uSceneT,vUV-vec2(0,t.y)).rgb)*2.; c+=texture(uSceneT,vUV+t).rgb+texture(uSceneT,vUV-t).rgb+texture(uSceneT,vUV+vec2(t.x,-t.y)).rgb+texture(uSceneT,vUV+vec2(-t.x,t.y)).rgb; o=vec4(c/16.*uK.z,1.); }`;
const FS_FINAL = `precision highp float; in vec2 vUV; uniform sampler2D uSceneT,uBloomT; uniform vec4 uP,uQ; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec3 c=texture(uSceneT,vUV).rgb+texture(uBloomT,vUV).rgb*uP.y; c*=uP.x; vec2 q=vUV-.5; float v=dot(q,q); c*=1.-v*.62;
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uP.z); c=mix(c,c*c*(3.-2.*c),.22); c+=vec3(-.006,.004,.010)*(1.-l)*(1.-l);
  c=mix(c,vec3(.55,.05,.02)*(l+.2),uQ.x*smoothstep(.08,.5,v)); c*=uQ.y; c=pow(max(c,0.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy+uP.w)-.5)/255.; o=vec4(c,1.); }`;
const FS_FXAA = `precision highp float; in vec2 vUV; uniform sampler2D uSceneT; uniform vec3 uK; out vec4 o;
void main(){ vec2 r=uK.xy; const vec3 L=vec3(.299,.587,.114); vec3 m=texture(uSceneT,vUV).rgb; float nw=dot(texture(uSceneT,vUV+vec2(-1,-1)*r).rgb,L),ne=dot(texture(uSceneT,vUV+vec2(1,-1)*r).rgb,L),sw=dot(texture(uSceneT,vUV+vec2(-1,1)*r).rgb,L),se=dot(texture(uSceneT,vUV+vec2(1,1)*r).rgb,L),c=dot(m,L);
  float mn=min(c,min(min(nw,ne),min(sw,se))),mx=max(c,max(max(nw,ne),max(sw,se))); if(mx-mn<max(.03,mx*.10)){ o=vec4(m,1.); return; } vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se)); float k=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078)); d=clamp(d*k,-8.,8.)*r;
  vec3 A=.5*(texture(uSceneT,vUV+d*(1./3.-.5)).rgb+texture(uSceneT,vUV+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uSceneT,vUV-d*.5).rgb+texture(uSceneT,vUV+d*.5).rgb); float b=dot(B,L); o=vec4(b<mn||b>mx?A:B,1.); }`;
