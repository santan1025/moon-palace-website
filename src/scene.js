import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Font} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import signFont from './sign-font.json';
import logoURL from 'logo';
import envURL from './env.webp';
import * as X from './tex.js';
import {addDishes} from './dishes.js';
import {secondFloor,kitchen,rooftop} from './floors.js';
const {rnd}=X,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),C=c=>new T.Color(c);

// ---- geometry is collected per material and merged, so the whole building is a few dozen draw calls
class Batch{constructor(oy=0){this.m=new Map();this.oy=oy;this.base=new T.Matrix4()}
 add(mat,geo,p=[0,0,0],r=[0,0,0],s=1,col=0xffffff){let g=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.morphAttributes={};
  const S=Array.isArray(s)?V(...s):V(s,s,s),M=new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),S);g.applyMatrix4(M.premultiply(this.base));
  const n=g.attributes.position.count,c=C(col),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));
  if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return this}
 at(x,y,z,ry=0,s=1){this.base.compose(V(x,y+this.oy,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),V(s,s,s));return this}
 build(){const G=new T.Group();for(const [mat,l] of this.m){const m=new T.Mesh(mergeGeometries(l),mat);l.forEach(g=>g.dispose());m.castShadow=!!mat.userData.cast;m.receiveShadow=!!mat.userData.recv;m.renderOrder=mat.transparent?2:0;G.add(m)}this.m.clear();return G}}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=16,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),sph=(r,a=16,b=12)=>new T.SphereGeometry(r,a,b),pln=(w,h)=>new T.PlaneGeometry(w,h),tor=(r,t,a=8,b=32,arc=PI*2)=>new T.TorusGeometry(r,t,a,b,arc);
const lathe=(pts,n=28)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
const uvs=(g,a,b)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a,u.getY(i)*b);return g};
const B=(o={})=>new T.MeshBasicMaterial({vertexColors:true,...o});

const tick=()=>new Promise(r=>setTimeout(r));
export async function start(canvas,api){
const small=Math.min(innerWidth,innerHeight)<600;
const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
let dpr=Math.min(devicePixelRatio||1,small?1.6:2);R.setPixelRatio(dpr);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,90);
S.fog=new T.FogExp2('#0d1a24',0.015);
// post-processing: MSAA render target → bloom → tone-map output
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:small?2:4});
const composer=new EffectComposer(R,rt);
composer.addPass(new RenderPass(S,cam));
const bloom=new UnrealBloomPass(new T.Vector2(1,1),0.42,0.5,0.8);
composer.addPass(bloom);
composer.addPass(new OutputPass());
{const c=document.createElement('canvas');c.width=4;c.height=512;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,512);l.addColorStop(0,'#0c1c2b');l.addColorStop(.5,'#1d3a46');l.addColorStop(.78,'#54605a');l.addColorStop(1,'#3a3a34');g.fillStyle=l;g.fillRect(0,0,4,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;S.background=t}
// reflections come from a picture of this same room, captured once at build time (bake.mjs)
const pm=new T.PMREMGenerator(R),strip=new Image();strip.src=envURL;await strip.decode();
const cubeT=new T.CubeTexture([0,1,2,3,4,5].map(i=>{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(strip,i*256,0,256,256,0,0,256,256);return c}));cubeT.colorSpace=T.SRGBColorSpace;cubeT.flipY=false;cubeT.isRenderTargetTexture=true;cubeT.needsUpdate=true;
const env=pm.fromCubemap(cubeT).texture;S.environment=env;S.environmentIntensity=.3;cubeT.dispose();
// paint the textures one at a time so the page stays responsive
let dirty=9;const tx={};for(const k of['damask','granite','windowGlow','marble','wood','ogee','tuft','blossoms','hammered','char','moon','naan','wash']){tx[k]=X[k]();await tick()}
const white=(()=>{const c=document.createElement('canvas');c.width=c.height=2;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,2,2);return new T.CanvasTexture(c)})();
const M=(o={},u={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,map:white,...o});Object.assign(m.userData,u);return m};

// ---- materials
const dam=tx.damask,recv={recv:1},both={cast:1,recv:1};
const m={
 stone:M({color:'#cbbba3',roughness:.9}),dark:M({color:'#1c2022',roughness:.6}),granite:M({map:tx.granite,roughness:.35}),metal:M({color:'#dcd6c9',roughness:.45,metalness:.25}),
 glow:B(),win:B({map:tx.windowGlow}),leaf:M({color:'#ffffff',side:T.DoubleSide,roughness:.6}),
 glass:M({color:'#bcd6d2',transparent:true,opacity:.1,roughness:.05,depthWrite:false}),
 dam:M({map:dam.map,normalMap:dam.normalMap,roughness:.78}),plaster:M({color:'#efe6da',roughness:.85}),floor:M({map:tx.marble,roughness:.28},recv),
 gold:M({color:'#c9952f',metalness:.95,roughness:.3}),mirror:M({color:'#dfe4e2',metalness:1,roughness:.04}),
 wood:M({map:tx.wood,roughness:.42},both),bench:M({map:X.stripes([['#d9cec1',5],['#9c8d80',3],['#efe7dc',3],['#7e7067',2]],256),roughness:.9},both),seat:M({color:'#cfc3b4',roughness:.8},both),
 pat:M({map:tx.ogee,roughness:.9},both),runner:M({map:X.stripes([['#161616',1],['#f2efe8',1]],256,true),roughness:.6},recv),tan:M({color:'#8c4f22',normalMap:tx.tuft,roughness:.42},both),mustard:M({color:'#a98a2e',normalMap:tx.tuft,roughness:.7},both),
 green:M({map:tx.blossoms,roughness:.85}),ceramic:M({roughness:.16},both),china:M({color:'#f7f4ee',roughness:.18,side:T.DoubleSide},both),steel:M({color:'#d9dcdc',metalness:1,roughness:.2},both),
 tumbler:M({color:'#eaf6f4',transparent:true,opacity:.24,roughness:.02,metalness:.1,side:T.DoubleSide,depthWrite:false}),copper:M({color:'#b8643f',metalness:1,roughness:.26,normalMap:tx.hammered,side:T.DoubleSide},both),
 sign:M({color:'#ffb000',emissive:'#ff9a00',emissiveIntensity:2.4,roughness:.5}),meat:M({map:tx.char[0],normalMap:tx.char[1],roughness:.38},both),plain:M({roughness:.55},both),wet:M({roughness:.18},both),blob:new T.MeshBasicMaterial({map:X.radial([[0,'rgba(20,10,4,.75)'],[.55,'rgba(20,10,4,.42)'],[1,'rgba(20,10,4,0)']]),transparent:true,depthWrite:false,vertexColors:true})};
m.tan.normalScale.set(.9,.9);m.dam.normalScale.set(1.1,1.1);
const wash=tx.wash;
const bay=[0,1,2].map(()=>({wall:M({color:'#8d8069',emissiveMap:wash,roughness:.95}),trim:M({color:'#b5ad9c',emissiveMap:wash,roughness:.7})}));
const colM=M({color:'#efe9dc',emissive:'#ffdca8',emissiveMap:wash,emissiveIntensity:.34,roughness:.7});

