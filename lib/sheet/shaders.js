// WebGL shaders for dots.js.
// OBJECT draws one object as a small grid of dots. DOT puts every dot of that grid on the page, or pours it to the next object.
export const OBJECT = `#version 300 es
precision highp float; out vec4 o; uniform float uG,uT,uSel,uVert,uBuilt; uniform int uA; uniform mat3 uM; uniform sampler2D uPic; uniform vec2 uL; uniform vec4 uAt;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float shape(int n,vec3 p){
 if(n==0){float a=atan(p.z,p.x);vec2 q=vec2(length(p.xz)-.98,p.y);q=rot(a*1.5+uT*.25)*q;vec2 d=abs(q)-vec2(.42,.1)+.09;return (length(max(d,0.))+min(max(d.x,d.y),0.)-.09)*.7;}
 if(n==1){p.xy=rot(.5)*p.xy;float d=cap(p,vec3(-1.1,0,0),vec3(1.1,0,0),.1);p.x=abs(p.x);d=min(d,cyl((p-vec3(.72,0,0)).yxz,.68,.13,.07));return min(d,cyl((p-vec3(1.02,0,0)).yxz,.47,.12,.07));}
 if(n==2){float d=length(vec2(length(p.xz)-.98,p.y))-.055;float s=6.28318/5.,a=atan(p.z,p.x)+uT*.3;a=mod(a+s*.5,s)-s*.5;vec3 q=vec3(cos(a)*length(p.xz),p.y,sin(a)*length(p.xz));return sm(d,length(q-vec3(.98,0,0))-.33,.12);}
 if(n==3){float d=length(p-vec3(-.95,0,0))-.42;for(int i=-1;i<2;i++){vec3 e=vec3(.85,float(i)*.78,float(i)*float(i)*.3-.1);d=sm(d,cap(p,vec3(-.95,0,0),e,.06),.14);d=sm(d,length(p-e)-.27,.1);}return d;}
 if(n==5){p.xy=rot(-.6)*p.xy;vec2 q=vec2(length(p.xy-vec2(0,-.55))-1.12,p.z);float d=p.y>-.35?length(q)-.19:1e9;p.x=abs(p.x);vec3 e=p-vec3(1.02,-.28,0);e.xy=rot(.32)*e.xy;return sm(d,cyl(e,.42,.2,.12),.18);}
 if(n==6){float r=length(p.xz),y=p.y;float w=y>-.1?mix(.17,1.1,smoothstep(-.1,1.05,y)):.17;float d=max(abs(r-w)-.07,abs(y)-1.05);float f=fract(uT*.22);return min(d*.62,length(p-vec3(0,1.5-f*3.2,0))-.13*smoothstep(0.,.12,f)*smoothstep(1.,.85,f));}
 if(n==7){vec3 q=p;q.xz=rot(q.y*2.3)*q.xz;float d=min(length(q.xz-vec2(.62,0)),length(q.xz+vec2(.62,0)))-.15;float y=mod(q.y+.17,.34)-.17;d=min(d,cap(vec3(q.x,y,q.z),vec3(-.6,0,0),vec3(.6,0,0),.05));return max(d,abs(p.y)-1.42)*.62;}
 if(n==8){float r=length(p),d=r-1.02;float a=atan(p.z,p.x),g=min(abs(sin(a*4.))*length(p.xz)*.25,abs(sin(p.y*3.9))*.25);d+=.05*(1.-smoothstep(.0,.05,g));vec3 m=p;m.xy=rot(.45)*m.xy;d=min(d*.75,length(vec2(length(m.xz)-1.45,m.y))-.025);return min(d,length(m-1.45*vec3(cos(uT*.5),0,sin(uT*.5)))-.15);}
 if(n==11){vec3 q=p+vec3(0,.12,0);float d=box(q,vec3(1.02,.76,.7),.14);q.x=abs(q.x);d=min(d,box(q-vec3(1.12,0,0),vec3(.12,.3,.3),.06));d=min(d,cap(p,vec3(0,.6,0),vec3(0,1.05,0),.07));return min(d,box(p-vec3(0,1.15,0),vec3(.2,.15,.2),.06));}
 vec3 q=p.xzy;float d=cyl(q,1.12,.1,.05);float s=6.28318/5.,a=atan(q.z,q.x);a=mod(a+s*.5,s)-s*.5;vec2 h=vec2(cos(a),sin(a))*length(q.xz);d=max(d,-(length(h-vec2(.63,0))-.27));d=max(d,-(length(q.xz)-.13));return min(d,max(abs(length(q.xz)-1.08)-.05,abs(q.y)-.2));}
float bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<1|y)<<(2*(2-i));}return (float(v)+.5)/64.;}
float map(vec3 p){return shape(uA,uM*p);} float shadeOf(float v){return clamp(v*1.1-.1,0.,1.);}
void main(){ivec2 px=ivec2(gl_FragCoord.xy);vec2 u=gl_FragCoord.xy*2./uG-1.;float cov=0.,hot=1.;
 if(uA==20){vec2 s=floor(vec2(uG)/vec2(32.,25.));float k=min(s.x,s.y);vec2 q=gl_FragCoord.xy-.5-floor((vec2(uG)-k*vec2(32.,25.))*.5);if(q.x>=0.&&q.y>=0.&&q.x<k*32.&&q.y<k*25.){vec2 m=mod(q,k);cov=max(m.x,m.y)<floor(k*.5+.6)?2.:0.;}}
 else if(uA==10){float g=texture(uPic,vec2(u.x*.5+.5,.5-u.y*.5)).r;cov=pow(1.-g,1.25)*1.12;}
 else{vec3 ro=vec3(0,0,6.2),rd=normalize(vec3(u*1.09,-4.));float t=4.2;bool hit=false;for(int i=0;i<72;i++){float d=map(ro+rd*t);if(d<.004){hit=true;break;}t+=d*.82;if(t>8.6)break;}
  if(hit){vec3 p=ro+rd*t;vec2 e=vec2(.006,0);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));vec3 l=normalize(vec3(uL,1.5));float s=1.,k=.06;for(int i=0;i<16;i++){float d=map(p+n*.02+l*k);s=min(s,9.*d/k);k+=clamp(d,.05,.25);if(s<.02||k>2.6)break;}
   float df=max(dot(n,l),0.)*clamp(s,0.,1.),rim=pow(1.-max(dot(n,-rd),0.),3.),sp=pow(max(dot(reflect(rd,n),l),0.),24.);cov=clamp(1.02-df*.9-sp*.45-.1*max(n.y,0.)+rim*.35,.09,1.);
   hot=1.-smoothstep(uAt.w,uAt.w+.16,distance(uM*p,uAt.xyz));cov*=mix(1.,mix(.42,1.,hot),uSel);
   if(uA==11){vec3 m=uM*p;if(m.z>.5&&abs(m.x)<.84&&m.y>-.68&&m.y<.42){cov=1.;float x=abs(m.x);if((x>.33&&x<.6&&m.y>-.07&&m.y<.29)||(x<.2&&abs(m.y+.41)<.065)||(x>.2&&x<.34&&abs(m.y+.29)<.065))cov=0.;}}
   vec3 b=uM*p,bn=uM*n;float edge=smoothstep(.5,.24,max(dot(n,-rd),0.)),ring=smoothstep(.085,.05,abs(fract(b.y*5.4+.5)-.5))*smoothstep(.96,.7,abs(bn.y)),pick=mix(1.,hot,uSel);
   cov=max(max(edge,ring*mix(.62,1.,pick*uSel+1.-uSel)),shadeOf(cov)*.42+pick*uSel*.42);
   if(uA==11){vec3 m=b;if(m.z>.5&&abs(m.x)<.86&&m.y>-.7&&m.y<.44){float x=abs(m.x);bool rim=x>.82||m.y<-.66||m.y>.4;cov=rim?1.:.16;if((x>.33&&x<.6&&m.y>-.07&&m.y<.29)||(x<.2&&abs(m.y+.41)<.065)||(x>.2&&x<.34&&abs(m.y+.29)<.065))cov=1.;}}
   float cut=mix(-1.75,1.75,uBuilt);cov*=smoothstep(cut-.1,cut+.1,b.y);}}
 if(uA==20||uA==10)cov*=step(uBuilt*2.4-1.2,u.y);
 o=vec4(cov>bayer(px)?1.:0.,clamp(mix(1.-cov,u.y*.95+.5,uVert),0.,1.),0.,1.);}`;
