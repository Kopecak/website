
/* sdílený 3D engine: raymarching chromových objektů, tah = otočení, klik = akce, kurzor = růžové světlo */
{
const HEAD=`precision highp float;
uniform vec2 r,m;uniform float t,hov,act,on,sp,lv,cz,br,pa,pw;uniform mat3 R;uniform vec3 tint;
float hsh(float n){return fract(sin(n*12.9898)*43758.5453);}
float cov(vec3 p){if(pa<=0.)return 0.;
 float q=p.x*6.5+.5+.15*sin(p.z*7.),cx=floor(q),fx=fract(q)-.5-(hsh(cx+9.)-.5)*.3;
 float w=.16+hsh(cx+5.)*.24;float wid=sqrt(max(0.,1.-pow(abs(fx)/w,2.)));
 float dl=(.1+pow(hsh(cx+3.),1.6)*.9)*.9*smoothstep(.05,.8,pa)*step(.25,hsh(cx+1.7));
 float h=1.02-pa*1.5+.03*sin(p.x*23.+p.z*9.+t*.8);
 float c=smoothstep(-.015,.015,p.y-(h-dl*wid));
 if(pw>0.){float hw=1.05-pw*2.6-dl*.5*wid;c*=smoothstep(.015,-.015,p.y-hw);}
 return c;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdCap(vec3 p,vec3 a,vec3 b,float ra){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-ra;}
float sdRBox(vec3 p,vec3 b,float rr){vec3 q=abs(p)-b+rr;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-rr;}
float sdCyl(vec3 p,float h,float ra){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(ra,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdEll(vec3 p,vec3 ra){float k0=length(p/ra);float k1=length(p/(ra*ra));return k0*(k0-1.)/k1;}
`;
const TAIL=`
vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 env(vec3 d){vec3 c=vec3(.012,.012,.016);
 c+=vec3(1.)*smoothstep(.35,.7,d.y)*smoothstep(-.6,.2,d.z)*1.7;
 c+=vec3(1.)*smoothstep(.14,.06,abs(d.x-.55))*smoothstep(-.6,.5,d.z)*1.9;
 c+=vec3(1.)*smoothstep(.1,.04,abs(d.x+.62))*smoothstep(-.9,.3,d.y)*1.4;
 c+=vec3(1.)*smoothstep(.12,.05,abs(d.x-.05))*smoothstep(.2,.8,d.z)*smoothstep(-.2,.5,d.y)*.9;
 c+=vec3(.9,.92,1.)*smoothstep(-.2,-.7,d.y)*.35;
 c+=vec3(1.,.1,.55)*smoothstep(.8,.97,dot(d,normalize(vec3(-.75,-.45,.45))))*.75;
 c+=vec3(.25,.5,1.)*smoothstep(.8,.97,dot(d,normalize(vec3(.85,.15,-.45))))*.9;
 return c;}
void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);
 vec3 ro=vec3(0.,0.,cz),rd=normalize(vec3(uv,-1.75));
 vec3 o=R*ro,dd=R*rd;
 vec3 hal=halo(uv);float ha=clamp(max(hal.r,max(hal.g,hal.b)),0.,1.);
 float bs=dot(o,dd),bc=dot(o,o)-br*br,disc=bs*bs-bc;
 if(disc<0.){gl_FragColor=vec4(hal,ha);return;}
 float tt=max(0.,-bs-sqrt(disc));bool hit=false;
 for(int i=0;i<96;i++){float h=map(o+dd*tt);if(h<.001){hit=true;break;}tt+=h*.75;if(tt>cz+br)break;}
 if(!hit){gl_FragColor=vec4(hal,ha);return;}
 vec3 pos=o+dd*tt,n=nrm(pos);
 vec3 nw=n*R,pw=pos*R;
 vec3 rf=reflect(rd,nw);
 float fr=.7+.3*pow(1.-max(dot(-rd,nw),0.),3.);
 vec3 col=env(rf)*fr*tint;
 vec3 L=normalize(vec3(m.x*2.2,m.y*1.8,2.2)-pw);
 float s=max(dot(rf,L),0.);
 col=mix(col,col*vec3(1.,.25,.7)*1.4,pow(s,4.)*.55*hov);
 col+=vec3(1.,.12,.58)*pow(s,30.)*2.4*hov;
 col+=glow(pos);
 float cv=cov(pos);if(cv>0.){vec3 pk=vec3(1.,.07,.5);float dif=max(dot(nw,normalize(vec3(.35,.85,.6))),0.);
  vec3 pc=pk*(.14+.75*dif)+env(rf)*vec3(1.,.55,.8)*.28*fr+vec3(1.,.85,.95)*pow(max(dot(rf,L),0.),48.)*1.2+vec3(1.)*smoothstep(.55,.9,rf.y)*.25;
  col=mix(col,pc,cv);}
 col=col/(1.+col*.35);col=pow(col,vec3(.92));
 gl_FragColor=vec4(col+hal*.3,1.);}`;

/* objekty: map(p) = tvar, glow(p) = vlastní svit, halo(uv) = záře kolem */
const NOHALO='vec3 halo(vec2 uv){return vec3(0.);}\n',NOGLOW='vec3 glow(vec3 p){return vec3(0.);}\n';
const C=[2190,2110],SC=1/1000,P=(x,y)=>`vec3(${((x-C[0])*SC).toFixed(4)},${(-(y-C[1])*SC).toFixed(4)},0.)`;
const seg=[[1390,2757,2720,1427],[2140,2007,2850,2717],[2446,2314,2985,1775]];
const OBJ={
 K:{cz:5.2,br:1.9,tint:[1,1,1],code:NOHALO+NOGLOW+`
  float wob(vec3 p){return sin(p.x*5.+t*1.2)*sin(p.y*5.9-t*.9)*.6+sin(p.x*8.5+p.y*6.6+t*1.7)*.4;}
  float map(vec3 p){float rr=.186;
   float d=sdCap(p,${P(seg[0][0],seg[0][1])},${P(seg[0][2],seg[0][3])},rr);
   d=smin(d,sdCap(p,${P(seg[1][0],seg[1][1])},${P(seg[1][2],seg[1][3])},rr),.09);
   d=smin(d,sdCap(p,${P(seg[2][0],seg[2][1])},${P(seg[2][2],seg[2][3])},rr),.09);
   float sp2=sin(length(p.xy)*14.-t*9.)*act*.03;
   return d+wob(p)*(.009+act*.02)+sp2-cov(p)*.016;}`,
  click:o=>{o.act=1;if(o.ps===0){o.ps=1;splat()}else if(o.ps===1&&o.pa>=1){o.ps=2}},decay:1.4},
 bear:{cz:3.55,br:1.25,tint:[1,.78,.9],code:NOHALO+NOGLOW+`
  float map(vec3 p){float j=sin(act*3.1416);p.y-=j*.32-.04;
   float sq=1.+.18*sin(act*6.2832)*act;p.y*=sq;p.xz/=mix(1.,sq,.5);
   float d=length(p-vec3(0.,.36,0.))-.34;
   d=smin(d,length(p-vec3(.25,.64,0.))-.12,.06);
   d=smin(d,length(p-vec3(-.25,.64,0.))-.12,.06);
   d=smin(d,length(p-vec3(0.,.29,.28))-.12,.05);
   d=smin(d,sdEll(p-vec3(0.,-.24,0.),vec3(.36,.4,.31)),.09);
   d=smin(d,sdCap(p,vec3(.28,-.08,.04),vec3(.45,-.3,.14),.095),.06);
   d=smin(d,sdCap(p,vec3(-.28,-.08,.04),vec3(-.45,-.3,.14),.095),.06);
   d=smin(d,length(p-vec3(.19,-.62,.07))-.14,.06);
   d=smin(d,length(p-vec3(-.19,-.62,.07))-.14,.06);
   return d*.8;}`,
  click:o=>{if(o.act<.15)o.act=1},decay:.85},
 speaker:{cz:3.55,br:1.25,tint:[1,1,1],code:NOHALO+`
  float map(vec3 p){float pu=act*sin(t*42.)*.045;
   float d=sdRBox(p,vec3(.46,.72,.32),.1);
   d=max(d,-(length(p-vec3(0.,-.18,.6+pu))-.36));
   d=max(d,-(length(p-vec3(0.,.42,.44))-.16));
   d=min(d,length(p-vec3(0.,-.18,.25+pu*1.6))-.1);
   d=min(d,length(p-vec3(0.,.42,.29))-.05);
   return d;}
  vec3 glow(vec3 p){float ring=smoothstep(.022,.0,abs(length(p.xy-vec2(0.,-.18))-.29))*step(.3,p.z);
   return vec3(1.,.12,.6)*ring*(.5+2.5*act);}`,
  click:o=>{o.act=1;thump()},decay:1.1},
 bulb:{cz:3.55,br:1.3,tint:[1,1,1],code:`
  float map(vec3 p){p.y+=.05;
   float d=length(p-vec3(0.,.26,0.))-.42;
   d=smin(d,sdCap(p,vec3(0.,-.05,0.),vec3(0.,-.3,0.),.19),.16);
   vec3 q=p-vec3(0.,-.52,0.);
   float sc=sdCyl(q,.17,.185+.014*sin(q.y*70.));
   d=smin(d,sc,.03);
   d=min(d,length(p-vec3(0.,-.74,0.))-.08);
   return d*.85;}
  vec3 glow(vec3 p){return vec3(1.,.22,.62)*on*1.6*smoothstep(-.25,.15,p.y+.05);}
  vec3 halo(vec2 uv){float l=length(uv-vec2(0.,.07));return vec3(1.,.2,.6)*on*.8*exp(-l*4.)*smoothstep(.5,.28,l);}`,
  click:o=>{o.onT=o.onT?0:1}},
 gear:{cz:3.55,br:1.15,tint:[.92,.96,1.05],code:NOHALO+NOGLOW+`
  float map(vec3 p){float c=cos(sp),s=sin(sp);p.xy=mat2(c,-s,s,c)*p.xy;
   float a=atan(p.y,p.x),rad=length(p.xy);
   float a2=mod(a+.31416,.62832)-.31416;vec2 q=rad*vec2(cos(a2),sin(a2));
   vec2 tb=abs(q-vec2(.6,0.))-vec2(.1,.075);float tooth=length(max(tb,0.))+min(max(tb.x,tb.y),0.)-.02;
   float d2=min(rad-.56,tooth);
   d2=max(d2,-(rad-.16));
   float a3=mod(a+.5236,1.0472)-.5236;vec2 q3=rad*vec2(cos(a3),sin(a3));
   d2=max(d2,-(length(q3-vec2(.36,0.))-.1));
   vec2 w=vec2(d2,abs(p.z)-.1);
   return (min(max(w.x,w.y),0.)+length(max(w,0.))-.03)*.9;}`,
  click:o=>{o.vs+=9}},
 vase:{cz:3.55,br:1.25,tint:[1,1,1],code:NOHALO+`
  float pr(float y){return .3+.13*sin(y*2.4+.7)+.05*sin(y*5.3);}
  float map(vec3 p){p.y+=.12;float top=-.78+1.56*lv;
   float y=clamp(p.y,-.78,.78);
   float d=length(p.xz)-pr(y)-.0035*sin(p.y*95.);
   d=max(d,abs(p.y)-.78);d=max(d,-(length(p.xz)-pr(y)+.05));
   d=max(d,p.y-top);
   float a=t*2.6;vec3 nz=vec3(cos(a)*pr(top),top+.06,sin(a)*pr(top));
   float nd=min(sdCap(p,nz+vec3(0.,.05,0.),nz+vec3(0.,.42,0.),.05),length(p-nz-vec3(0.,.02,0.))-.03);
   nd=min(nd,sdRBox(p-nz-vec3(0.,.5,0.),vec3(.13,.08,.13),.03));
   return min(d*.7,nd);}
  vec3 glow(vec3 p){p.y+=.12;float top=-.78+1.56*lv;return vec3(1.,.15,.6)*smoothstep(.035,.0,abs(p.y-top))*1.8*step(lv,.995);}`,
  click:o=>{o.lv=0}}
};

let AC=null;
function splat(){try{AC=AC||(()=>{throw 0})();const n=AC.currentTime,len=1.2,buf=AC.createBuffer(1,AC.sampleRate*len,AC.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/ch.length,3);
 const s=AC.createBufferSource();s.buffer=buf;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(2400,n);f.frequency.exponentialRampToValueAtTime(300,n+1);const g=AC.createGain();g.gain.value=.35;s.connect(f).connect(g).connect(AC.destination);s.start(n)}catch(e){}}
function thump(){try{AC=AC||(()=>{throw 0})();const n=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
 o.type='sine';o.frequency.setValueAtTime(70,n);o.frequency.exponentialRampToValueAtTime(32,n+.45);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.7,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+.55);
 o.connect(g).connect(AC.destination);o.start(n);o.stop(n+.6)}catch(e){}}

