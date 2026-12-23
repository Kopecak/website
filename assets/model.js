
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
const b64=s=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer};
let _gl=null;const gltfL=()=>{if(!_gl){const dl=new DRACOLoader();dl.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');_gl=new GLTFLoader();_gl.setDRACOLoader(dl)}return _gl};
const loadGlb=src=>fetch('/'+src).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>new Promise((res,rej)=>gltfL().parse(b64(d.glb),'',gt=>{const out=[];gt.scene.updateMatrixWorld(true);gt.scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.getAttribute('normal'))g.deleteAttribute('normal');{const u=g.getAttribute('uv');if(u){for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));u.needsUpdate=true}}
 const c=g.getAttribute('color');if(c&&c.itemSize===4){const a=new Float32Array(c.count*3);for(let i=0;i<c.count;i++){a[i*3]=c.getX(i);a[i*3+1]=c.getY(i);a[i*3+2]=c.getZ(i)}g.setAttribute('color',new THREE.BufferAttribute(a,3))}
 g.computeVertexNormals();g.computeBoundingBox();out.push({name:o.name||(o.parent&&o.parent.name)||'part',g})});res(out)},rej)));
let geoP=null;
const geos=()=>geoP||(geoP=loadGlb('mg/moonshot.json').then(L=>L.map(({name,g})=>{const m={name};
 const c=new THREE.Vector3();if(/rocket/i.test(m.name)){g.computeBoundingBox();g.boundingBox.getCenter(c);g.translate(-c.x,-c.y,-c.z)}return{name:m.name,g,c}})));