export const DOT = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform int uN,uEnd; uniform vec2 uFrom,uOther,uView,uMouse,uBoom; uniform float uCell,uSpan,uP,uLane,uWide,uTime,uPush,uEdge,uDpr,uBang; uniform vec3 uC[3]; out vec3 c;
float h(float n){return fract(sin(n*127.1+11.7)*43758.5453);} float es(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
void main(){int i=gl_VertexID%uN,j=gl_VertexID/uN;vec4 d=texelFetch(uTex,ivec2(i,uN-1-j),0);if(d.r<.5){gl_Position=vec4(3.);gl_PointSize=1.;return;}
 float id=float(gl_VertexID),a=h(id+1.)*2.-1.,b=h(id+5000.),e=h(id+9000.);float o=mix((1.-float(j)/float(uN))*.8+b*.2,b,uEdge*.8),k=clamp(uP*1.95-o*.95,0.,1.);if((uEnd==0&&k>.5)||(uEnd==1&&k<=.5)){gl_Position=vec4(3.);gl_PointSize=1.;return;}
 vec2 own=uFrom+(vec2(i,j)+.5)*uCell,far=uOther+(vec2(h(id+300.),h(id+700.))-.5)*uSpan,A=uEnd==0?own:far,B=uEnd==0?far:own,p=own;float g=mix(d.g,1.,.5*sin(k*3.1416));c=g<.5?mix(uC[0],uC[1],g*2.):mix(uC[1],uC[2],g*2.-1.);
 if(k>0.&&k<1.){float lx=uLane+a*uWide+sin(k*7.+e*6.+uTime)*uWide*.35,u=es(k/mix(.42,.32,uEdge)),v=es((k-mix(.58,.74,uEdge))/mix(.42,.26,uEdge)),q=k<.5?2.*k*k:1.-2.*(1.-k)*(1.-k);p.x=mix(mix(A.x,lx,u),B.x,v);p.y=mix(A.y,B.y,mix(k*.45+q*.55,clamp((k-.14)/.7,0.,1.),uEdge));p=(floor(p/uCell)+.5)*uCell;}
 vec2 m=p-uMouse;float r=length(m),R=95.*uDpr;if(r<R&&r>.1){float s=1.-r/R;p+=floor(m/r*s*s*70.*uDpr*uPush*(.5+b)/uCell)*uCell;}
 vec2 w=p-uBoom;float z=length(w),Z=150.*uDpr;if(uBang>.001&&z<Z){float s=1.-z/Z;vec2 y=normalize(w+vec2(h(id+40.)-.5,h(id+80.)-.5)*30.);p+=floor((y*s*150.*uDpr*(.3+b*1.2)*uBang+vec2(0,-40.*uDpr*uBang*s))/uCell)*uCell;}
 gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0.,1.);gl_PointSize=uCell;}`;