const still=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(hover:none)').matches;
const rot=(ax,ay,az)=>{const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);
 return new Float32Array([cy*cz,cy*sz,-sy,sx*sy*cz-cx*sz,sx*sy*sz+cx*cz,sx*cy,cx*sy*cz+sx*sz,cx*sy*sz-sx*cz,cx*cy])};

function mount(host,kind,opt={}){
 const def=OBJ[kind],cv=document.createElement('canvas');host.prepend(cv);let alive=true;
 const gl=cv.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:!!opt.preserve});if(!gl){cv.remove();return false}
 const sh=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(kind,gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,HEAD+def.code+TAIL));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;
 gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const U={};['r','m','t','hov','act','on','sp','lv','cz','br','R','tint','pa','pw'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
 gl.uniform1f(U.cz,opt.cz||def.cz);gl.uniform1f(U.br,def.br);gl.uniform3fv(U.tint,def.tint);
 const maxDpr=opt.dpr||(touch?1.25:1.6);
 const size=()=>{const d=Math.min(devicePixelRatio||1,maxDpr);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);gl.viewport(0,0,cv.width,cv.height)};
 const ro=new ResizeObserver(size);ro.observe(cv);size();
 const o={yaw:opt.yaw||0,pitch:opt.pitch||0,vy:0,vp:0,act:0,on:0,onT:0,sp:0,vs:.4,lv:opt.lv||0,pa:0,pw:0,ps:0,mx:0,my:0,tx:0,ty:0,hv:0,over:false,last:-1e9,drag:null,vis:true};
 const rel=e=>{const q=host.getBoundingClientRect();return[((e.clientX-q.left)/q.width-.5)*2,-((e.clientY-q.top)/q.height-.5)*2]};
 const onMove=e=>{const[x,y]=rel(e);o.tx=Math.max(-1.5,Math.min(1.5,x));o.ty=Math.max(-1.5,Math.min(1.5,y));o.last=performance.now();o.over=true;
  if(o.drag&&e.pointerId===o.drag.id){const dx=e.clientX-o.drag.x,dy=e.clientY-o.drag.y;o.drag.x=e.clientX;o.drag.y=e.clientY;o.drag.moved+=Math.abs(dx)+Math.abs(dy);o.vy=dx*.012;o.vp=dy*.008;o.yaw+=o.vy;o.pitch=Math.max(-1,Math.min(1,o.pitch+o.vp))}};
 const moveTarget=opt.track?window:cv;moveTarget.addEventListener('pointermove',onMove,{passive:true});
 if(!opt.track)cv.addEventListener('pointerleave',()=>{o.over=false});
 cv.addEventListener('pointerdown',e=>{o.drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 const up=e=>{if(!o.drag)return;if(o.drag.moved<6)def.click(o);o.drag=null};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{o.drag=null});
 let prev=performance.now();const t0=prev;
 const frame=now=>{if(!alive)return;const dt=Math.min(.05,(now-prev)/1000);prev=now;const sec=(now-t0)/1000;
  const idle=now-o.last>2500;
  if(!o.drag){o.yaw+=o.vy;o.pitch=Math.max(-1,Math.min(1,o.pitch+o.vp));o.vy*=.94;o.vp*=.9;
   if(Math.abs(o.vy)<.002&&!still)o.yaw+=(opt.spin??.12)*dt;}
  let gx=o.tx,gy=o.ty;if(idle||(!opt.track&&!o.over)){gx=Math.sin(sec*.33)*.8;gy=Math.sin(sec*.47)*.45}
  o.mx+=(gx-o.mx)*.06;o.my+=(gy-o.my)*.06;
  o.hv+=(((opt.track||o.over)&&!idle?1:.55)-o.hv)*.05;
  if(def.decay)o.act=Math.max(0,o.act-dt/def.decay);
  o.on+=(o.onT-o.on)*.12;
  if(o.ps===1)o.pa=Math.min(1,o.pa+dt/2.6);if(o.ps===2){o.pw+=dt/2.2;if(o.pw>=1){o.pa=o.pw=0;o.ps=0}}
  gl.uniform1f(U.pa,o.pa*o.pa*(3-2*o.pa));gl.uniform1f(U.pw,o.pw);
  o.sp+=o.vs*dt;o.vs+=(.4-o.vs)*Math.min(1,dt*.8);
  o.lv=Math.min(1,o.lv+dt/7);if(o.lv>=1&&kind==='vase'&&now-(o.done||0)>3500){o.done=now}
  const tilt=opt.track?[o.mx*.85,-o.my*.55]:[o.mx*.25,-o.my*.18];
  const ay=o.yaw+tilt[0]+(still?0:Math.sin(sec*.37)*.06),ax=o.pitch+tilt[1]+(opt.track?.12:.15);
  gl.uniformMatrix3fv(U.R,false,rot(ax,ay,0));
  gl.uniform2f(U.r,cv.width,cv.height);gl.uniform1f(U.t,still?0.:sec);gl.uniform2f(U.m,o.mx,o.my);gl.uniform1f(U.hov,o.hv);
  gl.uniform1f(U.act,o.act);gl.uniform1f(U.on,o.on);gl.uniform1f(U.sp,o.sp);gl.uniform1f(U.lv,still?1.:o.lv);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  if(o.vis&&!(still&&!o.drag))requestAnimationFrame(frame)};
 const io=new IntersectionObserver(es=>{const was=o.vis;o.vis=es[0].isIntersecting;if(o.vis&&!was)requestAnimationFrame(frame)},{rootMargin:'100px'});io.observe(host);
 requestAnimationFrame(frame);
 if(still)cv.addEventListener('pointerdown',()=>requestAnimationFrame(frame));
 return {cv,destroy(){cv.style.display='none';cv.remove();alive=false;io.disconnect();ro.disconnect();moveTarget.removeEventListener('pointermove',onMove);setTimeout(()=>{try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(_){}},700)}};
}
window.KMount=mount;
/* snímek ikonky (pro předrenderované náhledy) */
window.KSnap=(kind,yaw=0)=>new Promise(res=>{const h=document.createElement('div');h.className='snaphost';h.style.cssText='position:fixed;left:0;top:0;width:600px;height:600px;z-index:-1';document.body.append(h);
 const c=mount(h,kind,{preserve:true,dpr:1,yaw,pitch:kind==='gear'?.35:0,spin:0,lv:1,cz:OBJ[kind].cz*(kind==='K'?.82:kind==='vase'?1.12:.9)});let n=0;const go=()=>{if(++n<6)return requestAnimationFrame(go);const u=c.cv.toDataURL('image/png');c.destroy();h.remove();res(u)};requestAnimationFrame(go)});
