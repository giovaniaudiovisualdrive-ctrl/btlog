// BTLOG — funcionamento offline.
// Guarda o aplicativo e as bibliotecas no aparelho. Os DADOS ficam no banco local
// e não são guardados aqui: sem internet o sistema abre, mas não carrega dados.
const VERSAO = 'btlog-v46';
const BASE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // vídeo da tela de login: direto da rede, sem guardar
  if (req.headers.has('range') || /\.mp4$/.test(url.pathname)) return;
  // banco de dados e login: sempre direto, nunca em cache
  if (/supabase\.co$/.test(url.hostname) || url.pathname.includes('/auth/') || url.pathname.includes('/rest/')) return;
  // telas do próprio app: tenta a rede (pega atualização) e cai para o que está guardado
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // bibliotecas e fontes de fora: usa o que está guardado, e guarda na primeira vez
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(resp => { const c = resp.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return resp; })));
});

// tocar na notificação abre (ou traz para a frente) a tela certa: app do motorista ou sistema
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './motorista/', self.registration.scope);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => { try { return new URL(x.url).pathname === url.pathname; } catch (er) { return false; } });
    return c ? c.focus() : self.clients.openWindow(url.href);
  }));
});

// aviso enviado pelo servidor (checkpoint vencido, emergência, teste): aparece mesmo com o app fechado
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  const url = new URL(d.url || './', self.registration.scope).href;
  e.waitUntil(self.registration.showNotification(d.t || 'BTLOG', {
    body: d.b || '', tag: d.tag || 'btlog', renotify: true, requireInteraction: true,
    vibrate: [450, 150, 450, 150, 450], icon: new URL('icon-192.png', self.registration.scope).href, data: { url }
  }));
});
