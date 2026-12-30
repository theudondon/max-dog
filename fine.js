// The same picture as engine.js, drawn by the graphics chip. Same sums, same art in the same big squares, but every edge may stand anywhere on the screen.
// So nothing has to jump from square to square when the camera moves, and it runs at full speed. engine.js still says what is under a finger, and draws everything where there is no WebGL2.
// Two steps: first every spot gets a colour number, a kind of light and a distance (G). Then one pass over the screen turns that into colours.
function Fine(cv, E0) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  let E = E0, W = E.W, H = E.H, F = 3, P = {}, tx = {}, fb = {}, lutKey = '', mapOf = null, mapV = 0, rollAt = 0, done = new Set(), cap = [], lost = false;
  const LV = s => s > .4 ? 0 : s > .2 ? 1 : 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp usampler2DArray;
uniform vec4 cam; uniform vec4 dir; uniform vec4 see; uniform vec4 scr; uniform vec4 star; uniform vec4 misc;
// cam: x z k q. dir: fx fz rx rz. see: Yd X0 Z hs. scr: F H above beat. star: sx sy hole cut. misc: two, nofloor, rug, corner
uniform usampler2DArray sheet;
#define K cam.z
#define Q cam.w
const float B4[16]=float[16](.5,8.5,2.5,10.5,12.5,4.5,14.5,6.5,3.5,11.5,1.5,9.5,15.5,7.5,13.5,5.5);
int bi(int a,int b){return (b&3)*4+(a&3);} float bay(int i){return B4[i]/16.;}
int md(int a,int n){a=a%n;return a<0?a+n:a;} int mir(int a,int n){a=md(a,2*n);return a<n?a:2*n-1-a;}
int up2(int w,int L){return (w+(1<<L)-1)>>L;}
uint px(ivec4 r,int L,int u,int v){int y=r.y+v,p=y>>10;return texelFetch(sheet,ivec3(r.x+u,y&1023,L==0?p:textureSize(sheet,0).z-2*p-L),0).r;}
bool hide(vec2 p,float d,float b){if(d<-star.w*(.75+b*.4))return true;if(d>-7.)return false;return length(vec2((p.x-star.x)*1.05,p.y-star.y))/star.z<.72+b*.4;}
float dep(float d){return clamp((d+1200.)/8000.,0.,.9998);}
uvec4 pack(uint n,int kind,int b,int gr,float d){return uvec4(n,uint(kind|b<<3|gr<<7),uint(clamp((d+1000.)*8.,0.,65000.)),0u);}
`, FR = HEAD + 'vec2 at_(){return vec2(gl_FragCoord.x/scr.x,scr.y-gl_FragCoord.y/scr.x);}\n', VQ = n => HEAD + `layout(location=0) in vec4 box; ${Array.from({ length: n }, (_, i) => `layout(location=${i + 1}) in vec4 a${i}; flat out vec4 v${i};`).join('')}
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1),p=mix(box.xy,box.zw,c);gl_Position=vec4(p.x*scr.x/misc.x*2.-1.,1.-p.y/scr.y*2.,0.,1.);${Array.from({ length: n }, (_, i) => `v${i}=a${i};`).join('')}}`.replace('scr.x/misc.x', '1./wide'), IN = n => Array.from({ length: n }, (_, i) => `flat in vec4 v${i};`).join('');
  const GROUND = `vec3 grd(vec2 p){float v=(see.x-p.y)/see.z,den=K-Q*v,dz=v/den,g=(1.+Q*dz)/see.z,dx=(p.x-see.y)*g;return vec3(cam.x+dir.z*dx+dir.x*dz,cam.y+dir.w*dx+dir.y*dz,dz);}\n`;
  const SRC = {
    // shadows on the ground. v0: x z sunx sunz, v1: sheet rect, v2: kind (0 patch, 1 card, 2 solid: cos sin instead of) flip mid lift, v3: height columns grow inside, or for a patch: px py scale width
    shade: [4, `${IN(4)}${GROUND}out vec4 o;
uniform vec4 rooms[14]; float room(float x,float z){for(int i=0;i<14;i++){vec4 r=rooms[i];if(x>r.x&&x<r.z&&z>r.y&&z<r.w)return float(i+1);}return 0.;}
void main(){vec2 p=at_();if(K-Q*(see.x-p.y)/see.z<=K*.06)discard;int kind=int(v2.x);
if(kind==0){float ax=(p.x-v3.x-1.5)/v3.z,az=(v3.y+1.-p.y)/v3.z/K;if(pow(ax/v3.w,2.)+pow(az/(v3.w*.62),2.)>=1.)discard;o=vec4(1);return;}
vec3 g=grd(p);float a=g.x-v0.x,b=g.y-v0.y;if(abs(room(g.x,g.y)-v3.w)>.5)discard;ivec4 r=ivec4(v1);vec2 s=v0.zw;
if(kind==2){int hh=int(v3.x),cols=int(v3.y);for(int l=0;l<hh;l+=2){vec2 e=vec2(a,b)-s*float(l);int u=int(floor(e.x*v2.y+e.y*v2.z+float(r.z)/2.)),v=int(floor(e.y*v2.y-e.x*v2.z+float(r.w)/2.));if(u>=0&&v>=0&&u<r.z&&v<r.w&&px(r,0,l%cols*r.z+u,l/cols*r.w+v)>0u){o=vec4(1);return;}}discard;}
float len=length(s);vec2 q=vec2(-s.y,s.x)/len;if(q.x*dir.z+q.y*dir.w<0.)q=-q;float h=dot(vec2(a,b),s)/(len*len)-v2.w;bool fl=v2.y>.5;int u0=int(floor(a*q.x+b*q.y+(fl?float(r.z)-v2.z:v2.z))),u=fl?r.z-1-u0:u0,v=r.w-1-int(floor(h/v3.z));if(h<0.||u<0||v<0||u>=r.z||v>=r.w||px(r,0,u,v)==0u)discard;o=vec4(1);}`],
    // the ground and the sky
    ground: [0, `${GROUND}uniform usampler2D land,was; uniform float roll; uniform sampler2D dark; uniform ivec4 tex[38]; uniform vec4 rugat; uniform vec4 rooms[14]; uniform ivec4 floor_,rug_,hill,blue,lay[3]; uniform vec4 air; uniform vec3 low; uniform vec4 area; uniform vec4 ball; out uvec4 o;