const ext=new Batch(),hal=[[],[],[]];const glow=(x,y,z,c,k=1)=>hal[k].push([x,y,z,c]);
// ================= OUTSIDE =================
{const e=ext;
 // wall, bays
 e.add(m.stone,box(11.2,.75,.5),[0,4.05,-.2]);
 for(let b=0;b<3;b++){const x=(b-1)*3.07,{wall,trim}=bay[b];e.add(wall,pln(3.07,5.6),[x,7,.0]);
  const ring=(o,i,y0,y1,d)=>{const s=new T.Shape();s.moveTo(-o,y0);s.lineTo(-o,y1);s.absarc(0,y1,o,PI,0,true);s.lineTo(o,y0);s.closePath();const h=new T.Path();h.moveTo(-i,y0+(o-i));h.lineTo(-i,y1);h.absarc(0,y1,i,PI,0,true);h.lineTo(i,y0+(o-i));h.closePath();s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:28}),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<u.count;k++)u.setXY(k,.5,(p.getY(k)-4.2)/5.6);return g};
  const flat=(g)=>{const u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<u.count;k++)u.setXY(k,.5,(p.getY(k)-4.2)/5.6);return g};
  e.add(trim,ring(1.06,.88,4.55,8.55,.2),[x,0,0]);
  const s=new T.Shape();s.moveTo(-.7,7.05);s.lineTo(-.7,8.55);s.absarc(0,8.55,.7,PI,0,true);s.lineTo(.7,7.05);const gg=new T.ShapeGeometry(s,24),u=gg.attributes.uv,p=gg.attributes.position;for(let k=0;k<u.count;k++)u.setXY(k,(p.getX(k)+.7)/1.4,(p.getY(k)-7.05)/2.2);
  e.add(m.win,gg,[x,0,.03]);e.add(m.win,uvs(pln(1.4,1.65),1,.6),[x,5.65,.03],[0,0,0],1,'#a89a8c');
  e.add(trim,ring(.76,.68,6.99,8.55,.1),[x,0,.02]);
  const bar=(w,h,X0,Y0)=>{const g=box(w,h,.06);g.translate(0,Y0,0);flat(g.toNonIndexed());e.add(trim,flat(g),[x+X0,0,.06])};
  for(const o of[-.35,0,.35]){bar(.045,o?2.1:2.2,o,7.05+(o?1.05:1.1));bar(.045,1.65,o,5.65)}for(const y of[7.55,8.05,8.55,8.95])bar(y>8.6?1.15:1.38,.045,0,y);for(const y of[5.2,5.65,6.1])bar(1.4,.045,0,y);
  for(const y of[4.8,6.5,7.02])bar(1.5,.08,0,y);for(const o of[-.72,.72])bar(.08,1.72,o,5.65);
  glow(x-.75,4.6,.5,0,2);glow(x+.75,4.6,.5,0,2)}
 // fluted columns
 const fl=new T.CylinderGeometry(.21,.235,4.75,72,1,true);{const p=fl.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=1-.1*Math.pow(Math.abs(Math.sin(a*9)),.7);p.setX(i,x*k);p.setZ(i,z*k)}fl.computeVertexNormals()}
 for(const x of[-4.62,-1.54,1.54,4.62]){e.add(colM,fl,[x,6.95,.28]);e.add(colM,box(.62,.26,.62),[x,4.33,.28]);e.add(colM,tor(.25,.05),[x,4.55,.28],[PI/2,0,0]);
  e.add(colM,cyl(.33,.2,.42,24),[x,9.52,.28]);for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=i/8*PI*2+r*.39;e.add(colM,sph(.09,8,6),[x+Math.cos(a)*(.24+r*.07),9.42+r*.17,.28+Math.sin(a)*(.24+r*.07)],[0,-a,.5],[.5,1.25,.8])}
  for(const s of[-1,1])e.add(colM,tor(.075,.03,6,16),[x+s*.27,9.68,.55]);e.add(colM,box(.72,.1,.72),[x,9.79,.28])}
 // cornice with dentils
 for(const [w,h,d,y] of [[11.4,.3,.75,9.98],[11.7,.14,1.0,10.2],[12,.1,1.25,10.44],[12.2,.16,1.4,10.58]])e.add(m.stone,box(w,h,d),[0,y,.1]);for(let i=0;i<58;i++)e.add(m.stone,box(.1,.13,.14),[-5.7+i*.2,10.33,.62],[0,0,0],1,'#fff1d6');
 for(let i=0;i<9;i++){glow(-5.1+i*1.275,10.02,.72,'#ffd28a',0);e.add(m.glow,box(.14,.03,.1),[-5.1+i*1.275,9.83,.42],[0,0,0],1,'#ffe9bf')}
 for(const s of[-1,1])e.add(m.stone,box(.95,6,.4),[s*5.1,7,-.2]);
 // wing with the logo sign, neighbour block
 e.add(m.stone,box(3,6.6,.5),[-7.05,3.3,-.3],[0,0,0],1,'#a99c88');e.add(m.dark,box(6,7.6,.6),[8.7,3.8,-.5]);for(let i=0;i<20;i++)e.add(m.plain,box(.08,2,.05),[6.6+i*.24,5.3,-.17],[0,0,0],1,'#6b3f28');
 // plinth, terrace, steps
 e.add(m.granite,uvs(box(9.6,.9,.2),6,1),[-1,.45,3.9]);e.add(m.granite,box(11,.04,4),[0,.9,2],[0,0,0],1,'#8d8f90');e.add(m.granite,box(.2,.9,2),[6.35,.45,4.4]);
 for(let i=0;i<6;i++)e.add(m.granite,box(2.4,.15,.36),[5.05,.075+i*.15,5.75-i*.33],[0,0,0],1,'#c9cccd');
 // front glazing with the interlocking ring lattice
 const xs=[];for(let x=-5.4;x<=5.5;x+=.9)xs.push(x);for(const x of xs)if(!(x>2.6&&x<4))e.add(m.metal,box(.05,3,.07),[x,2.4,0]);
 for(const x of xs){if(x>5.3)continue;const c=x+.45;if(c>2.6&&c<4.2)continue;for(const y of[1.55,3.2])for(const o of c>4.7?[0]:[0,.45])e.add(m.metal,tor(.43,.014,5,36),[c+o-.22,y,.02],[0,0,0],[1,.5,1]);e.add(m.glass,pln(.88,3),[c,2.4,-.02])}
 for(const y of[.95,2.35,3.88])e.add(m.metal,box(7.9,.05,.07),[-1.45,y,0]);e.add(m.metal,box(1.3,.05,.07),[4.8,2.35,0]);e.add(m.wood,box(.12,3,.2),[2.6,2.4,0]);e.add(m.wood,box(.12,3,.2),[4.2,2.4,0]);e.add(m.wood,box(1.72,.14,.2),[3.4,3.85,0]);
 for(const [x,r] of [[2.56,PI-.2],[4.24,.2]]){e.at(x,.9,.13,-r);e.add(m.wood,box(.75,2.8,.05),[.38,1.42,0],[0,0,0],1,'#c08a60');e.add(m.gold,cyl(.015,.015,.7),[.66,1.3,.06]);e.at(0,0,0)}
 // canopy
 e.add(m.stone,box(11.4,.07,3.6),[0,4.0,1.95],[.06,0,0],1,'#c7ab80');e.add(m.stone,box(11.4,.2,.05),[0,3.86,3.72],[0,0,0],1,'#a88a62');
 // railing and lamp posts
 for(let x=-5.7;x<3.75;x+=.17)e.add(m.dark,cyl(.011,.011,.8,5),[x,1.32,3.88]);for(const y of[.98,1.72])e.add(m.dark,box(9.5,.035,.04),[-1,y,3.88]);
 const lamp=(x,y,z)=>{e.add(m.glow,cyl(.1,.06,.22,6),[x,y,z],[0,0,0],1,'#ffd28c');e.add(m.dark,cyl(.03,.13,.1,6),[x,y+.16,z]);e.add(m.dark,cyl(.07,.04,.04,6),[x,y-.13,z]);for(let i=0;i<6;i++){const a=i*PI/3;e.add(m.dark,box(.012,.23,.012),[x+Math.sin(a)*.085,y,z+Math.cos(a)*.085])}glow(x,y,z+.1,'#ffb35c',1)};
 for(const x of[-5,-2.1,.8,3.62]){e.add(m.dark,cyl(.03,.045,2.1,8),[x,1.95,3.88]);lamp(x,3.22,3.88);for(const s of[-1,1]){e.add(m.dark,tor(.13,.013,5,14,PI),[x+s*.13,2.86,3.88],[0,0,PI]);lamp(x+s*.26,2.98,3.88)}}
 // marigold garland along the canopy
 const bd=sph(.045,7,5);for(let k=0;k<6;k++)for(let i=0;i<34;i++){const t=i/34;e.add(m.plain,bd,[-5.6+(k+t)*1.86,3.8-Math.sin(t*PI)*.24,3.78],[0,0,0],1,i%7==0?'#e6c02a':'#e8761a')}
 // palms
 const fr=(()=>{const v=[],n=26;const P=t=>[t*1.05,Math.sin(t*2.1)*.62-t*t*.28];for(let i=1;i<n;i++){const t=i/n,[x,y]=P(t),l=.36*Math.sin(Math.min(1,t*1.25+.12)*PI*.86)+.05;for(const s of[-1,1])v.push(x,y,0, x+.035,y,0, x+l*.62,y-.13-l*.25,s*l)}for(let i=0;i<10;i++){const a=P(i/10),b=P((i+1)/10);v.push(a[0],a[1],-.01,b[0],b[1],0,a[0],a[1],.01)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2));g.computeVertexNormals();return g})();
 for(const [x,y,z,s] of [[-5.3,.9,3.3,1],[-3.6,.9,3.4,.9],[-.7,.9,3.4,.95],[2,.9,3.35,.9],[3.55,0,4.7,1.15],[6.9,0,4.9,1.1],[-6.8,0,4.3,1.25]]){e.at(x,y,z,rnd()*6,s);e.add(m.dark,cyl(.2,.15,.36,14),[0,.18,0]);for(let i=0;i<11;i++)e.add(m.leaf,fr,[0,.35,0],[0,i*2.4,.15+.5*rnd()],.75+rnd()*.35,['#2f6b3a','#3f7f3d','#5a9348'][i%3])}e.at(0,0,0);
 // sign
 const F=new Font(signFont),txt=(t,s,d,b)=>{const g=new TextGeometry(t,{font:F,size:s,depth:d,curveSegments:5,bevelEnabled:true,bevelSize:b,bevelThickness:.02,bevelSegments:2});g.computeBoundingBox();return g};
 let sx=-5.05;for(const [t,s] of [['M',1],['OON',.74],['P',1],['ALACE',.74]]){const g=txt(t,s,.12,.034);if(t=='P')sx+=.34;e.add(m.sign,g,[sx,4.06,2.9]);sx+=g.boundingBox.max.x+.09}
 e.add(m.sign,txt('FAMILY RESTAURANT',.34,.06,.018),[sx+.25,4.08,2.9]);for(let i=0;i<7;i++)glow(-4.8+i*.9,4.4,2.8,'#5a3204',1);
}
await tick();const extG=ext.build();S.add(extG);
// logo sign
const lt=new T.TextureLoader().load(logoURL,()=>{dirty=9});lt.colorSpace=T.SRGBColorSpace;
{const p=new T.Mesh(pln(2.35,2.0),new T.MeshBasicMaterial({map:lt,transparent:true}));p.position.set(-7,5.1,.05);extG.add(p);glow(-7,5.1,.02,'#8fd8c4',2);glow(-7,5.1,.02,'#c9e8df',2)}
// road over a mirrored copy of the building = wet street
const refl=extG.clone();refl.scale.y=-1;S.add(refl);
const road=new T.Mesh(pln(70,40),new T.MeshStandardMaterial({color:'#12181b',transparent:true,opacity:.72,roughness:.55}));road.rotation.x=-PI/2;road.position.set(0,0,24);S.add(road);
const under=new T.Mesh(pln(70,30),new T.MeshBasicMaterial({color:'#0f1a20'}));under.position.set(0,-15,-2);S.add(under);
const kerb=new T.Mesh(box(26,.12,.3),new T.MeshStandardMaterial({color:'#6d6a63',roughness:.8}));kerb.position.set(0,.06,7);S.add(kerb);
const moon=new T.Mesh(pln(6.4,6.4),new T.MeshBasicMaterial({map:tx.moon,transparent:true,toneMapped:false}));moon.position.set(-19,20.5,-26);moon.lookAt(0,2,18);S.add(moon);
const mh=new T.Mesh(pln(22,22),new T.MeshBasicMaterial({map:X.radial([[0,'rgba(220,228,214,.5)'],[.3,'rgba(170,200,196,.2)'],[1,'rgba(120,170,170,0)']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));mh.position.set(-19.2,20.6,-26.5);mh.lookAt(0,2,18);S.add(mh);
// paper lanterns that sway
const sway=[];const lg=lathe([[.02,-.24],[.12,-.21],[.21,-.1],[.235,0],[.21,.1],[.12,.21],[.02,.24]],18);
[['#e8762a',-4.3],['#a3264a',-2.9],['#e9b92c',-1.4],['#e8762a',.1],['#a3264a',1.6],['#e9b92c',3]].forEach(([c,x],i)=>{const g=new T.Group();g.position.set(x,3.85,2.7);const a=new T.Mesh(lg,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.9,roughness:.9}));a.position.y=-.5-i%2*.18;const s=new T.Mesh(cyl(.005,.005,.5,4),m.dark);s.position.y=-.2;const t=new T.Mesh(cyl(.012,.03,.22,6),new T.MeshStandardMaterial({color:c}));t.position.y=a.position.y-.34;g.add(a,s,t);S.add(g);sway.push([g,i*1.3])});

// ================= INSIDE (floor sits at .9) =================
const I=new Batch(.9),U=new Batch(.9),D={},K={},TB=[];let i=I;U.at(0,0,0);
const placeRef={};
{i.at(0,0,0);const L=14;
 i.add(m.floor,uvs(pln(11,L),5.5,7),[0,.005,-L/2],[-PI/2,0,0]);
 i.add(m.dam,uvs(pln(L,3.5),8,2),[-5.5,1.75,-L/2],[0,PI/2,0]);i.add(m.dam,uvs(pln(11,3.5),6.3,2),[0,1.75,-L]);
 const gw=pln(L,3.5);i.add(m.green,gw,[5.5,1.75,-L/2],[0,-PI/2,0]);
 i=U;i.add(m.plaster,pln(11,L),[0,3.5,-L/2],[PI/2,0,0]);for(let k=0;k<5;k++)i.add(m.plaster,box(11,.26,.34),[0,3.38,-1.4-k*2.8]);for(const x of[-5.42,5.42])i.add(m.plaster,box(.18,.2,L),[x,3.4,-L/2]);i.add(m.plaster,box(11,.2,.18),[0,3.4,-L+.08]);
 // recessed spots
 for(let k=0;k<6;k++)for(const x of[-4.6,-1.4,1.6,4.5]){i.add(m.glow,cyl(.06,.06,.02,14),[x,3.49,-2.6-k*2.05],[0,0,0],1,'#fff0cf')}
 i=I;
 // benches
 const bench=(mt,rep,sc)=>{i.add(m.wood,box(.6,.14,1),[.36,.09,0],[0,0,0],[1,1,sc]);i.add(mt==m.bench?m.seat:mt,uvs(box(.62,.32,1),1,rep),[.36,.32,0],[0,0,0],[1,1,sc]);i.add(mt,uvs(box(.16,.72,1),rep,1),[.12,.8,0],[0,0,-.1],[1,1,sc]);i.add(mt,uvs(cyl(.085,.085,1,14),1,rep),[.09,1.16,0],[PI/2,0,0],[1,sc,1])};
 i.at(-5.5,0,-6.4);bench(m.bench,46,10.4);i.at(5.5,0,-8.2,PI);bench(m.tan,7,9.4);i.at(.2,0,-14,-PI/2);bench(m.mustard,5,6.4);
 // gold mirrors
 const mir=(z)=>{i.at(-5.46,1.42,z,PI/2);i.add(m.mirror,pln(.86,1.5),[0,.72,.03]);for(const s of[-1,1]){i.add(m.gold,box(.13,1.62,.09),[s*.5,.72,.04]);i.add(m.gold,cyl(.035,.035,1.6,8),[s*.42,.72,.09]);for(let k=0;k<9;k++)i.add(m.gold,sph(.03,8,6),[s*.52,.05+k*.17,.1])}
  for(const [y,d] of [[1.52,1],[-.08,-1]]){i.add(m.gold,box(1.13,.12,.09),[0,y,.04]);for(const s of[-1,1]){for(const [x,yy,r,a] of [[.42,.1,.1,0],[.26,.17,.085,1],[.11,.24,.075,2]]){i.add(m.gold,tor(r,.032,7,20,4.6),[s*x,y+d*yy,.08],[0,0,a*.8+(s<0?1.6:0)]);i.add(m.gold,sph(.032,8,6),[s*x,y+d*yy,.1])}for(let k=0;k<4;k++)i.add(m.gold,sph(.07,8,6),[s*(.1+k*.13),y+d*(.13-k*.02),.06],[0,0,s*(.5+k*.25)],[.4,1.3,.5])}i.add(m.gold,sph(.1,12,8),[0,y+d*.27,.07],[0,0,0],[.75,1.3,.5])}};
 for(const z of[-2.9,-5.1,-7.6,-9.9,-12.1])mir(z);
 // plaster rosettes
 for(const x of[-3.1,.2,3.4]){i.at(x,2.12,-13.96);i.add(m.plaster,tor(.8,.06,10,56));i.add(m.plaster,tor(.7,.028,8,56));i.add(m.plaster,cyl(.78,.78,.05,56),[0,0,.0],[PI/2,0,0],1,'#e4d9cc');for(const [n,r,l,w] of [[24,.5,.17,.045],[16,.29,.14,.05],[10,.13,.08,.04]])for(let k=0;k<n;k++){const a=k/n*PI*2;i.add(m.plaster,sph(1,8,6),[Math.cos(a)*r,Math.sin(a)*r,.04],[0,0,a],[l,w,.05])}i.add(m.plaster,sph(.075),[0,0,.05])}
 // arch mirrors on the green wall
 for(const z of[-4.9,-8.1,-11.3]){i.at(5.46,1.28,z,-PI/2);const w=.52,h=1.05,s=new T.Shape();s.moveTo(-w,0);s.lineTo(-w,h);s.absarc(0,h,w,PI,0,true);s.lineTo(w,0);i.add(m.mirror,new T.ShapeGeometry(s,24),[0,0,.03]);i.add(m.gold,tor(w+.03,.035,8,36,PI),[0,h,.04]);for(const q of[-1,1])i.add(m.gold,cyl(.035,.035,h,8),[q*(w+.03),h/2,.04]);i.add(m.gold,box(2*w+.2,.06,.08),[0,0,.04]);for(const q of[-.17,.17])i.add(m.gold,cyl(.012,.012,1.5,6),[q,.75,.04]);i.add(m.gold,cyl(.012,.012,1.02,6),[0,h,.04],[0,0,PI/2])}
 // tableware
 const plate=lathe([[0,.006],[.075,.006],[.085,.012],[.125,.022],[.128,.026],[.085,.018],[.07,.012],[0,.012]],30),tumb=lathe([[0,.004],[.03,.004],[.032,.0],[.04,.115],[.037,.115],[.03,.012],[0,.012]],16),nap=cyl(.002,.055,.15,4,true);
 const place=(x,y,z,r,dry)=>{const q=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,r,0)),V(1,1,1)),o=i.base.clone();i.base.multiply(q);i.add(m.china,plate);i.add(m.steel,box(.014,.004,.17),[.05,.03,.01],[0,.35,0]);i.add(m.steel,sph(.02,10,6),[.085,.03,-.075],[0,.35,0],[.8,.2,1.3]);i.add(m.steel,box(.014,.004,.17),[.02,.03,.02],[0,.2,0]);if(!dry)i.add(m.tumbler,tumb,[.17,0,-.09]);i.base.copy(o)};
 placeRef.place=place;const table=(x,z,w,l,hero,rot=0)=>{const T0={x,z,w,l,rot,ware:new Batch(.9)};TB.push(T0);i.at(x,0,z,rot);i.add(m.blob,pln(w*2,l*1.7),[0,.012,0],[-PI/2,0,0]);i.add(m.wood,uvs(box(w,.05,l),1,1),[0,.735,0]);i.add(m.runner,uvs(pln(w-.12,l-.12),1,(l-.12)/.115),[0,.763,0],[-PI/2,0,0]);i.add(m.dark,cyl(.04,.04,.7),[0,.36,0]);i.add(m.dark,box(w*.62,.03,.09),[0,.02,0]);i.add(m.dark,box(.09,.03,l*.55),[0,.02,0]);
  if(!hero){const back=i;i=T0.ware;i.at(x,0,z,rot);for(const s of[-1,1])for(const t of l>1.1?[-.36,.36]:[0])place(s*(w/2-.2),.766,t*l*.62,s>0?PI/2:-PI/2);i.add(m.wood,box(.05,.1,.16),[0,.82,0]);for(let k=0;k<3;k++)i.add(m.china,nap,[0,.87+.01*k,-.05+k*.05],[.15*(k-1),k,.1],[.8,1,.8]);i=back}};
 const chair=(x,z,r)=>{i.at(x,0,z,r);i.add(m.blob,pln(.9,.9),[0,.011,0],[-PI/2,0,0]);for(const [a,b] of [[-.19,.19],[.19,.19],[-.19,-.19],[.19,-.19]])i.add(m.wood,cyl(.024,.014,.44,8),[a,.22,b],[b<0?.08:0,0,0]);i.add(m.wood,box(.47,.05,.46),[0,.43,0]);i.add(m.pat,uvs(box(.44,.08,.43),1,1),[0,.48,.005]);
  const s=new T.Shape();s.moveTo(-.18,0);s.bezierCurveTo(-.25,.2,-.25,.42,-.2,.52);s.quadraticCurveTo(0,.62,.2,.52);s.bezierCurveTo(.25,.42,.25,.2,.18,0);const g=new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelSize:.03,bevelThickness:.012,bevelSegments:2,curveSegments:10});i.add(m.wood,g,[0,.5,-.24],[-.13,0,0]);const g2=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.01,bevelThickness:.02,bevelSegments:2,curveSegments:10});i.add(m.pat,uvs(g2,1.8,1.8),[0,.535,-.185],[-.13,0,0],[.84,.86,1]);i.add(m.pat,uvs(g2,1.8,1.8),[0,.535,-.275],[-.13,0,0],[.84,.86,1])};
 for(const z of[-2.5,-4.35,-8.95,-10.8]){table(-4.15,z,.95,1.3);chair(-3.25,z-.33,-PI/2);chair(-3.25,z+.33,-PI/2)}
 for(const z of[-4.6,-6.7,-8.8,-10.9]){table(4.2,z,.95,1.3);chair(3.3,z-.33,PI/2);chair(3.3,z+.33,PI/2)}
 for(const x of[-1.7,.4,2.3]){table(x,-12.75,.85,1.2,false,PI/2);chair(x-.3,-11.95,PI);chair(x+.3,-11.95,PI)}
 for(const x of[-.4]){table(x,-9.3,.95,1.3);for(const s of[-1,1])for(const t of[-.33,.33])chair(x+s*.82,-9.3+t,-s*PI/2)}
 // stacked ceramic lamps
 const pal=['#d9641f','#24466f','#e9a11f','#2f6a55','#b9391f'],bead=(r,h)=>lathe([[.02,-h],[r*.8,-h*.8],[r,-h*.15],[r*.97,h*.25],[r*.6,h*.85],[.02,h]],26);
 i=U;const pend=(x,z,k,dr=0)=>{i.at(x,2.02-dr,z);i.add(m.plain,cyl(.012,.012,1.6+dr,6),[0,1.05+dr*.5-.1,0],[0,0,0],1,'#8f2b22');let y=0;[[.17,.1],[.11,.045],[.135,.055],[.085,.04],[.1,.04],[.05,.035]].forEach(([r,h],n)=>{y+=h;i.add(m.ceramic,bead(r,h),[0,y,0],[0,0,0],1,pal[(k+n)%5]);y+=h*.82});i.add(m.glow,cyl(.1,.1,.012,20),[0,.012,0],[0,0,0],1,'#ffd79a');glow(x,2.88-dr,z,'#a05a18',1)};
 [[-4.1,-2.5],[-4.1,-4.35],[-4.35,-7.3,.1],[-4.1,-8.95],[-4.1,-10.8],[4.2,-4.6],[4.2,-6.7],[4.2,-8.8],[4.2,-10.9],[-.4,-9.1],[-1.7,-12.7],[.4,-12.7],[2.3,-12.7]].forEach(([x,z,d],k)=>pend(x,z,k*2+(k%3),(d||0)+(k%2)*.14));
 // hanging greenery by the entrance
 const lf=new T.CircleGeometry(.05,5);for(let k=0;k<1500;k++){const x=-2.2+rnd()*4.6,dp=Math.pow(rnd(),2)*.75;i.at(0,0,0);i.add(m.leaf,lf,[x,3.45-dp,-2.1-rnd()*.8],[rnd()*2,rnd()*6,rnd()*3],[.4,.95,1],['#2f5a2c','#47783a','#6d9a4a','#274b2b'][k%4])}

 i=I;
 // ===== the laid table =====
 const hx=-4.0,hz=-6.6,ty=.765;table(hx,hz,1.05,2.05,true);i=TB[TB.length-1].ware;
 const spot=(id,x,z)=>{i.at(hx+x,ty,hz+z);D[id]=V(hx+x,ty+.98,hz+z)};
 const leafs=(n,r,y)=>{for(let k=0;k<n;k++){const a=rnd()*6.28,q=Math.sqrt(rnd())*r;i.add(m.leaf,lf,[Math.cos(a)*q,y+.004+rnd()*.006,Math.sin(a)*q],[-PI/2+rnd()*.7-.35,rnd()*.7-.35,rnd()*6],[.22,.3,.3],k%2?'#3f7a2c':'#5d9a3b')}};
 // dal makhani in a hammered copper bucket
 const dalT=M({map:X.curry('#4a2113',['#30130a','#6b3420','#7e452a'],2.2),roughness:.3},both);
 K.dal=()=>{i.add(m.copper,uvs(lathe([[0,0],[.075,0],[.08,.012],[.05,.025],[.055,.035],[.085,.06],[.112,.19],[.122,.195],[.116,.2],[.106,.19],[.08,.07],[0,.06]],44),3,2));i.add(dalT,new T.CircleGeometry(.107,40),[0,.176,0],[-PI/2,0,0]);i.add(m.wet,box(.03,.014,.03),[.004,.184,.004],[0,.5,.05],1,'#ffe07a');i.add(m.copper,tor(.115,.006,6,30,PI),[0,.195,0],[-.75,0,0]);};spot('dal',.1,-.58);K.dal();
 // butter chicken in a kadhai
 const bcT=M({map:X.curry('#d8501a',['#c03c10','#ee7a34','#f29a55'],2.6),roughness:.28},both);
 K.butter=()=>{i.add(m.steel,lathe([[0,0],[.06,0],[.12,.03],[.158,.085],[.168,.088],[.164,.094],[.152,.088],[.11,.04],[0,.02]],44));i.add(bcT,new T.CircleGeometry(.15,44),[0,.078,0],[-PI/2,0,0]);for(const s of[-1,1])i.add(m.gold,tor(.04,.009,8,18,PI),[s*.163,.09,0],[0,PI/2,0],[1,1.1,1]);for(let k=0;k<8;k++){const a=k*2.4,r=.03+k*.011;i.add(m.meat,new T.IcosahedronGeometry(.028,2),[Math.cos(a)*r,.08,Math.sin(a)*r],[k,k,0],[1.3,.62,.95],k%2?'#ffd0a0':'#ffb890')}leafs(14,.11,.092);};spot('butter',-.14,-.1);K.butter();
 // chicken biryani in a copper handi
 K.biryani=()=>{i.add(m.copper,uvs(lathe([[0,0],[.09,0],[.135,.035],[.142,.075],[.12,.108],[.132,.122],[.126,.126],[.112,.11],[.12,.07],[0,.05]],44),4,1.4));
 i.add(m.plain,sph(.116,26,10),[0,.098,0],[0,0,0],[1,.36,1],'#c98a35');const gr=new T.CapsuleGeometry(.0034,.013,2,5);for(let k=0;k<620;k++){const a=rnd()*6.283,q=Math.sqrt(rnd())*.112,y=.1+Math.sqrt(Math.max(0,1-(q/.118)**2))*.04;i.add(m.plain,gr,[Math.cos(a)*q,y,Math.sin(a)*q],[rnd()*3,rnd()*3,1.2+rnd()*.7],1,['#f3e3b8','#e9b04a','#f6ecd2','#d98a2a','#c47427'][k%5])}
 const leg=lathe([[0,0],[.028,.01],[.036,.035],[.03,.065],[.013,.095],[.009,.12],[.014,.128],[0,.134]],16);i.add(m.meat,leg,[.045,.142,-.045],[0,.5,1.42],.92);i.add(m.meat,leg,[-.06,.142,.0],[0,.9,-1.42],.95);i.add(m.meat,leg,[.06,.14,.045],[0,-.5,1.4],.82);leafs(10,.09,.15);};spot('biryani',.2,.1);K.biryani();
 // naan basket
 const nT=K.nT=M({map:tx.naan,roughness:.8,side:T.DoubleSide},both);K.naan=()=>{for(let k=0;k<7;k++)i.add(m.plain,tor(.15+k*.005,.009,6,44),[0,.01+k*.012,0],[PI/2,0,0],[1.18,.82,1],k%2?'#a4672f':'#c98d4e');for(let k=0;k<40;k++){const a=k/40*6.283;i.add(m.plain,cyl(.004,.004,.07,5),[Math.cos(a)*.182*1.0,.05,Math.sin(a)*.128*1.03],[0,0,0],1,'#8d5526')}i.add(m.plain,cyl(.15,.14,.01,30),[0,.012,0],[0,0,0],[1.15,1,.8],'#8d5526');
 const ng=(()=>{const g=new T.CircleGeometry(.12,40,0,PI*2);const g2=new T.RingGeometry(.001,.12,40,9),p=g2.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k);p.setX(k,x*(y>0?1-.35*y/.12:1));p.setZ(k,Math.sin(x*42)*.006+Math.cos(y*37+x*20)*.007-(x*x+y*y)*1.1)}g2.computeVertexNormals();return g2})();
 i.add(m.china,lathe([[0,.03],[.12,.035],[.155,.085],[.16,.092]],24),[0,0,0],[0,.3,0],[1.12,1,.8],'#f3ead6');
 [[-.09,.085,.03,-1.15,.5,.1],[-.045,.1,-.01,-1.05,.25,1.7],[0,.11,.02,-1.1,0,3.1],[.05,.105,-.02,-1.0,-.25,4.4],[.095,.09,.02,-1.15,-.5,.9],[.02,.12,.04,-1.35,-.1,2.2]].forEach(([x,y,z,a,b,c])=>i.add(nT,ng,[x,y,z],[a,b,c]));};spot('naan',-.17,.58);K.naan();
 // gulab jamun
 K.gulab=()=>{i.add(m.china,lathe([[0,0],[.045,0],[.045,.012],[.07,.022],[.108,.07],[.112,.072],[.108,.077],[.065,.034],[0,.026]],44));i.add(m.wet,new T.CircleGeometry(.088,36),[0,.05,0],[-PI/2,0,0],1,'#b8641a');for(const [x,y,z] of [[-.045,.062,.01],[.04,.062,.03],[.03,.062,-.045],[-.02,.062,-.055],[-.012,.062,.058],[.002,.096,.0]])i.add(m.wet,sph(.032,22,16),[x,y,z],[0,0,0],[1,.92,1],'#6e2a0c');for(let k=0;k<12;k++)i.add(m.plain,box(.012,.002,.004),[rnd()*.05-.025,.127-rnd()*.006,rnd()*.03-.015],[0,rnd()*3,.2],1,'#7fa04a');};spot('gulab',.26,.62);K.gulab();
 // places round it
 i.at(hx,0,hz);place(.36,ty,-.22,PI/2);place(-.38,ty,.22,-PI/2);place(-.36,ty,-.72,-PI/2);place(.37,ty,.86,PI/2,1);i=I;
 Object.assign(placeRef,{table,chair,bench,pend});
 addDishes({T,m,X,K,M,both,rnd,box,cyl,sph,tor,lathe,uvs,leafs,get:()=>i});
}
await tick();const inG=I.build();S.add(inG);const roof=U.build();S.add(roof);await tick();const ground=new T.Group();ground.add(inG);S.add(ground);
i=new Batch(.9);for(const t of[-.62,0,.62])placeRef.chair(-3.05,-6.6+t,-PI/2);const heroCh=i.build();i=I;ground.add(heroCh);heroCh.visible=false;
// ---- tables a guest can sit at. Local x runs across the table, local z along it.
{const hero=TB.pop();TB.splice(2,0,hero)}
const F=[{g:ground,roof:[roof]},null,null,null],level=n=>n>22?3:n>13?2:0;
// all place settings of a floor in one piece; single tables are only drawn apart while a guest is seated
const together=(l,f)=>{const a=new Batch();for(const t of l)for(const [k,g] of t.ware.m){if(!a.m.has(k))a.m.set(k,[]);a.m.get(k).push(...g.map(q=>q.clone()))}F[f].all=a.build();F[f].g.add(F[f].all)};
const setup=(t,k,f)=>{t.f=f;t.g=t.ware.build();F[f].g.add(t.g);t.n=k+1;t.o=new T.Object3D();t.o.position.set(t.x,.9,t.z);t.o.rotation.y=t.rot;t.o.updateMatrixWorld();t.sofa=k<5||(k>12&&k<17)||(k>21&&k<25)?-1:1;t.o.visible=true;
 const hit=new T.Mesh(box(t.w+1.1,1.3,t.l+.3),new T.MeshBasicMaterial());hit.position.set(0,.6,0);hit.visible=false;t.o.add(hit);t.hit=hit;hit.userData.n=t.n;hit.updateMatrixWorld();
 const sp=new T.Sprite(new T.SpriteMaterial({map:X.numberTag(t.n),depthTest:false,transparent:true,toneMapped:false}));sp.scale.setScalar(.95);sp.position.set(t.x,2.15,t.z);sp.renderOrder=9;sp.visible=false;S.add(sp);t.tag=sp;S.add(t.o)};
