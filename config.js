// Configurações globais: tema claro/escuro, notificações e avisos (estoque, contas, tarefas)
(function() {
    var raiz = document.currentScript.src.replace(/config\.js.*$/, '');
    var html = document.documentElement;
    window.nrskCapPlugin = window.nrskCapPlugin || function(nome) {
        var c = window.Capacitor;
        if (!c) return null;
        if (c.Plugins && c.Plugins[nome]) return c.Plugins[nome];
        if (typeof c.registerPlugin !== 'function') return null;
        c.__nrskPlugins = c.__nrskPlugins || {};
        if (!c.__nrskPlugins[nome]) c.__nrskPlugins[nome] = c.registerPlugin(nome);
        return c.__nrskPlugins[nome];
    };
    var ultimoSomNotificacao = 0;
    function tocarSomNotificacao() {
        if (!/Electron/i.test(navigator.userAgent)) return;
        var agora = Date.now();
        if (agora - ultimoSomNotificacao < 1500) return;
        ultimoSomNotificacao = agora;
        try {
            var som = new Audio(new URL('assets/notification-sound.mp3', new URL(raiz, document.baseURI)).href);
            som.volume = 0.8;
            som.play().catch(function() {});
        } catch (e) {}
    }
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
        '#btnConfigHome{font-size:1.45rem;line-height:1;padding:5px 14px}\n' +
        '#nrsk-cfg-btn{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:9998;width:46px;height:46px;border-radius:50%;border:2px solid var(--text-main);background:var(--accent);color:#fff;font-size:22px;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.45)}\n' +
        '#nrsk-cfg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;width:min(390px,calc(100% - 24px));max-height:88vh;overflow:auto;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-radius:12px;padding:14px;display:none;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:inherit}\n' +
        '#nrsk-cfg label{display:block;font-size:13px;color:var(--text-muted);margin:10px 0 4px}\n' +
        '.nrsk-cfg-cabecalho{display:flex;align-items:center;gap:10px;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid var(--border)}\n' +
        '.nrsk-cfg-cabecalho img{width:44px;height:44px;object-fit:contain;border-radius:10px}\n' +
        '.nrsk-cfg-cabecalho h2{margin:0;font-size:19px;letter-spacing:-.3px}\n' +
        '.nrsk-cfg-cabecalho p{margin:2px 0 0;font-size:12px;color:var(--text-muted)}\n' +
        '#nrsk-cfg button,#nrsk-cfg input,#nrsk-cfg select{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid var(--border);background:var(--input-bg);color:var(--text-main);font-size:14px;cursor:pointer}\n' +
        '#nrsk-avisos{position:fixed;left:12px;right:12px;top:calc(70px + env(safe-area-inset-top,0px));z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:420px;margin:0 auto;pointer-events:none}\n' +
        '#nrsk-avisos a{pointer-events:auto;display:block;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-left:5px solid var(--warning);border-radius:10px;padding:10px 12px;font-size:14px;text-decoration:none;box-shadow:0 3px 12px rgba(0,0,0,.35)}\n' +
        '#nrsk-avisos a.urgente{border-left-color:#c0392b}\n' +
        '.nrsk-footer{margin:36px auto 0;padding:16px 12px 28px;border-top:1px solid var(--border);text-align:center;color:var(--text-muted);font-size:12px;line-height:1.55;max-width:900px}.nrsk-footer p{margin:2px 0}\n' +
        '.nrsk-add-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:12px;margin:10px 0;border:2px dashed var(--accent);border-radius:8px;background:transparent;color:var(--text-main);font-size:15px;font-weight:600;cursor:pointer;font-family:inherit}\n' +
        '.nrsk-add-btn .mais{font-size:1.5rem;line-height:1;color:var(--accent)}\n' +
        '.nrsk-add-btn:hover{background:var(--primary);color:#fff}\n' +
        '.nrsk-add-btn:hover .mais{color:#fff}\n' +
        '@media (max-width:640px){.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.summary-grid>.summary-card:last-child:nth-child(odd){grid-column:1/-1}.summary-card{padding:10px 12px;min-width:0}.summary-card strong{font-size:1.02rem;overflow-wrap:anywhere}.summary-card span{font-size:.72rem}.saldo-edit{gap:6px}.saldo-edit input{width:100%;min-width:0;flex:1 1 100%;padding:8px;font-size:14px}.saldo-edit button{padding:8px 10px;font-size:13px}}\n' +
        '.backup-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}\n' +
        '.backup-actions button,.backup-actions a.btn-back{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:8px 13px;border:1px solid rgba(108,196,151,.2);border-radius:10px;background:linear-gradient(145deg,#2b3530,#222a26);color:#dce5df;font-family:inherit;font-size:11px;font-weight:650;line-height:1.2;text-decoration:none;cursor:pointer;box-shadow:0 5px 15px rgba(0,0,0,.14);transition:transform .16s ease,border-color .16s ease,background .16s ease}\n' +
        '.backup-actions button:hover,.backup-actions a.btn-back:hover{transform:translateY(-1px);border-color:rgba(108,196,151,.58);background:linear-gradient(145deg,#30463a,#26342c);color:#fff}\n' +
        '.backup-actions a.btn-back{border-color:var(--accent)}\n' +
        '.backup-actions .finance-tool-icon{width:16px;height:16px;flex:none;fill:none;stroke:#9fceb2;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n' +
        '.backup-actions #btnConfigHome.finance-config-button{width:auto;height:auto;min-height:40px;padding:8px 13px;border-radius:10px;font-size:11px}\n' +
        '.backup-actions #btnAjuda.finance-help-button{width:auto;height:auto;min-height:38px;padding:5px 11px 5px 6px;border:1px solid var(--border);border-radius:999px;background:rgba(74,120,98,.12);color:#dce5df;font:inherit;font-size:11px;font-weight:650;box-shadow:none}\n' +
        '.backup-actions #btnAjuda.finance-help-button:hover{transform:none;border-color:#6cc497;background:rgba(74,120,98,.25)}\n' +
        '.backup-actions #btnAjuda.finance-help-button span{display:grid;place-items:center;width:25px;height:25px;border:1px solid rgba(108,196,151,.45);border-radius:50%;background:#2d4c3e;color:#bfe5cd;font-family:Georgia,serif;font-size:17px;font-weight:700;line-height:1}\n' +
        '.backup-actions #btnAjuda.finance-help-button b{font-size:11px;white-space:nowrap}\n' +
        '.ajuda-modal{display:none;position:fixed;inset:0;background:rgba(8,12,10,.78);z-index:10000;align-items:center;justify-content:center;overflow:auto;padding:18px}\n' +
        '.ajuda-box{position:relative;background:var(--card-bg);color:var(--text-main);border:1px solid rgba(108,196,151,.28);border-radius:16px;padding:22px;max-width:640px;width:100%;max-height:min(86vh,780px);overflow-y:auto;box-shadow:0 20px 70px rgba(0,0,0,.42)}\n' +
        '.ajuda-eyebrow{display:block;color:#91a39a;font-size:10px;font-weight:700;letter-spacing:1.35px}\n' +
        '.ajuda-box h2{margin:6px 40px 14px 0;font-size:1.25rem;letter-spacing:-.25px}\n' +
        '.ajuda-secoes{display:grid;gap:10px}\n' +
        '.ajuda-secao{padding:12px 14px;border:1px solid rgba(176,186,181,.12);border-left:3px solid #6cc497;border-radius:10px;background:rgba(24,29,26,.42)}\n' +
        '.ajuda-secao h4{margin:0 0 6px;color:#c4e1cf;font-size:.9rem}\n' +
        '.ajuda-secao ul{padding-left:18px;margin:0}\n' +
        '.ajuda-secao li{color:#c6d0ca;font-size:.86rem;line-height:1.55;margin-bottom:4px}\n' +
        '.ajuda-secao li:last-child{margin-bottom:0}\n' +
        '.ajuda-box .ajuda-fechar{position:absolute;top:14px;right:14px;width:34px;height:34px;padding:0;border-radius:50%;border:1px solid var(--border);background:#202923;color:var(--text-main);font-size:20px;line-height:1;cursor:pointer}\n' +
        '.ajuda-box .ajuda-fechar:hover{border-color:var(--accent);background:var(--primary);color:#fff}\n' +
        '.ajuda-rodape{display:flex;justify-content:flex-end;margin-top:14px;padding-top:12px;border-top:1px solid var(--border)}\n' +
        '.ajuda-link-manual{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:1px solid rgba(108,196,151,.35);border-radius:9px;background:rgba(74,120,98,.16);color:#cfe4d6;font-size:.84rem;font-weight:650;text-decoration:none}\n' +
        '.ajuda-link-manual:hover{background:var(--primary);border-color:#6cc497;color:#fff}\n' +
        '@media(max-width:700px){.backup-actions{gap:5px}.backup-actions .finance-tool-button{width:40px;height:40px;min-height:40px;flex:none;padding:0;gap:0;border-radius:11px}.backup-actions .finance-tool-button .tool-label,.backup-actions #btnConfigHome .tool-label,.backup-actions #btnAjuda.finance-help-button b{display:none}.backup-actions .finance-tool-button .finance-tool-icon{width:20px;height:20px}.backup-actions #btnConfigHome.finance-config-button{width:40px;height:40px;min-height:40px;padding:0;border-radius:11px}.backup-actions #btnAjuda.finance-help-button{width:40px;height:40px;min-height:40px;padding:0;justify-content:center;border-radius:50%}.backup-actions #btnAjuda.finance-help-button span{width:27px;height:27px}.fin-topbar .finance-help-button{width:40px;height:40px;padding:0;justify-content:center;border-radius:50%}.fin-topbar .finance-help-button b{display:none}}\n';
    document.head.appendChild(css);

    // ---------- Bloqueio opcional por PIN local ----------
    var CHAVE_PIN = 'nrskPin';
    var CHAVE_DESBLOQUEADO = 'nrskDesbloqueado';
    function lerPin() {
        try {
            var d = JSON.parse(localStorage.getItem(CHAVE_PIN) || 'null');
            return d && d.ativo && typeof d.hash === 'string' && typeof d.salt === 'string' ? d : null;
        } catch (e) { return null; }
    }
    function gerarSalt() {
        var arr = new Uint8Array(16);
        if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
        else for (var i = 0; i < 16; i++) arr[i] = Math.floor(Math.random() * 256);
        return Array.prototype.map.call(arr, function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    async function hashPin(pin, salt) {
        var texto = salt + ':' + String(pin);
        if (window.crypto && crypto.subtle && typeof TextEncoder === 'function') {
            var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
            return Array.prototype.map.call(new Uint8Array(buf), function(b) { return b.toString(16).padStart(2, '0'); }).join('');
        }
        // Fallback determinístico (DJB2x2) apenas se crypto.subtle estiver indisponível
        var h1 = 5381, h2 = 52711;
        for (var i = 0; i < texto.length; i++) {
            var c = texto.charCodeAt(i);
            h1 = ((h1 << 5) + h1) ^ c;
            h2 = ((h2 << 5) + h2) ^ c;
        }
        return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
    }
    function mostrarTelaPin() {
        var salvo = lerPin();
        if (!salvo || document.getElementById('nrsk-pin-lock')) return;
        var overlay = document.createElement('div');
        overlay.id = 'nrsk-pin-lock';
        overlay.className = 'nrsk-pin-lock';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Desbloquear NORSK SV');
        var card = document.createElement('div');
        card.className = 'nrsk-pin-card';
        var img = document.createElement('img');
        img.src = raiz + 'assets/logo.png';
        img.alt = 'NORSK SV';
        var h2 = document.createElement('h2');
        h2.textContent = 'NORSK SV bloqueado';
        var p = document.createElement('p');
        p.textContent = 'Digite seu PIN para continuar.';
        var inp = document.createElement('input');
        inp.type = 'password';
        inp.inputMode = 'numeric';
        inp.maxLength = 8;
        inp.autocomplete = 'off';
        inp.className = 'nrsk-pin-input';
        inp.setAttribute('aria-label', 'PIN');
        var err = document.createElement('div');
        err.className = 'nrsk-pin-err';
        err.setAttribute('role', 'alert');
        var pad = document.createElement('div');
        pad.className = 'nrsk-pin-pad';
        async function tentar() {
            var digitado = inp.value.trim();
            if (!digitado) return;
            var h = await hashPin(digitado, salvo.salt);
            if (h === salvo.hash) {
                try { sessionStorage.setItem(CHAVE_DESBLOQUEADO, '1'); } catch (e) {}
                overlay.remove();
            } else {
                inp.value = '';
                err.textContent = 'PIN incorreto. Tente novamente.';
                card.classList.remove('shake');
                void card.offsetWidth;
                card.classList.add('shake');
                inp.focus();
            }
        }
        ['1','2','3','4','5','6','7','8','9','⌫','0','OK'].forEach(function(k) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'nrsk-pin-key' + (k === 'OK' ? ' ok' : '');
            b.textContent = k;
            b.onclick = function() {
                err.textContent = '';
                if (k === '⌫') inp.value = inp.value.slice(0, -1);
                else if (k === 'OK') tentar();
                else if (inp.value.length < 8) inp.value += k;
                inp.focus();
            };
            pad.appendChild(b);
        });
        inp.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') { e.preventDefault(); tentar(); }
        });
        card.appendChild(img); card.appendChild(h2); card.appendChild(p);
        card.appendChild(inp); card.appendChild(err); card.appendChild(pad);
        overlay.appendChild(card);
        document.body.appendChild(overlay);
        setTimeout(function() { inp.focus(); }, 30);
    }
    try {
        if (lerPin() && sessionStorage.getItem(CHAVE_DESBLOQUEADO) !== '1') {
            if (document.body) mostrarTelaPin();
            else document.addEventListener('DOMContentLoaded', mostrarTelaPin);
        }
    } catch (e) {}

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
    function agendarAvisosNativos() {
        var c = window.Capacitor;
        var nativo = window.nrskCapPlugin('LocalNotifications');
        if (!c || !c.isNativePlatform || !c.isNativePlatform() || !nativo) return;
        Promise.resolve(nativo.checkPermissions()).then(function(permissao) {
            if (!permissao || permissao.display !== 'granted') return;
            return nativo.createChannel({ id: 'norsk-sv-alertas', name: 'Avisos do NORSK SV', description: 'Validades, contas e tarefas', importance: 4, sound: 'notification_sound.mp3', vibration: true, visibility: 1 }).then(function() {
                var agora = new Date();
                var agenda = [];
                var chaveIds = 'nrskAvisosNativosAgendados';
                function urlApp(pagina) { return new URL(pagina, new URL(raiz, document.baseURI)).href; }
                function dataHora(iso, hora) {
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
                    var partes = (hora || '09:00').split(':');
                    var d = new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), +(partes[0] || 9), +(partes[1] || 0), 0, 0);
                    return isNaN(d.getTime()) ? null : d;
                }
                function incluir(chave, texto, iso, hora, pagina) {
                    var quando = dataHora(iso, hora);
                    if (!quando || quando <= agora || quando.getTime() - agora.getTime() > 60 * 86400000) return;
                    var id = 17;
                    String(chave).split('').forEach(function(letra) { id = (id * 31 + letra.charCodeAt(0)) & 0x7fffffff; });
                    agenda.push({ id: id || 17, title: 'NORSK SV', body: texto, schedule: { at: quando }, channelId: 'norsk-sv-alertas', smallIcon: 'ic_stat_norsk', iconColor: '#6cc497', extra: { url: urlApp(pagina) } });
                }
                var tarefas = ler('nrskTarefasCasa');
                var horaLembrete = cfg().horaLembrete || '20:00';
                tarefas.forEach(function(t) {
                    if (t.feita || !t.data) return;
                    incluir('tarefa:' + t.id, 'Tarefa' + (t.hora ? ' às ' + t.hora : '') + ': ' + t.titulo, t.data, t.hora || '09:00', 'tarefas/index.html');
                    var v = dataHora(t.data, horaLembrete);
                    if (v) { v.setDate(v.getDate() - 1); if (v > agora) incluir('lembrete-tarefa:' + t.id, 'Amanhã: ' + t.titulo, v.toISOString().slice(0, 10), horaLembrete, 'tarefas/index.html'); }
                });
                ler('meuEstoqueCasa').forEach(function(i) {
                    if (!i.dataValidade) return;
                    var aviso = dataHora(i.dataValidade, '09:00');
                    if (!aviso) return;
                    aviso.setDate(aviso.getDate() - 7);
                    incluir('validade:' + i.id, i.nome + ' vence em até 7 dias.', aviso.toISOString().slice(0, 10), '09:00', 'estoque/index.html');
                });
                ler('nrskContasCasa').forEach(function(conta) {
                    if (conta.paga || !conta.vencimento) return;
                    var aviso = dataHora(conta.vencimento, '09:00');
                    if (!aviso) return;
                    aviso.setDate(aviso.getDate() - 3);
                    incluir('conta:' + conta.id, 'A conta ' + conta.nome + ' vence em até 3 dias.', aviso.toISOString().slice(0, 10), '09:00', 'financas/index.html#contas');
                });
                agenda = agenda.slice(0, 60);
                var anteriores = [];
                try { anteriores = JSON.parse(localStorage.getItem(chaveIds) || '[]'); } catch (e) {}
                var cancelar = anteriores.filter(function(id) { return Number.isInteger(id); }).map(function(id) { return { id: id }; });
                var cancelamento = cancelar.length ? nativo.cancel({ notifications: cancelar }).catch(function() {}) : Promise.resolve();
                return cancelamento.then(function() {
                    if (agenda.length) return nativo.schedule({ notifications: agenda }).then(function() { localStorage.setItem(chaveIds, JSON.stringify(agenda.map(function(a) { return a.id; }))); });
                    localStorage.removeItem(chaveIds);
                });
            });
        }).catch(function() {});
    }
    function notificarSistema(a) {
        var capacitor = window.Capacitor;
        var nativo = window.nrskCapPlugin('LocalNotifications');
        if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && nativo) {
            var id = 1;
            for (var i = 0; i < String(a.k).length; i++) id = (id * 31 + String(a.k).charCodeAt(i)) & 0x7fffffff;
            nativo.schedule({ notifications: [{
                id: id || 1,
                title: 'NORSK SV',
                body: a.t,
                schedule: { at: new Date(Date.now() + 1000), allowWhileIdle: true },
                channelId: 'norsk-sv-alertas',
                smallIcon: 'ic_stat_norsk',
                iconColor: '#6cc497',
                extra: { url: new URL(a.p, new URL(raiz, document.baseURI)).href }
            }] }).catch(function() {});
            return;
        }
        tocarSomNotificacao();
        if (!('Notification' in window) || Notification.permission !== 'granted') return;
        var opts = { body: 'NORSK SV', icon: raiz + 'assets/icon-192.png', tag: a.k, data: { url: raiz + a.p } };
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
        if (novos.length > 8) notificarSistema({ k: 'mais', t: '+' + (novos.length - 8) + ' avisos no NORSK SV', p: 'index.html' });
        return novos;
    }

    // ---------- Painel de configurações ----------
    function montarPainel() {
        var btn = document.createElement('button'); btn.id = 'nrsk-cfg-btn'; btn.type = 'button'; btn.title = 'Configurações'; btn.setAttribute('aria-label', 'Configurações');
        var iconeCfgFlutuante = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        iconeCfgFlutuante.setAttribute('viewBox', '0 0 24 24'); iconeCfgFlutuante.setAttribute('class', 'finance-tool-icon'); iconeCfgFlutuante.setAttribute('aria-hidden', 'true');
        [['line',{x1:'4',y1:'6',x2:'20',y2:'6'}],['line',{x1:'4',y1:'12',x2:'20',y2:'12'}],['line',{x1:'4',y1:'18',x2:'20',y2:'18'}],['circle',{cx:'9',cy:'6',r:'2'}],['circle',{cx:'15',cy:'12',r:'2'}],['circle',{cx:'11',cy:'18',r:'2'}]].forEach(function(item) {
            var formaCfgFlutuante = document.createElementNS('http://www.w3.org/2000/svg', item[0]);
            Object.keys(item[1]).forEach(function(k) { formaCfgFlutuante.setAttribute(k, item[1][k]); }); iconeCfgFlutuante.appendChild(formaCfgFlutuante);
        });
        btn.appendChild(iconeCfgFlutuante);
        var p = document.createElement('div'); p.id = 'nrsk-cfg';
        var cabecalhoCfg = document.createElement('div'); cabecalhoCfg.className = 'nrsk-cfg-cabecalho';
        var logoCfg = document.createElement('img'); logoCfg.alt = 'Logo NORSK SV';
        logoCfg.src = (/\/(estoque|mercado|tarefas|financas|horta|notas|manual|contas|veiculos|saude)\//.test(location.pathname) ? '../' : '') + 'assets/logo.png';
        var textosCfg = document.createElement('div');
        var tituloCfg = document.createElement('h2'); tituloCfg.textContent = '⚙️ Configurações';
        var subCfg = document.createElement('p'); subCfg.textContent = 'Tema, notificações, PIN e cópias automáticas';
        textosCfg.appendChild(tituloCfg); textosCfg.appendChild(subCfg);
        cabecalhoCfg.appendChild(logoCfg); cabecalhoCfg.appendChild(textosCfg);
        p.appendChild(cabecalhoCfg);
        var bt = document.createElement('button'); bt.type = 'button';
        function rotuloTema() { bt.textContent = html.getAttribute('data-tema') === 'claro' ? '🌙 Mudar para tema escuro' : '☀️ Mudar para tema claro'; }
        rotuloTema();
        bt.onclick = function() { var t = html.getAttribute('data-tema') === 'claro' ? 'escuro' : 'claro'; aplicarTema(t); var c = cfg(); c.tema = t; salvarCfg(c); rotuloTema(); };
        var bn = document.createElement('button'); bn.type = 'button'; bn.style.marginTop = '8px';
        function rotuloNotif() {
            var capacitor = window.Capacitor;
            var nativo = window.nrskCapPlugin('LocalNotifications');
            if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && nativo && nativo.checkPermissions) {
                nativo.checkPermissions().then(function(p) { bn.textContent = p.display === 'granted' ? '🔔 Notificações ativadas' : '🔔 Ativar notificações'; }).catch(function() { bn.textContent = '🔔 Ativar notificações'; });
                return;
            }
            bn.textContent = !('Notification' in window) ? '🔕 Notificações indisponíveis' : (Notification.permission === 'granted' ? '🔔 Notificações ativadas' : '🔔 Ativar notificações');
        }
        rotuloNotif();
        bn.onclick = function() {
            var capacitor = window.Capacitor;
            var nativo = window.nrskCapPlugin('LocalNotifications');
            if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && nativo) {
                nativo.requestPermissions().then(function() {
                    if (nativo.createChannel) return nativo.createChannel({ id: 'norsk-sv-alertas', name: 'Avisos do NORSK SV', description: 'Validades, contas e tarefas', importance: 4, sound: 'notification_sound.mp3', vibration: true, visibility: 1 });
                }).then(function() { rotuloNotif(); agendarAvisosNativos(); verificar(); }).catch(function() { rotuloNotif(); });
                return;
            }
            if ('Notification' in window) Notification.requestPermission().then(function() { rotuloNotif(); verificar(); });
        };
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
        br.onclick = async function() {
            if (!sel.value) return;
            var ok = await nrskConfirmar('Substituir os dados atuais pela cópia de ' + sel.options[sel.selectedIndex].text + '?', { titulo: 'Restaurar cópia automática', okTexto: 'Restaurar', perigo: true });
            if (!ok) return;
            window.nrskArmazenamento.restaurarCopia(sel.value).then(function(resultado) {
                if (!resultado || !resultado.ok) return nrskToast('Não foi possível restaurar esta cópia. Os dados atuais foram mantidos.', 'erro');
                if (resultado.fotosFaltando) nrskToast('Os dados foram restaurados, mas ' + resultado.fotosFaltando + ' foto(s) não estão nesta cópia antiga.', 'aviso');
                setTimeout(function() { location.reload(); }, resultado.fotosFaltando ? 900 : 100);
            }).catch(function() { nrskToast('Falha ao restaurar a cópia. Os dados atuais foram mantidos.', 'erro'); });
        };
        var pinBox = document.createElement('div');
        pinBox.style.marginTop = '10px';
        var pinLabel = document.createElement('label');
        pinLabel.textContent = 'Bloqueio local por PIN:';
        var pinAcao = document.createElement('button');
        pinAcao.type = 'button';
        var pinBloquear = document.createElement('button');
        pinBloquear.type = 'button';
        pinBloquear.style.marginTop = '6px';
        pinBloquear.textContent = '🔒 Bloquear agora';
        function atualizarUiPin() {
            var ativo = !!lerPin();
            pinAcao.textContent = ativo ? '🔓 Desativar / trocar PIN' : '🔒 Ativar PIN de acesso';
            pinBloquear.style.display = ativo ? '' : 'none';
        }
        atualizarUiPin();
        pinBloquear.onclick = function() {
            try { sessionStorage.removeItem(CHAVE_DESBLOQUEADO); } catch (e) {}
            p.style.display = 'none';
            mostrarTelaPin();
        };
        pinAcao.onclick = async function() {
            var salvo = lerPin();
            if (!salvo) {
                var res = await nrskDialogCampos({
                    titulo: 'Ativar PIN local',
                    mensagem: 'Escolha um PIN numérico de 4 a 8 dígitos. Ele fica salvo com hash neste aparelho.',
                    okTexto: 'Ativar PIN',
                    campos: [
                        { nome: 'pin', label: 'Novo PIN (4 a 8 dígitos)', tipo: 'password', placeholder: '••••' },
                        { nome: 'conf', label: 'Confirmar PIN', tipo: 'password', placeholder: '••••' }
                    ]
                });
                if (!res) return;
                var novo = String(res.pin || '').trim();
                if (!/^\d{4,8}$/.test(novo)) return nrskToast('O PIN deve ter de 4 a 8 números.', 'erro');
                if (novo !== String(res.conf || '').trim()) return nrskToast('Os dois PINs não coincidem.', 'erro');
                var salt = gerarSalt();
                var hash = await hashPin(novo, salt);
                localStorage.setItem(CHAVE_PIN, JSON.stringify({ ativo: true, hash: hash, salt: salt }));
                try { sessionStorage.setItem(CHAVE_DESBLOQUEADO, '1'); } catch (e) {}
                atualizarUiPin();
                nrskToast('Bloqueio por PIN ativado.', 'sucesso');
                return;
            }
            var atual = await nrskPrompt('Digite o PIN atual para desativar ou trocar.', { titulo: 'Confirmar PIN atual', label: 'PIN atual', tipo: 'password', okTexto: 'Continuar' });
            if (atual === null) return;
            var hAtual = await hashPin(String(atual).trim(), salvo.salt);
            if (hAtual !== salvo.hash) return nrskToast('PIN atual incorreto.', 'erro');
            var desativar = await nrskConfirmar('PIN confirmado! Deseja desativar o bloqueio por PIN? (Cancele para apenas trocar.)', { titulo: 'Gerenciar PIN', okTexto: 'Desativar PIN', cancelarTexto: 'Trocar PIN', perigo: true });
            if (desativar) {
                localStorage.removeItem(CHAVE_PIN);
                try { sessionStorage.removeItem(CHAVE_DESBLOQUEADO); } catch (e) {}
                atualizarUiPin();
                nrskToast('Bloqueio por PIN desativado.', 'sucesso');
                return;
            }
            var troca = await nrskDialogCampos({
                titulo: 'Trocar PIN',
                mensagem: 'Digite o novo PIN numérico (4 a 8 dígitos).',
                okTexto: 'Salvar novo PIN',
                campos: [
                    { nome: 'pin', label: 'Novo PIN', tipo: 'password', placeholder: '••••' },
                    { nome: 'conf', label: 'Confirmar novo PIN', tipo: 'password', placeholder: '••••' }
                ]
            });
            if (!troca) return;
            var np = String(troca.pin || '').trim();
            if (!/^\d{4,8}$/.test(np)) return nrskToast('O PIN deve ter de 4 a 8 números.', 'erro');
            if (np !== String(troca.conf || '').trim()) return nrskToast('Os dois PINs não coincidem.', 'erro');
            var ns = gerarSalt();
            localStorage.setItem(CHAVE_PIN, JSON.stringify({ ativo: true, hash: await hashPin(np, ns), salt: ns }));
            nrskToast('PIN atualizado.', 'sucesso');
        };
        pinBox.appendChild(pinLabel); pinBox.appendChild(pinAcao); pinBox.appendChild(pinBloquear);
        [bt, bn, lb, hr, pinBox, lc, sel, br, st].forEach(function(e) { p.appendChild(e); });
        var alternar = function() { p.style.display = p.style.display === 'block' ? 'none' : 'block'; if (p.style.display === 'block') atualizarCopias(); };
        btn.onclick = alternar;
        document.addEventListener('pointerdown', function(evento) {
            if (p.style.display === 'block' && !p.contains(evento.target) && !btn.contains(evento.target)) p.style.display = 'none';
        });
        document.addEventListener('keydown', function(evento) {
            if (evento.key === 'Escape' && p.style.display === 'block') p.style.display = 'none';
        });
        var fechar = document.createElement('button'); fechar.type = 'button'; fechar.textContent = 'Fechar'; fechar.style.marginTop = '12px'; fechar.onclick = alternar; p.appendChild(fechar);
        document.body.appendChild(p);
        var linhaHome = document.querySelector('.backup-actions');
        if (!linhaHome) document.body.appendChild(btn); // só aparece flutuante se a página não tiver a linha de botões
        if (linhaHome) {
            var bh = document.createElement('button'); bh.type = 'button'; bh.id = 'btnConfigHome';
            var ferramentasFinancas = linhaHome.classList.contains('finance-tools');
            if (ferramentasFinancas) {
                bh.className = 'finance-config-button';
                var svgCfg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svgCfg.setAttribute('viewBox', '0 0 24 24'); svgCfg.setAttribute('class', 'finance-tool-icon'); svgCfg.setAttribute('aria-hidden', 'true');
                [['line',{x1:'4',y1:'6',x2:'20',y2:'6'}],['line',{x1:'4',y1:'12',x2:'20',y2:'12'}],['line',{x1:'4',y1:'18',x2:'20',y2:'18'}],['circle',{cx:'9',cy:'6',r:'2'}],['circle',{cx:'15',cy:'12',r:'2'}],['circle',{cx:'11',cy:'18',r:'2'}]].forEach(function(item) {
                    var forma = document.createElementNS('http://www.w3.org/2000/svg', item[0]);
                    Object.keys(item[1]).forEach(function(k) { forma.setAttribute(k, item[1][k]); }); svgCfg.appendChild(forma);
                });
                var cfgLabelFin = document.createElement('span'); cfgLabelFin.className = 'tool-label'; cfgLabelFin.textContent = 'Configurações';
                bh.appendChild(svgCfg); bh.appendChild(cfgLabelFin);
            } else {
                bh.className = 'finance-config-button';
                var iconCfg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                iconCfg.setAttribute('viewBox', '0 0 24 24'); iconCfg.setAttribute('class', 'finance-tool-icon'); iconCfg.setAttribute('aria-hidden', 'true');
                [['line',{x1:'4',y1:'6',x2:'20',y2:'6'}],['line',{x1:'4',y1:'12',x2:'20',y2:'12'}],['line',{x1:'4',y1:'18',x2:'20',y2:'18'}],['circle',{cx:'9',cy:'6',r:'2'}],['circle',{cx:'15',cy:'12',r:'2'}],['circle',{cx:'11',cy:'18',r:'2'}]].forEach(function(item) {
                    var formaCfg = document.createElementNS('http://www.w3.org/2000/svg', item[0]);
                    Object.keys(item[1]).forEach(function(k) { formaCfg.setAttribute(k, item[1][k]); }); iconCfg.appendChild(formaCfg);
                });
                var cfgLabelHome = document.createElement('span'); cfgLabelHome.className = 'tool-label'; cfgLabelHome.textContent = 'Configurações';
                bh.appendChild(iconCfg); bh.appendChild(cfgLabelHome);
            }
            bh.title = 'Configurações (tema e avisos)'; bh.setAttribute('aria-label', 'Configurações'); bh.onclick = alternar;
            linhaHome.appendChild(bh);
        }
    }

    // ---------- Botão "voltar" do celular: dentro de um módulo, volta para a tela inicial ----------
    function voltarComBotaoDoCelular() {
        var rel = location.href.slice(raiz.length);
        if (location.href.indexOf(raiz) !== 0) return;
        var ehModulo = /^(estoque|mercado|financas|horta|notas|tarefas)\//.test(rel);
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
            if (!ehModulo) { history.back(); return; } // tela inicial: o voltar sai do app normalmente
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


    // ---------- Ajuda (ℹ️): guia rápido contextual de cada tela ----------
    var AJUDA = {
        home: ['Como usar o NORSK SV', [
            ['Visão geral e navegação', ['Toque em um cartão ou use o menu lateral para abrir cada módulo.', 'No celular, a barra inferior dá acesso rápido a Início, Estoque, Mercado, Tarefas e Finanças. O rodapé do menu mostra há quanto tempo foi feito o último backup.', 'O selo de cada cartão resume o que pede atenção: itens em falta, contas pendentes, culturas para colher, notas e mais.']],
            ['Privacidade e segurança', ['Use “Ocultar valores” no topo da Home (ou “Ocultar” em Finanças) para mascarar valores financeiros como R$ •••••.', 'Em ⚙️ Configurações, você pode ativar um bloqueio opcional por PIN numérico (4 a 8 dígitos, salvo com hash local no aparelho).']],
            ['Previsão do tempo', ['Escolha a cidade em ⚙️ Configurações ou use a localização do aparelho. No celular, verifique se a permissão de localização e o GPS estão ativados.', 'Toque em “Previsão para 15 dias” para abrir ou recolher a lista; os dados meteorológicos precisam de internet.']],
            ['Backups e cópias automáticas', ['↗️ Compartilhar backup gera um arquivo geral com todos os dados e abre as opções de envio ou download.', '⬆️ Carregar backup restaura um arquivo JSON após validação e cria uma cópia segura antes de substituir.', 'Em ⚙️ Configurações também ficam tema claro/escuro, notificações, horário do lembrete das tarefas e cópias automáticas dos últimos 7 dias.']],
            ['Avisos e uso offline', ['Ative as notificações em ⚙️ para alertas de validade, falta de estoque, contas e tarefas. No Android os avisos são agendados localmente; no Windows tocam com o app aberto.', 'Todo o app (inclusive a fonte Inter) funciona sem internet; apenas clima e fotos de referência online exigem conexão.']]]],
        estoque: ['Como usar o Estoque', [
            ['Cadastrar e editar itens', ['Toque em “＋ Adicionar item ao estoque” e informe nome, categoria, local (opcional), quantidade, unidade, quantidade mínima e datas.', 'O estoque mínimo dispara o aviso de “em falta” aqui e na Home. Use ✏️ para editar e 🗑️ para excluir.']],
            ['Quantidades e lotes (FIFO)', ['Use − e + para consumir ou repor rapidamente. Ao consumir, sai primeiro o lote com validade mais próxima.', '📦 Lotes separa cada compra com sua própria data de validade. Compras vindas do Mercado entram como lote novo — lembre de preencher a validade depois.']],
            ['Alertas, filtros e busca', ['Os cartões do topo resumem volume guardado (kg/L), itens a repor e vencidos ou vencendo nos próximos 60 dias.', 'Use busca, filtros de categoria/status e ordenação PEPS (vence primeiro / mais antigo).']],
            ['Relatório e backup', ['📄 Salvar PDF gera o relatório da lista filtrada. Backup e Carregar backup salvam ou restauram apenas o Estoque (com confirmação e cópia segura).']]]],
        mercado: ['Como usar o Mercado', [
            ['1. Montar Lista', ['Adicione item, marca preferida (opcional), quantidade e unidade. Use “Puxar faltantes” para trazer do Estoque tudo que está abaixo do mínimo.', 'Ao remover um item, aparece um aviso com botão Desfazer por alguns segundos.']],
            ['2. Modo Mercado', ['Deslize para os lados no celular (acompanhando o dedo) ou toque nas abas para alternar entre Montar Lista e Modo Mercado.', 'No item, escolha como o preço é cobrado (R$/un, R$/kg, R$/100g, R$/L, R$/100ml ou Total). O subtotal recalcula enquanto você digita e mostra a conta exata aplicada.', 'Pegou algo fora da lista? Use “＋ Pegou algo fora da lista?” para adicionar direto ao carrinho.']],
            ['Corredores e histórico de preços', ['Toque em “Agrupar por corredor” para organizar a lista em seções (Hortifrúti, Carnes, Laticínios, Padaria, Mercearia, Bebidas, Limpeza, Higiene e Outros). Você pode ajustar a seção de cada item.', 'O app salva o último preço pago de cada item e mostra nas próximas compras se subiu (↑), baixou (↓) ou manteve (=).']],
            ['Finalizar e enviar ao Estoque', ['Toque em “✅ Finalizar Compra”, informe o valor cobrado no caixa para conferir a diferença e gere PDF ou backup da compra.', '“📦 Enviar Itens Pegos para o Estoque” cria lotes novos (convertendo kg↔g e L↔ml automaticamente), registra o histórico de preços e lança o gasto em Finanças.']]]],
        financas: ['Como usar as Finanças', [
            ['Visão geral e Investimentos', ['As duas seções ficam como abas no topo da página. No celular, deslize para os lados para alternar entre elas.', 'Use “Ocultar” no topo para mascarar valores (R$ •••••).']],
            ['Resumo e gráfico interativo', ['Entradas, saídas, previsto no fim do mês e patrimônio em reais. Toque em qualquer mês no gráfico dos últimos 6 meses para ver o detalhamento.', 'Transferências entre conta corrente, caixinhas e investimentos não distorcem receitas nem despesas.']],
            ['Primeira configuração', ['Defina o saldo real na Conta corrente com “＋” → “= Definir”. Em Investimentos, use os atalhos de “Primeira configuração” para cadastrar ativos, compras antigas e caixinhas já existentes sem descontar da conta corrente.']],
            ['Contas, histórico e segurança', ['Contas pagas saem da conta corrente automaticamente e voltam se desmarcadas. O backup de Finanças salva tudo junto com as contas da casa e cria cópia segura antes de restaurar.']]]],
        horta: ['Como usar a Horta', [
            ['Minhas culturas', ['Toque em “＋ Nova cultura” e informe planta, local, quantidade, data do plantio e mês previsto da colheita (o app sugere pelo ciclo).', 'Use ✅ Colhi ao finalizar uma cultura; você pode reabri-la depois.']],
            ['Registros e fotos de evolução', ['📋 Registros guarda regas, adubações, podas, pragas, produtos aplicados e observações.', '📷 Evolução permite anexar fotos pela câmera ou galeria, com data e legenda. Toque na foto para ampliar.']],
            ['Guia de plantio', ['No celular, deslize para os lados para alternar entre Minhas culturas e Guia de plantio.', 'Filtre por Hortaliças, Temperos ou Ervas medicinais, escolha sua região e ative “Só o que dá para plantar este mês”. Toque no nome da planta para abrir a ficha completa (imagem de referência online exige internet).']],
            ['Atenção', ['O guia é uma referência geral. Ervas medicinais trazem uso tradicional e não substituem orientação de um profissional de saúde.']]]],
        tarefas: ['Como usar as Tarefas', [
            ['Criar e priorizar', ['Toque em “＋ Nova tarefa” e defina título, categoria, prioridade (alta, média ou baixa), data e hora.']],
            ['Pendentes e Histórico', ['Deslize para os lados no celular ou toque nas abas para alternar entre Pendentes e Histórico Concluídas.', 'Marque a caixinha para concluir (salva data e hora). Use “🧹 Limpar Histórico” para apagar apenas as tarefas concluídas.']],
            ['Lembretes e backup', ['Tarefas do dia entram nos avisos e você escolhe a hora do lembrete das tarefas de amanhã em ⚙️ Configurações. PDF, Backup e Carregar backup cuidam somente das tarefas.']]]],
        notas: ['Como usar o Bloco de Notas', [
            ['Criar notas ou listas', ['“＋ Nova nota” abre texto livre. “＋ Nova lista” cria uma checklist com itens marcáveis (pressione Enter para adicionar rapidamente).']],
            ['Editar e organizar', ['Tudo é salvo automaticamente enquanto você escreve. Use 📌 para fixar no topo, as bolinhas para escolher a cor e “Remover itens marcados” para limpar listas.', 'Notas completamente vazias são descartadas ao fechar.']],
            ['Busca e filtros', ['Pesquise por título ou conteúdo. No celular, deslize para os lados para alternar entre Tudo, Só notas e Só listas.']]]]
    };
    function paginaAtual() {
        var m = location.pathname.match(/\/(estoque|mercado|financas|horta|tarefas|notas)\//);
        return m ? m[1] : 'home';
    }
    function montarAjuda() {
        // Finanças tem guias separados para Visão geral e Investimentos.
        if (paginaAtual() === 'financas') return;
        var linha = document.querySelector('.backup-actions'); if (!linha) return;
        var dados = AJUDA[paginaAtual()]; if (!dados) return;
        var b = document.createElement('button'); b.type = 'button'; b.id = 'btnAjuda'; b.className = 'finance-help-button'; b.title = 'Como usar esta página'; b.setAttribute('aria-label', 'Como usar esta página');
        var info = document.createElement('span'); info.setAttribute('aria-hidden', 'true'); info.textContent = 'i';
        var infoLabel = document.createElement('b'); infoLabel.textContent = 'Como usar';
        b.appendChild(info); b.appendChild(infoLabel);
        var o = document.createElement('div'); o.id = 'ajudaModal'; o.className = 'modal-overlay ajuda-modal'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
        var box = document.createElement('div'); box.className = 'ajuda-box'; o.appendChild(box);
        var fechar = document.createElement('button'); fechar.type = 'button'; fechar.className = 'ajuda-fechar'; fechar.textContent = '×'; fechar.setAttribute('aria-label', 'Fechar ajuda');
        var eye = document.createElement('span'); eye.className = 'ajuda-eyebrow'; eye.textContent = 'GUIA RÁPIDO';
        var t = document.createElement('h2'); t.textContent = dados[0];
        var secoesWrap = document.createElement('div'); secoesWrap.className = 'ajuda-secoes';
        box.appendChild(fechar); box.appendChild(eye); box.appendChild(t); box.appendChild(secoesWrap);
        dados[1].forEach(function(sec) {
            var card = document.createElement('section'); card.className = 'ajuda-secao';
            var h = document.createElement('h4'); h.textContent = sec[0]; var ul = document.createElement('ul');
            sec[1].forEach(function(i) { var li = document.createElement('li'); li.textContent = i; ul.appendChild(li); });
            card.appendChild(h); card.appendChild(ul); secoesWrap.appendChild(card);
        });
        var rodape = document.createElement('div'); rodape.className = 'ajuda-rodape';
        var linkManual = document.createElement('a'); linkManual.className = 'ajuda-link-manual'; linkManual.href = raiz + 'manual/index.html'; linkManual.textContent = 'Abrir manual completo →';
        rodape.appendChild(linkManual); box.appendChild(rodape);
        var fecharModal = function() { o.style.display = 'none'; };
        fechar.onclick = fecharModal;
        o.addEventListener('click', function(e) { if (e.target === o) fecharModal(); });
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && o.style.display !== 'none') fecharModal(); });
        b.onclick = function() { o.style.display = 'flex'; o.scrollTop = 0; fechar.focus(); };
        document.body.appendChild(o); linha.appendChild(b);
    }
    function estilizarBotoesBackup() {
        var botoes = [
            ['btnCompartilharBackup', 'Compartilhar backup', 'share'], ['btnRestaurarGeral', 'Carregar backup', 'upload'],
            ['btnExportar', 'Backup', 'download'], ['btnImportar', 'Carregar backup', 'upload'],
            ['btnExportarTarefas', 'Backup', 'download'], ['btnImportarTarefas', 'Carregar backup', 'upload'],
            ['btnRestaurarLista', 'Carregar backup', 'upload'],
            ['btnSalvarListaPlanejada', 'Backup da lista', 'download'], ['btnBaixarJsonCompra', 'Backup da compra', 'download'],
            ['btnPdf', 'Salvar PDF', 'pdf'], ['btnPdfTarefas', 'Salvar PDF', 'pdf'],
            ['btnPuxarEstoque', 'Puxar faltantes', 'pull'], ['btnLimparLista', 'Limpar', 'clear']
        ];
        function icone(tipo) {
            var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'finance-tool-icon'); svg.setAttribute('aria-hidden', 'true');
            var formas = {
                download: [['path',{d:'M4 5h16v14H4zM8 9h8'}],['path',{d:'M12 11v6m-3-3 3 3 3-3'}]],
                share: [['circle',{cx:'18',cy:'5',r:'3'}],['circle',{cx:'6',cy:'12',r:'3'}],['circle',{cx:'18',cy:'19',r:'3'}],['path',{d:'m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4'}]],
                upload: [['path',{d:'M4 5h16v14H4zM8 9h8'}],['path',{d:'M12 17v-6m-3 3 3-3 3 3'}]],
                pdf: [['path',{d:'M7 3h8l5 5v13H7z'}],['path',{d:'M15 3v6h5M10 14h7M10 17h5'}]],
                pull: [['path',{d:'M4 12h13M12 7l5 5-5 5'}],['path',{d:'M20 5v14'}]],
                clear: [['path',{d:'M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3'}]],
                back: [['path',{d:'M19 12H5m7 7-7-7 7-7'}]]
            }[tipo] || [];
            formas.forEach(function(def) { var forma = document.createElementNS('http://www.w3.org/2000/svg', def[0]); Object.keys(def[1]).forEach(function(k) { forma.setAttribute(k, def[1][k]); }); svg.appendChild(forma); });
            return svg;
        }
        botoes.forEach(function(item) {
            var b = document.getElementById(item[0]); if (!b) return;
            var label = document.createElement('span'); label.className = 'tool-label'; label.textContent = item[1];
            b.classList.add('finance-tool-button'); b.setAttribute('aria-label', item[1]); b.title = item[1];
            b.replaceChildren(icone(item[2]), label);
        });
        document.querySelectorAll('.backup-actions a.btn-back').forEach(function(a) {
            var label = document.createElement('span'); label.className = 'tool-label'; label.textContent = 'Voltar';
            a.classList.add('finance-tool-button'); a.setAttribute('aria-label', 'Voltar à página inicial'); a.title = 'Voltar à página inicial';
            a.replaceChildren(icone('back'), label);
        });
    }

    // ---------- Rodapé: direitos autorais e marca ----------
    // Troque o símbolo para '™' enquanto a marca não estiver registrada no INPI; use '®' depois do registro.
    var MARCA = { nome: 'NORSK SV', simbolo: '®' };
    function montarRodape() {
        var f = document.createElement('footer'); f.className = 'nrsk-footer';
        var a = document.createElement('p'); a.textContent = '© ' + new Date().getFullYear() + ' ' + MARCA.nome + MARCA.simbolo + ' — Central de Gestão e Armazenamento. Todos os direitos reservados.';
        f.appendChild(a);
        var destino = document.querySelector('.fin-main') || document.body;
        destino.appendChild(f);
    }

    function mostrarAvisosRecuperacao() {
        var registros = [];
        try { registros = JSON.parse(sessionStorage.getItem('nrskFalhaRecuperacao') || '[]'); } catch (e) {}
        if (!Array.isArray(registros)) registros = [];
        (window.nrskFalhasModulo || []).forEach(function(k) { registros.push({ chave: k, recuperado: false, leitura: true }); });
        if (!registros.length) return;
        var nomes = {
            meuEstoqueCasa: 'Estoque', nrskListaMercado: 'Mercado', nrskContasCasa: 'Contas', nrskTarefasCasa: 'Tarefas',
            nrskFinancas: 'Finanças', nrskHorta: 'Horta', nrskNotas: 'Notas', nrskConfig: 'Configurações'
        };
        var box = document.getElementById('nrsk-avisos');
        if (!box) { box = document.createElement('div'); box.id = 'nrsk-avisos'; document.body.appendChild(box); }
        registros.forEach(function(r) {
            var el = document.createElement('div');
            el.className = 'aviso urgente';
            el.style.cssText = 'pointer-events:auto;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-left:5px solid #c0392b;border-radius:10px;padding:10px 12px;font-size:14px;box-shadow:0 3px 12px rgba(0,0,0,.35)';
            el.textContent = r.recuperado
                ? 'Uma cópia de ' + (nomes[r.chave] || 'um módulo') + ' foi recuperada. Confira os dados e gere um novo backup.'
                : (r.leitura
                    ? 'Há registros inválidos em ' + (nomes[r.chave] || 'um módulo') + '. Confira uma cópia em ⚙️ antes de continuar editando.'
                    : (r.copia === 'dados originais mantidos'
                        ? 'Os dados de ' + (nomes[r.chave] || 'um módulo') + ' estão inválidos. O conteúdo original foi mantido sem alterações porque não foi possível criar uma cópia interna.'
                        : 'Não foi possível recuperar automaticamente ' + (nomes[r.chave] || 'um módulo') + '. O conteúdo anterior foi preservado em uma cópia interna. Use ⚙️ para restaurar uma cópia diária.'));
            box.appendChild(el);
        });
        try { sessionStorage.removeItem('nrskFalhaRecuperacao'); } catch (e) {}
    }

    window.nrskAvisos = { verificar: verificar, coletar: coletar };
    document.addEventListener('DOMContentLoaded', function() {
        montarPainel(); montarAjuda(); estilizarBotoesBackup(); recolherFormularios(); montarRodape(); verificar(); mostrarAvisosRecuperacao();
        agendarAvisosNativos();
        var pluginNotif = window.nrskCapPlugin('LocalNotifications');
        if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && pluginNotif) {
            pluginNotif.addListener('localNotificationActionPerformed', function(evento) {
                var destino = evento && evento.notification && evento.notification.extra && evento.notification.extra.url;
                if (destino) window.location.assign(destino);
            }).catch(function() {});
        }
        setInterval(verificar, 15 * 60 * 1000);
        document.addEventListener('visibilitychange', function() { if (!document.hidden) verificar(); });
    });
    try {
        var setItemOriginal = Storage.prototype.setItem;
        Storage.prototype.setItem = function(chave, valor) {
            var retorno = setItemOriginal.call(this, chave, valor);
            if (this === window.localStorage && ['nrskTarefasCasa', 'meuEstoqueCasa', 'nrskContasCasa', 'nrskConfig'].indexOf(String(chave)) >= 0) {
                clearTimeout(window.__nrskAgendaTimeout);
                window.__nrskAgendaTimeout = setTimeout(agendarAvisosNativos, 700);
            }
            return retorno;
        };
    } catch (e) {}
})();