float hs(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);} float ns(vec2 q){vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=at_();float v=(see.x-p.y)/see.z,den=K-Q*v;
if(den<=K*.06){float hor=Q>1e-5?see.x-see.z*K/Q:-1e6;float yaw=atan(dir.x,-dir.y);int ty=clamp(int(floor(p.y-hor))+118,0,124),u=md(int(floor(p.x-see.y+area.w/max(Q,.0045)+45.)),hill.z);uint n=ty>103?px(hill,0,u,ty-104):0u;for(int i=0;i<3;i++){if(n>0u)break;ivec4 r=lay[i];int e=int(floor(p.y-air.w+low[i]))+r.w;if(e>=0&&e<r.w)n=px(r,0,md(int(floor(p.x-see.y+air[i])),r.z),e);}if(n==0u)n=px(blue,0,0,ty);o=uvec4(n,uint(2|bi(int(p.x),int(p.y))<<3),65535u,0u);gl_FragDepth=.9999;return;}
vec3 g=grd(p);float w=g.x,z=g.y,sc=(1.+Q*g.z)/see.z;int L=sc>5.?2:sc>2.5?1:0,S=1<<L;ivec2 ms=textureSize(land,0);vec2 sz=vec2(ms)*area.z,gp=(vec2(ball.x)-sz)*.5,W2=vec2(w,z)-area.xy;if(ball.x>0.)W2=mod(W2+gp,vec2(ball.x))-gp;ivec2 m=clamp(ivec2(floor(W2/area.z)),ivec2(0),ms-1);ivec2 pf=m/19,pg=m/4;int e=int((roll<1.&&.6*fract(sin(float(pf.x)*12.99+float(pf.y)*78.23)*4375.5)+.4*fract(sin(float(pg.x)*12.99+float(pg.y)*78.23)*4375.5)>=roll?texelFetch(was,m,0):texelFetch(land,m,0)).r),t=e&127;
// seen as a globe the world ends in a sea, with a beach
if(ball.x>0.&&t!=11){vec2 q=min(W2,sz-W2);float in_=min(q.x,q.y),c_=24.+ns(W2/90.)*84.+ns(W2/31.)*24.;if(in_<c_&&bay(bi(int(p.x*scr.x),int(p.y*scr.x)))<ball.y*4.)e=t=in_<c_-20.?5:1;}if(misc.y>.5&&(t==7||t==10||t>11&&t<22||t>23))t=0;
int B=bi(int(floor(w/float(S))),int(floor(z*(t==7||t>11?1.:.5)/float(S))));float b=bay(B);bool sh=(e&128)>0||texelFetch(dark,ivec2(gl_FragCoord.xy),0).r>.5;uint n;
if(t==7||t>11&&t!=23){if(t>11&&tex[t].z==64)n=px(tex[t],0,md(int(floor(w)),64),md(int(floor(z)),64));else n=px(t>11?tex[t]:floor_,0,mir(int(floor(w+93.5)),187),mir(int(floor(z*.4)),162));if(misc.z>.5){bool tu=rugat.z>.5;int a=int(floor((tu?z-rugat.y:w-rugat.x)+float(rug_.z)*.5)),c=int(floor((tu?rugat.x-w:z-rugat.y)*.4+float(rug_.w)*.5));if(a>=0&&a<rug_.z&&c>=0&&c<rug_.w){uint q=px(rug_,0,a,c);if(q>0u)n=q;}}
if(misc.w>.5){float near=99.;for(int i=0;i<14;i++){vec4 r=rooms[i];if(w>r.x-1.&&w<r.z+1.&&z>r.y-1.&&z<r.w+1.)near=min(z-r.y,min(w-r.x,r.z-w));}if(near>-1.&&near<7.&&(1.-near/7.)*.95>b)sh=true;}else if(z<2.&&z>0.)sh=true;}
else if(t==11&&L>0)n=px(tex[11],0,md(int(floor(w/5.)),64),md(int(floor(z/5.)),64));
else{bool top=t==0&&scr.z>b;ivec4 r=top?tex[8]:tex[t];float zz=top||(r.z==64&&r.w==64)?1.:.4;int hh=((int(floor(w/float(S)))*7+int(floor(z/float(S)))*3)&15);bool fl=zz<1.&&(float(hh)+.5)/16.>dir.y*dir.y;float A=fl?z:w,C=fl?w:z;n=px(r,L,md(int(floor(A/float(S))),up2(r.z,L)),md(int(floor(C*zz/float(S)+(t==5||t==23?scr.w:0.))),up2(r.w,L)));}
o=pack(n,sh?1:0,B,1,g.z);gl_FragDepth=dep(g.z);}`],
    // walls, roofs. v0: corner + bias, v1: u + top, v2: v + level, v3: sheet rect, v4: su sv flags kind
    face: [5, `${IN(5)}out uvec4 o;
