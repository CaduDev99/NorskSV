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
        ':root[data-tema="claro"] .module-card:hover{background-color:#e1eae4}\n' +
        
        '#btnConfigHome{font-size:1.45rem;line-height:1;padding:5px 14px}\n' +
        '#nrsk-cfg-btn{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:9998;width:46px;height:46px;border-radius:50%;border:2px solid var(--text-main);background:var(--accent);color:#fff;font-size:22px;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.45)}\n' +
        '#nrsk-cfg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;width:290px;max-width:calc(100% - 24px);background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-radius:12px;padding:14px;display:none;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:inherit}\n' +
        '#nrsk-cfg label{display:block;font-size:13px;color:var(--text-muted);margin:10px 0 4px}\n' +
        '#nrsk-cfg button,#nrsk-cfg input,#nrsk-cfg select{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid var(--border);background:var(--input-bg);color:var(--text-main);font-size:14px;cursor:pointer}\n' +
        '#nrsk-avisos{position:fixed;left:12px;right:12px;top:calc(70px + env(safe-area-inset-top,0px));z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:420px;margin:0 auto;pointer-events:none}\n' +
        '#nrsk-avisos a{pointer-events:auto;display:block;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-left:5px solid var(--warning);border-radius:10px;padding:10px 12px;font-size:14px;text-decoration:none;box-shadow:0 3px 12px rgba(0,0,0,.35)}\n' +
        '#nrsk-avisos a.urgente{border-left-color:#c0392b}';
    css.textContent = css.textContent.replace('FIXBTN', ":root[data-tema=\"claro\"] .backup-actions button:hover,\n:root[data-tema=\"claro\"] .badge-alta,\n:root[data-tema=\"claro\"] .badge-baixa,\n:root[data-tema=\"claro\"] .badge-extra,\n:root[data-tema=\"claro\"] .badge-late,\n:root[data-tema=\"claro\"] .badge-low,\n:root[data-tema=\"claro\"] .badge-media,\n:root[data-tema=\"claro\"] .badge-ok,\n:root[data-tema=\"claro\"] .badge-out,\n:root[data-tema=\"claro\"] .badge-warn,\n:root[data-tema=\"claro\"] .btn-add,\n:root[data-tema=\"claro\"] .btn-add:hover,\n:root[data-tema=\"claro\"] .btn-back:hover,\n:root[data-tema=\"claro\"] .btn-clear-history:hover,\n:root[data-tema=\"claro\"] .btn-finish,\n:root[data-tema=\"claro\"] .btn-finish:hover,\n:root[data-tema=\"claro\"] .btn-status.active-faltou,\n:root[data-tema=\"claro\"] .edit-banner,\n:root[data-tema=\"claro\"] .mode-btn.active,\n:root[data-tema=\"claro\"] .module-badge,\n:root[data-tema=\"claro\"] .module-badge.badge-alert,\n:root[data-tema=\"claro\"] .qty-btn:hover,\n:root[data-tema=\"claro\"] .tab-btn.active,\n:root[data-tema=\"claro\"] button.btn-add,\n:root[data-tema=\"claro\"] button.btn-add:hover");
    css.textContent += "\n.nrsk-add-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:12px;margin:10px 0;border:2px dashed var(--accent);border-radius:8px;background:transparent;color:var(--text-main);font-size:15px;font-weight:600;cursor:pointer;font-family:inherit}\n.nrsk-add-btn .mais{font-size:1.5rem;line-height:1;color:var(--accent)}\n.nrsk-add-btn:hover{background:var(--primary);color:#fff}\n.nrsk-add-btn:hover .mais{color:#fff}\n:root[data-tema=\"claro\"] .mode-btn.active, :root[data-tema=\"claro\"] .mode-btn.active strong, :root[data-tema=\"claro\"] .mode-btn.active small,\n:root[data-tema=\"claro\"] .tab-btn.active, :root[data-tema=\"claro\"] .tab-btn.active span, :root[data-tema=\"claro\"] .mode-btn.active .mode-icon { color:#fff }\n:root[data-tema=\"claro\"] .mode-btn:not(.active):hover { background-color:#e1eae4 }\n@media (max-width:640px){\n  .summary-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}\n  .summary-grid>.summary-card:last-child:nth-child(odd){grid-column:1/-1}\n  .summary-card{padding:10px 12px!important;min-width:0}\n  .summary-card strong{font-size:1.02rem!important;overflow-wrap:anywhere}\n  .summary-card span{font-size:.72rem!important}\n  .saldo-edit{gap:6px}\n  .saldo-edit input{width:0;min-width:0;padding:8px;font-size:14px}\n  .saldo-edit button{padding:8px 10px;font-size:13px}\n}\n";
    css.textContent += ":root[data-tema=\"claro\"] .total-highlight,\n:root[data-tema=\"claro\"] .shop-card.status-pego,\n:root[data-tema=\"claro\"] .shop-card.status-pego .shop-title,\n:root[data-tema=\"claro\"] .diff-box.diff-ok,\n:root[data-tema=\"claro\"] .summary-card.card-paid strong,\n:root[data-tema=\"claro\"] .summary-card.card-paid,\n:root[data-tema=\"claro\"] .bill-card.status-paga,\n:root[data-tema=\"claro\"] .positivo { color:#1b6b43 }\n:root[data-tema=\"claro\"] .negativo { color:#b02a24 }\n:root[data-tema=\"claro\"] .diff-box.diff-alert { color:#8a5a00 }\n:root[data-tema=\"claro\"] .shop-card.status-pego { background-color:#e3f1e9 }\n";
    css.textContent += ":root[data-tema=\"claro\"] .btn-status.active-pego, :root[data-tema=\"claro\"] .btn-pay.paid { color:#fff }\n";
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
            if (d < 0) av.push({ k: 'c' + c.id, t: '🔴 Conta atrasada: ' + c.nome, u: 1, p: 'financas/index.html#contas' });
            else if (d === 0) av.push({ k: 'c' + c.id, t: '🔴 Conta vence HOJE: ' + c.nome, u: 1, p: 'financas/index.html#contas' });
            else if (d <= 3) av.push({ k: 'c' + c.id, t: '💳 Conta vence em ' + d + ' dia(s): ' + c.nome, p: 'financas/index.html#contas' });
        });
        var fin; try { fin = JSON.parse(localStorage.getItem('nrskFinancas')) || {}; } catch (e) { fin = {}; }
        var dHoje = new Date().getDate(), dAmanha = new Date(Date.now() + 86400000).getDate();
        (fin.assinaturas || []).forEach(function(a) {
            if (a.ativa === false) return;
            if (+a.dia === dHoje) av.push({ k: 'a' + a.id, t: '📺 Assinatura cobra HOJE: ' + a.nome, p: 'financas/index.html' });
            else if (+a.dia === dAmanha) av.push({ k: 'a' + a.id, t: '📺 Assinatura cobra amanhã: ' + a.nome, p: 'financas/index.html' });
        });
        (fin.recebimentos || []).forEach(function(r) {
            if (!r.recebido && r.data === isoDia(0)) av.push({ k: 'r' + r.id, t: '💰 Você deve receber hoje: ' + r.desc, p: 'financas/index.html' });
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
        var lc = document.createElement('label'); lc.textContent = 'Cópias automáticas dos dados (7 dias):';
        var sel = document.createElement('select');
        var br = document.createElement('button'); br.type = 'button'; br.style.marginTop = '8px'; br.textContent = '🕑 Restaurar a cópia escolhida';
        var st = document.createElement('p'); st.style.cssText = 'font-size:12px;color:var(--text-muted);margin-top:8px';
        function atualizarCopias() {
            if (!window.nrskArmazenamento) return;
            window.nrskArmazenamento.listarCopias().then(function(l) {
                sel.textContent = '';
                if (!l.length) { var o = document.createElement('option'); o.textContent = 'Nenhuma cópia ainda'; sel.appendChild(o); }
                l.forEach(function(d) { var o = document.createElement('option'); o.value = d; o.textContent = d.split('-').reverse().join('/'); sel.appendChild(o); });
            });
            window.nrskArmazenamento.persistido().then(function(ok) { st.textContent = ok ? '💾 Armazenamento protegido pelo navegador.' : '💾 Os dados também são espelhados em um segundo local do navegador.'; });
        }
        br.onclick = function() {
            if (!sel.value || !confirm('Substituir os dados atuais pela cópia de ' + sel.options[sel.selectedIndex].text + '?')) return;
            window.nrskArmazenamento.restaurarCopia(sel.value).then(function(ok) { if (ok) location.reload(); });
        };
        [bt, bn, lb, hr, lc, sel, br, st].forEach(function(e) { p.appendChild(e); });
        var alternar = function() { p.style.display = p.style.display === 'block' ? 'none' : 'block'; if (p.style.display === 'block') atualizarCopias(); };
        btn.onclick = alternar;
        var fechar = document.createElement('button'); fechar.type = 'button'; fechar.textContent = 'Fechar'; fechar.style.marginTop = '12px'; fechar.onclick = alternar; p.appendChild(fechar);
        document.body.appendChild(p);
        var linhaHome = document.querySelector('.backup-actions');
        if (!linhaHome) document.body.appendChild(btn); // só aparece flutuante se a página não tiver a linha de botões
        if (linhaHome) {
            var bh = document.createElement('button'); bh.type = 'button'; bh.id = 'btnConfigHome'; bh.textContent = '⚙️'; bh.title = 'Configurações (tema e avisos)'; bh.setAttribute('aria-label', 'Configurações'); bh.onclick = alternar;
            linhaHome.appendChild(bh);
        }
    }

    // ---------- Botão "voltar" do celular: dentro de um módulo, volta para a tela inicial ----------
    function voltarComBotaoDoCelular() {
        var rel = location.href.slice(raiz.length);
        if (location.href.indexOf(raiz) !== 0 || !/^(estoque|mercado|financas|horta|tarefas)\//.test(rel)) return;
        var hrefBase = location.href;
        history.pushState({ nrsk: 1 }, '', location.href);
        window.addEventListener('popstate', function() {
            if (location.href !== hrefBase) return; // mudança só de #âncora: não é o botão voltar
            var abertos = [].filter.call(document.querySelectorAll('.modal-overlay'), function(m) { return getComputedStyle(m).display !== 'none'; });
            if (abertos.length) {
                abertos.forEach(function(m) { m.style.display = 'none'; });
                history.pushState({ nrsk: 1 }, '', location.href);
                return;
            }
            if (document.referrer && document.referrer.indexOf(raiz) === 0) history.back();
            else location.replace(raiz + 'index.html');
        });
    }
    voltarComBotaoDoCelular();

    // ---------- Formulários recolhidos: só aparecem ao tocar no "＋" ----------
    function recolherFormularios() {
        var alvos = [
            ['itemForm', 'Adicionar item ao estoque'], ['formPlanejar', 'Adicionar item à lista'], ['formExtra', 'Pegou algo fora da lista?'],
            ['formTarefa', 'Nova tarefa'], ['formConta', 'Nova conta'], ['formCultura', 'Nova cultura']
        ];
        window.nrskFormularios = {};
        alvos.forEach(function(a) {
            var f = document.getElementById(a[0]); if (!f) return;
            var cx = f.closest('.form-card, .extra-card') || f;
            var b = document.createElement('button'); b.type = 'button'; b.className = 'nrsk-add-btn';
            function rotulo(aberto) {
                b.textContent = '';
                var m = document.createElement('span'); m.className = 'mais'; m.textContent = aberto ? '✕' : '＋';
                b.appendChild(m); b.appendChild(document.createTextNode(aberto ? 'Fechar' : a[1]));
            }
            function abrir() {
                cx.style.display = ''; rotulo(true);
                setTimeout(function() { var i = f.querySelector('input:not([type=hidden])'); if (i) i.focus(); if (cx.scrollIntoView) cx.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 50);
            }
            function fechar() { cx.style.display = 'none'; rotulo(false); }
            b.onclick = function() { if (cx.style.display === 'none') abrir(); else fechar(); };
            f.addEventListener('submit', function() { setTimeout(fechar, 0); });
            cx.parentNode.insertBefore(b, cx);
            fechar();
            window.nrskFormularios[a[0]] = { abrir: abrir, fechar: fechar };
        });
        // editar um item do estoque abre o formulário já preenchido
        if (typeof window.iniciarEdicao === 'function' && window.nrskFormularios.itemForm) {
            var original = window.iniciarEdicao;
            window.iniciarEdicao = function() { window.nrskFormularios.itemForm.abrir(); return original.apply(this, arguments); };
        }
    }

    window.nrskAvisos = { verificar: verificar, coletar: coletar };
    document.addEventListener('DOMContentLoaded', function() {
        montarPainel(); recolherFormularios(); verificar();
        setInterval(verificar, 15 * 60 * 1000);
        document.addEventListener('visibilitychange', function() { if (!document.hidden) verificar(); });
    });
})();
