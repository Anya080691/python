'use strict';
const scope = new URL(self.registration.scope);
const root = scope.href;
const appURL = new URL('index.html', root).href;
const release = 'v44';
const prefix = 'python-lab:' + root + ':';
const shellCache = prefix + 'shell:' + release;
const runtimeCache = prefix + 'python:0.27.7';
const markerURL = new URL('__python_lab_python_verified__', root).href;
const pyRoot = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
const assetPaths = ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'];
const runtimeURLs = assetPaths.map(name => pyRoot + name);
let downloadPending;

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(shellCache);
  const response = await fetch(appURL, {cache: 'reload'});
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw new Error('Не вдалося підготувати підручник.');
  await cache.put(appURL, response);
  await cache.add(new URL("life.html", root).href);
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(name =>
    name.startsWith(prefix) && name !== shellCache && name !== runtimeCache
  ).map(name => caches.delete(name)));
  await self.clients.claim();
})()));

async function checkRuntime(cache) {
  return (await Promise.all(runtimeURLs.map(url => cache.match(url)))).every(Boolean);
}

async function saveRuntime(report) {
  const cache = await caches.open(runtimeCache);
  for (const [i,url] of runtimeURLs.entries()) {
    if (!await cache.match(url)) {
      const response = await fetch(url, {mode:'cors', credentials:'omit', signal: AbortSignal.timeout(60000)});
      if (!response.ok || response.type === 'opaque') throw new Error('Не вдалося завантажити файл Python.');
      await cache.put(url, response);
    }
    report(i + 1);
  }
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  const command = event.data?.command;
  if (!port || !['status','download','confirm'].includes(command)) return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(runtimeCache);
      if (command === 'download') {
        downloadPending ||= saveRuntime(done => port.postMessage({progress:done,total:runtimeURLs.length}))
          .finally(() => {downloadPending = null});
        await downloadPending;
      }
      const complete = await checkRuntime(cache);
      const shell = !!await (await caches.open(shellCache)).match(appURL);
      if (command === 'confirm') {
        if (!complete || !shell) throw new Error('Не всі офлайн-файли збережено.');
        await cache.put(markerURL, new Response('verified 0.27.7'));
      }
      const ready = shell && complete && !!await cache.match(markerURL);
      port.postMessage({ok:true,ready,complete});
    } catch (error) {
      port.postMessage({ok:false,error:error?.message || 'Не вдалося зберегти файли.'});
    } finally {
      port.close();
    }
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && url.origin === scope.origin &&
      (url.pathname === scope.pathname || url.pathname === new URL(appURL).pathname)) {
    event.respondWith((async () =>
      await (await caches.open(shellCache)).match(appURL) || fetch(req)
    )());
    return;
  }
  const lifeURL = new URL('life.html', root);
  if (url.origin === scope.origin && url.pathname === lifeURL.pathname) {
    event.respondWith((async () => await caches.match(lifeURL.href, {cacheName:shellCache}) || fetch(req))());
    return;
  }
  if (runtimeURLs.includes(req.url)) {
    event.respondWith((async () => {
      try {
        const cached = await (await caches.open(runtimeCache)).match(req.url);
        if (cached) return cached;
      } catch (_) { /* Online use does not depend on Cache Storage. */ }
      return fetch(req);
    })());
  }
});