void main(){vec2 p=at_();float v=(see.x-p.y)/see.z,Ah=v/see.w,Bh=(v*Q-K)/see.w,u=(p.x-see.y)/see.z;int fg=int(v4.z);vec3 U=v1.xyz,V=v2.xyz,N=cross(U,V),B=vec3(dir.x+dir.z*u*Q,Bh,dir.y+dir.w*u*Q),A=vec3(cam.x+dir.z*u,Ah,cam.y+dir.w*u)-v0.xyz;float bn=dot(B,N);if((fg&2)>0?abs(bn)<1e-9:bn>=-1e-9)discard;float d=-dot(A,N)/bn;if(1.+Q*d<.06)discard;
vec3 q=A+B*d;float uu=dot(U,U),vv=dot(V,V),a=dot(q,U)/uu,b=dot(q,V)/vv,ul=sqrt(uu),vl=sqrt(vv);bool tall=(fg&4)>0,rep=(fg&1)>0;if(a<0.||a>=1.||b<0.||(b>=1.&&!tall))discard;if((fg&8)>0&&abs(a-.5)*2.>1.-b)discard;if(b*vl>v1.w)discard;
int L=int(v2.w);ivec4 r=ivec4(v3);int w=up2(r.z,L),h=up2(r.w,L);float sw=float(w)/float(r.z),shh=float(h)/float(r.w);int tu=int(floor(a*v4.x*sw)),tv=int(floor(b*v4.y*shh));int bb=bi(tu,tv);if((fg&16)>0&&d<-7.&&hide(p,d,bay(bb)))discard;
if(rep){tu=md(tu,w);tv=md(tv,h);}else if((fg&32)>0){int i=md(int(floor(a*ul)),256);tu=int(floor(float(i<128?i:255-i)*sw));}uint n=px(r,L,min(w-1,tu),h-1-min(h-1,tv));if(n==0u)discard;
int hu=fg>>8;if(hu>0&&n<7u)n+=uint(hu*6);int kind=int(v4.w);if((fg&64)>0&&a*ul<1.1||(fg&128)>0&&(1.-a)*ul<1.1)kind=1;o=pack(n,kind,bb,0,d);gl_FragDepth=dep(d+v0.w);}`],
    // solid things: along the line of sight, block by block. v0: x z low peek, v1: sheet rect, v2: layers columns, and how far it is turned (cos, sin)
    solid: [3, `${IN(3)}out uvec4 o;
void sl(float A,float B,float m,inout float a,inout float b){if(abs(B)<1e-7)B=1e-7;float s=-A/B,e=(m-A)/B;a=max(a,min(s,e));b=min(b,max(s,e));}
void main(){vec2 p=at_();float u=(p.x-see.y)/see.z,v=(see.x-p.y)/see.z;ivec4 r=ivec4(v1);int hh=int(v2.x),cols=int(v2.y);vec3 S=vec3(r.z,r.w,hh),A=vec3(cam.x+dir.z*u-v0.x+S.x/2.,cam.y+dir.w*u-v0.y+S.y/2.,v/see.w-v0.z),B=vec3(dir.x+dir.z*u*Q,dir.y+dir.w*u*Q,(v*Q-K)/see.w);
{vec2 e=vec2(cam.x+dir.z*u-v0.x,cam.y+dir.w*u-v0.y),t=v2.zw;A.xy=vec2(e.x*t.x+e.y*t.y,e.y*t.x-e.x*t.y)+S.xy/2.;B.xy=vec2(B.x*t.x+B.y*t.y,B.y*t.x-B.x*t.y);}
float a=-1e9,b=1e9;sl(A.x,B.x,S.x,a,b);sl(A.y,B.y,S.y,a,b);sl(A.z,B.z,S.z,a,b);if(a>=b||1.+Q*a<.08)discard;B=mix(B,vec3(1e-7),lessThan(abs(B),vec3(1e-7)));vec3 s=sign(B),I=abs(1./B),c=floor(A+B*(a+1e-3)),N=(c+max(s,0.)-A)/B;float d=a;
for(int g=0;g<220;g++){if(any(lessThan(c,vec3(0)))||any(greaterThanEqual(c,S)))discard;ivec3 i=ivec3(c);uint n=px(r,0,i.z%cols*r.z+i.x,i.z/cols*r.w+i.y);if(n>0u){int bb=bi(i.x+i.y,i.z);if(v0.w>.5&&hide(p,d,bay(bb)))discard;o=pack(n,2,bb,0,d);gl_FragDepth=dep(d-.45);return;}
if(N.x<N.y&&N.x<N.z){c.x+=s.x;d=N.x;N.x+=I.x;}else if(N.y<N.z){c.y+=s.y;d=N.y;N.y+=I.y;}else{c.z+=s.z;d=N.z;N.z+=I.z;}}discard;}`],
    // blocks (vox.js): the same walk, but where it is empty the line jumps. v0: x z height peek, v1: place in the big block (z, x*256+y), width depth, v2: height, first colour, how far it is turned (cos, sin), v3: nearest it can be, how much it goes before others, how far it is gone
    vox: [4, `${IN(4)}uniform highp usampler3D vox; out uvec4 o;
void sl(float A,float B,float m,inout float a,inout float b){if(abs(B)<1e-7)B=1e-7;float s=-A/B,e=(m-A)/B;a=max(a,min(s,e));b=min(b,max(s,e));}
void main(){vec2 p=at_();float u=(p.x-see.y)/see.z,v=(see.x-p.y)/see.z;ivec4 r=ivec4(v1);uint first=uint(v2.y);ivec3 P0=ivec3(r.y>>8,r.y&255,r.x);vec3 S=vec3(r.z,r.w,v2.x),A=vec3(0,0,v/see.w-v0.z),B=vec3(dir.x+dir.z*u*Q,dir.y+dir.w*u*Q,(v*Q-K)/see.w);
{vec2 e=vec2(cam.x+dir.z*u-v0.x,cam.y+dir.w*u-v0.y),t=v2.zw;A.xy=vec2(e.x*t.x+e.y*t.y,e.y*t.x-e.x*t.y)+S.xy/2.;B.xy=vec2(B.x*t.x+B.y*t.y,B.y*t.x-B.x*t.y);}
float a=-1e9,b=1e9;sl(A.x,B.x,S.x,a,b);sl(A.y,B.y,S.y,a,b);sl(A.z,B.z,S.z,a,b);if(a>=b||1.+Q*b<.08)discard;if(Q>1e-6)a=max(a,-.92/Q);B=mix(B,vec3(1e-7),lessThan(abs(B),vec3(1e-7)));vec3 s=sign(B),I=abs(1./B),c=floor(A+B*(a+1e-3)),N=(c+max(s,0.)-A)/B;float d=a,mx=max(abs(B.x),max(abs(B.y),abs(B.z)));
for(int g=0;g<220;g++){if(any(lessThan(c,vec3(0)))||any(greaterThanEqual(c,S)))discard;ivec3 i=ivec3(c);uint n=texelFetch(vox,i+P0,0).r;if(n<201u){int bb=bi(i.x+i.y,i.z);if(v0.w>.5&&hide(p,d,bay(bb))||v3.z>bay(bb))discard;o=pack(n-1u+first,2,bb,0,d);gl_FragDepth=dep(d-.45-v3.y);return;}
int e=int(n)-200;if(e>2){d+=(float(e)-1.)/mx;c=floor(A+B*(d+1e-3));N=(c+max(s,0.)-A)/B;continue;}
if(N.x<N.y&&N.x<N.z){c.x+=s.x;d=N.x;N.x+=I.x;}else if(N.y<N.z){c.y+=s.y;d=N.y;N.y+=I.y;}else{c.z+=s.z;d=N.z;N.z+=I.z;}}discard;}`],
    // cards that turn to you. v0: left bottom width height, v1: sheet rect, v2: level flip off gone, v3: depth star full-height
    card: [4, `${IN(4)}out uvec4 o;
