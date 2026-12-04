// Configurações globais: tema claro/escuro, notificações e avisos (estoque, contas, tarefas)
(function() {
    var raiz = document.currentScript.src.replace(/config\.js.*$/, '');
    var html = document.documentElement;
    function ler(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
    function cfg() { try { return JSON.parse(localStorage.getItem('nrskConfig')) || {}; } catch (e) { return {}; } }
    function salvarCfg(c) { localStorage.setItem('nrskConfig', JSON.stringify(c)); }

    function aplicarTema(t) {
        html.setAttribute('data-tema', t);
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) m.setAttribute('content', t === 'claro' ? '#f2f5f3' : '#1e2421');
    }
    aplicarTema(cfg().tema || 'escuro');

    var css = document.createElement('style');
    css.textContent =
        ':root[data-tema="claro"]{--bg-color:#f2f5f3;--card-bg:#ffffff;--input-bg:#e8eeea;--text-main:#1b2420;--text-muted:#55625b;--border:#cdd7d1;color-scheme:light}\n' +
        ':root[data-tema="escuro"]{color-scheme:dark}\n' +
        'FIXBTN { color:#fff }\n' +
        '#nrsk-cfg-btn{position:fixed;right:12px;bottom:12px;z-index:9998;width:44px;height:44px;border-radius:50%;border:1px solid var(--border);background:var(--card-bg);color:var(--text-main);font-size:20px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}\n' +
        '#nrsk-cfg{position:fixed;right:12px;bottom:64px;z-index:9998;width:260px;max-width:calc(100% - 24px);background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-radius:12px;padding:14px;display:none;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:inherit}\n' +
        '#nrsk-cfg label{display:block;font-size:13px;color:var(--text-muted);margin:10px 0 4px}\n' +
        '#nrsk-cfg button,#nrsk-cfg input{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid var(--border);background:var(--input-bg);color:var(--text-main);font-size:14px;cursor:pointer}\n' +
        '#nrsk-avisos{position:fixed;left:12px;right:12px;top:12px;z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:420px;margin:0 auto;pointer-events:none}\n' +
        '#nrsk-avisos a{pointer-events:auto;display:block;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-left:5px solid var(--warning);border-radius:10px;padding:10px 12px;font-size:14px;text-decoration:none;box-shadow:0 3px 12px rgba(0,0,0,.35)}\n' +
        '#nrsk-avisos a.urgente{border-left-color:#c0392b}';
    css.textContent = css.textContent.replace('FIXBTN', ":root[data-tema=\"claro\"] .badge-extra,\n:root[data-tema=\"claro\"] .btn-add,\n:root[data-tema=\"claro\"] .btn-finish,\n:root[data-tema=\"claro\"] .btn-status.active-faltou,\n:root[data-tema=\"claro\"] .btn-status.active-pego,\n:root[data-tema=\"claro\"] .edit-banner,\n:root[data-tema=\"claro\"] .mode-btn.active,\n:root[data-tema=\"claro\"] .module-badge,\n:root[data-tema=\"claro\"] .tab-btn.active,\n:root[data-tema=\"claro\"] button.btn-add");
    document.head.appendChild(css);

    // ---------- Avisos ----------
    function isoDia(offset) {
        var d = new Date(); d.setDate(d.getDate() + offset);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function diasAte(iso) {
        if (!iso) return null;
        var p = iso.split('-'); var h = new Date(); h.setHours(0, 0, 0, 0);
        return Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - h) / 86400000);
    }
    function coletar() {
        var av = [], mudar = function(i) { return String(i); };
        ler('meuEstoqueCasa').forEach(function(i) {
            var d = diasAte(i.dataValidade);
            if (d !== null && d < 0) av.push({ k: 'v' + i.id, t: '⛔ Vencido: ' + i.nome, u: 1, p: 'estoque/index.html' });
            else if (d !== null && d <= 7) av.push({ k: 'v' + i.id, t: '⏳ ' + i.nome + ' vence ' + (d === 0 ? 'HOJE' : 'em ' + d + ' dia(s)'), u: d <= 1, p: 'estoque/index.html' });
            if (Number(i.quantidade) <= Number(i.minimo)) av.push({ k: 'f' + i.id, t: '📉 Em falta: ' + i.nome + ' (' + i.quantidade + ' ' + (i.unidade || 'un') + ')', p: 'estoque/index.html' });
        });
        ler('nrskContasCasa').forEach(function(c) {
            if (c.paga) return;
            var d = diasAte(c.vencimento);
            if (d === null) return;
            if (d < 0) av.push({ k: 'c' + c.id, t: '🔴 Conta atrasada: ' + c.nome, u: 1, p: 'contas/index.html' });
            else if (d === 0) av.push({ k: 'c' + c.id, t: '🔴 Conta vence HOJE: ' + c.nome, u: 1, p: 'contas/index.html' });
            else if (d <= 3) av.push({ k: 'c' + c.id, t: '💳 Conta vence em ' + d + ' dia(s): ' + c.nome, p: 'contas/index.html' });
        });
        var tarefas = ler('nrskTarefasCasa').filter(function(t) { return !t.feita; });
        var hoje = isoDia(0), agora = new Date();
        tarefas.filter(function(t) { return t.data === hoje; }).forEach(function(t) {
            av.push({ k: 't' + t.id, t: '✅ Tarefa de hoje' + (t.hora ? ' às ' + t.hora : '') + ': ' + t.titulo, p: 'tarefas/index.html' });
        });
        var horaLembrete = cfg().horaLembrete || '20:00';
        var amanha = tarefas.filter(function(t) { return t.data === isoDia(1); });
        if (amanha.length && (agora.getHours() * 60 + agora.getMinutes()) >= (+horaLembrete.split(':')[0] * 60 + +horaLembrete.split(':')[1])) {
            av.push({ k: 'amanha', t: '🌙 Amanhã você tem ' + amanha.length + ' tarefa(s). Toque para ver.', p: 'tarefas/index.html' });
        }
        return av;
    }
    function notificarSistema(a) {
        if (!('Notification' in window) || Notification.permission !== 'granted') return;
        var opts = { body: 'NRSK SV', icon: raiz + 'assets/icon-192.png', tag: a.k, data: { url: raiz + a.p } };
        if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function(r) { r.showNotification(a.t, opts); }).catch(function() {});
        else try { new Notification(a.t, opts); } catch (e) {}
    }
    function verificar() {
        var vistos; try { vistos = JSON.parse(localStorage.getItem('nrskAvisosVistos')) || {}; } catch (e) { vistos = {}; }
        var hoje = isoDia(0), novos = [];
        Object.keys(vistos).forEach(function(k) { if (vistos[k] !== hoje) delete vistos[k]; });
        coletar().forEach(function(a) { if (vistos[a.k] !== hoje) { vistos[a.k] = hoje; novos.push(a); } });
        novos.sort(function(a, b) { return (b.u ? 1 : 0) - (a.u ? 1 : 0); });
        localStorage.setItem('nrskAvisosVistos', JSON.stringify(vistos));
        if (!novos.length) return novos;
        var box = document.getElementById('nrsk-avisos');
        if (!box) { box = document.createElement('div'); box.id = 'nrsk-avisos'; document.body.appendChild(box); }
        novos.slice(0, 8).forEach(function(a) {
            var el = document.createElement('a'); el.href = raiz + a.p; el.className = 'aviso' + (a.u ? ' urgente' : ''); el.textContent = a.t;
            box.appendChild(el); setTimeout(function() { el.remove(); }, 12000);
            notificarSistema(a);
        });
        if (novos.length > 8) notificarSistema({ k: 'mais', t: '+' + (novos.length - 8) + ' avisos no NRSK SV', p: 'index.html' });
        return novos;
    }

    // ---------- Painel de configurações ----------
    function montarPainel() {
        var btn = document.createElement('button'); btn.id = 'nrsk-cfg-btn'; btn.type = 'button'; btn.title = 'Configurações'; btn.textContent = '⚙️';
        var p = document.createElement('div'); p.id = 'nrsk-cfg';
        var bt = document.createElement('button'); bt.type = 'button';
        function rotuloTema() { bt.textContent = html.getAttribute('data-tema') === 'claro' ? '🌙 Mudar para tema escuro' : '☀️ Mudar para tema claro'; }
        rotuloTema();
        bt.onclick = function() { var t = html.getAttribute('data-tema') === 'claro' ? 'escuro' : 'claro'; aplicarTema(t); var c = cfg(); c.tema = t; salvarCfg(c); rotuloTema(); };
        var bn = document.createElement('button'); bn.type = 'button'; bn.style.marginTop = '8px';
        function rotuloNotif() {
            bn.textContent = !('Notification' in window) ? '🔕 Notificações indisponíveis' : (Notification.permission === 'granted' ? '🔔 Notificações ativadas' : '🔔 Ativar notificações');
        }
        rotuloNotif();
        bn.onclick = function() { if ('Notification' in window) Notification.requestPermission().then(function() { rotuloNotif(); verificar(); }); };
        var lb = document.createElement('label'); lb.textContent = 'Lembrete das tarefas de amanhã (a partir de):';
        var hr = document.createElement('input'); hr.type = 'time'; hr.value = cfg().horaLembrete || '20:00';
        hr.onchange = function() { var c = cfg(); c.horaLembrete = hr.value || '20:00'; salvarCfg(c); };
        [bt, bn, lb, hr].forEach(function(e) { p.appendChild(e); });
        btn.onclick = function() { p.style.display = p.style.display === 'block' ? 'none' : 'block'; };
        document.body.appendChild(p); document.body.appendChild(btn);
    }

    window.nrskAvisos = { verificar: verificar, coletar: coletar };
    document.addEventListener('DOMContentLoaded', function() {
        montarPainel(); verificar();
        setInterval(verificar, 15 * 60 * 1000);
        document.addEventListener('visibilitychange', function() { if (!document.hidden) verificar(); });
    });
})();
