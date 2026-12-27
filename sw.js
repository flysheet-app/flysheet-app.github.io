/* Guarda a página para abrir sem internet. Com internet, busca sempre a versão nova. O projeto fica no link e nunca passa por aqui. */
const CACHE = 'flysheet-6305eae904', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('flysheet-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate' && new URL(r.url).pathname.startsWith(new URL('about', self.registration.scope).pathname)) return; /* a página de apresentação não pode entrar no lugar do app guardado */
  if (r.mode !== 'navigate') { e.respondWith(caches.match(r).then(h => h || fetch(r))); return; }
  const saved = () => caches.match('./');
  const net = fetch(r).then(async a => { if (!a.ok) return await saved() || a; const c = await caches.open(CACHE); await c.put('./', a.clone()); return a; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 3000))]).catch(() => null).then(async a => a || await saved() || net));
});