void main(){vec2 p=at_();ivec4 r=ivec4(v1);int L=int(v2.x),w=up2(r.z,L),h=up2(r.w,L);bool fl=v2.y>.5;int u=int(floor((p.x-v0.x)/v0.z*float(w))),v=int(floor((p.y-v0.y+v0.w)/v3.z*float(h)));if(u<0||v<0||u>=w||v>=h||p.y>v0.y)discard;if(fl)u=w-1-u;uint n=px(r,L,u,v);if(n==0u)discard;int bb=bi(u,v);float b=bay(bb);if(v2.z>b||v2.w>b)discard;int kind=2;
if(v3.y>.5){int l=fl?u+1:u-1,R=fl?u-1:u+1;bool e=v==0||px(r,L,u,v-1)==0u||l<0||l>=w||px(r,L,l,v)==0u;if(misc.x>.5)e=e||R<0||R>=w||px(r,L,R,v)==0u||v==h-1||px(r,L,u,v+1)==0u;kind=e?4:3;}
o=pack(n,kind,bb,0,v3.x);gl_FragDepth=dep(v3.x);}`],
    // pictures from above, lying down. v0: px cy scale depth, v1: sheet rect, v2: cos sin level on, v3: star hide
    flat: [4, `${IN(4)}out uvec4 o;
uint get(vec2 q,ivec4 r,int L,out ivec2 t){int w=up2(r.z,L),h=up2(r.w,L);t=ivec2(floor(vec2((q.x*v2.x+q.y*v2.y+float(r.z)/2.)*float(w)/float(r.z),(-q.x*v2.y+q.y*v2.x+float(r.w)/2.)*float(h)/float(r.w))));return t.x<0||t.y<0||t.x>=w||t.y>=h?0u:px(r,L,t.x,t.y);}
void main(){vec2 p=at_(),q=vec2(p.x-v0.x,(p.y-v0.y)/K)/v0.z;ivec4 r=ivec4(v1);int L=int(v2.z);ivec2 t,k;uint n=get(q,r,L,t);if(n==0u)discard;int bb=bi(t.x,t.y);float b=bay(bb);if(v2.w<1.&&v2.w<=b)discard;if(v3.y>.5&&hide(p,-8.,b))discard;int kind=2;if(v3.x>.5){bool e=get(q-vec2(1,0),r,L,k)==0u||get(q-vec2(0,1),r,L,k)==0u;if(misc.x>.5)e=e||get(q+vec2(1,0),r,L,k)==0u||get(q+vec2(0,1),r,L,k)==0u;kind=e?4:3;}o=pack(n,kind,bb,0,v0.w);gl_FragDepth=dep(v0.w);}`],
    // the light: every spot gets its kind, then its colour
    light: [0, `${GROUND}uniform vec4 rooms[14]; uniform float yard; uniform usampler2D G; uniform sampler2D lut; uniform vec4 glow; uniform vec4 haze; uniform vec2 size; uniform vec4 ball,orb; uniform ivec4 blue; out vec4 o;