together(TB,0);TB.forEach((t,k)=>{setup(t,k,0);t.g.visible=false});
// halos
const hm=[.75,1.5,3.6].map(s=>new T.PointsMaterial({size:s,map:X.radial([[0,'rgba(255,255,255,.95)'],[.12,'rgba(255,255,255,.5)'],[.4,'rgba(255,255,255,.12)'],[1,'rgba(255,255,255,0)']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,opacity:s>3?.24:.6}));
const H=hal.map((l,k)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(p=>p.slice(0,3)),3));g.setAttribute('color',new T.Float32BufferAttribute(l.flatMap(p=>{const c=C(p[3]||'#000');return[c.r,c.g,c.b]}),3));const p=new T.Points(g,hm[k]);p.renderOrder=3;S.add(p);return p});

// ---- lights
const hemi=new T.HemisphereLight('#9fc3d6','#4a3a2c',.55);S.add(hemi);
const pts=[];const pt=(x,y,z,i,d,c='#ffcf94')=>{const l=new T.PointLight(c,i,d,1.7);l.position.set(x,y,z);l.userData.c=c;pts.push(l);S.add(l)};
pt(-2.9,3.7,-3.2,9,9);pt(-2.7,3.7,-10,11,10);pt(2.7,3.7,-6.6,11,10);pt(.4,3.6,-12.4,8,8);pt(-3.4,3.1,3.2,6,8,'#ffb468');pt(3,3.2,3.2,7,8,'#ffb468');pt(5,2.6,6.6,5,6,'#ffc98a');
const up=new T.SpotLight('#ffe2b8',34,20,.75,.8,1.6);up.position.set(0,2.4,10.5);up.target.position.set(0,8.6,0);S.add(up,up.target);
const key=new T.SpotLight('#ffe3bd',26,6,.62,.7,1.6);key.position.set(-3.15,4.15,-5.9);key.target.position.set(-4.05,1.66,-6.65);key.castShadow=true;key.shadow.mapSize.set(small?1024:2048,small?1024:2048);key.shadow.camera.near=.4;key.shadow.camera.far=5;key.shadow.bias=-.0004;key.shadow.normalBias=.004;key.shadow.radius=4;S.add(key,key.target);
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;

