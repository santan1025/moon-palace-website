// usage: node shot.mjs <name> <w> <h> <stop|y:px|sel:css> [dish]
import {chromium} from 'playwright-core';import {pathToFileURL} from 'node:url';
const jobs=process.argv.slice(2).map(a=>a.split(','));const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const run=async([name,w,h,where,dish])=>{const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>['error','warning'].includes(m.type())&&console.log(name,m.text().slice(0,300)));p.on('pageerror',e=>console.log(name,'ERR',e.message));
 await p.goto(pathToFileURL('moon-palace/index.html').href);await p.waitForSelector('.walk.on',{timeout:40000}).catch(()=>console.log(name,'no 3d'));
 await p.evaluate(wh=>{document.documentElement.style.scrollBehavior='auto';if(wh.startsWith('sel:'))document.querySelector(wh.slice(4)).scrollIntoView();else if(+wh){const s=document.querySelectorAll('.stop')[+wh];scrollTo(0,s.getBoundingClientRect().bottom+scrollY-innerHeight-10)}},where);
 if(dish)await p.click(`[data-dish=${dish}]`);await p.waitForTimeout(2600);await p.screenshot({path:`shots/${name}.jpg`,quality:82,type:'jpeg'});if(name.startsWith('d0'))console.log(name,await p.evaluate(()=>JSON.stringify(__scene.info())));await p.close()};
for(let i=0;i<jobs.length;i+=3)await Promise.all(jobs.slice(i,i+3).map(run));
await b.close();