// orb: middle, radius and how much smaller the picture under it is. ball.y: how round it is. The flat picture is laid over a globe: what is far from the middle comes together at the edge
vec3 col(int S,int n,int b){int i=S*int(size.x)*16+n*16+b;return texelFetch(lut,ivec2(i&2047,i>>11),0).rgb;}
float rnd(ivec2 q){return fract(sin(dot(vec2(q),vec2(12.9898,78.233)))*43758.5453);}
// glow: middle and size of the light round him. haze: near deep level few. size: colours, one step of his drawing
// yard: seen from a room, what is outside keeps the light it has when you are out there
bool away(vec2 p,float z){float g=(1.+Q*z)/see.z,dx=(p.x-see.y)*g;vec2 w=cam.xy+dir.zw*dx+dir.xy*z;for(int i=0;i<14;i++){vec4 r=rooms[i];if(w.x>r.x-9.&&w.x<r.z+9.&&w.y>r.y-9.&&w.y<r.w+9.)return false;}return true;}
bool who(ivec2 a){int k=int(texelFetch(G,clamp(a,ivec2(0),textureSize(G,0)-1),0).g)&7;return k>=3&&k<5;}
void main(){ivec2 a=ivec2(gl_FragCoord.xy);vec2 p=at_();float lim=0.,dark=1.;int pb=bi(int(p.x),int(p.y));
if(orb.z>0.){vec2 e=p-orb.xy;float r=length(e),R=orb.z;ivec2 c=ivec2(p);if(r>=R){float up=r-R;int ty=clamp(int(118.*exp(-up/26.)),0,118);uint n=px(blue,0,0,ty);vec3 k=col(2,int(n),bi(c.x,c.y));float h=rnd(c);if(up>9.&&h>.991)k=mix(k,vec3(1),h>.996&&(int(scr.w)+c.x)%7!=0?.95:.5);o=vec4(k,1);return;}
lim=max(0.,(r/R-.93)/.07)*ball.y;float sun=dot(e/R,vec2(.62,.78));dark=1.-.3*ball.y*floor(clamp((sun-.3)*1.6,0.,1.)*4.+bay(pb)*.35)/4.;p=orb.xy+e/max(r,1e-4)*orb.w*R*asin(min(1.,r/R));a=ivec2(p.x*scr.x,(scr.y-p.y)*scr.x);a=clamp(a,ivec2(0),textureSize(G,0)-1);}
uvec4 g=texelFetch(G,a,0);int f=int(g.g),k=f&7,b=(f>>3)&15,S;bool gr=(f>>7&1)>0,few=haze.w>.5,sky=g.b==65535u;float bb=bay(b);
if(k>=3)S=k==4?14:12;else{int e=max(1,int(size.y*scr.x+.5));if(few&&(who(a+ivec2(e,0))||who(a-ivec2(e,0))||who(a+ivec2(0,e))||who(a-ivec2(0,e))))S=15;
else if(gr&&k==0&&glow.z>0.&&pow((p.x-glow.x)/glow.z,2.)+pow((p.y-glow.y)/glow.w,2.)<.35+bb*1.05)S=13;
else{float z=float(g.b)/8.-1000.,h=sky?(few?1.:0.):yard>.5&&away(p,z)?clamp((z-60.*yard)/(380.*yard),0.,1.):haze.z>=0.&&!gr?haze.z:clamp((z-haze.x)/haze.y,0.,1.);S=sky&&!few?2:k+3*min(3,int(floor(h*3.+(gr?bb:.5))));}}
vec3 c=col(S,int(g.r),b)*dark;if(lim>0.)c=mix(c,col(2,int(px(blue,0,0,118)),0),floor(lim*4.+bay(pb)*.6)/5.);o=vec4(c,1);}`],
  };
  function build(vs, fs, n) {
    const mk = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
    const at = {}, u = k => k in at ? at[k] : at[k] = gl.getUniformLocation(p, k); let vao = null, buf = null; vao = gl.createVertexArray(); gl.bindVertexArray(vao); if (n) { buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i <= n; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, (n + 1) * 16, i * 16); gl.vertexAttribDivisor(i, 1); } } return { p, u, n, vao, buf };
  }
  const FULL = HEAD + 'void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=vec4(c,0.,1.);}';
  const tex2 = (unit, kind = gl.TEXTURE_2D) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(kind, a, b); return t; };
  function setup() {
    for (const k in SRC) { const [n, fs] = SRC[k]; let vs = n ? VQ(n).replace('void main', 'uniform float wide;void main') : FULL, f = FR + fs; if (k === 'vox') { vs = vs.replace('*2.,0.,1.);', '*2.,dep(a3.x)*2.-1.,1.);'); if (gl.getExtension('EXT_conservative_depth')) f = f.replace('#version 300 es', '#version 300 es\n#extension GL_EXT_conservative_depth : enable').replace('out uvec4 o;', 'out uvec4 o;layout(depth_greater) out highp float gl_FragDepth;'); } P[k] = build(vs, f, n); }   // blocks behind other blocks are skipped before the walk, where the chip can
    load(); sized();
  }
  // the sheet of pictures. Again when he puts on something else (home.js, suit)
  function load() {
    const { T, SW, own } = E, SH = own ? own.rows : T.length / SW; for (const k of ['sheet', 'lut']) if (tx[k]) gl.deleteTexture(tx[k]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); tx.sheet = tex2(0, gl.TEXTURE_2D_ARRAY); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R16UI, SW, 1024, fz = Math.ceil(T.length / SW / 1024) + 2 * Math.ceil(SH / 1024)); fold(0, 0, 0, SW, SH, T); if (own) own.wet = Object.values(E.R).filter(r => r[1] >= SH).map(r => [r[1], r[4] ? r[3] * Math.ceil(r[4] / (r[5] || r[4])) : r[3]]); done = new Set(); mapOf = null; lutKey = ''; tx.lut = null;
  }
  // the big block of vox.js. Again when the season changes
  let voxV = 0; function blocks() { if (voxV === VOX.ver && tx.vox) return; const [w, d, h] = VOX.size; if (!tx.vox) { tx.vox = tex2(6, gl.TEXTURE_3D); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.R8UI, w, d, h); } gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, tx.vox); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, w, d, h, gl.RED_INTEGER, gl.UNSIGNED_BYTE, VOX.vol); voxV = VOX.ver; }
  function sized() {
    const w = cv.width = W * F, h = cv.height = H * F; for (const k of ['G', 'dark']) if (tx[k]) gl.deleteTexture(tx[k]); if (fb.z) gl.deleteRenderbuffer(fb.z); for (const k of ['g', 's']) if (fb[k]) gl.deleteFramebuffer(fb[k]);
    tx.G = tex2(3); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16UI, w, h); tx.dark = tex2(2); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, w, h); fb.z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, fb.z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    fb.g = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.g); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx.G, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fb.z); fb.s = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.s); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx.dark, 0);
  }
  // the pictures craft.js made since the last time go on a layer of their own
  function fresh() { const { own, T, SW } = E; if (!own?.wet.length) return; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx.sheet); for (const [y, h] of own.wet) fold(0, y, 0, SW, h, T.subarray(y * SW, (y + h) * SW)); own.wet = []; }
  let lutA = null, logAt = 0; const WARM = ['mist1', 'mist2', 'mist3'].flatMap(n => [n + 1, n + 2]);
  // a smaller copy of a picture is put on its own layer, at the same place, the first time it is needed
  function need(n, L) { if (!L || done.has(n + L)) return L; if (n.includes('@') || n.includes('~')) return 0; done.add(n + L); const q = E.mip(n, L), r = E.R[n]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx.sheet); fold(r[0], r[1], L, q.w, q.h, q.t); return L; }
  // a picture onto the folded sheet: 1024 rows a layer
  let fz = 0; function fold(x, y, L, w, h, t) { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); for (let i = 0; i < h;) { const p = (y + i) >> 10, at = (y + i) & 1023, n = Math.min(h - i, 1024 - at); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, at, L ? fz - 2 * p - L : p, w, n, 1, gl.RED_INTEGER, gl.UNSIGNED_SHORT, t.subarray(i * w, (i + n) * w)); i += n; } }
  function use(k, c, s, extra) { const p = P[k]; gl.useProgram(p.p); gl.bindVertexArray(p.vao); gl.uniform4f(p.u('cam'), c.x, c.z, c.k, c.q); gl.uniform4f(p.u('dir'), c.fx, c.fz, c.rx, c.rz); gl.uniform4f(p.u('see'), c.Yd, c.X0, c.Z, c.hs); gl.uniform4f(p.u('scr'), F, H, c.above, s.beat || 0); gl.uniform4f(p.u('star'), c.sx, c.sy, c.hole, c.cut); gl.uniform4f(p.u('misc'), s.two ? 1 : 0, s.nofloor ? 1 : 0, s.rug ? 1 : 0, s.corner ? 1 : 0); gl.uniform1i(p.u('sheet'), 0); if (k === 'vox') { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, tx.vox); gl.uniform1i(p.u('vox'), 6); } if ((k === 'shade' || k === 'ground' || k === 'light') && c.RM) gl.uniform4fv(p.u('rooms[0]'), c.RM); if (p.n) gl.uniform1f(p.u('wide'), W); if (k === 'ground' || k === 'light') { const b = s.ball; gl.uniform4f(p.u('ball'), b ? b.P : 0, b ? b.b : 0, 0, 0); if (k === 'light') { gl.uniform4f(p.u('orb'), b ? b.x : 0, b ? b.y : 0, b ? b.R : 0, b ? b.s : 1); gl.uniform4iv(p.u('blue'), E.R['air-blue'].slice(0, 4)); } } extra && extra(p); return p; }
  function many(k, c, s, L) { if (!L.length) return; const p = use(k, c, s); gl.bindBuffer(gl.ARRAY_BUFFER, p.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length / ((p.n + 1) * 4)); }
  function draw(s) {
    if (lost) return; const c = { ...E.aim(s.cam) }, { k, q, Z, hs, Yd, X0 } = c, R = E.R, at = (x, z, h) => E.at(x, z, c, h), above = c.above = clamp((k - .74) / .12, 0, 1), M = s.map; c.Yd = s.cam.row;
    // colours
    fresh(); const lut = E.lut(s), log = E.own?.log; if (lut.key === lutKey && log && log.length > logAt && lutA) { const n = lut.N * 16, Q = new Set(); for (; logAt < log.length; logAt++) { const o = log[logAt] * 16; lut.L.forEach((q_, i) => { for (let b = 0; b < 16; b++) lutA[i * n + o + b] = q_[o + b]; Q.add((i * n + o) >> 11).add((i * n + o + 15) >> 11); }); } gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tx.lut); for (const y of Q) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, 2048, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lutA.buffer, y * 8192, 8192)); }
    if (lut.key !== lutKey) { lutKey = lut.key; const n = lut.N * 16, h = Math.ceil(n * 16 / 2048), a = new Uint32Array(2048 * h); lut.L.forEach((q_, i) => a.set(q_, i * n)); lutA = a; logAt = log ? log.length : 0; if (tx.lut) gl.deleteTexture(tx.lut); tx.lut = tex2(4); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 2048, h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2048, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(a.buffer)); }
    if (mapOf !== M || mapV !== M.v) { if (tx.was) gl.deleteTexture(tx.was); tx.was = null; if (s.ball && mapOf === M) { tx.was = tx.land; rollAt = s.now; } else if (tx.land) gl.deleteTexture(tx.land); mapOf = M; mapV = M.v; tx.land = tex2(1); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8UI, M.w, M.h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, M.w, M.h, gl.RED_INTEGER, gl.UNSIGNED_BYTE, M.d); M.tex.forEach(n => { need(n, 1); need(n, 2); }); }
    // the mist of the map gets its small copies on the way out, one in a frame, so nothing stops when the map opens
    if (s.ball) for (const q of WARM) if (!done.has(q)) { if (R[q.slice(0, -1)]) need(q.slice(0, -1), +q.slice(-1)); else done.add(q); break; }
    // on the globe everything also stands on the other side of the sea: the copy nearest to the camera is the one you see
    const P_ = s.ball?.P, near = (v, m) => v + P_ * Math.round((m - v) / P_);
    const things = []; for (let t of s.things) { if (P_ && (Math.abs(t.x - c.x) > P_ / 2 || Math.abs(t.z - c.z) > P_ / 2)) t = { ...t, x: near(t.x, c.x), z: near(t.z, c.z) }; const p = at(t.x, t.z); if (!p) continue; const r = R[t.k] || R[t.n], big = (r ? Math.max(r[2], r[3]) : 40) * p.s; if (p.x + big < 0 || p.x - big > W || p.y - big > H || p.y + big * .6 < 0 || p.s > 6 * Z || p.d > (s.far || 900)) continue; things.push([p, t]); }
    const star = things.find(a => a[1].star && a[1].id === 1); c.sx = star ? star[0].x : X0; c.sy = star ? star[0].y - 13 * (above < .5 ? 1 : hs) * Z : Yd - 13; c.hole = s.whole ? .001 : Math.max(.001, 27 * Math.max(.75, Math.sqrt(Z)) * (1 - 3 * (s.ball?.b || 0)));   // on the globe the house stays whole
    c.cut = s.whole ? 1e9 : s.cut || 70 / Math.max(.01, 1 - clamp((1 - Z) / .62, 0, 1));
    const shade = [], face = [], solid = [], vox = [], card = [], flat = [], inside = (x, z) => 1 + s.rooms.findIndex(o => x > o.x1 && x < o.x2 && z > o.z1 && z < o.z2), RM = new Float32Array(56).fill(1e6); s.rooms.slice(0, 14).forEach((o, i) => RM.set([o.x1, o.z1, o.x2, o.z2], i * 4));
    // a thing out of blocks. low: how deep it stands in the ground
    const built = (n, x, y, z, a, p, peek, front = 0, pal = E.vox[n], gone = 0) => { const r = VOX.at[n], cs = Math.cos(a), sn = Math.sin(a), rad = (Math.hypot(r.w, r.d) / 2 + Math.hypot(r.dx, r.dz)) * p.s * (1 + q * r.w); vox.push([p.d, [p.x - rad - 1, p.y - rad * k - (r.h + 2 + Math.max(0, y)) * p.s * hs * 1.15, p.x + rad + 1, p.y + rad * k + 2 + Math.max(0, -y) * p.s, x + r.dx * cs - r.dz * sn, z + r.dx * sn + r.dz * cs, y, peek, r.z, r.x * 256 + r.y, r.w, r.d, r.h, pal, cs, sn, p.d - Math.hypot(r.w, r.d) / 2 - Math.hypot(r.dx, r.dz) - 2 - front, front, gone, 0]]); };
    for (const [p, t] of things) {
      if (t.shade !== 0) {
        const w = (t.shade || (R[t.n] ? R[t.n][2] * .46 : 12)) * (s.sun ? .8 : 1), r_ = w * p.s + 3; shade.push(p.x - r_, p.y - r_, p.x + r_, p.y + r_, t.x, t.z, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, p.x, p.y, p.s, w);
        if (s.sun && above < .5 && p.d < 230 / Math.min(1, Z)) {
          const sun = s.sun, r3 = t.k && R[t.k], [n, flip] = E.pick(t, c), r = r3 || R[n]; if (r) { const hgt = r3 ? r3[4] : r[3] * (t.grow ?? 1), m = E.MID[n] === undefined ? r[2] / 2 : E.MID[n], hw = r3 ? Math.hypot(r3[2], r3[3]) / 2 : r[2], len = Math.hypot(sun[0], sun[1]), ax = -sun[1] / len, az = sun[0] / len; let a0 = W, a1 = 0, b0 = H, b1 = 0, ok = 1; for (const e of [0, 1]) for (const f of [-1, 1]) { const a = at(t.x + sun[0] * hgt * e + ax * hw * f, t.z + sun[1] * hgt * e + az * hw * f); if (!a || a.s > 6 * Z) { ok = 0; break; } a0 = Math.min(a0, a.x); a1 = Math.max(a1, a.x); b0 = Math.min(b0, a.y); b1 = Math.max(b1, a.y); }
            if (ok) { if (r3) { a0 -= hw * Z; a1 += hw * Z; b0 -= hw * k * Z; b1 += hw * k * Z; } shade.push(a0 - 1, b0 - 1, a1 + 1, b1 + 1, t.x, t.z, sun[0], sun[1], r[0], r[1], r[2], r[3], r3 ? 2 : 1, r3 ? Math.cos(t.a || 0) : flip ? 1 : 0, r3 ? Math.sin(t.a || 0) : m, (t.y || 0) - (r3 ? 0 : t.low || 0), hgt, r3 ? r3[5] || r3[4] : 1, t.grow || 1, inside(t.x, t.z)); } }
        }
      }
      { const n = VOX.name(t); if (n && VOX.at[n]) { built(n, t.x, (t.y || 0) - (t.low || 0), t.z, VOX.turn(n, t), p, !t.solid && p.d < -7 ? 1 : 0, t.front, t.pal, t.gone_); if (n === 'stump') { const r = R.stump, h = 17 * p.s * hs, w = r[2] * p.s, b = p.y - 12 * p.s * hs; card.push(p.x - w / 2, b - h, p.x + w / 2, b, p.x - w / 2, b, w, h, r[0], r[1], r[2], 17, 0, 0, 0, 0, p.d - .5, 1, h, 0); } continue; } }   // the squirrel on the stump lives, so it stays a picture
      if (t.k && R[t.k]) { const r = R[t.k], h = r[4], rad = Math.hypot(r[2], r[3]) / 2 * p.s * (1 + q * r[2]); solid.push(p.x - rad - 1, p.y - rad * k - (h + 2 + (t.y || 0)) * p.s * hs * 1.15, p.x + rad + 1, p.y + rad * k + 2, t.x, t.z, t.y || 0, !t.solid && p.d < -7 ? 1 : 0, r[0], r[1], r[2], r[3], h, r[5] || h, Math.cos(t.a || 0), Math.sin(t.a || 0)); continue; }
      const an = 'a-' + t.n, q_ = R[t.n], up = t.top || (R[an] ? an : q_ && q_[3] <= 36 && q_[2] <= 40 ? t.n : null), has = up && R[up], ab = t.h === undefined ? above : above < .5 ? 0 : 1;
      if (ab < 1 || !has) { const [n, flip] = E.pick(t, c), r = R[n]; if (r) { const h1 = t.h === undefined ? hs : 1, L = need(n, LV(p.s)), m = E.MID[n] === undefined ? r[2] / 2 : E.MID[n], B_ = t.big || 1, w = r[2] * p.s * B_, h = r[3] * p.s * h1 * B_, gh = h * (t.grow ?? 1), l = p.x - (flip ? r[2] - m : m) * p.s * B_, b = p.y + ((t.low || 0) - (t.y || 0)) * p.s * h1, tall = !t.star && !t.solid && r[3] > 58, off = Math.max(tall ? clamp((-p.d - 12) / 3, 0, 1) : 0, E.thin(t, p, l, b - gh, w, c)); if (off < 1) card.push(l, b - gh, l + w, b, l, b, w, gh, r[0], r[1], r[2], r[3], L, flip ? 1 : 0, off, has ? ab : 0, p.d - (t.front || 0) - (t.low || 0) / k - .5, t.star || t.hot ? 1 : 0, h, 0); } }
      if (ab > 0 && has) { const r = R[up], L = need(up, LV(p.s)), a = t.h === undefined ? 0 : t.h - c.yaw, rad = Math.hypot(r[2], r[3]) / 2 * p.s + 1, cy = p.y - (t.y || 0) * p.s * hs; flat.push(p.x - rad, cy - rad, p.x + rad, cy + rad, p.x, cy, p.s, p.d - (t.front || 0) - (t.star ? 14 : r[2] > 60 ? 34 : 2), r[0], r[1], r[2], r[3], Math.cos(a), Math.sin(a), L, ab, t.star || t.hot ? 1 : 0, !t.star && !t.solid && r[2] > 36 ? 1 : 0, 0, 0); }
    }
    for (const f of s.faces) {
      let [ox, oh, oz] = f.o; if (P_ && (Math.abs(ox - c.x) > P_ / 2 || Math.abs(oz - c.z) > P_ / 2)) { ox = near(ox, c.x); oz = near(oz, c.z); } const [ux, uh, uz] = f.u, [vx, vh, vz] = f.v, r = R[f.n], ul = Math.hypot(ux, uh, uz), vl = Math.hypot(vx, vh, vz); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, dm = 1e9; for (const [e, g] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = at(ox + ux * e + vx * g, oz + uz * e + vz * g, oh + uh * e + vh * g); if (!p) { a0 = 0; a1 = W; b0 = 0; b1 = H; continue; } dm = Math.min(dm, p.d); a0 = Math.min(a0, p.x); a1 = Math.max(a1, p.x); b0 = Math.min(b0, p.y); b1 = Math.max(b1, p.y); }
      if (VOX.faces.has(f.n) && VOX.at[f.n]) { const x = ox + ux / 2, z = oz + uz / 2, p = at(x, z); if (p && !(a1 < -30 || a0 > W + 30 || b1 < -30 || b0 > H + 30 || dm > (s.far || 900))) built(f.n, x, oh, z, Math.atan2(uz, ux), p, f.peek !== 0 && p.d < -7 ? 1 : 0); continue; }
      if (f.tall) b0 = 0; if (a1 < 0 || a0 > W || b1 < 0 || b0 > H || dm > (s.far || 900) || dm === 1e9) continue; const mid = at(ox + (ux + vx) / 2, oz + (uz + vz) / 2), L = need(f.n, LV(mid ? mid.s : 1));
      face.push(Math.max(0, a0 - 1), Math.max(0, b0 - 1), Math.min(W, a1 + 1), Math.min(H, b1 + 1), ox, oh, oz, f.bias || 0, ux, uh, uz, f.top === undefined ? 1e9 : f.top, vx, vh, vz, L, r[0], r[1], r[2], r[3], f.rep ? ul * (f.su || 1) : r[2], f.rep ? vl * (f.sv || 1) : r[3], (f.rep ? 1 : 0) | (f.two ? 2 : 0) | (f.tall ? 4 : 0) | (f.tri ? 8 : 0) | (f.peek !== 0 ? 16 : 0) | (f.map ? 32 : 0) | (f.ao && !f.dim && !f.thing ? f.ao * 64 : 0) | (f.hue || 0) << 8, f.dim ? 1 : f.thing ? 2 : 0);
    }
    c.RM = RM; const bind = (u, k_, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(k_, t); }; bind(0, gl.TEXTURE_2D_ARRAY, tx.sheet); bind(1, gl.TEXTURE_2D, tx.land); const roll = tx.was ? clamp((s.now - rollAt) / .7, 0, 1) : 1; bind(5, gl.TEXTURE_2D, tx.was || tx.land); bind(4, gl.TEXTURE_2D, tx.lut); bind(2, gl.TEXTURE_2D, null); bind(3, gl.TEXTURE_2D, null);
    gl.viewport(0, 0, W * F, H * F); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); many('shade', c, s, shade);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.g); bind(2, gl.TEXTURE_2D, tx.dark); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS);
    use('ground', c, s, p => { gl.uniform1i(p.u('land'), 1); gl.uniform1i(p.u('was'), 5); gl.uniform1f(p.u('roll'), roll); gl.uniform1i(p.u('dark'), 2); gl.uniform4iv(p.u('tex[0]'), M.tex.flatMap(n => R[n].slice(0, 4))); gl.uniform4f(p.u('rugat'), s.rug?.x || 0, s.rug?.z || 0, s.rug?.t ? 1 : 0, 0); for (const [a, n] of [['hill', 'air-hill'], ['blue', 'air-blue'], ['floor_', 'floor'], ['rug_', s.rug?.n || 'rug']]) gl.uniform4iv(p.u(a), R[n].slice(0, 4)); gl.uniform4iv(p.u('lay[0]'), ['near', 'far', 'high'].flatMap(n => R['air-' + n].slice(0, 4))); gl.uniform4fv(p.u('air'), s.air || E.airs(c)); gl.uniform3f(p.u('low'), Make.AIR.near, Make.AIR.far, Make.AIR.high); gl.uniform4f(p.u('area'), M.x, M.z, M.cell, c.yaw); }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthFunc(gl.LESS); many('face', c, s, face); many('solid', c, s, solid); if (vox.length) { blocks(); many('vox', c, s, vox.sort((a, b) => a[0] - b[0]).flatMap(a => a[1])); } gl.depthFunc(gl.LEQUAL); many('card', c, s, card); many('flat', c, s, flat);
    const S = s.things.filter(t => t.star).map(t => at(t.x, t.z)).filter(Boolean), n = S.length || 1, sx = S.reduce((a, p) => a + p.x, 0) / n, sy = S.reduce((a, p) => a + p.y, 0) / n, spread = S.length > 1 ? Math.min(60, Math.abs(S[0].x - S[1].x)) / 2 : 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); bind(3, gl.TEXTURE_2D, tx.G);
    use('light', c, s, p => { gl.uniform1i(p.u('G'), 3); gl.uniform1i(p.u('lut'), 4); gl.uniform4f(p.u('glow'), sx, sy, S.length ? (34 + spread) * Z : 0, (34 + spread * .4) * k * 1.25 * Z); gl.uniform4f(p.u('haze'), (s.near ?? 14) / Math.min(1, Z) + above * 1e4, (s.deep ?? 90) / Math.min(1, Z), s.level ?? -1, s.tone ? 1 : 0); gl.uniform1f(p.u('yard'), s.yard ? 1 / Math.min(1, Z) : 0); gl.uniform2f(p.u('size'), lut.N, star ? star[0].s : 1); }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => { P = {}; tx = {}; fb = {}; setup(); lost = false; api.back && api.back(); });
  const api = { draw, get lost() { return lost; }, get F() { return F; }, forget(from) { for (const k of done) { const r = E.R[k.slice(0, -1)]; if (!r || r[1] >= from) done.delete(k); } }, size(e, f) { const same = e.T.length === E.T.length && e.pics === E.pics, was = e.W === W && e.H === H && f === F; E = e; W = e.W; H = e.H; F = f; if (lost) return; if (!same) load(); if (!was) sized(); } };
  try { setup(); const e = gl.getError(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.g); if (e || gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('gl ' + e); } catch (x) { console.warn('Fine: ' + x.message); api.bad = x.message; } return api;
}
