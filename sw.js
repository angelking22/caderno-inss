/* Service worker: guarda o app no aparelho para funcionar sem internet.
   Ao publicar uma versão nova do index.html, aumente o número de VERSAO. */
const VERSAO = 'caderno-inss-v202612181258';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Página: abre na hora pelo cache (sinal fraco no ônibus não trava nada) e,
   se houver internet, baixa a versão nova em segundo plano para a próxima abertura.
   Demais arquivos: cache primeiro. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    const rede = fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then(c => c.put('./index.html', cp)); } return r; });
    e.respondWith(caches.match('./index.html').then(hit => hit || rede).catch(() => rede));
    e.waitUntil(rede.catch(() => {}));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    const cp = r.clone(); caches.open(VERSAO).then(c => c.put(req, cp)); return r;
  })));
});
