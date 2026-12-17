'use strict';
const base=new URL(self.registration.scope), root=base.href;
const prefix='python-lab:'+root+':', shellName=prefix+'clean-shell:v22-20261216', pyName=prefix+'python:0.27.7';
const main=new URL('index.html',root).href;
const shell=['index.html','styles.css','integrated-labs.js','python-reference.html','examples/PL-50-10.py','examples/PL-50-17.py','examples/PL-50-33.py','examples/PL-50-23.py','examples/PL-50-19.py','examples/PL-50-31.py','examples/PL-50-16.py','examples/PL-50-30.py','examples/PL-50-18.py','examples/PL-50-46.py','examples/PL-50-13.py','examples/PL-50-24.py','examples/PL-50-12.py','examples/PL-50-35.py','examples/PL-50-34.py','examples/PL-50-47.py','examples/PL-50-28.py','examples/PL-50-20.py','examples/PL-50-14.py','examples/PL-50-43.py','examples/PL-50-11.py','examples/PL-50-15.py','examples/PL-50-25.py','examples/PL-50-22.py','examples/PL-50-21.py','examples/PL-50-50.py','course-data.js','bank-route.js','simulations.js','extra-sims.js','coords-sim.js','device-buttons.js','pin-sim.js','diagrams.js','task-models.js','app.js','python-worker.js','tk-models.js','tk-projects.js','collections-sim.js','fill-models.js','learning-audit-models.js','examples/tk-temperatures.py','examples/tk-equations.py','examples/tk-toplevel.py','examples/tk-bmi.py','examples/tk-website.py','examples/tk-pizza.py','examples/tk-button.py','examples/tk-entry.py','examples/tk-game.py','examples/tk-grid.py','examples/tk-label.py','examples/tk-project.py','examples/tk-state.py','examples/tk-window.py'].map(x=>new URL(x,root).href);
const cdn='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
const files=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(name=>cdn+name);
const marker=new URL('__verified_python__',root).href;
let inflight=null;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(shellName);
 await Promise.all(shell.map(async url=>{
  const res=await fetch(url,{cache:'reload'}); if(!res.ok||(url.endsWith('.js')&&res.headers.get('content-type')?.includes('text/html')))throw new Error('Файл підручника недоступний.');
  await cache.put(url,res);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(x=>x.startsWith(prefix)&&x!==shellName&&x!==pyName).map(x=>caches.delete(x)));
})()));
async function complete(urls,name){return (await Promise.all(urls.map(url=>caches.match(url,{cacheName:name})))).every(Boolean);}
async function prepare(report){
 const cache=await caches.open(pyName);
 for(let i=0;i<files.length;i++){
  if(!await cache.match(files[i])){
   const stopper=new AbortController(), timer=setTimeout(()=>stopper.abort(),60000);
   try{const res=await fetch(files[i],{mode:'cors',credentials:'omit',signal:stopper.signal});if(!res.ok||res.type==='opaque')throw new Error('Файл Python недоступний.');await cache.put(files[i],res);}
   finally{clearTimeout(timer);}
  }
  report(i+1,files.length);
 }
}
self.addEventListener('message',e=>{
 const port=e.ports[0], cmd=e.data?.command;
 if(!port||!['status','download','confirm'].includes(cmd))return;
 e.waitUntil((async()=>{
 try{
 if(cmd==='download'){inflight||=prepare((n,t)=>port.postMessage({progress:n,total:t})).finally(()=>{inflight=null;});await inflight;}
 const pyReady=await complete(files,pyName),shellReady=await complete(shell,shellName);
 if(cmd==='confirm'){if(!pyReady||!shellReady)throw new Error('Не всі файли збережено.');await (await caches.open(pyName)).put(marker,new Response('verified worker 0.27.7'));}
 const ready=pyReady&&shellReady&&!!(await caches.match(marker,{cacheName:pyName}));
 port.postMessage({ok:true,ready});
 }catch(err){port.postMessage({ok:false,error:(err?.name==='AbortError'?'Завантаження перервалося.':err?.message)||'Не вдалося зберегти файли.'});}
 finally{port.close();}
 })());
});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);
 const stable=new URL(url.pathname,url.origin).href;
 const match=url.origin===base.origin&&(url.pathname===base.pathname||url.pathname===new URL(main).pathname)&&req.mode==='navigate'?main:shell.find(x=>x===stable);
 if(match)e.respondWith((async()=>await caches.match(match,{cacheName:shellName})||fetch(req))());
 else if(files.includes(req.url))e.respondWith((async()=>await caches.match(req.url,{cacheName:pyName})||fetch(req))());
});
