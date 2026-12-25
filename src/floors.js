// The upper levels, modelled from photos of the real rooms. Built only when a guest first goes there, so the page opens as fast as before.
// All use the same 11 x 14 m footprint as the ground floor; only one level is shown at a time.
export function secondFloor({T,Batch,M,m,X,fn,use,box,cyl,sph,tor,pln,uvs,lathe}){
 const PI=Math.PI,L=14,b=new Batch(.9),r=new Batch(.9),front=new Batch(.9),A=(...a)=>b.add(...a);use(b);b.at(0,0,0);
 const pan=M({map:X.panel(),roughness:.8}),fl=M({map:X.petals(),roughness:.4},{recv:1}),cream=M({color:'#e6d9bf',roughness:.85}),cloth=M({color:'#f3efe6',roughness:.9},{cast:1,recv:1});
 A(fl,uvs(pln(11,L),7,9),[0,.005,-L/2],[-PI/2,0,0]);
 A(M({map:X.mural(),roughness:.85}),pln(L,3.5),[-5.5,1.75,-L/2],[0,PI/2,0]);A(pan,uvs(pln(L,3.5),16,4),[5.5,1.75,-L/2],[0,-PI/2,0]);A(pan,uvs(pln(11,3.5),12.6,4),[0,1.75,-L]);
 // framed prints
 const pr=(k,x,y,z,ry,w)=>{b.at(x,y,z,ry);A(m.dark,box(w+.05,w*1.33+.05,.04));A(prints[k%6],pln(w,w*1.33),[0,0,.024])},prints=[0,1,2,3,4,5].map(k=>M({map:X.poster(k),roughness:.5}));
 [[-3.9,2.05,.34],[-3.35,2.15,.5],[-2.8,2.36,.32],[-2.8,1.86,.32],[-2.3,2.1,.36],[2.4,2.15,.42],[3,2.36,.34],[3,1.84,.34],[3.6,2.12,.46]].forEach(([x,y,w],k)=>pr(k,x,y,-13.95,0,w));[-1.9,-2.5,-5.1,-5.7,-8.1,-8.7,-11.3,-11.9].forEach((z,k)=>pr(k+2,5.44,2.2-(k%2)*.12,z,-PI/2,.4+(k%2)*.08));
 // tall arched mirror in a cream pier
 const mirror=(x,z,ry)=>{b.at(x,0,z,ry);A(cream,box(1.35,3.3,.16),[0,1.65,.08]);const s=new T.Shape();s.moveTo(-.42,.35);s.lineTo(-.42,2.4);s.quadraticCurveTo(-.3,2.44,-.27,2.56);s.quadraticCurveTo(0,2.86,.27,2.56);s.quadraticCurveTo(.3,2.44,.42,2.4);s.lineTo(.42,.35);A(m.mirror,new T.ShapeGeometry(s,20),[0,0,.17]);for(const q of[-1,1])A(m.plaster,box(.05,2.2,.04),[q*.47,1.4,.175])};mirror(0,-14,0);mirror(5.5,-6.9,-PI/2);
 // front wall with the three tall arched windows seen from the street
 {const s=new T.Shape();s.moveTo(-5.5,0);s.lineTo(5.5,0);s.lineTo(5.5,3.5);s.lineTo(-5.5,3.5);s.closePath();for(const x of[-3.07,0,3.07]){const h=new T.Path();h.moveTo(x-.75,.5);h.lineTo(x-.75,2.3);h.absarc(x,2.3,.75,PI,0,true);h.lineTo(x+.75,.5);h.closePath();s.holes.push(h)}
  front.at(0,0,0);front.add(cream,new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:26}),[0,0,-.2]);for(const x of[-3.07,0,3.07]){for(const o of[-.37,0,.37])front.add(m.plaster,box(.04,2.5,.05),[x+o,1.72,-.1]);for(const y of[.55,1.1,1.7,2.3])front.add(m.plaster,box(1.5,.04,.05),[x,y,-.1])}
  for(let k=0;k<70;k++){const a=Math.sin(k*12.9)*.5+.5,c=Math.sin(k*78.2)*.5+.5;front.add(m.glow,box(.05+a*.05,.07,.02),[-9+k*.26,.2+c*2.2*(.4+a*.6),7+a*4],[0,0,0],1,['#ffcf8a','#ffe9c4','#a8c8d8'][k%3])}}
 // cream beamed ceiling, brass lamps over the long tables
 r.at(0,0,0);r.add(cream,pln(11,L),[0,3.5,-L/2],[PI/2,0,0]);for(const z of[-.3,-6.6,-13.6])r.add(cream,box(11,.36,.7),[0,3.34,z]);for(const x of[-2.4,2.4])r.add(cream,box(.5,.3,L),[x,3.36,-L/2]);for(let k=0;k<6;k++)for(const x of[-4,4])r.add(m.glow,cyl(.05,.05,.02,14),[x,3.49,-1.8-k*2.2],[0,0,0],1,'#fff0cf');
 for(const z of[-4.3,-8.9]){r.at(.1,2.75,z);r.add(m.gold,cyl(.012,.012,.7,8),[0,.38,0]);for(const ry of[0,PI/3,-PI/3])r.add(m.gold,box(1.1,.03,.05),[0,.03,0],[0,ry,0]);for(let k=0;k<6;k++){const a=k*PI/3;r.add(m.gold,cyl(.05,.05,.17,20,true),[Math.cos(a)*.52,-.07,Math.sin(a)*.52]);r.add(m.glow,cyl(.043,.043,.02,16),[Math.cos(a)*.52,-.13,Math.sin(a)*.52],[0,0,0],1,'#ffe0a0')}}
 // leather tub chairs
 const tub=(x,z,ry)=>{b.at(x,0,z,ry);A(m.blob,pln(.95,.95),[0,.011,0],[-PI/2,0,0]);for(const [p,q] of [[-.18,.18],[.18,.18],[-.18,-.18],[.18,-.18]])A(m.wood,cyl(.022,.013,.4,8),[p,.2,q]);A(m.tan,cyl(.27,.25,.11,28),[0,.44,0]);
  const g=new T.LatheGeometry([[.25,.42],[.29,.46],[.315,.8],[.3,.83],[.275,.8],[.25,.5]].map(p=>new T.Vector2(...p)),26,PI*.56,PI*.88);A(m.tan,g);const e=new T.TorusGeometry(.305,.02,8,30,PI*1.0);A(m.wood,e,[0,.7,0],[PI/2,0,PI],[1.02,1.02,1])};
 // grey sofa under the mural
 b.at(-5.45,0,-6.2);fn.bench(m.seat,1,10);for(const z of[-2.4,-4.9,-7.4,-9.9]){fn.table(-4.2,z,.95,1.3);for(const t of[-.34,.34])tub(-3.25,z+t,-PI/2)}
 for(const z of[-4.3,-8.9]){fn.table(.1,z,1.05,2.4);for(const s of[-1,1])for(const t of[-.9,-.3,.3,.9])tub(.1+s*.88,z+t,-s*PI/2)}
 b.at(5.45,0,-6.3,PI);fn.bench(m.bench,40,9);for(const z of[-3.1,-6.3,-9.5]){fn.table(4.15,z,.95,1.3);for(const t of[-.34,.34])tub(3.22,z+t,PI/2)}
 // the buffet along the back wall
 for(const x of[-3.3,-1.15,1.15,3.3]){b.at(x,0,-13.3);A(cloth,box(1.9,.05,.8),[0,.8,0]);for(const s of[-1,1])A(cloth,box(1.9,.14,.012),[0,.74,s*.4]);A(m.dark,box(.07,.76,.07),[0,.4,0]);A(m.dark,box(.6,.03,.6),[0,.02,0])}
 const chafe=(x)=>{b.at(x,.825,-13.25);for(const p of[-1,1])for(const q of[-1,1]){A(m.steel,cyl(.014,.02,.24,10),[p*.25,.12,q*.17],[q*.12,0,-p*.12])}A(m.steel,box(.54,.09,.38),[0,.24,0]);A(m.steel,cyl(.19,.19,.54,30,false),[0,.285,0],[0,0,PI/2],[.72,1,1]);A(m.steel,tor(.05,.009,8,18,PI),[0,.42,.03]);A(m.steel,cyl(.04,.04,.05,16),[0,.03,0]);A(m.china,cyl(.11,.09,.012,26),[.02,.008,.31]);A(m.steel,box(.16,.008,.02),[.02,.02,.31],[0,.5,0])};for(const x of[-.75,.75,1.55,2.95,3.75])chafe(x);
 b.at(-3.95,.825,-13.3);A(m.dark,lathe([[0,0],[.17,0],[.19,.03],[.19,.3],[.16,.34],[0,.36]],34));A(m.steel,cyl(.02,.03,.04,12),[0,.38,0]);
 for(const [x,n] of [[-3.3,4],[-1.75,3]])for(let y=0;y<n;y++)for(let p=0;p<n-y;p++)for(let q=0;q<n-y;q++){b.at(x+(p-(n-y-1)/2)*.105,.83+y*.055,-13.3+(q-(n-y-1)/2)*.105);A(m.china,lathe([[.028,.055],[.03,.05],[.05,.004],[.047,0],[0,.05]],16))}
 b.at(-2.55,.83,-13.3);for(let k=0;k<16;k++)A(m.china,cyl(.13,.1,.012,28),[0,k*.013,0]);
 return{g:b.build(),roof:[r.build(),front.build()]}}