const em=document.getElementById('emblem');
if(em&&mount(em,'K',{track:true,spin:0,yaw:0,pitch:0,cz:matchMedia('(max-width:820px)').matches?4.1:0})){let n=0;const go=()=>{if(++n<24)return requestAnimationFrame(go);em.classList.add('live')};requestAnimationFrame(go)}
const Y={bulb:.2,speaker:-.45,bear:.35,vase:0,gear:.3};document.querySelectorAll('.obj').forEach(h=>mount(h,h.dataset.obj,{yaw:Y[h.dataset.obj]||0,pitch:h.dataset.obj==='gear'?.35:0,spin:h.dataset.obj==='gear'?0:.12}));
/* router: #projekty = vitrína, #projekt-xyz = detail; živé 3D jen tam, kde je vidět */
let det=null,feat=null,hov=null;
const whenMoon=cb=>window.createMoonshot?cb():addEventListener('moonshot-ready',cb,{once:true});
if(document.getElementById('feat-moon'))whenMoon(()=>{feat=window.createMoonshot(document.getElementById('feat-moon'))});
if(document.getElementById('fn-stage')){const st=document.getElementById('fn-stage');let fn=null,vis=false;const kp=()=>window.KPROJ.find(x=>x.s==='krytka');
 const upd=()=>{const home=!location.hash||location.hash==='#'||document.getElementById('funkcni').offsetParent!==null;
  if(vis&&home&&!fn&&window.createModel)fn=mk3d(st,kp(),false);else if((!vis||!home)&&fn){fn.destroy&&fn.destroy();fn=null}};
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;upd()},{rootMargin:'120px'}).observe(st);addEventListener('hashchange',()=>setTimeout(upd,50));whenMoon(()=>setTimeout(upd,0))}
const mk3d=(st,p,mini)=>{if(p.img||p.photo)return null;if(p.ic==='moonshot')return window.createMoonshot?window.createMoonshot(st,mini?{mini:true}:{mats:document.getElementById('mats')}):null;
 if(p.src||p.anim)return window.createModel?window.createModel(st,{src:p.src,mat:p.mat,anim:p.anim,seg:p.seg,cam:p.cam,off:p.off,censor:p.censor,fire:p.fire,swap:p.swap,split:p.split,mini,yaw:p.yaw??-.5,pitch:p.pitch}):null;
 return mount(st,p.ic,mini?{spin:.6,yaw:.3,pitch:p.ic==='gear'?.35:0}:{track:true,spin:.15,yaw:.3,cz:OBJ[p.ic].cz*(p.ic==='K'?.95:1.12)})||null};
