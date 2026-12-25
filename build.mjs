import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';import {build} from 'esbuild';
const out='moon-palace';for(const d of ['','/assets','/fonts'])fs.mkdirSync(out+d,{recursive:true});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/'/g,'&#39;');
// images
const I='src-img/';
if(process.argv.includes('--img')||!fs.existsSync(out+'/assets/logo.png')){
 const {data,info}=await sharp(I+'whatsapp-image-2024-10-30-at-10.34.33-pm-Aq2qoVD49eTJKa2R.jpeg').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info,seen=new Uint8Array(w*h),st=[0,w-1,(h-1)*w,h*w-1];
 while(st.length){const p=st.pop();if(p<0||p>=w*h||seen[p])continue;const i=p*4;if(Math.min(data[i],data[i+1],data[i+2])<249)continue;seen[p]=1;data[i+3]=0;const x=p%w;if(x)st.push(p-1);if(x<w-1)st.push(p+1);st.push(p-w,p+w)}
 const L=sharp(data,{raw:{width:w,height:h,channels:4}}).resize(520);await L.png({palette:true}).toFile(out+'/assets/logo.png');
 await sharp(I+'2024-11-16-YleqypNVv8S31la8.jpg').extract({left:0,top:45,width:582,height:465}).webp({quality:88}).toFile(out+'/assets/building.webp');
 await sharp(I+'b58b67c4-0739-4f1c-8b42-33b82d515ce0_20240326t100049274-AMql4Lv61efg05ko.webp').webp({quality:84}).toFile(out+'/assets/dining-room.webp');
 await sharp(I+'32d50c8d-b30f-48c2-8563-e0163d82c0be-OukNJAgN1tMbE0w0.png').resize(720).webp({quality:84}).toFile(out+'/assets/gajanan-pawar.webp');
}
const crops={soup:['02',985,1530,475,400],kebab:['03',215,1590,500,325],chicken:['03',995,1680,410,285],platter:['04',1010,340,400,345],fish:['04',235,1615,500,310],chaap:['04',1000,1585,410,350],chilli:['05',265,1690,415,300],salad:['06',275,1735,430,275],momo:['06',1040,1680,320,315],paneer:['07',262,1520,380,375],curry:['08',590,1565,565,385],bread:['09',215,1480,510,345],biryani:['09',1015,1625,365,340],gulab:['11',1070,1360,520,575]};
if(process.argv.includes('--img')||!fs.existsSync(out+'/assets/card-soup.webp'))for(const [k,[f,left,top,width,height]] of Object.entries(crops))await sharp(I+'menu-'+f+'.jpg').extract({left,top,width,height}).resize({width:360}).webp({quality:82}).toFile(out+'/assets/card-'+k+'.webp');
const N='node_modules/@fontsource/';
for(const [a,b] of [['marcellus/files/marcellus-latin-400-normal.woff2','marcellus.woff2'],['alegreya-sans/files/alegreya-sans-latin-400-normal.woff2','alegreya-400.woff2'],['alegreya-sans/files/alegreya-sans-latin-700-normal.woff2','alegreya-700.woff2'],['alegreya-sans/files/alegreya-sans-latin-ext-400-normal.woff2','alegreya-ext-400.woff2'],['alegreya-sans/files/alegreya-sans-latin-ext-700-normal.woff2','alegreya-ext-700.woff2']])fs.copyFileSync(N+a,out+'/fonts/'+b);
// sign font, only the letters the sign needs
const ot=(await import('opentype.js')).default;const ob=fs.readFileSync(N+'marcellus/files/marcellus-latin-400-normal.woff');
const F=ot.parse(ob.buffer.slice(ob.byteOffset,ob.byteOffset+ob.length));const gl={},R=Math.round;
for(const c of new Set('MOONPALACEFAMILYRESTAURANT ')){const g=F.charToGlyph(c);let o='';for(const k of g.path.commands){if(k.type=='M')o+=`m ${R(k.x)} ${R(k.y)} `;if(k.type=='L')o+=`l ${R(k.x)} ${R(k.y)} `;if(k.type=='Q')o+=`q ${R(k.x)} ${R(k.y)} ${R(k.x1)} ${R(k.y1)} `;if(k.type=='C')o+=`b ${R(k.x)} ${R(k.y)} ${R(k.x1)} ${R(k.y1)} ${R(k.x2)} ${R(k.y2)} `}
 gl[c]={ha:g.advanceWidth,o:o.trim()}}
