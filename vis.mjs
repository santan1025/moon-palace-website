import {chromium} from 'playwright-core';import {pathToFileURL} from 'node:url';
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});const [w,h,...js]=process.argv.slice(2);
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(pathToFileURL('moon-palace/index.html').href);await p.waitForSelector('.walk.on',{timeout:40000}).catch(()=>console.log('no 3d'));
for(const j of js){const [n,c]=j.split('::');const t=Date.now();try{const r=await p.evaluate(c);if(r!==undefined&&r!==null)console.log(n,JSON.stringify(r).slice(0,600))}catch(e){console.log(n,e.message.slice(0,300))}await p.waitForTimeout(3000);if(n[0]!='_')await p.screenshot({path:`shots/v-${n}.jpg`,type:'jpeg',quality:80})}
await b.close();