const route=()=>{const h=(document.body.dataset.page||location.hash.slice(1));
 if(det){det.destroy();det=null}
 document.body.classList.remove('v-proj','v-det','v-col');
 for(const id of['nav-work','nav-sochy','nav-masky','nav-svetlo'])document.getElementById(id).removeAttribute('aria-current');
 const top=()=>{};
 if(h==='projekty'||h==='prace'){document.body.classList.add('v-proj');document.getElementById('nav-work').setAttribute('aria-current','page');top();return}
 if(window.KCOL[h]){window.renderCol(h);document.body.classList.add('v-col');document.getElementById('nav-'+h)?.setAttribute('aria-current','page');top();
  const p=window.KPROJ.find(x=>x.s===window.KCOL[h].hero);{const hs=document.querySelector('#cstage .hint');if(hs&&window.hintFor)hs.textContent=window.hintFor(p)}whenMoon(()=>{if((document.body.dataset.page||location.hash.slice(1))===h)det=mk3d(document.getElementById('cstage'),p,false)});return}
 if(h.startsWith('projekt-')){const p=window.KPROJ.find(x=>!x.soon&&'projekt-'+x.s===h);
  if(p){window.renderDet(p);document.body.classList.add('v-det');document.getElementById('nav-work').setAttribute('aria-current','page');top();
   if(!p.photo&&!p.img){const st=document.getElementById('dstage');
    if(p.ic&&p.ic!=='moonshot')det=mk3d(st,p,false);else whenMoon(()=>{if((document.body.dataset.page||location.hash.slice(1))===h)det=mk3d(st,p,false)})}
   return}}
 const el=h&&document.getElementById(h);if(el)requestAnimationFrame(()=>el.scrollIntoView())};
route();
/* vitrína a podsekce: pod kurzorem ikonka ožije */
if(!touch){const off=()=>{if(hov){hov.c&&hov.c.destroy();hov.t.classList.remove('live');hov=null}};
 document.addEventListener('pointerover',e=>{const t=e.target.closest('.tile[data-s]');if(!t){if(hov&&!e.target.closest('.tile'))off();return}if(hov?.t===t)return;off();
  const p=window.KPROJ.find(x=>x.s===t.dataset.s);const c=mk3d(t.querySelector('.ic'),p,true);hov={t,c};if(c)Promise.resolve(c.ready).then(()=>{if(hov&&hov.c===c)t.classList.add('live')}).catch(()=>{})});}
}