// ---- facade light colours
const looks={tiranga:['#ff7a00','#ffe6bd','#00b83c'],white:['#ffd9a0','#ffd9a0','#ffd9a0'],purple:['#9a5cff','#c48bff','#9a5cff']};
function light(n){(looks[n]||looks.tiranga).forEach((c,b)=>{for(const k of['wall','trim']){bay[b][k].emissive.set(c);bay[b][k].emissiveIntensity=k=='wall'?.62:.95}
  const a=H[2].geometry.attributes.color,q=C(c);for(const o of[0,1])a.setXYZ(b*2+o,q.r,q.g,q.b);a.needsUpdate=true});dirty=9}

// ---- camera
const stops=[{p:[-.4,2.1,20.5],l:[-.4,5.35,0]},{p:[3.9,2.55,8.6],l:[2.1,3.0,0]},{p:[2.7,2.5,-1.0],l:[-3.2,1.95,-10]},{p:[-1.7,2.45,-5.4],l:[5.4,2.1,-8.4]},{p:[-2.35,3.0,-5.55],l:[-4.05,1.7,-6.6]}].map(s=>{const d=V(...s.l).sub(V(...s.p));return{p:V(...s.p),yaw:Math.atan2(-d.x,-d.z),pit:Math.atan2(d.y,Math.hypot(d.x,d.z))}});
for(let i=1;i<stops.length;i++){while(stops[i].yaw-stops[i-1].yaw>PI)stops[i].yaw-=2*PI;while(stops[i].yaw-stops[i-1].yaw<-PI)stops[i].yaw+=2*PI}
const mid={1.5:V(3.35,2.5,2.2)};const path=[new T.QuadraticBezierCurve3(stops[0].p,V(3.4,2.1,15),stops[1].p),new T.QuadraticBezierCurve3(stops[1].p,mid[1.5],stops[2].p),new T.QuadraticBezierCurve3(stops[2].p,V(1.2,2.5,-4.4),stops[3].p),new T.QuadraticBezierCurve3(stops[3].p,V(-1.4,2.9,-5.2),stops[4].p)];
const cur={p:stops[0].p.clone(),yaw:stops[0].yaw,pit:stops[0].pit},want={p:V(),yaw:0,pit:0};
let look=0,lookC=0,px=0,py=0,pxC=0,pyC=0,dish=null,W=1,Hh=1,snap=true;
const near=(a,b)=>{while(a-b>PI)a-=2*PI;while(a-b<-PI)a+=2*PI;return a};
let mode=null,seat=null,side=1,gaze='table',offT=[0,0],off=[0,0],fovT=0;const seatG=new T.Group();S.add(seatG);const live=new Map();
const steamT=X.radial([[0,'rgba(255,255,255,.5)'],[.5,'rgba(255,255,255,.16)'],[1,'rgba(255,255,255,0)']]);
let floor=0,station='all';const ST={all:[[2.5,2.75,-3.7],[-3.6,1.95,-8.6]],pass:[[0,2.75,-1.25],[0,1.86,-2.95]],curry:[[-2.2,2.5,-3.9],[-5.0,2.12,-6.6]],tandoor:[[-2.9,3.35,-11],[-3.85,1.75,-12.95]],wok:[[2.3,2.5,-4.0],[5.0,2.12,-6.6]],cold:[[2.4,2.6,-10.6],[3.1,1.8,-13.2]]};
const fovW=()=>!mode||mode=='pick'?(cam.aspect<1?56:42):(cam.aspect<1?66:58);
function aimSeat(){if(mode=='kitchen'){const [p,l]=ST[station]||ST.all;want.p.set(...p);const v=V(...l).sub(want.p),t=Math.max(0,1-cam.aspect);if(station!='all')want.p.addScaledVector(v,-.35*t);want.yaw=near(Math.atan2(-v.x,-v.z),cur.yaw);want.pit=Math.atan2(v.y,Math.hypot(v.x,v.z));return}
 if(mode=='pick'){const k=cam.aspect<1?1.3/Math.max(.45,cam.aspect)*.62:cam.aspect<1.4?1.15:1;want.p.set(0,.9+13.6*k,-7+9.6*k);const v=V(0,.9,-7.2).sub(want.p);want.yaw=near(0,cur.yaw);want.pit=Math.atan2(v.y,-v.z);return}
 const t=seat,sx=side*t.sofa,tall=Math.max(0,Math.min(.6,1.2-cam.aspect)),e=V(sx*(t.w/2+.4+tall*.7),1.24+tall*1.15,0),l=V(-sx*(gaze=='room'?2.2:.1),gaze=='room'?.95:.72,0);t.o.localToWorld(e);t.o.localToWorld(l);want.p.copy(e);const v=l.sub(e);want.yaw=near(Math.atan2(-v.x,-v.z),cur.yaw);want.pit=Math.atan2(v.y,Math.hypot(v.x,v.z))}
