// Service worker NORSK SV: funciona offline. Atualiza sozinho: serve do cache e renova em segundo plano.
const VERSAO = 'nrsk-sv-v14';
const ARQUIVOS = [
  "./",
  "./armazenamento.js",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/logo.png",
  "./config.js",
  "./contas/index.html",
  "./estoque/acoes-estoque.js",
  "./estoque/dados-estoque.js",
  "./estoque/index.html",
  "./estoque/style.css",
  "./estoque/tela-estoque.js",
  "./financas/app-contas.js",
  "./financas/app-financas.js",
  "./financas/dados-contas.js",
  "./financas/dados-financas.js",
  "./financas/index.html",
  "./financas/style.css",
  "./home.js",
  "./horta/app-horta.js",
  "./horta/dados-horta.js",
  "./horta/fichas-plantas.js",
  "./horta/guia-horta.js",
  "./horta/index.html",
  "./horta/style.css",
  "./index.html",
  "./manifest.json",
  "./mercado/acoes-mercado.js",
  "./mercado/dados-mercado.js",
  "./mercado/index.html",
  "./mercado/modal-mercado.js",
  "./mercado/style.css",
  "./mercado/tela-mercado.js",
  "./notas/app-notas.js",
  "./notas/index.html",
  "./notas/style.css",
  "./style.css",
  "./tarefas/app-tarefas.js",
  "./tarefas/dados-tarefas.js",
  "./tarefas/index.html",
  "./tarefas/style.css",
  "./util.js"
];

self.addEventListener('install', function(e) {
    e.waitUntil(caches.open(VERSAO).then(function(c) { return c.addAll(ARQUIVOS); }).then(function() { return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e) {
    e.waitUntil(caches.keys().then(function(ks) {
        return Promise.all(ks.filter(function(k) { return k !== VERSAO; }).map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e) {
    if (e.request.method !== 'GET') return;
    e.respondWith(caches.open(VERSAO).then(async function(c) {
        const guardado = await c.match(e.request, { ignoreSearch: true });
        const rede = fetch(e.request).then(function(r) { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(function() { return null; });
        return guardado || (await rede) || c.match('./index.html');
    }));
});

self.addEventListener('notificationclick', function(e) {
    e.notification.close();
    const url = (e.notification.data && e.notification.data.url) || './index.html';
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(cs) {
        for (const c of cs) { if (c.url === url && 'focus' in c) return c.focus(); }
        return self.clients.openWindow(url);
    }));
});