// open rooftop: black steel frame, checked floor, red sofas, potted plants, moon
export function rooftop({T,Batch,M,m,X,fn,use,box,cyl,sph,tor,pln,uvs,logo,moonT}){
 const PI=Math.PI,L=14,b=new Batch(.9),r=new Batch(.9),A=(...a)=>b.add(...a);use(b);b.at(0,0,0);
 const red=M({color:'#a81a20',normalMap:m.tan.normalMap,roughness:.45},{cast:1,recv:1}),wall=M({color:'#d9d4c8',roughness:.9});
 A(M({map:X.checker('#e4dfd3','#2c2a28'),roughness:.55},{recv:1}),uvs(pln(11,L),14,18),[0,.005,-L/2],[-PI/2,0,0]);
 for(const s of[-1,1]){A(wall,box(.2,.75,L),[s*5.45,.37,-L/2]);A(m.dark,box(.05,.05,L),[s*5.45,1.1,-L/2])}A(wall,box(11,.55,.2),[0,.27,-.1]);A(m.dark,box(11,.05,.05),[0,1.05,-.1]);
 A(wall,box(11,3.1,.25),[0,1.55,-L]);A(m.wood,box(1,2.1,.06),[-3.4,1.05,-13.84]);
 for(let k=0;k<9;k++)A(m.dark,box(.03,.5,.03),[-5+k*1.25,.8,-.1]);
 for(const z of[-.35,-4.8,-9.3,-13.6])for(const x of[-5.3,0,5.3]){if(x||z==-13.6||z==-.35)A(m.dark,box(.09,3,.09),[x,1.5,z])}
 r.at(0,0,0);for(const z of[-.35,-4.8,-9.3,-13.6])r.add(m.dark,box(10.7,.09,.09),[0,3,z]);for(const x of[-5.3,-2.65,0,2.65,5.3])r.add(m.dark,box(.07,.07,13.3),[x,3.04,-7]);
 // string lights
 for(const x of[-3.9,-1.3,1.3,3.9])for(let q=0;q<3;q++){const z0=[-.35,-4.8,-9.3][q],z1=[-4.8,-9.3,-13.6][q];for(let k=0;k<9;k++){const t=k/8,y=2.98-Math.sin(t*PI)*.32,z=z0+(z1-z0)*t;r.add(m.glow,sph(.04,10,8),[x,y-.05,z],[0,0,0],1,'#ffdc98');if(k<8){const t2=(k+1)/8,y2=2.98-Math.sin(t2*PI)*.32,dz=(z1-z0)/8;r.add(m.dark,box(.008,.008,Math.hypot(dz,y2-y)),[x,(y+y2)/2,z+dz/2],[Math.atan2(y2-y,-dz),0,0])}}}
 b.at(-5.3,0,-6.6);fn.bench(red,7,10.6);b.at(5.3,0,-6.6,PI);fn.bench(red,7,10.6);
 for(const s of[-1,1])for(const z of[-3,-6.6,-10.2]){fn.table(s*4.05,z,.95,1.3);for(const t of[-.33,.33])fn.chair(s*3.1,z+t,s*PI/2)}
 for(let j=0;j<7;j++){b.at(-4.4+j*1.45,0,-.62);A(m.china,cyl(.17,.12,.32,24),[0,.17,0],[0,0,0],1,j%6?'#f4f1ea':'#c0603a');for(let k=0;k<44;k++){const a=k*2.4,q=.05+(k%6)*.045;A(m.leaf,new T.CircleGeometry(.1,5),[Math.cos(a)*q,.42+(k%11)*.06,Math.sin(a)*q],[k,a,k*.7],[.42,1.25,1],['#2f5a2c','#47783a','#6d9a4a'][k%3])}}
 b.at(0,0,0);for(let k=0;k<150;k++){const a=Math.sin(k*12.9)*.5+.5,c=Math.sin(k*78.2)*.5+.5,side=k%3;A(m.glow,box(.09,.12,.09),side==0?[-24+a*48,-3+c*4.5,14+c*9]:[(side==1?-1:1)*(15+c*9),-3+a*5,-26+k*.27],[0,0,0],1,['#ffcf8a','#ffe9c4','#a8c8d8'][k%4%3])}
 const g=b.build(),mo=new T.Mesh(pln(4.6,4.6),new T.MeshBasicMaterial({map:moonT,transparent:true,toneMapped:false}));mo.position.set(-6,8.6,-22);mo.lookAt(0,2.5,-4);g.add(mo);const mo2=mo.clone();mo2.position.set(-17,6.4,-9);mo2.lookAt(0,2.2,-7);g.add(mo2);mo2.visible=false;
 const sg=new T.Mesh(pln(1.5,1.28),new T.MeshBasicMaterial({map:logo,transparent:true}));sg.position.set(2.2,3.05,-13.85);const bk=new T.Mesh(box(1.7,1.7,.05),new T.MeshStandardMaterial({color:'#f6f3ea',emissive:'#f6f3ea',emissiveIntensity:.35}));bk.rotation.z=PI/4;bk.scale.setScalar(.86);bk.position.set(2.2,3.05,-13.9);g.add(sg,bk);
 return{g,roof:[r.build()]}}

