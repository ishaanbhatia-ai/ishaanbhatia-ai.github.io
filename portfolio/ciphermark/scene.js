(()=>{const root=document.documentElement,film=document.getElementById('film'),cv=document.getElementById('c'),caps=[...document.querySelectorAll('.cap')],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const still=()=>root.classList.add('still');if(reduce)return still();
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!/frame|soft/.test(location.hash)});if(!gl)return still();
const hdr=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
const IF=hdr?gl.RGBA16F:gl.RGBA8,TY=hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const BV=`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 i;layout(location=3)in float k;
uniform mat4 vp;uniform float flat_,flip,scan,idle,seal;out vec3 w,N,l;flat out vec4 I;flat out float K,hh;out float mk,sl;
void main(){float h=mix(i.z,.16,flat_);K=k;I=i;float x=i.x;
mk=step(.5,k)*max(smoothstep(0.,1.1,scan-x),idle>-90.&&idle>x?exp(-(idle-x)*.045):0.);
sl=smoothstep(0.,1.3,seal-length(i.xy-vec2(2.,-1.)));
h+=mk*(1.-sl)*.22*(1.-flat_);hh=h;
l=vec3(p.x*.88,p.y*h,p.z*.88);w=vec3(i.x+l.x,l.y*flip,i.y+l.z);N=vec3(n.x,n.y*flip,n.z);gl_Position=vp*vec4(w,1.);}`;
const BF=`in vec3 w,N,l;flat in vec4 I;flat in float K,hh;in float mk,sl;uniform vec3 eye;uniform float scan,seal,flat_,flip,t,idle;out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float box(vec3 r,vec3 d,vec2 s){float a=dot(r,normalize(d));vec3 u=normalize(cross(d,vec3(0,1,.01))),v=cross(u,normalize(d));return a<0.?0.:smoothstep(s.x,s.x*.6,abs(dot(r,u)))*smoothstep(s.y,s.y*.6,abs(dot(r,v)));}
void main(){vec3 n=N,V=normalize(eye-w);float e=.045;vec3 q=vec3(l.x/.44,(l.y-hh*.5)/(hh*.5),l.z/.44),d=vec3(.44-abs(l.x),hh-l.y,.44-abs(l.z));
vec3 b=vec3(sign(l.x)*smoothstep(e,0.,d.x),flip*smoothstep(e,0.,d.y),sign(l.z)*smoothstep(e,0.,d.z));n=normalize(N+b*.9*(1.-abs(N)));
vec3 r=reflect(-V,n);float f=.045+.955*pow(1.-max(dot(n,V),0.),5.);
vec3 base=mix(vec3(.018,.022,.028),vec3(.040,.046,.056),I.w);
vec3 L=normalize(vec3(-.5,.75,-.55)),H=normalize(L+V);float dif=max(dot(n,L),0.);
vec3 c=base*(.45+dif*2.6)+vec3(.62,.74,.9)*(box(r,vec3(-.6,.5,-1.),vec2(.7,.16))*1.5+box(r,vec3(1.,.55,-.2),vec2(.22,.6))*1.1)*(f+.07)+vec3(.7,.8,1.)*pow(max(dot(n,H),0.),90.)*.35;
c*=mix(.35,1.,smoothstep(0.,.7,l.y));
float top=step(.5,abs(N.y));vec2 u=l.xz/.88+.5;float px=fwidth(u.x)*1.2+.004;
vec2 g=vec2(u.x*7.,u.y*6.);float ry=fract(g.y),rid=floor(g.y),len=.45+.55*h1(vec2(rid,I.w*91.));
float cut=.3+.3*h1(vec2(rid,I.w*57.)),pz=fwidth(g.y)+.02;float word=smoothstep(.018,.03,abs(u.x-cut));float txt=smoothstep(-pz,pz,ry-.32)*smoothstep(-pz,pz,.68-ry)*word*step(.13,u.x)*step(u.x,.13+.74*len)*step(.1,u.y)*step(u.y,.92)*top;
float R=length(u-.5),an=atan(u.y-.5,u.x-.5),ring=smoothstep(px,-px,abs(R-.27)-.05)*(1.-smoothstep(.52,.44,abs(an+.75)))*top,dot_=smoothstep(px,-px,R-.095)*top;
vec3 eb=abs(b)*(1.-abs(N));float edge=max(eb.x,max(eb.y,eb.z));edge*=mix(1.,smoothstep(hh-1.6,hh,l.y),1.-top);
vec3 red=vec3(1.,.085,.03),teal=vec3(.012,.50,.37);
float m=mk*(1.-sl),s=step(.5,K)*sl;
float side=(1.-top)*smoothstep(hh-1.,hh,l.y);
c+=vec3(.5,.55,.6)*txt*.05*(1.-sl);
c+=red*m*(top*.2+side*side*.42+edge*1.5)+vec3(1.,.36,.16)*m*txt*2.;
c=mix(c,c*.45,s*top);c+=teal*s*(ring*2.4+top*.07+side*side*.3+edge*1.4)+red*s*dot_*1.3;
float bs=exp(-abs(w.x-scan)*3.2)*step(scan,20.)*step(-20.,scan),bi=exp(-abs(w.x-idle)*3.2);
c+=vec3(.75,.9,1.)*(bs*.9+bi*.8)*(.2+edge*1.4+top*.25);
float sd=length(w.xz-vec2(2.,-1.))-seal;c+=vec3(.12,1.,.78)*exp(-abs(sd)*2.4)*step(.05,seal)*step(seal,29.)*(.3+edge*.9);
float dist=length(eye-w);c=mix(c,vec3(.0022,.003,.0042),(1.-exp(-max(dist-9.,0.)*.062))*(1.-flat_));
o=vec4(c,1.);}`;
const QV=`out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}`;
const FV=`uniform mat4 vp;out vec3 w;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;w=vec3(q.x*60.,0.,q.y*60.);gl_Position=vp*vec4(w,1.);}`;
const FF=`in vec3 w;uniform vec3 eye;uniform float scan,idle;out vec4 o;void main(){vec3 V=normalize(eye-w);float f=pow(1.-V.y,3.);float b=exp(-abs(w.x-scan)*2.2)*step(scan,20.)+exp(-abs(w.x-idle)*2.2);b*=smoothstep(20.,17.,abs(w.z))*step(abs(w.x),18.);o=vec4(vec3(.0022,.003,.0042)+vec3(.5,.7,.9)*b*.16,mix(.93,.62,f));}`;
const DF=`in vec2 u;uniform sampler2D a;uniform vec2 d;uniform float th;out vec4 o;void main(){vec3 c=vec3(0);float W=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);vec3 s=texture(a,u+d*float(i)).rgb;if(th>0.)s=max(s-th,0.);c+=s*g;W+=g;}o=vec4(c/W,1.);}`;
const CF=`in vec2 u;uniform sampler2D a,b,b2;uniform float t,as,dk;out vec4 o;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture(a,u).rgb+texture(b,u).rgb*.42+texture(b2,u).rgb*.42;vec2 q=(u-.5)*vec2(min(as,1.5),1.);c*=1.-dot(q,q)*.55;c=pow(ac(c*1.25),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;o=vec4(mix(c,vec3(.0235,.0314,.0431),dk),1.);}`;
let B,F,D,C;try{B=prog(BV,BF);F=prog(FV,FF);D=prog(QV,DF);C=prog(QV,CF)}catch(e){console.error(e);return still()}
const P=[];for(const[n,a,b]of[[[0,1,0],[1,0,0],[0,0,1]],[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,1,0]]])for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])P.push(...[0,1,2].map(k=>{const v=(n[k]+a[k]*x+b[k]*y)*.5;return k===1?v+.5:v}),...n);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},G=34,S=[];for(let x=0;x<G;x++)for(let z=0;z<G;z++){const X=x-(G-1)/2,Z=z-(G-1)/2,h=.28+Math.pow(rnd(),2.4)*1.9+Math.max(0,Math.sin(X*.52+1)*Math.cos(Z*.44))*.75;S.push(X,Z,h,rnd(),rnd()<.3?1:0)}
const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW)};
buf(P);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);buf(S);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,20,0);gl.vertexAttribDivisor(2,1);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,20,16);gl.vertexAttribDivisor(3,1);const ev=gl.createVertexArray();
let W=0,H=0,ms,T=[];const tex=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,IF,w,h,0,gl.RGBA,TY,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
let q=1;const size=()=>{const d=Math.min(devicePixelRatio||1,innerWidth<760?1.6:1.5)*q,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w===W&&h===H||!w)return;W=cv.width=w;H=cv.height=h;T.forEach(x=>{gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)});if(ms){gl.deleteFramebuffer(ms.f);gl.deleteRenderbuffer(ms.c);gl.deleteRenderbuffer(ms.d)}
ms={f:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);gl.bindRenderbuffer(gl.RENDERBUFFER,ms.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,IF,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,ms.c);gl.bindRenderbuffer(gl.RENDERBUFFER,ms.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,ms.d);
T=[tex(w,h),tex(w>>2,h>>2),tex(w>>2,h>>2),tex(w>>4,h>>4),tex(w>>4,h>>4)]};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cam=(e,c,fov,a)=>{const z=nrm(sub(e,c)),x=nrm(crs([0,1,0],z)),y=crs(z,x),f=1/Math.tan(fov/2),n=.1,r=90,v=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1],p=[f/a,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],o=Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=v[i*4+k]*p[k*4+j];return o};
const KF=[[0,[-8,4.4,17],[-1,3.9,0]],[.2,[-12.5,6.4,12.5],[0,.6,0]],[.38,[-7,5.2,8.5],[1,0,-1]],[.5,[-3.2,3.3,6.2],[1.4,.1,-.6]],[.66,[5.5,6.4,10.5],[1.4,-.2,-.8]],[.8,[9,12,13],[0,-.6,0]],[.93,[0,27,2.4],[0,0,0]],[1,[0,24,1.2],[0,0,0]]],ez=x=>x*x*(3-2*x),cl=x=>Math.min(1,Math.max(0,x));
const at=p=>{let i=0;while(i<KF.length-2&&p>KF[i+1][0])i++;const a=KF[i],b=KF[i+1],k=ez(cl((p-a[0])/(b[0]-a[0]))),m=(u,v)=>u.map((x,j)=>x+(v[j]-x)*k);return[m(a[1],b[1]),m(a[2],b[2])]};
let cur=0,last=0,slow=0,n=0,mx=0,my=0,ax=0,ay=0;if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const prgs=()=>{const r=film.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))};
function draw(p,time){size();if(!W)return;const a=W/H,tall=a<1;let[e,c]=at(p);const fl=ez(cl((p-.8)/.13)),dr=1-fl;ax+=(mx-ax)*.05;ay+=(my-ay)*.05;e=[e[0]+(ax*1.6+Math.sin(time*.22)*.35)*dr,e[1]+(-ay*.8)*dr,e[2]];if(tall){const k=1+.22*dr+.0*fl;e=[c[0]+(e[0]-c[0])*k,c[1]+(e[1]-c[1])*k,c[2]+(e[2]-c[2])*k];if(p<.2)c=[c[0],c[1]+1.6*(1-p/.2),c[2]]}
const vp=cam(e,c,(tall?46:36)*Math.PI/180,a),scan=p<.13?-40:-19+cl((p-.15)/.24)*41,ik=1-cl(p/.13),idle=ik>.02?-20+((time*.1+.3)%1)*58:-99,seal=cl((p-.6)/.2)*30;
gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);gl.viewport(0,0,W,H);gl.clearColor(.0022,.003,.0042,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
const set=(o,fp)=>{gl.useProgram(o.p);const u=o.u;gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,e);gl.uniform1f(u.scan,scan);gl.uniform1f(u.idle,idle);if(u.seal)gl.uniform1f(u.seal,seal);if(u.flat_)gl.uniform1f(u.flat_,fl);if(u.flip)gl.uniform1f(u.flip,fp);if(u.t)gl.uniform1f(u.t,time)};
gl.bindVertexArray(vao);if(fl<.9){set(B,-1);gl.drawArraysInstanced(gl.TRIANGLES,0,30,G*G)}
gl.bindVertexArray(ev);set(F,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);
gl.bindVertexArray(vao);set(B,1);gl.drawArraysInstanced(gl.TRIANGLES,0,30,G*G);
gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T[0].f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(ev);
gl.useProgram(D.p);gl.uniform1i(D.u.a,0);gl.activeTexture(gl.TEXTURE0);const bl=(s,d,x,y,th)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(D.u.d,x/d.w,y/d.h);gl.uniform1f(D.u.th,th);gl.drawArrays(gl.TRIANGLES,0,3)};
bl(T[0],T[1],.8,0,.32);bl(T[1],T[2],0,.8,0);bl(T[2],T[3],1,0,0);bl(T[3],T[4],0,1,0);bl(T[4],T[3],1.6,0,0);bl(T[3],T[4],0,1.6,0);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(C.p);[T[0],T[2],T[4]].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t)});gl.uniform1i(C.u.a,0);gl.uniform1i(C.u.b,1);gl.uniform1i(C.u.b2,2);gl.uniform1f(C.u.t,time%9);gl.uniform1f(C.u.as,a);gl.uniform1f(C.u.dk,0);gl.drawArrays(gl.TRIANGLES,0,3);
for(const x of caps){const A=+x.dataset.a,b=+x.dataset.b,o=Math.min(cl((p-A)/.035),cl((b-p)/.035));x.style.opacity=o;x.style.visibility=o>.01?'visible':'hidden';x.style.transform=`translateY(${(p<A+.035?1-cl((p-A)/.035):-(1-cl((b-p)/.035)))*34}px)`}}
window.__draw=draw;if(location.hash==='#frame')return;
const loop=now=>{requestAnimationFrame(loop);const r=film.getBoundingClientRect();if(r.bottom<0||document.hidden){last=now;return}const d=now-last;last=now;cur+=(prgs()-cur)*(1-Math.exp(-Math.min(d,60)/110));draw(cur,now/1000);if(++n>20&&d<400){slow=slow*.95+d*.05;if(slow>30&&q>.5&&n>70){q*=.8;n=0;slow=0}}};requestAnimationFrame(loop);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();still()})})();
