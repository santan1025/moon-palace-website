(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],html=document.documentElement;
let scene=null;const MP=window.MP={scene:()=>scene,still:()=>html.dataset.still==='on',failed:false,offset:()=>null};
// navigation
const burger=$('.burger'),nav=$('#nav'),menuOpen=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>menuOpen(!nav.classList.contains('open'));
nav.addEventListener('click',e=>{if(e.target.closest('a,button'))menuOpen(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);burger.focus()}});
// settings
let set={};try{set=JSON.parse(localStorage.mp||'{}')}catch(e){}
const save=()=>{try{localStorage.mp=JSON.stringify(set)}catch(e){}};
const isStill=()=>html.dataset.still==='on',dlg=$('#settings'),stillBtn=$('#still');
function showStill(){stillBtn.setAttribute('aria-pressed',isStill());$('#setS').checked=isStill();scene&&scene.jump()}
function setStill(v){v?html.dataset.still='on':delete html.dataset.still;set.still=v;save();showStill()}
$('#openSettings').onclick=()=>dlg.showModal();
$$('[name=size]').forEach(r=>{r.checked=r.value===(set.size||'');r.onchange=()=>{r.value?html.dataset.size=r.value:delete html.dataset.size;set.size=r.value;save()}});
$('#setC').checked=!!set.contrast;$('#setC').onchange=e=>{e.target.checked?html.dataset.contrast='high':delete html.dataset.contrast;set.contrast=e.target.checked;save()};
$('#setS').onchange=e=>setStill(e.target.checked);stillBtn.onclick=()=>setStill(!isStill());showStill();
// menu search
const lis=$$('.cat li').map(li=>({li,d:li.dataset.d,t:(li.textContent+' '+li.closest('.cat').querySelector('h3').textContent).toLowerCase()})),cats=$$('.cat'),q=$('#q');
function filter(){const words=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean),d=$('[name=diet]:checked').value;let n=0;
 for(const x of lis){const ok=words.every(w=>x.t.includes(w))&&(d==='all'||x.d===d||x.d==='m');x.li.hidden=!ok;n+=ok}
 cats.forEach(c=>c.hidden=!c.querySelector('li:not([hidden])'));$$('.cats a').forEach(a=>a.parentNode.hidden=$(a.getAttribute('href')).hidden);
 $('#none').hidden=n>0;$('#count').textContent=n===lis.length?`Showing all ${n} dishes.`:`Showing ${n} ${n===1?'dish':'dishes'}.`}
let tm;q.oninput=()=>{clearTimeout(tm);tm=setTimeout(filter,160)};$$('[name=diet]').forEach(r=>r.onchange=filter);
$('#jump').onchange=e=>{const c=e.target.value&&document.getElementById(e.target.value);if(!c)return;if(c.hidden){q.value='';$('[name=diet][value=all]').checked=true;filter()}c.scrollIntoView();$('h3',c).focus({preventScroll:true});e.target.value=''};
// booking
const f=$('#bookForm'),now=new Date(),iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);f.date.min=iso(now);
const rules={name:v=>v.trim()?'':'Enter your name.',date:v=>!v?'Choose a date.':v<iso(new Date())?'Choose today or a later date.':'',time:v=>!v?'Choose a time.':v<'10:00'?'We open at 10 AM. Choose a later time.':'',guests:v=>/^\d+$/.test(v)&&+v>=1&&+v<=300?'':'Enter the number of guests, from 1 to 300.'};
function check(k){const el=f.elements[k],m=rules[k](el.value),e=$('#'+el.id+'-e');e.textContent=m;if(m){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',e.id)}else{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}return !m}
Object.keys(rules).forEach(k=>f.elements[k].addEventListener('change',()=>f.elements[k].getAttribute('aria-invalid')&&check(k)));
f.onsubmit=e=>{e.preventDefault();const bad=Object.keys(rules).filter(k=>!check(k));if(bad.length){f.elements[bad[0]].focus();return}
 const v=k=>f.elements[k].value.trim(),day=new Date(v('date')+'T00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),[h,mi]=v('time').split(':');
 const msg=['Hello Moon Palace, I want to book a table.','Name: '+v('name'),'Date: '+day,`Time: ${h%12||12}:${mi} ${h<12?'AM':'PM'}`,'Guests: '+v('guests')];if(v('occ'))msg.push('Occasion: '+v('occ'));if(v('note'))msg.push('Note: '+v('note'));
 const url='https://wa.me/917021828125?text='+encodeURIComponent(msg.join('\n'));window.open(url,'_blank','noopener');
 const o=$('#bookOut');o.textContent='WhatsApp should now be open. Press send there to finish. Your table is booked only when the restaurant replies. ';const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='Open WhatsApp again (new tab)';o.append(a)};
// 3D walk
const walk=$('#walk'),stops=$$('.stop'),stage=$('.stage');
function progress(){const vh=stage.clientHeight,hd=$('.top').offsetHeight,c=stops.map((s,i)=>{const r=s.getBoundingClientRect();return i?r.bottom-hd-vh*.86:r.top-hd});
 if(c[0]>=0)return 0;for(let i=0;i<c.length-1;i++)if(c[i+1]>0){const t=-c[i]/(c[i+1]-c[i]);return i+Math.min(1,Math.max(0,(t-(i?.3:.08))/(i?.55:.8)))}return c.length-1}
const lightRadios=$$('[name=lights]');lightRadios.forEach(r=>r.onchange=()=>scene&&scene.light(r.value));
$$('[data-turn]').forEach(b=>b.onclick=()=>scene&&scene.turn(+b.dataset.turn));
$$('[data-dish]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';$$('[data-dish]').forEach(x=>x.setAttribute('aria-pressed',x===b&&on));$('.dishout').textContent=on?b.dataset.t:'Everything on this table is on the menu below.';scene&&scene.dish(on?b.dataset.dish:null)});
$$('[data-dish]').forEach(b=>b.setAttribute('aria-pressed','false'));
let last=-1;addEventListener('scroll',()=>{const s=Math.round(progress());if(s!==last){last=s;scene&&scene.turn(0)}scene&&scene.wake()},{passive:true});
const no=()=>{MP.failed=true;scene=null;MP.onScene&&MP.onScene();walk.classList.add('no3d');walk.classList.remove('on')};
const gl=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch(e){return false}})();
if(!gl)no();else{const s=document.createElement('script');s.src='scene.js';s.onerror=no;s.onload=()=>setTimeout(async()=>{try{scene=await window.MoonPalaceScene($('#scene'),{progress,still:isStill,ready:()=>walk.classList.add('on'),
 onTable:n=>MP.onTable(n),onCard:()=>MP.onCard(),
 offset:()=>MP.offset()||(innerWidth>760?[Math.min(.17,230/innerWidth),0]:[0,.2])});window.__scene=scene;scene.light($('[name=lights]:checked').value);MP.onScene&&MP.onScene();$('#scene').addEventListener('webglcontextlost',e=>{e.preventDefault();no()})}catch(e){console.error(e);no()}},30);
 (window.requestIdleCallback||setTimeout)(()=>document.body.append(s))}
// scroll reveal — only wire up when user has not requested reduced motion
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const ro=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
 $$('.reveal').forEach(el=>ro.observe(el));
}
})();
