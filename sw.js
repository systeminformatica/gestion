// System Gestión — funcionamiento sin conexión (la pantalla abre aunque no haya internet)
const V='sg-v2110';
const CORE=['app.html','seguimiento.html','lista.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('supabase.co')||u.hostname==='wa.me')return; // los datos siempre van directo a la nube
  const guardar=res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res};
  if(u.origin===location.origin){ // páginas propias: primero internet (versión nueva), si no hay, la guardada
    e.respondWith(fetch(r).then(guardar).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('app.html'))));return}
  if(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){ // librerías y fuentes: primero lo guardado
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(guardar)))}
});