function aim(){if(mode)return aimSeat();let u=api.progress();const cuts=api.still();if(cuts)u=Math.round(u);const k=Math.min(3,Math.floor(u)),f=u-k,s=f*f*(3-2*f);
 if(dish&&u>3.5){const d=D[dish],asp=Math.max(1,.78/cam.aspect);want.p.copy(d).add(V(.56*asp,.44*asp,.34*asp));const v=V(d.x,d.y+.08,d.z).sub(want.p);want.yaw=near(Math.atan2(-v.x,-v.z),stops[4].yaw);want.pit=Math.atan2(v.y,Math.hypot(v.x,v.z))}
 else{path[k].getPoint(s,want.p);want.yaw=T.MathUtils.lerp(stops[k].yaw,stops[k+1].yaw,k==1?T.MathUtils.smoothstep(f,.66,1):s);want.pit=T.MathUtils.lerp(stops[k].pit,stops[k+1].pit,s);
  const tall=Math.max(0,1-cam.aspect);if(u<1)want.p.z+=tall*14*(1-s);if(u>3)want.p.add(V(.35,.42,.2).multiplyScalar(tall*s*1.2))}
 snap=snap||cuts;return u}
function resize(){const r=canvas.parentElement.getBoundingClientRect();W=Math.max(1,r.width|0);Hh=Math.max(1,r.height|0);R.setSize(W,Hh,false);composer.setSize(W,Hh);cam.aspect=W/Hh;offT=api.offset();off=[...offT];lens(1);dirty=3;snap=true}
function lens(e){const f=fovW();fovT=fovT?fovT+(f-fovT)*e:f;off[0]+=(offT[0]-off[0])*e;off[1]+=(offT[1]-off[1])*e;cam.fov=fovT;cam.setViewOffset(W,Hh,-off[0]*W,off[1]*Hh,W,Hh);cam.updateProjectionMatrix()}
let last=0,slow=0,vis=true,first=true;
function frame(t){requestAnimationFrame(frame);if(!vis||document.hidden){last=t;return}const dt=Math.min(mode?.12:.05,(t-last)/1000||.016);const raw=t-last;last=t;
 aim();const e=snap?1:1-Math.exp(-dt*(mode?2.6:5.2));const lensMove=Math.abs(offT[0]-off[0])+Math.abs(offT[1]-off[1])>.001||Math.abs(fovT-fovW())>.05;if(lensMove||snap)lens(snap?1:1-Math.exp(-dt*4));if(animate(t,dt)||lensMove)dirty=Math.max(dirty,2);snap=false;const mv=!api.still();
 const d0=cur.p.distanceToSquared(want.p)+Math.abs(cur.yaw-want.yaw)+Math.abs(cur.pit-want.pit)+Math.abs(look-lookC)+Math.abs(px-pxC)+Math.abs(py-pyC);
 if(d0<1e-5&&!mv&&dirty<=0)return;if(dirty>0)dirty--;
 cur.p.lerp(want.p,e);cur.yaw+=(want.yaw-cur.yaw)*e;cur.pit+=(want.pit-cur.pit)*e;const q=mv?1-Math.exp(-dt*6):1;lookC+=(look-lookC)*q;pxC+=((mv?px:0)-pxC)*q;pyC+=((mv?py:0)-pyC)*q;
 cam.position.copy(cur.p);cam.rotation.set(cur.pit-pyC*.025,cur.yaw+lookC-pxC*.05,0,'YXZ');
 if(mv)for(const [g,o] of sway){g.rotation.z=Math.sin(t*.0011+o)*.07;g.rotation.x=Math.cos(t*.0009+o)*.04}
 const inn=T.MathUtils.smoothstep(-cur.p.z,-4,1),fl=mode?floor:0;hemi.intensity=mode=='pick'?1:fl==1?.95:fl==3?.55:.5+inn*.12;hemi.color.set('#9fc3d6').lerp(C(fl==1?'#f4f7fb':fl==3?'#b9cfe0':'#fff0dc'),mode?1:inn);
 const doll=mode=='pick'||(mode=='sit'&&cur.p.y>4.2),street=!doll&&fl==0;F.forEach((f,k)=>{if(f){f.g.visible=k==fl;f.roof.forEach(q=>q.visible=k==fl&&!doll)}});extG.visible=street;H.forEach(h=>h.visible=street);sway.forEach(([g])=>g.visible=street);kerb.visible=street;heroCh.visible=!!mode;
 refl.visible=under.visible=road.visible=moon.visible=mh.visible=!mode&&cur.p.z>0;TB.forEach(t=>t.tag.visible=mode=='pick'&&t.f==floor);if(mv&&fl==1)F[1].flames.scale.y=1+Math.sin(t*.021)*.0016;
 bloom.strength=street?.48:.18;S.fog.density=street?.015:0;
 composer.render();if(first){first=false;api.ready()}
 if(raw>34&&raw<200)slow++;else slow=Math.max(0,slow-.5);if(slow>45&&dpr>.8){dpr=Math.max(.8,dpr*.8);R.setPixelRatio(dpr);R.setSize(W,Hh,false);composer.setSize(W,Hh);slow=0}}