export function kitchen({T,Batch,M,m,X,K,build,use,box,cyl,sph,tor,pln,uvs,lathe}){
 const PI=Math.PI,L=14,b=new Batch(.9),r=new Batch(.9),fl=new Batch(.9),A=(...a)=>b.add(...a);use(b);b.at(0,0,0);fl.at(0,0,0);r.at(0,0,0);
 const tile=M({map:X.tile('#efeee8','#94928a',2),roughness:.24}),quarry=M({map:X.speckle('#848b7e',['#7a8175','#8e9588','#80877a']),roughness:.4},{recv:1}),inox=M({color:'#8f979a',metalness:.9,roughness:.38},{cast:1,recv:1}),clay=M({map:X.speckle('#a5623c',['#7d4428','#bd7a50','#8f5232']),color:'#ffffff',roughness:.95},{cast:1,recv:1});
 inox.envMap=m.steel.envMap;inox.envMapIntensity=1.1;
 A(quarry,uvs(pln(11,L),9,11.5),[0,.005,-L/2],[-PI/2,0,0]);A(tile,uvs(pln(11,3.5),7.3,1.75),[0,1.75,-L]);for(const s of[-1,1])A(tile,uvs(pln(L,3.5),9.3,1.75),[s*5.5,1.75,-L/2],[0,-s*PI/2,0]);
 r.add(m.dark,pln(11,L),[0,3.5,-L/2],[PI/2,0,0],1,'#5a6166');r.add(inox,box(1.5,.5,L),[.4,3.2,-L/2]);for(let k=0;k<7;k++)r.add(m.steel,box(1.54,.54,.05),[.4,3.2,-1-k*2]);for(const z of[-4.4,-8.8]){r.add(m.dark,box(.62,.02,.62),[.4,2.945,z]);for(let q=0;q<7;q++)r.add(m.steel,box(.56,.012,.03),[.4,2.932,z-.25+q*.083],[.5,0,0])}
 for(const x of[-2.1,2.6])for(let k=0;k<5;k++){r.add(m.glow,cyl(.028,.028,1.3,10),[x,3.2,-1.7-k*2.7],[PI/2,0,0],1,'#fbfdff');r.add(inox,box(.1,.05,1.36),[x,3.25,-1.7-k*2.7]);r.add(m.dark,cyl(.004,.004,.24,4),[x,3.38,-1.7-k*2.7])}
 // sloped steel canopy with slatted grease filters
 const canopy=(x,z,len,s)=>{b.at(x,0,z,s>0?0:PI);A(inox,box(1.3,.05,len),[.62,3.02,0]);A(inox,box(.05,.34,len),[1.27,2.86,0],[0,0,.18]);A(m.steel,box(.09,.03,len),[1.24,2.69,0]);A(m.dark,box(1.25,.02,len-.06),[.62,2.86,0],[0,0,.24]);for(let k=0;k<len/.075-2;k++)A(k%8==7?inox:m.steel,box(1.12,.02,k%8==7?.06:.032),[.62,2.82,-len/2+.09+k*.075],[k%2?.5:-.5,0,.24]);A(inox,box(.05,.34,len),[.03,2.56,0]);for(const q of[-1,1])A(inox,box(1.28,.36,.03),[.62,2.86,q*len/2])},
 burner=(x,z,s=1)=>{A(m.dark,box(.5*s,.02,.5*s),[x,.895,z]);for(let q=0;q<4;q++){const a=q*PI/2+PI/4;A(m.dark,box(.2*s,.045,.04),[x+Math.cos(a)*.16*s,.925,z-Math.sin(a)*.16*s],[0,a,0])}A(m.dark,cyl(.06,.07,.03,16),[x,.91,z])},
 gn=(x,y,z,c,w=.3,d=.24)=>{A(m.steel,box(w,.13,.008),[x,y+.065,z-d/2]);A(m.steel,box(w,.13,.008),[x,y+.065,z+d/2]);A(m.steel,box(.008,.13,d),[x-w/2,y+.065,z]);A(m.steel,box(.008,.13,d),[x+w/2,y+.065,z]);A(m.wet,box(w-.01,.02,d-.01),[x,y+.09,z],[0,0,0],1,c)};b.at(0,0,0);
 const flame=(x,y,z,big=1)=>{for(let k=0;k<10;k++){const a=k/10*PI*2;fl.add(m.glow,new T.ConeGeometry(.012*big,.07*big,6),[x+Math.cos(a)*.085*big,y+.03,z+Math.sin(a)*.085*big],[0,0,0],1,k%3?'#4a8cff':'#ff9a2e')}};
 const counter=(x,z,w,d,rot=0,shelf=1)=>{b.at(x,0,z,rot);A(inox,box(w,.05,d),[0,.9,0]);if(shelf)A(inox,box(w-.1,.03,d-.1),[0,.28,0]);for(const p of[-1,1])for(const q of[-1,1])A(inox,cyl(.022,.022,.88,10),[p*(w/2-.07),.44,q*(d/2-.07)])};
 const pot=(x,y,z,rad,h,c)=>{A(m.steel,lathe([[0,0],[rad*.96,0],[rad,.02],[rad,h],[rad*1.05,h+.008],[rad*.96,h],[rad*.96,.02],[0,.02]],30),[x,y,z]);if(c)A(m.wet,new T.CircleGeometry(rad*.95,30),[x,y+h*.82,z],[-PI/2,0,0],1,c);for(const s of[-1,1])A(m.steel,tor(.04,.008,6,14,PI),[x+s*rad,y+h*.75,z],[0,PI/2,0])};
 const ladle=(x,y,z,l=.34)=>{A(m.steel,cyl(.005,.005,l,6),[x,y-l/2,z]);A(m.steel,sph(.038,12,8),[x,y-l,z],[0,0,0],[1,.6,1])};
 const put=(kind,o,x,y,z,s=1,ry=0)=>extras.push([kind,o,x,y,z,s,ry]),extras=[];
 // ---- curry range along the left wall
 b.at(-4.95,0,-6,PI/2);A(inox,box(5.4,.05,.95),[0,.865,0]);A(inox,box(5.4,.24,.05),[0,.7,.42]);A(m.dark,box(5.4,.5,.6),[0,.33,-.05]);A(inox,box(5.4,.03,.8),[0,.2,0]);A(inox,box(5.4,.35,.03),[0,1.05,-.46]);for(let k=0;k<7;k++)A(inox,box(.05,.86,.05),[-2.68+k*.893,.43,.41]);for(let k=0;k<6;k++){A(m.plain,cyl(.036,.036,.05,16),[-2.2+k*.88,.7,.47],[PI/2,0,0],1,'#c4141f');A(m.dark,cyl(.018,.018,.04,10),[-1.98+k*.88,.7,.47],[PI/2,0,0])}
 const cz=[-8.2,-7.32,-6.44,-5.56,-4.68,-3.8];b.at(0,0,0);cz.forEach((z,k)=>{burner(-4.9,z);flame(-4.9,.88,z)});
 const kad=(z,c)=>{A(m.dark,lathe([[0,0],[.12,.015],[.22,.07],[.27,.13],[.28,.13],[.225,.06],[.12,.004],[0,-.01]],40),[-4.9,.96,z]);A(m.wet,new T.CircleGeometry(.215,34),[-4.9,1.03,z],[-PI/2,0,0],1,c);for(const s of[-1,1])A(m.dark,tor(.045,.01,8,16,PI),[-4.9,1.09,z+s*.28],[0,0,0]);A(m.steel,cyl(.008,.008,.5,8),[-4.62,1.14,z+.05],[0,.2,1.2]);A(m.steel,sph(.05,14,8),[-4.84,1.05,z+.06],[0,0,0],[1,.5,1])};
 for(const [z,c] of [[-3.25,'#e9b417'],[-3.0,'#c98a1a']])gn(-4.72,.9,z,c);gn(-5.05,.9,-3.25,'#f2ead2');gn(-5.05,.9,-3,'#9a3a1a');
 [['#c4511f',.17,.2],['#5a2716',.2,.26],null,['#d98a2a',.18,.22],null,['#3f6a2a',.17,.2]].forEach((p,k)=>p?pot(-4.9,.945,cz[k],p[1],p[2],p[0]):kad(cz[k],k==2?'#d8701a':'#b8401a'));
 canopy(-5.5,-6,6.2,1);b.at(0,0,0);for(const z of[-4.1,-7.7]){A(m.steel,tor(.075,.012,8,18,PI),[-5.36,1.36,z]);A(m.steel,cyl(.012,.012,.18,8),[-5.435,1.28,z])}for(const z of[-3.35,-3.62])A(m.wet,box(.13,.24,.1),[-5.36,1.56,z],[0,0,0],1,'#1f55c8');A(m.steel,cyl(.012,.012,5.2,8),[-5.35,2.05,-6],[PI/2,0,0]);for(let k=0;k<9;k++)ladle(-5.33,2.04,-8.2+k*.55,.28+(k%3)*.05);
 // spice tins
 A(inox,box(.24,.03,5),[-5.36,1.42,-6]);for(let k=0;k<17;k++){A(m.steel,cyl(.06,.06,.15,18),[-5.36,1.51,-8.3+k*.285]);A(m.plain,cyl(.052,.052,.012,18),[-5.36,1.588,-8.3+k*.285],[0,0,0],1,['#c5301f','#d99a1f','#7a4a22','#4f7a35','#e2c67a'][k%5])}
 // ---- two clay tandoors in the back corner
 for(const x of[-4.5,-3.1]){b.at(x,0,-12.9);A(inox,box(1.2,.86,1.2),[0,.43,0]);A(clay,lathe([[.52,.84],[.5,.95],[.4,1.02],[.33,1.03],[.31,.98],[.34,.8],[.42,.55],[.42,.3],[0,.3]],44));A(m.glow,new T.CircleGeometry(.4,36),[0,.42,0],[-PI/2,0,0],1,'#ff6a1a');for(let k=0;k<40;k++)A(m.glow,sph(.03,6,5),[Math.cos(k*2.4)*.055*Math.sqrt(k),.43,Math.sin(k*2.4)*.055*Math.sqrt(k)],[0,0,0],[1,.6,1],['#ff8a2a','#ffb347','#c43a10'][k%3]);
  for(let k=0;k<6;k++){const a=k*1.05+.4;b.at(x+Math.cos(a)*.2,0,-12.9+Math.sin(a)*.2,-a);A(m.steel,cyl(.006,.006,1.15,6),[0,1.15,0],[0,0,-.12]);for(let q=0;q<4;q++)A(m.plain,new T.IcosahedronGeometry(1,1),[.01+q*.006,.98+q*.075,0],[q,k,0],[.036,.034,.036],k%2?'#c08a5a':'#d8b478')}}
 
 counter(-1.35,-12.9,1.9,.9);b.at(0,0,0);A(m.wood,uvs(box(1.1,.04,.6),1,1),[-1.5,.945,-12.9]);for(let k=0;k<8;k++)A(m.plain,sph(.055,16,10),[-1.88+(k%4)*.14,.995,-12.98+(k>>2)*.15],[0,0,0],[1,.75,1],'#f0e2c4');A(m.wood,cyl(.028,.028,.42,14),[-1.3,.995,-12.72],[0,0,PI/2]);put('roti',{b:'butter'},-.72,.925,-12.9,1);
 // ---- wok range on the right wall
 b.at(4.95,0,-6.2,-PI/2);A(inox,box(4.6,.05,.95),[0,.865,0]);A(inox,box(4.6,.24,.05),[0,.7,.42]);A(m.dark,box(4.6,.5,.6),[0,.33,-.05]);A(inox,box(4.6,.03,.8),[0,.2,0]);for(let k=0;k<6;k++)A(inox,box(.05,.86,.05),[-2.28+k*.91,.43,.41]);for(let k=0;k<5;k++)A(m.plain,cyl(.036,.036,.05,16),[-1.8+k*.9,.7,.47],[PI/2,0,0],1,'#c4141f');b.at(0,0,0);[-4.6,-5.7,-6.8,-7.9].forEach((z,k)=>{A(m.dark,cyl(.24,.2,.1,28,true),[4.88,.93,z]);flame(4.88,.92,z,1.6);A(m.dark,lathe([[0,0],[.12,.02],[.22,.08],[.29,.17],[.3,.17],[.225,.07],[.12,.008],[0,-.012]],40),[4.88,.99,z]);A(m.wood,cyl(.017,.017,.32,10),[4.46,1.18,z],[0,0,1.25]);put(['noodles','rice','noodles','rice'][k],k%2?{mix:1,b:'prawn',cs:['#e6b765','#f0cb84','#d9a24c']}:{b:k?'chicken':'veg',c:k?'#cf8a3e':undefined},4.88,1.0,z,1.15)});
 canopy(5.5,-6.2,5.2,-1);b.at(0,0,0);A(inox,box(.24,.03,4.6),[5.36,1.62,-6.2]);for(let k=0;k<12;k++){A(m.wet,cyl(.036,.04,.2,14),[5.36,1.735,-8.2+k*.36],[0,0,0],1,['#3a1a10','#b5301a','#d9a02e','#4f6a2a'][k%4]);A(m.wet,cyl(.013,.016,.07,10),[5.36,1.87,-8.2+k*.36],[0,0,0],1,'#1c1c1c')}
 // ---- dessert and cold corner
 b.at(4.3,0,-13.4);A(inox,box(1.9,2.1,.85),[0,1.05,0]);for(const s of[-1,1]){A(m.dark,box(.86,1.85,.02),[s*.46,1.08,.43]);A(m.glow,box(.8,1.78,.01),[s*.46,1.08,.442],[0,0,0],1,'#cfe0df');for(let q=0;q<4;q++){A(inox,box(.8,.02,.04),[s*.46,.45+q*.42,.46]);for(let k=0;k<5;k++)A(m.wet,cyl(.05,.05,.17,14),[s*.46-.3+k*.15,.55+q*.42,.47],[0,0,0],1,['#f5ead6','#e9a11f','#b8505a','#7a4a2e','#7fa04a'][(k+q)%5])}A(m.steel,cyl(.013,.013,.8,8),[s*.06,1.1,.49])}
 counter(2.25,-12.95,1.8,.85);put('gulab',{},1.75,.925,-12.9,1.1);put('icecream',{},2.2,.925,-13,1.1);put('custard',{},2.65,.925,-12.88,1.1);
 // ---- chopping table in the middle
 counter(0,-7.2,1.3,3.4);b.at(0,0,0);for(const z of[-8.2,-7.1,-6.1])A(m.plain,box(.66,.045,.44),[-.1,.948,z],[0,.06,0],1,'#e3b23c');for(let k=0;k<4;k++)gn(.48,.925,-6.1-k*.27,['#f0ead8','#5d9a3b','#c5301f','#e9b417'][k],.24,.25);
 b.at(2.1,0,-9.9);for(const p of[-.55,.55])for(const q of[-.24,.24])A(inox,box(.045,1.9,.045),[p,.95,q]);for(const y of[.35,.85,1.35,1.85])A(inox,box(1.15,.03,.52),[0,y,0]);A(m.plain,cyl(.3,.24,.2,30),[-.15,1.97,0],[0,0,0],[1.3,1,.8],'#2fa56a');for(let k=0;k<12;k++)A(m.china,cyl(.15,.12,.012,28),[-.3,.88+k*.014,0]);for(let k=0;k<12;k++)A(m.china,cyl(.15,.12,.012,28),[.12,.88+k*.014,0]);gn(-.25,1.37,0,'#8a3a1a',.45,.32);gn(.28,1.37,0,'#c5301f',.4,.32);pot(-.2,.37,0,.18,.24);b.at(0,0,0);
 for(let k=0;k<9;k++)A(m.wet,sph(.042,16,12),[-.3+(k%3)*.09,1.0,-8.3+(k/3|0)*.09],[0,0,0],[1,.85,1],'#c9301d');for(let k=0;k<9;k++)A(m.plain,sph(.044,16,12),[-.3+(k%3)*.09,1.0,-7.2+(k/3|0)*.09],[0,0,0],[1,.9,1],'#b06a86');for(let k=0;k<7;k++)A(m.wet,new T.ConeGeometry(.022,.2,12),[-.3+k*.045,.985,-6.1],[PI/2,0,.1*k],1,'#e0762a');for(let k=0;k<70;k++)A(m.leaf,new T.CircleGeometry(.035,6),[.38+Math.cos(k)*.1,.94+(k%8)*.012,-7.1+Math.sin(k*1.7)*.2],[k,k*2,k],1,k%2?'#4f8f35':'#6da33c');
 for(const z of[-8.2,-7.1])for(let k=0;k<1;k++){A(m.steel,box(.19,.003,.05),[.05,.966,z+.12],[0,.2,0]);A(m.dark,box(.11,.018,.026),[.2,.97,z+.09],[0,.2,0])}for(let k=0;k<14;k++)A(m.china,cyl(.13,.1,.012,30),[0,.31+k*.014,-8.3]);for(let k=0;k<14;k++)A(m.china,cyl(.13,.1,.012,30),[0,.31+k*.014,-7.6]);
 // ---- the pass, where finished plates wait
 counter(0,-3,5,.85);b.at(0,0,0);for(const x of[-2.35,2.35])A(inox,cyl(.02,.02,.95,10),[x,1.4,-3.3]);A(inox,box(4.9,.03,.36),[0,1.62,-3.3]);A(inox,box(4.9,.05,.03),[0,1.56,-3.12]);for(let k=0;k<7;k++){A(m.plain,box(.11,.17,.003),[-2+k*.3,1.47,-3.1],[.08,0,(k%3-1)*.04],1,'#fffdf2');for(let q=0;q<4;q++)A(m.plain,box(.07,.005,.001),[-2+k*.3,1.51-q*.028,-3.097],[.08,0,0],1,'#55605b')}
 for(let k=0;k<5;k++)for(let q=0;q<9;q++)A(m.china,cyl(.13,.1,.012,28),[-1.9+k*.42,1.645+q*.014,-3.3]);for(let k=0;k<5;k++)A(m.copper,lathe([[0,0],[.09,0],[.13,.04],[.12,.11],[.13,.12],[.115,.11],[.12,.04],[0,.01]],26),[.5+k*.4,1.635,-3.3]);
 for(const x of[-1.5,-.5,.5,1.5]){A(m.dark,cyl(.006,.006,1.2,6),[x,2.72,-2.85]);A(m.copper,new T.ConeGeometry(.14,.2,28,1,true),[x,2.12,-2.85]);A(m.glow,sph(.05,12,8),[x,2.06,-2.85],[0,0,0],1,'#ffb45a')}
 const g=b.build(),flames=fl.build();g.add(flames);for(const [kind,o,x,y,z,s,ry] of extras){const d=build(kind,o);d.position.set(x,.9+y,z);d.scale.setScalar(s);d.rotation.y=ry;g.add(d)}
 const pass=new T.Group();pass.position.set(0,.9+.928,-2.88);g.add(pass);
 return{g,roof:[r.build()],pass,flames}}
