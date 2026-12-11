const CACHE = 'badr-kids-v5-language-audio';
const ASSETS = ['./','./index.html','./styles.css','./app.js','./audio.js','./assets/images/story-lantern.svg','./assets/images/badr-explorer.svg','./manifest.webmanifest','./icons/icon-192.svg','./icons/icon-512.svg','./assets/audio/animals/roar.mp3','./assets/audio/animals/trumpet.mp3','./assets/audio/animals/monkey.mp3','./assets/audio/animals/neigh.mp3','./assets/audio/animals/moo.mp3','./assets/audio/animals/baa.mp3','./assets/audio/animals/CREDITS.html','./assets/audio/animals/woof.mp3','./assets/audio/animals/meow.mp3','./assets/audio/animals/cluck.mp3','./assets/audio/animals/quack.mp3','./assets/audio/animals/squeak.mp3','./assets/audio/animals/fox.mp3','./assets/audio/animals/camel.mp3','./assets/audio/animals/bubbles.mp3','./assets/audio/animals/turtle.mp3','./assets/audio/animals/dolphin.mp3','./assets/audio/animals/giraffe.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));
self.addEventListener('activate', e => e.waitUntil(Promise.all(['badr-kids-v2-sounds','badr-kids-v3-bookmark','badr-kids-v4-explorer'].map(key => caches.delete(key)))));
self.addEventListener('fetch', e => {
  // CacheStorage is shared by all GitHub Pages apps on one origin.
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request);
    if (hit) return hit;
    try {
      return await fetch(e.request);
    } catch (error) {
      if (e.request.mode === 'navigate') return await cache.match('./index.html') || Response.error();
      throw error;
    }
  }));
});
