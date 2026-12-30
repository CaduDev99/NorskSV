// Service worker NORSK SV: funciona offline. Atualiza sozinho: serve do cache e renova em segundo plano.
const VERSAO = 'nrsk-sv-v76';
const ARQUIVOS = [
  "./",
  "./armazenamento.js",
  "./assets/fonts/InterVariable.woff2",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/logo.png",
  "./assets/notification-sound.mp3",
  "./config.js",
  "./contas/index.html",
  "./estoque/acoes-estoque.js",
  "./estoque/dados-estoque.js",
  "./estoque/index.html",
  "./estoque/style.css",
  "./estoque/tela-estoque.js",
  "./financas/app-contas.js",
  "./financas/app-financas.js",
  "./financas/app-investimentos.js",
  "./financas/dados-contas.js",
  "./financas/dados-financas.js",
  "./financas/index.html",
  "./financas/style.css",
  "./home.js",
  "./home-weather.js",
  "./horta/app-horta.js",
  "./horta/dados-horta.js",
  "./horta/fichas-plantas.js",
  "./horta/guia-horta.js",
  "./horta/index.html",
  "./horta/style.css",
  "./index.html",
  "./manifest.json",
  "./modern-layout.js",
  "./module-swipe.js",
  "./modern-ui.css",
  "./manual/index.html",
  "./manual/style.css",
  "./manual/app-manual.js",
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
  "./saude/app-saude.js",
  "./saude/dados-saude.js",
  "./saude/index.html",
  "./saude/style.css",
  "./util.js",
  "./veiculos/app-veiculos.js",
  "./veiculos/dados-veiculos.js",
  "./veiculos/index.html",
  "./veiculos/style.css"
];

self.addEventListener('install', function(e) {
    e.waitUntil(caches.open(VERSAO).then(function(c) { return c.addAll(ARQUIVOS); }).then(function() { return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e) {
    e.waitUntil(caches.keys().then(function(ks) {
        return Promise.all(ks.filter(function(k) { return k.indexOf('nrsk-sv-') === 0 && k !== VERSAO; }).map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e) {
    if (e.request.method !== 'GET') return;
    var url = new URL(e.request.url);
    if (url.origin !== self.location.origin) return;
    e.respondWith(caches.open(VERSAO).then(async function(c) {
        if (e.request.mode === 'navigate') {
            try {
                var pagina = await fetch(e.request);
                if (pagina && pagina.ok) c.put(e.request, pagina.clone()).catch(function() {});
                return pagina;
            } catch (erro) {
                return (await c.match(e.request, { ignoreSearch: true })) || (await c.match('./index.html')) || Response.error();
            }
        }
        var guardado = await c.match(e.request, { ignoreSearch: true });
        if (guardado) {
            fetch(e.request).then(function(r) { if (r && r.ok) c.put(e.request, r.clone()).catch(function() {}); }).catch(function() {});
            return guardado;
        }
        try {
            var recurso = await fetch(e.request);
            if (recurso && recurso.ok) c.put(e.request, recurso.clone()).catch(function() {});
            return recurso;
        } catch (erro) { return Response.error(); }
    }));
});

self.addEventListener('notificationclick', function(e) {
    e.notification.close();
    const alvo = (e.notification.data && e.notification.data.url) || './index.html';
    const url = new URL(alvo, self.registration.scope).href;
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(cs) {
        for (const c of cs) { if (new URL(c.url).href === url && 'focus' in c) return c.focus(); }
        return self.clients.openWindow(url);
    }));
});