light('tiranga');
// ---- serving. Each ordered dish is a model that glides down on to the table.
function build(kind,o){i=new Batch(0);i.at(0,0,0);(K[kind]||K.curry)(o||{});const g=i.build();i=I;return g}
const hot=['soup','curry','dal','butter','biryani','rice','noodles','sizzler','brownie','tikka','tandoori','seekh','momo','pasta','pizza','halwa'];
function goFloor(n){if(n!=floor)snap=true;floor=n;if(!F[n]){const ctx={T,Batch,M,m,X,K,TB,fn:placeRef,build,use:b=>{i=b},box,cyl,sph,tor,pln,uvs,lathe,logo:lt,moonT:tx.moon};F[n]={g:new T.Group(),roof:[]};if(n==3&&!F[2]){goFloor(2)}const old=TB.length;floor=n;const o=[0,kitchen,secondFloor,rooftop][n](ctx);i=I;Object.assign(F[n],o);S.add(o.g,...o.roof);together(TB.slice(old),n);TB.slice(old).forEach((t,k)=>{setup(t,old+k,n);t.g.visible=false})}
 pts.forEach(l=>{l.color.set(n==1?'#f2f4ff':l.userData.c);l.userData.i=l.userData.i||l.intensity;l.intensity=l.userData.i*(n==3?.55:1)})}
