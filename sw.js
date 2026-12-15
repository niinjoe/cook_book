// Bump this name whenever the list below changes, so phones drop the old cache.
const CACHE = 'recipe-box-v4';
const ASSETS = ['./', './index.html', './manifest.json', './supabase.js', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './favicon-32.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e)=>{
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e)=>{
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e)=>{
  if(e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Fonts: serve the saved copy right away and refresh it in the background, so the app looks right offline.
  if(FONT_HOSTS.includes(url.hostname)){
    e.respondWith(
      caches.open(CACHE).then(cache => cache.match(e.request).then(hit => {
        const net = fetch(e.request).then(res => { if(res.ok || res.type === 'opaque') cache.put(e.request, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
    return;
  }

  // Never intercept Supabase or any other API: those must always hit the network.
  if(url.origin !== self.location.origin) return;

  // App files: network-first so updates pushed to GitHub show up on reload; cached copy when offline.
  e.respondWith(
    fetch(e.request).then(res => {
      if(res.ok){
        const resClone = res.clone();
        caches.open(CACHE).then(cache => cache.put(e.request, resClone));
      }
      return res;
    }).catch(() =>
      caches.match(e.request).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))
    )
  );
});
