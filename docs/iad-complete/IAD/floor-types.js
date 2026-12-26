/* Floors for the complete machine: four coverings, calculated in the picture itself, no image files. lift: a loose or stiff covering ends in front of the column and the cabinet, they stand on the concrete. Load it before wire-view.js. MIT License. */
window.STModel.IAD.FLOORS = [
  { n: 'Epoxy grey, anti-slip', t: 2, lift: 0 }, { n: 'Epoxy flake', t: 4, lift: 0 }, { n: 'Chequered steel plate', t: 7, lift: 1 }, { n: 'Rubber stud mat', t: 8, lift: 1 }];
window.STModel.IAD.floorShader = (t, lift) => `precision highp float;varying vec3 N,C,P,Q;varying vec2 K;uniform vec3 E;uniform sampler2D D;uniform float O,A;
#define T ${t}
#define LIFT ${lift}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
/* nearest cell: distance, border, id */
vec4 vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=h2(i+g);float d=length(g+c-f);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec4(a,b-a,id);}
float keep(float px,float size){return clamp(1.6-px/size*2.,0.,1.);}
float ln(float d,float w,float px){return clamp((w*.5-abs(d))/max(px,1e-5)+.5,0.,1.)*min(1.,w/max(px,1e-5));}
float grid(vec2 p,float s,float w,float px){vec2 q=(fract(p/s+.5)-.5)*s;return max(ln(q.x,w,px),ln(q.y,w,px));}
/* height in metres, only for floors with relief */
float hg(vec2 p){
 if(T==3)return .0007*vn(p*620.)+.0004*vn(p*1300.);
 if(T==7){vec2 q=p/.032;vec2 i=floor(q),f=fract(q)-.5;float s=mod(i.x+i.y,2.)<.5?1.:-1.;f=vec2(f.x+s*f.y,f.x*s-f.y)*.7071;float d=length(vec2(f.x*1.02,(abs(f.y)+.34)*1.0))-.46;/* lens */ d=max(d,length(vec2(f.x,(abs(f.y)+.62)))-.76);return .0016*smoothstep(.02,-.07,d);}
 if(T==8){vec2 f=(fract(p/.036)-.5)*.036;return .0011*smoothstep(.0136,.0118,length(f));}
 if(T==6)return .00012*vn(p*420.);
 return 0.;}
void mt(vec2 p,float px,out vec3 c,out float r,out float me){
 me=0.;float cl=fb(p*.55),f2=fb(p*3.1+9.);
 if(T==0){c=vec3(.33,.325,.31)*(.80+.40*cl)*(.86+.28*f2);vec4 v=vo(p*95.);float k=keep(px,.008);float g=h1(v.zw);c*=1.+k*(1.-smoothstep(.22,.36,v.x))*(g<.35?-.22:g>.78?.14:0.)*smoothstep(.2,.7,vn(p*4.));c*=1.-.10*smoothstep(.52,.6,fb(p*1.3+31.));r=.14+.10*f2;float j=grid(p+1.1,3.,.005,px);c=mix(c,vec3(.10),j*.9);r=mix(r,.9,j);}
 else if(T==2){c=vec3(.25,.272,.287);float k=keep(px,.0065),n=vn(p*520.),m=h1(floor(p*430.));c*=1.+k*((n-.5)*.75+(m>.9?.5:m<.1?-.4:0.));c*=.93+.08*cl+.07*fb(p*14.);r=.5;}
 else if(T==4){vec4 v=vo(p*230.);float g=h1(v.zw+3.);vec3 w=g<.46?vec3(.42,.43,.43):g<.74?vec3(.25,.27,.29):g<.86?vec3(.06,.065,.075):g<.94?vec3(.13,.19,.27):vec3(.68);float k=keep(px,.007);c=mix(vec3(.315,.33,.34),w*(.9+.2*h1(v.zw)),k);c*=.97+.06*cl;r=.13;}
 else if(T==7){me=1.;c=vec3(.60,.61,.62)*(.86+.2*fb(p*2.1))*(.93+.14*fb(p*vec2(3.,60.)));r=.36+.12*f2;float k=keep(px,.02);float h=hg(p)/.0016;c*=mix(.96,.80+.36*h,k);vec2 s=vec2(1.25,2.5),q=(fract(p/s+.37)-.5)*s;q=s*.5-abs(q);float j=max(ln(q.x,.003,px),ln(q.y,.003,px));c=mix(c,vec3(.02),j);r=mix(r,1.,j);}
 else if(T==8){c=vec3(.026,.027,.029);float h=hg(p)/.0011,k=keep(px,.018);c*=mix(1.05,.8+.5*h,k);r=mix(.42,.5-.16*h,k);float j=grid(p+.518,1.008,.0014,px);c=mix(c,vec3(.004),j);}
 
 else{c=vec3(.3);r=.5;}
}
/* hall: white ceiling at 5 m with rows of long lamps, blurred by the roughness */
vec3 env(vec3 p,vec3 d,float r){float up=clamp(d.y,0.,1.);vec3 w=mix(vec3(.50,.54,.57),vec3(.30,.325,.345),smoothstep(0.,.55,up));w=mix(w,vec3(.72,.75,.77),smoothstep(.18,.0,up)*.8);
 if(d.y>.02){float t=5./d.y;vec2 q=p.xz+d.xz*t;float b=.22+r*r*t*1.9+r*.5;vec2 s=vec2(6.,400.),f=(fract(q/s+vec2(.2,.5))-.5)*s,z=vec2(.45,190.);vec2 e=(1.-smoothstep(z-b,z+b,abs(f)))*min(vec2(1.),z/(b*.5+z*.5));float a=e.x*e.y;w+=vec3(1.,.985,.95)*a*.55*exp(-t*.03);}
 return w;}
float un(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
/* shadow of the machine, soft */
float sh(){if(Q.x<.01||Q.x>.99||Q.y<.01||Q.y>.99)return 1.;float s=0.,a=h1(gl_FragCoord.xy)*6.283;for(int i=0;i<14;i++){float f=float(i),q=sqrt((f+.5)/14.)*.011;s+=step(Q.z-.0035,un(texture2D(D,Q.xy+vec2(cos(f*2.4+a),sin(f*2.4+a))*q)));}return s/14.;}
float rect(vec2 p,vec2 m,vec2 h){vec2 q=abs(p-m)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}
void main(){vec2 p=P.xz*.001;vec3 e=E*.001,d=normalize(P-E);float t=length(P-E)*.001,px=t*A,pl=px/max(-d.y,.06),q=sqrt(px*pl)*.8;
 float edge=1.-smoothstep(8.5,15.,length(p-vec2(-.6,0.)));if(edge<=0.)discard;
 vec3 c;float r,me;mt(p,q,c,r,me);vec3 n=vec3(0.,1.,0.);
#if T==2
 float S=.0018,k=keep(q,S),h=max(q*.5,S*.06),a=vn(p*560.);n=normalize(vec3((a-vn((p+vec2(h,0.))*560.))/h*.0009*k,1.,(a-vn((p+vec2(0.,h))*560.))/h*.0009*k));
#elif T>6
 float S=.012,k=keep(q,S),h=max(q*.5,S*.06),a=hg(p);n=normalize(vec3((a-hg(p+vec2(h,0.)))/h*k,1.,(a-hg(p+vec2(0.,h)))/h*k));r=mix(min(1.,r+.1),r,k);
#endif
 float lay=1.;
#if LIFT
 /* bare concrete under the column and the cabinet */
 float w=min(rect(p,vec2(0.),vec2(.375)),rect(p,vec2(-4.1,-1.538),vec2(.65,.30)));lay=clamp(w/max(q,1e-5)+.5,0.,1.);
 vec3 g=vec3(.30,.296,.285)*(.82+.3*fb(p*2.))*(.9+.2*fb(p*9.));c=mix(g,c,lay);r=mix(.75,r,lay);me*=lay;n=normalize(mix(vec3(0.,1.,0.),n,lay));c*=1.-.75*ln(w,.006,q);c*=1.-.35*(1.-lay)*smoothstep(-.03,0.,w);
#endif
 /* yellow line round the machine: the reach of the arm, the cabinet and the compressor lie inside */
 if(O>.5){float z=rect(p,vec2(-.65,0.),vec2(4.1,3.45))-.2,y=ln(z,.1,q);c=mix(c,vec3(.80,.50,.012),y*.97);me*=1.-y;r=mix(r,max(r,.3),y);}
 vec3 v=-d,rf=reflect(d,n);rf.y=max(rf.y,.01);float nv=max(dot(n,v),.02);vec3 f0=mix(vec3(.04),c,me),fr=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-nv,5.);
 vec3 l=normalize(vec3(-.45,.8,.35));float s=sh(),df=(.74+.34*max(dot(n,l),0.)/.8)*.86;
 vec3 o=c*(1.-me)*df*mix(.62,1.02,s)+env(vec3(p.x,0.,p.y),rf,r)*fr*mix(.7,1.,s);
 o=o*(1.+o*.10)/(1.+o*.22);o=pow(clamp(o,0.,1.),vec3(1./2.2));gl_FragColor=vec4(o*edge,edge);}`;