// plates of this order waiting on the kitchen pass
let passN=0;function toPass(list,n){const P=F[1].pass;P.children.slice().forEach(c=>{c.traverse(o=>o.geometry&&!o.isSprite&&o.geometry.dispose());P.remove(c)});const q=list.slice(0,16),per=q.length>8?Math.ceil(q.length/2):q.length,st=Math.min(.46,4.4/Math.max(1,per));q.forEach((d,k)=>{const g=build(d.kind,d.o),row=k/per|0;g.position.set((k%per-(per-1)/2)*st,0,q.length>8?(row?.17:-.16):.02);g.scale.setScalar(q.length>8?.72:.98);P.add(g)});
 if(n){const sp=new T.Sprite(new T.SpriteMaterial({map:X.numberTag(n),transparent:true,toneMapped:false}));sp.scale.setScalar(.2);sp.position.set(-Math.min(2.2,per*st/2+.14),.16,0);P.add(sp)}
 key.position.set(.5,4.2,-1.7);key.target.position.set(0,1.85,-2.95);key.target.updateMatrixWorld();R.shadowMap.needsUpdate=true}
const cardZ=()=>seat.l>1.6?.31:0;
function setTable(){seatG.clear();live.clear();TB.forEach(t=>t.g.visible=!!seat&&t!==seat);F.forEach(f=>{if(f&&f.all)f.all.visible=!seat});if(!seat)return;seatG.position.set(seat.x,.9+.765,seat.z);seatG.rotation.y=seat.rot;
 i=new Batch(0);const rows=seat.l>1.6?[-.62,0,.62]:[-.36,.36];for(const s of[-1,1])for(const z of rows){i.at(0,0,0);placeRef.place(s*(seat.w/2-.17),.002,z,s>0?PI/2:-PI/2)}
 i.at(seat.sofa*(seat.w/2-.14),.004,cardZ(),seat.sofa>0?PI/2+.12:-PI/2+.12);i.add(m.plain,box(.17,.012,.22),[0,.006,0],[0,0,0],1,'#3eb39c');i.add(m.plain,box(.146,.002,.196),[0,.013,0],[0,0,0],1,'#ece7cd');const g=i.build();i=I;seatG.add(g);
 const c=new T.Mesh(pln(.12,.103),new T.MeshBasicMaterial({map:lt,transparent:true}));c.rotation.set(-PI/2,0,0);const h=new T.Group();h.position.set(seat.sofa*(seat.w/2-.14),.019,cardZ());h.rotation.y=(seat.sofa>0?PI/2:-PI/2)+.12;h.add(c);seatG.add(h);
 key.target.position.set(seat.x,1.66,seat.z);const kp=V(-seat.sofa*.95,3.3,.75);seat.o.localToWorld(kp);key.position.copy(kp);key.target.updateMatrixWorld();R.shadowMap.needsUpdate=true}