fs.writeFileSync('src/sign-font.json',JSON.stringify({glyphs:gl,resolution:F.unitsPerEm,boundingBox:{yMin:-200,yMax:F.unitsPerEm},underlineThickness:50,familyName:'Marcellus'}));
// menu
const cats=[];for(const l of fs.readFileSync('src/menu.txt','utf8').split(/\r?\n/)){if(!l)continue;
 if(l[0]=='#'){const [n,d]=l.slice(2).split(' | ');cats.push({n,d,id:'m-'+n.toLowerCase().replace(/[^a-z]+/g,'-'),items:[]});continue}
 const c=cats.at(-1),[n,v,p,d]=l.split('|');const vs=v?v.split('/'):[],ps=vs.length?p.split('/'):[p];if(vs.length&&vs.length!=ps.length)throw l;
 c.items.push({n,vs,ps,d:d||c.d})}
const rs=p=>p=='APS'?'Ask for price':'₹'+p.replace(/(\d)(\d{3})\b/g,'$1,$2').replace(/ (to|or) /,' $1 ₹');
const mark={v:'<span class="mk v"><span class="sr">Veg</span></span>',n:'<span class="mk n"><span class="sr">Non-veg</span></span>',m:'<span class="mk v"></span><span class="mk n"></span><span class="sr">Veg and non-veg</span>','?':''};
const total=cats.reduce((a,c)=>a+c.items.length,0);
const menu=cats.map(c=>`<section class="cat" id="${c.id}" aria-labelledby="${c.id}-h"><h3 id="${c.id}-h" tabindex="-1">${esc(c.n)}</h3><ul>${c.items.map(i=>`<li data-d="${i.d}"><span class="dn">${esc(i.n)} ${mark[i.d]}</span><span class="dp">${i.vs.length?i.vs.map((v,k)=>`<span>${v} <b>${rs(i.ps[k])}</b></span>`).join(' '):`<b>${rs(i.ps[0])}</b>`}</span></li>`).join('')}</ul></section>`).join('\n');
const nav=cats.map(c=>`<li><a href="#${c.id}">${esc(c.n)}</a></li>`).join('');
const opts=cats.map(c=>`<option value="${c.id}">${esc(c.n)}</option>`).join('');
fs.writeFileSync(out+'/index.html',fs.readFileSync('src/index.html','utf8').replace('{{MENU}}',()=>menu).replace('{{CATNAV}}',()=>nav).replace('{{CATOPTS}}',()=>opts).replaceAll('{{TOTAL}}',total));
fs.copyFileSync('src/style.css',out+'/style.css');fs.copyFileSync('src/page.js',out+'/page.js');fs.copyFileSync('src/table.js',out+'/table.js');fs.copyFileSync('src/table.css',out+'/table.css');
fs.writeFileSync(out+'/menu-data.js','window.MENU='+JSON.stringify(cats.map(c=>({n:c.n,i:c.items.map(i=>[i.n,i.vs,i.ps,i.d])}))));
if(!fs.existsSync('src/env.webp'))await sharp({create:{width:1536,height:256,channels:3,background:'#8a7460'}}).webp().toFile('src/env.webp');
const r=await build({entryPoints:['src/scene.js'],bundle:true,minify:true,format:'iife',outfile:out+'/scene.js',loader:{'.png':'dataurl','.webp':'dataurl'},alias:{logo:path.resolve(out+'/assets/logo.png')},legalComments:'none'});
console.log('dishes',total,'cats',cats.length,'scene.js',(fs.statSync(out+'/scene.js').size/1024|0)+'kB');
