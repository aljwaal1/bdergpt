const CACHE = 'badr-ios-web-v4-reminders';
const ASSETS = ['./explapp-reminders.css','./explapp-reminders.js','./','./index.html','./styles.css','./explapp-base.v1.css','./explapp-ios.v1.css','./app.js','./manifest.webmanifest','../icons/icon-192.svg','../icons/icon-512.svg','../assets/audio/animals/roar.mp3','../assets/audio/animals/trumpet.mp3','../assets/audio/animals/monkey.mp3','../assets/audio/animals/neigh.mp3','../assets/audio/animals/moo.mp3','../assets/audio/animals/baa.mp3','../assets/audio/animals/woof.mp3','../assets/audio/animals/meow.mp3','../assets/audio/animals/cluck.mp3','../assets/audio/animals/quack.mp3','../assets/audio/animals/squeak.mp3','../assets/audio/animals/fox.mp3','../assets/audio/animals/camel.mp3','../assets/audio/animals/bubbles.mp3','../assets/audio/animals/turtle.mp3','../assets/audio/animals/dolphin.mp3','../assets/audio/animals/giraffe.mp3'];
const HUMAN_AUDIO = ["../assets/audio/human/counting/02.mp3","../assets/audio/human/counting/03.mp3","../assets/audio/human/counting/04.mp3","../assets/audio/human/counting/05.mp3","../assets/audio/human/counting/06.mp3","../assets/audio/human/counting/07.mp3","../assets/audio/human/counting/08.mp3","../assets/audio/human/counting/09.mp3","../assets/audio/human/letters/alif.mp3","../assets/audio/human/letters/ayn.mp3","../assets/audio/human/letters/ba.mp3","../assets/audio/human/letters/dad.mp3","../assets/audio/human/letters/dal.mp3","../assets/audio/human/letters/dhal.mp3","../assets/audio/human/letters/fa.mp3","../assets/audio/human/letters/ghayn.mp3","../assets/audio/human/letters/ha.mp3","../assets/audio/human/letters/haa.mp3","../assets/audio/human/letters/jim.mp3","../assets/audio/human/letters/kaf.mp3","../assets/audio/human/letters/kha.mp3","../assets/audio/human/letters/lam.mp3","../assets/audio/human/letters/mim.mp3","../assets/audio/human/letters/nun.mp3","../assets/audio/human/letters/qaf.mp3","../assets/audio/human/letters/ra.mp3","../assets/audio/human/letters/sad.mp3","../assets/audio/human/letters/shin.mp3","../assets/audio/human/letters/sin.mp3","../assets/audio/human/letters/ta.mp3","../assets/audio/human/letters/tha.mp3","../assets/audio/human/letters/tta.mp3","../assets/audio/human/letters/waw.mp3","../assets/audio/human/letters/ya.mp3","../assets/audio/human/letters/zay.mp3","../assets/audio/human/letters/zza.mp3"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([...ASSETS, ...HUMAN_AUDIO]))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("badr-ios-web-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Safari requests local media byte ranges; serve them from completed offline preloads.
async function humanAudio(request){
  const cached=await (await caches.open(CACHE)).match(request.url);
  if(!cached)return fetch(request);
  const range=request.headers.get('Range');
  if(!range)return cached;
  const bytes=await cached.arrayBuffer(), total=bytes.byteLength;
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  const invalid=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
  if(!match || (!match[1]&&!match[2]) || total===0)return invalid();
  const start=match[1] ? Number(match[1]) : Math.max(0,total-Number(match[2]));
  const end=match[1] && match[2] ? Math.min(Number(match[2]),total-1) : total-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=total||start>end)return invalid();
  return new Response(bytes.slice(start,end+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':`bytes ${start}-${end}/${total}`
  }});
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const audioRoot=new URL('../assets/audio/human/',self.registration.scope).href;
  if(e.request.url.startsWith(audioRoot)){e.respondWith(humanAudio(e.request));return;}
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r => r || fetch(e.request).then(res => { const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); return res; }).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html')))));
});