function serve(list){if(!seat)return;const keys=new Set(list.map(d=>d.k));for(const [k,d] of live)if(!keys.has(k)){seatG.remove(d.g);d.g.traverse(o=>o.geometry&&o.geometry.dispose());live.delete(k)}
 const n=Math.min(list.length,seat.l>1.6?14:10),two=n>(seat.l>1.6?5:3),per=two?Math.ceil(n/2):n,len=seat.l-.16,step=Math.min(two?.27:.4,len/Math.max(1,per)),sc=Math.min(two?.66:.92,step/(two?.36:.38));
 list.slice(0,n).forEach((d,q)=>{const row=two?q>>1:q,x=two?(q%2?.112:-.112):0,z=(row-(per-1)/2)*step;let L=live.get(d.k);if(!L){L={g:build(d.kind,d.o),t:0};L.g.position.set(x,.5,z);L.g.rotation.y=-seat.sofa*PI/2+seat.rot*0;if(hot.includes(d.kind)){L.s=[0,1,2].map(j=>{const s=new T.Sprite(new T.SpriteMaterial({map:steamT,transparent:true,depthWrite:false,opacity:0}));L.g.add(s);return s})}seatG.add(L.g);live.set(d.k,L)}L.to=[x,z,sc]});
 for(const [k,L] of live)if(!list.slice(0,n).some(d=>d.k===k)){seatG.remove(L.g);live.delete(k)}dirty=9}
function animate(t,dt){let mv=false;const still=api.still(),e=still?1:1-Math.exp(-dt*5);for(const L of live.values()){const p=L.g.position,[x,z,sc]=L.to,d=Math.abs(p.x-x)+Math.abs(p.z-z)+p.y;if(d>.0008){p.x+=(x-p.x)*e;p.z+=(z-p.z)*e;p.y=p.y*(1-e);if(p.y<.0006)p.y=0;mv=true}const c=L.g.scale.x;L.g.scale.setScalar(L.t?c+(sc-c)*e:(L.t=1,still?sc:sc*.6));if(Math.abs(c-sc)>.002)mv=true;
  if(L.s)L.s.forEach((s,j)=>{const f=still?.4:((t*.00028+j/3)%1);s.position.set(Math.sin(f*5+j*2)*.02,.1+f*.24,0);s.scale.set(.09+f*.1,.12+f*.14,1);s.material.opacity=still?0:Math.sin(f*PI)*.3})}if(mv)R.shadowMap.needsUpdate=true;return mv}
const ray=new T.Raycaster(),pick=e=>{const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=1-(e.clientY-b.top)/b.height*2;ray.setFromCamera(new T.Vector2(x,y),cam);TB.forEach(t=>t.hit.visible=true);const h=ray.intersectObjects(TB.filter(t=>t.f==floor).map(t=>t.hit))[0];TB.forEach(t=>t.hit.visible=false);return h&&h.object.userData.n};
for(const k of['gold','mirror','steel','copper','tumbler','ceramic','china','wet','floor','meat'])m[k].envMap=env,m[k].envMapIntensity=({china:.55,wet:.55,floor:.55,meat:.6})[k]||1.15;
if(window.__bake){const rt=new T.WebGLCubeRenderTarget(256),cc=new T.CubeCamera(.1,40,rt);cc.position.set(-.6,2.5,-6.6);S.add(cc);m.mirror.visible=false;cc.update(R,S);m.mirror.visible=true;const c=document.createElement('canvas');c.width=1536;c.height=256;const g=c.getContext('2d'),buf=new Uint8Array(262144);for(let f=0;f<6;f++){R.readRenderTargetPixels(rt,0,0,256,256,buf,f);const d=g.createImageData(256,256);for(let i=0;i<buf.length;i++){const v=buf[i]/255;d.data[i]=i%4==3?255:255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)}g.putImageData(d,f*256,0)}window.__baked=c.toDataURL('image/png');S.remove(cc)}
addEventListener('resize',resize);resize();
new IntersectionObserver(e=>{vis=e[0].isIntersecting;dirty=3}).observe(canvas);
let drag=null;canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,look]});canvas.addEventListener('pointerup',e=>{if(!drag||Math.abs(e.clientX-drag[0])>7)return;if(mode=='pick'){const n=pick(e);n&&api.onTable(n)}else if(mode=='sit'){const b=canvas.getBoundingClientRect(),p=V(seat.sofa*(seat.w/2-.14),.78,cardZ());seat.o.localToWorld(p);p.project(cam);const dx=(p.x+1)/2*b.width-(e.clientX-b.left),dy=(1-p.y)/2*b.height-(e.clientY-b.top);if(Math.hypot(dx,dy)<b.height*.14)api.onCard()}});addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
addEventListener('pointermove',e=>{if(drag)look=T.MathUtils.clamp(drag[1]+(e.clientX-drag[0])/W*1.6,-1.1,1.1);else if(e.pointerType=='mouse'){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1}});
aim();cur.p.copy(want.p);cam.position.copy(cur.p);await R.compileAsync(S,cam);
requestAnimationFrame(frame);
return{light,
 pick:(f=0)=>{const was=mode;goFloor(f);mode='pick';seat=null;setTable();look=0;if(!was||was=='kitchen')snap=true;offT=api.offset();dirty=9},
 kitchen:(st,list,n)=>{const was=mode;goFloor(1);if(was!='kitchen')snap=true;mode='kitchen';seat=null;setTable();if(list)toPass(list,n);station=st;look=0;offT=api.offset();dirty=9},
 sit:n=>{const was=mode;goFloor(level(n));if(!was)snap=true;mode='sit';seat=TB[n-1];side=1;gaze='table';look=0;setTable();offT=api.offset();dirty=9},
 side:()=>{side*=-1;look=0;dirty=9},gaze:g=>{gaze=g;look=0;dirty=9},serve,frame:()=>{offT=api.offset();dirty=9},
 leave:()=>{goFloor(0);mode=null;seat=null;setTable();resize();key.position.set(-3.15,4.15,-5.9);key.target.position.set(-4.05,1.66,-6.65);key.target.updateMatrixWorld();R.shadowMap.needsUpdate=true;look=0;snap=true;dirty=9},
dish:id=>{dish=id;look=0;dirty=9},turn:d=>{look=d?T.MathUtils.clamp(look+d*.35,-1.1,1.1):0;dirty=9},wake:()=>{dirty=9},resize,jump:()=>{snap=true;dirty=9},info:()=>({programs:R.info.programs.length,calls:R.info.render.calls,tris:R.info.render.triangles,dpr})};
}
window.MoonPalaceScene=start;
