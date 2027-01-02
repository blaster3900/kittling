/* Turns a sculpted cat into something you want to pet: gene-driven coat shader, shell fur, living eyes, IK rig and poses. */
{
  const T = THREE, { rnd, clamp } = G.util, B = G.BONE, lerp = (a, b, t) => a + (b - a) * t, V3 = (a, b, c) => new T.Vector3(a, b, c);
  const SH = G.shared = { time: { value: 0 }, light: { value: 1 } };

  const NOI = (() => { const n = 32, d = new Uint8Array(n * n * n); let h = 9781; for (let i = 0; i < d.length; i++) { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 | 0; h ^= h >>> 13; d[i] = (h >>> 8) & 255; } const t = new T.Data3DTexture(d, n, n, n); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();

  const COAT = /* glsl */`
  uniform vec3 cBase,cDark,cBelly,cRed,cRedD,cRedB,cPoint,cSkin; uniform vec4 cP; /* pattern, contrast, tort, stripe */ uniform vec4 cW; /* white, point, smoke, gloves */ uniform vec3 cSeed; uniform float cFx,cBald,cScr,uTime,uLid,uKit,uMud; uniform vec4 uFw; uniform vec2 uStar; /* two of the five stars: shine, rich colour */ uniform vec4 cM[9]; /* marks: 0 on,swirl,ring,break 1 size,rosette,shift,ghost 2 face 3 patches 4 body 5 socks 6 tail,tail,patch size,balance 7 split,chimera,tips,salmiak 8 roan,charcoal,fever */
  varying vec3 vR; varying vec4 vA; varying vec4 vB; uniform sampler2D uPt; uniform vec4 cPt,cPu; /* painted coats: 0 on, edge, ears, belly 1 mane, spot behind the ear, spots fade */
  float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  uniform highp sampler3D uNoi; float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNoi,(i+f+.5)/32.,0.).r;}
  float fb(vec3 p){return vn(p)*.62+vn(p*2.1+7.)*.38;}
  vec2 spots(vec2 q){vec2 i=floor(q),f=fract(q);float d=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float a=h12(i+g+cSeed.xy*7.),b=h12(i+g+cSeed.yz*5.+3.);vec2 r=g+.5+(vec2(a,b)-.5)*.62-f;r.x*=.8;float l=length(r)/(.75+.5*a);if(l<d){d=l;id=b;}}return vec2(d,id);}
  /* round stripes: one target, two targets, a snail shell, or marble that flows along the side. Cats without marks: the first one, st 0 */
  float swirl(vec2 q,float side,float fr,float a,float w,float st,float sq){
    float d=length(q*vec2(1.,sq)),x=d*62.*fr+1.8+side*.4+w*3.1*fr,z=cM[1].z;
    if(st>1.5&&st<2.5)x=(d+w*.035)*66.*fr+atan(q.y,q.x*side)+z*6.28;
    else if(st>.5&&st<1.5){vec2 o=vec2(.092+.02*z,0.),t=vec2(1.,1.15);float d1=length((q-o)*t),d2=length((q+o+vec2(.012*side,.015))*t),k=clamp(.5+.5*(d2-d1)/.05,0.,1.);x=(mix(d2,d1,k)-.05*k*(1.-k)+w*.04)*78.*fr+1.5;}
    else if(st>2.5){vec3 u=vec3(q*6.,side)+cSeed.yzx;vec2 p=q*vec2(5.2,11.)+vec2(fb(u),fb(u.zxy+4.))*3.2;x=(p.y+1.1*sin(p.x*1.4+cSeed.x))*2.6*fr+1.;}
    float b=smoothstep(.0,.35,sin(x)); return st>2.5?b*.96:max(b,smoothstep(.0,.3,sin(a*105.+1.3+w*2.))*smoothstep(.1,.06,a));
  }
  /* rosettes from the nearest spot s: closed rings, open like paw prints, or clouds; t -1 = cats without marks */
  float rosette(vec2 s,float g,float t){
    vec4 e=t<-.5?vec4(.27,.50,.25,.32):t<.5?vec4(.24,.50,-9.,.30):t<1.5?vec4(.27,.50,.34,.26):vec4(.40,.60,-9.,.34+.22*g); float c=t<-.5||t>.5&&t<1.5?.30:.29;
    return max(smoothstep(e.x,e.x+.05,s.x)*smoothstep(e.y,t>1.5?.53:.44,s.x)*smoothstep(e.z,e.z+(t<-.5?.17:.16),g),(t>1.5?smoothstep(.46,.36,s.x):smoothstep(c,.0,s.x))*e.w);
  }
  /* where the marked cats are white: 1 white, 0 coloured */
  float whiteOf(vec3 r,vec3 s,float limb,float tail,float head,float h,float front,float isEar,float n2,float j){
    float f; vec4 F=cM[2],P=cM[3],B=cM[4],S=cM[5];
    if(head>.5){
      float x=r.x-F.w,sl=x>0.?F.y:F.z; f=F.x-sl*abs(x)-r.y+j*.34-smoothstep(.05,-.55,r.z)*1.1*step(F.x,1.8);
      f=max(f,.40*P.w-length(vec3(r.x*.9,(r.y+.52)*1.1,(r.z-.8)*.55))+j*.16);
      float ey=(r.y-.16)/.52,bk=step(r.z,-.35)*2.+j*.28; f=min(f,min(P.x>.01?(length(vec2((r.x-.52)/.42,ey))-P.x)*.4+bk:9.,P.y>.01?(length(vec2((r.x+.52)/.42,ey))-P.y)*.4+bk:9.)); if(isEar>.5&&(r.x>0.?P.x:P.y)>1.)f=-1.;
      if(r.z>.35){if(P.z>.5&&P.z<1.5)f=min(f,length(vec2((abs(r.x)-.17)/.19,(r.y+.37+abs(r.x)*.22)/.095))-1.+j*.5);else if(P.z>1.5&&P.z<2.5)f=min(f,length(vec2(r.x/.2,(r.y+.66)/.17))-1.+j*.5);else if(abs(P.z)>2.5)f=min(f,(length(vec2((r.x-sign(P.z)*.17)/(.10+.14*(abs(P.z)-3.)),(r.y+.24)/(.09+.12*(abs(P.z)-3.))))-1.+j*.8)*.6);}
    }else if(tail>0.){f=B.z>.001||B.y>2.?(P.x+P.y>1.&&cM[6].y>.5?1.:-.4+.0*tail):(cM[6].x>.001?(tail-1.+cM[6].x)*2.+j*.2:-1.);if(B.y>2.)f=max(f,(.05-tail)*4.+j*.5);}
    else{
      f=B.y-h+j*.9; float c=B.x<.4?B.x*.11-length(vec2(r.x,(h-.25)*.055))+j*.02:front-(1.-min(B.x,1.))-.12+j*.5; if(B.x>.001)f=max(f,c); f=max(f,(r.z-B.w)*7.+j*.5);
      if(B.z>.001){float m=vn(r*vec3(11.,9.,8.5)+cSeed.yzx)*.74+vn(r*vec3(24.,20.,19.)+cSeed)*.26+.22*smoothstep(-.6,.9,h)-.13;f=min(f,(1.-B.z-m)*3.+limb*2.+max(0.,r.z-B.w)*9.);}
      float k=r.z>0.?(r.x>0.?S.x:S.y):(r.x>0.?S.z:S.w); f=mix(f,k>1.9?1.:(limb-1.+k)*1.6+j*.35,smoothstep(.10,.34,limb));
    }
    return smoothstep(-.014,.014,f+(n2-.5)*.035);
  }
  float tabby(vec3 r,float kind,float limb,float tail,float head,float h){
    float n=fb(r*7.+cSeed),v=0.; float fr=mix(.85,1.25,cP.w); bool mk=cM[0].x>.5; if(mk)fr=mix(.62,1.3,cM[0].z);
    if(head>.5){
      float ax=abs(r.x);
      float m=sin(ax*17.*fr+n*1.6+.9)*smoothstep(.2,.42,r.y)*smoothstep(-1.,-.2,r.z)*smoothstep(.75,.4,ax+.0);
      float ck=sin((r.y*1.0+ax*.35)*15.*fr+n*2.)*smoothstep(.42,.72,ax)*smoothstep(.42,.1,r.y)*smoothstep(-.75,-.35,r.y);
      float bk=sin(r.z*11.+n*3.)*smoothstep(-.15,-.45,r.z)*smoothstep(.2,.5,r.y);
      v=smoothstep(.0,.55,max(max(m,ck),bk)); float ew=smoothstep(.0,.02,ax-.5)*smoothstep(.09,.03,abs(r.y-.06-(ax-.5)*-.25))*smoothstep(1.0,.75,ax); v=max(v,ew*.9);
      if(kind>4.5)v*=.75; if(vB.y<.01&&vB.w>.9)v=.35; return v;
    }
    if(tail>.0){float t=sin(tail*44.*fr+n*1.5);v=smoothstep(-.15,.4,t+.25*tail);v=max(v,smoothstep(.86,.92,tail));if(kind>4.5)v=max(smoothstep(.4,1.,r.y*30.),smoothstep(.8,.9,tail));return v;}
    float fr1=vB.y*(1.-head); float body=0.,ang=atan(r.x,h*.115+.02)*.115; vec2 sq=fr1>.5?vec2(r.y,r.x):vec2(r.z,ang);
    if(kind<1.5){float w=(fb(r*vec3(9.,5.,5.)+cSeed.yzx)-.5);float s=sin((r.z+w*.09+abs(ang)*.16)*92.*fr);body=smoothstep(.08,.5,s-.35*smoothstep(-.1,-.9,h)+.25*(vn(r*22.+cSeed)-.5));if(mk)body*=smoothstep(.30,.42,vn(vec3(r.z*16.,ang*30.,cSeed.x*3.))+.55*(1.-cM[0].w));}
    else if(kind<2.5){float side=r.x>0.?1.:-1.,aa=abs(ang);vec2 q=vec2(r.z+.02,aa-.15);float w=fb((mk?vec3(q*7.,side):vec3(r.z*7.,ang*7.,side))+cSeed)-.5;body=swirl(q,side,fr,aa,w,mk?cM[0].y:0.,mk?mix(1.1,1.4,cM[1].z):1.25);}
    else if(kind<4.5){vec2 q=sq*(kind<3.5?(mk?mix(23.,10.5,cM[1].x):mix(15.,20.,cP.w)):(mk?mix(17.,9.5,cM[1].x):mix(13.,16.5,cP.w)));vec2 c=spots(q);body=kind<3.5?smoothstep(.40,.33,c.x):rosette(c,vn(vec3(q*2.6,3.)+cSeed),mk?cM[1].y:-1.);}
    else body=.12*n;
    if(kind<2.5)body=mix(body,smoothstep(.15,.6,sin(r.y*62.*fr+abs(r.x)*14.+n*3.)),fr1); if(kind<4.6)body=max(body,(1.-fr1)*smoothstep(.82,.97,h)*.85*smoothstep(.45,.2,limb));
    float lg=smoothstep(.0,.5,sin(limb*34.*fr+n*2.6))*smoothstep(.95,.8,limb); if(kind>2.5&&kind<4.5){vec2 s=spots(vec2(limb*9.,atan(r.x,r.z)*1.5+r.x*16.));lg=mix(smoothstep(.42,.34,s.x),lg,smoothstep(.35,.7,limb));} if(kind>4.5)lg*=.35;
    return mix(body,lg,smoothstep(.12,.42,limb));
  }
  /* a painted coat lies in one map: body, head, legs, tail, chest (js/pats.js) */
  vec4 pt(vec4 b,vec2 q){return textureLod(uPt,b.xy+clamp(q,.006,.994)*b.zw,0.);}
  vec4 patt(vec3 r,float limb,float tail,float head,float h,float front){
    if(head>.5)return pt(vec4(.6,0.,.4,.5),vec2(atan(r.x,r.z)*.159155+.5,(r.y+.8)*.47619));
    if(tail>0.)return pt(vec4(.8,.5,.2,.083333),vec2(tail,r.y*14.+.5));
    vec4 b=pt(vec4(0.,0.,.6,1.),vec2((r.z+.4)*1.11111,atan(r.x,h*.115+.02)*.155405+.5)); b=mix(b,pt(vec4(.8,.583333,.2,.416667),vec2(r.x*2.941+.5,(r.y-.3)*2.)),front);
    return mix(b,pt(vec4(.6,.5,.2,.5),vec2(r.z<0.?clamp((r.z+.38)*3.4,.02,.98)*.5:.5+clamp((r.z-.12)*5.6,.02,.98)*.5,limb)),smoothstep(.14,.34,limb));}
  vec3 coat(float sh){
    vec3 r=vR; float limb=vA.x,tail=vA.y,head=vA.z,h=vB.z,ear=vB.y*head,front=vB.y*(1.-head); float isEar=step(.95,vB.w)*head; 
    vec3 s=head>.5?r*.14+vec3(0.,.3,.5):tail>0.?vec3(r.xy,r.z*.5-.8):r; float n=fb(s*9.+cSeed), n2=vn(s*34.+cSeed);
    float bm; if(head>.5){float mz=length(vec3(r.x*1.0,(r.y+.44)*1.1,(r.z-.85)*.7));bm=smoothstep(.5,.24,mz)*.95;bm=max(bm,smoothstep(-.3,-.62,r.y)*.8);bm=max(bm,smoothstep(.13,.03,vB.w)*step(vB.w,.9)*.75);}
    else if(tail>0.)bm=smoothstep(.2,-.8,r.y*30.)*.35; else bm=max(smoothstep(-.15,-.8,h),smoothstep(.93,1.,limb)*.25);
    bool mk=cM[0].x>.5; float tr=(cP.x>.5||cP.z>.5||cM[1].w>.01)?tabby(r,max(cP.x,1.),limb,tail,head,h):0.; float tb=cP.x>.5?tr:0.; float k=tb*cP.y; if(head>.5)k*=1.-bm*.8; else k*=1.-bm*.45;
    vec3 col=mix(mix(cBase,cBelly,bm*(cP.x>.5||cFx>.5?1.:.4)),cDark,k); float tick=cP.x>.5?1.:0.;
    if(cM[1].w>.01)col=mix(col,mix(col,cBelly,.30)+.012,(1.-tr)*cM[1].w*.55);
    if(cPt.x>.5){float hs=head>.5?.11:.016; vec4 q=patt(r+(vec3(n,vn(s*12.+cSeed.zxy+5.),n2*.4+.3)-.5)*hs,limb,tail,head,h,front); float e1=(n2-.5)*cPt.y,gr=1.-uKit; q.g*=mix(1.,smoothstep(.25,.9,uKit),cPu.z);
      col=mix(cBase,cBelly,bm*cPt.w); col=mix(col,cRed,smoothstep(.15,.85,q.g)); col=mix(col,cBelly,smoothstep(.30,.70,q.b+e1)); col=mix(col,cDark,smoothstep(.33,.67,q.r+e1)*.97); col=mix(col,cDark,smoothstep(.1,.9,q.a+e1)*cPu.x*gr*.92);
      if(isEar*step(.995,vB.z)>.5){ /* the back of the head is as far from the eyes as an ear is, but it wears the pattern */ col=mix(cBase,cDark,cPt.z*smoothstep(.55,.80,r.y)); col=mix(col,cBelly,cPu.y*smoothstep(.20,.13,length(vec2(abs(r.x)-.62,(r.y-.95)*.9)))*(1.-vB.y));}}
    if(cM[7].z>.01){float up=head>.5?smoothstep(-.3,.5,r.y):tail>0.?1.:smoothstep(-.7,.5,h)*(1.-limb*.6);col=mix(col,cDark,min(.85,smoothstep(.30,.85,sh)*cM[7].z*.8*up));}
    if(cP.z>.5){float ts=cM[6].z,sp=mk?cM[7].y:0.,lim=mk?mix(.44,.62,cM[6].w):.52,wd=mk?.012:.015;
      float m=fb(s*(mk?mix(14.,2.5,min(1.,ts*1.15)):cW.x>.05?3.4:5.2)+cSeed*1.7)+(mk?.24*(1.-ts):cW.x>.05?0.:.22)*(vn(s*17.+cSeed.zxy)-.5);
      if(mk&&cM[7].x>.5){float hx=(head>.5?r.x*1.6:sp>.5?r.x*9.:0.)+(n-.5)*.16;m+=head>.5?clamp(hx*8.,-1.,1.):clamp(hx*2.,-.16,.16);if(sp>.5)lim=.51;}
      vec3 rc=mix(mix(cRed,cRedB,bm),cRedD,tr*(sp>.5?.8:.6)*(1.-bm*.8));col=mix(col,rc,smoothstep(lim-wd,lim+wd,m));}
    if(cW.y>.5){float e; float dv=smoothstep(1.,.42,uKit); if(head>.5){float f=length(vec3(r.x*.82,(r.y+.12)*.85,(r.z-.8)*.62));e=smoothstep(.98,.42,f+(n-.5)*.25);e=max(e,isEar*.96);}else e=max(smoothstep(.28,.9,limb+(n-.5)*.15),tail>0.?smoothstep(-.05,.25,tail):0.);e=mix(e,1.,(2.-cW.y)*.55);e*=mix(.10,1.,dv);vec3 pc=mix(cPoint,cBelly*1.02,.0);pc=mix(pc,col,.10*smoothstep(-.2,1.,h));col=mix(pc,col,e);}
    col*=.93+.14*n; if(tick>.5)col*=mix(1.,.84+.3*n2,.8);
    if(cM[8].y>.01){float a=head>.5?max(smoothstep(.30,.55,r.y)*.7,smoothstep(.34,.18,length(vec2((abs(r.x)-.42)*.7,r.y-.05)))):tail>0.?.8:smoothstep(.25,.75,h+(n-.5)*.5)*(1.-limb);col=mix(col,cDark,a*cM[8].y*.9);}
    if(cM[7].w>.5){float a=head>.5?.10+.25*smoothstep(.3,-.5,r.y):tail>0.?.55+.45*smoothstep(.0,.5,tail):.26+.34*smoothstep(.12,-.3,r.z)+.2*limb;col=mix(col,vec3(.90,.885,.86),smoothstep(1.02-a,1.25-a,sh*.72+n2*.34)*.92);}
    if(cM[8].x>.01){float a=head>.5?.30+.45*smoothstep(.1,-.5,r.y):tail>0.?.25+.5*smoothstep(.5,1.,tail):.34+.5*limb;col=mix(col,vec3(.88,.87,.85),step(1.-a*cM[8].x,h13(floor(s*vec3(430.,300.,430.))))*.6+.16*cM[8].x);}
    if(cM[8].z>.5){float a=smoothstep(.45,.95,uKit);a*=head>.5?.45:tail>0.?.75:.55+.3*smoothstep(-.5,.8,h);col=mix(col,mix(col,vec3(.80,.775,.74),.86),a*(.35+.65*smoothstep(.1,.8,sh))*(.8+.4*n));}
    if(cW.x>.01){bool nw=cM[0].x>.5&&cM[0].x<1.5;float f,w=1.,j=fb(s*(nw?8.:4.6)+cSeed.zxy*3.)-.5; if(cW.x>1.5)w=1.;else if(nw)w=whiteOf(r,s,limb,tail,head,h,front,isEar,n2,j);else{ if(head>.5){f=.12+.55*abs(r.x)+.62*smoothstep(-.35,.95,r.y)+.18*smoothstep(.6,-.6,r.z);if(isEar>.5)f=.92;f=mix(f,1.1,step(cW.w,1.5)*step(.5,cW.w));}else if(tail>0.){f=.93-.25*smoothstep(.85,1.,tail);}else{f=.44+.42*smoothstep(-.9,1.,h)-.24*smoothstep(.13,.27,r.z)*smoothstep(.75,-.1,h);f=mix(f,min(f,.27+.10*h),front);f=mix(f,.03+.5*(1.-limb),smoothstep(.08,.35,limb));if(cW.w>.5)f=mix(1.2,.0,smoothstep(.62,.8,limb));}
      w=smoothstep(.012,-.012,f+j*.46+(n2-.5)*.03-cW.x);}col=mix(col,vec3(.93,.915,.89)*(.95+.07*n),w);}
    if(cW.z>.01){float w=(1.-smoothstep(.0,.75,sh));col=mix(col,vec3(.86,.86,.87),w*cW.z*.75);}
    if(cScr>.5){col=mix(col,vec3(.75,.74,.76),step(.52,h13(floor(s*170.)))*.55);}
    if(uStar.y>.5){float ly=dot(col,vec3(.3,.55,.15));col=max(mix(vec3(ly),col,1.30),0.)*mix(.80,1.10,smoothstep(.03,.55,ly));}
    if(cBald>.5){float wr=sin((s.y+s.z*.35+n*.10)*150.)*.5+.5;col=mix(col,cSkin,.50)*(.93+.09*wr);col=mix(col,cSkin*vec3(1.02,.8,.76),smoothstep(.75,1.,limb)*.4);}
    if(ear>.01){vec3 pk=cW.y>1.5||cBase.r<.03?mix(cSkin,cBase,.45):cSkin;col=mix(col,pk,ear*(cBald>.5?.5:.82)*(sh>.05?.0+.35*(1.-sh):1.));}
    if(head>.5&&isEar<.5){float rim=smoothstep(.055,.0,vB.w)*.92*(cFx>.5?.6:1.);if(vB.x<1.)rim*=1.-.8*uLid;col=mix(col,min(cDark*.35,vec3(.10,.07,.065)),rim);}
    if(tail<=0.&&head<.5&&vB.w>.01){float u=vB.x*1.5;float g=1.-smoothstep(.02,.11,abs(fract(u+.5)-.5));g*=step(abs(vB.x),.95)*smoothstep(.2,.7,vB.w);col*=1.-.55*g;}
    col=mix(col,vec3(.120,.062,.030)*(.7+.6*n2),min(.92,uMud*1.3)*smoothstep(mix(.90,.74,uMud),mix(1.,.90,uMud),limb+(n2-.5)*.16)*(1.-head)); /* wet garden on the paws */
    {float gz=uFw.w*(head>.5?.72-.5*smoothstep(-.1,.5,r.y):tail>0.?.9:.62+.38*max(limb,smoothstep(.5,-.6,h)));float ga=smoothstep(1.02-gz,1.16-gz,n*.62+n2*.38);col=mix(col,vec3(.135,.072,.036)*(.62+.75*n2),ga*.93);} /* rolled in the mud */
    return col;
  }
  vec3 fxGlow(float sh,vec3 nn,vec3 vv,vec3 dc){vec3 s=vA.z>.5?vR*.14+vec3(0.,.3,.5):vA.y>0.?vec3(vR.xy,vR.z*.5-.8):vR;vec3 e=vec3(0.);
    if(cFx<.5)return e; vec3 g9=s*92.,c=floor(g9);float px=min(1.4,length(fwidth(g9))*.6),st=h13(c+cSeed),tw=.5+.5*sin(uTime*(1.2+fract(st*57.)*2.6)+st*190.);tw=.12+.88*tw*tw*tw;
    /* stars: colour and how many; fog: how fine it is and where it drifts. One lookup for all six */
    float id=floor(cFx+.5); vec4 k=id<1.5?vec4(1.425,1.35,1.95,.90):id<2.5?vec4(1.0,.62,.80,.92):id<3.5?vec4(.70,.98,1.15,.84):id<4.5?vec4(1.7,.62,.12,.94):id<5.5?vec4(1.15,.86,.34,.84):vec4(.85,.98,1.25,.86);
    float nb=fb(s*(id<1.5?5.:id<4.5?8.:3.)+cSeed+uTime*(id<1.5?vec3(.03):id<4.5?vec3(0.,-.10,0.):vec3(.05,0.,0.)));
    if(id<1.5)e=mix(vec3(.10,.02,.30),vec3(.02,.16,.36),nb)*smoothstep(.35,.8,nb)*1.1; else if(id>3.5&&id<4.5)e=vec3(1.5,.36,.04)*smoothstep(.56,.80,nb)*(1.35-sh)*1.5; else if(id>5.5)e=vec3(.30,.40,.62)*smoothstep(.42,.85,nb)*(.55+.2*sin(uTime*.8));
    /* fine round sparks, one here and one there, each on its own beat; next to nothing on white fur */
    float wh=smoothstep(.55,.8,min(dc.r,min(dc.g,dc.b))),tp=.45+.55*smoothstep(.0,.7,sh);
    if(st>k.w){vec3 o=g9-c-.5-(vec3(fract(st*91.7),fract(st*173.3),fract(st*311.9))-.5)*.4;float d=length(o),w=.36+.34*px;e+=(smoothstep(w,.0,d)*2.2+smoothstep(w*.5,.0,d)*2.6)/(1.+.8*px)*tw*k.rgb*(1.-.6*wh)*tp;}
    /* and now and then a bigger one that flashes */
    {vec3 g8=s*36.,b=floor(g8);float t2=h13(b+cSeed+4.);if(t2>.86){float q=.5+.5*sin(uTime*(.7+fract(t2*83.)*1.3)+t2*400.);q*=q;q*=q;q*=q;vec3 o=g8-b-.5-(vec3(fract(t2*71.),fract(t2*137.),fract(t2*219.))-.5)*.4;float d=length(o);e+=(smoothstep(.34,.0,d)*.8+smoothstep(.14,.0,d)*3.)*q*(k.rgb*.6+.4)*(1.-.45*wh)*tp;}}
    /* a soft shine round the edge */
    {float rm=1.-abs(dot(nn,vv));rm*=rm;e+=rm*(.55+.45*rm)*(id<1.5?vec3(.16,.13,.52):id<2.5?vec3(.34,.10,.20):id<3.5?vec3(.05,.25,.42):id<4.5?vec3(.50,.11,.01):id<5.5?vec3(.34,.19,.02):vec3(.17,.23,.46));}
    return e;}
  `;
  const lin = h => new T.Color(h); // Color converts sRGB hex to linear for us
  const FXI = { gx: 1, sk: 2, fr: 3, em: 4, au: 5, mo: 6 };
  const FURLEN = .064;

  function coatUniforms(L) {
    const u = { cBase: { value: lin(L.base) }, cDark: { value: lin(L.dark) }, cBelly: { value: lin(L.belly) }, cRed: { value: lin(L.red) }, cRedD: { value: lin(L.redDark) }, cRedB: { value: lin(L.redBelly) }, cPoint: { value: lin(L.pointBase) }, cSkin: { value: lin(L.bald ? (L.white > .3 || L.red_ ? (L.peach ? '#f3b093' : '#e8b7a4') : L.peach ? '#c98e7c' : '#b98f84') : '#e3a39a') }, cP: { value: new T.Vector4(L.pattern, L.con, L.tort, L.stripe) }, cW: { value: new T.Vector4(L.white, L.point, L.smoke, L.gloves) }, cSeed: { value: V3(...L.seed) }, cFx: { value: FXI[L.fx] || 0 }, cBald: { value: L.bald ? 1 : 0 }, cScr: { value: L.scruff }, uTime: SH.time, uKit: { value: 0 }, uMud: { value: 0 }, uFz: { value: new T.Vector4(0, 0, 0, 0) }, uFw: { value: new T.Vector4(0, 0, 0, 0) }, uStar: { value: new T.Vector2(L.five ? L.five[1] : 0, L.five ? L.five[3] : 0) }, cM: { value: Array.from({ length: 9 }, (_, i) => L.m ? new T.Vector4(...L.m.slice(i * 4, i * 4 + 4)) : new T.Vector4(0, 0, 0, 0)) }, uNoi: { value: NOI }, uPt: { value: G.coats.patTex(L) }, cPt: { value: L.pt ? new T.Vector4(1, L.pt.u[0], L.pt.u[1], L.pt.u[3]) : new T.Vector4(0, 0, 0, 0) }, cPu: { value: L.pt ? new T.Vector4(L.pt.id === 'lio' ? Math.max(.16, L.pt.f) : 0, L.pt.u[2], L.pt.id === 'lio' ? 1 : 0, 0) : new T.Vector4(0, 0, 0, 0) }, uMane: { value: L.pt && L.pt.f ? L.pt.id === 'lio' ? new T.Vector2(L.pt.f, 0) : new T.Vector2(0, L.pt.f) : new T.Vector2(0, 0) }, uLen: { value: 0 }, uPass: { value: 0 }, uCurl: { value: L.curly ? 1 : L.wire ? .62 : 0 }, uDens: { value: L.wire ? 168 : 215 }, uFar: { value: 0 }, uPuff: { value: 0 }, uWind: { value: V3(0, 0, 0) }, uLid: { value: 0 }, uGp: { value: new T.Vector4(0, 1, 0, 9) } };
    return u;
  }
  /* z: the first of two passes over the same hair, sharing every value with the second (m) */
  function coatMaterial(L, fur, z) {
    if (fur && L.bald) L = { ...L, bald: false }; /* a few hairs on bare skin are still hairs */
    const m = new T.MeshStandardMaterial({ roughness: L.bald ? .55 : L.fx === 'au' || L.fx === 'mo' ? .66 : .92, metalness: L.fx === 'au' ? .35 : L.fx === 'mo' ? .12 : 0, envMapIntensity: L.bald ? .6 : .35 }), u = z ? { ...z.userData.u, uPass: { value: 1 } } : coatUniforms(L); m.userData.u = u; if (fur) { m.defines.FUR9 = ''; m.alphaToCoverage = false; m.side = T.FrontSide; } if (z) m.colorWrite = false;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aRest,aComb; attribute vec4 aA,aB; ${fur ? 'invariant gl_Position; attribute float aSh,aH; varying float vSh,vKl; varying vec4 vN0; uniform float uLen,uCurl,uPuff; uniform vec3 uWind; uniform vec4 uFz; uniform vec2 uMane; uniform float uKit;' : ''} varying vec3 vR; varying vec4 vA,vB; varying vec3 vP0; uniform vec4 uGp,uFw;`)
        .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n{float gh=dot(uGp.xyz,transformed)+uGp.w; transformed+=uGp.xyz*(.5*(gh+sqrt(gh*gh+.00005))-gh);}`) /* soft bodies flatten where they rest */
        .replace('#include <begin_vertex>', `vec3 transformed=position; vR=aRest; vA=aA; vB=aB; vP0=position; ${fur ? `vSh=aSh; float kz=aA.z>.5?uFz.x:aA.y>.0005?uFz.w:mix(uFz.z,uFz.y,smoothstep(-.10,.14,aRest.z)); vN0=vec4(normal,kz);
          vec3 kd=vec3(0.); float kl=.5; if(kz>0.||uFw.x>0.){vec3 kp=aRest*(aA.z>.5?7.6:51.); kd=sin(kp.yzx+sin(kp.zxy*.83+1.7)*1.9); kl=.5+.27*sin(kp.x*1.31+kd.z*2.6+kp.z*.71)+.23*sin(kp.y*1.57-kp.z*1.83+kd.x*2.1);} /* knots: tufts of every length that lie every which way. A tidy, dry coat has none */
          float fl=aA.w*uLen*aH*(1.+uPuff*(aA.z>.5?.35:aA.y>.0005?2.1:1.05))*mix(1.,.5+.95*kl,kz)*(1.-.62*uFw.x)+aA.w*.017*kz*kl*kl*(1.-uFw.x)*step(.0001,uLen); vKl=1.+(kl-.55)*.62*kz; vec3 cb=aComb+uWind*aSh; cb=mix(cb,cb*.45+kd*1.15,kz*.8*(1.-uFw.x)); cb=mix(cb,vec3(0.,-1.5,-.2)+kd*.5,uFw.x*.8);
          if(uMane.x+uMane.y>.01){float en=aA.z>.5?1.-step(.95,aB.w):aA.y>.0005?0.:1.,mn=aA.z>.5?smoothstep(.42,-.02,aRest.z-.35*smoothstep(.1,-.7,aRest.y)):smoothstep(.20,.38,aRest.z)*smoothstep(.3,.1,aA.x),ck=aA.z>.5?smoothstep(.45,.75,abs(aRest.x))*smoothstep(.15,-.15,aRest.y)*smoothstep(-.5,-.2,aRest.z):0.; fl=mix(fl,min(fl,.024),aA.y>.0005&&aA.z<.5?step(.1,uMane.x):en*mn*smoothstep(.2,.7,uMane.x)); /* under the locks of a mane (js/mane.js) the coat is short, and the tail of a lion is smooth up to its tuft */ fl+=en*(1.-uKit)*aA.w*(mn*uMane.x*.030+ck*uMane.y*.075);}
          transformed+=normal*(fl*aSh*.86*(1.-.45*uFw.x)-uFw.y*aA.w)+cb*fl*aSh*aSh*.62; transformed.y-=fl*aSh*aSh*.16;` : 'transformed-=normal*uFw.y*aA.w;'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${fur ? 'varying float vSh,vKl; varying vec4 vN0; uniform float uLen,uDens,uCurl,uPass;' : ''} varying vec3 vP0; ${COAT}`)
        .replace('#include <map_fragment>', fur ? `
          vec3 an=abs(vN0.xyz); vec2 q=an.x>an.y&&an.x>an.z?vP0.zy:an.y>an.z?vP0.xz:vP0.xy; q=mat2(.8,.6,-.6,.8)*q*uDens; if(uCurl>.5)q+=vec2(sin(vSh*5.+q.y*.35),cos(vSh*5.+q.x*.35))*(.9*uCurl); q+=vec2(sin(vSh*7.+q.y*.21),cos(vSh*6.+q.x*.23))*vN0.w*1.25;
          vec2 id=floor(q),ff=fract(q)-.5; float hr=h12(id+17.),hq=h12(id+71.); ff+=(vec2(hr,hq)-.5)*.6; float tip=.45+.55*hr; if(vA.w*uLen<.0022||vSh>tip||length(ff)>.62*sqrt(max(0.,1.-vSh/tip))+.06)discard; if(uPass>.5){gl_FragColor=vec4(0.);return;} /* uPass 1: only find out which hair is in front. Never return early for the hairs left out: the shine next to them is worked out from their values too */
          diffuseColor.rgb=coat(mix(vSh,.6,uFar*.9))*mix(mix(.66,.93,uFar),mix(1.1,1.03,uFar),smoothstep(0.,.8,vSh))*(1.+(.18*hq-.09)*(1.-uFar*.85)); {float ky=dot(diffuseColor.rgb,vec3(.3,.55,.15)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(ky*1.02,ky*.95,ky*.86),vN0.w*.36)*(1.-.12*vN0.w)*vKl*mix(1.,.50+.12*vSh,uFw.x)*(1.+.10*uFw.z*vSh);}` : `diffuseColor.rgb=coat(uFar*.55)*${L.bald ? '1.' : 'mix(.72,.94,uFar)'}*mix(1.,.55,uFw.x);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor*=1.-.66*uFw.x-.40*uFw.z;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance+=fxGlow(${fur ? 'vSh' : '.2'},normal,normalize(vViewPosition),diffuseColor.rgb);\n if(cFx>.5){float wh=smoothstep(.5,.8,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))*(.35+.65*${fur ? 'vSh' : '.4'});diffuseColor.rgb*=mix(vec3(1.),cFx<1.5?vec3(.80,.78,1.):cFx<2.5?vec3(1.,.84,.89):cFx<3.5?vec3(.80,.94,1.):cFx<4.5?vec3(1.,.90,.80):cFx<5.5?vec3(1.,.84,.48):vec3(.86,.91,1.),wh);} /* also the white fur of a fairy-tale cat has a breath of its colour at the tips */`)
        .replace('#include <opaque_fragment>', `if(uStar.x>.5){vec3 hv=normalize(normalize(vViewPosition)+normalize((viewMatrix*vec4(-.30,1.,.42,0.)).xyz));float sp=pow(max(dot(normalize(normal),hv),0.),7.);outgoingLight+=sp*(diffuseColor.rgb*1.7+vec3(.12,.135,.165))*${L.bald ? '.8' : fur ? '(.35+.75*vSh)' : '.45'}*(1.-.8*uFw.x)*uLight;}{float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6); outgoingLight+=rim*(diffuseColor.rgb*.55+.03)*${L.bald ? '.45' : fur ? '(.25+.6*vSh)' : '.3'}*uLight;}\n#include <opaque_fragment>`)
        .replace('varying vec3 vP0;', 'varying vec3 vP0; uniform float uLight,uFar;'); s.uniforms.uLight = SH.light;
    };
    m.customProgramCacheKey = () => (fur ? 'fur' : 'coat') + (L.bald ? 'b' : ''); return m;
  }

  /* every coat program once, so they can be compiled behind the loading screen */
  G.warmMeshes = () => { const g = new T.Group(), geo = new T.BoxGeometry(.01, .01, .01), n = geo.attributes.position.count; geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(new Float32Array(n * 4).fill(.25), 4)); for (const [b, f] of [['dsh', 0], ['dsh', 1], ['sph', 0]]) { const L = G.look(G.founder(b, 'f', 0, 20)), m = new T.SkinnedMesh(geo, coatMaterial(L, !!f)), bone = new T.Bone(); m.add(bone); m.bind(new T.Skeleton([bone])); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); } { /* and the people: somebody rings at the door sooner or later */ const p = geo.clone(), m = new T.SkinnedMesh(p, G.kit.plain), bone = new T.Bone(); p.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); m.add(bone); m.bind(new T.Skeleton([bone])); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };

  /* ---- eyes ---- */
  const eyeMat = L => new T.ShaderMaterial({
    uniforms: { cL: { value: lin(L.eyeL) }, cR: { value: lin(L.eyeR) }, gaze: { value: V3(0, 0, 1) }, dil: { value: .4 }, uLight: SH.light, uGlow: { value: L.fx ? .55 : 0 }, uBri: { value: L.five ? L.five[0] : 0 } },
    vertexShader: `attribute float aSide; varying vec3 vL,vN; varying float vS; void main(){vL=normal;vS=aSide;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 cL,cR,gaze; uniform float dil,uLight,uGlow,uBri; varying vec3 vL,vN; varying float vS;
      float h(float n){return fract(sin(n)*43758.5);}
      void main(){ vec3 p=normalize(vL),g=normalize(gaze+vec3(-vS*.05,0.,0.)),rt=normalize(cross(vec3(0,1,0),g)),up=cross(g,rt); vec2 q=vec2(dot(p,rt),dot(p,up)); float r=length(q); if(dot(p,g)<0.)r=1.5;
        vec3 c=vS>0.?cL:cR; float an=atan(q.y,q.x); float fib=.5+.5*sin(an*46.+sin(an*17.)*2.); float ir=smoothstep(.93,.87,r);
        vec3 ic=mix(c*1.5+.05,c*.42,smoothstep(.18,.92,r)); ic*=.86+.22*fib*smoothstep(.2,.7,r); ic+=c*1.1*smoothstep(.1,-.75,q.y)*smoothstep(.95,.5,r); ic=mix(ic,c*vec3(1.05,1.25,.7)*1.2,smoothstep(.45,.2,r)*.35);
        float pw=mix(.10,.60,dil),ph=mix(.70,.66,dil); float pu=length(q/vec2(pw,ph)); pu=max(pu,.0); float pup=smoothstep(1.06,.94,pu);
        vec3 col=mix(vec3(.012,.008,.008),ic,ir)*uLight*1.15; col+=c*uGlow*ir; if(uBri>.5){float le=dot(col,vec3(.3,.55,.15));col=max(mix(vec3(le),col,1.22),0.)*1.34;} col=mix(col,vec3(.004),pup); col*=mix(.45,1.,smoothstep(.95,.1,vL.y*.9+.0)); 
        vec3 n=normalize(vN); float s1=smoothstep(.945,.965,dot(n,normalize(vec3(-.34,.42,.84)))),s2=smoothstep(.985,.996,dot(n,normalize(vec3(.42,-.34,.84)))),s3=uBri*smoothstep(.988,.994,dot(n,normalize(vec3(-.02,.62,.78)))),sk=pow(max(0.,n.y*.6+.25),2.)*.22; s1=max(s1,uBri*smoothstep(.925,.95,dot(n,normalize(vec3(-.34,.42,.84))))); s2=max(s2,uBri*smoothstep(.972,.985,dot(n,normalize(vec3(.42,-.34,.84))))); col+=vec3(.8)*s3; col+=vec3(1.)*(s1*1.0+s2*.4)*mix(.7,1.,uLight)+vec3(.6,.75,1.)*sk*.35*uLight;
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const faceMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, envMapIntensity: .6 });
  const eyeGeo = p => { const g = new T.BufferGeometry(), s = new T.SphereGeometry(1, 22, 16), P = [], N = [], S = [], I = [], e = p.eye; for (const sd of [1, -1]) { const b = P.length / 3; for (let i = 0; i < s.attributes.position.count; i++) { const a = [0, 1, 2].map(k => s.attributes.position.array[i * 3 + k]); P.push((sd * e.x + a[0] * e.r) * p.hr, (e.y + a[1] * e.r) * p.hr, (e.z + a[2] * e.r) * p.hr); N.push(...a); S.push(sd); } for (const i of s.index.array) I.push(i + b); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aSide', new T.Float32BufferAttribute(S, 1)); g.setIndex(I); return g; };

  const mouthMat = new T.MeshStandardMaterial({ color: '#5a1a22', roughness: .6 }), tongueMat = new T.MeshStandardMaterial({ color: '#e2838a', roughness: .5 }), fangMat = new T.MeshStandardMaterial({ color: '#fffaf0', roughness: .3 }), mBall = new T.SphereGeometry(1, 14, 10), mFang = new T.ConeGeometry(.028, .12, 7).rotateX(Math.PI);
  const mouthOf = (p, L) => { const g = new T.Group(), h = p.hr, z = (p.mz ?? p.zm) - .015, add = (geo, m, x, y, zz, a, b, c) => { const o = new T.Mesh(geo, m); o.position.set(x * h, y * h, zz * h); o.scale.set(a * h, b * h, c * h); g.add(o); return o; }; add(mBall, mouthMat, 0, 0, 0, .19, .17, .075); add(mBall, tongueMat, 0, -.07, .035, .11, .06, .06); add(mFang, fangMat, .1, .1, .06, 1, 1, 1); add(mFang, fangMat, -.1, .1, .06, 1, 1, 1); g.position.set(0, -.47 * h, z * h); g.visible = false; return g; };

  /* the tongue that comes out for every lick: broad, thin, round in front and a little hollow */
  const tGeo = (() => { const g = new T.SphereGeometry(1, 12, 8), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setXYZ(i, x * .125 * (1 - .12 * z), a.getY(i) * .03 + x * x * .035 - .05 * Math.max(0, z) ** 2, (z + 1) * .17); } g.computeVertexNormals(); return g; })(), tMat = new T.MeshStandardMaterial({ color: '#ee8f96', roughness: .5 });
  const tongueOf = p => { const o = new T.Mesh(tGeo, tMat), h = p.hr, g = new T.Group(); o.scale.setScalar(h); g.add(o); g.position.set(0, -.5 * h, ((p.mz ?? p.zm) - .1) * h); g.visible = false; return g; };
  /* some tufts are a little longer than others. How long is worked out once for every point of a cat, not again for every layer of hair in every picture */
  const hh = (x, y, z) => { x *= .1031; y *= .1031; z *= .1031; x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z); const d = x * (z + 31.32) + y * (y + 31.32) + z * (x + 31.32), q = (x + d + y + d) * (z + d); return q - Math.floor(q); }, tuft = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w); const m = (a, b, t) => a + (b - a) * t; return m(m(m(hh(i, j, k), hh(i + 1, j, k), u), m(hh(i, j + 1, k), hh(i + 1, j + 1, k), u), v), m(m(hh(i, j, k + 1), hh(i + 1, j, k + 1), u), m(hh(i, j + 1, k + 1), hh(i + 1, j + 1, k + 1), u), v), w); };
  const tufts = (R, A) => { const n = R.length / 3, o = new Float32Array(n); for (let i = 0; i < n; i++) { const s = A[i * 4 + 2] > .5 ? 3.2 : 21; o[i] = A[i * 4 + 3] > 0 ? .72 + .56 * tuft(R[i * 3] * s, R[i * 3 + 1] * s, R[i * 3 + 2] * s) : 1; } return o; };
  G.catParts = { tufts, coatMaterial, eyeMat, eyeGeo, mouthOf, tongueOf, faceMat, lin, FURLEN };

  /* sculpting runs in a worker when the browser allows it, so growing kittens never stutter the game */
  let wk = null, jobs = new Map(), nets = new Map(), jid = 0, rest = 0, sick = 0; const WS = 'js/catworker.js' + (((document.currentScript || {}).src || '').match(/\?.*$/) || [''])[0];
  /* the sculptor needs about 80 MB just for being there. When there was nothing to do for a while it goes home; the next kitten that grows calls it back */
  const home = () => { clearTimeout(rest); rest = setTimeout(() => { if (wk && !jobs.size) { wk.terminate(); wk = null; nets.clear(); } }, G.world && G.world.lean ? 3000 : 12000); };
  const call = () => { if (wk || performance.now() < sick) return; try { wk = new Worker(WS); wk.onmessage = e => { const { id, r, thin, hair } = e.data, j = jobs.get(id); if (thin !== undefined) { const n = nets.get(id); nets.delete(id); if (n && thin) { n.I = thin; if (n.f) n.f(thin); } if (!jobs.size) home(); return; } jobs.delete(id); if (hair) nets.set(id, r.net = { I: null, f: null }); /* the lighter net for the hair comes a moment later */ if (j) j(r); if (!jobs.size) home(); }; wk.onerror = () => { wk = null; sick = performance.now() + 6e4; for (const [, j] of jobs) j(null); jobs.clear(); nets.clear(); }; } catch (e) { wk = null; sick = performance.now() + 6e4; } }; call(); home(); G.sculptor9 = () => !!wk;
  /* a cat that was built right here, for a game or a visit, gets its lighter net afterwards */
  G.thinLater = (A, idx) => { call(); if (!wk) return null; const id = ++jid, net = { I: null, f: null }; nets.set(id, net); wk.postMessage({ id, V: { pos: A.position.array, nor: A.normal.array, a: A.aA.array, b: A.aB.array, sw: A.skinWeight.array, idx: ArrayBuffer.isView(idx) ? idx : Uint32Array.from(idx) } }); if (!jobs.size) home(); return net; };
  G.sculptAsync = (L, g, w, preg, d) => new Promise(ok0 => { const q9 = L.pt && G.coats.patWait(L), ok = r => q9 ? q9.then(() => ok0(r)) : ok0(r); call(); if (!wk) return ok(G.sculptAll(L, g, w, preg, d)); const id = ++jid; jobs.set(id, r => ok(r || G.sculptAll(L, g, w, preg, d))); wk.postMessage({ id, L, g, w, preg, d }); });
}