const M={gold:{color:'#e2a83f',roughness:.17,plate:.48},rose:{color:'#e09a85',roughness:.18,plate:.48},brass:{color:'#c49f4f',roughness:.34,plate:.55},chrome:{color:'#f4f6fb',roughness:.05,plate:.12}};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.createMoonshot=(host,opt={})=>{
 let alive=true;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!opt.preserve});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,opt.mini?1.5:2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
 const cv=renderer.domElement;cv.classList.add('gl');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.style.visibility='hidden'});renderer.setClearColor(0x000000,0);host.prepend(cv);let shown=0;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.1,50);
 const pm=new THREE.PMREMGenerator(renderer);const envT=pm.fromScene(new RoomEnvironment(),.035).texture;scene.environment=envT;pm.dispose();
 scene.add(new THREE.HemisphereLight(0xffffff,0x221a2a,.35));
 const key=new THREE.DirectionalLight(0xfff1dc,2.2);key.position.set(2.5,4,3);scene.add(key);
 const rim=new THREE.DirectionalLight(0x9fc8ff,1.2);rim.position.set(-3,2.5,-2.5);scene.add(rim);
 const cur=new THREE.PointLight(0xffd9a0,6,8,1.6);scene.add(cur);
 const sc=document.createElement('canvas');sc.width=sc.height=256;const sx=sc.getContext('2d');const gr=sx.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=gr;sx.fillRect(0,0,256,256);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.002;scene.add(shadow);
 const metal=new THREE.MeshPhysicalMaterial({metalness:1,envMapIntensity:1.25}),plateM=new THREE.MeshPhysicalMaterial({metalness:1,envMapIntensity:.75});
 const cloudM=new THREE.MeshPhysicalMaterial({color:'#f2f1ee',roughness:.5,clearcoat:.35,clearcoatRoughness:.35,sheen:.4,sheenColor:new THREE.Color('#ffffff')});
 const setMat=k=>{const m=M[k];metal.color.set(m.color);metal.roughness=m.roughness;plateM.color.set(m.color);plateM.roughness=m.plate;if(opt.mats)opt.mats.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===k))};
 setMat('brass');
 const onMat=e=>{const b=e.target.closest('button');if(b)setMat(b.dataset.m)};if(opt.mats)opt.mats.addEventListener('click',onMat);
 const grp=new THREE.Group();scene.add(grp);let rocket=null;const home=new THREE.Vector3();
 const PUFF=70,puffs=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,10,8),new THREE.MeshStandardMaterial({color:'#f3f2ee',roughness:.7,transparent:true,opacity:.9}),PUFF);
 puffs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);grp.add(puffs);
 const pData=Array.from({length:PUFF},()=>({p:new THREE.Vector3(),age:9,life:1}));let pIdx=0;
 const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpS=new THREE.Vector3();
 for(let i=0;i<PUFF;i++){tmpM.makeScale(0,0,0);puffs.setMatrixAt(i,tmpM)}
 const ready=geos().then(list=>{if(!alive)return;for(const m of list){const mat=/rocket/i.test(m.name)?metal:/plate/i.test(m.name)?plateM:cloudM;const mesh=new THREE.Mesh(m.g,mat);
  if(mat===metal){mesh.position.copy(m.c);home.copy(m.c);rocket=mesh}grp.add(mesh)}}).catch(e=>console.error(e));
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);ro.observe(host);size();
 let yaw=opt.yaw??-.45,pitch=0,vy=0,vp=0,drag=null,fly=-1,last=-1e9,mx=0,my=0,zoom=0,curve=null,vis=true;
 const onDown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}};
 const onMove=e=>{const r=host.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*2;my=-((e.clientY-r.top)/r.height-.5)*2;last=performance.now();
  if(drag&&e.pointerId===drag.id){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);vy=dx*.01;vp=dy*.004;yaw+=vy;pitch=Math.max(-.35,Math.min(.45,pitch+vp))}};
 const onUp=e=>{if(drag&&drag.moved<6&&fly<0&&!opt.mini){fly=0;e.preventDefault()}drag=null};
 cv.addEventListener('pointerdown',onDown);addEventListener('pointermove',onMove,{passive:true});cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',()=>{drag=null});
 const clock=new THREE.Clock(),UP=new THREE.Vector3(0,1,0),T=7.5;
 const sstep=x=>x*x*x*(x*(x*6-15)+10);
 const loop=()=>{if(!alive)return;const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
  if(!drag){yaw+=vy;pitch=Math.max(-.35,Math.min(.45,pitch+vp));vy*=.94;vp*=.9;if(Math.abs(vy)<.002&&!still&&fly<0)yaw+=(opt.mini?.6:.18)*dt}
  grp.rotation.y=yaw;grp.rotation.x=pitch*.6;
  if(!curve&&rocket){const H=home,Pt=[H.clone(),H.clone().add(new THREE.Vector3(0,.22,0)),H.clone().add(new THREE.Vector3(0,.5,0))];
   for(let i=1;i<=24;i++){const th=i/24*Math.PI*2;Pt.push(H.clone().add(new THREE.Vector3(Math.sin(th)*1.08,.72+.1*Math.sin(th*2),Math.sin(th)*Math.cos(th)*1.35)))}
   Pt.push(H.clone().add(new THREE.Vector3(0,.5,0)),H.clone().add(new THREE.Vector3(0,.2,0)),H.clone().add(new THREE.Vector3(0,.04,0)),H.clone());
   curve=new THREE.CatmullRomCurve3(Pt,false,'centripetal')}
  if(rocket){
   if(fly>=0){fly+=dt/T;const u=Math.min(fly,1),sP=sstep(u);
    const pos=curve.getPointAt(sP),tg=curve.getTangentAt(Math.min(sP,.999)).normalize();
    const sh=u<.06?Math.sin(t*55)*.004*(1-u/.06):0;rocket.position.copy(pos).add(new THREE.Vector3(sh,0,sh*.6));
    const tq=new THREE.Quaternion().setFromUnitVectors(UP,tg);const tg2=curve.getTangentAt(Math.min(sP+.01,.999)).normalize();
    const side=new THREE.Vector3().crossVectors(tg,tg2).dot(UP);tq.multiply(new THREE.Quaternion().setFromAxisAngle(UP,THREE.MathUtils.clamp(side*30,-.7,.7)));
    const down=u>.6?THREE.MathUtils.smoothstep(-tg.y,.05,.45):0;tq.slerp(new THREE.Quaternion(),Math.max(down,THREE.MathUtils.smoothstep(u,.9,.995)));
    rocket.quaternion.slerp(tq,1-Math.exp(-dt*7));
    if(u<.93){const tail=new THREE.Vector3(0,-.36,0).applyQuaternion(rocket.quaternion).add(rocket.position);
     for(let k=0;k<2;k++){const d=pData[pIdx];d.p.copy(tail).add(new THREE.Vector3((Math.random()-.5)*.035,(Math.random()-.5)*.035,(Math.random()-.5)*.035));d.age=0;d.life=.9+Math.random()*.6;pIdx=(pIdx+1)%PUFF}}
    zoom+=((u<.95?1:0)-zoom)*(1-Math.exp(-dt*2.2));if(fly>=1){fly=-1;rocket.position.copy(home)}
   }else{zoom+=(0-zoom)*(1-Math.exp(-dt*2.2));rocket.quaternion.slerp(new THREE.Quaternion(),1-Math.exp(-dt*6))}
   for(let i=0;i<PUFF;i++){const d=pData[i];d.age+=dt;const a=d.age/d.life;
    if(a>=1){tmpM.makeScale(0,0,0)}else{d.p.y+=dt*.05;const s2=(.5+a*1.6)*(1-a*a);tmpM.compose(d.p,tmpQ,tmpS.set(s2,s2,s2))}puffs.setMatrixAt(i,tmpM)}
   puffs.instanceMatrix.needsUpdate=true}
  const zb=opt.mini?.25:0;
  cam.position.set(0,1.05+zoom*.6,5.6+zb+zoom*2.1);cam.lookAt(0,.98+zoom*.5,0);
  const idle=performance.now()-last>2500;cur.position.set((idle?Math.sin(t*.5):mx)*2.4,1+(idle?.4:my)*1.4,2.6);
  renderer.render(scene,cam);if(!shown){shown=1;requestAnimationFrame(()=>requestAnimationFrame(()=>cv.classList.add('on')))}if(vis&&!(still&&fly<0&&!drag))requestAnimationFrame(loop)};
 const io=new IntersectionObserver(es=>{const was=vis;vis=es[0].isIntersecting;if(vis&&!was)requestAnimationFrame(loop)});io.observe(host);
 requestAnimationFrame(loop);if(still)cv.addEventListener('pointerdown',()=>requestAnimationFrame(loop));
 return {cv,ready,setMat,destroy(){cv.style.display='none';cv.remove();alive=false;io.disconnect();ro.disconnect();removeEventListener('pointermove',onMove);if(opt.mats)opt.mats.removeEventListener('click',onMat);
  setTimeout(()=>{scene.traverse(o=>{if(o.isMesh&&o.geometry&&!/rocket|plate|cloud/.test(o.geometry.uuid))o.material.dispose?.()});envT.dispose();renderer.dispose();renderer.forceContextLoss()},700)}};
};
/* obecný prohlížeč modelu z STL (chrom, tah = otočení, kurzor = světlo) */
const cache={};
const loadMesh=src=>cache[src]||(cache[src]=/^mg\//.test(src)?loadGlb(src):fetch('/'+src).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>d.meshes.map(m=>{const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b64(m.pos)),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b64(m.idx)),1));if(m.col)g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(b64(m.col)),3,true));if(m.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b64(m.uv)),2));g.computeVertexNormals();g.computeBoundingBox();return{name:m.name,g}})));
const MATS={chrome:{color:'#f4f6fb',metalness:1,roughness:.07},gold:{color:'#e2a83f',metalness:1,roughness:.17},
 concrete:{color:'#8f9586',metalness:0,roughness:.95,envMapIntensity:.6,noise:{a:'#6f7567',b:'#aeb3a1',s:9,k:.9}},
 bronze:{color:'#7a4f25',metalness:.85,roughness:.38,noise:{a:'#3f8f78',b:'#9a6a32',s:3.2,k:1,rough:.85,metal:.15}},
 blue:{color:'#1f5fd1',metalness:0,roughness:.35,clearcoat:.6},
 alu:{color:'#dfe3e8',metalness:1,roughness:.38},plaster:{color:'#e6e0d4',metalness:0,roughness:1,envMapIntensity:.55,noise:{a:'#cfc8ba',b:'#f2eee6',s:18,k:.6,rough:1,metal:0}},frost:{color:'#bdbab3',metalness:0,roughness:.38,transmission:.5,thickness:.4,clearcoat:.6,emissive:'#ffc878',emissiveIntensity:0},frost2:{color:'#c9c6bf',metalness:0,roughness:.35,transmission:.5,thickness:.3,clearcoat:.6,emissive:'#ffd9a0',emissiveIntensity:0},dirtyblack:{color:'#262628',metalness:.6,roughness:.45,clearcoat:.3,noise:{a:'#101011',b:'#6b665c',s:5.5,k:.75,rough:.85,metal:.2}},wall:{color:'#2a2b2e',metalness:0,roughness:.9,envMapIntensity:.4,noise:{a:'#18191b',b:'#45474b',s:6,k:.9}},clay:{color:'#b8a48c',metalness:0,roughness:.82,clearcoat:.15},clear:{color:'#ffffff',metalness:0,roughness:.06,transmission:0,transparent:true,opacity:.22,clearcoat:1,depthWrite:false},resin:{color:'#9c9ea3',metalness:0,roughness:.75},cardtex:{color:'#ffffff',metalness:0,roughness:.55,tex:'img/laska-card.jpg'},cardback:{color:'#ffffff',metalness:0,roughness:.55,tex:'img/laska-back.jpg'},silver:{color:'#ffffff',metalness:.9,roughness:.16,envMapIntensity:3.6,clearcoat:1,clearcoatRoughness:.04},plastic:{color:'#7b808a',metalness:0,roughness:.5,clearcoat:.3},
 pla:{color:'#ff7a1a',metalness:0,roughness:.62,layers:true},
 glass:{color:'#f2c07a',metalness:0,roughness:.08,transmission:.95,thickness:1.2,ior:1.5,attenuationColor:'#b0601c',attenuationDistance:1.6,clearcoat:1,clearcoatRoughness:.03,emissive:'#ff8226',emissiveIntensity:0,glow:true},
 rainbow:{color:'#ffffff',metalness:.85,roughness:.12,iridescence:1,iridescenceIOR:1.6,rainbow:true},vcol:{color:'#ffffff',metalness:.1,roughness:.4,clearcoat:.5,vertexColors:true},white:{color:'#f2f1ee',metalness:0,roughness:.45,clearcoat:.4},
 black:{color:'#18181d',metalness:.4,roughness:.3,clearcoat:.8},orange:{color:'#ff5a0a',metalness:0,roughness:.28,clearcoat:1,clearcoatRoughness:.12},
 wax:{color:'#9e0f17',metalness:0,roughness:.38,clearcoat:.55,clearcoatRoughness:.3,sheen:.6,sheenColor:'#ff4a3a'},
 patina:{color:'#8b8566',metalness:.35,roughness:.62},pink:{color:'#ff7fc0',metalness:0,roughness:.3,clearcoat:.8},
 glow:{color:'#d9b98e',metalness:0,roughness:.35,emissive:'#ff9a3c',emissiveIntensity:0},
 glow2:{color:'#f7ecdc',metalness:0,roughness:.25,transparent:true,opacity:.9,emissive:'#ffc27a',emissiveIntensity:0},
 cable:{color:'#e9e4da',metalness:0,roughness:.6},
 mpaint:{color:'#ddd2f0',metalness:.15,roughness:.32,clearcoat:1,clearcoatRoughness:.08},mglass:{color:'#07080c',metalness:.2,roughness:.05,clearcoat:1},rubber:{color:'#121214',metalness:0,roughness:.9},rim:{color:'#2b2d33',metalness:.85,roughness:.3},tail:{color:'#4a0006',metalness:0,roughness:.2,emissive:'#ff0018',emissiveIntensity:1.1},headl:{color:'#f4f8ff',metalness:0,roughness:.1,emissive:'#eaf2ff',emissiveIntensity:2.6},taildark:{color:'#2a0306',metalness:.2,roughness:.15,clearcoat:1,emissive:'#ff1a2a',emissiveIntensity:.35},
 chromefig:{color:'#f4f6fa',metalness:1,roughness:.12,envMapIntensity:2.4},diff:{color:'#77708a',metalness:0,roughness:.45,clearcoat:.3,emissive:'#8a2cff',emissiveIntensity:.4},
 smw:{color:'#f1f0ea',metalness:0,roughness:.4,clearcoat:.5,clearcoatRoughness:.2},smr:{color:'#d8261a',metalness:0,roughness:.35,clearcoat:.5,clearcoatRoughness:.2,emissive:'#5a0600',emissiveIntensity:.35},sma:{color:'#0a0a0b',metalness:0,roughness:.45,clearcoat:.3},
 portal:{color:'#0c0c0f',metalness:.6,roughness:.32,clearcoat:.6,clearcoatRoughness:.25},
 led:{color:'#0b1a30',metalness:0,roughness:.3,emissive:'#25a4ff',emissiveIntensity:2.4},led2:{color:'#0b2a1a',metalness:0,roughness:.3,emissive:'#2bff8a',emissiveIntensity:2.6},
 redbtn:{color:'#d4142a',metalness:0,roughness:.25,clearcoat:1,emissive:'#ff1030',emissiveIntensity:.35},
 torchbody:{color:'#2c1d22',metalness:.15,roughness:.62,clearcoat:.25},
 flame:{color:'#f6d6ea',metalness:0,roughness:.45,clearcoat:.3,emissive:'#ff2bbd',emissiveIntensity:0}};
const mkMat=k=>{const d={...(MATS[k]||MATS.chrome)};const nz=d.noise,rb=d.rainbow;delete d.noise;delete d.rainbow;const tx=d.tex;delete d.tex;const gw=d.glow;delete d.glow;const ly=d.layers;delete d.layers;if(tx){d.map=new THREE.TextureLoader().load(tx);d.map.colorSpace=THREE.SRGBColorSpace;d.map.anisotropy=8}for(const c of['color','emissive','sheenColor'])if(d[c])d[c]=new THREE.Color(d[c]);
 const m=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,envMapIntensity:1.2,...d});
 if(ly){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vLY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLY=position.y;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLY;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.86+.14*smoothstep(.2,.8,abs(fract(vLY*90.)*2.-1.));')}}
 if(gw){m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fz=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);totalEmissiveRadiance*=.15+1.3*pow(fz,2.2);}')}}
 if(rb){m.onBeforeCompile=sh=>{sh.uniforms.uT={value:0};m.userData.sh=sh;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vNP;uniform float uT;vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}')
  .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),hue(vNP.y*.55+vNP.x*.25+uT*.05),.85);')}}
 if(nz){m.onBeforeCompile=sh=>{sh.uniforms.nA={value:new THREE.Color(nz.a)};sh.uniforms.nB={value:new THREE.Color(nz.b)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vNP;uniform vec3 nA,nB;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*vn(p)+.25*vn(p*2.03)+.125*vn(p*4.1)+.0625*vn(p*8.3);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
float nq=fbm(vNP*${nz.s.toFixed(2)});float pt=smoothstep(.42,.62,nq);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(nA,nB,fbm(vNP*${(nz.s*3).toFixed(2)})),pt*${nz.k.toFixed(2)});`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
${nz.rough!==undefined?`roughnessFactor=mix(roughnessFactor,${nz.rough.toFixed(2)},pt);`:'roughnessFactor*=.85+.3*fbm(vNP*30.);'}`)
  .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
${nz.metal!==undefined?`metalnessFactor=mix(metalnessFactor,${nz.metal.toFixed(2)},pt);`:''}`)}}
 return m};
const halo=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);
 g.addColorStop(0,'rgba(255,200,130,.85)');g.addColorStop(.3,'rgba(255,160,90,.3)');g.addColorStop(.7,'rgba(255,120,70,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
 return new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}))};
/* svítící korzet: chromová figurína + korzet se sweetheart výstřihem, kosticemi a svítícím motýlem */
const prof=y=>{const P=[[0,.37],[.12,.41],[.3,.39],[.52,.30],[.72,.33],[.9,.4],[1.04,.39],[1.18,.36],[1.3,.37],[1.38,.3],[1.44,.15],[1.46,.12],[1.62,.115],[1.64,0]];
 for(let i=1;i<P.length;i++)if(y<=P[i][0]){const t=(y-P[i-1][0])/(P[i][0]-P[i-1][0]),k=t*t*(3-2*t);return P[i-1][1]+(P[i][1]-P[i-1][1])*k}return 0};
const bust=(th,y)=>.13*Math.exp(-(((y-.93)/.1)**2))*Math.exp(-(((Math.abs(th)-.42)/.26)**2))*(Math.cos(th)>0?1:0);
const surf=(fy,nu,nv,ex)=>{const pos=[],uv=[],idx=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,th=(u-.5)*Math.PI*2,y=fy(th,v);const r=prof(y)*(1+bust(th,y))+ex;
  pos.push(Math.sin(th)*r,y,Math.cos(th)*r*.74);uv.push(u,v)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();return g};
const topY=th=>{const f=.9+.1*Math.exp(-(((Math.abs(th)-.42)/.27)**2))-.05*Math.exp(-((th/.1)**2));return .84+(f-.84)*THREE.MathUtils.smoothstep(Math.cos(th),-.2,.6)};
const botY=th=>.36-.08*Math.exp(-((th/.4)**2));
const corsetGeos=()=>[{name:'form@chrome',g:surf((th,v)=>v*1.64,96,90,0)},{name:'corset@x',g:surf((th,v)=>botY(th)+(topY(th)-botY(th))*v,160,60,.012)}];
const ledTex=()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,512);
 x.save();x.translate(512,0);x.filter='blur(10px)';x.fillStyle='#fff';
 const lobe=(cx,cy,rx,ry,rot)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,rot,0,Math.PI*2);x.fill()};
 for(const sg of[-1,1]){lobe(sg*70,150,78,95,sg*.5);lobe(sg*62,350,52,88,-sg*.4);lobe(sg*20,250,26,60,0)}
 x.filter='blur(4px)';x.fillStyle='#000';for(const sg of[-1,1]){lobe(sg*72,150,34,44,sg*.5);lobe(sg*60,360,18,30,-sg*.4)}
 x.filter='none';x.fillStyle='rgba(255,255,255,.95)';for(const[p,q]of[[-95,120],[-40,190],[40,190],[95,120],[-70,300],[70,300],[-40,420],[40,420],[0,250]]){x.beginPath();x.arc(p,q,9,0,7);x.fill()}
 x.restore();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const boneTex=()=>{const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');x.fillStyle='#141416';x.fillRect(0,0,1024,64);
 x.fillStyle='#232327';for(let i=0;i<24;i++){x.fillRect(i*1024/24-3,0,6,64)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const CORSET_COLS=['#fff3e0','#18e0c8','#ff2aa8','#ff3a12'];
const hiss=()=>{try{AC2=AC2||(()=>{throw 0})();const n=AC2.currentTime,len=2.6,buf=AC2.createBuffer(1,AC2.sampleRate*len,AC2.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
 const src=AC2.createBufferSource();src.buffer=buf;const f=AC2.createBiquadFilter();f.type='bandpass';f.frequency.value=3200;f.Q.value=.6;const g=AC2.createGain();g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.22,n+.08);g.gain.setValueAtTime(.22,n+1.6);g.gain.exponentialRampToValueAtTime(.0001,n+2.5);src.connect(f).connect(g).connect(AC2.destination);src.start(n)}catch(e){}};
const BLEND=1.6;const pop=()=>{try{AC2=AC2||(()=>{throw 0})();const n=AC2.currentTime,o=AC2.createOscillator(),g=AC2.createGain();o.type='triangle';o.frequency.setValueAtTime(520,n);o.frequency.exponentialRampToValueAtTime(140,n+.12);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.35,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+.15);o.connect(g).connect(AC2.destination);o.start(n);o.stop(n+.2)}catch(e){}};
const drip=()=>{try{AC2=AC2||(()=>{throw 0})();const n=AC2.currentTime;for(let i=0;i<5;i++){const t0=n+i*.28+Math.random()*.1,o=AC2.createOscillator(),g=AC2.createGain();o.type='sine';o.frequency.setValueAtTime(900+Math.random()*500,t0);o.frequency.exponentialRampToValueAtTime(260,t0+.09);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.22,t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+.12);o.connect(g).connect(AC2.destination);o.start(t0);o.stop(t0+.15)}}catch(e){}};
const chatter=()=>{try{AC2=AC2||(()=>{throw 0})();const n=AC2.currentTime;for(let i=0;i<22;i++){const t0=n+i*.105,o=AC2.createOscillator(),g=AC2.createGain();o.type='square';o.frequency.setValueAtTime(1800+(i%2)*500,t0);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.12*(1-i/24),t0+.003);g.gain.exponentialRampToValueAtTime(.0001,t0+.03);o.connect(g).connect(AC2.destination);o.start(t0);o.stop(t0+.04)}}catch(e){}};
const thunder=()=>{try{AC2=AC2||(()=>{throw 0})();const n=AC2.currentTime,len=2.2,buf=AC2.createBuffer(1,AC2.sampleRate*len,AC2.sampleRate),ch=buf.getChannelData(0);let l=0;for(let i=0;i<ch.length;i++){l=l*.985+(Math.random()*2-1)*.15;ch[i]=l*Math.pow(1-i/ch.length,1.6)*(i<800?3:1)}
 const src=AC2.createBufferSource();src.buffer=buf;const f=AC2.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(1400,n);f.frequency.exponentialRampToValueAtTime(140,n+.6);const g=AC2.createGain();g.gain.value=1.1;src.connect(f).connect(g).connect(AC2.destination);src.start(n+.04)}catch(e){}};
let AC2=null;const thump=(f=58)=>{try{AC2=AC2||(()=>{throw 0})();const n=AC2.currentTime,o=AC2.createOscillator(),g=AC2.createGain();o.type='sine';o.frequency.setValueAtTime(f*1.4,n);o.frequency.exponentialRampToValueAtTime(f*.55,n+.35);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.75,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+.4);o.connect(g).connect(AC2.destination);o.start(n);o.stop(n+.45)}catch(e){}};
window.createModel=(host,opt={})=>{
 let alive=true;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!opt.preserve,logarithmicDepthBuffer:opt.anim==="torch"||!!opt.fire});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,opt.mini?1.5:2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
 const cv=renderer.domElement;cv.classList.add('gl');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.style.visibility='hidden'});renderer.setClearColor(0x000000,0);host.prepend(cv);let shown=0;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.05,60);
 const pm=new THREE.PMREMGenerator(renderer);const envT=pm.fromScene(new RoomEnvironment(),.035).texture;scene.environment=envT;pm.dispose();
 scene.add(new THREE.HemisphereLight(0xffffff,0x221a2a,.35));
 const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(2.5,4,3);scene.add(key);
 const rim=new THREE.DirectionalLight(0x9fc8ff,1.3);rim.position.set(-3,2.5,-2.5);scene.add(rim);
 const baseMat=opt.mat||'chrome';
 const pink=new THREE.PointLight(baseMat==='plaster'?0xfff1e0:0xff3aa8,(MATS[baseMat]?.metalness?9:baseMat==='plaster'?1.2:2),9,1.5);scene.add(pink);
 const grp=new THREE.Group();scene.add(grp);const piv=new THREE.Group();grp.add(piv);
 const parts={},mats=[];let ctr=new THREE.Vector3(0,1,0),rad=1.2;
 let swT=-1,shine=-1,sparks=null,cbT=-1,cbC=null,flT=-1,flC=null,segM=0,segT={tubes:1,glass:1},segV={tubes:1,glass:1},camT=-1,camC=null,stT=-1,stC=null,hopT=-1,hopC=null,meltV=0,meltT=0,meltU=null,blT=0,blDir=0,blC={},steamT=-1,puffs=[],pTex=null,bassT=-1,beats=0,scanT=opt.anim==='scan'&&!opt.mini&&!opt.preserve?-.8:-9,scanW=[],cpS=null,cpW=null,cpP=null,laser=null,prn=null,noz=null,lit=opt.anim==='lustr'&&opt.preserve&&!opt.off?1:0,litT=opt.anim==='lustr'&&!opt.off?1:0,warm=null,hal=null,corset=null,ci=0,katT=-1,seal=null,flash=null;
 const ready=(opt.anim==='corset'&&!opt.src?Promise.resolve(corsetGeos()):loadMesh(opt.src)).then(list=>{if(!alive)return;const box=new THREE.Box3();
  for(const{name,g}of list){let mk=(name.split('@')[1])||baseMat;if(mk==='chrome'&&opt.mat&&list.length===1)mk=opt.mat;let mesh;
   if(mk==='mirror'){const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');const gr=x.createLinearGradient(0,0,256,512);gr.addColorStop(0,'#5d6470');gr.addColorStop(.5,'#1d2027');gr.addColorStop(1,'#3b404a');x.fillStyle=gr;x.fillRect(0,0,256,512);
    x.globalAlpha=.5;x.fillStyle='#e9eef7';x.beginPath();x.moveTo(40,0);x.lineTo(110,0);x.lineTo(10,512);x.lineTo(-60,512);x.fill();x.globalAlpha=.25;x.beginPath();x.moveTo(150,0);x.lineTo(175,0);x.lineTo(95,512);x.lineTo(70,512);x.fill();
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide});
    const c2=document.createElement('canvas');c2.width=256;c2.height=16;const x2=c2.getContext('2d');const g2=x2.createLinearGradient(0,0,256,0);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.45,'rgba(255,255,255,0)');g2.addColorStop(.5,'rgba(255,255,255,1)');g2.addColorStop(.55,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(255,255,255,0)');x2.fillStyle=g2;x2.fillRect(0,0,256,16);
    const st=new THREE.CanvasTexture(c2);st.wrapS=THREE.ClampToEdgeWrapping;m.onBeforeCompile=sh=>{sh.uniforms.sweep={value:-1};sh.uniforms.sTex={value:st};m.userData.sh=sh;
     sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float sweep;uniform sampler2D sTex;').replace('#include <map_fragment>','#include <map_fragment>\n#ifdef USE_MAP\nfloat sx=(vMapUv.x*.8+vMapUv.y*.45)-sweep;diffuseColor.rgb+=texture2D(sTex,vec2(clamp(sx*.9+.5,0.,1.),.5)).a*1.4;\n#endif')};
    const pa=g.attributes.position,bb=g.boundingBox;const uv=new Float32Array(pa.count*2);for(let i=0;i<pa.count;i++){uv[i*2]=(pa.getX(i)-bb.min.x)/(bb.max.x-bb.min.x);uv[i*2+1]=(pa.getY(i)-bb.min.y)/(bb.max.y-bb.min.y)}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));mats.push(m);mesh=new THREE.Mesh(g,m);piv.add(mesh);parts[name.split('@')[0]]=mesh;continue}
   let m;if(name.startsWith('corset')&&!opt.src){m=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:boneTex(),roughness:.6,sheen:.5,sheenColor:new THREE.Color('#444'),emissive:new THREE.Color(CORSET_COLS[0]),emissiveMap:ledTex(),emissiveIntensity:1.6,side:THREE.DoubleSide});corset=m}else if(mk==='corset'){m=new THREE.MeshPhysicalMaterial({color:'#e4e1dc',roughness:.6,clearcoat:.2,transmission:0,emissive:new THREE.Color(CORSET_COLS[0]),emissiveIntensity:2.2,vertexColors:!!g.attributes.color,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance*=vColor.rgb;\n#endif').replace('#include <color_fragment>','')};corset=m}else{m=mkMat(mk)}
   mats.push(m);mesh=new THREE.Mesh(g,m);piv.add(mesh);parts[name.split('@')[0]]=mesh;box.union(g.boundingBox)}
  box.getCenter(ctr);piv.position.set(-ctr.x,-ctr.y,-ctr.z);rad=box.getSize(new THREE.Vector3()).length()/2;
  if(opt.anim==='torch'&&parts.flame){const c=parts.flame.geometry.boundingBox.getCenter(new THREE.Vector3());warm=new THREE.PointLight(0xff3cc8,0,rad*3,1.3);warm.position.copy(c);piv.add(warm);hal=halo();hal.material.color.set('#ff4fd0');hal.scale.setScalar(rad*1.5);hal.position.copy(c);piv.add(hal);litT=opt.mini?1:0;if(opt.mini)hal.visible=false;
   for(const k in parts){const mm=parts[k].material;mm.side=THREE.FrontSide;mm.needsUpdate=true}cam.near=.3;cam.updateProjectionMatrix();{parts.flame.geometry=parts.flame.geometry.clone();parts.flame.geometry.computeBoundingBox();const bb=parts.flame.geometry.boundingBox.clone(),fm=parts.flame.material;opt._fb=bb;{const c=bb.getCenter(new THREE.Vector3());parts.flame.geometry.translate(-c.x,0,-c.z);parts.flame.position.x+=c.x;parts.flame.position.z+=c.z}fm.onBeforeCompile=sh=>{sh.uniforms.uT={value:0};sh.uniforms.uL={value:0};fm.userData.sh=sh;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uL;').replace('#include <begin_vertex>',`#include <begin_vertex>
float fh=clamp((position.y-${bb.min.y.toFixed(4)})/${(bb.max.y-bb.min.y).toFixed(4)},0.,1.);fh=fh*fh;

`)}}
   if(false){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,140,230,.7)');gr.addColorStop(1,'rgba(255,40,190,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);opt._ftex=new THREE.CanvasTexture(c);opt._fp=[];for(let i=0;i<70;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:opt._ftex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.visible=false;sp.userData={on:false};piv.add(sp);opt._fp.push(sp)}}}
  if(opt.anim==='portal'&&parts.floor){const bb=parts.floor.geometry.boundingBox,c=bb.getCenter(new THREE.Vector3());warm=new THREE.PointLight(0x2aa8ff,0,rad*3,1.2);warm.position.set(c.x,c.y+rad*.35,c.z+.1);piv.add(warm);hal=halo();hal.material.color.set('#3fb0ff');hal.scale.setScalar(rad*1.6);hal.position.set(c.x,c.y+rad*.3,c.z);piv.add(hal);opt._pf=bb;opt._lp=parts.led?parts.led.geometry.attributes.position.array:null;opt._pc=new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.min.y+rad*.35,0);warm.color.set('#36ff8a');
   if(opt._lp){const L=opt._lp,pts=[];for(let i=0;i<L.length;i+=3)pts.push([L[i],L[i+1]]);pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}const H=lo.slice(0,-1).concat(up.slice(0,-1));opt._hull=H;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of H){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}opt._pc.set((x0+x1)/2,(y0+y1)/2,0);opt._iw=Math.min(x1-x0,y1-y0)}}
  const FM=opt.fire==='dif'?Object.keys(parts).filter(k=>k.startsWith('dif')).map(k=>parts[k]):parts.flame?[parts.flame]:[];
  if(opt.fire&&FM.length){const bb=new THREE.Box3();for(const m of FM)bb.union(m.geometry.boundingBox);const c=bb.getCenter(new THREE.Vector3());
   const U={uT:{value:0},cA:{value:new THREE.Color(.55,.02,.12)},cB:{value:new THREE.Color(1,.18,.45)},cC:{value:new THREE.Color(1,.78,.9)},uZ:{value:0},uK:{value:1}};opt._fu=U;opt._fm=FM;
   if(opt.fire==='dif'){U.cA.value.setRGB(.5,.02,0);U.cB.value.setRGB(1,.14,.04);U.cC.value.setRGB(1,.42,.3)}
   for(const fmesh of FM){const fm=fmesh.material;
   fm.side=THREE.FrontSide;fm.emissive.set('#ffffff');fm.emissiveIntensity=1;fm.color.set('#2a0a14');
   fm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);fm.userData.sh=sh;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vFP;uniform float uT,uZ,uK;uniform vec3 cA,cB,cC;
float fh3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float fn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh3(i),fh3(i+vec3(1,0,0)),f.x),mix(fh3(i+vec3(0,1,0)),fh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh3(i+vec3(0,0,1)),fh3(i+vec3(1,0,1)),f.x),mix(fh3(i+vec3(0,1,1)),fh3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float h=clamp((vFP.y-${bb.min.y.toFixed(4)})/${(bb.max.y-bb.min.y).toFixed(4)},0.,1.);
vec3 q=vFP*14.;q.y-=uT*1.6;float n=fn3(q)*.6+fn3(q*2.1+vec3(0.,-uT*1.1,0.))*.4;
float heat=clamp(1.15-h*.9+(n-.5)*.9,0.,1.2);
vec3 c=mix(cA,cB,smoothstep(.15,.55,heat));c=mix(c,cC,smoothstep(.7,1.1,heat));
float bz=0.;if(uZ>0.){float a=fn3(vec3(vFP.x*40.,vFP.y*6.-uT*9.,vFP.z*40.));bz=smoothstep(.47,.5,a)*(1.-smoothstep(.5,.53,a))*uZ;}
totalEmissiveRadiance=c*(.6+1.6*heat)*uK+vec3(.85,.95,1.)*bz*4.;}`)};fm.needsUpdate=true}
   warm=new THREE.PointLight(opt.fire==='dif'?0x9b3dff:0xff3c8c,opt.fire==='dif'?3:6,rad*3,1.3);warm.position.copy(c);piv.add(warm);
   if(!opt.mini&&opt.fire!=='dif'){hal=halo();hal.material.color.set('#ff3c8c');hal.scale.setScalar(rad*1.3);hal.position.copy(c);hal.material.opacity=.4;piv.add(hal)}}
  if(opt.anim==='lustr'){warm=new THREE.PointLight(0xffc98a,0,rad*4,1.4);warm.position.set(0,0,0);grp.add(warm);hal=halo();hal.scale.setScalar(rad*3.2);grp.add(hal)}
  if(opt.anim==='grillz'){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);const gr=x.createRadialGradient(0,0,0,0,0,40);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(-64,-64,128,128);
   x.fillStyle='#fff';for(const r of[0,Math.PI/2]){x.save();x.rotate(r);x.beginPath();x.moveTo(-62,0);x.quadraticCurveTo(0,-4,62,0);x.quadraticCurveTo(0,4,-62,0);x.fill();x.restore()}
   const sm=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0});sparks=[];
   for(const k of['upper','lower']){const bb=parts[k].geometry.boundingBox;for(let i=0;i<4;i++){const sp=new THREE.Sprite(sm.clone());sp.position.set(THREE.MathUtils.lerp(bb.min.x,bb.max.x,.12+i*.25+Math.random()*.08),THREE.MathUtils.lerp(bb.min.y,bb.max.y,k==='upper'?.25+Math.random()*.25:.55+Math.random()*.25),bb.max.z+.01);sp.scale.setScalar(rad*.16);sp.userData.d=Math.random()*.6;piv.add(sp);sparks.push(sp)}}}
  if(opt.anim==='scan'){renderer.localClippingEnabled=true;cpS=new THREE.Plane(new THREE.Vector3(0,-1,0),1e3);cpW=new THREE.Plane(new THREE.Vector3(0,1,0),-1e3);cpP=new THREE.Plane(new THREE.Vector3(0,-1,0),1e3);
   const O=parts.orig||Object.values(parts)[0],C=parts.copy;if(C)C.material.clippingPlanes=[cpP];
   const wm=new THREE.MeshBasicMaterial({color:0x35e6ff,wireframe:true,transparent:true,opacity:.45,clippingPlanes:[cpW],depthWrite:false});
   const w=new THREE.Mesh(O.geometry,wm);w.position.copy(O.position);piv.add(w);scanW.push(w);
   const lp=(c)=>new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
   laser=lp(0x35e6ff);laser.rotation.x=-Math.PI/2;scene.add(laser);
   if(C){prn=lp(0xff7a1a);prn.rotation.x=-Math.PI/2;scene.add(prn);
    noz=new THREE.Group();const nm=new THREE.MeshPhysicalMaterial({color:'#c9a24a',metalness:1,roughness:.25});const cone=new THREE.Mesh(new THREE.ConeGeometry(.5,1,24),nm);cone.rotation.x=Math.PI;const blk=new THREE.Mesh(new THREE.BoxGeometry(1.6,1,1.6),new THREE.MeshPhysicalMaterial({color:'#222',metalness:.6,roughness:.35}));blk.position.y=1;noz.add(cone,blk);scene.add(noz);noz.visible=false}}
  if(opt.anim==='corset'){warm=new THREE.PointLight(CORSET_COLS[0],4,rad*3,1.5);warm.position.set(0,opt.src?rad*.05:-rad*.05,rad*.7);grp.add(warm);
   if(opt.src){hal=halo();hal.material.color.set('#ffffff');hal.scale.setScalar(rad*1.25);hal.position.set(0,rad*.12,rad*.45);hal.renderOrder=-1;grp.add(hal)}}
  if(opt.anim==='kat'&&parts.sealA){const bb=new THREE.Box3().setFromObject(parts.sealA).union(new THREE.Box3().setFromObject(parts.sealB));
   const c=bb.getCenter(new THREE.Vector3());c.sub(ctr);const sz=bb.getSize(new THREE.Vector3());
   const n=new THREE.Vector3(1,1.4,0).normalize();seal={n,c,s:sz.length()};
   flash=new THREE.Mesh(new THREE.BoxGeometry(seal.s*.7,seal.s*.008,seal.s*.008),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
   flash.position.copy(c).add(new THREE.Vector3(ctr.x,ctr.y,ctr.z+sz.z));flash.rotation.z=Math.atan2(-n.x,n.y);piv.add(flash)}
 }).catch(e=>console.error(e));
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);ro.observe(host);size();
 let yaw=opt.yaw??-.5,pitch=opt.pitch??.12,vy=0,vp=0,drag=null,last=-1e9,mx=0,my=0,vis=true,bump=0;
 const ZM=opt.fire===1&&!opt.mini;let zf=1,zt=1,pd0=0,z0=1;const ptr=new Map();
 if(ZM){cv.style.touchAction='pan-y';cv.addEventListener('wheel',e=>{e.preventDefault();zt=Math.min(2.5,Math.max(.75,zt*Math.exp(-e.deltaY*.0015)))},{passive:false});
  cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2&&pd0){const[a,b]=[...ptr.values()];zt=Math.min(2.5,Math.max(.75,z0*Math.hypot(a[0]-b[0],a[1]-b[1])/pd0))}});
  const pu=e=>{ptr.delete(e.pointerId);if(ptr.size<2)pd0=0};cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
  cv.addEventListener('dblclick',()=>{zt=1;opt._fc=((opt._fc||0)+1)%3})}
 const click=()=>{if(opt.mini)return;
  if(opt.swap){opt._sw=(opt._sw||0)^1;swT=performance.now();bump=1;return}
  if(opt.split){opt._open=(opt._open||0)^1;opt._spT=performance.now();return}
  if(opt.anim==='lustr'){if(opt.seg){segM=(segM+1)%4;const T=[[1,1],[1,0],[0,1],[0,0]][segM];segT.tubes=T[0];segT.glass=T[1];litT=segM<3?1:0}else litT=litT?0:1;return}
  if(opt.anim==='corset'){ci=(ci+1)%CORSET_COLS.length;return}
  if(opt.anim==='kat'){if(katT<0)katT=0;return}
  if(opt.anim==='grillz'){if(shine<0)shine=0;return}
  if(opt.anim==='bass'){if(bassT<0){bassT=0;beats=0}return}
  if(opt.anim==='steam'){steamT=0;hiss();return}
  if(opt.anim==='torch'){litT=litT?0:1;return}
  if(opt.anim==='spin'){if(opt.fire)opt._fc=(opt._fc||0)+1;return}
  if(opt.anim==='portal'){steamT=0;opt._bt=0;return}
  if(opt.anim==='pulse'){opt._pal=(opt._pal||0)+1;return}
  if(opt.anim==='colorburst'){cbT=0;if(cbC)cbC.fire();return}
  if(opt.anim==='flare'){flT=0;return}
  if(opt.anim==='cam360'){if(camT<0)camT=0;return}
  if(opt.anim==='storm'){if(stT<0||stT>3.2){stT=0;if(stC)stC.bolts.forEach(b=>b.done=0)}return}
  if(opt.anim==='hop'){hopT=0;chatter();return}
  if(opt.anim==='melt'){meltT=meltT>.5?0:1;if(meltT)drip();return}
  if(opt.anim==='blister'){blDir=blDir>0||blT>=BLEND?-1:1;if(blDir>0)pop();return}
  if(opt.anim==='scan'){if(scanT<-5||scanT>6.3)scanT=0;return}
  vy+=.35;bump=1};
 const onDown=e=>{if(ZM){ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()];pd0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=zt;drag=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}return}}drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}};
 const onMove=e=>{const r=host.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*2;my=-((e.clientY-r.top)/r.height-.5)*2;last=performance.now();
  if(drag&&e.pointerId===drag.id){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);vy=dx*.01;vp=dy*.005;yaw+=vy;pitch=Math.max(-.6,Math.min(.7,pitch+vp))}};
 const onUp=()=>{if(drag&&drag.moved<6)click();drag=null};
 cv.addEventListener('pointerdown',onDown);addEventListener('pointermove',onMove,{passive:true});cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',()=>{drag=null});
 const clock=new THREE.Clock(),tc=new THREE.Color();
 const ease=x=>1-Math.pow(1-x,3),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
 const loop=()=>{if(!alive)return;const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
  const busy=katT>=0;
  if(!drag){yaw+=vy;pitch=Math.max(-.6,Math.min(.7,pitch+vp));vy*=.95;vp*=.9;if(Math.abs(vy)<.002&&!still&&!busy){if(opt.swap)yaw=(opt.yaw??0)+Math.sin(t*.6)*(opt.mini?.35:.5);else if(opt.mini&&(opt.anim==='blister'||opt.anim==='grillz'))yaw=(opt.yaw??0)+Math.sin(t*1.1)*.32;else yaw+=(opt.mini?.6:.22)*dt}}
  bump=Math.max(0,bump-dt*1.6);
  grp.rotation.set(0,yaw,0);grp.rotateOnWorldAxis(new THREE.Vector3(1,0,0),pitch*.6);
  grp.position.y=still||opt.anim==='torch'||opt.anim==='spin'?0:Math.sin(t*.9)*.03*rad+Math.sin(bump*Math.PI)*.12*rad;
  /* lustr */
  if(opt.anim==='pulse'){if(!opt._pz||!opt._pz.length){opt._pz=Object.keys(parts).filter(k=>k.startsWith('dif')).map((k,i)=>({m:parts[k].material,ph:Math.random()*6.28,w:2.2+i*.6,h:i}));opt._pal=opt._pal||0}
   const md=(opt._pal||0)%2;
   for(const z of opt._pz){let v=md?1:(.5+.5*Math.sin(t*z.w*.75+z.ph));v=v*v*(3-2*v);z.m.emissive.set('#8a2cff');z.m.emissiveIntensity=.02+1.5*v;z.m.color.setRGB(.17+.3*v,.15+.27*v,.22+.33*v)}}
  if(opt.fire&&opt._fu){const U=opt._fu,sh={uniforms:U};
   const FPL=[[[.55,.02,.12],[1,.18,.45],[1,.78,.9],'#ff3c8c'],[[0,.03,.01],[.0,.16,.05],[.04,.36,.13],'#0b6b33'],[[.02,.1,.4],[.12,.42,.95],[.4,.72,1],'#5fb4ff']];if(opt.fire==='dif')FPL.unshift([[.5,.02,0],[1,.14,.04],[1,.42,.3],'#ff3010'],[[.25,.02,.45],[.62,.2,1],[.92,.8,1],'#9b3dff']);
   const fc=(opt._fc||0)%FPL.length,FP=FPL[fc],gi=opt.fire==='dif'&&fc===3||opt.fire!=='dif'&&fc===1;
   let z=0;
   if(sh){sh.uniforms.uT.value=t;const lr=1-Math.exp(-dt*5);sh.uniforms.cA.value.lerp(tc.setRGB(...FP[0]),lr);sh.uniforms.cB.value.lerp(tc.setRGB(...FP[1]),lr);sh.uniforms.cC.value.lerp(tc.setRGB(...FP[2]),lr);sh.uniforms.uZ.value=0;sh.uniforms.uK.value+=((gi?.55:1)-sh.uniforms.uK.value)*lr}
   if(false){if(!opt._bolts){const bb=parts.flame.geometry.boundingBox,bm=new THREE.LineBasicMaterial({color:0xbfe4ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false});opt._bm=bm;opt._bolts=[];opt._bb=bb;for(let i=0;i<4;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(24*3),3));const l=new THREE.Line(g,bm);piv.add(l);opt._bolts.push(l);for(const o of[[.004,0,0],[0,0,.004],[-.004,0,0]]){const l2=new THREE.Line(g,bm);l2.position.set(...o);piv.add(l2)}}}
    if(z>.9&&!opt._zon){const bb=opt._bb,cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,w=bb.max.x-bb.min.x,h=bb.max.y-bb.min.y;for(const l of opt._bolts){const a=l.geometry.attributes.position.array,ang=Math.random()*6.28;let x=cx+Math.cos(ang)*w*.35,y=bb.min.y+h*(.5+Math.random()*.4),zz=cz+Math.sin(ang)*w*.35;const dx=Math.cos(ang)*w*.05,dz=Math.sin(ang)*w*.05;for(let k=0;k<24;k++){a[k*3]=x;a[k*3+1]=y;a[k*3+2]=zz;x+=dx+(Math.random()-.5)*w*.1;y+=h*.045+(Math.random()-.4)*h*.06;zz+=dz+(Math.random()-.5)*w*.1}l.geometry.attributes.position.needsUpdate=true}}
    opt._zon=z>.9;opt._bm.opacity=z}else if(opt._bm)opt._bm.opacity=0
   if(warm){warm.color.lerp(tc.set(FP[3]),1-Math.exp(-dt*5));warm.intensity=(opt.fire==='dif'?.5:1)*(6+1.2*Math.sin(t*1.7)+.6*Math.sin(t*2.9))+z*14}
   if(hal){hal.material.color.copy(warm.color);hal.material.opacity=.4+z*.4}}
  if(warm&&opt.anim==='torch'){lit+=(litT-lit)*(1-Math.exp(-dt*(litT?3:6)));const fl=1;
   const pv=.5+.5*Math.sin(t*2.1),fm=parts.flame.material;fm.emissive.setRGB(1,.17*(1-pv)+.03,.74*(1-pv)+.06);fm.emissiveIntensity=lit*(.9+1.3*pv)*fl;{const sh=parts.flame.material.userData.sh;if(sh){sh.uniforms.uT.value=t;sh.uniforms.uL.value=lit}}
   if(opt._fp){const bb=opt._fb,P=opt._fp;if(lit>.3){const n=Math.floor(dt*45*lit+Math.random());for(let q=0;q<n;q++){const sp=P.find(x=>!x.userData.on);if(!sp)break;
     const a=Math.random()*6.28,rr=Math.random()*.45;sp.position.set((bb.min.x+bb.max.x)/2+Math.cos(a)*rr*(bb.max.x-bb.min.x)/2,THREE.MathUtils.lerp(bb.min.y,bb.max.y,.45+Math.random()*.45),(bb.min.z+bb.max.z)/2+Math.sin(a)*rr*(bb.max.z-bb.min.z)/2);
     Object.assign(sp.userData,{on:true,v:.35+Math.random()*.45,age:0,life:.45+Math.random()*.5,s0:.1+Math.random()*.09,ph:Math.random()*6});sp.visible=true}}
    const pr=.5+.5*Math.sin(t*2.1);for(const sp of P){const u=sp.userData;if(!u.on)continue;u.age+=dt;const k=u.age/u.life;if(k>=1){u.on=false;sp.visible=false;continue}
     sp.position.y+=u.v*dt;sp.position.x+=Math.sin(t*1.5+u.ph)*.02*dt;sp.scale.setScalar(u.s0*(1-k*.8));sp.material.opacity=Math.min(1,k*6)*(1-k)*.9;sp.material.color.setRGB(1,(.25+.4*(1-k))*(1-.6*pr),(.5+.4*(1-k))*(1-.8*pr))}}
   {const F=opt._fire||(opt._fire={l:[],tex:null,bb:parts.flame.geometry.boundingBox.clone(),acc:0});
    if(!F.tex){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,170,235,.85)');g.addColorStop(.6,'rgba(255,60,190,.35)');g.addColorStop(1,'rgba(160,0,140,0)');x.fillStyle=g;x.fillRect(0,0,128,128);F.tex=new THREE.CanvasTexture(c)}
    const bb=F.bb,sz=bb.getSize(new THREE.Vector3());F.acc+=dt*(opt.mini?30:90)*lit;
    while(F.acc>1){F.acc--;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:F.tex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));
     const a=Math.random()*6.283,rr=Math.random()*.32;sp.position.set(bb.min.x+sz.x*(.5+Math.cos(a)*rr),bb.min.y+sz.y*(.3+Math.random()*.45),bb.min.z+sz.z*(.5+Math.sin(a)*rr));
     sp.material.color.setHSL(.86+Math.random()*.08,1,.6+Math.random()*.2);sp.userData={age:0,life:.4+Math.random()*.45,s0:sz.x*(.5+Math.random()*.45),vy:sz.y*(.45+Math.random()*.6),vx:(Math.random()-.5)*sz.x*.4,vz:(Math.random()-.5)*sz.z*.4};piv.add(sp);F.l.push(sp)}
    for(let i=F.l.length-1;i>=0;i--){const sp=F.l[i],u=sp.userData;u.age+=dt;const k=u.age/u.life;if(k>=1){piv.remove(sp);sp.material.dispose();F.l.splice(i,1);continue}
     sp.position.y+=u.vy*dt;sp.position.x+=(u.vx+Math.sin(t*9+i)*sz.x*.25)*dt;sp.position.z+=u.vz*dt;sp.scale.setScalar(u.s0*(1-k*.75));sp.material.opacity=Math.min(1,k*6)*(1-k)*.95}
    parts.flame.scale.set(1,1+.035*lit*Math.sin(t*13)*Math.sin(t*5.1),1)}fm.color.setRGB(.96-lit*.55,.84-lit*.76,.92-lit*.8);warm.color.setRGB(1,.24*(1-pv)+.05,.78*(1-pv)+.08);warm.intensity=lit*(7+8*pv)*fl;hal.material.color.copy(warm.color);hal.material.opacity=lit*(.45+.35*pv);key.intensity=2-lit*.8}
  if(warm&&opt.anim==='portal'){const sm=steamT>=0?Math.min(1,steamT*2)*Math.max(0,1-(steamT-3.2)/1.5):0,fl=1+.08*Math.sin(t*17)*sm;
   const hu=.5+.5*Math.sin(t*.7);if(parts.led){parts.led.material.emissive.setHSL(.58-.2*sm-.04*hu,1,.55);parts.led.material.emissiveIntensity=(2.2+.4*Math.sin(t*2.1)+2.5*sm)*fl}
   if(parts.floor)parts.floor.material.emissiveIntensity=2.4+2*sm;warm.intensity=(1.2+9*sm)*fl;hal.material.opacity=.08+.12*sm;
   if(parts.btn&&opt._bt!==undefined&&opt._bt>=0){opt._bt+=dt;const k=Math.min(1,opt._bt/.35);parts.btn.position.z=-.02*Math.sin(k*Math.PI);parts.btn.material.emissiveIntensity=.35+3*Math.sin(k*Math.PI);if(k>=1)opt._bt=-1}}
  if(warm&&opt.anim==='lustr'){lit+=(litT-lit)*(1-Math.exp(-dt*5));const fl=1+.04*Math.sin(t*23)*Math.sin(t*7.3);
   if(opt.seg){for(const k of['tubes','glass']){segV[k]+=(segT[k]-segV[k])*(1-Math.exp(-dt*7));if(parts[k]){const mm=parts[k].material;mm.emissiveIntensity=segV[k]*2.6*fl;mm.color.setScalar(.22+.78*segV[k])}}}
   else for(const m of mats)if(m.emissive&&m.emissiveIntensity!==undefined&&(m.emissive.r>0))m.emissiveIntensity=lit*(m.transparent?.32:m.color.getHexString()==='f2c07a'?1.25:1.5)*fl;
   const gl=mats.some(m=>m.transparent||m.color.getHexString()==='f2c07a');const on=opt.seg?(segV.tubes*.65+segV.glass*.35):1;warm.intensity=lit*(gl?3.5:14)*fl*on;hal.material.opacity=lit*(gl?.22:.95)*on;if(gl)warm.color.set('#ff9a3c');key.intensity=2-lit*.9;renderer.toneMappingExposure=1+lit*.15}
  /* grillz: záblesk zrcadla a naleštěné zuby */
  if(opt.anim==='grillz'&&shine>=0){shine+=dt;const T=shine,mm=parts.mirror?.material.userData.sh;
   if(mm)mm.uniforms.sweep.value=-1.2+T*2.4;
   const b=Math.max(0,Math.sin(Math.min(1,T/1.4)*Math.PI));for(const m of mats)if(m.metalness===1)m.envMapIntensity=1.2+b*2.2;
   if(sparks)for(const sp of sparks){const u=(T-.25-sp.userData.d)/.55;const a=u>0&&u<1?Math.sin(u*Math.PI):0;sp.material.opacity=a;sp.material.rotation=u*1.5;sp.scale.setScalar(rad*(.08+.14*a))}
   if(T>1.9){shine=-1;if(mm)mm.uniforms.sweep.value=-1;for(const m of mats)if(m.metalness===1)m.envMapIntensity=1.2;if(sparks)for(const sp of sparks)sp.material.opacity=0}}
  for(const m of mats)if(m.userData.sh?.uniforms.uT)m.userData.sh.uniforms.uT.value=t;
  /* blistr: figurky vypadnou z obalu */
  if(opt.anim==='blister'&&parts.obal&&parts.yzo&&parts.nik){if(!blC.init){blC.init=1;for(const k of['obal','yzo','nik']){const m=parts[k];if(!m)continue;m.geometry=m.geometry.clone();m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new THREE.Vector3());m.geometry.translate(-c.x,-c.y,-c.z);m.position.add(c);blC[k]={p:m.position.clone(),min:m.geometry.boundingBox.min.y+c.y-m.geometry.boundingBox.getCenter(new THREE.Vector3()).y}}
     for(const k of['yzo','nik'])if(parts[k]){parts[k].geometry.computeBoundingBox();blC[k].min=parts[k].position.y+parts[k].geometry.boundingBox.min.y}
     if(parts.obal)blC.op=parts.obal.material.opacity}
   if(blDir){blT=THREE.MathUtils.clamp(blT+dt*blDir,0,BLEND);if(blT===0||blT===BLEND)blDir=0}
   const ob=parts.obal;if(ob){const u=THREE.MathUtils.smoothstep(blT,0,.55);ob.position.set(blC.obal.p.x,blC.obal.p.y+u*.35,blC.obal.p.z+u*1.1);ob.rotation.x=-u*.35;ob.material.opacity=blC.op*(1-u);ob.visible=u<.99}
   [['yzo',.3,1],['nik',.42,-1]].forEach(([k,dl,sg])=>{const m=parts[k];if(!m)return;const c=blC[k];const u=THREE.MathUtils.clamp((blT-dl)/1.05,0,1);
    const fz=THREE.MathUtils.smoothstep(u,0,.45);const drop=-c.min;
    let yb;if(u<.55){const q=u/.55;yb=q*q}else{const q=(u-.55)/.45;yb=1-Math.abs(Math.sin(q*Math.PI*2))*.12*(1-q)}
    m.position.set(c.p.x+sg*fz*.06,c.p.y+drop*yb,c.p.z+fz*.75);m.rotation.z=sg*Math.sin(Math.min(u/.55,1)*Math.PI)*.22;m.rotation.x=Math.sin(Math.min(u/.55,1)*Math.PI)*.18})}
  /* barelman: rozpustí se do kaluže */
  if(opt.anim==='melt'){if(!meltU&&Object.keys(parts).length){const bb=new THREE.Box3();for(const k in parts){parts[k].geometry.computeBoundingBox();bb.union(parts[k].geometry.boundingBox)}
     meltU={uM:{value:0},uG:{value:bb.min.y},uH:{value:bb.max.y-bb.min.y},uC:{value:new THREE.Vector2((bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2)}};
     for(const k in parts){const m=parts[k].material,prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{prev&&prev.call(m,sh,r);Object.assign(sh.uniforms,meltU);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uM,uG,uH;uniform vec2 uC;float mh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat yy=position.y-uG;vec2 q=position.xz-uC;float nn=mn(q*4.+3.)*.6+mn(q*11.)*.4;float dd=uM*uH*1.25*(.7+.6*nn);float ex=max(dd-yy,0.);objectNormal=normalize(mix(objectNormal,vec3(0.,1.,0.),clamp(ex*6.,0.,1.)));')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ny=max(yy-dd,0.);float ec=min(ex,uH*.55);float sp=1.+ec*(1.05+.5*nn);transformed.xz=uC+q*sp;float fs=smoothstep(0.,.06*uH,ex);transformed.y=uG+ny*(1.-fs)+fs*(.004*uH+yy*.022);')};
      m.customProgramCacheKey=()=>'melt'+(prev?'r':'');m.needsUpdate=true}}
   if(meltU){meltV+=(meltT-meltV)*(1-Math.exp(-dt*(meltT?1.1:1.8)));meltU.uM.value=meltV*meltV*(3-2*meltV)}}
  /* klapačky: poskakují a cvakají */
  if(opt.anim==='hop'&&parts.mensi&&parts.vetsi){if(!hopC){hopC={};for(const k of['mensi','vetsi']){const m=parts[k];m.geometry=m.geometry.clone();m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new THREE.Vector3());c.y=m.geometry.boundingBox.min.y;m.geometry.translate(-c.x,-c.y,-c.z);m.position.add(c);hopC[k]=m.position.clone()}}
   if(hopT>=0){hopT+=dt;const T=2.4,fade=Math.max(0,1-hopT/T);[['mensi',0,1],['vetsi',Math.PI/2,1.15]].forEach(([k,ph,sc])=>{const m=parts[k],c=hopC[k],w=hopT*15+ph;
     m.position.set(c.x,c.y+Math.abs(Math.sin(w))*rad*.05*fade*sc,c.z+Math.min(hopT,T)*rad*.04);m.rotation.z=Math.sin(w*2)*.07*fade;m.rotation.x=-Math.abs(Math.sin(w))*.12*fade;m.rotation.y=Math.sin(hopT*3+ph)*.15*fade});
    if(hopT>T+.4){hopT=-1;for(const k of['mensi','vetsi']){parts[k].position.copy(hopC[k]);parts[k].rotation.set(0,0,0)}}}}
  /* praga: bouřka, vír a blesky */
  if(opt.anim==='storm'&&Object.keys(parts).length){if(!stC){const bb=new THREE.Box3();for(const k in parts){parts[k].geometry.computeBoundingBox();bb.union(parts[k].geometry.boundingBox)}
     const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(120,120,150,.9)');gr.addColorStop(.5,'rgba(70,70,95,.5)');gr.addColorStop(1,'rgba(40,40,60,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);const ct=new THREE.CanvasTexture(c);
     const g=new THREE.Group();piv.add(g);const top=bb.max.y,cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,R=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z);g.position.set(cx,top-R*.22,cz);
     const cl=[];for(let i=0;i<46;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,opacity:0,color:i%5?0x8a8ab0:0xb9a6ff}));const a=Math.random()*6.283,r=R*(.45+Math.random()*.55);sp.userData={a,r,h:(Math.random()-.3)*R*.5,s:R*(.18+Math.random()*.22),w:.9+Math.random()*.8};g.add(sp);cl.push(sp)}
     const bm=new THREE.LineBasicMaterial({color:0xdfe8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
     const mkBolt=()=>{const pts=[];const a=Math.random()*6.283,r0=R*(.2+Math.random()*.4);let p=new THREE.Vector3(cx+Math.cos(a)*R*.7,top+R*.28,cz+Math.sin(a)*R*.7);const tgt=new THREE.Vector3(cx+(Math.random()-.5)*R*.2,top-R*.15-Math.random()*R*.25,cz+(Math.random()-.5)*R*.2);const n=14;
       for(let i=0;i<=n;i++){const k=i/n;const q=p.clone().lerp(tgt,k);if(i>0&&i<n)q.add(new THREE.Vector3((Math.random()-.5),(Math.random()-.5)*.4,(Math.random()-.5)).multiplyScalar(R*.12*(1-k*.5)));pts.push(q)}
       const L=new THREE.Group();for(const o of[[0,0,0],[R*.005,0,0],[-R*.005,0,0],[0,R*.005,0],[0,0,R*.005],[0,0,-R*.005]]){const off=new THREE.Vector3(...o);L.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(q=>q.clone().add(off))),bm.clone()))}
       const br=pts[5+(Math.random()*4|0)],bp=[br];for(let i=1;i<6;i++)bp.push(br.clone().add(new THREE.Vector3((Math.random()-.5)*R*.22*i/5,-R*.06*i,(Math.random()-.5)*R*.22*i/5)));L.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bp),bm.clone()));
       L.userData.tgt=tgt;L.visible=false;piv.add(L);return L};
     const glow=halo();glow.material.color.set('#b8c8ff');glow.scale.setScalar(R*.9);piv.add(glow);
     const fl=new THREE.PointLight(0xc8d6ff,0,R*6,1.2);piv.add(fl);
     stC={g,cl,bolts:[.55,1.05,1.35,2.0,2.45].map(t0=>({t0,L:mkBolt(),done:0})),glow,fl,R,top}}
   const C=stC;if(stT>=0){stT+=dt;const fi=THREE.MathUtils.smoothstep(stT,0,.6)*(1-THREE.MathUtils.smoothstep(stT,2.9,3.6));
    for(const sp of C.cl){const u=sp.userData;u.a+=dt*u.w*(1.2+1.5/(.4+u.r/C.R));sp.position.set(Math.cos(u.a)*u.r,u.h+Math.sin(u.a*2)*C.R*.02,Math.sin(u.a)*u.r);sp.scale.setScalar(u.s);sp.material.opacity=.42*fi;sp.material.rotation+=dt*.4}
    C.g.rotation.y+=dt*.3;let flash=0;
    for(const b of C.bolts){const age=stT-b.t0;const on=age>=0&&age<.22;if(age>=0&&!b.done){b.done=1;const nb=b.L;piv.remove(nb);b.L=nb}
     b.L.visible=on;if(on){const o=(age<.05?1:age<.1?.35:age<.14?.9:Math.max(0,1-(age-.14)/.08));b.L.children.forEach(l=>l.material.opacity=o);flash=Math.max(flash,o);C.glow.position.copy(b.L.userData.tgt);C.fl.position.copy(b.L.userData.tgt);piv.add(b.L)}}
    C.glow.material.opacity=flash;C.fl.intensity=flash*70;
    if(stT>3.7){stT=-1;for(const sp of C.cl)sp.material.opacity=0;C.glow.material.opacity=0;C.fl.intensity=0}}}
  /* beny cristo: 360° kamera natáčí */
  if(opt.anim==='cam360'&&parts.stand){if(!camC){const st=parts.stand.geometry;st.computeBoundingBox();const bb=st.boundingBox,cy=bb.max.y-(bb.max.y-bb.min.y)*.06,cz=(bb.min.z+bb.max.z)/2;
     const rec=halo();rec.material.color.set('#ff2a3a');rec.scale.setScalar(.07);rec.position.set(...(opt.cam||[0,cy,cz]));piv.add(rec);
     const rings=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.006,8,96),new THREE.MeshBasicMaterial({color:0x7fd8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));r.rotation.x=Math.PI/2;r.position.set(...(opt.cam||[0,cy,cz]));piv.add(r);return r});
     const lens={material:{}};
     camC={rec,rings,lens,y0:piv.rotation.y}}
   const C=camC;if(camT>=0){camT+=dt;const T=3.2;C.rec.material.opacity=camT<T?(Math.sin(camT*9)>0?.95:.15):0;C.lens.material.emissiveIntensity=camT<T?1.2:0;
    C.rings.forEach((r,i)=>{const u=((camT-i*.45)%1.35)/1.35;const on=camT>i*.45&&camT<T;r.visible=on;r.scale.setScalar(.06+u*1.1);r.material.opacity=on?(1-u)*.7:0});
    const k=THREE.MathUtils.smoothstep(camT,0,T);yaw+=(k-(C.kp||0))*Math.PI*2;C.kp=k;
    if(camT>T+.2){camT=-1;C.kp=0;C.rings.forEach(r=>r.visible=false);C.rec.material.opacity=0;C.lens.material.emissiveIntensity=0}}}
  /* flaresák: lens flare */
  if(opt.anim==='flare'){if(!flC){const mk=(draw)=>{const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)};
     const tG=mk(x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,240,210,.9)');g.addColorStop(.4,'rgba(255,150,60,.25)');g.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=g;x.fillRect(0,0,256,256)});
     const tR=mk(x=>{const g=x.createRadialGradient(128,128,70,128,128,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(140,200,255,.55)');g.addColorStop(.85,'rgba(255,120,220,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)});
     const tS=mk(x=>{x.save();x.translate(128,128);x.scale(1,.045);const g=x.createRadialGradient(0,0,0,0,0,128);g.addColorStop(0,'rgba(235,245,255,1)');g.addColorStop(.3,'rgba(150,200,255,.55)');g.addColorStop(1,'rgba(90,150,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,128,0,7);x.fill();x.restore()});
     const sp=(t,c)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:c,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,opacity:0}));s.renderOrder=9;scene.add(s);return s};
     flC={core:sp(tG,0xffffff),streak:sp(tS,0xffffff),ghosts:[[.35,tR,0x88ccff,.5],[.6,tG,0xff9a3c,.22],[.85,tR,0xff7ad9,.8],[1.15,tG,0x9affd6,.3],[1.4,tR,0xffd27a,1.1]].map(([k,t,c,sz])=>({k,sz,s:sp(t,c)}))}}
   const F=flC;if(flT>=0){flT+=dt;const T=1.6,u=flT/T,a=u<.12?u/.12:Math.max(0,1-(u-.12)/.88);
    const src=new THREE.Vector3(rad*.35,rad*.55,rad*.4).applyMatrix4(grp.matrixWorld);const ctr=new THREE.Vector3(0,rad*.05,0);
    src.x+=(u-.5)*rad*.6;
    F.core.position.copy(src);F.core.scale.setScalar(rad*(.55+a*.35));F.core.material.opacity=a;
    F.streak.position.copy(src);F.streak.scale.set(rad*3.2*(.6+a*.4),rad*3.2*(.6+a*.4),1);F.streak.material.opacity=a;
    for(const g of F.ghosts){g.s.position.copy(src).lerp(ctr,g.k);g.s.scale.setScalar(rad*g.sz*.5);g.s.material.opacity=a*.8}
    if(flT>T)flT=-1}}
  /* life is porno: tag, sprej a samolepky */
  if(opt.anim==='colorburst'&&mats.length){if(!cbC){
     const stk=(txt,bg,fg,rot,w=560)=>{const c=document.createElement('canvas');c.width=w;c.height=170;const x=c.getContext('2d');x.translate(w/2,85);x.rotate(rot);x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.roundRect(-w/2+22,-58,w-36,124,18);x.fill();x.fillStyle=bg;x.beginPath();x.roundRect(-w/2+14,-66,w-36,124,18);x.fill();x.fillStyle=fg;x.font='900 64px Manrope,Inter,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,-4,-2,w-80);
       const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,opacity:0}));sp.renderOrder=10;grp.add(sp);sp.userData.ar=w/170;return sp};
     const S=[['ILLEGAL','#ff1f8e','#fff',-.14,[-.42,.62,.5],.62],['FORBIDDEN','#111','#ff1f8e',.1,[.45,.3,.55],.66],['LIFE IS PORNO','#fff','#111',-.06,[-.4,-.25,.5],.72],['YOU KNOW YOU LOOK COOL IN LIP','#d8ff2a','#111',.05,[.08,-.68,.6],1.15,980]].map(([t,bg,fg,r,p,sz,w])=>{const sp=stk(t,bg,fg,r,w);sp.userData.p=p;sp.userData.sz=sz;return sp});
     const N=360,pos=new Float32Array(N*3),col=new Float32Array(N*3),vel=[],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
     const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
     const pm=new THREE.PointsMaterial({size:rad*.09,map:new THREE.CanvasTexture(c),vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const pts=new THREE.Points(g,pm);pts.frustumCulled=false;grp.add(pts);
     const base=mats.map(m=>({m,c:m.color.clone(),r:m.roughness,mt:m.metalness}));
     cbC={S,pts,pm,pos,col,vel,N,base,fire(){const P=[[1,.12,.56],[.85,1,.16]];for(let i=0;i<N;i++){const side=i%2?1:-1;vel[i]=[-side*rad*(1.6+Math.random()*1.4),rad*(Math.random()-.3)*.8,rad*(Math.random()-.2)*.8];pos[i*3]=side*rad*1.4;pos[i*3+1]=rad*(.2+Math.random()*.5);pos[i*3+2]=rad*.6;const q=P[i%2];col[i*3]=q[0];col[i*3+1]=q[1];col[i*3+2]=q[2]}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;hiss()}};cbC.fire()}
   const C=cbC;if(cbT>=0){cbT+=dt;const T=4.2,out=cbT>T-.7?Math.max(0,(T-cbT)/.7):1;
    const paint=THREE.MathUtils.smoothstep(cbT,.15,.9)*out,pink=new THREE.Color('#ff1f8e');
    C.base.forEach(b=>{b.m.color.copy(b.c).lerp(pink,paint);b.m.metalness=b.mt*(1-paint*.7);b.m.roughness=b.r+(.35-b.r)*paint});
    C.S.forEach((sp,i)=>{const t0=.7+i*.32,u=THREE.MathUtils.clamp((cbT-t0)/.18,0,1),pop=u<1?u*1.25-.25*u*u*u:1;const sz=sp.userData.sz*rad*.6*Math.max(0,pop);sp.scale.set(sz*sp.userData.ar*.42,sz*.42,1);sp.position.set(...sp.userData.p.map(v=>v*rad));sp.material.opacity=(cbT>=t0?1:0)*out});
    for(let i=0;i<C.N;i++){const v=C.vel[i];v[0]*=.94;v[1]*=.94;v[2]*=.94;C.pos[i*3]+=v[0]*dt;C.pos[i*3+1]+=v[1]*dt-rad*.05*dt;C.pos[i*3+2]+=v[2]*dt}
    C.pts.geometry.attributes.position.needsUpdate=true;C.pm.opacity=Math.min(1,cbT*5)*Math.max(0,1-cbT/1.3)*.8;
    if(cbT>T){cbT=-1;C.base.forEach(b=>{b.m.color.copy(b.c);b.m.metalness=b.mt;b.m.roughness=b.r});C.S.forEach(sp=>sp.material.opacity=0);C.pm.opacity=0}}}
  /* pára z barelů */
  if(opt.anim==='steam'||opt.anim==='portal'){if(!pTex){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.45,'rgba(235,240,245,.45)');gr.addColorStop(1,'rgba(220,225,232,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);pTex=new THREE.CanvasTexture(c)}
   if(steamT>=0&&opt.anim==='portal'){steamT+=dt;const bb=opt._pf;
    if(steamT<3.6){const n=Math.floor(dt*(opt._hull?90:60)+Math.random()),LP=opt._lp,PC=opt._pc;for(let q=0;q<n;q++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pTex,transparent:true,depthWrite:false,opacity:0}));
      let px,py,pz;if(LP&&Math.random()<.8){const vi=(Math.random()*LP.length/3|0)*3;px=LP[vi];py=LP[vi+1];pz=LP[vi+2]}else{px=THREE.MathUtils.lerp(bb.min.x,bb.max.x,Math.random());py=bb.min.y+.02;pz=0}
      sp.position.set(px,py,pz+(Math.random()-.5)*.04);const iv=new THREE.Vector3(PC.x-px,PC.y-py,0).normalize().multiplyScalar(.02+Math.random()*.05);
      sp.material.color.set(Math.random()<.25?'#8dffbe':Math.random()<.5?'#d4ffe6':'#f4fff8');
      sp.userData=opt._hull?{v:new THREE.Vector3(iv.x*(3+Math.random()*5),iv.y*(3+Math.random()*5),(Math.random()-.5)*.02),age:0,life:3.4+Math.random()*2,s0:.06+Math.random()*.06,rot:(Math.random()-.5)*.8,g:opt._iw*(.34+Math.random()*.2),op:.7+Math.random()*.2,box:1}:{v:new THREE.Vector3(iv.x+(Math.random()-.5)*.03,iv.y+.04+Math.random()*.08,(Math.random()-.5)*.05),age:0,life:2.6+Math.random()*1.6,s0:.08+Math.random()*.08,rot:(Math.random()-.5)*1.,g:.55+Math.random()*.4,op:.75+Math.random()*.2};
      sp.material.rotation=Math.random()*6;piv.add(sp);puffs.push(sp)}}
    else if(!puffs.length)steamT=-1}
   else if(steamT>=0){steamT+=dt;if(steamT<2.4){for(const k of['L','R']){const cp=parts['cap'+k],br=parts['bar'+k];if(!cp||!br)continue;
     const a=cp.geometry.boundingBox.getCenter(new THREE.Vector3()).add(cp.position),b=br.geometry.boundingBox.getCenter(new THREE.Vector3()).add(br.position),d=a.clone().sub(b).normalize();
     const n=Math.random()<dt*40?2:1;for(let i=0;i<n;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pTex,transparent:true,depthWrite:false,opacity:0}));
      sp.position.copy(a).addScaledVector(d,.02).add(new THREE.Vector3((Math.random()-.5)*.12,(Math.random()-.3)*.12,(Math.random()-.5)*.12));
      sp.userData={v:d.clone().multiplyScalar(.9+Math.random()*.6).add(new THREE.Vector3((Math.random()-.5)*.25,.35+Math.random()*.3,(Math.random()-.5)*.25)),age:0,life:1.6+Math.random()*.9,s0:.12+Math.random()*.08,rot:(Math.random()-.5)*2};
      sp.material.rotation=Math.random()*6;piv.add(sp);puffs.push(sp)}}}
    else if(!puffs.length)steamT=-1}
   for(let i=puffs.length-1;i>=0;i--){const sp=puffs[i],u=sp.userData;u.age+=dt;const k=u.age/u.life;
    if(k>=1){piv.remove(sp);sp.material.dispose();puffs.splice(i,1);continue}
    u.v.multiplyScalar(Math.exp(-dt*1.6));if(!u.box)u.v.y+=dt*.35;else u.v.y+=dt*.04;sp.position.addScaledVector(u.v,dt);
    sp.scale.setScalar(u.s0+k*(u.g||.75));
    if(u.box&&opt._hull){const H=opt._hull,PC=opt._pc,m=sp.scale.x*.3,p=sp.position;let out=0;for(let j=0;j<H.length;j++){const a=H[j],b=H[(j+1)%H.length],ex=b[0]-a[0],ey=b[1]-a[1],L=Math.hypot(ex,ey)||1,d=((p.x-a[0])*ey-(p.y-a[1])*ex)/L,dc=((PC.x-a[0])*ey-(PC.y-a[1])*ex)/L;if(Math.sign(d)!==Math.sign(dc)||Math.abs(d)<m){out=1;break}}
     if(out){p.x+=(PC.x-p.x)*Math.min(1,dt*3.5);p.y+=(PC.y-p.y)*Math.min(1,dt*3.5);u.v.x*=.6;u.v.y*=.6}p.z=Math.max(-.03,Math.min(.03,p.z))}sp.material.rotation+=u.rot*dt;sp.material.opacity=Math.min(1,k*8)*(1-k)*(u.op||.75)}}
  /* reprák: basa, membrány pumpují */
  if(opt.anim==='bass'&&bassT>=0){bassT+=dt;const B=[0,.42,.84,1.12,1.4];
   while(beats<B.length&&bassT>=B[beats]){thump(beats===B.length-1?44:58);beats++}
   let pu=0;for(const b of B)if(bassT>b)pu+=Math.exp(-(bassT-b)*14)*Math.sin((bassT-b)*60)*(1-(bassT-b)*2>0?1:0);
   for(const k of['drv0','drv1'])if(parts[k])parts[k].position.z=-Math.max(-.4,pu)*rad*.045;
   grp.scale.setScalar(1+Math.max(0,pu)*.012);
   if(bassT>2){bassT=-1;for(const k of['drv0','drv1'])if(parts[k])parts[k].position.z=0;grp.scale.setScalar(1)}}
  /* krytka: 3D sken laserem */
  if(opt.anim==='scan'&&cpS){if(scanT>-5&&scanT<7)scanT+=dt;const O=parts.orig||Object.values(parts)[0],C=parts.copy;
   const bo=new THREE.Box3().setFromObject(O),so=bo.getSize(new THREE.Vector3()),co=bo.getCenter(new THREE.Vector3());
   const k=THREE.MathUtils.clamp(scanT/2.2,0,1),on=scanT>=0&&scanT<=2.6,h=bo.max.y-(so.y)*k;
   cpW.constant=-h;const wo=scanT<0?0:scanT<2.6?1:Math.max(0,1-(scanT-2.6)/1.2);for(const w of scanW){w.visible=wo>0&&scanT>=0&&scanT<7;w.material.opacity=.45*wo}
   laser.visible=on;laser.position.set(co.x,h,co.z);laser.scale.set(so.x*1.6,so.z*1.25,1);laser.material.opacity=on?(k<1?.2:Math.max(0,.2-(scanT-2.2)*.5)):0;
   if(C){const bc=new THREE.Box3().setFromObject(C),sc=bc.getSize(new THREE.Vector3()),cc=bc.getCenter(new THREE.Vector3());
    const pk=THREE.MathUtils.clamp((scanT-2.5)/3.2,0,1),pr=scanT>=0&&scanT<6.2,hp=bc.min.y+sc.y*pk,printing=scanT>=2.5&&pk<1;
    cpP.constant=pr?(scanT<2.5?bc.min.y-1:hp):1e3;
    prn.visible=printing;prn.position.set(cc.x,hp+.002,cc.z);prn.scale.set(sc.x*1.05,sc.z*1.05,1);prn.material.opacity=printing?.35:0;
    noz.visible=printing;if(printing){const ph=scanT*9;noz.scale.setScalar(rad*.05);noz.position.set(cc.x+Math.sin(ph)*sc.x*.42,hp+rad*.03,cc.z+Math.sin(ph*1.37+1)*sc.z*.42)}}}
  /* korzet */
  if(corset){tc.set(CORSET_COLS[ci]);corset.emissive.lerp(tc,1-Math.exp(-dt*4));warm.color.copy(corset.emissive);corset.emissiveIntensity=(opt.src?2.1:1.4)+.35*Math.sin(t*2.2);if(hal&&opt.anim==='corset'){hal.material.color.copy(corset.emissive);hal.material.opacity=.32+.08*Math.sin(t*2.2)}}
  /* kat: nápřah, sek, pečeť se rozpůlí, návrat */
  if(seal&&parts.kat){const K=parts.kat,A=parts.sealA,B=parts.sealB;
   if(katT>=0){katT+=dt;const T=katT;
    const wind=T<.45?ease(T/.45):T<.6?1-ease((T-.45)/.15)*2:T<2.2?-1:-1+eio(Math.min(1,(T-2.2)/.8));
    K.rotation.z=wind*.16;K.position.set(-wind*rad*.02,wind>0?wind*rad*.05:wind*rad*.03,0);
    const sp=T<.55?0:T<2.3?ease(Math.min(1,(T-.55)/.5)):1-eio(Math.min(1,(T-2.3)/.8));
    A.position.copy(seal.n).multiplyScalar(sp*seal.s*.08);A.position.x-=sp*seal.s*.06;A.position.y-=sp*seal.s*.02;A.rotation.z=sp*.12;
    B.position.copy(seal.n).multiplyScalar(-sp*seal.s*.06);B.position.y=Math.max(B.position.y,-sp*seal.s*.02);B.rotation.z=sp*.08;
    flash.material.opacity=T>.5&&T<1?Math.max(0,1-(T-.5)/.5):0;flash.scale.x=.4+sp*.8;
    if(T>3.2){katT=-1;K.rotation.z=0;K.position.set(0,0,0);A.position.set(0,0,0);B.position.set(0,0,0);A.rotation.z=B.rotation.z=0}}}
  zf+=(zt-zf)*(1-Math.exp(-dt*10));const d=rad/Math.sin(THREE.MathUtils.degToRad(14))*(opt.mini?1.02:1.08)*(opt.anim==='torch'&&!opt.mini?1.15:1)*Math.max(1,.85/Math.max(.3,cam.aspect))/zf;
  const zy=ZM?rad*.5*Math.min(1,Math.max(0,(zf-1)/1.2)):0;cam.position.set(0,rad*.12+zy,d);cam.lookAt(0,zy,0);
  const idle=performance.now()-last>2500;pink.position.set((idle?Math.sin(t*.5):mx)*rad*2,(idle?.3:my)*rad*1.6,rad*2.2);
  if(opt.anim==='lustr'||opt.anim==='corset')pink.intensity=.8;
  if(opt.censor){if(!opt._cz){const z=document.createElement('div');z.className='censor';host.appendChild(z);opt._cz=z}
   const z=opt._cz,c=opt.censor,v=new THREE.Vector3(c[0],c[1],c[2]);piv.updateWorldMatrix(true,false);piv.localToWorld(v);
   const e=v.clone().add(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar(c[3]));v.project(cam);e.project(cam);
   const W=host.clientWidth,H=host.clientHeight,x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H,r=Math.hypot((e.x-v.x)*.5*W,(e.y-v.y)*.5*H);
   z.style.cssText=`left:${x-r}px;top:${y-r*1.15}px;width:${2*r}px;height:${2.3*r}px;opacity:${Math.max(0,1-meltV*1.6)}`}
  if(opt.split&&parts.main){if(!opt._sp0){opt._sp0={};for(const p in opt.split)if(parts[p])opt._sp0[p]={pos:parts[p].position.clone(),rz:parts[p].rotation.z}}
   if(opt._spT){const k=Math.min(1,(performance.now()-opt._spT)/(opt._open?750:600));let u;if(opt._open)u=eio(k);else{const c1=2.2,c3=c1+1,q=k-1;u=1-(1+c3*q*q*q+c1*q*q)}
    const R=rad||1;for(const p in opt.split){const P=parts[p],o=opt.split[p],b=opt._sp0[p];if(!P||!b)continue;P.position.set(b.pos.x+o[0]*u*R,b.pos.y+o[1]*u*R,b.pos.z+o[2]*u*R);P.rotation.z=b.rz+o[3]*u}
    if(k>=1)opt._spT=0}}
  if(opt.swap&&swT>=0){const k=Math.min(1,(performance.now()-swT)/900),e=eio(k),to=opt._sw||0;for(const p in opt.swap){if(!parts[p])continue;const A=new THREE.Color(opt.swap[p][1-to]),B=new THREE.Color(opt.swap[p][to]);parts[p].material.color.copy(A).lerp(B,e)}if(k>=1)swT=-1}
  renderer.render(scene,cam);if(!shown){shown=1;requestAnimationFrame(()=>requestAnimationFrame(()=>cv.classList.add('on')))}if(vis&&!(still&&!drag&&!busy))requestAnimationFrame(loop)};
 const io=new IntersectionObserver(es=>{const was=vis;vis=es[0].isIntersecting;if(vis&&!was)requestAnimationFrame(loop)});io.observe(host);
 requestAnimationFrame(loop);if(still)cv.addEventListener('pointerdown',()=>requestAnimationFrame(loop));
 return {cv,ready,destroy(){cv.style.display='none';cv.remove();alive=false;io.disconnect();ro.disconnect();removeEventListener('pointermove',onMove);setTimeout(()=>{for(const m of mats)m.dispose();Object.values(parts).forEach(p=>p.dispose?.());envT.dispose();renderer.dispose();renderer.forceContextLoss()},700)}};
};
window.ModelSnap=(src,o={})=>new Promise(res=>{const h=document.createElement('div');h.style.cssText='position:fixed;left:0;top:0;width:600px;height:600px;z-index:-1';document.body.append(h);
 const c=window.createModel(h,{src,preserve:true,mini:true,...o});c.ready.then(()=>{let n=0;const go=()=>{if(++n<(o.wait||5))return requestAnimationFrame(go);const u=c.cv.toDataURL('image/png');c.destroy();h.remove();res(u)};requestAnimationFrame(go)})});
window.MoonSnap=()=>new Promise(res=>{const h=document.createElement('div');h.style.cssText='position:fixed;left:0;top:0;width:600px;height:600px;z-index:-1';document.body.append(h);
 const c=window.createMoonshot(h,{preserve:true,mini:true,yaw:-.45});c.ready.then(()=>{let n=0;const go=()=>{if(++n<5)return requestAnimationFrame(go);const u=c.cv.toDataURL('image/png');c.destroy();h.remove();res(u)};requestAnimationFrame(go)})});
dispatchEvent(new Event('moonshot-ready'));
